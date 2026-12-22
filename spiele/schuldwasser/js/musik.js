// musik.js — die Musik von „Schuldwasser“: eigene Stücke in Schichten, der Taktgeber und die Wahl des Stücks nach Ort, Uhrzeit und Lage.
// Setzt ton.js (TON: Mischpult und Instrumente) voraus. Alles ist selbst erfunden, es gibt ein einziges Leitmotiv (das Fährmotiv),
// das im Spiel immer vor dem letzten Ton abbricht. Schnittstelle: MUS.takt(W, dt) (ruft TON.takt), MUS.stueck(name|null) legt ein Stück
// fest (z. B. "titel"), MUS.faehre(ganz, sekundenBisMitte), MUS.nacht(0..1|null), MUS.uli(an, wo), MUS.ausgang(hell), MUS.zeige().
"use strict";
var MUS = (function () {
  const M = { protokoll: null, fehler: [], lage: { kampf: 0, n: 0, nah: 99, aus: 99, nacht: 0, uhr: 12, phase: 1, innen: false, karte: "aussen", dunkel: false, leute: 0, uliSchank: false } };
  const L = M.lage, ST = M.STUECKE = {}, klemme = (v, a, b) => v < a ? a : (v > b ? b : v);
  let haupt = null, schank = null, ulisp = null, einwurf = null, wunsch = null, tWechsel = -99, denk = 0, fest = null, nachtX = null, uliAn = false, uliWo = null, kampfBis = -1, rede = false, saat = 77;
  const zufall = function (s) { return function () { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };

  // ---- Notenschrift: "d4:1.5 a4:2.5 | g4 f4 e4:2", deutsche Namen (h, b, fis, es), c4 = 60, "-" = Pause, "d3+a3" = Zusammenklang, "|" = Taktstrich (wird geprüft)
  const STUFE = { c: 0, cis: 1, des: 1, d: 2, dis: 3, es: 3, e: 4, f: 5, fis: 6, ges: 6, g: 7, gis: 8, as: 8, a: 9, ais: 10, b: 10, h: 11 };
  function nr(n) { const m = /^([a-z]+)(\d)$/.exec(n); if (!m || STUFE[m[1]] === undefined) { M.fehler.push("Ton? " + n); return 60; } return 12 * (+m[2] + 1) + STUFE[m[1]]; }
  function linie(text, proTakt) {
    const takte = []; let pos = 0;
    for (const w of text.trim().split(/\s+/)) {
      if (w === "|") { if (Math.abs(pos / proTakt - Math.round(pos / proTakt)) > 1e-6) M.fehler.push("Taktstrich bei " + pos + " in: " + text.slice(0, 50)); continue; }
      const q = w.split(":"), d = q[1] ? +q[1] : 1, i = Math.floor(pos / proTakt + 1e-9); while (takte.length <= i) takte.push([]);
      if (q[0] !== "-") takte[i].push([pos - i * proTakt, q[0].split("+").map(nr), d]); pos += d;
    }
    while (takte.length < Math.ceil(pos / proTakt - 1e-9)) takte.push([]); return takte;
  }
  M.linie = linie;
  const NAMEN = ["c", "cis", "d", "es", "e", "f", "fis", "g", "gis", "a", "b", "h"]; M.name = m => NAMEN[m % 12] + (Math.floor(m / 12) - 1);

  // ---- Spielen: ein Ton auf einem Instrument; alles läuft hier durch und lässt sich mitschreiben (MUS.protokoll = []) ----------------------------
  function spiel(sp, art, t, m, d, v, w) {
    const o = sp.o, l = typeof m === "number" ? [m] : m; if (M.protokoll) for (const x of l) M.protokoll.push({ s: sp.name, a: art, t: t, m: x, d: d, v: v });
    if (art === "chor") return TON.chor(o, t, l, d, v, w);
    for (const x of l) {
      if (art === "zither" || art === "laute") TON.zupf(o, t + (sp.z() - 0.5) * 0.014, x, d * 1.7 + 0.5, v * (0.9 + sp.z() * 0.2), { art: art, nass: w && w.nass });
      else if (art === "streich") TON.streich(o, t, x, d, v, w); else if (art === "glas") TON.glas(o, t, x, Math.max(d * 1.6, 1.6), v, w); else if (art === "pfiff") TON.pfiff(o, t, x, d * 0.93, v, w);
    }
  }
  // einen Takt einer Linie spielen; w.hoch versetzt um Halbtöne, w.ab = erst ab diesem Schlag, w.bis = nur vor diesem Schlag
  function st(sp, art, lin, i, t, b, v, w) {
    const tk = lin[i]; if (!tk) return; const hoch = w && w.hoch || 0;
    for (const n of tk) { if (w && (w.bis !== undefined && n[0] >= w.bis || w.ab !== undefined && n[0] < w.ab)) continue; spiel(sp, art, t + n[0] * b, hoch ? n[1].map(x => x + hoch) : n[1], n[2] * b * (w && w.lang || 1), v, w); }
  }
  function trommel(sp, t, v, w) { if (M.protokoll) M.protokoll.push({ s: sp.name, a: "trommel", t: t, m: 0, d: 0, v: v }); TON.trommel(sp.o, t, v, w); }
  function herz(sp, t, v) { trommel(sp, t, v, { f: 47, lang: 0.24, fell: 0.12 }); trommel(sp, t + 0.27, v * 0.65, { f: 43, lang: 0.3, fell: 0.08 }); }
  function glocke(sp, t, v) { if (M.protokoll) M.protokoll.push({ s: sp.name, a: "glocke", t: t, m: 74, d: 4, v: v }); TON.glocke(sp.o, t, 587.33, 5.5, v, 0.6); }

  // ---- Das Fährmotiv (d-Moll über dem fallenden Bass d c b a); der Schlusston d fehlt, bis die Fähre über die Mitte kommt -------------------------
  const MOTIV = "d4:1.5 a4:2.5 | g4:1 f4:1 e4:2 | f4:1 d4:1 c4:2 | e4:3 -:1", GRUND = "d2:4 | c2:4 | b1:4 | a1:4";
  const MOTIV_L = linie(MOTIV, 4), GRUND_L = linie(GRUND, 4), FLAECHE = "d3+a3+f4:4 | c3+g3+e4:4 | b2+f3+d4:4 | a2+e3+a3:4", FLAECHE_L = linie(FLAECHE, 4);
  const BRECHUNG = "d3:1 a3:1 d4:1 a3:1 | c3:1 g3:1 c4:1 g3:1 | b2:1 f3:1 b3:1 f3:1 | a2:1 e3:1 a3:2", BRECHUNG_L = linie(BRECHUNG, 4);

  // ---- Titel: d-dorisch, 48 Schläge. Bordun, das Motiv allein, Stille, das Motiv mit Zither und Chor; beide Male bricht es ab ----------------------
  (function () {
    const solo = linie("-:8 | " + MOTIV + " | -:4 | " + MOTIV + " | -:12", 4), bass = linie("d2+a2:8 | " + GRUND + " | -:4 | " + GRUND + " | a1:8 | -:4", 4);
    const chor = linie("-:28 | " + FLAECHE + " | -:12", 4), zith = linie("-:28 | " + BRECHUNG + " | f4:1 e4:1 c4:2 | a3:4 | -:4", 4), glas = linie("-:4 a5:4 | -:16 | e6:4 | -:16 | -:8 a5:4", 4);
    ST.titel = { bpm: 48, schlaege: 4, takte: 14, pause: [9, 15], pegel: 1.5, ton: "d-dorisch", aus: 3,
      takt: function (sp, t, i, b) {
        st(sp, "streich", solo, i, t, b, 0.2, { hell: 5, kratz: 0.05 }); st(sp, "streich", bass, i, t, b, 0.15, { an: 0.5, hell: 7, vib: 5 }); st(sp, "chor", chor, i, t, b, 0.07);
        st(sp, "zither", zith, i, t, b, 0.2); st(sp, "glas", glas, i, t, b, 0.07); if (i === 6) trommel(sp, t, 0.3, { f: 50, lang: 0.9 });
      } };
  })();

  // ---- Dorf am Tag: fast nichts. Einzelne Zithertöne in d, manchmal ein tiefer Bordun; danach lange Stille ---------------------------------------
  (function () {
    const V = ["a3:2 d4:2 | e4:3 -:1 | c4:2 a3:2 | -:4 | g3:1 a3:3 | -:4", "d4:3 c4:1 | a3:4 | -:2 e4:2 | g4:1 e4:3 | -:4 | -:4", "a3:1 c4:1 d4:2 | -:4 | f4:2 e4:2 | c4:4 | -:4 | -:4", "d4:1.5 a4:2.5 | -:4 | g4:1 f4:1 e4:2 | -:4 | -:4 | -:4"].map(x => linie(x, 4));
    ST.dorf_tag = { bpm: 54, schlaege: 4, takte: 6, pause: [24, 55], vor: [3, 14], pegel: 1.8, ton: "d-dorisch",
      runde: function (sp) { let v; do v = Math.floor(sp.z() * 4); while (v === sp.halt.v); sp.halt.v = v; },
      takt: function (sp, t, i, b) {
        st(sp, "zither", V[sp.halt.v], i, t, b, 0.2, { nass: 0.4 });
        if (i === 0 && sp.runde % 2 === 0) { spiel(sp, "streich", t, 38, b * 11, 0.075, { an: 1.6, ab: 2, hell: 7, vib: 4 }); spiel(sp, "streich", t + b, 45, b * 9, 0.04, { an: 1.6, ab: 2, hell: 5, vib: 4 }); }
        if (L.phase >= 3 && i === 2 && sp.runde % 2 === 1) spiel(sp, "streich", t, 36, b * 7, 0.07, { an: 1.4, ab: 2, hell: 7, vib: 4 });
        if (i === 4 && sp.z() < 0.4) spiel(sp, "glas", t + b * 2, 81, 3, 0.05);
      } };
  })();

  // ---- Dorf am Abend: g-Moll, 3/4, 50 Schläge. Gestrichener Bass, Laute, eine Bratschenweise, die auf der Dominante stehen bleibt ---------------------
  (function () {
    const bass = linie("g2:6 | es2:6 | b1:6 | d2:6 | g2:3 | es2:3 | c2:3 | d2:3", 3);
    const laute = linie("g3 d4 b4 | g3 d4 b4 | es3 b3 g4 | es3 b3 g4 | b2 f3 d4 | b2 f3 d4 | d3 a3 d4 | d3 a3 fis4 | g3 d4 b4 | es3 b3 g4 | c3 g3 es4 | d3 a3 d4", 3);
    const weise = linie("-:12 | d5:2 c5:1 | b4:3 | a4:1 b4:1 g4:1 | fis4:3 | g4:2 b4:1 | b4:2 g4:1 | es4:2 g4:1 | d4:3", 3), glas = linie("-:12 | d6:3 | b5:3 | -:3 | fis5:3 | g5:3 | -:3 | es5:3 | d5:3", 3), kopf = linie("d5:1 a5:5 | -:6", 3);
    ST.dorf_abend = { bpm: 50, schlaege: 3, takte: 12, pause: [20, 42], vor: [2, 9], pegel: 1.5, ton: "g-Moll",
      takt: function (sp, t, i, b) {
        const spaet = L.uhr >= 21.5 || L.uhr < 6;
        st(sp, "streich", bass, i, t, b, 0.13, { an: 0.4, hell: 7, vib: 5 }); if (!spaet || i % 2 === 0) st(sp, "laute", laute, i, t, b, 0.17);
        st(sp, "streich", weise, i, t, b, 0.15, { hell: 5 }); if (sp.runde % 2 === 1) { st(sp, "glas", glas, i, t, b, 0.045); st(sp, "glas", kopf, i, t, b, 0.06); }
      } };
  })();

  // ---- Schankraum: Drehleier-Bordun d/a, gezupftes Tanzlied im 6/8 (d-dorisch, eigene Weise); steht Uli da, wechselt es mit seinem Lied ab -------------
  const ULI = "a4 d5 d5 e5 | fis5:1.5 e5:.5 d5:2 | h4 fis5 e5 d5 | h4:1 a4:3 | a4 d5 d5 e5 | fis5:1.5 g5:.5 a5:2 | g5 e5 d5 cis5 | d5:3 -:1", ULI_L = linie(ULI, 4);
  const ULI_BASS = linie("d3:2 a2:2 | d3:2 a2:2 | g2:2 d3:2 | a2:2 a2:2 | d3:2 a2:2 | h2:2 fis3:2 | g2:2 a2:2 | d3:4", 4);
  (function () {
    const tanz = linie("d4:2 e4 f4:2 g4 | a4:3 a4:2 c5 | h4:2 a4 g4:2 e4 | f4 e4 d4 e4:3 | d4:2 e4 f4:2 g4 | a4:3 d5:2 c5 | h4 a4 g4 e4:2 c4 | d4:3 d4:3 | " +
      "a4:2 a4 c5:2 a4 | g4:2 e4 g4:3 | f4:2 f4 a4:2 f4 | e4:2 c4 e4:3 | a4:2 a4 c5:2 d5 | e5:2 d5 c5:2 a4 | h4 a4 g4 e4:2 c4 | d4:6", 6);
    const bass = linie("d3:3 a2:3 | d3:3 a2:3 | g2:3 c3:3 | d3:3 a2:3 | d3:3 a2:3 | d3:3 a2:3 | g2:3 c3:3 | d3:3 d3:3 | a2:3 a2:3 | c3:3 c3:3 | f2:3 f2:3 | c3:3 a2:3 | a2:3 a2:3 | c3:3 a2:3 | g2:3 c3:3 | d3:3 d3:3", 6);
    ST.schank = { schlaege: 6, bpm: 276, pause: [14, 28], pegel: 1.25, ton: "d-dorisch / D-Dur (Ulis Lied)", ort: true,
      mass: sp => sp.halt.lied ? [60 / 84, 4] : [60 / 276, 6], takte: sp => sp.halt.lied ? 18 : 34,
      an: function (sp) { sp.halt.bordun = TON.bordun(sp.o, [38, 45, 50]); },
      ab: function (sp, t, dauer) { sp.halt.bordun.laut(0, t, dauer); sp.halt.bordun.stop(t + dauer + 1.5); },
      runde: function (sp) { sp.halt.lied = L.uliSchank && sp.halt.n % 2 === 1; sp.halt.n = (sp.halt.n || 0) + 1; },
      takt: function (sp, t, i, b) {
        const B = sp.halt.bordun;
        if (sp.halt.lied) {                                                     // Ulis Lied: zwei Takte Vorspiel, einmal gepfiffen, einmal gezupft mit Pfiff am Ende
          if (i === 0) B.laut(0.085, t, 1.5); if (i === 17) B.laut(0, t + 2 * b, 2.5); const j = (i - 2) % 8;
          st(sp, "laute", ULI_BASS, i < 2 ? i : j, t, b, 0.2); if (i < 2) return;
          if (i < 10) st(sp, "pfiff", ULI_L, j, t, b, 0.1, { hoch: 12 }); else { st(sp, "zither", ULI_L, j, t, b, 0.24); if (i >= 14) st(sp, "pfiff", ULI_L, j, t, b, 0.07, { hoch: 12 }); }
          return;
        }
        if (i === 0) B.laut(0.1, t, 1.2); if (i === 33) B.laut(0, t + 5 * b, 2.5); const j = i - 2, k = ((j % 16) + 16) % 16, voll = j >= 16 || L.leute >= 4;
        if (j < 0) { if (i === 1) { trommel(sp, t, 0.16, { f: 64, lang: 0.22 }); trommel(sp, t + 3 * b, 0.12, { f: 88, lang: 0.16 }); } return; }
        st(sp, "zither", tanz, k, t, b, 0.24, { lang: 1.3 }); st(sp, "laute", bass, k, t, b, 0.21, { lang: 0.8 }); if (j >= 16) st(sp, "zither", tanz, k, t, b, 0.08, { hoch: 12 });
        if (voll) { trommel(sp, t, 0.2, { f: 64, lang: 0.22 }); trommel(sp, t + 3 * b, 0.11, { f: 88, lang: 0.16 }); if (k % 4 === 3) trommel(sp, t + 5 * b, 0.09, { f: 88, lang: 0.14 }); }
        if (k >= 8) { B.schnarr(t, 0.05); B.schnarr(t + 3 * b, 0.04); }
      } };
    // Ulis Lied allein (Lange Bank): gepfiffen, beim zweiten Mal gezupft
    ST.ulilied = { bpm: 84, schlaege: 4, takte: 10, pause: [16, 36], vor: [1, 6], pegel: 1.35, ton: "D-Dur", ort: true,
      takt: function (sp, t, i, b) { if (i >= 8) return; if (sp.runde % 2 === 0) { st(sp, "pfiff", ULI_L, i, t, b, 0.12, { hoch: 12 }); if (i % 2 === 0) st(sp, "laute", ULI_BASS, i, t, b, 0.13, { bis: 1 }); } else { st(sp, "zither", ULI_L, i, t, b, 0.24); st(sp, "laute", ULI_BASS, i, t, b, 0.17); } } };
  })();

  // ---- Moor am Tag: a-äolisch, 44 Schläge. Tiefer Bordun a/e, eine einzelne gestrichene Linie, zwei Zithertöne ----------------------------------------
  (function () {
    const V = ["e4:4 | d4:2 c4:2 | h3:4 | -:4 | e4:2 g4:2 | f4:3 e4:1 | e4:4 | -:4", "a3:4 | c4:3 h3:1 | a3:2 g3:2 | a3:4 | -:4 | e4:2 d4:2 | c4:1 h3:3 | -:4"].map(x => linie(x, 4));
    ST.moor_tag = { bpm: 44, schlaege: 4, takte: 8, pause: [28, 60], vor: [4, 16], pegel: 1.7, ton: "a-äolisch",
      takt: function (sp, t, i, b) {
        if (i === 0 || i === 5) { const d = i ? b * 9 : b * 16; spiel(sp, "streich", t, 33, d, 0.1, { an: 2, ab: 2.5, hell: 8, vib: 3 }); spiel(sp, "streich", t + b * 0.5, 40, d - b, 0.06, { an: 2, ab: 2.5, hell: 6, vib: 3 }); }
        st(sp, "streich", V[sp.runde % 2], i, t, b, 0.13, { an: 0.5, ab: 0.8, hell: 3.5, vib: 5 });
        if (i === 3 || i === 7) spiel(sp, "zither", t + b * (1 + Math.floor(sp.z() * 2)), [69, 76, 81, 71][Math.floor(sp.z() * 4)], 3, 0.13, { nass: 0.5 });
      } };
  })();

  // ---- Moor bei Nacht: a-phrygisch, 40 Schläge. Der Bass schwankt a–b, darüber leere Quinten, Glas, und ein Ton, der geht und stehen bleibt ---------------
  (function () {
    const chor = linie("a2+e3:8 | b2+f3:8 | a2+e3:8 | -:8", 4), bass = linie("a1:8 | b1:8 | a1:8 | -:8", 4), glas = linie("-:4 e6:4 | -:4 d6:4 | -:2 e6:2 c6:4 | -:8", 4);
    ST.moor_nacht = { bpm: 40, schlaege: 4, takte: 8, pause: [20, 45], vor: [3, 12], pegel: 1.9, ton: "a-phrygisch",
      takt: function (sp, t, i, b) {
        st(sp, "chor", chor, i, t, b, 0.07, { vokal: "u", an: 2.5, ab: 2.5 }); st(sp, "streich", bass, i, t, b, 0.12, { an: 1.5, ab: 2, hell: 8, vib: 3 }); st(sp, "glas", glas, i, t, b, 0.055);
        if (i === 0 || i === 4) trommel(sp, t, 0.22, { f: 46, lang: 1.1, fell: 0.1 });
        if (i < 6) { const m = i === 2 || i === 3 ? 77 : 76, n = Math.floor(sp.z() * 3.2); for (let k = 0; k < n; k++) spiel(sp, "zither", t + b * (Math.floor(sp.z() * 8) / 2), m, 2.5, 0.09 + sp.z() * 0.05, { nass: 0.6 }); }   // die Laterne
      } };
  })();

  // ---- Drüben: a-dorisch (mit fis), 60 Schläge. Offene Lautenbrechungen, eine helle gestrichene Weise; nachts nur Bass und Glas ---------------------------
  (function () {
    const Am = "a2:.5 e3:.5 a3:.5 c4:.5 e4:.5 c4:.5 a3:.5 e3:.5", D = "a2:.5 fis3:.5 a3:.5 d4:.5 fis4:.5 d4:.5 a3:.5 fis3:.5", G = "g2:.5 d3:.5 g3:.5 h3:.5 d4:.5 h3:.5 g3:.5 d3:.5", Em = "e2:.5 h2:.5 e3:.5 g3:.5 h3:.5 g3:.5 e3:.5 h2:.5";
    const laute = linie([Am, D, Am, D, G, Em, Am, D, "a2 e3 a3:2", "-:4"].join(" | "), 4), weise = linie("-:8 | e5:3 d5:1 | fis5:2 e5:1 d5:1 | h4:3 d5:1 | e5:4 | c5:2 h4:1 a4:1 | a4:4 | e4:4 | -:4", 4);
    const bass = linie("a2:8 | a2:8 | g2:4 | e2:4 | a2:8 | a2:4 | -:4", 4), fern = linie("-:8 | e6:4 | fis6:4 | h5:4 | e6:4 | c6:4 | a5:4 | e5:4 | -:4", 4);
    ST.drueben = { bpm: 60, schlaege: 4, takte: 10, pause: [20, 46], vor: [3, 12], pegel: 1.45, ton: "a-dorisch",
      takt: function (sp, t, i, b) {
        if (L.dunkel) { st(sp, "streich", bass, i, t, b, 0.11, { an: 0.8, ab: 1.5, hell: 7, vib: 4 }); st(sp, "glas", fern, i, t, b, 0.06); return; }
        st(sp, "laute", laute, i, t, b, 0.17, { lang: 2 }); st(sp, "streich", weise, i, t, b, 0.14, { hell: 5.5, an: 0.3 }); if (sp.runde % 2 === 1) st(sp, "glas", fern, i, t, b, 0.03);
      } };
  })();

  // ---- Kampf: d-Moll, 6/8, punktierte Viertel = 125. Schicht 1 Trommel und Bass, 2 gestrichene Doppelgriffe, 3 Zither, Chor, Fiedel; klingt in d aus ----------
  (function () {
    const bass = linie("d2:3 d2:3 | d2:3 d2:3 | b1:3 b1:3 | c2:3 a1:3", 6), griff = linie("d3+a3 - d3+a3 d3+a3 - d3+a3 | d3+a3 - d3+a3 d3+a3 - d3+a3 | d3+b3 - d3+b3 d3+b3 - d3+b3 | c3+g3 - c3+g3 a2+e3 - a2+e3", 6);
    const zith = linie("d5 a4 d5 f5 a4 d5 | d5 a4 d5 e5 a4 d5 | d5 b4 d5 f5 b4 d5 | e5 c5 g4 e5 cis5 a4", 6), fiedel = linie("a4:3 d5:3 | f5:2 e5 d5:3 | f5:3 d5:3 | e5:2 d5 cis5:3", 6);
    ST.kampf = { schlaege: 6, bpm: 375, mass: () => [0.16, 6], pegel: 1.15, ton: "d-Moll", aus: 2.5, eilig: true,
      takt: function (sp, t, i, b) {
        const H = sp.halt, S = L.kampf;
        if (S <= 0) {                                                             // vorbei: ein Schlag, ein langer leerer Klang, drei fallende Töne
          const a = H.aus = (H.aus || 0) + 1; if (a === 1) { trommel(sp, t, 0.5, { f: 50, lang: 1 }); spiel(sp, "streich", t, 38, 3.4, 0.2, { an: 0.08, ab: 2.2, hell: 7 }); spiel(sp, "streich", t, 45, 3.2, 0.11, { an: 0.1, ab: 2.2, hell: 5 }); }
          if (a === 2) { spiel(sp, "laute", t, 69, 1.2, 0.2); spiel(sp, "laute", t + 3 * b, 65, 1.2, 0.18); } if (a === 3) spiel(sp, "laute", t, 64, 2, 0.17); if (a >= 6) sp.fertig = true; return;
        }
        H.aus = 0; sp.fertig = false; const k = (i - (H.null || 0)) % 4 < 0 ? 0 : (i - (H.null || 0)) % 4, gr = Math.floor(i / 4);
        trommel(sp, t, 0.5, { f: 52, lang: 0.4 }); trommel(sp, t + 3 * b, 0.33, { f: 52, lang: 0.3 }); if (k === 3) { trommel(sp, t + 4 * b, 0.22, { f: 60, lang: 0.2 }); trommel(sp, t + 5 * b, 0.28, { f: 60, lang: 0.2 }); }
        st(sp, "streich", bass, k, t, b, 0.26, { an: 0.03, ab: 0.12, hell: 8, vib: 0, lang: 0.7 });
        if (S >= 2) { st(sp, "streich", griff, k, t, b, 0.1, { an: 0.02, ab: 0.09, hell: 6, vib: 0, lang: 0.75 }); trommel(sp, t + 2 * b, 0.1, { f: 105, lang: 0.1, hell: 2500 }); trommel(sp, t + 5 * b, 0.12, { f: 105, lang: 0.1, hell: 2500 }); }
        if (S >= 3) { st(sp, "zither", zith, k, t, b, 0.17, { lang: 0.6 }); if (k === 0) spiel(sp, "chor", t, [62, 65, 69], 5 * b, 0.06, { an: 0.15, ab: 0.5, vokal: "a" }); if (gr % 2 === 1) st(sp, "streich", fiedel, k, t, b, 0.15, { an: 0.05, ab: 0.15, hell: 6 }); }
      } };
  })();

  // ---- Ausstand: fast Stille. Ein tiefer Ton, der schwebt, und ein Herzschlag, der schneller wird, je näher er steht ---------------------------------------
  ST.ausstand = { schlaege: 4, bpm: 50, mass: () => { const nah = klemme(1 - (L.aus - 3) / 20, 0, 1); return [(1.25 - 0.45 * nah) / 4, 4]; }, pegel: 1.5, ton: "d (ohne Geschlecht)", aus: 3, eilig: true,
    takt: function (sp, t, i, b) {
      herz(sp, t, 0.42);
      if (i % 4 === 0) { const d = 16 * b + 1; spiel(sp, "streich", t, 38, d, 0.1, { an: 1.5, ab: 1.5, hell: 3, vib: 0 }); TON.ton(sp.o, t, 74.6, 74.6, d + 1, 0.11, { an: 1.5, lin: 1, nass: 0.3 }); TON.ton(sp.o, t, 147.6, 147.6, d + 1, 0.03, { an: 1.5, lin: 1, nass: 0.3 }); }
      if (i % 8 === 5) spiel(sp, "glas", t, sp.z() < 0.5 ? 100 : 101, 3, 0.02);
      if (L.aus < 7 && i % 4 === 2) spiel(sp, "chor", t, [50, 51], 8 * b, 0.035, { vokal: "u", an: 1.2, ab: 1.5 });
    } };

  // ---- Letzte Nacht: d-Moll, 60 Schläge, über dem fallenden Bass. Fünf Stufen (MUS.nacht 0..1), das Motiv kommt in Stufe 4 und bricht jedes Mal ab -------------
  (function () {
    const zupf = linie("d3 a3 f4 a3 | c3 g3 e4 g3 | b2 f3 d4 f3 | a2 e3 a3 e3", 4), zupf8 = linie("d4:.5 a4:.5 f4:.5 a4:.5 d5:.5 a4:.5 f4:.5 a4:.5 | c4:.5 g4:.5 e4:.5 g4:.5 c5:.5 g4:.5 e4:.5 g4:.5 | b3:.5 f4:.5 d4:.5 f4:.5 b4:.5 f4:.5 d4:.5 f4:.5 | a3:.5 e4:.5 a4:.5 e4:.5 a4:.5 e4:.5 a3:.5 e4:.5", 4);
    const bratsche = linie("f4:4 | e4:4 | d4:4 | e4:4", 4), bratsche5 = linie("f4:4 | e4:4 | d4:4 | e4:2 cis4:2", 4);
    ST.nacht = { bpm: 60, schlaege: 4, pegel: 1.2, ton: "d-Moll", aus: 5, eilig: true,
      takt: function (sp, t, i, b) {
        const k = i % 4, x = L.nacht, S = x >= 1 ? 5 : Math.floor(x * 5 + 1e-6), zyk = Math.floor(i / 4);
        if (S === 0) { if (k % 2 === 0) { spiel(sp, "streich", t, 38, b * 7.5, 0.1, { an: 1.5, ab: 1.5, hell: 6, vib: 3 }); spiel(sp, "streich", t, 45, b * 7.5, 0.05, { an: 1.8, ab: 1.5, hell: 5, vib: 3 }); } if (k === 0) herz(sp, t + 2 * b, 0.3); return; }
        st(sp, "streich", GRUND_L, k, t, b, 0.16 + 0.02 * S, { an: 0.35, ab: 0.6, hell: 8, vib: 4 }); if (S < 3 && k === 0) herz(sp, t + 2 * b, 0.3);
        if (S >= 2) st(sp, "laute", zupf, k, t, b, 0.19, { lang: 1.5 });
        if (S >= 3) { st(sp, "streich", S >= 5 ? bratsche5 : bratsche, k, t, b, 0.11, { an: 0.4, hell: 4.5 }); trommel(sp, t, 0.34, { f: 50, lang: 0.6 }); trommel(sp, t + 2 * b, 0.2, { f: 50, lang: 0.45 }); if (S >= 4 && k === 3) trommel(sp, t + 3.5 * b, 0.2, { f: 58, lang: 0.3 }); }
        if (S >= 4) { st(sp, "chor", FLAECHE_L, k, t, b, 0.06, { vokal: S >= 5 ? "a" : "o", an: 0.9, ab: 1.2 }); st(sp, "zither", zupf8, k, t, b, 0.12, { lang: 0.7 }); if (zyk % 2 === 0) st(sp, "streich", MOTIV_L, k, t, b, 0.15, { hoch: 12, hell: 5, an: 0.15 }); }
        if (S >= 5) { if (k === 0 && zyk % 2 === 1) glocke(sp, t, 0.1); for (let q = 1; q < 8; q += 2) trommel(sp, t + q * b / 2, 0.1, { f: 58, lang: 0.18 }); }
      } };
  })();

  // ---- Morgen: F-Dur, 56 Schläge. Zither in Halben, Glas und eine leise gestrichene Stimme; am Ende nur der Kopf des Motivs --------------------------------
  (function () {
    const zith = linie("f3:2 c4:2 | e3:2 c4:2 | d3:2 a3:2 | b2:2 f3:2 | f3:2 c4:2 | e3:2 c4:2 | d3:2 a3:2 | b2:2 c3:2 | f3:2 c4:2 | f3:4 | d3:2 a3:2 | -:4", 4);
    const weise = linie("a4:2 c5:2 | g4:3 e4:1 | f4:2 a4:2 | d4:4 | a4:2 c5:2 | g4:2 c5:1 e5:1 | f5:2 e5:1 d5:1 | d5:2 c5:2 | a4:4 | -:4 | d4:1.5 a4:2.5 | -:4", 4), tief = linie("f2:8 | d2:4 | b1:4 | f2:8 | d2:4 | b1:2 c2:2 | f2:8 | d2:8", 4);
    ST.morgen = { bpm: 56, schlaege: 4, takte: 12, pause: [22, 48], vor: [2, 6], pegel: 1.5, ton: "F-Dur",
      takt: function (sp, t, i, b) { st(sp, "zither", zith, i, t, b, 0.2, { nass: 0.4 }); st(sp, "glas", weise, i, t, b, 0.07, { hoch: 12 }); st(sp, "streich", weise, i, t, b, 0.1, { an: 0.4, hell: 4 }); st(sp, "streich", tief, i, t, b, 0.1, { an: 0.8, ab: 1.2, hell: 7, vib: 4 }); } };
  })();

  // ---- Ausgang hell: D, 52 Schläge. Das Motiv schließt (mit großer Terz), dann noch einmal ganz in Dur mit allem ----------------------------------------------
  (function () {
    const solo = linie("-:8 | " + MOTIV + " | d4:4 | -:4 | d5:1.5 a5:2.5 | g5:1 fis5:1 e5:2 | fis5:1 d5:1 h4:2 | e5:3 -:1 | d5:4 | -:20", 4);
    const bass = linie("d2+a2:8 | " + GRUND + " | d2:8 | d2:4 | g2:4 | h1:2 g1:2 | a1:4 | d2+a2:12 | -:8", 4);
    const chor = linie("-:24 | d3+a3+fis4:6 -:2 | d3+a3+fis4:4 | d3+g3+h3:4 | d3+fis3+h3:2 d3+g3+h3:2 | cis3+e3+a3:4 | d3+a3+fis4:8 | -:12", 4);
    const zith = linie("-:8 | " + BRECHUNG + " | d3 a3 d4 fis4 | a3 d4 fis4 a4 | d3 a3 d4 fis4 | g2 d3 g3 h3 | h2 fis3 g2 d3 | a2 e3 a3 cis4 | d3 a3 d4 fis4 | a4 d5 fis5 a5 | d5:4 | -:12", 4), glas = linie("-:4 a5:4 | -:44 | -:2 fis6:2 | a5+d6:4 | -:12", 4);
    ST.ausgang_hell = { bpm: 52, schlaege: 4, takte: 18, pause: [30, 50], pegel: 1.35, ton: "d-Moll → D-Dur", aus: 5, eilig: true,
      takt: function (sp, t, i, b) {
        st(sp, "streich", solo, i, t, b, 0.19, { hell: 5.5, kratz: 0.04 }); st(sp, "streich", bass, i, t, b, 0.15, { an: 0.45, ab: 1, hell: 7, vib: 5 }); st(sp, "chor", chor, i, t, b, 0.07, { vokal: i >= 8 ? "a" : "o" });
        st(sp, "zither", zith, i, t, b, i < 6 ? 0.12 : 0.19); st(sp, "glas", glas, i, t, b, 0.07); if (i === 12 || i === 14) glocke(sp, t, 0.09);
      } };
    // ---- Ausgang dunkel: d-Moll, 46 Schläge. Das Motiv bricht ab; dann schließt es tief über einem Trugschluss, der Herzschlag wird langsam und hört auf -----
    const solo2 = linie("-:8 | " + MOTIV + " | -:4 | d3:1.5 a3:2.5 | g3:1 f3:1 e3:2 | f3:1 d3:1 c3:2 | e3:3 -:1 | d3:4 | -:20", 4);
    const bass2 = linie("d2+a2:8 | " + GRUND + " | -:4 | d2:4 | b1:4 | g1:4 | a1:4 | b1:4 | d2:12 | -:8", 4), chor2 = linie("-:28 | d3+a3:4 | d3+f3:4 | d3+g3:4 | a2+e3:4 | b2+d3+f3:4 | d3+f3:8 | -:12", 4);
    ST.ausgang_dunkel = { bpm: 46, schlaege: 4, takte: 17, pause: [30, 50], pegel: 1.5, ton: "d-Moll", aus: 5, eilig: true,
      takt: function (sp, t, i, b) {
        st(sp, "streich", solo2, i, t, b, i < 7 ? 0.19 : 0.22, { hell: i < 7 ? 5 : 6, kratz: 0.05 }); st(sp, "streich", bass2, i, t, b, 0.15, { an: 0.5, ab: 1.2, hell: 7, vib: 5 }); st(sp, "chor", chor2, i, t, b, 0.065, { vokal: "u" });
        if (i < 12) { herz(sp, t, 0.3); if (i < 7) herz(sp, t + 2 * b, 0.26); } else if (i === 12) { herz(sp, t, 0.26); herz(sp, t + 2.6 * b, 0.2); } else if (i === 13) herz(sp, t + 1.5 * b, 0.15);
      } };
  })();

  // ---- Taktgeber --------------------------------------------------------------------------------------------------------------------------------
  const VORLAUF = 0.6;
  function starte(name, wann) {
    const def = ST[name], sp = { name: name, def: def, o: TON.bus("musik", def.pegel, def.ort ? { ort: 1 } : null), t: wann, i: 0, runde: 0, z: zufall(saat += 7919), halt: {}, f: 1, start: wann };
    if (def.vor) sp.t += def.vor[0] + sp.z() * (def.vor[1] - def.vor[0]); if (def.an) def.an(sp); if (def.runde) def.runde(sp); return sp;
  }
  function beende(sp, dauer) { if (!sp || sp.tot) return; const t = TON.ac.currentTime; sp.tot = true; sp.o.blende(0, dauer); if (sp.def.ab) sp.def.ab(sp, t, dauer); sp.o.ende(dauer + 5); }
  function pumpe(sp, jetzt, vor) {
    if (!sp || sp.tot || sp.fest) return; const d = sp.def; if (sp.t < jetzt - 0.25) sp.t = jetzt + 0.05;                 // nach einer Unterbrechung nichts nachholen
    while (sp.t < jetzt + vor) {
      const m = d.mass ? d.mass(sp) : [60 / d.bpm, d.schlaege]; d.takt(sp, sp.t, sp.i, m[0], L); sp.t += m[0] * m[1]; sp.i++;
      const n = typeof d.takte === "function" ? d.takte(sp) : d.takte;
      if (n && sp.i >= n) { sp.i = 0; sp.runde++; if (d.pause) sp.t += d.pause[0] + sp.z() * (d.pause[1] - d.pause[0]); if (d.runde) d.runde(sp); }
    }
  }
  function wechsle(name, jetzt) {
    const war = haupt; if (war) beende(war, war.def.aus || 4);
    haupt = name ? starte(name, jetzt + (war ? (ST[name].eilig ? 0.4 : 2.5) : 0.15)) : null; tWechsel = jetzt;
  }

  // ---- Lage lesen und Stück wählen ---------------------------------------------------------------------------------------------------------------
  const MOOR = { sodden: 1, seichte: 1, elle: 1, alterstich: 1, waage: 1 };
  function lies(W, jetzt) {
    const s = W.spieler, stand = W.stand || {}; L.uhr = stand.uhr === undefined ? 12 : stand.uhr; L.phase = stand.phase || 1; L.karte = W.karte || "aussen"; L.innen = L.karte !== "aussen"; L.dunkel = L.uhr >= 20 || L.uhr < 6; L.leute = TON.leute || 0;
    let n = 0, nah = 99, aus = 99;
    if (W.gegner && s) for (const g of W.gegner) { if (!(g.leben > 0) || !g.wach || g.karte && g.karte !== L.karte) continue; const d = Math.hypot(g.x - s.x, g.z - s.z); if (d > 30) continue; if (/ausstand/.test(g.art)) aus = Math.min(aus, d); else { n++; nah = Math.min(nah, d); } }
    L.n = n; L.nah = nah; L.aus = aus; if (n > 0) kampfBis = jetzt + 2.5;
    L.kampf = n === 0 ? (jetzt < kampfBis && haupt && haupt.name !== "kampf" ? 1 : 0) : (n >= 3 || n >= 2 && nah < 6) ? 3 : (n >= 2 || nah < 7) ? 2 : 1; L.nacht = nachtX === null ? 0 : nachtX;
  }
  function ortDraussen(W) { const s = W.spieler; if (L.karte === "aussen" || !TON.aussenOrt) return [s.x, s.z]; return TON.aussenOrt(W) || [78, 110]; }
  function waehle(W, jetzt) {
    if (fest) return fest; if (nachtX !== null) return "nacht"; if (L.n > 0 || jetzt < kampfBis) return "kampf"; if (L.aus < 28) return "ausstand"; if (L.phase >= 5) return "morgen";
    if (/keller/.test(L.karte)) return null; if ((L.karte === "gasthaus" || L.karte === "heuboden") && schank) return null;
    const p = ortDraussen(W), g = typeof ORTE !== "undefined" && ORTE.gegend ? ORTE.gegend(p[0], p[1]) : null, id = g ? g.id : "zehrstade";
    if (p[1] < 52 || id === "drueben" || id === "zollstumpf" || id === "lager" || id === "kehle") return "drueben";
    if (MOOR[id]) return L.uhr >= 20.5 || L.uhr < 5 ? "moor_nacht" : "moor_tag";
    return L.uhr >= 17.5 && L.uhr < 23 ? "dorf_abend" : L.uhr >= 6.5 && L.uhr < 17.5 ? "dorf_tag" : null;
  }
  function quellen(W, jetzt) {                                                   // Musik, die in der Welt gespielt wird: Schankraum und Ulis Lied
    const s = W.spieler, abend = L.uhr >= 17.5 && L.uhr < 23.6, darf = abend && L.phase < 4 && !fest && nachtX === null, drin = L.karte === "gasthaus", oben = L.karte === "heuboden";
    let tx = 78, tz = 112.5; if (typeof ORTE !== "undefined" && ORTE.bau) { const b = ORTE.bau("gasthaus"); if (b) { tx = b.x; tz = b.z - b.t / 2; } }
    const d = L.karte === "aussen" && s ? Math.hypot(s.x - tx, s.z - tz) : 1e9, hoerbar = darf && (drin || oben || d < (schank ? 42 : 34));
    const uli = uliAn && darf, p = W.leute && W.leute.find(q => q.id === "uli"); L.uliSchank = !!(uli && (p ? p.karte === "gasthaus" : uliWo !== "langebank"));
    if (hoerbar && !schank) schank = starte("schank", jetzt + 0.4); else if (!hoerbar && schank) { beende(schank, 3); schank = null; }
    if (schank) { if (drin) schank.o.stelle(1, 15000, 0); else if (oben) schank.o.stelle(0.4, 650, 0); else { const q = TON.lage(tx, tz, 7); schank.o.stelle(q[0] * 0.6, 420 + 700 * q[0], q[1]); } }
    let ux, uz, dumpf = 0, da = false;
    if (uli && !L.uliSchank) {
      if (p) { const k = p.karte || "aussen"; if (k === L.karte) { ux = p.x; uz = p.z; da = true; } else if (L.karte === "aussen" && typeof ORTE !== "undefined" && ORTE.bau && ORTE.bau(k)) { const b = ORTE.bau(k); ux = b.x; uz = b.z; dumpf = 1; da = true; } }
      else if (L.karte === "aussen") { ux = 121; uz = 106.8; da = true; } else if (L.karte === "langebank") { ux = 8; uz = 3; da = true; }
    }
    const q = da ? TON.lage(ux, uz, 8) : null, hoert = q && q[2] < (ulisp ? 50 : 42);
    if (hoert && !ulisp) ulisp = starte("ulilied", jetzt + 0.4); else if (!hoert && ulisp) { beende(ulisp, 3); ulisp = null; }
    if (ulisp) ulisp.o.stelle(q[0] * (dumpf ? 0.5 : 1), dumpf ? 700 : klemme(16000 / (1 + q[2] / 14), 1500, 15000), q[1]);
  }
  M.takt = function (W, dt) {
    if (!TON.an) return; const ac = TON.ac, jetzt = ac.currentTime;
    try {
      denk -= dt;
      if (denk <= 0 && W) {
        denk = 0.25; if (W.spieler) { lies(W, jetzt); wunsch = waehle(W, jetzt); quellen(W, jetzt); } else wunsch = fest;
        const ist = haupt ? haupt.name : null;
        if (wunsch !== ist) {
          const seit = jetzt - tWechsel, eilig = wunsch && ST[wunsch].eilig, geht = !haupt || haupt.name !== "kampf" || haupt.fertig || eilig || seit > 40;
          if (geht && seit >= (eilig || fest ? 1.2 : 8)) wechsle(wunsch, jetzt);
        }
        if (haupt) { let f = (L.innen ? 0.6 : 1) * (rede ? 0.65 : 1) * (einwurf ? 0.3 : 1); if (f !== haupt.f) { haupt.f = f; haupt.o.blende(f, 1.5); } }
        if (einwurf && jetzt > einwurf.bis) { einwurf.o.ende(4); einwurf = null; }
      }
      pumpe(haupt, jetzt, VORLAUF); pumpe(schank, jetzt, VORLAUF); pumpe(ulisp, jetzt, VORLAUF);
    } catch (e) { if (TON.fehler) TON.fehler(e); }
  };

  // ---- Aufrufe von außen ---------------------------------------------------------------------------------------------------------------------------
  M.neu = function () { haupt = schank = ulisp = einwurf = null; wunsch = null; tWechsel = -99; denk = 0; kampfBis = -1; };
  M.stueck = function (name) { fest = name && ST[name] ? name : null; denk = 0; };
  M.ausgang = function (hell) { M.stueck(hell ? "ausgang_hell" : "ausgang_dunkel"); };
  M.nacht = function (x) { nachtX = x === null || x === undefined || x === false ? null : klemme(+x, 0, 1); L.nacht = nachtX || 0; denk = 0; };
  M.uli = function (an, wo) { uliAn = !!an; uliWo = wo || null; };
  // Das Fährmotiv als Einwurf über allem. ganz = false: bricht vor dem letzten Ton ab. ganz = true: schließt; bisMitte = Sekunden, bis die Fähre
  // über der Flussmitte ist (dort fällt der Schlusston; das Zeitmaß richtet sich danach, 14 bis 27 s sind möglich).
  M.faehre = function (ganz, bisMitte) {
    if (!TON.an) return 0;
    try {
      const jetzt = TON.ac.currentTime, b = klemme((bisMitte || 19) / 16, 0.9, 1.7), t = jetzt + 0.12, sp = { name: ganz ? "faehre_ganz" : "faehre", o: TON.bus("musik", 1.5), z: zufall(5), halt: {} };
      if (einwurf) { einwurf.o.blende(0, 0.5); einwurf.o.ende(3); }
      for (let k = 0; k < 4; k++) { st(sp, "streich", MOTIV_L, k, t + k * 4 * b, b, 0.21, { hell: 5, kratz: 0.05 }); if (ganz) { st(sp, "streich", GRUND_L, k, t + k * 4 * b, b, 0.15, { an: 0.4, hell: 7, vib: 5 }); st(sp, "zither", BRECHUNG_L, k, t + k * 4 * b, b, 0.17); if (k) st(sp, "chor", FLAECHE_L, k, t + k * 4 * b, b, 0.06); } }
      if (!ganz) { spiel(sp, "streich", t, 38, 14.6 * b, 0.11, { an: 1.2, ab: 0.35, hell: 7, vib: 4 }); spiel(sp, "streich", t, 45, 14.6 * b, 0.06, { an: 1.4, ab: 0.35, hell: 5, vib: 4 }); sp.bis = t + 16 * b + 3; }
      else {
        const e = t + 16 * b; spiel(sp, "streich", e, 62, 6 * b, 0.22, { hell: 5.5 }); spiel(sp, "streich", e, 50, 7 * b, 0.12, { an: 0.3, ab: 2 }); spiel(sp, "streich", e, 38, 8 * b, 0.16, { an: 0.3, ab: 2.5, hell: 7, vib: 4 }); spiel(sp, "streich", e, 45, 8 * b, 0.09, { an: 0.4, ab: 2.5, hell: 6, vib: 4 });
        spiel(sp, "chor", e, [50, 57, 62], 7 * b, 0.08, { vokal: "a", an: 0.6, ab: 2.5 }); [50, 57, 62, 69, 74].forEach((m, k) => spiel(sp, "zither", e + k * b * 0.25, m, 4, 0.2)); glocke(sp, e, 0.1);
        spiel(sp, "glas", e + 2 * b, 90, 4, 0.07); spiel(sp, "glas", e + 3 * b, 93, 4, 0.05); sp.bis = e + 8 * b + 4;
      }
      einwurf = sp; denk = 0; return 16 * b;
    } catch (e) { return 0; }
  };
  M.zeige = () => ({ stueck: haupt ? haupt.name : null, wunsch: wunsch, takt: haupt ? haupt.i : 0, runde: haupt ? haupt.runde : 0, schank: !!schank, uli: !!ulisp, lage: Object.assign({}, L) });
  if (typeof SW !== "undefined" && SW.hoere) {
    SW.hoere("gespraech", d => { rede = !!d.an; denk = 0; }); SW.hoere("kampf", () => { if (TON.an) kampfBis = TON.ac.currentTime + 5; denk = 0; });
    SW.hoere("faehre", d => { if (d.was === "steht") M.faehre(false); });
  }
  return M;
})();
