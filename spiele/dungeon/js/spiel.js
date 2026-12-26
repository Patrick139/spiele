// spiel.js — Hauptschleife und Ablauf: Titel -> Heldenwahl -> Prolog -> Dorf -> vier Gewoelbe -> Kammer -> Ende.
// requestAnimationFrame mit festem Zeitschritt; P Pause, R zurueck ins Dorf.
// Setzt alle anderen js-Dateien voraus (Reihenfolge siehe index.html).

var SCHRITT_BASIS_MS = 1000 / 60;   // Grundtakt (Tests, SPIEL.step)
var SCHRITT_MS = SCHRITT_BASIS_MS;   // Dauer des laufenden Schritts; rahmen() passt sie der Bilddauer an
var SCHRITT = 1 / 60;         // derselbe Schritt in Sekunden

var canvas = document.getElementById("spiel");
var ctx = canvas.getContext("2d");
// Zwei Darstellungen: 3D (gl_welt.js, Leinwand #welt, fuellt das Fenster) und die klassische 2D-Ansicht (grafik.js,
// Leinwand #spiel, logisch 960x640). KLASSISCH gilt ohne WebGL2 oder wenn es in der Pause so gewaehlt ist.
var KLASSISCH = true;
var LOG_BREITE = 960, LOG_HOEHE = 640;

// ---- Grafikstufe ---------------------------------------------------------------------------------------------
// stufe 2 = Kantenglaettung, Leuchten, Schatten; 1 = ohne Kantenglaettung; 0 = ohne Schatten und Leuchten.
// "Automatisch" beginnt hoch und geht schrittweise herunter, wenn die Bilder zu langsam kommen.
var GRAFIK = { hoch: [2, 1], mittel: [1, 0.8], sparsam: [0, 0.6] };
var AUTO = [[2, 1], [2, 0.82], [1, 0.8], [1, 0.66], [0, 0.6], [0, 0.48]];
var QUAL = { i: 0, zeit: 0, n: 0, ruhe: 0, oben: 0 };
function grafikAnwenden() {
  KLASSISCH = !G3.ok || EINST.grafik === "klassisch";
  if (KLASSISCH) DREI_D = false;
  document.body.classList.toggle("klassisch", KLASSISCH);
  QUAL.zeit = QUAL.n = 0;
  if (EINST.grafik === "auto") QUAL.i = Math.max(QUAL.i, QUAL.oben);
  UI.neuBauen();
}
function grafikStufe() { return GRAFIK[EINST.grafik] || AUTO[QUAL.i]; }
function qualitaetSchritt(vergangen) {
  if (EINST.grafik !== "auto" || KLASSISCH || zustand.eingefroren || vergangen > 200 || document.hidden) return;
  if (QUAL.ruhe > 0) { QUAL.ruhe -= vergangen; return; }                      // nach Ortswechsel und Stufenwechsel kurz warten
  QUAL.zeit += vergangen; QUAL.n++;
  if (QUAL.zeit < 900) return;
  var mittel = QUAL.zeit / QUAL.n; QUAL.zeit = QUAL.n = 0;
  if (mittel > 21.5 && QUAL.i < AUTO.length - 1) { QUAL.i += mittel > 40 && QUAL.i < AUTO.length - 2 ? 2 : 1; QUAL.ruhe = 700; }
}
// Bildpunkte der 3D-Leinwand: hoechstens doppelte Aufloesung, am Handy hoechstens ~2,2 Millionen Punkte
function weltGroesse() {
  var b = window.innerWidth, h = window.innerHeight, p = Math.min(window.devicePixelRatio || 1, 2), max = STEU.touchGeraet() ? 2.2e6 : 9e6, k = p * grafikStufe()[1];
  if (b * h * k * k > max) k = Math.sqrt(max / (b * h));
  return [b * k, h * k];
}

// Was zum Spielstand gehoert (Aufgaben, Geld, Antworten ...), steht in speicher.js standNeu und wird hier dazugelegt.
var zustand = {
  phase: "titel",   // titel | held | text | dorf | dungeon | ende
  ebene: null,
  spieler: null,
  nebel: null,
  ebenenNr: 1,
  pause: false,
  ziel: false,
  tot: false,       // Bildschirm "Gestorben"
  toetungen: 0,
  gegner: [],       // Gegner der aktuellen Ebene
  funde: [],        // Zettel und Buecher, Truhe, Altar, Aufgabenstuecke, Ambros an der Treppe
  axt: null,        // fliegende Wurfaxt (oder null)
  pfeile: [],       // Pfeile der Skelette
  traenke: [],      // Heiltranke am Boden
  muenzen: [],      // Kreuzer am Boden (haendler.js)
  popups: [],       // Schadens-/Heilzahlen
  fx: [],           // Faehigkeitseffekte (effekte.js)
  fortschritt: fortschrittLaden(),   // Stufe, Erfahrung, Fertigkeiten je Held (fortschritt.js)
  skillOffen: false, // Fertigkeitenfenster (Taste K)
  invOffen: false,  // Ausruestungsfenster (Taste I)
  buchOffen: false, // Aufgabenbuch (Taste J)
  ladenOffen: false, // Walburgas Waren
  beute: [],        // Gegenstaende am Boden (items.js)
  stufeAuf: 0,      // zaehlt Stufenaufstiege (Ton)
  nova: null,       // laufende Nova-Welle (zauber.js)
  gefahren: [],     // angekuendigte Angriffe (boss.js)
  feuer: [],        // brennendes Pech am Boden (gegner3.js)
  wuerfe: [],       // fliegende Pechtoepfe (gegner3.js)
  finsterT: 0,      // alle Lichter ducken sich (boss.js machtprobe)
  kerzen: [],       // die neun Kerzen der Kammer
  dinge: [],        // Faesser, Kisten, Kruege (dinge.js)
  wachsAn: false, weinAn: false, lichtVerbraucht: false,   // gilt fuer den laufenden Abstieg
  unten: null,             // das verlassene Gewoelbe, solange man im Dorf ist (weltMerken)
  epilog: false, endeId: "",         // Ausgang der Geschichte (enden.js)
  gestartet: false,        // Prolog gesehen: erst dann wird gespeichert (speicher.js)
  neuBestaetigt: false,    // Titelbild: 'Neues Spiel' wurde einmal angefragt
  dialog: null,     // laufender Erzaehltext (bildschirme.js)
  banner: null,     // Ortsname beim Betreten
  hinweis: "",      // Zeile "E — ..." unten
  blendeT: 0,       // Einblenden aus Schwarz (Sekunden)
  blutMs: 0,        // roter Rand nach Treffer
  hitstopMs: 0,     // Trefferpause: Simulation kurz einfrieren
  schuettelMs: 0,   // Bildwackeln nach Treffern
  eingefroren: false // Tests: rAF-Simulation pausieren (Schritt nur per SPIEL.step)
};
Object.assign(zustand, standNeu());

// ---- Tastenflanken: true nur im Schritt, in dem die Taste gedrueckt wurde ----
var FL = {}, TVORHER = {};
var FLANKEN_TASTEN = ["e", "p", "r", "q", "k", "c", "i", "j", "x", "a", "d", "v", "f", " ", "1", "2", "3", "4", "5", "6", "7", "8", "9", "w", "s", "enter", "arrowleft", "arrowright", "arrowup", "arrowdown", "escape"];
function flankenAktualisieren() {
  for (var i = 0; i < FLANKEN_TASTEN.length; i++) {
    var t = FLANKEN_TASTEN[i], jetzt = !!TASTEN[t];
    FL[t] = (jetzt && !TVORHER[t]) || !!PULS[t];         // PULS: einmal gedrueckt von Finger, Controller, Oberflaeche
    TVORHER[t] = jetzt; PULS[t] = false;
  }
}

// Alles, was in einer Ebene herumliegt, fliegt oder brennt, leeren.
function weltLeeren(z) {
  z.gegner = []; z.funde = []; z.axt = null; z.pfeile = []; z.traenke = []; z.muenzen = []; z.beute = []; z.popups = []; z.fx = [];
  z.gefahren = []; z.feuer = []; z.wuerfe = []; z.kerzen = []; z.dinge = []; z.nova = null; z.gemach = null;
  z.hitstopMs = 0; z.schuettelMs = 0; z.finsterT = 0;
}
function kampfZuruecksetzenEbene(ebeneNr) {
  weltLeeren(zustand);
  zustand.gegner = erzeugeGegner(zustand.ebene, ebeneNr, zustand.ebene.start);
  zustand.funde = erzeugeFunde(zustand.ebene, ebeneNr);
  zustand.dinge = dingeErzeugen(zustand.ebene);
  if (ebeneNr === 1 && !zustand.zauber.nova) {           // Archivwaechter, bis das Buch geborgen ist
    var wt = erzeugeWaechter(zustand.ebene);
    if (wt) zustand.gegner.push(wt);
  }
  zustand.banner = { titel: EBENEN_NAMEN[ebeneNr - 1][0], sub: EBENEN_NAMEN[ebeneNr - 1][1], t: 4.2, dauer: 4.2,
                     ziel: zustand.ebene.schloss && treppeGesperrt(zustand.ebene) ? "Das Gitter vor der Treppe ist zu. Irgendwo liegt der Schlüssel." : null };
  zustand.blendeT = 0.7; zustand.untertitel = null;
  stimmungNeu(zustand);                                  // Geraeusche, Stimmen (stimmung.js)
}

// Zwei Dinge zum Lesen je Ebene (geschichte.js FUNDE), in verschiedenen Raeumen, weder am Start noch an der Treppe. Gelesenes kommt nicht wieder.
function erzeugeFunde(ebene, ebeneNr) {
  var kandidaten = [];
  for (var i = 0; i < ebene.raeume.length; i++) {
    var r = ebene.raeume[i], cx = r.cx, cy = r.cy;
    if ((cx === ebene.start.x && cy === ebene.start.y) || (Math.abs(cx - ebene.treppe.x) < 3 && Math.abs(cy - ebene.treppe.y) < 3)) continue;
    if (begehbar(ebene, cx, cy) && (r.typ === "normal" || r.typ === "zelle" || r.typ === "horde")) kandidaten.push(r);   // Raeume mit eigener Rolle bleiben frei
  }
  var funde = [], vorrat = FUNDE[ebeneNr - 1].filter(function (f) { return !kennt("f_" + f.id); });
  for (var k = 0; k < 2 && vorrat.length && kandidaten.length; k++) {
    var raum = kandidaten.splice(zufall(0, kandidaten.length - 1), 1)[0];
    var was = vorrat.splice(zufall(0, vorrat.length - 1), 1)[0];
    funde.push({ x: (raum.cx + 0.5) * KACHEL, y: (raum.cy + 0.5) * KACHEL, text: was.seiten, id: was.id, form: was.form, hinweis: was.hinweis, gelesen: false });
  }
  funde = funde.concat(raumFunde(ebene));                // Schluessel, Truhe, Altar (raeume.js)
  if (ebeneNr === 1) funde = funde.concat(kammerErzeugen(ebene, HELD));               // sein Zimmer, der Raum dahinter, der Keller (kammer.js)
  funde = funde.concat(klopfStelle(ebene, ebeneNr, funde));                           // unter dem Haus der Thalers (orte2.js)
  funde = funde.concat(ebene.ortFunde || []);                                         // was man in den besonderen Raeumen ansehen kann (orte.js)
  funde = funde.concat(aufgabenFunde(ebene, ebeneNr, funde));                         // was fuer Nebenaufgaben hier liegt (aufgaben.js)
  if (ebeneNr <= EBENEN_MAX) {                           // Ambros steht neben der Treppe (Begegnung oder, nach dem Angriff, Kampf)
    var t = ebene.treppe, cand = [[-1, 0], [1, 0], [0, -1], [0, 1]];
    for (var c = 0; c < cand.length; c++) {
      if (!begehbar(ebene, t.x + cand[c][0], t.y + cand[c][1])) continue;
      var af = { x: (t.x + 0.5 + cand[c][0]) * KACHEL, y: (t.y + 0.5 + cand[c][1]) * KACHEL, art: "ambros",
                 stufe: ebeneNr, gelesen: false };
      if (zustand.verfolgung) af.flucht = true;
      funde.push(af);
      break;
    }
  }
  return funde;
}

// ---- Uebergaenge ------------------------------------------------------------
function insTitel() {
  zustand.phase = "titel"; zustand.dialog = null; zustand.hinweis = ""; DREI_D = false;
  zustand.pause = zustand.skillOffen = zustand.invOffen = zustand.ladenOffen = zustand.buchOffen = zustand.tot = zustand.epilog = false;
}

// Der Rueckweg: Wer aus einem Gewoelbe ins Dorf hinaufgeht, findet es danach genau so vor, wie er es verlassen hat (zustand.unten: Mauern,
// Tueren, Gegner, Beute, die eigene Stelle). Das haelt, solange das Spiel laeuft; nach einem Tod oder Neustart wird die Ebene neu gebaut, aber
// zustand.zuletzt weiss noch, welche es war (Spielstand). Gewaehlt wird am Tor der Abtei (dorf.js abstiegWaehlen).
var WELT_FELDER = ["ebene", "nebel", "ebenenNr", "gegner", "funde", "traenke", "muenzen", "beute", "dinge", "gemach", "toetungen", "lichtVerbraucht", "wachsAn", "weinAn", "beweiseAlt", "stimmung"];
function weltMerken(z) {
  var w = { x: z.spieler.x, y: z.spieler.y, blick: z.spieler.blick }; alleBeruhigen(z);
  WELT_FELDER.forEach(function (k) { w[k] = z[k]; });
  return w;
}
function weltHolen(z) {
  var w = z.unten, wachs = z.wachs, wein = z.wein; if (!w) return;
  ZOOM = ZOOM_DUNGEON; weltLeeren(z); z.unten = null; z.phase = "dungeon";
  WELT_FELDER.forEach(function (k) { z[k] = w[k]; });
  z.wachsAn = w.wachsAn || wachs; z.weinAn = w.weinAn || wein; z.wachs = z.wein = false;
  z.spieler = neuerSpieler({ x: 0, y: 0 }); z.spieler.x = w.x; z.spieler.y = w.y; z.spieler.blick = w.blick; z.spieler.unverw = 1.2;
  z.pause = z.ziel = z.tot = z.epilog = false; z.dialog = null; z.blutMs = 0; z.untertitel = null;
  // was sich oben inzwischen geaendert hat: neue Aufgaben, der Pfarrer auf der Flucht
  z.funde = z.funde.concat(aufgabenFunde(z.ebene, z.ebenenNr, z.funde).filter(function (f) { return !z.funde.some(function (g) { return g.art === "aufgabe" && g.sorte === f.sorte; }); }));
  z.funde.forEach(function (f) { if (f.art === "ambros" && z.verfolgung && !f.flucht) { f.flucht = true; f.gelesen = false; } });
  z.banner = { titel: EBENEN_NAMEN[z.ebenenNr - 1][0], sub: rueckkehrEreignis(z) ? "Fast alles ist noch so, wie du es verlassen hast." : "Alles ist noch so, wie du es verlassen hast.", t: 4.2, dauer: 4.2 };      // hallen.js
  z.blendeT = 0.7; spielSpeichern();
}

function insDorf() {
  if (!DORF) DORF = baueDorf();
  var von = zustand; if (von.phase === "dungeon") { von.zuletzt = von.ebenenNr; von.unten = von.tot || von.ziel || von.ebene.kammer ? null : weltMerken(von); if (kennt("suppe_ja") || kennt("suppe_nein")) merken("suppe_spaeter"); } else von.unten = null;
  if (zustand.phase === "ende") delete zustand.bekannt.kammer;      // nach einem Ausgang geht es vor den letzten Abstieg zurueck: Ambros kennt einen noch nicht
  ZOOM = ZOOM_DORF;
  DREI_D = false;                     // Dorf ist immer 2D: Steuerung nach Tod/Respawn korrekt (Bugfix)
  zustand.phase = "dorf"; zustand.ebene = DORF; zustand.ebenenNr = 1;
  zustand.wachsAn = zustand.weinAn = zustand.epilog = false;
  zustand.spieler = neuerSpieler(DORF.start);
  weltLeeren(zustand);
  zustand.pause = false; zustand.ziel = false; zustand.tot = false;
  zustand.dialog = null; zustand.hinweis = ""; zustand.blutMs = 0;
  zustand.banner = { titel: "HOLLENFURT", sub: hausNeu() ? (kennt("besuch") ? "Aus deinem Kamin kommt Rauch." : "In deinem Haus brennt Licht. Du hast keins angemacht.") : "Eine Woche nach dem Martinstag", t: 4.2, dauer: 4.2 };
  zustand.blendeT = 0.7;
  zustand.gestartet = true;
  spielSpeichern();                                     // Ankunft im Dorf: Checkpoint (speicher.js)
}

// Abstieg vom Tor der Abtei; nr = Ebene (mit der Winde auch tiefer als 1).
function neuesSpiel(nr) {
  var z = zustand;
  ZOOM = ZOOM_DUNGEON;
  z.phase = "dungeon"; z.unten = null;
  z.ebenenNr = Math.max(1, Math.min(EBENEN_MAX, nr || 1));
  z.wachsAn = z.wachs; z.weinAn = z.wein; z.wachs = z.wein = false;      // Walburgas Waren wirken einen Abstieg lang
  z.lichtVerbraucht = false; z.auslage = null; z.tiefste = Math.max(z.tiefste, z.ebenenNr);
  z.ebene = neueEbene(z.ebenenNr);
  z.spieler = neuerSpieler(z.ebene.start);
  z.nebel = neuerNebel();
  z.pause = z.ziel = z.tot = z.epilog = false;
  z.dialog = null;
  z.toetungen = 0;
  z.blutMs = 0;
  z.beweiseAlt = Object.assign({}, z.beweise || {});   // was frueher gesehen wurde, zaehlt in diesem Abstieg nicht (ambros.js)
  kampfZuruecksetzenEbene(z.ebenenNr);
  spielSpeichern();
}

function neueHeldenwahl() {
  Object.assign(zustand, standNeu());
  zustand.phase = "held"; HELD_AUSWAHL = HELD; zustand.gestartet = false; zustand.unten = null; zustand.neuBestaetigt = false;
}

// Die Kammer der Kerzen: runder Saal, Ambros wartet, neun Kerzen im Ring. Kampf beginnt sofort.
function betreteKammer() {
  var z = zustand;
  z.phase = "dungeon"; ZOOM = ZOOM_KAMMER; z.ziel = false; z.tot = false; z.pause = false;
  z.ebene = baueKammer();
  z.spieler = neuerSpieler(z.ebene.start); z.spieler.licht += 140;
  z.nebel = neuerNebel();
  for (var y = 0; y < RASTER; y++) for (var x = 0; x < RASTER; x++) if (z.ebene.feld[y][x] === 1) z.nebel[y][x] = true;
  weltLeeren(z);
  z.gegner = [erzeugeBoss(25.5 * KACHEL, 22.5 * KACHEL)];
  for (var i = 0; i < 9; i++) {
    var a = i / 9 * 6.2832 + 1.5708;
    z.kerzen.push({ x: (25 + Math.cos(a) * 8.9) * KACHEL, y: (25 + Math.sin(a) * 8.9) * KACHEL, nr: i, mein: i === 0, stufe: 1 });
  }
  z.banner = { titel: KAMMER_NAME[0], sub: KAMMER_NAME[1], t: 4.2, dauer: 4.2 };
  z.blendeT = 0.7;
  if (z.verfolgung) {                                  // er kommt schon gezeichnet an: gleich in der zweiten Stufe
    var bz = bossVon(z); bz.leben = bossDrittel(bz, 1); bz.stufe = 2; bz.mindest = bossDrittel(bz, 2); bz.radius = 18;
    for (var kk = 0; kk < z.kerzen.length; kk++) z.kerzen[kk].stufe = 2;
  }
  bossStart(z);
}

// E auf der Treppe: eine Ebene hinab. Unten der Saal mit Ambros: erst Gespraech, dann Kampf.
function treppeBenutzen() {
  if (zustand.ziel) return;
  if (zustand.ebenenNr >= EBENEN_MAX) {
    zustand.phase = "text";
    var kurz = kennt("kammer");
    dialogStart(zustand.verfolgung ? kammerVorVerfolgt(HELD) : kammerVor(HELD), "kammer", betreteKammer);
    zustand.dialog.ab = kurz ? 0 : Math.max(0, zustand.dialog.seiten.findIndex(function (s) { return s.neu; })); merken("kammer");   // ab dieser Seite ist Ambros im Bild (gl_welt.js vorDemKampf)
    return;
  }
  zustand.ebenenNr++;
  zustand.tiefste = Math.max(zustand.tiefste, zustand.ebenenNr);
  zustand.ebene = neueEbene(zustand.ebenenNr);
  zustand.spieler = neuerSpieler(zustand.ebene.start);
  zustand.nebel = neuerNebel();
  kampfZuruecksetzenEbene(zustand.ebenenNr);
  spielSpeichern();                                     // jeder Abstieg ist ein Checkpoint
}

// Vom Tor gleich wieder zu ihm hinunter, wenn man schon einmal vor ihm gestanden ist (dorf.js abstiegWaehlen).
function zurKammer() {
  var z = zustand;
  z.wachsAn = z.wachs; z.weinAn = z.wein; z.wachs = z.wein = false; z.lichtVerbraucht = false; z.unten = null;
  z.ebenenNr = EBENEN_MAX; treppeBenutzen();
}

// ---- Ein Simulationsschritt (fixe Zeitspanne SCHRITT Sekunden) ---------------
function dungeonSchritt() {
  var z = zustand, sp = z.spieler;
  if (FL.r) { insDorf(); return; }
  if (z.ziel) return;

  // Fundstueck in Reichweite?
  var fund = null, fundAbstand = 40 * 40;                 // der naechste in Reichweite gewinnt
  for (var i = 0; i < z.funde.length; i++) {
    if (z.funde[i].art === "ambros" && z.funde[i].gelesen) continue;   // gesprochen: Treppe wieder frei
    if (z.funde[i].art === "teppich" || (z.funde[i].geheim && !(z.ebene.geheim && z.ebene.geheim.innen))) continue;       // Schmuck, nicht ansprechbar
    if (z.funde[i].verbraucht) continue;                               // Schluessel genommen, Truhe offen, Altar benutzt (raeume.js)
    var dx = z.funde[i].x - sp.x, dy = z.funde[i].y - sp.y;
    if (dx * dx + dy * dy < fundAbstand) { fundAbstand = dx * dx + dy * dy; fund = z.funde[i]; }
  }
  // Tueren (tueren.js): Ungelesenes geht vor. Steht man aber naeher an einer geschlossenen Holztuer, geht zuerst die auf (an den Eisentueren haengt mit Absicht etwas).
  var tuer = tuerNah(z, sp), frisch = fund && !(fund.gelesen && fund.art !== "kammer");
  if (tuer && (frisch ? tuerZu(tuer) && !tuer.eisen && Math.hypot(tuerX(tuer) - sp.x, tuerY(tuer) - sp.y) < Math.sqrt(fundAbstand) : tuerZu(tuer) || !fund)) fund = null; else tuer = null;
  if (fund && (fund.art === "schluessel" || fund.art === "truhe" || fund.art === "altar")) z.hinweis = raumHinweis(z, fund);
  else if (tuer) z.hinweis = tuerHinweis(z, tuer);
  else if (fund) z.hinweis = fund.art === "ort" ? "E  —  " + fund.hinweis : fund.art === "kammer" ? kammerHinweis(z, fund) : "E  —  " + (fund.art === "ambros" ? (fund.flucht ? "Ihm entgegentreten" : (fund.stufe >= 4 ? "Vor ihn hintreten" : "Hochwürden ansprechen")) :
    (fund.art === "zauber" ? "Das Buch aufheben" : (fund.art === "aufgabe" ? AUFGABEN[fund.sorte].hinweis : fund.hinweis)));
  else if (sp.aufTreppe && treppeGesperrt(z.ebene)) z.hinweis = "Das Gitter ist zu. In einem der Räume liegt der Schlüssel.";
  else if (sp.aufTreppe) z.hinweis = z.ebenenNr >= EBENEN_MAX ? "E  —  Hinunter in die Kammer" : "E  —  Hinab";
  else z.hinweis = "";
  if (FL.e) {
    if (tuer) { tuerNutzen(z, tuer); return; }
    if (fund && fund.art === "ort") { fund.tun(z, fund); return; }
    if (fund && (fund.art === "schluessel" || fund.art === "truhe" || fund.art === "altar")) { raumNutzen(z, fund); return; }
    if (fund && fund.art === "aufgabe") { dialogStart(aufgabenText(fund.sorte), null, null); return; }
    if (fund) {
      fund.gelesen = true;
      if (fund.id) merken("f_" + fund.id);
      if (fund.art === "kammer") kammerGesehen(z, fund);
      if (fund.art === "ambros") {                                      // erst das Wort, dann zeigt er, was er kann, oder es kommt zum Kampf (boss.js)
        dialogStart(fund.flucht ? verfolgerVor(fund.stufe, HELD) : begegnungSeiten(fund.stufe, HELD), null, function () { (fund.flucht ? verfolgerStart : machtprobe)(z, fund); });
        merken((fund.flucht ? "jagd" : "treppe") + fund.stufe);
        return;
      }
      dialogStart(fund.art === "kammer" ? kammerSeiten(z, fund) : fund.text, null,
                  fund.art === "zauber" ? function () { zauberLernen(z, fund); } : (fund.art === "kammer" ? kammerFertig(z, fund) : null));
      return;
    }
    if (sp.aufTreppe && treppeGesperrt(z.ebene)) { popup(z, sp.x, sp.y - 40, "Verschlossen", "#c88a8a"); sfx("hurt"); return; }
    if (sp.aufTreppe) { treppeBenutzen(); return; }
    trinkFall(sp, z, true);                              // sonst: Trank in der Naehe trinken oder einstecken
  }
  if (FL.q) trinkFall(sp, z);                            // Q trinkt auch vom Gurt (haendler.js)
  if (FL.v && !z.dialog) dreiDUmschalten();            // von oben <-> Ich-Perspektive
  for (var nr = 1; nr <= 9; nr++) if (FL[String(nr)]) skillWaehlePerTaste(z, nr);     // Ziffer = Platz in skillRoster (Wurf, Nova, Klassenfaehigkeiten)

  spielerSchritt(sp, z.ebene, SCHRITT);
  kampfSchritt(sp, z.ebene, z, SCHRITT);
  novaSchritt(z, sp, z.ebene, SCHRITT);
  gegnerSchritt(z, z.ebene, SCHRITT);
  tuerenSchritt(z, SCHRITT); orteSchritt(z, SCHRITT); gaengeSchritt(z, SCHRITT); orte2Schritt(z, SCHRITT); kellerSchritt(z, SCHRITT); stimmungSchritt(z, SCHRITT);      // tueren.js, orte.js, kammer.js, stimmung.js
  if (z.untertitel && (z.untertitel.t -= SCHRITT) <= 0) z.untertitel = null;
  dingeSchritt(z, sp);                                   // Faesser und Kruege (dinge.js)
  beuteSchritt(z, sp);                                   // Gegenstaende aufheben (itemgrafik.js)
  muenzenSchritt(z, sp, SCHRITT);                        // Kreuzer einsammeln (haendler.js)
  nebelAktualisieren(z.nebel, sp);
  bossWeltSchritt(z, SCHRITT);
}

function schritt() {
  var z = zustand;
  // Trefferpause: 40 ms lang gefriert die Welt.
  if (z.hitstopMs > 0) {
    z.hitstopMs -= SCHRITT_MS;
    if (z.schuettelMs > 0) z.schuettelMs -= SCHRITT_MS;
    return;
  }
  if (z.schuettelMs > 0) z.schuettelMs -= SCHRITT_MS;
  if (z.blutMs > 0) z.blutMs -= SCHRITT_MS;
  flankenAktualisieren();
  if (z.phase !== "dungeon") PULS.rmb = false;
  if (FL.f) LEISTUNG.an = !LEISTUNG.an;                      // F: Bildraten-Anzeige (leistung.js)
  if (UI.schritt(z)) return;                                 // Menue oder Gespraech offen: die Welt steht (oberflaeche.js)
  if (z.phase === "dorf") { if (dorfSchritt(z, SCHRITT, FL)) neuesSpiel(); }
  else if (z.phase === "dungeon") dungeonSchritt();
}

// Klassische 2D-Ansicht: nur die Welt; Anzeigen und Menues liegen als HTML darueber.
function zeichnenKlassisch() {
  var b = LOG_BREITE, h = LOG_HOEHE, z = zustand, d = z.dialog, dpr = Math.min(window.devicePixelRatio || 1, 2);
  if (canvas.width !== b * dpr) { canvas.width = b * dpr; canvas.height = h * dpr; }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ANIM = performance.now() / 1000;
  if (z.epilog && (z.phase === "text" || z.phase === "ende")) zeichneEpilog(ctx, b, h, z);
  else if (z.phase === "text" && d && d.kulisse === "kammer") zeichneKammer(ctx, b, h, d.i >= (d.ab || 0) ? 1 : 0);
  else if (z.phase === "dorf") zeichneDorf(ctx, b, h, z);
  else if (z.phase === "dungeon") {
    var cam = kamera(b, h, z.spieler);
    zeichne(ctx, b, h, z.ebene, z.spieler, z.nebel, z);
    ctx.save(); ctx.scale(ZOOM, ZOOM); zeichneKampf(ctx, cam.x, cam.y, z); ctx.restore();
    if (z.blutMs > 0) { ctx.fillStyle = "rgba(160,10,10," + Math.min(0.3, z.blutMs / 320 * 0.3) + ")"; ctx.fillRect(0, 0, b, h); }
  } else {
    zeichneNachtbild(ctx, b, h, z.phase === "held" ? 0.6 : 0);
    if (z.phase === "held") for (var i = 0; i < 3; i++) {
      ctx.save(); ctx.globalAlpha = i === HELD_AUSWAHL ? 1 : 0.5; ctx.translate(b / 2 + (i - 1) * 250, 380); ctx.scale(5, 5);
      heldZeichnen(ctx, 0, 0, { blick: Math.PI / 2 - 0.3, geht: false, gehT: 0, schlagAktiv: 0, kombo: 0, dodgeT: 0 }, HELDEN[i]); ctx.restore();
    }
  }
  if (z.blendeT > 0 && (z.phase === "dorf" || z.phase === "dungeon")) { ctx.fillStyle = "rgba(0,0,0," + Math.min(1, z.blendeT / 0.7) + ")"; ctx.fillRect(0, 0, b, h); }
}
function zeichnen(dt) {
  if (!KLASSISCH) { var g = weltGroesse(); G3.stufe = grafikStufe()[0]; G3.naehe = window.innerHeight < 520 ? 0.86 : 1; if (!G3.bild(zustand, dt, g[0], g[1])) grafikAnwenden(); }
  if (KLASSISCH) zeichnenKlassisch();
  UI.bild(zustand, dt);
}

// Hauptschleife: feste Teilschritte, ein Bild je Durchlauf.
var letzterZeitpunkt = 0;
var BILD_MIN_MS = STEU.touchGeraet() ? 12 : 6.5;   // Handy hoechstens ~60-80 Bilder/s (Akku), PC bis ~144
function rahmen(zeitpunkt) {
  if (!letzterZeitpunkt) letzterZeitpunkt = zeitpunkt;
  if (zeitpunkt - letzterZeitpunkt < BILD_MIN_MS && !zustand.eingefroren) { requestAnimationFrame(rahmen); return; }
  var vergangen = zeitpunkt - letzterZeitpunkt;
  letzterZeitpunkt = zeitpunkt;
  if (vergangen > 250) vergangen = 250;   // Tab-Wechsler nicht nachholen
  // Einblendung und Banner laufen in Echtzeit (auch bei eingefrorener Simulation in Tests)
  if (zustand.blendeT > 0) zustand.blendeT -= vergangen / 1000;
  if (zustand.banner && zustand.banner.t > 0) zustand.banner.t -= vergangen / 1000;
  // Schritte folgen der ECHTEN Bilddauer: bei 60 Hz ein Schritt je Bild, bei 144 Hz ein kurzer Schritt je Bild,
  // bei Einbruechen mehrere. Mit festem 60-Hz-Takt wechselten auf 75/120/144/165-Hz-Schirmen Bilder mit 0 und 1 Schritt
  // (die Figur ruckelte, obwohl die Bildrate stimmte). Tests schalten per SPIEL.step mit dem festen Takt.
  STEU.takt(zustand, vergangen / 1000);              // Controller lesen (steuerung.js)
  var schritte = 0;
  if (!zustand.eingefroren) {
    var dtMs = Math.min(vergangen, 100);
    schritte = Math.max(1, Math.ceil(dtMs / (SCHRITT_BASIS_MS * 1.05)));
    SCHRITT_MS = dtMs / schritte; SCHRITT = SCHRITT_MS / 1000;
    for (var si = 0; si < schritte; si++) schritt();
    SCHRITT_MS = SCHRITT_BASIS_MS; SCHRITT = SCHRITT_BASIS_MS / 1000;
  }
  var zt0 = performance.now();
  zeichnen(vergangen / 1000);
  leistungMessen(vergangen, performance.now() - zt0, schritte); zeichneLeistung();
  qualitaetSchritt(vergangen);
  STEU.fuehlen(zustand);                             // Vibration bei Treffern
  if (window.klangUpdate) klangUpdate(zustand);   // Musik und Effekte (klang.js)
  requestAnimationFrame(rahmen);
}

// ---- Debug-Schnittstelle fuer Tests (Schritt fuer Schritt steuerbar) ----
window.SPIEL = {
  get zustand() { return zustand; },
  step: function (n) { for (var i = 0; i < (n || 1); i++) schritt(); },
  tasten: function (t) { return TASTEN[t]; },
  setTaste: function (t, an) { if (an) TASTEN[t] = true; else delete TASTEN[t]; },
  setMaus: function (x, y) { MAUS.x = x; MAUS.y = y; MAUS.u = x / BILD_B; MAUS.v = y / BILD_H; },
  angriff: function (an) { STEU.angriff = !!an; },     // Angriff halten oder loslassen
  puls: function (t) { STEU.druecke(t); },             // eine Taste genau einmal druecken ("e", "rmb" = Faehigkeit ...)
  gegnerAnzahl: function () { return zustand.gegner.length; },
  neu: function (nr) { neuesSpiel(nr); },    // direkt in den Dungeon, Ebene 1 (oder nr)
  kammer: function () { betreteKammer(); },
  dorf: function () { insDorf(); },
  held: function (i) { HELD = i; },
  rad: function () { zauberWechseln(zustand); },
  xp: function (n) { xpGeben(zustand, n, undefined, undefined); },          // Tests: Erfahrung vergeben
  fortschrittLoeschen: function () { zustand.fortschritt = [fortschrittNeu(), fortschrittNeu(), fortschrittNeu()]; fortschrittSpeichern(); },
  nova: function () { zustand.zauber.nova = true; zustand.zauber.gewaehlt = "nova"; if (zustand.spieler && zustand.spieler.skills) zustand.spieler.skills.gewaehlt = "nova"; },   // Tests: Zauber freischalten
  treppe: function () { treppeBenutzen(); },
  d3: function () { dreiDUmschalten(); },          // von oben <-> Ich-Perspektive
  ist3D: function () { return !!DREI_D; }
};

document.addEventListener("pointerlockchange", function () { if (!document.pointerLockElement && DREI_D && !UI.offen()) UI.pauseAuf(); });   // Esc gibt den Zeiger frei: gleich Pause
STEU.start(); UI.start();
G3.weltStart(); grafikAnwenden();
neuesSpiel();          // Objekte anlegen (Tests und Titelbild brauchen einen Spieler)
Object.assign(zustand, standNeu());
insTitel();
requestAnimationFrame(rahmen);
