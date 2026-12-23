// Completa i sondaggi del foglio Google con quelli che risultano solo su Wahlrecht.de.
// Il foglio ha sempre la precedenza: si aggiunge un sondaggio solo se lì non c'è.
import { createRequire } from 'node:module';
const { normalizeInstituteName } = createRequire(import.meta.url)('./input-integrity-core.js');

const PARTIES = ['union', 'afd', 'spd', 'gruene', 'linke', 'bsw', 'fdp', 'fw'];
const day = s => Date.parse(`${s}T00:00:00Z`) / 86400000;
const both = (a, b) => PARTIES.filter(k => Number.isFinite(a[k]) && Number.isFinite(b[k]));
export const differences = (a, b) => both(a, b).filter(k => Math.abs(a[k] - b[k]) > 0.05);

// Le due fonti possono datare lo stesso sondaggio in giorni diversi. INSA ne pubblica due a settimana,
// gli altri al massimo uno: per INSA a un giorno di distanza devono coincidere anche i valori.
export function samePoll(a, b) {
  if (normalizeInstituteName(a.institute) !== normalizeInstituteName(b.institute)) return false;
  const gap = Math.abs(day(a.date) - day(b.date)), diff = differences(a, b).length;
  if (gap === 0) return true;
  if (normalizeInstituteName(a.institute) === 'insa') return gap === 1 && diff === 0;
  return gap <= 2 || (gap <= 5 && diff === 0);
}

// sheet: sondaggi del foglio; known: integrazioni già salvate; fresh: letti ora su Wahlrecht.de.
export function integrate(sheet, known, fresh) {
  const candidates = new Map();
  for (const p of [...known, ...fresh]) candidates.set(`${normalizeInstituteName(p.institute)}|${p.date}`, p);
  const names = new Map();
  for (const p of sheet) names.set(normalizeInstituteName(p.institute), p.institute); // il nome più recente nel foglio
  const added = [], mismatches = [];
  for (const p of candidates.values()) {
    const twins = sheet.filter(s => samePoll(s, p));
    if (!twins.length) {
      added.push({ ...p, institute: names.get(normalizeInstituteName(p.institute)) || p.institute });
      continue;
    }
    const twin = twins.sort((a, b) => Math.abs(day(a.date) - day(p.date)) - Math.abs(day(b.date) - day(p.date)))[0];
    const diff = differences(twin, p);
    if (diff.length) mismatches.push({ institute: twin.institute, date: twin.date, diff: diff.map(k => `${k} ${twin[k]} nel foglio, ${p[k]} su Wahlrecht`) });
  }
  added.sort((a, b) => a.date.localeCompare(b.date) || a.institute.localeCompare(b.institute));
  return { added, mismatches };
}
