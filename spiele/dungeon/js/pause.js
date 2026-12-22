// pause.js — Spielende. Das Pausemenue selbst steht in oberflaeche.js.
// Ein Browser-Tab laesst sich nur schliessen, wenn das Skript ihn geoeffnet hat — darum
// versucht "Spiel beenden" window.close() und zeigt sonst einen Abschiedsbildschirm (phase "ende").

function spielBeenden(z) {
  fortschrittSpeichern();                                // Fortschritt liegt im Browser; Spielstand setzt das Dorf (speicher.js)
  z.phase = "ende"; z.dialog = null; z.hinweis = ""; z.skillOffen = false; z.invOffen = false; z.pause = false;
  try { window.close(); } catch (e) {}                   // klappt nur bei Skript-geoeffnetem Tab; sonst bleibt der Abschiedsbildschirm
}
