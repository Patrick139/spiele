// jupiterland.js — für „Mampfi am Jupiter“: Wolken, Wirbli, der große Sturm mit dem roten Auge, Schlafis Mütze als Ballon mit der Tonne als Korb, die Sonde Juno, Matschbälle, der Pizza-Mond Io;
// dazu die platten Figuren (am Jupiter ist alles mehr als doppelt so schwer). Erweitert FIGUREN (figuren.js, dinge.js, weltraum.js, kosmos.js, mondland.js). Wie schwer es wo ist, steht in kosmos.js.

(function (F) {
  "use strict";
  var e = F.e, k = F.k, r = F.r, p = F.p, l = F.l, g = F.g, n = F.n, rand = F.rand, setze = F.setze, mit = F.mit, T = F.TINTE;
  var CREME = "#fff1d9", KORALL = "#ff9d73";

  // Zufall, der jedes Mal gleich ausfällt
  function wuerfler(saat) { var z = (saat * 7919) % 2147483647 || 1; return function () { z = (z * 16807) % 2147483647; return z / 2147483647; }; }

  // ---------- Himmel und Wolken ----------
  // Verlauf mit mehreren Farben von oben nach unten: ["#…", …]. TAG, ABEND, NACHT sind die Stimmungen im Buch
  F.JHIMMEL = { tag: ["#7d6bbd", "#d98aa6", "#ffc692"], abend: ["#43306f", "#a14f80", "#f0906a"], nacht: ["#10163c", "#2f2a66", "#74406f"] };
  F.verlauf = function (farben) {
    var id = F.id("v"); farben = F.JHIMMEL[farben] || farben;
    return '<linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1">' + farben.map(function (f, i) { return '<stop offset="' + n(i / (farben.length - 1) * 100) / 100 + '" stop-color="' + f + '"/>'; }).join("") + "</linearGradient>" + r(0, 0, 400, 320, 0, "url(#" + id + ")");
  };
  // Eine Locke, wie der Wind sie in die Wolken dreht: Mitte (x, y), Halbmesser R
  F.locke = function (x, y, R, farbe, dick, spiegel, kl) {
    var s = spiegel ? -1 : 1, q = function (a, b) { return n(x + s * a * R) + " " + n(y + b * R); };
    return l("M" + q(-1.9, 0.95) + " Q" + q(-0.95, 1) + " " + q(-1, 0) + " C" + q(-1, -1.3) + " " + q(1, -1.3) + " " + q(1, 0.05) + " C" + q(1, 1) + " " + q(-0.42, 0.95) + " " + q(-0.42, 0.05) + " C" + q(-0.42, -0.5) + " " + q(0.45, -0.5) + " " + q(0.42, 0.08), farbe, dick, kl ? 'class="' + kl + '"' : "");
  };
  // Wolkenbank über die ganze Breite: oben bauschig bei y; farbe: Name aus JWOLKEN; saat: andere Form; gross: Größe der Bauschen; h: Höhe (fehlt sie, reicht die Bank bis unter das Bild)
  F.JWOLKEN = { creme: ["#ffe3c0", "#fffaf0", "#f0bb8c"], orange: ["#f6b78c", "#ffdcb8", "#dd8a62"], rot: ["#e08a78", "#f7bda4", "#bf6660"], lila: ["#a8668f", "#cf93b0", "#85497a"], tief: ["#6d4480", "#9168a2", "#54306c"] };
  F.wolkenbank = function (y, farbe, saat, gross, h) {
    var f = F.JWOLKEN[farbe], w = wuerfler(saat || 1), G = gross || 1, x = -46, yy = y + 6, tief = h === undefined ? 330 : y + h, d = "M-60 " + n(tief) + " L-60 " + n(y + 8) + " L-46 " + n(yy), licht = "", locken = "", i = 0;
    while (x < 440) {
      var b = (44 + w() * 52) * G, y2 = y + (w() - 0.5) * 16 * G, R = b * (0.54 + w() * 0.08), ry = R * 0.86, dick = 7.5 * G;
      d += " A" + n(R) + " " + n(ry) + " 0 0 1 " + n(x + b) + " " + n(y2);
      // Licht oben auf der Bausche: derselbe Bogen, ein Stück weiter innen
      var mx = x + b / 2, my = (yy + y2) / 2 + ry * Math.sqrt(Math.max(0, 1 - Math.pow(b / 2 / R, 2))), bogen = function (u) { u *= Math.PI / 180; return n(mx + Math.cos(u) * (R - dick)) + " " + n(my + Math.sin(u) * (ry - dick)); };
      licht += "M" + bogen(207) + " A" + n(R - dick) + " " + n(ry - dick) + " 0 0 1 " + bogen(268) + " M" + bogen(281) + " A" + n(R - dick) + " " + n(ry - dick) + " 0 0 1 " + bogen(289) + " ";
      if (i % 3 === 1) locken += F.locke(mx, (yy + y2) / 2 + R * 0.5, 8.5 * G + w() * 4 * G, f[2], 3.4 * G, w() > 0.5);
      x += b; yy = y2; i++;
    }
    return p(d + " V" + n(tief) + " Z", f[0]) + l(licht, f[1], 5 * G) + locken;
  };
  // Eine einzelne Wolke mit Locke: Mitte (x, y), bei s = 1 rund 126 breit; farbe wie oben. biss: ein Stück ist abgebissen (rechts)
  F.jwolke = function (x, y, s, farbe, o) {
    o = o || {}; var f = F.JWOLKEN[farbe], id = F.id("m");
    var h = p("M-56 20 C-72 20 -74 -2 -56 -4 C-58 -24 -30 -32 -20 -16 C-10 -40 26 -38 30 -14 C46 -24 66 -10 58 6 C72 10 66 28 52 24 Q36 34 20 25 Q0 35 -18 25 Q-38 32 -56 20 Z", f[0]) + l("M-50 2 C-50 -12 -34 -16 -27 -8 M-9 -21 C0 -28 14 -27 20 -17 M40 -9 q8 -3 11 4", f[1], 5) + F.locke(-26, 9, 7.500, f[2], 3.400) + F.locke(24, 6, 8.500, f[2], 3.600, true);
    if (o.biss) h = '<mask id="' + id + '"><rect x="-90" y="-60" width="180" height="120" fill="#fff"/>' + k(66, -4, 20, "#000") + k(50, 15, 15, "#000") + k(52, -22, 15, "#000") + '</mask><g mask="url(#' + id + ')">' + h + "</g>";
    return setze(h, { x: x, y: y, s: s || 1, spiegel: o.spiegel, dreh: o.dreh, kl: o.kl }, 0, 0);
  };
  // Streifen aus Wind weit hinten: Liste [y, h, Farbe, Deckkraft]
  F.windstreifen = function (liste) { return liste.map(function (q) { return p("M-10 " + q[0] + " Q60 " + (q[0] - 9) + " 130 " + q[0] + " T270 " + q[0] + " T410 " + q[0] + " V" + (q[0] + q[1]) + " Q340 " + (q[0] + q[1] + 9) + " 270 " + (q[0] + q[1]) + " T130 " + (q[0] + q[1]) + " T-10 " + (q[0] + q[1]) + " Z", q[2], q[3] ? 'opacity="' + q[3] + '"' : ""); }).join(""); };

  // ---------- Wirbli, der kleine Wirbelsturm ----------
  // Er dreht sich immer: Die hellen Flecken auf seinen Ringen wandern von selbst (i-wirbelt). Er hat keine Beine, unten läuft er spitz zu. Deshalb ist ihm meistens schwindlig (Augen „wirr“)
  var RINGE = [[103, 40, 25, 13, 0], [100, 60, 46, 18, 1], [100, 88, 66, 26, 0], [100, 122, 68, 29, 1], [101, 152, 48, 20, 0], [99, 173, 28, 12, 1], [102, 188, 14, 7, 0]];
  F.ARTEN.wirbli = { f: { k: CREME, arm: "#f58d63", fuss: "#f58d63", fleck: "#ffd9b8", bauch: "#fff", backe: "#ffb59a", horn: KORALL },
    auge: { xl: 75, xr: 125, y: 98, r: 21 }, mund: [100, 133, 0.85], backe: [50, 150, 128], sl: [38, 118], sr: [162, 118], al: [12, 136], ar: [188, 136], dick: 14, fuss: [84, 116, 196, 1, 1],
    hinten: function () { return ""; },
    leib: function () {
      var h = l("M108 34 C92 34 86 20 98 11 C110 3 126 12 119 23", CREME, 13) + l("M110 30 C99 30 94 20 102 14 C109 9 118 13 115 20", "#f6cfa0", 3.4), i;
      h += l("M103 190 Q110 199 100 203", KORALL, 6);
      RINGE.slice().reverse().forEach(function (q) {
        var id = F.id("w"), f = q[4] ? KORALL : CREME, hell = q[4] ? "#ffc3a4" : "#fffdf6", dunkel = q[4] ? "#ea7c52" : "#f3d0a3", fl = "";
        for (i = -2; i < 5; i++) fl += p("M" + (q[0] - 100 + i * 62) + " " + (q[1] - q[3] - 2) + " q15 " + q[3] + " 5 " + (q[3] * 2 + 4) + " h17 q9 " + -q[3] + " -4 " + -(q[3] * 2 + 4) + " Z", hell);
        h += '<clipPath id="' + id + '">' + e(q[0], q[1], q[2], q[3], "#000") + "</clipPath>" + e(q[0], q[1] + 3.5, q[2], q[3], dunkel) + e(q[0], q[1], q[2], q[3], f) + '<g clip-path="url(#' + id + ')"><g class="i-wirbelt">' + fl + "</g></g>";
      });
      return h;
    } };
  F.wirbli = function (o) { return F.monster("wirbli", mit({ beine: "keine", schatten: false, augen: "wirr", mund: "auf" }, o)); };
  // Schultüte als Eistüte, die Spitze zeigt nach unten; Mitte der Öffnung (x, y), 88 breit
  F.eistuete = function (x, y, s, dreh, kl) { return setze(p("M-44 0 L0 104 L44 0 Q0 15 -44 0 Z", "#4f8fe0") + p("M-44 0 L0 104 L-7 9 Q-26 7 -44 0 Z", "#6aa6ee") + F.stern(-17, 24, 11, 4.6, 5, "#ffcf3d") + F.stern(14, 34, 9, 3.8, 5, "#ffcf3d") + F.stern(-3, 60, 7, 3, 5, "#ffcf3d") + F.stern(25, 13, 6, 2.6, 5, "#fff") +
    p("M-46 6 Q-64 -4 -54 -15 Q-42 -27 -28 -16 Q-14 -27 0 -17 Q14 -27 28 -16 Q42 -27 54 -15 Q64 -4 46 6 Q0 18 -46 6 Z", "#ff9ec4") + l("M-38 0 L-42 -12 M-15 4 L-17 -10 M15 4 L17 -10 M38 0 L42 -12", "#f07fb0", 3) + l("M-43 1 Q0 15 43 1", "#e5484d", 7) + p("M0 10 L-15 1 Q-19 12 -14 21 Z M0 10 L15 1 Q19 12 14 21 Z", "#e5484d") + k(0, 10, 5, "#b8343a"), { x: x, y: y, s: s || 1, dreh: dreh, kl: kl }, 0, 0); };
  // Wirbli steckt in der Schultüte wie ein Softeis: Mitte der Öffnung (x, y); tief: so weit ist er hineingerutscht (0 bis 60)
  F.wirblieis = function (x, y, s, o, tief, kl) { var h = F.kreisschnitt(0, -90, 118, g(F.wirbli(mit({ x: 0, y: 14 + (tief || 0) * 0.62, s: 0.62 }, o)), "")) + F.eistuete(0, 0, 1); return g(h, "translate(" + n(x) + " " + n(y) + ") scale(" + s + ")", kl); };

  // ---------- Der große Sturm: das rote Auge ----------
  // Das Auge allein, wie auf Seite 11 in „Mampfi und die Planeten“. Mitte (0, 0), rund 190 breit. o: blick, lid ("auf", "halb", "lacht", "froh" oder "zu"), brauen ("hoch", "boese"; false = keine)
  F.sturmauge = function (o) {
    var b = o.blick || [0, 0], id = F.id("s"), lid = o.lid || "auf", h = "";
    var iris = k(0, 0, 40, "#d3543a") + g(l("M0 -33 A33 33 0 0 1 32 8 M10 32 A33 33 0 0 1 -32 8 M-30 -13 A33 33 0 0 1 -10 -32", "#f0a184", 6) + l("M0 -22 A22 22 0 0 1 21 6 M5 21.500 A22 22 0 0 1 -21 5", "#f7b79c", 5), "", "i-strudel") + k(0, 0, 17, T) + k(-6, -7, 7.500, "#fff") + k(6, 6, 3.200, "#fff");
    h += e(0, 0, 96, 60, "#f7d9b4") + e(0, 2, 84, 51, "#fff8ec");
    if (lid === "auf" || lid === "halb" || lid === "lacht") h += '<clipPath id="' + id + '">' + e(0, 2, 84, 51, "#000") + '</clipPath><g clip-path="url(#' + id + ')">' + g(iris, "translate(" + n(b[0]) + " " + n(b[1] + 2) + ")") + (lid === "halb" ? p("M-90 -60 H90 V-6 Q0 12 -90 -6 Z", "#ee9470") + l("M-88 -6 Q0 12 88 -6", "#8a4a2f", 7) : "") + (lid === "lacht" ? p("M-90 60 V36 Q0 -8 90 36 V60 Z", "#ee9470") + l("M-88 35 Q0 -8 88 35", "#8a4a2f", 7) : "") + "</g>";
    if (lid === "zu" || lid === "froh") h += e(0, 1, 87, 53, "#ee9470") + l("M-58 -26 Q0 -48 58 -26", "#f7b294", 6) + l(lid === "zu" ? "M-70 0 Q0 44 70 0" : "M-64 22 Q0 -34 64 22", "#7a3a26", 10) + (lid === "zu" ? l("M-46 22 l-7 11 M-16 31 l-3 12 M16 31 l3 12 M46 22 l7 11", "#7a3a26", 5) : "");
    if (o.brauen !== false) h += o.brauen === "hoch" ? l("M-70 -58 Q0 -112 70 -58", "#8a4a2f", 11) : o.brauen === "boese" ? l("M-86 -66 Q-10 -62 70 -36", "#8a4a2f", 12) : l("M-80 -38 Q0 -86 80 -38", "#8a4a2f", 10);
    return h;
  };
  // Mund in den unteren Ringen: Mitte (0, 0), rund 120 breit
  var SMUND = {
    zu: function () { return l("M-40 2 Q-20 -9 0 2 T40 0", "#7a2f26", 9); },
    saugt: function (kl) { return g(e(0, 4, 58, 42, "#8a2f28") + e(0, 4, 49, 34, "#4a1622") + g(g(l("M0 -30 C26 -30 34 4 10 16 C-10 24 -28 8 -18 -6 C-10 -16 8 -10 4 2", "#b9463e", 5.500) + l("M-34 -6 C-34 22 -6 36 18 30 M36 14 C40 -8 28 -26 12 -30", "#8f2f38", 5), "", "i-strudel"), "translate(0 4) scale(1.06 .74)"), "", kl); },
    kaut: function () { return k(-58, -4, 31, "#f7b08c") + k(58, -4, 31, "#f7b08c") + F.locke(-60, -2, 11, "#e07a55", 5) + F.locke(60, -2, 11, "#e07a55", 5, true) + l("M-26 2 Q0 16 26 2", "#7a2f26", 9); },
    satt: function () { return e(-70, -10, 20, 12, "#ff8f7a") + e(70, -10, 20, 12, "#ff8f7a") + l("M-52 -8 Q0 42 52 -8", "#7a2f26", 10); },
    ruelps: function () { return e(-74, -8, 20, 12, "#ff8f7a") + e(74, -8, 20, 12, "#ff8f7a") + e(0, 8, 38, 32, "#8a2f28") + e(0, 9, 30, 25, "#4a1622") + e(0, 25, 18, 8, "#ff8f8a"); }
  };
  // Der ganze Sturm: ein flacher Wirbel mit Auge und Mund. Mitte (x, y), bei s = 1 rund 400 breit und 290 hoch. o wie oben, dazu mund (siehe SMUND), klAuge, klMund, klRinge, klSaug, mundS (Größe des Munds), augeS
  F.sturm = function (o) {
    var arme = function (R, farbe, dick, liste) { return liste.map(function (w) { var a = w * Math.PI / 180, c = (w + 62) * Math.PI / 180, r2 = R - 9; return l("M" + n(Math.cos(a) * R) + " " + n(Math.sin(a) * R) + " A" + n(R) + " " + n(R) + " 0 0 1 " + n(Math.cos(c) * r2) + " " + n(Math.sin(c) * r2), farbe, dick); }).join(""); };
    var h = g(k(0, 0, 200, "#f3c79a") + g(arme(188, "#fff0da", 10, [10, 130, 250]) + arme(176, "#e0a06f", 8, [70, 190, 310]), "", "i-strudel langsam") + k(0, 0, 166, "#e9805a") + g(arme(154, "#f7b08c", 10, [40, 160, 280]) + arme(141, "#d3603f", 9, [100, 220, 340]), "", "i-strudel mittel") + k(0, 0, 131, "#d3543a") + g(arme(121, "#ec8a66", 9, [0, 120, 240]) + arme(110, "#b9402d", 8, [60, 180, 300]), "", "i-strudel"), "scale(1 .72)", o.klRinge);
    return setze((o.hinten || "") + h + g(g(F.sturmauge(o), "", o.klAuge), "translate(0 -26) scale(" + (o.augeS || 0.92) + ")") + (o.mund ? g(g(SMUND[o.mund](o.klSaug), "", o.klMund), "translate(0 " + (o.mundY || 66) + ") scale(" + (o.mundS || 0.86) + ")") : "") + (o.vorne || ""), o, 0, 0);
  };

  // ---------- Schlafis Mütze ist der Ballon, die Tonne ist der Korb ----------
  // Der Ballon: Mitte des Bunds (0, 0), unten 78 breit wie die Mütze auf Schlafis Kopf, bei breit = 1 am Bauch 244 breit und 280 hoch
  F.muetzenballon = function (kl, breit) {
    var B = breit || 1, q = function (v) { return n(v * B); }, seite = function (a, c, d) { return "M" + a + " 0 C" + n(a * 1.18) + " -40 " + q(c) + " -76 " + q(c) + " -162 C" + q(c) + " -238 " + q(c * 0.54) + " -278 0 -278 " + d; };
    var h = p(seite(-39, -122, "C" + q(66) + " -278 " + q(122) + " -238 " + q(122) + " -162 C" + q(122) + " -76 46 -40 39 0 Z"), "#5b8def") + p(seite(-39, -122, "C" + q(-54) + " -262 " + q(-84) + " -214 " + q(-84) + " -158 C" + q(-84) + " -84 -26 -42 -22 0 Z"), "#7ea6f5") + p(seite(39, 122, "C" + q(62) + " -262 " + q(90) + " -214 " + q(90) + " -158 C" + q(90) + " -84 30 -42 26 0 Z"), "#4676d8");
    h += l("M-10 0 C-14 -44 " + q(-44) + " -96 " + q(-42) + " -162 C" + q(-40) + " -226 " + q(-18) + " -262 0 -278 C" + q(20) + " -262 " + q(42) + " -226 " + q(44) + " -162 C" + q(46) + " -96 16 -44 12 0", "#8fb2f5", 6) + F.stern(0, -160, 27, 11.5, 5, "#ffcf3d", rand("#e0a91f", 3));
    h += g(r(-17, -15, 34, 30, 4, "#ff9ec4") + l("M-17 -8 h-8 M-17 7 h-8 M17 -8 h8 M17 7 h8 M-8 -15 v-8 M8 -15 v-8 M-8 15 v8 M8 15 v8", "#fff", 3.4), "translate(" + q(-76) + " -204) rotate(-28)");
    h += p("M-20 -275 Q-6 -312 34 -306 Q66 -300 66 -276 Q58 -288 38 -288 Q22 -288 20 -274 Z", "#5b8def") + l("M10 -300 Q28 -302 34 -290", "#8fb2f5", 5) + k(68, -268, 15, "#fff") + k(64, -272, 6.5, "#eef3ff");
    return g(h, "", kl) + l("M-37 1 Q0 16 37 1", "#dfe8f7", 21) + l("M-37 -2 Q0 13 37 -2", "#fff", 17);
  };
  // Schlafi hängt am Ballon; Angaben wie bei einer Figur, dazu klBallon (Bewegung nur des Ballons), breit (siehe oben) und hoch (1 = 280)
  F.ballonschlafi = function (o) { return F.monster("schlafi", mit({ ohneSchmuck: true, schatten: false, augen: "zu", mund: "o", kopf: g(F.muetzenballon(o.klBallon, o.breit || 1.4), "translate(100 74) scale(1.05 " + (o.hoch || 1.05) + ")") }, o)); };
  // Die ganze Fuhre, klein: Mitte des Korbrands (x, y). o: wer (Zeichnung im Korb, Nullpunkt: Mitte der Öffnung, unten abgeschnitten), unten (was unter oder am Korb hängt), klBallon, klSchlafi, schlafi (Angaben), spitze (Schultüte am Korb)
  F.ballonfahrt = function (o) {
    var id = F.id("c"), h = F.ballonschlafi(mit({ x: 0, y: -52, s: 0.62, armL: [30, 262], armR: [170, 262], biegL: [-34, 0], biegR: [34, 0], klBallon: o.klBallon, breit: o.breit, hoch: o.hoch, kl: o.klSchlafi }, o.schlafi));
    h += e(0, 1, 46, 12, "#7f93a8") + e(0, 2, 39, 8.500, "#4a5568") + (o.wer ? '<clipPath id="' + id + '"><path d="M-200 -300 H200 V2 H39 A39 8.500 0 0 1 -39 2 H-200 Z"/></clipPath><g clip-path="url(#' + id + ')">' + o.wer + "</g>" : "");
    h += p("M-46 0 C-56 36 -56 112 -46 148 Q0 163 46 148 C56 112 56 36 46 0 Q0 14 -46 0 Z", "#dde5ed") + p("M-46 0 C-56 36 -56 112 -46 148 Q-38 152 -30 154 C-40 112 -40 38 -31 5 Z", "#f3f7fa") + p("M46 0 C56 36 56 112 46 148 Q40 151 33 153 C43 112 43 38 35 4 Z", "#c2ceda") + l("M-51 34 Q0 49 51 34 M-53 114 Q0 130 53 114", "#9fb0c2", 6.500) + F.kleckse([[-30, 24, 9, "#ff6b6b"], [32, 20, 7, "#6ab2f2"], [-34, 96, 8, "#7bd17b"], [36, 104, 9, "#ff9ec4"], [-22, 126, 6, "#6ab2f2"], [12, 128, 8, "#ffcf3d"]]);
    h += F.bullauge(0, 74, 32, o.fenster || "") + l("M-45 -4 q-4 5 0 9 M45 -4 q4 5 0 9", F.ARTEN.schlafi.f.arm, 13);
    return setze((o.hinten || "") + h + (o.unten || ""), o, 0, 0);
  };
  // Der Korb aus der Nähe: Mitte des Rands (x, y), b: halbe Breite. wer: Zeichnung im Korb in Bildkoordinaten; arme: false = Schlafis Arme nicht zeichnen; klArme: Bewegung der Arme
  F.korb = function (o) {
    var x = o.x === undefined ? 200 : o.x, y = o.y === undefined ? 232 : o.y, b = o.b || 132, h = b * 0.17, id = F.id("c"), S = function (a, c) { return n(x + a * b) + " " + n(y + c * b); }, arm = F.ARTEN.schlafi.f.arm;
    var hin = e(x, y, b, h, "#7f93a8") + e(x, y + h * 0.1, b * 0.9, h * 0.78, "#3d4760");
    var wer = o.wer ? '<clipPath id="' + id + '"><path d="M-200 -300 H700 V' + n(y) + " H" + n(x + b * 0.9) + " A" + n(b * 0.9) + " " + n(h * 0.78) + " 0 0 1 " + n(x - b * 0.9) + " " + n(y) + ' H-200 Z"/></clipPath><g clip-path="url(#' + id + ')">' + o.wer + "</g>" : "";
    var vorn = p("M" + S(-1, 0) + " Q" + S(-1.12, 0.45) + " " + S(-1.17, 1) + " H" + n(x + b * 1.17) + " Q" + S(1.12, 0.45) + " " + S(1, 0) + " A" + n(b) + " " + n(h) + " 0 0 1 " + S(-1, 0) + " Z", "#dde5ed") + p("M" + S(-1, 0) + " Q" + S(-1.12, 0.45) + " " + S(-1.17, 1) + " H" + n(x - b * 0.86) + " Q" + S(-0.82, 0.5) + " " + S(-0.7, 0.12) + " Q" + S(-0.92, 0.07) + " " + S(-1, 0) + " Z", "#f3f7fa") + p("M" + S(1, 0) + " Q" + S(1.12, 0.45) + " " + S(1.17, 1) + " H" + n(x + b * 0.92) + " Q" + S(0.9, 0.5) + " " + S(0.78, 0.105) + " Q" + S(0.94, 0.06) + " " + S(1, 0) + " Z", "#c2ceda");
    vorn += '<path d="M' + S(-1, 0) + " A" + n(b) + " " + n(h) + " 0 0 0 " + S(1, 0) + '" fill="none" stroke="#f7fafc" stroke-width="7" stroke-linecap="round"/>' + '<path d="M' + S(-1.09, 0.34) + " A" + n(b * 1.09) + " " + n(h * 1.2) + " 0 0 0 " + S(1.09, 0.34) + '" fill="none" stroke="#9fb0c2" stroke-width="10" stroke-linecap="round"/>' + F.kleckse([[x - b * 0.62, y + b * 0.3, 11, "#ff6b6b"], [x + b * 0.7, y + b * 0.26, 9, "#6ab2f2"], [x - b * 0.86, y + b * 0.52, 8, "#7bd17b"], [x + b * 0.9, y + b * 0.5, 10, "#ff9ec4"]]);
    var arme = o.arme === false ? "" : g(l("M" + n(x - b * 0.8) + " -30 Q" + n(x - b * 1.06) + " " + n(y * 0.45) + " " + n(x - b * 0.98) + " " + n(y - 2) + " M" + n(x + b * 0.8) + " -30 Q" + n(x + b * 1.06) + " " + n(y * 0.45) + " " + n(x + b * 0.98) + " " + n(y - 2), arm, 23), "", o.klArme);
    return arme + hin + wer + vorn + (o.arme === false ? "" : k(x - b * 0.98, y + 3, 15, arm) + k(x + b * 0.98, y + 3, 15, arm) + l("M" + n(x - b * 0.98 - 6) + " " + n(y + 6) + " v7 M" + n(x - b * 0.98 + 2) + " " + n(y + 8) + " v7 M" + n(x + b * 0.98 - 2) + " " + n(y + 8) + " v7 M" + n(x + b * 0.98 + 6) + " " + n(y + 6) + " v7", "#8668d8", 3)) + (o.vorne || "");
  };

  // ---------- Was sonst noch dort ist ----------
  // Matschball: Hagel aus Wasser und Ammoniak, außen Eis, innen Matsch. Mitte (x, y), rund 40 breit; liegt: der Matsch rinnt nach unten (sonst fällt er gerade und zieht ihn nach)
  F.matschball = function (x, y, s, kl, liegt) {
    var form = "M-19 3 C-24 -11 -11 -21 1 -20 C15 -21 24 -9 20 4 C22 11 15 11 14 17 C12 24 7 22 6 16 C3 20 -1 26 -5 18 C-9 23 -14 18 -13 13 C-19 14 -21 9 -19 3 Z";
    return setze(g(p(form, "#c4e4e1", rand("#86b9b8", 2.5)), liegt ? "" : "scale(1 -1)") + p(liegt ? "M-13 -3 C-13 -12 -5 -16 2 -15 C-3 -11 -7 -7 -8 -1 Z" : "M-14 4 C-14 12 -7 16 0 16 C-6 12 -9 7 -9 1 Z", "#f4fffd") + k(7, liegt ? -5 : 6, 3, "#8fc3c1") + k(0, liegt ? 5 : -4, 2.500, "#8fc3c1") + k(11, liegt ? 4 : -4, 1.800, "#8fc3c1"), { x: x, y: y, s: s || 1, kl: kl }, 0, 0);
  };
  // Die Sonde Juno kreist seit 2016 um den Jupiter: drei Flügel mit Solarzellen, in der Mitte die Schüssel. Drei kleine Figuren aus Metall fahren wirklich mit; hier winken sie. Mitte (x, y), rund 70 breit.
  // Die Klasse juno zählt tests/pruefe.mjs: Sie ist auf jeder Seite zu finden
  F.juno = function (x, y, s, o) {
    o = o || {};
    var fl = "", i, fig = function (X, f, hut) { return g(r(-3.200, -9, 6.400, 9, 1.500, f) + k(0, -12, 3.800, "#dfe6ee") + hut + k(-1.300, -12.300, 0.800, T) + k(1.300, -12.300, 0.800, T) + l("M-1.500 -10.300 q1.500 1.200 3 0", T, 0.900) + l("M3 -7 L6.500 -12", f, 2), "translate(" + X + " -7)"); };
    for (i = 0; i < 3; i++) fl += g(p("M-6.500 -9 H6.500 L5 -36 H-5 Z", "#2f56a8") + l("M-6 -16 H6 M-5.500 -23 H5.500 M-5.200 -30 H5.200 M0 -9 V-36", "#8fb9f0", 1) + p("M-6.500 -9 H6.500 L5 -36 H-5 Z", "none", rand("#dbe5ee", 1.400)), "rotate(" + (i * 120) + ")");
    var h = g(fl, "", o.klFluegel) + p("M-10 -6 L0 -11.500 L10 -6 V6 L0 11.500 L-10 6 Z", "#c9d5e0", rand("#8fa3b8", 1.500)) + e(0, 0, 7.500, 7.500, "#f7fafc", rand("#aab6c2", 1.200)) + k(0, 0, 2, "#8fa3b8") +
      (o.leer ? "" : fig(-8, "#b9c6d3", l("M-3 -15 L0 -18 L3 -15", "#ffcf3d", 1.600)) + fig(0, "#d6dfe8", l("M-3.600 -14 Q0 -18 3.600 -14", "#a4b3c2", 2)) + fig(8, "#b9c6d3", l("M-3.400 -14.500 H3.400", "#8a7a63", 2)));
    return '<g class="juno">' + setze(h, { x: x, y: y, s: s || 1, dreh: o.dreh, kl: o.kl }, 0, 0) + "</g>";
  };
  // Io, der Mond mit den vielen Vulkanen: sieht aus wie eine Pizza. Mitte (x, y), Halbmesser R; biss: Winkel (Grad), an dem abgebissen ist; vulkan: Winkel des Vulkans am Rand, klVulkan: seine Bewegung
  F.io = function (x, y, R, o) {
    o = o || {};
    var id = F.id("p"), w = wuerfler(5), h = "", i, pol = function (g1, a) { var u = g1 * Math.PI / 180; return [n(Math.cos(u) * a), n(Math.sin(u) * a)]; };
    if (o.vulkan !== undefined) { var v = pol(o.vulkan, 97); h += g(g(p("M-9 6 C-8 -26 -34 -34 -30 -52 C-22 -46 -18 -46 -14 -58 C-8 -48 -2 -52 0 -70 C4 -52 10 -50 15 -58 C18 -46 24 -46 31 -51 C34 -34 9 -26 9 6 Z", "#ff6a3d") + p("M-5 6 C-4 -16 -16 -24 -12 -38 C-6 -32 -2 -36 0 -48 C3 -36 7 -32 12 -38 C16 -24 5 -16 5 6 Z", "#ffcf3d"), "", o.klVulkan), "translate(" + v[0] + " " + v[1] + ") rotate(" + (o.vulkan + 90) + ")"); }
    var kugel = k(0, 0, 100, "#d99a4a") + k(0, 0, 91, "#ffd25c") + k(-20, -22, 74, "#ffe07f") + p("M-70 -30 C-54 -58 -20 -44 -8 -60 C10 -76 42 -62 34 -42 C28 -24 4 -34 -10 -22 C-30 -6 -72 -8 -70 -30 Z", "#f7a93c", 'opacity=".75"') + p("M10 40 C26 22 62 26 68 42 C62 68 28 74 12 62 C4 54 4 48 10 40 Z", "#f7a93c", 'opacity=".75"');
    [[-48, -34, 15], [12, -56, 13], [52, -12, 16], [-22, 14, 17], [30, 40, 15], [-58, 38, 12], [-10, 66, 13]].forEach(function (q) { kugel += k(q[0], q[1], q[2], "#c9402f") + k(q[0] - 2, q[1] - 2, q[2] * 0.8, "#e05a45") + k(q[0] - q[2] * 0.3, q[1] - q[2] * 0.3, q[2] * 0.16, "#ffb39f") + k(q[0] + q[2] * 0.34, q[1] + q[2] * 0.2, q[2] * 0.14, "#ffb39f"); });
    [[-18, -30, 6], [38, -42, 5.500], [8, 8, 6], [-44, 4, 5], [62, 26, 5], [-34, 56, 5.500], [52, 62, 4.500], [6, 36, 4.500]].forEach(function (q) { kugel += k(q[0], q[1], q[2], "#3b2a2a") + k(q[0], q[1], q[2] * 0.42, "#ffd25c"); });
    for (i = 0; i < 7; i++) { var a = pol(w() * 360, 30 + w() * 50); kugel += e(a[0], a[1], 7, 3.600, "#5fae4e", 'transform="rotate(' + n(w() * 180) + " " + a[0] + " " + a[1] + ')"'); }
    if (o.biss !== undefined) {
      var m = pol(o.biss, 96), loch = [[0, 27], [-15, 20], [15, 20]].map(function (q) { var u = pol(o.biss + q[0] * 1.25, 97); return k(u[0], u[1], q[1], "#000"); }).join("");
      h += '<mask id="' + id + '"><rect x="-130" y="-130" width="260" height="260" fill="#fff"/>' + loch + '</mask><g mask="url(#' + id + ')">' + kugel + "</g>" + (o.faden ? g(o.faden, "translate(" + m[0] + " " + m[1] + ")") : "");
    } else h += kugel;
    return g(g(h, "scale(" + (R / 100).toFixed(4) + ")" + (o.dreh ? " rotate(" + o.dreh + ")" : "")), "translate(" + n(x) + " " + n(y) + ")") + "";
  };

  // ---------- Wer zu Besuch am Jupiter ist ----------
  // Angaben einer Figur für den Jupiter: platt und breit. w: wie sehr (1 = so wie auf der Sternenkarte; im Buch wird stärker übertrieben: „wie Palatschinken“)
  F.platt = function (o, w) { var z = F.verformt(1 + (F.SCHWERE.jupiter - 1) * (w === undefined ? 1 : w)); return mit({ sx: n(z[0] * 100) / 100, sy: n(z[1] * 100) / 100 }, o); };
})(FIGUREN);
