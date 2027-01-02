const CACHE_NAME = "citycollab-pwa-v15";

const STATIC_SHELL = [
  "./",
  "./index.html",
  "./styles.css",
  "./app.js",
  "./manifest.json",
  "./assets/hero-collab.jpg",
  "./assets/icon-192.png",
  "./assets/icon-512.png",
  "./assets/default-qr.png"
];

const BYPASS_HOSTS = [
  "firebaseio.com",
  "firestore.googleapis.com",
  "identitytoolkit.googleapis.com",
  "securetoken.googleapis.com",
  "firebase.googleapis.com",
  "firebaseinstallations.googleapis.com",
  "fcm.googleapis.com",
  "firebasestorage.googleapis.com",
  "accounts.google.com",
  "apis.google.com",
  "www.gstatic.com",
  "firebaseapp.com"
];

function shouldBypassCache(url) {
  if (url.origin !== self.location.origin) return true;
  const host = url.hostname.toLowerCase();
  if (BYPASS_HOSTS.some((h) => host === h || host.endsWith("." + h))) return true;
  const p = url.pathname.toLowerCase();
  if (p.includes("/__/auth/") || p.includes("firestore") || p.includes("google-analytics") || p.includes("firebase-messaging-sw.js")) {
    return true;
  }
  return false;
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      Promise.allSettled(STATIC_SHELL.map((asset) => cache.add(asset)))
    )
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((oldKey) => caches.delete(oldKey))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;

  let reqUrl;
  try {
    reqUrl = new URL(req.url);
  } catch (_) {
    return;
  }

  // Strict network-first / bypass cache for Firebase Auth, Firestore, and all cross-origin requests
  if (shouldBypassCache(reqUrl)) {
    event.respondWith(fetch(req));
    return;
  }

  // Navigation requests: network-first with cached shell fallback for offline installability
  if (req.mode === "navigate") {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.status === 200 && res.type === "basic") {
            const clone = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put("./index.html", clone)).catch(() => {});
          }
          return res;
        })
        .catch(() => caches.match("./index.html"))
    );
    return;
  }

  // Static shell assets: stale-while-revalidate so updates propagate cleanly while staying fast
  event.respondWith(
    caches.match(req).then((cached) => {
      const networkFetch = fetch(req)
        .then((res) => {
          if (res && res.status === 200 && res.type === "basic") {
            const clone = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, clone)).catch(() => {});
          }
          return res;
        })
        .catch(() => cached);
      return cached || networkFetch;
    })
  );
});
