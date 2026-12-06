// Service Worker للسلطان للعقارات
// يعتمد على الموقع المنشور مباشرة، ويستخدم التخزين المؤقت للعرض دون اتصال فقط.

const CACHE_NAME = "sultan-site-v2";
const OLD_CACHES = ["pwabuilder-page"];

self.addEventListener("install", (event) => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();

    await Promise.all(
      keys
        .filter((key) =>
          OLD_CACHES.includes(key) ||
          (key.startsWith("sultan-site-") && key !== CACHE_NAME)
        )
        .map((key) => caches.delete(key))
    );

    await self.clients.claim();
  })());
});

self.addEventListener("fetch", (event) => {
  if (
    event.request.method !== "GET" ||
    event.request.mode !== "navigate"
  ) return;

  event.respondWith((async () => {
    try {
      // تحميل أحدث نسخة من الموقع عند وجود الإنترنت
      const response = await fetch(event.request, {
        cache: "no-store"
      });

      if (response && response.ok) {
        const cache = await caches.open(CACHE_NAME);
        await cache.put(event.request, response.clone());
      }

      return response;

    } catch (error) {
      // استخدام النسخة المحفوظة فقط عند انقطاع الإنترنت
      const cache = await caches.open(CACHE_NAME);
      const cached = await cache.match(event.request);

      if (cached) return cached;

      return new Response(
        '<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>السلطان للعقارات</title><body style="font-family:Tahoma,Arial,sans-serif;padding:24px"><h2>لا يوجد اتصال بالإنترنت</h2><p>اتصل بالإنترنت ثم أعد فتح منصة السلطان للعقارات.</p></body></html>',
        {
          headers: {
            "Content-Type": "text/html; charset=utf-8"
          },
          status: 503
        }
      );
    }
  })());
});
