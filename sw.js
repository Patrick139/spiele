// sw.js — legt alle Dateien beim ersten Besuch im Geraet ab, damit die Sammlung danach ohne Internet startet.
// Geantwortet wird sofort aus der Ablage; im Hintergrund wird jede benutzte Datei frisch geholt und die Ablage erneuert.
// Eine geaenderte Datei ist damit beim uebernaechsten Oeffnen da, auch wenn VERSION einmal nicht erhoeht wurde.
// VERSION trotzdem erhoehen, wenn Dateien dazukommen oder wegfallen: Dann werden alle Dateien der Liste neu vorab geladen
// und die alte Ablage geloescht.
var VERSION = "sammlung-v59";
var DATEIEN = ["icon-192.png", "icon-512.png", "icon.svg", "index.html", "manifest.json", "style.css", "zurueck.js",
  "./",
  "js/input.js", "js/qrcode.js", "js/render.js", "js/render_wurf.js", "js/sound.js", "js/spiel.js", "js/tetris.js", "js/verbindung.js",
  "spiele/akkorde.js", "spiele/lernweg.js", "spiele/lieder.js", "spiele/notensatz.js",
  "spiele/asteroids/asteroids.css", "spiele/asteroids/index.html",
  "spiele/asteroids/js/bosse.js", "spiele/asteroids/js/bosse2.js", "spiele/asteroids/js/effekte.js", "spiele/asteroids/js/eingabe.js", "spiele/asteroids/js/formen.js", "spiele/asteroids/js/formen2.js", "spiele/asteroids/js/gegner.js", "spiele/asteroids/js/grafik.js", "spiele/asteroids/js/grafik2d.js", "spiele/asteroids/js/mathe.js", "spiele/asteroids/js/module.js", "spiele/asteroids/js/musik.js", "spiele/asteroids/js/oberflaeche.js", "spiele/asteroids/js/schrift.js", "spiele/asteroids/js/sektoren.js", "spiele/asteroids/js/shader.js", "spiele/asteroids/js/spiel.js", "spiele/asteroids/js/stationen.js", "spiele/asteroids/js/szenen.js", "spiele/asteroids/js/ton.js", "spiele/asteroids/js/waffen.js", "spiele/asteroids/js/welt.js", "spiele/asteroids/js/zeichnen.js", "spiele/asteroids/js/zwischen.js",
  "spiele/dungeon/index.html", "spiele/dungeon/zehnte.css",
  "spiele/dungeon/js/ambros.js", "spiele/dungeon/js/audio.js", "spiele/dungeon/js/aufgaben.js", "spiele/dungeon/js/baer.js", "spiele/dungeon/js/bildschirme.js", "spiele/dungeon/js/boss.js", "spiele/dungeon/js/bossgrafik.js", "spiele/dungeon/js/buecher.js", "spiele/dungeon/js/dinge.js", "spiele/dungeon/js/dorf.js", "spiele/dungeon/js/dorfgrafik.js", "spiele/dungeon/js/dorfgrafik2.js", "spiele/dungeon/js/dorfleben.js", "spiele/dungeon/js/dorfleute.js", "spiele/dungeon/js/effekte.js", "spiele/dungeon/js/enden.js", "spiele/dungeon/js/faehigkeiten.js", "spiele/dungeon/js/figuren.js", "spiele/dungeon/js/fortschritt.js", "spiele/dungeon/js/gebaeude.js", "spiele/dungeon/js/gegner.js", "spiele/dungeon/js/gegner2.js", "spiele/dungeon/js/gegner3.js", "spiele/dungeon/js/gegnerbilder.js", "spiele/dungeon/js/gegnerbilder2.js", "spiele/dungeon/js/geschichte.js", "spiele/dungeon/js/gl_effekte.js", "spiele/dungeon/js/gl_figuren.js", "spiele/dungeon/js/gl_figuren2.js", "spiele/dungeon/js/gl_figuren3.js", "spiele/dungeon/js/gl_karte.js", "spiele/dungeon/js/gl_kern.js", "spiele/dungeon/js/gl_moebel.js", "spiele/dungeon/js/gl_moebel2.js", "spiele/dungeon/js/gl_texturen.js", "spiele/dungeon/js/gl_welt.js", "spiele/dungeon/js/grafik.js", "spiele/dungeon/js/haendler.js", "spiele/dungeon/js/hallen.js", "spiele/dungeon/js/hallenbild.js", "spiele/dungeon/js/held.js", "spiele/dungeon/js/instrumente.js", "spiele/dungeon/js/itemgrafik.js", "spiele/dungeon/js/items.js", "spiele/dungeon/js/kammer.js", "spiele/dungeon/js/kampf.js", "spiele/dungeon/js/kampfmusik.js", "spiele/dungeon/js/karte.js", "spiele/dungeon/js/klang.js", "spiele/dungeon/js/klang2.js", "spiele/dungeon/js/klassen.js", "spiele/dungeon/js/klassenbaum.js", "spiele/dungeon/js/leistung.js", "spiele/dungeon/js/musik.js", "spiele/dungeon/js/oberflaeche.js", "spiele/dungeon/js/orte.js", "spiele/dungeon/js/orte2.js", "spiele/dungeon/js/ortebild.js", "spiele/dungeon/js/raeume.js", "spiele/dungeon/js/schwere.js", "spiele/dungeon/js/speicher.js", "spiele/dungeon/js/spiel.js", "spiele/dungeon/js/spieler.js", "spiele/dungeon/js/sprites.js", "spiele/dungeon/js/steuerung.js", "spiele/dungeon/js/stimmen.js", "spiele/dungeon/js/stimmen_daten.js", "spiele/dungeon/js/stimmung.js", "spiele/dungeon/js/szenen.js", "spiele/dungeon/js/tueren.js", "spiele/dungeon/js/umgebung.js", "spiele/dungeon/js/unholde.js", "spiele/dungeon/js/verbessern.js", "spiele/dungeon/js/wache.js", "spiele/dungeon/js/wege.js", "spiele/dungeon/js/zauber.js",
  "spiele/flitzer/index.html",
  "spiele/flitzer/js/bild.js", "spiele/flitzer/js/dinge.js", "spiele/flitzer/js/fahrzeuge.js", "spiele/flitzer/js/ki.js", "spiele/flitzer/js/kulisse.js", "spiele/flitzer/js/netz.js", "spiele/flitzer/js/physik.js", "spiele/flitzer/js/spiel.js", "spiele/flitzer/js/strecken.js", "spiele/flitzer/js/ton.js",
  "spiele/gitarre/index.html",
  "spiele/lernen/index.html",
  "spiele/lernen/buecher/andika-fett.woff2", "spiele/lernen/buecher/andika.woff2", "spiele/lernen/buecher/buch.css", "spiele/lernen/buecher/buch.js", "spiele/lernen/buecher/dinge.js", "spiele/lernen/buecher/dino.js", "spiele/lernen/buecher/dinoland.js", "spiele/lernen/buecher/drache.js", "spiele/lernen/buecher/eis.js", "spiele/lernen/buecher/figuren.js", "spiele/lernen/buecher/gowundodum-buecher.woff2", "spiele/lernen/buecher/hausland.js", "spiele/lernen/buecher/insee.js", "spiele/lernen/buecher/jua-buecher.woff2", "spiele/lernen/buecher/jupiter.js", "spiele/lernen/buecher/jupiterland.js", "spiele/lernen/buecher/karte.css", "spiele/lernen/buecher/karte.js", "spiele/lernen/buecher/karte3d.js", "spiele/lernen/buecher/klang.js", "spiele/lernen/buecher/klo.js", "spiele/lernen/buecher/kloland.js", "spiele/lernen/buecher/kosmos.js", "spiele/lernen/buecher/kunst.js", "spiele/lernen/buecher/mars.js", "spiele/lernen/buecher/meerland.js", "spiele/lernen/buecher/merkur.js", "spiele/lernen/buecher/mond.js", "spiele/lernen/buecher/mondland.js", "spiele/lernen/buecher/musik.js", "spiele/lernen/buecher/neptun.js", "spiele/lernen/buecher/neptunland.js", "spiele/lernen/buecher/park.js", "spiele/lernen/buecher/planeten.js", "spiele/lernen/buecher/pluto.js", "spiele/lernen/buecher/plutoland.js", "spiele/lernen/buecher/rakete.js", "spiele/lernen/buecher/saturn.js", "spiele/lernen/buecher/saturnland.js", "spiele/lernen/buecher/schule.js", "spiele/lernen/buecher/schwimmbad.js", "spiele/lernen/buecher/skateboard.js", "spiele/lernen/buecher/sport.js", "spiele/lernen/buecher/tiere.js", "spiele/lernen/buecher/uranus.js", "spiele/lernen/buecher/uranusland.js", "spiele/lernen/buecher/weltraum.js",
  "spiele/lernen/einmaleins/aufgaben.js", "spiele/lernen/einmaleins/einmaleins.css", "spiele/lernen/einmaleins/reihen.js", "spiele/lernen/einmaleins/spiel.js",
  "spiele/lernen/js/anlaut.js", "spiele/lernen/js/bauen.js", "spiele/lernen/js/fuettern.js", "spiele/lernen/js/lernen.js", "spiele/lernen/js/mampfi.js", "spiele/lernen/js/rechnen.js", "spiele/lernen/js/schrift.js", "spiele/lernen/js/spuren.js", "spiele/lernen/js/stimme.js", "spiele/lernen/js/uhr.js", "spiele/lernen/js/woerter.js", "spiele/lernen/js/zaehlen.js",
  "spiele/lernen/koreanisch/index.html", "spiele/lernen/koreanisch/stil.css",
  "spiele/lernen/koreanisch/daten/a1_1.js", "spiele/lernen/koreanisch/daten/a1_2.js", "spiele/lernen/koreanisch/daten/a2_1.js", "spiele/lernen/koreanisch/daten/a2_2.js", "spiele/lernen/koreanisch/daten/b1_1.js", "spiele/lernen/koreanisch/daten/bauplan.js", "spiele/lernen/koreanisch/daten/bausteine.js", "spiele/lernen/koreanisch/daten/gespraeche_a1.js", "spiele/lernen/koreanisch/daten/gespraeche_a2.js", "spiele/lernen/koreanisch/daten/gespraeche_b1.js", "spiele/lernen/koreanisch/daten/grammatik.js", "spiele/lernen/koreanisch/daten/grammatik_a2_1.js", "spiele/lernen/koreanisch/daten/grammatik_a2_2.js", "spiele/lernen/koreanisch/daten/grammatik_b1_1.js", "spiele/lernen/koreanisch/daten/zahlen.js",
  "spiele/lernen/koreanisch/js/ansicht.js", "spiele/lernen/koreanisch/js/formen.js", "spiele/lernen/koreanisch/js/kern.js", "spiele/lernen/koreanisch/js/regel.js", "spiele/lernen/koreanisch/js/spiele.js", "spiele/lernen/koreanisch/js/srs.js", "spiele/lernen/koreanisch/js/ueben.js",
  "spiele/lernen/linux/app.js", "spiele/lernen/linux/daten.js", "spiele/lernen/linux/index.html", "spiele/lernen/linux/missionen.js", "spiele/lernen/linux/terminal.js",
  "spiele/lernen/noten/index.html",
  "spiele/lernen/segeln/app.js", "spiele/lernen/segeln/daten.js", "spiele/lernen/segeln/formen.js", "spiele/lernen/segeln/index.html", "spiele/lernen/segeln/manoever.js", "spiele/lernen/segeln/seil.js", "spiele/lernen/segeln/szene.js", "spiele/lernen/segeln/vorrang.js",
  "spiele/liederbuch/index.html",
  "spiele/panzer/index.html",
  "spiele/schiessbude/index.html",
  "spiele/snake/index.html",
  "spiele/snake/js/bild.js", "spiele/snake/js/kern.js", "spiele/snake/js/level.js", "spiele/snake/js/netz.js", "spiele/snake/js/spiel.js", "spiele/snake/js/ton.js"];
self.addEventListener("install", function (e) { e.waitUntil(caches.open(VERSION).then(function (c) { return c.addAll(DATEIEN); }).then(function () { return self.skipWaiting(); })); });
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k !== VERSION && k !== TON; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); }));
});
// Tondateien der Koreanisch-App und der koreanischen Bücher: nicht vorab laden (mehrere hundert), sondern beim ersten Abspielen im eigenen Ablagefach TON behalten.
// Ebenso die Instrumente von „Der Zehnte“ (sieben Dateien). Was in TON liegt, wird nie neu geholt; eine geänderte Aufnahme braucht dort einen neuen Dateinamen.
// Der Audio-Spieler fragt mit "Range" nach Teilstücken; solche Antworten lassen sich nicht ablegen. Deshalb wird immer die ganze Datei
// geholt und abgelegt, und für eine Range-Anfrage daraus das verlangte Stück als 206-Antwort gebaut.
var TON = "ko-ton-v1";
function tonAntwort(anfrage) {
  var url = anfrage.url.split("?")[0];
  return caches.open(TON).then(function (c) {
    return c.match(url).then(function (r) {
      return r || fetch(url).then(function (a) { if (a.status === 200) c.put(url, a.clone()); return a; });
    });
  }).then(function (r) {
    var bereich = anfrage.headers.get("range"), m = bereich ? /bytes=(\d+)-(\d*)/.exec(bereich) : null;
    if (!m || r.status !== 200) return r;
    return r.arrayBuffer().then(function (b) {
      var von = parseInt(m[1], 10), bis = m[2] ? Math.min(parseInt(m[2], 10), b.byteLength - 1) : b.byteLength - 1;
      return new Response(b.slice(von, bis + 1), { status: 206, statusText: "Partial Content", headers: {
        "Content-Type": "audio/mpeg", "Accept-Ranges": "bytes", "Content-Length": String(bis - von + 1), "Content-Range": "bytes " + von + "-" + bis + "/" + b.byteLength } });
    });
  });
}
self.addEventListener("fetch", function (e) {
  if (e.request.method !== "GET") return;
  var url = new URL(e.request.url);
  if (url.origin !== self.location.origin) return;
  if (/\/(koreanisch|buecher|dungeon)\/ton\//.test(url.pathname)) { e.respondWith(tonAntwort(e.request)); return; }
  e.respondWith(caches.open(VERSION).then(function (c) {
    return c.match(e.request, { ignoreSearch: true }).then(function (r) {
      var netz = fetch(e.request, { cache: "no-cache" }).then(function (a) {     // no-cache: beim Server nachfragen, ob es Neues gibt (meist nur eine kurze 304-Antwort)
        if (a && a.status === 200 && a.type === "basic") return c.put(url.origin + url.pathname, a.clone()).then(function () { return a; }, function () { return a; });
        return a;
      });
      if (!r) return netz;                               // nicht in der Ablage: aus dem Netz (und fuer das naechste Mal ablegen)
      e.waitUntil(netz.catch(function () {}));           // in der Ablage: sofort antworten, im Hintergrund erneuern; ohne Netz bleibt es bei der Ablage
      return r;
    });
  }));
});
