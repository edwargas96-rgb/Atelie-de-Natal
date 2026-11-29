// Service worker mínimo: permite instalar o app na tela inicial. Sempre busca a versão nova na rede.
self.addEventListener("install", function () { self.skipWaiting(); });
self.addEventListener("activate", function (e) { e.waitUntil(self.clients.claim()); });
self.addEventListener("fetch", function () {});
