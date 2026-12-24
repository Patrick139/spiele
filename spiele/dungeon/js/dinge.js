// dinge.js — Faesser, Kisten und Kruege an den Waenden: ein Hieb, die Wurfaxt, der Ausweichschritt oder ein stuermender
// Brecher schlaegt sie kaputt. Selten steckt ein Heiltrank oder ein Gegenstand darin. Kein Modul; globale Funktionen.
// Nutzt karte.js (begehbar, zufall), kampf.js (popup), itemgrafik.js (beuteFallen). Bild: gl_welt.js bzw. dingMalen (2D).

// ---- Konstanten zum Nachjustieren -------------------------------------
var DING_RADIUS = 7;            // px
var DING_TRANK = 0.09;          // Chance auf einen Heiltrank
var DING_BEUTE = 0.03;          // Chance auf einen Gegenstand
var DING_GELD = 0.3;            // Chance auf ein paar Kreuzer (haendler.js)
// -----------------------------------------------------------------------

function dingeErzeugen(ebene) {
  var liste = [], arten = ["fass", "kiste", "krug", "krug", "fass"];
  for (var i = 0; i < ebene.raeume.length; i++) {
    var r = ebene.raeume[i], n = { kapelle: 0, treppe: 1, schluessel: 1, horde: 5 }[r.typ];
    if (n === undefined) n = zufall(2, 4);
    if (zustand.gemach && ebene.ebenenNr === 1 && (r.cx + 0.5) * KACHEL > zustand.gemach.x0 && (r.cx + 0.5) * KACHEL < zustand.gemach.x1 && (r.cy + 0.5) * KACHEL > zustand.gemach.y0 && (r.cy + 0.5) * KACHEL < zustand.gemach.y1) continue;   // Ambros' Zimmer bleibt, wie es ist
    for (var v = 0; v < 40 && n > 0; v++) {
      var x = zufall(r.x + 1, r.x + r.w - 2), y = zufall(r.y + 1, r.y + r.h - 2), wl = !begehbar(ebene, x - 1, y), wr = !begehbar(ebene, x + 1, y), wo = !begehbar(ebene, x, y - 1), wu = !begehbar(ebene, x, y + 1);
      if (kachelAn(ebene, x, y) !== 1 || !(wl || wr || wo || wu)) continue;
      var tuerNah = false; for (var j = -2; j <= 2; j++) for (var k = -2; k <= 2; k++) if (kachelAn(ebene, x + k, y + j) === TUER) tuerNah = true;
      if (tuerNah || (x === ebene.start.x && y === ebene.start.y)) continue;
      var gruppe = Math.random() < 0.4 ? 2 : 1;                      // gern zu zweit
      for (var g = 0; g < gruppe && n > 0; g++) {
        var px = (x + (wl ? 0.24 : (wr ? 0.76 : 0.3 + g * 0.4))) * KACHEL, py = (y + (wo ? 0.27 : (wu ? 0.74 : 0.3 + g * 0.42))) * KACHEL;
        if (g && (wl || wr) && (wo || wu)) px += (wl ? 1 : -1) * 13;
        if (liste.some(function (d) { return Math.hypot(d.x - px, d.y - py) < 13; })) continue;
        liste.push({ x: px, y: py, art: arten[zufall(0, 4)], w: Math.random() * 0.8 - 0.4, s: 0.88 + Math.random() * 0.2, kaputt: false }); n--;
      }
    }
  }
  return liste;
}
function dingZerbrechen(z, d) {
  d.kaputt = true; sfx("bruch");
  var r = Math.random();
  if (r < DING_TRANK) z.traenke.push({ x: d.x, y: d.y });
  else if (r < DING_TRANK + DING_BEUTE + DING_GELD && r >= DING_TRANK + DING_BEUTE) muenzenFallen(z, d.x, d.y, zufall(1, 2 + z.ebenenNr));
  else if (r < DING_TRANK + DING_BEUTE) z.beute.push({ x: d.x, y: d.y, item: itemNeu(z.ebenenNr, HELDEN[HELD].klasseId, undefined, seltenheitWuerfeln("normal")) });
}
function dingeSchritt(z, sp) {
  var l = z.dinge; if (!l) return;
  var schlag = sp.schlagAktiv > 0 && !(z.dingSchlag > 0); z.dingSchlag = sp.schlagAktiv;
  for (var i = 0; i < l.length; i++) {
    var d = l[i]; if (d.kaputt) continue;
    var dx = d.x - sp.x, dy = d.y - sp.y, q = Math.sqrt(dx * dx + dy * dy), weg = false;
    if (schlag && imSchlagbogen(sp, { x: d.x, y: d.y, radius: DING_RADIUS })) weg = true;
    if ((sp.dodgeT > 0 || sp.sprung) && q < sp.radius + DING_RADIUS + 6) weg = true;
    if (z.axt && Math.hypot(z.axt.x - d.x, z.axt.y - d.y) < DING_RADIUS + 9) weg = true;
    if (z.nova && Math.hypot(z.nova.x - d.x, z.nova.y - d.y) < z.nova.r && sichtbar(z.ebene, z.nova.x, z.nova.y, d.x, d.y)) weg = true;
    for (var k = 0; k < z.gegner.length && !weg; k++) { var g = z.gegner[k]; if (!g.tot && (g.zustand === "sturm" || g.sturm) && Math.hypot(g.x - d.x, g.y - d.y) < g.radius + DING_RADIUS + 4) weg = true; }
    if (weg) { dingZerbrechen(z, d); continue; }
    var min = sp.radius + DING_RADIUS;                               // im Weg stehen: den Helden sanft hinausschieben
    if (q < min && q > 0.01) { var sx = -dx / q * (min - q), sy = -dy / q * (min - q); if (!stoesstAn(z.ebene, sp.x + sx, sp.y, sp.radius)) sp.x += sx; if (!stoesstAn(z.ebene, sp.x, sp.y + sy, sp.radius)) sp.y += sy; }
  }
}
function dingMalen(ctx, d, camX, camY) {                             // einfache Zeichnung fuer die 2D-Ansicht
  if (d.kaputt) return; var x = d.x - camX, y = d.y - camY + 4; schatten(ctx, x, y, 8);
  if (d.art === "krug") { ell(ctx, x, y - 6, 5, 6, "#a8643c"); rc(ctx, x - 2.5, y - 14, 5, 4, "#8a5030"); }
  else if (d.art === "kiste") { rc(ctx, x - 7, y - 12, 14, 12, "#6e4c2c"); rc(ctx, x - 7, y - 12, 14, 2, "#8a6238"); rc(ctx, x - 5, y - 12, 2, 12, "#4a3320"); rc(ctx, x + 3, y - 12, 2, 12, "#4a3320"); }
  else { rc(ctx, x - 6, y - 14, 12, 14, "#7a5230"); rc(ctx, x - 6.5, y - 11, 13, 2, "#3a383e"); rc(ctx, x - 6.5, y - 5, 13, 2, "#3a383e"); ell(ctx, x, y - 14, 6, 2.2, "#8a6238"); }
}
