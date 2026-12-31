import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const file = path.join(here, "../data/squads.json");
const data = JSON.parse(fs.readFileSync(file, "utf8"));
const errors = [];

if (!Array.isArray(data.clubs) || data.clubs.length === 0) {
  errors.push("squads.json must contain a non-empty clubs array");
}
if (!String(data.sourcePolicy || "").includes("ShareAlike")) {
  errors.push("sourcePolicy must disclose the CC BY-SA ShareAlike obligation");
}

for (const club of data.clubs || []) {
  const source = club.source || {};
  for (const field of ["url", "page", "revision", "license"]) {
    if (!source[field]) errors.push(`${club.name}: missing source.${field}`);
  }
  if (source.license !== "CC-BY-SA-4.0") {
    errors.push(`${club.name}: unexpected or undocumented source license (${source.license || "missing"})`);
  }
  if (!source.language || !["en", "tr", "es", "de", "it", "fr", "nl", "pt", "pl", "ru", "uk", "cs", "hu", "ro", "bg", "hr", "sr", "el", "sv", "da", "no"].includes(source.language)) {
    errors.push(`${club.name}: missing or unsupported source language.`);
  }
  for (const player of club.players || []) {
    for (const field of ["sourceUrl", "sourcePage", "sourceRevision", "sourceLanguage", "license"]) {
      if (!player[field]) errors.push(`${club.name} / ${player.name}: missing player.${field}`);
    }
    if (player.license !== "CC-BY-SA-4.0") {
      errors.push(`${club.name} / ${player.name}: unexpected player license (${player.license || "missing"}).`);
    }
    if (player.sourceUrl !== source.url || player.sourcePage !== source.page || player.sourceRevision !== String(source.revision) || player.sourceLanguage !== source.language) {
      errors.push(`${club.name} / ${player.name}: player provenance does not match its club source.`);
    }
  }
}

const noticesPath = path.join(here, "../data/THIRD_PARTY_NOTICES.md");
const notices = fs.readFileSync(noticesPath, "utf8");
for (const club of data.clubs || []) {
  if (club.source?.url && !notices.includes(club.source.url)) {
    errors.push(`${club.name}: source URL is missing from THIRD_PARTY_NOTICES.md.`);
  }
}

if (errors.length) {
  console.error("Squad data licensing audit failed:");
  for (const error of errors) console.error(`- ${error}`);
  process.exit(1);
}

console.log(`Squad data licensing audit passed: ${data.clubs.length} clubs have page, revision, URL and CC BY-SA 4.0 metadata.`);
