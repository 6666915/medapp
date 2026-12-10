const VERSION = 'medapp-v1-rc1';
const ARCHIVOS = [
  './',
  'index.html',
  'manifest.webmanifest',
  'css/app.css',
  'js/app.js',
  'js/config.js',
  'js/store.js',
  'js/nav.js',
  'js/ui.js',
  'js/content.js',
  'js/mascota.js',
  'js/views/comun.js',
  'js/views/onboarding.js',
  'js/views/inicio.js',
  'js/views/juegos.js',
  'js/views/sistema.js',
  'js/views/quiz.js',
  'js/views/quiensoy.js',
  'js/views/flash.js',
  'js/views/racha.js',
  'js/views/perfil.js',
  'js/views/nuevos.js',
  'js/sonido.js',
  'js/compartir.js',
  'js/ecg.js',
  'data/materias.json',
  'data/mi/neumo.json',
  'data/mi/cardio.json',
  'data/mi/nefro.json',
  'data/mi/gastro.json',
  'data/mi/endo.json',
  'data/mi/hepato.json',
  'data/juegos/rapidas.json',
  'data/juegos/scores.json',
  'data/juegos/ordenar.json',
  'data/juegos/pacientes.json',
  'data/juegos/estudios.json',
  'data/gine/endogine.json',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/apple-touch-icon.png'
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(ARCHIVOS.map((u) => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((ks) => Promise.all(ks.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const fuente = url.hostname.includes('fonts.googleapis.com') || url.hostname.includes('fonts.gstatic.com');
  if (url.origin !== location.origin && !fuente) return;
  e.respondWith(
    caches.open(VERSION).then(async (cache) => {
      const guardada = await cache.match(req, { ignoreSearch: true });
      const red = fetch(req)
        .then((r) => {
          if (r && (r.ok || r.type === 'opaque')) cache.put(req, r.clone());
          return r;
        })
        .catch(() => guardada);
      return guardada || red;
    })
  );
});
