// mondland.js — für „Mampfi am Mond“: Mondboden, Blinkis Kuschelstein, Nudeln, Kochtopf, Werkbank; dazu die langen Figuren (am Mond wird jeder lang und schmal, nur Blinki nicht: Er ist dort daheim).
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
