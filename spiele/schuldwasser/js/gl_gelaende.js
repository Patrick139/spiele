// gl_gelaende.js — das Gelände als Netze in drei Stufen (Felder von 20 m mit 1-m-Gitter, 40 m mit 2 m, 80 m mit 4 m), dazu das Fernland
// rings um die Karte und zwei kleine Karten für die Programme: Höhen (für Wassertiefe, Bodennähe) und Nebel/Moor.
// Setzt kern.js, gelaende.js (GEL.start() gelaufen), gl_kern.js voraus. Schnittstelle: G3.gelaende.bauen(), .wahl(auge, sichtbar, fein) -> Netze,
// .imBereich(x0,z0,x1,z1) -> mittlere Netze für die Schattenkarte, .fern (Netz), .tHoehe, .tNebel, .nebelBei(x,z).
// Ecke: Ort, Normale, aFar = (Weg, Torf, Kies, Fels), aMat = (Moor, Wald, Trockenheit, Verschattung) je 0..255.
"use strict";
(function () {
  const T = G3.gelaende = { bloecke: [], fern: null, tHoehe: null, tNebel: null }, { klemme, stufe, misch } = SW;
  const FERN = 640, NB = 131, NT = 111;                                    // Fernland reicht so weit über den Kartenrand; Größe der Nebelkarte
  let nebelFeld = null;

  function netz(x0, z0, x1, z1, s, schatt) {                               // ein Feld mit Gitterweite s, ringsum eine Schürze nach unten gegen Ritzen
    const n = new G3.Netz(), H = GEL.hoehen, W = GEL.gewichte, NX = GEL.NX, B = GEL.B, Tf = GEL.T, nx = Math.round((x1 - x0) / s), nz = Math.round((z1 - z0) / s), o = { f: [0, 0, 0], w: 0, k: 0, l: 0, g: 0, e: 0 };
    const h = (x, z) => H[klemme(z, 0, Tf) * NX + klemme(x, 0, B)], e = Math.max(1, s >> 1);
    const ecke = (x, z, tiefer) => { const q = z * NX + x, a = h(x + e, z) - h(x - e, z), b = h(x, z + e) - h(x, z - e), l = 1 / Math.hypot(a, 2 * e, b);
      o.f[0] = W[q * 4]; o.f[1] = W[q * 4 + 1]; o.f[2] = W[q * 4 + 2]; o.w = W[q * 4 + 3] / 255; o.k = GEL.moor[q]; o.l = GEL.wald[q]; o.g = schatt.trocken[q] / 255; o.e = schatt.ao[q] / 255;
      return n.ecke(x, H[q] - tiefer, z, -a * l, 2 * e * l, -b * l, o); };
    const erst = n.p.length / 3; for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) ecke(x0 + i * s, z0 + j * s, 0);
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = erst + j * (nx + 1) + i, b = a + nx + 1; if ((i + j) & 1) n.i.push(a, b, a + 1, a + 1, b, b + 1); else n.i.push(a, b, b + 1, a, b + 1, a + 1); }
    const rand = []; for (let i = 0; i <= nx; i++) rand.push([i, 0]); for (let j = 1; j <= nz; j++) rand.push([nx, j]); for (let i = nx - 1; i >= 0; i--) rand.push([i, nz]); for (let j = nz - 1; j >= 0; j--) rand.push([0, j]);
    let vor = -1, vorU = -1; for (const [i, j] of rand) { const a = erst + j * (nx + 1) + i, u = ecke(x0 + i * s, z0 + j * s, 0.35 + s * 0.6); if (vor >= 0) n.i.push(vor, a, u, vor, u, vorU); vor = a; vorU = u; }
    const m = n.fertig(); let y0 = 1e9, y1 = -1e9; for (let i = 1; i < n.p.length; i += 3) { y0 = Math.min(y0, n.p[i]); y1 = Math.max(y1, n.p[i]); }
    m.x0 = x0; m.z0 = z0; m.x1 = x1; m.z1 = z1; m.y0 = y0; m.y1 = y1; return m;
  }

  // Fernland: grobes Gitter weit über den Rand hinaus; am Rand die Höhe der Karte, weiter draußen sanfte Hügel, im Osten offenes Wasser
  T.fernHoehe = function (x, z) {
    const cx = klemme(x, 0, GEL.B), cz = klemme(z, 0, GEL.T), d = Math.hypot(x - cx, z - cz), rand = GEL.hoehe(cx, cz); if (d <= 0) return rand;
    const w = SW.wolke(x / 170 + 9, z / 170 + 4, 31), f = SW.feld(x / 37, z / 37, 33); let hg = (w - 0.36) * 70 * stufe(30, 420, d) + (f - 0.5) * 3 * stufe(0, 60, d) + d * 0.012;
    if (x > GEL.B) hg = Math.min(hg, -1.4 + stufe(170, 460, x - GEL.B) * Math.max(0, hg + 3)) * (z < 40 ? stufe(0, 40, z) : 1) + (z < 40 ? (1 - stufe(0, 40, z)) * hg : 0);    // Osten: Wasser, erst weit draußen Land
    if (z > GEL.T) hg = Math.max(hg, 0.4) + 1.2;
    return misch(rand, rand * stufe(260, 60, d) + hg, stufe(0, 26, d));
  };
  function fernNetz() {
    const n = new G3.Netz(), S = 20, x0 = -FERN, z0 = -FERN, nx = Math.round((GEL.B + 2 * FERN) / S), nz = Math.round((GEL.T + 2 * FERN) / S), o = { f: [0, 0, 0], w: 0, k: 0, l: 0, g: 0.35, e: 0.8 }, idx = new Int32Array((nx + 1) * (nz + 1)).fill(-1);
    const innen = (x, z) => x > 0 && x < GEL.B && z > 0 && z < GEL.T, hh = (x, z) => T.fernHoehe(x, z) - (innen(x, z) ? 1.6 : (x >= 0 && x <= GEL.B && z >= 0 && z <= GEL.T ? 0.12 : 0));
    const ecke = (i, j) => { const k = j * (nx + 1) + i; if (idx[k] >= 0) return idx[k]; const x = x0 + i * S, z = z0 + j * S, e = 6, a = hh(x + e, z) - hh(x - e, z), b = hh(x, z + e) - hh(x, z - e), l = 1 / Math.hypot(a, 2 * e, b), y = hh(x, z);
      const steil = Math.hypot(a, b) / (2 * e); o.w = stufe(0.7, 1.2, steil); o.f[2] = 255 * stufe(0.5, 0.0, y); o.e = 0.62 + 0.25 * SW.feld(x / 60, z / 60, 35); o.g = 0.3 + 0.4 * SW.feld(x / 90, z / 90, 36); o.l = 0; return idx[k] = n.ecke(x, y, z, -a * l, 2 * e * l, -b * l, o); };
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const xa = x0 + i * S, za = z0 + j * S; if (xa >= S && xa + S <= GEL.B - S && za >= S && za + S <= GEL.T - S) continue; const a = ecke(i, j), b = ecke(i, j + 1), c = ecke(i + 1, j + 1), d = ecke(i + 1, j); n.i.push(a, b, c, a, c, d); }
    return n.fertig();
  }

  T.bauen = function () {
    const gl = G3.gl, NX = GEL.NX, NZ = GEL.NZ, H = GEL.hoehen, N = NX * NZ; GEL.start();
    // Verschattung in Mulden und an Hauswänden, Trockenheit (Nordhang und Kuppen heller, gelber)
    const ao = new Uint8Array(N), trocken = new Uint8Array(N);
    for (let z = 0; z < NZ; z++) for (let x = 0; x < NX; x++) {
      const q = z * NX + x, h = H[q]; let m = 0, k = 0; for (const [dx, dz] of [[3, 0], [-3, 0], [0, 3], [0, -3], [2, 2], [-2, 2], [2, -2], [-2, -2], [6, 0], [-6, 0], [0, 6], [0, -6]]) { const X = klemme(x + dx, 0, GEL.B), Z = klemme(z + dz, 0, GEL.T); m += H[Z * NX + X]; k++; }
      const mulde = m / k - h; ao[q] = 255 * klemme(1 - mulde * 0.42, 0.5, 1); trocken[q] = 255 * klemme((z < GEL.flussMitte(x) ? 0.42 : 0.1) + stufe(2, 9, h) * 0.3 - mulde * 0.25 + (SW.wolke(x / 33, z / 33, 37) - 0.5) * 0.5, 0, 1);
    }
    if (typeof ORTE !== "undefined" && ORTE.BAUTEN) for (const b of ORTE.BAUTEN) { const c = Math.cos(b.dreh), s = Math.sin(b.dreh), R = Math.ceil(Math.hypot(b.b, b.t) / 2 + 3);
      for (let z = Math.max(0, Math.floor(b.z - R)); z <= Math.min(GEL.T, b.z + R); z++) for (let x = Math.max(0, Math.floor(b.x - R)); x <= Math.min(GEL.B, b.x + R); x++) { const dx = x - b.x, dz = z - b.z, u = Math.abs(dx * c + dz * s) - b.b / 2, v = Math.abs(-dx * s + dz * c) - b.t / 2, d = Math.max(u, v), q = z * NX + x; ao[q] = Math.min(ao[q], 255 * (0.5 + 0.5 * stufe(-0.4, 2.2, d))); } }
    const schatt = { ao, trocken };
    for (const m of T.bloecke) G3.weg(m); T.bloecke = []; G3.weg(T.fern);
    // 80-m-Felder, darin 40-m-Felder, darin 20-m-Felder
    for (let z = 0; z < GEL.T; z += 80) for (let x = 0; x < GEL.B; x += 80) {
      const grob = netz(x, z, Math.min(GEL.B, x + 80), Math.min(GEL.T, z + 80), 4, schatt); grob.kinder = [];
      for (let b = z; b < Math.min(GEL.T, z + 80); b += 40) for (let a = x; a < Math.min(GEL.B, x + 80); a += 40) {
        const mittel = netz(a, b, Math.min(GEL.B, a + 40), Math.min(GEL.T, b + 40), 2, schatt); mittel.kinder = []; grob.kinder.push(mittel);
        for (let d = b; d < Math.min(GEL.T, b + 40); d += 20) for (let c = a; c < Math.min(GEL.B, a + 40); c += 20) mittel.kinder.push(netz(c, d, Math.min(GEL.B, c + 20), Math.min(GEL.T, d + 20), 1, schatt));
      }
      T.bloecke.push(grob);
    }
    T.fern = fernNetz();
    // Höhenkarte (ein Wert je Meter)
    if (T.tHoehe) gl.deleteTexture(T.tHoehe); T.tHoehe = G3.textur(NX, NZ, { innen: gl.R16F, format: gl.RED, typ: gl.FLOAT, daten: H });
    // Nebelkarte: r = wo Bodennebel liegt (Moor, Fluss, Arm; weichgezeichnet), g = Moor (stehendes, schwarzes Wasser)
    const roh = new Float32Array(NB * NT), d = new Uint8Array(NB * NT * 2);
    for (let j = 0; j < NT; j++) for (let i = 0; i < NB; i++) { const x = Math.min(GEL.B, i * 2), z = Math.min(GEL.T, j * 2), q = z * NX + x; roh[j * NB + i] = Math.max(GEL.moor[q] / 255, stufe(0.9, -0.2, H[q]) * 0.9); }
    nebelFeld = new Float32Array(NB * NT);
    for (let j = 0; j < NT; j++) for (let i = 0; i < NB; i++) { let s = 0, k = 0; for (let b = -4; b <= 4; b++) for (let a = -4; a <= 4; a++) { const w = 1 / (1 + a * a + b * b); s += w * roh[klemme(j + b, 0, NT - 1) * NB + klemme(i + a, 0, NB - 1)]; k += w; }
      const x = Math.min(GEL.B, i * 2), z = Math.min(GEL.T, j * 2); nebelFeld[j * NB + i] = s / k; d[(j * NB + i) * 2] = 255 * s / k; d[(j * NB + i) * 2 + 1] = GEL.moor[z * NX + x]; }
    if (T.tNebel) gl.deleteTexture(T.tNebel); T.tNebel = G3.textur(NB, NT, { innen: gl.RG8, format: gl.RG, typ: gl.UNSIGNED_BYTE, daten: d });
  };
  T.nebelBei = function (x, z) { if (!nebelFeld) return 0; return nebelFeld[klemme(Math.round(z / 2), 0, NT - 1) * NB + klemme(Math.round(x / 2), 0, NB - 1)]; };

  // Auswahl für ein Bild: nah fein, fern grob. sichtbar(x0,y0,z0,x1,y1,z1) prüft gegen das Blickfeld; fein = Faktor für die Entfernungen
  T.wahl = function (auge, sichtbar, fein, liste) {
    liste = liste || []; const ab = (m) => { const dx = Math.max(m.x0 - auge[0], 0, auge[0] - m.x1), dz = Math.max(m.z0 - auge[2], 0, auge[2] - m.z1), dy = Math.max(0, auge[1] - m.y1); return Math.hypot(dx, dz, dy * 0.6); };
    for (const g of T.bloecke) { if (!sichtbar(g.x0, g.y0, g.z0, g.x1, g.y1, g.z1)) continue; if (ab(g) > 150 * fein) { liste.push(g); continue; }
      for (const m of g.kinder) { if (!sichtbar(m.x0, m.y0, m.z0, m.x1, m.y1, m.z1)) continue; if (ab(m) > 56 * fein) { liste.push(m); continue; } for (const k of m.kinder) if (sichtbar(k.x0, k.y0, k.z0, k.x1, k.y1, k.z1)) liste.push(k); } }
    return liste;
  };
  T.imBereich = function (x0, z0, x1, z1, liste) { liste = liste || []; for (const g of T.bloecke) for (const m of g.kinder) if (m.x1 > x0 && m.x0 < x1 && m.z1 > z0 && m.z0 < z1) liste.push(m); return liste; };
})();
