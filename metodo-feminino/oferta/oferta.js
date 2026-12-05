/* TSL /oferta — checkout com cupom + UTMs, Pixel e funil próprio (Supabase).
   Eventos no funil (tabela funil_eventos, separados do quiz pelo prefixo "Tsl"):
   TslAbriu · TslDobra (etapa = dobra 1..6) · TslVideo · TslCheckout (etapa = dobra do botão, valor = XP) · TslSaiu (valor = % máx. da página rolada)
   TslCarta (etapa 2, valor = cartas viradas) · TslMito (etapa 3, valor = acertos) · TslTela (etapa 1, valor = tela do app 1..3) · TslPresente (etapa 6, valor = XP ao abrir) — uma vez cada */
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
      registra("TslCheckout", sec ? +sec.getAttribute("data-dobra") : 0, typeof xp === "number" ? xp : null);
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
          if (n === 4) desbloqueia();
          if (n > 1 && n < 6) ganha(10, "Você avançou");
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

  /* ---------- Pontos (XP) da página ---------- */
  var xp = 0, xpN = document.getElementById("xp-n"), xpBox = document.getElementById("xp"), xpFim = document.getElementById("xp-fim");
  var toastEl = document.getElementById("toast"), toastT;
  function toast(t) { toastEl.textContent = t; toastEl.hidden = false; clearTimeout(toastT); toastT = setTimeout(function () { toastEl.hidden = true; }, 1600); }
  function ganha(n, msg) {
    xp += n; xpN.textContent = xp; if (xpFim) xpFim.textContent = xp;
    xpBox.classList.remove("pula"); void xpBox.offsetWidth; xpBox.classList.add("pula"); setTimeout(function () { xpBox.classList.remove("pula"); }, 220);
    toast("+" + n + " XP · " + msg);
  }
  var uma = {};
  function primeira(ev, etapa, valor) { if (uma[ev]) return; uma[ev] = 1; registra(ev, etapa, valor); }

  /* ---------- Celular do topo: 3 telas ---------- */
  var telas = document.getElementById("telas"), abasCel = document.getElementById("abas-cel"), demo = document.getElementById("app-demo");
  var atual = 0, mexeu = false, giro;
  function marca(i) { atual = i; [].forEach.call(abasCel.children, function (b, k) { b.classList.toggle("on", k === i); }); if (i === 0 && demo) { demo.currentTime = 0; tocaDemo(); } }
  function vai(i) { telas.scrollTo({ left: i * telas.clientWidth, behavior: "smooth" }); marca(i); }
  function tocaDemo() { if (!demo) return; demo.muted = true; var pr = demo.play(); if (pr && pr.catch) pr.catch(function () {}); }
  tocaDemo(); addEventListener("touchstart", tocaDemo, { once: true, passive: true });
  if (demo) demo.addEventListener("ended", function () { if (!mexeu) vai(1); else { demo.currentTime = 0; tocaDemo(); } });
  function proxima() { if (mexeu) return; if (atual === 1) vai(2); else if (atual === 2) vai(0); }
  giro = setInterval(proxima, 4500);
  function alinha() { telas.scrollLeft = atual * telas.clientWidth; }
  alinha(); addEventListener("load", alinha); addEventListener("resize", alinha);
  abasCel.addEventListener("click", function (e) { var b = e.target.closest("button"); if (!b) return; mexeu = true; var i = +b.dataset.i; vai(i); primeira("TslTela", 1, i + 1); });
  var rolaT; telas.addEventListener("scroll", function () { clearTimeout(rolaT); rolaT = setTimeout(function () { var i = Math.round(telas.scrollLeft / telas.clientWidth); if (i !== atual) { marca(i); } }, 120); }, { passive: true });
  telas.addEventListener("touchstart", function () { mexeu = true; }, { passive: true });

  /* ---------- Cartas que viram ---------- */
  var viradas = 0, cartasN = document.getElementById("cartas-n");
  [].forEach.call(document.querySelectorAll(".carta"), function (c) {
    c.addEventListener("click", function () {
      c.classList.toggle("virada");
      if (!c._ok) { c._ok = 1; viradas++; cartasN.textContent = viradas; ganha(10, viradas === 4 ? "Você descobriu todas!" : "Descoberta"); if (viradas === 4) registra("TslCarta", 2, 4); else primeira("TslCarta1", 2, 1); }
    });
  });

  /* ---------- Trilha das fases ---------- */
  var FASES = ["10 minutos, sem peso nenhum. O músculo volta a responder.", "15 minutos. A garrafinha d'água entra como peso.", "20 minutos de combinações para dar contorno."];
  var trilha = document.getElementById("trilha"), faseTxt = document.getElementById("fase-txt"), fasesVistas = {};
  trilha.addEventListener("click", function (e) {
    var b = e.target.closest(".no"); if (!b) return; var f = +b.dataset.f;
    [].forEach.call(trilha.children, function (x) { x.classList.toggle("on", x === b); });
    faseTxt.textContent = FASES[f];
    if (!fasesVistas[f] && f > 0) { fasesVistas[f] = 1; ganha(5, "Fase " + (f + 1)); }
  });

  /* ---------- Mito ou verdade ---------- */
  var acertos = 0, respondidos = 0;
  [].forEach.call(document.querySelectorAll(".mito"), function (m) {
    m.addEventListener("click", function (e) {
      var b = e.target.closest("[data-r]"); if (!b || m.classList.contains("feito")) return;
      var certo = m.dataset.certo; m.classList.add("feito"); respondidos++;
      [].forEach.call(m.querySelectorAll("[data-r]"), function (x) { if (x.dataset.r === certo) x.classList.add("certo"); else if (x === b) x.classList.add("errado"); });
      if (b.dataset.r === certo) { acertos++; ganha(15, "Acertou!"); } else ganha(5, "Agora você sabe");
      if (respondidos === 3) registra("TslMito", 3, acertos);
    });
  });

  /* ---------- Presente: abre e ganha o cupom (97 → 37) ---------- */
  var caixinha = document.getElementById("caixinha"), cupom = document.getElementById("cupom");
  var precoN = document.getElementById("preco-n"), precoDe = document.getElementById("preco-de"), abriu = false;
  function confete(x, y) {
    var it = ["🎉", "✨", "💖", "🎁", "⭐"];
    for (var k = 0; k < 18; k++) {
      var c = document.createElement("span"); c.className = "confete"; c.textContent = it[k % it.length];
      c.style.left = x + "px"; c.style.top = y + "px";
      c.style.setProperty("--dx", (Math.random() * 300 - 150) + "px"); c.style.setProperty("--dy", (Math.random() * -260 - 40) + "px");
      document.body.appendChild(c); setTimeout(function (el) { return function () { el.remove(); }; }(c), 1500);
    }
  }
  function baixaPreco() {
    var v = 97; precoDe.innerHTML = "De <s>R$ 97</s> por";
    var t = setInterval(function () { v -= 4; if (v <= 37) { v = 37; clearInterval(t); precoN.parentNode.classList.add("caiu"); } precoN.textContent = v; }, 35);
  }
  if (caixinha) caixinha.addEventListener("click", function () {
    if (abriu) return; abriu = true;
    caixinha.classList.add("treme");
    setTimeout(function () {
      caixinha.classList.remove("treme"); caixinha.classList.add("aberta");
      var r = caixinha.getBoundingClientRect(); confete(r.left + r.width / 2, r.top + r.height / 3);
      cupom.hidden = false; ganha(50, "Presente aberto!");
      registra("TslPresente", 6, xp); pixel("TslPresente");
      setTimeout(function () { document.getElementById("caixa-preco").scrollIntoView({ behavior: "smooth", block: "center" }); setTimeout(baixaPreco, 500); }, 1300);
    }, 500);
  });

  /* ---------- Bônus que desbloqueiam ---------- */
  var bonusFig = document.querySelectorAll("#bonus-trilho figure"), bonusN = document.getElementById("bonus-n"), abriuBonus = false;
  function desbloqueia() {
    if (abriuBonus) return; abriuBonus = true;
    [].forEach.call(bonusFig, function (f, k) { setTimeout(function () { f.classList.remove("trancado"); bonusN.textContent = k + 1; if (k === 3) ganha(20, "4 bônus desbloqueados"); }, 500 + k * 600); });
  }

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
      if (!v._xp) { v._xp = 1; ganha(20, "Aula 1"); }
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
    var jb = document.getElementById("jornada"); if (jb) jb.style.width = Math.min(100, Math.max(0, p)) + "%";
  }
  addEventListener("scroll", mede, { passive: true });
  function sair() { if (saiu) return; saiu = true; mede(); registra("TslSaiu", null, maxPct); }
  addEventListener("pagehide", sair);
  document.addEventListener("visibilitychange", function () { if (document.visibilityState === "hidden") sair(); });
})();
