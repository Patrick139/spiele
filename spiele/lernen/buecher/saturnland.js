// saturnland.js — für „Mampfi am Saturn“: Flocki, der Ring aus Eis, Eisbrocken in jeder Größe, die Badewanne, die Badeente zum Suchen, Ravioli, Eisschafe und Stampfis Fernrohr.
// Erweitert FIGUREN (figuren.js, dinge.js, weltraum.js, kosmos.js, eis.js, jupiterland.js). Wie schwer es wo ist, steht in kosmos.js.

(function (F) {
  "use strict";
  var e = F.e, k = F.k, r = F.r, p = F.p, l = F.l, g = F.g, n = F.n, rand = F.rand, setze = F.setze, mit = F.mit, T = F.TINTE;

  // Zufall, der jedes Mal gleich ausfällt
  function wuerfler(saat) { var z = (saat * 7919) % 2147483647 || 1; return function () { z = (z * 16807) % 2147483647; return z / 2147483647; }; }

  F.JWOLKEN.gold = ["#ecca86", "#fbeac2", "#cfa457"];                                // Saturns Wolken (F.wolkenbank)

  // ---------- Eis ----------
  // Eisbrocken aus der Nähe, geschliffen wie ein Edelstein: Mitte (x, y), bei s = 1 rund 95 breit; saat: andere Form. Das Licht kommt von links oben. Kleine Brocken: F.eisbrocken (kosmos.js)
  var EISF = ["#f2fbff", "#ddf4fd", "#c3e8f8", "#a6d9f1", "#8bcaea"];
  F.eisfels = function (x, y, s, saat, o) {
    o = o || {}; var w = wuerfler(saat || 1), z = 7 + Math.floor(w() * 2.9), a = [], i, h = "", kante = "";
    for (i = 0; i < z; i++) { var u = (i + (w() - 0.5) * 0.55) / z * 2 * Math.PI, R = 41 + w() * 13; a.push([Math.cos(u) * R, Math.sin(u) * R, u]); }
    var innen = a.map(function (q) { return [q[0] * 0.52 - 6, q[1] * 0.52 - 8]; }), pt = function (q) { return n(q[0]) + " " + n(q[1]); };
    for (i = 0; i < z; i++) { var j = (i + 1) % z, m = Math.atan2(a[i][1] + a[j][1], a[i][0] + a[j][0]), hell = (1 - Math.cos(m + 2.36)) / 2; h += p("M" + pt(a[i]) + " L" + pt(a[j]) + " L" + pt(innen[j]) + " L" + pt(innen[i]) + " Z", EISF[Math.min(4, Math.round(hell * 4.4))]); kante += "M" + pt(a[i]) + " L" + pt(innen[i]) + " "; }
    h = p("M" + a.map(pt).join(" L") + " Z", "#a6d9f1", rand("#a6d9f1", 1.5)) + h + p("M" + innen.map(pt).join(" L") + " Z", "#ffffff") + l(kante, "#ffffff", 1.6, 'opacity=".7"') + (o.risse === false ? "" : l("M" + n(innen[2][0]) + " " + n(innen[2][1]) + " l-9 -7 l-3 -9", "#c3e8f8", 2));
    return setze(h + (o.vorne || ""), { x: x, y: y, s: s || 1, dreh: o.dreh, kl: o.kl }, 0, 0);
  };
  // Oma: ein Eisbrocken, so groß wie ein Haus. Oben sitzt ein kleiner wie ein Haarknoten, und zwei Dellen sehen aus wie eine Brille. Mitte (x, y), bei s = 1 rund 100 breit
  F.oma = function (x, y, s, kl) {
    return g(setze(F.eisfels(4, -48, 0.42, 6) + F.eisfels(0, 6, 1, 23, { risse: false }) + k(-19, 6, 11.5, "rgba(166,217,241,.5)", rand("#79b9dd", 3)) + k(12, 4, 11.5, "rgba(166,217,241,.5)", rand("#79b9dd", 3)) + l("M-7.500 4 Q-3.500 0 0.500 3 M-30 3 L-38 -1 M23 1 L32 -4", "#79b9dd", 3) + l("M-23 7 q4 4 8 0 M8 5 q4 4 8 0", "#5fa5cc", 2.6) + l("M-12 27 Q-3 32 7 26", "#79b9dd", 3), { x: x, y: y, s: s }, 0, 0), "", kl);
  };
  // Viele kleine Brocken, zufällig, aber jedes Mal gleich: im Rechteck x1, y1, x2, y2, Größen s1 bis s2 (viele kleine, wenige große); frei: Kreise [x, y, R], in denen keiner ist
  F.eisfeld = function (zahl, saat, x1, y1, x2, y2, s1, s2, frei) {
    var w = wuerfler(saat), a = [], i; for (i = 0; i < zahl; i++) { var q = [x1 + w() * (x2 - x1), y1 + w() * (y2 - y1), s1 + Math.pow(w(), 2.6) * (s2 - s1), Math.round(w() * 360)]; if (!(frei || []).some(function (f) { return (q[0] - f[0]) * (q[0] - f[0]) + (q[1] - f[1]) * (q[1] - f[1]) < f[2] * f[2]; })) a.push(q); }
    return a.sort(function (b, c) { return b[2] - c[2]; }).map(function (q) { return F.eisbrocken(q[0], q[1], q[2], q[3]); }).join("");
  };
  // Der Ring aus Eis. Mitte (x, y) und Halbmesser R der Kugel, um die er liegt; w: Neigung in Grad. teil: "ganz" (hinter die Kugel) oder "vorn" (darüber).
  // o: kipp (0,285 = schräg von oben; je kleiner, desto flacher), kl (Bewegung in den eigenen Koordinaten des Rings), luecke ([außen, innen] in Hundertsteln des Halbmessers; dort ist nichts), auf (Zeichnung, die auf dem Ring liegt)
  F.eisring = function (teil, x, y, R, w, o) {
    o = o || {}; var q = o.kipp || 0.285, h = "", band = function (a, i, f) { h += F.ring(teil, [a, a * q], [i, i * q], f); }, rille = function (a, f, d) { h += '<path d="M' + -a + " 0 A" + a + " " + n(a * q) + " 0 0 0 " + a + " 0" + (teil === "vorn" ? "" : " A" + a + " " + n(a * q) + " 0 0 0 " + -a + " 0") + '" fill="none" stroke="' + f + '" stroke-width="' + n(d * Math.min(1, 0.1 + q * 5) * 10) / 10 + '"/>'; };
    var B = [[256, 230, "#a9dbef"], [223, 186, "#eaf8fe"], [186, 170, "#cfecf9"], [168, 152, "#9fd3ea"]];
    if (o.luecke) B = B.reduce(function (a, b) { if (o.luecke[0] <= b[1] || o.luecke[1] >= b[0]) return a.concat([b]); return a.concat(b[0] > o.luecke[0] ? [[b[0], o.luecke[0], b[2]]] : [], b[1] < o.luecke[1] ? [[o.luecke[1], b[1], b[2]]] : []); }, []);
    B.forEach(function (b) { band(b[0], b[1], b[2]); });
    [[246, "#d9f1fb", 2.5], [238, "#8fcbe8", 1.6], [212, "#bfe5f6", 2], [202, "#ffffff", 2.5], [193, "#bfe5f6", 1.8], [178, "#a6d9f1", 1.8], [160, "#c3e8f8", 1.8]].forEach(function (b) { if (!o.luecke || b[0] > o.luecke[0] || b[0] < o.luecke[1]) rille(b[0], b[1], b[2]); });
    return g(g(h + (o.auf || ""), "", o.kl), "translate(" + n(x) + " " + n(y) + ") rotate(" + w + ") scale(" + n(R * 10) / 1000 + ")");
  };
  // Die Kugel des Saturn mit dem Schatten des Rings
  F.saturnkugel = function (x, y, R, w, kipp) { var q = kipp === undefined ? 0.285 : kipp; return F.planet("saturn", x, y, R, { ohneRing: true, dreh: w }) + g(l("M-98 " + n(q * 50) + " Q0 " + n(q * 218) + " 98 " + n(q * 50), "rgba(96,62,16,.26)", 2 + 18 * q), "translate(" + n(x) + " " + n(y) + ") rotate(" + w + ") scale(" + n(R * 10) / 1000 + ")"); };
  // Alles zusammen. o wie beim Ring, klRing: Bewegung des Rings; hinten, mitte, vorne: was hinter der Kugel, zwischen Kugel und Ring oder ganz vorne ist
  F.saturn = function (x, y, R, w, o) { o = o || {}; var a = mit({}, o); a.kl = o.klRing; a.auf = ""; return F.eisring("ganz", x, y, R, w, a) + (o.hinten || "") + F.saturnkugel(x, y, R, w, o.kipp) + (o.mitte || "") + F.eisring("vorn", x, y, R, w, mit(a, { auf: o.auf || "" })) + (o.vorne || ""); };

  // ---------- Flocki, der kleine Hirtenmond ----------
  // Vorbild ist Pan, ein Mond im Ring des Saturn: rund, mit einem gewellten Rand um die Mitte, wie ein Ravioli. Flocki ist dazu ein Hütehund: Ohren (eines steht, eines knickt um), graue Flecken, Krater im Fell.
  // Punkte auf einer Ellipse von Winkel a bis b (Grad); jede Welle steht um h vor
  function wellen(cx, cy, rx, ry, a, b, zahl, h) {
    var d = "", i, pt = function (w, u) { var q = w * Math.PI / 180; return n(cx + Math.cos(q) * (rx + u)) + " " + n(cy + Math.sin(q) * (ry + u * ry / rx * 1.5)); };
    for (i = 0; i < zahl; i++) { var w1 = a + (b - a) * i / zahl, w2 = a + (b - a) * (i + 1) / zahl; d += (i ? "" : pt(w1, 0)) + " Q" + pt((w1 + w2) / 2, h * 2) + " " + pt(w2, 0); }
    return d;
  }
  function kerben(cx, cy, rx, ry, a, b, zahl, innen) { var d = "", i; for (i = 1; i < zahl; i++) { var w = (a + (b - a) * i / zahl) * Math.PI / 180; d += "M" + n(cx + Math.cos(w) * rx * 0.985) + " " + n(cy + Math.sin(w) * ry * 0.985) + " L" + n(cx + Math.cos(w) * rx * innen) + " " + n(cy + Math.sin(w) * ry * innen) + " "; } return d; }
  var TEIG = "#fbe2a8", TEIGD = "#d8ae5f", TEIGH = "#fff4d2", GRAU = "#7f89ab", DUNKEL = "#69739a";
  F.ARTEN.flocki = { f: { k: "#f7f3ea", arm: "#e9e2d3", fuss: "#e6decd", fleck: "#ddd5c4", bauch: "#fff", backe: "#fff", horn: GRAU },
    auge: { xl: 73, xr: 127, y: 88, r: 17 }, mund: [100, 122, 0.78], backe: [50, 150, 114], sl: [60, 150], sr: [140, 150], al: [40, 180], ar: [160, 180], dick: 20, fuss: [74, 126, 193, 20, 11],
    hinten: function (f, o) {
      var s = o.schwanz || [184, 62], x = s[0], y = s[1], spitze = "M" + n(x - 6) + " " + n(y + 34) + " C" + n(x - 12) + " " + n(y + 12) + " " + n(x - 6) + " " + n(y - 6) + " " + n(x + 8) + " " + n(y - 12);
      return g(p("M140 150 C176 150 " + n(x + 2) + " " + n(y + 74) + " " + n(x - 6) + " " + n(y + 34) + " C" + n(x - 12) + " " + n(y + 12) + " " + n(x - 6) + " " + n(y - 6) + " " + n(x + 8) + " " + n(y - 12) + " C" + n(x + 26) + " " + n(y + 10) + " " + n(x + 26) + " " + n(y + 110) + " 150 176 Z", GRAU) + p(spitze + " C" + n(x + 18) + " " + n(y + 2) + " " + n(x + 21) + " " + n(y + 20) + " " + n(x + 21) + " " + n(y + 38) + " Q" + n(x + 12) + " " + n(y + 24) + " " + n(x + 7) + " " + n(y + 40) + " Q" + n(x + 2) + " " + n(y + 26) + " " + n(x - 6) + " " + n(y + 34) + " Z", "#fff"), "", o.klSchwanz) +
        (o.beine === "lauf" ? e(50, 178, 15, 9, "#d5ccb8", 'transform="rotate(24 50 178)"') + e(150, 176, 15, 9, "#d5ccb8", 'transform="rotate(-24 150 176)"') : e(58, 184, 15, 9, "#d5ccb8") + e(142, 184, 15, 9, "#d5ccb8")) + p("M" + wellen(100, 138, 92, 27, 0, 360, 20, 7) + " Z", "#e6c37c") + p("M" + wellen(100, 137, 86, 22, 0, 360, 20, 5) + " Z", "#f1d391");
    },
    leib: function (f) {
      var id = F.id("f"), h = '<clipPath id="' + id + '">' + e(100, 117, 67, 68, "#000") + "</clipPath>" + e(100, 117, 67, 68, f.k) + '<g clip-path="url(#' + id + ')">';
      h += p("M20 40 H92 C84 62 90 78 88 96 C86 114 62 124 40 116 C24 108 20 90 20 60 Z", GRAU) + p("M180 40 H108 C116 62 110 78 112 96 C114 114 138 124 160 116 C176 108 180 90 180 60 Z", GRAU) + e(100, 186, 70, 24, "rgba(120,96,50,.13)") + "</g>";
      h += [[100, 62, 6], [88, 171, 5], [114, 177, 4]].map(function (q) { return e(q[0], q[1], q[2], q[2] * 0.8, f.fleck); }).join("") + [[47, 103, 4.5], [150, 100, 3.5]].map(function (q) { return e(q[0], q[1], q[2], q[2] * 0.86, DUNKEL); }).join("") + e(100, 116, 33, 25, "#fff") + e(100, 134, 26, 9, "rgba(120,96,50,.10)");
      return h + p("M" + wellen(100, 138, 92, 27, 0, 180, 10, 7) + " L34 141 C52 152 148 152 166 141 Z", TEIG, rand(TEIGD, 2.6)) + l(kerben(100, 138, 95, 32, 9, 171, 19, 0.86), TEIGD, 3.4) + l("M30 144 C54 160 146 160 170 144", TEIGH, 3.6);
    },
    vorn: function (f, o) {
      return g(p("M50 70 C28 40 34 14 52 14 C70 20 82 40 84 54 Z", DUNKEL) + p("M54 58 C42 40 44 28 53 26 C62 32 70 42 72 52 Z", "#c9a4b4"), "", o.klOhr) + g(p("M150 70 C172 46 176 28 160 20 C140 18 122 38 116 54 Z", DUNKEL) + p("M160 20 C182 22 188 44 176 62 C170 52 156 46 142 48 C150 40 158 32 160 20 Z", "#8d97bb"), "", o.klOhr) + e(100, 104, 11.5, 8, T) + e(96, 101, 3.6, 2.2, "#8a8099");
    } };
  // Angaben wie bei jeder Figur, dazu schwanz ([x, y] der Spitze), klSchwanz, klOhr
  F.flocki = function (o) { return F.monster("flocki", mit({ armL: null, armR: null, schatten: false, augen: "auf", mund: "auf" }, o)); };
  // Ein Ravioli von oben: Mitte (x, y), bei s = 1 rund 66 breit
  F.ravioli = function (x, y, s, dreh, kl) { return setze(p("M" + wellen(0, 0, 29, 21, 0, 360, 18, 3.2) + " Z", TEIG, rand(TEIGD, 2)) + l(kerben(0, 0, 31, 23, 0, 360, 24, 0.84), TEIGD, 1.8) + e(0, 0, 18.5, 13, TEIGH, rand("#e6c37c", 2)) + l("M-9 -5 Q-3 -10 6 -8", "#fff", 3), { x: x, y: y, s: s || 1, dreh: dreh, kl: kl }, 0, 0); };
  // Eisschaf zum Zählen: Mitte unten (x, y), rund 64 breit, schaut nach links
  F.eisschaf = function (x, y, s, kl) {
    var ohr = function (X, Y, w) { return e(X, Y, 7, 3.6, "#4a5568", 'transform="rotate(' + w + " " + X + " " + Y + ')"'); };
    return setze(l("M-9 -10 V-1 M0 -9 V0 M11 -9 V0 M19 -10 V-1", "#4a5568", 5) + F.eisfels(5, -25, 0.58, 9, { risse: false }) + ohr(-37, -32, 24) + ohr(-14, -33, -24) + e(-25.500, -27, 9.500, 12, "#4a5568") + k(-29, -29, 2.900, "#fff") + k(-22, -29, 2.900, "#fff") + k(-29.500, -28.500, 1.300, T) + k(-22.500, -28.500, 1.300, T) + l("M-28 -20 q2.500 2 5 0", "#c9d3de", 1.600) + k(-31, -38, 4, "#fff") + k(-25.500, -40, 4.800, "#fff") + k(-20, -38, 4, "#fff"), { x: x, y: y, s: s || 1, kl: kl }, 0, 0);
  };

  // ---------- Was sonst noch dort ist ----------
  // Badeente: schwimmt durch das ganze Buch. Die Klasse ente zählt tests/pruefe.mjs: Sie ist auf jeder Seite zu finden. Mitte der Wasserlinie (x, y), bei s = 1 rund 95 breit; schaut nach rechts
  F.ente = function (x, y, s, o) {
    o = o || {};
    var h = p("M-34 -2 C-42 -20 -28 -25 -15 -16 C-5 -11 1 -13 5 -19 C-5 -37 11 -52 26 -46 C41 -40 39 -23 31 -17 C41 -4 32 15 4 15 C-20 15 -32 11 -34 -2 Z", "#ffcf3d", rand("#e0a91f", 2.4)) + p("M-32 2 C-28 12 -14 14 4 14 C26 14 34 4 34 -6 C28 6 12 9 0 8 C-14 7 -26 6 -32 2 Z", "#f0b82a", 'opacity=".75"') + p("M36 -38 C46 -40 56 -36 55 -31 C50 -26 42 -26 36 -28 Z", "#f0842c", rand("#cf6a18", 2)) + l("M37 -33 H53", "#cf6a18", 1.8) + k(24, -36, 4.2, T) + k(25.4, -37.6, 1.4, "#fff") + l("M-18 -4 Q-6 8 10 -3 M-8 1 q4 3 9 1", "#e0a91f", 3.2) + e(12, -43, 5, 2.6, "#ffe38a", 'transform="rotate(-24 12 -43)"');
    return '<g class="ente">' + setze(h, { x: x, y: y, s: s || 1, dreh: o.dreh, spiegel: o.spiegel, kl: o.kl }, 0, 0) + "</g>";
  };
  // Große Gedankenblase, fast so groß wie das Bild: Mitte (x, y), Halbmesser a und b; Bläschen führen zum Punkt (zx, zy). farbe: innen, inhalt wird am Rand abgeschnitten
  F.traum = function (x, y, a, b, zx, zy, farbe, inhalt) {
    var h = "", i, u, id = F.id("c"), z = 17; for (i = 0; i < z; i++) { u = i / z * 2 * Math.PI; h += k(x + Math.cos(u) * a, y + Math.sin(u) * b, 30 + (i * 7) % 9, "#fff"); }
    return h + e(x, y, a, b, "#fff") + '<clipPath id="' + id + '">' + e(x, y, a - 1, b + 3, "#000") + '</clipPath><g clip-path="url(#' + id + ')">' + r(x - a, y - b - 4, 2 * a, 2 * b + 8, 0, farbe) + (inhalt || "") + "</g>" + k(zx + (x - zx) * 0.24, zy + (y - zy) * 0.24, 11, "#fff") + k(zx + (x - zx) * 0.1, zy + (y - zy) * 0.1, 7, "#fff");
  };
  // Badewanne, vorne aus Glas: linke obere Ecke (x, y), Breite b, Höhe h; das Wasser steht bis ein Zehntel unter den Rand. Drei Zeichnungen in Bildkoordinaten: hinten (hinter dem Wasser), drin (im Wasser, davor liegt ein Schimmer), oben (auf dem Wasser)
  F.badewanne = function (x, y, b, h, hinten, drin, oben) {
    var X = function (u) { return n(x + u * b); }, Y = function (u) { return n(y + u * h); }, form = "M" + X(0) + " " + Y(0) + " C" + X(0) + " " + Y(0.72) + " " + X(0.06) + " " + Y(1) + " " + X(0.19) + " " + Y(1) + " H" + X(0.81) + " C" + X(0.94) + " " + Y(1) + " " + X(1) + " " + Y(0.72) + " " + X(1) + " " + Y(0), id = F.id("c");
    return l("M" + X(0.15) + " " + Y(0.98) + " q-4 14 -15 17 M" + X(0.85) + " " + Y(0.98) + " q4 14 15 17", "#d9b04a", 12) + p(form + " Z", "#e9f7fc") + '<clipPath id="' + id + '"><path d="' + form + " V" + n(y - 300) + " H" + X(0) + ' Z"/></clipPath><g clip-path="url(#' + id + ')">' + (hinten || "") + r(x - 4, y + h * 0.1, b + 8, h, 0, "#7fcdf0") + (drin || "") + p("M" + n(x - 6) + " " + Y(0.1) + " q" + n(b / 16) + " -7 " + n(b / 8) + " 0 t" + n(b / 8) + " 0 t" + n(b / 8) + " 0 t" + n(b / 8) + " 0 t" + n(b / 8) + " 0 t" + n(b / 8) + " 0 t" + n(b / 8) + " 0 t" + n(b / 8) + " 0 t" + n(b / 8) + " 0 V" + Y(1.1) + " H" + n(x - 6) + " Z", "#6cc3ec", 'opacity=".2"') + (oben || "") + "</g>" +
      l(form, "#a9c3d1", 15) + l("M" + X(-0.035) + " " + Y(-0.01) + " H" + X(0.09) + " M" + X(0.91) + " " + Y(-0.01) + " H" + X(1.035), "#a9c3d1", 18) + l(form, "#ffffff", 10) + l("M" + X(-0.035) + " " + Y(-0.01) + " H" + X(0.09) + " M" + X(0.91) + " " + Y(-0.01) + " H" + X(1.035), "#ffffff", 13) + l("M" + X(0.075) + " " + Y(0.3) + " C" + X(0.08) + " " + Y(0.6) + " " + X(0.1) + " " + Y(0.8) + " " + X(0.15) + " " + Y(0.88), "#ffffff", 5, 'opacity=".75"');
  };
  // Fernrohr auf drei Beinen: Gelenk bei (x, y); dreh: wohin es zeigt (Grad, 0 = waagrecht nach rechts)
  F.fernrohr = function (x, y, s, dreh) { return setze(l("M0 6 L-20 64 M0 6 L20 64 M0 6 V62", "#8a5a34", 6) + k(0, 4, 7, "#6b4423") + g(r(-50, -9, 14, 16, 4, "#ffcf3d") + r(-40, -12, 52, 22, 4, "#5b8def") + r(-34, -9, 40, 5, 2.5, "#8fb2f5") + r(8, -16, 46, 30, 5, "#4a78d6") + r(14, -12, 34, 6, 3, "#8fb2f5") + r(50, -20, 11, 38, 4, "#ffcf3d"), "rotate(" + (dreh === undefined ? -32 : dreh) + ")"), { x: x, y: y, s: s || 1 }, 0, 0); };
  // Eis, das an einer Figur klebt (in ihren eigenen Koordinaten, 200 x 200): Liste [x, y, Größe, saat]. Das Gesicht bleibt frei
  F.EISKLEID = [[36, 96, 0.34, 3], [166, 94, 0.36, 8], [22, 128, 0.42, 5], [180, 126, 0.42, 14], [40, 158, 0.44, 11], [162, 158, 0.46, 4], [72, 180, 0.44, 17], [130, 182, 0.46, 9], [100, 170, 0.5, 21], [14, 160, 0.3, 7], [188, 160, 0.3, 12], [58, 134, 0.26, 19], [146, 136, 0.26, 24], [100, 196, 0.36, 2]];
  F.eiskleid = function () { return F.EISKLEID.map(function (q) { return F.eisfels(q[0], q[1], q[2], q[3]); }).join(""); };
})(FIGUREN);
