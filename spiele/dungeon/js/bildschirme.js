// bildschirme.js — Erzaehltext: eine Seitenfolge mit Schreibmaschine (dialogStart/dialogSchritt).
//   zustand.dialog = { seiten:[{wer,text,wahl?,tun?}], i, n (sichtbare Zeichen), kulisse, fertig }
// kulisse = "prolog" | "kammer" -> Vollbild; null -> Kasten ueber dem Spielbild. Anzeige: oberflaeche.js.
//
// Eine Seite darf tun haben: laeuft genau einmal, wenn die Seite aufgeschlagen wird (geschichte.js mitTun).
// Eine Antwort (wahl) ist { text, antwort: Seiten oder Funktion, ... } und kann ausserdem haben:
//   flag    merkt sich die Haltung gegenueber Ambros       tun     laeuft sofort
//   fertig  laeuft nach dem Gespraech, zusaetzlich          statt   laeuft nach dem Gespraech anstelle des Vorgesehenen
//   schluss die noch folgenden Seiten entfallen
// Eine leere Antwort am Ende schliesst das Gespraech.

var TEXT_TEMPO = 70;   // Zeichen pro Sekunde

function dialogStart(seiten, kulisse, fertig) {
  var d = zustand.dialog = { seiten: seiten.slice(), i: 0, n: 0, kulisse: kulisse || null, fertig: fertig || null, seiteT: 0 };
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
  d.seiten.splice.apply(d.seiten, [d.i + 1, 0].concat(antwort));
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

var SPRECHER_FARBEN = {};                      // die Leute im Dorf: jede Stimme hat ihre Farbe
SPRECHER_FARBEN[AGNES] = "#dcb98c"; SPRECHER_FARBEN[BRANDT] = "#e39a63"; SPRECHER_FARBEN[ILSE] = "#cfd8ea";
SPRECHER_FARBEN[TILDA] = "#a9d68d"; SPRECHER_FARBEN[BERTA] = "#e2a9b4"; SPRECHER_FARBEN[WALBURGA] = "#e8c04f";
SPRECHER_FARBEN[MARTHE] = "#9cb8c4"; SPRECHER_FARBEN[UTZ] = "#b7b087";
function sprecherFarbe(wer) {
  if (wer === "") return "#d8cfa8";
  if (wer === PFANDHERR) return "#e8e4d8";          // freundlich, hell: das macht es schlimmer
  if (wer === FINSTER) return "#d9473a";
  if (wer === SCHATTEN) return "#a7a2bb";
  return SPRECHER_FARBEN[wer] || (wer.indexOf("Pfarrbuch") === 0 || wer === "Hausbuch" ? "#c9b27a" : "#ebd98c");
}
