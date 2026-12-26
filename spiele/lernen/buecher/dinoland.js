// dinoland.js — Zeichenkasten für „Mampfi und die Dinos“: Regenwald mit Regen, Fußspur als Badewanne, Palmen und Farne, Langhals, T-Rex (ganz und als Kopf), Nest, Eier und Babys, Melonenhut;
// dazu Pfütze, Bürste und Fliege. Kein Modul; erweitert FIGUREN (figuren.js, tiere.js, dinge.js, weltraum.js, kosmos.js).
// kl ist wie überall die Bewegung beim Antippen ("a-huepf||a-dreh"). Was sich einzeln bewegt, heißt klKopf, klBein, klArm … und steht bei der Funktion; ohne diese Angaben ist alles ein Stück.

(function (F) {
  "use strict";
  var e = F.e, k = F.k, r = F.r, p = F.p, l = F.l, g = F.g, n = F.n, rand = F.rand, setze = F.setze, mit = F.mit, T = F.TINTE;
  function wuerfler(saat) { var z = (saat * 7919) % 2147483647 || 1; return function () { z = (z * 16807) % 2147483647; return z / 2147483647; }; }
  if (!F.ausschnitt) F.ausschnitt = function (d, inhalt) { var id = F.id("k"); return '<clipPath id="' + id + '">' + p(d, "#000") + '</clipPath><g clip-path="url(#' + id + ')">' + inhalt + "</g>"; };
  // Gelenk: h dreht sich beim Antippen um den Punkt (x, y), gemessen in den Koordinaten, in denen h gezeichnet ist (Hüfte, Schulter, Kiefer, Fuß einer Palme). winkel: Grad für die Bewegungen, die ihn brauchen. Ohne kl bleibt h, wie es ist
  F.gelenk = function (h, x, y, kl, winkel) { return kl ? g(h, "", kl).replace("<g", '<g style="transform-box:view-box;transform-origin:' + n(x) + "px " + n(y) + "px" + (winkel ? ";--w:" + winkel + "deg" : "") + '"') : h; };
  var gelenk = F.gelenk;
  // Schlauch entlang einer Kurve P (vier Punkte), am Anfang w0, am Ende w1 breit: für Hälse, Schwänze und Beine
  function schlauch(P, w0, w1, f, x) {
    var L = [], R = [], i, N = 22, t, a, b, c, d, X, Y, dx, dy, m, w;
    for (i = 0; i <= N; i++) {
      t = i / N; a = (1 - t) * (1 - t) * (1 - t); b = 3 * (1 - t) * (1 - t) * t; c = 3 * (1 - t) * t * t; d = t * t * t;
      X = a * P[0][0] + b * P[1][0] + c * P[2][0] + d * P[3][0]; Y = a * P[0][1] + b * P[1][1] + c * P[2][1] + d * P[3][1];
      dx = 3 * (1 - t) * (1 - t) * (P[1][0] - P[0][0]) + 6 * (1 - t) * t * (P[2][0] - P[1][0]) + 3 * t * t * (P[3][0] - P[2][0]); dy = 3 * (1 - t) * (1 - t) * (P[1][1] - P[0][1]) + 6 * (1 - t) * t * (P[2][1] - P[1][1]) + 3 * t * t * (P[3][1] - P[2][1]);
      m = Math.sqrt(dx * dx + dy * dy) || 1; w = (w0 + (w1 - w0) * t) / 2; L.push(n(X - dy / m * w) + " " + n(Y + dx / m * w)); R.unshift(n(X + dy / m * w) + " " + n(Y - dx / m * w));
    }
    return p("M" + L.concat(R).join(" L") + " Z", f, x || rand(f, 2)) + k(P[3][0], P[3][1], w1 / 2, f) + k(P[0][0], P[0][1], w0 / 2, f);
  }
  F.schlauch = schlauch;
  // Punkt auf derselben Kurve, für Flecken und Streifen: t von 0 bis 1, q quer (-1 bis 1)
  function auf(P, w0, w1, t, q) { var a = (1 - t) * (1 - t) * (1 - t), b = 3 * (1 - t) * (1 - t) * t, c = 3 * (1 - t) * t * t, d = t * t * t, X = a * P[0][0] + b * P[1][0] + c * P[2][0] + d * P[3][0], Y = a * P[0][1] + b * P[1][1] + c * P[2][1] + d * P[3][1], dx = 3 * (1 - t) * (1 - t) * (P[1][0] - P[0][0]) + 6 * (1 - t) * t * (P[2][0] - P[1][0]) + 3 * t * t * (P[3][0] - P[2][0]), dy = 3 * (1 - t) * (1 - t) * (P[1][1] - P[0][1]) + 6 * (1 - t) * t * (P[2][1] - P[1][1]) + 3 * t * t * (P[3][1] - P[2][1]), m = Math.sqrt(dx * dx + dy * dy) || 1, w = (w0 + (w1 - w0) * t) / 2; return [X + dy / m * w * q, Y - dx / m * w * q]; }

  // ---------- Regenwald ----------
  // Großes Blatt mit Schlitzen: Stiel bei (x, y), zeigt nach oben, rund 90 lang
  F.urblatt = function (x, y, s, w, f, d) { f = f || "#4f9f56"; d = d || "#3c8246"; return setze(p("M0 0 C-14 -10 -44 -26 -42 -56 L-26 -54 L-40 -66 C-38 -84 -22 -100 0 -106 C22 -100 38 -84 40 -66 L26 -54 L42 -56 C44 -26 14 -10 0 0 Z", f, rand(d, 2)) + l("M0 0 V-96 M0 -26 L-28 -44 M0 -26 L28 -44 M0 -50 L-28 -72 M0 -50 L28 -72 M0 -72 L-16 -88 M0 -72 L16 -88", d, 3), { x: x, y: y, s: s || 1, dreh: w }, 0, 0); };
  // Farn: Fußpunkt (x, y), fünf Wedel
  F.farn = function (x, y, s, f, d) {
    f = f || "#6fbf57"; d = d || "#4f9a43"; var h = "", w, i, q;
    [-64, -34, 0, 34, 64].forEach(function (a, j) { var len = 74 - Math.abs(a) * 0.22, blatt = l("M0 0 Q" + n(a * 0.12) + " " + n(-len * 0.6) + " " + n(a * 0.24) + " " + n(-len), d, 3); for (i = 1; i < 8; i++) { q = i / 8; w = 15 * (1 - q * 0.72); blatt += e(n(a * 0.24 * q * q) - w * 0.62, -len * q, w * 0.72, 4.2, f, 'transform="rotate(24 ' + n(a * 0.24 * q * q - w * 0.62) + " " + n(-len * q) + ')"') + e(n(a * 0.24 * q * q) + w * 0.62, -len * q, w * 0.72, 4.2, f, 'transform="rotate(-24 ' + n(a * 0.24 * q * q + w * 0.62) + " " + n(-len * q) + ')"'); } h += g(blatt, "rotate(" + a + ")"); });
    return setze(h, { x: x, y: y, s: s || 1 }, 0, 0);
  };
  // Palme: Fußpunkt (x, y), rund 170 hoch; bieg: neigt sich so weit nach rechts
  F.palme = function (x, y, s, bieg, f, d) {
    f = f || "#5aad54"; d = d || "#3f8a45"; bieg = bieg || 0; var P = [[0, 0], [2, -50], [bieg * 0.4, -100], [bieg, -140]], h = schlauch(P, 17, 11, "#a9774a"), i, o = P[3];
    for (i = 1; i < 9; i++) { var a = auf(P, 17, 11, i / 9, -0.9), b = auf(P, 17, 11, i / 9, 0.9); h += l("M" + n(a[0]) + " " + n(a[1]) + " Q" + n((a[0] + b[0]) / 2) + " " + n((a[1] + b[1]) / 2 + 4) + " " + n(b[0]) + " " + n(b[1]), "#8a5e38", 2.4); }
    [[-150, 62], [-178, 58], [-118, 58], [-62, 58], [-30, 62], [-2, 58], [-90, 50]].forEach(function (q, j) { h += g(p("M0 0 Q" + n(q[1] * 0.5) + " -20 " + q[1] + " 6 Q" + n(q[1] * 0.5) + " 2 0 0 Z", j % 2 ? f : d, rand(j % 2 ? f : d, 5)), "translate(" + o[0] + " " + o[1] + ") rotate(" + q[0] + ")" + (Math.abs(q[0]) > 90 ? " scale(1 -1)" : "")); });
    return setze(h + k(o[0] - 7, o[1] + 6, 6, "#7b4a27") + k(o[0] + 6, o[1] + 7, 6, "#7b4a27"), { x: x, y: y, s: s || 1 }, 0, 0);
  };
  // Dicker Urwaldbaum, geht oben aus dem Bild; Mitte x, Boden y, breit b
  F.urbaum = function (x, y, b, f, d) { f = f || "#8a6a4a"; d = d || "#6d5238"; return p("M" + n(x - b * 0.5) + " -10 C" + n(x - b * 0.42) + " " + n(y * 0.5) + " " + n(x - b * 0.5) + " " + n(y * 0.8) + " " + n(x - b * 0.98) + " " + y + " Q" + n(x - b * 0.4) + " " + n(y - 10) + " " + n(x - b * 0.24) + " " + (y + 4) + " Q" + x + " " + n(y - 14) + " " + n(x + b * 0.22) + " " + (y + 5) + " Q" + n(x + b * 0.5) + " " + n(y - 9) + " " + n(x + b * 0.98) + " " + (y + 1) + " C" + n(x + b * 0.5) + " " + n(y * 0.8) + " " + n(x + b * 0.42) + " " + n(y * 0.5) + " " + n(x + b * 0.5) + " -10 Z", f) + l("M" + n(x - b * 0.2) + " 0 C" + n(x - b * 0.14) + " " + n(y * 0.4) + " " + n(x - b * 0.2) + " " + n(y * 0.7) + " " + n(x - b * 0.4) + " " + n(y * 0.93) + " M" + n(x + b * 0.16) + " 20 C" + n(x + b * 0.1) + " " + n(y * 0.5) + " " + n(x + b * 0.14) + " " + n(y * 0.7) + " " + n(x + b * 0.34) + " " + n(y * 0.95), d, 4); };
  F.liane = function (x1, y1, x2, y2, tief, f) { var h = l("M" + x1 + " " + y1 + " Q" + n((x1 + x2) / 2) + " " + n((y1 + y2) / 2 + tief * 2) + " " + x2 + " " + y2, f || "#4c8a45", 5), i, u, a, X, Y; for (i = 1; i < 6; i++) { u = i / 6; a = 1 - u; X = a * a * x1 + 2 * a * u * (x1 + x2) / 2 + u * u * x2; Y = a * a * y1 + 2 * a * u * ((y1 + y2) / 2 + tief * 2) + u * u * y2; h += e(X, Y + 7, 4.6, 8, i % 2 ? "#6fbf57" : "#5aad54", 'transform="rotate(' + (i % 2 ? 24 : -24) + " " + n(X) + " " + n(Y) + ')"'); } return h; };
  // Regen: zahl Striche, bei gleicher saat immer gleich verteilt. Mit kl fällt er ("a-regnet"): Das Muster wiederholt sich alle (-80, 304), genau so weit schiebt es die Bewegung, deshalb sieht man keinen Sprung
  F.regen = function (saat, zahl, f, kl) {
    var z = wuerfler(saat), d = "", i, x, y, a, b; for (i = 0; i < zahl; i++) { x = z() * 420; y = z() * 300; d += "M" + n(x) + " " + n(y) + " l-5 19 "; if (kl) for (a = -1; a < 2; a++) for (b = 0; b < 2; b++) if ((a || b) && x + a * 420 + b * 80 > -5 && x + a * 420 + b * 80 < 485) d += "M" + n(x + a * 420 + b * 80) + " " + n(y - b * 304) + " l-5 19 "; }
    d = l(d, f || "rgba(235,250,255,.75)", 2.6); return kl ? g(d, "", kl) : d;
  };
  // Wald als Hintergrund: Horizont y. o: abend (finster), regen (Zahl der Striche), klRegen, baeume (Liste [x, breite]), boden, hinten (steht zwischen Wald und Boden)
  F.regenwald = function (y, o) {
    o = o || {}; var c = o.abend ? ["#35506b", "#6a7f86", "#2f5a4c", "#3b6b52", "#4c7f55"] : ["#bfe8c4", "#e6f7d6", "#8ccf8a", "#74bd74", "#5fa862"], h = F.grund(c[0], c[1]), i, z = wuerfler(o.saat || 3);
    for (i = 0; i < 9; i++) h += k(i * 52 - 6 + z() * 16, y - 74 - z() * 34, 44 + z() * 14, c[2]);
    h += r(0, y - 84, 400, 120, 0, c[2]); for (i = 0; i < 10; i++) h += k(i * 46 - 4 + z() * 14, y - 34 - z() * 22, 30 + z() * 14, c[3]);
    h += r(0, y - 34, 400, 60, 0, c[3]) + (o.baeume || []).map(function (q) { return F.urbaum(q[0], y + 10, q[1], o.abend ? "#4a4038" : undefined, o.abend ? "#38302a" : undefined); }).join("") + (o.hinten || "");
    return h + p("M0 " + y + " Q100 " + (y - 12) + " 200 " + y + " T400 " + y + " V330 H0 Z", o.boden || (o.abend ? "#3f5f3c" : "#8cc063")) + (o.regen ? F.regen(o.saat || 3, o.regen, o.abend ? "rgba(200,225,240,.5)" : undefined, o.klRegen) : "");
  };

  // ---------- Die Fußspur ----------
  // Fußabdruck mit drei Zehen, von schräg oben: Mitte der Ferse (0, 0), die Zehen zeigen nach hinten; bei s = 1 rund 250 breit. o: rand, innen (Farben; "none" lässt den Teil weg), flach, dreh, zehe (0 bis 2: nur diese eine Zehe)
  var ZEHE = "M-19 0 C-24 -44 -27 -92 -13 -128 L0 -158 L13 -128 C27 -92 24 -44 19 0 Z";
  F.fussspur = function (x, y, s, o) {
    o = o || {}; var teil = function (f, extra) { return [[-48, 0.94], [0, 1.1], [48, 0.94]].map(function (w, i) { return o.zehe !== undefined && o.zehe !== i ? "" : p(ZEHE, f, 'transform="rotate(' + w[0] + ') scale(1.12 ' + w[1] + ')" ' + (extra || "")); }).join("") + (o.zehe === undefined ? e(0, 10, 44, 42, f, extra) : ""); };
    return setze(g((o.rand === "none" ? "" : teil(o.rand || "#6d5335", rand(o.rand || "#6d5335", 26))) + (o.innen === "none" ? "" : teil(o.innen || "#7fcbe8", rand(o.innen || "#7fcbe8", 5))), "scale(1 " + (o.flach || 0.6) + ") rotate(" + (o.dreh || 0) + ")"), { x: x, y: y, s: s || 1 }, 0, 0);
  };
  F.schaumberg = function (liste) { return liste.map(function (q) { return k(q[0], q[1], q[2], "#fff", rand("#c3dbea", 1.8)); }).join("") + liste.map(function (q) { return k(q[0] - q[2] * 0.3, q[1] - q[2] * 0.3, q[2] * 0.3, "#e9f7fd"); }).join(""); };

  // ---------- Melonenhut für Mampfi (kopf, eigene Koordinaten): eine halbe Wassermelone, die Hörner schauen durch ----------
  F.melonenhut = function () {
    var h = p("M46 62 C38 8 68 -14 100 -14 C132 -14 162 8 154 62 Q100 40 46 62 Z", "#5fae4e", rand("#3b7d3a", 2.6)) + [[66, 54, 72, 4], [86, 48, 90, -12], [112, 48, 110, -12], [134, 54, 128, 4]].map(function (q) { return l("M" + q[0] + " " + q[1] + " q-5 -12 1 -20 q5 -9 " + n((q[2] - q[0]) * 0.7) + " " + n((q[3] - q[1] + 20) * 0.7), "#3b7d3a", 7); }).join("");
    return h + p("M70 34 L54 4 L84 20 Z", "#ffb347") + p("M130 34 L146 4 L116 20 Z", "#ffb347") + l("M44 66 Q100 40 156 66", "#eef7d4", 11) + l("M44 73 Q100 47 156 73", "#ff6b6b", 8) + [[62, 67], [80, 61], [100, 59], [120, 61], [138, 67]].map(function (q) { return e(q[0], q[1], 1.8, 3, "#2b2233"); }).join("");
  };

  // ---------- Langhals ----------
  var LH = { k: "#ef9d8b", d: "#d67c6b", h: "#ffc2b3", bauch: "#ffe3da", kralle: "#fff3e6" };
  // Kopf, schaut nach links: Mitte (0, 0), rund 90 breit. o: augen, mund ("lach", "auf", "voll"), blick, mienen ([[2, { augen … }, "d3"]] wie bei den Monstern), klBacke (die volle Backe beim Kauen), vorne
  function langhalsgesicht(o) {
    var h = p("M34 -30 C10 -44 -14 -36 -26 -20 C-46 -20 -60 -8 -58 8 C-56 26 -30 32 -4 30 C26 30 44 18 44 -4 C44 -16 42 -24 34 -30 Z", LH.k, rand(LH.d, 2.6)) + p("M-26 -18 C-44 -18 -56 -8 -54 4 C-40 -2 -30 -8 -26 -18 Z", LH.h) + e(-46, -4, 3, 4, "#a8503f") + e(-34, -9, 3, 4, "#a8503f") + k(20, 10, 5, LH.d) + k(32, -2, 3.6, LH.d);
    h += F.auge(4, -22, 15, o.augen || "auf", o.blick || [-4, 2], 1, { lid: LH.k }) + '<g opacity=".8">' + e(-8, 8, 8, 5, "#ff7f8e") + "</g>";
    h += o.mund === "auf" ? p("M-50 12 Q-26 22 0 14 Q-4 34 -26 32 Q-46 30 -50 12 Z", "#7a1f3d") + e(-26, 28, 11, 4.500, "#ff7a9a") : o.mund === "voll" ? gelenk(k(-20, 18, 15, LH.h, rand(LH.d, 2)), -14, 14, o.klBacke) + l("M-46 12 Q-40 16 -36 14", T, 5) : l("M-50 12 Q-28 26 -4 14", T, 5);
    return h;
  }
  F.langhalskopf = function (o) { o = o || {}; return setze(F.mitMienen(langhalsgesicht, o) + (o.vorne || ""), o, 0, 0); };
  // Bein: Mitte der Sohle (x, y), Breite b, Höhe h; hinten: ohne Zehen. klZehen: Funktion, die zur Zehe 0, 1, 2 ihre Bewegung sagt
  function lhbein(x, y, b, h, f, hinten, klZehen) {
    var li = "M" + n(x - b * 0.56) + " " + n(y - h) + " C" + n(x - b * 0.44) + " " + n(y - h * 0.5) + " " + n(x - b * 0.5) + " " + n(y - h * 0.24) + " " + n(x - b * 0.6) + " " + y, re = "M" + n(x + b * 0.6) + " " + y + " C" + n(x + b * 0.5) + " " + n(y - h * 0.24) + " " + n(x + b * 0.44) + " " + n(y - h * 0.5) + " " + n(x + b * 0.56) + " " + n(y - h);
    return p(li + " H" + n(x + b * 0.6) + re.slice(re.indexOf(" C")) + " Z", f) + e(x, y - h, b * 0.56, b * 0.4, f) + l(li + " H" + n(x + b * 0.6) + re.slice(re.indexOf(" C")), LH.d, 3) +
      (hinten ? "" : [-0.36, 0, 0.36].map(function (q, i) { return gelenk(p("M" + n(x + b * q - b * 0.15) + " " + y + " a" + n(b * 0.15) + " " + n(b * 0.2) + " 0 0 1 " + n(b * 0.3) + " 0 Z", LH.kralle, rand(LH.d, 1.8)), x + b * q, y, klZehen && klZehen(i)); }).join(""));
  }
  F.lhbein = lhbein;
  // Ganzer Langhals, schaut nach links; Füße bei y = 0, bei s = 1 rund 420 lang. o: hals (vier Punkte), kopf (Angaben für den Kopf), klHals (Hals samt Kopf), klSchwanz
  F.langhals = function (o) {
    o = o || {}; var P = o.hals || [[-70, -120], [-130, -150], [-120, -230], [-176, -262]], S = [[80, -110], [150, -100], [180, -40], [240, -52]], h = "", flecken = "", i;
    h += gelenk(schlauch(S, 84, 8, LH.k, rand(LH.d, 2.6)), S[0][0], S[0][1], o.klSchwanz) + lhbein(-34, -2, 34, 84, LH.d, true) + lhbein(70, -2, 34, 84, LH.d, true);
    h += gelenk(schlauch(P, 78, 34, LH.k, rand(LH.d, 2.6)), P[0][0], P[0][1], o.klHals) + e(8, -112, 108, 62, LH.k, rand(LH.d, 2.6)) + e(-2, -76, 82, 28, LH.bauch) + schlauch([[-52, -124], [-80, -130], [-98, -150], P[1]].map(function (q, j) { return j < 3 ? q : [(P[0][0] + P[1][0]) / 2, (P[0][1] + P[1][1]) / 2]; }), 66, 50, LH.k);
    h += lhbein(-62, 0, 38, 82, LH.k) + lhbein(44, 0, 38, 82, LH.k) + [[0, -150, 12], [36, -140, 9], [64, -122, 11], [-30, -142, 8], [22, -122, 6], [96, -104, 7]].map(function (q) { return k(q[0], q[1], q[2], LH.d, 'opacity=".75"'); }).join("");
    for (i = 1; i < 6; i++) { var q = auf(P, 78, 34, i / 6.5, 0.35); flecken += k(q[0], q[1], 6.5 - i * 0.6, LH.d, 'opacity=".75"'); }
    h += gelenk(flecken + g(F.langhalskopf(o.kopf || {}), "translate(" + P[3][0] + " " + P[3][1] + ") scale(.92)"), P[0][0], P[0][1], o.klHals);
    return setze(h, o, 0, 0);
  };

  // ---------- T-Rex ----------
  var TX = { k: "#e39a4c", d: "#b8702c", h: "#f7bf7c", bauch: "#ffe9c8", fuss: "#f0962e", fussD: "#c9731a", feder: "#2fa39c", federD: "#1f7f79", zahn: "#fffdf4" };
  function federn(liste, s) { return liste.map(function (q, i) { return g(p("M0 0 C-7 -8 -6 -22 0 -30 C6 -22 7 -8 0 0 Z", i % 2 ? TX.feder : TX.federD), "translate(" + q[0] + " " + q[1] + ") rotate(" + q[2] + ") scale(" + (s || 1) + ")"); }).join(""); }
  // Kopf, schaut nach links: Mitte (0, 0), rund 170 breit. o: mund ("zu": Zähne schauen heraus, "auf": weit offen, "gurr": zu und selig, "zunge"), augen, blick, brauen, mienen (wie bei den Monstern), vorne;
  // klKiefer (der untere Kiefer, nur bei "auf"), klZunge (nur bei "zunge")
  function trexgesicht(o) {
    var h = "", offen = o.mund === "auf", zaehne = function (x1, x2, y, zahl, unten, bogen) { var s = "", j, u, X, b = (x2 - x1) / zahl; for (j = 0; j < zahl; j++) { u = (j + 0.5) / zahl; X = x1 + j * b; var Y = y + (bogen || 0) * 4 * u * (1 - u), t = unten ? -1 : 1; s += p("M" + n(X + 0.6) + " " + n(Y) + " L" + n(X + b / 2) + " " + n(Y + t * (10 + (j % 2) * 3)) + " L" + n(X + b - 0.6) + " " + n(Y) + " Z", TX.zahn, rand("#d9c9a8", 1.4)); } return s; };
    h += federn([[52, -44, 26], [40, -50, 12], [28, -52, -4], [62, -34, 44]], 1.1);
    if (offen) {
      h += gelenk(p("M58 10 C40 44 -4 74 -56 70 C-74 68 -78 54 -64 48 C-34 44 -6 26 8 4 Z", TX.k, rand(TX.d, 3)) + p("M40 6 C22 34 -10 54 -58 54 C-60 34 -66 18 -70 4 C-40 12 6 14 40 6 Z", "#7a1f3d") + p("M-46 50 C-30 34 0 34 14 26 C6 40 -14 52 -46 54 Z", "#ff7a9a") + zaehne(-60, 0, 54, 7, true, -10), 52, 6, o.klKiefer);
    } else h += p("M56 6 C52 34 10 46 -40 42 C-66 40 -76 28 -74 14 Z", TX.h, rand(TX.d, 3));
    h += p("M66 6 C74 -20 60 -48 26 -52 C10 -54 -4 -46 -12 -36 C-44 -38 -78 -26 -84 -2 C-86 10 -80 16 -70 16 C-40 22 10 24 40 16 C54 14 62 14 66 6 Z", TX.k, rand(TX.d, 3)) + p("M-14 -32 C-44 -34 -72 -24 -78 -4 C-54 -8 -26 -14 -14 -32 Z", TX.h) + e(-66, -10, 3.6, 4.6, "#8a4f1c") + e(-54, -16, 3.6, 4.6, "#8a4f1c") + l("M44 -30 q8 6 8 14 M54 -36 q9 8 9 18", TX.d, 5);
    if (offen) h += zaehne(-74, 26, 15, 11, false, 5); else if (o.mund === "gurr" || o.mund === "zunge") h += l("M-74 16 C-40 26 6 28 36 12 Q46 6 50 -2", T, 5.5) + (o.mund === "zunge" ? gelenk(p("M-46 21 C-50 44 -34 52 -24 48 C-14 44 -18 30 -18 25 Z", "#ff7a9a", rand(T, 3)), -32, 22, o.klZunge) : ""); else h += zaehne(-72, 24, 16, 10, false, 5) + l("M-76 14 C-42 23 6 25 38 13", TX.d, 3);
    h += F.auge(12, -32, 16, o.augen || "auf", o.blick || [-4, 2], 1, { lid: TX.k });
    if (o.brauen === "boese") h += l("M-8 -48 L30 -56", T, 6.5).replace("M-8 -48", "M-10 -44"); else if (o.brauen === "sorge") h += l("M-6 -58 Q12 -62 30 -48", T, 6); else if (o.brauen === "hoch") h += l("M-6 -56 Q12 -68 30 -56", T, 6);
    return h + '<g opacity=".75">' + e(26, -2, 10, 6, "#ff8f7a") + "</g>";
  }
  F.trexkopf = function (o) { o = o || {}; return setze(F.mitMienen(trexgesicht, o) + (o.vorne || ""), o, 0, 0); };
  function trexfuss(x, y, w) { return g([-20, 0, 20].map(function (q, i) { return p("M" + (q - 9) + " -8 C" + (q - 12) + " 4 " + (q - 6) + " 12 " + q + " 13 C" + (q + 6) + " 12 " + (q + 12) + " 4 " + (q + 9) + " -8 Z", TX.fuss, rand(TX.fussD, 2)) + p("M" + (q - 4) + " 8 L" + q + " 20 L" + (q + 4) + " 8 Z", "#fff3e6", rand(TX.fussD, 1.4)); }).join("") + e(4, -7, 26, 11, TX.fuss, rand(TX.fussD, 2)), "translate(" + x + " " + y + ")" + (w ? " rotate(" + w + ")" : "")); }
  // Ganzer T-Rex, schaut nach links; Füße bei y = 0, bei s = 1 rund 330 lang und 270 hoch. o: kopf (Angaben), kopfXY, kopfDreh, bein ("steh", "stampf": das vordere Bein ist oben), kehle (0 bis 1: Kehle aufgeblasen), arm ("vor", "hoch"), schwanz;
  // klKopf, klKehle, klBein (das vordere Bein, um die Hüfte), klArm ([vorderer, hinterer], um die Schulter), klSchwanz
  F.trex = function (o) {
    o = o || {}; var h = "", K = o.kopfXY || [-86, -206], S = o.schwanz || [[60, -118], [120, -112], [150, -150], [206, -168]], N = [[-20, -120], [-50, -140], [-62, -170], [K[0] + 34, K[1] + 14]], hoch = o.bein === "stampf";
    var arm = function (x, y, z) { return o.arm === "hoch" ? l("M" + x + " " + y + " L" + (x - 14) + " " + (y - 12) + " L" + (x - 10) + " " + (y - 28), z, 11) + l("M" + (x - 10) + " " + (y - 28) + " l-8 -5 M" + (x - 10) + " " + (y - 28) + " l3 -9", z, 5) : l("M" + x + " " + y + " L" + (x - 12) + " " + (y + 12) + " L" + (x - 26) + " " + (y + 4), z, 11) + l("M" + (x - 26) + " " + (y + 4) + " l-7 -5 M" + (x - 26) + " " + (y + 4) + " l-8 3", z, 5); };
    if (o.schatten !== false) h += e(4, 14, 92, 9, "rgba(40,50,20,.18)");
    h += gelenk(schlauch(S, 84, 10, TX.k, rand(TX.d, 3)) + federn([[S[3][0] - 4, S[3][1] - 2, 60], [S[3][0], S[3][1], 84], [S[3][0] - 2, S[3][1] + 3, 108]], 1.15), S[0][0], S[0][1], o.klSchwanz);
    // hinteres Bein
    h += p("M6 -92 C-6 -60 12 -44 0 -12 L22 -10 C36 -36 56 -56 56 -92 Z", TX.d, rand(TX.d, 3)) + trexfuss(4, -2);
    h += gelenk(arm(-62, -124, TX.d), -62, -124, o.klArm && o.klArm[1]);
    h += schlauch(N, 104, 66, TX.k, rand(TX.d, 3)) + e(14, -112, 74, 58, TX.k, rand(TX.d, 3), "") + p("M-66 -150 C-78 -110 -56 -66 -4 -60 C-22 -88 -34 -120 -30 -158 Z", TX.bauch) + (o.kehle ? gelenk(e(K[0] + 26, K[1] + 58, 40 * o.kehle, 36 * o.kehle, "#ffcfa0", rand(TX.d, 3)) + l("M" + (K[0] + 6) + " " + (K[1] + 50) + " q18 10 40 4", "#fff", 4), K[0] + 30, K[1] + 24, o.klKehle) : "");
    h += l("M20 -168 q6 14 2 26 M42 -160 q8 12 5 24 M64 -146 q8 10 6 22 M88 -132 q6 8 5 18", TX.d, 8) + federn([[-34, -186, 24], [-14, -174, 34], [6, -168, 28], [30, -166, 22]], 0.92);
    // vorderes Bein
    h += gelenk(hoch ? p("M-14 -104 C-34 -84 -52 -78 -60 -58 L-42 -46 C-24 -52 4 -48 32 -72 Z", TX.k, rand(TX.d, 3)) + trexfuss(-56, -46, 14) : p("M-16 -100 C-34 -64 -14 -46 -30 -12 L-6 -10 C8 -36 36 -50 40 -92 Z", TX.k, rand(TX.d, 3)) + trexfuss(-26, 0), 12, -92, o.klBein) + e(12, -92, 36, 34, TX.k) + l("M34 -108 q12 16 2 36", TX.d, 4);
    h += gelenk(arm(-52, -116, TX.d), -52, -116, o.klArm && o.klArm[0]);
    h += gelenk(g(F.trexkopf(o.kopf || {}), "translate(" + K[0] + " " + K[1] + ")" + (o.kopfDreh ? " rotate(" + o.kopfDreh + ")" : "")), K[0] + 46, K[1] + 22, o.klKopf);
    return setze((o.hinten || "") + h + (o.vorne || ""), o, 0, 0);
  };
  // Kleiner T-Rex, gerade geschlüpft: ein flauschiger Ball mit Schwanz. Mitte unten (x, y), rund 60 breit
  F.dinobaby = function (o) {
    o = o || {}; var h = "", i, w; h += l("M18 -14 Q38 -10 44 -26", "#f3c07c", 11) + l("M-9 -3 v5 m-6 1 l6 -1 l6 1 M9 -3 v5 m-6 1 l6 -1 l6 1", TX.fuss, 3.5);
    for (i = 0; i < 16; i++) { w = i * Math.PI / 8; h += k(Math.cos(w) * 21, -26 + Math.sin(w) * 21, 6, i % 2 ? "#f7cf94" : "#f3c07c"); } h += k(0, -26, 22, "#f7cf94") + e(2, -18, 13, 11, "#fff0d6") + p("M-6 -48 Q-4 -60 2 -52 Q8 -62 10 -48 Z", TX.feder);
    h += l("M-16 -18 l-7 4 M18 -18 l7 4", TX.d, 4) + (o.augen === "froh" ? l("M-13 -30 Q-8 -37 -3 -30 M5 -30 Q10 -37 15 -30", T, 3) : k(-8, -31, 6, "#fff") + k(9, -31, 6, "#fff") + k(-8 + (o.blick || 0), -30, 3, T) + k(9 + (o.blick || 0), -30, 3, T)) + (o.mund === "auf" ? p("M-7 -22 Q0 -25 7 -22 Q6 -11 0 -11 Q-6 -11 -7 -22 Z", "#7a1f3d") + p("M-5 -22.500 l2.5 4 l2.5 -4 l2.500 4 l2.5 -4 Z", "#fff") : l("M-6 -21 Q0 -16 6 -21", T, 3));
    if (o.schale) h += p("M-24 -14 L-16 -8 L-8 -14 L0 -8 L8 -14 L16 -8 L24 -14 C25 0 13 6 0 6 C-13 6 -25 0 -24 -14 Z", "#e9f2dc", rand("#a9bd8a", 2.2)) + k(-10, -2, 2.6, "#a9bd8a") + k(9, -1, 3, "#a9bd8a");
    return setze(h, o, 0, 0);
  };
  F.dinoei = function (x, y, s, w, riss) { return setze(p("M0 0 C-17 0 -23 -14 -22 -28 C-20 -46 -10 -58 0 -58 C10 -58 20 -46 22 -28 C23 -14 17 0 0 0 Z", "#e9f2dc", rand("#a9bd8a", 2.4)) + k(-8, -36, 4.500, "#a9bd8a") + k(7, -22, 5.5, "#a9bd8a") + k(9, -42, 3, "#a9bd8a") + k(-10, -14, 3, "#a9bd8a") + (riss ? l("M-20 -30 L-11 -24 L-5 -33 L2 -23 L9 -32 L20 -26", "#6f7f52", 3) : ""), { x: x, y: y, s: s || 1, dreh: w }, 0, 0); };
  // Nest aus Farn und Ästen: Mitte (x, y), Breite b; teil: "hinten", "vorn"
  F.nest = function (x, y, b, teil) { var h = "", i, z = wuerfler(teil === "vorn" ? 5 : 9), zahl = 26; if (teil === "hinten") h += e(x, y, b * 0.5, b * 0.15, "#6d5335"); for (i = 0; i < zahl; i++) { var w = (teil === "vorn" ? 0.04 + i / zahl * 0.92 : 1.04 + i / zahl * 0.92) * Math.PI, X = x + Math.cos(w) * b * 0.5, Y = y + Math.sin(w) * b * 0.15 + (teil === "vorn" ? z() * b * 0.09 : 0), L = b * (0.09 + z() * 0.07), a = (z() - 0.5) * 0.9; h += l("M" + n(X - Math.cos(a) * L) + " " + n(Y - Math.sin(a) * L) + " L" + n(X + Math.cos(a) * L) + " " + n(Y + Math.sin(a) * L), ["#a9774a", "#8a5e38", "#c39a64", "#6fae57"][i % 4], n(b * 0.035)); } return h; };

  // ---------- Bürste, Pfütze und Fliege ----------
  // Pfütze: Mitte (x, y), Breite b. Pfütze und Fliege gehören auch zu „Mampfi im Klo“ (kloland.js) und sind dort gleich; ist es schon geladen, gelten die von dort
  if (!F.lacke) F.lacke = function (x, y, b, f) { return p("M" + n(x - b / 2) + " " + y + " C" + n(x - b * 0.52) + " " + n(y - b * 0.09) + " " + n(x - b * 0.2) + " " + n(y - b * 0.07) + " " + n(x - b * 0.08) + " " + n(y - b * 0.1) + " C" + n(x + b * 0.12) + " " + n(y - b * 0.14) + " " + n(x + b * 0.5) + " " + n(y - b * 0.1) + " " + n(x + b * 0.5) + " " + y + " C" + n(x + b * 0.54) + " " + n(y + b * 0.1) + " " + n(x + b * 0.2) + " " + n(y + b * 0.08) + " " + n(x + b * 0.06) + " " + n(y + b * 0.11) + " C" + n(x - b * 0.14) + " " + n(y + b * 0.13) + " " + n(x - b * 0.5) + " " + n(y + b * 0.1) + " " + n(x - b / 2) + " " + y + " Z", f || "#7fd0ee") + l("M" + n(x - b * 0.3) + " " + n(y - b * 0.01) + " q" + n(b * 0.1) + " " + n(-b * 0.04) + " " + n(b * 0.2) + " 0", "#e9fbff", 3); };
  // Bürste zum Rückenschrubben: Ende des Stiels (x, y)
  F.badebuerste = function (x, y, w, s) { return setze(l("M0 0 V-58", "#8fa3b6", 7) + r(-14, -96, 28, 40, 13, "#fff", rand("#a9bfd3", 2.4)) + l("M-14 -88 h-5 M-14 -78 h-6 M-14 -68 h-5 M14 -88 h5 M14 -78 h6 M14 -68 h5 M-7 -96 v-5 M0 -97 v-6 M7 -96 v-5", "#a9bfd3", 3), { x: x, y: y, s: s || 1, dreh: w }, 0, 0); };
  // Fliege mit Lätzchen: Mitte (x, y). o: gabel, herz, dreh, spiegel, kl, klFluegel
  if (!F.fliege) F.fliege = function (x, y, s, o) {
    o = o || {}; var h = g(e(-9, -11, 7, 12, "rgba(210,235,250,.9)", 'transform="rotate(-38 -9 -11)" ' + rand("#7f9db8", 1.6)) + e(9, -11, 7, 12, "rgba(210,235,250,.9)", 'transform="rotate(38 9 -11)" ' + rand("#7f9db8", 1.6)), "", o.klFluegel);
    h += l("M-8 8 l-6 6 M8 8 l6 6 M-3 11 l-2 7 M3 11 l2 7", "#2f3a4a", 2) + e(0, 3, 10, 11, "#3f4f66") + k(0, -8, 8.5, "#3f4f66") + k(-5, -10, 5.2, "#e5484d") + k(5, -10, 5.2, "#e5484d") + k(-4, -11, 1.8, "#fff") + k(6, -11, 1.8, "#fff");
    h += p("M-6.5 -2 H6.5 L8 9 Q0 14 -8 9 Z", "#fff", rand("#c3d3e4", 1.6)) + k(0, 5, 1.8, "#9c6438") + l("M-3 -4 Q0 -2 3 -4", "#fff", 1.6);
    if (o.gabel) h += l("M13 2 L20 -10 M17.5 -12 l4 -4 M20 -10 l4.500 -4 M22 -8 l4 -4", "#8fa3b6", 1.8);
    if (o.herz) h += F.herz(0, -27, 0.42);
    return setze(h, { x: x, y: y, s: s || 1, dreh: o.dreh, spiegel: o.spiegel, kl: o.kl }, 0, 0);
  };
})(FIGUREN);
