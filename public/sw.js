// Toad Kart service worker — Web Push only (no offline caching, so game updates are never held back).
// t98u: always show a system notification for Croak Signal tests and on Safari/WebKit (iOS revokes push for silent pushes);
//       re-register rotated subscriptions (pushsubscriptionchange); icons use the current v4 art.
const FN = 'https://ddhhepbculvyunejnhtw.supabase.co/functions/v1/tk-notify';
const WEBKIT = /AppleWebKit/.test(self.navigator.userAgent) && !/Chrome|Chromium|CriOS|Edg|Android/.test(self.navigator.userAgent);
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

self.addEventListener('push', (event) => {
  let d = {};
  try { d = event.data ? event.data.json() : {}; } catch { d = { body: event.data ? event.data.text() : '' }; }
  const title = String(d.title || 'Toad Kart').slice(0, 64);
  const url = String(d.open || d.url || 'https://toadkart.fun/');
  event.waitUntil((async () => {
    const wins = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    const seen = wins.find((w) => w.visibilityState === 'visible' && w.focused);
    if (seen) seen.postMessage({ tkPush: true, ...d }); // in-game toast too
    // Already playing in a focused tab → in-game toast only (Chrome/Firefox allow that). Tests + Safari always get the system alert.
    if (seen && !d.test && !WEBKIT) return;
    await self.registration.showNotification(title, {
      body: String(d.body || '').slice(0, 160),
      icon: d.icon || '/icon-v4-192.png',
      badge: d.badge || '/notif/badge-96.png',
      image: d.image || undefined,          // big picture: Android / ChromeOS / Windows Chrome; iOS & macOS ignore it
      tag: d.tag || 'tk-room', renotify: true,
      data: { url },
      actions: d.code ? [{ action: 'join', title: 'Hop in' }] : [],
    });
  })());
});

self.addEventListener('pushsubscriptionchange', (event) => {
  event.waitUntil((async () => {
    try {
      const old = event.oldSubscription;
      const key = old && old.options && old.options.applicationServerKey;
      const sub = event.newSubscription || (key ? await self.registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key }) : null);
      if (!old || !sub) return;
      await fetch(FN, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ action: 'resub', old: old.endpoint, sub: sub.toJSON() }) });
    } catch (_) { /* the page re-syncs on next open */ }
  })());
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const url = (event.notification.data && event.notification.data.url) || 'https://toadkart.fun/';
  event.waitUntil((async () => {
    const wins = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const w of wins) {
      if (new URL(w.url).origin === self.location.origin) { try { await w.focus(); w.postMessage({ tkOpen: url }); return; } catch {} }
    }
    await self.clients.openWindow(url);
  })());
});
