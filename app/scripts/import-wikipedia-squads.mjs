import { readFile, writeFile } from "node:fs/promises";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { setup } from "../src/logic.js";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SEASON = "2026/27";
const PAGE_TITLES = {
  Galatasaray: "2026–27 Galatasaray S.K. season"
};
const LICENSE = "CC-BY-SA-4.0";

function stripMarkup(value) {
  return value
    .replace(/<ref[^>]*>[\s\S]*?<\/ref>/gi, "")
    .replace(/<[^>]+>/g, "")
    .replace(/\{\{[^{}]*\}\}/g, "")
    .replace(/'''?/g, "")
    .trim();
}

function linkedName(value) {
  const match = value.match(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/);
  if (!match) return stripMarkup(value);
  return stripMarkup(match[2] ?? match[1]).replace(/\s*\([^)]*\)\s*$/, "").trim();
}

function positionCode(value) {
  const labels = [...value.matchAll(/\|([A-Z]{1,3})\]\]/g)].map(match => match[1]);
  const allowed = new Set(["GK", "CB", "LB", "RB", "WB", "LWB", "RWB", "DM", "CM", "AM", "LM", "RM", "LW", "RW", "CF", "ST"]);
  const found = [...new Set(labels.filter(label => allowed.has(label)))];
  if (found.length) return found.join("/");
  const plain = stripMarkup(value).toLowerCase();
  if (plain.includes("goalkeeper")) return "GK";
  if (plain.includes("defender")) return "DF";
  if (plain.includes("midfielder")) return "MF";
  if (plain.includes("forward") || plain.includes("striker")) return "FW";
  return "UNK";
}

function parseFirstTeam(wikitext) {
  const firstTeamMatch = wikitext.match(/===\s*First team\s*===([\s\S]*?)(?=\n===|$)/i);
  if (!firstTeamMatch) throw new Error("First team section not found.");
  const tableMatch = firstTeamMatch[1].match(/\{\|[\s\S]*?\n\|\}/);
  if (!tableMatch) throw new Error("First team roster table not found.");
  const rows = tableMatch[0].split(/\n\|-[^\n]*\n/).slice(1);
  const players = [];
  for (const row of rows) {
    const cells = row.split(/\n(?=[|!])/).map(cell => cell.replace(/^[|!]\s*/, "").trim());
    if (cells.length < 4 || !cells[1].includes("[[")) continue;
    const name = linkedName(cells[1]);
    const position = positionCode(cells[3]);
    if (!name || !position || position === "UNK") continue;
    players.push({
      id: name.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""),
      name,
      position
    });
  }
  const seen = new Set();
  return players.filter(player => {
    const key = player.name.toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

async function fetchPage(title) {
  const url = new URL("https://en.wikipedia.org/w/api.php");
  url.search = new URLSearchParams({
    action: "query",
    prop: "revisions",
    rvprop: "ids|content",
    rvslots: "main",
    titles: title,
    format: "json",
    formatversion: "2"
  });
  const response = await fetch(url, {
    headers: { "user-agent": "GlobalFootballManager/1.0 (open squad data import)" },
    signal: AbortSignal.timeout(20000)
  });
  if (!response.ok) throw new Error("Wikipedia API HTTP " + response.status);
  const data = await response.json();
  const page = data.query?.pages?.[0];
  const revision = page?.revisions?.[0];
  if (!revision?.slots?.main?.content) throw new Error("Wikipedia page or revision not found: " + title);
  return { title: page.title, revision: String(revision.revid), wikitext: revision.slots.main.content };
}

const state = setup(["wiki-squad-import"]);
const club = state.leagues.flatMap(league => league.table.map(team => ({ ...team, league: league.name })))
  .find(team => team.name === "Galatasaray");
if (!club) throw new Error("Galatasaray not found in game league data.");

const pageTitle = PAGE_TITLES[club.name];
const page = await fetchPage(pageTitle);
const players = parseFirstTeam(page.wikitext);
const sourceUrl = "https://en.wikipedia.org/w/index.php?title=" + encodeURIComponent(page.title) + "&oldid=" + page.revision;
const imported = {
  id: club.id,
  name: club.name,
  league: club.league,
  season: SEASON,
  completeness: players.length >= 11 && players.some(player => player.position === "GK") ? "reconstructed" : "incomplete",
  source: { url: sourceUrl, page: page.title, revision: page.revision, license: LICENSE },
  players: players.map(player => ({
    ...player,
    id: club.id + "-" + player.id,
    sourceUrl,
    sourcePage: page.title,
    sourceRevision: page.revision,
    license: LICENSE
  }))
};

const output = {
  schemaVersion: 1,
  season: SEASON,
  status: "partial_import",
  sourcePolicy: "Free public sources only; Wikipedia-derived squad text is CC BY-SA 4.0.",
  sources: ["wikipedia-squad-pages"],
  clubs: [imported],
  notes: [
    "Wikipedia-derived rows are attributed by page and revision; changes and name normalisation must be disclosed.",
    "Imported squads are reconstructed, not source-attested; do not label them complete.",
    "Every player row preserves its own source URL, page, revision and licence."
  ]
};

const path = resolve(root, "data/squads.json");
if (process.argv.includes("--write")) {
  const existing = JSON.parse(await readFile(path, "utf8"));
  const clubs = existing.clubs.filter(item => item.id !== imported.id || item.season !== SEASON);
  clubs.push(imported);
  output.clubs = clubs;
  await writeFile(path, JSON.stringify(output, null, 2) + "\n");
}

console.log(JSON.stringify({
  mode: process.argv.includes("--write") ? "write" : "dry-run",
  club: imported.name,
  league: imported.league,
  sourcePage: page.title,
  sourceRevision: page.revision,
  playerCount: players.length,
  goalkeeperCount: players.filter(player => player.position === "GK").length,
  completeness: imported.completeness,
  players: imported.players
}, null, 2));
