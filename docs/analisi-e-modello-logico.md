# Documentazione della Progettazione Concettuale e Logica

## 1. Analisi dei Requisiti e Individuazione delle Entità

In base allo schema concettuale realizzato (diagramma E/R in [`diagramma-er.svg`](diagramma-er.svg) e [`diagramma-er.png`](diagramma-er.png)), sono state individuate undici entità principali:

**UTENTE:** rappresenta una persona registrata a Circola, che può acquistare e/o vendere articoli.
- **id_utente:** identificatore univoco dell'utente (Chiave Primaria).
- **username:** nome utente scelto in fase di registrazione (da 3 a 20 caratteri).
- **email:** indirizzo di posta elettronica dell'utente.
- **password_hash:** hash della password (SHA-256 con sale) usato per l'accesso.
- **nome:** nome anagrafico dell'utente.
- **cognome:** cognome anagrafico dell'utente.
- **data_iscrizione:** data di registrazione al servizio.
- **citta:** città dell'utente.
- **bio:** breve presentazione pubblica mostrata nel profilo.
- **foto_profilo:** foto del profilo caricata dall'utente (facoltativa).

**CATEGORIA:** rappresenta una categoria merceologica a cui appartiene un articolo (ad esempio abbigliamento, scarpe, libri).
- **id_categoria:** identificatore univoco della categoria (Chiave Primaria).
- **nome:** nome della categoria.
- **descrizione:** breve descrizione della categoria.
- **icona:** immagine/icona associata alla categoria.

**TAGLIA:** rappresenta una taglia associata a un articolo (ad esempio S, M, L oppure un numero di scarpe).
- **id_taglia:** identificatore univoco della taglia (Chiave Primaria).
- **etichetta:** etichetta visibile della taglia (es. “S”, “M”, “42”).
- **sistema:** sistema di misurazione della taglia (es. lettere o numero).
- **ordine:** ordine con cui la taglia viene mostrata negli elenchi.

**ARTICOLO:** rappresenta un oggetto usato pubblicato in vendita sulla piattaforma.
- **id_articolo:** identificatore univoco dell'articolo (Chiave Primaria).
- **titolo:** titolo dell'annuncio.
- **descrizione:** descrizione dettagliata dell'articolo.
- **data_pubblicazione:** data di pubblicazione dell'annuncio.
- **prezzo:** prezzo di vendita in euro.
- **stato_conservazione:** condizioni dell'articolo (es. nuovo, ottimo, buono).
- **marca:** marca dell'articolo.
- **colore:** colore principale dell'articolo.

**FOTO:** rappresenta una foto dell'articolo caricata nell'annuncio.
- **id_foto:** identificatore univoco della foto (Chiave Primaria).
- **numero:** numero progressivo della foto all'interno dell'articolo.
- **url:** percorso/indirizzo dell'immagine salvata nel database (data URL JPEG).
- **didascalia:** breve didascalia facoltativa della foto.
- **copertina:** indica se la foto è quella di copertina dell'annuncio.

**ORDINE:** rappresenta un ordine di acquisto generato per uno o più articoli.
- **id_ordine:** identificatore univoco dell'ordine (Chiave Primaria).
- **numero:** codice numerico dell'ordine mostrato all'utente.
- **data_ordine:** data di creazione dell'ordine.
- **stato:** stato dell'ordine (“in preparazione”, “spedito” o “consegnato”).

**INDIRIZZO:** rappresenta un indirizzo di spedizione registrato da un utente.
- **id_indirizzo:** identificatore univoco dell'indirizzo (Chiave Primaria).
- **intestatario:** nome e cognome del destinatario.
- **via:** via o piazza dell'indirizzo.
- **civico:** numero civico.
- **cap:** codice di avviamento postale (5 cifre).
- **citta:** città dell'indirizzo.
- **provincia:** sigla della provincia (2 lettere).
- **paese:** nazione dell'indirizzo.

**SPEDIZIONE:** rappresenta la spedizione associata a un ordine.
- **id_spedizione:** identificatore univoco della spedizione (Chiave Primaria).
- **corriere:** nome del corriere che effettua la consegna.
- **codice_tracking:** codice di tracciamento della spedizione.
- **data_spedizione:** data di partenza della spedizione.
- **data_consegna:** data di consegna (vuota se non ancora consegnata).
- **stato:** stato della spedizione.
- **costo:** costo di spedizione in euro.

**PAGAMENTO:** rappresenta il pagamento che salda un ordine.
- **id_pagamento:** identificatore univoco del pagamento (Chiave Primaria).
- **importo:** somma pagata in euro.
- **data_ora:** data e ora del pagamento.
- **stato:** stato del pagamento (es. “completato”).

**METODOPAGAMENTO:** rappresenta un metodo di pagamento salvato da un utente (carta o PayPal).
- **id_metodo:** identificatore univoco del metodo di pagamento (Chiave Primaria).
- **tipo:** tipo di metodo di pagamento (“Carta” o “PayPal”).
- **intestatario:** nome e cognome dell'intestatario del metodo.
- **predefinito:** indica se il metodo è quello predefinito dell'utente.
- **circuito:** circuito della carta (es. Visa, Mastercard), usato se il tipo è Carta.
- **ultime4:** ultime 4 cifre del numero della carta.
- **scadenza_mese:** mese di scadenza della carta.
- **scadenza_anno:** anno di scadenza della carta.
- **email_paypal:** indirizzo email dell'account PayPal, usato se il tipo è PayPal.

**RECENSIONE:** rappresenta la recensione lasciata dall'acquirente dopo la consegna di un ordine.
- **id_recensione:** identificatore univoco della recensione (Chiave Primaria).
- **voto:** valutazione da 1 a 5 stelle.
- **testo:** testo della recensione.
- **data_recensione:** data in cui è stata scritta la recensione.

## 2. Associazioni e Cardinalità

Le relazioni tra le entità sono state modellate come segue:

**Associazione TAGLIE_PREFERITE tra UTENTE e TAGLIA con cardinalità (0,N) - (0,N):** un utente può indicare 0 o più taglie preferite e una taglia può essere preferita da 0 o più utenti.

**Associazione PUBBLICA tra UTENTE e ARTICOLO con cardinalità (0,N) - (1,1):** un utente può pubblicare 0 o più articoli, mentre ogni articolo è pubblicato da 1 e 1 solo utente.

**Associazione PREFERISCE tra UTENTE e ARTICOLO con cardinalità (0,N) - (0,N):** un utente può aggiungere 0 o più articoli ai preferiti e un articolo può essere preferito da 0 o più utenti; un utente può preferire uno stesso articolo una sola volta.
- **data_aggiunta:** attributo dell'associazione che indica la data in cui l'articolo è stato aggiunto ai preferiti.

**Associazione OFFRE tra UTENTE e ARTICOLO con cardinalità (0,N) - (0,N):** un utente può fare 0 o più offerte e un articolo può ricevere 0 o più offerte.
- **id_offerta:** attributo dell'associazione che identifica univocamente l'offerta (Chiave Primaria).
- **importo:** attributo dell'associazione che indica la somma proposta dall'utente per l'articolo.
- **data_ora:** attributo dell'associazione che indica la data e l'ora di invio dell'offerta.
- **stato:** attributo dell'associazione che indica lo stato dell'offerta (“in attesa”, “accettata”, “rifiutata”, “ritirata”).

**Associazione HA_TAGLIA tra TAGLIA e ARTICOLO con cardinalità (0,N) - (1,1):** una taglia può essere associata a 0 o più articoli, mentre ogni articolo ha 1 e 1 sola taglia.

**Associazione CLASSIFICATO tra CATEGORIA e ARTICOLO con cardinalità (0,N) - (1,1):** una categoria può contenere 0 o più articoli, mentre ogni articolo appartiene a 1 e 1 sola categoria.

**Associazione POSSIEDE tra ARTICOLO e FOTO con cardinalità (1,N) - (1,1):** ogni articolo possiede da 1 a N foto, mentre ogni foto appartiene a 1 e 1 solo articolo.

**Associazione CONTIENE tra ARTICOLO e ORDINE con cardinalità (0,1) - (1,N):** un articolo può essere contenuto in 0 o 1 ordine (se non è ancora stato ordinato non appartiene a nessun ordine), mentre ogni ordine contiene da 1 a N articoli.

**Associazione ACQUISTA tra UTENTE e ORDINE con cardinalità (0,N) - (1,1):** un utente può effettuare 0 o più acquisti, mentre ogni ordine è acquistato da 1 e 1 solo utente.

**Associazione VENDE tra UTENTE e ORDINE con cardinalità (0,N) - (1,1):** un utente può vendere 0 o più ordini, mentre ogni ordine è venduto da 1 e 1 solo utente.

**Associazione REGISTRA tra UTENTE e INDIRIZZO con cardinalità (0,N) - (1,1):** un utente può registrare 0 o più indirizzi, mentre ogni indirizzo è registrato da 1 e 1 solo utente.

**Associazione SPEDITO_A tra INDIRIZZO e ORDINE con cardinalità (0,N) - (1,1):** un indirizzo può essere la destinazione di 0 o più ordini, mentre ogni ordine è spedito a 1 e 1 solo indirizzo.

**Associazione RIGUARDA tra ORDINE e SPEDIZIONE con cardinalità (1,1) - (1,1):** ogni ordine riguarda 1 e 1 sola spedizione e ogni spedizione riguarda 1 e 1 solo ordine.

**Associazione SALDA tra ORDINE e PAGAMENTO con cardinalità (1,1) - (1,1):** ogni ordine è saldato da 1 e 1 solo pagamento e ogni pagamento salda 1 e 1 solo ordine.

**Associazione UTILIZZA tra PAGAMENTO e METODOPAGAMENTO con cardinalità (1,1) - (0,N):** ogni pagamento utilizza 1 e 1 solo metodo di pagamento, mentre un metodo può essere utilizzato da 0 o più pagamenti.

**Associazione DISPONE_DI tra UTENTE e METODOPAGAMENTO con cardinalità (0,N) - (1,1):** un utente può disporre di 0 o più metodi di pagamento, mentre ogni metodo è associato a 1 e 1 solo utente.

**Associazione SCRIVE tra UTENTE e RECENSIONE con cardinalità (0,N) - (1,1):** un utente può scrivere 0 o più recensioni, mentre ogni recensione è scritta da 1 e 1 solo utente.

**Associazione VALUTA tra ORDINE e RECENSIONE con cardinalità (0,1) - (1,1):** un ordine può essere valutato con 0 o 1 recensione, mentre ogni recensione valuta 1 e 1 solo ordine.

## 3. Modello Logico Relazionale

Dalla traduzione dello schema E-R si ottengono le seguenti tabelle:

- **UTENTE**(id_utente(pk), username, email, password_hash, nome, cognome, data_iscrizione, citta, bio, foto_profilo)
- **CATEGORIA**(id_categoria(pk), nome, descrizione, icona)
- **TAGLIA**(id_taglia(pk), etichetta, sistema, ordine)
- **ARTICOLO**(id_articolo(pk), titolo, descrizione, data_pubblicazione, prezzo, stato_conservazione, marca, colore, UTENTE.id_utente(fk, venditore), TAGLIA.id_taglia(fk), CATEGORIA.id_categoria(fk), ORDINE.id_ordine(fk))
- **FOTO**(id_foto(pk), numero, url, didascalia, copertina, ARTICOLO.id_articolo(fk))
- **ORDINE**(id_ordine(pk), numero, data_ordine, stato, UTENTE.id_utente(fk, acquirente), UTENTE.id_utente(fk, venditore), INDIRIZZO.id_indirizzo(fk))
- **INDIRIZZO**(id_indirizzo(pk), intestatario, via, civico, cap, citta, provincia, paese, UTENTE.id_utente(fk))
- **SPEDIZIONE**(id_spedizione(pk), corriere, codice_tracking, data_spedizione, data_consegna, stato, costo, ORDINE.id_ordine(fk))
- **PAGAMENTO**(id_pagamento(pk), importo, data_ora, stato, ORDINE.id_ordine(fk), METODOPAGAMENTO.id_metodo(fk))
- **METODOPAGAMENTO**(id_metodo(pk), tipo, intestatario, predefinito, circuito, ultime4, scadenza_mese, scadenza_anno, email_paypal, UTENTE.id_utente(fk))
- **RECENSIONE**(id_recensione(pk), voto, testo, data_recensione, UTENTE.id_utente(fk, autore), ORDINE.id_ordine(fk))
- **TAGLIE_PREFERITE**(UTENTE.id_utente(pk, fk), TAGLIA.id_taglia(pk, fk))
- **PREFERISCE**(UTENTE.id_utente(pk, fk), ARTICOLO.id_articolo(pk, fk), data_aggiunta)
- **OFFRE**(id_offerta(pk), UTENTE.id_utente(fk), ARTICOLO.id_articolo(fk), importo, data_ora, stato)
