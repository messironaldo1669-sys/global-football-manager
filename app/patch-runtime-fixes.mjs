import { readFile, writeFile } from "node:fs/promises";

const path = "src/logic.js";
let source = await readFile(path, "utf8");

const start = source.indexOf("function simulateWorldTransfers");
if (start < 0) throw new Error("Runtime patch: simulateWorldTransfers not found after restore.");
const end = source.indexOf("\n}", start);
if (end < 0) throw new Error("Runtime patch: transfer function boundary not found.");
let transferFn = source.slice(start, end + 2);
const guard = "player.value<=budget && (player.rating<85 || team.rating>=78) && (player.rating<88 || team.rating>=84) && (player.rating<90 || team.rating>=87)";
const spacedGuard = "player.value <= budget && (player.rating < 85 || team.rating >= 78) && (player.rating < 88 || team.rating >= 84) && (player.rating < 90 || team.rating >= 87)";
const budgetPattern = /player\\.value\\s*<=\\s*budget/g;
if (!budgetPattern.test(transferFn)) {
  if (!transferFn.includes(guard) && !transferFn.includes(spacedGuard)) {
    throw new Error("Runtime patch: transfer affordability expression changed; refusing to ship an unpatched transfer engine.");
  }
} else {
  transferFn = transferFn.replace(budgetPattern, spacedGuard);
  source = source.slice(0, start) + transferFn + source.slice(end + 2);
}

const helper = `
function sanitizeLegacyAiTransfers(state) {
 if (!state || !state.aiSquads || !Array.isArray(state.worldTransfers)) return;
 const teams = new Map((state.leagues || []).flatMap(league => league.table || []).map(team => [team.name, team]));
 const invalid = state.worldTransfers.filter(transfer => transfer.rating >= 90 && (teams.get(transfer.club)?.rating ?? 0) < 87);
 if (!invalid.length) return;
 for (const transfer of invalid) {
  const team = teams.get(transfer.club);
  if (team) state.aiSquads[team.id] = (state.aiSquads[team.id] || []).filter(name => name !== transfer.player);
  const restored = marketFor(state.season, []).find(player => player.name === transfer.player);
  if (restored && !(state.market || []).some(player => player.name === restored.name)) {
   state.market = [...(state.market || []), { ...restored, id: 'restored_' + restored.name.toLowerCase().replace(/[^a-z0-9]+/g, '_') }];
  }
 }
 state.worldTransfers = state.worldTransfers.filter(transfer => !invalid.includes(transfer));
}
`;
if (!source.includes("function sanitizeLegacyAiTransfers")) {
 const applyAt = source.indexOf("export function applyAction");
 if (applyAt < 0) throw new Error("Runtime patch: applyAction not found after restore.");
 source = source.slice(0, applyAt) + helper + "\\n" + source.slice(applyAt);
}
const applyAt = source.indexOf("export function applyAction");
const clonePattern = /const\\s+n\\s*=\\s*clone\\(s\\)\\s*;/;
const beforeApply = source.slice(applyAt);
if (!beforeApply.includes("sanitizeLegacyAiTransfers(n)")) {
 if (!clonePattern.test(beforeApply)) throw new Error("Runtime patch: applyAction state clone changed; refusing to skip legacy transfer cleanup.");
 source = source.slice(0, applyAt) + beforeApply.replace(clonePattern, "const n=clone(s);sanitizeLegacyAiTransfers(n);");
}
await writeFile(path, source);
console.log("Runtime fixes applied: elite transfer eligibility and legacy AI transfer cleanup.");
