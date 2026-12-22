// bewuchs_daten.js — rechnet aus der Landschaft, wo was wächst: Bäume, Hecken, Schilf, Binsen, Wollgras, Heide, Farn, Gras.
// Setzt SW, GEL und ORTE (karte_daten.js) voraus, greift nicht auf die Seite zu (läuft in Node). Alles ist fest (SW.rausch), also bei jedem Start gleich.
// Bietet: ORTE.BEWUCHS = [{ art, x0, z0, x1, z1, y0, y1, n, daten: Float32Array(n * 8) }] in Feldern von 20 m (Bäume) und 10 m (Kleines);
// je Stück (x, y, z, Drehung, Größe, Helligkeit, Gelbstich, Zufall), Reihenfolge im Feld gemischt. ORTE.STAEMME = [[x, z, r], …] (Hindernisse),
// ORTE.BEWUCHS_ZAHL = { art: Stück }, ORTE.KRAUTSTELLEN = [{ art, x, z }] (Vorschläge für Fieberklee und Torfmoos), ORTE.bewuchsRechne() rechnet neu.
"use strict";
(function (Math) {                                                                 // Math als eigener Name: spart in den Prüfungen (vm) viel Zeit
  const { stufe, klemme, strecke, TAU } = SW, imul = Math.imul, floor = Math.floor;
  // eigenes festes Rauschen (wie SW.rausch/SW.wolke, aber mit fest gegriffenen Rechenfunktionen: in den Prüfungen deutlich schneller)
  function rausch(i, j, saat) { let h = imul(i | 0, 374761393) + imul(j | 0, 668265263) + imul(saat | 0, 1274126177) | 0; h = imul(h ^ h >>> 13, 1274126177); h = imul(h ^ h >>> 15, 1911520717); return ((h ^ h >>> 14) >>> 0) / 4294967296; }
  function feld(x, z, saat) { const i = floor(x), j = floor(z); let u = x - i, v = z - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); const a = rausch(i, j, saat), b = rausch(i + 1, j, saat), c = rausch(i, j + 1, saat), d = rausch(i + 1, j + 1, saat); return (a + (b - a) * u) * (1 - v) + (c + (d - c) * u) * v; }
  const wolke = (x, z, saat) => feld(x, z, saat) * 0.6 + feld(x * 2.03 + 7.1, z * 2.03 + 3.7, saat + 1) * 0.4;
  // Höhe der Arten in Metern bei Größe 1 (für die Hüllen der Felder) und Radius des Hindernisses (0 = keins)
  const HOCH = { birke: 9.5, erle: 10.5, weide: 5.6, kiefer: 13, obst: 5.2, dorn: 3.4, tot: 6.5, schilf: 2.5, binse: 0.9, wollgras: 0.5, heide: 0.4, farn: 0.8, gras: 0.6, blume: 0.8, segge: 0.7 };
  const DICK = { birke: 0.22, erle: 0.28, weide: 0.5, kiefer: 0.3, obst: 0.28, dorn: 0.85, tot: 0.25 };
  const GROSS = 20, KLEIN = 10, ARTNR = {}; { let n = 0; for (const a in HOCH) { if (HOCH[a] > 3) for (let v = 1; v <= 3; v++) ARTNR[a + v] = n++; else ARTNR[a] = 100 + n++; } }

  function rechne() {
    GEL.start();
    const NX = GEL.NX, NZ = GEL.NZ, B = GEL.B, T = GEL.T, W = GEL.gewichte, HH = GEL.hoehen;
    const hoehe = (x, z) => { x = x < 0 ? 0 : x > B - 0.001 ? B - 0.001 : x; z = z < 0 ? 0 : z > T - 0.001 ? T - 0.001 : z; const i = x | 0, j = z | 0, u = x - i, v = z - j, q = j * NX + i; return (HH[q] * (1 - u) + HH[q + 1] * u) * (1 - v) + (HH[q + NX] * (1 - u) + HH[q + NX + 1] * u) * v; };
    const q0 = (x, z) => Math.round(z < 0 ? 0 : z > T ? T : z) * NX + Math.round(x < 0 ? 0 : x > B ? B : x);
    // Tafeln: Flussmitte und Arm je Meter, drei Rauschkarten je Meter (Flecken von 7, 13 und 19 m)
    const FM = new Float32Array(NX), FB = new Float32Array(NX), AM = new Float32Array(NX), N7 = new Float32Array(NX * NZ), N13 = new Float32Array(NX * NZ), N19 = new Float32Array(NX * NZ);
    for (let x = 0; x < NX; x++) { FM[x] = GEL.flussMitte(x); FB[x] = GEL.flussBreite(x); AM[x] = GEL.armMitte(x); }
    for (let z = 0; z < NZ; z += 2) for (let x = 0; x < NX; x += 2) { const a = wolke(x / 7, z / 7, 63), b = wolke(x / 13 + 9, z / 13, 64), c = feld(x / 19, z / 19, 67); for (let k = 0; k < 4; k++) { const q = Math.min(T, z + (k >> 1)) * NX + Math.min(B, x + (k & 1)); N7[q] = a; N13[q] = b; N19[q] = c; } }

    // ---- Sperrkarte: Abstand (m) zu allem, was frei bleiben muss (Wege, Häuser, Türen, Stellen, Bohlen, Dinge) ----------------------
    const ab = new Float32Array(NX * NZ).fill(99);
    const kreis = (cx, cz, r) => { for (let z = Math.max(0, Math.floor(cz - r)); z <= Math.min(T, Math.ceil(cz + r)); z++) for (let x = Math.max(0, Math.floor(cx - r)); x <= Math.min(B, Math.ceil(cx + r)); x++) if (Math.hypot(x - cx, z - cz) <= r) ab[z * NX + x] = 0; };
    const linie = (p, r) => { for (let i = 0; i + 1 < p.length; i++) { const [ax, az] = p[i], [bx, bz] = p[i + 1]; for (let z = Math.max(0, Math.floor(Math.min(az, bz) - r)); z <= Math.min(T, Math.ceil(Math.max(az, bz) + r)); z++) for (let x = Math.max(0, Math.floor(Math.min(ax, bx) - r)); x <= Math.min(B, Math.ceil(Math.max(ax, bx) + r)); x++) if (strecke(x, z, ax, az, bx, bz)[0] <= r) ab[z * NX + x] = 0; } };
    for (let q = 0; q < NX * NZ; q++) if (W[q * 4] > 105) ab[q] = 0;
    for (const h of ORTE.BAUTEN) {
      const c = Math.cos(h.dreh), s = Math.sin(h.dreh), R = Math.hypot(h.b, h.t) / 2 + 4, vd = h.vordach ? h.vordach.tief : 0;
      for (let z = Math.max(0, Math.floor(h.z - R)); z <= Math.min(T, h.z + R); z++) for (let x = Math.max(0, Math.floor(h.x - R)); x <= Math.min(B, h.x + R); x++) { const dx = x - h.x, dz = z - h.z, u = dx * c + dz * s, v = -dx * s + dz * c; if (u > -h.b / 2 - 0.6 && u < h.b / 2 + 0.6 + vd && Math.abs(v) < h.t / 2 + 0.6) ab[z * NX + x] = 0; }
      for (const t of h.tueren || []) { const p = ORTE.tuerPunkt(h, t, 1.3); kreis(p.x, p.z, 1.9); }
    }
    for (const k in ORTE.PLAETZE) kreis(ORTE.PLAETZE[k].x, ORTE.PLAETZE[k].z, 1.2);
    for (const k in GEL.BOHLEN) linie(GEL.BOHLEN[k], 1.2);
    for (const s of ORTE.STEGE) if (s.punkte) linie(s.punkte, (s.breite || 1.5) / 2 + 0.5);
    for (const t of ORTE.TRITTSTEINE || []) kreis(t[0], t[1], 1.2);
    for (const d of ORTE.DINGE || []) if (!d.karte || d.karte === "aussen") kreis(d.x, d.z, d.fest && d.fest.r ? d.fest.r + 0.5 : 0.8);
    for (const l of ORTE.LICHTER || []) if ((!l.karte || l.karte === "aussen") && (l.art === "feuer" || l.art === "esse")) kreis(l.x, l.z, 1.6);
    kreis(121, 106.8, 1.8); kreis(107, 42.4, 2.6); kreis(205.4, 26.4, 4.2);                // Feuerstellen: Lange Bank, Jorin, Lager
    // Abstände in zwei Durchgängen ausbreiten
    for (let z = 0; z < NZ; z++) for (let x = 0; x < NX; x++) { const q = z * NX + x; let d = ab[q]; if (x > 0) d = Math.min(d, ab[q - 1] + 1); if (z > 0) { d = Math.min(d, ab[q - NX] + 1); if (x > 0) d = Math.min(d, ab[q - NX - 1] + 1.414); if (x < B) d = Math.min(d, ab[q - NX + 1] + 1.414); } ab[q] = d; }
    for (let z = T; z >= 0; z--) for (let x = B; x >= 0; x--) { const q = z * NX + x; let d = ab[q]; if (x < B) d = Math.min(d, ab[q + 1] + 1); if (z < T) { d = Math.min(d, ab[q + NX] + 1); if (x < B) d = Math.min(d, ab[q + NX + 1] + 1.414); if (x > 0) d = Math.min(d, ab[q + NX - 1] + 1.414); } ab[q] = d; }
    const frei = (x, z) => ab[q0(x, z)];

    // ---- Sichtachsen: 1 = keine Bäume, 2 = auch kein hohes Schilf --------------------------------------------------------------------
    // Dorfbank -> Lände -> Feuer am Nordufer (Fächer über den Fluss), Aussicht am Zollstumpf (Fächer nach Süden), Seichte -> Zollstumpf
    const sicht = new Uint8Array(NX * NZ), P = ORTE.PLAETZE, bank = P.bank_gasthaus, aus = P.aussicht, feuer = P.jorin_feuer;
    const wl = Math.atan2(46 - bank.z, 70 - bank.x), wr = Math.atan2(feuer.z - bank.z, feuer.x + 7 - bank.x);
    for (let z = 0; z < NZ; z++) for (let x = 0; x < NX; x++) {
      let s = 0;
      if (z < 104 && z > 38 && x > 55 && x < 125) { const w = Math.atan2(z - bank.z, x - bank.x); if (w > wl && w < wr) s = 3; }
      if (z > 78 && z < 117 && x > 66 && x < 86 && strecke(x, z, bank.x + 0.7, bank.z, 78, 83)[0] < 5) s = 3;
      if (Math.abs(x - aus.x) < 37 && z > aus.z && z < aus.z + 37) { const da = Math.hypot(x - aus.x, z - aus.z), wa = Math.atan2(z - aus.z, x - aus.x); if (da < 36 && wa > 0.3 && wa < 2.85) s |= 1; }
      if (z < 80 && x > 148 && x < 226 && strecke(x, z, P.seichte_sued.x, P.seichte_sued.z, 152, 24)[0] < 4) s |= 1;
      if (s) sicht[z * NX + x] = s;
    }

    // ---- Sammeln ------------------------------------------------------------------------------------------------------------------------
    const felder = new Map(), staemme = [], zahl = {};
    function setze(art, x, z, gr, hell, gelb, zuf, sink) {
      const nr = ARTNR[art], G = nr < 100 ? GROSS : KLEIN, k = nr * 4096 + Math.floor(x / G) * 64 + Math.floor(z / G);
      let f = felder.get(k); if (!f) felder.set(k, f = { art, G, i: Math.floor(x / G), j: Math.floor(z / G), l: [] });
      f.l.push(x, hoehe(x, z) - (sink || 0.03), z, rausch(x * 31, z * 17, 91) * TAU, gr, hell, gelb, zuf); zahl[art] = (zahl[art] || 0) + 1;
    }
    // Bäume: Abstand zueinander über ein grobes Raster
    const raster = new Map();
    function baum(grund, x, z, gr, eng) {
      if (x < 0.5 || z < 0.5 || x > B - 0.5 || z > T - 0.5) return false; const r = DICK[grund] * gr, d = frei(x, z);
      if (d < r + (grund === "dorn" ? 1.5 : 2.1)) return false; if (sicht[q0(x, z)] & 1) return false;
      const ci = Math.floor(x / 4), cj = Math.floor(z / 4);
      for (let j = cj - 1; j <= cj + 1; j++) for (let i = ci - 1; i <= ci + 1; i++) { const l = raster.get(i + j * 1000); if (l) for (const s of l) if (Math.hypot(s[0] - x, s[1] - z) < (s[2] + r) * (eng || 1) + (eng ? 0.5 : 1.5)) return false; }
      const zf = rausch(x * 13, z * 7, 92), art = grund + (1 + Math.floor(rausch(x * 5, z * 11, 93) * 3)), s = [x, z, r];
      let l = raster.get(ci + cj * 1000); if (!l) raster.set(ci + cj * 1000, l = []); l.push(s); staemme.push([+x.toFixed(2), +z.toFixed(2), +r.toFixed(2)]);
      const kl = N19[q0(x, z)];
      setze(art, x, z, gr, 0.82 + 0.3 * rausch(x * 3, z * 3, 94), klemme(kl * 1.5 - 0.35 + (zf - 0.5) * 0.4, 0, 1), zf, 0.12); return true;
    }

    // Hecken am Hohlweg: Weißdorn auf beiden Böschungen, dazwischen einzelne Birken und verwilderte Obstbäume
    const hw = GEL.WEGE.hohlweg[1];
    for (let i = 0; i + 1 < hw.length; i++) {
      const [ax, az] = hw[i], [bx, bz] = hw[i + 1], L = Math.hypot(bx - ax, bz - az), nx = -(bz - az) / L, nz = (bx - ax) / L;
      for (let s = 0; s < L; s += 2.3) for (const seite of [-1, 1]) {
        const k = Math.round(s * 10) + i * 1000 + (seite > 0 ? 7 : 0), t = (s + (rausch(k, 1, 95) - 0.5) * 1.2) / L, off = seite * (5.3 + rausch(k, 2, 95) * 2.6), x = ax + (bx - ax) * t + nx * off, z = az + (bz - az) * t + nz * off, w = rausch(k, 3, 95);
        if (z < 110 || z > 203) continue; if (w < 0.1) continue;
        if (w > 0.955) baum("obst", x, z, 0.8 + rausch(k, 4, 95) * 0.3, 0.8); else if (w > 0.88) baum("birke", x, z, 0.75 + rausch(k, 4, 95) * 0.4, 0.8); else baum("dorn", x, z, 0.8 + rausch(k, 4, 95) * 0.5, 0.42);
      }
    }
    // Kopfweiden am Fluss und am Arm
    for (let x = 21; x < 247; x += 6.5) for (const seite of [-1, 1]) {
      const k = Math.round(x * 3) + (seite > 0 ? 500 : 0), xx = x + (rausch(k, 1, 96) - 0.5) * 5, fm = GEL.flussMitte(xx), fb = GEL.flussBreite(xx), moor = GEL.imMoor(xx, fm + seite * (fb + 6));
      if (rausch(k, 2, 96) > (moor > 0.5 ? 0.3 : 0.62)) continue;
      for (let o = 1.5; o < 9; o += 0.7) { const z = fm + seite * (fb + o), h = hoehe(xx, z); if (h > 0.75 && h < 2.1) { baum("weide", xx, z, 0.8 + rausch(k, 3, 96) * 0.45); break; } }
    }
    for (let x = 36; x < 250; x += 8) { const xx = x + (rausch(x, 1, 97) - 0.5) * 6, am = GEL.armMitte(xx); if (rausch(x, 2, 97) < 0.6) for (let o = 3; o < 9; o += 0.7) { const h = hoehe(xx, am - o); if (h > 0.6 && h < 2.4) { baum("weide", xx, am - o, 0.8 + rausch(x, 3, 97) * 0.4); break; } } }

    // übrige Bäume: ein Versuch je Zelle von 3 m, die Art entscheidet die Lage
    for (let j = 0; j * 3 < T; j++) for (let i = 0; i * 3 < B; i++) {
      const x = i * 3 + 0.4 + rausch(i, j, 51) * 2.2, z = j * 3 + 0.4 + rausch(i, j, 52) * 2.2, q = q0(x, z), h = hoehe(x, z), w = rausch(i, j, 53), gr = 0.78 + rausch(i, j, 54) * 0.5;
      const moor = GEL.moor[q] / 255, wald = GEL.wald[q] / 255, fm = FM[x | 0], nord = z < fm, fels = W[q * 4 + 3] > 150, torf = W[q * 4 + 1] > 120, kl = N13[q], am = AM[x | 0];
      if (h < 0.42) { if (h > -0.5 && (x > 247 || (moor > 0.6 && kl > 0.62)) && w < 0.07) baum("tot", x, z, gr * 0.9); continue; }
      let p = 0, art = null; const dazu = (a, pp) => { if (pp > 0 && !art) { p += pp; if (w < p) art = a; } };
      if (z > am + 3.5) { dazu("erle", 0.2); dazu("birke", 0.09); dazu("kiefer", 0.09); dazu("dorn", 0.07); }                         // Südrand jenseits des Arms: dicht
      else if (x < 15 && h > 6) { dazu("kiefer", 0.24); dazu("birke", 0.05); }                                                        // auf der Kante
      else if (nord && z < 11) { dazu("kiefer", fels ? 0.14 : 0.32); dazu("birke", 0.05); }                                             // Nordrand
      else if (fels) dazu("kiefer", 0.03);
      else if (wald > 0.35) { dazu("erle", 0.4 * wald); dazu("birke", 0.03); dazu("tot", 0.02); }                                    // Erlenbruch
      else if (nord) { dazu("kiefer", z < 22 ? 0.12 : 0.012); dazu("birke", 0.03 * (kl > 0.5 ? 2 : 0.3)); dazu("dorn", 0.035 * (kl > 0.55 ? 2 : 0.2)); if (x > 236) dazu("erle", 0.3); }
      else if (moor > 0.9) { if (x > 240) { dazu("erle", 0.1); dazu("tot", 0.1); dazu("birke", 0.08); } else { dazu("birke", torf ? 0.004 : 0.04 * (kl > 0.5 ? 1.6 : 0.4)); dazu("tot", torf ? 0.028 : 0.014); if (z > 196) dazu("erle", 0.2); } }
      else if (moor > 0.04 || (x > 118 && x < 140 && z > 86 && z < 200)) { dazu("birke", 0.2); dazu("erle", 0.02); dazu("dorn", 0.03); }   // Moorrand: Birken
      else if (z > 196) { dazu("erle", 0.2); dazu("birke", 0.07); dazu("dorn", 0.07); }                                               // vor dem Arm
      else if (x < 24) { dazu("kiefer", 0.09); dazu("birke", 0.05); dazu("dorn", 0.06); }                                             // Fuß der Kante
      else if (z > 150 && x > 46 && x < 126) { if (i % 3 === 1 && j % 3 === 1) dazu("obst", 0.62); else dazu("dorn", 0.006); }        // Südwiese: Obstbäume in lockeren Reihen
      else { dazu("obst", 0.012); dazu("birke", 0.012); dazu("dorn", 0.012); dazu("erle", z > 140 ? 0.01 : 0); }                      // Dorf und Wiesen
      if (art) baum(art, x, z, art === "birke" && moor > 0.9 ? gr * 0.7 : gr);
    }

    // ---- Schilf, Binsen, Seggen, Wollgras, Heide, Farn: Raster von 0,9 m ---------------------------------------------------------------------
    const R = 0.9, hohl = (x, z) => { if (x > 80 || z < 108) return 99; let d = 99; for (let k = 0; k + 1 < hw.length; k++) { const ax = hw[k][0], az = hw[k][1], dx = hw[k + 1][0] - ax, dz = hw[k + 1][1] - az, t = klemme(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz), 0, 1), e = Math.hypot(x - ax - dx * t, z - az - dz * t); if (e < d) d = e; } return d; };
    const stichNah = (x, z) => { let d = 99; for (const [cx, cz, b, t, w] of GEL.STICHE) { if (Math.abs(x - cx) > b + 4 || Math.abs(z - cz) > b + 4) continue; const c = Math.cos(w), s = Math.sin(w), dx = x - cx, dz = z - cz; d = Math.min(d, Math.max(Math.abs(dx * c + dz * s) - b, Math.abs(-dx * s + dz * c) - t)); } return d; };
    const luecken = [[78, 82, 7.5], [78, 47.5, 7], [58.2, 80, 3.2], [147.3, 82, 3.4], [221.6, 82.5, 4.5], [222, 48.5, 4.5], [150, 47, 3.2], [107, 44, 6], [30, 207, 3.5]];   // Lände, Angelplatz, Schuppensteg, Seichte, Nasse Kammer, Jorin, Trittsteine
    for (let j = 0; j * R < T; j++) for (let i = 0; i * R < B; i++) {
      const r1 = rausch(i, j, 71), x = i * R + r1 * R, z = j * R + (r1 * 613 % 1) * R, q = q0(x, z), d = ab[q]; if (d < 0.9) continue; const h = hoehe(x, z), w = rausch(i, j, 73), zf = w * 389 % 1;
      const moor = GEL.moor[q] / 255, wald = GEL.wald[q] / 255, weg = W[q * 4], torf = W[q * 4 + 1], fels = W[q * 4 + 3], fm = FM[x | 0], nord = z < fm, fleck = N7[q], fleck2 = N13[q];
      if (weg > 60 || fels > 170) continue;
      const am0 = AM[x | 0], amWasser = Math.abs(z - fm) < FB[x | 0] + 8 || Math.abs(z - am0) < 9, ost = x > 243;
      if (h < (amWasser || ost ? 0.82 : 0.46)) {                                    // am und im Wasser: Schilf
        if (h < -0.9) continue; let p = 0.92 * stufe(0.28, 0.5, fleck2 + (h < 0.2 ? 0.15 : 0)) * stufe(0.84, 0.6, h);
        if (ost) p = 1; else if (moor > 0.5 && !amWasser) { const sd = stichNah(x, z); p = sd < 2.6 && sd > -1.6 ? 0.9 * stufe(0.3, 0.5, fleck2) : (h < 0.34 ? 0.5 * stufe(0.45, 0.62, fleck) : 0); }
        if (x > 194 && x < 215 && z > fm && z < 94) p = 0.97;                       // westlich der Seichten: dichte Wand, die das Dorf verdeckt
        if (!ost) { if (x > 215 && x < 228.5 && Math.abs(z - fm) < 24) p *= 0.1; for (const l of luecken) if (Math.hypot(x - l[0], z - l[1]) < l[2]) p = 0; if (sicht[q] & 2) p *= 0.06; }
        if (w < p) { setze("schilf", x, z, (ost ? 1.15 : 0.82) + zf * 0.45 + (fleck - 0.5) * 0.3, 0.85 + 0.3 * (r1 * 71 % 1), klemme(fleck2 * 1.4 - 0.2, 0, 1), zf, 0.06); if (p > 0.6 && (ost || zf < 0.6)) { const x2 = klemme(x + (zf * 53 % 1 - 0.5) * 0.9, 0, B), z2 = klemme(z + (zf * 29 % 1 - 0.5) * 0.9, 0, T); if (hoehe(x2, z2) > -0.9 && ab[q0(x2, z2)] > 0.9) setze("schilf", x2, z2, (ost ? 1.2 : 0.75) + (zf * 17 % 1) * 0.5, 0.8 + 0.35 * (zf * 7 % 1), klemme(fleck2 * 1.4 - 0.3, 0, 1), zf * 3 % 1, 0.06); } }
        else if (h > 0.2 && w < p + 0.22 && (moor > 0.3 || amWasser)) setze("binse", x, z, 0.8 + zf * 0.5, 0.8 + 0.3 * zf, fleck, zf);
        continue;
      }
      const hd = hohl(x, z), am = am0, kante = x < 15 && h > 6, rand = z > am + 3 || (nord && z < 12) || kante;
      if (moor > 0.5) {
        if (torf > 120) { if (w < 0.09 * stufe(0.4, 0.7, fleck)) setze("binse", x, z, 0.7 + zf * 0.5, 0.8 + 0.3 * zf, fleck2, zf); continue; }
        const p1 = 0.17 * stufe(0.42, 0.66, fleck), p2 = p1 + 0.14 * stufe(0.45, 0.7, fleck2) * stufe(0.5, 0.62, h), p3 = p2 + 0.1 * stufe(0.6, 0.4, fleck), p4 = p3 + 0.16 * stufe(0.7, 0.9, h) * stufe(0.4, 0.6, N7[q0(x + 40, z + 30)]);
        if (w < p1) setze("binse", x, z, 0.8 + zf * 0.5, 0.8 + 0.3 * zf, fleck2, zf); else if (w < p2) setze("wollgras", x, z, 0.8 + zf * 0.5, 0.9 + 0.25 * zf, fleck, zf); else if (w < p3) setze("segge", x, z, 0.75 + zf * 0.6, 0.8 + 0.3 * zf, fleck2, zf); else if (w < p4) setze("heide", x, z, 0.8 + zf * 0.6, 0.8 + 0.3 * zf, fleck, zf);
      } else if (wald > 0.4 || rand) {
        const p1 = (rand ? 0.2 : 0.24) * stufe(0.3, 0.6, fleck); if (kante && x < 8) continue;
        if (w < p1) setze("farn", x, z, 0.8 + zf * 0.6, 0.78 + 0.3 * zf, fleck2, zf); else if (w < p1 + 0.1 && !rand) setze("segge", x, z, 0.8 + zf * 0.5, 0.75 + 0.3 * zf, fleck2, zf); else if (w < p1 + 0.08 && rand && !(z > am)) setze("heide", x, z, 0.9 + zf * 0.6, 0.8 + 0.3 * zf, fleck, zf);
      } else if (hd > 3.2 && hd < 10.5) { if (w < 0.3 * stufe(0.3, 0.55, fleck)) setze("farn", x, z, 0.8 + zf * 0.6, 0.8 + 0.3 * zf, fleck2, zf); }
      else if (nord) { const p1 = 0.11 * stufe(0.48, 0.7, fleck) * stufe(2.2, 4, h); if (w < p1) setze("heide", x, z, 0.9 + zf * 0.7, 0.8 + 0.3 * zf, fleck2, zf); else if (w < p1 + 0.05 * stufe(0.55, 0.75, fleck2)) setze("farn", x, z, 0.7 + zf * 0.5, 0.8 + 0.3 * zf, fleck, zf); else if (w > 0.994) setze("blume", x, z, 0.8 + zf * 0.5, 0.9 + 0.2 * zf, fleck, zf); }
      else {                                                                       // Wiesen im Süden: feuchte Senken mit Binsen, sonst hier und da dürre Dolden
        if (h < 1.5 && w < 0.12 * stufe(0.45, 0.7, fleck)) setze("binse", x, z, 0.7 + zf * 0.5, 0.8 + 0.3 * zf, fleck2, zf);
        else if (w > 0.991 - 0.012 * stufe(0.6, 0.8, fleck2) && d > 1.5) setze("blume", x, z, 0.8 + zf * 0.5, 0.9 + 0.2 * zf, fleck, zf);
        else if (w < 0.02 * stufe(0.55, 0.8, fleck2) && d > 2.5) setze("segge", x, z, 0.7 + zf * 0.5, 0.85 + 0.25 * zf, fleck, zf);
      }
    }

    // ---- Gras in Büscheln: Raster von 0,75 m, nur wo man hinkommt oder hinsieht ----------------------------------------------------------
    const RG = 0.75;
    for (let j = 0; j * RG < T; j++) for (let i = 0; i * RG < B; i++) {
      const r1 = rausch(i, j, 81), x = i * RG + r1 * RG, z = j * RG + (r1 * 613 % 1) * RG, q = q0(x, z), w4 = q * 4; if (ab[q] < 0.6 || W[w4] > 70 || W[w4 + 1] > 95 || W[w4 + 2] > 110 || W[w4 + 3] > 120) continue;
      const h = hoehe(x, z); if (h < 0.42 || (x < 11 && h > 6) || z < 5 || z > 215) continue;
      const moor = GEL.moor[q] / 255, wald = GEL.wald[q] / 255, nord = z < FM[x | 0], fleck = N7[q0(x * 1.2 - 20, z * 1.2 - 20)], gross = N19[q], zf = r1 * 4219 % 1;
      const p = (moor > 0.5 ? 0.5 : wald > 0.4 ? 0.34 : nord ? 0.7 : 0.8) * (0.4 + 1.1 * fleck) * (W[w4] > 25 ? 0.4 : 1);
      if (rausch(i, j, 84) < p) setze("gras", x, z, (0.75 + zf * 0.6) * (0.8 + 0.5 * gross) * (moor > 0.5 ? 1.15 : 1), 0.84 + 0.3 * (r1 * 97 % 1), klemme(gross * 1.3 - 0.3 + (nord ? 0.3 : 0) + (moor > 0.5 ? 0.25 : 0), 0, 1), zf);
    }

    // ---- Felder packen: mischen, Hüllen ---------------------------------------------------------------------------------------------------
    const liste = [];
    for (const f of felder.values()) {
      const n = f.l.length / 8, d = new Float32Array(f.l), H = HOCH[f.art.replace(/\d$/, "")]; let y0 = 1e9, y1 = -1e9;
      for (let a = n - 1; a > 0; a--) { const b = Math.floor(rausch(a, f.i * 100 + f.j, 99) * (a + 1)); for (let k = 0; k < 8; k++) { const t = d[a * 8 + k]; d[a * 8 + k] = d[b * 8 + k]; d[b * 8 + k] = t; } }
      for (let a = 0; a < n; a++) { y0 = Math.min(y0, d[a * 8 + 1]); y1 = Math.max(y1, d[a * 8 + 1] + H * d[a * 8 + 4]); }
      liste.push({ art: f.art, x0: f.i * f.G, z0: f.j * f.G, x1: (f.i + 1) * f.G, z1: (f.j + 1) * f.G, y0: y0 - 0.2, y1, n, daten: d });
    }
    // Kräuter zum Pflücken: Vorschläge nahe an den Bohlen (Fieberklee am Wasserrand, Torfmoos auf nassen Polstern)
    const kraut = [];
    for (let j = 0; j < 44 && kraut.length < 40; j++) for (let i = 0; i < 44; i++) {
      const x = 134 + i * 2.6 + rausch(i, j, 86) * 2, z = 90 + j * 2.6 + rausch(i, j, 87) * 2, h = hoehe(x, z), d = frei(x, z); if (GEL.imMoor(x, z) < 0.8 || d < 1.6 || d > 9 || rausch(i, j, 88) > 0.16) continue;
      if (h > -0.12 && h < 0.2) kraut.push({ art: "fieberklee", x: +x.toFixed(1), z: +z.toFixed(1) }); else if (h > 0.45 && h < 0.75 && rausch(i, j, 89) < 0.3) kraut.push({ art: "torfmoos", x: +x.toFixed(1), z: +z.toFixed(1) });
    }
    ORTE.BEWUCHS = liste; ORTE.STAEMME = staemme; ORTE.BEWUCHS_ZAHL = zahl; ORTE.KRAUTSTELLEN = kraut; ORTE.BEWUCHS_FREI = frei;
    return liste;
  }
  ORTE.bewuchsRechne = rechne;
  ORTE.BEWUCHS_HOCH = HOCH;
  rechne();
})(Math);
