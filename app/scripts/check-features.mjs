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
if (!state.club || state.squad.length < 18) throw new Error("Career setup did not create a full playable squad.");
if (state.availableClubs.length !== 180) throw new Error("All 180 league clubs should be selectable.");

// Partial sourced clubs with at least 11 names are selectable, but their status stays explicit.
const partialClub = state.availableClubs.find(item => item.squadStatus === "partial");
if (!partialClub) throw new Error("No partial sourced club was made selectable.");
let partialState = setup([owner], imported);
partialState = applyAction(partialState, owner, { type: "choose", club: partialClub.id }, imported);
if (partialState.club.squadStatus !== "partial" || partialState.squad.length < 11) {
  throw new Error("Partial sourced club did not start with an explicitly partial playable squad.");
}
if (!partialState.squad.some(player => player.sourceStatus === "partial_sourced_name_position") || partialState.squad.length < 18) {
  throw new Error("Partial sourced squad did not preserve sourced names or reach a playable squad size.");
}

const generatedClub = state.availableClubs.find(item => item.squadStatus === "generated");
if (!generatedClub) throw new Error("No simulation-only club was made selectable.");
const generatedCareer = applyAction(setup([owner], imported), owner, { type: "choose", club: generatedClub.id }, imported);
if (generatedCareer.squad.length < 18 || !generatedCareer.squad.every(player => player.sourceStatus === "generated_fictional")) {
  throw new Error("Simulation-only club did not receive a clearly fictional playable squad.");
}
const mixedClub = state.availableClubs.find(item => item.squadStatus === "mixed_generated");
if (!mixedClub) throw new Error("No incomplete sourced club was made selectable.");
const mixedCareer = applyAction(setup([owner], imported), owner, { type: "choose", club: mixedClub.id }, imported);
if (!mixedCareer.squad.some(player => player.sourceStatus === "partial_sourced_name_position") || !mixedCareer.squad.some(player => player.sourceStatus === "generated_fictional")) {
  throw new Error("Incomplete sourced club did not combine attributed names with labelled fictional fillers.");
}

// The 12-club Scottish league uses four first-round byes, then a normal quarter-final path.
const scottishClub = state.availableClubs.find(item => item.league === "Scottish Premiership");
if (!scottishClub) throw new Error("Scottish Premiership clubs are not selectable.");
let scottishCareer = applyAction(setup([owner], imported), owner, { type: "choose", club: scottishClub.id }, imported);
if (scottishCareer.domesticCup.fixtures.length !== 4 || scottishCareer.domesticCup.byes?.length !== 4) {
  throw new Error("12-team domestic cup did not create four opening fixtures and four byes.");
}
while (scottishCareer.week < 5) {
  scottishCareer = applyAction(scottishCareer, owner, { type: "advance" }, imported);
}
if (scottishCareer.domesticCup.round !== 1 || scottishCareer.domesticCup.fixtures.length !== 4 || scottishCareer.domesticCup.byes.length !== 0) {
  throw new Error("12-team domestic cup did not advance cleanly to the quarter-finals.");
}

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

// Saved-career migration: an old 76 GEN Virgil van Dijk must become the canonical 90 GEN,
// without resetting his appearance statistics.
let migrationState = setup([owner], imported);
const liverpool = migrationState.availableClubs.find(item => item.id === "liv");
if (!liverpool) throw new Error("Liverpool is not selectable for the rating migration test.");
const chooseVerdict = validateAction(migrationState, owner, { type: "choose", club: liverpool.id }, imported);
if (!chooseVerdict.ok) throw new Error("Liverpool career setup failed.");
migrationState = applyAction(migrationState, owner, { type: "choose", club: liverpool.id }, imported);
let vanDijk = migrationState.squad.find(player => player.name === "Virgil van Dijk");
if (!vanDijk) throw new Error("Virgil van Dijk should be in Liverpool's sourced squad.");
vanDijk.rating = 76;
vanDijk.baseRating = 76;
vanDijk.value = 3.3;
vanDijk.stats = { apps: 50, goals: 2, assists: 1, avgRating: 7.1 };
migrationState.gameDataVersion = 6;
const initialView = viewFor(migrationState, owner, imported);
const initiallyVisibleVanDijk = initialView.squad.find(player => player.name === "Virgil van Dijk");
if (initiallyVisibleVanDijk?.rating !== 90) throw new Error("Saved-career rating migration did not appear on initial load.");
migrationState = applyAction(migrationState, owner, { type: "tab", tab: "home" }, imported);
vanDijk = migrationState.squad.find(player => player.name === "Virgil van Dijk");
if (vanDijk?.rating !== 90 || vanDijk?.baseRating !== 90) throw new Error("Saved-career Virgil van Dijk rating migration failed: " + JSON.stringify(vanDijk));
if (vanDijk.stats.apps !== 50 || vanDijk.stats.goals !== 2 || vanDijk.stats.assists !== 1) throw new Error("Rating migration damaged player statistics.");
const marketVanDijk = migrationState.market.find(player => player.name === "Virgil van Dijk");
if (marketVanDijk) throw new Error("A player already at Liverpool should not remain in the transfer market.");
// Version-11 saved careers must receive the refreshed 2026/27 club tables and full sourced squads.
let currentVersionState = setup([owner], imported);
const currentLiverpool = currentVersionState.availableClubs.find(item => item.id === "liv");
currentVersionState = applyAction(currentVersionState, owner, { type: "choose", club: currentLiverpool.id }, imported);
currentVersionState.squad = currentVersionState.squad.slice(0, 18); // Simulate the older saved roster.
currentVersionState.gameDataVersion = 11;
const staleChelsea = currentVersionState.leagues.find(league => league.name === "Premier League").table.find(team => team.name === "Chelsea");
staleChelsea.rating = 1;
staleChelsea.p = 12;
staleChelsea.w = 8;
const staleVanDijk = currentVersionState.squad.find(player => player.name === "Virgil van Dijk");
staleVanDijk.rating = 76;
staleVanDijk.baseRating = 76;
staleVanDijk.stats = { apps: 55, goals: 3, assists: 2, avgRating: 7.4 };
const upgradedView = viewFor(currentVersionState, owner, imported);
const upgradedChelsea = upgradedView.leagues.find(league => league.name === "Premier League").table.find(team => team.name === "Chelsea");
if (upgradedChelsea.rating === 1 || upgradedChelsea.p !== 12 || upgradedChelsea.w !== 8) {
  throw new Error("Version-14 migration failed to refresh club strength while preserving league results.");
}
const upgradedVanDijk = upgradedView.squad.find(player => player.name === "Virgil van Dijk");
if (upgradedVanDijk?.rating !== 90 || upgradedVanDijk.stats.apps !== 55 || upgradedVanDijk.stats.goals !== 3) {
  throw new Error("Version-11/14 migration failed to refresh squad ratings or preserve career statistics.");
}
if (upgradedView.gameDataVersion !== 14) throw new Error("Saved career was not marked as version 14.");
if (upgradedView.squad.length !== 36) throw new Error("Version-12 migration did not restore Liverpool's current 36-player sourced squad: " + upgradedView.squad.length);
console.log("Feature smoke test OK: press, interview, AI transfers, news, match report/events and week progression.");
