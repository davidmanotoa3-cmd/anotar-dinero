// Guarda la pantalla de la app en el móvil para que abra al momento, incluso sin cobertura.
// Las peticiones a Google (guardar, saldo) no pasan por aquí.
var VERSION = 'anotar-dinero-v7';
var ARCHIVOS = [
  './', './index.html', './config.js', './manifest.webmanifest',
  './icono-192.png', './icono-512.png', './icono-maskable-512.png', './apple-touch-icon.png', './favicon.png'
];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(VERSION).then(function (c) { return c.addAll(ARCHIVOS); }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (claves) {
    return Promise.all(claves.filter(function (k) { return k !== VERSION; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

// Responde con lo guardado y, a la vez, se trae la versión nueva para la próxima vez
self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  var red = fetch(req).then(function (resp) {
    if (!resp || !resp.ok) return resp;
    var copia = resp.clone();
    return caches.open(VERSION).then(function (c) { return c.put(req, copia); }).then(function () { return resp; });
  });
  e.waitUntil(red.then(function () {}, function () {}));
  e.respondWith(caches.match(req, { ignoreSearch: true }).then(function (guardado) {
    return guardado || red.catch(function () { return caches.match('./index.html'); });
  }));
});
