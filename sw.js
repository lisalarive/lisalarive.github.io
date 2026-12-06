const CACHE = 'lisa-v2';

const FICHIERS = [
  '/',
  '/index.html',
  '/css/style.css',
  '/js/site.js',
  '/js/anglais.js',
  '/js/reglages.js',
  '/img/lisa.jpg',
  '/img/logo_lisa.png',
  '/img/logo_lisa_nuit.png',
  '/img/logo_ia_favicon.png',
  '/cv/CV_Lisa_LARIVE.pdf',
  '/cv/CV_Lisa_LARIVE_EN.pdf'
];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE)
      .then(function (cache) {
        return cache.addAll(FICHIERS);
      })
      .then(function () {
        return self.skipWaiting();
      })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys()
      .then(function (noms) {
        const anciens = noms.filter(function (nom) {
          return nom !== CACHE;
        });
        return Promise.all(anciens.map(function (nom) {
          return caches.delete(nom);
        }));
      })
      .then(function () {
        return self.clients.claim();
      })
  );
});

self.addEventListener('fetch', function (event) {
  const requete = event.request;
  const url = new URL(requete.url);

  if (requete.method !== 'GET') {
    return;
  }
  if (url.origin !== self.location.origin) {
    return;
  }
  if (url.pathname.startsWith('/go') || url.pathname.startsWith('/apiculture')) {
    return;
  }

  event.respondWith(
    fetch(requete)
      .then(function (reponse) {
        if (reponse.ok) {
          const copie = reponse.clone();
          caches.open(CACHE).then(function (cache) {
            cache.put(requete, copie);
          });
        }
        return reponse;
      })
      .catch(function () {
        return caches.match(requete).then(function (trouve) {
          if (trouve) {
            return trouve;
          }
          if (requete.mode === 'navigate') {
            return caches.match('/');
          }
          return Response.error();
        });
      })
  );
});
