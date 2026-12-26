// plutoland.js — für „Mampfi am Pluto“: Schmolli mit dem versteckten Herzen, die Zwerge von den anderen Zwergplaneten, der Gartenzwerg zum Suchen, der Pluto mit seinem großen Mond, der Boden dort, Besen, Haken und Kreuz.
// Erweitert FIGUREN (figuren.js, dinge.js, weltraum.js, kosmos.js, neptunland.js). Wie schwer es wo ist, steht in kosmos.js.

(function (F) {
  "use strict";
  var e = F.e, k = F.k, r = F.r, p = F.p, l = F.l, g = F.g, n = F.n, rand = F.rand, setze = F.setze, mit = F.mit, T = F.TINTE;

  // Zufall, der jedes Mal gleich ausfällt
  function wuerfler(saat) { var z = (saat * 7919) % 2147483647 || 1; return function () { z = (z * 16807) % 2147483647; return z / 2147483647; }; }
  // Dellen: Liste [x, y, Halbmesser], dunkler Rand f, heller Boden h
  function dellen(liste, f, h) { return liste.map(function (q) { return e(q[0], q[1], q[2], q[2] * 0.74, f) + e(q[0], q[1] + q[2] * 0.2, q[2] * 0.72, q[2] * 0.48, h); }).join(""); }

  // Herz als Pfad, rund 70 breit und 64 hoch, Mitte beim Nullpunkt. Bei Schmolli und beim Pluto ist es dasselbe
  var HERZ = "M0 26 C-40 0 -43 -25 -25 -33 C-12 -38 -3 -29 0 -19 C3 -29 12 -38 25 -33 C43 -25 40 0 0 26 Z";
  F.herzform = function (x, y, s, f, rf, d, kl) { return setze(p(HERZ, f || "#fffbf0", rf ? rand(rf, d || 3) : ""), { x: x, y: y, s: s || 1, kl: kl }, 0, 0); };

  // ---------- Zwergenmütze ----------
  // In den Koordinaten einer Figur (Rand rund um y = 76, Spitze nach rechts geknickt); f Farbe, h hell, d dunkler Rand
  F.zwergenmuetze = function (f, h, d) {
    return p("M50 76 Q58 28 98 -10 Q124 -32 152 -12 Q130 -12 128 8 Q142 40 150 76 Q100 58 50 76 Z", f || "#e5484d") + p("M50 76 Q58 28 98 -10 Q108 -19 119 -22 Q84 14 76 68 Q62 70 50 76 Z", h || "#ff7a75") + l("M50 76 Q100 57 150 76", d || "#b8343a", 11);
  };
  // Dieselbe Mütze ohne Kopf: Mitte des unteren Rands bei (x, y)
  F.zwergenmuetzeBei = function (x, y, s, dreh, kl) { return setze(F.zwergenmuetze(), { x: x, y: y, s: s, dreh: dreh, kl: kl }, 100, 78); };

  // ---------- Schmolli ----------
  // Er schaut aus wie der Pluto selber: rund, hellbraun, links ein dunkler Fleck. Das Herz am Bauch versteckt er unter den verschränkten Armen (zu: true), bis er sie auf Seite 13 aufmacht.
  function kugelhaut(cx, cy, R, id) {
    return k(cx, cy, R, "#d9b48c") + '<g clip-path="url(#' + id + ')">' + k(cx - 14 * R / 70, cy - 22 * R / 70, 62 * R / 70, "#e9cda9") +
      g(p("M-80 6 Q-56 -8 -36 4 Q-22 14 -10 10 Q-2 22 -16 30 Q-40 40 -80 34 Z", "#9a6146") + p("M80 -2 Q58 -10 46 4 Q40 14 54 20 Q66 24 80 20 Z", "#b27a5a") + p("M-80 34 Q-40 40 -16 30 Q-6 40 4 60 L-80 80 Z", "#c99b76") + p("M80 34 Q56 34 44 46 Q30 60 20 78 H80 Z", "#c99b76"), "translate(" + cx + " " + cy + ") scale(" + n(R / 70) + ")") + "</g>";
  }
  F.ARTEN.schmolli = { f: { k: "#e6caa6", arm: "#d1a67d", fuss: "#a2623f", fleck: "#c08a63", bauch: "#fff7ea", backe: "#f0b79a", horn: "#9a6146" },
    auge: { xl: 77, xr: 123, y: 96, r: 18 }, mund: [100, 114, 0.7], backe: [46, 154, 118], sl: [36, 134], sr: [164, 134], al: [12, 160], ar: [188, 160], dick: 21, fuss: [74, 126, 192, 21, 11],
    hinten: function () { return ""; },
    leib: function (f, o) {
      var id = F.id("s");
      return '<clipPath id="' + id + '">' + k(100, 124, 70, "#000") + "</clipPath>" + kugelhaut(100, 124, 70, id) + k(58, 76, 6, "#d9b891") + k(148, 82, 5, "#d9b891") + k(120, 64, 4, "#d9b891") + (o.zu ? "" : F.herzform(100, 167, 0.76, "#fffdf6", "#b98a62", 3.4, o.klHerz)) + k(100, 124, 70, "none", rand("#b98a62", 2.4));
    } };
  // Angaben wie bei jeder Figur, dazu zu (Arme verschränkt, vom Herzen ist nichts zu sehen) und klHerz (Bewegung nur des Herzens)
  F.schmolli = function (o) {
    o = mit({ schatten: false, augen: "auf" }, o);
    if (o.zu) o = mit(o, { armL: null, armR: null, vorne: (o.vorne || "") + ["M36 136 Q72 180 140 162", "M164 136 Q128 182 60 157"].map(function (d) { return l(d, "#a57549", 25) + l(d, "#d1a67d", 20); }).join("") });
    return F.monster("schmolli", o);
  };
  // Von hinten: kein Gesicht und kein Herz
  F.schmolliHinten = function (o) {
    var id = F.id("s");
    return setze(e(74, 192, 21, 11, "#a2623f") + e(126, 192, 21, 11, "#a2623f") + l("M36 130 Q14 142 30 158", "#d1a67d", 21) + l("M164 130 Q186 142 170 158", "#d1a67d", 21) + '<clipPath id="' + id + '">' + k(100, 124, 70, "#000") + "</clipPath>" + kugelhaut(100, 124, 70, id) + k(80, 84, 7, "#d9b891") + k(128, 78, 5, "#d9b891") + k(112, 104, 9, "#d9b891") + k(66, 116, 4, "#d9b891") + k(100, 124, 70, "none", rand("#b98a62", 2.4)) + (o.kopf || ""), o, 100, 200);
  };

  // ---------- Die Zwerge von nebenan ----------
  // Jeder schaut aus wie sein Zwergplanet: Ceres ist grau mit weißen Salzflecken, Haumea ein weißes Ei, weil sie sich so schnell dreht, Makemake rötlich (sein Spitzname war „Osterhase“), Eris hell wie Schnee und ganz weit draußen, darum trägt sie einen Schal.
  F.ARTEN.ceres = { f: { k: "#b7b2ac", arm: "#9d978f", fuss: "#7d766e", fleck: "#a29c95", bauch: "#d6d1ca", backe: "#cfc6bd", horn: "#8b847c" },
    auge: { xl: 80, xr: 120, y: 104, r: 16 }, mund: [100, 128, 0.8], backe: [54, 146, 126], sl: [44, 134], sr: [156, 134], al: [22, 164], ar: [178, 164], dick: 19, fuss: [78, 122, 193, 19, 10], hinten: function () { return ""; },
    leib: function (f) { return k(100, 132, 60, f.k) + dellen([[58, 104, 8], [146, 112, 7], [56, 156, 9], [142, 162, 10]], "#a29c95", "#c5c0ba") + e(100, 166, 34, 17, f.bauch) + k(94, 164, 6.5, "#fff") + k(108, 168, 4, "#fff") + k(102, 158, 2.6, "#fff"); },
    schmuck: function () { return F.zwergenmuetze("#f0b429", "#ffd66b", "#c98a14"); } };
  F.ARTEN.haumea = { f: { k: "#eef2f6", arm: "#d5dde6", fuss: "#a9b6c6", fleck: "#d5dde6", bauch: "#ffffff", backe: "#e2e9f0", horn: "#a9b6c6" },
    auge: { xl: 78, xr: 122, y: 118, r: 16 }, mund: [100, 140, 0.8], backe: [48, 152, 140], sl: [24, 146], sr: [176, 146], al: [4, 172], ar: [196, 172], dick: 18, fuss: [78, 122, 193, 19, 10], hinten: function () { return ""; },
    leib: function (f) { return e(100, 142, 88, 50, f.k) + e(36, 140, 14, 18, "#d98b78", 'opacity=".75"') + e(100, 172, 38, 14, f.bauch) + e(100, 142, 88, 50, "none", rand("#b9c5d3", 2.4)); },
    schmuck: function () { return g(F.zwergenmuetze("#2fae9f", "#6fd6c8", "#1f8276"), "translate(0 20)"); } };
  F.ARTEN.makemake = { f: { k: "#cf7350", arm: "#b85f3e", fuss: "#91452b", fleck: "#b85f3e", bauch: "#f3c3a4", backe: "#e79a78", horn: "#91452b" },
    auge: { xl: 80, xr: 120, y: 106, r: 16 }, mund: [100, 129, 0.85], backe: [52, 148, 128], sl: [40, 136], sr: [160, 136], al: [18, 166], ar: [182, 166], dick: 19, fuss: [76, 124, 193, 19, 10], hinten: function () { return ""; },
    leib: function (f) { return k(100, 133, 62, f.k) + dellen([[56, 112, 7], [148, 108, 6], [150, 158, 8]], "#b85f3e", "#dd8a68") + e(100, 168, 36, 18, f.bauch); },
    schmuck: function () { return p("M70 44 Q46 -6 62 -30 Q82 -18 88 32 Z", "#fff") + p("M72 34 Q58 0 65 -16 Q77 -6 82 30 Z", "#ffb6c8") + p("M112 32 Q118 -20 138 -30 Q152 -6 130 44 Z", "#fff") + p("M116 30 Q124 -8 136 -16 Q142 0 126 36 Z", "#ffb6c8") + p("M50 78 Q56 34 100 30 Q144 34 150 78 Q100 60 50 78 Z", "#ff9a3d") + p("M50 78 Q56 34 100 30 Q74 40 70 70 Q58 72 50 78 Z", "#ffbf7d") + l("M50 78 Q100 59 150 78", "#d9731b", 11); } };
  F.ARTEN.eris = { f: { k: "#dcebf8", arm: "#bfd5ea", fuss: "#8fa9c6", fleck: "#c6daee", bauch: "#ffffff", backe: "#d3e3f3", horn: "#8fa9c6" },
    auge: { xl: 78, xr: 122, y: 100, r: 17 }, mund: [100, 124, 0.85], backe: [50, 150, 123], sl: [38, 130], sr: [162, 130], al: [16, 162], ar: [184, 162], dick: 20, fuss: [74, 126, 192, 20, 10], hinten: function () { return ""; },
    leib: function (f) { return k(100, 126, 68, f.k) + dellen([[54, 92, 6], [150, 98, 7], [48, 146, 6]], "#c6daee", "#e9f3fc") + e(100, 166, 38, 19, f.bauch) + l("M42 154 Q100 180 158 154", "#5b8def", 13) + l("M126 164 V190", "#5b8def", 12) + l("M52 158 l6 10 M80 167 l5 10 M112 168 l3 9 M142 161 l-2 9", "#8fb2f5", 3.4); },
    schmuck: function () { return F.zwergenmuetze("#5b8def", "#9bbcf7", "#3a66c0"); } };
  F.zwergi = function (art, o) { return F.monster(art, mit({ schatten: false, augen: "auf", mund: "lach" }, o)); };

  // ---------- Gartenzwerg ----------
  // Auf jeder Seite steht einer (Klasse zwerg), auf der letzten ist er der siebte. Fuß bei (x, y), bei s = 1 rund 114 hoch. o: ding (was er in der Hand hat), spiegel, dreh, kl, handL, handR
  var DING = {
    laterne: function (a, b) { return l("M" + a + " " + b + " v8", "#6f7f92", 2.4) + r(a - 7, b + 8, 14, 18, 3, "#6f7f92") + r(a - 4.5, b + 11, 9, 12, 2, "#ffe27a") + F.schein(a, b + 17, 22, "#ffd25c", 0.7); },
    angel: function (a, b) { return l("M" + (a - 6) + " " + (b + 14) + " L" + (a + 34) + " " + (b - 46), "#a8743f", 3.4) + l("M" + (a + 34) + " " + (b - 46) + " V" + (b + 26), "#e8edf6", 1.6); },
    besen: function (a, b) { return l("M" + a + " " + (b - 26) + " V" + (b + 24), "#a8743f", 3.6) + p("M" + (a - 5) + " " + (b + 22) + " H" + (a + 5) + " L" + (a + 10) + " " + (b + 36) + " H" + (a - 10) + " Z", "#e8b64c"); },
    fernrohr: function (a, b) { return l("M" + (a - 12) + " " + (b - 26) + " L" + (a + 10) + " " + (b - 36), "#6f7f92", 7) + l("M" + (a + 10) + " " + (b - 36) + " L" + (a + 18) + " " + (b - 40), "#bfe9fb", 9); },
    gabel: function (a, b) { return l("M" + a + " " + (b + 12) + " V" + (b - 22), "#9fb0c3", 3) + l("M" + (a - 5) + " " + (b - 32) + " v8 q5 6 10 0 v-8 M" + a + " " + (b - 32) + " v10", "#9fb0c3", 2.6); },
    herz: function (a, b) { return l("M" + a + " " + b + " q6 -16 2 -30", "#cfd6ea", 1.8) + F.herzform(a + 2, b - 44, 0.42, "#ff5d7e"); },
    schaufel: function (a, b) { return l("M" + a + " " + (b - 26) + " V" + (b + 20), "#a8743f", 3.6) + p("M" + (a - 7) + " " + (b + 18) + " H" + (a + 7) + " V" + (b + 28) + " Q" + a + " " + (b + 38) + " " + (a - 7) + " " + (b + 28) + " Z", "#9fb0c3"); }
  };
  F.gartenzwerg = function (x, y, s, o) {
    o = o || {}; var hr = o.handR || [27, -34], hl = o.handL || [-24, -28], arm = function (sx, h, u) { return l("M" + sx + " -42 Q" + n((h[0] + sx) / 2 + u) + " " + n((h[1] - 42) / 2 + 2) + " " + h[0] + " " + h[1], "#2f6fb5", 9); };
    var h = e(0, 0, 25, 5, "#6fae57") + r(-17, -12, 15, 12, 4, "#5b3a21") + r(2, -12, 15, 12, 4, "#5b3a21") + r(-16, -24, 32, 15, 5, "#4b8f55") + arm(-15, hl, -6) + k(hl[0], hl[1], 5, "#ffd9b8") +
      p("M-19 -16 Q-24 -50 0 -52 Q24 -50 19 -16 Q0 -10 -19 -16 Z", "#3b82c9") + r(-20, -28, 40, 6.5, 2, "#5b3a21") + r(-4.5, -29.5, 9, 9.5, 2, "#ffcf3d") + arm(15, hr, 6) + (o.ding ? DING[o.ding](hr[0], hr[1]) : "") + k(hr[0], hr[1], 5, "#ffd9b8") +
      k(0, -62, 15, "#ffd9b8") + p("M-16 -62 Q-20 -36 0 -25 Q20 -36 16 -62 Q12 -52 0 -53 Q-12 -52 -16 -62 Z", "#ffffff") + l("M-9 -52 Q-4 -56 0 -52 Q4 -56 9 -52", "#e3e8ef", 3) + k(0, -58, 5, "#ff9f80") + k(-6, -65, 2.1, T) + k(6, -65, 2.1, T) + k(-10, -59, 2.6, "#ffb39a") + k(10, -59, 2.6, "#ffb39a") +
      p("M-18 -68 Q-14 -94 2 -114 Q12 -94 18 -68 Q0 -77 -18 -68 Z", "#e5484d") + p("M-18 -68 Q-14 -94 2 -114 Q-3 -94 -6 -73 Q-12 -72 -18 -68 Z", "#ff7a75");
    return '<g class="zwerg">' + setze(h, { x: x, y: y, s: s || 1, dreh: o.dreh, spiegel: o.spiegel, kl: o.kl }, 0, 0) + "</g>";
  };

  // ---------- Der Pluto und sein großer Mond ----------
  // Mitte (x, y), Halbmesser R. hinten: die Seite ohne Herz; dreh: Grad. Das Herz ist eine Ebene aus Eis, links davon liegt ein dunkler Fleck
  F.pluto = function (x, y, R, o) {
    o = o || {}; var id = F.id("p");
    return setze('<clipPath id="' + id + '">' + k(0, 0, 100, "#000") + "</clipPath>" + k(0, 0, 100, "#d3ad84") + '<g clip-path="url(#' + id + ')">' + k(-22, -34, 88, "#e4c7a0") + e(-10, -92, 70, 26, "#e4c691") +
      p("M-110 10 Q-80 -8 -54 6 Q-34 20 -18 16 Q-6 34 -26 46 Q-60 60 -110 50 Z", "#8f5840") + p("M110 -8 Q84 -16 74 4 Q72 20 88 26 L110 28 Z", "#a86f50") + p("M-110 50 Q-60 60 -26 46 Q-10 62 4 92 L-60 110 Z", "#c4946c") + p("M110 46 Q76 48 60 66 Q42 84 36 110 H110 Z", "#c4946c") +
      (o.hinten ? "" : g(g(p(HERZ, "#fffbf0", rand("#c79f77", 2.6)) + p("M0 26 C40 0 43 -25 25 -33 C12 -38 3 -29 0 -19 Z", "#f6e6d0"), "", o.klHerz), "translate(22 22) rotate(-6) scale(1.34)")) +
      dellen([[-44, -40, 8], [-12, -62, 6], [38, -54, 9], [-70, -20, 5], [60, -30, 5], [-20, 76, 6], [66, 78, 6]], "#cba77f", "#e6cba5") + k(-24, -26, 134, "none", rand("rgba(24,16,60,.22)", 58)) + "</g>", { x: x, y: y, s: R / 100, dreh: o.dreh, kl: o.kl }, 0, 0);
  };
  // Charon: grau, oben eine rote Kappe (dort liegt, was vom Pluto herüberweht), in der Mitte ein langer Graben
  F.charon = function (x, y, R, kl) {
    var id = F.id("c");
    return setze('<clipPath id="' + id + '">' + k(0, 0, 100, "#000") + "</clipPath>" + k(0, 0, 100, "#a9aab4") + '<g clip-path="url(#' + id + ')">' + k(-20, -20, 88, "#c3c4cc") + p("M-110 -110 H110 V-52 Q70 -30 40 -44 Q8 -28 -26 -42 Q-60 -30 -110 -54 Z", "#d2664f") + p("M-110 -110 H110 V-70 Q60 -52 30 -64 Q0 -52 -34 -64 Q-64 -54 -110 -74 Z", "#b5452f") +
      l("M-96 22 Q-50 8 -10 20 T60 12 T104 20", "#8d8f9b", 6) + l("M-96 16 Q-50 2 -10 14 T60 6 T104 14", "#dcdde3", 3) + dellen([[-40, 52, 12], [34, 46, 9], [6, 72, 7], [62, 60, 6], [-66, -8, 7], [44, -12, 8]], "#8d8f9b", "#cfd0d8") + k(-24, -26, 134, "none", rand("rgba(20,16,60,.24)", 58)) + "</g>", { x: x, y: y, s: R / 100, kl: kl }, 0, 0);
  };
  // Boden am Pluto, von Rand zu Rand: hinten blauer Dunst und Berge aus Wassereis mit rotem Schnee, davor die helle Ebene mit ihren Feldern, vorne rötlicher Boden. y: Horizont in der Mitte; saat: andere Berge; o: flach (keine Berge), frei ([[x1, x2], …] ohne Berge)
  F.plutoland = function (y, saat, o) {
    o = o || {}; var z = wuerfler(saat), id = F.id("b"), kante = "M-10 " + (y + 14) + " Q200 " + (y - 16) + " 410 " + (y + 14), i, x, H, B, u;
    var h = l("M-10 " + (y + 8) + " Q200 " + (y - 22) + " 410 " + (y + 8), "#6fb1ff", 16, 'opacity=".28"') + l("M-10 " + (y + 10) + " Q200 " + (y - 20) + " 410 " + (y + 10), "#a6d3ff", 6, 'opacity=".5"'), berg = function (Q, f) { return p("M" + Q.map(function (q) { return n(x + q[0] * B) + " " + n(u - q[1] * H + (q[2] || 0)); }).join(" L") + " Z", f); };
    if (!o.flach) for (i = 0; i < 9; i++) {
      x = -10 + i * 52 + z() * 20; H = 22 + z() * 34; B = 26 + z() * 16; u = y + 20 - 24 * Math.sin((x + 10) / 420 * Math.PI); if ((o.frei || []).some(function (q) { return x > q[0] && x < q[1]; })) continue;
      h += berg([[-1, 0, 8], [-0.35, 1], [0.2, 0.62], [0.5, 0.8], [1, 0, 8]], "#b8cbdd") + berg([[-0.35, 1], [0.2, 0.62], [0.05, 0, 8], [-0.5, 0, 8]], "#8fa7c0") + berg([[-0.35, 1], [-0.62, 0.55], [-0.3, 0.62], [-0.05, 0.52]], "#d98a74");
    }
    return h + '<clipPath id="' + id + '">' + p(kante + " V330 H-10 Z", "#000") + '</clipPath><g clip-path="url(#' + id + ')">' + r(-10, y - 30, 420, 360 - y, 0, "#f6e6cf") + l(F.netz(-20, y - 10, 440, 340 - y, 74, saat), "#e2c7a3", 5, 'opacity=".75"') + p("M-10 " + (y + 74) + " q60 -18 120 -2 t110 -4 t100 6 t100 -6 V330 H-10 Z", "#c98a68") + p("M-10 " + (y + 84) + " q60 -18 120 -2 t110 -4 t100 6 t100 -6 V330 H-10 Z", "#b87553") + "</g>" + l(kante, "#fffaf0", 4);
  };
  // Die Sonne, vom Pluto aus gesehen: nur ein sehr heller Stern
  F.fernsonne = function (x, y, s, kl) { s = s || 1; return F.schein(x, y, 34 * s, "#fff3b8", 0.9) + F.glanz(x, y, 17 * s, kl) + k(x, y, 4.6 * s, "#fffbe6"); };

  // ---------- Besen, Haken, Kreuz ----------
  // Besen: Hand bei (x, y), w Winkel (0: Borsten unten)
  F.besen = function (x, y, w, s, kl) { return setze(l("M0 -46 V46", "#a8743f", 6.5) + p("M-9 42 H9 L20 78 Q0 86 -20 78 Z", "#f0c04f") + l("M-9 58 L-13 80 M-3 56 L-4 82 M3 56 L5 82 M9 58 L14 80", "#c9952f", 2.4) + r(-11, 40, 22, 8, 3, "#e5484d"), { x: x, y: y, s: s || 1, dreh: w, kl: kl }, 0, 0); };
  F.haken = function (x, y, s, kl) { return setze(l("M-9 0 L-2 8 L11 -10", "#fff", 9) + l("M-9 0 L-2 8 L11 -10", "#37b24d", 5.4), { x: x, y: y, s: s || 1, kl: kl }, 0, 0); };
  F.kreuz = function (x, y, s, kl) { return setze(l("M-10 -10 L10 10 M10 -10 L-10 10", "#fff", 10) + l("M-10 -10 L10 10 M10 -10 L-10 10", "#e5484d", 6), { x: x, y: y, s: s || 1, kl: kl }, 0, 0); };
})(FIGUREN);
