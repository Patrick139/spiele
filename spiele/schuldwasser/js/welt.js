// welt.js — die laufende Welt W: anlegen aus dem Spielstand, Schritt (Uhr, Wasserstand, Wetter, Spielfigur, Gegner, Leute, Tiere), Kartenwechsel
// durch Türen, Zeitsprünge. Setzt kern, gelaende, karte_daten, koerper, wege voraus; SPL, KMP, GEG, LEU, KAM, BED, REG und alle Inhalte dürfen fehlen.
// Schnittstelle: WELT.neu(stand) → W · WELT.schritt(dt, eingabe) · WELT.wechsle(karte, x, z, blick) · WELT.durch(tuer) · WELT.sichtbar(eintrag)
// · WELT.vorspulen(stunden) · WELT.figur(id) · WELT.tritt(karte, x, z) · WELT.tiefe(x, z) · WELT.pruefe(text) · WELT.wirke(text) · WELT.umgefallen()
"use strict";
var W = null;
var WELT = (function () {
  const T = { PEGEL: { hoch: 0.75, normal: 0, tief: -0.95 }, GLEITEN: 40, FAEHRE: { hl: 3.3, hb: 1.7, bord: 0.32 } };
  const hat = { SPL: () => typeof SPL !== "undefined", GEG: () => typeof GEG !== "undefined", LEU: () => typeof LEU !== "undefined", KAM: () => typeof KAM !== "undefined", BED: () => typeof BED !== "undefined" };
  let sichtCache = new Map(), stegMarke = "", letzteZeit = 0, wasserVon = 0, wasserT = 1e9, wasserArt = "normal", gegendId = null, gegendT = 0, standNeu = false, gewarnt = {};

  // ---- Bedingungen und Wirkungen (über BED, wenn es da ist) -------------------------------------------------------------------------------
  T.pruefe = function (text) {
    if (!text) return true; if (!hat.BED() || !W) return true;
    try { return !!BED.pruefe(text, W.stand); } catch (e) { if (!gewarnt[text]) { gewarnt[text] = 1; if (typeof console !== "undefined") console.warn("Bedingung fehlerhaft: " + text + " (" + e.message + ")"); } return false; }
  };
  T.wirke = function (text) { if (!text || !W) return; if (hat.BED()) BED.wirke(text, W.stand); SW.sende("stand", {}); };
  T.sichtbar = function (e) {                                                    // gilt die Bedingung eines Dings? Gemerkt bis zur nächsten Nachricht „stand“
    if (!e) return false; if (!e.wenn && !e.einmal && !e.id) return true; let v = sichtCache.get(e);
    if (v === undefined) { v = T.pruefe(e.wenn) && !(W && e.id && W.stand.genommen[e.id] && (e.einmal || e.art === "nehmen")); sichtCache.set(e, v); }
    return v;
  };
  SW.hoere("stand", () => { sichtCache.clear(); standNeu = true; });

  // ---- Boden: Gelände, Stege, Fähre; Wassertiefe ----------------------------------------------------------------------------------------------
  function stegeSetzen() {
    if (typeof ORTE === "undefined") return; const l = []; let marke = "";
    for (const s of ORTE.STEGE || []) {
      if (s.wenn && !T.pruefe(s.wenn)) continue; marke += s.id + ",";
      const p = s.linie ? GEL.BOHLEN[s.linie] : s.punkte, fl = GEL.bohlenFlaechen(p, s.breite, s.y);
      if (s.rampe !== undefined && fl.length === 1) { fl[0][5] = s.rampe; fl[0][6] = s.y; }   // Rampe: am ersten Punkt (Land) so hoch wie „rampe“, am letzten auf y
      for (const f of fl) l.push(f);
    }
    for (const t of ORTE.TRITTSTEINE || []) l.push([t[0], t[1], 0.5, 0.5, 0, 0.12]);
    if (marke !== stegMarke || !GEL.flaechen.length) { const neu = stegMarke !== "" && marke !== stegMarke; stegMarke = marke; GEL.setzeFlaechen(l); if (neu) WEG.neu("alles"); }
  }
  function aufFaehre(x, z) { const f = W && W.faehre; if (!f || W.karte !== "aussen") return false; const c = Math.cos(f.dreh), s = Math.sin(f.dreh), dx = x - f.x, dz = z - f.z; return Math.abs(dx * c + dz * s) <= T.FAEHRE.hb && Math.abs(-dx * s + dz * c) <= T.FAEHRE.hl; }
  T.aufFaehre = aufFaehre;
  T.tritt = function (karte, x, z) { if (karte !== "aussen") return 0; const y = GEL.tritt(x, z); return aufFaehre(x, z) ? Math.max(y, W.faehre.y) : y; };
  T.tiefe = function (x, z) { if (!W || W.karte !== "aussen") return 0; const t = W.wasser - T.tritt("aussen", x, z); return t > 0 ? t : 0; };
  // darf eine Figur von (ax, az) nach (bx, bz) treten? Zu tiefes Wasser und zu hohe Stufen sperren.
  T.begehbar = function (karte, ax, az, bx, bz, stufe) {
    if (karte !== "aussen") return true; if (bx < 1 || bz < 1 || bx > GEL.B - 1 || bz > GEL.T - 1) return false;
    const yb = T.tritt(karte, bx, bz); if (W.wasser - yb > GEL.STEHT) return false;
    const d = Math.hypot(bx - ax, bz - az); if (d < 1e-5) return true; const k = Math.max(1, 0.5 / d), px = ax + (bx - ax) * k, pz = az + (bz - az) * k;   // einen halben Meter voraus fühlen
    return T.tritt(karte, px, pz) - T.tritt(karte, ax, az) <= (stufe || 0.62);
  };

  // ---- Anlegen ---------------------------------------------------------------------------------------------------------------------------
  T.neu = function (stand) {
    GEL.start(); const s = stand || {};
    for (const [k, v] of Object.entries({ f: {}, ruf: { wort: 0, ruecken: 0 }, dinge: {}, an: {}, kann: {}, schuld: {}, versprechen: {}, aufgaben: {}, fort: {}, besiegt: {}, genommen: {} })) if (!s[k]) s[k] = v;
    if (s.uhr === undefined) s.uhr = 7.5; if (!s.tag) s.tag = 1; if (!s.phase) s.phase = 1; if (!s.wasser) s.wasser = "normal"; if (!s.lebenMax) s.lebenMax = 100; if (s.leben === undefined) s.leben = s.lebenMax; if (!s.ausdauerMax) s.ausdauerMax = 100; if (!s.gespielt) s.gespielt = 0;
    const P = typeof ORTE !== "undefined" ? ORTE.PLAETZE : {}; if (!s.ort) s.ort = { karte: "aussen", x: (P.platz || { x: 78 }).x, z: (P.platz || { z: 101 }).z, blick: -Math.PI / 2 };
    W = { stand: s, t: 0, karte: s.ort.karte || "aussen", wasser: T.PEGEL[s.wasser] || 0, wetter: { nebel: 0, regen: +s.f["welt.regen"] || 0, wind: 0.3, wolken: 0.3 }, spieler: null, leute: [], gegner: [], tiere: [], nah: null, ziel: null,
      kamera: { auge: [0, 3, 0], ziel: [0, 1, 0], fov: 1, gier: s.ort.blick || 0, nick: 0.25, abst: 4.6 }, faehre: { x: 78, y: 0.3, z: 75.5, dreh: 0, faehrt: false }, szene: null, dinge: [], halt: 0, ruck: 0, kampf: false, aussenOrt: { x: s.ort.x, z: s.ort.z } };
    sichtCache.clear(); stegMarke = ""; stegeSetzen(); wasserArt = s.wasser; wasserT = 1e9; WEG.neu("alles"); WEG.neu(W.wasser);
    if (W.karte === "aussen" && Math.abs(s.ort.x - 78) < 2.5 && s.ort.z > 52 && s.ort.z < 80) W.faehre.z = s.ort.z; else if (s.f["faehre.nord"]) W.faehre.z = 54.3;   // wer auf dem Fluss steht, steht auf der Fähre
    W.faehre.y = W.wasser + T.FAEHRE.bord; W.faehre.vx = W.faehre.x; W.faehre.vz = W.faehre.z;
    if (hat.SPL()) SPL.neu(); else W.spieler = { x: s.ort.x, y: 0, z: s.ort.z, blick: s.ort.blick || 0, r: 0.32, leben: s.leben, lebenMax: s.lebenMax, ausdauer: s.ausdauerMax, ausdauerMax: s.ausdauerMax, tempo: 0, boden: "gras", tiefe: 0, gezogen: false, tat: null, atemlos: 0, figur: { modell: "spieler", haltung: "stehen", h: {} } };
    wetter(999); if (hat.LEU()) LEU.lade(); if (hat.GEG()) GEG.lade(); tiereAnlegen(); dingeListe();
    letzteZeit = s.tag * 24 + s.uhr; gegendId = null; gegendT = 0; standNeu = false; if (hat.KAM()) KAM.setze();
    return W;
  };
  function dingeListe() {
    W.dinge = []; if (typeof AUSLOESER === "undefined") return;
    for (const e of AUSLOESER) if (e.modell && (e.karte || "aussen") === W.karte && T.sichtbar(e)) W.dinge.push({ id: e.id, art: e.modell, x: e.x, y: e.y === undefined ? T.tritt(W.karte, e.x, e.z) : e.y, z: e.z, blick: e.blick || 0, offen: !!W.stand.genommen[e.id] });
  }

  // ---- Uhr, Wasser, Wetter ---------------------------------------------------------------------------------------------------------------
  function uhr(dt) {
    const s = W.stand, vor = Math.floor(s.uhr); s.uhr += dt / 60; s.gespielt += dt;
    if (s.uhr >= 24) { s.uhr -= 24; s.tag++; }
    if (Math.floor(s.uhr) !== vor) { sichtCache.clear(); standNeu = true; SW.sende("stunde", { uhr: Math.floor(s.uhr), tag: s.tag }); }
    letzteZeit = s.tag * 24 + s.uhr;
  }
  function wasser(dt, sofort) {
    const s = W.stand, ziel = T.PEGEL[s.wasser] === undefined ? 0 : T.PEGEL[s.wasser];
    if (s.wasser !== wasserArt) { wasserArt = s.wasser; wasserVon = W.wasser; wasserT = 0; WEG.neu(ziel); SW.sende("wasserstand", { art: s.wasser }); }
    if (sofort) wasserT = 1e9;
    if (wasserT < T.GLEITEN) { wasserT += dt; W.wasser = SW.misch(wasserVon, ziel, SW.weich(wasserT / T.GLEITEN)); } else W.wasser = ziel;
    const f = W.faehre; f.y = W.wasser + T.FAEHRE.bord;
  }
  function wetter(dt) {
    const s = W.stand, w = W.wetter, u = s.uhr, o = W.aussenOrt, k = 1 - Math.exp(-dt * 0.12);
    const nacht = Math.max(SW.stufe(20, 22, u), SW.stufe(6, 4.5, u)), frueh = SW.stufe(4.3, 5.3, u) * SW.stufe(8.6, 7, u);
    const amFluss = SW.stufe(46, 16, Math.abs(o.z - GEL.flussMitte(o.x))), regen = SW.klemme(+s.f["welt.regen"] || 0, 0, 1);
    const nebel = Math.max(+s.f["welt.nebel"] || 0, nacht * GEL.imMoor(o.x, o.z) * 0.85, frueh * amFluss * 0.7, regen * 0.25);
    w.nebel += (nebel - w.nebel) * k; w.regen += (regen - w.regen) * k;
    w.wolken += (SW.klemme(0.25 + regen * 0.7 + 0.3 * (SW.feld(s.tag * 3.1 + u / 5, 7, 41) - 0.4), 0, 1) - w.wolken) * k;
    w.wind += (SW.klemme(0.2 + regen * 0.4 + 0.5 * SW.feld(s.tag * 5.7 + u / 2.3, 3, 43), 0, 1) - w.wind) * k;
  }
  function gegend(dt) {
    gegendT -= dt; if (gegendT > 0 || typeof ORTE === "undefined") return; gegendT = 0.5; let id = null, name = null;
    if (W.karte === "aussen") { const g = ORTE.gegend(W.spieler.x, W.spieler.z); if (g) { id = g.id; name = g.name; } } else { id = W.karte; name = ((ORTE.RAEUME || {})[W.karte] || {}).name || W.karte; }
    if (id !== gegendId) { gegendId = id; if (id) SW.sende("gegend", { id, name }); }
  }

  // ---- Tiere als Kulisse: Hühner am Stall, die Katze auf der Bank --------------------------------------------------------------------------------
  function tiereAnlegen() {
    W.tiere = []; if (typeof ORTE === "undefined") return; const st = ORTE.bau("huehnerhaus"), b = ORTE.PLAETZE.bank_gasthaus2;
    if (st) for (let i = 0; i < 5; i++) { const x = st.x + 1 + SW.rausch(i, 1, 77) * 5, z = st.z + 2.2 + SW.rausch(i, 2, 77) * 4; W.tiere.push({ art: "huhn", x, y: GEL.tritt(x, z), z, blick: i * 1.3, hx: x, hz: z, t: i * 0.7, v: 0, figur: { modell: "huhn", haltung: "stehen", h: { t: 0, id: i, geh: 0, ph: 0 } } }); }
    if (b) W.tiere.push({ art: "katze", x: b.x + 1.6, y: GEL.tritt(b.x + 1.6, b.z + 0.5), z: b.z + 0.5, blick: -1.2, hx: b.x + 1.6, hz: b.z + 0.5, t: 0, v: 0, figur: { modell: "katze", haltung: "sitzen", h: { t: 0, id: 9, geh: 0, ph: 0 } } });
  }
  function tiere(dt) {
    if (W.karte !== "aussen") return; const sp = W.spieler;
    for (const t of W.tiere) {
      const h = t.figur.h; h.t += dt; if (t.art !== "huhn") continue; if (Math.abs(sp.x - t.x) > 40 || Math.abs(sp.z - t.z) > 40) continue;
      const d = Math.hypot(sp.x - t.x, sp.z - t.z); t.t -= dt;
      if (d < 1.6) { t.blick = Math.atan2(t.z - sp.z, t.x - sp.x) + (h.id % 2 ? 0.5 : -0.5); t.v = 2.6; t.t = 0.5; }                        // aufgescheucht
      else if (t.t <= 0) { t.t = 1 + SW.zufall() * 3; if (SW.zufall() < 0.6) { const heim = Math.hypot(t.hx - t.x, t.hz - t.z) > 3; t.blick = heim ? Math.atan2(t.hz - t.z, t.hx - t.x) : SW.zufall() * SW.TAU; t.v = 0.6; } else t.v = 0; }
      if (t.v > 0) { const p = KOL.schiebe("aussen", t.x + Math.cos(t.blick) * t.v * dt, t.z + Math.sin(t.blick) * t.v * dt, 0.15); t.x = p[0]; t.z = p[1]; t.y = GEL.tritt(t.x, t.z); h.ph += t.v * dt * 3; if (t.v > 1) t.v -= dt * 3; }
      h.geh = SW.naehere(h.geh, t.v > 0 ? 1 : 0, 8, dt);
    }
  }

  // ---- Schritt ---------------------------------------------------------------------------------------------------------------------------
  function nachSprung() {                                                        // Zeit ist gesprungen (Schlafen, zeit(), Laden): alles steht sofort richtig
    sichtCache.clear(); stegeSetzen(); wasser(0, true); wetter(999); if (hat.LEU()) LEU.stelle(); if (hat.GEG()) GEG.lade(); dingeListe(); letzteZeit = W.stand.tag * 24 + W.stand.uhr; standNeu = false;
  }
  function koerper() {                                                           // Spielfigur, Leute und Gegner schieben sich weich auseinander
    const sp = W.spieler; if (sp.tat && sp.tat.art === "liegt") return;
    for (const p of W.leute) if (p.karte === W.karte && !p.drin && Math.abs(p.x - sp.x) < 1.2 && Math.abs(p.z - sp.z) < 1.2) KOL.weiche(sp, p, sp.r, 0.3, p.fest ? 1 : 0.6, 0.4);
    for (const g of W.gegner) if (!g.weg && Math.abs(g.x - sp.x) < 3 && Math.abs(g.z - sp.z) < 3) KOL.weiche(sp, g, sp.r, g.r || 0.4, g.schwer ? 0.95 : 0.5, 0.6);
  }
  function einSchritt(dt, e) {
    W.ruck *= Math.exp(-dt * 7); if (W.ruck < 0.003) W.ruck = 0;
    if (W.halt > 0) { W.halt -= dt; return; }
    const s = W.stand; if (Math.abs(s.tag * 24 + s.uhr - letzteZeit) > 0.04) nachSprung();
    W.t += dt; uhr(dt); wasser(dt); wetter(dt);
    if (standNeu) { standNeu = false; stegeSetzen(); dingeListe(); if (hat.GEG()) GEG.pruefe(); if (hat.LEU()) LEU.planNeu(); }
    const f = W.faehre, sp = W.spieler;
    if (f.x !== f.vx || f.z !== f.vz) { const c = Math.cos(f.dreh), si = Math.sin(f.dreh), dx = sp.x - f.vx, dz = sp.z - f.vz; if (W.karte === "aussen" && Math.abs(dx * c + dz * si) <= T.FAEHRE.hb + 0.1 && Math.abs(-dx * si + dz * c) <= T.FAEHRE.hl + 0.1) { sp.x += f.x - f.vx; sp.z += f.z - f.vz; } f.vx = f.x; f.vz = f.z; }   // die Fähre trägt mit
    if (hat.SPL()) SPL.schritt(dt, e);
    if (hat.GEG()) GEG.schritt(dt);
    if (hat.LEU()) LEU.schritt(dt);
    koerper(); tiere(dt); gegend(dt);
    if (W.karte === "aussen") { W.aussenOrt.x = sp.x; W.aussenOrt.z = sp.z; }
    s.ort.karte = W.karte; s.ort.x = sp.x; s.ort.z = sp.z; s.ort.blick = sp.blick;
  }
  T.schritt = function (dt, eingabe) {
    if (!W) return; const e = eingabe || {}; if (hat.SPL()) SPL.merke(e);
    let rest = Math.min(dt, 0.25); while (rest > 1e-6) { const d = Math.min(rest, 1 / 30); rest -= d; einSchritt(d, e); }
  };

  // ---- Karten wechseln, Türen ---------------------------------------------------------------------------------------------------------------
  T.wechsle = function (karte, x, z, blick) {
    const von = W.karte, sp = W.spieler; W.karte = karte; sp.x = x; sp.z = z; if (blick !== undefined) sp.blick = blick; sp.y = T.tritt(karte, x, z); sp.vx = sp.vz = 0; W.ziel = null; W.nah = null;
    if (karte === "aussen") { W.aussenOrt.x = x; W.aussenOrt.z = z; }
    if (von !== karte) { if (hat.GEG()) GEG.lade(); dingeListe(); SW.sende("karte", { von, nach: karte }); }
    gegendT = 0; if (hat.KAM()) KAM.setze();
  };
  T.durch = function (t) {                                                       // durch eine Tür aus WEG.tueren gehen; false, wenn sie nicht aufgeht
    if (!t) return false; const e = t.e || {};
    if (e.wenn && !T.pruefe(e.wenn)) return false;
    if (!t.raum || !t.an || e.zu) { SW.sende("meldung", { text: "Verschlossen.", art: "tuer" }); return false; }
    SW.sende("tuer", { x: t.x, y: W.spieler.y, z: t.z, raum: t.nach }); T.wechsle(t.nach, t.an.x, t.an.z, t.an.blick); return true;
  };

  // ---- Zeitsprung, Nachschlagen, Umfallen -------------------------------------------------------------------------------------------------------
  T.vorspulen = function (stunden) {
    const s = W.stand; let u = s.uhr + Math.max(0, stunden); while (u >= 24) { u -= 24; s.tag++; } s.uhr = u; s.gespielt += stunden * 60;
    nachSprung(); SW.sende("stunde", { uhr: Math.floor(s.uhr), tag: s.tag }); SW.sende("stand", {});
  };
  T.bis = function (uhrzeit) { const s = W.stand; let d = uhrzeit - s.uhr; if (d <= 0.01) d += 24; T.vorspulen(d); };
  T.figur = function (id) {
    if (!W) return null; if (id === "du" || id === "spieler") return W.spieler;
    return W.leute.find(p => p.id === id) || W.gegner.find(g => g.id === id) || null;
  };
  // Standard, wenn die Spielfigur umgeworfen wurde: Aufwachen an der Langen Bank am nächsten Morgen. Die Geschichte darf diese Funktion ersetzen.
  T.umgefallen = function () {
    const s = W.stand, sp = W.spieler, O = typeof ORTE !== "undefined" ? ORTE : null, R = O && O.RAEUME && O.RAEUME.langebank;
    sp.leben = s.leben = Math.max(1, Math.round(sp.lebenMax * 0.5)); sp.ausdauer = sp.ausdauerMax; sp.tat = null; sp.atemlos = 0; sp.gezogen = false;
    T.bis(6);
    if (R) { const p = (R.plaetze && (R.plaetze.pritsche3 || R.plaetze.bett || Object.values(R.plaetze)[0])) || { x: R.b / 2, z: R.t / 2, blick: 0 }; const q = KOL.schiebe("langebank", p.x, p.z, 0.32); T.wechsle("langebank", q[0], q[1], p.blick || 0); }
    else { const p = (O && O.PLAETZE.langebank_vor) || { x: 117, z: 109.8, blick: 0 }; T.wechsle("aussen", p.x, p.z, p.blick); }
    SW.sende("meldung", { text: "Du wachst in der Langen Bank auf.", art: "wach" });
  };
  SW.hoere("umgeworfen", d => { if (d.wer === "du" && W && !d.erledigt) T.umgefallen(); });
  return T;
})();
