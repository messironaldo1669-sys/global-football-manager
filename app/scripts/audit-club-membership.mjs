import { setup } from "../src/logic.js";

const SOURCES = {
  "Premier League": "https://raw.githubusercontent.com/openfootball/football.json/master/2026-27/en.1.json",
  "Bundesliga": "https://raw.githubusercontent.com/openfootball/football.json/master/2026-27/de.1.json",
  "La Liga": "https://raw.githubusercontent.com/openfootball/football.json/master/2026-27/es.1.json",
  "Serie A": "https://raw.githubusercontent.com/openfootball/football.json/master/2026-27/it.1.json",
  "Ligue 1": "https://raw.githubusercontent.com/openfootball/football.json/master/2026-27/fr.1.json",
  "Primeira Liga": "https://raw.githubusercontent.com/openfootball/football.json/master/2026-27/pt.1.json"
};

const SOURCE_ALIASES = {
  "atletico madrid": "club atletico de madrid",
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
  "estoril": "gd estoril praia"
};

const normalize = (value) => value
  .normalize("NFKD")
  .replace(/[\\u0300-\\u036f]/g, "")
  .toLowerCase()
  .replace(/[^a-z0-9]+/g, " ")
  .trim()
  .replace(/\\s+/g, " ");

const state = setup(["club-source-audit"]);
const report = [];
let checked = 0;
let matched = 0;

for (const [leagueName, url] of Object.entries(SOURCES)) {
  const response = await fetch(url, { headers: { "user-agent": "GlobalFootballManager/1.0 (open-data audit)" } });
  if (!response.ok) throw new Error(`Could not fetch ${leagueName} source: HTTP ${response.status}`);
  const dataset = await response.json();
  if (!Array.isArray(dataset.matches) || dataset.matches.length === 0) {
    throw new Error(`No fixtures found in ${leagueName} source.`);
  }

  const sourceTeams = new Set();
  for (const match of dataset.matches) {
    if (match.team1) sourceTeams.add(normalize(match.team1));
    if (match.team2) sourceTeams.add(normalize(match.team2));
  }

  const gameLeague = state.leagues.find((league) => league.name === leagueName);
  if (!gameLeague) throw new Error(`Game league missing: ${leagueName}`);

  const unmatched = [];
  for (const club of gameLeague.table) {
    checked++;
    const key = normalize(club.name);
    const expected = SOURCE_ALIASES[key] ?? key;
    const found = [...sourceTeams].some((sourceName) =>
      sourceName === expected || sourceName.includes(expected) || expected.includes(sourceName)
    );
    if (found) matched++;
    else unmatched.push(club.name);
  }

  const gameNames = gameLeague.table.map((club) => normalize(club.name));
  const sourceOnly = [...sourceTeams].filter((sourceName) =>
    !gameNames.some((gameName) => {
      const expected = SOURCE_ALIASES[gameName] ?? gameName;
      return sourceName === expected || sourceName.includes(expected) || expected.includes(sourceName);
    })
  );

  report.push({
    league: leagueName,
    source: url,
    sourceName: dataset.name,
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
