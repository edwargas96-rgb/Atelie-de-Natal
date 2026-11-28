/* Animações detalhadas (close, de perfil) para a pessoa entender o movimento.
   Detalhe.tem(id) diz se o exercício tem versão detalhada;
   Detalhe.criar(elemento, id) desenha e anima. */
(function () {
  var C = {
    pele: "#E8A066", peleSombra: "#D68A52", peleLuz: "#F0B47E",
    cabelo: "#5A2E22", cabeloLuz: "#74402F", top: "#E6939B", topSombra: "#D67F88",
    legging: "#82323F", olho: "#3A2118", boca: "#C8505A",
    parede: "#DCEBD8", paredeEsc: "#C9DBC4", ouro: "#B08D57", vinho: "#6e2a35", destaque: "#E0405E", tinta: "#2a1d1f"
  };

  function capsula(x, y1, y2, w1, w2) { // vertical, de y1 até y2, centrada em x
    var a = w1 / 2, b = w2 / 2;
    return "M" + (x - a) + "," + y1 + " L" + (x - b) + "," + y2 + " A" + b + "," + b + " 0 0 0 " + (x + b) + "," + y2 +
      " L" + (x + a) + "," + y1 + " A" + a + "," + a + " 0 0 0 " + (x - a) + "," + y1 + "Z";
  }

  // Braço de perfil (ela olha para a direita; "pra trás" = esquerda). Origem no ombro.
  function braco(id, fantasma) {
    var f = fantasma ? ' fill="none" stroke="' + C.ouro + '" stroke-width="2" stroke-dasharray="5 5" opacity=".7"' : "";
    var pele = fantasma ? f : ' fill="url(#dPele)"';
    return '<g id="' + id + '">' +
      '<path d="' + capsula(0, 0, 112, 44, 34) + '"' + pele + "/>" +
      '<path d="' + capsula(0, 108, 204, 33, 26) + '"' + pele + "/>" +
      // mão: palma virada para trás (lado esquerdo), polegar à frente
      '<ellipse cx="-2" cy="226" rx="15" ry="25"' + (fantasma ? f : ' fill="' + C.pele + '"') + "/>" +
      (fantasma ? "" :
        '<ellipse cx="11" cy="214" rx="6" ry="13" transform="rotate(-18 11 214)" fill="' + C.peleSombra + '"/>' +
        '<ellipse cx="-8" cy="228" rx="7" ry="16" fill="' + C.peleLuz + '" opacity=".9"/>' +
        '<path d="M-14,104 Q0,98 14,104" stroke="' + C.peleSombra + '" stroke-width="3" fill="none" opacity=".6" stroke-linecap="round"/>' +
        '<ellipse class="tri" cx="-12" cy="56" rx="13" ry="40" fill="url(#dBrilho)" opacity=".8"/>') +
      "</g>";
  }

  function pulsinho() {
    return '<svg class="detalhe" viewBox="0 0 400 400" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Pulsinhos pra trás, vista de lado: braço esticado, pulsando para trás">' +
      '<defs>' +
        '<linearGradient id="dPele" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + C.peleLuz + '"/><stop offset=".5" stop-color="' + C.pele + '"/><stop offset="1" stop-color="' + C.peleSombra + '"/></linearGradient>' +
        '<linearGradient id="dTop" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#EEA6AD"/><stop offset="1" stop-color="' + C.topSombra + '"/></linearGradient>' +
        '<radialGradient id="dBrilho"><stop offset="0" stop-color="' + C.destaque + '" stop-opacity="1"/><stop offset=".65" stop-color="' + C.destaque + '" stop-opacity=".7"/><stop offset="1" stop-color="' + C.destaque + '" stop-opacity="0"/></radialGradient>' +
        '<marker id="dSeta" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="' + C.vinho + '"/></marker>' +
      "</defs>" +
      // cenário: parede verde e piso (fora do zoom), resto enquadrado para caber a mão inteira
      '<rect width="400" height="400" fill="' + C.parede + '"/><rect x="0" y="300" width="400" height="100" fill="#EBE1D2"/>' +
      '<g transform="translate(18,-32) scale(.9)">' +
      '<rect x="-40" y="330" width="480" height="0" fill="none"/>' +
      '<rect x="300" y="40" width="70" height="88" rx="6" fill="#F7F1EA" stroke="' + C.ouro + '" stroke-width="4"/>' +
      '<path d="M318,104 Q335,70 352,104" fill="none" stroke="#E59AA6" stroke-width="5" stroke-linecap="round"/>' +
      // corpo (de perfil, olhando para a direita)
      '<g id="corpo">' +
        '<path d="M150,330 Q150,300 160,290 L252,290 Q266,305 264,330 L264,400 L150,400 Z" fill="' + C.legging + '"/>' +
        '<path d="M168,148 Q205,136 236,150 Q262,176 258,214 Q252,246 256,292 L156,292 Q152,240 160,200 Q164,166 168,148 Z" fill="url(#dTop)"/>' +
        '<path d="M236,150 Q262,176 258,214" fill="none" stroke="' + C.topSombra + '" stroke-width="3" opacity=".6"/>' +
        '<path d="M204,122 L204,150 Q216,156 230,150 L228,122 Z" fill="' + C.peleSombra + '"/>' +
        // cabeça
        '<g id="cabeca">' +
          '<circle cx="168" cy="78" r="24" fill="' + C.cabelo + '"/>' +
          '<path d="M174,64 Q170,52 184,46" stroke="' + C.cabeloLuz + '" stroke-width="4" fill="none" stroke-linecap="round"/>' +
          '<ellipse cx="214" cy="88" rx="40" ry="46" fill="url(#dPele)"/>' +
          '<path d="M250,84 Q262,96 251,104" fill="' + C.pele + '"/>' +
          '<path d="M176,84 C170,44 214,30 244,48 C256,56 258,66 254,72 C236,58 210,56 192,74 C186,82 182,90 176,84 Z" fill="' + C.cabelo + '"/>' +
          '<ellipse cx="200" cy="94" rx="8" ry="11" fill="' + C.peleSombra + '"/>' +
          '<ellipse cx="234" cy="84" rx="4.5" ry="5.5" fill="' + C.olho + '"/>' +
          '<path d="M226,72 Q236,67 246,72" stroke="' + C.cabelo + '" stroke-width="3.5" fill="none" stroke-linecap="round"/>' +
          '<path id="boca" d="M238,114 Q245,118 250,113" stroke="' + C.boca + '" stroke-width="3.5" fill="none" stroke-linecap="round"/>' +
          '<ellipse cx="236" cy="102" rx="8" ry="5" fill="#EE8F84" opacity=".35"/>' +
        "</g>" +
        // alça da regata sobre o ombro
        '<path d="M196,148 Q206,140 220,146" stroke="' + C.topSombra + '" stroke-width="8" fill="none" stroke-linecap="round"/>' +
      "</g>" +
      // amplitude: posição de partida (fantasma) e seta "pra trás"
      '<g transform="translate(206,160)">' + braco("fant", true) + "</g>" +
      '<path id="seta" d="M206,402 Q170,398 140,382" fill="none" stroke="' + C.vinho + '" stroke-width="4" stroke-linecap="round" stroke-dasharray="8 7" marker-end="url(#dSeta)"/>' +
      // braço que se mexe
      '<g id="braco" transform="translate(206,160) rotate(0)">' + braco("b", false) + "</g>" +
      // ombro por cima do braço
      '<ellipse cx="206" cy="166" rx="24" ry="20" fill="url(#dPele)"/>' +
      // rótulos
      '<g font-family="Inter, Arial, sans-serif" font-weight="700" font-size="13">' +
        '<g id="rot-tri"><line x1="92" y1="190" x2="176" y2="214" stroke="' + C.vinho + '" stroke-width="2"/><circle cx="176" cy="214" r="4" fill="' + C.vinho + '"/>' +
          '<rect x="22" y="176" width="74" height="26" rx="13" fill="' + C.vinho + '"/><text x="59" y="194" text-anchor="middle" fill="#fff8ef">tríceps</text></g>' +
        '<g><rect x="16" y="268" width="104" height="40" rx="12" fill="#fffaf5" stroke="' + C.ouro + '" stroke-width="1.5"/>' +
          '<text x="68" y="285" text-anchor="middle" fill="' + C.tinta + '">palma virada</text><text x="68" y="300" text-anchor="middle" fill="' + C.tinta + '">pra trás</text></g>' +
        '<g><rect x="264" y="200" width="122" height="44" rx="12" fill="#fffaf5" stroke="' + C.ouro + '" stroke-width="1.5"/>' +
          '<text x="325" y="218" text-anchor="middle" fill="' + C.tinta + '">braço esticado,</text><text x="325" y="234" text-anchor="middle" fill="' + C.tinta + '">cotovelo travado</text></g>' +
      "</g>" +
      // contador de pulsos
      '<g id="contador"><rect x="292" y="146" width="94" height="40" rx="20" fill="' + C.tinta + '"/>' +
        '<text id="cont-t" x="339" y="172" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-weight="800" font-size="16" fill="#fff8ef">pulso 0</text></g>' +
      "</g></svg>";
  }

  var CENAS = {
    pulsinho: {
      svg: pulsinho,
      animar: function (svg) {
        var braco = svg.querySelector("#braco"), tri = svg.querySelectorAll(".tri"), cont = svg.querySelector("#cont-t");
        var cab = svg.querySelector("#cabeca"), seta = svg.querySelector("#seta");
        var t0 = performance.now(), ultimo = -1, reduzir = matchMedia("(prefers-reduced-motion: reduce)").matches;
        var POR_SEG = 1.6; // pulsos por segundo
        (function q(agora) {
          if (!document.body.contains(svg)) return;
          var t = (agora - t0) / 1000;
          // 1,2s levando o braço para trás, depois pulsos curtos; a cada 15 pulsos, volta e recomeça
          var ciclo = 1.2 + 15 / POR_SEG + 1.2, tc = t % ciclo, ang, n = 0;
          if (tc < 1.2) ang = 14 * (1 - Math.cos(tc / 1.2 * Math.PI)) / 2;
          else if (tc < 1.2 + 15 / POR_SEG) {
            var tp = (tc - 1.2) * POR_SEG; n = Math.floor(tp) + 1;
            ang = 14 + 9 * Math.sin((tp % 1) * Math.PI);
          } else { var tv = (tc - 1.2 - 15 / POR_SEG) / 1.2; ang = 14 * (1 + Math.cos(tv * Math.PI)) / 2; n = 15; }
          if (reduzir) ang = 18;
          braco.setAttribute("transform", "translate(206,160) rotate(" + ang.toFixed(2) + ")");
          var forca = Math.min(1, ang / 23);
          tri.forEach(function (e) { e.setAttribute("opacity", (.35 + .65 * forca).toFixed(2)); });
          if (n !== ultimo) { cont.textContent = n ? "pulso " + n + "/15" : "prepara…"; ultimo = n; }
          cab.setAttribute("transform", "translate(0," + (Math.sin(t * 1.4) * 1.2).toFixed(2) + ")");
          seta.setAttribute("stroke-dashoffset", (-t * 30).toFixed(1));
          requestAnimationFrame(q);
        })(t0);
      }
    }
  };

  window.Detalhe = {
    tem: function (id) { return !!CENAS[id]; },
    criar: function (el, id) {
      el.innerHTML = CENAS[id].svg();
      CENAS[id].animar(el.querySelector("svg"));
    }
  };
})();
