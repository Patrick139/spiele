// zwischen.js — die neueren Zwischenlevel: Abrissbirne, Torlauf, Sprungkette, Hexenkessel. Aufbau einer Station: siehe stationen.js.
"use strict";
(function (A) {
  const { TAU, klemme, zuf, winkelDiff, annaeh, Q } = A, V = A.Welt, E = A.Effekte, SK = A.Sektoren, ton = V.ton, Z = A.Stationen.ZWISCHEN, { liefern } = A.Stationen.hilfe, q = [0, 0, 0, 1], q2 = [0, 0, 0, 1];

  // Zeit um: alles, was noch fliegt, zerspringt; danach ist die Station geschafft
  function aufraeumen(st, dt) {
    if (!st.raeumt) { st.raeumt = 0.01; for (const b of V.brocken) V.nach(zuf(0.1, 0.9), () => { if (!b.tot) V.schade(b, 1e6, null, 0, "ende"); }); for (const g of V.gegner) V.nach(zuf(0.1, 0.9), () => { if (!g.tot) { g.haus = 0; A.Gegner.schade(g, 1e6, null, 0, "ende"); } }); V.feind.length = 0; V.harmlos = true; }
    st.raeumt += dt; if (st.raeumt > 1) { for (const b of V.brocken.slice()) if (!b.tot) V.schade(b, 1e6, null, 0, "ende"); for (const g of V.gegner) if (!g.tot) { g.haus = 0; A.Gegner.schade(g, 1e6, null, 0, "ende"); } } if (st.raeumt > 1.5) st.fertig = true;
  }
  const piepen = (st, dt) => { if (st.uhr <= 5 && st.uhr > 0.2 && Math.ceil(st.uhr) !== Math.ceil(st.uhr + dt)) ton("piep"); };

  // ---------- Abrissbirne: Eisenkugel am Seil statt Kanone ----------
  Z.birne = () => {
    const D = SK.ZWISCHEN.birne, st = { art: "birne", t: 0, nachT: 0, offen: 1e9, uhr: D.zeit, treffer: 0 }, s = V.s, N = 9, GLIED = 19, R = 31, seil = []; V.schweigen = true; V.kristallMal = 2; V.kindSorte = null;
    for (let i = 0; i < N; i++) seil.push({ x: s.x - Math.cos(s.a) * GLIED * i, y: s.y - Math.sin(s.a) * GLIED * i, vx: 0, vy: 0, w: i === N - 1 ? 0.06 : 1 }); const kugel = st.kugel = seil[N - 1]; kugel.wx = 0; kugel.wy = 0; kugel.q = [0, 0, 0, 1];
    st.fortschritt = () => klemme(st.t / D.zeit, 0, 1);
    st.schritt = dt => {
      st.t += dt; st.uhr = Math.max(0, D.zeit - st.t); piepen(st, dt); const c = Math.cos(s.a), si = Math.sin(s.a);
      // Seil: Punkte fliegen frei, danach werden die Abstände wiederhergestellt; die Kugel ist schwer und zieht am Schiff
      for (const p of seil) { p.ax = p.x; p.ay = p.y; p.x += p.vx * dt; p.y += p.vy * dt; } const a = seil[0]; a.x = s.x - c * 16; a.y = s.y - si * 16;
      for (let k = 0; k < 10; k++) for (let i = 1; i < N; i++) { const p = seil[i - 1], r = seil[i], dx = r.x - p.x, dy = r.y - p.y, d = Math.hypot(dx, dy) || 1; if (d <= GLIED) continue; const wp = i === 1 ? 0 : p.w, z = (d - GLIED) / d / (wp + r.w); p.x += dx * z * wp; p.y += dy * z * wp; r.x -= dx * z * r.w; r.y -= dy * z * r.w; }
      for (const p of seil) { const b = Math.exp(-(p === kugel ? 0.12 : 0.9) * dt); p.vx = (p.x - p.ax) / Math.max(dt, 0.001) * b; p.vy = (p.y - p.ay) / Math.max(dt, 0.001) * b; }
      const dx = kugel.x - s.x, dy = kugel.y - s.y, d = Math.hypot(dx, dy) || 1; if (d > GLIED * (N - 1) * 0.97 && s.sprungT <= 0) { const aus = ((kugel.vx - s.vx) * dx + (kugel.vy - s.vy) * dy) / d; s.vx += dx / d * (90 + Math.max(0, aus) * 1.2) * dt; s.vy += dy / d * (90 + Math.max(0, aus) * 1.2) * dt; }
      let v = Math.hypot(kugel.vx, kugel.vy); const mx = 1050; if (v > mx) { kugel.vx *= mx / v; kugel.vy *= mx / v; v = mx; } Q.weiter(kugel.q, -kugel.vy / R * 0.6, kugel.vx / R * 0.6, 0.4, dt);
      if (v > 330 && Math.random() < dt * 60) E.teil(kugel.x, kugel.y, 0, 0, 0, 0, 0.3, 26, 8, 1.1, 0.5, 0.12, 0, 0, 0, 0, 0, 0);
      const wucht = (o, r) => { const ex = o.x - kugel.x, ey = o.y - kugel.y, e = Math.hypot(ex, ey) || 1; if (e > r + R) return false; const nx = ex / e, ny = ey / e, tempo = (kugel.vx - o.vx) * nx + (kugel.vy - o.vy) * ny; kugel.x = o.x - nx * (r + R); kugel.y = o.y - ny * (r + R); if (tempo > 0) { const m = o.typ === "b" ? klemme(r / 90, 0.1, 0.75) : 0.12; kugel.vx -= nx * tempo * m; kugel.vy -= ny * tempo * m; } const k = Math.max(tempo, v * 0.55); if (k < 85 || o.klT > 0) return false; o.klT = 0.18; st.treffer++; E.treffer(kugel.x + nx * R, kugel.y + ny * R, Math.atan2(ny, nx) + Math.PI, o.typ === "b" ? o.art : -1, true); E.stoss(klemme(k / 3200, 0.04, 0.2)); ton("birne", { k: k / 700 }); V.schade(o, (k - 40) * 0.058 * (V.sektorLeben || 1), Math.atan2(ny, nx), 2.4, "birne"); return true; };
      for (const b of V.brocken) if (!b.tot && b.ein > 0.5) wucht(b, b.r * 0.94); for (const g of V.gegner) if (!g.tot) wucht(g, g.r);
      if (st.t < D.zeit) { liefern(st, dt, 40, [[0, 6], [9, 2], [4, 1], [3, 2], [5, 1]], 0.12); if ((st.drohnenT = (st.drohnenT === undefined ? 9 : st.drohnenT) - dt) <= 0) { st.drohnenT = 9; A.Gegner.schicken("drohne", 5); } } else aufraeumen(st, dt);
    };
    st.zeichnen = G => {
      for (let i = 1; i < N; i++) { const p = seil[i - 1], r = seil[i], w = Math.atan2(r.y - p.y, r.x - p.x); Q.lage(q, w, i % 2 ? Math.PI / 2 : 0, 0); G.technik("glied", (p.x + r.x) / 2, (p.y + r.y) / 2, -3, 9.5, q, 0, 0, 0, 1, 1, 1, 1, 0); }
      const v = Math.hypot(kugel.vx, kugel.vy), heiss = klemme((v - 330) / 500, 0, 1); G.technik("birne", kugel.x, kugel.y, 0, R, kugel.q, 1, heiss * 0.35, 0, 1, 1, 1, 1, 0); if (heiss > 0) { G.bild(kugel.x, kugel.y, 0, R * 1.9, 1.3 * heiss, 0.5 * heiss, 0.1 * heiss, 0, 0); G.licht(kugel.x, kugel.y, 40, 200, 2 * heiss, 0.9 * heiss, 0.2 * heiss); }
    };
    st.rat = () => { const w = V.zeit * 2.4; return [Math.cos(w) * 1.6, Math.sin(w) * 1.6]; };      // für den Probeflug: im Kreis fliegen
    return st;
  };

  // ---------- Torlauf: eine Strecke durch das Trümmerfeld ----------
  Z.torlauf = sk => {
    const D = SK.ZWISCHEN.torlauf, st = { art: "torlauf", t: 0, nachT: 0, offen: 1e9, uhr: 11, n: 0, ab: 0, tore: [] }, s = V.s, HALB = 78; let x = s.x, y = s.y, a = s.a;
    for (let i = 0; i < D.tore; i++) { const l = i ? zuf(400, 520) : 330; if (i) a += zuf(0.25, 0.95) * (Math.random() < 0.5 ? 1 : -1) * Math.min(1, 0.6 + i * 0.05); x += Math.cos(a) * l; y += Math.sin(a) * l; st.tore.push({ x, y, a, zustand: 0, t: 0 }); }
    st.fortschritt = () => klemme(st.n / D.tore, 0, 1); let ax = s.x, ay = s.y;
    st.schritt = dt => {
      st.t += dt; const laeuft = st.n < D.tore && st.uhr > 0; if (laeuft) { st.uhr = Math.max(0, st.uhr - dt); piepen(st, dt); }
      if (laeuft) for (let k = st.n; k < Math.min(st.n + 2, D.tore); k++) {      // das nächste oder, wer eines auslässt, das übernächste
        const g = st.tore[k], c = Math.cos(g.a), si = Math.sin(g.a), l0 = (ax - g.x) * c + (ay - g.y) * si, l1 = (s.x - g.x) * c + (s.y - g.y) * si, quer = -(s.x - g.x) * si + (s.y - g.y) * c; if (l0 * l1 > 0 || l0 === l1 || Math.abs(quer) > HALB + 6) continue;
        if (k > st.n) st.tore[st.n].zustand = 2; g.zustand = 1; g.t = 0; st.n = k + 1; st.ab++; st.uhr = Math.min(20, st.uhr + 2.3); s.schwung = 1.15; s.unver = Math.max(s.unver, 0.5); V.punkteDazu(60, g.x, g.y, 1); V.kristallregen(s.x + c * 60, s.y + si * 60, 6 + st.ab * 0.5, s.vx * 0.8, s.vy * 0.8); ton("torlauf", { n: st.ab }); E.ring(g.x, g.y, 30, 170, 0.45, 0.6, 3, 1.4); E.stoss(0.06); for (let i = 0; i < 14; i++) { const u = zuf(-HALB, HALB); E.teil(g.x - si * u, g.y + c * u, 0, c * zuf(60, 260), si * zuf(60, 260), 0, 0.5, 4, 1, 0.6, 3, 1.4, 0, 1, 0, 0, 1, 0.03); } break;
      }
      ax = s.x; ay = s.y; for (const g of st.tore) g.t += dt; const naechstes = st.tore[st.n]; st.ziel = laeuft ? naechstes : null;
      if (laeuft) { liefern(st, dt, 21, [[0, 5]].concat(sk.arten.filter(z => z[0] !== 7).map(z => [z[0], z[1] / 25])), 0); if (st.n >= 5 && !st.jagd) { st.jagd = true; A.Gegner.schicken("drohne", 4); } }
      else { if (!st.schluss) { st.schluss = true; const alle = st.ab >= D.tore; E.text(st.n >= D.tore ? (alle ? "Alle Tore!" : "Im Ziel") : "Zeit um", s.x, s.y + 80, 26, 1.4, 3.2, 1.6, 1.6); if (st.n >= D.tore) { const n = Math.round(12 + st.uhr * 2.4 + (alle ? 25 : 0)); V.kristallregen(s.x + 30, s.y + 20, n); V.punkteDazu(300 + 40 * st.uhr); ton("geschafft"); if (alle) V.fundstueck(s.x + 50, s.y, "ueber"); } st.uhr = 0; } aufraeumen(st, dt); }
    };
    st.zeichnen = G => {
      for (let k = st.n + 2; k >= 0; k--) {
        const g = st.tore[k]; if (!g || g.zustand === 2 || (g.zustand === 1 && g.t > 0.7)) continue; const c = Math.cos(g.a), si = Math.sin(g.a), jetzt = k === st.n && g.zustand === 0, weg = g.zustand === 1 ? 1 - g.t / 0.7 : 1, f = g.zustand === 1 ? [0.35, 1, 0.45] : jetzt ? [1, 0.62, 0.14] : [0.22, 0.5, 1], h = (jetzt ? 1 + 0.25 * Math.sin(st.t * 9) : g.zustand ? 1.6 * weg : 0.42);
        for (const u of [-1, 1]) { const px = g.x - si * HALB * u, py = g.y + c * HALB * u; Q.achse(q, 0, 0, 1, g.a + st.t * u); G.technik("pylon", px, py, 0, 24, q, 1, 0, 0, 0.6 + 0.6 * h, f[0], f[1], f[2], 0); G.licht(px, py, 50, 170, f[0] * 1.8 * h, f[1] * 1.8 * h, f[2] * 1.8 * h); }
        for (let i = 0; i < 3; i++) { const u = Math.sin(st.t * (5 + i) + i * 2) * 5; G.strich(g.x - si * (HALB - 18) + c * u, g.y + c * (HALB - 18) + si * u, 0, g.x + si * (HALB - 18) - c * u, g.y - c * (HALB - 18) - si * u, 0, 1.4, 1.8, f[0] * 1.5 * h, f[1] * 1.5 * h, f[2] * 1.5 * h, -1); }
        if (jetzt) for (let i = 0; i < 3; i++) { const l = -92 + ((st.t * 1.6 + i / 3) % 1) * 110, b = Math.sin(((st.t * 1.6 + i / 3) % 1) * Math.PI); for (const u of [2.5, -2.5]) G.strich(g.x + c * l, g.y + si * l, 0, g.x + c * l + Math.cos(g.a + u) * 24, g.y + si * l + Math.sin(g.a + u) * 24, 0, 2, 1, 4 * b, 2.4 * b, 0.6 * b, 1); }
        const n = st.tore[k + 1]; if (n && g.zustand === 0 && k < st.n + 2) for (let i = 1; i < 8; i++) { const f2 = i / 8; G.bild(g.x + (n.x - g.x) * f2, g.y + (n.y - g.y) * f2, -6, 5, 0.12, 0.3, 0.6, 0, 0); }
      }
    };
    st.rat = () => { const g = st.tore[st.n]; if (!g) return null; const vor = Math.cos(g.a) * (s.x - g.x) + Math.sin(g.a) * (s.y - g.y), zx = g.x + Math.cos(g.a) * (vor < -60 ? -40 : 80), zy = g.y + Math.sin(g.a) * (vor < -60 ? -40 : 80), d = Math.hypot(zx - s.x, zy - s.y) || 1; return [(zx - s.x) / d * 3, (zy - s.y) / d * 3]; };
    return st;
  };

  // ---------- Sprungkette: nur der Sprung ist scharf, jeder Treffer lädt ihn neu ----------
  Z.sprungkette = () => {
    const D = SK.ZWISCHEN.sprungkette, st = { art: "sprungkette", t: 0, nachT: 0, offen: 1e9, uhr: D.zeit, kette: 0, beste: 0, ketteT: 0 }, s = V.s; V.schweigen = true; s.sprungN = s.w.sprungMax; st.fortschritt = () => klemme(st.t / D.zeit, 0, 1);
    st.sprungTreffer = o => {
      if (!s.sprungHits || s.sprungHits.has(o) || o.tot) return; s.sprungHits.add(o); st.kette++; st.beste = Math.max(st.beste, st.kette); st.ketteT = 2.2; const a = Math.atan2(o.y - s.y, o.x - s.x); E.treffer(o.x - Math.cos(a) * o.r, o.y - Math.sin(a) * o.r, a, o.typ === "b" ? o.art : -1, true); o.haus = 0; V.schade(o, 1e6, a, 3, "sprung");
      s.sprungN = Math.max(1, s.sprungN); s.sprungLad = 0; s.unver = Math.max(s.unver, 0.75); V.lupe = 0.5; V.lupeT = 0.09; E.stoss(0.12); ton("kette", { n: st.kette }); if (st.kette > 1) { E.text("Kette " + st.kette, s.x, s.y + 66, 15 + Math.min(12, st.kette), 1, 2.4, 3.6, 0.8); V.punkteDazu(20 * st.kette); }
    };
    // Hilfe beim Zielen: Liegt ungefähr in Sprungrichtung etwas, springt das Schiff genau dorthin
    st.sprungHilfe = d => { const a = Math.atan2(d[1], d[0]); let z = null, bw = 1e9; V.jedesZiel(o => { const dx = o.x - s.x, dy = o.y - s.y, e = Math.hypot(dx, dy) - o.r, w = Math.abs(winkelDiff(a, Math.atan2(dy, dx))); if (e < 330 && w < 0.7 && e + w * 260 < bw) { bw = e + w * 260; z = o; } }); if (!z) return d; const t = 0.12, b = Math.atan2(z.y + z.vy * t - s.y, z.x + z.vx * t - s.x); return [Math.cos(b), Math.sin(b)]; };
    st.schritt = dt => {
      st.t += dt; st.uhr = Math.max(0, D.zeit - st.t); piepen(st, dt); if (st.ketteT > 0 && (st.ketteT -= dt) <= 0) st.kette = 0; if (s.sprungN < s.w.sprungMax) s.sprungLad += dt * 0.5;
      if (st.t < D.zeit) { const b = liefern(st, dt, 52, [[0, 6], [9, 2], [3, 2], [5, 1], [1, 0.0001]], 0.06); if (b) { b.vx *= 0.55; b.vy *= 0.55; } if ((st.drohnenT = (st.drohnenT === undefined ? 11 : st.drohnenT) - dt) <= 0) { st.drohnenT = 10; A.Gegner.schicken("drohne", 5); } }
      else { if (!st.lohn) { st.lohn = true; s.nova = 1; V.kristallregen(s.x + 30, s.y, 26 + st.beste * 4); E.text("Beste Kette " + st.beste, s.x, s.y + 84, 20, 1, 2.6, 3.4, 1.6); } aufraeumen(st, dt); }
    };
    st.zeichnen = G => {                                     // wohin der nächste Sprung ginge
      if (s.tot || s.sprungN < 1 || s.sprungT > 0 || st.t > D.zeit) return; const d = st.sprungHilfe(Math.hypot(s.vx, s.vy) > 60 ? s.ri : [Math.cos(s.a), Math.sin(s.a)]), p = 0.7 + 0.3 * Math.sin(st.t * 10); for (let i = 0; i < 3; i++) { const l = 52 + i * 22; for (const u of [2.4, -2.4]) { const w = Math.atan2(d[1], d[0]) + u; G.strich(s.x + d[0] * l, s.y + d[1] * l, 0, s.x + d[0] * l + Math.cos(w) * 13, s.y + d[1] * l + Math.sin(w) * 13, 0, 1.8, 1.1, 0.8 * p, 2.4 * p, 4.2 * p, 1); } }
    };
    st.springen = () => s.sprungN >= 1 && s.sprungT <= 0; return st;
  };

  // ---------- Hexenkessel: Drohnen von allen Seiten, Dauerfeuer ----------
  Z.kessel = () => {
    const D = SK.ZWISCHEN.kessel, st = { art: "kessel", t: 0, nachT: 0, offen: 1e9, uhr: D.zeit, spawnT: 1 }, s = V.s; s.ueber = D.zeit + 1; s.nova = Math.max(s.nova, 0.6); V.kristallMal = 0.45; st.fortschritt = () => klemme(st.t / D.zeit, 0, 1);
    st.schritt = dt => {
      st.t += dt; st.uhr = Math.max(0, D.zeit - st.t); piepen(st, dt); if (st.t >= D.zeit) { aufraeumen(st, dt); return; }
      s.nova = Math.min(1, s.nova + dt * 0.03); st.spawnT -= dt; const da = V.gegner.filter(g => !g.tot).length, f = st.t / D.zeit; if (st.spawnT <= 0 && da < 15 + 9 * f) { st.spawnT = 0.95 - 0.4 * f; const p = V.aussen(40); for (let i = 0; i < 3; i++) { const g = A.Gegner.neu("drohne", p[0] + zuf(-60, 60), p[1] + zuf(-60, 60), { viele: true }); if (g) g.leben = g.max = g.max * 0.55; } }
      for (const [t, art, n] of [[10, "jaeger", 2], [20, "untertasse", 2], [28, "jaeger", 3]]) if (st.t >= t && st.t - dt < t) A.Gegner.schicken(art, n); liefern(st, dt, 9, [[5, 2], [3, 1]], 0);
    }; return st;
  };
  void annaeh; void TAU; void q2;
})(window.AST);
