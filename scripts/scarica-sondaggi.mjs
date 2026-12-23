// Scarica i sondaggi dal foglio Google di Wahlen in Deutschland e li salva in data/sondaggi.json.
// Lo esegue solo GitHub Actions: la pagina pubblica legge il file salvato e non contatta mai Google.
// Le funzioni che interpretano il foglio sono quelle di index.html, per non averne due copie.
//
// Se lo scarico fallisce o i dati non sono plausibili il file esistente resta com'è e lo script esce con errore.
import { readFile, writeFile } from 'node:fs/promises';
import vm from 'node:vm';

const SHEET_ID = '1aT2f8yc8p9-XjOqFCTQ1nDeP5GEORu9QZDOtUwF8smI';
const GID = '2003908598';
const BASE = process.env.SHEET_BASE_URL || `https://docs.google.com/spreadsheets/d/${SHEET_ID}`;
const OUT = process.env.POLLS_FILE || 'data/sondaggi.json';
const RANGES = ['A9:Z', 'A8:Z', 'A10:Z'];

const html = await readFile('index.html', 'utf8');
const lines = html.split('\n');
// Dichiarazione che comincia a inizio riga e finisce sulla stessa riga oppure alla prima riga che chiude il blocco.
function declaration(start) {
  const i = lines.findIndex(l => l.startsWith(start));
  if (i < 0) throw new Error(`In index.html manca «${start}»`);
  for (let j = i; j < lines.length; j++) {
    const text = lines.slice(i, j + 1).join('\n');
    if (j > i && !/^[}\]]/.test(lines[j])) continue;
    try { new vm.Script(text); return text; } catch { /* il blocco continua */ }
  }
  throw new Error(`In index.html «${start}» non si chiude`);
}
const PARSER = [
  'const DAY=', 'const FORECAST_ELECTIONS=', 'const PARTIES=', 'const SHEET_ELECTION_EXTRA=',
  'function dayKey(', 'function parseDate(', 'function rowIsFraction(', 'function parsePct(', 'function cellText(',
  'function normLabel(', 'function colIndex(', 'function remapPartyColumnsFromElectionRow(', 'function normalizeResponse(',
  'function parseDelimited('
].map(declaration).join('\n');
const { normalizeResponse, parseDelimited, PARTIES } = vm.runInThisContext(
  `(()=>{${PARSER}\nreturn {normalizeResponse,parseDelimited,PARTIES}})()`);
const PARTY_KEYS = PARTIES.map(p => p.key);

async function getText(url) {
  const r = await fetch(url, { signal: AbortSignal.timeout(30000), redirect: 'follow' });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  return r.text();
}
function fromGviz(text) {
  const a = text.indexOf('{'), b = text.lastIndexOf('}');
  if (a < 0 || b < a) throw new Error('Risposta del foglio non riconosciuta');
  return normalizeResponse(JSON.parse(text.slice(a, b + 1)));
}
function fromCsv(text) {
  const rows = parseDelimited(text.replace(/^\uFEFF/, ''), ',').filter(r => r.some(c => String(c || '').trim() !== ''));
  if (rows.length < 2) throw new Error('Esportazione CSV vuota');
  const header = rows[0].map(v => String(v || '').trim());
  return normalizeResponse({ status: 'ok', table: {
    cols: header.map(h => ({ label: h, id: h })),
    rows: rows.slice(1).map(r => ({ c: header.map((_, i) => { const v = String(r[i] ?? '').trim(); return { v, f: v }; }) }))
  } });
}
async function download() {
  const attempts = [
    ...RANGES.map(r => [`JSON ${r}`, `${BASE}/gviz/tq?gid=${GID}&headers=1&range=${encodeURIComponent(r)}&tqx=out:json`, fromGviz]),
    ...RANGES.map(r => [`CSV ${r}`, `${BASE}/gviz/tq?gid=${GID}&headers=1&range=${encodeURIComponent(r)}&tqx=out:csv`, fromCsv])
  ];
  const errors = [];
  for (const [label, url, parse] of attempts) {
    try { const polls = parse(await getText(url)); console.log(`Letto il foglio: ${label}`); return polls; }
    catch (e) {
      errors.push(`${label}: ${e.message}`);
      if (/HTTP (403|429)/.test(e.message)) break; // Google sta limitando: insistere peggiora
    }
  }
  throw new Error('Foglio non leggibile.\n' + errors.join('\n'));
}

const two = n => String(n).padStart(2, '0');
const civil = d => `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`;
const clean = v => Number.isFinite(v) ? Math.round(v * 1000) / 1000 : null;
const COLUMNS = ['date', 'institute', 'client', 'method', 'fieldwork', 'sample', 'source', 'sourceUrl', ...PARTY_KEYS];

const polls = await download();
const rows = polls.map(p => COLUMNS.map(k => k === 'date' ? civil(p.date) : PARTY_KEYS.includes(k) ? clean(p[k]) : (p[k] || '')));
const newest = rows.at(-1)[0];

let previous = null;
try { previous = JSON.parse(await readFile(OUT, 'utf8')); } catch { /* primo scarico */ }

// Controlli di plausibilità: meglio restare ai dati di ieri che pubblicarne di sbagliati.
const problems = [];
if (rows.length < 200) problems.push(`solo ${rows.length} sondaggi`);
if (newest > civil(new Date(Date.now() + 2 * 86400000))) problems.push(`ultimo sondaggio nel futuro (${newest})`);
if (previous?.rows?.length) {
  if (rows.length < previous.rows.length * 0.97) problems.push(`i sondaggi scendono da ${previous.rows.length} a ${rows.length}`);
  if (newest < previous.rows.at(-1)[0]) problems.push(`l'ultimo sondaggio torna dal ${previous.rows.at(-1)[0]} al ${newest}`);
}
for (const p of polls.slice(-20)) {
  const v = PARTY_KEYS.map(k => p[k]).filter(Number.isFinite), sum = v.reduce((a, b) => a + b, 0);
  if (sum < 85 || sum > 103 || Math.max(...v) > 60) problems.push(`percentuali anomale: ${p.institute} ${civil(p.date)}, somma ${sum.toFixed(1)}`);
}
if (problems.length) { console.error('Scarico scartato, resta il file precedente:\n- ' + problems.join('\n- ')); process.exit(1); }

const now = new Date().toISOString();
const same = JSON.stringify(previous?.rows) === JSON.stringify(rows);
const head = { version: 1, source: 'Wahlen in Deutschland, Sonntagsfrage Bundestagswahl', checkedAt: now, changedAt: same ? previous.changedAt : now, columns: COLUMNS };
// Una riga per sondaggio: nella cronologia di GitHub si vede quali sono entrati.
await writeFile(OUT, JSON.stringify(head).slice(0, -1) + ',"rows":[\n' + rows.map(r => JSON.stringify(r)).join(',\n') + '\n]}\n');
console.log(`${rows.length} sondaggi, ultimo del ${newest}; ${same ? 'nessuna novità' : 'dati cambiati'}`);
