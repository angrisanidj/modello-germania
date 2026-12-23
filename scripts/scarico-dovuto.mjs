// Dice al workflow se lo scarico dei sondaggi è ancora da fare.
// GitHub avvia i workflow programmati anche con molte ore di ritardo: per questo, oltre ai due orari
// previsti, un controllo gira ogni ora e fa partire lo scarico solo se quello dovuto non c'è ancora stato.
// Vale anche il contrario: se il controllo orario ha già provveduto, l'avvio in ritardo non riscarica.
import { readFile, appendFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';

// Orari previsti, in UTC: gli stessi del primo «cron» in update-social-cards.yml.
export const SLOTS = [[5, 17], [17, 17]];

export function lastSlot(now) {
  const at = [];
  for (const day of [-1, 0]) for (const [h, m] of SLOTS)
    at.push(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + day, h, m));
  return new Date(Math.max(...at.filter(t => t <= now.getTime())));
}
export function isDue(checkedAt, now) {
  const last = new Date(checkedAt ?? NaN);
  return isNaN(last) || last < lastSlot(now);
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  const now = new Date();
  let checkedAt = null;
  try { checkedAt = JSON.parse(await readFile('data/sondaggi.json', 'utf8')).checkedAt; } catch { /* mai scaricato */ }
  const scheduled = process.env.GITHUB_EVENT_NAME === 'schedule';
  const run = !scheduled || isDue(checkedAt, now);
  console.log(`Ultimo scarico: ${checkedAt || 'mai'}; dovuto dalle ${lastSlot(now).toISOString()}. ${run ? 'Si scarica.' : 'Già fatto.'}`);
  if (process.env.GITHUB_OUTPUT) await appendFile(process.env.GITHUB_OUTPUT, `run=${run}\n`);
}
