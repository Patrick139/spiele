// boss.js — Pfarrer Ambros Wendel als Gegner: an den Treppen, auf der Flucht und in der Kammer der Kerzen.
//
// Er waechst von Ebene zu Ebene (AMBROS_MASS, gl_welt.js zeichnet danach). Der gewoehnliche Weg: An jeder Treppe steht
// er, groesser als zuvor, redet (ambros.js begegnungSeiten) und zeigt dann, was er kann (machtprobe). Hat man ihn
// geschlagen (Verfolgung), wartet er dort zum Kampf und flieht angeschlagen eine Ebene tiefer.
// Die Kammer: drei Stufen zu je einem Drittel seines Lebens: Hirte, aufgerissen, Pfandherr. Wie viel Leben er hat,
// haengt vom Dorf ab: Wer dort redet, macht ihn schwaecher, offene Kerben machen ihn staerker (bossLeben).
//
// Gefahren (z.gefahren): angekuendigte Kreise, Ringe (innen = sicherer Kern) und Linien; erst am Ende der Ankuendigung
// wirkt der Schaden bzw. die Folge (fn). herr = Gegner, mit dessen Tod die Gefahr verschwindet.
// Kein Modul; globale Funktionen. Nutzt gegner.js (gegnerBasis, bewegeGegner), kampf.js, aufgaben.js (zeugenZahl).

// ---- Konstanten zum Nachjustieren -------------------------------------
var BOSS_LEBEN = 850;                       // Grundwert in der Kammer
var BOSS_JE_ZEUGE = 50, BOSS_JE_KERBE = 50, BOSS_GEGENHOLZ = 80;
var BOSS_PAUSE_CD = [0, 1.9, 1.7, 1.5];     // s Bewegung zwischen zwei Angriffen je Stufe (dazu kommt die Ankuendigung selbst)
var BOSS_HIEB = [0, 3, 3, 3.5];             // Schaden seiner schweren Angriffe je Stufe (Schlag, Ansturm, Beben, Ketten)
var BOSS_KUGEL = [0, 1.5, 1.5, 2];          // Schaden einer Lichtkugel je Stufe
var BOSS_ABSTAND = [0, 190, 125, 100];      // bevorzugter Abstand zum Spieler je Stufe (px)
var ORB_TEMPO = 175;                        // Lichtkugeln (px/s)
var BOSS_RUF_CD = 16;                       // Abstand der Beschwoerung (s)
var BOSS_DIENER_MAX = 3;                    // so viele Diener gleichzeitig
// Groesse gegenueber einem Menschen: Begegnung an Treppe 1-4, Verfolger 1-4, Kammer Stufe 1-3
var AMBROS_MASS = { treppe: [0, 1.2, 1.65, 2.2, 2.9], flucht: [0, 1.2, 1.6, 2.05, 2.55], kammer: [0, 1.0, 2.2, 3.8] };
// -----------------------------------------------------------------------

function bossLeben() { return Math.max(400, BOSS_LEBEN - BOSS_JE_ZEUGE * zeugenZahl() + BOSS_JE_KERBE * (zustand.kerben || 0) - (aufgabe("gegenholz") === "fertig" ? BOSS_GEGENHOLZ : 0)); }
function bossDrittel(g, stufe) { return Math.ceil(g.lebenMax * (3 - stufe) / 3); }      // bis hierher faellt sein Leben in dieser Stufe

function erzeugeBoss(x, y) {
  var g = gegnerBasis(x, y, "ambros", 3);
  g.lebenMax = g.leben = bossLeben();
  g.zustand = "boss"; g.stufe = 1; g.mindest = bossDrittel(g, 1); g.aktiv = false; g.sperre = false;
  g.cd = 1.8; g.pause = 0; g.letzter = ""; g.ruf = 4; g.sturm = null;
  return g;
}

// ---- Begegnung an der Treppe: nach dem Gespraech zeigt er, was er kann ---------------------------------------
// Er selbst verschwindet; was er ruft, bleibt da und gibt Erfahrung wie jeder Gegner.
function rufen(z, x, y, art, n, rMin, rMax) {
  for (var i = 0; i < n; i++) for (var v = 0; v < 24; v++) {
    var w = Math.random() * TAU, r = rMin + Math.random() * (rMax - rMin), gx = x + Math.cos(w) * r, gy = y + Math.sin(w) * r;
    if (stoesstAn(z.ebene, gx, gy, 14) || !sichtbar(z.ebene, x, y, gx, gy) || Math.hypot(gx - z.spieler.x, gy - z.spieler.y) < 48) continue;
    var m = gegnerBasis(gx, gy, art, z.ebenenNr); m.zustand = "jagd"; m.auftritt = 0.6; z.gegner.push(m); break;
  }
}
// Was er im Kampf sagt (stimmen.js): erst die Stimme des Pfarrers, zuletzt die des Pfandherrn. Selten genug, dass es wirkt.
var BOSS_SPRUCH_CD = 9, BOSS_SPRUCH_CHANCE = 0.35;
function bossIstPfandherr(g) { return g.stufe >= 3 && (!g.flucht || g.verfall >= 4); }
function bossSagt(g, name) { g.spruchT = BOSS_SPRUCH_CD; sprechen(name, { x: g.x, y: g.y, laut: 1.2 }); }
function bossRedet(g) {
  if (g.spruchT > 0 || Math.random() > BOSS_SPRUCH_CHANCE) return;
  var l = bossIstPfandherr(g) ? ["pfand_name", "pfand_knie", "pfand_lacht"] : (g.stufe >= 2 ? ["ambros_k2", "ambros_k3", "ambros_lacht"] : ["ambros_k2", "ambros_lacht"]);
  l = l.filter(function (n) { return n !== g.letzterSpruch; }); g.letzterSpruch = l[Math.floor(Math.random() * l.length)]; bossSagt(g, g.letzterSpruch);
}
function bossLacht(z) { var b = bossVon(z); if (b && b.aktiv && !b.tot) bossSagt(b, bossIstPfandherr(b) ? "pfand_lacht" : "ambros_lacht"); }
function ambrosWeg(z) { z.funde = z.funde.filter(function (f) { return f.art !== "ambros" || f.flucht; }); }
function machtprobe(z, f) {
  var nr = f.stufe, sp = z.spieler;
  ambrosWeg(z);
  z.finsterT = 1.5; z.schuettelMs = 200 + nr * 140; sfx("wandlung"); if (nr >= 3) sprechen(nr === 4 ? "pfand_lacht" : "ambros_lacht", { x: f.x, y: f.y, laut: 1.2 });
  if (nr === 1) rufen(z, f.x, f.y, "skelett", 2, 60, 130);
  else if (nr === 2) { gefahr(z, { typ: "kreis", x: f.x, y: f.y, r: 104, dauer: 1.0, schaden: 1 }); rufen(z, f.x, f.y, "skelett", 3, 60, 140); }
  else if (nr === 3) { gefahr(z, { typ: "kreis", x: f.x, y: f.y, r: 200, innen: 96, dauer: 1.2, schaden: 2 }); rufen(z, f.x, f.y, "wicht", 5, 50, 130); }
  else {
    for (var i = 0; i < 6; i++) { var x = sp.x + (i ? (Math.random() - 0.5) * 300 : 0), y = sp.y + (i ? (Math.random() - 0.5) * 300 : 0); if (begehbar(z.ebene, Math.floor(x / KACHEL), Math.floor(y / KACHEL))) gefahr(z, { typ: "kreis", x: x, y: y, r: 46, dauer: 1.0 + i * 0.12, schaden: 2 }); }
    rufen(z, f.x, f.y, "buettel", 1, 60, 130); rufen(z, f.x, f.y, "wicht", 2, 60, 130);
  }
}

// ---- Verfolgung: Ambros nach dem Schlag, auf jeder Ebene groesser und weniger menschlich ----------
var VERFOLGER_LEBEN = [0, 220, 380, 520, 660];  // je Ebene mehr Leben
var VERFOLGER_PAUSE = [0, 1.6, 1.4, 1.3, 1.2];  // s zwischen zwei Angriffen: Er wird von Ebene zu Ebene wilder
var VERFOLGER_FLUCHT_ANTEIL = 0.4;          // bei so viel Restleben flieht er in die naechste Ebene
var XP_VERFOLGER = 25;                      // Erfahrung je Ebene bei seiner Flucht

// verfall = Ebene 1-4 (Aussehen, Text); stufe = 1-3 (Angriffe)
function erzeugeVerfolger(x, y, n) {
  var g = gegnerBasis(x, y, "ambros", 3);
  g.zustand = "boss"; g.flucht = true; g.verfall = n; g.stufe = Math.min(3, n);
  g.lebenMax = VERFOLGER_LEBEN[n]; g.leben = g.lebenMax; g.mindest = Math.ceil(g.lebenMax * VERFOLGER_FLUCHT_ANTEIL);
  g.tempo = 52 + 6 * (n - 1);
  g.radius = 11;                              // schmal genug fuer die Gaenge (die Endgestalt in der Kammer braucht das nicht)
  g.aktiv = true; g.sperre = false; g.cd = 1.4; g.pause = 0; g.letzter = ""; g.ruf = 6; g.sturm = null;
  return g;
}
function verfolgerStart(z, fund) {
  var i = z.funde.indexOf(fund);
  if (i >= 0) z.funde.splice(i, 1);
  var g = erzeugeVerfolger(fund.x, fund.y, fund.stufe); z.gegner.push(g); bossSagt(g, ["", "ambros_k1", "ambros_k2", "ambros_k3", "pfand_auf"][g.verfall]);
}
// Restleben erreicht: er flieht. Gespraech, dann ist er weg, seine Diener fallen, es gibt Erfahrung.
function verfolgerFlieht(g, z) {
  var n = g.verfall;
  g.sperre = true; g.sturm = null; z.gefahren = []; z.pfeile = [];
  dialogStart(verfolgerFlucht(n, HELD), null, function () {
    sprechen(n >= 4 ? "pfand_lacht" : "ambros_flieh", { x: g.x, y: g.y, laut: 1.2 }); xpGeben(z, XP_VERFOLGER * n, g.x, g.y - 44); muenzenFallen(z, g.x, g.y, 10 * n);
    var i = z.gegner.indexOf(g);
    if (i >= 0) z.gegner.splice(i, 1);
    for (var k = 0; k < z.gegner.length; k++) if (z.gegner[k].keinXp) z.gegner[k].tot = true;
    spielSpeichern();
  });
}

function bossVon(z) {
  for (var i = 0; i < z.gegner.length; i++) if (z.gegner[i].art === "ambros") return z.gegner[i];
  return null;
}
function bossName(g) { return g.flucht ? ["", "Pfarrer Ambros Wendel", "Ambros Wendel", "Was von Ambros Wendel übrig ist", FINSTER][g.verfall] : (g.stufe === 1 ? "Pfarrer Ambros Wendel" : (g.stufe === 2 ? "Ambros Wendel" : FINSTER)); }
function bossStart(z) { var b = bossVon(z); if (b) { b.aktiv = true; b.cd = 1.8; bossSagt(b, "ambros_k1"); } }

function gefahr(z, o) { o.t = o.dauer; o.flash = 0; z.gefahren.push(o); }

function orb(z, x, y, w, schaden) {
  z.pfeile.push({ x: x, y: y, vx: Math.cos(w) * ORB_TEMPO, vy: Math.sin(w) * ORB_TEMPO, schaden: schaden, orb: true });
}

// Gefahren ticken; am Ende wirkt der Kreis, der Ring (innen ist sicher) oder die Linie, und fn laeuft (Orbs, Diener, Sturm).
function gefahrenSchritt(z, dt) {
  var sp = z.spieler;
  for (var i = z.gefahren.length - 1; i >= 0; i--) {
    var f = z.gefahren[i];
    if (f.flash > 0) { f.flash -= dt; if (f.flash <= 0) z.gefahren.splice(i, 1); continue; }
    if (f.herr && (f.herr.tot || f.herr.gebRem > 0)) { z.gefahren.splice(i, 1); if (!f.herr.tot && f.herr.zustand === "sprung") f.herr.hoehe = 0; continue; }
    f.t -= dt;
    if (f.t > 0) continue;
    if (f.schaden > 0 && gefahrTrifft(f, sp)) playerTreffer(sp, f.schaden, z);
    if (f.fn) f.fn();
    f.t = 0; f.flash = 0.15;
  }
}
function gefahrTrifft(f, sp) {
  var dx = sp.x - f.x, dy = sp.y - f.y;
  if (f.typ === "linie") { var c = Math.cos(f.w), s = Math.sin(f.w), l = dx * c + dy * s; return l > -sp.radius && l < f.len && Math.abs(dy * c - dx * s) < (f.breit ? 17 : 5) + sp.radius * 0.7; }
  var d = Math.sqrt(dx * dx + dy * dy);
  return d < f.r + sp.radius && !(f.innen && d < f.innen - sp.radius * 0.3);
}

function bossDienerAnzahl(z) {   // eigener Name: gegner2.js hat dienerAnzahl(z, g) fuer den Beschwoerer, gleiche Namen ueberschreiben sich
  var n = 0;
  for (var i = 0; i < z.gegner.length; i++) if (!z.gegner[i].tot && z.gegner[i].art !== "ambros") n++;
  return n;
}

// ---- Angriffe --------------------------------------------------------------
function angriffSegen(g, z) {
  var n = [0, 3, 5, 7][g.stufe], w0 = g.blick, ox = g.x, oy = g.y - 12, sch = BOSS_KUGEL[g.stufe];
  g.pause = 0.75;
  for (var i = 0; i < n; i++) {
    var w = w0 + (i - (n - 1) / 2) * 0.3;
    gefahr(z, { typ: "linie", x: ox, y: oy, w: w, len: 280, dauer: 0.7,
                fn: (function (ww) { return function () { orb(z, ox, oy, ww, sch); }; })(w) });
  }
}
function angriffSchlag(g, z) {
  g.pause = 0.85;
  gefahr(z, { typ: "kreis", x: g.x, y: g.y, r: g.flucht ? [0, 70, 90, 108, 118][g.verfall] : [0, 70, 96, 126][g.stufe], dauer: 0.75, schaden: BOSS_HIEB[g.stufe] });
}
function angriffRing(g, z) {
  var n = g.stufe >= 3 ? 14 : 10, ox = g.x, oy = g.y - 12, off = Math.random() * 6.28, sch = BOSS_KUGEL[g.stufe];
  g.pause = 0.8;
  gefahr(z, { typ: "kreis", x: ox, y: g.y, r: 34, dauer: 0.7, schaden: 0, warn: true,
              fn: function () { for (var i = 0; i < n; i++) orb(z, ox, oy, off + i / n * 6.2832, sch); } });
}
function angriffAnsturm(g, z) {
  var w = g.blick, ox = g.x, oy = g.y - 8;
  g.pause = 0.7;
  gefahr(z, { typ: "linie", x: ox, y: oy, w: w, len: 360, dauer: 0.7, breit: true,
              fn: function () { g.sturm = { vx: Math.cos(w) * 430, vy: Math.sin(w) * 430, t: 0.5, hit: false }; } });
}
function angriffAusbruch(g, z, sp) {
  g.pause = 0.9;
  for (var i = 0; i < 4; i++) {
    var x = sp.x + (i ? (Math.random() - 0.5) * 260 : 0), y = sp.y + (i ? (Math.random() - 0.5) * 260 : 0);
    if (!begehbar(z.ebene, Math.floor(x / KACHEL), Math.floor(y / KACHEL))) { x = sp.x; y = sp.y; }
    gefahr(z, { typ: "kreis", x: x, y: y, r: 44, dauer: 1.0, schaden: 3 });
  }
}
// Beben: drei Ringe laufen von ihm nach aussen. Wer den ersten draussen abwartet, tritt danach nach innen.
function angriffBeben(g, z) {
  g.pause = 1.0; z.schuettelMs = 260; sfx("wandlung");
  for (var i = 0; i < 3; i++) gefahr(z, { typ: "kreis", x: g.x, y: g.y, r: 96 + i * 82, innen: i ? 96 + (i - 1) * 82 : 0, dauer: 0.85 + i * 0.5, schaden: 3 });
}
// Ketten: drei Linien quer durch den Raum, die sich dort kreuzen, wo der Held gerade steht.
function angriffKetten(g, z, sp) {
  var w0 = Math.random() * Math.PI; g.pause = 0.9; sfx("kette");
  for (var i = 0; i < 3; i++) {
    var w = w0 + i * Math.PI / 3, c = Math.cos(w), s = Math.sin(w), l = 0;
    while (l < 230 && begehbar(z.ebene, Math.floor((sp.x - c * (l + 10)) / KACHEL), Math.floor((sp.y - s * (l + 10)) / KACHEL))) l += 10;
    gefahr(z, { typ: "linie", x: sp.x - c * l, y: sp.y - s * l, w: w, len: l + 230, dauer: 1.05, breit: true, schaden: 3, kette: true });
  }
}
function angriffRuf(g, z) {
  g.pause = 1.0; g.ruf = BOSS_RUF_CD;
  for (var i = 0; i < (g.stufe >= 3 ? 3 : 2); i++) {
    var x = g.x, y = g.y;
    for (var versuch = 0; versuch < 12; versuch++) {
      var w = Math.random() * 6.28, r = 70 + Math.random() * 60;
      var tx = g.x + Math.cos(w) * r, ty = g.y + Math.sin(w) * r;
      if (begehbar(z.ebene, Math.floor(tx / KACHEL), Math.floor(ty / KACHEL))) { x = tx; y = ty; break; }
    }
    gefahr(z, { typ: "kreis", x: x, y: y, r: 18, dauer: 0.9, schaden: 0, warn: true,
                fn: (function (sx, sy, art) { return function () {
                  var m = gegnerBasis(sx, sy, art, art === "wicht" ? 3 : 1); m.zustand = "jagd"; m.keinXp = true; z.gegner.push(m); }; })(x, y, g.stufe >= 3 ? "wicht" : (i ? "skelett" : "zombie")) });
  }
}

function bossAngriff(g, z, sp, d) {
  var opts = ["segen"];
  if (d < (g.stufe >= 3 ? 140 : 110)) opts.push("schlag", "schlag");
  if (g.stufe >= 2) opts.push("ansturm", "ring");
  if (g.stufe >= 3) opts.push("ausbruch");
  if (g.stufe >= 3 && (!g.flucht || g.verfall >= 4)) opts.push("beben", "ketten");       // der Pfandherr selbst
  var wahl;
  if (g.ruf <= 0 && bossDienerAnzahl(z) < BOSS_DIENER_MAX) wahl = "ruf";
  else {
    var frei = opts.filter(function (o) { return o !== g.letzter; });
    wahl = (frei.length ? frei : opts)[Math.floor(Math.random() * (frei.length ? frei.length : opts.length))];
  }
  g.letzter = wahl; g.cd = g.flucht ? VERFOLGER_PAUSE[g.verfall] : BOSS_PAUSE_CD[g.stufe]; bossRedet(g);
  if (wahl === "segen") angriffSegen(g, z);
  else if (wahl === "schlag") angriffSchlag(g, z);
  else if (wahl === "ring") angriffRing(g, z);
  else if (wahl === "ansturm") angriffAnsturm(g, z);
  else if (wahl === "ausbruch") angriffAusbruch(g, z, sp);
  else if (wahl === "beben") angriffBeben(g, z);
  else if (wahl === "ketten") angriffKetten(g, z, sp);
  else angriffRuf(g, z);
}

// Stufenwechsel: Welt steht still (Gespraech), Gefahren und Kugeln verschwinden.
function bossWandlung(g, z) {
  g.sperre = true; g.stufe++; g.mindest = g.stufe >= 3 ? 0 : bossDrittel(g, g.stufe); g.sturm = null; g.pause = 0; g.radius = g.stufe >= 3 ? 22 : 18;
  for (var r = 0; r < 60 && stoesstAn(z.ebene, g.x, g.y, g.radius); r++) { g.x += (25 * KACHEL - g.x) * 0.05; g.y += (25 * KACHEL - g.y) * 0.05; }     // groesser geworden: von der Mauer weg
  z.gefahren = []; z.pfeile = []; z.schuettelMs = 600;
  for (var i = 0; i < z.kerzen.length; i++) z.kerzen[i].stufe = g.stufe;
  g.verwandelT = 1;
  dialogStart(phaseSeiten(g.stufe), null, function () {
    g.sperre = false; g.cd = 1.4; g.ruf = Math.min(g.ruf, 3); bossSagt(g, g.stufe >= 3 ? "pfand_lacht" : "ambros_k3");
    if (g.stufe >= 3 && z.kerben > 0) { rufen(z, g.x, g.y, "wicht", Math.min(6, 2 * z.kerben), 60, 150); g.ruf = BOSS_RUF_CD; }   // offene Kerben: Zinswichte treiben sie ein
  });
}

// Ein Schritt des Bosses (aufgerufen aus gegnerSchritt, art "ambros").
function bossSchritt(g, z, ebene, sp, d, dt) {
  if (!g.aktiv || g.sperre) return;
  if (g.verwandelT > 0) g.verwandelT -= dt;
  if (g.flucht) { if (g.leben <= g.mindest) { verfolgerFlieht(g, z); return; } }
  else if (g.stufe < 3 && g.leben <= g.mindest) { bossWandlung(g, z); return; }
  g.ruf -= dt; if (g.spruchT > 0) g.spruchT -= dt;

  if (g.sturm) {                                       // Ansturm: gerade Linie, ein Treffer
    var s = g.sturm;
    bewegeGegner(g, ebene, s.vx * dt, s.vy * dt);
    var dx = sp.x - g.x, dy = sp.y - g.y, rr = g.radius + sp.radius + 4;
    if (!s.hit && dx * dx + dy * dy < rr * rr) { s.hit = true; playerTreffer(sp, BOSS_HIEB[g.stufe], z); }
    s.t -= dt;
    if (s.t <= 0) g.sturm = null;
    return;
  }
  if (g.pause > 0) { g.pause -= dt; return; }          // steht still, solange Ankuendigungen laufen

  var halten = BOSS_ABSTAND[g.stufe], tempo = g.tempo + (g.stufe - 1) * 13;
  var vx = Math.cos(g.blick), vy = Math.sin(g.blick);
  if (g.flucht) {                                      // Verfolger: um Ecken herum (wege.js), zurueckweichen ohne Wand
    if (d > halten + 25) gehZu(g, ebene, sp.x, sp.y, dt, tempo);
    else if (d < halten - 25) weicheAus(g, ebene, sp, dt, tempo);
  } else {
    if (d < halten - 25) { vx = -vx; vy = -vy; } else if (d <= halten + 25) { vx = 0; vy = 0; }
    if (vx !== 0 || vy !== 0) bewegeGegner(g, ebene, vx * tempo * dt, vy * tempo * dt);
  }
  g.cd -= dt;
  if (g.cd <= 0) bossAngriff(g, z, sp, d);
}

// Tod des Bosses -> Sieg-Text; wird jeden Schritt in dungeonSchritt geprueft.
function bossPruefeEnde(z) {
  if (!z.ebene.kammer || z.ziel) return;
  var b = bossVon(z);
  if (!b || !b.tot) return;
  z.ziel = true; z.gefahren = []; z.pfeile = []; sprechen("pfand_tot", { x: b.x, y: b.y, laut: 1.2, still: true });
  for (var i = 0; i < z.gegner.length; i++) z.gegner[i].tot = true;   // Diener fallen mit ihm
  for (var k = 0; k < z.kerzen.length; k++) z.kerzen[k].stufe = 1;     // in den Glaesern wird es wieder hell
  dialogStart(kammerSieg(HELD), null, endeZeigen);
}

// Die Kammer als eigene Karte: runder Saal, Mitte (25,25), Radius 10 Kacheln.
function baueKammer() {
  var feld = [], x, y, cx = 25, cy = 25, R = 10;
  for (y = 0; y < RASTER; y++) {
    feld.push([]);
    for (x = 0; x < RASTER; x++) {
      var dx = x - cx + 0.5, dy = y - cy + 0.5;
      feld[y].push(dx * dx + dy * dy <= R * R ? 1 : 0);
    }
  }
  return { feld: feld, raeume: [{ x: cx - R, y: cy - R, w: 2 * R, h: 2 * R, cx: cx, cy: cy }],
           start: { x: cx, y: cy + 4 }, treppe: { x: 0, y: 0 }, ebenenNr: EBENEN_MAX, kammer: true };
}

// Ein Schritt aller Gefahren und Pruefungen (aus dungeonSchritt).
function bossWeltSchritt(z, dt) {
  gefahrenSchritt(z, dt);
  feuerSchritt(z, z.spieler, dt);                      // brennendes Pech (gegner3.js)
  if (z.finsterT > 0) z.finsterT -= dt;
  bossPruefeEnde(z);
}
