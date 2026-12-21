// leistung.js — Bildrate messen und anzeigen (Taste F). Hilft herauszufinden, wo es ruckelt:
// FPS, Bilddauer (Mittel, schlechtestes Prozent), Zeichenzeit auf dem Hauptthread, Simulationsschritte je Bild,
// Pixelverhaeltnis. Kein Modul; globale Funktionen.

var LEISTUNG = { bilder: [], zeichnen: [], schritte: [], an: false };

function leistungMessen(vergangenMs, zeichenMs, schritte) {
  var L = LEISTUNG;
  L.bilder.push(vergangenMs); L.zeichnen.push(zeichenMs); L.schritte.push(schritte);
  if (L.bilder.length > 180) { L.bilder.shift(); L.zeichnen.shift(); L.schritte.shift(); }
}
function leistungWerte() {
  var L = LEISTUNG, n = L.bilder.length;
  if (n < 10) return null;
  var s = L.bilder.slice().sort(function (a, b) { return a - b; });
  var mittel = L.bilder.reduce(function (a, b) { return a + b; }, 0) / n;
  var zm = L.zeichnen.reduce(function (a, b) { return a + b; }, 0) / n;
  var sm = L.schritte.reduce(function (a, b) { return a + b; }, 0) / n;
  return { fps: 1000 / mittel, mittel: mittel, p99: s[Math.min(n - 1, Math.floor(n * 0.99))], max: s[n - 1], zeichnen: zm, schritte: sm };
}
function zeichneLeistung() {                          // kleine Zeile oben (nur mit F eingeschaltet)
  var L = LEISTUNG, w = L.an ? leistungWerte() : null;
  if (!L.an) { if (L.feld) { L.feld.remove(); L.feld = null; } return; }
  if (!L.feld) { L.feld = document.createElement("div"); L.feld.style.cssText = "position:fixed;left:50%;top:0;transform:translateX(-50%);padding:3px 10px;font:12px monospace;background:rgba(0,0,0,.7);color:#9ae89a;pointer-events:none;z-index:9"; document.body.appendChild(L.feld); }
  if (!w || (L.zaehler = (L.zaehler || 0) + 1) % 12) return;
  var c = document.getElementById(KLASSISCH ? "spiel" : "welt");
  L.feld.textContent = w.fps.toFixed(0) + " Bilder/s  ·  Bild " + w.mittel.toFixed(1) + " ms (1 % schlechtester " + w.p99.toFixed(0) + ")  ·  Rechnen " + w.zeichnen.toFixed(1) + " ms  ·  " + c.width + " x " + c.height + "  ·  " + (KLASSISCH ? "2D" : "Stufe " + G3.stufe + ", " + G3.zaehler + " Aufrufe");
}
