import { setup } from "../src/logic.js";
import { appendFile } from "node:fs/promises";

const SOURCES = {
  "Süper Lig": { url: "https://raw.githubusercontent.com/openfootball/europe/master/turkey/2026-27_tr1.txt", format: "football-txt" },
  "Premier League": { url: "https://raw.githubusercontent.com/openfootball/football.json/master/2026-27/en.1.json", format: "json" },
  "La Liga": { url: "https://raw.githubusercontent.com/openfootball/football.json/master/2026-27/es.1.json", format: "json" },
  "Bundesliga": { url: "https://raw.githubusercontent.com/openfootball/football.json/master/2026-27/de.1.json", format: "json" },
  "Serie A": { url: "https://raw.githubusercontent.com/openfootball/football.json/master/2026-27/it.1.json", format: "json" },
  "Ligue 1": { url: "https://raw.githubusercontent.com/openfootball/football.json/master/2026-27/fr.1.json", format: "json" },
  "Eredivisie": { url: "https://raw.githubusercontent.com/openfootball/europe/master/netherlands/2026-27_nl1.txt", format: "football-txt" },
  "Primeira Liga": { url: "https://raw.githubusercontent.com/openfootball/football.json/master/2026-27/pt.1.json", format: "json" },
  "Belgian Pro League": { url: "https://raw.githubusercontent.com/openfootball/belgium/master/2026-27/be1.txt", format: "football-txt" },
  "Scottish Premiership": { url: "https://raw.githubusercontent.com/openfootball/europe/master/scotland/2026-27_sco1.txt", format: "football-txt" }
};

const SOURCE_ALIASES = {
  "atletico madrid": "atletico",
  "club atletico madrid": "atletico",
  "deportivo coruna": "deportivo la coruna",
  "real racing santander": "racing santander",
  "racing santander": "racing santander",
  "deportivo alaves": "alaves",
  "alaves": "alaves",
  "internazionale milano": "inter",
  "inter": "inter",
  "stade rennais": "rennes",
  "rennais": "rennes",
  "sport lisboa benfica": "benfica",
  "benfica": "benfica",
  "portugal": "sporting cp",
  "cp": "sporting cp",
  "sporting cp": "sporting cp",
  "vitoria guimaraes": "vitoria sc",
  "vitoria": "vitoria sc",
  "estoril praia": "estoril",
  "rizespor": "rizespor",
  "caykur rizespor": "rizespor",
  "istanbul basaksehir": "basaksehir",
  "basaksehir": "basaksehir",
  "atiker konyaspor": "konyaspor",
  "konyaspor": "konyaspor",
  "aytemiz alanyaspor": "alanyaspor",
  "alanyaspor": "alanyaspor",
  "bayer 04 leverkusen": "bayer leverkusen",
  "bayer leverkusen": "bayer leverkusen",
  "07 elversberg": "elversberg",
  "elversberg": "elversberg",
  "1899 hoffenheim": "hoffenheim",
  "hoffenheim": "hoffenheim",
  "paderborn 07": "paderborn",
  "paderborn": "paderborn",
  "rayo vallecano madrid": "rayo vallecano",
  "rayo vallecano": "rayo vallecano",
  "espanyol barcelona": "espanyol",
  "espanyol": "espanyol",
  "real sociedad futbol": "real sociedad",
  "real sociedad": "real sociedad",
  "real betis balompie": "real betis",
  "real betis": "real betis",
  "olympique marseille": "marseille",
  "marseille": "marseille",
  "olympique lyonnais": "lyon",
  "lyon": "lyon",
  "racing lens": "lens",
  "lens": "lens",
  "brestois": "brest",
  "brest": "brest",
  "strasbourg alsace": "strasbourg",
  "strasbourg": "strasbourg",
  "cambuur": "cambuur",
  "nec": "nec nijmegen",
  "nec nijmegen": "nec nijmegen",
  "az": "az alkmaar",
  "az alkmaar": "az alkmaar",
  "union saint gilloise": "union sg",
  "union sg": "union sg",
  "gent": "gent",
  "sint truiden": "sint truiden",
  "stvv": "sint truiden",
  "standard liege": "standard liege",
  "charleroi": "charleroi",
  "heart midlothian": "hearts",
  "hearts": "hearts",
  "saint johnstone": "st johnstone",
  "st johnstone": "st johnstone",
  "brighton hove albion": "brighton",
  "brighton": "brighton"
};

const normalize = (value) => value
  .normalize("NFKD")
  .replace(/[\u0300-\u036f]/g, "")
  .replace(/ı/g, "i")
  .toLowerCase()
  .replace(/[^a-z0-9]+/g, " ")
  .trim()
  .replace(/\s+/g, " ");

function teamsFromFootballTxt(text) {
  const teams = new Set();
  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#") || line.startsWith("=") || line.startsWith("▪") || line.startsWith("(")) continue;
    let home;
    let away;
    if (/\s+v\s+/i.test(line)) {
      const parts = line.split(/\s+v\s+/i);
      if (parts.length !== 2) continue;
      home = parts[0].replace(/^\d{1,2}:\d{2}\s+/, "").trim();
      away = parts[1].replace(/\s+\d+-\d+(?:\s+\([^)]*\))?\s*$/, "").trim();
    } else {
      const scored = line.match(/^(.*?)\s+\d+-\d+\s+\([^)]*\)\s+(.*?)\s*$/);
      if (!scored) continue;
      home = scored[1].replace(/^\d{1,2}:\d{2}\s+/, "").trim();
      away = scored[2].trim();
    }
    if (home && away && home.length > 1 && away.length > 1) {
      teams.add(normalize(home));
      teams.add(normalize(away));
    }
  }
  return teams;
}

function teamsFromJson(dataset) {
  if (!Array.isArray(dataset.matches)) throw new Error("JSON fixture source has no matches array.");
  const teams = new Set();
  for (const match of dataset.matches) {
    if (match.team1) teams.add(normalize(match.team1));
    if (match.team2) teams.add(normalize(match.team2));
  }
  return teams;
}

function canonicalName(value) {
  const ignored = new Set([
    "1", "afc", "fc", "cf", "ssc", "as", "ac", "rcd", "rc", "cd", "ca",
    "ud", "us", "acf", "rsc", "krc", "kvc", "kv", "sv", "sc", "tsg",
    "vfb", "kaa", "fsv", "club", "calcio", "cfc", "bc", "osc", "srl", "ss", "sbv", "gd", "cs", "ogc", "aj", "sco", "es", "stade", "clube", "sporting", "royale", "1963", "29",
    "football", "futbol", "balompie", "1901", "1907", "1909", "1913",
    "65", "rotterdam", "tilburg", "leeuwarden", "almelo", "de", "da",
    "do", "e", "the", "of", "real", "royal", "atiker", "aytemiz", "caykur"
  ]);
  const key = normalize(value).split(" ").filter((part) => !ignored.has(part)).join(" ");
  return SOURCE_ALIASES[key] ?? key;
}

function isMatch(gameName, sourceName) {
  return canonicalName(gameName) === canonicalName(sourceName);
}

const state = setup(["club-source-audit"]);
const report = [];
let checked = 0;
let matched = 0;

async function fetchSource(url, leagueName) {
  let lastError;
  for (let attempt = 1; attempt <= 4; attempt++) {
    try {
      const response = await fetch(url, {
        headers: { "user-agent": "GlobalFootballManager/1.0 (open-data audit)" },
        signal: AbortSignal.timeout(20000)
      });
      if (response.ok) return await response.text();
      lastError = new Error(`HTTP ${response.status}`);
      if (![429, 500, 502, 503, 504].includes(response.status)) break;
    } catch (error) {
      lastError = error;
    }
    if (attempt < 4) await new Promise(resolve => setTimeout(resolve, 500 * 2 ** (attempt - 1)));
  }
  throw new Error(`Could not fetch ${leagueName} source after retries: ${lastError}`);
}

for (const [leagueName, source] of Object.entries(SOURCES)) {
  const body = await fetchSource(source.url, leagueName);
  let sourceTeams;
  let sourceName = leagueName;
  if (source.format === "json") {
    const dataset = JSON.parse(body);
    sourceName = dataset.name ?? leagueName;
    sourceTeams = teamsFromJson(dataset);
  } else {
    sourceName = body.split(/\r?\n/, 1)[0].replace(/^=\s*/, "").trim() || leagueName;
    sourceTeams = teamsFromFootballTxt(body);
  }
  if (sourceTeams.size === 0) throw new Error(`No teams found in ${leagueName} source.`);

  const gameLeague = state.leagues.find((league) => league.name === leagueName);
  if (!gameLeague) throw new Error(`Game league missing: ${leagueName}`);

  const sourceByCanonical = new Map();
  for (const sourceTeam of sourceTeams) {
    const key = canonicalName(sourceTeam);
    if (sourceByCanonical.has(key)) throw new Error(`Duplicate canonical source club in ${leagueName}: ${sourceTeam}`);
    sourceByCanonical.set(key, sourceTeam);
  }
  const gameByCanonical = new Map();
  for (const club of gameLeague.table) {
    const key = canonicalName(club.name);
    if (gameByCanonical.has(key)) throw new Error(`Duplicate canonical game club in ${leagueName}: ${club.name}`);
    gameByCanonical.set(key, club);
  }

  const unmatched = [];
  for (const club of gameLeague.table) {
    checked++;
    if (sourceByCanonical.has(canonicalName(club.name))) matched++;
    else unmatched.push(club.name);
  }

  const sourceOnly = [...sourceTeams].filter((sourceTeam) =>
    !gameByCanonical.has(canonicalName(sourceTeam))
  );

  report.push({
    league: leagueName,
    source: source.url,
    sourceName,
    sourceTeams: sourceTeams.size,
    gameTeams: gameLeague.table.length,
    matched: gameLeague.table.length - unmatched.length,
    unmatchedGameTeams: unmatched,
    sourceTeamsMissingFromGame: sourceOnly
  });
}

const uncoveredLeagues = state.leagues
  .map((league) => league.name)
  .filter((name) => !Object.hasOwn(SOURCES, name));

const summary = [
  "## 2026/27 club participation audit",
  "",
  "| League | Game clubs | Matched | Unmatched | Source-only |",
  "|---|---:|---:|---:|---:|",
  ...report.map((row) => `| ${row.league} | ${row.gameTeams} | ${row.matched} | ${row.unmatchedGameTeams.length} | ${row.sourceTeamsMissingFromGame.length} |`),
  "",
  `**Total:** ${checked} game clubs checked; ${matched} matched; ${checked - matched} unmatched.`,
  "",
  "This checks league participation only, not current player-club membership or squad completeness.",
  "",
  ...report.filter((row) => row.unmatchedGameTeams.length || row.sourceTeamsMissingFromGame.length).flatMap((row) => [
    `### ${row.league} name differences`,
    `- Not matched in game: ${row.unmatchedGameTeams.join(", ") || "none"}`,
    `- Source clubs absent from game: ${row.sourceTeamsMissingFromGame.join(", ") || "none"}`,
    ""
  ])
].join("\n") + "\n";

if (process.env.GITHUB_STEP_SUMMARY) {
  await appendFile(process.env.GITHUB_STEP_SUMMARY, summary);
}

console.log(JSON.stringify({
  season: "2026/27",
  purpose: "League participation cross-check only; this does not verify player rosters.",
  leaguesWithOpenFootballFixtures: Object.keys(SOURCES).length,
  leaguesWithoutFixtureCoverage: uncoveredLeagues,
  checkedGameClubs: checked,
  matchedGameClubs: matched,
  unmatchedGameClubs: checked - matched,
  results: report
}, null, 2));
