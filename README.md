# Circola 🧡 — Mercatino dell'usato

**Progetto individuale di informatica · Classe 5G · Tema D «Vendita dell'usato»**
Autore: **Giulio Ottaviani** · Anno scolastico 2026/2027 · Docente: Prof. Buccino

Circola è una **web app progressiva (PWA) installabile** per vendere, cercare e comprare oggetti di seconda mano. Il progetto parte dalla progettazione di una base di dati completa (diagramma Entità-Relazione con 11 entità, 18 relazioni e 3 relazioni N:M) e arriva a un'applicazione funzionante, pubblicata online e utilizzabile anche offline.

| | |
|---|---|
| **App online (GitHub Pages)** | https://haizz3241.github.io/circola/ |
| **Repository GitHub** | https://github.com/Haizz3241/circola |
| **Documento PDF** | [`docs/Documento_Circola.pdf`](docs/Documento_Circola.pdf) |
| **Analisi e modello logico** | [`docs/Ottaviani_G - Circola - Progettazione Concettuale e Logica.pdf`](<docs/Ottaviani_G - Circola - Progettazione Concettuale e Logica.pdf>) · [`docs/analisi-e-modello-logico.md`](docs/analisi-e-modello-logico.md) |
| **Diagramma E/R** | [`docs/diagramma-er.svg`](docs/diagramma-er.svg) · [`docs/diagramma-er.png`](docs/diagramma-er.png) |
| **Schema relazionale (16 tabelle)** | [`docs/schema-relazionale.svg`](docs/schema-relazionale.svg) · [`docs/schema-relazionale.png`](docs/schema-relazionale.png) |
| **Diario di bordo** | [`docs/diario-di-bordo.md`](docs/diario-di-bordo.md) |

![Schermata di Esplora](docs/screenshots/01-esplora.jpg)

---

## Indice

- [Il tema e l'idea](#il-tema-e-lidea)
- [Funzionalità](#funzionalità)
- [Database e diagramma E/R](#database-e-diagramma-er)
- [L'applicazione PWA](#lapplicazione-pwa)
- [Come si usa (accesso e registrazione)](#come-si-usa-accesso-e-registrazione)
- [Struttura del repository](#struttura-del-repository)
- [Eseguire il progetto in locale](#eseguire-il-progetto-in-locale)
- [Test e verifiche](#test-e-verifiche)
- [Documento e diario](#documento-e-diario)
- [Crediti, licenze e note](#crediti-licenze-e-note)

---

## Il tema e l'idea

Ogni anno molti oggetti ancora in buone condizioni restano inutilizzati: capi di abbigliamento, scarpe, borse, libri, complementi d'arredo. **Circola** dà loro una seconda vita: chi non li usa più li pubblica con foto, descrizione, categoria e taglia; chi li cerca li esplora, li salva tra i preferiti, fa un'offerta o compra subito, scegliendo indirizzo e metodo di pagamento. Il venditore gestisce le offerte ricevute, spedisce gli ordini e riceve recensioni.

Il nome **Circola** viene dal verbo «circolare»: richiama l'economia circolare, cioè oggetti che tornano in circolo. È corto e italiano, e il sottotitolo *«Mercatino dell'usato»* spiega subito il servizio. L'identità visiva riprende il nuovo logo terracotta e carbone (freccia circolare con gruccia, etichetta riciclo e cuore 🧡): sfondo **crema** (`#FBF1E3`), superfici **bianche** (`#FFFFFF`), testo **carbone** (`#24211D`), **carbone** (`#24211D`) come colore principale, **terracotta** (`#B14E24`) per pulsanti e badge in evidenza e **pesca** (`#F2C4A0`) per i dettagli su fondo scuro; titoli in **Fraunces**, testi, pulsanti e prezzi in **Inter**, angoli e ombre coerenti, transizioni leggere che rispettano `prefers-reduced-motion`, contrasto del testo almeno 4,5:1 e focus da tastiera sempre visibile. Le schede prodotto si ispirano a Vinted: foto quadrate 1:1 con angoli da 8 px e ritaglio centrale, 5 colonne in home e 4 nella ricerca, pillola bianca del cuore con conteggio, titolo su due righe, taglia · condizioni, prezzo in grassetto e totale con spedizione. Le foto degli articoli sono reali: 33 annunci Vinted e 17 fotografie fornite dall'utente per A28–A33, tutte elencate in [`docs/foto-fonti.md`](docs/foto-fonti.md) (uso didattico); gli avatar U01–U07 sono foto Unsplash, mentre gli altri utenti hanno avatar a iniziali. Il banner della home è carbone e terracotta con le foto, le categorie sono cerchi con foto, l'header mette la ricerca (unica, visibile a ogni larghezza) in evidenza con le voci di navigazione su una seconda riga, e il profilo ha una fascia colorata con l'avatar sovrapposto. Nel Profilo la sezione **Backup e ripristino** permette di esportare e importare un backup JSON o ripristinare i dati demo; ogni scheda prodotto ha il pulsante (i) per vedere articolo, spedizione e totale.

**Obiettivi della traccia e come sono stati raggiunti**

| Obiettivo | Risultato |
|---|---|
| Tema D «Vendita dell'usato» | Mercatino online di seconda mano, in italiano |
| Database documentato con diagramma E/R | 11 entità, 18 relazioni, 3 relazioni N:M; diagramma E/R in buildER e schema relazionale |
| Dati organizzati secondo l'E/R | 16 tabelle nel database **Supabase** (PostgreSQL), lette e scritte dall'API `DB` in `db.js` e sincronizzate con una copia locale per l'offline; la pagina Database interna all'app è stata rimossa |
| PWA installabile con almeno 3 pagine | **12 viste**: 10 dell'app (Esplora, Cerca, Dettaglio articolo, Vendi, Preferiti, Offerte, Ordini, Dettaglio ordine, Profilo, Profilo venditore) più **Accedi** e **Crea account**, con manifest e Service Worker per l'uso offline |
| Repository pubblico, README, app online | Repository GitHub + GitHub Pages |
| Documento PDF | [`docs/Documento_Circola.pdf`](docs/Documento_Circola.pdf) |

## Funzionalità

- **Accesso e registrazione** — senza sessione l'app mostra la schermata **Accedi / Crea account** e nasconde la navigazione. Si entra con email o username e password; in fase di registrazione vengono controllati nome, cognome, username, città, password (almeno 8 caratteri con lettera e numero, ripetuta) ed **email** (deve contenere la `@` e un dominio con estensione valida, ad esempio `.com`, `.it`, `.net`), con messaggi di errore specifici campo per campo. Le password non sono mai salvate in chiaro: si memorizza un hash **SHA-256 con sale** diverso per ogni utente. **Non esistono account predefiniti né dimostrativi**: l'account si crea solo con la registrazione e viene salvato nella collezione `utenti` del database dell'app (`localStorage`, chiave `circola_db_v1`); gli utenti U01–U07 del catalogo iniziale non hanno una password di accesso.
- **Esplora** — homepage con ricerca nell'header (unica barra, visibile a ogni larghezza), cinque categorie con foto reali, articoli disponibili con schede in stile Vinted (foto quadrate 1:1, pillola del cuore con conteggio, titolo su due righe, taglia · condizioni, prezzo e totale con spedizione, 5 colonne; prime 8 immagini della ricerca caricate subito, le altre in lazy), sezione «Scelte per le tue taglie» e ultimi arrivi (12 articoli in griglia).
- **Cerca** — ricerca testuale su titolo, descrizione, marca e colore, combinata con i filtri; filtri attivi riepilogati in chip rimovibili.
- **Dettaglio articolo** — galleria fotografica con più immagini e miniature, descrizione, condizioni, taglia, categoria, scheda del venditore, articoli simili e azioni: *Preferiti*, *Fai un'offerta*, *Compra ora*, *Contatta*.
- **Vendi** — pubblicazione di un nuovo articolo con titolo, descrizione, prezzo, condizione, marca, colore, categoria, taglia e fino a 5 foto caricate dal dispositivo (ridimensionate nel browser e salvate come data URL JPEG).
- **Preferiti** — articoli salvati dall'utente con data di aggiunta e rimozione rapida.
- **Offerte** — offerta su un articolo; il venditore può accettarla o rifiutarla, l'acquirente può ritirarla. L'accettazione genera l'ordine e la spedizione.
- **Ordini e pagamenti** — checkout con indirizzo e metodo di pagamento (carta o PayPal), spedizione calcolata dal subtotale, ordini come acquirente e come venditore, avanzamento di stato *in preparazione → spedito → consegnato*, dettaglio con pagamento, spedizione e codice di tracking.
- **Recensioni** — dopo la consegna l'acquirente recensisce l'ordine (1–5 stelle + testo); le recensioni compaiono sul profilo del venditore.
- **Profilo** — dati e statistiche, taglie preferite personalizzabili, recensioni ricevute, **aggiunta di indirizzi di spedizione** (via, civico, CAP di 5 cifre, città, provincia di 2 lettere) e **metodi di pagamento** (carta con controllo del numero tramite algoritmo di Luhn e scadenza, salvando solo le ultime 4 cifre; PayPal con email validata con @ e dominio), uscita dall'account (*Esci*) e ripristino dei dati iniziali. Un account appena creato parte senza indirizzi né metodi: il checkout lo invita ad aggiungerli dal Profilo. Dal **Profilo** si possono anche **modificare nome, cognome, città, presentazione e foto profilo** (caricata dal dispositivo, ritagliata in un quadrato 400×400 e salvata su Supabase, con possibilità di rimuoverla) e **cambiare la password** (chiedendo quella attuale).

**Regole applicative principali**

- Un articolo è disponibile se e solo se `id_ordine` è `NULL`.
- Stati dell'ordine: `in preparazione`, `spedito`, `consegnato`. Il venditore può spedire un ordine in preparazione; l'acquirente può confermare la consegna di un ordine spedito e poi recensirlo.
- Stati dell'offerta: `in attesa`, `accettata`, `rifiutata`, `ritirata`.
- Costo di spedizione in base al subtotale: **4,90 €** sotto 20 €, **5,90 €** da 20 €, **6,90 €** da 50 €, **14,90 €** da 100 € in su.

## Database e diagramma E/R

Il diagramma E/R è in **notazione Chen**, realizzato con **buildER v7.6.1** nello stesso stile dello schema di esempio del progetto (PDF “Musei”): rettangoli per le entità, rombi per le relazioni, marcatori circolari per gli attributi (pieni per le chiavi, vuoti per gli attributi normali), cardinalità `(min,max)` accanto a ogni collegamento, linee nere su fondo bianco. Il modello usa solo entità, relazioni e attributi: non ci sono entità deboli né generalizzazioni. La validazione di buildER non segnala errori né avvisi. L'analisi dei requisiti, le associazioni con cardinalità e il modello logico relazionale sono nel documento [`docs/Ottaviani_G - Circola - Progettazione Concettuale e Logica.pdf`](<docs/Ottaviani_G - Circola - Progettazione Concettuale e Logica.pdf>) (versione testuale in [`docs/analisi-e-modello-logico.md`](docs/analisi-e-modello-logico.md)).

![Diagramma E/R](docs/diagramma-er.png)

**Sintesi del modello**

- **11 entità**: Utente, Categoria, Taglia, Articolo, Foto, Ordine, Indirizzo, Spedizione, Pagamento, MetodoPagamento, Recensione.
- **18 relazioni**: pubblica, preferisce, offre, taglie preferite, classificato, ha taglia, possiede, contiene, acquista, vende, registra, spedito a, riguarda, salda, utilizza, dispone di, scrive, valuta.
- **3 relazioni N:M**: `preferisce` (Utente–Articolo, con `data_aggiunta`), `offre` (Utente–Articolo, con `id_offerta`, `importo`, `data_ora`, `stato`), `taglie preferite` (Utente–Taglia).
- **Foto**: entità normale con chiave `id_foto`, collegata ad `Articolo` dalla relazione `possiede` (un articolo ha da 1 a N foto, ogni foto appartiene a un solo articolo).
- **MetodoPagamento**: unica entità per i metodi di pagamento, con gli attributi comuni (`id_metodo`, `intestatario`, `predefinito`), l'attributo `tipo` (Carta o PayPal) e gli attributi specifici `circuito`, `ultime4`, `scadenza_mese`, `scadenza_anno`, `email_paypal`.

**Schema relazionale — 16 tabelle**

| Tabella | Tipo | Chiave primaria | Chiavi esterne / note |
|---|---|---|---|
| `utenti` | Entità | `id_utente` | username, email, password_hash, nome, cognome, citta, data_iscrizione, bio |
| `categorie` | Entità | `id_categoria` | nome, descrizione, icona |
| `taglie` | Entità | `id_taglia` | etichetta, sistema, ordine |
| `articoli` | Entità | `id_articolo` | `id_venditore` → utenti, `id_categoria` → categorie, `id_taglia` → taglie, `id_ordine` → ordini (nullable) |
| `foto` | Entità | `id_articolo`, `numero` | `id_articolo` → articoli; `numero` identifica la foto all'interno dell'articolo |
| `ordini` | Entità | `id_ordine` | `id_acquirente` → utenti, `id_venditore` → utenti, `id_indirizzo` → indirizzi |
| `indirizzi` | Entità | `id_indirizzo` | `id_utente` → utenti |
| `spedizioni` | Entità | `id_spedizione` | `id_ordine` → ordini (1:1) |
| `pagamenti` | Entità | `id_pagamento` | `id_ordine` → ordini (1:1), `id_metodo` → metodi_pagamento |
| `metodi_pagamento` | Entità | `id_metodo` | `id_utente` → utenti; dati comuni a carte e PayPal |
| `carte` | Dettaglio | `id_metodo` (PK, FK) | → metodi_pagamento; dati della carta |
| `paypal` | Dettaglio | `id_metodo` (PK, FK) | → metodi_pagamento; email PayPal |
| `recensioni` | Entità | `id_recensione` | `id_autore` → utenti, `id_ordine` → ordini (1:1) |
| `preferiti` | N:M | `id_utente`, `id_articolo` | entrambe FK; attributo `data_aggiunta` |
| `offerte` | N:M | `id_offerta` | `id_utente` → utenti, `id_articolo` → articoli; `importo`, `data_ora`, `stato` |
| `taglie_preferite` | N:M | `id_utente`, `id_taglia` | entrambe FK |

Lo schema completo con tutte le colonne, le chiavi e le note è in [`docs/schema-relazionale.svg`](docs/schema-relazionale.svg) (e `.png`). Il passaggio da E/R a schema relazionale è descritto nel capitolo 6 del documento PDF.

Nel diagramma E/R, che usa i soli costrutti di base (entità, relazioni e attributi), `Foto` ha chiave `id_foto` e `MetodoPagamento` riunisce carta e PayPal; nel database le tabelle `foto` (chiave `id_articolo`, `numero`), `carte` e `paypal` mantengono la struttura normalizzata descritta nella tabella.

**Dati iniziali e database Supabase.** Il progetto Supabase `circola` (regione `eu-central-1`, URL `https://inphzvylaklfpsvyxyfr.supabase.co`) contiene le **16 tabelle** dello schema relazionale, create con [`supabase/schema.sql`](supabase/schema.sql) e popolate con [`supabase/seed.sql`](supabase/seed.sql): 5 categorie, 14 taglie, 39 articoli (30 disponibili), 88 foto, 49 preferiti, 34 taglie preferite, 8 offerte, 8 ordini, 8 indirizzi, 8 metodi di pagamento (4 carte e 4 PayPal), 8 pagamenti, 8 spedizioni, 6 recensioni e **22 utenti** (U01–U07 con foto reale, U08 `fedem` account registrato reale, U09–U22 altri utenti del catalogo con avatar a iniziali, senza foto). Le foto caricate con «Vendi» sono data URL salvate nella tabella `foto`. Nel file locale `assets/js/data.js` il catalogo di partenza ha 21 utenti (U01–U07 e U09–U22): il primo account registrato su un database pulito prende U08, mentre nel progetto online U08 è già occupato e i nuovi account proseguono da U23. La sicurezza è volutamente semplice per un progetto didattico: chiave `anon` pubblica e policy RLS permissive (non usare con dati sensibili).

## Database condiviso su Supabase

Il database dell'applicazione è ospitato su **[Supabase](https://supabase.com/)** (PostgreSQL), nel progetto `circola`:

- **Progetto**: `inphzvylaklfpsvyxyfr` — URL API `https://inphzvylaklfpsvyxyfr.supabase.co` (regione `eu-central-1`, Francoforte).
- **Tabelle**: le 16 tabelle dello schema relazionale (`utenti`, `categorie`, `taglie`, `articoli`, `foto`, `preferiti`, `taglie_preferite`, `offerte`, `ordini`, `indirizzi`, `metodi_pagamento`, `carte`, `paypal`, `pagamenti`, `spedizioni`, `recensioni`) con chiavi primarie, vincoli di integrità referenziale e policy RLS per l'accesso con chiave `anon`. Lo schema è in [`supabase/schema.sql`](supabase/schema.sql), i dati in [`supabase/seed.sql`](supabase/seed.sql).
- **Come parla l'app**: `assets/js/db.js` usa l'API REST di Supabase (nessuna libreria esterna, solo `fetch`); all'avvio scarica le tabelle, poi sincronizza solo le differenze a ogni modifica. Se il dispositivo è offline usa la copia locale in `localStorage` e riprova la sincronizzazione al ritorno della connessione.
- **Utenti**: 22 nel database online — U01–U07 con foto reale, U08 account registrato, U09–U22 utenti del catalogo con avatar a iniziali (nessuna foto con la faccia). Gli articoli disponibili di alcuni di loro sono stati riassegnati (A01, A05, A06, A08, A09, A10, A11, A14, A15, A23, A24) così che i nuovi venditori compaiano nel catalogo.
- **Nota**: le policy RLS sono permissive per semplicità didattica; in un progetto reale andrebbero usate Supabase Auth e policy per utente.

## L'applicazione PWA

- **Tecnologie**: HTML5, CSS3 e JavaScript vanilla, senza framework né passaggi di build.
- **Architettura**: `index.html` (shell, sprite delle icone SVG, modali, toast), `app.js` (router hash, viste, form, eventi, PWA), `db.js` (API `window.DB` sincrona in memoria, autenticazione, validazioni e sincronizzazioneSupabase via REST), `data.js` (catalogo di partenza usato come fallback offline) e `supabase/` (`schema.sql`, `seed.sql`).
- **Persistenza**: i dati vivono su **Supabase** (tabelle PostgreSQL esposte via API REST con chiave `anon`); all'avvio `db.js` scarica le 16 tabelle, le tiene in memoria e salva una copia in `localStorage` (`circola_db_v1`) per l'uso offline. Ogni modifica aggiorna subito la copia locale e invia a Supabase solo le differenze (upsert e cancellazioni in ordine di dipendenza); se la rete manca, le modifiche restano in coda e vengono sincronizzate al ritorno online. La sessione resta locale (`circola_sessione_v1`).
- **PWA**: `manifest.webmanifest` con nome, colori (`theme_color` `#B14E24`, `background_color` `#FBF1E3`), icone 192/512/maskable, `display: standalone`, scorciatoie e `start_url` relativo; Service Worker (`sw.js`, cache `circola-v18`) che alla prima visita mette in cache **150 risorse** (pagina, stili, script, font, icone, foto degli articoli e avatar) e serve l'app anche offline. Le risorse vengono precaricate con `?v=18` per ignorare la cache HTTP del browser e, quando un nuovo Service Worker prende il controllo, la pagina si ricarica una volta per mostrare subito la versione aggiornata.
- **Compatibilità GitHub Pages**: tutti i percorsi sono relativi, il routing usa l'hash (`#/pagina`), è presente il file `.nojekyll`.
- **Responsive e accessibilità**: navigazione superiore su desktop (Esplora, Cerca, Vendi, Preferiti, Offerte, Ordini + chip utente) e inferiore su mobile (Esplora, Cerca, Vendi, Attività, Profilo); skip-link, `aria-label`, focus visibile, modali chiudibili con Escape.
- **Installazione**: il pulsante **Installa** nell'header è sempre disponibile su telefono e computer: su Chrome/Edge apre il prompt del browser (o l'icona di installazione nella barra dell'indirizzo), mentre su iPhone/iPad, Firefox e Safari mostra le istruzioni (Condividi → *Aggiungi a Home*, menu → *Installa app*); quando l'app è già installata il pulsante si nasconde.

### Schermate

Le schermate finali (15 desktop + 10 mobile) sono in [`docs/screenshots/`](docs/screenshots):

| Desktop | Mobile |
|---|---|
| `00-accedi.jpg` — Accesso | `m-00-accedi.jpg` |
| `00b-registrati.jpg` — Crea account | `m-00b-registrati.jpg` |
| `01-esplora.jpg` — Esplora | `m-01-esplora.jpg` |
| `02-cerca.jpg` — Cerca | `m-02-cerca.jpg` |
| `03-dettaglio.jpg` — Dettaglio articolo | `m-03-dettaglio.jpg` |
| `04-vendi.jpg` — Vendi | `m-06-vendi.jpg` |
| `05-offerte.jpg` — Offerte | `m-04-offerte.jpg` |
| `06-ordini.jpg` — Ordini | `m-05-ordine.jpg` |
| `07-ordine-dettaglio.jpg` — Dettaglio ordine | `m-08-modale-offerta.jpg` |
| `08-profilo.jpg` — Profilo | `m-07-database.jpg` |
| `09-database.jpg` — Database: Articolo | |
| `10-database-foto.jpg` — Database: Foto | |
| `11-modale-offerta.jpg` — Modale offerta | |
| `12-venditore.jpg` — Profilo venditore | |
| `13-modale-checkout.jpg` — Modale checkout | |

## Come si usa (accesso e registrazione)

Circola usa **Supabase** come database condiviso: account (con password salvata come hash SHA-256 con sale), annunci, offerte, ordini e preferiti sono nel progetto Supabase e ogni dispositivo ne scarica una copia locale per l'offline. **Per usare Circola bisogna accedere o creare un account**: senza sessione si vede solo la schermata *Accedi*, con la scheda *Crea account* per registrarsi. **Non ci sono account predefiniti né dimostrativi**: l'unico modo per entrare è registrarsi e poi accedere con le proprie credenziali. Uscire dall'account si fa dal **Profilo → Esci dall'account**.

**Registrazione** — scheda *Crea account*: nome, cognome, username (3–20 caratteri tra lettere minuscole, numeri, punto e underscore), email (con `@` e dominio, es. `.com` o `.it`), città, password (almeno 8 caratteri con una lettera e un numero) e conferma. I controlli sono mostrati campo per campo e aggiornati mentre si digita. Al termine l'account viene salvato nella collezione `utenti` del database (il primo account creato è U08), si entra subito e dal **Profilo** si possono aggiungere un indirizzo di spedizione e un metodo di pagamento (carta o PayPal) per poter comprare.

**Accesso** — con email o username e password. La sessione resta attiva anche chiudendo e riaprendo l'app; per cambiare utente si esce dal Profilo e si accede con un altro account registrato.

> Gli utenti del catalogo (U01–U07 con foto reale e U09–U22 con avatar a iniziali) sono i venditori/acquirenti di partenza: hanno un profilo pubblico ma **non hanno una password di accesso** (`password_hash = "!disabilitato"`) e non possono essere usati per entrare. L'account U08 `fedem` è un account registrato reale. Nelle schermate le viste interne usano una sessione di prova su un utente del catalogo; l'accesso vero passa sempre da registrazione e login.

**Percorso suggerito**

1. Apri l'app: si parte da **Accedi**. Crea un nuovo account compilando il modulo di registrazione (prova anche le validazioni di email e password) e poi accedi con le tue credenziali.
2. In **Esplora**, usa la ricerca nell'header, filtra per categoria o taglia e apri un articolo disponibile (ad esempio *Giacca in pelle nera*).
3. Aggiungi l'articolo ai **Preferiti** o invia un'**offerta** dal pulsante *Fai un'offerta*; per comprare, aggiungi prima indirizzo e metodo di pagamento dal **Profilo**.
4. Per usare l'app come venditore, registra un secondo account: dal **Profilo → Esci dall'account** accedi con l'altro account, pubblica un annuncio con **Vendi** oppure fai un'offerta o compra l'articolo dell'altro utente.
5. In **Offerte → Ricevute** accetta l'offerta (vengono creati ordine e spedizione); in **Ordini** apri l'ordine: come venditore premi *Spedisci ordine*, come acquirente *Conferma consegna* e poi lascia una **recensione**.
6. Apri un articolo di un nuovo venditore (ad esempio *Sneakers pastello vintage* di Martina Esposito) per vedere il profilo pubblico con avatar a iniziali.
7. Dal **Profilo → Backup e ripristino** puoi esportare un backup JSON (senza la sessione), importarne uno (con validazione e conferma) o usare **Ripristina dati demo** (gli account creati vengono eliminati, la sessione viene chiusa e si torna alla schermata di accesso).

> I dati sono condivisi su Supabase; sul dispositivo resta una copia locale (`localStorage`) per l'offline e la sessione. Le foto caricate con «Vendi» sono ridimensionate nel browser e salvate come data URL JPEG.

## Struttura del repository

```text
circola/
├── index.html                  shell dell'app, sprite icone SVG, modali e toast
├── manifest.webmanifest        manifest PWA (nome, icone, colori, scorciatoie)
├── sw.js                       Service Worker (precache di 150 risorse, offline)
├── .nojekyll                   evita l'elaborazione Jekyll su GitHub Pages
├── README.md                   questo file
├── assets/
│   ├── css/styles.css          design system, tema terracotta e carbone (terracotta/carbone/crema, Fraunces e Inter) e responsive
│   ├── js/data.js              catalogo di partenza (fallback offline) + CIRCOLA_SCHEMA
│   ├── js/db.js                API window.DB: autenticazione, validazioni, query e sincronizzazione Supabase
│   ├── js/app.js               router hash, viste (incluse Accedi e Crea account), form, modali, PWA
│   ├── fonts/                  Inter e Fraunces (licenza SIL OFL)
│   ├── icons/                  logo (gruccia e freccia circolare), icone PWA 192/512/maskable, apple-touch, favicon
│   └── img/
│       ├── prodotti/           127 immagini: 39 articoli con foto, varianti e miniature
│       └── avatar/             7 foto reali (U01…U07); gli altri utenti usano avatar a iniziali
├── supabase/
│   ├── schema.sql             16 tabelle, vincoli e policy RLS del progetto Supabase
│   └── seed.sql               dati iniziali (22 utenti, 39 articoli, …)
└── docs/
    ├── Documento_Circola.pdf     documento di progetto (25 pagine)
    ├── Ottaviani_G - Circola - Progettazione Concettuale e Logica.pdf  analisi dei requisiti, associazioni e modello logico (5 pagine)
    ├── analisi-e-modello-logico.md     versione testuale di analisi e modello logico
    ├── diagramma-er.svg/.png           diagramma E/R (notazione Chen, buildER)
    ├── schema-relazionale.svg/.png     schema logico delle 16 tabelle
    ├── screenshots/                    schermate desktop e mobile
    ├── diario-di-bordo.md              tappe e log settimanali
    └── ...
```

## Eseguire il progetto in locale

Il progetto non richiede installazione di dipendenze né build. Poiché usa un Service Worker e `fetch`/cache, va servito da un **server statico** (non aprire `index.html` con `file://`).

Con Node.js:

```bash
npx serve .
```

Oppure con Python 3:

```bash
python -m http.server 8080
```

Poi apri `http://localhost:3000` (o `http://localhost:8080`, secondo il server scelto). In alternativa si può usare l'estensione *Live Server* di VS Code. Su GitHub Pages non serve alcuna configurazione: il sito è statico e pubblicato dalla root del branch `main`.

## Test e verifiche

Durante lo sviluppo l'applicazione è stata verificata con test automatici in Chrome headless (Puppeteer) e con controlli statici:

| Verifica | Esito | Cosa controlla |
|---|---|---|
| Test accesso e registrazione | **77 superati, 0 falliti** | Gate senza sessione, assenza di account demo (nessun pulsante di accesso rapido; utenti del catalogo non abilitati all'accesso), login con email/username e password, errori su credenziali e formato, validazione email/password, nuovo account, reset dati e dati condivisi |
| Test end-to-end | **105 superati, 0 falliti** | Router e viste, schede prodotto in stile Vinted, ricerca dall'header, filtri e ricerca, preferiti, offerte (invio, accetta, rifiuta, ritirata), checkout, spedizione e consegna, recensione, pubblicazione articolo con foto, nuova rotta Database reindirizzata a Esplora, ripristino dati, PWA offline |
| Test mobile | **14 superati, 0 falliti** | Navigazione inferiore, filtri, modali e azioni principali su viewport da smartphone (390×844) |
| Test Supabase | **17 superati, 0 falliti** | 16 tabelle popolate nel progetto Supabase, caricamento dati dalla nuvola, avatar misti, registrazione e login tra browser diversi, pubblicazione, offerta, accettazione ordine e riapertura offline dalla cache locale |
| Layout e overflow | **0 overflow** | Nessuno scorrimento orizzontale su tutte le rotte per 5 larghezze (360, 640, 900, 1120, 1440 px) |
| Coerenza classi CSS | **OK** | Le classi usate da `app.js` esistono in `styles.css` |
| Sintassi JavaScript | **OK** | `node --check` su `data.js`, `db.js`, `app.js`, `sw.js` |
| Dati e integrità | **OK** | Conteggi delle 16 collezioni, ordini con 1 o 2 articoli, disponibilità coerente con `id_ordine`, riferimenti FK validi, foto per tutti gli articoli, password degli account registrati solo come hash `sha256$sale$…`, utenti del catalogo senza password (`!disabilitato`) |
| PWA | **OK** | Manifest valido, Service Worker registrato, 150 risorse in precache, navigazione offline con fallback su `index.html`, percorsi relativi |

> **Verifiche dei blocchi A–D**: 37 controlli per Vendi dopo l'accesso, popover spese e backup/ripristino; 9 per miniature 1:1, foto e fonti; 12 per palette, font, contrasto ≥ 4,5:1, focus e `prefers-reduced-motion`. Layout e offline verificati a 360, 640, 900, 1120 e 1440 px.

I test automatici (Puppeteer/Chrome headless) sono stati eseguiti in locale durante lo sviluppo; gli script e i relativi esiti sono riassunti nel capitolo 9 del documento PDF.

## Documento e diario

- **Documento PDF** — [`docs/Documento_Circola.pdf`](docs/Documento_Circola.pdf): documento A4 (pagine landscape per i diagrammi) con copertina, scheda del progetto, indice, tema, requisiti, diagramma E/R, glossario di entità e attributi, tabella delle 18 relazioni con cardinalità e traduzione logica, schema relazionale, architettura dell'app, accesso e registrazione, schermate desktop e mobile, test, conclusioni, diario di bordo e crediti.
- **Analisi e modello logico** — [`docs/Ottaviani_G - Circola - Progettazione Concettuale e Logica.pdf`](<docs/Ottaviani_G - Circola - Progettazione Concettuale e Logica.pdf>): analisi dei requisiti (11 entità con attributi), 18 associazioni con cardinalità e modello logico relazionale (14 tabelle); versione testuale in [`docs/analisi-e-modello-logico.md`](docs/analisi-e-modello-logico.md).
- **Diario di bordo** — [`docs/diario-di-bordo.md`](docs/diario-di-bordo.md): tappe della traccia, log settimanali, difficoltà e conclusioni.

## Crediti, licenze e note

- **Foto**: le foto degli articoli, delle copertine e della schermata di accesso sono reali: 39 articoli con 88 foto + 39 miniature provengono da 33 annunci **Vinted** (A01–A27 e A34–A39) e da 17 fotografie fornite dall'utente per A28–A33, usati solo a scopo didattico; gli avatar U01–U07 sono foto [Unsplash](https://unsplash.com) (licenza Unsplash). Ogni annuncio di origine e ogni file sono annotati in [`docs/foto-fonti.md`](docs/foto-fonti.md). I file sono JPEG in locale con lato lungo massimo 800 px e qualità circa 80.
- **Caratteri**: **Fraunces** per i titoli e **Inter** per testi, pulsanti e prezzi, distribuiti con [SIL Open Font License](https://openfontlicense.org/) e inclusi in locale in `assets/fonts/` (WOFF2, `font-display: swap`, fallback di sistema, nessuna CDN); entrambi sono nella cache del Service Worker.
- **Icone**: sprite SVG e logo realizzati a mano per il progetto.
- **Sviluppo**: il progetto è stato realizzato con l'assistenza di strumenti di intelligenza artificiale, con verifica e revisione di codice, diagrammi, test e contenuti. Il presente README è stato aggiornato il 17/12/2026.

---

*Circola 🧡 — Mercatino dell'usato · Progetto individuale di informatica · Classe 5G · a.s. 2026/2027*
