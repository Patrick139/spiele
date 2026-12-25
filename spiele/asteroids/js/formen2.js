// formen2.js — die Formen der Erweiterung: Rochen, Narwal, Hummel mit ihren Bienen, Einsiedler, Schirmer, Laserzaun, der Sammler, der Wärter,
// Eisenkugel und Tore der Zwischenlevel. Baukasten und Maße wie in formen.js: Nase nach +x, links +y, oben (zur Kamera) +z.
"use strict";
(function (A) {
  const { TAU } = A, { Bau, S, F, stoff, leuchten, ausbau, BAUARTEN } = A.Formen, W = Math;
  const X = {
    messing: stoff([0.5, 0.33, 0.12], 0.9), spiegel: stoff([0.55, 0.57, 0.6], 1), gelb: stoff([0.75, 0.42, 0.03], 0.5), schale: stoff([0.25, 0.075, 0.03], 0.58), schale2: stoff([0.11, 0.036, 0.024], 0.62), weich: stoff([0.33, 0.14, 0.11], 0.4), weich2: stoff([0.19, 0.07, 0.065], 0.45),
    auge: stoff([1, 0.5, 0.1], 0, 3), lampe: stoff([1, 0.88, 0.62], 0, 2.6), cyan: stoff([0.3, 0.9, 1], 0, 3), farbig: stoff([1, 1, 1], 0, 3, 1), haut: stoff([0.05, 0.09, 0.12], 1, 0, 0, 1)
  };

  // ---------- Schiffe ----------
  // Rochen: breite Schwingen aus einem Guss, Kopfflossen, langer Schwanz; an den Schwingen sitzen die Elektroden
  BAUARTEN.push(function rochen(B, b) {
    B.rumpf([[0.98, 0.05, 0.025, 0.02], [0.78, 0.2, 0.08, 0.05], [0.35, 0.3, 0.14, 0.09], [-0.15, 0.3, 0.16, 0.1], [-0.55, 0.2, 0.12, 0.08], [-0.88, 0.09, 0.06, 0.05]], 8, 1.3, (k, j) => j === 1 || j === 2 ? (k % 2 ? S.lack : S.hell) : j < 4 ? S.hell : S.mittel);
    B.rumpf([[0.72, 0.03, 0.02, 0.01, 0, 0.075], [0.54, 0.09, 0.08, 0.02, 0, 0.08], [0.28, 0.1, 0.1, 0.02, 0, 0.11], [0.05, 0.05, 0.04, 0.01, 0, 0.14]], 8, 1.2, S.glas);
    B.doppelt(() => {
      B.platte([[0.8, 0.16, 0, 0.08], [0.64, 0.5, -0.005, 0.08], [0.32, 0.87, -0.02, 0.055], [-0.1, 1.17, -0.035, 0.03], [-0.56, 1.36, -0.04, 0.012], [-0.5, 1.04, -0.03, 0.03], [-0.42, 0.7, -0.015, 0.05], [-0.56, 0.32, 0, 0.08], [-0.72, 0.12, 0, 0.08]], S.hell, S.mittel);
      B.platte([[0.74, 0.24, 0.042, 0.03], [0.6, 0.5, 0.036, 0.03], [0.29, 0.84, 0.014, 0.03], [-0.12, 1.12, -0.01, 0.024], [-0.4, 1.22, -0.022, 0.02], [-0.1, 0.94, 0.004, 0.026], [0.2, 0.66, 0.026, 0.03], [0.42, 0.36, 0.042, 0.03]], S.lack, S.lack);
      B.platte([[0.9, 0.1, 0, 0.06], [1.22, 0.17, 0.01, 0.035], [1.36, 0.28, 0.01, 0.012], [1.14, 0.32, 0, 0.02], [0.8, 0.27, 0, 0.06]], S.dunkel, S.licht);
      B.platte([[-0.12, 0.34, 0.045, 0.03], [-0.02, 0.62, 0.032, 0.03], [-0.3, 0.72, 0.022, 0.03], [-0.42, 0.36, 0.042, 0.03]], S.dunkel, S.dunkel);
      for (let k = 0; k < 4; k++) B.kasten(0.3 - k * 0.19, 0.5 + k * 0.17, 0.052 - k * 0.013, 0.055, 0.02, 0.012, S.licht);
    });
    B.rumpf([[-0.82, 0.055, 0.045, 0.04], [-1.15, 0.036, 0.032, 0.03], [-1.55, 0.02, 0.018, 0.018], [-1.86, 0.008, 0.008, 0.008]], 6, 1, k => k % 2 ? S.dunkel : S.mittel); B.kasten(-1.88, 0, 0, 0.06, 0.022, 0.022, S.licht);
    leuchten(B, -0.5, 1.33, -0.03);
    ausbau(B, b, { rohrY: 0.36, rohrX: 0.34, rohrL: 0.48, spitzeY: 0.8, spitzeX: 0.06, twY: 0.3, twX: -0.6, twR: 0.11, plattenY: 0.5, plattenX: 0.06, heck: -0.74 });
  });
  // Narwal: schlanker Walkörper, Brustflossen, Fluke; vorn der gedrehte Stoßzahn, aus dem die Lanze kommt
  BAUARTEN.push(function narwal(B, b) {
    B.rumpf([[0.98, 0.05, 0.045, 0.045], [0.78, 0.16, 0.12, 0.1], [0.34, 0.24, 0.18, 0.14], [-0.25, 0.25, 0.19, 0.14], [-0.7, 0.16, 0.13, 0.1], [-1.05, 0.07, 0.06, 0.05]], 10, 1.1, (k, j) => j === 2 ? S.lack : j === 1 || j === 3 ? (k % 2 ? S.hell : S.lack2) : j < 5 ? S.hell : S.mittel);
    for (let i = 0; i < 8; i++) { const x = 0.95 + i * 0.12, r = 0.052 - i * 0.0048; B.walze(0, 0.01, [[x, r], [x + 0.075, r * 1.22], [x + 0.12, r - 0.0048]], 7, i % 2 ? S.gold : S.hell, false); }
    B.walze(0, 0.01, [[1.9, 0.014], [1.95, 0.03], [2.06, 0.002]], 6, S.licht);
    B.rumpf([[0.76, 0.03, 0.02, 0.01, 0, 0.1], [0.6, 0.09, 0.08, 0.02, 0, 0.12], [0.34, 0.1, 0.1, 0.02, 0, 0.15], [0.12, 0.05, 0.04, 0.01, 0, 0.18]], 8, 1.2, S.glas);
    B.rumpf([[-0.12, 0.012, 0.02, 0.01, 0, 0.17], [-0.36, 0.024, 0.17, 0.01, 0, 0.17], [-0.56, 0.01, 0.1, 0.01, 0, 0.14]], 6, 1.6, S.lack);
    B.doppelt(() => {
      B.platte([[0.44, 0.18, -0.02, 0.07], [0.3, 0.52, -0.03, 0.05], [-0.06, 0.88, -0.05, 0.018], [-0.32, 0.98, -0.05, 0.01], [-0.22, 0.68, -0.04, 0.03], [-0.1, 0.2, -0.02, 0.07]], S.hell, S.mittel);
      B.platte([[0.38, 0.27, 0.022, 0.03], [0.27, 0.51, 0.008, 0.03], [-0.06, 0.83, -0.03, 0.02], [0.02, 0.6, -0.008, 0.026], [0.16, 0.3, 0.02, 0.03]], S.lack, S.lack);
      B.platte([[-0.84, 0.06, 0, 0.07], [-1.02, 0.34, 0, 0.05], [-1.3, 0.7, 0.01, 0.014], [-1.46, 0.72, 0.01, 0.01], [-1.3, 0.34, 0, 0.03], [-1.14, 0.05, 0, 0.06]], S.lack, S.mittel);
      B.kasten(0.1, 0.225, 0.09, 0.16, 0.012, 0.012, S.licht);
    });
    leuchten(B, -0.3, 0.95, -0.04);
    ausbau(B, b, { rohrY: 0.26, rohrX: 0.42, rohrL: 0.44, spitzeY: 0.56, spitzeX: 0.02, twY: 0.17, twX: -0.86, twR: 0.105, plattenY: 0.4, plattenX: 0.12, heck: -1.0 });
  });
  // Hummel: dicker runder Leib mit Streifen, vier Flügel aus Glas; hinten die Waben, aus denen die Bienen kommen
  BAUARTEN.push(function hummel(B, b) {
    B.rumpf([[0.72, 0.24, 0.2, 0.13], [0.5, 0.38, 0.31, 0.2], [0.22, 0.47, 0.38, 0.25], [-0.08, 0.51, 0.41, 0.27], [-0.38, 0.48, 0.39, 0.26], [-0.68, 0.37, 0.3, 0.2], [-0.95, 0.18, 0.15, 0.11]], 12, 1, (k, j) => j < 6 ? (k % 2 ? S.dunkel : S.lack) : S.mittel);
    B.rumpf([[1.06, 0.08, 0.07, 0.05], [0.94, 0.21, 0.17, 0.12], [0.68, 0.27, 0.22, 0.15]], 10, 1.1, S.hell);
    B.rumpf([[1.02, 0.04, 0.03, 0.01, 0, 0.06], [0.88, 0.13, 0.12, 0.02, 0, 0.09], [0.66, 0.15, 0.16, 0.02, 0, 0.14], [0.46, 0.07, 0.07, 0.01, 0, 0.26]], 8, 1.2, S.glas);
    B.rumpf([[-0.92, 0.07, 0.06, 0.05], [-1.1, 0.04, 0.035, 0.03], [-1.3, 0.004, 0.004, 0.004]], 6, 1, S.gold);
    B.doppelt(() => {
      B.platte([[0.4, 0.34, 0.2, 0.03], [0.62, 0.82, 0.24, 0.018], [0.52, 1.2, 0.26, 0.01], [0.2, 1.26, 0.26, 0.01], [0.02, 0.9, 0.24, 0.016], [0.08, 0.38, 0.2, 0.03]], X.haut, S.licht);
      B.platte([[-0.1, 0.38, 0.2, 0.028], [-0.08, 0.78, 0.22, 0.016], [-0.3, 1.0, 0.23, 0.01], [-0.58, 0.86, 0.22, 0.012], [-0.42, 0.36, 0.2, 0.028]], X.haut, S.licht);
      B.platte([[1.0, 0.07, 0.12, 0.02], [1.26, 0.2, 0.17, 0.014], [1.3, 0.26, 0.18, 0.01], [1.2, 0.22, 0.16, 0.014]], S.dunkel, S.warm);
      for (let k = 0; k < 3; k++) B.dreh([[0, 0.36 - k * 0.055], [0.05, 0.355 - k * 0.055], [0.068, 0.3 - k * 0.055]], 6, n => n < 1 ? S.warm : S.dunkel, -0.2 - k * 0.17, 0.2 - k * 0.025);
    });
    leuchten(B, 0.36, 1.22, 0.26);
    ausbau(B, b, { rohrY: 0.3, rohrX: 0.62, rohrL: 0.42, spitzeY: 0.52, spitzeX: 0.3, twY: 0.36, twX: -0.72, twR: 0.13, plattenY: 0.34, plattenX: 0.2, heck: -0.9 });
  });
  function biene() {
    const B = new Bau(); B.rumpf([[0.95, 0.1, 0.1, 0.08], [0.55, 0.36, 0.32, 0.24], [0.1, 0.42, 0.38, 0.28], [-0.35, 0.38, 0.34, 0.26], [-0.75, 0.2, 0.18, 0.14], [-1.2, 0.01, 0.01, 0.01]], 8, 1, k => k % 2 ? S.dunkel : S.lack); B.dreh([[0, 0.42], [0.09, 0.4], [0.16, 0.3]], 8, S.warm, 0.42, 0);
    B.doppelt(() => { B.platte([[0.3, 0.2, 0.22, 0.05], [0.42, 0.95, 0.3, 0.02], [0.05, 1.3, 0.3, 0.012], [-0.35, 0.95, 0.28, 0.02], [-0.18, 0.2, 0.22, 0.05]], X.haut, S.licht); }); return B.fertig();
  }
  function eigenmine() {
    const B = new Bau(); B.dreh([[0, 0.5], [0.22, 0.46], [0.4, 0.3], [0.5, 0.1], [0.5, -0.1], [0.4, -0.3], [0, -0.45]], 12, (k, j) => k === 0 ? X.cyan : k === 3 ? S.lack : S.mittel); B.kranz(4, () => { B.rumpf([[1.0, 0.03, 0.03, 0.03], [0.82, 0.07, 0.07, 0.07], [0.46, 0.1, 0.1, 0.1]], 6, 1, k => k ? S.hell : S.dunkel); }); return B.fertig();
  }

  // ---------- Gegner ----------
  function einsiedler() {                                    // kleiner Krebs; sein Haus ist ein gewöhnlicher Brocken und wird extra gezeichnet
    const B = new Bau(); B.rumpf([[0.72, 0.2, 0.13, 0.1], [0.45, 0.42, 0.26, 0.18], [0, 0.46, 0.3, 0.2], [-0.45, 0.3, 0.2, 0.16]], 8, 1.4, (k, j) => j < 4 ? (k % 2 ? X.schale2 : X.schale) : X.schale2);
    B.doppelt(() => {
      B.walze(0.17, 0.2, [[0.6, 0.035], [0.9, 0.035]], 6, X.schale2); B.kasten(0.95, 0.17, 0.2, 0.07, 0.07, 0.07, X.auge);
      B.platte([[0.4, 0.4, 0.02, 0.14], [0.62, 0.78, 0.02, 0.16], [1.0, 0.86, 0.02, 0.14], [1.42, 0.5, 0.02, 0.03], [1.02, 0.6, 0.02, 0.08], [0.66, 0.4, 0.02, 0.12]], X.schale, F.knochen); B.platte([[0.92, 0.56, 0, 0.09], [1.3, 0.36, 0, 0.025], [0.92, 0.38, 0, 0.07]], F.knochen, F.knochen);
      for (let k = 0; k < 3; k++) { const x = 0.12 - k * 0.24; B.platte([[x + 0.07, 0.4, 0.04, 0.07], [x - 0.02, 0.82, 0.08, 0.06], [x - 0.22, 1.12, -0.06, 0.015], [x - 0.12, 0.78, 0.06, 0.05], [x - 0.07, 0.38, 0.04, 0.07]], X.schale2, X.schale); }
    }); return B.fertig();
  }
  function schirmer() {                                      // Schirm mit sechs Rippen und einem Sender in der Mitte
    const B = new Bau(); B.dreh([[0, 0.62], [0.12, 0.6], [0.2, 0.46]], 12, k => k < 1 ? X.cyan : F.haut); B.dreh([[0.2, 0.46], [0.5, 0.36], [0.82, 0.12], [0.9, 0], [0.8, -0.04], [0.4, 0.1], [0, 0.14]], 18, (k, j) => k < 2 ? (j % 3 === 0 ? X.cyan : j % 3 === 1 ? F.silber : F.haut2) : k === 2 ? X.cyan : F.haut);
    B.kranz(6, () => { B.platte([[0.86, -0.05, 0.03, 0.05], [1.22, 0, -0.02, 0.012], [0.86, 0.05, 0.03, 0.05]], F.silber, X.cyan); }); B.dreh([[0.16, 0.1], [0.14, -0.4], [0, -0.5]], 8, F.haut2); return B.fertig();
  }
  function zaun() {                                          // Pfosten des Laserzauns; die Spule zeigt nach vorn zum Partner
    const B = new Bau(); B.rumpf([[0.55, 0.14, 0.14, 0.12], [0.3, 0.3, 0.26, 0.2], [-0.3, 0.32, 0.28, 0.2], [-0.7, 0.16, 0.14, 0.1]], 6, 1.6, (k, j) => k === 1 && j < 3 ? F.haut2 : F.haut); for (let k = 0; k < 3; k++) B.walze(0, 0, [[0.6 + k * 0.16, 0.17 - k * 0.025], [0.69 + k * 0.16, 0.17 - k * 0.025]], 8, k % 2 ? F.kupfer : F.rosa); B.walze(0, 0, [[1.06, 0.06], [1.2, 0.09], [1.28, 0.02]], 8, F.rosa);
    B.doppelt(() => { B.platte([[0.2, 0.28, 0, 0.1], [0.1, 0.8, 0, 0.05], [-0.5, 1.0, 0, 0.015], [-0.42, 0.28, 0, 0.1]], F.haut2, F.rosa); }); B.dreh([[0, 0.34], [0.1, 0.32], [0.15, 0.22]], 8, F.rosa, -0.1, 0); return B.fertig();
  }

  // ---------- Der Sammler ----------
  function krebskopf() {
    const B = new Bau(); B.rumpf([[0.86, 0.26, 0.14, 0.12], [0.62, 0.52, 0.3, 0.2], [0.1, 0.68, 0.42, 0.26], [-0.45, 0.6, 0.38, 0.26], [-0.86, 0.36, 0.24, 0.2]], 12, 1.4, (k, j) => j < 6 ? (j === 2 || j === 3 ? (k % 2 ? X.schale2 : F.knochen) : k % 2 ? X.schale : X.schale2) : X.schale2);
    for (let k = 0; k < 4; k++) B.kasten(0.42 - k * 0.27, 0, 0.36 + (k === 1 || k === 2 ? 0.07 : 0), 0.022, 0.17, 0.035, X.auge);
    B.doppelt(() => {
      B.rumpf([[0.7, 0.05, 0.05, 0.05, 0.26, 0.24], [0.96, 0.05, 0.05, 0.05, 0.32, 0.36]], 6, 1, X.schale2); B.dreh([[0, 0.52], [0.08, 0.5], [0.12, 0.42], [0.1, 0.32], [0, 0.28]], 10, k => k < 2 ? X.auge : X.schale2, 1.0, 0.33);
      B.platte([[0.8, 0.06, 0, 0.12], [1.12, 0.12, -0.02, 0.05], [1.06, 0.26, 0, 0.05], [0.78, 0.3, 0, 0.12]], F.knochen, X.auge); B.platte([[0.5, 0.5, 0.12, 0.12], [0.2, 0.86, 0.1, 0.05], [-0.3, 0.92, 0.08, 0.03], [-0.5, 0.58, 0.12, 0.12]], X.schale, F.knochen);
      for (let k = 0; k < 3; k++) B.kasten(0.34 - k * 0.32, 0.36, 0.33 - k * 0.02, 0.06, 0.045, 0.05, F.knochen);
    }); return B.fertig();
  }
  function krebsleib() { const B = new Bau(); B.rumpf([[0.9, 0.5, 0.4, 0.3], [0.55, 0.66, 0.52, 0.4], [0.1, 0.62, 0.5, 0.38], [-0.35, 0.5, 0.42, 0.32, 0.08], [-0.75, 0.34, 0.3, 0.22, 0.22], [-1.05, 0.16, 0.14, 0.12, 0.4], [-1.2, 0.04, 0.04, 0.04, 0.52]], 12, 1, (k, j) => j === 2 || j === 3 ? (k % 2 ? X.schale2 : F.knochen) : k % 2 ? X.weich : X.weich2); for (let k = 0; k < 3; k++) B.kasten(0.5 - k * 0.42, k * 0.05, 0.53 - k * 0.035, 0.03, 0.15 - k * 0.02, 0.03, X.auge); return B.fertig(); }
  function krebsbein() { const B = new Bau(); B.rumpf([[0.2, 0.09, 0.09, 0.08, 0, 0], [0.62, 0.075, 0.08, 0.07, 0, 0.3], [0.74, 0.085, 0.09, 0.08, 0, 0.32], [1.1, 0.05, 0.05, 0.05, 0, 0.08], [1.5, 0.006, 0.006, 0.006, 0, -0.3]], 6, 1.2, k => k === 1 ? F.knochen : k % 2 ? X.schale2 : X.schale); return B.fertig(); }
  function krebsarm() { const B = new Bau(); B.rumpf([[1, 0.42, 0.42, 0.4], [0.6, 0.62, 0.6, 0.5], [-0.6, 0.62, 0.6, 0.5], [-1, 0.42, 0.42, 0.4]], 8, 1.3, (k, j) => k === 1 && j < 4 ? X.schale : X.schale2); return B.fertig(); }
  function krebsschere() {                                   // eine Hälfte; die andere ist dieselbe, um die Längsachse gedreht
    const B = new Bau(); B.platte([[-0.62, -0.06, 0, 0.5], [-0.42, 0.44, 0, 0.5], [0.12, 0.7, 0, 0.44], [0.78, 0.6, 0, 0.3], [1.5, 0.06, 0, 0.04], [0.92, 0.2, 0, 0.2], [0.3, 0.1, 0, 0.36]], X.schale, F.knochen); B.platte([[-0.3, 0.3, 0.24, 0.1], [0.12, 0.56, 0.22, 0.1], [0.66, 0.5, 0.15, 0.08], [0.3, 0.3, 0.2, 0.1]], X.schale2, X.schale2);
    for (let k = 0; k < 3; k++) B.platte([[0.38 + k * 0.24, 0.15 + k * 0.015, 0, 0.16 - k * 0.04], [0.52 + k * 0.24, 0.02, 0, 0.03], [0.62 + k * 0.24, 0.17 + k * 0.015, 0, 0.14 - k * 0.04]], F.knochen, F.knochen); return B.fertig();
  }

  // ---------- Der Wärter ----------
  function waerterRing() { const B = new Bau(); B.dreh([[0.93, 0.035], [0.96, 0.06], [1.02, 0.055], [1.045, 0], [1.02, -0.055], [0.96, -0.06], [0.93, -0.035], [0.93, 0.035]], 48, (k, j) => k === 6 ? (j % 4 === 0 ? X.lampe : X.messing) : k === 1 && j % 8 === 0 ? X.lampe : j % 8 < 4 ? X.messing : S.mittel); return B.fertig(); }
  function waerterLampe() {                                  // Linse aus geschliffenen Ringen, in der Mitte das Licht
    const B = new Bau(); B.dreh([[0, 0.72], [0.2, 0.7], [0.27, 0.62]], 28, k => k < 1 ? X.lampe : X.messing); let r = 0.27, z = 0.62; for (let i = 0; i < 4; i++) { const r2 = r + 0.13, z2 = z - 0.05 - i * 0.05; B.dreh([[r, z], [r2 - 0.03, z2 + 0.05], [r2, z2]], 28, k => k ? X.messing : i % 2 ? X.lampe : S.glas); r = r2; z = z2; }
    B.dreh([[r, z], [0.95, 0.08], [1, 0], [0.95, -0.12], [0.6, -0.5], [0, -0.6]], 28, (k, j) => k === 0 ? (j % 7 < 4 ? S.mittel : X.messing) : k === 1 ? X.lampe : F.haut); B.kranz(8, () => { B.kasten(0.98, 0, 0, 0.1, 0.07, 0.09, X.messing); }); return B.fertig();
  }
  function waerterSpiegel() {                                // Hohlspiegel, die blanke Seite schaut nach innen zur Lampe (-x)
    const B = new Bau(), u = [], n = 6; for (let i = 0; i <= n; i++) { const w = (i / n - 0.5) * 1.9; u.push([-0.2 + 0.62 * (1 - W.cos(w)) * -1 + 0.1, W.sin(w) * 0.98]); }
    for (let i = 0; i < n; i++) { const a = u[i], b = u[i + 1]; B.ringe([[[a[0] - 0.05, a[1], -0.42], [a[0] + 0.06, a[1], -0.42], [a[0] + 0.06, a[1], 0.42], [a[0] - 0.05, a[1], 0.42]], [[b[0] - 0.05, b[1], -0.42], [b[0] + 0.06, b[1], -0.42], [b[0] + 0.06, b[1], 0.42], [b[0] - 0.05, b[1], 0.42]]], (k, j) => j === 3 ? X.lampe : j === 2 ? X.spiegel : X.messing); }
    B.rumpf([[0.5, 0.12, 0.12, 0.12], [0.25, 0.24, 0.22, 0.2], [-0.08, 0.3, 0.26, 0.24]], 8, 1.6, F.haut2); B.dreh([[0, 0.34], [0.1, 0.32], [0.14, 0.22]], 10, X.lampe, 0.2, 0); return B.fertig();
  }

  // ---------- Zwischenlevel ----------
  function birne() {                                         // Eisenkugel mit Warnstreifen
    const B = new Bau(), p = []; for (let i = 0; i <= 12; i++) { const w = i / 12 * W.PI; p.push([W.sin(w) * 0.98, W.cos(w) * 0.98]); } B.dreh(p, 24, (k, j) => k === 5 || k === 6 ? (W.floor((j + k) / 2) % 2 ? X.gelb : S.dunkel) : k % 4 === 0 ? S.mittel : S.dunkel);
    B.kranz(8, () => { B.kasten(0.68, 0, 0.7, 0.06, 0.06, 0.05, S.rohr); }); B.dreh([[0.12, 1.1], [0.2, 1.06], [0.22, 0.94]], 10, S.rohr); return B.fertig();
  }
  function glied() { const B = new Bau(); B.doppelt(() => { B.kasten(0, 0.42, 0, 0.75, 0.16, 0.16, S.rohr); }); for (const x of [-0.8, 0.8]) B.kasten(x, 0, 0, 0.16, 0.5, 0.16, S.rohr); return B.fertig(); }
  function pylon() { const B = new Bau(); B.dreh([[0, 0.95], [0.2, 0.9], [0.3, 0.72]], 6, X.farbig); B.dreh([[0.3, 0.72], [0.44, 0.6], [0.52, 0.2], [0.8, 0.05], [0.8, -0.2], [0.4, -0.5], [0, -0.6]], 6, k => k === 3 ? X.farbig : k % 2 ? S.mittel : S.hell); B.kranz(3, () => { B.platte([[0.7, -0.09, 0, 0.14], [1.2, 0, -0.05, 0.03], [0.7, 0.09, 0, 0.14]], S.lack, S.dunkel); }); return B.fertig(); }

  Object.assign(A.Formen, { biene, eigenmine, einsiedler, schirmer, zaun, krebskopf, krebsleib, krebsbein, krebsarm, krebsschere, waerterRing, waerterLampe, waerterSpiegel, birne, glied, pylon });
  A.Formen.NEU = ["biene", "eigenmine", "einsiedler", "schirmer", "zaun", "krebskopf", "krebsleib", "krebsbein", "krebsarm", "krebsschere", "waerterRing", "waerterLampe", "waerterSpiegel", "birne", "glied", "pylon"];
})(window.AST);
