// bildschirme.js — Erzaehltext: eine Seitenfolge mit Schreibmaschine (dialogStart/dialogSchritt).
//   zustand.dialog = { seiten:[{wer,text,wahl?,tun?,teile?}], i, n (sichtbare Zeichen), kulisse, fertig }
// kulisse = "prolog" | "kammer" -> Vollbild; null -> Kasten ueber dem Spielbild. Anzeige: oberflaeche.js.
//
// Eine Seite darf tun haben: laeuft genau einmal, wenn die Seite aufgeschlagen wird (geschichte.js mitTun).
// Eine Antwort (wahl) ist { text, antwort: Seiten oder Funktion, ... } und kann ausserdem haben:
//   flag    merkt sich die Haltung gegenueber Ambros       tun     laeuft sofort
//   fertig  laeuft nach dem Gespraech, zusaetzlich          statt   laeuft nach dem Gespraech anstelle des Vorgesehenen
//   schluss die noch folgenden Seiten entfallen
// Eine leere Antwort am Ende schliesst das Gespraech.
//
// Geschrieben wird in kurzen Seiten, gezeigt in grossen: seitenBuendeln legt zusammen, was gemeinsam ins Fenster passt (teile). So muss
// niemand alle zwei Saetze weitertippen. Eine neue Seite beginnt vor allem, wo etwas geschieht (tun), nach einer Frage und bei neu: true.

var TEXT_TEMPO = 110;  // Zeichen pro Sekunde
function seitePlatz() { var h = window.innerHeight; return h < 400 ? 400 : (h < 560 ? 480 : 560); }      // so viele Zeichen passen auf eine Seite
var WAHL_PLATZ = 62;   // so viele Zeichen weniger je Antwort, die darunter steht

function seiteAus(teile) {                                                  // mehrere kurze Seiten als eine grosse
  var a = teile[0], z = teile[teile.length - 1]; if (teile.length === 1) return a;
  return { wer: a.wer, text: teile.map(function (t) { return t.text; }).join("\n"), tun: a.tun, neu: a.neu, wahl: z.wahl, teile: teile };
}
function seitenBuendeln(roh) {
  var aus = [], platz = seitePlatz();
  roh.forEach(function (s) {
    var v = aus[aus.length - 1], teile = v && (v.teile || [v]), voll = platz - (s.wahl ? s.wahl.length * WAHL_PLATZ : 0), l = teile && teile[teile.length - 1];
    if (!v || v.wahl || s.tun || s.neu) { aus.push(s); return; }
    if (v.text.length + s.text.length <= voll) { aus[aus.length - 1] = seiteAus(teile.concat([s])); return; }
    // passt nicht mehr: Was der Erzaehler zuletzt gesagt hat, leitet das Naechste ein und geht mit auf die neue Seite
    if (teile.length > 1 && !l.wer && s.wer && l.text.length + s.text.length <= voll) { aus[aus.length - 1] = seiteAus(teile.slice(0, -1)); aus.push(seiteAus([l, s])); return; }
    aus.push(s);
  });
  return aus;
}
function seitenLose(l) { return l.reduce(function (a, s) { return a.concat(s.teile || [s]); }, []); }        // wieder in einzelne Seiten zerlegt

function dialogStart(seiten, kulisse, fertig) {
  var d = zustand.dialog = { seiten: seitenBuendeln(seiten), i: 0, n: 0, kulisse: kulisse || null, fertig: fertig || null, seiteT: 0 };
  dialogSeite(d);
}

// Seite d.i aufschlagen; hinter der letzten Seite endet das Gespraech.
function dialogSeite(d) {
  d.n = 0; d.seiteT = performance.now() / 1000;
  if (d.i >= d.seiten.length) { if (zustand.dialog === d) zustand.dialog = null; if (d.fertig) d.fertig(); return; }
  var s = d.seiten[d.i];
  if (s.tun) s.tun();
}

// Antwort gewaehlt: Reaktion einschieben, ggf. anderes Ende.
function dialogWaehle(d, w) {
  if (w.flag) zustand.wahlen.push(w.flag);
  if (w.tun) w.tun();
  var antwort = typeof w.antwort === "function" ? w.antwort() : (w.antwort || []), vorher = d.fertig;
  if (w.statt) d.fertig = w.statt;
  else if (w.fertig) d.fertig = vorher ? function () { w.fertig(); vorher(); } : w.fertig;
  if (w.schluss) d.seiten.length = d.i + 1;
  d.seiten = d.seiten.slice(0, d.i + 1).concat(seitenBuendeln(antwort.concat(seitenLose(d.seiten.slice(d.i + 1)))));
  d.i++; dialogSeite(d);
}

// weiter = Taste/Klick: erst Text vollschreiben, dann naechste Seite.
function dialogSchritt(d, dt, weiter) {
  var s = d.seiten[d.i], len = s.text.length;
  if (d.n < len) { d.n = weiter ? len : d.n + TEXT_TEMPO * dt; return; }
  if (s.wahl) {                               // Auswahlseite: nur die Tasten 1 bis 9 (oder die Knoepfe) gehen weiter
    for (var k = 0; k < s.wahl.length; k++) if (FL[String(k + 1)]) { dialogWaehle(d, s.wahl[k]); return; }
    return;
  }
  if (!weiter) return;
  d.i++; dialogSeite(d);
}

// Ueberspringen: bis zur naechsten Frage oder bis zum Ende. Was auf den Seiten dazwischen geschieht (tun), geschieht trotzdem.
function dialogUeberspringen(d) {
  while (zustand.dialog === d && !d.seiten[d.i].wahl) { d.i++; dialogSeite(d); }
  if (zustand.dialog === d) d.n = d.seiten[d.i].text.length;
}

var SPRECHER_FARBEN = {};                      // die Leute im Dorf: jede Stimme hat ihre Farbe
SPRECHER_FARBEN[AGNES] = "#dcb98c"; SPRECHER_FARBEN[BRANDT] = "#e39a63"; SPRECHER_FARBEN[ILSE] = "#cfd8ea";
SPRECHER_FARBEN[TILDA] = "#a9d68d"; SPRECHER_FARBEN[BERTA] = "#e2a9b4"; SPRECHER_FARBEN[WALBURGA] = "#e8c04f";
SPRECHER_FARBEN[MARTHE] = "#9cb8c4"; SPRECHER_FARBEN[UTZ] = "#b7b087";
SPRECHER_FARBEN.Hausbuch = "#c9b27a"; FUNDE.forEach(function (l) { l.forEach(function (f) { if (f.seiten[0].wer) SPRECHER_FARBEN[f.seiten[0].wer] = "#c9b27a"; }); });      // was auf Papier steht
function sprecherFarbe(wer) {
  if (wer === "") return "#d8cfa8";
  if (wer === PFANDHERR) return "#e8e4d8";          // freundlich, hell: das macht es schlimmer
  if (wer === FINSTER) return "#d9473a";
  if (wer === SCHATTEN) return "#a7a2bb";
  return SPRECHER_FARBEN[wer] || "#ebd98c";
}
