import assert from 'node:assert/strict';
import { applyAction, setup } from '../src/logic.js';

for (const training of ['Dengeli', 'Hücum', 'Savunma']) {
  const owner = `youth-${training}`;
  let state = setup([owner]);
  state = applyAction(state, owner, { type: 'choose', club: 'gs' });
  state = applyAction(state, owner, { type: 'training', value: training });
  const before = new Map(state.academy.map(player => [player.id, player.rating]));
  const weeks = training === 'Dengeli' ? 8 : 4;
  for (let i = 0; i < weeks; i += 1) state = applyAction(state, owner, { type: 'advance' });
  for (const player of state.academy) {
    assert.ok(player.rating >= before.get(player.id), `${training}: youth rating regressed`);
    assert.ok(player.rating <= player.potential, `${training}: youth exceeded potential`);
    assert.ok(player.value >= 0.4, `${training}: invalid market value`);
  }
  assert.ok(state.academy.some(player => player.rating > before.get(player.id)), `${training}: no eligible youth developed`);
  console.log(`${training}: academy development, potential cap and value refresh OK`);
}
