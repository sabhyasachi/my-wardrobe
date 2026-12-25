/* Offline use. Keeps a copy of the app, and serves photos out of this browser's own storage. */
const BUILD = 'df4196fa81cd', SHELL = ["app.css", "app.js", "config.js", "fonts/inter-latin-var.woff2", "garments.js", "icon-180.png", "icon-192.png", "icon-512.png", "index.html", "logic.js", "manifest.webmanifest", "native-web.js", "wardrobe.py", "web.css"];
const cache = 'wardrobe-' + BUILD, scope = new URL(self.registration.scope).pathname;
self.addEventListener('install', e => e.waitUntil(caches.open(cache).then(c => c.addAll(SHELL.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(l => Promise.all(l.filter(k => k.startsWith('wardrobe-') && k !== cache).map(k => caches.delete(k)))).then(() => self.clients.claim())));
let db; const open = () => db || (db = new Promise((ok, no) => { const r = indexedDB.open('wardrobe', 1); r.onupgradeneeded = () => { r.result.createObjectStore('kv'); r.result.createObjectStore('files'); }; r.onsuccess = () => { r.result.onclose = () => { db = null; }; ok(r.result); }; r.onerror = () => { db = null; no(r.error); }; }));
const file = async k => { const d = await open(); return new Promise((ok, no) => { const q = d.transaction('files').objectStore('files').get(k); q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error); }); };
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (u.origin !== location.origin || !u.pathname.startsWith(scope) || e.request.method !== 'GET') return;
  const p = u.pathname.slice(scope.length);
  if (/^(photos|thumbs)\/[\w-]+\.jpg$/.test(p)) return e.respondWith((async () => { const f = await file(p) || await file('photos/' + p.slice(7)); return f ? new Response(f.blob, { headers: { 'Content-Type': 'image/jpeg', 'Cache-Control': 'no-store' } }) : new Response('', { status: 404 }); })());
  e.respondWith(caches.open(cache).then(c => c.match(p === '' ? 'index.html' : p, { ignoreSearch: true })).then(r => r || fetch(e.request)));
});
