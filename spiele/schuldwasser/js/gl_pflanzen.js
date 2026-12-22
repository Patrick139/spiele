// gl_pflanzen.js — Bäume, Hecken, Schilf, Gras und Kräuter als Netze für „viele Stücke“ (G3.viele). Später Herbst: gelb, rostbraun, fahl.
// Setzt G3 (gl_kern.js) voraus; für PFL.felder() außerdem ORTE.BEWUCHS (bewuchs_daten.js) und einen gestarteten Zeichenbereich (G3.gl).
// Bietet: PFL.arten[name] = { netz, fern?, fernAb, schatten, weit, wind, dreiecke, hoch }, PFL.felder() -> [{ art, x0, z0, x1, z1, y0, y1, n, viele, fern? }],
// PFL.staemme(), PFL.kraut(art) -> fertiges Netz, PFL.baue(art, fern?) -> G3.Netz (ohne Grafik), PFL.GLSL (Stück setzen, Wind, Farbe; für das Programm in BILD).
// Kronen sind Büschel aus spitzen Blattflächen, deren Normalen von der Kronenmitte weg zeigen: ohne Rückseiten-Auslese zeichnen, Normalen nicht umklappen.
"use strict";
var PFL = (function () {
  const P = { arten: {}, namen: [] }, TAU = Math.PI * 2, RINDE = 16;
  function wuerfel(saat) { let a = (saat * 2654435761) >>> 0; return function () { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  const nrm = v => { const l = 1 / (Math.hypot(v[0], v[1], v[2]) || 1); return [v[0] * l, v[1] * l, v[2] * l]; };
  const kreuz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const zwischen = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t, a.length > 3 ? a[3] + (b[3] - a[3]) * t : 0];

  // ---- Bausteine ---------------------------------------------------------------------------------------------------------------------------
  // Schlauch entlang einer Linie [[x, y, z, r], …]: gemeinsame Ecken an den Knicken, also glatt. of(i, t) -> Aussehen je Ring
  function schlauch(n, pts, seg, of) {
    const erst = n.p.length / 3, N = pts.length;
    for (let i = 0; i < N; i++) {
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(N - 1, i + 1)], t = nrm([b[0] - a[0], b[1] - a[1], b[2] - a[2]]), u = nrm(kreuz(t, Math.abs(t[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0])), v = kreuz(t, u), p = pts[i], o = of(i, i / (N - 1));
      for (let k = 0; k <= seg; k++) { const w = k / seg * TAU, c = Math.cos(w), s = Math.sin(w), nx = u[0] * c + v[0] * s, ny = u[1] * c + v[1] * s, nz = u[2] * c + v[2] * s; n.ecke(p[0] + nx * p[3], p[1] + ny * p[3], p[2] + nz * p[3], nx, ny, nz, o); }
    }
    for (let i = 0; i < N - 1; i++) for (let k = 0; k < seg; k++) { const e = erst + i * (seg + 1) + k, f = e + seg + 1; n.i.push(e, e + 1, f + 1, e, f + 1, f); }
  }
  // dünner Zweig: drei Flächen, läuft spitz zu
  function zweig(n, a, b, r, o, o2) {
    const t = nrm([b[0] - a[0], b[1] - a[1], b[2] - a[2]]), u = nrm(kreuz(t, Math.abs(t[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0])), v = kreuz(t, u), e = n.p.length / 3;
    for (let k = 0; k < 3; k++) { const w = k / 3 * TAU, c = Math.cos(w), s = Math.sin(w), nx = u[0] * c + v[0] * s, ny = u[1] * c + v[1] * s, nz = u[2] * c + v[2] * s; n.ecke(a[0] + nx * r, a[1] + ny * r, a[2] + nz * r, nx, ny, nz, o); }
    n.ecke(b[0], b[1], b[2], t[0], t[1], t[2], o2 || o); n.i.push(e, e + 1, e + 3, e + 1, e + 2, e + 3, e + 2, e, e + 3);
  }
  // Blattfläche: spitze Raute (oder Dreieck) um p, Achse a, gerichtete Normale nor; o1 hinten/innen, o2 Spitze
  function flocke(n, p, a, nor, L, Bq, o1, o2, drei) {
    let s = kreuz(a, nor); if (Math.hypot(s[0], s[1], s[2]) < 0.05) s = kreuz(a, [0.3, 0.9, 0.2]); s = nrm(s); const h = Bq / 2, e = n.p.length / 3, k = 0.45;
    if (!drei) n.ecke(p[0] - a[0] * L * 0.3, p[1] - a[1] * L * 0.3, p[2] - a[2] * L * 0.3, nor[0], nor[1], nor[2], o1);
    const n1 = nrm([nor[0] + s[0] * k, nor[1] + s[1] * k, nor[2] + s[2] * k]), n2 = nrm([nor[0] - s[0] * k, nor[1] - s[1] * k, nor[2] - s[2] * k]);
    n.ecke(p[0] + s[0] * h, p[1] + s[1] * h, p[2] + s[2] * h, n1[0], n1[1], n1[2], o1);
    n.ecke(p[0] + a[0] * L * 0.7, p[1] + a[1] * L * 0.7, p[2] + a[2] * L * 0.7, nor[0], nor[1], nor[2], o2);
    n.ecke(p[0] - s[0] * h, p[1] - s[1] * h, p[2] - s[2] * h, n2[0], n2[1], n2[2], o1);
    if (drei) n.i.push(e, e + 1, e + 2); else n.i.push(e, e + 1, e + 2, e, e + 2, e + 3);
  }
  // Laubbüschel um c: Flocken zeigen nach außen und hängen etwas; Normalen von der Kronenmitte weg
  function bueschel(n, c, mitte, sp, Z, fern, wind) {
    const aus = nrm([c[0] - mitte[0], (c[1] - mitte[1]) * 0.8, c[2] - mitte[2]]), hf = aus[1] * 0.5 + 0.5, N = fern ? (sp.fernFl || 1) : sp.flocken, gr = fern ? (sp.fernGr || 2.3) : 1;
    for (let f = 0; f < N; f++) {
      const rx = Z() - 0.5, ry = Z() - 0.5, rz = Z() - 0.5, B = sp.busch * (fern ? 0.5 : 1), p = [c[0] + rx * 2 * B, c[1] + ry * 1.6 * B, c[2] + rz * 2 * B];
      const a = nrm([aus[0] * 0.7 + (Z() - 0.5) * 1.5, aus[1] * 0.4 + (Z() - 0.5) * 1.1 - sp.haeng * 1.6 + (sp.auf || 0), aus[2] * 0.7 + (Z() - 0.5) * 1.5]);
      const nor = nrm([aus[0] + rx * 0.7, aus[1] + 0.55 + ry * 0.5, aus[2] + rz * 0.7]), L = sp.blatt * (0.7 + 0.6 * Z()) * gr, col = sp.farben[Math.floor(Z() * sp.farben.length)], s = (0.6 + 0.5 * hf) * (0.82 + 0.36 * Z());
      flocke(n, p, a, nor, L, L * sp.breit, { f: col, s: s * 0.7, k: 2, w: wind * 0.8 }, { f: col, s: s * 1.12, k: 2, w: Math.min(1, wind + 0.25) }, false);
    }
  }

  // ---- Laubbäume und Büsche: Stamm (auch mehrere), Äste im Drehsinn verteilt, Zweige, Büschel an den Enden ------------------------------------
  function laubbaum(sp, saat, fern) {
    const Z = wuerfel(saat), n = new G3.Netz(), H = sp.h * (0.9 + 0.2 * Z()), nSt = sp.staemme ? sp.staemme[saat % sp.staemme.length] : 1, mitte = [0, H * (sp.von + 1) / 2 + (sp.mitteHoch || 0) * H, 0];
    for (let st = 0; st < nSt; st++) {
      const neig = sp.neig * (0.4 + Z()) + (nSt > 1 ? (sp.spreiz || 0.1) : 0), nw = nSt > 1 ? st / nSt * TAU + Z() * 0.8 : Z() * TAU, kw = Z() * TAU, hS = H * (st ? 0.72 + 0.25 * Z() : 1), r0 = sp.r * (nSt > 1 ? 0.7 : 1) * (0.85 + 0.3 * Z());
      const NS = fern ? 2 : sp.seg, pts = [], ende = sp.bruch ? 0.5 : 0.1;
      for (let i = 0; i <= NS; i++) { const t = i / NS, y = t * hS, aus = neig * y * (0.4 + 0.6 * t), kr = sp.krumm * Math.sin(t * 3.4 + kw) * hS * Math.min(1, t * 2); pts.push([Math.cos(nw) * aus + Math.cos(kw) * kr, y - (i ? 0 : 0.25), Math.sin(nw) * aus + Math.sin(kw) * kr, r0 * (i === 0 ? 1.5 : Math.max(ende, 1 - t * 0.9))]); }
      schlauch(n, pts, fern ? 3 : sp.seiten, (i, t) => Object.assign({ w: t * t * 0.16 }, sp.rinde(i, t, Z)));
      if (sp.bruch && !fern) for (let k = 0; k < 4; k++) { const e = pts[NS], w = k / 4 * TAU + Z(); zweig(n, [e[0] + Math.cos(w) * e[3] * 0.5, e[1] - 0.1, e[2] + Math.sin(w) * e[3] * 0.5], [e[0] + Math.cos(w) * e[3] * 0.8, e[1] + 0.25 + Z() * 0.5, e[2] + Math.sin(w) * e[3] * 0.8], e[3] * 0.5, sp.rinde(NS, 1, Z)); }
      const ort = t => { const f = Math.min(NS - 0.001, t * NS), i = Math.floor(f); return zwischen(pts[i], pts[i + 1], f - i); };
      const NA = Math.max(2, Math.round((fern ? sp.fernAeste || sp.aeste * 0.6 : sp.aeste) * (nSt > 1 ? 1.2 / nSt : 1) * (0.88 + 0.24 * Z()))); let aw = Z() * TAU;
      for (let k = 0; k < NA; k++) {
        const u = Math.pow((k + 0.3 + 0.5 * Z()) / NA, sp.vert || 1), t = sp.von + (1 - sp.von) * u * 0.97; aw += 2.4 + (Z() - 0.5) * 0.9;
        const a0 = ort(t), L = sp.ast * H * sp.form(u) * (0.7 + 0.6 * Z()), el = sp.hoch + (Z() - 0.5) * 0.5 + u * (sp.steiler || 0), ce = Math.cos(el), dx = Math.cos(aw) * ce, dy = Math.sin(el), dz = Math.sin(aw) * ce;
        const m = [a0[0] + dx * L * 0.5, a0[1] + dy * L * 0.5 + sp.bogen * L * 0.2, a0[2] + dz * L * 0.5], e = [a0[0] + dx * L, a0[1] + dy * L - sp.haeng * L * 0.6, a0[2] + dz * L], ra = Math.min(a0[3] * 0.55, sp.r * 0.4), wA = 0.14 + 0.2 * u, ao = Object.assign({}, sp.astFarbe, { w: wA });
        const enden = [[e, wA + 0.3], [m, wA + 0.15]];
        if (!fern) {
          schlauch(n, [[a0[0], a0[1], a0[2], ra], [m[0], m[1], m[2], ra * 0.62], [e[0], e[1], e[2], ra * 0.16]], 3, (i) => Object.assign({}, sp.astFarbe, { w: i === 0 ? t * t * 0.16 : wA + i * 0.12 }));
          for (let z = 0; z < sp.zweige; z++) {
            const tt = 0.3 + 0.65 * Z(), b = tt < 0.5 ? zwischen(a0, m, tt * 2) : zwischen(m, e, tt * 2 - 1), w2 = aw + (Z() - 0.5) * 2.6, l2 = L * (0.28 + 0.3 * Z());
            const e2 = [b[0] + Math.cos(w2) * l2 * 0.85, b[1] + l2 * (0.35 - sp.haeng * 1.5 * (0.5 + Z())), b[2] + Math.sin(w2) * l2 * 0.85];
            zweig(n, b, e2, ra * 0.4, ao, Object.assign({}, sp.astFarbe, { w: wA + 0.3 })); enden.push([e2, wA + 0.35]);
          }
        }
        if (fern && !sp.flocken) { zweig(n, a0, m, ra, ao); zweig(n, m, e, ra * 0.6, ao); }
        if (sp.flocken) for (const [ep, w] of enden) for (let b = 0; b < (fern ? 1 : sp.bues); b++) { const S = sp.streu * L; bueschel(n, [ep[0] + (Z() - 0.5) * S, ep[1] + (Z() - 0.5) * S * 0.7, ep[2] + (Z() - 0.5) * S], mitte, sp, Z, fern, w); }
      }
      if (sp.flocken) { const e = pts[NS]; for (let b = 0; b < (fern ? 1 : 2); b++) bueschel(n, [e[0] + (Z() - 0.5) * 0.3, e[1] - b * sp.blatt * 0.8, e[2] + (Z() - 0.5) * 0.3], [mitte[0], mitte[1] - 1, mitte[2]], sp, Z, fern, 0.5); }
    }
    if (sp.beeren && !fern) for (let i = 0; i < sp.beeren; i++) { const w = Z() * TAU, r = sp.ast * H * (0.5 + 0.5 * Z()), y = H * (0.35 + 0.5 * Z()), q = 0.05 + Z() * 0.03; flocke(n, [Math.cos(w) * r, y, Math.sin(w) * r], [0, -1, 0], nrm([Math.cos(w), 0.5, Math.sin(w)]), q * 2, q * 1.6, { f: [112, 34, 28], s: 0.8, k: 2, w: 0.4 }, { f: [112, 34, 28], s: 1.1, k: 2, w: 0.45 }); }
    return n;
  }
  const dunkel = (f, lage) => () => ({ f: f, l: lage === undefined ? RINDE : lage });
  const SORTEN = {
    // Birke: schlank, weißer Stamm mit dunklem Fuß, hängende dünne Zweige, lichtes gelbes Laub
    birke: { h: 9, r: 0.15, seg: 7, seiten: 6, neig: 0.035, krumm: 0.018, von: 0.36, aeste: 11, vert: 0.9, ast: 0.2, hoch: 0.62, steiler: 0.3, bogen: 0.5, haeng: 0.5, zweige: 2, bues: 1, flocken: 5, streu: 0.22, busch: 0.24, blatt: 0.3, breit: 0.5, form: u => 0.55 + 0.6 * Math.sin(u * 2.6 + 0.3),
      farben: [[208, 172, 62], [188, 142, 52], [164, 152, 80], [216, 188, 92]], astFarbe: { f: [70, 58, 54] }, staemme: [1, 1, 2],
      rinde: (i, t, Z) => i === 0 ? { f: [74, 66, 60] } : { f: [226, 222, 208], s: (i % 3 === 1 ? 0.78 : 1) * (0.86 + 0.14 * Z()) - (t > 0.8 ? 0.3 : 0) }, fernFl: 2, fernGr: 2.5 },
    // Erle: dunkel, gerade, oft mehrstämmig, schmale Krone, stumpfes Olivbraun
    erle: { h: 10.5, r: 0.2, seg: 6, seiten: 6, neig: 0.03, krumm: 0.01, von: 0.28, aeste: 14, vert: 0.85, ast: 0.17, hoch: 0.32, steiler: 0.35, bogen: 0.25, haeng: 0.08, zweige: 2, bues: 1, flocken: 4, streu: 0.3, busch: 0.3, blatt: 0.4, breit: 0.72, form: u => 1.1 - 0.72 * u, spreiz: 0.07,
      farben: [[88, 86, 50], [106, 92, 48], [72, 64, 40], [124, 98, 52], [96, 100, 58]], astFarbe: { f: [58, 50, 46] }, staemme: [1, 2, 3], rinde: dunkel([150, 140, 132]), fernFl: 2, fernGr: 2.4 },
    // Obstbaum: kurzer Stamm, breite knorrige Krone, wenig rostrotes Laub
    obst: { h: 4.8, r: 0.2, seg: 5, seiten: 6, neig: 0.09, krumm: 0.05, von: 0.3, aeste: 9, vert: 0.8, ast: 0.5, hoch: 0.55, steiler: 0.2, bogen: 0.7, haeng: 0.16, zweige: 3, bues: 1, flocken: 4, streu: 0.2, busch: 0.26, blatt: 0.3, breit: 0.62, form: u => 1 - 0.35 * u, mitteHoch: -0.05,
      farben: [[152, 86, 42], [178, 114, 46], [130, 76, 40], [162, 132, 62]], astFarbe: { f: [66, 54, 48] }, rinde: dunkel([170, 150, 138]), fernFl: 2, fernGr: 2.3 },
    // Weißdorn: breiter, dichter Busch aus vielen Trieben, dunkle Beeren
    dorn: { h: 3.1, r: 0.09, seg: 4, seiten: 4, neig: 0.2, krumm: 0.06, von: 0.22, aeste: 10, vert: 1, ast: 0.36, hoch: 0.45, bogen: 0.5, haeng: 0.12, zweige: 2, bues: 1, flocken: 5, streu: 0.25, busch: 0.24, blatt: 0.24, breit: 0.6, form: u => 1 - 0.3 * u, spreiz: 0.24,
      farben: [[122, 64, 38], [100, 68, 42], [142, 98, 50], [84, 62, 40]], astFarbe: { f: [56, 46, 44] }, staemme: [5, 6, 4], rinde: dunkel([120, 108, 104]), beeren: 14, fernFl: 2, fernGr: 2.2, fernAeste: 6 },
    // toter Baum im Moor: grau, gebrochen, kahl
    tot: { h: 6, r: 0.17, seg: 7, seiten: 7, neig: 0.07, krumm: 0.03, von: 0.3, aeste: 10, vert: 1, ast: 0.26, hoch: 0.5, bogen: -0.4, haeng: 0.1, zweige: 3, bues: 0, flocken: 0, streu: 0, busch: 0, blatt: 0, breit: 0, form: u => 1 - 0.5 * u, bruch: true,
      farben: [], astFarbe: { f: [112, 106, 98] }, rinde: (i, t, Z) => ({ f: [128, 122, 112], s: 0.7 + 0.3 * Z() }), fernAeste: 5 }
  };

  // Kiefer: hoher, oben rötlicher Stamm, unten kahl mit Aststummeln, flache dunkle Schirmkrone aus Nadelbüscheln
  function kiefer(saat, fern) {
    const Z = wuerfel(saat), n = new G3.Netz(), H = 12 * (0.85 + 0.3 * Z()), nw = Z() * TAU, kw = Z() * TAU, NS = fern ? 2 : 7, pts = [], r0 = 0.24 * (0.85 + 0.3 * Z());
    for (let i = 0; i <= NS; i++) { const t = i / NS, y = t * H, kr = 0.02 * Math.sin(t * 3 + kw) * H * t; pts.push([Math.cos(nw) * 0.03 * y + Math.cos(kw) * kr, y - (i ? 0 : 0.25), Math.sin(nw) * 0.03 * y + Math.sin(kw) * kr, r0 * (i === 0 ? 1.4 : 1 - t * 0.8)]); }
    schlauch(n, pts, fern ? 3 : 6, (i, t) => ({ f: t < 0.45 ? [150, 140, 134] : [236, 176, 130], l: RINDE, w: t * t * 0.14 }));
    const ort = t => { const f = Math.min(NS - 0.001, t * NS), i = Math.floor(f); return zwischen(pts[i], pts[i + 1], f - i); }, holz = { f: [88, 66, 54] };
    if (!fern) for (let k = 0; k < 5; k++) { const a = ort(0.3 + k * 0.07 + Z() * 0.04), w = Z() * TAU, l = 0.4 + Z() * 0.9; zweig(n, a, [a[0] + Math.cos(w) * l, a[1] + l * 0.15, a[2] + Math.sin(w) * l], 0.035, holz); }
    const sp = { flocken: fern ? 2 : 6, busch: 0.42, haeng: -0.12, auf: 0.5, blatt: 0.62, breit: 0.42, farben: [[54, 72, 54], [46, 62, 50], [66, 80, 54], [60, 70, 46]], fernFl: 2, fernGr: 2.3 }, NA = fern ? 7 : 12, mitte = [0, H * 0.8, 0]; let aw = Z() * TAU;
    for (let k = 0; k < NA; k++) {
      const u = (k + Z() * 0.6) / NA, t = 0.66 + 0.33 * u, a0 = ort(t), L = H * 0.24 * (1.05 - 0.55 * u) * (0.7 + 0.6 * Z()), el = 0.15 + u * 0.5 + (Z() - 0.5) * 0.3; aw += 2.4 + (Z() - 0.5) * 0.8;
      const dx = Math.cos(aw) * Math.cos(el), dz = Math.sin(aw) * Math.cos(el), m = [a0[0] + dx * L * 0.55, a0[1] + Math.sin(el) * L * 0.55 - L * 0.08, a0[2] + dz * L * 0.55], e = [a0[0] + dx * L, a0[1] + Math.sin(el) * L + L * 0.12, a0[2] + dz * L], wA = 0.16 + 0.15 * u;
      if (!fern) { schlauch(n, [[a0[0], a0[1], a0[2], Math.min(0.07, a0[3] * 0.6)], [m[0], m[1], m[2], 0.045], [e[0], e[1], e[2], 0.015]], 3, i => Object.assign({ w: 0.1 + i * 0.1 }, holz)); const w2 = aw + (Z() < 0.5 ? 1 : -1) * (0.7 + Z() * 0.5), e2 = [m[0] + Math.cos(w2) * L * 0.45, m[1] + L * 0.14, m[2] + Math.sin(w2) * L * 0.45]; zweig(n, m, e2, 0.03, holz); bueschel(n, e2, mitte, sp, Z, false, wA + 0.2); }
      bueschel(n, e, mitte, sp, Z, fern, wA + 0.25); bueschel(n, [m[0], m[1] + 0.2, m[2]], mitte, sp, Z, fern, wA + 0.15);
    }
    const e = pts[NS]; bueschel(n, [e[0], e[1] + 0.1, e[2]], [0, H * 0.7, 0], sp, Z, fern, 0.45); if (!fern) bueschel(n, [e[0] + 0.3, e[1] - 0.3, e[2] - 0.2], [0, H * 0.7, 0], sp, Z, fern, 0.45);
    return n;
  }
  // Kopfweide: dicker, kurzer Stamm mit Kopf, daraus viele gerade Ruten mit schmalem, fahlgelbem Laub
  function weide(saat, fern) {
    const Z = wuerfel(saat), n = new G3.Netz(), hK = 1.7 + Z() * 0.6, r = 0.3 + Z() * 0.1, nw = Z() * TAU, ng = 0.05 + Z() * 0.12, kx = Math.cos(nw) * ng * hK, kz = Math.sin(nw) * ng * hK, rin = { f: [168, 156, 140], l: RINDE };
    schlauch(n, [[0, -0.25, 0, r * 1.5], [kx * 0.2, hK * 0.25, kz * 0.2, r * 1.05], [kx * 0.6, hK * 0.7, kz * 0.6, r * 0.95], [kx, hK, kz, r * 1.35], [kx, hK + r * 0.7, kz, r * 0.95], [kx, hK + r * 1.05, kz, r * 0.2]], fern ? 4 : 7, () => rin);
    const NR = fern ? 12 : 30, farben = [[178, 170, 96], [152, 152, 88], [198, 178, 98], [140, 128, 74]], rute = { f: [120, 96, 58] };
    for (let k = 0; k < NR; k++) {
      const w = k * 2.4 + Z(), aus = 0.25 + Z() * 0.75, L = 1.7 + Z() * 1.7, a = [kx + Math.cos(w) * r * 0.75, hK + r * 0.55, kz + Math.sin(w) * r * 0.75], dx = Math.cos(w) * aus, dz = Math.sin(w) * aus, m = [a[0] + dx * L * 0.5, a[1] + L * 0.52, a[2] + dz * L * 0.5], e = [a[0] + dx * L * 1.15, a[1] + L * (1 - aus * 0.25), a[2] + dz * L * 1.15];
      if (!fern) { schlauch(n, [[a[0], a[1], a[2], 0.03], [m[0], m[1], m[2], 0.02], [e[0], e[1], e[2], 0.006]], 3, i => Object.assign({ w: i * 0.3, k: 2 }, rute)); }
      const NB = fern ? 1 : 3; for (let b = 0; b < NB; b++) {
        const t = fern ? 0.6 : 0.35 + 0.6 * (b + Z()) / NB, p = t < 0.5 ? zwischen(a, m, t * 2) : zwischen(m, e, t * 2 - 1), w2 = w + (Z() - 0.5) * 3, ax = nrm([Math.cos(w2) * 0.6 + dx * 0.5, 0.5 - Z() * 0.5, Math.sin(w2) * 0.6 + dz * 0.5]), nor = nrm([Math.cos(w) * 0.8 + (Z() - 0.5) * 0.5, 0.75, Math.sin(w) * 0.8 + (Z() - 0.5) * 0.5]), col = farben[Math.floor(Z() * 4)], s = 0.75 + 0.4 * Z(), lang = (0.55 + Z() * 0.35) * (fern ? 2.6 : 1);
        flocke(n, p, ax, nor, lang, lang * (fern ? 0.5 : 0.3), { f: col, s: s * 0.72, k: 2, w: t * 0.6 }, { f: col, s: s * 1.1, k: 2, w: Math.min(1, t * 0.6 + 0.3) });
      }
    }
    return n;
  }

  // ---- Kleines: Halme sind schmale Dreiecke, Normalen zeigen überwiegend nach oben (so nimmt Gras das Licht wie der Boden) --------------
  function halm(n, x, y, z, w, h, b, neig, o0, o1, knick) {
    const sx = Math.cos(w) * b / 2, sz = Math.sin(w) * b / 2, fx = -Math.sin(w), fz = Math.cos(w), N = nrm([fx * 0.45, 1, fz * 0.45]), tx = x + fx * neig, tz = z + fz * neig, e = n.p.length / 3;
    n.ecke(x - sx, y, z - sz, N[0], N[1], N[2], o0); n.ecke(x + sx, y, z + sz, N[0], N[1], N[2], o0);
    if (knick) {
      const k = 0.55, mx = x + fx * neig * 0.28, mz = z + fz * neig * 0.28, om = { f: o1.f, s: ((o0.s === undefined ? 1 : o0.s) + (o1.s === undefined ? 1 : o1.s)) / 2, k: 2, w: (o1.w || 0) * 0.4 }, N2 = nrm([fx * 0.8, 0.8, fz * 0.8]); if (o0.f && o1.f) om.f = [(o0.f[0] + o1.f[0]) / 2, (o0.f[1] + o1.f[1]) / 2, (o0.f[2] + o1.f[2]) / 2];
      n.ecke(mx - sx * 0.7, y + h * k, mz - sz * 0.7, N[0], N[1], N[2], om); n.ecke(mx + sx * 0.7, y + h * k, mz + sz * 0.7, N[0], N[1], N[2], om); n.ecke(tx, y + h, tz, N2[0], N2[1], N2[2], o1);
      n.i.push(e, e + 1, e + 3, e, e + 3, e + 2, e + 2, e + 3, e + 4);
    } else { n.ecke(tx, y + h, tz, N[0], N[1], N[2], o1); n.i.push(e, e + 1, e + 2); }
  }
  const KLEIN = {
    gras(Z, n) {
      for (let i = 0; i < 9; i++) { const w = Z() * TAU, r = Z() * 0.13, a = Z() * TAU, h = 0.2 + Z() * 0.32, f = [[168, 164, 104], [150, 156, 96], [186, 172, 112]][i % 3]; halm(n, Math.cos(a) * r, -0.03, Math.sin(a) * r, w, h, 0.05, h * (0.2 + Z() * 0.5), { f: [84, 98, 56], k: 2, s: 0.92 }, { f: f, k: 2, w: 0.22 + h * 0.3 }, i < 3); }
    },
    schilf(Z, n, fern) {
      const N = fern ? 5 : 8, stroh = [[198, 178, 118], [182, 166, 108], [210, 190, 132]], fuss = { f: [118, 112, 72], k: 2 };
      for (let i = 0; i < N; i++) {
        const a = Z() * TAU, r = Z() * 0.3, x = Math.cos(a) * r, z = Math.sin(a) * r, w = Z() * TAU, h = 1.5 + Z() * 0.95, ng = 0.1 + Z() * 0.3, f = stroh[i % 3], fx = -Math.sin(w), fz = Math.cos(w);
        halm(n, x, -0.1, z, w, h, fern ? 0.085 : 0.045, ng, fuss, { f: f, k: 2, w: 0.75 }, !fern);
        const tx = x + fx * ng, tz = z + fz * ng, wb = [Math.cos(w + 1.3), -0.35, Math.sin(w + 1.3)];
        flocke(n, [tx + wb[0] * 0.08, h - 0.14, tz + wb[2] * 0.08], nrm(wb), nrm([fx * 0.4, 1, fz * 0.4]), fern ? 0.4 : 0.32, fern ? 0.16 : 0.09, { f: [132, 108, 86], k: 2, w: 0.8 }, { f: [164, 142, 116], k: 2, w: 0.95 }, fern);
        if (!fern) for (let b = 0; b < 2; b++) { const t = 0.35 + 0.22 * b + Z() * 0.12, wl = w + (b ? 2.2 : -1.6) + Z(), bx = x + fx * ng * t * t, bz = z + fz * ng * t * t, L = 0.42 + Z() * 0.25; flocke(n, [bx, h * t, bz], nrm([Math.cos(wl), 0.5 - Z() * 0.5, Math.sin(wl)]), nrm([Math.cos(wl) * 0.3, 1, Math.sin(wl) * 0.3]), L, 0.05, { f: f, s: 0.8, k: 2, w: 0.75 * t }, { f: f, s: 1.05, k: 2, w: 0.75 * t + 0.15 }, true); }
      }
      if (!fern) for (let i = 0; i < 4; i++) { const a = Z() * TAU, r = Z() * 0.34; halm(n, Math.cos(a) * r, -0.1, Math.sin(a) * r, Z() * TAU, 0.4 + Z() * 0.5, 0.04, 0.3 + Z() * 0.4, fuss, { f: [150, 136, 92], k: 2, w: 0.3 }, false); }
    },
    binse(Z, n) {
      for (let i = 0; i < 14; i++) { const w = Z() * TAU, a = Z() * TAU, r = Z() * 0.1, h = 0.45 + Z() * 0.42; halm(n, Math.cos(a) * r, -0.04, Math.sin(a) * r, w, h, 0.034, h * (0.05 + Z() * 0.5), { f: [62, 74, 46], k: 2 }, { f: i % 4 ? [112, 116, 70] : [146, 120, 76], k: 2, w: 0.3 + 0.2 * Z() }, false); }
    },
    wollgras(Z, n) {
      for (let i = 0; i < 9; i++) { const w = Z() * TAU, a = Z() * TAU, r = Z() * 0.12, h = 0.22 + Z() * 0.2; halm(n, Math.cos(a) * r, -0.03, Math.sin(a) * r, w, h, 0.04, h * (0.2 + Z() * 0.5), { f: [92, 96, 60], k: 2 }, { f: [166, 150, 100], k: 2, w: 0.25 }, false); }
      for (let i = 0; i < 5; i++) {
        const w = Z() * TAU, a = Z() * TAU, r = Z() * 0.14, h = 0.34 + Z() * 0.16, ng = 0.03 + Z() * 0.1, x = Math.cos(a) * r, z = Math.sin(a) * r, tx = x - Math.sin(w) * ng, tz = z + Math.cos(w) * ng, weiss = { f: [240, 236, 224], k: 2, w: 0.45 }, q = 0.085 + Z() * 0.03;
        halm(n, x, -0.03, z, w, h, 0.025, ng, { f: [96, 96, 62], k: 2 }, { f: [150, 140, 100], k: 2, w: 0.4 }, false);
        flocke(n, [tx, h, tz], nrm([Math.cos(w) * 0.5, -0.6, Math.sin(w) * 0.5]), [0, 1, 0], q * 1.5, q, weiss, { f: [226, 222, 208], k: 2, w: 0.5 }); flocke(n, [tx, h + 0.01, tz], nrm([-Math.sin(w) * 0.5, -0.5, Math.cos(w) * 0.5]), [0, 1, 0], q * 1.4, q, weiss, { f: [250, 248, 240], k: 2, w: 0.5 });
      }
    },
    heide(Z, n) {
      const farben = [[98, 72, 68], [112, 76, 86], [82, 64, 52], [122, 88, 92], [90, 80, 56]];
      for (let i = 0; i < 16; i++) { const a = i * 2.4 + Z(), aus = 0.25 + Z() * 0.75, r = 0.08 + aus * 0.2, f = farben[Math.floor(Z() * 5)], L = 0.2 + Z() * 0.14, s = 0.8 + Z() * 0.4; flocke(n, [Math.cos(a) * r, 0.05 + (1 - aus) * 0.12, Math.sin(a) * r], nrm([Math.cos(a) * aus, 1.1 - aus * 0.5, Math.sin(a) * aus]), nrm([Math.cos(a) * aus * 0.7, 1, Math.sin(a) * aus * 0.7]), L, L * 0.55, { f: [58, 50, 42], k: 2, s: 0.9 }, { f: f, s: s, k: 2, w: 0.12 }); }
    },
    farn(Z, n) {
      const farben = [[152, 98, 46], [124, 82, 42], [170, 122, 58], [136, 110, 56]];
      for (let i = 0; i < 7; i++) {
        const w = i / 7 * TAU + Z() * 0.6, L = 0.5 + Z() * 0.4, c = Math.cos(w), s = Math.sin(w), f = farben[Math.floor(Z() * 4)], hb = 0.1, e = n.p.length / 3, st = 0.3 + Z() * 0.35, hl = 0.82 + Z() * 0.3;
        const pk = [[0.03, 0.02, 0.45], [0.3, 0.42 + st * 0.3, 1], [0.66, 0.6 + st * 0.45, 0.72], [1, 0.42 + st * 0.4, 0]];                     // Wedel: Bogen nach außen, vorn wieder abwärts
        for (let k = 0; k < 4; k++) { const d = pk[k][0] * L, y = pk[k][1] * L * 0.8, b = hb * pk[k][2], o = { f: f, s: hl * (0.72 + 0.14 * k), k: 2, w: 0.1 + 0.12 * k }; if (k < 3) { n.ecke(c * d - s * b, y, s * d + c * b, c * 0.3 - s * 0.35, 0.88, s * 0.3 + c * 0.35, o); n.ecke(c * d + s * b, y, s * d - c * b, c * 0.3 + s * 0.35, 0.88, s * 0.3 - c * 0.35, o); } else n.ecke(c * d, y, s * d, c * 0.5, 0.85, s * 0.5, o); }
        n.i.push(e, e + 1, e + 3, e, e + 3, e + 2, e + 2, e + 3, e + 5, e + 2, e + 5, e + 4, e + 4, e + 5, e + 6);
      }
    },
    segge(Z, n) {
      const e = n.p.length / 3, erde = { f: [74, 64, 46], k: 0 }; n.ecke(0, 0.16, 0, 0, 1, 0, { f: [110, 98, 64] }); for (let k = 0; k < 6; k++) { const w = k / 6 * TAU; n.ecke(Math.cos(w) * 0.2, -0.06, Math.sin(w) * 0.2, Math.cos(w) * 0.7, 0.7, Math.sin(w) * 0.7, erde); } for (let k = 0; k < 6; k++) n.i.push(e, e + 1 + k, e + 1 + (k + 1) % 6);
      for (let i = 0; i < 18; i++) { const w = Z() * TAU, r = 0.03 + Z() * 0.1, h = 0.3 + Z() * 0.36, f = [[192, 172, 106], [172, 158, 98], [206, 188, 124], [150, 140, 84]][i % 4]; halm(n, Math.sin(w) * -r, 0.08, Math.cos(w) * r, w, h, 0.045, h * (0.45 + Z() * 0.75), { f: [104, 100, 62], k: 2 }, { f: f, k: 2, w: 0.3 }, i % 2 === 0); }
    },
    blume(Z, n) {                                                                 // dürre Dolden vom Sommer: Stängel und fahle Schirme
      for (let i = 0; i < 3; i++) {
        const w = Z() * TAU, a = Z() * TAU, r = Z() * 0.09, h = 0.42 + Z() * 0.34, ng = 0.03 + Z() * 0.1, x = Math.cos(a) * r, z = Math.sin(a) * r, tx = x - Math.sin(w) * ng, tz = z + Math.cos(w) * ng, e = n.p.length / 3 + 3, q = 0.06 + Z() * 0.04, f = i ? [176, 160, 126] : [206, 196, 164];
        halm(n, x, -0.03, z, w, h, 0.022, ng, { f: [86, 78, 54], k: 2 }, { f: [128, 110, 78], k: 2, w: 0.3 }, false);
        n.ecke(tx, h - 0.03, tz, 0, 1, 0, { f: [120, 104, 76], k: 2, w: 0.3 }); for (let k = 0; k < 5; k++) { const u = k / 5 * TAU; n.ecke(tx + Math.cos(u) * q, h + 0.02, tz + Math.sin(u) * q, Math.cos(u) * 0.3, 0.95, Math.sin(u) * 0.3, { f: f, k: 2, w: 0.32 }); } for (let k = 0; k < 5; k++) n.i.push(e, e + 1 + k, e + 1 + (k + 1) % 5);
      }
      for (let i = 0; i < 4; i++) { const w = Z() * TAU; halm(n, 0, -0.03, 0, w, 0.1 + Z() * 0.08, 0.07, 0.14 + Z() * 0.1, { f: [78, 88, 52], k: 2 }, { f: [124, 122, 74], k: 2, w: 0.1 }, false); }
    },
    // Kräuter zum Pflücken: etwas grüner als alles ringsum, damit man sie findet
    fieberklee(Z, n) {
      for (let i = 0; i < 6; i++) {
        const w = i / 6 * TAU + Z() * 0.7, r = 0.03 + Z() * 0.07, h = 0.14 + Z() * 0.12, x = Math.cos(w) * r, z = Math.sin(w) * r, ng = 0.03 + Z() * 0.06, tx = x - Math.sin(w) * ng, tz = z + Math.cos(w) * ng, f = [[84, 126, 70], [96, 134, 72], [74, 112, 66]][i % 3];
        halm(n, x, -0.03, z, w, h, 0.02, ng, { f: [70, 84, 50], k: 2 }, { f: [92, 110, 62], k: 2, w: 0.2 }, false);
        for (let b = 0; b < 3; b++) { const u = w + b * TAU / 3 + 0.4; flocke(n, [tx + Math.cos(u) * 0.035, h + 0.005, tz + Math.sin(u) * 0.035], nrm([Math.cos(u), 0.12, Math.sin(u)]), nrm([Math.cos(u) * 0.25, 1, Math.sin(u) * 0.25]), 0.1, 0.062, { f: f, s: 0.82, k: 2, w: 0.2 }, { f: f, s: 1.12, k: 2, w: 0.24 }); }
      }
      halm(n, 0, -0.03, 0, 1, 0.34, 0.02, 0.03, { f: [80, 84, 52], k: 2 }, { f: [150, 124, 92], k: 2, w: 0.25 }, false); for (let b = 0; b < 4; b++) flocke(n, [0.02 * Math.cos(b * 2), 0.24 + b * 0.026, 0.02 * Math.sin(b * 2) + 0.02], nrm([Math.cos(b * 2), 0.4, Math.sin(b * 2)]), [0, 1, 0], 0.04, 0.03, { f: [150, 120, 88], k: 2, w: 0.2 }, { f: [196, 176, 150], k: 2, w: 0.25 });
    },
    torfmoos(Z, n) {
      const farben = [[122, 142, 78], [146, 150, 84], [150, 112, 80], [104, 128, 72], [164, 126, 88]];
      for (let b = 0; b < 4; b++) {
        const w = b * 1.9 + Z(), r = b ? 0.1 + Z() * 0.08 : 0, R = (b ? 0.11 : 0.17) + Z() * 0.05, cx = Math.cos(w) * r, cz = Math.sin(w) * r, e = n.p.length / 3, f = farben[Math.floor(Z() * 5)], H = R * (0.55 + Z() * 0.25);
        n.ecke(cx, H - 0.02, cz, 0, 1, 0, { f: f, s: 1.12 }); for (let k = 0; k < 7; k++) { const u = k / 7 * TAU, q = 0.62 + Z() * 0.1; n.ecke(cx + Math.cos(u) * R * q, H * 0.72 - 0.02, cz + Math.sin(u) * R * q, Math.cos(u) * 0.5, 0.86, Math.sin(u) * 0.5, { f: farben[Math.floor(Z() * 5)], s: 0.96 }); } for (let k = 0; k < 7; k++) { const u = k / 7 * TAU + 0.2; n.ecke(cx + Math.cos(u) * R, -0.03, cz + Math.sin(u) * R, Math.cos(u) * 0.85, 0.5, Math.sin(u) * 0.85, { f: f, s: 0.62 }); }
        for (let k = 0; k < 7; k++) { const k1 = (k + 1) % 7; n.i.push(e, e + 1 + k, e + 1 + k1, e + 1 + k, e + 8 + k, e + 8 + k1, e + 1 + k, e + 8 + k1, e + 1 + k1); }
      }
    }
  };

  // ---- Arten ---------------------------------------------------------------------------------------------------------------------------------
  // name: birke1..3, erle1..3, weide1..3, kiefer1..3, obst1..3, dorn1..3, tot1..3, schilf, binse, wollgras, heide, farn, gras, blume, segge, fieberklee, torfmoos
  const SAAT = { birke: 11, erle: 23, weide: 37, kiefer: 41, obst: 53, dorn: 67, tot: 79, schilf: 5, binse: 6, wollgras: 7, heide: 8, farn: 9, gras: 10, blume: 12, segge: 13, fieberklee: 14, torfmoos: 15 };
  // weit: bis hierhin zeichnen; fernAb: ab hier das einfache Netz; wind: Faktor für den Ausschlag
  const WERTE = { birke: [420, 46, 1.2], erle: [420, 46, 0.9], weide: [420, 40, 1.1], kiefer: [420, 52, 0.7], obst: [420, 40, 0.9], dorn: [300, 34, 0.7], tot: [420, 40, 0.25], schilf: [150, 26, 1.3], binse: [60, 0, 1], wollgras: [70, 0, 1], heide: [55, 0, 0.6], farn: [50, 0, 0.8], gras: [28, 0, 1], blume: [34, 0, 1], segge: [60, 0, 1], fieberklee: [40, 0, 0.8], torfmoos: [40, 0, 0] };
  P.baue = function (name, fern) {
    const m = /^([a-z]+)(\d)?$/.exec(name), grund = m[1], v = +(m[2] || 1), saat = SAAT[grund] * 7 + v;
    if (grund === "kiefer") return kiefer(saat, fern); if (grund === "weide") return weide(saat, fern);
    if (SORTEN[grund]) return laubbaum(SORTEN[grund], saat, fern);
    const n = new G3.Netz(); n.std.k = 2; KLEIN[grund](wuerfel(saat), n, fern); return n;
  };
  P.GRUND = Object.keys(SAAT); P.BAEUME = ["birke", "erle", "weide", "kiefer", "obst", "dorn", "tot"];
  for (const g of P.GRUND) if (P.BAEUME.indexOf(g) >= 0) for (let v = 1; v <= 3; v++) P.namen.push(g + v); else P.namen.push(g);
  P.start = function () {
    if (P.bereit) return; const t0 = Date.now();
    for (const name of P.namen) {
      const g = name.replace(/\d$/, ""), w = WERTE[g], baum = P.BAEUME.indexOf(g) >= 0, n = P.baue(name, false), a = P.arten[name] = { netz: n.fertig(), dreiecke: n.i.length / 3, schatten: baum, weit: w[0], fernAb: w[1], wind: w[2], grund: g };
      if (w[1]) { const f = P.baue(name, true); a.fern = f.fertig(); a.dreieckeFern = f.i.length / 3; }
    }
    P.bereit = true; P.msNetze = Date.now() - t0;
  };
  // Felder: je Feld und Art ein Puffer mit den Stücken; fern (falls vorhanden) teilt sich den Puffer mit viele
  P.felder = function () {
    if (P._felder) return P._felder; P.start(); const gl = G3.gl, t0 = Date.now(), l = [];
    for (const f of ORTE.BEWUCHS) {
      const a = P.arten[f.art]; if (!a) continue; const viele = G3.viele(a.netz, f.daten, 2), e = { art: f.art, x0: f.x0, z0: f.z0, x1: f.x1, z1: f.z1, y0: f.y0, y1: f.y1, n: f.n, viele: viele };
      if (a.fern) {
        const m = a.fern, va = gl.createVertexArray(); gl.bindVertexArray(va); gl.bindBuffer(gl.ARRAY_BUFFER, m.vb);
        gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 24, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.BYTE, true, 24, 12); gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 4, gl.UNSIGNED_BYTE, true, 24, 16); gl.enableVertexAttribArray(3); gl.vertexAttribPointer(3, 4, gl.UNSIGNED_BYTE, false, 24, 20);
        gl.bindBuffer(gl.ARRAY_BUFFER, viele.b); for (let i = 0; i < 2; i++) { gl.enableVertexAttribArray(4 + i); gl.vertexAttribPointer(4 + i, 4, gl.FLOAT, false, 32, i * 16); gl.vertexAttribDivisor(4 + i, 1); }
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.ib); gl.bindVertexArray(null); e.fern = { va: va, b: viele.b, netz: m, felder: 2, n: f.n };
      }
      l.push(e);
    }
    P.msFelder = Date.now() - t0; return P._felder = l;
  };
  P.staemme = () => ORTE.STAEMME;
  const kraeuter = {};
  P.kraut = function (art) { return kraeuter[art] || (kraeuter[art] = P.baue(art).fertig()); };
  // Kräuter auch als Dinge der Welt (BAU.teile), falls BAU schon da ist; sonst ruft BAU später PFL.alsTeile()
  P.alsTeile = function () {
    if (typeof BAU === "undefined" || !BAU.teile) return false;
    for (const art of ["fieberklee", "torfmoos"]) BAU.teile[art] = function (n) { const std = n.std.k; n.std.k = 2; KLEIN[art](wuerfel(SAAT[art] * 7 + 1), n); n.std.k = std; };
    return true;
  };
  P.alsTeile();

  // ---- Für das Programm in BILD: Stück setzen, Wind, Farbe -------------------------------------------------------------------------------------
  // pflOrt(Ort, Normale, Wind der Ecke (aFar.a), aI0, aI1, Zeit, uWind) -> Ort in der Welt; nor = gedrehte Normale.
  // uWind = (Richtung x, Richtung z, Stärke 0..1 mal Faktor der Art, 0). pflFarbe(aFar, aI1) -> Farbe 0..1 (Helligkeit und Gelbstich des Stücks; Gelb nur im Laub).
  P.GLSL = `
    vec3 pflOrt(vec3 p, vec3 n, float w, vec4 i0, vec4 i1, float t, vec4 wind, out vec3 nor){
      float c=cos(i0.w), s=sin(i0.w); vec3 q=vec3(p.x*c+p.z*s, p.y, p.z*c-p.x*s)*i1.x; nor=vec3(n.x*c+n.z*s, n.y, n.z*c-n.x*s);
      float ph=i0.x*.23+i0.z*.19+i1.w*6.283, boe=sin(t*.9+ph)*.6+sin(t*2.3+ph*1.7+q.y*.35)*.4, zit=sin(t*6.1+ph*3.+q.x*3.1+q.z*2.7+q.y*1.7);
      float a=w*i1.x*wind.z; q.xz+=wind.xy*a*(.22+.3*boe+.07*zit*w); q.xz+=vec2(-wind.y,wind.x)*a*.06*zit; q.y-=a*a*.12*(1.+boe)*.5;
      return q+i0.xyz; }
    vec3 pflFarbe(vec4 f, vec4 i1){ float laub=min(1.,f.a*5.), l=dot(f.rgb,vec3(.3,.55,.15)); vec3 gelb=vec3(1.26,.98,.46)*l, fahl=mix(f.rgb,vec3(l),.25)*vec3(.94,.9,.84);
      return mix(mix(f.rgb,fahl,(1.-i1.z)*.55*laub), gelb, i1.z*i1.z*.6*laub)*i1.y; }`;
  return P;
})();
