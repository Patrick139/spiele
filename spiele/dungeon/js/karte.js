// karte.js — baut eine Ebene: Raeume in festen Rollen, verwinkelte Gaenge mit Kreuzungen, Nischen und Sackgassen, geschlossene Tueren.
// Kein Modul, kein export: alles haengt an globalen Funktionen/Variablen, damit index.html per Doppelklick laeuft.
//
// Der Gedanke dahinter: Man soll nie weit sehen. Gaenge knicken ab und kreuzen sich, Raeume haben Tueren, die zu sind, Pfeiler
// verstellen den Blick, und in den Nischen steht manchmal etwas.
//
// Raster: 50 x 50 Kacheln zu 32 px. Kachelwerte: 0 = Fels, 1 = Boden, 2 = Treppe, 3 = Boden, auf dem etwas Schweres steht (man sieht
// darueber hinweg, kommt aber nicht durch), 8 = Tuer, 9 = Abgrund (hallen.js). Ob eine Tuer offen ist, steht in ebene.tueren (tueren.js).

// ---- Konstanten zum Nachjustieren -------------------------------------
var KACHEL = 32;          // Kantenlaenge einer Kachel in Pixeln
var RASTER = 50;          // Breite und Hoehe des Dungeons in Kacheln
var EBENEN_MAX = 4;       // ab dieser Ebene fuehrt die Treppe in die Kammer der Kerzen
var SPERRE = 3;           // Kachelwert: Boden mit etwas Schwerem darauf (Tisch, Sarg, Fass)
var TUER = 8;             // Kachelwert: Tuer in der Raumwand
// Innenmasse der Raeume je Rolle: [Breite von, bis, Hoehe von, bis]
var RAUM_MASS = { start: [4, 5, 3, 4], treppe: [7, 8, 6, 7], schluessel: [6, 7, 5, 6], schatz: [4, 5, 4, 4], kapelle: [5, 6, 5, 5], horde: [9, 10, 7, 8],
                  unhold: [9, 10, 7, 8], gemach: [8, 8, 6, 6], normal: [4, 8, 4, 6], zelle: [3, 3, 3, 3], geheim: [5, 6, 4, 5], keller: [7, 7, 5, 5] };                                   // "halle": Masse in hallen.js
// Was es auf jeder Ebene gibt (Reihenfolge = Bauabfolge, Grosses zuerst). "ort" = besonderer Raum (orte.js sucht aus, welcher).
var RAUM_PLAN = [null,
  ["unhold", "halle", "treppe", "start", "gemach", "horde", "ort", "ort", "schluessel", "kapelle", "keller", "geheim", "normal", "schatz", "normal", "zelle", "zelle", "zelle"],
  ["unhold", "halle", "treppe", "start", "horde", "ort", "ort", "ort", "schluessel", "kapelle", "normal", "schatz", "normal", "zelle", "zelle"],
  ["unhold", "halle", "treppe", "start", "horde", "ort", "ort", "ort", "schluessel", "kapelle", "normal", "schatz", "normal", "zelle", "zelle", "zelle", "zelle"],
  ["unhold", "halle", "treppe", "start", "horde", "ort", "ort", "ort", "schluessel", "kapelle", "normal", "schatz", "normal", "normal", "zelle", "zelle"]];
var RAUM_PFLICHT = { unhold: 1, halle: 1, treppe: 1, start: 1, gemach: 1, schluessel: 1, kapelle: 1, schatz: 1, horde: 1, ort: 1, geheim: 1, keller: 1 };     // ohne die wird neu gewuerfelt (von "ort" darf einer fehlen)
var RAUM_BLATT = { unhold: 1, zelle: 1, schatz: 1 };                         // haengen mit einer einzigen Tuer am naechsten Gang
var RAUM_VERBORGEN = { geheim: 1, keller: 1 };                               // ohne Tuer nach aussen (kammer.js fuehrt hinein)
// Gangart je Ebene: krumm = wie sehr der Gang dem Zufall folgt, knick = Scheu vor dem Abbiegen, breit = Anteil der verbreiterten Kacheln
var GANG_ART = [null, { krumm: 1.7, knick: 2.4, breit: 0.8 }, { krumm: 3.6, knick: 0.5, breit: 0.42 }, { krumm: 1.2, knick: 3.2, breit: 0.95 }, { krumm: 2.4, knick: 1.4, breit: 0.7 }];
var GANG_SCHLEIFEN = 3;   // zusaetzliche Verbindungen: Rundwege und Kreuzungen
var NISCHEN = 8, SACKGASSEN = 3;
var WEG_MIN = 42;         // so weit ist es mindestens bis zur Treppe
var HALLE_VERSUCHE = 30;  // so oft wird neu gewuerfelt, bis der Weg zur Treppe durch die Halle fuehrt
// -----------------------------------------------------------------------

function zufall(min, max) { // ganzzahlig, beide Grenzen inklusive
  return min + Math.floor(Math.random() * (max - min + 1));
}

// ---- Zugriff ------------------------------------------------------------------------------
function kachelAn(ebene, gx, gy) {
  var zeile = ebene.feld[gy]; return (zeile && zeile[gx]) || 0;      // ausserhalb = Fels; das Dorf ist breiter als RASTER (dorf.js)
}
function keinFels(ebene, gx, gy) { return kachelAn(ebene, gx, gy) !== 0; }
function tuerAn(ebene, gx, gy) { return ebene.tuerFeld ? ebene.tuerFeld[gy * RASTER + gx] || null : null; }
function tuerOffen(ebene, gx, gy) { var t = tuerAn(ebene, gx, gy); return !t || t.kaputt || t.auf > 0.55; }
function begehbar(ebene, gx, gy) { var k = kachelAn(ebene, gx, gy); return k === 1 || k === 2 || (k === TUER && tuerOffen(ebene, gx, gy)); }
// Kommt man dort durch, wenn man die Tuer aufmacht? (Wegfindung der Gegner, tueren.js)
function begehbarMitTuer(ebene, gx, gy) { var k = kachelAn(ebene, gx, gy); return k === 1 || k === 2 || k === TUER; }
// Haelt die Kachel den Blick, das Licht und Geschosse auf?
function blickFrei(ebene, gx, gy) { var k = kachelAn(ebene, gx, gy); return k !== 0 && (k !== TUER || tuerOffen(ebene, gx, gy)); }

// Breitensuche ueber alles, was mit offenen Tueren begehbar ist: Weglaenge von (sx,sy), -1 = nicht erreichbar.
function weglaengen(feld, sx, sy) {
  var d = [], x, y;
  for (y = 0; y < RASTER; y++) { d.push([]); for (x = 0; x < RASTER; x++) d[y].push(-1); }
  var q = [[sx, sy]]; d[sy][sx] = 0;
  for (var i = 0; i < q.length; i++) {
    var cx = q[i][0], cy = q[i][1], r = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    for (var k = 0; k < 4; k++) {
      var nx = cx + r[k][0], ny = cy + r[k][1];
      if (nx < 0 || ny < 0 || nx >= RASTER || ny >= RASTER || d[ny][nx] >= 0 || !feld[ny][nx] || feld[ny][nx] === SPERRE || feld[ny][nx] === ABGRUND) continue;
      d[ny][nx] = d[cy][cx] + 1; q.push([nx, ny]);
    }
  }
  return d;
}

// ---- Raeume setzen ---------------------------------------------------------------------------
function raumPlatz(raeume, w, h, puffer, wunsch) {
  var bester = null, wert = -1e9;
  for (var v = 0; v < 90; v++) {
    var x = zufall(1, RASTER - w - 1), y = zufall(1, RASTER - h - 1), frei = true;
    for (var i = 0; i < raeume.length && frei; i++) { var a = raeume[i]; if (x < a.x + a.w + puffer && x + w + puffer > a.x && y < a.y + a.h + puffer && y + h + puffer > a.y) frei = false; }
    if (!frei) continue;
    var p = { x: x, y: y, w: w, h: h, cx: x + (w >> 1), cy: y + (h >> 1) }, g = wunsch ? wunsch(p) : Math.random();
    if (g > wert) { wert = g; bester = p; }
    if (!wunsch) break;
  }
  return bester;
}
function abstand(a, b) { return Math.abs(a.cx - b.cx) + Math.abs(a.cy - b.cy); }

// ---- Gaenge: Wegsuche mit Laune (Dijkstra ueber Kachel und Richtung) ----------------------------------------
var RICHT = [[1, 0], [0, 1], [-1, 0], [0, -1]];
function gangBauer(feld, raeume, art) {
  var innen = new Uint8Array(RASTER * RASTER), laune = new Float32Array(RASTER * RASTER), gang = new Uint8Array(RASTER * RASTER), x, y, i, k;
  raeume.forEach(function (r) { for (var yy = r.y; yy < r.y + r.h; yy++) for (var xx = r.x; xx < r.x + r.w; xx++) innen[yy * RASTER + xx] = 1; });
  var grob = []; for (i = 0; i < 196; i++) grob.push(Math.random());                                    // weiche Laune: grobes Raster, dazwischen gemittelt
  for (y = 0; y < RASTER; y++) for (x = 0; x < RASTER; x++) {
    var fx = x / 4, fy = y / 4, ix = Math.floor(fx), iy = Math.floor(fy), u = fx - ix, v = fy - iy;
    laune[y * RASTER + x] = (grob[iy * 14 + ix] * (1 - u) + grob[iy * 14 + ix + 1] * u) * (1 - v) + (grob[(iy + 1) * 14 + ix] * (1 - u) + grob[(iy + 1) * 14 + ix + 1] * u) * v;
  }
  function gueltig(x, y) { return x > 0 && y > 0 && x < RASTER - 1 && y < RASTER - 1 && !innen[y * RASTER + x]; }
  function kosten(x, y) {
    var id = y * RASTER + x; if (gang[id]) return 0.4;
    var c = 1 + laune[id] * laune[id] * art.krumm * 2.2;
    for (var k = 0; k < 4; k++) if (gang[(y + RICHT[k][1]) * RASTER + x + RICHT[k][0]]) c += 1.3;       // nicht dicht neben einem anderen Gang herlaufen
    return c;
  }
  // von (sx,sy) zum Ziel; ziel(x,y) = true, wo der Weg enden darf
  function graben(sx, sy, ziel) {
    if (!gueltig(sx, sy)) return null;
    var d = new Float32Array(RASTER * RASTER * 4).fill(1e9), vor = new Int32Array(RASTER * RASTER * 4).fill(-1), haufen = [], k;
    function rein(p, id) { var i = haufen.length; haufen.push([p, id]); while (i > 0) { var e = (i - 1) >> 1; if (haufen[e][0] <= p) break; haufen[i] = haufen[e]; i = e; } haufen[i] = [p, id]; }
    function raus() { var t = haufen[0], l = haufen.pop(), n = haufen.length; if (n) { var i = 0; for (;;) { var c = 2 * i + 1; if (c >= n) break; if (c + 1 < n && haufen[c + 1][0] < haufen[c][0]) c++; if (haufen[c][0] >= l[0]) break; haufen[i] = haufen[c]; i = c; } haufen[i] = l; } return t; }
    for (k = 0; k < 4; k++) { d[(sy * RASTER + sx) * 4 + k] = 0; rein(0, (sy * RASTER + sx) * 4 + k); }
    while (haufen.length) {
      var t = raus(), id = t[1], r = id & 3, p = id >> 2, px = p % RASTER, py = (p - px) / RASTER;
      if (t[0] > d[id] + 1e-6) continue;
      if (ziel(px, py) && !(px === sx && py === sy)) { var weg = []; while (id >= 0) { var q = id >> 2; if (!weg.length || weg[weg.length - 1] !== q) weg.push(q); id = vor[id]; } weg.reverse(); weg.forEach(function (q) { gang[q] = 1; feld[Math.floor(q / RASTER)][q % RASTER] = 1; }); return weg; }
      for (k = 0; k < 4; k++) {
        if (((k + 2) & 3) === r) continue;
        var nx = px + RICHT[k][0], ny = py + RICHT[k][1]; if (!gueltig(nx, ny)) continue;
        var nd = t[0] + kosten(nx, ny) + (k !== r ? art.knick : 0), nid = (ny * RASTER + nx) * 4 + k;
        if (nd < d[nid]) { d[nid] = nd; vor[nid] = id; rein(nd, nid); }
      }
    }
    return null;
  }
  // Tuerplatz an der Wand von Raum r, moeglichst zum Punkt (zx, zy) hin. Gibt { x, y, ax, ay } (Tuer und Kachel davor) oder null.
  function tuerPlatz(r, zx, zy) {
    var l = [], x, y; r.tuerPlaetze = r.tuerPlaetze || [];
    function dazu(tx, ty, ax, ay) {
      if (!gueltig(ax, ay)) return;
      for (var i = 0; i < r.tuerPlaetze.length; i++) if (Math.abs(r.tuerPlaetze[i].x - tx) + Math.abs(r.tuerPlaetze[i].y - ty) < 3) return;
      l.push({ x: tx, y: ty, ax: ax, ay: ay, d: Math.hypot(ax - zx, ay - zy) + Math.random() * 5 + (gang[ay * RASTER + ax] ? -1 : 0) });
    }
    for (x = r.x + 2; x < r.x + r.w - 2; x++) { dazu(x, r.y, x, r.y - 1); dazu(x, r.y + r.h - 1, x, r.y + r.h); }
    for (y = r.y + 2; y < r.y + r.h - 2; y++) { dazu(r.x, y, r.x - 1, y); dazu(r.x + r.w - 1, y, r.x + r.w, y); }
    l.sort(function (a, b) { return a.d - b.d; });
    return l;
  }
  function tuerNehmen(r, p) { r.tuerPlaetze.push(p); feld[p.y][p.x] = TUER; }
  function verbinden(a, b) {
    var pa = (a.tuerPlaetze && a.tuerPlaetze.length && (a.tuerPlaetze.length >= 3 || Math.random() < 0.4)) ? a.tuerPlaetze.slice().sort(function (p, q) { return Math.hypot(p.x - b.cx, p.y - b.cy) - Math.hypot(q.x - b.cx, q.y - b.cy); }) : tuerPlatz(a, b.cx, b.cy);
    var pb = (b.tuerPlaetze && b.tuerPlaetze.length && (b.tuerPlaetze.length >= 3 || Math.random() < 0.4)) ? b.tuerPlaetze.slice().sort(function (p, q) { return Math.hypot(p.x - a.cx, p.y - a.cy) - Math.hypot(q.x - a.cx, q.y - a.cy); }) : tuerPlatz(b, a.cx, a.cy);
    for (var i = 0; i < Math.min(3, pa.length); i++) for (var j = 0; j < Math.min(3, pb.length); j++) {
      var A = pa[i], B = pb[j]; if (A.ax === B.ax && A.ay === B.ay) { gang[A.ay * RASTER + A.ax] = 1; feld[A.ay][A.ax] = 1; }
      else if (!graben(A.ax, A.ay, function (x, y) { return x === B.ax && y === B.ay; })) continue;
      if (a.tuerPlaetze.indexOf(A) < 0) tuerNehmen(a, A); if (b.tuerPlaetze.indexOf(B) < 0) tuerNehmen(b, B); return true;
    }
    return false;
  }
  function anhaengen(r) {                                 // Blatt: eine Tuer zum naechsten Gang
    var bx = r.cx, by = r.cy, bd = 1e9; for (var i = 0; i < gang.length; i++) if (gang[i]) { var dd = Math.abs(i % RASTER - r.cx) + Math.abs(Math.floor(i / RASTER) - r.cy); if (dd < bd) { bd = dd; bx = i % RASTER; by = Math.floor(i / RASTER); } }
    var l = tuerPlatz(r, bx, by);
    for (var k = 0; k < Math.min(8, l.length); k++) { var p = l[k]; if (gang[p.ay * RASTER + p.ax] || graben(p.ax, p.ay, function (x, y) { return gang[y * RASTER + x] === 1; })) { tuerNehmen(r, p); return true; } }
    return false;
  }
  return { gang: gang, innen: innen, gueltig: gueltig, graben: graben, verbinden: verbinden, anhaengen: anhaengen };
}

// ---- Eine Ebene ---------------------------------------------------------------------------------------
function erzeugeEbene(ebenenNr, streng) {
  var feld = [], x, y, i, k;
  for (y = 0; y < RASTER; y++) { feld.push([]); for (x = 0; x < RASTER; x++) feld[y].push(0); }

  // 1. Raeume
  var raeume = [], start = null, treppe = null, halle = null, plan = RAUM_PLAN[ebenenNr], orte = orteWaehlen(ebenenNr, plan.filter(function (t) { return t === "ort"; }).length), fehlt = 0, ortNr = 0;
  var ecke = [[8, 8], [RASTER - 9, 8], [8, RASTER - 9], [RASTER - 9, RASTER - 9]][zufall(0, 3)];
  for (i = 0; i < plan.length; i++) {
    var typ = plan[i], ort = typ === "ort" ? orte[ortNr++] : (typ === "halle" ? HALLEN[ebenenNr] : null), m = ort ? ORTE[ort].mass : RAUM_MASS[typ], w = zufall(m[0], m[1]) + 2, h = zufall(m[2], m[3]) + 2, wunsch = null;
    if (typ === "start") wunsch = function (p) { return -Math.hypot(p.cx - ecke[0], p.cy - ecke[1]); };
    else if (typ === "treppe") wunsch = function (p) { return Math.hypot(p.cx - ecke[0], p.cy - ecke[1]) + Math.random() * 8; };
    else if (typ === "halle") wunsch = function (p) { return -Math.abs(Math.hypot(p.cx - ecke[0], p.cy - ecke[1]) - 28) + Math.random() * 8; };      // auf halbem Weg: Zur Treppe geht es durch sie hindurch
    else if (typ === "unhold") wunsch = function (p) { return -Math.abs(Math.hypot(p.cx - ecke[0], p.cy - ecke[1]) - 24) + Math.random() * 6; };      // weder am Anfang noch am Ende: man kommt an seiner Tuer vorbei
    else if (typ === "kapelle") wunsch = function (p) { return -Math.abs(Math.hypot(p.cx - ecke[0], p.cy - ecke[1]) - 15) + Math.random() * 8; };
    var p = raumPlatz(raeume, w, h, 2, wunsch) || raumPlatz(raeume, w, h, 1, wunsch);
    if (!p) { if (typ === "ort") { if (++fehlt > 1) return null; } else if (RAUM_PFLICHT[typ] && !(typ === "horde" && raeume.some(function (r) { return r.typ === "horde"; }))) return null; continue; }
    p.typ = typ; p.ort = ort; raeume.push(p); if (typ === "start") start = p; if (typ === "treppe") treppe = p; if (typ === "halle") halle = p;
    for (y = p.y + 1; y < p.y + p.h - 1; y++) for (x = p.x + 1; x < p.x + p.w - 1; x++) feld[y][x] = 1;
  }

  // 2. Gaenge: Spannbaum ueber die Raeume, dann Rundwege, dann die Blaetter an den naechsten Gang
  var bau = gangBauer(feld, raeume, GANG_ART[ebenenNr]), knoten = raeume.filter(function (r) { return !RAUM_BLATT[r.typ] && !RAUM_VERBORGEN[r.typ] && !(halle && r === treppe); }), drin = [start], paar = {};
  function schl(a, b) { return raeume.indexOf(a) + "-" + raeume.indexOf(b); }
  while (drin.length < knoten.length) {
    var ba = null, bb = null, bd = 1e9;
    for (i = 0; i < drin.length; i++) for (k = 0; k < knoten.length; k++) {
      if (drin.indexOf(knoten[k]) >= 0) continue;
      var dd = abstand(drin[i], knoten[k]) + ((drin[i].typ === "start" || drin[i].typ === "treppe") && drin.length > 2 ? 14 : 0) + (drin[i] === start && knoten[k] === treppe ? 60 : 0);      // Start und Treppe eher als Enden
      if (dd < bd) { bd = dd; ba = drin[i]; bb = knoten[k]; }
    }
    if (!bau.verbinden(ba, bb)) return null;
    paar[schl(ba, bb)] = paar[schl(bb, ba)] = true; drin.push(bb);
  }
  for (var extra = 0, vs = 0; extra < GANG_SCHLEIFEN && vs < 12; vs++) {
    var q1 = knoten[zufall(0, knoten.length - 1)], nah = knoten.filter(function (r) { return r !== q1 && !paar[schl(q1, r)] && r !== start && r !== treppe; }).sort(function (a, b) { return abstand(q1, a) - abstand(q1, b); });
    if (q1 === start || q1 === treppe || !nah.length) continue;
    var q2 = nah[zufall(0, Math.min(2, nah.length - 1))]; if (bau.verbinden(q1, q2)) { paar[schl(q1, q2)] = paar[schl(q2, q1)] = true; extra++; }
  }
  if (halle && !bau.verbinden(halle, treppe)) return null;                                  // die Treppe haengt an der Halle
  for (i = 0; i < raeume.length; i++) if (RAUM_BLATT[raeume[i].typ] && !bau.anhaengen(raeume[i])) { if (RAUM_PFLICHT[raeume[i].typ]) return null; raeume[i].tot = true; }
  raeume.filter(function (r) { return r.tot; }).forEach(function (r) { for (y = r.y + 1; y < r.y + r.h - 1; y++) for (x = r.x + 1; x < r.x + r.w - 1; x++) feld[y][x] = 0; });
  raeume = raeume.filter(function (r) { return !r.tot; });

  // 3. Hauptweg verbreitern, Nischen und Sackgassen
  var weit = weglaengen(feld, start.cx, start.cy); if (weit[treppe.cy][treppe.cx] < WEG_MIN) return null;
  gangVerbreitern(feld, bau, GANG_ART[ebenenNr].breit, weit, treppe);
  var nischen = nischenGraben(feld, bau), enden = sackgassenGraben(feld, bau);

  feld[treppe.cy][treppe.cx] = 2;
  var ebene = { feld: feld, raeume: raeume.filter(function (r) { return !RAUM_VERBORGEN[r.typ]; }), verborgen: raeume.filter(function (r) { return RAUM_VERBORGEN[r.typ]; }),
                start: { x: start.cx, y: start.cy }, treppe: { x: treppe.cx, y: treppe.cy }, ebenenNr: ebenenNr, nischen: nischen, enden: enden, moebel: [], schloss: true, treppeOffen: false };
  if (halle && streng && !nurDurch(ebene, halle)) return null;
  tuerenAnlegen(ebene);                                       // tueren.js
  pfeilerSetzen(ebene);
  ebene.raeume.forEach(function (r) { if (r.ort) ORTE[r.ort].bauen(ebene, r); if (r.typ === "unhold") unholdRaum(ebene, r); });      // orte.js, unholde.js: Moebel, gesperrte Kacheln
  ebeneSchmuecken(ebene);                                     // stimmung.js: Leichen, Kerzen, was sonst herumsteht
  raumTypenEintragen(ebene);                                  // raeume.js: typFeld
  // 4. Pruefen: alles muss erreichbar sein, auch zwischen den Moebeln
  weit = weglaengen(feld, start.cx, start.cy);
  var zu = {}; ebene.verborgen.forEach(function (r) { for (y = r.y; y < r.y + r.h; y++) for (x = r.x; x < r.x + r.w; x++) zu[y * RASTER + x] = 1; });
  for (y = 0; y < RASTER; y++) for (x = 0; x < RASTER; x++) if (feld[y][x] > 0 && feld[y][x] !== SPERRE && feld[y][x] !== ABGRUND && weit[y][x] < 0 && !zu[y * RASTER + x]) return null;
  ebene.weit = weit; sondergaenge(ebene, bau);                 // hallen.js
  return ebene;
}

// Kommt man nur durch diesen Raum zur Treppe?
function nurDurch(ebene, r) {
  var f = ebene.feld.map(function (z, y) { return y <= r.y || y >= r.y + r.h - 1 ? z : z.map(function (k, x) { return x > r.x && x < r.x + r.w - 1 ? 0 : k; }); });
  return weglaengen(f, ebene.start.x, ebene.start.y)[ebene.treppe.y][ebene.treppe.x] < 0;
}

// Der Weg vom Start zur Treppe wird stellenweise zwei Kacheln breit; Seitengaenge bleiben schmal.
function gangVerbreitern(feld, bau, anteil, weit, treppe) {
  var x = treppe.cx, y = treppe.cy, weg = [], v = 0;
  while (weit[y][x] > 0 && v++ < 600) { for (var k = 0; k < 4; k++) { var nx = x + RICHT[k][0], ny = y + RICHT[k][1]; if (nx >= 0 && ny >= 0 && nx < RASTER && ny < RASTER && weit[ny][nx] === weit[y][x] - 1) { x = nx; y = ny; break; } } if (bau.gang[y * RASTER + x]) weg.push([x, y]); }
  var seite = Math.random() < 0.5 ? 1 : -1, an = Math.random() < anteil;
  weg.forEach(function (q, i) {
    if (i % 7 === 0) an = Math.random() < anteil;
    if (!an) return;
    [[seite, 0], [0, seite]].forEach(function (o) { var x2 = q[0] + o[0], y2 = q[1] + o[1]; if (bau.gueltig(x2, y2) && !feld[y2][x2]) { feld[y2][x2] = 1; bau.gang[y2 * RASTER + x2] = 1; } });
  });
}
// Ein Stueck Fels, das bis auf den Eingang rundum geschlossen ist?
function felsRundum(feld, x, y, vx, vy) {
  for (var j = -1; j <= 1; j++) for (var i = -1; i <= 1; i++) { var ax = x + i, ay = y + j; if (ax < 1 || ay < 1 || ax >= RASTER - 1 || ay >= RASTER - 1) return false; if (Math.abs(ax - vx) + Math.abs(ay - vy) <= 1) continue; if (feld[ay][ax] !== 0) return false; }
  return true;
}
function nischenGraben(feld, bau) {
  var l = [];
  for (var v = 0; v < 700 && l.length < NISCHEN; v++) {
    var i = zufall(0, RASTER * RASTER - 1); if (!bau.gang[i]) continue;
    var x = i % RASTER, y = Math.floor(i / RASTER), r = RICHT[zufall(0, 3)], nx = x + r[0], ny = y + r[1];
    if (feld[y][x] !== 1 || !bau.gueltig(nx, ny) || feld[ny][nx] !== 0 || feld[y - r[1]] === undefined) continue;
    if (l.some(function (n) { return Math.abs(n.x - nx) + Math.abs(n.y - ny) < 7; })) continue;
    // links und rechts vom Eingang muss Fels sein, dahinter und daneben auch
    var a = [nx + r[1], ny + r[0]], b = [nx - r[1], ny - r[0]], c = [nx + r[0], ny + r[1]];
    if ([a, b, c].some(function (q) { return kachelAn({ feld: feld }, q[0], q[1]) !== 0; })) continue;
    feld[ny][nx] = 1; l.push({ x: nx, y: ny, rx: r[0], ry: r[1] });      // (rx, ry) zeigt vom Gang in die Nische
  }
  return l;
}
function sackgassenGraben(feld, bau) {
  var l = [];
  for (var v = 0; v < 500 && l.length < SACKGASSEN; v++) {
    var i = zufall(0, RASTER * RASTER - 1); if (!bau.gang[i]) continue;
    var x = i % RASTER, y = Math.floor(i / RASTER), k = zufall(0, 3), lang = zufall(4, 8), knick = zufall(2, 4), weg = [], vx = x, vy = y; if (feld[y][x] !== 1) continue;
    for (var s = 0; s < lang; s++) { if (s === knick) k = (k + (Math.random() < 0.5 ? 1 : 3)) & 3; var nx = vx + RICHT[k][0], ny = vy + RICHT[k][1]; if (!bau.gueltig(nx, ny) || feld[ny][nx] !== 0) break;
      var ok = true; for (var j = 0; j < 4; j++) { var ax = nx + RICHT[j][0], ay = ny + RICHT[j][1]; if ((ax !== vx || ay !== vy) && (kachelAn({ feld: feld }, ax, ay) !== 0 || bau.innen[ay * RASTER + ax])) ok = false; } if (!ok) break; weg.push([nx, ny]); vx = nx; vy = ny; }
    if (weg.length < 4) continue;
    weg.forEach(function (q) { feld[q[1]][q[0]] = 1; bau.gang[q[1] * RASTER + q[0]] = 1; }); l.push({ x: vx, y: vy, lang: weg.length });
  }
  return l;
}
// Pfeiler in grossen Raeumen: einzelne Felsbloecke, die den Blick verstellen. Nie vor einer Tuer, nie in der Mitte.
function pfeilerSetzen(ebene) {
  ebene.raeume.forEach(function (r) {
    var iw = r.w - 2, ih = r.h - 2; if (!(r.typ === "horde" || r.typ === "treppe" || (r.typ === "normal" && iw >= 7 && ih >= 5)) || iw < 7 || ih < 5) return;
    for (var x = 2; x < iw - 1; x += 3) for (var y = 1; y < ih - 1; y += Math.max(3, ih - 3)) {
      var gx = r.x + 1 + x - (iw % 3 === 0 ? 0 : 0), gy = r.y + 1 + y; if (Math.abs(gx - r.cx) + Math.abs(gy - r.cy) < 2 || (r.typ === "treppe" && Math.abs(gx - r.cx) < 2 && Math.abs(gy - r.cy) < 2)) continue;
      var nah = false; for (var j = -2; j <= 2; j++) for (var i = -2; i <= 2; i++) if (kachelAn(ebene, gx + i, gy + j) === TUER && Math.abs(i) + Math.abs(j) < 3) nah = true;
      if (!nah) ebene.feld[gy][gx] = 0;
    }
  });
}

// Neue Ebene erzeugen (mit Ausfallsicherheit, falls der Zufall Pech hat).
function neueEbene(ebenenNr) {
  for (var versuch = 0; versuch < 60; versuch++) {
    var ebene = erzeugeEbene(ebenenNr, versuch < HALLE_VERSUCHE);
    if (ebene) { ebene.versuche = versuch + 1; return ebene; }
  }
  // Notfall: ein einziger grosser Saal, damit das Spiel nie haengen bleibt
  var feld = [], y, x;
  for (y = 0; y < RASTER; y++) { feld.push([]); for (x = 0; x < RASTER; x++) feld[y].push(y === 0 || y === RASTER - 1 || x === 0 || x === RASTER - 1 ? 0 : 1); }
  return { feld: feld, raeume: [{ x: 0, y: 0, w: RASTER, h: RASTER, cx: RASTER >> 1, cy: RASTER >> 1, typ: "normal" }], verborgen: [], start: { x: 3, y: 3 }, treppe: { x: RASTER - 4, y: RASTER - 4 },
           ebenenNr: ebenenNr, nischen: [], enden: [], moebel: [], tueren: [] };
}
