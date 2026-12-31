import { readFile } from "node:fs/promises";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import assert from "node:assert/strict";
import { setup } from "../src/logic.js";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const file = JSON.parse(await readFile(resolve(root, "data/squads.json"), "utf8"));
const allowedLicences = new Set(["CC0-1.0", "CC-BY-SA-4.0", "public-domain"]);
const allowedLanguages = new Set(["en", "tr", "es", "de", "it", "fr", "nl", "pt", "pl", "ru", "uk", "cs", "hu", "ro", "bg", "hr", "sr", "el", "sv", "da", "no"]);
const allowedSourceTypes = new Set(["season-page", "current-club-page-fallback"]);
const knownClubNames = new Set(setup(["squad-data-audit"]).leagues.flatMap(league => league.table.map(club => normalize(club.name))));
const knownNonPlayerNames = new Set(["first team", "burnley", "swansea city", "benfica", "monaco", "girona", "napoli", "bayern munich", "real madrid", "crystal palace", "liverpool", "arsenal", "chelsea", "manchester city", "manchester united", "inter milan", "everton", "tottenham hotspur", "nottingham forest", "fenerbahce", "marseille", "lille", "palmeiras", "al qadsiah", "troyes", "sheffield wednesday", "leicester city", "stockport county", "sutton united", "kidderminster harriers", "southampton", "luton town", "exeter city", "walsall", "manchester evening news", "georgia southern eagles", "cracovia", "larne", "standard liege", "midtjylland", "vitoria", "gaziantep", "valencia", "end of loan", "end of contract", "heart of midlothian", "preston north end", "queen of the south"]);
const nonPlayerTokens = new Set(["club", "city", "united", "town", "county", "athletic", "sporting", "deportivo", "racing", "eagles", "news", "wanderers", "rovers", "albion", "hotspur", "stade", "olympique", "first", "team", "fc", "cf", "afc", "league", "cup", "stadium", "manager", "coach", "reserve", "reserves", "academy", "women", "womens", "under", "u21", "u23", "u18", "captain", "vice", "vice captain", "loan"]);
const singleNamePlayers = new Set(["allan","endrick","neymar","pele","kaka","hulk","fred","rodri","nani","ruan","maestro","otavio","arthur","chuki","mariano","jonny","yeremay","djene","davinchi","juanmi","ramon","haitam","chupete","alemao","peque","alfon","pepelu","gerard","evanilson","costinha","amad","joelinton","murillo","chiquinho","figueiredo","robinho","sorriso","weverson","lucao","aranha","maracas","landerson","kiko","alan","albion rrahmani"]);
function normalize(value) {
  return value.normalize("NFKD").replace(/\p{M}/gu, "").replace(/ı/g, "i").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim().replace(/\s+/g, " ");
}

assert.equal(file.schemaVersion, 1, "unsupported squad data schema");
assert.equal(file.season, "2026/27", "unexpected squad season");
assert.ok(Array.isArray(file.clubs), "clubs must be an array");

const clubKeys = new Set();
let playerCount = 0;
for (const club of file.clubs) {
  assert.ok(club.id && club.name && club.league && club.season, "each club needs id, name, league and season");
  const key = club.id + ":" + club.season;
  assert.ok(!clubKeys.has(key), "duplicate club-season: " + key);
  clubKeys.add(key);
  assert.ok(["attested", "reconstructed", "incomplete"].includes(club.completeness), key + ": invalid completeness status");
  assert.ok(club.source && club.source.url && club.source.page && club.source.revision && club.source.license,
    key + ": source URL, page, revision and licence are required");
  assert.ok(allowedLicences.has(club.source.license), key + ": unapproved or undocumented source licence");
  if (club.source.language !== undefined) assert.ok(allowedLanguages.has(club.source.language), key + ": unsupported source language");
  if (club.source.type !== undefined) assert.ok(allowedSourceTypes.has(club.source.type), key + ": unsupported source type");
  assert.ok(Array.isArray(club.players), key + ": players must be an array");

  const playerKeys = new Set();
  for (const player of club.players) {
    assert.ok(player.id && player.name && player.position, key + ": player id, name and position are required");
    assert.ok(!/\\[\\[|\\]\\]|vice[- ]?captain|\\bcaptain\\b/i.test(player.name),
      key + "/" + player.name + ": markup or squad-role annotation was imported as a player name.");
    assert.ok(player.sourceUrl && player.sourcePage && player.sourceRevision && player.license,
      key + "/" + player.name + ": row-level source URL, page, revision and licence are required");
    assert.ok(allowedLicences.has(player.license), key + "/" + player.name + ": unapproved or undocumented source licence");
    if (player.sourceLanguage !== undefined) assert.ok(allowedLanguages.has(player.sourceLanguage),
      key + "/" + player.name + ": unsupported player source language");
    if (player.age !== undefined) {
      assert.ok(Number.isInteger(player.age) && player.age >= 15 && player.age <= 50,
        key + "/" + player.name + ": sourced age must be an integer between 15 and 50");
    }
    const normalizedPlayerName = normalize(player.name);
    const nameParts = normalizedPlayerName.split(" ");
    assert.ok(!knownClubNames.has(normalizedPlayerName) && !knownNonPlayerNames.has(normalizedPlayerName)
      && (!nameParts.some(part => nonPlayerTokens.has(part)) || singleNamePlayers.has(normalizedPlayerName))
      && (nameParts.length >= 2 && nameParts.length <= 4 || singleNamePlayers.has(normalizedPlayerName)),
      key + "/" + player.name + ": club or page label was imported as a player.");
    assert.ok(!playerKeys.has(player.id), key + ": duplicate player id " + player.id);
    playerKeys.add(player.id);
    playerCount++;
  }
  if (club.completeness === "attested") {
    assert.ok(club.players.length >= 11, key + ": attested squad must have at least 11 players");
    assert.ok(club.players.some(p => ["GK", "G", "Goalkeeper"].includes(p.position)), key + ": attested squad must include a goalkeeper");
  }
}

console.log("Squad data validation OK — " + file.clubs.length + " club-season(s); " + playerCount + " sourced player rows.");
if (!file.clubs.length) console.log("No squads imported yet; validation is ready for the first verified dataset.");
