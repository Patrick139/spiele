// figuren.js — Zeichenkasten für Mampfis Bücher: Figuren, Dinge und Landschaft als SVG-Text. Kein Modul; globales Objekt FIGUREN.
// Ein Bild ist 400 breit und 320 hoch. Jede Figur steht mit den Füßen auf dem Punkt (x, y).
// Gemeinsame Angaben (o): x, y, s (Größe), dreh (Grad, um den Fußpunkt), spiegel (true: schaut nach links), kl (Klasse für die Bewegung
// beim Antippen, siehe buch.css: a-huepf, a-wackel …). Die Bewegung liegt in einer eigenen äußeren Gruppe, weil CSS das Attribut
// transform sonst überschreibt. Mehrere Bewegungen mit | getrennt: "a-huepf||a-dreh" hüpft beim ersten Antippen, bleibt beim zweiten ruhig und dreht sich beim dritten.
// Mampfi sieht hier genauso aus wie in js/mampfi.js, lässt sich aber frei bewegen (Arme, Beine, Gesicht) und trägt keine Sachen aus dem Schrank.

var BUECHER = [];                                           // die Bücher tragen sich hier ein (drache.js, schule.js …)

var FIGUREN = (function () {
  "use strict";
  var TINTE = "#2b2233", RACHEN = "#7a1f3d", ZUNGE = "#ff7a9a", nr = 0;

  // ---------- Grundformen ----------
  function n(v) { return Math.round(v * 10) / 10; }
  function zu(x) { return x ? " " + x : ""; }
  function e(cx, cy, rx, ry, f, x) { return '<ellipse cx="' + n(cx) + '" cy="' + n(cy) + '" rx="' + n(rx) + '" ry="' + n(ry) + '" fill="' + f + '"' + zu(x) + "/>"; }
  function k(cx, cy, r, f, x) { return '<circle cx="' + n(cx) + '" cy="' + n(cy) + '" r="' + n(r) + '" fill="' + f + '"' + zu(x) + "/>"; }
  function r(x0, y0, b, h, ecke, f, x) { return '<rect x="' + n(x0) + '" y="' + n(y0) + '" width="' + n(b) + '" height="' + n(h) + '" rx="' + ecke + '" fill="' + f + '"' + zu(x) + "/>"; }
  function p(d, f, x) { return '<path d="' + d + '" fill="' + f + '"' + zu(x) + "/>"; }
  function l(d, farbe, dicke, x) { return '<path d="' + d + '" fill="none" stroke="' + farbe + '" stroke-width="' + dicke + '" stroke-linecap="round" stroke-linejoin="round"' + zu(x) + "/>"; }
  function klasse(kl) { return kl.indexOf("|") < 0 ? ' class="' + kl + '"' : ' class="' + (kl.split("|")[0] || "a-ruhe") + '" data-takt="' + kl + '"'; }      // buch.js setzt bei jedem Antippen die nächste ein
  function g(inhalt, trafo, kl) { return "<g" + (kl ? klasse(kl) : "") + (trafo ? ' transform="' + trafo + '"' : "") + ">" + inhalt + "</g>"; }
  // Nur beim wie vielten Antippen zu sehen (zug 1, 2 … oder eine Liste [1, 2]; davor und danach unsichtbar, auch im Druck); wie: Zusätze wie "v5" (später), "d3" (länger) oder "takt" (im Wechsel), siehe buch.css
  function takte(was, zug) { var li = [].concat(zug), h = "", i; for (i = 1; i <= Math.max.apply(null, li); i++) h += (li.indexOf(i) < 0 ? "" : was) + "|"; return h; }
  function nur(inhalt, zug, wie) { return '<g opacity="0"' + klasse(takte("a-da" + (wie ? " " + wie : ""), zug)) + ">" + inhalt + "</g>"; }
  // Das Gegenstück: beim wie vielten Antippen verschwindet es für einen Augenblick. statt: Dabei ist etwas anderes zu sehen
  function weg(inhalt, zug, wie) { return g(inhalt, "", takte("a-weg" + (wie ? " " + wie : ""), zug)); }
  function statt(alt, neu, zug, wie) { return weg(alt, zug, wie) + nur(neu, zug, wie); }
  // Bewegung mit eigenem Ziel (dx, dy in Bildeinheiten): "a-wurf" kommt von dort geflogen, "a-flieg" und "a-weglauf" gehen dorthin
  function ziel(inhalt, dx, dy, kl) { return '<g style="--dx:' + n(dx) + "px;--dy:" + n(dy) + 'px"' + klasse(kl) + ">" + inhalt + "</g>"; }
  // o.mienen für Figuren mit eigener Zeichnung (Drache, Eule, Huhn …): zeichne(o) malt den Kopf, bei einzelnen Malen Antippen mit geänderten Angaben
  function mitMienen(zeichne, o) { var h = zeichne(o); (o.mienen || []).forEach(function (m) { var a = {}, x; for (x in o) a[x] = o[x]; for (x in m[1]) a[x] = m[1][x]; h = statt(h, zeichne(a), m[0], m[2]); }); return h; }
  function rand(farbe, dicke) { return 'stroke="' + farbe + '" stroke-width="' + dicke + '" stroke-linejoin="round" stroke-linecap="round"'; }
  // Schrift in den Bildern steht in der Sprache des Buchs (FIGUREN.spr, gesetzt von buch.js). Eintrag: [Englisch, Größe, Koreanisch, Größe, tiefer]; Größe 1 = wie im Deutschen,
  // tiefer: so viel weiter unten (als Anteil der Größe), denn einzelne koreanische Buchstaben sitzen hoch über der Grundlinie
  var BILDTEXT = { SCHULE: ["SCHOOL", 1, "학교", 1.25], DRACHE: ["DRAGON", 0.95, "용의 집", 1.05], KEKSE: ["COOKIES", 0.82, "과자", 1.15], ZIEL: ["FINISH", 0.9, "도착", 1.05], "WÜRSTEL": ["SAUSAGES", 0.84, "소시지", 1.1],
    AUS: ["BYE!", 1, "끝!", 1.1], "SCHWERKRAFT-EGALISATOR": ["GRAVITY EQUALISER", 1.15, "중력 평준화 장치", 1.35], GURKEN: ["PICKLES", 0.98, "피클", 1.2], KUNST: ["ART", 1.1, "작품", 1.15], "KERNÖL": ["OIL", 1.15, "기름", 1.2], MEERESLASER: ["SEA LASER", 1.12, "바다 레이저", 1.25], "Hallo!": ["Hello!", 1, "안녕!", 1.05], "Hallo?": ["Hello?", 1, "안녕?", 1.05], "HMPF!": ["HMPH!", 1, "흥!", 1.25], "ZU!": ["SHUT!", 0.92, "문 닫음!", 0.92], "BIN BELEIDIGT!": ["I’M SULKING!", 1.08, "나 삐졌음!", 1.2], "9. PLANET": ["PLANET 9", 1, "9번째 행성", 1.05],
      Erde: ["Earth", 1, "지구", 1.05], Mond: ["Moon", 1, "달", 1.05], Pluto: ["Pluto", 1, "명왕성", 1], Ceres: ["Ceres", 1, "세레스", 1], Haumea: ["Haumea", 1, "하우메아", 1], Schmolli: ["Sulky", 1, "삐돌이", 1], Makemake: ["Makemake", 1, "마케마케", 1], Eris: ["Eris", 1, "에리스", 1], Aa: ["Aa", 1, "가", 1.1], M: ["M", 1, "ㅁ", 1.45, 0.14], A: ["A", 1, "ㄱ", 1], B: ["B", 1, "ㄴ", 1], C: ["C", 1, "ㄷ", 1] };
  function t(x, y, text, groesse, farbe, x2) {
    var w = BILDTEXT[text], i = FIGUREN && FIGUREN.spr === "en" ? 0 : FIGUREN && FIGUREN.spr === "ko" ? 2 : -1;
    if (w && i >= 0) { text = w[i]; groesse = n(groesse * w[i + 1]); if (i && w[4]) y += groesse * w[4]; }
    return '<text x="' + n(x) + '" y="' + n(y) + '" font-size="' + groesse + '" fill="' + farbe + '" text-anchor="middle" font-weight="700"' + zu(x2) + ">" + text + "</text>";
  }
  function stern(x, y, R, r2, zacken, f, x2) {
    var q = [], z = zacken || 5;
    for (var i = 0; i < z * 2; i++) { var a = i % 2 ? r2 : R, w = (i * 180 / z - 90) * Math.PI / 180; q.push(n(x + a * Math.cos(w)) + " " + n(y + a * Math.sin(w))); }
    return p("M" + q.join(" L") + " Z", f, x2);
  }
  // Zeichnung mit eigenem Nullpunkt (nx, ny) an ihre Stelle setzen
  function setze(inhalt, o, nx, ny) {
    var s = o.s || 1, sx = (o.sx || 1) * s, sy = (o.sy || 1) * s;
    var h = g(inhalt, "translate(" + n(o.x || 0) + " " + n(o.y || 0) + ")" + (o.dreh ? " rotate(" + o.dreh + ")" : "") + " scale(" + (o.spiegel ? -sx : sx).toFixed(3) + " " + sy.toFixed(3) + ") translate(" + (-nx) + " " + (-ny) + ")");
    return o.kl ? g(h, "", o.kl) : h;
  }

  // ---------- Gesicht ----------
  function auge(x, y, R, art, blick, seite, o) {
    var b = blick || [0, 0], w = Math.max(3, n(R * 0.31)), h = "", f = R / 19, lid = (o && o.lid) || "#5ccfa8";
    if (art === "zu") return l("M" + n(x - R * 0.84) + " " + n(y - R * 0.05) + " Q" + n(x) + " " + n(y + R * 0.65) + " " + n(x + R * 0.84) + " " + n(y - R * 0.05), TINTE, w);
    if (art === "froh") return l("M" + n(x - R * 0.84) + " " + n(y + R * 0.32) + " Q" + n(x) + " " + n(y - R * 0.74) + " " + n(x + R * 0.84) + " " + n(y + R * 0.32), TINTE, w);
    if (art === "kneif") return seite < 0 ? l("M" + n(x - R * 0.6) + " " + n(y - R * 0.55) + " L" + n(x + R * 0.6) + " " + n(y) + " L" + n(x - R * 0.6) + " " + n(y + R * 0.55), TINTE, w)
      : l("M" + n(x + R * 0.6) + " " + n(y - R * 0.55) + " L" + n(x - R * 0.6) + " " + n(y) + " L" + n(x + R * 0.6) + " " + n(y + R * 0.55), TINTE, w);
    if (art === "herz") return g(p("M0 14 C-18 2 -20 -11 -11 -15 C-6 -17 -1 -13 0 -8 C1 -13 6 -17 11 -15 C20 -11 18 2 0 14 Z", "#ff4f7b", rand("#c9244f", 2)), "translate(" + n(x) + " " + n(y) + ") scale(" + f.toFixed(2) + ")");
    if (art === "stern") return stern(x, y, R * 0.98, R * 0.42, 5, "#ffcf3d", rand("#e0a91f", 2.5));
    if (art === "wirr") return k(x, y, R, "#fff") + l("M" + n(x) + " " + n(y) + " q" + n(5 * f) + " " + n(-5 * f) + " " + n(6 * f) + " " + n(2 * f) + " q" + n(-3 * f) + " " + n(9 * f) + " " + n(-11 * f) + " " + n(3 * f) + " q" + n(-6 * f) + " " + n(-11 * f) + " " + n(6 * f) + " " + n(-15 * f) + " q" + n(14 * f) + " " + n(-1 * f) + " " + n(13 * f) + " " + n(13 * f), TINTE, n(2.8 * f));
    if (art === "gross") h = k(x, y, R * 1.14, "#fff") + k(x + 1 * f + b[0], y + 1 * f + b[1], R * 0.31, TINTE) + k(x + 3 * f + b[0], y - 1.5 * f + b[1], R * 0.11, "#fff");
    else h = k(x, y, R, "#fff") + k(x + 2 * f + b[0], y + 3 * f + b[1], R * 0.45, TINTE) + k(x + 5 * f + b[0], y - 1 * f + b[1], R * 0.16, "#fff");
    if (art === "halb") h += p("M" + n(x - R * 1.06) + " " + n(y + 1) + " A" + n(R * 1.06) + " " + n(R * 1.06) + " 0 0 1 " + n(x + R * 1.06) + " " + n(y + 1) + " Z", lid) + l("M" + n(x - R) + " " + n(y + 1) + " L" + n(x + R) + " " + n(y + 1), TINTE, n(w * 0.8));
    if (o && o.wimpern) h += l("M" + n(x + seite * R * 0.72) + " " + n(y - R * 0.68) + " l" + n(seite * R * 0.42) + " " + n(-R * 0.36) + " M" + n(x + seite * R * 0.95) + " " + n(y - R * 0.28) + " l" + n(seite * R * 0.5) + " " + n(-R * 0.12), TINTE, n(w * 0.6));
    return h;
  }
  var MUND = {
    lach: l("M-24 0 Q0 21 24 0", TINTE, 6),
    klein: l("M-12 3 Q0 13 12 3", TINTE, 5.5),
    auf: p("M-32 -5 Q0 -12 32 -5 Q30 34 0 36 Q-30 34 -32 -5 Z", RACHEN) + e(0, 25, 17, 8, ZUNGE) + r(-17, -7, 11, 10, 2, "#fff") + r(6, -7, 11, 10, 2, "#fff"),
    gross: p("M-44 -12 Q0 -26 44 -12 Q48 50 0 54 Q-48 50 -44 -12 Z", RACHEN) + e(0, 41, 24, 11, ZUNGE) + r(-26, -16, 13, 11, 2.5, "#fff") + r(13, -16, 13, 11, 2.5, "#fff"),
    o: e(0, 12, 10, 13, RACHEN, rand(TINTE, 2)) + e(0, 19, 6, 4, ZUNGE),
    schief: l("M-20 14 Q-8 4 4 10 T24 6", TINTE, 6),
    traurig: l("M-20 15 Q0 -3 20 15", TINTE, 6),
    schnute: l("M-13 8 Q0 -6 13 8", TINTE, 5.5) + l("M-6 15.5 Q0 11.5 6 15.5", TINTE, 3.6),
    zunge: p("M4 8 Q5 29 17 27 Q28 24 23 3 Z", ZUNGE, rand(TINTE, 3)) + l("M-24 0 Q0 21 24 0", TINTE, 6),
    zaehne: r(-24, -2, 48, 18, 8, "#fff", rand(TINTE, 4)) + l("M-12 -1 V15 M0 -1 V15 M12 -1 V15 M-23 7 H23", TINTE, 2.4),
    knoten: p("M-21 -2 Q0 -8 21 -2 Q19 18 0 19 Q-19 18 -21 -2 Z", RACHEN) + g(g([["M48 0 C60 2 68 -2 78 -16", 15], ["M42 -2 C54 -28 16 -30 34 -4", 9], ["M42 2 C54 28 16 30 34 4", 9], ["M4 0 C14 4 24 3 34 0", 14], ["M36 -9 Q45 0 42 9", 12]].map(function (b, i) { return l(b[0], "#a92a55", b[1] + 6) + l(b[0], ZUNGE, b[1]) + (i ? "" : l("M57 0 C64 0 69 -4 75 -12", "#e2557f", 2.6)); }).join(""), "translate(2 6) rotate(22) scale(.95)"), "", "a-zunge"),      // Knoten in der Zunge
    voll: l("M-10 5 Q0 13 10 5", TINTE, 5.5),
    pust: k(0, 9, 6.5, RACHEN, rand(TINTE, 3)),
    strich: l("M-18 8 L18 8", TINTE, 6)
  };
  function mund(art, x, y, s) { return MUND[art] ? g(MUND[art], "translate(" + n(x) + " " + n(y) + ")" + (s && s !== 1 ? " scale(" + s + ")" : "")) : ""; }
  function brauen(art, xl, xr, y) {
    if (art === "boese") return l("M" + (xl - 18) + " " + (y - 24) + " L" + (xl + 16) + " " + (y - 15) + " M" + (xr + 18) + " " + (y - 24) + " L" + (xr - 16) + " " + (y - 15), TINTE, 6);
    if (art === "sorge") return l("M" + (xl - 17) + " " + (y - 20) + " L" + (xl + 14) + " " + (y - 30) + " M" + (xr + 17) + " " + (y - 20) + " L" + (xr - 14) + " " + (y - 30), TINTE, 5.5);
    if (art === "hoch") return l("M" + (xl - 18) + " " + (y - 28) + " Q" + xl + " " + (y - 40) + " " + (xl + 17) + " " + (y - 31) + " M" + (xr - 17) + " " + (y - 31) + " Q" + xr + " " + (y - 40) + " " + (xr + 18) + " " + (y - 28), TINTE, 5.5);
    return "";
  }
  function traenen(xl, xr, y) { return ["M" + xl + " " + y + " q8 13 0 19 q-8 -6 0 -19 Z", "M" + xr + " " + y + " q8 13 0 19 q-8 -6 0 -19 Z"].map(function (d) { return p(d, "#bfeeff", rand("#3fa9d6", 2)); }).join(""); }

  // ---------- Die Monster ----------
  // Eigene Zeichenfläche 200 x 200, Füße bei y = 200, Mitte x = 100. Arme: Schulter fest, Hand frei (armL, armR: [x, y]).
  var ARTEN = {
    mampfi: { f: { k: "#5ccfa8", arm: "#49bf98", fuss: "#3aa884", fleck: "#4cbf98", bauch: "#cbf6e6", backe: "#6fe0b9", horn: "#ffb347" },
      auge: { xl: 78, xr: 122, y: 92, r: 19 }, mund: [100, 122, 1], backe: [57, 143, 121], sl: [46, 112], sr: [154, 112], al: [25, 146], ar: [175, 146], dick: 26, fuss: [70, 130, 190, 22, 12],
      hinten: function (f) { return p("M66 54 L56 20 L86 45 Z", f.horn) + p("M134 54 L144 20 L114 45 Z", f.horn); },
      leib: function (f) { return p("M100 38 C150 38 173 80 173 123 C173 170 140 194 100 194 C60 194 27 170 27 123 C27 80 50 38 100 38 Z", f.k) +
        k(58, 78, 6, f.fleck) + k(146, 88, 8, f.fleck) + k(150, 150, 5, f.fleck) + k(48, 152, 7, f.fleck) + e(100, 155, 42, 31, f.bauch); } },
    stampfi: { f: { k: "#6ab2f2", arm: "#549fe2", fuss: "#3b83c6", fleck: "#5aa5e8", bauch: "#d9efff", backe: "#8cc6f7", horn: "#3b83c6" },
      auge: { xl: 80, xr: 120, y: 84, r: 15 }, mund: [100, 112, 1.1], backe: [54, 146, 112], sl: [32, 112], sr: [168, 112], al: [8, 152], ar: [192, 152], dick: 32, fuss: [56, 144, 187, 38, 17],
      hinten: function (f) { return k(56, 44, 17, f.k) + k(144, 44, 17, f.k) + k(56, 45, 9, f.horn) + k(144, 45, 9, f.horn); },
      leib: function (f) { return p("M100 30 C152 30 190 74 190 128 C190 176 150 196 100 196 C50 196 10 176 10 128 C10 74 48 30 100 30 Z", f.k) +
        k(32, 96, 7, f.fleck) + k(166, 92, 6, f.fleck) + k(174, 146, 8, f.fleck) + k(30, 150, 6, f.fleck) + e(100, 158, 54, 31, f.bauch); },
      vorn: function (f, o) { return o.mund !== undefined && o.mund !== "lach" && o.mund !== "klein" ? "" : p("M84 121 l5 -11 l5 11 Z", "#fff", rand(TINTE, 1.5)) + p("M106 121 l5 -11 l5 11 Z", "#fff", rand(TINTE, 1.5)); } },
    stumpfi: { f: { k: "#ffae5e", arm: "#f39a45", fuss: "#d97f2c", fleck: "#f39d4a", bauch: "#ffe9cc", backe: "#ffc48a", horn: "#8a5a34" },
      auge: { eins: true, xl: 100, xr: 100, y: 96, r: 27 }, mund: [100, 134, 0.95], backe: [60, 140, 132], sl: [50, 124], sr: [150, 124], al: [28, 154], ar: [172, 154], dick: 23, fuss: [74, 126, 191, 20, 11],
      hinten: function (f) { return l("M62 56 V38 M75 56 V33 M88 56 V36 M100 56 V31 M112 56 V36 M125 56 V33 M138 56 V38", f.horn, 9); },
      leib: function (f) { return r(40, 50, 120, 144, 34, f.k) + k(54, 78, 5, f.fleck) + k(147, 84, 6, f.fleck) + k(150, 164, 5, f.fleck) + k(50, 160, 6, f.fleck) + e(100, 168, 36, 20, f.bauch); } },
    huepfi: { f: { k: "#ff9ec4", arm: "#f384b0", fuss: "#d9669a", fleck: "#f78bb7", bauch: "#ffe6f0", backe: "#ff7fae", horn: "#ffcf3d" },
      auge: { xl: 82, xr: 118, y: 92, r: 16.5, wimpern: true }, mund: [100, 114, 0.85], backe: [62, 138, 114], sl: [58, 118], sr: [142, 118], al: [36, 146], ar: [164, 146], dick: 20, fuss: [76, 124, 193, 21, 9],
      hinten: function (f, o) { return ohr(80, 62, 58, 2, o.ohrL) + ohr(120, 62, 142, 2, o.ohrR);
        function ohr(x1, y1, x2, y2, w) { if (w) { x2 = w[0]; y2 = w[1]; } return l("M" + x1 + " " + y1 + " Q" + n((x1 + x2) / 2 + (x2 < 100 ? -4 : 4)) + " " + n((y1 + y2) / 2 - 6) + " " + x2 + " " + y2, f.k, 21) + l("M" + x1 + " " + y1 + " Q" + n((x1 + x2) / 2 + (x2 < 100 ? -4 : 4)) + " " + n((y1 + y2) / 2 - 6) + " " + x2 + " " + y2, f.bauch, 9); } },
      feder: true,
      leib: function (f) { return p("M100 54 C134 54 150 88 152 122 C154 154 132 174 100 174 C68 174 46 154 48 122 C50 88 66 54 100 54 Z", f.k) + k(62, 80, 4.5, f.fleck) + k(143, 128, 5, f.fleck) + e(100, 146, 30, 22, f.bauch); },
      schmuck: function () { return p("M120 60 L104 50 Q101 60 104 71 Z M120 60 L136 50 Q139 60 136 71 Z", "#ffcf3d", rand("#e0a91f", 2)) + k(120, 60, 5, "#e0a91f"); } },
    dampfi: { f: { k: "#ffd64f", arm: "#f2c132", fuss: "#d9a41e", fleck: "#f5c63a", bauch: "#fff5cf", backe: "#ffb45c", horn: "#e58a2b" },
      auge: { xl: 78, xr: 122, y: 98, r: 17, wimpern: true }, mund: [100, 126, 0.95], backe: [50, 150, 128], sl: [38, 128], sr: [162, 128], al: [18, 160], ar: [182, 160], dick: 24, fuss: [72, 128, 191, 22, 11],
      hinten: function (f) { return g(r(-12, -30, 24, 34, 4, f.horn) + r(-15, -34, 30, 9, 4.5, "#c96f17"), "translate(54 72) rotate(-32)") + g(r(-12, -30, 24, 34, 4, f.horn) + r(-15, -34, 30, 9, 4.5, "#c96f17"), "translate(146 72) rotate(32)"); },
      leib: function (f) { return e(100, 125, 76, 70, f.k) + k(40, 104, 5, f.fleck) + k(162, 110, 6, f.fleck) + k(156, 156, 5, f.fleck) + e(100, 164, 40, 24, f.bauch); },
      brille: true },
    schlafi: { f: { k: "#b79cff", arm: "#a386f2", fuss: "#8668d8", fleck: "#a78af5", bauch: "#eee7ff", backe: "#cdbaff", horn: "#5b8def" },
      auge: { xl: 80, xr: 120, y: 104, r: 16 }, mund: [100, 126, 0.85], backe: [60, 140, 124], sl: [46, 130], sr: [154, 130], al: [26, 162], ar: [174, 162], dick: 24, fuss: [68, 132, 191, 22, 11],
      hinten: function () { return ""; },
      leib: function (f) { return p("M100 52 C134 52 152 88 166 130 C182 174 148 196 100 196 C52 196 18 174 34 130 C48 88 66 52 100 52 Z", f.k) + k(50, 128, 5, f.fleck) + k(152, 122, 6, f.fleck) + k(160, 160, 6, f.fleck) + e(100, 164, 42, 24, f.bauch); },
      schmuck: function (f) { return p("M61 74 Q58 28 104 24 Q150 22 172 62 Q176 74 168 76 Q150 52 139 74 Q100 62 61 74 Z", f.horn) + l("M61 74 Q100 60 139 74", "#fff", 13) + l("M80 38 Q92 48 90 60 M108 30 Q122 42 120 58", "#8fb2f5", 6) + k(171, 80, 11, "#fff"); } }
  };

  // Augen, Backen, Mund und Brauen einer Figur (in ihren eigenen Koordinaten)
  function gesicht(art, o) {
    var A = ARTEN[art], f = A.f, a = A.auge, bl = o.blick || [0, 0], au = o.augen || (art === "schlafi" ? "zu" : "auf"), al = au, ar = au, h = "", zus = { lid: f.k, wimpern: a.wimpern };
    if (au === "zwinker") { al = "auf"; ar = "froh"; }
    if (a.eins) h += auge(100, a.y, a.r, au === "zwinker" ? "froh" : au, bl, -1, zus);
    else h += auge(a.xl, a.y, a.r, al, bl, -1, zus) + auge(a.xr, a.y, a.r, ar, bl, 1, zus);
    if (A.brille && !o.ohneBrille) h += l("M" + (a.xl - 27) + " " + (a.y - 5) + " L" + (a.xl - 21) + " " + (a.y - 2) + " M" + (a.xr + 27) + " " + (a.y - 5) + " L" + (a.xr + 21) + " " + (a.y - 2) + " M97 " + (a.y - 3) + " Q100 " + (a.y - 8) + " 103 " + (a.y - 3), "#c94f4f", 4.5) +
      k(a.xl, a.y, 21, "none", rand("#c94f4f", 4.5)) + k(a.xr, a.y, 21, "none", rand("#c94f4f", 4.5));
    if (o.traenen) h += traenen(a.xl - 6, a.xr + 6, a.y + a.r - 3);
    h += '<g opacity=".75">' + e(A.backe[0], A.backe[2], 10, 6, art === "huepfi" ? "#ff6fa5" : "#ff9bb5") + e(A.backe[1], A.backe[2], 10, 6, art === "huepfi" ? "#ff6fa5" : "#ff9bb5") + "</g>";
    if (o.mund === "voll") h += k(A.mund[0] - 30, A.mund[1] + 6, 15, f.backe) + k(A.mund[0] + 30, A.mund[1] + 6, 15, f.backe);
    h += mund(o.mund === undefined ? (art === "schlafi" ? "klein" : "lach") : o.mund, A.mund[0], A.mund[1], A.mund[2]);
    if (a.eins) { if (o.brauen === "boese") h += l("M78 64 L122 70", TINTE, 6); else if (o.brauen === "sorge") h += l("M80 66 Q100 54 120 66", TINTE, 5.5); else if (o.brauen === "hoch") h += l("M78 62 Q100 48 122 62", TINTE, 5.5); }
    else h += brauen(o.brauen, a.xl, a.xr, a.y - (19 - a.r));
    return h;
  }

  function monster(art, o) {
    o = o || {};
    var A = ARTEN[art], f = A.f, h = "", miene;
    var fu = A.fuss, beine = o.beine || "steh", fl = fu[0], fr = fu[1], fy = fu[2], rx = fu[3], ry = fu[4], dick = A.dick;
    var arm = function (s, hand, bieg) {
      var mx = (s[0] + hand[0]) / 2 + (bieg ? bieg[0] : 0), my = (s[1] + hand[1]) / 2 + (bieg ? bieg[1] : 0);
      return l("M" + s[0] + " " + s[1] + " Q" + n(mx) + " " + n(my) + " " + n(hand[0]) + " " + n(hand[1]), f.arm, dick);
    };
    var armL = o.armL === null ? "" : arm(A.sl, o.armL || A.al, o.biegL), armR = o.armR === null ? "" : arm(A.sr, o.armR || A.ar, o.biegR);
    // Beine und Füße
    var fuesse = "";
    var bein = function (x1, x2, y2, w, sohle) {
      var s = "";
      if (A.feder) s = l("M" + x1 + " 168 L" + n(x1 - 7 + (x2 - x1) * 0.25) + " " + n(168 + (y2 - 168) * 0.22) + " L" + n(x1 + 7 + (x2 - x1) * 0.45) + " " + n(168 + (y2 - 168) * 0.44) + " L" + n(x1 - 7 + (x2 - x1) * 0.7) + " " + n(168 + (y2 - 168) * 0.66) + " L" + n(x2) + " " + n(y2 - 4), f.fuss, 5.5);
      else if (y2 > fy + 3) s = l("M" + x1 + " 182 L" + n(x2) + " " + n(y2 - 4), f.arm, dick * 0.85);
      return s + g(e(0, 0, rx, ry, f.fuss) + (sohle ? e(0, 0, rx * 0.62, ry * 0.6, f.bauch, 'opacity=".55"') : "") + (art === "stampfi" ? e(-rx * 0.55, ry * 0.25, 6, 5, "#a9d3f7") + e(0, ry * 0.45, 6.5, 5, "#a9d3f7") + e(rx * 0.55, ry * 0.25, 6, 5, "#a9d3f7") : ""), "translate(" + n(x2) + " " + n(y2) + ")" + (w ? " rotate(" + w + ")" : ""));
    };
    if (beine === "steh") fuesse = bein(fl, fl, fy) + bein(fr, fr, fy);
    else if (beine === "lauf") fuesse = bein(fl, fl - 12, fy - 8, 28) + bein(fr, fr + 16, fy - 4, -24);
    else if (beine === "sprung") fuesse = bein(fl, fl - 6, fy + 14, 18) + bein(fr, fr + 6, fy + 14, -18);
    else if (beine === "sitz") fuesse = "";
    var sitzFuss = beine === "sitz" ? bein(fl - 6, fl - 12, fy - 2, 0, true) + bein(fr + 6, fr + 12, fy - 2, 0, true) : "";
    // Zusammensetzen, von hinten nach vorn
    h += (o.hinten || "") + fuesse;
    if (!o.armLvorn) h += armL + (o.handL || ""); if (!o.armRvorn) h += armR + (o.handR || "");
    h += A.hinten(f, o) + A.leib(f, o) + (o.kleid || "");
    // o.mienen: anderes Gesicht für einzelne Male Antippen, [[2, { augen, mund, brauen, blick }, "v5 d3"], …] (Zusätze wie bei nur)
    miene = gesicht(art, o);
    (o.mienen || []).forEach(function (m) { miene = weg(miene, m[0], m[2]) + nur(gesicht(art, m[1]), m[0], m[2]); });
    h += miene + (A.vorn ? A.vorn(f, o) : "") + (A.schmuck && !o.ohneSchmuck ? A.schmuck(f, o) : "") + (o.kopf || "") + sitzFuss + (o.bauch || "");
    if (o.armLvorn) h += (o.handL && !o.handLoben ? o.handL : "") + armL + (o.handLoben ? o.handL : ""); if (o.armRvorn) h += (o.handR && !o.handRoben ? o.handR : "") + armR + (o.handRoben ? o.handR : "");
    h += (o.vorne || "");
    return setze((o.schatten === false ? "" : e(100, 202, 60, 7, "rgba(60,40,20,.14)")) + h, o, 100, 200);
  }

  return { spr: "de", TINTE: TINTE, n: n, e: e, k: k, r: r, p: p, l: l, g: g, nur: nur, weg: weg, statt: statt, ziel: ziel, mitMienen: mitMienen, t: t, rand: rand, stern: stern, setze: setze, auge: auge, mund: mund, brauen: brauen, traenen: traenen, monster: monster, ARTEN: ARTEN,
    id: function (v) { return (v || "b") + (++nr); } };
})();
