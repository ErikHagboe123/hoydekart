// Gjør at appen kan åpnes uten dekning. Kartbildene lagres av index.html.
const SKALL = 'hoydekart-app';
self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(SKALL).then(c => c.add(new Request('./', {cache: 'reload'}))));
});
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  if (e.request.mode !== 'navigate') return;
  // Nyeste versjon fra nettet, ellers den lagrede hvis nettet er borte eller tregt.
  const nett = fetch(e.request).then(async r => {
    if (r.ok) await (await caches.open(SKALL)).put('./', r.clone()).catch(() => {});
    return r;
  });
  e.waitUntil(nett.catch(() => {}));
  e.respondWith((async () => {
    const treg = new Promise(r => setTimeout(r, 4000));
    const svar = await Promise.race([nett.catch(() => null), treg]);
    return svar || await caches.match('./', {cacheName: SKALL}) || nett;
  })());
});
