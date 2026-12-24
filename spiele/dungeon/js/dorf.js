// dorf.js — Hollenfurt: Karte, wer wo steht, Ansprechen, das Tor der Abtei. Gespraeche: dorfleute.js, ambros.js.
// Zeichnen: gl_karte.js / gl_welt.js (3D), dorfgrafik.js und gebaeude.js (klassische Ansicht).
// Das Dorf ist wie ein Dungeon aufgebaut (feld, begehbar()), damit Kollision und Treppe (= Tor der Abtei) dieselbe
// Logik nutzen. feld: 0 Wald/Fels, 1 Boden, 2 Abteitor (Treppe), 3 Haus, 4 Brunnen, 5 Baum, 7 Walburgas Stand.
// Im Osten (x ab 45) fliesst die Hollen; davor liegt Marthes Acker (ACKER), neben der Kapelle der Friedhof.

var DORF = null;
var DORF_GEBAEUDE = [
  { art: "schmiede", x: 8,  y: 11, w: 6, h: 4, tuer: 3 },
  { art: "kapelle",  x: 34, y: 9,  w: 7, h: 6, tuer: 3 },
  { art: "haus",     x: 8,  y: 31, w: 5, h: 4, tuer: 2 },
  { art: "haus",     x: 35, y: 30, w: 5, h: 4, tuer: 2 }
];
var ACKER = { x: 33, y: 38, w: 11, h: 5 };
var FLUSS_X = 45;                                          // ab dieser Kachel ist Wasser (gl_karte.js)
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
  { id: "haus", art: "tuer", name: "Dein Haus", x: 10.5, y: 36.5, hinweis: "Zum eigenen Haus gehen",
    dialog: function (h) { return HAUS_TEXTE[h]; } }
];

function baueDorf() {
  var feld = [], weg = [], x, y;
  for (y = 0; y < RASTER; y++) {
    feld.push([]); weg.push([]);
    for (x = 0; x < RASTER; x++) { feld[y].push(0); weg[y].push(false); }
  }
  for (y = 7; y <= 43; y++) for (x = 5; x <= 44; x++) feld[y][x] = 1;
  function wegRect(x0, y0, w, h) { for (var yy = y0; yy < y0 + h; yy++) for (var xx = x0; xx < x0 + w; xx++) weg[yy][xx] = true; }
  wegRect(23, 7, 4, 37);                                   // Hauptweg zum Abteitor
  for (y = 18; y <= 28; y++) for (x = 18; x <= 32; x++) {   // Platz um den Brunnen
    var ex = (x - 25) / 7, ey = (y - 23) / 5;
    if (ex * ex + ey * ey <= 1) weg[y][x] = true;
  }
  wegRect(10, 15, 2, 3); wegRect(10, 16, 14, 2);            // Schmiede
  wegRect(36, 15, 2, 3); wegRect(26, 16, 12, 2);            // Kapelle
  wegRect(9, 35, 2, 3);  wegRect(9, 36, 15, 2);             // eigenes Haus
  wegRect(36, 34, 2, 3); wegRect(26, 35, 12, 2);            // Marthes Haus
  for (x = 23; x <= 26; x++) feld[7][x] = 2;                // Tor der Abtei
  feld[22][24] = feld[22][25] = feld[23][24] = feld[23][25] = 4;   // Brunnen
  for (x = STAND.x; x < STAND.x + STAND.w; x++) feld[STAND.y][x] = 7;
  for (var i = 0; i < DORF_GEBAEUDE.length; i++) {
    var b = DORF_GEBAEUDE[i];
    for (y = b.y; y < b.y + b.h; y++) for (x = b.x; x < b.x + b.w; x++) feld[y][x] = 3;
  }
  var baeume = [];                                          // einzelne Baeume im Dorf, nie auf Wegen, Hoefen, Acker und Friedhof
  for (y = 8; y <= 43; y++) for (x = 5; x <= 44; x++) {
    if (feld[y][x] !== 1 || rausch(x, y, 5) < 0.915) continue;
    if (x >= ACKER.x - 1 && x <= ACKER.x + ACKER.w && y >= ACKER.y - 1 && y <= ACKER.y + ACKER.h) continue;
    if (x >= 41 && y <= 17) continue;
    var frei = true;
    for (var dy = -2; dy <= 2 && frei; dy++) for (var dx = -2; dx <= 2; dx++) {
      var xx = x + dx, yy = y + dy;
      if (xx < 0 || yy < 0 || xx >= RASTER || yy >= RASTER) continue;
      if (weg[yy][xx] || feld[yy][xx] === 3 || feld[yy][xx] === 2 || feld[yy][xx] === 7) { frei = false; break; }
    }
    for (var n = 0; n < DORF_DINGE.length && frei; n++)
      if (Math.abs(DORF_DINGE[n].x - x - 0.5) < 2.5 && Math.abs(DORF_DINGE[n].y - y - 0.5) < 2.5) frei = false;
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

// Am Tor. Beim ersten Mal geht es einfach hinunter. Danach darf man dorthin zurueck, wo man zuletzt war (spiel.js weltHolen), oder ganz von vorn
// anfangen. Mit Brandts Winde (Aufgabe "briefe") steht jede Ebene offen, in der man schon war.
function amTorWaehlt(z) { return !!z.unten || z.zuletzt >= 2 || (aufgabe("briefe") === "fertig" && z.tiefste >= 2); }
function abstiegWaehlen(z) {
  if (!amTorWaehlt(z)) return false;
  var winde = aufgabe("briefe") === "fertig" && z.tiefste >= 2, u = z.unten, erst = u ? u.ebenenNr : z.zuletzt, wahl = [];
  function hin(nr) { return function () { neuesSpiel(nr); }; }
  if (u) wahl.push({ text: "Zurück " + EBENEN_IN[u.ebenenNr - 1] + ", genau dorthin, wo du warst", antwort: [], statt: function () { weltHolen(z); } });
  else if (erst >= 2) wahl.push({ text: "Gleich " + EBENEN_IN[erst - 1] + ", so weit wie beim letzten Mal", antwort: [], statt: hin(erst) });
  if (winde) { for (var n = z.tiefste; n >= 2; n--) if (n !== erst) wahl.push({ text: "Mit der Winde " + EBENEN_IN[n - 1], antwort: [], statt: hin(n) }); }
  wahl.push({ text: "Ins Archiv, ganz von vorn", antwort: [], statt: hin(1) }, { text: "(Du bleibst noch oben.)", antwort: [] });
  var s = S("", winde ? "Im alten Torbau hängt das Seil der Winde in den Schacht hinunter. Brandt krempelt die Ärmel auf. „Wie tief?“" : "Du kennst den Weg hinunter inzwischen. Aus dem Tor kommt warme Luft. Wohin willst du?");
  s.wahl = wahl; dialogStart([s], null, null);
  return true;
}

// Runde Hindernisse: Leute, die Winde am Tor, Grabkreuze. x, y in Kacheln, r in Pixeln.
var FEST = [[20.1, 8.4, 15], [21.0, 8.4, 15]].concat(GRAEBER.map(function (g) { return [g[0], g[1], 11]; }));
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
    if (d.art === "schrein" || d.art === "tuer" || d.art === "kater" || (d.weg && d.weg())) continue;
    abdraengen(sp, z.ebene, d.x, d.y, 16);
  }
  for (i = 0; i < FEST.length; i++) abdraengen(sp, z.ebene, FEST[i][0], FEST[i][1], FEST[i][2]);
  var nah = naechstesDing(sp);
  z.hinweis = nah ? "E  —  " + nah.hinweis : (sp.aufTreppe ? (amTorWaehlt(z) ? "E  —  Hinunter" : "E  —  Hinunter ins Archiv") : "");
  if (fl.e) {
    if (nah) dialogStart(nah.dialog ? nah.dialog(HELD) : dorfSeiten(nah.id, HELD), null, null);
    else if (sp.aufTreppe) return !abstiegWaehlen(z);
  }
  return false;
}
