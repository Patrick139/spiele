// welt.js — die Spielwelt: Schiff, Schüsse, Brocken, Kristalle, Fundstücke, die ersten Module. Rechnet nur, gezeichnet wird in zeichnen.js.
// Blitzwerfer, Strahllanze, Bienen, die neueren Module und die Verschmelzungen stehen in waffen.js (A.Waffen).
// Die Welt ist ein Ring in beide Richtungen (wer rechts hinausfliegt, kommt links wieder herein), aber die Kamera fliegt mit:
// Alle Dinge werden immer in die Nähe des Schiffs gerückt, deshalb sieht man nie eine Naht.
// Treffbares hat typ "b" (Brocken), "g" (Gegner, gegner.js) oder "k" (Teil eines Bosses, bosse.js) und die Felder x, y, vx, vy, r, leben.
"use strict";
(function (A) {
  const { TAU, klemme, zuf, ganz, winkelDiff, annaeh, Q } = A, E = A.Effekte, U = A.Ausbau;
  const RAD = { 4: 92, 3: 57, 2: 33, 1: 18 }, LEBEN = { 4: 15, 3: 6.5, 2: 2.6, 1: 1 }, MASSE = { 4: 20, 3: 8, 2: 3, 1: 1 }, PUNKTE = { 4: 5, 3: 10, 2: 20, 1: 40 };
  const HART = [1, 0.85, 1.05, 1.5, 3.2, 1.3, 2.2, 1.4, 1.15, 1.5];     // Leben je Gesteinssorte im Verhältnis zu Fels
  const V = A.Welt = { RAD, MASSE, W: 1900, sicht: { b: 1200, h: 800 }, kam: { x: 0, y: 0 } };
  const ton = (n, o) => { if (A.Ton) A.Ton.klang(n, o); }, ruettel = m => { if (A.ruettel) A.ruettel(m); };
  V.ton = ton;
  const tor = d => { const h = V.W / 2; return d > h ? d - V.W : d < -h ? d + V.W : d; };
  V.tor = tor;

  // ---------- Flug beginnen ----------
  // f: { bauart, lack, werft, module, schwer, rumpf, punkte, kristalle }
  V.neuerFlug = f => {
    V.flug = f; f.module = f.module || {}; V.punkte = f.punkte || 0; V.kristalle = f.kristalle || 0; V.zeit = 0; V.serie = 0; V.serieT = 0; V.besteSerie = f.besteSerie || 0; V.zerlegt = f.zerlegt || 0; V.zaehler = 0; V.sektor = null;
    const w = U.werte(f.bauart, f.werft, f.module, f.schwer);
    V.s = { x: 0, y: 0, vx: 0, vy: 0, a: Math.PI / 2, r: 14, roll: 0, nick: 0, w, rumpf: f.rumpf === undefined ? w.rumpfMax : Math.min(f.rumpf, w.rumpfMax), schild: w.schildMax, schildT: 0, unver: 1.5, sprungT: 0, sprungN: w.sprungMax, sprungLad: 0, sprungHits: null,
      nova: Math.max(w.novaStart, f.nova || 0), feuerT: 0, seite: 1, schub: 0, schuesse: 0, treffer: 0, ueber: 0, ziel: null, zielT: 0, trefferT: 9, trefferW: 0, schildLadet: 0, raketeT: 2, ersatz: w.ersatz && !f.ersatzWeg ? 1 : 0, tot: false, ruhe: 0, ri: [0, 1], ramme: 0, doppelt: 0, nervT: 0, rammT: 0, lad: 0, salven: 0, feuert: false, band: [[], []], bandT: 0 };
    V.leeren(); V.drohnenNeu();
  };
  V.leeren = () => { V.brocken = []; V.gegner = []; V.kugeln = []; V.feind = []; V.dinge = []; V.raketen = []; V.spur = []; V.novas = []; V.spaeter = []; V.boss = null; V.frachter = null; V.strahlen = []; V.warnungen = []; V.einsammeln = false; V.sogT = 0; V.harmlos = false; V.lupe = 1; V.lupeT = 0; V.dunkel = 0; V.dunkelZiel = 0; V.licht = 0; V.auftritt = 0; V.reflexT = 0; V.haufen = 0; V.haufenT = 0; V.haufenBis = 0; V.haufenK = 0; if (V.s) { V.s.band = [[], []]; V.s.ramme = 0; } A.Waffen.leeren(); };
  // Nach einem neuen Modul oder Einkauf: Zahlen neu rechnen, Gewonnenes sofort gutschreiben
  V.werteNeu = extraRumpf => {
    const s = V.s, f = V.flug, alt = s.w, w = U.werte(f.bauart, f.werft, f.module, f.schwer); s.w = w;
    s.rumpf = klemme(s.rumpf + Math.max(0, w.rumpfMax - alt.rumpfMax) + (extraRumpf || 0), 1, w.rumpfMax); s.schild = w.schildMax; s.sprungN = w.sprungMax; if (w.ersatz && !alt.ersatz) s.ersatz = 1; V.drohnenNeu();
  };
  V.drohnenNeu = () => { const n = V.s.w.drohnen; V.drohnen = V.drohnen && V.drohnen.length <= n ? V.drohnen : []; while (V.drohnen.length < n) V.drohnen.push({ x: V.s.x, y: V.s.y, a: 0, t: zuf(0, 0.4), blitz: 0 }); V.klingeW = V.klingeW || 0; };
  V.nach = (t, f) => V.spaeter.push({ t, f });
  V.mal = () => 1 + Math.min(9, Math.floor(V.serie / 7));
  V.punkteDazu = (n, x, y, gross) => { const p = Math.round(n * V.mal() * (V.sektorLeben ? 1 + (V.sektorNr || 0) * 0.25 : 1)); V.punkte += p; if (gross && x !== undefined) E.text("+" + p, x, y, gross === 2 ? 22 : 14, 1.6, 2, 2.6); return p; };

  // ---------- Ziele ----------
  V.jedesZiel = fn => { for (const b of V.brocken) if (!b.tot && b.ein > 0.5) fn(b); for (const g of V.gegner) if (!g.tot && !g.weg) fn(g); if (V.boss) for (const t of V.boss.teile) if (t.offen && !t.tot) fn(t); };
  V.bestesZiel = (x, y, a, weit, breit, alt, ausser) => {
    let best = null, bw = 1e9; const s = V.s;
    V.jedesZiel(o => {
      if (o.schutz || (ausser && ausser.has(o))) return; const dx = o.x - x, dy = o.y - y, d = Math.hypot(dx, dy) - o.r; if (d > weit) return;
      const wd = breit < 3.1 || a !== null ? Math.abs(winkelDiff(a || 0, Math.atan2(dy, dx))) : 0; if (wd > breit) return;
      if (o.art === "mine" && d < 120) return;
      let w = d + wd * 110 - (o.typ === "g" ? (o.art === "schirmer" ? 260 : 150) : o.typ === "k" ? 110 : o.art === 3 ? 50 : 0); const nah = -((o.vx - s.vx) * dx + (o.vy - s.vy) * dy) / (d + o.r + 1); w -= klemme(nah, -60, 220) * 0.6; if (o === alt) w -= 70;
      if (w < bw) { bw = w; best = o; }
    }); return best;
  };
  const vorhalt = (x, y, vx, vy, o, v) => { let t = Math.hypot(o.x - x, o.y - y) / v; for (let i = 0; i < 2; i++) t = Math.hypot(o.x + (o.vx - vx * 0.35) * t - x, o.y + (o.vy - vy * 0.35) * t - y) / v; t = Math.min(t, 1.2); return Math.atan2(o.y + (o.vy - vy * 0.35) * t - y, o.x + (o.vx - vx * 0.35) * t - x); };
  V.vorhalt = vorhalt;

  // ---------- Schiff ----------
  // e: Eingabe { fx, fy (Flugrichtung, Länge 0..1), zielAn, zx, zy (Zielrichtung), feuer, auto, dreh (-1..1), schub, klassisch, sprung, nova }
  function schiff(dt, e) {
    const s = V.s, w = s.w; if (s.tot) return;
    s.unver = Math.max(0, s.unver - dt); s.trefferT += dt; s.ueber = Math.max(0, s.ueber - dt); s.ruhe += dt; s.ramme = Math.max(0, s.ramme - dt); s.doppelt = Math.max(0, s.doppelt - dt); s.nervT = Math.max(0, s.nervT - dt); s.rammT = Math.max(0, s.rammT - dt);
    if (s.sprungN < w.sprungMax) { s.sprungLad += dt / w.sprungZeit; if (s.sprungLad >= 1) { s.sprungLad = 0; s.sprungN++; if (s.sprungN === w.sprungMax) ton("bereit"); } } else s.sprungLad = 0;
    if (s.schild < w.schildMax) { s.schildT += dt; if (s.schildT > w.schildPause + w.schildTakt) { s.schildT = w.schildPause; s.schild++; s.schildLadet = 1; ton("schildAuf"); } }
    s.schildLadet = Math.max(0, (s.schildLadet || 0) - dt * 1.6);

    // Fliegen
    const m = Math.min(1, Math.hypot(e.fx, e.fy)); let rx = 0, ry = 0, will = false;
    if (e.klassisch) { s.a += e.dreh * 4.9 * dt; if (e.schub) { rx = Math.cos(s.a); ry = Math.sin(s.a); will = true; } }
    else if (m > 0.12) { rx = e.fx; ry = e.fy; will = true; }
    if (will) s.ri = [rx / Math.hypot(rx, ry), ry / Math.hypot(rx, ry)];
    if (e.sprung && s.sprungN >= 1 && s.sprungT <= 0) {
      s.sprungN--; s.sprungT = 0.2; s.unver = Math.max(s.unver, 0.44); s.sprungHits = new Set(); let d = will ? s.ri : [Math.cos(s.a), Math.sin(s.a)]; if (V.station && V.station.sprungHilfe) d = V.station.sprungHilfe(d); s.sv = d; ton("sprung"); ruettel(18); E.ring(s.x, s.y, 10, 90, 0.35, 0.5, 1.2, 2.2); A.Grafik.druckwelle(s.x, s.y, 0.35, 800, 170); V.sprungZahl = (V.sprungZahl || 0) + 1; A.Waffen.beimSprung(s, w);
    }
    if (s.sprungT > 0) {
      s.sprungT -= dt; s.vx = s.sv[0] * 1180; s.vy = s.sv[1] * 1180; E.teil(s.x, s.y, 0, -s.vx * 0.05, -s.vy * 0.05, 0, 0.32, 26, 6, 0.4, 1.1, 2.4, 0, 0, 0, 0, 0, 0); if (s.sprungT <= 0) { s.vx = s.sv[0] * w.tempo * 1.25; s.vy = s.sv[1] * w.tempo * 1.25; A.Waffen.nachSprung(s, w); }
    } else {
      const tempo = w.tempo * (s.ueber > 0 ? 1.12 : 1) * (s.ramme > 0 ? 1.22 : 1) * (s.schwung > 0 ? 1.35 : 1); s.schwung = Math.max(0, (s.schwung || 0) - dt);
      if (e.klassisch) { if (will) { s.vx += rx * w.kraft * 0.5 * dt; s.vy += ry * w.kraft * 0.5 * dt; } const b = Math.exp(-(will ? 0.35 : 0.5) * dt); s.vx *= b; s.vy *= b; }
      else if (will) { const dx = rx * tempo - s.vx, dy = ry * tempo - s.vy, l = Math.hypot(dx, dy); if (l > 0.01) { const a = Math.min(l * 6, w.kraft) * dt; s.vx += dx / l * Math.min(a, l); s.vy += dy / l * Math.min(a, l); } }
      else { const b = Math.exp(-0.75 * dt); s.vx *= b; s.vy *= b; }
      const v = Math.hypot(s.vx, s.vy); if (v > tempo) { const k = Math.max(tempo / v, 1 - 3.2 * dt); s.vx *= k; s.vy *= k; }
    }
    s.schub += ((s.sprungT > 0 ? 1.6 : will ? 0.45 + 0.55 * m : 0) - s.schub) * annaeh(12, dt);
    for (const b of V.brocken) if (b.art === 6 && b.ein > 0.5) { const dx = b.x - s.x, dy = b.y - s.y, d = Math.hypot(dx, dy), g = 260 + b.r * 2.2; if (d < g) { const k = b.r * 5.2 * (1 - d / g) * dt / d; s.vx += dx * k; s.vy += dy * k; } }
    s.x += s.vx * dt; s.y += s.vy * dt;

    // Zielen und schießen
    const alt = s.a; let feuer = !!e.feuer, soll = null; s.zielT -= dt;
    if (e.klassisch) { const z = V.bestesZiel(s.x, s.y, s.a, w.v * w.weit * 0.95, 0.16, s.ziel); s.ziel = z; feuer = feuer || (e.auto && !!z); s.schussA = z ? s.a + klemme(winkelDiff(s.a, vorhalt(s.x, s.y, s.vx, s.vy, z, w.v)), -0.14, 0.14) : s.a; }
    else {
      const reich = w.v * w.weit * 0.98;
      if (e.zielAn) {                                        // von Hand: am Handy und mit dem Controller hilft das Schiff ein wenig mit
        soll = Math.atan2(e.zy, e.zx); if (e.hilfe) { const z = V.bestesZiel(s.x, s.y, soll, reich, e.hilfe, s.ziel); s.ziel = z; if (z) soll = vorhalt(s.x, s.y, s.vx, s.vy, z, w.v); } else s.ziel = null;
        feuer = feuer || !!e.auto;
      } else if (e.auto) {
        if (s.zielT <= 0 || !s.ziel || s.ziel.tot || s.ziel.weg) { s.ziel = V.bestesZiel(s.x, s.y, s.a, reich, 9, s.ziel); s.zielT = 0.12; }
        if (s.ziel) { const d = Math.hypot(s.ziel.x - s.x, s.ziel.y - s.y) - s.ziel.r; if (d > reich) s.ziel = null; else { soll = vorhalt(s.x, s.y, s.vx, s.vy, s.ziel, w.v); if (Math.abs(winkelDiff(s.a, soll)) < 0.22) feuer = true; } }
        if (!s.ziel && will) soll = Math.atan2(ry, rx);
      } else if (will) { soll = Math.atan2(ry, rx); s.ziel = null; }
      if (soll !== null) { const d = winkelDiff(s.a, soll); s.a += klemme(d * annaeh(20, dt), -15 * dt, 15 * dt); s.schussA = Math.abs(d) < 0.25 ? soll : s.a; } else s.schussA = s.a;
    }
    const dreh = winkelDiff(alt, s.a) / Math.max(dt, 0.001), quer = -Math.sin(s.a) * s.vx + Math.cos(s.a) * s.vy;
    s.roll += (klemme(-dreh * 0.09 - quer * 0.0016, -0.95, 0.95) - s.roll) * annaeh(7, dt); s.nick += (klemme((Math.cos(s.a) * s.vx + Math.sin(s.a) * s.vy) * 0.0003, -0.12, 0.12) - s.nick) * annaeh(5, dt);
    s.feuerT -= dt; s.muend = Math.max(0, (s.muend || 0) - dt * 9);
    s.feuert = feuer && !V.schweigen; if (s.feuert) { const takt = w.takt * V.schnell(s, w); let k = 0; while (s.feuerT <= 0 && k++ < 3) { s.feuerT += 1 / takt; feuern(s, w); } s.lad = klemme(1 - s.feuerT * takt, 0, 1); } else { if (s.feuerT < 0) s.feuerT = 0; s.lad = Math.max(0, s.lad - dt * 3); }
    // Triebwerk: Glut und Spur
    if (s.schub > 0.25) {
      const c = Math.cos(s.a), si = Math.sin(s.a), T = A.Zeichnen ? A.Zeichnen.duese(w.bauart) : [-26, 9];
      for (const q of [-1, 1]) { const x = s.x + c * T[0] - si * T[1] * q, y = s.y + si * T[0] + c * T[1] * q, v = zuf(120, 230) * s.schub; E.teil(x, y, 0, s.vx * 0.3 - c * v + zuf(-16, 16), s.vy * 0.3 - si * v + zuf(-16, 16), 0, zuf(0.12, 0.26), 8.5 * s.schub, 1.5, 0.5 * s.schub, 1.3 * s.schub, 3 * s.schub, 0, 0, 0, 0, 2, 0); }
      if (w.spur) { s.spurT = (s.spurT || 0) - dt; if (s.spurT <= 0) { s.spurT = 0.045; V.spur.push({ x: s.x + c * T[0] * 1.3, y: s.y + si * T[0] * 1.3, t: 0, T: 0.8 + 0.5 * w.spur, k: w.spur }); } }
    }
    baender(s, w, dt);
    if (e.nova && s.nova >= 1) V.novaZuenden();
  }

  // Wie viel schneller als sonst die Waffe gerade schießt: Serie, Überladung, Nervenkitzel, Licht des Leuchtturms
  V.schnell = (s, w) => (1 + w.rausch * (V.mal() - 1) / 9) * (s.ueber > 0 ? 1.7 : 1) * (s.nervT > 0 ? 1 + 0.25 * w.nerven : 1) * (V.licht > 0.45 ? 1.4 : 1);
  // Leuchtbänder hinter den Triebwerken: die letzten Orte der beiden Düsen
  function baender(s, w, dt) {
    s.bandT -= dt; if (s.bandT > 0) return; s.bandT = 0.022; const T = A.Zeichnen.duese(w.bauart), c = Math.cos(s.a), si = Math.sin(s.a);
    [-1, 1].forEach((q, i) => { const b = s.band[i]; b.push([s.x + c * T[0] - si * T[1] * q, s.y + si * T[0] + c * T[1] * q, s.schub]); if (b.length > 17) b.shift(); });
  }

  V.novaZuenden = gratis => {
    const s = V.s, w = s.w; if (!gratis) s.nova = 0; s.unver = Math.max(s.unver, 0.9); V.novas.push({ x: s.x, y: s.y, r: 20, max: w.novaWeit, d: w.novaSchaden, hits: new Set() });
    E.blitzlicht(s.x, s.y, 260, 0.4, 3, 6, 9); E.licht(s.x, s.y, 80, 1100, 0.8, 4, 8, 12); A.Grafik.druckwelle(s.x, s.y, 1.5, 1150, w.novaWeit * 1.15); E.stoss(0.75); ton("nova"); ruettel([30, 30, 90]); V.lupe = 0.35; V.lupeT = 0.28; V.blende = 0.35;
  };

  // ---------- Schießen ----------
  V.kugel = (x, y, a, v, d, o) => { const s = V.s, w = s.w; const k = Object.assign({ x, y, vx: Math.cos(a) * v + s.vx * 0.35, vy: Math.sin(a) * v + s.vy * 0.35, t: w.weit * zuf(0.94, 1.04), d, r: 5 * w.dicke, durch: w.durch, prall: w.prall, ziel: w.ziel, hits: null, form: w.form, brand: false }, o); V.kugeln.push(k); return k; };
  // Eine Salve; q: von wo (Schiff oder Doppelgänger: x, y), a: Richtung, k: Anteil am Schaden
  V.salve = (q, a, w, k, brand) => {
    const s = V.s, c = Math.cos(a), si = Math.sin(a), d = w.schaden * w.jeSchuss * k, ab = (u, vor) => [q.x + c * vor - si * u, q.y + si * vor + c * u], eigen = A.Waffen.FEUER[w.form];
    if (eigen) { eigen(q, a, w, k, brand); return; }
    if (w.form === "schrot") {
      const n = 6 + (w.salve - 1) * 3; for (let i = 0; i < n; i++) { const [x, y] = ab(zuf(-7, 7), 24); V.kugel(x, y, a + (i / (n - 1) - 0.5) * 0.52 + zuf(-0.03, 0.03), w.v * zuf(0.82, 1.1), w.schaden * (w.salve > 1 ? 0.86 : 1) * k, { brand: brand && i % 3 === 1, r: 4.4 * w.dicke }); }
    } else {
      if (q === s) s.seite = -s.seite; for (let i = 0; i < w.salve; i++) { const [x, y] = ab(w.salve === 1 ? s.seite * 9.5 : (i - (w.salve - 1) / 2) * 12, 22); V.kugel(x, y, a + (w.form === "nadel" ? zuf(-0.045, 0.045) : 0), w.v, d, { brand: brand && i === 0 }); }
    }
    for (let j = 1; j <= w.faecher; j++) for (const u of [-1, 1]) { const [x, y] = ab(u * 8, 14); V.kugel(x, y, a + u * (0.1 + 0.15 * j), w.v * 0.95, w.schaden * (w.form === "schrot" ? 0.9 : 0.5) * k, {}); }
    for (let j = 0; j < w.heck; j++) { const [x, y] = ab(w.heck === 1 ? 0 : (j - 0.5) * 16, -22); V.kugel(x, y, a + Math.PI, w.v * 0.95, w.schaden * (w.form === "schrot" ? 1.6 : 0.8) * k, {}); }
  };
  function feuern(s, w) {
    const a = s.schussA === undefined ? s.a : s.schussA, brand = w.brand && ++s.schuesse % (w.form === "lanze" ? [0, 4, 3, 2] : [0, 6, 4, 3])[w.brand] === 0; s.muend = 1; V.salve(s, a, w, 1, brand);
    if (w.form === "schrot") { s.vx -= Math.cos(a) * 46; s.vy -= Math.sin(a) * 46; E.stoss(0.05); }
    A.Waffen.beiSalve(s, a, w); ton("schuss", { form: w.form, ueber: s.ueber > 0 });
  }

  // Schaden an irgendeinem Ziel; a = Richtung, aus der Kraft kommt; Rückgabe true, wenn es zerstört ist
  V.schade = (o, d, a, stoss, quelle) => {
    if (o.tot) return false; o.blitz = 1; if (o.starr > 0) d *= 1.6;
    if (o.typ === "b") {
      if (V.alleMuerbe) d *= 3; o.leben -= d; const k = (stoss || 0) * 900 / (o.r * o.r) * (o.art === 4 ? 0.3 : 1); if (a !== null && a !== undefined) { o.vx += Math.cos(a) * k * 10; o.vy += Math.sin(a) * k * 10; }
      if (o.leben <= 0) { V.brockenWeg(o, quelle); return true; } return false;
    }
    if (o.typ === "g") return A.Gegner.schade(o, d, a, stoss, quelle);
    return V.boss ? V.boss.schade(o, d, a, quelle) : false;
  };
  // Stärke dessen, was Module an die Waffe hängen. Die Lanze sticht selten und hart zu; ihr voller Wert würde Raketen und Splitter vervielfachen.
  const neben = (w, mind, lanze) => w.form === "lanze" ? w.grund * lanze : Math.max(w.schaden, w.grund * mind);
  V.flaeche = (x, y, r, d, quelle, ausser) => { const L = []; V.jedesZiel(o => { if (o !== ausser && Math.hypot(o.x - x, o.y - y) < r + o.r * 0.8) L.push(o); }); for (const o of L) V.schade(o, d * (1 - 0.45 * klemme((Math.hypot(o.x - x, o.y - y) - o.r) / r, 0, 1)), Math.atan2(o.y - y, o.x - x), 1.5, quelle); return L.length; };

  // Ein Treffer mit allem, was die eingebauten Module daran hängen (auch für Blitzwerfer, Lanze und Bienen)
  V.treffer = (o, d, x, y, a, brand, stoss) => {
    const w = V.s.w; E.treffer(x, y, a, o.typ === "b" ? o.art : -1, d > 1.4); if (w.frost) A.Waffen.kuehlen(o, [0, 0.17, 0.24, 0.33][w.frost] * Math.min(2.6, d / w.grund)); V.schade(o, d * (V.s.ueber > 0 ? 1.25 : 1), a, stoss, "schuss"); if (o.typ !== "b" || o.r > 20) ton("treffer", { r: o.r, art: o.typ === "b" ? o.art : -1 });
    if (brand) { E.explosion(x, y, 46 + 6 * w.brand, [4.5, 1.6, 0.4]); ton("knall", { r: 40 }); V.flaeche(x, y, 74 + 10 * w.brand, neben(w, 0.7, 3.2) * 2.4, "brand", o); }
    if (w.blitz && ++V.s.treffer % (w.form === "lanze" ? 2 : 4) === 0) V.kettenblitz(o, w.blitz + 1, neben(w, 0.7, 1.7) * 1.5);
  };
  function kugelTrifft(k, o, x, y) {
    const w = V.s.w, a = Math.atan2(k.vy, k.vx); if (!k.hits) k.hits = new Set(); k.hits.add(o);
    if (o.panzer) { E.abprall(x, y, a + Math.PI); ton("abprall"); k.t = 0; return; }
    V.treffer(o, k.d, x, y, a, k.brand, w.stoss * k.d);
    if (k.durch > 0) { k.durch--; k.d *= 0.85; return; }
    if (k.prall > 0) { const z = V.bestesZiel(x, y, null, 330, 9, null, k.hits); if (z) { const v = Math.hypot(k.vx, k.vy), b = vorhalt(x, y, 0, 0, z, v); k.x = k.px = x; k.y = k.py = y; k.vx = Math.cos(b) * v; k.vy = Math.sin(b) * v; k.t = Math.max(k.t, 0.42); k.prall--; k.d *= 0.85; return; } }
    k.t = 0;
  }
  V.kettenblitz = (von, n, d) => {
    let x = von.x, y = von.y; const weg = new Set([von]); for (let i = 0; i < n; i++) { const z = V.bestesZiel(x, y, null, 210, 9, null, weg); if (!z) break; weg.add(z); E.bogen(x, y, z.x, z.y, 1.6, 2.2, 5, 0.24, 1.8); E.licht(z.x, z.y, 20, 180, 0.2, 1, 1.6, 4); V.schade(z, d, Math.atan2(z.y - y, z.x - x), 0.4, "blitz"); x = z.x; y = z.y; }
    if (weg.size > 1) ton("blitz");
  };
  function kugeln(dt) {
    const L = V.kugeln, schwer = V.brocken.filter(b => b.art === 6 && b.ein > 0.5);
    for (const k of L) {
      k.t -= dt; if (k.t <= 0) continue; k.px = k.x; k.py = k.y;
      if (k.ziel) { const a = Math.atan2(k.vy, k.vx); if (!k.z || k.z.tot || (k.zT -= dt) <= 0) { k.z = V.bestesZiel(k.x, k.y, a, 300, 0.9, k.z, k.hits); k.zT = 0.1; } if (k.z) { const v = Math.hypot(k.vx, k.vy), d = klemme(winkelDiff(a, Math.atan2(k.z.y - k.y, k.z.x - k.x)), -1, 1) * k.ziel * 3.4 * dt; k.vx = Math.cos(a + d) * v; k.vy = Math.sin(a + d) * v; } }
      for (const b of schwer) { const dx = b.x - k.x, dy = b.y - k.y, d = Math.hypot(dx, dy); if (d < 260) { const g = b.r * 16 * (1 - d / 260) * dt / d; k.vx += dx * g; k.vy += dy * g; } }
      k.x += k.vx * dt; k.y += k.vy * dt;
      // Strecke dieses Schritts gegen alle Kreise prüfen (nächster Treffer zuerst)
      let n = 0; while (k.t > 0 && n++ < 3) {
        const dx = k.x - k.px, dy = k.y - k.py, l2 = dx * dx + dy * dy || 1; let bt = 2, bo = null;
        const pruefe = o => { if (k.hits && k.hits.has(o)) return; const ox = tor(o.x - k.px), oy = tor(o.y - k.py), r = o.r * 0.97 + k.r; let t = klemme((ox * dx + oy * dy) / l2, 0, 1); const qx = ox - dx * t, qy = oy - dy * t, q = qx * qx + qy * qy; if (q > r * r) return; t = Math.max(0, t - Math.sqrt(r * r - q) / Math.sqrt(l2)); if (t < bt) { bt = t; bo = o; } };
        for (const b of V.brocken) if (!b.tot && b.ein > 0.4) pruefe(b);
        for (const g of V.gegner) if (!g.tot && !g.weg) pruefe(g);
        if (V.boss) for (const t of V.boss.teile) if (!t.tot && !t.durchlass) pruefe(t);
        if (!bo) break; kugelTrifft(k, bo, k.px + dx * bt, k.py + dy * bt); if (k.px === k.x) break;
      }
    }
    V.kugeln = L.filter(k => k.t > 0);
  }

  // ---------- Brocken ----------
  V.brockenNeu = (x, y, gr, art, o) => {
    const t = (V.sektorTempo || 1), v = { 4: zuf(48, 80), 3: zuf(72, 126), 2: zuf(105, 172), 1: zuf(140, 225) }[gr] * t, a = zuf(0, TAU), lb = LEBEN[gr] * HART[art] * (V.sektorLeben || 1), dr = { 4: 0.35, 3: 0.6, 2: 1.1, 1: 1.9 }[gr];
    const b = Object.assign({ typ: "b", x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, gr, art, r: RAD[gr] * zuf(0.93, 1.07), leben: lb, max: lb, q: Q.zufall([0, 0, 0, 1]), wx: zuf(-dr, dr), wy: zuf(-dr, dr), wz: zuf(-dr, dr), form: gr === 1 ? ganz(0, 2) : ganz(0, 5), saat: Math.random(), blitz: 0, ein: 1, tot: false, klT: 0 }, o);
    if (!o || o.leben === undefined) b.max = b.leben; V.brocken.push(b); return b;
  };
  // Platz knapp außerhalb des Bildes
  V.aussen = r => {
    const s = V.s, b = V.sicht.b / 2 + r + 26, h = V.sicht.h / 2 + r + 26, g = V.W / 2 - 4; const seite = Math.random() < V.sicht.h / (V.sicht.h + V.sicht.b) ? 0 : 1, vz = Math.random() < 0.5 ? -1 : 1;
    const x = V.kam.x + (seite === 0 ? vz * b : zuf(-b, b)), y = V.kam.y + (seite === 1 ? vz * h : zuf(-h, h)); return [klemme(x, s.x - g, s.x + g), klemme(y, s.y - g, s.y + g)];
  };
  V.brockenVonAussen = (gr, art, o) => {
    let p; for (let i = 0; i < 12; i++) { p = V.aussen(RAD[gr]); if (!V.brocken.some(b => Math.hypot(tor(b.x - p[0]), tor(b.y - p[1])) < b.r + RAD[gr])) break; }
    const b = V.brockenNeu(p[0], p[1], gr, art, o), a = Math.atan2(V.s.y + zuf(-230, 230) - b.y, V.s.x + zuf(-230, 230) - b.x), v = Math.hypot(b.vx, b.vy); b.vx = Math.cos(a) * v; b.vy = Math.sin(a) * v; return b;
  };
  // Komet: kündigt sich mit einem Strich an und schießt dann quer durchs Bild
  V.komet = art => {
    const s = V.s, a = zuf(0, TAU), q = zuf(-110, 110), zx = s.x + s.vx * 0.9 - Math.sin(a) * q, zy = s.y + s.vy * 0.9 + Math.cos(a) * q, d = Math.hypot(V.sicht.b, V.sicht.h) / 2 + 150, w = { x: zx - Math.cos(a) * d, y: zy - Math.sin(a) * d, a, t: 0, T: 1.15 }; V.warnungen.push(w); ton("peilen");
    V.nach(w.T, () => { if (V.einsammeln || V.s.tot) return; const v = 640, b = V.brockenNeu(w.x, w.y, 3, art, { komet: true, vx: Math.cos(a) * v, vy: Math.sin(a) * v }); b.r = 40; b.leben = b.max = 5 * (V.sektorLeben || 1); b.wx = b.wy = 3; b.kT = (d * 2 + 260) / v; ton("rakete"); });
  };
  V.sorte = arten => { let s = arten.reduce((a, b) => a + b[1], 0) * Math.random(); for (const [k, g] of arten) if ((s -= g) <= 0) return k; return arten[0][0]; };

  V.brockenWeg = (o, quelle) => {
    o.tot = true; const s = V.s, art = o.art, teile = []; E.brockenWeg(o.x, o.y, o.r, art, o.vx, o.vy); ton("bruch", { gr: o.gr, art });
    if (quelle !== "ende" && quelle !== "boss") V.haufenDazu(); V.serie++; V.serieT = 2.7; V.besteSerie = Math.max(V.besteSerie, V.serie); V.zerlegt++; if (V.serie % 7 === 0 && V.serie <= 63 && (V.mal() > (V.malN || 0) || V.zeit - (V.malT || -9) > 9)) { V.malN = V.mal(); V.malT = V.zeit; E.text("×" + V.mal(), s.x, s.y + 62, 24, 3.2, 2, 0.5); ton("serie", { n: V.mal() }); }
    V.punkteDazu(PUNKTE[o.gr] * (art === 3 ? 3 : art === 4 || art === 6 ? 2 : art === 9 ? 1.5 : 1), o.x, o.y, art === 3 && o.gr > 1 ? 1 : 0); s.nova = Math.min(1, s.nova + [0, 0.006, 0.009, 0.014, 0.03][o.gr] * s.w.novaTempo * (art === 5 ? 3 : 1));
    if (o.gr === 4) teile.push(3, 3, 2, 2); else if (o.gr === 3) teile.push(2, 2, Math.random() < 0.5 ? 2 : 1); else if (o.gr === 2) { teile.push(1, 1); if (Math.random() < 0.35) teile.push(1); }
    const w0 = zuf(0, TAU); teile.forEach((g, i) => { const a = w0 + i / teile.length * TAU + zuf(-0.3, 0.3), v = zuf(45, 110) * (V.sektorTempo || 1), b = V.brockenNeu(o.x + Math.cos(a) * o.r * 0.45, o.y + Math.sin(a) * o.r * 0.45, g, V.kindSorte ? V.kindSorte(art) : art === 9 ? (i ? 0 : 5) : art, { schutz: false }); b.vx = o.vx * 0.55 + Math.cos(a) * v; b.vy = o.vy * 0.55 + Math.sin(a) * v; b.ein = 1; b.frisch = 1; });      // aus der Geode kommt Kristallgestein und taube Schale
    // Kristalle und Fundstücke
    let n = [0, Math.random() < 0.3 ? 1 : 0, 1, Math.random() < 0.6 ? 2 : 1, 4][o.gr] * (o.komet ? 4 : 1) * (art === 3 ? 4 : art === 5 ? 3 : art === 6 ? 3 : art === 9 ? 2 : 1); V.kristallregen(o.x, o.y, n, o.vx * 0.4, o.vy * 0.4);
    if (o.gr < 4 && Math.random() < 0.011) V.fundstueck(o.x, o.y);
    // Eigenheiten der Sorten
    if (art === 1 && o.gr >= 2) for (let i = 0; i < o.gr * 2 + 1; i++) { const a = zuf(0, TAU), v = zuf(260, 400); V.feind.push({ x: o.x + Math.cos(a) * o.r * 0.5, y: o.y + Math.sin(a) * o.r * 0.5, vx: o.vx + Math.cos(a) * v, vy: o.vy + Math.sin(a) * v, r: 6, t: 0.62, art: "eis", a }); }
    if (art === 2 && o.gr >= 2) { const x = o.x, y = o.y, vx = o.vx * 0.3, vy = o.vy * 0.3, r = o.r * 2.05 + 18; E.licht(x, y, 30, r * 2.4, 0.3, 5, 1.5, 0.3); V.nach(0.24, () => { const px = x + vx * 0.24, py = y + vy * 0.24; E.explosion(px, py, r * 0.62); ton("knall", { r }); V.flaeche(px, py, r, 4.2 * (V.sektorLeben || 1), "magma"); if (Math.hypot(s.x - px, s.y - py) < r * 0.8 + 8) V.schiffTreffer(1, px, py, "eine Magma-Explosion"); }); }
    if (art === 6 && o.gr >= 2) { const x = o.x, y = o.y, r = o.r * 3.4; A.Grafik.druckwelle(x, y, -0.7, 700, r); for (const b of V.brocken) if (!b.tot && b !== o) { const dx = x - b.x, dy = y - b.y, d = Math.hypot(dx, dy); if (d < r && d > 1) { b.vx += dx / d * 210; b.vy += dy / d * 210; } } ton("sog"); }
    if (art === 7 && o.gr >= 2) for (let i = 0; i < o.gr; i++) A.Gegner.neu("drohne", o.x + zuf(-14, 14), o.y + zuf(-14, 14), { schlupf: 1 });
    if (art === 8 && o.gr >= 2) { const x = o.x, y = o.y, r = o.r * 1.5 + 95; E.licht(x, y, 40, r * 2, 0.3, 0.8, 1.8, 4.4); V.nach(0.2, () => {      // entlädt sich auf die nächsten drei, auch auf das Schiff
      const L = []; V.jedesZiel(z => { const d = Math.hypot(z.x - x, z.y - y) - z.r; if (d < r) L.push([d, z]); }); L.sort((a, b) => a[0] - b[0]); L.length = Math.min(L.length, 3); for (const [, z] of L) { E.bogen(x, y, z.x, z.y, 0.8, 1.8, 4.8, 0.26, 1.7); V.schade(z, 3.4 * (V.sektorLeben || 1), Math.atan2(z.y - y, z.x - x), 0.4, "ladung"); }
      const d = Math.hypot(s.x - x, s.y - y); if (d < r * 0.72 && !s.tot) { E.bogen(x, y, s.x, s.y, 1.4, 2.4, 5, 0.3, 2.2); V.schiffTreffer(1, x, y, "eine Entladung"); } if (L.length || d < r) ton("entladung"); }); }
    if (o.starr > 0 || o.frost > 0.6) A.Waffen.eisbruch(o);
    // Splitterhagel
    if (s.w.hagel && quelle !== "hagel" && o.gr >= 1) for (let i = 0; i < s.w.hagel + 2; i++) { const a = i / (s.w.hagel + 2) * TAU + zuf(-0.4, 0.4); V.kugel(o.x + Math.cos(a) * o.r * 0.6, o.y + Math.sin(a) * o.r * 0.6, a, 520, neben(s.w, 0, 1) * 0.55, { form: "splitter", t: 0.3, durch: 0, prall: 0, ziel: 0, r: 4, hits: new Set([o]), hagel: true }); }
    if (V.station && V.station.brockenWeg) V.station.brockenWeg(o, quelle);
  };

  function brocken(dt) {
    const L = V.brocken, s = V.s;
    for (const b of L) {
      const f = b.frost || b.starr ? A.Waffen.tauen(b, dt) : 1; b.x += b.vx * dt * f; b.y += b.vy * dt * f; b.blitz = Math.max(0, b.blitz - dt * 7); b.klT -= dt; if (b.ein < 1) b.ein = Math.min(1, b.ein + dt * 1.8); if (b.frisch) b.frisch = Math.max(0, b.frisch - dt * 0.8); Q.weiter(b.q, b.wx, b.wy, b.wz, dt * f);
      if (b.komet) { if ((b.kT -= dt) <= 0) b.tot = true; if (Math.random() < dt * 90) { const f = E.GESTEIN[b.art][3]; E.teil(b.x + zuf(-22, 22), b.y + zuf(-22, 22), 0, b.vx * 0.12 + zuf(-24, 24), b.vy * 0.12 + zuf(-24, 24), 0, zuf(0.5, 0.95), zuf(16, 30), 4, f[0] * 0.4, f[1] * 0.4, f[2] * 0.4, 0, 0, 0, 0, 0.6, 0); } continue; } const v = Math.hypot(b.vx, b.vy), mx = 330; if (v > mx) { b.vx *= mx / v; b.vy *= mx / v; }
    }
    // Brocken prallen aneinander ab
    for (let i = 0; i < L.length; i++) { const a = L[i]; if (a.tot || a.ein < 0.5 || a.komet) continue; for (let j = i + 1; j < L.length; j++) {
      const b = L[j]; if (b.tot || b.ein < 0.5 || b.komet) continue; const dx = tor(b.x - a.x), r = (a.r + b.r) * 0.93; if (dx > r || dx < -r) continue; const dy = tor(b.y - a.y); if (dy > r || dy < -r) continue; const d2 = dx * dx + dy * dy; if (d2 > r * r || d2 < 0.01) continue;
      const d = Math.sqrt(d2), nx = dx / d, ny = dy / d, ma = a.r * a.r * (a.art === 4 ? 3 : 1), mb = b.r * b.r * (b.art === 4 ? 3 : 1), u = r - d; a.x -= nx * u * mb / (ma + mb); a.y -= ny * u * mb / (ma + mb); b.x += nx * u * ma / (ma + mb); b.y += ny * u * ma / (ma + mb);
      const rel = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny; if (rel < 0) { const k = -1.86 * rel / (1 / ma + 1 / mb); a.vx -= nx * k / ma; a.vy -= ny * k / ma; b.vx += nx * k / mb; b.vy += ny * k / mb; if (rel < -110 && Math.random() < 0.5) E.funken(a.x + nx * a.r, a.y + ny * a.r, 4, 120, 0.3, 1.6, 1.2, 0.8); }
    } }
    // Zusammenstoß mit dem Schiff
    if (!s.tot) for (const b of L) {
      if (b.tot || b.ein < 0.8) continue; const dx = s.x - b.x, dy = s.y - b.y, r = b.r * 0.92 + s.r, d2 = dx * dx + dy * dy; if (d2 > r * r) {      // knapp vorbei? zählt, sobald der Brocken wieder weiter weg ist
        if (b.nah !== undefined || d2 < (r + 15) * (r + 15)) { if (d2 < (r + 15) * (r + 15)) { if (!b.nah) b.nah = 1; } else if (d2 > (r + 24) * (r + 24)) { if (b.nah === 1 && Math.hypot(b.vx - s.vx, b.vy - s.vy) > 150) V.haarscharf(b.x, b.y); b.nah = undefined; } } continue; }
      b.nah = 2; const d = Math.sqrt(d2) || 1, nx = dx / d, ny = dy / d;
      if (s.ramme > 0 && !b.schutz || (s.w.ramm && b.gr <= s.w.ramm && !b.komet && s.rammT <= 0 && s.sprungT <= 0)) { if (s.ramme <= 0) s.rammT = s.w.ramm > 1 ? 0.55 : 0.85; A.Waffen.rammen(b, nx, ny); continue; }
      if (s.sprungT > 0 || (s.sprungHits && s.unver > 0 && s.sprungT > -0.2 && s.sprungHits.has(b))) { if (V.station && V.station.sprungTreffer) V.station.sprungTreffer(b); if (!b.tot && !s.sprungHits.has(b)) { s.sprungHits.add(b); V.schade(b, s.w.sprungSchaden, Math.atan2(-ny, -nx), 2, "sprung"); E.treffer(b.x + nx * b.r, b.y + ny * b.r, 0, b.art, true); } continue; }
      s.x += nx * (r - d) * 0.6; s.y += ny * (r - d) * 0.6; const rel = (s.vx - b.vx) * nx + (s.vy - b.vy) * ny; if (rel < 0) { s.vx -= nx * rel * 1.5; s.vy -= ny * rel * 1.5; b.vx += nx * rel * 0.4 * (s.r * s.r * 9) / (b.r * b.r + 200); b.vy += ny * rel * 0.4 * (s.r * s.r * 9) / (b.r * b.r + 200); }
      if (s.unver <= 0 && !V.harmlos && !b.schutz) { V.schiffTreffer(1, b.x, b.y, b.komet ? "ein Komet" : "ein Brocken"); V.schade(b, 5 * (V.sektorLeben || 1), Math.atan2(-ny, -nx), 1, "ramme"); }
    }
    V.brocken = V.brocken.filter(b => !b.tot);
  }

  // ---------- Das Schiff wird getroffen ----------
  V.schiffTreffer = (n, x, y, was) => {
    const s = V.s; if (s.tot || s.unver > 0 || s.sprungT > 0 || s.ramme > 0 || V.unverwundbar) return false; const a = Math.atan2(y - s.y, x - s.x); s.trefferT = 0; s.trefferW = a; s.schildT = 0; V.serie = Math.floor(V.serie / 2); V.serieT = 1.5; V.getroffen = (V.getroffen || 0) + 1;
    s.unver = V.flug.schwer === 0 ? 1.5 : 1.05;
    if (s.schild >= 1) { s.schild = Math.max(0, s.schild - n); s.schildTreffer = true; ton("schildTreffer"); ruettel(35); E.stoss(0.28); E.funken(s.x + Math.cos(a) * 26, s.y + Math.sin(a) * 26, 14, 260, 0.4, 0.6, 1.8, 3.4, a, 1); E.licht(s.x, s.y, 30, 260, 0.3, 0.6, 1.8, 3.6); if (s.schild < 1) ton("schildWeg"); if (s.w.bollwerk) A.Waffen.stosswelle(s); }
    else {
      s.schildTreffer = false; s.rumpf -= n; ton("rumpf"); ruettel([60, 40, 60]); E.stoss(0.6); V.schmerz = 1; E.explosion(s.x + Math.cos(a) * 12, s.y + Math.sin(a) * 12, 26); V.lupe = 0.25; V.lupeT = 0.16;
      if (s.rumpf <= 0) { if (s.ersatz) { s.ersatz = 0; V.flug.ersatzWeg = true; s.rumpf = Math.min(2, s.w.rumpfMax); s.unver = 3; V.novaZuenden(true); E.text("Zweites Herz", s.x, s.y + 70, 24, 3, 1, 1.4, 1.8); } else V.schiffTot(was); } else if (s.rumpf === 1) ton("alarm");
    }
    if (s.w.zeit && !s.tot) V.reflexT = 2.2; return true;
  };
  V.schiffTot = was => {
    const s = V.s; if (s.tot) return; s.tot = true; s.rumpf = 0; V.ursache = was || "ein Treffer"; ton("tot"); ruettel([120, 60, 200]); E.explosion(s.x, s.y, 95); E.explosion(s.x, s.y, 40, [2, 4, 7]); E.stoss(1); V.lupe = 0.22; V.lupeT = 1.5; V.blende = 0.6; A.Grafik.druckwelle(s.x, s.y, 1.6, 900, 700);
    for (let i = 0; i < 26; i++) { const a = zuf(0, TAU), v = zuf(20, 260); E.trumm(s.x, s.y, 0, s.vx * 0.3 + Math.cos(a) * v, s.vy * 0.3 + Math.sin(a) * v, zuf(-60, 160), zuf(3, 9), 4, zuf(1.4, 2.6)); }
  };

  // ---------- Kristalle und Fundstücke ----------
  V.kristallregen = (x, y, n, vx, vy) => {
    n = Math.round(n); while (n > 0) { const wert = n >= 25 ? 10 : n >= 9 ? 3 : 1; n -= wert; const a = zuf(0, TAU), v = zuf(20, 130); V.dinge.push({ art: "kristall", wert, x: x + Math.cos(a) * 6, y: y + Math.sin(a) * 6, vx: (vx || 0) + Math.cos(a) * v, vy: (vy || 0) + Math.sin(a) * v, t: 0, T: 13, r: wert === 1 ? 6.5 : wert === 3 ? 9 : 13, q: Q.zufall([0, 0, 0, 1]), w: zuf(-4, 4) }); }
  };
  V.fundstueck = (x, y, art) => {                            // Reparatur, wenn der Rumpf gelitten hat, sonst eines der anderen
    const s = V.s; art = art || (s.rumpf < s.w.rumpfMax && Math.random() < 0.5 ? "reparatur" : V.sorte([["ueber", 4], ["novaladung", 3], ["ramme", 3], ["zeit", 2], ["doppelt", 3]])); const a = zuf(0, TAU); V.dinge.push({ art, x, y, vx: Math.cos(a) * 30, vy: Math.sin(a) * 30, t: 0, T: 16, r: 15, q: [0, 0, 0, 1], w: 1.6 });
  };
  function dinge(dt) {
    const s = V.s, weit = s.w.magnet; if (V.einsammeln) V.sogT += dt;
    for (const d of V.dinge) {
      d.t += dt; Q.weiter(d.q, d.art === "kristall" ? 1.2 : 0.4, d.w, 0.8, dt); const dx = s.x - d.x, dy = s.y - d.y, l = Math.hypot(dx, dy) || 1, m = d.art === "kristall" ? weit : Math.max(weit, 150);
      // Station geschafft: Alles kommt zum Schiff, auch vom anderen Ende der Welt und wenn das Schiff davonfliegt. Der Sog wird schneller, damit es im Ausklang (2,1 s) da ist.
      if (V.einsammeln && !s.tot && d.t > 0.25) { const v = 500 + 1200 * V.sogT, k = annaeh(8, dt); d.vx += (s.vx + dx / l * v - d.vx) * k; d.vy += (s.vy + dy / l * v - d.vy) * k; }
      else if (!s.tot && l < m && d.t > 0.25) { const k = 900 * (1.25 - l / m); d.vx += dx / l * k * dt; d.vy += dy / l * k * dt; const b = Math.exp(-3.2 * dt); d.vx = d.vx * b + dx / l * k * dt * 0.6; d.vy = d.vy * b + dy / l * k * dt * 0.6; } else { const b = Math.exp(-1.1 * dt); d.vx *= b; d.vy *= b; }
      for (const b of V.brocken) if (b.art === 6 && Math.hypot(b.x - d.x, b.y - d.y) < 200) { d.vx += (b.x - d.x) * dt * 0.7; d.vy += (b.y - d.y) * dt * 0.7; }
      d.x += d.vx * dt; d.y += d.vy * dt;
      if (!s.tot && l < s.r + d.r + 7) { d.weg = true; aufnehmen(d); }
    }
    V.dinge = V.dinge.filter(d => !d.weg && (d.t < d.T || V.einsammeln));
  }
  function aufnehmen(d) {
    const s = V.s;
    if (d.art === "kristall") { V.rest = (V.rest || 0) + d.wert * s.w.gier * (V.sektorKristalle || 1) * (s.doppelt > 0 ? 2 : 1) * (V.kristallMal || 1); if (s.w.kristall && !V.einsammeln) A.Waffen.kristallwurf(d); const n = Math.floor(V.rest); V.rest -= n; V.kristalle += n; V.sammelT = V.zeit - (V.sammelZ || 0) < 0.5 ? Math.min(20, (V.sammelT || 0) + 1) : 0; V.sammelZ = V.zeit; ton("kristall", { n: V.sammelT }); E.teil(d.x, d.y, 10, 0, 0, 0, 0.22, 16, 3, 0.3, 2.2, 1.9, 0, 0, 0, 0, 0, 0); return; }
    ton("fund"); ruettel(20); E.ring(s.x, s.y, 14, 90, 0.5, 1, 2, 1);
    if (d.art === "reparatur") { s.rumpf = Math.min(s.w.rumpfMax, s.rumpf + 1); E.text("Repariert", s.x, s.y + 56, 17, 0.7, 3, 1); }
    else if (d.art === "ueber") { s.ueber = Math.max(s.ueber, 9); E.text("Überladung", s.x, s.y + 56, 17, 3.4, 1.8, 0.4); }
    else if (d.art === "ramme") { s.ramme = 6.5; ton("ramme"); E.text("Alles rammen!", s.x, s.y + 56, 17, 4, 2.4, 0.6); } else if (d.art === "zeit") { V.reflexT = Math.max(V.reflexT, 6); E.text("Zeitlupe", s.x, s.y + 56, 17, 1.6, 2.2, 3.6); } else if (d.art === "doppelt") { s.doppelt = 14; E.text("Kristalle doppelt", s.x, s.y + 56, 17, 0.5, 3.2, 2.7); } else { s.nova = Math.min(1, s.nova + 0.6); E.text("Nova geladen", s.x, s.y + 56, 17, 0.8, 1.8, 3.4); }
  }

  // ---------- Module im Einsatz: Raketen, Drohnen, Klingen, Plasmaspur, Nova ----------
  function zusatz(dt) {
    const s = V.s, w = s.w;
    if (w.raketen && !s.tot && !V.schweigen) { s.raketeT -= dt; if (s.raketeT <= 0) { if (V.bestesZiel(s.x, s.y, null, 620, 9, null)) { s.raketeT = 3; for (let i = 0; i < w.raketen; i++) V.nach(i * 0.12, () => { if (s.tot) return; const q = i % 2 ? 1 : -1, a = s.a + q * 1.9; V.raketen.push({ x: s.x - Math.sin(s.a) * q * 12, y: s.y + Math.cos(s.a) * q * 12, vx: s.vx + Math.cos(a) * 190, vy: s.vy + Math.sin(a) * 190, a: s.a, t: 0, z: null }); ton("rakete"); }); } else s.raketeT = 0.3; } }
    const neu = []; for (const r of V.raketen) {
      r.t += dt; if (!r.z || r.z.tot || r.z.weg) r.z = V.bestesZiel(r.x, r.y, null, 760, 9, null, new Set(V.raketen.filter(x => x !== r && x.z && x.z.leben < 6).map(x => x.z))) || V.bestesZiel(r.x, r.y, null, 760, 9, null);
      const zw = r.z ? Math.atan2(r.z.y - r.y, r.z.x - r.x) : r.a, k = r.t < (r.klein ? 0.1 : 0.16) ? 0 : 1; r.a += klemme(winkelDiff(r.a, zw), -7 * dt, 7 * dt) * k; r.vx += Math.cos(r.a) * 1500 * dt * k; r.vy += Math.sin(r.a) * 1500 * dt * k; const b = Math.exp(-2.6 * dt); r.vx *= b; r.vy *= b; r.x += r.vx * dt; r.y += r.vy * dt;
      E.teil(r.x - Math.cos(r.a) * 9, r.y - Math.sin(r.a) * 9, 0, zuf(-15, 15), zuf(-15, 15), 0, 0.34, 6.5, 2, 2.2, 1, 0.3, 0, 0, 0, 0, 0, 0); let hit = r.t > 3.2;
      if (r.t > 0.12) V.jedesZiel(o => { if (!hit && Math.hypot(o.x - r.x, o.y - r.y) < o.r + 9) hit = true; });
      if (hit) { const g = r.klein ? 0.5 : 1; r.weg = true; E.explosion(r.x, r.y, 48 * (0.4 + 0.6 * g)); ton("knall", { r: 50 * g }); V.flaeche(r.x, r.y, 78 * (0.4 + 0.6 * g), neben(w, 0.75, 1) * 4.2 * g, "rakete");
        if (w.schwarm && !r.klein) for (let i = 0; i < 4; i++) { const b = r.a + Math.PI + (i - 1.5) * 0.9; neu.push({ x: r.x, y: r.y, vx: Math.cos(b) * 260, vy: Math.sin(b) * 260, a: b, t: 0, z: null, klein: true }); } }
    }
    for (const r of neu) V.raketen.push(r);
    V.raketen = V.raketen.filter(r => !r.weg);
    V.drohnen.forEach((d, i) => {
      const n = V.drohnen.length, a = V.zeit * 0.9 + i / n * TAU, zx = s.x + Math.cos(a) * 58, zy = s.y + Math.sin(a) * 58, k = annaeh(6, dt), ax = d.x, ay = d.y; d.x += (zx - d.x) * k; d.y += (zy - d.y) * k; d.vx = (d.x - ax) / Math.max(dt, 0.001); d.vy = (d.y - ay) / Math.max(dt, 0.001); d.t -= dt; d.blitz = Math.max(0, d.blitz - dt * 6);
      const z = d.z && !d.z.tot && !d.z.weg && Math.hypot(d.z.x - d.x, d.z.y - d.y) < 470 ? d.z : (d.z = V.bestesZiel(d.x, d.y, null, 440, 9, null)); const zw = z ? vorhalt(d.x, d.y, 0, 0, z, 760) : s.a; d.a += winkelDiff(d.a, zw) * annaeh(12, dt);
      if (z && d.t <= 0 && !s.tot && !V.schweigen) { d.t = 0.42; d.blitz = 1; V.kugel(d.x + Math.cos(d.a) * 12, d.y + Math.sin(d.a) * 12, zw, 760, w.schaden * ({ puls: 0.62, nadel: 1.2, blitz: 0.92, lanze: 0.135, schwarm: 1 }[w.form] || 0.75), { form: "drohne", r: 3.5, t: 0.62, prall: 0, brand: false }); ton("drohne"); }
    });
    if (w.klingen && !s.tot) {
      V.klingeW += 3.6 * dt; for (let i = 0; i < w.klingen; i++) { const a = V.klingeW + i / w.klingen * TAU, x = s.x + Math.cos(a) * 82, y = s.y + Math.sin(a) * 82;
        V.jedesZiel(o => { if (o.klT > 0 || o.panzer || Math.hypot(o.x - x, o.y - y) > o.r + 15) return; o.klT = 0.26; E.treffer(x, y, a, o.typ === "b" ? o.art : -1, false); V.schade(o, w.grund * 1.75, a + 1.5, 0.8, "klinge"); ton("klinge"); if (w.gewitter) V.kettenblitz(o, 3, w.grund * 1.3); });
        for (const f of V.feind) if (Math.hypot(f.x - x, f.y - y) < f.r + 15) { f.t = 0; E.abprall(f.x, f.y, a); } }
    }
    if (V.spur.length) { V.spurT = (V.spurT || 0) - dt; const jetzt = V.spurT <= 0; if (jetzt) V.spurT = 0.1; for (const p of V.spur) { p.t += dt; if (Math.random() < 0.3) E.teil(p.x + zuf(-6, 6), p.y + zuf(-6, 6), 0, zuf(-10, 10), zuf(-10, 10), 0, 0.3, 10, 3, 0.9, 0.35, 1.6, 0, 0, 0, 0, 0, 0); if (jetzt) V.jedesZiel(o => { if (Math.hypot(o.x - p.x, o.y - p.y) < o.r + (p.gross ? 26 : 15)) V.schade(o, w.grund * 0.26 * (p.k || 1), null, 0, "spur"); }); } V.spur = V.spur.filter(p => p.t < p.T); }
    for (const n of V.novas) { n.r += 1150 * dt; V.jedesZiel(o => { if (n.hits.has(o)) return; const d = Math.hypot(o.x - n.x, o.y - n.y); if (d - o.r < n.r) { n.hits.add(o); V.schade(o, n.d * (n.klein ? 1 : (V.sektorLeben || 1) * 0.8) * (1.25 - 0.6 * d / n.max), Math.atan2(o.y - n.y, o.x - n.x), n.klein ? 3 : 5, "nova"); if (w.eiszeit && !n.klein && !o.tot) A.Waffen.einfrieren(o, 3.6); } }); for (const f of V.feind) if (Math.hypot(f.x - n.x, f.y - n.y) < n.r) f.t = 0; }
    V.novas = V.novas.filter(n => n.r < n.max);
  }

  // ---------- Belohnungen für gutes Fliegen ----------
  // Knapp an etwas vorbei: Punkte, etwas Nova, mit dem Modul Nervenkitzel auch Schnellfeuer
  V.haarscharf = (x, y) => {
    const s = V.s, w = s.w; if (s.tot || s.unver > 0 || V.harmlos || V.einsammeln) return; V.knapp = (V.knapp || 0) + 1; V.punkteDazu(15); s.nova = Math.min(1, s.nova + (0.008 + 0.016 * w.nerven) * w.novaTempo); if (w.nerven) s.nervT = 2;
    const a = Math.atan2(y - s.y, x - s.x); E.funken(s.x + Math.cos(a) * 20, s.y + Math.sin(a) * 20, 6, 240, 0.3, 1.6, 2.6, 4, a + Math.PI / 2 * (Math.random() < 0.5 ? 1 : -1), 0.5, s.vx * 0.5, s.vy * 0.5); ton("knapp"); if (V.zeit - (V.knappT || -9) > 1.6) { V.knappT = V.zeit; E.text("Haarscharf", s.x, s.y + 48, 12, 1.4, 2, 2.8, 0.7); }
  };
  // Viel auf einmal zerlegt: gezählt wird, was in einem Zug zerspringt; gemeldet, wenn es ruhig wird
  V.haufenDazu = () => { if (V.haufenT <= 0) V.haufen = 0; V.haufen++; V.haufenT = 0.42; };
  const STUFEN = [[8, "Abgeräumt", 200], [15, "Kahlschlag", 600], [25, "Sternenstaub", 1500]];
  function haufenAus() { let k = null; const mal = 1 + 0.13 * (V.sektorNr || 0); for (const z of STUFEN) if (V.haufen >= z[0] * mal) k = z; if (!k || V.einsammeln || V.s.tot) return; if (V.zeit < V.haufenBis && k[0] <= V.haufenK) return; V.haufenBis = V.zeit + 11; V.haufenK = k[0]; V.punkteDazu(k[2]); E.text(k[1], V.s.x, V.s.y + 92, 22, 3.4, 2.4, 0.9, 1.3); ton("haufen", { n: STUFEN.indexOf(k) }); }
  // Licht des Leuchtturms: alle neun Sekunden streicht es gut zwei Sekunden lang über das Feld (0..1)
  const LICHTTAKT = 9, lichtkurve = t => { const p = (t / LICHTTAKT) % 1; return Math.exp(-Math.pow((p - 0.5) / 0.085, 2)); }; V.lichtphase = () => (V.zeit / LICHTTAKT) % 1;

  // ---------- Ein Schritt ----------
  V.schritt = (dt, e) => {
    V.zeit += dt; const s = V.s; V.reflexT = Math.max(0, (V.reflexT || 0) - dt); const langsam = V.reflexT > 0 ? 0.42 : 1, dw = dt * langsam;
    V.serieT -= dt; if (V.serieT <= 0 && V.serie > 0) { V.serie = Math.max(0, V.serie - 7); V.serieT = 0.7; }
    V.dunkel += (V.dunkelZiel - V.dunkel) * annaeh(1.6, dt); V.schmerz = Math.max(0, (V.schmerz || 0) - dt * 1.5); V.blende = Math.max(0, (V.blende || 0) - dt * 2.4);
    if (V.haufenT > 0 && (V.haufenT -= dt) <= 0) haufenAus(); V.licht = V.leuchtturm ? lichtkurve(V.zeit) : 0;
    for (const w of V.warnungen) w.t += dt; V.warnungen = V.warnungen.filter(w => w.t < w.T); for (let i = V.spaeter.length - 1; i >= 0; i--) { const e2 = V.spaeter[i]; e2.t -= dt; if (e2.t <= 0) { V.spaeter.splice(i, 1); e2.f(); } }
    schiff(dt, e); brocken(dw); A.Gegner.schritt(dw); if (V.boss) V.boss.schritt(dw); kugeln(dt); zusatz(dt); A.Waffen.schritt(dt, dw); dinge(dt);
    if (V.station) V.station.schritt(dw);
    // alles in die Nähe des Schiffs rücken
    const h = V.W / 2, r = o => { if (o.x - s.x > h) o.x -= V.W; else if (o.x - s.x < -h) o.x += V.W; if (o.y - s.y > h) o.y -= V.W; else if (o.y - s.y < -h) o.y += V.W; };
    V.brocken.forEach(b => { if (!b.komet) r(b); }); V.gegner.forEach(g => A.Gegner.ruecken(g, h, r)); V.dinge.forEach(r); V.loecher.forEach(r); V.minen.forEach(r); if (V.boss) V.boss.ruecken(h); if (V.frachter) r(V.frachter);
  };
})(window.AST);
