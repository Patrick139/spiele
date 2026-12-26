// fortschritt.js — Erfahrung, Stufen und Fertigkeiten (Grundsystem).
// Der Fortschritt gehoert dem HELDEN (je einer pro Held), bleibt nach Tod und Neustart erhalten
// und wird im Browser gespeichert (localStorage). Erfahrung gibt es fuer erschlagene Gegner;
// jede neue Stufe gibt 1 Fertigkeitspunkt und heilt voll. Punkte setzt man im Fertigkeitenfenster
// (Taste K) ein. Kein Modul; globale Funktionen. Setzt held.js, zauber.js (MANA_MAX) voraus.

// ---- Konstanten zum Nachjustieren -------------------------------------
var XP_ZOMBIE = 5, XP_SKELETT = 7, XP_WAECHTER = 40;   // Erfahrung auf Ebene 1; die Unholde stehen in unholde.js
var XP_NEU = { schildtraeger: 8, brecher: 12, beschwoerer: 11, bock: 9, pechbock: 11, wicht: 3, buettel: 21, spiegelbild: 15 };   // gegner2.js, gegner3.js
var XP_JE_EBENE = 0.5;       // jede tiefere Ebene gibt 50 % der Grundwerte mehr
var XP_BASIS = 25;           // Erfahrung bis Stufe 2
var XP_ZUWACHS = 20;         // jede weitere Stufe braucht so viel mehr
var STUFE_MAX = 12;
var FERTIGKEITEN = [
  { id: "vital",  name: "Zähigkeit",   max: 5, text: "2 Leben mehr je Rang" },
  { id: "kraft",  name: "Kampfkraft",  max: 4, text: "0,5 Schaden mehr je Rang, bei allem, was du mit der Waffe machst" },
  { id: "atem",   name: "Atem",        max: 4, text: "15 Ausdauer mehr je Rang" },
  { id: "geist",  name: "Geist",       max: 5, text: "15 Mana mehr je Rang, und alle Zauber treffen härter" },
  { id: "fuss",   name: "Flinke Füße", max: 4, text: "4 % mehr Lauftempo je Rang" }
];
// Geist ist, was bei anderen Intelligenz oder Willenskraft heisst: Jeder Punkt bringt Mana und macht alle Zauber staerker, egal ob er aus einem Rang, aus
// der Ausruestung oder aus dem Klassenbaum kommt. Waffe und Kampfkraft gelten fuer Hiebe, den Wurf und die Schlaege des Kriegers (klassen.js).
var GEIST_MANA = 15, GEIST_ZAUBER = 0.5;
// -----------------------------------------------------------------------

var SPEICHER_SCHLUESSEL = "zehnte_fortschritt";

function fortschrittNeu() {
  var r = {};
  FERTIGKEITEN.forEach(function (f) { r[f.id] = 0; });
  return { xp: 0, stufe: 1, punkte: 0, raenge: r, klasse: {}, wahl: "axt", plaetze: [], ausruestung: leereAusruestung(), beutel: [] };
}

// Aus dem Browserspeicher laden. Ist etwas kaputt oder unvollstaendig: sauber neu beginnen.
function fortschrittLaden() {
  var alle = [fortschrittNeu(), fortschrittNeu(), fortschrittNeu()];
  try {
    var roh = JSON.parse(localStorage.getItem(SPEICHER_SCHLUESSEL));
    if (Array.isArray(roh)) for (var i = 0; i < 3; i++) {
      var s = roh[i];
      if (!s || typeof s.xp !== "number" || typeof s.stufe !== "number" || typeof s.punkte !== "number") continue;
      alle[i].stufe = Math.max(1, Math.min(STUFE_MAX, Math.floor(s.stufe)));
      alle[i].xp = Math.max(0, s.xp); alle[i].punkte = Math.max(0, Math.floor(s.punkte));
      FERTIGKEITEN.forEach(function (f) {
        var v = s.raenge && s.raenge[f.id];
        if (typeof v === "number") alle[i].raenge[f.id] = Math.max(0, Math.min(f.max, Math.floor(v)));
      });
      if (s.klasse && typeof s.klasse === "object") alle[i].klasse = s.klasse;  // Klassenbaum-Rang (klassen.js)
      if (typeof s.wahl === "string") alle[i].wahl = s.wahl;                    // gewaehlte Faehigkeit
      if (Array.isArray(s.plaetze)) alle[i].plaetze = s.plaetze.slice(0, 4).map(function (p) { return typeof p === "string" ? p.slice(0, 20) : null; });   // Direktknoepfe (klassen.js)
      if (s.ausruestung && typeof s.ausruestung === "object") SLOTS.forEach(function (sl) {   // Gegenstaende (items.js): nur Gueltiges, Platz muss passen
        var it = itemPruefen(s.ausruestung[sl]); if (it && it.slot === sl) alle[i].ausruestung[sl] = it; });
      if (Array.isArray(s.beutel)) s.beutel.slice(0, BEUTEL_MAX).forEach(function (r) { var it = itemPruefen(r); if (it) alle[i].beutel.push(it); });
    }
  } catch (e) {}
  return alle;
}
function fortschrittSpeichern() {
  try { localStorage.setItem(SPEICHER_SCHLUESSEL, JSON.stringify(zustand.fortschritt)); } catch (e) {}
}
function fp() { return zustand.fortschritt[HELD]; }                  // Fortschritt des gewaehlten Helden
function xpBedarf(stufe) { return XP_BASIS + XP_ZUWACHS * (stufe - 1); }
function zahlText(x) { return Number.isInteger(x) ? String(x) : x.toFixed(1).replace(".", ","); }

// ---- Erfahrung ----------------------------------------------------------------
function xpFuerKill(g, z) {
  if (g.art === "ambros" || g.keinXp) return;                        // Ambros beendet das Spiel; Gerufene geben nichts
  var basis = g.boss ? XP_WAECHTER : (g.art === "skelett" ? XP_SKELETT : (XP_NEU[g.art] || XP_ZOMBIE));
  var xp = Math.round(basis * (1 + XP_JE_EBENE * ((g.ebene || 1) - 1)));
  xpGeben(z, xp, g.x, g.y - 44);
}
function xpGeben(z, xp, x, y) {
  var f = fp(), sp = z.spieler;
  if (f.stufe >= STUFE_MAX) return;
  f.xp += xp;
  if (x !== undefined) popup(z, x, y, "+" + xp + " EP", "#b9a8ff");
  while (f.stufe < STUFE_MAX && f.xp >= xpBedarf(f.stufe)) {
    f.xp -= xpBedarf(f.stufe); f.stufe++; f.punkte++;
    z.stufeAuf = (z.stufeAuf || 0) + 1;
    sp.leben = sp.lebenMax; sp.mana = sp.manaMax; sp.ausdauer = sp.ausdauerMax;      // neue Stufe heilt voll
    popup(z, sp.x, sp.y - 54, "Stufe " + f.stufe + "!", "#ffe08a");
  }
  if (f.stufe >= STUFE_MAX) f.xp = 0;
  fortschrittSpeichern();
}

// ---- Fertigkeiten wirken -----------------------------------------------------------
// voll = true: Spieler neu (alles voll). Sonst nur die Zugewinne auffuellen (Punkt eingesetzt).
function fertigkeitenAnwenden(sp, voll) {
  var h = sp.held, r = fp().raenge, alt = { l: sp.lebenMax, a: sp.ausdauerMax, m: sp.manaMax };
  sp.lebenMax = h.leben + 2 * r.vital + SUD.leben * sudBonus("leben");                                   // Afras Sude: verbessern.js
  sp.ausdauerMax = h.ausdauer + 15 * r.atem + SUD.ausdauer * sudBonus("ausdauer");
  sp.manaMax = (h.mana || MANA_MAX) + GEIST_MANA * r.geist + SUD.mana * sudBonus("ausdauer");
  sp.tempo = Math.round(h.tempo * (1 + 0.04 * r.fuss));
  sp.schadenPlus = 0.5 * r.kraft;
  if (voll) { sp.leben = sp.lebenMax; sp.ausdauer = sp.ausdauerMax; sp.mana = sp.manaMax; return; }
  sp.leben += Math.max(0, sp.lebenMax - alt.l); sp.ausdauer += Math.max(0, sp.ausdauerMax - alt.a);
  sp.mana += Math.max(0, sp.manaMax - alt.m);
}
function fertigkeitKaufen(z, i) {
  var f = fp(), d = FERTIGKEITEN[i];
  if (!d || f.punkte < 1 || f.raenge[d.id] >= d.max) return false;
  f.raenge[d.id]++; f.punkte--;
  // fertigkeitenAnwenden setzt Maximalwerte auf Heldenbasis zurueck: Klassen-Passive (klassen.js)
  // danach neu aufsetzen, sonst waren Panzerfell/Geistkontakt/Tempo nach jedem Kauf weg.
  var sp = z.spieler, alt = { l: sp.leben, a: sp.ausdauer, m: sp.mana, lm: sp.lebenMax, am: sp.ausdauerMax, mm: sp.manaMax };
  fertigkeitenAnwenden(sp, false);
  sp.klassenBonus = null; klassenAnwenden(sp);
  sp.leben = Math.min(sp.lebenMax, alt.l + Math.max(0, sp.lebenMax - alt.lm));
  sp.ausdauer = Math.min(sp.ausdauerMax, alt.a + Math.max(0, sp.ausdauerMax - alt.am));
  sp.mana = Math.min(sp.manaMax, alt.m + Math.max(0, sp.manaMax - alt.mm));
  fortschrittSpeichern();
  sfx("skill");
  return true;
}
