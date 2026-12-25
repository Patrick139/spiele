// klang2.js — wie die Faehigkeiten klingen: jede nach dem, was sie tut (Blitz knallt, Baer bruellt, Wurzeln brechen). Dazu Tueren, Klopfen,
// Glocken, Glas und die Voegel im Dorf aus echten Aufnahmen (ton/natur1.js, alle CC0; werkzeug/instrumente.py).
// Solange die Aufnahmen nicht da sind, bleibt es bei den gerechneten Geraeuschen aus klang.js.
// Kein Modul; globale Funktionen. Nutzt klang.js (EFFEKTE), instrumente.js (schlag, klingen), umgebung.js (stoehnen, eine).

function natur(name, fn) { var alt = EFFEKTE[name]; EFFEKTE[name] = function (o, t) { if (klangDa("blitz1")) fn(o, t, alt); else if (alt) alt(o, t); }; }      // alt: das bisherige Geraeusch
function rauschen(o, t, dauer, v, f1, f2, q, an) { geraeusch(o, t, dauer, v, f1, f2, q, an); }

// ---- Zauberer -----------------------------------------------------------------------------------------------------------------------
EFFEKTE.blitz = function (o, t) { for (var k = 0; k < 16; k++) rauschen(o, t + Math.random() * 0.22, 0.03, 0.3, 3000 + Math.random() * 4000, 1500, 2, 0.002); kick(o, t, 60, 0.6, 0.4); };
natur("blitz", function (o, t) { schlag(o, eine(["blitz1", "blitz2"]), t, 0.62, { tief: Math.random() * 2 - 1, nass: 0.35 }); });
EFFEKTE.sturm = function (o, t) { EFFEKTE.blitz(o, t); EFFEKTE.blitz(o, t + 0.16); kick(o, t + 0.1, 36, 0.9, 1.4); };
natur("sturm", function (o, t) { [0, 0.13, 0.31].forEach(function (d, k) { schlag(o, k % 2 ? "blitz1" : "blitz2", t + d, 0.62 - k * 0.1, { tief: k * 2 - 1, pan: [0, -0.5, 0.5][k], nass: 0.4 }); }); schlag(o, "donner", t + 0.12, 0.75, { tief: 1, nass: 0.4 }); });
EFFEKTE.welle = function (o, t) { rauschen(o, t, 0.5, 0.5, 150, 1500, 0.8, 0.1); rauschen(o, t + 0.12, 0.8, 0.34, 1300, 130, 0.7, 0.12); kick(o, t + 0.1, 33, 0.8, 0.9); schlag(o, "gross2", t + 0.1, 0.5, { tief: 9, nass: 0.5 }); [62, 57, 50].forEach(function (m, k) { glocke(o, t + 0.05 + k * 0.07, m, 1.4, 0.05); }); };      // Druck, der nach vorn geht
EFFEKTE.segen = function (o, t) { [57, 61, 64].forEach(function (m, k) { klingen(o, "cho", t + k * 0.09, m > 58 ? m - 12 : m, 1.1, 0.26, { an: 0.25, aus: 0.8, nass: 0.9 }); }); [81, 85, 88].forEach(function (m, k) { glocke(o, t + 0.1 + k * 0.14, m, 2.4, 0.05); }); };
EFFEKTE.licht = function (o, t) { rauschen(o, t, 0.9, 0.12, 3000, 8000, 1.2, 0.08); [50, 57, 62, 66].forEach(function (m) { klingen(o, "cho", t, m > 58 ? m - 12 : m, 0.9, 0.34, { an: 0.05, aus: 0.9, nass: 1 }); }); [86, 90, 93, 98].forEach(function (m, k) { glocke(o, t + k * 0.05, m, 3, 0.07); }); kick(o, t, 50, 0.4, 0.5); };
natur("licht", function (o, t, alt) { alt(o, t); schlag(o, "turm", t, 0.3, { tief: -7, nass: 0.8 }); });
EFFEKTE.bannkreis = function (o, t) { rauschen(o, t, 0.6, 0.85, 160, 1100, 0.7, 0.07); rauschen(o, t + 0.2, 2.8, 0.18, 420, 300, 0.6, 0.4); schlag(o, "feuer", t + 0.05, 1.9, { an: 0.15, kurz: 3.1, nass: 0.2 }); klingen(o, "sum", t, 38, 2.6, 0.2, { an: 0.3, aus: 0.7 }); };      // zuendet und brennt, solange der Kreis steht
EFFEKTE.nova = (function (alt) { return function (o, t) { alt(o, t); schlag(o, "gross1", t, 0.5, { tief: 7, nass: 0.6 }); rauschen(o, t + 0.05, 0.8, 0.22, 900, 140, 0.7, 0.1); }; })(EFFEKTE.nova);

// ---- Krieger -------------------------------------------------------------------------------------------------------------------------
EFFEKTE.wucht = function (o, t) { rauschen(o, t, 0.26, 0.4, 260, 1500, 0.9, 0.09); kick(o, t + 0.13, 52, 0.7, 0.4); schlag(o, "gross3", t + 0.13, 0.5, { tief: 5, nass: 0.3 }); schlag(o, "eisen2", t + 0.13, 0.2, { tief: 4, nass: 0.4 }); };
EFFEKTE.wirbel = function (o, t) { [0, 0.11, 0.21].forEach(function (d, k) { rauschen(o, t + d, 0.18, 0.75, 480 + k * 200, 2600 + k * 500, 1.1, 0.07); }); schlag(o, "kratz", t, 0.22, { kurz: 0.34, tief: -7, nass: 0.3 }); };      // eine Klinge, die im Kreis singt
EFFEKTE.gebruell = function (o, t) { knurren(o, t, 1.1, 150, 88, 0.6, 620, 31); kick(o, t, 40, 0.5, 0.8); };
natur("gebruell", function (o, t) { schlag(o, "bruell", t, 0.55, { nass: 0.6 }); stoehnen(o, t + 0.02, [6, 8], 0.28, { tief: -3 }); kick(o, t, 40, 0.4, 0.8); });
EFFEKTE.stoss = function (o, t) { rauschen(o, t, 0.32, 0.45, 200, 1800, 0.8, 0.14); if (klangDa("stoehn2")) schlag(o, "stoehn2", t, 0.22, { tief: -3, nass: 0.2 }); kick(o, t + 0.2, 40, 0.9, 0.6); schlag(o, "gross1", t + 0.2, 0.6, { tief: 4, nass: 0.4 }); schlag(o, "eisen1", t + 0.2, 0.24, { tief: 7, nass: 0.5 }); };

// ---- Druidin -------------------------------------------------------------------------------------------------------------------------
EFFEKTE.wurzeln = function (o, t) { knarren(o, t, 0.5, 90, 160, 0.3); for (var k = 0; k < 6; k++) rauschen(o, t + k * 0.06, 0.1, 0.3, 700, 220, 1.1); kick(o, t, 42, 0.6, 0.6); };
natur("wurzeln", function (o, t) { schlag(o, "holz", t, 0.8, { tief: -3, nass: 0.3 }); schlag(o, "holz", t + 0.09, 0.6, { tief: 3, nass: 0.3, pan: 0.3 }); rauschen(o, t, 0.5, 0.3, 260, 90, 0.8, 0.05); kick(o, t, 40, 0.6, 0.7); for (var k = 0; k < 5; k++) rauschen(o, t + 0.1 + k * 0.07, 0.09, 0.12, 900 + Math.random() * 700, 250, 1.1); });      // Holz bricht durch Stein
EFFEKTE.heilen = function (o, t) { for (var k = 0; k < 6; k++) rauschen(o, t + k * 0.08 + Math.random() * 0.03, 0.12, 0.07, 3200 + Math.random() * 1500, 5600, 1.4, 0.05); [74, 78, 81].forEach(function (m, k) { klingen(o, "psa", t + k * 0.16, m, 0.8, 0.2, { an: 0.2, aus: 0.9 }); }); glocke(o, t + 0.4, 86, 2.6, 0.05); };
EFFEKTE.blaetter = function (o, t) { for (var k = 0; k < 3; k++) { rauschen(o, t + k * 0.055, 0.15, 0.55, 2000 + k * 500, 6800, 2, 0.03); for (var j = 0; j < 4; j++) rauschen(o, t + 0.05 + k * 0.055 + j * 0.035, 0.025, 0.1, 5200, 3600, 3, 0.004); } };
EFFEKTE.baer = function (o, t) { knurren(o, t, 1.4, 70, 44, 0.7, 380, 17); kick(o, t, 40, 0.6, 0.7); };
natur("baer", function (o, t) { schlag(o, "baer", t, 0.48, { nass: 0.4 }); kick(o, t, 40, 0.4, 0.7); }); EFFEKTE.mensch = function (o, t) { rauschen(o, t, 0.5, 0.2, 1200, 260, 0.9, 0.12); if (klangDa("grunz")) schlag(o, "grunz", t, 0.3, { tief: 2, nass: 0.4 }); };
EFFEKTE.sprung = function (o, t) { rauschen(o, t, 0.34, 0.34, 300, 1700, 0.9, 0.12); knurren(o, t, 0.4, 130, 90, 0.4, 700, 29); };
natur("sprung", function (o, t) { rauschen(o, t, 0.34, 0.34, 300, 1700, 0.9, 0.12); schlag(o, "wolf", t, 0.6, { tief: -1 - Math.random() * 2, nass: 0.3 }); });
EFFEKTE.landung = function (o, t) { kick(o, t, 46, 0.8, 0.45); rauschen(o, t, 0.3, 0.34, 800, 160, 0.8); schlag(o, "gross2", t, 0.5, { tief: 5, nass: 0.4 }); };

// ---- Hieb und Treffer ---------------------------------------------------------------------------------------------------------------------
EFFEKTE.schwung = function (o, t) { rauschen(o, t, 0.15, 0.7, 620, 2600, 1.1, 0.05); }; EFFEKTE.schwung3 = function (o, t) { rauschen(o, t, 0.22, 0.95, 420, 2200, 0.9, 0.07); kick(o, t + 0.06, 82, 0.3, 0.2); };
natur("treffer", function (o, t, alt) { alt(o, t); schlag(o, "hand2", t, 0.3, { tief: 5 + Math.random() * 3, nass: 0.15 }); rauschen(o, t, 0.06, 0.4, 1500, 420, 1.2); });

// ---- Wurf: was man wirft, dreht sich in der Luft und kommt zurueck ----------------------------------------------------------------------------
EFFEKTE.wurf = function (o, t) {                             // Rauschen, das neunmal in der Sekunde an- und abschwillt: so oft dreht es sich
  var c = o.ctx, s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(), e = huelle(c, t, 0.05, 0.4, 0.75, 0.3), l = osz(c, "sine", 9, t, t + 0.8), lg = c.createGain(); s.buffer = o.g.rauschen; s.loop = true; b.type = "bandpass"; b.Q.value = 1.3; b.frequency.setValueAtTime(700, t); b.frequency.linearRampToValueAtTime(1500, t + 0.7);
  g.gain.value = 0.5; lg.gain.value = 0.48; l.connect(lg); lg.connect(g.gain); s.connect(b); b.connect(g); g.connect(e); s.start(t, Math.random()); s.stop(t + 0.8); ausgang(o, e, 0.2);
};
EFFEKTE.fang = function (o, t) { kick(o, t, 180, 0.3, 0.06); schlag(o, "klotz2", t, 0.24, { tief: -4, nass: 0.1 }); };

// ---- Tueren, Klopfen, Glocken, Glas ------------------------------------------------------------------------------------------------------------
natur("tuerauf", function (o, t) { holz(o, t, 95, 0.3); schlag(o, "tuer1", t + 0.04, 0.75, { tief: Math.random() * 5 - 3, nass: 0.4 }); });
natur("tuereisen", function (o, t) { schlag(o, "eisen2", t, 0.25, { tief: 9, nass: 0.8 }); schlag(o, "tuer2", t + 0.1, 0.8, { tief: 2, nass: 0.6 }); schlag(o, "tuer1", t + 0.15, 0.7, { tief: 7, nass: 0.6 }); kick(o, t + 1.7, 44, 0.5, 0.6); schlag(o, "gross2", t + 1.7, 0.4, { tief: 6, nass: 0.9 }); });
natur("klopfen", function (o, t) { schlag(o, "klopf", t, 0.42, { tief: Math.random() * 3 - 1, nass: 0.4 }); }); natur("pochen", function (o, t) { schlag(o, "poch", t, 0.34, { tief: 1 + Math.random() * 3, nass: 0.4 }); });
natur("glocke", function (o, t) { [0, 1.6].forEach(function (d) { schlag(o, "turm", t + d, 0.4, { tief: -5, nass: 0.9, trocken: 0.7 }); }); }); natur("glockeTief", function (o, t) { schlag(o, "turm", t, 0.62, { tief: 8, nass: 0.6 }); kick(o, t, 40, 0.5, 1.2); });
natur("spiegel", function (o, t) { schlag(o, "glas", t, 0.38, { nass: 0.5 }); }); natur("bruch", function (o, t, alt) { alt(o, t); schlag(o, "holz", t, 0.34, { tief: -7, kurz: 0.4, nass: 0.3 }); });
natur("schnauben", function (o, t) { schlag(o, "grunz", t, 0.22, { tief: Math.random() * 3 - 1, nass: 0.5 }); }); natur("ruf_bock", function (o, t) { schlag(o, "grunz", t, 0.42, { tief: Math.random() * 3, nass: 0.5 }); }); natur("ruf_pechbock", function (o, t) { schlag(o, "grunz", t, 0.4, { tief: 2 + Math.random() * 3, nass: 0.5 }); });
natur("ruf_brecher", function (o, t, alt) { schlag(o, "baer", t, 0.26, { tief: 3, nass: 0.6 }); alt(o, t); }); natur("ruf_buettel", function (o, t, alt) { alt(o, t); schlag(o, "baer", t, 0.24, { tief: 7, nass: 0.6 }); });

// ---- Voegel im Dorf: tagsueber waere es nichts, aber hier ist es immer Abend. Klang kommt von irgendwo ueber den Daechern ----------------------------
EFFEKTE.kraehe = function () {}; natur("kraehe", function (o, t) { schlag(o, eine(["kraehe1", "kraehe2"]), t, 0.5, { tief: Math.random() * 3 - 1, nass: 0.7 }); });
EFFEKTE.eule = function () {}; natur("eule", function (o, t) { [0, 2.1].forEach(function (d) { schlag(o, "eule", t + d, 0.6, { tief: 6, hell: 900, nass: 0.7 }); }); });
var VOGEL_PAUSE = [14, 38], VOGEL = 9;                      // s
function voegelSchritt(z, dt) {
  if (z.phase !== "dorf" || z.dialog || (VOGEL -= dt) > 0) return; VOGEL = VOGEL_PAUSE[0] + Math.random() * (VOGEL_PAUSE[1] - VOGEL_PAUSE[0]);
  var w = Math.random() * 6.28, d = 220 + Math.random() * 160, sp = z.spieler; sfxOrt(sp.y / KACHEL > 26 || Math.random() < 0.3 ? "eule" : "kraehe", sp.x + Math.cos(w) * d, sp.y + Math.sin(w) * d, 1.3);
}
