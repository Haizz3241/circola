/* ==========================================================================
   Riuso — livello di accesso ai dati
   --------------------------------------------------------------------------
   I dati vengono salvati nel browser (localStorage) e restano disponibili
   anche offline. Le funzioni qui sotto rispecchiano entità e relazioni del
   diagramma E/R: ogni scrittura modifica le tabelle coerenti con il modello.
   ========================================================================== */

(function () {
  "use strict";

  const DB_KEY = "riuso_db_v1";
  const SESSION_KEY = "riuso_sessione_v1";
  const clone = (obj) => JSON.parse(JSON.stringify(obj));
  let state = null;

  /* ---------- utilità date ---------- */
  const pad2 = (n) => String(n).padStart(2, "0");

  function todayISO() {
    const d = new Date();
    return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
  }

  function nowISO() {
    const d = new Date();
    return `${todayISO()}T${pad2(d.getHours())}:${pad2(d.getMinutes())}:${pad2(d.getSeconds())}`;
  }

  function parseData(str) {
    if (!str) return null;
    const [datePart, timePart] = String(str).split("T");
    const [y, m, d] = datePart.split("-").map(Number);
    if (timePart) {
      const [hh, mm, ss] = timePart.split(":").map(Number);
      return new Date(y, m - 1, d, hh || 0, mm || 0, ss || 0);
    }
    return new Date(y, m - 1, d);
  }

  /* ---------- normalizzazione testo ---------- */
  function norm(str) {
    return String(str || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
  }

  /* ---------- persistenza ---------- */
  function save() {
    try {
      localStorage.setItem(DB_KEY, JSON.stringify(state));
    } catch (err) {
      throw new Error("Spazio di archiviazione pieno: prova a rimuovere qualche foto caricata o reimposta i dati demo.");
    }
  }

  function reset() {
    state = clone(window.RIUSO_SEED);
    save();
    try {
      localStorage.setItem(SESSION_KEY, JSON.stringify({ id_utente: "U01" }));
    } catch (err) {
      /* la sessione predefinita resta U01 anche senza localStorage */
    }
    return state;
  }

  function load() {
    try {
      const raw = localStorage.getItem(DB_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.versione === 1 && Array.isArray(parsed.articoli) && Array.isArray(parsed.utenti)) {
          state = parsed;
          return;
        }
      }
    } catch (err) {
      /* dati corrotti: si riparte dai dati demo */
    }
    reset();
  }

  function ensureLoaded() {
    if (!state) load();
  }

  function getState() {
    ensureLoaded();
    return state;
  }

  /* ---------- sessione (account demo) ---------- */
  function getCurrentUserId() {
    ensureLoaded();
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      if (raw) {
        const s = JSON.parse(raw);
        if (s && state.utenti.some((u) => u.id_utente === s.id_utente)) return s.id_utente;
      }
    } catch (err) {
      /* ignora */
    }
    return "U01";
  }

  function setCurrentUserId(id) {
    ensureLoaded();
    if (!state.utenti.some((u) => u.id_utente === id)) throw new Error("Utente non trovato.");
    localStorage.setItem(SESSION_KEY, JSON.stringify({ id_utente: id }));
    return id;
  }

  /* ---------- generatori di chiavi ---------- */
  function nextId(prefix, collection, key, width = 2) {
    let max = 0;
    const re = new RegExp("^" + prefix + "(\\d+)$");
    collection.forEach((item) => {
      const m = String(item[key]).match(re);
      if (m) max = Math.max(max, parseInt(m[1], 10));
    });
    return prefix + String(max + 1).padStart(width, "0");
  }

  function nextNumeroOrdine() {
    let max = 1040;
    state.ordini.forEach((o) => {
      const m = String(o.numero).match(/-(\d+)$/);
      if (m) max = Math.max(max, parseInt(m[1], 10));
    });
    return "ORD-2026-" + (max + 1);
  }

  function nextTracking(corriere) {
    const rnd = () => String(Math.floor(1000 + Math.random() * 9000));
    return `${corriere}-${rnd()}-${rnd()}`;
  }

  const round2 = (n) => Math.round((Number(n) + Number.EPSILON) * 100) / 100;

  function costoSpedizione(subtotale) {
    if (subtotale >= 100) return 14.9;
    if (subtotale >= 50) return 6.9;
    if (subtotale >= 20) return 5.9;
    return 4.9;
  }

  /* ======================================================================
     LETTURE (equivalgono a query SELECT con JOIN)
     ====================================================================== */

  const utente = (id) => state.utenti.find((u) => u.id_utente === id) || null;
  const categoria = (id) => state.categorie.find((c) => c.id_categoria === id) || null;
  const taglia = (id) => state.taglie.find((t) => t.id_taglia === id) || null;
  const articolo = (id) => state.articoli.find((a) => a.id_articolo === id) || null;
  const ordine = (id) => state.ordini.find((o) => o.id_ordine === id) || null;
  const indirizzo = (id) => state.indirizzi.find((i) => i.id_indirizzo === id) || null;

  function fotoDi(idArticolo) {
    return state.foto
      .filter((f) => f.id_articolo === idArticolo)
      .sort((a, b) => a.numero - b.numero);
  }

  function copertinaDi(idArticolo) {
    const foto = fotoDi(idArticolo);
    return (foto.find((f) => f.copertina) || foto[0] || {}).url || "";
  }

  function thumbDi(idArticolo) {
    const a = articolo(idArticolo);
    if (!a) return "";
    const cover = copertinaDi(idArticolo);
    if (cover.startsWith("data:")) return cover;
    return `assets/img/prodotti/${idArticolo}-t.jpg`;
  }

  function disponibile(a) {
    return !!a && !a.id_ordine;
  }

  function articoliDisponibili() {
    return state.articoli.filter(disponibile);
  }

  function articoliDiVenditore(idUtente, soloDisponibili = false) {
    return state.articoli
      .filter((a) => a.id_venditore === idUtente && (!soloDisponibili || disponibile(a)))
      .sort((a, b) => (a.data_pubblicazione < b.data_pubblicazione ? 1 : a.data_pubblicazione > b.data_pubblicazione ? -1 : b.id_articolo.localeCompare(a.id_articolo)));
  }

  function articoliDiOrdine(idOrdine) {
    return state.articoli.filter((a) => a.id_ordine === idOrdine);
  }

  function spedizioneDiOrdine(idOrdine) {
    return state.spedizioni.find((s) => s.id_ordine === idOrdine) || null;
  }

  function pagamentoDiOrdine(idOrdine) {
    return state.pagamenti.find((p) => p.id_ordine === idOrdine) || null;
  }

  function recensioneDiOrdine(idOrdine) {
    return state.recensioni.find((r) => r.id_ordine === idOrdine) || null;
  }

  function cartaDiMetodo(idMetodo) {
    return state.carte.find((c) => c.id_metodo === idMetodo) || null;
  }

  function paypalDiMetodo(idMetodo) {
    return state.paypal.find((p) => p.id_metodo === idMetodo) || null;
  }

  function metodo(idMetodo) {
    const base = state.metodi_pagamento.find((m) => m.id_metodo === idMetodo);
    if (!base) return null;
    const carta = cartaDiMetodo(idMetodo);
    const pp = paypalDiMetodo(idMetodo);
    let tipo = "Metodo";
    let etichetta = "Metodo di pagamento";
    let dettaglio = "";
    if (carta) {
      tipo = "Carta";
      etichetta = `${carta.circuito} •••• ${carta.ultime4}`;
      dettaglio = `Scade ${pad2(carta.scadenza_mese)}/${carta.scadenza_anno}`;
    } else if (pp) {
      tipo = "PayPal";
      etichetta = "PayPal";
      dettaglio = pp.email_paypal;
    }
    return { ...base, tipo, etichetta, dettaglio, carta, paypal: pp };
  }

  function metodiDi(idUtente) {
    return state.metodi_pagamento
      .filter((m) => m.id_utente === idUtente)
      .map((m) => metodo(m.id_metodo))
      .sort((a, b) => Number(b.predefinito) - Number(a.predefinito) || a.id_metodo.localeCompare(b.id_metodo));
  }

  function indirizziDi(idUtente) {
    return state.indirizzi.filter((i) => i.id_utente === idUtente);
  }

  function totaleOrdine(idOrdine) {
    const articoli = articoliDiOrdine(idOrdine);
    const sped = spedizioneDiOrdine(idOrdine);
    const subtotale = articoli.reduce((somma, a) => somma + Number(a.prezzo), 0);
    const spedizione = sped ? Number(sped.costo) : 0;
    return { subtotale: round2(subtotale), spedizione: round2(spedizione), totale: round2(subtotale + spedizione) };
  }

  function ordiniDi(idUtente) {
    const ordina = (a, b) => {
      if (a.data_ordine !== b.data_ordine) return a.data_ordine < b.data_ordine ? 1 : -1;
      return b.id_ordine.localeCompare(a.id_ordine);
    };
    return {
      acquisti: state.ordini.filter((o) => o.id_acquirente === idUtente).sort(ordina),
      vendite: state.ordini.filter((o) => o.id_venditore === idUtente).sort(ordina)
    };
  }

  /* Recensioni ricevute da un venditore: Recensione → Ordine → Utente venditore */
  function recensioniDiVenditore(idVenditore) {
    const risultato = [];
    state.ordini.forEach((o) => {
      if (o.id_venditore !== idVenditore) return;
      const rec = recensioneDiOrdine(o.id_ordine);
      if (!rec) return;
      risultato.push({
        ...rec,
        ordine: o,
        autore: utente(rec.id_autore),
        articoli: articoliDiOrdine(o.id_ordine)
      });
    });
    return risultato.sort((a, b) => (a.data_recensione < b.data_recensione ? 1 : -1));
  }

  function valutazioneVenditore(idVenditore) {
    const rec = recensioniDiVenditore(idVenditore);
    if (!rec.length) return { media: null, conteggio: 0 };
    const media = rec.reduce((s, r) => s + Number(r.voto), 0) / rec.length;
    return { media: Math.round(media * 10) / 10, conteggio: rec.length };
  }

  function preferitiDi(idUtente) {
    return state.preferiti
      .filter((p) => p.id_utente === idUtente)
      .map((p) => ({ ...p, articolo: articolo(p.id_articolo) }))
      .filter((p) => p.articolo)
      .sort((a, b) => (a.data_aggiunta < b.data_aggiunta ? 1 : -1));
  }

  function isPreferito(idUtente, idArticolo) {
    return state.preferiti.some((p) => p.id_utente === idUtente && p.id_articolo === idArticolo);
  }

  function conteggioPreferiti(idArticolo) {
    return state.preferiti.filter((p) => p.id_articolo === idArticolo).length;
  }

  function tagliePreferiteDi(idUtente) {
    const ids = state.taglie_preferite.filter((t) => t.id_utente === idUtente).map((t) => t.id_taglia);
    return state.taglie.filter((t) => ids.includes(t.id_taglia)).sort((a, b) => a.ordine - b.ordine);
  }

  function isTagliaPreferita(idUtente, idTaglia) {
    return state.taglie_preferite.some((t) => t.id_utente === idUtente && t.id_taglia === idTaglia);
  }

  function offerteInviate(idUtente) {
    return state.offerte
      .filter((o) => o.id_utente === idUtente)
      .map((o) => {
        const art = articolo(o.id_articolo);
        return { ...o, articolo: art, venditore: art ? utente(art.id_venditore) : null };
      })
      .sort((a, b) => (a.data_ora < b.data_ora ? 1 : -1));
  }

  function offerteRicevute(idUtente) {
    return state.offerte
      .filter((o) => {
        const art = articolo(o.id_articolo);
        return art && art.id_venditore === idUtente;
      })
      .map((o) => ({ ...o, articolo: articolo(o.id_articolo), offerente: utente(o.id_utente) }))
      .sort((a, b) => (a.data_ora < b.data_ora ? 1 : -1));
  }

  function offertaInAttesa(idUtente, idArticolo) {
    return (
      state.offerte.find(
        (o) => o.id_utente === idUtente && o.id_articolo === idArticolo && o.stato === "in attesa"
      ) || null
    );
  }

  function offertePerArticolo(idArticolo) {
    return state.offerte.filter((o) => o.id_articolo === idArticolo);
  }

  /* Ricerca e filtri sugli articoli disponibili */
  function cerca(filtri = {}) {
    const q = norm(filtri.q || "").trim();
    const termini = q ? q.split(/\s+/).filter(Boolean) : [];
    const cat = filtri.cat || "";
    const tagliaId = filtri.taglia || "";
    const condizione = filtri.condizione || "";
    const min = filtri.min === "" || filtri.min === null || filtri.min === undefined ? null : Number(filtri.min);
    const max = filtri.max === "" || filtri.max === null || filtri.max === undefined ? null : Number(filtri.max);
    const ordina = filtri.ordina || "recenti";

    let lista = articoliDisponibili().filter((a) => {
      if (cat && a.id_categoria !== cat) return false;
      if (tagliaId && a.id_taglia !== tagliaId) return false;
      if (condizione && a.stato_conservazione !== condizione) return false;
      if (min !== null && !Number.isNaN(min) && a.prezzo < min) return false;
      if (max !== null && !Number.isNaN(max) && a.prezzo > max) return false;
      if (termini.length) {
        const c = categoria(a.id_categoria);
        const t = taglia(a.id_taglia);
        const v = utente(a.id_venditore);
        const testo = norm(
          [a.titolo, a.descrizione, a.marca, a.colore, c ? c.nome : "", t ? t.etichetta : "", v ? `${v.username} ${v.nome} ${v.cognome} ${v.citta}` : ""].join(" ")
        );
        if (!termini.every((term) => testo.includes(term))) return false;
      }
      return true;
    });

    const dataOrd = (a) => `${a.data_pubblicazione}|${a.id_articolo}`;
    if (ordina === "prezzo-asc") lista.sort((a, b) => a.prezzo - b.prezzo || dataOrd(b).localeCompare(dataOrd(a)));
    else if (ordina === "prezzo-desc") lista.sort((a, b) => b.prezzo - a.prezzo || dataOrd(b).localeCompare(dataOrd(a)));
    else if (ordina === "preferiti") lista.sort((a, b) => conteggioPreferiti(b.id_articolo) - conteggioPreferiti(a.id_articolo) || dataOrd(b).localeCompare(dataOrd(a)));
    else lista.sort((a, b) => dataOrd(b).localeCompare(dataOrd(a)));

    return lista;
  }

  function articoliCorrelati(a, limite = 4) {
    return articoliDisponibili()
      .filter((x) => x.id_articolo !== a.id_articolo && x.id_categoria === a.id_categoria)
      .sort((x, y) => (x.data_pubblicazione < y.data_pubblicazione ? 1 : -1))
      .slice(0, limite);
  }

  /* Conteggi per la pagina Database */
  function statisticheTabelle() {
    return {
      utenti: state.utenti.length,
      categorie: state.categorie.length,
      taglie: state.taglie.length,
      articoli: state.articoli.length,
      foto: state.foto.length,
      preferiti: state.preferiti.length,
      taglie_preferite: state.taglie_preferite.length,
      offerte: state.offerte.length,
      ordini: state.ordini.length,
      indirizzi: state.indirizzi.length,
      metodi_pagamento: state.metodi_pagamento.length,
      carte: state.carte.length,
      paypal: state.paypal.length,
      pagamenti: state.pagamenti.length,
      spedizioni: state.spedizioni.length,
      recensioni: state.recensioni.length
    };
  }

  /* ======================================================================
     SCRITTURE (equivalgono a INSERT / UPDATE / DELETE)
     ====================================================================== */

  function togglePreferito(idArticolo) {
    ensureLoaded();
    const idUtente = getCurrentUserId();
    const idx = state.preferiti.findIndex((p) => p.id_utente === idUtente && p.id_articolo === idArticolo);
    let aggiunto;
    if (idx >= 0) {
      state.preferiti.splice(idx, 1);
      aggiunto = false;
    } else {
      state.preferiti.push({ id_utente: idUtente, id_articolo: idArticolo, data_aggiunta: todayISO() });
      aggiunto = true;
    }
    save();
    return aggiunto;
  }

  function toggleTagliaPreferita(idTaglia) {
    ensureLoaded();
    const idUtente = getCurrentUserId();
    const idx = state.taglie_preferite.findIndex((t) => t.id_utente === idUtente && t.id_taglia === idTaglia);
    let aggiunta;
    if (idx >= 0) {
      state.taglie_preferite.splice(idx, 1);
      aggiunta = false;
    } else {
      state.taglie_preferite.push({ id_utente: idUtente, id_taglia: idTaglia });
      aggiunta = true;
    }
    save();
    return aggiunta;
  }

  function creaOfferta(idArticolo, importo) {
    ensureLoaded();
    const idUtente = getCurrentUserId();
    const art = articolo(idArticolo);
    const valore = round2(importo);
    if (!art) throw new Error("Articolo non trovato.");
    if (!disponibile(art)) throw new Error("Questo articolo non è più disponibile.");
    if (art.id_venditore === idUtente) throw new Error("Non puoi fare un'offerta su un tuo annuncio.");
    if (!(valore > 0)) throw new Error("Inserisci un importo valido.");
    if (valore >= Number(art.prezzo)) throw new Error("L'offerta deve essere inferiore al prezzo richiesto.");
    if (offertaInAttesa(idUtente, idArticolo)) throw new Error("Hai già un'offerta in attesa per questo articolo.");
    const off = {
      id_offerta: nextId("OF", state.offerte, "id_offerta"),
      id_utente: idUtente,
      id_articolo: idArticolo,
      importo: valore,
      data_ora: nowISO(),
      stato: "in attesa"
    };
    state.offerte.push(off);
    save();
    return off;
  }

  function rifiutaOfferta(idOfferta) {
    ensureLoaded();
    const off = state.offerte.find((o) => o.id_offerta === idOfferta);
    if (!off || off.stato !== "in attesa") throw new Error("Offerta non più valida.");
    const art = articolo(off.id_articolo);
    if (!art || art.id_venditore !== getCurrentUserId()) throw new Error("Solo il venditore può rifiutare questa offerta.");
    off.stato = "rifiutata";
    save();
    return off;
  }

  function ritiraOfferta(idOfferta) {
    ensureLoaded();
    const off = state.offerte.find((o) => o.id_offerta === idOfferta);
    if (!off || off.stato !== "in attesa") throw new Error("Offerta non più valida.");
    if (off.id_utente !== getCurrentUserId()) throw new Error("Puoi ritirare solo le tue offerte.");
    off.stato = "ritirata";
    save();
    return off;
  }

  /* Creazione ordine: Ordine + Pagamento + Spedizione, aggiorna Articolo e Offerte */
  function creaOrdineInterno({ articolo: art, idAcquirente, idIndirizzo, idMetodo, importoArticolo }) {
    if (!art) throw new Error("Articolo non trovato.");
    if (!disponibile(art)) throw new Error("L'articolo non è più disponibile.");
    const ind = indirizzo(idIndirizzo);
    if (!ind || ind.id_utente !== idAcquirente) throw new Error("Seleziona un indirizzo di spedizione valido.");
    const met = metodiDi(idAcquirente).find((m) => m.id_metodo === idMetodo);
    if (!met) throw new Error("Seleziona un metodo di pagamento valido.");

    const idOrdine = nextId("O", state.ordini, "id_ordine");
    const data = todayISO();
    const ord = {
      id_ordine: idOrdine,
      numero: nextNumeroOrdine(),
      data_ordine: data,
      stato: "in preparazione",
      id_acquirente: idAcquirente,
      id_venditore: art.id_venditore,
      id_indirizzo: idIndirizzo
    };
    state.ordini.push(ord);
    art.id_ordine = idOrdine;

    const costo = costoSpedizione(Number(importoArticolo));
    const sped = {
      id_spedizione: nextId("S", state.spedizioni, "id_spedizione"),
      id_ordine: idOrdine,
      corriere: "GLS",
      codice_tracking: null,
      data_spedizione: null,
      data_consegna: null,
      stato: "In preparazione",
      costo: costo
    };
    state.spedizioni.push(sped);

    const pag = {
      id_pagamento: nextId("P", state.pagamenti, "id_pagamento"),
      id_ordine: idOrdine,
      id_metodo: idMetodo,
      importo: round2(Number(importoArticolo) + costo),
      data_ora: nowISO(),
      stato: "completato"
    };
    state.pagamenti.push(pag);

    // eventuali altre offerte in attesa sullo stesso articolo vengono rifiutate
    state.offerte.forEach((o) => {
      if (o.id_articolo === art.id_articolo && o.stato === "in attesa") o.stato = "rifiutata";
    });

    return ord;
  }

  function creaOrdine({ idArticolo, idIndirizzo, idMetodo }) {
    ensureLoaded();
    const idAcquirente = getCurrentUserId();
    const art = articolo(idArticolo);
    if (!art) throw new Error("Articolo non trovato.");
    if (art.id_venditore === idAcquirente) throw new Error("Non puoi acquistare un tuo annuncio.");
    const ord = creaOrdineInterno({
      articolo: art,
      idAcquirente,
      idIndirizzo,
      idMetodo,
      importoArticolo: Number(art.prezzo)
    });
    save();
    return ord;
  }

  function accettaOfferta(idOfferta) {
    ensureLoaded();
    const off = state.offerte.find((o) => o.id_offerta === idOfferta);
    if (!off || off.stato !== "in attesa") throw new Error("Offerta non più valida.");
    const art = articolo(off.id_articolo);
    if (!art || art.id_venditore !== getCurrentUserId()) throw new Error("Solo il venditore può accettare questa offerta.");
    if (!disponibile(art)) throw new Error("L'articolo non è più disponibile.");
    const acquirente = utente(off.id_utente);
    if (!acquirente) throw new Error("Acquirente non trovato.");
    const ind = indirizziDi(acquirente.id_utente)[0];
    const met = metodiDi(acquirente.id_utente)[0];
    if (!ind || !met) throw new Error("L'acquirente non ha un indirizzo o un metodo di pagamento salvato.");
    const ord = creaOrdineInterno({
      articolo: art,
      idAcquirente: acquirente.id_utente,
      idIndirizzo: ind.id_indirizzo,
      idMetodo: met.id_metodo,
      importoArticolo: Number(off.importo)
    });
    off.stato = "accettata";
    save();
    return ord;
  }

  function spedisciOrdine(idOrdine) {
    ensureLoaded();
    const ord = ordine(idOrdine);
    const idUtente = getCurrentUserId();
    if (!ord) throw new Error("Ordine non trovato.");
    if (ord.id_venditore !== idUtente) throw new Error("Solo il venditore può spedire l'ordine.");
    if (ord.stato !== "in preparazione") throw new Error("L'ordine è già stato spedito.");
    const sped = spedizioneDiOrdine(idOrdine);
    ord.stato = "spedito";
    if (sped) {
      sped.stato = "In transito";
      sped.data_spedizione = todayISO();
      sped.codice_tracking = sped.codice_tracking || nextTracking(sped.corriere);
    }
    save();
    return ord;
  }

  function consegnaOrdine(idOrdine) {
    ensureLoaded();
    const ord = ordine(idOrdine);
    const idUtente = getCurrentUserId();
    if (!ord) throw new Error("Ordine non trovato.");
    if (ord.id_acquirente !== idUtente) throw new Error("Solo l'acquirente può confermare la consegna.");
    if (ord.stato !== "spedito") throw new Error("L'ordine non risulta spedito.");
    const sped = spedizioneDiOrdine(idOrdine);
    ord.stato = "consegnato";
    if (sped) {
      sped.stato = "Consegnato";
      sped.data_consegna = todayISO();
    }
    save();
    return ord;
  }

  function creaRecensione(idOrdine, voto, testo) {
    ensureLoaded();
    const ord = ordine(idOrdine);
    const idUtente = getCurrentUserId();
    const v = Number(voto);
    if (!ord) throw new Error("Ordine non trovato.");
    if (ord.id_acquirente !== idUtente) throw new Error("Solo chi ha acquistato può recensire l'ordine.");
    if (ord.stato !== "consegnato") throw new Error("Potrai recensire dopo la consegna.");
    if (recensioneDiOrdine(idOrdine)) throw new Error("Hai già recensito questo ordine.");
    if (!Number.isInteger(v) || v < 1 || v > 5) throw new Error("Scegli un voto da 1 a 5 stelle.");
    const pulito = String(testo || "").trim().slice(0, 280);
    if (pulito.length < 3) throw new Error("Scrivi almeno qualche parola nella recensione.");
    const rec = {
      id_recensione: nextId("R", state.recensioni, "id_recensione"),
      id_autore: idUtente,
      id_ordine: idOrdine,
      voto: v,
      testo: pulito,
      data_recensione: todayISO()
    };
    state.recensioni.push(rec);
    save();
    return rec;
  }

  function pubblicaArticolo(dati) {
    ensureLoaded();
    const idUtente = getCurrentUserId();
    const titolo = String(dati.titolo || "").trim();
    const descrizione = String(dati.descrizione || "").trim();
    const prezzo = round2(dati.prezzo);
    const idCategoria = dati.id_categoria;
    const idTaglia = dati.id_taglia;
    const condizione = dati.stato_conservazione;
    const marca = String(dati.marca || "").trim() || "Senza marca";
    const colore = String(dati.colore || "").trim() || "Non indicato";
    const fotoUrls = Array.isArray(dati.foto) ? dati.foto.filter((u) => typeof u === "string" && u) : [];

    if (titolo.length < 4) throw new Error("Il titolo deve avere almeno 4 caratteri.");
    if (descrizione.length < 15) throw new Error("La descrizione deve avere almeno 15 caratteri.");
    if (!(prezzo > 0) || prezzo > 9999) throw new Error("Inserisci un prezzo valido (maggiore di zero).");
    if (!categoria(idCategoria)) throw new Error("Scegli una categoria.");
    if (!taglia(idTaglia)) throw new Error("Scegli una taglia.");
    if (!condizione) throw new Error("Scegli lo stato di conservazione.");
    if (!fotoUrls.length) throw new Error("Aggiungi almeno una foto.");
    if (fotoUrls.length > 4) throw new Error("Puoi caricare al massimo 4 foto.");

    const idArticolo = nextId("A", state.articoli, "id_articolo");
    const nuovo = {
      id_articolo: idArticolo,
      titolo,
      descrizione,
      prezzo,
      stato_conservazione: condizione,
      marca,
      colore,
      data_pubblicazione: todayISO(),
      id_venditore: idUtente,
      id_categoria: idCategoria,
      id_taglia: idTaglia,
      id_ordine: null
    };
    state.articoli.push(nuovo);
    fotoUrls.forEach((url, i) => {
      state.foto.push({
        id_articolo: idArticolo,
        numero: i + 1,
        url,
        didascalia: i === 0 ? "Vista principale" : "Foto del venditore",
        copertina: i === 0
      });
    });
    save();
    return nuovo;
  }

  /* ======================================================================
     EXPORT
     ====================================================================== */
  window.DB = {
    // lifecycle
    init: ensureLoaded,
    load,
    reset,
    getState,
    // sessione
    getCurrentUserId,
    setCurrentUserId,
    // letture
    utente,
    categoria,
    taglia,
    articolo,
    ordine,
    indirizzo,
    fotoDi,
    copertinaDi,
    thumbDi,
    disponibile,
    articoliDisponibili,
    articoliDiVenditore,
    articoliDiOrdine,
    articoliCorrelati,
    spedizioneDiOrdine,
    pagamentoDiOrdine,
    recensioneDiOrdine,
    metodo,
    metodiDi,
    indirizziDi,
    totaleOrdine,
    ordiniDi,
    recensioniDiVenditore,
    valutazioneVenditore,
    preferitiDi,
    isPreferito,
    conteggioPreferiti,
    tagliePreferiteDi,
    isTagliaPreferita,
    offerteInviate,
    offerteRicevute,
    offertaInAttesa,
    offertePerArticolo,
    cerca,
    statisticheTabelle,
    // scritture
    togglePreferito,
    toggleTagliaPreferita,
    creaOfferta,
    accettaOfferta,
    rifiutaOfferta,
    ritiraOfferta,
    creaOrdine,
    spedisciOrdine,
    consegnaOrdine,
    creaRecensione,
    pubblicaArticolo,
    // utilità
    todayISO,
    nowISO,
    parseData,
    norm,
    round2,
    costoSpedizione
  };
})();
