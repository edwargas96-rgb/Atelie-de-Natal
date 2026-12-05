(function () {
  var R = window.ROTEIRO, C = window.CONFIG;
  var app = document.getElementById("app");
  var barra = document.getElementById("barra"), fill = document.getElementById("barra-fill");
  var btnVoltar = document.getElementById("voltar");
  var fbBox = document.getElementById("feedback"), fbTxt = document.getElementById("feedback-texto");

  var estado = { i: 0, nome: "", resp: {}, hist: [] };
  var totalPerguntas = R.filter(function (s) { return /unica|multipla|nome|numero/.test(s.tipo); }).length;

  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function txt(s) {
    var n = esc(estado.nome || "");
    s = s || "";
    if (!n) s = s.replace(/,?\s*\{nome\}[,:]?\s*/g, function (m) { return m.trim().endsWith(":") ? ": " : " "; }).replace(/^\s+/, "");
    s = s.replace(/\{nome\}/g, n);
    return s.charAt(0).toUpperCase() + s.slice(1);
  }
  // Ganchos de rastreamento (Pixel do Meta, se estiver instalado)
  /* Funil próprio (Supabase): cada etapa, quanto da VSL foi assistido e onde a pessoa saiu.
     Sem respostas do quiz: só o número da etapa, segundos e UTM. */
  var FUNIL_URL = "https://wzsydnijxuxmcgcchjri.supabase.co/rest/v1/funil_eventos";
  var FUNIL_KEY = "sb_publishable_7S-9fRdEJxfV-X5CJEOEgw_m_fQIbmt";
  var sessao = (function () {
    try { var k = sessionStorage.getItem("mf_sessao"); if (!k) { k = Date.now().toString(36) + Math.random().toString(36).slice(2, 10); sessionStorage.setItem("mf_sessao", k); } return k; }
    catch (e) { return Date.now().toString(36) + Math.random().toString(36).slice(2, 10); }
  })();
  var qs = new URLSearchParams(location.search);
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
  function track(ev, dados) {
    registra(ev, typeof estado !== "undefined" ? estado.i : null);
    var padrao = /^(PageView|ViewContent|Lead|InitiateCheckout|Purchase|CompleteRegistration)$/.test(ev);
    try { if (window.fbq) window.fbq(padrao ? "track" : "trackCustom", ev, dados || {}); } catch (e) {}
  }

  // carrossel de antes e depois (turma piloto), rodando sozinho
  function carrosselAD(s) {
    if (!s.antesDepois) return "";
    var itens = s.antesDepois.map(function (x) {
      return '<figure class="ad-item"><img src="assets/resultados/' + x[0] + '.webp" alt="Antes e depois de ' + esc(x[1]) + '" width="480" height="640" decoding="async"><figcaption><b>' + esc(x[1]) + '</b><span>antes · depois</span></figcaption></figure>';
    }).join("");
    return '<div class="ad-car"><div class="ad-janela"><div class="ad-trilho">' + itens + itens + '</div></div><p class="ad-nota">Mulheres da turma piloto do Método Feminino</p></div>';
  }
  // roda sozinho; a pessoa pode arrastar para frente e para trás; ao soltar, volta a rodar
  function autoCarrossel(j) {
    var mexendo = false, volta = null, pos = j.scrollLeft, ult = performance.now();
    function segura() { mexendo = true; clearTimeout(volta); }
    function solta() { clearTimeout(volta); volta = setTimeout(function () { mexendo = false; pos = j.scrollLeft; }, 1200); }
    j.addEventListener("touchstart", segura, { passive: true });
    j.addEventListener("touchend", solta, { passive: true });
    j.addEventListener("pointerdown", segura);
    j.addEventListener("pointerup", solta);
    j.addEventListener("wheel", function () { segura(); solta(); }, { passive: true });
    (function q(t) {
      if (!j.isConnected) return;
      var dt = Math.min(64, t - ult); ult = t;
      var meio = j.scrollWidth / 2;
      if (!mexendo) { pos += dt * .035; j.scrollLeft = pos; }
      else pos = j.scrollLeft;
      if (j.scrollLeft >= meio) { pos -= meio; j.scrollLeft = pos; }
      else if (j.scrollLeft <= 0 && mexendo) { pos += meio; j.scrollLeft = pos; }
      requestAnimationFrame(q);
    })(ult);
  }
  function slotImagem(s) {
    if (s.antesDepois) return carrosselAD(s);
    if (s.foto) return '<div class="foto"><img decoding="async" src="' + s.foto + '" alt="' + esc(s.fotoAlt || "") + '" width="1448" height="1086" fetchpriority="high"></div>';
    if (!s.img) return "";
    return '<div class="img-slot">' + window.Ilustra(s.img) + '<span class="etiqueta">' + esc(s.imgDesc || "IMAGEM") + "</span></div>";
  }

  function progresso() {
    var feitas = 0;
    for (var k = 0; k < estado.i; k++) if (/unica|multipla|nome|numero/.test(R[k].tipo)) feitas++;
    var s = R[estado.i];
    var mostra = s.tipo !== "intro" && s.tipo !== "resultado" && s.tipo !== "carregando";
    barra.hidden = !mostra;
    btnVoltar.hidden = !mostra || estado.hist.length === 0;
    fill.style.width = Math.min(100, Math.round((feitas / totalPerguntas) * 100)) + "%";
  }

  function ir(prox, salvarHist) {
    if (salvarHist !== false) estado.hist.push(estado.i);
    estado.i = prox;
    render();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  function avancar() { ir(estado.i + 1); }

  function mostrarFeedback(texto, depois) {
    var feitas = 1;
    for (var k = 0; k < estado.i; k++) if (/unica|multipla|nome|numero/.test(R[k].tipo)) feitas++;
    texto = texto.replace("{pct}", Math.min(99, Math.round((feitas / totalPerguntas) * 100)));
    fbTxt.innerHTML = txt(texto);
    fbBox.hidden = false;
    setTimeout(function () { fbBox.hidden = true; depois(); }, 2100);
  }
  function talvezFeedback(s, valor) {
    var t = s.fb;
    if (t && typeof t === "object") t = t[valor];
    if (t && (s.fbSempre || Math.random() < C.chanceFeedback)) mostrarFeedback(t, avancar);
    else avancar();
  }

  btnVoltar.addEventListener("click", function () {
    if (!estado.hist.length) return;
    ir(estado.hist.pop(), false);
  });

  /* ---------- Telas ---------- */
  var telas = {
    intro: function (s) {
      return '<section class="tela capa"><h1>' + s.titulo + "</h1>" + slotImagem(s) +
        (s.bullets ? '<ul class="bullets">' + s.bullets.map(function (b) { return "<li>" + b + "</li>"; }).join("") + "</ul>" : "") +
        '<button class="btn" data-ac="ok">' + s.botao + '</button><p class="nota">' + s.nota + "</p></section>";
    },
    nome: function (s) {
      return '<section class="tela"><h2>' + s.titulo + '</h2><hr class="fio"><input class="campo" id="nome" autocomplete="given-name" maxlength="24" placeholder="' + s.placeholder + '" value="' + esc(estado.nome) + '">' +
        '<button class="btn" data-ac="nome" id="btn-nome"' + (estado.nome ? "" : " disabled") + ">" + s.botao + "</button></section>";
    },
    unica: function (s) {
      var atual = estado.resp[s.chave];
      return '<section class="tela"><h2>' + txt(s.titulo) + "</h2>" + (s.sub ? '<p class="sub">' + s.sub + "</p>" : "") + slotImagem(s) +
        '<div class="opcoes">' + s.opcoes.map(function (o) {
          return '<button class="opcao' + (atual === o.v ? " on" : "") + '" data-ac="unica" data-v="' + o.v + '">' + (o.e ? '<span class="emoji">' + o.e + "</span>" : "") + "<span>" + o.t + '</span><span class="marcador"></span></button>';
        }).join("") + "</div></section>";
    },
    multipla: function (s) {
      var sel = estado.resp[s.chave] || [];
      return '<section class="tela"><h2>' + txt(s.titulo) + "</h2>" + (s.sub ? '<p class="sub">' + s.sub + "</p>" : "") +
        '<div class="opcoes">' + s.opcoes.map(function (o) {
          return '<button class="opcao multi' + (sel.indexOf(o.v) > -1 ? " on" : "") + '" data-ac="multi" data-v="' + o.v + '"><span>' + o.t + '</span><span class="marcador"></span></button>';
        }).join("") + '</div><button class="btn" data-ac="multi-ok"' + (sel.length ? "" : " disabled") + ">Continuar</button></section>";
    },
    info: function (s) {
      return '<section class="tela">' + (s.sobre ? '<p class="sobre">' + s.sobre + "</p>" : "") + "<h2>" + txt(s.titulo) + "</h2>" + slotImagem(s) +
        '<div class="info-card">' + (s.lista ? '<ul class="lista-x">' + s.lista.map(function (l) { return "<li>" + l + "</li>"; }).join("") + "</ul>" : "") +
        (s.texto ? "<p>" + txt(s.texto) + "</p>" : "") + '</div><button class="btn" data-ac="ok">' + s.botao + "</button></section>";
    },
    video: function (s) {
      return '<section class="tela"><p class="sobre">' + s.sobre + "</p><h2>" + txt(s.titulo) + "</h2>" + (s.sub ? '<p class="sub">' + s.sub + "</p>" : "") +
        (s.src ? '<div class="video real"><div class="video-tela"><video src="' + s.src + '" poster="' + (s.poster || "") + '" autoplay muted loop playsinline preload="auto" id="aula-video"></video>' + '<button class="vsl-som" id="aula-som" style="top:44px;bottom:auto" hidden>🔊 Toque para ouvir</button></div></div>' :
        '<div class="video" id="video"><div class="video-tela">' + window.Ilustra(s.anim) +
        '<span class="video-tag">Aula</span><span class="video-rotulo">' + esc(s.rotulo) + '</span><span class="video-barra"></span></div>' +
        '<button class="video-play" data-ac="play" aria-label="Assistir">▶</button></div>') +
        '<button class="btn" data-ac="ok">' + s.botao + "</button></section>";
    },
    app: function (s) {
      return '<section class="tela"><p class="sobre">' + s.sobre + "</p><h2>" + txt(s.titulo) + "</h2>" + (s.sub ? '<p class="sub">' + s.sub + "</p>" : "") +
        '<div class="celular"><iframe src="demo/index.html" title="Demonstração do app" loading="eager"></iframe><span class="cel-selo" id="cel-selo">👆 Toque para explorar</span></div>' +
        '<button class="btn" data-ac="ok">' + s.botao + "</button></section>";
    },
    depoimentos: function (s) {
      return '<section class="tela"><p class="sobre">' + s.sobre + "</p><h2>" + s.titulo + '</h2><div class="depos">' +
        s.itens.map(function (d) {
          var foto = d.foto ? '<img src="' + d.foto + '" alt="' + esc(d.quem) + '" width="64" height="64" loading="lazy">' : window.Ilustra("busto");
          return '<div class="depo"><div class="depo-foto">' + foto + '</div><div><p class="quem"><b>' + d.quem + "</b>" + (d.data ? " · " + d.data : "") + "</p><p>“" + d.texto + "”</p></div></div>";
        }).join("") + '</div><button class="btn" data-ac="ok">' + s.botao + "</button></section>";
    },
    numero: function (s) {
      var v = estado.resp[s.chave] || "";
      return '<section class="tela"><h2>' + txt(s.titulo) + '</h2>' + (s.sub ? '<p class="sub">' + s.sub + "</p>" : '<hr class="fio">') +
        '<div class="campo-num"><input class="campo" id="num" type="number" inputmode="numeric" min="' + s.min + '" max="' + s.max + '" placeholder="' + s.placeholder + '" value="' + v + '"><span>' + s.unidade + "</span></div>" +
        '<button class="btn" data-ac="num-ok" id="btn-num"' + (valido(s, v) ? "" : " disabled") + ">Continuar</button></section>";
    },
    carregando: function (s) {
      var p = s.pausa;
      return '<section class="tela carregando-vsl"><h2 id="vsl-titulo">' + txt(s.titulo) + "</h2>" +
        '<div class="vsl" id="vsl"><video id="vsl-video" src="' + s.video + '" poster="' + s.poster + '" playsinline preload="auto"></video>' +
        '<button class="vsl-som" id="vsl-som" hidden>🔊 Toque para ativar o som</button>' +
        '<div class="vsl-pausa" id="vsl-pausa" hidden><div class="pausa-card">' +
          '<button class="pausa-x" data-ac="vsl-continuar" aria-label="Fechar">✕</button>' +
          '<div class="pausa-icone"><svg viewBox="0 0 40 40" width="40" height="40" fill="none" stroke="#f3dca8" stroke-width="2.2" stroke-linecap="round"><path d="M11 6h18M11 34h18M13 6c0 9 14 10 14 14S13 25 13 34M27 6c0 9-14 10-14 14s14 5 14 14"/><path d="M15 31c2-3 8-3 10 0z" fill="#e8c98d" stroke="none"/></svg></div>' +
          '<p class="pausa-marca">Método Feminino</p><hr class="fio">' +
          '<p class="pausa-titulo">' + p.titulo + '</p><p class="pausa-texto">' + p.texto + "</p>" +
          '<button class="btn btn-vinho" data-ac="vsl-continuar">' + p.botao + "</button>" +
        "</div></div></div>" +
        '<div class="diag-barra"><span id="vsl-fill"></span></div>' +
        '<p class="diag-etapa"><span id="vsl-pct">0%</span> · <span id="vsl-etapa">' + s.etapas[0] + "</span></p>" +
        '<button class="btn btn-ouro vsl-cta" id="vsl-cta" data-ac="ok" hidden>' + s.botao + "</button></section>";
    },
    resultado: function () { return resultado(); }
  };

  /* ---------- Resultado personalizado ---------- */
  var nomesPeca = { vestido: "o vestido de alça", regata: "a regata", biquini: "o biquíni", blusa: "a blusa de manga curta" };
  var datas = { reveillon: ["Réveillon", 12, 31], carnaval: ["Carnaval", 2, 6] };

  function valido(s, v) { v = +v; return v >= s.min && v <= s.max; }

  function imcInfo(r) {
    var a = +r.altura / 100, p = +r.peso;
    if (!a || !p) return null;
    var v = p / (a * a);
    var faixa = v < 18.5 ? ["Abaixo do ideal", "#c9a24b"] : v < 25 ? ["Faixa saudável", "#6f9a62"] : v < 30 ? ["Acima do ideal", "#d08a3c"] : ["Bem acima do ideal", "#c45a5a"];
    var dica = v < 25
      ? "No seu caso, a flacidez vem mais do <strong>músculo dormindo</strong> do que de gordura. O treino tem efeito direto no contorno do braço."
      : "No seu caso, a flacidez é uma soma de <strong>músculo dormindo + gordura</strong>. Por isso o treino rende mais junto com uma alimentação leve.";
    var combina = v < 25
      ? { ic: "🧘‍♀️", t: "Desafio Costas e Postura", d: "Com o seu perfil, ombros alinhados e costas firmes deixam o braço ainda mais bonito na foto. Ele aparece como <strong>“Complete seu plano”</strong> na próxima etapa." }
      : { ic: "🥗", t: "Receitas Método Feminino", d: "Para o seu perfil, o plano fica completo com receitas simples que ajudam num déficit calórico leve, sem dieta maluca. Elas aparecem como <strong>“Complete seu plano”</strong> na próxima etapa." };
    return { v: v, txt: v.toFixed(1).replace(".", ","), faixa: faixa, dica: dica, combina: combina, pos: Math.max(2, Math.min(98, (v - 15) / 25 * 100)) };
  }
  var ROTINA = { sedentaria: "Sedentária", leve: "Leve", moderada: "Moderada", ativa: "Ativa" };
  var SONO = { pouco: "Menos de 6h", medio: "6 a 7h", bom: "8h ou mais" };

  function fmt(d) { return ("0" + d.getDate()).slice(-2) + "/" + ("0" + (d.getMonth() + 1)).slice(-2); }

  function resultado() {
    var r = estado.resp;
    var pontos = ({ "-35": 0, "35": 1, "45": 2, "55": 3 }[r.idade] || 1) + Math.min(3, (r.tentou || []).filter(function (v) { return v !== "nada"; }).length) + (r.incomodo === "tudo" ? 1 : 0) +
      ({ sedentaria: 2, leve: 1, moderada: 0, ativa: -1 }[r.rotina] || 0) + (r.sono === "pouco" ? 1 : 0);
    var nivel = pontos <= 2 ? ["leve", 38] : pontos <= 5 ? ["moderado", 64] : ["profundo", 86];
    var imc = imcInfo(r);
    var leve = r.ombro && r.ombro !== "nao";

    var plano = [
      "Começar pela Fase 1 (Acordar): 10 minutos por dia" + (leve ? ", na <strong>versão leve</strong> para proteger seu ombro" : ", sem peso") + ".",
      r.rotina === "sedentaria" || r.rotina === "leve" ? "Como sua rotina é mais parada, a Fase 1 começa com <strong>menos repetições e mais descanso</strong>, e sobe aos poucos." : "Como você já se movimenta, a Fase 1 pode ter <strong>ritmo um pouco mais forte</strong> desde o início.",
      "Entrar com a garrafinha d'água só na Fase 2, quando o músculo já estiver acordado.",
      r.bombada === "nao" ? "Combinações da Fase 3 para desenhar o contorno do braço." : "Movimentos de resistência leve: firmam <strong>sem deixar bombada</strong>.",
      "Seu objetivo: usar " + (nomesPeca[r.peca] || "a roupa que você quiser") + " sem pensar no braço."
    ];

    var hoje = new Date(); hoje.setHours(0, 0, 0, 0);
    var fim = new Date(hoje); fim.setDate(fim.getDate() + 20);
    var dataTxt = "Se começar hoje, seu <strong>Dia 21 cai em " + fmt(fim) + "</strong>.";
    var alvo = datas[r.data];
    if (alvo) {
      var ev = new Date(hoje.getFullYear(), alvo[1] - 1, alvo[2]);
      if (ev < hoje) ev.setFullYear(ev.getFullYear() + 1);
      var folga = Math.round((ev - fim) / 864e5);
      dataTxt += folga >= 0 ? " Isso é <strong>" + folga + " dias antes do " + alvo[0] + "</strong>." : " Comece agora para chegar o mais firme possível no " + alvo[0] + ".";
    }

    var nome = esc(estado.nome);
    var INC = { tchau: "ele balança quando você acena", pele: "a pele parece mole, sobrando", contorno: "falta contorno no seu braço" };
    var ESC = { fotos: "em fotos", manga: "atrás de mangas compridas", praia: "na praia ou piscina", tchau: "na hora de dar tchau", festa: "em festas e casamentos" };
    var esc1 = (r.esconde || []).map(function (v) { return ESC[v]; }).filter(Boolean);
    var escTxt = esc1.length > 1 ? esc1.slice(0, -1).join(", ") + " e " + esc1[esc1.length - 1] : esc1[0];
    var dor = (INC[r.incomodo] ? "Você contou que " + INC[r.incomodo] : r.incomodo === "tudo" ? "Você contou que o braço balança, a pele sobra e falta contorno" : "") ;
    if (escTxt) dor += (dor ? ", e que já escondeu o braço " : "Você contou que já escondeu o braço ") + escTxt;
    if (dor) dor += ". O plano abaixo foi montado para resolver exatamente isso.";
    return '<section class="tela"><p class="sobre">Seu resultado</p><h2>' + nome + ", o seu tríceps está <em>adormecido</em></h2>" +
      '<p class="sub">Não é só gordura e não é falta de esforço. É um músculo que ninguém te ensinou a acordar.</p>' +
      (dor ? '<p class="sub dor-dela">' + dor + '</p>' : "") +
      '<div class="diag"><span class="rotulo">Nível de adormecimento</span><div class="nivel">' + nivel[0].charAt(0).toUpperCase() + nivel[0].slice(1) + '</div>' +
      '<div class="medidor"><span style="width:' + nivel[1] + '%"></span></div><div class="medidor-legenda"><span>Leve</span><span>Moderado</span><span>Profundo</span></div></div>' +
      (imc ? '<div class="ficha"><h3>Seu diagnóstico técnico</h3>' +
        '<div class="ficha-grade"><div><span>Altura</span><b>' + esc(r.altura) + ' cm</b></div><div><span>Peso</span><b>' + esc(r.peso) + ' kg</b></div>' +
        '<div><span>Rotina</span><b>' + (ROTINA[r.rotina] || "-") + '</b></div><div><span>Sono</span><b>' + (SONO[r.sono] || "-") + "</b></div></div>" +
        '<div class="imc"><div class="imc-topo"><span>Seu IMC</span><b>' + imc.txt + '</b><em style="color:' + imc.faixa[1] + '">' + imc.faixa[0] + "</em></div>" +
        '<div class="imc-escala"><i style="left:' + imc.pos + '%"></i></div><div class="imc-legenda"><span>18,5</span><span>25</span><span>30</span></div></div>' +
        '<p class="ficha-dica">' + imc.dica + '</p>' +
        '<div class="combina"><span class="combina-ic">' + imc.combina.ic + '</span><div><small>Seu plano combina com</small><b>' + imc.combina.t + '</b><p>' + imc.combina.d + '</p></div></div>' + '<p class="ficha-obs">O IMC é uma referência geral da OMS e não substitui avaliação médica.</p></div>' : "") +
      '<div class="bonus-car"><p class="sobre">Seus 4 bônus</p><div class="bc-janela"><div class="bc-trilho" id="bc-trilho">' +
        [["1-calendario", "Calendário dos 21 Dias"], ["2-bastidores", "Treino Rápido Antes da Foto"], ["3-playlist", "Playlist pra Treinar Animada"], ["4-pele-firme", "Checklist da Pele Firme"]].map(function (b) {
          var CAPA = { "2-bastidores": "/bonus/treino-rapido-antes-da-foto.png", "3-playlist": "/bonus/playlist-pra-treinar-animada.png" };
          return '<img src=' + (CAPA[b[0]] ? '"' + CAPA[b[0]] + '" onerror="this.onerror=null;this.src=\'assets/bonus/bonus-' + b[0] + '.webp\'"' : '"assets/bonus/bonus-' + b[0] + '.webp"') + ' alt="Bônus: ' + b[1] + '" width="720" height="900" decoding="async">';
        }).join("") + '</div></div></div>' +
      '<div class="plano"><h3>Seu plano de 21 dias</h3><ul>' + plano.map(function (p) { return "<li>" + p + "</li>"; }).join("") + "</ul></div>" +
      '<div class="data-alvo">' + dataTxt + "</div>" +
      '<div class="prova-social"><b>+400 mulheres</b><span>já estão fazendo as aulas do Método Feminino</span></div>' +
      '<div class="cupom"><span class="cupom-ic">🎁</span><p class="sobre">Um presente pra você</p>' +
        '<h3>Parabéns' + (estado.nome ? ', ' + esc(estado.nome) : '') + '!</h3>' +
        '<p>Você chegou até aqui porque decidiu cuidar de você, e isso já é o primeiro passo. Poucas mulheres param para olhar para si mesmas com esse carinho.</p>' +
        '<p>Por isso, liberamos um cupom especial só pra quem fez o diagnóstico completo:</p>' +
        '<div class="cupom-ticket"><small>SEU CUPOM</small><b>' + C.cupom + '</b><span>de R$ 97 por R$ 37</span></div>' +
        '<p class="cupom-ok">✓ Já aplicado automaticamente no seu checkout</p></div>' +
      '<div class="oferta"><p class="sobre">Método Feminino · 21 dias</p><h3>O método de bastidor, adaptado para você</h3><ul>' +
      "<li>21 aulas guiadas, de 10 a 20 min por dia (+100 exercícios no total)</li><li>Vídeo-aula animada de cada exercício</li><li>Versão leve de todos os movimentos</li>" +
      "<li>Bônus: Calendário dos 21 dias</li><li>Bônus: Treino Rápido Antes da Foto (5 minutos pra braços mais firmes na hora da foto)</li><li>Bônus: Playlist pra Treinar Animada (Músicas no ritmo certo pra cada fase do desafio)</li><li>Bônus: Checklist da Pele Firme</li></ul>" +
      '<p class="preco-de">De ' + C.precoDe + '</p><p class="preco"><small>R$</small> ' + C.preco + '</p><p class="nota">com o cupom ' + C.cupom + ' · pagamento único e 100% seguro · acesso imediato e vitalício</p><p class="vagas-aviso">⏳ Vagas limitadas nesta turma</p>' +
      '<a class="btn btn-ouro" id="cta" href="' + linkCheckout() + '">Quero minha vaga com desconto</a>' +
      '<div class="garantia"><span class="selo">7<small>dias</small></span><div><b>Garantia de 7 dias</b><p>Faça as primeiras aulas. Se não gostar, pede o reembolso e devolvemos 100% do valor.</p></div></div></div>' +
      "</section>";
  }

  /* ---------- Render ---------- */
  // checkout com o cupom já aplicado + UTMs do anúncio
  function linkCheckout() {
    var u = C.checkout, ps = [];
    if (C.cupom) ps.push("coupon=" + encodeURIComponent(C.cupom));
    if (location.search) ps.push(location.search.slice(1));
    return ps.length ? u + (u.indexOf("?") > -1 ? "&" : "?") + ps.join("&") : u;
  }
  function render() {
    var s = R[estado.i];
    app.innerHTML = telas[s.tipo](s);
    // adianta a imagem da próxima tela para a troca ser instantânea
    var prox = R[estado.i + 1];
    if (prox && prox.foto && !prox._pre) { var im = new Image(); im.decoding = "async"; im.src = prox.foto; prox._pre = 1; }
    if (s.tipo === "unica" && s.chave === "data" && !window.__vslPre) { window.__vslPre = 1; var lk = document.createElement("link"); lk.rel = "prefetch"; lk.href = "assets/vsl.mp4"; document.head.appendChild(lk); }
    progresso();
    track("QuizEtapa", { etapa: estado.i, tipo: s.tipo });

    if (s.tipo === "nome") {
      var inp = document.getElementById("nome"), b = document.getElementById("btn-nome");
      // nome: só letras (sem números) e pelo menos 2 letras no primeiro nome
      var nomeOk = function () { var v = inp.value.trim(); return /^[A-Za-zÀ-ÖØ-öø-ÿ' -]+$/.test(v) && v.split(" ")[0].replace(/[^A-Za-zÀ-ÖØ-öø-ÿ]/g, "").length >= 2; };
      inp.addEventListener("input", function () {
        var limpo = inp.value.replace(/[^A-Za-zÀ-ÖØ-öø-ÿ' -]/g, "");
        if (limpo !== inp.value) inp.value = limpo;
        b.disabled = !nomeOk();
      });
      inp.addEventListener("keydown", function (e) { if (e.key === "Enter" && nomeOk()) b.click(); });
      b.disabled = !nomeOk();
      setTimeout(function () { inp.focus(); }, 300);
    }
    if (s.tipo === "numero") {
      var n = document.getElementById("num"), bn = document.getElementById("btn-num");
      n.addEventListener("input", function () { bn.disabled = !valido(s, n.value); });
      n.addEventListener("keydown", function (e) { if (e.key === "Enter" && !bn.disabled) bn.click(); });
      setTimeout(function () { n.focus(); }, 300);
    }
    var adj = document.querySelector(".ad-janela"); if (adj) autoCarrossel(adj);
    if (s.tipo === "carregando") {
      // terminou de responder o quiz
      if (!window.__lead) { window.__lead = 1; track("Lead", { content_name: "Quiz completo" }); }
      carregar(s);
    }
    if (s.tipo === "video" && s.src) {
      // aula com narração: tenta tocar com som (veio de um toque); se o navegador barrar, toca mudo e mostra o botão
      var av = document.getElementById("aula-video"), as = document.getElementById("aula-som");
      var comSom = function () { av.muted = false; av.loop = false; av.currentTime = 0; as.hidden = true; return av.play(); };
      var p = comSom();
      if (p && p.catch) p.catch(function () { av.muted = true; av.loop = true; av.play().catch(function () {}); as.hidden = false; });
      as.addEventListener("click", function () { comSom(); track("AulaSom"); });
      av.addEventListener("click", function () { if (av.muted) comSom(); });
    }
    if (s.tipo === "app" && !window.__demoOuve) {
      window.__demoOuve = 1;
      window.addEventListener("message", function (e) { if (e.data === "demo-app-toque") { track("DemoApp"); var sl = document.getElementById("cel-selo"); if (sl) sl.hidden = true; } });
    }
    if (s.tipo === "resultado") {
      // capas dos bônus girando sem parar; pausa enquanto a pessoa encosta o dedo
      var tr = document.getElementById("bc-trilho");
      tr.innerHTML += tr.innerHTML;
      tr.addEventListener("touchstart", function () { tr.classList.add("pausa"); }, { passive: true });
      tr.addEventListener("touchend", function () { tr.classList.remove("pausa"); });
      // sem respostas nos parâmetros: peso/altura/idade não vão pro Meta
      track("ViewContent", { content_name: "Resultado do quiz" });
      track("QuizResultado");
      var cta = document.getElementById("cta");
      cta.addEventListener("click", function () { track("InitiateCheckout", { value: 37, currency: "BRL" }); });
      // repassa UTMs da página para o checkout
      cta.href = linkCheckout();
    }
  }

  /* Carregamento com a micro VSL: o diagnóstico acompanha o tempo do vídeo
     e só termina no segundo "ctaEm", quando aparece o botão. Pausou → pop-up. */
  var vslAtual = null;
  function carregar(s) {
    var v = document.getElementById("vsl-video"), som = document.getElementById("vsl-som");
    var pausa = document.getElementById("vsl-pausa"), cta = document.getElementById("vsl-cta");
    var fill = document.getElementById("vsl-fill"), pct = document.getElementById("vsl-pct"), etapa = document.getElementById("vsl-etapa");
    var titulo = document.getElementById("vsl-titulo");
    var pronto = false, falhou = false, t0 = Date.now();
    vslAtual = v;

    function tempo() { return falhou ? (Date.now() - t0) / 1000 : v.currentTime; }
    (function tick() {
      if (!document.body.contains(v)) return;
      var k = Math.min(1, tempo() / s.ctaEm);
      var e = 1 - Math.pow(1 - k, 1.6);
      fill.style.width = (e * 100) + "%";
      pct.textContent = Math.round(e * 100) + "%";
      etapa.textContent = s.etapas[Math.min(s.etapas.length - 1, Math.floor(k * s.etapas.length))];
      if (k >= 1 && !pronto) {
        pronto = true;
        etapa.textContent = "Diagnóstico concluído ✓";
        titulo.innerHTML = txt("{nome}, seu diagnóstico está pronto!");
        cta.hidden = false;
        track("QuizDiagnosticoPronto");
        setTimeout(function () { cta.scrollIntoView({ behavior: "smooth", block: "center" }); }, 200);
      }
      requestAnimationFrame(tick);
    })();

    // quanto da VSL a pessoa viu: marcos de 3 s, 10 s, 20 s, 30 s, ctaEm e fim
    var marcos = [3, 10, 20, 30, s.ctaEm], feitos = {}, maxVisto = 0, tocou = false;
    window.__vslVisto = function () { return Math.round(maxVisto); };
    v.addEventListener("playing", function () { if (!tocou) { tocou = true; registra("VslTocou", estado.i, v.muted ? 0 : 1); } });
    v.addEventListener("timeupdate", function () {
      if (v.currentTime > maxVisto) maxVisto = v.currentTime;
      marcos.forEach(function (m) { if (!feitos[m] && v.currentTime >= m) { feitos[m] = 1; registra("VslAssistiu", estado.i, m); } });
    });
    v.addEventListener("ended", function () { registra("VslFim", estado.i, Math.round(v.duration || 0)); });
    v.addEventListener("volumechange", function () { if (!v.muted && !feitos.som) { feitos.som = 1; registra("VslSom", estado.i, Math.round(v.currentTime)); } });
    v.addEventListener("pause", function () { if (!v.ended && document.body.contains(v)) registra("VslPausou", estado.i, Math.round(v.currentTime)); });
    v.addEventListener("pause", function () { if (!v.ended && document.body.contains(v)) pausa.hidden = false; });
    v.addEventListener("play", function () { pausa.hidden = true; });
    v.addEventListener("error", function () { falhou = true; });
    v.addEventListener("click", function () {
      if (v.muted) { v.muted = false; som.hidden = true; v.play(); } else v.pause();
    });

    // tenta tocar com som; se o navegador bloquear, toca mudo e mostra o botão de som
    v.muted = false;
    var tentativa = v.play();
    if (tentativa && tentativa.catch) tentativa.catch(function () {
      v.muted = true; som.hidden = false;
      v.play().catch(function () { som.hidden = false; });
    });
    som.addEventListener("click", function () { v.muted = false; som.hidden = true; v.play(); });
  }

  app.addEventListener("click", function (ev) {
    var el = ev.target.closest("[data-ac]");
    if (!el) return;
    var s = R[estado.i], ac = el.dataset.ac;
    if (ac === "ok") avancar();
    else if (ac === "nome") { estado.nome = document.getElementById("nome").value.trim().split(" ")[0]; avancar(); }
    else if (ac === "unica") {
      estado.resp[s.chave] = el.dataset.v;
      app.querySelectorAll(".opcao").forEach(function (o) { o.classList.toggle("on", o === el); });
      setTimeout(function () { talvezFeedback(s, el.dataset.v); }, 280);
    }
    else if (ac === "multi") {
      var sel = estado.resp[s.chave] = estado.resp[s.chave] || [], v = el.dataset.v, k = sel.indexOf(v);
      if (k > -1) sel.splice(k, 1); else sel.push(v);
      el.classList.toggle("on");
      app.querySelector('[data-ac="multi-ok"]').disabled = !sel.length;
    }
    else if (ac === "multi-ok") talvezFeedback(s);
    else if (ac === "play") document.getElementById("video").classList.add("tocando");
    else if (ac === "num-ok") { estado.resp[s.chave] = String(Math.round(+document.getElementById("num").value)); talvezFeedback(s); }
    else if (ac === "vsl-continuar" && vslAtual) vslAtual.play();
  });

  // saiu da página (fechou, trocou de app): registra a última etapa e quanto da VSL viu
  var saiu = false;
  function saida() {
    if (saiu) return; saiu = true;
    registra("Saiu", estado.i, window.__vslVisto ? window.__vslVisto() : null);
  }
  document.addEventListener("visibilitychange", function () { if (document.visibilityState === "hidden") saida(); else saiu = false; });
  window.addEventListener("pagehide", saida);

  render();
})();
