// spieler.js — die Spielfigur: Gehen, Laufen, Rennen auf jedem Boden und im Wasser, Ausdauer, Schlagfolge, schwerer Schlag, Blocken, Ausweichen,
// Konter, Getroffenwerden, Umfallen; dazu „Handeln“ (W.nah: Person, Tür, Ding) und Auslöser zum Betreten. Setzt welt.js, koerper.js, wege.js, kampf.js voraus.
// Schnittstelle: SPL.neu() · SPL.merke(eingabe) · SPL.schritt(dt, eingabe) · SPL.getroffen(dauer) · SPL.faellt() · SPL.werteNeu() · SPL.TEMPO, SPL.BODEN
"use strict";
var SPL = (function () {
  const S = {};
  S.TEMPO = { gehen: 2.2, laufen: 4.2, rennen: 5.8, innen: 3.0, kampf: 3.6, block: 1.5 };
  S.BODEN = { weg: 1, bohle: 1, gras: 0.96, kies: 0.92, laub: 0.92, fels: 0.85, torf: 0.6 };   // Torf abseits der Bohlen bremst und zehrt
  S.TORF = { zehrt: 4, leicht: 0.93 };                                           // Ausdauer je Sekunde im Torf; Faktor mit Moorgang oder Trippen
  S.WEG = { dauer: 0.34, weite: 3.4, unverw: 0.27, konter: 0.5 };                // Ausweichschritt
  const puffer = { angriff: 0, schwer: 0, weg: 0, handeln: false, ziehen: false, zielwechsel: false, angriffVor: false, schwerVor: false };
  let nahT = 0, betretenT = 0, drin = {}, ohneFeind = 0, schrittPh = 0;

  S.werteNeu = function () { const sp = W.spieler, w = sp.werte = KMP.werte(W.stand); sp.ausdauerMax = w.ausdauer; sp.lebenMax = W.stand.lebenMax; sp.figur.h.koennen = w.koennen; sp.figur.waffe = w.waffe; };
  S.neu = function () {
    const s = W.stand, o = s.ort;
    W.spieler = { x: o.x, y: 0, z: o.z, blick: o.blick || 0, r: 0.32, leben: s.leben, lebenMax: s.lebenMax, ausdauer: s.ausdauerMax, ausdauerMax: s.ausdauerMax, tempo: 0, boden: "gras", tiefe: 0, gezogen: false, tat: null, atemlos: 0,
      figur: { modell: "spieler", haltung: "stehen", h: { t: 0, id: 0, ph: 0, geh: 0, lauf: 0, gez: 0, aus: 0, hieb: -1, nr: 1, koennen: 0, block: 0, weg: 0, wegw: 0, zuck: 0, liegt: 0, red: 0, tief: 0, sitz: 0, last: 0, licht: 0 } },
      vx: 0, vz: 0, erhol: 9, unverw: 0, konterT: 0, zuck: 0, blind: 0, folge: 0, folgeT: 0, werte: null };
    S.werteNeu(); W.spieler.ausdauer = W.spieler.ausdauerMax; W.spieler.y = WELT.tritt(W.karte, o.x, o.z); drin = {}; ohneFeind = 0; nahT = 0;
    for (const k in puffer) puffer[k] = typeof puffer[k] === "number" ? 0 : false;
  };
  SW.hoere("stand", () => { if (typeof W !== "undefined" && W && W.spieler && W.spieler.werte) { const sp = W.spieler, s = W.stand; S.werteNeu(); if (s.leben !== undefined && Math.abs(s.leben - sp.leben) > 0.01 && !(sp.tat && sp.tat.art === "liegt")) sp.leben = Math.min(s.leben, sp.lebenMax); } });

  // einmalige Eingaben merken (ein Bild kann mehrere Schritte haben oder in eine Trefferpause fallen)
  S.merke = function (e) {
    if (e.angriff && !puffer.angriffVor) puffer.angriff = 0.28; else if (e.angriff && puffer.angriff <= 0) puffer.angriff = 0.05;   // gehalten = immer weiter
    if (e.schwer && !puffer.schwerVor) puffer.schwer = 0.3; puffer.angriffVor = !!e.angriff; puffer.schwerVor = !!e.schwer;
    if (e.weg) puffer.weg = 0.25; if (e.handeln) puffer.handeln = true; if (e.ziehen) puffer.ziehen = true; if (e.zielwechsel) puffer.zielwechsel = true;
  };

  // ---- Ausdauer, Treffer, Fallen ---------------------------------------------------------------------------------------------------------
  function zahle(sp, n) { sp.ausdauer -= n; sp.erhol = 0; if (sp.ausdauer <= 0) { sp.ausdauer = 0; if (sp.atemlos <= 0) { sp.atemlos = KMP.ATEMLOS; SW.sende("ausser_atem", {}); } } }
  function ziehe(sp, an) { if (sp.gezogen === an) return; sp.gezogen = an; SW.sende(an ? "gezogen" : "weggesteckt", {}); }
  S.getroffen = function (dauer) { const sp = W.spieler; if (sp.tat && sp.tat.art === "liegt") return; sp.tat = { art: "getroffen", t: 0, dauer: dauer || 0.26, nr: 0 }; sp.folge = 0; ziehe(sp, true); };
  S.faellt = function () { const sp = W.spieler; if (sp.tat && sp.tat.art === "liegt") return; sp.leben = 0; W.stand.leben = 0; sp.tat = { art: "liegt", t: 0, dauer: 2.5, nr: 0 }; sp.vx *= 0.3; sp.vz *= 0.3; W.ziel = null; };
  function beginneSchlag(sp, nr) {
    const z = KMP.zeiten(sp.werte, nr); ziehe(sp, true);
    sp.tat = { art: "schlag", t: 0, dauer: z.aus + z.treff + z.nach, nr, aus: z.aus, treff: z.treff, nach: z.nach, f: z.f, traf: [], dreh: null };
    const g = sp.blind > 0 ? null : KMP.vorn(sp, 1.4, sp.werte.reichweite + 2.6); if (g) sp.tat.dreh = g;     // Zielhilfe: zum nächsten Gegner im Vorwärtsbogen drehen
    zahle(sp, z.f.kosten); sp.folge = nr <= 3 ? nr : 0; sp.konterT = 0;
    SW.sende("hieb", { wer: "du", nr, waffe: sp.werte.waffe, x: sp.x, y: sp.y + 1.1, z: sp.z, blick: sp.blick });
  }

  // ---- Taten: was die Eingabe jetzt auslöst, und wie eine laufende Tat weitergeht ---------------------------------------------------------------
  function taten(sp, dt, e) {
    const tat = sp.tat, kann = W.stand.kann; puffer.angriff -= dt; puffer.schwer -= dt; puffer.weg -= dt;
    if (tat && tat.art === "liegt") { tat.t += dt; if (tat.t >= tat.dauer && !tat.gemeldet) { tat.gemeldet = true; SW.sende("umgeworfen", { wer: "du", x: sp.x, y: sp.y, z: sp.z }); } return; }
    if (tat) {
      tat.t += dt;
      if (tat.art === "schlag") {
        if (tat.t < tat.aus) { if (tat.dreh) sp.blick = SW.drehe(sp.blick, Math.atan2(tat.dreh.z - sp.z, tat.dreh.x - sp.x), 18, dt); const v = tat.f.schritt / tat.aus * (tat.dreh && Math.hypot(tat.dreh.x - sp.x, tat.dreh.z - sp.z) < sp.werte.reichweite * 0.8 + (tat.dreh.r || 0.4) ? 0.15 : 1); sp.vx = Math.cos(sp.blick) * v; sp.vz = Math.sin(sp.blick) * v; }   // Schritt in den Schlag
        else if (tat.t < tat.aus + tat.treff + 0.02) KMP.schlagTrifft(sp, tat);
        if (tat.t >= tat.dauer) sp.tat = null;
      } else if (tat.art === "block") { if (!e.block || sp.atemlos > 0) sp.tat = null; }
      else if (tat.art === "weg") { if (tat.t >= tat.dauer) { sp.tat = null; if (kann.konter) sp.konterT = S.WEG.konter; } }
      else if (tat.t >= tat.dauer) sp.tat = null;
    }
    if (sp.atemlos > 0) return;
    const t = sp.tat, imSchlag = t && t.art === "schlag", kette = imSchlag && t.t >= t.aus + t.treff + t.nach * t.f.kette, frei = !t || (t.art === "block") || kette || (imSchlag && t.t >= t.aus + t.treff + t.nach * 0.5);
    // Ausweichen: geht aus allem außer Getroffensein und dem Schlag vor dem Treffen
    if (puffer.weg > 0 && (!t || t.art === "block" || (imSchlag && t.t >= t.aus + t.treff)) && sp.ausdauer > 0) {
      puffer.weg = 0; const l = Math.hypot(e.x || 0, e.z || 0), w = l > 0.25 ? Math.atan2(e.z, e.x) : sp.blick + Math.PI;
      sp.tat = { art: "weg", t: 0, dauer: S.WEG.dauer, nr: 0, w }; sp.unverw = S.WEG.unverw; sp.folge = 0; zahle(sp, KMP.KOSTEN.weg);
      sp.figur.h.wegw = SW.winkel(w - sp.blick); SW.sende("ausweichen", { x: sp.x, y: sp.y, z: sp.z }); return;
    }
    if (e.block && frei && (!t || t.art !== "block") && (!imSchlag || t.t >= t.aus + t.treff)) { sp.tat = { art: "block", t: 0, dauer: 0, nr: 0 }; sp.folge = 0; ziehe(sp, true); return; }
    if ((!t || kette || (t && t.art === "block")) && sp.ausdauer > 0) {
      if (puffer.schwer > 0) { puffer.schwer = 0; puffer.angriff = 0; beginneSchlag(sp, sp.konterT > 0 ? 5 : 4); return; }
      if (puffer.angriff > 0) {
        puffer.angriff = 0; let nr = 1;
        if (sp.konterT > 0) nr = 5; else if (kette || sp.folgeT > 0) nr = sp.folge >= 2 ? (kann.dreischlag ? (sp.folge === 2 ? 3 : 1) : 1) : sp.folge + 1;
        beginneSchlag(sp, nr); return;
      }
    }
    if (puffer.ziehen && !t) ziehe(sp, !sp.gezogen);
  }

  // ---- Bewegung ----------------------------------------------------------------------------------------------------------------------------
  function bewege(sp, dt, e) {
    const s = W.stand, innen = W.karte !== "aussen", tat = sp.tat, art = tat ? tat.art : "", T = S.TEMPO;
    let ex = e.x || 0, ez = e.z || 0, l = Math.hypot(ex, ez); if (l > 1) { ex /= l; ez /= l; l = 1; } if (l < 0.12) { ex = ez = l = 0; }
    sp.boden = innen ? "dielen" : GEL.boden(sp.x, sp.z); sp.tiefe = WELT.tiefe(sp.x, sp.z); if (WELT.aufFaehre(sp.x, sp.z)) sp.boden = "bohle";
    const leicht = s.kann.moorgang || s.an.schuhe === "trippen"; let boden = innen ? 1 : (S.BODEN[sp.boden] || 0.95); if (sp.boden === "torf" && leicht) boden = S.TORF.leicht;
    boden *= 1 - 0.62 * SW.klemme(sp.tiefe / GEL.STEHT, 0, 1);
    const imKampf = sp.gezogen && W.ziel && !e.rennen && Math.hypot(W.ziel.x - sp.x, W.ziel.z - sp.z) < 8;
    let rennt = !!e.rennen && l > 0.5 && !innen && sp.atemlos <= 0 && sp.ausdauer > 0 && !tat, vmax = l <= 0.65 ? T.gehen * l / 0.65 : SW.misch(T.gehen, innen ? T.innen : T.laufen, SW.klemme((l - 0.65) / 0.3, 0, 1));
    if (rennt) vmax = T.rennen; else if (imKampf) vmax = Math.min(vmax, T.kampf);
    if (art === "block") vmax = Math.min(vmax, T.block); if (sp.atemlos > 0) vmax *= 0.5; vmax *= boden * (sp.werte.tempo || 1);
    let zx = ex / (l || 1) * vmax, zz = ez / (l || 1) * vmax, rate = l ? 11 : 15;
    if (art === "schlag") { if (tat.t >= tat.aus) { zx = zz = 0; rate = 14; } else rate = 0; }
    else if (art === "weg") { const k = tat.t / tat.dauer, v = S.WEG.weite / S.WEG.dauer * 1.5 * (1 - k) * (1 - k) * 2 * boden; sp.vx = Math.cos(tat.w) * v; sp.vz = Math.sin(tat.w) * v; rate = 0; }
    else if (art === "getroffen" || art === "liegt") { zx = zz = 0; rate = 7; }
    else if (art === "handelt") { zx = zz = 0; }
    if (rate) { const k = 1 - Math.exp(-rate * dt); sp.vx += (zx - sp.vx) * k; sp.vz += (zz - sp.vz) * k; }
    if (rennt) zahle(sp, KMP.KOSTEN.rennen * dt); if (sp.boden === "torf" && !leicht && l > 0.3 && !innen) { sp.ausdauer = Math.max(0, sp.ausdauer - S.TORF.zehrt * dt); sp.erhol = Math.min(sp.erhol, 0.3); }
    // Blickrichtung: im Kampf zum Ziel, sonst in Laufrichtung
    const v = Math.hypot(sp.vx, sp.vz);
    if (art !== "schlag" && art !== "weg" && art !== "liegt" && art !== "getroffen") {
      if (imKampf || (art === "block" && W.ziel)) sp.blick = SW.drehe(sp.blick, Math.atan2(W.ziel.z - sp.z, W.ziel.x - sp.x), 12, dt);
      else if (l > 0.12 && v > 0.25) sp.blick = SW.drehe(sp.blick, Math.atan2(ez, ex), rennt ? 9 : 13, dt);
    }
    sp.blick = SW.winkel(sp.blick);
    // Schritt mit Gleiten an Sperren (zu tiefes Wasser, zu hohe Stufen), dann aus Hindernissen heraus
    if (v > 0.005) {
      const dx = sp.vx * dt, dz = sp.vz * dt, k = W.karte; let nx = sp.x, nz = sp.z;
      if (WELT.begehbar(k, sp.x, sp.z, sp.x + dx, sp.z + dz)) { nx += dx; nz += dz; }
      else if (Math.abs(dx) >= Math.abs(dz) ? WELT.begehbar(k, sp.x, sp.z, sp.x + dx, sp.z) : false) { nx += dx; sp.vz *= 0.5; }
      else if (WELT.begehbar(k, sp.x, sp.z, sp.x, sp.z + dz)) { nz += dz; sp.vx *= 0.5; }
      else if (WELT.begehbar(k, sp.x, sp.z, sp.x + dx, sp.z)) { nx += dx; sp.vz *= 0.5; }
      else { sp.vx *= 0.3; sp.vz *= 0.3; }
      const p = KOL.schiebe(k, nx, nz, sp.r, sp.y);
      if (k === "aussen" && W.wasser - WELT.tritt(k, p[0], p[1]) > GEL.STEHT) { p[0] = sp.x; p[1] = sp.z; }                                // ein Hindernis darf nicht ins Tiefe schieben
      sp.x = p[0]; sp.z = p[1];
    }
    const boden2 = WELT.tritt(W.karte, sp.x, sp.z); sp.y = boden2 > sp.y ? SW.naehere(sp.y, boden2, 16, dt) : Math.max(boden2, sp.y - (2 + (sp.y - boden2) * 14) * dt);
    sp.tempo = Math.hypot(sp.vx, sp.vz);
    // Schritte und Wasser melden
    schrittPh += sp.tempo * dt * (sp.tempo > 4.8 ? 0.62 : 0.78);
    if (schrittPh >= 1 && art !== "weg") { schrittPh -= 1; const laut = SW.klemme(sp.tempo / 5.8, 0.2, 1) * (s.kann.leise ? 0.5 : 1); if (sp.tiefe > 0.12) SW.sende("platsch", { x: sp.x, y: W.wasser, z: sp.z, stark: SW.klemme(sp.tiefe * 1.2 * laut + 0.2, 0, 1) }); else SW.sende("schritt", { x: sp.x, y: sp.y, z: sp.z, boden: sp.boden, laut, wer: "du" }); }
    return { l, rennt, imKampf };
  }

  // ---- Haltung für das Bild ------------------------------------------------------------------------------------------------------------------
  function haltung(sp, dt, b) {
    const h = sp.figur.h, tat = sp.tat, art = tat ? tat.art : "", n = SW.naehere;
    h.t += dt; h.ph += sp.tempo * dt * 0.78; h.geh = n(h.geh, SW.klemme(sp.tempo / 3.2, 0, 1), 10, dt); h.lauf = n(h.lauf, SW.klemme((sp.tempo - 4.4) / 1.2, 0, 1), 8, dt);
    h.gez = n(h.gez, sp.gezogen ? 1 : 0, 9, dt); h.block = n(h.block, art === "block" ? 1 : 0, 22, dt); h.tief = sp.tiefe; h.koennen = sp.werte.koennen;
    if (art === "schlag") { h.nr = tat.nr > 4 ? 2 : tat.nr; h.aus = SW.klemme(tat.t / tat.aus, 0, 1); h.hieb = tat.t < tat.aus ? -1 : SW.klemme((tat.t - tat.aus) / (tat.treff + tat.nach), 0, 1); } else { h.aus = n(h.aus, 0, 14, dt); h.hieb = -1; }
    h.weg = art === "weg" ? SW.klemme(tat.t / tat.dauer, 0.01, 1) : 0; sp.zuck = Math.max(0, sp.zuck - dt * 3.4); h.zuck = sp.zuck;
    h.liegt = n(h.liegt, art === "liegt" ? 1 : 0, art === "liegt" ? 7 : 3, dt); h.licht = W.stand.an.licht ? 1 : 0;
    sp.figur.haltung = art === "liegt" ? "liegen" : (sp.gezogen || art ? "kampf" : (h.geh > 0.04 ? "gehen" : "stehen"));
  }

  // ---- Handeln: was ist nah, und was geschieht -----------------------------------------------------------------------------------------------
  const WORT = { nehmen: " nehmen", lesen: " lesen", oeffnen: " öffnen", benutzen: " benutzen" }, KRAUT = { fieberklee: 1, torfmoos: 1 };
  function text(e) { return e.wort || (e.art === "nehmen" && KRAUT[e.modell] ? e.name + " pflücken" : e.name + (WORT[e.art] || "")); }
  function sucheNah(sp) {
    let best = null, bw = 1e9; const k = W.karte;
    const pruefe = (art, id, x, z, weit, txt, ref, y) => { const dx = x - sp.x, dz = z - sp.z, d = Math.hypot(dx, dz); if (d > weit) return; const a = Math.abs(SW.winkel(Math.atan2(dz, dx) - sp.blick)); if (a > 1.75 && d > 0.9) return; const w = d + a * 0.7; if (w < bw) { bw = w; best = { art, id, text: txt, x, y: y === undefined ? sp.y + 1 : y, z, ref }; } };
    for (const p of W.leute) if (p.karte === k && !p.drin && !p.stumm) pruefe("leute", p.id, p.x, p.z, 2.2, "Mit " + (p.name || p.id) + " reden", p, p.y + 1.5);
    for (const t of WEG.tueren(k)) { if (t.e && t.e.wenn && !WELT.pruefe(t.e.wenn)) continue; pruefe("tuer", t.id, t.x, t.z, 1.9, (t.art === "luke" ? "Luke: " : t.art === "leiter" ? "Leiter: " : "Tür: ") + t.name, t, sp.y + 1.2); }
    if (typeof AUSLOESER !== "undefined") for (const e of AUSLOESER) if (e.art !== "betreten" && (e.karte || "aussen") === k && Math.abs(e.x - sp.x) < 4 && Math.abs(e.z - sp.z) < 4 && WELT.sichtbar(e)) pruefe("ding", e.id, e.x, e.z, Math.max(2.2, e.r || 0), text(e), e, e.y === undefined ? sp.y + 0.6 : e.y);
    W.nah = best;
  }
  function loese(e) {                                                            // einen Auslöser ausführen
    const s = W.stand, sp = W.spieler;
    if (e.schloss && !(typeof e.schloss === "string" && s.dinge[e.schloss]) && !s.kann.schloesser) { SW.sende("meldung", { text: "Verschlossen.", art: "schloss" }); SW.sende("verschlossen", { id: e.id }); return false; }
    if (e.besitzer && typeof LEU !== "undefined") { const zeugen = LEU.sieht(sp.x, sp.z, W.karte); if (zeugen.length) { SW.sende("erwischt", { figur: zeugen.indexOf(e.besitzer) >= 0 ? e.besitzer : zeugen[0], ding: e.id }); return false; } }
    if (e.einmal || e.art === "nehmen") s.genommen[e.id] = 1;
    if (e.art === "lesen" && e.text) SW.sende("lesen", { titel: e.name, text: e.text }); else if (e.text) SW.sende("meldung", { text: e.text, art: e.art });
    SW.sende("ausloeser", { id: e.id, art: e.art }); if (e.tu) WELT.wirke(e.tu); else SW.sende("stand", {}); return true;
  }
  function handle(sp) {
    const n = W.nah; if (!n || sp.tat) return;
    sp.tat = { art: "handelt", t: 0, dauer: n.art === "leute" ? 0.2 : 0.35, nr: 0 }; sp.blick = Math.atan2(n.z - sp.z, n.x - sp.x); ziehe(sp, false);
    if (n.art === "leute") SW.sende("rede", { figur: n.id }); else if (n.art === "tuer") { if (WELT.durch(n.ref)) sp.tat = null; } else loese(n.ref);
    nahT = 0;
  }
  function betreten(sp) {
    if (typeof AUSLOESER === "undefined") return;
    for (const e of AUSLOESER) { if (e.art !== "betreten" || (e.karte || "aussen") !== W.karte) continue; const innen = Math.hypot(e.x - sp.x, e.z - sp.z) < (e.r || 2.5) && WELT.sichtbar(e); if (innen && !drin[e.id]) { drin[e.id] = true; loese(e); } else if (!innen) drin[e.id] = false; }
  }

  S.schritt = function (dt, e) {
    const sp = W.spieler; if (!sp.werte) S.werteNeu();
    sp.unverw = Math.max(0, sp.unverw - dt); sp.konterT = Math.max(0, sp.konterT - dt); sp.blind = Math.max(0, sp.blind - dt); sp.atemlos = Math.max(0, sp.atemlos - dt);
    sp.folgeT = sp.tat && sp.tat.art === "schlag" ? 0.45 : Math.max(0, sp.folgeT - dt); if (sp.folgeT <= 0 && !sp.tat) sp.folge = 0;
    KMP.ziel(dt, puffer.zielwechsel); puffer.zielwechsel = false;
    taten(sp, dt, e); const b = bewege(sp, dt, e);
    // Ausdauer erholt sich nach kurzer Pause; beim Blocken langsamer
    sp.erhol += dt; if (sp.erhol > KMP.ERHOLUNG.nach && sp.ausdauer < sp.ausdauerMax && !b.rennt) sp.ausdauer = Math.min(sp.ausdauerMax, sp.ausdauer + KMP.ERHOLUNG.rate * dt * (sp.tat && sp.tat.art === "block" ? 0.35 : 1) * (sp.atemlos > 0 ? 0.6 : 1));
    // Waffe von selbst wegstecken, wenn lange kein wacher Gegner da ist
    ohneFeind = W.kampf || sp.tat ? 0 : ohneFeind + dt; if (sp.gezogen && ohneFeind > 8) ziehe(sp, false);
    nahT -= dt; if (nahT <= 0) { nahT = 0.1; if (sp.tat && sp.tat.art !== "handelt") W.nah = null; else sucheNah(sp); }
    if (puffer.handeln) { puffer.handeln = false; sucheNah(sp); handle(sp); } puffer.ziehen = false;
    betretenT -= dt; if (betretenT <= 0) { betretenT = 0.2; betreten(sp); }
    haltung(sp, dt, b);
  };
  return S;
})();
