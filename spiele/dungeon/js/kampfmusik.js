// kampfmusik.js — was zu hoeren ist, wenn es ernst wird.
// KAMPF[ebene]   laeuft UEBER der Musik der Ebene, solange einen jemand jagt (umgebung.js kampfPruefen). stufe 1 bis 3: je mehr hinter einem
//                her sind, desto mehr Trommeln. Wenn der Letzte liegt, ein Schlag, und es ist wieder still.
// SZENEN.unhold  die Einzelgaenger, jeder mit eigenem Schritt: Kellermeister (Schlegel und Fass), Totengraeber (Trauermarsch und Schaufel),
//                Gloeckner (hoert nur, wer sich bewegt: Wer stehen bleibt, hoert auch fast keine Musik), Abt Severin (Orgel und Siegel).
// SZENEN.waechter, boss1 bis boss3: der Waechter und Ambros. Ambros spielt das Thema aus dem Dorf, und mit jeder Stufe stimmt es weniger.
// Trommelschrift: X laut, x mittel, - leise, . Pause; die Zeile verteilt sich gleichmaessig auf den Takt.
// Kein Modul; globale Funktionen. Nutzt instrumente.js, musik.js (THEMA, Handgriffe), umgebung.js (LAGE).

function trommel(o, t, d, zeile, namen, v, w, z) {
  for (var k = 0, n = zeile.length, l = typeof namen === "string" ? [namen] : namen; k < n; k++) { var c = zeile.charAt(k), a = c === "X" ? 1 : c === "x" ? 0.62 : c === "-" ? 0.3 : 0; if (a) schlag(o, l[Math.floor(z() * l.length)], t + k * d / n + (k ? z() * 0.008 : 0), v * a * (0.88 + z() * 0.24), w); }
}
function treiben(o, t, d, name, toene, v, w, z) { var n = toene.length; toene.forEach(function (m, k) { if (m) klingen(o, name, t + k * d / n + (k ? z() * 0.006 : 0), m, d / n * 0.8, v * (k % 4 === 0 ? 1 : k % 2 ? 0.66 : 0.8), w); }); }
function hoeher(l, h) { return l.map(function (m) { return m ? m + h : 0; }); }
function thema(o, t, d, i, name, grund, v) { THEMA[i % 8].forEach(function (n) { klingen(o, name, t + n[0] * d / 4, grund + n[1], n[2] * d / 4 * 0.94, v, { an: 0.07, aus: 0.3 }); }); }
function wirbelauf(o, t, d, namen, v, w, z) { trommel(o, t + d * 0.5, d * 0.5, "-x-xxXXX", namen, v, w, z); }                // Aufschwung in den naechsten Takt

var KAMPF_PEGEL = [0, 1.6, 1.3, 1.2, 1.4], KAMPF = [null,
  { bpm: 100, takt: function (o, t, i, d, z, st) {                                 // Archiv: Rahmentrommel und tiefe Gitarrensaiten
    var h = [0, 0, 0, 0, 5, 5, 3, 0][i % 8];
    trommel(o, t, d, i % 2 ? "X.....x.x.....x." : "X.....x.x.......", ["rahmen1", "rahmen2"], 0.62, { tief: 1, nass: 0.4 }, z); trommel(o, t, d, "....x.......x..x", "rahmen4", 0.42, { nass: 0.4, pan: 0.25 }, z); trommel(o, t, d, "..-...-.-.-...-.", ["rahmen5", "hand4"], 0.3, { nass: 0.3, pan: -0.3 }, z);
    treiben(o, t, d, "git", hoeher(i % 4 === 3 ? [45, 45, 50, 48, 47, 45, 44, 40] : [45, 45, 48, 45, 47, 45, 44, 45], h), 0.52, { aus: 0.09, hell: 2100, nass: 0.25, pan: -0.2 }, z); treiben(o, t + 0.012, d, "git", hoeher(i % 4 === 3 ? [57, 0, 62, 60, 59, 0, 56, 52] : [57, 0, 60, 0, 59, 0, 56, 57], h), 0.2, { aus: 0.09, hell: 2600, nass: 0.25, pan: 0.3 }, z);
    if (st > 1) { trommel(o, t, d, "x-xx-x-xx-x-xx-x", ["darb1", "darb3", "darb4"], 0.26, { nass: 0.3, pan: 0.35 }, z); treiben(o, t, d, "spi", hoeher([45, 45, 45, 45, 45, 45, i % 2 ? 46 : 45, 45], h), 0.42, { nass: 0.3 }, z); if (i > 3) thema(o, t, d, i, "cel", 57, 0.3); }
    if (st > 2) { trommel(o, t, d, "X.......X.....x.", ["gross1", "gross2"], 0.55, { tief: 3 }, z); zittern(o, t, 76 + i % 2, d, 0.12, { an: 0.2 }); if (i % 2) schrumm(o, t + d * 0.75, [40, 47, 56, 62, 65], 0.5, 0.4, 0.012); }
    if (i % 4 === 3) wirbelauf(o, t, d, ["stock1", "stock2"], 0.4, { tief: 1 }, z);
  } },
  { bpm: 104, takt: function (o, t, i, d, z, st) {                                 // Beinhaus: sieben Achtel, Haende und Knochen
    var h = [0, 0, 0, 0, 3, 3, 1, 0][i % 8];
    trommel(o, t, d, "X.....x...x...", ["hand1", "hand2"], 0.7, { tief: 5, nass: 0.4 }, z); trommel(o, t, d, "...x....x...x.", ["hand2", "hand3"], 0.42, { tief: 2, pan: 0.25, nass: 0.4 }, z); trommel(o, t, d, "-.-x-.-.x-.-x-", ["darb2", "darb4", "darb5"], 0.24, { pan: -0.3, nass: 0.3 }, z);
    trommel(o, t, d, "x.xx.x.xx.x.xx", ["knochen1", "knochen2", "klotz2"], 0.17, { pan: 0.4, nass: 0.6 }, z); treiben(o, t, d, "piz", hoeher(i % 4 === 3 ? [41, 41, 44, 42, 41, 40, 36] : [41, 41, 42, 41, 44, 42, 40], h), 0.5, { nass: 0.3 }, z);
    if (st > 1) { treiben(o, t, d, "spi", hoeher([53, 53, 54, 53, 53, 54, 52], h), 0.38, { nass: 0.3 }, z); klingen(o, "psa", t, i % 2 ? 78 : 77, 0.16, 0.2, { an: 0.02, aus: 0.4 }); klingen(o, "psa", t + d * 6 / 14, i % 2 ? 72 : 71, 0.12, 0.16, { an: 0.02, aus: 0.4 }); trommel(o, t, d, "X.........x...", "rahmen1", 0.4, { tief: 3 }, z); }
    if (st > 2) { trommel(o, t, d, "X.....X...X...", ["gross1", "gross2"], 0.55, { tief: 7 }, z); zittern(o, t, 77 + i % 2, d, 0.12, { an: 0.2 }); }
    if (i % 4 === 3) trommel(o, t + d * 0.57, d * 0.43, "-xxXXX", ["hand1", "hand2"], 0.4, { tief: 1 }, z);
  } },
  { bpm: 92, takt: function (o, t, i, d, z, st) {                                  // Sakristei: Pauken, und die Orgel faehrt dazwischen
    var h = [0, 0, 0, 0, -2, -2, 1, 0][i % 8];
    trommel(o, t, d, "X.....x.X...x...", "pauke1", 0.62, { tief: 3.7, nass: 0.5 }, z); trommel(o, t, d, "...x.......x..xx", "pauke2", 0.36, { tief: -0.7, nass: 0.5 }, z); trommel(o, t, d, "x.-.x.-.x.-.x.--", ["stock3", "rand1"], 0.24, { pan: 0.3, nass: 0.5 }, z);
    treiben(o, t, d, "spi", hoeher(i % 4 === 3 ? [50, 50, 53, 51, 50, 49, 46, 45] : [50, 50, 51, 50, 53, 51, 50, 49], h), 0.52, { nass: 0.35 }, z);
    if (st > 1) { [[50, 57, 62, 65], [51, 55, 58, 63]][i % 2].forEach(function (m) { [0, 0.625].forEach(function (p) { klingen(o, "orl", t + p * d, m + h, 0.17, 0.2, { an: 0.01, aus: 0.16, nass: 0.9 }); }); }); moench(o, t, 50 + h + i % 2, d * 0.7, 0.2, { an: 0.12, aus: 0.5 }); }
    if (st > 2) { trommel(o, t, d, "X.......X.......", ["gross1", "gross2"], 0.55, { tief: 8 }, z); zittern(o, t, 74 + i % 2, d, 0.13, { an: 0.2 }); if (i % 2 === 0) klingen(o, "glo", t, 62, 2, 0.4, { nass: 0.8 }); }
    if (i % 4 === 3) schlag(o, "wirbel", t + d * 0.4, 0.34, { tief: 3.5, an: d * 0.5, kurz: d * 0.58 });
  } },
  { bpm: 82, takt: function (o, t, i, d, z, st) {                                  // Pfandgewoelbe: langsam und so schwer, dass man es im Bauch hat
    var h = [0, 0, 0, 0, 1, 1, -2, 0][i % 8];
    trommel(o, t, d, i % 2 ? "X..x..X...X.x.x." : "X..x..X...x.....", ["gross1", "gross2"], 0.72, { tief: 1, nass: 0.45 }, z); trommel(o, t, d, "X.......X.......", "gross2", 0.42, { tief: 8, nass: 0.5, hell: 500 }, z); trommel(o, t, d, "x.-x.-x.-x.-xx-x", ["stock1", "stock2", "stock3"], 0.3, { tief: 1, pan: 0.3, nass: 0.35 }, z);
    trommel(o, t, d, "....x.......X...", ["amboss", "eisen1"], 0.15, { tief: 7, nass: 0.9, pan: -0.35 }, z); zittern(o, t, 35 + h, d, 0.2, { an: 0.1 }); treiben(o, t, d, "spi", hoeher([47, 47, 48, 47, 53, 52, 48, 47], h), 0.42, { nass: 0.3 }, z);
    if (st > 1) { moench(o, t, 35 + h, d * 0.8, 0.24, { an: 0.15, aus: 0.6 }); moench(o, t, 41 + h, d * 0.8, 0.18, { an: 0.15, aus: 0.6 }); if (i % 4 === 0) schlag(o, "didge2", t, 0.3, { tief: 2, nass: 0.5 }); }
    if (st > 2) { if (i % 4 === 0) schlag(o, "gong1", t, 0.36, { tief: 3, nass: 0.6 }); zittern(o, t, 71 + i % 2, d, 0.13, { an: 0.2 }); thema(o, t, d, i, "zit", 59, 0.26); trommel(o, t, d, "x-xxx-x-x-xxxxxx", ["darb3", "darb4"], 0.22, { tief: 3, pan: -0.25 }, z); }
    if (i % 4 === 3) wirbelauf(o, t, d, ["gross3", "stock1"], 0.5, { tief: 2 }, z);
  } }];
function kampfAuftakt(o, t, nr, b) {                      // der erste Schlag kommt sofort, dann drei kurze, dann geht es los
  schlag(o, "gross1", t, 0.7, { tief: 2 + nr, nass: 0.7 }); schlag(o, nr === 4 ? "eisen1" : "rahmen1", t, 0.3, { tief: 3, nass: 0.6 }); zittern(o, t, EBENEN_TON[nr] + 24, b * 0.9, 0.16, { an: 0.06, aus: 0.2 });
  [0.5, 0.67, 0.83].forEach(function (p, k) { schlag(o, nr === 2 ? "hand1" : "stock1", t + p * b, 0.2 + k * 0.09, { tief: 2 }); });
}
function kampfSchluss(o, t, nr) { schlag(o, "gross1", t, 0.62, { tief: 2 + nr, nass: 1.1 }); schlag(o, "gong2", t, 0.16, { tief: 2 + nr, nass: 1 }); klingen(o, "kb", t, EBENEN_TON[nr], 1.4, 0.3, { an: 0.04, aus: 2.2 }); }

// ---- Der Waechter ---------------------------------------------------------------------------------------------------------------------
SZENEN.waechter = { bpm: 96, takt: function (o, t, i, d, z) {
  var g = EBENEN_TON[LAGE.nr] || 33; g = g < 32 ? g + 12 : g;
  trommel(o, t, d, "X.......X...x...", ["gross1", "gross2"], 0.62, { tief: 3 + LAGE.nr }, z); trommel(o, t, d, "x-.xx-.xx-.xx-xx", ["hand2", "hand3"], 0.3, { tief: 2, pan: 0.25 }, z); treiben(o, t, d, "spi", [12, 12, 12, 13, 12, 12, 15, i % 2 ? 13 : 12].map(function (h) { return g + h; }), 0.46, {}, z);
  if (i % 2 === 0) { zittern(o, t, g + 24, d * 1.9, 0.17, { an: 0.8 }); zittern(o, t + d, g + 25, d * 0.9, 0.14, { an: 0.6 }); } if (i % 4 === 3) wirbelauf(o, t, d, ["stock1", "stock2"], 0.42, {}, z);
} };

// ---- Die Einzelgaenger ----------------------------------------------------------------------------------------------------------------
var UNHOLD_TAKT = [null,
  function (o, t, i, d, z) {                                                        // Kellermeister: ein schwerer Schritt, und er klopft im Gehen an die Faesser
    var b = d / 4; schlag(o, "gross1", t, 0.62, { tief: 4 }); schlag(o, "gross3", t + b * 0.36, 0.36, { tief: 6 }); schlag(o, "gross2", t + 2 * b, 0.52, { tief: 4 }); if (i % 2) schlag(o, "gross3", t + 3.5 * b, 0.36, { tief: 7 });
    if (i % 2) [2.5, 2.75, 3].forEach(function (p, k) { schlag(o, "klotz1", t + p * b, 0.3 - k * 0.04, { tief: 4 + k, nass: 0.9, pan: 0.3 }); }); zittern(o, t, 33, d, 0.2, { an: 0.3 }); zittern(o, t + d * 0.4, 34, d * 0.6, 0.15, { an: 0.6 });
    if (i % 4 === 2) schlag(o, "fell3", t, 0.26, { tief: 5, nass: 1 }); if (i % 4 === 1) gitarre(o, t + b * 3, 33, 0.9, 0.55, { gleit: -4, gleitT: 0.6, hell: 700, nass: 0.6 }); if (i % 4 === 0) zittern(o, t + b, 79, b * 2.6, 0.1, { an: 1.2 });
  },
  function (o, t, i, d, z) {                                                        // Totengraeber: ein Trauermarsch, dazwischen die Schaufel
    var b = d / 4; trommel(o, t, d, "X.......x.......X...x.x.x.......", "rahmen3", 0.46, { tief: 5, nass: 0.8 }, z); schlag(o, "gross1", t, 0.5, { tief: 7 }); schlag(o, "gross2", t + 2 * b, 0.36, { tief: 7 });
    klingen(o, "piz", t, 41, 1.4, 0.5); klingen(o, "piz", t + 2 * b, i % 2 ? 40 : 36, 1.4, 0.44); THEMA[i % 8].forEach(function (n) { streich(o, t + n[0] * b, 53 + n[1], n[2] * b * 0.95, 0.27, { an: 0.14, aus: 0.4, hell: 2200 }); });
    if (i % 2) { schlag(o, "kratz", t + 3 * b, 0.26, { kurz: 0.5, tief: 3, nass: 0.7, pan: -0.4 }); schlag(o, "stock2", t + 3.6 * b, 0.24, { tief: 9 }); } if (i % 4 === 3) { zittern(o, t, 65, d, 0.15, { an: 0.8 }); zittern(o, t, 66, d, 0.13, { an: 1.4 }); }
  },
  function (o, t, i, d, z) {                                                        // Gloeckner: Er ist blind. Steht man still, bleibt nur ein Ton uebrig
    var b = d / 4, l = LAGE.bewegt; klingen(o, "ped", t, 26, d * 0.98, 0.16, { an: 0.8, hell: 500 }); if (i % 4 === 0) klingen(o, "glo", t, 50, 6, 0.16 + 0.5 * l, { nass: 1.1 }); if (l < 0.15) { if (i % 2) klingen(o, "sum", t, 38, d * 0.8, 0.07, { an: 1.4 }); return; }
    schlag(o, "gross1", t, 0.66 * l, { tief: 10 }); schlag(o, "gross2", t + 2 * b, 0.5 * l, { tief: 10 }); schlag(o, "pauke2", t + 1.5 * b, 0.4 * l, { tief: -0.7 }); schlag(o, "pauke2", t + 3.5 * b, 0.46 * l, { tief: -0.7 });
    treiben(o, t, d, "spi", [50, 50, 50, 51, 50, 50, 53, 51], 0.44 * l, {}, z); zittern(o, t, 74, d, 0.15 * l, { an: 0.4 }); if (i % 2) { zittern(o, t, 75, d, 0.13 * l, { an: 0.8 }); klingen(o, "glo", t + 2 * b, 63, 3, 0.3 * l, { nass: 1 }); }
  },
  function (o, t, i, d, z) {                                                        // Abt Severin: die Orgel, und jedes Mal, wenn er unterschreibt, faellt der Stempel
    var b = d / 4, g = [[35, 47, 54, 59, 62], [36, 48, 55, 60, 64], [35, 47, 54, 59, 62], [34, 46, 53, 58, 61]][i % 4]; klingen(o, "pel", t, g[0], d * 0.7, 0.3); g.slice(1).forEach(function (m) { klingen(o, "orl", t, m, d * 0.62, 0.2); });
    trommel(o, t, d, "X.......x...x...", ["gross1", "gross2"], 0.6, { tief: 1 }, z); schlag(o, "amboss", t + 3 * b, 0.2, { tief: 9, nass: 1 }); schlag(o, "gross2", t + 3 * b, 0.5, { tief: 8 }); if (i % 4 === 0) schlag(o, "gong1", t, 0.3, { tief: 4 });
    moench(o, t + 2 * b, 47 + (i % 2), d * 0.45, 0.22, { an: 0.3 }); moench(o, t + 2 * b, 53, d * 0.45, 0.18, { an: 0.3 }); treiben(o, t, d, "spi", [47, 0, 47, 47, 48, 0, 47, 46], 0.4, {}, z);
  }];
var UNHOLD_BPM = [66, 66, 56, 60, 62];
SZENEN.unhold = { bpm: 66, tempo: function () { return UNHOLD_BPM[LAGE.nr] || 66; }, takt: function (o, t, i, d, z) { (UNHOLD_TAKT[LAGE.nr] || UNHOLD_TAKT[1])(o, t, i, d, z); } };

// ---- Ambros --------------------------------------------------------------------------------------------------------------------------
function kampfBauen(bpm, stufe, wurzel) {
  return { bpm: bpm, takt: function (o, t, i, d, z) {
    var b = d / 4, halb = i % 2, g = wurzel + 12, n = stufe === 3 ? 16 : 8, l = [];
    trommel(o, t, d, stufe === 3 ? "X...X...X...X..." : "X.......X.......", ["gross1", "gross2"], 0.66, { tief: 45 - wurzel - 9 }, z); trommel(o, t, d, "......x.......x.", ["rahmen1", "rahmen2"], 0.5, { tief: 2 }, z); trommel(o, t, d, "x-.x-.x-x-.x-.xx", ["hand2", "hand3"], 0.3, { tief: 1, pan: 0.3 }, z);
    if (stufe > 1) { trommel(o, t, d, "....X.......X...", ["stock1", "stock2"], 0.52, { nass: 0.5 }, z); trommel(o, t, d, "x-x-x-x-x-x-x-xx", ["darb1", "darb4"], 0.24, { pan: -0.3 }, z); }
    if (stufe > 2) { trommel(o, t, d, "x.xxx.xxx.xxx.xx", ["darb2", "darb3", "darb5"], 0.24, { tief: 4, pan: 0.35 }, z); if (i % 4 === 0) schlag(o, "gong1", t, 0.4, { tief: 5, nass: 0.5 }); if (i % 4 === 3) wirbelauf(o, t, d, ["gross3", "stock1"], 0.6, {}, z); }
    for (var k = 0; k < n; k++) l.push(g + (k % 4 === 3 ? halb : 0)); treiben(o, t, d, "spi", l, 0.5, {}, z); moench(o, t, g + halb, d * 0.8, 0.2 + stufe * 0.03, { an: 0.15, aus: 0.5 }); moench(o, t, g + 7 - (stufe > 2 ? 1 : 0), d * 0.8, 0.17, { an: 0.15, aus: 0.5 });
    if (stufe > 1) { zittern(o, t, g + 24 + halb, d, 0.17, { an: 0.2 }); zittern(o, t, g + 30, d, 0.13, { an: 0.3 }); }
    THEMA[i % 8].forEach(function (q, j) { var m = g + 12 + q[1] - (stufe > 1 && (j + i) % 3 === 2 ? 1 : 0); if (stufe === 1) streich(o, t + q[0] * b, m, q[2] * b * 0.95, 0.32, { an: 0.08, aus: 0.3 }); else { klingen(o, "orl", t + q[0] * b, m, q[2] * b * 0.95, 0.34, { aus: 0.2 }); if (stufe > 2) klingen(o, "orl", t + q[0] * b, m - 6, q[2] * b * 0.95, 0.26, { aus: 0.2 }); } });
    if (stufe > 1) klingen(o, "pel", t, g + halb - (g > 44 ? 12 : 0), d * 0.9, 0.26);
  } };
}
SZENEN.boss1 = kampfBauen(108, 1, 33);
SZENEN.boss2 = kampfBauen(120, 2, 33);
SZENEN.boss3 = kampfBauen(132, 3, 31);
