// gegner.js — Gegner: Zombie (langsam, viel Leben, Hieb mit roter
// Ankkuendigung) und Skelettbogenschuetze (haelt Abstand, Pfeil mit
// Ankkuendigung). Was sie tun, bevor sie einen bemerken: wache.js. Weitere Arten:
// gegner2.js, gegner3.js, unholde.js. Traenke: haendler.js. Kein Modul; globale Funktionen.

// ---- Konstanten zum Nachjustieren ---------------------------------------
var SICHT = 320;            // Sichtkontakt in Pixeln (durch Wände blockiert)
var ZOMBIE_TEMPO = 41;      // Pixel pro Sekunde (basis, steigt je Ebene)
var ZOMBIE_REICH = 44;      // Hiebreichweite
var ZOMBIE_ANK = 0.62;      // Hieb kuendigt sich so lange an
var SKELETT_TEMPO = 54;
var SKELETT_ABST_UNTEN = 150;   // naeher -> weicht zurueck
var SKELETT_ABST_OBEN = 240;    // weiter -> naeher heran
var SKELETT_ANK = 0.55;         // Pfeil-Ankkuendigung
var SKELETT_PAUSE = 1.1;        // nach jedem Schuss so lange bewegen statt zielen
var PFEIL_TEMPO = 240;
var KNOFF_REIBUNG = 8;          // Rueckstoß klingt exponentiell ab
var TRANK_HEILUNG = 6;
var TRANK_RADIUS = 26;          // so nah muss ein Trank am Boden liegen
var EBENE4_STAERKE = 4.5;       // so stark rechnet das Pfandgewoelbe (die Ebenen 1 bis 3 rechnen mit ihrer Nummer)
var SPINNE_TEMPO = 84;          // Schnell, aber schwach: nur Nahkampf, Hieb ohne Vorwarnung
var SPINNE_ANK = 0.4;
// -------------------------------------------------------------------------

var GEGNER_ID = 0;

function gegnerBasis(x, y, art, ebeneNr) {
  GEGNER_ID++;
  var g = {
    id: GEGNER_ID, art: art, x: x, y: y,
    zustand: "idle",      // idle | jagd | ank | hieb
    t: 0,                 // Timer des aktuellen Zustands
    blick: 0, kvx: 0, kvy: 0, tot: false, trefferBlink: 0,
    ebene: ebeneNr
  };
  var n = ebeneNr > 3 ? EBENE4_STAERKE : ebeneNr;   // Staerke skaliert mit der Ebene
  if (art === "zombie") {
    g.radius = 12;
    g.leben = 4 + 2 * (n - 1);
    g.schaden = 1 + n;
    g.tempo = ZOMBIE_TEMPO + 5 * (n - 1);
  } else if (art === "spinne") {
    g.radius = 9;
    g.leben = 2 + (n - 1);        // sehr schwach, aber schnell
    g.schaden = 1;
    g.tempo = SPINNE_TEMPO + 6 * (n - 1);
  } else if (NEUE_ARTEN[art]) {
    neueArtWerte(g, art, n);                                          // gegner2.js, gegner3.js
  } else if (art === "ambros") {
    g.radius = 16; g.leben = BOSS_LEBEN; g.schaden = 2; g.tempo = 52;   // Werte: boss.js
  } else {
    g.radius = 11;
    g.leben = 2 + 2 * (n - 1);
    g.schaden = 1 + Math.floor(n / 2);
    g.tempo = SKELETT_TEMPO + 5 * (n - 1);
  }
  var e = ebeneGrenze(ebeneNr);                     // wie schwer es ist: schwere.js
  if (art !== "ambros" && art !== "unhold" && art !== "wicht" && art !== "spiegelbild") { g.leben *= art === "spinne" ? ZAEH_SPINNE : ZAEH[e]; g.schaden *= HAERTE[e]; if (art !== "spinne") g.tempo *= EILE[e]; }
  g.leben = Math.max(1, Math.round(g.leben)); g.schaden = Math.max(1, g.schaden);
  g.lebenMax = g.leben;
  return g;
}

// Gegner je Raum: Arten nach Rolle und Ebene (gegner2.js raumBesatzung), Haltung nach Art (wache.js). Start und Kapelle bleiben leer,
// besondere Raeume stellt orte.js auf, den Raum des Unholds unholde.js. Dazu welche in Nischen und solche, die durch die Gaenge gehen.
function freiePlatz(ebene, raum, belegt) {
  for (var v = 0; v < 30; v++) {
    var gx = zufall(raum.x + 1, raum.x + raum.w - 2), gy = zufall(raum.y + 1, raum.y + raum.h - 2), nah = false;
    if (!begehbar(ebene, gx, gy)) continue;
    for (var j = -1; j <= 1; j++) for (var i = -1; i <= 1; i++) if (kachelAn(ebene, gx + i, gy + j) === TUER) nah = true;
    if (nah && v < 20) continue;
    if (belegt.some(function (q) { return Math.hypot(q.x - (gx + 0.5) * KACHEL, q.y - (gy + 0.5) * KACHEL) < (v < 20 ? 40 : 20); })) continue;
    return { x: (gx + 0.5) * KACHEL, y: (gy + 0.5) * KACHEL };
  }
  return null;
}
function erzeugeGegner(ebene, ebeneNr, startPunkt) {
  var gegner = [], trupp = 0;
  ebene.raeume.forEach(function (raum) {
    if (raum.typ === "start" || raum.typ === "kapelle" || raum.typ === "unhold" || raum.typ === "gemach" || (startPunkt.x >= raum.x && startPunkt.x < raum.x + raum.w && startPunkt.y >= raum.y && startPunkt.y < raum.y + raum.h)) return;
    if (raum.ort) { trupp++; (ORTE[raum.ort].besetzen ? ORTE[raum.ort].besetzen(ebene, raum, ebeneNr) : []).forEach(function (g) { g.trupp = trupp; g.heim = raum; gegner.push(g); }); return; }
    var arten = raumBesatzung(raum, ebeneNr), eliteNoch = raum.typ === "schluessel", erste = gegner.length; trupp++;
    for (var i = 0; i < arten.length; i++) {
      var p = freiePlatz(ebene, raum, gegner); if (!p) continue;
      var gg = gegnerBasis(p.x, p.y, arten[i], ebeneNr); gg.trupp = trupp; gg.heim = raum; gg.blick = Math.random() * 6.28;
      haltungWaehlen(gg, raum.typ === "treppe" ? ["schlaeft"] : null);
      if (eliteNoch && arten[i] !== "spinne" && arten[i] !== "wicht") { eliteMachen(gg); eliteNoch = false; gg.haltung = "steht"; gg.listig = false; }      // Wache des Schluessels
      gegner.push(gg);
    }
    if (raum.typ === "horde" && gegner.length > erste) gegner[gegner.length - 1].sichererTrank = true;
  });
  var art = [null, ["zombie", "skelett", "spinne"], ["skelett", "zombie", "bock"], ["schildtraeger", "bock", "skelett"], ["bock", "skelett", "pechbock"]][ebeneNr], st = [null, "schildtraeger", "skelett", "schildtraeger", "schildtraeger"][ebeneNr];
  ebene.nischen.forEach(function (n, i) {                                     // in manchen Nischen steht eine Ruestung oder liegt einer; in einigen davon steckt noch Leben
    n.art = ["statue", "leiche", "kerzen", "leer"][[0, 1, 0, 2, 3, 1, 0, 3][i % 8]];
    if (n.art === "kerzen") moebel(ebene, "kerzen", n.x + 0.5 + n.rx * 0.2, n.y + 0.5 + n.ry * 0.2, 0, false);
    if (n.art === "statue" && i < NISCHEN_LEBEN[ebeneNr] * 3 && i % 3 === 0) { var g = gegnerBasis((n.x + 0.5) * KACHEL, (n.y + 0.5) * KACHEL, st, ebeneNr); g.haltung = "statue"; g.listig = true; g.blick = Math.atan2(-n.ry, -n.rx); gegner.push(g); n.art = "besetzt"; }
    else if (n.art === "leiche" && i < 6 && Math.random() < 0.5) { var q = gegnerBasis((n.x + 0.5) * KACHEL, (n.y + 0.5) * KACHEL, Math.random() < 0.6 ? "zombie" : "skelett", ebeneNr); q.haltung = "liegt"; q.listig = Math.random() < LIEGT_LISTIG; q.blick = Math.random() * 6.28; gegner.push(q); n.art = "besetzt"; }
  });
  var un = unholdStellen(ebene, ebeneNr); if (un) gegner.push(un);                       // unholde.js
  for (var s = 0, v = 0; s < STREIFEN[ebeneNr] && v < 400; v++) {              // die durch die Gaenge gehen
    var x = zufall(2, RASTER - 3), y = zufall(2, RASTER - 3); if (kachelAn(ebene, x, y) !== 1 || raumTypAn(ebene, x, y) || !ebene.weit || ebene.weit[y][x] < 16) continue;
    var w = gegnerBasis((x + 0.5) * KACHEL, (y + 0.5) * KACHEL, art[zufall(0, art.length - 1)], ebeneNr); w.haltung = "wandert"; gegner.push(w); s++;
  }
  return gegner;
}
var NISCHEN_LEBEN = [0, 1, 1, 2, 2];          // Statuen, die keine sind, je Ebene
var STREIFEN = [0, 2, 2, 3, 3];               // Streifen in den Gaengen je Ebene

// Sichtkontakt: gerader Strahl, durch Fels und geschlossene Tueren blockiert (ueber Tische sieht man hinweg).
function sichtbar(ebene, x1, y1, x2, y2) {
  var dx = x2 - x1, dy = y2 - y1;
  var d = Math.sqrt(dx * dx + dy * dy);
  if (d < 1) return true;
  var schritte = Math.ceil(d / (KACHEL / 2));
  for (var i = 1; i < schritte; i++) {
    var t = i / schritte;
    if (!blickFrei(ebene, Math.floor((x1 + dx * t) / KACHEL),
                            Math.floor((y1 + dy * t) / KACHEL))) return false;
  }
  return true;
}

// Schaden an einem Gegner inkl. Schadenszahl; Tod -> eventuell Heiltrank.
// opt (optional): { durch: true } Zauber/Flaechen ignorieren das Schild; { bricht: true } schwere Schlaege zerbrechen es.
function schadenGegner(g, schaden, z, opt) {
  if (g.tot || g.unten) return;                                       // der Totengraeber unter der Erde (unholde.js)
  if (g.art === "unhold" && (g.zustand === "idle" || g.zustand === "heim")) { g.zustand = "auftritt"; g.t = 0.9; g.gesagt = false; }
  if (g.art === "schildtraeger" && schildBlockt(g, z, opt)) return;   // Schild haelt (gegner2.js)
  if (g.benommen) schaden *= 2;                                       // Brecher nach dem Wandtreffer: doppelter Schaden
  if (g.art !== "unhold" && (g.zustand === "idle" || g.zustand === "steigt")) { schaden *= SCHLAF_FAKTOR; if (g.haltung === "statue") g.war = "statue"; }       // er hat einen nicht kommen sehen
  if (g.art !== "unhold" && g.art !== "ambros" && ahnungslos(g)) { var ue = g.zustand === "idle"; g.zustand = "jagd"; g.ohneSicht = 0; g.zuletztX = z.spieler.x; g.zuletztY = z.spieler.y; if (ue && g.trupp !== undefined) laerm(z, g.x, g.y, 210); }
  if (g.art === "ambros") {                       // Boss: erst nach dem Gespraech verwundbar, Stufen nicht ueberspringen
    if (g.sperre || !g.aktiv) return;
    schaden = Math.min(schaden, g.leben - g.mindest);
    if (schaden <= 0) return;
  }
  g.leben -= schaden;
  if (g.vorn === false && g.zustand === "jagd") g.gereizt = GEREIZT;     // er hat gelauert und sich eine gefangen (wache.js)
  g.trefferBlink = 0.12;
  popup(z, g.x, g.y - 26, zahlText(schaden), "#f2e6b0");
  if (g.leben <= 0) {
    g.tot = true;
    z.toetungen++;
    if (g.boss) waechterTod(g, z);
    if (g.art === "unhold") { unholdStirbt(g, z); return; }             // unholde.js
    if (g.lohn) beuteFallen(z, g.x - 12, g.y + 10, g.lohn);            // aus einem besonderen Raum (orte.js)
    if (g.art === "beschwoerer") dienerZerfallen(g, z);                // Diener zerfallen mit ihm (gegner2.js)
    if (g.art === "wicht") wichtTod(g, z);                             // die anderen erschrecken (gegner3.js)
    g.hoehe = 0; muenzenVomGegner(z, g);                               // Kreuzer (haendler.js)
    xpFuerKill(g, z);                                // Erfahrung (fortschritt.js)
    if (g.elite || g.sichererTrank || Math.random() < TRANK_CHANCE[ebeneGrenze(g.ebene)] * (g.art === "wicht" ? 0.3 : 1))
      z.traenke.push({ x: g.x, y: g.y });
    beuteFallen(z, g.x + 8, g.y + 6, g.boss ? "boss" : (g.elite ? "elite" : "normal"));   // Gegenstand (items.js)
  }
}

// Spieler bekommt Schaden; 0 wenn unverwundbar (Ausweichschritt).
// angreifer optional: Dornen-Passiv (klassen.js) trifft den Schaediger zurueck.
// Gibt true zurueck, wenn der Treffer wirklich saß.
function playerTreffer(sp, schaden, z, angreifer) {
  if (sp.unverw > 0 || z.tot) return false;
  schaden = Math.round(schaden * EINSTECKEN);      // schwere.js
  schaden = Math.max(1, Math.ceil(schaden * RUEST_REST), schaden - (sp.armor || 0) - baerVerteidigung(sp));   // Eisenhaut / Bannhueller / Moosfell / Baerengestalt
  sp.leben -= schaden;
  if (angreifer && (sp.dornen || 0) > 0) schadenGegner(angreifer, dornenSchaden(sp, sp.dornen), z, { durch: true });
  popup(z, sp.x, sp.y - 34, "-" + schaden, "#e05a5a");
  trefferFeedback(z);
  z.blutMs = 320;                                  // roter Rand im Bild (gl_welt.js)
  if (sp.leben <= 0) {
    if (ilsesLicht(sp, z)) return true;
    sp.leben = 0; z.tot = true; z.tode = (z.tode || 0) + 1; var uh = unholdVon(z); z.erwischtVon = unholdWach(uh) ? uh.name : ""; if (unholdWach(uh) && UNHOLDE[uh.nr].id !== "abt") sprechen(uh.uart + "_lacht", { laut: 1 }); bossLacht(z);
  }
  return true;
}

// Ilses Licht (Aufgabe "licht" erledigt): faengt den Helden einmal je Abstieg auf und draengt alles Nahe zurueck.
function ilsesLicht(sp, z) {
  if (aufgabe("licht") !== "fertig" || z.lichtVerbraucht) return false;
  z.lichtVerbraucht = true; sp.leben = Math.ceil(sp.lebenMax / 2); sp.unverw = 1.6;
  for (var i = 0; i < z.gegner.length; i++) { var g = z.gegner[i], d = Math.hypot(g.x - sp.x, g.y - sp.y); if (!g.tot && g.art !== "ambros" && d < 170 && d > 1) { g.kvx += (g.x - sp.x) / d * 420; g.kvy += (g.y - sp.y) / d * 420; g.gebRem = Math.max(g.gebRem || 0, 0.8); } }
  z.fx.push({ art: "ring", x: sp.x, y: sp.y, r0: 10, r1: 170, breite: 6, farbe: "255,236,190", t: 0, dauer: 0.7 });
  popup(z, sp.x, sp.y - 56, "Ilses Licht hält dich", "#ffe9b0"); z.blitzMs = 0.22; sfx("nova");
  return true;
}

// Bewegung eines Gegners mit Wandkollision (beide Achsen getrennt).
function bewegeGegner(g, ebene, dx, dy) {
  if (dx !== 0 && !stoesstAn(ebene, g.x + dx, g.y, g.radius)) g.x += dx;
  if (dy !== 0 && !stoesstAn(ebene, g.x, g.y + dy, g.radius)) g.y += dy;
}

// Ein Simulationsschritt aller Gegner.
function gegnerSchritt(z, ebene, dt) {
  var sp = z.spieler; vordereBestimmen(z);                              // wache.js: wer zuschlagen darf
  for (var i = 0; i < z.gegner.length; i++) {
    var g = z.gegner[i];
    if (g.trefferBlink > 0) g.trefferBlink -= dt;                       // auch bei Toten, sonst liegen sie weiß da
    if (g.tot) continue;
    if (g.auftritt > 0) { g.auftritt -= dt; continue; }                 // steigt gerade aus dem Boden (boss.js rufen)

    // Rueckstoß (dritter Komboschlag) klingt ab
    if (g.art !== "ambros" && (g.kvx !== 0 || g.kvy !== 0)) {
      if (ebene.ebenenNr === 4 && abgrundSturz(z, g)) continue;                    // hallen.js
      bewegeGegner(g, ebene, g.kvx * dt, g.kvy * dt);
      var k = Math.exp(-KNOFF_REIBUNG * dt);
      g.kvx *= k; g.kvy *= k;
      if (Math.abs(g.kvx) < 5 && Math.abs(g.kvy) < 5) { g.kvx = 0; g.kvy = 0; }
    }

    var dx = sp.x - g.x, dy = sp.y - g.y;
    var d = Math.sqrt(dx * dx + dy * dy);
    if (g.art === "unhold" || g.art === "ambros") {   // sie haelt ein Schrei nur kurz auf, und dann lange nicht mehr
      if (g.gebSperre > 0) { g.gebSperre -= dt; g.gebRem = 0; } else if (g.gebRem > 0) { g.gebRem = Math.min(g.gebRem, UNHOLD_TAUMEL); g.gebLief = true; } else if (g.gebLief) { g.gebLief = false; g.gebSperre = UNHOLD_TAUMEL_RUHE; }
    }
    if (g.gebRem > 0) { g.gebRem -= dt; continue; }   // Bruellen/Heiligenlicht: Gegner erstarrt (klassen.js)
    if (g.art === "unhold") { unholdSchritt(g, z, ebene, sp, d, dt); continue; }                  // unholde.js
    if (g.art !== "ambros") { if (ahnungslos(g) ? wacheSchritt(g, z, ebene, sp, d, dt) : verliert(g, z, ebene, sp, d, dt)) continue; }      // wache.js
    if (g.traege > 0) g.traege -= dt;                 // kommt erst langsam in Gang
    if (g.gereizt > 0) g.gereizt -= dt;
    g.blick = Math.atan2(dy, dx);
    if (g.zustand === "jagd" && g.vorn === false && lauern(g, ebene, sp, d, dt)) continue;
    if (g.art === "zombie") { schrittZombie(g, z, ebene, sp, d, dt); if (g.boss) waechterSchritt(g, z, d, dt); }
    else if (g.art === "spinne") schrittSpinne(g, z, ebene, sp, d, dt);
    else if (g.art === "ambros") bossSchritt(g, z, ebene, sp, d, dt);
    else if (g.art === "schildtraeger") schrittSchildtraeger(g, z, ebene, sp, d, dt);
    else if (g.art === "brecher") schrittBrecher(g, z, ebene, sp, d, dt);
    else if (g.art === "beschwoerer") schrittBeschwoerer(g, z, ebene, sp, d, dt);
    else if (SCHRITT3[g.art]) SCHRITT3[g.art](g, z, ebene, sp, d, dt);                 // gegner3.js
    else schrittSkelett(g, z, ebene, sp, d, dt);
  }
}

// Zombie: verfolgen, dann Hieb mit 0,5 s roter Ankkuendigung.
function schrittZombie(g, z, ebene, sp, d, dt) {
  if (g.zustand === "jagd") {
    if (d > 2) gehZu(g, ebene, sp.x, sp.y, dt, g.tempo);             // um Ecken herum (wege.js)
    if (g.vorn !== false && d < (g.reich || ZOMBIE_REICH) + sp.radius && sichtbar(ebene, g.x, g.y, sp.x, sp.y)) { g.zustand = "ank"; g.t = g.ankZeit || ZOMBIE_ANK; }
  } else if (g.zustand === "ank") {
    g.t -= dt;
    if (g.t <= 0) {
      g.zustand = "hieb"; g.t = 0.15;
      g.kvx += Math.cos(g.blick) * 170;                // Hieb: Schwung nach vorn
      g.kvy += Math.sin(g.blick) * 170;
      if (d < (g.reich || ZOMBIE_REICH) + sp.radius + 8) playerTreffer(sp, g.schaden, z, g);
    }
  } else if (g.zustand === "hieb") {
    g.t -= dt;
    if (g.t <= 0) g.zustand = "jagd";
  }
}

// Freie Schusslinie vom Gegner in Richtung w ueber die Strecke l (breit genug fuer den Pfeil).
function schussFrei(ebene, g, w, l) {
  var c = Math.cos(w), s = Math.sin(w), seit = [-4, 0, 4];            // Mitte und zwei Seitenlinien, fein abgetastet
  for (var k = 0; k < 3; k++) {
    var ox = -s * seit[k], oy = c * seit[k];
    for (var t = 6; t <= l; t += 6)
      if (!blickFrei(ebene, Math.floor((g.x + ox + c * t) / KACHEL), Math.floor((g.y + oy + s * t) / KACHEL))) return false;
  }
  return true;
}

// Skelett: Sichtkontakt suchen (Wegfindung), Abstand halten, Pfeil mit 0,4 s Ankkuendigung (Richtung fixiert).
// Es schiesst nur, wenn die Schusslinie frei ist, und bricht ab, wenn sie waehrend der Ankuendigung zugeht.
function schrittSkelett(g, z, ebene, sp, d, dt) {
  var frei = d < SICHT + 80 && breitSichtbar(ebene, g.x, g.y, sp.x, sp.y, 4);
  if (g.zustand === "jagd") {
    if (g.pause > 0) g.pause -= dt;
    if (!frei) { gehZu(g, ebene, sp.x, sp.y, dt, g.tempo); return; }      // kein Sichtkontakt: Weg zum Spieler
    if (d < SKELETT_ABST_UNTEN) weicheAus(g, ebene, sp, dt, g.tempo);     // zu nah: zurueckweichen, ohne in die Wand zu laufen
    else if (d > SKELETT_ABST_OBEN) gehZu(g, ebene, sp.x, sp.y, dt, g.tempo);
    // dazwischen: stehen und zielen
    if (d < SKELETT_ABST_OBEN + 40 && !(g.pause > 0)) {
      g.zustand = "ank"; g.t = SKELETT_ANK;
      g.zielW = g.blick;            // Richtung wird bei Ankkuendigung fixiert
    }
  } else if (g.zustand === "ank") {
    g.t -= dt;
    if (!schussFrei(ebene, g, g.zielW, Math.min(d, SKELETT_ABST_OBEN) + 20)) {   // Linie zu: nicht in die Wand schiessen
      g.zustand = "jagd"; g.pause = 0.3; return;
    }
    if (g.t <= 0) {
      z.pfeile.push({ x: g.x, y: g.y,
        vx: Math.cos(g.zielW) * PFEIL_TEMPO, vy: Math.sin(g.zielW) * PFEIL_TEMPO,
        schaden: g.schaden });
      g.zustand = "jagd"; g.pause = SKELETT_PAUSE;                   // nach dem Schuss kurz neu positionieren
    }
  }
}

// Spinne: schnell, klein, umkreist und hebt immer wieder die Beine
// (Ankündigung), bevor sie zubeißt. Weicht ungeduldig seitwärts aus,
// wenn der Spieler sie zu nah heranlässt.
function schrittSpinne(g, z, ebene, sp, d, dt) {
  if (g.zustand === "jagd") {
    var t = ANIM + g.id * 1.9;
    if (d < 70 && Math.sin(t * 2.2) > 0.4) {                   // seitliches Umkreisen
      var w = Math.atan2(sp.y - g.y, sp.x - g.x) + Math.PI / 2;
      gehZu(g, ebene, g.x + Math.cos(w) * 30, g.y + Math.sin(w) * 30, dt, g.tempo);
      return;
    }
    if (d > 4) gehZu(g, ebene, sp.x, sp.y, dt, g.tempo);
    if (g.vorn !== false && d < ZOMBIE_REICH * 0.8 && sichtbar(ebene, g.x, g.y, sp.x, sp.y)) {
      g.zustand = "ank"; g.t = SPINNE_ANK;
    }
  } else if (g.zustand === "ank") {
    g.t -= dt;
    if (g.t <= 0) {
      g.zustand = "hieb"; g.t = 0.1;
      if (d < ZOMBIE_REICH * 0.9 + sp.radius) playerTreffer(sp, g.schaden, z, g);
    }
  } else if (g.zustand === "hieb") {
    g.t -= dt;
    if (g.t <= 0) g.zustand = "jagd";
  }
}
