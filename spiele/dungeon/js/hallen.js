// hallen.js — auf jeder Ebene eine grosse Halle, durch die der Weg fuehrt, zwei besondere Gaenge und was geschieht, wenn man zurueckkommt.
//   1 Der Lesesaal       Tote lesen. Solange man leise ist, schaut keiner auf: Wer zuschlaegt, wirft oder rollt, stoert.
//   2 Die Knochenhalle   Ein Leuchter aus Knochen haengt an einem Seil, und darunter fressen welche. Das Seil kann man losbinden.
//   3 Der Kreuzgang      Fuenf gehen im Kreis und beten. Wer nicht vor sie hintritt, den sehen sie nicht. Nach einer Weile sind es sechs.
//   4 Der Abgrund        Eine Bruecke zwischen zwei Loechern. Was man hineinstoesst, kommt nicht wieder heraus.
// Die Hallen stehen wie die anderen besonderen Raeume in ORTE (orte.js), karte.js baut sie als Raum "halle" ein.
// Kein Modul; globale Funktionen. Nutzt orte.js (moebel, ortFund, sitzend, auftauchen), wache.js, tueren.js, stimmung.js, klang.js.
// Bilder: gl_moebel2.js und gl_welt.js (3D), hallenbild.js (klassisch).

// ---- Konstanten zum Nachjustieren -------------------------------------
var ABGRUND = 9;                  // Kachelwert: Loch im Boden. Man sieht darueber, kommt aber nicht hinueber (karte.js)
var STURZ_TEMPO = 150;            // px/s: so schnell muss einer gestossen werden, damit er ueber die Kante geht
var LUSTER_SCHADEN = [24, 8], LUSTER_WEIT = [50, 100];      // mitten darunter, am Rand (wer nichts ahnt, bekommt das Doppelte)
var PROZ_TEMPO = 27, PROZ_ABST = 44, PROZ_SECHSTER = 17;      // px/s, px, s bis einer dazukommt
var KERZE_AUS = 0.55;             // s, bis die Kerze hinter einem ausgeht
// -----------------------------------------------------------------------

var HALLEN = [null, "lesesaal", "knochenhalle", "kreuzgang", "abgrund"];
// Eine Zeile vom Erzaehler, ohne das Spiel anzuhalten (erscheint, wo sonst die Untertitel stehen)
function erzaehlen(z, text) { z.untertitel = { wer: "", text: text, erz: true, t: 2.2 + text.length * 0.055 }; }
function laermtGerade(z, sp) { return sp.schlagAktiv > 0 || sp.dodgeT > 0 || !!sp.sprung || !!z.nova || !!z.axt; }
// Wandkacheln, an denen nichts von selbst haengt (kein Regal, kein Behang, keine Fackel), weil dort schon etwas anderes ist
function kahleWand(e, r) { e.kahl = e.kahl || {}; for (var x = r.x; x < r.x + r.w; x++) e.kahl[r.y * RASTER + x] = 1; }
function raumMitte(r) { return { x: (r.x + r.w / 2) * KACHEL, y: (r.y + r.h / 2) * KACHEL }; }

// ================= 1. Der Lesesaal =================
ORTE.lesesaal = { ebene: 1, halle: true, mass: [13, 14, 7, 7],
  bauen: function (e, r) {
    var x, y; e.regalFeld = e.regalFeld || {}; r.sitze = [];
    for (x = r.x + 1; x < r.x + r.w - 1; x++) [r.y, r.y + r.h - 1].forEach(function (yy) { if (e.feld[yy][x] === 0) e.regalFeld[yy * RASTER + x] = 1; });
    [[r.y + 1, r.y + 2, -Math.PI / 2], [r.y + r.h - 2, r.y + r.h - 3, Math.PI / 2]].forEach(function (q) {
      for (x = r.x + 2; x < r.x + r.w - 2; x++) if ((x - r.x) % 5 !== 1 && platzFrei(e, x, q[0]) && !vorTuer(e, x, q[1])) { moebel(e, "lesetisch", x + 0.5, q[0] + 0.5, 0, true, { nr: x + q[0], sued: q[2] > 0 }); r.sitze.push([x, q[1], q[2]]); }
    });
    moebel(e, "grossesbuch", r.cx + 0.5, r.cy + 0.5, 0, true);
    r.dahinter = function () { return r.laut || r.schlaf ? undefined : { text: "Dahinter blättern viele auf einmal um.", ton: "blaettern", pause: 2.6 }; };
    r.schritt = function (z, dt, d) {
      if (r.laut || d > 380) return; var sp = z.spieler, drin = inRaum(r, sp.x, sp.y), m = raumMitte(r);
      r.blattT = (r.blattT || 0) - dt; if (r.blattT <= 0 && !r.schlaf) { r.blattT = 2.7; sfxOrt("blaettern", m.x, m.y, 1.1); }
      z.gegner.forEach(function (g) { if (r.schlaf || g.heim !== r || g.tot || g.zustand !== "idle") return; var dx = sp.x - g.x, dy = sp.y - g.y, nah = drin && Math.hypot(dx, dy) < 118, soll = g.sitzBlick + (nah ? Math.max(-0.75, Math.min(0.75, winkelDiff(Math.atan2(dy, dx), g.sitzBlick))) : 0); g.blick += Math.max(-1.6 * dt, Math.min(1.6 * dt, winkelDiff(soll, g.blick))); });      // sie drehen den Kopf mit
      if (drin && !r.begruesst) { r.begruesst = true; erzaehlen(z, "Keiner von ihnen schaut auf. Über der Tür steht: „Ruhe“."); }
      if (drin && laermtGerade(z, sp) || z.gegner.some(function (g) { return g.heim === r && !g.tot && g.zustand !== "idle"; })) lesesaalLaut(z, r);
    };
    var f = ortFund(e, r.cx, r.cy + 1, "In dem großen Buch lesen", function (z) {
      fundErledigt(z, f); var s = S("", "Du blätterst um. Da steht dein Name, und darunter: „" + je(HELD, "Er hat gedacht, sie ist nur müde.", "Sie wollte ihn danach fragen, wenn die Jagdzeit vorbei ist.", "Er ist dreißig Jahre lang danebengestanden.") + "“");
      s.wahl = [
        { text: "(Du reißt die Seite heraus.)", antwort: [S("", "Das Papier reißt langsam, und es ist das lauteste Geräusch im ganzen Saal.")], fertig: function () { sfx("reissen"); beuteHin(z, f.x, f.y + 22); lesesaalLaut(z, r); } },
        { text: "(Du klappst das Buch leise zu.)", antwort: [S("", "Im ganzen Saal klappen sie ihre Bücher zu. Dann legen sie die Köpfe auf die Tische, einer nach dem anderen."), S("", "Auf dem Pult liegt eine Münze, dann noch eine. Jemand hat für dich gesammelt.")], fertig: function () { r.schlaf = true; muenzenFallen(z, f.x, f.y + 10, 26 + zufall(0, 10)); z.gegner.forEach(function (g) { if (g.heim === r && g.zustand === "idle") g.merktNah = 0; }); } }];
      dialogStart([S("", "Das Buch ist so groß wie eine Tür. Auf der Seite steht nur ein Satz: „Bitte leise umblättern.“"), s], null, null);
    }, { sorte: "unsichtbar" });
  },
  besetzen: function (e, r, nr) {
    var l = []; r.sitze.forEach(function (p, i) { if (i % 3 === 1 && l.length < 6) { var g = sitzend(e, nr, p[0], p[1], i % 2 ? "skelett" : "zombie", p[2]); g.sitzBlick = p[2]; l.push(g); } else leiche(e, p[0] + 0.5, p[1] + 0.5, i % 2 ? "zombie" : "skelett", "sitzt", p[2]); }); return l;
  } };
function lesesaalLaut(z, r) {
  if (r.laut) return; r.laut = true; sfx("stuhl"); erzaehlen(z, r.schlaf ? "Einer nach dem anderen heben sie die Köpfe." : "Das Blättern hört auf.");
  sitzendeWecken(z, r, 9, r.schlaf ? 2.4 : 1.1, r.schlaf ? 6 : 4.2);
}

// ================= 2. Die Knochenhalle =================
ORTE.knochenhalle = { ebene: 2, halle: true, mass: [13, 15, 7, 8],
  bauen: function (e, r) {
    var ax = [r.x + 3, r.x + r.w - 4], ay = [r.y + 2, r.y + r.h - 3]; ax.forEach(function (x) { ay.forEach(function (y) { if (platzFrei(e, x, y)) moebel(e, "schaedelsaeule", x + 0.5, y + 0.5, 0, true, { nr: x + y }); }); });
    var l = r.luster = moebel(e, "luster", r.cx + 0.5, r.cy + 0.5, 0, false), haken = null, best = 1e9; e.spuren = e.spuren || [];
    for (var i = 0; i < 12; i++) e.spuren.push({ x: r.cx + 0.5 + (Math.random() - 0.5) * 3, y: r.cy + 0.5 + (Math.random() - 0.5) * 2.4, s: 0.4 + Math.random() * 0.6 });
    // der Haken sitzt an der Wand, moeglichst nah an einer Tuer: dort kommt man herein und sieht es
    (r.tuerPlaetze || []).forEach(function (t) { for (var x = r.x + 1; x < r.x + r.w - 1; x++) for (var y = r.y + 1; y < r.y + r.h - 1; y++) { if (x > r.x + 1 && x < r.x + r.w - 2 && y > r.y + 1 && y < r.y + r.h - 2) continue; if (!platzFrei(e, x, y) || y === r.y + r.h - 2) continue; var d = Math.abs(Math.hypot(x - t.x, y - t.y) - 2.4) + Math.random() * 0.4; if (d < best) { best = d; haken = [x, y]; } } });
    if (!haken) haken = [r.x + 1, r.y + 1];
    var h = r.haken = moebel(e, "seilhaken", haken[0] + 0.5, haken[1] + 0.5, haken[1] === r.y + 1 ? 0 : (haken[0] === r.x + 1 ? -Math.PI / 2 : Math.PI / 2), false, { zu: l });
    r.dahinter = function (z) { return z.gegner.some(function (g) { return g.heim === r && !g.tot && g.zustand === "idle"; }) ? { text: "Dahinter schmatzt es. Und oben knarrt ein Seil.", ton: "schmatzen", pause: 2.4 } : undefined; };
    var f = ortFund(e, haken[0], haken[1], "Das Seil vom Leuchter losbinden", function (z) { fundErledigt(z, f); h.los = true; l.faelltT = 0.62; sfxOrt("seil", f.x, f.y); }, { sorte: "unsichtbar" });
    r.schritt = function (z, dt) {
      if (!(l.faelltT > 0)) return; l.faelltT -= dt; if (l.faelltT > 0) return;
      l.unten = true; z.ebene.moebelStand = (z.ebene.moebelStand || 0) + 1; var x = l.x * KACHEL, y = l.y * KACHEL, n = 0, rest = 0; sfxOrt("luster", x, y, 1.2); z.schuettelMs = 520; z.finsterT = 0.9;
      z.gegner.forEach(function (g) { var d = Math.hypot(g.x - x, g.y - y); if (!g.tot && d < LUSTER_WEIT[1]) { schadenGegner(g, LUSTER_SCHADEN[d < LUSTER_WEIT[0] ? 0 : 1], z, { durch: true, bricht: true }); if (g.tot) n++; else { rest++; g.gebRem = Math.max(g.gebRem || 0, 1.8); } } });
      if (Math.hypot(z.spieler.x - x, z.spieler.y - y) < LUSTER_WEIT[1] * 0.8) playerTreffer(z.spieler, 4, z); laerm(z, x, y, 420);
      if (n + rest) erzaehlen(z, rest === 0 ? "Unter den Knochen rührt sich keiner mehr." : (rest === 1 ? "Einer kriecht unter den Knochen hervor." : ["", "", "Zwei", "Drei", "Vier", "Fünf", "Sechs"][Math.min(6, rest)] + " kriechen unter den Knochen hervor."));
    };
  },
  besetzen: function (e, r, nr) {
    var l = [], arten = ["zombie", "zombie", "skelett", "bock", "zombie", "skelett"]; for (var i = 0; i < arten.length; i++) { var w = i / arten.length * 6.283 + 0.3, q = 1.35 + (i % 2) * 0.35, x = r.cx + 0.5 + Math.cos(w) * q, y = r.cy + 0.5 + Math.sin(w) * q * 0.86; if (!begehbar(e, Math.floor(x), Math.floor(y))) continue; var g = gegnerBasis(x * KACHEL, y * KACHEL, arten[i], nr); g.haltung = i % 2 ? "kniet" : "frisst"; g.blick = w + Math.PI; l.push(g); }
    leiche(e, r.cx + 0.5, r.cy + 0.5, "leiche"); if (l.length) l[0].sichererTrank = true; return l;
  } };

// ================= 3. Der Kreuzgang =================
ORTE.kreuzgang = { ebene: 3, halle: true, mass: [12, 13, 9, 9],
  bauen: function (e, r) {
    var x0 = r.x + 4, y0 = r.y + 4, x1 = r.x + r.w - 5, y1 = r.y + r.h - 5, x, y; r.garten = { x0: x0, y0: y0, x1: x1, y1: y1 };
    for (y = y0; y <= y1; y++) for (x = x0; x <= x1; x++) e.feld[y][x] = SPERRE;
    moebel(e, "kreuzgarten", (x0 + x1 + 1) / 2, (y0 + y1 + 1) / 2, 0, false, { b: x1 - x0 + 1, h: y1 - y0 + 1 });
    r.ring = [[r.x + 2.4, r.y + 2.4], [r.x + r.w - 2.4, r.y + 2.4], [r.x + r.w - 2.4, r.y + r.h - 2.4], [r.x + 2.4, r.y + r.h - 2.4]]; r.kreisT = 0;
    r.dahinter = function (z) { return prozession(z, r).length ? { text: "Dahinter gehen welche im Kreis und beten.", ton: "beten", pause: 2.3 } : undefined; };
    r.schritt = function (z, dt, d) {
      var l = prozession(z, r); if (!l.length || d > 460) return; var sp = z.spieler, drin = inRaum(r, sp.x, sp.y);
      r.weg = (r.weg || 0) + PROZ_TEMPO * dt; l.forEach(function (g) { var p = ringPunkt(r, r.weg - g.reihe * PROZ_ABST); g.x = p.x; g.y = p.y; g.blick += Math.max(-3 * dt, Math.min(3 * dt, winkelDiff(p.w, g.blick))); });
      r.betT = (r.betT || 0) - dt; if (r.betT <= 0) { r.betT = 2.3; sfxOrt("beten", l[0].x, l[0].y, 0.9); }
      if (drin) r.kreisT += dt; var letzter = l[l.length - 1];
      if (r.kreisT > PROZ_SECHSTER && !r.sechster && l.length === 5) {                    // einer mehr als vorhin
        var q = ringPunkt(r, r.weg - (letzter.reihe + 1) * PROZ_ABST); if (Math.hypot(q.x - sp.x, q.y - sp.y) > 130) { var g = gegnerBasis(q.x, q.y, "zombie", z.ebenenNr); g.haltung = "prozession"; g.heim = r; g.trupp = letzter.trupp; g.reihe = letzter.reihe + 1; g.blick = q.w; g.lohn = "truhe"; z.gegner.push(g); r.sechster = true; erzaehlen(z, "Es sind sechs. Vorhin waren es fünf."); }
      }
    };
    var bx = x1 + 1, by = Math.floor((y0 + y1) / 2); if (!platzFrei(e, bx, by)) bx = x0 - 1;
    var f = ortFund(e, bx, by, "Über die Mauer in den Garten greifen", function (z) {
      fundErledigt(z, f); var l = prozession(z, r);
      dialogStart([S("", "Mitten unter der Erde liegt hier ein Garten, und es schneit hinein. Im Schnee liegt ein Bündel. Ringsum ist keine einzige Spur.")].concat(l.length ? [S("", "Du ziehst es zu dir her. Als du aufschaust, ist das Beten verstummt. Sie sind alle stehen geblieben.")] : []), null, function () { beuteHin(z, f.x, f.y + 20, "elite"); muenzenFallen(z, f.x, f.y + 6, 24 + zufall(0, 12)); l.forEach(function (g) { g.weckT = 0.7 + Math.random() * 1.6; }); });
    }, { sorte: "unsichtbar" });
  },
  besetzen: function (e, r, nr) { var l = []; r.weg = 200 + Math.random() * 900; for (var i = 0; i < 5; i++) { var p = ringPunkt(r, r.weg - i * PROZ_ABST), g = gegnerBasis(p.x, p.y, i === 0 ? "skelett" : "zombie", nr); g.haltung = "prozession"; g.reihe = i; g.blick = p.w; l.push(g); } return l; } };
function prozession(z, r) { return z.gegner.filter(function (g) { return g.heim === r && g.haltung === "prozession" && !g.tot && g.zustand === "idle"; }); }
function ringPunkt(r, s) {
  var l = r.ring, um = 0, i, a, b, d; for (i = 0; i < 4; i++) { a = l[i]; b = l[(i + 1) % 4]; um += Math.hypot(b[0] - a[0], b[1] - a[1]); } um *= KACHEL; s = ((s % um) + um) % um;
  for (i = 0; i < 4; i++) { a = l[i]; b = l[(i + 1) % 4]; d = Math.hypot(b[0] - a[0], b[1] - a[1]) * KACHEL; if (s <= d) return { x: (a[0] + (b[0] - a[0]) * s / d) * KACHEL, y: (a[1] + (b[1] - a[1]) * s / d) * KACHEL, w: Math.atan2(b[1] - a[1], b[0] - a[0]) }; s -= d; }
  return { x: l[0][0] * KACHEL, y: l[0][1] * KACHEL, w: 0 };
}

// ================= 4. Der Abgrund =================
ORTE.abgrund = { ebene: 4, halle: true, mass: [13, 15, 8, 8],
  bauen: function (e, r) {
    var x0 = r.x + 4, x1 = r.x + r.w - 5, m = r.y + (r.h >> 1), x, y; r.bruecke = [m - 1, m];
    for (x = x0; x <= x1; x++) for (y = r.y + 2; y <= r.y + r.h - 3; y++) if (y < m - 1 || y > m) e.feld[y][x] = ABGRUND;
    [[x0 + 1, r.y + 2.7], [x1, r.y + r.h - 3.2], [(x0 + x1 + 1) / 2, r.y + 2.5], [x0 + 1.4, r.y + r.h - 2.9]].forEach(function (p, i) { moebel(e, "haengekette", p[0], p[1], i, false, { nr: i }); });
    r.dahinter = function () { return { text: "Dahinter zieht es, und von unten klirrt etwas.", ton: "wind", pause: 4.5 }; };
    r.schritt = function (z, dt, d) { if (d > 300) return; r.kT = (r.kT || 2) - dt; if (r.kT <= 0) { r.kT = 6 + Math.random() * 5; sfxOrt("kette", (x0 + 2) * KACHEL, (r.y + 3) * KACHEL, 0.7); }
      if (r.steinT > 0) { r.steinT -= dt; if (r.steinT <= 0) { sfxOrt("steinbruch", r.stein.x, r.stein.y, 0.7); if (d < 220) erzaehlen(z, "Neben der Brücke schlägt etwas auf den Boden."); var s = ortFund(e, Math.floor(r.stein.x / KACHEL), Math.floor(r.stein.y / KACHEL), "Den Stein aufheben", function (z2) { fundErledigt(z2, s); dialogStart([S("", "Es ist derselbe Stein. Jemand hat ihn wieder heraufgeworfen. Er ist noch warm.")], null, function () { beuteHin(z2, s.x + 16, s.y + 10, "elite"); }); }, { sorte: "stein" }); z.funde.push(s); } } };
    var fx = x0 - 1, fy = r.y + 2; if (!platzFrei(e, fx, fy)) fy = r.y + r.h - 3;
    var f = ortFund(e, fx, fy, "In das Loch hinunterschauen", function (z) {
      fundErledigt(z, f); dialogStart([S("", "Man sieht keinen Boden. Du stößt einen Stein über die Kante und zählst. Bei zwanzig hörst du auf.")], null, function () { r.stein = { x: f.x, y: f.y }; r.steinT = 14; });
    }, { sorte: "unsichtbar" });
  },
  besetzen: function (e, r, nr) {
    var m = r.bruecke[0], pl = [[r.x + r.w - 3, m, "buettel"], [r.x + (r.w >> 1), m, "bock"], [r.x + (r.w >> 1) + 2, m + 1, "zombie"], [r.x + r.w - 3, m + 2, "pechbock"], [r.x + 2, m + 1, "zombie"], [r.x + (r.w >> 1) - 2, m, "skelett"]], l = [];
    pl.forEach(function (p) { if (!begehbar(e, p[0], p[1])) return; var g = gegnerBasis((p[0] + 0.5) * KACHEL, (p[1] + 0.5) * KACHEL, p[2], nr); g.haltung = "steht"; g.blick = Math.random() * 6.28; l.push(g); }); if (l.length) l[0].sichererTrank = true; return l;
  } };
// Wird einer gestossen und liegt vor ihm das Loch, faellt er (gegner.js, beim Rueckstoss). true = weg.
function abgrundSturz(z, g) {
  var v = Math.hypot(g.kvx, g.kvy); if (v < STURZ_TEMPO || g.art === "unhold" || g.art === "ambros" || g.boss) return false;
  var x = g.x + g.kvx / v * (g.radius + 7), y = g.y + g.kvy / v * (g.radius + 7); if (kachelAn(z.ebene, Math.floor(x / KACHEL), Math.floor(y / KACHEL)) !== ABGRUND) return false;
  g.x = x + g.kvx / v * 12; g.y = y + g.kvy / v * 12; g.kvx = g.kvy = 0; g.tot = true; g.gefallen = performance.now() / 1000; z.toetungen++; xpFuerKill(g, z);
  sfxOrt("sturz", g.x, g.y, 1.2); popup(z, x, y - 26, "Hinunter!", "#ffd75a"); if (g.art === "beschwoerer") dienerZerfallen(g, z); return true;
}

// ================= Zwei Gaenge, die anders sind =================
// Auf dem Hauptweg ein gerades Stueck: "kerzen" (hinter einem geht eine nach der anderen aus) oder "wasser" (jemand geht mit).
var GANG_SONDER = [null, ["kerzen"], ["wasser"], ["kerzen"], ["wasser"]];
function sondergaenge(e, bau) {
  var weg = {}, wx = e.treppe.x, wy = e.treppe.y, v = 0;                       // der Weg zur Treppe: Ein Stueck davon soll es sein
  while (e.weit[wy][wx] > 0 && v++ < 900) { weg[wy * RASTER + wx] = 1; for (var k = 0; k < 4; k++) { var nx = wx + RICHT[k][0], ny = wy + RICHT[k][1]; if (e.weit[ny] && e.weit[ny][nx] === e.weit[wy][wx] - 1) { wx = nx; wy = ny; break; } } }
  e.gaenge = []; GANG_SONDER[e.ebenenNr].forEach(function (art) {
    var l = [], best = null;
    for (var y = 2; y < RASTER - 2; y++) for (var x = 2; x < RASTER - 2; x++) [[1, 0], [0, 1]].forEach(function (q) {
      var t = [], i = 0; for (; i < 11; i++) { var ax = x + q[0] * i, ay = y + q[1] * i; if (e.feld[ay] === undefined || e.feld[ay][ax] !== 1 || !bau.gang[ay * RASTER + ax] || Math.hypot(ax - e.start.x, ay - e.start.y) < 6) break; t.push([ax, ay]); }
      if (t.length >= 6) l.push({ art: art, teile: t, qx: q[0], qy: q[1], drin: -1, wert: t.length + 2 * t.filter(function (p) { return weg[p[1] * RASTER + p[0]]; }).length });
    });
    l.sort(function (p, q) { return q.wert - p.wert; });
    if (art === "kerzen") { for (var n = 0; n < Math.min(l.length, 40); n++) { l[n].kerzen = gangKerzen(e, l[n]); if (l[n].kerzen.length >= 6) { best = l[n]; break; } if (!best || l[n].kerzen.length > best.kerzen.length) best = l[n]; } }
    else best = l[0];
    if (!best) return;
    if (art === "wasser") { best.nass = {}; best.teile.forEach(function (p) { for (var a = -1; a <= 1; a++) { var wx = p[0] + best.qy * a, wy = p[1] + best.qx * a; if (kachelAn(e, wx, wy) === 1 && bau.gang[wy * RASTER + wx]) best.nass[wy * RASTER + wx] = 1; } }); }
    e.gaenge.push(best);
  });
}
// Kerzen an beiden Waenden, auch wenn der Gang zwei Kacheln breit ist. Laeuft er quer, nur an der hinteren Wand: Die vordere sieht man nicht.
function gangKerzen(e, g) {
  var l = []; g.teile.forEach(function (p, i) { (g.qx ? [-1] : [1, -1]).forEach(function (s) { for (var a = 1; a <= 2; a++) { var k = kachelAn(e, p[0] + g.qy * s * a, p[1] + g.qx * s * a); if (k === 1) continue; if (k === 0) l.push({ x: p[0] + 0.5 + g.qy * s * (a - 0.64), y: p[1] + 0.5 + g.qx * s * (a - 0.64), i: i, an: true }); break; } }); }); return l;
}
function imGang(g, sp) {                                    // Nummer des Teilstuecks oder -1
  var x = sp.x / KACHEL - 0.5, y = sp.y / KACHEL - 0.5, a = g.teile[0], s = (x - a[0]) * g.qx + (y - a[1]) * g.qy, q = Math.abs((x - a[0]) * g.qy + (y - a[1]) * g.qx);
  return q < 1.6 && s > -0.6 && s < g.teile.length - 0.4 ? Math.max(0, Math.min(g.teile.length - 1, Math.round(s))) : -1;
}
function imWasserGang(e, sp) { var i = Math.floor(sp.y / KACHEL) * RASTER + Math.floor(sp.x / KACHEL); return (e.gaenge || []).some(function (g) { return g.nass && g.nass[i]; }); }
function gaengeSchritt(z, dt) {
  var sp = z.spieler; (z.ebene.gaenge || []).forEach(function (g) {
    var i = imGang(g, sp), m = g.teile[g.teile.length >> 1], weit = Math.hypot(sp.x / KACHEL - m[0], sp.y / KACHEL - m[1]);
    if (g.art === "kerzen") {
      if (i >= 0 && g.drin < 0) { g.von = i < g.teile.length / 2 ? 1 : -1; }
      if (i >= 0) g.kerzen.forEach(function (k) { if (k.an && !(k.t > 0) && (i - k.i) * g.von >= 1) k.t = KERZE_AUS; });
      g.kerzen.forEach(function (k) { if (k.t > 0) { k.t -= dt; if (k.t <= 0 && k.an) { k.an = false; k.rauch = 1; sfxOrt("puste", k.x * KACHEL, k.y * KACHEL, 0.9); } } });
      if (weit > 13 && g.kerzen.some(function (k) { return !k.an; })) { g.kerzen.forEach(function (k) { k.an = true; k.t = 0; }); g.wieder = true; }
      if (i >= 0 && g.wieder) { g.wieder = false; if (!g.gesagt) { g.gesagt = true; erzaehlen(z, "Die Kerzen brennen wieder. Jemand hat sie alle angezündet."); } }
    } else {
      var nass = imWasserGang(z.ebene, sp);
      if (nass && sp.geht) { g.platschT = (g.platschT || 0) - dt; g.stehT = 0; if (g.platschT <= 0) { g.platschT = 0.36; sfx("platsch"); (g.ringe = g.ringe || []).push({ x: sp.x, y: sp.y, t: 0 }); g.folgt = (g.folgt || 0) + 1; if (g.folgt > 4) { g.echo = 0.17; g.ex = sp.x - Math.cos(sp.blick) * 74; g.ey = sp.y - Math.sin(sp.blick) * 74; } } }
      else if (nass) { g.stehT = (g.stehT || 0) + dt; if (g.folgt > 7 && g.stehT > 0.42 && !g.zuviel) { g.zuviel = true; g.echo = 0.001; g.ex = sp.x - Math.cos(sp.blick) * 58; g.ey = sp.y - Math.sin(sp.blick) * 58; erzaehlen(z, "Du bleibst stehen. Hinter dir macht noch jemand einen Schritt."); } }
      else if (weit > 12) { g.folgt = 0; }
      if (g.echo > 0) { g.echo -= dt; if (g.echo <= 0) { sfxOrt("platsch", g.ex, g.ey, 0.8); if (kachelAn(z.ebene, Math.floor(g.ex / KACHEL), Math.floor(g.ey / KACHEL)) === 1) (g.ringe = g.ringe || []).push({ x: g.ex, y: g.ey, t: 0 }); } }
      (g.ringe || []).forEach(function (q) { q.t += dt; }); if (g.ringe && g.ringe.length && g.ringe[0].t > 1.4) g.ringe.shift();
    }
    g.drin = i;
  });
}

// ================= Zurueck in eine Ebene, die man verlassen hat (spiel.js weltHolen) =================
// Meistens ist alles, wie es war. Manchmal fast alles. Gibt true zurueck, wenn sich etwas geaendert hat.
function rueckkehrEreignis(z) {
  var e = z.ebene, sp = z.spieler, war = e.rueck = e.rueck || {}, was = ["leiche", "kerze"].filter(function (n) { return !war[n]; }).sort(function () { return Math.random() - 0.5; });
  if (e.kammer || !was.length || Math.random() < 0.25) return false;
  for (var i = 0; i < was.length; i++) if (RUECKKEHR[was[i]](z, e, sp)) { war[was[i]] = true; return true; }
  return false;
}
var RUECKKEHR = {
  leiche: function (z, e, sp) {                                                // einer von denen, die man erschlagen hat, liegt nicht mehr da
    var l = z.gegner.filter(function (g) { return g.tot && !g.gefallen && !g.fort && g.art !== "unhold" && g.art !== "spinne" && Math.hypot(g.x - sp.x, g.y - sp.y) < 420 && !g.gerufen; }); if (!l.length) return false;
    l.sort(function (a, b) { return Math.hypot(a.x - sp.x, a.y - sp.y) - Math.hypot(b.x - sp.x, b.y - sp.y); }); var g = l[0], t = null, bd = 1e9; g.fort = true;
    e.tueren.forEach(function (q) { var d = Math.hypot(tuerX(q) - g.x, tuerY(q) - g.y); if (d > 40 && d < bd && sichtbar(e, g.x, g.y, tuerX(q), tuerY(q))) { bd = d; t = q; } });
    var zx = t ? tuerX(t) : g.x + 40, zy = t ? tuerY(t) : g.y; for (var i = 0; i < 9; i++) e.spuren.push({ x: (g.x + (zx - g.x) * i / 8) / KACHEL + (Math.random() - 0.5) * 0.2, y: (g.y + (zy - g.y) * i / 8) / KACHEL + (Math.random() - 0.5) * 0.2, s: 0.5 - i * 0.03 });
    var f = ortFund(e, Math.floor(g.x / KACHEL), Math.floor(g.y / KACHEL), "Die Blutspur ansehen", function (z2) { fundErledigt(z2, f); dialogStart([S("", "Hier ist vorhin einer gelegen, den du erschlagen hast. Jetzt führt eine Blutspur zur Tür hinaus, mit Abdrücken von nackten Füßen. Er ist selber gegangen.")], null, null); }, { sorte: "unsichtbar" }); z.funde.push(f);
    for (var v = 0; v < 60; v++) { var r = e.raeume[zufall(0, e.raeume.length - 1)]; if (r.typ !== "normal" && r.typ !== "zelle" && r.typ !== "horde" || !begehbar(e, r.cx, r.cy) || Math.hypot((r.cx + 0.5) * KACHEL - sp.x, (r.cy + 0.5) * KACHEL - sp.y) < 330) continue; var n = gegnerBasis((r.cx + 0.5) * KACHEL, (r.cy + 0.5) * KACHEL, g.art, z.ebenenNr); n.heim = r; n.haltung = "steht"; n.blick = -Math.PI / 2; eliteMachen(n); n.lohn = "elite"; z.gegner.push(n); break; }      // er steht jetzt woanders, mit dem Gesicht zur Wand
    return true;
  },
  kerze: function (z, e, sp) {                                                  // genau dort, wo man gestanden ist
    var gx = Math.floor(sp.x / KACHEL), gy = Math.floor(sp.y / KACHEL), p = [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].map(function (q) { return [gx + q[0], gy + q[1]]; }).filter(function (q) { return kachelAn(e, q[0], q[1]) === 1; })[0]; if (!p) return false;
    moebel(e, "kerzen", sp.x / KACHEL + 0.5 > gx + 1 ? sp.x / KACHEL - 0.45 : sp.x / KACHEL + 0.45, sp.y / KACHEL - 0.3, 0, false); e.moebelStand = (e.moebelStand || 0) + 1;
    var f = ortFund(e, p[0], p[1], "Die Kerze ansehen", function (z2) { fundErledigt(z2, f); dialogStart([S("", "Genau dort, wo du gestanden bist, brennt eine Kerze. Im Staub davor sind zwei runde Abdrücke. Da hat jemand gekniet, und zwar lange.")], null, null); }, { sorte: "unsichtbar" }); f.x = sp.x; f.y = sp.y; z.funde.push(f); return true;
  }
};
