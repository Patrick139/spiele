// uranusland.js — für „Mampfi am Uranus“: Müffi, der Mief, der Mond aus Flicken, Schlafis Bett, das Riesenrad, Wecker, Taschenlampe, Zeitung, belegtes Brot, Wäscheklammern und das Ei zum Suchen.
// Erweitert FIGUREN (figuren.js, dinge.js, weltraum.js, kosmos.js, eis.js). Wie schwer es wo ist, steht in kosmos.js.

(function (F) {
  "use strict";
  var e = F.e, k = F.k, r = F.r, p = F.p, l = F.l, g = F.g, n = F.n, rand = F.rand, setze = F.setze, mit = F.mit, T = F.TINTE;

  // Zufall, der jedes Mal gleich ausfällt
  function wuerfler(saat) { var z = (saat * 7919) % 2147483647 || 1; return function () { z = (z * 16807) % 2147483647; return z / 2147483647; }; }

  // Himmel beim Uranus: unten wird es grünblau wie der Planet
  F.uhimmel = function (saat, frei) { return F.weltall("#0f1a44", "#2a5a80") + F.sternenfeld(80, saat, frei); };
  // Himmel über dem Flickenmond: Dort ist es finster
  F.unacht = function (saat, frei) { return F.weltall("#0b1030", "#2c2766") + F.sternenfeld(95, saat, frei); };

  // ---------- Mief ----------
  var MIEF = "#9db536", WOLKE = { k: "#e3eda0", hell: "#f5fad2", dunkel: "#bccb62" };
  // Drei Schlangenlinien, wie man sie über alten Käse zeichnet: unten in der Mitte (x, y), rund 50 breit und 60 hoch
  F.mief = function (x, y, s, kl, farbe) { return setze(l("M-22 0 q-9 -9 0 -18 t0 -18 M0 -4 q-9 -9 0 -18 t0 -18 t0 -10 M22 0 q-9 -9 0 -18 t0 -18", farbe || MIEF, 6), { x: x, y: y, s: s || 1, kl: kl }, 0, 0); };
  // Miefschwaden quer durchs Bild: Liste [y, Dicke, Deckkraft]. Sie ziehen von selbst langsam vorbei (i-wabert) und beim Antippen schneller (kl, "a-wabert"). Alle 120 Einheiten wiederholt sich die Welle, deshalb sieht man keinen Sprung. von: links davon ist keiner
  F.schwaden = function (liste, kl, von) {
    var h = g(g(liste.map(function (q, i) { var x, a = -140 + (i % 2) * 40, d = "M" + a + " " + q[0] + " q30 -20 60 0"; for (x = a + 60; x < 560; x += 60) d += " t60 0"; return l(d, "#c9e03c", q[1], 'opacity="' + q[2] + '"'); }).join(""), "", kl), "", "i-wabert");
    if (von === undefined) return h;
    var v = F.id("v"), m = F.id("m");
    return '<linearGradient id="' + v + '" gradientUnits="userSpaceOnUse" x1="' + von + '" y1="0" x2="' + (von + 110) + '" y2="0"><stop offset="0" stop-color="#000"/><stop offset="1" stop-color="#fff"/></linearGradient><mask id="' + m + '" maskUnits="userSpaceOnUse" x="-10" y="-10" width="420" height="340">' + r(-10, -10, 420, 340, 0, "url(#" + v + ")") + '</mask><g mask="url(#' + m + ')">' + h + "</g>";
  };
  // Pupswolke aus einem Bausch: Mitte (x, y), Halbmesser R
  F.bausch = function (x, y, R) { return k(x, y + R * 0.16, R * 1.06, "#a9bb4e") + k(x, y, R, "#cfdc7c") + k(x - R * 0.26, y - R * 0.3, R * 0.55, "#e3eda0"); };
  // Viele davon, Liste [x, y, R]. Sie kommen beim Antippen aus dem Punkt (ax, ay); takt: Bewegung, das % wird durch die Verspätung ersetzt ("||a-pufft%")
  F.pups = function (liste, ax, ay, takt) {
    var spaet = ["", " v1", " v2", " v3", " v5", " v8"];
    return liste.map(function (q, i) { return F.ziel(F.bausch(q[0], q[1], q[2]), ax - q[0], ay - q[1], takt.replace("%", spaet[Math.min(5, Math.floor(i * 6 / liste.length))])); }).join("");
  };

  // ---------- Müffi, die Wolke vom Uranus ----------
  // In den Wolken des Uranus ist Schwefelwasserstoff, das Gas, nach dem faule Eier riechen. Darum schaut Müffi ein bisschen aus wie ein Spiegelei: Der Bauch ist der Dotter.
  var PUFF = [[52, 130, 34], [148, 130, 34], [60, 90, 32], [140, 90, 32], [78, 62, 28], [118, 58, 32], [74, 162, 31], [126, 162, 31], [100, 168, 28], [100, 112, 60]];
  F.ARTEN.mueffi = { f: { k: WOLKE.k, arm: "#cfdc7c", fuss: "#cfdc7c", fleck: "#d3df86", bauch: "#ffc93c", backe: "#d9e58e", horn: MIEF },
    auge: { xl: 77, xr: 123, y: 98, r: 18.5 }, mund: [100, 124, 0.86], backe: [50, 150, 124], sl: [36, 132], sr: [164, 132], al: [14, 152], ar: [186, 152], dick: 21, fuss: [84, 116, 196, 1, 1],
    hinten: function (f, o) { return o.ohneMief ? "" : F.mief(100, 26, 0.92, o.klMief); },
    leib: function (f) {
      return PUFF.map(function (q) { return k(q[0], q[1] + 5, q[2] + 1.5, WOLKE.dunkel); }).join("") + PUFF.map(function (q) { return k(q[0], q[1], q[2], f.k); }).join("") +
        [[56, 80, 17], [112, 46, 17], [38, 120, 13]].map(function (q) { return k(q[0], q[1], q[2], WOLKE.hell); }).join("") + l("M150 78 q12 12 6 26 M128 178 q14 4 22 -8", f.arm, 5) +
        e(100, 162, 34, 23, "#f3ae1e") + e(100, 160, 33, 22, f.bauch) + e(88, 152, 10, 5, "#fff0b0", 'transform="rotate(-18 88 152)"');
    } };
  // Angaben wie bei jeder Figur, dazu ohneMief und klMief (Bewegung nur des Miefs)
  F.mueffi = function (o) { return F.monster("mueffi", mit({ beine: "keine", schatten: false, augen: "auf", mund: "lach" }, o)); };

  // ---------- Der Mond aus Flicken ----------
  // Vorbild ist Miranda: Sie schaut aus, als wäre sie aus Stücken zusammengesetzt, die nicht zueinander passen. Die Muster (Rillen, Winkel, Ringe) gibt es dort ähnlich.
  var STOFF = ["#8f9bd0", "#b3a4e2", "#7db3cc", "#a9c6dc", "#9c8fd4", "#c9bdec", "#86a9db", "#9ccfcf"];
  function muster(art, x, y, w, h, f) {
    var d = "", i, j;
    if (art === 0) { for (i = -h; i < w; i += 13) d += "M" + n(x + i) + " " + n(y + h) + " l" + n(h) + " " + n(-h) + " "; return l(d, f, 3); }
    if (art === 1) { for (i = 9; i < w; i += 17) for (j = 9; j < h; j += 16) d += k(x + i + (Math.round(j / 16) % 2) * 8, y + j, 3, f); return d; }
    if (art === 2) { for (i = 1; i < 5; i++) d += "M" + n(x + w * 0.5 - i * w * 0.12) + " " + n(y + h * 0.5) + " a" + n(i * w * 0.12) + " " + n(i * h * 0.13) + " 0 1 0 " + n(i * w * 0.24) + " 0 a" + n(i * w * 0.12) + " " + n(i * h * 0.13) + " 0 1 0 " + n(-i * w * 0.24) + " 0 "; return l(d, f, 3); }
    if (art === 3) { for (i = 0; i < h + 8; i += 13) d += "M" + n(x) + " " + n(y + i + 8) + " L" + n(x + w / 2) + " " + n(y + i) + " L" + n(x + w) + " " + n(y + i + 8) + " "; return l(d, f, 3); }
    if (art === 4) { for (i = 12; i < w; i += 20) d += "M" + n(x + i) + " " + n(y) + " v" + n(h) + " "; for (i = 12; i < h; i += 20) d += "M" + n(x) + " " + n(y + i) + " h" + n(w) + " "; return l(d, f, 3); }
    return "";
  }
  // Flickendecke im Rechteck (x, y, w, h) mit sp Spalten und ze Zeilen; saat: andere Stoffe. Der Umriss kommt von außen (Ausschnitt). takt: Bewegung jedes Flickens, das % wird durch die Verspätung seiner Spalte ersetzt; klNaht: Bewegung der Nähte
  F.flicken = function (x, y, w, h, sp, ze, saat, takt, klNaht) {
    var z = wuerfler(saat), P = [], bild = "", naht = "", i, j, a, b, c, d, id, f, pf, x0, y0, x1, y1, fw = w / sp, fh = h / ze, alt = -1, ort = function (q) { return n(q[0]) + " " + n(q[1]); };
    for (j = 0; j <= ze; j++) { P[j] = []; for (i = 0; i <= sp; i++) P[j][i] = [x + i * fw + (i > 0 && i < sp ? (z() - 0.5) * fw * 0.5 : 0), y + j * fh + (j > 0 && j < ze ? (z() - 0.5) * fh * 0.44 : 0)]; }
    for (j = 0; j < ze; j++) for (i = 0; i < sp; i++) {
      a = P[j][i]; b = P[j][i + 1]; c = P[j + 1][i + 1]; d = P[j + 1][i]; id = F.id("q");
      do f = Math.floor(z() * STOFF.length); while (f === alt); alt = f; f = STOFF[f];
      pf = "M" + ort(a) + " L" + ort(b) + " L" + ort(c) + " L" + ort(d) + " Z"; x0 = Math.min(a[0], d[0]); y0 = Math.min(a[1], b[1]); x1 = Math.max(b[0], c[0]); y1 = Math.max(c[1], d[1]);
      bild += g('<clipPath id="' + id + '">' + p(pf, "#000") + "</clipPath>" + p(pf, f, rand(f, 1)) + '<g clip-path="url(#' + id + ')" opacity=".42">' + muster(Math.floor(z() * 6), x0, y0, x1 - x0, y1 - y0, z() > 0.5 ? "#fff" : "#5d64a8") + "</g>", "", takt ? takt.replace("%", " w" + (i + 1)) : "");
      if (j) naht += "M" + ort(a) + " L" + ort(b) + " "; if (i) naht += "M" + ort(a) + " L" + ort(d) + " ";
    }
    return bild + g(l(naht, "rgba(58,60,120,.5)", 5.5) + l(naht, "#ffffff", 2.8, 'stroke-dasharray="7 7"'), "", klNaht);
  };
  // Land aus Flicken: d ist der Umriss, o: x, y, b, h (Rechteck, das die Decke bedeckt), sp, ze, rand (Pfad der hellen Kante), dunkel (0 bis 1: so finster ist es), takt und klNaht (Bewegung der Flicken und Nähte)
  F.flickenland = function (d, saat, o) {
    o = o || {}; var id = F.id("l"), y = o.y === undefined ? 170 : o.y;
    return '<clipPath id="' + id + '">' + p(d, "#000") + '</clipPath><g clip-path="url(#' + id + ')">' + F.flicken(o.x === undefined ? -12 : o.x, y, o.b || 424, o.h || 332 - y, o.sp || 6, o.ze || 3, saat, o.takt, o.klNaht) + (o.dunkel ? r(-12, -12, 424, 344, 0, "rgba(10,12,48," + o.dunkel + ")") : "") + "</g>" + (o.rand ? l(o.rand, "#e9e5fc", 4.5) : "");
  };
  // Schlafi im Bett: Kopf links auf dem Polster, Mitte des Gesichts ungefähr bei (x + 24, y); die Decke ist ein Stück vom Mond. o: Angaben für Schlafi, dazu klSchlafi, klDecke
  F.schlafbett = function (x, y, o) {
    o = o || {};
    var P = function (a, b) { return n(x + a) + " " + n(y + b); }, id = F.id("b"), saum = "M" + P(93, -41) + " Q" + P(77, 0) + " " + P(85, 39), d = "M" + P(92, -42) + " Q" + P(124, -68) + " " + P(164, -34) + " Q" + P(190, -8) + " " + P(196, 40) + " H" + n(x + 84) + " Q" + P(76, 0) + " " + P(92, -42) + " Z";
    var polster = "M" + P(-62, 34) + " Q" + P(-76, -2) + " " + P(-40, -10) + " Q" + P(6, -20) + " " + P(46, -2) + " Q" + P(60, 34) + " " + P(40, 38) + " H" + n(x - 52) + " Z";
    return e(x + 70, y + 40, 128, 9, "rgba(24,22,70,.4)") + p(polster, "#f6f8ff", rand("#c9d3f2", 3)) + l("M" + P(-44, 24) + " Q" + P(-10, 32) + " " + P(30, 26), "#dfe5f8", 4) +
      g(F.monster("schlafi", mit({ x: x + 116, y: y + 2, s: 0.78, dreh: -86, schatten: false, beine: "keine", armL: null, armR: null }, o)), "", o.klSchlafi) +
      g('<clipPath id="' + id + '">' + p(d, "#000") + '</clipPath><g clip-path="url(#' + id + ')">' + F.flicken(x + 56, y - 78, 150, 126, 3, 3, 31) + "</g>" + p(d, "none", rand("#6f76b8", 3.4)) + l(saum, "#ffffff", 12) + l(saum, "#d5dcf6", 3), "", o.klDecke);
  };

  // ---------- Das Riesenrad ----------
  F.kleinmond = function (x, y, R) { return k(x, y, R, "#aab2cc") + k(x - R * 0.12, y - R * 0.14, R * 0.84, "#d4daea") + [[-0.3, 0.1, 0.2], [0.34, -0.3, 0.16], [0.2, 0.42, 0.18]].map(function (q) { return k(x + q[0] * R, y + q[1] * R, q[2] * R, "#a5adc8"); }).join(""); };
  // Gondel: hängt am Mond im Nullpunkt; wer: Figur, ihre Füße stehen bei (0, 50); f: Farbe; kl: Bewegung nur der Figur
  F.gondel = function (wer, f, kl) { return l("M-26 30 L0 0 L26 30", "#8fa3b8", 3) + F.kleinmond(0, 0, 11) + g(wer || "", "", kl) + p("M-31 30 H31 L25 55 Q0 62 -25 55 Z", f) + p("M-29 39 H29 L27.5 46 H-27.5 Z", "#ffffff") + l("M-31 30 H31", "rgba(43,34,51,.22)", 3); };
  // Die Ringe des Uranus stehen aufrecht, außen kreisen die Monde: Das ist ein Riesenrad. Mitte (x, y), R: Halbmesser der Mondbahn, gondeln: Liste [Figur, Farbe], oben beginnt es, dann im Uhrzeigersinn; planet: Halbmesser der Kugel
  // Es dreht sich von selbst (i-rad), die Gondeln drehen sich zurück und bleiben aufrecht. klRad: Drehung beim Antippen (die Gondeln bekommen dazu „zurueck“), klRing: Bewegung nur der Ringe,
  // klGondeln: Bewegung aller Gondeln, klWer: Bewegung der Figuren darin (das % wird durch die Verspätung ersetzt)
  F.riesenrad = function (x, y, R, planet, gondeln, o) {
    o = o || {};
    var z = gondeln.length, ort = function (i, q) { var w = (i / z * 360 - 90) * Math.PI / 180; return [n(Math.cos(w) * q), n(Math.sin(w) * q)]; }, speichen = "", licht = "", i, q, zurueck = (o.klRad || "").split("|").map(function (t) { return t ? t + " zurueck" : ""; }).join("|");
    for (i = 0; i < z; i++) speichen += "M0 0 L" + ort(i, R).join(" ") + " ";
    for (i = 0; i < z * 4; i++) if (i % 4) { q = ort(i / 4, R); licht += k(q[0], q[1], 3.4, i % 2 ? "#ffe08a" : "#ff9ec4"); }
    var beine = "M0 0 L" + n(-R * 0.78) + " " + n(330 - y) + " M0 0 L" + n(R * 0.78) + " " + n(330 - y) + " M" + n(-R * 0.46) + " " + n((330 - y) * 0.59) + " H" + n(R * 0.46);
    return g(l(beine, "#b8434a", 12) + l(beine, "#ef8a8d", 3.4) +
      g(g(g(l(speichen, "#cfe9f2", 3, 'opacity=".5"') + k(0, 0, planet * 1.42, "none", rand("#d9f6f7", 3)) + k(0, 0, planet * 1.6, "none", rand("#9fd8de", 2)) + k(0, 0, R, "none", rand("#d9f6f7", 5)) + licht, "", o.klRing), "", o.klRad), "", "i-rad") + F.planet("uranus", 0, 0, planet, { ohneRing: true, dreh: 90 }) +
      g(g(g(gondeln.map(function (q, i) { return g(g(g(F.gondel(q[0], q[1], o.klWer ? o.klWer.replace("%", ["", " v2", " v5", " v8", " w4", " w5"][i % 6]) : ""), "", "i-rad zurueck"), "", zurueck), "translate(" + ort(i, R).join(" ") + ")"); }).join(""), "", o.klRad), "", "i-rad"), "", o.klGondeln), "translate(" + n(x) + " " + n(y) + ")");
  };

  // ---------- Was sonst noch dabei ist ----------
  // Wecker: Mitte (x, y), bei s = 1 rund 70 breit; zahl steht auf dem Zifferblatt, klZeiger: Bewegung nur des Zeigers
  F.wecker = function (x, y, s, zahl, kl, klZeiger) {
    return setze(l("M-16 28 L-24 40 M16 28 L24 40", "#c0392b", 6) + e(-20, -30, 13, 9, "#ffcf3d", rand("#e0a91f", 2) + ' transform="rotate(-34 -20 -30)"') + e(20, -30, 13, 9, "#ffcf3d", rand("#e0a91f", 2) + ' transform="rotate(34 20 -30)"') + l("M0 -36 V-44 M-7 -45 H7", "#c0392b", 5) +
      k(0, 0, 34, "#e5484d") + k(0, 0, 27, "#fffdf7") + [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(function (i) { return l("M" + n(Math.sin(i * Math.PI / 6) * 22) + " " + n(-Math.cos(i * Math.PI / 6) * 22) + " L" + n(Math.sin(i * Math.PI / 6) * 25) + " " + n(-Math.cos(i * Math.PI / 6) * 25), "#8a8472", 2.4); }).join("") + g(l("M0 0 V-19", "#e5484d", 3.4), "", klZeiger) + k(0, 0, 3.6, "#e5484d") + F.t(0, 15, String(zahl), 21, T), { x: x, y: y, s: s || 1, kl: kl }, 0, 0);
  };
  // Taschenlampe: Mitte (x, y); dreh: wohin sie leuchtet (Grad, 0 = nach rechts)
  F.taschenlampe = function (x, y, s, dreh) { return setze(r(-22, -7, 34, 14, 4, "#e5484d") + r(-14, -9.5, 9, 4, 2, "#ffcf3d") + p("M10 -9 L25 -15 V15 L10 9 Z", "#ffcf3d", rand("#e0a91f", 2)) + e(26, 0, 4, 14, "#fff9d6"), { x: x, y: y, s: s || 1, dreh: dreh }, 0, 0); };
  // Trichter zum Hineinrufen: Mundstück bei (x, y), Öffnung rechts
  F.trichter = function (x, y, s, dreh, kl) { return setze(p("M0 -6 L46 -25 Q52 0 46 25 L0 6 Z", "#ffcf3d", rand("#e0a91f", 3)) + e(47, 0, 6, 24, "#f0b52a", rand("#e0a91f", 2)) + r(-8, -7, 11, 14, 3, "#e5484d"), { x: x, y: y, s: s || 1, dreh: dreh, kl: kl }, 0, 0); };
  // Zeitung, aufgeschlagen: Mitte (x, y), 100 breit
  F.zeitung = function (x, y, s, dreh) { return setze(r(-50, -28, 100, 56, 4, "#f7f3e6", rand("#c9c0a5", 3)) + l("M0 -26 V26 M-42 -15 H-10 M-42 -4 H-10 M-42 7 H-10 M-42 18 H-20 M10 9 H42 M10 19 H34", "#8a8472", 3.2) + r(10, -18, 31, 19, 2, "#b9c0d6") + F.planet("uranus", 26, -8, 6, { dreh: 82 }), { x: x, y: y, s: s || 1, dreh: dreh }, 0, 0); };
  // Belegtes Brot: Mitte (x, y), rund 64 breit; bisse: 0 bis 3, von rechts her
  F.jausenbrot = function (x, y, s, dreh, bisse) {
    var h = p("M-30 -13 C-35 -28 35 -28 30 -13 L28 -4 H-28 Z", "#e2b06a", rand("#b97f3e", 2.4)) + l("M-20 -20 Q0 -26 18 -21", "#f3cf95", 3.4) + p("M-32 -5 q8 7 16 0 t16 0 t16 0 t16 0 V1 H-32 Z", "#8cc862") + r(-31, -1, 62, 6, 2, "#ffcf3d") + r(-29, 4, 58, 5, 2, "#e8786f") + r(-28, 8, 56, 9, 4, "#e2b06a", rand("#b97f3e", 2.4)), id, i, loch = "";
    if (bisse) { id = F.id("m"); for (i = 0; i < bisse; i++) loch += k(31 - i * 15, -12, 9.5, "#000") + k(33 - i * 15, 2, 10, "#000") + k(29 - i * 15, 14, 9, "#000") + r(31 - i * 15, -34, 60, 60, 0, "#000"); h = '<mask id="' + id + '">' + r(-50, -50, 100, 100, 0, "#fff") + loch + '</mask><g mask="url(#' + id + ')">' + h + "</g>"; }
    return setze(h, { x: x, y: y, s: s || 1, dreh: dreh }, 0, 0);
  };
  // Wäscheklammer: Mitte (x, y), 52 lang, zwickt unten zu
  F.kluppe = function (x, y, s, dreh) { return setze(p("M-7 -26 L-1 -26 L2 0 L-1 26 L-6 26 L-9 0 Z", "#e2b679", rand("#a9774a", 1.6)) + p("M7 -26 L1 -26 L-2 0 L1 26 L6 26 L9 0 Z", "#f0cd97", rand("#a9774a", 1.6)) + r(-10, -4, 20, 6, 2.4, "#aab6c2", rand("#7f8c99", 1.2)), { x: x, y: y, s: s || 1, dreh: dreh }, 0, 0); };
  F.flocke = function (x, y, R, kl) { var d = "", i, u; for (i = 0; i < 3; i++) { u = i * Math.PI / 3 + 0.3; d += "M" + n(x + Math.cos(u) * R) + " " + n(y + Math.sin(u) * R) + " L" + n(x - Math.cos(u) * R) + " " + n(y - Math.sin(u) * R) + " "; } return g(l(d, "#dff5fd", R * 0.28), "", kl); };

  // Das Ei zum Suchen: Auf jeder Seite hat es einen Sprung mehr (0 bis 11), und zum Schluss (kueken) schaut jemand heraus. Mitte (x, y), bei s = 1 rund 28 breit und 35 hoch.
  // Die Klasse ei zählt tests/pruefe.mjs: Es ist auf jeder Seite zu finden
  var SPRUNG = ["M-2 -13 l3.500 4", "M1.500 -9 l-4 4", "M-2.500 -5 l-5 3", "M-7.500 -2 l3 5", "M1.500 -9 l6 2.500", "M7.500 -6.500 l-2 5.500", "M5.500 -1 l5 4", "M-4.500 3 l-6 2", "M-4.500 3 l4.500 4.500", "M0 7.500 l5.500 -3.500", "M5.500 4 l3 6"];
  F.sprungei = function (x, y, s, spruenge, o) {
    o = o || {};
    var h, schale = "#fff7e2", kante = rand("#d9c7a0", 1.8);
    if (o.kueken) h = l("M-1 -20 q-3 -6 -7 -5 M0 -21 q0 -6 4 -7", "#e0a91f", 2.6) + k(0, -9, 12.5, "#ffd84d") + k(-4.6, -11, 2.3, T) + k(4.6, -11, 2.3, T) + k(-3.9, -11.7, 0.8, "#fff") + k(5.3, -11.7, 0.8, "#fff") + p("M-3.4 -7.5 H3.4 L0 -3 Z", "#f0842c") + p("M-14 -2 L-9 2.500 L-4.500 -3 L0 2.500 L4.500 -3 L9 2.500 L14 -2 C14 11 8 16 0 16 C-8 16 -14 11 -14 -2 Z", schale, kante) + g(p("M-12.500 0 L-8 -4 L-3.500 0.500 L1 -4 L5.500 0.500 L12.500 -3 C11 -15 6 -19 0 -19 C-7 -19 -11.500 -11 -12.500 0 Z", schale, kante), "translate(23 13) rotate(112) scale(.84)");
    else h = p("M0 -19 C8 -19 14 -6 14 3 C14 12 8 16 0 16 C-8 16 -14 12 -14 3 C-14 -6 -8 -19 0 -19 Z", schale, kante) + e(-5, -7, 3.4, 5, "#ffffff", 'transform="rotate(18 -5 -7)"') + (spruenge ? l(SPRUNG.slice(0, spruenge).join(" "), "#8d7a55", 1.9) : "");
    return '<g class="ei">' + setze(h, { x: x, y: y, s: s || 1, dreh: o.dreh, kl: o.kl }, 0, 0) + "</g>";
  };
})(FIGUREN);
