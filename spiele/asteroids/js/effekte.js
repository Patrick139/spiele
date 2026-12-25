// effekte.js — alles, was nur schön ist: Funken, Rauch, Trümmer, Blitze, kurze Lichter, schwebende Zahlen, Kamerawackeln.
// Beeinflusst das Spiel nicht. Teilchen liegen in einem festen Feld (keine neuen Objekte je Bild).
"use strict";
(function (A) {
  const { TAU, zuf, klemme, Q, annaeh } = A, G = A.Grafik;
  const MAX = 5200, F = 19;                                  // Teilchen und Zahlen je Teilchen
  const P = new Float32Array(MAX * F); let n = 0, menge = 1;
  const truemmer = [], lichter = [], boegen = [], texte = [], ringe = [];
  const E = A.Effekte = { wackeln: 0, staerke: 1, steht: false, menge: v => { menge = v; } };      // steht: Pause, gezeichnet wird weiter, aber nichts Neues entsteht

  // x, y, z | vx, vy, vz | t, T | Größe Anfang, Ende | r, g, b, Deckung | Sorte, Drehung, Drehtempo, Bremse, Streckung (> 0: entlang der Flugrichtung)
  function teil(x, y, z, vx, vy, vz, T, g0, g1, r, g, b, deck, sorte, dreh, drehv, brems, streck) {
    if (n >= MAX || E.steht) return; const o = n++ * F;
    P[o] = x; P[o + 1] = y; P[o + 2] = z; P[o + 3] = vx; P[o + 4] = vy; P[o + 5] = vz; P[o + 6] = 0; P[o + 7] = T; P[o + 8] = g0; P[o + 9] = g1; P[o + 10] = r; P[o + 11] = g; P[o + 12] = b; P[o + 13] = deck; P[o + 14] = sorte; P[o + 15] = dreh; P[o + 16] = drehv; P[o + 17] = brems; P[o + 18] = streck;
  }
  E.teil = teil;
  const viele = k => { const x = k * menge; return Math.floor(x) + (Math.random() < x % 1 ? 1 : 0); };

  // ---------- Bausteine ----------
  E.funken = (x, y, k, tempo, T, r, g, b, richtung, streuung, vx, vy) => {
    for (let i = viele(k); i > 0; i--) { const a = richtung === undefined ? zuf(0, TAU) : richtung + zuf(-streuung, streuung), v = tempo * (0.25 + 0.75 * Math.random()), h = 0.5 + 0.7 * Math.random();
      teil(x, y, zuf(-4, 14), Math.cos(a) * v + (vx || 0), Math.sin(a) * v + (vy || 0), zuf(-40, 90), T * zuf(0.4, 1), zuf(1.6, 3), 0.4, r * h, g * h, b * h, 0, 1, 0, 0, 2.6, 0.03); }
  };
  E.glut = (x, y, k, weit, tempo, T, g, r, gr, b) => {
    for (let i = viele(k); i > 0; i--) { const a = zuf(0, TAU), d = weit * Math.sqrt(Math.random()), v = tempo * Math.random(); teil(x + Math.cos(a) * d, y + Math.sin(a) * d, zuf(0, 20), Math.cos(a) * v, Math.sin(a) * v, zuf(0, 40), T * zuf(0.5, 1), g * zuf(0.6, 1.2), g * 0.2, r, gr, b, 0, 0, 0, 0, 3, 0); }
  };
  E.rauch = (x, y, k, weit, tempo, T, g, r, gr, b, deck) => {
    for (let i = viele(k); i > 0; i--) { const a = zuf(0, TAU), d = weit * Math.sqrt(Math.random()), v = tempo * zuf(0.3, 1); teil(x + Math.cos(a) * d, y + Math.sin(a) * d, zuf(-10, 10), Math.cos(a) * v, Math.sin(a) * v, zuf(0, 20), T * zuf(0.6, 1.1), g * zuf(0.5, 0.9), g * zuf(1.3, 2), r, gr, b, deck, 2, zuf(0, TAU), zuf(-0.5, 0.5), 1.6, 0); }
  };
  E.feuer = (x, y, k, weit, tempo, T, g, r, gr, b) => {       // Feuerballen, die aufquellen und verrußen
    for (let i = Math.max(1, viele(k)); i > 0; i--) { const a = zuf(0, TAU), d = weit * Math.sqrt(Math.random()), v = tempo * zuf(0.3, 1), h = zuf(0.75, 1.15); teil(x + Math.cos(a) * d, y + Math.sin(a) * d, zuf(-6, 16), Math.cos(a) * v, Math.sin(a) * v, zuf(0, 30), T * zuf(0.65, 1.1), g * zuf(0.45, 0.7), g * zuf(1.1, 1.6), r * h, gr * h, b * h, 0, 7, zuf(0, TAU), zuf(-0.9, 0.9), 2.4, 0); }
  };
  E.licht = (x, y, z, weite, T, r, g, b) => { if (lichter.length < 60 && !E.steht) lichter.push({ x, y, z, w: weite, t: 0, T, r, g, b }); };
  E.blitzlicht = (x, y, g, T, r, gr, b) => teil(x, y, 10, 0, 0, 0, T, g, g * 0.3, r, gr, b, 0, 0, 0, 0, 0, 0);
  E.stern = (x, y, g, T, r, gr, b) => teil(x, y, 12, 0, 0, 0, T, g, 0, r, gr, b, 0, 4, zuf(-0.4, 0.4), 0, 0, 0);
  E.ring = (x, y, g0, g1, T, r, gr, b) => { if (!E.steht) ringe.push({ x, y, a: g0, e: g1, t: 0, T, r, g: gr, b }); };
  E.stoss = k => { E.wackeln = Math.min(1, E.wackeln + k * E.staerke); };
  E.text = (text, x, y, g, r, gr, b, T) => { if (texte.length > 40) texte.shift(); texte.push({ text, x, y, g, r, gr, b, t: 0, T: T || 0.9 }); };
  E.trumm = (x, y, z, vx, vy, vz, r, art, T, ton) => {
    if (truemmer.length >= 260 * menge || E.steht) return; const q = [0, 0, 0, 1]; Q.zufall(q);
    truemmer.push({ x, y, z, vx, vy, vz, r, art, t: 0, T, q, wx: zuf(-6, 6), wy: zuf(-6, 6), wz: zuf(-6, 6), f: A.ganz(0, 2), s: Math.random(), ton: ton || null });
  };
  // Blitzbogen zwischen zwei Punkten
  E.bogen = (x1, y1, x2, y2, r, g, b, T, dick) => {
    if (E.steht || boegen.length >= 60) return;
    const l = Math.hypot(x2 - x1, y2 - y1), k = klemme(Math.round(l / 26), 3, 16), p = []; const nx = -(y2 - y1) / (l || 1), ny = (x2 - x1) / (l || 1);
    for (let i = 0; i <= k; i++) { const t = i / k, a = i && i < k ? zuf(-1, 1) * Math.min(24, l * 0.12) : 0; p.push(x1 + (x2 - x1) * t + nx * a, y1 + (y2 - y1) * t + ny * a); }
    boegen.push({ p, r, g, b, t: 0, T: T || 0.22, d: dick || 1.6 });
  };

  // ---------- Fertige Mischungen ----------
  // Farben je Gesteinssorte: [Funken, Staub, Staubdeckung, Leuchtfarbe]
  const GESTEIN = [
    [[2.6, 1.7, 0.9], [0.2, 0.18, 0.16], 0.5, [2.2, 1.3, 0.6]], [[1.4, 2.8, 4], [0.22, 0.34, 0.42], 0.25, [0.8, 2, 3]], [[5, 1.8, 0.4], [0.1, 0.05, 0.035], 0.55, [5, 1.6, 0.3]], [[5, 3.2, 0.8], [0.3, 0.2, 0.07], 0.3, [4, 2.6, 0.7]],
    [[4, 2.6, 1.4], [0.14, 0.14, 0.16], 0.45, [2.4, 2, 1.6]], [[0.7, 3.6, 3.2], [0.12, 0.2, 0.2], 0.3, [0.5, 3, 2.6]], [[2, 0.7, 4.6], [0.06, 0.03, 0.1], 0.6, [1.8, 0.6, 4.4]], [[4, 0.6, 1.4], [0.16, 0.08, 0.11], 0.5, [3.4, 0.5, 1.2]],
    [[1.2, 2.5, 5], [0.08, 0.09, 0.13], 0.45, [0.9, 1.9, 4.6]], [[2.6, 1.2, 4.4], [0.2, 0.17, 0.17], 0.45, [2.2, 0.9, 3.8]]
  ];
  E.GESTEIN = GESTEIN;
  E.brockenWeg = (x, y, r, art, vx, vy) => {                 // ein Brocken zerspringt
    const [f, s, d, l] = GESTEIN[art] || GESTEIN[0], k = r / 56;
    E.blitzlicht(x, y, r * 1.5, 0.14, l[0] * 1.6, l[1] * 1.6, l[2] * 1.6); E.licht(x, y, 40, r * 5, 0.28, l[0], l[1], l[2]);
    E.funken(x, y, 8 + 16 * k, 190 + 130 * k, 0.55, f[0], f[1], f[2], undefined, 0, vx * 0.4, vy * 0.4); E.rauch(x, y, 4 + 8 * k, r * 0.6, 40 + 30 * k, 1 + 0.5 * k, r * 0.75, s[0], s[1], s[2], d);
    for (let i = viele(4 + 9 * k); i > 0; i--) { const a = zuf(0, TAU), v = zuf(30, 190); E.trumm(x + Math.cos(a) * r * 0.4, y + Math.sin(a) * r * 0.4, zuf(-r, r) * 0.4, vx + Math.cos(a) * v, vy + Math.sin(a) * v, zuf(-120, 160), zuf(2.4, 7 + 5 * k), art, zuf(0.7, 1.6)); }
    if (art === 2) E.feuer(x, y, 1 + 2.5 * k, r * 0.35, r * 1.2, 0.55, r * 0.7, 3.8, 1.3, 0.25);      // Glutgestein platzt mit einer Stichflamme
    if (r > 40) { E.ring(x, y, r * 0.5, r * 2.3, 0.4, l[0] * 0.35, l[1] * 0.35, l[2] * 0.35); E.stoss(0.05 + 0.08 * k); }
  };
  E.explosion = (x, y, r, heiss) => {                        // Feuerball; heiss = Farbe (Standard Feuer)
    const h = heiss || [5, 1.9, 0.45];
    E.blitzlicht(x, y, r * 1.7, 0.2, h[0] + 3, h[1] + 3, h[2] + 2.4); E.stern(x, y, r * 2.4, 0.22, h[0], h[1], h[2]); E.licht(x, y, 60, r * 6, 0.5, h[0] * 1.4, h[1] * 1.4, h[2] * 1.4);
    E.feuer(x, y, 4 + r * 0.05, r * 0.45, r * 1.5, 0.75, r * 0.95, h[0] * 0.75, h[1] * 0.75, h[2] * 0.75); E.glut(x, y, 5 + r * 0.05, r * 0.5, r * 2.2, 0.5, r * 0.5, h[0] * 0.6, h[1] * 0.6, h[2] * 0.6); E.funken(x, y, 14 + r * 0.24, r * 5.5, 0.8, h[0], h[1], h[2]); E.rauch(x, y, 5 + r * 0.06, r * 0.6, r * 0.9, 1.5, r * 0.6, 0.05, 0.045, 0.05, 0.6);
    E.ring(x, y, r * 0.3, r * 1.9, 0.38, h[0] * 0.5, h[1] * 0.5, h[2] * 0.5); G.druckwelle(x, y, klemme(r / 110, 0.25, 1), 700 + r * 3, 160 + r * 2.6); E.stoss(klemme(r / 320, 0.06, 0.5));
  };
  E.treffer = (x, y, a, art, stark) => {                     // Schuss schlägt ein
    const f = art < 0 ? [2, 3, 4] : (GESTEIN[art] || GESTEIN[0])[0]; E.funken(x, y, stark ? 9 : 5, 210, 0.3, f[0], f[1], f[2], a + Math.PI, 0.9); teil(x, y, 12, 0, 0, 0, 0.09, stark ? 22 : 15, 4, 1.6, 2.4, 3.4, 0, 0, 0, 0, 0, 0);
  };
  E.abprall = (x, y, a) => { E.funken(x, y, 7, 300, 0.32, 4, 2.8, 1.4, a, 0.7); E.stern(x, y, 16, 0.1, 3, 2.6, 2); };

  // ---------- Rechnen und Zeichnen ----------
  E.weiter = dt => {
    for (let i = 0; i < n; i++) {
      const o = i * F; P[o + 6] += dt;
      if (P[o + 6] >= P[o + 7]) { n--; if (i < n) { P.copyWithin(o, n * F, n * F + F); i--; } continue; }
      const b = Math.exp(-P[o + 17] * dt); P[o] += P[o + 3] * dt; P[o + 1] += P[o + 4] * dt; P[o + 2] += P[o + 5] * dt; P[o + 3] *= b; P[o + 4] *= b; P[o + 5] *= b; P[o + 15] += P[o + 16] * dt;
    }
    const alt = (L, f) => { for (let i = L.length - 1; i >= 0; i--) { const e = L[i]; e.t += dt; if (e.t >= e.T) { L[i] = L[L.length - 1]; L.pop(); } else if (f) f(e); } };
    alt(truemmer, e => { e.x += e.vx * dt; e.y += e.vy * dt; e.z += e.vz * dt; const b = Math.exp(-0.7 * dt); e.vx *= b; e.vy *= b; Q.weiter(e.q, e.wx, e.wy, e.wz, dt); });
    alt(lichter); alt(boegen); alt(texte); alt(ringe); E.wackeln *= Math.exp(-3.4 * dt); if (E.wackeln < 0.002) E.wackeln = 0;
  };
  E.zeichnen = () => {
    const B = G.bild;
    for (let i = 0; i < n; i++) {
      const o = i * F, t = P[o + 6] / P[o + 7], g = P[o + 8] + (P[o + 9] - P[o + 8]) * t, s = P[o + 14];
      let a = 1 - t, dreh = P[o + 15], str = 1, gr = g; if (s === 7) { a = Math.min(1, (1 - t) * 4); B(P[o], P[o + 1], P[o + 2], g, P[o + 10] * a, P[o + 11] * a, P[o + 12] * a, t, 7, dreh, 1, i % 17 * 0.13 + P[o + 7]); continue; } if (s === 2) a = Math.min(1, t * 8) * (1 - t); else a = a * (2 - a);
      if (P[o + 18] > 0) { const v = Math.hypot(P[o + 3], P[o + 4]); dreh = Math.atan2(P[o + 4], P[o + 3]); str = 1.4 + v * P[o + 18]; }
      B(P[o], P[o + 1], P[o + 2], gr, P[o + 10] * a, P[o + 11] * a, P[o + 12] * a, P[o + 13] * a, s, dreh, str, i % 17 * 0.13);
    }
    for (const e of truemmer) { const k = Math.min(1, (e.T - e.t) * 3); G.brocken("splitter" + e.f, e.x, e.y, e.z, e.r * k, e.q, e.art, 0, e.art === 2 || e.art === 0 ? 0.8 * Math.max(0, 1 - e.t * 2) : 0, e.s, 1, 1, 1, 0); }
    for (const l of lichter) { const a = 1 - l.t / l.T, k = a * a; G.licht(l.x, l.y, l.z, l.w, l.r * k, l.g * k, l.b * k); }
    for (const e of ringe) { const t = e.t / e.T, a = (1 - t) * (1 - t), w = 1 - (1 - t) * (1 - t); B(e.x, e.y, 0, e.a + (e.e - e.a) * w, e.r * a, e.g * a, e.b * a, 0, 3, 0, 1, 0); }
    for (const b of boegen) { const a = 1 - b.t / b.T; for (let i = 2; i < b.p.length; i += 2) G.strich(b.p[i - 2], b.p[i - 1], 6, b.p[i], b.p[i + 1], 6, b.d * (0.5 + 0.5 * a), 2.2, b.r * a, b.g * a, b.b * a); }
    for (const e of texte) { const t = e.t / e.T, a = t < 0.12 ? t / 0.12 : t > 0.6 ? (1 - t) / 0.4 : 1, k = 1 + 0.5 * Math.max(0, 1 - t * 8); A.Schrift.welt(G, e.text, e.x, e.y + 34 * (1 - Math.pow(1 - t, 2)), e.g * k, e.r * a, e.gr * a, e.b * a); }
  };
  E.leer = () => { n = 0; truemmer.length = lichter.length = boegen.length = texte.length = ringe.length = 0; E.wackeln = 0; G.wellenWeg(); };
  E.verschieben = (dx, dy) => { for (let i = 0; i < n; i++) { P[i * F] += dx; P[i * F + 1] += dy; } for (const L of [truemmer, lichter, texte, ringe]) for (const e of L) { e.x += dx; e.y += dy; } };
  E.anzahl = () => n;
  // Versatz der Kamera durch das Wackeln (dx, dy, Rollwinkel)
  E.kameraversatz = t => { const k = E.wackeln * E.wackeln, s = (a, b) => Math.sin(t * a) * 0.6 + Math.sin(t * b + 1.7) * 0.4; return [s(71, 113) * 30 * k, s(83, 97) * 30 * k, s(59, 101) * 0.035 * k]; };
  void annaeh;
})(window.AST);
