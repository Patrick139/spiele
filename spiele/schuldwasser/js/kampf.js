// kampf.js — Kampfregeln: Tabellen der Waffen und Schlagzeiten, Werte der Spielfigur, Treffer in beide Richtungen (Schaden, Block, Parieren,
// Rückstoß, Trefferpause W.halt, Kamerastoß W.ruck, Nachrichten) und die Zielhilfe. Setzt kern.js und welt.js voraus; REG, GEG, FIG dürfen fehlen.
// Schnittstelle: KMP.WAFFEN, KMP.SCHLAG, KMP.FOLGE, KMP.werte(stand), KMP.zeiten(werte, nr) → { aus, treff, nach, … },
// KMP.schlagTrifft(sp, tat), KMP.aufSpieler(gegner, { schaden, zehrt, stoss, parierbar, blockbar, art }) → "vorbei|pariert|geblockt|getroffen", KMP.ziel(dt, wechsel), KMP.vorn(sp, bogen, weite).
"use strict";
var KMP = (function () {
  const K = {};
  // Waffen: Angriff, Reichweite (m ab Körpermitte), tempo = Faktor auf alle Schlagzeiten (größer = langsamer), wucht = Faktor auf den Rückstoß
  K.WAFFEN = {
    faust:        { name: "Fäuste", angriff: 4, reich: 1.15, tempo: 0.9, wucht: 0.7 },
    brotmesser:   { name: "Brotmesser", angriff: 6, reich: 1.3, tempo: 1, wucht: 0.8 },
    torfspaten:   { name: "Torfspaten", angriff: 10, reich: 1.75, tempo: 1.15, wucht: 1.2 },
    haumesser:    { name: "Haumesser", angriff: 14, reich: 1.55, tempo: 0.95, wucht: 1.1 },
    faehrhaken:   { name: "Fährhaken", angriff: 12, reich: 2.15, tempo: 1.1, wucht: 1.2 },
    zoellnerstab: { name: "Zöllnerstab", angriff: 16, reich: 2.05, tempo: 1, wucht: 1.4 },
    achsklinge:   { name: "Achsklinge", angriff: 19, reich: 1.65, tempo: 0.92, wucht: 1.2 }
  };
  K.KLEID = { reisekittel: 0, wachsjoppe: 3, lederweste: 6, toenneskittel: 5 };   // Schutz, falls REG.werte fehlt
  // Schlagzeiten in Sekunden nach Können (0 unbeholfen, 1 geübt, 2 sicher): Ausholen, Treffen (Klinge wirkt), Ausklang
  K.SCHLAG = [{ aus: 0.34, treff: 0.12, nach: 0.42 }, { aus: 0.26, treff: 0.11, nach: 0.34 }, { aus: 0.18, treff: 0.10, nach: 0.26 }];
  // Schlagnummer: 1 bis 3 leichte Folge, 4 schwerer Schlag, 5 Konter. Faktoren auf Zeiten und Schaden; kette = ab diesem Anteil des Ausklangs darf der nächste Schlag beginnen
  K.FOLGE = {
    1: { aus: 1, nach: 1, kraft: 1, stoss: 2.2, bogen: 1.05, kosten: 13, kette: 0.3, schritt: 0.55 },
    2: { aus: 0.85, nach: 1, kraft: 1.1, stoss: 2.4, bogen: 1.05, kosten: 13, kette: 0.3, schritt: 0.5 },
    3: { aus: 1.15, nach: 1.35, kraft: 1.7, stoss: 6.5, bogen: 1.3, kosten: 13, kette: 9, schritt: 0.8, wirft: true },
    4: { aus: 1.75, nach: 1.4, kraft: 2.3, stoss: 6, bogen: 1.2, kosten: 26, kette: 9, schritt: 0.9, schwer: true },
    5: { aus: 0.45, nach: 0.9, kraft: 1.9, stoss: 5, bogen: 1.2, kosten: 8, kette: 0.5, schritt: 1.0, konter: true }
  };
  K.KOSTEN = { weg: 22, rennen: 11, block: 7 };                                  // Ausdauer: Ausweichen, Rennen je Sekunde, Block je Treffer (plus Anteil am Schaden)
  K.PARIEREN = 0.18; K.ERHOLUNG = { nach: 0.6, rate: 30 }; K.ATEMLOS = 1.2;

  // Werte der Spielfigur: aus REG.werte(stand), was dort fehlt aus den Tabellen hier
  K.werte = function (stand) {
    const kann = stand.kann || {}, an = stand.an || {}, w = K.WAFFEN[an.waffe] || (an.waffe ? K.WAFFEN.brotmesser : K.WAFFEN.faust), n = (kann.standfest ? 1 : 0) + (kann.dreischlag ? 1 : 0) + (kann.konter ? 1 : 0);
    const d = { angriff: w.angriff, schutz: K.KLEID[an.kleid] || 0, ausdauer: (stand.ausdauerMax || 100) + (kann.staken ? 25 : 0), tempo: 1, reichweite: w.reich, schlagtempo: w.tempo, wucht: w.wucht, koennen: n >= 3 ? 2 : (n >= 1 ? 1 : 0), waffe: an.waffe || "faust" };
    if (typeof REG !== "undefined" && REG.werte) { let r = null; try { r = REG.werte(stand); } catch (e) { r = null; } if (r) for (const k in d) if (typeof r[k] === "number" && k !== "tempo") d[k] = r[k]; if (r && r.tempo) d.tempo = r.tempo > 2.5 ? r.tempo / 4.2 : r.tempo; }
    d.koennen = SW.klemme(Math.round(d.koennen), 0, 2); return d;
  };
  K.zeiten = function (werte, nr) { const s = K.SCHLAG[werte.koennen] || K.SCHLAG[0], f = K.FOLGE[nr] || K.FOLGE[1], t = werte.schlagtempo || 1; return { aus: s.aus * f.aus * t, treff: s.treff * t, nach: s.nach * f.nach * t, f }; };
  // passen die Zahlen zu den Bildern? (FIG.SCHLAG in gleicher Form: je Können { aus, treff, nach })
  K.abgleich = function () {
    if (typeof FIG === "undefined" || !FIG.SCHLAG) return true; let gut = true;
    for (let k = 0; k < 3; k++) { const f = FIG.SCHLAG[k]; if (!f) continue; for (const n of ["aus", "treff", "nach"]) if (typeof f[n] === "number" && Math.abs(f[n] - K.SCHLAG[k][n]) > 0.011) gut = false; }
    if (!gut && typeof console !== "undefined") console.warn("KMP.SCHLAG und FIG.SCHLAG passen nicht zusammen"); return gut;
  };

  // ---- Zielhilfe ---------------------------------------------------------------------------------------------------------------------------
  const lebt = g => !g.weg && !g.aus && g.karte === W.karte;
  // nächster Gegner im Bogen vor der Figur (bogen = halber Winkel, weite in m); bevorzugt den anvisierten
  K.vorn = function (sp, bogen, weite) {
    let best = null, bw = 1e9;
    for (const g of W.gegner) { if (!lebt(g)) continue; const dx = g.x - sp.x, dz = g.z - sp.z, d = Math.hypot(dx, dz) - (g.r || 0.4); if (d > weite) continue; const a = Math.abs(SW.winkel(Math.atan2(dz, dx) - sp.blick)); if (a > bogen && d > 0.3) continue; const wert = d + a * 1.2 - (g === W.ziel ? 1 : 0) - (g.wach ? 0.5 : 0); if (wert < bw) { bw = wert; best = g; } }
    return best;
  };
  K.ziel = function (dt, wechsel) {                                              // hält W.ziel aktuell: nächster wacher Gegner bis 9 m, bleibt bis 13 m
    const sp = W.spieler; let z = W.ziel;
    if (z && (!lebt(z) || !z.wach || Math.hypot(z.x - sp.x, z.z - sp.z) > 13)) z = null;
    if (sp.blind > 0) { W.ziel = null; return; }
    const kandidaten = W.gegner.filter(g => lebt(g) && g.wach && Math.hypot(g.x - sp.x, g.z - sp.z) < (g === z ? 13 : 9));
    if (wechsel && kandidaten.length > 1) { kandidaten.sort((a, b) => SW.winkel(Math.atan2(a.z - sp.z, a.x - sp.x) - sp.blick) - SW.winkel(Math.atan2(b.z - sp.z, b.x - sp.x) - sp.blick)); z = kandidaten[(kandidaten.indexOf(z) + 1) % kandidaten.length]; }
    else if (!z && kandidaten.length) { let bd = 1e9; for (const g of kandidaten) { const d = Math.hypot(g.x - sp.x, g.z - sp.z); if (d < bd) { bd = d; z = g; } } }
    W.ziel = z;
  };

  // ---- Die Spielfigur trifft ------------------------------------------------------------------------------------------------------------------
  // läuft, solange die Klinge wirkt; jeder Gegner wird je Schlag nur einmal getroffen
  K.schlagTrifft = function (sp, tat) {
    if (typeof GEG === "undefined") return 0; const w = sp.werte, f = tat.f; let n = 0;
    for (const g of W.gegner) {
      if (!lebt(g) || tat.traf.indexOf(g) >= 0) continue; const dx = g.x - sp.x, dz = g.z - sp.z, d = Math.hypot(dx, dz);
      if (d > w.reichweite + (g.r || 0.4)) continue; if (d > 0.5 && Math.abs(SW.winkel(Math.atan2(dz, dx) - sp.blick)) > f.bogen) continue;
      tat.traf.push(g); const schaden = w.angriff * f.kraft * (0.92 + 0.16 * SW.zufall());
      const art = GEG.treffer(g, { schaden, nr: tat.nr, schwer: !!f.schwer, wirft: !!f.wirft, stoss: f.stoss * (w.wucht || 1), vx: sp.x, vz: sp.z, von: "du" }); if (art === "vorbei") continue;
      n++; const stark = art === "nebel" ? 0.15 : (art === "panzer" ? 0.4 : SW.klemme(0.45 + f.kraft * 0.25, 0, 1));
      SW.sende("treffer", { wer: "du", an: g.id, x: g.x, y: g.y + (g.hoch || 1), z: g.z, blick: sp.blick, stark, waffe: w.waffe, art });
      if (art !== "nebel") { W.halt = Math.max(W.halt, art === "panzer" ? 0.05 : 0.05 + 0.04 * SW.klemme((f.kraft - 1) / 1.3, 0, 1)); W.ruck = Math.max(W.ruck, 0.18 + 0.22 * stark); }
    }
    return n;
  };

  // ---- Ein Gegner trifft die Spielfigur ----------------------------------------------------------------------------------------------------------
  K.aufSpieler = function (g, o) {
    const sp = W.spieler, s = W.stand, tat = sp.tat; if (sp.unverw > 0 || (tat && tat.art === "liegt")) return "vorbei";
    const w = Math.atan2(g.z - sp.z, g.x - sp.x), vonVorn = Math.abs(SW.winkel(w - sp.blick)) < 1.35, fest = s.kann.standfest ? 1 : 0, ux = Math.cos(w), uz = Math.sin(w);
    let schaden = o.schaden || 0, zehrt = o.zehrt || 0, stoss = o.stoss || 0;
    if (tat && tat.art === "block" && vonVorn && o.blockbar !== false) {
      if (tat.t <= K.PARIEREN && o.parierbar !== false) {                        // pariert: nichts kommt durch, der Gegner gerät aus dem Tritt
        SW.sende("block", { x: sp.x, y: sp.y + 1.2, z: sp.z, blick: sp.blick, gut: true }); W.halt = Math.max(W.halt, 0.08); W.ruck = Math.max(W.ruck, 0.3); sp.ausdauer = Math.min(sp.ausdauerMax, sp.ausdauer + 8); sp.pariert = W.t; return "pariert";
      }
      const kosten = (K.KOSTEN.block + schaden * 0.7 + zehrt * 0.5) * (fest ? 0.55 : 1); sp.ausdauer -= kosten; sp.erhol = 0;
      SW.sende("block", { x: sp.x, y: sp.y + 1.2, z: sp.z, blick: sp.blick, gut: false }); W.halt = Math.max(W.halt, 0.04); W.ruck = Math.max(W.ruck, 0.2);
      sp.vx -= ux * stoss * (fest ? 0.15 : 0.4); sp.vz -= uz * stoss * (fest ? 0.15 : 0.4);
      if (sp.ausdauer > 0) { schaden *= o.parierbar === false ? 0.45 : 0.1; if (schaden >= 1) { sp.leben -= schaden; s.leben = sp.leben; if (sp.leben <= 0) SPL.faellt(); } return "geblockt"; }
      schaden *= 0.6;                                                             // Deckung bricht: außer Atem, der Rest kommt durch
    }
    schaden *= 1 - Math.min(0.6, (sp.werte.schutz || 0) * 0.035); if (fest) { zehrt *= 0.6; stoss *= 0.6; }
    if (zehrt) { if (sp.ausdauer <= 0) schaden += o.leer || 0; sp.ausdauer -= zehrt; sp.erhol = 0; }
    sp.leben -= schaden; s.leben = sp.leben; sp.vx -= ux * stoss; sp.vz -= uz * stoss; sp.zuck = 1;
    SW.sende("treffer", { wer: g.id, an: "du", x: sp.x, y: sp.y + 1.1, z: sp.z, blick: w + Math.PI, stark: SW.klemme(schaden / 30 + 0.3, 0, 1), waffe: g.art, art: o.art || "hieb" });
    W.halt = Math.max(W.halt, 0.06); W.ruck = Math.max(W.ruck, SW.klemme(0.35 + schaden / 40, 0, 1));
    if (typeof SPL !== "undefined") { if (sp.leben <= 0) SPL.faellt(); else SPL.getroffen(schaden >= 20 || stoss >= 6 ? 0.42 : 0.26); }
    return "getroffen";
  };
  return K;
})();
