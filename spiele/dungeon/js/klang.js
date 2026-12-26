// klang.js — Effekte (SFX) und Anbindung ans Spiel. Das Spiel selbst bleibt unberuehrt:
// klangUpdate(zustand) wird einmal pro Bild aus spiel.js gerufen und vergleicht den Zustand
// mit dem letzten Bild. Aenderung (Leben weniger, Nova da, Kill, ...) -> passender Effekt.
// Setzt audio.js, instrumente.js, musik.js und kampfmusik.js voraus. Feuer, Wind, Kehlen und der Beginn der Kampfmusik: umgebung.js. Wie die Faehigkeiten klingen: klang2.js.

var KL = { sp: null, leben: 0, toet: 0, schlag: 0, axt: false, nova: false, zauber: false, banner: null,
           stufe: 0, tot: false, szene: null, stufeAuf: 0, ort: null, zeit: 0 };

function sfx(name) {
  AUDIO.zaehler[name] = (AUDIO.zaehler[name] || 0) + 1;              // Tests lesen mit
  if (!AUDIO.g || !AUDIO.an) return;
  var o = AUDIO.g.sfxAus, t = AUDIO.g.ctx.currentTime + 0.005;
  try { EFFEKTE[name](o, t); } catch (e) { AUDIO.fehler = (AUDIO.fehler || 0) + 1; AUDIO.letzterFehler = name + ": " + e.message; }
}

var EFFEKTE = {
  hurt: function (o, t) { kick(o, t, 70, 0.55, 0.35); geraeusch(o, t, 0.18, 0.3, 600, 150, 0.7); },
  schwung: function (o, t) { geraeusch(o, t, 0.13, 0.22, 700, 2600, 1.2, 0.04); },
  schwung3: function (o, t) { geraeusch(o, t, 0.2, 0.35, 500, 2200, 1.0, 0.05); kick(o, t + 0.05, 90, 0.2, 0.2); },
  treffer: function (o, t) { geraeusch(o, t, 0.1, 0.35, 2500, 500, 0.9); kick(o, t, 110, 0.3, 0.2); },
  axt: function (o, t) { geraeusch(o, t, 0.35, 0.25, 500, 1800, 1.4, 0.1); },
  nova: function (o, t) {
    kick(o, t, 38, 0.8, 1.1);
    var c = o.ctx, s = osz(c, "sine", 180, t, t + 0.6), e = huelle(c, t, 0.05, 0.25, 0.35, 0.3);
    s.frequency.setValueAtTime(180, t); s.frequency.exponentialRampToValueAtTime(1100, t + 0.4);
    s.connect(e); ausgang(o, e, 0.5);
    geraeusch(o, t, 0.7, 0.35, 400, 5000, 0.8, 0.1);
    [84, 91, 96].forEach(function (m, k) { glocke(o, t + 0.05 + k * 0.06, m, 3, 0.07); });
  },
  buch: function (o, t) { [69, 72, 76, 81, 88].forEach(function (m, k) { glocke(o, t + k * 0.11, m, 4, 0.08); }); },
  banner: function (o, t) { glocke(o, t, 57, 7, 0.16); glocke(o, t + 0.02, 45, 9, 0.12); },
  wandlung: function (o, t) { kick(o, t, 34, 0.9, 1.4); geraeusch(o, t, 1.4, 0.4, 150, 3000, 0.7, 0.3);
                              [45, 52, 58, 63].forEach(function (m) { chor(o, t, m, 2.2, 0.09); }); },
  stufe: function (o, t) { [72, 76, 79, 84, 88].forEach(function (m, k) { glocke(o, t + k * 0.09, m, 4, 0.09); }); chor(o, t, 60, 2.2, 0.07); },
  bruch: function (o, t) { geraeusch(o, t, 0.16, 0.4, 1800, 300, 0.8); geraeusch(o, t + 0.05, 0.22, 0.18, 3200, 900, 1.5); kick(o, t, 130, 0.22, 0.14); },   // Fass, Krug (dinge.js)
  wahl: function (o, t) { geraeusch(o, t, 0.03, 0.06, 2600, 1800, 2); },                                                                                     // Menue
  skill: function (o, t) { glocke(o, t, 88, 2.5, 0.08); glocke(o, t + 0.07, 95, 2, 0.05); },
  muenze: function (o, t) { var m = 88 + Math.floor(Math.random() * 4); glocke(o, t, m, 1.1, 0.06); glocke(o, t + 0.05, m + 7, 0.9, 0.05); },
  trank: function (o, t) { for (var k = 0; k < 3; k++) { var c = o.ctx, u = t + k * 0.09, s = osz(c, "sine", 260 + k * 70, u, u + 0.09), e = huelle(c, u, 0.01, 0.03, 0.25, 0.04); s.frequency.setValueAtTime(260 + k * 70, u); s.frequency.exponentialRampToValueAtTime(520 + k * 90, u + 0.08); s.connect(e); ausgang(o, e, 0.4); } glocke(o, t + 0.28, 79, 2, 0.05); },
  meckern: function (o, t) { tierlaut(o, t, 0.5, 210, 150, 17, 0.2, 900); },                       // Bocksknecht vor dem Sprung
  kichern: function (o, t) { for (var k = 0; k < 4; k++) tierlaut(o, t + k * 0.075, 0.06, 760 - k * 60, 620 - k * 60, 0, 0.09, 1900); },     // Zinswicht mit Beute
  quieken: function (o, t) { tierlaut(o, t, 0.22, 640, 980, 26, 0.1, 2200); },
  kette: function (o, t) { for (var k = 0; k < 6; k++) { geraeusch(o, t + k * 0.045 + Math.random() * 0.02, 0.05, 0.16, 5200, 2600, 4); glocke(o, t + k * 0.045, 91 + Math.floor(Math.random() * 7), 0.35, 0.03); } },
  glocke: function (o, t) { [0, 1.5].forEach(function (d) { glocke(o, t + d, 64, 7, 0.17); glocke(o, t + d + 0.01, 71, 6, 0.08); glocke(o, t + d + 0.02, 52, 8, 0.1); }); },                                            // die kleine Glocke von Sankt Verena (enden.js)
  tod: function (o, t) { kick(o, t, 40, 0.8, 1.2); glocke(o, t + 0.1, 45, 8, 0.15); glocke(o, t + 0.15, 51, 8, 0.1); }
};

// ---- Geraeusche im Gewoelbe: Tueren, was dahinter ist, was die Gegner von sich geben ---------------------------------------
function holz(o, t, f, v, d) { kick(o, t, f, v, d || 0.16); geraeusch(o, t, 0.07, v * 0.7, f * 9, f * 4, 1.4); }
function knarren(o, t, dauer, f0, f1, v) {                       // Holz auf Holz: viele kleine Rucke, die Tonhoehe wandert
  var n = Math.floor(dauer * 34); for (var k = 0; k < n; k++) { var u = t + dauer * k / n + Math.random() * 0.012, f = f0 + (f1 - f0) * k / n; tierlaut(o, u, 0.03, f, f * 0.94, 0, v * (0.5 + Math.random() * 0.7), f * 5.5); }
}
function knurren(o, t, dauer, f0, f1, v, farbe, zitter) { tierlaut(o, t, dauer, f0, f1, zitter || 23, v, farbe || 420); geraeusch(o, t, dauer, v * 0.7, farbe || 420, (farbe || 420) * 0.6, 1.3, dauer * 0.25); }
var GERAEUSCHE = {
  tuerauf: function (o, t) { holz(o, t, 95, 0.3); knarren(o, t + 0.05, 0.75, 170, 300, 0.12); },
  tuereisen: function (o, t) { geraeusch(o, t, 0.12, 0.4, 2600, 1400, 5); knarren(o, t + 0.1, 1.5, 70, 128, 0.2); kick(o, t + 1.5, 44, 0.5, 0.6); },
  tuerzu: function (o, t) { knarren(o, t, 0.24, 260, 190, 0.07); holz(o, t + 0.27, 78, 0.6, 0.3); },
  tuerbruch: function (o, t) { kick(o, t, 48, 0.9, 0.7); for (var k = 0; k < 7; k++) geraeusch(o, t + k * 0.05 * Math.random() * 2, 0.14, 0.4, 900 + Math.random() * 1700, 300, 1.2); },
  pochen: function (o, t) { [0, 0.21, 0.44].forEach(function (d) { holz(o, t + d, 72 + Math.random() * 10, 0.55, 0.22); }); },
  klopfen: function (o, t) { [0, 0.42, 0.84].forEach(function (d) { holz(o, t + d, 120, 0.4, 0.12); }); },
  kratzen: function (o, t) { for (var k = 0; k < 4; k++) geraeusch(o, t + k * 0.19 + Math.random() * 0.05, 0.13, 0.13, 3600, 2100, 5, 0.03); },
  schlurfen: function (o, t) { [0, 0.75].forEach(function (d) { geraeusch(o, t + d, 0.42, 0.13, 900, 380, 1.1, 0.12); kick(o, t + d + 0.38, 62, 0.16, 0.12); }); knurren(o, t + 0.5, 0.8, 74, 60, 0.07, 340); },
  knochen: function (o, t) { for (var k = 0; k < 6; k++) { var u = t + k * 0.11 + Math.random() * 0.07; geraeusch(o, u, 0.03, 0.16, 2300 + Math.random() * 1500, 1700, 7); kick(o, u, 320 + Math.random() * 160, 0.05, 0.04); } },
  krabbeln: function (o, t) { for (var k = 0; k < 20; k++) geraeusch(o, t + k * 0.043 + Math.random() * 0.02, 0.016, 0.1, 5200, 3600, 6); },
  schritte: function (o, t) { [0, 0.62, 1.24].forEach(function (d) { kick(o, t + d, 70, 0.26, 0.12); geraeusch(o, t + d, 0.05, 0.1, 3800, 2300, 6); }); },
  schnaufen: function (o, t) { [0, 0.95].forEach(function (d) { geraeusch(o, t + d, 0.6, 0.2, 320, 640, 1.2, 0.3); }); knurren(o, t + 0.1, 1.2, 46, 40, 0.13, 240, 14); },
  murmeln: function (o, t) { for (var k = 0; k < 9; k++) tierlaut(o, t + k * 0.17 + Math.random() * 0.05, 0.12, 96 + Math.random() * 14, 90, 0, 0.09, [520, 380, 700, 300][k % 4]); },
  schnauben: function (o, t) { geraeusch(o, t, 0.3, 0.26, 700, 260, 1.4, 0.05); tierlaut(o, t + 0.36, 0.34, 172, 128, 19, 0.11, 760); },
  schmatzen: function (o, t) { for (var k = 0; k < 5; k++) { var u = t + k * 0.23 + Math.random() * 0.08; geraeusch(o, u, 0.07, 0.24, 1300, 420, 2.2, 0.02); geraeusch(o, u + 0.09, 0.05, 0.14, 500, 1500, 3, 0.02); } },
  schnarchen: function (o, t) { tierlaut(o, t, 1.1, 52, 44, 27, 0.18, 300); geraeusch(o, t + 1.5, 0.9, 0.08, 420, 700, 1.3, 0.4); },
  steinbruch: function (o, t) { for (var k = 0; k < 8; k++) geraeusch(o, t + k * 0.07 * (0.6 + Math.random()), 0.12, 0.3, 700 + Math.random() * 900, 200, 1.1); kick(o, t + 0.1, 42, 0.6, 0.6); },
  federn: function (o, t) { for (var k = 0; k < 13; k++) geraeusch(o, t + k * 0.12 + Math.random() * 0.06, 0.05 + Math.random() * 0.06, 0.07, 5200, 3400, 4, 0.015); },
  beten: function (o, t) { [0, 0.02, 0.05].forEach(function (d, i) { for (var k = 0; k < 8; k++) tierlaut(o, t + d + k * 0.24, 0.2, [98, 82, 123][i], [97, 81, 121][i], 0, 0.05, [520, 340, 640, 420][k % 4]); }); },
  summen: function (o, t) { [57, 60, 59, 55].forEach(function (m, k) { tierlaut(o, t + k * 0.62, 0.6, ton(m - 12), ton(m - 12) * 0.985, 5, 0.12, 300); }); },
  schaufel: function (o, t) { geraeusch(o, t, 0.22, 0.34, 2400, 900, 1.6, 0.04); geraeusch(o, t + 0.75, 0.4, 0.22, 700, 260, 1, 0.05); },
  schmiede: function (o, t) { [0, 0.5, 1].forEach(function (d) { glocke(o, t + d, 84, 1.1, 0.13); geraeusch(o, t + d, 0.05, 0.3, 5400, 2600, 4); kick(o, t + d, 150, 0.25, 0.07); }); geraeusch(o, t + 1.6, 1.1, 0.2, 5200, 1800, 1.2, 0.05); },
  zurueckklopfen: function (o, t) { GERAEUSCHE.klopfen(o, t); [2, 2.42, 2.84].forEach(function (d) { holz(o, t + d, 84, 0.3, 0.16); }); },
  alraune: function (o, t) { tierlaut(o, t, 0.95, 940, 560, 9, 0.17, 2400); tierlaut(o, t + 0.05, 0.8, 1410, 900, 11, 0.07, 3300); knurren(o, t + 1.9, 1.3, 58, 44, 0.24, 300, 15); },
  blaettern: function (o, t) { for (var k = 0; k < 7; k++) { var u = t + Math.random() * 0.5; geraeusch(o, u, 0.12, 0.09, 3400, 5600, 1.6, 0.05); geraeusch(o, u + 0.11, 0.05, 0.08, 6000, 2600, 2, 0.01); } },
  stuhl: function (o, t) { knarren(o, t, 0.3, 210, 150, 0.12); holz(o, t + 0.34, 90, 0.35, 0.14); },
  reissen: function (o, t) { for (var k = 0; k < 16; k++) geraeusch(o, t + k * 0.06 + Math.random() * 0.02, 0.07, 0.2, 4200 + Math.random() * 1600, 2400, 2.4, 0.01); },
  seil: function (o, t) { geraeusch(o, t, 0.6, 0.26, 1300, 3600, 3, 0.05); knarren(o, t, 0.4, 120, 200, 0.1); },
  luster: function (o, t) { kick(o, t, 38, 0.55, 1.1); for (var k = 0; k < 22; k++) { var u = t + Math.random() * 1.1 * Math.random() * 1.6; geraeusch(o, u, 0.04, 0.17, 2000 + Math.random() * 2400, 1500, 6); kick(o, u, 260 + Math.random() * 260, 0.07, 0.05); } geraeusch(o, t, 0.4, 0.26, 900, 200, 1); },
  nagel: function (o, t) { [0, 0.36, 0.7, 1.02].forEach(function (d, k) { geraeusch(o, t + d, 0.03, 0.3, 4600 + k * 300, 2600, 5); kick(o, t + d, 190 + k * 14, 0.4, 0.07); }); },
  puste: function (o, t) { geraeusch(o, t, 0.22, 0.12, 2600, 900, 1.2, 0.03); },
  platsch: function (o, t) { geraeusch(o, t, 0.11, 0.18, 900 + Math.random() * 400, 2800, 1.1, 0.02); geraeusch(o, t + 0.07, 0.16, 0.08, 3200, 1400, 1.6, 0.03); kick(o, t, 120, 0.1, 0.06); },
  sturz: function (o, t) { tierlaut(o, t, 1.5, 430, 120, 13, 0.2, 1100); kick(o, t + 2.3, 34, 0.5, 0.7); },
  bach: function (o, t) { geraeusch(o, t, 3.2, 0.09, 520, 420, 0.8, 0.9); geraeusch(o, t + 0.5, 2.4, 0.04, 1500, 1100, 2.2, 0.7); },
  brett: function (o, t) { holz(o, t, 104 + Math.random() * 18, 0.2, 0.1); },
  orgel: function (o, t) { [[45, 57, 60, 64], [44, 56, 59, 65]].forEach(function (a, i) { a.forEach(function (m) { [1, 2, 3].forEach(function (h) { var c = o.ctx, u = t + i * 1.5, e = huelle(c, u, 0.08, 1.4, 0.05 / h, 0.25); osz(c, "triangle", ton(m) * h, u, u + 1.8).connect(e); ausgang(o, e, 0.8); }); }); }); },
  glockeTief: function (o, t) { glocke(o, t, 40, 9, 0.42); glocke(o, t + 0.01, 47, 7, 0.16); kick(o, t, 40, 0.8, 1.4); },
  fassroll: function (o, t) { for (var k = 0; k < 9; k++) kick(o, t + k * 0.075, 58 + (k % 2) * 12, 0.3, 0.1); geraeusch(o, t, 0.8, 0.2, 300, 200, 1); },
  spiegel: function (o, t) { for (var k = 0; k < 14; k++) glocke(o, t + Math.random() * 0.5, 92 + Math.floor(Math.random() * 16), 0.5, 0.05); geraeusch(o, t, 0.2, 0.4, 5200, 3000, 1.5); },
  tropfen: function (o, t) { var c = o.ctx, f = 900 + Math.random() * 500, s = osz(c, "sine", f, t, t + 0.12), e = huelle(c, t, 0.002, 0.004, 0.12, 0.1); s.frequency.exponentialRampToValueAtTime(f * 1.9, t + 0.08); s.connect(e); ausgang(o, e, 1); },
  fernschlag: function (o, t) { kick(o, t, 36, 0.7, 1.1); geraeusch(o, t, 0.5, 0.1, 200, 90, 1); },
  wind: function (o, t) { geraeusch(o, t, 3.4, 0.12, 240, 420, 3, 1.3); geraeusch(o, t + 0.8, 2.6, 0.06, 620, 380, 6, 1); },
  herz: function (o, t) { kick(o, t, 46, 0.5, 0.2); kick(o, t + 0.2, 42, 0.34, 0.22); },
  schritt: function (o, t) { kick(o, t, 84 + Math.random() * 12, 0.11, 0.07); geraeusch(o, t, 0.05, 0.05, 1500 + Math.random() * 700, 700, 1.4); },
  ruf_zombie: function (o, t) { knurren(o, t, 0.95, 96, 66, 0.26, 460); }, ruf_skelett: function (o, t) { GERAEUSCHE.knochen(o, t); tierlaut(o, t + 0.1, 0.4, 250, 180, 31, 0.08, 1500); },
  ruf_spinne: function (o, t) { geraeusch(o, t, 0.42, 0.26, 6200, 3000, 3, 0.03); }, ruf_schildtraeger: function (o, t) { geraeusch(o, t, 0.06, 0.3, 3000, 1500, 6); knurren(o, t + 0.1, 0.55, 118, 92, 0.2, 520); },
  ruf_brecher: function (o, t) { knurren(o, t, 1.3, 64, 41, 0.4, 330, 17); }, ruf_beschwoerer: function (o, t) { [52, 58].forEach(function (m) { chor(o, t, m, 0.7, 0.1); }); },
  ruf_bock: function (o, t) { tierlaut(o, t, 0.62, 205, 142, 16, 0.22, 850); }, ruf_pechbock: function (o, t) { tierlaut(o, t, 0.55, 176, 128, 14, 0.2, 760); }, ruf_wicht: function (o, t) { EFFEKTE.kichern(o, t); },
  ruf_buettel: function (o, t) { EFFEKTE.kette(o, t); knurren(o, t + 0.1, 1.1, 58, 44, 0.32, 300, 13); }, ruf_spiegelbild: function (o, t) { geraeusch(o, t, 0.8, 0.2, 900, 2600, 3, 0.3); }
};
Object.keys(GERAEUSCHE).forEach(function (n) { EFFEKTE[n] = GERAEUSCHE[n]; });

// Ausgang fuer etwas, das an einem Ort in der Welt klingt: leiser mit der Entfernung, von links oder rechts, dumpf, wenn Fels oder Tueren
// dazwischen sind. null = zu weit weg.
var HOERWEIT = 560;
function ortAusgang(x, y, laut, dumpf, wort) {
  var sp = zustand.spieler, c = AUDIO.g.ctx, dx = x - sp.x, dy = y - sp.y, d = Math.hypot(dx, dy); if (d > HOERWEIT) return null;
  var wand = dumpf || (d > 30 && zustand.ebene.feld && !sichtbar(zustand.ebene, sp.x, sp.y, x, y)), v = (laut || 1) * Math.pow(1 - d / HOERWEIT, 1.4) * (wand ? 0.72 : 1), g = c.createGain(), n = c.createGain(), ende = g, p = null;
  g.gain.value = v; n.gain.value = v * (wand && !wort ? 1.3 : 0.9);
  if (c.createStereoPanner) { p = c.createStereoPanner(); var s = DREI_D ? dx * -Math.sin(sp.blick) + dy * Math.cos(sp.blick) : dx; p.pan.value = Math.max(-0.85, Math.min(0.85, s / 230)); g.connect(p); ende = p; }
  if (wand) { var f = tiefpass(c, wort ? STIMME_TUER : 520, 0.6), f2 = tiefpass(c, wort ? STIMME_TUER * 0.8 : 700, 0.6); ende.connect(f); f.connect(AUDIO.g.sfx); n.connect(f2); f2.connect(AUDIO.g.hall); }
  else { ende.connect(AUDIO.g.sfx); n.connect(AUDIO.g.hall); }
  return { ctx: c, t: g, n: n, g: AUDIO.g };
}
function sfxOrt(name, x, y, laut) {
  AUDIO.zaehler[name] = (AUDIO.zaehler[name] || 0) + 1;
  if (!AUDIO.g || !AUDIO.an || !zustand.spieler || !EFFEKTE[name]) return;
  try { var o = ortAusgang(x, y, laut); if (o) EFFEKTE[name](o, AUDIO.g.ctx.currentTime + 0.005); } catch (e) { AUDIO.fehler = (AUDIO.fehler || 0) + 1; AUDIO.letzterFehler = name + ": " + e.message; }
}
// Durch die Tuer, vor der man steht
function sfxHinter(name) { var sp = zustand.spieler, t = tuerNah(zustand, sp); if (!t) return; AUDIO.zaehler[name] = (AUDIO.zaehler[name] || 0) + 1; if (!AUDIO.g || !AUDIO.an || !EFFEKTE[name]) return; try { var o = ortAusgang(tuerX(t), tuerY(t), 1, true); if (o) EFFEKTE[name](o, AUDIO.g.ctx.currentTime + 0.005); } catch (e) { AUDIO.fehler = (AUDIO.fehler || 0) + 1; AUDIO.letzterFehler = name + ": " + e.message; } }

// Ein Laut aus einer Kehle: Saegezahn durch einen Bandpass, die Tonhoehe zittert (zitter = Schwingungen je s).
function tierlaut(o, t, dauer, f0, f1, zitter, v, farbe) {
  var c = o.ctx, s = osz(c, "sawtooth", f0, t, t + dauer + 0.05), b = c.createBiquadFilter(), e = huelle(c, t, 0.02, dauer * 0.6, v, dauer * 0.4);
  b.type = "bandpass"; b.frequency.value = farbe; b.Q.value = 1.6;
  s.frequency.setValueAtTime(f0, t); s.frequency.linearRampToValueAtTime(f1, t + dauer);
  if (zitter) { var l = osz(c, "sine", zitter, t, t + dauer + 0.05), g = c.createGain(); g.gain.value = f0 * 0.16; l.connect(g); g.connect(s.frequency); }
  s.connect(b); b.connect(e); ausgang(o, e, 0.3);
}

// Welche Musik passt zum Zustand? (reine Auswahl, keine Seiteneffekte)
function szeneFuer(z) {
  if (z.phase === "titel" || z.phase === "held") return "titel";
  if (z.phase === "ende" || z.epilog) return "ende";
  if (z.phase === "text") return z.dialog && z.dialog.kulisse === "kammer" ? "kammer" : "titel";
  if (z.phase === "dorf") return "dorf";
  if (z.tot) return "tod";
  if (z.ziel) return "ende";
  if (z.ebene && z.ebene.kammer) {
    var b = bossVon(z);
    return b && b.aktiv && !b.tot ? "boss" + b.stufe : "ende";
  }
  var vb = bossVon(z);                                  // Verfolger (Ambros auf Ebene 1-3): Kampfmusik seiner Stufe
  if (vb && vb.flucht && vb.aktiv && !vb.tot) return "boss" + vb.stufe;
  var w = waechterVon(z);
  if (w && !w.tot && !ahnungslos(w)) return "waechter";
  var u = unholdVon(z);
  if (u && !u.tot && u.gesagt && unholdWach(u)) return "unhold";
  if (z.ebene && z.ebene.geheim && imGeheim(z.ebene, z.spieler)) return "gemach2";   // Geheimraum hinter der Tuer
  if (imGemach(z)) return "gemach";                    // Privatkammer des Ambros: ruhig und fremd (kammer.js)
  return "ebene" + z.ebenenNr;
}

// Einmal pro Bild: Musikwechsel, Pause leiser, Effekte bei Aenderungen.
// Ton darf das Spiel nie zum Absturz bringen: Fehler werden gezaehlt und gemerkt (AUDIO.fehler), nicht geworfen.
function klangUpdate(z) {
  try { klangInnen(z); } catch (e) { AUDIO.fehler = (AUDIO.fehler || 0) + 1; AUDIO.letzterFehler = e.message + " | " + String(e.stack).split("\n")[1]; }
}
function klangInnen(z) {
  if (!AUDIO.g || !z.spieler) return;
  var sp = z.spieler, szene = szeneFuer(z), dungeon = z.phase === "dungeon";
  if (z.phase === "dorf" || dungeon) {                     // eine Treppe hinunter oder hinauf
    var ort = !dungeon ? 0 : z.ebene.kammer ? 5 : z.ebenenNr;
    if (KL.ort !== null && ort !== KL.ort && AUDIO.an && !z.tot) treppenklang(AUDIO.g.sfxAus, AUDIO.g.ctx.currentTime + 0.05, ort, ort > KL.ort); KL.ort = ort;
  } else if (z.phase === "titel") KL.ort = null;
  if (szene !== KL.szene) { KL.szene = szene; szeneStart(szene); }
  if (AUDIO.pause !== !!z.pause) { AUDIO.pause = !!z.pause; audioPegel(); }

  if (dungeon && KL.sp === sp) {
    if (sp.leben < KL.leben) sfx("hurt");
    if (z.toetungen > KL.toet) sfx("treffer");
    if (sp.schlagAktiv > 0 && KL.schlag <= 0) sfx(sp.kombo === 3 ? "schwung3" : "schwung");
    if (z.axt && !KL.axt) sfx("wurf"); if (!z.axt && KL.axt && !z.tot) sfx("fang");
    if (z.nova && !KL.nova) sfx("nova");
    if (z.zauber.nova && !KL.zauber) sfx("buch");
    var b = z.ebene && z.ebene.kammer ? bossVon(z) : null;
    if (b && b.stufe > KL.stufe && KL.stufe > 0) sfx("wandlung");
    if (z.tot && !KL.tot) sfx("tod");
  }
  if (z.banner && z.banner !== KL.banner && z.banner.t > 0) sfx("banner");
  if (z.stufeAuf > KL.stufeAuf) sfx("stufe");
  KL.stufeAuf = z.stufeAuf;
  var bb = z.ebene && z.ebene.kammer ? bossVon(z) : null;
  KL.sp = sp; KL.leben = sp.leben; KL.toet = z.toetungen; KL.schlag = sp.schlagAktiv;
  KL.axt = !!z.axt; KL.nova = !!z.nova; KL.zauber = !!z.zauber.nova; KL.banner = z.banner;
  KL.stufe = bb ? bb.stufe : 0; KL.tot = !!z.tot;
  var jetzt = performance.now(), dt = Math.min(0.1, (jetzt - KL.zeit) / 1000); KL.zeit = jetzt; if (!z.pause) { umgebungSchritt(z, dt); voegelSchritt(z, dt); }      // Feuer, Wind, Unruhe, Kampfmusik (umgebung.js), Voegel (klang2.js)
}

// ---- Fuer Tests: ein Musikstueck ohne Lautsprecher berechnen und messen --------------------
// name: Szene oder "kampf1" bis "kampf4" (dann zaehlt stufe). Gibt { rms, spitze, fenster: [rms je Sekunde], nan } zurueck (Promise).
function musikRendern(name, sek, stufe) {
  var sr = 22050, oc = new OfflineAudioContext(2, sr * sek, sr), g = audioBauen(oc), bus = busBauen(g), nr = /^kampf/.test(name) ? +name.slice(5) : 0, sz = nr ? KAMPF[nr] : SZENEN[name], d, t = 0, i = 0;
  bus.t.gain.value = bus.n.gain.value = nr ? KAMPF_PEGEL[nr] : szenenPegel(name);
  while (t < sek) { d = 240 / (sz.tempo ? sz.tempo(i) : sz.bpm); sz.takt(bus, t, i, d, zuf(textHash(name) + i * 7919), stufe || 1); t += d; i++; }
  return oc.startRendering().then(function (buf) {
    var L = buf.getChannelData(0), R = buf.getChannelData(1), sum = 0, spitze = 0, nan = false, fenster = [];
    for (var s = 0; s < sek; s++) {
      var w = 0;
      for (var k = s * sr; k < (s + 1) * sr; k++) {
        var x = (L[k] + R[k]) / 2;
        if (x !== x) nan = true;
        w += x * x; sum += x * x; if (Math.abs(x) > spitze) spitze = Math.abs(x);
      }
      fenster.push(Math.sqrt(w / sr));
    }
    return { rms: Math.sqrt(sum / (sr * sek)), spitze: spitze, fenster: fenster, nan: nan };
  });
}
