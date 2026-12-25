// bosse2.js — der Sammler (Sektor 5) und der Wärter (Sektor 6). Aufbau eines Bosses: siehe bosse.js.
"use strict";
(function (A) {
  const { TAU, FERN, klemme, zuf, winkelDiff, annaeh, sanft, Q } = A, V = A.Welt, E = A.Effekte, ton = V.ton, { BAU, basis, teil, schuss, zu, weit, eile, L } = A.Bosse, q = [0, 0, 0, 1], q2 = [0, 0, 0, 1], q3 = [0, 0, 0, 1];

  // ---------- Der Sammler: Einsiedlerkrebs, der einen ganzen Mond als Haus trägt ----------
  // Schnappt mit den Scheren zu, wirft Mondstücke, rollt sich ein und walzt los; danach ist ihm schwindlig, und jeder Treffer zählt doppelt.
  // Unter der Hälfte zerbricht das Haus, dann rennt er.
  BAU.sammler = (x, y) => {
    const b = basis("sammler", x, y); b.haus = teil({ r: 116, leben: 1, x, y, panzer: true, offen: false }); b.kopf = teil({ r: 42, leben: 330, x, y, punkte: 1500 }); b.scheren = [-1, 1].map(u => teil({ r: 34, leben: 74, x, y, seite: u, punkte: 260, aus: 0, wa: 0, ziel: null })); b.leib = teil({ r: 50, leben: 90, x, y, offen: false, durchlass: true, punkte: 500 });
    b.teile.push(...b.scheren, b.kopf, b.leib, b.haus); b.akt = "ruhe"; b.aktT = 2.2; b.nr = 0; b.roll = 0; b.rollW = 0; b.drin = 0; b.schwindel = 0; b.umlauf = zuf(0, TAU); b.sinn = 1; b.lauf = 0;
    const ort = (vor, quer) => [b.x + Math.cos(b.a) * vor - Math.sin(b.a) * quer, b.y + Math.sin(b.a) * vor + Math.cos(b.a) * quer];
    const hausWeg = () => {                                  // der Mond zerspringt
      b.phase = 2; b.haus.tot = true; b.leib.offen = true; b.leib.durchlass = false; b.unruhe = 0.8; b.drin = 0; b.akt = "ruhe"; b.aktT = 1.3; ton("bossKnall"); V.lupe = 0.3; V.lupeT = 0.5; E.stoss(0.8); const [hx, hy] = ort(-58, 0); E.explosion(hx, hy, 150, [3, 2.2, 1.4]); A.Grafik.druckwelle(hx, hy, 1.4, 1000, 700);
      for (let i = 0; i < 8; i++) { const u = i / 8 * TAU + zuf(-0.2, 0.2), k = V.brockenNeu(hx + Math.cos(u) * 80, hy + Math.sin(u) * 80, i % 4 ? 2 : 3, i % 3 ? 0 : 9); k.vx = Math.cos(u) * zuf(90, 190); k.vy = Math.sin(u) * zuf(90, 190); k.frisch = 1; } V.kristallregen(hx, hy, 20);
    };
    b.schritt = dt => {
      if (b.grund(dt)) return; const s = V.s, w = zu(b.x, b.y), d = weit(b.x, b.y), da = b.scheren.filter(t => !t.tot), K = b.kopf, flink = b.phase === 1 ? 1 : 1.5; b.aktT -= dt; b.schwindel = Math.max(0, b.schwindel - dt); K.doppelt = b.schwindel > 0;
      if (b.phase === 1 && K.leben < K.max * 0.5 && b.akt !== "rollen") hausWeg();
      // Laufen: seitwärts um das Schiff herum, wie Krebse das tun
      if (b.akt !== "rollen") {
        if (Math.random() < dt * 0.25) b.sinn = -b.sinn; const steht = b.schwindel > 0 ? 0.12 : b.akt === "ruhe" ? 1 : 0.35, soll = b.phase === 1 ? 300 : 270, vx = Math.cos(w) * (d - soll) * 0.7 - Math.sin(w) * 95 * b.sinn * flink, vy = Math.sin(w) * (d - soll) * 0.7 + Math.cos(w) * 95 * b.sinn * flink, l = Math.hypot(vx, vy) || 1, m = Math.min(l, 150 * flink) * steht;
        b.vx += (vx / l * m - b.vx) * annaeh(2.4, dt); b.vy += (vy / l * m - b.vy) * annaeh(2.4, dt); b.a += klemme(winkelDiff(b.a, w), -1, 1) * annaeh(b.schwindel > 0 ? 0.3 : 2.6 * flink, dt); b.drin += (0 - b.drin) * annaeh(5, dt); b.rollW += winkelDiff(b.rollW, 0) * annaeh(4, dt);
      }
      b.x += b.vx * dt; b.y += b.vy * dt; b.lauf += Math.hypot(b.vx, b.vy) * dt * 0.05;
      if (b.akt === "ruhe" && b.aktT <= 0 && b.schwindel <= 0) {
        const n = b.nr++, folge = b.phase === 1 ? ["zwicken", "werfen", "zwicken", "rollen"] : ["zwicken", "hetzen", "werfen", "zwicken", "hetzen"]; b.akt = folge[n % folge.length]; if (b.akt === "zwicken" && !da.length) b.akt = "werfen";
        if (b.akt === "zwicken") { b.schere = da[n % da.length]; b.aktT = 0.7 * eile(); b.schere.lad = 1; ton("peilen"); } if (b.akt === "werfen") { b.aktT = 1; b.wurf = 0; ton("grollen"); } if (b.akt === "rollen") { b.aktT = 0.8; b.stoesse = 0; b.unruhe = 0.7; ton("grollen"); } if (b.akt === "hetzen") { b.aktT = 2.6; b.armT = 0; b.sinn = -b.sinn; }
      }
      if (b.akt === "zwicken") {                             // Arm schnellt vor und kommt zurück
        const t = b.schere; if (t.tot) { b.akt = "ruhe"; b.aktT = 0.8; } else if (!t.ziel) { if (b.aktT <= 0.12 && !t.fest) t.fest = [s.x + s.vx * 0.22, s.y + s.vy * 0.22]; if (b.aktT <= 0) { t.ziel = t.fest; t.fest = null; t.hin = true; ton("schnapp"); } }
        else { t.aus = klemme(t.aus + (t.hin ? dt * 4.2 : -dt * 1.7), 0, 1); if (t.hin && t.aus >= 1) { t.hin = false; E.stoss(0.12); E.ring(t.x, t.y, 20, 80, 0.25, 2, 1.4, 0.8); ton("ramm"); } if (!t.hin && t.aus <= 0) { t.ziel = null; t.lad = 0; b.nochmal = !b.nochmal && (b.phase === 2 || da.length > 1); if (b.nochmal) { b.schere = da[(da.indexOf(t) + 1) % da.length]; b.aktT = 0.42 * eile(); b.schere.lad = 1; } else { b.akt = "ruhe"; b.aktT = 1.1 * eile(); } } }
      } else if (b.akt === "werfen" && b.aktT <= 0) {
        const n = 3; if (b.wurf < n) { b.aktT = 0.3; const a = zu(b.x, b.y) + (b.wurf - 1) * 0.26, [px, py] = ort(95, 0); if (b.wurf % 2 === 0) { const k = V.brockenNeu(px, py, 2, Math.random() < 0.4 ? 9 : 0, { ein: 0.75 }); k.vx = Math.cos(a) * 320 * V.sektorTempo * 0.75; k.vy = Math.sin(a) * 320 * V.sektorTempo * 0.75; k.frisch = 1; } for (let i = -2; i <= 2; i++) schuss(px, py, a + i * 0.13, 190 + 25 * Math.abs(i), { art: "stein", r: 7, wer: "der Sammler" }); ton("ausstoss"); b.wurf++; } else { b.akt = "ruhe"; b.aktT = 1.3 * eile(); }
      } else if (b.akt === "hetzen") {                       // rennt im Kreis und spuckt Steine
        b.vx += (-Math.sin(w) * b.sinn * 330 + Math.cos(w) * (d - 280) - b.vx) * annaeh(3, dt); b.vy += (Math.cos(w) * b.sinn * 330 + Math.sin(w) * (d - 280) - b.vy) * annaeh(3, dt); if ((b.armT -= dt) <= 0) { b.armT = 0.24 * eile(); const [px, py] = ort(70, 0); schuss(px, py, zu(px, py) + zuf(-0.32, 0.32), 235, { art: "stein", r: 7, wer: "der Sammler" }); ton("feind"); } if (b.aktT <= 0) { b.akt = "ruhe"; b.aktT = 0.9 * eile(); }
      } else if (b.akt === "rollen") {                       // eingerollt: nur Panzer
        b.drin += (1 - b.drin) * annaeh(7, dt); const v = Math.hypot(b.vx, b.vy); if (b.stoesse === 0) { b.vx *= 1 - 4 * dt; b.vy *= 1 - 4 * dt; }
        if (b.aktT <= 0) { if (b.stoesse >= 3) { b.akt = "ruhe"; b.schwindel = 3; b.aktT = 3; b.vx *= 0.2; b.vy *= 0.2; ton("schildWeg"); } else { b.stoesse++; b.aktT = 1.25; const a = V.vorhalt(b.x, b.y, 0, 0, s, 520), k = (470 + 40 * b.stoesse) * Math.sqrt(V.sektorTempo); b.vx = Math.cos(a) * k; b.vy = Math.sin(a) * k; ton("sprung"); E.stoss(0.2); } }
        else if (b.stoesse) { b.vx *= 1 - 0.55 * dt; b.vy *= 1 - 0.55 * dt; b.rollR = Math.atan2(b.vy, b.vx); b.rollW += v / 116 * dt; if (Math.random() < dt * 40) E.rauch(b.x - b.vx * 0.12, b.y - b.vy * 0.12, 1, 60, 40, 0.8, 34, 0.2, 0.17, 0.14, 0.35); }
      }
      // Teile an ihren Platz
      const ein = b.drin, [hx, hy] = ort(-58 * (1 - ein), 0); b.haus.x = hx; b.haus.y = hy; b.haus.vx = b.vx; b.haus.vy = b.vy; [K.x, K.y] = ort(66 * (1 - ein), 0); K.vx = b.vx; K.vy = b.vy; const zu2 = ein > 0.5; K.offen = !zu2; K.durchlass = zu2; [b.leib.x, b.leib.y] = ort(-52, 0); b.leib.vx = b.vx; b.leib.vy = b.vy;
      for (const t of b.scheren) { const [ax, ay] = ort(104 * (1 - ein), t.seite * 78 * (1 - ein)); t.ruhX = ax; t.ruhY = ay; if (t.ziel) { const f = sanft(0, 1, t.aus), dx = t.ziel[0] - ax, dy = t.ziel[1] - ay, l = Math.hypot(dx, dy) || 1, m = Math.min(l, 430); t.x = ax + dx / l * m * f; t.y = ay + dy / l * m * f; t.wa = Math.atan2(dy, dx); } else { t.x = ax; t.y = ay; t.wa = b.a - t.seite * 0.35; } t.vx = b.vx; t.vy = b.vy; t.offen = !zu2; t.durchlass = zu2; if (!t.tot && !zu2 && weit(t.x, t.y) < t.r * 0.85 + s.r && s.sprungT <= 0) b.rempeln(t.x, t.y, t.r * 0.8, "der Sammler"); }
      if (b.phase === 1) b.rempeln(hx, hy, 112, "der Sammler"); else b.rempeln(b.leib.x, b.leib.y, 46, "der Sammler"); if (!zu2) b.rempeln(K.x, K.y, 38, "der Sammler");
      const schwer = b.phase === 1 ? [hx, hy, 118] : [b.x, b.y, 74]; for (const k of V.brocken) { const dx = k.x - schwer[0], dy = k.y - schwer[1], e = Math.hypot(dx, dy) || 1; if (e < schwer[2] + k.r) { if (b.akt === "rollen" && b.stoesse) { V.schade(k, 60 * L(), Math.atan2(dy, dx), 3, "boss"); continue; } k.x = schwer[0] + dx / e * (schwer[2] + k.r); k.y = schwer[1] + dy / e * (schwer[2] + k.r); const r = k.vx * dx / e + k.vy * dy / e; if (r < 0) { k.vx -= dx / e * r * 1.8; k.vy -= dy / e * r * 1.8; } } }
      if (V.brocken.length < 8 && Math.random() < dt * 0.35) V.brockenVonAussen(Math.random() < 0.3 ? 3 : 2, Math.random() < 0.3 ? 9 : 0);
      if (K.tot) { b.leib.tot = true; b.sterben(b.x, b.y, 120); }
    };
    const alt = b.schade; b.schade = (t, d, a, wie) => alt(t, t.doppelt ? d * 2 : d, a, wie);
    b.teilWeg = t => { if (t.seite) { E.explosion(t.x, t.y, 66); ton("knall", { r: 80 }); V.kristallregen(t.x, t.y, 12); b.unruhe = 0.5; if (Math.random() < 0.6) V.fundstueck(t.x, t.y); if (b.schere === t && b.akt === "zwicken") { b.akt = "ruhe"; b.aktT = 1; } } else if (t === b.leib) { E.explosion(t.x, t.y, 60, [4, 2, 1]); ton("knall", { r: 70 }); V.kristallregen(t.x, t.y, 14); b.kopf.leben = Math.max(1, b.kopf.leben - b.kopf.max * 0.1); } };
    b.gerueckt = (dx, dy) => { for (const t of b.scheren) for (const p of [t.ziel, t.fest]) if (p) { p[0] += dx; p[1] += dy; } };
    b.zeichnen = G => {
      if (b.weg) return; const zit = b.unruhe > 0 ? zuf(-2.5, 2.5) : 0, ein = b.drin, K = b.kopf, taumel = b.schwindel > 0 ? Math.sin(b.t * 7) * 0.16 : 0, wipp = Math.sin(b.lauf * 6) * 0.05;
      if (b.phase === 1) {                                   // der Mond; die Bruchstelle zeigt nach vorn, beim Rollen dreht er sich in Fahrtrichtung
        Q.mal(q, Q.achse(q2, 0, 0, 1, b.a), HAUS); if (b.rollW) { const r = b.rollR || 0; Q.mal(q3, Q.achse(q2, -Math.sin(r), Math.cos(r), 0, b.rollW), q); G.brocken("mond", b.haus.x + zit, b.haus.y + zit, -14, 124, q3, 11, 0, 0.25 + 0.7 * (1 - K.leben / K.max), 0.52, 0.95, 0.9, 0.84, 0); } else G.brocken("mond", b.haus.x + zit, b.haus.y + zit, -14, 124, q, 11, 0, 0.25 + 0.7 * (1 - K.leben / K.max), 0.52, 0.95, 0.9, 0.84, 0);
      } else if (!b.leib.tot) { Q.lage(q, b.a + taumel, wipp, 0); G.technik("krebsleib", b.leib.x, b.leib.y, 0, 56, q, 1, b.leib.blitz, 0, 1, 1, 1, 1, 0); }
      if (ein < 0.85) {
        const g = 76 * (1 - 0.7 * ein); Q.lage(q, b.a + taumel, wipp, 0); G.technik("krebskopf", K.x + zit, K.y + zit, 4, g, q, 1, K.blitz * 0.8, 0, b.schwindel > 0 ? 0.35 + 0.3 * Math.sin(b.t * 18) : 1, 1, 1, 1, 0);
        for (let i = 0; i < 6; i++) { const u = i % 2 ? 1 : -1, k = Math.floor(i / 2), sch = Math.sin(b.lauf * 6 + i * 2.1) * 0.24; Q.lage(q, b.a + taumel + u * (1.15 + k * 0.42 + sch), u * 0.2, 0); G.technik("krebsbein", K.x - Math.cos(b.a) * (12 + k * 17) + zit, K.y - Math.sin(b.a) * (12 + k * 17) + zit, -4, 74 * (1 - 0.75 * ein), q, 0, K.blitz * 0.5, 0, 1, 1, 1, 1, 0); }
        G.licht(K.x, K.y, 70, 240, 1.5, 0.9, 0.35);
        for (const t of b.scheren) {
          if (t.tot) continue; const [sx, sy] = ort(58 * (1 - ein), t.seite * 34 * (1 - ein)), auf = t.ziel ? (t.hin ? 0.5 : 0.05) : 0.16 + 0.3 * (t.lad && b.akt === "zwicken" && b.schere === t ? 1 : 0) + 0.05 * Math.sin(b.t * 3 + t.seite), dx = t.x - sx, dy = t.y - sy, w = Math.atan2(dy, dx), l = Math.hypot(dx, dy), n = Math.max(2, Math.round(l / 34));
          for (let i = 1; i < n; i++) { const f = i / n; Q.lage(q, w, 0, 0); G.technik("krebsarm", sx + dx * f, sy + dy * f, 0, 19, q, 0, t.blitz * 0.6, 0, 1, 1, 1, 1, 0); }
          for (const u of [-1, 1]) { Q.lage(q, t.wa + u * auf, 0, 0); if (u < 0) { q2[0] = 1; q2[1] = q2[2] = q2[3] = 0; Q.mal(q3, q, q2); G.technik("krebsschere", t.x, t.y, 0, 46 * (1 - 0.7 * ein), q3, 1, t.blitz, 0, 1, 1, 1, 1, 0); } else G.technik("krebsschere", t.x, t.y, 0, 46 * (1 - 0.7 * ein), q, 1, t.blitz, 0, 1, 1, 1, 1, 0); }
          if (b.akt === "zwicken" && b.schere === t && !t.ziel) { const k = 0.4 + 0.6 * Math.abs(Math.sin(b.t * 16)); G.bild(t.x, t.y, 20, 62, 1.8 * k, 0.6 * k, 0.12, 0, 0); const p = t.fest || [V.s.x + V.s.vx * 0.22, V.s.y + V.s.vy * 0.22]; G.strich(t.x, t.y, 0, p[0], p[1], 0, 0.9, 1.2, 1.4 * k, 0.4 * k, 0.1, -1); G.bild(p[0], p[1], 2, 46, 1.4 * k, 0.35 * k, 0.08, 0, 3); }
        }
      }
      if (b.schwindel > 0) for (let i = 0; i < 4; i++) { const a = b.t * 3.4 + i / 4 * TAU; G.bild(K.x + Math.cos(a) * 58, K.y + Math.sin(a) * 34, 60, 15, 3.4, 2.8, 0.9, 0, 4, a); }
      if (b.akt === "rollen" && b.stoesse) G.bild(b.x, b.y, -20, 190, 0.35, 0.26, 0.18, 0, 6);
    };
    return b;
  };
  // Drehung, mit der die Bruchstelle des Mondnetzes (Richtung 0.62, 0.36, 0.7) nach vorn oben zeigt
  const HAUS = (() => { const v = [0.62, 0.36, 0.7], z = [0.86, 0, 0.51], l = Math.hypot(...v), a = v.map(x => x / l), k = [a[1] * z[2] - a[2] * z[1], a[2] * z[0] - a[0] * z[2], a[0] * z[1] - a[1] * z[0]], w = Math.acos(klemme(a[0] * z[0] + a[1] * z[1] + a[2] * z[2], -1, 1)); return Q.achse([0, 0, 0, 1], k[0], k[1], k[2], w); })();

  // ---------- Der Wärter: die Lampe des Leuchtturms hinter vier Spiegeln ----------
  // Lichtstrahlen drehen sich um ihn; große Brocken halten sie auf. Ohne Spiegel liegt die Lampe offen, dann kommt das Blitzlicht: nur im Schatten ist man sicher.
  BAU.waerter = (x, y) => {
    const b = basis("waerter", x, y); b.spiegel = []; for (let i = 0; i < 4; i++) { const t = teil({ r: 31, leben: 42, x, y, w: i / 4 * TAU, spiegel: true, punkte: 240 }); b.spiegel.push(t); b.teile.push(t); } b.lampe = teil({ r: 62, leben: 320, x, y, panzer: true, zaehlt: true, offen: false, punkte: 1800 }); b.teile.push(b.lampe);
    b.akt = "ruhe"; b.aktT = 2; b.nr = 0; b.dreh = zuf(0, TAU); b.tempo = 0; b.strahlen = 0; b.an = 0; b.kugeln = []; b.schatten = null; b.blitz = 0; b.reich = [];
    b.gerueckt = (dx, dy) => { for (const k of b.kugeln) { k.x += dx; k.y += dy; } };
    b.schritt = dt => {
      if (b.grund(dt)) { b.strahlen = 0; b.schatten = null; b.kugeln.length = 0; return; } const s = V.s, K = b.lampe, d = weit(b.x, b.y) || 1, w = zu(b.x, b.y), da = b.spiegel.filter(t => !t.tot).length, rest = K.leben / K.max; b.aktT -= dt; b.blitz = Math.max(0, b.blitz - dt * 2.2);
      const v = klemme((d - 340) * 0.5, -40, 90); b.vx += (Math.cos(w) * v - Math.sin(w) * 22 - b.vx) * annaeh(0.8, dt); b.vy += (Math.sin(w) * v + Math.cos(w) * 22 - b.vy) * annaeh(0.8, dt); b.x += b.vx * dt; b.y += b.vy * dt; K.x = b.x; K.y = b.y; K.vx = b.vx; K.vy = b.vy;
      if (b.phase === 1 && !da) { b.phase = 2; b.nr = 0; K.panzer = false; K.offen = true; b.akt = "ruhe"; b.aktT = 1.6; b.strahlen = 0; b.unruhe = 0.8; ton("schildWeg"); ton("grollen"); E.stoss(0.6); E.ring(b.x, b.y, 60, 380, 0.8, 3, 2.6, 1.6); } if (b.phase === 2 && rest < 0.36) { b.phase = 3; b.unruhe = 1; ton("grollen"); E.stoss(0.7); }
      for (const t of b.spiegel) if (!t.tot) { t.w += dt * 0.42; t.x = b.x + Math.cos(t.w) * 176; t.y = b.y + Math.sin(t.w) * 176; t.vx = b.vx; t.vy = b.vy; }
      if (b.akt === "ruhe" && b.aktT <= 0) {
        const n = b.nr++, folge = b.phase === 1 ? ["kegel", "funken", "kegel", "zaun"] : b.phase === 2 ? ["kegel", "blitzlicht", "funken"] : ["kegel", "kugeln", "blitzlicht", "kegel", "funken"]; b.akt = folge[n % folge.length];
        if (b.akt === "kegel") { b.strahlen = b.phase === 1 ? 2 : 3; b.an = 0; b.aktT = b.phase === 3 ? 6.4 : 6; b.sinn = Math.random() < 0.5 ? 1 : -1; b.dreh = w + b.sinn * -0.75; b.wende = b.phase > 1 ? 3 : 99; ton("peilen"); } if (b.akt === "funken") { b.aktT = 2.6; b.armT = 0.2; b.arm = 0; }
        if (b.akt === "blitzlicht") { b.aktT = b.blitzL = 2.3 * (V.flug.schwer === 0 ? 1.3 : 1); b.schatten = w + zuf(0.45, 0.75) * (Math.random() < 0.5 ? 1 : -1); ton("sirene"); } if (b.akt === "kugeln") { b.aktT = 1.9; for (let i = 0; i < 4; i++) { const u = w + (i - 1.5) * 0.62; b.kugeln.push({ x: b.x, y: b.y, vx: Math.cos(u) * 300, vy: Math.sin(u) * 300, t: 0, T: 1.3 + i * 0.16 }); } ton("ausstoss"); } if (b.akt === "zaun") { b.aktT = 1.4; if (V.gegner.length < 3) A.Gegner.schicken("zaun", 1); }
      }
      if (b.akt === "kegel") {
        const lauf = (b.phase === 3 ? 6.4 : 6) - b.aktT; b.an = klemme((lauf - 1.15) * 4, 0, 1) * klemme(b.aktT * 4, 0, 1); if (lauf >= 1.15 && lauf - dt < 1.15) ton("strahl"); if (b.wende < lauf) { b.sinn = -b.sinn; b.wende = 99; } const soll = b.sinn * (0.4 + 0.1 * b.phase) * (lauf < 1.15 ? 0.25 : 1) * Math.sqrt(V.sektorTempo) * 0.9; b.tempo += (soll - b.tempo) * annaeh(3, dt); b.dreh += b.tempo * dt;
        b.reich.length = 0; for (let i = 0; i < b.strahlen; i++) { const a = b.dreh + i / b.strahlen * TAU, c = Math.cos(a), si = Math.sin(a); let ende = FERN, halt = null; for (const r of V.brocken) { if (r.tot || r.r < 26 || r.ein < 0.6) continue; const rx = r.x - b.x, ry = r.y - b.y, l = rx * c + ry * si; if (l > 70 && l < ende && Math.abs(-rx * si + ry * c) < r.r * 0.85) { ende = l; halt = r; } } b.reich.push(ende);      // Brocken halten das Licht auf
          if (b.an > 0.7) { if (halt) { V.schade(halt, 7 * dt * L(), a, 0.1, "boss"); } const px = s.x - b.x, py = s.y - b.y, l = px * c + py * si; if (l > 66 && l < ende && Math.abs(-px * si + py * c) < 7 + l * 0.022 + s.r * 0.55) V.schiffTreffer(1, b.x, b.y, "das Licht des Wärters"); } }
        if (b.aktT <= 0) { b.akt = "ruhe"; b.strahlen = 0; b.aktT = 1.1 * eile(); }
      } else if (b.akt === "funken") {
        if ((b.armT -= dt) <= 0) { b.armT = 0.62 * eile(); b.arm++; if (b.arm % 2) { const l = w + zuf(-0.8, 0.8); for (let i = 0; i < 20; i++) { const u = i / 20 * TAU; if (Math.abs(winkelDiff(u, l)) > 0.4) schuss(b.x + Math.cos(u) * 70, b.y + Math.sin(u) * 70, u, 165, { gelb: true, wer: "der Wärter" }); } ton("feindRing"); } else { for (let i = -2; i <= 2; i++) schuss(b.x + Math.cos(w) * 70, b.y + Math.sin(w) * 70, w + i * 0.16, 265, { gelb: true, r: 8, wer: "der Wärter" }); ton("feind"); } } if (b.aktT <= 0) { b.akt = "ruhe"; b.aktT = 1.2 * eile(); }
      } else if (b.akt === "blitzlicht" && b.aktT <= 0) {    // drei Schattenkeile bleiben dunkel
        b.blitz = 1; ton("blitzlicht"); E.stoss(0.35); V.blende = 0.55; E.licht(b.x, b.y, 200, 1800, 0.5, 9, 8, 6); if (!b.imSchatten(s.x, s.y) && s.sprungT <= 0) V.schiffTreffer(1, b.x, b.y, "das Blitzlicht"); for (const r of V.brocken) if (!b.imSchatten(r.x, r.y)) V.schade(r, 3 * L(), zu(r.x, r.y), 1, "boss"); b.schatten = null; b.akt = "ruhe"; b.aktT = 1.5 * eile();
      } else if ((b.akt === "kugeln" || b.akt === "zaun") && b.aktT <= 0) { b.akt = "ruhe"; b.aktT = 0.9 * eile(); }
      for (const k of b.kugeln) { k.t += dt; k.x += k.vx * dt; k.y += k.vy * dt; k.vx *= 1 - 1.5 * dt; k.vy *= 1 - 1.5 * dt; if (k.t >= k.T) { k.weg = true; for (let i = 0; i < 8; i++) schuss(k.x, k.y, i / 8 * TAU + k.T, 185, { gelb: true, wer: "der Wärter" }); E.blitzlicht(k.x, k.y, 70, 0.2, 5, 4.4, 3); E.ring(k.x, k.y, 10, 90, 0.3, 2, 1.7, 1); ton("feindRing"); } } b.kugeln = b.kugeln.filter(k => !k.weg);
      if (V.brocken.length < (b.phase === 1 ? 9 : 11) && Math.random() < dt * 0.6) V.brockenVonAussen(Math.random() < 0.55 ? 3 : 2, Math.random() < 0.4 ? 4 : 0);
      b.rempeln(b.x, b.y, 66, "der Wärter"); for (const k of V.brocken) { const ex = k.x - b.x, ey = k.y - b.y, f = Math.hypot(ex, ey) || 1; if (f < 215 + k.r) { k.vx += ex / f * 240 * dt; k.vy += ey / f * 240 * dt; } } if (K.tot) b.sterben(b.x, b.y, 130);
    };
    b.imSchatten = (px, py) => { if (b.schatten === null) return true; const a = Math.atan2(py - b.y, px - b.x); for (let i = 0; i < 3; i++) if (Math.abs(winkelDiff(a, b.schatten + i / 3 * TAU)) < 0.4) return true; return false; };
    b.teilWeg = t => { if (t.spiegel) { E.explosion(t.x, t.y, 60, [5, 4.4, 3]); ton("knall", { r: 80 }); ton("schildWeg"); V.kristallregen(t.x, t.y, 9); b.unruhe = 0.4; if (Math.random() < 0.4) V.fundstueck(t.x, t.y); } };
    b.zeichnen = G => {
      if (b.weg) return; const K = b.lampe, zit = b.unruhe > 0 ? zuf(-2, 2) : 0, X = b.x + zit, Y = b.y + zit, offen = b.phase > 1, hell = 0.55 + 0.45 * b.an + b.blitz * 2 + (b.akt === "blitzlicht" ? 0.9 * (1 - b.aktT / b.blitzL) : 0) + 0.1 * Math.sin(b.t * 5);
      for (let i = 0; i < 3; i++) { Q.mal(q, Q.achse(q2, [1, 0.3, 0.6][i], [0.2, 1, -0.7][i], [0.3, 0.2, 0.4][i], b.t * [0.5, -0.38, 0.29][i] + i), Q.achse(q3, 0, 0, 1, b.t * 0.3)); G.technik("waerterRing", X, Y, 0, 96 + i * 15, q, 1, offen ? K.blitz * 0.4 : 0, 0, 0.8, 1, 1, 1, 0); }
      Q.lage(q, b.t * 0.2, 0, 0); G.technik("waerterLampe", X, Y, 0, 62, q, 1, offen ? K.blitz : 0, 0, hell * (offen ? 1.2 : 0.7), 1, 1, 1, 0); G.licht(X, Y, 210, 640, 1.3 * hell, 1.15 * hell, 0.75 * hell); G.bild(X, Y, -20, 210, 0.42 * hell, 0.34 * hell, 0.18 * hell, 0, 0); G.bild(X, Y, 84, 96 + 60 * b.blitz, 0.8 * hell, 0.72 * hell, 0.5 * hell, 0, 4, b.t * 0.3);
      if (!offen) G.blase(X, Y, 0, 118, [0, 0, 0, 1], 0.45, 0, 0, 0.1, 1.6, 1.3, 0.7);
      for (const t of b.spiegel) if (!t.tot) { Q.lage(q, t.w, 0, 0); G.technik("waerterSpiegel", t.x, t.y, 0, 38, q, 1, t.blitz, 0, 1, 1, 1, 1, 0); G.strich(b.x + Math.cos(t.w) * 60, b.y + Math.sin(t.w) * 60, -6, t.x, t.y, -6, 2.4, 1.4, 0.5, 0.42, 0.24, -1); G.licht(t.x, t.y, 50, 130, 0.3, 0.27, 0.16); }
      for (let i = 0; i < b.strahlen; i++) { const a = b.dreh + i / b.strahlen * TAU, c = Math.cos(a), si = Math.sin(a), ende = b.reich[i] || FERN, x0 = b.x + c * 62, y0 = b.y + si * 62, x1 = b.x + c * ende, y1 = b.y + si * ende, f = 0.92 + 0.08 * Math.sin(b.t * 47 + i); if (b.an < 0.05) { G.strich(x0, y0, 0, x1, y1, 0, 1.2, 1.4, 1.6, 1.3, 0.6, -1); continue; }
        // so breit gezeichnet, wie es trifft: am Anfang 8, dann 2,2 je 100 Einheiten mehr
        const e = 7 + ende * 0.022, u = -2 - 8.4 / e, h = b.an * (1 + 0.9 * klemme(ende / 1600, 0, 1)), nah = Math.min(ende, 1250); G.strich(x0, y0, -2, b.x + c * ende * 1.1, b.y + si * ende * 1.1, -2, e * 4.2, 0.3, 1.1 * b.an, 0.95 * b.an, 0.55 * b.an, 2.16); G.strich(x0, y0, 0, x1, y1, 0, e * f, 0.8, 2.4 * h, 2.1 * h, 1.4 * h, u); G.strich(x0, y0, 0, x1, y1, 0, e * 0.35, 0.3, 5.5 * h, 5.3 * h, 4.6 * h, u); for (let k = 0; k < 2; k++) G.licht(b.x + c * nah * (0.3 + k * 0.4), b.y + si * nah * (0.3 + k * 0.4), 40, 280, 2.4 * b.an, 2.1 * b.an, 1.3 * b.an); if (ende < FERN) G.bild(x1, y1, 10, 40, 3 * b.an, 2.5 * b.an, 1.5 * b.an, 0, 0); }
      if (b.schatten !== null) { const k = 1 - b.aktT / b.blitzL, l = FERN; for (let i = 0; i < 3; i++) { const a = b.schatten + i / 3 * TAU; for (const u of [-0.4, 0.4]) G.strich(b.x + Math.cos(a + u) * 80, b.y + Math.sin(a + u) * 80, 0, b.x + Math.cos(a + u) * l, b.y + Math.sin(a + u) * l, 0, 1.6 + 1.6 * k, 1.4, 0.3, 1.2 + k, 2 + 1.4 * k, -1); for (let j = 0; j < 5; j++) { const r = 120 + ((j / 5 + b.t * 0.5) % 1) * 520; G.strich(b.x + Math.cos(a - 0.3) * r, b.y + Math.sin(a - 0.3) * r, 0, b.x + Math.cos(a + 0.3) * r, b.y + Math.sin(a + 0.3) * r, 0, 1.2, 1, 0.1, 0.7 * (1 - r / 700), 1.1 * (1 - r / 700), 1); } const h = a + TAU / 6; G.strich(b.x + Math.cos(h) * 60, b.y + Math.sin(h) * 60, -5, b.x + Math.cos(h) * 1000, b.y + Math.sin(h) * 1000, -5, 760, 0.2, 0.9 * k * k, 0.75 * k * k, 0.42 * k * k, 2.04); } }
      for (const k of b.kugeln) { const p = 1 + 0.2 * Math.sin(k.t * 22) + 0.8 * k.t / k.T; G.bild(k.x, k.y, 8, 32 * p, 1.6, 1.35, 0.8, 0, 0); G.bild(k.x, k.y, 9, 11, 6, 5.6, 4.6, 0, 5); G.licht(k.x, k.y, 40, 200, 2.4, 2, 1.2); }
    };
    return b;
  };
})(window.AST);
