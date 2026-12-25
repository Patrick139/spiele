// musik.js — die Musikstuecke (alle selbst komponiert, nichts aus dem Original).
// SZENEN[name] = { bpm, takt: function (o, t, i, dauer, zufall) } plant EINEN Takt (4 Schlaege)
// ab Zeit t. i = Taktnummer (zaehlt hoch), dauer = Taktlaenge in s, zufall() = 0..1 (reproduzierbar).
// Gespielt wird mit echten Instrumenten (instrumente.js); welche Szene wann laeuft: klang.js (szeneFuer). Kaempfe: kampfmusik.js.
//
// Ein Thema fuer alles (THEMA, acht Takte). Oben im Dorf spielt es die Gitarre, mehrstimmig. Unten liegt jeder Ebene ein tieferer Ton
// zugrunde (A, F, D, H), das Thema kommt nur noch in Stuecken, langsamer und auf anderen Instrumenten:
//   ebene1  Archiv        Gitarre von weit weg, ein Bogen auf dem Kontrabass
//   ebene2  Beinhaus      Klappern wie von Knochen, Handtrommeln, gezupfter Bass, gestrichenes Psalter
//   ebene3  Sakristei     Orgel, summende Moenche, eine Glocke. Die Orgel spielt der, der dort unten wirklich an einer sitzt (umgebung.js orgelStellen)
//   ebene4  Pfandgewoelbe grosse Trommeln, Eisen, tiefe Stimmen, Gong
// LAGE (umgebung.js) sagt, was gerade los ist: LAGE.spannung (0..1) steigt, wenn jemand in der Naehe liegt oder steht, der einen noch nicht
// bemerkt hat. LAGE.stand = wie tief man schon war; danach richtet sich, wie viele im Dorf mitspielen.

var SZENEN = {};

// Pegel je Szene, nach Messung abgeglichen (musikRendern in klang.js): unten leise, im Dorf und im Kampf lauter.
var SZENEN_PEGEL = { titel: 2.3, dorf: 3.4, ebene1: 1.9, ebene2: 1.5, ebene3: 1.8, ebene4: 2, kammer: 1.2, gemach: 1.25, gemach2: 1.4, ende: 3.5, tod: 1.45, waechter: 1.5, unhold: [1.8, 2.4, 2.2, 1.6, 1.75], boss1: 1.35, boss2: 1.3, boss3: 1.25 };
function szenenPegel(name) { var p = SZENEN_PEGEL[name] || 1; return p.length ? p[LAGE.nr] || p[0] : p; }

// ---- Handgriffe -----------------------------------------------------------------------------------------------------------------------
var FERN_GIT = { hell: 1500, nass: 1.1, trocken: 0.3, aus: 1.3 };      // Gitarre aus einem anderen Raum
function gitarre(o, t, m, dauer, v, w) { klingen(o, "git", t, m, dauer, v, w); }
function streich(o, t, m, dauer, v, w) { klingen(o, "cel", t, m, dauer, v, w); }
function tiefstrich(o, t, m, dauer, v, w) { klingen(o, "kb", t, m, dauer, v, w); }
function zittern(o, t, m, dauer, v, w) { klingen(o, m < 40 ? "kbz" : "zit", t, m, dauer, v, w); }
function moench(o, t, m, dauer, v, w) { klingen(o, "cho", t, m, dauer, v, w); }
function wind(o, t, dauer, v, zufall) {
  var f = 300 + zufall() * 500;
  geraeusch(o, t, dauer * 1.1, v, f, f * (0.6 + zufall() * 1.1), 0.9, dauer * 0.4);
}
// Wie auf einer zwoelfsaitigen: Zu den tiefen Saiten klingt die Oktave mit.
function saite(o, t, m, dauer, v, w) {
  w = w || {}; gitarre(o, t, m, dauer, v, w); if (m < 56) gitarre(o, t + 0.009, m + 12.05, dauer * 0.8, v * 0.35, { pan: (w.pan || 0) - 0.3, nass: w.nass, hell: w.hell, trocken: w.trocken });
}
// Melodieton mit Verzierung: 0 schlicht, 1 Vorschlag von unten, 2 kurzer Triller nach oben, 3 hineinrutschen
function zier(o, t, m, dauer, v, art, w) {
  w = w || {}; var x = { pan: w.pan, nass: w.nass, hell: w.hell, trocken: w.trocken, beben: dauer > 0.9 ? 1 : 0 };
  if (art === 1) { gitarre(o, t - 0.075, m - (m % 12 === 9 || m % 12 === 4 ? 1 : 2), 0.09, v * 0.55, x); saite(o, t, m, dauer, v, x); }
  else if (art === 2) { gitarre(o, t, m, 0.09, v * 0.8, x); gitarre(o, t + 0.085, m + (m % 12 === 4 || m % 12 === 11 ? 1 : 2), 0.08, v * 0.6, x); saite(o, t + 0.165, m, dauer - 0.16, v * 0.85, x); }
  else if (art === 3) { x.gleit = -2; saite(o, t, m, dauer, v, x); }
  else saite(o, t, m, dauer, v, x);
}
function schrumm(o, t, griff, dauer, v, abstand, w) { griff.forEach(function (m, k) { saite(o, t + k * abstand, m, dauer - k * abstand, v * (0.75 + 0.25 * k / griff.length), w); }); }      // durch alle Saiten streichen

// ---- Das Thema ------------------------------------------------------------------------------------------------------------------------
// je Takt: [Schlag, Halbtoene ueber dem Grundton, Dauer in Schlaegen, zweite Stimme darunter]
var THEMA = [
  [[0, 7, 2, 3], [2, 3, 1, 0], [3, 2, 1, -1]], [[0, 0, 3, -4], [3, 3, 1, 0]], [[0, 5, 2, 0], [2, 3, 1, 0], [3, 0, 1, -4]], [[0, -1, 2, -7], [2, 2, 2, -1]],
  [[0, 7, 2, 3], [2, 10, 1, 7], [3, 8, 1, 5]], [[0, 7, 2, 3], [2, 3, 2, 0]], [[0, 5, 1, 1], [1, 3, 1, 0], [2, 0, 2, -4]], [[0, -1, 4, -7]]
];
var THEMA_B = [                                                         // die Antwort darauf, ueber einem Bass, der Schritt fuer Schritt sinkt
  [[0, 3, 1.5, 0], [1.5, 5, 0.5, 2], [2, 7, 2, 3]], [[0, 5, 1, 2], [1, 3, 1, 0], [2, 2, 2, -2]], [[0, 3, 1.5, 0], [1.5, 2, 0.5, -2], [2, 0, 2, -3]], [[0, 0, 1, -4], [1, -2, 1, -5], [2, -5, 2, -9]],
  [[0, -4, 1, -7], [1, 0, 1, -4], [2, 5, 2, 0]], [[0, 3, 2, 0], [2, 2, 1, -2], [3, 0, 1, -5]], [[0, 0, 1, -3], [1, 3, 1, 0], [2, -3, 2, -6]], [[0, -1, 3, -5]]
];
var GRIFFE = [[45, 52, 59, 60, 64], [41, 48, 57, 59, 64], [38, 50, 57, 60, 65], [40, 47, 56, 62, 65], [43, 52, 55, 60, 64], [42, 52, 57, 60, 64], [46, 53, 57, 62, 65], [40, 47, 52, 56, 62]];
var GRIFFE_B = [[45, 52, 57, 60, 64], [43, 52, 57, 60, 64], [42, 52, 57, 60, 64], [41, 52, 57, 60, 64], [38, 50, 57, 60, 65], [40, 52, 57, 60, 64], [39, 51, 57, 60, 66], [40, 50, 56, 59, 64]];
var ZUPFMUSTER = [[0, 2, 3, 4, 3, 2, 1, 2, 3, 4, 3, 2], [0, 1, 2, 3, 2, 1, 0, 2, 3, 4, 3, 2], [0, 2, 1, 3, 2, 4, 1, 2, 3, 4, 2, 3]];
function zupfen(o, t, d, griff, muster, v, z, w) {                    // zwoelf Achtel in Dreiern
  for (var k = 0; k < 12; k++) { var m = griff[muster[k]], b = k === 0 ? 1 : k === 6 ? 0.7 : 0.4 + z() * 0.16; if (k && z() < 0.06) continue; saite(o, t + k * d / 12 + z() * 0.012, m, d * (k === 0 ? 0.95 : 0.42), v * b, w); }
}
function melodie(o, t, d, takt, grund, v, z, w) {                       // w: { zwei: zweite Stimme (Anteil), zier: Wahrscheinlichkeit, pan }
  var b = d / 4; takt.forEach(function (n) {
    var u = t + n[0] * b + z() * 0.01, l = n[2] * b * 1.12, art = z() < w.zier ? 1 + Math.floor(z() * 3) : 0; if (n[0] === 0 && art === 1 && z() < 0.5) art = 3;
    zier(o, u, grund + n[1], l, v * (n[0] === 0 ? 1 : 0.86), n[2] < 1 ? 0 : art, { pan: 0.22 }); if (w.zwei) saite(o, u + 0.014, grund + n[3], l * 0.95, v * w.zwei, { pan: -0.15 });
  });
}

// ---- Titel / Heldenwahl / Prolog -------------------------------------------------------
var TITEL_AKKORD = [[45, 3], [41, 4], [38, 3], [40, 4], [48, 4], [45, 3], [46, 4], [40, 4]];
SZENEN.titel = { bpm: 54, tempo: function (i) { return i % 8 === 7 ? 47 : i % 4 === 3 ? 51 : 54; }, takt: function (o, t, i, d, z) {
  var a = TITEL_AKKORD[i % 8], r = a[0], b = d / 4, runde = Math.floor(i / 8) % 3, griff = GRIFFE[i % 8];
  melodie(o, t, d, THEMA[i % 8], 69, 0.62, z, { zier: runde ? 0.3 : 0.12, zwei: runde === 2 ? 0.4 : 0 });
  saite(o, t, r, d, 0.5, { pan: -0.2 }); saite(o, t + b * 1.5, griff[2], b * 2, 0.24, { pan: -0.2 }); saite(o, t + b * 2.5, griff[3], b * 1.6, 0.2, { pan: -0.2 });
  if (runde) { streich(o, t, r + (r < 43 ? 12 : 0), d * 0.98, 0.12, { an: 1.1 }); if (runde === 2) streich(o, t + b * 0.5, griff[2], d * 0.85, 0.09, { an: 1.4 }); }
  if (i % 8 === 7) tiefstrich(o, t, 28, d * 0.8, 0.16); if (i % 4 === 3) wind(o, t, d, 0.02, z);
} };

// ---- Dorf ------------------------------------------------------------------------------
// Bloecke: [Art, Takte, Fassung]. A = Thema, B = Antwort, C = Akkorde mit Luft dazwischen, R = fast nichts, E = Anfang.
var DORF_FORM = [["E", 2, 0], ["A", 8, 0], ["A", 8, 1], ["B", 8, 0], ["C", 4, 0], ["A", 8, 2], ["B", 8, 1], ["A", 8, 3], ["C", 4, 1], ["R", 4, 0]];
function dorfBlock(i) { var n = 0, s = 0; DORF_FORM.forEach(function (b) { s += b[1]; }); i %= s; for (n = 0; i >= DORF_FORM[n][1]; n++) i -= DORF_FORM[n][1]; return { art: DORF_FORM[n][0], f: DORF_FORM[n][2], k: i }; }
var DORF_CELLO = [52, 50, 48, 48, 53, 52, 51, 52], DORF_LUFT = [[45, 52, 59, 60, 64], [41, 48, 57, 59, 64], [46, 53, 57, 62, 64], [40, 47, 56, 62, 65]];
// Wer Gitarre spielt, haelt am Ende eines Bogens ein wenig an und spielt danach nicht wie eine Uhr weiter.
function dorfTempo(i) { var q = dorfBlock(i); return q.art === "A" || q.art === "B" ? (q.k === 7 ? 52 : q.k === 3 ? 58 : q.k % 2 ? 61 : 60) : q.art === "C" ? 54 : 50; }
SZENEN.dorf = { bpm: 60, tempo: dorfTempo, takt: function (o, t, i, d, z) {
  var q = dorfBlock(i), b = d / 4, k = q.k, stand = LAGE.stand, w = { pan: -0.28 };
  if (q.art === "E") { schrumm(o, t, k ? [45, 52, 59, 60, 64] : [45, 52, 59], d, 0.42, 0.16, w); }
  else if (q.art === "A") {
    zupfen(o, t, d, GRIFFE[k], ZUPFMUSTER[q.f % 3], 0.27, z, w); melodie(o, t, d, THEMA[k], 69, 0.52, z, { zier: 0.12 + q.f * 0.12, zwei: q.f >= 2 || (q.f === 1 && (stand > 0 || k > 3)) ? 0.38 : 0 });
    if (q.f === 3 || stand > 1) streich(o, t, GRIFFE[k][0] + (GRIFFE[k][0] < 43 ? 12 : 0), d * 0.96, 0.1, { an: 0.9 });
    if (q.f === 3 || stand > 2) { schlag(o, "rahmen1", t, 0.2, { tief: 2 }); schlag(o, "rahmen3", t + b * 1.67, 0.1); schlag(o, "rahmen4", t + b * 2, 0.13); schlag(o, "rahmen3", t + b * 3.33, 0.09); }
  } else if (q.art === "B") {
    zupfen(o, t, d, GRIFFE_B[k], ZUPFMUSTER[(q.f + 1) % 3], 0.27, z, w); melodie(o, t, d, THEMA_B[k], 69, 0.5, z, { zier: 0.2, zwei: q.f ? 0.36 : 0 });
    if (q.f || stand > 1) { streich(o, t, DORF_CELLO[k], d * 0.98, 0.15, { an: 0.8 }); if (stand > 1) tiefstrich(o, t, GRIFFE_B[k][0] - 12, d * 0.9, 0.09); }
  } else if (q.art === "C") {
    schrumm(o, t, DORF_LUFT[k], d * 1.3, k === 3 ? 0.34 : 0.42, k === 3 ? 0.21 : 0.034, w);
    if (k === 0) { gitarre(o, t + b * 2.5, 76, 1.6, 0.16, { pan: 0.3 }); gitarre(o, t + b * 3, 83, 2, 0.12, { pan: 0.3 }); } if (k === 1) { zier(o, t + b * 2, 71, b * 0.6, 0.3, 0, { pan: 0.25 }); zier(o, t + b * 2.67, 72, b * 0.6, 0.28, 0, { pan: 0.25 }); zier(o, t + b * 3.33, 69, b, 0.3, 3, { pan: 0.25 }); }
    if (k === 2 && q.f) streich(o, t, 46, d, 0.11, { an: 1.4 });
  } else {                                                                 // Stille: ein tiefer Ton, eine kleine Glocke. Wer schon tief unten war, hoert noch etwas.
    if (k % 2 === 0) saite(o, t, k ? 40 : 45, d * 1.8, 0.34, w); if (k === 1) glocke(o, t + b, 93, 6, 0.035); if (k === 3) glocke(o, t + b * 2, 88, 6, 0.028);
    if (stand > 0 && k === 2) { schlag(o, "gross2", t + b, 0.1 + 0.05 * stand, { tief: 5, nass: 1.2, trocken: 0.2, hell: 260 }); tiefstrich(o, t + b, 34, d, 0.03 * stand); }
  }
} };

// ---- Dungeon-Ebenen -------------------------------------------------------------------
// Alle vier: viel Luft, und immer wieder eine lange Strecke, in der fast nichts spielt. Dann hoert man, was sonst noch da ist. Die Streicher, die zu zittern anfangen, wenn jemand in der Naehe ist, stehen in umgebung.js.
function bruchstueck(o, t, d, k, grund, v, z, name, w) {                  // ein Takt aus dem Thema, halb so schnell; am Schluss manchmal ein falscher Ton
  var b = d / 4, l = THEMA[k % 8]; l.forEach(function (n, j) { var m = grund + n[1] - (j === l.length - 1 && z() < 0.35 ? 1 : 0); klingen(o, name, t + n[0] * b * 1.5 + z() * 0.03, m, n[2] * b * 1.7, v * (j ? 0.85 : 1), w); });
}
SZENEN.ebene1 = { bpm: 44, takt: function (o, t, i, d, z) {
  var b = d / 4; if (i % 18 > 11) { if (i % 18 === 12) tiefstrich(o, t, 33, d * 2.4, 0.22, { an: 2.6, aus: 4 }); if (i % 18 === 15) gitarre(o, t + b, z() < 0.5 ? 57 : 56, 3, 0.34, FERN_GIT); return; }
  if (i % 4 === 0) tiefstrich(o, t, 33, d * 1.7, 0.3, { an: 2.2, aus: 2.6 }); if (i % 4 === 2) tiefstrich(o, t + b, i % 8 === 2 ? 34 : 28, d * 1.2, 0.2, { an: 2, aus: 2.4 });
  if (i % 3 === 1) bruchstueck(o, t, d, Math.floor(i / 3), 57, 0.46, z, "git", FERN_GIT);
  if (i % 6 === 5) [45, 52, 59, 60, 64].forEach(function (m, k) { gitarre(o, t + k * 0.36, m, d - k * 0.3, 0.3, FERN_GIT); });
  if (i % 5 === 3) { schlag(o, "rahmen3", t + b, 0.16, { tief: 4, nass: 0.9 }); schlag(o, "rahmen3", t + b + 0.34, 0.1, { tief: 5, nass: 0.9 }); }
  if (LAGE.spannung > 0.4) [0, 1.5, 2.25, 2.5, 3.5].forEach(function (p, k) { schlag(o, k % 2 ? "hand4" : "rahmen3", t + p * b, (0.08 + z() * 0.05) * LAGE.spannung, { tief: 3, nass: 0.7, pan: k % 2 ? 0.4 : -0.3 }); });
  if (z() < 0.12) schlag(o, "fell3", t + z() * d * 0.5, 0.14, { nass: 1.4, trocken: 0.15, pan: z() - 0.5, tief: -4 });
} };
SZENEN.ebene2 = { bpm: 50, takt: function (o, t, i, d, z) {                    // sieben Achtel: Man kommt mit dem Zaehlen nie ganz mit
  var s = d / 14, k, m; if (i % 20 > 13) { if (i % 20 === 14) tiefstrich(o, t, 29, d * 2.6, 0.24, { an: 2.4, aus: 4 }); if (i % 20 === 17) for (k = 0; k < 3; k++) schlag(o, "knochen1", t + k * 0.31, 0.12 - k * 0.03, { nass: 1.4, trocken: 0.2, pan: -0.5, tief: 3 }); return; }
  if (i % 4 === 0) tiefstrich(o, t, 29, d * 2.2, 0.28, { an: 2, aus: 2.6 }); if (i % 4 === 2) tiefstrich(o, t, 30, d * 1.1, 0.16, { an: 1.8, aus: 2 });
  if (i % 6 < 4) for (k = 0; k < 14; k++) if ([0, 3, 6, 8, 11].indexOf(k) >= 0 ? z() < 0.75 : z() < 0.08) schlag(o, z() < 0.4 ? "knochen1" : z() < 0.6 ? "knochen2" : "klotz2", t + k * s + z() * 0.02, 0.05 + z() * 0.07, { nass: 1, trocken: 0.35, pan: (i % 2 ? 1 : -1) * (0.2 + z() * 0.5), tief: Math.floor(z() * 5) - 2 });
  m = THEMA[Math.floor(i / 2) % 8]; klingen(o, "piz", t, 29 + 12 + m[i % 2 ? m.length - 1 : 0][1] - (m[0][1] > 5 ? 12 : 0), 1.8, 0.4, { nass: 0.7 });
  if (i % 2) [0, 5, 9].forEach(function (p, j) { schlag(o, ["hand2", "darb2", "hand3"][j], t + p * s, 0.13 - j * 0.02, { tief: 5, nass: 1, trocken: 0.4, pan: 0.3 }); });
  if (i % 3 === 2) klingen(o, "psa", t + d * 0.2, i % 6 === 5 ? 78 : 77, d * 0.9, 0.09, { an: 1.6, pan: -0.4 });
  if (LAGE.spannung > 0.4) for (k = 0; k < 14; k += 2) schlag(o, k % 4 ? "hand4" : "hand3", t + k * s, (0.07 + (k % 6 === 0 ? 0.06 : 0)) * LAGE.spannung, { tief: 5, nass: 0.6 });
  if (z() < 0.2) schlag(o, z() < 0.5 ? "fell2" : "fell3", t + z() * d * 0.4, 0.16, { nass: 1.5, trocken: 0.15, pan: z() * 1.4 - 0.7, tief: -6 });
} };
var ORGEL_SATZ = [[38, 50, 57, 62], [34, 50, 53, 58], [31, 50, 55, 58], [33, 49, 55, 58], [36, 48, 57, 60], [35, 50, 53, 57], [39, 51, 55, 58], [33, 49, 52, 58]];      // das Thema in d, als Choral
SZENEN.ebene3 = { bpm: 40, takt: function (o, t, i, d, z) {
  var b = d / 4, k = LAGE.orgel === 2 ? i % 8 : LAGE.orgel === 0 ? 8 + i % 9 : i % 17, g = ORGEL_SATZ[k % 8], zweite = Math.floor(i / 17) % 2, a = typeof orgelAusgang === "function" ? orgelAusgang(o) : o; if (k > 12) { if (k === 13) tiefstrich(o, t, 26, d * 2, 0.2, { an: 2.4, aus: 3 }); if (k === 15) klingen(o, "glo", t, 50, 7, 0.3, { nass: 1.4, trocken: 0.2 }); return; }
  if (k < 8) {                                                                    // jemand spielt Orgel. Er kann es, aber er hoert dabei immer wieder auf
    if (!(zweite && (k === 3 || k === 6))) {
      klingen(a, "ped", t, g[0], d * 0.94, 0.26, { hell: 900 }); g.slice(1).forEach(function (m) { klingen(a, "org", t + 0.03, m, d * 0.92, 0.13, { hell: 1500, nass: 1.1, trocken: 0.45 }); });
      THEMA[k].forEach(function (n) { klingen(a, "org", t + n[0] * b, 62 + n[1] - (zweite && k === 7 ? 1 : 0), n[2] * b * 0.96, 0.19, { hell: 2400, nass: 1.1, trocken: 0.5 }); });
    } else klingen(a, "org", t, 63, d * 0.3, 0.1, { hell: 1200 });
  } else if (k < 12) {                                                            // dazwischen die Moenche, in Quinten wie vor tausend Jahren
    var m = [38, 38, 41, 37][k - 8]; klingen(o, k > 9 ? "cho" : "sum", t, m, d * 0.95, 0.2); klingen(o, k > 9 ? "cho" : "sum", t + 0.1, m + 7, d * 0.92, 0.16); if (zweite && k > 9) klingen(o, "cho", t + b, m + 13, d * 0.6, 0.1);
  }
  if (i % 6 === 0) klingen(o, "glo", t + b * 0.5, 50, 7, 0.34, { nass: 1.3, trocken: 0.3 }); if (k >= 8 && i % 2 === 0) tiefstrich(o, t, 26, d * 1.3, 0.22, { an: 2.4 });
  if (LAGE.spannung > 0.5 && i % 2 === 0) schlag(o, "wirbel", t, 0.16 * LAGE.spannung, { tief: 4, an: 1.8, nass: 0.8, hell: 700 });
} };
var PROZESSION = [[0, 2.5, 3], [0], [0, 1.5, 3, 3.5], [0, 3.75]];
SZENEN.ebene4 = { bpm: 36, takt: function (o, t, i, d, z) {
  var b = d / 4; if (i % 16 > 11) { schlag(o, "gross2", t, 0.3 - (i % 4) * 0.05, { tief: 8, nass: 1.4, trocken: 0.25, hell: 300 }); if (i % 16 === 13) zittern(o, t, 35, d * 1.4, 0.07, { an: 2.6, aus: 2, hell: 700 }); return; }      // der Zug ist weiter weg
  PROZESSION[i % 4].forEach(function (p, k) { schlag(o, k ? "gross3" : "gross1", t + p * b, k ? 0.2 : 0.42, { tief: k % 2 ? 6 : 1, nass: 0.9 }); if (!k) schlag(o, "gross2", t + 0.02, 0.24, { tief: 9, nass: 1.1, hell: 400 }); });      // grosse Trommeln, wie ein Zug, der naeher kommt
  if (i % 3 !== 1) { moench(o, t + d * 0.1, 35, d * 0.85, 0.2, { an: 1.8 }); moench(o, t + d * 0.18, i % 6 === 5 ? 42 : 41, d * 0.75, 0.15, { an: 1.8 }); }                                             // h und f: der Tritonus
  if (i % 6 === 1) schlag(o, "didge1", t, 0.2, { tief: 2, nass: 0.8, trocken: 0.6, an: 1.5 }); if (i % 2 === 0) zittern(o, t, 35, d * 1.6, 0.09, { an: 2.4, aus: 2, hell: 900 });
  if (z() < 0.6) { var u = t + z() * d * 0.7, n = 1 + Math.floor(z() * 3), l = z() - 0.5; for (var k = 0; k < n; k++) schlag(o, z() < 0.5 ? "eisen2" : "amboss", u + k * (0.2 + z() * 0.2), 0.05 + z() * 0.05, { nass: 1.4, trocken: 0.2, pan: l, tief: 5 + Math.floor(z() * 6) }); }      // irgendwo schlaegt Eisen auf Eisen
  if (i % 8 === 6) schlag(o, i % 16 === 6 ? "gongkratz" : "gong2", t + b, 0.3, { tief: 3, nass: 1 }); if (i % 4 === 2) bruchstueck(o, t, d, Math.floor(i / 4), 47, 0.15, z, "zit", { an: 0.5, aus: 0.8, hell: 1500, nass: 0.9 });
  if (z() < 0.16) schlag(o, "fell1", t + d * 0.3, 0.16, { nass: 1.4, trocken: 0.15, tief: -2, pan: z() - 0.5 });
} };

// ---- Kammer (Gespraech vor dem Kampf), Ende, Tod -----------------------------------------
SZENEN.kammer = { bpm: 34, takt: function (o, t, i, d, z) {
  klingen(o, "ped", t, 26, d * 0.98, 0.26, { an: 1.4 }); tiefstrich(o, t, i % 4 === 3 ? 27 : 26, d * 1.1, 0.22, { an: 1.8 });
  [38, 45, 50, 53].forEach(function (m, k) { klingen(o, k < 2 ? "sum" : "cho", t + k * 0.2, m - (i % 4 === 3 && k === 3 ? 1 : 0), d * 0.85, 0.12, { an: 1.8 }); });
  if (z() < 0.5) glocke(o, t + z() * d * 0.7, 81 + (z() < 0.5 ? 0 : 6), 6, 0.04);
  kick(o, t + 0.1, 46, 0.1, 0.5); kick(o, t + 0.45, 44, 0.07, 0.4);
} };
// ---- Das Gemach des Ambros (Ebene 1): ruhig, geheimnisvoll, ein falsch gewordenes Wiegenlied -------
// Spieluhr (Glocken) ueber dunklem Orgelton in d-Moll (dorisch). Ein Ton der Melodie ist jedes zweite Mal
// einen Halbton daneben: man hoert es nicht gleich, aber es stoert. Kein Puls, kein Bass-Schlag.
var GEMACH_WIEGE = [74, 77, 76, 74, 72, 74, 69, 0,  74, 77, 79, 77, 76, 74, 72, 0];     // 0 = Pause
SZENEN.gemach = { bpm: 30, takt: function (o, t, i, d, z) {
  var b = d / 4, n;
  klingen(o, "ped", t, 38, d * 0.98, 0.16, { an: 1.2, hell: 500 }); klingen(o, "org", t, 45, d * 0.98, 0.1, { an: 1.4, hell: 700 });      // d + a, tief und weich
  if (i % 4 >= 2) klingen(o, "org", t, 53, d * 0.95, 0.07, { an: 1.6, hell: 700 });                                        // f: Moll-Farbe
  tiefstrich(o, t, 26, d * 1.1, 0.12, { an: 2 });
  for (var k = 0; k < 4; k++) {
    n = GEMACH_WIEGE[(i * 4 + k) % 16];
    if (!n) continue;
    if (n === 72 && i % 2 === 1) n = 73;                                                    // der falsche Ton
    glocke(o, t + k * b, n, b * 2.4, 0.075);
    if (k === 0) glocke(o, t + k * b + 0.01, n + 12, b * 1.2, 0.02);
  }
  if (i % 4 === 3) klingen(o, "sum", t, 50, d, 0.11, { an: 2 });                             // jemand summt mit
  wind(o, t, d, 0.022, z);
} };

// Geheimraum: dasselbe Wiegenlied, aber tiefer, langsamer und ohne die Spieluhr-Heiterkeit. Ein Tritonus
// haelt unter allem, der Herzschlag ist kaum zu hoeren. Ruhig, aber nichts daran beruhigt.
SZENEN.gemach2 = { bpm: 24, takt: function (o, t, i, d, z) {
  var b = d / 4, n;
  tiefstrich(o, t, 33, d * 1.1, 0.2, { an: 2.4 }); klingen(o, "cel", t, 39, d, 0.07, { an: 2.6, hell: 700 });      // a + es: Tritonus
  if (z() < 0.3) schlag(o, "fell2", t + d * 0.3, 0.12, { nass: 1.5, trocken: 0.1, tief: 4 });
  for (var k = 0; k < 4; k++) {
    n = GEMACH_WIEGE[(i * 4 + k) % 16];
    if (!n || (k % 2 === 1 && z() < 0.5)) continue;
    glocke(o, t + k * b + z() * 0.15, n - 12 + (z() < 0.12 ? 1 : 0), b * 2.8, 0.05);       // eine Oktave tiefer, selten ein Ton daneben
  }
  if (i % 2 === 0) klingen(o, "sum", t, 39, d * 1.2, 0.1, { an: 2.6 });
  kick(o, t + 0.05, 42, 0.07, 0.6); kick(o, t + 0.55, 40, 0.05, 0.5);                       // Herzschlag, fast unhoerbar
  wind(o, t, d, 0.02, z);
} };

var ENDE_AKKORD = [[45, 3], [41, 4], [48, 4], [43, 4]];              // a, F, C, G: trostvoll, nicht froh
var ENDE_GRIFF = [[45, 52, 57, 60, 64], [41, 48, 57, 60, 65], [48, 55, 60, 64, 67], [43, 50, 59, 62, 67]], ENDE_LIED = [[[0, 7, 3], [3, 5, 1]], [[0, 3, 2], [2, 0, 2]], [[0, 3, 1], [1, 5, 1], [2, 7, 2]], [[0, 5, 2], [2, 2, 2]]];
SZENEN.ende = { bpm: 54, tempo: function (i) { return i % 4 === 3 ? 50 : 54; }, takt: function (o, t, i, d, z) {
  var a = ENDE_AKKORD[i % 4], b = d / 4;
  zupfen(o, t, d, ENDE_GRIFF[i % 4], ZUPFMUSTER[1], 0.25, z, { pan: -0.25 }); streich(o, t, a[0] + (a[0] < 43 ? 12 : 0), d * 0.98, 0.12, { an: 1 });
  if (i % 8 > 3) ENDE_LIED[i % 4].forEach(function (n) { zier(o, t + n[0] * b, 69 + n[1], n[2] * b * 1.1, 0.42, z() < 0.2 ? 1 : 0, { pan: 0.2 }); });
  if (i % 16 > 11) klingen(o, "cho", t, a[0] + (a[0] < 45 ? 12 : 0), d * 0.9, 0.1, { an: 1.4 }); if (i % 8 === 7) glocke(o, t + b, 84, 6, 0.04);
} };
SZENEN.tod = { bpm: 36, takt: function (o, t, i, d, z) {
  tiefstrich(o, t, i % 2 ? 29 : 28, d * 1.15, 0.26, { an: 1.4, aus: 2 });
  if (i % 2 === 0) glocke(o, t + d * 0.1, 69 + (z() < 0.5 ? 0 : 6), 8, 0.05); if (i % 2) schlag(o, "fell3", t + d * 0.3, 0.14, { nass: 1.4, trocken: 0.2, tief: 4 });
  wind(o, t, d, 0.02, z);
} };

// ---- Eine Treppe hinunter oder hinauf (klang.js ruft das beim Wechsel der Ebene) ------------------------------------------------------
var EBENEN_TON = [45, 33, 29, 26, 35, 26];                                  // Dorf, Ebene 1 bis 4, Kammer
function treppenklang(o, t, nach, hinunter) {
  var g = EBENEN_TON[nach] || 26, k;
  if (hinunter) {
    if (nach < 3) [12, 10, 8, 7, 3, 2, 0].forEach(function (h, j) { gitarre(o, t + j * 0.17 + j * j * 0.008, g + 12 + h, 1.6, 0.26 - j * 0.012, { nass: 0.9, trocken: 0.5, hell: 3200 - j * 280 }); });
    else for (k = 0; k < 5; k++) klingen(o, "zit", t + k * 0.3, g + 24 - [0, 1, 4, 6, 7][k], 0.34, 0.11, { an: 0.08, aus: 0.3, hell: 1800 });
    schlag(o, "gross1", t + 1.5, 0.22, { tief: 3 + nach, nass: 0.6 }); schlag(o, "gong2", t + 1.5, 0.03 + 0.012 * nach, { tief: 2 + nach, nass: 0.6 }); tiefstrich(o, t + 1.3, g, 1.8, 0.1, { an: 0.8, aus: 1.6 });
  } else [0, 3, 7, 12].forEach(function (h, j) { gitarre(o, t + j * 0.22, g + 12 + h, 1.8, 0.24, { nass: 0.9, trocken: 0.5 }); });
}
