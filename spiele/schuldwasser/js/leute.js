// leute.js — die Bewohner: Tagesablauf aus LEUTE[id].plaene, Gehen mit Wegsuche von Stelle zu Stelle (auch durch Türen in Räume), Tätigkeiten,
// Ausweichen, Hersehen, Zurufe, Stehenbleiben im Gespräch, Flucht vor Kämpfen oder Hilfe, Zeugen. Setzt welt.js, wege.js, koerper.js voraus; LEUTE darf fehlen.
// Schnittstelle: LEU.lade() · LEU.stelle() (alle stehen sofort richtig) · LEU.schritt(dt) · LEU.planNeu() · LEU.sieht(x, z, karte) → [ids]
// · LEU.gespraech(id, an) · LEU.schicke(id, stelle, taetigkeit?) · LEU.ort(stelle) → { karte, x, z, blick, sitz, drin } · LEU.jetzt(id) → [stelle, taetigkeit]
"use strict";
var LEU = (function () {
  const L = { RUFPAUSE: 20, SICHT: 9, KEGEL: Math.PI / 3, NAH: 46 };              // Zuruf höchstens alle 20 s je Figur; Zeugen: 9 m, 120 Grad
  const HALTUNG = { stehen: 1, gehen: 1, sitzen: 1, hocken: 1, liegen: 1, schlafen: 1, haemmern: 1, stechen: 1, fegen: 1, angeln: 1, schreiben: 1, wiegen: 1, trinken: 1, weben: 1, schleifen: 1, staken: 1, wache: 1, knien: 1, husten: 1, winken: 1, lehnen: 1, waermen: 1, tragen: 1, kampf: 1 };
  const DREHT = { stehen: 1, wache: 1, lehnen: 1, fegen: 1, tragen: 1 };          // bei diesen Tätigkeiten dreht sich der ganze Mensch zur Spielfigur
  let warteschlange = [], rufGlobal = 0, takt = 0, planAlle = false;
  const daten = () => (typeof LEUTE !== "undefined" ? LEUTE : {}), orte = () => (typeof ORTE !== "undefined" ? ORTE : { PLAETZE: {}, BAUTEN: [] });

  // ---- Stellen und Pläne --------------------------------------------------------------------------------------------------------------------
  L.ort = function (stelle) {
    const O = orte(), RR = O.RAEUME || {}; if (!stelle || stelle === "fort") return { karte: "fort", x: 0, z: 0, blick: 0, drin: true };
    const p = O.PLAETZE[stelle]; if (p) return { karte: "aussen", x: p.x, z: p.z, blick: p.blick || 0, sitz: p.sitz || 0, drin: false };
    const i = stelle.indexOf("."), raum = i < 0 ? stelle : stelle.slice(0, i), name = i < 0 ? "" : stelle.slice(i + 1), R = RR[raum];
    if (R) { const q = (R.plaetze || {})[name] || { x: R.b / 2, z: R.t / 2, blick: 0 }; return { karte: raum, x: q.x, z: q.z, blick: q.blick || 0, sitz: q.sitz || 0, drin: false }; }
    const b = (O.BAUTEN || []).find(q => q.id === raum || (q.tueren || []).some(t => t.raum === raum));        // Haus ohne Raum: zur Tür gehen und drinnen verschwinden
    if (b && b.tueren && b.tueren.length) { const t = b.tueren.find(q => q.raum === raum) || b.tueren[0], q = O.tuerPunkt(b, t, 0.8); return { karte: "aussen", x: q.x, z: q.z, blick: q.blick, sitz: 0, drin: true }; }
    return { karte: "fort", x: 0, z: 0, blick: 0, drin: true };
  };
  L.jetzt = function (id) {                                                      // was der Plan jetzt verlangt: [stelle, taetigkeit, Nummer des Eintrags]
    const D = daten()[id], s = W.stand; if (!D || s.fort[id]) return ["fort", "", -1];
    for (let n = 0; n < (D.plaene || []).length; n++) {
      const P = D.plaene[n]; if (P.wenn && !WELT.pruefe(P.wenn)) continue; const pl = P.plan || []; if (!pl.length) continue;
      let k = -1, spaet = 0; for (let i = 0; i < pl.length; i++) { if (pl[i][0] <= s.uhr && (k < 0 || pl[i][0] >= pl[k][0])) k = i; if (pl[i][0] >= pl[spaet][0]) spaet = i; }
      if (k < 0) k = spaet; const e = pl[k];                                      // vor dem ersten Eintrag des Tages gilt noch der späteste von gestern
      return [e[1], e[2] || "stehen", n * 100 + k];
    }
    return ["fort", "", -1];
  };
  function ziel(p) {
    if (p.zwang) { const j = L.jetzt(p.id); if (p.zwang.eintrag === undefined) p.zwang.eintrag = j[2]; if (j[2] === p.zwang.eintrag) { const o = L.ort(p.zwang.stelle); o.stelle = p.zwang.stelle; o.taet = p.zwang.taet || "stehen"; return o; } p.zwang = null; }
    const j = L.jetzt(p.id), o = L.ort(j[0]); o.stelle = j[0]; o.taet = j[1]; return o;
  }
  function setzeHin(p, o) {                                                      // steht sofort an der Stelle
    p.karte = o.karte; p.x = o.x; p.z = o.z; p.blick = o.blick; p.drin = !!o.drin; p.y = o.karte === "fort" ? 0 : WELT.tritt(o.karte, o.x, o.z); p.zielOrt = o; p.teile = null; p.zustand = "da"; p.taetigkeit = o.taet; p.sollBlick = o.blick;
    p.figur.h.sitz = o.sitz || 0; p.figur.h.geh = 0; p.figur.haltung = HALTUNG[o.taet] ? o.taet : "stehen";
  }
  L.lade = function () {
    W.leute = []; warteschlange = []; const D = daten(); let n = 0;
    for (const id in D) { const d = D[id]; n++; const p = { id, name: d.name || id, karte: "fort", x: 0, y: 0, z: 0, blick: 0, taetigkeit: "", drin: true, stumm: !!d.stumm, figur: { modell: d.modell || id, haltung: "stehen", h: { t: n * 1.7, id: n, ph: 0, geh: 0, lauf: 0, sitz: 0, red: 0, schau: 0, zuck: 0, last: 0, licht: 0, hieb: -1 } },
      tempo: d.tempo || 1.4, hilft: !!d.hilft, zustand: "da", zielOrt: null, teile: null, ti: 0, pi: 0, rufT: -99, rufVor: -1, redet: false, zwang: null, fernT: n * 0.07, v: 0, angst: 0, schlagT: 0, n };
      W.leute.push(p); }
    L.stelle();
  };
  L.stelle = function () { warteschlange = []; for (const p of W.leute) setzeHin(p, ziel(p)); };
  L.planNeu = function () { planAlle = true; };
  SW.hoere("stunde", () => { planAlle = true; });
  L.schicke = function (id, stelle, taet) { const p = W && W.leute.find(q => q.id === id); if (p) { p.zwang = { stelle, taet }; plane(p); } };
  SW.hoere("gehe", d => { if (typeof W !== "undefined" && W && d && d.figur) L.schicke(d.figur, d.stelle, d.taetigkeit); });
  L.gespraech = function (id, an) { const p = W && W.leute.find(q => q.id === id); if (p) p.redet = an !== false && an !== 0; };
  SW.hoere("gespraech", d => { if (typeof W !== "undefined" && W && d && d.figur) L.gespraech(d.figur, d.an === undefined ? true : d.an); });

  // ---- Weg zum Ziel ------------------------------------------------------------------------------------------------------------------------
  function plane(p) { if (warteschlange.indexOf(p) < 0) warteschlange.push(p); }
  function rechne(p) {                                                           // höchstens ein Weg je Schritt wird gerechnet
    const o = ziel(p), alt = p.zielOrt; if (alt && alt.stelle === o.stelle && p.zustand !== "flucht" && p.zustand !== "hilfe") { if (alt.taet !== o.taet) { alt.taet = o.taet; if (p.zustand === "da") { p.taetigkeit = o.taet; p.figur.haltung = HALTUNG[o.taet] ? o.taet : "stehen"; } } return; }
    if (o.karte === "fort" || p.karte === "fort") { setzeHin(p, o); return; }
    const t = WEG.route(p.karte, p.x, p.z, o.karte, o.x, o.z); if (!t) { setzeHin(p, o); return; }                                          // kein Weg: lieber dort stehen als gar nicht
    p.zielOrt = o; p.teile = t; p.ti = 0; p.pi = 1; p.zustand = "geht"; p.drin = false; p.taetigkeit = "gehen"; p.figur.haltung = "gehen"; p.figur.h.sitz = 0;
  }
  function ankunft(p) { const o = p.zielOrt; p.teile = null; p.zustand = "da"; p.taetigkeit = o.taet; p.drin = !!o.drin; p.sollBlick = o.blick; if (Math.hypot(o.x - p.x, o.z - p.z) < 2.5) { p.x = o.x; p.z = o.z; } p.figur.h.sitz = o.sitz || 0; p.figur.haltung = HALTUNG[o.taet] ? o.taet : "stehen"; }
  // ein Stück den Weg entlang; fern = ohne Ausweichen und Feinheiten
  function gehe(p, strecke, dt, fern) {
    while (strecke > 0 && p.teile) {
      const teil = p.teile[p.ti], pf = teil.pfad;
      if (p.pi >= pf.length) {                                                    // Ende des Teilwegs: durch die Tür oder angekommen
        if (teil.tuer) { const t = teil.tuer; if (!fern && p.karte === W.karte) SW.sende("tuer", { x: t.x, y: p.y, z: t.z, raum: t.nach, wer: p.id }); p.karte = t.nach; p.x = t.an.x; p.z = t.an.z; p.blick = t.an.blick; p.y = WELT.tritt(p.karte, p.x, p.z); p.ti++; p.pi = 1; continue; }
        ankunft(p); return;
      }
      const zx = pf[p.pi][0], zz = pf[p.pi][1], dx = zx - p.x, dz = zz - p.z, d = Math.hypot(dx, dz);
      if (d <= strecke || d < 0.05) { p.x = zx; p.z = zz; strecke -= d; p.pi++; if (d > 0.05) p.blick = fern ? Math.atan2(dz, dx) : SW.drehe(p.blick, Math.atan2(dz, dx), 9, dt); continue; }
      p.x += dx / d * strecke; p.z += dz / d * strecke; p.blick = fern ? Math.atan2(dz, dx) : SW.drehe(p.blick, Math.atan2(dz, dx), 9, dt); strecke = 0;
    }
  }

  // ---- Zurufe ------------------------------------------------------------------------------------------------------------------------------
  function passt(r) { if (r.wenn && !WELT.pruefe(r.wenn)) return false; if (r.uhr === undefined) return true; const u = W.stand.uhr, a = Array.isArray(r.uhr) ? r.uhr[0] : r.uhr, b = Array.isArray(r.uhr) ? r.uhr[1] : r.uhr + 1; return a <= b ? u >= a && u < b : u >= a || u < b; }
  function rufe(p, d) {
    const D = daten()[p.id]; if (!D || !D.rufe || p.redet || p.taetigkeit === "schlafen" || W.t - p.rufT < L.RUFPAUSE || W.t - rufGlobal < 5 || W.kampf || d > 5.5 || d < 1.2) return;
    const l = []; for (let i = 0; i < D.rufe.length; i++) if (i !== p.rufVor && passt(D.rufe[i])) l.push(i); p.rufT = W.t - L.RUFPAUSE + 4;                 // nichts Passendes: in 4 s wieder schauen
    if (!l.length) return; const i = l[Math.floor(SW.zufall() * l.length)]; p.rufVor = i; p.rufT = W.t; rufGlobal = W.t; SW.sende("ruft", { figur: p.id, text: D.rufe[i].text, x: p.x, y: p.y + 1.7, z: p.z });
  }

  // ---- Kämpfe: weglaufen oder helfen ---------------------------------------------------------------------------------------------------------
  function gefahr(p) { let best = null, bd = 13; for (const g of W.gegner) { if (!g.wach || g.aus || g.karte !== p.karte) continue; const d = Math.hypot(g.x - p.x, g.z - p.z); if (d < bd) { bd = d; best = g; } } return best; }
  function fliehe(p, g) {
    const w = Math.atan2(p.z - g.z, p.x - g.x);
    for (const a of [0, 0.6, -0.6, 1.2, -1.2, 2]) { const x = p.x + Math.cos(w + a) * 15, z = p.z + Math.sin(w + a) * 15, pf = WEG.finde(p.karte, p.x, p.z, x, z); if (pf && WEG.laenge(pf) < 40) { p.teile = [{ karte: p.karte, pfad: pf, tuer: null }]; p.ti = 0; p.pi = 1; p.zustand = "flucht"; p.zielOrt = { karte: p.karte, x, z, blick: w + Math.PI, taet: "stehen", stelle: "#flucht" }; p.drin = false; p.figur.h.sitz = 0; p.figur.haltung = "gehen"; p.taetigkeit = "gehen"; return; } }
    p.zustand = "flucht"; p.teile = null;
  }
  function hilf(p, g, dt) {                                                      // läuft hin und schlägt alle anderthalb Sekunden zu
    const d = Math.hypot(g.x - p.x, g.z - p.z), w = Math.atan2(g.z - p.z, g.x - p.x); p.zustand = "hilfe"; p.teile = null; p.figur.haltung = "kampf"; p.taetigkeit = "kampf"; p.figur.h.sitz = 0; p.blick = SW.drehe(p.blick, w, 8, dt); p.schlagT -= dt;
    if (d > 1.7) { const q = KOL.schiebe(p.karte, p.x + Math.cos(w) * 3.4 * dt, p.z + Math.sin(w) * 3.4 * dt, 0.3); if (WELT.begehbar(p.karte, p.x, p.z, q[0], q[1])) { p.x = q[0]; p.z = q[1]; } p.v = 3.4; }
    else if (p.schlagT <= 0 && typeof GEG !== "undefined") { p.schlagT = 1.5; p.figur.h.hieb = 0; SW.sende("hieb", { wer: p.id, nr: 1, waffe: "stock", x: p.x, y: p.y + 1.1, z: p.z, blick: p.blick }); GEG.treffer(g, { schaden: 7, nr: 1, stoss: 2, vx: p.x, vz: p.z, von: p.id }); }
    if (p.figur.h.hieb >= 0) { p.figur.h.hieb += dt / 0.5; if (p.figur.h.hieb > 1) p.figur.h.hieb = -1; }
  }

  // ---- Schritt ---------------------------------------------------------------------------------------------------------------------------
  L.schritt = function (dt) {
    const sp = W.spieler, regen = W.wetter.regen > 0.4 ? 1.35 : 1; takt++;
    if (planAlle) { planAlle = false; for (const p of W.leute) plane(p); }
    if (warteschlange.length) rechne(warteschlange.shift());
    for (const p of W.leute) {
      const h = p.figur.h; if (p.karte === "fort") continue;
      const hier = p.karte === W.karte, d = hier ? Math.hypot(p.x - sp.x, p.z - sp.z) : 1e9;
      if (!hier || d > L.NAH) {                                                   // außer Sicht: nur alle halbe Sekunde ein grober Schritt
        p.fernT += dt; if (p.fernT < 0.5) continue; const t = p.fernT; p.fernT = 0; h.t += t;
        if (p.zustand === "flucht" || p.zustand === "hilfe") { p.zustand = "da"; plane(p); }
        if (p.teile && !p.redet) gehe(p, p.tempo * regen * t, t, true); if (p.karte !== "fort") p.y = WELT.tritt(p.karte, p.x, p.z); h.geh = p.teile ? 1 : 0; continue;
      }
      h.t += dt; const ax = p.x, az = p.z; p.v = 0;
      // Gefahr in der Nähe?
      if (W.kampf && (takt + p.n * 7) % 15 === 0 && !p.redet && !p.drin) { const g = gefahr(p); if (g) { p.angst = 4; p.feind = g; if (!p.hilft && p.zustand !== "flucht") fliehe(p, g); } }
      if (p.angst > 0) { p.angst -= dt; if (p.angst <= 0 || !W.kampf) { p.angst = 0; p.feind = null; p.zustand = "da"; p.zielOrt = null; h.hieb = -1; plane(p); } }
      if (p.hilft && p.feind && !p.feind.aus && p.feind.wach) hilf(p, p.feind, dt);
      else if (p.redet) { p.blick = SW.drehe(p.blick, Math.atan2(sp.z - p.z, sp.x - p.x), 6, dt); h.red = SW.naehere(h.red, 1, 8, dt); }
      else if (p.teile) {
        let v = p.tempo * regen * (p.zustand === "flucht" ? 2.3 : 1);
        if (d < 1.5) { const vor = Math.abs(SW.winkel(Math.atan2(sp.z - p.z, sp.x - p.x) - p.blick)); if (vor < 0.9) { v *= d < 0.8 ? 0.15 : 0.6; const s = SW.winkel(Math.atan2(sp.z - p.z, sp.x - p.x) - p.blick) > 0 ? -1 : 1, q = KOL.schiebe(p.karte, p.x - Math.sin(p.blick) * s * 0.9 * dt, p.z + Math.cos(p.blick) * s * 0.9 * dt, 0.3); p.x = q[0]; p.z = q[1]; } }   // weicht der Spielfigur aus
        gehe(p, v * dt, dt, false); p.v = v; if (p.zustand === "flucht" && !p.teile) p.zustand = "flucht";
      } else if (p.zustand === "da" && p.zielOrt && !p.drin) {                     // an der Stelle: Blick der Stelle, oder zur Spielfigur, wenn sie nahe kommt
        const wach = p.taetigkeit !== "schlafen", wsp = Math.atan2(sp.z - p.z, sp.x - p.x), nah = wach && d < 3.4;
        if (nah && DREHT[p.taetigkeit] && d < 2.6) p.blick = SW.drehe(p.blick, wsp, 4, dt); else p.blick = SW.drehe(p.blick, p.sollBlick, 3, dt);
        h.schau = SW.naehere(h.schau, nah ? SW.klemme(SW.winkel(wsp - p.blick), -1.2, 1.2) : 0, 5, dt);
      }
      if (!p.redet) h.red = SW.naehere(h.red, 0, 6, dt);
      if (!p.drin && (takt + p.n * 3) % 10 === 0 && sp.tempo > 0.5) rufe(p, d);
      const v = Math.hypot(p.x - ax, p.z - az) / dt; p.y = SW.naehere(p.y, WELT.tritt(p.karte, p.x, p.z), 12, dt);
      h.ph += v * dt * 0.8; h.geh = SW.naehere(h.geh, SW.klemme(v / 1.4, 0, 1), 9, dt); h.lauf = SW.naehere(h.lauf, v > 2.6 ? 1 : 0, 6, dt);
      if (p.teile && p.zustand !== "hilfe") { p.figur.haltung = "gehen"; h.schau = SW.naehere(h.schau, 0, 5, dt); }
    }
  };

  // ---- Zeugen: wer sieht, was an dieser Stelle geschieht? Kegel 120 Grad, 9 m, freie Sicht, wach. Mit „leise“ nur halb so weit. -----------------------
  L.sieht = function (x, z, karte) {
    const l = [], weit = L.SICHT * (W.stand.kann.leise ? 0.5 : 1);
    for (const p of W.leute) {
      if (p.karte !== karte || p.drin || p.taetigkeit === "schlafen") continue; const dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz); if (d > weit) continue;
      if (d > 0.8 && Math.abs(SW.winkel(Math.atan2(dz, dx) - (p.blick + (p.figur.h.schau || 0)))) > L.KEGEL) continue; if (!KOL.sicht(karte, p.x, p.z, x, z)) continue; l.push(p.id);
    }
    return l;
  };
  return L;
})();
