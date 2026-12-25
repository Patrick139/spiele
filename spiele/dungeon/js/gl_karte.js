// gl_karte.js — baut aus der Karte (karte.js, dorf.js, boss.js) echte Raeume: Boden, Mauern, Tueren, Treppe, Regale,
// Fackeln, Dorf mit Haeusern und Wald, Kammer der Kerzen, dazu die Lichtkarte (Fackellicht mit Schatten an den Mauern).
// Ergebnis: { netz, geheimNetz, gitter, lichter:[{x,y,z,r,i,g}], flammen:[...], licht: Textur } — gl_welt.js zeichnet es.
// Knochen-Wert bei festen Netzen: 0 = normal, 1 = in der Draufsicht niedrig (Mauer zum Betrachter hin), 2 = wiegt sich im Wind.
"use strict";
(function () {
  const L = G3.LAGE, K = 32;
  const WANDH = G3.WANDH = 1.3;
  const EBENE = {
    1: { boden: L.platten, wand: L.quader, glut: [1.0, 0.56, 0.24], amb: [0.052, 0.058, 0.086], spieler: [1.0, 0.74, 0.47], dunst: [0.012, 0.011, 0.014] },
    2: { boden: L.kopfstein, wand: L.bruchstein, glut: [0.50, 0.70, 1.0], amb: [0.040, 0.060, 0.098], spieler: [1.0, 0.76, 0.52], dunst: [0.008, 0.013, 0.022] },
    3: { boden: L.fliesen, wand: L.ziegel, glut: [1.0, 0.30, 0.16], amb: [0.072, 0.040, 0.052], spieler: [1.0, 0.70, 0.44], dunst: [0.020, 0.007, 0.008] },
    4: { boden: L.schwarz, wand: L.basalt, glut: [0.34, 1.0, 0.62], amb: [0.040, 0.066, 0.062], spieler: [1.0, 0.72, 0.46], dunst: [0.006, 0.014, 0.012] },
    0: { boden: L.gras, wand: L.putz, glut: [1.0, 0.60, 0.28], amb: [0.075, 0.105, 0.185], spieler: [1.0, 0.74, 0.45], dunst: [0.030, 0.042, 0.075] }
  };
  G3.ebeneStil = nr => EBENE[nr] || EBENE[1];
  const r = rausch;                                      // sprites.js: gleichbleibender Zufall je Kachel

  // ---- Kleinteile ------------------------------------------------------------------------------
  function schaedel(n, x, y, z, s, wy) {
    n.mit(q => { const o = { f: "#c9c0a4", g: 0.15 }; q.kugel(0, 0.06, 0, 0.07, 0.07, 0.08, o, 8); q.kasten(-0.035, -0.015, 0.03, 0.035, 0.03, 0.075, o);
      const d = { f: "#0c0806" }; q.kugel(-0.028, 0.06, 0.068, 0.018, 0.02, 0.014, d, 6); q.kugel(0.028, 0.06, 0.068, 0.018, 0.02, 0.014, d, 6); },
    m => { G3.M.schiebe(m, x, y, z); G3.M.drehY(m, wy || 0); G3.M.mass(m, s, s, s); });
  }
  function knochen(n, x, z, w, s) {
    const c = Math.cos(w) * 0.12 * s, d = Math.sin(w) * 0.12 * s, o = { f: "#b9b093", g: 0.1 };
    n.kapsel([x - c, 0.025, z - d], [x + c, 0.03, z + d], 0.014 * s, 0.014 * s, 6, o); n.kugel(x - c, 0.03, z - d, 0.026 * s, 0.022, 0.026 * s, o, 6); n.kugel(x + c, 0.032, z + d, 0.026 * s, 0.022, 0.026 * s, o, 6);
  }
  function stein(n, x, z, s, sd) { n.kugel(x, s * 0.25, z, s * (0.8 + r(sd, 1, 2) * 0.5), s * 0.55, s * (0.7 + r(sd, 2, 2) * 0.5), { f: [120, 112, 108], l: L.fels }, 5); }
  function kerze(n, x, y, z, h, b) { n.rohr([x, y, z], [x, y + h, z], [[0, b * 1.5], [0.06, b * 1.2], [0.15, b], [0.97, b * 0.96], [1, b * 0.5], [1, 0]], 7, { f: "#e9dcb6", e: 0.14, g: 0.3 }); }
  G3.teile = { schaedel, knochen, stein, kerze };

  // ---- Mauer -------------------------------------------------------------------------------------
  // Wandstueck zwischen (x0,z0) und (x1,z1), Vorderseite links davon gesehen gegen den Uhrzeigersinn; kn = 1: niedrig in der Draufsicht
  function wand(n, x0, z0, x1, z1, nx, nz, h, lage, kn) {
    const o = { l: lage, k: kn }, p = 0.05, s = 0.07;
    n.flaeche([x0, 0, z0], [x1, 0, z1], [x1, h, z1], [x0, h, z0], o);
    const a = [x0 + nx * p, z0 + nz * p], b = [x1 + nx * p, z1 + nz * p], ps = { l: L.fels, k: kn, f: [215, 205, 195] };        // Sockel
    n.flaeche([a[0], 0, a[1]], [b[0], 0, b[1]], [b[0], 0.13, b[1]], [a[0], 0.13, a[1]], ps); n.flaeche([a[0], 0.13, a[1]], [b[0], 0.13, b[1]], [x1, 0.17, z1], [x0, 0.17, z0], ps);
    const c = [x0 + nx * s, z0 + nz * s], d = [x1 + nx * s, z1 + nz * s];                                                          // Kranzgesims
    n.flaeche([x0, h - 0.16, z0], [x1, h - 0.16, z1], [d[0], h - 0.1, d[1]], [c[0], h - 0.1, c[1]], ps); n.flaeche([c[0], h - 0.1, c[1]], [d[0], h - 0.1, d[1]], [d[0], h, d[1]], [c[0], h, c[1]], ps);
    n.flaeche([c[0], h, c[1]], [d[0], h, d[1]], [x1, h, z1], [x0, h, z0], { l: L.fels, k: kn, f: [150, 145, 140] });
  }
  function regal(n, gx, z, nr) {                         // Buecherregal an der Wand (Ebene 1)
    const x = gx + 0.06, b = 0.88, h = 1.1, t = 0.17, o = { l: L.holz, f: [150, 120, 95] };
    n.kasten(x, 0, z, x + 0.05, h, z + t, o); n.kasten(x + b - 0.05, 0, z, x + b, h, z + t, o); n.kasten(x - 0.02, h, z, x + b + 0.02, h + 0.05, z + t + 0.02, o);
    n.flaeche([x, 0, z + 0.02], [x + b, 0, z + 0.02], [x + b, h, z + 0.02], [x, h, z + 0.02], { f: "#120b07" });
    const farben = ["#6e2f22", "#2f5144", "#64521f", "#3d3264", "#7a5a34", "#4a1c24", "#26405e"];
    for (let i = 0; i < 4; i++) {
      const y = 0.06 + i * 0.26; n.kasten(x + 0.05, y - 0.03, z, x + b - 0.05, y, z + t - 0.01, o, "h");
      let bx = x + 0.06; for (let k = 0; bx < x + b - 0.1 && k < 14; k++) {
        const q = r(gx * 7 + k, nr * 5 + i, 12), w = 0.035 + q * 0.04, bh = 0.13 + r(k, gx + i, 13) * 0.08;
        if (q < 0.86) { const f = farben[Math.floor(r(gx + k, i * 3 + nr, 14) * 7)]; n.kasten(bx, y, z + 0.02, bx + w - 0.006, y + bh, z + t - 0.03, { f: f, g: 0.12, l: L.stoff }, "uh"); if (r(k, i, 15) > 0.5) n.kasten(bx, y + bh * 0.7, z + t - 0.032, bx + w - 0.006, y + bh * 0.78, z + t - 0.026, { f: "#b8923e", g: 0.6 }, "uhlro"); }
        bx += w;
      }
    }
  }
  function nische(n, gx, z, nr) {                        // Schaedelnische im Beinhaus (Ebene 2)
    const x0 = gx + 0.14, x1 = gx + 0.86, o = { l: L.fels, f: [225, 225, 235] };
    n.kasten(x0 - 0.07, 0.2, z, x0, 1.05, z + 0.12, o); n.kasten(x1, 0.2, z, x1 + 0.07, 1.05, z + 0.12, o); n.kasten(x0 - 0.1, 1.05, z, x1 + 0.1, 1.15, z + 0.15, o); n.kasten(x0 - 0.1, 0.12, z, x1 + 0.1, 0.2, z + 0.16, o);
    n.flaeche([x0, 0.2, z + 0.012], [x1, 0.2, z + 0.012], [x1, 1.05, z + 0.012], [x0, 1.05, z + 0.012], { f: "#07080b" }); n.kasten(x0, 0.62, z, x1, 0.65, z + 0.13, o);
    for (let i = 0; i < 9; i++) schaedel(n, x0 + 0.09 + (i % 5) * 0.135 + (i > 4 ? 0.06 : 0), i > 4 ? 0.65 : 0.21, z + 0.075, 0.95 + r(i, gx, 3) * 0.2, (r(i, nr, 4) - 0.5) * 1.1);
  }
  function behang(n, gx, z) {                            // Wandteppich in der Sakristei (Ebene 3)
    n.rohr([gx + 0.16, 1.14, z + 0.07], [gx + 0.84, 1.14, z + 0.07], [[0, 0.02], [1, 0.02]], 6, { f: "#8a6a2c", g: 0.6 });
    n.tuch(8, 6, (u, v) => [gx + 0.78 - u * 0.56, 1.14 - v * (0.86 + 0.14 * (1 - Math.abs(u * 2 - 1))), z + 0.05 + 0.018 * Math.sin(u * 14 + gx)], { f: "#7a1620", l: L.stoff });
    const g = { f: "#c39a45", g: 0.55, e: 0.03 }; n.kasten(gx + 0.48, 0.55, z + 0.075, gx + 0.52, 0.98, z + 0.082, g, "h"); n.kasten(gx + 0.38, 0.8, z + 0.075, gx + 0.62, 0.84, z + 0.082, g, "h");
  }
  // Pfandgewoelbe (Ebene 4): Haken mit Ketten, an jeder ein Pfand mit Zettel
  function pfaender(n, gx, z, nr) {
    const E = { f: "#7d828d", g: 0.75 }; n.kasten(gx + 0.08, 1.1, z, gx + 0.92, 1.15, z + 0.05, { l: L.holz, f: [120, 95, 75] }, "uho");
    for (let i = 0; i < 4; i++) {
      const x = gx + 0.17 + i * 0.22, l = 0.22 + r(gx * 5 + i, nr, 21) * 0.52, y = 1.1 - l, zz = z + 0.075, a = Math.floor(r(gx * 3 + i, nr, 22) * 8), F = ["#8a3a30", "#4a5a7a", "#6a5a30", "#5a7a4a"][(gx + i) % 4];
      for (let q = 0; q * 0.05 < l; q++) n.kapsel([x, 1.1 - q * 0.05, zz], [x, 1.1 - q * 0.05 - 0.035, zz], 0.011, 0.011, 4, E, q % 2 ? [1.2, 0.5] : [0.5, 1.2]);
      if (a === 0) { n.kapsel([x, y - 0.06, zz], [x, y - 0.17, zz], 0.035, 0.05, 6, { f: F, l: L.stoff }); n.kugel(x, y - 0.02, zz, 0.036, 0.04, 0.036, { f: "#d8b898" }, 7); }                    // Puppe
      else if (a === 1) for (const s of [0, 1]) { n.kugel(x + s * 0.045 - 0.02, y - 0.06 - s * 0.05, zz + 0.02, 0.024, 0.022, 0.05, { f: "#4a3220", l: L.stoff }, 6); }                              // Schuhe
      else if (a === 2) { n.rohr([x, y - 0.12, zz], [x, y - 0.01, zz], [[0, 0], [0, 0.03], [0.3, 0.014], [0.45, 0.016], [0.6, 0.045], [1, 0.05], [1, 0]], 8, { f: "#c9a24a", g: 0.85 }); }                // Kelch
      else if (a === 3) { n.kapsel([x, y - 0.02, zz], [x, y - 0.14, zz], 0.011, 0.011, 5, { f: "#c9a24a", g: 0.8 }); n.kasten(x, y - 0.15, zz - 0.006, x + 0.045, y - 0.11, zz + 0.006, { f: "#c9a24a", g: 0.8 }); n.rohr([x, y, zz - 0.006], [x, y, zz + 0.006], [[0, 0.035], [1, 0.035], [1, 0.02], [0, 0.02]], 9, { f: "#c9a24a", g: 0.8 }); }
      else if (a === 4) { for (const s of [1, -1]) n.kapsel([x + s * 0.004, y - 0.01, zz], [x + s * 0.045, y - 0.18, zz], 0.02, 0.013, 5, { f: "#8a5a32", l: L.stoff }); n.kapsel([x - 0.03, y, zz + 0.01], [x + 0.03, y, zz + 0.01], 0.022, 0.022, 5, { f: F, l: L.stoff }); }      // Zopf mit Schleife
      else if (a === 5) n.rohr([x, y - 0.05, zz - 0.01], [x, y - 0.05, zz + 0.012], [[0, 0.05], [1, 0.05], [1, 0]], 12, { f: "#d8d2c0", g: 0.6 });                                                       // Taschenuhr
      else if (a === 6) { n.kasten(x - 0.05, y - 0.15, zz - 0.02, x + 0.05, y - 0.01, zz + 0.02, { f: F, l: L.stoff }); n.kasten(x - 0.044, y - 0.144, zz - 0.012, x + 0.054, y - 0.016, zz + 0.012, { f: "#d8c9a0" }); }
      else n.kapsel([x, y - 0.02, zz], [x, y - 0.12, zz], 0.03, 0.02, 6, { f: "#6e4c2c", l: L.holz });
      n.kasten(x - 0.025, y - 0.27, zz + 0.01, x + 0.03, y - 0.19, zz + 0.016, { f: "#d8c79a" }); for (let q = 0; q < 2; q++) n.kasten(x - 0.016, y - 0.25 + q * 0.026, zz + 0.016, x + 0.02, y - 0.243 + q * 0.026, zz + 0.018, { f: "#4a3420" });
    }
  }
  function riss(n, x, z, w, sd) {                        // Spalt im Boden, aus dem es glueht
    let px = x - Math.cos(w) * 0.62, pz = z - Math.sin(w) * 0.62; const ecken = [];
    for (let i = 0; i <= 7; i++) { const b = 0.034 * Math.sin((i + 0.35) / 7.7 * Math.PI) + 0.004, q = (r(sd, i, 23) - 0.5) * 0.15; ecken.push([px - Math.sin(w) * (q - b), pz + Math.cos(w) * (q - b), px - Math.sin(w) * (q + b), pz + Math.cos(w) * (q + b)]); px += Math.cos(w) * 0.178; pz += Math.sin(w) * 0.178; }
    for (let i = 0; i < 7; i++) { const a = ecken[i], b = ecken[i + 1]; n.flaeche([a[2], 0.014, a[3]], [b[2], 0.014, b[3]], [b[0], 0.014, b[1]], [a[0], 0.014, a[1]], { f: "#ff5c14", e: 0.8 }); n.flaeche([a[0], 0.014, a[1]], [b[0], 0.014, b[1]], [b[2], 0.014, b[3]], [a[2], 0.014, a[3]], { f: "#ff5c14", e: 0.8 }); }
  }
  function fackel(n, x, y, z) {                          // eiserner Halter, Kopf mit Glut; Flamme zeichnet gl_effekte.js
    n.kasten(x - 0.035, y - 0.24, z - 0.12, x + 0.035, y - 0.05, z - 0.09, { f: "#2c2a2e", g: 0.5 });
    n.kapsel([x, y - 0.2, z - 0.1], [x, y - 0.1, z + 0.0], 0.014, 0.014, 6, { f: "#3a363a", g: 0.5 });
    n.rohr([x, y - 0.26, z - 0.02], [x, y, z + 0.03], [[0, 0.014], [0.6, 0.02], [0.75, 0.04], [1, 0.045], [1, 0]], 7, { f: "#4d3520", l: L.stoff }); n.kugel(x, y, z + 0.03, 0.036, 0.03, 0.036, { f: "#ff9a3c", e: 1 }, 6);
  }
  function kerzenstaender(n, x, z) {
    const o = { f: "#8a6c34", g: 0.65 }; n.rohr([x, 0, z], [x, 0.72, z], [[0, 0.13], [0.03, 0.12], [0.07, 0.035], [0.5, 0.02], [0.52, 0.035], [0.55, 0.02], [0.93, 0.02], [0.97, 0.07], [1, 0.075], [1, 0]], 8, o); kerze(n, x, 0.72, z, 0.16, 0.026);
  }

  // ---- Kerker-Ebene ----------------------------------------------------------------------------------
  function kerker(e, z) {
    const st = EBENE[e.ebenenNr], n = new G3.Netz(), geh = new G3.Netz(), lichter = [], flammen = [], risse = [], gem = z.gemach && e.ebenenNr === 1 ? z.gemach : null;
    const frei = (x, y) => keinFels(e, x, y);                                                     // Geometrie: Tueren und Moebel gehoeren zum Raum
    const imRahmen = (x, y) => kachelVerborgen(e, x, y), regalAn = (x, y) => !!(e.regalFeld && e.regalFeld[y * RASTER + x]);
    const H = WANDH;
    for (let y = 0; y < RASTER; y++) for (let x = 0; x < RASTER; x++) {
      const k = e.feld[y][x], inn = imRahmen(x, y), q = inn ? geh : n;
      if (k === 0) {                                      // Fels neben Begehbarem: Mauerkrone, dunkel
        let nah = false; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) if (frei(x + i, y + j)) nah = true;
        if (!nah) continue;
        const niedrig = frei(x, y - 1) || frei(x - 1, y - 1) || frei(x + 1, y - 1), sued = frei(x, y + 1) || frei(x - 1, y + 1) && !frei(x - 1, y) || frei(x + 1, y + 1) && !frei(x + 1, y);
        const rg = regalAn(x, y);
        q.flaeche([x, H, y + 1], [x + 1, H, y + 1], [x + 1, H, y], [x, H, y], rg ? { l: L.holz, f: [120, 92, 70], k: 1 } : { l: L.fels, f: [96, 92, 96], k: niedrig && !sued ? 1 : 0 });
        continue;
      }
      const typ = raumTypAn(e, x, y), imGem = gem && (x + 0.5) * K > gem.x0 && (x + 0.5) * K < gem.x1 && (y + 0.5) * K > gem.y0 && (y + 0.5) * K < gem.y1;
      if (k === 2) treppe(n, x, y, st);
      else if (k === ABGRUND) grube(n, x, y, st);
      else {                                              // Boden: leicht verschiedene Toene, damit keine Wiederholung auffaellt
        const h = 0.86 + r(x, y, 1) * 0.28, la = typ === "kapelle" ? L.kapelle : (typ === "geheim" ? L.holz : st.boden), f = [Math.min(255, 235 * h), Math.min(255, 232 * h), Math.min(255, 228 * h)];
        q.flaeche([x, 0, y + 1], [x + 1, 0, y + 1], [x + 1, 0, y], [x, 0, y], { l: la, f: f, g: typ === "kapelle" ? 0.35 : 0.12 });
        if (typ === "schatz" || imGem) {
          const l = frei(x - 1, y) && k !== TUER ? 0 : 0.14, rr = frei(x + 1, y) ? 0 : 0.14, o = frei(x, y - 1) ? 0 : 0.14, u = frei(x, y + 1) ? 0 : 0.14;
          if (k !== TUER) n.flaeche([x + l, 0.012, y + 1 - u], [x + 1 - rr, 0.012, y + 1 - u], [x + 1 - rr, 0.012, y + o], [x + l, 0.012, y + o], { l: L.teppich, f: imGem ? [190, 180, 180] : [235, 225, 220] });
        }
      }
      // Mauern um die Kachel
      if (k !== 2 || true) {
        const wl = (a, b) => regalAn(a, b) ? L.holz : st.wand, nied = (a, b) => regalAn(a, b) ? 1 : 0;
        if (!frei(x, y - 1)) { wand(q, x, y, x + 1, y, 0, 1, H, wl(x, y - 1), nied(x, y - 1)); schmuck(q, x, y, inn); }
        if (!frei(x, y + 1)) wand(q, x + 1, y + 1, x, y + 1, 0, -1, H, wl(x, y + 1), regalAn(x, y + 1) || !frei(x, y + 2) ? 1 : 0);
        if (!frei(x - 1, y)) wand(q, x, y + 1, x, y, 1, 0, H, wl(x - 1, y), nied(x - 1, y));
        if (!frei(x + 1, y)) wand(q, x + 1, y, x + 1, y + 1, -1, 0, H, wl(x + 1, y), nied(x + 1, y));
        // Pfeiler an Mauerecken, die in den Raum ragen
        for (const [i, j] of [[-1, -1], [1, -1]]) if (frei(x + i, y) && frei(x, y + j) && !frei(x + i, y + j)) {
          const px = x + (i > 0 ? 1 : 0), pz = y; q.kasten(px - 0.09, 0, pz - 0.09, px + 0.09, H + 0.03, pz + 0.09, { l: L.fels, f: [235, 225, 215] }, "u"); q.kasten(px - 0.13, 0, pz - 0.13, px + 0.13, 0.2, pz + 0.13, { l: L.fels, f: [215, 205, 195] }, "u"); q.kasten(px - 0.13, H - 0.14, pz - 0.13, px + 0.13, H + 0.05, pz + 0.13, { l: L.fels, f: [205, 195, 185] });
        }
      }
      if (k === TUER) tuer(n, x, y);
      else if (k === 1 && !inn) kleinkram(n, x, y, typ, imGem);
    }
    function schmuck(q, x, y, inn) {
      if (inn || (e.kahl && e.kahl[(y - 1) * RASTER + x])) return;
      if (regalAn(x, y - 1)) { regal(q, x, y, y, 1); return; }
      if (fackelAn(e, x, y - 1)) { const fz = y + 0.17; fackel(n, x + 0.5, 0.95, y + 0.14); const g = Math.floor(r(x, y, 77) * 4); lichter.push({ x: x + 0.5, y: 1.0, z: fz, r: 5.2, i: 1.15, g: g }); flammen.push({ x: x + 0.5, y: 0.97, z: fz, s: 0.2, g: g }); return; }
      const q2 = r(x, y - 1, 11); if (q2 < 0.62 || e.feld[y][x] === TUER) return;
      if (e.ebenenNr === 1) regal(q, x, y, y); else if (e.ebenenNr === 2) nische(q, x, y, y); else if (e.ebenenNr >= 4) pfaender(q, x, y, y); else if (q2 > 0.78) behang(q, x, y);
    }
    function tuer(n, x, y) {
      const ns = frei(x, y - 1) && frei(x, y + 1), S = { l: L.fels, f: [225, 215, 205] };
      const fluegel = (vx, vz, w) => n.mit(q => { q.kasten(0, 0.02, -0.03, 0.82, 1.06, 0.03, o); for (const h of [0.22, 0.82]) q.kasten(0, h, -0.042, 0.74, h + 0.06, 0.042, ei); q.kugel(0.7, 0.55, 0.05, 0.035, 0.035, 0.02, { f: "#a8873c", g: 0.7 }, 6); }, m => { G3.M.schiebe(m, vx, 0, vz); G3.M.drehY(m, w); });
      if (ns) {
        const wl = !frei(x - 1, y), wr = !frei(x + 1, y);
        n.kasten(x, H - 0.2, y + 0.32, x + 1, H + 0.04, y + 0.68, S);
        if (wl) n.kasten(x, 0, y + 0.3, x + 0.14, H - 0.18, y + 0.7, S, "ul");                      // nur der Rahmen: Der Fluegel bewegt sich (gl_welt.js tueren)
        if (wr) n.kasten(x + 0.86, 0, y + 0.3, x + 1, H - 0.18, y + 0.7, S, "ur");
      } else {
        const wo = !frei(x, y - 1), wu = !frei(x, y + 1);
        n.kasten(x + 0.32, H - 0.2, y, x + 0.68, H + 0.04, y + 1, S);
        if (wo) n.kasten(x + 0.3, 0, y, x + 0.7, H - 0.18, y + 0.14, S, "uh");
        if (wu) n.kasten(x + 0.3, 0, y + 0.86, x + 0.7, H - 0.18, y + 1, S, "uv");
      }
    }
    function kleinkram(n, x, y, typ, imGem) {
      const a = r(x, y, 31), b = r(x, y, 32), c = r(x, y, 33), sd = x * 53 + y;
      if (imGem) return;
      const ecke = (!frei(x, y - 1) ? 1 : 0) + (!frei(x - 1, y) || !frei(x + 1, y) ? 1 : 0);
      if (a > 0.9 && typ !== "schatz" && typ !== "kapelle") for (let i = 0; i < 4; i++) stein(n, x + 0.2 + r(sd, i, 34) * 0.6, y + 0.2 + r(sd, i, 35) * 0.6, 0.03 + r(sd, i, 36) * 0.055, sd + i);
      if (typ === "horde" ? b > 0.72 : b > (e.ebenenNr === 2 ? 0.86 : 0.965)) { knochen(n, x + 0.3 + a * 0.4, y + 0.3 + c * 0.4, a * 6, 1); if (c > 0.5) schaedel(n, x + 0.7 - a * 0.3, 0.0, y + 0.45, 1, c * 6); if (c > 0.3) knochen(n, x + 0.4, y + 0.6, c * 6, 0.8); }
      if (ecke === 2 && a > 0.35 && typ !== "horde") {    // Kerzen in der Ecke: kleines Licht
        const kx = !frei(x - 1, y) ? x + 0.2 : x + 0.8; for (let i = 0; i < 3; i++) { const h = 0.1 + r(sd, i, 37) * 0.13, xx = kx + (i - 1) * 0.08 * (kx < x + 0.5 ? 1 : -1), zz = y + 0.17 + (i % 2) * 0.09; kerze(n, xx, 0, zz, h, 0.024); flammen.push({ x: xx, y: h + 0.005, z: zz, s: 0.055, g: i }); }
        lichter.push({ x: kx, y: 0.4, z: y + 0.24, r: 2.6, i: 0.5, g: Math.floor(b * 4), warm: 1 });
      }
      if (e.ebenenNr >= 4 && typ !== "kapelle" && typ !== "schatz" && b < 0.075 && frei(x - 1, y) && frei(x + 1, y) && frei(x, y - 1) && frei(x, y + 1)) { riss(n, x + 0.5, y + 0.5, a * 6.3, sd); risse.push([x + 0.5, y + 0.5]); }
      if (typ === "schatz" && a > 0.86) for (let i = 0; i < 9; i++) n.rohr([x + 0.3 + r(sd, i, 38) * 0.4, 0.014, y + 0.3 + r(sd, i, 39) * 0.4], [x + 0.3 + r(sd, i, 38) * 0.4, 0.03, y + 0.3 + r(sd, i, 39) * 0.4], [[0, 0.03], [1, 0.03], [1, 0]], 7, { f: "#d9a93a", g: 0.8 });
    }
    // Wasser im Gang (hallen.js): duenne, glatte Haut, leicht gewellt, damit das Licht darin wandert
    for (const g of e.gaenge || []) for (const i in g.nass || {}) { const x = i % RASTER, y = Math.floor(i / RASTER), rand = (a, b) => g.nass[b * RASTER + a] ? 0 : (frei(a, b) ? 1 : 0), wl = rand(x - 1, y), wr = rand(x + 1, y), wo = rand(x, y - 1), wu = rand(x, y + 1); n.tuch(7, 7, (u, q) => { const v = 1 - q, ab = Math.max(wl * (0.3 - u), wr * (u - 0.7), wo * (0.3 - v), wu * (v - 0.7), 0) / 0.3; return [x + u, 0.02 + 0.007 * Math.sin((x + u) * 7.3 + (y + v) * 3.1) * Math.sin((y + v) * 6.1 - (x + u) * 2.3) - ab * 0.03, y + v]; }, { f: "#24404a", g: 0.62 }); }
    // Ausstattung der Sonderraeume
    for (const q of e.raeume) {
      if (q.typ === "schluessel" || q.typ === "kapelle") for (const [i, j] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
        const kx = q.cx + 0.5 + i * 1.25, kz = q.cy + 0.1 + j * 1.0; if (!frei(Math.floor(kx), Math.floor(kz)) || (typeof e.treppe === "object" && Math.floor(kx) === e.treppe.x && Math.floor(kz) === e.treppe.y)) continue;
        kerzenstaender(n, kx, kz); flammen.push({ x: kx, y: 0.885, z: kz, s: 0.07, g: (i + j + 2) % 4 }); lichter.push({ x: kx, y: 0.95, z: kz, r: 3.4, i: 0.55, g: (i + 2 * j + 3) % 4, warm: 1 });
      }
    }
    const git = new G3.Netz(), t = e.treppe, ei = { f: "#4a474e", g: 0.6 };
    for (let i = 0; i < 6; i++) { git.kasten(t.x + 0.1 + i * 0.16 - 0.018, 0.03, t.y + 0.02, t.x + 0.1 + i * 0.16 + 0.018, 0.07, t.y + 0.98, ei); git.kasten(t.x + 0.02, 0.05, t.y + 0.1 + i * 0.16 - 0.014, t.x + 0.98, 0.08, t.y + 0.1 + i * 0.16 + 0.014, ei); }
    git.kasten(t.x + 0.4, 0.06, t.y + 0.4, t.x + 0.6, 0.15, t.y + 0.6, { f: "#a8873c", g: 0.7 }); git.kasten(t.x + 0.48, 0.15, t.y + 0.46, t.x + 0.52, 0.152, t.y + 0.54, { f: "#0c0806" });
    lichter.push({ x: t.x + 0.5, y: 0.3, z: t.y + 0.5, r: 3, i: 0.6, g: 0 });
    return { stil: st, netz: n.fertig(), geheimNetz: geh.p.length ? geh.fertig() : null, gitter: git.fertig(), moebel: G3.moebelNetz(e, lichter, flammen), moebelStand: e.moebelStand || 0, tuerStand: e.tuerStand || 0, lichter: lichter, flammen: flammen, risse: risse, dicht: (x, y) => !blickFrei(e, x, y), fest: (x, y) => !frei(x, y), decke: true };
  }
  // Loch im Boden: Mauerwerk bis in die Tiefe, nach unten immer dunkler; oben eine Kante aus Steinen
  function grube(n, x, y, st) {
    const T = [0, -0.45, -1.0, -1.7, -2.6, -3.6], D = [0.86, 0.58, 0.34, 0.16, 0.05], leer = (a, b) => !(kachelAn(zustand.ebene, a, b) === ABGRUND);
    const w = (x0, z0, x1, z1) => { for (let i = 0; i < 5; i++) { const q = D[i]; n.flaeche([x0, T[i + 1], z0], [x1, T[i + 1], z1], [x1, T[i], z1], [x0, T[i], z0], { l: st.wand, f: [215 * q, 205 * q, 200 * q] }); } };
    const kante = (x0, z0, dx, dz, sd) => { for (let i = 0; i < 3; i++) { const a = i / 3 + 0.02, b = (i + 1) / 3 - 0.02, v = r(sd, i, 91) * 0.07; if (dx) n.kasten(x0 + a, -0.1, z0 - 0.1 - v * dz, x0 + b, 0.035 + v * 0.5, z0 + 0.1 + v, { l: L.fels, f: [205, 198, 192] }, "u"); else n.kasten(x0 - 0.1 - v, -0.1, z0 + a, x0 + 0.1 + v, 0.035 + v * 0.5, z0 + b, { l: L.fels, f: [205, 198, 192] }, "u"); } };
    if (leer(x, y - 1)) { w(x, y, x + 1, y); kante(x, y, 1, 0, x * 7 + y); } if (leer(x, y + 1)) { w(x + 1, y + 1, x, y + 1); kante(x, y + 1, 1, 0, x * 5 + y); }
    if (leer(x - 1, y)) { w(x, y + 1, x, y); kante(x, y, 0, 1, x + y * 7); } if (leer(x + 1, y)) { w(x + 1, y, x + 1, y + 1); kante(x + 1, y, 0, 1, x + y * 5); }
    n.flaeche([x, -3.6, y + 1], [x + 1, -3.6, y + 1], [x + 1, -3.6, y], [x, -3.6, y], { f: "#010102" });
  }
  function treppe(n, x, y, st) {
    const S = { l: L.fels, f: [235, 225, 215] }, st5 = 6;
    for (let i = 0; i < st5; i++) { const z1 = y + 1 - i / st5, z0 = y + 1 - (i + 1) / st5, h = -(i + 1) * 0.15, d = 1 - i * 0.13; n.flaeche([x + 0.08, h, z1], [x + 0.92, h, z1], [x + 0.92, h, z0], [x + 0.08, h, z0], { l: L.fels, f: [235 * d, 225 * d, 215 * d] }); }
    const T = -1.0, w = { l: st.wand, f: [150, 145, 140] };
    n.flaeche([x + 0.08, T, y], [x + 0.92, T, y], [x + 0.92, 0.07, y], [x + 0.08, 0.07, y], { l: st.wand, f: [110, 100, 95] }); n.flaeche([x + 0.08, T, y + 1], [x + 0.08, T, y], [x + 0.08, 0.07, y], [x + 0.08, 0.07, y + 1], w); n.flaeche([x + 0.92, T, y], [x + 0.92, T, y + 1], [x + 0.92, 0.07, y + 1], [x + 0.92, 0.07, y], w);
    n.flaeche([x + 0.12, -0.93, y + 0.02], [x + 0.88, -0.93, y + 0.02], [x + 0.88, -0.35, y + 0.02], [x + 0.12, -0.35, y + 0.02], { f: [255 * st.glut[0], 255 * st.glut[1], 255 * st.glut[2]], e: 0.35 });
    n.kasten(x, 0, y, x + 0.09, 0.08, y + 1, S, "u"); n.kasten(x + 0.91, 0, y, x + 1, 0.08, y + 1, S, "u"); n.kasten(x, 0, y - 0.06, x + 1, 0.12, y + 0.04, S, "u");
  }

  // ---- Kammer der Kerzen: runder Saal ----------------------------------------------------------------------
  function saal() {
    const st = Object.assign({}, EBENE[3], { amb: [0.05, 0.026, 0.040], glut: [1.0, 0.62, 0.32] }), n = new G3.Netz(), lichter = [], flammen = [], cx = 25, cz = 25, R = 10.05, seg = 64, H = 2.6;
    const o = { l: L.fliesen, f: [215, 205, 205], g: 0.3 };
    for (let i = 0; i < 20; i++) for (let j = 0; j < seg; j++) {                                                         // Bodenscheibe in Ringen
      const r0 = R * i / 20, r1 = R * (i + 1) / 20, a = j / seg * TAU, b = (j + 1) / seg * TAU;
      n.flaeche([cx + Math.cos(b) * r0, 0, cz + Math.sin(b) * r0], [cx + Math.cos(a) * r0, 0, cz + Math.sin(a) * r0], [cx + Math.cos(a) * r1, 0, cz + Math.sin(a) * r1], [cx + Math.cos(b) * r1, 0, cz + Math.sin(b) * r1], o);
    }
    for (let j = 0; j < seg; j++) {
      const a = j / seg * TAU, b = (j + 1) / seg * TAU, m = (a + b) / 2, sued = Math.sin(m) > 0.25, h = H, x0 = cx + Math.cos(a) * R, z0 = cz + Math.sin(a) * R, x1 = cx + Math.cos(b) * R, z1 = cz + Math.sin(b) * R, kn = sued ? 1 : 0;
      wand(n, x0, z0, x1, z1, -Math.cos(m), -Math.sin(m), h, L.ziegel, kn);
      n.flaeche([x0, h, z0], [x1, h, z1], [cx + Math.cos(b) * (R + 1.2), h, cz + Math.sin(b) * (R + 1.2)], [cx + Math.cos(a) * (R + 1.2), h, cz + Math.sin(a) * (R + 1.2)], { l: L.fels, f: [70, 62, 66], k: kn });
      if (j % 4 === 0) {                                                                                                  // Halbsaeulen
        const px = cx + Math.cos(a) * (R - 0.12), pz = cz + Math.sin(a) * (R - 0.12), kk = Math.sin(a) > 0.2 ? 1 : 0;
        n.rohr([px, 0, pz], [px, H, pz], [[0, 0.34], [0.05, 0.34], [0.08, 0.24], [0.1, 0.2], [0.86, 0.19], [0.88, 0.25], [0.92, 0.3], [1, 0.34], [1, 0]], 12, { l: L.fels, f: [225, 205, 200], k: kk });
        if (!kk && j % 8 === 4) { const fx = cx + Math.cos(a) * (R - 0.42), fz = cz + Math.sin(a) * (R - 0.42); fackel(n, fx, 1.3, fz); flammen.push({ x: fx, y: 1.33, z: fz + 0.03, s: 0.24, g: j / 8 % 4 | 0 }); lichter.push({ x: fx, y: 1.4, z: fz, r: 6.5, i: 0.9, g: j / 8 % 4 | 0 }); }
      } else if (j % 4 === 2 && !sued) {                                                                                  // hohe rote Fenster
        const px = cx + Math.cos(m) * (R - 0.02), pz = cz + Math.sin(m) * (R - 0.02);
        n.mit(q => { q.kasten(-0.2, 0.75, 0, 0.2, 1.7, 0.03, { f: "#c02a1c", e: 0.28 }, "uoh"); for (let i = 0; i < 6; i++) { const w = i / 6 * Math.PI, w2 = (i + 1) / 6 * Math.PI; q.dreieck([0, 1.7, 0.03], [Math.cos(w) * 0.2, 1.7 + Math.sin(w) * 0.3, 0.03], [Math.cos(w2) * 0.2, 1.7 + Math.sin(w2) * 0.3, 0.03], { f: "#e0503a", e: 0.32 }); }
          for (let i = 0; i < 5; i++) q.kasten(-0.2, 0.75 + i * 0.22, 0.03, 0.2, 0.765 + i * 0.22, 0.045, { f: "#120a0c" }); q.kasten(-0.01, 0.75, 0.03, 0.01, 1.98, 0.045, { f: "#120a0c" }); q.kasten(-0.27, 0.66, 0, 0.27, 0.75, 0.09, { l: L.fels }); }, mm => { G3.M.schiebe(mm, px, 0, pz); G3.M.drehY(mm, -m - Math.PI / 2); });
      }
    }
    return { stil: st, netz: n.fertig(), lichter: lichter, flammen: flammen, dicht: (x, y) => (x + 0.5 - 25) ** 2 + (y + 0.5 - 25) ** 2 > 110, decke: true, rund: [25, 25, 10.05], runen: true };
  }

  // ---- Dorf Hollenfurt -----------------------------------------------------------------------------------------
  function tanne(n, x, z, s, sd) {
    const f = [34 + r(sd, 1, 5) * 18, 62 + r(sd, 2, 5) * 24, 44 + r(sd, 3, 5) * 12];
    n.rohr([x, 0, z], [x, 0.5 * s, z], [[0, 0.085 * s], [1, 0.06 * s]], 6, { f: "#3a2a1e", l: L.holz });
    for (let i = 0; i < 4; i++) {
      const y = (0.32 + i * 0.42) * s, R = (0.62 - i * 0.135) * s, h = 0.68 * s, d = 0.72 + i * 0.13, w = r(sd, i, 6) * 3, erst = n.p.length / 3, sg = 9;
      for (let k = 0; k <= sg * 2; k++) {                                                                                   // gezackter Kegel
        const a = k / (sg * 2) * TAU + w, rr = R * (k % 2 ? 1 : 0.72), c = Math.cos(a), q = Math.sin(a);
        n.ecke(x + c * rr, y - (k % 2 ? 0.07 * s : 0), z + q * rr, c * 0.8, 0.6, q * 0.8, { f: f, s: d * (k % 2 ? 1.25 : 0.55), k: 2 }); n.ecke(x, y + h, z, c * 0.5, 0.86, q * 0.5, { f: [214, 222, 234], k: 2 });      // oben liegt Schnee
      }
      for (let k = 0; k < sg * 2; k++) n.i.push(erst + k * 2, erst + k * 2 + 1, erst + k * 2 + 2);
    }
  }
  function laubbaum(n, x, z, s, sd) {
    const F = [[176, 96, 30], [196, 122, 36], [142, 72, 26], [120, 108, 44]][Math.floor(r(sd, 1, 7) * 4)];
    n.rohr([x, 0, z], [x + 0.05, 0.85 * s, z], [[0, 0.14 * s], [0.12, 0.09 * s], [1, 0.05 * s]], 7, { f: "#43332a", l: L.holz });
    for (let i = 0; i < 4; i++) { const a = i * 1.7 + sd; n.kapsel([x + 0.02, 0.6 * s, z], [x + Math.cos(a) * 0.32 * s, (0.95 + i * 0.06) * s, z + Math.sin(a) * 0.32 * s], 0.035 * s, 0.018 * s, 5, { f: "#43332a" }); }
    for (let i = 0; i < 46; i++) {                                                                                         // Laub: viele kleine Buescheln
      const a = r(sd, i, 8) * TAU, h = r(sd, i, 9) * 2 - 1, q = Math.sqrt(1 - h * h) * (0.55 + 0.45 * r(sd, i, 10)), px = x + Math.cos(a) * q * 0.58 * s, py = (1.32 + h * 0.42) * s, pz = z + Math.sin(a) * q * 0.58 * s, g = (0.11 + r(sd, i, 11) * 0.09) * s;
      const weiss = h > 0.45 && r(sd, i, 13) > 0.35; n.kugel(px, py, pz, g * 1.25, g * 0.8, g * 1.25, { f: weiss ? [206, 214, 226] : F, s: 0.62 + (h + 1) * 0.28 + r(sd, i, 12) * 0.3, k: 2 }, 5);
    }
  }
  function dach(n, x0, x1, z0, z1, y, h, f, ue) {         // Satteldach, First entlang x
    const zm = (z0 + z1) / 2, d = 0.09, o = { l: L.schindel, f: f }, B = { l: L.holz, f: [120, 95, 75] }; x0 -= ue; x1 += ue; const zs = z1 + ue, zn = z0 - ue, k = h / ((z1 - z0) / 2), ys = y - k * ue;
    n.flaeche([x0, ys + d, zs], [x1, ys + d, zs], [x1, y + h + d, zm], [x0, y + h + d, zm], o); n.flaeche([x1, ys + d, zn], [x0, ys + d, zn], [x0, y + h + d, zm], [x1, y + h + d, zm], o);
    n.flaeche([x0, ys, zs], [x1, ys, zs], [x1, ys + d, zs], [x0, ys + d, zs], B); n.flaeche([x0, ys, zn], [x0, y + h, zm], [x0, y + h + d, zm], [x0, ys + d, zn], B); n.flaeche([x0, y + h, zm], [x0, ys, zs], [x0, ys + d, zs], [x0, y + h + d, zm], B); n.flaeche([x1, ys, zs], [x1, y + h, zm], [x1, y + h + d, zm], [x1, ys + d, zs], B); n.flaeche([x1, y + h, zm], [x1, ys, zn], [x1, ys + d, zn], [x1, y + h + d, zm], B);
    n.flaeche([x1, ys, zs], [x0, ys, zs], [x0, y + h, zm], [x1, y + h, zm], B); n.kapsel([x0, y + h + d, zm], [x1, y + h + d, zm], 0.05, 0.05, 6, { l: L.schindel, f: f, s: 0.8 });
  }
  function fenster(n, x, y, z, b, h, f, li, sd, bogen) {   // f = Farbe des Lichts, "" = dunkel
    n.kasten(x - 0.05, y - 0.05, z, x + b + 0.05, y + h + (bogen ? 0 : 0.05), z + 0.03, { l: L.holz, f: [95, 72, 55] }, "h"); n.kasten(x, y, z + 0.01, x + b, y + h, z + 0.036, f ? { f: f, e: 0.62 } : { f: "#141a26", g: 0.8 }, "h");
    if (bogen) for (let i = 0; i < 6; i++) { const w = i / 6 * Math.PI, v = (i + 1) / 6 * Math.PI; n.dreieck([x + b / 2, y + h, z + 0.035], [x + b / 2 + Math.cos(w) * b / 2, y + h + Math.sin(w) * b * 0.7, z + 0.035], [x + b / 2 + Math.cos(v) * b / 2, y + h + Math.sin(v) * b * 0.7, z + 0.035], { f: f, e: 0.62 }); }
    const s = { f: "#1c120c" }; n.kasten(x + b / 2 - 0.012, y, z + 0.036, x + b / 2 + 0.012, y + h, z + 0.05, s, "h"); n.kasten(x, y + h / 2 - 0.012, z + 0.036, x + b, y + h / 2 + 0.012, z + 0.05, s, "h"); n.kasten(x - 0.08, y - 0.1, z, x + b + 0.08, y - 0.05, z + 0.1, { l: L.holz, f: [120, 95, 75] }, "h");
    if (f) li.push({ x: x + b / 2, y: 0.6, z: z + 0.25, r: 3.0, i: 0.62, g: sd % 4 });
  }
  function haus(n, b, li, fl, rauch) {
    if (b.art === "huette") return huette(n, b, li, fl, rauch);
    const x0 = b.x, x1 = b.x + b.w, z0 = b.y, z1 = b.y + b.h, kap = b.art === "kapelle", sch = b.art === "schmiede", wirt = b.art === "wirtshaus", H = kap ? 1.9 : (wirt ? 1.5 : 1.25), tx = b.x + b.tuer;
    const W = { l: kap ? L.quader : (sch ? L.bruchstein : L.putz), f: kap ? [235, 232, 225] : (sch ? [205, 200, 195] : [235, 222, 200]) }, B = { l: L.holz, f: [105, 80, 62] };
    n.flaeche([x0, 0, z1], [x1, 0, z1], [x1, H, z1], [x0, H, z1], W); n.flaeche([x0, 0, z0], [x0, 0, z1], [x0, H, z1], [x0, H, z0], W); n.flaeche([x1, 0, z1], [x1, 0, z0], [x1, H, z0], [x1, H, z1], W); n.flaeche([x1, 0, z0], [x0, 0, z0], [x0, H, z0], [x1, H, z0], W);
    const zm = (z0 + z1) / 2, dh = kap ? 1.9 : (wirt ? 1.55 : 1.3); n.dreieck([x0, H, z0], [x0, H, z1], [x0, H + dh, zm], W); n.dreieck([x1, H, z1], [x1, H, z0], [x1, H + dh, zm], W);
    n.kasten(x0 - 0.06, 0, z1, x1 + 0.06, 0.16, z1 + 0.06, { l: L.bruchstein, f: [190, 185, 180] }, "hu");
    dach(n, x0, x1, z0, z1, H, dh, sch ? [96, 88, 92] : (kap ? [92, 98, 122] : (wirt ? [150, 92, 60] : (b.dunkel ? [120, 78, 70] : [168, 86, 66]))), 0.28);
    if (b.art === "haus" || wirt) {                       // Fachwerk
      for (let i = 0; i <= b.w; i++) { const q = Math.min(x1 - 0.1, x0 + i); n.kasten(q, 0.1, z1, q + 0.1, H, z1 + 0.035, B, "hu"); }
      n.kasten(x0, H - 0.12, z1, x1, H, z1 + 0.045, B, "h"); n.kasten(x0, 0.62, z1, x1, 0.69, z1 + 0.03, B, "h");
      for (let i = 0; i < b.w; i++) if (i !== b.tuer && i % 2 === 0) n.mit(q => q.kasten(-0.035, -0.48, 0, 0.035, 0.48, 0.028, B, "h"), m => { G3.M.schiebe(m, x0 + i + 0.52, 0.42, z1); G3.M.drehZ(m, i % 4 ? 0.85 : -0.85); });
    }
    if (kap) {
      for (let i = 0; i <= 3; i++) { const q = x0 + i * b.w / 3; n.kasten(q - 0.12, 0, z1, q + 0.12, 1.35, z1 + 0.28, W, "hu"); n.flaeche([q - 0.12, 1.35, z1 + 0.28], [q + 0.12, 1.35, z1 + 0.28], [q + 0.12, 1.62, z1], [q - 0.12, 1.62, z1], { l: L.fels }); }
      const mx = (x0 + x1) / 2, tz = z0 + 1.3, T = 0.95, TH = 5.2; n.kasten(mx - T, 0, tz - T, mx + T, TH, tz + T, W, "u"); n.kasten(mx - T - 0.08, TH - 0.12, tz - T - 0.08, mx + T + 0.08, TH, tz + T + 0.08, { l: L.fels }); n.kasten(mx - T - 0.05, 3.2, tz - T - 0.05, mx + T + 0.05, 3.3, tz + T + 0.05, { l: L.fels });
      const sp = [mx, TH + 2.6, tz], D = { l: L.schindel, f: [84, 90, 116] }, e = T + 0.16; n.dreieck([mx - e, TH, tz + e], [mx + e, TH, tz + e], sp, D); n.dreieck([mx + e, TH, tz + e], [mx + e, TH, tz - e], sp, D); n.dreieck([mx + e, TH, tz - e], [mx - e, TH, tz - e], sp, D); n.dreieck([mx - e, TH, tz - e], [mx - e, TH, tz + e], sp, D);
      n.kasten(mx - 0.02, TH + 2.5, tz - 0.02, mx + 0.02, TH + 3.2, tz + 0.02, { f: "#c8a860", g: 0.7 }); n.kasten(mx - 0.17, TH + 2.92, tz - 0.02, mx + 0.17, TH + 2.97, tz + 0.02, { f: "#c8a860", g: 0.7 });
      n.kasten(mx - 0.32, 3.55, tz + T, mx + 0.32, 4.5, tz + T + 0.02, { f: "#0a0909" }, "h"); n.kugel(mx, 4.0, tz + T - 0.05, 0.24, 0.27, 0.12, { f: "#9a7c3a", g: 0.65 }, 10);
      fenster(n, x0 + 0.75, 0.62, z1, 0.42, 0.7, "#7a5cf0", li, 1, true); fenster(n, x1 - 1.17, 0.62, z1, 0.42, 0.7, "#e0404a", li, 2, true);
    }
    if (!kap) { const cx = x0 + b.w * 0.74, cz = z0 + b.h * 0.34; n.kasten(cx, H, cz, cx + 0.42, H + dh + 0.55, cz + 0.42, { l: L.ziegel, f: [190, 180, 175] }, "u"); n.kasten(cx - 0.05, H + dh + 0.5, cz - 0.05, cx + 0.47, H + dh + 0.6, cz + 0.47, { l: L.fels }); if (!b.dunkel && (!b.meins || hausNeu())) rauch.push([cx + 0.21, H + dh + 0.65, cz + 0.21]); }
    if (sch) {                                            // offene Esse, Amboss
      n.kasten(tx - 0.45, 0.02, z1 - 0.01, tx + 1.35, 1.08, z1 + 0.02, { f: "#0b0605" }, "h"); n.kasten(tx - 0.6, 0, z1, tx - 0.42, 1.2, z1 + 0.1, B, "hu"); n.kasten(tx + 1.32, 0, z1, tx + 1.5, 1.2, z1 + 0.1, B, "hu"); n.kasten(tx - 0.65, 1.08, z1, tx + 1.55, 1.22, z1 + 0.14, B, "h");
      n.kasten(tx - 0.1, 0.02, z1 + 0.02, tx + 1.0, 0.42, z1 + 0.34, { l: L.ziegel }, "hu"); n.kasten(tx, 0.42, z1 + 0.05, tx + 0.9, 0.47, z1 + 0.3, { f: "#ff7a24", e: 0.95 }, "hu");
      for (let i = 0; i < 9; i++) stein(n, tx + 0.08 + i * 0.09, z1 + 0.12 + (i % 3) * 0.06, 0.05, i);
      li.push({ x: tx + 0.45, y: 0.7, z: z1 + 0.5, r: 5.5, i: 1.5, g: 0 }); fl.push({ x: tx + 0.3, y: 0.46, z: z1 + 0.18, s: 0.2, g: 0 }, { x: tx + 0.62, y: 0.46, z: z1 + 0.18, s: 0.24, g: 1 });
      const ax = tx + 1.95, az = z1 + 0.35; n.rohr([ax, 0, az], [ax, 0.3, az], [[0, 0.17], [1, 0.15], [1, 0]], 9, B); n.kasten(ax - 0.07, 0.3, az - 0.07, ax + 0.07, 0.38, az + 0.07, { f: "#55555e", g: 0.6 }); n.kasten(ax - 0.17, 0.38, az - 0.08, ax + 0.13, 0.46, az + 0.08, { f: "#6e6e78", g: 0.75 }); n.rohr([ax + 0.13, 0.43, az], [ax + 0.3, 0.44, az], [[0, 0.04], [1, 0.005]], 6, { f: "#6e6e78", g: 0.75 });
      fenster(n, x1 - 1.1, 0.5, z1, 0.45, 0.42, "#ffb257", li, 3);
    } else {                                              // Tuer mit Bogen
      const D = 0.8, dx = tx + 0.1, h = kap ? 1.15 : 0.85; n.kasten(dx - 0.09, 0, z1, dx, h, z1 + 0.09, { l: L.fels }, "hu"); n.kasten(dx + D, 0, z1, dx + D + 0.09, h, z1 + 0.09, { l: L.fels }, "hu"); n.kasten(dx, 0, z1, dx + D, h, z1 + 0.04, { l: L.holz, f: kap ? [92, 72, 62] : [120, 90, 66] }, "hu");
      if (kap) for (let i = 0; i < 8; i++) { const w = i / 8 * Math.PI, v = (i + 1) / 8 * Math.PI, q = D / 2, c = dx + q; n.dreieck([c, h, z1 + 0.04], [c + Math.cos(w) * q, h + Math.sin(w) * 0.4, z1 + 0.04], [c + Math.cos(v) * q, h + Math.sin(v) * 0.4, z1 + 0.04], { l: L.holz, f: [92, 72, 62] }); n.block(c + Math.cos((w + v) / 2) * (q + 0.05), h + Math.sin((w + v) / 2) * 0.45, z1 + 0.05, 0.12, 0.2, 0.1, { l: L.fels }, 0, 0, (w + v) / 2 - Math.PI / 2); }
      else n.kasten(dx - 0.12, h, z1, dx + D + 0.12, h + 0.1, z1 + 0.1, B, "h");
      for (const y of [0.18, h - 0.25]) n.kasten(dx + 0.03, y, z1 + 0.04, dx + D - 0.15, y + 0.05, z1 + 0.055, { f: "#2a282c", g: 0.5 }, "h"); n.kugel(dx + D - 0.12, h * 0.5, z1 + 0.07, 0.03, 0.03, 0.02, { f: "#c8a860", g: 0.7 }, 6);
      n.kasten(dx - 0.15, 0, z1, dx + D + 0.15, 0.06, z1 + 0.32, { l: L.fels, f: [225, 220, 215] }, "hu");
      if (b.dunkel) { for (const q of [x0 + 0.45, x1 - 1.0]) { n.kasten(q - 0.04, 0.42, z1, q + 0.49, 0.92, z1 + 0.045, { l: L.holz, f: [88, 70, 58] }, "h"); n.kasten(q + 0.215, 0.42, z1 + 0.045, q + 0.235, 0.92, z1 + 0.05, { f: "#140d08" }, "h"); n.kapsel([q, 0.5, z1 + 0.06], [q + 0.45, 0.85, z1 + 0.06], 0.026, 0.026, 5, { l: L.holz, f: [110, 86, 66] }); } }      // Laeden zu, ein Brett quer darueber
      else if (wirt) {
        for (const q of [0.5, 1.6, 5.2, 6.6]) fenster(n, x0 + q, 0.5, z1, 0.55, 0.5, "#ffb055", li, b.x + q * 3); wirtshausSchild(n, dx + D + 0.45, z1, B);
        for (const q of [4.95, 6.35]) { n.kasten(x0 + q, 0.24, z1 + 0.22, x0 + q + 1.05, 0.29, z1 + 0.46, B); for (const w of [0.12, 0.88]) n.kasten(x0 + q + w, 0, z1 + 0.26, x0 + q + w + 0.06, 0.24, z1 + 0.42, B, "u"); } fass(n, x0 + 0.4, z1 + 0.4, 0); fass(n, x0 + 0.85, z1 + 0.36, 0); li.push({ x: dx + D + 0.5, y: 0.9, z: z1 + 0.5, r: 4.2, i: 0.9, g: 1 });
      } else if (!kap) {
        const F = b.meins && !hausNeu() ? "" : "#ffb868"; fenster(n, x0 + (b.tuer > 1 ? 0.45 : 2.3), 0.45, z1, 0.45, 0.42, F, li, b.x); if (b.w >= 5) fenster(n, x1 - 1.0, 0.45, z1, 0.45, 0.42, F, li, b.x + 5);
        const lx = dx + D + 0.24; n.kapsel([lx, 0.92, z1], [lx, 0.92, z1 + 0.2], 0.012, 0.012, 5, { f: "#1c1a1e" }); n.kasten(lx - 0.045, 0.72, z1 + 0.13, lx + 0.045, 0.86, z1 + 0.23, { f: "#ffd48a", e: 0.9 }); n.kasten(lx - 0.06, 0.86, z1 + 0.115, lx + 0.06, 0.89, z1 + 0.245, { f: "#1c1a1e" }); li.push({ x: lx, y: 0.8, z: z1 + 0.35, r: 3.2, i: 0.7, g: 2 });
      }
    }
  }
  function wirtshausSchild(n, x, z, B) {                  // Eisenarm mit einem Blechlamm
    const E = { f: "#2a282c", g: 0.5 }; n.kapsel([x, 1.28, z], [x, 1.28, z + 0.62], 0.016, 0.014, 5, E); n.kapsel([x, 1.08, z], [x, 1.26, z + 0.34], 0.012, 0.012, 5, E); for (const q of [0.2, 0.54]) n.kapsel([x, 1.27, z + q], [x, 1.16, z + q], 0.007, 0.007, 4, E);
    n.kasten(x - 0.015, 0.8, z + 0.14, x + 0.015, 1.16, z + 0.6, { l: L.holz, f: [150, 118, 84] }); for (const s of [1, -1]) { n.kugel(x + s * 0.02, 0.98, z + 0.36, 0.012, 0.075, 0.12, { f: "#e6dfcc" }, 8); n.kugel(x + s * 0.022, 1.04, z + 0.49, 0.012, 0.045, 0.05, { f: "#d8cfb8" }, 7); for (const q of [0.29, 0.43]) n.kapsel([x + s * 0.02, 0.92, z + q], [x + s * 0.02, 0.85, z + q], 0.01, 0.008, 4, { f: "#3a3028" }); }
  }
  // ---- Am anderen Ufer: Afras Huette, Kessel, Kraeutergestell, Boot, das Fuhrwerk ------------------------------------------
  const BUND = [[92, 112, 62], [142, 132, 70], [112, 82, 122], [128, 96, 62]];
  function buendel(n, x, y, z, sd) { n.kapsel([x, y, z], [x, y - 0.05, z], 0.012, 0.018, 4, { f: "#6a5a3a" }); for (let i = 0; i < 6; i++) { const w = i / 6 * TAU + sd, q = 0.05 + r(sd, i, 92) * 0.05; n.kapsel([x, y - 0.05, z], [x + Math.cos(w) * q, y - 0.24 - r(sd, i, 93) * 0.1, z + Math.sin(w) * q], 0.012, 0.022, 4, { f: BUND[(sd + (i > 3 ? 1 : 0)) % 4] }); } }
  function huette(n, b, li, fl, rauch) {
    const x0 = b.x, x1 = b.x + b.w, z0 = b.y, z1 = b.y + b.h, H = 1.34, tx = b.x + b.tuer + 0.1, D = 0.8, W = { l: L.holz, f: [150, 122, 96] }, B = { l: L.holz, f: [92, 72, 56] }, zm = (z0 + z1) / 2, dh = 1.45;
    n.flaeche([x0, 0, z1], [x1, 0, z1], [x1, H, z1], [x0, H, z1], W); n.flaeche([x0, 0, z0], [x0, 0, z1], [x0, H, z1], [x0, H, z0], W); n.flaeche([x1, 0, z1], [x1, 0, z0], [x1, H, z0], [x1, H, z1], W); n.flaeche([x1, 0, z0], [x0, 0, z0], [x0, H, z0], [x1, H, z0], W); n.dreieck([x0, H, z0], [x0, H, z1], [x0, H + dh, zm], W); n.dreieck([x1, H, z1], [x1, H, z0], [x1, H + dh, zm], W);
    n.kasten(x0 - 0.08, 0, z1, x1 + 0.08, 0.3, z1 + 0.09, { l: L.bruchstein, f: [178, 176, 170] }, "hu"); for (let i = 0; i <= b.w; i++) n.kapsel([x0 + i, 0, z1 + 0.05], [x0 + i + (r(i, 1, 94) - 0.5) * 0.12, H, z1 + 0.05], 0.06, 0.05, 6, B);
    // Strohdach voller Moos, die Kante hangelt sich krumm dahin; oben liegt der Schnee nur stellenweise
    for (const s of [1, -1]) n.tuch(22, 9, (q, v) => { const u = s > 0 ? 1 - q : q, x = x0 - 0.2 + u * (b.w + 0.4), t = v * 1.07, wel = Math.sin(u * 17 + s) * 0.03 + Math.sin(u * 41) * 0.018; return [x, H + dh * (1 - t) + 0.1 - Math.sin(u * Math.PI) * 0.12 * (1 - v) + wel * v, zm + s * (z1 - zm) * t + wel * v * 0.7, 0, 0.75 + 0.25 * Math.sin(u * 90 + v * 7)]; }, { l: L.stoff, f: [124, 118, 72] }, true);
    for (let i = 0; i < 70; i++) { const t = 0.1 + r(i, 2, 94) * 0.88, x = x0 - 0.05 + r(i, 4, 94) * (b.w + 0.1), sch = i % 9 === 0, g = sch ? 0.22 : 0.07 + r(i, 3, 94) * 0.1; n.kugel(x, H + dh * (1 - t) + (sch ? 0.11 : 0.08), zm + (z1 - zm) * t, g * (1.1 + r(i, 8, 94)), 0.05, g, { f: sch ? [206, 217, 232] : [104 + r(i, 6, 94) * 26, 112 + r(i, 7, 94) * 18, 58], l: sch ? 0 : L.stoff }, 7); }
    n.kapsel([x0 - 0.2, H + dh + 0.12, zm], [x1 + 0.2, H + dh + 0.12, zm], 0.09, 0.09, 7, { l: L.stoff, f: [110, 104, 64] });
    const cx = x0 + 3.7, cz = z0 + 1.3; for (let i = 0; i < 5; i++) n.block(cx + (i % 2) * 0.05, H + 0.9 + i * 0.34, cz, 0.46 - i * 0.02, 0.36, 0.44, { l: L.bruchstein, f: [172, 166, 160] }, (i - 2) * 0.09, 0, (i % 2 - 0.5) * 0.05); rauch.push([cx, H + 2.6, cz], [cx, H + 2.6, cz]);
    n.kasten(tx, 0, z1, tx + D, 0.86, z1 + 0.08, { l: L.holz, f: [104, 66, 50] }, "hu"); n.kapsel([tx - 0.1, 0.92, z1 + 0.08], [tx + D + 0.1, 0.9, z1 + 0.08], 0.06, 0.05, 6, B); for (const y of [0.2, 0.62]) n.kasten(tx + 0.03, y, z1 + 0.08, tx + D - 0.1, y + 0.05, z1 + 0.095, { f: "#2a282c", g: 0.5 }, "h"); n.kasten(tx - 0.2, 0, z1, tx + D + 0.2, 0.05, z1 + 0.42, { l: L.fels, f: [205, 200, 195] }, "hu");
    n.kugel(tx + D / 2, 1.05, z1 + 0.12, 0.06, 0.05, 0.05, { f: "#cfc6aa" }, 8); n.kugel(tx + D / 2, 1.02, z1 + 0.19, 0.025, 0.022, 0.06, { f: "#cfc6aa" }, 6); for (const s of [1, -1]) n.kapsel([tx + D / 2 + s * 0.04, 1.09, z1 + 0.1], [tx + D / 2 + s * 0.17, 1.2, z1 + 0.06], 0.016, 0.004, 5, { f: "#8a7a5c" });                    // ein Gehoern ueber der Tuer
    fenster(n, x0 + 0.55, 0.44, z1, 0.5, 0.4, "#ffc46a", li, 7); fenster(n, x1 - 1.15, 0.44, z1, 0.5, 0.4, "#ffc46a", li, 11);
    for (let i = 0; i < 9; i++) { const x = x0 + 0.1 + i * 0.58; if (x > tx - 0.15 && x < tx + D + 0.1) continue; buendel(n, x, H - 0.1, z1 + 0.26, i); } li.push({ x: tx + D / 2, y: 0.9, z: z1 + 0.6, r: 3.6, i: 0.7, g: 2 });
    for (let j = 0; j < 4; j++) for (let i = 0; i < 6 - j; i++) n.kapsel([x1 + 0.12, 0.07 + j * 0.12, z1 - 1.5 + i * 0.15 + j * 0.07], [x1 + 0.55, 0.07 + j * 0.12, z1 - 1.5 + i * 0.15 + j * 0.07], 0.065, 0.065, 6, { l: L.holz, f: [150, 118, 88] });                                 // Holzstoss
  }
  function kessel(n, x, z, li, fl) {
    const H = { l: L.holz, f: [110, 86, 64] }, E = { f: "#26242a", g: 0.5 }; for (let i = 0; i < 3; i++) { const w = i / 3 * TAU + 0.5; n.kapsel([x + Math.cos(w) * 0.62, 0, z + Math.sin(w) * 0.62], [x - Math.cos(w) * 0.06, 1.5, z - Math.sin(w) * 0.06], 0.036, 0.026, 6, H); } n.kapsel([x, 1.42, z], [x, 0.78, z], 0.01, 0.01, 4, E);
    n.rohr([x, 0.3, z], [x, 0.68, z], [[0, 0], [0, 0.16], [0.25, 0.27], [0.6, 0.3], [0.86, 0.25], [0.92, 0.29], [1, 0.29], [1, 0.24], [0.8, 0]], 14, E); n.rohr([x, 0.6, z], [x, 0.61, z], [[0, 0.24], [1, 0.24], [1, 0]], 14, { f: "#5a6a34", e: 0.1, g: 0.6 }); for (let i = 0; i < 9; i++) { const w = i / 9 * TAU; stein(n, x + Math.cos(w) * 0.46, z + Math.sin(w) * 0.46, 0.13, i); }
    for (let i = 0; i < 4; i++) { const w = i * 0.8; n.kapsel([x - Math.cos(w) * 0.3, 0.06, z - Math.sin(w) * 0.3], [x + Math.cos(w) * 0.3, 0.09, z + Math.sin(w) * 0.3], 0.045, 0.04, 6, { l: L.holz, f: [70, 48, 36] }); } fl.push({ x: x - 0.08, y: 0.08, z: z + 0.06, s: 0.26, g: 0 }, { x: x + 0.12, y: 0.08, z: z - 0.02, s: 0.2, g: 2 }); li.push({ x: x, y: 0.5, z: z + 0.2, r: 6.4, i: 1.5, g: 0 });
  }
  function gestell(n, x, z, b) { const H = { l: L.holz, f: [120, 94, 70] }; for (const s of [0, b]) { n.kapsel([x + s, 0, z - 0.16], [x + s, 1.15, z], 0.03, 0.026, 6, H); n.kapsel([x + s, 0, z + 0.16], [x + s, 1.15, z], 0.03, 0.026, 6, H); } for (const y of [1.12, 0.74]) { n.kapsel([x - 0.1, y, z], [x + b + 0.1, y, z], 0.018, 0.018, 5, H); for (let i = 0; i < b / 0.27; i++) buendel(n, x + 0.14 + i * 0.27, y, z, i + (y > 1 ? 0 : 5)); } }
  function boot(n, x, z, w) { n.mit(q => { for (const o of [{ l: L.holz, f: [128, 100, 76] }]) q.tuch(14, 8, (u, v) => { const l = (u - 0.5) * 2.4, b = 0.44 * Math.sqrt(Math.max(0, 1 - Math.pow(l / 1.21, 2))), a = (v - 0.5) * Math.PI; return [l, 0.34 + Math.abs(l) * 0.07 - Math.cos(a) * 0.32, Math.sin(a) * b]; }, o, true); for (const l of [-0.45, 0.4]) q.kasten(l, 0.24, -0.4, l + 0.18, 0.28, 0.4, { l: L.holz, f: [150, 118, 88] }); q.kapsel([-0.9, 0.42, 0.2], [0.9, 0.4, -0.1], 0.02, 0.02, 5, { l: L.holz, f: [150, 118, 88] }); q.kasten(0.86, 0.38, -0.14, 1.2, 0.41, -0.02, { l: L.holz, f: [150, 118, 88] }); }, m => { G3.M.schiebe(m, x, 0, z); G3.M.drehY(m, w); G3.M.drehX(m, 0.16); }); }
  function rad(q, x, z, y) { const H = { l: L.holz, f: [116, 90, 68] }; q.rohr([x, y, z - 0.035], [x, y, z + 0.035], [[0, 0.4], [1, 0.4], [1, 0.32], [0, 0.32]], 18, H); q.rohr([x, y, z - 0.07], [x, y, z + 0.07], [[0, 0], [0, 0.07], [1, 0.07], [1, 0]], 9, H); for (let i = 0; i < 8; i++) { const w = i / 8 * TAU; q.kapsel([x, y, z], [x + Math.cos(w) * 0.34, y + Math.sin(w) * 0.34, z], 0.02, 0.018, 5, H); } }
  function fuhrwerk(n) {                                  // die Raeder halb im Schnee, die Deichsel leer, unter der Plane die Faesser
    n.mit(q => { const H = { l: L.holz, f: [138, 108, 80] }, P = { f: "#a59c84", l: L.stoff }; q.kasten(-1.25, 0.42, -0.5, 1.25, 0.5, 0.5, H); for (const s of [-1, 1]) { q.kasten(-1.25, 0.5, s * 0.5 - 0.03, 1.25, 0.82, s * 0.5 + 0.03, H); rad(q, -0.78, s * 0.62, 0.3); rad(q, 0.8, s * 0.62, 0.3); } q.kasten(1.2, 0.5, -0.5, 1.25, 0.82, 0.5, H); q.kasten(-1.3, 0.78, -0.42, -0.98, 0.84, 0.42, H);
      q.kapsel([-1.25, 0.42, 0], [-2.7, 0.08, 0.1], 0.045, 0.035, 6, H); q.kapsel([-2.5, 0.12, -0.34], [-2.44, 0.12, 0.5], 0.026, 0.026, 5, H); for (let i = 0; i < 6; i++) q.mit(p => fass(p, 0, 0, 0), m => { G3.M.schiebe(m, -0.7 + (i % 3) * 0.55, 0.5, i > 2 ? 0.24 : -0.24); });
      for (let i = 0; i < 4; i++) { const x = -0.9 + i * 0.68; let v = [x, 0.82, -0.5]; for (let k = 1; k <= 8; k++) { const w = k / 8 * Math.PI, p = [x, 0.82 + Math.sin(w) * 0.62, -Math.cos(w) * 0.5]; q.kapsel(v, p, 0.018, 0.018, 4, H); v = p; } } q.tuch(12, 12, (u, v) => { const w = v * Math.PI, x = -0.94 + u * 2.1, riss = u < 0.42 && v > 0.55 ? (v - 0.55) * 0.9 : 0; return [x, 0.84 + Math.sin(w) * 0.64 - riss - Math.sin(u * 14) * 0.02, -Math.cos(w) * 0.52 - riss * 0.4]; }, P, true); },
    m => { G3.M.schiebe(m, WAGEN.x, -0.05, WAGEN.y); G3.M.drehY(m, 0.18); G3.M.drehX(m, -0.09); });
    for (let i = 0; i < 9; i++) n.kugel(WAGEN.x - 1.5 + i * 0.4, 0, WAGEN.y + 0.75 + (i % 3) * 0.14, 0.4, 0.13 + (i % 2) * 0.06, 0.28, { l: L.gras, f: [190, 196, 190] }, 8);
  }
  function marterl(n, x, z, li, fl) { const S = { l: L.fels, f: [215, 210, 204] }; n.kasten(x - 0.2, 0, z - 0.2, x + 0.2, 0.14, z + 0.2, S, "u"); n.kasten(x - 0.11, 0.14, z - 0.11, x + 0.11, 1.0, z + 0.11, S, "u"); n.kasten(x - 0.2, 1.0, z - 0.17, x + 0.2, 1.42, z + 0.17, S); n.kasten(x - 0.12, 1.07, z + 0.17, x + 0.12, 1.34, z + 0.175, { f: "#1a120c" }, "h"); n.kugel(x, 1.2, z + 0.18, 0.05, 0.09, 0.02, { f: "#7a5cc0", e: 0.12 }, 7); dach(n, x - 0.18, x + 0.18, z - 0.2, z + 0.2, 1.42, 0.24, [110, 92, 84], 0.06); fl.push({ x: x + 0.07, y: 1.1, z: z + 0.19, s: 0.05, g: 3 }); li.push({ x: x, y: 1.1, z: z + 0.35, r: 2.8, i: 0.7, g: 3 }); }
  function brueckeBauen(n, li) {
    const y0 = BRUECKE.y - 0.06, y1 = BRUECKE.y + BRUECKE.h + 0.06, a = flussX(BRUECKE.y + 1) - 0.7, e = flussX(BRUECKE.y + 1) + flussB(BRUECKE.y + 1) + 0.7, H = { l: L.holz, f: [136, 108, 82] }, B = { l: L.holz, f: [104, 80, 60] };
    for (const z of [y0 + 0.2, y1 - 0.2]) n.kasten(a, -0.16, z - 0.09, e, -0.035, z + 0.09, B); for (let x = a, i = 0; x < e; x += 0.235, i++) n.block(x + 0.11, -0.012 - r(i, 1, 96) * 0.014, BRUECKE.y + 1 + (r(i, 2, 96) - 0.5) * 0.1, 0.215, 0.05, y1 - y0 + (r(i, 3, 96) - 0.5) * 0.16, { l: L.holz, f: [136, 108, 82].map(q => q * (0.8 + r(i, 4, 96) * 0.36)) }, (r(i, 5, 96) - 0.5) * 0.03);
    for (const z of [y0, y1]) { for (let i = 0; i <= 5; i++) { const x = a + (e - a) * i / 5; n.kapsel([x, -0.2, z], [x, 0.62, z], 0.055, 0.045, 7, B); n.kugel(x, 0.64, z, 0.075, 0.035, 0.075, { f: [222, 228, 238] }, 7); } for (const y of [0.3, 0.56]) n.kapsel([a, y, z], [e, y, z], 0.03, 0.03, 6, H); n.kapsel([a, 0.585, z], [e, 0.585, z], 0.024, 0.024, 5, { f: [214, 222, 234] }); }
    for (const [x, z] of [[a - 0.1, y0 - 0.1], [e + 0.1, y1 + 0.1]]) { n.kasten(x - 0.04, 0, z - 0.04, x + 0.04, 1.3, z + 0.04, B, "u"); n.kasten(x - 0.06, 1.3, z - 0.06, x + 0.06, 1.46, z + 0.06, { f: "#ffce80", e: 0.92 }); n.kasten(x - 0.08, 1.46, z - 0.08, x + 0.08, 1.5, z + 0.08, { f: "#1c1a1e" }); li.push({ x: x, y: 1.1, z: z, r: 5, i: 1.0, g: (x | 0) % 4 }); }
  }
  function abtei(n, li, fl) {
    const W = { l: L.quader, f: [178, 176, 188] }, Z = 7;
    for (let i = 0; i < 42; i++) {
      const x = 15 + i * 0.5, m = Math.abs(x + 0.25 - 25); if (m < 2.9) continue;
      const turm = x < 19 || x >= 32, h = (turm ? 4.4 : 2.7) + r(i, 0, 11) * 1.5 - (turm ? 0 : m * 0.05), d = turm ? 1.6 : 0.8; n.kasten(x, 0, Z - d, x + 0.5, h, Z - (turm ? 0 : 0.12), Object.assign({}, W, { s: 0.88 + r(i, 3, 11) * 0.24 }), "u");
      if (turm && i % 2 === 0 && r(i, 5, 11) > 0.4) n.kasten(x, h, Z - 0.5, x + 0.4, h + 0.35, Z, W, "u");
      if (r(i, 6, 11) > 0.5) stein(n, x + 0.2, Z + 0.2 + r(i, 7, 11) * 0.25, 0.1 + r(i, 8, 11) * 0.12, i);
    }
    for (const wx of [17.1, 20.6, 28.9, 32.6]) { const zf = wx < 19 || wx > 32 ? Z : Z - 0.12; n.kasten(wx, 1.35, zf, wx + 0.55, 2.5, zf + 0.02, { f: "#06060b" }, "h"); for (let i = 0; i < 7; i++) { const w = i / 7 * Math.PI, v = (i + 1) / 7 * Math.PI, c = wx + 0.275; n.dreieck([c, 2.5, zf + 0.02], [c + Math.cos(w) * 0.275, 2.5 + Math.sin(w) * 0.5, zf + 0.02], [c + Math.cos(v) * 0.275, 2.5 + Math.sin(v) * 0.5, zf + 0.02], { f: "#06060b" }); } n.kasten(wx + 0.255, 1.35, zf + 0.02, wx + 0.295, 2.9, zf + 0.06, W, "h"); n.kasten(wx - 0.08, 1.25, zf, wx + 0.63, 1.35, zf + 0.12, { l: L.fels }, "h"); }
    // Tor: Gewaende, Bogen aus Keilsteinen, Treppe in die Tiefe, roter Schein
    for (const s of [-1, 1]) { const x = 25 + s * 2.45; n.kasten(x - 0.45, 0, Z - 1, x + 0.45, 2.0, Z + 0.12, W, "u"); n.kasten(x - 0.52, 1.9, Z - 1, x + 0.52, 2.05, Z + 0.2, { l: L.fels }, "u"); n.rohr([25 + s * 1.92, 0, Z + 0.1], [25 + s * 1.92, 2, Z + 0.1], [[0, 0.16], [0.05, 0.16], [0.08, 0.1], [0.9, 0.1], [0.95, 0.15], [1, 0.16]], 9, { l: L.fels }); }
    for (let i = 0; i < 15; i++) { const w = (i + 0.5) / 15 * Math.PI; n.block(25 + Math.cos(w) * 2.42, 2.02 + Math.sin(w) * 2.3, Z - 0.45, 0.94, 0.52, 1.1, Object.assign({}, W, { s: 0.9 + r(i, 1, 21) * 0.25 }), 0, 0, w); }
    n.kasten(22.1, 4.55, Z - 0.9, 27.9, 5.3, Z - 0.1, W, "u"); n.dreieck([22.4, 5.3, Z - 0.1], [27.6, 5.3, Z - 0.1], [25, 7.2, Z - 0.1], W); n.dreieck([27.6, 5.3, Z - 0.9], [22.4, 5.3, Z - 0.9], [25, 7.2, Z - 0.9], W); n.flaeche([27.6, 5.3, Z - 0.1], [27.6, 5.3, Z - 0.9], [25, 7.2, Z - 0.9], [25, 7.2, Z - 0.1], { l: L.fels }); n.flaeche([22.4, 5.3, Z - 0.9], [22.4, 5.3, Z - 0.1], [25, 7.2, Z - 0.1], [25, 7.2, Z - 0.9], { l: L.fels });
    n.rohr([25, 5.75, Z - 0.1], [25, 5.75, Z - 0.02], [[0, 0.5], [1, 0.5], [1, 0.36], [0.4, 0.36]], 20, { l: L.fels }); n.rohr([25, 5.75, Z - 0.14], [25, 5.75, Z - 0.07], [[1, 0.36], [1, 0]], 20, { f: "#8a1c14", e: 0.3 }); for (let i = 0; i < 8; i++) { const w = i / 8 * TAU; n.kapsel([25, 5.75, Z - 0.05], [25 + Math.cos(w) * 0.37, 5.75 + Math.sin(w) * 0.37, Z - 0.05], 0.018, 0.018, 5, { l: L.fels }); } n.rohr([25, 5.75, Z - 0.08], [25, 5.75, Z - 0.03], [[0, 0.17], [1, 0.17], [1, 0.13], [0, 0.13]], 16, { l: L.fels });
    for (let i = 0; i < 8; i++) { const h = -i * 0.16, z = Z - i * 0.3, d = 1 - i * 0.1; n.flaeche([23.02, h, z], [26.98, h, z], [26.98, h, z - 0.3], [23.02, h, z - 0.3], { l: L.fels, f: [225 * d, 205 * d, 200 * d] }); n.flaeche([23.02, h - 0.16, z - 0.3], [26.98, h - 0.16, z - 0.3], [26.98, h, z - 0.3], [23.02, h, z - 0.3], { l: L.fels, f: [60, 50, 50] }); }
    n.flaeche([23.02, -1.3, Z - 2.45], [26.98, -1.3, Z - 2.45], [26.98, 4.4, Z - 2.45], [23.02, 4.4, Z - 2.45], { f: "#1a0403", e: 0.2 });
    n.flaeche([23, -1.4, Z], [23, -1.4, Z - 2.5], [23, 3, Z - 2.5], [23, 3, Z], { l: L.quader, f: [120, 90, 90] }); n.flaeche([27, -1.4, Z - 2.5], [27, -1.4, Z], [27, 3, Z], [27, 3, Z - 2.5], { l: L.quader, f: [120, 90, 90] });
    li.push({ x: 25, y: 0.7, z: Z + 0.4, r: 5.5, i: 0.9, g: 3, rot: 1 });
    for (const s of [-1, 1]) { const x = 25 + s * 3.35, z = Z + 0.55, o = { f: "#3a363c", g: 0.55 }; n.rohr([x, 0, z], [x, 0.72, z], [[0, 0.2], [0.05, 0.18], [0.1, 0.05], [0.75, 0.045], [0.82, 0.12], [0.95, 0.25], [1, 0.27], [1, 0.2], [0.94, 0]], 10, o); n.kugel(x, 0.72, z, 0.2, 0.06, 0.2, { f: "#ff7a24", e: 0.9 }, 8); fl.push({ x: x, y: 0.72, z: z, s: 0.42, g: s > 0 ? 1 : 2 }); li.push({ x: x, y: 1.1, z: z + 0.1, r: 6.5, i: 1.5, g: s > 0 ? 1 : 2 }); }
  }
  function dorf(e) {
    const n = new G3.Netz(), ost = new G3.Netz(), li = [], fl = [], rauch = [], west = n, st = EBENE[0], G = { l: L.gras, f: [200, 205, 190] };      // ost: alles jenseits des Flusses, wird nur in der Naehe gezeichnet
    for (let y = -4; y < DORF_H + 4; y++) { const a = flussX(y), b = flussX(y + 1), c = a + flussB(y), d = b + flussB(y + 1), loch = y >= 4 && y < 8; n.flaeche([-4, 0, y + 1], [loch ? 22 : b, 0, y + 1], [loch ? 22 : a, 0, y], [-4, 0, y], G); if (loch) n.flaeche([28, 0, y + 1], [b, 0, y + 1], [a, 0, y], [28, 0, y], G); ost.flaeche([d, 0, y + 1], [DORF_B + 5, 0, y + 1], [DORF_B + 5, 0, y], [c, 0, y], G); }
    n.flaeche([22, 0, 8], [28, 0, 8], [28, 0, 7], [22, 0, 7], { l: L.platten, f: [215, 205, 205] });
    const naheWeg = (x, y) => { for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) { const q = e.feld[y + j]; if (q && q[x + i] === 1) return true; } return false; };
    for (let y = 1; y < 49; y++) for (let x = 0; x < DORF_B; x++) {
      const k = e.feld[y][x], a = r(x, y, 41), sd = x * 61 + y, drueben = x > 47 && x + 0.5 > flussX(y) + 2.5, n = drueben ? ost : west;
      if (k === 6 || (x > 43 && imWasser(x + 0.5, y + 0.5, 0.6))) continue;                                               // Wasser und Ufer: ufer()
      if (k === 0 && drueben) { const davor = [1, 2, 3].some(q => (e.feld[y - q] || [])[x] === 1); if (a < (davor ? 0.3 : (naheWeg(x, y) ? 0.72 : 0.3))) tanne(n, x + 0.25 + r(sd, 1, 42) * 0.5, y + 0.25 + r(sd, 2, 42) * 0.5, (davor ? 0.8 : 1.2) + r(sd, 3, 42) * (davor ? 0.35 : 0.85), sd); continue; }          // davor: verdeckte sonst den Weg
      if (k === 0) { if (y < 7 && x >= 15 && x <= 35) continue; const tief = Math.max(5 - x, x - 44, 7 - y, y - 43); if (a < (tief > 5 ? 0.35 : 0.8)) tanne(n, x + 0.25 + r(sd, 1, 42) * 0.5, y + 0.25 + r(sd, 2, 42) * 0.5, 1.15 + r(sd, 3, 42) * 0.75, sd); continue; }
      if (k === 5) { if (r(x, y, 4) < 0.45) tanne(n, x + 0.5, y + 0.5, 1.2 + a * 0.3, sd); else laubbaum(n, x + 0.5, y + 0.5, 1.15 + a * 0.35, sd); for (let i = 0; i < 26; i++) { const w = r(sd, i, 43) * TAU, q = 0.3 + r(sd, i, 44) * 1.3; blatt(n, x + 0.5 + Math.cos(w) * q, y + 0.5 + Math.sin(w) * q, sd + i); } continue; }
      if (k === 1 && !e.weg[y][x] && !(x >= ACKER.x && x < ACKER.x + ACKER.w && y >= ACKER.y && y < ACKER.y + ACKER.h)) {
        for (let i = 0; i < 5; i++) if (r(sd, i, 45) > 0.35) grasbueschel(n, x + r(sd, i, 46), y + r(sd, i, 47), 0.09 + r(sd, i, 48) * 0.1, sd + i);
        if (a > 0.95) stein(n, x + 0.5, y + 0.4, 0.12, sd); if (a > 0.6 && a < 0.7) blatt(n, x + a, y + r(sd, 9, 1), sd);
      }
    }
    function blatt(n, x, z, sd) { const w = r(sd, 1, 49) * TAU, s = 0.035, c = Math.cos(w) * s, q = Math.sin(w) * s, f = [[186, 98, 30], [150, 70, 24], [200, 140, 44]][sd % 3]; n.flaeche([x - c, 0.012, z - q], [x + q, 0.02, z - c], [x + c, 0.012, z + q], [x - q, 0.022, z + c], { f: f }); n.i.push(...n.i.slice(-6).reverse()); }
    function grasbueschel(n, x, z, h, sd) {
      for (let i = 0; i < 4; i++) { const w = r(sd, i, 50) * TAU, c = Math.cos(w), q = Math.sin(w), b = 0.016, kx = c * h * 0.5, kz = q * h * 0.5, e0 = n.p.length / 3, f = [92 + r(sd, i, 51) * 46, 112 + r(sd, i, 52) * 34, 52];
        n.ecke(x - q * b, 0, z + c * b, 0, 1, 0.3, { f: f, s: 0.45, k: 2 }); n.ecke(x + q * b, 0, z - c * b, 0, 1, 0.3, { f: f, s: 0.45, k: 2 }); n.ecke(x + kx, h, z + kz, 0, 1, 0.3, { f: f, s: 1.15, k: 2 }); n.i.push(e0, e0 + 1, e0 + 2, e0, e0 + 2, e0 + 1); }
    }
    for (const b of e.gebaeude) haus(b.x > 48 ? ost : n, b, li, fl, rauch);
    kessel(ost, 61.9, 36.9, li, fl); gestell(ost, 68.9, 37.2, 1.3); boot(ost, 51.9, 39.4, 1.2); fuhrwerk(ost); marterl(ost, 60.4, 28.6, li, fl); brueckeBauen(n, li);
    abtei(n, li, fl);
    { // Brunnen
      const x = 25, z = 23, S = { l: L.bruchstein, f: [230, 228, 225] }, B = { l: L.holz, f: [125, 98, 76] }; n.rohr([x, 0, z], [x, 0.5, z], [[0, 0.98], [0.8, 0.95], [0.82, 1.02], [1, 1.02], [1, 0.76], [0.2, 0.74]], 22, S); n.rohr([x, 0.2, z], [x, 0.25, z], [[1, 0.76], [1, 0]], 22, { f: "#0d1a2a", g: 0.95 });
      for (const s of [-1, 1]) n.kasten(x + s * 0.86 - 0.05, 0.4, z - 0.05, x + s * 0.86 + 0.05, 1.5, z + 0.05, B, "u"); n.kapsel([x - 0.86, 1.32, z], [x + 0.86, 1.32, z], 0.045, 0.045, 7, B); n.kapsel([x + 0.1, 1.3, z], [x + 0.1, 0.82, z], 0.012, 0.012, 5, { f: "#8a7a5c" }); n.rohr([x + 0.1, 0.62, z], [x + 0.1, 0.82, z], [[0, 0.075], [1, 0.1], [1, 0]], 9, B); dach(n, x - 0.95, x + 0.95, z - 0.55, z + 0.55, 1.5, 0.5, [120, 96, 128], 0.14);
    }
    for (const [x, z] of [[22.6, 14.6], [27.4, 19.0], [22.5, 28.6], [27.5, 34.6], [15.2, 15.7], [33.2, 15.7], [16, 38.3], [33, 37.3], [18.2, 29.5], [35.6, 25.6], [42.4, 28.4]]) {   // Wegelaternen
      n.kasten(x - 0.035, 0, z - 0.035, x + 0.035, 1.15, z + 0.035, { l: L.holz, f: [110, 86, 66] }, "u"); n.kapsel([x, 1.12, z], [x + 0.2, 1.16, z], 0.018, 0.018, 5, { f: "#1c1a1e" }); n.kasten(x + 0.14, 0.95, z - 0.055, x + 0.25, 1.11, z + 0.055, { f: "#ffce80", e: 0.92 }); n.kasten(x + 0.125, 1.11, z - 0.07, x + 0.265, 1.145, z + 0.07, { f: "#1c1a1e" }); li.push({ x: x + 0.2, y: 0.95, z: z + 0.05, r: 4.4, i: 0.85, g: (x + z | 0) % 4 });
    }
    for (const [x, z, t] of [[13.7, 14.7, 0], [8.4, 15.25, 0], [35.3, 34.25, 1], [39.6, 34.25, 0], [12.7, 35.3, 1]]) fass(n, x, z, t);
    { const sx = 40.5, sz = 17.7; n.kasten(sx - 0.32, 0, sz - 0.22, sx + 0.32, 0.1, sz + 0.22, { l: L.fels }, "u"); n.kasten(sx - 0.24, 0.1, sz - 0.16, sx + 0.24, 0.42, sz + 0.16, { l: L.fels, f: [215, 215, 225] }, "u"); n.kasten(sx - 0.3, 0.42, sz - 0.2, sx + 0.3, 0.48, sz + 0.2, { l: L.fels }); }
    ufer(n, ost, grasbueschel); acker(n); friedhof(n); stand(n, li, fl); winde(n);
    // Weg-Maske: weiche Raender zwischen Gras und Erde
    const B = DORF_B * 4, mk = new Uint8Array(B * B); for (let y = 0; y < B; y++) for (let x = 0; x < B; x++) { let s = 0, g = 0; for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) { const X = Math.floor((x + 0.5) / 4 + i * 0.27 + (r(x >> 2, y >> 2, 71) - 0.5) * 0.5), Y = Math.floor((y + 0.5) / 4 + j * 0.27 + (r(x >> 2, y >> 2, 72) - 0.5) * 0.5), w = 10 - i * i - j * j; if (w <= 0) continue; g += w; if (X >= 0 && Y >= 0 && X < DORF_B && Y < DORF_H && e.weg[Y][X]) s += w; } mk[y * B + x] = s / g * 255; }
    return { stil: st, netz: n.fertig(), ost: ost.fertig(), weit: DORF_B, lichter: li, flammen: fl, rauch: rauch, weg: mk, dicht: (x, y) => x >= 0 && y >= 0 && x < DORF_B && y < DORF_H && e.feld[y][x] === 3, dorf: true };
  }
  // Die Hollen: Wasser zwischen zwei Boeschungen, am Rand gefroren, Steine, Schilf
  function ufer(n, ost, gras) {
    const E = { l: L.weg, f: [190, 185, 175] }, EIS = { f: [150, 172, 190], g: 0.75 };
    for (let y = -4; y < DORF_H + 4; y += 1) {
      const x0 = flussX(y), v0 = flussX(y + 1), x1 = x0 + flussB(y), v1 = v0 + flussB(y + 1), a = 0.35 + r(y, 1, 61) * 0.35, b = 0.35 + r(y + 1, 1, 61) * 0.35, c = 0.3 + r(y, 2, 61) * 0.4, d = 0.3 + r(y + 1, 2, 61) * 0.4;
      n.flaeche([v0, 0, y + 1], [v0 + b, -0.16, y + 1], [x0 + a, -0.16, y], [x0, 0, y], E); n.flaeche([v1 - d, -0.16, y + 1], [v1, 0, y + 1], [x1, 0, y], [x1 - c, -0.16, y], E);
      n.flaeche([v0 + 0.05, -0.1, y + 1], [v1 - 0.05, -0.1, y + 1], [x1 - 0.05, -0.1, y], [x0 + 0.05, -0.1, y], { f: [46, 60, 72], g: 0.9 });
      const e0 = a + 0.25 + r(y, 12, 61) * 0.7, e1 = b + 0.25 + r(y + 1, 12, 61) * 0.7, e2 = c + 0.2 + r(y, 13, 61) * 0.8, e3 = d + 0.2 + r(y + 1, 13, 61) * 0.8; n.flaeche([v0 + 0.1, -0.09, y + 1], [v0 + e1, -0.09, y + 1], [x0 + e0, -0.09, y], [x0 + 0.1, -0.09, y], EIS); n.flaeche([v1 - e3, -0.09, y + 1], [v1 - 0.1, -0.09, y + 1], [x1 - 0.1, -0.09, y], [x1 - e2, -0.09, y], EIS);
      if (r(y, 14, 61) > 0.72) n.kugel(x0 + 1.6 + r(y, 15, 61) * 1.6, -0.1, y + 0.5, 0.3 + r(y, 16, 61) * 0.3, 0.02, 0.22, EIS, 7);                                                    // Schollen
      const bruecke = y >= BRUECKE.y - 1 && y <= BRUECKE.y + BRUECKE.h;
      if (bruecke) continue; if (r(y, 3, 61) > 0.45) stein(n, x0 + 0.25 + r(y, 4, 61) * 0.5, y + r(y, 5, 61), 0.07 + r(y, 6, 61) * 0.13, y); if (r(y, 7, 61) > 0.7) stein(n, x0 + 1.4 + r(y, 8, 61) * 2, y + 0.5, 0.12 + r(y, 9, 61) * 0.12, y + 9); if (r(y, 17, 61) > 0.5) stein(ost, x1 - 0.2 - r(y, 18, 61) * 0.4, y + r(y, 19, 61), 0.08 + r(y, 20, 61) * 0.14, y + 31);
      if (r(y, 10, 61) > 0.5) for (let i = 0; i < 5; i++) gras(n, x0 - 0.1 + r(y, i, 62) * 0.45, y + r(y, i, 63), 0.26 + r(y, i, 64) * 0.2, y * 7 + i); if (r(y, 11, 61) > 0.35) for (let i = 0; i < 6; i++) gras(ost, x1 - 0.3 + r(y, i, 65) * 0.5, y + r(y, i, 66), 0.26 + r(y, i, 67) * 0.24, y * 9 + i);
    }
  }
  function acker(n) {                                    // Marthes Acker: Furchen, Rueben, ein Korb am Rand
    for (let j = 0; j < ACKER.h * 2; j++) { const z = ACKER.y + 0.25 + j * 0.5; n.rohr([ACKER.x, -0.05, z], [ACKER.x + ACKER.w, -0.05, z], [[0, 0], [0.01, 0.15], [0.5, 0.17], [0.99, 0.15], [1, 0]], 9, { l: L.weg, f: [150, 118, 96] });
      for (let i = 0; i < ACKER.w * 2; i++) { const x = ACKER.x + 0.25 + i * 0.5 + (r(i, j, 71) - 0.5) * 0.2; if (r(i, j, 72) < 0.3 || (x > 36.6 && x < 38.8 && z > 38.6 && z < 40.6)) continue; n.kugel(x, 0.1, z, 0.05, 0.05, 0.05, { f: [150, 78, 104] }, 6); for (let q = 0; q < 4; q++) { const w = q / 4 * TAU + i; n.kapsel([x, 0.13, z], [x + Math.cos(w) * 0.1, 0.24 + (q % 2) * 0.05, z + Math.sin(w) * 0.1], 0.016, 0.03, 4, { f: [74, 106, 56], k: 2 }, [1, 0.4]); } } }
    n.rohr([36.4, 0, 40.9], [36.4, 0.28, 40.9], [[0, 0], [0, 0.18], [1, 0.25], [1, 0.22], [0.7, 0]], 12, { l: L.holz, f: [170, 135, 95] }); for (let i = 0; i < 7; i++) n.kugel(36.4 + Math.cos(i) * 0.12, 0.25, 40.9 + Math.sin(i) * 0.12, 0.07, 0.06, 0.07, { f: [150, 78, 104] }, 7);
  }
  function friedhof(n) {                                 // Kreuze neben der Kapelle, niedrige Mauer
    const H = { l: L.holz, f: [165, 145, 120] }, M = { l: L.bruchstein, f: [200, 198, 196] };
    GRAEBER.forEach((g, i) => { const h = 0.7 + r(i, 1, 81) * 0.25; n.mit(q => { q.kasten(-0.04, 0, -0.03, 0.04, h, 0.03, H, "u"); q.kasten(-0.2, h * 0.66, -0.028, 0.2, h * 0.76, 0.028, H); if (i % 2) { q.kapsel([-0.21, h * 0.7, 0], [0, h + 0.05, 0], 0.02, 0.02, 5, H); q.kapsel([0.21, h * 0.7, 0], [0, h + 0.05, 0], 0.02, 0.02, 5, H); } }, m => { G3.M.schiebe(m, g[0], 0, g[1]); G3.M.drehZ(m, (r(i, 2, 81) - 0.5) * 0.22); }); n.kugel(g[0], 0, g[1] + 0.45, 0.28, 0.1, 0.45, { l: L.gras, f: [170, 175, 155] }, 9); });
    for (let x = 41; x < 44.6; x += 0.45) n.kasten(x, 0, 8.05, x + 0.44, 0.34 + r(x * 9 | 0, 1, 82) * 0.12, 8.3, M, "u"); for (let z = 8.1; z < 13.6; z += 0.45) n.kasten(44.45, 0, z, 44.7, 0.34 + r(z * 9 | 0, 2, 82) * 0.12, z + 0.44, M, "u");
  }
  function stand(n, li, fl) {                            // Walburgas Tisch: rotes Tuch, Flaschen, Kerzen, Klingen, Hut, Laterne an der Stange
    const x0 = STAND.x + 0.1, x1 = STAND.x + STAND.w - 0.1, z0 = STAND.y + 0.15, z1 = STAND.y + 0.85, y = 0.52, H = { l: L.holz, f: [130, 100, 76] }; for (const x of [x0 + 0.06, x1 - 0.12]) for (const z of [z0 + 0.04, z1 - 0.1]) n.kasten(x, 0, z, x + 0.07, y, z + 0.07, H, "u"); n.kasten(x0, y, z0, x1, y + 0.04, z1, H);
    n.kasten(x0 - 0.02, y + 0.04, z0 - 0.02, x1 + 0.02, y + 0.05, z1 + 0.02, { f: "#8f2c24", l: L.stoff }); n.tuch(26, 4, (u, v) => [x0 - 0.02 + u * (x1 - x0 + 0.04), y + 0.05 - v * (0.24 + 0.05 * Math.abs(Math.sin(u * 28))), z1 + 0.022 + Math.sin(u * 40) * 0.012 * v], { f: "#8f2c24", l: L.stoff }, true); n.kasten(x0 - 0.02, y - 0.1, z1 + 0.03, x1 + 0.02, y - 0.075, z1 + 0.038, { f: "#c9a24a", g: 0.4 });
    const T = y + 0.05, flasche = (x, z, f, s) => { n.rohr([x, T, z], [x, T + 0.24 * s, z], [[0, 0], [0, 0.045 * s], [0.12, 0.075 * s], [0.38, 0.08 * s], [0.58, 0.045 * s], [0.66, 0.027 * s], [0.95, 0.03 * s], [0.95, 0]], 10, { f: f, g: 0.9, e: 0.1 }); n.kugel(x, T + 0.245 * s, z, 0.027 * s, 0.022 * s, 0.027 * s, { f: "#9a7248" }, 6); };
    flasche(x0 + 0.2, z0 + 0.25, "#d8392b", 1); flasche(x0 + 0.38, z0 + 0.18, "#d8392b", 1); flasche(x0 + 0.33, z0 + 0.42, "#d8392b", 0.85); flasche(x0 + 0.58, z0 + 0.22, "#6a8a3a", 1.1); flasche(x0 + 0.74, z0 + 0.3, "#3a5a8a", 0.9); for (let i = 0; i < 4; i++) kerze(n, x0 + 0.98 + (i % 2) * 0.1, T, z0 + 0.18 + (i >> 1) * 0.16, 0.14 + i * 0.03, 0.022); fl.push({ x: x0 + 1.08, y: T + 0.235, z: z0 + 0.34, s: 0.06, g: 1 });
    n.kapsel([x0 + 1.35, T + 0.02, z0 + 0.2], [x0 + 1.95, T + 0.02, z0 + 0.42], 0.022, 0.006, 6, { f: "#c8ced8", g: 0.9 }, [1, 0.35]); n.kapsel([x0 + 1.25, T + 0.02, z0 + 0.163], [x0 + 1.36, T + 0.02, z0 + 0.204], 0.018, 0.018, 6, { f: "#4a3020" }); n.kapsel([x0 + 1.4, T + 0.02, z0 + 0.48], [x0 + 1.8, T + 0.02, z0 + 0.56], 0.016, 0.016, 6, H); n.kasten(x0 + 1.76, T, z0 + 0.5, x0 + 1.9, T + 0.04, z0 + 0.66, { f: "#9aa2b0", g: 0.8 });
    n.rohr([x0 + 2.25, T, z0 + 0.32], [x0 + 2.25, T + 0.17, z0 + 0.32], [[0, 0.17], [0.1, 0.17], [0.12, 0.1], [0.8, 0.09], [1, 0]], 13, { f: "#5a4632", l: L.stoff }); n.kasten(x0 + 2.45, T, z0 + 0.12, x0 + 2.72, T + 0.1, z0 + 0.34, H); for (let i = 0; i < 5; i++) n.kugel(x0 + 2.5 + (i % 3) * 0.07, T + 0.11, z0 + 0.18 + (i > 2 ? 0.08 : 0), 0.025, 0.02, 0.025, { f: ["#e6b844", "#7ab0ff", "#c04a5a"][i % 3], g: 0.9 }, 6);
    n.kasten(x1 + 0.08, 0, z0 + 0.1, x1 + 0.15, 1.75, z0 + 0.17, H, "u"); n.kapsel([x1 + 0.11, 1.7, z0 + 0.13], [x1 - 0.3, 1.68, z0 + 0.3], 0.02, 0.016, 6, H); n.kasten(x1 - 0.37, 1.4, z0 + 0.24, x1 - 0.25, 1.58, z0 + 0.36, { f: "#ffce80", e: 0.92 }); n.kasten(x1 - 0.39, 1.58, z0 + 0.22, x1 - 0.23, 1.62, z0 + 0.38, { f: "#1c1a1e" }); li.push({ x: x1 - 0.3, y: 1.3, z: z1, r: 5.2, i: 1.25, g: 3 });
    n.mit(q => G3.bauteile.BAU.kraxe(q), m => { G3.M.schiebe(m, STAND.x - 1.35, 0, STAND.y + 0.55); G3.M.drehY(m, 0.35); });
  }
  function winde(n) {                                    // die alte Winde am Tor
    const x = 20.55, z = 8.35, H = { l: L.holz, f: [120, 94, 72] }; for (const s of [-1, 1]) { n.kapsel([x + s * 0.55, 0, z - 0.4], [x + s * 0.5, 1.15, z], 0.05, 0.045, 7, H); n.kapsel([x + s * 0.55, 0, z + 0.4], [x + s * 0.5, 1.15, z], 0.05, 0.045, 7, H); } n.kapsel([x - 0.72, 0.8, z], [x + 0.72, 0.8, z], 0.035, 0.035, 7, { f: "#5a5860", g: 0.6 }); n.rohr([x - 0.4, 0.8, z], [x + 0.4, 0.8, z], [[0, 0], [0, 0.24], [0.06, 0.24], [0.06, 0.16], [0.94, 0.16], [0.94, 0.24], [1, 0.24], [1, 0]], 14, H);
    for (let i = 0; i < 9; i++) n.rohr([x - 0.32 + i * 0.075, 0.8, z], [x - 0.29 + i * 0.075, 0.8, z], [[0, 0.16], [0.5, 0.19], [1, 0.16]], 12, { f: "#a08a5c", l: L.stoff }); n.kapsel([x + 0.72, 0.8, z], [x + 0.72, 1.1, z + 0.1], 0.025, 0.025, 6, { f: "#5a5860", g: 0.6 }); n.kapsel([x + 0.72, 1.1, z + 0.1], [x + 0.9, 1.1, z + 0.1], 0.025, 0.025, 6, H); n.kapsel([x + 0.1, 0.93, z - 0.1], [x + 0.35, 1.0, z - 1.3], 0.018, 0.018, 5, { f: "#a08a5c", l: L.stoff });
  }
  function fass(n, x, z, art) {
    const o = { l: L.holz, f: [165, 130, 100] };
    if (art) { n.kasten(x - 0.2, 0, z - 0.17, x + 0.2, 0.36, z + 0.17, o, "u"); const p = { l: L.holz, f: [125, 96, 74] }; for (const s of [-1, 1]) { n.kasten(x + s * 0.18 - 0.03, 0, z - 0.185, x + s * 0.18 + 0.03, 0.375, z + 0.185, p, "u"); } n.kasten(x - 0.21, 0.3, z - 0.185, x + 0.21, 0.375, z + 0.185, p); return; }
    n.rohr([x, 0, z], [x, 0.5, z], [[0, 0.15], [0.25, 0.185], [0.5, 0.195], [0.75, 0.185], [1, 0.15], [1, 0.13], [0.94, 0.13], [0.94, 0]], 12, o); for (const h of [0.08, 0.4]) n.rohr([x, h, z], [x, h + 0.035, z], [[0, 0.183], [1, 0.187]], 12, { f: "#3a383e", g: 0.55 });
  }
  G3.teile.fass = fass;

  // ---- Buehne fuer die Heldenwahl -----------------------------------------------------------------------------------
  function buehne() {
    const n = new G3.Netz(), li = [], fl = [], st = Object.assign({}, EBENE[1], { amb: [0.05, 0.052, 0.075] });
    for (let y = -4; y < 6; y++) for (let x = -9; x < 9; x++) n.flaeche([x, 0, y + 1], [x + 1, 0, y + 1], [x + 1, 0, y], [x, 0, y], { l: L.platten, f: [225, 220, 215], g: 0.2 });
    n.kasten(-9, 0, -4.4, 9, 5, -2.2, { l: L.quader, f: [215, 208, 200] }, "uhlr"); n.kasten(-9, 0, -2.2, 9, 0.18, -2.1, { l: L.fels }, "uh");
    for (let i = -3; i <= 3; i++) { const x = i * 2.3; n.rohr([x + 1.15, 0, -2.05], [x + 1.15, 4, -2.05], [[0, 0.32], [0.04, 0.32], [0.06, 0.2], [0.85, 0.18], [0.9, 0.3], [1, 0.34]], 12, { l: L.fels, f: [225, 215, 205] }); }
    for (const x of [-3.45, -1.15, 1.15, 3.45]) { fackel(n, x, 1.75, -1.72); fl.push({ x: x, y: 1.78, z: -1.69, s: 0.26, g: (x * 3 + 20 | 0) % 4 }); li.push({ x: x, y: 1.7, z: -1.5, r: 6, i: 0.75, g: (x * 3 + 20 | 0) % 4 }); }
    for (const x of [-2.3, 0, 2.3]) { n.rohr([x, 0, 0], [x, 0.14, 0], [[0, 0.72], [0.7, 0.7], [0.8, 0.62], [1, 0.62], [1, 0]], 28, { l: L.fels, f: [235, 225, 215] }); behang(n, x - 0.5, -2.2); }
    for (let i = 0; i < 14; i++) { const x = -4.6 + i * 0.7 + r(i, 1, 3) * 0.3, z = 1.5 + r(i, 2, 3) * 0.6, h = 0.1 + r(i, 3, 3) * 0.16; if (Math.abs(x) > 1.0 || true) { kerze(n, x, 0, z, h, 0.03); fl.push({ x: x, y: h, z: z, s: 0.06, g: i % 4 }); } }
    li.push({ x: -2.5, y: 0.6, z: 1.9, r: 5, i: 0.35, g: 1 }, { x: 2.5, y: 0.6, z: 1.9, r: 5, i: 0.35, g: 2 });
    return { stil: st, netz: n.fertig(), lichter: li, flammen: fl, dicht: () => false, buehne: true, versatz: 25 };
  }

  // ---- Lichtkarte: je Kachel 8 x 8 Bildpunkte, vier Kanaele = vier Flackergruppen --------------------------------------
  // k.weit = Kantenlaenge in Kacheln (Dorf groesser), k.lb = Bildpunkte
  function strahl(dicht, x, z, a, max) {                 // Weg eines Strahls bis zur ersten dichten Kachel
    const dx = Math.cos(a), dz = Math.sin(a); let gx = Math.floor(x), gz = Math.floor(z); const sx = dx < 0 ? -1 : 1, sz = dz < 0 ? -1 : 1, ax = Math.abs(1 / (dx || 1e-9)), az = Math.abs(1 / (dz || 1e-9));
    let tx = (dx < 0 ? x - gx : gx + 1 - x) * ax, tz = (dz < 0 ? z - gz : gz + 1 - z) * az, t = 0;
    for (let i = 0; i < 60 && t < max; i++) { if (tx < tz) { t = tx; tx += ax; gx += sx; } else { t = tz; tz += az; gz += sz; } if (dicht(gx, gz)) return t; }
    return max;
  }
  G3.strahl = strahl;
  const STRAHLEN = 180;
  function strahlen(k, l) { const v = k.versatz || 0, p = new Float32Array(STRAHLEN); for (let i = 0; i < STRAHLEN; i++) p[i] = strahl(k.dicht, l.x + v, l.z + v, (i + 0.5) / STRAHLEN * TAU, l.r); return p; }
  function beitrag(d, k, l, p, vz) {                      // Licht l mit den Strahlen p in die Karte d legen (vz 1) oder wieder herausnehmen (-1)
    const v = k.versatz || 0, LB = k.lb, S = 8, W = STRAHLEN, lx = l.x + v, lz = l.z + v, x0 = Math.max(0, Math.floor((lx - l.r) * S)), x1 = Math.min(LB - 1, Math.ceil((lx + l.r) * S)), z0 = Math.max(0, Math.floor((lz - l.r) * S)), z1 = Math.min(LB - 1, Math.ceil((lz + l.r) * S));
    for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) {
      const dx = (x + 0.5) / S - lx, dz = (z + 0.5) / S - lz, q = Math.hypot(dx, dz); if (q >= l.r) continue;
      let a = Math.atan2(dz, dx) / TAU; if (a < 0) a += 1; const f = a * W - 0.5, i0 = (Math.floor(f) + W) % W, w = f - Math.floor(f), s = p[i0] * (1 - w) + p[(i0 + 1) % W] * w;
      const sicht = Math.max(0, Math.min(1, (s - q + 0.35) / 0.35)); if (!sicht) continue;
      const h = l.y, g = 1 - q / l.r, i = l.i * g * g * (0.35 + 0.65 * h / Math.hypot(q, h)) * 1.3 * sicht; d[(z * LB + x) * 4 + l.g] += i * vz;
    }
    return [x0, z0, x1, z1];
  }
  const lichtByte = w => Math.min(255, Math.sqrt(Math.max(0, w) / 2) * 255);
  function lichtkarte(k) {
    const LB = k.lb = 8 * (k.weit = k.weit || RASTER), d = k.lichtD = new Float32Array(LB * LB * 4); for (const l of k.lichter) { l.p = strahlen(k, l); beitrag(d, k, l, l.p, 1); }
    const u = new Uint8Array(LB * LB * 4); for (let i = 0; i < u.length; i++) u[i] = lichtByte(d[i]);
    const gl = G3.gl; return G3.textur(LB, LB, { innen: gl.RGBA8, format: gl.RGBA, typ: gl.UNSIGNED_BYTE, daten: u });
  }
  // Eine Tuer ist auf- oder zugegangen: nur die Lichter in ihrer Naehe neu rechnen
  G3.lichtNeu = function (k, tueren) {
    let r = null; for (const l of k.lichter) {
      if (!tueren.some(t => Math.hypot(t.x + 0.5 - l.x, t.y + 0.5 - l.z) < l.r + 0.8)) continue; const p = strahlen(k, l); let anders = false; for (let i = 0; i < STRAHLEN; i++) if (Math.abs(p[i] - l.p[i]) > 0.02) { anders = true; break; } if (!anders) continue;
      beitrag(k.lichtD, k, l, l.p, -1); const q = beitrag(k.lichtD, k, l, p, 1); l.p = p; r = r ? [Math.min(r[0], q[0]), Math.min(r[1], q[1]), Math.max(r[2], q[2]), Math.max(r[3], q[3])] : q;
    }
    if (!r) return; const b = r[2] - r[0] + 1, h = r[3] - r[1] + 1, u = new Uint8Array(b * h * 4); for (let z = 0; z < h; z++) for (let x = 0; x < b * 4; x++) u[z * b * 4 + x] = lichtByte(k.lichtD[((z + r[1]) * k.lb + r[0]) * 4 + x]);
    const gl = G3.gl; gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, k.licht); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texSubImage2D(gl.TEXTURE_2D, 0, r[0], r[1], b, h, gl.RGBA, gl.UNSIGNED_BYTE, u);
  };
  // Verschattung in Mauernaehe: weichgezeichnete Karte der dichten Kacheln (4 Punkte je Kachel)
  function verschattung(k) {
    const B = 4 * k.weit, a = new Float32Array(B * B), b = new Float32Array(B * B), v = k.versatz || 0; for (let y = 0; y < B; y++) for (let x = 0; x < B; x++) a[y * B + x] = (k.fest || k.dicht)(Math.floor((x + 0.5) / 4) - v, Math.floor((y + 0.5) / 4) - v) ? 1 : 0;
    for (let y = 0; y < B; y++) for (let x = 0; x < B; x++) { let s = 0; for (let i = -2; i <= 2; i++) s += a[y * B + Math.max(0, Math.min(B - 1, x + i))]; b[y * B + x] = s / 5; }
    const u = new Uint8Array(B * B * 2); for (let y = 0; y < B; y++) for (let x = 0; x < B; x++) { let s = 0; for (let i = -2; i <= 2; i++) s += b[Math.max(0, Math.min(B - 1, y + i)) * B + x]; u[(y * B + x) * 2] = s / 5 * 255; u[(y * B + x) * 2 + 1] = k.weg ? k.weg[y * B + x] : 0; }
    const gl = G3.gl; return G3.textur(B, B, { innen: gl.RG8, format: gl.RG, typ: gl.UNSIGNED_BYTE, daten: u });
  }

  G3.karteBauen = function (art, e, z) {
    const k = art === "dorf" ? dorf(e) : (art === "buehne" ? buehne() : (e.kammer ? saal() : kerker(e, z)));
    k.art = art; k.ebene = e; k.licht = lichtkarte(k); k.schatten = verschattung(k); return k;
  };
  G3.karteWeg = function (k) { if (!k) return; const gl = G3.gl; G3.weg(k.netz); G3.weg(k.ost); G3.weg(k.geheimNetz); G3.weg(k.moebel); G3.weg(k.gitter); gl.deleteTexture(k.licht); gl.deleteTexture(k.schatten); if (k.mond) gl.deleteTexture(k.mond); };
})();
