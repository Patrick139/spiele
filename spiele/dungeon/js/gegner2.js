// gegner2.js — Gegner mit Aufgaben: Schildtraeger (Schild haelt Treffer von vorn ab), Brecher (Anlauf,
// Telegraph, laeuft in die Wand und ist dann benommen), Beschwoerer (ruft Skelette, bleibt hinten;
// stirbt er, zerfallen die Diener). Dazu die Besatzung der Raeume je Ebene (raumBesatzung).
// Kein Modul; globale Funktionen. Nutzt gegner.js (gegnerBasis, bewegeGegner, schrittZombie, schadenGegner),
// wege.js (gehZu, weicheAus, breitSichtbar), kampf.js (popup, trefferFeedback).

// ---- Konstanten zum Nachjustieren -------------------------------------
var SCHILD_BOGEN = 1.05;       // halber Winkel, in dem das Schild blockt (rad, ca. 60 Grad)
var SCHILD_DREH = 1.5;         // wie schnell das Schild dem Spieler folgt (rad/s) -> Umlaufen lohnt sich
var SCHILD_BRUCH = 2.4;        // s ungeschuetzt nach einem Schildbruch (3. Komboschlag, Wuchtschlag)
var BRECHER_ANK = 1.05;        // s Telegraph vor dem Sturm
var BRECHER_SPRUNG = 360;      // Sturmgeschwindigkeit (px/s)
var BRECHER_STRECKE = 330;     // laengster Sturm (px)
var BRECHER_BENOMMEN = 2.0;    // s benommen nach dem Wandtreffer (doppelter Schaden)
var BRECHER_ABKLING = 2.4;     // s zwischen zwei Stuermen
var BESCHW_RUF_ZEIT = 1.4;     // s Beschwoerung (Kreis am Boden)
var BESCHW_ABKLING = 9;        // s zwischen zwei Rufen
var BESCHW_MAX_DIENER = 3;     // gleichzeitig lebende Diener je Beschwoerer
var NEUE_ARTEN = { schildtraeger: 1, brecher: 1, beschwoerer: 1, bock: 1, pechbock: 1, wicht: 1, buettel: 1, spiegelbild: 1, unhold: 1 };   // bock bis buettel: gegner3.js, spiegelbild: orte.js, unhold: unholde.js
// -----------------------------------------------------------------------

function winkelDiff(a, b) { var w = a - b; while (w > Math.PI) w -= TAU; while (w < -Math.PI) w += TAU; return w; }

// Werte der neuen Arten (gegner.js gegnerBasis ruft; n = Ebene).
function neueArtWerte(g, art, n) {
  if (art === "schildtraeger") { g.radius = 12; g.leben = 4 + 2 * (n - 1); g.schaden = 1 + Math.ceil(n / 2); g.tempo = 43 + 4 * (n - 1); g.reich = 40; g.schildW = 0; g.schildDown = 0; }
  else if (art === "brecher") { g.radius = 14; g.leben = 6 + 3 * (n - 1); g.schaden = 1.4 + n; g.tempo = 37 + 3 * (n - 1); g.reich = 46; g.sturmCd = 1.5; }
  else if (art === "beschwoerer") { g.radius = 10; g.leben = 3 + (n - 1); g.schaden = 1; g.tempo = 48; g.rufT = 2.5 + Math.random() * 2; }
  else if (art === "spiegelbild") { var hs = zustand.spieler; g.radius = 10; g.leben = Math.round(hs.lebenMax * 1.7 + 6); g.schaden = 2 + n * 0.5; g.tempo = hs.tempo * 0.86; }      // orte.js
  else if (art === "unhold") { g.radius = 15; g.leben = 50; g.schaden = 4; g.tempo = 70; }                                                              // Werte: unholde.js
  else art3Werte(g, art, n);
}

// ---- Schildtraeger ------------------------------------------------------------
function schrittSchildtraeger(g, z, ebene, sp, d, dt) {
  var w = Math.atan2(sp.y - g.y, sp.x - g.x);
  if (g.schildW === undefined || g.zustand === "idle") g.schildW = w;
  var df = winkelDiff(w, g.schildW), m = SCHILD_DREH * dt;
  g.schildW += Math.max(-m, Math.min(m, df));                       // dreht nur langsam: von der Seite kommt man hin
  if (g.blockT > 0) g.blockT -= dt;
  if (g.schildDown > 0) { g.schildDown -= dt; return; }              // Schild gebrochen: benommen, kann nichts tun
  schrittZombie(g, z, ebene, sp, d, dt);                             // Schildstoss wie der Hieb eines Zombies
}
// Blockt das Schild einen Treffer des Spielers? (gegner.js schadenGegner ruft; opt: { durch, bricht })
function schildBlockt(g, z, opt) {
  if (g.art !== "schildtraeger" || g.schildDown > 0 || (opt && opt.durch)) return false;
  var sp = z.spieler, w = Math.atan2(sp.y - g.y, sp.x - g.x);
  if (Math.abs(winkelDiff(w, g.schildW || 0)) >= SCHILD_BOGEN) return false;       // Flanke oder Ruecken: trifft
  if (opt && opt.bricht) {
    g.schildDown = SCHILD_BRUCH; g.zustand = "jagd"; g.t = 0;
    g.kvx += Math.cos(w + Math.PI) * 240; g.kvy += Math.sin(w + Math.PI) * 240;
    popup(z, g.x, g.y - 34, "Der Schild ist hin!", "#ffd75a"); sfx("treffer");
    return true;
  }
  g.blockT = 0.18;
  popup(z, g.x, g.y - 30, "Am Schild abgeprallt", "#9aa0b0"); sfx("hurt");
  return true;
}

// ---- Brecher ----------------------------------------------------------------------
function schrittBrecher(g, z, ebene, sp, d, dt) {
  if (g.sturmCd > 0) g.sturmCd -= dt;
  if (g.zustand === "jagd") {
    if (d > 2) gehZu(g, ebene, sp.x, sp.y, dt, g.tempo);
    var sicht = sichtbar(ebene, g.x, g.y, sp.x, sp.y);
    if (g.vorn !== false && d < g.reich + sp.radius && sicht) { g.zustand = "ank"; g.t = 0.6; g.nah = true; }                      // nah: normaler Schlag
    else if (d > 90 && d < 320 && g.sturmCd <= 0 && breitSichtbar(ebene, g.x, g.y, sp.x, sp.y, 8)) {
      g.zustand = "ank"; g.t = BRECHER_ANK; g.nah = false; g.zielW = g.blick;
    }
  } else if (g.zustand === "ank") {
    g.t -= dt;
    if (!g.nah && g.t > 0.35) g.zielW = Math.atan2(sp.y - g.y, sp.x - g.x);   // zielt zuerst mit, dann fest: Ausweichen mit Leertaste/Seitenschritt
    if (g.t <= 0) {
      if (g.nah) {
        if (d < g.reich + sp.radius + 10) playerTreffer(sp, g.schaden, z, g);
        g.zustand = "jagd";
      } else { g.zustand = "sturm"; g.strecke = 0; g.getroffen = false; }
    }
  } else if (g.zustand === "sturm") {
    var s = BRECHER_SPRUNG * dt, x0 = g.x, y0 = g.y;
    bewegeGegner(g, ebene, Math.cos(g.zielW) * s, Math.sin(g.zielW) * s);
    var bewegt = Math.sqrt((g.x - x0) * (g.x - x0) + (g.y - y0) * (g.y - y0));
    g.strecke += bewegt;
    var dx = sp.x - g.x, dy = sp.y - g.y;
    if (!g.getroffen && Math.sqrt(dx * dx + dy * dy) < g.radius + sp.radius + 4) {
      g.getroffen = true;
      if (playerTreffer(sp, g.schaden + 1, z, g)) bewegeSpieler(sp, ebene, Math.cos(g.zielW) * 14, Math.sin(g.zielW) * 14);      // nicht in die Wand hinein
    }
    if (bewegt < s * 0.4) {                                                    // Wand: benommen
      g.zustand = "benommen"; g.t = BRECHER_BENOMMEN; g.benommen = true; z.schuettelMs = 220;
      popup(z, g.x, g.y - 40, "Benommen!", "#ffd75a"); sfx("wandlung");
    } else if (g.strecke >= BRECHER_STRECKE) { g.zustand = "erholung"; g.t = 0.8; }
  } else if (g.zustand === "benommen") {
    g.t -= dt;
    if (g.t <= 0) { g.benommen = false; g.zustand = "jagd"; g.sturmCd = BRECHER_ABKLING; }
  } else if (g.zustand === "erholung") {
    g.t -= dt;
    if (g.t <= 0) { g.zustand = "jagd"; g.sturmCd = BRECHER_ABKLING; }
  }
}

// ---- Beschwoerer ---------------------------------------------------------------------
function dienerAnzahl(z, g) { var n = 0; for (var i = 0; i < z.gegner.length; i++) if (z.gegner[i].herr === g.id && !z.gegner[i].tot) n++; return n; }
function schrittBeschwoerer(g, z, ebene, sp, d, dt) {
  if (g.zustand === "jagd") {
    var sicht = sichtbar(ebene, g.x, g.y, sp.x, sp.y);
    if (d < 150) weicheAus(g, ebene, sp, dt, g.tempo * 1.15);
    else if (d > 250 || !sicht) gehZu(g, ebene, sp.x, sp.y, dt, g.tempo);
    g.rufT -= dt;
    if (g.rufT <= 0 && sicht && d < SICHT + 60 && dienerAnzahl(z, g) < BESCHW_MAX_DIENER) { g.zustand = "ank"; g.t = BESCHW_RUF_ZEIT; }
  } else if (g.zustand === "ank") {
    g.t -= dt;
    if (g.t <= 0) {
      var gerufen = 0;
      for (var v = 0; v < 30 && gerufen < 2 && dienerAnzahl(z, g) < BESCHW_MAX_DIENER; v++) {
        var a = Math.random() * TAU, r = 26 + Math.random() * 16, x = g.x + Math.cos(a) * r, y = g.y + Math.sin(a) * r;
        if (stoesstAn(ebene, x, y, 11) || !sichtbar(ebene, g.x, g.y, x, y)) continue;
        var m = gegnerBasis(x, y, "skelett", g.ebene); m.zustand = "jagd"; m.keinXp = true; m.herr = g.id; z.gegner.push(m); gerufen++;
      }
      if (gerufen) popup(z, g.x, g.y - 40, "Er ruft die Toten", "#c09aff");
      g.zustand = "jagd"; g.rufT = BESCHW_ABKLING;
    }
  }
}
// Stirbt der Beschwoerer, zerfallen seine Diener (gegner.js schadenGegner ruft).
function dienerZerfallen(g, z) {
  var n = 0;
  for (var i = 0; i < z.gegner.length; i++) if (z.gegner[i].herr === g.id && !z.gegner[i].tot) { z.gegner[i].tot = true; n++; }
  if (n) popup(z, g.x, g.y - 44, "Die Diener zerfallen", "#c09aff");
}

// ---- Besatzung der Raeume je Ebene ---------------------------------------------------------
// Ebene 1: Tote, Gerippe, Spinnen, Schildtraeger. 2: dazu Brecher und die Bocksknechte mit ihrem Pechwerfer.
// 3: dazu Beschwoerer und Rudel von Zinswichten. 4: dazu der Buettel; die gewoehnlichen Toten werden selten.
// Rueckgabe: Liste von Arten fuer den Raum (raum.typ siehe raeume.js). TRUPPS = [Gewicht, Funktion -> Liste].
function grundArt(nr) { return Math.random() < 0.35 + 0.1 * Math.min(2, nr - 1) ? "skelett" : (Math.random() < 0.15 + 0.1 * Math.min(2, nr - 1) ? "spinne" : "zombie"); }
function mehrere(art, a, b) { var l = []; for (var n = zufall(a, b); n > 0; n--) l.push(art); return l; }
function grundTrupp(nr, a, b) { var l = []; for (var n = zufall(a, b); n > 0; n--) l.push(grundArt(nr)); return l; }
var TRUPPS = [
  [[46, function (n) { return grundTrupp(n, 1, 2); }], [24, function (n) { return ["schildtraeger"].concat(grundTrupp(n, 0, 1)); }], [14, function () { return mehrere("spinne", 2, 3); }], [16, function () { return []; }]],
  [[24, function (n) { return grundTrupp(n, 2, 3); }], [20, function () { return mehrere("bock", 1, 2); }], [16, function () { return ["brecher"]; }], [14, function () { return ["schildtraeger", "skelett"]; }], [10, function () { return mehrere("spinne", 3, 3); }],
   [8, function (n) { return ["pechbock"].concat(grundTrupp(n, 1, 1)); }], [8, function () { return []; }]],
  [[14, function (n) { return grundTrupp(n, 3, 3); }], [20, function () { return mehrere("wicht", 4, 5); }], [16, function () { return ["bock", "pechbock"]; }], [15, function () { return ["beschwoerer", "schildtraeger"]; }], [15, function () { return ["brecher", "bock"]; }],
   [12, function () { return ["pechbock", "zombie", "skelett"]; }], [8, function () { return []; }]],
  [[8, function (n) { return grundTrupp(n, 3, 4); }], [18, function () { return mehrere("wicht", 5, 6); }], [18, function () { return ["bock", "bock", "pechbock"]; }], [18, function () { return ["buettel", "wicht", "wicht"]; }], [16, function () { return ["beschwoerer", "schildtraeger", "bock"]; }],
   [14, function () { return ["brecher", "pechbock", "bock"]; }], [8, function () { return []; }]]
];
function trupp(nr) {
  var l = TRUPPS[nr - 1], sum = 0, i; for (i = 0; i < l.length; i++) sum += l[i][0];
  var r = Math.random() * sum; for (i = 0; i < l.length; i++) { r -= l[i][0]; if (r <= 0) return l[i][1](nr); }
  return l[0][1](nr);
}
function raumBesatzung(raum, nr) {
  nr = Math.max(1, Math.min(4, nr));
  if (raum.typ === "horde") {                                      // der grosse Saal: viele, aber sie liegen, stehen und fressen, und nicht alle merken einen zugleich
    if (nr === 1) return grundTrupp(1, HORDE_MIN - 1, HORDE_MAX - 1).concat(["schildtraeger"]);
    if (nr === 2) return Math.random() < 0.5 ? mehrere("bock", 2, 2).concat(["pechbock"], grundTrupp(2, 1, 2)) : grundTrupp(2, HORDE_MIN - 1, HORDE_MAX - 1).concat(["brecher"]);
    if (nr === 3) return Math.random() < 0.5 ? mehrere("wicht", 6, 7).concat(["pechbock"]) : grundTrupp(3, 4, 4).concat(["beschwoerer", "bock"]);
    return Math.random() < 0.5 ? mehrere("bock", 3, 4).concat(["pechbock"]) : mehrere("wicht", 5, 6).concat(["buettel"]);
  }
  if (raum.typ === "zelle") return Math.random() < 0.5 ? [grundArt(nr)] : [];
  if (raum.typ === "treppe") return [["zombie"], ["skelett", "zombie"], ["schildtraeger", "skelett"], ["buettel"]][nr - 1];
  if (raum.typ === "schatz") return [["schildtraeger", "skelett"], ["brecher", "schildtraeger"], ["beschwoerer", "bock", "brecher"], ["buettel", "pechbock", "bock"]][nr - 1];
  if (raum.typ === "schluessel") return [["schildtraeger", grundArt(1)], [Math.random() < 0.5 ? "brecher" : "bock", "bock"], ["beschwoerer", "schildtraeger", "bock"], ["buettel", "wicht", "wicht", "wicht"]][nr - 1];     // das Erste wird Elite (gegner.js)
  return trupp(nr);
}
