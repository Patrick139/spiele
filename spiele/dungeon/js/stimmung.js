// stimmung.js — was die Ebenen unheimlich macht, ohne dass etwas angreift: Einrichtung, Tote am Boden, Kerzen, ferne Geraeusche,
// Schritte hinter einem, Fluestern, das eigene Herz. Alles hier ist selten; wer es dauernd hoert, hoert es nicht mehr.
// Kein Modul; globale Funktionen. Nutzt karte.js, orte.js (moebel, leiche, ortFund), klang.js, stimmen.js.

// ---- Konstanten zum Nachjustieren -------------------------------------
var FERN_PAUSE = [9, 22];         // s zwischen zwei fernen Geraeuschen
var SCHRITTE_PAUSE = [45, 95];    // s, bis wieder jemand hinter einem hergeht
var FLUESTER_PAUSE = [75, 160];
var DUNKEL_PAUSE = [70, 130];     // s, bis sich einmal alle Lichter ducken
var SCHRITT_WEIT = 36;            // px je Schritt des Helden
var FERN = [null, ["fernschlag", "tropfen", "schritte", "wind", "tuerzu", "klopfen", "blaettern", "fern_stoehnen", "fern_stoehnen", "fern_saite"],
  ["tropfen", "knochen", "wind", "fernschlag", "kratzen", "schaufel", "fern_stoehnen", "fern_tier", "fern_tier", "fern_haende"], ["wind", "beten", "tuerzu", "fernschlag", "schritte", "orgel", "fern_chor", "fern_chor", "fern_glocke", "fern_stoehnen"],
  ["kette", "fernschlag", "wind", "schnaufen", "tuereisen", "kette", "fern_eisen", "fern_eisen", "fern_gong", "fern_zug", "fern_stoehnen"]];      // fern_*: umgebung.js
var RITZ = [null,
  ["„Bis hierher bin ich gekommen. Dann ist die Kerze ausgegangen.“", "„Wer hier liest, soll die Tür hinter sich zumachen.“", "„Ich hab die Schritte gezählt. Es sind mehr, als ich mache.“"],
  ["„Manche hier sind nicht tot. Stich zuerst hinein.“", "„Er hat mein Grab schon ausgemessen. Es passt.“", "„Mutter, ich hab mich verlaufen.“"],
  ["„Die Glocke hilft. Lauf, wenn sie schlägt.“", "„Schau nicht in den großen Spiegel.“", "„Der Abt weiß es. Der Abt weiß es. Der Abt weiß es.“"],
  ["„Nichts unterschreiben.“", "„Wenn du die Kette hörst, ist er schon da.“", "„Wenn du das liest, bin ich schon verpfändet.“"]];
// -----------------------------------------------------------------------

// ---- Einrichtung (karte.js, am Ende des Bauens) ---------------------------------------------------------------------
function ebeneSchmuecken(e) {
  var nr = e.ebenenNr; e.leichen = e.leichen || []; e.spuren = e.spuren || []; e.regalFeld = e.regalFeld || {};
  e.raeume.forEach(function (r) { if (r.typ === "zelle") zelleEinrichten(e, r); else if ((r.typ === "normal" || r.typ === "schatz" || r.typ === "schluessel") && Math.random() < 0.85) raumEinrichten(e, r, nr); });
  // am Ende der Sackgassen: ein Toter mit einem Beutel oder etwas in der Wand
  var texte = RITZ[nr].slice().sort(function () { return Math.random() - 0.5; });
  e.enden.forEach(function (q, i) {
    if (i % 2 === 0) { leiche(e, q.x + 0.5, q.y + 0.5, "leiche", "sitzt"); var f = ortFund(e, q.x, q.y, "Den Toten durchsuchen", function (z) { fundErledigt(z, f); muenzenFallen(z, f.x, f.y, 9 * nr + zufall(3, 14)); if (Math.random() < 0.55) z.traenke.push({ x: f.x + 16, y: f.y + 8 }); if (Math.random() < 0.3) beuteHin(z, f.x - 14, f.y + 8, "truhe"); popup(z, f.x, f.y - 30, "Er braucht es nicht mehr", "#d8cfa8"); }, { sorte: "unsichtbar" }); }
    else { var g = ortFund(e, q.x, q.y, "Lesen, was in der Wand steht", function () { g.gelesen = true; dialogStart([S("", "In die Wand geritzt steht: " + (texte[i % texte.length]))], null, null); }, { sorte: "ritzung" }); }
  });
  // Tote, die wirklich tot sind (meistens)
  for (var v = 0, n = 0; v < 400 && n < 6 + nr * 2; v++) {
    var x = zufall(2, RASTER - 3), y = zufall(2, RASTER - 3), t = raumTypVon(e, x, y); if (kachelAn(e, x, y) !== 1 || t === "start" || t === "kapelle" || t === "gemach" || t === "ort" || t === "halle" || t === "unhold" || t === "geheim" || t === "keller" || vorTuer(e, x, y)) continue;
    if (Math.abs(x - e.start.x) + Math.abs(y - e.start.y) < 6 || e.leichen.some(function (l) { return Math.hypot(l.x - x, l.y - y) < 4; })) continue;
    leiche(e, x + 0.3 + Math.random() * 0.4, y + 0.3 + Math.random() * 0.4, ["zombie", "skelett", "leiche"][zufall(0, 2)]); e.spuren.push({ x: x + 0.5, y: y + 0.5, s: 0.5 + Math.random() * 0.5 }); n++;
  }
  // der sterbende Knecht gleich am Anfang: Er weiss, was im Keller ist
  if (nr === 1 && !unholdTot(1)) {
    var s = e.raeume.filter(function (r) { return r.typ === "start"; })[0], px = s.x + 1, py = s.y + 1; if (!platzFrei(e, px, py)) px = s.x + s.w - 2;
    if (platzFrei(e, px, py)) {
      leiche(e, px + 0.5, py + 0.4, "knecht", "sitzt", Math.PI / 2); e.spuren.push({ x: px + 0.5, y: py + 0.8, s: 0.9 }); var k = null;
      if (!kennt("knecht")) k = ortFund(e, px, py, "Dich zu dem Verletzten bücken", function (z) {
        fundErledigt(z, k); merken("knecht"); sprechen("sterbend_1", { x: k.x, y: k.y, still: true });
        dialogStart([S("Ein sterbender Knecht", "Geh nicht zum Kellermeister. Die schwere Tür, mit dem Eisen dran. Lass sie zu."),
                     mitTun(S("Ein sterbender Knecht", "Ich hab ihm den Wein geführt, elf Jahre lang. In den Fässern ist kein Wein."), function () { sprechen("sterbend_2", { x: k.x, y: k.y, still: true }); }),
                     S("", "Er will noch etwas sagen. Dann schaut er an dir vorbei, zur Tür, und hört auf zu atmen.")], null, null);
      }, { sorte: "unsichtbar" });
    }
  }
}
function raumTypVon(e, x, y) { var l = e.raeume.concat(e.verborgen); for (var i = 0; i < l.length; i++) { var r = l[i]; if (x > r.x && x < r.x + r.w - 1 && y > r.y && y < r.y + r.h - 1) return r.typ; } return ""; }
function zelleEinrichten(e, r) {
  var x = r.x + 1, y = r.y + 1, l = [[x, y], [x + 2, y], [x, y + 2], [x + 2, y + 2]].filter(function (p) { return platzFrei(e, p[0], p[1]); }); if (!l.length) return;
  var p = l[zufall(0, l.length - 1)]; moebel(e, "bett", p[0] + 0.5, p[1] + 0.5, p[1] === y ? 0 : Math.PI, true, { nr: x });
  if (Math.random() < 0.4) e.spuren.push({ x: x + 1.5, y: y + 1.5, s: 0.7 });
  if (Math.random() < 0.3) leiche(e, p[0] + 0.5, p[1] + 0.5, "leiche", "bett", Math.PI / 2);
}
function raumEinrichten(e, r, nr) {
  var iw = r.w - 2, ih = r.h - 2, x, y, mitte = function (x, y) { return Math.abs(x - r.cx) + Math.abs(y - r.cy) < (r.typ === "normal" ? 1 : 2); };
  function geht(x, y) { return platzFrei(e, x, y) && !mitte(x, y); }
  if (nr === 1 && iw >= 5 && ih >= 4) {                                        // Archiv: Regale quer im Raum, dazwischen schmale Gassen
    for (x = r.x + 2; x < r.x + r.w - 2; x += 2) for (y = r.y + 1 + (Math.random() < 0.5 ? 1 : 0); y < r.y + r.h - 2; y++) if (geht(x, y) && Math.random() < 0.86) { e.feld[y][x] = 0; e.regalFeld[y * RASTER + x] = 1; }
  } else if (nr === 2) { for (var n = zufall(1, 3); n > 0; n--) { x = zufall(r.x + 1, r.x + r.w - 2); y = zufall(r.y + 1, r.y + r.h - 2); if (geht(x, y)) moebel(e, Math.random() < 0.5 ? "sarg" : "knochenberg", x + 0.5, y + 0.5, 0, true, { nr: x }); } }
  else if (nr === 3 && iw >= 5) { for (y = r.y + 2; y < r.y + r.h - 2; y += 2) for (x = r.x + 2; x < r.x + r.w - 2; x++) if (geht(x, y) && x !== r.cx) moebel(e, "kirchenbank", x + 0.5, y + 0.5, 0, true, { nr: x }); }
  else if (nr === 4) { for (var k = zufall(2, 4); k > 0; k--) { x = zufall(r.x + 1, r.x + r.w - 2); y = zufall(r.y + 1, r.y + r.h - 2); if (geht(x, y)) moebel(e, Math.random() < 0.6 ? "pfandhaufen" : "kaefig", x + 0.5, y + 0.5, 0, true, { nr: x + k }); } }
}

// ---- Je Schritt: was man hoert -----------------------------------------------------------------------------------------
function stimmungNeu(z) { z.stimmung = { fern: 6 + Math.random() * 6, schritte: zufall(SCHRITTE_PAUSE[0], SCHRITTE_PAUSE[1]), fluester: zufall(FLUESTER_PAUSE[0], FLUESTER_PAUSE[1]), dunkel: zufall(DUNKEL_PAUSE[0], DUNKEL_PAUSE[1]), gruss: 5.4, weg: 0, herz: 0, x: 0, y: 0 }; }
function stimmungSchritt(z, dt) {
  var s = z.stimmung, sp = z.spieler, nr = z.ebenenNr; if (!s) return; if (z.ebene.kammer) { heldGeraeusche(z, s, sp, dt); return; }
  if (s.gruss > 0) { s.gruss -= dt; if (s.gruss <= 0) { if (!kennt("stimme" + nr)) { merken("stimme" + nr); sprechen("ambros_e" + nr, { laut: 0.55 }); } else if (Math.random() < 0.4) sprechen("ambros_n" + HELD, { laut: 0.7 }); } }
  var ruhig = !gejagt(z) && !imGemachOderGeheim(z);
  if (ruhig) {
    s.fern -= dt; s.schritte -= dt; s.fluester -= dt; s.dunkel -= dt;
    if (s.fern <= 0) { s.fern = FERN_PAUSE[0] + Math.random() * (FERN_PAUSE[1] - FERN_PAUSE[0]); var w = Math.random() * 6.28, d = 260 + Math.random() * 170; sfxOrt(FERN[nr][zufall(0, FERN[nr].length - 1)], sp.x + Math.cos(w) * d, sp.y + Math.sin(w) * d, 1.3); }
    if (s.schritte <= 0 && sp.geht && !raumTypAn(z.ebene, Math.floor(sp.x / KACHEL), Math.floor(sp.y / KACHEL))) { s.schritte = zufall(SCHRITTE_PAUSE[0], SCHRITTE_PAUSE[1]); sfxOrt("schritte", sp.x - Math.cos(sp.blick) * 120, sp.y - Math.sin(sp.blick) * 120, 1.2); }
    if (s.fluester <= 0) { s.fluester = zufall(FLUESTER_PAUSE[0], FLUESTER_PAUSE[1]); sprechen("fluester_" + zufall(1, 4), { x: sp.x - Math.cos(sp.blick) * 70, y: sp.y - Math.sin(sp.blick) * 70, laut: 1 }); }
    if (s.dunkel <= 0) { s.dunkel = zufall(DUNKEL_PAUSE[0], DUNKEL_PAUSE[1]); z.finsterT = 1.6; sfx("wind"); }
  }
  heldGeraeusche(z, s, sp, dt);
}
function heldGeraeusche(z, s, sp, dt) {
  var g = Math.hypot(sp.x - s.x, sp.y - s.y); if (g < 40) s.weg += g; s.x = sp.x; s.y = sp.y; if (s.weg > SCHRITT_WEIT && !(sp.dodgeT > 0) && !sp.sprung) { s.weg = 0; sfx(imWasserGang(z.ebene, sp) ? "platsch" : "schritt"); }
  s.herz -= dt; if (s.herz <= 0 && !z.tot && (sp.leben <= sp.lebenMax * 0.25 || unholdNah(z, 260))) { s.herz = sp.leben <= sp.lebenMax * 0.25 ? 0.85 : 1.15; sfx("herz"); }
  if (sp.blindT > 0) sp.blindT -= dt;
}
function unholdNah(z, r) { var u = unholdVon(z); return !!u && unholdWach(u) && Math.hypot(u.x - z.spieler.x, u.y - z.spieler.y) < r; }
function imGemachOderGeheim(z) { return !!(z.imGemach || (z.ebene.geheim && z.ebene.geheim.innen)); }
