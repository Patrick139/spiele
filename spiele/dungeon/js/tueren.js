// tueren.js — Tueren: Sie sind zu, wenn man kommt. Man macht sie selbst auf (E) und kann sie hinter sich schliessen. Eine geschlossene
// Tuer haelt Blick, Licht, Geschosse und Laeufer auf; was dahinter ist, hoert man vorher. Gegner, die einen verfolgen, brauchen eine
// Weile, bis sie eine Tuer aufbekommen; die schweren schlagen sie ein.
// Eine Tuer: { x, y (Kachel), ns (Durchgang von Nord nach Sued), auf 0..1, ziel 0|1, kaputt, eisen, raum (oder null), id }
// Kein Modul; globale Funktionen. Nutzt karte.js, gegner.js, wache.js (laerm), klang.js (sfx, sfxHinter), kampf.js (popup).

// ---- Konstanten zum Nachjustieren -------------------------------------
var TUER_ZEIT = 0.75, TUER_ZEIT_EISEN = 1.5;      // s, bis sie offen steht
var TUER_NAH = 47;                                // px bis zur Tuermitte: so nah muss man stehen
var TUER_LAERM = 120;                             // px: so weit hoert man das Knarren
var TUER_IM_GANG = 5;                             // Tueren mitten im Gang je Ebene
var TUER_GEGNER = { zombie: 3.2, skelett: 1.4, schildtraeger: 1.6, beschwoerer: 1.6, bock: 1.2, pechbock: 1.4, wicht: 0.9, brecher: 1.1, buettel: 1.3, unhold: 0.9, ambros: 0.15, spiegelbild: 1.0 };     // s je Art; Spinnen bekommen sie nicht auf
var TUER_BRICHT = { brecher: 1, buettel: 1, unhold: 1 };
var TUER_FAELLT = [34, 70];                       // s zwischen zwei Tueren, die irgendwo von selbst zufallen
// -----------------------------------------------------------------------

function tuerenAnlegen(e) {
  e.tueren = []; e.tuerFeld = new Array(RASTER * RASTER);
  function neu(x, y, raum) { var t = { x: x, y: y, ns: keinFels(e, x, y - 1) && keinFels(e, x, y + 1), auf: 0, ziel: 0, kaputt: false, eisen: !!(raum && raum.typ === "unhold"), raum: raum || null, id: e.tueren.length }; e.tueren.push(t); e.tuerFeld[y * RASTER + x] = t; return t; }
  e.raeume.forEach(function (r) { for (var y = r.y; y < r.y + r.h; y++) for (var x = r.x; x < r.x + r.w; x++) if (e.feld[y][x] === TUER) { if (r.typ === "start" && Math.random() < 0.5) e.feld[y][x] = 1; else neu(x, y, r); } });
  // dazu ein paar Tueren mitten in schmalen Gaengen
  function imRaum(x, y) { return e.raeume.concat(e.verborgen || []).some(function (r) { return x >= r.x - 1 && x <= r.x + r.w && y >= r.y - 1 && y <= r.y + r.h; }); }
  for (var v = 0, n = 0; v < 900 && n < TUER_IM_GANG; v++) {
    var x = zufall(3, RASTER - 4), y = zufall(3, RASTER - 4); if (e.feld[y][x] !== 1 || imRaum(x, y)) continue;
    var ns = !keinFels(e, x - 1, y) && !keinFels(e, x + 1, y) && keinFels(e, x, y - 1) && keinFels(e, x, y + 1) && keinFels(e, x, y - 2) && keinFels(e, x, y + 2), ow = !keinFels(e, x, y - 1) && !keinFels(e, x, y + 1) && keinFels(e, x - 1, y) && keinFels(e, x + 1, y) && keinFels(e, x - 2, y) && keinFels(e, x + 2, y);
    if (!ns && !ow) continue;
    if (e.tueren.some(function (t) { return Math.abs(t.x - x) + Math.abs(t.y - y) < 6; }) || Math.abs(e.start.x - x) + Math.abs(e.start.y - y) < 7) continue;
    e.feld[y][x] = TUER; neu(x, y, null); n++;
  }
}

function tuerX(t) { return (t.x + 0.5) * KACHEL; }
function tuerY(t) { return (t.y + 0.5) * KACHEL; }
function tuerZu(t) { return !t.kaputt && t.ziel === 0; }
// Naechste Tuer in Reichweite: geschlossene zuerst; offene nur, wenn man nicht in ihr steht.
function tuerNah(z, sp) {
  var l = z.ebene.tueren, best = null, bd = TUER_NAH; if (!l) return null;
  for (var i = 0; i < l.length; i++) { var t = l[i]; if (t.kaputt) continue; var d = Math.hypot(tuerX(t) - sp.x, tuerY(t) - sp.y) + (tuerZu(t) ? 0 : 9); if (d < bd && !(t.ziel === 1 && d < 35)) { bd = d; best = t; } }
  return best;
}
function tuerFreiStehen(z, t) {                     // steht jemand im Rahmen?
  var x = tuerX(t), y = tuerY(t); if (Math.hypot(z.spieler.x - x, z.spieler.y - y) < 27) return false;
  return !z.gegner.some(function (g) { return !g.tot && Math.hypot(g.x - x, g.y - y) < 16 + g.radius; });
}
function tuerOeffnen(z, t, wer) {
  if (t.kaputt || t.ziel === 1) return;
  t.ziel = 1; t.wer = wer || null; sfxOrt(t.eisen ? "tuereisen" : "tuerauf", tuerX(t), tuerY(t));
  if (!wer) { laerm(z, tuerX(t), tuerY(t), TUER_LAERM * (t.eisen ? 1.6 : 1)); if (t.raum && t.raum.beimOeffnen) { var f = t.raum.beimOeffnen; t.raum.beimOeffnen = null; f(z, t); } }
}
function tuerSchliessen(z, t, wer) { if (t.kaputt || t.ziel === 0 || !tuerFreiStehen(z, t)) return false; t.ziel = 0; sfxOrt("tuerzu", tuerX(t), tuerY(t), wer ? 1 : 0.7); return true; }
function tuerEinschlagen(z, t) {
  if (t.kaputt) return;
  t.kaputt = true; t.auf = 1; t.ziel = 1; t.bruchT = performance.now(); z.schuettelMs = Math.max(z.schuettelMs, 260); sfxOrt("tuerbruch", tuerX(t), tuerY(t)); laerm(z, tuerX(t), tuerY(t), 260);
}

// ---- Was steckt dahinter? ----------------------------------------------------------------------------
// Rueckgabe: { text, ton } fuer die Seite der Tuer, auf der der Held NICHT steht; null = es ist still.
var DAHINTER = {
  zombie: ["Dahinter schlurft etwas.", "schlurfen"], skelett: ["Dahinter klappern Knochen.", "knochen"], spinne: ["Dahinter krabbelt etwas.", "krabbeln"], schildtraeger: ["Dahinter geht jemand auf und ab.", "schritte"],
  brecher: ["Dahinter schnauft etwas Großes.", "schnaufen"], beschwoerer: ["Dahinter murmelt jemand.", "murmeln"], bock: ["Dahinter schnaubt etwas.", "schnauben"], pechbock: ["Dahinter schnaubt etwas.", "schnauben"],
  wicht: ["Dahinter kichert es.", "kichern"], buettel: ["Dahinter klirren Ketten.", "kette"]
};
function inRaum(r, x, y) { return x > (r.x + 0.5) * KACHEL && x < (r.x + r.w - 0.5) * KACHEL && y > (r.y + 0.5) * KACHEL && y < (r.y + r.h - 0.5) * KACHEL; }
function dahinter(z, t) {
  var sp = z.spieler, r = t.raum, l;
  if (r && !inRaum(r, sp.x, sp.y)) { if (r.dahinter) { var o = r.dahinter(z); if (o !== undefined) return o; } l = z.gegner.filter(function (g) { return !g.tot && inRaum(r, g.x, g.y); }); }
  else {                                             // in den Gang hinaus: was dort nah an der Tuer ist, auf der anderen Seite
    var dx = t.ns ? 0 : (sp.x < tuerX(t) ? 1 : -1), dy = t.ns ? (sp.y < tuerY(t) ? 1 : -1) : 0;
    l = z.gegner.filter(function (g) { var ex = g.x - tuerX(t), ey = g.y - tuerY(t); return !g.tot && ex * dx + ey * dy > 4 && Math.hypot(ex, ey) < 200; });
  }
  l = l.filter(function (g) { return g.zustand !== "idle" || LAUTLOS.indexOf(g.haltung) < 0; });       // was liegt oder lauert, hoert man nicht
  if (!l.length) return null;
  l.sort(function (a, b) { return Math.hypot(a.x - tuerX(t), a.y - tuerY(t)) - Math.hypot(b.x - tuerX(t), b.y - tuerY(t)); });
  var d = DAHINTER[l[0].art] || DAHINTER.zombie; return { text: l[0].haltung === "frisst" && l[0].zustand === "idle" ? "Dahinter schmatzt etwas." : d[0], ton: l[0].haltung === "frisst" && l[0].zustand === "idle" ? "schmatzen" : d[1] };
}

// ---- Schritt je Bild: Fluegel bewegen, horchen, ab und zu faellt irgendwo eine zu ------------------------------------------
function tuerenSchritt(z, dt) {
  var l = z.ebene.tueren, sp = z.spieler, neu = false; if (!l) return;
  for (var i = 0; i < l.length; i++) {
    var t = l[i], vor = t.auf > 0.55; if (t.kaputt) continue;
    if (t.auf < t.ziel) t.auf = Math.min(1, t.auf + dt / (t.eisen ? TUER_ZEIT_EISEN : (t.wer ? 0.4 : TUER_ZEIT))); else if (t.auf > t.ziel) t.auf = Math.max(0, t.auf - dt / 0.32);
    if (vor !== (t.auf > 0.55)) neu = true;
  }
  if (neu) z.ebene.tuerStand = (z.ebene.tuerStand || 0) + 1;                                      // gl_karte.js: Lichtkarte nachziehen
  z.tuerFallT = (z.tuerFallT === undefined ? zufall(TUER_FAELLT[0], TUER_FAELLT[1]) : z.tuerFallT) - dt;
  if (z.tuerFallT <= 0) {
    z.tuerFallT = zufall(TUER_FAELLT[0], TUER_FAELLT[1]); if (gejagt(z)) return;
    var w = l.filter(function (t) { var d = Math.hypot(tuerX(t) - sp.x, tuerY(t) - sp.y); return t.ziel === 1 && !t.kaputt && d > 190 && d < 520 && !sichtbar(z.ebene, sp.x, sp.y, tuerX(t), tuerY(t)); });
    if (w.length) tuerSchliessen(z, w[zufall(0, w.length - 1)], "wind");
  }
}
// Hinweiszeile und Horchen an der Tuer; ruft spiel.js, wenn nichts anderes in Reichweite ist.
function tuerHinweis(z, t) {
  if (!tuerZu(t)) return gejagt(z) ? "E  —  Tür zumachen" : "";
  var d = dahinter(z, t); z.horchT = (z.horchT || 0) - SCHRITT;
  if (d && z.horchT <= 0) { z.horchT = d.pause || 2.4 + Math.random(); if (d.ton) sfxHinter(d.ton); if (d.fn) d.fn(); }
  return "E  —  Tür aufmachen" + (d && d.text ? "\n" + d.text : (t.raum && !inRaum(t.raum, z.spieler.x, z.spieler.y) ? "\nDahinter ist es still." : ""));
}
function tuerNutzen(z, t) { if (tuerZu(t)) tuerOeffnen(z, t); else tuerSchliessen(z, t); }

// ---- Gegner an der Tuer (wege.js gehZu ruft): true = er ist mit der Tuer beschaeftigt ---------------------------------------------------
function gegnerAnTuer(g, ebene, wx, wy, dt) {
  var l = Math.hypot(wx, wy); if (l < 0.01) return false;
  var t = tuerAn(ebene, Math.floor((g.x + wx / l * (g.radius + 12)) / KACHEL), Math.floor((g.y + wy / l * (g.radius + 12)) / KACHEL)) || tuerAn(ebene, Math.floor(g.x / KACHEL), Math.floor(g.y / KACHEL));
  if (!t || tuerOffen(ebene, t.x, t.y)) { g.tuerT = 0; return false; }
  if (t.ziel === 1) return true;                                                                     // geht gerade auf
  var zeit = TUER_GEGNER[g.art]; if (!zeit) return true;                                              // Spinnen kratzen nur
  g.tuerT = (g.tuerT || 0) + dt; g.pochT = (g.pochT || 0) - dt;
  if (g.art === "unhold" && !(g.klopfteT > performance.now())) { g.klopfteT = performance.now() + 14000; if (g.nr === 1) unholdSpricht(g, "klopf"); }
  if (g.pochT <= 0 && zeit > 0.5) { g.pochT = TUER_BRICHT[g.art] ? 0.45 : 0.8; sfxOrt(g.art === "wicht" ? "kratzen" : "pochen", tuerX(t), tuerY(t)); t.poch = 0.2; }
  if (g.tuerT >= zeit) { g.tuerT = 0; if (TUER_BRICHT[g.art] && !t.eisen) tuerEinschlagen(zustand, t); else tuerOeffnen(zustand, t, g); }
  return true;
}
