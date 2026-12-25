// stationen.js — was in einer Station zu tun ist: Wellen, die ersten fünf Zwischenlevel (die übrigen: zwischen.js) und die Bosskämpfe.
// Jede Station liefert schritt(dt), fortschritt() (0..1 für den Balken) und setzt fertig = true, wenn sie geschafft ist. Dazu nach Bedarf:
//   zeichnen(G), ziel (Ort, auf den ein Zeiger am Bildrand weist), sprungTreffer(o), sprungHilfe(richtung), uhr (Sekunden, die angezeigt werden)
"use strict";
(function (A) {
  const { TAU, klemme, zuf, annaeh, sanft } = A, V = A.Welt, E = A.Effekte, SK = A.Sektoren, ton = V.ton;
  const masseDa = () => { let m = 0; for (const b of V.brocken) if (!b.schutz && !b.komet) m += V.MASSE[b.gr]; return m; };
  const sorte = arten => V.sorte(arten);

  // Brocken nachliefern, bis die Dichte erreicht ist; gibt die verbrauchte Masse zurück. Ist die Station geschafft (V.einsammeln), kommt nichts mehr nach,
  // sonst liefen hinter der Kartenwahl Punkte und Kristalle weiter.
  function liefern(st, dt, dichte, arten, riesig) {
    dichte *= Math.pow(V.W / 1620, 2) * 1.12;                // gleiche Dichte bei jeder Weltgröße
    st.nachT -= dt; if (V.einsammeln || st.offen <= 0 || st.nachT > 0 || masseDa() >= dichte) return; st.nachT = st.t < 1.5 ? 0.1 : 0.4;
    let gr = st.offen >= 24 && Math.random() < riesig ? 4 : st.offen >= 8 && Math.random() < 0.78 ? 3 : st.offen >= 3 ? 2 : 1; const art = sorte(arten); if (art === 3 && gr === 4) gr = 3;
    st.offen = Math.max(0, st.offen - V.MASSE[gr]); return V.brockenVonAussen(gr, art);
  }
  // Die letzten Brocken kommen von selbst, damit niemand suchen muss
  function heranholen(dt) { for (const b of V.brocken) { const dx = V.s.x - b.x, dy = V.s.y - b.y, d = Math.hypot(dx, dy) || 1, k = annaeh(0.9, dt); if (d > 170) { b.vx += (dx / d * 150 - b.vx) * k; b.vy += (dy / d * 150 - b.vy) * k; } } }

  function welle(sk, w) {
    const mal = V.flug.schwer === 0 ? 0.82 : V.flug.schwer === 2 ? 1.18 : 1, st = { art: "welle", masse: Math.round(w.masse * mal), t: 0, nachT: 0, zug: w.gegner.map(g => ({ art: g[0], ab: g[1], n: g[2] })) }; st.offen = st.masse;
    st.fortschritt = () => klemme(1 - (st.offen + masseDa()) / st.masse, 0, 1);
    st.schritt = dt => {
      st.t += dt; liefern(st, dt, w.dichte * mal, sk.arten, 0.1 + 0.05 * Math.min(4, V.sektorNr)); const f = st.fortschritt(), leer = st.offen <= 0 && !V.brocken.length; st.pause = (st.pause || 0) - dt;
      for (const z of st.zug) if (!z.da && st.pause <= 0 && (f >= z.ab || leer)) { z.da = true; st.pause = 3; A.Gegner.schicken(z.art, z.n); break; }
      if (st.kometen !== 0 && st.offen > 0 && st.t > 8 && (st.kometT = (st.kometT === undefined ? zuf(4, 9) : st.kometT) - dt) <= 0) { st.kometT = zuf(8, 14) * (V.flug.schwer === 0 ? 1.6 : V.flug.schwer === 2 ? 0.75 : 1); V.komet(sk.komet); }
      if (st.offen <= 0 && V.brocken.length <= 6) heranholen(dt); if (leer && st.zug.every(z => z.da) && !V.gegner.length && !V.spaeter.length) { st.leerT = (st.leerT || 0) + dt; if (st.leerT > 0.35) st.fertig = true; } else st.leerT = 0;
    }; return st;
  }

  const ZWISCHEN = {
    goldader() {                                             // Belohnungsrunde: mürbes Gold, nichts tut weh
      const D = SK.ZWISCHEN.goldader, st = { art: "goldader", t: 0, nachT: 0, offen: 1e9, uhr: D.zeit }; V.harmlos = true; V.alleMuerbe = true; V.s.ueber = D.zeit + 1; st.fortschritt = () => klemme(st.t / D.zeit, 0, 1);
      st.schritt = dt => { st.t += dt; st.uhr = Math.max(0, D.zeit - st.t); if (st.t < D.zeit) { liefern(st, dt, V.sicht.b * V.sicht.h > 8e5 ? 66 : 54, [[3, 1]], 0); if (Math.floor(st.t) !== Math.floor(st.t - dt) && st.uhr <= 5 && st.uhr > 0.2) ton("piep"); } else { V.harmlos = true; for (const b of V.brocken) if (!b.zuende) { b.zuende = true; V.nach(zuf(0, 0.9), () => { if (!b.tot) V.schade(b, 999, null, 0, "ende"); }); } if (st.t > D.zeit + 1 && !V.brocken.length) st.fertig = true; } }; return st;
    },
    finsternis(sk) {                                         // eine Welle, aber ohne Sonne
      const st = welle(sk, { masse: 84, dichte: 44, gegner: [["drohne", 0.25, 5], ["jaeger", 0.55, 1], ["drohne", 0.75, 6]] }); st.art = "finsternis"; st.kometen = 0; V.dunkelZiel = 1; const alt = st.schritt; st.schritt = dt => { alt(dt); if (st.fertig) V.dunkelZiel = 0; }; return st;
    },
    sonnensturm(sk) {                                        // Deckung hinter großen Brocken suchen
      const n = SK.ZWISCHEN.sonnensturm.wellen, st = { art: "sonnensturm", t: 0, nachT: 0, offen: 1e9, nr: 0, sturm: { zustand: "ruhe", t: 3.6, winkel: Math.atan2(sk.himmel.sonne[1], sk.himmel.sonne[0]), kraft: 0 } }; V.sturm = st.sturm;
      for (let i = 0; i < 7; i++) { const w = i / 7 * TAU + zuf(-0.25, 0.25), d = i % 2 ? zuf(520, 700) : zuf(270, 380), b = V.brockenNeu(V.s.x + Math.cos(w) * d, V.s.y + Math.sin(w) * d, 4, 4, { schutz: true, ein: 0.1 }); b.r = zuf(80, 96); b.leben = b.max = 260 * V.sektorLeben; b.vx *= 0.4; b.vy *= 0.4; }
      st.fortschritt = () => klemme((st.nr + (st.sturm.zustand === "feuer" ? 0.5 : 0)) / n, 0, 1);
      st.schritt = dt => {
        const S = st.sturm, s = V.s; st.t += dt; liefern(st, dt, 17, [[2, 3], [0, 3], [3, 1]], 0); S.t -= dt; for (const b of V.brocken) if (b.schutz) { const v = Math.hypot(b.vx, b.vy); if (v > 34) { b.vx *= 1 - dt; b.vy *= 1 - dt; } const dx = s.x - b.x, dy = s.y - b.y, d = Math.hypot(dx, dy) || 1; if (d > 620) { b.vx += dx / d * 30 * dt; b.vy += dy / d * 30 * dt; } }
        if (S.zustand === "ruhe") { S.kraft += (0 - S.kraft) * annaeh(3, dt); if (S.t <= 0) { if (st.nr >= n) { st.fertig = true; V.sturm = null; return; } S.zustand = "warnung"; S.T = S.t = V.flug.schwer === 0 ? 4.2 : 3.4; S.von = S.winkel; S.nachW = S.winkel + (Math.random() < 0.5 ? 1 : -1) * zuf(0.7, 1.9); ton("sirene"); } }
        else if (S.zustand === "warnung") { S.winkel = S.von + (S.nachW - S.von) * sanft(S.T, S.T - 1.3, S.t); S.kraft = 0.3 * sanft(S.T, 0.4, S.t); if (S.t <= 0) { S.zustand = "feuer"; S.t = 1.7; ton("sturm"); E.stoss(0.5); } }
        else { S.kraft += (1 - S.kraft) * annaeh(12, dt); E.stoss(dt * 0.8); if (!st.schatten(s.x, s.y) && s.sprungT <= 0) V.schiffTreffer(1, s.x + Math.cos(S.winkel) * 60, s.y + Math.sin(S.winkel) * 60, "der Sonnensturm"); for (const b of V.brocken) if (!b.schutz && !b.tot && !st.schatten(b.x, b.y, b)) V.schade(b, 9 * dt * V.sektorLeben, S.winkel + Math.PI, 0.5, "sturm"); for (const f of V.feind) if (!st.schatten(f.x, f.y)) f.t = 0;
          for (let i = 0; i < 4; i++) if (Math.random() < dt * 60) { const q = zuf(-1, 1) * V.sicht.b * 0.8, l = zuf(-0.6, 0.9) * V.sicht.b, c = Math.cos(S.winkel), si = Math.sin(S.winkel); E.teil(V.kam.x + c * l - si * q, V.kam.y + si * l + c * q, 30, -c * 1500, -si * 1500, 0, 0.35, 2.6, 1, 3, 1.5, 0.6, 0, 1, 0, 0, 0, 0.03); }
          if (S.t <= 0) { S.zustand = "ruhe"; S.t = st.nr + 1 >= n ? 1 : 3.1; st.nr++; V.punkteDazu(60, s.x, s.y + 40, 1); V.kristallregen(s.x + zuf(-90, 90), s.y + zuf(-90, 90), 6); } }
      };
      st.schatten = (x, y, ausser) => { const c = -Math.cos(st.sturm.winkel), si = -Math.sin(st.sturm.winkel); return V.brocken.some(b => { if (b === ausser || b.r < 50 || b.ein < 0.6) return false; const dx = x - b.x, dy = y - b.y, l = dx * c + dy * si; return l > 0 && l < b.r * 7 && Math.abs(-dx * si + dy * c) < b.r * 0.92; }); }; return st;
    },
    geleit(sk) {                                             // Frachter durchbringen
      const D = SK.ZWISCHEN.geleit, st = { art: "geleit", t: 0, nachT: 0, offen: 1e9, uhr: D.zeit, zug: [["untertasse", 9, 1], ["drohne", 17, 5], ["untertasse", 26, 2], ["drohne", 35, 6]].map(z => ({ art: z[0], ab: z[1], n: z[2] })) };
      const f = V.frachter = { x: V.s.x + 40, y: V.s.y - 130, vx: 0, vy: 0, a: zuf(-0.6, 0.6), r: 40, leben: V.flug.schwer === 0 ? 40 : V.flug.schwer === 2 ? 22 : 30, blitz: 0, sprung: 0 }; f.max = f.leben; st.fortschritt = () => klemme(st.t / D.zeit, 0, 1);
      const treffer = (n, x, y) => { f.leben -= n; f.blitz = 1; f.warnT = (f.warnT || 0); E.funken(x, y, 12, 220, 0.5, 4, 2, 0.6); ton("rumpf"); if (f.leben <= 0) { V.frachter = null; st.verloren = true; st.t = D.zeit; E.explosion(f.x, f.y, 130); ton("bossKnall"); E.stoss(0.7); V.lupe = 0.4; V.lupeT = 0.5; } };
      st.schritt = dt => {
        st.t += dt; st.uhr = Math.max(0, D.zeit - st.t); const s = V.s;
        if (V.frachter) { f.a += Math.sin(st.t * 0.23) * 0.12 * dt; f.blitz = Math.max(0, f.blitz - dt * 5); const v = f.sprung ? 1600 : 66; f.vx += (Math.cos(f.a) * v - f.vx) * annaeh(f.sprung ? 2.4 : 1, dt); f.vy += (Math.sin(f.a) * v - f.vy) * annaeh(f.sprung ? 2.4 : 1, dt); f.x += f.vx * dt; f.y += f.vy * dt;
          if (!f.sprung) { for (const b of V.brocken) if (!b.tot && Math.hypot(b.x - f.x, b.y - f.y) < b.r + 34) { treffer(b.gr, b.x, b.y); V.schade(b, 999, Math.atan2(b.y - f.y, b.x - f.x), 1, "frachter"); if (!V.frachter) break; } for (const k of V.feind) if (k.t > 0 && k.art !== "eis" && Math.hypot(k.x - f.x, k.y - f.y) < 40 && V.frachter) { k.t = 0; treffer(1, k.x, k.y); } for (const g of V.gegner) if (V.frachter && g.art === "drohne" && Math.hypot(g.x - f.x, g.y - f.y) < 46) { treffer(1.5, g.x, g.y); A.Gegner.schade(g, 99, null, 0, "frachter"); } } }
        if (st.t < D.zeit) { const b = liefern(st, dt, 26, [[0, 5], [4, 2], [5, 2], [3, 1]], 0); if (b && V.frachter && Math.random() < 0.55) { const w = Math.atan2(f.y + f.vy * 5 - b.y, f.x + f.vx * 5 - b.x), v = Math.hypot(b.vx, b.vy) * 1.1; b.vx = Math.cos(w) * v; b.vy = Math.sin(w) * v; } for (const z of st.zug) if (!z.da && st.t >= z.ab) { z.da = true; A.Gegner.schicken(z.art, z.n); } }
        else if (!st.schluss) { st.schluss = 1; if (V.frachter) { f.sprung = 1; ton("frachterWeg"); E.text("Danke!", f.x, f.y + 70, 24, 1, 2.2, 3, 2); V.nach(1.3, () => { if (V.frachter) { E.blitzlicht(f.x, f.y, 200, 0.4, 3, 5, 8); V.frachter = null; } }); const n = Math.round(20 + 26 * f.leben / f.max); V.kristallregen(s.x + 40, s.y, n); V.punkteDazu(400 * f.leben / f.max, s.x, s.y, 2); V.fundstueck(s.x - 60, s.y + 30, "reparatur"); } for (const b of V.brocken) V.nach(zuf(0.2, 1.4), () => { if (!b.tot) V.schade(b, 999, null, 0, "ende"); }); V.nach(1.5, () => { for (const g of V.gegner) if (!g.tot) A.Gegner.schade(g, 999, null, 0, "ende"); V.nach(0.2, () => { for (const b of V.brocken.slice()) if (!b.tot) V.schade(b, 999, null, 0, "ende"); V.nach(0.3, () => { st.fertig = true; }); }); }); }
      }; return st;
    },
    echo() {
      const st = { art: "echo", t: 0, nachT: 0, offen: 60, da: false }; st.fortschritt = () => { const g = V.gegner.find(x => x.art === "echo"); return st.da ? (g ? 1 - g.leben / g.max : 1) : 0; };
      st.schritt = dt => { st.t += dt; liefern(st, dt, 22, [[6, 1], [0, 3], [5, 1]], 0); if (!st.da && st.t > 1.6) { st.da = true; const w = V.s.a + Math.PI, g = A.Gegner.neu("echo", V.s.x + Math.cos(w) * 420, V.s.y + Math.sin(w) * 420); st.gegner = g; ton("ankunft", { art: "echo" }); E.ring(g.x, g.y, 20, 260, 0.9, 1.2, 0.5, 3); } if (st.da && !V.gegner.some(g => g.art === "echo")) { st.schlussT = (st.schlussT || 0) + dt; if (st.schlussT > 0.6 && !st.raeumt) { st.raeumt = true; for (const b of V.brocken) V.nach(zuf(0, 0.7), () => { if (!b.tot) V.schade(b, 999, null, 0, "ende"); }); } if (st.schlussT > 1.7) { st.fertig = true; } } }; return st;
    }
  };
  function boss(art) {
    V.W = A.Zeichnen.weltmass(true); const st = { art: "boss", boss: art, t: 0, nachT: 1, offen: 1e9 }, w = zuf(0, TAU), d = Math.max(V.sicht.b, V.sicht.h) * 0.5 + 260; st.fortschritt = () => V.boss ? 1 - V.boss.anteil() : 1; const b = A.Bosse.neu(art, V.s.x + Math.cos(w) * Math.min(d, 1000), V.s.y + Math.sin(w) * Math.min(d, 1000)); V.nach(0.2, () => ton("bossDa"));
    st.schritt = dt => { st.t += dt; if (!b.weg && (art === "koloss" || art === "wurm")) liefern(st, dt, art === "wurm" ? 13 : 9, V.sektor.arten, 0); if (b.weg) { st.wegT = (st.wegT || 0) + dt; V.boss = null; for (const k of V.brocken) if (!k.zuende) { k.zuende = true; V.nach(zuf(0.1, 0.9), () => { if (!k.tot) V.schade(k, 9999, null, 0, "ende"); }); } if (st.wegT > 1.5) for (const k of V.brocken.slice()) if (!k.tot) V.schade(k, 9999, null, 0, "ende"); if (st.wegT > 2.7) st.fertig = true; } }; return st;
  }

  // Wer weiter hinten beginnt, hat weniger Module als nach einem ganzen Flug; dafür hält dort alles etwas weniger aus (höchstens 45 %)
  const milde = (sektor, stufe) => { let n = 0; for (const k in V.flug.module) n += V.flug.module[k]; return V.runde ? 1 : klemme(1 - 0.028 * (5.4 * sektor + stufe - n - 3), 0.55, 1); };

  // sektor ab 0, stufe 0..4, runde = wie oft das Ende schon erreicht wurde (Endlosflug), zwischen = gewähltes Zwischenlevel (sonst das des Sektors)
  A.Stationen = {
    ZWISCHEN, hilfe: { liefern, masseDa, welle },
    start(sektor, stufe, runde, zwischen) {
      const sk = SK.SEKTOREN[sektor]; V.sektor = sk; V.sektorNr = sektor; V.stufe = stufe; V.runde = runde || 0; V.sektorLeben = sk.leben * (1 + 0.9 * V.runde) * (1 + 0.05 * stufe) * milde(sektor, stufe); V.sektorTempo = sk.tempo * (1 + 0.06 * V.runde); V.sektorKristalle = sk.kristalle * (1 + 0.5 * V.runde) * (V.flug.schwer === 2 ? 1.3 : V.flug.schwer === 0 ? 0.85 : 1);
      V.leeren(); V.W = A.Zeichnen.weltmass(false); V.sturm = null; V.alleMuerbe = false; V.s.unver = 2; V.s.schild = V.s.w.schildMax; V.kindSorte = null; V.kristallMal = 1; V.leuchtturm = sk.himmel.planet === "pulsar" && stufe !== 4 && zwischen !== "finsternis";
      V.station = stufe === 2 ? ZWISCHEN[zwischen || sk.zwischen](sk) : stufe === 4 ? boss(sk.boss) : welle(sk, sk.wellen[stufe === 3 ? 2 : stufe]); if (stufe === 4) { V.auftritt = 2.6; V.s.unver = 3.4; } return V.station;
    },
    // Station abschließen: Schüsse weg, alles einsammeln
    abschluss() { V.einsammeln = true; V.feind.length = 0; V.strahlen.length = 0; V.harmlos = true; V.dunkelZiel = 0; V.alleMuerbe = false; V.s.ueber = Math.min(V.s.ueber, 1); V.sturm = null; V.leuchtturm = false; V.warnungen.length = 0; },
    titel(sektor, stufe, zwischen) { const sk = SK.SEKTOREN[sektor]; return stufe === 2 ? (SK.ZWISCHEN[zwischen] || SK.ZWISCHEN[sk.zwischen]).name : stufe === 4 ? SK.BOSSE[sk.boss] : SK.STATION[stufe]; }
  };
})(window.AST);
