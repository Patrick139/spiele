// dorfgrafik2.js — klassische Ansicht: was jenseits des Flusses steht (Bruecke, Kessel, Kraeutergestell, Boot, Fuhrwerk, Bildstock), Afra,
// ihre Ziege und die Spuren im Schnee. Gegenstueck in 3D: gl_karte.js (ufer, huette, kessel ...), gl_figuren3.js.
// Kein Modul; globale Funktionen. Nutzt sprites.js (rc, lin, kr, ell, poly), gebaeude.js (lichtMerken, rauch), dorf.js, dorfleben.js.

function brueckeZeichnen(ctx, camX, camY) {
  var y0 = BRUECKE.y * KACHEL - camY, y1 = (BRUECKE.y + BRUECKE.h) * KACHEL - camY, a = (flussX(BRUECKE.y + 1) - 0.7) * KACHEL - camX, e = (flussX(BRUECKE.y + 1) + flussB(BRUECKE.y + 1) + 0.7) * KACHEL - camX;
  rc(ctx, a, y0, e - a, y1 - y0, "#3c2c20"); for (var x = a, i = 0; x < e; x += 8, i++) rc(ctx, x + 0.6, y0 - 1 + rausch(i, 3, 96) * 2, 6.8, y1 - y0 + 1, rgb([112, 86, 62], (rausch(i, 4, 96) - 0.5) * 26));
  [y0, y1].forEach(function (y) { lin(ctx, a, y - 14, e, y - 14, "#5a4430", 2.4); lin(ctx, a, y - 15.4, e, y - 15.4, "#dfe6f0", 1.4); for (var k = 0; k <= 5; k++) rc(ctx, a + (e - a) * k / 5 - 2, y - 18, 4, 18, "#4a3626"); });
  [[a - 3, y0], [e + 3, y1]].forEach(function (p) { rc(ctx, p[0] - 1.5, p[1] - 38, 3, 38, "#4a3626"); rc(ctx, p[0] - 3.5, p[1] - 45, 7, 8, "#ffd890"); lichtMerken(p[0], p[1] - 40, 90, "255,190,110", 0.5); });
}
function kesselZeichnen(ctx, ignoriert, camX, camY) {
  var x = 61.9 * KACHEL - camX, y = 36.9 * KACHEL - camY; schatten(ctx, x, y + 2, 18); [[-15, 4], [15, 4], [0, -4]].forEach(function (p) { lin(ctx, x + p[0], y + p[1], x, y - 44, "#5a4430", 2.4); }); lin(ctx, x, y - 42, x, y - 24, "#26242a", 1);
  flamme(ctx, x - 4, y + 1, 5, 1); flamme(ctx, x + 5, y + 1, 4, 5); ell(ctx, x, y - 14, 11, 9, "#26242a"); ell(ctx, x, y - 21, 9, 3, "#5a6a34"); lichtMerken(x, y - 8, 130 + Math.sin(ANIM * 9) * 6, "255,160,80", 0.55);
}
function gestellZeichnen(ctx, ignoriert, camX, camY) {
  var x = 68.9 * KACHEL - camX, y = 37.2 * KACHEL - camY; [0, 42].forEach(function (q) { lin(ctx, x + q, y, x + q, y - 36, "#5a4430", 2.4); }); [-34, -20].forEach(function (h, j) { lin(ctx, x - 3, y + h, x + 45, y + h, "#6a5238", 1.6); for (var i = 0; i < 5; i++) poly(ctx, [x + 2 + i * 9, y + h + 11, x + 8 + i * 9, y + h + 11, x + 5 + i * 9, y + h], ["#5c703e", "#8e8446", "#70527a", "#80603e"][(i + j) % 4]); });
}
function fuhrwerkZeichnen(ctx, ignoriert, camX, camY) {
  var x = WAGEN.x * KACHEL - camX, y = WAGEN.y * KACHEL - camY + 14; ell(ctx, x, y + 2, 52, 10, "rgba(210,220,236,0.8)"); lin(ctx, x - 40, y - 12, x - 84, y - 2, "#5a4430", 3); rc(ctx, x - 40, y - 22, 80, 12, "#6a4e36"); [-24, 26].forEach(function (q) { ctx.strokeStyle = "#4a3626"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x + q, y - 8, 11, 0, TAU); ctx.stroke(); ctx.lineWidth = 1; lin(ctx, x + q - 9, y - 8, x + q + 9, y - 8, "#4a3626", 1.6); lin(ctx, x + q, y - 17, x + q, y + 1, "#4a3626", 1.6); });
  poly(ctx, [x - 30, y - 22, x - 26, y - 44, x + 4, y - 52, x + 32, y - 44, x + 36, y - 22], "#8a836e"); poly(ctx, [x - 30, y - 22, x - 26, y - 44, x - 8, y - 49, x - 14, y - 30, x - 10, y - 22], "#1a1410"); kr(ctx, x - 20, y - 27, 5, "#7a5a3a"); poly(ctx, [x - 8, y - 49, x + 4, y - 52, x + 32, y - 44, x + 28, y - 41, x + 4, y - 47], "rgba(226,232,242,0.9)"); ell(ctx, x - 10, y + 3, 26, 5, "#d6dfec"); ell(ctx, x + 28, y + 4, 20, 5, "#dfe6f0");
}
function marterlZeichnen(ctx, ignoriert, camX, camY) { var x = 60.4 * KACHEL - camX, y = 28.6 * KACHEL - camY; schatten(ctx, x, y, 9); rc(ctx, x - 4, y - 32, 8, 32, "#8a867e"); rc(ctx, x - 7, y - 46, 14, 15, "#9a958c"); rc(ctx, x - 4, y - 43, 8, 10, "#1a120c"); poly(ctx, [x - 10, y - 46, x + 10, y - 46, x, y - 55], "#6a5650"); flamme(ctx, x + 1, y - 33, 2, 2); lichtMerken(x, y - 36, 55, "255,190,110", 0.4); }
function bootZeichnen(ctx, ignoriert, camX, camY) { var x = 51.9 * KACHEL - camX, y = 39.4 * KACHEL - camY; ell(ctx, x, y - 4, 13, 34, "#5a4430"); ell(ctx, x, y - 6, 9, 28, "#2e2118"); rc(ctx, x - 9, y - 16, 18, 4, "#6a5238"); rc(ctx, x - 9, y + 4, 18, 4, "#6a5238"); }
function ostZeichnen(ctx, ents, camX, camY, sb, sh) {
  if (camX + sb < 48 * KACHEL) return;
  [[36.9, kesselZeichnen], [37.2, gestellZeichnen], [WAGEN.y + 0.6, fuhrwerkZeichnen], [28.6, marterlZeichnen], [38.6, bootZeichnen]].forEach(function (q) { ents.push({ y: q[0] * KACHEL, f: q[1], a: null }); });
}

// Stiefelabdruecke und der Strich daneben (dorfleben.js SPUR)
function trittspurenZeichnen(ctx, camX, camY) {
  if (!spurenDa()) return;
  SPUR_TRITTE.forEach(function (t) { var x = t[0] * KACHEL - camX, y = t[1] * KACHEL - camY; if (x < -20 || y < -20 || x > 1200 || y > 900) return; ctx.save(); ctx.translate(x, y); ctx.rotate(t[2]); ell(ctx, 1.5, 0, 4.4, 2.3, "rgba(58,68,92,0.75)"); ell(ctx, -4, 0, 2.2, 1.8, "rgba(58,68,92,0.75)"); ctx.restore(); if (t[3]) lin(ctx, x + t[3] * KACHEL, y + t[4] * KACHEL, x + t[5] * KACHEL, y + t[6] * KACHEL, "rgba(58,68,92,0.5)", 1.4); });
}
function afraZeichnen(ctx, sx, sy) {                       // hochgewachsen, graue Haare offen, gruenes Tuch, Pfeife
  poly(ctx, [sx - 6, sy - 27, sx + 6, sy - 27, sx + 10, sy - 1, sx - 10, sy - 1], "#4a4238"); poly(ctx, [sx - 9, sy - 27, sx + 9, sy - 27, sx + 7, sy - 15, sx, sy - 10, sx - 7, sy - 15], "#4c6040"); kr(ctx, sx, sy - 33, 7.4, "#b8b2a8"); rc(ctx, sx - 7, sy - 33, 3.4, 13, "#b8b2a8"); rc(ctx, sx + 3.6, sy - 33, 3.4, 13, "#b8b2a8"); kr(ctx, sx, sy - 32, 5, "#c89a74");
  rc(ctx, sx - 2.4, sy - 33, 1.7, 1.7, "#1d1814"); rc(ctx, sx + 0.8, sy - 33, 1.7, 1.7, "#1d1814"); lin(ctx, sx + 2, sy - 29, sx + 8, sy - 27, "#3a2a1c", 1.4); rc(ctx, sx + 7, sy - 30, 3, 3, "#3a2a1c"); kr(ctx, sx - 8, sy - 16, 2.4, "#c89a74"); kr(ctx, sx + 8, sy - 17, 2.4, "#c89a74"); lin(ctx, sx - 9, sy - 15, sx - 13, sy - 5, "#5c703e", 3);
}
function ziegeZeichnen(ctx, sx, sy) {
  schatten(ctx, sx, sy, 12); [-7, -3, 4, 8].forEach(function (q) { rc(ctx, sx + q, sy - 8, 2.2, 8, "#3a342e"); }); ell(ctx, sx, sy - 12, 11, 6, "#5a5048"); ell(ctx, sx - 11, sy - 18, 4.4, 3.4, "#5a5048"); poly(ctx, [sx - 14, sy - 17, sx - 10, sy - 16, sx - 13, sy - 11], "#c8c0b0"); lin(ctx, sx - 10, sy - 21, sx - 5, sy - 27, "#8a7a5c", 1.8); lin(ctx, sx - 12, sy - 21, sx - 9, sy - 28, "#8a7a5c", 1.8); rc(ctx, sx - 13, sy - 19, 1.8, 1.2, "#e8c83a"); lin(ctx, sx + 10, sy - 14, sx + 13, sy - 17, "#3a342e", 2);
}
