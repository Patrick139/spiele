// ton.js — Klänge und Musik für Snake, direkt im Browser erzeugt (WebAudio, keine Dateien). TON.start() beim ersten Antippen aufrufen.
// Die Musik ist eine selbst gerechnete Begleitung: vier Akkorde je Welt, dazu ein Zupfmuster; mit der Kombo kommen Stimmen dazu.
// Kein Modul; globales Objekt TON.

var TON = (function () {
  "use strict";
  var ac = null, haupt = null, mus = null, T = { an: true, musik: true, ruettelt: true };
  function start() {
    if (ac) { if (ac.state === "suspended") ac.resume(); return; }
    var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    try { ac = new AC(); } catch (e) { return; }
    haupt = ac.createGain(); haupt.gain.value = 0.5; haupt.connect(ac.destination);
    mus = ac.createGain(); mus.gain.value = 0.0001; mus.connect(haupt);
  }
  function ton(f, d, typ, v, bis, verz, ziel) {
    if (!ac || !T.an) return;
    var t0 = ac.currentTime + (verz || 0), o = ac.createOscillator(), g = ac.createGain();
    o.type = typ || "sine"; o.frequency.setValueAtTime(f, t0); if (bis) o.frequency.exponentialRampToValueAtTime(bis, t0 + d);
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(v || 0.2, t0 + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
    o.connect(g); g.connect(ziel || haupt); o.start(t0); o.stop(t0 + d + 0.02);
  }
  function rausch(d, v, filter, verz, ziel, hoch) {
    if (!ac || !T.an) return;
    var n = Math.floor(ac.sampleRate * d), b = ac.createBuffer(1, n, ac.sampleRate), a = b.getChannelData(0), i; for (i = 0; i < n; i++) a[i] = (Math.random() * 2 - 1) * (1 - i / n);
    var s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = b; f.type = hoch ? "highpass" : "lowpass"; f.frequency.value = filter || 800; g.gain.value = v || 0.3;
    s.connect(f); f.connect(g); g.connect(ziel || haupt); s.start(ac.currentTime + (verz || 0));
  }
  function folge(l, d, typ, v, abstand) { l.forEach(function (f, i) { ton(f, d, typ, v, undefined, i * abstand); }); }
  function beben(ms) { try { if (T.ruettelt && navigator.vibrate && navigator.userActivation && navigator.userActivation.hasBeenActive) navigator.vibrate(ms); } catch (e) {} }

  // eigen: Betrifft das Ereignis die Schlange dieses Handys? Nur dann rüttelt es.
  function ereignis(e, eigen) {
    var k = Math.min(5, e.kombo || 1);
    if (e.art === "fress") {
      if (e.ding === "ei") { rausch(0.05, 0.3, 4500); ton(520, 0.1, "sine", 0.16, 260); }
      else if (e.ding === "gold") folge([988, 1319, 1568], 0.16, "triangle", 0.16, 0.06);
      else if (e.ding === "krume") ton(700 + Math.random() * 200, 0.05, "triangle", 0.12, 1100);
      else { var f = 392 * Math.pow(1.122, k * 2); ton(f, 0.09, "square", 0.075, f * 1.5); ton(f * 2, 0.12, "sine", 0.09, undefined, 0.05); rausch(0.04, 0.12, 2500); }
      if (e.ding === "braten") folge([523, 659, 784, 1047], 0.18, "triangle", 0.16, 0.07);
      if (eigen) beben(e.ding === "krume" ? 6 : 12);
    } else if (e.art === "extra") {
      if (e.ding === "frost") folge([1568, 1319, 1047, 784], 0.14, "sine", 0.14, 0.05);
      else if (e.ding === "schwindel") { ton(300, 0.6, "triangle", 0.16, 900); ton(900, 0.6, "triangle", 0.1, 300, 0.1); }
      else if (e.ding === "schere") { rausch(0.05, 0.35, 5000, 0, haupt, true); rausch(0.05, 0.35, 5000, 0.11, haupt, true); }
      else if (e.ding === "herz") folge([523, 659, 784], 0.22, "sine", 0.18, 0.08);
      else folge([440, 554, 659, 880], 0.14, "triangle", 0.16, 0.055);
      if (eigen) beben([15, 30, 15]);
    } else if (e.art === "huhnDa") [0, 0.09, 0.18].forEach(function (v) { ton(620, 0.06, "square", 0.05, 380, v); });
    else if (e.art === "huhn" || e.art === "braten") { ton(980, 0.24, "sawtooth", 0.08, 420); rausch(0.12, 0.2, 2500, 0.05); folge([659, 784, 1047, 1319], 0.16, "triangle", 0.17, 0.08); if (eigen) beben([20, 40, 40]); }
    else if (e.art === "ei") ton(420, 0.07, "sine", 0.09, 640);
    else if (e.art === "feuer") { rausch(0.16, 0.22, 900); ton(240, 0.14, "sawtooth", 0.05, 90); }
    else if (e.art === "stein") { rausch(0.18, 0.5, 700); ton(120, 0.16, "sine", 0.25, 50); if (eigen) beben(20); }
    else if (e.art === "schnitt" && e.feuer) { rausch(0.16, 0.3, 1400); ton(500, 0.2, "sawtooth", 0.08, 160); }
    else if (e.art === "portal") { ton(300, 0.2, "sine", 0.16, 1200); ton(600, 0.18, "triangle", 0.08, 1800, 0.05); }
    else if (e.art === "tot") { [392, 311, 233, 155].forEach(function (f, i) { ton(f, 0.2, "sawtooth", eigen ? 0.11 : 0.05, f * 0.85, i * 0.11); }); rausch(0.25, eigen ? 0.4 : 0.15, 600); if (eigen) beben([60, 40, 90]); }
    else if (e.art === "gerettet") folge([330, 440, 660, 880], 0.18, "sine", 0.18, 0.07);
    else if (e.art === "tor") folge([523, 659, 784, 1047, 1319], 0.2, "triangle", 0.15, 0.08);
    else if (e.art === "loch") { ton(900, 0.7, "sine", 0.16, 120); beben(30); }
    else if (e.art === "welt") folge([392, 494, 587, 784], 0.24, "triangle", 0.15, 0.09);
    else if (e.art === "enger") folge([330, 330, 262], 0.16, "square", 0.08, 0.17);
    else if (e.art === "sieg") { folge([523, 659, 784, 1047], 0.26, "triangle", 0.2, 0.11); ton(1319, 0.7, "sine", 0.18, undefined, 0.46); }
    else if (e.art === "stern") { ton(784 * Math.pow(1.26, e.n), 0.3, "triangle", 0.2); ton(1568 * Math.pow(1.26, e.n), 0.3, "sine", 0.1); }
    else if (e.art === "zahl") ton(e.letzte ? 880 : 520, 0.14, "square", 0.08);
    else if (e.art === "los") ton(1047, 0.24, "square", 0.09);
    else if (e.art === "tipp") ton(620, 0.05, "triangle", 0.1, 820);
    else if (e.art === "gruss") { ton(880, 0.12, "sine", 0.14, 1320); ton(1320, 0.16, "triangle", 0.1, undefined, 0.1); }
    else if (e.art === "lcd") ton(e.f, 0.06, "square", 0.05);
  }

  // ---------- Musik ----------
  // Akkordfolge als Halbtöne über dem Grundton, m = Moll; muster = welche Akkordtöne das Zupfmuster spielt (-1 Pause)
  var LIEDER = [
    { g: 48, bpm: 112, ak: [[0], [5], [9, 1], [7]], muster: [0, 2, 1, 2, 3, 2, 1, 2] },
    { g: 50, bpm: 104, ak: [[0], [7], [5], [7]], muster: [0, -1, 2, 1, -1, 3, 2, -1] },
    { g: 57, bpm: 96, ak: [[0, 1], [8], [3], [10]], muster: [3, 2, 1, 0, 3, 2, 1, 2] },
    { g: 45, bpm: 100, ak: [[0, 1], [0, 1], [5, 1], [7, 1]], muster: [0, -1, -1, 2, 1, -1, 3, -1] },
    { g: 40, bpm: 128, ak: [[0, 1], [1], [3], [1]], muster: [0, 0, 2, 0, 1, 0, 3, 2] }
  ];
  var uhr = null, schritt = 0, naechster = 0, lied = 0, schub = 0;
  function hz(n) { return 440 * Math.pow(2, (n - 69) / 12); }
  function takt() {
    if (!ac || !T.an || !T.musik) return;
    if (naechster < ac.currentTime) naechster = ac.currentTime + 0.05;
    while (naechster < ac.currentTime + 0.22) {
      var L = LIEDER[lied], ak = L.ak[Math.floor(schritt / 16) % 4], w = [0, ak[1] ? 3 : 4, 7, 12], v = naechster - ac.currentTime, s = schritt % 16, m = L.muster[s % 8], d = 60 / (L.bpm + schub * 3) / 4;
      if (s % 4 === 0) ton(hz(L.g + ak[0] - (s === 8 ? 5 : 0)), d * 3, "triangle", 0.34, undefined, v, mus);
      if (s % 2 === 0 && m >= 0) ton(hz(L.g + 12 + ak[0] + w[m]), d * 2.6, "square", 0.07, undefined, v, mus);
      if (schub >= 2 && m >= 0) ton(hz(L.g + 24 + ak[0] + w[(m + s) % 4]), d * 1.4, "triangle", 0.1, undefined, v, mus);
      if (s % 4 === 2) rausch(0.03, 0.09, 7000, v, mus, true);
      if (s % 8 === 4) rausch(0.09, 0.16, 1800, v, mus);
      if (schub >= 4 && s % 2) rausch(0.02, 0.07, 8000, v, mus, true);
      naechster += d; schritt++;
    }
  }
  function musik(an, welt) {
    if (!ac) return;
    if (welt !== undefined && welt !== lied) { lied = welt % 5; schritt = 0; }
    mus.gain.cancelScheduledValues(ac.currentTime); mus.gain.setTargetAtTime(an && T.musik ? 0.42 : 0.0001, ac.currentTime, an ? 0.3 : 0.08);
    if (an && !uhr) { schritt = 0; naechster = 0; uhr = setInterval(takt, 60); }
    if (!an && uhr) { clearInterval(uhr); uhr = null; }
  }
  T.start = start; T.ereignis = ereignis; T.musikAn = musik; T.kombo = function (k) { schub = k; }; T.beben = beben;
  return T;
})();
