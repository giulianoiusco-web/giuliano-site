/* Food cost SOS Cucina · funzionamento senza rete.
   Tiene in memoria solo i file dell'app. I dati (ingredienti, ricette) NON passano da qui: stanno nel browser.
   A ogni versione nuova cambiare VERSIONE: la vecchia memoria viene cancellata. */
const VERSIONE = 'foodcost-1.0-20261228';
const FILE = ['./', 'index.html', 'calc.js', 'importa.js', 'esempio.js', 'codici.js', 'app.js', 'manifest.webmanifest', 'icona.svg', 'icona-192.png', 'icona-512.png',
  'fonts/inter-latin-wght-normal.woff2', 'fonts/playfair-display-latin-wght-normal.woff2'];
const ATTESA = 3000; // con segnale debole non si aspetta la rete all'infinito: dopo 3 secondi si usa la copia in memoria

// cache: 'reload' = i file dell'app si prendono dal server, non dalla memoria del browser, così una versione nuova non arriva a metà
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSIONE).then(c => c.addAll(FILE.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('foodcost-') && n !== VERSIONE).map(n => caches.delete(n)))).then(() => self.clients.claim()));
});
// Prima la rete (così gli aggiornamenti arrivano subito); senza rete, o se la rete è lenta, la copia in memoria.
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  const memoria = () => caches.match(r, { ignoreSearch: true }).then(m => m || (r.mode === 'navigate' ? caches.match('index.html') : undefined));
  const rete = fetch(r, { cache: 'no-cache' }).then(risposta => {
    if (risposta && risposta.ok) { const copia = risposta.clone(); caches.open(VERSIONE).then(c => c.put(r, copia)); }
    return risposta;
  });
  e.respondWith(new Promise(fatto => {
    let chiuso = false; const dai = x => { if (!chiuso) { chiuso = true; fatto(x); } };
    const t = setTimeout(() => memoria().then(m => { if (m) dai(m); }), ATTESA);
    rete.then(x => { clearTimeout(t); dai(x); }, () => { clearTimeout(t); memoria().then(m => dai(m || Response.error())); });
  }));
});
