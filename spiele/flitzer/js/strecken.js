// strecken.js — die Strecken als Daten und die Geometrie dazu. Greift nicht auf die Seite zu: Die Prüfung (tests/pruefe.mjs) fährt
// damit ganze Rennen ohne Browser.
//
// Maße: 1 cm im Zimmer = 15 Einheiten, ein Auto ist 46 lang (3 cm). Die Welt ist 2400 × 1600 groß, y zeigt nach unten.
// Eine Strecke ist ein geschlossener Zug aus Ecken [x, y, Radius]; die Ecken werden mit dem Radius abgerundet. Gefahren wird in der
// Reihenfolge der Ecken. Stellen auf der Strecke stehen in Prozent der Runde ab der Startlinie (0), quer dazu d: 0 = Mitte,
// minus = links, plus = rechts (in Fahrtrichtung).
//
//   breite    halbe Breite der Straße           rand      Streifen zwischen Straße und Begrenzung (dort ist man langsamer)
//   griff     Haftung der Straße (1 = normal)   neben     Tempo neben der Straße (1 = wie auf der Straße)
//   start     Lage der Startlinie in Prozent der Ecken-Runde (verschiebt nur den Nullpunkt)
//   tisch     [x0, y0, x1, y1]: Tischplatte; was darüber hinausgeht, ist Abgrund
//   offen     [[von, bis, "l" | "r"], …]: Hier fehlt die Begrenzung auf einer Seite, und man kann vom Tisch fallen (nur mit tisch)
//   turbo     [[Stelle, d], …]: Pfeile, die anschieben           kisten    [Stelle, …]: je eine Reihe Überraschungskisten quer über die Straße
//   flecken   { p, d, l, b, art }: Pfützen und Matten, l und b sind halbe Länge und Breite; Wirkung siehe FLECKEN
//   pfosten   { p, d, r, art }: feste Hindernisse auf der Straße
//   rampen    { p, loch }: Schanze; loch = Länge der Lücke dahinter (0 = nur ein Hüpfer). Dahinter muss es gerade weitergehen: Man fliegt bis 235 weit, bei einem Hüpfer bis 150
//   bruecke   [von, bis]: Dieser Teil liegt über dem anderen (die Strecke kreuzt sich)
//   zug, roller, kreisel, wind (Ventilator bei x/y, schiebt mit bis zu kraft je Sekunde nach links), sprenger, licht: was sich im Zimmer bewegt. Alles nur eine Funktion der Rennzeit, damit es auf allen
//             verbundenen Handys gleich läuft (siehe physik.js, Abschnitt Bewegtes)
//   streu     { art, n, von, bis }: Dinge, die auf der Straße herumliegen und wegfliegen
var STRECKEN = (function () {
"use strict";
var W = 2400, H = 1600, DS = 10;

// Wirkung der Flecken: griff = Faktor auf die Haftung, tempo = Faktor auf das Höchsttempo, zaeh = klebt (dem Müllauto egal), glatt = rutschig (dem Eiswagen egal)
var FLECKEN = {
  milch: { griff: 0.17, tempo: 1, glatt: true }, tinte: { griff: 0.18, tempo: 1, glatt: true }, schaum: { griff: 0.14, tempo: 0.96, glatt: true }, schnee: { griff: 0.16, tempo: 0.96, glatt: true },
  honig: { griff: 1, tempo: 0.4, zaeh: true }, marmelade: { griff: 1, tempo: 0.45, zaeh: true }, klebeband: { griff: 1, tempo: 0.5, zaeh: true },
  pfuetze: { griff: 0.35, tempo: 0.8, glatt: true }, sand: { griff: 0.75, tempo: 0.66 }, matte: { griff: 1.8, tempo: 0.94 }
};

var LISTE = [
  { id: "kinderzimmer", name: "Kinderzimmer", kurz: "Achtung, Zug!", text: "Die Holzeisenbahn hat Vorfahrt. Bunte Pfeile schieben an.",
    breite: 72, rand: 24, griff: 1, neben: 0.74, start: 25, farbe: "#3fa7e0",
    ecken: [[230, 1360, 200], [230, 250, 200], [1190, 230, 200], [1420, 600, 190], [2170, 560, 190], [2170, 1370, 200], [1560, 1380, 190], [1400, 990, 180], [860, 960, 180], [700, 1370, 190]],
    turbo: [[30.6, 0], [80.5, 0]], kisten: [13, 43, 69], flecken: [], pfosten: [{ p: 54, d: 0, r: 30, art: "wuerfel" }],
    zug: { weg: [[-420, 800], [420, 800], [760, 700], [1300, 740], [1700, 830], [2060, 800], [2820, 800]], tempo: 300, wagen: 5, pause: 2.2 },
    streu: [{ art: "klotz", n: 14, von: 58, bis: 74 }, { art: "ball", n: 3, von: 8, bis: 24 }, { art: "klotz", n: 6, von: 90, bis: 96 }] },

  { id: "fruehstueck", name: "Frühstückstisch", kurz: "Nicht vom Tisch fallen!", text: "Rechts und unten fehlt der Rand. Milch ist rutschig, Honig klebt.",
    breite: 70, rand: 24, griff: 1, neben: 0.86, start: 9.5, farbe: "#e2574c",
    ecken: [[230, 1370, 180], [230, 240, 190], [800, 220, 180], [980, 610, 170], [1400, 590, 170], [1560, 220, 180], [2170, 220, 190], [2170, 740, 180], [1700, 830, 160], [1780, 1110, 145], [2150, 1090, 130], [2150, 1370, 130], [1250, 1375, 190], [1080, 1000, 170], [640, 1000, 170], [600, 1370, 170]],
    tisch: [96, 96, 2292, 1494], offen: [[33.5, 42.5, "l"], [61.5, 74, "l"]],
    turbo: [[72.5, 0], [93, 0]], kisten: [10, 45, 78], pfosten: [],
    flecken: [{ p: 20.5, d: 8, l: 150, b: 58, art: "milch" }, { p: 48.5, d: -34, l: 34, b: 24, art: "honig" }, { p: 83, d: 30, l: 40, b: 26, art: "marmelade" }],
    rampen: [{ p: 68, loch: 0 }],
    roller: [{ art: "orange", p: 27.5, r: 34, weite: 48, periode: 4.6, phase: 0 }],
    streu: [{ art: "ring", n: 22, von: 12, bis: 32 }, { art: "ring", n: 12, von: 78, bis: 92 }] },

  { id: "schreibtisch", name: "Schreibtisch", kurz: "Ventilator und Schlucht", text: "Der Ventilator bläst dich zur Seite. Über die Schlucht nur mit Schwung!",
    breite: 70, rand: 24, griff: 1.05, neben: 0.86, start: 6, farbe: "#7a5cd6",
    ecken: [[230, 230, 180], [860, 220, 190], [1540, 1370, 200], [2180, 1370, 190], [2190, 930, 170], [1800, 780, 150], [2180, 570, 150], [2160, 220, 150], [1560, 220, 190], [880, 1380, 200], [240, 1370, 190]],
    bruecke: [60.5, 69.5], turbo: [[84.5, 0]], kisten: [18.5, 47, 76], pfosten: [],
    flecken: [{ p: 9.5, d: -20, l: 60, b: 40, art: "tinte" }, { p: 27.5, d: 34, l: 44, b: 26, art: "klebeband" }, { p: 72, d: 14, l: 70, b: 46, art: "tinte" }],
    rampen: [{ p: 88.4, loch: 120 }],
    roller: [{ art: "stift", p: 24.5, r: 15, laenge: 150, weite: 62, periode: 5.2, phase: 0 }],
    wind: { x: 2262, y: 772, weit: 640, halb: 350, kraft: 95, periode: 6.4, an: 3.4 },
    streu: [{ art: "klammer", n: 14, von: 30, bis: 46 }, { art: "radierer", n: 5, von: 50, bis: 58 }] },

  { id: "garten", name: "Garten", kurz: "Rasensprenger und Bächlein", text: "Der Wasserstrahl schiebt dich weg. Beim Bächlein über das Brett springen!",
    breite: 70, rand: 24, griff: 0.82, neben: 0.6, start: 22, farbe: "#58a632",
    ecken: [[240, 1370, 180], [250, 240, 200], [2160, 230, 210], [2170, 1370, 210], [1010, 1375, 170], [1010, 1010, 160], [1740, 990, 170], [1720, 620, 170], [640, 630, 180], [630, 1375, 170]],
    turbo: [[17.5, 0], [84, 0]], kisten: [9, 32, 50, 72], pfosten: [{ p: 60.5, d: 0, r: 27, art: "topf" }],
    flecken: [{ p: 37.5, d: 0, l: 150, b: 70, art: "sand" }, { p: 65, d: -22, l: 66, b: 40, art: "pfuetze" }, { p: 92, d: 20, l: 80, b: 44, art: "pfuetze" }],
    rampen: [{ p: 20.6, loch: 130 }],
    sprenger: { x: 1180, y: 428, r: 330, tempo: 0.95 },
    kreisel: [{ art: "kaefer", p: 79, n: 3, quer: 58, laengs: 110, periode: 9 }],
    streu: [{ art: "blatt", n: 16, von: 24, bis: 44 }, { art: "kiesel", n: 12, von: 52, bis: 70 }] },

  { id: "bad", name: "Badezimmer", kurz: "Alles nass!", text: "Auf nassen Fliesen rutscht man, auf der Matte nicht. Enten haben Vortritt.",
    breite: 72, rand: 24, griff: 0.62, neben: 0.86, start: 8, farbe: "#35b8c4",
    ecken: [[240, 240, 200], [2170, 230, 230], [2170, 760, 200], [1500, 700, 180], [1380, 1050, 170], [2150, 1080, 155], [2140, 1390, 150], [700, 1390, 200], [600, 1000, 180], [980, 860, 150], [960, 560, 150], [260, 620, 190]],
    turbo: [[12, -30], [12, 30], [66, 0]], kisten: [6, 40.5, 71, 91], pfosten: [],
    flecken: [{ p: 17.5, d: 0, l: 110, b: 62, art: "matte" }, { p: 27.5, d: -18, l: 74, b: 46, art: "schaum" }, { p: 47.5, d: 22, l: 64, b: 40, art: "schaum" }, { p: 76, d: 0, l: 80, b: 62, art: "matte" }, { p: 81.5, d: -20, l: 60, b: 40, art: "schaum" }],
    roller: [{ art: "seife", p: 33.5, r: 20, laenge: 56, weite: 56, periode: 3.8, phase: 0.4 }],
    kreisel: [{ art: "ente", p: 58.5, n: 3, quer: 56, laengs: 105, periode: 8 }],
    streu: [{ art: "blase", n: 18, von: 20, bis: 50 }, { art: "blase", n: 12, von: 78, bis: 96 }] },

  { id: "christbaum", name: "Unterm Christbaum", kurz: "Licht aus!", text: "Ab und zu gehen die Kerzen aus, dann helfen nur die Scheinwerfer.",
    breite: 70, rand: 24, griff: 1, neben: 0.8, start: 52, farbe: "#c8283c",
    ecken: [[1200, 220, 220], [1580, 440, 190], [2010, 220, 200], [2190, 560, 190], [1980, 860, 190], [2190, 1290, 200], [1700, 1400, 190], [1430, 1160, 190], [970, 1160, 190], [700, 1400, 190], [210, 1290, 200], [420, 860, 190], [210, 560, 190], [390, 220, 200], [820, 440, 190]],
    turbo: [[35.5, 0], [97, 0]], kisten: [7, 28, 53, 78], pfosten: [{ p: 47.5, d: 0, r: 30, art: "geschenk" }],
    flecken: [{ p: 15, d: 20, l: 70, b: 42, art: "schnee" }, { p: 41.5, d: -20, l: 70, b: 40, art: "schnee" }, { p: 71.5, d: 14, l: 80, b: 44, art: "schnee" }],
    rampen: [{ p: 91.9, loch: 0 }],
    roller: [{ art: "kugel", p: 22.5, r: 30, weite: 52, periode: 4.2, phase: 0, farbe: "#e0b23a" }, { art: "kugel", p: 64.5, r: 30, weite: 52, periode: 4.9, phase: 0.5, farbe: "#c8283c" }],
    licht: { periode: 24, ab: 11, dunkel: 7 },
    streu: [{ art: "stern", n: 14, von: 6, bis: 24 }, { art: "nuss", n: 12, von: 54, bis: 76 }] }
];

// ---------- Geometrie ----------
// Ecken abrunden: gerade Stücke und Kreisbögen, etwas geglättet, danach gleichmäßig verteilte Punkte im Abstand DS
function runden(ecken) {
  var n = ecken.length, roh = [], i, k, kante = function (a, b) { return Math.hypot(b[0] - a[0], b[1] - a[1]); };
  var halb = ecken.map(function (p, i) {                                  // Abstand der Bogenenden von der Ecke
    var a = ecken[(i + n - 1) % n], b = ecken[(i + 1) % n], la = kante(p, a), lb = kante(p, b);
    var c = ((a[0] - p[0]) * (b[0] - p[0]) + (a[1] - p[1]) * (b[1] - p[1])) / (la * lb), w = Math.acos(Math.max(-1, Math.min(1, c)));
    return { w: w, t: p[2] / Math.tan(w / 2), la: la, lb: lb };
  });
  var f = halb.map(function () { return 1; });
  for (i = 0; i < n; i++) { k = (i + 1) % n; var s = halb[i].t + halb[k].t, l = halb[i].lb; if (s > l) { f[i] = Math.min(f[i], l / s); f[k] = Math.min(f[k], l / s); } }
  for (i = 0; i < n; i++) {
    var p = ecken[i], a = ecken[(i + n - 1) % n], b = ecken[(i + 1) % n], h = halb[i], t = h.t * f[i], r = p[2] * f[i];
    var ax = p[0] + (a[0] - p[0]) / h.la * t, ay = p[1] + (a[1] - p[1]) / h.la * t, bx = p[0] + (b[0] - p[0]) / h.lb * t, by = p[1] + (b[1] - p[1]) / h.lb * t;
    var mx = (a[0] - p[0]) / h.la + (b[0] - p[0]) / h.lb, my = (a[1] - p[1]) / h.la + (b[1] - p[1]) / h.lb, ml = Math.hypot(mx, my) || 1, z = r / Math.sin(h.w / 2);
    var cx = p[0] + mx / ml * z, cy = p[1] + my / ml * z;
    var w0 = Math.atan2(ay - cy, ax - cx), dw = winkel(Math.atan2(by - cy, bx - cx) - w0), m = Math.max(2, Math.ceil(Math.abs(dw) * r / 4));
    for (k = 0; k <= m; k++) roh.push([cx + Math.cos(w0 + dw * k / m) * r, cy + Math.sin(w0 + dw * k / m) * r]);
  }
  return gleichmaessig(glaetten(gleichmaessig(roh, true), 5, true), true);
}
function gleichmaessig(roh, zu) {
  var n = roh.length, e = zu ? n : n - 1, lang = [0], i;
  for (i = 0; i < e; i++) { var a = roh[i], b = roh[(i + 1) % n]; lang.push(lang[i] + Math.hypot(b[0] - a[0], b[1] - a[1])); }
  var L = lang[e], m = Math.round(L / DS), aus = [], k = 0;
  for (i = 0; i < m; i++) {
    var s = L * i / m; while (lang[k + 1] < s) k++;
    var q = (s - lang[k]) / ((lang[k + 1] - lang[k]) || 1), p = roh[k % n], o = roh[(k + 1) % n];
    aus.push([p[0] + (o[0] - p[0]) * q, p[1] + (o[1] - p[1]) * q]);
  }
  return aus;
}
function glaetten(p, mal, zu) {
  var n = p.length;
  for (var r = 0; r < mal; r++) p = p.map(function (q, i) {
    if (!zu && (i === 0 || i === n - 1)) return q;
    var a = p[(i + n - 1) % n], b = p[(i + 1) % n]; return [(a[0] + 2 * q[0] + b[0]) / 4, (a[1] + 2 * q[1] + b[1]) / 4];
  });
  return p;
}
function winkel(w) { while (w > Math.PI) w -= 2 * Math.PI; while (w < -Math.PI) w += 2 * Math.PI; return w; }
// Offener Weg (Eisenbahn) durch Stützpunkte: Catmull-Rom, danach gleichmäßig verteilt
function kurve(st) {
  var roh = [], n = st.length;
  for (var i = 0; i < n - 1; i++) {
    var a = st[Math.max(0, i - 1)], b = st[i], c = st[i + 1], d = st[Math.min(n - 1, i + 2)];
    for (var k = 0; k < 24; k++) {
      var t = k / 24, t2 = t * t, t3 = t2 * t, f = function (j) { return 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3); };
      roh.push([f(0), f(1)]);
    }
  }
  roh.push(st[n - 1]);
  return gleichmaessig(roh, false);
}

var fertig = {};
// Baut die Geometrie einer Strecke (einmal, danach aus dem Zwischenspeicher)
function bauen(id) {
  if (fertig[id]) return fertig[id];
  var D = LISTE.filter(function (l) { return l.id === id; })[0]; if (!D) throw new Error("Strecke unbekannt: " + id);
  var p = runden(D.ecken), n = p.length, i, v = Math.round(D.start / 100 * n);
  p = p.slice(v).concat(p.slice(0, v));
  var F = function () { return new Float32Array(n); };
  var S = { id: id, def: D, n: n, lang: n * DS, x: F(), y: F(), tx: F(), ty: F(), kr: F(), limL: F(), limR: F(), kanteL: new Uint8Array(n), kanteR: new Uint8Array(n), ebene: new Uint8Array(n), loch: new Uint8Array(n), breite: D.breite, lim: D.breite + D.rand };
  for (i = 0; i < n; i++) { S.x[i] = p[i][0]; S.y[i] = p[i][1]; }
  for (i = 0; i < n; i++) {
    var a = p[(i + n - 1) % n], b = p[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]); S.tx[i] = (b[0] - a[0]) / l; S.ty[i] = (b[1] - a[1]) / l;
    S.limL[i] = S.limR[i] = S.lim;
  }
  for (i = 0; i < n; i++) { var g = (i + n - 3) % n, h = (i + 3) % n; S.kr[i] = winkel(Math.atan2(S.ty[h], S.tx[h]) - Math.atan2(S.ty[g], S.tx[g])) / (6 * DS); }   // Krümmung, plus = Rechtskurve
  S.idx = function (pz) { return ((pz / 100 * n) % n + n) % n; };
  // Punkt an der Stelle i (auch mit Nachkommastellen, auch über das Ende hinaus) mit Abstand d von der Mitte
  S.punkt = function (i, d) {
    i = ((i % n) + n) % n; var k = Math.floor(i), f = i - k, m = (k + 1) % n, tx = S.tx[k] + (S.tx[m] - S.tx[k]) * f, ty = S.ty[k] + (S.ty[m] - S.ty[k]) * f;
    d = d || 0; return { x: S.x[k] + (S.x[m] - S.x[k]) * f - ty * d, y: S.y[k] + (S.y[m] - S.y[k]) * f + tx * d, w: Math.atan2(ty, tx) };
  };
  // Lage eines Punkts zur Strecke, gesucht nur in der Nähe der letzten Stelle i (wichtig, wo die Strecke sich kreuzt): schreibt i und d in ein Objekt
  S.lage = function (x, y, i, aus, weit) {
    var best = 1e12, bi = 0, j0 = Math.round(i), m = weit || 9;
    for (var k = -m; k <= m; k++) { var j = ((j0 + k) % n + n) % n, dx = x - S.x[j], dy = y - S.y[j], q = dx * dx + dy * dy; if (q < best) { best = q; bi = j; } }
    var ex = x - S.x[bi], ey = y - S.y[bi], l = (ex * S.tx[bi] + ey * S.ty[bi]) / DS;
    aus.i = bi + (l > 0.6 ? 0.6 : l < -0.6 ? -0.6 : l); aus.k = bi; aus.d = -ex * S.ty[bi] + ey * S.tx[bi];
    if (aus.i < 0) aus.i += n; else if (aus.i >= n) aus.i -= n;
    return aus;
  };
  var bereich = function (von, bis, fn) { var a = Math.round(S.idx(von)), m = Math.round((bis - von) / 100 * n); for (var k = 0; k <= m; k++) fn((a + k) % n); };
  if (D.bruecke) bereich(D.bruecke[0], D.bruecke[1], function (i) { S.ebene[i] = 1; });
  // Offene Seite: Grenze ist die Tischkante (Schnitt der Querrichtung mit dem Rechteck der Tischplatte)
  (D.offen || []).forEach(function (o) {
    bereich(o[0], o[1], function (i) {
      var s = o[2] === "l" ? -1 : 1, qx = -S.ty[i] * s, qy = S.tx[i] * s, T = D.tisch, w = 1e9;
      if (qx > 1e-6) w = Math.min(w, (T[2] - S.x[i]) / qx); if (qx < -1e-6) w = Math.min(w, (T[0] - S.x[i]) / qx);
      if (qy > 1e-6) w = Math.min(w, (T[3] - S.y[i]) / qy); if (qy < -1e-6) w = Math.min(w, (T[1] - S.y[i]) / qy);
      if (s < 0) { S.limL[i] = w; S.kanteL[i] = 1; } else { S.limR[i] = w; S.kanteR[i] = 1; }
    });
    var lim = o[2] === "l" ? S.limL : S.limR, a = Math.round(S.idx(o[0])), e = a + Math.round((o[1] - o[0]) / 100 * n);        // dahinter läuft die Begrenzung wie ein Trichter wieder zu
    for (var k = 1; k <= 16; k++) { lim[((a - k) % n + n) % n] = S.lim + Math.max(0, lim[a % n] - 24 - S.lim) * (1 - k / 17); lim[(e + k) % n] = S.lim + Math.max(0, lim[e % n] - 24 - S.lim) * (1 - k / 17); }
  });
  var stelle = function (pz, d) { var i = S.idx(pz), q = S.punkt(i, d); q.i = i; q.d = d || 0; q.e = S.ebene[Math.floor(i)]; return q; };
  S.rampen = (D.rampen || []).map(function (r) {
    var i = Math.round(S.idx(r.p)), m = Math.round(r.loch / DS), q = stelle(r.p, 0);
    for (var k = 1; k <= m; k++) S.loch[(i + k) % n] = 1;
    return { i: i, loch: r.loch, m: m, x: q.x, y: q.y, w: q.w };
  });
  S.flecken = D.flecken.map(function (f) { var q = stelle(f.p, f.d); return { x: q.x, y: q.y, w: q.w, c: Math.cos(q.w), s: Math.sin(q.w), i: q.i, d: f.d, l: f.l, b: f.b, art: f.art, e: q.e, wirkung: FLECKEN[f.art] }; });
  S.turbo = D.turbo.map(function (t) { var q = stelle(t[0], t[1]); return { x: q.x, y: q.y, w: q.w, c: Math.cos(q.w), s: Math.sin(q.w), i: q.i, d: t[1], e: q.e }; });
  S.pfosten = D.pfosten.map(function (o) { var q = stelle(o.p, o.d); return { x: q.x, y: q.y, w: q.w, i: q.i, d: o.d, r: o.r, art: o.art, e: q.e }; });
  S.kisten = [];
  D.kisten.forEach(function (pz) { [-45, -15, 15, 45].forEach(function (d) { var q = stelle(pz, d); S.kisten.push({ x: q.x, y: q.y, i: q.i, d: d, e: q.e }); }); });
  S.roller = (D.roller || []).map(function (r) { var q = stelle(r.p, 0); return { art: r.art, x: q.x, y: q.y, w: q.w, i: q.i, qx: -Math.sin(q.w), qy: Math.cos(q.w), tx: Math.cos(q.w), ty: Math.sin(q.w), r: r.r, laenge: r.laenge || 0, weite: r.weite, periode: r.periode, phase: r.phase || 0, farbe: r.farbe, e: q.e }; });
  S.kreisel = (D.kreisel || []).map(function (r) { var q = stelle(r.p, 0); return { art: r.art, x: q.x, y: q.y, w: q.w, i: q.i, qx: -Math.sin(q.w), qy: Math.cos(q.w), tx: Math.cos(q.w), ty: Math.sin(q.w), n: r.n, quer: r.quer, laengs: r.laengs, periode: r.periode, r: 20, e: q.e }; });
  if (D.zug) {
    var z = kurve(D.zug.weg), m = z.length; S.zug = { p: z, n: m, lang: (m - 1) * DS, tempo: D.zug.tempo, wagen: D.zug.wagen, pause: D.zug.pause, kreuzung: [] };
    // Bahnübergänge: wo der Zugweg über die Straße geht
    for (i = 0; i < m; i++) { var q = null, bd = 30 * 30; for (var k = 0; k < n; k += 2) { var dd = Math.pow(z[i][0] - S.x[k], 2) + Math.pow(z[i][1] - S.y[k], 2); if (dd < bd) { bd = dd; q = k; } }
      if (q !== null && (!S.zug.kreuzung.length || i - S.zug.kreuzung[S.zug.kreuzung.length - 1].s > 40)) S.zug.kreuzung.push({ s: i, i: q, x: S.x[q], y: S.y[q] }); }
  }
  return (fertig[id] = S);
}
return { liste: LISTE, W: W, H: H, DS: DS, FLECKEN: FLECKEN, bauen: bauen, runden: runden, winkel: winkel };
})();
if (typeof module !== "undefined") module.exports = STRECKEN;
