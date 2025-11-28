const CACHE_NAME = 'inventario-pro-v7.4-cache';

// Lista de recursos para guardar en caché (Local + CDNs externos)
const ASSETS_TO_CACHE = [
    './',
    './index.html',
    './styles.css',
    './script.js',
    './manifest.json',
    './logo.png',
    './logo-192.png',
    './logo-512.png',
    // Librerías Externas (CDNs) usadas en la app
    'https://cdn.tailwindcss.com',
    'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css',
    'https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js',
    'https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js',
    'https://unpkg.com/html5-qrcode',
    'https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js',
    'https://cdn.jsdelivr.net/npm/interactjs/dist/interact.min.js',
    'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap'
];

// Evento de Instalación: Se dispara una vez al instalar la PWA
self.addEventListener('install', (event) => {
    console.log('[Service Worker] Instalando...');
    event.waitUntil(
        caches.open(CACHE_NAME).then((cache) => {
            console.log('[Service Worker] Cacheando archivos de la App Shell');
            return cache.addAll(ASSETS_TO_CACHE);
        })
    );
    self.skipWaiting(); // Forza al SW a activarse inmediatamente
});

// Evento de Activación: Limpieza de cachés antiguas
self.addEventListener('activate', (event) => {
    console.log('[Service Worker] Activando...');
    event.waitUntil(
        caches.keys().then((keyList) => {
            return Promise.all(
                keyList.map((key) => {
                    if (key !== CACHE_NAME) {
                        console.log('[Service Worker] Borrando caché antigua:', key);
                        return caches.delete(key);
                    }
                })
            );
        })
    );
    return self.clients.claim(); // Toma control de los clientes inmediatamente
});

// Evento Fetch: Intercepta las peticiones de red
self.addEventListener('fetch', (event) => {
    // Estrategia: Cache First, falling back to Network (Primero Caché, luego Red)
    // Ideal para apps "Offline First" como esta
    event.respondWith(
        caches.match(event.request).then((response) => {
            // Si está en caché, lo devuelve
            if (response) {
                return response;
            }
            // Si no, intenta buscarlo en internet
            return fetch(event.request).catch(() => {
                // Si falla (sin internet y no está en caché), no hacemos nada especial para assets,
                // pero podríamos retornar una página offline genérica si fuera navegación.
                // Para esta SPA, si index.html está cacheado, esto raramente ocurre.
            });
        })
    );
});