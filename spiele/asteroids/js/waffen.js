// waffen.js — was nicht aus einer gewöhnlichen Kanone kommt: die Waffen von Rochen, Narwal und Hummel, die neueren Module und die Verschmelzungen.
// welt.js ruft an festen Stellen hier an (Salve, Sprung, Treffer, Kristall aufgenommen, jeder Schritt); gezeichnet wird ebenfalls hier.
//   w.grund  Stärke unabhängig von der Bauart (module.js); alles, was nicht die Hauptwaffe ist, rechnet damit
//   o.frost  0..1 abgekühlt, o.starr Sekunden, die etwas noch eingefroren ist
"use strict";
(function (A) {
  const { TAU, klemme, zuf, winkelDiff, annaeh, Q } = A, V = A.Welt, E = A.Effekte, ton = V.ton, q = [0, 0, 0, 1];
  const W = A.Waffen = { FEUER: {} };

  W.leeren = () => { V.lanzen = []; V.loecher = []; V.minen = []; V.bilder = []; V.bienen = V.bienen || []; if (V.s) { V.s.strahl = 0; V.s.strahlT = 2; V.s.lochT = 3; V.s.minenT = 2; V.s.abwT = 1; for (const b of V.bienen) { b.z = null; b.x = V.s.x; b.y = V.s.y; } } V.geist = null; };

  // ---------- Waffen der neuen Schiffe ----------
  // Blitzwerfer: sucht im Kegel vor dem Bug, schlägt ohne Flugzeit ein und springt weiter
  function blitz(q, a, w, d, brand, weg) {
    const weit = w.v * w.weit * (1 + 0.15 * w.ziel), x0 = q.x + Math.cos(a) * 22, y0 = q.y + Math.sin(a) * 22; let z = V.bestesZiel(q.x, q.y, a, weit, 0.6 + 0.28 * w.ziel, null, weg) || V.bestesZiel(q.x, q.y, a, weit, 0.6 + 0.28 * w.ziel, null);
    if (!z) { const b = a + zuf(-0.3, 0.3), l = zuf(50, 105); E.bogen(x0, y0, x0 + Math.cos(b) * l, y0 + Math.sin(b) * l, 0.7, 1.4, 4, 0.1, 1.1); return; }
    let x = x0, y = y0; const da = new Set(); for (let i = 0; i <= 1 + w.durch + w.prall && z; i++) {
      const b = Math.atan2(z.y - y, z.x - x), hx = z.x - Math.cos(b) * z.r * 0.8, hy = z.y - Math.sin(b) * z.r * 0.8; E.bogen(x, y, hx, hy, 1.1, 2.1, 5.4, 0.13, i ? 1.4 : 2.1); E.licht(hx, hy, 24, 170, 0.12, 0.7, 1.4, 3.6); V.treffer(z, d, hx, hy, b, brand && !i, w.stoss * d * 0.7); weg.add(z); da.add(z); d *= 0.66; x = z.x; y = z.y; z = V.bestesZiel(x, y, null, 200, 9, null, da);
    }
  }
  W.FEUER.blitz = (q, a, w, k, brand) => {
    const d = w.schaden * w.jeSchuss * k, weg = new Set(); for (let i = 0; i < w.salve; i++) blitz(q, a, w, d, brand && !i, weg); for (let i = 0; i < w.heck; i++) blitz(q, a + Math.PI, w, w.schaden * 0.8 * k, false, weg);
    for (let j = 1; j <= w.faecher; j++) for (const u of [-1, 1]) V.kugel(q.x - Math.sin(a) * u * 9, q.y + Math.cos(a) * u * 9, a + u * (0.12 + 0.16 * j), 560, w.grund * 0.36 * k, { form: "funke", r: 5, t: 0.62 });
  };
  // Strahllanze: sticht in einem Augenblick durch alles, was in einer Linie steht; nur Panzer hält sie auf
  function stich(x, y, a, weit, d, breit, w, brand, spruenge, da) {
    const c = Math.cos(a), si = Math.sin(a), L = [], pruefe = o => { if (da.has(o)) return; const dx = o.x - x, dy = o.y - y, l = dx * c + dy * si, e = Math.abs(-dx * si + dy * c), r = o.r * 0.97 + breit; if (e < r && l > 0 && l < weit + o.r) L.push([Math.max(0, l - Math.sqrt(r * r - e * e)), o]); };
    for (const b of V.brocken) if (!b.tot && b.ein > 0.5) pruefe(b); for (const g of V.gegner) if (!g.tot && !g.weg) pruefe(g); if (V.boss) for (const t of V.boss.teile) if (!t.tot && !t.durchlass) pruefe(t);
    L.sort((p, r) => p[0] - r[0]); let f = 1, ende = weit, letzt = null; for (const [l, o] of L) { const hx = x + c * l, hy = y + si * l; if (o.panzer) { E.abprall(hx, hy, a + Math.PI); ton("abprall"); ende = l; break; } V.treffer(o, d * f, hx, hy, a, brand && f === 1, w.stoss * d * 0.4); da.add(o); if (!w.durch) f = Math.max(0.45, f * 0.86); letzt = o; }
    V.lanzen.push({ x1: x, y1: y, x2: x + c * ende, y2: y + si * ende, t: 0, T: 0.28, b: breit, f: [0.5, 3.4, 2.8] }); E.licht(x + c * 90, y + si * 90, 30, 260, 0.16, 0.6, 3.2, 2.8);
    if (spruenge > 0 && letzt) { const z = V.bestesZiel(letzt.x, letzt.y, null, 380, 9, null, da); if (z) stich(letzt.x, letzt.y, Math.atan2(z.y - letzt.y, z.x - letzt.x), 430, d * 0.7, breit * 0.8, w, false, spruenge - 1, da); }
  }
  W.FEUER.lanze = (q, a, w, k, brand) => {
    const weit = w.v * w.weit, d = w.schaden * (1 + 0.15 * w.durch) * k, breit = 6 * w.dicke; if (w.ziel) { const z = V.bestesZiel(q.x, q.y, a, weit, 0.09 + 0.13 * w.ziel, null); if (z) a = Math.atan2(z.y - q.y, z.x - q.x); } const c = Math.cos(a), si = Math.sin(a);
    for (let i = 0; i < w.salve; i++) { const u = (i - (w.salve - 1) / 2) * 17; stich(q.x + c * 30 - si * u, q.y + si * 30 + c * u, a, weit, d * w.jeSchuss, breit, w, brand && !i, w.prall, new Set()); }
    for (let j = 1; j <= w.faecher; j++) for (const u of [-1, 1]) stich(q.x + c * 20, q.y + si * 20, a + u * (0.1 + 0.14 * j), weit * 0.8, d * 0.45, breit * 0.7, w, false, 0, new Set());
    for (let j = 0; j < w.heck; j++) { const u = w.heck === 1 ? 0 : (j - 0.5) * 20; stich(q.x - c * 24 - si * u, q.y - si * 24 + c * u, a + Math.PI, weit * 0.8, d * 0.7, breit * 0.8, w, false, 0, new Set()); }
    if (q === V.s) { q.vx -= c * 78; q.vy -= si * 78; E.stoss(0.07); }
  };
  // Hummel: kleine Kanone nach vorn; die Arbeit machen die Bienen (bienen(), unten)
  W.FEUER.schwarm = (q, a, w, k, brand) => { if (!w.alsPuls) w.alsPuls = Object.assign({}, w, { form: "puls", salve: 1, jeSchuss: 1 }); V.salve(q, a, w.alsPuls, k, brand); };
  function bienen(dt) {
    const s = V.s, w = s.w, n = w.form === "schwarm" ? 2 + w.salve : 0, L = V.bienen; if (L.length > n) L.length = n; while (L.length < n) L.push({ x: s.x, y: s.y, vx: 0, vy: 0, a: s.a, phase: L.length / n * TAU, z: null, t: 0, suchT: 0, n: 0 }); if (!n) return;
    const flott = V.schnell(s, w) * w.takt / 3.4, weit = 430 + 75 * w.ziel, v = 590 * (1 + 0.16 * w.ziel) * Math.pow(flott, 0.35), jagd = !s.tot && !V.schweigen, besetzt = new Set(L.filter(b => b.z && !b.z.tot && b.z.leben < 4).map(b => b.z));
    for (const b of L) {
      b.t -= dt; b.suchT -= dt; if (!jagd) b.z = null; else if (!b.z || b.z.tot || b.z.weg || b.z.schutz || Math.hypot(b.z.x - s.x, b.z.y - s.y) - b.z.r > weit + 90) { b.z = null; if (b.suchT <= 0) { b.suchT = 0.12; b.z = V.bestesZiel(s.x, s.y, null, weit, 9, null, besetzt) || V.bestesZiel(s.x, s.y, null, weit, 9, null); if (b.z) besetzt.add(b.z); } }
      if (b.z) {
        const z = b.z, dx = z.x - b.x, dy = z.y - b.y, d = Math.hypot(dx, dy) || 1, a = Math.atan2(dy, dx) + Math.sin(V.zeit * 9 + b.phase) * 0.35 * klemme(d / 160, 0, 1);
        if (b.t <= 0) { const k = annaeh(10, dt); b.vx += (Math.cos(a) * v + (z.vx || 0) - b.vx) * k; b.vy += (Math.sin(a) * v + (z.vy || 0) - b.vy) * k; if (d < z.r + 10) { const brand = w.brand && ++s.schuesse % [0, 6, 4, 3][w.brand] === 0; if (z.panzer) E.abprall(b.x, b.y, a + Math.PI); else V.treffer(z, w.schaden * 1.8, b.x, b.y, a, brand, 0.5 * w.stoss); ton("stich"); b.n++; const r = a + Math.PI + zuf(-1, 1); b.vx = Math.cos(r) * v * 0.72; b.vy = Math.sin(r) * v * 0.72; b.t = 0.23 / flott; if (b.n > 3 + 2 * w.durch) { b.n = 0; b.t = 0.55 / flott; } } }
      } else { const a = V.zeit * 2.3 + b.phase, zx = s.x + Math.cos(a) * 54, zy = s.y + Math.sin(a) * 54, k = annaeh(5, dt); b.n = 0; b.vx += (klemme((zx - b.x) * 6, -900, 900) + s.vx - b.vx) * k; b.vy += (klemme((zy - b.y) * 6, -900, 900) + s.vy - b.vy) * k; }
      b.x += b.vx * dt; b.y += b.vy * dt; if (Math.hypot(b.vx, b.vy) > 30) b.a += winkelDiff(b.a, Math.atan2(b.vy, b.vx)) * annaeh(14, dt); if (Math.random() < dt * 24) E.teil(b.x - Math.cos(b.a) * 7, b.y - Math.sin(b.a) * 7, 0, 0, 0, 0, 0.22, 4.5, 1, 2, 1, 0.2, 0, 0, 0, 0, 0, 0);
      if (Math.hypot(b.x - s.x, b.y - s.y) > 900) { b.x = s.x; b.y = s.y; }
    }
  }

  // ---------- Frost ----------
  W.einfrieren = (o, T) => { if (o.typ === "k" || o.schutz || o.tot) return; if (!(o.starr > 0)) { E.ring(o.x, o.y, o.r * 0.6, o.r * 1.7, 0.3, 0.4, 1.2, 2); ton("eis"); } o.starr = Math.max(o.starr || 0, o.art === "traeger" || o.art === "echo" ? T * 0.4 : T); o.frost = 1; };
  W.kuehlen = (o, k) => { if (o.typ === "k" || o.schutz) return; o.frost = Math.min(1, (o.frost || 0) + k * (o.typ === "b" ? [0, 2.2, 1.4, 0.85, 0.42][o.gr] : o.art === "traeger" || o.art === "echo" ? 0.28 : 0.9)); if (o.frost >= 1 && !(o.starr > 0)) W.einfrieren(o, 1 + 0.55 * V.s.w.frost); };
  W.tauen = (o, dt) => { if (o.starr > 0) { o.starr -= dt; if (o.starr <= 0) { o.starr = 0; o.frost = 0.3; } return 0.04; } o.frost = Math.max(0, o.frost - dt * 0.28); return 1 - 0.55 * o.frost; };      // Rückgabe: Anteil des Tempos
  W.eisbruch = o => { E.funken(o.x, o.y, 12, 260, 0.5, 1.2, 2.6, 4.2); E.ring(o.x, o.y, o.r, o.r + 90, 0.35, 0.3, 0.9, 1.6); ton("bruch", { gr: 2, art: 1 }); if (V.s.w.eiszeit) V.s.nova = Math.min(1, V.s.nova + 0.028); V.jedesZiel(z => { if (z !== o && Math.hypot(z.x - o.x, z.y - o.y) < o.r + z.r + 70) W.kuehlen(z, 0.35); }); };

  // ---------- Rufe aus welt.js ----------
  W.beiSalve = (s, a, w) => {
    s.salven++; if (w.ring && s.salven % (w.form === "lanze" ? [0, 5, 4, 3] : w.form === "schrot" ? [0, 6, 5, 4] : [0, 10, 8, 6])[w.ring] === 0) { const n = 6 + 4 * w.ring; for (let i = 0; i < n; i++) { const b = a + (i + 0.5) / n * TAU; V.kugel(s.x + Math.cos(b) * 20, s.y + Math.sin(b) * 20, b, 640, w.grund * 1.1, { form: "ring", r: 6, t: 0.78, prall: 0 }); } E.ring(s.x, s.y, 16, 84, 0.28, 1.6, 0.9, 0.3); ton("rundum"); }
    if (w.doppel && V.geist) V.salve(V.geist, a, w, 0.5, false);
  };
  W.beimSprung = (s, w) => { if (w.nachbild) { if (V.bilder.length > 2) V.bilder.shift(); V.bilder.push({ x: s.x, y: s.y, a: s.a, vx: 0, vy: 0, r: s.r, tot: false, w, bild: true, t: 0, T: 2.4 + 0.8 * w.nachbild, feuerT: 0.15 }); } s.feuerwand = 0; };
  W.nachSprung = (s, w) => { if (w.kometenritt) { E.explosion(s.x, s.y, 58); ton("knall", { r: 80 }); V.flaeche(s.x, s.y, 104, 6 * w.grund, "komet"); E.stoss(0.18); } };
  W.stosswelle = s => { V.novas.push({ x: s.x, y: s.y, r: 14, max: 205, d: 3.4 * s.w.grund, hits: new Set(), klein: true }); for (const f of V.feind) if (Math.hypot(f.x - s.x, f.y - s.y) < 150) f.t = 0; ton("welle"); };
  W.rammen = (b, nx, ny) => { const s = V.s, x = s.x - nx * s.r, y = s.y - ny * s.r; E.treffer(x, y, Math.atan2(ny, nx), b.typ === "b" ? b.art : -1, true); E.stoss(0.08); ton("ramm"); V.schade(b, s.ramme > 0 && b.art !== "traeger" ? 1e6 : 9 * s.w.grund * (V.sektorLeben || 1), Math.atan2(-ny, -nx), 3, "ramme"); s.vx *= 0.97; s.vy *= 0.97; };
  W.kristallwurf = d => {
    const s = V.s, w = s.w; if (V.zeit - (s.wurfT || -9) < 0.03 && Math.random() < 0.6) return; s.wurfT = V.zeit; const z = V.bestesZiel(s.x, s.y, null, 480, 9, null), n = w.kristallsturm ? 3 : 1;
    for (let i = 0; i < n; i++) { const a = (z ? Math.atan2(z.y - s.y, z.x - s.x) : s.a) + (i - (n - 1) / 2) * 0.7 + zuf(-0.4, 0.4); V.kugel(s.x + Math.cos(a) * 16, s.y + Math.sin(a) * 16, a, 560, w.grund * (0.6 + 0.6 * w.kristall) * (d.wert > 2 ? 1.6 : 1), { form: "kristall", r: 5, t: 0.95, ziel: 2.6, durch: w.kristallsturm ? 2 : 0, prall: 0 }); }
  };
  // Spiegelschild: wirft einen feindlichen Schuss zurück; true, wenn er abgeprallt ist
  W.abprallen = f => {
    const s = V.s, w = s.w; if (!w.spiegel || s.schild < 1 || Math.random() > (w.spiegel > 1 ? 0.75 : 0.5)) return false; const a = f.von && !f.von.tot ? Math.atan2(f.von.y - s.y, f.von.x - s.x) : Math.atan2(-f.vy, -f.vx) + zuf(-0.2, 0.2); V.kugel(s.x + Math.cos(a) * 34, s.y + Math.sin(a) * 34, a, 620, 3.2 * w.grund, { form: "ring", r: 6, t: 1.1, ziel: 1.6, durch: 1, prall: 0 });
    s.trefferW = Math.atan2(f.y - s.y, f.x - s.x); s.trefferT = 0.12; s.schildTreffer = true; ton("spiegel"); E.funken(f.x, f.y, 6, 220, 0.3, 1, 2.4, 4, a, 0.6); return true;
  };
  // Wen Gegner aufs Korn nehmen: ein Nachbild, wenn es näher ist als das Schiff
  W.ziel = g => { let z = V.s, d = Math.hypot(z.x - g.x, z.y - g.y) * 0.9; for (const b of V.bilder) { const e = Math.hypot(b.x - g.x, b.y - g.y) * 0.75; if (e < d) { d = e; z = b; } } return z; };

  // ---------- Jeder Schritt ----------
  // dt läuft für das Schiff, dw für alles andere (Zeitlupe)
  W.schritt = (dt, dw) => {
    const s = V.s, w = s.w, still = V.schweigen || s.tot; bienen(dt); for (const l of V.lanzen) l.t += dt; V.lanzen = V.lanzen.filter(l => l.t < l.T);
    if (w.kometenritt && s.sprungT > 0) V.spur.push({ x: s.x, y: s.y, t: 0, T: 1.8, k: 3.4, gross: true });
    // Strahlenkanone
    if (w.strahl && !s.tot) {
      if (s.strahl > 0) {
        s.strahl -= dt; if ((s.strahlTick = (s.strahlTick || 0) - dt) <= 0) { s.strahlTick = 0.06; const d = w.grund * 9.5 * Math.pow(1.4, w.strahl - 1) * 0.06, b = (8 + 2 * w.strahl) * (w.sonnenlanze ? 1.9 : 1); s.enden = (w.sonnenlanze ? [0, Math.PI] : [0]).map(r => brennen(s, s.a + r, 700, b, d)); }
        if (s.strahl <= 0 || V.schweigen) { s.strahl = 0; s.strahlT = 7; }
      } else if (!still && (s.strahlT -= dt) <= 0 && V.bestesZiel(s.x, s.y, s.a, 640, 0.6, null)) { s.strahl = s.strahlL = 1.3 + 0.4 * w.strahl + w.sonnenlanze; s.strahlTick = 0; ton("strahlAn", { lang: s.strahl }); }
    } else s.strahl = 0;
    // Taschenloch
    if (w.loch && !still && (s.lochT -= dt) <= 0) { const z = V.bestesZiel(s.x, s.y, s.a, 470, 1.6, null) || V.bestesZiel(s.x, s.y, null, 420, 9, null); if (z) { s.lochT = 8.8 - 0.8 * w.loch; const a = Math.atan2(z.y - s.y, z.x - s.x), d = klemme(Math.hypot(z.x - s.x, z.y - s.y), 130, 340); V.loecher.push({ x: s.x, y: s.y, vx: Math.cos(a) * 480, vy: Math.sin(a) * 480, flug: d / 480, t: 0, T: 1.45 + 0.25 * w.loch, R: (165 + 35 * w.loch) * (w.kollaps ? 1.9 : 1), n: w.loch, gross: w.kollaps }); ton("rakete"); } else s.lochT = 0.4; }
    for (const l of V.loecher) loch(l, dw);
    V.loecher = V.loecher.filter(l => !l.weg);
    // Minen
    if (w.minen && !still) { s.minenT -= dt; if (s.minenT <= 0 && Math.hypot(s.vx, s.vy) > 90 && V.minen.length < 2 + 2 * w.minen) { s.minenT = 1.9; const a = Math.atan2(s.vy, s.vx) + Math.PI; V.minen.push({ x: s.x + Math.cos(a) * 30, y: s.y + Math.sin(a) * 30, vx: s.vx * 0.1, vy: s.vy * 0.1, t: 0, T: 13, a: zuf(0, TAU) }); ton("mineAb"); } }
    for (const m of V.minen) { m.t += dt; m.x += m.vx * dt; m.y += m.vy * dt; m.vx *= 1 - 2 * dt; m.vy *= 1 - 2 * dt; if (m.t > 0.45) V.jedesZiel(o => { if (!m.weg && !o.schutz && Math.hypot(o.x - m.x, o.y - m.y) < o.r + 26) m.weg = true; }); if (m.t > m.T) m.weg = true; if (m.weg) { E.explosion(m.x, m.y, 44 + 6 * w.minen, [1.6, 3.6, 4.6]); ton("knall", { r: 60 }); V.flaeche(m.x, m.y, 72 + 14 * w.minen, (3 + 1.7 * w.minen) * w.grund, "eigenmine"); } }
    V.minen = V.minen.filter(m => !m.weg);
    // Abwehrlaser
    if (w.abwehr && !s.tot && (s.abwT -= dt) <= 0) { let f = null, d = 125 + 28 * w.abwehr; for (const k of V.feind) if (k.t > 0) { const e = Math.hypot(k.x - s.x, k.y - s.y); if (e < d) { d = e; f = k; } } if (f) { f.t = 0; s.abwT = [0, 0.95, 0.6, 0.38][w.abwehr]; V.lanzen.push({ x1: s.x, y1: s.y, x2: f.x, y2: f.y, t: 0, T: 0.13, b: 1.3, f: [4, 0.7, 0.5] }); E.funken(f.x, f.y, 6, 170, 0.25, 4, 1.6, 0.8); ton("abwehr"); } }
    // Nachbilder
    for (const b of V.bilder) {
      b.t += dt; const z = V.bestesZiel(b.x, b.y, null, 460, 9, null); if (z) { const a = V.vorhalt(b.x, b.y, 0, 0, z, 800); b.a += winkelDiff(b.a, a) * annaeh(9, dt); if ((b.feuerT -= dt) <= 0 && !V.schweigen) { b.feuerT = w.nachbild > 1 ? 0.17 : 0.34; V.kugel(b.x + Math.cos(b.a) * 22, b.y + Math.sin(b.a) * 22, a, 800, w.grund * 0.55, { form: "geist", r: 4.5, t: 0.6, prall: 0, durch: 0 }); } }
      if (b.t >= b.T) { b.tot = true; E.explosion(b.x, b.y, 44, [1, 2.6, 4.6]); ton("knall", { r: 60 }); V.flaeche(b.x, b.y, 88, 4.5 * w.grund, "nachbild"); }
    }
    V.bilder = V.bilder.filter(b => !b.tot);
    // Doppelgänger: fliegt auf der anderen Seite gespiegelt mit
    if (w.doppel && !s.tot) { const g = V.geist || (V.geist = { x: s.x, y: s.y, seite: 1 }), c = Math.cos(s.a), si = Math.sin(s.a), zx = s.x - si * 78 * g.seite - c * 14, zy = s.y + c * 78 * g.seite - si * 14, k = annaeh(7, dt); g.x += (zx - g.x) * k; g.y += (zy - g.y) * k; if (Math.hypot(g.x - s.x, g.y - s.y) > 700) { g.x = zx; g.y = zy; } } else V.geist = null;
  };
  // Dauerstrahl: Schaden an allem auf der Linie, Rückgabe: wie weit er reicht (Panzer hält ihn auf)
  function brennen(s, a, weit, breit, d) {
    const c = Math.cos(a), si = Math.sin(a), x = s.x + c * 20, y = s.y + si * 20; let ende = weit; if (V.boss) for (const t of V.boss.teile) if (!t.tot && !t.durchlass && t.panzer) { const dx = t.x - x, dy = t.y - y, l = dx * c + dy * si, e = Math.abs(-dx * si + dy * c); if (l > 0 && e < t.r) ende = Math.min(ende, l - Math.sqrt(t.r * t.r - e * e)); }
    V.jedesZiel(o => { const dx = o.x - x, dy = o.y - y, l = dx * c + dy * si, e = Math.abs(-dx * si + dy * c); if (l < -o.r || l > ende + o.r || e > o.r + breit) return; V.schade(o, d, a, 0.12, "strahl"); if (Math.random() < 0.5) E.funken(x + c * Math.max(0, l - o.r * 0.8), y + si * Math.max(0, l - o.r * 0.8), 2, 230, 0.3, 5, 2.4, 0.7, a + Math.PI, 1); });
    for (const f of V.feind) { const dx = f.x - x, dy = f.y - y, l = dx * c + dy * si; if (l > 0 && l < ende && Math.abs(-dx * si + dy * c) < breit + f.r) f.t = 0; } return ende;
  }
  // Taschenloch: fliegt hin, öffnet sich, zieht an, platzt
  function loch(l, dt) {
    const w = V.s.w; if (l.flug > 0) { l.flug -= dt; l.x += l.vx * dt; l.y += l.vy * dt; E.teil(l.x, l.y, 0, 0, 0, 0, 0.3, 12, 2, 1, 0.4, 2.6, 0, 0, 0, 0, 0, 0); if (l.flug <= 0) { ton("sog"); A.Grafik.druckwelle(l.x, l.y, -0.8, 600, l.R); } return; }
    l.t += dt; l.wellT = (l.wellT || 0.45) - dt; if (l.wellT <= 0) { l.wellT = 0.45; A.Grafik.druckwelle(l.x, l.y, -0.55, 620, l.R); }
    const zug = (o, k, dreh) => { const dx = l.x - o.x, dy = l.y - o.y, d = Math.hypot(dx, dy) || 1; if (d > l.R) return d; const f = k * (0.35 + 0.65 * (1 - d / l.R)) * dt; o.vx += (dx / d - dy / d * dreh) * f; o.vy += (dy / d + dx / d * dreh) * f; return d; };
    for (const b of V.brocken) if (!b.schutz && !b.komet) { const d = zug(b, b.gr > 3 ? 560 : 1050, 0.3); if (d < l.R) { b.vx *= 1 - 1.4 * dt; b.vy *= 1 - 1.4 * dt; } }
    for (const g of V.gegner) if (g.art !== "traeger" && g.art !== "echo") { if (zug(g, 1150, 0.25) < l.R) { g.vx *= 1 - dt; g.vy *= 1 - dt; } } for (const f of V.feind) if (zug(f, 1500, 0.2) < 26) f.t = 0; for (const d of V.dinge) if (d.art !== "kristall") zug(d, 200, 0);
    if (Math.random() < dt * 90) { const a = zuf(0, TAU), d = zuf(0.35, 0.95) * l.R; E.teil(l.x + Math.cos(a) * d, l.y + Math.sin(a) * d, 0, -Math.cos(a) * d * 1.9 - Math.sin(a) * d * 1.3, -Math.sin(a) * d * 1.9 + Math.cos(a) * d * 1.3, 0, 0.5, 4, 1, 1.8, 0.7, 3.4, 0, 1, 0, 0, 0, 0.02); }
    if (l.t >= l.T) { l.weg = true; const r = (88 + 20 * l.n) * (l.gross ? 1.8 : 1); E.explosion(l.x, l.y, r * 0.8, l.gross ? [5, 1.8, 0.6] : [2.6, 1, 5]); A.Grafik.druckwelle(l.x, l.y, 1.2, 1000, r * 3); ton("knall", { r: l.gross ? 130 : 95 }); V.flaeche(l.x, l.y, r, (5 + 3.2 * l.n) * w.grund * (l.gross ? 1.8 : 1), "loch"); E.stoss(l.gross ? 0.4 : 0.2); }
  }

  // ---------- Zeichnen ----------
  W.zeichnen = (G, lack) => {
    const s = V.s, w = s.w, SG = A.Zeichnen.SG;
    for (const l of V.lanzen) { const a = 1 - l.t / l.T, k = a * a, f = l.f; G.strich(l.x1, l.y1, 0, l.x2, l.y2, 0, l.b * (0.35 + 0.65 * a), 2, f[0] * k, f[1] * k, f[2] * k, 0.45); G.strich(l.x1, l.y1, 0, l.x2, l.y2, 0, l.b * 0.32 * a, 0.5, 6 * k, 7 * k, 7 * k, 0.45); }
    if (w.form === "lanze" && s.lad > 0.05 && !s.tot) { const c = Math.cos(s.a), si = Math.sin(s.a), k = s.lad * s.lad; G.bild(s.x + c * 45, s.y + si * 45, 8, 5 + 17 * k, 0.5 * k, 2.4 * k, 2 * k, 0, 0); G.bild(s.x + c * 45, s.y + si * 45, 9, 34 - 24 * s.lad, 0.2 * k, 1.1 * k, 0.9 * k, 0, 3); G.licht(s.x + c * 45, s.y + si * 45, 26, 130, 0.3 * k, 1.8 * k, 1.5 * k); }
    if (s.strahl > 0 && s.enden && !s.tot) {
      const an = Math.min(1, (s.strahlL - s.strahl) * 7, s.strahl * 5), b = (8 + 2 * w.strahl) * (w.sonnenlanze ? 1.9 : 1) * an * (0.9 + 0.1 * Math.sin(G.zeit * 71)); s.enden.forEach((ende, i) => {
        const a = s.a + i * Math.PI, c = Math.cos(a), si = Math.sin(a), x = s.x + c * 24, y = s.y + si * 24, X = s.x + c * (20 + ende), Y = s.y + si * (20 + ende); G.strich(x, y, 0, X, Y, 0, b, 1.7, 4.2, 1.5, 0.3, 0.6); G.strich(x, y, 0, X, Y, 0, b * 0.5, 0.6, 7, 4.4, 1.6, 0.6); G.strich(x, y, 0, X, Y, 0, b * 0.2, 0.2, 9, 8.4, 7, 0.7); G.bild(x, y, 6, b * 2.6, 3, 1.3, 0.3, 0, 0);
        for (let k = 0; k < 3; k++) G.licht(x + c * ende * (0.12 + k * 0.32), y + si * ende * (0.12 + k * 0.32), 34, 250, 2.6 * an, 1.1 * an, 0.25 * an); });
    }
    for (const b of V.bienen) { Q.lage(q, b.a, Math.sin(V.zeit * 40 + b.phase * 9) * 0.35, 0); G.technik("biene", b.x, b.y, 3, 10, q, 1, 0, 0, 1, lack[0], lack[1], lack[2], 0); }
    for (const l of V.loecher) {
      if (l.flug > 0) { G.bild(l.x, l.y, 4, 16, 1.4, 0.5, 3.4, 0, 0); G.bild(l.x, l.y, 5, 6, 0, 0, 0, 1, 5); continue; } const p = Math.min(1, l.t * 6) * (l.t > l.T - 0.14 ? 1.6 : 1), r = (l.gross ? 36 : 24) * p;
      G.bild(l.x, l.y, 2, r * 4.6, 0.32, 0.1, 0.75, 0, 0); G.bild(l.x, l.y, 4, r * 1.04, 0, 0, 0, 1, 5); G.bild(l.x, l.y, 5, r * 1.36, 3.4, 1.7, 4.6, 0, 3); G.bild(l.x, l.y, 5, r * 1.95, 0.9, 0.4, 1.7, 0, 3); G.licht(l.x, l.y, 40, l.R * 1.3, 1.2, 0.5, 3);
      for (let i = 0; i < 3; i++) { const f = 1 - ((l.t * 1.7 + i / 3) % 1); G.bild(l.x, l.y, 1, l.R * f, 0.34 * (1 - f), 0.14 * (1 - f), 0.8 * (1 - f), 0, 3); }
    }
    for (const m of V.minen) { const p = 0.5 + 0.5 * Math.sin(m.t * 7), e = Math.min(1, m.t * 4); Q.achse(q, 0.3, 0.2, 1, m.a + m.t * 0.8); G.technik("eigenmine", m.x, m.y, 0, 12 * e, q, 1, 0, 0, 0.6 + p, lack[0], lack[1], lack[2], 0); G.bild(m.x, m.y, 9, 15 + 5 * p, 0.12 * p, 0.6 * p, 0.8 * p, 0, 0); }
    for (const b of V.bilder) { const k = b.t / b.T; Q.lage(q, b.a, 0, 0); G.technik("schiff", b.x, b.y, 0, SG, q, 0.5, 0, 0.26 + 0.45 * k * k, 1, 0.1, 0.5, 1, 0.12); G.blase(b.x, b.y, 0, 33, [0, 0, 0, 1], 0.3 + 0.2 * Math.sin(b.t * 9), 0, 0, 0, 0.3, 1, 2.2); }
    if (V.geist) { Q.lage(q, s.a, -s.roll, s.nick); G.technik("schiff", V.geist.x, V.geist.y, 0, SG * 0.94, q, s.schub, 0, 0.3, 1, 0.5, 0.2, 1, 0.12); G.blase(V.geist.x, V.geist.y, 0, 31, [0, 0, 0, 1], 0.26, 0, 0, 0, 0.9, 0.4, 2.4); }
    if (s.ramme > 0 && !s.tot) { const k = Math.min(1, s.ramme) * (s.ramme < 1.6 && Math.floor(s.ramme * 9) % 2 ? 0.3 : 1), c = Math.cos(s.a), si = Math.sin(s.a); G.blase(s.x, s.y, 0, 42, [0, 0, 0, 1], 0.9 * k, 0, 0, 0, 2.8, 1.5, 0.25); G.bild(s.x, s.y, 0, 62, 0.8 * k, 0.4 * k, 0.05 * k, 0, 0); G.licht(s.x, s.y, 50, 260, 3 * k, 1.6 * k, 0.3 * k); for (const u of [-1, 1]) G.strich(s.x + c * 50, s.y + si * 50, 4, s.x + c * 12 - si * 34 * u, s.y + si * 12 + c * 34 * u, 4, 2.4, 1.6, 5 * k, 2.8 * k, 0.5 * k, 1); }
    if (s.nervT > 0 && !s.tot) G.bild(s.x, s.y, 0, 44, 0.1, 0.35, 0.65, 0, 0);
  };
})(window.AST);
