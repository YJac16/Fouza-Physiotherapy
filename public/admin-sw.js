/* Fouza Admin service worker. Served from /admin-sw.js and registered with scope /admin only. */
const GENERIC_BODIES = [
  "New booking request — open Fouza Admin",
  "Appointment updated",
  "Appointment updated — open Fouza Admin",
  "Test alert — Fouza Admin notifications are active",
  "New practice notification — open Fouza Admin",
];

function genericBody(raw) {
  if (typeof raw !== "string") return "New practice notification — open Fouza Admin";
  const text = raw.trim();
  return GENERIC_BODIES.includes(text) ? text : "New practice notification — open Fouza Admin";
}

self.addEventListener("install", (event) => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("push", (event) => {
  let body = "New practice notification — open Fouza Admin";
  let url = "/admin";
  try {
    const data = event.data ? event.data.json() : {};
    body = genericBody(data && data.body);
    if (data && typeof data.url === "string" && data.url.startsWith("/admin")) {
      url = data.url;
    }
  } catch (err) {
    body = "New practice notification — open Fouza Admin";
  }
  event.waitUntil(
    self.registration.showNotification("Fouza Admin", {
      body,
      icon: "/icon-192.png",
      badge: "/icon-192.png",
      data: { url },
    }),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const target = (event.notification.data && event.notification.data.url) || "/admin";
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((clients) => {
      for (const client of clients) {
        if (client.url.includes("/admin") && "focus" in client) {
          client.navigate(target);
          return client.focus();
        }
      }
      if (self.clients.openWindow) return self.clients.openWindow(target);
    }),
  );
});
