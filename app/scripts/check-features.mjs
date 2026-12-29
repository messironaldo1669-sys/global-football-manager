import squadData from "../data/squads.json" with { type: "json" };
import { setup, validateAction, applyAction, viewFor } from "../src/logic.js";

const owner = "feature-smoke-test";
const imported = squadData.clubs;
let state = setup([owner], imported);
const club = state.availableClubs.find(item => item.id === "gs") || state.availableClubs[0];
const act = action => {
  const verdict = validateAction(state, owner, action, imported);
  if (!verdict.ok) throw new Error(action.type + " rejected: " + verdict.error);
  state = applyAction(state, owner, action, imported);
};
act({ type: "choose", club: club.id });
if (!state.club || state.squad.length < 11) throw new Error("Career setup did not create a playable squad.");
const beforePress = state.squad.reduce((sum, player) => sum + (player.morale ?? 70), 0);
act({ type: "press", tone: "confident" });
if (!state.news.some(item => item.category === "BASIN")) throw new Error("Press conference did not create a news item.");
if (state.squad.reduce((sum, player) => sum + (player.morale ?? 70), 0) <= beforePress) throw new Error("Press conference did not affect morale.");
const interviewPlayer = state.squad[0];
const beforeInterview = interviewPlayer.morale ?? 70;
act({ type: "interview", player: interviewPlayer.id, tone: "praise" });
if ((state.squad.find(player => player.id === interviewPlayer.id)?.morale ?? 70) <= beforeInterview) throw new Error("Player interview did not raise morale.");
if (!state.news.some(item => item.category === "RÖPORTAJ")) throw new Error("Player interview did not create a news item.");
act({ type: "advance" });
if (!state.lastMatch || !Array.isArray(state.lastMatch.events) || state.lastMatch.events.length === 0) throw new Error("Match simulation did not create match events.");
if (!Array.isArray(state.worldTransfers) || state.worldTransfers.length === 0) throw new Error("AI transfer window did not create any transfer.");
if (!state.news.some(item => item.category === "TRANSFER")) throw new Error("AI transfer did not create a news item.");
if (state.week !== 2) throw new Error("Advancing the match did not move the season forward.");

// Saved-career migration: an old 76 GEN Salah must become the canonical 90 GEN,
// without resetting his appearance statistics.
let migrationState = setup([owner], imported);
const liverpool = migrationState.availableClubs.find(item => item.id === "liv");
if (!liverpool) throw new Error("Liverpool is not selectable for the rating migration test.");
const chooseVerdict = validateAction(migrationState, owner, { type: "choose", club: liverpool.id }, imported);
if (!chooseVerdict.ok) throw new Error("Liverpool career setup failed.");
migrationState = applyAction(migrationState, owner, { type: "choose", club: liverpool.id }, imported);
let salah = migrationState.squad.find(player => player.name === "Mohamed Salah");
if (!salah) {
  salah = { id: "legacy-salah", name: "Mohamed Salah", pos: "RW", rating: 76, baseRating: 76, age: 34, value: 3.3, stats: { apps: 50, goals: 17, assists: 13, avgRating: 7.1 } };
  migrationState.squad.push(salah);
} else {
  salah.rating = 76;
  salah.baseRating = 76;
  salah.value = 3.3;
  salah.stats = { apps: 50, goals: 17, assists: 13, avgRating: 7.1 };
}
migrationState.gameDataVersion = 6;
const initialView = viewFor(migrationState, owner, imported);
const initiallyVisibleSalah = initialView.squad.find(player => player.name === "Mohamed Salah");
if (initiallyVisibleSalah?.rating !== 90) throw new Error("Saved-career rating migration did not appear on initial load.");
migrationState = applyAction(migrationState, owner, { type: "tab", tab: "home" }, imported);
salah = migrationState.squad.find(player => player.name === "Mohamed Salah");
if (salah?.rating !== 90 || salah?.baseRating !== 90) throw new Error("Saved-career Salah rating migration failed: " + JSON.stringify(salah));
if (salah.stats.apps !== 50 || salah.stats.goals !== 17 || salah.stats.assists !== 13) throw new Error("Rating migration damaged player statistics.");
const marketSalah = migrationState.market.find(player => player.name === "Mohamed Salah");
if (marketSalah) throw new Error("A player already at Liverpool should not remain in the transfer market.");
// Version-7 saved careers must receive the newer club tables and squad source data
// on first load, while keeping the played league record and player statistics.
let currentVersionState = setup([owner], imported);
const currentLiverpool = currentVersionState.availableClubs.find(item => item.id === "liv");
currentVersionState = applyAction(currentVersionState, owner, { type: "choose", club: currentLiverpool.id }, imported);
currentVersionState.gameDataVersion = 7;
const staleChelsea = currentVersionState.leagues.find(league => league.name === "Premier League").table.find(team => team.name === "Chelsea");
staleChelsea.rating = 1;
staleChelsea.p = 12;
staleChelsea.w = 8;
const staleSalah = currentVersionState.squad.find(player => player.name === "Mohamed Salah");
staleSalah.rating = 76;
staleSalah.baseRating = 76;
staleSalah.stats = { apps: 55, goals: 21, assists: 15, avgRating: 7.4 };
const upgradedView = viewFor(currentVersionState, owner, imported);
const upgradedChelsea = upgradedView.leagues.find(league => league.name === "Premier League").table.find(team => team.name === "Chelsea");
if (upgradedChelsea.rating === 1 || upgradedChelsea.p !== 12 || upgradedChelsea.w !== 8) {
  throw new Error("Version-8 migration failed to refresh club strength while preserving league results.");
}
const upgradedSalah = upgradedView.squad.find(player => player.name === "Mohamed Salah");
if (upgradedSalah?.rating !== 90 || upgradedSalah.stats.apps !== 55 || upgradedSalah.stats.goals !== 21) {
  throw new Error("Version-8 migration failed to refresh squad ratings or preserve career statistics.");
}
if (upgradedView.gameDataVersion !== 8) throw new Error("Saved career was not marked as version 8.");
console.log("Feature smoke test OK: press, interview, AI transfers, news, match report/events and week progression.");
