// speicher.js — Spielstand speichern und laden (ein Platz im Browserspeicher, localStorage).
//
// Gespeichert wird der GESCHICHTLICHE Stand, nicht der Ort im Dungeon: gewaehlter Held, Zauberbuch,
// Ersatzschluessel, in Ambros' Raeumen Gesehenes, Konfrontationen, Antworten, Tode, Nebenaufgaben (aufgaben.js),
// Geld, Traenke am Gurt, Kerben und Walburgas Auslage (haendler.js).
// (Stufe und Fertigkeiten je Held speichert fortschritt.js ohnehin laufend.)
// Der Dungeon wuerfelt sich bei jedem Abstieg neu und ein Tod fuehrt ins Dorf; Laden beginnt daher im Dorf.
//
// Automatisch gespeichert wird bei: Ankunft im Dorf, jedem Abstieg, Zauberbuch, Schluessel, Gesehenem,
// Konfrontation. Auf dem Titelbild: Knopf oder C = Weiterspielen, 1-3 = Stand dieses Helden (oberflaeche.js).
// Pro Held ein eigener Platz: Schluessel SPEICHER_STAND + "_" + Heldennummer (seit 18.10.).
// Ein aelterer Einzelstand (Schluessel SPEICHER_STAND) wird beim ersten Lesen in den Platz seines Helden verschoben.
// Kein Modul; globale Funktionen. Setzt spiel.js (zustand), held.js (HELD), aufgaben.js, haendler.js voraus.

var SPEICHER_STAND = "zehnte_spielstand";
var LETZTE_ZEIT = 0;                                      // streng steigend: "zuletzt gespeichert" auch bei Speichern im selben Millisekunden-Takt
function platzSchluessel(h) { return SPEICHER_STAND + "_" + h; }
function altstandVerschieben() {                         // einmalig: Einzelstand -> Platz seines Helden
  try {
    var alt = localStorage.getItem(SPEICHER_STAND);
    if (!alt) return;
    var r = JSON.parse(alt);
    if (r && typeof r.held === "number" && r.held >= 0 && r.held < HELDEN.length && !localStorage.getItem(platzSchluessel(r.held)))
      localStorage.setItem(platzSchluessel(r.held), alt);
    localStorage.removeItem(SPEICHER_STAND);
  } catch (e) {}
}
var SPEICHER_VERSION = 1;
var GUELTIGE_FLAGS = ["drohen", "fragen", "schweigen", "konfrontieren"];
var ALTE_BEWEISE = { riemen: "mantel", g_bank: "g_briefe", g_wanne: "g_spiegel" };     // Gegenstaende, die in aelteren Staenden anders hiessen

// Was zu EINEM Spiel gehoert, auf Anfang (neue Heldenwahl, und als Grundlage beim Laden).
function standNeu() {
  return { tode: 0, wahlen: [], ambrosGesprochen: false, zauber: { nova: false, gewaehlt: "axt" }, schluessel: false, bertaVersuche: 0,
           beweise: {}, konfrontiert: 0, verfolgung: false, aufgaben: {}, bekannt: {}, lichter: [], tiefste: 0, zuletzt: 0,
           geld: 0, kerben: 0, gurt: 0, wachs: false, wein: false, auslage: null, lohnOffen: [],
           kraeuter: {}, sude: {} };                          // Afra (verbessern.js): kraeuter[Ebene] = "da" oder "weg", sude = wie oft welcher Sud
}
var STAND_FELDER = Object.keys(standNeu());

function spielSpeichern() {
  var z = zustand;
  if (!z || !z.gestartet) return false;                    // erst nach dem Prolog; Test-Aufbauten speichern nichts
  var daten = { v: SPEICHER_VERSION, zeit: (LETZTE_ZEIT = Math.max(Date.now(), LETZTE_ZEIT + 1)), held: HELD };
  STAND_FELDER.forEach(function (k) { daten[k] = z[k]; });
  try { localStorage.setItem(platzSchluessel(HELD), JSON.stringify(daten)); }
  catch (e) { z.speicherFehler = true; return false; }     // Speicher voll oder gesperrt: Spiel laeuft weiter
  z.speicherFehler = false; z.gespeichertAm = performance.now();
  return true;
}

// Liest und prueft den Stand EINES Helden (h) oder, ohne Angabe, den zuletzt gespeicherten.
// Gibt ein bereinigtes Objekt zurueck oder null (fehlt, kaputt, falsche Version).
function spielstandLesen(h) {
  if (h === undefined) {
    var neu = null;
    for (var i = 0; i < HELDEN.length; i++) { var s = spielstandLesen(i); if (s && (!neu || s.zeit > neu.zeit)) neu = s; }
    return neu;
  }
  altstandVerschieben();
  var roh;
  try { roh = JSON.parse(localStorage.getItem(platzSchluessel(h))); } catch (e) { return null; }
  if (!roh || typeof roh !== "object" || roh.v !== SPEICHER_VERSION) return null;
  if (roh.held !== h) return null;
  function zahl(x, max) { return typeof x === "number" && isFinite(x) ? Math.max(0, Math.min(max, Math.floor(x))) : 0; }
  function liste(x) { return Array.isArray(x) ? x : []; }
  function objekt(x) { return x && typeof x === "object" && !Array.isArray(x) ? x : {}; }
  var r = standNeu(), erlaubt = KAMMER_DINGE_OBEN.concat(KAMMER_DINGE_GEHEIM, KAMMER_DINGE_KELLER), b = objekt(roh.beweise), zb = objekt(roh.zauber), a = objekt(roh.aufgaben);
  r.held = roh.held; r.zeit = typeof roh.zeit === "number" ? roh.zeit : 0; r.tode = zahl(roh.tode, 9999);
  r.wahlen = liste(roh.wahlen).filter(function (w) { return GUELTIGE_FLAGS.indexOf(w) >= 0; }).slice(0, 50);
  r.ambrosGesprochen = roh.ambrosGesprochen === true; r.verfolgung = roh.verfolgung === true; r.schluessel = roh.schluessel === true;
  r.zauber = { nova: zb.nova === true, gewaehlt: zb.nova === true && zb.gewaehlt === "nova" ? "nova" : "axt" };
  r.bertaVersuche = zahl(roh.bertaVersuche, 999); r.konfrontiert = zahl(roh.konfrontiert, 999);
  for (var k in b) { var neu2 = ALTE_BEWEISE[k] || k; if (b[k] === true && erlaubt.indexOf(neu2) >= 0) r.beweise[neu2] = true; }
  AUFGABEN_FOLGE.forEach(function (id) { if (AUFGABEN_STAENDE.indexOf(a[id]) >= 0) r.aufgaben[id] = a[id]; });
  if (r.schluessel && !r.aufgaben.berta) r.aufgaben.berta = r.beweise.g_schrank ? "fund" : "offen";      // Staende aus der Zeit vor den Nebenaufgaben
  Object.keys(objekt(roh.bekannt)).slice(0, 240).forEach(function (n) { if (/^[a-z0-9_]{2,20}$/.test(n) && roh.bekannt[n] === true) r.bekannt[n] = true; });
  r.lichter = liste(roh.lichter).filter(function (n, i, l) { return n >= 1 && n <= EBENEN_MAX && n === Math.floor(n) && l.indexOf(n) === i; });
  r.tiefste = zahl(roh.tiefste, EBENEN_MAX); r.zuletzt = zahl(roh.zuletzt === undefined ? r.tiefste : roh.zuletzt, r.tiefste);      // aeltere Staende: die tiefste erreichte Ebene
  r.geld = zahl(roh.geld, 9999); r.kerben = zahl(roh.kerben, KERBEN_MAX);
  r.gurt = zahl(roh.gurt, r.aufgaben.kraxe === "fertig" ? GURT_GROSS : GURT_PLAETZE); r.wachs = roh.wachs === true; r.wein = roh.wein === true;
  r.auslage = Array.isArray(roh.auslage) ? roh.auslage.slice(0, AUSLAGE).map(itemPruefen).filter(Boolean) : null;
  r.lohnOffen = liste(roh.lohnOffen).slice(0, 6).map(itemPruefen).filter(Boolean);
  var kr = objekt(roh.kraeuter), su = objekt(roh.sude); for (var n = 1; n <= EBENEN_MAX; n++) if (kr[n] === "da" || kr[n] === "weg") r.kraeuter[n] = kr[n]; ["leben", "ausdauer", "trank"].forEach(function (w) { if (zahl(su[w], EBENEN_MAX)) r.sude[w] = zahl(su[w], EBENEN_MAX); });
  return r;
}

// Kurzinfo { held, name, stufe, tode, zeit } zu einem Stand (oder zum zuletzt gespeicherten) oder null.
function spielstandInfo(h) {
  var s = spielstandLesen(h);
  if (!s) return null;
  var f = zustand.fortschritt && zustand.fortschritt[s.held];
  return { held: s.held, name: HELDEN[s.held].name, stufe: f ? f.stufe : 1, tode: s.tode, zeit: s.zeit };
}
function spielstandPlaetze() { return HELDEN.map(function (H, i) { return spielstandInfo(i); }); }

// Stand eines Helden laden (h) oder den zuletzt gespeicherten; weiter im Dorf. true, wenn es geklappt hat.
function spielLaden(h) {
  var s = spielstandLesen(h);
  if (!s) return false;
  var z = zustand;
  HELD = s.held; HELD_AUSWAHL = s.held;
  STAND_FELDER.forEach(function (k) { z[k] = s[k]; });
  z.neuBestaetigt = false; z.gestartet = true; z.dialog = null; z.skillOffen = z.invOffen = z.ladenOffen = z.buchOffen = false;
  insDorf();
  return true;
}

function spielstandLoeschen(h) {
  try { if (h === undefined) { for (var i = 0; i < HELDEN.length; i++) localStorage.removeItem(platzSchluessel(i)); localStorage.removeItem(SPEICHER_STAND); } else localStorage.removeItem(platzSchluessel(h)); } catch (e) {}
}
