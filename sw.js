const APP_URL = self.registration.scope;
const ICON_URL = new URL("icon.png", APP_URL).href;

self.addEventListener("install", (event) => {
    event.waitUntil(self.skipWaiting());
});

self.addEventListener("activate", (event) => {
    event.waitUntil(self.clients.claim());
});

self.addEventListener("push", (event) => {
    let data = {};

    try {
        data = event.data ? event.data.json() : {};
    } catch (error) {
        data = {
            body: event.data ? event.data.text() : ""
        };
    }

    const title = data.title || "L'Âme des Pages 📖";

    const options = {
        body: data.body || "Ton prochain chapitre t'attend…",
        icon: ICON_URL,
        badge: ICON_URL,
        tag: data.tag || "lecture",
        data: {
            url: APP_URL
        }
    };

    event.waitUntil(
        self.registration.showNotification(title, options)
    );
});

self.addEventListener("notificationclick", (event) => {
    event.notification.close();

    event.waitUntil(
        (async () => {
            const windows = await self.clients.matchAll({
                type: "window",
                includeUncontrolled: true
            });

            for (const client of windows) {
                if (client.url.startsWith(APP_URL)) {
                    return client.focus();
                }
            }

            return self.clients.openWindow(APP_URL);
        })()
    );
});
