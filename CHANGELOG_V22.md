# Changelog v22

## Mappa dei collegi sulla media dei sondaggi — 23 dicembre 2026

- La mappa mostrava una sola delle 50.000 simulazioni, con le sue variazioni regionali casuali: bastava un decimo di punto in un sondaggio per spostare i primi posti dell'AfD tra 106 e 168. Ora segue la media dei sondaggi.
- Lo stesso vale per l'elenco dei collegi in bilico e per l'assegnazione dei seggi. Nel dettaglio resta la quota di simulazioni in cui il partito arriva primo.
- Emiciclo, intervalli, probabilità e backtest non cambiano.

## Sondaggi mancanti completati da Wahlrecht.de — 23 dicembre 2026

- Nel foglio di Wahlen in Deutschland non compare più Verian dopo il 21 maggio 2025, e mancano alcuni pollytix. Ora lo scarico li completa con Wahlrecht.de (`scripts/integra-wahlrecht.mjs`).
- Il foglio ha sempre la precedenza: si aggiunge un sondaggio solo se lì non c'è. Se arriva più tardi, l'integrazione si toglie da sola.
- Le integrazioni sono elencate in `data/integrazioni-wahlrecht.json` e in tabella riportano fonte, metodo, campione e periodo.
- Righe incomplete o con una somma lontana da 100 vengono scartate. Se Wahlrecht.de non risponde restano le integrazioni già salvate.
- La formula della media, le simulazioni e i backtest non cambiano: cambiano i sondaggi in ingresso, e quindi la stima di oggi.

## I visitatori non contattano più il foglio Google — 23 dicembre 2026

- Prima ogni visitatore leggeva il foglio dal proprio browser: con molto traffico Google avrebbe potuto bloccare le richieste.
- Ora lo legge solo GitHub Actions, negli stessi due passaggi quotidiani che rigenerano le card social (`scripts/scarica-sondaggi.mjs`), e salva i sondaggi in `data/sondaggi.json`. La pagina carica quel file, uguale per tutti.
- Se lo scarico non riesce o i dati non sono plausibili resta il file precedente, e il workflow risulta fallito su GitHub.
- GitHub avvia i workflow anche con molte ore di ritardo: un controllo ogni ora fa partire lo scarico se quello dovuto (5:17 e 17:17 UTC) non c'è ancora stato, e lo ritenta se è fallito. Negli altri casi non fa nulla.
- La pagina indica data e ora dell'ultimo scarico riuscito, non più quella della visita.
- Nessuna modifica ai calcoli: medie, seggi, simulazioni e backtest restano identici.

## Passaggio grafico — 22 dicembre 2026

- Assistenti IA: icone vettoriali di un solo colore al posto delle immagini sgranate con il fondo bianco (raccolta LobeHub Icons, licenza MIT); descrizioni più brevi.
- Titoli di sezione più grandi, con la spiegazione a destra e un filetto di separazione. Il titolo dell’emiciclo non riporta più un numero di seggi diverso da quello delle simulazioni.
- «Chi esclude chi»: i veti tra partiti in una griglia; ogni casella apre motivazione e fonti. L’elenco completo resta disponibile a richiesta.
- Barre dei seggi in righe sottili, con seggi centrali e intervallo a destra. Riepilogo dei collegi accanto alla mappa, comandi del grafico nel tempo su una riga, niente riquadri vuoti prima di calcolare la previsione.
- Differenze sul 2025 senza verde e rosso: basta il segno.
- Prima schermata: indicatori e indice subito sotto il titolo; emiciclo e seggi per partito nello stesso riquadro, con voti, seggi, intervallo all'80% e differenza dal 2025 in tabella.
- «Quanto possono variare i risultati»: al posto di nove riquadri, una barra per partito che sfuma con le simulazioni: la forza del colore in ogni punto è la quota delle 50.000 simulazioni in cui il partito ottiene almeno quei seggi. Un taglio segna il risultato centrale, una linea bianca i seggi del 2025; passando sulla barra, o toccandola, si legge la probabilità esatta. Il titolo si aggiorna con i dati e il grafico si scarica in PNG (16:9 e 5:2). Tabelle compatte per la probabilità di ottenere seggi e di maggioranza. Stesso disegno per la previsione sperimentale.
- Note di metodo e testo della richiesta all'IA in riquadri che si aprono a richiesta; i testi restano gli stessi.
- Mappa: elenco degli otto collegi più in bilico, cliccabile.
- Nuovo indicatore in cima: quante coalizioni da almeno 316 seggi sono possibili senza veti, con il collegamento al simulatore. Il numero di sondaggi degli ultimi 30 giorni passa sotto «Ultimo sondaggio».
- Indice «In questa pagina» in una barra di navigazione; da computer prosegue nella fascia fissa in alto e segna la sezione in cui ci si trova; quota 316 al centro dell'emiciclo; misure delle verifiche in un'unica striscia; testi e titoli dei riquadri alla stessa misura.
- Andamento nel tempo: nome e valore di ogni partito in fondo alla linea. Prima le etichette erano tagliate dal riquadro, anche nel PNG.
- Simulatore: la combinazione scelta resta evidenziata e si seleziona anche da tastiera. Su telefono le fonti dei veti si aprono a richiesta.
- Nota sul calendario elettorale spostata accanto alla previsione. Su telefono si vedono 8 sondaggi, con il pulsante per mostrarli tutti e 30.
- Corretto: per CDU/CSU la pagina scriveva che il partito supera il 5% «nello 0% delle simulazioni». Il dato non viene calcolato per i due partiti insieme: ora la casella è vuota, con la spiegazione.
- Corretto: nella tabella delle configurazioni due intestazioni avevano la classe sbagliata. Su tablet spariva «Linke» al posto di «BSW», su telefono restavano visibili due etichette isolate.
- Lettura del foglio: la scala delle percentuali si decide sull'intera riga. Un partito all'1% scritto come numero intero non può più diventare 100%. Con il formato attuale del foglio i valori letti non cambiano.
- Nessuna modifica a medie, seggi, simulazioni e backtest.

## Sondaggi fermi nel browser — 22 dicembre 2026

- Chi tornava sulla pagina poteva vedere per settimane i sondaggi salvati alla prima visita: il controllo scaduto veniva rinviato a caso tra 1 e 60 minuti, e a ogni nuova apertura l'attesa ripartiva.
- Ora il foglio viene letto a ogni apertura. La copia salvata resta visibile solo finché arriva la risposta.
- A pagina aperta il controllo si ripete circa ogni ora (prima ogni 12) e quando si torna sulla scheda dopo almeno 10 minuti.
- Foglio non raggiungibile: la pagina lo segnala e riprova dopo 10 minuti, invece di tacere per 12 ore.
- Nessuna modifica ai calcoli: medie, seggi, simulazioni e backtest restano identici.

## Grafica allineata al sito Spagna — 6 dicembre 2026

- Tema scuro del sito `risultati-spagna` nei colori tedeschi: fondo caldo, titoli in Lora e testo in Inter, pannelli piatti, striscia nero-rosso-oro in cima e, in sottofondo in alto a destra, la bandiera federale mossa dal vento (`bandiera-sfondo.svg`), come la bandiera spagnola del sito Spagna.
- Indicatori in un unico pannello diviso in quattro; etichette in tondo invece che in maiuscoletto.
- Il nero della CDU/CSU sullo schermo diventa grigio ardesia, altrimenti sparirebbe sul fondo scuro; le card social su canvas restano invariate.
- Le immagini PNG dei grafici (emiciclo, mappa, andamento) escono su fondo scuro, coerenti con la pagina.
- Il margine tra primo e secondo partito è espresso in punti, non in percentuale.
- Il pannello «Eccezione dei tre collegi» mostra anche la CSU quando da sola resta sotto il 5% nazionale ed entra nel riparto grazie ai collegi vinti (il calcolo dei seggi la trattava già così).
- Testi aggiornati al 6 dicembre 2026: nessuna elezione anticipata convocata; matrice delle compatibilità riverificata. Novità: veto BSW–AfD ora formale (congresso BSW di Dresda, 28.11.2026: niente coalizione né tolleranza, sì a maggioranze sui singoli temi; l'autotest della matrice è aggiornato di conseguenza); nuovo deliberato FDP del 30.11.2026 (niente accordi né coalizioni con AfD e Linke); conferme CDU su AfD e Linke, di SPD, Verdi e Linke sull'AfD, di Söder sui Verdi; Linke della Sassonia-Anhalt contro il BSW.
- Card social (X e Instagram) ridisegnate sullo stile della card spagnola: fondo scuro, Lora e Inter, tabella voti e seggi, emiciclo disegnato direttamente sul canvas con gli stessi colori della pagina.
- Rifinitura grafica: corpo minimo dei testi a 12 px, compatibilità politica più leggibile, etichette in tondo invece che in maiuscolo spaziato, icona di Threads vettoriale, riquadri dei seggi tre per tre, numeri del metodo nei colori della bandiera.
- Barra fissa durante lo scorrimento ridisegnata: numeri accanto ai partiti, quota 316 in tondo, barra sottile con i 630 seggi nell'ordine dell'emiciclo e tacca della maggioranza.
- Via i tic da pagina generata: niente occhielli sopra i titoli, niente bollini decorativi né barrette colorate a sinistra, frasi al posto delle catene con il punto mediano, link senza frecce.
- Indice «In questa pagina» in cima, sul modello della pagina dei risultati delle midterm; forecast sperimentale spostato in fondo; legenda della compatibilità in colonna e filtrabile; riquadri dei seggi che accendono il partito nell'emiciclo.
- Mappa dei collegi: bordi sottili, collegio selezionato in evidenza, zoom al clic con il pulsante «Torna alla mappa intera» (anche Reset ed Esc).
- PNG esportati sempre puliti: mappa senza zoom né collegio evidenziato, emiciclo senza filtri attivi, nessuna transizione a metà; firma in calce.
- Curva del forecast: i riquadri degli orizzonti si cliccano (anche da tastiera) e calcolano il forecast a quella distanza dal voto.
- Testi della pagina riscritti secondo la revisione di Daniele: titoli delle sezioni, spiegazioni del metodo, schede sulle coalizioni, verifiche sulle elezioni passate, previsione, richiesta all’IA, card social ed etichette per i lettori di schermo. «Nowcast» diventa «stima di oggi» e «forecast» diventa «previsione sperimentale».
- La richiesta all’IA si aggiorna quando finiscono le simulazioni: prima riportava i seggi della proiezione alla media chiamandoli «scenario centrale».
- Caratteri nuovi: Newsreader per i titoli, Source Sans 3 per testo e numeri (cifre a larghezza fissa), con la stessa altezza visiva del testo precedente. Anche card e PNG usano i nuovi caratteri.
- PNG «Bundestag · emiciclo e proiezione dei seggi»: le righe sotto ogni partito non escono più dai riquadri.
- Lettura del foglio sorgente: il foglio di Wahlen in Deutschland ha una tabella per legislatura e l’ordine delle colonne dei partiti cambia da una tabella all’altra, ma Google restituisce solo la prima intestazione. I sondaggi prima del 23 febbraio 2025 finivano quindi nelle colonne sbagliate (per esempio i valori della SPD sotto CDU/CSU). Ora le righe «Bundestagswahl» con il risultato ufficiale servono a riconoscere l’ordine di ogni tabella; la riga «Europawahl» del 2024 non è più letta come un sondaggio. Effetti: la curva della previsione a 1 mese passa da 8,44 a 2,20 punti con i dati del 6 dicembre; il grafico «Andamento nel tempo» su 2 anni e su tutto il periodo è corretto. Stima di oggi, seggi, simulazioni e verifiche sulle elezioni passate restano identici: usano solo gli ultimi 14 giorni o l’archivio storico separato.
- Sondaggi salvati nel browser: la chiave cambia, così chi aveva già aperto la pagina non riusa i sondaggi letti con le colonne sbagliate e ricarica il foglio con la lettura corretta.
- Da computer niente più riquadri vuoti: la spiegazione dei collegi, i limiti della mappa e le fonti passano sotto la mappa a tutta larghezza; la tabella della verifica sulle elezioni passate va sotto il riepilogo. Nella tabella gli scarti sono in punti, con il segno meno tipografico.
- Nessuna modifica a motore statistico, parametri, Monte Carlo o modello territoriale: backtest nazionale, validazione territoriale, seggi e probabilità di coalizione identici prima e dopo.

## v22.4.5 — 28 agosto 2026

- Hardening infrastrutturale: fingerprint e seed serializzano le date di sondaggio come date civili, eliminando lo slittamento di un giorno dovuto a `toISOString()` nei fusi positivi.
- Schema fingerprint esplicito `civil-date-v1`; cache/seed vengono quindi rigenerati in modo deterministico senza cambiare il motore statistico.
- Guard A upstream automatizzata e verificata; stato normale atteso verde.
- Audit finale coverage 50/80/95 e fascia 3–7% superato. Nessuna modifica metodologica, al forecast o al territorio.


## Release pubblica pulita · 28 agosto 2026

- rimossi dall'interfaccia pubblica i pannelli di audit, gli shadow test e i pulsanti di sensitivity usati durante la validazione;
- mantenuti nel JavaScript i gate probabilistici, gli autotest e i fallback automatici;
- mantenuti il backtest nazionale, la validazione territoriale e le nuove probabilità condizionate per configurazione parlamentare;
- riscritta la nota di rilascio in forma editoriale, senza linguaggio da promotion gate;
- nessuna modifica al motore statistico `v22.4.1-residual-fix` o ai suoi parametri.

## Bug fix generalizzato

- corretto l'aggiornamento automatico: anche con cache dello stesso giorno viene effettuato un controllo remoto silenzioso all'apertura e poi ogni ora;
- Monte Carlo rilanciato solo quando cambia realmente il fingerprint dei sondaggi;
- forecast in corso annullato se arriva un nuovo snapshot dei sondaggi;
- cache nowcast/forecast compatta e scritture `localStorage` protette da errori/quota;
- pannello della clausola dei tre collegi allineato alla **proiezione alla media**, senza mescolare lo scenario rappresentativo stocastico;
- CDU e CSU restano controllate separatamente per eleggibilità;
- corretto il trattamento degli “Altri” nell'Erststimme: l'aggregato dei piccoli candidati resta nel denominatore ma, per determinare il vincitore, conta soltanto il candidato/lista minore più forte;
- label del vero candidato/lista “Altri” mostrata nel dettaglio quando disponibile;
- invalidazione delle cache territoriali e delle immagini social portata a v22;
- preview social principale rinominata `preview-bundestag-v22.png`;
- salvataggio snapshot giornaliero reso tollerante agli errori dello storage.

## Validazione

- nuovo pannello “Validazione territoriale v22”;
- backtest condizionale 2021→2025 sui confini 2025;
- accuratezza separata sui collegi che cambiano vincitore;
- MAE della quota del vincitore;
- cross-validation spaziale leave-one-Land-out per shock Land e Wahlkreis;
- test random dell'allocatore Sainte-Laguë e test di riproducibilità del Monte Carlo.

## Interfaccia e pacchetto

- badge v22;
- preview e card social v22 neutre, senza percentuali destinate a diventare obsolete;
- pagine share uniformate per X, Threads, Facebook, LinkedIn, Telegram e WhatsApp;
- documentazione di integrazione e validazione inclusa nel pacchetto.
