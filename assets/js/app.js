/* ==========================================================================
   Circola — applicazione (router, viste, interazioni)
   ========================================================================== */

(function () {
  "use strict";

  const app = document.getElementById("app");
  const modalRoot = document.getElementById("modalRoot");
  const toastsEl = document.getElementById("toasts");
  const headerEl = document.getElementById("siteHeader");

  let deferredPrompt = null;
  let searchTimer = null;
  const ui = {
    filtriAperti: false,
    galleria: { id: null, idx: 0 },
    vendi: { foto: [] },
    dopoAccesso: null,
    backupInAttesa: null,
    fotoProfilo: null
  };

  /* Foto dei profili del catalogo iniziale (U01…U07); i nuovi account usano le iniziali */
  const AVATAR_FOTO = {
    U01: "assets/img/avatar/U01.jpg",
    U02: "assets/img/avatar/U02.jpg",
    U03: "assets/img/avatar/U03.jpg",
    U04: "assets/img/avatar/U04.jpg",
    U05: "assets/img/avatar/U05.jpg",
    U06: "assets/img/avatar/U06.jpg",
    U07: "assets/img/avatar/U07.jpg"
  };

  /* ======================================================================
     UTILITÀ
     ====================================================================== */
  const esc = (s) =>
    String(s === null || s === undefined ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const eurFmt = new Intl.NumberFormat("it-IT", { style: "currency", currency: "EUR" });
  const eur = (n) => eurFmt.format(Number(n) || 0);

  const numFmt = new Intl.NumberFormat("it-IT", { maximumFractionDigits: 1 });
  const pad2 = (n) => String(n).padStart(2, "0");

  function icon(name, cls) {
    return `<svg class="icon${cls ? " " + cls : ""}" aria-hidden="true" focusable="false"><use href="#${name}"></use></svg>`;
  }

  const MESI = ["gen", "feb", "mar", "apr", "mag", "giu", "lug", "ago", "set", "ott", "nov", "dic"];

  function dataBreve(iso) {
    if (!iso) return "";
    const d = DB.parseData(iso);
    if (!d || Number.isNaN(d.getTime())) return "";
    return `${d.getDate()} ${MESI[d.getMonth()]} ${d.getFullYear()}`;
  }

  function dataOra(iso) {
    if (!iso) return "";
    const d = DB.parseData(iso);
    if (!d || Number.isNaN(d.getTime())) return "";
    return `${dataBreve(iso)}, ${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
  }

  function dataRelativa(iso) {
    if (!iso) return "";
    const d = DB.parseData(iso);
    if (!d) return "";
    const now = new Date();
    const oggi = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const giorno = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    const diff = Math.round((oggi - giorno) / 86400000);
    if (diff === 0) return "Oggi";
    if (diff === 1) return "Ieri";
    return dataBreve(iso);
  }

  /* Iniziali e colore avatar deterministico, con tinte calde della palette terracotta/carbone/crema */
  const TINTE_AVATAR = [
    ["#F6E2D6", "#8A3D1E"],
    ["#FAE6D6", "#8F4A24"],
    ["#F3DCC7", "#7A4426"],
    ["#EFE7DD", "#4A4038"],
    ["#F8EAD6", "#7A5430"],
    ["#F1D3BE", "#7B3718"]
  ];

  function iniziali(u) {
    if (!u) return "?";
    return `${(u.nome || "").charAt(0)}${(u.cognome || "").charAt(0)}`.toUpperCase();
  }

  function tintaAvatar(seed) {
    let h = 0;
    const s = String(seed || "U");
    for (let i = 0; i < s.length; i += 1) h = (h * 31 + s.charCodeAt(i)) % 360;
    return h;
  }

  function avatarHtml(u, size) {
    if (!u) return "";
    const cls = `avatar${size ? " " + size : ""}`;
    const foto = u.foto_profilo || AVATAR_FOTO[u.id_utente];
    if (foto) {
      return `<span class="${cls} avatar--foto" aria-hidden="true"><img src="${esc(foto)}" alt="" width="96" height="96"></span>`;
    }
    const tinta = TINTE_AVATAR[tintaAvatar(u.id_utente) % TINTE_AVATAR.length];
    const st = `background:${tinta[0]};color:${tinta[1]}`;
    return `<span class="${cls}" style="${st}" aria-hidden="true">${esc(iniziali(u))}</span>`;
  }

  function nomeCompleto(u) {
    return u ? `${u.nome} ${u.cognome}` : "Utente";
  }

  function linkIndietro(fallback) {
    return `<a class="back-link" href="#${fallback}" data-action="indietro" data-fallback="#${fallback}">${icon("i-arrow-left")} Indietro</a>`;
  }

  /* ======================================================================
     BADGE E COMPONENTI RIPETUTI
     ====================================================================== */
  function starsHtml(voto, extraClass) {
    const v = Number(voto) || 0;
    let out = `<span class="stars${extraClass ? " " + extraClass : ""}" role="img" aria-label="${numFmt.format(v)} stelle su 5">`;
    for (let i = 1; i <= 5; i += 1) {
      out += `<svg class="icon${i <= Math.round(v) ? "" : " is-off"}" aria-hidden="true" focusable="false"><use href="#i-star-fill"></use></svg>`;
    }
    return out + "</span>";
  }

  function badgeStatoOrdine(stato) {
    const m = {
      "in preparazione": { c: "amber", i: "i-clock", t: "In preparazione" },
      spedito: { c: "blue", i: "i-truck", t: "Spedito" },
      consegnato: { c: "green", i: "i-check", t: "Consegnato" }
    }[stato] || { c: "gray", i: "i-info", t: stato || "—" };
    return `<span class="badge badge--${m.c}">${icon(m.i)} ${m.t}</span>`;
  }

  function badgeStatoOfferta(stato) {
    const m = {
      "in attesa": { c: "amber", i: "i-clock", t: "In attesa" },
      accettata: { c: "green", i: "i-check", t: "Accettata" },
      rifiutata: { c: "red", i: "i-close", t: "Rifiutata" },
      ritirata: { c: "gray", i: "i-close", t: "Ritirata" }
    }[stato] || { c: "gray", i: "i-info", t: stato || "—" };
    return `<span class="badge badge--${m.c}">${icon(m.i)} ${m.t}</span>`;
  }

  function badgeCondizione(cond) {
    const m = {
      "Nuovo con cartellino": "amber",
      Nuovo: "green",
      "Ottime condizioni": "green",
      "Buone condizioni": "blue",
      "Discrete condizioni": "gray"
    }[cond] || "gray";
    return `<span class="badge badge--${m}">${esc(cond)}</span>`;
  }

  function badgeTipo(tipo) {
    const m = {
      "Entità": "green",
      "Entità debole": "amber",
      "Relazione N:M": "terracotta",
      "Generalizzazione": "dark",
      "Sottoclasse": "blue"
    }[tipo] || "gray";
    return `<span class="badge badge--${m}">${esc(tipo)}</span>`;
  }

  function badgeDisponibilita(a) {
    return DB.disponibile(a)
      ? `<span class="badge badge--green">${icon("i-leaf")} Disponibile</span>`
      : `<span class="badge badge--gray">${icon("i-package")} Venduto</span>`;
  }

  /* Condizione abbreviata per le schede del catalogo (es. «Ottime condizioni» → «Ottime») */
  function condizioneBreve(cond) {
    return String(cond || "").replace(/\s+condizioni$/i, "");
  }

  /* Card prodotto in stile catalogo Vinted: foto quadrata, cuore con conteggio,
     titolo, taglia · condizioni, prezzo e totale con spedizione */
  function productCard(a, opts = {}) {
    const uid = DB.getCurrentUserId();
    const disp = DB.disponibile(a);
    const cat = DB.categoria(a.id_categoria);
    const tag = DB.taglia(a.id_taglia);
    const fav = DB.isPreferito(uid, a.id_articolo);
    const nPref = DB.conteggioPreferiti(a.id_articolo);
    const propriaTaglia = disp && tag && a.id_venditore !== uid && DB.isTagliaPreferita(uid, tag.id_taglia);
    const flag = !disp
      ? `<span class="card-flag card-flag--dark">Venduto</span>`
      : propriaTaglia
        ? `<span class="card-flag card-flag--amber">${icon("i-sparkles")} La tua taglia</span>`
        : "";
    const tagliaBreve = tag ? (tag.sistema === "unica" ? "Unica" : tag.etichetta) : (cat ? cat.nome : "");
    const meta = [tagliaBreve, condizioneBreve(a.stato_conservazione)].filter(Boolean).join(" · ");
    const sped = DB.costoSpedizione(a.prezzo);
    const totale = DB.round2(Number(a.prezzo) + sped);
    const popId = `ship-pop-${esc(a.id_articolo)}`;
    return `<article class="product-card${disp ? "" : " product-card--sold"}" data-articolo="${esc(a.id_articolo)}">
      <figure class="product-media">
        <a class="product-media-link" href="#/articolo/${esc(a.id_articolo)}" aria-label="Apri ${esc(a.titolo)}">
          <img src="${esc(DB.thumbDi(a.id_articolo))}" alt="${esc(a.titolo)}" loading="${opts.eager ? "eager" : "lazy"}" decoding="async" width="480" height="600">
        </a>
        ${flag}
        <button type="button" class="fav-btn${fav ? " is-active" : ""}" data-action="toggle-preferito" data-id="${esc(a.id_articolo)}" aria-pressed="${fav}" aria-label="${fav ? "Rimuovi dai preferiti" : "Aggiungi ai preferiti"}: ${esc(a.titolo)}">${icon("i-heart")}${nPref ? `<span class="fav-count">${nPref}</span>` : ""}</button>
      </figure>
      <div class="product-body">
        <a class="product-title" href="#/articolo/${esc(a.id_articolo)}">${esc(a.titolo)}</a>
        <div class="product-meta">${esc(meta)}</div>
        <span class="product-price">${eur(a.prezzo)}</span>
        <div class="product-ship">
          <span class="product-ship-text">${eur(totale)} con spedizione</span>
          <button type="button" class="ship-info" data-action="toggle-spedizione" aria-label="Dettaglio spese per ${esc(a.titolo)}" aria-expanded="false" aria-controls="${popId}">${icon("i-info")}</button>
          <div class="ship-pop" id="${popId}" role="region" aria-label="Dettaglio spese di spedizione" hidden>
            <div class="ship-row"><span>Articolo</span><span>${eur(a.prezzo)}</span></div>
            <div class="ship-row"><span>Spedizione tracciata</span><span>${eur(sped)}</span></div>
            <div class="ship-row ship-row--total"><strong>Totale</strong><strong>${eur(totale)}</strong></div>
            <p class="ship-note">Pagamento simulato, nessun addebito reale.</p>
          </div>
        </div>
      </div>
    </article>`;
  }

  function grigliaProdotti(lista, opts = {}) {
    const nEager = opts.eagerCount || 0;
    return `<div class="product-grid">${lista.map((a, i) => productCard(a, { eager: i < nEager })).join("")}</div>`;
  }

  function statoVuoto({ icona = "i-search", titolo, testo, azione = "" }) {
    return `<div class="empty-state">
      <span class="empty-icon">${icon(icona)}</span>
      <h3>${esc(titolo)}</h3>
      <p>${esc(testo)}</p>
      ${azione}
    </div>`;
  }

  function tabsAttivita(attivo) {
    const uid = DB.getCurrentUserId();
    const nPref = DB.preferitiDi(uid).length;
    const nOff = DB.offerteRicevute(uid).filter((o) => o.stato === "in attesa").length;
    const ord = DB.ordiniDi(uid);
    const nOrd = ord.acquisti.length + ord.vendite.length;
    return `<nav class="tabs" aria-label="Sezioni attività">
      <a class="tab${attivo === "preferiti" ? " is-active" : ""}" href="#/attivita/preferiti">${icon("i-heart")} Preferiti <span class="count">${nPref}</span></a>
      <a class="tab${attivo === "offerte" ? " is-active" : ""}" href="#/attivita/offerte">${icon("i-tag")} Offerte <span class="count${nOff ? " count--alert" : ""}">${nOff}</span></a>
      <a class="tab${attivo === "ordini" ? " is-active" : ""}" href="#/attivita/ordini">${icon("i-package")} Ordini <span class="count">${nOrd}</span></a>
    </nav>`;
  }

  function rigaRecensione(r, mostraAutore = true) {
    const autore = r.autore || DB.utente(r.id_autore);
    return `<article class="review-item">
      <div class="review-head">
        ${mostraAutore ? avatarHtml(autore, "avatar--sm") : ""}
        <strong>${esc(mostraAutore ? nomeCompleto(autore) : r.oggetto || "Recensione")}</strong>
        ${starsHtml(r.voto)}
        <time datetime="${esc(r.data_recensione)}">${esc(dataBreve(r.data_recensione))}</time>
      </div>
      <p>${esc(r.testo)}</p>
      ${r.articoli && r.articoli.length ? `<span class="review-product">per «${esc(r.articoli.map((a) => a.titolo).join(", "))}»</span>` : ""}
    </article>`;
  }

  /* ======================================================================
     TOAST, MODALI, HEADER
     ====================================================================== */
  function toast(msg, tipo) {
    if (!toastsEl) return;
    while (toastsEl.children.length >= 3) toastsEl.firstElementChild.remove();
    const el = document.createElement("div");
    el.className = `toast${tipo ? " toast--" + tipo : ""}`;
    const ic = tipo === "success" ? "i-check" : tipo === "error" ? "i-info" : "i-info";
    el.innerHTML = `${icon(ic)}<span>${esc(msg)}</span>`;
    toastsEl.appendChild(el);
    setTimeout(() => {
      el.classList.add("is-leaving");
      setTimeout(() => el.remove(), 240);
    }, 3400);
  }

  function apriModale(html) {
    chiudiModale();
    modalRoot.innerHTML = `<dialog class="modal" aria-labelledby="modalTitle">${html}</dialog>`;
    const d = modalRoot.querySelector("dialog");
    d.addEventListener("cancel", (e) => {
      e.preventDefault();
      chiudiModale();
    });
    d.addEventListener("click", (e) => {
      if (e.target === d) chiudiModale();
    });
    d.addEventListener("close", () => {
      if (modalRoot.firstElementChild === d) modalRoot.innerHTML = "";
    });
    if (typeof d.showModal === "function") d.showModal();
    else d.setAttribute("open", "");
    return d;
  }

  function chiudiModale() {
    const d = modalRoot.querySelector("dialog");
    if (d && d.open) {
      if (typeof d.close === "function") d.close();
      else d.removeAttribute("open");
    }
    modalRoot.innerHTML = "";
  }

  function mostraErroreModale(msg) {
    const box = document.getElementById("modalError");
    if (!box) {
      if (msg) toast(msg, "error");
      return;
    }
    if (msg) {
      box.textContent = msg;
      box.hidden = false;
    } else {
      box.textContent = "";
      box.hidden = true;
    }
  }

  function aggiornaHeader() {
    const uid = DB.getCurrentUserId();
    const u = DB.utente(uid);
    const chip = document.getElementById("userChip");
    if (!uid || !u) {
      if (chip) {
        chip.hidden = true;
        chip.innerHTML = "";
      }
      document.querySelectorAll(".nav-count").forEach((n) => {
        n.textContent = "";
      });
      const badgeOut = document.getElementById("badgeAttivita");
      if (badgeOut) badgeOut.hidden = true;
      return;
    }
    if (chip) {
      chip.hidden = false;
      chip.innerHTML = `${avatarHtml(u)}<span>${esc(u.nome)}</span>`;
      chip.setAttribute("aria-label", `Profilo di ${nomeCompleto(u)}`);
    }
    const nPref = DB.preferitiDi(uid).length;
    const offerteRicevute = DB.offerteRicevute(uid);
    const nOff = offerteRicevute.filter((o) => o.stato === "in attesa").length;
    const cPref = document.querySelector('[data-count="preferiti"]');
    const cOff = document.querySelector('[data-count="offerte"]');
    if (cPref) cPref.textContent = nPref ? String(nPref) : "";
    if (cOff) cOff.textContent = nOff ? String(nOff) : "";

    const ord = DB.ordiniDi(uid);
    const daSpedire = ord.vendite.filter((o) => o.stato === "in preparazione").length;
    const daConfermare = ord.acquisti.filter((o) => o.stato === "spedito").length;
    const badge = document.getElementById("badgeAttivita");
    if (badge) {
      const totale = nOff + daSpedire + daConfermare;
      badge.hidden = totale === 0;
      badge.textContent = totale > 9 ? "9+" : String(totale);
    }
  }

  function aggiornaNav(route) {
    if (!DB.isAuthenticated()) {
      document.querySelectorAll("[data-top], [data-bottom]").forEach((el) => {
        el.classList.remove("is-active");
        el.removeAttribute("aria-current");
      });
      return;
    }
    const r = route.parts;
    const top = r[0] || "esplora";
    let topKey = "";
    if (["esplora", "cerca", "vendi"].includes(top)) topKey = top;
    else if (top === "attivita") topKey = r[1] || "";
    else if (top === "ordine") topKey = "ordini";
    let bottomKey = "";
    if (["esplora", "cerca", "vendi", "profilo"].includes(top)) bottomKey = top;
    else if (top === "attivita" || top === "ordine") bottomKey = "attivita";
    document.querySelectorAll("[data-top]").forEach((el) => {
      const on = el.dataset.top === topKey;
      el.classList.toggle("is-active", on);
      if (on) el.setAttribute("aria-current", "page");
      else el.removeAttribute("aria-current");
    });
    document.querySelectorAll("[data-bottom]").forEach((el) => {
      const on = el.dataset.bottom === bottomKey;
      el.classList.toggle("is-active", on);
      if (on) el.setAttribute("aria-current", "page");
      else el.removeAttribute("aria-current");
    });
  }

  function aggiornaStatoRete() {
    const pill = document.getElementById("offlinePill");
    if (pill) pill.hidden = navigator.onLine !== false;
  }

  /* ======================================================================
     VISTA: ESPLORA
     ====================================================================== */
  function vistaEsplora() {
    const uid = DB.getCurrentUserId();
    const state = DB.getState();
    const disponibili = DB.articoliDisponibili();
    const totale = state.articoli.length;
    const utenti = state.utenti;
    const ultimi = DB.cerca({ ordina: "recenti" }).slice(0, 12);
    const tagliePref = DB.tagliePreferiteDi(uid);
    const idsTaglie = new Set(tagliePref.map((t) => t.id_taglia));
    const perTaglia = tagliePref.length
      ? disponibili
          .filter((a) => idsTaglie.has(a.id_taglia) && a.id_venditore !== uid)
          .sort((a, b) => (a.data_pubblicazione < b.data_pubblicazione ? 1 : a.data_pubblicazione > b.data_pubblicazione ? -1 : b.id_articolo.localeCompare(a.id_articolo)))
          .slice(0, 4)
      : [];

    const FOTO_CATEGORIA = {
      C01: "assets/img/prodotti/A18-1.jpg",
      C02: "assets/img/prodotti/A16-1.jpg",
      C03: "assets/img/prodotti/A03-1.jpg",
      C04: "assets/img/prodotti/A20-2.jpg",
      C05: "assets/img/prodotti/A21-1.jpg"
    };
    const categorieHtml = state.categorie
      .map((c) => {
        const n = disponibili.filter((a) => a.id_categoria === c.id_categoria).length;
        const img = FOTO_CATEGORIA[c.id_categoria] || "assets/img/prodotti/A13-1.jpg";
        return `<a class="cat-card" href="#/cerca?cat=${esc(c.id_categoria)}">
          <span class="cat-photo"><img src="${img}" alt="" width="600" height="450"></span>
          <span class="cat-info"><strong>${esc(c.nome)}</strong><small>${n} ${n === 1 ? "articolo disponibile" : "articoli disponibili"}</small></span>
          <span class="cat-arrow">${icon("i-chevron-right")}</span>
        </a>`;
      })
      .join("");

    const sezioneTaglie = perTaglia.length
      ? `<section class="section section--tight" aria-labelledby="titolo-taglie">
          <div class="container">
            <div class="section-head">
              <div>
                <h2 class="section-title" id="titolo-taglie">Scelti per le tue <em>taglie</em></h2>
                <p class="section-sub">Articoli disponibili nelle taglie che hai salvato nel profilo: ${tagliePref.map((t) => esc(t.etichetta)).join(", ")}.</p>
              </div>
              <a class="section-link" href="#/profilo">Cambia taglie ${icon("i-arrow-right")}</a>
            </div>
            ${grigliaProdotti(perTaglia)}
          </div>
        </section>`
      : "";

    return `<div class="view">
      <section class="hero">
        <div class="container hero-grid">
          <div class="hero-copy">
            <span class="eyebrow">${icon("i-leaf")} Mercatino dell'usato · PWA</span>
            <h1 class="hero-title">Dai una seconda vita <em>alle cose</em>.</h1>
            <p class="hero-lead">Circola è il mercatino semplice e sostenibile: scopri articoli usati ben tenuti, fai un'offerta o compra in pochi tocchi, e metti in vendita ciò che non usi più.</p>
            <div class="hero-actions">
              <a class="btn btn--outline btn--lg" href="#/vendi">${icon("i-plus")} Vendi un articolo</a>
              <a class="btn btn--ghost btn--lg" href="#/cerca">${icon("i-grid")} Sfoglia tutto</a>
            </div>
            <div class="hero-trust">
              <div class="avatar-stack">${["U01", "U09", "U02", "U14"].map((id) => utenti.find((x) => x.id_utente === id)).filter(Boolean).map((u) => avatarHtml(u)).join("")}</div>
              <p><strong>${utenti.length} utenti registrati · ${disponibili.length} articoli disponibili</strong><span>${totale - disponibili.length} già venduti · annunci e account sincronizzati online</span></p>
            </div>
          </div>
          <div class="hero-collage" aria-hidden="true">
            <div class="hero-mosaic">
              <div class="hm-card hm-a">
                <img src="assets/img/prodotti/A13-1.jpg" alt="" width="900" height="1125">
                <span class="hm-chip">
                  <span class="fc-icon">${icon("i-shield")}</span>
                  <span><strong>Acquisto semplice</strong><small>pagamento simulato, nessun addebito</small></span>
                </span>
                <span class="hm-tag"><strong>${eur(29)}</strong><small>Maglione in lana</small></span>
              </div>
              <div class="hm-card hm-b">
                <img src="assets/img/prodotti/A02-1.jpg" alt="" width="900" height="1125">
                <span class="hm-tag"><strong>${eur(65)}</strong><small>Giacca in pelle</small></span>
              </div>
              <div class="hm-card hm-c">
                <img src="assets/img/prodotti/A03-1.jpg" alt="" width="900" height="1125">
                <span class="hm-chip hm-chip--bottom">
                  <span class="fc-icon fc-icon--accent">${icon("i-tag")}</span>
                  <span><strong>Offerta inviata</strong><small>${eur(32)} · in attesa</small></span>
                </span>
              </div>
              <div class="hm-card hm-d">
                <img src="assets/img/prodotti/A16-1.jpg" alt="" width="900" height="1125">
                <span class="hm-tag"><strong>${eur(44)}</strong><small>Sneakers bianche</small></span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section class="section" aria-labelledby="titolo-categorie">
        <div class="container">
          <div class="section-head">
            <div>
              <h2 class="section-title" id="titolo-categorie">Sfoglia per <em>categoria</em></h2>
              <p class="section-sub">Cinque categorie per orientarti tra abbigliamento, scarpe, accessori, libri e oggetti per la casa.</p>
            </div>
            <a class="section-link" href="#/cerca">Vedi tutto ${icon("i-arrow-right")}</a>
          </div>
          <div class="cat-grid">${categorieHtml}</div>
        </div>
      </section>

      ${sezioneTaglie}

      <section class="section section--tight" aria-labelledby="titolo-arrivi">
        <div class="container">
          <div class="section-head">
            <div>
              <h2 class="section-title" id="titolo-arrivi">Ultimi <em>arrivi</em></h2>
              <p class="section-sub">Gli annunci pubblicati più di recente, pronti per una seconda casa.</p>
            </div>
            <a class="section-link" href="#/cerca">Tutti gli articoli ${icon("i-arrow-right")}</a>
          </div>
          ${ultimi.length ? grigliaProdotti(ultimi) : statoVuoto({ icona: "i-tag", titolo: "Ancora nessun articolo", testo: "Pubblica il primo annuncio del mercatino.", azione: `<a class="btn btn--primary" href="#/vendi">${icon("i-plus")} Vendi un articolo</a>` })}
        </div>
      </section>

      <section class="section">
        <div class="container">
          <div class="cta-banner">
            <div class="cta-banner-text">
              <span class="eyebrow">${icon("i-sparkles")} Vendi con Circola</span>
              <h2>Hai qualcosa che merita una <em>seconda vita</em>?</h2>
              <p>Fotografa, descrivi e pubblica: bastano un minuto e un paio di foto. Gli altri utenti potranno comprarlo subito o farti un'offerta.</p>
            </div>
            <a class="btn btn--cream btn--lg" href="#/vendi">${icon("i-camera")} Pubblica un annuncio</a>
          </div>
        </div>
      </section>
    </div>`;
  }

  /* ======================================================================
     VISTA: CERCA
     ====================================================================== */
  const ORDINAMENTI = [
    ["recenti", "Più recenti"],
    ["prezzo-asc", "Prezzo crescente"],
    ["prezzo-desc", "Prezzo decrescente"],
    ["preferiti", "Più amati"]
  ];
  const CONDIZIONI = ["Nuovo con cartellino", "Nuovo", "Ottime condizioni", "Buone condizioni", "Discrete condizioni"];

  function filtriDaQuery(q) {
    return {
      q: q.q || "",
      cat: q.cat || "",
      taglia: q.taglia || "",
      condizione: q.condizione || "",
      min: q.min || "",
      max: q.max || "",
      ordina: q.ordina || "recenti"
    };
  }

  function etichettaFiltro(key, value) {
    switch (key) {
      case "q": return `Testo: “${value}”`;
      case "cat": { const c = DB.categoria(value); return `Categoria: ${c ? c.nome : value}`; }
      case "taglia": { const t = DB.taglia(value); return `Taglia: ${t ? t.etichetta : value}`; }
      case "condizione": return `Condizione: ${value}`;
      case "min": return `Prezzo da ${eur(value)}`;
      case "max": return `Prezzo fino a ${eur(value)}`;
      default: return "";
    }
  }

  function htmlRisultati(f, lista) {
    const chiavi = ["q", "cat", "taglia", "condizione", "min", "max"].filter((k) => f[k] !== "" && f[k] !== null && f[k] !== undefined);
    const pills = chiavi.length
      ? `<div class="active-filters">${chiavi
          .map((k) => {
            const et = etichettaFiltro(k, f[k]);
            return `<span class="filter-pill">${esc(et)}<button type="button" data-action="rimuovi-filtro" data-key="${k}" aria-label="Rimuovi filtro ${esc(et)}">${icon("i-close")}</button></span>`;
          })
          .join("")}</div>`
      : "";
    if (!lista.length) {
      return pills + statoVuoto({
        icona: "i-search",
        titolo: "Nessun articolo trovato",
        testo: "Prova a togliere qualche filtro o a cercare con una parola diversa. Gli articoli già venduti non compaiono nella ricerca.",
        azione: `<div class="action-row"><button type="button" class="btn btn--primary" data-action="azzera-filtri">${icon("i-refresh")} Azzera i filtri</button><a class="btn btn--outline" href="#/vendi">${icon("i-plus")} Pubblica un annuncio</a></div>`
      });
    }
    return pills + grigliaProdotti(lista, { eagerCount: 8 });
  }

  function testoConteggio(n) {
    return `<strong>${n}</strong> ${n === 1 ? "articolo trovato" : "articoli trovati"}`;
  }

  function impostaValore(el, val) {
    if (el && el.value !== val) el.value = val;
  }

  function syncSearchControls(f) {
    impostaValore(document.getElementById("searchInput"), f.q);
    impostaValore(document.getElementById("filtroTaglia"), f.taglia);
    impostaValore(document.getElementById("filtroCondizione"), f.condizione);
    impostaValore(document.getElementById("filtroMin"), f.min);
    impostaValore(document.getElementById("filtroMax"), f.max);
    impostaValore(document.querySelector('[data-search-control="ordina"]'), f.ordina);
    const clear = document.querySelector(".search-clear");
    if (clear) clear.hidden = !f.q;
    document.querySelectorAll('[data-action="set-cat"]').forEach((b) => {
      b.classList.toggle("is-active", (b.dataset.cat || "") === f.cat);
    });
  }

  function aggiornaRisultati() {
    const route = parseHash();
    const f = filtriDaQuery(route.query);
    const lista = DB.cerca(f);
    syncSearchControls(f);
    const box = document.getElementById("searchResults");
    if (box) box.innerHTML = htmlRisultati(f, lista);
    const cnt = document.getElementById("risultatiCount");
    if (cnt) cnt.innerHTML = testoConteggio(lista.length);
  }

  function updateSearchState(patch) {
    const route = parseHash();
    const next = { ...route.query, ...patch };
    Object.keys(next).forEach((k) => {
      if (next[k] === "" || next[k] === null || next[k] === undefined) delete next[k];
    });
    if (next.ordina === "recenti") delete next.ordina;
    const params = new URLSearchParams();
    Object.keys(next).sort().forEach((k) => params.set(k, next[k]));
    const qs = params.toString();
    history.replaceState(null, "", "#/cerca" + (qs ? "?" + qs : ""));
    aggiornaRisultati();
  }

  function vistaCerca(query) {
    const f = filtriDaQuery(query);
    const lista = DB.cerca(f);
    const state = DB.getState();
    const taglie = state.taglie.slice().sort((a, b) => a.ordine - b.ordine);
    const chipsCat =
      `<button type="button" class="chip${f.cat === "" ? " is-active" : ""}" data-action="set-cat" data-cat="">Tutte</button>` +
      state.categorie
        .map((c) => `<button type="button" class="chip${f.cat === c.id_categoria ? " is-active" : ""}" data-action="set-cat" data-cat="${esc(c.id_categoria)}">${esc(c.nome)}</button>`)
        .join("");

    return `<div class="view">
      <div class="container">
        <section class="page page--tight">
          <div class="page-head">
            <span class="eyebrow">${icon("i-search")} Ricerca</span>
            <h1 class="page-title">Trova il tuo prossimo <em>tesoro</em></h1>
            <p class="page-sub">Cerca per parola chiave e filtra per categoria, taglia, condizioni e prezzo. Vengono mostrati solo gli articoli ancora disponibili.</p>
          </div>

          <div class="search-top">
            <div class="search-bar">
              ${icon("i-search")}
              <input id="searchInput" type="search" data-search-control="q" value="${esc(f.q)}" placeholder="Cerca: sneakers, giacca, lampada, Milano…" autocomplete="off" aria-label="Cerca articoli" enterkeyhint="search">
              <button type="button" class="search-clear" data-action="pulisci-q" aria-label="Cancella il testo di ricerca"${f.q ? "" : " hidden"}>${icon("i-close")}</button>
            </div>
          </div>

          <div class="search-layout">
            <aside class="filters-panel${ui.filtriAperti ? " is-open" : ""}" id="filtersPanel" aria-label="Filtri di ricerca">
              <div class="filters-head">
                <strong>Filtri</strong>
                <button type="button" class="text-link" data-action="azzera-filtri">Azzera</button>
              </div>
              <div class="filter-group">
                <span class="filter-label">Categoria</span>
                <div class="cat-chips">${chipsCat}</div>
              </div>
              <div class="filter-group">
                <label for="filtroTaglia">Taglia</label>
                <select id="filtroTaglia" class="input" data-search-control="taglia">
                  <option value="">Tutte le taglie</option>
                  ${taglie.map((t) => `<option value="${esc(t.id_taglia)}"${f.taglia === t.id_taglia ? " selected" : ""}>${esc(t.etichetta)} · ${esc(t.sistema)}</option>`).join("")}
                </select>
              </div>
              <div class="filter-group">
                <label for="filtroCondizione">Condizioni</label>
                <select id="filtroCondizione" class="input" data-search-control="condizione">
                  <option value="">Qualsiasi condizione</option>
                  ${CONDIZIONI.map((c) => `<option value="${esc(c)}"${f.condizione === c ? " selected" : ""}>${esc(c)}</option>`).join("")}
                </select>
              </div>
              <div class="filter-group">
                <span class="filter-label">Prezzo (€)</span>
                <div class="price-inputs">
                  <input id="filtroMin" class="input" type="number" min="0" step="1" inputmode="numeric" placeholder="Min" data-search-control="min" value="${esc(f.min)}" aria-label="Prezzo minimo in euro">
                  <input id="filtroMax" class="input" type="number" min="0" step="1" inputmode="numeric" placeholder="Max" data-search-control="max" value="${esc(f.max)}" aria-label="Prezzo massimo in euro">
                </div>
              </div>
              <p class="hint">I filtri vengono scritti nell'indirizzo della pagina: puoi copiarlo e condividerlo.</p>
            </aside>

            <div class="search-main">
              <div class="results-head">
                <p class="results-count" id="risultatiCount" aria-live="polite">${testoConteggio(lista.length)}</p>
                <div class="results-tools">
                  <button type="button" class="btn btn--outline btn--sm filters-toggle" data-action="toggle-filtri" aria-expanded="${ui.filtriAperti}" aria-controls="filtersPanel">${icon("i-filter")} Filtri</button>
                  <select class="input sort-select" data-search-control="ordina" aria-label="Ordina i risultati">
                    ${ORDINAMENTI.map(([v, t]) => `<option value="${v}"${f.ordina === v ? " selected" : ""}>${t}</option>`).join("")}
                  </select>
                </div>
              </div>
              <div id="searchResults">${htmlRisultati(f, lista)}</div>
            </div>
          </div>
        </section>
      </div>
    </div>`;
  }

  /* ======================================================================
     VISTA: DETTAGLIO ARTICOLO
     ====================================================================== */
  function vistaNonTrovato(titolo, testo, link = "#/esplora", etichetta = "Torna a Esplora") {
    return `<div class="view"><div class="container"><section class="page">${statoVuoto({
      icona: "i-compass",
      titolo,
      testo,
      azione: `<a class="btn btn--primary" href="${link}">${icon("i-arrow-left")} ${esc(etichetta)}</a>`
    })}</section></div></div>`;
  }

  function vistaArticolo(id) {
    const a = DB.articolo(id);
    if (!a) return vistaNonTrovato("Articolo non trovato", "L'annuncio che stai cercando non esiste o non è più disponibile.");
    const uid = DB.getCurrentUserId();
    const foto = DB.fotoDi(a.id_articolo);
    if (ui.galleria.id !== a.id_articolo || ui.galleria.idx >= foto.length) ui.galleria = { id: a.id_articolo, idx: 0 };
    const idx = ui.galleria.idx;
    const attiva = foto[idx] || { url: DB.copertinaDi(a.id_articolo), didascalia: a.titolo };
    const cat = DB.categoria(a.id_categoria);
    const tag = DB.taglia(a.id_taglia);
    const vend = DB.utente(a.id_venditore);
    const isOwn = a.id_venditore === uid;
    const disp = DB.disponibile(a);
    const val = DB.valutazioneVenditore(a.id_venditore);
    const annunciAttivi = DB.articoliDiVenditore(a.id_venditore, true).length;
    const fav = DB.isPreferito(uid, a.id_articolo);
    const nPref = DB.conteggioPreferiti(a.id_articolo);
    const offMia = DB.offertaInAttesa(uid, a.id_articolo);
    const inAttesaArt = DB.offertePerArticolo(a.id_articolo).filter((o) => o.stato === "in attesa").length;
    const ordine = a.id_ordine ? DB.ordine(a.id_ordine) : null;

    let cta = "";
    if (isOwn) {
      const linkOrdine = ordine && (ordine.id_venditore === uid || ordine.id_acquirente === uid)
        ? `<a class="btn btn--soft btn--sm" href="#/ordine/${esc(ordine.id_ordine)}">${icon("i-package")} Vedi l'ordine</a>`
        : "";
      cta = `<div class="own-banner">${icon("i-info")}<div>
        <strong>Questo è un tuo annuncio</strong>
        ${disp
          ? `Hai <b>${inAttesaArt}</b> ${inAttesaArt === 1 ? "offerta in attesa" : "offerte in attesa"} e <b>${nPref}</b> ${nPref === 1 ? "persona lo ha salvato" : "persone lo hanno salvato"} nei preferiti.`
          : "L'articolo è stato venduto: puoi seguire l'ordine dalla pagina dedicata."}
        <div class="own-stats">
          ${disp ? `<a class="btn btn--soft btn--sm" href="#/attivita/offerte">${icon("i-tag")} Vedi offerte ricevute</a>` : linkOrdine}
          <a class="btn btn--outline btn--sm" href="#/profilo">${icon("i-user")} I miei annunci</a>
        </div>
      </div></div>`;
    } else if (!disp) {
      cta = `<div class="sold-banner">${icon("i-package")}<div><strong>Venduto</strong>Questo articolo è già stato acquistato. Dai un'occhiata agli articoli simili qui sotto.</div></div>`;
    } else {
      cta = `<div class="detail-cta">
        <button type="button" class="btn btn--accent btn--lg btn--wide" data-action="apri-checkout" data-id="${esc(a.id_articolo)}">${icon("i-euro")} Compra ora · ${eur(a.prezzo)}</button>
        ${offMia
          ? `<button type="button" class="btn btn--primary" disabled>${icon("i-clock")} Offerta inviata</button>`
          : `<button type="button" class="btn btn--primary" data-action="apri-offerta" data-id="${esc(a.id_articolo)}">${icon("i-tag")} Fai un'offerta</button>`}
        <button type="button" class="btn btn--outline${fav ? " is-active" : ""}" data-action="toggle-preferito" data-id="${esc(a.id_articolo)}" aria-pressed="${fav}">${icon("i-heart")}<span data-fav-label>${fav ? "Salvato" : "Salva"}</span></button>
      </div>`;
      if (offMia) {
        cta += `<div class="notice notice--amber">${icon("i-clock")}<div><strong>Offerta in attesa di risposta</strong>Hai offerto ${eur(offMia.importo)} per questo articolo. Il venditore può accettare o rifiutare; puoi ritirarla quando vuoi.<div class="own-stats"><button type="button" class="btn btn--outline btn--sm" data-action="ritira-offerta" data-id="${esc(offMia.id_offerta)}">Ritira offerta</button></div></div></div>`;
      }
    }

    const frecce = foto.length > 1
      ? `<button type="button" class="icon-btn gallery-arrow gallery-arrow--prev" data-action="gallery-prev" aria-label="Foto precedente">${icon("i-arrow-left")}</button><button type="button" class="icon-btn gallery-arrow gallery-arrow--next" data-action="gallery-next" aria-label="Foto successiva">${icon("i-arrow-right")}</button>`
      : "";
    const flagFoto = !disp
      ? `<span class="card-flag card-flag--dark">Venduto</span>`
      : isOwn
        ? `<span class="card-flag card-flag--green">Il tuo annuncio</span>`
        : "";

    const gallery = `<div class="gallery">
      <div class="gallery-main">
        <img id="galleryMainImg" src="${esc(attiva.url)}" alt="${esc(attiva.didascalia || a.titolo)}" width="900" height="1125">
        ${flagFoto}${frecce}
      </div>
      ${foto.length > 1
        ? `<div class="gallery-thumbs">${foto
            .map((f, i) => `<button type="button" class="thumb${i === idx ? " is-active" : ""}" data-action="gallery" data-index="${i}" aria-label="Mostra foto ${i + 1} di ${foto.length}"><img src="${esc(f.url)}" alt="${esc(f.didascalia || a.titolo)}"></button>`)
            .join("")}</div>`
        : ""}
    </div>`;

    const specs = [
      ["Categoria", cat ? cat.nome : "—"],
      ["Taglia", tag ? tag.etichetta : "—"],
      ["Marca", a.marca || "—"],
      ["Colore", a.colore || "—"],
      ["Pubblicato", dataRelativa(a.data_pubblicazione)],
      ["Codice annuncio", a.id_articolo]
    ]
      .map(([k, v]) => `<div class="spec"><span>${esc(k)}</span><strong>${esc(v)}</strong></div>`)
      .join("");

    const correlati = DB.articoliCorrelati(a, 4);
    const recVend = DB.recensioniDiVenditore(a.id_venditore);

    return `<div class="view">
      <div class="container">
        <section class="page page--tight">
          ${linkIndietro("/esplora")}
          <div class="detail-layout">
            ${gallery}
            <div class="detail-info">
              <div class="detail-tags">
                ${cat ? `<span class="badge badge--gray">${icon("i-" + cat.icona)} ${esc(cat.nome)}</span>` : ""}
                ${badgeCondizione(a.stato_conservazione)}
                ${tag ? `<span class="badge badge--cream">Taglia ${esc(tag.etichetta)}</span>` : ""}
              </div>
              <h1 class="detail-title">${esc(a.titolo)}</h1>
              <div class="detail-price-row">
                <span class="detail-price">${eur(a.prezzo)}</span>
                <span class="detail-price-note">${disp ? `Spedizione tracciata da ${eur(DB.costoSpedizione(a.prezzo))}` : "Articolo venduto"}</span>
              </div>
              <div class="detail-specs">${specs}</div>
              <p class="detail-desc">${esc(a.descrizione)}</p>
              <a class="seller-card" href="#/venditore/${esc(vend.id_utente)}">
                ${avatarHtml(vend, "avatar--lg")}
                <span class="seller-card-info">
                  <strong>${esc(nomeCompleto(vend))}</strong>
                  <small>${val.media ? starsHtml(val.media) + `<span>${numFmt.format(val.media)} · ${val.conteggio} ${val.conteggio === 1 ? "recensione" : "recensioni"}</span>` : "<span>Nessuna recensione</span>"}</small>
                  <small>${icon("i-map-pin")} ${esc(vend.citta)} · ${annunciAttivi} ${annunciAttivi === 1 ? "annuncio attivo" : "annunci attivi"}</small>
                </span>
                ${icon("i-chevron-right", "chev")}
              </a>
              ${cta}
              <div class="detail-extra-links">
                <span class="detail-pref-count">${icon("i-heart")} ${nPref === 0 ? "Nessuno lo ha ancora salvato" : nPref === 1 ? "1 persona lo ha salvato" : `${nPref} persone lo hanno salvato`}</span>
                <button type="button" class="text-link" data-action="condividi" data-id="${esc(a.id_articolo)}">${icon("i-share")} Condividi</button>
              </div>
            </div>
          </div>

          <div class="detail-below">
            ${correlati.length
              ? `<section aria-labelledby="titolo-simili">
                  <div class="section-head">
                    <div>
                      <h2 class="section-title" id="titolo-simili">Altri tesori in <em>${esc(cat ? cat.nome : "catalogo")}</em></h2>
                      <p class="section-sub">Articoli disponibili della stessa categoria.</p>
                    </div>
                    <a class="section-link" href="#/cerca?cat=${esc(a.id_categoria)}">Vedi tutti ${icon("i-arrow-right")}</a>
                  </div>
                  ${grigliaProdotti(correlati)}
                </section>`
              : ""}
            ${recVend.length
              ? `<section aria-labelledby="titolo-rec-venditore">
                  <div class="section-head">
                    <div>
                      <h2 class="section-title" id="titolo-rec-venditore">Cosa dicono di <em>${esc(vend.nome)}</em></h2>
                      <p class="section-sub">Le recensioni ricevute come venditore.</p>
                    </div>
                    <a class="section-link" href="#/venditore/${esc(vend.id_utente)}">Profilo venditore ${icon("i-arrow-right")}</a>
                  </div>
                  <div class="reviews-list">${recVend.slice(0, 3).map((r) => rigaRecensione(r, true)).join("")}</div>
                </section>`
              : ""}
          </div>
        </section>
      </div>
    </div>`;
  }

  /* ======================================================================
     VISTA: VENDI
     ====================================================================== */
  const MAX_FOTO = 5;

  function vistaVendi() {
    const state = DB.getState();
    const uid = DB.getCurrentUserId();
    const u = DB.utente(uid);
    const taglie = state.taglie.slice().sort((a, b) => a.ordine - b.ordine);

    return `<div class="view">
      <div class="container">
        <section class="page">
          <div class="page-head">
            <span class="eyebrow">${icon("i-plus")} Vendi</span>
            <h1 class="page-title">Dai una seconda vita a <em>ciò che non usi</em></h1>
            <p class="page-sub">Stai pubblicando come <strong>${esc(nomeCompleto(u))}</strong>. Compila il modulo: l'annuncio sarà visibile subito a tutti gli utenti.</p>
          </div>

          <form class="sell-layout" id="formVendi" data-form="vendi" novalidate>
            <div class="form-card">
              <div class="form-block">
                <div class="form-block-head"><h2>1. Le foto</h2><p>La prima foto diventa la copertina dell'annuncio. Puoi caricarne fino a 5.</p></div>
                <label class="upload-zone" id="uploadZone" for="fotoInput">
                  <input type="file" id="fotoInput" accept="image/*" multiple>
                  <span class="upload-icon">${icon("i-camera")}</span>
                  <strong>Trascina qui le foto o tocca per sceglierle</strong>
                  <small>JPG, PNG o WebP · massimo 5 foto · <span id="uploadCount">${ui.vendi.foto.length} di ${MAX_FOTO}</span></small>
                </label>
                <div class="upload-previews" id="uploadPreviews"></div>
              </div>

              <div class="form-block">
                <div class="form-block-head"><h2>2. I dettagli</h2><p>Più informazioni dai, più facile sarà vendere.</p></div>
                <div class="form-grid">
                  <div class="field field--full">
                    <label for="vTitolo">Titolo <span class="req">*</span></label>
                    <input class="input" id="vTitolo" name="titolo" type="text" maxlength="70" required placeholder="Es. Giacca di jeans oversize" autocomplete="off">
                  </div>
                  <div class="field">
                    <label for="vCategoria">Categoria <span class="req">*</span></label>
                    <select class="input" id="vCategoria" name="id_categoria" required>
                      <option value="">Scegli…</option>
                      ${state.categorie.map((c) => `<option value="${esc(c.id_categoria)}">${esc(c.nome)}</option>`).join("")}
                    </select>
                  </div>
                  <div class="field">
                    <label for="vTaglia">Taglia <span class="req">*</span></label>
                    <select class="input" id="vTaglia" name="id_taglia" required>
                      <option value="">Scegli…</option>
                      ${taglie.map((t) => `<option value="${esc(t.id_taglia)}">${esc(t.etichetta)} · ${esc(t.sistema)}</option>`).join("")}
                    </select>
                  </div>
                  <div class="field">
                    <label for="vCondizione">Condizioni <span class="req">*</span></label>
                    <select class="input" id="vCondizione" name="stato_conservazione" required>
                      <option value="">Scegli…</option>
                      ${CONDIZIONI.map((c) => `<option value="${esc(c)}">${esc(c)}</option>`).join("")}
                    </select>
                  </div>
                  <div class="field">
                    <label for="vPrezzo">Prezzo <span class="req">*</span></label>
                    <div class="input-prefix"><span>€</span><input class="input" id="vPrezzo" name="prezzo" type="text" inputmode="decimal" placeholder="24,90" required autocomplete="off"></div>
                  </div>
                  <div class="field">
                    <label for="vMarca">Marca</label>
                    <input class="input" id="vMarca" name="marca" type="text" maxlength="40" placeholder="Es. Basic Wear" autocomplete="off">
                  </div>
                  <div class="field">
                    <label for="vColore">Colore</label>
                    <input class="input" id="vColore" name="colore" type="text" maxlength="30" placeholder="Es. Blu" autocomplete="off">
                  </div>
                </div>
              </div>

              <div class="form-block">
                <div class="form-block-head"><h2>3. La descrizione</h2><p>Racconta pregi e difetti reali: chi compra apprezza la sincerità.</p></div>
                <div class="field">
                  <label class="sr-only" for="vDescrizione">Descrizione</label>
                  <textarea class="input" id="vDescrizione" name="descrizione" maxlength="600" required placeholder="Es. Indossata poche volte, nessun segno di usura. Vestibilità regolare, spedita in busta protettiva."></textarea>
                  <div class="char-count"><span id="vDescrizioneCount">0</span>/600</div>
                </div>
              </div>

              <div class="form-error" id="vendiError" role="alert" hidden></div>
              <div class="action-row" style="margin-top:18px">
                <button type="submit" class="btn btn--accent btn--lg">${icon("i-upload")} Pubblica annuncio</button>
                <button type="reset" class="btn btn--ghost">${icon("i-refresh")} Svuota</button>
              </div>
            </div>

            <aside class="sell-aside">
              <div class="panel">
                <div class="panel-head"><h2 class="panel-title">Consigli per vendere</h2></div>
                <ul class="tips-list">
                  <li><span class="tip-icon">${icon("i-camera")}</span><span>Scatta foto con luce naturale e su sfondo neutro.</span></li>
                  <li><span class="tip-icon">${icon("i-info")}</span><span>Indica sempre eventuali difetti: eviti contestazioni e recensioni negative.</span></li>
                  <li><span class="tip-icon">${icon("i-euro")}</span><span>Guarda il prezzo di articoli simili già in vendita.</span></li>
                  <li><span class="tip-icon">${icon("i-truck")}</span><span>Spedisci entro 48 ore: corriere e codice di tracking vengono generati dall'app.</span></li>
                </ul>
              </div>
            </aside>
          </form>
        </section>
      </div>
    </div>`;
  }

  function aggiornaPreviewFoto() {
    const box = document.getElementById("uploadPreviews");
    const cnt = document.getElementById("uploadCount");
    if (cnt) cnt.textContent = `${ui.vendi.foto.length} di ${MAX_FOTO}`;
    if (!box) return;
    box.innerHTML = ui.vendi.foto
      .map((url, i) => `<div class="upload-item"><img src="${esc(url)}" alt="Foto ${i + 1} caricata"><button type="button" class="upload-remove" data-action="rimuovi-foto" data-index="${i}" aria-label="Rimuovi foto ${i + 1}">${icon("i-close")}</button>${i === 0 ? `<span class="upload-cover-tag">Copertina</span>` : ""}</div>`)
      .join("");
  }

  function comprimiImmagine(file) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        try {
          const MAX = 1000;
          const scala = Math.min(1, MAX / Math.max(img.naturalWidth || 1, img.naturalHeight || 1));
          const w = Math.max(1, Math.round((img.naturalWidth || 1) * scala));
          const h = Math.max(1, Math.round((img.naturalHeight || 1) * scala));
          const canvas = document.createElement("canvas");
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext("2d");
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(0, 0, w, h);
          ctx.drawImage(img, 0, 0, w, h);
          URL.revokeObjectURL(url);
          resolve(canvas.toDataURL("image/jpeg", 0.82));
        } catch (err) {
          URL.revokeObjectURL(url);
          reject(err);
        }
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        reject(new Error("immagine non leggibile"));
      };
      img.src = url;
    });
  }

  function comprimiFotoProfilo(file) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        try {
          const w = img.naturalWidth || 1;
          const h = img.naturalHeight || 1;
          const lato = Math.min(w, h);
          const sx = (w - lato) / 2;
          const sy = (h - lato) / 2;
          const canvas = document.createElement("canvas");
          canvas.width = 400;
          canvas.height = 400;
          const ctx = canvas.getContext("2d");
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(0, 0, 400, 400);
          ctx.imageSmoothingEnabled = true;
          ctx.imageSmoothingQuality = "high";
          ctx.drawImage(img, sx, sy, lato, lato, 0, 0, 400, 400);
          URL.revokeObjectURL(url);
          resolve(canvas.toDataURL("image/jpeg", 0.85));
        } catch (err) {
          URL.revokeObjectURL(url);
          reject(err);
        }
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        reject(new Error("immagine non leggibile"));
      };
      img.src = url;
    });
  }

  async function gestisciFotoProfilo(file) {
    if (!file) return;
    if (!file.type || !file.type.startsWith("image/")) {
      mostraErroreModale("Il file scelto non è un'immagine.");
      return;
    }
    if (file.size > 12 * 1024 * 1024) {
      mostraErroreModale("La foto è troppo grande (massimo 12 MB).");
      return;
    }
    try {
      const dataUrl = await comprimiFotoProfilo(file);
      ui.fotoProfilo = dataUrl;
      const box = document.getElementById("fotoProfiloPreview");
      if (box) box.innerHTML = `<span class="avatar avatar--xl avatar--foto" aria-hidden="true"><img src="${esc(dataUrl)}" alt="" width="96" height="96"></span>`;
      const btn = document.getElementById("fotoProfiloSalva");
      if (btn) {
        btn.disabled = false;
        btn.removeAttribute("aria-disabled");
      }
      const stato = document.getElementById("fotoProfiloStato");
      if (stato) {
        stato.textContent = "Foto pronta: tocca «Salva foto» per aggiornare il profilo.";
        stato.hidden = false;
      }
      mostraErroreModale("");
    } catch (err) {
      mostraErroreModale("Impossibile leggere questa immagine: prova con un'altra foto.");
    }
  }

  function mostraErroreVendi(msg) {
    const box = document.getElementById("vendiError");
    if (!box) {
      if (msg) toast(msg, "error");
      return;
    }
    if (msg) {
      box.innerHTML = `${icon("i-info")}<span>${esc(msg)}</span>`;
      box.hidden = false;
      box.scrollIntoView({ block: "center", behavior: "smooth" });
    } else {
      box.hidden = true;
      box.innerHTML = "";
    }
  }

  async function gestisciFoto(fileList) {
    const files = Array.from(fileList || []);
    if (!files.length) return;
    const problemi = [];
    for (const file of files) {
      if (ui.vendi.foto.length >= MAX_FOTO) {
        problemi.push(`Puoi aggiungere al massimo ${MAX_FOTO} foto.`);
        break;
      }
      if (!file.type || !file.type.startsWith("image/")) {
        problemi.push(`«${file.name}» non è un'immagine.`);
        continue;
      }
      if (file.size > 12 * 1024 * 1024) {
        problemi.push(`«${file.name}» è troppo grande (massimo 12 MB).`);
        continue;
      }
      try {
        const dataUrl = await comprimiImmagine(file);
        ui.vendi.foto.push(dataUrl);
      } catch (err) {
        problemi.push(`Impossibile leggere «${file.name}».`);
      }
    }
    aggiornaPreviewFoto();
    const box = document.getElementById("vendiError");
    if (problemi.length) {
      if (box) {
        box.innerHTML = `${icon("i-info")}<span>${esc(problemi.join(" "))}</span>`;
        box.hidden = false;
      } else {
        toast(problemi[0], "error");
      }
    } else if (box) {
      box.hidden = true;
    }
  }

  function pulsanteInAttesa(btn, attesa, testoAttesa) {
    if (!btn) return;
    if (attesa) {
      if (!btn.dataset.testoOriginale) btn.dataset.testoOriginale = btn.innerHTML;
      btn.disabled = true;
      btn.setAttribute("aria-busy", "true");
      btn.textContent = testoAttesa || "Salvataggio in corso…";
    } else {
      if (btn.dataset.testoOriginale) {
        btn.innerHTML = btn.dataset.testoOriginale;
        delete btn.dataset.testoOriginale;
      }
      btn.disabled = false;
      btn.removeAttribute("aria-busy");
    }
  }

  async function handleVendiSubmit(form) {
    mostraErroreVendi("");
    const fd = new FormData(form);
    const rawPrezzo = String(fd.get("prezzo") || "").trim().replace(",", ".");
    const prezzo = rawPrezzo === "" ? NaN : Number(rawPrezzo);
    if (!Number.isFinite(prezzo)) {
      mostraErroreVendi("Inserisci un prezzo valido, ad esempio 24,90.");
      const el = document.getElementById("vPrezzo");
      if (el) el.focus();
      return;
    }
    const btnInvio = form.querySelector('button[type="submit"]');
    try {
      const nuovo = DB.pubblicaArticolo({
        titolo: fd.get("titolo"),
        descrizione: fd.get("descrizione"),
        prezzo,
        id_categoria: fd.get("id_categoria"),
        id_taglia: fd.get("id_taglia"),
        stato_conservazione: fd.get("stato_conservazione"),
        marca: fd.get("marca"),
        colore: fd.get("colore"),
        foto: ui.vendi.foto.slice()
      });
      ui.vendi.foto = [];
      aggiornaHeader();
      pulsanteInAttesa(btnInvio, true, "Pubblicazione in corso…");
      const esito = await DB.syncNow();
      pulsanteInAttesa(btnInvio, false);
      if (esito.ok) toast(`Annuncio pubblicato: ${nuovo.titolo}`, "success");
      location.hash = `#/articolo/${nuovo.id_articolo}`;
    } catch (err) {
      pulsanteInAttesa(btnInvio, false);
      mostraErroreVendi(err.message || "Controlla i dati inseriti e riprova.");
    }
  }

  /* ======================================================================
     VISTA: ATTIVITÀ — PREFERITI
     ====================================================================== */
  function vistaPreferiti() {
    const uid = DB.getCurrentUserId();
    const prefs = DB.preferitiDi(uid);
    const lista = prefs.map((p) => p.articolo);
    const disponibili = lista.filter(DB.disponibile).length;
    return `<div class="view">
      <div class="container">
        <section class="page">
          ${tabsAttivita("preferiti")}
          <div class="page-head page-head--row">
            <div>
              <span class="eyebrow">${icon("i-heart")} Attività</span>
              <h1 class="page-title">I tuoi <em>preferiti</em></h1>
              <p class="page-sub">${lista.length ? `${lista.length} articoli salvati, di cui ${disponibili} ancora disponibili.` : "Salva gli articoli che ti interessano con il cuore: li ritroverai qui."}</p>
            </div>
            ${lista.length ? `<a class="btn btn--outline" href="#/cerca">${icon("i-search")} Scopri altri articoli</a>` : ""}
          </div>
          ${lista.length
            ? grigliaProdotti(lista)
            : statoVuoto({
                icona: "i-heart",
                titolo: "Nessun preferito, per ora",
                testo: "Tocca il cuore su un annuncio per ritrovarlo qui. I preferiti sono la relazione molti-a-molti tra Utente e Articolo.",
                azione: `<a class="btn btn--primary" href="#/esplora">${icon("i-compass")} Esplora gli articoli</a>`
              })}
        </section>
      </div>
    </div>`;
  }

  /* ======================================================================
     VISTA: ATTIVITÀ — OFFERTE
     ====================================================================== */
  function offerCard(o, tipo) {
    const a = o.articolo;
    const thumb = DB.thumbDi(a.id_articolo);
    const data = dataOra(o.data_ora);
    const ordine = o.stato === "accettata" && a.id_ordine ? a.id_ordine : null;
    let azioni = "";
    if (tipo === "ricevuta" && o.stato === "in attesa") {
      azioni = `<div class="offer-actions">
        <button type="button" class="btn btn--primary btn--sm" data-action="apri-accetta" data-id="${esc(o.id_offerta)}">${icon("i-check")} Accetta</button>
        <button type="button" class="btn btn--outline btn--sm" data-action="rifiuta-offerta" data-id="${esc(o.id_offerta)}">${icon("i-close")} Rifiuta</button>
      </div>`;
    } else if (ordine) {
      azioni = `<div class="offer-actions"><a class="btn btn--soft btn--sm" href="#/ordine/${esc(ordine)}">${icon("i-package")} Vedi ordine</a></div>`;
    } else if (tipo === "inviata" && o.stato === "in attesa") {
      azioni = `<div class="offer-actions"><button type="button" class="btn btn--outline btn--sm" data-action="ritira-offerta" data-id="${esc(o.id_offerta)}">${icon("i-close")} Ritira</button></div>`;
    }
    const chi = tipo === "ricevuta"
      ? `Da ${esc(nomeCompleto(o.offerente))} <span class="muted">@${esc(o.offerente ? o.offerente.username : "")}</span> · ${esc(data)}`
      : `A ${esc(nomeCompleto(o.venditore))} · ${esc(data)}`;
    return `<article class="offer-card" data-offerta="${esc(o.id_offerta)}">
      <a class="offer-thumb" href="#/articolo/${esc(a.id_articolo)}" aria-label="Apri ${esc(a.titolo)}"><img src="${esc(thumb)}" alt="${esc(a.titolo)}" loading="lazy"></a>
      <div class="offer-info">
        <strong><a href="#/articolo/${esc(a.id_articolo)}">${esc(a.titolo)}</a></strong>
        <div class="offer-sub">${badgeStatoOfferta(o.stato)}<span>${chi}</span></div>
      </div>
      <div class="offer-amount"><strong>${eur(o.importo)}</strong><small>su ${eur(a.prezzo)} richiesti</small></div>
      ${azioni}
    </article>`;
  }

  function vistaOfferte() {
    const uid = DB.getCurrentUserId();
    const ricevute = DB.offerteRicevute(uid);
    const inviate = DB.offerteInviate(uid);
    const ricevuteOrd = ricevute
      .slice()
      .sort((a, b) => {
        const pa = a.stato === "in attesa" ? 0 : 1;
        const pb = b.stato === "in attesa" ? 0 : 1;
        if (pa !== pb) return pa - pb;
        return a.data_ora < b.data_ora ? 1 : -1;
      });
    const inviateOrd = inviate
      .slice()
      .sort((a, b) => {
        const pa = a.stato === "in attesa" ? 0 : 1;
        const pb = b.stato === "in attesa" ? 0 : 1;
        if (pa !== pb) return pa - pb;
        return a.data_ora < b.data_ora ? 1 : -1;
      });
    const inAttesa = ricevute.filter((o) => o.stato === "in attesa").length;

    return `<div class="view">
      <div class="container">
        <section class="page">
          ${tabsAttivita("offerte")}
          <div class="page-head">
            <span class="eyebrow">${icon("i-tag")} Attività</span>
            <h1 class="page-title">Le tue <em>offerte</em></h1>
            <p class="page-sub">Le offerte sono la relazione molti-a-molti tra Utente e Articolo: ogni riga conserva importo, data e stato.</p>
          </div>

          <section class="subsection" style="margin-top:0" aria-labelledby="titolo-ricevute">
            <h2 class="subsection-title" id="titolo-ricevute">Offerte ricevute <span class="count-bubble">${ricevute.length}</span> ${inAttesa ? `<span class="badge badge--amber">${icon("i-clock")} ${inAttesa} in attesa</span>` : ""}</h2>
            <p class="section-sub hint--spaced">Offerte fatte dagli altri utenti sui tuoi annunci. Se ne accetti una, l'ordine viene creato subito con l'indirizzo e il metodo di pagamento predefiniti dell'acquirente.</p>
            ${ricevuteOrd.length
              ? `<div class="offer-list">${ricevuteOrd.map((o) => offerCard(o, "ricevuta")).join("")}</div>`
              : statoVuoto({ icona: "i-tag", titolo: "Nessuna offerta ricevuta", testo: "Quando qualcuno farà un'offerta su un tuo annuncio, la troverai qui.", azione: `<a class="btn btn--primary" href="#/vendi">${icon("i-plus")} Pubblica un annuncio</a>` })}
          </section>

          <section class="subsection" aria-labelledby="titolo-inviate">
            <h2 class="subsection-title" id="titolo-inviate">Offerte inviate <span class="count-bubble">${inviateOrd.length}</span></h2>
            <p class="section-sub hint--spaced">Le offerte che hai fatto sugli articoli degli altri utenti. Puoi ritirarle finché sono in attesa.</p>
            ${inviateOrd.length
              ? `<div class="offer-list">${inviateOrd.map((o) => offerCard(o, "inviata")).join("")}</div>`
              : statoVuoto({ icona: "i-tag", titolo: "Nessuna offerta inviata", testo: "Apri un articolo disponibile e tocca «Fai un'offerta» per proporre il tuo prezzo.", azione: `<a class="btn btn--primary" href="#/cerca">${icon("i-search")} Cerca articoli</a>` })}
          </section>
        </section>
      </div>
    </div>`;
  }

  /* ======================================================================
     VISTA: ATTIVITÀ — ORDINI
     ====================================================================== */
  function orderCard(o, ruolo) {
    const arts = DB.articoliDiOrdine(o.id_ordine);
    const tot = DB.totaleOrdine(o.id_ordine);
    const altro = ruolo === "acquirente" ? DB.utente(o.id_venditore) : DB.utente(o.id_acquirente);
    const etichettaAltro = ruolo === "acquirente" ? "Venditore" : "Acquirente";
    return `<a class="order-card" href="#/ordine/${esc(o.id_ordine)}">
      <div class="order-card-top">
        <span class="order-num">${esc(o.numero)}</span>
        <span class="row">${badgeStatoOrdine(o.stato)}<span class="order-date">${esc(dataBreve(o.data_ordine))}</span></span>
      </div>
      <div class="order-card-body">
        <div class="order-thumbs">${arts.slice(0, 3).map((x) => `<img src="${esc(DB.thumbDi(x.id_articolo))}" alt="${esc(x.titolo)}" loading="lazy">`).join("")}</div>
        <div class="order-card-info">
          <strong>${esc(arts.map((x) => x.titolo).join(" + ") || "Articoli non disponibili")}</strong>
          <small>${etichettaAltro}: ${esc(nomeCompleto(altro))}</small>
        </div>
      </div>
      <div class="order-card-foot">
        <span>${arts.length} ${arts.length === 1 ? "articolo" : "articoli"} · ${esc(dataBreve(o.data_ordine))}</span>
        <strong>${eur(tot.totale)}</strong>
      </div>
    </a>`;
  }

  function vistaOrdini() {
    const uid = DB.getCurrentUserId();
    const { acquisti, vendite } = DB.ordiniDi(uid);
    const totAcq = acquisti.reduce((s, o) => s + DB.totaleOrdine(o.id_ordine).totale, 0);
    const totVen = vendite.reduce((s, o) => s + DB.totaleOrdine(o.id_ordine).totale, 0);
    return `<div class="view">
      <div class="container">
        <section class="page">
          ${tabsAttivita("ordini")}
          <div class="page-head">
            <span class="eyebrow">${icon("i-package")} Attività</span>
            <h1 class="page-title">I tuoi <em>ordini</em></h1>
            <p class="page-sub">Acquisti e vendite conclusi su Circola. Ogni ordine collega articoli, spedizione, pagamento e (dopo la consegna) una recensione.</p>
          </div>

          <section class="subsection" style="margin-top:0" aria-labelledby="titolo-acquisti">
            <h2 class="subsection-title" id="titolo-acquisti">I miei acquisti <span class="count-bubble">${acquisti.length}</span> ${acquisti.length ? `<span class="hint">totale ${eur(totAcq)}</span>` : ""}</h2>
            ${acquisti.length
              ? `<div class="order-list">${acquisti.map((o) => orderCard(o, "acquirente")).join("")}</div>`
              : statoVuoto({ icona: "i-bag", titolo: "Nessun acquisto", testo: "Gli articoli che compri compariranno qui con spedizione, pagamento e recensione.", azione: `<a class="btn btn--primary" href="#/cerca">${icon("i-search")} Cerca articoli</a>` })}
          </section>

          <section class="subsection" aria-labelledby="titolo-vendite">
            <h2 class="subsection-title" id="titolo-vendite">Le mie vendite <span class="count-bubble">${vendite.length}</span> ${vendite.length ? `<span class="hint">totale ${eur(totVen)}</span>` : ""}</h2>
            ${vendite.length
              ? `<div class="order-list">${vendite.map((o) => orderCard(o, "venditore")).join("")}</div>`
              : statoVuoto({ icona: "i-package", titolo: "Nessuna vendita", testo: "Quando qualcuno comprerà un tuo articolo (o accetterai un'offerta), l'ordine comparirà qui.", azione: `<a class="btn btn--outline" href="#/vendi">${icon("i-plus")} Pubblica un annuncio</a>` })}
          </section>
        </section>
      </div>
    </div>`;
  }

  /* ======================================================================
     VISTA: DETTAGLIO ORDINE
     ====================================================================== */
  function infoLine(icona, titolo, valoreHtml, extraHtml) {
    return `<div class="info-line">${icon(icona)}<div><strong>${esc(titolo)}</strong><span>${valoreHtml}</span>${extraHtml ? `<small>${extraHtml}</small>` : ""}</div></div>`;
  }

  function partyLine(u, ruolo) {
    if (!u) return "";
    return `<a class="info-line party-link" href="#/venditore/${esc(u.id_utente)}">${avatarHtml(u)}<div><strong>${esc(ruolo)}</strong><span>${esc(nomeCompleto(u))}</span><small>${esc(u.citta)} · @${esc(u.username)} · vedi profilo</small></div></a>`;
  }

  function vistaOrdine(id) {
    const uid = DB.getCurrentUserId();
    const o = DB.ordine(id);
    if (!o) return vistaNonTrovato("Ordine non trovato", "L'ordine richiesto non esiste.", "#/attivita/ordini", "Vai ai miei ordini");
    const isBuyer = o.id_acquirente === uid;
    const isSeller = o.id_venditore === uid;
    if (!isBuyer && !isSeller) {
      const u = DB.utente(uid);
      return `<div class="view"><div class="container"><section class="page">
        ${linkIndietro("/attivita/ordini")}
        ${statoVuoto({
          icona: "i-shield",
          titolo: "Questo ordine non è tuo",
          testo: `L'ordine ${o.numero} appartiene ad altri utenti. Stai usando l'account di ${nomeCompleto(u)}: esci e accedi con l'account giusto per visualizzarlo.`,
          azione: `<div class="action-row"><button type="button" class="btn btn--primary" data-action="logout">${icon("i-logout")} Esci e cambia account</button><a class="btn btn--outline" href="#/attivita/ordini">${icon("i-package")} I miei ordini</a></div>`
        })}
      </section></div></div>`;
    }

    const arts = DB.articoliDiOrdine(o.id_ordine);
    const sped = DB.spedizioneDiOrdine(o.id_ordine);
    const pag = DB.pagamentoDiOrdine(o.id_ordine);
    const met = pag ? DB.metodo(pag.id_metodo) : null;
    const ind = DB.indirizzo(o.id_indirizzo);
    const rec = DB.recensioneDiOrdine(o.id_ordine);
    const autoreRec = rec ? DB.utente(rec.id_autore) : null;
    const vend = DB.utente(o.id_venditore);
    const acq = DB.utente(o.id_acquirente);
    const tot = DB.totaleOrdine(o.id_ordine);
    const ruolo = isBuyer ? "Acquirente" : "Venditore";

    let azione = "";
    let suggerimento = "";
    if (isSeller && o.stato === "in preparazione") {
      azione = `<button type="button" class="btn btn--accent btn--lg" data-action="spedisci-ordine" data-id="${esc(o.id_ordine)}">${icon("i-truck")} Spedisci ordine</button>`;
      suggerimento = "Tocca a te: prepara il pacco e registra la spedizione.";
    } else if (isBuyer && o.stato === "spedito") {
      azione = `<button type="button" class="btn btn--primary btn--lg" data-action="consegna-ordine" data-id="${esc(o.id_ordine)}">${icon("i-check")} Conferma consegna</button>`;
      suggerimento = "Il pacco è in viaggio: conferma la consegna quando lo ricevi.";
    } else if (isBuyer && o.stato === "consegnato" && !rec) {
      azione = `<button type="button" class="btn btn--accent btn--lg" data-action="apri-recensione" data-id="${esc(o.id_ordine)}">${icon("i-star")} Lascia una recensione</button>`;
      suggerimento = "Com'è andata? Raccontalo agli altri utenti.";
    }

    const fasi = [
      { label: "Ordine effettuato", data: o.data_ordine, stato: "done" },
      { label: "In preparazione", data: o.data_ordine, stato: o.stato === "in preparazione" ? "current" : "done" },
      { label: "Spedito", data: sped ? sped.data_spedizione : null, stato: o.stato === "spedito" ? "current" : o.stato === "consegnato" ? "done" : "" },
      { label: "Consegnato", data: sped ? sped.data_consegna : null, stato: o.stato === "consegnato" ? "done" : "" }
    ];
    const timeline = `<ol class="timeline" aria-label="Avanzamento dell'ordine">${fasi
      .map((f) => {
        const cls = f.stato === "done" ? " is-done" : f.stato === "current" ? " is-current" : "";
        const ic = f.stato === "done" ? icon("i-check") : f.stato === "current" ? icon("i-clock") : "";
        return `<li class="timeline-step${cls}"><span class="timeline-dot">${ic}</span><span>${esc(f.label)}</span>${f.data ? `<small class="timeline-date">${esc(dataBreve(f.data))}</small>` : ""}</li>`;
      })
      .join("")}</ol>`;

    const items = arts
      .map((a) => {
        const cat = DB.categoria(a.id_categoria);
        const tag = DB.taglia(a.id_taglia);
        return `<div class="order-item">
          <img src="${esc(DB.thumbDi(a.id_articolo))}" alt="${esc(a.titolo)}">
          <div class="order-item-info">
            <strong><a href="#/articolo/${esc(a.id_articolo)}">${esc(a.titolo)}</a></strong>
            <small>${esc(cat ? cat.nome : "")} · Taglia ${esc(tag ? tag.etichetta : "—")} · ${esc(a.stato_conservazione)}</small>
          </div>
          <span class="order-item-price">${eur(a.prezzo)}</span>
        </div>`;
      })
      .join("");

    const pannelloArticoli = `<div class="panel">
      <div class="panel-head"><h2 class="panel-title">Articoli dell'ordine</h2><span class="badge badge--gray">${arts.length} ${arts.length === 1 ? "articolo" : "articoli"}</span></div>
      ${items}
      <hr class="divider">
      <div class="summary-rows">
        <div class="summary-row"><span>Subtotale articoli</span><span>${eur(tot.subtotale)}</span></div>
        <div class="summary-row"><span>Spedizione${sped ? ` (${esc(sped.corriere)})` : ""}</span><span>${eur(tot.spedizione)}</span></div>
      </div>
      <div class="summary-total"><span>Totale ordine</span><strong>${eur(tot.totale)}</strong></div>
      <p class="hint hint--spaced">Il totale è un attributo derivato: somma dei prezzi degli articoli più il costo di spedizione, quindi non viene memorizzato nel database.</p>
    </div>`;

    let pannelloRec = "";
    if (rec) {
      pannelloRec = `<div class="panel">
        <div class="panel-head"><h2 class="panel-title">Recensione</h2><span class="badge badge--green">${icon("i-check")} Pubblicata</span></div>
        <div class="review-item review-item--plain">
          <div class="review-head">${avatarHtml(autoreRec, "avatar--sm")}<strong>${esc(nomeCompleto(autoreRec))}</strong>${starsHtml(rec.voto)}<time datetime="${esc(rec.data_recensione)}">${esc(dataBreve(rec.data_recensione))}</time></div>
          <p>${esc(rec.testo)}</p>
        </div>
      </div>`;
    } else if (isBuyer && o.stato === "consegnato") {
      pannelloRec = `<div class="panel">
        <div class="panel-head"><h2 class="panel-title">Recensione</h2><span class="badge badge--amber">${icon("i-star")} Da scrivere</span></div>
        <p class="hint">Hai ricevuto il pacco? Lascia una recensione a ${esc(vend ? vend.nome : "venditore")}: è collegata a questo ordine (relazione 1:1) e comparirà sul suo profilo.</p>
        <div class="own-stats"><button type="button" class="btn btn--accent btn--sm" data-action="apri-recensione" data-id="${esc(o.id_ordine)}">${icon("i-star")} Lascia una recensione</button></div>
      </div>`;
    } else {
      const testo = isBuyer
        ? "Potrai lasciare una recensione dopo aver confermato la consegna."
        : o.stato === "consegnato"
          ? "L'acquirente non ha ancora lasciato una recensione per questo ordine."
          : "L'acquirente potrà lasciare una recensione dopo la consegna.";
      pannelloRec = `<div class="panel">
        <div class="panel-head"><h2 class="panel-title">Recensione</h2><span class="badge badge--gray">Non ancora</span></div>
        <p class="hint">${esc(testo)}</p>
      </div>`;
    }

    const pannelloSpedizione = `<div class="panel">
      <div class="panel-head"><h2 class="panel-title">Spedizione</h2>${sped ? `<span class="badge badge--${sped.stato === "Consegnato" ? "green" : sped.stato === "In transito" ? "blue" : "amber"}">${esc(sped.stato)}</span>` : ""}</div>
      ${sped
        ? infoLine("i-truck", "Corriere", esc(sped.corriere)) +
          infoLine("i-tag", "Codice tracking", sped.codice_tracking ? `<span class="cell-code">${esc(sped.codice_tracking)}</span>` : `<span class="muted">Non ancora assegnato</span>`) +
          (sped.data_spedizione ? infoLine("i-clock", "Spedito il", esc(dataBreve(sped.data_spedizione))) : "") +
          (sped.data_consegna ? infoLine("i-check", "Consegnato il", esc(dataBreve(sped.data_consegna))) : "") +
          infoLine("i-euro", "Costo di spedizione", esc(eur(sped.costo)))
        : `<p class="hint">Nessuna spedizione registrata.</p>`}
    </div>`;

    const pannelloPagamento = `<div class="panel">
      <div class="panel-head"><h2 class="panel-title">Pagamento</h2>${pag ? `<span class="badge badge--green">${icon("i-check")} ${esc(pag.stato.charAt(0).toUpperCase() + pag.stato.slice(1))}</span>` : ""}</div>
      ${pag && met
        ? infoLine(met.tipo === "PayPal" ? "i-wallet" : "i-credit-card", "Metodo", esc(met.etichetta), esc(met.dettaglio)) +
          infoLine("i-euro", "Importo pagato", esc(eur(pag.importo))) +
          infoLine("i-clock", "Data e ora", esc(dataOra(pag.data_ora)))
        : `<p class="hint">Nessun pagamento registrato.</p>`}
    </div>`;

    const pannelloIndirizzo = ind
      ? `<div class="panel">
          <div class="panel-head"><h2 class="panel-title">Indirizzo di consegna</h2></div>
          ${infoLine("i-user", "Intestatario", esc(ind.intestatario))}
          ${infoLine("i-map-pin", "Indirizzo", esc(`${ind.via} ${ind.civico}`), esc(`${ind.cap} ${ind.citta} (${ind.provincia}), ${ind.paese}`))}
        </div>`
      : "";

    const pannelloParti = `<div class="panel">
      <div class="panel-head"><h2 class="panel-title">Parti dell'ordine</h2></div>
      ${partyLine(vend, "Venditore")}
      ${partyLine(acq, "Acquirente")}
    </div>`;

    return `<div class="view">
      <div class="container">
        <section class="page page--tight">
          ${linkIndietro("/attivita/ordini")}
          <div class="order-head">
            <div>
              <span class="eyebrow">${icon("i-package")} Ordine ${esc(o.numero)}</span>
              <h1 class="page-title">Dettaglio <em>ordine</em></h1>
              <p class="page-sub">Effettuato il ${esc(dataBreve(o.data_ordine))} · Stai guardando l'ordine come <strong>${ruolo}</strong>.</p>
            </div>
            <div class="order-actions">
              ${badgeStatoOrdine(o.stato)}
              ${azione}
              ${suggerimento ? `<span class="hint">${esc(suggerimento)}</span>` : ""}
            </div>
          </div>
          ${timeline}
          <div class="order-layout">
            <div class="order-main">
              ${pannelloArticoli}
              ${pannelloRec}
            </div>
            <aside class="order-side">
              ${pannelloSpedizione}
              ${pannelloPagamento}
              ${pannelloIndirizzo}
              ${pannelloParti}
            </aside>
          </div>
        </section>
      </div>
    </div>`;
  }

  /* ======================================================================
     VISTA: PROFILO
     ====================================================================== */
  function vistaProfilo() {
    const state = DB.getState();
    const uid = DB.getCurrentUserId();
    const u = DB.utente(uid);
    const val = DB.valutazioneVenditore(uid);
    const annunci = DB.articoliDiVenditore(uid, false);
    const ord = DB.ordiniDi(uid);
    const tagliePref = DB.tagliePreferiteDi(uid);
    const idsPref = new Set(tagliePref.map((t) => t.id_taglia));
    const indirizzi = DB.indirizziDi(uid);
    const metodi = DB.metodiDi(uid);
    const taglie = state.taglie.slice().sort((a, b) => a.ordine - b.ordine);

    const righeAnnunci = annunci.length
      ? annunci
          .map((a) => {
            const cat = DB.categoria(a.id_categoria);
            const tag = DB.taglia(a.id_taglia);
            const disp = DB.disponibile(a);
            const ordineCollegato = a.id_ordine ? DB.ordine(a.id_ordine) : null;
            const puoVedereOrdine = ordineCollegato && (ordineCollegato.id_venditore === uid || ordineCollegato.id_acquirente === uid);
            return `<div class="listing-row">
              <img src="${esc(DB.thumbDi(a.id_articolo))}" alt="" loading="lazy">
              <div class="listing-info">
                <strong><a href="#/articolo/${esc(a.id_articolo)}">${esc(a.titolo)}</a></strong>
                <small><span>${esc(cat ? cat.nome : "")}</span><span>·</span><span>Taglia ${esc(tag ? tag.etichetta : "—")}</span><span>·</span>${badgeDisponibilita(a)}</small>
              </div>
              <div class="listing-price">
                <strong>${eur(a.prezzo)}</strong>
                ${!disp && puoVedereOrdine ? `<small><a class="link" href="#/ordine/${esc(a.id_ordine)}">Vedi ordine</a></small>` : ""}
              </div>
            </div>`;
          })
          .join("")
      : `<p class="hint">Non hai ancora pubblicato annunci. Metti in vendita qualcosa che non usi più!</p><div class="own-stats"><a class="btn btn--accent btn--sm" href="#/vendi">${icon("i-plus")} Pubblica un annuncio</a></div>`;

    const bottoniTaglie = taglie
      .map((t) => {
        const on = idsPref.has(t.id_taglia);
        return `<button type="button" class="size-toggle${on ? " is-on" : ""}" data-action="toggle-taglia" data-id="${esc(t.id_taglia)}" aria-pressed="${on}">${esc(t.etichetta)}</button>`;
      })
      .join("");

    const listaIndirizzi = indirizzi.length
      ? indirizzi
          .map((i) => `<div class="address-card"><span class="address-icon">${icon("i-map-pin")}</span><div><strong>${esc(i.intestatario)}</strong><small>${esc(i.via)} ${esc(i.civico)} · ${esc(i.cap)} ${esc(i.citta)} (${esc(i.provincia)}) · ${esc(i.paese)}</small></div></div>`)
          .join("")
      : `<p class="hint">Nessun indirizzo salvato.</p>`;

    const listaMetodi = metodi.length
      ? metodi
          .map((m) => `<div class="payment-card">
            <span class="payment-icon${m.tipo === "PayPal" ? " payment-icon--paypal" : ""}">${icon(m.tipo === "PayPal" ? "i-wallet" : "i-credit-card")}</span>
            <div class="grow"><strong>${esc(m.etichetta)}</strong><small>${esc(m.dettaglio)} · ${esc(m.intestatario)}</small></div>
            ${m.predefinito ? `<span class="badge badge--green">Predefinito</span>` : ""}
          </div>`)
          .join("")
      : `<p class="hint">Nessun metodo di pagamento salvato.</p>`;

    return `<div class="view">
      <div class="container">
        <section class="page">
          <div class="profile-head">
            <div class="profile-cover" aria-hidden="true"></div>
            <div class="profile-main">
            <button type="button" class="profile-avatar-btn" data-action="apri-foto-profilo" aria-label="Cambia foto profilo" title="Cambia foto profilo">
              ${avatarHtml(u, "avatar--xl")}
              <span class="profile-avatar-edit" aria-hidden="true">${icon("i-camera")}</span>
            </button>
            <div class="profile-id">
              <h1>${esc(nomeCompleto(u))}</h1>
              <div class="username">@${esc(u.username)} · ${esc(u.email)}</div>
              <div class="profile-meta">
                <span>${icon("i-map-pin")} ${esc(u.citta)}</span>
                <span>${icon("i-clock")} Iscritto il ${esc(dataBreve(u.data_iscrizione))}</span>
                <span>${icon("i-star")} ${val.media ? `${numFmt.format(val.media)} su 5 (${val.conteggio} ${val.conteggio === 1 ? "recensione" : "recensioni"})` : "Nessuna recensione"}</span>
                <span>${icon("i-package")} ${ord.acquisti.length} acquisti · ${ord.vendite.length} vendite</span>
              </div>
              ${u.bio ? `<p class="profile-bio">${esc(u.bio)}</p>` : ""}
              <div class="profile-account-actions">
                <button type="button" class="btn btn--soft btn--sm" data-action="apri-foto-profilo">${icon("i-camera")} Cambia foto</button>
                <button type="button" class="btn btn--soft btn--sm" data-action="apri-modifica-profilo">${icon("i-user")} Modifica profilo</button>
                <button type="button" class="btn btn--soft btn--sm" data-action="apri-cambia-password">${icon("i-shield")} Cambia password</button>
              </div>
            </div>
            <div class="profile-actions">
              <button type="button" class="btn btn--outline" data-action="logout">${icon("i-logout")} Esci dall'account</button>
            </div>
            </div>
          </div>

          <div class="notice mb-18">${icon("i-shield")}<div><strong>Account e dati condivisi</strong>Hai effettuato l'accesso come <b>${esc(u.email)}</b>. Account, password (salvate come hash SHA-256 con sale), annunci, offerte e ordini sono nel database Circola su Supabase e vengono copiati in locale per l'uso offline. Esci per entrare con un altro account o crearne uno nuovo.</div></div>

          <div class="profile-grid">
            <div class="stack-col">
              <div class="panel">
                <div class="panel-head"><h2 class="panel-title">I miei annunci</h2><a class="text-link" href="#/vendi">${icon("i-plus")} Nuovo annuncio</a></div>
                <div class="mini-listings">${righeAnnunci}</div>
              </div>
              <div class="panel">
                <div class="panel-head"><h2 class="panel-title">Taglie preferite</h2><span class="hint" id="tagliePrefCount">${tagliePref.length} ${tagliePref.length === 1 ? "selezionata" : "selezionate"}</span></div>
                <p class="hint mb-12">Scegli le taglie che ti interessano: useremo questa relazione N:M (Utente–Taglia) per consigliarti articoli nella pagina Esplora.</p>
                <div class="pref-sizes">${bottoniTaglie}</div>
              </div>
            </div>

            <div class="stack-col">
              <div class="panel">
                <div class="panel-head"><h2 class="panel-title">Indirizzi di spedizione <span class="hint">${indirizzi.length}</span></h2><button type="button" class="btn btn--soft btn--sm" data-action="apri-indirizzo">${icon("i-plus")} Aggiungi</button></div>
                ${listaIndirizzi}
              </div>
              <div class="panel">
                <div class="panel-head"><h2 class="panel-title">Metodi di pagamento <span class="hint">${metodi.length}</span></h2><button type="button" class="btn btn--soft btn--sm" data-action="apri-metodo">${icon("i-plus")} Aggiungi</button></div>
                ${listaMetodi}
              </div>
              <div class="panel" id="backupPanel">
                <div class="panel-head"><h2 class="panel-title">Backup e ripristino</h2></div>
                <p class="hint">Circola salva i dati nel database condiviso su <strong>Supabase</strong> e ne tiene una copia locale nel browser (localStorage, chiave <span class="cell-code">circola_db_v1</span>) per funzionare anche offline; la sessione resta solo su questo dispositivo (<span class="cell-code">circola_sessione_v1</span>). Il backup JSON contiene tutti i dati del database, compresi gli hash delle password con il loro sale (mai le password in chiaro) e non include la sessione attiva: conservalo in un luogo sicuro.</p>
                <div class="backup-actions">
                  <button type="button" class="btn btn--soft btn--sm" data-action="esporta-backup">${icon("i-upload")} Esporta backup JSON</button>
                  <button type="button" class="btn btn--outline btn--sm" data-action="scegli-backup">${icon("i-install")} Importa backup JSON</button>
                  <input type="file" id="importBackupInput" accept=".json,application/json" hidden>
                  <button type="button" class="btn btn--danger-soft btn--sm" data-action="apri-reset">${icon("i-refresh")} Ripristina dati demo</button>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>`;
  }

  /* ======================================================================
     VISTA: PROFILO PUBBLICO VENDITORE
     ====================================================================== */
  function vistaVenditore(id) {
    const u = DB.utente(id);
    if (!u) return vistaNonTrovato("Venditore non trovato", "Questo profilo non esiste o l'utente non è più registrato.");
    const uid = DB.getCurrentUserId();
    const val = DB.valutazioneVenditore(id);
    const attivi = DB.articoliDiVenditore(id, true);
    const concluse = DB.ordiniDi(id).vendite.filter((o) => o.stato === "consegnato").length;
    const rec = DB.recensioniDiVenditore(id);
    const isSelf = id === uid;

    return `<div class="view">
      <div class="container">
        <section class="page page--tight">
          ${linkIndietro("/esplora")}
          <div class="seller-hero">
            ${avatarHtml(u, "avatar--xl")}
            <div class="seller-hero-info">
              <h1>${esc(nomeCompleto(u))}</h1>
              <div class="username">@${esc(u.username)}</div>
              ${u.bio ? `<p class="profile-bio">${esc(u.bio)}</p>` : ""}
              <div class="seller-badges">
                <span class="badge badge--gray">${icon("i-map-pin")} ${esc(u.citta)}</span>
                <span class="badge badge--gray">${icon("i-clock")} Iscritto il ${esc(dataBreve(u.data_iscrizione))}</span>
                <span class="badge badge--gray">${icon("i-package")} ${concluse} ${concluse === 1 ? "vendita conclusa" : "vendite concluse"}</span>
              </div>
            </div>
            <div class="seller-hero-rating">
              <strong>${val.media ? numFmt.format(val.media) : "—"}</strong>
              ${val.media ? starsHtml(val.media) : ""}
              <small>${val.media ? `${val.conteggio} ${val.conteggio === 1 ? "recensione" : "recensioni"}` : "Nessuna recensione"}</small>
            </div>
          </div>

          ${isSelf ? `<div class="notice mb-18">${icon("i-info")}<div><strong>Questa è la tua pagina pubblica</strong>È così che gli altri utenti vedono il tuo profilo. Gestisci annunci, taglie preferite e dati del tuo account dal tuo profilo.<div class="own-stats"><a class="btn btn--soft btn--sm" href="#/profilo">${icon("i-user")} Vai al mio profilo</a></div></div></div>` : ""}

          <div class="stack">
            <section aria-labelledby="titolo-annunci-venditore">
              <div class="section-head">
                <div>
                  <h2 class="section-title" id="titolo-annunci-venditore">Annunci <em>attivi</em></h2>
                  <p class="section-sub">${attivi.length} ${attivi.length === 1 ? "articolo disponibile" : "articoli disponibili"} di ${esc(u.nome)}.</p>
                </div>
              </div>
              ${attivi.length
                ? grigliaProdotti(attivi)
                : statoVuoto({ icona: "i-tag", titolo: "Nessun annuncio attivo", testo: `${esc(u.nome)} non ha articoli disponibili in questo momento. Torna a trovarci presto!`, azione: `<a class="btn btn--primary" href="#/cerca">${icon("i-search")} Cerca altri articoli</a>` })}
            </section>

            <section aria-labelledby="titolo-rec-venditore-pub">
              <div class="section-head">
                <div>
                  <h2 class="section-title" id="titolo-rec-venditore-pub">Recensioni <em>ricevute</em></h2>
                  <p class="section-sub">${rec.length ? `${rec.length} ${rec.length === 1 ? "recensione" : "recensioni"} lasciate dagli acquirenti dopo la consegna.` : "Ancora nessuna recensione: arrivano dagli acquirenti dopo la consegna."}</p>
                </div>
              </div>
              ${rec.length ? `<div class="reviews-list">${rec.map((r) => rigaRecensione(r, true)).join("")}</div>` : ""}
            </section>
          </div>
        </section>
      </div>
    </div>`;
  }

  /* ======================================================================
     MODALI
     ====================================================================== */
  function prodottoMini(a) {
    const cat = DB.categoria(a.id_categoria);
    const tag = DB.taglia(a.id_taglia);
    return `<div class="modal-product">
      <img src="${esc(DB.thumbDi(a.id_articolo))}" alt="${esc(a.titolo)}">
      <div><strong>${esc(a.titolo)}</strong><small>${esc(a.id_articolo)} · ${esc(cat ? cat.nome : "")} · Taglia ${esc(tag ? tag.etichetta : "—")}</small></div>
    </div>`;
  }

  function apriCheckout(idArticolo) {
    const uid = DB.getCurrentUserId();
    const a = DB.articolo(idArticolo);
    if (!a || !DB.disponibile(a)) {
      toast("Questo articolo non è più disponibile.", "error");
      render({ keepScroll: true });
      return;
    }
    const indirizzi = DB.indirizziDi(uid);
    const metodi = DB.metodiDi(uid);
    const costo = DB.costoSpedizione(a.prezzo);
    const totale = DB.round2(Number(a.prezzo) + costo);
    if (!indirizzi.length || !metodi.length) {
      apriModale(`<div class="modal-head"><div><h2 id="modalTitle">Dati mancanti</h2><p>Per comprare serve un indirizzo e un metodo di pagamento.</p></div><button type="button" class="modal-close" data-action="chiudi-modale" aria-label="Chiudi modale">${icon("i-close")}</button></div>
        <div class="modal-body"><p class="hint">Puoi aggiungere ${!indirizzi.length && !metodi.length ? "un indirizzo di spedizione e un metodo di pagamento" : !indirizzi.length ? "un indirizzo di spedizione" : "un metodo di pagamento"} dal tuo profilo in pochi secondi, poi torna qui a completare l'acquisto.</p></div>
        <div class="modal-foot"><button type="button" class="btn btn--ghost" data-action="chiudi-modale">Chiudi</button><button type="button" class="btn btn--primary" data-action="vai-profilo">${icon("i-user")} Vai al profilo</button></div>`);
      return;
    }
    const optsInd = indirizzi
      .map((i, idx) => `<label class="option-card"><input type="radio" name="indirizzo" value="${esc(i.id_indirizzo)}"${idx === 0 ? " checked" : ""}><span><strong>${esc(i.intestatario)}</strong><small>${esc(i.via)} ${esc(i.civico)}, ${esc(i.cap)} ${esc(i.citta)} (${esc(i.provincia)})</small></span></label>`)
      .join("");
    const optsMet = metodi
      .map((m, idx) => `<label class="option-card"><input type="radio" name="metodo" value="${esc(m.id_metodo)}"${idx === 0 ? " checked" : ""}><span><strong>${esc(m.etichetta)}${m.predefinito ? ' <span class="badge badge--green">Predefinito</span>' : ""}</strong><small>${esc(m.dettaglio)} · ${esc(m.intestatario)}</small></span></label>`)
      .join("");
    apriModale(`<form class="modal-form" data-form="checkout" novalidate>
      <div class="modal-head"><div><h2 id="modalTitle">Conferma acquisto</h2><p>Controlla indirizzo e pagamento prima di confermare.</p></div><button type="button" class="modal-close" data-action="chiudi-modale" aria-label="Chiudi modale">${icon("i-close")}</button></div>
      <div class="modal-body">
        <input type="hidden" name="id" value="${esc(a.id_articolo)}">
        ${prodottoMini(a)}
        <span class="modal-section-label">Indirizzo di spedizione</span>
        <div class="option-list">${optsInd}</div>
        <span class="modal-section-label">Metodo di pagamento</span>
        <div class="option-list">${optsMet}</div>
        <div class="checkout-summary">
          <div class="summary-rows">
            <div class="summary-row"><span>Articolo</span><span>${eur(a.prezzo)}</span></div>
            <div class="summary-row"><span>Spedizione tracciata</span><span>${eur(costo)}</span></div>
          </div>
          <div class="summary-total"><span>Totale</span><strong>${eur(totale)}</strong></div>
        </div>
        <div class="form-error hint--spaced" id="modalError" role="alert" hidden></div>
      </div>
      <div class="modal-foot"><button type="button" class="btn btn--ghost" data-action="chiudi-modale">Annulla</button><button type="submit" class="btn btn--accent">${icon("i-shield")} Conferma e paga ${eur(totale)}</button></div>
    </form>`);
  }

  function apriOfferta(idArticolo) {
    const a = DB.articolo(idArticolo);
    if (!a || !DB.disponibile(a)) {
      toast("Questo articolo non è più disponibile.", "error");
      render({ keepScroll: true });
      return;
    }
    const vend = DB.utente(a.id_venditore);
    const suggerito = Math.max(1, Math.floor(a.prezzo * 0.85 * 2) / 2);
    const quick = [...new Set([0.9, 0.8, 0.7].map((p) => Math.max(0.5, Math.round(a.prezzo * p * 2) / 2)).filter((v) => v > 0 && v < a.prezzo))].slice(0, 3);
    const d = apriModale(`<form class="modal-form" data-form="offerta" novalidate>
      <div class="modal-head"><div><h2 id="modalTitle">Fai un'offerta</h2><p>Proponi il tuo prezzo a ${esc(vend ? vend.nome : "venditore")}: potrà accettare o rifiutare.</p></div><button type="button" class="modal-close" data-action="chiudi-modale" aria-label="Chiudi modale">${icon("i-close")}</button></div>
      <div class="modal-body">
        <input type="hidden" name="id" value="${esc(a.id_articolo)}">
        ${prodottoMini(a)}
        <div class="field">
          <label for="offertaImporto">La tua offerta (€) <span class="req">*</span></label>
          <div class="input-prefix"><span>€</span><input class="input" id="offertaImporto" name="importo" type="number" min="0.5" step="0.5" inputmode="decimal" value="${suggerito}" required></div>
          <div class="quick-amounts">${quick.map((v) => `<button type="button" class="chip" data-action="imposta-offerta" data-importo="${v}">${eur(v)}</button>`).join("")}</div>
          <p class="hint">Prezzo richiesto: ${eur(a.prezzo)}. L'offerta deve essere inferiore. Se il venditore accetta, l'ordine viene creato subito con il tuo indirizzo e metodo di pagamento predefiniti.</p>
        </div>
        <div class="form-error hint--spaced" id="modalError" role="alert" hidden></div>
      </div>
      <div class="modal-foot"><button type="button" class="btn btn--ghost" data-action="chiudi-modale">Annulla</button><button type="submit" class="btn btn--accent">${icon("i-tag")} Invia offerta</button></div>
    </form>`);
    const inp = d.querySelector("#offertaImporto");
    if (inp) {
      inp.focus();
      inp.select();
    }
  }

  function apriAccetta(idOfferta) {
    const state = DB.getState();
    const off = state.offerte.find((o) => o.id_offerta === idOfferta);
    if (!off || off.stato !== "in attesa") {
      toast("Offerta non più valida.", "error");
      render({ keepScroll: true });
      return;
    }
    const a = DB.articolo(off.id_articolo);
    const offerente = DB.utente(off.id_utente);
    const ind = DB.indirizzoPredefinito(off.id_utente);
    const met = DB.metodoPredefinito(off.id_utente);
    const costo = DB.costoSpedizione(off.importo);
    const totale = DB.round2(Number(off.importo) + costo);
    apriModale(`<form class="modal-form" data-form="accetta" novalidate>
      <div class="modal-head"><div><h2 id="modalTitle">Accettare l'offerta?</h2><p>${esc(nomeCompleto(offerente))} offre ${eur(off.importo)} per «${esc(a.titolo)}».</p></div><button type="button" class="modal-close" data-action="chiudi-modale" aria-label="Chiudi modale">${icon("i-close")}</button></div>
      <div class="modal-body">
        <input type="hidden" name="id" value="${esc(off.id_offerta)}">
        ${prodottoMini(a)}
        <div class="checkout-summary">
          <div class="summary-rows">
            <div class="summary-row"><span>Offerta di ${esc(nomeCompleto(offerente))}</span><span>${eur(off.importo)}</span></div>
            <div class="summary-row"><span>Spedizione</span><span>${eur(costo)}</span></div>
          </div>
          <div class="summary-total"><span>Totale a carico dell'acquirente</span><strong>${eur(totale)}</strong></div>
        </div>
        <p class="hint hint--spaced">Accettando viene creato subito un ordine con pagamento (${esc(met ? met.etichetta : "metodo predefinito")}) e spedizione verso ${esc(ind ? `${ind.via} ${ind.civico}, ${ind.citta}` : "l'indirizzo predefinito")} dell'acquirente. Le altre offerte in attesa su questo articolo verranno rifiutate.</p>
        <div class="form-error hint--spaced" id="modalError" role="alert" hidden></div>
      </div>
      <div class="modal-foot"><button type="button" class="btn btn--ghost" data-action="chiudi-modale">Annulla</button><button type="submit" class="btn btn--primary">${icon("i-check")} Accetta e crea l'ordine</button></div>
    </form>`);
  }

  function apriRecensione(idOrdine) {
    const o = DB.ordine(idOrdine);
    const a = o ? DB.articoliDiOrdine(idOrdine)[0] : null;
    if (!o || !a) {
      toast("Ordine non trovato.", "error");
      return;
    }
    const d = apriModale(`<form class="modal-form" data-form="recensione" novalidate>
      <div class="modal-head"><div><h2 id="modalTitle">Lascia una recensione</h2><p>Racconta com'è andato l'acquisto per l'ordine ${esc(o.numero)}.</p></div><button type="button" class="modal-close" data-action="chiudi-modale" aria-label="Chiudi modale">${icon("i-close")}</button></div>
      <div class="modal-body">
        <input type="hidden" name="id" value="${esc(o.id_ordine)}">
        <input type="hidden" name="voto" id="recensioneVoto" value="5">
        ${prodottoMini(a)}
        <span class="modal-section-label">Il tuo voto</span>
        <div class="star-picker" role="group" aria-label="Voto da 1 a 5 stelle">
          ${[1, 2, 3, 4, 5].map((n) => `<button type="button" class="star-btn is-on" data-action="set-voto" data-voto="${n}" aria-label="${n} ${n === 1 ? "stella" : "stelle"}">${icon("i-star")}</button>`).join("")}
          <span class="hint" id="votoLabel">5 su 5</span>
        </div>
        <div class="field hint--spaced">
          <label for="recensioneTesto">La tua esperienza <span class="req">*</span></label>
          <textarea class="input" id="recensioneTesto" name="testo" maxlength="280" required placeholder="Condizioni dell'articolo, spedizione, comunicazione con il venditore…"></textarea>
          <div class="char-count"><span id="recensioneCount">0</span>/280</div>
        </div>
        <div class="form-error hint--spaced" id="modalError" role="alert" hidden></div>
      </div>
      <div class="modal-foot"><button type="button" class="btn btn--ghost" data-action="chiudi-modale">Annulla</button><button type="submit" class="btn btn--accent">${icon("i-star")} Pubblica recensione</button></div>
    </form>`);
    const ta = d.querySelector("#recensioneTesto");
    if (ta) ta.focus();
  }

  function apriReset() {
    apriModale(`<form class="modal-form" data-form="reset">
      <div class="modal-head"><div><h2 id="modalTitle">Ripristinare i dati demo?</h2><p>L'operazione non si può annullare.</p></div><button type="button" class="modal-close" data-action="chiudi-modale" aria-label="Chiudi modale">${icon("i-close")}</button></div>
      <div class="modal-body"><p class="detail-desc">Verranno eliminati gli account creati con la registrazione, gli annunci pubblicati, le offerte, gli ordini, i preferiti, le recensioni e le modifiche alle taglie. Il database torna ai dati demo iniziali del catalogo e la sessione viene chiusa: bisognerà accedere di nuovo o registrarsi.</p><p class="hint hint--spaced">Se vuoi conservare i dati attuali, prima annulla e usa «Esporta backup JSON».</p></div>
      <div class="modal-foot"><button type="button" class="btn btn--ghost" data-action="chiudi-modale">Annulla</button><button type="submit" class="btn btn--danger">${icon("i-refresh")} Ripristina dati demo</button></div>
    </form>`);
  }

  /* Esporta lo stato del database locale in un file JSON scaricabile (senza sessione). */
  function scaricaBackup() {
    try {
      const backup = DB.esportaBackup();
      const dataFile = (DB.todayISO && DB.todayISO()) || new Date().toISOString().slice(0, 10);
      const blob = new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `circola-backup-${dataFile}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      toast(`Backup JSON esportato: ${backup.articoli.length} articoli, ${backup.utenti.length} utenti`, "success");
    } catch (err) {
      toast("Non è stato possibile esportare il backup.", "error");
    }
  }

  /* Conferma esplicita prima di sovrascrivere il database con un backup importato. */
  function apriConfermaImport() {
    const b = ui.backupInAttesa;
    if (!b) return;
    const s = b.sommario;
    apriModale(`<form class="modal-form" data-form="importa-backup">
      <div class="modal-head"><div><h2 id="modalTitle">Importare il backup?</h2><p>Il file «${esc(b.nome)}» sostituirà i dati nel database Circola su Supabase.</p></div><button type="button" class="modal-close" data-action="chiudi-modale" aria-label="Chiudi modale">${icon("i-close")}</button></div>
      <div class="modal-body">
        <div class="checkout-summary"><div class="summary-rows">
          <div class="summary-row"><span>Versione del backup</span><span>${esc(String(s.versione))}</span></div>
          <div class="summary-row"><span>Articoli</span><span>${s.articoli}</span></div>
          <div class="summary-row"><span>Utenti</span><span>${s.utenti}</span></div>
          <div class="summary-row"><span>Ordini</span><span>${s.ordini}</span></div>
        </div></div>
        <p class="hint hint--spaced">Sovrascriverà tutti i dati attuali (annunci, offerte, ordini, account e preferiti) e chiuderà la sessione: bisognerà accedere di nuovo. Gli hash delle password restano quelli del backup. L'operazione non si può annullare.</p>
      </div>
      <div class="modal-foot"><button type="button" class="btn btn--ghost" data-action="chiudi-modale">Annulla</button><button type="submit" class="btn btn--primary">${icon("i-check")} Importa e sovrascrivi</button></div>
    </form>`);
  }

  function chiudiPopoverSpedizione(opts = {}) {
    document.querySelectorAll('.ship-info[aria-expanded="true"]').forEach((b) => {
      b.setAttribute("aria-expanded", "false");
      const pop = document.getElementById(b.getAttribute("aria-controls") || "");
      if (pop) pop.hidden = true;
      if (opts.riportaFocus) b.focus();
    });
  }

  function apriIndirizzo() {
    const u = DB.utente(DB.getCurrentUserId());
    apriModale(`<form class="modal-form" data-form="indirizzo" novalidate>
      <div class="modal-head"><div><h2 id="modalTitle">Nuovo indirizzo di spedizione</h2><p>Verrà salvato nella tabella <span class="cell-code">indirizzi</span> del tuo account.</p></div><button type="button" class="modal-close" data-action="chiudi-modale" aria-label="Chiudi modale">${icon("i-close")}</button></div>
      <div class="modal-body">
        <div class="form-grid">
          <div class="field field--full"><label for="indIntestatario">Intestatario <span class="req">*</span></label><input class="input" id="indIntestatario" name="intestatario" type="text" maxlength="60" value="${esc(u ? nomeCompleto(u) : "")}" required autocomplete="name"></div>
          <div class="field"><label for="indVia">Via o piazza <span class="req">*</span></label><input class="input" id="indVia" name="via" type="text" maxlength="80" placeholder="Es. Via Roma" required autocomplete="address-line1"></div>
          <div class="field"><label for="indCivico">Civico <span class="req">*</span></label><input class="input" id="indCivico" name="civico" type="text" maxlength="6" placeholder="Es. 12" required></div>
          <div class="field"><label for="indCap">CAP <span class="req">*</span></label><input class="input" id="indCap" name="cap" type="text" inputmode="numeric" maxlength="5" placeholder="5 cifre" required autocomplete="postal-code"></div>
          <div class="field"><label for="indCitta">Città <span class="req">*</span></label><input class="input" id="indCitta" name="citta" type="text" maxlength="60" placeholder="Es. Rimini" value="${esc(u ? u.citta : "")}" required autocomplete="address-level2"></div>
          <div class="field"><label for="indProvincia">Provincia <span class="req">*</span></label><input class="input" id="indProvincia" name="provincia" type="text" maxlength="2" placeholder="Es. RN" required autocomplete="address-level1"></div>
          <div class="field"><label for="indPaese">Paese</label><input class="input" id="indPaese" name="paese" type="text" maxlength="40" value="Italia" autocomplete="country-name"></div>
        </div>
        <div class="form-error hint--spaced" id="modalError" role="alert" hidden></div>
      </div>
      <div class="modal-foot"><button type="button" class="btn btn--ghost" data-action="chiudi-modale">Annulla</button><button type="submit" class="btn btn--accent">${icon("i-plus")} Salva indirizzo</button></div>
    </form>`);
  }

  function apriFotoProfilo() {
    const u = DB.utente(DB.getCurrentUserId());
    if (!u) return;
    ui.fotoProfilo = null;
    const haFoto = !!u.foto_profilo;
    apriModale(`<form class="modal-form" data-form="foto-profilo" novalidate>
      <div class="modal-head"><div><h2 id="modalTitle">Foto profilo</h2><p>Scegli una foto dallo smartphone o dal computer: viene ritagliata al centro e salvata su Supabase.</p></div><button type="button" class="modal-close" data-action="chiudi-modale" aria-label="Chiudi modale">${icon("i-close")}</button></div>
      <div class="modal-body">
        <div class="foto-profilo-editor">
          <div class="foto-profilo-anteprima" id="fotoProfiloPreview">${avatarHtml(u, "avatar--xl")}</div>
          <div class="foto-profilo-azioni">
            <input type="file" id="fotoProfiloInput" accept="image/*" hidden>
            <button type="button" class="btn btn--soft" data-action="scegli-foto-profilo">${icon("i-camera")} Scegli foto</button>
            ${haFoto ? `<button type="button" class="btn btn--ghost" data-action="rimuovi-foto-profilo">${icon("i-close")} Rimuovi foto</button>` : ""}
            <p class="hint">JPG, PNG o WebP, massimo 12 MB. La foto viene ridotta a 400×400 px e ritagliata al centro.</p>
          </div>
        </div>
        <div class="hint hint--spaced" id="fotoProfiloStato" hidden></div>
        <div class="form-error hint--spaced" id="modalError" role="alert" hidden></div>
      </div>
      <div class="modal-foot"><button type="button" class="btn btn--ghost" data-action="chiudi-modale">Annulla</button><button type="submit" class="btn btn--accent" id="fotoProfiloSalva" disabled>${icon("i-check")} Salva foto</button></div>
    </form>`);
  }

  function apriModificaProfilo() {
    const u = DB.utente(DB.getCurrentUserId());
    if (!u) return;
    apriModale(`<form class="modal-form" data-form="profilo" novalidate>
      <div class="modal-head"><div><h2 id="modalTitle">Modifica profilo</h2><p>Cambia nome, cognome, città e presentazione: le modifiche si vedono subito sul tuo profilo e sui tuoi annunci.</p></div><button type="button" class="modal-close" data-action="chiudi-modale" aria-label="Chiudi modale">${icon("i-close")}</button></div>
      <div class="modal-body">
        <div class="form-grid">
          <div class="field"><label for="profNome">Nome <span class="req">*</span></label><input class="input" id="profNome" name="nome" type="text" maxlength="40" autocomplete="given-name" value="${esc(u.nome || "")}" required></div>
          <div class="field"><label for="profCognome">Cognome <span class="req">*</span></label><input class="input" id="profCognome" name="cognome" type="text" maxlength="40" autocomplete="family-name" value="${esc(u.cognome || "")}" required></div>
          <div class="field field--full"><label for="profCitta">Città <span class="req">*</span></label><input class="input" id="profCitta" name="citta" type="text" maxlength="60" autocomplete="address-level2" value="${esc(u.citta || "")}" required></div>
          <div class="field field--full"><label for="profBio">Presentazione</label><textarea class="input" id="profBio" name="bio" maxlength="280" rows="3" placeholder="Due righe su di te…">${esc(u.bio || "")}</textarea></div>
        </div>
        <p class="hint hint--spaced">Username <b>@${esc(u.username)}</b> ed email <b>${esc(u.email)}</b> non si possono cambiare.</p>
        <div class="form-error hint--spaced" id="modalError" role="alert" hidden></div>
      </div>
      <div class="modal-foot"><button type="button" class="btn btn--ghost" data-action="chiudi-modale">Annulla</button><button type="submit" class="btn btn--accent">${icon("i-check")} Salva modifiche</button></div>
    </form>`);
    setTimeout(() => {
      const el = document.getElementById("profNome");
      if (el) {
        el.focus();
        el.select();
      }
    }, 30);
  }

  function apriCambiaPassword() {
    apriModale(`<form class="modal-form" data-form="password" novalidate>
      <div class="modal-head"><div><h2 id="modalTitle">Cambia password</h2><p>Per sicurezza inserisci la password attuale: dopo il salvataggio accederai con quella nuova.</p></div><button type="button" class="modal-close" data-action="chiudi-modale" aria-label="Chiudi modale">${icon("i-close")}</button></div>
      <div class="modal-body">
        <div class="form-grid">
          <div class="field field--full"><label for="pwAttuale">Password attuale <span class="req">*</span></label><div class="input-pass"><input class="input" id="pwAttuale" name="attuale" type="password" autocomplete="current-password" placeholder="La password che usi adesso" required><button type="button" class="pass-toggle" data-action="toggle-password" data-target="pwAttuale" aria-label="Mostra password" aria-pressed="false">${icon("i-eye")}</button></div></div>
          <div class="field field--full"><label for="pwNuova">Nuova password <span class="req">*</span></label><div class="input-pass"><input class="input" id="pwNuova" name="nuova" type="password" autocomplete="new-password" placeholder="Almeno 8 caratteri" required><button type="button" class="pass-toggle" data-action="toggle-password" data-target="pwNuova" aria-label="Mostra password" aria-pressed="false">${icon("i-eye")}</button></div><small class="field-hint">Almeno 8 caratteri, con una lettera e un numero.</small></div>
          <div class="field field--full"><label for="pwNuova2">Ripeti la nuova password <span class="req">*</span></label><input class="input" id="pwNuova2" name="nuova2" type="password" autocomplete="new-password" placeholder="Ripeti la nuova password" required></div>
        </div>
        <div class="form-error hint--spaced" id="modalError" role="alert" hidden></div>
      </div>
      <div class="modal-foot"><button type="button" class="btn btn--ghost" data-action="chiudi-modale">Annulla</button><button type="submit" class="btn btn--accent">${icon("i-shield")} Aggiorna password</button></div>
    </form>`);
    setTimeout(() => {
      const el = document.getElementById("pwAttuale");
      if (el) el.focus();
    }, 30);
  }

  function apriMetodo() {
    const u = DB.utente(DB.getCurrentUserId());
    const oggi = new Date();
    const anno = oggi.getFullYear();
    const anni = Array.from({ length: 11 }, (_, i) => anno + i);
    const mesi = Array.from({ length: 12 }, (_, i) => i + 1);
    const meseDefault = oggi.getMonth() + 1;
    const annoDefault = anno + 2;
    apriModale(`<form class="modal-form" data-form="metodo" novalidate>
      <div class="modal-head"><div><h2 id="modalTitle">Nuovo metodo di pagamento</h2><p>La generalizzazione <span class="cell-code">MetodoPagamento</span> → Carta, PayPal.</p></div><button type="button" class="modal-close" data-action="chiudi-modale" aria-label="Chiudi modale">${icon("i-close")}</button></div>
      <div class="modal-body">
        <div class="form-grid">
          <div class="field"><label for="metTipo">Tipo <span class="req">*</span></label><select class="input" id="metTipo" name="tipo"><option value="carta">Carta di credito o debito</option><option value="paypal">PayPal</option></select></div>
          <div class="field"><label for="metIntestatario">Intestatario <span class="req">*</span></label><input class="input" id="metIntestatario" name="intestatario" type="text" maxlength="60" value="${esc(u ? nomeCompleto(u) : "")}" required autocomplete="cc-name"></div>
        </div>
        <div class="metodo-campi" data-tipo="carta">
          <span class="modal-section-label">Dati della carta</span>
          <div class="form-grid">
            <div class="field"><label for="metCircuito">Circuito</label><select class="input" id="metCircuito" name="circuito"><option>Visa</option><option>Mastercard</option><option>American Express</option><option>PostePay</option><option>Altra carta</option></select></div>
            <div class="field"><label for="metNumero">Numero carta <span class="req">*</span></label><input class="input" id="metNumero" name="numero" type="text" inputmode="numeric" maxlength="23" placeholder="4242 4242 4242 4242" autocomplete="cc-number"></div>
            <div class="field"><label for="metMese">Mese di scadenza <span class="req">*</span></label><select class="input" id="metMese" name="scadenza_mese">${mesi.map((m) => `<option value="${m}"${m === meseDefault ? " selected" : ""}>${pad2(m)}</option>`).join("")}</select></div>
            <div class="field"><label for="metAnno">Anno di scadenza <span class="req">*</span></label><select class="input" id="metAnno" name="scadenza_anno">${anni.map((a) => `<option value="${a}"${a === annoDefault ? " selected" : ""}>${a}</option>`).join("")}</select></div>
          </div>
          <p class="hint">Salviamo solo le ultime 4 cifre: il numero completo non viene memorizzato. Per i test puoi usare 4242 4242 4242 4242.</p>
        </div>
        <div class="metodo-campi" data-tipo="paypal" hidden>
          <span class="modal-section-label">Dati PayPal</span>
          <div class="field"><label for="metEmailPaypal">Email PayPal <span class="req">*</span></label><input class="input" id="metEmailPaypal" name="email_paypal" type="text" inputmode="email" maxlength="120" placeholder="nome@esempio.com" autocomplete="email"></div>
          <p class="hint">Deve essere un indirizzo email valido, con @ e dominio con estensione (es. .com, .it).</p>
        </div>
        <div class="form-error hint--spaced" id="modalError" role="alert" hidden></div>
      </div>
      <div class="modal-foot"><button type="button" class="btn btn--ghost" data-action="chiudi-modale">Annulla</button><button type="submit" class="btn btn--accent">${icon("i-plus")} Salva metodo</button></div>
    </form>`);
  }

  function isStandaloneMode() {
    try {
      const mq = window.matchMedia;
      return !!((mq && (mq("(display-mode: standalone)").matches || mq("(display-mode: minimal-ui)").matches)) || window.navigator.standalone === true);
    } catch (err) {
      return false;
    }
  }

  function aggiornaModalitaStandalone() {
    const standalone = isStandaloneMode();
    document.body.classList.toggle("is-standalone", standalone);
    const btn = document.getElementById("installBtn");
    if (btn && standalone) btn.hidden = true;
  }

  /* Riconosce il dispositivo per mostrare per primo il metodo di installazione giusto (Windows, macOS, Android, iOS/iPadOS). */
  function rilevaPiattaforma() {
    const ua = navigator.userAgent || "";
    const touchMac = /Macintosh/i.test(ua) && (navigator.maxTouchPoints || 0) > 1;
    if (/iPhone|iPad|iPod/i.test(ua) || touchMac) {
      return { id: "ios", nome: /iPad/i.test(ua) || touchMac ? "iPad / iPadOS" : "iPhone / iOS", icona: "i-share", azione: "Tocca <strong>Condividi</strong> → <strong>Aggiungi a Home</strong>." };
    }
    if (/Android/i.test(ua)) {
      return { id: "android", nome: "Android", icona: "i-plus", azione: "Apri il menu <strong>⋮</strong> → <strong>Installa app</strong> o <strong>Aggiungi alla schermata Home</strong>." };
    }
    if (/Windows/i.test(ua)) {
      return { id: "windows", nome: "Windows", icona: "i-install", azione: "Clicca <strong>Installa</strong> nell'header (oppure l'icona di installazione nella barra dell'indirizzo) e conferma." };
    }
    if (/Macintosh|Mac OS X/i.test(ua)) {
      const safari = /Safari/i.test(ua) && !/Chrome|Chromium|CriOS|Edg|OPR|Firefox|FxiOS/i.test(ua);
      return { id: "macos", nome: "macOS", icona: "i-install", azione: safari ? "Nel menu <strong>File</strong> scegli <strong>Aggiungi al Dock</strong> (Safari 17 o successivo)." : "Clicca l'icona di installazione nella barra dell'indirizzo, oppure menu <strong>⋮</strong> → <strong>Installa Circola</strong>." };
    }
    return { id: "altro", nome: "Computer", icona: "i-install", azione: "Cerca l'icona di installazione nella barra dell'indirizzo o nel menu del browser e scegli <strong>Installa app</strong>." };
  }

  function apriModaleInstalla() {
    const corrente = rilevaPiattaforma();
    const altri = [
      { id: "windows", nome: "Windows", icona: "i-install", azione: "Chrome o Edge: clicca <strong>Installa</strong> nell'header o l'icona di installazione nella barra dell'indirizzo." },
      { id: "macos", nome: "macOS", icona: "i-install", azione: "Chrome o Edge: icona di installazione nella barra dell'indirizzo o menu <strong>⋮</strong> → <strong>Installa Circola</strong>. Safari 17+: menu <strong>File</strong> → <strong>Aggiungi al Dock</strong>." },
      { id: "android", nome: "Android", icona: "i-plus", azione: "Chrome: menu <strong>⋮</strong> → <strong>Installa app</strong> o <strong>Aggiungi alla schermata Home</strong>." },
      { id: "ios", nome: "iPhone e iPad", icona: "i-share", azione: "Safari: tocca <strong>Condividi</strong> → <strong>Aggiungi a Home</strong>." }
    ].filter((x) => x.id !== corrente.id);
    const riga = (p) => `<li><span class="tip-icon">${icon(p.icona)}</span><span><strong>${p.nome}${p.id === corrente.id ? " — questo dispositivo" : ""}</strong><br>${p.azione}</span></li>`;
    apriModale(`<div class="modal-head"><div><h2 id="modalTitle">Installare Circola</h2><p>Circola è una PWA: si installa dal browser e funziona anche offline.</p></div><button type="button" class="modal-close" data-action="chiudi-modale" aria-label="Chiudi modale">${icon("i-close")}</button></div>
      <div class="modal-body">
        <ul class="tips-list">
          ${riga(corrente)}
          ${altri.map((p) => riga(p)).join("\n          ")}
          <li><span class="tip-icon">${icon("i-wifi-off")}</span><span><strong>Dopo la prima visita</strong><br>L'app, il catalogo e gli account registrati restano disponibili anche senza connessione.</span></li>
        </ul>
      </div>
      <div class="modal-foot"><button type="button" class="btn btn--primary" data-action="chiudi-modale">Ho capito</button></div>`);
  }

  /* Copia il link negli appunti anche sui browser che non espongono navigator.clipboard (es. WebView o vecchi Safari). */
  async function copiaNegliAppunti(testo) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      try {
        await navigator.clipboard.writeText(testo);
        return true;
      } catch (err) {
        /* prova il metodo classico */
      }
    }
    try {
      const ta = document.createElement("textarea");
      ta.value = testo;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.top = "-1000px";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      ta.setSelectionRange(0, ta.value.length);
      const ok = document.execCommand("copy");
      ta.remove();
      return !!ok;
    } catch (err) {
      return false;
    }
  }

  /* ======================================================================
     GALLERIA
     ====================================================================== */
  function aggiornaGalleria() {
    const img = document.getElementById("galleryMainImg");
    if (!img || !ui.galleria.id) return;
    const foto = DB.fotoDi(ui.galleria.id);
    if (!foto.length) return;
    const n = foto.length;
    ui.galleria.idx = ((ui.galleria.idx % n) + n) % n;
    const f = foto[ui.galleria.idx];
    img.src = f.url;
    img.alt = f.didascalia || "";
    document.querySelectorAll('.gallery-thumbs [data-action="gallery"]').forEach((b) => {
      b.classList.toggle("is-active", Number(b.dataset.index) === ui.galleria.idx);
    });
  }

  /* ======================================================================
     VISTA: ACCESSO E REGISTRAZIONE
     ====================================================================== */
  function vistaAuth(modo) {
    const registrazione = modo === "registrati";

    const formLogin = `<form class="auth-form" id="loginForm" data-form="login" novalidate>
      <div class="field">
        <label for="loginIdentificativo">Email o username</label>
        <input class="input" id="loginIdentificativo" name="identificativo" type="text" autocomplete="username" placeholder="nome@esempio.com" autocapitalize="none" spellcheck="false" required>
      </div>
      <div class="field">
        <label for="loginPassword">Password</label>
        <div class="input-pass">
          <input class="input" id="loginPassword" name="password" type="password" autocomplete="current-password" placeholder="La tua password" required>
          <button type="button" class="pass-toggle" data-action="toggle-password" data-target="loginPassword" aria-label="Mostra password" aria-pressed="false">${icon("i-eye")}</button>
        </div>
      </div>
      <div class="form-error" id="loginError" role="alert" hidden></div>
      <button type="submit" class="btn btn--accent btn--lg btn--wide">${icon("i-arrow-right")} Accedi</button>
      <div class="auth-note">${icon("i-info")}<span><b>Nessun account predefinito.</b> Gli account si creano solo con la registrazione e vengono salvati nel database Circola su Supabase.</span></div>
      <p class="auth-hint">Non hai un account? <a class="text-link" href="#/registrati">Creane uno gratis</a>.</p>
    </form>`;

    const formRegistrazione = `<form class="auth-form" id="registerForm" data-form="register" novalidate>
      <div class="form-grid">
        <div class="field">
          <label for="regNome">Nome <span class="req">*</span></label>
          <input class="input" id="regNome" name="nome" type="text" maxlength="40" autocomplete="given-name" placeholder="Es. Mario" required>
          <small class="field-error" id="err-regNome" hidden></small>
        </div>
        <div class="field">
          <label for="regCognome">Cognome <span class="req">*</span></label>
          <input class="input" id="regCognome" name="cognome" type="text" maxlength="40" autocomplete="family-name" placeholder="Es. Rossi" required>
          <small class="field-error" id="err-regCognome" hidden></small>
        </div>
        <div class="field field--full">
          <label for="regUsername">Username <span class="req">*</span></label>
          <input class="input" id="regUsername" name="username" type="text" maxlength="20" autocomplete="username" placeholder="Es. mario.rossi" autocapitalize="none" spellcheck="false" required>
          <small class="field-hint">3–20 caratteri: lettere minuscole, numeri, punto e underscore.</small>
          <small class="field-error" id="err-regUsername" hidden></small>
        </div>
        <div class="field field--full">
          <label for="regEmail">Email <span class="req">*</span></label>
          <input class="input" id="regEmail" name="email" type="text" inputmode="email" maxlength="254" autocomplete="email" placeholder="nome@esempio.com" autocapitalize="none" spellcheck="false" required>
          <small class="field-hint">Deve contenere la @ e un dominio con estensione (es. .com, .it, .net).</small>
          <small class="field-error" id="err-regEmail" hidden></small>
        </div>
        <div class="field field--full">
          <label for="regCitta">Città <span class="req">*</span></label>
          <input class="input" id="regCitta" name="citta" type="text" maxlength="60" autocomplete="address-level2" placeholder="Es. Rimini" required>
          <small class="field-error" id="err-regCitta" hidden></small>
        </div>
        <div class="field">
          <label for="regPassword">Password <span class="req">*</span></label>
          <div class="input-pass">
            <input class="input" id="regPassword" name="password" type="password" autocomplete="new-password" placeholder="Almeno 8 caratteri" required>
            <button type="button" class="pass-toggle" data-action="toggle-password" data-target="regPassword" aria-label="Mostra password" aria-pressed="false">${icon("i-eye")}</button>
          </div>
          <small class="field-hint">Almeno 8 caratteri, con una lettera e un numero.</small>
          <small class="field-error" id="err-regPassword" hidden></small>
        </div>
        <div class="field">
          <label for="regPassword2">Ripeti password <span class="req">*</span></label>
          <input class="input" id="regPassword2" name="password2" type="password" autocomplete="new-password" placeholder="Ripeti la password" required>
          <small class="field-error" id="err-regPassword2" hidden></small>
        </div>
      </div>
      <div class="form-error" id="registerError" role="alert" hidden></div>
      <button type="submit" class="btn btn--accent btn--lg btn--wide">${icon("i-plus")} Crea account</button>
      <p class="auth-hint">Hai già un account? <a class="text-link" href="#/accedi">Accedi</a>.</p>
    </form>`;

    return `<div class="view auth-view">
      <div class="container auth-layout">
        <aside class="auth-side">
          <span class="eyebrow">${icon("i-leaf")} Mercatino dell'usato · PWA</span>
          <h1 class="auth-title">Dai una seconda vita <em>alle cose</em>.</h1>
          <p class="auth-lead">Compra, vendi e fai offerte in un mercatino semplice e sostenibile. Accedi con il tuo account o creane uno nuovo: bastano pochi secondi.</p>
          <ul class="auth-points">
            <li><span class="auth-point-icon">${icon("i-shield")}</span><span><strong>Account personale</strong><small>La password non viene mai salvata in chiaro. Account e dati sono custoditi nel database Circola su Supabase.</small></span></li>
            <li><span class="auth-point-icon">${icon("i-tag")}</span><span><strong>Tutto in un unico posto</strong><small>Pubblica annunci, gestisci offerte e ordini, salva indirizzi e metodi di pagamento.</small></span></li>
            <li><span class="auth-point-icon">${icon("i-wifi-off")}</span><span><strong>Installabile e offline</strong><small>Aggiungila alla schermata Home e usala anche senza connessione dopo la prima visita.</small></span></li>
          </ul>
          <div class="auth-photos" aria-hidden="true">
            <figure><img src="assets/img/prodotti/A13-1.jpg" alt=""><figcaption>${eur(29)}</figcaption></figure>
            <figure><img src="assets/img/prodotti/A02-1.jpg" alt=""><figcaption>${eur(65)}</figcaption></figure>
            <figure><img src="assets/img/prodotti/A03-1.jpg" alt=""><figcaption>${eur(42)}</figcaption></figure>
            <figure><img src="assets/img/prodotti/A16-1.jpg" alt=""><figcaption>${eur(44)}</figcaption></figure>
          </div>
        </aside>

        <section class="auth-card" aria-labelledby="authTitle">
          <div class="auth-brand">
            <span class="brand-mark"><img src="assets/icons/icon.svg?v=16" alt="" width="38" height="38"></span>
            <div class="brand-text"><strong>Circola<span class="brand-leaf" aria-hidden="true">🧡</span></strong><small>mercatino dell'usato</small></div>
          </div>
          <h2 id="authTitle">${registrazione ? "Crea il tuo account" : "Bentornato su Circola"}</h2>
          <p class="auth-card-sub">${registrazione ? "Compila i campi: nome, username ed email vengono controllati prima di creare l'account." : "Accedi con la tua email (o username) e la password."}</p>
          <nav class="auth-tabs" aria-label="Accesso o registrazione">
            <a class="auth-tab${registrazione ? "" : " is-active"}" href="#/accedi"${registrazione ? "" : ' aria-current="page"'}>Accedi</a>
            <a class="auth-tab${registrazione ? " is-active" : ""}" href="#/registrati"${registrazione ? ' aria-current="page"' : ""}>Crea account</a>
          </nav>
          ${registrazione ? formRegistrazione : formLogin}
        </section>
      </div>
    </div>`;
  }

  function mostraErroreBox(id, msg) {
    const box = document.getElementById(id);
    if (!box) {
      if (msg) toast(msg, "error");
      return;
    }
    if (msg) {
      box.innerHTML = `${icon("i-info")}<span>${esc(msg)}</span>`;
      box.hidden = false;
    } else {
      box.hidden = true;
      box.innerHTML = "";
    }
  }

  function erroreCampoRegistrazione(id) {
    const el = document.getElementById(id);
    if (!el) return "";
    const val = el.value;
    switch (id) {
      case "regNome": return val.trim().length < 2 ? "Inserisci il tuo nome (almeno 2 caratteri)." : "";
      case "regCognome": return val.trim().length < 2 ? "Inserisci il tuo cognome (almeno 2 caratteri)." : "";
      case "regUsername": return DB.erroreUsername(val);
      case "regEmail": return DB.erroreEmail(val);
      case "regCitta": return val.trim().length < 2 ? "Indica la tua città." : "";
      case "regPassword": return DB.errorePassword(val);
      case "regPassword2": {
        const pw = (document.getElementById("regPassword") || {}).value || "";
        if (!val) return "Ripeti la password.";
        return val !== pw ? "Le due password non coincidono." : "";
      }
      default: return "";
    }
  }

  function aggiornaErroreCampo(id, forza) {
    const el = document.getElementById(id);
    const box = document.getElementById("err-" + id);
    if (!el || !box) return "";
    if (!forza && el.dataset.touched !== "1") return "";
    const msg = erroreCampoRegistrazione(id);
    box.textContent = msg;
    box.hidden = !msg;
    el.classList.toggle("is-invalid", !!msg);
    if (msg) el.setAttribute("aria-invalid", "true");
    else el.removeAttribute("aria-invalid");
    return msg;
  }

  function validaFormRegistrazione() {
    const campi = ["regNome", "regCognome", "regUsername", "regEmail", "regCitta", "regPassword", "regPassword2"];
    let primo = null;
    let primoMsg = "";
    campi.forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.dataset.touched = "1";
      const msg = aggiornaErroreCampo(id, true);
      if (msg && !primo) {
        primo = el;
        primoMsg = msg;
      }
    });
    return { primo, primoMsg };
  }

  function completaAccesso(u, messaggio) {
    chiudiModale();
    aggiornaHeader();
    const dest = ui.dopoAccesso && ui.dopoAccesso.startsWith("#/") && !["#/accedi", "#/registrati"].includes(ui.dopoAccesso) ? ui.dopoAccesso : "#/esplora";
    ui.dopoAccesso = null;
    toast(messaggio || `Ciao ${u.nome}, bentornato su Circola!`, "success");
    vaiA(dest);
  }

  /* ======================================================================
     ROUTER E RENDER
     ====================================================================== */
  let goingBack = false;
  let navDepth = 0;

  function parseHash() {
    const raw = location.hash || "";
    if (!raw.startsWith("#/")) return { path: "/esplora", parts: ["esplora"], query: {} };
    const h = raw.slice(1);
    const qi = h.indexOf("?");
    const pathPart = qi >= 0 ? h.slice(0, qi) : h;
    const query = {};
    if (qi >= 0) {
      new URLSearchParams(h.slice(qi + 1)).forEach((v, k) => {
        query[k] = v;
      });
    }
    const parts = pathPart
      .split("/")
      .filter(Boolean)
      .map((p) => {
        try {
          return decodeURIComponent(p);
        } catch (err) {
          return p;
        }
      });
    if (!parts.length) parts.push("esplora");
    return { path: pathPart, parts, query };
  }

  function titoloPerRoute(route, top, sub) {
    switch (top) {
      case "accedi": return "Accedi — Circola";
      case "registrati": return "Crea account — Circola";
      case "cerca": return "Cerca — Circola";
      case "vendi": return "Vendi un articolo — Circola";
      case "articolo": {
        const a = DB.articolo(route.parts[1]);
        return a ? `${a.titolo} — Circola` : "Articolo non trovato — Circola";
      }
      case "attivita":
        if (sub === "preferiti") return "Preferiti — Circola";
        if (sub === "offerte") return "Offerte — Circola";
        if (sub === "ordini") return "Ordini — Circola";
        return "Attività — Circola";
      case "ordine": {
        const o = DB.ordine(route.parts[1]);
        return o ? `Ordine ${o.numero} — Circola` : "Ordine — Circola";
      }
      case "profilo": return "Il tuo profilo — Circola";
      case "venditore": {
        const u = DB.utente(route.parts[1]);
        return u ? `${nomeCompleto(u)} — Circola` : "Venditore — Circola";
      }
      default: return "Circola 🧡 — Mercatino dell'usato";
    }
  }

  function calcolaVista(route) {
    const parts = route.parts;
    const top = parts[0] || "esplora";
    const sub = parts[1] || "";
    switch (top) {
      case "accedi":
        return vistaAuth("accedi");
      case "registrati":
        return vistaAuth("registrati");
      case "esplora":
        return vistaEsplora();
      case "cerca":
        return vistaCerca(route.query);
      case "articolo":
        return vistaArticolo(parts[1]);
      case "vendi":
        return vistaVendi();
      case "attivita":
        if (sub === "preferiti" || !sub) return vistaPreferiti();
        if (sub === "offerte") return vistaOfferte();
        if (sub === "ordini") return vistaOrdini();
        return vistaNonTrovato("Sezione non trovata", "La sezione di attività che stai cercando non esiste.", "#/attivita/preferiti", "Vai ai preferiti");
      case "ordine":
        return vistaOrdine(parts[1]);
      case "profilo":
        return vistaProfilo();
      case "venditore":
        return vistaVenditore(parts[1]);
      default:
        return vistaNonTrovato("Pagina non trovata", "L'indirizzo che hai aperto non corrisponde a nessuna pagina di Circola.", "#/esplora", "Torna a Esplora");
    }
  }

  function render(opts = {}) {
    let route = parseHash();
    let top = route.parts[0] || "esplora";
    if (top === "database") {
      /* La sezione Database è stata rimossa dall'app: i vecchi link tornano a Esplora */
      history.replaceState(null, "", "#/esplora");
      route = parseHash();
      top = "esplora";
    }
    const autenticato = DB.isAuthenticated();
    if (!autenticato) {
      if (top !== "accedi" && top !== "registrati") {
        const richiesta = location.hash && location.hash.startsWith("#/") ? location.hash : "";
        if (top === "vendi") {
          /* Vendi richiede l'accesso: ricorda la destinazione e ci torna dopo login o registrazione */
          ui.dopoAccesso = "#/vendi";
        } else if (top === "esplora") {
          /* Chi abbandona l'accesso (ad esempio tornando alla home) dimentica la destinazione salvata */
          ui.dopoAccesso = null;
        } else if (richiesta) {
          ui.dopoAccesso = richiesta;
        }
        history.replaceState(null, "", "#/accedi");
        route = parseHash();
        top = "accedi";
      }
    } else if (top === "accedi" || top === "registrati") {
      history.replaceState(null, "", "#/esplora");
      route = parseHash();
      top = "esplora";
    }
    document.body.classList.toggle("is-auth", !autenticato);
    const sub = route.parts[1] || "";
    app.innerHTML = calcolaVista(route);
    aggiornaNav(route);
    aggiornaHeader();
    document.title = titoloPerRoute(route, top, sub);
    if (top === "vendi") {
      aggiornaPreviewFoto();
      const ta = document.getElementById("vDescrizione");
      const cnt = document.getElementById("vDescrizioneCount");
      if (ta && cnt) cnt.textContent = String(ta.value.length);
    }
    if (!opts.keepScroll) {
      try {
        window.scrollTo({ top: 0, left: 0, behavior: "instant" });
      } catch (err) {
        window.scrollTo(0, 0);
      }
      app.focus({ preventScroll: true });
    }
  }

  function vaiA(hash) {
    const target = hash.startsWith("#") ? hash : `#${hash}`;
    if (location.hash === target) {
      render();
    } else {
      location.hash = target;
    }
  }

  /* ======================================================================
     AZIONI (click)
     ====================================================================== */
  function gestisciIndietro(el) {
    const fallback = el.dataset.fallback || "#/esplora";
    if (navDepth > 0) {
      goingBack = true;
      history.back();
    } else {
      vaiA(fallback);
    }
  }

  async function condividiArticolo(id) {
    const a = DB.articolo(id);
    if (!a) return;
    const url = `${location.href.split("#")[0]}#/articolo/${encodeURIComponent(id)}`;
    if (navigator.share) {
      try {
        await navigator.share({ title: `${a.titolo} · Circola`, text: `Guarda «${a.titolo}» su Circola: ${eur(a.prezzo)}`, url });
        return;
      } catch (err) {
        if (err && err.name === "AbortError") return;
      }
    }
    if (await copiaNegliAppunti(url)) {
      toast("Link dell'articolo copiato negli appunti", "success");
    } else {
      toast(`Link da copiare: ${url}`, "info");
    }
  }

  async function gestisciAzione(el) {
    const action = el.dataset.action;
    const id = el.dataset.id || "";
    switch (action) {
      case "indietro":
        gestisciIndietro(el);
        return;
      case "toggle-preferito": {
        try {
          const aggiunto = DB.togglePreferito(id);
          aggiornaHeader();
          render({ keepScroll: true });
          toast(aggiunto ? "Aggiunto ai preferiti" : "Rimosso dai preferiti", aggiunto ? "success" : "info");
        } catch (err) {
          toast(err.message || "Operazione non riuscita.", "error");
        }
        return;
      }
      case "apri-checkout":
        apriCheckout(id);
        return;
      case "apri-offerta":
        apriOfferta(id);
        return;
      case "imposta-offerta": {
        const inp = document.getElementById("offertaImporto");
        if (inp) {
          inp.value = el.dataset.importo || "";
          inp.focus();
        }
        const group = el.closest(".quick-amounts");
        if (group) group.querySelectorAll(".chip").forEach((c) => c.classList.toggle("is-active", c === el));
        return;
      }
      case "ritira-offerta": {
        try {
          DB.ritiraOfferta(id);
          chiudiModale();
          aggiornaHeader();
          render({ keepScroll: true });
          toast("Offerta ritirata", "info");
        } catch (err) {
          toast(err.message || "Impossibile ritirare l'offerta.", "error");
        }
        return;
      }
      case "apri-accetta":
        apriAccetta(id);
        return;
      case "rifiuta-offerta": {
        try {
          DB.rifiutaOfferta(id);
          aggiornaHeader();
          render({ keepScroll: true });
          toast("Offerta rifiutata", "info");
        } catch (err) {
          toast(err.message || "Impossibile rifiutare l'offerta.", "error");
        }
        return;
      }
      case "spedisci-ordine": {
        try {
          DB.spedisciOrdine(id);
          const sped = DB.spedizioneDiOrdine(id);
          aggiornaHeader();
          render({ keepScroll: true });
          toast(`Ordine spedito${sped && sped.codice_tracking ? " · tracking " + sped.codice_tracking : ""}`, "success");
        } catch (err) {
          toast(err.message || "Impossibile spedire l'ordine.", "error");
        }
        return;
      }
      case "consegna-ordine": {
        try {
          DB.consegnaOrdine(id);
          aggiornaHeader();
          render({ keepScroll: true });
          toast("Consegna confermata: puoi lasciare una recensione", "success");
        } catch (err) {
          toast(err.message || "Impossibile confermare la consegna.", "error");
        }
        return;
      }
      case "apri-recensione":
        apriRecensione(id);
        return;
      case "set-voto": {
        const voto = Number(el.dataset.voto) || 5;
        const hidden = document.getElementById("recensioneVoto");
        if (hidden) hidden.value = String(voto);
        const picker = el.closest(".star-picker");
        if (picker) {
          picker.querySelectorAll(".star-btn").forEach((b) => {
            b.classList.toggle("is-on", Number(b.dataset.voto) <= voto);
          });
        }
        const label = document.getElementById("votoLabel");
        if (label) label.textContent = `${voto} su 5`;
        return;
      }
      case "chiudi-modale":
        chiudiModale();
        return;
      case "logout": {
        DB.logout();
        ui.dopoAccesso = null;
        ui.vendi.foto = [];
        ui.filtriAperti = false;
        ui.galleria = { id: null, idx: 0 };
        chiudiModale();
        aggiornaHeader();
        toast("Sei uscito dall'account", "info");
        vaiA("#/accedi");
        return;
      }
      case "toggle-password": {
        const targetPw = document.getElementById(el.dataset.target || "");
        if (!targetPw) return;
        const mostra = targetPw.type === "password";
        targetPw.type = mostra ? "text" : "password";
        el.setAttribute("aria-pressed", String(mostra));
        el.setAttribute("aria-label", mostra ? "Nascondi password" : "Mostra password");
        el.innerHTML = icon(mostra ? "i-eye-off" : "i-eye");
        return;
      }
      case "vai-profilo":
        chiudiModale();
        vaiA("#/profilo");
        return;
      case "apri-indirizzo":
        apriIndirizzo();
        return;
      case "apri-metodo":
        apriMetodo();
        return;
      case "apri-foto-profilo":
        apriFotoProfilo();
        return;
      case "scegli-foto-profilo": {
        const inp = document.getElementById("fotoProfiloInput");
        if (inp) inp.click();
        return;
      }
      case "rimuovi-foto-profilo": {
        try {
          DB.aggiornaFotoProfilo(null);
          const esito = await DB.syncNow();
          chiudiModale();
          aggiornaHeader();
          render({ keepScroll: true });
          if (esito.ok) toast("Foto profilo rimossa", "success");
        } catch (err) {
          mostraErroreModale(err.message || "Impossibile rimuovere la foto profilo.");
        }
        return;
      }
      case "apri-modifica-profilo":
        apriModificaProfilo();
        return;
      case "apri-cambia-password":
        apriCambiaPassword();
        return;
      case "apri-reset":
        apriReset();
        return;
      case "esporta-backup":
        scaricaBackup();
        return;
      case "scegli-backup": {
        const inp = document.getElementById("importBackupInput");
        if (inp) inp.click();
        return;
      }
      case "toggle-spedizione": {
        const pop = document.getElementById(el.getAttribute("aria-controls") || "");
        if (!pop) return;
        const apri = el.getAttribute("aria-expanded") !== "true";
        chiudiPopoverSpedizione();
        el.setAttribute("aria-expanded", String(apri));
        pop.hidden = !apri;
        return;
      }
      case "installa": {
        if (isStandaloneMode()) {
          toast("Circola è già installata su questo dispositivo", "info");
          return;
        }
        if (deferredPrompt) {
          try {
            await deferredPrompt.prompt();
            await deferredPrompt.userChoice;
          } catch (err) {
            /* ignora */
          }
          deferredPrompt = null;
        } else {
          apriModaleInstalla();
        }
        return;
      }
      case "condividi":
        condividiArticolo(id);
        return;
      case "gallery": {
        ui.galleria.idx = Number(el.dataset.index) || 0;
        aggiornaGalleria();
        return;
      }
      case "gallery-prev":
        ui.galleria.idx -= 1;
        aggiornaGalleria();
        return;
      case "gallery-next":
        ui.galleria.idx += 1;
        aggiornaGalleria();
        return;
      case "set-cat":
        clearTimeout(searchTimer);
        updateSearchState({ cat: el.dataset.cat || "" });
        return;
      case "rimuovi-filtro":
        clearTimeout(searchTimer);
        updateSearchState({ [el.dataset.key || ""]: "" });
        return;
      case "azzera-filtri":
        clearTimeout(searchTimer);
        updateSearchState({ q: "", cat: "", taglia: "", condizione: "", min: "", max: "", ordina: "recenti" });
        return;
      case "toggle-filtri": {
        ui.filtriAperti = !ui.filtriAperti;
        const panel = document.getElementById("filtersPanel");
        if (panel) panel.classList.toggle("is-open", ui.filtriAperti);
        el.setAttribute("aria-expanded", String(ui.filtriAperti));
        return;
      }
      case "pulisci-q": {
        clearTimeout(searchTimer);
        updateSearchState({ q: "" });
        const inp = document.getElementById("searchInput");
        if (inp) inp.focus();
        return;
      }
      case "toggle-taglia": {
        try {
          const aggiunta = DB.toggleTagliaPreferita(id);
          aggiornaHeader();
          render({ keepScroll: true });
          toast(aggiunta ? "Taglia aggiunta alle preferite" : "Taglia rimossa dalle preferite", aggiunta ? "success" : "info");
        } catch (err) {
          toast(err.message || "Operazione non riuscita.", "error");
        }
        return;
      }
      case "rimuovi-foto": {
        const idx = Number(el.dataset.index);
        if (Number.isInteger(idx) && idx >= 0) ui.vendi.foto.splice(idx, 1);
        aggiornaPreviewFoto();
        return;
      }
      default:
        return;
    }
  }

  document.addEventListener("click", (e) => {
    const skip = e.target.closest && e.target.closest("a.skip-link");
    if (skip) {
      e.preventDefault();
      app.focus({ preventScroll: true });
      return;
    }
    /* Il popover delle spese si chiude toccando fuori dal pulsante o dal popover stesso */
    if (!(e.target.closest && (e.target.closest(".ship-info") || e.target.closest(".ship-pop")))) chiudiPopoverSpedizione();
    const el = e.target.closest && e.target.closest("[data-action]");
    if (!el) return;
    if (el.disabled) return;
    if (el.tagName === "A") e.preventDefault();
    gestisciAzione(el);
  });

  /* ======================================================================
     FORM
     ====================================================================== */
  document.addEventListener("submit", async (e) => {
    const form = e.target.closest && e.target.closest("form[data-form]");
    if (!form) return;
    e.preventDefault();
    const tipo = form.dataset.form;
    if (tipo === "vendi") {
      handleVendiSubmit(form);
      return;
    }
    const fd = new FormData(form);
    if (tipo === "login") {
      mostraErroreBox("loginError", "");
      try {
        const u = DB.login(fd.get("identificativo"), fd.get("password"));
        completaAccesso(u, `Bentornato, ${u.nome || u.username}!`);
      } catch (err) {
        mostraErroreBox("loginError", err.message || "Accesso non riuscito.");
        const pw = document.getElementById("loginPassword");
        if (pw) {
          pw.focus();
          pw.select();
        }
      }
      return;
    }
    if (tipo === "register") {
      mostraErroreBox("registerError", "");
      const check = validaFormRegistrazione();
      if (check.primo) {
        mostraErroreBox("registerError", `Controlla i campi evidenziati: ${check.primoMsg}`);
        check.primo.focus();
        return;
      }
      const btnInvio = form.querySelector('button[type="submit"]');
      try {
        const nuovo = DB.registra({
          nome: fd.get("nome"),
          cognome: fd.get("cognome"),
          username: fd.get("username"),
          email: fd.get("email"),
          citta: fd.get("citta"),
          password: fd.get("password"),
          password2: fd.get("password2")
        });
        pulsanteInAttesa(btnInvio, true, "Creazione account…");
        const esito = await DB.syncNow();
        pulsanteInAttesa(btnInvio, false);
        if (esito.ok) {
          completaAccesso(nuovo, `Account creato e salvato: benvenuto/a ${nuovo.nome}!`);
        } else {
          completaAccesso(nuovo, `Account creato sul dispositivo: benvenuto/a ${nuovo.nome}!`);
        }
      } catch (err) {
        pulsanteInAttesa(btnInvio, false);
        mostraErroreBox("registerError", err.message || "Impossibile creare l'account.");
      }
      return;
    }
    if (tipo === "foto-profilo") {
      if (!ui.fotoProfilo) {
        mostraErroreModale("Scegli prima una foto.");
        return;
      }
      const btnInvio = form.querySelector('button[type="submit"]');
      try {
        DB.aggiornaFotoProfilo(ui.fotoProfilo);
        ui.fotoProfilo = null;
        pulsanteInAttesa(btnInvio, true, "Salvataggio…");
        const esito = await DB.syncNow();
        chiudiModale();
        aggiornaHeader();
        render({ keepScroll: true });
        if (esito.ok) toast("Foto profilo aggiornata", "success");
      } catch (err) {
        pulsanteInAttesa(btnInvio, false);
        mostraErroreModale(err.message || "Impossibile salvare la foto profilo.");
      }
      return;
    }
    if (tipo === "profilo") {
      const btnInvio = form.querySelector('button[type="submit"]');
      try {
        DB.aggiornaProfilo({
          nome: fd.get("nome"),
          cognome: fd.get("cognome"),
          citta: fd.get("citta"),
          bio: fd.get("bio")
        });
        pulsanteInAttesa(btnInvio, true, "Salvataggio…");
        const esito = await DB.syncNow();
        chiudiModale();
        aggiornaHeader();
        render({ keepScroll: true });
        if (esito.ok) toast("Profilo aggiornato", "success");
      } catch (err) {
        pulsanteInAttesa(btnInvio, false);
        mostraErroreModale(err.message || "Impossibile aggiornare il profilo.");
      }
      return;
    }
    if (tipo === "password") {
      const btnInvio = form.querySelector('button[type="submit"]');
      try {
        DB.cambiaPassword(fd.get("attuale"), fd.get("nuova"), fd.get("nuova2"));
        pulsanteInAttesa(btnInvio, true, "Aggiornamento…");
        const esito = await DB.syncNow();
        chiudiModale();
        if (esito.ok) toast("Password aggiornata: ora accedi con quella nuova", "success");
      } catch (err) {
        pulsanteInAttesa(btnInvio, false);
        mostraErroreModale(err.message || "Impossibile cambiare la password.");
      }
      return;
    }
    if (tipo === "indirizzo") {
      try {
        DB.creaIndirizzo({
          intestatario: fd.get("intestatario"),
          via: fd.get("via"),
          civico: fd.get("civico"),
          cap: fd.get("cap"),
          citta: fd.get("citta"),
          provincia: fd.get("provincia"),
          paese: fd.get("paese")
        });
        chiudiModale();
        toast("Indirizzo di spedizione salvato", "success");
        render({ keepScroll: true });
      } catch (err) {
        mostraErroreModale(err.message || "Impossibile salvare l'indirizzo.");
      }
      return;
    }
    if (tipo === "metodo") {
      try {
        const creato = DB.creaMetodo({
          tipo: fd.get("tipo"),
          intestatario: fd.get("intestatario"),
          circuito: fd.get("circuito"),
          numero: fd.get("numero"),
          scadenza_mese: fd.get("scadenza_mese"),
          scadenza_anno: fd.get("scadenza_anno"),
          email_paypal: fd.get("email_paypal")
        });
        chiudiModale();
        toast(`Metodo di pagamento aggiunto: ${creato.etichetta}`, "success");
        render({ keepScroll: true });
      } catch (err) {
        mostraErroreModale(err.message || "Impossibile salvare il metodo di pagamento.");
      }
      return;
    }
    if (tipo === "checkout") {
      try {
        const ord = DB.creaOrdine({
          idArticolo: fd.get("id"),
          idIndirizzo: fd.get("indirizzo"),
          idMetodo: fd.get("metodo")
        });
        chiudiModale();
        aggiornaHeader();
        toast(`Ordine ${ord.numero} creato: pagamento completato`, "success");
        vaiA(`#/ordine/${ord.id_ordine}`);
      } catch (err) {
        mostraErroreModale(err.message || "Impossibile completare l'acquisto.");
      }
      return;
    }
    if (tipo === "offerta") {
      const raw = String(fd.get("importo") || "").trim().replace(",", ".");
      const importo = raw === "" ? NaN : Number(raw);
      if (!Number.isFinite(importo) || importo <= 0) {
        mostraErroreModale("Inserisci un importo valido, ad esempio 24,50.");
        return;
      }
      try {
        const off = DB.creaOfferta(fd.get("id"), importo);
        chiudiModale();
        aggiornaHeader();
        toast(`Offerta di ${eur(off.importo)} inviata al venditore`, "success");
        render({ keepScroll: true });
      } catch (err) {
        mostraErroreModale(err.message || "Impossibile inviare l'offerta.");
      }
      return;
    }
    if (tipo === "accetta") {
      try {
        const ord = DB.accettaOfferta(fd.get("id"));
        chiudiModale();
        aggiornaHeader();
        toast(`Offerta accettata: ordine ${ord.numero} creato`, "success");
        vaiA(`#/ordine/${ord.id_ordine}`);
      } catch (err) {
        mostraErroreModale(err.message || "Impossibile accettare l'offerta.");
      }
      return;
    }
    if (tipo === "recensione") {
      try {
        DB.creaRecensione(fd.get("id"), Number(fd.get("voto")), fd.get("testo"));
        chiudiModale();
        aggiornaHeader();
        toast("Recensione pubblicata: grazie per aver condiviso la tua esperienza!", "success");
        render({ keepScroll: true });
      } catch (err) {
        mostraErroreModale(err.message || "Impossibile pubblicare la recensione.");
      }
      return;
    }
    if (tipo === "importa-backup") {
      const attesa = ui.backupInAttesa;
      ui.backupInAttesa = null;
      if (!attesa) {
        chiudiModale();
        return;
      }
      try {
        const sommario = DB.importaBackup(attesa.dati);
        chiudiModale();
        ui.vendi.foto = [];
        ui.filtriAperti = false;
        ui.dopoAccesso = null;
        navDepth = 0;
        aggiornaHeader();
        toast(`Backup importato: ${sommario.articoli} articoli, ${sommario.utenti} utenti. Accedi di nuovo.`, "success");
        vaiA("#/accedi");
      } catch (err) {
        mostraErroreModale(err.message || "Importazione non riuscita.");
      }
      return;
    }
    if (tipo === "reset") {
      DB.reset();
      chiudiModale();
      ui.vendi.foto = [];
      ui.filtriAperti = false;
      ui.dopoAccesso = null;
      navDepth = 0;
      aggiornaHeader();
      toast("Dati demo ripristinati: accedi di nuovo o registrati", "success");
      vaiA("#/accedi");
    }
  });

  document.addEventListener("reset", (e) => {
    if (e.target && e.target.id === "formVendi") {
      setTimeout(() => {
        ui.vendi.foto = [];
        aggiornaPreviewFoto();
        mostraErroreVendi("");
        const cnt = document.getElementById("vDescrizioneCount");
        if (cnt) cnt.textContent = "0";
      }, 0);
    }
  });

  /* ======================================================================
     INPUT, CHANGE, TASTIERA, DRAG & DROP
     ====================================================================== */
  function scheduleSearch(patch) {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => {
      const r = parseHash();
      if ((r.parts[0] || "") !== "cerca") return;
      updateSearchState(patch);
    }, 160);
  }

  function onSearchControl(e) {
    const el = e.target;
    const key = el.dataset.searchControl;
    const route = parseHash();
    if ((route.parts[0] || "") !== "cerca") return;
    const val = el.value;
    if (key === "q") {
      const clear = document.querySelector(".search-clear");
      if (clear) clear.hidden = !val;
      scheduleSearch({ q: val });
    } else if (key === "min" || key === "max") {
      scheduleSearch({ [key]: val });
    } else {
      clearTimeout(searchTimer);
      updateSearchState({ [key]: val });
    }
  }

  document.addEventListener("input", (e) => {
    const t = e.target;
    if (!t) return;
    if (t.matches && t.matches("[data-search-control]")) {
      onSearchControl(e);
      return;
    }
    if (t.closest && t.closest("#registerForm") && t.id && t.id.startsWith("reg")) {
      if (t.value.trim().length > 0 || t.dataset.touched === "1") {
        t.dataset.touched = "1";
        aggiornaErroreCampo(t.id, false);
      }
      if (t.id === "regPassword") aggiornaErroreCampo("regPassword2", false);
      if (t.id === "regPassword2") aggiornaErroreCampo("regPassword2", false);
      mostraErroreBox("registerError", "");
      return;
    }
    if (t.id === "loginIdentificativo" || t.id === "loginPassword") {
      mostraErroreBox("loginError", "");
    }
    if (t.id === "vDescrizione") {
      const c = document.getElementById("vDescrizioneCount");
      if (c) c.textContent = String(t.value.length);
    }
    if (t.id === "recensioneTesto") {
      const c = document.getElementById("recensioneCount");
      if (c) c.textContent = String(t.value.length);
    }
  });

  document.addEventListener("focusout", (e) => {
    const t = e.target;
    if (t && t.closest && t.closest("#registerForm") && t.id && t.id.startsWith("reg")) {
      t.dataset.touched = "1";
      aggiornaErroreCampo(t.id, true);
    }
  });

  document.addEventListener("submit", (e) => {
    const f = e.target;
    if (f && f.id === "headerSearchForm") {
      e.preventDefault();
      const inp = f.querySelector('input[type="search"]');
      const q = inp ? inp.value.trim() : "";
      ui.filtriAperti = false;
      vaiA(q ? `#/cerca?q=${encodeURIComponent(q)}` : "#/cerca");
      if (inp) inp.value = "";
    }
  });

  document.addEventListener("change", (e) => {
    const t = e.target;
    if (!t) return;
    if (t.matches && t.matches("[data-search-control]")) {
      onSearchControl(e);
      return;
    }
    if (t.id === "fotoProfiloInput") {
      const file = t.files && t.files[0];
      t.value = "";
      if (file) gestisciFotoProfilo(file);
      return;
    }
    if (t.id === "importBackupInput") {
      const file = t.files && t.files[0];
      t.value = "";
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        let obj;
        try {
          obj = JSON.parse(String(reader.result || ""));
        } catch (err) {
          toast("File non valido: non è un JSON leggibile. I dati non sono stati modificati.", "error");
          return;
        }
        const esito = DB.validaBackup(obj);
        if (!esito.ok) {
          toast(`Backup non valido: ${esito.errore} I dati non sono stati modificati.`, "error");
          return;
        }
        ui.backupInAttesa = { nome: file.name || "backup.json", dati: obj, sommario: esito.sommario };
        apriConfermaImport();
      };
      reader.onerror = () => toast("Impossibile leggere il file selezionato. I dati non sono stati modificati.", "error");
      reader.readAsText(file);
      return;
    }
    if (t.id === "metTipo") {
      const tipo = t.value;
      document.querySelectorAll(".metodo-campi").forEach((box) => {
        box.hidden = box.dataset.tipo !== tipo;
      });
      mostraErroreModale("");
      return;
    }
    if (t.id === "fotoInput") {
      const files = Array.from(t.files || []);
      t.value = "";
      gestisciFoto(files);
    }
  });

  document.addEventListener("keydown", (e) => {
    const t = e.target;
    if (e.key === "Enter" && t && t.id === "searchInput") {
      e.preventDefault();
      clearTimeout(searchTimer);
      updateSearchState({ q: t.value });
      return;
    }
    if (e.key === "Escape" && t && t.id === "searchInput" && t.value) {
      e.preventDefault();
      clearTimeout(searchTimer);
      updateSearchState({ q: "" });
      return;
    }
    if (e.key === "Escape") {
      const popAperto = document.querySelector(".ship-pop:not([hidden])");
      if (popAperto) {
        e.preventDefault();
        chiudiPopoverSpedizione({ riportaFocus: true });
        return;
      }
    }
    const modalAperto = !!modalRoot.querySelector("dialog[open]");
    const inCampo = t && ["INPUT", "TEXTAREA", "SELECT"].includes(t.tagName);
    if (!modalAperto && !inCampo) {
      const route = parseHash();
      if (route.parts[0] === "articolo" && document.getElementById("galleryMainImg")) {
        const foto = DB.fotoDi(route.parts[1]);
        if (foto.length > 1) {
          if (e.key === "ArrowLeft") {
            ui.galleria.idx -= 1;
            aggiornaGalleria();
          } else if (e.key === "ArrowRight") {
            ui.galleria.idx += 1;
            aggiornaGalleria();
          }
        }
      }
    }
  });

  ["dragenter", "dragover"].forEach((nome) => {
    document.addEventListener(nome, (e) => {
      const zone = e.target.closest && e.target.closest("#uploadZone");
      if (!zone) return;
      e.preventDefault();
      if (e.dataTransfer) e.dataTransfer.dropEffect = "copy";
      zone.classList.add("is-drag");
    });
  });

  document.addEventListener("dragleave", (e) => {
    const zone = e.target.closest && e.target.closest("#uploadZone");
    if (zone && (!e.relatedTarget || !zone.contains(e.relatedTarget))) zone.classList.remove("is-drag");
  });

  document.addEventListener("drop", (e) => {
    const zone = e.target.closest && e.target.closest("#uploadZone");
    if (!zone) return;
    e.preventDefault();
    zone.classList.remove("is-drag");
    if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files.length) gestisciFoto(e.dataTransfer.files);
  });

  /* ======================================================================
     ROUTING, PWA E AVVIO
     ====================================================================== */
  window.addEventListener("hashchange", () => {
    clearTimeout(searchTimer);
    if (goingBack) {
      goingBack = false;
      navDepth = Math.max(0, navDepth - 1);
    } else {
      navDepth += 1;
    }
    chiudiModale();
    ui.filtriAperti = false;
    ui.galleria.idx = 0;
    render();
  });

  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferredPrompt = e;
    const btn = document.getElementById("installBtn");
    if (btn) btn.hidden = false;
  });

  window.addEventListener("appinstalled", () => {
    deferredPrompt = null;
    const btn = document.getElementById("installBtn");
    if (btn) btn.hidden = true;
    toast("Circola è stata installata sul dispositivo", "success");
  });

  async function init() {
    aggiornaModalitaStandalone();
    try {
      const mqStandalone = window.matchMedia && window.matchMedia("(display-mode: standalone)");
      if (mqStandalone && mqStandalone.addEventListener) mqStandalone.addEventListener("change", aggiornaModalitaStandalone);
    } catch (err) {
      /* ignora */
    }
    try {
      await DB.init();
    } catch (err) {
      /* in caso di problemi di rete si prosegue con la copia locale */
    }
    if (!location.hash || !location.hash.startsWith("#/")) {
      history.replaceState(null, "", "#/esplora");
    }
    aggiornaStatoRete();
    render();
    window.addEventListener("online", () => {
      aggiornaStatoRete();
      toast("Connessione ripristinata", "success");
    });
    window.addEventListener("offline", () => {
      aggiornaStatoRete();
      toast("Sei offline: Circola continua a funzionare", "info");
    });
    /* Avvisi di sincronizzazione: se il salvataggio su Supabase non riesce lo dice e riprova; al recupero conferma. */
    let syncInErrore = false;
    window.addEventListener("circola-sync", (e) => {
      const d = (e && e.detail) || {};
      if (d.ok) {
        if (syncInErrore) toast("Salvataggio online completato", "success");
        syncInErrore = false;
      } else {
        syncInErrore = true;
        toast("Salvataggio online non riuscito: riprovo automaticamente.", "error");
      }
    });
    window.addEventListener("beforeunload", (e) => {
      if (DB.hasPendingSync && DB.hasPendingSync()) {
        e.preventDefault();
        e.returnValue = "";
      }
    });
    if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost" || location.hostname === "127.0.0.1")) {
      try {
        // Se un nuovo Service Worker prende il controllo (nuova versione pubblicata),
        // ricarica una volta la pagina per mostrare subito il codice aggiornato.
        const hadController = !!navigator.serviceWorker.controller;
        navigator.serviceWorker.addEventListener("controllerchange", () => {
          if (hadController && !window.__circolaReloading) {
            window.__circolaReloading = true;
            window.location.reload();
          }
        });
        navigator.serviceWorker.register("sw.js").catch(() => {});
      } catch (err) {
        /* ignora */
      }
    }
  }

  init();
})();
