// mondland.js — für „Mampfi am Mond“: Mondboden, Blinkis Kuschelstein, die Schnecke mit dem Raumhelm, Nudeln, Kochtopf, Werkbank; dazu die langen Figuren (am Mond wird jeder lang und schmal, nur Blinki nicht: Er ist dort daheim).
// Erweitert FIGUREN (figuren.js, dinge.js, weltraum.js, kosmos.js). Wie schwer es wo ist und der Schwerkraft-Egalisator selbst stehen in kosmos.js.

(function (F) {
  "use strict";
  var e = F.e, k = F.k, r = F.r, p = F.p, l = F.l, g = F.g, n = F.n, rand = F.rand, setze = F.setze, T = F.TINTE;

  // ---------- Land ----------
  // Gelber Mondboden ab der Linie y, in der Mitte gewölbt; w: wie stark (14 wie im Planeten-Buch)
  F.mondboden = function (y, w) {
    w = w === undefined ? 14 : w; var d = "M0 " + (y + w) + " Q200 " + (y - w) + " 400 " + (y + w - 2);
    return p(d + " V320 H0 Z", "#ffe27a") + p(d + " V" + (y + w + 10) + " Q200 " + (y - w / 14) + " 0 " + (y + w + 13) + " Z", "#fff0b0");
  };
  // Weltall über dem Mond: Sterne, Erde (erde: [x, y, R] oder false); frei: wo keine Sterne stehen sollen
  F.mondhimmel = function (saat, erde, frei) { return F.weltall() + F.sternenfeld(80, saat, frei) + (erde === false ? "" : F.erde(erde[0], erde[1], erde[2])); };

  // ---------- Blinkis Kuschelstein ----------
  // Ein Stein mit Knopfaugen, aufgenähtem Lächeln, Flicken und Masche. Er schaut immer gleich freundlich, egal wohin er fliegt. Mitte (x, y), rund 46 breit; klein: weniger Einzelheiten.
  // Die Klasse kuschelstein zählt tests/pruefe.mjs: Er ist auf jeder Seite zu finden
  F.kuschelstein = function (x, y, s, o) {
    o = o || {};
    var knopf = function (a) { return k(a, -3, 4.6, "#4a3f55") + (o.klein ? "" : k(a, -3, 4.6, "none", rand("#7d7189", 1)) + k(a - 1.4, -4.4, 0.9, "#fff") + k(a + 1.4, -1.6, 0.9, "#fff")); };
    var h = p("M-23 7 C-29 -9 -15 -24 1 -24 C17 -24 28 -10 23 7 C20 19 -19 19 -23 7 Z", "#b3aac4") + p("M-19 3 C-23 -9 -11 -20 2 -20 C8 -20 12 -18 15 -15 C4 -18 -12 -12 -19 3 Z", "#d6cfe2") + e(15, -11, 3.6, 2.8, "#958aa9") + e(-14, 10, 3, 2.2, "#958aa9") +
      (o.klein ? "" : p("M9 2 L19 0 L20 9 L11 11 Z", "#ffb0c8", rand("#d9668f", 1.2)) + l("M8 3 l3 1.500 M12 .500 l.500 3 M17 -1 l0 3 M20.500 3 l-3 .500 M21 8 l-3 -1 M12 12 l.500 -3", "#d9668f", 1.2)) +
      knopf(-8) + knopf(7) + l("M-7 5 Q-.500 11 6 5", "#4a3f55", 2) + (o.klein ? "" : l("M-4 6 l-.500 3 M-.500 7.200 v3 M3 6 l.500 3", "#4a3f55", 1.1)) +
      p("M0 17 L-12 11 Q-15 18 -11 24 Z M0 17 L12 11 Q15 18 11 24 Z", "#e5484d") + k(0, 17, 4, "#b8343a");
    return '<g class="kuschelstein">' + setze(h, { x: x, y: y, s: s || 1, dreh: o.dreh, kl: o.kl }, 0, 0) + "</g>";
  };

  // ---------- Die Schnecke, die mitgeflogen ist ----------
  // In Teil 1 sitzt sie beim Countdown neben der Rakete, auf der letzten Seite hängt sie daran. Am Mond ist sie die Einzige mit einem richtigen Raumhelm, und sie schaut als Einzige nach oben.
  // Fuß in der Mitte bei (x, y), rund 76 breit, der Kopf ist rechts (spiegel: links). o: dreh, sx, sy, kl, spiegel, blick (Pupillen: [rechts, unten]), augen ("froh", "kneif"), mund ("o", "zaehne"), ohneHelm (in der Rakete und daheim)
  F.raumschnecke = function (x, y, s, o) {
    o = o || {}; var b = o.blick || [1.4, -3], horn = "#ffdcae", kante = "#c98f4e", A = [57, -9], B = [77, -10], leib = "M2 40 Q4 30 18 32 H48 Q60 32 61 14 Q63 5 70 9 Q77 15 73 30 Q69 41 54 41 H6 Q0 42 2 40 Z";
    var auge = function (q, seite) {
      if (o.augen === "froh") return l("M" + (q[0] - 6) + " " + (q[1] + 3) + " q6 -9 12 0", T, 3);
      if (o.augen === "kneif") return l("M" + (q[0] - 5 * seite) + " " + (q[1] - 5) + " L" + (q[0] + 5 * seite) + " " + q[1] + " L" + (q[0] - 5 * seite) + " " + (q[1] + 5), T, 3);
      return k(q[0], q[1], 8, "#fff", rand(kante, 1.4)) + k(q[0] + b[0], q[1] + b[1], 3.6, T) + k(q[0] + b[0] + 1.2, q[1] + b[1] - 1.2, 1.1, "#fff");
    };
    return setze(l("M64 13 L57 -4 M70 13 L77 -5", kante, 6.4) + l("M64 13 L57 -4 M70 13 L77 -5", horn, 4) + p(leib, horn, rand(kante, 2)) + k(30, 21, 19, "#c98be0", rand("#8d4fae", 2)) + l("M30 21 q5 -5 7 2 q-1 9 -10 6 q-8 -8 2 -16 q14 -6 18 7", "#8d4fae", 3.2) + auge(A, 1) + auge(B, -1) +
      (o.mund === "o" ? e(67, 22, 3, 4, "#7a1f3d") : o.mund === "zaehne" ? r(60, 18, 13, 7, 2.4, "#fff", rand(T, 1.8)) : l("M62 20 q5 6 10 -1", T, 2.8)) +
      (o.ohneHelm ? "" : p("M50 28 C36 4 43 -27 67 -27 C91 -27 98 4 84 28 Q67 34 50 28 Z", "#bfeaff", 'fill-opacity=".16" ' + rand("#8fdcf7", 2.8)) + l("M50 -4 Q52 -16 61 -20", "#fff", 3.6) + l("M50 28 Q67 35 84 28", "#7f93a8", 5) + l("M53 28 Q67 33 81 28", "#dbe4ec", 1.8)), { x: x, y: y, s: s || 1, sx: o.sx, sy: o.sy, dreh: o.dreh, spiegel: o.spiegel, kl: o.kl }, 36, 41);
  };

  // ---------- Küche an Bord ----------
  // Nudel entlang einer Linie d (Pfad): gelb mit dunklem Rand. Beide Striche haben die gedachte Länge 100, damit a-nudelwurf sie wachsen lassen kann
  F.nudel = function (d, dick, kl) { dick = dick || 7; return g('<path d="' + d + '" pathLength="100" fill="none" stroke="#d9a53a" stroke-width="' + (dick + 3) + '" stroke-linecap="round" stroke-linejoin="round"/><path d="' + d + '" pathLength="100" fill="none" stroke="#ffe08a" stroke-width="' + dick + '" stroke-linecap="round" stroke-linejoin="round"/>', "", kl); };
  // Haufen Nudeln: Mitte (x, y), rund 90 breit
  F.nudelhaufen = function (x, y, s) {
    var d = ["M-42 8 q8 -22 22 -8 t22 -4 t22 4 t18 6", "M-34 0 q10 -18 22 -4 t20 -6 t24 8", "M-24 -8 q10 -14 20 -2 t20 0 t10 4", "M-38 12 q12 -10 24 0 t24 -2 t28 0"];
    return g(d.map(function (q) { return l(q, "#d9a53a", 9.5); }).join("") + d.map(function (q) { return l(q, "#ffe08a", 6.6); }).join("") + l("M-16 -10 q8 -8 14 -2 M10 -4 q8 -6 14 2", "#fff3c4", 2.4), "translate(" + n(x) + " " + n(y) + ") scale(" + (s || 1) + ")");
  };
  // Großer Kochtopf: Mitte unten (x, y), 120 breit und 74 hoch; hinten: was drinsteckt, unten abgeschnitten (Nullpunkt: Mitte der Öffnung)
  F.kochtopf = function (x, y, s, hinten, kl) {
    var id = F.id("c");
    return setze(l("M-60 -52 h-15 q-9 0 -9 9 M60 -52 h15 q9 0 9 9", "#5d6f82", 9) + e(0, -72, 60, 13, "#5d6f82") + e(0, -72, 53, 10, "#3d4b5b") + (hinten ? '<clipPath id="' + id + '"><rect x="-300" y="-400" width="600" height="396"/></clipPath><g clip-path="url(#' + id + ')">' + g(hinten, "translate(0 -72)") + "</g>" : "") +
      p("M-60 -72 A60 13 0 0 0 60 -72 V-14 Q60 0 44 0 H-44 Q-60 0 -60 -14 Z", "#93a7bb") + p("M-60 -72 A60 13 0 0 0 -30 -61 V0 H-44 Q-60 0 -60 -14 Z", "#b3c4d3") + '<path d="M-60 -72 A60 13 0 0 0 60 -72" fill="none" stroke="#dbe5ee" stroke-width="5" stroke-linecap="round"/>', { x: x, y: y, s: s || 1, kl: kl }, 0, 0);
  };

  // ---------- Wer zu Besuch am Mond ist ----------
  // Angaben einer Figur für den Mond: lang und schmal; w: wie sehr (1 = so wie auf der Sternenkarte)
  F.lang = function (o, w) { var z = F.verformt(1 - (1 - F.SCHWERE.mond) * (w === undefined ? 0.7 : w)); return F.mit({ sx: n(z[0] * 100) / 100, sy: n(z[1] * 100) / 100 }, o); };
  // Mampfi beißt zu: die obere Zahnreihe seines Munds („zaehne“) noch einmal, zuletzt gezeichnet. Was vorher bis zu seinem Mund geht, steckt damit zwischen den Zähnen. o: x, y, s, dreh, sx, sy wie bei der Figur
  F.biss = function (o) {
    var m = F.ARTEN.mampfi.mund;
    return setze(g(p("M-24 7 V6 Q-24 -2 -16 -2 H16 Q24 -2 24 6 V7 Z", "#fff", 'stroke="' + T + '" stroke-width="4" stroke-linejoin="round"') + l("M-12 -1 V6 M0 -1 V6 M12 -1 V6", T, 2.4), "translate(" + m[0] + " " + m[1] + ") scale(" + m[2] + ")"), o, 100, 200);
  };
})(FIGUREN);
