// gl_figuren2.js — weitere Figuren fuer die 3D-Ansicht: Bocksknecht, Pechbock, Zinswicht und Buettel (gegner3.js), zwei Zwischenstufen
// des Ambros, Walburga, Marthe, Utz, die Kinder, der Kater, Margits Kreuz und die Stuecke der Nebenaufgaben (aufgaben.js).
// Baut auf den Bausteinen aus gl_figuren.js auf: Figuren schauen nach +z, links ist +x, Hoehe in Kacheln, k = Gelenk.
"use strict";
(function () {
  const L = G3.LAGE, S = L.stoff, B = G3.bauteile, { BAU, HALT, BREIT, RIG, mensch, platten, R, gang, sturz, lerp, weich } = B, { W, RU, KO, OL, UL, OR, UR, BL, KL, BR, KR, WA, NE, RO } = B.G;
  const holz = k => ({ f: "#6e4c2c", l: L.holz, k: k || 0 }), eisen = k => ({ f: "#8b8f9a", g: 0.8, k: k || 0 }), papier = k => ({ f: "#dccb9e", k: k || 0 });
  // Kette aus einzelnen Gliedern zwischen zwei Punkten
  function kette(n, a, b, k, f) { const l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), m = Math.max(1, Math.round(l / 0.055)), o = { f: f || "#8b8f9a", g: 0.8, k: k || 0 }; for (let i = 0; i < m; i++) { const p = q => [a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q, a[2] + (b[2] - a[2]) * q]; n.kapsel(p((i + 0.1) / m), p((i + 0.9) / m), 0.017, 0.017, 5, o, i % 2 ? [1.25, 0.55] : [0.55, 1.25]); } }
  // Pfandzettel an einem Faden
  function zettel(n, x, y, z, k, s) { s = s || 1; n.kapsel([x, y + 0.05 * s, z], [x, y, z], 0.004, 0.004, 4, { f: "#5a4326", k: k }); n.kasten(x - 0.032 * s, y - 0.085 * s, z - 0.004, x + 0.032 * s, y, z + 0.004, papier(k)); for (let i = 0; i < 3; i++) n.kasten(x - 0.022 * s, y - (0.03 + i * 0.018) * s, z + 0.004, x + 0.02 * s, y - (0.024 + i * 0.018) * s, z + 0.006, { f: "#4a3420", k: k }); }

  // ---- Bocksknecht und Pechbock --------------------------------------------------------------------------------------------
  function ziege(n, o) {
    const b = 1.14, F = (k, s) => ({ f: o.fell, k: k, l: S, s: s || 1 }), D = (k, s) => ({ f: o.dunkel, k: k, l: S, s: s || 1 });
    mensch(n, { schwebt: true, haut: o.fell, hemd: o.fell, aermel: o.fell, unterarm: o.dunkel, hand: "#2a1f17", hose: o.fell, frisur: "glatze", breit: b, dick: 1.08, gesicht: { keins: 1 }, guertel: "#241810" });
    for (const [s, a, c] of [[1, BL, KL], [-1, BR, KR]]) {                                           // Keulen, Sprunggelenk nach hinten, Hufe
      n.kapsel([s * 0.09, 0.56, 0], [s * 0.108, 0.37, 0.05], 0.108, 0.078, 9, F(a)); n.kapsel([s * 0.108, 0.35, 0.05], [s * 0.108, 0.2, -0.075], 0.062, 0.04, 8, F(c, 0.9)); n.kapsel([s * 0.108, 0.2, -0.075], [s * 0.108, 0.07, 0.015], 0.037, 0.03, 7, D(c));
      n.rohr([s * 0.108, 0, 0.035], [s * 0.108, 0.085, 0.015], [[0, 0], [0, 0.055], [1, 0.036], [1, 0]], 8, { f: "#14100d", g: 0.45, k: c }); n.kasten(s * 0.108 - 0.004, 0, 0.06, s * 0.108 + 0.004, 0.06, 0.092, { f: "#050403", k: c });
      for (let i = 0; i < 8; i++) { const w = i / 8 * TAU; n.rohr([s * 0.1 + Math.cos(w) * 0.08, 0.48, 0.01 + Math.sin(w) * 0.085], [s * 0.105 + Math.cos(w) * 0.105, 0.33 - (i % 3) * 0.025, 0.02 + Math.sin(w) * 0.1], [[0, 0.045], [1, 0]], 4, i % 2 ? F(a, 0.85) : D(a)); }
    }
    for (let i = 0; i < 16; i++) { const w = i / 16 * TAU, r = 0.17 + (i % 2) * 0.02; n.rohr([Math.cos(w) * r * 0.8, 1.0, Math.sin(w) * r * 0.6], [Math.cos(w) * (r + 0.075), 0.86 - (i % 3) * 0.03, Math.sin(w) * (r + 0.02) * 0.85], [[0, 0.055], [1, 0]], 4, i % 3 ? F(RU, 0.92) : D(RU)); }      // Maehne
    n.kapsel([0, 1.12, 0.05], [0, 1.045, 0.235], 0.08, 0.052, 9, F(KO)); n.kugel(0, 1.04, 0.262, 0.052, 0.038, 0.034, D(KO), 8); n.kasten(-0.03, 1.0, 0.2, 0.03, 1.012, 0.285, { f: "#1a0c0a", k: KO }); n.kapsel([0, 1.0, 0.17], [0, 0.84, 0.2], 0.032, 0.005, 6, D(KO));      // Schnauze, Bart
    for (const s of [1, -1]) {
      n.kapsel([s * 0.09, 1.17, -0.01], [s * 0.25, 1.11, -0.04], 0.034, 0.008, 6, F(KO, 0.9), [1, 0.5]); n.kugel(s * 0.064, 1.158, 0.105, 0.021, 0.016, 0.013, { f: o.auge, e: 1, k: KO }, 7); n.kapsel([s * 0.028, 1.188, 0.108], [s * 0.1, 1.2, 0.07], 0.016, 0.011, 5, D(KO)); n.kugel(s * 0.022, 1.045, 0.292, 0.01, 0.008, 0.006, { f: "#080504", k: KO }, 5);
      let v = [s * 0.05, 1.22, 0.02]; const P = [[0.095, 1.335, -0.03], [0.16, 1.39, -0.13], [0.215, 1.35, -0.23], [0.24, 1.24, -0.265], [0.235, 1.15, -0.22]], m = s > 0 && o.gebrochen ? 2 : P.length;                                                                                    // Hoerner nach hinten gebogen
      for (let i = 0; i < m; i++) { const p = [s * P[i][0], P[i][1], P[i][2]]; n.kapsel(v, p, 0.04 - i * 0.0065, 0.0335 - i * 0.0065, 7, { f: o.horn, g: 0.3, k: KO, s: i % 2 ? 0.86 : 1 }); v = p; }
    }
    n.kapsel([0.17 * b, 0.97, 0.06], [-0.15, 0.66, 0.135], 0.018, 0.018, 5, { f: "#241810", k: RU }); n.kugel(0.02, 0.82, 0.155, 0.026, 0.026, 0.012, eisen(RU), 7); zettel(n, 0.1, 0.62, 0.145, W, 1.25);
  }
  BAU.bock = n => {
    ziege(n, { fell: "#7a5c3e", dunkel: "#46301d", horn: "#cfc3a0", auge: "#ffb23a" }); const x = -0.255 * 1.14, y = 0.5, z = 0.022;
    n.kapsel([x, y, z - 0.34], [x, y, z + 0.6], 0.018, 0.018, 7, holz(WA)); let v = [x, y - 0.02, z + 0.56]; for (let i = 0; i <= 8; i++) { const w = -1.35 + i * 0.36, p = [x, y + 0.15 + Math.sin(w) * 0.17, z + 0.62 + Math.cos(w) * 0.17]; n.kapsel(v, p, 0.034 * (1 - i / 10), 0.034 * (1 - (i + 1) / 10), 6, { f: "#c8ced8", g: 0.9, k: WA }, [0.3, 1]); v = p; } n.kapsel([x, y - 0.02, z + 0.6], [x, y - 0.12, z + 0.66], 0.02, 0.003, 5, { f: "#c8ced8", g: 0.9, k: WA });      // Hippe
  };
  function topf(n, x, y, z, s, k, glut) { n.rohr([x, y - 0.075 * s, z], [x, y + 0.075 * s, z], [[0, 0], [0, 0.05 * s], [0.35, 0.095 * s], [0.6, 0.095 * s], [0.85, 0.065 * s], [1, 0.075 * s], [1, 0.055 * s], [0.9, 0]], 10, { f: "#241a16", g: 0.45, k: k }); if (glut) n.kugel(x, y + 0.055 * s, z, 0.056 * s, 0.02 * s, 0.056 * s, { f: "#ff8a2a", e: 1, k: k }, 8); }
  BAU.pechbock = n => {
    ziege(n, { fell: "#443c3e", dunkel: "#211c1e", horn: "#8a4c3a", auge: "#ff7a2a", gebrochen: true }); topf(n, -0.255 * 1.14, 0.5, 0.12, 1.15, WA, true);
    n.rohr([0, 0.62, -0.23], [0, 0.93, -0.25], [[0, 0], [0, 0.12], [1, 0.16], [1, 0.13], [0.8, 0]], 10, { f: "#5a4024", k: RU, l: S }); for (let i = 0; i < 4; i++) { const w = i / 4 * TAU + 0.4; topf(n, Math.cos(w) * 0.08, 0.95, -0.25 + Math.sin(w) * 0.07, 0.72, RU, i % 2 === 0); }      // Kiepe mit Toepfen
    n.rohr([0, 0.3, 0.02], [0, 0.88, 0.02], [[0, 0.2, { k: RO }], [0.5, 0.185, { k: RU }], [1, 0.19, { k: RU }]], 14, { f: "#2a1d14", l: S, g: 0.2 }, [1.05, 0.78]);                                                                                                                      // Lederschuerze
  };
  // v.aus Ausholen (nah: Hieb, sonst: Ducken zum Sprung), v.sprung in der Luft
  HALT.bock = v => {
    gang(v, 0.95); R[RU][0] += 0.3; R[KO][0] = -0.28; R[OL][0] -= 0.5; R[UL][0] = -0.9; R[OR][0] = -0.6; R[UR][0] = -0.9; R[WA][0] = 0.5; const q = v.aus > 0 ? weich(v.aus) : 0;
    if (v.sprung) { R[W][0] = 0.25; R[OR][0] = -3.0; R[UR][0] = -0.3; R[OL][0] = -1.5; R[OL][2] = 0.5; R[BL][0] = -1.2; R[KL][0] = 1.5; R[BR][0] = 0.35; R[KR][0] = 0.9; R[RU][0] = 0.1; R[KO][0] = -0.35; }
    else if (q && v.nah) { R[RU][1] = lerp(0, -0.8, q); R[OR][0] = lerp(-0.6, -2.3, q); R[OR][1] = lerp(0, -0.6, q); R[UR][0] = -0.5; R[WA][0] = 0.9; }
    else if (q) { R[W][4] = -0.15 * q + Math.sin(v.t * 40) * 0.004 * q; R[BL][0] = R[BR][0] = -0.95 * q; R[KL][0] = R[KR][0] = 1.45 * q; R[RU][0] = 0.3 + 0.55 * q; R[KO][0] = -0.28 - 0.5 * q; R[OL][0] = 0.6 * q; R[OR][0] = 0.4 * q; }
    if (v.hieb >= 0) { const e = weich(v.hieb); R[RU][1] = lerp(-0.8, 0.8, e); R[OR][0] = -1.4; R[OR][1] = lerp(-0.6, 0.8, e); R[UR][0] = -0.2; R[WA][0] = 1.35; R[W][5] = 0.12 * e; }
    R[RU][0] -= v.zuck * 0.45; sturz(v);
  };
  HALT.pechbock = v => {
    gang(v, 0.9); R[RU][0] += 0.24; R[KO][0] = -0.22; R[OL][0] -= 0.35; R[UL][0] = -0.9; R[OR][0] = -0.55; R[UR][0] = -1.0; R[WA][0] = 1.5; const q = v.aus > 0 ? weich(v.aus) : 0;
    if (q) { R[OR][0] = lerp(-0.55, -3.3, q); R[UR][0] = lerp(-1.0, -0.7, q); R[RU][0] = lerp(0.24, -0.35, q); R[RU][1] = -0.5 * q; R[OL][0] = lerp(R[OL][0], -1.4, q); R[WA][0] = lerp(1.5, 3.2, q); } if (v.wurf > 0) { const e = weich(1 - v.wurf); R[OR][0] = lerp(-3.1, -0.7, e); R[UR][0] = -0.2; R[RU][0] = lerp(-0.3, 0.55, e); R[RU][1] = lerp(-0.5, 0.5, e); }
    R[RU][0] -= v.zuck * 0.45; sturz(v);
  };

  // ---- Zinswicht: klein, rot, grosse Ohren; mit Sack, sobald er etwas gestohlen hat --------------------------------------------------------
  BAU.wicht = (n, sack) => {
    const o = (k, f, s) => ({ f: f || "#b83c2a", k: k, g: 0.28, s: s || 1 }), d = "#762019";
    for (const [s, a, c] of [[1, BL, KL], [-1, BR, KR]]) { n.kapsel([s * 0.07, 0.54, 0], [s * 0.115, 0.34, 0.05], 0.05, 0.036, 7, o(a)); n.kapsel([s * 0.115, 0.32, 0.05], [s * 0.1, 0.07, -0.01], 0.032, 0.024, 7, o(c)); n.kugel(s * 0.105, 0.035, 0.065, 0.045, 0.034, 0.1, o(c, d), 8); for (let i = -1; i <= 1; i++) n.kapsel([s * 0.105 + i * 0.026, 0.03, 0.14], [s * 0.105 + i * 0.032, 0.012, 0.19], 0.011, 0.002, 4, { f: "#1c0c08", k: c }); }
    n.kugel(0, 0.68, 0, 0.15, 0.18, 0.13, o(RU), 11); n.kugel(0, 0.6, 0.05, 0.13, 0.115, 0.115, o(RU, "#cf6a48"), 10); n.rohr([0, 0.4, 0], [0, 0.58, 0], [[0, 0.13, { s: 0.7 }], [1, 0.13]], 9, { f: "#3a2a1c", l: S, k: W }, [1, 0.85]); zettel(n, 0.09, 0.57, 0.12, W, 1.1);
    for (const [s, a, c] of [[1, OL, UL], [-1, OR, UR]]) { n.kapsel([s * 0.15, 0.84, 0], [s * 0.235, 0.69, 0], 0.036, 0.03, 7, o(a)); n.kapsel([s * 0.24, 0.68, 0], [s * 0.25, 0.53, 0.02], 0.029, 0.024, 7, o(c)); n.kugel(s * 0.252, 0.49, 0.03, 0.034, 0.038, 0.036, o(c, d), 7); for (let i = -1; i <= 1; i++) n.kapsel([s * 0.252 + i * 0.018, 0.47, 0.045], [s * 0.25 + i * 0.03, 0.39, 0.075], 0.011, 0.002, 4, { f: "#1c0c08", k: c }); }
    n.kugel(0, 1.09, 0.02, 0.205, 0.185, 0.19, o(KO), 14); n.kugel(0, 1.0, 0.07, 0.15, 0.1, 0.14, o(KO, "#c24a34"), 10); n.kapsel([0, 1.07, 0.2], [0, 0.985, 0.33], 0.036, 0.013, 7, o(KO, d));                                                                                                       // Kopf, lange Nase
    for (const s of [1, -1]) {
      n.kapsel([s * 0.17, 1.11, 0], [s * 0.44, 1.25, -0.08], 0.075, 0.006, 7, o(KO, d), [1, 0.35]); n.kapsel([s * 0.18, 1.11, 0.015], [s * 0.38, 1.215, -0.05], 0.045, 0.004, 6, o(KO, "#d8795a"), [1, 0.35]); n.kapsel([s * 0.085, 1.24, 0.05], [s * 0.13, 1.38, 0.085], 0.032, 0.003, 6, { f: "#e6d8b4", g: 0.4, k: KO });
      n.kugel(s * 0.082, 1.12, 0.178, 0.05, 0.055, 0.032, { f: "#ffe25a", e: 0.75, k: KO }, 9); n.kugel(s * 0.075, 1.112, 0.207, 0.014, 0.034, 0.01, { f: "#120804", k: KO }, 6); n.kapsel([s * 0.03, 1.17, 0.2], [s * 0.14, 1.2, 0.15], 0.018, 0.012, 5, o(KO, d));
    }
    n.kasten(-0.1, 0.945, 0.17, 0.1, 0.972, 0.206, { f: "#1a0604", k: KO }); for (let i = 0; i < 6; i++) n.dreieck([-0.09 + i * 0.03, 0.972, 0.208], [-0.066 + i * 0.03, 0.972, 0.208], [-0.078 + i * 0.03, 0.946, 0.21], { f: "#efe6c8", k: KO });
    let v = [0, 0.52, -0.11]; for (let i = 1; i <= 6; i++) { const p = [Math.sin(i * 0.8) * 0.05, 0.5 + i * i * 0.012, -0.12 - i * 0.055]; n.kapsel(v, p, 0.026 - i * 0.003, 0.023 - i * 0.003, 5, o(W, d)); v = p; } n.kapsel(v, [v[0], v[1] + 0.1, v[2] - 0.05], 0.045, 0.002, 5, o(W, d), [1, 0.4]);                                                                                    // Schwanz mit Pfeilspitze
    if (sack) { n.kugel(-0.03, 0.82, -0.25, 0.19, 0.2, 0.17, { f: "#94713e", l: S, k: RU }, 12); n.kapsel([-0.03, 1.0, -0.2], [0.02, 1.08, -0.12], 0.05, 0.035, 7, { f: "#94713e", l: S, k: RU }); n.kapsel([-0.04, 0.99, -0.21], [0.03, 1.02, -0.16], 0.058, 0.058, 7, { f: "#5a3a1c", k: RU }, [1, 0.3]); for (let i = 0; i < 4; i++) n.kugel(-0.09 + i * 0.045, 1.04, -0.15 - (i % 2) * 0.03, 0.03, 0.01, 0.03, { f: "#e6b844", g: 0.9, e: 0.12, k: RU }, 6); }
  };
  BAU.wichtsack = n => BAU.wicht(n, true);
  HALT.wicht = v => {
    gang(v, 1.25); R[W][4] = Math.abs(Math.cos(v.ph)) * 0.09 * v.geh; R[RU][0] += 0.22; R[KO][0] = -0.2; R[KO][1] = Math.sin(v.t * 3 + v.id) * 0.3; R[OL][0] = -0.9 + Math.sin(v.ph) * 0.5 * v.geh; R[OR][0] = -0.9 - Math.sin(v.ph) * 0.5 * v.geh; const q = v.aus > 0 ? weich(v.aus) : 0;
    if (v.angst) { R[OL][0] = -2.7 + Math.sin(v.t * 17) * 0.3; R[OR][0] = -2.7 + Math.cos(v.t * 16) * 0.3; R[RU][0] = 0.35; R[KO][0] = -0.35; } else if (q) { R[W][4] = -0.1 * q; R[RU][0] = 0.22 + 0.4 * q; R[OL][0] = lerp(-0.9, 0.5, q); R[OR][0] = lerp(-0.9, 0.5, q); }
    if (v.hieb >= 0) { R[OL][0] = R[OR][0] = lerp(-2.4, -1.2, v.hieb); R[W][5] = 0.2; R[W][4] = 0.08; } R[RU][0] -= v.zuck * 0.6; sturz(v);
  };

  // ---- Der Buettel: Kapuze mit zwei Sehloechern, Schluessel, Kette ---------------------------------------------------------------------------------------
  BAU.buettel = n => {
    const b = 1.5; mensch(n, { haut: "#23282a", hemd: "#3b4246", aermel: "#3b4246", unterarm: "#93887a", hand: "#93887a", hose: "#22262a", stiefel: "#1b1919", breit: b, dick: 1.5, frisur: "glatze", gesicht: { keins: 1 }, robe: "#343b3f", robeU: 0.1, guertel: "#4a3620" });
    for (const [s, a, u] of [[1, OL, UL], [-1, OR, UR]]) { n.kugel(s * 0.31, 0.93, 0, 0.145, 0.125, 0.14, { f: "#5b626a", g: 0.8, k: a }, 12, -0.1, 1); for (let i = 0; i < 3; i++) n.rohr([s * (0.33 + i * 0.03), 1.0 - i * 0.03, -0.05 + i * 0.05], [s * (0.4 + i * 0.04), 1.13 - i * 0.05, -0.06 + i * 0.06], [[0, 0.026], [1, 0]], 5, { f: "#a7adb8", g: 0.85, k: a }); n.rohr([s * 0.372, 0.68, 0], [s * 0.38, 0.56, 0.01], [[0, 0.082], [1, 0.076], [1, 0.05]], 10, { f: "#5b626a", g: 0.75, k: u }); }
    n.rohr([0, 0.95, 0.01], [0, 1.62, -0.05], [[0, 0.23, { k: RU }], [0.12, 0.2, { k: RU }], [0.2, 0.155], [0.36, 0.15], [0.55, 0.105], [0.8, 0.05], [1, 0]], 14, { f: "#23282b", l: S, k: KO }, [1, 0.95]);                                                                                          // spitze Kapuze
    for (const s of [1, -1]) { n.kugel(s * 0.055, 1.165, 0.132, 0.03, 0.018, 0.016, { f: "#050607", k: KO }, 7); n.kugel(s * 0.055, 1.165, 0.142, 0.018, 0.01, 0.01, { f: "#7dffc0", e: 1, k: KO }, 7); } n.kapsel([0, 1.12, 0.145], [0, 0.98, 0.2], 0.004, 0.004, 4, { f: "#0b0d0e", k: KO });
    n.rohr([0, 0.965, 0], [0, 1.01, 0], [[0, 0.19], [0, 0.225], [1, 0.225], [1, 0.19]], 14, { f: "#6b717b", g: 0.8, k: RU }); kette(n, [0.17, 0.97, 0.13], [0, 0.83, 0.235], RU); kette(n, [-0.17, 0.97, 0.13], [0, 0.83, 0.235], RU); n.rohr([0, 0.78, 0.235], [0, 0.78, 0.25], [[0, 0.055], [1, 0.055], [1, 0.03], [0, 0.03]], 12, { f: "#c9a24a", g: 0.8, k: RU });
    n.rohr([0.24, 0.53, 0.16], [0.245, 0.53, 0.172], [[0, 0.075], [1, 0.075], [1, 0.06], [0, 0.06]], 14, { f: "#c9a24a", g: 0.8 }); for (let i = 0; i < 5; i++) { const x = 0.17 + i * 0.035; n.kapsel([x, 0.46, 0.18], [x + (i - 2) * 0.012, 0.31 - (i % 2) * 0.03, 0.2], 0.009, 0.009, 5, { f: "#c9a24a", g: 0.8 }); n.kasten(x + (i - 2) * 0.012, 0.3 - (i % 2) * 0.03, 0.193, x + (i - 2) * 0.012 + 0.035, 0.33 - (i % 2) * 0.03, 0.207, { f: "#c9a24a", g: 0.8 }); }     // Schluesselring
    n.kasten(-0.3, 0.42, 0.14, -0.12, 0.62, 0.2, { f: "#4a2016", l: S }); n.kasten(-0.295, 0.43, 0.15, -0.115, 0.61, 0.19, papier()); for (let i = 0; i < 6; i++) zettel(n, -0.2 + i * 0.08, 0.72 - (i % 2) * 0.05, -0.215, RU, 1.2);                                                                                             // Pfandbuch, Zettel am Ruecken
    const x = -0.255 * b, y = 0.5, z = 0.022; kette(n, [x, y - 0.03, z], [x, y - 0.2, z + 0.02], WA); kette(n, [x, y - 0.03, z + 0.02], [x + 0.06, y - 0.15, z + 0.06], WA); let v = null; for (let i = 0; i <= 7; i++) { const w = -1.2 + i * 0.55, p = [x, y - 0.27 + Math.sin(w) * 0.055, z + 0.02 + Math.cos(w) * 0.055]; if (v) n.kapsel(v, p, 0.018, i > 5 ? 0.003 : 0.018, 5, eisen(WA)); v = p; }      // aufgewickelte Kette mit Haken
  };
  HALT.buettel = v => {
    gang(v, 0.7); R[RU][0] += 0.12; R[OL][2] = 0.3; R[OR][2] = -0.3; R[UL][0] = R[UR][0] = -0.55; const q = v.aus > 0 ? weich(v.aus) : 0;
    if (v.wirft) { R[OR][0] = -1.5; R[UR][0] = -0.05; R[OR][2] = 0; R[RU][1] = 0.45; R[RU][0] = 0.3; R[W][5] = 0.1; }
    else if (v.zieht) { const p = Math.sin(v.t * 11); R[RU][0] = -0.28; R[OR][0] = -1.3 + p * 0.35; R[OL][0] = -1.3 - p * 0.35; R[UR][0] = -0.6 - p * 0.4; R[UL][0] = -0.6 + p * 0.4; R[OR][2] = R[OL][2] = 0; R[W][5] = -0.1; }
    else if (v.stampft) { const e = Math.min(1, q * 1.15), h = e > 0.92 ? (1 - e) * 12 : e; R[BR][0] = -1.35 * h; R[KR][0] = 1.35 * h; R[RU][0] = 0.12 - 0.3 * h; R[OL][0] = R[OR][0] = -0.9 * h; R[OL][2] = 0.9 * h; R[OR][2] = -0.9 * h; }
    else if (q && v.nah) { R[OR][0] = lerp(-0.2, -2.9, q); R[OL][0] = lerp(-0.2, -2.7, q); R[RU][0] = lerp(0.12, -0.28, q); }
    else if (q) { R[OR][0] = -2.75; R[OR][1] = Math.sin(v.t * 12) * 0.45; R[OR][2] = -0.3 + Math.cos(v.t * 12) * 0.3; R[UR][0] = -0.5; R[OL][0] = -0.9 * q; R[RU][1] = -0.35 * q; }                                      // laesst die Kette kreisen
    if (v.hieb >= 0) { R[OR][0] = lerp(-2.8, -0.5, v.hieb); R[OL][0] = R[OR][0]; R[RU][0] = 0.55; } if (v.unten) { R[RU][0] = 0.5; R[RU][2] = Math.sin(v.t * 5) * 0.14; R[KO][0] = 0.35; R[OL][0] = R[OR][0] = -0.15; R[W][4] = -0.04; } R[RU][0] -= v.zuck * 0.2; sturz(v);
  };
  BREIT.bock = BREIT.pechbock = 1.14; BREIT.buettel = 1.5;
  BAU.kettenglied = n => { const o = eisen(); for (const s of [1, -1]) n.kapsel([s * 0.038, 0, -0.07], [s * 0.038, 0, 0.07], 0.016, 0.016, 5, o); for (const s of [1, -1]) { n.kapsel([-0.038, 0, s * 0.07], [0, 0, s * 0.098], 0.016, 0.016, 5, o); n.kapsel([0.038, 0, s * 0.07], [0, 0, s * 0.098], 0.016, 0.016, 5, o); } };
  BAU.kettenhaken = n => { let v = [0, 0, -0.1]; for (let i = 0; i <= 8; i++) { const w = -1.5 + i * 0.5, p = [0, 0.09 + Math.sin(w) * 0.09, 0.08 + Math.cos(w) * 0.09]; n.kapsel(v, p, 0.026 - i * 0.002, i > 7 ? 0.002 : 0.026 - i * 0.002, 6, eisen()); v = p; } };

  // ---- Ambros dazwischen: 12 = die linke Hand schwarz, Hornansaetze (zweite Treppe); 4 = die Endgestalt mit neun Lichtern im Geweih -------------------------
  BAU.ambros12 = n => {
    BAU.ambros1(n, false); const D = k => ({ f: "#0b0810", g: 0.45, k: k });
    n.kapsel([0.244, 0.71, 0], [0.256, 0.54, 0.016], 0.054, 0.046, 9, D(UL)); n.kugel(0.257, 0.495, 0.024, 0.05, 0.06, 0.055, D(UL), 9); for (let i = 0; i < 4; i++) n.kapsel([0.257 + (i - 1.5) * 0.02, 0.46, 0.035], [0.257 + (i - 1.5) * 0.036, 0.33, 0.075], 0.012, 0.002, 5, D(UL));
    for (const s of [1, -1]) { n.kapsel([s * 0.06, 1.235, 0.03], [s * 0.095, 1.33, 0.02], 0.026, 0.006, 6, D(KO)); n.kugel(s * 0.04, 1.145, 0.112, 0.015, 0.012, 0.008, { f: "#b85cff", e: 0.95, k: KO }, 6); } for (let i = 0; i < 5; i++) n.kapsel([0.06 + i * 0.012, 0.98 - i * 0.02, 0.05], [0.1 + i * 0.02, 1.1 - i * 0.03, 0.09], 0.005, 0.003, 4, { f: "#2a1638", k: i < 2 ? KO : RU });
  };
  G3.geweihLichter = [];                                 // Spitzen des Geweihs: dort zeichnet gl_welt.js die Flammen
  BAU.ambros4 = n => {
    BAU.ambros3(n); const g = { f: "#241a2a", k: KO, g: 0.5 }, D = k => ({ f: "#0c0812", g: 0.4, k: k }); G3.geweihLichter = [];
    const licht = (x, y, z) => { n.rohr([x, y - 0.02, z], [x, y + 0.07, z], [[0, 0.02], [0.2, 0.018], [1, 0.015], [1, 0]], 7, { f: "#b8a884", e: 0.03, k: KO }); G3.geweihLichter.push([x, y + 0.07, z]); };
    for (const s of [1, -1]) {                             // Geweih weiter ausgebaut, vier Lichter je Seite
      const a = [s * 0.36, 1.78, 0.06], b = [s * 0.52, 1.96, 0.04], c = [s * 0.74, 2.06, 0.0]; n.kapsel(a, b, 0.026, 0.02, 6, g); n.kapsel(b, c, 0.02, 0.012, 6, g); n.kapsel(b, [s * 0.5, 2.16, 0.1], 0.016, 0.01, 5, g); n.kapsel([s * 0.32, 1.58, 0], [s * 0.56, 1.66, -0.02], 0.022, 0.01, 5, g); n.kapsel(a, [s * 0.3, 1.96, 0.12], 0.016, 0.01, 5, g);
      licht(c[0], c[1], c[2]); licht(s * 0.5, 2.16, 0.1); licht(s * 0.56, 1.66, -0.02); licht(s * 0.3, 1.96, 0.12);
      n.tuch(9, 7, (u, v) => { const w = 0.16 + u * 0.95, zack = v > 0.8 ? Math.abs(Math.sin(u * 15)) * 0.16 : 0; return [s * w, 1.04 + Math.sin(u * 2.2) * 0.34 - v * (0.72 - u * 0.22) + zack, -0.1 - u * 0.2 - Math.sin(v * 3) * 0.07]; }, { f: "#191020", k: RU, l: S }, true);        // zerfetzte Schwingen
      for (let i = 0; i < 4; i++) { const u = 0.25 + i * 0.25; n.kapsel([s * 0.16, 1.04, -0.09], [s * (0.16 + u * 0.95), 1.04 + Math.sin(u * 2.2) * 0.34 - (0.5 - u * 0.15) * (i < 3 ? 1 : 0), -0.11 - u * 0.2], 0.03, 0.008, 6, D(RU)); }
      n.kugel(s * 0.27, 0.95, 0, 0.13, 0.12, 0.13, D(s > 0 ? OL : OR), 10); for (let i = 0; i < 3; i++) n.rohr([s * (0.27 + i * 0.03), 1.02 - i * 0.03, -0.04 + i * 0.04], [s * (0.36 + i * 0.05), 1.2 - i * 0.06, -0.08 + i * 0.05], [[0, 0.034], [1, 0]], 5, g);
      n.kasten(s * 0.07 - 0.035, 0.3, 0.165, s * 0.07 + 0.035, 0.9, 0.178, { f: "#4a2466", k: RU, l: S });              // was von der Stola blieb
      kette(n, [s * 0.34, 0.92, 0.08], [s * -0.05, 0.6, 0.2], RU); zettel(n, s * 0.2, 0.74, 0.17, RU, 1.3); zettel(n, s * 0.28, 0.82, 0.13, RU, 1.1);
    }
    n.kapsel([0, 1.27, -0.01], [0, 1.52, 0.02], 0.03, 0.014, 6, g); licht(0, 1.52, 0.02);
    n.kugel(0, 0.82, 0.135, 0.09, 0.13, 0.035, { f: "#ff5a20", e: 0.85, k: RU }, 10); for (let i = 0; i < 5; i++) for (const s of [1, -1]) n.kapsel([0, 0.71 + i * 0.052, 0.185], [s * 0.15, 0.73 + i * 0.052, 0.13], 0.013, 0.009, 5, { f: "#1a121e", g: 0.4, k: RU });                  // gluehende Brust hinter Rippen
  };
  BREIT.ambros4 = 1.35;

  // ---- Leute ---------------------------------------------------------------------------------------------------------------------------------------------------------------------
  function hut(n, f, krempe, hoch) { n.rohr([0, 1.185, -0.005], [0, 1.2, -0.005], [[0, 0.1], [0, krempe], [1, krempe], [1, 0.1]], 18, { f: f, k: KO, l: S }, [1, 1.05]); n.rohr([0, 1.19, -0.01], [0, 1.19 + hoch, -0.02], [[0, 0.118], [0.7, 0.104], [1, 0.07], [1, 0]], 14, { f: f, k: KO, l: S }, [1, 1.08]); n.rohr([0, 1.2, -0.01], [0, 1.225, -0.01], [[0, 0.12], [1, 0.118]], 14, { f: "#241a12", k: KO }, [1, 1.08]); }
  function schuerze(n, f) { n.tuch(7, 8, (u, v) => { const a = (u - 0.5) * 1.5, r = 0.165 + v * 0.1; return [-Math.sin(a) * r * 1.05, 0.7 - v * 0.56, Math.cos(a) * r * 0.86 + 0.012, v < 0.2 ? RU : RO]; }, { f: f, l: S }, true); }
  BAU.walburga = n => {
    mensch(n, { haut: "#cf9a72", haar: "#7a3f20", frisur: "zopf", hemd: "#55643f", aermel: "#d8cba8", hose: "#3a2f28", robe: "#842f26", robeU: 0.07, breit: 1.03, dick: 1.06, guertel: "#3a2818" }); schuerze(n, "#d9c9a0"); hut(n, "#4c3a28", 0.24, 0.15); n.kapsel([0.09, 1.23, 0.03], [0.2, 1.4, -0.08], 0.012, 0.002, 5, { f: "#e8e0d0", k: KO }, [1, 0.3]);
    for (const s of [1, -1]) n.kapsel([s * 0.12, 0.985, -0.02], [s * 0.115, 0.72, 0.125], 0.018, 0.018, 5, { f: "#4a321c", k: RU }); n.rohr([0, 0.94, 0], [0, 1.0, 0], [[0, 0.15], [0.5, 0.125], [1, 0.08]], 12, { f: "#c9a24a", l: S, k: RU }, [1, 0.8]); n.kugel(0.17, 0.52, 0.1, 0.055, 0.065, 0.04, { f: "#7a5a34", l: S }, 8); n.kapsel([0.17, 0.57, 0.1], [0.16, 0.63, 0.1], 0.012, 0.012, 5, { f: "#4a321c" });
  };
  BAU.marthe = n => {
    mensch(n, { haut: "#d3ab86", haar: "#8d8578", frisur: "glatze", hemd: "#5d646c", aermel: "#5d646c", hose: "#33363a", robe: "#4b5259", breit: 0.94, guertel: "#2c2420" }); schuerze(n, "#8b8270");
    n.tuch(12, 8, (u, v) => { const a = (u - 0.5) * 4.6, w = v * 1.85 - 0.15, r = 0.132, c = Math.sin(Math.max(0.02, w)) * r * (1 + v * 0.18); return [Math.sin(a) * c, 1.135 + Math.cos(w) * 0.146 - v * 0.03, -Math.cos(a) * c - 0.004]; }, { f: "#9a8a68", k: KO, l: S }, true); n.kapsel([0, 1.0, 0.085], [0.02, 0.93, 0.11], 0.024, 0.01, 6, { f: "#9a8a68", k: RU, l: S });
    const x = -0.245; n.kapsel([x, 0.2, 0.08], [x, 0.86, 0.06], 0.016, 0.016, 6, holz(W)); n.kapsel([x - 0.05, 0.86, 0.06], [x + 0.05, 0.86, 0.06], 0.015, 0.015, 5, holz(W)); n.mit(q => { q.kasten(-0.075, -0.2, -0.008, 0.075, 0.02, 0.008, { f: "#7f8590", g: 0.75, k: W }); }, m => G3.M.schiebe(m, x, 0.2, 0.085));
  };
  BAU.utz = n => {
    mensch(n, { haut: "#d0a07a", haar: "#a9a498", bart: "#b0ab9e", frisur: "kurz", hemd: "#404a60", aermel: "#404a60", hose: "#2c2b30", robe: "#3b4559", robeU: 0.16, breit: 1.06, dick: 1.04, stiefel: "#241c16", guertel: "#5a4326", umhang: "#2e3648", umhangL: 0.7 }); hut(n, "#25252b", 0.19, 0.13);
    const x = -0.262; n.kapsel([x, 0.02, 0.07], [x, 1.62, 0.05], 0.017, 0.017, 7, holz(W)); n.rohr([x, 1.6, 0.05], [x, 1.88, 0.05], [[0, 0.02], [0.2, 0.04], [1, 0]], 6, { f: "#c2c9d6", g: 0.9 }, [1, 0.35]); n.kasten(x - 0.13, 1.5, 0.045, x - 0.01, 1.64, 0.055, { f: "#c2c9d6", g: 0.9 });       // Hellebarde
    const lx = 0.262, ly = 0.36, lz = 0.04, e = { f: "#3a2f22", g: 0.6, k: NE }; n.rohr([lx, ly - 0.075, lz], [lx, ly - 0.055, lz], [[0, 0], [0, 0.055], [1, 0.05], [1, 0]], 8, e); n.kugel(lx, ly, lz, 0.042, 0.056, 0.042, { f: "#ffdf9a", e: 1, k: NE }, 9); n.rohr([lx, ly + 0.055, lz], [lx, ly + 0.11, lz], [[0, 0.06], [0.4, 0.045], [1, 0.008]], 8, e); n.kapsel([lx, ly + 0.1, lz], [lx, 0.5, lz], 0.006, 0.006, 5, e); for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + 0.78; n.kapsel([lx + Math.cos(a) * 0.05, ly - 0.06, lz + Math.sin(a) * 0.05], [lx + Math.cos(a) * 0.045, ly + 0.06, lz + Math.sin(a) * 0.045], 0.006, 0.006, 4, e); }
  };
  BAU.kind1 = n => mensch(n, { haut: "#e2bc98", haar: "#c89a54", frisur: "zoepfe", hemd: "#7a8aa0", aermel: "#d8cfb8", hose: "#5a4a3a", robe: "#7a8aa0", robeU: 0.22, breit: 0.95, dick: 0.95 });
  BAU.kind2 = n => mensch(n, { haut: "#dcb48e", haar: "#4a3220", frisur: "kurz", hemd: "#5f6f43", aermel: "#5f6f43", hose: "#54452f", stiefel: "#3a2718", breit: 0.95, dick: 0.95 });
  BAU.kind3 = n => mensch(n, { haut: "#e0b892", haar: "#8a5a32", frisur: "zopf", hemd: "#8c4a44", aermel: "#cdbf9e", hose: "#5a4a3a", robe: "#6b4038", robeU: 0.2, breit: 0.95, dick: 0.95 });
  BREIT.walburga = 1.03; BREIT.marthe = 0.94; BREIT.utz = 1.06; BREIT.kind1 = BREIT.kind2 = BREIT.kind3 = 0.95;

  // ---- Kater Muckerl: Koerper, Kopf (1), Schwanz (2) --------------------------------------------------------------------------------------------------------------------------
  RIG.kater = { eltern: [-1, 0, 0], piv: [[0, 0, 0], [0, 0.3, 0.09], [0, 0.06, -0.14]] };
  BAU.kater = n => {
    const f = "#80808a", d = "#4c4c55", o = (k, c) => ({ f: c || f, k: k, l: S }); n.kugel(0, 0.13, -0.05, 0.13, 0.13, 0.14, o(0), 11); n.kapsel([0, 0.14, -0.02], [0, 0.27, 0.06], 0.1, 0.075, 9, o(0)); n.kugel(0, 0.17, 0.09, 0.05, 0.075, 0.035, o(0, "#d8d4cc"), 8);
    for (const s of [1, -1]) { n.kapsel([s * 0.045, 0.16, 0.08], [s * 0.045, 0.03, 0.11], 0.028, 0.024, 7, o(0)); n.kugel(s * 0.045, 0.02, 0.125, 0.026, 0.02, 0.036, o(0, "#d8d4cc"), 7); n.kugel(s * 0.085, 0.05, -0.02, 0.05, 0.05, 0.085, o(0), 8); }
    for (let i = 0; i < 4; i++) n.kapsel([-0.09, 0.2 - i * 0.045, -0.06 - i * 0.02], [0.09, 0.2 - i * 0.045, -0.06 - i * 0.02], 0.014, 0.014, 5, o(0, d)); n.kugel(0, 0.36, 0.11, 0.085, 0.075, 0.075, o(1), 11); n.kugel(0, 0.335, 0.17, 0.04, 0.03, 0.03, o(1, "#d8d4cc"), 8); n.kugel(0, 0.35, 0.198, 0.012, 0.009, 0.008, { f: "#c07a74", k: 1 }, 6);
    for (const s of [1, -1]) { n.rohr([s * 0.05, 0.41, 0.1], [s * 0.068, s > 0 ? 0.49 : 0.445, 0.095], [[0, 0.035], [1, s > 0 ? 0 : 0.02], [1, 0]], 5, o(1), [1, 0.5]); n.kugel(s * 0.036, 0.372, 0.172, 0.015, 0.015, 0.01, { f: "#e8d84a", e: 0.5, k: 1 }, 7); n.kugel(s * 0.036, 0.372, 0.181, 0.004, 0.012, 0.004, { f: "#100c06", k: 1 }, 5); for (let i = 0; i < 2; i++) n.kapsel([s * 0.03, 0.335, 0.185], [s * 0.12, 0.33 + i * 0.02, 0.18], 0.0025, 0.001, 3, { f: "#e8e4dc", k: 1 }); }
    let v = [0, 0.05, -0.16]; for (let i = 1; i <= 7; i++) { const w = i * 0.36, p = [Math.sin(w) * 0.16, 0.05 + i * i * 0.0035, -0.17 - Math.cos(w * 0.6) * 0.04 + i * 0.012]; n.kapsel(v, p, 0.03, 0.029, 6, o(2, i > 5 ? d : f)); v = p; }
  };

  // ---- Margits Kreuz und die Stuecke der Nebenaufgaben ----------------------------------------------------------------------------------------------------------------------------------
  function kreuz(n) { n.kasten(-0.045, 0, -0.03, 0.045, 0.95, 0.03, { l: L.holz, f: [150, 125, 100] }, "u"); n.kasten(-0.27, 0.62, -0.028, 0.27, 0.71, 0.028, { l: L.holz, f: [150, 125, 100] }); n.kugel(0, 0.02, 0.05, 0.3, 0.07, 0.24, { f: [120, 105, 90], l: L.weg }, 10); }
  BAU.grab = n => { kreuz(n); for (const s of [1, -1]) n.kugel(s * 0.1, 0.52, 0.032, 0.012, 0.012, 0.006, { f: "#1a1614" }, 6); };
  function namenstafel(n) { n.kasten(-0.27, -0.09, -0.015, 0.27, 0.09, 0.015, { l: L.holz, f: [235, 190, 140] }); for (let i = 0; i < 6; i++) n.kapsel([-0.21 + i * 0.05, -0.035, 0.018], [-0.2 + i * 0.05, 0.025, 0.018], 0.007, 0.007, 4, { f: "#3a2412" }); n.kapsel([-0.21, -0.055, 0.017], [0.08, -0.055, 0.017], 0.004, 0.004, 4, { f: "#3a2412" }); n.kugel(0.18, 0.0, 0.02, 0.04, 0.03, 0.012, { f: "#8a6a48" }, 8); n.kugel(0.165, -0.005, 0.026, 0.022, 0.02, 0.01, { f: "#c8502a" }, 7); n.kapsel([0.215, 0.012, 0.02], [0.24, 0.016, 0.02], 0.007, 0.002, 4, { f: "#2a1c12" }); }
  BAU.grabtafel = n => { kreuz(n); n.mit(namenstafel, m => G3.M.schiebe(m, 0, 0.5, 0.045)); for (let i = 0; i < 9; i++) n.kapsel([-0.2 + i * 0.05, 0.08, 0.2], [-0.24 + i * 0.06, 0.1, 0.32], 0.022, 0.004, 4, { f: "#2f5a38" }); n.rohr([0.24, 0.04, 0.2], [0.24, 0.17, 0.2], [[0, 0.03], [0.9, 0.028], [1, 0]], 8, { f: "#e9dcb6", e: 0.15 }); };
  BAU.tafel = n => { n.mit(namenstafel, m => { G3.M.schiebe(m, 0, 0.16, 0); G3.M.drehX(m, -0.32); G3.M.drehZ(m, 0.12); G3.M.mass(m, 1.25, 1.25, 1.25); }); for (let i = 0; i < 5; i++) G3.teile.schaedel(n, -0.36 + i * 0.18 + (i % 2) * 0.03, 0.0, -0.2 - (i % 2) * 0.06, 1.05, (i - 2) * 0.3); };
  BAU.briefe = n => { for (let i = 0; i < 6; i++) n.block(Math.sin(i * 2) * 0.02, 0.02 + i * 0.03, Math.cos(i * 3) * 0.015, 0.34, 0.026, 0.23, { f: i % 2 ? "#e0d1a6" : "#c9b88c" }, (i % 3 - 1) * 0.07); n.kasten(-0.18, 0, -0.012, 0.18, 0.205, 0.012, { f: "#7a5a34", l: S }); n.kasten(-0.012, 0, -0.125, 0.012, 0.205, 0.125, { f: "#7a5a34", l: S }); n.kugel(0.07, 0.195, 0.05, 0.026, 0.01, 0.026, { f: "#a02a24", g: 0.4 }, 8); };
  BAU.urkunde = n => { n.kasten(-0.3, 0, -0.18, 0.3, 0.2, 0.18, holz(), "o"); n.kasten(-0.27, 0.13, -0.15, 0.27, 0.15, 0.15, papier()); for (let i = 0; i < 6; i++) n.block(-0.2 + i * 0.075, 0.17 + (i % 3) * 0.012, (i % 2 - 0.5) * 0.08, 0.2, 0.012, 0.15, { f: i % 2 ? "#e0d1a6" : "#c9b88c" }, i * 0.7); n.mit(q => { q.tuch(6, 5, (u, v) => [(u - 0.5) * 0.36, v * 0.26, Math.sin(v * 3 + u) * 0.03], { f: "#ead9ad" }, true); for (let i = 0; i < 5; i++) q.kasten(-0.13, 0.06 + i * 0.034, 0.03, 0.12, 0.066 + i * 0.034, 0.036, { f: "#4a3420" }); q.kugel(0.1, 0.04, 0.04, 0.03, 0.03, 0.01, { f: "#a02a24", g: 0.4 }, 8); }, m => { G3.M.schiebe(m, 0, 0.2, 0.02); G3.M.drehX(m, -0.4); }); };
  // Walburgas Rueckentrage; offen = Siegel erbrochen
  BAU.kraxe = n => {
    const H = holz(); for (const s of [1, -1]) { n.kapsel([s * 0.2, 0, 0], [s * 0.18, 1.02, -0.04], 0.026, 0.02, 7, H); n.kapsel([s * 0.2, 0.05, 0], [s * 0.2, 0.05, 0.22], 0.02, 0.02, 6, H); } for (const y of [0.12, 0.45, 0.85]) n.kapsel([-0.2, y, -0.01], [0.2, y, -0.01], 0.018, 0.018, 6, H);
    n.kugel(0, 0.36, 0.09, 0.24, 0.3, 0.17, { f: "#8a7f62", l: S }, 13); n.kugel(0, 0.72, 0.06, 0.21, 0.2, 0.15, { f: "#756b52", l: S }, 12); n.kapsel([-0.23, 0.95, 0.03], [0.23, 0.95, 0.03], 0.075, 0.075, 9, { f: "#7a3a30", l: S }); for (const y of [0.32, 0.6]) n.rohr([0, y, 0.08], [0, y + 0.025, 0.08], [[0, 0.235], [1, 0.235]], 14, { f: "#4a3620" }, [1.02, 0.74]);
    n.kapsel([0, 0.1, 0.25], [0, 0.86, 0.2], 0.014, 0.014, 5, { f: "#4a3620" }); n.rohr([0, 0.6, 0.235], [0, 0.6, 0.262], [[0, 0.055], [0.7, 0.055], [1, 0.03], [1, 0]], 12, { f: "#b0281c", g: 0.45 }); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; n.kapsel([0, 0.6, 0.265], [Math.cos(a) * 0.028, 0.6 + Math.sin(a) * 0.028, 0.264], 0.006, 0.002, 4, { f: "#5e120c" }); }        // Siegel mit der Distel
    n.rohr([0.25, 0.42, 0.06], [0.27, 0.42, 0.06], [[0, 0], [0, 0.1], [1, 0.1], [1, 0.08], [0.3, 0]], 14, { f: "#8a5a34", g: 0.7 }); n.kapsel([0.26, 0.5, 0.06], [0.24, 0.7, 0.05], 0.012, 0.012, 5, { f: "#8a5a34", g: 0.7 });                                                                                                                                                       // Pfanne
  };
  BAU.kerbholz = n => { kette(n, [0, 2.7, 0], [0, 1.12, 0], 0, "#6b707a"); kette(n, [0.02, 1.14, 0.03], [0.02, 1.0, 0.03], 0); n.rohr([0, 0.24, 0], [0, 1.08, 0], [[0, 0.05], [0.05, 0.07], [0.95, 0.075], [1, 0.05], [1, 0]], 10, { l: L.holz, f: [190, 150, 110] }, [1, 0.75]); for (let i = 0; i < 16; i++) n.kasten(-0.075, 0.31 + i * 0.046, 0.035, 0.03 - (i % 4 ? 0.02 : 0), 0.322 + i * 0.046, 0.06, { f: i > 11 ? "#f0dcae" : "#160c06" }); n.rohr([0, 1.01, 0.055], [0, 1.01, 0.063], [[0, 0.035], [1, 0.035], [1, 0.022], [0, 0.022]], 12, { f: "#160c06" }); };
  BAU.muenze = n => { n.rohr([0, -0.008, 0], [0, 0.008, 0], [[0, 0], [0, 0.07], [1, 0.07], [1, 0.05], [0.7, 0.05], [0.7, 0]], 12, { f: "#e6b844", g: 0.95, e: 0.12 }); };
  BAU.pechtopf = n => topf(n, 0, 0, 0, 1.2, 0, true);
  BAU.knochenstapel = n => { const o = { f: "#c2b999", g: 0.12 }; for (let j = 0; j < 3; j++) for (let i = 0; i < 6 - j; i++) { const x = -0.3 + i * 0.12 + j * 0.06, y = 0.045 + j * 0.075, z = (rausch(i, j, 91) - 0.5) * 0.08; n.kapsel([x, y, z - 0.2], [x, y, z + 0.2], 0.026, 0.026, 6, o); for (const s of [1, -1]) { n.kugel(x - 0.018, y, z + s * 0.23, 0.036, 0.036, 0.036, o, 6); n.kugel(x + 0.02, y, z + s * 0.23, 0.034, 0.034, 0.034, o, 6); } } G3.teile.schaedel(n, 0.42, 0, 0.16, 1.1, -0.4); G3.teile.schaedel(n, -0.44, 0, 0.1, 1, 0.5); };
})();
