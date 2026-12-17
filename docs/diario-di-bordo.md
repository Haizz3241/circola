# Diario di bordo — Circola, mercatino dell'usato

**Progetto individuale di informatica · Classe 5G · a.s. 2026/2027 · Docente: Prof. Buccino**
**Studente: Giulio Ottaviani · Tema D — Vendita dell'usato · Chiusura dei materiali: 15/12/2026**

Questo diario raccoglie le tappe del progetto, i log settimanali (ogni venerdì: che cosa è stato fatto), le difficoltà incontrate con le relative soluzioni e le verifiche finali.

---

## 1. Scheda del progetto

| Voce | Contenuto |
|---|---|
| Nome dell'app | **Circola — Mercatino dell'usato** |
| Tema della traccia | D. Vendita dell'usato |
| Tipo di prodotto | Web app progressiva (PWA) installabile e funzionante offline |
| Tecnologie | HTML5, CSS3, JavaScript vanilla, `localStorage`, Web App Manifest, Service Worker |
| Database | 13 entità, 18 relazioni, 3 relazioni N:M, 1 entità debole (`Foto`), 1 generalizzazione (`MetodoPagamento` → `Carta`, `PayPal`); schema relazionale di 16 tabelle |
| Viste dell'app | 13: 11 dell'app (Esplora, Cerca, Dettaglio articolo, Vendi, Preferiti, Offerte, Ordini, Dettaglio ordine, Profilo, Profilo venditore, Database) più **Accedi** e **Crea account** |
| Dati iniziali | 7 utenti del catalogo (U01–U07, senza password di accesso), 39 articoli, 88 foto, 8 offerte, 8 ordini, 6 recensioni e le altre collezioni dello schema; gli account creati con la registrazione si aggiungono a `utenti` (U08, U09, …) |
| Materiali finali | App PWA, diagramma E/R completo e compatto (SVG/PNG), schema relazionale, documento PDF (25 pagine nella versione finale), video tutorial (circa 4 minuti e mezzo), README, questo diario |
| Pubblicazione | Repository GitHub pubblico + GitHub Pages |

---

## 2. Come è stato organizzato il lavoro

Il progetto è stato sviluppato seguendo le scadenze indicate dalla traccia, lavorando per tappe: prima l'analisi e la progettazione del database, poi l'applicazione, infine i materiali da consegnare. Ogni scelta fatta nella progettazione (entità, relazioni, cardinalità) è stata poi riportata nel codice: le 16 collezioni di `assets/js/data.js` corrispondono alle 16 tabelle dello schema relazionale e tutte le schermate leggono e scrivono i dati attraverso l'API `DB` di `assets/js/db.js`.

### Tappe e scadenze

| Tappa | Data prevista | Risultato |
|---|---|---|
| Scelta del tema | 18/11 | Tema D «Vendita dell'usato»; nome, logo e identità visiva «Circola» (palette calda: carta crema, verde bosco, terracotta, ambra; caratteri Fraunces e Inter) |
| Descrizione ed entità candidate | 20/11 | Analisi dei requisiti, attori (utente acquirente/venditore), funzionalità principali, elenco delle entità candidate |
| Entità e attributi | 25/11 | 13 entità con attributi e chiavi; scelta dell'entità debole `Foto` e della generalizzazione `MetodoPagamento`; relazioni N:M |
| Diagramma E/R v1 | 27/11 | Prima versione del diagramma in notazione Chen, prime cardinalità |
| Diagramma E/R definitivo | 04/12 | Revisione di cardinalità e attributi di relazione; diagramma completo (69 attributi, 18 relazioni, 36 cardinalità), diagramma compatto e schema relazionale |
| Prima versione app online | 09/12 | App PWA funzionante: tutte le viste, dati dimostrativi, Service Worker, test automatici |
| Prodotto finale | 10/12 | Diagrammi definitivi, documento PDF, video tutorial, README, diario di bordo, repository e pubblicazione |
| Presentazione | 10–11/12 | Esposizione del progetto con video tutorial e diagramma E/R |
| Chiusura e revisione dei materiali | 15/12 | Controllo finale di PDF, video, README, coerenza dei dati e dei link |

> Le date della colonna «Data prevista» sono le scadenze della traccia. La versione definitiva dei materiali è stata chiusa il 15/12/2026.

---

## 3. Log settimanali (venerdì)

### Venerdì 20 novembre 2026

**Che cosa ho fatto**

- Scelto il tema D «Vendita dell'usato» e definito il nome **Circola** con il sottotitolo «Mercatino dell'usato».
- Scritta l'analisi dei requisiti: un unico attore (utente registrato) che può essere sia acquirente sia venditore; elencate le funzionalità: esplorazione con filtri, ricerca, dettaglio con foto, pubblicazione di un annuncio, preferiti, offerte, ordini con pagamenti e spedizioni, recensioni, profilo.
- Preparata l'identità visiva: logo, palette di colori, caratteri (Fraunces per i titoli, Inter per i testi) e icona dell'app.
- Elencate le entità candidate e individuate le relazioni principali del mercatino.

**Difficoltà** — Capire quali informazioni modellare come entità e quali come attributi o relazioni: per esempio l'offerta non è un semplice attributo dell'articolo, perché lega un utente, un articolo, un importo e uno stato.

**Soluzione** — Disegnato prima un elenco di casi d'uso (un utente pubblica un articolo, un altro lo mette tra i preferiti, gli fa un'offerta, lo compra, il venditore spedisce, l'acquirente recensisce) e ricavato da questi le entità.

---

### Venerdì 27 novembre 2026

**Che cosa ho fatto**

- Definite entità e attributi con chiavi primarie: Utente, Categoria, Taglia, Articolo, Ordine, Indirizzo, Spedizione, Pagamento, MetodoPagamento, Recensione.
- Scelta l'entità debole **Foto**: un articolo possiede da una a più foto, numerate progressivamente; la foto non ha senso senza l'articolo, quindi la sua chiave è composta da `(id_articolo, numero)`, con `numero` chiave parziale.
- Progettata la generalizzazione **MetodoPagamento** con le sottoclassi **Carta** e **PayPal**: totale (ogni metodo è o carta o PayPal) ed esclusiva (non può essere entrambe).
- Individuate le relazioni N:M: `preferisce` (Utente–Articolo, con `data_aggiunta`), `offre` (Utente–Articolo, con `importo`, `data_ora`, `stato`) e `taglie preferite` (Utente–Taglia).
- Realizzata la prima versione del diagramma E/R in notazione Chen e verificato che tutte le relazioni avessero cardinalità coerenti con i casi d'uso.

**Difficoltà** — Le cardinalità di alcune relazioni non erano immediate: `contiene` tra Ordine e Articolo, e `registra` tra Utente e Indirizzo. Inoltre il diagramma diventava difficile da leggere man mano che si aggiungevano attributi e relazioni.

**Soluzione** — Ragionato su esempi concreti (un ordine può contenere uno o due articoli; un articolo appartiene a un solo ordine o a nessuno; un indirizzo può essere usato per più spedizioni). Organizzato il diagramma per zone: a sinistra Utente, Articolo, Categoria, Taglia e Foto; in alto a destra Categoria; al centro Ordine; in basso MetodoPagamento, Carta, PayPal e Recensione.

---

### Venerdì 4 dicembre 2026

**Che cosa ho fatto**

- Rivisto e reso definitivo il diagramma E/R: verificato ogni cardinalità (36 in totale, tutte mostrate come coppia `min,max` accanto all'entità), controllato che non ci fossero sovrapposizioni tra forme, etichette e attributi.
- Aggiunti gli attributi delle relazioni N:M (`id_offerta`, `importo`, `data_ora`, `stato` per `offre`; `data_aggiunta` per `preferisce`).
- Tradotto il modello concettuale nello **schema relazionale** di 16 tabelle: le relazioni 1:N diventano chiavi esterne, le relazioni N:M diventano tabelle con le chiavi delle entità collegate, l'entità debole `foto` ha chiave composta `(id_articolo, numero)`, la generalizzazione diventa la tabella `metodi_pagamento` con le sottoclassi `carte` e `paypal` che condividono la chiave `id_metodo`.
- Preparata anche una versione compatta del diagramma (solo entità, relazioni e cardinalità) per la presentazione.

**Difficoltà** — La relazione `contiene` tra Ordine e Articolo: nel modello concettuale un ordine contiene 1..N articoli e un articolo può appartenere a 0..1 ordine; nello schema relazionale conviene mettere la chiave esterna `id_ordine` in `articoli` (nullable) invece di creare una tabella di appoggio.

**Soluzione** — Scelta la chiave esterna nullable `articoli.id_ordine`: un articolo è disponibile se e solo se `id_ordine` è `NULL`. Questa regola è poi diventata il controllo usato dall'app per sapere se un articolo è ancora in vendita.

---

### Venerdì 11 dicembre 2026

**Che cosa ho fatto**

- Completata l'applicazione PWA:
  - **Esplora** e **Cerca** con filtri per categoria, taglia, condizione e prezzo, ordinamento e ricerca testuale;
  - **Dettaglio articolo** con galleria foto, venditore, articoli correlati, preferiti, offerta e «Compra ora»;
  - **Vendi** con caricamento di fino a 5 foto dal dispositivo, ridimensionate nel browser e salvate come data URL JPEG;
  - **Preferiti**, **Offerte** (inviate e ricevute, accetta/rifiuta/ritira), **Ordini** (acquisti e vendite, stati in preparazione → spedito → consegnato, tracking, spedizione e pagamento), **Recensioni**;
  - **Profilo** con indirizzi, metodi di pagamento, taglie preferite, recensioni ricevute e ripristino dei dati (in seguito aggiunti aggiunta indirizzi/metodi e logout);
  - **Profilo venditore** e pagina **Database** per esplorare le 16 tabelle dello schema con colonne, chiavi e record.
- Scritta la logica dei dati in `db.js` (API `window.DB`) con persistenza in `localStorage` e dati dimostrativi in `data.js` (7 utenti, 27 articoli con 59 foto, 8 offerte, 8 ordini, 8 spedizioni, 8 pagamenti, 6 recensioni, più categorie, taglie, indirizzi, metodi di pagamento, preferiti).
- Aggiunti manifest, icone PWA (192, 512, maskable, apple-touch, favicon), Service Worker con precache di 102 risorse (poi 109 con gli avatar) e funzionamento offline.
- Eseguiti i test automatici in Chrome headless: 99 test end-to-end superati, 14 test mobile superati, nessun overflow orizzontale da 360 px a 1366 px su 14 rotte (poi 68 test di accesso e 106 end-to-end dopo la revisione).
- Catturate le schermate finali (13 desktop e 8 mobile; poi 15 desktop e 10 mobile con accesso e registrazione) e preparati diagrammi SVG/PNG, ritagli di dettaglio e schema relazionale.

**Difficoltà** — Il servizio offline e i percorsi relativi per GitHub Pages; la gestione delle foto caricate senza un server; la quantità di stati diversi di offerte e ordini.

**Soluzione** — Percorsi relativi, hash routing (`#/pagina`) e Service Worker con fallback su `index.html`; foto compresse con `canvas` e salvate come stringhe nel `localStorage`; stati espliciti e coerenti tra offerte, ordini, spedizioni e pagamenti, con azioni mostrate solo all'utente giusto (venditore o acquirente).

---

### Martedì 15 dicembre 2026 — chiusura dei materiali

**Che cosa ho fatto**

- Ultimato il documento PDF (nella versione finale **25 pagine**): copertina, scheda del progetto, indice, analisi dei requisiti, diagramma E/R completo e compatto, tre ingrandimenti, glossario di entità e attributi, tabella delle 18 relazioni con cardinalità e traduzione logica, schema relazionale, architettura PWA e struttura del repository, schermate desktop e mobile, test, conclusioni, diario di bordo e crediti.
- Registrato il **video tutorial** (circa 4 minuti, 1920×1080): cosa fa l'app, come si usa, com'è fatto il diagramma E/R. La voce narrante è sintetica (sintesi vocale in italiano) e il copione è in `video/script.md`.
- Completato il `README.md` con descrizione, funzionalità, schema del database, istruzioni per l'uso e per l'esecuzione locale.
- Verificata la coerenza dei dati, dei link e dei file; preparato il repository Git locale pronto per la pubblicazione su GitHub e l'attivazione di GitHub Pages.

**Difficoltà** — Trovare un equilibrio tra completezza del documento e leggibilità (le immagini lunghe rischiavano di spezzare le pagine) e tra durata del video e quantità di contenuti.

**Soluzione** — Impaginazione A4 con pagine landscape per i diagrammi, finestre ritagliate per gli screenshot più lunghi e didascalie esplicative; per il video, un copione diviso in 11 sequenze con diapositive dedicate e tempi verificati (durata complessiva tra 3 e 5 minuti).

---

### Martedì 15 dicembre 2026 — revisione, accesso obbligatorio e nuovo stile

**Che cosa ho fatto**

- **Revisione dei bug**: portato il limite delle foto di «Vendi» a 5 (coerente con i testi), corretto il numero d'ordine annuale, usata sempre la generalizzazione `MetodoPagamento → Carta / PayPal` per salvare i metodi, reso il toast non cliccabile (non copre più i pulsanti), corretti i layout mobili della hero e della ricerca.
- **Accesso e registrazione**: aggiunte le viste **Accedi** e **Crea account** (`#/accedi`, `#/registrati`) e il controllo della sessione in `db.js`; senza sessione l'app mostra solo l'accesso. Le password sono salvate come **hash SHA-256 con sale** (`sha256$sale$hash`), mai in chiaro. La registrazione valida nome, cognome, username, città, password (almeno 8 caratteri con lettera e numero, ripetuta) ed **email** (deve contenere la `@` e un dominio con estensione valida come `.com`, `.it`, `.net`), con messaggi specifici campo per campo e controllo live mentre si digita.
- **Nessun account demo**: la schermata iniziale è solo **Accedi / Crea account**. Gli account si creano esclusivamente con la registrazione e vengono salvati nella collezione `utenti` del database dell'app (`localStorage`, chiave `circola_db_v1`): il primo account creato è U08. Gli utenti U01–U07 del catalogo iniziale restano come venditori/acquirenti di partenza (titolari di articoli, ordini e recensioni) ma non hanno una password di accesso (`password_hash = "!disabilitato"`) e non possono essere usati per entrare.
- **Nuovi account utilizzabili davvero**: dal Profilo si possono aggiungere indirizzi di spedizione (CAP di 5 cifre, provincia di 2 lettere) e metodi di pagamento (carta con algoritmo di Luhn e scadenza, salvando solo le ultime 4 cifre; PayPal con email validata). Un nuovo utente può così comprare e ricevere offerte accettate. Aggiunti anche logout e ripristino dei dati iniziali con chiusura della sessione.
- **Nuovo stile ispirato a Vinted**: interfaccia chiara con sfondi bianchi/grigi, accento teal `#007782`, tipografia Inter, header con barra di ricerca, schede prodotto con foto 3:4, categorie con foto reali, pagina di accesso con mosaico di foto. Aggiunte foto reali anche per gli **avatar** dei 7 profili del catalogo iniziale (nuova cartella `assets/img/avatar/`).
- **Rifiniture finali**: rimosso il footer dalla shell dell'app; Service Worker aggiornato (cache `circola-v18`, precache con `?v=18` per ignorare la cache HTTP e ricarica automatica quando una nuova versione prende il controllo); schede prodotto e griglia del catalogo rifatte sul modello di Vinted (foto verticale 4:5 con angoli da 8 px, pillola del cuore con icona grigia e conteggio in basso a destra, titolo, taglia · condizioni, prezzo e totale con spedizione in teal; 5 colonne in home e 4 nella ricerca, 2 su mobile, con 12 ultimi arrivi).
- **Test aggiornati**: 79 test di accesso/registrazione (inclusi assenza di account demo e migrazione v2→v3), 108 end-to-end, 14 mobile, nessun overflow su 16 rotte per 5 larghezze. Rigenerate le schermate (15 desktop + 10 mobile), aggiornati README, documento PDF, copione e video (cache del Service Worker portata a `circola-v18`).

**Difficoltà** — Rendere un'app senza server simile a un'app con login reale (sessione, hash delle password, validazioni) e mantenere coerenti dati e test dopo il cambio di stile.

**Soluzione** — Livello di autenticazione in `db.js` con sale casuale, hash SHA-256 e sessione in `localStorage`; controlli di validazione condivisi tra interfaccia e dati; migrazione automatica dei dati dalla versione precedente; test automatici aggiornati per il nuovo flusso di accesso.

---

## 4. Verifiche finali

| Verifica | Esito |
|---|---|
| Test accesso e registrazione (gate, assenza di account demo, login, logout, validazioni email/password, nuovo account salvato nel database, indirizzo, carta/PayPal, acquisto, reset, migrazione v2→v3) | **79 superati, 0 falliti** |
| Test end-to-end (router, viste, schede prodotto in stile Vinted, ricerca, filtri, preferiti, offerte, checkout, spedizione, consegna, recensione, pubblicazione articolo, sessione di test per gli utenti del catalogo, Database, ripristino, PWA offline) | **108 superati, 0 falliti** |
| Test mobile (navigazione inferiore, filtri, modali, azioni) | **14 superati, 0 falliti** |
| Layout e overflow orizzontale (360, 390, 768, 1024, 1366 px su 16 rotte, incluse Accedi e Registrati) | **Nessun overflow** |
| Coerenza classi CSS usate da `app.js` e presenti in `styles.css` | **OK** |
| Sintassi JavaScript (`node --check` su `data.js`, `db.js`, `app.js`, `sw.js`) | **OK** |
| Integrità dei dati (16 collezioni, riferimenti FK validi, disponibilità coerente con `id_ordine`, ordini con 1 o 2 articoli, password solo come hash) | **OK** |
| Diagramma E/R (13 entità, 18 relazioni, 36 cardinalità, 69 attributi, nessuna collisione) | **OK** |
| PWA (manifest, Service Worker, 150 risorse in precache, navigazione offline, percorsi relativi) | **OK** |
| Documento PDF (25 pagine, 33 immagini, nessuna immagine mancante) | **OK** |
| Video tutorial (durata tra 3 e 5 minuti, 1920×1080, audio presente) | **OK** |

---

## 5. Considerazioni personali

Il progetto mi ha permesso di seguire tutto il ciclo di vita di una piccola applicazione: dall'idea al modello concettuale, dal modello allo schema relazionale, fino all'interfaccia, ai test e alla pubblicazione. La parte più impegnativa è stata la progettazione del database, perché ogni relazione e cardinalità doveva poi funzionare davvero nelle schermate dell'app. La parte più soddisfacente è stata vedere che una modifica fatta nell'app (per esempio l'accettazione di un'offerta) si riflette subito nelle tabelle della pagina Database.

Durante la revisione finale ho aggiunto l'accesso con registrazione e validazione dell'email, che mancava, e ho ridisegnato l'interfaccia prendendo spunto da Vinted. Come sviluppi futuri immagino un backend reale con le stesse 16 tabelle, l'autenticazione gestita lato server (ad esempio con hash più robusti come bcrypt/Argon2), una chat tra acquirente e venditore e notifiche push per offerte e ordini.


## 6. Cambio di nome e nuovo stile (15/12/2026)

Il nome scelto all'inizio era già usato da altre attività (tra cui l'app Riù del Mercatino dell'usato), quindi l'app si chiama ora **Circola**. Il nome viene dal verbo «circolare»: richiama l'economia circolare, cioè oggetti che tornano in circolo. Prima di sceglierlo ho controllato che non fosse già un marchio o un'app dello stesso settore: sono stati scartati Riù, Giravolta, Secondo Giro, Rivive, SecondaVita (già un marketplace) e Passalo (troppo simile a PassaParola e Passalibro).

Modifiche fatte:

- nome aggiornato in tutta l'app (titoli, meta tag, manifest, icone), nel documento PDF, nel video, nel README e nel repository GitHub, che ora si chiama `circola` e pubblica l'app su GitHub Pages;
- chiavi del browser rinominate in `circola_db_v1` e `circola_sessione_v1`: al primo avvio i dati già salvati vengono copiati nelle nuove chiavi, quindi gli account registrati continuano a funzionare;
- il pepe dell'hash delle password è cambiato: gli account già registrati accedono lo stesso, e il loro hash viene ricalcolato con il nuovo pepe al primo accesso riuscito;
- Service Worker con cache `circola-v18` (150 risorse) e schema di precaricamento con `?v=18`;
- ultimo ritocco dopo aver aperto il Vinted italiano nel browser e averne letto gli stili dal vivo: ricerca e testi secondari `#5a6566`, bordo dell'header `rgba(21,25,26,0.08)`, foto quadrate 1:1 con raggio 8 px e ritaglio centrale (dopo il confronto con Vinted erano state portate a 4:5, poi riportate a 1:1 per uniformare le miniature), 5 colonne in home (circa 225 px per scheda, come i 224 px di Vinted) e 4 nella ricerca, pillola del cuore bianca da 32 px con icona grigia e conteggio 12 px, titolo 14 px, meta 12 px, prezzo 16 px, totale 12 px in teal, etichette a pillola;
- stile rifatto in modo più evidente, ispirato a Vinted: header con ricerca in evidenza, pulsante «Vendi» e voci di navigazione su una seconda riga; banner della home teal con foto; categorie a cerchio con foto; schede prodotto con angoli più morbidi; dettagli del prodotto come elenco; profilo con fascia colorata e avatar sovrapposto; pulsanti a pillola.

Dopo le modifiche ho ripetuto tutti i test: 79 su 79 per accesso e registrazione, 108 su 108 end-to-end, 14 su 14 mobile e nessun overflow orizzontale su 16 pagine e 5 larghezze. Ho rigenerato schermate, diagrammi, documento PDF e video con il nuovo nome.


## 7. Blocchi A–D: rifiniture, backup, foto reali e nuovo stile (16/12/2026)

Quattro commit separati, uno per blocco, con la cache del Service Worker via via aggiornata fino a `circola-v18` (150 risorse, inclusi i tre font WOFF2).

- **Blocco A — rifiniture UI (punti 1–5).** Badge della hero spostati dentro la propria card con un breakpoint intermedio 721–1120px (nessuna sovrapposizione tra 640 e 1120px); barra di navigazione inferiore con contenuto interno entro 520px centrato e sfondo a tutta larghezza; rimossa la ricerca duplicata nella hero (resta quella dell'header, ora visibile anche sotto 720px su una riga dedicata); titoli delle card su due righe con altezza minima per allineare meta e prezzi; testi di accesso orientati ai benefici (niente dettagli E/R, che restano solo nella pagina Database) e «pronti per una seconda casa» negli Ultimi arrivi.
- **Blocco B — usabilità (punti 6–8).** «Vendi» senza sessione ricorda `#/vendi` e ci torna dopo login o registrazione (se si abbandona l'accesso la destinazione viene dimenticata); l'icona (i) del totale con spedizione è ora un `<button>` con `aria-label`, `aria-expanded` e `aria-controls` che apre un popover con articolo, spedizione e totale (chiusura con tap fuori o Escape, pannello adattato al mobile); nel Profilo la sezione **Backup e ripristino** permette di esportare un backup JSON senza la sessione attiva (hash delle password con sale, mai password in chiaro), importarlo dopo validazione e conferma esplicita (un file non valido non modifica nulla) e ripristinare i dati demo con conferma.
- **Blocco C — foto e miniature (punti 9–10).** Le foto demo erano già tutte reali (Unsplash); sono state sostituite quelle incoerenti con titolo e colore: A12 «Cuscino in lino giallo» (WordPress Photo Directory, CC0, Bigul Malayi) e A10 «Cuffie over-ear gialle» (Flickr, CC BY, gavinwhitner). Tutte le foto prodotto sono state ricodificate in JPEG con lato lungo massimo 800px e qualità circa 80 e le fonti sono annotate in `docs/foto-fonti.md`. Miniature e copertine sono quadrate 1:1 con `object-fit: cover` e `object-position: center`; le immagini sopra la piega non hanno `loading="lazy"` e le prime 8 card della ricerca sono caricate subito. Il vecchio percorso `/riuso/` non è gestibile da questo repository perché la cartella `riuso/` non esiste: il vecchio URL di GitHub Pages risponde 404 e un eventuale redirect richiederebbe un repository separato.
- **Blocco D — nuovo stile (punto 11).** Palette unica in variabili CSS: verde bosco `#1F5C4A` (principale), terracotta `#B4532A` (pulsanti e badge in evidenza), crema `#FAF7F2` (sfondo), bianco `#FFFFFF` (card) e antracite `#1F2523` (testo). Titoli in **Fraunces**, testi, pulsanti e prezzi in **Inter** (WOFF2 locali in `assets/fonts/`, `font-display: swap`, fallback di sistema, precaricati dal Service Worker, nessuna CDN). Aggiornati `theme-color`, manifest, logo SVG e icone PNG; angoli, ombre, spaziature, hover e focus resi coerenti con transizioni leggere che rispettano `prefers-reduced-motion`; contrasto del testo verificato ≥ 4,5:1 e focus da tastiera sempre visibile.

Su richiesta del docente è stato poi rimosso dal Profilo il pannello «App e progetto» (collegamenti a Database dell'app, documento PDF, video tutorial e installazione): lo schema E/R e il video saranno gestiti altrove, mentre il database resta accessibile dalla voce Database nella barra superiore.

Verifiche dei blocchi: 37 controlli dedicati al blocco B (redirect Vendi, popover desktop/mobile, export/import/reset), 9 al blocco C (miniature 1:1, lazy loading, nuova foto A12, fonti), 12 al blocco D (palette, font, contrasto, focus, movimento ridotto); più `e2e` 108/108, `auth` 79/79, `mobile` 14/14 e nessun overflow a 360, 640, 900, 1120 e 1440px.


## 8. Supabase, rimozione della pagina Database e più utenti (16/12/2026)

Su indicazione del docente il database è passato dal solo browser a **Supabase** (PostgreSQL nel cloud) e la pagina **Database** è stata tolta dall'app.

- **Rimossa la sezione Database dall'app**: via la voce dalla barra superiore, la rotta `#/database` (ora reindirizza a Esplora), la vista con le 16 tabelle e il riquadro «Cosa succede nel database» nella pagina Vendi. Lo schema E/R e il video saranno gestiti altrove.
- **Progetto Supabase** `circola` (regione `eu-central-1`): create le 16 tabelle con chiavi primarie, vincoli di integrità referenziale e policy RLS per la chiave `anon`, popolate con i dati del catalogo. Schema e dati sono versionati in `supabase/schema.sql` e `supabase/seed.sql`.
- **App collegata a Supabase**: `db.js` scarica le 16 tabelle all'avvio e a ogni modifica invia alla nuvola solo le differenze (upsert e cancellazioni in ordine di dipendenza), mantenendo in `localStorage` la copia locale per l'offline e la sessione; al ritorno della connessione la coda viene sincronizzata. Il progetto online contiene anche l'account reale U08 `fedem` già presente nel browser.
- **Più persone e avatar misti**: 22 utenti nel database online (U01–U07 con foto reale, U08 account registrato, U09–U22 nuovi utenti del catalogo con avatar a iniziali e senza foto con la faccia). Undici articoli disponibili sono stati riassegnati ad alcuni dei nuovi venditori (A01, A05, A06, A08, A09, A10, A11, A14, A15, A23, A24) e sono stati aggiunti preferiti e taglie preferite per i nuovi utenti (49 preferiti e 34 taglie preferite in totale). Nello stack della home compaiono due foto e due avatar a iniziali.
- **Service Worker** aggiornato a `circola-v8` (150 risorse); nuovo test `supabase.cjs`: 17 controlli su tabelle, caricamento dalla nuvola, login da browser pulito, pubblicazione, offerta, accettazione ordine e offline. Aggiornati anche i test esistenti (e2e 105, auth 77, mobile 14, blocchi B/C/D 37+9+12) e il README.


## 9. Foto degli articoli da Vinted (16/12/2026)

Su richiesta del docente ho sostituito tutte le foto degli articoli con fotografie reali prese dagli annunci Vinted, usando il browser collegato al proprio account.

- Per ciascuno dei 27 articoli ho scelto un annuncio coerente con titolo, colore e categoria (es. Nike Air Max multicolore per A01, giacca biker in pelle nera per A02, borsa La Martina senape per A03, cuffie gaming gialle SADES per A10, cuscino giallo senape per A12, poltrona IKEA gialla per A21, Kodak EK100 istantanea per A24, ecc.).
- Scaricate 59 foto (prime 2–3 immagini di ogni annuncio; per i tre annunci con una sola foto il dettaglio è un ritaglio ingrandito) e convertite in JPEG con lato lungo massimo 800 px e qualità 80; rigenerate le 27 miniature 480×600. I nomi dei file sono rimasti gli stessi (`A01-1.jpg`, `A01-2.jpg`, `A01-t.jpg`, …), quindi l'app, il catalogo Supabase, hero, categorie, accesso e schermate continuano a funzionare senza modifiche ai percorsi.
- Aggiornato `docs/foto-fonti.md` con annuncio Vinted di origine per ogni articolo e nota sui diritti (foto dei venditori usate solo a scopo didattico). README aggiornato; Service Worker portato a `circola-v9` (150 risorse) così da scaricare le nuove immagini.


## 10. Salvataggio affidabile di account e annunci (17/12/2026)

Dopo le prove sul sito online è stato sistemato il salvataggio su Supabase, così che account registrati e annunci pubblicati restino davvero nel database condiviso e siano visibili da qualsiasi browser.

- **Registrazione e pubblicazione attendono il database**: dopo la creazione dell'account e dopo la pubblicazione di un annuncio l'app aspetta la conferma di Supabase prima di mostrare il messaggio di riuscita; il pulsante mostra «Creazione account…» / «Pubblicazione in corso…».
- **Sincronizzazione robusta**: se il salvataggio online non riesce (rete assente o errore), l'app avvisa con un messaggio, tiene le modifiche in coda e riprova da sola con tentativi ripetuti finché non riesce; al ritorno della connessione conferma «Salvataggio online completato». Se ci sono modifiche ancora in sospeso, il browser chiede conferma prima di chiudere o ricaricare la pagina.
- **Database pulito e account preservato**: l'account reale U23 `mario.rossi2` (`mario.rossi@test.io`) creato sul sito è stato mantenuto; rimossi solo i due account di prova e l'annuncio di prova creati dalle verifiche. Controllate le 16 tabelle con RLS attiva e policy permissive per la chiave `anon` (come in `supabase/schema.sql`), 23 utenti, 27 articoli, 59 foto. Backup completo del database salvato prima della pulizia.
- **Service Worker** portato a `circola-v10` (150 risorse) per distribuire subito `db.js` e `app.js` aggiornati.


## 11. Nuovo logo, emoji 🌿 e palette verde menta (17/12/2026)

Ho scelto tra i due loghi fatti per l'app l'**opzione 2** (quella piatta con la freccia circolare color crema, la gruccia menta e i tre raggi): a dimensioni piccole, come l'icona del browser, l'intestazione e l'icona installata, si legge molto meglio dell'opzione 1 in 3D, e resta coerente con lo stile semplice e ordinato dell'app.

- **Logo trasparente**: eliminato lo sfondo bianco esterno del file originale e ricavati i bordi arrotondati trasparenti, senza aloni bianchi; rigenerate tutte le icone (`favicon-32.png`, `icon-192.png`, `icon-512.png`, `icon-maskable-512.png`, `apple-touch-icon.png`) e `icon.svg`; il logo è usato nell'intestazione, nella schermata di accesso, nel manifest e come icona PWA.
- **Emoji 🌿**: aggiunta accanto al nome «Circola» nell'intestazione e nella schermata di accesso, nel titolo della pagina, nel manifest (`Circola 🌿`) e in README.
- **Palette abbinata al logo**: verde bosco `#0B4A36` (colore principale), verde foglia `#1E7A52` (pulsanti e badge in evidenza), menta `#BDECC1` (parole in evidenza su fondo scuro e dettagli), crema `#FBF7EC`, bianco `#FFFFFF`, antracite `#16241E`; aggiornati anche sfondi, bordi, ombre, gradiente della home, `theme-color` e `background_color` del manifest. Contrasto verificato almeno 4,5:1.
- **Service Worker** portato a `circola-v11` (109 risorse) per distribuire subito il nuovo logo, i colori e l'emoji.


## 12. Controllo e rifiniture per telefono (17/12/2026)

Ho controllato l'app su schermi da telefono (320, 360, 390, 414, 430 px e landscape 844×390) sistemando quello che non andava bene sul touch.

- **Campi senza zoom su iPhone/iOS**: tutti i campi di testo, select e aree di testo ora hanno carattere di 16 px su mobile, così Safari non ingrandisce la pagina quando si tocca un campo (prima erano 13–15 px).
- **Aree di tocco più comode**: ingranditi i pulsanti solo icona (cerca nell'header 36 px, occhio password 40 px, chiudi modali 40 px, frecce galleria 40 px, cancella ricerca 40 px), i pulsanti principali (almeno 42 px), le schede Accedi/Crea account, i chip dei filtri, le taglie, il cuore dei preferiti e l'icona (i) delle spese; aggiunta `touch-action: manipulation`.
- **Intestazione nella schermata di accesso**: l'header non è più sticky sulle pagine Accedi/Registrati, quindi scorrendo il modulo non si sovrappone più alle schede Accedi/Crea account.
- **Profilo più compatto**: su mobile avatar, nome, dati e pulsante Esci sono ravvicinati senza grandi spazi vuoti; la fascia colorata resta allineata alla card.
- **Modali su schermo piccolo**: margine inferiore e scorrimento morbido nel corpo delle modali; il campo Paese del nuovo indirizzo e il pulsante di conferma sono sempre raggiungibili, anche in landscape.
- **Installa app sempre disponibile**: il pulsante Installa nell'header non è più nascosto su iPhone/Safari (dove non esiste il prompt automatico): apre il prompt del browser se disponibile, altrimenti la finestra con le istruzioni per iPhone/iPad, Android e computer; resta visibile anche se il prompt viene annullato e si nasconde solo quando l'app è già installata. Aggiunta l'etichetta accessibile al pulsante solo icona.
- **Testi corretti** in Profilo e home: ora dicono che account e annunci sono sincronizzati su Supabase con copia locale offline (non più «solo nel browser»).
- **Verifiche**: nessun overflow orizzontale da 320 a 430 px, in landscape e su tutte le viste; nessun campo sotto i 16 px; nessun errore JavaScript; blocco C 9/9, blocco D 12/12; Service Worker portato a `circola-v13` (109 risorse).


## 13. Modifica profilo e cambio password (17/12/2026)

Dal **Profilo** ora si possono cambiare i propri dati e la password.

- **Modifica profilo**: pulsante «Modifica profilo» sotto la presentazione; apre una finestra con nome, cognome, città e presentazione (username ed email restano fissi). I dati vengono validati, salvati su Supabase e si aggiornano subito nel profilo, nell'intestazione e nelle pagine pubbliche; la presentazione può essere lasciata vuota.
- **Cambia password**: pulsante «Cambia password» con password attuale, nuova password e conferma (con occhio mostra/nascondi). Viene verificata la password attuale, la nuova deve avere almeno 8 caratteri con una lettera e un numero ed essere diversa dalla precedente; il nuovo hash SHA-256 con sale viene salvato su Supabase. Dopo il cambio si accede solo con la nuova password.
- **Database**: aggiunte le funzioni `aggiornaProfilo` e `cambiaPassword` in `db.js`; entrambe le finestre aspettano la conferma di Supabase con gli stessi avvisi di sincronizzazione.
- **Verifiche**: test completo con un account di prova (registrazione, modifica nome/cognome/città/presentazione, salvataggio su Supabase, password attuale errata rifiutata, conferma diversa rifiutata, cambio password, login rifiutato con la vecchia password e accettato con la nuova anche da browser pulito, modale mobile con campi a 16 px); account di prova rimosso a fine test. Service Worker portato a `circola-v14` (109 risorse).


## 14. Logo terracotta e carbone, emoji 🧡 e nuova palette (17/12/2026)

Su richiesta ho sostituito il logo con quello **terracotta e carbone** (freccia circolare color crema, gruccia con etichetta riciclo, stelle e onde terracotta su fondo carbone), più ricco e caldo rispetto al precedente verde.

- **Logo trasparente**: tolto lo sfondo bianco esterno e l'ombra, ritagliato il badge arrotondato con bordi trasparenti e rigenerate tutte le icone (`favicon-32.png`, `icon-192.png`, `icon-512.png`, `icon-maskable-512.png`, `apple-touch-icon.png`) e `icon.svg`; il logo compare nell'intestazione, nella schermata di accesso, nel manifest e come icona PWA.
- **Emoji 🧡**: sostituisce la fogliolina accanto a «Circola» nell'intestazione e nell'accesso, nel titolo della pagina, nel manifest (`Circola 🧡`) e in README.
- **Palette abbinata al logo**: carbone `#24211D` (colore principale e testi), terracotta `#B14E24` (pulsanti e badge in evidenza, con variante viva `#CC5E32`), pesca `#F2C4A0` (parole in evidenza su fondo scuro), crema `#FBF1E3`, bianco `#FFFFFF`; aggiornati sfondi, bordi, ombre, gradiente della home (carbone → terracotta scuro), `theme-color` `#B14E24` e `background_color` `#FBF1E3` del manifest; anche gli avatar a iniziali usano tinte calde (terracotta, pesca, crema, carbone). Contrasto verificato almeno 4,5:1.
- **Service Worker** portato a `circola-v15` (109 risorse) per distribuire subito il nuovo logo, i colori e l'emoji.


## 15. Icone con URL versionato per il nuovo favicon (17/12/2026)

Dopo il cambio di logo, nella scheda del browser restava il vecchio favicon verde: il browser e la PWA avevano in cache l'icona sotto lo stesso indirizzo. Ho quindi aggiunto `?v=16` ai collegamenti delle icone in `index.html` e nel manifest (`icon.svg?v=16`, `favicon-32.png?v=16`, `apple-touch-icon.png?v=16`, `icon-192.png?v=16`, `icon-512.png?v=16`, `icon-maskable-512.png?v=16`), costringendo browser e telefono a scaricare il logo terracotta. Service Worker portato a `circola-v16` (109 risorse) con gli stessi URL versionati in precache. Se l'app era già stata installata sulla schermata Home, rimuoverla e aggiungerla di nuovo per aggiornare anche l'icona del sistema.


## 15. Foto profilo personalizzabile (17/12/2026)

Dal Profilo ora si può caricare una propria **foto profilo**.

- **Come si usa**: nella card del Profilo l'avatar ha un pulsante con l'icona della fotocamera e sotto la presentazione c'è il pulsante «Cambia foto». Si apre la finestra «Foto profilo»: si sceglie un'immagine dallo smartphone o dal computer (JPG, PNG o WebP, massimo 12 MB), si vede l'anteprima e si tocca «Salva foto»; con «Rimuovi foto» si torna all'avatar con le iniziali (o alla foto predefinita del catalogo).
- **Elaborazione e salvataggio**: l'immagine viene ritagliata al centro in un quadrato e ridotta a 400×400 px JPEG prima di essere salvata nel nuovo campo `foto_profilo` della tabella `utenti` su Supabase (aggiunto con `alter table` senza toccare i 24 utenti esistenti; aggiornati `supabase/schema.sql` e `CIRCOLA_SCHEMA` in `data.js`). La foto compare subito nell'intestazione, nel Profilo, nel profilo venditore, nelle offerte e nelle recensioni; la funzione `avatarHtml` usa la foto personalizzata se presente, altrimenti le foto Unsplash U01–U07 o le iniziali con tinte calde.
- **Verifiche**: test con account di prova (caricamento foto, anteprima, salvataggio su Supabase con campo `foto_profilo` valorizzato, persistenza dopo ricarica e login, rimozione con ritorno alle iniziali, modale mobile senza overflow); account di prova rimosso a fine test. Service Worker portato a `circola-v16` (109 risorse).


## 16. Avatar con iniziali centrato nel Profilo (17/12/2026)

Dopo il nuovo pulsante della foto profilo, per gli account senza foto (come U08) le iniziali risultavano spostate in alto e tagliate dal cerchio dell'avatar.

- **Causa**: il contenitore del pulsante avatar e l'anteprima nella finestra «Foto profilo» avevano `line-height: 0`, che veniva ereditato dal testo delle iniziali.
- **Correzione**: ripristinato `line-height: normal` sui contenitori e `line-height: 1` sugli avatar con iniziali; ora le lettere sono centrate sia nel Profilo sia nell'anteprima. Le foto vere restavano già corrette.
- **Verifiche**: controllo con account senza foto su desktop e telefono (Profilo e finestra Foto profilo), nessun overflow, blocco C 9/9, blocco D 12/12; Service Worker portato a `circola-v17` (109 risorse).


## 17. Nuovi articoli dal Desktop e da Vinted (17/12/2026)

Ho aggiunto **12 nuovi articoli** al catalogo (da A28 ad A39), portando il totale da 27 a **39 articoli** con **88 foto** e 39 miniature.

- **Dalla cartella `fotoxsito` del Desktop** (17 fotografie fornite dall'utente): A28 Jeans bootcut vintage (U20), A29 Polo Ralph Lauren Custom Slim Fit (U12), A30 Jeans Diesel Only The Brave (U18), A31 Sneakers nere con zip dorata (U16), A32 Guantoni da boxe Leone 1947 (U17), A33 Orologio da parete a forma di chitarra (U21). Ogni articolo ha 2–3 foto convertite in JPEG (lato lungo max 800 px) più miniatura 480×600.
- **Da Vinted** (usando l'accesso al browser dell'utente, 6 annunci con 2 foto ciascuno): A34 *Uomini, viaggi e ingredienti — cucina napoletana* (U09), A35 *Manuale completo di fotografia* (U19), A36 *Tagliere in teak artigianale con manico* (U21), A37 *Cornici portafoto in legno 38×52* (U14), A38 *Sneakers On Running Cloudsurfer 7* (U10), A39 *Borsa Marc Ellis in vera pelle* (U16). Gli annunci di origine e le foto fornite dall'utente sono annotati in `docs/foto-fonti.md`.
- **Dati e database**: aggiornati `assets/js/data.js` (articoli, foto generate e terza foto per A28–A32), `supabase/seed.sql` e inseriti i nuovi record anche nel progetto Supabase online con un normale inserimento, **senza toccare** i 24 utenti esistenti (inclusi U23 e U24) né gli altri dati. Tutti i 12 articoli sono disponibili: gli articoli disponibili passano da 18 a 30.
- **Service Worker** portato a `circola-v18`: la precache sale da 109 a **150 risorse** (41 nuovi file tra foto e miniature). Aggiornati README, diario e test di riferimento.


## 18. Nuovi schemi E/R con buildER e rimozione dei video (17/12/2026)

Gli schemi E/R di Circola sono stati rifatti con **buildER v7.6.1**, nello stile del diagramma di esempio del progetto (PDF “Musei”), e il repository non contiene più i video.

- **Stile e notazione**: rettangoli per le entità, rettangolo doppio per l'entità debole `Foto`, rombi per le relazioni, marcatori circolari per gli attributi (pieni per le chiavi, vuoti per gli attributi normali), triangolo per la generalizzazione ISA di `MetodoPagamento` verso `Carta` e `PayPal` con vincolo `(t,e)` totale ed esclusivo, cardinalità `(min,max)` accanto a ogni collegamento, linee nere su fondo bianco. Aggiunto `foto_profilo` tra gli attributi di `Utente`.
- **Diagrammi esportati**: `docs/diagramma-er.svg` e `docs/diagramma-er.png` (schema completo: 13 entità, 18 relazioni, 70 attributi, 36 cardinalità) e `docs/diagramma-er-compatto.svg` e `docs/diagramma-er-compatto.png` (sintesi con entità, relazioni, cardinalità, ISA e attributi chiave), esportati da buildER con sfondo bianco. La validazione di buildER non segnala errori né avvisi e un controllo geometrico automatico degli SVG esportati non rileva sovrapposizioni tra etichette, cerchi, linee e forme. Poiché buildER mostra il vincolo ISA con la sola etichetta `(t,e)` e l'identificatore esterno di `Foto` con pallini neri, sono stati aggiunti in post-produzione (fuori dalle aree del modello) una legenda in alto a destra e due richiami esplicativi accanto a `Foto` e all'ISA; i PNG sono stati rirenderizzati dall'SVG annotato con lo stesso font Inter.
- **Pulizia del repository**: rimossi i vecchi schemi E/R e i tre ingrandimenti `docs/dettaglio-*.png`, rimossa la cartella `video/` (`Tutorial_Circola.mp4` e `script.md`) e aggiornati README e diario (rimosse la sezione video e i relativi collegamenti). Il Service Worker resta `circola-v18` con 150 risorse: diagrammi e video non erano in precache. Nessuna modifica ai dati su Supabase (24 utenti, 39 articoli, 88 foto).


## 19. Schema E/R unico e semplificato (17/12/2026)

Su richiesta sono stati rivisti gli schemi E/R: ora il repository contiene **un solo diagramma E/R** (`docs/diagramma-er.svg` e `.png`), realizzato con **buildER v7.6.1** nello stile dello schema di esempio del PDF “Musei” e senza gli argomenti non svolti in classe (entità deboli e generalizzazioni).

- **Modello semplificato**: `Foto` è un'entità normale con chiave `id_foto` (la relazione `possiede` con `Articolo` resta 1,N / 1,1); `Carta` e `PayPal` non sono più sottotipi di `MetodoPagamento`, ma i loro dati confluiscono nell'unica entità `MetodoPagamento` (attributo `tipo` più `circuito`, `ultime4`, `scadenza_mese`, `scadenza_anno`, `email_paypal`). Rimossi triangolo ISA, vincolo `(t,e)` e pallini dell'identificatore esterno; restano 11 entità, 18 relazioni, 3 relazioni N:M e 72 attributi con cardinalità `(min,max)`.
- **File e verifiche**: `docs/diagramma-er.svg` e `docs/diagramma-er.png` sostituiscono i precedenti (inclusa la versione compatta, rimossa insieme ai suoi due file); niente legenda o annotazioni, solo il diagramma esportato da buildER con sfondo bianco. Validazione buildER: 0 errori, 0 avvisi; controllo geometrico automatico dell'SVG: nessuna sovrapposizione; README aggiornato (11 entità, rimossi i riferimenti a entità debole, generalizzazione e versione compatta). Nessuna modifica ai dati su Supabase (24 utenti, 39 articoli, 88 foto).


## 20. Analisi dei requisiti e modello logico di Circola (17/12/2026)

Su richiesta è stata preparata la documentazione di analisi e modello logico di Circola nello stesso formato del documento di esempio “Accademia Esport” (tre sezioni: Analisi dei Requisiti e Individuazione delle Entità, Associazioni e Cardinalità, Modello Logico Relazionale).

- **Contenuti**: 11 entità con descrizione e attributi (chiavi primarie indicate), 18 associazioni con cardinalità e attributi di relazione (`data_aggiunta` per PREFERISCE; `id_offerta`, `importo`, `data_ora`, `stato` per OFFRE) e modello logico con 14 tabelle (11 entità + 3 associazioni N:M `TAGLIE_PREFERITE`, `PREFERISCE`, `OFFRE`), coerente con il diagramma E/R semplificato.
- **File**: `docs/Ottaviani_G - Circola - Progettazione Concettuale e Logica.pdf` (5 pagine A4 in stile documento di esempio, chiavi primarie sottolineate) e versione testuale `docs/analisi-e-modello-logico.md`; aggiornati README (tabella iniziale, sezione E/R, struttura del repository e sezione Documento e diario) e diario. Nessuna modifica ai dati Supabase (24 utenti, 39 articoli, 88 foto).

---

*Circola 🧡 — Mercatino dell'usato · Diario di bordo · Classe 5G · a.s. 2026/2027*
