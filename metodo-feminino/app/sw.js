// Service worker do app: abre instantâneo na 2ª vez e funciona com internet fraca.
// Páginas e scripts: rede primeiro (sempre a versão nova), cache se cair a internet.
// Imagens e peças da boneca: cache primeiro (não mudam). Vídeos e Supabase: direto da rede.
var V = "mf-v1";
self.addEventListener("install", function () { self.skipWaiting(); });
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k !== V; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); }));
});
self.addEventListener("fetch", function (e) {
  var r = e.request, u = new URL(r.url);
  if (r.method !== "GET" || u.origin !== location.origin || /\.mp4$/.test(u.pathname)) return;
  if (/\.(webp|png|jpg|svg|woff2?)$/.test(u.pathname)) {
    e.respondWith(caches.match(r).then(function (hit) {
      return hit || fetch(r).then(function (res) { if (res.ok) { var cp = res.clone(); caches.open(V).then(function (c) { c.put(r, cp); }); } return res; });
    }));
    return;
  }
  e.respondWith(fetch(r).then(function (res) {
    if (res.ok) { var cp = res.clone(); caches.open(V).then(function (c) { c.put(r, cp); }); }
    return res;
  }).catch(function () { return caches.match(r).then(function (hit) { return hit || caches.match("index.html"); }); }));
});
