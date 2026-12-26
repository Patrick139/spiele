// dorf.js — Hollenfurt: Karte, wer wo steht, Ansprechen, das Tor der Abtei. Gespraeche: dorfleute.js, ambros.js.
// Zeichnen: gl_karte.js / gl_welt.js (3D), dorfgrafik.js und gebaeude.js (klassische Ansicht).
// Das Dorf ist wie ein Dungeon aufgebaut (feld, begehbar()), damit Kollision und Treppe (= Tor der Abtei) dieselbe
// Logik nutzen. feld: 0 Wald/Fels, 1 Boden, 2 Abteitor (Treppe), 3 Haus, 4 Brunnen, 5 Baum, 6 Wasser, 7 was sonst im Weg steht.
// Das Dorf ist breiter als ein Gewoelbe (DORF_B). Im Osten fliesst die Hollen; davor liegt Marthes Acker (ACKER), neben der Kapelle der
// Friedhof. Ueber die Bruecke (BRUECKE) geht es ans andere Ufer: rechts am Wasser wohnt Afra, die Kraeuterfrau (OST_WEGE, LICHTUNGEN),
// geradeaus liegt auf der Landstrasse ein Fuhrwerk im Schnee. Was an diesen Orten zu lesen ist, steht in dorfleben.js.

var DORF = null;
var DORF_B = 80, DORF_H = 50;                              // Kacheln
var DORF_GEBAEUDE = [
  { art: "schmiede", x: 8,  y: 11, w: 6, h: 4, tuer: 3 },
  { art: "kapelle",  x: 34, y: 9,  w: 7, h: 6, tuer: 3 },
  { art: "haus",     x: 8,  y: 31, w: 5, h: 4, tuer: 2, meins: true },            // dunkel, ausser es war jemand da (dorfleben.js hausNeu)
  { art: "haus",     x: 35, y: 30, w: 5, h: 4, tuer: 2 },
  { art: "haus",     x: 15, y: 31, w: 5, h: 4, tuer: 2, dunkel: true },          // die Thalers: Laeden zu, kein Licht
  { art: "wirtshaus", x: 8, y: 21, w: 8, h: 5, tuer: 3 },
  { art: "huette",   x: 64, y: 31, w: 5, h: 4, tuer: 2 }                          // Afra
];
var ACKER = { x: 33, y: 38, w: 11, h: 5 };
// Die Hollen: linkes Ufer und Breite auf der Hoehe y. Sie macht einen Bogen um den Ort; an der weitesten Stelle steht die Bruecke.
function flussX(y) { return 45.4 + 3.3 * Math.exp(-Math.pow((y - 27) / 8, 2)) + 0.3 * Math.sin(y * 0.55); }
function flussB(y) { return 4.7 + 0.7 * Math.sin(y * 0.23 + 1); }
var BRUECKE = { x0: 47, x1: 54, y: 26, h: 2 };             // Kacheln x0 bis x1, h Reihen ab y
var OST_WEGE = [[[54, 27], [60, 26.4], [66, 23.4], [72.6, 20.6]], [[58.4, 26.8], [61.4, 30.4], [61.6, 35], [64.5, 37.6]]];      // Landstrasse; Pfad zu Afra
var LICHTUNGEN = [[63, 38.6, 7.6, 4.4], [56, 38.8, 6.4, 3.2], [71.6, 20.4, 4, 3.1]];          // Mitte und Halbachsen
var WAGEN = { x: 72.2, y: 20 };
function wegAbstand(l, x, y) {                             // Abstand eines Punkts vom Streckenzug l
  var best = 1e9; for (var i = 1; i < l.length; i++) { var a = l[i - 1], b = l[i], dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy))); best = Math.min(best, Math.hypot(a[0] + dx * t - x, a[1] + dy * t - y)); }
  return best;
}
function imWasser(x, y, rand) { return x > flussX(y) - rand && x < flussX(y) + flussB(y) + rand; }
var STAND = { x: 29, y: 19, w: 3, h: 1 };                  // Walburgas Tisch
var GRAEBER = [[41.8, 9.2], [43.2, 9.6], [42.1, 10.9], [43.6, 11.4], [41.7, 12.4]];      // Margits Kreuz steht abseits (DORF_DINGE "grab")
var UTZ_WEG = [[24.6, 13], [24.4, 19.2], [22.2, 21.2], [22.4, 26.4], [24.6, 29], [24.6, 37]];

// Wer reden will, steht am Brunnen: am Ende der Geschichte (epilog) oder sobald es fast alle sind.
function amBrunnen(wer) { return zeuge(wer) && (!!zustand.epilog || zeugenZahl() >= 5); }
function stehtAuch(d, wer, bx, by) {                       // eigener Platz und Platz am Brunnen
  var x = d.x, y = d.y;
  Object.defineProperty(d, "x", { get: function () { return amBrunnen(wer) ? bx : x; } });
  Object.defineProperty(d, "y", { get: function () { return amBrunnen(wer) ? by : y; } });
  return d;
}

// Gespraechspartner und Gegenstaende (Kachelmitte x/y). dialog(h) liefert die Seiten.
var DORF_DINGE = [
  { id: "kirche", art: "tuer", name: "Kirchentür", x: 37.5, y: 15.4, hinweis: "In die Kirche schauen", weg: function () { return !zustand.verfolgung; },
    dialog: function () { return [
      S("", "Die Kirchentür hängt schief, so wie du sie aufgebrochen hast. Drinnen ist es kalt. Mitten im Gang liegt sein Hirtenstab."),
      S("", "Hinter dem Altar steht die Falltür noch offen. Von unten kommt warme Luft. Durch das Tor der Abtei kommst du an denselben Ort.")]; } },
  { id: "ambros", art: "ambros", name: "Pfarrer Ambros", x: 22.1, y: 10.5, hinweis: "Hochwürden Ambros ansprechen", weg: function () { return zustand.verfolgung || !!zustand.epilog; },
    dialog: function (h) { return ambrosDorf(h); } },
  stehtAuch({ id: "berta", art: "berta", name: "Berta", x: 28.5, y: 12.5, hinweis: "Mit Berta reden" }, "berta", 24.2, 25.2),
  stehtAuch({ id: "agnes", art: "agnes", name: "Mutter Agnes", x: 21.5, y: 24.5, hinweis: "Mit der alten Agnes reden" }, "agnes", 23.3, 24.1),
  stehtAuch({ id: "brandt", art: "schmied", name: "Brandt", x: 12.5, y: 17.5, hinweis: "Mit Brandt reden" }, "brandt", 22.5, 22.5),
  stehtAuch({ id: "ilse", art: "ilse", name: "Schwester Ilse", x: 36.5, y: 17.5, hinweis: "Mit Schwester Ilse reden" }, "ilse", 26.8, 24.5),
  { id: "tilda", art: "tilda", name: "Tilda", x: 28.5, y: 31.5, hinweis: "Mit Tilda reden" },
  stehtAuch({ id: "walburga", art: "walburga", name: "Walburga", x: 28.3, y: 20.3, hinweis: "Mit Walburga reden" }, "walburga", 27.9, 22.7),
  stehtAuch({ id: "marthe", art: "marthe", name: "Marthe Hagen", x: 37.6, y: 39.4, hinweis: "Bei der Frau auf dem Acker stehen bleiben" }, "marthe", 25.7, 25.3),
  { id: "utz", art: "utz", name: "Utz", x: 24.6, y: 29, hinweis: "Mit dem Nachtwächter reden", weg: function () { return !!zustand.epilog; } },
  { id: "kater", art: "kater", name: "Muckerl", x: 29.7, y: 32.2, hinweis: "Muckerl begrüßen", weg: function () { return aufgabe("kater") !== "fertig" && aufgabe("kater") !== "fund"; },
    dialog: function () { return [S("", "Der Kater macht ein Auge auf, erkennt dich und macht es wieder zu.")]; } },
  { id: "schrein", art: "schrein", name: "Kerze", x: 40.5, y: 17.5, hinweis: "Die Kerze ansehen",
    dialog: function (h) { return kerzenText(h, zustand.tode || 0); } },
  { id: "grab", art: "grab", name: "Ein Kreuz", x: 42.7, y: 15.6, hinweis: "Das Kreuz ansehen",
    dialog: function () { return [aufgabe("tafel") === "fertig" ?
      S("", "Auf dem Kreuz steht „Margit Hagen“. Im Eck der Tafel sitzt ein Rotkehlchen. Jemand hat den Schnee weggekehrt und frische Zweige hingelegt.") :
      S("", "Ein Holzkreuz, ganz am Rand, weit weg von den anderen. Es steht kein Name darauf. Nur zwei Nagellöcher sind da, wo einmal eine Tafel war.")]; } },
  { id: "haus", art: "tuer", name: "Dein Haus", x: 10.5, y: 36.5, hinweis: "Zum eigenen Haus gehen", dialog: function (h) { return hausSeiten(h); } },
  // Orte ohne Leute (dorfleben.js)
  { id: "wirtshaus", art: "tuer", name: "Wirtshaus", x: 11.6, y: 26.6, hinweis: "An der Wirtshaustür horchen", dialog: function (h) { return wirtshausSeiten(h); } },
  { id: "thaler", art: "tuer", name: "Haus der Thalers", x: 17.5, y: 35.6, hinweis: "Bei den Thalers klopfen", dialog: function () { return thalerSeiten(); } },
  { id: "bruecke", art: "tuer", name: "Brücke", x: 51.4, y: 26.3, hinweis: "Über das Geländer schauen", dialog: function () { return brueckeSeiten(); } },
  { id: "wagen", art: "tuer", name: "Fuhrwerk", x: 71.4, y: 21.6, hinweis: "Den Wagen ansehen", dialog: function () { return wagenSeiten(); } },
  { id: "spur0", art: "spur", name: "Spuren", x: SPUR_ORTE[0][0], y: SPUR_ORTE[0][1], hinweis: "Die Spuren ansehen", weg: spurWeg(0), dialog: spurSeiten(0) },
  { id: "spur1", art: "spur", name: "Spuren", x: SPUR_ORTE[1][0], y: SPUR_ORTE[1][1], hinweis: "Die Spuren ansehen", weg: spurWeg(1), dialog: spurSeiten(1) },
  { id: "spur2", art: "spur", name: "Spuren", x: SPUR_ORTE[2][0], y: SPUR_ORTE[2][1], hinweis: "Die Spuren ansehen", weg: spurWeg(2), dialog: spurSeiten(2) },
  { id: "afra", art: "afra", name: "Afra", x: 63.2, y: 37.2, hinweis: "Mit der Frau am Feuer reden" },
  { id: "ziege", art: "ziege", name: "Ziege", x: 66.9, y: 38.6, hinweis: "Die Ziege ansehen", dialog: function () { return ziegeSeiten(); } }
];

function baueDorf() {
  var feld = [], weg = [], x, y;
  for (y = 0; y < DORF_H; y++) {
    feld.push([]); weg.push([]);
    for (x = 0; x < DORF_B; x++) { feld[y].push(0); weg[y].push(false); }
  }
  for (y = 7; y <= 43; y++) for (x = 5; x <= 49; x++) if (x < 45 || x + 0.8 < flussX(y + 0.5)) feld[y][x] = 1;
  function wegRect(x0, y0, w, h) { for (var yy = y0; yy < y0 + h; yy++) for (var xx = x0; xx < x0 + w; xx++) weg[yy][xx] = true; }
  wegRect(23, 7, 4, 37);                                   // Hauptweg zum Abteitor
  for (y = 18; y <= 28; y++) for (x = 18; x <= 32; x++) {   // Platz um den Brunnen
    var ex = (x - 25) / 7, ey = (y - 23) / 5;
    if (ex * ex + ey * ey <= 1) weg[y][x] = true;
  }
  wegRect(10, 15, 2, 3); wegRect(10, 16, 14, 2);            // Schmiede
  wegRect(36, 15, 2, 3); wegRect(26, 16, 12, 2);            // Kapelle
  wegRect(9, 35, 2, 3);  wegRect(9, 36, 15, 2);             // eigenes Haus und die Thalers
  wegRect(17, 35, 2, 1);
  wegRect(36, 34, 2, 3); wegRect(26, 35, 12, 2);            // Marthes Haus
  wegRect(11, 26, 2, 1); wegRect(9, 27, 14, 2);             // Wirtshaus
  wegRect(26, BRUECKE.y, BRUECKE.x0 - 26, BRUECKE.h);       // zur Bruecke
  for (y = 7; y <= 44; y++) for (x = 50; x < DORF_B - 3; x++) {                       // drueben
    var px = x + 0.5, py = y + 0.5, a0 = wegAbstand(OST_WEGE[0], px, py), a1 = wegAbstand(OST_WEGE[1], px, py); if (px < flussX(py) + flussB(py) + 0.5) continue;
    if (a0 < 2.3 || a1 < 2 || LICHTUNGEN.some(function (l) { return Math.pow((px - l[0]) / l[2], 2) + Math.pow((py - l[1]) / l[3], 2) < 1; })) feld[y][x] = 1;
    if (a0 < 1.05 || a1 < 0.8) weg[y][x] = true;
  }
  for (y = 0; y < DORF_H; y++) for (x = 44; x < 58; x++) if (imWasser(x + 0.5, y + 0.5, 0.25)) { feld[y][x] = 6; weg[y][x] = false; }
  for (y = BRUECKE.y; y < BRUECKE.y + BRUECKE.h; y++) for (x = BRUECKE.x0; x <= BRUECKE.x1; x++) { feld[y][x] = 1; weg[y][x] = !imWasser(x + 0.5, y + 0.5, 0.25); }
  for (x = 23; x <= 26; x++) feld[7][x] = 2;                // Tor der Abtei
  feld[22][24] = feld[22][25] = feld[23][24] = feld[23][25] = 4;   // Brunnen
  for (x = STAND.x; x < STAND.x + STAND.w; x++) feld[STAND.y][x] = 7;
  for (x = 71; x <= 73; x++) for (y = 19; y <= 20; y++) feld[y][x] = 7;                 // das Fuhrwerk
  for (var i = 0; i < DORF_GEBAEUDE.length; i++) {
    var b = DORF_GEBAEUDE[i];
    for (y = b.y; y < b.y + b.h; y++) for (x = b.x; x < b.x + b.w; x++) feld[y][x] = 3;
  }
  var baeume = [];                                          // einzelne Baeume im Dorf, nie auf Wegen, Hoefen, Acker und Friedhof
  for (y = 8; y <= 43; y++) for (x = 5; x < DORF_B - 3; x++) {
    if (feld[y][x] !== 1 || rausch(x, y, 5) < 0.915) continue;
    if (x >= ACKER.x - 1 && x <= ACKER.x + ACKER.w && y >= ACKER.y - 1 && y <= ACKER.y + ACKER.h) continue;
    if (x >= 41 && y <= 17 && x < 50) continue;
    var frei = true;
    for (var dy = -2; dy <= 2 && frei; dy++) for (var dx = -2; dx <= 2; dx++) {
      var xx = x + dx, yy = y + dy;
      if (xx < 0 || yy < 0 || xx >= DORF_B || yy >= DORF_H) continue;
      if (weg[yy][xx] || feld[yy][xx] === 3 || feld[yy][xx] === 2 || feld[yy][xx] === 7 || (feld[yy][xx] === 6 && x > 45)) { frei = false; break; }
    }
    for (var n = 0; n < DORF_DINGE.length && frei; n++)
      if (Math.abs(DORF_DINGE[n].x - x - 0.5) < 2.5 && Math.abs(DORF_DINGE[n].y - y - 0.5) < 2.5) frei = false;
    if (frei && x > 50 && Math.abs(x - 64) < 6 && Math.abs(y - 38) < 4) frei = false;       // Afras Hof bleibt frei
    if (frei && !(y >= 34 && x >= 22 && x <= 27)) { feld[y][x] = 5; baeume.push({ x: x, y: y }); }
  }
  return { feld: feld, weg: weg, baeume: baeume, raeume: [], start: { x: 24, y: 39 },
           treppe: { x: 24, y: 7 }, ebenenNr: 0, gebaeude: DORF_GEBAEUDE };
}

// Naechstes ansprechbares Ding in Reichweite (Pixel), sonst null.
function naechstesDing(sp) {
  var best = null, bd = 50 * 50;
  for (var i = 0; i < DORF_DINGE.length; i++) {
    var d = DORF_DINGE[i], dx = d.x * KACHEL - sp.x, dy = d.y * KACHEL - sp.y;
    if (d.weg && d.weg()) continue;                           // z.B. Ambros nach seiner Flucht
    if (dx * dx + dy * dy < bd) { bd = dx * dx + dy * dy; best = d; }
  }
  return best;
}

// Utz geht seine Runde: den Hauptweg hinunter und wieder herauf, an den Enden bleibt er stehen. In der Naehe wartet er.
var UTZ_GANG = null;
function utzSchritt(sp, dt) {
  if (!UTZ_GANG) { UTZ_GANG = DORF_DINGE.filter(function (d) { return d.id === "utz"; })[0]; UTZ_GANG.ziel = 4; UTZ_GANG.richtung = 1; UTZ_GANG.wartet = 2; }
  var u = UTZ_GANG, z = UTZ_WEG[u.ziel], dx = z[0] - u.x, dy = z[1] - u.y, d = Math.hypot(dx, dy);
  u.geht = false;
  if (Math.hypot(sp.x / KACHEL - u.x, sp.y / KACHEL - u.y) < 2.4) return;
  if (u.wartet > 0) { u.wartet -= dt; return; }
  if (d < 0.08) { if (u.ziel + u.richtung < 0 || u.ziel + u.richtung >= UTZ_WEG.length) { u.richtung = -u.richtung; u.wartet = 5; } u.ziel += u.richtung; return; }
  var s = Math.min(d, 0.85 * dt); u.x += dx / d * s; u.y += dy / d * s; u.geht = true; u.blick = Math.atan2(dy, dx);
}

// Der Fluss rauscht, wenn man in der Naehe ist, und auf den Brettern der Bruecke klingt jeder Schritt hohl
var DORF_KLANG = { bach: 0, x: 0, weg: 0 };
function dorfKlang(sp, dt) {
  var x = sp.x / KACHEL, y = sp.y / KACHEL, d = Math.max(0, flussX(y) - x, x - flussX(y) - flussB(y)); DORF_KLANG.bach -= dt;
  if (d < 7 && DORF_KLANG.bach <= 0) { DORF_KLANG.bach = 2.4; sfxOrt("bach", (flussX(y) + 2.4) * KACHEL, sp.y, 1.2); }
  if (d === 0) { DORF_KLANG.weg += Math.abs(sp.x - DORF_KLANG.x); if (DORF_KLANG.weg > 30) { DORF_KLANG.weg = 0; sfx("brett"); } } DORF_KLANG.x = sp.x;
}

// Am Tor. Beim ersten Mal geht es einfach hinunter. Danach darf man dorthin zurueck, wo man zuletzt war (spiel.js weltHolen), oder ganz von vorn
// anfangen. Mit Brandts Winde (Aufgabe "briefe") steht jede Ebene offen, in der man schon war.
function amTorWaehlt(z) { return !!z.unten || z.zuletzt >= 2 || (aufgabe("briefe") === "fertig" && z.tiefste >= 2); }
function abstiegWaehlen(z) {
  if (!amTorWaehlt(z)) return false;
  var winde = aufgabe("briefe") === "fertig" && z.tiefste >= 2, u = z.unten, erst = u ? u.ebenenNr : z.zuletzt, wahl = [];
  function hin(nr) { return function () { neuesSpiel(nr); }; }
  if (kennt("kammer") && !u) wahl.push({ text: "Gleich zu ihm, in seine Kammer", antwort: [], statt: zurKammer });      // schon einmal bis zu ihm gekommen und gestorben
  if (u) wahl.push({ text: "Zurück " + EBENEN_IN[u.ebenenNr - 1] + ", genau dorthin, wo du warst", antwort: [], statt: function () { weltHolen(z); } });
  else if (erst >= 2) wahl.push({ text: "Gleich " + EBENEN_IN[erst - 1] + ", so weit wie beim letzten Mal", antwort: [], statt: hin(erst) });
  if (winde) { for (var n = z.tiefste; n >= 2; n--) if (n !== erst) wahl.push({ text: "Mit der Winde " + EBENEN_IN[n - 1], antwort: [], statt: hin(n) }); }
  wahl.push({ text: "Ins Archiv, ganz von vorn", antwort: [], statt: hin(1) }, { text: "(Du bleibst noch oben.)", antwort: [] });
  var s = S("", winde ? "Im alten Torbau hängt das Seil der Winde in den Schacht hinunter. Brandt krempelt die Ärmel auf. „Wie tief?“" : "Du kennst den Weg hinunter inzwischen. Aus dem Tor kommt warme Luft. Wohin willst du?");
  s.wahl = wahl; dialogStart([s], null, null);
  return true;
}

// Runde Hindernisse: Leute, die Winde am Tor, Grabkreuze, Afras Kessel und Gestell, der Bildstock, das Boot. x, y in Kacheln, r in Pixeln.
var FEST = [[20.1, 8.4, 15], [21.0, 8.4, 15], [61.9, 36.9, 22], [60.4, 28.6, 13], [68.9, 37.2, 12], [69.6, 37.2, 12], [70.2, 37.2, 12], [51.9, 38.9, 16], [51.9, 39.8, 16]].concat(GRAEBER.map(function (g) { return [g[0], g[1], 11]; }));
function abdraengen(sp, ebene, x, y, r) {
  var dx = sp.x - x * KACHEL, dy = sp.y - y * KACHEL, d = Math.sqrt(dx * dx + dy * dy);
  if (d < r && d > 0.01 && !stoesstAn(ebene, sp.x + dx / d * (r - d), sp.y + dy / d * (r - d), sp.radius)) { sp.x += dx / d * (r - d); sp.y += dy / d * (r - d); }
}

// Ein Simulationsschritt im Dorf. fl = Tastenflanken. Gibt true zurueck,
// wenn das Tor betreten wird (spiel.js startet dann den Dungeon).
function dorfSchritt(z, dt, fl) {
  var sp = z.spieler;
  STEU.zielen(sp, z, dt);
  spielerSchritt(sp, z.ebene, dt);
  utzSchritt(sp, dt); lohnNachholen(z);
  for (var i = 0; i < DORF_DINGE.length; i++) {              // Bewohner sind nicht durchlaessig
    var d = DORF_DINGE[i];
    if (d.art === "schrein" || d.art === "tuer" || d.art === "spur" || d.art === "kater" || (d.weg && d.weg())) continue;
    abdraengen(sp, z.ebene, d.x, d.y, 16);
  }
  for (i = 0; i < FEST.length; i++) abdraengen(sp, z.ebene, FEST[i][0], FEST[i][1], FEST[i][2]);
  dorfKlang(sp, dt);
  var nah = naechstesDing(sp);
  z.hinweis = nah ? "E  —  " + nah.hinweis : (sp.aufTreppe ? (amTorWaehlt(z) ? "E  —  Hinunter" : "E  —  Hinunter ins Archiv") : "");
  if (fl.e) {
    if (nah) dialogStart(nah.dialog ? nah.dialog(HELD) : dorfSeiten(nah.id, HELD), null, null);
    else if (sp.aufTreppe) return !abstiegWaehlen(z);
  }
  return false;
}
