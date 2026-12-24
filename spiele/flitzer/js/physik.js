// physik.js — das Rennen selbst: Fahrverhalten, Zusammenstöße, Extras, Hindernisse, Runden und Plätze. Greift nicht auf die Seite zu.
//
// Ein Rennen: R = RENNEN.neu(streckenId, fahrer, { runden, modus, saat });  R.schritt(sekunden);
//   fahrer   [{ name, fahrzeug, farbe, art: "mensch" | "ki" | "fern", stufe, hilfe, mensch }]   (mensch: bei "fern" angeben, ob dort ein Mensch fährt)
//   modus    "rennen" (Runden, Plätze) oder "ko" (ein Bild für alle: wer aus dem Bild fällt, ist raus; siehe koPruefen)
//   R.ev     Ereignisse seit dem letzten Bild (Töne, Funken, Meldungen); die Anzeige leert die Liste
//   R.melde  Funktion für Ereignisse, die andere Handys wissen müssen (siehe netz.js)
// Jedes Auto gehört genau einem Gerät (eigen = true); nur dort wird es gerechnet und entschieden, ob es getroffen ist. Fremde Autos
// (art "fern") folgen den Angaben aus dem Netz. Was sich im Zimmer bewegt, hängt nur von der Rennzeit R.t ab und läuft damit überall gleich.
var RENNEN = (function () {
"use strict";
var ST = STRECKEN, DS = ST.DS, winkel = ST.winkel;
var DT = 1 / 120, SCHWERE = 950, PI2 = Math.PI * 2;
// Lenken mit dem Finger: leine = so weit (in Bildpunkten) hängt der Ausgangspunkt hinter dem Finger her, tot = ab so viel Ziehen zählt es, dreh = so viel
// wendiger als mit Tasten, folgt = so schnell stellt sich die Nase ein (je Sekunde), rand und fuehrt = unsichtbarer Randstein (ab wo, wie stark).
// Alle Werte sind mit tests/flitzer_mensch.mjs ausprobiert: ein nachgestellter Mensch mit Reaktionszeit und zittrigem Daumen fährt damit ganze Rennen.
var ZEIGEN = { leine: 24, tot: 6, dreh: 2.1, folgt: 18, rand: 0.4, fuehrt: 0.7 };
// Lenken mit Tasten: an = Einschlag beim Antippen, zeit = Sekunden bis voll, spur und spurMax = Geradestellen (Stärke, Grenze), kurve = Anteil der Kurve, den das Auto selbst nimmt
var TASTE = { an: 0.5, zeit: 0.16, spur: 3, spurMax: 0.7, kurve: 0.4 };
var R_WAND = 15, KREIS = 13.5, ACHSE = 10.5;                    // Abstand zur Wand; ein Auto stößt mit zwei Kreisen (vorn, hinten) an
var EXTRAS = {
  turbo: { name: "Turbo", text: "schiebt an" }, murmel: { name: "Murmel", text: "rollt dem Vordermann nach" }, kaugummi: { name: "Kaugummi", text: "klebt hinter dir" },
  blase: { name: "Seifenblase", text: "schützt einmal" }, schrumpf: { name: "Schrumpfstrahl", text: "macht alle anderen klein" }, hupe: { name: "Riesenhupe", text: "bläst alle weg" }
};
// Was in der Kiste ist, hängt vom Platz ab: hinten gibt es mehr Schub, vorne mehr Schutz. Zeile = Platz 1 bis 5
var CHANCEN = [
  { kaugummi: 45, blase: 35, hupe: 12, murmel: 8 }, { murmel: 32, kaugummi: 22, turbo: 20, blase: 16, hupe: 10 }, { murmel: 30, turbo: 34, hupe: 14, blase: 12, kaugummi: 10 },
  { turbo: 45, murmel: 27, schrumpf: 14, hupe: 14 }, { turbo: 50, schrumpf: 28, murmel: 22 }
];
var STREU = { klotz: { r: 11, reib: 2.6 }, ball: { r: 20, reib: 0.9 }, ring: { r: 9, reib: 2.4 }, klammer: { r: 8, reib: 2.6 }, radierer: { r: 12, reib: 3 }, blatt: { r: 11, reib: 3.2 }, kiesel: { r: 8, reib: 2.8 },
  blase: { r: 15, reib: 1.4, platzt: true }, stern: { r: 11, reib: 2.4 }, nuss: { r: 10, reib: 1.3 } };

function klemm(v, a, b) { return v < a ? a : v > b ? b : v; }
function zufall(saat) { var s = saat >>> 0; return function () { s = (s + 0x6D2B79F5) >>> 0; var t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function umlauf(a, n) { a = ((a % n) + n) % n; return a > n / 2 ? a - n : a; }         // Abstand auf der Runde, -n/2 bis n/2

// ---------- Bewegtes (nur von der Zeit abhängig) ----------
function rollerOrt(r, t) { var a = (t / r.periode + r.phase) * PI2, q = Math.sin(a) * r.weite; return { x: r.x + r.qx * q, y: r.y + r.qy * q, q: q, v: Math.cos(a) * r.weite * PI2 / r.periode, dreh: q / r.r }; }
function kreiselOrt(r, j, t) {
  var a = (t / r.periode + j / r.n) * PI2, q = Math.sin(a) * r.quer, l = Math.cos(a) * r.laengs, vq = Math.cos(a) * r.quer, vl = -Math.sin(a) * r.laengs;
  return { x: r.x + r.qx * q + r.tx * l, y: r.y + r.qy * q + r.ty * l, q: q, l: l, w: Math.atan2(r.qy * vq + r.ty * vl, r.qx * vq + r.tx * vl) };
}
// Eisenbahn: Wagen j (0 = Lok) als { x, y, w } oder null, wenn er gerade nicht im Zimmer ist
function zugOrt(z, j, t) {
  var lang = z.lang + z.wagen * 56 + z.pause * z.tempo, s = ((t * z.tempo + lang * 0.35) % lang + lang) % lang - j * 56;
  if (s < 0 || s > z.lang - DS) return null;
  var k = s / DS, a = Math.floor(k), f = k - a, p = z.p[a], q = z.p[Math.min(z.n - 1, a + 1)];
  return { x: p[0] + (q[0] - p[0]) * f, y: p[1] + (q[1] - p[1]) * f, w: Math.atan2(q[1] - p[1], q[0] - p[0]), s: s };
}
function windKraft(w, t) { if (t < 0) return 0; var p = t % w.periode; return p < w.an ? Math.pow(Math.sin(p / w.an * Math.PI), 0.7) : 0; }
function dunkelheit(l, t) { if (t < 0) return 0; var p = t % l.periode; return klemm(Math.min((p - l.ab) / 0.7, (l.ab + l.dunkel - p) / 0.7), 0, 1); }

// ---------- Aufbau ----------
function neu(streckenId, fahrer, opt) {
  var S = ST.bauen(streckenId), o = opt || {};
  var R = { S: S, D: S.def, t: -3.4, losT: 0, rest: 0, phase: "zahl", modus: o.modus || "rennen", runden: o.runden || 3, punkteZiel: o.punkte || 3, saat: o.saat || 1, wuerfel: zufall((o.saat || 1) * 7919 + 13),
    autos: [], murmeln: [], gummis: [], kisten: S.kisten.map(function () { return { bis: 0 }; }), streu: [], ev: [], melde: null, nummer: 1, zahl: 9, ziele: 0, endeAb: null, ranglisteT: 0, koRunde: 0, koWarte: 0, sieger: -1, extras: o.extras !== false };
  R.autos = fahrer.map(function (f, nr) { return auto(f, nr); });
  streuen(R);
  aufstellen(R, 0, o.reihe || R.autos.map(function (a) { return a.nr; }));
  R.schritt = function (dt) { R.rest += Math.min(dt, 0.25); while (R.rest >= DT) { R.rest -= DT; tick(R, DT); } };
  return R;
}
function auto(f, nr) {
  var fz = FAHRZEUGE.hol(f.fahrzeug);
  return { nr: nr, name: f.name, fz: fz, farbe: f.farbe, art: f.art, stufe: f.stufe || "mittel", hilfe: !!f.hilfe, eigen: f.art !== "fern", mensch: f.mensch === undefined ? f.art !== "ki" : !!f.mensch,
    x: 0, y: 0, w: 0, vx: 0, vy: 0, z: 0, vz: 0, i: 0, k: 0, d: 0, e: 0, weg: 0, lenk: 0, taste: 0, tempo: 0, quer: 0,
    roh: { lenk: 0, gas: 0, brems: 0, ziel: null, extra: false },                                        // setzt die Seite (Finger, Tasten)
    eing: { lenk: 0, gas: 0, brems: 0, ziel: null, extra: false }, extraWar: false,
    schleuder: 0, turbo: 0, kleb: 0, klein: 0, schild: 0, schutz: 0, fall: 0, nass: 0, warten: 0, dreher: 0, imFleck: null,
    extra: null, wuerfelt: 0, extraSeit: 0, runde: 0, rundeAb: 0, zeiten: [], platz: nr + 1, fertig: 0, zeit: null, tf: 1, ki: null, hilfeKi: null, stillT: 0, stillWeg: 0, falschT: 0, rumsT: -9, raus: false, punkte: 0, netz: null, still: 0 };
}
// Startaufstellung: hintereinander versetzt; reihe = Nummern der Autos von vorn nach hinten, weg = Stelle der Startlinie
function aufstellen(R, weg, reihe) {
  reihe.forEach(function (nr, platz) {
    var a = R.autos[nr], i = weg - 5.5 - platz * 4.4, d = platz % 2 ? 32 : -32, p = R.S.punkt(i, d);
    a.x = p.x; a.y = p.y; a.w = p.w; a.vx = a.vy = a.vz = a.z = 0; a.weg = i; a.i = ((i % R.S.n) + R.S.n) % R.S.n; a.k = Math.round(a.i) % R.S.n; a.d = d; a.e = R.S.ebene[a.k]; a.lenk = a.taste = 0;
    a.schleuder = a.turbo = a.kleb = a.klein = a.schild = a.schutz = a.fall = a.nass = a.warten = a.dreher = 0; a.raus = false; a.imFleck = null; a.stillT = 0; a.stillWeg = i; a.netz = null; a.platz = platz + 1;
    if (R.modus === "ko") { a.extra = null; a.wuerfelt = 0; }
  });
}
function streuen(R) {
  var S = R.S, w = zufall(R.saat * 31 + 5);
  (R.D.streu || []).forEach(function (g) {
    for (var j = 0; j < g.n; j++) {
      var i = S.idx(g.von + (g.bis - g.von) * (j + w()) / g.n), d = (w() * 2 - 1) * (S.breite - 8), p = S.punkt(i, d);
      R.streu.push({ art: g.art, x: p.x, y: p.y, vx: 0, vy: 0, w: w() * 6.28, vw: 0, i: i, x0: p.x, y0: p.y, i0: i, r: STREU[g.art].r, ton: Math.floor(w() * 5), weg: 0, wach: 0 });
    }
  });
}

// ---------- Ein Zeitschritt ----------
function tick(R, dt) {
  var A = R.autos, k, a;
  R.t += dt;
  if (R.phase === "zahl") {
    var z = Math.ceil(R.losT - R.t); if (z < R.zahl && z >= 0) { R.zahl = z; if (z <= 3) R.ev.push(z > 0 ? { a: "zahl", n: z } : { a: "los" }); }
    if (R.t >= R.losT) { R.phase = "lauf"; A.forEach(function (a) { a.rundeAb = R.t; a.stillT = 0; }); }
  }
  var los = R.phase === "lauf" || R.phase === "ende";
  for (k = 0; k < A.length; k++) {
    a = A[k]; if (a.raus) continue;
    zeitgeber(R, a, dt);
    if (!a.eigen) { fern(R, a, dt); continue; }
    if (a.fall > 0) { a.fall -= dt; a.vx *= Math.exp(-2 * dt); a.vy *= Math.exp(-2 * dt); a.x += a.vx * dt; a.y += a.vy * dt; if (a.fall <= 0) { a.fall = 0; zurueck(R, a, a.fallZiel); } continue; }
    if (los) steuern(R, a, dt);
    fahren(R, a, dt, los);
    if (los) umgebung(R, a, dt);
    strecke(R, a, dt);
  }
  stossen(R);
  geschosse(R, dt); streuBewegen(R, dt);
  if (R.phase === "lauf") {
    if (R.modus === "ko") { if (R.koWarte > 0) koWeiter(R, dt); }
    else zielPruefen(R);
    R.ranglisteT -= dt; if (R.ranglisteT <= 0) { R.ranglisteT = 0.1; rangliste(R); }
  }
}
var ZEITEN = ["schleuder", "turbo", "kleb", "klein", "schild", "schutz", "nass", "warten"];
function zeitgeber(R, a, dt) {
  for (var k = 0; k < ZEITEN.length; k++) { var z = ZEITEN[k]; if (a[z] > 0) { a[z] -= dt; if (a[z] <= 0) { a[z] = 0; if (z === "schild" && a.eigen) R.ev.push({ a: "blaseWeg", nr: a.nr, x: a.x, y: a.y }); if (z === "klein") R.ev.push({ a: "gross", nr: a.nr }); } } }
  if (a.schleuder > 0) a.dreher += dt * 15 * Math.min(1, a.schleuder * 1.6); else if (a.dreher) { var r = winkel(a.dreher); a.dreher = Math.abs(r) < 0.05 ? 0 : r * Math.exp(-14 * dt); }
  if (a.eigen && a.wuerfelt > 0) { a.wuerfelt -= dt; if (a.wuerfelt <= 0) { a.wuerfelt = 0; a.extra = ziehe(R, a); a.extraSeit = R.t; R.ev.push({ a: "extraDa", nr: a.nr, extra: a.extra }); } }
}

// Eingaben: Mensch (von der Seite gesetzt), Computer, Fahrhilfe
function steuern(R, a, dt) {
  var e = a.eing, r = a.roh;
  if (a.art === "ki" || a.fertig) KI.denke(R, a, dt);
  else { e.lenk = r.lenk; e.gas = r.gas; e.brems = r.brems; e.ziel = r.ziel; e.extra = r.extra; if (a.hilfe) KI.helfen(R, a, dt); else if (e.ziel === null) tasten(R, a, dt); else randstein(R, a); }
  if (e.extra && !a.extraWar && !a.fertig) benutze(R, a);
  a.extraWar = e.extra;
}
// Der Finger zieht seinen Ausgangspunkt (ox, oy) an einer kurzen Leine hinter sich her; die Richtung von dort zum Finger ist die Fahrtrichtung.
// Ist die Leine kurz, genügt ein Zentimeter Ziehen für eine neue Richtung. Gibt die Richtung am Bildschirm zurück oder null, solange kaum gezogen wurde.
function leine(f, x, y) {
  f.x = x; f.y = y; var dx = x - f.ox, dy = y - f.oy, l = Math.sqrt(dx * dx + dy * dy); if (l > ZEIGEN.leine) { f.ox += dx / l * (l - ZEIGEN.leine); f.oy += dy / l * (l - ZEIGEN.leine); }
  if (l >= ZEIGEN.tot) f.w = Math.atan2(dy, dx); return f.w === undefined ? null : f.w;
}
// Unsichtbarer Randstein für Finger und Steuerknüppel: Wer am Straßenrand noch weiter nach außen zeigt, wird sanft längs zur Straße gelenkt.
// In der Mitte der Straße und beim Zurücklenken fährt das Auto genau dorthin, wohin man zeigt.
function randstein(R, a) {
  var S = R.S, e = a.eing, k = (a.k + Math.round(1 + Math.max(0, a.tempo) * 0.012)) % S.n, laengs = Math.atan2(S.ty[k], S.tx[k]), ab = winkel(e.ziel - laengs), rand = klemm((Math.abs(a.d) / S.breite - ZEIGEN.rand) / 0.5, 0, 1);
  if (rand > 0 && ab * a.d > 0 && Math.abs(ab) < 1.3) e.ziel -= ab * rand * ZEIGEN.fuehrt;
}
// Tasten und Pfeile kennen nur ganz oder gar nicht. Antippen gibt deshalb eine kleine Korrektur, Halten schlägt nach und nach voll ein. Einen
// Teil der Kurve nimmt das Auto von selbst mit, und losgelassen stellt es sich längs zur Straße. Enge Kurven muss man trotzdem selbst fahren.
function tasten(R, a, dt) {
  var e = a.eing, l = e.lenk, S = R.S, v = Math.max(0, a.tempo), k = (a.k + Math.round(2 + v * 0.015)) % S.n, ab = winkel(Math.atan2(S.ty[k], S.tx[k]) - a.w), laengs = Math.abs(ab) < 1.2;
  var kurve = laengs ? klemm(S.kr[k] * v / (a.fz.dreh * 0.86), -1, 1) * TASTE.kurve : 0;
  if (l) { a.taste = klemm((a.taste * l > 0 ? a.taste : l * TASTE.an) + l * dt / TASTE.zeit, -1, 1); e.lenk = klemm(kurve + a.taste, -1, 1); return; }
  a.taste = 0; e.lenk = laengs ? klemm(kurve + klemm(ab * TASTE.spur, -TASTE.spurMax, TASTE.spurMax), -1, 1) : 0;
}

// Fahrverhalten wie ein Spielzeugauto auf dem Teppich: Die Nase folgt dem Lenken sofort, die Fahrt folgt der Nase fast ohne zu rutschen, enge
// Kurven kosten etwas Tempo. Haftung (griff) heißt: so oft je Sekunde wird die Querbewegung aufgezehrt. Rutschig ist es nur, wo es rutschig
// sein soll: auf Milch, Schaum und Schnee, nass gespritzt, ein wenig auf den Fliesen im Bad.
function fahren(R, a, dt, los) {
  var fz = a.fz, e = a.eing, S = R.S, luft = a.z > 0, hx = Math.cos(a.w), hy = Math.sin(a.w), v = a.vx * hx + a.vy * hy, q = -a.vx * hy + a.vy * hx;
  var griff = R.D.griff, tempo = 1, neben = Math.abs(a.d) > S.breite + 4;
  if (neben && !luft) tempo = Math.min(1, R.D.neben * fz.neben);
  var F = a.imFleck;
  if (F && !luft) {
    var g = F.griff, t = F.tempo;
    if (F.glatt && fz.id === "eiswagen") g = Math.max(g, 0.75);
    if (F.zaeh && fz.id === "muellauto") t = 1;
    griff *= g; tempo = Math.min(tempo, t);
  }
  if (a.nass > 0) griff *= fz.id === "eiswagen" ? 0.8 : 0.3;
  if (a.kleb > 0 && fz.id !== "muellauto") tempo = Math.min(tempo, 0.34);
  var max = fz.tempo * tempo * a.tf * (a.turbo > 0 ? 1.4 : 1) * (a.klein > 0 ? 0.66 : 1);
  // Lenken: Finger und Steuerknüppel zeigen eine Richtung (ziel), dorthin dreht das Auto so schnell es kann; Tasten und Computer geben einen Einschlag vor
  var tv = Math.abs(v), dreh = fz.dreh * (0.32 + 0.68 * Math.min(1, tv / 120)) * (1 - 0.16 * Math.min(1.4, tv / 380)) * (luft ? 0.7 : 1), ab = 0;
  if (e.ziel !== null) { ab = winkel(e.ziel - a.w); dreh *= ZEIGEN.dreh; a.lenk = klemm(ab * ZEIGEN.folgt / dreh, -1, 1); }
  else a.lenk += klemm(klemm(e.lenk, -1, 1) - a.lenk, -24 * dt, 24 * dt);
  if (a.schleuder <= 0 && los && a.warten <= 0) {
    a.w += a.lenk * dreh * dt * (v < -8 && e.ziel === null ? -1 : 1);
    hx = Math.cos(a.w); hy = Math.sin(a.w); v = a.vx * hx + a.vy * hy; q = -a.vx * hy + a.vy * hx;
  }
  if (!luft) {
    if (a.schleuder > 0) { var ab2 = Math.exp(-2.1 * dt); v *= ab2; q *= ab2; }
    else {
      var soll = !los || a.warten > 0 ? 0 : e.brems > 0.1 ? (v > 20 ? 0 : -0.36 * max * e.brems) : max * klemm(e.gas, 0, 1);
      var zug = e.brems > 0.1 ? 4.2 : soll > v ? fz.zug * (a.turbo > 0 ? 2.6 : 1) : v > max * 1.03 ? (F && F.zaeh || a.kleb > 0 ? 7 : 2.4) : 1.5;
      v += (soll - v) * (1 - Math.exp(-zug * dt));
      q *= Math.exp(-fz.griff * griff * dt);
    }
    if (a.z <= 0 && a.vz <= 0) { a.z = 0; a.vz = 0; }
  } else q *= Math.exp(-6 * dt);                                                            // auch im Sprung lässt sich die Richtung noch etwas ändern
  a.vx = hx * v - hy * q; a.vy = hy * v + hx * q; a.tempo = v; a.quer = q;
  if (a.z > 0 || a.vz > 0) {
    a.vz -= SCHWERE * dt; a.z += a.vz * dt;
    if (a.z <= 0) { a.z = 0; if (a.vz < -120) R.ev.push({ a: "landen", nr: a.nr, x: a.x, y: a.y, k: -a.vz }); a.vz = a.vz < -260 ? -a.vz * 0.22 : 0; }
  }
}

// Lage zur Strecke, Wand, Tischkante, Schanze, Lücke, Runden
var LG = { i: 0, k: 0, d: 0 };
function strecke(R, a, dt) {
  var S = R.S, n = S.n;
  a.x += a.vx * dt; a.y += a.vy * dt;
  S.lage(a.x, a.y, a.i, LG);
  var di = umlauf(LG.i - a.i, n), alt = a.i;
  a.weg += di; a.i = LG.i; a.k = LG.k; a.d = LG.d; a.e = S.ebene[a.k];
  // Wand oder Tischkante
  var links = a.d < 0, lim = links ? S.limL[a.k] : S.limR[a.k], kante = links ? S.kanteL[a.k] : S.kanteR[a.k], weit = Math.abs(a.d);
  if (kante) { if (weit > lim + 2 && a.z < 40 && a.fall <= 0) { fallen(R, a, a.weg - 4, "tisch"); return; } }
  else if (weit > lim - R_WAND) {
    var s = links ? 1 : -1, nx = -S.ty[a.k] * s, ny = S.tx[a.k] * s, tief = weit - (lim - R_WAND);
    a.x += nx * tief; a.y += ny * tief; a.d += s * tief;
    var vn = a.vx * nx + a.vy * ny;
    if (vn < 0) {                                                                          // sanft berührt: an der Wand entlanggleiten; hart getroffen: ein kurzer Rückprall und Tempo weg
      var hart = klemm((-vn - 90) / 200, 0, 1), br = 1 - Math.min(0.28, -vn / 1100); a.vx = (a.vx - (1 + 0.25 * hart) * vn * nx) * br; a.vy = (a.vy - (1 + 0.25 * hart) * vn * ny) * br;
      var tw = Math.atan2(S.ty[a.k], S.tx[a.k]); if (Math.cos(a.w - tw) < 0) tw += Math.PI;                                      // die Nase dreht sich zur Fahrbahn, auch wenn der Finger noch in die Wand zeigt
      if (a.schleuder <= 0) a.w += winkel(tw - a.w) * Math.min(0.5, 0.12 - vn / 500);
      if (-vn > 70 && R.t - a.rumsT > 0.3) { a.rumsT = R.t; R.ev.push({ a: "rums", nr: a.nr, x: a.x - nx * R_WAND, y: a.y - ny * R_WAND, k: -vn }); }
    }
  }
  // Schanze: beim Überfahren der Kante abheben
  for (var r = 0; r < S.rampen.length; r++) {
    var P = S.rampen[r], v0 = umlauf(alt - P.i, n), v1 = umlauf(a.i - P.i, n);
    if (v0 < 0 && v1 >= 0 && v1 < 20 && a.z <= 0 && a.tempo > 60) {
      var flug = P.m ? Math.min(a.tempo * 0.62, 235) : Math.min(a.tempo * 0.45, 150);                                          // Flugweite: mit Turbo flacher statt weiter, damit man nicht erst in der nächsten Kurve landet
      a.vz = flug / a.tempo * SCHWERE / 2 * (a.fz.id === "monster" ? 1.22 : 1); a.z = 1; R.ev.push({ a: "sprung", nr: a.nr, x: a.x, y: a.y });
    }
  }
  if (S.loch[a.k] && a.z <= 0 && a.fall <= 0) {                                    // zu langsam über der Lücke: drüben geht es weiter
    var L = S.rampen.filter(function (P) { var u = umlauf(a.i - P.i, n); return P.m && u > -1 && u <= P.m + 1; })[0];
    if (L) fallen(R, a, a.weg + (L.m + 5 - umlauf(a.i - L.i, n)), R.S.id === "garten" ? "wasser" : "loch");
  }
  // Runde fertig?
  if (R.modus === "rennen" && R.phase === "lauf" && !a.fertig) {
    var rd = Math.floor(a.weg / n + 1e-9);
    if (rd > a.runde) {
      a.runde = rd; var zeit = R.t - a.rundeAb; a.rundeAb = R.t; a.zeiten.push(zeit);
      if (rd >= R.runden) imZiel(R, a, R.t);
      else R.ev.push({ a: "runde", nr: a.nr, n: rd + 1, letzte: rd + 1 === R.runden, zeit: zeit });
    }
  }
  // steht fest oder fährt falsch herum
  if (R.phase === "lauf") {
    a.stillT += dt;
    if (Math.abs(a.weg - a.stillWeg) > 5 || a.eing.gas < 0.3 || a.schleuder > 0 || a.warten > 0) { a.stillT = 0; a.stillWeg = a.weg; }
    if (a.stillT > (a.art === "ki" ? 1.8 : 3.2)) { zurueck(R, a, a.weg + 1); a.stillT = 0; }
    var gegen = a.tempo > 60 && Math.cos(a.w - Math.atan2(S.ty[a.k], S.tx[a.k])) < -0.35; a.falschT = gegen ? a.falschT + dt : 0;
  }
}
function fallen(R, a, ziel, art) {
  a.fall = 0.95; a.fallZiel = ziel; a.fallArt = art; a.turbo = 0; a.schleuder = 0;
  R.ev.push({ a: "fall", nr: a.nr, x: a.x, y: a.y, art: art });
}
// zurück auf die Straße setzen (nach einem Sturz oder wenn ein Auto festhängt)
function zurueck(R, a, weg) {
  var S = R.S, p;
  for (var v = 0; v < 40 && (S.loch[(((Math.round(weg) % S.n) + S.n) % S.n)] || S.pfosten.some(function (o) { return Math.abs(umlauf(weg - o.i, S.n)) < 7; })); v++) weg += 1;      // nicht in die Lücke und nicht vor einen Klotz
  p = S.punkt(weg, 0);
  a.x = p.x; a.y = p.y; a.w = p.w; a.vx = Math.cos(p.w) * 60; a.vy = Math.sin(p.w) * 60; a.z = 0; a.vz = 0; a.weg = weg; a.i = ((weg % S.n) + S.n) % S.n; a.k = Math.floor(a.i); a.d = 0; a.e = S.ebene[a.k];
  a.fall = 0; a.schutz = 1.8; a.warten = 0.3; a.lenk = a.taste = 0; a.imFleck = null; a.stillT = 0; a.stillWeg = weg; a.schleuder = 0; a.dreher = 0;
  R.ev.push({ a: "zurueck", nr: a.nr, x: a.x, y: a.y });
}

// Alles, was auf der Straße liegt oder sich bewegt, wirkt auf ein eigenes Auto
function umgebung(R, a, dt) {
  var S = R.S, n = S.n, k, o, dx, dy, t = R.t;
  a.imFleck = null;
  var boden = a.z < 14;
  if (boden) for (k = 0; k < S.flecken.length; k++) {
    o = S.flecken[k]; if (Math.abs(umlauf(a.i - o.i, n)) > 30) continue;
    dx = a.x - o.x; dy = a.y - o.y; var l = (dx * o.c + dy * o.s) / o.l, b = (-dx * o.s + dy * o.c) / o.b;
    if (l * l + b * b < 1) { a.imFleck = o.wirkung; if (a.fleckAlt !== o) { a.fleckAlt = o; if (a.tempo > 80) R.ev.push({ a: "fleck", nr: a.nr, x: a.x, y: a.y, art: o.art }); } break; }
  }
  if (!a.imFleck) a.fleckAlt = null;
  if (boden) for (k = 0; k < S.turbo.length; k++) {
    o = S.turbo[k]; if (Math.abs(umlauf(a.i - o.i, n)) > 8) continue;
    dx = a.x - o.x; dy = a.y - o.y; if (Math.abs(dx * o.c + dy * o.s) < 34 && Math.abs(-dx * o.s + dy * o.c) < 32 && a.turbo < 0.55) { if (a.turbo <= 0) R.ev.push({ a: "turbo", nr: a.nr, x: a.x, y: a.y }); a.turbo = 0.8; }
  }
  if (R.extras && a.z < 40 && !a.extra && a.wuerfelt <= 0 && !a.fertig) for (k = 0; k < S.kisten.length; k++) {
    o = S.kisten[k]; if (R.kisten[k].bis > t || Math.abs(umlauf(a.i - o.i, n)) > 6) continue;
    if (Math.pow(a.x - o.x, 2) + Math.pow(a.y - o.y, 2) < 27 * 27) { kisteWeg(R, k, a.nr); a.wuerfelt = 0.8; if (R.melde) R.melde({ e: "kiste", k: k, nr: a.nr }); break; }
  }
  for (k = 0; k < S.pfosten.length; k++) { o = S.pfosten[k]; if (Math.abs(umlauf(a.i - o.i, n)) < 14 && a.z < 60) festStoss(R, a, o.x, o.y, o.r + 13, 0, 0, 0.5, o.art); }
  for (k = 0; k < S.roller.length; k++) {
    o = S.roller[k]; if (Math.abs(umlauf(a.i - o.i, n)) > 22 || a.z > 34) continue;
    var p = rollerOrt(o, t), hl = Math.max(0, o.laenge / 2 - o.r), l2 = klemm((a.x - p.x) * o.tx + (a.y - p.y) * o.ty, -hl, hl);                    // nächster Punkt auf der Achse (Stift, Seife)
    festStoss(R, a, p.x + o.tx * l2, p.y + o.ty * l2, o.r + 13, o.qx * p.v, o.qy * p.v, 0.6, o.art);
  }
  for (k = 0; k < S.kreisel.length; k++) {
    o = S.kreisel[k]; if (Math.abs(umlauf(a.i - o.i, n)) > 26 || a.z > 34) continue;
    for (var j = 0; j < o.n; j++) { var q = kreiselOrt(o, j, t); festStoss(R, a, q.x, q.y, o.r + 13, Math.cos(q.w) * 60, Math.sin(q.w) * 60, 0.75, o.art); }
  }
  if (S.zug) for (k = 0; k < S.zug.wagen; k++) {
    var z = zugOrt(S.zug, k, t); if (!z || a.z > 45) continue;
    dx = a.x - z.x; dy = a.y - z.y; if (dx * dx + dy * dy > 60 * 60) continue;
    var c = Math.cos(z.w), s = Math.sin(z.w), le = klemm(dx * c + dy * s, -16, 16), ax = z.x + c * le, ay = z.y + s * le; dx = a.x - ax; dy = a.y - ay;
    var ab = Math.hypot(dx, dy); if (ab < 34) {
      if (a.schutz <= 0) { var seite = (dx * -s + dy * c) >= 0 ? 1 : -1; a.vx = c * S.zug.tempo * 1.2 - s * seite * 260; a.vy = s * S.zug.tempo * 1.2 + c * seite * 260; a.vz = 190; a.z = 1; R.ev.push({ a: "zug", nr: a.nr, x: a.x, y: a.y }); treffe(R, a, "zug"); }
      else { a.x = ax + dx / (ab || 1) * 34; a.y = ay + dy / (ab || 1) * 34; }
    }
  }
  if (R.D.wind) { var w = R.D.wind, wq = Math.abs(a.y - w.y) / w.halb; if (a.x < w.x && a.x > w.x - w.weit && wq < 1) a.x -= windKraft(w, t) * w.kraft * (1 - wq * wq) / Math.sqrt(a.fz.masse) * (a.klein > 0 ? 1.5 : 1) * dt; }
  if (R.D.sprenger) {
    var sp = R.D.sprenger; dx = a.x - sp.x; dy = a.y - sp.y; var e = Math.hypot(dx, dy);
    if (e < sp.r && e > 60) for (k = 0; k < 2; k++) { var dw = winkel(Math.atan2(dy, dx) - t * sp.tempo - k * Math.PI); if (Math.abs(dw) < 0.13 + 6 / e) { if (a.nass <= 0) R.ev.push({ a: "nass", nr: a.nr, x: a.x, y: a.y }); a.nass = 0.7; a.vx += dx / e * 1550 * dt / Math.sqrt(a.fz.masse); a.vy += dy / e * 1550 * dt / Math.sqrt(a.fz.masse); } }
  }
  for (k = R.gummis.length - 1; k >= 0; k--) {
    o = R.gummis[k]; if (t < o.ab || a.z > 14 || Math.abs(umlauf(a.i - o.i, n)) > 8 || (a.x - o.x) * (a.x - o.x) + (a.y - o.y) * (a.y - o.y) > 26 * 26) continue;
    if (a.schutz > 0) continue;
    var id = o.id; weg(R.gummis, id); if (R.melde) R.melde({ e: "gummiWeg", id: id });
    if (a.fz.id !== "muellauto") treffe(R, a, "kaugummi"); else R.ev.push({ a: "egal", nr: a.nr, x: a.x, y: a.y });
  }
}
// Stoß mit etwas, das nicht nachgibt (Mittelpunkt, Radius, eigene Geschwindigkeit)
function festStoss(R, a, x, y, r, vx, vy, elast, art) {
  var dx = a.x - x, dy = a.y - y, q = dx * dx + dy * dy; if (q >= r * r) return false;
  var ab = Math.sqrt(q) || 1, nx = dx / ab, ny = dy / ab; a.x = x + nx * r; a.y = y + ny * r;
  var vn = (a.vx - vx) * nx + (a.vy - vy) * ny;
  if (vn < 0) {
    var k = a.fz.id === "monster" && art !== "wuerfel" ? 0.35 : 1;                                       // der Monstertruck rollt fast ungebremst drüber
    a.vx -= (1 + elast) * vn * nx * k; a.vy -= (1 + elast) * vn * ny * k;
    // fast genau von vorn: zur Seite abweisen, sonst steht das Auto davor und kommt nicht vorbei
    var hx = Math.cos(a.w), hy = Math.sin(a.w), seite = -hx * ny + hy * nx; if (hx * nx + hy * ny < -0.75) { var ab3 = (seite === 0 ? (a.nr % 2 ? 1 : -1) : seite > 0 ? 1 : -1) * (60 - vn * 0.3); a.vx += hy * ab3; a.vy -= hx * ab3; a.x += hy * ab3 * 0.05; a.y -= hx * ab3 * 0.05; }
    if (-vn > 40) R.ev.push({ a: "bums", nr: a.nr, x: x + nx * (r - 13), y: y + ny * (r - 13), k: -vn, art: art });
  }
  return true;
}
function weg(liste, id) { for (var k = 0; k < liste.length; k++) if (liste[k].id === id) { liste.splice(k, 1); return true; } return false; }
function kisteWeg(R, k, nr) { R.kisten[k].bis = R.t + 4.5; R.ev.push({ a: "kiste", k: k, nr: nr, x: R.S.kisten[k].x, y: R.S.kisten[k].y }); }

// Auto gegen Auto: je zwei Kreise, Kraftstoß nach Masse. Bei fremden Autos wird nur die eigene Hälfte gerechnet, die andere rechnet das andere Handy.
function stossen(R) {
  var A = R.autos, n = R.S.n;
  for (var i = 0; i < A.length; i++) for (var j = i + 1; j < A.length; j++) {
    var a = A[i], b = A[j];
    if ((!a.eigen && !b.eigen) || a.raus || b.raus || a.fall > 0 || b.fall > 0 || Math.abs(a.z - b.z) > 22) continue;
    var dx = b.x - a.x, dy = b.y - a.y; if (dx * dx + dy * dy > 56 * 56) continue;
    if (a.e !== b.e && Math.abs(umlauf(a.i - b.i, n)) > 15) continue;
    var ga = a.klein > 0 ? 0.62 : 1, gb = b.klein > 0 ? 0.62 : 1, best = null, tief = 0;
    for (var p = -1; p <= 1; p += 2) for (var q = -1; q <= 1; q += 2) {
      var ax = a.x + Math.cos(a.w) * ACHSE * p * ga, ay = a.y + Math.sin(a.w) * ACHSE * p * ga, bx = b.x + Math.cos(b.w) * ACHSE * q * gb, by = b.y + Math.sin(b.w) * ACHSE * q * gb, r = KREIS * (ga + gb), ex = bx - ax, ey = by - ay, e = Math.hypot(ex, ey);
      if (e < r && r - e > tief) { tief = r - e; best = e > 0.01 ? [ex / e, ey / e, (ax + bx) / 2, (ay + by) / 2] : [1, 0, ax, ay]; }
    }
    if (!best) continue;
    var ma = a.fz.masse * (a.klein > 0 ? 0.3 : 1) * (a.schild > 0 ? 1.6 : 1), mb = b.fz.masse * (b.klein > 0 ? 0.3 : 1) * (b.schild > 0 ? 1.6 : 1), su = ma + mb, nx = best[0], ny = best[1];
    if (a.eigen) { a.x -= nx * tief * mb / su; a.y -= ny * tief * mb / su; }
    if (b.eigen) { b.x += nx * tief * ma / su; b.y += ny * tief * ma / su; }
    var vn = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny; if (vn >= 0) continue;
    var st = -(1.5) * vn / su;
    if (a.eigen) { a.vx -= nx * st * mb; a.vy -= ny * st * mb; }
    if (b.eigen) { b.vx += nx * st * ma; b.vy += ny * st * ma; }
    if (-vn > 45) R.ev.push({ a: "krach", nr: a.nr, nr2: b.nr, x: best[2], y: best[3], k: -vn });
    if (-vn > 60) { if (a.klein > 0 && b.klein <= 0 && a.eigen && a.schutz <= 0) platt(R, a); if (b.klein > 0 && a.klein <= 0 && b.eigen && b.schutz <= 0) platt(R, b); }
  }
}
function platt(R, a) { a.schleuder = 0.8 * (a.fz.id === "rettung" ? 0.5 : 1); a.schutz = 1.6; R.ev.push({ a: "platt", nr: a.nr, x: a.x, y: a.y }); }

// ---------- Extras ----------
function ziehe(R, a) {
  var c = CHANCEN[klemm(a.platz - 1, 0, 4)], s = 0, k; for (k in c) s += c[k];
  var w = R.wuerfel() * s; for (k in c) { w -= c[k]; if (w <= 0) return k; } return "turbo";
}
function benutze(R, a) {
  var x = a.extra; if (!x || a.fall > 0 || a.schleuder > 0 || R.phase !== "lauf") return;
  a.extra = null;
  var m = { e: "extra", art: x, nr: a.nr, id: a.nr + "-" + (R.nummer++), x: Math.round(a.x), y: Math.round(a.y), i: Math.round(a.i * 10) / 10, d: Math.round(a.d), v: Math.round(a.tempo) };
  wirke(R, m); if (R.melde) R.melde(m);
}
// Ein Extra tritt in Kraft (auf jedem Handy gleich; Wirkung auf Autos nur beim Besitzer)
function wirke(R, m) {
  var a = R.autos[m.nr], S = R.S;
  R.ev.push({ a: "extra", nr: m.nr, extra: m.art, x: a.x, y: a.y });
  if (m.art === "turbo") { if (a.eigen) { a.turbo = 1.25 * (a.fz.id === "polizei" ? 1.4 : 1); a.kleb = 0; } }
  else if (m.art === "murmel") {
    var best = null, bd = 1e9; R.autos.forEach(function (b) { if (b === a || b.raus || b.fertig) return; var v = umlauf(b.i - m.i, S.n); if (v > 1 && v < 160 && v < bd) { bd = v; best = b; } });
    R.murmeln.push({ id: m.id, von: m.nr, i: m.i + 3.5, d: m.d, v: Math.max(560, m.v + 240), t: 0, ziel: best ? best.nr : -1, x: a.x, y: a.y, e: a.e, dreh: 0 });
  }
  else if (m.art === "kaugummi") { var p = S.punkt(m.i - 4.4, klemm(m.d, -S.breite, S.breite)); R.gummis.push({ id: m.id, von: m.nr, x: p.x, y: p.y, i: ((m.i - 4.4) % S.n + S.n) % S.n, d: klemm(m.d, -S.breite, S.breite), e: S.ebene[Math.floor(((m.i - 4.4) % S.n + S.n) % S.n)], ab: R.t + 0.25, w: (m.x * 7 + m.y) % 6 }); if (R.gummis.length > 14) R.gummis.shift(); }
  else if (m.art === "blase") { if (a.eigen) a.schild = 8; }
  else if (m.art === "schrumpf") R.autos.forEach(function (b) { if (b !== a && b.eigen && !b.fertig) treffe(R, b, "schrumpf"); });
  else if (m.art === "hupe") {
    R.autos.forEach(function (b) {
      if (b === a || !b.eigen || b.raus || b.fall > 0) return;
      var dx = b.x - a.x, dy = b.y - a.y, e = Math.hypot(dx, dy); if (e > 230) return;
      if (b.schild > 0 || b.schutz > 0) { treffe(R, b, "hupe"); return; }
      var k = 430 * (1 - e / 330) / Math.sqrt(b.fz.masse); b.vx += dx / (e || 1) * k; b.vy += dy / (e || 1) * k; b.nass = Math.max(b.nass, 0.5); treffe(R, b, "hupe");
    });
    R.murmeln = R.murmeln.filter(function (u) { return u.von === a.nr || Math.hypot(u.x - a.x, u.y - a.y) > 230; });
  }
}
// Ein eigenes Auto wird getroffen
function treffe(R, a, art) {
  if (a.schutz > 0 || a.fall > 0) return false;
  if (a.schild > 0 && art !== "zug") { a.schild = 0; a.schutz = 0.8; R.ev.push({ a: "blaseWeg", nr: a.nr, x: a.x, y: a.y, laut: true }); return false; }
  var kurz = a.fz.id === "rettung" ? 0.5 : 1;                                       // der Rettungswagen steht schneller wieder auf
  if (art === "murmel" || art === "zug") { a.schleuder = 1.15 * kurz; a.schutz = a.schleuder + 1.4; a.turbo = 0; R.ev.push({ a: "schleuder", nr: a.nr, x: a.x, y: a.y, art: art }); }
  else if (art === "kaugummi") { a.kleb = 1.5 * kurz; a.turbo = 0; R.ev.push({ a: "kleb", nr: a.nr, x: a.x, y: a.y }); }
  else if (art === "schrumpf") { a.klein = 4.6 * kurz; R.ev.push({ a: "klein", nr: a.nr, x: a.x, y: a.y }); }
  else if (art === "hupe") { a.schleuder = 0.45 * kurz; }
  return true;
}
function geschosse(R, dt) {
  var S = R.S;
  for (var k = R.murmeln.length - 1; k >= 0; k--) {
    var m = R.murmeln[k], z = m.ziel >= 0 ? R.autos[m.ziel] : null;
    m.t += dt; m.i += m.v / DS * dt; m.dreh += m.v / 12 * dt;
    if (z && !z.raus) { var v = umlauf(z.i - m.i, S.n); if (v > -2 && v < 45) m.d += klemm(z.d - m.d, -230 * dt, 230 * dt); if (v < -6) m.ziel = -1; }
    m.d = klemm(m.d, -S.breite, S.breite);
    if (m.i >= S.n) m.i -= S.n;
    var p = S.punkt(m.i, m.d); m.x = p.x; m.y = p.y; m.w = p.w; m.e = S.ebene[Math.floor(m.i) % S.n];
    var weg1 = m.t > 4.5;
    for (var j = 0; j < R.autos.length && !weg1; j++) {
      var a = R.autos[j]; if (!a.eigen || a.raus || a.fall > 0 || (j === m.von && m.t < 0.8) || a.z > 26 || Math.abs(umlauf(a.i - m.i, S.n)) > 6) continue;
      if ((a.x - m.x) * (a.x - m.x) + (a.y - m.y) * (a.y - m.y) < 27 * 27) { if (a.schutz <= 0) { treffe(R, a, "murmel"); if (R.melde) R.melde({ e: "murmelWeg", id: m.id }); R.ev.push({ a: "murmelTrifft", nr: j, von: m.von, x: m.x, y: m.y }); weg1 = true; } }
    }
    if (weg1) R.murmeln.splice(k, 1);
  }
  for (k = R.gummis.length - 1; k >= 0; k--) if (R.t - R.gummis[k].ab > 28) R.gummis.splice(k, 1);
}
// Was herumliegt: wird weggestoßen, rollt aus, bleibt auf der Fahrbahn. Nur fürs Auge; jedes Handy rechnet das für sich.
function streuBewegen(R, dt) {
  var S = R.S, A = R.autos;
  for (var k = 0; k < R.streu.length; k++) {
    var s = R.streu[k], T = STREU[s.art];
    if (s.weg > 0) { s.weg -= dt; if (s.weg <= 0) { s.weg = 0; s.x = s.x0; s.y = s.y0; s.i = s.i0; s.vx = s.vy = 0; } continue; }
    for (var j = 0; j < A.length; j++) {
      var a = A[j]; if (a.raus || a.fall > 0 || a.z > 16) continue;
      var dx = s.x - a.x, dy = s.y - a.y, r = s.r + 17; if (dx * dx + dy * dy > r * r) continue;
      if (Math.abs(umlauf(a.i - s.i, S.n)) > 15) continue;
      if (T.platzt) { s.weg = 9; R.ev.push({ a: "blubb", x: s.x, y: s.y }); break; }
      var ab = Math.hypot(dx, dy) || 1, nx = dx / ab, ny = dy / ab, vn = (a.vx - s.vx) * nx + (a.vy - s.vy) * ny; s.x = a.x + nx * r; s.y = a.y + ny * r;
      if (vn > 0) { s.vx += nx * vn * 1.35; s.vy += ny * vn * 1.35; s.vw = (R.wuerfel() - 0.5) * 24; s.wach = 1; if (vn > 60) R.ev.push({ a: "klick", x: s.x, y: s.y, k: vn, art: s.art }); if (a.eigen && a.fz.id !== "monster") { a.vx *= 0.985; a.vy *= 0.985; } }
    }
    if (!s.wach) continue;
    var f = Math.exp(-T.reib * dt); s.vx *= f; s.vy *= f; s.vw *= f; s.x += s.vx * dt; s.y += s.vy * dt; s.w += s.vw * dt;
    S.lage(s.x, s.y, s.i, LG); s.i = LG.i;
    var lim = S.lim - s.r - 2, li = LG.d < 0; if (!(li ? S.kanteL[LG.k] : S.kanteR[LG.k]) && Math.abs(LG.d) > lim) { var q = li ? 1 : -1, mx = -S.ty[LG.k] * q, my = S.tx[LG.k] * q, t = Math.abs(LG.d) - lim; s.x += mx * t; s.y += my * t; var vm = s.vx * mx + s.vy * my; if (vm < 0) { s.vx -= 1.6 * vm * mx; s.vy -= 1.6 * vm * my; } }
    if (s.vx * s.vx + s.vy * s.vy < 4) { s.wach = 0; s.vx = s.vy = s.vw = 0; }
  }
}

// ---------- Fremde Autos (von anderen Handys) ----------
// a.netz = letzter gemeldeter Stand { x, y, w, vx, vy, z, weg, alter }; dazwischen wird weitergerechnet und sanft angeglichen
function fern(R, a, dt) {
  var N = a.netz, S = R.S; if (a.fall > 0) a.fall = Math.max(0, a.fall - dt); if (!N) return;
  N.alter += dt; var vor = Math.min(N.alter, 0.35), zx = N.x + N.vx * vor, zy = N.y + N.vy * vor, dx = zx - a.x, dy = zy - a.y;
  if (dx * dx + dy * dy > 160 * 160) { a.x = zx; a.y = zy; a.w = N.w; }
  else { var g = 1 - Math.exp(-11 * dt); a.x += N.vx * dt * (vor < 0.35 ? 1 : 0) + dx * g; a.y += N.vy * dt * (vor < 0.35 ? 1 : 0) + dy * g; a.w += winkel(N.w - a.w) * (1 - Math.exp(-14 * dt)); }
  if (!a.fertig) a.runde = Math.max(a.runde, Math.floor(N.weg / S.n));
  a.vx = N.vx; a.vy = N.vy; a.z += (N.z - a.z) * (1 - Math.exp(-18 * dt)); if (a.z < 0.5) a.z = 0; a.tempo = Math.hypot(a.vx, a.vy);
  a.weg = N.weg + a.tempo * vor / DS; a.i = ((a.weg % S.n) + S.n) % S.n; a.k = Math.floor(a.i); S.lage(a.x, a.y, a.i, LG); a.d = LG.d; a.e = S.ebene[a.k];
}

// ---------- Plätze, Ziel, Ende ----------
function rangliste(R) {
  var l = R.autos.slice().sort(function (a, b) { return (a.fertig || 99) - (b.fertig || 99) || (a.raus ? 1 : 0) - (b.raus ? 1 : 0) || b.weg - a.weg || a.nr - b.nr; });
  l.forEach(function (a, k) { var alt = a.platz; a.platz = k + 1; if (alt > a.platz && a.art === "mensch" && R.phase === "lauf" && R.t > 2) R.ev.push({ a: "platz", nr: a.nr, platz: a.platz }); });
  R.rang = l; return l;
}
function imZiel(R, a, zeit) {
  a.fertig = ++R.ziele; a.zeit = zeit; a.platz = a.fertig;
  R.ev.push({ a: "ziel", nr: a.nr, platz: a.fertig, zeit: zeit });
  if (R.melde && a.eigen) R.melde({ e: "ziel", nr: a.nr, zeit: Math.round(zeit * 1000) / 1000 });
}
// Das Rennen ist aus, wenn alle Menschen im Ziel sind (oder 25 Sekunden nach dem ersten Menschen)
function zielPruefen(R) {
  if (R.endeAb === null) {
    var M = R.autos.filter(function (a) { return a.mensch; }), da = M.filter(function (a) { return a.fertig; });
    if (!M.length) { if (R.ziele === R.autos.length) R.endeAb = R.t + 1; }
    else if (da.length === M.length) R.endeAb = R.t + 2.6;
    else if (da.length) { var erste = Math.min.apply(null, da.map(function (a) { return a.zeit; })); if (R.t > erste + 25) R.endeAb = R.t; }
  } else if (R.t >= R.endeAb) { R.phase = "ende"; rangliste(R); R.ev.push({ a: "ende" }); }
}

// ---------- „Ein Bild für alle“: Wer aus dem Bild fällt, ist raus; der Letzte bekommt einen Punkt ----------
// sicht = sichtbarer Ausschnitt der Welt { x, y, b, h } (Mitte, Breite, Höhe)
function koPruefen(R, sicht) {
  if (R.modus !== "ko" || R.phase !== "lauf" || R.koWarte > 0) return;
  var drin = R.autos.filter(function (a) { return !a.raus; }), rand = 6;
  drin.sort(function (a, b) { return a.weg - b.weg; });                                              // die Hintersten zuerst; einer bleibt immer übrig
  for (var k = 0; k < drin.length - 1; k++) {
    var a = drin[k]; if (Math.abs(a.x - sicht.x) < sicht.b / 2 + rand && Math.abs(a.y - sicht.y) < sicht.h / 2 + rand) continue;
    a.raus = true; R.ev.push({ a: "raus", nr: a.nr, x: a.x, y: a.y });
  }
  var rest = R.autos.filter(function (a) { return !a.raus; });
  if (rest.length === 1) { var s = rest[0]; s.punkte++; R.sieger = s.nr; R.koWarte = 2.0; R.ev.push({ a: "punkt", nr: s.nr, punkte: s.punkte }); }
}
function koWeiter(R, dt) {
  R.koWarte -= dt; if (R.koWarte > 0) return;
  R.koWarte = 0; var s = R.autos[R.sieger];
  if (s.punkte >= R.punkteZiel) { R.phase = "ende"; R.rang = R.autos.slice().sort(function (a, b) { return b.punkte - a.punkte || (b === s) - (a === s) || a.nr - b.nr; }); R.rang.forEach(function (a, k) { a.platz = k + 1; }); R.ev.push({ a: "ende" }); return; }
  R.koRunde++; R.murmeln = []; R.gummis = [];
  var reihe = R.autos.slice().sort(function (a, b) { return (a === s) - (b === s) || b.punkte - a.punkte; }).map(function (a) { return a.nr; }).reverse();       // der Sieger startet hinten
  reihe.push(reihe.shift()); var weg = Math.round(s.weg) + 24; while (R.S.loch[((weg % R.S.n) + R.S.n) % R.S.n] || R.S.loch[(((weg - 14) % R.S.n) + R.S.n) % R.S.n]) weg += 6;
  aufstellen(R, weg, reihe); R.phase = "zahl"; R.zahl = 9; R.losT = R.t + 1.8; R.ev.push({ a: "koNeu" });
  R.kisten.forEach(function (k) { k.bis = 0; });
}

return { neu: neu, ZEIGEN: ZEIGEN, TASTE: TASTE, leine: leine, EXTRAS: EXTRAS, STREU: STREU, rollerOrt: rollerOrt, kreiselOrt: kreiselOrt, zugOrt: zugOrt, windKraft: windKraft, dunkelheit: dunkelheit, umlauf: umlauf, klemm: klemm, zufall: zufall,
  wirke: wirke, weg: weg, kisteWeg: kisteWeg, imZiel: imZiel, rangliste: rangliste, koPruefen: koPruefen, zurueck: zurueck, treffe: treffe, benutze: benutze };
})();
if (typeof module !== "undefined") module.exports = RENNEN;
