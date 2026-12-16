# Circola — Tutorial · Copione e note di realizzazione

**Video:** `video/Tutorial_Circola.mp4`
**Durata:** 4 minuti e 39 secondi (279 s) · **Formato:** 1920×1080, 25 fps, H.264 + AAC stereo 48 kHz
**Tema:** D — Vendita dell'usato · Progetto individuale di informatica · Classe 5G · a.s. 2026/2027
**Autore:** Giulio Ottaviani · **Docente:** Prof. Buccino
**Contenuti richiesti:** che cosa fa l'app, come si usa, com'è fatto il diagramma E/R.

> **Nota sulla voce.** La voce narrante è **sintetica**: è stata generata con la sintesi vocale italiana *Microsoft Elsa Desktop* (SAPI) a partire dai testi di questo copione. Diapositive, schermate e diagrammi sono originali del progetto Circola.

---

## 1. Struttura del video

| # | Inizio | Fine | Durata | Sezione | Diapositiva | Contenuto |
|---|---|---|---|---|---|---|
| 1 | 0:00 | 0:20 | 19,5 s | Introduzione | Titolo | Titolo, logo, sintesi del tutorial, autore e docente |
| 2 | 0:20 | 1:06 | 46,2 s | L'app | Che cos'è Circola | PWA, 13 viste, nessun account demo (registrazione e accesso), 16 collezioni, 109 risorse offline |
| 3 | 1:06 | 1:27 | 20,9 s | L'app | Esplora e Cerca | Ricerca dall'header, filtri, ordinamento, ricerca testuale |
| 4 | 1:27 | 1:53 | 25,9 s | L'app | Dettaglio, preferiti e offerte | Galleria, preferiti, offerte, ordine |
| 5 | 1:53 | 2:17 | 24,1 s | L'app | Comprare, spedire, recensire | Checkout, spedizione, tracking, recensione |
| 6 | 2:17 | 2:44 | 27,6 s | L'app | Vendere e gestire il profilo | Pubblicazione con foto, profilo, aggiunta indirizzo/metodo, logout |
| 7 | 2:44 | 3:03 | 19,1 s | L'app | Il database dentro l'app | Le 16 tabelle nella pagina Database |
| 8 | 3:03 | 3:34 | 30,7 s | Diagramma E/R | Entità, relazioni e cardinalità | Notazione Chen, 13 entità, 18 relazioni, 36 cardinalità |
| 9 | 3:34 | 3:58 | 23,7 s | Diagramma E/R | Relazioni N:M ed entità debole | preferisce, offre, taglie preferite; Foto |
| 10 | 3:58 | 4:11 | 13,0 s | Diagramma E/R | La generalizzazione MetodoPagamento | ISA totale ed esclusiva: Carta, PayPal |
| 11 | 4:11 | 4:39 | 28,3 s | Conclusione | Dalle tabelle alla PWA | Schema relazionale a 16 tabelle e chiusura |

---

## 2. Copione scena per scena

### Scena 1 — Titolo (0:00 – 0:20)

**Diapositiva.** Sfondo verde bosco scuro con motivo a puntini; logo Circola; titolo «Circola» in Fraunces, sottotitolo «Mercatino dell'usato»; descrizione del tutorial (che cosa fa, come si usa con accesso e registrazione, il diagramma E/R); chip «Tema D · Vendita dell'usato», «PWA installabile e offline», «13 entità · 18 relazioni · 16 tabelle»; a destra la schermata Esplora in una finestra del browser e il dettaglio articolo su smartphone. In alto i badge «109 risorse offline» e «16 tabelle E/R». In basso: «Autore: Giulio Ottaviani · Docente: Prof. Buccino · a.s. 2026/2027».

**Voce narrante.**
> Benvenuti in Circola, il mercatino dell'usato. Questo tutorial presenta il progetto di informatica per il tema D, la vendita dell'usato: vedremo che cosa fa l'app, come si usa accedendo con il proprio account o creandone uno nuovo, e com'è fatto il diagramma Entità-Relazione alla base del database.

---

### Scena 2 — Che cos'è Circola (0:20 – 1:06)

**Diapositiva.** Kicker «L'app in breve», titolo «Che cos'è Circola». Punti: PWA che si installa dal browser; solo HTML, CSS e JavaScript; 13 viste (accesso, registrazione e 11 viste dell'app); nessun account demo: registrazione con email e password; dati in `localStorage` in 16 collezioni; Service Worker con 109 risorse in cache. In basso i numeri chiave: 13 viste, 16 tabelle, 109 risorse offline, 5 categorie. A destra: schermata Esplora desktop e mobile, badge «Funziona offline».

**Voce narrante.**
> Circola è una web app progressiva, cioè una PWA: si installa sul telefono o sul computer direttamente dal browser, come un'app normale. È costruita con HTML, CSS e JavaScript, senza framework, e comprende tredici viste, tra cui l'accesso e la registrazione, Esplora, Cerca, il dettaglio degli articoli, Vendi, Offerte, Ordini e la pagina Database. Non ci sono account demo: per entrare bisogna registrarsi con nome, email e password, e poi accedere con le proprie credenziali. L'account e i dati sono salvati nel browser in sedici collezioni che seguono lo schema del database. Il Service Worker mette in cache centonove risorse, così l'app funziona anche offline.

---

### Scena 3 — Esplora e Cerca (1:03 – 1:24)

**Diapositiva.** Titolo «Esplora e Cerca». Punti: griglia degli articoli disponibili; filtri per categoria, taglia, condizione e prezzo; ordinamento per recenti, prezzo, nome; ricerca testuale su titolo, descrizione, marca e colore; filtri attivi visibili e rimovibili. A destra: schermata Cerca desktop con la barra di ricerca, il pannello Filtri e la griglia dei risultati; accanto la versione mobile.

**Voce narrante.**
> Nella pagina Esplora si sfogliano gli articoli disponibili, con filtri per categoria, taglia, condizione e prezzo e con l'ordinamento per data, prezzo o nome. Nella pagina Cerca si aggiunge una ricerca testuale su titolo, descrizione, marca e colore; i filtri attivi restano visibili e si possono togliere con un tocco.

---

### Scena 4 — Dettaglio, preferiti e offerte (1:24 – 1:50)

**Diapositiva.** Titolo «Dettaglio, preferiti e offerte». Punti: galleria foto, prezzo, condizioni, taglia e venditore; azioni Preferiti, Fai un'offerta, Compra ora, Contatta; offerte ricevute e inviate (accetta, rifiuta, ritira); l'offerta accettata crea l'ordine. A destra: dettaglio articolo desktop e, in primo piano, la modale «Fai un'offerta»; etichetta «Offerta → tabella offerte».

**Voce narrante.**
> Aprendo un articolo si vede la galleria delle foto, il prezzo, le condizioni, la taglia e i dati del venditore. Da qui si può aggiungere l'articolo ai preferiti, fare un'offerta oppure comprarlo subito. Le offerte si gestiscono dalla pagina Offerte: il venditore può accettarle o rifiutarle e l'acquirente può ritirarle. Quando un'offerta viene accettata, l'app crea automaticamente l'ordine.

---

### Scena 5 — Comprare, spedire, recensire (1:50 – 2:14)

**Diapositiva.** Titolo «Comprare, spedire, recensire». Punti: checkout con indirizzo, metodo (carta o PayPal) e riepilogo costi; spedizione calcolata dal subtotale; stati dell'ordine in preparazione → spedito → consegnato; venditore spedisce con tracking, acquirente conferma la consegna; recensione da 1 a 5 stelle. A destra: modale di checkout e dettaglio ordine con timeline, articoli, spedizione, pagamento e recensione; etichetta «Spedizione calcolata dal subtotale».

**Voce narrante.**
> Con Compra ora si apre il checkout: si sceglie l'indirizzo di spedizione e il metodo di pagamento, carta o PayPal, e il costo di spedizione viene calcolato dal subtotale. Nella pagina Ordini, come venditore si segna l'ordine come spedito, con corriere e codice di tracking; come acquirente si conferma la consegna e, dopo, si può lasciare una recensione da una a cinque stelle.

---

### Scena 6 — Vendere e gestire il profilo (2:14 – 2:42)

**Diapositiva.** Titolo «Vendere e gestire il profilo». Punti: Vendi con titolo, descrizione, prezzo, categoria, taglia; fino a 5 foto caricate dal dispositivo e compresse nel browser; Profilo con indirizzi, metodi di pagamento, taglie preferite, recensioni; Aggiungi indirizzo e metodo (carta o PayPal), Esci dall'account; ripristino dei dati iniziali dal Profilo. A destra: modulo Vendi su desktop e su smartphone.

**Voce narrante.**
> Con la pagina Vendi si pubblica un nuovo annuncio: titolo, descrizione, prezzo, categoria, taglia e fino a cinque foto caricate dal dispositivo, che vengono ridimensionate nel browser. Nel Profilo si trovano indirizzi, metodi di pagamento, taglie preferite e recensioni ricevute; da qui si può uscire dall'account per entrare con un altro utente, aggiungere un indirizzo o un metodo di pagamento e ripristinare i dati iniziali.

---

### Scena 7 — Il database dentro l'app (2:42 – 3:01)

**Diapositiva.** Titolo «Il database dentro l'app». Punti: 16 tabelle in una pagina dedicata; tipo E/R, descrizione, colonne e chiavi; celle PK/FK evidenziate; record aggiornati subito. A destra: due schermate della pagina Database — tabella `articoli` (entità) e tabella `foto` (entità debole, 59 record, chiave composta `(id_articolo, numero)`) — e un riquadro che spiega il legame tra modello e applicazione.

**Voce narrante.**
> La pagina Database rende visibile il modello dei dati: per ognuna delle sedici tabelle mostra il tipo previsto dal diagramma Entità-Relazione, le colonne con chiavi primarie ed esterne e tutti i record. È il modo più diretto per verificare che ogni azione dell'app, come un'offerta accettata, modifichi le tabelle giuste.

---

### Scena 8 — Entità, relazioni e cardinalità (3:01 – 3:31)

**Diapositiva.** Kicker «Il diagramma E/R · 1 di 3», titolo «Entità, relazioni e cardinalità». Punti: notazione Chen (rettangoli = entità, rombi = relazioni, ellissi = attributi); 13 entità, 18 relazioni, 36 cardinalità; cardinalità `(min,max)` accanto a ogni entità; esempio Utente `(0,N)` — pubblica — `(1,1)` Articolo; versione sintetica, diagramma completo con 69 attributi e schema relazionale. A destra: diagramma E/R compatto con legenda.

**Voce narrante.**
> Passiamo al diagramma Entità-Relazione, disegnato in notazione Chen. I rettangoli sono le tredici entità: Utente, Articolo, Categoria, Taglia, Ordine, Indirizzo e le altre. I rombi sono le diciotto relazioni, come pubblica, acquista, vende, contiene e registra. Accanto a ogni entità compare la cardinalità minima e massima: per esempio un utente può pubblicare da zero a molti articoli, mentre ogni articolo ha esattamente un venditore.

---

### Scena 9 — Relazioni N:M ed entità debole (3:31 – 3:55)

**Diapositiva.** Kicker «Il diagramma E/R · 2 di 3», titolo «Relazioni N:M ed entità debole». Punti: 3 relazioni N:M (preferisce, offre, taglie preferite) con i loro attributi (`data_aggiunta`; `id_offerta`, `importo`, `data_ora`, `stato`); nello schema relazionale diventano tabelle; Foto è un'entità debole (doppio rettangolo); relazione identificante possiede e chiave parziale `numero` → PK `(id_articolo, numero)`. A destra: ingrandimento del diagramma con Utente, Articolo, Taglia, Foto, le relazioni N:M e gli attributi di relazione in ambra.

**Voce narrante.**
> Ci sono tre relazioni molti a molti: preferisce, offre e taglie preferite, che nello schema relazionale diventano tabelle con le chiavi delle entità collegate. Foto è un'entità debole: da sola non esiste, dipende dall'articolo attraverso la relazione identificante possiede, e ha una chiave parziale, numero, che insieme al codice dell'articolo forma la chiave primaria.

---

### Scena 10 — La generalizzazione MetodoPagamento (3:55 – 4:08)

**Diapositiva.** Kicker «Il diagramma E/R · 3 di 3», titolo «La generalizzazione MetodoPagamento». Punti: superclasse MetodoPagamento (`id_metodo`, intestatario, predefinito); sottoclassi Carta (circuito, ultime4, scadenze) e PayPal (`email_paypal`); generalizzazione totale ed esclusiva; nello schema `carte` e `paypal` con PK/FK `id_metodo`. A destra: ingrandimento del triangolo ISA con MetodoPagamento, Carta e PayPal, due schede con gli attributi delle sottoclassi e la nota «Totale ed esclusiva».

**Voce narrante.**
> In basso troviamo la generalizzazione: MetodoPagamento si specializza in Carta e PayPal, in modo totale ed esclusivo: ogni metodo di pagamento è una carta oppure un conto PayPal, mai entrambi.

---

### Scena 11 — Dalle tabelle alla PWA (4:08 – 4:36)

**Diapositiva.** Kicker «Conclusione», titolo «Dalle tabelle alla PWA». Punti: relazioni 1:N → chiavi esterne; N:M → tabelle proprie; generalizzazione → sottoclassi con la stessa chiave; Foto con chiave composta; online su GitHub Pages, installabile e offline; PDF, README e video completano il progetto. A destra: schema relazionale completo delle 16 tabelle e riquadro teal «Grazie per l'attenzione! — PDF · README · Video».

**Voce narrante.**
> Infine, dall'Entità-Relazione si ricavano le sedici tabelle dello schema relazionale: le relazioni uno a molti diventano chiavi esterne, le relazioni molti a molti diventano tabelle proprie e l'ereditarietà si traduce in due sottoclassi con la stessa chiave. Circola è pubblicata su GitHub Pages, è installabile e funziona offline; il documento PDF, il README e questo video completano il progetto. Grazie per l'attenzione!

---

## 3. Note di realizzazione

- **Diapositive:** 11 diapositive 1920×1080 disegnate in HTML/CSS con Fraunces per i titoli e Inter per i testi e il tema caldo di Circola (fondo crema `#FAF7F2`, verde bosco `#1F5C4A`, terracotta `#B4532A`, titolo su fondo verde bosco scuro); le schermate dell'app (con la schermata di accesso senza account demo) e i diagrammi (compatto, dettagli E/R, schema relazionale) provengono da `docs/`.
- **Voce:** una traccia audio WAV per ciascuna scena, generata con sintesi vocale italiana (voce *Microsoft Elsa Desktop*, SAPI), a velocità leggermente sostenuta; ciascuna traccia è stata normalizzata a circa −16 LUFS (picco massimo −1,5 dBTP) e separata dalla scena successiva con brevi pause (0,4–0,5 s, più lunghe all'inizio e alla fine).
- **Montaggio:** ogni scena è un fermo immagine con dissolvenza in entrata e in uscita (0,3 s; 0,55 s in apertura, 0,95 s in chiusura) e la relativa voce; le 11 scene sono unite in un unico flusso H.264/AAC a 25 fps con `faststart` per la riproduzione web. Risoluzione 1920×1080, audio AAC stereo 48 kHz 192 kbps, durata complessiva 4:39, file circa 36 MB.
- **Perché la voce è sintetica:** il video è stato prodotto con strumenti automatici di sintesi vocale; la scelta è dichiarata nel README, nel documento PDF e in questa nota.
- **Riferimenti:** il testo del video è coerente con il documento PDF (`docs/Documento_Circola.pdf`), con il diagramma E/R (`docs/diagramma-er.png`) e con il codice dell'app.

---

*Circola — Mercatino dell'usato · Copione del video tutorial · Classe 5G · a.s. 2026/2027*
