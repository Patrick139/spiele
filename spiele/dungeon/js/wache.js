// wache.js — was die Gegner tun, solange sie einen noch nicht bemerkt haben, und wie sie einen bemerken.
// Haltung: steht | wandert | liegt (sieht aus wie tot) | frisst | kniet | schlaeft | statue | lauert | sitzt (orte.js weckt sie).
// Zustaende davor: idle (ahnungslos) -> steigt (steht auf) / horcht (dreht sich um) -> jagd; verliert er einen: sucht -> idle.
// Dazu der Laerm (Tueren, Faesser, Kampf, Nova) und die Regel, dass immer nur wenige zugleich zuschlagen: Die anderen lauern ringsum.
// Kein Modul; globale Funktionen. Nutzt karte.js, wege.js (gehZu), gegner.js, klang.js (sfxOrt).

// ---- Konstanten zum Nachjustieren -------------------------------------
var SICHT_WACH = 185;             // px: so weit bemerkt einen von vorn, wer steht oder geht
var SICHT_RUECKEN = 78;           // px: so weit von hinten und von der Seite
var SICHT_LIEGT = 66;             // px: so nah muss man einem kommen, der liegt
var LIEGT_LISTIG = 0.6;           // Anteil derer, die einen vorbeigehen lassen und erst aufstehen, wenn man ihnen den Ruecken zeigt
var STEIGT_ZEIT = 1.15;           // s zum Aufstehen
var GEDULD = 7;                   // s ohne Sicht, dann sucht er nur noch, wo er einen zuletzt gesehen hat
var SUCHT_ZEIT = 7;
var ANGREIFER = [0, 2, 2, 3, 3];  // so viele schlagen je Ebene gleichzeitig zu
var GEREIZT = 5, GEREIZT_MEHR = 2; // s: Wer beim Lauern getroffen wird, greift so lange an, auch wenn er nicht dran waere; so viele kommen dadurch hoechstens dazu
var LAUER_ABST = 108;             // px: Abstand der anderen
var SCHLAF_FAKTOR = 2;            // Schaden an einem, der einen nicht kommen sieht
var LAUTLOS = ["liegt", "statue", "lauert", "sitzt"];
var NAHKAMPF = { zombie: 1, schildtraeger: 1, brecher: 1, bock: 1, wicht: 1, spinne: 1, buettel: 1, spiegelbild: 1 };
// -----------------------------------------------------------------------

function ahnungslos(g) { return g.zustand === "idle" || g.zustand === "steigt" || g.zustand === "horcht" || g.zustand === "sucht"; }
// Ist gerade jemand hinter dem Helden her?
function gejagt(z) { var sp = z.spieler; return z.gegner.some(function (g) { return !g.tot && !ahnungslos(g) && Math.hypot(g.x - sp.x, g.y - sp.y) < 430; }); }

// Ein Geraeusch bei (x, y): Wer in Reichweite schlaeft, steht oder wandert, wird aufmerksam. Durch Fels und Tueren kommt nur gut die Haelfte.
function laerm(z, x, y, r) {
  for (var i = 0; i < z.gegner.length; i++) {
    var g = z.gegner[i]; if (g.tot || g.zustand !== "idle" || g.haltung === "sitzt" || g.haltung === "statue") continue;
    var d = Math.hypot(g.x - x, g.y - y), w = g.haltung === "liegt" || g.haltung === "schlaeft" ? 0.6 : 1;
    if (d < r * w && (d < r * w * 0.55 || sichtbar(z.ebene, x, y, g.x, g.y))) bemerken(g, z, 0.4 + Math.random() * 1.1, x, y);
  }
}
// Er hat etwas gemerkt: aufstehen oder umdrehen, dann los. Die aus demselben Trupp folgen nach und nach.
function bemerken(g, z, verzug, x, y) {
  if (g.zustand !== "idle") return;
  g.zuletztX = x === undefined ? z.spieler.x : x; g.zuletztY = y === undefined ? z.spieler.y : y;
  var liegt = g.haltung === "liegt" || g.haltung === "schlaeft" || g.haltung === "kniet" || g.haltung === "frisst" || g.haltung === "sitzt";
  g.zustand = liegt ? "steigt" : "horcht"; g.t = (liegt ? STEIGT_ZEIT : 0.35) + (verzug || 0); g.steigtVon = g.haltung; g.traege = 1.1;
  if (g.haltung === "statue") { sfxOrt("steinbruch", g.x, g.y); g.war = "statue"; }
  if (g.trupp !== undefined && g.haltung !== "statue") for (var i = 0; i < z.gegner.length; i++) { var q = z.gegner[i]; if (q !== g && !q.tot && q.trupp === g.trupp && q.zustand === "idle" && Math.hypot(q.x - g.x, q.y - g.y) < 230 && q.haltung !== "liegt") { q.weckT = 0.6 + Math.random() * 1.8; } }
}
function wecken(g, z, verzug) { if (!g.tot) bemerken(g, z, verzug || 0); }

function siehtHelden(g, ebene, sp, d) {
  if (g.haltung === "sitzt" && g.merktNah) return d < g.merktNah && sichtbar(ebene, g.x, g.y, sp.x, sp.y);        // orte.js
  if (g.haltung === "statue" || g.haltung === "sitzt") return false;
  if (g.haltung === "prozession") {                                 // nur wer ihm genau in den Weg tritt; wer sich an die Wand drueckt, an dem geht er vorbei (hallen.js)
    var c = Math.cos(g.blick), s = Math.sin(g.blick), vor = (sp.x - g.x) * c + (sp.y - g.y) * s, seit = Math.abs((sp.y - g.y) * c - (sp.x - g.x) * s);
    return vor > -8 && vor < 58 && seit < 21 && sichtbar(ebene, g.x, g.y, sp.x, sp.y);
  }
  var weit = g.haltung === "liegt" || g.haltung === "lauert" ? SICHT_LIEGT : (g.haltung === "schlaeft" ? 0 : (g.haltung === "kniet" ? 92 : (g.haltung === "frisst" ? 120 : SICHT_WACH)));
  if (d > weit) return false;
  if (weit > 80 && d > SICHT_RUECKEN && Math.abs(winkelDiff(Math.atan2(sp.y - g.y, sp.x - g.x), g.blick)) > 1.35) return false;
  return sichtbar(ebene, g.x, g.y, sp.x, sp.y);
}
// Kehrt der Held ihm gerade den Ruecken zu?
function rueckenZu(g, sp) { return Math.abs(winkelDiff(Math.atan2(g.y - sp.y, g.x - sp.x), sp.blick)) > 1.75; }

// Schritt fuer alle, die (noch) nicht jagen. true = behandelt.
function wacheSchritt(g, z, ebene, sp, d, dt) {
  if (g.weckT > 0) { g.weckT -= dt; if (g.weckT <= 0 && g.zustand === "idle") bemerken(g, z, 0); }
  if (g.zustand === "idle") {
    var heimlich = g.haltung === "liegt" || g.haltung === "statue" || g.haltung === "lauert";
    if (heimlich && g.listig) {                                     // laesst einen vorbei und kommt dann von hinten
      if (d < 74) g.warNah = true;
      if (g.warNah && d > 46 && d < 190 && rueckenZu(g, sp) && sichtbar(ebene, g.x, g.y, sp.x, sp.y)) { bemerken(g, z, 0.15); return true; }
    } else if (siehtHelden(g, ebene, sp, d)) { bemerken(g, z, Math.random() * 0.5); return true; }
    if (g.haltung === "wandert") wandern(g, z, ebene, dt);
    else if (g.haltung === "steht" || g.haltung === "lauert") g.blick = (g.blick0 === undefined ? (g.blick0 = g.blick) : g.blick0) + Math.sin(ANIM * 0.35 + g.id * 2.1) * 0.4;
    if (!heimlich && g.haltung !== "sitzt" && g.haltung !== "prozession") { g.lautT = (g.lautT === undefined ? Math.random() * 7 : g.lautT) - dt; if (g.lautT <= 0) { g.lautT = 5 + Math.random() * 9; if (d < 330) sfxOrt((g.haltung === "frisst" ? "schmatzen" : (g.haltung === "schlaeft" ? "schnarchen" : (DAHINTER[g.art] || DAHINTER.zombie)[1])), g.x, g.y, 0.5); } }
    return true;
  }
  if (g.zustand === "steigt" || g.zustand === "horcht") {
    g.t -= dt;
    if (g.zustand === "horcht" || g.t < 0.4) { var w = Math.atan2(g.zuletztY - g.y, g.zuletztX - g.x); g.blick += Math.max(-4 * dt, Math.min(4 * dt, winkelDiff(w, g.blick))); }
    if (g.t > 0) return true;
    g.haltung = "steht"; g.blick0 = undefined; g.ohneSicht = 0;
    if (d < 340 && sichtbar(ebene, g.x, g.y, sp.x, sp.y)) { g.zustand = "jagd"; rufLaut(g); }
    else { g.zustand = "sucht"; g.t = SUCHT_ZEIT; }
    return true;
  }
  if (g.zustand === "sucht") {                                      // geht dorthin, wo er einen zuletzt gehoert oder gesehen hat
    g.t -= dt;
    if (d < SICHT_WACH * 1.15 && sichtbar(ebene, g.x, g.y, sp.x, sp.y)) { g.zustand = "jagd"; g.ohneSicht = 0; rufLaut(g); return true; }
    var zx = g.zuletztX - g.x, zy = g.zuletztY - g.y; if (Math.hypot(zx, zy) > 26 && g.t > 0) { g.blick = Math.atan2(zy, zx); gehZu(g, ebene, g.zuletztX, g.zuletztY, dt, g.tempo * 0.62); return true; }
    if (g.t > 0) { g.blick += dt * 1.1 * (g.id % 2 ? 1 : -1); if (g.t > 2.4) g.t = 2.4; return true; }
    g.zustand = "idle"; g.haltung = g.art === "spinne" ? "steht" : "wandert"; g.zielZ = null; g.blick0 = undefined; return true;
  }
  return false;
}
function rufLaut(g) { sfxOrt("ruf_" + g.art, g.x, g.y); }

// Wandern: in seinem Raum hin und her; wer keinen hat, geht die Gaenge ab und macht dabei auch Tueren auf.
function wandern(g, z, ebene, dt) {
  if (g.ruhT > 0) { g.ruhT -= dt; return; }
  if (!g.zielZ) {
    for (var v = 0; v < 12 && !g.zielZ; v++) {
      var x, y; if (g.heim) { x = zufall(g.heim.x + 1, g.heim.x + g.heim.w - 2); y = zufall(g.heim.y + 1, g.heim.y + g.heim.h - 2); }
      else { x = Math.floor(g.x / KACHEL) + zufall(-13, 13); y = Math.floor(g.y / KACHEL) + zufall(-13, 13); if (kachelAn(ebene, x, y) !== 1 || raumTypAn(ebene, x, y)) continue; }
      if (begehbar(ebene, x, y)) g.zielZ = { x: (x + 0.5) * KACHEL, y: (y + 0.5) * KACHEL };
    }
    g.wegZeit = 0; if (!g.zielZ) { g.ruhT = 2; return; }
  }
  var zx = g.zielZ.x - g.x, zy = g.zielZ.y - g.y; g.wegZeit += dt;
  if (Math.hypot(zx, zy) < 14 || g.wegZeit > 22) { g.zielZ = null; g.ruhT = 1.2 + Math.random() * 3.5; return; }
  var ax = g.x, ay = g.y; gehZu(g, ebene, g.zielZ.x, g.zielZ.y, dt, g.tempo * 0.42); if (Math.hypot(g.x - ax, g.y - ay) > 0.05) { var w = Math.atan2(g.y - ay, g.x - ax); g.blick += Math.max(-3 * dt, Math.min(3 * dt, winkelDiff(w, g.blick))); }
}

// Der Held ist hinauf ins Dorf: Wer hinter ihm her war, gibt auf, geht heim und wandert dort weiter. Der Unhold holt sich etwas Leben zurueck.
function alleBeruhigen(z) {
  z.gegner.forEach(function (g) {
    if (g.tot || ahnungslos(g) && g.zustand === "idle") return;
    var u = g.art === "unhold"; g.zustand = "idle"; g.weckT = 0; g.warNah = g.vorn = g.benommen = g.unten = g.rollt = false; g.zielZ = null; g.blick0 = undefined; g.ohneSicht = 0;
    if (u) { g.haltung = "arbeitet"; g.x = g.heimX; g.y = g.heimY; g.hiebe = 0; g.leben = Math.min(g.lebenMax, g.leben + g.lebenMax * UNHOLD_HEILT); return; }
    g.haltung = g.art === "spinne" || g.art === "pechbock" ? "steht" : "wandert"; if (!g.heim) return;
    for (var v = 0; v < 20; v++) { var x = zufall(g.heim.x + 1, g.heim.x + g.heim.w - 2), y = zufall(g.heim.y + 1, g.heim.y + g.heim.h - 2); if (begehbar(z.ebene, x, y) && Math.hypot((x + 0.5) * KACHEL - z.spieler.x, (y + 0.5) * KACHEL - z.spieler.y) > 150) { g.x = (x + 0.5) * KACHEL; g.y = (y + 0.5) * KACHEL; break; } }
  });
}

// ---- Wer ist dran? ------------------------------------------------------------------------------------
function vordereBestimmen(z) {
  var sp = z.spieler, l = [], n = ANGREIFER[Math.min(4, z.ebenenNr)] || 3;
  for (var i = 0; i < z.gegner.length; i++) { var g = z.gegner[i]; if (g.tot || !NAHKAMPF[g.art] || ahnungslos(g)) { g.vorn = false; continue; } l.push([Math.hypot(g.x - sp.x, g.y - sp.y) - (g.vorn ? 26 : 0) - (g.zustand !== "jagd" ? 60 : 0), g]); }
  l.sort(function (a, b) { return a[0] - b[0]; }); for (i = 0; i < l.length; i++) l[i][1].vorn = i < n || (l[i][1].gereizt > 0 && i < n + GEREIZT_MEHR);
}
// Nicht dran: Abstand halten, seitlich schleichen. true = behandelt.
function lauern(g, ebene, sp, d, dt) {
  if (g.vorn !== false || d > LAUER_ABST + 34 || !sichtbar(ebene, g.x, g.y, sp.x, sp.y)) return false;
  if (g.seiteL === undefined) g.seiteL = g.id % 2 ? 1 : -1;
  if (d < LAUER_ABST - 18) { weicheAus(g, ebene, sp, dt, g.tempo * 0.6); return true; }
  var w = Math.atan2(g.y - sp.y, g.x - sp.x) + g.seiteL * 0.4, ax = g.x, ay = g.y; gehZu(g, ebene, sp.x + Math.cos(w) * LAUER_ABST, sp.y + Math.sin(w) * LAUER_ABST, dt, g.tempo * 0.5);
  if (Math.hypot(g.x - ax, g.y - ay) < g.tempo * 0.12 * dt) g.seiteL = -g.seiteL;
  return true;
}
// Hat er einen aus den Augen verloren?
function verliert(g, z, ebene, sp, d, dt) {
  if (g.herr || g.gerufen) return false;
  if (sichtbar(ebene, g.x, g.y, sp.x, sp.y)) { g.ohneSicht = 0; g.zuletztX = sp.x; g.zuletztY = sp.y; return false; }
  g.ohneSicht = (g.ohneSicht || 0) + dt; if (g.ohneSicht < 1.6) { g.zuletztX = sp.x; g.zuletztY = sp.y; }
  if (g.ohneSicht < (g.geduld || GEDULD) || g.zustand !== "jagd") return false;
  g.zustand = "sucht"; g.t = SUCHT_ZEIT; return true;
}

// ---- Aufstellung ------------------------------------------------------------------------------------------
var HALTUNG = {                       // [Gewicht, Haltung]
  zombie: [[36, "liegt"], [18, "steht"], [24, "frisst"], [22, "wandert"]], skelett: [[24, "liegt"], [48, "steht"], [28, "wandert"]], spinne: [[45, "lauert"], [55, "steht"]],
  schildtraeger: [[48, "statue"], [52, "wandert"]], brecher: [[42, "schlaeft"], [58, "steht"]], beschwoerer: [[70, "kniet"], [30, "steht"]], bock: [[60, "steht"], [40, "wandert"]], pechbock: [[100, "steht"]],
  wicht: [[70, "steht"], [30, "wandert"]], buettel: [[100, "wandert"]]
};
function haltungWaehlen(g, verboten) {
  var l = (HALTUNG[g.art] || [[1, "steht"]]).filter(function (h) { return !verboten || verboten.indexOf(h[1]) < 0; }), s = 0, i; if (!l.length) l = [[1, "steht"]];
  for (i = 0; i < l.length; i++) s += l[i][0]; var r = Math.random() * s; for (i = 0; i < l.length; i++) { r -= l[i][0]; if (r <= 0) break; }
  g.haltung = l[Math.min(i, l.length - 1)][1]; g.listig = (g.haltung === "liegt" || g.haltung === "statue" || g.haltung === "lauert") && Math.random() < LIEGT_LISTIG; if (g.haltung === "statue") g.listig = true;
}
