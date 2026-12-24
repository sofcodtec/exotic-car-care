// Only opens the right page when a device alert is tapped. It stores nothing.
self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = new URL(event.notification.data?.url || "/", self.location.origin).href;
  event.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(async (windows) => {
    const open = windows.find((w) => new URL(w.url).pathname === new URL(url).pathname);
    if (!open) return self.clients.openWindow(url);
    await open.focus();
    if ("navigate" in open) await open.navigate(url).catch(() => {});
  }));
});
