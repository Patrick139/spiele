// haendler.js — Geld, Traenke am Gurt und der Laden der Walburga (Kraxentragerin am Brunnen).
// Kreuzer fallen von Gegnern, liegen in Faessern und Truhen; Zinswichte stehlen sie (gegner3.js). Geld, Gurt und Kerben
// gehoeren zum Spielstand (speicher.js), Gegenstaende zum Helden (items.js).
//
// Kerbholz: Reicht das Geld nicht, schreibt Walburga an. Jede Kerbe steht fuer KERBE_WERT Kreuzer. Offene Kerben
// zahlt man bei ihr zurueck, oder der Pfandherr nimmt sie sich im letzten Kampf (boss.js).
// Kein Modul; globale Funktionen. Anzeige: oberflaeche.js (Schirm "laden").

// ---- Konstanten zum Nachjustieren -------------------------------------
var GURT_PLAETZE = 4, GURT_GROSS = 6;      // Heiltraenke zum Mitnehmen (gross: nach Walburgas Aufgabe)
var KERBE_WERT = 20, KERBEN_MAX = 4;       // Kreuzer je Kerbe, hoechstens so viele offene Kerben
var PREIS_TRANK = 12, PREIS_WACHS = 15, PREIS_WEIN = 22;
var PREIS_STUECK = [26, 58, 120];          // gewoehnlich, gut, selten; waechst mit der Stufe des Stuecks
var WEIN_LEBEN = 3, WACHS_LICHT = 75;        // Wirkung von Gewuerzwein und geweihtem Wachs
var AUSLAGE = 4;                           // so viele Gegenstaende liegen auf dem Tuch
var MUENZ_CHANCE = 0.42;                   // Chance, dass ein Gegner Kreuzer fallen laesst
var MUENZ_NAH = 78, MUENZ_NIMM = 20;       // px: ab hier fliegen Muenzen heran bzw. werden genommen
// -----------------------------------------------------------------------

function gurtMax() { return aufgabe("kraxe") === "fertig" ? GURT_GROSS : GURT_PLAETZE; }
function geldGeben(z, n) { z.geld = Math.max(0, Math.min(9999, Math.round((z.geld || 0) + n))); }

// ---- Muenzen am Boden -------------------------------------------------------------------------------------
function muenzenFallen(z, x, y, n) {
  for (var i = 0; n > 0 && i < 6; i++) {
    var teil = i === 5 ? n : Math.max(1, Math.round(n * (0.3 + Math.random() * 0.3))), w = Math.random() * TAU, r = 5 + Math.random() * 13; n -= teil;
    var mx = x + Math.cos(w) * r, my = y + Math.sin(w) * r;
    if (!begehbar(z.ebene, Math.floor(mx / KACHEL), Math.floor(my / KACHEL))) { mx = x; my = y; }
    z.muenzen.push({ x: mx, y: my, n: teil, t: 0 });
  }
}
function muenzenVomGegner(z, g) {
  if (g.beute) { muenzenFallen(z, g.x, g.y, g.beute + 2); return; }          // ein Zinswicht gibt Gestohlenes wieder her
  if (g.keinXp) return;
  if (g.boss) muenzenFallen(z, g.x, g.y, 24);
  else if (g.elite) muenzenFallen(z, g.x, g.y, 8 + 4 * (g.ebene || 1));
  else if (Math.random() < MUENZ_CHANCE) muenzenFallen(z, g.x, g.y, zufall(1, 2 + (g.ebene || 1)));
}
function muenzenSchritt(z, sp, dt) {
  for (var i = z.muenzen.length - 1; i >= 0; i--) {
    var m = z.muenzen[i], dx = sp.x - m.x, dy = sp.y - m.y, d = Math.sqrt(dx * dx + dy * dy); m.t += dt;
    if (m.t < 0.35) continue;                                                // erst fallen lassen, dann einsammeln
    if (d < MUENZ_NIMM) { geldGeben(z, m.n); popup(z, sp.x, sp.y - 30, "+" + m.n, "#f0cf6a"); sfx("muenze"); z.muenzen.splice(i, 1); }
    else if (d < MUENZ_NAH) { var v = 120 + (1 - d / MUENZ_NAH) * 260; m.x += dx / d * v * dt; m.y += dy / d * v * dt; }
  }
}

// ---- Traenke am Gurt -----------------------------------------------------------------------------------------
// Q oder E: zuerst der Trank am Boden (trinken, wenn etwas fehlt, sonst einstecken), dann der vom Gurt.
function trankAmBoden(sp, z) {
  for (var i = 0; i < z.traenke.length; i++) { var dx = z.traenke[i].x - sp.x, dy = z.traenke[i].y - sp.y; if (dx * dx + dy * dy <= TRANK_RADIUS * TRANK_RADIUS) return i; }
  return -1;
}
function trankTrinken(sp, z) {
  var heil = sp.trank || TRANK_HEILUNG;
  sp.leben = Math.min(sp.lebenMax, sp.leben + heil);
  popup(z, sp.x, sp.y - 34, "+" + heil, "#6fd08a"); sfx("trank");
}
function trinkFall(sp, z, nurBoden) {
  var i = trankAmBoden(sp, z);
  if (i >= 0 && sp.leben < sp.lebenMax) { z.traenke.splice(i, 1); trankTrinken(sp, z); return true; }
  if (i >= 0 && z.gurt < gurtMax()) { z.traenke.splice(i, 1); z.gurt++; popup(z, sp.x, sp.y - 34, "Eingesteckt (" + z.gurt + ")", "#ff9a86"); sfx("buch"); return true; }
  if (i >= 0) { popup(z, sp.x, sp.y - 34, "Der Gurt ist voll", "#8a8fb8"); return true; }
  if (nurBoden) return false;
  if (z.gurt > 0 && sp.leben < sp.lebenMax) { z.gurt--; trankTrinken(sp, z); return true; }
  return false;
}

// ---- Waren -------------------------------------------------------------------------------------------------------
function preisFaktor() { var st = aufgabe("kraxe"); return st === "fertig" ? 0.75 : (st === "veruntreut" ? 1.25 : 1); }
function preis(grund) { return Math.max(1, Math.round(grund * preisFaktor())); }
function stueckPreis(it) { return Math.round(PREIS_STUECK[it.seltenheit] * (0.7 + 0.3 * it.stufe)); }
function verkaufsPreis(it) { return Math.max(3, Math.round(stueckPreis(it) * 0.3)); }
// Das Tuch wird nach jedem Abstieg neu belegt; die Stufe richtet sich nach der tiefsten Ebene.
function auslageNeu(z) {
  var st = Math.max(1, Math.min(4, z.tiefste || 1)), k = HELDEN[HELD].klasseId, plaetze = ["waffe", "koerper", "kopf", Math.random() < 0.5 ? "ring" : "amulett"];
  z.auslage = plaetze.slice(0, AUSLAGE).map(function (sl, i) { return itemNeu(st, k, sl, i === 0 || Math.random() < 0.35 ? (Math.random() < 0.16 ? 2 : 1) : 0); });
}
function waren(z) {
  var l = [
    { id: "trank", name: "Heiltrank", bild: "trank", preis: preis(PREIS_TRANK), text: "Kommt an den Gurt und lässt sich überall trinken. " + z.gurt + " von " + gurtMax() + " Plätzen sind belegt.", aus: z.gurt >= gurtMax() ? "Der Gurt ist voll." : "" },
    { id: "wachs", name: "Geweihtes Wachs", bild: "kerze", preis: preis(PREIS_WACHS), text: "Leuchtet dir beim nächsten Abstieg weiter ins Dunkel.", aus: z.wachs ? "Du hast schon eines dabei." : "" },
    { id: "wein", name: "Gewürzwein", bild: "wein", preis: preis(PREIS_WEIN), text: "Macht dich für den nächsten Abstieg widerstandsfähiger: 3 Leben mehr.", aus: z.wein ? "Du hast schon einen getrunken." : "" }];
  (z.auslage || []).forEach(function (it, i) { l.push({ id: "stueck" + i, idx: i, item: it, name: it.name, preis: preis(stueckPreis(it)) }); });
  return l;
}
function kreditMoeglich(z, p) {                      // wie viele Kerben braeuchte der Kauf? 0 = reicht so, -1 = geht nicht
  if (z.geld >= p) return 0;
  if (aufgabe("kraxe") === "veruntreut") return -1;
  var k = Math.ceil((p - z.geld) / KERBE_WERT);
  return z.kerben + k <= KERBEN_MAX ? k : -1;
}
function kaufen(z, w) {
  var k = kreditMoeglich(z, w.preis);
  if (w.aus || k < 0) return false;
  if (w.item && !beutelPlatz(fp())) { UI.meldung("Dein Beutel ist voll."); return false; }
  z.kerben += k; geldGeben(z, k * KERBE_WERT - w.preis);
  if (w.id === "trank") z.gurt++;
  else if (w.id === "wachs") z.wachs = true;
  else if (w.id === "wein") z.wein = true;
  else { fp().beutel.push(w.item); z.auslage.splice(w.idx, 1); fortschrittSpeichern(); }
  sfx("muenze"); if (k > 0) sfx("bruch");
  spielSpeichern(); return true;
}
function verkaufen(z, idx) {
  var it = fp().beutel[idx]; if (!it) return false;
  geldGeben(z, verkaufsPreis(it)); fp().beutel.splice(idx, 1);
  sfx("muenze"); fortschrittSpeichern(); spielSpeichern(); return true;
}
function kerbeZahlen(z) {
  if (z.kerben < 1 || z.geld < KERBE_WERT) return false;
  z.kerben--; geldGeben(z, -KERBE_WERT); sfx("bruch"); spielSpeichern(); return true;
}
function ladenAuf() { if (!zustand.auslage) auslageNeu(zustand); zustand.ladenOffen = true; }
