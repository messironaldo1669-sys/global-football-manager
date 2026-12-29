import squadData from "../data/squads.json" with { type: "json" };
import { setup, validateAction, applyAction } from "../src/logic.js";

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
console.log("Feature smoke test OK: press, interview, AI transfers, news, match report/events and week progression.");
