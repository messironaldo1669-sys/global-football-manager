import { readFile, writeFile } from "node:fs/promises";

const path = "src/logic.js";
let source = await readFile(path, "utf8");

const start = source.indexOf("function simulateWorldTransfers");
if (start < 0) throw new Error("Runtime patch: simulateWorldTransfers not found after restore.");
const end = source.indexOf("\n}", start);
if (end < 0) throw new Error("Runtime patch: transfer function boundary not found.");
let transferFn = source.slice(start, end + 2);
const spacedGuard = "player.value <= budget && (player.rating < 85 || team.rating >= 78) && (player.rating < 88 || team.rating >= 84) && (player.rating < 90 || team.rating >= 87)";
const budgetPattern = /player\.value\s*<=\s*budget/g;
if (!budgetPattern.test(transferFn)) {
  if (!transferFn.includes(spacedGuard)) {
    throw new Error("Runtime patch: transfer affordability expression changed; refusing to ship an unpatched transfer engine.");
  }
} else {
  transferFn = transferFn.replace(budgetPattern, spacedGuard);
  source = source.slice(0, start) + transferFn + source.slice(end + 2);
}

const helper = 