/* ==========================================================================
   Circola — Service Worker (PWA offline)
   --------------------------------------------------------------------------
   Mette in cache l'intera applicazione (HTML, CSS, JS, font, icone e foto
   degli articoli) alla prima visita. Le pagine usano l'hash routing, quindi
   tutte le "pagine" sono servite da index.html anche senza connessione.
   ========================================================================== */

const CACHE = "circola-v19";

const PRECACHE = [
  "./",
  "./index.html?v=19",
  "./manifest.webmanifest?v=19",
  "./assets/css/styles.css?v=19",
  "./assets/js/data.js?v=19",
  "./assets/js/db.js?v=19",
  "./assets/js/app.js?v=19",
  "./assets/fonts/fraunces-italic-latin.woff2?v=19",
  "./assets/fonts/fraunces-normal-latin.woff2?v=19",
  "./assets/fonts/inter-latin.woff2?v=19",
  "./assets/icons/apple-touch-icon.png?v=19",
  "./assets/icons/favicon-32.png?v=19",
  "./assets/icons/icon-192.png?v=19",
  "./assets/icons/icon-512.png?v=19",
  "./assets/icons/icon-maskable-512.png?v=19",
  "./assets/icons/icon.svg?v=19",
  "./assets/img/prodotti/A01-1.jpg?v=19",
  "./assets/img/prodotti/A01-2.jpg?v=19",
  "./assets/img/prodotti/A01-3.jpg?v=19",
  "./assets/img/prodotti/A01-t.jpg?v=19",
  "./assets/img/prodotti/A02-1.jpg?v=19",
  "./assets/img/prodotti/A02-2.jpg?v=19",
  "./assets/img/prodotti/A02-3.jpg?v=19",
  "./assets/img/prodotti/A02-t.jpg?v=19",
  "./assets/img/prodotti/A03-1.jpg?v=19",
  "./assets/img/prodotti/A03-2.jpg?v=19",
  "./assets/img/prodotti/A03-t.jpg?v=19",
  "./assets/img/prodotti/A04-1.jpg?v=19",
  "./assets/img/prodotti/A04-2.jpg?v=19",
  "./assets/img/prodotti/A04-t.jpg?v=19",
  "./assets/img/prodotti/A05-1.jpg?v=19",
  "./assets/img/prodotti/A05-2.jpg?v=19",
  "./assets/img/prodotti/A05-t.jpg?v=19",
  "./assets/img/prodotti/A06-1.jpg?v=19",
  "./assets/img/prodotti/A06-2.jpg?v=19",
  "./assets/img/prodotti/A06-t.jpg?v=19",
  "./assets/img/prodotti/A07-1.jpg?v=19",
  "./assets/img/prodotti/A07-2.jpg?v=19",
  "./assets/img/prodotti/A07-t.jpg?v=19",
  "./assets/img/prodotti/A08-1.jpg?v=19",
  "./assets/img/prodotti/A08-2.jpg?v=19",
  "./assets/img/prodotti/A08-t.jpg?v=19",
  "./assets/img/prodotti/A09-1.jpg?v=19",
  "./assets/img/prodotti/A09-2.jpg?v=19",
  "./assets/img/prodotti/A09-t.jpg?v=19",
  "./assets/img/prodotti/A10-1.jpg?v=19",
  "./assets/img/prodotti/A10-2.jpg?v=19",
  "./assets/img/prodotti/A10-t.jpg?v=19",
  "./assets/img/prodotti/A11-1.jpg?v=19",
  "./assets/img/prodotti/A11-2.jpg?v=19",
  "./assets/img/prodotti/A11-t.jpg?v=19",
  "./assets/img/prodotti/A12-1.jpg?v=19",
  "./assets/img/prodotti/A12-2.jpg?v=19",
  "./assets/img/prodotti/A12-t.jpg?v=19",
  "./assets/img/prodotti/A13-1.jpg?v=19",
  "./assets/img/prodotti/A13-2.jpg?v=19",
  "./assets/img/prodotti/A13-3.jpg?v=19",
  "./assets/img/prodotti/A13-t.jpg?v=19",
  "./assets/img/prodotti/A14-1.jpg?v=19",
  "./assets/img/prodotti/A14-2.jpg?v=19",
  "./assets/img/prodotti/A14-t.jpg?v=19",
  "./assets/img/prodotti/A15-1.jpg?v=19",
  "./assets/img/prodotti/A15-2.jpg?v=19",
  "./assets/img/prodotti/A15-t.jpg?v=19",
  "./assets/img/prodotti/A16-1.jpg?v=19",
  "./assets/img/prodotti/A16-2.jpg?v=19",
  "./assets/img/prodotti/A16-t.jpg?v=19",
  "./assets/img/prodotti/A17-1.jpg?v=19",
  "./assets/img/prodotti/A17-2.jpg?v=19",
  "./assets/img/prodotti/A17-t.jpg?v=19",
  "./assets/img/prodotti/A18-1.jpg?v=19",
  "./assets/img/prodotti/A18-2.jpg?v=19",
  "./assets/img/prodotti/A18-t.jpg?v=19",
  "./assets/img/prodotti/A19-1.jpg?v=19",
  "./assets/img/prodotti/A19-2.jpg?v=19",
  "./assets/img/prodotti/A19-t.jpg?v=19",
  "./assets/img/prodotti/A20-1.jpg?v=19",
  "./assets/img/prodotti/A20-2.jpg?v=19",
  "./assets/img/prodotti/A20-t.jpg?v=19",
  "./assets/img/prodotti/A21-1.jpg?v=19",
  "./assets/img/prodotti/A21-2.jpg?v=19",
  "./assets/img/prodotti/A21-3.jpg?v=19",
  "./assets/img/prodotti/A21-t.jpg?v=19",
  "./assets/img/prodotti/A22-1.jpg?v=19",
  "./assets/img/prodotti/A22-2.jpg?v=19",
  "./assets/img/prodotti/A22-t.jpg?v=19",
  "./assets/img/prodotti/A23-1.jpg?v=19",
  "./assets/img/prodotti/A23-2.jpg?v=19",
  "./assets/img/prodotti/A23-t.jpg?v=19",
  "./assets/img/prodotti/A24-1.jpg?v=19",
  "./assets/img/prodotti/A24-2.jpg?v=19",
  "./assets/img/prodotti/A24-3.jpg?v=19",
  "./assets/img/prodotti/A24-t.jpg?v=19",
  "./assets/img/prodotti/A25-1.jpg?v=19",
  "./assets/img/prodotti/A25-2.jpg?v=19",
  "./assets/img/prodotti/A25-t.jpg?v=19",
  "./assets/img/prodotti/A26-1.jpg?v=19",
  "./assets/img/prodotti/A26-2.jpg?v=19",
  "./assets/img/prodotti/A26-t.jpg?v=19",
  "./assets/img/prodotti/A27-1.jpg?v=19",
  "./assets/img/prodotti/A27-2.jpg?v=19",
  "./assets/img/prodotti/A27-t.jpg?v=19",
  "./assets/img/prodotti/A28-1.jpg?v=19",
  "./assets/img/prodotti/A28-2.jpg?v=19",
  "./assets/img/prodotti/A28-3.jpg?v=19",
  "./assets/img/prodotti/A28-t.jpg?v=19",
  "./assets/img/prodotti/A29-1.jpg?v=19",
  "./assets/img/prodotti/A29-2.jpg?v=19",
  "./assets/img/prodotti/A29-3.jpg?v=19",
  "./assets/img/prodotti/A29-t.jpg?v=19",
  "./assets/img/prodotti/A30-1.jpg?v=19",
  "./assets/img/prodotti/A30-2.jpg?v=19",
  "./assets/img/prodotti/A30-3.jpg?v=19",
  "./assets/img/prodotti/A30-t.jpg?v=19",
  "./assets/img/prodotti/A31-1.jpg?v=19",
  "./assets/img/prodotti/A31-2.jpg?v=19",
  "./assets/img/prodotti/A31-3.jpg?v=19",
  "./assets/img/prodotti/A31-t.jpg?v=19",
  "./assets/img/prodotti/A32-1.jpg?v=19",
  "./assets/img/prodotti/A32-2.jpg?v=19",
  "./assets/img/prodotti/A32-3.jpg?v=19",
  "./assets/img/prodotti/A32-t.jpg?v=19",
  "./assets/img/prodotti/A33-1.jpg?v=19",
  "./assets/img/prodotti/A33-2.jpg?v=19",
  "./assets/img/prodotti/A33-t.jpg?v=19",
  "./assets/img/prodotti/A34-1.jpg?v=19",
  "./assets/img/prodotti/A34-2.jpg?v=19",
  "./assets/img/prodotti/A34-t.jpg?v=19",
  "./assets/img/prodotti/A35-1.jpg?v=19",
  "./assets/img/prodotti/A35-2.jpg?v=19",
  "./assets/img/prodotti/A35-t.jpg?v=19",
  "./assets/img/prodotti/A36-1.jpg?v=19",
  "./assets/img/prodotti/A36-2.jpg?v=19",
  "./assets/img/prodotti/A36-t.jpg?v=19",
  "./assets/img/prodotti/A37-1.jpg?v=19",
  "./assets/img/prodotti/A37-2.jpg?v=19",
  "./assets/img/prodotti/A37-t.jpg?v=19",
  "./assets/img/prodotti/A38-1.jpg?v=19",
  "./assets/img/prodotti/A38-2.jpg?v=19",
  "./assets/img/prodotti/A38-t.jpg?v=19",
  "./assets/img/prodotti/A39-1.jpg?v=19",
  "./assets/img/prodotti/A39-2.jpg?v=19",
  "./assets/img/prodotti/A39-t.jpg?v=19",
  "./assets/img/avatar/U01.jpg?v=19",
  "./assets/img/avatar/U02.jpg?v=19",
  "./assets/img/avatar/U03.jpg?v=19",
  "./assets/img/avatar/U04.jpg?v=19",
  "./assets/img/avatar/U05.jpg?v=19",
  "./assets/img/avatar/U06.jpg?v=19",
  "./assets/img/avatar/U07.jpg?v=19"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(PRECACHE))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // Navigazioni: rispondi sempre con la shell dell'app (hash routing)
  if (req.mode === "navigate") {
    event.respondWith(
      caches
        .match("./index.html", { ignoreSearch: true })
        .then((cached) => cached || fetch(req))
        .catch(() => caches.match("./", { ignoreSearch: true }))
    );
    return;
  }

  // Risorse statiche: prima la cache, poi la rete (con aggiornamento cache)
  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then((cached) => {
      if (cached) return cached;
      return fetch(req)
        .then((res) => {
          if (res && res.ok && res.type === "basic") {
            const copy = res.clone();
            caches.open(CACHE).then((cache) => cache.put(req, copy));
          }
          return res;
        })
        .catch(() => cached || Response.error());
    })
  );
});

self.addEventListener("message", (event) => {
  if (event.data === "SKIP_WAITING") self.skipWaiting();
});
