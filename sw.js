/* Service worker van A.I.D, Agent
   - offline: de app zelf (HTML, iconen, lettertypen, bibliotheken) wordt bewaard en werkt zonder bereik;
     de pagina wordt altijd eerst vers opgehaald (netwerk eerst), zodat updates direct doorkomen.
   - delen: foto's en bestanden die je vanuit een andere app naar A.I.D, Agent deelt, worden opgevangen
     en in de Zakmodus klaargezet om vast te leggen.
   - de server (AI, koppeling, groepschat) wordt nooit bewaard. */
const VERSIE = 'aid-v3';
const KERN = ['./', './index.html', './app.js', './app.css', './ccna.js', './manifest.webmanifest', './assets/icoon-192.png', './assets/icoon-512.png', './assets/icoon-32.png', './assets/apple-touch-icon.png', './assets/chat-achtergrond.jpg'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSIE).then((c) => Promise.all(KERN.map((u) => c.add(u).catch(() => null)))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== VERSIE && k !== 'aid-gedeeld').map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  const req = e.request, url = new URL(req.url);
  // gedeelde bestanden (Web Share Target)
  if (req.method === 'POST' && url.origin === location.origin && url.searchParams.has('deel')) { e.respondWith(ontvangDeel(req)); return; }
  if (req.method !== 'GET') return;
  // server en websockets nooit bewaren
  if (/workers\.dev$/.test(url.hostname)) return;
  const eigen = url.origin === location.origin, cdn = /cdnjs\.cloudflare\.com|fonts\.(googleapis|gstatic)\.com/.test(url.hostname);
  if (!eigen && !cdn) return;
  if (req.mode === 'navigate' || (eigen && /\.html?$|\/$/.test(url.pathname))) {
    // pagina: netwerk eerst, bewaarde versie als er geen bereik is
    e.respondWith(fetch(req).then((r) => { if (r.ok) { const k = r.clone(); caches.open(VERSIE).then((c) => c.put('./index.html', k)); } return r; })
      .catch(() => caches.match('./index.html').then((r) => r || caches.match('./'))));
    return;
  }
  if (eigen && /\.(js|css|webmanifest)$/.test(url.pathname)) {
    // code: ook netwerk eerst, zodat pagina en code altijd bij elkaar passen
    e.respondWith(fetch(req).then((r) => { if (r.ok) { const k = r.clone(); caches.open(VERSIE).then((c) => c.put(url.pathname.endsWith('sw.js') ? req : '.' + url.pathname.slice(url.pathname.lastIndexOf('/')), k)); } return r; }).catch(() => caches.match('.' + url.pathname.slice(url.pathname.lastIndexOf('/')))));
    return;
  }
  // overige bestanden: uit de bewaarde versie, en op de achtergrond verversen
  e.respondWith(caches.match(req).then((bewaard) => {
    const vers = fetch(req).then((r) => { if (r.ok && (r.type === 'basic' || r.type === 'cors')) { const k = r.clone(); caches.open(VERSIE).then((c) => c.put(req, k)); } return r; }).catch(() => bewaard);
    return bewaard || vers;
  }));
});

async function ontvangDeel(req) {
  try {
    const fd = await req.formData(), c = await caches.open('aid-gedeeld');
    for (const k of await c.keys()) await c.delete(k);
    const bestanden = fd.getAll('bestanden').filter((f) => f && f.size);
    let i = 0;
    for (const f of bestanden.slice(0, 10)) await c.put(`./gedeeld/${i++}`, new Response(f, { headers: { 'Content-Type': f.type || 'application/octet-stream', 'X-Naam': encodeURIComponent(f.name || 'bestand') } }));
    const tekst = [fd.get('titel'), fd.get('tekst'), fd.get('url')].filter(Boolean).join('\n').trim();
    if (tekst) await c.put('./gedeeld/tekst', new Response(tekst, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } }));
  } catch (e) {}
  return Response.redirect('./?gedeeld=1', 303);
}
