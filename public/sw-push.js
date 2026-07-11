self.addEventListener("push", (event) => {
  let payload = {
    title: "Waktu bebas habis!",
    body: "Waktu bebas kamu sudah habis. Saldo sudah dipotong.",
    tag: "bank-waktu-timer-done",
  };

  try {
    if (event.data) {
      payload = { ...payload, ...event.data.json() };
    }
  } catch {
    // Use defaults when payload is missing or invalid.
  }

  const base = self.registration.scope;
  const icon = `${base}favicon.png`;

  event.waitUntil(
    self.registration.showNotification(payload.title, {
      body: payload.body,
      tag: payload.tag,
      icon,
      renotify: true,
    }),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  event.waitUntil(
    self.clients
      .matchAll({ type: "window", includeUncontrolled: true })
      .then((clients) => {
        for (const client of clients) {
          if ("focus" in client) {
            return client.focus();
          }
        }
        if (self.clients.openWindow) {
          return self.clients.openWindow(self.registration.scope);
        }
        return undefined;
      }),
  );
});
