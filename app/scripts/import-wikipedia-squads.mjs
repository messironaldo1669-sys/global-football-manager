import { readFile, writeFile } from "node:fs/promises";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { setup } from "../src/logic.js";
import { parseSquad } from "./lib/wikipedia-squad-parser.mjs";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SEASON = "2026/27";
const SEASON_SEARCH = 'intitle:"2026–27" intitle:season';
const LICENSE = "CC-BY-SA-4.0";
const API_BY_LANG = Object.fromEntries(["en","tr","es","de","it","fr","nl","pt"].map(language =>
  [language, `https://${language}.wikipedia.org/w/api.php`]
));
const PREFERRED_LANGUAGE = {
  "Süper Lig":"tr","Premier League":"en","La Liga":"es","Bundesliga":"de",
  "Serie A":"it","Ligue 1":"fr","Eredivisie":"nl","Primeira Liga":"pt",
  "Belgian Pro League":"nl","Scottish Premiership":"en"
};
const STOPWORDS = new Set([
  "2026", "2027", "27", "season", "saison", "temporada", "stagione", "seizoen", "sezonu", "sezon", "du", "del", "della", "dell", "des", "le", "la", "les", "l", "van", "von", "cf", "vfl", "04", "fc", "f", "c", "afc", "ssc", "as", "ac", "rcd", "rc", "cd",
  "ca", "ud", "us", "acf", "rsc", "krc", "kvc", "kv", "sv", "sc", "tsg", "vfb",
  "kaa", "fsv", "1", "club", "calcio", "cfc", "bc", "osc", "srl", "football", "futbol",
  "balompie", "1901", "1907", "1909", "1913", "65", "rotterdam", "tilburg", "leeuwarden",
  "almelo", "de", "da", "do", "e", "the", "of", "real", "royal", "atiker", "aytemiz",
  "caykur", "istanbul", "stade", "gd", "cs", "ogc", "aj", "sco", "es", "1963", "29",
  "ss", "sbv", "svv", "hsc", "vv", "jk", "sk", "k", "s", "j", "rkc", "uc", "olympique", "racing", "deportivo",
  "sporting", "clube", "royale", "sport"
]);
const ALIASES = {
  "inter milan": "inter",
  "internazionale milano": "inter",
  "atletico madrid": "atletico madrid",
  "club atletico madrid": "atletico madrid",
  "deportivo alaves": "alaves",
  "racing santander": "racing santander",
  "real racing santander": "racing santander",
  "celta vigo": "celta vigo",
  "rayo vallecano madrid": "rayo vallecano",
  "espanyol barcelona": "espanyol",
  "rennais": "rennes",
  "stade rennais": "rennes",
  "lyonnais": "lyon",
  "marseille": "marseille",
  "lens": "lens",
  "brestois": "brest",
  "strasbourg alsace": "strasbourg",
  "heart midlothian": "hearts",
  "saint johnstone": "st johnstone",
  "sport lisboa benfica": "benfica",
  "lisboa benfica": "benfica",
  "cp": "sporting cp",
  "portugal": "sporting cp",
  "sporting cp": "sporting cp",
  "braga": "braga",
  "vitoria guimaraes": "vitoria sc",
  "estoril praia": "estoril",
  "cambuur": "cambuur",
  "nec nijmegen": "nec",
  "az alkmaar": "az",
  "heracles almelo": "heracles",
  "willem ii": "willem ii",
  "telstar": "telstar",
  "union saint gilloise": "union sg",
  "union sg": "union sg",
  "sint truidense": "sint truiden",
  "sint truiden": "sint truiden",
  "standard liege": "standard liege",
  "charleroi": "charleroi",
  "bayern munchen": "bayern munich",
  "bayern munich": "bayern munich",
  "paderborn": "paderborn",
  "bayer leverkusen": "bayer leverkusen",
  "elversberg": "elversberg",
  "hoffenheim": "hoffenheim",
  "basaksehir": "basaksehir",
  "konyaspor": "konyaspor",
  "alanyaspor": "alanyaspor",
  "rizespor": "rizespor",
  "brighton hove albion": "brighton",
  "psv eindhoven": "psv",
  "amedspor": "amed",
  "sampdoria": "sampdoria",
  "hellas verona": "verona",
  "wolverhampton wanderers": "wolverhampton",
  "brighton and hove albion": "brighton",
  "athletic bilbao": "athletic",
  "athletic club": "athletic",
  "bayer 04 leverkusen": "bayer leverkusen"
};

function normalize(value) {
  return value.normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/ı/g, "i")
    .toLowerCase()
    .replace(/\bf\s+c\b/g, "fc")
    .replace(/\bs\s+k\b/g, "sk")
    .replace(/\bj\s+k\b/g, "jk")
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .replace(/\s+/g, " ");
}

function canonicalName(value) {
  const key = normalize(value).split(" ").filter(part => !STOPWORDS.has(part)).join(" ");
  return ALIASES[key] ?? key;
}

function excludedPage(title) {
  return /women|basketball|volleyball|handball|hockey|rugby|cricket|baseball|futsal|baloncesto|youth|academy|reserve|\bU(?:17|18|19|20|21|23)\b|\bB team\b/i.test(title);
}

async function apiJson(params, apiUrl = API_BY_LANG.en) {
  const url = new URL(apiUrl);
  url.search = new URLSearchParams({ maxlag: "5", ...params });
  let lastError;
  for (let attempt = 1; attempt <= 5; attempt++) {
    try {
      const response = await fetch(url, {
        headers: { "user-agent": "GlobalFootballManager/1.0 (open squad data import)" },
        signal: AbortSignal.timeout(25000)
      });
      if (response.ok) return await response.json();
      lastError = new Error("Wikipedia API HTTP " + response.status);
      if (![429, 500, 502, 503, 504].includes(response.status)) break;
      const retryAfter = Number(response.headers.get("retry-after"));
      const backoff = Number.isFinite(retryAfter) && retryAfter > 0
        ? Math.min(120000, retryAfter * 1000 + 1000)
        : Math.min(60000, 5000 * 2 ** (attempt - 1));
      if (attempt < 5) await new Promise(resolve => setTimeout(resolve, backoff));
    } catch (error) {
      lastError = error;
    }
    if (attempt < 5 && !lastError?.message?.includes("HTTP 429")) {
      await new Promise(resolve => setTimeout(resolve, Math.min(60000, 5000 * 2 ** (attempt - 1))));
    }
  }
  throw lastError ?? new Error("Wikipedia API request failed");
}

function isSeasonTitle(title) {
  return /2026\s*[–—-]\s*(?:2027|27)\b|2026\s*\/\s*(?:2027|27)\b/i.test(title);
}

async function findSeasonPages() {
  const pages = [];
  for (const language of Object.keys(API_BY_LANG)) {
    const query = language === "en" ? SEASON_SEARCH : 'intitle:"2026"';
    for (const offset of [0, 500]) {
      const data = await apiJson({
        action: "query",
        list: "search",
        srsearch: query,
        srnamespace: "0",
        srlimit: "500",
        sroffset: String(offset),
        format: "json"
      }, API_BY_LANG[language]);
      for (const page of data.query?.search ?? []) {
        if (isSeasonTitle(page.title) && !excludedPage(page.title)) pages.push({ title: page.title, language });
      }
      if ((data.query?.search ?? []).length < 500) break;
      await new Promise(resolve => setTimeout(resolve, 2500));
    }
    await new Promise(resolve => setTimeout(resolve, 2500));
  }
  return [...new Map(pages.map(page => [page.language + ":" + page.title, page])).values()];
}


const state = setup(["wiki-squad-import"]);
const gameClubs = state.leagues.flatMap(league =>
  league.table.map(team => ({ ...team, league: league.name }))
);
const knownClubNames = new Set(gameClubs.map(club => normalize(club.name)));
const nonPlayerNames = new Set([
  "first team", "burnley", "swansea city", "benfica", "monaco", "girona", "napoli",
  "bayern munich", "real madrid", "crystal palace", "liverpool", "arsenal", "chelsea",
  "manchester city", "manchester united", "inter milan", "everton", "tottenham hotspur",
  "nottingham forest", "fenerbahce", "marseille", "lille", "palmeiras", "al qadsiah",
  "troyes", "sheffield wednesday", "leicester city", "stockport county", "sutton united",
  "kidderminster harriers", "southampton", "luton town", "exeter city", "walsall",
  "manchester evening news", "georgia southern eagles", "cracovia", "larne",
  "standard liege", "midtjylland", "vitoria", "gaziantep", "valencia", "end of loan", "end of contract", "heart of midlothian", "preston north end", "queen of the south"
]);
const nonPlayerTokens = new Set([
  "club", "city", "united", "town", "county", "athletic", "sporting", "deportivo",
  "racing", "eagles", "news", "wanderers", "rovers", "albion", "hotspur", "stade",
  "olympique", "first", "team", "fc", "cf", "afc", "league", "cup",
  "stadium", "manager", "coach", "reserve", "reserves", "academy", "women",
  "womens", "under", "u21", "u23", "u18"
]);
const singleNamePlayers = new Set(["allan", "endrick", "neymar", "pele", "kaka", "hulk", "fred", "rodri", "nani", "ruan", "maestro"]);
function isLikelyPlayerName(name) {
  const key = normalize(name);
  if (!key || knownClubNames.has(key) || nonPlayerNames.has(key)) return false;
  const words = key.split(" ");
  if (words.length === 1) return singleNamePlayers.has(key);
  if (words.length > 4 || words.some(word => nonPlayerTokens.has(word))) return false;
  return /^[a-z]+(?: [a-z]+){1,3}$/.test(key);
}
const pageTitles = await findSeasonPages();
const pageByKey = new Map();
for (const page of pageTitles) {
  const key = canonicalName(page.title);
  if (!key) continue;
  const list = pageByKey.get(key) ?? [];
  list.push(page);
  pageByKey.set(key, list);
}
const matches = [];
const missingClubs = [];
for (const club of gameClubs) {
  const key = canonicalName(club.name);
  const candidates = pageByKey.get(key) ?? [];
  if (candidates.length) {
    const preferred = PREFERRED_LANGUAGE[club.league] ?? "en";
    const selected = candidates.find(page => page.language === preferred)
      ?? candidates.find(page => page.language === "en")
      ?? candidates[0];
    matches.push({ club, title: selected.title, language: selected.language });
  } else missingClubs.push({ club: club.name, reason: "no_season_page" });
}
const imported = [];
const errors = [];
const matchLanguages = [...new Set(matches.map(item => item.language))];
for (const language of matchLanguages) {
  const languageMatches = matches.filter(item => item.language === language);
  for (let index = 0; index < languageMatches.length; index += 20) {
    const batch = languageMatches.slice(index, index + 20);
    const data = await apiJson({
      action: "query",
      prop: "revisions",
      rvprop: "ids|content",
      rvslots: "main",
      titles: batch.map(item => item.title).join("|"),
      format: "json",
      formatversion: "2"
    }, API_BY_LANG[language]);
    const pages = data.query?.pages ?? [];
    for (const item of batch) {
      const page = pages.find(entry => entry.title === item.title);
      const revision = page?.revisions?.[0];
      const wikitext = revision?.slots?.main?.content;
      if (!wikitext || page.missing) {
        errors.push({ club: item.club.name, reason: "page_content_missing", page: item.title, language });
        continue;
      }
      try {
        const players = parseSquad(wikitext, isLikelyPlayerName);
        if (!players.length) {
          errors.push({ club: item.club.name, reason: "squad_table_not_parsed", page: item.title, language });
          continue;
        }
        const sourceUrl = `https://${language}.wikipedia.org/w/index.php?title=` + encodeURIComponent(page.title) + "&oldid=" + revision.revid;
        imported.push({
          id: item.club.id,
          name: item.club.name,
          league: item.club.league,
          season: SEASON,
          completeness: players.length >= 11 && players.length <= 50 && players.some(player => ["GK", "G"].includes(player.position)) ? "reconstructed" : "incomplete",
          source: { url: sourceUrl, page: page.title, revision: String(revision.revid), license: LICENSE, language, type: "season-page" },
          players: players.map(player => ({
            id: item.club.id + "-" + normalize(player.name).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""),
            name: player.name,
            position: player.position,
            ...(player.age ? { age: player.age } : {}),
            sourceUrl,
            sourcePage: page.title,
            sourceRevision: String(revision.revid),
            sourceLanguage: language,
            license: LICENSE
          }))
        });
      } catch (error) {
        errors.push({ club: item.club.name, reason: String(error), page: item.title, language });
      }
    }
    if (index + 20 < languageMatches.length) await new Promise(resolve => setTimeout(resolve, 2500));
  }
}

const matchedSeasonClubIds = new Set(matches.map(item => item.club.id));
const fallbackTargets = gameClubs.filter(club => !matchedSeasonClubIds.has(club.id)); // Fill gaps from each club's own current first-team page when a season page is unavailable.
const fallbackMatches = [];
const matchedFallbackIds = new Set();
for (let index = 0; index < fallbackTargets.length; index += 10) {
  const batch = fallbackTargets.slice(index, index + 10);
  const query = batch.map(club => `"${club.name}"`).join(" OR ") + " football club";
  const data = await apiJson({
    action: "query",
    list: "search",
    srsearch: query,
    srnamespace: "0",
    srlimit: "100",
    format: "json"
  });
  for (const page of data.query?.search ?? []) {
    if (excludedPage(page.title) || /^2026[–-]27\s+.+\s+season$/i.test(page.title)) continue;
    const key = canonicalName(page.title);
    const club = batch.find(candidate => canonicalName(candidate.name) === key);
    if (club && !matchedFallbackIds.has(club.id)) {
      fallbackMatches.push({ club, title: page.title });
      matchedFallbackIds.add(club.id);
    }
  }
  console.log(`Current-club page search: ${Math.min(index + batch.length, fallbackTargets.length)}/${fallbackTargets.length}`);
  if (index + 10 < fallbackTargets.length) await new Promise(resolve => setTimeout(resolve, 5000));
}

let fallbackImported = 0;
for (let index = 0; index < fallbackMatches.length; index += 20) {
  const batch = fallbackMatches.slice(index, index + 20);
  const data = await apiJson({
    action: "query",
    prop: "revisions",
    rvprop: "ids|content",
    rvslots: "main",
    titles: batch.map(item => item.title).join("|"),
    format: "json",
    formatversion: "2"
  });
  const pages = data.query?.pages ?? [];
  for (const item of batch) {
    const page = pages.find(entry => entry.title === item.title);
    const revision = page?.revisions?.[0];
    const wikitext = revision?.slots?.main?.content;
    if (!wikitext || page.missing) continue;
    const players = parseSquad(wikitext, isLikelyPlayerName);
    if (players.length < 8) continue;
    const sourceUrl = "https://en.wikipedia.org/w/index.php?title=" + encodeURIComponent(page.title) + "&oldid=" + revision.revid;
    const candidate = {
      id: item.club.id,
      name: item.club.name,
      league: item.club.league,
      season: SEASON,
      completeness: players.length >= 11 && players.some(player => ["GK", "G"].includes(player.position)) ? "reconstructed" : "incomplete",
      source: { url: sourceUrl, page: page.title, revision: String(revision.revid), license: LICENSE, type: "current-club-page-fallback" },
      players: players.map(player => ({
        id: item.club.id + "-" + normalize(player.name).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""),
        name: player.name,
        position: player.position,
        ...(player.age ? { age: player.age } : {}),
        sourceUrl,
        sourcePage: page.title,
        sourceRevision: String(revision.revid),
        license: LICENSE
      }))
    };
    const existingIndex = imported.findIndex(club => club.id === candidate.id);
    if (existingIndex < 0) {
      imported.push(candidate);
      fallbackImported++;
    } else {
      const existing = imported[existingIndex];
      const improvesCompleteness = existing.completeness === "incomplete" && candidate.completeness === "reconstructed";
      const materiallyLarger = candidate.players.length >= existing.players.length + 5;
      const sameSourceRevision = existing.source?.page === candidate.source?.page
        && existing.source?.revision === candidate.source?.revision;
      if (sameSourceRevision || improvesCompleteness || materiallyLarger) {
        // Re-parse the same source revision after parser fixes, even when the clean
        // roster is shorter than the previous polluted extraction.
        imported[existingIndex] = candidate;
        fallbackImported++;
      }
    }
  }
  if (index + 20 < fallbackMatches.length) await new Promise(resolve => setTimeout(resolve, 1600));
}


async function wikidataJson(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: { "user-agent": "GlobalFootballManager/1.0 (free squad data)", ...(options.headers ?? {}) },
    signal: AbortSignal.timeout(45000)
  });
  if (!response.ok) throw new Error("Wikidata HTTP " + response.status);
  return response.json();
}
function wikidataPosition(label = "") {
  const value = normalize(label);
  if (/goalkeeper|goal keep|keeper/.test(value)) return "GK";
  if (/centre back|center back|central defender|sweeper|defender|full back|wing back|left back|right back/.test(value)) return "CB";
  if (/left winger|right winger|winger|wide midfielder/.test(value)) return "W";
  if (/striker|centre forward|center forward|forward|second striker/.test(value)) return "ST";
  if (/defensive midfielder|holding midfielder/.test(value)) return "DM";
  if (/attacking midfielder|offensive midfielder/.test(value)) return "AM";
  if (/midfielder|central midfield/.test(value)) return "CM";
  return null;
}
async function importWikidataSquads() {
  const current = new Map(imported.map(entry => [entry.id, entry]));
  const targets = gameClubs.filter(club => {
    const entry = current.get(club.id);
    return !entry || entry.players.length < 18 || entry.completeness !== "reconstructed";
  });
  const entities = [];
  for (let index = 0; index < targets.length; index++) {
    const club = targets[index];
    try {
      const data = await wikidataJson("https://www.wikidata.org/w/api.php?" + new URLSearchParams({
        action: "wbsearchentities", search: club.name, language: "en", uselang: "en",
        type: "item", limit: "8", format: "json", origin: "*"
      }));
      const candidates = (data.search ?? []).filter(item =>
        /football club|association football|soccer club|football team/i.test(item.description ?? "")
      );
      const exact = candidates.find(item => canonicalName(item.label) === canonicalName(club.name));
      const contained = candidates.find(item => canonicalName(item.label).includes(canonicalName(club.name))
        || canonicalName(club.name).includes(canonicalName(item.label)));
      const selected = exact ?? contained;
      if (selected) entities.push({ club, qid: selected.id, label: selected.label });
    } catch (error) {
      errors.push({ club: club.name, reason: "wikidata_entity_lookup: " + String(error) });
    }
    if (index % 8 === 7) await new Promise(resolve => setTimeout(resolve, 1000));
  }
  let added = 0;
  for (let index = 0; index < entities.length; index += 25) {
    const batch = entities.slice(index, index + 25);
    const values = batch.map(item => "wd:" + item.qid).join(" ");
    const query = "SELECT ?player ?playerLabel ?club ?clubLabel ?positionLabel ?birth WHERE {\n" +
      "VALUES ?club { " + values + " }\n" +
      "?player p:P54 ?membership . ?membership ps:P54 ?club .\n" +
      "FILTER NOT EXISTS { ?membership pq:P582 ?ended . }\n" +
      "?player wdt:P106 wd:Q937857 . ?player wdt:P413 ?position .\n" +
      "OPTIONAL { ?player wdt:P569 ?birth . }\n" +
      'SERVICE wikibase:label { bd:serviceParam wikibase:language "en". }\n}';
    try {
      const data = await wikidataJson("https://query.wikidata.org/sparql?" + new URLSearchParams({ query, format: "json" }), {
        headers: { accept: "application/sparql-results+json" }
      });
      const byQid = new Map(batch.map(item => [item.qid, item]));
      const playersByClub = new Map();
      for (const row of data.results?.bindings ?? []) {
        const qid = row.club.value.split("/").pop();
        const item = byQid.get(qid);
        const name = row.playerLabel?.value?.trim();
        const position = wikidataPosition(row.positionLabel?.value);
        if (!item || !name || !position || name.length > 80) continue;
        const list = playersByClub.get(item.club.id) ?? [];
        if (!list.some(player => normalize(player.name) === normalize(name))) {
          const birth = row.birth?.value?.slice(0, 10);
          let age;
          if (birth && /^\\d{4}-\\d{2}-\\d{2}$/.test(birth)) {
            age = 2026 - Number(birth.slice(0, 4));
            if (birth.slice(5) > "12-29") age--;
            if (age < 15 || age > 50) age = undefined;
          }
          list.push({
            id: item.club.id + "-" + normalize(name).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""),
            name, position, ...(age ? { age } : {}),
            sourceUrl: "https://www.wikidata.org/wiki/" + row.player.value.split("/").pop(),
            sourcePage: row.player.value.split("/").pop(),
            sourceRevision: "live-query", sourceLanguage: "en", license: "CC0"
          });
          playersByClub.set(item.club.id, list);
        }
      }
      for (const item of batch) {
        const players = playersByClub.get(item.club.id) ?? [];
        if (players.length < 11 || !players.some(player => player.position === "GK")) continue;
        const candidate = {
          id: item.club.id, name: item.club.name, league: item.club.league, season: SEASON,
          completeness: players.length >= 18 ? "reconstructed" : "incomplete",
          source: { url: "https://query.wikidata.org/", page: item.label, revision: "live-query", license: "CC0", language: "en", type: "wikidata-current-membership" },
          players: players.slice(0, 45)
        };
        const old = current.get(item.club.id);
        if (!old || candidate.players.length > old.players.length + 3
          || (old.completeness === "incomplete" && candidate.completeness === "reconstructed")) {
          current.set(item.club.id, candidate);
          added++;
        }
      }
    } catch (error) {
      errors.push({ club: batch.map(item => item.club.name).join(", "), reason: "wikidata_squad_query: " + String(error) });
    }
    if (index + 25 < entities.length) await new Promise(resolve => setTimeout(resolve, 3000));
  }
  imported.splice(0, imported.length, ...current.values());
  return { clubsMatched: entities.length, squadsAddedOrImproved: added };
}
const wikidataReport = await importWikidataSquads();

const report = {
  mode: process.argv.includes("--write") ? "write" : "dry-run",
  season: SEASON,
  gameClubs: gameClubs.length,
  seasonPagesFound: pageTitles.length,
  wikidataClubEntitiesMatched: wikidataReport.clubsMatched,
  wikidataSquadsAddedOrImproved: wikidataReport.squadsAddedOrImproved,
  pageMatches: matches.length,
  fallbackClubPagesFound: fallbackMatches.length,
  fallbackSquadsAddedOrImproved: fallbackImported,
  clubsImported: imported.length,
  playerRowsImported: imported.reduce((sum, club) => sum + club.players.length, 0),
  reconstructedClubs: imported.filter(club => club.completeness === "reconstructed").length,
  incompleteClubs: imported.filter(club => club.completeness === "incomplete").length,
  missingClubs,
  errors,
  clubs: imported.map(club => ({ name: club.name, league: club.league, page: club.source.page, players: club.players.length, completeness: club.completeness }))
};

if (process.argv.includes("--write")) {
  const path = resolve(root, "data/squads.json");
  const existing = JSON.parse(await readFile(path, "utf8"));
  const cleanedExisting = existing.clubs.map(club => {
    const players = (club.players || []).filter(player => isLikelyPlayerName(player.name));
    const hasMinimumSquad = players.length >= 11 && players.some(player => ["GK", "G"].includes(player.position));
    const completeness = club.completeness === "attested" && hasMinimumSquad
      ? "attested"
      : club.completeness === "reconstructed" && hasMinimumSquad
        ? "reconstructed"
        : "incomplete";
    return { ...club, completeness, players };
  });
  const map = new Map(cleanedExisting.map(club => [club.id + ":" + club.season, club]));
  for (const club of imported) map.set(club.id + ":" + club.season, club);
  const output = {
    schemaVersion: 1,
    season: SEASON,
    status: "partial_import",
    sourcePolicy: "Free public sources only. Wikipedia-derived squad text is CC BY-SA 4.0 and must retain attribution and ShareAlike terms.",
    sources: ["wikipedia-squad-pages", "wikidata-current-membership"],
    clubs: [...map.values()],
    notes: [
      "Wikipedia contributors are credited through each source page and revision URL.",
      "Squads are reconstructed from cited first-team tables, not independently attested as complete.",
      "Every Wikipedia-derived player row preserves source attribution and CC BY-SA 4.0; Wikidata-derived rows are CC0.",
      "Wikidata membership imports require an active (no end-date) club-membership statement, footballer occupation and a sourced playing-position statement; no country-only membership is guessed."
    ]
  };
  await writeFile(path, JSON.stringify(output, null, 2) + "\n");
}

console.log(JSON.stringify(report, null, 2));
