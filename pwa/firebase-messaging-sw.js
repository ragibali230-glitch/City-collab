/*
 * CityCollab — Firebase Cloud Messaging Background Service Worker
 * Handles Web Push notifications when the PWA is closed or in the background.
 * Uses the exact same Firebase Web App config as ./app.js.
 */

importScripts("https://www.gstatic.com/firebasejs/10.12.5/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/10.12.5/firebase-messaging-compat.js");

const FIREBASE_CONFIG = {
  apiKey: "AIzaSyDqccdts9XODd2nvdZff7s1HqkKk0aHApM",
  authDomain: "gen-lang-client-0556326007.firebaseapp.com",
  projectId: "gen-lang-client-0556326007",
  storageBucket: "gen-lang-client-0556326007.firebasestorage.app",
  messagingSenderId: "859551251427",
  appId: "1:859551251427:web:acae432fe2fce423f3bed6"
};

firebase.initializeApp(FIREBASE_CONFIG);

const messaging = firebase.messaging();

function getAppBaseUrl() {
  try {
    return self.location.href.replace(/firebase-messaging-sw\.js(?:\?.*)?(?:#.*)?$/, "");
  } catch (_) {
    return "./";
  }
}

messaging.onBackgroundMessage((payload) => {
  const notif = (payload && payload.notification) || {};
  const data = (payload && payload.data) || {};
  const title = notif.title || data.title || "CityCollab";
  const body = notif.body || data.body || "You have a new update on CityCollab.";
  const appBase = getAppBaseUrl();
  const icon = notif.icon || `${appBase}assets/icon-192.png`;
  const badge = `${appBase}assets/icon-192.png`;
  const clickUrl = data.click_action || data.url || `${appBase}index.html`;

  const options = {
    body,
    icon,
    badge,
    tag: data.tag || data.notificationId || "citycollab-push",
    renotify: true,
    vibrate: [120, 60, 120],
    data: {
      url: clickUrl,
      tab: data.tab || "alerts",
      chatId: data.chatId || ""
    }
  };

  return self.registration.showNotification(title, options);
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const appBase = getAppBaseUrl();
  const rawUrl = (event.notification && event.notification.data && event.notification.data.url) || `${appBase}index.html`;

  let targetUrl = `${appBase}index.html`;
  try {
    const resolved = new URL(rawUrl, appBase);
    if (resolved.origin === self.location.origin) {
      targetUrl = resolved.href;
    }
  } catch (_) {
    targetUrl = `${appBase}index.html`;
  }

  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((clientList) => {
      for (let i = 0; i < clientList.length; i += 1) {
        const client = clientList[i];
        if (client && client.url && client.url.startsWith(appBase) && "focus" in client) {
          return client.focus();
        }
      }
      if (self.clients.openWindow) {
        return self.clients.openWindow(targetUrl);
      }
      return undefined;
    })
  );
});
