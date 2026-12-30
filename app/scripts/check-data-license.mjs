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
}

if (errors.length) {
  console.error("Squad data licensing audit failed:");
  for (const error of errors) console.error(`- ${error}`);
  process.exit(1);
}

console.log(`Squad data licensing audit passed: ${data.clubs.length} clubs have page, revision, URL and CC BY-SA 4.0 metadata.`);
