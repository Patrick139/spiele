// level.js — Snake: die 20 Level des Abenteuers (fünf Welten zu vier Leveln) und die Arenen für zwei und mehr Schlangen.
// Das Feld ist je nach Bildschirm verschieden groß (W 12 bis 22, H W bis 40). Pläne rechnen deshalb mit Anteilen: P.x(0.5) ist die Mitte.
// Alles, was ein Plan setzt, wird links/rechts gespiegelt (außer nach P.einzeln()). Die Bahn vor dem Start wird danach freigeräumt.
// Reihenfolge und Anzahl nicht ändern: Die Sterne sind nach der Nummer des Levels gespeichert (snake_stand). Neue Level hinten anhängen.
// ziel: "obst" (n Früchte) oder "huhn" (n Hühner fangen); rivale: Computer-Schlange, die dasselbe Obst will ("leicht" | "mittel" | "schwer").
// Kein Modul; globales Objekt LEVEL.

var LEVEL = (function () {
  "use strict";
  var STEIN = 1, EIS = 2, SCHLOT = 3, PORTAL = 4;
  var welten = ["Wiese", "Strand", "Eis", "Nacht", "Vulkan"];

  function planer(w) {
    var W = w.W, H = w.H, spiegel = true;
    var P = {
      W: W, H: H,
      x: function (f) { return Math.round(f * (W - 1)); }, y: function (f) { return Math.round(f * (H - 1)); },
      einzeln: function () { spiegel = false; }, beide: function () { spiegel = true; },
      setze: function (x, y, a) {
        if (x < 0 || y < 0 || x >= W || y >= H) return;
        w.feld[y * W + x] = a; if (spiegel) w.feld[y * W + W - 1 - x] = a;
      },
      flaeche: function (x0, y0, x1, y1, a) { for (var y = Math.min(y0, y1); y <= Math.max(y0, y1); y++) for (var x = Math.min(x0, x1); x <= Math.max(x0, x1); x++) P.setze(x, y, a); },
      stein: function (x, y) { P.setze(x, y, STEIN); }, mauer: function (x0, y0, x1, y1) { P.flaeche(x0, y0, x1, y1, STEIN); },
      eis: function (x0, y0, x1, y1) { P.flaeche(x0, y0, x1, y1, EIS); }, schlot: function (x, y) { P.setze(x, y, SCHLOT); },
      loecher: function (ax, ay, bx, by) { var a = ay * W + ax, b = by * W + bx; w.portale.push([a, b]); w.portalZu[a] = b; w.portalZu[b] = a; }     // zwei verbundene Löcher
    };
    return P;
  }
  function fertig(w) {
    var x = w.start % w.W, y = Math.floor(w.start / w.W), i;
    for (i = -1; i <= 7; i++) if (y - i >= 0 && y - i < w.H) w.feld[(y - i) * w.W + x] = 0;           // freie Bahn vor dem Start
    w.portale.forEach(function (p) { p.forEach(function (q) {
      [1, -1, w.W, -w.W].forEach(function (d) { if (w.feld[q + d] !== undefined) w.feld[q + d] = 0; });
    }); });
    w.portale.forEach(function (p) { p.forEach(function (q) { w.feld[q] = PORTAL; }); });
  }

  var liste = [
    // ---- Wiese ----
    { name: "Raus ins Grüne", welt: 0, ziel: "obst", n: 6, takt: 172, plan: function () {} },
    { name: "Vier Felsen", welt: 0, ziel: "obst", n: 8, takt: 166, plan: function (P) { var x = P.x(0.24), o = P.y(0.24), u = P.y(0.72); P.mauer(x, o, x + 1, o + 1); P.mauer(x, u, x + 1, u + 1); } },
    { name: "Noch eine Schlange?", welt: 0, ziel: "obst", n: 7, takt: 166, rivale: "leicht", plan: function (P) { P.mauer(P.x(0.22), P.y(0.36), P.x(0.22), P.y(0.6)); } },
    { name: "Hühnerjagd", welt: 0, ziel: "huhn", n: 2, takt: 158, plan: function (P) { P.stein(P.x(0.25), P.y(0.2)); P.stein(P.x(0.25), P.y(0.5)); P.stein(P.x(0.25), P.y(0.8)); } },
    // ---- Strand ----
    { name: "Der Geheimgang", welt: 1, ziel: "obst", n: 8, takt: 160, plan: function (P) { var m = P.y(0.45); P.mauer(0, m, P.W - 1, m); P.loecher(P.x(0.2), m - 4, P.W - 1 - P.x(0.2), m + 4); P.loecher(P.W - 1 - P.x(0.2), m - 4, P.x(0.2), m + 4); } },
    { name: "Strandkörbe", welt: 1, ziel: "obst", n: 9, takt: 156, plan: function (P) { for (var y = 3; y < P.H - 3; y += 4) for (var x = 2; x < P.W / 2 - 1; x += 4) P.mauer(x, y, x + 1, y); } },
    { name: "Wettessen am Meer", welt: 1, ziel: "obst", n: 8, takt: 156, rivale: "mittel", plan: function (P) { P.mauer(P.x(0.3), P.y(0.32), P.x(0.5), P.y(0.32)); P.mauer(P.x(0.3), P.y(0.64), P.x(0.42), P.y(0.64)); P.loecher(2, 2, P.W - 3, P.H - 3); } },
    { name: "Huhn im Sand", welt: 1, ziel: "huhn", n: 3, takt: 150, plan: function (P) { P.mauer(P.x(0.2), P.y(0.22), P.x(0.2), P.y(0.36)); P.mauer(P.x(0.2), P.y(0.6), P.x(0.2), P.y(0.76)); P.mauer(P.x(0.42), P.y(0.48), P.x(0.58), P.y(0.48)); } },
    // ---- Eis ----
    { name: "Rutschpartie", welt: 2, ziel: "obst", n: 8, takt: 158, plan: function (P) { P.eis(P.x(0.2), P.y(0.38), P.x(0.8), P.y(0.56)); } },
    { name: "Eisschollen", welt: 2, ziel: "obst", n: 10, takt: 152, plan: function (P) { P.eis(2, P.y(0.16), P.x(0.4), P.y(0.28)); P.eis(2, P.y(0.62), P.x(0.4), P.y(0.74)); P.stein(P.x(0.2), P.y(0.44)); P.stein(P.x(0.2) + 1, P.y(0.44)); P.mauer(P.x(0.5) - 1, P.y(0.36), P.x(0.5) + 1, P.y(0.36)); } },
    { name: "Kühler Kopf", welt: 2, ziel: "obst", n: 9, takt: 152, rivale: "mittel", plan: function (P) { P.eis(P.x(0.36), P.y(0.2), P.x(0.64), P.y(0.34)); P.eis(1, P.y(0.46), P.x(0.24), P.y(0.6)); P.stein(P.x(0.2), P.y(0.24)); P.stein(P.x(0.2), P.y(0.74)); } },
    { name: "Huhn auf Eis", welt: 2, ziel: "huhn", n: 3, takt: 146, plan: function (P) { P.eis(P.x(0.14), P.y(0.24), P.x(0.86), P.y(0.32)); P.eis(P.x(0.14), P.y(0.56), P.x(0.86), P.y(0.64)); P.mauer(P.x(0.26), P.y(0.44), P.x(0.34), P.y(0.44)); } },
    // ---- Nacht ----
    { name: "Licht aus", welt: 3, dunkel: true, ziel: "obst", n: 8, takt: 158, plan: function (P) { P.stein(P.x(0.25), P.y(0.25)); P.stein(P.x(0.25), P.y(0.7)); P.mauer(P.x(0.5) - 1, P.y(0.46), P.x(0.5) + 1, P.y(0.46)); } },
    { name: "Lange Flure", welt: 3, dunkel: true, ziel: "obst", n: 9, takt: 154, plan: function (P) { P.einzeln(); for (var y = 4, l = 0; y < P.H - 6; y += 4, l++) { if (l % 2) P.mauer(4, y, P.W - 1, y); else P.mauer(0, y, P.W - 5, y); } } },
    { name: "Augen im Dunkeln", welt: 3, dunkel: true, ziel: "obst", n: 9, takt: 150, rivale: "mittel", plan: function (P) { P.mauer(P.x(0.25), P.y(0.3), P.x(0.25), P.y(0.42)); P.mauer(P.x(0.25), P.y(0.58), P.x(0.25), P.y(0.7)); } },
    { name: "Nachts im Hühnerstall", welt: 3, dunkel: true, ziel: "huhn", n: 4, takt: 142, plan: function (P) { for (var y = 4; y < P.H - 4; y += 5) P.stein(P.x(0.22), y); P.loecher(2, 2, P.W - 3, P.H - 3); } },
    // ---- Vulkan ----
    { name: "Heiße Schlote", welt: 4, ziel: "obst", n: 10, takt: 152, plan: function (P) { for (var y = 4; y < P.H - 4; y += 5) { P.schlot(P.x(0.22), y); P.schlot(P.x(0.4), y + 2); } } },
    { name: "Lavagang", welt: 4, ziel: "obst", n: 11, takt: 146, plan: function (P) { var a = P.y(0.3), b = P.y(0.62); P.mauer(0, a, P.x(0.34), a); P.mauer(0, b, P.x(0.34), b); P.schlot(P.x(0.34) + 1, a); P.schlot(P.x(0.34) + 1, b); P.loecher(2, 2, P.W - 3, P.y(0.46)); } },
    { name: "Feuerprobe", welt: 4, ziel: "obst", n: 10, takt: 142, rivale: "schwer", plan: function (P) { P.mauer(P.x(0.24), P.y(0.24), P.x(0.24) + 1, P.y(0.24)); P.mauer(P.x(0.24), P.y(0.74), P.x(0.24) + 1, P.y(0.74)); P.schlot(P.x(0.2), P.y(0.5)); P.schlot(P.x(0.42), P.y(0.36)); P.schlot(P.x(0.42), P.y(0.62)); } },
    { name: "Das letzte Huhn", welt: 4, ziel: "huhn", n: 5, takt: 134, plan: function (P) { P.mauer(P.x(0.22), P.y(0.2), P.x(0.22), P.y(0.32)); P.mauer(P.x(0.22), P.y(0.62), P.x(0.22), P.y(0.74)); P.schlot(P.x(0.42), P.y(0.26)); P.schlot(P.x(0.42), P.y(0.7)); P.schlot(P.x(0.12), P.y(0.47)); P.loecher(P.x(0.5), 2, P.x(0.5), P.y(0.5)); } }
  ];

  // Arenen für Duelle: in beide Richtungen gleich, damit niemand einen Vorteil hat
  var arenen = [
    null,
    function (P) { var x = P.x(0.26), y = P.y(0.28); [y, P.H - 1 - y].forEach(function (q) { P.stein(x, q); P.stein(x + 1, q); }); },
    function (P) { var y = P.y(0.5); P.mauer(P.x(0.3), y, P.x(0.5), y); P.mauer(P.x(0.3), P.H - 1 - y, P.x(0.5), P.H - 1 - y); },
    function (P) { var o = P.y(0.36); P.mauer(P.x(0.22), o, P.x(0.22), P.H - 1 - o); },
    function (P) { [P.y(0.2), P.y(0.38), P.H - 1 - P.y(0.38), P.H - 1 - P.y(0.2)].forEach(function (y, i) { P.stein(P.x(i % 3 ? 0.36 : 0.18), y); }); }
  ];

  return {
    liste: liste, welten: welten, arenen: arenen,
    bauen: function (w, nr) { liste[nr].plan(planer(w)); fertig(w); },
    arena: function (w, nr) { var a = arenen[nr % arenen.length]; if (a) a(planer(w)); fertig(w); }
  };
})();
if (typeof module !== "undefined") module.exports = LEVEL;
