// gelaende.js — die Landschaft als Höhenfeld: Zehrstade am Südufer, der Fluss (Zehre), das Moor (Sodden), das Nordufer (Drüben)
// und der Arm im Süden. Alles wird beim Start gerechnet, ein Wert je Meter. Greift nicht auf die Seite zu.
// Einheiten: Meter. x = Osten (0..260), z = Süden (0..220, Norden ist z = 0), y = oben. Der normale Wasserspiegel liegt bei y = 0.
"use strict";
var GEL = (function () {
  const G = { B: 260, T: 220, hoehen: null, gewichte: null, STEHT: 0.95 };       // STEHT: so tief darf man im Wasser stehen, tiefer trägt es nicht mehr
  const NX = G.B + 1, NZ = G.T + 1, { stufe, misch, klemme, wolke, feld, zug } = SW;
  G.NX = NX; G.NZ = NZ;

  // ---- Wege: [Breite, Punkte]. Sie werden geglättet und bekommen die Oberfläche „Weg“ ------------------------------------------------
  G.WEGE = {
    hohlweg:   [3.4, [[30, 214], [30, 200], [31, 186], [36, 165], [38, 146], [42, 129], [50, 114], [62, 105], [74, 101]]],
    laende:    [4.2, [[78, 100], [78, 92], [78, 82]]],
    dorf:      [2.8, [[82, 102], [96, 105], [110, 106.5], [124, 106], [138, 102], [150, 98]]],
    harm:      [1.9, [[67, 105], [66.5, 116], [68, 126], [76, 134], [86, 138]]],
    hinterm:   [1.7, [[86, 138], [97, 130], [104, 119], [106, 107]]],
    strasse:   [3.4, [[78, 45], [71, 38], [54, 31], [36, 19], [20, 0]]],
    hang:      [1.8, [[78, 44], [94, 40.5], [108, 38], [127, 33.5], [143, 29.5], [150, 28.5]]],
    druebenO:  [1.7, [[150, 28.5], [170, 31], [190, 31], [206, 33], [217, 40], [222, 47]]],
    kasse:     [1.5, [[150, 28.5], [146, 37], [150, 45]]]                                       // Steig zur Nassen Kammer am Ufer
  };
  // Bohlenwege im Moor: Bretter auf Pfosten. kurz = Abkürzung, die es nur gibt, wenn jemand die Bohlen hinlegt (Bedingung in karte_daten.js)
  G.BOHLEN = {
    waage:     [[139, 103.5], [152, 107], [168, 112.5], [184, 116]],
    seichte:   [[194, 114], [203, 106], [211, 96], [217, 88.5]],
    elle:      [[190, 124], [190.5, 136], [194, 148], [192, 160]],
    stich:     [[192, 160], [206, 170], [221, 179], [233, 185]],
    rueck:     [[192, 160], [170, 159], [151, 148], [134, 135], [124, 120]]
  };
  G.PLATZ = [78, 101, 11];                                                       // Dorfplatz: Mitte und Radius
  G.UFER = { laendeS: [78, 81.5], laendeN: [78, 47.5], seichteS: [221, 83], seichteN: [222, 48], tritt: [30, 206.5] };

  // Torfstiche im Moor: Mitte, halbe Länge, halbe Breite, Drehung, Tiefe
  G.STICHE = (function () {
    const l = []; const reihe = (x0, z0, n, dx, dz, b, t, w, tief) => { for (let i = 0; i < n; i++) l.push([x0 + i * dx + (SW.rausch(i, z0, 5) - 0.5) * 2, z0 + i * dz + (SW.rausch(i, x0, 6) - 0.5) * 2, b, t, w, tief || 1.5]); };
    reihe(150, 119, 3, 13, 3, 4.6, 2.6, 0.2); reihe(147, 130, 3, 13, 5, 5, 2.4, 0.3); reihe(203, 118, 3, 13, 2, 4.4, 3, -0.2); reihe(206, 131, 3, 13, 5, 5, 2.6, 0.15);
    reihe(176, 141, 1, 0, 0, 5, 3, 0.1); reihe(179, 168, 3, 14, 6, 6, 3.6, 0.25, 2.2); reihe(203, 153, 3, 14, 4, 5.4, 3, 0.2, 1.9); reihe(158, 170, 2, 11, 10, 4.6, 2.6, 0.6); reihe(214, 192, 2, 13, 4, 5, 3, -0.1, 1.8); reihe(146, 184, 3, 15, 4, 5, 2.6, 0.1);
    l.push([243, 183, 5.5, 3.4, 0.5, 1.7]);                                      // der Alte Stich (eingestürzter Graben)
    return l;
  })();

  // ---- Fluss und Arm --------------------------------------------------------------------------------------------------------------------
  G.flussMitte = x => 65 + 3.2 * Math.sin((x - 78) / 38) * stufe(78, 130, Math.abs(x - 78) + 78) + 2.2 * Math.sin((x - 78) / 90);
  G.flussBreite = x => 14.2 + 1.2 * Math.sin(x / 23) + 2.6 * Math.exp(-((x - 221) ** 2) / 500);          // halbe Breite
  G.armMitte = x => 207 + 2.6 * Math.sin((x - 30) / 26);
  const armBreite = x => 3.3 + 0.8 * Math.sin(x / 11 + 1);

  function roh(x, z) {
    const fl = wolke(x / 21, z / 21, 11), fein = feld(x / 4.3, z / 4.3, 23);
    const fm = G.flussMitte(x), fb = G.flussBreite(x), d = z - fm, ad = Math.abs(d);
    let h, moor = 0, wald = 0;
    if (d > 0) {                                                                  // Südseite
      h = 2.3 + (fl - 0.5) * 1.3 + (fein - 0.5) * 0.16 + 0.011 * (z - 100);
      moor = stufe(127, 143, x + (fl - 0.5) * 10) * stufe(80, 90, z + (fl - 0.5) * 5) * stufe(207, 196, z);
      moor = Math.max(moor, stufe(118, 140, x) * stufe(120, 140, z) * stufe(207, 196, z));
      h = misch(h, 0.5 + (fl - 0.5) * 0.62 + (fein - 0.5) * 0.3, moor);
    } else {                                                                      // Nordufer: Hang mit dem Zollstumpf, nach Norden immer höher
      const n = klemme((fm - fb - z) / 46, 0, 1.4);
      h = 1.9 + (fl - 0.5) * 1.5 + (fein - 0.5) * 0.25 + 6.2 * Math.pow(n, 1.3);
      h += 7.6 * Math.exp(-(((x - 150) / 33) ** 2 + ((z - 19) / 21) ** 2)) + 3.4 * Math.exp(-(((x - 112) / 20) ** 2 + ((z - 26) / 13) ** 2));
      h = misch(h, h * 0.62 + 0.6, stufe(178, 200, x) * stufe(8, 26, z));         // Erlenbruch: flacher
      wald = stufe(182, 196, x) * stufe(244, 226, x) * stufe(6, 14, z);
    }
    // Steilufer im Westen („die Kante“) und Rand im Norden; im Nordwesten bleibt die Kehle für die Straße offen
    const kante = stufe(17 + (fl - 0.5) * 8, 5, x), kehle = stufe(7, 16, Math.abs(x - 26) + z * 0.18);
    h += kante * (11 + fl * 7) * (d < 0 ? stufe(4, 22, Math.abs(z - 8) + (x > 14 ? 9 : 0)) : 1);
    if (z < 9) h += stufe(9, -1, z) * (7 + fl * 5) * kehle;
    // Flussbett mit Kiesrippe an der Seichten
    const furt = Math.exp(-((x - 221) ** 2) / 190), rippe = 221.5 + 2.6 * Math.sin(z / 6.5), aufRippe = stufe(2.3, 1.0, Math.abs(x - rippe));
    let bett = misch(-3.1, -1.34, furt); bett = misch(bett, -0.36, aufRippe * stufe(0.2, 0.6, furt)); bett += (fein - 0.5) * 0.22;
    const ufer = stufe(fb - 3.2, fb + 5.6, ad); h = misch(Math.min(bett + stufe(fb * 0.5, fb, ad) * 1.1 * (1 - furt * 0.75), h), h, ufer);
    // der Arm im Süden
    const am = G.armMitte(x), ab = armBreite(x), a = Math.abs(z - am), tritt = Math.exp(-((x - 30) ** 2) / 30);
    h = misch(misch(-1.45, -0.62, tritt), h, stufe(ab - 1.6, ab + 4.4, a));
    // Ostrand: Wasser und Schilf, dort geht es nicht weiter
    h = misch(h, -1.2, stufe(248, 257, x) * (d > 0 ? 1 : stufe(20, 40, z)));
    return { h, moor, wald, d, ad, fb, fl, fein, kante };
  }

  // Baugrund: [x, z, halbe Breite, halbe Tiefe, Höhe] — aus karte_daten.js, damit Häuser eben stehen
  G.grund = [];
  G.start = function () {
    if (G.hoehen) return; const H = G.hoehen = new Float32Array(NX * NZ), W = G.gewichte = new Uint8Array(NX * NZ * 4), M = G.moor = new Uint8Array(NX * NZ), F = G.wald = new Uint8Array(NX * NZ);
    const r = new Array(NX * NZ); for (let z = 0; z < NZ; z++) for (let x = 0; x < NX; x++) { const q = roh(x, z); r[z * NX + x] = q; H[z * NX + x] = q.h; M[z * NX + x] = q.moor * 255; F[z * NX + x] = q.wald * 255; }
    // Hohlweg: eingeschnitten, links und rechts Böschungen
    const hw = G.WEGE.hohlweg[1];
    for (let z = 112; z < 206; z++) for (let x = 12; x < 78; x++) { const d = zug(x, z, hw), k = stufe(114, 128, z) * stufe(203, 192, z), q = z * NX + x; H[q] += k * (1.7 * stufe(3.0, 5.4, d) * stufe(13, 7, d) * (0.75 + 0.5 * r[q].fl) - 0.35 * stufe(3, 1.4, d)); }
    // Dorfplatz und Baugründe einebnen
    const eben = (cx, cz, b, t, y, rand) => { for (let z = Math.max(0, Math.floor(cz - t - rand)); z <= Math.min(G.T, cz + t + rand); z++) for (let x = Math.max(0, Math.floor(cx - b - rand)); x <= Math.min(G.B, cx + b + rand); x++) { const dx = Math.max(0, Math.abs(x - cx) - b), dz = Math.max(0, Math.abs(z - cz) - t), q = z * NX + x; H[q] = misch(y, H[q], stufe(0.3, rand, Math.hypot(dx, dz))); } };
    eben(G.PLATZ[0], G.PLATZ[1], 7, 6, 2.2, 9);
    for (const g of G.grund) eben(g[0], g[1], g[2], g[3], g[4], g[5] || 4);
    // Wege: Höhe quer geglättet, Oberfläche gemalt
    const alt = H.slice(), hoehe = (x, z) => misch2(alt, x, z);
    for (const n in G.WEGE) {
      const [b, p] = G.WEGE[n]; for (let i = 0; i + 1 < p.length; i++) {
        const [ax, az] = p[i], [bx, bz] = p[i + 1];
        for (let z = Math.max(0, Math.floor(Math.min(az, bz) - b - 3)); z <= Math.min(G.T, Math.max(az, bz) + b + 3); z++) for (let x = Math.max(0, Math.floor(Math.min(ax, bx) - b - 3)); x <= Math.min(G.B, Math.max(ax, bx) + b + 3); x++) {
          const [d, t] = SW.strecke(x, z, ax, az, bx, bz), q = z * NX + x, k = stufe(b * 0.5 + 2.2, b * 0.4, d); if (k <= 0) continue;
          H[q] = misch(H[q], hoehe(misch(ax, bx, t), misch(az, bz, t)), k * 0.85); W[q * 4] = Math.max(W[q * 4], 255 * stufe(b * 0.5 + 1.1, b * 0.5 - 0.5, d + (r[q].fein - 0.5) * 0.9));
        }
      }
    }
    for (let z = 85; z < 118; z++) for (let x = 62; x < 95; x++) { const q = z * NX + x; W[q * 4] = Math.max(W[q * 4], 255 * stufe(G.PLATZ[2] + 1.4, G.PLATZ[2] - 1.6, Math.hypot(x - G.PLATZ[0], (z - G.PLATZ[1]) * 1.25) + (r[q].fl - 0.5) * 3)); }
    // Torfstiche ausheben
    for (const [cx, cz, b, t, w, tief] of G.STICHE) {
      const c = Math.cos(w), s = Math.sin(w), R = Math.ceil(b + 3);
      for (let z = Math.floor(cz - R); z <= cz + R; z++) for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        if (x < 0 || z < 0 || x > G.B || z > G.T) continue; const dx = x - cx, dz = z - cz, u = Math.abs(dx * c + dz * s) - b, v = Math.abs(-dx * s + dz * c) - t, d = Math.max(u, v), q = z * NX + x;
        if (r[q].moor < 0.4) continue; H[q] = misch(0.35 - tief, H[q] + 0.12 * stufe(2.4, 0.6, d), stufe(-0.7, 0.5, d)); W[q * 4 + 1] = Math.max(W[q * 4 + 1], 255 * stufe(1.8, 0.4, d));
      }
    }
    // Oberflächen: Torf im Moor, Kies am Wasser, Fels, wo es steil ist
    for (let z = 0; z < NZ; z++) for (let x = 0; x < NX; x++) {
      const q = z * NX + x, o = r[q], h = H[q], sx = H[z * NX + Math.min(G.B, x + 1)] - H[z * NX + Math.max(0, x - 1)], sz = H[Math.min(G.T, z + 1) * NX + x] - H[Math.max(0, z - 1) * NX + x], steil = Math.hypot(sx, sz) / 2;
      W[q * 4 + 1] = Math.max(W[q * 4 + 1], 255 * o.moor * stufe(0.78, 0.30, h + (o.fein - 0.5) * 0.25));
      const kies = Math.max(stufe(o.fb + 2.6, o.fb + 0.4, o.ad + (o.fein - 0.5) * 2.2) * (o.moor > 0.5 ? 0.35 : 1), stufe(0.42, 0.1, h) * (1 - o.moor)); W[q * 4 + 2] = Math.max(0, 255 * kies - W[q * 4] * 0.6);
      W[q * 4 + 3] = 255 * stufe(0.72, 1.25, steil + (o.fl - 0.5) * 0.3);
    }
  };
  function misch2(A, x, z) { x = klemme(x, 0, G.B - 0.001); z = klemme(z, 0, G.T - 0.001); const i = x | 0, j = z | 0, u = x - i, v = z - j, q = j * NX + i; return (A[q] * (1 - u) + A[q + 1] * u) * (1 - v) + (A[q + NX] * (1 - u) + A[q + NX + 1] * u) * v; }
  G.hoehe = (x, z) => misch2(G.hoehen, x, z);
  G.normale = function (x, z) { const e = 0.6, a = G.hoehe(x + e, z) - G.hoehe(x - e, z), b = G.hoehe(x, z + e) - G.hoehe(x, z - e), l = 1 / Math.hypot(a, 2 * e, b); return [-a * l, 2 * e * l, -b * l]; };

  // ---- Begehbare Flächen über dem Boden (Bohlen, Stege, Brücke, Treppen): gedrehte Rechtecke [x, z, halbe Länge, halbe Breite, Drehung, y0, y1] ------
  G.flaechen = []; const zellen = new Map(), ZG = 8;
  G.setzeFlaechen = function (l) {
    G.flaechen = l; zellen.clear();
    for (const f of l) { const R = Math.hypot(f[2], f[3]); for (let j = Math.floor((f[1] - R) / ZG); j <= Math.floor((f[1] + R) / ZG); j++) for (let i = Math.floor((f[0] - R) / ZG); i <= Math.floor((f[0] + R) / ZG); i++) { const k = i + j * 1000; let z = zellen.get(k); if (!z) zellen.set(k, z = []); z.push(f); } }
  };
  G.flaeche = function (x, z) {                                                  // Höhe der obersten Fläche an dieser Stelle oder -99
    const l = zellen.get(Math.floor(x / ZG) + Math.floor(z / ZG) * 1000); let y = -99; if (!l) return y;
    for (const f of l) { const c = Math.cos(f[4]), s = Math.sin(f[4]), dx = x - f[0], dz = z - f[1], u = dx * c + dz * s, v = -dx * s + dz * c; if (Math.abs(u) <= f[2] && Math.abs(v) <= f[3]) y = Math.max(y, misch(f[5], f[6] === undefined ? f[5] : f[6], (u / f[2] + 1) / 2)); }
    return y;
  };
  G.tritt = (x, z) => Math.max(G.hoehe(x, z), G.flaeche(x, z));                    // worauf man steht
  G.boden = function (x, z) {                                                    // Art des Bodens für Schritte, Tempo und Klang
    if (G.flaeche(x, z) > G.hoehe(x, z) - 0.02) return "bohle"; const q = Math.round(klemme(z, 0, G.T)) * NX + Math.round(klemme(x, 0, G.B)), w = q * 4, W = G.gewichte;
    if (W[w + 3] > 140) return "fels"; if (W[w] > 120) return "weg"; if (W[w + 1] > 120) return "torf"; if (W[w + 2] > 120) return "kies"; return G.wald[q] > 120 ? "laub" : "gras";
  };
  G.imMoor = (x, z) => G.moor[Math.round(klemme(z, 0, G.T)) * NX + Math.round(klemme(x, 0, G.B))] / 255;
  // Bretter eines Bohlenwegs als Flächen: je Teilstück ein Rechteck, 1,5 m breit
  G.bohlenFlaechen = function (p, breite, y) { const l = []; for (let i = 0; i + 1 < p.length; i++) { const [ax, az] = p[i], [bx, bz] = p[i + 1], L = Math.hypot(bx - ax, bz - az); l.push([(ax + bx) / 2, (az + bz) / 2, L / 2 + 0.35, (breite || 1.5) / 2, Math.atan2(bz - az, bx - ax), y === undefined ? 0.92 : y]); } return l; };
  return G;
})();
