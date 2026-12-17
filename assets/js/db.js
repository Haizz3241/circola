/* ==========================================================================
   Circola — livello di accesso ai dati
   --------------------------------------------------------------------------
   I dati vengono salvati nel browser (localStorage) e restano disponibili
   anche offline. Le funzioni qui sotto rispecchiano entità e relazioni del
   diagramma E/R: ogni scrittura modifica le tabelle coerenti con il modello.
   ========================================================================== */

(function () {
  "use strict";

  const DB_KEY = "circola_db_v1";
  const SESSION_KEY = "circola_sessione_v1";
  /* Database condiviso su Supabase (progetto "circola", regione eu-central-1). La chiave anon è pubblica per definizione. */
  const SUPABASE_URL = "https://inphzvylaklfpsvyxyfr.supabase.co";
  const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlucGh6dnlsYWtsZnBzdnl4eWZyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTc0MzY4MjIsImV4cCI6MjExMzAxMjgyMn0.x4EgO-kCPPn4VFe-jvLnr5k1GacJWkdr6xkYUuKtx90";
  /* Tabelle in ordine di dipendenza: i genitori prima dei figli per gli upsert, l'ordine inverso per le cancellazioni. */
  const TABELLE_SUPABASE = ["utenti", "categorie", "taglie", "indirizzi", "metodi_pagamento", "carte", "paypal", "ordini", "articoli", "foto", "preferiti", "taglie_preferite", "offerte", "pagamenti", "spedizioni", "recensioni"];
  const PRIMARY_KEYS = { utenti: ["id_utente"], categorie: ["id_categoria"], taglie: ["id_taglia"], indirizzi: ["id_indirizzo"], metodi_pagamento: ["id_metodo"], carte: ["id_metodo"], paypal: ["id_metodo"], ordini: ["id_ordine"], articoli: ["id_articolo"], foto: ["id_articolo", "numero"], preferiti: ["id_utente", "id_articolo"], taglie_preferite: ["id_utente", "id_taglia"], offerte: ["id_offerta"], pagamenti: ["id_pagamento"], spedizioni: ["id_spedizione"], recensioni: ["id_recensione"] };
  const COLONNE_NUMERICHE = { taglie: ["ordine"], articoli: ["prezzo"], foto: ["numero"], offerte: ["importo"], carte: ["scadenza_mese", "scadenza_anno"], pagamenti: ["importo"], spedizioni: ["costo"], recensioni: ["voto"] };
  const COLONNE_BOOLEANE = { metodi_pagamento: ["predefinito"], foto: ["copertina"] };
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

  /* ---------- hash password (SHA-256 con sale) ---------- */
  const SHA_K = new Uint32Array([
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
  ]);

  function sha256Hex(testo) {
    const bytes = new TextEncoder().encode(String(testo));
    const len = bytes.length;
    const totale = (((len + 9) + 63) >> 6) << 6;
    const msg = new Uint8Array(totale);
    msg.set(bytes);
    msg[len] = 0x80;
    const dv = new DataView(msg.buffer);
    const bitLen = len * 8;
    dv.setUint32(totale - 8, Math.floor(bitLen / 0x100000000), false);
    dv.setUint32(totale - 4, bitLen >>> 0, false);
    const H = new Uint32Array([0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19]);
    const w = new Uint32Array(64);
    const rotr = (x, n) => (x >>> n) | (x << (32 - n));
    for (let off = 0; off < totale; off += 64) {
      for (let i = 0; i < 16; i += 1) w[i] = dv.getUint32(off + i * 4, false);
      for (let i = 16; i < 64; i += 1) {
        const s0 = rotr(w[i - 15], 7) ^ rotr(w[i - 15], 18) ^ (w[i - 15] >>> 3);
        const s1 = rotr(w[i - 2], 17) ^ rotr(w[i - 2], 19) ^ (w[i - 2] >>> 10);
        w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
      }
      let a = H[0], b = H[1], c = H[2], d = H[3], e = H[4], f = H[5], g = H[6], h = H[7];
      for (let i = 0; i < 64; i += 1) {
        const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
        const ch = (e & f) ^ (~e & g);
        const t1 = (h + S1 + ch + SHA_K[i] + w[i]) >>> 0;
        const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
        const maj = (a & b) ^ (a & c) ^ (b & c);
        const t2 = (S0 + maj) >>> 0;
        h = g; g = f; f = e; e = (d + t1) >>> 0;
        d = c; c = b; b = a; a = (t1 + t2) >>> 0;
      }
      H[0] = (H[0] + a) >>> 0; H[1] = (H[1] + b) >>> 0; H[2] = (H[2] + c) >>> 0; H[3] = (H[3] + d) >>> 0;
      H[4] = (H[4] + e) >>> 0; H[5] = (H[5] + f) >>> 0; H[6] = (H[6] + g) >>> 0; H[7] = (H[7] + h) >>> 0;
    }
    return Array.from(H, (x) => x.toString(16).padStart(8, "0")).join("");
  }

  const PASSWORD_PEPPER = "circola::";
  // Pepe della versione precedente: serve solo a riconoscere gli account già registrati (l'hash viene ricalcolato al primo accesso).
  const PASSWORD_PEPPER_PRECEDENTE = "riuso::";

  function calcolaHashPassword(password, salt, pepper = PASSWORD_PEPPER) {
    return `sha256$${salt}$${sha256Hex(`${salt}:${password}:${pepper}`)}`;
  }

  function confrontaHash(password, salvato, pepper) {
    const parti = String(salvato || "").split("$");
    if (parti.length !== 3 || parti[0] !== "sha256") return false;
    const atteso = calcolaHashPassword(String(password || ""), parti[1], pepper);
    if (atteso.length !== salvato.length) return false;
    let diff = 0;
    for (let i = 0; i < atteso.length; i += 1) diff |= atteso.charCodeAt(i) ^ salvato.charCodeAt(i);
    return diff === 0;
  }

  function verificaPassword(password, salvato) {
    return confrontaHash(password, salvato, PASSWORD_PEPPER) || confrontaHash(password, salvato, PASSWORD_PEPPER_PRECEDENTE);
  }

  function generaSalt() {
    const a = new Uint8Array(8);
    if (window.crypto && window.crypto.getRandomValues) window.crypto.getRandomValues(a);
    else for (let i = 0; i < a.length; i += 1) a[i] = Math.floor(Math.random() * 256);
    return Array.from(a, (b) => b.toString(16).padStart(2, "0")).join("");
  }

  /* ---------- validazione dei campi ---------- */
  function normalizzaEmail(val) {
    return String(val || "").trim().toLowerCase();
  }

  function erroreEmail(val) {
    const e = String(val || "").trim();
    if (!e) return "Inserisci l'email.";
    if (/\s/.test(e)) return "L'email non può contenere spazi.";
    if (e.length > 254) return "L'email è troppo lunga.";
    if (!e.includes("@")) return "L'email deve contenere la @ (es. nome@esempio.com).";
    const parti = e.split("@");
    if (parti.length !== 2 || !parti[0] || !parti[1]) return "L'email non è valida: scrivi nome@esempio.com.";
    const locale = parti[0];
    const dominio = parti[1];
    if (locale.length > 64) return "La parte prima della @ è troppo lunga.";
    if (locale.startsWith(".") || locale.endsWith(".") || locale.includes("..")) return "L'email non è valida: controlla i punti prima della @.";
    if (!/^[A-Za-z0-9!#$%&'*+/=?^_`{|}~.-]+$/.test(locale)) return "L'email contiene caratteri non validi prima della @.";
    if (dominio.startsWith(".") || dominio.endsWith(".") || dominio.includes("..")) return "L'email non è valida: controlla il dominio dopo la @.";
    if (!dominio.includes(".")) return "Dopo la @ manca il dominio con estensione (es. .com, .it).";
    const etichette = dominio.split(".");
    if (etichette.some((x) => !/^[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?$/.test(x))) return "Il dominio dell'email non è valido (es. esempio.com).";
    const tld = etichette[etichette.length - 1];
    if (!/^[A-Za-z]{2,24}$/.test(tld)) return "L'estensione del dominio non è valida: usa ad esempio .com o .it.";
    return "";
  }

  function emailValida(val) {
    return erroreEmail(val) === "";
  }

  function erroreUsername(val) {
    const u = String(val || "").trim().toLowerCase();
    if (!u) return "Scegli uno username.";
    if (u.length < 3 || u.length > 20) return "Lo username deve avere tra 3 e 20 caratteri.";
    if (!/^[a-z0-9][a-z0-9._]*$/.test(u) || u.endsWith(".") || u.includes("..")) return "Lo username può contenere solo lettere minuscole, numeri, punto e underscore (es. mario.rossi).";
    return "";
  }

  function errorePassword(pw, pw2) {
    const p = String(pw || "");
    if (!p) return "Scegli una password.";
    if (p.length < 8) return "La password deve avere almeno 8 caratteri.";
    if (p.length > 72) return "La password è troppo lunga (massimo 72 caratteri).";
    if (!/[A-Za-z]/.test(p) || !/[0-9]/.test(p)) return "La password deve contenere almeno una lettera e un numero.";
    if (pw2 !== undefined && p !== String(pw2 || "")) return "Le due password non coincidono.";
    return "";
  }

  /* ---------- persistenza ---------- */
  let lastSynced = null;
  let syncChain = Promise.resolve();
  let syncNeeded = false;
  let syncInFlight = false;
  let lastSyncError = null;
  let retryTimer = null;
  let retryDelay = 3000;
  let initPromise = null;

  function salvaCacheLocale() {
    try {
      localStorage.setItem(DB_KEY, JSON.stringify(state));
    } catch (err) {
      throw new Error("Spazio di archiviazione pieno: prova a rimuovere qualche foto caricata o reimposta i dati iniziali.");
    }
  }

  /* Ogni modifica aggiorna subito la copia locale (per l'offline) e mette in coda la sincronizzazione con Supabase. */
  function save() {
    salvaCacheLocale();
    queueSync();
  }

  function clearSession() {
    try {
      localStorage.removeItem(SESSION_KEY);
    } catch (err) {
      /* ignora */
    }
  }

  function reset() {
    state = clone(window.CIRCOLA_SEED);
    save();
    clearSession();
    return state;
  }

  function load() {
    try {
      const raw = localStorage.getItem(DB_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && [1, 2, 3].includes(parsed.versione) && Array.isArray(parsed.articoli) && Array.isArray(parsed.utenti)) {
          state = parsed;
          if (parsed.versione < 3) {
            // Migrazione: gli utenti del catalogo iniziale (U01…U07) non sono più account di accesso.
            // Gli account creati con la registrazione (U08 in poi) restano validi; la sessione viene chiusa.
            window.CIRCOLA_SEED.utenti.forEach((su) => {
              const u = state.utenti.find((x) => x.id_utente === su.id_utente);
              if (u) u.password_hash = su.password_hash;
            });
            state.versione = 3;
            clearSession();
            save();
          }
          return;
        }
      }
    } catch (err) {
      /* dati corrotti: si riparte dai dati iniziali */
    }
    reset();
  }

  /* Dopo il cambio di nome le chiavi del browser passano da riuso_* a circola_*: i dati già salvati vengono copiati una sola volta. */
  function migraChiaviPrecedenti() {
    try {
      [["riuso_db_v1", DB_KEY], ["riuso_sessione_v1", SESSION_KEY]].forEach(([vecchia, nuova]) => {
        const valore = localStorage.getItem(vecchia);
        if (valore !== null && localStorage.getItem(nuova) === null) localStorage.setItem(nuova, valore);
        localStorage.removeItem(vecchia);
      });
    } catch (err) {
      /* archiviazione non disponibile */
    }
  }

  /* ---------- sincronizzazione con Supabase ---------- */
  function supaHeaders(extra) {
    return Object.assign({ apikey: SUPABASE_ANON_KEY, Authorization: "Bearer " + SUPABASE_ANON_KEY, "Content-Type": "application/json" }, extra || {});
  }

  async function supaRequest(path, opts = {}) {
    const ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
    const timer = ctrl ? setTimeout(() => ctrl.abort(), 10000) : null;
    try {
      const r = await fetch(SUPABASE_URL + "/rest/v1/" + path, Object.assign({}, opts, { headers: supaHeaders(opts.headers), signal: ctrl ? ctrl.signal : undefined }));
      if (!r.ok) {
        let det = "";
        try { det = await r.text(); } catch (err) { /* ignora */ }
        throw new Error("Supabase " + r.status + " (" + path.split("?")[0] + "): " + det.slice(0, 200));
      }
      return r;
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  async function scaricaTabella(tabella) {
    const r = await supaRequest(tabella + "?select=*", { method: "GET" });
    const righe = await r.json();
    if (!Array.isArray(righe)) throw new Error("Risposta non valida per " + tabella);
    return righe;
  }

  function statoVuoto() {
    const s = { versione: 3 };
    TABELLE_SUPABASE.forEach((t) => { s[t] = []; });
    return s;
  }

  function normalizzaRiga(row, tabella) {
    const numerici = COLONNE_NUMERICHE[tabella] || [];
    const booleani = COLONNE_BOOLEANE[tabella] || [];
    const out = {};
    Object.keys(row).filter((k) => row[k] !== undefined).sort().forEach((k) => {
      let v = row[k];
      if (v === null) { out[k] = null; return; }
      if (numerici.includes(k)) { v = Number(v); out[k] = Number.isFinite(v) ? v : null; }
      else if (booleani.includes(k)) out[k] = v === true || v === "true" || v === 1;
      else out[k] = v;
    });
    return out;
  }

  function chiaveRiga(row, tabella) {
    return PRIMARY_KEYS[tabella].map((c) => String(row[c])).join("|");
  }

  function mappaRighe(righe, tabella) {
    const m = new Map();
    (righe || []).forEach((r) => m.set(chiaveRiga(r, tabella), r));
    return m;
  }

  /* Invia a Supabase solo le differenze tra l'ultimo stato sincronizzato e quello attuale. */
  async function applicaDiff(base, target) {
    for (const tabella of [...TABELLE_SUPABASE].reverse()) {
      const baseMap = mappaRighe(base[tabella], tabella);
      const targetMap = mappaRighe(target[tabella], tabella);
      for (const [chiave, riga] of baseMap.entries()) {
        if (targetMap.has(chiave)) continue;
        const filtro = PRIMARY_KEYS[tabella].map((c) => c + "=eq." + encodeURIComponent(riga[c])).join("&");
        await supaRequest(tabella + "?" + filtro, { method: "DELETE", headers: { Prefer: "return=minimal" } });
      }
    }
    for (const tabella of TABELLE_SUPABASE) {
      const baseMap = mappaRighe(base[tabella], tabella);
      const cambiate = (target[tabella] || []).filter((riga) => {
        const precedente = baseMap.get(chiaveRiga(riga, tabella));
        if (!precedente) return true;
        return JSON.stringify(normalizzaRiga(precedente, tabella)) !== JSON.stringify(normalizzaRiga(riga, tabella));
      });
      for (let i = 0; i < cambiate.length; i += 200) {
        const blocco = cambiate.slice(i, i + 200).map((r) => normalizzaRiga(r, tabella));
        await supaRequest(tabella + "?on_conflict=" + PRIMARY_KEYS[tabella].join(","), { method: "POST", headers: { Prefer: "resolution=merge-duplicates,return=minimal" }, body: JSON.stringify(blocco) });
      }
    }
  }

  function notificaSync(ok, errore) {
    try {
      window.dispatchEvent(new CustomEvent("circola-sync", {
        detail: { ok, errore: errore ? String(errore.message || errore) : null, inSospeso: !ok || syncNeeded }
      }));
    } catch (err) {
      /* ignora */
    }
  }

  function programmaRetry() {
    if (retryTimer) return;
    if (typeof navigator !== "undefined" && navigator.onLine === false) return;
    retryTimer = setTimeout(() => {
      retryTimer = null;
      if (syncNeeded && !syncInFlight) queueSync();
    }, retryDelay);
    retryDelay = Math.min(retryDelay * 2, 30000);
  }

  function queueSync() {
    if (!lastSynced) return syncChain;
    syncNeeded = true;
    if (syncInFlight) return syncChain;
    syncChain = syncChain.then(async () => {
      if (!syncNeeded) return;
      syncInFlight = true;
      syncNeeded = false;
      const base = lastSynced;
      const target = clone(state);
      let riuscito = false;
      try {
        if (typeof navigator !== "undefined" && navigator.onLine === false) throw new Error("offline");
        await applicaDiff(base, target);
        lastSynced = target;
        lastSyncError = null;
        riuscito = true;
      } catch (err) {
        lastSyncError = err;
        try { console.warn("Sincronizzazione Supabase non riuscita:", err && err.message ? err.message : err); } catch (e) { /* ignora */ }
      }
      syncInFlight = false;
      if (riuscito) {
        retryDelay = 3000;
        if (retryTimer) { clearTimeout(retryTimer); retryTimer = null; }
        notificaSync(true, null);
        if (syncNeeded) queueSync();
      } else {
        syncNeeded = true;
        notificaSync(false, lastSyncError);
        programmaRetry();
      }
    });
    return syncChain;
  }

  function syncPending() {
    return syncChain;
  }

  /* Salva le modifiche in sospeso e aspetta l'esito reale della sincronizzazione con Supabase. */
  async function syncNow() {
    if (!lastSynced) return { ok: true, errore: null };
    if (syncInFlight) await syncChain;
    if (syncNeeded && !syncInFlight) {
      queueSync();
      await syncChain;
    }
    if (syncNeeded && !syncInFlight) {
      queueSync();
      await syncChain;
    }
    const ok = !syncNeeded && !syncInFlight;
    return { ok, errore: ok ? null : lastSyncError };
  }

  function hasPendingSync() {
    return syncNeeded || syncInFlight;
  }

  /* Avvio: scarica le 16 tabelle da Supabase; se non c'è rete usa la copia locale (o il seed). */
  async function initSupabase() {
    if (initPromise) return initPromise;
    initPromise = (async () => {
      migraChiaviPrecedenti();
      if (!state) load();
      const locale = clone(state);
      try {
        if (typeof navigator !== "undefined" && navigator.onLine === false) throw new Error("offline");
        const risultati = await Promise.all(TABELLE_SUPABASE.map((t) => scaricaTabella(t)));
        const remoto = statoVuoto();
        TABELLE_SUPABASE.forEach((t, i) => { remoto[t] = risultati[i]; });
        if (remoto.utenti.length) {
          state = remoto;
          lastSynced = clone(remoto);
          salvaCacheLocale();
          return state;
        }
        lastSynced = statoVuoto();
        queueSync();
      } catch (err) {
        lastSyncError = err;
        lastSynced = clone(locale);
      }
      return state;
    })();
    return initPromise;
  }

  if (typeof window !== "undefined" && window.addEventListener) {
    window.addEventListener("online", () => {
      if (state && lastSynced && syncNeeded && !syncInFlight) queueSync();
    });
  }

  function ensureLoaded() {
    if (!state) {
      migraChiaviPrecedenti();
      load();
    }
  }

  function getState() {
    ensureLoaded();
    return state;
  }

  /* ---------- sessione (login con email/username e password) ---------- */
  function getCurrentUserId() {
    ensureLoaded();
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      if (raw) {
        const s = JSON.parse(raw);
        if (s && s.id_utente && state.utenti.some((u) => u.id_utente === s.id_utente)) return s.id_utente;
      }
    } catch (err) {
      /* ignora */
    }
    return null;
  }

  function isAuthenticated() {
    return !!getCurrentUserId();
  }

  function setCurrentUserId(id) {
    ensureLoaded();
    if (!state.utenti.some((u) => u.id_utente === id)) throw new Error("Utente non trovato.");
    try {
      localStorage.setItem(SESSION_KEY, JSON.stringify({ id_utente: id, dal: nowISO() }));
    } catch (err) {
      throw new Error("Impossibile salvare la sessione su questo dispositivo.");
    }
    return id;
  }

  function logout() {
    clearSession();
  }

  function utenteCorrente() {
    const id = getCurrentUserId();
    if (!id) throw new Error("Devi accedere per continuare.");
    const u = utente(id);
    if (!u) throw new Error("Account non trovato.");
    return u;
  }

  function utenteCorrenteId() {
    return utenteCorrente().id_utente;
  }

  function login(identificativo, password) {
    ensureLoaded();
    const id = String(identificativo || "").trim();
    const pw = String(password || "");
    if (!id) throw new Error("Inserisci l'email o lo username.");
    if (!pw) throw new Error("Inserisci la password.");
    const isEmail = id.includes("@");
    if (isEmail) {
      const err = erroreEmail(id);
      if (err) throw new Error(err);
    }
    const chiave = id.toLowerCase();
    const u = state.utenti.find((x) => (isEmail ? normalizzaEmail(x.email) === normalizzaEmail(chiave) : String(x.username).toLowerCase() === chiave));
    // Gli utenti del catalogo iniziale hanno password_hash non valido ("!disabilitato"): possono accedere solo gli account registrati.
    if (!u || !verificaPassword(pw, u.password_hash)) throw new Error("Email/username o password non corretti.");
    const sale = u.password_hash.split("$")[1];
    if (u.password_hash !== calcolaHashPassword(pw, sale)) {
      u.password_hash = calcolaHashPassword(pw, sale);
      save();
    }
    setCurrentUserId(u.id_utente);
    return u;
  }

  function registra(dati) {
    ensureLoaded();
    const d = dati || {};
    const nome = String(d.nome || "").trim();
    const cognome = String(d.cognome || "").trim();
    const username = String(d.username || "").trim().toLowerCase();
    const email = normalizzaEmail(d.email);
    const citta = String(d.citta || "").trim();
    const password = String(d.password || "");
    const password2 = String(d.password2 !== undefined ? d.password2 : password);
    if (nome.length < 2) throw new Error("Inserisci il tuo nome (almeno 2 caratteri).");
    if (cognome.length < 2) throw new Error("Inserisci il tuo cognome (almeno 2 caratteri).");
    const errUser = erroreUsername(username);
    if (errUser) throw new Error(errUser);
    const errMail = erroreEmail(email);
    if (errMail) throw new Error(errMail);
    if (citta.length < 2) throw new Error("Indica la tua città.");
    const errPw = errorePassword(password, password2);
    if (errPw) throw new Error(errPw);
    if (state.utenti.some((u) => normalizzaEmail(u.email) === email)) throw new Error("Esiste già un account con questa email: prova ad accedere.");
    if (state.utenti.some((u) => String(u.username).toLowerCase() === username)) throw new Error("Questo username è già in uso: scegline un altro.");
    const id = primoIdLibero("U", state.utenti, "id_utente");
    const nuovo = {
      id_utente: id,
      username,
      email,
      password_hash: calcolaHashPassword(password, generaSalt()),
      nome,
      cognome,
      citta,
      data_iscrizione: todayISO(),
      bio: String(d.bio || "").trim() || `Ciao! Sono ${nome} e sono su Circola per dare una seconda vita alle cose.`
    };
    state.utenti.push(nuovo);
    save();
    setCurrentUserId(id);
    return nuovo;
  }

  /* Modifica dei dati personali dell'account corrente (nome, cognome, città, presentazione). */
  function aggiornaProfilo(dati) {
    ensureLoaded();
    const u = utenteCorrente();
    const d = dati || {};
    const nome = String(d.nome || "").trim();
    const cognome = String(d.cognome || "").trim();
    const citta = String(d.citta || "").trim();
    const bio = String(d.bio || "").trim();
    if (nome.length < 2) throw new Error("Inserisci il tuo nome (almeno 2 caratteri).");
    if (cognome.length < 2) throw new Error("Inserisci il tuo cognome (almeno 2 caratteri).");
    if (citta.length < 2) throw new Error("Indica la tua città.");
    if (bio.length > 280) throw new Error("La presentazione può avere al massimo 280 caratteri.");
    u.nome = nome;
    u.cognome = cognome;
    u.citta = citta;
    u.bio = bio;
    save();
    return u;
  }

  /* Cambio password: verifica prima la password attuale e salva il nuovo hash con un nuovo sale. */
  function cambiaPassword(attuale, nuova, nuova2) {
    ensureLoaded();
    const u = utenteCorrente();
    const hash = String(u.password_hash || "");
    if (!hash.startsWith("sha256$")) throw new Error("Questo account non ha una password di accesso.");
    const vecchia = String(attuale || "");
    if (!vecchia) throw new Error("Inserisci la password attuale.");
    if (!verificaPassword(vecchia, hash)) throw new Error("La password attuale non è corretta.");
    const nuovaPw = String(nuova || "");
    const errore = errorePassword(nuovaPw, nuova2);
    if (errore) throw new Error(errore);
    if (vecchia === nuovaPw) throw new Error("La nuova password deve essere diversa da quella attuale.");
    u.password_hash = calcolaHashPassword(nuovaPw, generaSalt());
    save();
    return u;
  }

  /* Foto profilo personalizzata: data URL JPEG/PNG/WebP (oppure null per tornare all'avatar con iniziali). */
  function aggiornaFotoProfilo(dataUrl) {
    ensureLoaded();
    const u = utenteCorrente();
    const valore = dataUrl === null || dataUrl === undefined || dataUrl === "" ? null : String(dataUrl);
    if (valore !== null) {
      if (!/^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(valore)) throw new Error("Immagine del profilo non valida.");
      if (valore.length > 600000) throw new Error("La foto profilo è troppo grande.");
    }
    u.foto_profilo = valore;
    save();
    return u;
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

  /* Primo codice libero con il prefisso dato (es. U08 se libero, altrimenti il successivo). */
  function primoIdLibero(prefix, collection, key, width = 2) {
    const usati = new Set(collection.map((item) => String(item[key])));
    let n = 1;
    while (usati.has(prefix + String(n).padStart(width, "0"))) n += 1;
    return prefix + String(n).padStart(width, "0");
  }

  function nextNumeroOrdine() {
    const anno = new Date().getFullYear();
    let max = 1040;
    state.ordini.forEach((o) => {
      const m = String(o.numero).match(/-(\d+)$/);
      if (m) max = Math.max(max, parseInt(m[1], 10));
    });
    return `ORD-${anno}-${max + 1}`;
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

  function indirizzoPredefinito(idUtente) {
    return indirizziDi(idUtente)[0] || null;
  }

  function metodoPredefinito(idUtente) {
    return metodiDi(idUtente)[0] || null;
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
    const idUtente = utenteCorrenteId();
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
    const idUtente = utenteCorrenteId();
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
    const idUtente = utenteCorrenteId();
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
    if (!art || art.id_venditore !== utenteCorrenteId()) throw new Error("Solo il venditore può rifiutare questa offerta.");
    off.stato = "rifiutata";
    save();
    return off;
  }

  function ritiraOfferta(idOfferta) {
    ensureLoaded();
    const off = state.offerte.find((o) => o.id_offerta === idOfferta);
    if (!off || off.stato !== "in attesa") throw new Error("Offerta non più valida.");
    if (off.id_utente !== utenteCorrenteId()) throw new Error("Puoi ritirare solo le tue offerte.");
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
    const idAcquirente = utenteCorrenteId();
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
    if (!art || art.id_venditore !== utenteCorrenteId()) throw new Error("Solo il venditore può accettare questa offerta.");
    if (!disponibile(art)) throw new Error("L'articolo non è più disponibile.");
    const acquirente = utente(off.id_utente);
    if (!acquirente) throw new Error("Acquirente non trovato.");
    const ind = indirizzoPredefinito(acquirente.id_utente);
    const met = metodoPredefinito(acquirente.id_utente);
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
    const idUtente = utenteCorrenteId();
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
    const idUtente = utenteCorrenteId();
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
    const idUtente = utenteCorrenteId();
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
    const idUtente = utenteCorrenteId();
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
    if (fotoUrls.length > 5) throw new Error("Puoi caricare al massimo 5 foto.");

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

  /* ---------- indirizzi e metodi di pagamento ---------- */
  function creaIndirizzo(dati) {
    ensureLoaded();
    const idUtente = utenteCorrenteId();
    const d = dati || {};
    const intestatario = String(d.intestatario || "").trim();
    const via = String(d.via || "").trim();
    const civico = String(d.civico || "").trim();
    const cap = String(d.cap || "").trim();
    const citta = String(d.citta || "").trim();
    const provincia = String(d.provincia || "").trim().toUpperCase();
    const paese = String(d.paese || "").trim() || "Italia";
    if (intestatario.length < 3) throw new Error("Inserisci l'intestatario dell'indirizzo.");
    if (via.length < 3) throw new Error("Inserisci la via (almeno 3 caratteri).");
    if (!/^[0-9A-Za-z/]{1,6}$/.test(civico)) throw new Error("Inserisci un numero civico valido.");
    if (!/^\d{5}$/.test(cap)) throw new Error("Il CAP deve avere esattamente 5 cifre.");
    if (citta.length < 2) throw new Error("Inserisci la città.");
    if (!/^[A-Z]{2}$/.test(provincia)) throw new Error("La provincia deve avere 2 lettere (es. RN).");
    const ind = {
      id_indirizzo: nextId("I", state.indirizzi, "id_indirizzo"),
      id_utente: idUtente,
      intestatario,
      via,
      civico,
      cap,
      citta,
      provincia,
      paese
    };
    state.indirizzi.push(ind);
    save();
    return ind;
  }

  function luhn(numero) {
    let somma = 0;
    let alt = false;
    for (let i = numero.length - 1; i >= 0; i -= 1) {
      let n = Number(numero[i]);
      if (alt) {
        n *= 2;
        if (n > 9) n -= 9;
      }
      somma += n;
      alt = !alt;
    }
    return somma % 10 === 0;
  }

  function creaMetodo(dati) {
    ensureLoaded();
    const idUtente = utenteCorrenteId();
    const d = dati || {};
    const tipo = String(d.tipo || "").trim().toLowerCase();
    const intestatario = String(d.intestatario || "").trim();
    if (intestatario.length < 3) throw new Error("Inserisci l'intestatario del metodo di pagamento.");
    if (tipo !== "carta" && tipo !== "paypal") throw new Error("Scegli il tipo di metodo di pagamento.");
    let sottoclasse;
    if (tipo === "carta") {
      const numero = String(d.numero || "").replace(/[\s-]/g, "");
      if (!/^\d{13,19}$/.test(numero)) throw new Error("Inserisci un numero di carta valido (13–19 cifre).");
      if (!luhn(numero)) throw new Error("Il numero di carta non è valido: controlla le cifre.");
      const circuito = String(d.circuito || "").trim() || "Carta";
      const mese = Number(d.scadenza_mese);
      const anno = Number(d.scadenza_anno);
      const oggi = new Date();
      if (!Number.isInteger(mese) || mese < 1 || mese > 12) throw new Error("Scegli il mese di scadenza della carta.");
      if (!Number.isInteger(anno) || anno < oggi.getFullYear() || anno > oggi.getFullYear() + 15) throw new Error("Scegli un anno di scadenza valido.");
      if (anno === oggi.getFullYear() && mese < oggi.getMonth() + 1) throw new Error("La carta risulta scaduta: controlla la data.");
      sottoclasse = { circuito, ultime4: numero.slice(-4), scadenza_mese: mese, scadenza_anno: anno };
    } else {
      const email = normalizzaEmail(d.email_paypal);
      const errMail = erroreEmail(email);
      if (errMail) throw new Error(`Email PayPal: ${errMail.charAt(0).toLowerCase()}${errMail.slice(1)}`);
      sottoclasse = { email_paypal: email };
    }
    const idMetodo = nextId("M", state.metodi_pagamento, "id_metodo");
    const predefinito = metodiDi(idUtente).length === 0;
    state.metodi_pagamento.push({ id_metodo: idMetodo, id_utente: idUtente, intestatario, predefinito });
    if (tipo === "carta") state.carte.push({ id_metodo: idMetodo, ...sottoclasse });
    else state.paypal.push({ id_metodo: idMetodo, ...sottoclasse });
    save();
    return metodo(idMetodo);
  }

  /* ======================================================================
     BACKUP E RIPRISTINO (solo dati locali; la sessione non fa parte del backup)
     ====================================================================== */
  const COLLEZIONI_BACKUP = ["utenti", "categorie", "taglie", "articoli", "foto", "preferiti", "taglie_preferite", "offerte", "ordini", "indirizzi", "metodi_pagamento", "carte", "paypal", "pagamenti", "spedizioni", "recensioni"];

  function erroreBackup(obj) {
    if (!obj || typeof obj !== "object" || Array.isArray(obj)) return "Il file non contiene un backup di Circola.";
    if (![1, 2, 3].includes(obj.versione)) return "Versione del backup non riconosciuta.";
    const mancanti = COLLEZIONI_BACKUP.filter((k) => !Array.isArray(obj[k]));
    if (mancanti.length) return `Il backup è incompleto: ${mancanti.length === 1 ? "manca la raccolta" : "mancano le raccolte"} ${mancanti.join(", ")}.`;
    const utentiOk = obj.utenti.every((u) => u && typeof u.id_utente === "string" && typeof u.username === "string" && typeof u.email === "string" && typeof u.password_hash === "string");
    if (!utentiOk) return "Il backup contiene utenti non validi.";
    const articoliOk = obj.articoli.every((a) => a && typeof a.id_articolo === "string" && typeof a.titolo === "string" && Number.isFinite(Number(a.prezzo)));
    if (!articoliOk) return "Il backup contiene articoli non validi.";
    const fotoOk = obj.foto.every((f) => f && typeof f.id_articolo === "string" && typeof f.url === "string");
    if (!fotoOk) return "Il backup contiene foto non valide.";
    return "";
  }

  function validaBackup(obj) {
    const errore = erroreBackup(obj);
    if (errore) return { ok: false, errore };
    return { ok: true, sommario: { versione: obj.versione, utenti: obj.utenti.length, articoli: obj.articoli.length, ordini: obj.ordini.length } };
  }

  /* Restituisce una copia dello stato salvato: non include la sessione (chiave separata). */
  function esportaBackup() {
    ensureLoaded();
    return clone(state);
  }

  /* Importa solo un backup già validato; se non è valido non tocca nulla. Chiude la sessione. */
  function importaBackup(obj) {
    const esito = validaBackup(obj);
    if (!esito.ok) throw new Error(esito.errore);
    const nuovo = clone(obj);
    if (nuovo.versione < 3) {
      window.CIRCOLA_SEED.utenti.forEach((su) => {
        const u = nuovo.utenti.find((x) => x.id_utente === su.id_utente);
        if (u) u.password_hash = su.password_hash;
      });
    }
    nuovo.versione = 3;
    state = nuovo;
    save();
    clearSession();
    return esito.sommario;
  }

  /* ======================================================================
     EXPORT
     ====================================================================== */
  window.DB = {
    // lifecycle (Supabase + cache locale)
    init: initSupabase,
    load,
    reset,
    syncPending,
    syncNow,
    hasPendingSync,
    esportaBackup,
    validaBackup,
    importaBackup,
    getState,
    // sessione e autenticazione
    getCurrentUserId,
    setCurrentUserId,
    isAuthenticated,
    login,
    logout,
    registra,
    aggiornaProfilo,
    cambiaPassword,
    aggiornaFotoProfilo,
    utenteCorrente,
    erroreEmail,
    emailValida,
    erroreUsername,
    errorePassword,
    normalizzaEmail,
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
    indirizzoPredefinito,
    metodoPredefinito,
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
    creaIndirizzo,
    creaMetodo,
    // utilità
    todayISO,
    nowISO,
    parseData,
    norm,
    round2,
    costoSpedizione
  };
})();
