// gegner.js — alles, was von selbst angreift: Untertasse, Drohne, Jäger, Mine, Lanze, Träger, Einsiedler, Schirmer, Laserzaun, das Echo.
// Dazu die feindlichen Schüsse. Jede Art hat Werte in ARTEN und eine Funktion in KOPF, die je Schritt entscheidet, wohin sie fliegt und wann sie schießt;
// ihr drittes Argument ist das Ziel: das Schiff oder ein Nachbild, das sie ablenkt (Schaden am Schiff deshalb immer über V.s).
"use strict";
(function (A) {
  const { TAU, klemme, zuf, winkelDiff, annaeh } = A, V = A.Welt, E = A.Effekte, ton = V.ton;
  const ARTEN = {                                            // r = Trefferkreis, g = Zeichengröße
    untertasse: { r: 25, g: 30, leben: 9, punkte: 50, kristalle: 5, name: "eine Untertasse" }, drohne: { r: 13, g: 17, leben: 1.5, punkte: 12, kristalle: 1, name: "eine Drohne" }, jaeger: { r: 20, g: 27, leben: 9, punkte: 60, kristalle: 6, name: "ein Jäger" },
    mine: { r: 17, g: 19, leben: 2.4, punkte: 15, kristalle: 1, name: "eine Mine" }, lanze: { r: 22, g: 27, leben: 9, punkte: 75, kristalle: 7, name: "eine Lanze" }, traeger: { r: 58, g: 66, leben: 58, punkte: 200, kristalle: 24, name: "ein Träger" }, echo: { r: 18, g: 27, leben: 120, punkte: 600, kristalle: 40, name: "dein Echo" },
    einsiedler: { r: 31, g: 25, leben: 7, haus: 11, punkte: 80, kristalle: 7, name: "ein Einsiedler" }, schirmer: { r: 21, g: 25, leben: 12, punkte: 90, kristalle: 8, name: "ein Schirmer" }, zaun: { r: 17, g: 21, leben: 9, punkte: 60, kristalle: 5, name: "ein Laserzaun" }
  };
  const SCHIRM = 165;                                        // so weit reicht der Schutz eines Schirmers
  const G = A.Gegner = { ARTEN, SCHIRM };
  G.neu = (art, x, y, o) => {
    if (art === "drohne" && !(o && o.viele) && V.gegner.length > 5 && V.gegner.filter(g => g.art === "drohne" && !g.tot).length >= 15) return null;      // mehr sieht man nicht mehr
    const a = ARTEN[art], l = a.leben * (V.sektorLeben || 1) * (V.flug.schwer === 2 ? 1.25 : 1);
    const g = Object.assign({ typ: "g", art, x, y, vx: 0, vy: 0, a: Math.atan2(V.s.y - y, V.s.x - x), r: a.r, g: a.g, leben: l, max: l, blitz: 0, t: 0, feuerT: zuf(1, 2), phase: zuf(0, TAU), seite: Math.random() < 0.5 ? 1 : -1, tot: false, klT: 0, roll: 0, schub: 0.6, wut: 0 }, o); if (a.haus) g.haus = g.hausMax = a.haus * (V.sektorLeben || 1); V.gegner.push(g); return g;
  };
  // n Gegner von außen einfliegen lassen; Drohnen und Minen kommen als Gruppe, Zäune als Paar
  G.schicken = (art, n) => {
    if (art === "zaun") { for (let i = 0; i < n; i++) V.nach(i * 2.2, () => { const p = V.aussen(60), a = Math.atan2(V.s.y - p[1], V.s.x - p[0]) + Math.PI / 2, x = G.neu("zaun", p[0] + Math.cos(a) * 60, p[1] + Math.sin(a) * 60), y = G.neu("zaun", p[0] - Math.cos(a) * 60, p[1] - Math.sin(a) * 60); x.partner = y; y.partner = x; x.fuehrt = true; x.dreh = a; x.zaunT = 2.6; ton("ankunft", { art }); }); return; }
    if (art === "drohne" || art === "mine") { const p = V.aussen(70); for (let i = 0; i < n; i++) G.neu(art, p[0] + zuf(-70, 70), p[1] + zuf(-70, 70), art === "mine" ? { vx: zuf(-20, 20), vy: zuf(-20, 20) } : {}); }
    else for (let i = 0; i < n; i++) V.nach(i * 0.9, () => { const p = V.aussen(ARTEN[art].r); G.neu(art, p[0], p[1]); if (art !== "drohne") ton("ankunft", { art }); });
  };
  const druck = () => (V.flug.schwer === 0 ? 1.55 : V.flug.schwer === 2 ? 0.78 : 1) / (V.sektorTempo || 1);      // Pause zwischen Angriffen
  G.schuss = (x, y, a, v, o) => V.feind.push(Object.assign({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: 7, t: 4.2, art: "kugel", a }, o));
  G.schade = (g, d, a, stoss, quelle) => {
    if (g.tot || g.weg) return false; if (g.schlupf > 0.6) return false; if (g.starr > 0) d *= 1.6;
    if (g.art !== "schirmer" && quelle !== "ende" && quelle !== "boss") for (const h of V.gegner) if (h.art === "schirmer" && !h.tot && !(h.starr > 0) && Math.hypot(h.x - g.x, h.y - g.y) < SCHIRM) { d *= 0.22; h.leuchten = 1; if (V.zeit - (V.schirmT || -9) > 0.12) { V.schirmT = V.zeit; ton("schirm"); } break; }
    if (g.haus > 0) { g.haus -= d; g.blitz = 1; if (g.haus > 0) return false; hausWeg(g); return false; }
    g.leben -= d; g.blitz = 1; g.wut = 1; if (a !== null && a !== undefined && g.art !== "traeger") { g.vx += Math.cos(a) * (stoss || 0) * 26; g.vy += Math.sin(a) * (stoss || 0) * 26; } if (g.leben > 0) return false; G.weg(g, quelle); return true;
  };
  function hausWeg(g) { g.haus = 0; g.r = 17; g.wut = 1; E.brockenWeg(g.x, g.y, 34, 9, g.vx, g.vy); ton("bruch", { gr: 3, art: 0 }); V.kristallregen(g.x, g.y, 2); for (let i = 0; i < 2; i++) { const w = zuf(0, TAU), b = V.brockenNeu(g.x + Math.cos(w) * 22, g.y + Math.sin(w) * 22, 1, 0); b.frisch = 1; } }
  G.weg = (g, quelle) => {
    const a = ARTEN[g.art], s = V.s; g.tot = true; if (quelle !== "ende" && quelle !== "boss") V.haufenDazu(); V.serie++; V.serieT = 2.7; V.besteSerie = Math.max(V.besteSerie, V.serie); V.punkteDazu(a.punkte, g.x, g.y, a.punkte >= 200 ? 2 : 1); s.nova = Math.min(1, s.nova + (g.art === "drohne" || g.art === "mine" ? 0.012 : g.art === "traeger" ? 0.25 : 0.06) * s.w.novaTempo);
    if (g.art === "mine") { minenKnall(g); return; }
    const gross = g.r > 40; E.explosion(g.x, g.y, g.art === "drohne" ? 22 : gross ? 120 : g.r * 2.1, g.art === "echo" ? [2.4, 1, 5] : null); ton("knall", { r: g.r * 2.2 }); V.kristallregen(g.x, g.y, a.kristalle * (Math.random() < 0.5 ? 1 : 0.8), g.vx * 0.3, g.vy * 0.3);
    for (let i = 0; i < (g.art === "drohne" ? 3 : 9); i++) { const w = zuf(0, TAU), v = zuf(40, 230); E.trumm(g.x, g.y, 0, g.vx * 0.4 + Math.cos(w) * v, g.vy * 0.4 + Math.sin(w) * v, zuf(-60, 150), zuf(2, gross ? 12 : 6), 4, zuf(0.8, 1.7)); }
    if (gross) { V.lupe = 0.4; V.lupeT = 0.25; } if (g.art !== "drohne" && Math.random() < (gross ? 1 : 0.16)) V.fundstueck(g.x, g.y); if (V.station && V.station.gegnerWeg) V.station.gegnerWeg(g, quelle);
  };
  function minenKnall(g) { E.explosion(g.x, g.y, 74, [5, 1.4, 0.5]); ton("knall", { r: 90 }); V.kristallregen(g.x, g.y, 1); const x = g.x, y = g.y; V.nach(0.03, () => { V.flaeche(x, y, 122, 7 * (V.sektorLeben || 1), "mine"); if (Math.hypot(V.s.x - x, V.s.y - y) < 112) V.schiffTreffer(1, x, y, "eine Mine"); }); }

  // Kräfte: zu einem Punkt steuern, Brocken ausweichen
  function steuern(g, zx, zy, v, kraft, dt) { const dx = zx - g.x, dy = zy - g.y, d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 60) * v, ax = dx / d * k - g.vx, ay = dy / d * k - g.vy, l = Math.hypot(ax, ay) || 1, m = Math.min(l, kraft * dt); g.vx += ax / l * m; g.vy += ay / l * m; }
  function ausweichen(g, dt, kraft) { for (const b of V.brocken) { const dx = g.x - b.x, dy = g.y - b.y, r = b.r + g.r + 34, d2 = dx * dx + dy * dy; if (d2 < r * r && d2 > 1) { const d = Math.sqrt(d2), k = kraft * (1 - d / r) * 2.4 * dt / d; g.vx += dx * k; g.vy += dy * k; } } }
  const sichtbar = g => Math.abs(g.x - V.kam.x) < V.sicht.b / 2 + 40 && Math.abs(g.y - V.kam.y) < V.sicht.h / 2 + 40;

  const KOPF = {
    untertasse(g, dt, s) {                                   // zieht Bahnen und schießt gezielt, aber ungenau
      const v = 125 * V.sektorTempo; g.phase += dt * 1.1; if (!g.ziel || Math.hypot(g.ziel[0] - g.x, g.ziel[1] - g.y) < 70 || (g.zielT -= dt) < 0) { const w = zuf(0, TAU), d = zuf(190, 340); g.ziel = [s.x + Math.cos(w) * d, s.y + Math.sin(w) * d]; g.zielT = 5; }
      steuern(g, g.ziel[0], g.ziel[1], v, 200, dt); g.vy += Math.sin(g.phase * 2) * 60 * dt; ausweichen(g, dt, 520); g.a += dt * 1.6; g.roll = klemme(g.vx * 0.002, -0.3, 0.3);
      if (sichtbar(g) && (g.feuerT -= dt) <= 0) { g.feuerT = zuf(1.4, 2.1) * druck(); const a = Math.atan2(s.y - g.y, s.x - g.x), n = V.sektorNr >= 1 ? 3 : 1; for (let i = 0; i < n; i++) G.schuss(g.x + Math.cos(a) * 20, g.y + Math.sin(a) * 20, a + (i - (n - 1) / 2) * 0.24 + zuf(-0.14, 0.14), 235 * V.sektorTempo, { gruen: true, von: g }); ton("feind"); }
    },
    drohne(g, dt, s) {                                       // Schwarm: direkt aufs Schiff, hält etwas Abstand zueinander
      if (g.schlupf > 0) { g.schlupf -= dt * 1.4; g.vx *= 1 - 2 * dt; g.vy *= 1 - 2 * dt; }
      const v = 235 * V.sektorTempo, w = Math.sin(V.zeit * 2.2 + g.phase) * 60; const dx = s.x - g.x, dy = s.y - g.y, d = Math.hypot(dx, dy) || 1; steuern(g, s.x - dy / d * w, s.y + dx / d * w, v, 420, dt); ausweichen(g, dt, 380);
      for (const h of V.gegner) if (h !== g && h.art === "drohne") { const ex = g.x - h.x, ey = g.y - h.y, q = ex * ex + ey * ey; if (q < 900 && q > 0.1) { g.vx += ex * 5 * dt; g.vy += ey * 5 * dt; } }
      g.a += winkelDiff(g.a, Math.atan2(g.vy, g.vx)) * annaeh(9, dt); g.schub = 1; if (Math.random() < dt * 22) E.teil(g.x - Math.cos(g.a) * 9, g.y - Math.sin(g.a) * 9, 0, 0, 0, 0, 0.25, 5, 1, 2.4, 0.3, 0.8, 0, 0, 0, 0, 0, 0);
    },
    jaeger(g, dt, s) {                                       // kreist in Schussweite, feuert Dreierstöße, weicht nach Treffern aus
      g.phase += dt * 0.55 * g.seite; const d0 = 265, zx = s.x + Math.cos(g.phase) * d0, zy = s.y + Math.sin(g.phase) * d0; if (g.wut > 0.98 && Math.random() < 0.3) g.seite = -g.seite; g.wut *= Math.exp(-2 * dt); steuern(g, zx, zy, 255 * V.sektorTempo, 520, dt); ausweichen(g, dt, 900);
      const a = Math.atan2(s.y - g.y, s.x - g.x), alt = g.a; g.a += winkelDiff(g.a, a) * annaeh(5, dt); g.roll += (klemme(-winkelDiff(alt, g.a) / Math.max(dt, 0.001) * 0.2 - (-Math.sin(g.a) * g.vx + Math.cos(g.a) * g.vy) * 0.003, -0.9, 0.9) - g.roll) * annaeh(5, dt); g.schub = 0.9;
      if (sichtbar(g)) { g.feuerT -= dt; if (g.feuerT <= 0) { g.salve = 3; g.salveT = 0; g.feuerT = zuf(2.1, 3) * druck(); } if (g.salve > 0 && (g.salveT -= dt) <= 0) { g.salve--; g.salveT = 0.13; { const v = 330 * V.sektorTempo, ziel = V.vorhalt(g.x, g.y, g.vx, g.vy, s, v), w = g.a + klemme(winkelDiff(g.a, ziel), -0.5, 0.5) * [0, 0.55, 1][g.salve % 3]; G.schuss(g.x + Math.cos(g.a) * 20, g.y + Math.sin(g.a) * 20, w + zuf(-0.05, 0.05), v, { art: "pfeil", r: 6, von: g }); ton("feind"); } } }
    },
    mine(g, dt, s) {
      ausweichen(g, dt, 260); const v = Math.hypot(g.vx, g.vy); if (v > 60) { g.vx *= 1 - 1.5 * dt; g.vy *= 1 - 1.5 * dt; } g.a += dt * 0.7; const d = Math.hypot(s.x - g.x, s.y - g.y);
      if (g.scharf) { g.scharf -= dt; if (Math.floor(g.scharf * 12) % 2 === 0 && !g.piep) { g.piep = true; ton("piep"); } else if (Math.floor(g.scharf * 12) % 2) g.piep = false; if (g.scharf <= 0) { g.tot = true; minenKnall(g); } } else if (d < 125 && !s.tot) g.scharf = 0.72; else if (d < 420) steuern(g, s.x, s.y, 48, 60, dt);
    },
    lanze(g, dt, s) {                                        // hält Abstand, peilt an, schießt einen Strahl durch alles
      const d = Math.hypot(s.x - g.x, s.y - g.y), a = Math.atan2(s.y - g.y, s.x - g.x), f = Math.min(V.sicht.b, V.sicht.h) * 0.5; const soll = klemme(f, 230, 400); g.phase += dt * 0.2 * g.seite;
      if (!g.peil) { steuern(g, s.x + Math.cos(g.phase) * soll, s.y + Math.sin(g.phase) * soll, 190 * V.sektorTempo, 300, dt); ausweichen(g, dt, 700); g.a += winkelDiff(g.a, a) * annaeh(4, dt); if (sichtbar(g) && (g.feuerT -= dt) <= 0 && d < 720) { g.peil = 1.25; ton("peilen"); } }
      else { g.vx *= 1 - 3 * dt; g.vy *= 1 - 3 * dt; g.peil -= dt; if (g.peil > 0.32) g.a += winkelDiff(g.a, a) * annaeh(3.4, dt);
        if (g.peil <= 0) { g.peil = 0; g.feuerT = zuf(2.6, 3.8) * druck(); ton("strahl"); E.stoss(0.18); const x2 = g.x + Math.cos(g.a) * 1300, y2 = g.y + Math.sin(g.a) * 1300; V.strahlen.push({ x1: g.x + Math.cos(g.a) * 30, y1: g.y + Math.sin(g.a) * 30, x2, y2, t: 0, T: 0.3, b: 7 }); s = V.s; const l = (s.x - g.x) * Math.cos(g.a) + (s.y - g.y) * Math.sin(g.a), q = Math.abs(-(s.x - g.x) * Math.sin(g.a) + (s.y - g.y) * Math.cos(g.a)); if (l > 0 && q < 15 + s.r * 0.5) V.schiffTreffer(1, g.x, g.y, "eine Lanze"); } }
      g.schub = 0.5;
    },
    traeger(g, dt, s) {                                      // schwerer Brummer, stößt Drohnen aus
      const d = Math.hypot(s.x - g.x, s.y - g.y); steuern(g, d > 330 ? s.x : g.x - (s.x - g.x), d > 330 ? s.y : g.y - (s.y - g.y), d > 330 ? 62 : 26, 70, dt); g.a += dt * 0.35;
      if ((g.feuerT -= dt) <= 0) { g.feuerT = 4.4 * druck(); const n = V.gegner.filter(x => x.art === "drohne" && !x.tot).length; if (n < 9) { for (let i = 0; i < 3; i++) { const w = g.a + i / 3 * TAU; G.neu("drohne", g.x + Math.cos(w) * 58, g.y + Math.sin(w) * 58, { vx: Math.cos(w) * 220, vy: Math.sin(w) * 220, a: w }); } ton("ausstoss"); } }
      if (sichtbar(g) && (g.ringT = (g.ringT === undefined ? 3 : g.ringT) - dt) <= 0) { g.ringT = 5.2 * druck(); for (let i = 0; i < 12; i++) { const w = i / 12 * TAU + g.a; G.schuss(g.x + Math.cos(w) * 50, g.y + Math.sin(w) * 50, w, 170, { von: g }); } ton("feind"); }
    },
    einsiedler(g, dt, s) {                                   // krabbelt mit einem Brocken als Haus heran; ohne Haus rennt er panisch herum
      const d = Math.hypot(s.x - g.x, s.y - g.y), a = Math.atan2(s.y - g.y, s.x - g.x); g.phase += dt * (g.haus > 0 ? 1.3 : 4); g.wut *= Math.exp(-1.5 * dt);
      if (g.haus > 0) { const w = a + Math.sin(g.phase) * 0.9; steuern(g, d > 210 ? g.x + Math.cos(w) * 200 : g.x - Math.cos(a) * 100, d > 210 ? g.y + Math.sin(w) * 200 : g.y - Math.sin(a) * 100, 82 * V.sektorTempo, 190, dt); ausweichen(g, dt, 420); g.a += winkelDiff(g.a, a) * annaeh(3, dt); }
      else { const w = g.phase * 0.7 * g.seite; steuern(g, s.x + Math.cos(w) * 235, s.y + Math.sin(w) * 235, 285 * V.sektorTempo, 760, dt); ausweichen(g, dt, 900); g.a += winkelDiff(g.a, Math.atan2(g.vy, g.vx)) * annaeh(9, dt); }
      g.schub = g.haus > 0 ? 0.3 : 1; if (sichtbar(g) && (g.feuerT -= dt) <= 0) { const n = g.haus > 0 ? 2 : 0; g.feuerT = (g.haus > 0 ? zuf(2.2, 3) : zuf(1.3, 1.9)) * druck(); for (let i = -n; i <= n; i++) G.schuss(g.x + Math.cos(a) * 24, g.y + Math.sin(a) * 24, a + i * 0.19 + zuf(-0.05, 0.05), zuf(215, 260) * V.sektorTempo, { art: "stein", r: 7, von: g }); ton("feind"); }
    },
    schirmer(g, dt, s) {                                     // hält sich hinter den anderen und spannt einen Schirm über sie; schießt selbst nicht
      let z = null, best = 1e9; for (const h of V.gegner) if (!h.tot && h.art !== "schirmer" && h.art !== "mine") { const e = Math.hypot(h.x - g.x, h.y - g.y); if (e < best) { best = e; z = h; } } g.phase += dt * 0.4 * g.seite; g.leuchten = Math.max(0, (g.leuchten || 0) - dt * 4);
      const zx = z ? z.x + (z.x - s.x) * 0.16 : s.x + Math.cos(g.phase) * 330, zy = z ? z.y + (z.y - s.y) * 0.16 : s.y + Math.sin(g.phase) * 330; steuern(g, zx, zy, 215 * V.sektorTempo, 420, dt); ausweichen(g, dt, 700); g.a += dt * 1.1; g.schub = 0.7;
    },
    zaun(g, dt, s) {                                         // zwei Pfosten mit einem Laser dazwischen; stirbt einer, dreht der andere durch
      const p = g.partner; g.schub = 0.8; g.wut *= Math.exp(-2 * dt);
      if (!p || p.tot) { g.partner = null; g.zaunAn = 0; g.phase += dt * 1.5 * g.seite; steuern(g, s.x + Math.cos(g.phase) * 250, s.y + Math.sin(g.phase) * 250, 270 * V.sektorTempo, 620, dt); ausweichen(g, dt, 900); g.a += dt * 5; if (sichtbar(g) && (g.feuerT -= dt) <= 0) { g.feuerT = 1.15 * druck(); const a = Math.atan2(s.y - g.y, s.x - g.x); for (const u of [-0.16, 0.16]) G.schuss(g.x, g.y, a + u, 270 * V.sektorTempo, { blau: true, von: g }); ton("feind"); } return; }
      g.a += winkelDiff(g.a, Math.atan2(p.y - g.y, p.x - g.x)) * annaeh(8, dt); if (!g.fuehrt && p.fuehrt) return; g.fuehrt = true; if (g.mx === undefined) { g.mx = (g.x + p.x) / 2; g.my = (g.y + p.y) / 2; }
      const dx = s.x - g.mx, dy = s.y - g.my, d = Math.hypot(dx, dy) || 1, v = (d > 70 ? 88 : 20) * V.sektorTempo, weit = klemme(Math.min(V.sicht.b, V.sicht.h) * 0.24, 130, 190); g.mx += dx / d * v * dt; g.my += dy / d * v * dt; g.dreh += 0.42 * g.seite * V.sektorTempo * dt;
      for (const [z, u] of [[g, 1], [p, -1]]) steuern(z, g.mx + Math.cos(g.dreh) * weit * u, g.my + Math.sin(g.dreh) * weit * u, 330, 900, dt);
      g.zaunT -= dt; if (g.zaunAn ? g.zaunT <= 0 : g.zaunT <= 0) { g.zaunAn = g.zaunAn ? 0 : 1; g.zaunT = g.zaunAn ? 2.9 : 1.7 * druck(); if (g.zaunAn) ton("zaun"); }
      if (g.zaunAn && !(g.starr > 0) && !(p.starr > 0)) { const S = V.s, ex = p.x - g.x, ey = p.y - g.y, l = ex * ex + ey * ey || 1, ab = (x, y) => { const t = klemme(((x - g.x) * ex + (y - g.y) * ey) / l, 0.06, 0.94); return Math.hypot(g.x + ex * t - x, g.y + ey * t - y); }; if (ab(S.x, S.y) < 5 + S.r * 0.62) V.schiffTreffer(1, S.x - Math.cos(g.dreh + Math.PI / 2) * 10, S.y - Math.sin(g.dreh + Math.PI / 2) * 10, "ein Laserzaun"); for (const b of V.brocken) if (!b.tot && ab(b.x, b.y) < b.r) V.schade(b, 5 * dt * (V.sektorLeben || 1), null, 0, "zaun"); }
    },
    echo(g, dt, s) {                                         // fliegt wie der Spieler: umkreist, springt aus der Schusslinie, schießt mit denselben Modulen
      const w = s.w, d = Math.hypot(s.x - g.x, s.y - g.y) || 1; g.phase += dt * 0.8 * g.seite; if (Math.random() < dt * 0.35) g.seite = -g.seite; const soll = w.form === "schrot" ? 170 : 250; g.sprungT = (g.sprungT || 0) - dt; g.sprungL = (g.sprungL || 2) - dt;
      if (g.sprungT > 0) { E.teil(g.x, g.y, 0, 0, 0, 0, 0.3, 24, 5, 1.2, 0.4, 2.6, 0, 0, 0, 0, 0, 0); } else { steuern(g, s.x + Math.cos(g.phase) * soll, s.y + Math.sin(g.phase) * soll, w.tempo * 0.98, 900, dt); ausweichen(g, dt, 1300); }
      if (g.sprungL <= 0 && (g.wut > 0.9 || V.kugeln.some(k => Math.hypot(k.x - g.x, k.y - g.y) < 90))) { g.sprungL = 1.9; g.sprungT = 0.2; const q = Math.atan2(s.y - g.y, s.x - g.x) + g.seite * 1.5; g.vx = Math.cos(q) * 950; g.vy = Math.sin(q) * 950; ton("sprung"); V.nach(0.2, () => { g.vx *= 0.35; g.vy *= 0.35; }); }
      g.wut *= Math.exp(-2.4 * dt); const a = V.vorhalt(g.x, g.y, g.vx, g.vy, s, 360), alt = g.a; g.a += winkelDiff(g.a, a) * annaeh(5.5, dt); g.roll += (klemme(-winkelDiff(alt, g.a) / Math.max(dt, 0.001) * 0.12, -0.9, 0.9) - g.roll) * annaeh(6, dt); g.schub = 1;
      if ((g.feuerT -= dt) <= 0) { g.stoss = (g.stoss || 0) + 1; g.feuerT = g.stoss % 9 === 0 ? 1.5 * druck() : 0.21; const n = Math.min(3, w.salve); for (let i = 0; i < n; i++) { const q = (i - (n - 1) / 2) * 12; G.schuss(g.x + Math.cos(g.a) * 20 - Math.sin(g.a) * q, g.y + Math.sin(g.a) * 20 + Math.cos(g.a) * q, g.a, 360, { art: "pfeil", violett: true, r: 5.5, von: g }); } if (w.faecher && g.stoss % 3 === 0) for (const q of [-1, 1]) G.schuss(g.x, g.y, g.a + q * 0.3, 340, { art: "pfeil", violett: true, r: 5.5, von: g }); ton("feind"); }
      if (!g.neu2 && g.leben < g.max * 0.5) { g.neu2 = true; g.seite = -g.seite; for (let i = 0; i < 18; i++) G.schuss(g.x, g.y, i / 18 * TAU, 230, { violett: true }); E.ring(g.x, g.y, 20, 220, 0.6, 1.4, 0.5, 3); ton("nova"); }
    }
  };
  // Ein Zaun rückt als Ganzes auf die andere Seite der Welt, sonst spannte sich der Laser quer durchs Bild
  G.ruecken = (g, h, einzeln) => {
    const p = g.partner; if (!p || p.tot) { einzeln(g); return; } if (!g.fuehrt) return; const s = V.s, mx = (g.x + p.x) / 2, my = (g.y + p.y) / 2, dx = mx - s.x > h ? -V.W : mx - s.x < -h ? V.W : 0, dy = my - s.y > h ? -V.W : my - s.y < -h ? V.W : 0;
    if (dx || dy) { for (const o of [g, p]) { o.x += dx; o.y += dy; } if (g.mx !== undefined) { g.mx += dx; g.my += dy; } }
  };
  G.schritt = dt => {
    const s = V.s, blind = V.licht > 0.4;                    // im Licht des Leuchtturms sehen sie nichts und schießen nicht
    for (const g of V.gegner) {
      if (g.tot) continue; g.t += dt; g.blitz = Math.max(0, g.blitz - dt * 7); g.klT -= dt; const f = g.frost || g.starr ? A.Waffen.tauen(g, dt) : 1; if (blind) g.feuerT = Math.max(g.feuerT, 0.5); if (!(g.starr > 0)) KOPF[g.art](g, dt * f, V.bilder.length && !s.tot ? A.Waffen.ziel(g) : s); g.x += g.vx * dt * f; g.y += g.vy * dt * f; if (g.tot || s.tot) continue;
      // Zusammenstoß mit dem Schiff
      const dx = s.x - g.x, dy = s.y - g.y, d = Math.hypot(dx, dy) || 1; if (d < g.r + s.r && !(g.schlupf > 0.4)) {
        if (s.ramme > 0 || (s.w.ramm && g.art === "drohne" && s.rammT <= 0 && s.sprungT <= 0)) { if (s.ramme <= 0) s.rammT = 0.5; if (g.klT <= 0) { g.klT = 0.3; A.Waffen.rammen(g, dx / d, dy / d); } continue; }
        if (s.sprungT > 0) { if (V.station && V.station.sprungTreffer) V.station.sprungTreffer(g); if (!s.sprungHits.has(g)) { s.sprungHits.add(g); G.schade(g, s.w.sprungSchaden * (V.sektorLeben || 1), Math.atan2(-dy, -dx), 2, "sprung"); } continue; }
        const getroffen = V.schiffTreffer(1, g.x, g.y, ARTEN[g.art].name); s.vx += dx / d * 170; s.vy += dy / d * 170; if (g.art === "drohne" || g.art === "mine") G.schade(g, 99, null, 0, "ramme"); else if (getroffen) G.schade(g, 4 * (V.sektorLeben || 1), Math.atan2(-dy, -dx), 3, "ramme");
      }
    }
    V.gegner = V.gegner.filter(g => !g.tot);
    // Schüsse der Gegner; Brocken fangen sie ab (Deckung nutzen!)
    for (const f of V.feind) {
      f.t -= dt; if (f.t <= 0) continue; f.x += f.vx * dt; f.y += f.vy * dt;
      if (f.sucht && !s.tot) { const a = Math.atan2(f.vy, f.vx), v = Math.hypot(f.vx, f.vy), n = a + klemme(winkelDiff(a, Math.atan2(s.y - f.y, s.x - f.x)), -1, 1) * f.sucht * dt; f.vx = Math.cos(n) * v; f.vy = Math.sin(n) * v; f.a = n; }
      const ab = Math.hypot(f.x - s.x, f.y - s.y) - f.r - s.r * 0.72; if (!s.tot && f.art !== "eis") { if (ab < 13) f.nah = true; else if (f.nah && ab > 20) { f.nah = false; V.haarscharf(f.x, f.y); } }
      if (!s.tot && s.sprungT <= 0 && ab < 0) { f.nah = false; if (s.ramme > 0 || (f.art !== "eis" && s.unver <= 0 && A.Waffen.abprallen(f))) { f.t = 0; continue; } if (s.unver <= 0) { if (V.schiffTreffer(1, f.x, f.y, f.art === "eis" ? "ein Eissplitter" : f.von && ARTEN[f.von.art] ? ARTEN[f.von.art].name : f.wer || "ein Schuss")) f.t = 0; } else if (f.art !== "eis") { f.t = 0; E.funken(f.x, f.y, 4, 120, 0.25, 0.8, 1.6, 3); } continue; }
      if (!f.geist) for (const b of V.brocken) if (!b.tot && b.ein > 0.6 && Math.hypot(f.x - b.x, f.y - b.y) < b.r * 0.9) { if (f.art === "eis") { if (f.t > 0.5) continue; V.schade(b, 0.5 * (V.sektorLeben || 1), f.a, 0.3, "eis"); } f.t = 0; E.funken(f.x, f.y, 4, 130, 0.25, f.art === "eis" ? 0.8 : 3, f.art === "eis" ? 1.8 : 0.8, f.art === "eis" ? 3 : 0.5); break; }
    }
    if (V.feind.length > 420) V.feind.splice(0, V.feind.length - 420); V.feind = V.feind.filter(f => f.t > 0);
    // Nachbilder fangen Schüsse ab
    for (const b of V.bilder) for (const f of V.feind) if (Math.hypot(f.x - b.x, f.y - b.y) < f.r + b.r) { f.t = 0; E.funken(f.x, f.y, 4, 120, 0.25, 0.6, 1.8, 3); }
    for (const l of V.strahlen) l.t += dt; V.strahlen = V.strahlen.filter(l => l.t < l.T);
  };
})(window.AST);
