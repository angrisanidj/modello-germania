import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { isDue, lastSlot, SLOTS } from '../scripts/scarico-dovuto.mjs';
const due = (last, now) => isDue(last, new Date(now));

test('scarica solo se quello dovuto manca', () => {
  assert.equal(due('2026-12-22T17:20:00Z', '2026-12-23T04:47:00Z'), false); // non è ancora ora
  assert.equal(due('2026-12-22T17:20:00Z', '2026-12-23T05:17:30Z'), true);  // in orario
  assert.equal(due('2026-12-22T21:57:00Z', '2026-12-23T06:47:00Z'), true);  // ritardo: interviene il controllo orario
  assert.equal(due('2026-12-23T06:48:00Z', '2026-12-23T12:39:00Z'), false); // l'avvio in ritardo non riscarica
  assert.equal(due('2026-12-23T06:48:00Z', '2026-12-23T17:47:00Z'), true);
  assert.equal(due('2026-12-31T17:20:00Z', '2027-01-01T00:47:00Z'), false); // cambio d'anno
});
test('file assente o illeggibile: scarica', () => {
  assert.equal(due(null, '2026-12-23T04:00:00Z'), true);
  assert.equal(due('boh', '2026-12-23T04:00:00Z'), true);
});
test('gli orari coincidono con quelli del workflow', () => {
  const yml = readFileSync('.github/workflows/update-social-cards.yml', 'utf8');
  assert.ok(yml.includes(`cron: "${SLOTS[0][1]} ${SLOTS.map(s => s[0]).join(',')} * * *"`));
  assert.equal(lastSlot(new Date('2026-12-23T00:10:00Z')).toISOString(), '2026-12-22T17:17:00.000Z');
});
