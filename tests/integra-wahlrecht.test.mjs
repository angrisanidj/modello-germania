import test from 'node:test';
import assert from 'node:assert/strict';
import { integrate } from '../scripts/integra-wahlrecht.mjs';
const poll = (institute, date, v) => ({ institute, date, ...Object.fromEntries(['union', 'afd', 'spd', 'gruene', 'linke', 'bsw', 'fdp', 'fw'].map((k, i) => [k, v[i] ?? null])) });
const A = [20, 29, 15, 13, 10, 3, 3], B = [19.5, 29, 15, 13.5, 9.5, 3.5, 4];
const sheet = [poll('INSA', '2026-12-20', A), poll('INSA', '2026-12-22', B), poll('FG Wahlen', '2026-12-10', [20, 28, 13, 16, 10, null, 3]), poll('pollytix', '2025-05-20', [27, 25, 15, 11, 10, 5, 3])];

test('aggiunge solo ciò che nel foglio manca', () => {
  const { added } = integrate(sheet, [], [
    poll('Verian', '2026-12-18', [20, 29, 13, 16, 11, 3, 3]),
    poll('INSA', '2026-12-21', B),                                             // nel foglio è datato 22
    poll('Forschungsgruppe Wahlen', '2026-12-10', [20, 28, 13, 16, 10, null, 3]), // altro nome
    poll('pollytix', '2025-05-16', [27, 25, 15, 11, 10, 5, 3])                  // datato quattro giorni prima
  ]);
  assert.deepEqual(added.map(p => p.institute), ['Verian']);
});
test('un INSA nuovo non viene scambiato per quello del giorno prima', () => {
  const { added } = integrate(sheet.slice(0, 1), [], [poll('INSA', '2026-12-21', B)]);
  assert.equal(added.length, 1);
});
test('un INSA nuovo con gli stessi valori del precedente viene comunque aggiunto a due giorni di distanza', () => {
  assert.equal(integrate(sheet.slice(0, 1), [], [poll('INSA', '2026-12-22', A)]).added.length, 1);
});
test('usa il nome che l’istituto ha nel foglio, perché la media raggruppa per nome', () => {
  assert.equal(integrate(sheet, [], [poll('Forschungsgruppe Wahlen', '2026-12-23', B)]).added[0].institute, 'FG Wahlen');
});
test('il foglio prevale: segnala il valore diverso e toglie l’integrazione quando il sondaggio arriva', () => {
  const v = poll('Verian', '2026-12-18', [20, 29, 13, 16, 11, 3, 3]);
  const { added, mismatches } = integrate([...sheet, { ...v, linke: 10 }], [v], []);
  assert.equal(added.length, 0);
  assert.match(mismatches[0].diff[0], /linke 10 nel foglio, 11 su Wahlrecht/);
});
test('le integrazioni salvate restano anche quando Wahlrecht mostra un sondaggio più recente', () => {
  const { added } = integrate(sheet, [poll('Verian', '2026-11-20', A)], [poll('Verian', '2026-12-18', B)]);
  assert.deepEqual(added.map(p => p.date), ['2026-11-20', '2026-12-18']);
});
