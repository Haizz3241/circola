/* ==========================================================================
   Circola — dati iniziali del catalogo e metadati del modello E/R
   Progetto individuale di informatica — classe 5G
   --------------------------------------------------------------------------
   I dati qui sotto rappresentano un database dimostrativo completo.
   Al primo avvio vengono copiati in localStorage e da lì modificati dall'app.
   ========================================================================== */

window.CIRCOLA_SEED = (() => {
  const utenti = [
    {
      id_utente: "U01",
      username: "giulia.rossi",
      email: "giulia.rossi@example.it",
      password_hash: "!disabilitato",
      nome: "Giulia",
      cognome: "Rossi",
      citta: "Rimini",
      data_iscrizione: "2025-09-12",
      bio: "Ciao! Vendo capi e oggetti che non uso più, tutti tenuti con cura. Spedisco entro 48 ore."
    },
    {
      id_utente: "U02",
      username: "marco.bianchi",
      email: "marco.bianchi@example.it",
      password_hash: "!disabilitato",
      nome: "Marco",
      cognome: "Bianchi",
      citta: "Bologna",
      data_iscrizione: "2025-03-04",
      bio: "Sneaker e streetwear selezionati. Ogni articolo è controllato e fotografato dal vero."
    },
    {
      id_utente: "U03",
      username: "sara.conti",
      email: "sara.conti@example.it",
      password_hash: "!disabilitato",
      nome: "Sara",
      cognome: "Conti",
      citta: "Milano",
      data_iscrizione: "2025-11-20",
      bio: "Amo il vintage e gli armadi ordinati. Rispondo sempre ai messaggi e accetto offerte ragionevoli."
    },
    {
      id_utente: "U04",
      username: "luca.ferrari",
      email: "luca.ferrari@example.it",
      password_hash: "!disabilitato",
      nome: "Luca",
      cognome: "Ferrari",
      citta: "Verona",
      data_iscrizione: "2026-01-15",
      bio: "Accessori, orologi e qualche capo oversize. Spedizioni tracciate e imballaggi riciclati."
    },
    {
      id_utente: "U05",
      username: "elena.greco",
      email: "elena.greco@example.it",
      password_hash: "!disabilitato",
      nome: "Elena",
      cognome: "Greco",
      citta: "Firenze",
      data_iscrizione: "2026-02-08",
      bio: "Libri, musica e capi basici. Tutto arriva da una casa senza fumo."
    },
    {
      id_utente: "U06",
      username: "davide.romano",
      email: "davide.romano@example.it",
      password_hash: "!disabilitato",
      nome: "Davide",
      cognome: "Romano",
      citta: "Torino",
      data_iscrizione: "2025-07-30",
      bio: "Design, illuminazione e arredo. Per i mobili grandi solo consegna a mano o spedizione assicurata."
    },
    {
      id_utente: "U07",
      username: "chiara.marino",
      email: "chiara.marino@example.it",
      password_hash: "!disabilitato",
      nome: "Chiara",
      cognome: "Marino",
      citta: "Ravenna",
      data_iscrizione: "2026-04-02",
      bio: "Piccoli tesori per la casa, borse e accessori. Ogni acquisto include un pensiero green."
    },
    {
      id_utente: "U09",
      username: "alessandro.moretti",
      email: "alessandro.moretti@example.it",
      password_hash: "!disabilitato",
      nome: "Alessandro",
      cognome: "Moretti",
      citta: "Napoli",
      data_iscrizione: "2025-10-14",
      bio: "Vendo vinili, libri e qualche pezzo vintage trovato ai mercatini. Spedisco con cura."
    },
    {
      id_utente: "U10",
      username: "martina.esposito",
      email: "martina.esposito@example.it",
      password_hash: "!disabilitato",
      nome: "Martina",
      cognome: "Esposito",
      citta: "Genova",
      data_iscrizione: "2025-11-03",
      bio: "Colleziono sneakers e accessori: tutto tenuto con cura e pronto per una nuova casa."
    },
    {
      id_utente: "U11",
      username: "francesco.ricci",
      email: "francesco.ricci@example.it",
      password_hash: "!disabilitato",
      nome: "Francesco",
      cognome: "Ricci",
      citta: "Brescia",
      data_iscrizione: "2025-11-21",
      bio: "Piccoli oggetti di design e per la casa. Spedisco in 24 ore."
    },
    {
      id_utente: "U12",
      username: "laura.gallo",
      email: "laura.gallo@example.it",
      password_hash: "!disabilitato",
      nome: "Laura",
      cognome: "Gallo",
      citta: "Padova",
      data_iscrizione: "2025-12-05",
      bio: "Capi d'abbigliamento in ottime condizioni, taglie piccole e medie."
    },
    {
      id_utente: "U13",
      username: "matteo.deluca",
      email: "matteo.deluca@example.it",
      password_hash: "!disabilitato",
      nome: "Matteo",
      cognome: "De Luca",
      citta: "Palermo",
      data_iscrizione: "2026-01-12",
      bio: "Libri, fumetti e giochi da tavolo: chi cerca trova."
    },
    {
      id_utente: "U14",
      username: "silvia.fontana",
      email: "silvia.fontana@example.it",
      password_hash: "!disabilitato",
      nome: "Silvia",
      cognome: "Fontana",
      citta: "Parma",
      data_iscrizione: "2026-01-28",
      bio: "Casa e arredo: oggetti scelti con gusto, quasi sempre nuovi."
    },
    {
      id_utente: "U15",
      username: "andrea.caruso",
      email: "andrea.caruso@example.it",
      password_hash: "!disabilitato",
      nome: "Andrea",
      cognome: "Caruso",
      citta: "Catania",
      data_iscrizione: "2026-02-09",
      bio: "Accessori e fotografia, spedizioni tracciate in tutta Italia."
    },
    {
      id_utente: "U16",
      username: "valentina.rizzo",
      email: "valentina.rizzo@example.it",
      password_hash: "!disabilitato",
      nome: "Valentina",
      cognome: "Rizzo",
      citta: "Bari",
      data_iscrizione: "2026-02-24",
      bio: "Scarpe e borse: poco usate, molte ancora con cartellino."
    },
    {
      id_utente: "U17",
      username: "simone.lombardi",
      email: "simone.lombardi@example.it",
      password_hash: "!disabilitato",
      nome: "Simone",
      cognome: "Lombardi",
      citta: "Bergamo",
      data_iscrizione: "2026-03-10",
      bio: "Sport e tempo libero, articoli per chi si muove."
    },
    {
      id_utente: "U18",
      username: "federica.barbieri",
      email: "federica.barbieri@example.it",
      password_hash: "!disabilitato",
      nome: "Federica",
      cognome: "Barbieri",
      citta: "Modena",
      data_iscrizione: "2026-03-27",
      bio: "Vendo ciò che non uso più: moda, libri e piccoli mobili."
    },
    {
      id_utente: "U19",
      username: "riccardo.greco",
      email: "riccardo.greco@example.it",
      password_hash: "!disabilitato",
      nome: "Riccardo",
      cognome: "Greco",
      citta: "Lecce",
      data_iscrizione: "2026-04-15",
      bio: "Appassionato di fotografia e musica: vendo pezzi della mia collezione."
    },
    {
      id_utente: "U20",
      username: "alice.testa",
      email: "alice.testa@example.it",
      password_hash: "!disabilitato",
      nome: "Alice",
      cognome: "Testa",
      citta: "Perugia",
      data_iscrizione: "2026-05-06",
      bio: "Mercatino personale: accessori, abbigliamento e casa."
    },
    {
      id_utente: "U21",
      username: "gabriele.villa",
      email: "gabriele.villa@example.it",
      password_hash: "!disabilitato",
      nome: "Gabriele",
      cognome: "Villa",
      citta: "Como",
      data_iscrizione: "2026-06-18",
      bio: "Design e artigianato locale, imballo con cura."
    },
    {
      id_utente: "U22",
      username: "camilla.serra",
      email: "camilla.serra@example.it",
      password_hash: "!disabilitato",
      nome: "Camilla",
      cognome: "Serra",
      citta: "Cagliari",
      data_iscrizione: "2026-07-02",
      bio: "Libri e oggetti per la casa, spedisco ovunque."
    }
  ];

  const categorie = [
    {
      id_categoria: "C01",
      nome: "Abbigliamento",
      descrizione: "Giacche, maglioni, camicie, jeans e t-shirt per tutti i giorni.",
      icona: "shirt"
    },
    {
      id_categoria: "C02",
      nome: "Scarpe",
      descrizione: "Sneakers, stivaletti e calzature usate con cura.",
      icona: "shoe"
    },
    {
      id_categoria: "C03",
      nome: "Accessori",
      descrizione: "Borse, zaini, occhiali, orologi e piccoli oggetti utili.",
      icona: "bag"
    },
    {
      id_categoria: "C04",
      nome: "Libri",
      descrizione: "Romanzi, poesie e classici da far circolare ancora.",
      icona: "book"
    },
    {
      id_categoria: "C05",
      nome: "Casa & Design",
      descrizione: "Lampade, complementi d'arredo e oggetti per la casa.",
      icona: "lamp"
    }
  ];

  const taglie = [
    { id_taglia: "T01", etichetta: "XS", sistema: "lettera", ordine: 1 },
    { id_taglia: "T02", etichetta: "S", sistema: "lettera", ordine: 2 },
    { id_taglia: "T03", etichetta: "M", sistema: "lettera", ordine: 3 },
    { id_taglia: "T04", etichetta: "L", sistema: "lettera", ordine: 4 },
    { id_taglia: "T05", etichetta: "XL", sistema: "lettera", ordine: 5 },
    { id_taglia: "T06", etichetta: "36", sistema: "numero", ordine: 6 },
    { id_taglia: "T07", etichetta: "37", sistema: "numero", ordine: 7 },
    { id_taglia: "T08", etichetta: "38", sistema: "numero", ordine: 8 },
    { id_taglia: "T09", etichetta: "39", sistema: "numero", ordine: 9 },
    { id_taglia: "T10", etichetta: "40", sistema: "numero", ordine: 10 },
    { id_taglia: "T11", etichetta: "41", sistema: "numero", ordine: 11 },
    { id_taglia: "T12", etichetta: "42", sistema: "numero", ordine: 12 },
    { id_taglia: "T13", etichetta: "43", sistema: "numero", ordine: 13 },
    { id_taglia: "T14", etichetta: "Unica", sistema: "unica", ordine: 14 }
  ];

  const articoli = [
    {
      id_articolo: "A01",
      titolo: "Sneakers pastello vintage",
      descrizione: "Sneakers dai toni pastello indossate solo un paio di volte, suola ancora bianchissima e nessun segno di usura. Perfette per la primavera, vestono leggermente abbondanti.",
      prezzo: 38,
      stato_conservazione: "Ottime condizioni",
      marca: "Step Lab",
      colore: "Multicolore",
      data_pubblicazione: "2026-11-28",
      id_venditore: "U10",
      id_categoria: "C02",
      id_taglia: "T08",
      id_ordine: null
    },
    {
      id_articolo: "A02",
      titolo: "Giacca in pelle nera",
      descrizione: "Biker in vera pelle, taglio classico e zip funzionanti. Presenta una leggera patina tipica della pelle vissuta, che le dà carattere. Interno foderato e pulito.",
      prezzo: 65,
      stato_conservazione: "Ottime condizioni",
      marca: "Vintage Studio",
      colore: "Nero",
      data_pubblicazione: "2026-12-02",
      id_venditore: "U03",
      id_categoria: "C01",
      id_taglia: "T04",
      id_ordine: null
    },
    {
      id_articolo: "A03",
      titolo: "Borsa a tracolla senape",
      descrizione: "Borsa strutturata color senape con tracolla regolabile e chiusura a girello. Capiente il giusto per cellulare, portafoglio e chiavi. Interno come nuovo.",
      prezzo: 42,
      stato_conservazione: "Ottime condizioni",
      marca: "Terra & Cuoio",
      colore: "Senape",
      data_pubblicazione: "2026-12-04",
      id_venditore: "U04",
      id_categoria: "C03",
      id_taglia: "T14",
      id_ordine: null
    },
    {
      id_articolo: "A04",
      titolo: "Felpa con cappuccio grigia",
      descrizione: "Felpa basic grigio melange, morbida e calda. Indossata qualche volta, senza macchie né pallini. Perfetta per lo studio o per il tempo libero.",
      prezzo: 24,
      stato_conservazione: "Buone condizioni",
      marca: "Basic Wear",
      colore: "Grigio",
      data_pubblicazione: "2026-11-25",
      id_venditore: "U05",
      id_categoria: "C01",
      id_taglia: "T04",
      id_ordine: null
    },
    {
      id_articolo: "A05",
      titolo: "Lampada da tavolo minimal",
      descrizione: "Lampada orientabile in metallo nero opaco, con attacco E14 e cavo lungo 1,5 m. Ideale per una scrivania o per il comodino. Funzionante, bulbo incluso.",
      prezzo: 28,
      stato_conservazione: "Ottime condizioni",
      marca: "Lumen",
      colore: "Nero",
      data_pubblicazione: "2026-12-01",
      id_venditore: "U14",
      id_categoria: "C05",
      id_taglia: "T14",
      id_ordine: null
    },
    {
      id_articolo: "A06",
      titolo: "Poesie della sera — edizione tascabile",
      descrizione: "Raccolta di poesie contemporanee in edizione tascabile con copertina rigida nera. Pagine integre e nessuna annotazione. Un piccolo regalo perfetto.",
      prezzo: 9,
      stato_conservazione: "Ottime condizioni",
      marca: "Edizioni Aurora",
      colore: "Nero",
      data_pubblicazione: "2026-11-30",
      id_venditore: "U13",
      id_categoria: "C04",
      id_taglia: "T14",
      id_ordine: null
    },
    {
      id_articolo: "A07",
      titolo: "Zaino urbano blu notte",
      descrizione: "Zaino compatto in tessuto idrorepellente, con tasca imbottita per il portatile fino a 14 pollici e tasche laterali. Cerniere scorrevoli, nessun difetto.",
      prezzo: 32,
      stato_conservazione: "Ottime condizioni",
      marca: "Northway",
      colore: "Blu",
      data_pubblicazione: "2026-12-05",
      id_venditore: "U02",
      id_categoria: "C03",
      id_taglia: "T14",
      id_ordine: null
    },
    {
      id_articolo: "A08",
      titolo: "Camicia di jeans",
      descrizione: "Camicia in denim leggero lavaggio chiaro, con tasche sul petto e bottoni in metallo. Vestibilità regolare, ottima sia da sola che sopra una t-shirt.",
      prezzo: 22,
      stato_conservazione: "Buone condizioni",
      marca: "Denim Co.",
      colore: "Blu",
      data_pubblicazione: "2026-11-22",
      id_venditore: "U18",
      id_categoria: "C01",
      id_taglia: "T03",
      id_ordine: null
    },
    {
      id_articolo: "A09",
      titolo: "Occhiali da sole rotondi",
      descrizione: "Occhiali da sole con montatura sottile verde e lenti neutre con protezione UV400. Nessun graffio, custodia morbida inclusa.",
      prezzo: 18,
      stato_conservazione: "Ottime condizioni",
      marca: "Sunny Club",
      colore: "Verde",
      data_pubblicazione: "2026-12-03",
      id_venditore: "U09",
      id_categoria: "C03",
      id_taglia: "T14",
      id_ordine: null
    },
    {
      id_articolo: "A10",
      titolo: "Cuffie over-ear gialle",
      descrizione: "Cuffie over-ear pieghevoli dal giallo acceso, con cavo jack 3,5 mm rimovibile. Padiglioni puliti e ben tenuti, audio equilibrato. Ottime per musica e serie TV.",
      prezzo: 35,
      stato_conservazione: "Ottime condizioni",
      marca: "SoundPop",
      colore: "Giallo",
      data_pubblicazione: "2026-11-29",
      id_venditore: "U15",
      id_categoria: "C03",
      id_taglia: "T14",
      id_ordine: null
    },
    {
      id_articolo: "A11",
      titolo: "Stivaletti in pelle testa di moro",
      descrizione: "Stivaletti stringati in pelle marrone scuro, suola in gomma antiscivolo. Usati una stagione, con qualche segno sul cuoio ma struttura perfetta.",
      prezzo: 48,
      stato_conservazione: "Buone condizioni",
      marca: "Passo",
      colore: "Marrone",
      data_pubblicazione: "2026-11-18",
      id_venditore: "U16",
      id_categoria: "C02",
      id_taglia: "T09",
      id_ordine: null
    },
    {
      id_articolo: "A12",
      titolo: "Cuscino in lino giallo",
      descrizione: "Cuscino decorativo 45×45 cm in lino giallo senape, con fodera removibile e zip nascosta. Mai usato, ancora con cartellino. Interno in fibra anallergica.",
      prezzo: 14,
      stato_conservazione: "Nuovo con cartellino",
      marca: "Casa Lenta",
      colore: "Giallo",
      data_pubblicazione: "2026-12-06",
      id_venditore: "U07",
      id_categoria: "C05",
      id_taglia: "T14",
      id_ordine: null
    },
    {
      id_articolo: "A13",
      titolo: "Maglione in lana crema",
      descrizione: "Maglione morbidissimo in lana e cashmere color crema, lavorazione a coste con frange sulle maniche. Indossato due volte, tenuto piegato nell'armadio. Caldo ma leggerissimo.",
      prezzo: 29,
      stato_conservazione: "Ottime condizioni",
      marca: "Lana & Co.",
      colore: "Crema",
      data_pubblicazione: "2026-12-07",
      id_venditore: "U01",
      id_categoria: "C01",
      id_taglia: "T02",
      id_ordine: null
    },
    {
      id_articolo: "A14",
      titolo: "Jeans dritti vintage",
      descrizione: "Jeans a gamba dritta con lavaggio vintage e vita alta. Vestono benissimo e allungano la figura. Piccolo segno di usura sul fondo della gamba destra, appena visibile.",
      prezzo: 26,
      stato_conservazione: "Buone condizioni",
      marca: "Blue Mill",
      colore: "Blu",
      data_pubblicazione: "2026-12-06",
      id_venditore: "U12",
      id_categoria: "C01",
      id_taglia: "T03",
      id_ordine: null
    },
    {
      id_articolo: "A15",
      titolo: "Tazza in ceramica bianca",
      descrizione: "Tazza in ceramica bianca opaca da 350 ml, dal design essenziale. Nuova, mai usata, senza scatola. Adatta sia per il caffè che per il tè.",
      prezzo: 8,
      stato_conservazione: "Nuovo",
      marca: "Terra Cotta",
      colore: "Bianco",
      data_pubblicazione: "2026-11-27",
      id_venditore: "U11",
      id_categoria: "C05",
      id_taglia: "T14",
      id_ordine: null
    },
    {
      id_articolo: "A16",
      titolo: "Sneakers bianche minimal",
      descrizione: "Sneakers bianche dal profilo pulito, senza loghi e facili da abbinare. Suola leggermente cancellata ma ancora perfetta. Comode per camminare tutto il giorno.",
      prezzo: 44,
      stato_conservazione: "Ottime condizioni",
      marca: "Step Lab",
      colore: "Bianco",
      data_pubblicazione: "2026-12-05",
      id_venditore: "U01",
      id_categoria: "C02",
      id_taglia: "T10",
      id_ordine: null
    },
    {
      id_articolo: "A17",
      titolo: "Cappellino bianco basic",
      descrizione: "Cappellino in cotone bianco con visiera curva, regolazione posteriore in metallo. Tenuto benissimo, lavato a mano.",
      prezzo: 10,
      stato_conservazione: "Ottime condizioni",
      marca: "Street Cap",
      colore: "Bianco",
      data_pubblicazione: "2026-11-10",
      id_venditore: "U01",
      id_categoria: "C03",
      id_taglia: "T14",
      id_ordine: "O01"
    },
    {
      id_articolo: "A18",
      titolo: "Giacca di jeans oversize",
      descrizione: "Giacca in denim oversize con lavaggio medio e tasche frontali. Perfetta sopra i maglioni invernali. Spedita in busta protettiva.",
      prezzo: 39,
      stato_conservazione: "Ottime condizioni",
      marca: "Denim Co.",
      colore: "Blu",
      data_pubblicazione: "2026-11-12",
      id_venditore: "U03",
      id_categoria: "C01",
      id_taglia: "T04",
      id_ordine: "O02"
    },
    {
      id_articolo: "A19",
      titolo: "Sneakers rosse running",
      descrizione: "Scarpe da running rosse, ammortizzate e molto leggere. Usate per qualche corsa in preparazione alla mezza maratona, suola ancora in ottimo stato.",
      prezzo: 52,
      stato_conservazione: "Ottime condizioni",
      marca: "RunFast",
      colore: "Rosso",
      data_pubblicazione: "2026-11-10",
      id_venditore: "U02",
      id_categoria: "C02",
      id_taglia: "T11",
      id_ordine: "O03"
    },
    {
      id_articolo: "A20",
      titolo: "Set di tre classici in brossura",
      descrizione: "Tre grandi classici della letteratura in edizione economica: copertine segnate dal tempo ma pagine ordinate e senza scritte. Ideale per ricominciare a leggere i classici.",
      prezzo: 15,
      stato_conservazione: "Buone condizioni",
      marca: "Edizioni Classiche",
      colore: "Multicolore",
      data_pubblicazione: "2026-11-08",
      id_venditore: "U05",
      id_categoria: "C04",
      id_taglia: "T14",
      id_ordine: "O04"
    },
    {
      id_articolo: "A21",
      titolo: "Poltrona gialla design",
      descrizione: "Poltrona imbottita color senape con gambe in legno chiaro, molto solida e comoda. Ritiro a mano a Torino oppure spedizione assicurata da concordare.",
      prezzo: 120,
      stato_conservazione: "Ottime condizioni",
      marca: "Forma",
      colore: "Giallo",
      data_pubblicazione: "2026-11-05",
      id_venditore: "U06",
      id_categoria: "C05",
      id_taglia: "T14",
      id_ordine: "O06"
    },
    {
      id_articolo: "A22",
      titolo: "Borsa a mano rossa",
      descrizione: "Borsa a mano rossa in similpelle martellata, con manico rigido e tracolla rimovibile. Dimensioni medie, perfetta per il lavoro o una serata.",
      prezzo: 55,
      stato_conservazione: "Ottime condizioni",
      marca: "Atelier Rosso",
      colore: "Rosso",
      data_pubblicazione: "2026-11-02",
      id_venditore: "U07",
      id_categoria: "C03",
      id_taglia: "T14",
      id_ordine: "O05"
    },
    {
      id_articolo: "A23",
      titolo: "Maglietta grafica blu",
      descrizione: "T-shirt in cotone con stampa grafica blu fronte-retro. Cotone pesante, vestibilità regolare. Colore vivo anche dopo diversi lavaggi.",
      prezzo: 14,
      stato_conservazione: "Buone condizioni",
      marca: "Original Print",
      colore: "Blu",
      data_pubblicazione: "2026-11-20",
      id_venditore: "U12",
      id_categoria: "C01",
      id_taglia: "T03",
      id_ordine: null
    },
    {
      id_articolo: "A24",
      titolo: "Macchina fotografica istantanea",
      descrizione: "Fotocamera istantanea retrò in perfetto stato, testata con una cartuccia di prova. Include tracolla e manuale. Regalo perfetto per chi ama le foto su carta.",
      prezzo: 58,
      stato_conservazione: "Ottime condizioni",
      marca: "Retro Snap",
      colore: "Bianco",
      data_pubblicazione: "2026-11-26",
      id_venditore: "U19",
      id_categoria: "C03",
      id_taglia: "T14",
      id_ordine: null
    },
    {
      id_articolo: "A25",
      titolo: "Orologio automatico da polso",
      descrizione: "Orologio automatico con cassa in acciaio, quadrante blu e cinturino in pelle. Tenuto con grande cura, funzionante e preciso.",
      prezzo: 85,
      stato_conservazione: "Ottime condizioni",
      marca: "Cronos",
      colore: "Acciaio",
      data_pubblicazione: "2026-11-16",
      id_venditore: "U04",
      id_categoria: "C03",
      id_taglia: "T14",
      id_ordine: "O07"
    },
    {
      id_articolo: "A26",
      titolo: "T-shirt bianca basic",
      descrizione: "T-shirt bianca in cotone, taglio regolare. Lavata poche volte, bianco ancora luminoso. Un capo che non può mancare.",
      prezzo: 12,
      stato_conservazione: "Ottime condizioni",
      marca: "Basic Wear",
      colore: "Bianco",
      data_pubblicazione: "2026-11-14",
      id_venditore: "U03",
      id_categoria: "C01",
      id_taglia: "T02",
      id_ordine: "O08"
    },
    {
      id_articolo: "A27",
      titolo: "Cintura in pelle marrone",
      descrizione: "Cintura in vera pelle con fibbia in metallo spazzolato, larghezza 3 cm. Si adatta a jeans e pantaloni eleganti.",
      prezzo: 16,
      stato_conservazione: "Buone condizioni",
      marca: "Terra & Cuoio",
      colore: "Marrone",
      data_pubblicazione: "2026-11-11",
      id_venditore: "U03",
      id_categoria: "C03",
      id_taglia: "T14",
      id_ordine: "O08"
    },
    {
      id_articolo: "A28",
      titolo: "Jeans bootcut vintage",
      descrizione: "Jeans a gamba leggermente svasata in denim blu medio, con cuciture chiare e vita classica. Indossati con cura, nessun difetto evidente; perfetti con sneakers o stivali.",
      prezzo: 34,
      stato_conservazione: "Buone condizioni",
      marca: "Levi's",
      colore: "Blu",
      data_pubblicazione: "2026-12-17",
      id_venditore: "U20",
      id_categoria: "C01",
      id_taglia: "T03",
      id_ordine: null
    },
    {
      id_articolo: "A29",
      titolo: "Polo Ralph Lauren Custom Slim Fit",
      descrizione: "Polo Ralph Lauren Custom Slim Fit bianca a righe blu con ricamo USA sul petto, logo cavaliere e numero 2 sul retro. Taglia M, condizioni ottime, etichetta interna originale.",
      prezzo: 42,
      stato_conservazione: "Ottime condizioni",
      marca: "Polo Ralph Lauren",
      colore: "Bianco/Blu",
      data_pubblicazione: "2026-12-17",
      id_venditore: "U12",
      id_categoria: "C01",
      id_taglia: "T03",
      id_ordine: null
    },
    {
      id_articolo: "A30",
      titolo: "Jeans Diesel Only The Brave",
      descrizione: "Jeans Diesel della linea Only The Brave in lavaggio chiaro, con strappi e cuciture decorative. Etichetta originale Made in Italy, taglia 31; vestibilità dritta.",
      prezzo: 48,
      stato_conservazione: "Buone condizioni",
      marca: "Diesel",
      colore: "Blu chiaro",
      data_pubblicazione: "2026-12-17",
      id_venditore: "U18",
      id_categoria: "C01",
      id_taglia: "T03",
      id_ordine: null
    },
    {
      id_articolo: "A31",
      titolo: "Sneakers nere con zip dorata",
      descrizione: "Sneakers in pelle nera con zip laterale e dettagli dorati, logo in oro sul tallone e suola scura. Poco indossate, ancora in ottime condizioni.",
      prezzo: 36,
      stato_conservazione: "Ottime condizioni",
      marca: "Gold Zip",
      colore: "Nero",
      data_pubblicazione: "2026-12-17",
      id_venditore: "U16",
      id_categoria: "C02",
      id_taglia: "T12",
      id_ordine: null
    },
    {
      id_articolo: "A32",
      titolo: "Guantoni da boxe Leone 1947",
      descrizione: "Guantoni da boxe Leone 1947 modello Real Combat, nero con grafica mimetica e fascia gialla. Imbottitura integra ed etichetta interna originale; taglia unica.",
      prezzo: 45,
      stato_conservazione: "Ottime condizioni",
      marca: "Leone 1947",
      colore: "Nero/Mimetico",
      data_pubblicazione: "2026-12-17",
      id_venditore: "U17",
      id_categoria: "C03",
      id_taglia: "T14",
      id_ordine: null
    },
    {
      id_articolo: "A33",
      titolo: "Orologio da parete a forma di chitarra",
      descrizione: "Orologio da parete a forma di chitarra elettrica con corpo bianco, cassa rotonda e quadrante decorato con note musicali. Funzionante, ideale per cameretta o studio.",
      prezzo: 30,
      stato_conservazione: "Ottime condizioni",
      marca: "Bestyle",
      colore: "Bianco",
      data_pubblicazione: "2026-12-17",
      id_venditore: "U21",
      id_categoria: "C05",
      id_taglia: "T14",
      id_ordine: null
    },
    {
      id_articolo: "A34",
      titolo: "Uomini, viaggi e ingredienti — cucina napoletana",
      descrizione: "Libro «Uomini, viaggi e ingredienti» di Rino De Feo con racconti e ricette della tradizione napoletana. Copia autografata ma nuova, ISBN 9788898660926.",
      prezzo: 18,
      stato_conservazione: "Nuovo",
      marca: "Edizioni Napoli",
      colore: "Multicolore",
      data_pubblicazione: "2026-12-17",
      id_venditore: "U09",
      id_categoria: "C04",
      id_taglia: "T14",
      id_ordine: null
    },
    {
      id_articolo: "A35",
      titolo: "Manuale completo di fotografia",
      descrizione: "Manuale completo di fotografia con spiegazioni su tecnica, composizione e luce. Presenta qualche sottolineatura e appunto a matita, molto utile per chi inizia.",
      prezzo: 12,
      stato_conservazione: "Buone condizioni",
      marca: "Edizioni Tecniche",
      colore: "Multicolore",
      data_pubblicazione: "2026-12-17",
      id_venditore: "U19",
      id_categoria: "C04",
      id_taglia: "T14",
      id_ordine: null
    },
    {
      id_articolo: "A36",
      titolo: "Tagliere in teak artigianale con manico",
      descrizione: "Tagliere artigianale in teak massello con manico, dimensioni 48×20 cm e spessore circa 2 cm. Legno trattato a olio, perfetto per servire o per la cucina.",
      prezzo: 24,
      stato_conservazione: "Ottime condizioni",
      marca: "Artigianato",
      colore: "Legno",
      data_pubblicazione: "2026-12-17",
      id_venditore: "U21",
      id_categoria: "C05",
      id_taglia: "T14",
      id_ordine: null
    },
    {
      id_articolo: "A37",
      titolo: "Cornici portafoto in legno 38×52",
      descrizione: "Cornici portafoto in legno nuove, formato 38×52 cm, con vetro e supporto posteriore. Ideali per foto di famiglia o stampe: la coppia è pronta da regalare.",
      prezzo: 18,
      stato_conservazione: "Nuovo",
      marca: "Senza marca",
      colore: "Grigio scuro",
      data_pubblicazione: "2026-12-17",
      id_venditore: "U14",
      id_categoria: "C05",
      id_taglia: "T14",
      id_ordine: null
    },
    {
      id_articolo: "A38",
      titolo: "Sneakers On Running Cloudsurfer 7",
      descrizione: "On Running Cloudsurfer 7 bianche, grigie e nere con tecnologia CloudTec Phase. Taglia 43 (27,5 cm), condizioni generali buone e suola con normale segno d'uso.",
      prezzo: 68,
      stato_conservazione: "Buone condizioni",
      marca: "On Running",
      colore: "Bianco/Nero",
      data_pubblicazione: "2026-12-17",
      id_venditore: "U10",
      id_categoria: "C02",
      id_taglia: "T13",
      id_ordine: null
    },
    {
      id_articolo: "A39",
      titolo: "Borsa Marc Ellis in vera pelle",
      descrizione: "Elegante borsa firmata Marc Ellis in vera pelle nera con texture effetto rettile, tracolla regolabile e finiture metalliche. Capiente e sofisticata, poco usata.",
      prezzo: 55,
      stato_conservazione: "Ottime condizioni",
      marca: "Marc Ellis",
      colore: "Nero",
      data_pubblicazione: "2026-12-17",
      id_venditore: "U16",
      id_categoria: "C03",
      id_taglia: "T14",
      id_ordine: null
    }
  ];

  const foto = [];
  const conTerzaFoto = new Set(["A01", "A02", "A13", "A21", "A24", "A28", "A29", "A30", "A31", "A32"]);
  articoli.forEach((a) => {
    foto.push({
      id_articolo: a.id_articolo,
      numero: 1,
      url: `assets/img/prodotti/${a.id_articolo}-1.jpg`,
      didascalia: "Vista principale",
      copertina: true
    });
    foto.push({
      id_articolo: a.id_articolo,
      numero: 2,
      url: `assets/img/prodotti/${a.id_articolo}-2.jpg`,
      didascalia: "Dettaglio",
      copertina: false
    });
    if (conTerzaFoto.has(a.id_articolo)) {
      foto.push({
        id_articolo: a.id_articolo,
        numero: 3,
        url: `assets/img/prodotti/${a.id_articolo}-3.jpg`,
        didascalia: "Altra angolazione",
        copertina: false
      });
    }
  });

  const preferiti = [
    { id_utente: "U01", id_articolo: "A01", data_aggiunta: "2026-12-08" },
    { id_utente: "U01", id_articolo: "A02", data_aggiunta: "2026-12-10" },
    { id_utente: "U01", id_articolo: "A03", data_aggiunta: "2026-12-06" },
    { id_utente: "U01", id_articolo: "A08", data_aggiunta: "2026-12-09" },
    { id_utente: "U01", id_articolo: "A09", data_aggiunta: "2026-12-11" },
    { id_utente: "U01", id_articolo: "A24", data_aggiunta: "2026-12-07" },
    { id_utente: "U02", id_articolo: "A13", data_aggiunta: "2026-12-11" },
    { id_utente: "U02", id_articolo: "A16", data_aggiunta: "2026-12-10" },
    { id_utente: "U02", id_articolo: "A05", data_aggiunta: "2026-12-03" },
    { id_utente: "U03", id_articolo: "A13", data_aggiunta: "2026-12-09" },
    { id_utente: "U03", id_articolo: "A14", data_aggiunta: "2026-12-10" },
    { id_utente: "U03", id_articolo: "A02", data_aggiunta: "2026-12-04" },
    { id_utente: "U04", id_articolo: "A13", data_aggiunta: "2026-12-11" },
    { id_utente: "U04", id_articolo: "A02", data_aggiunta: "2026-12-07" },
    { id_utente: "U04", id_articolo: "A10", data_aggiunta: "2026-12-01" },
    { id_utente: "U05", id_articolo: "A14", data_aggiunta: "2026-12-07" },
    { id_utente: "U05", id_articolo: "A09", data_aggiunta: "2026-12-05" },
    { id_utente: "U06", id_articolo: "A14", data_aggiunta: "2026-12-08" },
    { id_utente: "U07", id_articolo: "A15", data_aggiunta: "2026-12-01" },
    { id_utente: "U07", id_articolo: "A08", data_aggiunta: "2026-12-02" },
    { id_utente: "U09", id_articolo: "A02", data_aggiunta: "2026-12-11" },
    { id_utente: "U09", id_articolo: "A14", data_aggiunta: "2026-12-09" },
    { id_utente: "U10", id_articolo: "A02", data_aggiunta: "2026-12-10" },
    { id_utente: "U10", id_articolo: "A12", data_aggiunta: "2026-12-08" },
    { id_utente: "U11", id_articolo: "A13", data_aggiunta: "2026-12-12" },
    { id_utente: "U11", id_articolo: "A21", data_aggiunta: "2026-12-07" },
    { id_utente: "U12", id_articolo: "A03", data_aggiunta: "2026-12-11" },
    { id_utente: "U12", id_articolo: "A14", data_aggiunta: "2026-12-06" },
    { id_utente: "U13", id_articolo: "A04", data_aggiunta: "2026-12-10" },
    { id_utente: "U13", id_articolo: "A20", data_aggiunta: "2026-12-09" },
    { id_utente: "U14", id_articolo: "A21", data_aggiunta: "2026-12-12" },
    { id_utente: "U14", id_articolo: "A15", data_aggiunta: "2026-12-05" },
    { id_utente: "U15", id_articolo: "A02", data_aggiunta: "2026-12-08" },
    { id_utente: "U15", id_articolo: "A16", data_aggiunta: "2026-12-11" },
    { id_utente: "U16", id_articolo: "A13", data_aggiunta: "2026-12-10" },
    { id_utente: "U16", id_articolo: "A12", data_aggiunta: "2026-12-04" },
    { id_utente: "U17", id_articolo: "A16", data_aggiunta: "2026-12-09" },
    { id_utente: "U17", id_articolo: "A19", data_aggiunta: "2026-12-07" },
    { id_utente: "U18", id_articolo: "A22", data_aggiunta: "2026-12-11" },
    { id_utente: "U18", id_articolo: "A14", data_aggiunta: "2026-12-08" },
    { id_utente: "U19", id_articolo: "A05", data_aggiunta: "2026-12-10" },
    { id_utente: "U19", id_articolo: "A13", data_aggiunta: "2026-12-06" },
    { id_utente: "U20", id_articolo: "A03", data_aggiunta: "2026-12-12" },
    { id_utente: "U20", id_articolo: "A04", data_aggiunta: "2026-12-09" },
    { id_utente: "U20", id_articolo: "A22", data_aggiunta: "2026-12-05" },
    { id_utente: "U21", id_articolo: "A18", data_aggiunta: "2026-12-08" },
    { id_utente: "U21", id_articolo: "A21", data_aggiunta: "2026-12-04" },
    { id_utente: "U22", id_articolo: "A08", data_aggiunta: "2026-12-11" },
    { id_utente: "U22", id_articolo: "A07", data_aggiunta: "2026-12-07" }
  ];

  const taglie_preferite = [
    { id_utente: "U01", id_taglia: "T03" },
    { id_utente: "U01", id_taglia: "T08" },
    { id_utente: "U02", id_taglia: "T04" },
    { id_utente: "U02", id_taglia: "T11" },
    { id_utente: "U03", id_taglia: "T03" },
    { id_utente: "U03", id_taglia: "T08" },
    { id_utente: "U04", id_taglia: "T04" },
    { id_utente: "U04", id_taglia: "T12" },
    { id_utente: "U05", id_taglia: "T02" },
    { id_utente: "U05", id_taglia: "T07" },
    { id_utente: "U06", id_taglia: "T05" },
    { id_utente: "U06", id_taglia: "T13" },
    { id_utente: "U07", id_taglia: "T03" },
    { id_utente: "U07", id_taglia: "T09" },
    { id_utente: "U09", id_taglia: "T03" },
    { id_utente: "U09", id_taglia: "T14" },
    { id_utente: "U10", id_taglia: "T09" },
    { id_utente: "U10", id_taglia: "T10" },
    { id_utente: "U11", id_taglia: "T14" },
    { id_utente: "U12", id_taglia: "T02" },
    { id_utente: "U12", id_taglia: "T03" },
    { id_utente: "U13", id_taglia: "T14" },
    { id_utente: "U14", id_taglia: "T14" },
    { id_utente: "U15", id_taglia: "T14" },
    { id_utente: "U16", id_taglia: "T06" },
    { id_utente: "U16", id_taglia: "T08" },
    { id_utente: "U17", id_taglia: "T04" },
    { id_utente: "U17", id_taglia: "T05" },
    { id_utente: "U18", id_taglia: "T03" },
    { id_utente: "U19", id_taglia: "T14" },
    { id_utente: "U20", id_taglia: "T02" },
    { id_utente: "U21", id_taglia: "T04" },
    { id_utente: "U22", id_taglia: "T01" },
    { id_utente: "U22", id_taglia: "T03" }
  ];

  const offerte = [
    { id_offerta: "OF01", id_utente: "U01", id_articolo: "A02", importo: 55, data_ora: "2026-12-10T18:30:00", stato: "in attesa" },
    { id_offerta: "OF02", id_utente: "U01", id_articolo: "A01", importo: 32, data_ora: "2026-12-11T09:15:00", stato: "in attesa" },
    { id_offerta: "OF03", id_utente: "U02", id_articolo: "A13", importo: 24, data_ora: "2026-12-11T12:40:00", stato: "in attesa" },
    { id_offerta: "OF04", id_utente: "U04", id_articolo: "A13", importo: 26, data_ora: "2026-12-11T16:05:00", stato: "in attesa" },
    { id_offerta: "OF05", id_utente: "U05", id_articolo: "A14", importo: 20, data_ora: "2026-12-12T08:20:00", stato: "rifiutata" },
    { id_offerta: "OF06", id_utente: "U03", id_articolo: "A16", importo: 38, data_ora: "2026-12-12T10:10:00", stato: "in attesa" },
    { id_offerta: "OF07", id_utente: "U01", id_articolo: "A08", importo: 18, data_ora: "2026-12-09T14:25:00", stato: "rifiutata" },
    { id_offerta: "OF08", id_utente: "U07", id_articolo: "A03", importo: 35, data_ora: "2026-12-08T11:00:00", stato: "in attesa" }
  ];

  const indirizzi = [
    { id_indirizzo: "I01", id_utente: "U01", intestatario: "Giulia Rossi", via: "Via delle Rose", civico: "14", cap: "47921", citta: "Rimini", provincia: "RN", paese: "Italia" },
    { id_indirizzo: "I02", id_utente: "U01", intestatario: "Giulia Rossi", via: "Via Flaminia", civico: "220", cap: "47923", citta: "Rimini", provincia: "RN", paese: "Italia" },
    { id_indirizzo: "I03", id_utente: "U02", intestatario: "Marco Bianchi", via: "Via Indipendenza", civico: "45", cap: "40121", citta: "Bologna", provincia: "BO", paese: "Italia" },
    { id_indirizzo: "I04", id_utente: "U03", intestatario: "Sara Conti", via: "Via Torino", civico: "18", cap: "20123", citta: "Milano", provincia: "MI", paese: "Italia" },
    { id_indirizzo: "I05", id_utente: "U04", intestatario: "Luca Ferrari", via: "Via Mazzini", civico: "7", cap: "37121", citta: "Verona", provincia: "VR", paese: "Italia" },
    { id_indirizzo: "I06", id_utente: "U05", intestatario: "Elena Greco", via: "Via dei Neri", civico: "22", cap: "50122", citta: "Firenze", provincia: "FI", paese: "Italia" },
    { id_indirizzo: "I07", id_utente: "U06", intestatario: "Davide Romano", via: "Corso Vittorio Emanuele II", civico: "68", cap: "10121", citta: "Torino", provincia: "TO", paese: "Italia" },
    { id_indirizzo: "I08", id_utente: "U07", intestatario: "Chiara Marino", via: "Via Cavour", civico: "31", cap: "48121", citta: "Ravenna", provincia: "RA", paese: "Italia" }
  ];

  const metodi_pagamento = [
    { id_metodo: "M01", id_utente: "U01", intestatario: "Giulia Rossi", predefinito: true },
    { id_metodo: "M02", id_utente: "U01", intestatario: "Giulia Rossi", predefinito: false },
    { id_metodo: "M03", id_utente: "U02", intestatario: "Marco Bianchi", predefinito: true },
    { id_metodo: "M04", id_utente: "U03", intestatario: "Sara Conti", predefinito: true },
    { id_metodo: "M05", id_utente: "U04", intestatario: "Luca Ferrari", predefinito: true },
    { id_metodo: "M06", id_utente: "U05", intestatario: "Elena Greco", predefinito: true },
    { id_metodo: "M07", id_utente: "U06", intestatario: "Davide Romano", predefinito: true },
    { id_metodo: "M08", id_utente: "U07", intestatario: "Chiara Marino", predefinito: true }
  ];

  const carte = [
    { id_metodo: "M01", circuito: "Visa", ultime4: "4242", scadenza_mese: 8, scadenza_anno: 2028 },
    { id_metodo: "M03", circuito: "Mastercard", ultime4: "8810", scadenza_mese: 3, scadenza_anno: 2029 },
    { id_metodo: "M05", circuito: "Visa", ultime4: "7319", scadenza_mese: 11, scadenza_anno: 2028 },
    { id_metodo: "M07", circuito: "Mastercard", ultime4: "5521", scadenza_mese: 6, scadenza_anno: 2027 }
  ];

  const paypal = [
    { id_metodo: "M02", email_paypal: "giulia.rossi@example.it" },
    { id_metodo: "M04", email_paypal: "sara.conti@example.it" },
    { id_metodo: "M06", email_paypal: "elena.greco@example.it" },
    { id_metodo: "M08", email_paypal: "chiara.marino@example.it" }
  ];

  const ordini = [
    { id_ordine: "O01", numero: "ORD-2026-1041", data_ordine: "2026-11-14", stato: "consegnato", id_acquirente: "U02", id_venditore: "U01", id_indirizzo: "I03" },
    { id_ordine: "O02", numero: "ORD-2026-1042", data_ordine: "2026-11-29", stato: "consegnato", id_acquirente: "U01", id_venditore: "U03", id_indirizzo: "I01" },
    { id_ordine: "O03", numero: "ORD-2026-1043", data_ordine: "2026-12-08", stato: "spedito", id_acquirente: "U04", id_venditore: "U02", id_indirizzo: "I05" },
    { id_ordine: "O04", numero: "ORD-2026-1044", data_ordine: "2026-12-12", stato: "in preparazione", id_acquirente: "U01", id_venditore: "U05", id_indirizzo: "I01" },
    { id_ordine: "O05", numero: "ORD-2026-1045", data_ordine: "2026-12-04", stato: "consegnato", id_acquirente: "U06", id_venditore: "U07", id_indirizzo: "I07" },
    { id_ordine: "O06", numero: "ORD-2026-1046", data_ordine: "2026-12-06", stato: "consegnato", id_acquirente: "U03", id_venditore: "U06", id_indirizzo: "I04" },
    { id_ordine: "O07", numero: "ORD-2026-1047", data_ordine: "2026-12-06", stato: "consegnato", id_acquirente: "U05", id_venditore: "U04", id_indirizzo: "I06" },
    { id_ordine: "O08", numero: "ORD-2026-1048", data_ordine: "2026-12-05", stato: "consegnato", id_acquirente: "U01", id_venditore: "U03", id_indirizzo: "I01" }
  ];

  const pagamenti = [
    { id_pagamento: "P01", id_ordine: "O01", id_metodo: "M03", importo: 15.9, data_ora: "2026-11-14T10:12:00", stato: "completato" },
    { id_pagamento: "P02", id_ordine: "O02", id_metodo: "M01", importo: 44.5, data_ora: "2026-11-29T15:30:00", stato: "completato" },
    { id_pagamento: "P03", id_ordine: "O03", id_metodo: "M05", importo: 58.9, data_ora: "2026-12-08T09:05:00", stato: "completato" },
    { id_pagamento: "P04", id_ordine: "O04", id_metodo: "M02", importo: 19.9, data_ora: "2026-12-12T19:42:00", stato: "completato" },
    { id_pagamento: "P05", id_ordine: "O05", id_metodo: "M07", importo: 60.9, data_ora: "2026-12-04T11:20:00", stato: "completato" },
    { id_pagamento: "P06", id_ordine: "O06", id_metodo: "M04", importo: 134.9, data_ora: "2026-12-06T17:15:00", stato: "completato" },
    { id_pagamento: "P07", id_ordine: "O07", id_metodo: "M06", importo: 91.5, data_ora: "2026-12-06T08:50:00", stato: "completato" },
    { id_pagamento: "P08", id_ordine: "O08", id_metodo: "M01", importo: 33.9, data_ora: "2026-12-05T13:05:00", stato: "completato" }
  ];

  const spedizioni = [
    { id_spedizione: "S01", id_ordine: "O01", corriere: "BRT", codice_tracking: "BRT-8842-1190", data_spedizione: "2026-11-15", data_consegna: "2026-11-18", stato: "Consegnato", costo: 5.9 },
    { id_spedizione: "S02", id_ordine: "O02", corriere: "GLS", codice_tracking: "GLS-5510-2298", data_spedizione: "2026-11-30", data_consegna: "2026-12-03", stato: "Consegnato", costo: 5.5 },
    { id_spedizione: "S03", id_ordine: "O03", corriere: "DHL", codice_tracking: "DHL-7720-1045", data_spedizione: "2026-12-09", data_consegna: null, stato: "In transito", costo: 6.9 },
    { id_spedizione: "S04", id_ordine: "O04", corriere: "GLS", codice_tracking: null, data_spedizione: null, data_consegna: null, stato: "In preparazione", costo: 4.9 },
    { id_spedizione: "S05", id_ordine: "O05", corriere: "BRT", codice_tracking: "BRT-2291-5570", data_spedizione: "2026-12-05", data_consegna: "2026-12-10", stato: "Consegnato", costo: 5.9 },
    { id_spedizione: "S06", id_ordine: "O06", corriere: "DHL", codice_tracking: "DHL-6630-8821", data_spedizione: "2026-12-07", data_consegna: "2026-12-11", stato: "Consegnato", costo: 14.9 },
    { id_spedizione: "S07", id_ordine: "O07", corriere: "GLS", codice_tracking: "GLS-1180-7743", data_spedizione: "2026-12-07", data_consegna: "2026-12-10", stato: "Consegnato", costo: 6.5 },
    { id_spedizione: "S08", id_ordine: "O08", corriere: "GLS", codice_tracking: "GLS-9921-4402", data_spedizione: "2026-12-06", data_consegna: "2026-12-09", stato: "Consegnato", costo: 5.9 }
  ];

  const recensioni = [
    { id_recensione: "R01", id_autore: "U02", id_ordine: "O01", voto: 5, testo: "Cappellino perfetto, spedizione rapidissima!", data_recensione: "2026-11-19" },
    { id_recensione: "R02", id_autore: "U01", id_ordine: "O02", voto: 5, testo: "Giacca bellissima, ancora meglio dal vivo. Sara è super gentile!", data_recensione: "2026-12-04" },
    { id_recensione: "R03", id_autore: "U06", id_ordine: "O05", voto: 4, testo: "Bella borsa, piccolo ritardo ma ne valeva la pena.", data_recensione: "2026-12-12" },
    { id_recensione: "R04", id_autore: "U03", id_ordine: "O06", voto: 5, testo: "Poltrona stupenda, imballata benissimo.", data_recensione: "2026-12-13" },
    { id_recensione: "R05", id_autore: "U05", id_ordine: "O07", voto: 5, testo: "Orologio tenuto benissimo, venditore affidabile.", data_recensione: "2026-12-11" },
    { id_recensione: "R06", id_autore: "U01", id_ordine: "O08", voto: 5, testo: "Pacco doppio arrivato in perfette condizioni. Consigliata!", data_recensione: "2026-12-10" }
  ];

  return {
    versione: 3,
    utenti,
    categorie,
    taglie,
    articoli,
    foto,
    preferiti,
    taglie_preferite,
    offerte,
    ordini,
    indirizzi,
    metodi_pagamento,
    carte,
    paypal,
    pagamenti,
    spedizioni,
    recensioni
  };
})();

/* ==========================================================================
   Metadati delle entità per la sezione "Database" dell'app e per la documentazione
   ========================================================================== */
window.CIRCOLA_SCHEMA = {
  entita: [
    {
      id: "utenti",
      nome: "Utente",
      tipo: "Entità",
      icona: "i-user",
      descrizione: "Chi usa la piattaforma: può vendere, acquistare, fare offerte e recensire. La password non è mai salvata in chiaro: si memorizza l'hash SHA-256 con un sale diverso per ogni utente.",
      colonne: [
        { k: "id_utente", etichetta: "id_utente", chiave: "PK" },
        { k: "username", etichetta: "username", nota: "UNIQUE" },
        { k: "email", etichetta: "email", nota: "UNIQUE" },
        { k: "password_hash", etichetta: "password_hash" },
        { k: "nome", etichetta: "nome" },
        { k: "cognome", etichetta: "cognome" },
        { k: "citta", etichetta: "citta" },
        { k: "data_iscrizione", etichetta: "data_iscrizione" },
        { k: "bio", etichetta: "bio" },
        { k: "foto_profilo", etichetta: "foto_profilo", nota: "opzionale" }
      ]
    },
    {
      id: "articoli",
      nome: "Articolo",
      tipo: "Entità",
      icona: "i-tag",
      descrizione: "Ogni annuncio pubblicato da un utente. Un articolo è disponibile finché non viene collegato a un ordine (id_ordine nullo).",
      colonne: [
        { k: "id_articolo", etichetta: "id_articolo", chiave: "PK" },
        { k: "titolo", etichetta: "titolo" },
        { k: "descrizione", etichetta: "descrizione" },
        { k: "prezzo", etichetta: "prezzo" },
        { k: "stato_conservazione", etichetta: "stato_conservazione" },
        { k: "marca", etichetta: "marca" },
        { k: "colore", etichetta: "colore" },
        { k: "data_pubblicazione", etichetta: "data_pubblicazione" },
        { k: "id_venditore", etichetta: "id_venditore", chiave: "FK", nota: "→ Utente" },
        { k: "id_categoria", etichetta: "id_categoria", chiave: "FK", nota: "→ Categoria" },
        { k: "id_taglia", etichetta: "id_taglia", chiave: "FK", nota: "→ Taglia" },
        { k: "id_ordine", etichetta: "id_ordine", chiave: "FK", nota: "→ Ordine (relazione contiene)" }
      ]
    },
    {
      id: "foto",
      nome: "Foto",
      tipo: "Entità debole",
      icona: "i-camera",
      descrizione: "Entità debole identificata da Articolo tramite la relazione «possiede». La chiave è composta da (id_articolo, numero).",
      colonne: [
        { k: "id_articolo", etichetta: "id_articolo", chiave: "PK, FK", nota: "→ Articolo" },
        { k: "numero", etichetta: "numero", chiave: "PK", nota: "chiave parziale" },
        { k: "url", etichetta: "url" },
        { k: "didascalia", etichetta: "didascalia" },
        { k: "copertina", etichetta: "copertina" }
      ]
    },
    {
      id: "categorie",
      nome: "Categoria",
      tipo: "Entità",
      icona: "i-grid",
      descrizione: "Raggruppa gli articoli per tipo (Abbigliamento, Scarpe, Accessori, Libri, Casa & Design).",
      colonne: [
        { k: "id_categoria", etichetta: "id_categoria", chiave: "PK" },
        { k: "nome", etichetta: "nome", nota: "UNIQUE" },
        { k: "descrizione", etichetta: "descrizione" },
        { k: "icona", etichetta: "icona" }
      ]
    },
    {
      id: "taglie",
      nome: "Taglia",
      tipo: "Entità",
      icona: "i-ruler",
      descrizione: "Taglie a lettere, numeriche o «Unica» per libri, accessori e arredi.",
      colonne: [
        { k: "id_taglia", etichetta: "id_taglia", chiave: "PK" },
        { k: "etichetta", etichetta: "etichetta", nota: "UNIQUE" },
        { k: "sistema", etichetta: "sistema" },
        { k: "ordine", etichetta: "ordine" }
      ]
    },
    {
      id: "preferiti",
      nome: "Preferito",
      tipo: "Relazione N:M",
      icona: "i-heart",
      descrizione: "Relazione molti-a-molti «preferisce» tra Utente e Articolo, con l'attributo data_aggiunta. Nel modello logico diventa una tabella con chiave composta.",
      colonne: [
        { k: "id_utente", etichetta: "id_utente", chiave: "PK, FK", nota: "→ Utente" },
        { k: "id_articolo", etichetta: "id_articolo", chiave: "PK, FK", nota: "→ Articolo" },
        { k: "data_aggiunta", etichetta: "data_aggiunta" }
      ]
    },
    {
      id: "offerte",
      nome: "Offerta",
      tipo: "Relazione N:M",
      icona: "i-hand-coins",
      descrizione: "Relazione molti-a-molti «offerta» tra Utente e Articolo, con attributi importo, data_ora e stato. Per comodità l'app usa anche una chiave surrogata id_offerta.",
      colonne: [
        { k: "id_offerta", etichetta: "id_offerta", chiave: "PK", nota: "surrogata" },
        { k: "id_utente", etichetta: "id_utente", chiave: "FK", nota: "→ Utente (offerente)" },
        { k: "id_articolo", etichetta: "id_articolo", chiave: "FK", nota: "→ Articolo" },
        { k: "importo", etichetta: "importo" },
        { k: "data_ora", etichetta: "data_ora" },
        { k: "stato", etichetta: "stato" }
      ]
    },
    {
      id: "taglie_preferite",
      nome: "Taglia preferita",
      tipo: "Relazione N:M",
      icona: "i-sparkles",
      descrizione: "Relazione molti-a-molti tra Utente e Taglia: ogni utente indica le taglie che gli interessano.",
      colonne: [
        { k: "id_utente", etichetta: "id_utente", chiave: "PK, FK", nota: "→ Utente" },
        { k: "id_taglia", etichetta: "id_taglia", chiave: "PK, FK", nota: "→ Taglia" }
      ]
    },
    {
      id: "ordini",
      nome: "Ordine",
      tipo: "Entità",
      icona: "i-package",
      descrizione: "Un acquisto concluso. Ha un acquirente, un venditore e un indirizzo di spedizione; può contenere più articoli e il totale è derivato.",
      colonne: [
        { k: "id_ordine", etichetta: "id_ordine", chiave: "PK" },
        { k: "numero", etichetta: "numero", nota: "UNIQUE" },
        { k: "data_ordine", etichetta: "data_ordine" },
        { k: "stato", etichetta: "stato" },
        { k: "id_acquirente", etichetta: "id_acquirente", chiave: "FK", nota: "→ Utente" },
        { k: "id_venditore", etichetta: "id_venditore", chiave: "FK", nota: "→ Utente" },
        { k: "id_indirizzo", etichetta: "id_indirizzo", chiave: "FK", nota: "→ Indirizzo" }
      ]
    },
    {
      id: "indirizzi",
      nome: "Indirizzo",
      tipo: "Entità",
      icona: "i-map-pin",
      descrizione: "Indirizzi di spedizione registrati da un utente. Ogni ordine è spedito a uno di questi indirizzi.",
      colonne: [
        { k: "id_indirizzo", etichetta: "id_indirizzo", chiave: "PK" },
        { k: "id_utente", etichetta: "id_utente", chiave: "FK", nota: "→ Utente" },
        { k: "intestatario", etichetta: "intestatario" },
        { k: "via", etichetta: "via" },
        { k: "civico", etichetta: "civico" },
        { k: "cap", etichetta: "cap" },
        { k: "citta", etichetta: "citta" },
        { k: "provincia", etichetta: "provincia" },
        { k: "paese", etichetta: "paese" }
      ]
    },
    {
      id: "spedizioni",
      nome: "Spedizione",
      tipo: "Entità",
      icona: "i-truck",
      descrizione: "Spedizione fisica di un ordine: corriere, codice di tracking, date, stato e costo. Relazione 1:1 con Ordine.",
      colonne: [
        { k: "id_spedizione", etichetta: "id_spedizione", chiave: "PK" },
        { k: "id_ordine", etichetta: "id_ordine", chiave: "FK", nota: "UNIQUE → Ordine" },
        { k: "corriere", etichetta: "corriere" },
        { k: "codice_tracking", etichetta: "codice_tracking" },
        { k: "data_spedizione", etichetta: "data_spedizione" },
        { k: "data_consegna", etichetta: "data_consegna" },
        { k: "stato", etichetta: "stato" },
        { k: "costo", etichetta: "costo" }
      ]
    },
    {
      id: "pagamenti",
      nome: "Pagamento",
      tipo: "Entità",
      icona: "i-credit-card",
      descrizione: "Pagamento di un ordine: importo, data, stato e metodo utilizzato. Relazione 1:1 con Ordine.",
      colonne: [
        { k: "id_pagamento", etichetta: "id_pagamento", chiave: "PK" },
        { k: "id_ordine", etichetta: "id_ordine", chiave: "FK", nota: "UNIQUE → Ordine" },
        { k: "id_metodo", etichetta: "id_metodo", chiave: "FK", nota: "→ MetodoPagamento" },
        { k: "importo", etichetta: "importo" },
        { k: "data_ora", etichetta: "data_ora" },
        { k: "stato", etichetta: "stato" }
      ]
    },
    {
      id: "metodi_pagamento",
      nome: "MetodoPagamento",
      tipo: "Generalizzazione",
      icona: "i-wallet",
      descrizione: "Superclasse della generalizzazione totale ed esclusiva con le sottoclassi Carta e PayPal. Contiene gli attributi comuni.",
      colonne: [
        { k: "id_metodo", etichetta: "id_metodo", chiave: "PK" },
        { k: "id_utente", etichetta: "id_utente", chiave: "FK", nota: "→ Utente" },
        { k: "intestatario", etichetta: "intestatario" },
        { k: "predefinito", etichetta: "predefinito" }
      ]
    },
    {
      id: "carte",
      nome: "Carta",
      tipo: "Sottoclasse",
      icona: "i-credit-card",
      descrizione: "Sottoclasse di MetodoPagamento per le carte di credito o debito. Eredita la chiave id_metodo.",
      colonne: [
        { k: "id_metodo", etichetta: "id_metodo", chiave: "PK, FK", nota: "→ MetodoPagamento" },
        { k: "circuito", etichetta: "circuito" },
        { k: "ultime4", etichetta: "ultime4" },
        { k: "scadenza_mese", etichetta: "scadenza_mese" },
        { k: "scadenza_anno", etichetta: "scadenza_anno" }
      ]
    },
    {
      id: "paypal",
      nome: "PayPal",
      tipo: "Sottoclasse",
      icona: "i-wallet",
      descrizione: "Sottoclasse di MetodoPagamento per i conti PayPal. Eredita la chiave id_metodo.",
      colonne: [
        { k: "id_metodo", etichetta: "id_metodo", chiave: "PK, FK", nota: "→ MetodoPagamento" },
        { k: "email_paypal", etichetta: "email_paypal" }
      ]
    },
    {
      id: "recensioni",
      nome: "Recensione",
      tipo: "Entità",
      icona: "i-star",
      descrizione: "Recensione lasciata dall'acquirente dopo la consegna. È collegata a un ordine (1:1) e a un utente autore (1:N).",
      colonne: [
        { k: "id_recensione", etichetta: "id_recensione", chiave: "PK" },
        { k: "id_autore", etichetta: "id_autore", chiave: "FK", nota: "→ Utente" },
        { k: "id_ordine", etichetta: "id_ordine", chiave: "FK", nota: "UNIQUE → Ordine" },
        { k: "voto", etichetta: "voto" },
        { k: "testo", etichetta: "testo" },
        { k: "data_recensione", etichetta: "data_recensione" }
      ]
    }
  ]
};
