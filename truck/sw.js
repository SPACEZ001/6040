// เก็บแอปไว้ในเครื่อง ให้เปิดได้ตอนไม่มีเน็ต
const PRE = "nubrotdin-", CACHE = PRE + "v3";
const FILES = ["./", "manifest.webmanifest", "icon-180.png", "icon-192.png", "icon-512.png",
  "fonts/plex-thai-500.woff2", "fonts/plex-thai-700.woff2", "fonts/plex-latin-500.woff2", "fonts/plex-latin-700.woff2", "fonts/num-700.woff2", "voice.mp3"];
self.addEventListener("install", e => e.waitUntil(
  caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: "reload" })))).then(() => self.skipWaiting())));
// ลบเฉพาะแคชเก่าของแอปนี้ (เว็บอื่นในโดเมนเดียวกันใช้พื้นที่แคชร่วมกัน)
self.addEventListener("activate", e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith(PRE) && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
// เปิดจากเครื่องก่อนเสมอ แล้วอัปเดตของใหม่เบื้องหลังเมื่อมีเน็ต
self.addEventListener("fetch", e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== "GET" || !u.href.startsWith(self.registration.scope)) return;
  const key = r.mode === "navigate" ? new Request(self.registration.scope) : r;
  const open = caches.open(CACHE);
  const net = fetch(r.mode === "navigate" ? self.registration.scope : r, { cache: "no-cache" })
    .then(async x => { if (x.ok) await (await open).put(key, x.clone()); return x; });
  e.waitUntil(net.catch(() => {}));
  e.respondWith(open.then(c => c.match(key, { ignoreSearch: true })).then(hit => hit || net));
});
