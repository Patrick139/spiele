// ortebild.js — klassische 2D-Ansicht: Einrichtung der besonderen Raeume (orte.js, stimmung.js), Tuerfluegel (tueren.js), Tote am Boden,
// die Unholde (unholde.js), Statuen und Schlafende (wache.js). Nur Canvas-Formen; die 3D-Ansicht steht in gl_moebel.js / gl_welt.js.
// Nutzt sprites.js (ell, kr, rc, lin, poly, glut, schatten, flamme, rausch, SPRITES, ANIM, TAU). sx, sy = Fusspunkt in Weltpixeln.

function kerzchen(ctx, x, y, h, nr) { rc(ctx, x - 1, y - h, 2.2, h, "#e6dcc0"); flamme(ctx, x, y - h, 1.8, nr || x); }
function brett(ctx, x, y, b, h, f, kante) { rc(ctx, x, y, b, h, f); rc(ctx, x, y, b, 1.6, kante || "rgba(255,230,190,0.18)"); }

// Ein Moebelstueck: MOEBEL2D[art](ctx, x, y, m, quer); quer = um 90 Grad gedreht aufgestellt
var MOEBEL2D = {
  schreibpult: function (c, x, y) { rc(c, x - 12, y - 14, 3, 14, "#4a3220"); rc(c, x + 9, y - 14, 3, 14, "#4a3220"); poly(c, [x - 14, y - 13, x + 14, y - 13, x + 11, y - 23, x - 11, y - 23], "#6e4c2c"); poly(c, [x - 6, y - 15, x + 4, y - 15, x + 3, y - 21, x - 5, y - 21], "#dccb9e"); kerzchen(c, x - 10, y - 22, 5); glut(c, x - 10, y - 28, 30, "255,190,110", 0.22); },
  tafel: function (c, x, y, m) { rc(c, x - 16, y - 18, 32, 16, "#6a4627"); rc(c, x - 16, y - 13, 32, 7, "#a59c86"); rc(c, x - 16, y - 2, 32, 4, "#3f2a19"); ell(c, x - 4, y - 15, 3.4, 1.8, "#7a5636"); ell(c, x - 4, y - 5, 3.4, 1.8, "#7a5636"); if (m.nr % 2) { kerzchen(c, x + 8, y - 9, 6, m.nr); glut(c, x + 8, y - 15, 28, "255,190,110", 0.2); } },
  stuhl: function (c, x, y) { rc(c, x - 5, y - 9, 10, 3, "#7a5432"); rc(c, x - 5, y - 6, 2, 6, "#4a3220"); rc(c, x + 3, y - 6, 2, 6, "#4a3220"); rc(c, x - 5, y - 20, 10, 6, "#6e4c2c"); },
  beichtstuhl: function (c, x, y) { rc(c, x - 31, y - 52, 62, 52, "#3f2716"); brett(c, x - 33, y - 56, 66, 5, "#7a5230"); for (var s = -1; s <= 1; s += 2) { rc(c, x + s * 20 - 9, y - 48, 18, 44, "#4c1118"); for (var i = 0; i < 4; i++) rc(c, x + s * 20 - 8 + i * 5, y - 48, 1.4, 44, "rgba(0,0,0,0.35)"); } rc(c, x - 8, y - 47, 16, 22, "#070406"); for (var g = 0; g < 4; g++) { rc(c, x - 8 + g * 5, y - 47, 1.4, 22, "#7a5230"); rc(c, x - 8, y - 45 + g * 6, 16, 1.2, "#7a5230"); } rc(c, x - 8, y - 24, 16, 22, "#54351d"); rc(c, x - 1, y - 65, 2, 9, "#a8873c"); rc(c, x - 3, y - 62, 6, 2, "#a8873c"); },
  kerzen: function (c, x, y) { ell(c, x, y, 6, 2.6, "#d9cca6"); kerzchen(c, x, y, 9, 1); kerzchen(c, x + 4, y + 1, 6, 2); kerzchen(c, x - 4, y + 1, 7, 3); glut(c, x, y - 9, 62, "255,180,90", 0.3); },
  grab: function (c, x, y, m) { ell(c, x, y - 2, 15, 17, m.frisch ? "#6a4c32" : "#4a3c30"); rc(c, x - 10, y - 14, 20, 27, "#050304"); rc(c, x - 10, y - 14, 20, 3, "#241a12"); rc(c, x - 6, y - 34, 12, 18, m.frisch ? "#8a6238" : "#5a4632"); rc(c, x - 4, y - 30, 8, 1.4, "#1a100a"); rc(c, x - 3, y - 26, 6, 1.4, "#1a100a"); if (m.frisch) { lin(c, x + 15, y - 34, x + 14, y - 4, "#7a5a38", 2); rc(c, x + 11, y - 6, 6, 8, "#7d828d"); ell(c, x + 17, y + 8, 8, 5, "#6a4c32"); } },
  sarg: function (c, x, y, m, q) { c.save(); c.translate(x, y - 5); if (q) c.rotate(Math.PI / 2); var f = function (s, farbe) { poly(c, [-5.5 * s, -15 * s, 5.5 * s, -15 * s, 9.5 * s, -6 * s, 6.5 * s, 15 * s, -6.5 * s, 15 * s, -9.5 * s, -6 * s], farbe); }; f(1.08, "#241710"); f(1, m.offen ? "#3a0d12" : "#64472c"); if (m.offen) { c.rotate(0.35); rc(c, 9, -13, 8, 26, "#4e3622"); } else { rc(c, -1, -9, 2, 16, "#a8873c"); rc(c, -3.4, -6, 6.8, 2, "#a8873c"); } c.restore(); },
  statuetuch: function (c, x, y, m) { if (m.weg) { rc(c, x - 8, y - 5, 16, 6, "#5c5a5e"); return; } rc(c, x - 9, y - 5, 18, 6, "#6c6a6e"); tuchgestalt(c, x, y - 4, "#8f897c", "#6d6759"); },
  schaedelwand: function (c, x, y, m) { rc(c, x - 16, y - 36, 32, 36, "#241f22"); for (var r = 0; r < 5; r++) for (var i = 0; i < 4; i++) { var a = x - 12 + i * 8 + (r % 2) * 2 - 1, b = y - 31 + r * 7; kr(c, a, b, 3.2, rausch(i + (m.nr || 0), r, 4) > 0.5 ? "#b9b093" : "#a39a80"); rc(c, a - 2, b - 0.6, 1.4, 1.6, "#0c0a0a"); rc(c, a + 0.6, b - 0.6, 1.4, 1.6, "#0c0a0a"); } },
  spiegel: function (c, x, y, m) { var b = m.gross ? 13 : 9, h = m.gross ? 42 : 31; rc(c, x - b, y - h, b * 2, h, m.gross ? "#a8873c" : "#5f4526"); rc(c, x - b + 2.4, y - h + 2.6, b * 2 - 4.8, h - 5, m.kaputt ? "#0a0b0e" : "#5e7382"); if (m.kaputt) { for (var i = 0; i < 7; i++) poly(c, [x - 11 + i * 3.4, y + 2 + i % 3 * 2, x - 7 + i * 3.4, y + 3 + i % 3 * 2, x - 10 + i * 3.4, y + 5 + i % 3 * 2], "#a5bccc"); } else { poly(c, [x - b + 4, y - h + 14, x + 1, y - h + 4, x + 5, y - h + 4, x - b + 4, y - h + 21], "rgba(220,235,250,0.3)"); } },
  gewaender: function (c, x, y, m) { rc(c, x - 16, y - 42, 2, 42, "#4a3220"); rc(c, x + 14, y - 42, 2, 42, "#4a3220"); rc(c, x - 16, y - 42, 32, 2, "#7a5432"); var F = ["#4a141a", "#8d8670", "#27372a", "#2c2440", "#5a3a1e"]; for (var i = 0; i < 2; i++) { var a = x - 7.5 + i * 15, f = F[(m.nr * 2 + i * 3) % 5]; poly(c, [a - 4, y - 40, a + 4, y - 40, a + 7, y - 4, a - 7, y - 4], f); lin(c, a - 5, y - 37, a - 7.5, y - 20, f, 3.4); lin(c, a + 5, y - 37, a + 7.5, y - 20, f, 3.4); rc(c, a - 0.7, y - 38, 1.4, 33, "#8a6a30"); rc(c, a - 4, y - 30, 1, 25, "rgba(0,0,0,0.3)"); rc(c, a + 3, y - 30, 1, 25, "rgba(0,0,0,0.3)"); } },
  orgel: function (c, x, y, m) { rc(c, x - 16, y - 26, 32, 26, "#5a3a20"); for (var i = 0; i < 6; i++) { var h = m.teil === 0 ? 48 - Math.abs(i - 2.5) * 4 : 36 + m.teil * (2.5 - i) * 2.4; rc(c, x - 14.5 + i * 5, y - 26 - h, 4, h, "#8d929c"); rc(c, x - 14 + i * 5, y - 26 - h, 1.2, h, "#d2d6de"); rc(c, x - 14 + i * 5, y - 33, 3, 2, "#14161a"); } if (m.teil === 0) { rc(c, x - 14, y - 15, 28, 6, "#e4d9bc"); for (var k = 0; k < 9; k++) rc(c, x - 12.6 + k * 3, y - 15, 1.4, 3.4, "#1a1412"); } },
  bett: function (c, x, y, m, q) { c.save(); c.translate(x, y - 4); if (q) c.rotate(Math.PI / 2); rc(c, -12, -17, 24, 33, "#5a4029"); rc(c, -10, -15, 20, 29, "#a69d86"); rc(c, -7, -14, 14, 7, "#d4ccb6"); rc(c, -11, -5, 22, 19, ["#5c5040", "#4a4a44", "#6a4a3a"][(m.nr || 0) % 3]); if (m.gewoelbt) ell(c, 0, 4, 7, 9, "rgba(255,255,255,0.12)"); rc(c, -11, -5, 22, 2, "rgba(255,255,255,0.14)"); c.restore(); },
  waage: function (c, x, y) { rc(c, x - 7, y - 4, 14, 5, "#6c6a6e"); rc(c, x - 1.4, y - 50, 2.8, 47, "#8a6c34"); lin(c, x - 20, y - 43, x + 20, y - 49, "#a8873c", 2.4); for (var s = -1; s <= 1; s += 2) { var a = x + s * 19, b = y - 46 - s * 3, t = b + 24; lin(c, a, b, a - 6, t, "#7d828d", 0.8); lin(c, a, b, a + 6, t, "#7d828d", 0.8); ell(c, a, t, 8, 3, "#a8873c"); } ell(c, x - 19, y - 21, 3.4, 2.8, "#4a4d55"); },
  kaefig: function (c, x, y, m) { rc(c, x - 12, y - 40, 24, 40, "rgba(8,8,10,0.75)"); if (m.voll) { ell(c, x, y - 9, 7, 8, "#6b6455"); kr(c, x, y - 20, 5, "#b9a58c"); rc(c, x - 2.6, y - 21, 1.6, 1.6, "#14100e"); rc(c, x + 1, y - 21, 1.6, 1.6, "#14100e"); } for (var i = 0; i < 6; i++) if (!m.offen || i === 0 || i === 5) rc(c, x - 12 + i * 4.5, y - 40, 1.4, 40, "#6a676e"); rc(c, x - 13, y - 42, 26, 3, "#4a474e"); rc(c, x - 13, y - 2, 26, 3, "#4a474e"); },
  presse: function (c, x, y) { ell(c, x, y - 4, 16, 7, "#3a2616"); rc(c, x - 15, y - 24, 30, 20, "#6a4627"); for (var i = 0; i < 7; i++) rc(c, x - 14 + i * 4.4, y - 24, 1.2, 20, "rgba(0,0,0,0.35)"); rc(c, x - 15, y - 20, 30, 2, "#6d727c"); rc(c, x - 15, y - 9, 30, 2, "#6d727c"); rc(c, x - 19, y - 58, 4, 58, "#5a3c22"); rc(c, x + 15, y - 58, 4, 58, "#5a3c22"); brett(c, x - 21, y - 60, 42, 6, "#5a3c22"); rc(c, x - 2, y - 66, 4, 43, "#8d929c"); lin(c, x - 14, y - 66, x + 14, y - 66, "#7a5432", 3); ell(c, x + 1, y + 6, 9, 3.4, "#4a070a"); },
  weinfass: function (c, x, y, m) { ell(c, x, y - 1, 13, 5, "rgba(0,0,0,0.5)"); poly(c, [x - 10, y - 32, x + 10, y - 32, x + 14, y - 16, x + 10, y, x - 10, y, x - 14, y - 16], ["#6e4a2a", "#5e3f24", "#7a5430"][(m.nr || 0) % 3]); ell(c, x, y - 32, 10, 4, "#4a3220"); rc(c, x - 12, y - 26, 24, 2.4, "#6d727c"); rc(c, x - 12, y - 8, 24, 2.4, "#6d727c"); rc(c, x - 1.4, y - 7, 2.8, 5, "#8a6238"); ell(c, x + 1, y + 3, 6, 2.2, "#4a070a"); },
  thron: function (c, x, y) { rc(c, x - 14, y - 4, 28, 6, "#5c5a5e"); rc(c, x - 12, y - 56, 24, 52, "#6c6a6e"); rc(c, x - 8, y - 50, 16, 34, "#5a1620"); rc(c, x - 12, y - 18, 24, 6, "#7a2430"); rc(c, x - 14, y - 26, 4, 22, "#7c7a7e"); rc(c, x + 10, y - 26, 4, 22, "#7c7a7e"); poly(c, [x - 12, y - 56, x - 8, y - 56, x - 10, y - 66], "#7c7a7e"); poly(c, [x + 8, y - 56, x + 12, y - 56, x + 10, y - 66], "#7c7a7e"); },
  glocke: function (c, x, y) { rc(c, x - 36, y - 74, 4, 74, "#4a3220"); rc(c, x + 32, y - 74, 4, 74, "#4a3220"); brett(c, x - 40, y - 78, 80, 6, "#4a3220"); var g = unholdVon(zustand), w = Math.sin(ANIM * 3.2) * 0.12 * (g && g.klang > 0 ? g.klang : 0.12); c.save(); c.translate(x, y - 72); c.rotate(w); poly(c, [-5, 0, 5, 0, 10, 10, 13, 26, 20, 36, -20, 36, -13, 26, -10, 10], "#8a6c34"); rc(c, -7, 6, 2.4, 26, "rgba(255,240,190,0.35)"); ell(c, 0, 36, 20, 5, "#3a2c14"); kr(c, 0, 40, 4, "#6d727c"); c.restore(); },
  knochenberg: function (c, x, y, m) { for (var i = 0; i < 16; i++) { var a = rausch(i, m.nr || 0, 1) * 6.28, q = rausch(i, m.nr || 0, 2) * 13; lin(c, x + Math.cos(a) * q - 4, y - 2 - (13 - q) * 0.7 + Math.sin(a) * q * 0.4, x + Math.cos(a) * q + 4, y - (13 - q) * 0.7 + Math.sin(a) * q * 0.4, i % 2 ? "#b9b093" : "#9a9178", 2.2); } for (var k = 0; k < 4; k++) { var u = x - 8 + k * 5.4, v = y - 6 - (k % 2) * 6; kr(c, u, v, 3.6, "#c6bd9f"); rc(c, u - 2, v - 0.6, 1.5, 1.8, "#0c0a0a"); rc(c, u + 0.6, v - 0.6, 1.5, 1.8, "#0c0a0a"); } },
  kirchenbank: function (c, x, y) { rc(c, x - 16, y - 22, 32, 12, "#553820"); rc(c, x - 16, y - 22, 32, 1.6, "rgba(255,230,190,0.2)"); rc(c, x - 16, y - 10, 32, 4, "#6a4627"); rc(c, x - 15, y - 6, 2.4, 7, "#3a2616"); rc(c, x + 12.6, y - 6, 2.4, 7, "#3a2616"); },
  pfandhaufen: function (c, x, y, m) { rc(c, x - 12, y - 12, 18, 12, "#6a4a2a"); rc(c, x - 12, y - 12, 18, 2, "#6d727c"); rc(c, x - 1, y - 7, 13, 8, "#54381f"); rc(c, x - 8, y - 19, 11, 7, "#7a5a34"); rc(c, x + 5, y - 14, 5, 7, "#c9a24a"); for (var i = 0; i < 7; i++) kr(c, x - 12 + rausch(i, m.nr || 0, 1) * 26, y + 2 + rausch(i, m.nr || 0, 2) * 5, 1.3, "#d9a93a"); }
};
var MOEBEL_FLACH = { grab: 1, bett: 1, sarg: 1, knochenberg: 1 };              // darueber geht man hinweg oder liegt darin: hinter den Figuren zeichnen
function tuchgestalt(c, x, y, f, dunkel) { poly(c, [x - 8, y, x - 6, y - 24, x - 4, y - 33, x + 4, y - 33, x + 6, y - 24, x + 8, y], f); kr(c, x, y - 36, 5, f); ell(c, x, y - 35, 2.4, 3.4, dunkel); for (var i = -1; i <= 1; i++) rc(c, x + i * 4 - 0.5, y - 26, 1, 24, dunkel); }
function moebelZeichnen(ctx, m, camX, camY) { var f = MOEBEL2D[m.art]; if (f) f(ctx, m.x * KACHEL - camX, m.y * KACHEL + 10 - camY, m, Math.abs(Math.sin(m.w || 0)) > 0.5); }

// Regal in einer Mauerkachel (ebene.regalFeld): Rueckwand, vier Boeden, Buchruecken
function regalZeichnen(ctx, sx, sy, gx, gy, vorn) {
  rc(ctx, sx, sy, KACHEL, KACHEL, "#2a1b10"); rc(ctx, sx, sy, KACHEL, vorn ? 7 : KACHEL, "#4e3520"); rc(ctx, sx, sy, KACHEL, 1.6, "rgba(255,230,190,0.2)"); if (!vorn) return;
  for (var r = 0; r < 3; r++) { var y = sy + 8 + r * 8; for (var i = 0; i < 8; i++) { var q = rausch(gx * 9 + i, gy * 5 + r, 6); if (q < 0.14) continue; rc(ctx, sx + 1.6 + i * 3.7, y + 6.6 - 4 - q * 2.4, 3, 4 + q * 2.4, ["#6a2a22", "#3f5a3a", "#7a6a3a", "#3a3f5a", "#5a3a22"][Math.floor(q * 997) % 5]); } rc(ctx, sx, y + 6.6, KACHEL, 1.4, "#6e4c2c"); }
}

// Tuerfluegel: zu = Bohlen quer im Rahmen, offen = an die Wand geschwenkt, kaputt = Bretter am Boden
function tuerfluegelZeichnen(ctx, sx, sy, info) {
  var t = info.tuer, K = KACHEL; if (!t) return;
  if (t.kaputt) { for (var i = 0; i < 5; i++) { ctx.save(); ctx.translate(sx + 6 + rausch(i, t.x, 1) * 20, sy + 6 + rausch(i, t.y, 2) * 20); ctx.rotate(rausch(i, 3, 3) * 6); rc(ctx, -8, -1.6, 16, 3.2, i % 2 ? "#6b4a2c" : "#4e3522"); ctx.restore(); } return; }
  var auf = t.auf || 0, f = t.eisen ? "#3a281a" : "#6b4a2c", e = t.eisen ? "#6a6d78" : "#35333a";
  ctx.save();
  if (info.nordSued) { ctx.translate(sx + 5, sy + 13); ctx.rotate(-auf * 1.45); rc(ctx, 0, -6, K - 10, 13, f); for (var k = 1; k < 5; k++) rc(ctx, k * (K - 10) / 5, -6, 0.9, 13, "rgba(0,0,0,0.4)"); rc(ctx, 0, -4, K - 11, 2.2, e); rc(ctx, 0, 3, K - 11, 2.2, e); kr(ctx, K - 14, 0.4, 1.7, "#a8873c"); }
  else { ctx.translate(sx + 13, sy + 5); ctx.rotate(auf * 1.45); rc(ctx, -3, 0, 7, K - 8, f); rc(ctx, -3, 4, 7, 2.2, e); rc(ctx, -3, K - 16, 7, 2.2, e); kr(ctx, 1, K - 12, 1.7, "#a8873c"); }
  ctx.restore();
}

// Blutflecken und Tote
function spurenZeichnen(ctx, e, camX, camY) {
  for (var i = 0; e.spuren && i < e.spuren.length; i++) { var s = e.spuren[i], x = s.x * KACHEL - camX, y = s.y * KACHEL - camY, r = s.s * 15; ell(ctx, x, y, r, r * 0.62, "rgba(64,8,10,0.6)"); ell(ctx, x + r * 0.6, y + r * 0.3, r * 0.4, r * 0.25, "rgba(64,8,10,0.55)"); ell(ctx, x - r * 0.7, y - r * 0.2, r * 0.24, r * 0.16, "rgba(64,8,10,0.55)"); }
}
var TOTENFARBE = { zombie: ["#5f5a4c", "#8b8a78"], skelett: ["#a39a80", "#c6bd9f"], leiche: ["#8a8270", "#a9a190"], knecht: ["#7d6a4a", "#c9a68a"] };
function leicheZeichnen(ctx, l, camX, camY) {
  var f = TOTENFARBE[l.art] || TOTENFARBE.leiche, x = l.x * KACHEL - camX, y = l.y * KACHEL - camY; ctx.save(); ctx.translate(x, y);
  if (l.pose === "kniet") { ell(ctx, 0, 2, 8, 4, "rgba(0,0,0,0.45)"); poly(ctx, [-7, 2, 7, 2, 5, -13, -5, -13], f[0]); lin(ctx, -4, -11, 0, -5, f[1], 2.4); lin(ctx, 4, -11, 0, -5, f[1], 2.4); kr(ctx, 0, -15.5, 4.2, f[1]); }
  else if (l.pose === "sitzt") { ell(ctx, 0, 2, 9, 4, "rgba(0,0,0,0.45)"); rc(ctx, -5, -14, 10, 13, f[0]); lin(ctx, -3, -2, -5, 6, "#4a3c2c", 4); lin(ctx, 3, -2, 5, 6, "#4a3c2c", 4); kr(ctx, 1, -18, 4.6, f[1]); rc(ctx, -4, -9, 6, 5, "#5a0a0c"); }
  else { ctx.rotate(l.pose === "bett" ? Math.PI / 2 : l.blick || 0); ell(ctx, 0, 1, 15, 6, "rgba(0,0,0,0.4)"); rc(ctx, -7, -4, 13, 8, f[0]); lin(ctx, -7, -2, -15, -4, f[0], 3.4); lin(ctx, -7, 2, -15, 4, f[0], 3.4); lin(ctx, 3, -4, -2, -9, f[1], 2.6); lin(ctx, 3, 4, 8, 9, f[1], 2.6); kr(ctx, 10, 0, 4.4, f[1]); if (l.art === "skelett") { rc(ctx, 10, -2, 1.6, 1.4, "#0c0a0a"); rc(ctx, 10, 1, 1.6, 1.4, "#0c0a0a"); } }
  ctx.restore();
}

// Fundstellen in den besonderen Raeumen: die meisten haengen an einem Moebelstueck und brauchen nur ein Glimmen
function ortFundZeichnen(ctx, f, camX, camY) {
  var x = f.x - camX, y = f.y - camY, g = f.gelesen;
  if (f.sorte === "pult") { rc(ctx, x - 1.4, y - 24, 2.8, 24, "#5a3c22"); poly(ctx, [x - 9, y - 22, x + 9, y - 22, x + 7, y - 30, x - 7, y - 30], "#7d5733"); poly(ctx, [x - 6, y - 23.4, x + 6, y - 23.4, x + 5, y - 29, x - 5, y - 29], "#dccb9e"); }
  else if (f.sorte === "stuhl") { MOEBEL2D.stuhl(ctx, x, y); ell(ctx, x + 13, y - 14, 4, 2, "#7a5636"); }
  else if (f.sorte === "schale") { rc(ctx, x - 1.6, y - 14, 3.2, 14, "#8a6c34"); ell(ctx, x, y - 15, 8, 3.4, "#a8873c"); for (var i = 0; i < 4; i++) kr(ctx, x - 4 + i * 2.6, y - 16, 1.3, "#ffd75a"); }
  else if (f.sorte === "sandalen") for (var k = 0; k < 6; k++) { ell(ctx, x - 13 + k * 5.4, y, 1.7, 3.6, "#6e4c2c"); ell(ctx, x - 11 + k * 5.4, y, 1.3, 3.4, "#5a3c22"); }
  else if (f.sorte === "ritzung") { rc(ctx, x - 11, y - 34, 22, 15, "#5c5650"); for (var r = 0; r < 3; r++) for (var q = 0; q < 6; q++) rc(ctx, x - 9 + q * 3.2, y - 32 + r * 4.4, 0.9, 3, "#d8d0bc"); }
  else if (f.sorte === "geld") for (var m = 0; m < 14; m++) ell(ctx, x + Math.cos(m * 2.4) * Math.sqrt(m) * 2.3, y + Math.sin(m * 2.4) * Math.sqrt(m) * 1.3, 2.4, 1.2, m % 3 ? "#d9a93a" : "#f0cf6a");
  else if (f.sorte === "stein" && !g) { ell(ctx, x, y - 2, 6, 4.4, "#7a7674"); ell(ctx, x - 1.4, y - 3.6, 3, 1.8, "#97938f"); }
  else if (f.sorte === "kreuzer" && !g) { ell(ctx, x, y, 11, 6, "rgba(20,40,52,0.7)"); for (var u = 0; u < 7; u++) ell(ctx, x + Math.cos(u * 2.4) * u * 1.1, y - 1 + Math.sin(u * 2.4) * u * 0.6, 2.2, 1.2, u % 2 ? "#d9a93a" : "#f0cf6a"); }
  else if (f.sorte === "zettel" && !g) { poly(ctx, [x - 6, y - 4, x + 5, y - 6, x + 7, y + 2, x - 4, y + 4], "#dccb9e"); for (var l = 0; l < 3; l++) lin(ctx, x - 4 + l * 0.6, y - 2 + l * 2, x + 4 + l * 0.6, y - 3.4 + l * 2, "#4a3420", 0.7); }
  else if (f.sorte === "deckenloch") { glut(ctx, x, y - 30, 40, "150,175,220", 0.16); for (var v = 0; v < 6; v++) ell(ctx, x - 9 + v * 3.6, y + (v % 2) * 3, 3.4, 2.2, v % 2 ? "#8a8480" : "#c8d0dc"); lin(ctx, x - 10, y + 2, x + 9, y - 3, "#5a3e26", 2.4); }
  if (!g) glut(ctx, x, y - 12, 15, "255,220,140", 0.16 + Math.sin(ANIM * 3 + f.x) * 0.05);
}

// ---- Haltungen: wer liegt, kniet, sitzt oder aus Stein ist (wache.js) ------------------------------------------------------------
function inHaltung(ctx, g, sx, sy, malen) {
  var idle = g.zustand === "idle", steigt = g.zustand === "steigt", h = steigt ? g.steigtVon : (idle ? g.haltung : null), p = steigt ? Math.max(0, Math.min(1, g.t / STEIGT_ZEIT)) : 1;
  if (!h || h === "steht" || h === "wandert" || h === "lauert") { malen(sx, sy); return; }
  if (h === "prozession") { malen(sx, sy); var kx = sx + Math.cos(g.blick) * 9, ky = sy - 15 + Math.sin(g.blick) * 4; kerzchen(ctx, kx, ky, 6, g.id); glut(ctx, kx, ky - 7, 46, "255,190,110", 0.28); return; }
  ctx.save();
  if (h === "liegt" || h === "schlaeft") { ctx.translate(sx, sy - 3); ctx.rotate(1.45 * p); malen(0, 14 * p); }
  else if (h === "statue") { rc(ctx, sx - 11, sy - 4, 22, 6, "#5c5a5e"); ctx.globalAlpha *= 0.92; malen(sx, sy - 4); ctx.globalAlpha = 0.5; ctx.fillStyle = "#77757b"; ctx.fillRect(sx - 9, sy - 36, 18, 32); }
  else { ctx.translate(sx, sy); ctx.scale(1, 1 - 0.28 * p); malen(0, h === "sitzt" ? -4 * p : 0); }            // kniet, frisst, sitzt
  ctx.restore();
}

// ---- Das eigene Spiegelbild ------------------------------------------------------------------------------------------------------
SPRITES.spiegelbild = { groesse: { b: 30, h: 46 }, anker: { ax: 0.5, ay: 1 }, zeichnen: function (ctx, sx, sy, g) {
  var sp = Object.assign({}, zustand.spieler, { x: g.x, y: g.y, blick: g.blick, geht: g.zustand === "jagd", schlagAktiv: g.zustand === "hieb" ? 0.1 : 0, dodgeT: 0, unverw: 0, sprung: null });
  ctx.save(); ctx.globalAlpha = 0.82; heldZeichnen(ctx, sx, sy, sp, zustand.spieler.held); ctx.restore(); glut(ctx, sx, sy - 18, 30, "150,190,230", 0.3);
} };

// ---- Die vier Unholde (unholde.js) ------------------------------------------------------------------------------------------------
var UNHOLD2D = {
  keller: function (c, x, y, g, cx, hieb, t) {
    var w = Math.sin(t * 4) * 1.6; rc(c, x - 12, y - 12, 9, 12, "#2a241f"); rc(c, x + 3, y - 12, 9, 12, "#2a241f"); ell(c, x, y - 28, 20, 18, "#8f7c70"); poly(c, [x - 15, y - 36, x + 15, y - 36, x + 18, y - 8, x - 18, y - 8], "#33211a");
    for (var i = 0; i < 6; i++) ell(c, x - 12 + rausch(i, 1, 6) * 24, y - 32 + rausch(i, 2, 6) * 20, 3.4, 2.6, "#4a0507"); ell(c, x + cx * 3, y - 49 + w * 0.3, 9, 10, "#2b1d17"); for (var s = -1; s <= 1; s += 2) kr(c, x + cx * 5 + s * 3.4, y - 50, 1.6, "#ffb060"); rc(c, x + cx * 5 - 4, y - 44, 8, 2.4, "#b8a878");
    var a = hieb >= 0 ? -2.3 + hieb * 3 : 0.5, hx = x + cx * 15, hy = y - 34, ex = hx + Math.cos(a) * 24 * (cx < 0 ? -1 : 1), ey = hy + Math.sin(a) * 24; lin(c, x + cx * 9, y - 37, hx, hy, "#8f7c70", 7); lin(c, hx, hy, ex, ey, "#7a5432", 3.4); c.save(); c.translate(ex, ey); c.rotate(a * (cx < 0 ? -1 : 1)); rc(c, -5, -9, 10, 18, "#6e4a2a"); rc(c, -5, -9, 10, 3, "#6d727c"); rc(c, -5, 6, 10, 3, "#6d727c"); c.restore(); kr(c, x - cx * 14, y - 28, 5, "#4a0e0b");
  },
  graeber: function (c, x, y, g, cx, hieb, t) {
    if (g.unten || g.zustand === "graebt") { var q = g.unten ? 1 : 1 - Math.max(0, g.t / 0.8); ell(c, x, y - 2, 15 * q + 4, 7 * q + 2, "#6a4c32"); for (var i = 0; i < 6; i++) kr(c, x + Math.cos(i * 2.1 + t * 9) * 12, y - 4 - Math.abs(Math.sin(t * 9 + i)) * 7, 2, "#54381f"); if (g.unten) return; y += q * 20; }
    poly(c, [x - 11, y, x + 11, y, x + 7, y - 34, x - 7, y - 34], "#2a2a2c"); lin(c, x - 6, y - 32, x - 13, y - 18, "#2a2a2c", 5); kr(c, x + cx * 2, y - 38, 5, "#a39a86"); rc(c, x + cx * 4 - 2.4, y - 39, 1.6, 1.6, "#0a0808"); rc(c, x + cx * 4 + 1, y - 39, 1.6, 1.6, "#0a0808"); ell(c, x, y - 42, 13, 3.4, "#17161a"); rc(c, x - 6, y - 50, 12, 8, "#17161a");
    var a = hieb >= 0 ? -2 + hieb * 2.7 : 0.9, hx = x + cx * 9, hy = y - 24, d = cx < 0 ? -1 : 1; lin(c, x + cx * 5, y - 31, hx, hy, "#2a2a2c", 5); lin(c, hx - Math.cos(a) * 12 * d, hy - Math.sin(a) * 12, hx + Math.cos(a) * 24 * d, hy + Math.sin(a) * 24, "#8a6238", 2.6); ell(c, hx + Math.cos(a) * 27 * d, hy + Math.sin(a) * 27, 5, 5, "#7d828d"); rc(c, x - 15, y - 18, 5, 7, "#ffcf7a"); glut(c, x - 13, y - 15, 40, "255,190,100", 0.45);
  },
  glocke: function (c, x, y, g, cx, hieb, t) {
    var taub = g.taubT > 0; rc(c, x - 11, y - 14, 8, 14, "#241f1b"); rc(c, x + 3, y - 14, 8, 14, "#241f1b"); poly(c, [x - 16, y - 12, x + 16, y - 12, x + 20, y - 44, x - 18, y - 46], "#2b2521"); ell(c, x - cx * 9, y - 46, 14, 11, "#2b2521"); rc(c, x - 15, y - 20, 30, 2.4, "#6e5434");
    kr(c, x + cx * 9, y - 50, 9, "#77716a"); rc(c, x + cx * 9 - 9, y - 55, 18, 5, "#a59a82"); rc(c, x + cx * 11 - 4, y - 51, 1.6, 7, "#4a0a0a"); rc(c, x + cx * 11 + 3, y - 51, 1.6, 6, "#4a0a0a"); ell(c, x + cx * 12, y - 44, 4.6, taub ? 4 : 2.4, "#0c0505");
    if (taub) { lin(c, x - 17, y - 42, x + cx * 9 - 9, y - 50, "#77716a", 6); lin(c, x + 17, y - 42, x + cx * 9 + 9, y - 50, "#77716a", 6); return; }
    var a = hieb >= 0 ? -2.2 + hieb * 3 : 0.8, d = cx < 0 ? -1 : 1, hx = x + cx * 21, hy = y - 32; lin(c, x + cx * 15, y - 42, hx, hy, "#77716a", 7); lin(c, hx, hy, hx + Math.cos(a) * 22 * d, hy + Math.sin(a) * 22, "#6d727c", 3.4); ell(c, hx + Math.cos(a) * 26 * d, hy + Math.sin(a) * 26, 6.4, 6.4, "#8a6c34");
  },
  abt: function (c, x, y, g, cx, hieb, t) {
    var sitzt = g.zustand === "idle", o = sitzt ? -8 : 0; y += o; poly(c, [x - 13, y - o, x + 13, y - o, x + 7, y - 36, x - 7, y - 36], "#3e1420"); rc(c, x - 2, y - 35, 4, 34, "#a8873c"); poly(c, [x - 9, y - 37, x + 9, y - 37, x + 12, y - 22, x - 12, y - 22], "#cfc6b0"); kr(c, x + cx, y - 42, 5.4, "#9aa08c"); rc(c, x + cx * 3 - 3, y - 43, 2, 2, "#8affb0"); rc(c, x + cx * 3 + 1, y - 43, 2, 2, "#8affb0"); poly(c, [x - 6, y - 46, x, y - 63, x + 6, y - 46], "#d8d0bc"); rc(c, x - 1, y - 58, 2, 11, "#a8873c"); rc(c, x - 5, y - 49, 10, 2, "#a8873c");
    var hoch = hieb >= 0 ? -6 : 0, sx = x + cx * 15; lin(c, x + cx * 6, y - 33, sx, y - 28 + hoch, "#3e1420", 5); rc(c, sx - 1.2, y - 62 + hoch, 2.4, 62, "#a8873c"); c.strokeStyle = "#a8873c"; c.lineWidth = 2.4; c.beginPath(); c.arc(sx + 3, y - 62 + hoch, 4.6, Math.PI, 5.6); c.stroke(); c.lineWidth = 1; glut(c, x, y - 28, 58, "110,255,170", 0.3 + (hieb >= 0 ? 0.3 : 0));
  }
};
SPRITES.unhold = { groesse: { b: 60, h: 70 }, anker: { ax: 0.5, ay: 1 }, zeichnen: function (ctx, sx, sy, g) {
  var a = (g.zustand === "ank" ? g.zielW : g.blick) || 0, hieb = g.zustand === "ank" ? 0.15 * (1 - Math.max(0, g.t / (g.ankZeit || 0.8))) : (g.zustand === "pause" ? 1 - Math.max(0, g.t / 0.4) * 0.4 : -1), tief = g.zustand === "muede" ? 5 : 0;
  if (!g.unten) schatten(ctx, sx, sy, 20); UNHOLD2D[g.uart](ctx, sx, sy + tief, g, Math.cos(a) >= 0 ? Math.max(0.35, Math.cos(a)) : Math.min(-0.35, Math.cos(a)), hieb, ANIM + g.id);
  if (g.trefferBlink > 0) glut(ctx, sx, sy - 26, 44, "255,255,255", 0.7); if (g.wut) glut(ctx, sx, sy - 26, 60, "255,60,40", 0.28);
} };

// Fass und Schreibfeder unter den Geschossen (kampf.js)
function ortGeschoss(ctx, p, camX, camY) {
  var x = p.x - camX, y = p.y - camY; if (p.fass) { ell(ctx, x, y, 13, 6, "rgba(0,0,0,0.45)"); ell(ctx, x, y - 9, 12, 10, "#6e4a2a"); var w = ANIM * 9; for (var i = 0; i < 3; i++) lin(ctx, x + Math.cos(w + i * 2.1) * 11, y - 9 + Math.sin(w + i * 2.1) * 9, x - Math.cos(w + i * 2.1) * 11, y - 9 - Math.sin(w + i * 2.1) * 9, "#4a3220", 1.6); return true; }
  if (p.feder) { ctx.save(); ctx.translate(x, y - 10); ctx.rotate(Math.atan2(p.vy, p.vx)); poly(ctx, [-11, 0, -4, -4, 5, 0, -4, 4], "#e8e4d6"); lin(ctx, -11, 0, 10, 0, "#8a7a5a", 1); ctx.restore(); glut(ctx, x, y - 10, 13, "120,255,170", 0.4); return true; }
  return false;
}
// Augen, die das Licht des Helden schon erwischt, bevor man sieht, wem sie gehoeren
function augenZeichnen(ctx, z, sp, camX, camY, LR) {
  for (var i = 0; i < z.gegner.length; i++) {
    var g = z.gegner[i], d = Math.hypot(g.x - sp.x, g.y - sp.y); if (g.tot || g.unten || g.art === "skelett" || g.art === "unhold" && g.uart === "glocke" || d < LR || d > LR * 1.85 || g.haltung === "statue" && g.zustand === "idle" || g.haltung === "schlaeft" && g.zustand === "idle" || !sichtbar(z.ebene, g.x, g.y, sp.x, sp.y)) continue;
    if (Math.sin(ANIM * 0.9 + g.id * 1.7) > 0.93) continue; var x = g.x - camX, y = g.y - camY - (g.haltung === "liegt" && g.zustand === "idle" ? 5 : 32), a = 0.75 * (1 - (d - LR) / (LR * 0.85)); ctx.globalAlpha = Math.max(0, a); kr(ctx, x - 2.6, y, 1.2, "#ffcf7a"); kr(ctx, x + 2.6, y, 1.2, "#ffcf7a"); ctx.globalAlpha = 1;
  }
}

// ---- Was man lesen kann (geschichte.js FUNDE): lose Blaetter, ein Brett an einem Pfosten ----------------------------------------------
function leseSchein(ctx, sx, sy, f) { if (!(f && f.gelesen)) glut(ctx, sx, sy - 8, 30, "255,220,140", 0.3 + Math.sin(ANIM * 3) * 0.1); }
SPRITES.zettel = { groesse: { b: 20, h: 14 }, anker: { ax: 0.5, ay: 1 }, zeichnen: function (ctx, sx, sy, f) {
  schatten(ctx, sx, sy, 8); leseSchein(ctx, sx, sy, f); var c = f && f.gelesen ? "#7a7058" : "#dfd2aa";
  poly(ctx, [sx - 9, sy - 2, sx - 1, sy + 1, sx + 2, sy - 8, sx - 6, sy - 11], c); poly(ctx, [sx - 2, sy + 1, sx + 7, sy - 1, sx + 6, sy - 11, sx - 3, sy - 9], c);
  for (var i = 0; i < 4; i++) lin(ctx, sx - 0.5, sy - 7 + i * 2, sx + 4.5, sy - 8 + i * 2, "rgba(60,40,20,0.65)", 0.8); kr(ctx, sx + 5, sy - 1, 1.6, "#a02420");
} };
SPRITES.schild = { groesse: { b: 22, h: 24 }, anker: { ax: 0.5, ay: 1 }, zeichnen: function (ctx, sx, sy, f) {
  schatten(ctx, sx, sy, 8); leseSchein(ctx, sx, sy - 6, f); rc(ctx, sx - 1.5, sy - 12, 3, 12, "#4a3420"); rc(ctx, sx - 11, sy - 25, 22, 14, "#6f4d2e"); rc(ctx, sx - 8.5, sy - 23, 17, 10, f && f.gelesen ? "#7a7058" : "#dfd2aa");
  for (var i = 0; i < 4; i++) lin(ctx, sx - 6.5, sy - 21 + i * 2.1, sx + 5 - (i % 2) * 3, sy - 21 + i * 2.1, "rgba(60,40,20,0.7)", 0.8);
} };
