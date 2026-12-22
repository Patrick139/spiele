// gegner.js — Gegnerarten mit eigenem, lesbarem Verhalten (jede sagt ihren Angriff an), Gruppen aus GRUPPEN, Wecken, Verlieren des Interesses,
// Rückkehr und Heilen, Aufgeben, und der Große Ausstand als Baustein für eine Szene. Setzt welt.js, koerper.js, kampf.js voraus; GRUPPEN darf fehlen.
// Schnittstelle: GEG.ARTEN · GEG.lade() · GEG.pruefe() · GEG.schritt(dt) · GEG.treffer(g, { schaden, nr, schwer, wirft, stoss, vx, vz }) → Art des Treffers
// · GEG.setze(art, x, z, gruppe?) · GEG.wecke(gruppe) · GEG.grosser({ kerben, x, z, linie, kraft, helfer, dauer }) → { fortschritt, halt, ergebnis, ende() }
// Zustände (g.zustand): ruhe wach ansage angriff offen taeuscht weicht wirft wende betaeubt taumelt getroffen zurueck flieht gibtauf liegt aufgeloest ebbe drueckt
"use strict";
var GEG = (function () {
  const G = { HOECHSTENS: 2 }, rudel = {}, streit = {};                          // HOECHSTENS: so viele dürfen gleichzeitig ansagen oder angreifen
  let nr = 0, gross = null;
  const { klemme, winkel, drehe, zufall } = SW, TAU = Math.PI * 2;

  // ---- Arten: Werte. Das Verhalten steht weiter unten je Art in einer Funktion ------------------------------------------------------------------
  // sicht = ab hier wird er wach, leine = so weit folgt er von seinem Platz, stand = 0 jeder Treffer unterbricht, 1 nur schwere, 2 nichts
  G.ARTEN = {
    kneifer:    { name: "Torfkneifer", modell: "kneifer", leben: 46, r: 0.55, hoch: 0.4, tempo: 2.3, sicht: 6.5, leine: 7, stand: 1, schaden: 16, ansage: 0.6 },
    hund:       { name: "Riedhund", modell: "hund", leben: 30, lebenLeit: 44, r: 0.42, hoch: 0.6, tempo: 5.6, sicht: 12, leine: 34, stand: 0, schaden: 12, ansage: 0.42 },
    ochse:      { name: "Jochochse", modell: "ochse", leben: 150, r: 0.95, hoch: 1.2, tempo: 9.5, sicht: 15, leine: 30, stand: 2, schaden: 30, ansage: 1.2, schwer: true },
    losgaenger: { name: "Losgänger", modell: "losgaenger", leben: 70, r: 0.36, hoch: 1.2, tempo: 3.6, sicht: 10, leine: 30, stand: 0, schaden: 13, ansage: 0.42, mensch: true },
    spatenmann: { name: "Torfstecher", modell: "stecher", leben: 85, r: 0.38, hoch: 1.2, tempo: 2.6, sicht: 9, leine: 26, stand: 1, schaden: 21, ansage: 0.85, mensch: true },
    ausstand:   { name: "Ausstand", modell: "ausstand", leben: 3, r: 0.45, hoch: 1.3, tempo: 1.25, sicht: 13, leine: 30, stand: 2, schaden: 4, zehrt: 40, ansage: 0.95, geist: true },
    grosser:    { name: "Der Große Ausstand", modell: "grosser", leben: 99, r: 1.1, hoch: 2.4, tempo: 1.3, sicht: 40, leine: 99, stand: 2, schaden: 8, zehrt: 30, ansage: 1.0, geist: true, schwer: true }
  };
  const ANSAGEND = { ansage: 1, angriff: 1, wirft: 1 }, AUS = { flieht: 1, gibtauf: 1, liegt: 1, aufgeloest: 1 };
  const gruppen = () => (typeof GRUPPEN !== "undefined" ? GRUPPEN : {});
  const schuldet = () => { const s = W.stand.schuld; for (const k in s) if (k.indexOf("du>") === 0 && s[k] > 0) return true; return false; };
  const nachtOderNebel = () => { const u = W.stand.uhr; return u >= 21 || u < 5 || W.wetter.nebel > 0.45; };

  // ---- Anlegen ---------------------------------------------------------------------------------------------------------------------------
  G.setze = function (art, x, z, gruppe, karte) {
    const A = G.ARTEN[art], k = karte || W.karte, g = { id: (gruppe || art) + "." + (++nr), art, gruppe: gruppe || null, karte: k, x, y: WELT.tritt(k, x, z), z, blick: zufall() * TAU, leben: A.leben, lebenMax: A.leben, zustand: "ruhe", t: 0, wach: false,
      figur: { modell: A.modell, haltung: "stehen", h: { t: 0, id: nr, ph: 0, geh: 0, lauf: 0, aus: 0, hieb: -1, zuck: 0, liegt: 0, offen: 0, kerben: 0, sitz: 0 } },
      r: A.r, hoch: A.hoch, schwer: !!A.schwer, hx: x, hz: z, kx: 0, kz: 0, cd: 0.6 + zufall(), fern: 0, aus: false, weg: false, seite: zufall() < 0.5 ? 1 : -1, seiteT: 0, zuck: 0, v: 0, leit: false, sah: null, traf: false, lx: x, lz: z };
    if (A.geist) { g.figur.geist = 0.7; g.kerben = A.leben; g.figur.h.kerben = g.kerben; }
    W.gegner.push(g); return g;
  };
  function gruppeDa(id, D) {                                                     // soll diese Gruppe jetzt in der Welt stehen?
    if (W.stand.besiegt[id] || (D.karte || "aussen") !== W.karte) return false; if (D.besiegt && (D.besiegt === true || WELT.pruefe(D.besiegt))) return false;
    if (D.wenn && !WELT.pruefe(D.wenn)) return false; const arten = D.arten || [D.art];
    if (arten[0] === "ausstand" && !nachtOderNebel()) return false; return true;
  }
  function stelleGruppe(id, D) {
    const arten = D.arten || [D.art], n = D.n || arten.length, r = D.r || 4, l = [];
    for (let i = 0; i < n; i++) {
      let x = D.x, z = D.z; for (let v = 0; v < 14; v++) { const w = zufall() * TAU, a = Math.sqrt(zufall()) * r, px = D.x + Math.cos(w) * a, pz = D.z + Math.sin(w) * a; if (!KOL.fest(W.karte, px, pz, 0.6) && WELT.tiefe(px, pz) < 0.3 && !l.some(o => Math.hypot(o.x - px, o.z - pz) < 1.2)) { x = px; z = pz; break; } }
      const g = G.setze(arten[i % arten.length], x, z, id); g.hx = i ? x : D.x; g.hz = i ? z : D.z; if (g.art === "kneifer") { g.hx = x; g.hz = z; } l.push(g);
      if (g.art === "hund" && i === 0) { g.leit = true; g.leben = g.lebenMax = G.ARTEN.hund.lebenLeit; g.figur.h.halsband = 1; }
    }
    rudel[id] = { t: 1.2, dreh: zufall() * TAU, dran: 0, weicht: false, geweckt: false, l };
  }
  G.lade = function () {                                                         // alle Gruppen der Karte neu aufstellen (Kartenwechsel, Laden, Zeitsprung)
    W.gegner = gross && gross.g.karte === W.karte ? [gross.g] : []; W.ziel = null; W.kampf = false; for (const k in rudel) delete rudel[k];
    const GR = gruppen(); for (const id in GR) if (gruppeDa(id, GR[id])) stelleGruppe(id, GR[id]);
  };
  G.pruefe = function () {                                                       // nach Änderungen am Stand: Gruppen kommen dazu oder verschwinden (nicht mitten im Kampf)
    const GR = gruppen();
    for (const id in GR) { const da = gruppeDa(id, GR[id]), r = rudel[id]; if (da && !r) stelleGruppe(id, GR[id]); else if (!da && r && !r.l.some(g => g.wach)) { W.gegner = W.gegner.filter(g => g.gruppe !== id); delete rudel[id]; } }
  };
  G.wecke = function (id) { streit[id] = 1; const r = rudel[id]; if (r) for (const g of r.l) if (!g.aus) { g.wach = true; if (g.zustand === "ruhe" || g.zustand === "zurueck") { g.zustand = "wach"; g.t = 0; } } };
  SW.hoere("kampf", d => { if (typeof W !== "undefined" && W && d && !d.vonGegner && (d.gruppe || d.id)) G.wecke(d.gruppe || d.id); });
  const feindlich = g => { const A = G.ARTEN[g.art], D = gruppen()[g.gruppe] || {}; if (A.mensch) return !!(D.feind || streit[g.gruppe]); if (g.art === "ausstand") return schuldet() && nachtOderNebel(); return D.feind !== false; };

  // ---- Bewegen -----------------------------------------------------------------------------------------------------------------------------
  // Schritt in eine Richtung; gibt zurück, wie viel vom Schritt gelang (0 = Wand, tiefes Wasser, Stufe)
  function ruecke(g, dx, dz) {
    const k = g.karte, ax = g.x, az = g.z; if (!WELT.begehbar(k, ax, az, ax + dx, az + dz, 0.7)) return 0;
    const p = KOL.schiebe(k, ax + dx, az + dz, g.r * 0.8); if (k === "aussen" && W.wasser - WELT.tritt(k, p[0], p[1]) > GEL.STEHT) return 0;
    g.x = p[0]; g.z = p[1]; const soll = Math.hypot(dx, dz); return soll > 1e-6 ? ((g.x - ax) * dx + (g.z - az) * dz) / (soll * soll) : 1;
  }
  function laufe(g, w, v, dt, dreh) { g.v = v; if (dreh) g.blick = drehe(g.blick, w, dreh, dt); return ruecke(g, Math.cos(w) * v * dt, Math.sin(w) * v * dt); }
  function zu(g, x, z, v, dt, dreh) { const dx = x - g.x, dz = z - g.z, d = Math.hypot(dx, dz); if (d < 0.05) { g.v = 0; return d; } laufe(g, Math.atan2(dz, dx), Math.min(v, d / dt), dt, dreh === undefined ? 8 : dreh); return d; }
  const setze = (g, zustand, t) => { g.zustand = zustand; g.t = t || 0; g.traf = false; };
  const wanke = (g, zustand, dauer) => { setze(g, zustand); g.bis = dauer; };              // taumelt oder getroffen für eine feste Dauer
  const angreifer = () => { let n = 0; for (const g of W.gegner) if (ANSAGEND[g.zustand] && !g.aus) n++; return n; };
  const darf = g => g.cd <= 0 && angreifer() < G.HOECHSTENS && !(W.spieler.tat && W.spieler.tat.art === "liegt");
  // Stoß gegen die Spielfigur, wenn sie in Reichweite und im Bogen vor dem Gegner steht
  function stosse(g, sp, weite, bogen, o) {
    const dx = sp.x - g.x, dz = sp.z - g.z, d = Math.hypot(dx, dz); if (d > weite + sp.r + g.r) return null; if (d > g.r + sp.r + 0.2 && Math.abs(winkel(Math.atan2(dz, dx) - g.blick)) > bogen) return null;
    const A = G.ARTEN[g.art], e = KMP.aufSpieler(g, Object.assign({ schaden: A.schaden * (g.leit ? 1.15 : 1), art: g.art }, o));
    if (e === "pariert") { wanke(g, "taumelt", o && o.taumel || 1.4); g.kx -= Math.cos(g.blick) * 3; g.kz -= Math.sin(g.blick) * 3; g.cd = 0.8; }
    return e;
  }

  // ---- Besiegt: Tiere fliehen oder legen sich, Menschen geben auf, Ausstände lösen sich auf -------------------------------------------------------
  function besiege(g, zustand) {
    if (g.aus) return; g.aus = true; g.wach = false; setze(g, zustand || (g.art === "hund" ? "flieht" : G.ARTEN[g.art].mensch ? "gibtauf" : g.art === "ausstand" ? "aufgeloest" : "liegt"));
    if (W.ziel === g) W.ziel = null; SW.sende("besiegt", { wer: g.id, gruppe: g.gruppe, x: g.x, y: g.y, z: g.z });
    const r = rudel[g.gruppe]; if (!r || r.fertig || r.l.some(o => !o.aus)) return; r.fertig = true;
    const D = gruppen()[g.gruppe] || {}; if (g.art !== "ausstand" && D.dauer !== false) W.stand.besiegt[g.gruppe] = 1;     // Ausstände kommen mit dem nächsten Nebel wieder
    SW.sende("besiegt", { wer: null, gruppe: g.gruppe, alle: true, x: g.x, y: g.y, z: g.z }); if (D.nachher) WELT.wirke(D.nachher); else SW.sende("stand", {});
  }
  // ---- Treffer der Spielfigur (oder eines Helfers) auf einen Gegner ----------------------------------------------------------------------------
  G.treffer = function (g, tr) {
    if (g.aus || g.zustand === "weicht") return "vorbei"; const A = G.ARTEN[g.art], von = Math.atan2(tr.vz - g.z, tr.vx - g.x), rel = Math.abs(winkel(von - g.blick)), offen = g.zustand === "offen" || g.zustand === "taumelt" || g.zustand === "betaeubt";
    let f = 1, art = "hieb";
    if (A.geist) {                                                                // Nebelgestalten: nur die offene Kerbe zählt
      if (!offen) return "nebel"; g.zuck = 1;
      if (g.art === "grosser") { if (gross) { gross.fortschritt = Math.min(1, gross.fortschritt + 0.04); gross.treffer++; } wanke(g, "taumelt", 2.4); g.kx -= Math.cos(g.blick) * 4; g.kz -= Math.sin(g.blick) * 4; g.figur.h.offen = 0; return "kerbe"; }
      g.kerben -= 1; g.leben = g.kerben; g.figur.h.kerben = g.kerben; if (g.kerben <= 0) besiege(g); return "kerbe";
    }
    if (g.art === "kneifer") { if (!offen && rel < 1.15) { f = tr.schwer ? 0.5 : 0.15; art = "panzer"; } else if (offen && rel > 0.85) f = 1.6; }
    if (g.art === "ochse") f = g.zustand === "betaeubt" ? 1.5 : (rel < 0.8 ? 0.6 : 1);
    if (!g.wach && !A.mensch) { g.wach = true; if (g.zustand === "ruhe" || g.zustand === "zurueck") setze(g, "wach"); f *= 1.3; } else if (!g.wach && A.mensch) G.wecke(g.gruppe);
    g.leben -= tr.schaden * f; g.zuck = 1; const st = (tr.stoss || 2) * (art === "panzer" ? 0.3 : 1) / (g.schwer ? 4 : 1); g.kx -= Math.cos(von) * st; g.kz -= Math.sin(von) * st;
    if (g.leben <= (A.mensch ? g.lebenMax * 0.25 : 0)) { g.leben = Math.max(g.leben, A.mensch ? 1 : 0); besiege(g); return art; }
    if (g.art === "hund" && g.leit && g.leben < g.lebenMax * 0.4) { const r = rudel[g.gruppe]; if (r) { r.weicht = true; for (const o of r.l) besiege(o, "flieht"); } else besiege(g, "flieht"); return art; }
    const wankt = art !== "panzer" && (A.stand === 0 || (A.stand === 1 && (tr.schwer || tr.wirft || offen)));
    if (wankt && g.zustand !== "betaeubt" && g.zustand !== "offen") { wanke(g, "getroffen", tr.wirft || tr.schwer ? 0.7 : 0.32); g.cd = Math.max(g.cd, 0.5); }
    return art;
  };

  // ---- Verhalten je Art. Jede Funktion bekommt den Gegner, dt, die Spielfigur, Abstand d und Richtung w zur Spielfigur ---------------------------
  const TUN = {};
  // Torfkneifer: geht seitwärts im Bogen, hebt die Schere (Ansage), stößt gerade vor; danach steht er offen und dreht sich nicht mit
  TUN.kneifer = function (g, dt, sp, d, w) {
    const A = G.ARTEN.kneifer, z = g.zustand;
    if (z === "wach") {
      g.blick = drehe(g.blick, w, 3.2, dt); g.seiteT -= dt; if (g.seiteT <= 0) { g.seiteT = 1.4 + zufall() * 1.4; g.seite = -g.seite; }
      const weit = Math.hypot(g.x - g.hx, g.z - g.hz), heim = Math.atan2(g.hz - g.z, g.hx - g.x);
      if (weit > A.leine - 1.5) laufe(g, heim, A.tempo, dt); else laufe(g, w + g.seite * (d > 3 ? 1.1 : d < 2 ? 2.2 : Math.PI / 2), A.tempo, dt);
      if (d < 3.6 && darf(g) && Math.abs(winkel(w - g.blick)) < 0.5) setze(g, "ansage");
    } else if (z === "ansage") { g.v = 0; if (g.t < A.ansage * 0.6) g.blick = drehe(g.blick, w, 5, dt); if (g.t >= A.ansage) { setze(g, "angriff"); SW.sende("hieb", { wer: g.id, nr: 1, waffe: "schere", x: g.x, y: g.y + 0.4, z: g.z, blick: g.blick }); } }
    else if (z === "angriff") { laufe(g, g.blick, 11, dt); if (!g.traf && stosse(g, sp, 0.75, 0.9, { stoss: 5 })) g.traf = true; if (g.t >= 0.28 && g.zustand === "angriff") { setze(g, "offen"); g.cd = 1.0 + zufall() * 0.6; } }
    else if (z === "offen") { g.v = 0; if (g.t >= 1.4) setze(g, "wach"); }
  };
  // Riedhunde: kreisen als Rudel; einer täuscht von vorn an, ein anderer (meist der Leithund) duckt sich im Rücken und springt
  TUN.hund = function (g, dt, sp, d, w) {
    const A = G.ARTEN.hund, z = g.zustand, r = rudel[g.gruppe] || { dreh: 0, l: [g] };
    if (z === "wach") {
      const lebende = r.l.filter(o => !o.aus), i = lebende.indexOf(g), n = lebende.length, a = r.dreh + i * TAU / n + (g.leit ? 0 : 0.3), R = 3.9 + (i % 2) * 0.5;
      const zx = sp.x + Math.cos(a) * R, zz = sp.z + Math.sin(a) * R, dz = Math.hypot(zx - g.x, zz - g.z); zu(g, zx, zz, dz > 2.5 ? A.tempo : 3.2, dt, 9); if (dz < 1.2) g.blick = drehe(g.blick, w, 8, dt);
    } else if (z === "taeuscht") {                                                // Scheinangriff: kurz heran und wieder zurück, ohne zu beißen
      g.blick = drehe(g.blick, w, 12, dt); if (g.t < 0.32) { if (d > 1.9) laufe(g, w, 8, dt); } else laufe(g, w + Math.PI, 5, dt); if (g.t >= 0.75) setze(g, "wach");
    } else if (z === "ansage") { g.v = 0; g.blick = drehe(g.blick, w, 10, dt); if (g.t >= A.ansage) { setze(g, "angriff"); g.sprung = w; SW.sende("hieb", { wer: g.id, nr: 1, waffe: "biss", x: g.x, y: g.y + 0.5, z: g.z, blick: g.blick }); } }
    else if (z === "angriff") { g.blick = g.sprung; laufe(g, g.sprung, 12.5, dt); if (!g.traf && stosse(g, sp, 0.55, 1.0, { stoss: 3, taumel: 1.2 })) g.traf = true; if (g.t >= 0.27 && g.zustand === "angriff") { setze(g, "offen"); g.cd = 1.2; } }
    else if (z === "offen") { g.v = 0; if (g.t >= 0.55) setze(g, "wach"); }
  };
  function rudelTakt(id, r, dt, sp) {                                             // wer aus dem Rudel täuscht, wer beißt
    r.dreh += dt * 0.55; r.t -= dt; if (r.t > 0) return; const frei = r.l.filter(g => !g.aus && g.wach && g.zustand === "wach"); if (!frei.length || r.l.some(g => ANSAGEND[g.zustand] || g.zustand === "taeuscht")) { r.t = 0.3; return; }
    const hinten = g => Math.abs(winkel(Math.atan2(g.z - sp.z, g.x - sp.x) - sp.blick)) + (g.leit ? 0.5 : 0) - (Math.hypot(g.x - sp.x, g.z - sp.z) > 5.5 ? 2 : 0); frei.sort((a, b) => hinten(b) - hinten(a));
    const beisser = frei[0], tauscher = frei.length > 1 ? frei[frei.length - 1] : null; if (!darf(beisser) || Math.hypot(beisser.x - sp.x, beisser.z - sp.z) > 5.5) { r.t = 0.3; return; }
    if (tauscher && zufall() < 0.8) setze(tauscher, "taeuscht"); setze(beisser, "ansage", tauscher ? -0.25 : 0); r.t = 1.5 + zufall() * 1.1 + (frei.length < 2 ? 0.7 : 0);
  }
  // Jochochse: scharrt (Ansage), rennt gerade, braucht lange zum Wenden; rennt er gegen Wand oder Baum, ist er betäubt
  TUN.ochse = function (g, dt, sp, d, w) {
    const A = G.ARTEN.ochse, z = g.zustand;
    if (z === "wach") { g.v = 0; g.blick = drehe(g.blick, w, 2.4, dt); if (d < 17 && darf(g) && Math.abs(winkel(w - g.blick)) < 0.35) setze(g, "ansage"); }
    else if (z === "ansage") { g.v = 0; if (g.t < A.ansage - 0.3) g.blick = drehe(g.blick, w, 3.5, dt); if (g.t >= A.ansage) { setze(g, "angriff"); g.strecke = Math.min(24, d + 7); SW.sende("hieb", { wer: g.id, nr: 1, waffe: "horn", x: g.x, y: g.y + 1, z: g.z, blick: g.blick }); } }
    else if (z === "angriff") {
      const v = Math.min(A.tempo, 3 + g.t * 22), teil = laufe(g, g.blick, v, dt); g.strecke -= v * dt;
      if (teil < 0.45 && g.t > 0.25) { setze(g, "betaeubt"); g.v = 0; g.cd = 1; W.ruck = Math.max(W.ruck, d < 12 ? 0.5 : 0.15); SW.sende("treffer", { wer: g.id, an: "wand", x: g.x, y: g.y + 1, z: g.z, blick: g.blick, stark: 1, waffe: "horn", art: "rums" }); return; }
      if (!g.traf && stosse(g, sp, 0.6, 0.85, { stoss: 9, parierbar: false })) g.traf = true;
      if (g.strecke <= 0) setze(g, "wende");
    } else if (z === "wende") { g.v = Math.max(0, 6 - g.t * 6); laufe(g, g.blick, g.v, dt); if (g.t > 0.7) g.blick = drehe(g.blick, w, 1.3, dt); if (g.t >= 2.2) { setze(g, "wach"); g.cd = 0.5; } }
    else if (z === "betaeubt") { g.v = 0; if (g.t >= 2.8) setze(g, "wach"); }
  };
  // Losgänger: hält Abstand, geht seitlich, täuscht an, weicht Schlägen aus, die er kommen sieht, und wirft aus der Entfernung Torfasche
  TUN.losgaenger = function (g, dt, sp, d, w) {
    const A = G.ARTEN.losgaenger, z = g.zustand, tat = sp.tat;
    if (tat && tat.art === "schlag" && tat !== g.sah && tat.t < tat.aus && d < sp.werte.reichweite + 1.2 && (z === "wach" || z === "ansage" || z === "taeuscht")) {   // sieht den Schlag kommen
      g.sah = tat; if (zufall() < klemme(0.2 + (tat.aus - 0.18) * 3.2, 0.15, 0.85)) { setze(g, "weicht"); g.sprung = w + Math.PI + g.seite * 0.6; return; }
    }
    if (z === "wach") {
      g.blick = drehe(g.blick, w, 9, dt); g.seiteT -= dt; if (g.seiteT <= 0) { g.seiteT = 1 + zufall() * 1.5; g.seite = -g.seite; } g.ascheT = (g.ascheT === undefined ? 4 : g.ascheT) - dt;
      laufe(g, w + g.seite * (d > 3.6 ? 0.7 : d < 2.6 ? 2.3 : Math.PI / 2), d > 6 ? A.tempo : 2.4, dt);
      if (d > 3.4 && d < 7.5 && g.ascheT <= 0 && darf(g)) { setze(g, "wirft"); g.ascheT = 9 + zufall() * 4; }
      else if (d < 4.2 && darf(g)) { if (zufall() < 0.35) { setze(g, "taeuscht"); g.cd = 0.5 + zufall() * 0.5; } else setze(g, "ansage"); }
    } else if (z === "taeuscht") { g.blick = drehe(g.blick, w, 10, dt); if (g.t < 0.25) { if (d > 2.2) laufe(g, w, 5, dt); } else laufe(g, w + Math.PI, 3.5, dt); if (g.t >= 0.6) setze(g, "wach"); }
    else if (z === "ansage") { g.blick = drehe(g.blick, w, 8, dt); if (d > 1.7) laufe(g, w, 4.6, dt); else g.v = 0; if (g.t >= A.ansage) { setze(g, "angriff"); SW.sende("hieb", { wer: g.id, nr: 1, waffe: "messer", x: g.x, y: g.y + 1.1, z: g.z, blick: g.blick }); } }
    else if (z === "angriff") { g.v = 0; if (!g.traf && g.t >= 0.08 && (g.traf = true) && stosse(g, sp, 1.6, 0.9, { stoss: 3 })) g.traf = true; if (g.t >= 0.3 && g.zustand === "angriff") { setze(g, "offen"); g.cd = 0.9 + zufall() * 0.8; } }
    else if (z === "offen") { g.v = 0; if (g.t >= 0.55) setze(g, "wach"); }
    else if (z === "weicht") { laufe(g, g.sprung, 8 * (1 - g.t / 0.32), dt); if (g.t >= 0.32) { setze(g, "wach"); g.cd = Math.max(g.cd, 0.4); } }
    else if (z === "wirft") {
      g.v = 0; g.blick = drehe(g.blick, w, 8, dt);
      if (g.t >= 0.7) {
        setze(g, "offen"); g.cd = 1; const sieht = Math.abs(winkel(Math.atan2(g.z - sp.z, g.x - sp.x) - sp.blick)) < 1.7, deckt = sp.tat && sp.tat.art === "block" && sieht;
        SW.sende("asche", { x: g.x, y: g.y + 1.4, z: g.z, zx: sp.x, zz: sp.z, trifft: d < 8.5 && sieht && !deckt && sp.unverw <= 0 });
        if (d < 8.5 && sieht && !deckt && sp.unverw <= 0) { sp.blind = 2.6; W.ziel = null; SW.sende("meldung", { text: "Torfasche in den Augen!", art: "blind", dauer: 2.6 }); }
      }
    }
  };
  // Spatenleute: weite, langsame Hiebe. Immer nur einer schlägt, der andere wartet seitlich und kommt danach
  TUN.spatenmann = function (g, dt, sp, d, w) {
    const A = G.ARTEN.spatenmann, z = g.zustand, r = rudel[g.gruppe] || { l: [g], dran: 0 }, lebende = r.l.filter(o => !o.aus), dran = lebende[r.dran % lebende.length] === g;
    if (z === "wach") {
      g.blick = drehe(g.blick, w, 5, dt);
      if (dran) { if (d > 2.1) laufe(g, w, A.tempo, dt); else g.v = 0; if (d < 2.5 && darf(g)) setze(g, "ansage"); }
      else { const i = lebende.indexOf(g), a = Math.atan2(g.z - sp.z, g.x - sp.x) + (i % 2 ? 0.5 : -0.5) * dt, zx = sp.x + Math.cos(a) * 4, zz = sp.z + Math.sin(a) * 4; if (Math.abs(d - 4) > 0.4) zu(g, zx, zz, 2.2, dt, 0); else g.v = 0; }
    } else if (z === "ansage") { g.v = 0; if (g.t < A.ansage * 0.55) g.blick = drehe(g.blick, w, 4, dt); if (g.t >= A.ansage) { setze(g, "angriff"); SW.sende("hieb", { wer: g.id, nr: 4, waffe: "torfspaten", x: g.x, y: g.y + 1.2, z: g.z, blick: g.blick }); } }
    else if (z === "angriff") { g.v = 0; if (!g.traf && g.t >= 0.1 && (g.traf = true)) stosse(g, sp, 2.1, 1.45, { stoss: 5.5, taumel: 1.7 }); if (g.t >= 0.4 && g.zustand === "angriff") { setze(g, "offen"); g.cd = 1.0; r.dran = (r.dran + 1) % Math.max(1, lebende.length); } }
    else if (z === "offen") { g.v = 0; if (g.t >= 1.15) setze(g, "wach"); }
  };
  // Herrenloser Ausstand: langsam, stößt weit und schmal, zehrt Ausdauer; danach liegt die Kerbe offen
  TUN.ausstand = function (g, dt, sp, d, w) {
    const A = G.ARTEN.ausstand, z = g.zustand;
    if (z === "wach") { g.blick = drehe(g.blick, w, 3, dt); if (d > 2.7) laufe(g, w, A.tempo, dt); else g.v = 0; if (d < 3.3 && darf(g) && Math.abs(winkel(w - g.blick)) < 0.3) setze(g, "ansage"); }
    else if (z === "ansage") { g.v = 0; if (g.t < A.ansage * 0.65) g.blick = drehe(g.blick, w, 3, dt); if (g.t >= A.ansage) { setze(g, "angriff"); SW.sende("hieb", { wer: g.id, nr: 1, waffe: "nebel", x: g.x, y: g.y + 1.3, z: g.z, blick: g.blick }); } }
    else if (z === "angriff") { g.v = 0; if (!g.traf && g.t >= 0.1 && (g.traf = true)) stosse(g, sp, 3.5, 0.32, { zehrt: A.zehrt, leer: 9, stoss: 6, taumel: 2.0, art: "zehren" }); if (g.t >= 0.35 && g.zustand === "angriff") { setze(g, "offen"); g.cd = 1.2; } }
    else if (z === "offen") { g.v = 0; if (g.t >= 1.7) setze(g, "wach"); }
  };

  // ---- Der Große Ausstand: nicht zu besiegen. Er drängt in Wellen auf eine Linie zu (dort geht jemand durchs Wasser); Parieren und Treffer
  // auf die offene Kerbe werfen ihn zurück. fortschritt 0..1 = wie weit der Gang durchs Wasser ist; halt 1..0 = wie lange der Alte noch steht -----
  G.grosser = function (o) {
    if (gross) gross.ende(); const p = o.linie || [[o.x, o.z - 14], [o.x + 0.1, o.z - 14]], L = Array.isArray(p[0]) ? p : [[p.x, p.z], [p.x + 0.1, p.z]];
    const g = G.setze("grosser", o.x, o.z, "grosser", o.karte); g.wach = true; setze(g, "welle"); g.kerben = o.kerben || 4; g.figur.h.kerben = g.kerben; g.figur.geist = 0.8;
    gross = { g, kerben: g.kerben, kraft: klemme(o.kraft || 3, 1, 3), helfer: o.helfer || 0, linie: L, fortschritt: 0, halt: 1, ergebnis: null, treffer: 0, pariert: 0, welle: 1, offen: -1, wt: 0,
      dauer: o.dauer || Math.max(20, 24 + 7 * g.kerben - 6 * (o.helfer || 0)), sx: o.x, sz: o.z, ende() { W.gegner = W.gegner.filter(q => q !== g); if (W.ziel === g) W.ziel = null; if (gross === this) gross = null; } };
    return gross;
  };
  TUN.grosser = function (g, dt, sp, d, w) {
    const o = gross, A = G.ARTEN.grosser, z = g.zustand; if (!o) return; const [a, b] = o.linie, q = SW.strecke(g.x, g.z, a[0], a[1], b[0], b[1]), zx = a[0] + (b[0] - a[0]) * q[1], zz = a[1] + (b[1] - a[1]) * q[1], wl = Math.atan2(zz - g.z, zx - g.x), nah = d < 4.6;
    if (o.ergebnis) { g.v = 0; return; }
    const tempo = (0.95 + 0.11 * o.kerben) * (1 + 0.12 * (o.welle - 1)), anDerLinie = q[0] < 1.1;
    if (anDerLinie && z !== "taumelt") o.halt -= dt * (0.035 + 0.011 * o.kerben) * (4 - o.kraft) / (1 + 0.5 * o.helfer) * 1.6; else o.fortschritt += dt / o.dauer;
    if (o.halt <= 0) { o.halt = 0; o.ergebnis = "gebrochen"; SW.sende("grosser", { ergebnis: o.ergebnis }); return; } if (o.fortschritt >= 1) { o.fortschritt = 1; o.ergebnis = "gehalten"; setze(g, "ebbe"); SW.sende("grosser", { ergebnis: o.ergebnis }); return; }
    if (z === "welle" || z === "drueckt") {
      o.wt += dt; if (nah) g.blick = drehe(g.blick, w, 2.2, dt); else g.blick = drehe(g.blick, wl, 2, dt);
      if (!anDerLinie) { laufe(g, wl, tempo, dt); g.zustand = "welle"; } else { g.v = 0; g.zustand = "drueckt"; }
      if (nah && darf(g) && Math.abs(winkel(w - g.blick)) < 0.5) setze(g, "ansage"); else if (o.wt > 7 + o.kerben && !anDerLinie) { setze(g, "ebbe"); o.wt = 0; o.welle++; }
    } else if (z === "ansage") { g.v = 0; if (g.t < A.ansage * 0.6) g.blick = drehe(g.blick, w, 2.5, dt); if (g.t >= A.ansage) { setze(g, "angriff"); SW.sende("hieb", { wer: g.id, nr: 1, waffe: "nebel", x: g.x, y: g.y + 2, z: g.z, blick: g.blick }); } }
    else if (z === "angriff") { g.v = 0; if (!g.traf && g.t >= 0.12 && (g.traf = true)) { const e = stosse(g, sp, 4.2, 0.6, { zehrt: A.zehrt, leer: 10, stoss: 8, taumel: 1.7, art: "zehren" }); if (e === "pariert") { o.pariert++; g.kx -= Math.cos(g.blick) * 5; g.kz -= Math.sin(g.blick) * 5; g.figur.h.offen = 1 + (o.offen = (o.offen + 1) % o.kerben); } } if (g.t >= 0.4 && g.zustand === "angriff") { setze(g, "offen"); o.offen = (o.offen + 1) % o.kerben; g.figur.h.offen = 1 + o.offen; g.cd = 1.4; } }
    else if (z === "offen") { g.v = 0; if (g.t >= 2.0) { setze(g, "welle"); g.figur.h.offen = 0; } }
    else if (z === "ebbe") { laufe(g, wl + Math.PI, 1.3, dt, 0); if (g.t >= 2.4) setze(g, "welle"); }
  };

  // ---- Schritt aller Gegner ----------------------------------------------------------------------------------------------------------------
  G.schritt = function (dt) {
    const sp = W.spieler, liegt = sp.tat && sp.tat.art === "liegt"; let wache = false;
    for (const id in rudel) { const r = rudel[id]; if (r.l[0] && r.l[0].art === "hund" && r.l.some(g => g.wach)) rudelTakt(id, r, dt, sp); }
    for (let i = W.gegner.length - 1; i >= 0; i--) {
      const g = W.gegner[i], A = G.ARTEN[g.art], h = g.figur.h; if (g.karte !== W.karte) continue;
      const dx = sp.x - g.x, dz = sp.z - g.z, d = Math.hypot(dx, dz), w = Math.atan2(dz, dx); g.t += dt; g.cd -= dt; g.zuck = Math.max(0, g.zuck - dt * 3.5); g.v = 0; const ax = g.x, az = g.z;
      if (Math.abs(g.kx) + Math.abs(g.kz) > 0.05) { ruecke(g, g.kx * dt, g.kz * dt); const k = Math.exp(-dt * 7); g.kx *= k; g.kz *= k; }     // Rückstoß klingt ab
      if (g.aus) {                                                                // besiegt: fliehen und verschwinden, hinsetzen, liegen, verwehen
        if (g.zustand === "flieht") { laufe(g, w + Math.PI + Math.sin(g.t * 3 + h.id) * 0.3, 7, dt, 10); if (g.t > 4 || d > 32) g.weg = true; }
        else if (g.zustand === "aufgeloest") { g.figur.geist = Math.max(0, 0.7 - g.t * 0.6); if (g.t > 1.3) g.weg = true; }
        else if (g.zustand === "liegt" && g.art === "kneifer" && g.t > 3) g.weg = true;
        if (g.weg) { W.gegner.splice(i, 1); continue; }
      } else { zustand(g, A, dt, sp, d, w, liegt); if (g.wach) wache = true; }
      // Höhe, Haltung
      const boden = WELT.tritt(g.karte, g.x, g.z); g.y = SW.naehere(g.y, boden, 14, dt); const v = Math.hypot(g.x - ax, g.z - az) / dt;
      h.t += dt; h.ph += v * dt * 0.8; h.geh = SW.naehere(h.geh, klemme(v / 2.5, 0, 1), 10, dt); h.lauf = SW.naehere(h.lauf, klemme((v - 4) / 3, 0, 1), 8, dt); h.zuck = g.zuck;
      h.aus = g.zustand === "ansage" || g.zustand === "wirft" ? klemme(g.t / (g.zustand === "wirft" ? 0.7 : A.ansage), 0, 1) : SW.naehere(h.aus, 0, 12, dt); h.hieb = g.zustand === "angriff" ? klemme(g.t / 0.35, 0, 1) : -1;
      h.liegt = SW.naehere(h.liegt, g.zustand === "liegt" || g.zustand === "betaeubt" ? 1 : 0, 6, dt); h.sitz = g.zustand === "gibtauf" ? 0.01 : 0; if (g.art !== "grosser") h.offen = g.zustand === "offen" || g.zustand === "taumelt" ? 1 : 0;
      g.figur.haltung = g.zustand === "gibtauf" ? "hocken" : g.zustand === "liegt" ? "liegen" : g.wach ? "kampf" : (h.geh > 0.05 ? "gehen" : "stehen");
    }
    // Gegner schieben sich gegenseitig weg
    const l = W.gegner; for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) if (!l[i].aus && !l[j].aus && Math.abs(l[i].x - l[j].x) < 2.5) KOL.weiche(l[i], l[j], l[i].r, l[j].r, l[i].schwer ? 0.1 : l[j].schwer ? 0.9 : 0.5, 0.5);
    W.kampf = wache;
  };
  function zustand(g, A, dt, sp, d, w, liegt) {
    const z = g.zustand, fern = Math.hypot(g.x - g.hx, g.z - g.hz);
    if (z === "taumelt" || z === "getroffen") { if (g.t >= g.bis) { setze(g, g.art === "grosser" ? "welle" : "wach"); g.wach = true; } return; }
    if (!g.wach) {
      if (z === "zurueck") {                                                      // heim und heilen
        g.leben = Math.min(g.lebenMax, g.leben + g.lebenMax * 0.12 * dt); if (g.kerben !== undefined && g.art === "ausstand") { g.kerben = A.leben; g.figur.h.kerben = g.kerben; g.leben = g.kerben; }
        if (zu(g, g.hx, g.hz, Math.min(A.tempo, 3.2), dt) < 0.4 || g.t > 20) { setze(g, "ruhe"); g.leben = g.lebenMax; }
        if (g.t > 2 && d < A.sicht * 0.6 && feindlich(g) && !liegt) { g.wach = true; setze(g, "wach"); }
        return;
      }
      if (z !== "ruhe") setze(g, "ruhe");
      if (!liegt && d < A.sicht * (W.stand.kann.leise && sp.tempo < 2.6 ? 0.6 : 1) && feindlich(g) && (d < 4 || KOL.sicht(g.karte, g.x, g.z, sp.x, sp.z))) {
        g.wach = true; setze(g, "wach"); g.cd = Math.max(g.cd, 0.7); const r = rudel[g.gruppe];
        if (r) { for (const o of r.l) if (!o.aus && !o.wach && feindlich(o)) { o.wach = true; setze(o, "wach"); o.cd = 0.8 + zufall() * 0.8; } if (!r.geweckt) { r.geweckt = true; SW.sende("kampf", { gruppe: g.gruppe, vonGegner: true }); } }
      } else if (g.art === "ausstand" || g.art === "hund") { g.seiteT -= dt; if (g.seiteT <= 0) { g.seiteT = 2 + zufall() * 4; g.wx = g.hx + (zufall() - 0.5) * 6; g.wz = g.hz + (zufall() - 0.5) * 6; } if (g.wx !== undefined && Math.hypot(g.wx - g.x, g.wz - g.z) > 0.5) zu(g, g.wx, g.wz, 0.8, dt, 4); }   // streunt um seinen Platz
      return;
    }
    // wach: verliert das Interesse, wenn die Spielfigur weit weg ist, liegt oder er zu weit von seinem Platz ist
    const kneifer = g.art === "kneifer", zuWeit = liegt || d > (kneifer ? 11 : 19) || (!kneifer && fern > A.leine) || !feindlich(g);
    g.fern = zuWeit ? g.fern + dt : 0; if (g.art !== "grosser" && (g.fern > (liegt ? 1.2 : 3)) && !ANSAGEND[z] && z !== "angriff") { g.wach = false; g.fern = 0; setze(g, "zurueck"); if (W.ziel === g) W.ziel = null; return; }
    TUN[g.art](g, dt, sp, d, w);
  }
  return G;
})();
