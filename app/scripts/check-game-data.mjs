import squadData from "../data/squads.json" with { type: "json" };
import { applyAction, setup } from "../src/logic.js";

const state = setup(["game-data-audit"], squadData.clubs);
const errors = [];
let clubs = 0;
let legacySquads = 0;
let reconstructedSquads = 0;
let partialSquads = 0;
let incompleteSquads = 0;
let simulationOnly = 0;
let fixtures = 0;
const globalIds = new Set();

if (!Array.isArray(state.leagues) || state.leagues.length === 0) {
  errors.push("No leagues are configured.");
}

for (const league of state.leagues ?? []) {
  const table = league.table ?? [];
  const ids = new Set(table.map((club) => club.id));
  clubs += table.length;

  const expectedLeagueSizes = {
    "Süper Lig": 18,
    "Premier League": 20,
    "La Liga": 20,
    "Bundesliga": 18,
    "Serie A": 20,
    "Ligue 1": 18,
    "Eredivisie": 18,
    "Primeira Liga": 18,
    "Belgian Pro League": 18,
    "Scottish Premiership": 12
  };
  if (table.length !== expectedLeagueSizes[league.name]) {
    errors.push(`${league.name}: expected ${expectedLeagueSizes[league.name]} clubs, found ${table.length}.`);
  }
  if (ids.size !== table.length) errors.push(`${league.name}: duplicate club IDs.`);

  for (const club of table) {
    if (globalIds.has(club.id)) errors.push(`Duplicate global club ID: ${club.id}`);
    globalIds.add(club.id);

    if (club.squadStatus === "unverified_legacy") {
      legacySquads++;
      if (club.hasDetailedSquad !== true) {
        errors.push(`${league.name} / ${club.name}: legacy squad flag mismatch.`);
      }
    } else if (club.squadStatus === "reconstructed") {
      reconstructedSquads++;
      if (club.hasDetailedSquad !== true || !club.squadSourcePage || !club.squadSourceRevision || !club.squadSourceUrl) {
        errors.push(`${league.name} / ${club.name}: reconstructed squad provenance or flag missing.`);
      }
    } else if (club.squadStatus === "partial") {
      partialSquads++;
      if (club.hasDetailedSquad !== true || !club.squadSourcePage || !club.squadSourceRevision || !club.squadSourceUrl) {
        errors.push(`${league.name} / ${club.name}: partial squad provenance or flag missing.`);
      }
    } else if (club.squadStatus === "incomplete") {
      incompleteSquads++;
      if (club.hasDetailedSquad !== true || !club.squadSourcePage || !club.squadSourceRevision || !club.squadSourceUrl) {
        errors.push(`${league.name} / ${club.name}: incomplete squad provenance or flag missing.`);
      }
    } else if (club.squadStatus === "simulation_only") {
      simulationOnly++;
      if (club.hasDetailedSquad !== false) {
        errors.push(`${league.name} / ${club.name}: simulation-only flag mismatch.`);
      }
    } else {
      errors.push(`${league.name} / ${club.name}: missing or unknown squad status.`);
    }
  }

  const rounds = state.fixtures?.[league.name] ?? [];
  const expectedRounds = table.length % 2 ? table.length * 2 : table.length * 2 - 2;
  if (rounds.length < expectedRounds) {
    errors.push(`${league.name}: expected at least ${expectedRounds} rounds, found ${rounds.length}.`);
  }
  if (rounds.slice(expectedRounds).some((round) => round.length > 0)) {
    errors.push(`${league.name}: fixtures exist beyond its scheduled season length.`);
  }

  for (let roundIndex = 0; roundIndex < rounds.length; roundIndex++) {
    const seen = new Set();
    for (const fixture of rounds[roundIndex]) {
      fixtures++;
      if (!ids.has(fixture.home) || !ids.has(fixture.away) || fixture.home === fixture.away) {
        errors.push(`${league.name}, round ${roundIndex + 1}: invalid fixture.`);
      }
      if (seen.has(fixture.home) || seen.has(fixture.away)) {
        errors.push(`${league.name}, round ${roundIndex + 1}: a club plays more than once.`);
      }
      seen.add(fixture.home);
      seen.add(fixture.away);
    }
  }

  const expectedGames = table.length * (table.length - 1);
  const actualGames = rounds.reduce((sum, round) => sum + round.length, 0);
  if (actualGames !== expectedGames) {
    errors.push(`${league.name}: expected ${expectedGames} fixtures, found ${actualGames}.`);
  }
}

if (clubs !== 180) errors.push(`Expected 180 league clubs, found ${clubs}.`);

const availableIds = new Set((state.availableClubs ?? []).map(club => club.id));
if (availableIds.size !== (state.availableClubs ?? []).length) errors.push("Duplicate selectable club IDs.");
const selectableLegacy = (state.availableClubs ?? []).filter(club => club.squadStatus === "unverified_legacy").length;
const selectableReconstructed = (state.availableClubs ?? []).filter(club => club.squadStatus === "reconstructed").length;
const selectablePartial = (state.availableClubs ?? []).filter(club => club.squadStatus === "partial").length;
const selectableMixed = (state.availableClubs ?? []).filter(club => club.squadStatus === "mixed_generated").length;
const selectableLegacyGenerated = (state.availableClubs ?? []).filter(club => club.squadStatus === "legacy_generated").length;
const selectableGenerated = (state.availableClubs ?? []).filter(club => club.squadStatus === "generated").length;
if ((state.availableClubs ?? []).some(club => !["unverified_legacy", "reconstructed", "partial", "mixed_generated", "legacy_generated", "generated"].includes(club.squadStatus))) {
  errors.push("A club has an unknown selectable squad status.");
}
if ((state.availableClubs ?? []).length !== 180) {
  errors.push(`Expected all 180 league clubs to be selectable, found ${(state.availableClubs ?? []).length}.`);
}
if (selectablePartial !== partialSquads) {
  errors.push(`Selectable partial squad count mismatch: expected ${partialSquads}, found ${selectablePartial}.`);
}
if (selectableMixed + selectableLegacyGenerated + selectableLegacy !== incompleteSquads) {
  errors.push(`Selectable incomplete-source squad count mismatch: expected ${incompleteSquads}, found ${selectableMixed + selectableLegacyGenerated + selectableLegacy}.`);
}
if (selectableGenerated !== simulationOnly) {
  errors.push(`Selectable generated squad count mismatch: expected ${simulationOnly}, found ${selectableGenerated}.`);
}
if (selectableLegacy + selectableReconstructed + selectablePartial + selectableMixed + selectableLegacyGenerated + selectableGenerated !== 180) {
  errors.push("Selectable club status totals do not add up to 180.");
}
const leagueClubIds = new Set((state.leagues ?? []).flatMap(league => (league.table ?? []).map(team => team.id)));
for (const club of state.availableClubs ?? []) {
  if (!leagueClubIds.has(club.id)) {
    errors.push(`${club.name}: selectable club ID ${club.id} is missing from its league table.`);
    continue;
  }
  try {
    const career = applyAction(state, "game-data-audit", { type: "choose", club: club.id }, squadData.clubs);
    if (!career.club || career.club.id !== club.id) errors.push(`${club.name}: career selection failed.`);
    if ((career.squad ?? []).length < 18) errors.push(`${club.name}: playable squad has fewer than 18 players.`);
    if ((career.lineup ?? []).length !== 11) errors.push(`${club.name}: default lineup does not contain 11 players.`);
    if (club.squadStatus === "generated" && !career.squad.every(player => player.sourceStatus === "generated_fictional")) {
      errors.push(`${club.name}: generated-only squad contains an unlabelled player.`);
    }
    if (club.squadStatus === "mixed_generated" && (!career.squad.some(player => player.sourceStatus === "partial_sourced_name_position") || !career.squad.some(player => player.sourceStatus === "generated_fictional"))) {
      errors.push(`${club.name}: mixed squad does not preserve sourced names and label generated fillers.`);
    }
    if (club.squadStatus === "legacy_generated" && (!career.squad.some(player => player.sourceStatus === "legacy_unverified") || !career.squad.some(player => player.sourceStatus === "generated_fictional"))) {
      errors.push(`${club.name}: legacy squad does not distinguish unverified legacy players from generated fillers.`);
    }
    if (club.squadStatus === "unverified_legacy" && (career.squad.length < 18 || !career.squad.every(player => player.sourceStatus === "legacy_unverified"))) {
      errors.push(`${club.name}: unverified legacy squad is not clearly labelled.`);
    }
  } catch (error) {
    errors.push(`${club.name}: career selection threw ${error?.message ?? error}.`);
  }
}
if (errors.length) {
  console.error("Game data audit failed:");
  for (const error of errors) console.error(`- ${error}`);
  process.exit(1);
}

console.log(
  `Game data audit passed: ${state.leagues.length} leagues, ${clubs} clubs, ` +
  `${reconstructedSquads} reconstructed sourced squads, ${partialSquads} selectable partial sourced squads, ${incompleteSquads} incomplete sourced squads, ${legacySquads} unverified legacy squads, ${simulationOnly} simulation-only clubs, ` +
  `${state.availableClubs.length} selectable clubs, ${fixtures} league fixtures. Reconstructed squads are not a claim of source attestation or completeness.`
);
