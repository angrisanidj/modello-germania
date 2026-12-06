const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const s=fs.readFileSync(path.join(__dirname,'input-integrity-ui.js'),'utf8');
assert(s.includes("Dati completi · fonte verificata a mano"));
assert(s.includes("Verifica dell’aggiornamento della fonte"));
assert(s.includes("r.sourceCertified?'ok':'warn'"));
assert(s.includes("Sondaggi idonei alla fonte ${r.counts.expected} · Acquisiti ${r.counts.dataset} · Utilizzati ${r.counts.used} · Esclusi ${r.counts.excluded??0}"));
assert(s.includes("L’indicatore verde richiede un controllo automatico o certificato sulla fonte"));
console.log('input-integrity certification UI structural test passed');
