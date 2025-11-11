const CACHE_NAME = 'parkrush-v4'; // Changé pour forcer le refresh après fix chrome-extension
const urlsToCache = [
  '/',
  '/index.html',
  '/assets/levels/level1.json',
  '/assets/levels/level2.json',
  '/assets/levels/level3.json',
];

// Installation du service worker
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log('Cache ouvert');
      return cache.addAll(urlsToCache);
    })
  );
  // Force le nouveau service worker à devenir actif immédiatement
  self.skipWaiting();
});

// Activation du service worker
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== CACHE_NAME) {
            console.log('Suppression de l\'ancien cache:', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
  // Prendre le contrôle de toutes les pages immédiatement
  return self.clients.claim();
});

// Interception des requêtes
self.addEventListener('fetch', (event) => {
  // Ignorer les requêtes non-HTTP (chrome-extension, etc.)
  const url = new URL(event.request.url);
  if (!url.protocol.startsWith('http')) {
    return;
  }

  event.respondWith(
    caches.match(event.request).then((response) => {
      // Retourner la ressource depuis le cache si disponible
      if (response) {
        return response;
      }

      // Sinon, faire la requête réseau
      return fetch(event.request).then((response) => {
        // Vérifier si la réponse est valide
        if (!response || response.status !== 200 || response.type !== 'basic') {
          return response;
        }

        // Cloner la réponse
        const responseToCache = response.clone();

        // Ne mettre en cache que les requêtes HTTP(S) de notre domaine
        if (event.request.url.startsWith(self.location.origin)) {
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(event.request, responseToCache).catch((error) => {
              console.log('Impossible de mettre en cache:', event.request.url, error);
            });
          });
        }

        return response;
      }).catch((error) => {
        // Gérer les erreurs de fetch sans bloquer
        console.log('Erreur de fetch pour:', event.request.url, error);
        return new Response('', { status: 404 });
      });
    })
  );
});

