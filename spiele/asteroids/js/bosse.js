// bosse.js — fünf der sieben Bosse (Sammler und Wärter: bosse2.js). Jeder besteht aus Teilen (Kreise mit Leben), die man einzeln zerschießt:
//   offen = kann beschädigt werden, panzer = Schüsse prallen ab, durchlass = Schüsse gehen hindurch.
// Ein Boss hat schritt(dt), zeichnen(G), anteil() für den Lebensbalken und stirbt mit einer Kette von Explosionen.
"use strict";
(function (A) {
  const { TAU, FERN, klemme, zuf, winkelDiff, annaeh, sanft, Q } = A, V = A.Welt, E = A.Effekte, ton = V.ton, q = [0, 0, 0, 1];
  const L = () => (V.sektorLeben || 1) * (V.flug.schwer === 0 ? 0.75 : V.flug.schwer === 2 ? 1.3 : 1), eile = () => V.flug.schwer === 0 ? 1.4 : V.flug.schwer === 2 ? 0.8 : 1;
  const teil = o => { o.leben *= L(); return Object.assign({ typ: "k", vx: 0, vy: 0, max: o.leben, offen: true, blitz: 0, klT: 0, tot: false }, o); };
  const schuss = (x, y, a, v, o) => A.Gegner.schuss(x, y, a, v * (V.sektorTempo || 1), o);
  const zu = (x, y) => Math.atan2(V.s.y - y, V.s.x - x), weit = (x, y) => Math.hypot(V.s.x - x, V.s.y - y);

  function basis(art, x, y) {
    const b = { art, x, y, vx: 0, vy: 0, a: 0, t: 0, teile: [], phase: 1, tot: false, ende: 0, unruhe: 0 };
    b.anteil = () => { let l = 0, m = 0; for (const t of b.teile) if (!t.panzer || t.zaehlt) { l += Math.max(0, t.tot ? 0 : t.leben); m += t.max; } return m ? l / m : 0; };
    b.schade = (t, d, a) => {
      if (!t.offen || t.tot || b.ende) return false; t.leben -= d; t.blitz = 1; V.s.nova = Math.min(1, V.s.nova + d * 0.0007 * V.s.w.novaTempo / (V.sektorLeben || 1)); V.serieT = Math.max(V.serieT, 1.6);
      if (t.leben > 0) return false; t.tot = true; V.serie += 3; V.punkteDazu(t.punkte || 100, t.x, t.y, 2); if (b.teilWeg) b.teilWeg(t, a); return true;
    };
    b.ruecken = h => { let dx = 0, dy = 0; if (b.x - V.s.x > h) dx = -V.W; else if (b.x - V.s.x < -h) dx = V.W; if (b.y - V.s.y > h) dy = -V.W; else if (b.y - V.s.y < -h) dy = V.W; if (dx || dy) { b.x += dx; b.y += dy; for (const t of b.teile) { t.x += dx; t.y += dy; } if (b.gerueckt) b.gerueckt(dx, dy); } };
    // Körper stößt das Schiff weg
    b.rempeln = (x, y, r, was) => { const s = V.s, dx = s.x - x, dy = s.y - y, d = Math.hypot(dx, dy) || 1; if (s.tot || d > r + s.r) return; s.x = x + dx / d * (r + s.r); s.y = y + dy / d * (r + s.r); const v = s.vx * dx / d + s.vy * dy / d; if (v < 0) { s.vx -= dx / d * v * 1.8; s.vy -= dy / d * v * 1.8; } s.vx += dx / d * 60; s.vy += dy / d * 60; V.schiffTreffer(1, x, y, was); };
    b.sterben = (x, y, r) => {                               // Kette von Explosionen, dann der große Knall
      if (b.ende) return; b.ende = 2.3; V.feind.length = 0; V.strahlen.length = 0; ton("bossTot"); V.lupe = 0.3; V.lupeT = 0.7; E.stoss(0.7);
      for (let i = 0; i < 11; i++) V.nach(i * 0.17, () => { const w = zuf(0, TAU), d = zuf(0, r); E.explosion(b.x + Math.cos(w) * d, b.y + Math.sin(w) * d, zuf(34, 74)); ton("knall", { r: 60 }); E.stoss(0.2); });
      V.nach(1.95, () => { E.explosion(b.x, b.y, r * 1.35); E.explosion(b.x, b.y, r * 0.7, [6, 6, 7]); A.Grafik.druckwelle(b.x, b.y, 2, 1200, 900); V.blende = 1; V.lupe = 0.25; V.lupeT = 0.8; E.stoss(1); ton("bossKnall"); V.flaeche(b.x, b.y, 900, 60 * L(), "boss"); for (const g of V.gegner) if (!g.tot) A.Gegner.schade(g, 9999, null, 0, "boss"); V.kristallregen(b.x, b.y, 46 + 10 * V.sektorNr); V.fundstueck(b.x, b.y, "reparatur"); b.tot = true; b.weg = true; });
    };
    b.grund = dt => { b.t += dt; b.unruhe = Math.max(0, b.unruhe - dt); for (const t of b.teile) { t.blitz = Math.max(0, t.blitz - dt * 7); t.klT -= dt; } if (b.ende) { b.ende = Math.max(0.01, b.ende - dt); return true; } return false; };
    return b;
  }
  const BAU = {};

  // ---------- 1. Der Koloss: hohler Mondbrocken mit fünf glühenden Kernen; danach fliegt das Innerste frei herum ----------
  BAU.koloss = (x, y) => {
    const b = basis("koloss", x, y); b.wz = 0.2; b.beben = 6; b.ringT = 4; b.koerper = teil({ r: 186, leben: 1, panzer: true, offen: false, x, y });
    for (let i = 0; i < 5; i++) b.teile.push(teil({ r: 28, leben: 34, x, y, kern: i, w: i / 5 * TAU, feuerT: 1.6 + i * 0.5, punkte: 150 })); b.teile.push(b.koerper); b.herz = teil({ r: 42, leben: 120, x, y, offen: false, durchlass: true, punkte: 600 }); b.teile.push(b.herz);
    b.schritt = dt => {
      if (b.grund(dt)) return; const s = V.s, d = weit(b.x, b.y), w = zu(b.x, b.y), kerne = b.teile.filter(t => t.kern !== undefined && !t.tot), n = kerne.length;
      if (b.phase === 1) {
        const v = d > 330 ? 42 : 10; b.vx += (Math.cos(w) * v - b.vx) * annaeh(0.8, dt); b.vy += (Math.sin(w) * v - b.vy) * annaeh(0.8, dt); b.x += b.vx * dt; b.y += b.vy * dt; const soll = (n <= 2 ? 0.5 : 0.24) * (Math.sin(b.t * 0.21) > -0.25 ? 1 : -1); b.wz += (soll - b.wz) * annaeh(1, dt); b.a += b.wz * dt;
        for (const t of b.teile) { if (t.kern !== undefined) { t.x = b.x + Math.cos(b.a + t.w) * 193; t.y = b.y + Math.sin(b.a + t.w) * 193; t.vx = b.vx - Math.sin(b.a + t.w) * 193 * b.wz; t.vy = b.vy + Math.cos(b.a + t.w) * 193 * b.wz; } else { t.x = b.x; t.y = b.y; } }
        for (const t of kerne) { t.feuerT -= dt; t.lad = klemme(1 - t.feuerT / 0.6, 0, 1); if (t.feuerT <= 0) { t.feuerT = zuf(1.9, 2.9) * eile() * (n <= 2 ? 0.62 : 1); if (Math.abs(winkelDiff(b.a + t.w, zu(t.x, t.y))) < 1.25 && d < 720) { schuss(t.x + Math.cos(b.a + t.w) * 26, t.y + Math.sin(b.a + t.w) * 26, zu(t.x, t.y) + zuf(-0.1, 0.1), 200, { r: 10, sucht: 0.25, wer: "der Koloss" }); ton("feind"); } } }
        b.beben -= dt; if (b.beben < 0.8 && b.beben + dt >= 0.8) { b.unruhe = 0.8; ton("grollen"); E.stoss(0.35); } if (b.beben <= 0) { b.beben = zuf(6, 8) * eile(); for (let i = 0; i < 5; i++) { const u = zuf(0, TAU); const k = V.brockenNeu(b.x + Math.cos(u) * 225, b.y + Math.sin(u) * 225, 2, Math.random() < 0.3 ? 2 : 0); k.vx = Math.cos(u) * 170; k.vy = Math.sin(u) * 170; } E.stoss(0.4); ton("bruch", { gr: 4, art: 0 }); }
        if (n <= 2) { b.ringT -= dt; if (b.ringT <= 0) { b.ringT = 4.4 * eile(); const l = zuf(0, TAU); for (let i = 0; i < 18; i++) { const u = i / 18 * TAU; if (Math.abs(winkelDiff(u, l)) > 0.42) schuss(b.x + Math.cos(u) * 200, b.y + Math.sin(u) * 200, u, 165, { wer: "der Koloss" }); } ton("feindRing"); } }
        b.rempeln(b.x, b.y, 192, "der Koloss"); for (const k of V.brocken) { const dx = k.x - b.x, dy = k.y - b.y, e = Math.hypot(dx, dy) || 1; if (e < 195 + k.r) { k.x = b.x + dx / e * (195 + k.r); k.y = b.y + dy / e * (195 + k.r); const r = k.vx * dx / e + k.vy * dy / e; if (r < 0) { k.vx -= dx / e * r * 1.8; k.vy -= dy / e * r * 1.8; } } }
        if (!n) { b.phase = 1.5; b.t = 0; ton("grollen"); E.stoss(0.8); for (let i = 0; i < 9; i++) V.nach(i * 0.13, () => { const u = zuf(0, TAU); E.explosion(b.x + Math.cos(u) * 170, b.y + Math.sin(u) * 170, 46); ton("knall", { r: 60 }); }); V.nach(1.25, () => { b.phase = 2; b.koerper.tot = true; b.herz.offen = true; b.herz.durchlass = false; b.t = 0; b.arm = 0; b.armT = 0; E.explosion(b.x, b.y, 190); A.Grafik.druckwelle(b.x, b.y, 1.5, 1000, 700); V.lupe = 0.3; V.lupeT = 0.5; ton("bossKnall"); V.flaeche(b.x, b.y, 240, 6, "boss", b.herz);
          for (let i = 0; i < 9; i++) { const u = i / 9 * TAU + zuf(-0.2, 0.2), k = V.brockenNeu(b.x + Math.cos(u) * 130, b.y + Math.sin(u) * 130, i % 3 ? 2 : 3, i % 4 === 1 ? 2 : 0); k.vx = Math.cos(u) * zuf(90, 170); k.vy = Math.sin(u) * zuf(90, 170); } V.kristallregen(b.x, b.y, 16); }); }
      } else if (b.phase === 2) {
        b.umlauf = (b.umlauf || 0) + dt * 0.7; const zx = s.x + Math.cos(b.umlauf) * 260, zy = s.y + Math.sin(b.umlauf) * 260, dx = zx - b.x, dy = zy - b.y, e = Math.hypot(dx, dy) || 1; b.vx += (dx / e * 165 - b.vx) * annaeh(1.6, dt); b.vy += (dy / e * 165 - b.vy) * annaeh(1.6, dt); b.x += b.vx * dt; b.y += b.vy * dt; const h = b.herz; h.x = b.x; h.y = b.y; h.vx = b.vx; h.vy = b.vy; b.a += dt * 1.4;
        const takt = b.t % 4.2; if (takt < 2.4 && (b.armT -= dt) <= 0) { b.armT = 0.15 * eile(); b.arm += 0.47; for (const o of [0, Math.PI]) schuss(b.x, b.y, b.arm + o, 190, { wer: "der Koloss" }); ton("feind"); } if (takt < dt && b.t > 1) { for (let i = -1; i <= 1; i++) schuss(b.x, b.y, w + i * 0.22, 290, { r: 9, wer: "der Koloss" }); }
        b.rempeln(b.x, b.y, 34, "der Koloss"); if (Math.random() < dt * 30) E.teil(b.x + zuf(-20, 20), b.y + zuf(-20, 20), 0, zuf(-30, 30), zuf(-30, 30), 0, 0.5, 16, 4, 2.6, 0.7, 0.12, 0, 0, 0, 0, 0, 0);
        if (h.tot) b.sterben(b.x, b.y, 120);
      } else { b.a += b.wz * dt; for (const t of b.teile) if (t === b.koerper || t === b.herz) { t.x = b.x; t.y = b.y; } b.rempeln(b.x, b.y, 192, "der Koloss"); }
    };
    b.teilWeg = t => { if (t.kern !== undefined) { E.explosion(t.x, t.y, 62); ton("knall", { r: 80 }); V.kristallregen(t.x, t.y, 7); b.unruhe = 0.5; if (Math.random() < 0.5) V.fundstueck(t.x, t.y); } };
    b.zeichnen = G => {
      if (b.weg) return;
      if (b.phase < 2) {
        const zit = b.unruhe > 0 || b.phase === 1.5 ? zuf(-3, 3) : 0; Q.lage(q, b.a, 0, 0); G.brocken("koloss", b.x + zit, b.y + zit, 0, 205, q, 0, 0, b.phase === 1.5 ? 1 : Math.max(b.unruhe * 0.8, 0.55 * (1 - b.teile.filter(t => t.kern !== undefined && !t.tot).length / 5)), 0.27, 1, 1, 1, 0);
        for (const t of b.teile) if (t.kern !== undefined) { if (t.tot) { G.brocken("kern", t.x, t.y, 0, 24, q, 2, 0, 0, 0.6, 0.35, 0.35, 0.35, 0); continue; } const p = 1 + 0.06 * Math.sin(b.t * 5 + t.kern) + 0.2 * (t.lad || 0); G.brocken("kern", t.x, t.y, 0, 29 * p, Q.achse([0, 0, 0, 1], 0.3, 0.6, 1, b.t * 0.7 + t.kern), 2, t.blitz, 0.4 + 0.6 * (t.lad || 0), 0.13 * t.kern, 1.6, 1.4, 1.2, 0); G.licht(t.x, t.y, 60, 190, 2.6 * p, 0.9 * p, 0.2); G.bild(t.x, t.y, 30, 62 * p, 0.7, 0.22, 0.04, 0, 0); }
      } else if (!b.herz.tot || b.ende > 0.4) {
        const h = b.herz, p = 1 + 0.08 * Math.sin(b.t * 7); G.brocken("kern", b.x, b.y, 0, 42 * p, Q.achse([0, 0, 0, 1], 0.4, 0.5, 1, b.a), 2, h.blitz, 1 - h.leben / h.max * 0.7, 0.4, 2, 1.7, 1.4, 0); G.licht(b.x, b.y, 60, 380, 4, 1.3, 0.3); G.bild(b.x, b.y, 30, 120 * p, 0.9, 0.28, 0.05, 0, 0);
        for (let i = 0; i < 7; i++) { const w = b.a * 0.8 + i / 7 * TAU, r = 66 + 6 * Math.sin(b.t * 2 + i); G.brocken("splitter" + i % 3, b.x + Math.cos(w) * r, b.y + Math.sin(w) * r, 8 * Math.sin(w * 2), 11, Q.achse([0, 0, 0, 1], 1, i, 0.5, b.t * 2 + i), 0, 0, 0.7, i * 0.17, 1, 1, 1, 0); }
      }
    };
    return b;
  };

  // ---------- 2. Der Flüchtling: Eiswurm aus Kopf und Gliedern, taucht unter und bricht wieder hervor ----------
  BAU.wurm = (x, y) => {
    const b = basis("wurm", x, y); b.kopf = teil({ r: 40, leben: 215, x, y, punkte: 800 }); b.teile.push(b.kopf); b.glieder = []; for (let i = 0; i < 13; i++) { const t = teil({ r: 29, leben: 10, x: x - 60 * (i + 1), y, glied: i, a: 0, tief: 0, punkte: 40 }); b.glieder.push(t); b.teile.push(t); }
    b.kopf.a = 0; b.kopf.tief = 0; b.zustand = "kreisen"; b.zT = 4; b.umlauf = zuf(0, TAU); b.tempo = 1; b.stachelT = 2; b.sinn = 1; b.gerueckt = () => {};
    b.schritt = dt => {
      if (b.grund(dt)) { return; } const k = b.kopf, s = V.s; b.zT -= dt; let v = 250 * b.tempo * Math.sqrt(V.sektorTempo), dreh = 2.6, zw = k.a;
      if (b.zustand === "kreisen") { b.umlauf += dt * 0.95 * b.sinn; const zx = s.x + Math.cos(b.umlauf) * 330, zy = s.y + Math.sin(b.umlauf) * 330; zw = Math.atan2(zy - k.y, zx - k.x); if (weit(k.x, k.y) > 620) v *= 1.5; if (b.zT <= 0) { b.zustand = "zielen"; b.zT = 0.75; ton("brüllen"); b.unruhe = 0.7; } }
      else if (b.zustand === "zielen") { v = 90; dreh = 5; zw = V.vorhalt(k.x, k.y, 0, 0, s, 640); if (b.zT <= 0) { b.zustand = "stoss"; b.zT = 1.25; ton("sprung"); } }
      else if (b.zustand === "stoss") { v = 640 * Math.sqrt(b.tempo); dreh = 0.55; zw = zu(k.x, k.y); if (Math.random() < dt * 60) E.teil(k.x, k.y, 0, 0, 0, 0, 0.4, 40, 10, 0.2, 0.8, 1.2, 0, 0, 0, 0, 0, 0); if (b.zT <= 0) { b.sinn = Math.random() < 0.5 ? 1 : -1; b.umlauf = Math.atan2(k.y - s.y, k.x - s.x); if (Math.random() < 0.55) { b.zustand = "tauchen"; b.zT = 2.5; ton("tauchen"); } else { b.zustand = "kreisen"; b.zT = zuf(3, 4.6) * eile(); } } }
      else if (b.zustand === "tauchen") { v = 300; b.umlauf += dt * 1.5; zw = Math.atan2(s.y + Math.sin(b.umlauf) * 230 - k.y, s.x + Math.cos(b.umlauf) * 230 - k.x); dreh = 4; if (b.zT <= 0.55 && !b.warn) { b.warn = true; ton("grollen"); } if (b.zT <= 0) { b.warn = false; b.zustand = "kreisen"; b.zT = zuf(2.6, 4) * eile(); ton("bruch", { gr: 4, art: 1 }); E.stoss(0.4); E.brockenWeg(k.x, k.y, 60, 1, 0, 0); for (let i = 0; i < 14; i++) { const w = i / 14 * TAU; schuss(k.x + Math.cos(w) * 30, k.y + Math.sin(w) * 30, w, 230, { art: "pfeil", blau: true, r: 6, wer: "der Flüchtling" }); } } }
      k.a += klemme(winkelDiff(k.a, zw), -dreh * dt, dreh * dt); b.v = (b.v || 200) + (v - (b.v || 200)) * annaeh(3, dt); k.vx = Math.cos(k.a) * b.v; k.vy = Math.sin(k.a) * b.v; k.x += k.vx * dt; k.y += k.vy * dt; b.x = k.x; b.y = k.y;
      k.tief += ((b.zustand === "tauchen" && b.zT > 0.25 ? 1 : 0) - k.tief) * annaeh(3.4, dt); k.offen = k.tief < 0.4; k.durchlass = !k.offen; let vor = k, ab = 62;
      for (const t of b.glieder) { if (t.tot) continue; let dx = t.x - vor.x, dy = t.y - vor.y; const d = Math.hypot(dx, dy) || 1, ax = t.x, ay = t.y; if (d > ab) { t.x = vor.x + dx / d * ab; t.y = vor.y + dy / d * ab; } t.vx = (t.x - ax) / Math.max(dt, 0.001); t.vy = (t.y - ay) / Math.max(dt, 0.001); t.a = Math.atan2(vor.y - t.y, vor.x - t.x); t.tief += (vor.tief - t.tief) * annaeh(5, dt); t.offen = t.tief < 0.4; t.durchlass = !t.offen; vor = t; ab = 47; }
      if (b.zustand !== "tauchen") for (const t of b.teile) if (!t.tot && t.offen) { const d = weit(t.x, t.y); if (d < t.r * 0.85 + s.r && s.sprungT <= 0) { b.rempeln(t.x, t.y, t.r * 0.85, "der Flüchtling"); break; } }
      if (b.zustand === "kreisen") { b.stachelT -= dt; if (b.stachelT <= 0) { b.stachelT = zuf(2, 2.8) * eile(); b.glieder.filter(t => !t.tot).forEach((t, i) => { if (i % 2 === 0) V.nach(i * 0.07, () => { if (!t.tot && t.offen) { schuss(t.x, t.y, zu(t.x, t.y) + zuf(-0.12, 0.12), 250, { art: "pfeil", blau: true, r: 6, wer: "der Flüchtling" }); ton("feind"); } }); }); } }
      for (const r of V.brocken) if (!r.tot && k.offen && Math.hypot(r.x - k.x, r.y - k.y) < r.r + 34) V.schade(r, 30, k.a, 2, "boss");
      if (k.tot) b.sterben(b.x, b.y, 90);
    };
    b.teilWeg = t => { if (t.glied === undefined) return; E.brockenWeg(t.x, t.y, 44, 1, 0, 0); ton("bruch", { gr: 3, art: 1 }); V.kristallregen(t.x, t.y, 3); b.tempo += 0.03; b.unruhe = 0.3; const k = b.kopf; if (!k.tot) { k.leben = Math.max(1, k.leben - k.max * 0.025); } for (let i = 0; i < 2; i++) V.brockenNeu(t.x + zuf(-12, 12), t.y + zuf(-12, 12), 1, 1); if (Math.random() < 0.12) V.fundstueck(t.x, t.y); };
    b.zeichnen = G => {
      if (b.weg) return; for (let i = b.teile.length - 1; i >= 0; i--) { const t = b.teile[i]; if (t.tot && t !== b.kopf) continue; const tief = t.tief || 0, z = -430 * tief, w = Math.sin(b.t * 5 - i * 0.7) * 0.12; Q.lage(q, t.a + (t === b.kopf ? 0 : w), Math.sin(b.t * 2.4 - i * 0.5) * 0.3, tief * 0.5); const wut = t === b.kopf && (b.zustand === "zielen" || b.zustand === "stoss") ? 2 : 1;
        G.technik(t === b.kopf ? "wurmkopf" : "wurmglied", t.x, t.y, z, t === b.kopf ? 50 : 39 - i * 0.9, q, 1, t.blitz, 0, (1 - 0.6 * tief) * wut, 1, 1, 1, 0.62 * tief); if (tief < 0.5 && (i % 3 === 0)) G.licht(t.x, t.y, 50, 150, 0.2, 0.8, 1.3); }
      if (b.zustand === "tauchen" && b.zT < 0.7) { const k = b.kopf; G.bild(k.x, k.y, 0, 80 * (1.2 - b.zT), 0.4, 1.4, 2, 0, 3); }
    };
    return b;
  };

  // ---------- 3. Die Schmiede: Ring mit drei Flammendüsen, die umlaufen; darin der Ofen ----------
  BAU.schmiede = (x, y) => {
    const b = basis("schmiede", x, y); b.duesen = []; for (let i = 0; i < 3; i++) { const t = teil({ r: 29, leben: 52, x, y, w: i / 3 * TAU, duese: i, punkte: 240 }); b.duesen.push(t); b.teile.push(t); } b.ofen = teil({ r: 74, leben: 220, x, y, panzer: true, zaehlt: true, offen: false, punkte: 1000 }); b.teile.push(b.ofen); b.bomben = []; b.bombeT = 2; b.wz = 0.42; b.flamme = 0; b.flT = 2.4; b.nachT = 3; b.LANG = 460;
    b.gerueckt = (dx, dy) => { for (const m of b.bomben) { m.x += dx; m.y += dy; } };
    const bomben = n => { for (let i = 0; i < n; i++) { const s = V.s, w = zuf(0, TAU), d = i ? zuf(70, 210) : 0; b.bomben.push({ x: s.x + s.vx * 0.5 + Math.cos(w) * d, y: s.y + s.vy * 0.5 + Math.sin(w) * d, t: 1.3 + i * 0.12, T: 1.3 + i * 0.12, r: 70 }); } ton("ausstoss"); };
    b.schritt = dt => {
      if (b.grund(dt)) return; const s = V.s, an = b.duesen.filter(t => !t.tot).length, d = weit(b.x, b.y);
      if (d > 520) { const w = zu(b.x, b.y); b.vx += (Math.cos(w) * 70 - b.vx) * annaeh(1, dt); b.vy += (Math.sin(w) * 70 - b.vy) * annaeh(1, dt); } else { b.vx *= 1 - dt; b.vy *= 1 - dt; } b.x += b.vx * dt; b.y += b.vy * dt; b.ofen.x = b.x; b.ofen.y = b.y; b.a += b.wz * dt;
      for (const t of b.duesen) { t.x = b.x + Math.cos(b.a + t.w) * 172; t.y = b.y + Math.sin(b.a + t.w) * 172; t.vx = -Math.sin(b.a + t.w) * 172 * b.wz; t.vy = Math.cos(b.a + t.w) * 172 * b.wz; }
      if (b.phase === 1) {                                   // Flammen: Ankündigung, brennen, Pause
        b.flT -= dt; if (b.flT <= 0) { b.flamme = (b.flamme + 1) % 3; b.flT = [1.9, 1.1, 4][b.flamme] * (b.flamme === 0 ? eile() : 1); if (b.flamme === 1) ton("peilen"); if (b.flamme === 2) ton("flamme"); if (b.flamme === 0 && Math.random() < 0.5) b.wende = -Math.sign(b.wz); }
        const w0 = (0.28 + 0.08 * (3 - an)) * Math.sqrt(V.sektorTempo); if (b.wende) { b.wz += (b.wende * w0 - b.wz) * annaeh(2, dt); if (Math.abs(b.wz - b.wende * w0) < 0.02) b.wende = 0; } else b.wz = Math.sign(b.wz || 1) * w0;
        if (b.flamme === 2) for (const t of b.duesen) if (!t.tot) { const c = Math.cos(b.a + t.w), si = Math.sin(b.a + t.w), dx = s.x - b.x, dy = s.y - b.y, l = dx * c + dy * si, e = Math.abs(-dx * si + dy * c); if (l > 190 && l < 200 + b.LANG && e < 15 + s.r * 0.6) V.schiffTreffer(1, s.x - Math.cos(b.a + t.w + Math.PI / 2 * Math.sign(b.wz)) * 20, s.y - Math.sin(b.a + t.w + Math.PI / 2 * Math.sign(b.wz)) * 20, "eine Flamme");
          for (const r of V.brocken) { const rx = r.x - b.x, ry = r.y - b.y, rl = rx * c + ry * si; if (rl > 190 && rl < 200 + b.LANG && Math.abs(-rx * si + ry * c) < r.r + 14) V.schade(r, 14 * dt * L(), b.a + t.w, 0.3, "boss"); }
          for (let i = 0; i < 3; i++) if (Math.random() < dt * 50) { const p = zuf(200, 200 + b.LANG); E.teil(b.x + c * p, b.y + si * p, 0, c * 240 + zuf(-40, 40), si * 240 + zuf(-40, 40), 0, 0.4, 20, 6, 2.6, 0.8, 0.14, 0, 0, 0, 0, 1, 0); } }
        b.bombeT -= dt; if (b.bombeT <= 0) { b.bombeT = zuf(3, 4) * eile(); bomben(2 + (3 - an)); }
        if (!an) { b.phase = 2; b.t = 0; b.ofen.panzer = false; b.ofen.offen = true; ton("grollen"); E.stoss(0.6); b.unruhe = 1; b.arm = 0; b.armT = 1.2; b.bombeT = 3; }
      } else {
        b.wz += (1.7 - b.wz) * annaeh(0.6, dt); const takt = b.t % 7; b.armT -= dt; if (takt < 4.4) { if (b.armT <= 0) { b.armT = 0.26 * eile(); b.arm += 0.27; for (let i = 0; i < 3; i++) { const u = b.arm + i / 3 * TAU; schuss(b.x + Math.cos(u) * 80, b.y + Math.sin(u) * 80, u, 172, { wer: "die Schmiede" }); } ton("feind"); } } else if (b.armT <= 0) { b.armT = 0.85 * eile(); const w = zu(b.x, b.y); for (let i = -2; i <= 2; i++) schuss(b.x + Math.cos(w) * 80, b.y + Math.sin(w) * 80, w + i * 0.24, 255, { r: 8, wer: "die Schmiede" }); ton("feind"); }
        b.bombeT -= dt; if (b.bombeT <= 0) { b.bombeT = zuf(3, 4) * eile(); bomben(3); }
        if (b.ofen.tot) { b.bomben.length = 0; b.sterben(b.x, b.y, 170); }
      }
      for (const m of b.bomben) { m.t -= dt; if (m.t <= 0) { E.explosion(m.x, m.y, 56); ton("knall", { r: 70 }); if (weit(m.x, m.y) < m.r) V.schiffTreffer(1, m.x, m.y, "eine Magmabombe"); for (const r of V.brocken) if (Math.hypot(r.x - m.x, r.y - m.y) < m.r + r.r * 0.7) V.schade(r, 5 * L(), Math.atan2(r.y - m.y, r.x - m.x), 1, "boss"); } } b.bomben = b.bomben.filter(m => m.t > 0);
      b.nachT -= dt; if (b.nachT <= 0) { b.nachT = 4.2; if (V.brocken.length < 14) V.brockenVonAussen(2, Math.random() < 0.6 ? 2 : 4); }
      b.rempeln(b.x, b.y, b.phase === 1 ? 162 : 150, "die Schmiede"); for (const k of V.brocken) { const dx = k.x - b.x, dy = k.y - b.y, e = Math.hypot(dx, dy) || 1; if (e < 170 + k.r) { k.x = b.x + dx / e * (170 + k.r); k.y = b.y + dy / e * (170 + k.r); const r = k.vx * dx / e + k.vy * dy / e; if (r < 0) { k.vx -= dx / e * r * 1.8; k.vy -= dy / e * r * 1.8; } } }
    };
    b.teilWeg = t => { if (t.duese !== undefined) { E.explosion(t.x, t.y, 80); ton("knall", { r: 90 }); V.kristallregen(t.x, t.y, 12); V.fundstueck(t.x, t.y); b.unruhe = 0.5; } };
    b.zeichnen = G => {
      if (b.weg) return; const zit = b.unruhe > 0 ? zuf(-2, 2) : 0, o = b.ofen; Q.lage(q, b.a, 0, 0); G.technik("schmiedeRing", b.x + zit, b.y + zit, 0, 158, q, 1, 0, 0, 1, 1, 1, 1, 0); Q.lage(q, -b.a * 0.6, 0, 0); const p = 1 + 0.03 * Math.sin(b.t * 6); G.technik("schmiedeKern", b.x + zit, b.y + zit, 0, 84 * p, q, 1, o.blitz, 0, b.phase === 1 ? 0.35 : 1 + 0.4 * Math.sin(b.t * 8), 1, 1, 1, 0);
      G.licht(b.x, b.y, 110, 420, b.phase === 1 ? 1.6 : 4, b.phase === 1 ? 0.6 : 1.4, 0.2); if (b.phase === 2) G.bild(b.x, b.y, 60, 190, 0.6, 0.18, 0.03, 0, 0); else G.blase(b.x, b.y, 0, 100, q, 0.5, o.blitz, 0, 0.2, 1, 0.4, 0.12);
      for (const t of b.duesen) { if (t.tot) { if (Math.random() < 0.15) E.rauch(t.x, t.y, 1, 6, 30, 1, 14, 0.06, 0.05, 0.05, 0.6); continue; } G.bild(t.x, t.y, 20, 40 + 14 * t.blitz, 1.4 * (0.4 + t.blitz), 0.45, 0.1, 0, 0); const c = Math.cos(b.a + t.w), si = Math.sin(b.a + t.w), x = b.x + c * 196, y = b.y + si * 196;
        if (b.flamme === 1) G.strich(x, y, 0, x + c * b.LANG, y + si * b.LANG, 0, 1.2, 1.4, 1.6, 0.4, 0.1, -1); else if (b.flamme === 2) { const f = Math.min(1, (4 - b.flT) * 5) * Math.min(1, b.flT * 5), fl = 0.85 + 0.15 * Math.sin(b.t * 60 + t.duese); G.strich(x, y, 0, x + c * b.LANG * f, y + si * b.LANG * f, 0, 13 * fl, 1.6, 4.2, 1.2, 0.2, -2.6); G.strich(x, y, 0, x + c * b.LANG * f, y + si * b.LANG * f, 0, 5, 0.6, 7, 5, 2.4, -2.6); for (let i = 0; i < 3; i++) G.licht(x + c * b.LANG * (0.15 + i * 0.33), y + si * b.LANG * (0.15 + i * 0.33), 30, 240, 3, 0.9, 0.15); } }
      for (const m of b.bomben) { const k = m.t / m.T; G.bild(m.x, m.y, 0, m.r * 1.12, 1.6, 0.3, 0.05, 0, 3); G.bild(m.x, m.y, 0, m.r * (1.1 - k), 0.8, 0.16, 0.02, 0, 5); const hx = b.x + (m.x - b.x) * (1 - k), hy = b.y + (m.y - b.y) * (1 - k), hz = Math.sin((1 - k) * Math.PI) * 260; G.brocken("splitter1", hx, hy, hz, 15, Q.achse([0, 0, 0, 1], 1, 1, 0.2, b.t * 9), 2, 0, 0.8, 0.3, 1.4, 1.2, 1, 0); G.bild(hx, hy, hz, 34, 1.6, 0.5, 0.08, 0, 0); }
    };
    return b;
  };

  // ---------- 4. Das Mutterschiff: Schild, solange ein Generator läuft; danach Angriffe im Wechsel ----------
  BAU.mutterschiff = (x, y) => {
    const b = basis("mutterschiff", x, y); b.knoten = []; b.rumpf = teil({ r: 158, leben: 310, x, y, panzer: true, zaehlt: true, offen: false, punkte: 1200 }); b.teile.push(b.rumpf); b.schildH = 0; b.umlauf = 0; b.akt = "ruhe"; b.aktT = 2.4; b.nr = 0; b.welle = 0;
    const knoten = (n, l) => { for (let i = 0; i < n; i++) { const t = teil({ r: 26, leben: l, x: b.x, y: b.y, w: i / n * TAU, knoten: true, punkte: 240 }); b.knoten.push(t); b.teile.push(t); } }; knoten(3, 46);
    b.schritt = dt => {
      if (b.grund(dt)) return; const s = V.s, da = b.knoten.filter(t => !t.tot).length, R = b.rumpf; b.umlauf += dt * 0.32; const zx = s.x + Math.cos(b.umlauf) * 330, zy = s.y + Math.sin(b.umlauf * 1.7) * 230, dx = zx - b.x, dy = zy - b.y, e = Math.hypot(dx, dy) || 1, v = Math.min(120, e) * (b.akt === "traktor" || b.akt === "fegen" ? 0.2 : 1);
      b.vx += (dx / e * v - b.vx) * annaeh(0.9, dt); b.vy += (dy / e * v - b.vy) * annaeh(0.9, dt); b.x += b.vx * dt; b.y += b.vy * dt; b.a += dt * 0.25; R.x = b.x; R.y = b.y; R.vx = b.vx; R.vy = b.vy; R.panzer = da > 0; R.offen = da === 0; b.schildH += ((da ? 1 : 0) - b.schildH) * annaeh(3, dt);
      for (const t of b.knoten) if (!t.tot) { t.w += dt * 0.62; t.x = b.x + Math.cos(t.w) * 252; t.y = b.y + Math.sin(t.w) * 252; t.vx = b.vx; t.vy = b.vy; }
      b.aktT -= dt; const n = b.nr;
      if (b.akt === "ruhe") { if (b.aktT <= 0) { b.nr++; b.akt = ["spirale", "ausstoss", "traktor", "spirale", "fegen"][n % 5]; b.aktT = { spirale: 3.6, ausstoss: 0.6, traktor: 3.2, fegen: 3.4 }[b.akt]; b.arm = zuf(0, TAU); b.armT = 0; if (b.akt === "traktor") ton("traktor"); if (b.akt === "fegen") { b.strahl = zu(b.x, b.y) - 1.15; ton("peilen"); } if (b.akt === "ausstoss") { ton("ausstoss"); if (n % 2) for (let i = 0; i < 5; i++) { const u = b.a + i / 5 * TAU; A.Gegner.neu("drohne", b.x + Math.cos(u) * 150, b.y + Math.sin(u) * 150, { vx: Math.cos(u) * 260, vy: Math.sin(u) * 260 }); } else A.Gegner.schicken("untertasse", 2); } } }
      else {
        if (b.akt === "spirale" && (b.armT -= dt) <= 0) { b.armT = 0.16 * eile(); b.arm += 0.2 * (n % 2 ? 1 : -1); for (let i = 0; i < 4; i++) { const u = b.arm + i / 4 * TAU; schuss(b.x + Math.cos(u) * 160, b.y + Math.sin(u) * 160, u, 180, { gruen: true, wer: "das Mutterschiff" }); } if (Math.floor(b.t * 6) % 2) ton("feind"); }
        if (b.akt === "traktor") { const d = weit(b.x, b.y) || 1, w = zu(b.x, b.y); if (d < 640 && s.sprungT <= 0) { s.vx -= Math.cos(w) * 640 * dt; s.vy -= Math.sin(w) * 640 * dt; } if ((b.armT -= dt) <= 0) { b.armT = 0.8 * eile(); for (let i = -1; i <= 1; i++) schuss(b.x + Math.cos(w) * 150, b.y + Math.sin(w) * 150, w + i * 0.3, 210, { gruen: true, r: 9, wer: "das Mutterschiff" }); ton("feind"); } }
        if (b.akt === "fegen") { if (b.aktT < 2.4) { if (!b.strahlTon) { b.strahlTon = true; ton("strahl"); } b.strahl += 0.98 * dt; const c = Math.cos(b.strahl), si = Math.sin(b.strahl), px = s.x - b.x, py = s.y - b.y, l = px * c + py * si; if (l > 120 && Math.abs(-px * si + py * c) < 13 + s.r * 0.6) V.schiffTreffer(1, b.x, b.y, "der Strahl des Mutterschiffs"); for (const r of V.brocken) { const rx = r.x - b.x, ry = r.y - b.y; if (rx * c + ry * si > 0 && Math.abs(-rx * si + ry * c) < r.r + 10) V.schade(r, 26 * dt * L(), b.strahl, 0.2, "boss"); } } }
        if (b.aktT <= 0) { b.akt = "ruhe"; b.aktT = (da ? 1.5 : 1) * eile(); b.strahlTon = false; }
      }
      if (!b.welle && R.leben < R.max * 0.5) { b.welle = 1; knoten(3, 32); ton("schildAuf"); for (const t of b.knoten) t.x = b.x; b.akt = "ruhe"; b.aktT = 1.2; }
      if (V.brocken.length < 9 && Math.random() < dt * 0.3) V.brockenVonAussen(2, Math.random() < 0.5 ? 4 : 0);
      b.rempeln(b.x, b.y, 165, "das Mutterschiff"); for (const k of V.brocken) { const ex = k.x - b.x, ey = k.y - b.y, f = Math.hypot(ex, ey) || 1; if (f < 175 + k.r) { k.vx += ex / f * 260 * dt; k.vy += ey / f * 260 * dt; } } if (R.tot) b.sterben(b.x, b.y, 170);
    };
    b.teilWeg = t => { if (t.knoten) { E.explosion(t.x, t.y, 70, [1.4, 5, 2]); ton("knall", { r: 80 }); V.kristallregen(t.x, t.y, 10); if (Math.random() < 0.5) V.fundstueck(t.x, t.y); if (!b.knoten.some(k => !k.tot)) { ton("schildWeg"); E.ring(b.x, b.y, 120, 340, 0.7, 0.8, 3, 1.4); b.akt = "ruhe"; b.aktT = 1.6; } } };
    b.zeichnen = G => {
      if (b.weg) return; const R = b.rumpf; Q.lage(q, b.a, klemme(b.vx * 0.0012, -0.14, 0.14), klemme(b.vy * 0.0012, -0.14, 0.14)); G.technik("mutterschiff", b.x, b.y, 0, 172, q, 1, R.blitz * 0.6, 0, 1, 1, 1, 1, 0); G.licht(b.x, b.y, 130, 380, 0.5, 2, 0.9);
      if (b.schildH > 0.03) G.blase(b.x, b.y, 0, 196, [0, 0, 0, 1], 0.55 * b.schildH, R.blitz * b.schildH, 0, 0.1, 0.25, 1.3, 0.55);
      for (const t of b.knoten) if (!t.tot) { Q.lage(q, t.w * 3, 0.2, 0); G.technik("schildknoten", t.x, t.y, 0, 34, q, 1, t.blitz, 0, 1, 1, 1, 1, 0); if (Math.random() < 0.3) E.bogen(t.x, t.y, b.x + Math.cos(t.w) * 185, b.y + Math.sin(t.w) * 185, 0.4, 2.2, 0.9, 0.12, 1.2); G.licht(t.x, t.y, 40, 170, 0.3, 1.8, 0.7); }
      if (b.akt === "traktor") { const w = zu(b.x, b.y), d = Math.min(640, weit(b.x, b.y) + 60); for (let i = 0; i < 9; i++) { const f = ((i / 9 - b.t * 0.9) % 1 + 1) % 1, r = 150 + f * (d - 150), o = 0.05 + 0.13; G.strich(b.x + Math.cos(w - o) * r, b.y + Math.sin(w - o) * r, 0, b.x + Math.cos(w + o) * r, b.y + Math.sin(w + o) * r, 0, 1.6, 1.6, 0.2 * (1 - f), 1.4 * (1 - f), 0.6 * (1 - f), 1); } G.strich(b.x + Math.cos(w) * 140, b.y + Math.sin(w) * 140, 0, b.x + Math.cos(w) * d, b.y + Math.sin(w) * d, 0, 26, 0.8, 0.02, 0.16, 0.07, -2.4); }
      if (b.akt === "fegen") { const c = Math.cos(b.strahl), si = Math.sin(b.strahl), an = b.aktT < 2.4, x = b.x + c * 150, y = b.y + si * 150; if (an) { G.strich(x, y, 0, x + c * FERN, y + si * FERN, 0, 9, 1.8, 1.2, 5, 2.2, -1); G.strich(x, y, 0, x + c * FERN, y + si * FERN, 0, 3.4, 0.4, 6, 8, 6, -1); for (let i = 0; i < 3; i++) G.licht(x + c * (120 + i * 230), y + si * (120 + i * 230), 30, 260, 0.6, 2.8, 1.2); } else G.strich(x, y, 0, x + c * FERN, y + si * FERN, 0, 1, 1, 0.3, 1.6, 0.7, -1); }
    };
    return b;
  };

  // ---------- 5. Das Herz: schlägt im Schwarzen Loch, hinter sechs Schalen ----------
  BAU.herz = (x, y) => {
    const b = basis("herz", x, y); b.schalen = []; for (let i = 0; i < 6; i++) { const t = teil({ r: 36, leben: 32, x, y, w: i / 6 * TAU, schale: i, punkte: 180 }); b.schalen.push(t); b.teile.push(t); } b.kern = teil({ r: 54, leben: 440, x, y, punkte: 2400 }); b.teile.push(b.kern); b.schlagT = 2; b.schlagN = 0; b.puls = 0; b.sog = 60; b.balken = []; b.nachT = 2;
    b.schritt = dt => {
      if (b.grund(dt)) { V.dunkelZiel = 0; return; } const s = V.s, K = b.kern, da = b.schalen.filter(t => !t.tot).length, rest = K.leben / K.max, d = weit(b.x, b.y) || 1, w = zu(b.x, b.y); K.x = b.x; K.y = b.y; b.a += dt * (0.35 + 0.3 * (6 - da) / 6);
      if (b.phase === 1 && (da === 0 || rest < 0.66)) { b.phase = 2; ton("grollen"); E.stoss(0.6); b.unruhe = 1; } if (b.phase === 2 && rest < 0.33) { b.phase = 3; V.dunkelZiel = 0.72; ton("grollen"); E.stoss(0.8); b.unruhe = 1.4; for (const t of b.schalen) if (!t.tot) { t.tot = true; E.explosion(t.x, t.y, 50); } }
      const zug = d > 620 ? 0 : (b.phase === 3 ? 130 : 85) * (1 - d / 760) * (s.sprungT > 0 ? 0 : 1); s.vx -= Math.cos(w) * zug * dt * 2.2; s.vy -= Math.sin(w) * zug * dt * 2.2; for (const k of V.brocken) { const dx = b.x - k.x, dy = b.y - k.y, e = Math.hypot(dx, dy) || 1; if (e < 760) { k.vx += dx / e * 60 * dt - dy / e * 50 * dt; k.vy += dy / e * 60 * dt + dx / e * 50 * dt; } if (e < 80) { k.tot = true; E.brockenWeg(k.x, k.y, k.r, k.art, 0, 0); } }
      if (d > 560) { b.x += Math.cos(w) * 60 * dt; b.y += Math.sin(w) * 60 * dt; }
      const atem = 128 + 16 * Math.sin(b.t * 1.3); for (const t of b.schalen) if (!t.tot) { t.x = b.x + Math.cos(b.a + t.w) * atem; t.y = b.y + Math.sin(b.a + t.w) * atem; t.vx = t.vy = 0; }
      b.puls = Math.max(0, b.puls - dt * 2.6); b.schlagT -= dt;
      if (b.schlagT <= 0) {                                  // jeder Herzschlag ein Angriff
        b.schlagN++; b.schlagT = (b.phase === 3 ? 1.15 : b.phase === 2 ? 1.35 : 1.6) * eile(); b.puls = 1; ton("herz"); E.stoss(0.12); A.Grafik.druckwelle(b.x, b.y, 0.4, 700, 420); const n = b.schlagN, o = { violett: true, wer: "das Herz" };
        if (n % 3 === 1) { const l = b.luecke = (b.luecke || w) + zuf(-0.9, 0.9), z = b.phase === 3 ? 30 : 24; for (let i = 0; i < z; i++) { const u = i / z * TAU; if (Math.abs(winkelDiff(u, l)) > 0.36) schuss(b.x + Math.cos(u) * 60, b.y + Math.sin(u) * 60, u, 148, o); } ton("feindRing"); }
        else if (n % 3 === 2) { const z = b.phase === 1 ? 2 : 3; for (let i = -z; i <= z; i++) schuss(b.x + Math.cos(w) * 60, b.y + Math.sin(w) * 60, w + i * 0.17, 250, Object.assign({ r: 8 }, o)); }
        else if (b.phase >= 2) for (let i = 0; i < (b.phase === 3 ? 6 : 4); i++) { const u = b.a * 2 + i / (b.phase === 3 ? 6 : 4) * TAU; schuss(b.x + Math.cos(u) * 60, b.y + Math.sin(u) * 60, u, 150, Object.assign({ sucht: 1.05, r: 9, t: 5 }, o)); }
        if (b.phase >= 2 && n % 7 === 0) { b.balkenT = 5.4; b.balkenW = w + 0.9; ton("peilen"); }
      }
      if (b.balkenT > 0) { b.balkenT -= dt; if (b.balkenT < 4.4) { if (b.balkenT + dt >= 4.4) ton("strahl"); b.balkenW += 0.42 * dt * (V.flug.schwer === 0 ? 0.8 : 1); for (const o of [0, Math.PI]) { const c = Math.cos(b.balkenW + o), si = Math.sin(b.balkenW + o), px = s.x - b.x, py = s.y - b.y; if (px * c + py * si > 60 && Math.abs(-px * si + py * c) < 11 + s.r * 0.6) V.schiffTreffer(1, b.x, b.y, "der Strahl des Herzens"); } } }
      b.nachT -= dt; if (b.nachT <= 0) { b.nachT = b.phase === 1 ? 3 : 3.8; if (V.brocken.length < 12) V.brockenVonAussen(Math.random() < 0.3 ? 3 : 2, V.sorte([[0, 3], [1, 2], [2, 2], [5, 2]])); }
      b.rempeln(b.x, b.y, 58, "das Herz"); if (K.tot) b.sterben(b.x, b.y, 130);
    };
    b.teilWeg = t => { if (t.schale !== undefined) { E.explosion(t.x, t.y, 60, [2.4, 1, 5]); ton("knall", { r: 80 }); V.kristallregen(t.x, t.y, 8); if (Math.random() < 0.3) V.fundstueck(t.x, t.y); } };
    b.zeichnen = G => {
      if (b.weg) return; const K = b.kern, p = 1 + 0.16 * b.puls, wut = 1 - K.leben / K.max; for (const t of b.schalen) if (!t.tot) { Q.lage(q, b.a + t.w, 0, 0); G.technik("herzschale", b.x + Math.cos(b.a + t.w) * (Math.hypot(t.x - b.x, t.y - b.y) - 52), b.y + Math.sin(b.a + t.w) * (Math.hypot(t.x - b.x, t.y - b.y) - 52), 0, 56, q, 1, t.blitz, 0, 0.6 + b.puls, 1, 1, 1, 0); }
      G.brocken("kern", b.x, b.y, 0, 54 * p, Q.achse([0, 0, 0, 1], 0.2, 0.5, 1, b.t * 0.4), 6, K.blitz * 0.8, 0.5 + 0.5 * wut + 0.4 * b.puls, 0.77, 2.4, 1.8, 3, 0); G.licht(b.x, b.y, 80, 520, 1.4 + 3 * b.puls, 0.4 + b.puls, 3 + 5 * b.puls); G.bild(b.x, b.y, 40, 150 * p, 0.35 + 0.5 * b.puls, 0.08 + 0.12 * b.puls, 0.8 + 1.2 * b.puls, 0, 0); G.bild(b.x, b.y, 0, 82 * p, 0.9, 0.3, 2.2, 0, 3);
      if (b.balkenT > 0) for (const o of [0, Math.PI]) { const c = Math.cos(b.balkenW + o), si = Math.sin(b.balkenW + o), x = b.x + c * 56, y = b.y + si * 56; if (b.balkenT > 4.4) G.strich(x, y, 0, x + c * FERN, y + si * FERN, 0, 1, 1.2, 0.8, 0.3, 2, -1); else { const f = Math.min(1, b.balkenT * 3); G.strich(x, y, 0, x + c * FERN, y + si * FERN, 0, 9 * f, 1.8, 2.4, 0.8, 6, -1); G.strich(x, y, 0, x + c * FERN, y + si * FERN, 0, 3 * f, 0.4, 7, 6, 9, -1); for (let i = 0; i < 2; i++) G.licht(x + c * (140 + i * 260), y + si * (140 + i * 260), 30, 260, 1.4, 0.5, 3.2); } }
    };
    return b;
  };

  A.Bosse = { neu(art, x, y) { const b = BAU[art](x, y); V.boss = b; return b; }, BAU, basis, teil, schuss, zu, weit, eile, L };
  void sanft;
})(window.AST);
