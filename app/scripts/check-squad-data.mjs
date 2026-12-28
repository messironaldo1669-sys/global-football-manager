import { readFile } from "node:fs/promises";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import assert from "node:assert/strict";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const file = JSON.parse(await readFile(resolve(root, "data/squads.json"), "utf8"));
assert.equal(file.schemaVersion, 1, "unsupported squad data schema");
assert.equal(file.season, "2026/27", "unexpected squad season");
assert.ok(Array.isArray(file.clubs), "clubs must be an array");
const clubKeys = new Set();
for (const club of file.clubs) {
  assert.ok(club.id && club.name && club.league, "each club needs id, name and league");
  const key = club.id + ":" + club.season;
  assert.ok(!clubKeys.has(key), "duplicate club-season: " + key);
  clubKeys.add(key);
  assert.ok(["attested", "reconstructed", "incomplete"].includes(club.completeness), key + ": invalid completeness status");
  assert.ok(club.source && club.source.url && club.source.page && club.source.revision, key + ": source URL, page and revision are required");
  assert.ok(Array.isArray(club.players), key + ": players must be an array");
  const playerKeys = new Set();
  for (const player of club.players) {
    assert.ok(player.id && player.name && player.position, key + ": player id, name and position are required");
    assert.ok(player.sourcePage && player.sourceRevision, key + "/" + player.name + ": row-level source page and revision required");
    assert.ok(!playerKeys.has(player.id), key + ": duplicate player id " + player.id);
    playerKeys.add(player.id);
  }
  if (club.completeness === "attested") {
    assert.ok(club.players.length >= 11, key + ": attested squad must have at least 11 players");
    assert.ok(club.players.some(p => ["GK", "G", "Goalkeeper"].includes(p.position)), key + ": attested squad must include a goalkeeper");
  }
}
console.log("Squad data validation OK — " + file.clubs.length + " club-season(s); " + file.clubs.reduce((n, c) => n + c.players.length, 0) + " sourced player rows.");
if (!file.clubs.length) console.log("No squads imported yet; validation is ready for the first verified dataset.");
