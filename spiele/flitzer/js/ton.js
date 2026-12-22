// ton.js — Geräusche, Motoren und Musik, alles im Browser erzeugt (keine Tondateien).
// Die Musik nimmt gemeinfreie Lieder aus ../lieder.js (Melodie und Akkorde) und spielt sie als flotte Rennmusik: Glockenspiel, Zupfbegleitung, Bass, Rassel.
// TON.wecken() muss aus einer Berührung oder einem Tastendruck kommen, vorher lässt der Browser keinen Ton zu.
var TON = (function () {
"use strict";
var AC = null, ZIEL = null, MUSIK = null, RAUSCH = null, an = true, musikAn = true, letzte = {};
try { an = localStorage.getItem("flitzer_ton") !== "aus"; musikAn = localStorage.getItem("flitzer_musik") !== "aus"; } catch (e) {}

function wecken() {
  if (!an) return;
  if (!AC) {
    try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { AC = null; return; }
    var dr = AC.createDynamicsCompressor(); dr.threshold.value = -14; dr.ratio.value = 5; dr.connect(AC.destination);
    ZIEL = AC.createGain(); ZIEL.gain.value = 0.9; ZIEL.connect(dr); MUSIK = AC.createGain(); MUSIK.gain.value = musikAn ? 0.42 : 0; MUSIK.connect(dr);
    var n = AC.sampleRate; RAUSCH = AC.createBuffer(1, n, n); var d = RAUSCH.getChannelData(0); for (var i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  }
  if (AC.state === "suspended") AC.resume().catch(function () {});
}
function laeuft() { return an && AC && AC.state === "running"; }
// Ton: Tonhöhe von f0 nach f1, Hüllkurve mit kurzem Anstieg
function ton(t, f0, f1, dauer, art, laut, ziel) {
  var o = AC.createOscillator(), g = AC.createGain(); o.type = art || "sine"; o.frequency.setValueAtTime(f0, t); if (f1 && f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dauer);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(laut, t + Math.min(0.012, dauer * 0.2)); g.gain.exponentialRampToValueAtTime(0.0008, t + dauer);
  o.connect(g); g.connect(ziel || ZIEL); o.start(t); o.stop(t + dauer + 0.03);
}
function rauschen(t, dauer, laut, von, bis, art, guete, ziel) {
  var q = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain(); q.buffer = RAUSCH; q.loop = true; f.type = art || "bandpass"; f.Q.value = guete || 1; f.frequency.setValueAtTime(von, t); if (bis) f.frequency.exponentialRampToValueAtTime(bis, t + dauer);
  g.gain.setValueAtTime(laut, t); g.gain.exponentialRampToValueAtTime(0.0008, t + dauer); q.connect(f); f.connect(g); g.connect(ziel || ZIEL); q.start(t, Math.random() * 0.8); q.stop(t + dauer + 0.03);
}
function folge(t, noten, schritt, art, laut) { noten.forEach(function (f, i) { if (f) ton(t + i * schritt, f, f, schritt * 1.5, art, laut); }); }

var KLANG = {
  zahl: function (t) { ton(t, 440, 440, 0.22, "square", 0.13); ton(t, 880, 880, 0.12, "sine", 0.14); },
  los: function (t) { ton(t, 880, 880, 0.5, "square", 0.13); ton(t, 1320, 1320, 0.5, "sine", 0.16); ton(t, 660, 660, 0.4, "square", 0.08); },
  rums: function (t, k) { rauschen(t, 0.12, 0.3 * k, 420, 120, "lowpass"); ton(t, 170, 70, 0.13, "triangle", 0.34 * k); },
  krach: function (t, k) { rauschen(t, 0.09, 0.3 * k, 2300, 900, "bandpass", 2); ton(t, 320, 140, 0.09, "square", 0.13 * k); },
  bums: function (t, k) { ton(t, 260, 110, 0.16, "triangle", 0.4 * k); rauschen(t, 0.06, 0.14 * k, 1400, 500); },
  ente: function (t) { for (var i = 0; i < 2; i++) { ton(t + i * 0.13, 620, 430, 0.11, "sawtooth", 0.13); ton(t + i * 0.13, 930, 640, 0.1, "square", 0.06); } },
  kaefer: function (t) { for (var i = 0; i < 5; i++) ton(t + i * 0.035, 210 + i % 2 * 50, 180, 0.05, "sawtooth", 0.13); },
  sprung: function (t) { ton(t, 260, 720, 0.24, "sine", 0.24); }, landen: function (t, k) { ton(t, 190, 80, 0.15, "triangle", 0.36 * k); ton(t + 0.05, 150, 300, 0.12, "sine", 0.14); },
  turbo: function (t) { rauschen(t, 0.75, 0.26, 500, 3600, "bandpass", 0.8); ton(t, 180, 760, 0.5, "sawtooth", 0.1); },
  kiste: function (t) { folge(t, [784, 988, 1175, 1568], 0.05, "triangle", 0.2); }, extraDa: function (t) { ton(t, 1047, 1047, 0.1, "square", 0.08); ton(t + 0.08, 1568, 1568, 0.22, "triangle", 0.2); },
  murmel: function (t) { ton(t, 500, 1100, 0.14, "sine", 0.24); rauschen(t, 0.45, 0.13, 900, 2200, "bandpass", 6); }, kaugummi: function (t) { ton(t, 420, 130, 0.17, "sine", 0.36); ton(t + 0.05, 220, 90, 0.16, "sine", 0.24); },
  blase: function (t) { folge(t, [523, 784, 1047, 1319], 0.055, "sine", 0.2); }, blaseWeg: function (t) { ton(t, 1500, 500, 0.08, "sine", 0.26); rauschen(t, 0.05, 0.16, 3200, 1600); },
  schrumpf: function (t) { ton(t, 1900, 200, 0.6, "square", 0.1); ton(t, 1430, 150, 0.6, "sawtooth", 0.08); }, klein: function (t) { ton(t, 700, 1700, 0.25, "sine", 0.16); }, gross: function (t) { ton(t, 800, 320, 0.25, "sine", 0.16); },
  hupe: function (t) { [233, 294, 349].forEach(function (f) { ton(t, f, f * 0.98, 0.6, "sawtooth", 0.13); ton(t, f * 2, f * 1.96, 0.55, "square", 0.05); }); },
  sirene: function (t) { [0, 1, 2, 3].forEach(function (i) { var f = i % 2 ? 580 : 435; ton(t + i * 0.24, f, f, 0.25, "square", 0.1); ton(t + i * 0.24, f * 1.5, f * 1.5, 0.23, "triangle", 0.07); }); },
  schleuder: function (t) { for (var i = 0; i < 5; i++) ton(t + i * 0.13, 1150 - i * 170, 640 - i * 95, 0.13, "sine", 0.2); rauschen(t, 0.14, 0.24, 1600, 500); },
  kleb: function (t) { rauschen(t, 0.24, 0.22, 700, 220, "lowpass"); ton(t, 170, 260, 0.2, "triangle", 0.22); ton(t + 0.12, 240, 130, 0.2, "triangle", 0.18); }, platt: function (t) { ton(t, 300, 60, 0.22, "square", 0.15); rauschen(t, 0.14, 0.24, 900, 200, "lowpass"); },
  fall: function (t) { ton(t, 1250, 190, 0.85, "sine", 0.24); }, platsch: function (t) { rauschen(t, 0.5, 0.36, 1700, 420, "lowpass"); ton(t, 330, 100, 0.22, "sine", 0.24); }, zurueck: function (t) { ton(t, 330, 660, 0.12, "triangle", 0.2); },
  zug: function (t) { [311, 370, 466].forEach(function (f) { ton(t, f, f, 0.5, "square", 0.07); ton(t + 0.02, f * 1.005, f, 0.5, "triangle", 0.12); }); rauschen(t, 0.2, 0.3, 700, 160, "lowpass"); },
  runde: function (t) { folge(t, [988, 1319], 0.11, "triangle", 0.24); }, letzte: function (t) { folge(t, [988, 1319, 988, 1319, 1760], 0.1, "square", 0.1); }, platz: function (t) { folge(t, [659, 988], 0.06, "sine", 0.16); },
  ziel: function (t) { folge(t, [523, 659, 784, 1047, 784, 1047], 0.13, "square", 0.11); ton(t + 0.66, 1319, 1319, 0.6, "triangle", 0.22); }, zielSpaet: function (t) { folge(t, [523, 494, 440, 392], 0.17, "triangle", 0.2); },
  klick: function (t, k) { ton(t, 900 + Math.random() * 700, 500, 0.045, "triangle", 0.15 * k); }, blubb: function (t) { ton(t, 700 + Math.random() * 500, 1500, 0.06, "sine", 0.15); },
  nass: function (t) { rauschen(t, 0.35, 0.18, 2600, 900); }, fleck: function (t) { rauschen(t, 0.2, 0.18, 900, 300, "lowpass"); ton(t, 240, 360, 0.12, "sine", 0.12); },
  raus: function (t) { ton(t, 330, 110, 0.35, "sawtooth", 0.13); }, punkt: function (t) { folge(t, [659, 784, 988, 1319], 0.085, "square", 0.1); }, taste: function (t) { ton(t, 620, 820, 0.06, "triangle", 0.14); }
};
// art = Name aus KLANG, k = Stärke 0 bis 1; derselbe Klang höchstens alle 45 ms
function spiel(art, k) {
  if (!laeuft() || !KLANG[art]) return; var t = AC.currentTime; if (letzte[art] && t - letzte[art] < 0.045) return; letzte[art] = t;
  k = k === undefined ? 1 : Math.max(0, Math.min(1, k)); if (k < 0.04) return; KLANG[art](t + 0.001, k);
}

// ---------- Motoren der Mitspieler an diesem Gerät ----------
var MOTOR = [], TIEFE = { feuerwehr: 0.74, muellauto: 0.68, traktor: 0.6, monster: 0.7, rettung: 0.95, polizei: 1.05, eiswagen: 1, rennwagen: 1.45 };
function motor(nr, fahrzeug, tempo, gas, laut) {
  if (!laeuft()) return;
  var m = MOTOR[nr];
  if (!m) {
    m = MOTOR[nr] = { a: AC.createOscillator(), b: AC.createOscillator(), f: AC.createBiquadFilter(), g: AC.createGain() }; m.a.type = "sawtooth"; m.b.type = "square"; m.f.type = "lowpass"; m.f.Q.value = 1.5; m.g.gain.value = 0;
    m.a.connect(m.f); m.b.connect(m.f); m.f.connect(m.g); m.g.connect(ZIEL); m.a.start(); m.b.start();
  }
  var t = AC.currentTime, k = TIEFE[fahrzeug] || 1, v = Math.min(1.5, tempo / 380), gang = v * 3.2 % 1, f = (62 + v * 62 + gang * 34 + gas * 10) * k;
  m.a.frequency.setTargetAtTime(f, t, 0.05); m.b.frequency.setTargetAtTime(f * 0.503, t, 0.05); m.f.frequency.setTargetAtTime(320 + v * 900 + gas * 260, t, 0.07); m.g.gain.setTargetAtTime(laut * (0.028 + v * 0.02 + gas * 0.012), t, 0.08);
}
function motorenAus() { if (!AC) return; MOTOR.forEach(function (m) { m.g.gain.setTargetAtTime(0, AC.currentTime, 0.06); }); }

// ---------- Musik ----------
// Je Zimmer eine Folge von Liedern, die sich wiederholt: [Kennung in lieder.js, Viertel je Minute, Halbtöne höher]
var LIED = {
  kinderzimmer: [["cancan", 138, 0], ["cancan", 138, 5], ["macdonald", 176, 0]], fruehstueck: [["augustin", 208, 5], ["augustin", 208, 7]], schreibtisch: [["tuerkisch", 104, -12]],
  garten: [["voegel", 172, 2], ["summ", 176, 7]], bad: [["entchen", 176, 5], ["jakob", 176, 5], ["entchen", 184, 7]], christbaum: [["jingle", 184, 2]]
};
var ST = null, uhr = null;
function hz(m) { return 440 * Math.pow(2, (m - 69) / 12); }
function partitur(id) {
  var teile = (LIED[id] || []).map(function (x) { return teil(x[0], x[1], x[2]); }).filter(Boolean); return teile.length ? teile : null;
}
function teil(kennung, tempo, hoch) {
  var L = typeof LIEDER !== "undefined" ? LIEDER : null, l = L && L.finde(kennung), a = { tempo: tempo, hoch: hoch }; if (!l) return null;
  var M = L.lesen(l), n = L.toene(l, 60), P = [], lang = M.lang, akk = M.akkorde || [], dauer = M.dauer;
  var akkordBei = function (t) { var x = akk.length ? akk[0] : null; for (var i = 0; i < akk.length; i++) if (akk[i].t <= t + 1e-6) x = akk[i]; return x ? L.akkord(x.name || x.n) : null; };
  n.forEach(function (x) { P.push({ t: x.t, s: "lied", m: x.m + a.hoch, d: x.dauer }); });
  var auf = M.auftakt || 0, drei = M.zaehler === 3;
  for (var t = auf; t < dauer - 0.01; t += 1) {
    var h = akkordBei(t), im = Math.round((t - auf) % lang); if (!h) continue; var g = 36 + ((h.grund + a.hoch) % 12 + 12) % 12, oben = h.toene.map(function (i) { var m = 48 + ((h.grund + i + a.hoch) % 12 + 12) % 12; return m < 52 ? m + 12 : m; });
    if (drei) { if (im === 0) { P.push({ t: t, s: "bass", m: g }); P.push({ t: t, s: "dum" }); } else P.push({ t: t, s: "zupf", ms: oben }); P.push({ t: t, s: "rassel" }); }
    else { P.push({ t: t, s: "bass", m: im % 2 ? g + 7 : g }); if (im % 2 === 0) P.push({ t: t, s: "dum" }); else P.push({ t: t, s: "tsch" }); P.push({ t: t + 0.5, s: "zupf", ms: oben }); P.push({ t: t, s: "rassel" }); P.push({ t: t + 0.5, s: "rassel" }); }
  }
  P.sort(function (x, y) { return x.t - y.t; });
  return { P: P, dauer: dauer, tempo: a.tempo };
}
function spieleNote(x, t, sek, runde, G) {
  if (x.s === "lied") {
    var f = hz(x.m + 12), d = Math.max(0.16, x.d * sek * 0.92);
    if (runde % 3 === 2) { ton(t, f / 2, f / 2, d, "square", 0.075, G); ton(t, f, f, d, "triangle", 0.1, G); }
    else { ton(t, f, f, d * 1.1, "triangle", 0.26, G); ton(t, f * 3, f * 3, Math.min(d, 0.2), "sine", 0.055, G); if (runde % 3 === 1) ton(t, f * 2, f * 2, d * 0.7, "sine", 0.07, G); }
  } else if (x.s === "bass") ton(t, hz(x.m), hz(x.m), sek * 0.8, "triangle", 0.42, G);
  else if (x.s === "zupf") x.ms.forEach(function (m) { ton(t, hz(m), hz(m), 0.17, "sawtooth", 0.05, G); });
  else if (x.s === "dum") ton(t, 130, 45, 0.13, "sine", 0.5, G);
  else if (x.s === "tsch") rauschen(t, 0.1, 0.11, 2600, 1500, "bandpass", 0.9, G);
  else if (x.s === "rassel") rauschen(t, 0.035, 0.05, 7600, 0, "highpass", 1, G);
}
function musik(id) {
  musikAus(); if (!laeuft() || !musikAn) { ST = { id: id, wartet: true }; return; }
  var p = partitur(id); if (!p) return; ST = { id: id, teile: p, nr: 0, p: p[0], i: 0, runde: 0, ab: AC.currentTime + 0.15, schnell: 1 };
  uhr = setInterval(function () {
    if (!ST || ST.wartet || !laeuft()) return; var bis = AC.currentTime + 0.22, n = 0;
    while (n++ < 80) { var sek = 60 / (ST.p.tempo * ST.schnell); if (ST.i >= ST.p.P.length) { ST.ab += ST.p.dauer * sek; ST.i = 0; ST.runde++; ST.nr = (ST.nr + 1) % ST.teile.length; ST.p = ST.teile[ST.nr]; sek = 60 / (ST.p.tempo * ST.schnell); } var x = ST.p.P[ST.i], t = ST.ab + x.t * sek; if (t > bis) break; if (t > AC.currentTime - 0.05) spieleNote(x, Math.max(t, AC.currentTime), sek, ST.runde, MUSIK); ST.i++; }
  }, 60);
}
function musikAus() { clearInterval(uhr); uhr = null; ST = null; }
function musikSchneller(k) { if (ST && !ST.wartet && ST.schnell !== k) { var t = AC.currentTime, alt = 60 / (ST.p.tempo * ST.schnell), neu = 60 / (ST.p.tempo * k), b = (t - ST.ab) / alt; ST.ab = t - b * neu; ST.schnell = k; } }
function setzeTon(v) { an = v; try { localStorage.setItem("flitzer_ton", v ? "an" : "aus"); } catch (e) {} if (!v) { motorenAus(); if (AC) AC.suspend().catch(function () {}); } else wecken(); }
function setzeMusik(v) { musikAn = v; try { localStorage.setItem("flitzer_musik", v ? "an" : "aus"); } catch (e) {} if (MUSIK) MUSIK.gain.setTargetAtTime(v ? 0.42 : 0, AC.currentTime, 0.05); if (v && ST && ST.wartet) musik(ST.id); }
function pause(v) { if (!AC || !an) return; if (v) { motorenAus(); AC.suspend().catch(function () {}); } else AC.resume().catch(function () {}); }
return { wecken: wecken, spiel: spiel, motor: motor, motorenAus: motorenAus, musik: musik, musikAus: musikAus, musikSchneller: musikSchneller, setzeTon: setzeTon, setzeMusik: setzeMusik, pause: pause, partitur: partitur, LIED: LIED, KLANG: KLANG,
  get an() { return an; }, get musikAn() { return musikAn; }, get AC() { return AC; } };
})();
