import { readFile, writeFile } from "node:fs/promises";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { setup } from "../src/logic.js";
import { parseSquad } from "./lib/wikipedia-squad-parser.mjs";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SEASON = "2026/27"; // Refresh requested 2026-12-31
const SEASON_SEARCH = 'intitle:"2026–27" intitle:season';
const LICENSE = "CC-BY-SA-4.0";
const API_BY_LANG = Object.fromEntries(["en","tr","es","de","it","fr","nl","pt","pl","ru","uk","cs","hu","ro","bg","hr","sr","el","sv","da","no"].map(language =>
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
  "bayer 04 leverkusen": "bayer leverkusen",
  "bb erzurumspor": "erzurumspor",
  "gaziantep fk": "gaziantep",
  "sc cambuur": "cambuur",
  "club brugge": "brugge",
  "kv mechelen": "mechelen",
  "oh leuven": "leuven",
  "raal la louviere": "la louviere",
  "st johnstone": "st johnstone",
  "sk beveren": "beveren",
  "lommel sk": "lommel",
  "ado den haag": "ado den haag",
  "pec zwolle": "pec zwolle",
  "sparta rotterdam": "sparta",
  "fortuna sittard": "fortuna sittard",
  "sporting charleroi": "charleroi"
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
  const label = String(params.titles || params.srsearch || params.action || "query").slice(0, 100);
  for (let attempt = 1; attempt <= 4; attempt++) {
    try {
      console.log(`Wikipedia API ${new URL(apiUrl).hostname}: ${label} (attempt ${attempt}/4)`);
      const response = await fetch(url, {
        headers: { "user-agent": "GlobalFootballManager/1.0 (open squad data import; https://github.com/messironaldo1669-sys/global-football-manager)" },
        signal: AbortSignal.timeout(20000)
      });
      if (response.ok) return await response.json();
      lastError = new Error("Wikipedia API HTTP " + response.status);
      if (![429, 500, 502, 503, 504].includes(response.status)) break;
      const retryAfter = Number(response.headers.get("retry-after"));
      const backoff = Number.isFinite(retryAfter) && retryAfter > 0
        ? Math.min(60000, retryAfter * 1000 + 1000)
        : Math.min(30000, 2000 * 2 ** (attempt - 1));
      if (attempt < 4) await new Promise(resolve => setTimeout(resolve, backoff));
    } catch (error) {
      lastError = error;
      if (attempt < 4) await new Promise(resolve => setTimeout(resolve, Math.min(30000, 2000 * 2 ** (attempt - 1))));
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
          completeness: players.length >= 18 && players.length <= 50 && players.some(player => ["GK", "G"].includes(player.position)) ? "reconstructed" : "incomplete",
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

const currentById = new Map(imported.map(club => [club.id, club]));
const fallbackTargets = gameClubs.filter(club => {
  const current = currentById.get(club.id);
  const hasKeeper = current?.players?.some(player => ["GK", "G"].includes(player.position));
  return !current || current.players.length < 18 || current.players.length > 50 || !hasKeeper;
});
const fallbackMatches = [];
const matchedFallbackIds = new Set();
const fallbackLanguages = [...new Set(fallbackTargets.map(club => PREFERRED_LANGUAGE[club.league] ?? "en"))];
if (!fallbackLanguages.includes("en")) fallbackLanguages.push("en");
// Search each club independently. A large OR query was returning too few usable
// exact-title matches, leaving many clubs without a current squad-page fallback.
for (const language of fallbackLanguages) {
  const languageTargets = fallbackTargets.filter(club => {
    if (matchedFallbackIds.has(club.id)) return false;
    const preferred = PREFERRED_LANGUAGE[club.league] ?? "en";
    return language === preferred || language === "en";
  });
  for (let index = 0; index < languageTargets.length; index++) {
    const club = languageTargets[index];
    const queries = [`"${club.name}"`, `"${club.name}" football squad`];
    let found = null;
    for (const query of queries) {
      const data = await apiJson({
        action: "query",
        list: "search",
        srsearch: query,
        srnamespace: "0",
        srlimit: "30",
        format: "json"
      }, API_BY_LANG[language]);
      const results = data.query?.search ?? [];
      found = results.find(page => !excludedPage(page.title)
        && !/^2026[–-]27\s+.+\s+season$/i.test(page.title)
        && canonicalName(page.title) === canonicalName(club.name));
      if (found) break;
    }
    if (found) {
      fallbackMatches.push({ club, title: found.title, language });
      matchedFallbackIds.add(club.id);
    }
    if ((index + 1) % 10 === 0 || index + 1 === languageTargets.length) {
      console.log(`Current-club page search (${language}): ${index + 1}/${languageTargets.length}`);
    }
    if (index + 1 < languageTargets.length) await new Promise(resolve => setTimeout(resolve, 900));
  }
}
let fallbackImported = 0;
for (let index = 0; index < fallbackMatches.length; index += 20) {
  const batch = fallbackMatches.slice(index, index + 20);
  const byLanguage = new Map();
  for (const item of batch) {
    const list = byLanguage.get(item.language) ?? [];
    list.push(item);
    byLanguage.set(item.language, list);
  }
  for (const [language, languageBatch] of byLanguage) {
    const data = await apiJson({
      action: "query",
      prop: "revisions",
      rvprop: "ids|content",
      rvslots: "main",
      titles: languageBatch.map(item => item.title).join("|"),
      format: "json",
      formatversion: "2"
    }, API_BY_LANG[language]);
    const pages = data.query?.pages ?? [];
    for (const item of languageBatch) {
      const page = pages.find(entry => entry.title === item.title);
      const revision = page?.revisions?.[0];
      const wikitext = revision?.slots?.main?.content;
      if (!wikitext || page.missing) continue;
      const players = parseSquad(wikitext, isLikelyPlayerName);
      const hasKeeper = players.some(player => ["GK", "G"].includes(player.position));
      if (players.length < 11 || players.length > 50 || !hasKeeper) continue;
      const sourceUrl = `https://${language}.wikipedia.org/w/index.php?title=` + encodeURIComponent(page.title) + "&oldid=" + revision.revid;
      const candidate = {
        id: item.club.id,
        name: item.club.name,
        league: item.club.league,
        season: SEASON,
        completeness: "reconstructed",
        source: { url: sourceUrl, page: page.title, revision: String(revision.revid), license: LICENSE, language, type: "current-club-page-fallback" },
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
      };
      const existingIndex = imported.findIndex(club => club.id === candidate.id);
      if (existingIndex < 0) {
        imported.push(candidate);
        fallbackImported++;
      } else {
        const existing = imported[existingIndex];
        const existingHasValidRoster = existing.players.length >= 11 && existing.players.length <= 50
          && existing.players.some(player => ["GK", "G"].includes(player.position));
        if (!existingHasValidRoster || (existing.completeness === "incomplete" && candidate.players.length > existing.players.length + 4)) {
          imported[existingIndex] = candidate;
          fallbackImported++;
        }
      }
    }
    if (index + 20 < fallbackMatches.length) await new Promise(resolve => setTimeout(resolve, 1500));
  }
}

const report = {
  mode: process.argv.includes("--write") ? "write" : "dry-run",
  season: SEASON,
  gameClubs: gameClubs.length,
  seasonPagesFound: pageTitles.length,
  pageMatches: matches.length,
  fallbackClubPagesFound: fallbackMatches.length,
  fallbackSquadsAddedOrImproved: fallbackImported,
  clubsImported: imported.length,
  playerRowsImported: imported.reduce((sum, club) => sum + club.players.length, 0),
  reconstructedClubs: imported.filter(club => club.completeness === "reconstructed").length,
  playablePartialClubs: imported.filter(club => club.completeness === "incomplete" && club.players.length >= 11).length,
  incompleteClubs: imported.filter(club => club.completeness === "incomplete").length,
  missingClubs,
  errors,
  clubs: imported.map(club => ({ name: club.name, league: club.league, page: club.source.page, players: club.players.length, completeness: club.completeness }))
};

if (process.argv.includes("--write")) {
  const path = resolve(root, "data/squads.json");
  const existing = JSON.parse(await readFile(path, "utf8"));
  const cleanedExisting = existing.clubs.map(club => {
    const language = club.source?.language || (club.source?.url ? new URL(club.source.url).hostname.split(".")[0] : "en");
    const source = { ...club.source, language };
    const players = (club.players || []).filter(player => isLikelyPlayerName(player.name))
      .map(player => ({ ...player, sourceLanguage: player.sourceLanguage || language, sourceUrl: player.sourceUrl || source.url, sourcePage: player.sourcePage || source.page, sourceRevision: player.sourceRevision || String(source.revision), license: player.license || source.license }));
    const hasMinimumSquad = players.length >= 11 && players.some(player => ["GK", "G"].includes(player.position));
    const completeness = club.completeness === "attested" && hasMinimumSquad
      ? "attested"
      : club.completeness === "reconstructed" && hasMinimumSquad
        ? "reconstructed"
        : "incomplete";
    return { ...club, source, completeness, players };
  });
  const map = new Map(cleanedExisting.map(club => [club.id + ":" + club.season, club]));
  for (const club of imported) map.set(club.id + ":" + club.season, club);
  const output = {
    schemaVersion: 1,
    season: SEASON,
    status: [...map.values()].filter(club => club.season === SEASON && club.completeness === "reconstructed").length === gameClubs.length ? "complete_reconstruction" : "partial_import",
    sourcePolicy: "Free public sources only. Wikipedia-derived squad text is CC BY-SA 4.0 and must retain attribution and ShareAlike terms.",
    sources: ["wikipedia-squad-pages"],
    clubs: [...map.values()],
    notes: [
      "Wikipedia contributors are credited through each source page and revision URL.",
      "Squads are reconstructed from cited first-team tables, not independently attested as complete.",
      "Every player row preserves its own source URL, page, revision and CC BY-SA 4.0 licence.",
      "Changes are limited to table parsing and name normalisation; no club membership is guessed from country-only datasets."
    ]
  };
  await writeFile(path, JSON.stringify(output, null, 2) + "\n");

  const attribution = [...map.values()]
    .filter(club => club.season === SEASON && club.source?.url && club.source?.page && club.source?.revision)
    .sort((a, b) => a.name.localeCompare(b.name, "en"))
    .map(club => `- **${club.name}** — [${club.source.page}](${club.source.url}) (revision ${club.source.revision}); ${club.source.license || LICENSE}.`)
    .join("\n");
  const notice = `# Third-party data notices

This notice documents the provenance of squad data distributed with Global Football Manager. It is not legal advice or a guarantee that every third-party right has been cleared.

## Wikipedia-derived squad data

Squad names and broad positions are adapted from Wikipedia articles under **Creative Commons Attribution-ShareAlike 4.0 International (CC BY-SA 4.0)**.

- License: https://creativecommons.org/licenses/by-sa/4.0/
- Each imported club records its source page, revision, revision-specific URL, language and license in \`squads.json\`.
- Every player row retains its source URL, page, revision, language and license.
- Adapted Wikipedia-derived database content must retain attribution and applicable ShareAlike terms when redistributed. Do not relicense this adapted content under a more restrictive proprietary data license.
- Ratings, ages, market values and wages are game estimates unless an individual field explicitly records a separate source.

### Source-page attribution

${attribution || "No sourced squad pages are currently recorded."}

## OpenFootball data

OpenFootball fixture, club and competition datasets are public domain / CC0 where identified in the relevant repositories:

- https://github.com/openfootball/football.json
- https://github.com/openfootball/europe
- https://github.com/openfootball/clubs
- CC0 1.0: https://creativecommons.org/publicdomain/zero/1.0/

These datasets do not establish rights to player squads, club crests, league logos, photographs or trademarks.

## Assets and trademarks

Official badges, competition marks, player photographs, sponsor marks and other visual assets require separate rights clearance. Use original artwork or assets with documented redistribution rights unless permission has been obtained.

## Data quality

The dataset currently contains ${[...map.values()].filter(club => club.season === SEASON).length} club records for ${SEASON}. A \`reconstructed\` record is not an independent guarantee that a roster is complete or current. Incomplete squads may be playable when at least 11 sourced players, including a goalkeeper, are available; generated fillers must remain clearly labelled in-game.

## Release checklist

1. Keep this notice and per-row source metadata with redistributed adapted squad data.
2. Confirm compliance with CC BY-SA 4.0, including ShareAlike obligations.
3. Distinguish estimated ratings, ages, values and wages from sourced facts.
4. Remove sources whose provenance or license cannot be verified.
5. Audit logos, photos, fonts, sounds and other assets separately.
6. Obtain qualified legal advice for the target countries and distribution model; no dataset guarantees zero legal risk.
`;
  await writeFile(resolve(root, "data/THIRD_PARTY_NOTICES.md"), notice);
}

console.log(JSON.stringify(report, null, 2));
