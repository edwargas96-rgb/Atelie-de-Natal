/* Aulas em passos para cada exercício (menos os pulsinhos, que estão em detalhe.js).
   Cada aula tem passos com legenda, a personagem fazendo o movimento, contador de repetições,
   um passo de "jeito errado" e controles (voltar, pausar, avançar, trocar o lado).
   Vista de perfil: boneca articulada com tronco, pernas, braços (3 segmentos) e cinemática inversa
   para mãos e pés apoiados (parede, cadeira, chão). Vista de frente: Personagem (personagem.js). */
(function () {
  var C = {
    pele: "#E8A066", peleSombra: "#C98049", peleFunda: "#B8703D", peleLuz: "#F4BE8C", unha: "#E9A3A0",
    cabelo: "#5A2E22", cabeloLuz: "#7A4532", top: "#E6939B", topSombra: "#CF7A84", topLuz: "#F2B2B8",
    legging: "#82323F", leggingLuz: "#943E4C", olho: "#3A2118", boca: "#C8505A", tenis: "#F4E3CF", sola: "#DCC3A3",
    parede: "#DCEBD8", piso: "#EBE1D2", ouro: "#B08D57", vinho: "#6e2a35", destaque: "#E0405E", tinta: "#2a1d1f", erro: "#c43b3b"
  };
  var L1 = 112, L2 = 112, TRONCO = 130, COXA = 148, CANELA = 150;

  /* ---------- utilidades de ângulo (0° = para baixo; positivo = para trás/esquerda) ---------- */
  var RAD = Math.PI / 180;
  function dir(t) { return [-Math.sin(t * RAD), Math.cos(t * RAD)]; }
  function ang(dx, dy) { return Math.atan2(-dx, dy) / RAD; }
  function norm(a) { while (a > 180) a -= 360; while (a < -180) a += 360; return a; }
  function rot(v, t) { var c = Math.cos(t * RAD), s = Math.sin(t * RAD); return [v[0] * c - v[1] * s, v[0] * s + v[1] * c]; }
  function suave(x) { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }
  function mix(a, b, k) { return a + (b - a) * k; }
  function onda(x, per) { var fr = (x / per) % 1; return fr < .4 ? Math.sin(fr / .4 * Math.PI / 2) : Math.cos((fr - .4) / .6 * Math.PI / 2); }
  // cinemática inversa de 2 segmentos: devolve ângulos de mundo do primeiro e do segundo segmento
  function ik(S, H, a1, a2, lado) {
    var dx = H[0] - S[0], dy = H[1] - S[1], d = Math.min(Math.hypot(dx, dy), a1 + a2 - .5);
    var tt = ang(dx, dy), b = Math.acos(Math.max(-1, Math.min(1, (a1 * a1 + d * d - a2 * a2) / (2 * a1 * d)))) / RAD;
    var tu = tt + lado * b, du = dir(tu), E = [S[0] + du[0] * a1, S[1] + du[1] * a1];
    return [tu, ang(H[0] - E[0], H[1] - E[1])];
  }

  /* ---------- desenho ---------- */
  function capsula(y1, y2, w1, w2) {
    var a = w1 / 2, b = w2 / 2;
    return "M" + (-a) + "," + y1 + " L" + (-b) + "," + y2 + " A" + b + "," + b + " 0 0 0 " + b + "," + y2 + " L" + a + "," + y1 + " A" + a + "," + a + " 0 0 0 " + (-a) + "," + y1 + "Z";
  }
  function mao() {
    var dedos = "";
    [[-6, 36, 3.8], [-2, 40, 4], [2, 39, 3.8], [6, 34, 3.4]].forEach(function (d) {
      dedos += '<path d="M' + (d[0] - d[2] / 2) + ",16 L" + (d[0] - d[2] / 2) + "," + d[1] + " A" + d[2] / 2 + "," + d[2] / 2 + " 0 0 0 " + (d[0] + d[2] / 2) + "," + d[1] + " L" + (d[0] + d[2] / 2) + ',16 Z" fill="' + C.pele + '"/>' +
        '<ellipse cx="' + (d[0] - .6) + '" cy="' + (d[1] - .6) + '" rx="1.2" ry="1.8" fill="' + C.unha + '"/>';
    });
    return '<path d="M-8,-2 C-9,6 -8.5,14 -7.5,20 L7.5,20 C8.5,13 8.5,5 7,-2 Z" fill="url(#aPeleV)"/>' + dedos +
      '<path d="M6,2 C13,6 14,14 11,20 C9,23 7,21 7,18 C8,13 7,9 5,7 Z" fill="' + C.peleSombra + '"/>' +
      '<g class="gar" opacity="0"><rect x="-26" y="10" width="52" height="16" rx="8" fill="#cfe6ef" stroke="#9cc3d3" stroke-width="2"/><rect x="26" y="13" width="8" height="10" rx="2.5" fill="#E59AA6"/></g>';
  }
  function braco(cls) {
    return '<g class="' + cls + '"><g class="seg-u">' +
      // braço fino: deltoide suave em cima, curva do tríceps atrás, afina até o cotovelo
      '<path d="M-14,-4 C-18,16 -17,50 -12,84 C-10,98 -9,106 -8,112 L8,112 C9,100 11,84 12,64 C14,40 14,16 12,-4 C7,-13 -9,-13 -14,-4 Z" fill="url(#aPeleV)"/>' +
      '<path class="tri-forma" d="M-14,14 C-18,34 -17,62 -11,92 C-8.5,74 -8.5,44 -10.5,18 Z" fill="' + C.peleSombra + '" opacity=".5"/>' +
      '<path class="tri" d="M-14,14 C-18,34 -17,62 -11,92 C-8.5,74 -8.5,44 -10.5,18 Z" fill="url(#aBrilho)" opacity="0"/>' +
      '<path d="M9,12 C12,32 11,58 8,80" stroke="' + C.peleLuz + '" stroke-width="3" fill="none" stroke-linecap="round" opacity=".7"/>' +
      '<g class="seg-f" transform="translate(0,112)">' +
        '<ellipse rx="8.5" ry="8" fill="' + C.pele + '"/>' +
        '<path d="M-9,-2 C-10.5,24 -8.5,56 -5.5,92 L5.5,92 C8,56 10.5,24 9,-2 Z" fill="url(#aPeleV)"/>' +
        '<path d="M5,4 Q2,7 5,11" stroke="' + C.peleFunda + '" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".6"/>' +
        '<g class="seg-m" transform="translate(0,92)">' + mao() + "</g>" +
      "</g></g></g>";
  }
  function perna(cls) {
    return '<g class="' + cls + '"><g class="coxa">' +
      '<path d="M-21,0 C-24,46 -18,108 -11,148 L11,148 C16,108 22,46 20,0 Z" fill="url(#aLeg)"/>' +
      '<g class="joelho" transform="translate(0,' + COXA + ')">' +
        '<ellipse rx="11.5" ry="11" fill="' + C.legging + '"/>' +
        '<path d="M-11.5,0 C-15,36 -12,88 -5.5,128 L5.5,128 C8,96 12.5,44 11.5,0 Z" fill="url(#aLeg)"/>' +
        '<rect x="-5" y="124" width="10" height="16" rx="3" fill="' + C.peleSombra + '"/>' +
        '<g transform="translate(0,140)"><path d="M-9,-3 Q-11,11 -4,14 L38,14 Q44,7 35,0 Q18,-6 -9,-3 Z" fill="' + C.tenis + '"/><rect x="-10" y="11" width="52" height="5" rx="2.5" fill="' + C.sola + '"/></g>' +
      "</g></g></g>";
  }
  // tronco e cabeça nas coordenadas do desenho base (quadril em 206,292; ombro em 206,162)
  function tronco() {
    return '<path d="M180,150 Q206,139 230,150 Q250,170 246,204 Q238,240 244,292 L168,292 Q162,246 168,206 Q170,172 180,150 Z" fill="url(#aTop)"/>' +
      '<path d="M230,150 Q250,170 246,204" fill="none" stroke="' + C.topSombra + '" stroke-width="2.5" opacity=".55"/>' +
      '<path d="M172,226 Q206,236 240,228" stroke="' + C.topSombra + '" stroke-width="1.6" fill="none" opacity=".35"/>' +
      '<path d="M214,143 Q230,143 237,156 Q228,165 216,160 Z" fill="url(#aPele)"/>' +
      '<path d="M208,112 L207,150 Q215,156 225,150 L223,112 Z" fill="' + C.peleSombra + '"/>' +
      '<g class="cabeca">' +
        '<path d="M190,100 C184,112 192,124 206,120 L204,98 Z" fill="' + C.cabelo + '"/>' +
        '<circle cx="183" cy="68" r="15" fill="' + C.cabelo + '"/><path d="M172,64 Q183,56 194,62" stroke="' + C.cabeloLuz + '" stroke-width="2.2" fill="none" opacity=".7" stroke-linecap="round"/>' +
        '<ellipse cx="216" cy="86" rx="28" ry="33" fill="url(#aPele)"/>' +
        '<path d="M240,74 Q251,90 243,98 Q241,92 240,74 Z" fill="' + C.pele + '"/>' +
        '<path d="M188,92 C182,58 210,44 236,52 C246,56 250,64 248,70 C232,62 214,64 202,78 C198,86 196,94 188,92 Z" fill="' + C.cabelo + '"/>' +
        '<path d="M204,52 C220,47 234,50 242,58" stroke="' + C.cabeloLuz + '" stroke-width="2.6" fill="none" stroke-linecap="round" opacity=".8"/>' +
        '<ellipse cx="205" cy="90" rx="5" ry="7" fill="' + C.peleSombra + '"/><circle cx="205.5" cy="100" r="1.8" fill="' + C.ouro + '"/>' +
        '<g class="olho"><ellipse cx="235" cy="84" rx="2.6" ry="3.3" fill="' + C.olho + '"/></g>' +
        '<path d="M231,80.5 Q235.5,78.5 240,81" stroke="' + C.olho + '" stroke-width="1.4" fill="none" stroke-linecap="round"/>' +
        '<path class="sobr" d="M230,74 Q237,71 244,74" stroke="' + C.cabelo + '" stroke-width="2.2" fill="none" stroke-linecap="round"/>' +
        '<path class="boca" d="M240,106 Q245,109 249,104" stroke="' + C.boca + '" stroke-width="2.6" fill="none" stroke-linecap="round"/>' +
        '<ellipse class="boch" cx="234" cy="97" rx="6" ry="3.6" fill="#EE8F84" opacity=".35"/>' +
      "</g>";
  }
  function defs() {
    return "<defs>" +
      '<linearGradient id="aPeleV" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="' + C.peleSombra + '"/><stop offset=".35" stop-color="' + C.pele + '"/><stop offset=".8" stop-color="' + C.peleLuz + '"/><stop offset="1" stop-color="' + C.pele + '"/></linearGradient>' +
      '<linearGradient id="aPele" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + C.peleLuz + '"/><stop offset=".55" stop-color="' + C.pele + '"/><stop offset="1" stop-color="' + C.peleSombra + '"/></linearGradient>' +
      '<linearGradient id="aTop" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + C.topLuz + '"/><stop offset=".6" stop-color="' + C.top + '"/><stop offset="1" stop-color="' + C.topSombra + '"/></linearGradient>' +
      '<linearGradient id="aLeg" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="' + C.legging + '"/><stop offset=".7" stop-color="' + C.leggingLuz + '"/><stop offset="1" stop-color="' + C.legging + '"/></linearGradient>' +
      '<radialGradient id="aBrilho" cx=".35" cy=".5" r=".7"><stop offset="0" stop-color="' + C.destaque + '"/><stop offset=".6" stop-color="' + C.destaque + '" stop-opacity=".65"/><stop offset="1" stop-color="' + C.destaque + '" stop-opacity="0"/></radialGradient>' +
      '<marker id="aSeta" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="4" markerHeight="4" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="' + C.vinho + '"/></marker>' +
      '<filter id="aContorno" x="-20%" y="-20%" width="140%" height="140%"><feMorphology in="SourceAlpha" operator="dilate" radius="2.6" result="d"/><feFlood flood-color="' + C.vinho + '"/><feComposite in2="d" operator="in" result="c"/><feMerge><feMergeNode in="c"/><feMergeNode in="SourceGraphic"/></feMerge></filter>' +
      '<radialGradient id="aLuz" cx=".7" cy=".15" r=".9"><stop offset="0" stop-color="#fff6e6" stop-opacity=".7"/><stop offset="1" stop-color="#fff6e6" stop-opacity="0"/></radialGradient>' +
      "</defs>";
  }

  /* ---------- objetos do cenário (coordenadas de mundo) ---------- */
  var PISO = 610;
  var PROPS = {
    parede: function (x) { return '<rect x="' + x + '" y="-200" width="260" height="' + (PISO + 200) + '" fill="#cfe0ca"/><rect x="' + x + '" y="-200" width="8" height="' + (PISO + 200) + '" fill="#b9cfb3"/>'; },
    cadeira: function () {
      return '<g fill="#C59C6E"><rect x="34" y="214" width="16" height="396" rx="6"/><rect x="34" y="410" width="132" height="18" rx="6" fill="#D8B48A"/>' +
        '<rect x="44" y="428" width="12" height="182" rx="5"/><rect x="146" y="428" width="12" height="182" rx="5"/><rect x="34" y="230" width="16" height="70" rx="6" fill="#D8B48A"/></g>';
    },
    tapete: function () { return '<rect x="-40" y="' + (PISO - 6) + '" width="700" height="12" rx="6" fill="#E59AA6" opacity=".55"/>'; },
    quadro: function () { return '<rect x="300" y="-10" width="70" height="88" rx="6" fill="#F7F1EA" stroke="' + C.ouro + '" stroke-width="4"/><path d="M318,54 Q335,20 352,54" fill="none" stroke="#E59AA6" stroke-width="5" stroke-linecap="round"/>'; }
  };

  var NCENA = 0;
  function cenaPerfil(ex) {
    var cam = ex.zoom || ex.cam, id = "mundo" + (++NCENA), mini = "";
    if (ex.zoom) {
      var f = 118 / 400, c = ex.cam;
      mini = '<g class="mini" transform="translate(10,10)"><clipPath id="clip' + id + '"><rect width="118" height="118" rx="14"/></clipPath>' +
        '<rect width="118" height="118" rx="14" fill="' + C.parede + '" stroke="#fffaf5" stroke-width="5"/>' +
        '<g clip-path="url(#clip' + id + ')"><g transform="scale(' + f + ') translate(' + c[0] + "," + c[1] + ") scale(" + c[2] + ')"><use href="#' + id + '"/></g></g>' +
        '<rect width="118" height="118" rx="14" fill="none" stroke="' + C.ouro + '" stroke-width="2"/>' +
        '<text x="59" y="112" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-weight="800" font-size="10" fill="' + C.vinho + '">CORPO TODO</text></g>';
    }
    var esc = 1 / cam[2];
    return '<svg class="detalhe aula-svg" viewBox="0 0 400 400" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="' + ex.nome + ', vista de lado">' + defs() +
      '<rect width="400" height="400" fill="' + C.parede + '"/><rect width="400" height="400" fill="url(#aLuz)"/>' +
      '<g id="cena"><g transform="translate(' + cam[0] + "," + cam[1] + ") scale(" + cam[2] + ')"><g id="' + id + '">' +
        '<rect x="-600" y="' + PISO + '" width="1800" height="600" fill="' + C.piso + '"/><rect x="-600" y="' + (PISO - 4) + '" width="1800" height="5" fill="#C9DBC4"/>' +
        (ex.props || []).map(function (p) { return PROPS[p[0]](p[1]); }).join("") +
        '<g class="fig">' +
          '<g class="pF" style="filter:brightness(.78)">' + perna("pernaF") + "</g>" +
          '<path d="M-42,40 Q-44,8 -36,-4 L38,-4 Q50,12 46,40 Q44,56 0,58 Q-42,56 -42,40 Z" fill="url(#aLeg)"/>' +
          '<g class="pN">' + perna("pernaN") + "</g>" +
          '<g class="tronco"><g transform="translate(-206,-292)">' +
            '<g transform="translate(186,158)" style="filter:brightness(.8) saturate(.92)">' + braco("bF") + "</g>" +
            tronco() +
            '<g transform="translate(206,162)" class="bN-wrap">' + braco("bN") + "</g>" +
            '<ellipse cx="206" cy="164" rx="15" ry="13" fill="url(#aPele)"/>' +
            '<path d="M197,151 Q207,144 218,148" stroke="' + C.topSombra + '" stroke-width="5" fill="none" stroke-linecap="round"/>' +
          "</g></g>" +
        "</g></g>" +
        // trilha do movimento: caminho da parte que se mexe, com início e fim marcados
        '<g class="trilha" opacity="0" font-family="Inter, Arial, sans-serif">' +
          '<path class="tr-p" fill="none" stroke="' + C.vinho + '" stroke-width="' + (4 * esc).toFixed(1) + '" stroke-dasharray="' + (9 * esc).toFixed(1) + " " + (7 * esc).toFixed(1) + '" stroke-linecap="round" marker-end="url(#aSeta)"/>' +
          '<circle class="tr-a" r="' + (7 * esc).toFixed(1) + '" fill="#fffaf5" stroke="' + C.vinho + '" stroke-width="' + (3 * esc).toFixed(1) + '"/>' +
          '<circle class="tr-b" r="' + (7 * esc).toFixed(1) + '" fill="' + C.vinho + '"/>' +
          '<g class="tr-la"><rect rx="' + (12 * esc).toFixed(1) + '" height="' + (26 * esc).toFixed(1) + '" fill="#fffaf5" stroke="' + C.vinho + '" stroke-width="' + (1.8 * esc).toFixed(1) + '"/><text text-anchor="middle" font-weight="800" font-size="' + (13 * esc).toFixed(1) + '" fill="' + C.vinho + '"></text></g>' +
          '<g class="tr-lb"><rect rx="' + (12 * esc).toFixed(1) + '" height="' + (26 * esc).toFixed(1) + '" fill="' + C.vinho + '"/><text text-anchor="middle" font-weight="800" font-size="' + (13 * esc).toFixed(1) + '" fill="#fff8ef"></text></g>' +
        "</g>" +
        // marcação de erro (fica no lugar indicado pela aula)
        '<g class="marca-erro" opacity="0"><circle r="24" fill="' + C.erro + '"/><path d="M-9,-9 L9,9 M9,-9 L-9,9" stroke="#fff" stroke-width="5" stroke-linecap="round"/></g>' +
        '<g class="rot-tri" opacity="0" font-family="Inter, Arial, sans-serif"><line class="rt-l" stroke="' + C.vinho + '" stroke-width="2.5"/><circle class="rt-p" r="5" fill="' + C.vinho + '"/>' +
          '<rect class="rt-r" width="' + (92 * esc).toFixed(1) + '" height="' + (30 * esc).toFixed(1) + '" rx="' + (15 * esc).toFixed(1) + '" fill="' + C.vinho + '"/><text class="rt-t" text-anchor="middle" font-weight="800" font-size="' + (15 * esc).toFixed(1) + '" fill="#fff8ef">tríceps</text></g>' +
      "</g></g>" + mini + "</svg>";
  }

  /* ---------- poses e passos de cada exercício (vista de perfil) ---------- */
  // pose base: X,Y quadril; R rotação do corpo; incl inclinação do tronco; pernas [coxa, joelho] e braços {a,f,h}
  function base(o) { return Object.assign({ X: 206, Y: 292, R: 0, incl: 0, pN: [0, 0], pF: [0, 0], bN: { a: 0, f: 0, h: 0 }, bF: null, esf: 0, gar: false }, o || {}); }
  function ombro(p, far) { var v = rot(far ? [-20, -134] : [0, -130], p.R + p.incl); return [p.X + v[0], p.Y + v[1]]; }
  function bracoIK(p, H, lado, far) { var S = ombro(p, far), r = ik(S, H, L1, L2, lado), T = p.R + p.incl; return { a: norm(r[0] - T), f: norm(r[1] - r[0]), h: 0 }; }
  function quadrilMundo(p, far) { var v = rot(far ? [-6, 8] : [6, 10], p.R); return [p.X + v[0], p.Y + v[1]]; }
  function pernaIK(p, F, lado, far) { var Hq = quadrilMundo(p, far), r = ik(Hq, F, COXA, CANELA, lado); return [norm(r[0] - p.R), norm(r[1] - r[0])]; }
  function mixB(b1, b2, k) { return { a: mix(b1.a, b2.a, k), f: mix(b1.f, b2.f, k), h: mix(b1.h || 0, b2.h || 0, k) }; }

  var AULAS = {
    pulsinho: {
      nome: "Pulsinhos pra trás", vista: "perfil", cam: [44, 4, .62], zoom: "auto", reps: 15,
      trilha: { parte: "mao", per: .67, rotulos: ["INÍCIO", "PULSA ATÉ AQUI"], lados: [1, 1], alturas: [-36, 10] },
      passos: [
        { d: 3, t1: "Em pé, os dois braços esticados", t2: "Do lado do corpo, ombros relaxados.", p: function () { return base(); } },
        { d: 3, t1: "Vire as duas palmas pra trás", t2: "Os dedos apontam pro chão.", p: function (x, k) { return base({ bN: { a: 0, f: 0, h: -12 * Math.sin(Math.min(1, k * 1.5) * Math.PI) } }); } },
        { d: 3, t1: "Leve os dois braços um pouco pra trás", t2: "Esticados, até sentir atrás do braço apertar.", p: function (x, k) { return base({ incl: -2 * suave(k), bN: { a: 18 * suave(k / .8), f: 0, h: 0 } }); } },
        { d: 10, acao: true, per: .67, t1: "Pulsinhos curtos com os dois juntos", t2: "Vai e volta 2 a 3 cm. Conte 15.", p: function (x) { var o = onda(x, .67); return base({ incl: -2, bN: { a: 18 + 9 * o, f: 0, h: 0 }, esf: o }); } },
        { d: 3, erro: "cotovelo", t1: "Cuidado: não dobre o cotovelo", t2: "E não incline o corpo pra frente.", p: function () { return base({ incl: 8, bN: { a: 18, f: -35, h: 0 } }); } },
        { d: 3, t1: "Volte os dois devagar e solte o ar", t2: "Isso é 1 série. Descanse e repita.", p: function (x, k) { return base({ bN: { a: 18 * (1 - suave(k / .8)), f: 0, h: 0 } }); } }
      ]
    },
    tchauinv: {
      nome: "Tchauzinho invertido", vista: "perfil", cam: [44, 4, .62], props: [["quadro"]], reps: 15,
      passos: [
        { d: 3, t1: "Incline o tronco um pouco pra frente", t2: "Costas retas e joelhos soltinhos.", p: function (x, k) { return base({ incl: 20 * suave(k / .7), pN: [-8 * k, 14 * k], pF: [-8 * k, 14 * k] }); } },
        { d: 3, t1: "Leve os braços esticados pra trás", t2: "Palmas das mãos viradas pra cima.", p: function (x, k) { return base({ incl: 20, pN: [-8, 14], pF: [-8, 14], bN: { a: 40 * suave(k / .7), f: 0, h: -10 * k } }); } },
        { d: 9.4, acao: true, per: .62, t1: "Suba e desça as mãos: tchauzinho", t2: "Só o punho mexe. O braço fica parado.", p: function (x) { var o = onda(x, .62); return base({ incl: 20, pN: [-8, 14], pF: [-8, 14], bN: { a: 40, f: 0, h: -10 - 32 * o }, esf: o }); } },
        { d: 3, erro: "cotovelo", t1: "Cuidado: não dobre os cotovelos", t2: "Braço esticado o tempo todo.", p: function () { return base({ incl: 20, pN: [-8, 14], pF: [-8, 14], bN: { a: 30, f: -40, h: -10 } }); } },
        { d: 3, t1: "Volte devagar e solte o ar", t2: "Endireite o tronco. Isso é 1 série.", p: function (x, k) { var j = suave(k / .8); return base({ incl: 20 * (1 - j), pN: [-8 * (1 - j), 14 * (1 - j)], pF: [-8 * (1 - j), 14 * (1 - j)], bN: { a: 40 * (1 - j), f: 0, h: 0 } }); } }
      ]
    },
    coice: {
      nome: "Coice com garrafa", vista: "perfil", cam: [44, 30, .6], zoom: "auto", trilha: { parte: "mao", per: 1.6, rotulos: ["COMEÇA AQUI", "ESTICA ATÉ AQUI"] }, props: [["quadro"]], reps: 12, garrafa: true,
      passos: [
        { d: 3, t1: "Incline o tronco pra frente, costas retas", t2: "Joelhos levemente dobrados.", p: function (x, k) { var j = suave(k / .7); return base({ incl: 45 * j, Y: 292 + 14 * j, pN: [-22 * j, 40 * j], pF: [-22 * j, 40 * j], gar: true }); } },
        { d: 3, t1: "Cotovelos lá atrás, colados na cintura", t2: "Antebraço solto pra baixo, com a garrafa.", p: function (x, k) { var j = suave(k / .7); return base({ incl: 45, Y: 306, pN: [-22, 40], pF: [-22, 40], bN: { a: 50 * j, f: -95 * j, h: 0 }, gar: true }); } },
        { d: 10, acao: true, per: 1.6, t1: "Estique o antebraço pra trás e volte", t2: "Só o antebraço mexe. O cotovelo fica parado.", p: function (x) { var o = onda(x, 1.6); return base({ incl: 45, Y: 306, pN: [-22, 40], pF: [-22, 40], bN: { a: 50, f: -95 + 95 * o, h: 8 * o }, esf: o, gar: true }); } },
        { d: 3, erro: "cotovelo", t1: "Cuidado: o cotovelo não desce", t2: "Se ele cair, o tríceps não trabalha.", p: function () { return base({ incl: 45, Y: 306, pN: [-22, 40], pF: [-22, 40], bN: { a: 8, f: -40, h: 0 }, gar: true }); } },
        { d: 3, t1: "Solte os braços e suba o tronco devagar", t2: "Isso é 1 série. Descanse e repita.", p: function (x, k) { var j = suave(k / .8); return base({ incl: 45 * (1 - j), Y: 306 - 14 * j, pN: [-22 * (1 - j), 40 * (1 - j)], pF: [-22 * (1 - j), 40 * (1 - j)], bN: { a: 50 * (1 - j), f: -95 * (1 - j), h: 0 }, gar: true }); } }
      ]
    },
    extensao: {
      nome: "Extensão acima da cabeça", vista: "perfil", cam: [62, 86, .62], props: [["quadro"]], reps: 12, garrafa: true,
      passos: [
        { d: 3, t1: "Segure a garrafa com as duas mãos", t2: "Em pé, abdômen firme.", p: function () { return base({ bN: { a: -25, f: -100, h: 0 }, gar: true }); } },
        { d: 3, t1: "Leve a garrafa acima da cabeça", t2: "Braços esticados, cotovelos perto das orelhas.", p: function (x, k) { var j = suave(k / .8); return base({ bN: { a: mix(-25, -178, j), f: mix(-100, 0, j), h: 0 }, gar: true }); } },
        { d: 10, acao: true, per: 2, t1: "Desça a garrafa atrás da cabeça e suba", t2: "Só o antebraço mexe. Cotovelos pro teto.", p: function (x) { var o = onda(x + 1.2, 2); return base({ bN: { a: -172, f: -150 * (1 - o), h: 0 }, esf: o, gar: true }); } },
        { d: 3, erro: "cotovelo", t1: "Cuidado: não abra os cotovelos", t2: "E não arqueie as costas.", p: function () { return base({ incl: -10, bN: { a: -140, f: -110, h: 0 }, gar: true }); } },
        { d: 3, t1: "Desça a garrafa na frente do corpo", t2: "Devagar. Isso é 1 série.", p: function (x, k) { var j = suave(k / .8); return base({ bN: { a: mix(-178, -25, j), f: mix(0, -100, j), h: 0 }, gar: true }); } }
      ]
    },
    rosca: {
      nome: "Rosca com garrafa", vista: "perfil", cam: [44, 4, .62], props: [["quadro"]], reps: 12, garrafa: true, semTriceps: true,
      passos: [
        { d: 3, t1: "Em pé, uma garrafa em cada mão", t2: "Braços esticados do lado do corpo.", p: function () { return base({ gar: true }); } },
        { d: 3, t1: "Cotovelos colados no corpo", t2: "Eles não saem do lugar.", p: function () { return base({ gar: true, bN: { a: 4, f: 0, h: 0 } }); } },
        { d: 10, acao: true, per: 1.8, t1: "Dobre trazendo a garrafa até o ombro", t2: "E desça devagar, sem soltar o braço.", p: function (x) { var o = onda(x, 1.8); return base({ gar: true, bN: { a: 4, f: -140 * o, h: -10 * o } }); } },
        { d: 3, erro: "quadril", t1: "Cuidado: não balance o corpo", t2: "Quem levanta a garrafa é o braço.", p: function (x) { var o = (Math.sin(x * 4) + 1) / 2; return base({ incl: -14 * o, gar: true, bN: { a: -20 * o, f: -120, h: 0 } }); } },
        { d: 3, t1: "Solte os braços devagar", t2: "Isso é 1 série. Descanse e repita.", p: function () { return base({ gar: true }); } }
      ]
    },
    parede: {
      nome: "Flexão na parede", vista: "perfil", cam: [64, 18, .58], zoom: "auto", trilha: { parte: "ombro", per: 2.2, rotulos: ["INÍCIO", "PEITO NA PAREDE"], lados: [-1, 1], alturas: [-36, 14] }, reps: 10,
      ini: function (ex) {
        var F = [200, 600], R0 = 12;
        function pe(R) { var v = rot([0, -298], R); return [F[0] + v[0], F[1] + v[1]]; }
        var q0 = pe(R0), S0 = ombro(base({ X: q0[0], Y: q0[1], R: R0 }));
        ex.H = [S0[0] + 214, S0[1] + 18]; ex.pe = pe; ex.props = [["parede", ex.H[0] + 12]];
      },
      passos: [
        { d: 3, t1: "De frente pra parede, um passo de distância", t2: "Pés afastados na largura do quadril.", p: function (x, k, ex) { var q = ex.pe(0); return base({ X: q[0], Y: q[1] }); } },
        { d: 3, t1: "Mãos na parede, na altura do peito", t2: "Braços esticados, corpo em linha reta.", p: function (x, k, ex) { var j = suave(k / .8), R = 12 * j, q = ex.pe(R), p = base({ X: q[0], Y: q[1], R: R }); p.bN = mixB({ a: 0, f: 0, h: 0 }, bracoIK(p, ex.H, -1), j); p.bF = mixB({ a: 0, f: 0, h: 0 }, bracoIK(p, ex.H, -1, true), j); return p; } },
        { d: 10, acao: true, per: 2.2, t1: "Dobre os cotovelos e leve o peito à parede", t2: "Cotovelos pra trás. Empurre e volte.", p: function (x, k, ex) { var o = onda(x, 2.2), R = 12 + 13 * o, q = ex.pe(R), p = base({ X: q[0], Y: q[1], R: R, esf: o }); p.bN = bracoIK(p, ex.H, -1); p.bF = bracoIK(p, ex.H, -1, true); return p; } },
        { d: 3, erro: "quadril", t1: "Cuidado: o quadril não fica pra trás", t2: "Corpo reto como uma tábua.", p: function (x, k, ex) { var q = ex.pe(16), p = base({ X: q[0] - 26, Y: q[1] + 8, R: 16, incl: 30 }); p.bN = bracoIK(p, ex.H, -1); p.bF = bracoIK(p, ex.H, -1, true); return p; } },
        { d: 3, t1: "Empurre a parede e volte a ficar em pé", t2: "Solte o ar no esforço. Isso é 1 série.", p: function (x, k, ex) { var j = 1 - suave(k / .8), R = 12 * j, q = ex.pe(R), p = base({ X: q[0], Y: q[1], R: R }); p.bN = mixB({ a: 0, f: 0, h: 0 }, bracoIK(p, ex.H, -1), j); p.bF = mixB({ a: 0, f: 0, h: 0 }, bracoIK(p, ex.H, -1, true), j); return p; } }
      ]
    },
    cadeira: {
      nome: "Tríceps na cadeira", vista: "perfil", cam: [40, -14, .64], props: [["cadeira"]], reps: 8,
      ini: function (ex) { ex.H = [160, 412]; ex.F = [392, 604]; },
      passos: [
        { d: 3, t1: "Sente na ponta de uma cadeira firme", t2: "Mãos na borda do assento, do lado do quadril.", p: function (x, k, ex) { return cadPose(ex, 150, 392, 0); } },
        { d: 3, t1: "Tire o quadril da cadeira e estique os braços", t2: "Joelhos dobrados, pés firmes no chão.", p: function (x, k, ex) { var j = suave(k / .8); return cadPose(ex, mix(150, 192, j), mix(392, 338, j), 0); } },
        { d: 10, acao: true, per: 2.4, t1: "Dobre os cotovelos e desça o quadril", t2: "Só 5 a 10 cm. Suba esticando os braços.", p: function (x, k, ex) { var o = onda(x, 2.4); return cadPose(ex, 192, 338 + 50 * (1 - o), 1 - o); } },
        { d: 3, erro: "ombro", t1: "Cuidado: não desça demais", t2: "Se sentir o ombro, pare e troque pelo coice.", p: function (x, k, ex) { return cadPose(ex, 192, 430, 0); } },
        { d: 3, t1: "Sente de volta devagar", t2: "Isso é 1 série. Descanse e repita.", p: function (x, k, ex) { var j = suave(k / .8); return cadPose(ex, mix(192, 150, j), mix(338, 392, j), 0); } }
      ]
    },
    prancha: {
      nome: "Prancha com toque no ombro", vista: "perfil", cam: [-6, -128, .7], props: [["tapete"]], reps: 8,
      ini: function (ex) {
        var F = [70, 598], sl = Math.asin(196 / 428) / RAD, R = 90 - sl, up = [Math.sin(R * RAD), -Math.cos(R * RAD)];
        ex.Q = [F[0] + up[0] * 298, F[1] + up[1] * 298]; ex.R = R; ex.F = F;
        var S = ombro(base({ X: ex.Q[0], Y: ex.Q[1], R: R })); ex.H = [S[0] + 6, PISO - 14]; ex.HF = [S[0] - 14, PISO - 18];
      },
      passos: [
        { d: 3, t1: "Mãos no chão, embaixo dos ombros", t2: "Pontas dos pés no chão, corpo em linha reta.", p: function (x, k, ex) { return pranchaPose(ex, 0, 0); } },
        { d: 3, t1: "Firme o abdômen", t2: "Quadril alinhado: nem pra cima, nem pra baixo.", p: function (x, k, ex) { return pranchaPose(ex, 0, 0); } },
        { d: 10, acao: true, per: 2.4, t1: "Tire uma mão e toque o ombro oposto", t2: "Volte e troque de mão. Quadril parado.", p: function (x, k, ex) { var n = Math.floor(x / 2.4), o = onda(x, 2.4); return pranchaPose(ex, n % 2 ? 0 : o, n % 2 ? o : 0); } },
        { d: 3, erro: "quadril", t1: "Cuidado: o quadril não pode cair", t2: "Se cansar, apoie os joelhos no chão.", p: function (x, k, ex) { var p = pranchaPose(ex, 0, 0); p.Y += 22; p.R -= 4; p.bN = bracoIK(p, ex.H, 1); p.bF = bracoIK(p, ex.HF, 1, true); return p; } },
        { d: 3, t1: "Apoie os joelhos e descanse", t2: "Isso é 1 série. Respire.", p: function (x, k, ex) { return pranchaPose(ex, 0, 0); } }
      ]
    }
  };
  function cadPose(ex, X, Y, esf) {
    var p = base({ X: X, Y: Y, incl: -4, esf: esf });
    p.bN = bracoIK(p, ex.H, -1); p.bF = bracoIK(p, [ex.H[0] - 16, ex.H[1] - 4], -1, true);
    p.pN = pernaIK(p, ex.F, -1); p.pF = pernaIK(p, [ex.F[0] - 18, ex.F[1] - 4], -1, true);
    return p;
  }
  function pranchaPose(ex, tN, tF) {
    var p = base({ X: ex.Q[0], Y: ex.Q[1], R: ex.R, esf: Math.max(tN, tF) });
    var apoioN = bracoIK(p, ex.H, 1), apoioF = bracoIK(p, ex.HF, 1, true), toque = { a: -40, f: -135, h: 0 };
    p.bN = mixB(apoioN, toque, tN); p.bF = mixB(apoioF, toque, tF);
    return p;
  }

  /* ---------- vista de frente (Personagem) ---------- */
  var FRENTE = {
    circulos: { nome: "Círculos de braço", reps: 10, passos: [
      { d: 3, pose: "repouso", t1: "Em pé, braços relaxados", t2: "Pés afastados na largura do quadril." },
      { d: 3, pose: "abertos", t1: "Abra os braços na altura dos ombros", t2: "Braços esticados, palmas pra baixo." },
      { d: 10.5, pose: "circulos", acao: true, per: 1.047, t1: "Faça círculos pequenos pra trás", t2: "Do tamanho de uma laranja. Sem parar." },
      { d: 3, pose: "comemorar", erro: true, t1: "Cuidado: não suba os ombros", t2: "Ombros longe das orelhas." },
      { d: 3, pose: "repouso", t1: "Desça os braços devagar", t2: "Isso é 1 série. Respire." } ] },
    lateral: { nome: "Elevação lateral", reps: 10, garrafa: true, passos: [
      { d: 3, pose: "repouso", t1: "Em pé, uma garrafa em cada mão", t2: "Braços do lado do corpo." },
      { d: 10.5, pose: "lateral", acao: true, per: 2.618, t1: "Suba os braços pelos lados até o ombro", t2: "Suba devagar e desça mais devagar ainda." },
      { d: 3, pose: "desCima", erro: true, t1: "Cuidado: não passe da altura do ombro", t2: "E não balance o corpo." },
      { d: 3, pose: "repouso", t1: "Solte os braços", t2: "Isso é 1 série. Descanse e repita." } ] },
    desenv: { nome: "Desenvolvimento", reps: 10, garrafa: true, passos: [
      { d: 3, pose: "desOmbros", t1: "Garrafas na altura dos ombros", t2: "Cotovelos abertos, abaixo das mãos." },
      { d: 10.5, pose: "desenvolvimento", acao: true, per: 2.618, t1: "Empurre pra cima até esticar e volte", t2: "Volte até a altura do ombro, devagar." },
      { d: 3, pose: "desCima", erro: true, t1: "Cuidado: não trave os cotovelos lá em cima", t2: "Braço quase esticado, sem estalar." },
      { d: 3, pose: "repouso", t1: "Desça os braços devagar", t2: "Isso é 1 série. Descanse e repita." } ] },
    abraco: { nome: "Abraço deitada", reps: 10, garrafa: true, deitada: true, passos: [
      { d: 3, pose: "abertos", t1: "Deitada de barriga pra cima", t2: "Braços abertos no chão, uma garrafa em cada mão." },
      { d: 11.5, pose: "abraco", acao: true, per: 2.856, t1: "Feche os braços acima do peito", t2: "Como um abraço. Abra de novo devagar." },
      { d: 3, pose: "comemorar", erro: true, t1: "Cuidado: cotovelos levemente dobrados", t2: "Não trave os braços esticados." },
      { d: 3, pose: "abertos", t1: "Descanse os braços no chão", t2: "Isso é 1 série. Respire." } ] }
  };

  /* ---------- estilos do player ---------- */
  function estilos() {
    if (document.getElementById("aula-css")) return;
    var st = document.createElement("style"); st.id = "aula-css";
    st.textContent =
      ".aula-x[hidden],.aula-cont[hidden]{display:none!important}" +
      ".aula-palco{position:relative;width:100%;aspect-ratio:1/1;overflow:hidden;background:#DCEBD8}" +
      ".aula-palco>.aula-svg,.aula-palco>.aula-frente{position:absolute;inset:0;width:100%;height:100%}" +
      ".aula-frente{display:grid;place-items:center}.aula-frente svg{height:112%;width:auto;max-width:none;transform:translateY(4%)}" +
      ".aula-frente.deitada{background:#EBE1D2}.aula-frente.deitada::before{content:'';position:absolute;inset:14% 6%;border-radius:22px;background:#f3c9cf}" +
      ".aula-frente.deitada svg{position:relative;height:auto;width:118%;transform:rotate(-90deg)}" +
      ".aula-frente.espelho svg{transform:translateY(4%) scaleX(-1)}.aula-frente.deitada.espelho svg{transform:rotate(-90deg) scaleY(-1)}" +
      ".aula-cont{position:absolute;right:10px;top:10px;background:#2a1d1f;color:#fff8ef;border-radius:999px;padding:7px 13px;font:800 14px Inter,Arial,sans-serif;font-variant-numeric:tabular-nums}" +
      ".aula-x{position:absolute;left:50%;top:44%;transform:translate(-50%,-50%);width:52px;height:52px;border-radius:50%;background:#c43b3b;color:#fff;font:800 26px Inter,Arial,sans-serif;display:grid;place-items:center;box-shadow:0 6px 16px rgba(196,59,59,.35)}" +
      ".aula-leg{display:grid;grid-template-columns:70px 1fr;gap:12px;align-items:center;background:#2a1d1f;color:#fff8ef;padding:12px;position:relative}" +
      ".aula-leg.erro{background:#5a1f25}" +
      ".aula-passo{background:#b08d57;border-radius:12px;text-align:center;padding:6px 0}.aula-passo small{display:block;font:800 10px Inter,Arial,sans-serif;letter-spacing:.14em}.aula-passo b{font:800 22px Inter,Arial,sans-serif}" +
      ".aula-leg .l1{display:block;font:800 14.5px/1.25 Inter,Arial,sans-serif}.aula-leg .l2{display:block;font:500 13px/1.3 Inter,Arial,sans-serif;color:#f3d9dd;margin-top:2px}" +
      ".aula-dots{position:absolute;right:12px;top:8px;display:flex;gap:5px}.aula-dots i{width:7px;height:7px;border-radius:50%;background:#fff8ef;opacity:.3}.aula-dots i.on{opacity:1}.aula-dots i.ok{opacity:.65}";
    document.head.appendChild(st);
  }

  function legendaHTML(n) {
    var dots = ""; for (var i = 0; i < n; i++) dots += "<i></i>";
    return '<div class="aula-leg"><div class="aula-passo"><small>PASSO</small><b class="ln">1/' + n + '</b></div><div><b class="l1"></b><span class="l2"></span></div><div class="aula-dots">' + dots + "</div></div>";
  }
  function controlesHTML() {
    return '<div class="det-ctrl"><button type="button" data-c="ant" aria-label="Passo anterior">◀</button><button type="button" data-c="pausa" aria-label="Pausar">❚❚</button>' +
      '<button type="button" data-c="prox" aria-label="Próximo passo">▶</button><button type="button" data-c="lado" class="lado">⇆ Lado esquerdo</button></div>';
  }

  /* enquadramento automático: junta ombro, cotovelo, mão, quadril e cabeça ao longo do movimento */
  function parteMundo(p, parte) {
    var S = ombro(p), T = p.R + p.incl, du = dir(T + p.bN.a), E = [S[0] + du[0] * L1, S[1] + du[1] * L1];
    if (parte === "ombro") return S;
    if (parte === "cotovelo") return E;
    if (parte === "cabeca") { var dc = dir(T + 180); return [S[0] + dc[0] * 120, S[1] + dc[1] * 120]; }
    if (parte === "quadril") return [p.X, p.Y];
    var df = dir(T + p.bN.a + p.bN.f); return [E[0] + df[0] * 108, E[1] + df[1] * 108];
  }
  function autoZoom(ex) {
    var ps = ex.passos.filter(function (q) { return q.acao; })[0], xs = [], ys = [];
    for (var i = 0; i <= 12; i++) {
      var p = ps.p(ps.per * i / 12, 0, ex);
      ["ombro", "cotovelo", "mao", "quadril", "cabeca"].forEach(function (k) { var q = parteMundo(p, k); xs.push(q[0]); ys.push(q[1]); });
    }
    var x0 = Math.min.apply(0, xs) - 60, x1 = Math.max.apply(0, xs) + 60, y0 = Math.min.apply(0, ys) - 50, y1 = Math.max.apply(0, ys) + 50;
    var sc = Math.min(1.25, 380 / (x1 - x0), 360 / (y1 - y0));
    return [200 - (x0 + x1) / 2 * sc, 205 - (y0 + y1) / 2 * sc, sc];
  }

  /* ---------- motor ---------- */
  function criar(el, id) {
    estilos();
    var ex = AULAS[id] || FRENTE[id], frente = !AULAS[id];
    if (ex.ini && !ex._ok) { ex.ini(ex); ex._ok = true; }
    if (ex.zoom === "auto") ex.zoom = autoZoom(ex);
    var P = ex.passos, TOTAL = P.reduce(function (s, p) { return s + p.d; }, 0);
    el.innerHTML = '<div class="aula-palco">' + (frente ? '<div class="aula-frente' + (ex.deitada ? " deitada" : "") + '"></div>' : cenaPerfil(ex)) +
      '<span class="aula-cont" hidden></span><span class="aula-x" hidden>✕</span></div>' + legendaHTML(P.length) + controlesHTML();
    var $ = function (s) { return el.querySelector(s); };
    var cont = $(".aula-cont"), xErro = $(".aula-x"), leg = $(".aula-leg"), ln = $(".ln"), l1 = $(".l1"), l2 = $(".l2"), dots = el.querySelectorAll(".aula-dots i");
    var tv = 0, pausado = false, passoAnt = -1, nAnt = -1, tAnt = performance.now(), espelho = false;
    function inicio(i) { var s = 0; for (var k = 0; k < i; k++) s += P[k].d; return s; }
    function qual(t) { var s = 0; for (var i = 0; i < P.length; i++) { if (t < s + P[i].d) return { i: i, x: t - s, k: (t - s) / P[i].d }; s += P[i].d; } return { i: 0, x: 0, k: 0 }; }

    var boneca = null, rig = null;
    if (frente) {
      boneca = Personagem.criar($(".aula-frente"), { cenario: !ex.deitada });
    } else {
      var svg = el.querySelector("svg");
      function seg(cls) { var g = svg.querySelector("." + cls); return g && { u: g.querySelector(".seg-u"), f: g.querySelector(".seg-f"), m: g.querySelector(".seg-m"), tri: g.querySelector(".tri"), forma: g.querySelector(".tri-forma"), gar: g.querySelector(".gar") }; }
      function pernaRig(cls) { var g = svg.querySelector("." + cls); return { c: g.querySelector(".coxa"), j: g.querySelector(".joelho") }; }
      rig = { fig: svg.querySelector(".fig"), tronco: svg.querySelector(".tronco"), bN: seg("bN"), bF: seg("bF"), pN: pernaRig("pernaN"), pF: pernaRig("pernaF"),
        pNg: svg.querySelector(".pN"), pFg: svg.querySelector(".pF"), olho: svg.querySelector(".olho"), boca: svg.querySelector(".boca"), sobr: svg.querySelector(".sobr"), boch: svg.querySelector(".boch"),
        bNw: svg.querySelector(".bN-wrap"), tr: svg.querySelector(".trilha"), trP: svg.querySelector(".tr-p"), trA: svg.querySelector(".tr-a"), trB: svg.querySelector(".tr-b"), trLa: svg.querySelector(".tr-la"), trLb: svg.querySelector(".tr-lb"),
        erro: svg.querySelector(".marca-erro"), rt: svg.querySelector(".rot-tri"), rtl: svg.querySelector(".rt-l"), rtp: svg.querySelector(".rt-p"), rtr: svg.querySelector(".rt-r"), rtt: svg.querySelector(".rt-t"), cena: svg.querySelector("#cena"), svg: svg };
    }

    function pontoParte(p, parte) {
      var S = ombro(p), T = p.R + p.incl, du = dir(T + p.bN.a), E = [S[0] + du[0] * L1, S[1] + du[1] * L1];
      if (parte === "ombro") return S;
      if (parte === "cotovelo") return E;
      var df = dir(T + p.bN.a + p.bN.f); return [E[0] + df[0] * 108, E[1] + df[1] * 108];
    }
    function desenhaTrilha(ex, ps) {
      var tr = ex.trilha, pts = [];
      for (var i = 0; i <= 14; i++) pts.push(pontoParte(ps.p(tr.per * .4 * i / 14, 0, ex), tr.parte));
      var d = "M" + pts.map(function (q) { return q[0].toFixed(1) + "," + q[1].toFixed(1); }).join(" L");
      rig.trP.setAttribute("d", d);
      var A = pts[0], B = pts[pts.length - 1], esc = 1 / (ex.zoom || ex.cam)[2];
      rig.trA.setAttribute("cx", A[0]); rig.trA.setAttribute("cy", A[1]); rig.trB.setAttribute("cx", B[0]); rig.trB.setAttribute("cy", B[1]);
      [[rig.trLa, A, tr.rotulos[0]], [rig.trLb, B, tr.rotulos[1]]].forEach(function (x, k) {
        var g = x[0], t = g.querySelector("text"), r = g.querySelector("rect"), w = (x[2].length * 8.6 + 22) * esc;
        t.textContent = x[2];
        var ld = (tr.lados || [1, 1])[k], al = (tr.alturas || [-36, 10])[k], ox = ld > 0 ? 14 * esc : -w - 14 * esc, oy = al * esc;
        r.setAttribute("x", (x[1][0] + ox).toFixed(1)); r.setAttribute("y", (x[1][1] + oy).toFixed(1)); r.setAttribute("width", w.toFixed(1));
        t.setAttribute("x", (x[1][0] + ox + w / 2).toFixed(1)); t.setAttribute("y", (x[1][1] + oy + 18 * esc).toFixed(1));
      });
    }
    function aplicaBraco(S, b, esf, gar, tri) {
      S.u.setAttribute("transform", "rotate(" + b.a.toFixed(2) + ")");
      S.f.setAttribute("transform", "translate(0,112) rotate(" + b.f.toFixed(2) + ")");
      S.m.setAttribute("transform", "translate(0,92) rotate(" + (b.h || 0).toFixed(2) + ")");
      S.forma.setAttribute("transform", "translate(" + (-2 * esf).toFixed(2) + ",0) scale(" + (1 + .14 * esf).toFixed(3) + ",1)");
      S.tri.setAttribute("opacity", tri.toFixed(2));
      S.gar.setAttribute("opacity", gar ? 1 : 0);
    }
    function aplicaPerna(Lg, pp) {
      Lg.c.setAttribute("transform", "rotate(" + pp[0].toFixed(2) + ")");
      Lg.j.setAttribute("transform", "translate(0," + COXA + ") rotate(" + pp[1].toFixed(2) + ")");
    }
    // posição de mundo do cotovelo do braço da frente (para o rótulo e o X de erro)
    function pontoMundo(p, qual) {
      var S = ombro(p), T = p.R + p.incl, du = dir(T + p.bN.a);
      var E = [S[0] + du[0] * L1, S[1] + du[1] * L1];
      if (qual === "cotovelo") return E;
      if (qual === "ombro") return S;
      if (qual === "quadril") return [p.X, p.Y];
      return [S[0] + du[0] * 56, S[1] + du[1] * 56];
    }

    function mostraPasso(i) {
      var p = P[i];
      ln.textContent = (i + 1) + "/" + P.length; l1.textContent = p.t1; l2.textContent = p.t2;
      leg.classList.toggle("erro", !!p.erro);
      dots.forEach(function (d, k) { d.className = k === i ? "on" : k < i ? "ok" : ""; });
      cont.hidden = !p.acao;
      if (frente) {
        boneca.pose(p.pose, { garrafa: !!ex.garrafa });
        boneca.expressao(p.erro ? "esforco" : p.acao ? "esforco" : "feliz");
        boneca.destacar(!!p.acao && !ex.semTriceps);
        xErro.hidden = !p.erro;
      }
    }

    (function q(agora) {
      if (!document.body.contains(el.firstChild)) return;
      var dt = Math.min(.05, (agora - tAnt) / 1000); tAnt = agora;
      if (!pausado) tv += dt;
      var Q = qual(tv % TOTAL), ps = P[Q.i];
      // primeira repetição em câmera lenta para ela ver o movimento
      var lenta = false;
      if (ps.acao && ex.trilha) { var per = ps.per; if (Q.x < per * 2) { Q = { i: Q.i, k: Q.k, x: Q.x / 2 }; lenta = true; } else Q = { i: Q.i, k: Q.k, x: Q.x - per }; }

      if (Q.i !== passoAnt) { mostraPasso(Q.i); passoAnt = Q.i; nAnt = -1; el.__lenta = null; }
      if (ps.acao && ex.trilha && lenta !== el.__lenta) { el.__lenta = lenta; l2.textContent = lenta ? "🐢 Primeira em câmera lenta: siga a seta." : ps.t2; }
      if (ps.acao) { var n = Math.min(ex.reps, Math.floor(Q.x / ps.per) + 1); if (n !== nAnt) { cont.textContent = "repetição " + n; nAnt = n; } }

      if (!frente) {
        var p = ps.p(Q.x, Q.k, ex);
        rig.fig.setAttribute("transform", "translate(" + p.X.toFixed(1) + "," + p.Y.toFixed(1) + ") rotate(" + p.R.toFixed(2) + ")");
        var resp = Math.sin(agora / 700) * .8;
        rig.tronco.setAttribute("transform", "rotate(" + p.incl.toFixed(2) + ") translate(0," + resp.toFixed(2) + ")");
        aplicaPerna(rig.pN, p.pN); aplicaPerna(rig.pF, p.pF || p.pN);
        var tri = ex.semTriceps ? 0 : ps.acao ? .3 + .7 * p.esf : (ps.erro ? .2 : .12);
        aplicaBraco(rig.bN, p.bN, p.esf, p.gar, tri); aplicaBraco(rig.bF, p.bF || p.bN, p.esf, p.gar, tri * .8);
        // rosto
        var ciclo = (agora % 3600) / 3600, pisca = ciclo > .96 ? Math.sin((ciclo - .96) / .04 * Math.PI) : 0;
        rig.olho.setAttribute("transform", "translate(0," + (84 * pisca * .85).toFixed(2) + ") scale(1," + (1 - pisca * .85).toFixed(3) + ")");
        var e = p.esf;
        rig.boca.setAttribute("d", "M" + (240 + e * 2) + ",106 Q245," + (109 - e * 4).toFixed(1) + " " + (249 - e) + "," + (104 + e).toFixed(1));
        rig.sobr.setAttribute("d", "M230," + (74 - e).toFixed(1) + " Q237," + (71 + e * 1.5).toFixed(1) + " 244," + (74 + e).toFixed(1));
        rig.boch.setAttribute("opacity", (.3 + .25 * e).toFixed(2));
        // X de erro e rótulo do tríceps
        if (ps.erro) { var pe = pontoMundo(p, ps.erro); var ee = 1 / (ex.zoom || ex.cam)[2]; rig.erro.setAttribute("transform", "translate(" + (pe[0] - 46 * ee).toFixed(1) + "," + (pe[1] - 6 * ee).toFixed(1) + ") scale(" + ee.toFixed(2) + ")"); rig.erro.setAttribute("opacity", (.6 + .4 * Math.abs(Math.sin(agora / 300))).toFixed(2)); }
        else rig.erro.setAttribute("opacity", 0);
        if (rig.bNw) rig.bNw.setAttribute("filter", ps.acao || ps.erro ? "url(#aContorno)" : "");
        if (ex.trilha && rig.tr) {
          rig.tr.setAttribute("opacity", ps.acao ? 1 : 0);
          if (ps.acao && !el.__trOk) { desenhaTrilha(ex, ps); el.__trOk = true; }
        }
        if (ps.acao && !ex.semTriceps && !ex.trilha) {
          var ez = 1 / (ex.zoom || ex.cam)[2], pt = pontoMundo(p, "tri"), lx = pt[0] - 150 * ez, ly = pt[1] - 70 * ez;
          rig.rt.setAttribute("opacity", 1);
          rig.rtl.setAttribute("x1", pt[0].toFixed(1)); rig.rtl.setAttribute("y1", pt[1].toFixed(1)); rig.rtl.setAttribute("x2", lx + 46 * ez); rig.rtl.setAttribute("y2", ly + 15 * ez);
          rig.rtp.setAttribute("cx", pt[0].toFixed(1)); rig.rtp.setAttribute("cy", pt[1].toFixed(1));
          rig.rtr.setAttribute("x", lx); rig.rtr.setAttribute("y", ly); rig.rtt.setAttribute("x", lx + 46 * ez); rig.rtt.setAttribute("y", ly + 20 * ez);
        } else rig.rt.setAttribute("opacity", 0);
      }
      requestAnimationFrame(q);
    })(tAnt);

    // controles
    var bPausa = $('[data-c="pausa"]'), bLado = $('[data-c="lado"]');
    $(".det-ctrl").addEventListener("click", function (ev) {
      var b = ev.target.closest("[data-c]"); if (!b) return;
      var i = qual(tv % TOTAL).i, k = b.dataset.c;
      if (k === "ant") tv = inicio((i - 1 + P.length) % P.length) + .01;
      if (k === "prox") tv = inicio((i + 1) % P.length) + .01;
      if (k === "pausa") { pausado = !pausado; bPausa.textContent = pausado ? "▶︎ Continuar" : "❚❚"; bPausa.setAttribute("aria-label", pausado ? "Continuar" : "Pausar"); }
      if (k === "lado") {
        espelho = !espelho;
        if (frente) $(".aula-frente").classList.toggle("espelho", espelho);
        else { rig.svg.classList.toggle("espelho", espelho); rig.cena.setAttribute("transform", espelho ? "translate(400,0) scale(-1,1)" : ""); }
        bLado.textContent = espelho ? "⇆ Lado direito" : "⇆ Lado esquerdo";
      }
    });
  }

  window.Aulas = { tem: function (id) { return !!(AULAS[id] || FRENTE[id]); }, criar: criar };
})();
