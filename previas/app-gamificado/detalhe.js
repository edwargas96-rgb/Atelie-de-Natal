/* Animações detalhadas (close, de perfil) para a pessoa entender o movimento.
   Detalhe.tem(id) diz se o exercício tem versão detalhada;
   Detalhe.criar(elemento, id) desenha e anima.

   Pulsinhos pra trás: braço em 3 segmentos (braço, antebraço, mão) com movimento
   secundário (o antebraço e a mão "atrasam" um pouco), tronco que compensa, respiração,
   piscar, rosto de esforço, rastro do movimento e músculo que contrai. */
(function () {
  var C = {
    pele: "#E8A066", peleSombra: "#C98049", peleFunda: "#B8703D", peleLuz: "#F4BE8C", unha: "#E9A3A0",
    cabelo: "#5A2E22", cabeloLuz: "#7A4532", top: "#E6939B", topSombra: "#CF7A84", topLuz: "#F2B2B8",
    legging: "#82323F", leggingLuz: "#943E4C", olho: "#3A2118", boca: "#C8505A",
    parede: "#DCEBD8", piso: "#EBE1D2", ouro: "#B08D57", vinho: "#6e2a35", destaque: "#E0405E", tinta: "#2a1d1f"
  };
  var OMBRO = [206, 162];

  /* ---------- Desenho do braço (origem no ombro, braço apontando para baixo) ---------- */
  function bracoSVG(cls) {
    return '<g class="' + cls + '">' +
      '<g class="seg-u">' +
        // braço: deltoide arredondado em cima, afina até o cotovelo; tríceps atrás (esquerda), bíceps à frente
        '<path class="u-forma" d="M-22,-6 C-26,22 -24,58 -19,86 C-17,100 -15,110 -14,116 L14,116 C15,104 17,86 19,62 C21,36 22,12 20,-6 C14,-22 -16,-22 -22,-6 Z" fill="url(#dPeleV)"/>' +
        '<path class="tri-forma" d="M-21,18 C-27,40 -26,70 -18,96 C-12,80 -11,46 -14,22 Z" fill="' + C.peleSombra + '" opacity=".55"/>' +
        '<path class="tri-brilho" d="M-21,18 C-27,40 -26,70 -18,96 C-12,80 -11,46 -14,22 Z" fill="url(#dBrilho)"/>' +
        '<path d="M16,14 C20,34 19,58 15,80" stroke="' + C.peleLuz + '" stroke-width="5" fill="none" stroke-linecap="round" opacity=".7"/>' +
        '<path d="M-20,-4 C-8,-14 10,-14 20,-4" stroke="' + C.peleSombra + '" stroke-width="3" fill="none" opacity=".45"/>' +
        '<g class="seg-f" transform="translate(0,112)">' +
          '<ellipse cx="0" cy="0" rx="15" ry="13" fill="' + C.pele + '"/>' +
          '<path d="M-15,-2 C-16,30 -14,64 -11,92 L11,92 C14,64 16,30 15,-2 Z" fill="url(#dPeleV)"/>' +
          '<path d="M10,6 Q4,10 10,16" stroke="' + C.peleFunda + '" stroke-width="2.5" fill="none" stroke-linecap="round" opacity=".6"/>' +
          '<path d="M-12,30 C-13,52 -11,70 -9,86" stroke="' + C.peleSombra + '" stroke-width="3" fill="none" opacity=".35" stroke-linecap="round"/>' +
          '<g class="seg-m" transform="translate(0,92)">' + mao() + "</g>" +
        "</g>" +
      "</g>" +
    "</g>";
  }
  // Mão relaxada, dedos para baixo, palma virada para trás (lado esquerdo); polegar à frente
  function mao() {
    var dedos = "";
    [[-9, 34, 6.2], [-3, 38, 6.4], [3, 37, 6.2], [9, 32, 5.6]].forEach(function (d, i) {
      dedos += '<path d="M' + (d[0] - d[2] / 2) + ',14 L' + (d[0] - d[2] / 2) + "," + d[1] + " A" + d[2] / 2 + "," + d[2] / 2 + " 0 0 0 " + (d[0] + d[2] / 2) + "," + d[1] + " L" + (d[0] + d[2] / 2) + ',14 Z" fill="' + C.pele + '"/>' +
        '<ellipse cx="' + (d[0] - 1.2) + '" cy="' + (d[1] - 1) + '" rx="1.8" ry="2.6" fill="' + C.unha + '" opacity=".9"/>';
    });
    return '<path d="M-13,-2 C-15,6 -14,16 -12,22 L12,22 C14,14 14,4 11,-2 Z" fill="url(#dPeleV)"/>' + dedos +
      '<path d="M-12,4 C-13,12 -12,18 -10,22" stroke="' + C.peleLuz + '" stroke-width="4" fill="none" stroke-linecap="round" opacity=".9"/>' +
      '<path d="M10,2 C20,6 22,16 18,24 C16,28 12,26 12,22 C13,16 12,10 8,8 Z" fill="' + C.peleSombra + '"/>' +
      '<path d="M-10,16 L10,16" stroke="' + C.peleSombra + '" stroke-width="1.5" opacity=".5"/>';
  }

  function pulsinho() {
    return '<svg class="detalhe" viewBox="0 0 400 400" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Pulsinhos pra trás, vista de lado: braço esticado, pulsando para trás">' +
      "<defs>" +
        '<linearGradient id="dPeleV" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="' + C.peleSombra + '"/><stop offset=".35" stop-color="' + C.pele + '"/><stop offset=".8" stop-color="' + C.peleLuz + '"/><stop offset="1" stop-color="' + C.pele + '"/></linearGradient>' +
        '<linearGradient id="dPele" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + C.peleLuz + '"/><stop offset=".55" stop-color="' + C.pele + '"/><stop offset="1" stop-color="' + C.peleSombra + '"/></linearGradient>' +
        '<linearGradient id="dTop" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + C.topLuz + '"/><stop offset=".6" stop-color="' + C.top + '"/><stop offset="1" stop-color="' + C.topSombra + '"/></linearGradient>' +
        '<linearGradient id="dLeg" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="' + C.legging + '"/><stop offset=".7" stop-color="' + C.leggingLuz + '"/><stop offset="1" stop-color="' + C.legging + '"/></linearGradient>' +
        '<radialGradient id="dBrilho" cx=".35" cy=".5" r=".7"><stop offset="0" stop-color="' + C.destaque + '" stop-opacity="1"/><stop offset=".6" stop-color="' + C.destaque + '" stop-opacity=".65"/><stop offset="1" stop-color="' + C.destaque + '" stop-opacity="0"/></radialGradient>' +
        '<radialGradient id="dLuz" cx=".7" cy=".2" r=".9"><stop offset="0" stop-color="#fff6e6" stop-opacity=".7"/><stop offset="1" stop-color="#fff6e6" stop-opacity="0"/></radialGradient>' +
        '<filter id="dSombra" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="-3" dy="4" stdDeviation="4" flood-color="#4a2c24" flood-opacity=".18"/></filter>' +
        '<marker id="dSeta" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="' + C.vinho + '"/></marker>' +
      "</defs>" +
      // cenário
      '<rect width="400" height="400" fill="' + C.parede + '"/><rect width="400" height="400" fill="url(#dLuz)"/>' +
      '<rect x="0" y="300" width="400" height="100" fill="' + C.piso + '"/><rect x="0" y="296" width="400" height="5" fill="#C9DBC4"/>' +
      '<g id="cena"><g transform="translate(22,-36) scale(.86)">' +
        '<rect x="300" y="40" width="70" height="88" rx="6" fill="#F7F1EA" stroke="' + C.ouro + '" stroke-width="4"/>' +
        '<path d="M318,104 Q335,70 352,104" fill="none" stroke="#E59AA6" stroke-width="5" stroke-linecap="round"/>' +
        // rastro do movimento (cópias atrasadas do braço)
        '<g id="rastro" opacity=".9">' +
          '<g class="r2" opacity=".10" transform="translate(206,162)">' + bracoSVG("rb2") + "</g>" +
          '<g class="r1" opacity=".18" transform="translate(206,162)">' + bracoSVG("rb1") + "</g>" +
        "</g>" +
        // o outro braço, atrás do corpo (faz o mesmo movimento)
        '<g id="braco2" transform="translate(186,158)" style="filter:brightness(.8) saturate(.92)">' + bracoSVG("b2") + "</g>" +
        // corpo
        '<g id="corpo" filter="url(#dSombra)">' +
          '<path d="M148,334 Q148,300 160,288 L254,288 Q270,304 268,334 L268,420 L148,420 Z" fill="url(#dLeg)"/>' +
          '<path d="M162,300 Q205,310 258,298" stroke="' + C.legging + '" stroke-width="3" fill="none" opacity=".5"/>' +
          '<g id="tronco">' +
            '<path d="M168,148 Q205,134 238,150 Q266,178 260,216 Q254,248 258,292 L154,292 Q150,240 158,200 Q163,166 168,148 Z" fill="url(#dTop)"/>' +
            '<path d="M238,150 Q266,178 260,216" fill="none" stroke="' + C.topSombra + '" stroke-width="3" opacity=".55"/>' +
            '<path d="M172,214 Q200,226 248,218 M168,252 Q206,262 252,256" stroke="' + C.topSombra + '" stroke-width="2" fill="none" opacity=".35"/>' +
            // cava da regata e pele do peito/clavícula
            '<path d="M214,140 Q236,140 244,156 Q232,168 216,160 Z" fill="url(#dPele)"/>' +
            '<path d="M220,150 Q232,148 240,156" stroke="' + C.peleSombra + '" stroke-width="2" fill="none" opacity=".6"/>' +
          "</g>" +
          '<path d="M204,120 L204,150 Q216,158 230,150 L228,120 Z" fill="' + C.peleSombra + '"/>' +
          '<path d="M206,126 Q214,134 226,128" stroke="' + C.peleFunda + '" stroke-width="2" fill="none" opacity=".35"/>' +
          // cabeça
          '<g id="cabeca">' +
            '<g id="coque"><circle cx="166" cy="76" r="25" fill="' + C.cabelo + '"/><path d="M150,70 Q164,58 182,66 M152,84 Q166,94 184,84" stroke="' + C.cabeloLuz + '" stroke-width="3" fill="none" opacity=".7" stroke-linecap="round"/></g>' +
            '<ellipse cx="214" cy="88" rx="40" ry="46" fill="url(#dPele)"/>' +
            '<path d="M250,80 Q264,96 251,106 Q248,100 250,80 Z" fill="' + C.pele + '"/>' +
            '<path d="M253,100 Q256,102 252,104" stroke="' + C.peleSombra + '" stroke-width="1.5" fill="none"/>' +
            '<path d="M176,86 C168,42 214,26 246,46 C258,54 260,66 255,72 C238,58 212,56 194,74 C188,82 184,92 176,86 Z" fill="' + C.cabelo + '"/>' +
            '<path d="M200,44 C222,36 240,42 250,54" stroke="' + C.cabeloLuz + '" stroke-width="4" fill="none" stroke-linecap="round" opacity=".8"/>' +
            '<path d="M178,90 Q176,108 186,124" stroke="' + C.cabelo + '" stroke-width="3" fill="none" stroke-linecap="round"/>' +
            '<ellipse cx="200" cy="94" rx="8" ry="11" fill="' + C.peleSombra + '"/><path d="M198,90 Q203,94 199,100" stroke="' + C.peleFunda + '" stroke-width="2" fill="none" opacity=".6"/>' +
            '<circle cx="201" cy="108" r="2.6" fill="' + C.ouro + '"/>' +
            '<g id="olho"><ellipse cx="234" cy="84" rx="4.6" ry="5.8" fill="' + C.olho + '"/><circle cx="235.6" cy="82" r="1.4" fill="#fff" opacity=".85"/></g>' +
            '<path d="M230,79 Q236,76 241,79" stroke="' + C.olho + '" stroke-width="1.6" fill="none" opacity=".6"/>' +
            '<path id="sobr" d="M225,71 Q236,66 247,71" stroke="' + C.cabelo + '" stroke-width="3.6" fill="none" stroke-linecap="round"/>' +
            '<path id="boca" d="M238,113 Q245,118 251,112" stroke="' + C.boca + '" stroke-width="3.6" fill="none" stroke-linecap="round"/>' +
            '<ellipse id="boch" cx="236" cy="102" rx="9" ry="5.5" fill="#EE8F84" opacity=".35"/>' +
          "</g>" +
        "</g>" +
        // amplitude (posição inicial) e seta "pra trás"
        '<g opacity=".55" transform="translate(206,162)"><path d="M-22,-6 C-26,22 -24,58 -19,86 L-14,116 -11,204 -12,246 L12,246 11,204 14,116 L19,62 C21,36 22,12 20,-6" fill="none" stroke="' + C.ouro + '" stroke-width="2" stroke-dasharray="5 5"/></g>' +
        '<path id="seta" d="M212,418 Q172,414 136,394" fill="none" stroke="' + C.vinho + '" stroke-width="4" stroke-linecap="round" stroke-dasharray="8 7" marker-end="url(#dSeta)"/>' +
        // braço principal
        '<g id="braco" transform="translate(206,162)">' + bracoSVG("bp") + "</g>" +
        // ombro e alça por cima
        '<ellipse id="ombro" cx="206" cy="166" rx="25" ry="21" fill="url(#dPele)"/>' +
        '<path d="M192,150 Q206,140 222,146" stroke="' + C.topSombra + '" stroke-width="9" fill="none" stroke-linecap="round"/>' +
        '<path d="M194,150 Q206,143 220,148" stroke="' + C.topLuz + '" stroke-width="2" fill="none" stroke-linecap="round" opacity=".7"/>' +
        // ---- guias que aparecem em cada passo ----
        // ângulo entre a posição inicial e o braço
        '<path id="arco" d="" fill="none" stroke="' + C.vinho + '" stroke-width="3" stroke-linecap="round"/>' +
        '<g id="arco-g"><rect x="96" y="250" width="62" height="24" rx="12" fill="' + C.vinho + '"/><text id="arco-t" x="127" y="267" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-weight="800" font-size="13" fill="#fff8ef">20°</text></g>' +
        // amplitude do pulso perto da mão
        '<g id="amp"><path d="M-30,0 L30,0" stroke="' + C.vinho + '" stroke-width="3" marker-start="url(#dSeta)" marker-end="url(#dSeta)"/>' +
          '<rect x="-34" y="-36" width="68" height="22" rx="11" fill="#fffaf5" stroke="' + C.vinho + '" stroke-width="1.5"/><text x="0" y="-21" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-weight="800" font-size="12" fill="' + C.vinho + '">2 a 3 cm</text></g>' +
        // girar a palma
        '<g id="palma"><path d="M-30,-8 A30,30 0 1 1 -22,22" fill="none" stroke="' + C.vinho + '" stroke-width="3" marker-end="url(#dSeta)"/>' +
          '<rect x="-112" y="-14" width="76" height="24" rx="12" fill="' + C.vinho + '"/><text x="-74" y="3" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-weight="800" font-size="12" fill="#fff8ef">palma ⟲</text></g>' +
        // jeito errado: cotovelo dobrado
        '<g id="errado"><g transform="translate(206,162) rotate(22)" opacity=".55">' + bracoSVG("be") + '</g>' +
          '<g transform="translate(118,250)"><circle r="20" fill="#c43b3b"/><path d="M-8,-8 L8,8 M8,-8 L-8,8" stroke="#fff" stroke-width="4" stroke-linecap="round"/></g>' +
          '<rect x="58" y="276" width="122" height="24" rx="12" fill="#c43b3b"/><text x="119" y="293" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-weight="800" font-size="12" fill="#fff">cotovelo dobrado</text></g>' +
        '<g id="rot-b2" font-family="Inter, Arial, sans-serif"><line id="rot-b2-l" x1="0" y1="0" x2="0" y2="0" stroke="' + C.vinho + '" stroke-width="2"/>' +
          '<rect id="rot-b2-r" x="0" y="0" width="128" height="24" rx="12" fill="#fffaf5" stroke="' + C.vinho + '" stroke-width="1.5"/>' +
          '<text id="rot-b2-t" x="0" y="0" text-anchor="middle" font-weight="800" font-size="12" fill="' + C.vinho + '">e o outro braço junto</text></g>' +
        '<g font-family="Inter, Arial, sans-serif" font-weight="700" font-size="13">' +
          '<g id="rot-tri"><line x1="92" y1="196" x2="182" y2="214" stroke="' + C.vinho + '" stroke-width="2"/><circle cx="182" cy="214" r="4" fill="' + C.vinho + '"/>' +
            '<rect x="20" y="182" width="76" height="26" rx="13" fill="' + C.vinho + '"/><text x="58" y="200" text-anchor="middle" fill="#fff8ef">tríceps</text></g>' +
        "</g>" +
        '<g id="contador"><rect x="292" y="148" width="96" height="40" rx="20" fill="' + C.tinta + '"/>' +
          '<text id="cont-t" x="340" y="174" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-weight="800" font-size="16" fill="#fff8ef"></text></g>' +
      "</g></g>" +
      // ---- legenda do passo (fora do zoom) ----
      '<g id="legenda" font-family="Inter, Arial, sans-serif">' +
        '<rect x="8" y="318" width="384" height="74" rx="16" fill="' + C.tinta + '" opacity=".92"/>' +
        '<rect x="16" y="327" width="70" height="56" rx="12" fill="' + C.ouro + '"/>' +
        '<text x="51" y="346" text-anchor="middle" font-weight="800" font-size="10.5" letter-spacing="1.5" fill="#fff8ef">PASSO</text>' +
        '<text id="leg-n" x="51" y="374" text-anchor="middle" font-weight="800" font-size="24" fill="#fff">1</text>' +
        '<text id="leg-1" x="96" y="353" font-weight="800" font-size="13.5" fill="#fff8ef"></text>' +
        '<text id="leg-2" x="96" y="372" font-weight="500" font-size="11.8" fill="#f3d9dd"></text>' +
        '<g id="leg-dots"></g>' +
      "</g>" +
    "</svg>";
  }

  /* ---------- Animação em passos (cada passo explica uma parte do movimento) ---------- */
  var PASSOS = [
    { d: 3.0, t1: "Em pé, os dois braços esticados", t2: "Do lado do corpo, ombros relaxados." },
    { d: 3.2, t1: "Vire as duas palmas pra trás", t2: "Os dedos ficam apontando pro chão." },
    { d: 3.2, t1: "Leve os dois braços um pouco pra trás", t2: "Esticados, até sentir atrás do braço apertar." },
    { d: 10.0, t1: "Pulsinhos curtos com os dois juntos", t2: "Vai e volta 2 a 3 cm. Conte 15." },
    { d: 3.4, t1: "Cuidado: não dobre o cotovelo", t2: "E não incline o corpo pra frente." },
    { d: 3.0, t1: "Volte os dois devagar e solte o ar", t2: "Isso é 1 série. Descanse e repita." }
  ];
  var TOTAL = PASSOS.reduce(function (s, p) { return s + p.d; }, 0);
  var ANG = 18, PULSOS = 15;

  function animarPulsinho(svg) {
    var $ = function (s) { return svg.querySelector(s); };
    function segs(g) { return { u: g.querySelector(".seg-u"), f: g.querySelector(".seg-f"), m: g.querySelector(".seg-m"), tri: g.querySelector(".tri-brilho"), forma: g.querySelector(".tri-forma") }; }
    var P = segs(svg.querySelector(".bp")), R1 = segs(svg.querySelector(".rb1")), R2 = segs(svg.querySelector(".rb2")), E = segs(svg.querySelector(".be")), B2 = segs(svg.querySelector(".b2"));
    var rotB2 = svg.querySelector("#rot-b2"), rotB2l = svg.querySelector("#rot-b2-l"), rotB2r = svg.querySelector("#rot-b2-r"), rotB2t = svg.querySelector("#rot-b2-t");
    var r1 = svg.querySelector(".rb1").parentNode, r2 = svg.querySelector(".rb2").parentNode;
    var corpo = $("#tronco"), cab = $("#cabeca"), coque = $("#coque"), olho = $("#olho"), boca = $("#boca"), sobr = $("#sobr"), boch = $("#boch"), ombro = $("#ombro");
    var arco = $("#arco"), arcoG = $("#arco-g"), arcoT = $("#arco-t"), amp = $("#amp"), palma = $("#palma"), errado = $("#errado"), rotTri = $("#rot-tri"), seta = $("#seta");
    var cont = $("#contador"), contT = $("#cont-t"), legN = $("#leg-n"), leg1 = $("#leg-1"), leg2 = $("#leg-2"), dots = $("#leg-dots");
    var reduzir = matchMedia("(prefers-reduced-motion: reduce)").matches;
    E.f.setAttribute("transform", "translate(0,112) rotate(-38)");

    dots.innerHTML = PASSOS.map(function (_, i) { return '<circle cx="' + (316 + i * 12) + '" cy="331" r="3.6" fill="#fff8ef" opacity=".3"/>'; }).join("");
    var dotEls = dots.querySelectorAll("circle");

    var tv = 0, pausado = false, ctrl = svg.__ctrl = {};
    function inicio(i) { var x = 0; for (var k = 0; k < i; k++) x += PASSOS[k].d; return x; }
    ctrl.ir = function (i) { tv = inicio((i + PASSOS.length) % PASSOS.length) + .01; };
    ctrl.passo = function () { return estado(tv % TOTAL).i; };
    ctrl.pausar = function (v) { pausado = v; };
    ctrl.pausado = function () { return pausado; };
    var hist = [], f = 0, fv = 0, m = 0, mv = 0, cq = 0, cqv = 0, passoAnt = -1, nAnt = -1, t0 = performance.now(), tAnt = t0;
    function suave(x) { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }
    function mostra(el, on) { el.setAttribute("opacity", on ? 1 : 0); }
    function mao(a) { var r = a * Math.PI / 180; return [206 - Math.sin(r) * 238, 162 + Math.cos(r) * 238]; }

    function estado(tc) {
      var ini = 0;
      for (var i = 0; i < PASSOS.length; i++) {
        var p = PASSOS[i];
        if (tc < ini + p.d) {
          var k = (tc - ini) / p.d, x = tc - ini, a = 0, n = 0, esf = 0, giro = 1;
          if (i === 1) giro = x < 1.6 ? Math.cos(x / 1.6 * Math.PI * 2) : 1;
          if (i === 2) a = ANG * suave(k / .8);
          if (i === 3) {
            var kk = x * PULSOS / p.d, fr = kk % 1;
            var pulso = fr < .35 ? Math.sin(fr / .35 * Math.PI / 2) : Math.cos((fr - .35) / .65 * Math.PI / 2);
            a = ANG + 8 * pulso * pulso; n = Math.min(PULSOS, Math.floor(kk) + 1); esf = pulso;
          }
          if (i === 4) a = ANG + 2 * Math.sin(x * 2);
          if (i === 5) a = ANG * (1 - suave(k / .8));
          return { i: i, k: k, a: a, n: n, esf: esf, giro: giro };
        }
        ini += p.d;
      }
      return { i: 0, k: 0, a: 0, n: 0, esf: 0, giro: 1 };
    }
    function pose(S, a, fr, mr, esf, giro) {
      S.u.setAttribute("transform", "rotate(" + a.toFixed(2) + ")");
      S.f.setAttribute("transform", "translate(0,112) rotate(" + fr.toFixed(2) + ")");
      S.m.setAttribute("transform", "translate(0,92) rotate(" + mr.toFixed(2) + ") scale(" + (giro == null ? 1 : Math.max(.25, Math.abs(giro))).toFixed(2) + ",1)");
      if (S.forma) S.forma.setAttribute("transform", "translate(" + (-2 * esf).toFixed(2) + ",0) scale(" + (1 + .14 * esf).toFixed(3) + ",1)");
    }

    (function q(agora) {
      if (!document.body.contains(svg)) return;
      var dt = Math.min(.05, (agora - tAnt) / 1000); tAnt = agora;
      if (!pausado) tv += dt;
      var t = (agora - t0) / 1000, A = estado(tv % TOTAL), a = A.a;

      hist.push(a); if (hist.length > 12) hist.shift();
      var vel = hist.length > 1 ? (hist[hist.length - 1] - hist[hist.length - 2]) / Math.max(dt, .001) : 0;
      fv += (-60 * f - 9 * fv - vel * .9) * dt; f += fv * dt;
      mv += (-90 * m - 10 * mv - vel * 1.4) * dt; m += mv * dt;
      var fr = Math.max(-8, Math.min(1.5, f)), mr = Math.max(-14, Math.min(10, m)) - 4;
      pose(P, a, fr, mr, A.esf, A.giro);
      var a1 = hist[Math.max(0, hist.length - 4)], a2 = hist[0];
      pose(R1, a1, fr * .8, mr * .8, 0); pose(R2, a2, fr * .6, mr * .6, 0);
      pose(B2, a, fr, mr, A.esf, A.giro);
      B2.tri.setAttribute("opacity", (A.i === 3 ? .3 + .6 * A.esf : A.i >= 2 && A.i <= 4 ? .4 : .1).toFixed(2));
      r1.setAttribute("opacity", Math.min(.22, Math.abs(a - a1) * .05).toFixed(3));
      r2.setAttribute("opacity", Math.min(.14, Math.abs(a - a2) * .025).toFixed(3));
      P.tri.setAttribute("opacity", (A.i === 3 ? .35 + .65 * A.esf : A.i >= 2 && A.i <= 4 ? .45 : .12).toFixed(2));

      var resp = Math.sin(t * 1.3);
      corpo.setAttribute("transform", "rotate(" + (-a * .04).toFixed(2) + " 206 292) translate(0," + (resp * .8).toFixed(2) + ")");
      ombro.setAttribute("transform", "translate(" + (-a * .1).toFixed(2) + "," + (resp * .6).toFixed(2) + ")");
      cqv += (-40 * cq - 6 * cqv - vel * .25) * dt; cq += cqv * dt;
      cab.setAttribute("transform", "translate(0," + (resp * 1.1).toFixed(2) + ")");
      coque.setAttribute("transform", "rotate(" + Math.max(-6, Math.min(6, cq)).toFixed(2) + " 190 84)");
      var ciclo = (agora % 3600) / 3600, pisca = ciclo > .96 ? Math.sin((ciclo - .96) / .04 * Math.PI) : 0;
      olho.setAttribute("transform", "translate(0," + (84 * pisca * .85).toFixed(2) + ") scale(1," + (1 - pisca * .85).toFixed(3) + ")");
      var e = A.esf;
      boca.setAttribute("d", "M" + (238 + e * 3) + ",113 Q245," + (118 - e * 6).toFixed(1) + " " + (251 - e * 2) + "," + (112 + e).toFixed(1));
      sobr.setAttribute("d", "M225," + (71 - e * 1.5).toFixed(1) + " Q236," + (66 + e * 2).toFixed(1) + " 247," + (71 + e * 1.5).toFixed(1));
      boch.setAttribute("opacity", (.3 + .25 * e).toFixed(2));

      // guias de cada passo
      var h = mao(a);
      mostra(palma, A.i === 1); palma.setAttribute("transform", "translate(" + (h[0] + 4).toFixed(1) + "," + (h[1] - 8).toFixed(1) + ")");
      var verArco = A.i === 2 || A.i === 3;
      mostra(arco, verArco); mostra(arcoG, verArco);
      if (verArco) {
        var R = 120, ra = a * Math.PI / 180;
        arco.setAttribute("d", "M206," + (162 + R) + " A" + R + "," + R + " 0 0 1 " + (206 - Math.sin(ra) * R).toFixed(1) + "," + (162 + Math.cos(ra) * R).toFixed(1));
        arcoT.textContent = "~" + Math.round(Math.min(a, ANG + 8)) + "°";
      }
      mostra(seta, A.i === 2);
      mostra(amp, A.i === 3); amp.setAttribute("transform", "translate(" + (mao(ANG + 4)[0] - 40).toFixed(1) + "," + (mao(ANG + 4)[1] - 6).toFixed(1) + ")");
      mostra(rotTri, A.i === 3);
      // etiqueta "e o outro braço junto" presa à mão de trás
      var verB2 = A.i >= 2 && A.i <= 3 && a > 6;
      mostra(rotB2, verB2);
      if (verB2) {
        var rr = a * Math.PI / 180, hx = 186 - Math.sin(rr) * 200, hy = 158 + Math.cos(rr) * 200;
        var lx = 84, ly = 118;
        rotB2l.setAttribute("x1", hx.toFixed(1)); rotB2l.setAttribute("y1", hy.toFixed(1)); rotB2l.setAttribute("x2", lx); rotB2l.setAttribute("y2", ly + 12);
        rotB2r.setAttribute("x", lx - 64); rotB2r.setAttribute("y", ly);
        rotB2t.setAttribute("x", lx); rotB2t.setAttribute("y", ly + 16);
      }
      mostra(errado, A.i === 4 && Math.floor(t * 2) % 2 === 0 ? 1 : A.i === 4 ? .6 : 0);
      if (A.i === 4) errado.setAttribute("opacity", (.55 + .45 * Math.abs(Math.sin(t * 3))).toFixed(2));
      mostra(cont, A.i === 3);
      if (A.n !== nAnt) { contT.textContent = "pulso " + A.n + "/" + PULSOS; nAnt = A.n; }

      if (A.i !== passoAnt) {
        legN.textContent = (A.i + 1) + "/" + PASSOS.length; leg1.textContent = PASSOS[A.i].t1; leg2.textContent = PASSOS[A.i].t2;
        dotEls.forEach(function (d, k) { d.setAttribute("opacity", k === A.i ? 1 : k < A.i ? .65 : .3); });
        passoAnt = A.i;
      }
      seta.setAttribute("stroke-dashoffset", (-t * 30).toFixed(1));
      if (!reduzir || A.i !== 3) requestAnimationFrame(q); else setTimeout(function () { requestAnimationFrame(q); }, 120);
    })(t0);
  }

  var CENAS = { pulsinho: { svg: pulsinho, animar: animarPulsinho } };

  window.Detalhe = {
    tem: function (id) { return !!CENAS[id] || !!(window.Aulas && Aulas.tem(id)); },
    criar: function (el, id) {
      if (!CENAS[id]) return Aulas.criar(el, id);
      el.innerHTML = CENAS[id].svg() +
        '<div class="det-ctrl">' +
          '<button type="button" data-c="ant" aria-label="Passo anterior">◀</button>' +
          '<button type="button" data-c="pausa" aria-label="Pausar">❚❚</button>' +
          '<button type="button" data-c="prox" aria-label="Próximo passo">▶</button>' +
          '<button type="button" data-c="lado" class="lado">⇆ Lado esquerdo</button>' +
        "</div>";
      var svg = el.querySelector("svg");
      CENAS[id].animar(svg);
      var c = svg.__ctrl, bPausa = el.querySelector('[data-c="pausa"]'), bLado = el.querySelector('[data-c="lado"]'), cena = svg.querySelector("#cena");
      el.querySelector(".det-ctrl").addEventListener("click", function (ev) {
        var b = ev.target.closest("[data-c]"); if (!b) return;
        var k = b.dataset.c;
        if (k === "ant") c.ir(c.passo() - 1);
        if (k === "prox") c.ir(c.passo() + 1);
        if (k === "pausa") { c.pausar(!c.pausado()); bPausa.textContent = c.pausado() ? "▶︎ Continuar" : "❚❚"; bPausa.setAttribute("aria-label", c.pausado() ? "Continuar" : "Pausar"); }
        if (k === "lado") {
          var esp = !svg.classList.contains("espelho");
          svg.classList.toggle("espelho", esp);
          cena.setAttribute("transform", esp ? "translate(400,0) scale(-1,1)" : "");
          bLado.textContent = esp ? "⇆ Lado direito" : "⇆ Lado esquerdo"; bLado.setAttribute("aria-label", "Trocar o lado mostrado");
        }
      });
    }
  };
})();
