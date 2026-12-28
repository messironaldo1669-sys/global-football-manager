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
  "club atletico de madrid": "atletico",
  "basaksehir": "istanbul basaksehir",
  "rizespor": "caykur rizespor",
  "konyaspor": "konyaspor",
  "aytemiz alanyaspor": "alanyaspor",
  "wolverhampton": "wolverhampton wanderers",
  "nec": "nec nijmegen",
  "az": "az alkmaar",
  "hearts": "heart of midlothian",
  "heart of midlothian fc": "heart of midlothian",
  "st johnstone": "saint johnstone",
  "saint johnstone fc": "saint johnstone",
  "union sg": "royale union saint gilloise",
  "sint truiden": "stvv",
  "standard liege": "standard de liege",
  "sporting charleroi": "charleroi",
  "atletico madrid": "atletico",

  "celta vigo": "rc celta de vigo",
  "deportivo de la coruna": "rc deportivo la coruna",
  "racing santander": "real racing club de santander",
  "alaves": "deportivo alaves",
  "inter": "fc internazionale milano",
  "rennes": "stade rennais fc 1901",
  "benfica": "sport lisboa e benfica",
  "porto": "fc porto",
  "sporting cp": "sporting clube de portugal",
  "braga": "sporting clube de braga",
  "vitoria sc": "vitoria guimaraes",
  "santa clara": "cd santa clara",
  "nacional": "cd nacional",
  "alverca": "fc alverca",
  "famalicao": "fc famalicao",
  "estoril": "gd estoril praia",
  "konyaspor": "atiker konyaspor",
  "alanyaspor": "aytemiz alanyaspor",
  "bayer leverkusen": "bayer 04 leverkusen",
  "freiburg": "sc freiburg",
  "mainz 05": "1 fsv mainz 05",
  "augsburg": "fc augsburg",
  "union berlin": "1 fc union berlin",
  "koln": "1 fc koln",
  "hoffenheim": "tsg 1899 hoffenheim",
  "werder bremen": "sv werder bremen",
  "schalke 04": "fc schalke 04",
  "sv elversberg": "sv 07 elversberg",
  "sc paderborn": "sc paderborn 07",
  "marseille": "olympique de marseille",
  "strasbourg": "rc strasbourg alsace",
  "lens": "racing club de lens",
  "auxerre": "aj auxerre",
  "brest": "stade brestois 29",
  "nice": "ogc nice",
  "monaco": "as monaco fc",
  "lyon": "olympique lyonnais",
  "lille": "lille osc",
  "toulouse": "toulouse fc",
  "angers": "angers sco",
  "le havre": "le havre ac",
  "lorient": "fc lorient",
  "hearts": "heart of midlothian",
  "st johnstone": "saint johnstone fc",
  "union sg": "royale union saint gilloise",
  "gent": "kaa gent",
  "sint truiden": "stvv",
  "standard liege": "standard de liege",
  "charleroi": "sporting charleroi"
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
  let key = normalize(value);
  const prefixes = /^(?:afc|fc|ssc|as|ac|rcd|rc|cd|ca|ud|us|acf|rsc|krc|kvc|kv|sv|sc|tsg|vfb|kaa|1 fc|1 fsv|royal) /;
  const suffixes = / (?:fc|cf|afc|calcio|football club|club|de futbol|futbol|1901|1907|1909|1913|65|rotterdam|tilburg|leeuwarden|de madrid)$/;
  let previous;
  do {
    previous = key;
    key = key.replace(prefixes, "").replace(suffixes, "");
  } while (key !== previous);
  return SOURCE_ALIASES[key] ?? key;
}

function isMatch(gameName, sourceName) {
  return canonicalName(gameName) === canonicalName(sourceName);
}

const state = setup(["club-source-audit"]);
const report = [];
let checked = 0;
let matched = 0;

for (const [leagueName, source] of Object.entries(SOURCES)) {
  const response = await fetch(source.url, { headers: { "user-agent": "GlobalFootballManager/1.0 (open-data audit)" } });
  if (!response.ok) throw new Error(`Could not fetch ${leagueName} source: HTTP ${response.status}`);
  const body = await response.text();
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
