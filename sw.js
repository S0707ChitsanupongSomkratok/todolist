const CACHE_NAME = "todo-pwa-v1";
const ASSETS = [
  "./",
  "./index.html",
  "./alarm.mp3"
];

// ===== Install & Cache =====
self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(ASSETS))
  );
  self.skipWaiting();
});

// ===== Activate =====
self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys.map(key => {
          if (key !== CACHE_NAME) return caches.delete(key);
        })
      )
    )
  );
  self.clients.claim();
});

// ===== Fetch =====
self.addEventListener("fetch", event => {
  event.respondWith(
    caches.match(event.request).then(resp => resp || fetch(event.request))
  );
});

// ===== Notification click =====
self.addEventListener("notificationclick", event => {
  event.notification.close();
  const action = event.action;
  const data = event.notification.data;

  if (action === "mark-done") {
    // ส่ง message กลับหน้าเว็บเพื่อทำเครื่องหมายเสร็จ
    event.waitUntil(
      self.clients.matchAll().then(clients => {
        clients.forEach(client => {
          client.postMessage({ type: "MARK_DONE", payload: { id: data.id } });
        });
      })
    );
  } else {
    // เปิดหน้าเว็บ
    event.waitUntil(
      clients.openWindow("./")
    );
  }
});
