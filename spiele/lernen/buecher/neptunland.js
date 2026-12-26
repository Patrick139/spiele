// neptunland.js — für „Mampfi am Neptun“: Itti und sein Rückspiegel, sein Mond mit der Melonenschale, Geysire, die Torte mit der Zahlenkerze, Creme, Pflaster, Partyhut, Diamanten, Sturm und das Schild, das Runden zählt.
// Erweitert FIGUREN (figuren.js, dinge.js, weltraum.js, kosmos.js). Wie schwer es wo ist, steht in kosmos.js.

(function (F) {
  "use strict";
  var e = F.e, k = F.k, r = F.r, p = F.p, l = F.l, g = F.g, n = F.n, rand = F.rand, setze = F.setze, mit = F.mit, T = F.TINTE;

  // Zufall, der jedes Mal gleich ausfällt
  function wuerfler(saat) { var z = (saat * 7919) % 2147483647 || 1; return function () { z = (z * 16807) % 2147483647; return z / 2147483647; }; }

  // ---------- Der große Mond vom Neptun ----------
  // Vorbild ist Triton: Ein Teil von ihm schaut aus wie die Schale einer Zuckermelone, unten liegt rosa Eis mit dunklen Streifen, und aus Geysiren steigt Stickstoff auf.
  var SCHALE = { k: "#a9cf9f", hell: "#c3e0b4", netz: "#f3f1cf", dunkel: "#7fb08a", eis: "#fbd3c8", eis2: "#f3b3a6", streif: "#9a6a72" };
  // Netz wie auf einer Melone, als Pfad im Rechteck (x, y, w, h); zelle: Größe einer Masche
  F.netz = function (x, y, w, h, zelle, saat) {
    var z = wuerfler(saat), P = [], d = "", i, j, a, sp = Math.ceil(w / (zelle / 2)) + 2, ze = Math.ceil(h / (zelle * 0.8)) + 2, u = zelle * 0.2;
    for (j = 0; j <= ze; j++) { P[j] = []; for (i = 0; i <= sp; i++) P[j][i] = [x + (i - 0.5) * zelle / 2 + (z() - 0.5) * u * 1.5, y + (j - 0.5) * zelle * 0.8 + ((i + j) % 2 ? 1 : -1) * zelle * 0.13 + (z() - 0.5) * u * 1.3]; }
    for (j = 0; j <= ze; j++) for (i = 0; i <= sp; i++) { a = P[j][i]; if (i < sp) d += "M" + n(a[0]) + " " + n(a[1]) + " L" + n(P[j][i + 1][0]) + " " + n(P[j][i + 1][1]) + " "; if (j < ze && (i + j) % 2) d += "M" + n(a[0]) + " " + n(a[1]) + " L" + n(P[j + 1][i][0]) + " " + n(P[j + 1][i][1]) + " "; }
    return d;
  };
  // Der ganze Mond: Mitte (x, y), Halbmesser R
  F.triton = function (x, y, R, o) {
    o = o || {}; var id = F.id("t"), netz = F.netz(-104, -104, 208, 190, 30, 11);
    return setze('<clipPath id="' + id + '">' + k(0, 0, 100, "#000") + "</clipPath>" + k(0, 0, 100, SCHALE.k) + '<g clip-path="url(#' + id + ')">' + k(-26, -28, 106, SCHALE.hell) + l(netz, SCHALE.dunkel, 6.5, 'opacity=".5"') + l(netz, SCHALE.netz, 4) +
      p("M-104 44 Q-70 26 -40 40 T20 34 T70 26 T110 34 V110 H-104 Z", SCHALE.eis2) + p("M-104 52 Q-70 34 -40 48 T20 42 T70 34 T110 42 V110 H-104 Z", SCHALE.eis) + l("M-50 62 q14 6 24 2 M-6 70 q16 7 30 1 M34 56 q14 6 26 0 M-24 86 q14 4 26 -2", SCHALE.streif, 4.5, 'opacity=".55"') + k(-26, -28, 136, "none", rand("rgba(24,16,70,.20)", 60)) + "</g>", { x: x, y: y, s: R / 100, dreh: o.dreh, kl: o.kl }, 0, 0);
  };
  // Boden auf diesem Mond, von Rand zu Rand: hoch bei y (Mitte) und y + 40 (Rand); saat: anderes Netz
  F.tritonland = function (y, saat) {
    var id = F.id("l"), kante = "M-10 " + (y + 20) + " Q200 " + (y - 20) + " 410 " + (y + 20), d = kante + " V330 H-10 Z", netz = F.netz(-20, y - 10, 440, 340 - y, 58, saat);
    return '<clipPath id="' + id + '">' + p(d, "#000") + '</clipPath><g clip-path="url(#' + id + ')">' + r(-10, 0, 420, 330, 0, SCHALE.k) + l(netz, SCHALE.dunkel, 9, 'opacity=".45"') + l(netz, SCHALE.netz, 5.5) + p("M-10 " + (y + 82) + " q50 -16 104 0 t108 -4 t104 4 t120 -6 V330 H-10 Z", SCHALE.eis2) + p("M-10 " + (y + 89) + " q50 -16 104 0 t108 -4 t104 4 t120 -6 V330 H-10 Z", SCHALE.eis) + "</g>" + l(kante, "#e2f1cf", 4);
  };
  // Geysir: Fuß bei (x, y), h hoch. Er schießt gerade hinauf, und oben verweht ihn der Wind nach rechts (so sind sie auf Triton, acht Kilometer hoch)
  F.geysir = function (x, y, h, kl) {
    var o = y - h;
    return e(x, y, 13, 4, SCHALE.dunkel) + g(p("M" + (x - 3.5) + " " + y + " L" + (x - 8) + " " + n(o + 6) + " Q" + (x - 6) + " " + n(o - 12) + " " + (x + 12) + " " + n(o - 13) + " L" + (x + 10) + " " + n(o + 8) + " L" + (x + 3.5) + " " + y + " Z", "#ffffff", 'opacity=".62"') + l("M" + (x - 1) + " " + (y - 4) + " L" + (x - 2.5) + " " + n(o + 14), "#ffffff", 2.4, 'opacity=".8"') +
      [[8, -5, 11, 9, 0.6], [24, -9, 13, 8.5, 0.5], [44, -10, 15, 7.5, 0.38], [68, -9, 17, 6, 0.27], [96, -8, 18, 4.6, 0.17]].map(function (q) { return e(x + q[0], o + q[1], q[2], q[3], "#eef4ff", 'opacity="' + q[4] + '"'); }).join(""), "", kl);
  };

  // ---------- Itti ----------
  // Rund und grün wie eine Zuckermelone, denn so schaut sein Mond aus. Kappe verkehrt herum, orange Lampe wie an einem Lastwagen, der rückwärts fährt, und ein Rückspiegel.
  F.ARTEN.itti = { f: { k: SCHALE.k, arm: "#8cbd8c", fuss: "#ff8f4d", fleck: SCHALE.hell, bauch: "#ffb877", backe: "#c9e3b4", horn: "#4a78d6" },
    auge: { xl: 78, xr: 122, y: 106, r: 17.5 }, mund: [100, 131, 0.86], backe: [50, 150, 130], sl: [37, 130], sr: [163, 130], al: [14, 160], ar: [186, 160], dick: 20, fuss: [74, 126, 192, 21, 11],
    hinten: function () { return p("M146 66 Q190 54 208 80 Q180 94 146 86 Z", "#2f57ad") + p("M146 70 Q186 62 204 80 Q180 88 146 82 Z", "#3b67c4"); },
    leib: function (f) {
      var id = F.id("i");
      return '<clipPath id="' + id + '">' + e(100, 126, 70, 66, "#000") + "</clipPath>" + e(100, 126, 70, 66, f.k) + '<g clip-path="url(#' + id + ')">' + e(84, 104, 64, 56, f.fleck) + l(F.netz(24, 56, 156, 140, 26, 5), SCHALE.netz, 3.4) + e(100, 168, 42, 25, "#ffd9a6") + e(100, 169, 38, 21, f.bauch) + "</g>" + e(100, 126, 70, 66, "none", rand("#7fae80", 2.4));
    },
    schmuck: function (f, o) {
      return l("M50 62 Q26 66 14 46", "#8fa3b8", 5) + k(6, 30, 20, "#6f8496") + k(6, 30, 16.5, "#bfe9fb") + l("M-3 24 Q1 18 8 17", "#fff", 3.4) +
        p("M42 86 Q38 34 100 32 Q162 34 158 86 Q100 66 42 86 Z", f.horn) + p("M42 86 Q38 34 100 32 Q62 44 60 80 Q50 82 42 86 Z", "#7099ea") + p("M76 76 Q100 42 124 76 Q100 69 76 76 Z", SCHALE.k) + l("M84 71 L92 58 M100 69 V54 M116 71 L108 58", SCHALE.netz, 2.6) + l("M74 77 Q100 68 126 77", "#2f57ad", 6) + r(96, 68, 9, 8, 2, "#ffcf3d") + l("M42 85 Q100 65 158 85", "#2f57ad", 5) +
        g(F.schein(100, 14, o.hell ? 52 : 34, "#ffb03b", 0.75), "", o.klLicht) + r(86, 24, 28, 9, 4, "#6f8496") + p("M88 25 Q87 2 100 2 Q113 2 112 25 Z", "#ff9a2e") + p("M91 24 Q90 6 99 5 Q95 12 96 24 Z", "#ffd18a");
    } };
  // Angaben wie bei jeder Figur, dazu klLicht (Bewegung nur des Lichtscheins)
  F.itti = function (o) { return F.monster("itti", mit({ schatten: false, augen: "auf", mund: "lach" }, o)); };
  // Rückspiegel, groß: Mitte (x, y), Halbmesser R; inhalt (um den Nullpunkt gezeichnet) ist darin zu sehen
  F.rueckspiegel = function (x, y, R, inhalt, kl) {
    var id = F.id("m");
    return g(g(k(0, 0, R + 9, "#6f8496") + k(0, 0, R + 5, "#aebfce") + '<clipPath id="' + id + '">' + k(0, 0, R, "#000") + '</clipPath><g clip-path="url(#' + id + ')">' + k(0, 0, R, "#2b57c9") + (inhalt || "") + "</g>" + l("M" + n(-R * 0.72) + " " + n(-R * 0.3) + " Q" + n(-R * 0.55) + " " + n(-R * 0.68) + " " + n(-R * 0.16) + " " + n(-R * 0.76), "#fff", n(R * 0.09), 'opacity=".85"'), "", kl), "translate(" + x + " " + y + ")");
  };

  // ---------- Geburtstag ----------
  // Was manchmal da ist und manchmal nicht: true, false oder eine Funktion, die es einpackt (z. B. in nur oder weg)
  function teil(was, inhalt) { return typeof was === "function" ? was(inhalt) : was ? inhalt : ""; }
  // Kerze in Form einer Zahl: Fuß bei (x, y); flamme und rauch: siehe teil
  F.zahlkerze = function (x, y, zahl, s, flamme, rauch) {
    var feuer = F.schein(0, -58, 24, "#ffd25c", 0.7) + p("M0 -72 q12 15 0 25 q-12 -10 0 -25 Z", "#ffb02e") + p("M0 -62 q5 8 0 13 q-5 -5 0 -13 Z", "#fff2b0"), qualm = l("M0 -47 q-6 -8 0 -15 t0 -14", "#e8edf6", 3.2);
    return setze(r(-4, -10, 8, 12, 2, "#fff6d6") + F.t(0, -9, String(zahl), 46, "#ff5d8f", 'stroke="#fff" stroke-width="7" paint-order="stroke" stroke-linejoin="round"') + teil(rauch, qualm) + teil(flamme, feuer), { x: x, y: y, s: s || 1 }, 0, 0);
  };
  function guss(x1, x2, y0, f, saat) { var d = "M" + x1 + " " + y0, z = wuerfler(saat), b = (x2 - x1) / 6, j; for (j = 0; j < 6; j++) d += " q" + n(b / 2) + " " + n(10 + z() * 18) + " " + n(b) + " 0"; return p(d + " V" + (y0 - 9) + " Q" + x2 + " " + (y0 - 15) + " " + (x2 - 7) + " " + (y0 - 15) + " H" + (x1 + 7) + " Q" + x1 + " " + (y0 - 15) + " " + x1 + " " + (y0 - 9) + " Z", f); }
  // Torte mit drei Stockwerken: Fuß in der Mitte bei (x, y), 124 breit, mit Kerze 184 hoch. o: zahl (Zahlenkerze oben), flamme und rauch wie bei F.zahlkerze, teller (darunter), pflaster (klebt daran, siehe teil), dreh, kl
  F.torte = function (x, y, s, o) {
    o = o || {}; var h = "";
    if (o.teller) h += e(0, 0, 80, 10, "#cfd9e4") + e(0, -3, 76, 8.5, "#f4f8fb");
    h += r(-62, -44, 124, 42, 7, "#a8663a") + r(-62, -24, 124, 7, 0, "#fff3d9") + guss(-62, 62, -32, "#ff9ec4", 3) + r(-45, -80, 90, 38, 7, "#f3cf93") + r(-45, -62, 90, 6, 0, "#ff8fae") + guss(-45, 45, -68, "#fffaf0", 8) + r(-27, -110, 54, 32, 6, "#a8663a") + r(-27, -95, 54, 5, 0, "#fff3d9") + guss(-27, 27, -98, "#ff9ec4", 5);
    [[-52, -48], [54, -48], [-36, -84], [36, -84]].forEach(function (q) { h += k(q[0], q[1] - 2, 7, "#fffaf0") + k(q[0], q[1] - 8, 6, "#e5484d") + k(q[0] - 2, q[1] - 10, 1.7, "#ff9b9b"); });
    [[-28, -52, "#ffcf3d"], [-6, -53, "#6ab2f2"], [18, -52, "#7bd17b"], [-48, -12, "#6ab2f2"], [-22, -10, "#fff"], [6, -12, "#ffcf3d"], [30, -10, "#7bd17b"], [50, -13, "#ff9ec4"]].forEach(function (q) { h += k(q[0], q[1], 2.8, q[2]); });
    h += teil(o.pflaster, g(F.pflaster(), "translate(20 -34) rotate(-12) scale(.8) translate(-100 -127)"));
    return setze(h + (o.zahl ? F.zahlkerze(0, -112, o.zahl, 1, o.flamme, o.rauch) : ""), { x: x, y: y, s: s || 1, dreh: o.dreh, kl: o.kl }, 0, 0);
  };
  // Was vom Platschen übrig bleibt: unterster Stock mit einem Berg Creme, Fuß in der Mitte bei (x, y), 124 breit und 66 hoch
  F.tortenrest = function (x, y, s, kl) {
    return setze(r(-62, -44, 124, 42, 7, "#a8663a") + r(-62, -24, 124, 7, 0, "#fff3d9") + guss(-62, 62, -32, "#ff9ec4", 3) + F.creme([[-40, -48, 13], [-20, -54, 16], [4, -56, 17], [27, -52, 15], [45, -47, 11]], "#fffaf0", "#e0d4ba", 2) + F.creme([[-8, -62, 7], [18, -61, 6]], "#ff9ec4", "#e67aa8", 1.6) + k(-32, -61, 6, "#e5484d") + k(-34, -63, 1.7, "#ff9b9b") + k(36, -59, 6, "#e5484d") + k(34, -61, 1.7, "#ff9b9b") +
      [[-48, -12, "#6ab2f2"], [-22, -10, "#fff"], [6, -12, "#ffcf3d"], [30, -10, "#7bd17b"], [50, -13, "#ff9ec4"]].map(function (q) { return k(q[0], q[1], 2.8, q[2]); }).join(""), { x: x, y: y, s: s || 1, kl: kl }, 0, 0);
  };
  // Was am Schluss übrig ist: leerer Teller mit Krümeln, Mitte (x, y), b: halbe Breite
  F.leerteller = function (x, y, b, saat) {
    var z = wuerfler(saat || 3), h = e(x, y + 3, b * 1.06, b * 0.12, "#cfd9e4") + e(x, y, b, b * 0.095, "#f4f8fb"), i, u;
    for (i = 0; i < 9; i++) { u = -0.8 + i * 0.2 + (z() - 0.5) * 0.14; h += k(x + u * b, y + (z() - 0.5) * b * 0.09, 1.6 + z() * 1.7, ["#a8663a", "#ff9ec4", "#fff3d9", "#a8663a"][i % 4]); }
    return h;
  };
  // Flecken aus Creme ohne Nähte: Liste [x, y, Halbmesser]; f Farbe, rf Rand, d dessen Dicke
  F.creme = function (liste, f, rf, d) { return liste.map(function (q) { return k(q[0], q[1], q[2] + (d || 1.8), rf || "#dccfb4"); }).join("") + liste.map(function (q) { return k(q[0], q[1], q[2], f || "#fffaf0"); }).join(""); };
  // Batzen: Mitte (x, y), bei s = 1 rund 120 breit; rosa: die andere Sorte
  F.batz = function (x, y, s, rosa, dreh, kl) {
    var L = [[0, 0, 36]], i, a, R; for (i = 0; i < 13; i++) { a = i / 13 * 2 * Math.PI; R = [40, 52, 36, 58, 44, 34, 60, 42, 50, 38, 56, 40, 48][i]; L.push([Math.cos(a) * R * 0.62, Math.sin(a) * R * 0.62, 15]); L.push([Math.cos(a) * R, Math.sin(a) * R, 8 + (i * 5) % 6]); if (i % 3 === 0) L.push([Math.cos(a + 0.12) * (R + 22), Math.sin(a + 0.12) * (R + 22), 5]); }
    return setze(F.creme(L, rosa ? "#ff9ec4" : "#fffaf0", rosa ? "#e67aa8" : "#e0d4ba", 2.2), { x: x, y: y, s: s || 1, dreh: dreh, kl: kl }, 0, 0);
  };
  // Creme rund um den Mund, in den Koordinaten einer Figur; (x, y): Mitte des Mundes
  F.cremebart = function (x, y, s, kl) { return setze(F.creme([[-30, -4, 8], [-33, 8, 9], [-25, 19, 9], [-12, 26, 9], [3, 28, 10], [17, 24, 9], [28, 14, 9], [32, 1, 8], [21, -10, 5], [38, -14, 5], [12, 38, 5]]) + k(20, 22, 4, "#ff9ec4") + k(-30, 12, 4, "#ff9ec4") + k(-8, 28, 2.4, "#6ab2f2") + k(33, 4, 2.4, "#ffcf3d"), { x: x, y: y, s: s || 1, kl: kl }, 0, 0); };
  // Zwei Pflaster über Kreuz auf Mampfis Mund, in seinen Koordinaten; kl1, kl2: Bewegung des ersten und des zweiten
  F.pflaster = function (kl1, kl2) {
    var streifen = function (dreh, punkte) { return g(r(-34, -9, 68, 18, 8, "#f3c79a", rand("#d49a63", 2.4)) + r(-11, -9, 22, 18, 2, "#fbe3c6") + (punkte ? [[-5, -3], [5, -3], [-5, 4], [5, 4]].map(function (q) { return k(q[0], q[1], 1.6, "#d49a63"); }).join("") : ""), "rotate(" + dreh + ")"); };
    return g((kl1 ? F.ziel(streifen(24), -70, -84, kl1) : streifen(24)) + (kl2 ? F.ziel(streifen(-24, true), 80, -90, kl2) : streifen(-24, true)), "translate(100 127)");
  };
  // Partyhut, in den Koordinaten einer Figur (oben in der Mitte des Kopfs); F.partyhutBei stellt ihn woanders hin: Mitte des unteren Rands bei (x, y)
  F.partyhut = function () { return p("M74 64 L100 0 L126 64 Q100 74 74 64 Z", "#ff6b8b") + p("M84 40 L91 22 L118 44 L122 55 Z", "#ffcf3d") + k(100, 0, 9, "#ffe694", rand("#e8c35a", 1.6)) + k(96, 57, 4, "#fff") + k(112, 61, 4, "#6ab2f2") + k(84, 58, 4, "#6ab2f2"); };
  F.partyhutBei = function (x, y, s, dreh, kl) { return setze(F.partyhut(), { x: x, y: y, s: s, dreh: dreh, kl: kl }, 100, 66); };
  // Luftballon, der nach unten hängt: angebunden oben bei (x, y), Schnur L lang
  F.haengeballon = function (x, y, L, f, s, kl) { return g(l("M" + x + " " + y + " q4 " + n(L / 2) + " 0 " + L, "#cfd6ea", 2) + setze(p("M-5 -2 L0 6 L5 -2 Z", f) + e(0, 24, 15, 19, f) + e(-5, 18, 4, 6, "#fff", 'opacity=".55"'), { x: x, y: y + L, s: s || 1 }, 0, 0), "", kl); };

  // Schild, das Runden zählt: Pfeil im Kreis um eine kleine Sonne, daneben die Zahl. Mitte (x, y); zaehlt (Text oder fertige Zeichnung) steht statt der Zahl
  F.rundenschild = function (x, y, zahl, s, zaehlt) {
    var b = 52 + String(zahl).length * 14, X = -b / 2 + 21;
    return setze(r(-b / 2, -18, b, 36, 11, "#262a63", rand("#fff", 2.6)) + k(X, 0, 4.4, "#ffcf3d") + l("M" + n(X + 9) + " 6 A10.8 10.8 0 1 0 " + n(X - 5.4) + " 9.400", "#9beeff", 3) + l("M" + n(X - 12.4) + " 7.200 L" + n(X - 5) + " 9.600 L" + n(X - 6.6) + " 2", "#9beeff", 3) + (zaehlt || F.rundenzahl(zahl, b)), { x: x, y: y, s: s || 1 }, 0, 0);
  };
  F.rundenzahl = function (zahl, b) { b = b || 52 + String(zahl).length * 14; return F.t(b / 2 - 11 - String(zahl).length * 7, 8.6, String(zahl), 25, "#fff"); };
  // Zielfahne: Fuß bei (x, y), 77 hoch
  F.zielfahne = function (x, y, s, kl) { var h = "", i, j; for (i = 0; i < 4; i++) for (j = 0; j < 3; j++) h += r(2 + i * 11, j * 11, 11, 11, 0, (i + j) % 2 ? "#1b1d3f" : "#fff"); return setze(l("M0 77 V0", "#cfd6ea", 4.5) + h + r(2, 0, 44, 33, 0, "none", rand("#1b1d3f", 1.6)), { x: x, y: y, s: s || 1, kl: kl }, 0, 77); };

  // ---------- Diamanten ----------
  // Tief im Neptun regnet es wahrscheinlich welche. Mitte (x, y), bei s = 1 44 breit
  F.diamant = function (x, y, s, dreh, kl) { var f = "#c9f4ff", d = "#8fdcf7", h = "#effcff", t = "#4fb3dc"; return setze(p("M-22 -8 L-12 -20 H12 L22 -8 L0 20 Z", f, rand(t, 2.4)) + p("M-22 -8 H-8 L0 20 Z M22 -8 H8 L0 20 Z", d) + p("M-12 -20 L-8 -8 L0 -20 Z M12 -20 L8 -8 L0 -20 Z M-8 -8 H8 L0 20 Z", h) + l("M-22 -8 H22 M-12 -20 L-8 -8 L0 -20 L8 -8 L12 -20 M-8 -8 L0 20 L8 -8", t, 1.5), { x: x, y: y, s: s || 1, dreh: dreh, kl: kl }, 0, 0); };
  F.glanz = function (x, y, R, kl) { return g(p("M" + x + " " + (y - R) + " Q" + x + " " + y + " " + (x + R) + " " + y + " Q" + x + " " + y + " " + x + " " + (y + R) + " Q" + x + " " + y + " " + (x - R) + " " + y + " Q" + x + " " + y + " " + x + " " + (y - R) + " Z", "#fff"), "", kl); };
  // Regen aus Diamanten über das ganze Bild; frei: Kreise [x, y, R] ohne; er wiederholt sich alle 320 Einheiten, deshalb fällt er beim Antippen ohne Sprung (kl, „a-diaregen“)
  F.diamantregen = function (saat, frei, kl) {
    var z = wuerfler(saat), h = "", i, x, y, s;
    for (i = 0; i < 30; i++) {
      x = (i % 6) * 70 + z() * 50; y = Math.floor(i / 6) * 64 + z() * 44; s = 0.42 + z() * 0.5; if ((frei || []).some(function (q) { return (x - q[0]) * (x - q[0]) + (y - q[1]) * (y - q[1]) < q[2] * q[2]; })) continue;
      h += l("M" + n(x - 9 - 8 * s) + " " + n(y - 34 * s) + " l" + n(-9 * s) + " " + n(-24 * s) + " M" + n(x + 6 * s) + " " + n(y - 32 * s) + " l" + n(-7 * s) + " " + n(-18 * s), "#dff6ff", 3 * s, 'opacity=".6"') + F.diamant(x, y, s, n(z() * 50 - 25));
    }
    return g(h + g(h, "translate(0 -320)"), "", kl);
  };

  // ---------- Der stärkste Wind von allen Planeten ----------
  // Himmel im Neptun, 400 x 320: Blau mit Wolkenstreifen, die von selbst nach rechts ziehen (i-sturm) und beim Antippen schneller (kl, „a-sturm“). Alle 400 Einheiten wiederholen sie sich, deshalb sieht man keinen Sprung
  F.sturmhimmel = function (saat, oben, unten, kl) {
    var z = wuerfler(saat), h = "", i, y, x, w, id = F.id("h");
    for (i = 0; i < 9; i++) {
      y = 18 + i * 36 + (z() - 0.5) * 16; x = z() * 170; w = 120 + z() * 110;
      h += '<path d="M' + n(x) + " " + n(y) + " q" + n(w * 0.25) + " " + n(-14 - z() * 10) + " " + n(w * 0.5) + " -2 t" + n(w * 0.5) + " 0 q" + n(-w * 0.2) + " 16 " + n(-w * 0.5) + " 12 t" + n(-w * 0.5) + ' -10 Z" fill="' + (i % 3 ? "#8fbaf8" : "#dcebff") + '" opacity="' + n(3 + z() * 3) / 10 + '"/>';
    }
    return '<linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + (oben || "#1b3fa6") + '"/><stop offset="1" stop-color="' + (unten || "#6aa4f2") + '"/></linearGradient>' + r(0, 0, 400, 320, 0, "url(#" + id + ")") + g(g(h + g(h, "translate(-400 0)"), "", kl), "", "i-sturm");
  };
  // Böen: Liste [x (vorderes Ende), y, Länge, Halbmesser der Locke oder nichts]
  F.boe = function (liste, farbe, dick, deck, kl) { return g(l(liste.map(function (q) { var R = q[3] || 0; return "M" + (q[0] - q[2]) + " " + q[1] + " H" + q[0] + (R ? " a" + R + " " + R + " 0 1 0 " + -R + " " + -R : ""); }).join(" "), farbe || "#fff", dick || 4, 'opacity="' + (deck || 0.75) + '"'), "", kl); };
})(FIGUREN);
