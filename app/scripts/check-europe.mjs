import assert from 'node:assert/strict';
import { applyAction, setup } from '../src/logic.js';

const cases = [
  ['gs', 'Şampiyonlar Ligi'],
  ['bjk', 'Avrupa Ligi'],
  ['ts', 'Konferans Ligi'],
];

function ranked(table) {
  return [...table].sort((a, b) =>
    b.pts - a.pts ||
    (b.gf - b.ga) - (a.gf - a.ga) ||
    b.gf - a.gf ||
    a.name.localeCompare(b.name),
  );
}

for (const [clubId, competition] of cases) {
  let state = setup(['europe-check']);
  state = applyAction(state, 'europe-check', { type: 'choose', club: clubId });
  assert.equal(state.europe.competition, competition);
  assert.equal(state.europe.table.length, 36);
  assert.equal(new Set(state.europe.table.map((team) => team.id)).size, 36);

  // Put the selected club first and assign deterministic league-phase positions.
  state.europe.table = state.europe.table.map((team, index) => ({
    ...team,
    rating: team.id === clubId ? 99 : 40,
    p: 8,
    w: 8,
    d: 0,
    l: 0,
    gf: team.id === clubId ? 50 : 30 - index,
    ga: team.id === clubId ? 0 : index,
    pts: team.id === clubId ? 200 : 100 - index,
  }));
  state.europe.played = state.europe.matchdays;
  state.week = state.europe.knockout.stageWeeks[0];

  state = applyAction(state, 'europe-check', { type: 'advance' });
  const table = ranked(state.europe.table);
  const expectedHome = table.slice(8, 16).map((team) => team.id);
  const expectedAway = table.slice(16, 24).reverse().map((team) => team.id);
  const ties = state.europe.knockout.ties;
  assert.equal(ties.length, 8, `${competition}: expected eight playoff ties`);
  assert.deepEqual(ties.map((tie) => tie.home), expectedHome);
  assert.deepEqual(ties.map((tie) => tie.away), expectedAway);
  assert.ok(ties.every((tie) => tie.home !== tie.away));

  // Complete both legs of the playoff, round of 16, quarter-finals,
  // semi-finals and the final. The selected club is deliberately top-seeded.
  for (let week = 0; week < 8; week += 1) {
    state = applyAction(state, 'europe-check', { type: 'advance' });
  }

  assert.equal(state.europe.knockout.champion, clubId, `${competition}: champion mismatch`);
  assert.equal(state.europe.knockout.stage, 9, `${competition}: final stage did not close`);
  assert.equal(state.europe.knockout.eliminated, false);
  assert.ok(state.europe.knockout.history.some((item) => item.round === 'Final'));
  console.log(`${competition}: 36 teams, correct playoff seeding, full knockout path OK`);
}
