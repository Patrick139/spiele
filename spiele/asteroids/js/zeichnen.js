// zeichnen.js — setzt die Spielwelt in Bild um: Himmel und Planet des Sektors, ferne Brocken, Schatten, Schiff, Gegner, Schüsse, Zeiger am Bildrand.
// Dazu die Kamera und der Bau aller Netze beim Start.
"use strict";
(function (A) {
  const { TAU, FERN, klemme, misch, zuf, annaeh, folge, Q } = A, G = A.Grafik, V = A.Welt, E = A.Effekte, F = A.Formen, U = A.Ausbau, q = [0, 0, 0, 1], q2 = [0, 0, 0, 1];
  const SG = 24;                                             // Zeichengröße des Schiffs
  const Z = A.Zeichnen = { SG, hoehe: 800, zoom: 1 };
  Z.duese = b => [[-24, 7.4], [-26, 4.8], [-28, 18], [-21.5, 7.2], [-27.5, 4.1], [-24.5, 8.6]][b];

  // ---------- Netze bauen, in Häppchen (Rückgabe: Liste von Arbeitsschritten) ----------
  Z.bauplan = () => {
    const p = [];
    for (let i = 0; i < 6; i++) p.push(() => G.netz("fels" + i, F.gestein(11 + i * 7, 3, { flaechen: 6 + i, krater: 4 + i }), "gestein", "fern" + i));
    for (let i = 0; i < 3; i++) p.push(() => { G.netz("klein" + i, F.gestein(101 + i * 5, 2, { flaechen: 7, krater: 2, beulen: 0.3 }), "gestein"); G.netz("splitter" + i, F.gestein(211 + i * 5, 1, { flaechen: 6, krater: 0, beulen: 0.5 }), "gestein"); });
    p.push(() => G.netz("mond", F.bruchkugel(5, 5, [0.62, 0.36, 0.7], 0.74), "gestein", "fernmond"));
    p.push(() => { G.netz("kern", F.gestein(77, 3, { flaechen: 3, krater: 2, beulen: 0.16 }), "gestein"); G.netz("planet", F.kugel(4), "planet"); });
    p.push(() => { const m = []; for (let i = 0; i < 5; i++) m.push({ r: [Math.cos(i / 5 * TAU), Math.sin(i / 5 * TAU), 0], weite: 0.25, tiefe: 0.24 }); G.netz("koloss", F.gestein(23, 5, { mulden: m, krater: 26, flaechen: 12, beulen: 0.12, kraterGroesse: 0.55, streck: [1, 1, 0.78] }), "gestein"); });
    for (const n of ["untertasse", "jaeger", "drohne", "mine", "lanze", "traeger", "frachter", "kristall", "kapsel", "begleiter", "rakete", "klinge", "tor"]) p.push(() => G.netz(n, F[n](), "technik"));
    for (const n of ["wurmkopf", "wurmglied", "schmiedeRing", "schmiedeKern", "mutterschiff", "schildknoten", "herzschale"].concat(F.NEU)) p.push(() => G.netz(n, F[n](), "technik"));
    return p;
  };
  let schiffStand = "";
  Z.schiffNetz = (bauart, ausbau) => { const s = bauart + JSON.stringify(ausbau || {}); if (s === schiffStand) return; schiffStand = s; G.netz("schiff", F.schiff(bauart, ausbau), "technik"); };
  Z.lack = f => { const l = U.LACKE[f.lack || 0]; return l && l.f ? l.f : U.SCHIFFE[f.bauart].lack; };

  // ---------- Himmel eines Sektors ----------
  let H = null; const fern = [];
  Z.himmel = h => {
    if (H === h) return; H = h; G.nebel(h.nebel[0], h.nebel[1], h.nebel[2], h.saat); const X = G.himmel; for (const k of ["grund", "sonnenton", "oben", "unten", "ferne", "sonnenort", "tiefen", "hoehen"]) X[k] = h[k].slice(); const l = Math.hypot(...h.sonne); X.sonne = h.sonne.map(x => x / l); X.staerke = h.staerke;
    const z = folge(Math.round(h.saat * 100)); fern.length = 0; for (let i = 0; i < 34; i++) { const t = z(); fern.push({ x: z(), y: z(), z: -330 - 1050 * t, r: (14 + 62 * z() * z()) * (1 + t * 0.5), q: Q.achse([0, 0, 0, 1], z() - 0.5, z() - 0.5, z() - 0.5, z() * 6), w: (z() - 0.5) * 0.25, f: Math.floor(z() * 6), s: z(), d: 0.62 + 0.28 * t }); }
  };
  // Was in der Nähe schwebt, je Himmelskörper: Farbe, Größe, Drift nach oben, Bildsorte (0 Glühen, 4 Stern), Flackern
  const SCHWEBT = { mond: [[0.5, 0.46, 0.4], 2.2, 4, 0, 0.3], eis: [[0.7, 1.5, 2.1], 5, -7, 4, 1], glut: [[2.6, 0.8, 0.14], 3, 26, 0, 0.7], gas: [[0.35, 1.3, 0.55], 3.4, 7, 0, 0.6], monde: [[0.8, 0.62, 0.42], 2.6, 5, 0, 0.3], pulsar: [[0.6, 0.9, 2.2], 4.6, 0, 4, 1], loch: [[1.1, 0.5, 2], 2.8, -12, 0, 0.6] };
  function schweben(k, D, st) {
    const s = SCHWEBT[H.planet]; if (!s) return; const n = G.guete ? 40 : 22, B = G.feldB * 1.2, Ho = G.feldH * 1.2, h = (1 - 0.8 * D) * (1 + (V.licht || 0) * 2.4) * 0.5;
    for (let i = 0; i < n; i++) { const p = 0.62 + ((i * 0.3719) % 1) * 0.72; let x = (((i * 0.6180339 + 0.31) % 1) * B - k.x * p + Math.sin(G.zeit * 0.3 + i) * 22) % B, y = (((i * 0.7548776 + 0.17) % 1) * Ho - k.y * p + G.zeit * s[2] * (0.6 + (i % 4) * 0.3)) % Ho; if (x < -B / 2) x += B; else if (x > B / 2) x -= B; if (y < -Ho / 2) y += Ho; else if (y > Ho / 2) y -= Ho; const f = h * (1 - s[4] * (0.5 + 0.5 * Math.sin(G.zeit * (1.1 + (i % 7) * 0.4) + i * 2.3))); if (f < 0.02) continue; const f2 = f * (1 + st); G.bildHinten(k.x + x, k.y + y, -34 - (i % 5) * 16, s[1] * (0.6 + (i % 5) * 0.2), s[0][0] * f2, s[0][1] * f2, s[0][2] * f2, 0, s[3], i, 1, 0); }
  }
  // Lichthof um einen Himmelskörper
  const hof = (x, y, z, r, f, h) => G.bildHinten(x, y, z, r * 1.75, f[0] * h, f[1] * h, f[2] * h, 0, 6);
  function hintergrund(dt) {
    const k = V.kam, D = V.dunkel || 0, S = V.sturm, X = G.himmel, sx = H.sonnenton, hell = 1 - 0.97 * D, st = S ? S.kraft : 0;
    X.sonnenton = [sx[0] * hell * (1 + st * 1.3), sx[1] * hell * (1 + st * 0.7), sx[2] * hell * (1 + st * 0.3)]; X.oben = H.oben.map(x => x * (1 - 0.9 * D) * (1 + st)); X.unten = H.unten.map(x => x * (1 - 0.86 * D)); X.staerke = H.staerke * (1 - 0.86 * D);
    X.grund = [H.grund[0] * (1 - D) + st * 0.3, H.grund[1] * (1 - D) + st * 0.085, H.grund[2] * (1 - D) + st * 0.018]; const l = Math.hypot(...H.sonne); if (S) { const xy = Math.hypot(H.sonne[0], H.sonne[1]) / l; X.sonne = [Math.cos(S.winkel) * xy, Math.sin(S.winkel) * xy, H.sonne[2] / l]; X.sonnenort = [Math.cos(S.winkel) * G.feldB * 0.62, Math.sin(S.winkel) * G.feldH * 0.62]; } else { X.sonne = H.sonne.map(x => x / l); X.sonnenort = H.sonnenort; }
    // Himmelskörper, wandert nur langsam mit
    const px = -Math.sin(k.x / 5200) * 420, py = -Math.sin(k.y / 5200) * 420, hoch = G.feldH > G.feldB, t = G.zeit * 0.006, m = hoch ? 0.7 : 0.9;      // am Handy steht der Himmelskörper mitten im Bild: dunkler
    if (H.planet === "mond") {
      const x = k.x + px + (hoch ? -150 : -560), y = k.y + py + (hoch ? 560 : 230); G.brocken("fernmond", x, y, -2300, 640, Q.mal(q, Q.achse(q2, 0, 0, 1, 0.5 + t), Q.achse([0, 0, 0, 1], 1, 0, 0, -0.35)), 10, 0, 0, 0.31, 0.42 * m * (1 - 0.95 * D), 0.43 * m * (1 - 0.95 * D), 0.46 * m * (1 - 0.95 * D), 0.3); hof(x + 40, y + 40, -2700, 640, [0.13, 0.12, 0.14], m * (1 - 0.95 * D));
      for (let i = 0; i < 16; i++) { const a = 0.75 + 0.05 * i + 0.16 * Math.sin(i * 7.3), r = 690 + i * 62 + 40 * Math.sin(i * 3.1); G.brocken("fern" + i % 6, x + Math.cos(a) * r, y + Math.sin(a) * r * 0.86, -2250 + 40 * Math.sin(i * 5), 92 - i * 4.4 + 18 * Math.sin(i * 9), Q.achse(q2, i, 1, 0.4, i + t * 20), 0, 0, i < 7 ? 0.5 : 0, i * 0.13, 0.4, 0.4, 0.44, 0.38); }
    } else if (H.planet === "eis") { const x = k.x + px + (hoch ? 170 : 620), y = k.y + py + (hoch ? 640 : 330); G.planet(x, y, -2700, 560, Q.achse(q, 0.2, 0.3, 1, t * 2), 0, 0.2, 0.42 * m * (1 - 0.8 * D)); hof(x - 40, y + 40, -2720, 560, [0.06, 0.2, 0.28], m * (1 - 0.9 * D)); const h = 0.34 * m * (1 - 0.86 * D); G.ringe = [{ x, y, z: -2700, ax: [1180, 210, -160], ay: [-60, 330, 1120], ton: [0.5 * h, 0.72 * h, 0.82 * h] }]; }
    else if (H.planet === "glut") { const x = k.x + px + (hoch ? -180 : -640), y = k.y + py + (hoch ? -640 : -330); G.planet(x, y, -2500, 780, Q.achse(q, 0.3, 0.2, 1, t * 2), 1, 0.16, 0.36 * m * (1 - 0.8 * D)); hof(x + 40, y - 40, -2520, 780, [0.3, 0.09, 0.03], m * (1 - 0.9 * D)); }
    else if (H.planet === "gas") { G.planet(k.x + px + (hoch ? 200 : 700), k.y + py + (hoch ? 620 : 260), -3000, 940, Q.achse(q, 0.1, 0, 1, 0.35), 2, 0.24, 0.32 * m * (1 - 0.8 * D)); hof(k.x + px + (hoch ? 200 : 700) - 50, k.y + py + (hoch ? 620 : 260) - 50, -3020, 940, [0.06, 0.2, 0.09], m * (1 - 0.9 * D));      // davor treibt die stille Flotte
      for (let i = 0; i < 13; i++) { const x = ((i * 397 + G.zeit * 3) % 2600) - 1300, y = ((i * 733) % 1900) - 950; Q.lage(q, 0.5, 0.1 * Math.sin(i), 0); G.technik(i % 4 === 0 ? "traeger" : i % 3 ? "frachter" : "jaeger", k.x + px * 2 + x * 1.5, k.y + py * 2 + y * 1.5, -1700 - i * 60, i % 4 === 0 ? 84 : 62, q, i % 5 === 0 ? 0.5 : 0, 0, 0, i % 5 === 0 ? 0.4 : 0.03, 0.4, 0.42, 0.4, 0.8); } }
    else if (H.planet === "loch") { const x = k.x + px * 0.5, y = k.y + py * 0.5 + (V.boss ? 0 : hoch ? 420 : 210), r = 430; G.zuBild(x, y, -1900, ort); G.loch = { x, y, z: -1900, ax: [r * 3.4, 0, 0], ay: [0, r * 3.4, 0], ton: [0.3, 0.21, 0.25].map(c => c * m * (1 - 0.85 * D)), offen: 1, u: ort.u, v: 1 - ort.v, radius: r * 0.42, himmel: 0.55 }; }
    else if (H.planet === "monde") {                         // eine Reihe Monde, die sich in der Ferne verliert; jeder von einer anderen Welt
      const d = m * (1 - 0.93 * D); for (let i = 0; i < 7; i++) { const e = MONDE[i], f = hoch ? 0.62 : 1, x = k.x + px * (1 - i * 0.07) + (hoch ? -230 + i * 150 : -960 + i * 430), y = k.y + py * (1 - i * 0.07) + (hoch ? 700 - i * 60 : 470 - i * 34), z = -2300 - i * 620; Q.mal(q, Q.achse(q2, 0, 0, 1, e[1] + t * (i % 2 ? 1 : -1)), Q.achse([0, 0, 0, 1], 1, 0.4, 0, e[2])); G.brocken("fernmond", x, y, z, e[0] * f, q, 11, 0, 0, 0.13 + i * 0.17, e[3][0] * d, e[3][1] * d, e[3][2] * d, 0.2 + i * 0.075); if (!i) hof(x + 40, y + 30, z - 40, e[0] * f, [0.16, 0.12, 0.1], d); }
    } else if (H.planet === "pulsar") pulsar(k.x + px + (hoch ? 120 : 520), k.y + py + (hoch ? 560 : 290), m * (1 - 0.92 * D), hoch);
    // ferne Brocken: eigener Ring in ihrer Tiefe
    const dist = G.feldH / 2 / Math.tan(0.31); for (const b of fern) { const w = (1 + -b.z / dist), B = Math.max(G.feldB, G.feldH) * w * 1.15 + 200; let x = (b.x * B - k.x) % B, y = (b.y * B - k.y) % B; if (x < -B / 2) x += B; else if (x > B / 2) x -= B; if (y < -B / 2) y += B; else if (y > B / 2) y -= B; Q.weiter(b.q, b.w, b.w * 0.7, b.w, dt); const d = 0.3 * (1 - 0.9 * D); G.brocken("fern" + b.f, k.x + x, k.y + y, b.z, b.r, b.q, H.fern, 0, 0, b.s, d, d, d * 1.06, b.d); }
    schweben(k, D, st);
    // Staub vor der Linse gibt ein Gefühl für Tempo
    const sv = V.s ? [V.kam.vx || 0, V.kam.vy || 0] : [0, 0], v = Math.hypot(sv[0], sv[1]); for (let i = 0; i < 46; i++) { const p = 0.7 + (i % 5) * 0.16, B = G.feldB * 1.15, Ho = G.feldH * 1.15; let x = (((i * 0.6180339) % 1) * B - k.x * p) % B, y = (((i * 0.7548776) % 1) * Ho - k.y * p) % Ho; if (x < -B / 2) x += B; else if (x > B / 2) x -= B; if (y < -Ho / 2) y += Ho; else if (y > Ho / 2) y -= Ho; const l = 1.5 + v * 0.03 * p, c = v > 1 ? sv[0] / v : 1, s = v > 1 ? sv[1] / v : 0, h = (0.03 + 0.045 * (i % 3)) * (1 - 0.8 * D); G.strichHinten(k.x + x - c * l, k.y + y - s * l, -30, k.x + x + c * l, k.y + y + s * l, -30, 0.8, 0, h * sx[0], h * sx[1], h * sx[2], 1); }
  }
  const ort = { u: 0, v: 0, w: 0 };
  // Halbmesser, Drehung, Kippung, Farbe
  const MONDE = [[590, 2.1, -0.4, [0.4, 0.37, 0.34]], [400, 0.4, -0.9, [0.46, 0.29, 0.22]], [430, 3.6, 0.3, [0.3, 0.37, 0.45]], [380, 5.2, -0.2, [0.46, 0.41, 0.24]], [400, 1.2, 0.6, [0.34, 0.33, 0.37]], [420, 4.4, -0.7, [0.42, 0.31, 0.33]], [430, 0.9, 0.1, [0.35, 0.36, 0.33]]];
  // Der Leuchtturm: ein winziger Stern mit zwei Lichtkegeln, die sich alle neun Sekunden einmal drehen. Zeigt einer hierher, wird das ganze Feld hell (V.licht).
  function pulsar(x, y, m, hoch) {
    const z = -2600, w = (V.lichtphase() - 0.5) * TAU, L = V.licht || 0, X = G.himmel, f = hoch ? 0.75 : 1; hof(x, y, z - 40, 620 * f, [0.1, 0.15, 0.34], m * (1 + 1.6 * L)); G.bildHinten(x, y, z, 330 * f * (1 + 0.7 * L), 0.5 * m, 0.62 * m, 1.1 * m, 0, 0); G.bildHinten(x, y, z + 4, (250 + 420 * L) * f, 1.3 * m, 1.5 * m, 2.2 * m, 0, 4, 0.2); G.bildHinten(x, y, z + 8, 30 * f, 5 * m, 5.6 * m, 7 * m, 0, 5);
    for (let i = 0; i < 4; i++) { const r = (150 + i * 95) * f, a = 0.28 + 0.05 * i; for (let k = 0; k < 14; k++) { const u = k / 14 * TAU + G.zeit * 0.05 * (i % 2 ? 1 : -1), v = u + TAU / 14 * 0.8, h = (0.16 - i * 0.03) * m * (0.6 + 0.4 * Math.sin(u + 1)); G.strichHinten(x + Math.cos(u) * r, y + Math.sin(u) * r * a + Math.cos(u) * r * 0.2, z, x + Math.cos(v) * r, y + Math.sin(v) * r * a + Math.cos(v) * r * 0.2, z, 3.5, 1.6, h * 0.8, h * 1.1, h * 2.2, 1); } }      // Wolke aus Teilchen, vom Magnetfeld in Ringe gezwungen
    for (const u of [0, Math.PI]) { const s = Math.sin(w + u), c = Math.cos(w + u), l = 4600 * f, h = m * (0.13 + 0.17 * Math.max(0, c)) * (1 - 0.75 * L), zz = klemme(z + c * l * 0.4, -4200, -1500); if (Math.abs(s) < 0.05) continue; const X2 = x + s * l * 0.95, Y2 = y + s * l * 0.3; G.strichHinten(x, y, z, X2, Y2, zz, 420 * f, 0.3, 1.3 * h, 1.7 * h, 2.9 * h, 2.01); G.strichHinten(x, y, z, X2, Y2, zz, 170 * f, 0.3, 1.9 * h, 2.2 * h, 3 * h, 2.01); }
    if (V.leuchtturm && L > 0.02) { const a = Math.atan2(y - V.kam.y, x - V.kam.x) + (V.lichtphase() - 0.5) * 8.5; X.sonne = [Math.cos(a) * 0.8, Math.sin(a) * 0.8, 0.6]; const k = 1 + 1.7 * L; X.sonnenton = X.sonnenton.map((c, i) => c * k * [1.06, 1, 0.94][i]); X.oben = X.oben.map(c => c * (1 + 1.8 * L)); X.grund = [X.grund[0] + 0.012 * L, X.grund[1] + 0.017 * L, X.grund[2] + 0.034 * L]; X.staerke *= 1 + 0.9 * L; }
    else if (V.leuchtturm) { X.sonnenton = X.sonnenton.map(c => c * 0.78); }
  }

  // ---------- Kamera ----------
  // Bildhöhe in Welteinheiten: gleiche sichtbare Fläche in jedem Format; am Handy näher dran, bei Bossen weiter weg
  // Seitenlänge der Welt: etwas größer als das Bild, damit immer etwas los ist und trotzdem nichts sichtbar auftaucht
  Z.weltmass = boss => { const h = Z.sicht(boss), m = Math.max(h, h * G.b / G.h); return klemme(m + 340, 1500, 1910) + (boss ? 520 : 0); };
  Z.sicht = voraus => {
    const b = G.b / Math.max(1, window.devicePixelRatio || 1), h = G.h / Math.max(1, window.devicePixelRatio || 1), k = klemme((Math.min(b, h) - 420) / 380, 0, 1), s = G.b / G.h, boss = V.boss || voraus ? (s < 1 ? 1.34 : 1.2) : 1; let H0 = Math.sqrt(misch(0.62e6, 1.0e6, k) / s) * boss; H0 = Math.min(H0, (boss > 1 ? 1800 : 1560) / s, 1500); return H0;
  };
  // folgen() gehört zur Spielrechnung (Gegner schießen nur, wenn sie im Bild sind), kamera() stellt nur noch das Bild ein
  Z.folgen = (dt, sofort) => {
    const s = V.s, k = V.kam, zh = Z.sicht() * (s.tot ? 0.8 : 1) * (V.schluss ? 0.86 : 1); Z.hoehe += (zh - Z.hoehe) * (sofort ? 1 : annaeh(s.tot ? 0.9 : 1.8, dt)); const vorX = s.vx * 0.2 + Math.cos(s.a) * 34, vorY = s.vy * 0.2 + Math.sin(s.a) * 34; let zx = s.x + vorX, zy = s.y + vorY;
    if (V.auftritt > 0 && V.boss) { const a = A.sanft(0, 1, Math.min((2.6 - V.auftritt) * 2.4, V.auftritt * 1.5)); zx = misch(zx, V.boss.x, a); zy = misch(zy, V.boss.y, a); }
    else if (V.boss && !s.tot) { const dx = V.boss.x - s.x, dy = V.boss.y - s.y, d = Math.hypot(dx, dy) || 1, m = Math.min(d * 0.32, 170); zx += dx / d * m * Math.min(1, V.sicht.b / V.sicht.h); zy += dy / d * m * Math.min(1, V.sicht.h / V.sicht.b); }
    if (sofort) { k.x = zx; k.y = zy; k.vx = k.vy = 0; } else { const a = annaeh(5.5, dt), ax = k.x, ay = k.y; k.x += (zx - k.x) * a; k.y += (zy - k.y) * a; k.vx = (k.x - ax) / Math.max(dt, 0.001); k.vy = (k.y - ay) / Math.max(dt, 0.001); }
    V.sicht.h = Z.hoehe; V.sicht.b = Z.hoehe * G.b / G.h;
  };
  Z.kamera = () => { const k = V.kam, w = E.kameraversatz(G.zeit); G.kameraOben(k.x + w[0], k.y + w[1], Z.hoehe, 0.16, w[2], 0, 0); };

  // ---------- Einzelteile ----------
  const SCHUSS = { puls: [0.9, 2.6, 5], nadel: [0.5, 3.8, 4], schrot: [4.6, 2.7, 0.8], drohne: [0.8, 3.4, 2.2], splitter: [2.8, 2.2, 1.4], ring: [4, 2.4, 0.8], funke: [1, 1.8, 5], kristall: [0.4, 4, 3.4], geist: [0.7, 1.8, 4.4], blitz: [1, 1.9, 5], lanze: [0.6, 4, 3.4], schwarm: [4.6, 2.9, 0.6] };
  function schuesse() {
    let n = 0; for (const k of V.kugeln) { const v = Math.hypot(k.vx, k.vy) || 1, l = k.form === "splitter" ? 9 : k.form === "funke" ? 3 : k.form === "kristall" ? 11 : k.form === "nadel" ? 24 : k.form === "schrot" ? 13 : 21, f = k.brand ? [6, 1.9, 0.3] : SCHUSS[k.form] || SCHUSS.puls, a = Math.min(1, k.t * 7), d = (k.form === "nadel" ? 1.35 : k.form === "splitter" ? 1.3 : k.form === "funke" ? 3 : 2) * k.r / 5 * (k.brand ? 1.4 : 1); G.strich(k.x - k.vx / v * l, k.y - k.vy / v * l, 0, k.x, k.y, 0, d, 1.2, f[0] * a, f[1] * a, f[2] * a, 0.35); if (n++ % 3 === 0) G.licht(k.x, k.y, 22, 130, f[0] * 0.3, f[1] * 0.3, f[2] * 0.3); }
    for (const f of V.feind) {
      const p = 1 + 0.15 * Math.sin(G.zeit * 18 + f.x), c = f.gelb ? [5, 3.7, 1.2] : f.gruen ? [2.4, 5, 0.5] : f.violett ? [2.4, 0.8, 5.6] : f.blau ? [0.4, 2.4, 5] : [5.4, 0.75, 0.5];
      if (f.art === "eis") { const a = Math.min(1, f.t * 5); Q.achse(q, 1, 0.3, f.a, G.zeit * 9 + f.a); G.brocken("splitter" + (Math.abs(Math.round(f.a * 7)) % 3), f.x, f.y, 0, 7 * a, q, 1, 0, 0, 0.3, 1.2, 1.2, 1.2, 0); }
      else if (f.art === "stein") { Q.achse(q, 1, 0.4, f.a, G.zeit * 7 + f.a); G.brocken("splitter" + (Math.abs(Math.round(f.a * 9)) % 3), f.x, f.y, 0, 9.5, q, 0, 0, 0.75, 0.4, 1.3, 1.1, 0.9, 0); G.bild(f.x, f.y, 9, 24, 1.5, 0.5, 0.12, 0, 0); }
      else if (f.art === "pfeil") { const v = Math.hypot(f.vx, f.vy) || 1; G.strich(f.x - f.vx / v * 17, f.y - f.vy / v * 17, 0, f.x, f.y, 0, 3, 1.3, c[0], c[1], c[2], 0.2); }
      else { const g = f.r * p; G.bild(f.x, f.y, 4, g * 2.7, c[0] * 0.32, c[1] * 0.32, c[2] * 0.32, 0, 0); G.bild(f.x, f.y, 5, g, c[0] * 0.75, c[1] * 0.75, c[2] * 0.75, 0.85, 5); G.bild(f.x, f.y, 6, g * 0.5, 4.5, 4.2, 4, 0, 5); }
    }
    for (const w of V.warnungen) { const f = w.t / w.T, k = 0.4 + 0.6 * Math.abs(Math.sin(w.t * 11)), l = FERN; G.strich(w.x, w.y, 0, w.x + Math.cos(w.a) * l, w.y + Math.sin(w.a) * l, 0, 1 + 1.4 * f, 1.6, 2.6 * k, 0.7 * k, 0.25 * k, -1); for (let i = 0; i < 5; i++) { const p = ((i / 5 + w.t * 0.9) % 1) * 1500; for (const o of [2.5, -2.5]) G.strich(w.x + Math.cos(w.a) * p, w.y + Math.sin(w.a) * p, 0, w.x + Math.cos(w.a) * p + Math.cos(w.a + o) * 15, w.y + Math.sin(w.a) * p + Math.sin(w.a + o) * 15, 0, 1.6, 1, 3.4 * k, 1 * k, 0.3 * k, 1); } }
    for (const l of V.strahlen) { const a = 1 - l.t / l.T; G.strich(l.x1, l.y1, 0, l.x2, l.y2, 0, l.b * a, 2, 6 * a, 0.8 * a, 2 * a, -1); G.strich(l.x1, l.y1, 0, l.x2, l.y2, 0, l.b * 0.35 * a, 0.4, 7 * a, 5 * a, 6 * a, -1); }
  }
  function brocken() {
    const S = G.himmel.sonne, xy = Math.hypot(S[0], S[1]) || 1, cx = -S[0] / xy, cy = -S[1] / xy, st = V.sturm ? V.sturm.kraft : 0, D = V.dunkel || 0;
    for (const b of V.brocken) {
      const r = b.r * (b.ein < 1 ? A.sanft(0, 1, b.ein) : 1); G.brocken(b.gr === 1 ? "klein" + b.form % 3 : "fels" + b.form, b.x, b.y, 0, r, b.q, b.art, b.blitz, Math.max(klemme(1 - b.leben / b.max, 0, 1) * (b.schutz ? 0.3 : 0.95), (b.frisch || 0) * 0.9), b.saat, 1 - 0.5 * (b.frost || 0), 1 - 0.08 * (b.frost || 0), 1 + 0.75 * (b.frost || 0), 0); if (b.starr > 0) { G.bild(b.x, b.y, 0, b.r * 1.7, 0.12, 0.42, 0.75, 0, 0); G.blase(b.x, b.y, 0, b.r * 1.13, b.q, 0.5, 0, 0, 0, 0.4, 1.1, 1.9); }
      const nahe = b.schutz ? 1 : klemme((V.W / 2 - Math.max(Math.abs(b.x - V.s.x), Math.abs(b.y - V.s.y))) / 130, 0, 1);      // wer gleich auf die andere Seite der Welt rückt, wirft keinen Schatten mehr: Sonst sprang der mitten im Bild
      if (b.r > 26 && D < 0.8 && nahe > 0.02) { const l = b.r * (b.schutz && st > 0.02 ? 7 : 4.6); G.strichHinten(b.x, b.y, -4, b.x + cx * l, b.y + cy * l, -4, r * 0.9, b.schutz && st > 0.02 ? 0.12 : 0.5, -(b.schutz ? 0.5 + 0.45 * Math.min(1, st * 3) : 0.5 * nahe) * (1 - D), 0, 0, -1); }
      if (b.art === 8 && b.gr > 1 && Math.random() < (V.licht > 0.3 ? 0.12 : 0.02)) { const w = zuf(0, TAU), u = w + zuf(0.6, 1.4); E.bogen(b.x + Math.cos(w) * b.r, b.y + Math.sin(w) * b.r, b.x + Math.cos(u) * b.r * 1.06, b.y + Math.sin(u) * b.r * 1.06, 0.6, 1.3, 3.6, 0.13, 1.1); }
      if (b.art === 6 && b.gr > 1) { G.bild(b.x, b.y, 0, b.r * 2.3, 0.1, 0.03, 0.3, 0, 0); if (Math.random() < 0.25) { const w = zuf(0, TAU), d = b.r * zuf(1.6, 2.6); E.teil(b.x + Math.cos(w) * d, b.y + Math.sin(w) * d, 0, -Math.cos(w) * 90 + Math.sin(w) * 40, -Math.sin(w) * 90 - Math.cos(w) * 40, 0, 0.6, 3.4, 0.6, 1, 0.4, 2.8, 0, 0, 0, 0, 0, 0); } } if (b.komet) { const f = E.GESTEIN[b.art][3]; G.licht(b.x, b.y, 40, 300, f[0], f[1], f[2]); G.bild(b.x, b.y, 10, 74, f[0] * 0.5, f[1] * 0.5, f[2] * 0.5, 0, 0); } if (b.art === 2 && b.gr > 2) G.licht(b.x, b.y, b.r, b.r * 3, 0.8, 0.24, 0.04);
    }
  }
  function schiff(dt) {
    const s = V.s, w = s.w, f = Z.lack(V.flug); A.Waffen.zeichnen(G, f); if (s.tot) return; const D = V.dunkel || 0, c = Math.cos(s.a), si = Math.sin(s.a), blink = s.unver > 0 && s.sprungT <= 0 && s.trefferT > 0.1 && Math.floor(s.unver * 14) % 2 === 0; Q.lage(q, s.a, s.roll, s.nick);
    G.technik("schiff", s.x, s.y, 0, SG, q, s.schub, (s.trefferT < 0.12 && !s.schildTreffer ? 1 : 0) + (blink ? 0.16 : 0), 0, 1, f[0], f[1], f[2], 0); const T = Z.duese(w.bauart), sb = s.schub * (0.9 + 0.1 * Math.sin(G.zeit * 70));
    if (sb > 0.05) { for (const k of [-1, 1]) { const x = s.x + c * T[0] - si * T[1] * k, y = s.y + si * T[0] + c * T[1] * k; G.strich(x, y, -2, x - c * (12 + 22 * sb), y - si * (12 + 22 * sb), -2, 3.4, 1.5, 0.6 * sb, 1.8 * sb, 4.6 * sb, 0.95); } G.licht(s.x + c * T[0] * 1.6, s.y + si * T[0] * 1.6, 14, 150 * sb + 40, 0.6 * sb, 1.4 * sb, 2.8 * sb); }
    // Leuchtbänder der Triebwerke
    const bf = s.ramme > 0 ? [3, 1.5, 0.3] : s.ueber > 0 ? [2.6, 1.3, 0.3] : [0.35, 1.1, 2.9]; for (const b of s.band) for (let i = 1; i < b.length; i++) { const p = b[i - 1], n = b[i], a = i / b.length, h = a * a * 0.42 * Math.min(1.2, n[2]); if (h > 0.01 && Math.hypot(n[0] - p[0], n[1] - p[1]) > 0.4) G.strich(p[0], p[1], -6, n[0], n[1], -6, 0.6 + 2.4 * a, 1.3, bf[0] * h, bf[1] * h, bf[2] * h, -0.85); }
    if (s.rumpf <= 2 && s.rumpf < w.rumpfMax && Math.random() < (s.rumpf === 1 ? 0.35 : 0.14)) { E.rauch(s.x - c * 10 + zuf(-6, 6), s.y - si * 10 + zuf(-6, 6), 1, 4, 24, 0.9, 11, 0.07, 0.065, 0.07, 0.5); if (Math.random() < 0.4) E.funken(s.x + zuf(-10, 10), s.y + zuf(-10, 10), 2, 150, 0.35, 4, 2, 0.6); }      // angeschlagen: es raucht
    if (s.muend > 0 && w.form !== "schwarm") { const m = s.muend, x = s.x + c * 25, y = s.y + si * 25, k = SCHUSS[w.form]; G.bild(x, y, 8, 13 + 9 * m, k[0] * m, k[1] * m, k[2] * m, 0, 4, s.a); G.licht(x, y, 30, 170, k[0] * m * 0.5, k[1] * m * 0.5, k[2] * m * 0.5); }
    if (D > 0.02) { G.licht(s.x + c * 190, s.y + si * 190, 150, 430, 5 * D, 5 * D, 5.6 * D); G.licht(s.x + c * 60, s.y + si * 60, 90, 260, 2.4 * D, 2.4 * D, 2.8 * D); for (let i = 0; i < 7; i++) { const l = 46 + i * 62, g = 34 + i * 25, h = (0.05 - i * 0.0052) * D; G.bildHinten(s.x + c * l, s.y + si * l, -8, g, h, h * 1.05, h * 1.25, 0, 6); } }
    // Schildblase: leiser Saum, bei Treffern hell mit laufender Welle
    if (s.schild > 0 || (s.schildTreffer && s.trefferT < 0.6)) { const t = s.schildTreffer ? Math.max(0, 1 - s.trefferT * 1.7) : 0; G.blase(s.x, s.y, 0, 37, [0, 0, 0, 1], 0.1 + 0.05 * Math.min(4, s.schild) + 0.7 * s.schildLadet, t * 1.5, s.trefferW, s.trefferT, 0.35, 1.15, 2.4); }
    if (s.ueber > 0) { G.bild(s.x, s.y, 0, 54, 0.5, 0.24, 0.04, 0, 0); if (Math.random() < 0.3) E.bogen(s.x + zuf(-24, 24), s.y + zuf(-24, 24), s.x + zuf(-24, 24), s.y + zuf(-24, 24), 3, 1.8, 0.4, 0.12, 1); }
    if (s.nova >= 1) { const p = 0.5 + 0.5 * Math.sin(G.zeit * 5); G.bild(s.x, s.y, 0, 46 + 4 * p, 0.12, 0.34 + 0.2 * p, 0.7 + 0.3 * p, 0, 3); }
    for (const d of V.drohnen) { Q.lage(q, d.a, 0, 0); G.technik("begleiter", d.x, d.y, 0, 11, q, 0.8, 0, 0, 1 + d.blitz, f[0], f[1], f[2], 0); }
    if (w.klingen) for (let i = 0; i < w.klingen; i++) { const a = V.klingeW + i / w.klingen * TAU, x = s.x + Math.cos(a) * 82, y = s.y + Math.sin(a) * 82; Q.lage(q, a + Math.PI / 2, 0, 0); G.technik("klinge", x, y, 0, 19, q, 1, 0, 0, 1, 1, 1, 1, 0); for (let k = 1; k < 5; k++) { const b = a - k * 0.13, e = b + 0.13; G.strich(s.x + Math.cos(b) * 82, s.y + Math.sin(b) * 82, 0, s.x + Math.cos(e) * 82, s.y + Math.sin(e) * 82, 0, 3.4 - k * 0.6, 0.8, 0.3 * (1 - k / 5), 0.9 * (1 - k / 5), 1.5 * (1 - k / 5), -1); } }
    for (const r of V.raketen) { Q.lage(q, r.a, G.zeit * 6, 0); G.technik("rakete", r.x, r.y, 0, 9, q, 1, 0, 0, 1, 1, 1, 1, 0); G.licht(r.x, r.y, 20, 120, 1.6, 0.7, 0.2); }
    void dt; void misch;
  }
  function gegner() {
    const s = V.s; for (const g of V.gegner) {
      const klein = g.schlupf > 0 ? 1 - 0.6 * g.schlupf : 1; Q.lage(q, g.a, g.roll, 0); if (g.art === "mine") { Q.achse(q2, 0.4, 0.3, 1, g.a * 1.4); q[0] = q2[0]; q[1] = q2[1]; q[2] = q2[2]; q[3] = q2[3]; }
      if (g.art === "echo") { G.technik("schiff", g.x, g.y, 0, SG * 1.04, q, g.schub, g.blitz * 0.7, 0, 1, 0.02, 0.01, 0.04, 0); G.blase(g.x, g.y, 0, 34, [0, 0, 0, 1], 0.4, g.blitz * 0.4, 0, 0.1, 0.9, 0.3, 2.4); G.licht(g.x, g.y, 40, 200, 1, 0.3, 2.4); }
      else G.technik(g.art, g.x, g.y, 0, g.g * klein, q, g.schub, g.blitz * 0.8, 0, g.starr > 0 ? 0.15 : 1, 1, 1, 1, 0);
      if (g.starr > 0) { G.blase(g.x, g.y, 0, g.r * 1.45, [0, 0, 0, 1], 0.9, 0, 0, 0, 0.5, 1.3, 2.2); G.bild(g.x, g.y, 0, g.r * 2, 0.15, 0.5, 0.85, 0, 0); }
      if (g.art === "einsiedler") { G.licht(g.x, g.y, 24, 90, 1.2, 0.6, 0.15); if (g.haus > 0) { const c = Math.cos(g.a), si = Math.sin(g.a); Q.mal(q2, q, Q.achse([0, 0, 0, 1], 0.4, 0.7, 0.2, 1.1 + g.phase * 0.02)); G.brocken("fels" + Math.floor((g.phase * 97 % 1 + 1) % 1 * 6) % 6, g.x - c * 13, g.y - si * 13, 9, 27, q2, 9, g.blitz, 1 - g.haus / g.hausMax, 0.37, 1, 1, 1, 0); } }
      if (g.art === "schirmer") { G.blase(g.x, g.y, 0, A.Gegner.SCHIRM, [0, 0, 0, 1], 0.2 + 0.05 * Math.sin(G.zeit * 3), 0.9 * (g.leuchten || 0), g.phase, 0.15, 0.25, 1.1, 1.5); G.licht(g.x, g.y, 40, 200, 0.2, 1.2, 1.5); for (const h of V.gegner) if (h !== g && h.art !== "schirmer" && !h.tot && Math.hypot(h.x - g.x, h.y - g.y) < A.Gegner.SCHIRM) G.strich(g.x, g.y, 0, h.x, h.y, 0, 0.9, 1.4, 0.15, 0.9, 1.1, -1); }
      if (g.art === "zaun") { G.licht(g.x, g.y, 24, 90, 1.6, 0.2, 0.6); const p = g.partner; if (g.fuehrt && p && !p.tot) { const an = g.zaunAn, vor = !an && g.zaunT < 0.9, c = Math.cos(g.a), si = Math.sin(g.a), x1 = g.x + c * 26, y1 = g.y + si * 26, x2 = p.x - c * 26, y2 = p.y - si * 26; if (an) { const f = 0.85 + 0.15 * Math.sin(G.zeit * 53); G.strich(x1, y1, 0, x2, y2, 0, 3.6 * f, 2, 5, 0.5, 1.7, -1); G.strich(x1, y1, 0, x2, y2, 0, 1.3, 0.4, 8, 5, 6.5, -1); G.licht((x1 + x2) / 2, (y1 + y2) / 2, 30, 260, 2.6, 0.3, 1); if (Math.random() < 0.25) E.bogen(x1, y1, x2, y2, 3, 0.5, 1.4, 0.1, 0.9); } else if (vor && Math.floor(g.zaunT * 16) % 2) G.strich(x1, y1, 0, x2, y2, 0, 0.9, 1.2, 1.8, 0.2, 0.7, -1); } }
      if (g.art === "untertasse") G.licht(g.x, g.y, 30, 130, 0.2, 1.1, 0.4); if (g.art === "jaeger" || g.art === "drohne") G.licht(g.x, g.y, 20, 80, 1, 0.24, 0.24);
      if (g.art === "mine") { const p = g.scharf ? (Math.floor(g.scharf * 12) % 2 ? 1 : 0.2) : 0.25 + 0.25 * Math.sin(G.zeit * 4 + g.phase); G.bild(g.x, g.y, 14, 34, 1.6 * p, 0.2 * p, 0.05 * p, 0, 0); if (g.scharf) G.bild(g.x, g.y, 0, 122 * (1.05 - g.scharf * 0.3), 1.2, 0.14, 0.04, 0, 3); }
      if (g.peil) { const c = Math.cos(g.a), si = Math.sin(g.a), k = 1 - g.peil / 1.25, fest = g.peil <= 0.32; G.strich(g.x + c * 32, g.y + si * 32, 0, g.x + c * FERN, g.y + si * FERN, 0, fest ? 2 : 0.8, 1.2, fest ? 4 : 1.4 * (0.3 + k), 0.2, fest ? 1.2 : 0.4, -1); G.bild(g.x + c * 34, g.y + si * 34, 6, 10 + 22 * k, 3 * k, 0.4 * k, 1.2 * k, 0, 0); }
      if (g.max > 6 && g.leben < g.max && g.art !== "echo") balken(g.x, g.y + g.r + 14, g.r * 1.5, g.leben / g.max, 4, 0.8, 0.5);
    } void s;
  }
  function balken(x, y, l, k, r, g, b) { G.strich(x - l / 2, y, 0, x + l / 2, y, 0, 1.6, 0, 0.12, 0.12, 0.14, -1); G.strich(x - l / 2, y, 0, x - l / 2 + l * klemme(k, 0, 1), y, 0, 1.6, 0.4, r, g, b, -1); }
  // Fundstücke: Farbe, Zeichen aus Strichen
  const FUND = {
    reparatur: [[0.2, 1, 0.3], [[-6, 0, 6, 0], [0, -6, 0, 6]]], ueber: [[1, 0.55, 0.1], [[2, 8, -4, 0], [-4, 0, 4, 0], [4, 0, -2, -8]]], novaladung: [[0.25, 0.6, 1], [[-6, 0, 6, 0], [-4, -5, 4, 5], [4, -5, -4, 5]]],
    ramme: [[1, 0.3, 0.12], [[-6, -5, 0, 2], [0, 2, 6, -5], [-6, 0, 0, 7], [0, 7, 6, 0]]], zeit: [[0.62, 0.62, 1], [[-5, 7, 5, 7], [-5, -7, 5, -7], [-5, 7, 5, -7], [5, 7, -5, -7]]], doppelt: [[0.15, 1, 0.8], [[-4, 0, -8, 5], [-8, 5, -4, 9], [-4, 9, 0, 5], [0, 5, -4, 0], [4, -8, 0, -3], [0, -3, 4, 1], [4, 1, 8, -3], [8, -3, 4, -8]]]
  };
  function dinge() {
    for (const d of V.dinge) {
      const rest = d.T - d.t, blink = rest < 3 && !V.einsammeln && Math.floor(rest * 6) % 2 === 0; if (blink) continue; const e = Math.min(1, d.t * 5);
      if (d.art === "kristall") { const c = d.wert >= 10 ? [1, 0.55, 0.9] : d.wert >= 3 ? [0.3, 0.75, 1] : [0.12, 1, 0.84]; G.technik("kristall", d.x, d.y, 0, d.r * e, d.q, 1, 0, 0, 1.7, c[0], c[1], c[2], 0); G.bild(d.x, d.y, 2, d.r * 2.1, c[0] * 0.26, c[1] * 0.26, c[2] * 0.26, 0, 0); }
      else { const c = FUND[d.art][0], p = 1 + 0.08 * Math.sin(G.zeit * 5); G.technik("kapsel", d.x, d.y, 0, 17 * e, d.q, 1, 0, 0, 1, c[0], c[1], c[2], 0); G.bild(d.x, d.y, 0, 34 * p, c[0], c[1], c[2], 0, 3); G.licht(d.x, d.y, 30, 130, c[0] * 1.6, c[1] * 1.6, c[2] * 1.6);
        const z = FUND[d.art][1]; for (const l of z) G.strich(d.x + l[0], d.y + l[1], 12, d.x + l[2], d.y + l[3], 12, 1.6, 0.6, 4 * c[0] + 1, 4 * c[1] + 1, 4 * c[2] + 1, 1); }
    }
    for (const n of V.novas) { const a = (1 - n.r / n.max) * (n.klein ? 0.45 : 1); G.bild(n.x, n.y, 0, n.r * 1.16, 1.6 * a, 4 * a, 7 * a, 0, 3); G.bild(n.x, n.y, 0, n.r * 0.9, 0.2 * a, 0.7 * a, 1.4 * a, 0, 0); }
    for (const p of V.spur) { const a = 1 - p.t / p.T; if (p.gross) { G.bild(p.x, p.y, 0, 30, 1.5 * a, 0.5 * a, 0.08 * a, 0, 0); if (Math.random() < 0.12) G.licht(p.x, p.y, 20, 120, 2 * a, 0.7 * a, 0.1 * a); } else G.bild(p.x, p.y, 0, 17, 0.55 * a, 0.2 * a, 1.1 * a, 0, 0); }
    if (V.frachter) { const f = V.frachter; Q.lage(q, f.a, Math.sin(G.zeit * 0.8) * 0.06, 0); G.technik("frachter", f.x, f.y, 0, 46, q, 1, f.blitz * 0.6, 0, 1, 0.9, 0.5, 0.12, 0); G.licht(f.x - Math.cos(f.a) * 80, f.y - Math.sin(f.a) * 80, 20, 180, 0.7, 1.5, 3); if (!f.sprung) balken(f.x, f.y + 58, 84, f.leben / f.max, 0.5, 2.4, 3.2); if (Math.random() < 0.5) E.teil(f.x - Math.cos(f.a) * 78, f.y - Math.sin(f.a) * 78, 0, -f.vx + zuf(-14, 14), -f.vy + zuf(-14, 14), 0, 0.4, 9, 2, 0.4, 1, 2.2, 0, 0, 0, 0, 1, 0); }
  }
  // Zeiger am Bildrand auf alles Wichtige außerhalb
  function zeiger() {
    const k = V.kam, b = V.sicht.b / 2, h = V.sicht.h / 2, rand = 30, z = (x, y, c, g) => { const dx = x - k.x, dy = y - k.y; if (Math.abs(dx) < b - 6 && Math.abs(dy) < h - 6) return; const m = Math.min((b - rand) / Math.abs(dx || 1), (h - rand) / Math.abs(dy || 1)), px = k.x + dx * m, py = k.y + dy * m, a = Math.atan2(dy, dx), p = 0.75 + 0.25 * Math.sin(G.zeit * 6); for (const o of [2.5, -2.5]) G.strich(px, py, 0, px + Math.cos(a + o) * g, py + Math.sin(a + o) * g, 0, 1.7, 0.8, c[0] * p, c[1] * p, c[2] * p, 1); };
    for (const g of V.gegner) if (g.art !== "drohne" || V.gegner.length < 5) z(g.x, g.y, [4, 0.5, 0.4], 13); if (V.boss && !V.boss.weg) z(V.boss.x, V.boss.y, [5, 0.6, 0.3], 22); if (V.frachter && !V.frachter.sprung) z(V.frachter.x, V.frachter.y, [0.6, 2, 4], 18); for (const d of V.dinge) if (d.art !== "kristall") z(d.x, d.y, [0.5, 3, 1], 12);
    if (V.station && V.station.ziel) z(V.station.ziel.x, V.station.ziel.y, [4, 2.4, 0.5], 24);
    if (V.station && V.station.art !== "boss" && V.station.offen <= 0 && V.brocken.length <= 7) for (const r of V.brocken) z(r.x, r.y, [2.2, 1.9, 1.5], 10);
    if (V.sturm && V.sturm.zustand === "warnung") { const a = V.sturm.nachW, t = G.zeit * 2 % 1; for (let i = 0; i < 3; i++) { const m = Math.min((b - 60) / Math.abs(Math.cos(a) || 0.01), (h - 60) / Math.abs(Math.sin(a) || 0.01)) - ((i + t) * 34), x = k.x + Math.cos(a) * m, y = k.y + Math.sin(a) * m, f = 1 - (i + t) / 3; for (const o of [0.7, -0.7]) G.strich(x - Math.cos(a) * 14, y - Math.sin(a) * 14, 0, x - Math.cos(a) * 14 + Math.cos(a + o) * 30, y - Math.sin(a) * 14 + Math.sin(a + o) * 30, 0, 2.6, 1, 5 * f, 2 * f, 0.3 * f, 1); } }
  }

  // ---------- Das ganze Bild ----------
  Z.spielbild = dt => {
    Z.kamera(); hintergrund(dt); brocken(); if (V.boss) V.boss.zeichnen(G); if (V.station && V.station.zeichnen) V.station.zeichnen(G); gegner(); dinge(); schiff(dt); schuesse(); E.zeichnen(); if (!V.s.tot && !V.stumm) zeiger();
    const N = G.nach, s = V.s, st = V.sturm ? V.sturm.kraft : 0, not = !s.tot && s.rumpf === 1 && s.schild < 1 ? 0.16 + 0.1 * Math.sin(G.zeit * 6) : 0; N.rot = Math.max(not, (V.schmerz || 0) * 0.6); N.weiss = Math.max(0, (V.blende || 0) - 0.3) * 0.5; N.saum = 0.004 * (V.schmerz || 0) + E.wackeln * E.wackeln * 0.006; N.belichtung = 1 + 0.12 * st + 0.1 * (V.licht || 0); N.grau = V.reflexT > 0 ? 0.55 * Math.min(1, V.reflexT * 2) : 0; N.schein = 0.85;
  };
  Z.nurHintergrund = hintergrund; Z.himmelJetzt = () => H;
})(window.AST);
