// hallenbild.js — klassische 2D-Ansicht der Hallen (hallen.js), der besonderen Gaenge und der Raeume mit Folgen (orte2.js).
// Nur Canvas-Formen, nutzt die Hilfen aus ortebild.js und sprites.js. Die 3D-Ansicht steht in gl_moebel2.js und gl_welt.js.

function knochenstab(c, x0, y0, x1, y1, d) { lin(c, x0, y0, x1, y1, "#c2b999", d || 1.6); kr(c, x0, y0, (d || 1.6) * 0.9, "#d2c9aa"); kr(c, x1, y1, (d || 1.6) * 0.9, "#d2c9aa"); }
function schaedelchen(c, x, y, r) { kr(c, x, y, r, "#c6bd9f"); rc(c, x - r * 0.62, y - r * 0.2, r * 0.45, r * 0.5, "#0c0a0a"); rc(c, x + r * 0.16, y - r * 0.2, r * 0.45, r * 0.5, "#0c0a0a"); }

Object.assign(MOEBEL2D, {
  lesetisch: function (c, x, y, m) {
    rc(c, x - 16, y - 20, 32, 14, "#5e3d22"); rc(c, x - 16, y - 20, 32, 1.6, "rgba(255,230,190,0.2)"); rc(c, x - 16, y - 6, 32, 5, "#3f2a19"); var s = m.sued ? -3 : 1;
    poly(c, [x - 10, y - 13 + s, x - 2, y - 14 + s, x - 2, y - 7 + s, x - 10, y - 8 + s], "#e4d6ae"); poly(c, [x + 6, y - 13 + s, x - 2, y - 14 + s, x - 2, y - 7 + s, x + 6, y - 8 + s], "#dccb9e"); for (var i = 0; i < 3; i++) { rc(c, x - 9, y - 12 + i * 1.6 + s, 5.4, 0.6, "#6a5232"); rc(c, x - 0.4, y - 12 + i * 1.6 + s, 5.2, 0.6, "#6a5232"); }
    if (m.nr % 2) { kerzchen(c, x + 12, y - 12, 6, m.nr); glut(c, x + 12, y - 19, 34, "255,190,110", 0.24); } if (m.nr % 3 === 0) for (var k = 0; k < 3; k++) rc(c, x - 15 + k, y - 20 - k * 2.4, 7, 2.2, ["#64521f", "#3d3264", "#6e2f22"][k]);
  },
  grossesbuch: function (c, x, y) {
    rc(c, x - 14, y - 6, 28, 8, "#6c6a6e"); rc(c, x - 9, y - 22, 18, 17, "#5c5a5e"); poly(c, [x - 27, y - 20, x + 27, y - 20, x + 24, y - 40, x - 24, y - 40], "#3a1416"); poly(c, [x - 25, y - 21, x, y - 19, x, y - 37, x - 22, y - 38], "#e4d6ae"); poly(c, [x + 25, y - 21, x, y - 19, x, y - 37, x + 22, y - 38], "#dccb9e");
    for (var i = 0; i < 6; i++) { rc(c, x - 20, y - 35 + i * 2.4, 16 - (i % 3) * 2, 0.8, "#6a5232"); rc(c, x + 4, y - 35 + i * 2.4, 15 - (i % 2) * 3, 0.8, "#6a5232"); } for (var s = -1; s <= 1; s += 2) { rc(c, x + s * 32 - 1, y - 30, 2, 26, "#a88440"); kerzchen(c, x + s * 32, y - 30, 7, s); } glut(c, x, y - 34, 74, "255,195,120", 0.3);
  },
  schaedelsaeule: function (c, x, y, m) { rc(c, x - 14, y - 5, 28, 7, "#6c6a6e"); rc(c, x - 10, y - 58, 20, 54, "#241f22"); for (var r = 0; r < 8; r++) for (var i = 0; i < 4; i++) schaedelchen(c, x - 9 + i * 6 + (r % 2) * 2 - 1, y - 8 - r * 6.6, 3.1); rc(c, x - 14, y - 64, 28, 6, "#7c7a7e"); },
  luster: function (c, x, y, m) {
    if (m.unten) { ell(c, x, y - 2, 34, 17, "rgba(64,8,10,0.5)"); for (var i = 0; i < 22; i++) { var a = rausch(i, 1, 95) * 6.28, q = 6 + rausch(i, 2, 95) * 26; knochenstab(c, x + Math.cos(a) * q, y - 4 + Math.sin(a) * q * 0.55, x + Math.cos(a + 0.6) * (q + 8), y - 4 + Math.sin(a + 0.6) * (q + 7) * 0.55); } for (var k = 0; k < 8; k++) schaedelchen(c, x + Math.cos(k * 0.8) * 23, y - 5 + Math.sin(k * 0.8) * 13, 3.6); return; }
    var fall = m.faelltT > 0 ? Math.pow(1 - m.faelltT / 0.62, 2) * 52 : 0, w = Math.sin(ANIM * 0.8) * 1.6, by = y - 66 + fall; if (!fall) lin(c, x, y - 128, x + w, by - 14, "#a08a5c", 1.6); ell(c, x, y - 2, 28, 12, "rgba(0,0,0,0.28)"); x += w;
    for (var n = 0; n < 12; n++) { var p = n / 12 * 6.283, o = (n + 1) / 12 * 6.283; knochenstab(c, x + Math.cos(p) * 27, by + Math.sin(p) * 11, x + Math.cos(o) * 27, by + Math.sin(o) * 11, 1.8); if (n % 2 === 0) { knochenstab(c, x, by - 14, x + Math.cos(p) * 27, by + Math.sin(p) * 11, 1.2); schaedelchen(c, x + Math.cos(p) * 27, by - 2 + Math.sin(p) * 11, 3.2); if (!fall) flamme(c, x + Math.cos(p) * 27, by - 7 + Math.sin(p) * 11, 2, n); } } if (!fall) glut(c, x, by, 120, "255,185,100", 0.32);
  },
  seilhaken: function (c, x, y, m) { rc(c, x - 4, y - 36, 8, 5, "#6d727c"); if (m.los) { lin(c, x, y - 32, x + 2, y - 8, "#a08a5c", 1.8); return; } for (var i = 0; i < 4; i++) lin(c, x - 4, y - 31 + i * 2, x + 4, y - 30 + i * 2, "#a08a5c", 1.8); lin(c, x, y - 34, x, y - 62, "#a08a5c", 1.8); lin(c, x + 3, y - 24, x + 5, y - 12, "#a08a5c", 1.4); },
  kreuzgarten: function (c, x, y, m) {
    var b = m.b * KACHEL / 2, h = m.h * KACHEL / 2, y0 = y - 10; rc(c, x - b, y0 - h, b * 2, h * 2, "#aebbd0"); for (var i = 0; i < 26; i++) ell(c, x - b + 8 + rausch(i, 1, 98) * (b * 2 - 16), y0 - h + 8 + rausch(i, 2, 98) * (h * 2 - 16), 9, 4, i % 2 ? "rgba(255,255,255,0.3)" : "rgba(90,110,150,0.18)");
    glut(c, x, y0, b * 1.7, "190,215,255", 0.3); lin(c, x, y0 + 6, x + 3, y0 - 28, "#3a3230", 6); for (var k = 0; k < 7; k++) { var w = -0.4 - k * 0.4, ex = x + 3 + Math.cos(w) * 24, ey = y0 - 28 + Math.sin(w) * 17; lin(c, x + 3, y0 - 24, ex, ey, "#3a3230", 2.4); lin(c, ex, ey, ex + Math.cos(w + 0.5) * 11, ey + Math.sin(w + 0.5) * 10, "#3a3230", 1.4); rc(c, ex - 1, ey + 2, 2.6, 3.4, "#c9a24a"); }
    ell(c, x + b - 24, y0 + 4, 7, 4.6, "#7a5a34"); for (var j = 0; j < 5; j++) { var f = (ANIM * 0.3 + j * 0.2) % 1; rc(c, x - b + 14 + rausch(j, 3, 98) * (b * 2 - 28), y0 - h - 20 + f * h * 2, 1.6, 1.6, "rgba(255,255,255,0.8)"); }
    c.strokeStyle = "#7d7a80"; c.lineWidth = 6; c.strokeRect(x - b + 3, y0 - h + 3, b * 2 - 6, h * 2 - 6); c.lineWidth = 1; for (var s = 0; s <= m.b; s++) for (var u = -1; u <= 1; u += 2) { var sx = x - b + s * KACHEL, sy = y0 + u * (h - 3); rc(c, sx - 2.5, sy - 26, 5, 27, "#9a979c"); rc(c, sx - 4, sy - 29, 8, 4, "#b0adb2"); } for (var v = 1; v < m.h; v++) for (var t = -1; t <= 1; t += 2) { var tx = x + t * (b - 3), ty = y0 - h + v * KACHEL; rc(c, tx - 2.5, ty - 26, 5, 27, "#9a979c"); rc(c, tx - 4, ty - 29, 8, 4, "#b0adb2"); }
  },
  haengekette: function (c, x, y, m) { var l = 30 + (m.nr % 3) * 9; for (var i = 0; i < 16; i++) ell(c, x + (i % 2 ? 0.6 : -0.6), y - 90 + l - i * 4 + 26, i % 2 ? 1.4 : 2.2, 2.4, "#7d828d"); if (m.nr % 4 === 0) poly(c, [x - 8, y - 52 + l, x + 8, y - 52 + l, x + 2, y - 66 + l, x - 2, y - 66 + l], "#6d727c"); else if (m.nr % 4 === 1) rc(c, x - 7, y - 64 + l, 14, 15, "#7a5a34"); else if (m.nr % 4 === 2) ell(c, x, y - 58 + l, 7, 6, "#6a4627"); else ell(c, x, y - 58 + l, 5, 7, "#8a7f62"); },
  bildnis: function (c, x, y, m) {
    rc(c, x - 11, y - 50, 22, 30, "#1c1410"); rc(c, x - 9, y - 48, 18, 26, m.leer ? "#0c0a0a" : (m.du ? "#2a2a34" : ["#2c2018", "#1e2620", "#2a1c22"][(m.nr || 0) % 3])); rc(c, x - 5, y - 18, 10, 2.4, "#a8873c"); if (m.leer) return;
    if (m.du) { rc(c, x - 8, y - 31, 16, 8, "#5a4a3c"); kr(c, x - 1, y - 37, 2, "#5a4632"); rc(c, x - 3.4, y - 35, 5, 8, "#7a2a2a"); rc(c, x - 3, y - 46, 5, 5, "#c8b890"); kr(c, x + 5, y - 39, 2.6, "#0a090c"); rc(c, x + 2, y - 37, 6, 11, "#0a090c"); return; }
    ell(c, x, y - 26, 7.4, 5.4, "#0e0c0e"); ell(c, x, y - 37, 3.6, 4.8, "#b89a7c"); ell(c, x, y - 41, 3.8, 2.2, ["#8a8478", "#4a4038", "#c8c2b4"][(m.nr || 0) % 3]); rc(c, x - 2, y - 38, 1, 1, "#f0e8d0"); rc(c, x + 1, y - 38, 1, 1, "#f0e8d0");
  },
  brunnen: function (c, x, y, m) { ell(c, x, y - 3, 18, 9, "#4c4a50"); rc(c, x - 18, y - 17, 36, 14, "#5c5a60"); for (var i = 0; i < 5; i++) rc(c, x - 17 + i * 7, y - 16 + (i % 2) * 6, 6, 5, "rgba(0,0,0,0.25)"); ell(c, x, y - 17, 18, 9, "#7c7a80"); if (m.zu) { ell(c, x, y - 19, 17, 8.4, "#54381f"); rc(c, x - 16, y - 21, 32, 3, "#6d727c"); return; } ell(c, x, y - 17, 13, 6.2, "#020203"); poly(c, [x + 17, y + 3, x + 25, y - 1, x + 21, y - 19, x + 14, y - 14], "#54381f"); },
  glockenseil: function (c, x, y, m) { var w = Math.sin(ANIM * (m.zieht > 0 ? 5 : 0.9)) * (m.zieht > 0 ? 5 : 1.6); lin(c, x, y - 92, x + w, y - 20, "#a08a5c", 2.4); ell(c, x + w, y - 26, 2.6, 5, "#7a2a24"); lin(c, x + w, y - 20, x + w * 1.1, y - 13, "#8a7448", 3.4); }
});
MOEBEL_FLACH.kreuzgarten = 0;

// ---- Boden, der anders ist: Abgrund, Wasser im Gang, Kerzen an der Wand ---------------------------------------------------------------
function abgrundZeichnen(c, sx, sy, e, gx, gy) {
  rc(c, sx, sy, KACHEL, KACHEL, "#030204"); if (kachelAn(e, gx, gy - 1) !== ABGRUND) { rc(c, sx, sy, KACHEL, 13, "#1c1718"); rc(c, sx, sy, KACHEL, 2, "#3a3230"); for (var i = 0; i < 4; i++) rc(c, sx + i * 8 + (gx % 2) * 3, sy + 4 + (i % 2) * 4, 6, 3, "rgba(80,68,62,0.35)"); rc(c, sx, sy + 13, KACHEL, 6, "rgba(28,23,24,0.45)"); }
  if (kachelAn(e, gx - 1, gy) !== ABGRUND) rc(c, sx, sy, 3, KACHEL, "#241d1c"); if (kachelAn(e, gx + 1, gy) !== ABGRUND) rc(c, sx + KACHEL - 3, sy, 3, KACHEL, "#241d1c");
}
function gaengeZeichnen(ctx, z, e, camX, camY) {
  (e.gaenge || []).forEach(function (g) {
    if (g.nass) { for (var k in g.nass) { var gx = k % RASTER, gy = Math.floor(k / RASTER), sx = gx * KACHEL - camX, sy = gy * KACHEL - camY; rc(ctx, sx, sy, KACHEL, KACHEL, "rgba(14,30,38,0.72)"); for (var i = 0; i < 3; i++) lin(ctx, sx + 3 + rausch(gx, gy, i) * 14, sy + 6 + i * 9, sx + 14 + rausch(gx, gy, i) * 14, sy + 6 + i * 9 + Math.sin(ANIM * 1.4 + i + gx) * 1.4, "rgba(150,190,205,0.2)", 1); }
      (g.ringe || []).forEach(function (q) { ctx.strokeStyle = "rgba(170,210,225," + Math.max(0, 0.5 - q.t * 0.36) + ")"; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.ellipse(q.x - camX, q.y - camY, 4 + q.t * 17, 2.4 + q.t * 10, 0, 0, TAU); ctx.stroke(); }); }
    (g.kerzen || []).forEach(function (q, i) { var x = q.x * KACHEL - camX, y = q.y * KACHEL - camY; rc(ctx, x - 1.2, y - 12, 2.4, 9, "#e6dcc0"); rc(ctx, x - 3, y - 3, 6, 1.6, "#6d727c"); if (q.an) { flamme(ctx, x, y - 12, 2, i); glut(ctx, x, y - 13, 40, "255,190,110", 0.22); } else if (q.rauch > 0) { q.rauch -= 0.012; ell(ctx, x + Math.sin(ANIM * 3 + i) * 2, y - 16 - (1 - q.rauch) * 14, 2 + (1 - q.rauch) * 3, 3, "rgba(150,150,160," + q.rauch * 0.35 + ")"); } });
  });
}
// Der Mann im grauen Mantel (orte2.js): lang, schmal, Hut
function mantelZeichnen(ctx, m, camX, camY) {
  var x = m.x - camX, y = m.y - camY + (m.nickt > 0 ? Math.sin((1.1 - m.nickt) / 1.1 * 3.14) * 1.6 : 0); schatten(ctx, x, m.y - camY, 11); poly(ctx, [x - 8, m.y - camY, x + 8, m.y - camY, x + 5, y - 36, x - 5, y - 36], "#62646c"); lin(ctx, x - 5, y - 33, x - 8, y - 16, "#6a6c74", 4); lin(ctx, x + 5, y - 33, x + 8, y - 16, "#6a6c74", 4); rc(ctx, x - 0.6, y - 34, 1.2, 28, "#4a4c54"); kr(ctx, x, y - 40, 4.4, "#0a0a0c"); ell(ctx, x, y - 43, 9, 2.6, "#3c3e46"); rc(ctx, x - 4.6, y - 51, 9.2, 8, "#3c3e46");
}
