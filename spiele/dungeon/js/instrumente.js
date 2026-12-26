// instrumente.js — echte Instrumente. Die Aufnahmen liegen als Text in ton/ (werkzeug/instrumente.py erzeugt sie, alle CC0) und werden erst
// nach der ersten Eingabe geholt, Gruppe fuer Gruppe, je nachdem, was die Musik gerade braucht. Bis sie da sind (oder wenn sie fehlen),
// spielen die gerechneten Klaenge aus audio.js; es geht also nie etwas kaputt.
//   klingen(o, name, t, m, dauer, v, w)   ein Ton: name = Instrument, m = MIDI-Nummer, w = { an, aus, hell, nass, pan, gleit, beben }
//   schlag(o, name, t, v, w)              ein Schlag oder Geraeusch: w = { tief: Halbtoene, nass, pan, hell, trocken, an, kurz: hoert dann auf }
// Kein Modul; globale Funktionen. Nutzt audio.js. Wer was spielt: musik.js, kampfmusik.js, umgebung.js.

// ---- Konstanten zum Nachjustieren -------------------------------------
var KLANG_FASSUNG = 1;                                     // Nummer der Dateien in ton/ (gitarre1.js ...)
var KLANG_RATE = { gitarre: 32000, saiten: 28000, trommeln: 32000, kirche: 24000, dunkel: 24000, luft: 24000, natur: 32000 };      // Abtastrate im Speicher: halb so viel wie 48000 reicht hier
var KLANG_WARTEN = 5;                                      // s: so lange wartet ein Musikstueck auf seine Instrumente
var KLANG_BRAUCHT = {                                      // je Musikstueck. Beim Wechsel in ein GROSSES wird vergessen, was es nicht braucht, damit das Handy nicht voll wird
  titel: ["gitarre", "saiten", "luft"], dorf: ["gitarre", "saiten", "trommeln", "luft", "natur"], ende: ["gitarre", "saiten", "kirche"], tod: ["saiten", "dunkel"],
  ebene1: ["gitarre", "saiten", "trommeln", "dunkel", "luft", "natur", "kirche"], ebene2: ["saiten", "trommeln", "dunkel", "luft", "natur", "kirche"], ebene3: ["kirche", "saiten", "trommeln", "dunkel", "luft", "natur"], ebene4: ["trommeln", "saiten", "kirche", "dunkel", "luft", "natur"],
  kammer: ["kirche", "saiten", "trommeln", "dunkel", "luft", "natur"], gemach: ["kirche", "saiten"], gemach2: ["kirche", "saiten", "dunkel"], unhold: [], waechter: [], boss1: ["kirche"], boss2: ["kirche"], boss3: ["kirche"] };
var KLANG_GROSS = { dorf: 1, ebene1: 1, ebene2: 1, ebene3: 1, ebene4: 1, kammer: 1 };
var KLANG_NEBENBEI = { luft: 1, dunkel: 1, natur: 1 };               // darauf wartet kein Musikstueck
// -----------------------------------------------------------------------

var KLANGDATEN = {}, KLANG = { puffer: {}, geholt: {}, da: {}, fertig: {} };

function klangHolen(gruppe, danach) {                      // Datei laden (als Skript: geht auch ohne Server)
  if (KLANG.geholt[gruppe]) { if (danach) danach(); return; } KLANG.geholt[gruppe] = true;
  var s = document.createElement("script"); s.src = "ton/" + gruppe + KLANG_FASSUNG + ".js"; s.onload = danach || null; s.onerror = function () { KLANG.fertig[gruppe] = "fehlt"; if (danach) danach(); }; document.head.appendChild(s);
}
function klangGruppeDa(gruppe) {                           // das ruft jede Datei in ton/ als Letztes
  KLANG.da[gruppe] = Object.keys(KLANGDATEN).filter(function (n) { return !Object.keys(KLANG.da).some(function (g) { return KLANG.da[g].indexOf(n) >= 0; }); });
  if (AUDIO.aktiv && (KLANG_BRAUCHT[AUDIO.aktiv.name] || []).indexOf(gruppe) >= 0) klangAuspacken(gruppe);
}
function klangVorladen() {                                 // was spaeter gebraucht wird, eins nach dem anderen, im Hintergrund
  var l = ["gitarre", "saiten", "luft", "natur", "trommeln", "dunkel", "kirche"]; (function weiter() { var g = l.shift(); if (g) klangHolen(g, weiter); })();
}
function klangAuspacken(gruppe) {
  if (!KLANG.da[gruppe] || KLANG.fertig[gruppe]) return; KLANG.fertig[gruppe] = "arbeitet"; var offen = 0, c = klangEntpacker(gruppe);
  function eins() { if (--offen === 0) { KLANG.fertig[gruppe] = true; if (AUDIO.aktiv) klangVergessen(AUDIO.aktiv.name); } }
  KLANG.da[gruppe].forEach(function (n) {
    var liste = KLANG.puffer[n] = []; KLANGDATEN[n].forEach(function (q) {
      offen++; var roh = atob(q[2]), b = new Uint8Array(roh.length); for (var i = 0; i < roh.length; i++) b[i] = roh.charCodeAt(i);
      c.decodeAudioData(b.buffer, function (p) { liste.push({ m: q[0], a: q[1] ? q[1][0] : 0, b: q[1] ? q[1][1] : 0, an: klangAnfang(p), p: p }); eins(); }, function () { AUDIO.fehler = (AUDIO.fehler || 0) + 1; AUDIO.letzterFehler = "Klang " + n; eins(); });
    });
  });
}
function klangEntpacker(gruppe) { try { var OC = window.OfflineAudioContext || window.webkitOfflineAudioContext; return new OC(1, 32, KLANG_RATE[gruppe]); } catch (e) { return AUDIO.g.ctx; } }
function klangAnfang(p) {                                  // MP3 setzt je nach Browser ein Stueck Stille davor
  var d = p.getChannelData(0), n = Math.min(d.length, Math.floor(p.sampleRate * 0.12)), s = 0, i; for (i = 0; i < d.length; i += 7) if (Math.abs(d[i]) > s) s = Math.abs(d[i]);
  for (i = 0; i < n; i++) if (Math.abs(d[i]) > s * 0.01) break; return i >= n ? 0 : Math.max(0, i / p.sampleRate - 0.002);
}
function klangVergessen(szene) { if (KLANG_GROSS[szene]) Object.keys(KLANG.fertig).forEach(function (g) { if (KLANG_BRAUCHT[szene].indexOf(g) < 0 && KLANG.fertig[g] === true) { KLANG.da[g].forEach(function (n) { delete KLANG.puffer[n]; }); delete KLANG.fertig[g]; } }); }
function klangBrauchen(szene) { klangVergessen(szene); (KLANG_BRAUCHT[szene] || []).forEach(function (g) { klangHolen(g); klangAuspacken(g); }); }
function klangBereit(szene) { return (KLANG_BRAUCHT[szene] || []).every(function (g) { return KLANG_NEBENBEI[g] || KLANG.fertig[g] === true || KLANG.fertig[g] === "fehlt"; }); }
function klangDa(name) { var l = KLANG.puffer[name]; return !!(l && l.length); }

// ---- Spielen --------------------------------------------------------------------------------------------------------------------
function klangAusgang(o, e, w, nass) {
  var c = o.ctx, ende = e;
  if (w.pan && c.createStereoPanner) { var p = c.createStereoPanner(); p.pan.value = w.pan; e.connect(p); ende = p; }
  if (w.trocken !== 0) { if (w.trocken !== undefined && w.trocken !== 1) { var tr = c.createGain(); tr.gain.value = w.trocken; ende.connect(tr); tr.connect(o.t); } else ende.connect(o.t); }
  if (nass > 0) { var s = c.createGain(); s.gain.value = nass; ende.connect(s); s.connect(o.n); }
}
function klingen(o, name, t, m, dauer, v, w) {
  w = w || {}; var l = KLANG.puffer[name]; if (!l || !l.length) { klangErsatz(o, name, t, m, dauer, v, w); return; }
  var q = l[0], c = o.ctx, i; for (i = 1; i < l.length; i++) if (Math.abs(l[i].m - m) < Math.abs(q.m - m)) q = l[i];
  var s = c.createBufferSource(), e = c.createGain(), p = e.gain, r = Math.pow(2, (m - q.m) / 12), art = KLANG_ART[name] || {}, an = w.an || art.an || 0.003, aus = w.aus || art.aus || 0.25, h = t + Math.max(an, dauer), ende = s;
  s.buffer = q.p; s.playbackRate.setValueAtTime(w.gleit ? r * Math.pow(2, w.gleit / 12) : r, t); if (w.gleit) s.playbackRate.linearRampToValueAtTime(r, t + (w.gleitT || 0.1));
  if (q.b) { s.loop = true; s.loopStart = q.an + q.a; s.loopEnd = q.an + q.b; }
  v *= art.v || 1; p.setValueAtTime(0, t); if (an > 0.05) { p.linearRampToValueAtTime(v * 0.35, t + an * 0.5); } p.linearRampToValueAtTime(v, t + an); p.setValueAtTime(v, h); p.setTargetAtTime(0, h, aus / 3);
  if (w.beben) { var lf = c.createOscillator(), lg = c.createGain(); lf.frequency.value = 5.1; lg.gain.setValueAtTime(0, t); lg.gain.setValueAtTime(0, t + 0.28); lg.gain.linearRampToValueAtTime(r * 0.0045 * w.beben, t + 0.7); lf.connect(lg); lg.connect(s.playbackRate); lf.start(t); lf.stop(h + aus); }
  if (w.hell) { var f = tiefpass(c, w.hell, 0.5); s.connect(f); ende = f; }
  ende.connect(e); klangAusgang(o, e, w, w.nass === undefined ? (art.nass || 0.3) : w.nass); s.start(t, q.an); s.stop(h + aus * 1.7);
}
function schlag(o, name, t, v, w) {
  w = w || {}; var l = KLANG.puffer[name]; if (!l || !l.length) { schlagErsatz(o, name, t, v, w); return; }
  var c = o.ctx, s = c.createBufferSource(), e = c.createGain(), ende = s, q = l[0]; s.buffer = q.p; s.playbackRate.value = Math.pow(2, (w.tief ? -w.tief : 0) / 12); e.gain.setValueAtTime(v, t);
  if (w.kurz) { e.gain.setValueAtTime(v, t + w.kurz); e.gain.setTargetAtTime(0, t + w.kurz, 0.05); }
  if (w.an) { e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(v, t + w.an); }
  if (w.hell) { var f = tiefpass(c, w.hell, 0.5); s.connect(f); ende = f; }
  ende.connect(e); klangAusgang(o, e, w, w.nass === undefined ? 0.3 : w.nass); s.start(t, q.an); if (w.kurz) s.stop(t + w.kurz + 0.4);
}
// Grundeinstellung je Instrument: Anstieg, Ausklang (s), Hallanteil, Lautstaerke
var KLANG_ART = { git: { an: 0.002, aus: 0.35, nass: 0.26 }, cel: { an: 0.7, aus: 1.1, nass: 0.5 }, kb: { an: 1.2, aus: 1.6, nass: 0.45 }, zit: { an: 0.8, aus: 1, nass: 0.5 }, kbz: { an: 0.6, aus: 1, nass: 0.4 }, spi: { aus: 0.12, nass: 0.25 }, piz: { aus: 0.5, nass: 0.4 }, psa: { an: 1, aus: 1.4, nass: 0.8 },
                  org: { an: 0.12, aus: 0.5, nass: 0.9 }, ped: { an: 0.2, aus: 0.7, nass: 0.7 }, orl: { an: 0.02, aus: 0.35, nass: 0.6 }, pel: { an: 0.05, aus: 0.4, nass: 0.4 }, glo: { aus: 2.5, nass: 0.9 }, cho: { an: 0.9, aus: 1.3, nass: 0.9 }, sum: { an: 1.1, aus: 1.4, nass: 0.9 } };
// Solange die Aufnahmen nicht da sind
function klangErsatz(o, name, t, m, dauer, v, w) {
  if (name === "git" || name === "piz" || name === "spi") zupf(o, t, m, Math.min(3, Math.max(0.2, dauer)), v * 0.6);
  else if (name === "kb" || name === "kbz" || name === "ped" || name === "pel") bass(o, t, m, dauer, v * 0.8, 180, w.an || 0.8);
  else if (name === "cho" || name === "sum") chor(o, t, m, dauer, v * 0.4);
  else if (name === "glo") glocke(o, t, m, 5, v * 0.4);
  else pad(o, t, m, dauer, v * 0.3, 700);
}
function schlagErsatz(o, name, t, v, w) {
  if (/^(gross|hand|stock|rahmen|darb|pauke)/.test(name)) kick(o, t, { g: 44, h: 60, s: 58, r: 66, d: 110, p: 50 }[name[0]], v * 0.7, 0.35);
  else if (/^(knochen|klotz|rand)/.test(name)) geraeusch(o, t, 0.04, v * 0.4, 2300, 1700, 6);
}
