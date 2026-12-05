/* TSL /oferta — checkout com cupom + UTMs, Pixel e funil próprio (Supabase).
   Eventos no funil (tabela funil_eventos, separados do quiz pelo prefixo "Tsl"):
   TslAbriu · TslDobra (etapa = dobra 1..6) · TslVideo · TslCheckout (etapa = dobra do botão) · TslSaiu (valor = % máx. da página rolada) */
(function () {
  var CHECKOUT = "https://pay.cakto.com.br/32wqok7_1387605";
  var CUPOM = "MEAMO";

  var FUNIL_URL = "https://wzsydnijxuxmcgcchjri.supabase.co/rest/v1/funil_eventos";
  var FUNIL_KEY = "sb_publishable_7S-9fRdEJxfV-X5CJEOEgw_m_fQIbmt";
  var qs = new URLSearchParams(location.search);
  var sessao = (function () {
    var novo = function () { return "tsl-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 8); };
    try { var k = sessionStorage.getItem("mf_sessao_tsl"); if (!k) { k = novo(); sessionStorage.setItem("mf_sessao_tsl", k); } return k; } catch (e) { return novo(); }
  })();
  var dispositivo = /Mobi|Android|iPhone/i.test(navigator.userAgent) ? "celular" : "computador";
  function registra(ev, etapa, valor) {
    if (/localhost|127\.0\.0\.1/.test(location.hostname) || qs.has("teste")) return;
    try {
      fetch(FUNIL_URL, {
        method: "POST", keepalive: true,
        headers: { "apikey": FUNIL_KEY, "Authorization": "Bearer " + FUNIL_KEY, "Content-Type": "application/json", "Prefer": "return=minimal" },
        body: JSON.stringify({ sessao: sessao, evento: ev, etapa: etapa == null ? null : etapa, valor: valor == null ? null : valor,
          utm_campaign: (qs.get("utm_campaign") || "").slice(0, 200) || null, utm_content: (qs.get("utm_content") || "").slice(0, 200) || null, dispositivo: dispositivo })
      }).catch(function () {});
    } catch (e) {}
  }
  function pixel(ev, dados) {
    var padrao = /^(PageView|ViewContent|Lead|InitiateCheckout|Purchase)$/.test(ev);
    try { if (window.fbq) window.fbq(padrao ? "track" : "trackCustom", ev, dados || {}); } catch (e) {}
  }

  // link do checkout: cupom aplicado + UTMs do anúncio (a UTMify também completa os links)
  function linkCheckout() {
    var ps = ["coupon=" + encodeURIComponent(CUPOM)];
    if (location.search) ps.push(location.search.slice(1));
    return CHECKOUT + "?" + ps.join("&");
  }
  var ctas = document.querySelectorAll("a.cta");
  for (var i = 0; i < ctas.length; i++) {
    ctas[i].href = linkCheckout();
    ctas[i].addEventListener("click", function (e) {
      var sec = e.currentTarget.closest("[data-dobra]");
      registra("TslCheckout", sec ? +sec.getAttribute("data-dobra") : 0);
      pixel("InitiateCheckout", { value: 37, currency: "BRL", content_name: "Metodo Feminino TSL", origem: e.currentTarget.getAttribute("data-cta") });
    });
  }

  registra("TslAbriu", 1);

  // dobras vistas (uma vez cada) + ViewContent quando chega na oferta
  var vistas = {};
  var dobras = document.querySelectorAll("[data-dobra]");
  var fixo = document.getElementById("fixo");
  var heroVisivel = true, ofertaVisivel = false;
  function atualizaFixo() { fixo.hidden = heroVisivel || ofertaVisivel; }
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (ents) {
      ents.forEach(function (en) {
        var n = +en.target.getAttribute("data-dobra");
        if (en.isIntersecting && !vistas[n]) {
          vistas[n] = 1;
          if (n > 1) registra("TslDobra", n);
          if (n === 6) pixel("ViewContent", { content_name: "Metodo Feminino TSL", value: 37, currency: "BRL" });
        }
      });
    }, { threshold: 0.25 });
    for (var j = 0; j < dobras.length; j++) io.observe(dobras[j]);

    // barra fixa: some no topo e na oferta final
    new IntersectionObserver(function (ents) { heroVisivel = ents[0].isIntersecting; atualizaFixo(); }, { threshold: 0 })
      .observe(document.querySelector(".hero .cta-bloco"));
    new IntersectionObserver(function (ents) { ofertaVisivel = ents[0].isIntersecting; atualizaFixo(); }, { threshold: 0.15 })
      .observe(document.getElementById("oferta"));
  }

  // app rodando no celular do topo: garante o play (alguns celulares seguram o autoplay)
  var demo = document.getElementById("app-demo");
  if (demo) { demo.muted = true; var tenta = function () { var pr = demo.play(); if (pr && pr.catch) pr.catch(function () {}); }; tenta(); addEventListener("touchstart", tenta, { once: true, passive: true }); addEventListener("scroll", tenta, { once: true, passive: true }); }

  // vídeo da aula 1: sem controles. Roda mudo quando aparece na tela; "Clique e assista" volta pro início com som.
  var v = document.getElementById("aula1"), som = document.getElementById("aula1-som"), barra = document.getElementById("aula1-barra");
  if (v && som) {
    var comSom = false;
    var toca = function () { var pr = v.play(); if (pr && pr.catch) pr.catch(function () {}); };
    v.muted = true; v.loop = true;
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (ents) {
        if (ents[0].isIntersecting) toca(); else if (!comSom) v.pause();
      }, { threshold: 0.5 }).observe(v);
    }
    som.addEventListener("click", function () {
      comSom = true; v.loop = false; v.muted = false; v.currentTime = 0; toca(); som.hidden = true;
      registra("TslVideo", 3); pixel("TslVideo");
    });
    v.addEventListener("ended", function () {
      // terminou com som: botão para assistir de novo
      som.querySelector("b").textContent = "Assistir de novo"; som.querySelector(".vsom-ic").textContent = "↻"; som.hidden = false;
    });
    v.addEventListener("timeupdate", function () { if (barra && v.duration) barra.style.width = (v.currentTime / v.duration * 100) + "%"; });
  }

  // quanto da página foi rolado, enviado ao sair
  var maxPct = 0, saiu = false;
  function mede() {
    var h = document.documentElement.scrollHeight - innerHeight;
    var p = h > 0 ? Math.round(scrollY / h * 100) : 100;
    if (p > maxPct) maxPct = Math.min(100, p);
  }
  addEventListener("scroll", mede, { passive: true });
  function sair() { if (saiu) return; saiu = true; mede(); registra("TslSaiu", null, maxPct); }
  addEventListener("pagehide", sair);
  document.addEventListener("visibilitychange", function () { if (document.visibilityState === "hidden") sair(); });
})();
