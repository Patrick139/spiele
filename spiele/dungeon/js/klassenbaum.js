// klassenbaum.js — Klassenbaum: Kaufregeln (Vorstufen). Daten und Wirkung der Faehigkeiten: klassen.js.
// Anzeige und Klick: oberflaeche.js. Nutzt fortschritt.js (fp).

// ---- Kauf im Baum (Fortgeschrittenen-Fenster) --------------------------
// Vorstufe: ab Reihe 2 braucht es mindestens Rang 1 in der Reihe darueber im selben Zweig.
function skillVorstufe(sp, d) {
  if (d.tier === 0) return null;
  var baum = klasseVon(sp).skills, e0 = null;
  for (var i = 0; i < baum.length; i++) {
    var e = baum[i];
    if (e.zweig === d.zweig && e.tier === d.tier - 1) { e0 = e; if (sp.skills.stufen[e.id] > 0) return null; }
  }
  return e0;                                             // diese Faehigkeit fehlt noch
}
function skillKaufen(z, id) {
  var sp = z.spieler, f = fp(), d = skillDefVon(sp, id);
  if (!d) return false;
  if (sp.skills.stufen[id] >= d.max) { UI.meldung(d.name + " kannst du nicht weiter steigern."); return false; }
  if (f.punkte < 1) { UI.meldung("Du hast gerade keinen freien Punkt. Mit jeder Stufe bekommst du einen."); return false; }
  var vor = skillVorstufe(sp, d);
  if (vor) { UI.meldung("Dafür brauchst du zuerst einen Rang in " + vor.name + "."); return false; }
  sp.skills.stufen[id]++;
  fp().klasse[id] = sp.skills.stufen[id];                // Rang im Held-Fortschritt merken
  f.punkte--;
  klassenAnwenden(sp);
  fortschrittSpeichern();
  sfx("skill");
  return true;
}
