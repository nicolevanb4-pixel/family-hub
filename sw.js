// Family Hub service worker: shows phone notifications sent by the Family Hub helper.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("push", e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (x) { d = { body: e.data ? e.data.text() : "" }; }
  const route = /^Word of the day/i.test(d.title || "") ? "words" : "reminders";
  e.waitUntil(self.registration.showNotification(d.title || "Family Hub", { body: d.body || "You have something due.", icon: "icon-192.png", badge: "icon-192.png", data: { route } }));
});
self.addEventListener("notificationclick", e => {
  const route = (e.notification.data && e.notification.data.route) || "reminders";
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(list => {
    for (const c of list) if ("focus" in c) { try { c.navigate(c.url.split("#")[0] + "#" + route); } catch (x) {} return c.focus(); }
    return self.clients.openWindow("./#" + route);
  }));
});
