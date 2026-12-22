// bildschirme.js — Erzaehltext: eine Seitenfolge mit Schreibmaschine (dialogStart/dialogSchritt).
//   zustand.dialog = { seiten:[{wer,text,wahl?}], i, n (sichtbare Zeichen), kulisse, fertig }
// kulisse = "prolog" | "kammer" -> Vollbild; null -> Kasten ueber dem Spielbild. Anzeige: oberflaeche.js.

var TEXT_TEMPO = 70;   // Zeichen pro Sekunde


function dialogStart(seiten, kulisse, fertig) {
  zustand.dialog = { seiten: seiten, i: 0, n: 0, kulisse: kulisse || null, fertig: fertig || null,
                     seiteT: performance.now() / 1000 };
}

// weiter = Taste/Klick: erst Text vollschreiben, dann naechste Seite.
function dialogWaehle(d, w) {                 // Antwort gewaehlt: Reaktion einschieben, ggf. anderes Ende
  if (w.flag) zustand.wahlen.push(w.flag);
  if (w.fertig) d.fertig = w.fertig;
  d.seiten.splice.apply(d.seiten, [d.i + 1, 0].concat(w.antwort));
  d.i++; d.n = 0; d.seiteT = performance.now() / 1000;
}

function dialogSchritt(d, dt, weiter) {
  var s = d.seiten[d.i], len = s.text.length;
  if (d.n < len) { d.n = weiter ? len : d.n + TEXT_TEMPO * dt; return; }
  if (s.wahl) {                               // Auswahlseite: nur Tasten 1/2/3 gehen weiter
    for (var k = 0; k < s.wahl.length; k++) if (FL[String(k + 1)]) { dialogWaehle(d, s.wahl[k]); return; }
    return;
  }
  if (!weiter) return;
  d.i++; d.n = 0; d.seiteT = performance.now() / 1000;
  if (d.i >= d.seiten.length) { zustand.dialog = null; if (d.fertig) d.fertig(); }
}

function sprecherFarbe(wer) {
  if (wer === "") return "#d8cfa8";
  if (wer === PFANDHERR) return "#e8e4d8";          // freundlich, hell: das macht es schlimmer
  if (wer === FINSTER) return "#d9473a";
  if (wer === SCHATTEN) return "#9a6ad0";
  return wer.indexOf("Pfarrbuch") === 0 ? "#c9b27a" : "#ebd98c";
}
