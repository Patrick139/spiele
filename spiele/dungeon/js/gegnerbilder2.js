// gegnerbilder2.js — klassische 2D-Ansicht: die Dienerschaft des Pfandherrn (gegner3.js), ihre Ankuendigungen, Feuer, Pechtoepfe,
// Kreuzer und die Fundstuecke der Nebenaufgaben (aufgaben.js). Nur Canvas-Formen. Die 3D-Ansicht steht in gl_figuren.js / gl_welt.js.
// Nutzt sprites.js (ell, kr, rc, lin, poly, glut, schatten, SPRITES, ANIM, TAU).

// Bocksbeine, Fell, Hoerner: gemeinsamer Leib von Bocksknecht und Pechbock
function bockLeib(ctx, sx, sy, g, fell, dunkel, horn) {
  var t = ANIM + g.id * 1.3, a = (g.zustand === "ank" && !g.nah ? g.zielW : g.blick) || 0, cx = Math.cos(a), blink = g.trefferBlink > 0;
  var lauf = g.zustand === "jagd" ? 1 : 0.2, l = Math.sin(t * 9) * 3 * lauf, duck = g.zustand === "ank" && !g.nah ? 6 : 0, hoch = -(g.hoehe || 0) * 0.9;
  var f = blink ? "#ffffff" : fell, d = blink ? "#f0f0f0" : dunkel, y = sy + hoch;
  schatten(ctx, sx, sy, 12 - (g.hoehe || 0) * 0.12);
  for (var s = -1; s <= 1; s += 2) {                                                             // Beine: Knie nach hinten, Hufe
    var bx = sx + s * 4, fuss = s * l * 0.6;
    lin(ctx, bx, y - 15 + duck, bx - cx * 5, y - 8 + duck * 0.5, d, 5); lin(ctx, bx - cx * 5, y - 8 + duck * 0.5, bx + fuss, y - 2, d, 3); rc(ctx, bx + fuss - 2, y - 3, 4, 3, "#17120e");
  }
  poly(ctx, [sx - 8, y - 14 + duck, sx + 8, y - 14 + duck, sx + 10 + cx * 3, y - 30 + duck, sx - 10 + cx * 3, y - 30 + duck], f);      // Rumpf, nach vorn geneigt
  for (var z = 0; z < 5; z++) poly(ctx, [sx - 8 + z * 4, y - 14 + duck, sx - 4 + z * 4, y - 14 + duck, sx - 6 + z * 4, y - 9 + duck], d);    // Zotteln
  var kx = sx + cx * 9, ky = y - 34 + duck;
  ell(ctx, kx, ky, 5.4, 6, f); ell(ctx, kx + cx * 5, ky + 2.6, 4.2, 3.2, f); poly(ctx, [kx + cx * 5 - 2, ky + 5, kx + cx * 5 + 2, ky + 5, kx + cx * 5, ky + 11], d);   // Kopf, Schnauze, Bart
  for (var h = -1; h <= 1; h += 2) { ctx.strokeStyle = horn; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(kx + h * 2.6, ky - 4); ctx.quadraticCurveTo(kx + h * 7 - cx * 6, ky - 15, kx + h * 6 - cx * 13, ky - 9); ctx.stroke(); ctx.lineWidth = 1; }
  kr(ctx, kx + cx * 2.6, ky - 1, 1.5, "#ffb23a"); glut(ctx, kx + cx * 2.6, ky - 1, 9, "255,150,40", 0.35);
  return { x: sx, y: y + duck, cx: cx, cy: Math.sin(a), a: a };
}
SPRITES.bock = {
  groesse: { b: 34, h: 46 }, anker: { ax: 0.5, ay: 1 },
  zeichnen: function (ctx, sx, sy, g) {
    var q = bockLeib(ctx, sx, sy, g, "#6a5036", "#46321f", "#cfc4a4"), aus = g.zustand === "ank" || g.zustand === "sprung", w = q.a + (aus ? -1.4 : (g.zustand === "hieb" ? 0.6 : 0.2));
    var hx = q.x + q.cx * 12, hy = q.y - 24, ex = hx + Math.cos(w) * 15, ey = hy + Math.sin(w) * 9 - 6;
    lin(ctx, q.x + q.cx * 6, q.y - 27, hx, hy, "#5a4630", 4); lin(ctx, hx, hy, ex, ey, "#5a3f24", 2.4);                                             // Hippe: Stiel und krumme Klinge
    ctx.strokeStyle = "#cfd4dc"; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.arc(ex + Math.cos(w + 1.4) * 4, ey + Math.sin(w + 1.4) * 4, 5.4, w - 1.8, w + 0.7); ctx.stroke(); ctx.lineWidth = 1;
  }
};
SPRITES.pechbock = {
  groesse: { b: 34, h: 46 }, anker: { ax: 0.5, ay: 1 },
  zeichnen: function (ctx, sx, sy, g) {
    var q = bockLeib(ctx, sx, sy, g, "#3a3436", "#231f22", "#8a4a3a"), hoch = g.zustand === "ank", hx = q.x + q.cx * (hoch ? 4 : 11), hy = q.y - (hoch ? 46 : 20);
    lin(ctx, q.x + q.cx * 5, q.y - 27, hx, hy, "#2c2629", 4);
    ell(ctx, hx, hy, 5, 4.4, "#1c1512"); ell(ctx, hx, hy - 3.4, 3.4, 1.4, "#ff9a3a"); flamme(ctx, hx, hy - 3, 2.6, g.id); glut(ctx, hx, hy - 4, hoch ? 30 : 18, "255,140,40", hoch ? 0.6 : 0.4);      // Pechtopf
  }
};
SPRITES.wicht = {
  groesse: { b: 18, h: 22 }, anker: { ax: 0.5, ay: 1 },
  zeichnen: function (ctx, sx, sy, g) {
    var t = ANIM + g.id * 2.1, a = g.blick || 0, cx = Math.cos(a) * (g.angst > 0 ? -1 : 1), blink = g.trefferBlink > 0, rot = blink ? "#ffffff" : "#b8382a", d = blink ? "#f0f0f0" : "#7a1f1a", l = Math.sin(t * 15) * 2.4, hub = Math.abs(Math.sin(t * 7.5)) * 2;
    schatten(ctx, sx, sy, 7);
    lin(ctx, sx - 2, sy - 6 - hub, sx - 2 + l, sy - 1, d, 2); lin(ctx, sx + 2, sy - 6 - hub, sx + 2 - l, sy - 1, d, 2);
    ell(ctx, sx, sy - 9 - hub, 4.4, 5, rot); lin(ctx, sx - cx * 3, sy - 7 - hub, sx - cx * 9, sy - 12 - hub, d, 1.4); poly(ctx, [sx - cx * 9, sy - 15 - hub, sx - cx * 12, sy - 12 - hub, sx - cx * 8, sy - 11 - hub], d);      // Schwanz
    kr(ctx, sx + cx * 1.6, sy - 16 - hub, 4.6, rot);
    for (var s = -1; s <= 1; s += 2) { poly(ctx, [sx + s * 3, sy - 17 - hub, sx + s * 9, sy - 20 - hub, sx + s * 4, sy - 14 - hub], rot); poly(ctx, [sx + s * 1.4, sy - 20 - hub, sx + s * 3.4, sy - 20 - hub, sx + s * 3.4, sy - 24 - hub], "#e8d8b0"); }     // Ohren, Hoerner
    kr(ctx, sx + cx * 3.2, sy - 17 - hub, 1.2, "#ffe25a");
    if (g.beute) { ell(ctx, sx - cx * 5, sy - 10 - hub, 4, 4.6, "#8a6a3a"); kr(ctx, sx - cx * 5, sy - 14.6 - hub, 1.4, "#f0cf6a"); }                                                                                 // Beutel mit gestohlenem Geld
    else if (g.zustand === "ank" || g.zustand === "hieb") lin(ctx, sx + cx * 4, sy - 11 - hub, sx + cx * 11, sy - 12 - hub, "#e0dcc8", 1.8);
  }
};
SPRITES.buettel = {
  groesse: { b: 46, h: 56 }, anker: { ax: 0.5, ay: 1 },
  zeichnen: function (ctx, sx, sy, g) {
    var t = ANIM + g.id, zielt = g.zustand === "ank" || g.zustand === "kette" || g.zustand === "ziehen", a = (zielt && !g.nah ? g.zielW : g.blick) || 0, cx = Math.cos(a), cy = Math.sin(a), blink = g.trefferBlink > 0;
    var kutte = blink ? "#ffffff" : "#33363a", dunkel = blink ? "#f0f0f0" : "#1f2124", bob = Math.sin(t * 2.6) * 1.2, hoch = g.zustand === "stampf" ? -5 : 0, tief = g.zustand === "benommen" ? 5 : 0;
    schatten(ctx, sx, sy, 19);
    rc(ctx, sx - 9, sy - 12 + hoch, 7, 12, dunkel); rc(ctx, sx + 2, sy - 12, 7, 12, dunkel);
    poly(ctx, [sx - 14, sy - 10, sx + 14, sy - 10, sx + 17, sy - 38 + bob + tief, sx - 17, sy - 38 + bob + tief], kutte); rc(ctx, sx - 14, sy - 21, 28, 4, "#5a4326"); kr(ctx, sx, sy - 19, 3, "#c9a24a");
    for (var k = 0; k < 4; k++) rc(ctx, sx - 11 + k * 6, sy - 17, 2, 6 + k % 2 * 2, "#c8a860");                                                                                               // Schluessel am Guertel
    poly(ctx, [sx - 9, sy - 36 + bob + tief, sx + 9, sy - 36 + bob + tief, sx + 5, sy - 54 + bob + tief, sx - 5, sy - 54 + bob + tief], dunkel); rc(ctx, sx - 5 + cx * 2, sy - 46 + bob + tief, 3, 2, "#6affb0"); rc(ctx, sx + 2 + cx * 2, sy - 46 + bob + tief, 3, 2, "#6affb0");      // Kapuze mit zwei Sehloechern
    var hx = sx + cx * 18, hy = sy - 27 + cy * 5; lin(ctx, sx + (cx >= 0 ? 14 : -14), sy - 33 + bob + tief, hx, hy, kutte, 7); lin(ctx, sx + (cx >= 0 ? -14 : 14), sy - 33 + bob + tief, sx - (cx >= 0 ? 17 : -17), sy - 17, kutte, 7); kr(ctx, hx, hy, 3.6, "#8a7a66");
    var lang = g.zustand === "kette" || g.zustand === "ziehen" ? g.kl : 0;
    if (lang) for (var i = 0; i < lang; i += 7) ell(ctx, hx + cx * i, hy + cy * i, 3, 2, i % 14 ? "#8a8e98" : "#c2c6d0"); else for (var j = 0; j < 5; j++) ell(ctx, hx, hy + 4 + j * 4, 2, 2.6, j % 2 ? "#8a8e98" : "#c2c6d0");       // Kette
    if (g.zustand === "benommen") for (var n = 0; n < 3; n++) kr(ctx, sx + Math.cos(t * 4 + n * 2.1) * 13, sy - 58 + Math.sin(t * 4 + n * 2.1) * 3, 2, "#ffe08a");
  }
};

// Ankuendigungen am Boden: Kettenwurf (Linie); Spruenge und Stampfer kommen als Gefahren (bossgrafik.js zeichneGefahren).
function zeichneAnk3(ctx, camX, camY, g) {
  if (g.art !== "buettel" || g.zustand !== "ank" || g.nah) return;
  var p = 1 - Math.max(0, g.t) / KETTE_ANK; ctx.save(); ctx.translate(g.x - camX, g.y - camY - 4); ctx.rotate(g.zielW);
  ctx.globalAlpha = 0.25 + 0.45 * p; ctx.fillStyle = "#d94438"; ctx.fillRect(0, -7, KETTE_LANG, 14); ctx.globalAlpha = 0.8; ctx.strokeStyle = "#ff7a60"; ctx.strokeRect(0.5, -6.5, KETTE_LANG, 13); ctx.restore();
}

// Feuer am Boden, fliegende Toepfe, Kreuzer
function zeichneFeuerUndMuenzen(ctx, camX, camY, z) {
  var i, k;
  for (i = 0; i < z.feuer.length; i++) { var f = z.feuer[i], x = f.x - camX, y = f.y - camY, a = Math.min(1, f.t / 0.6); ell(ctx, x, y, f.r, f.r * 0.62, "rgba(60,20,6," + 0.5 * a + ")"); glut(ctx, x, y, f.r * 1.6, "255,120,30", 0.42 * a); for (k = 0; k < 7; k++) flamme(ctx, x + Math.cos(k * 2.4) * f.r * 0.62, y + Math.sin(k * 2.4) * f.r * 0.36, 4.2 * a, k * 5 + i); }
  for (i = 0; i < z.wuerfe.length; i++) { var w = z.wuerfe[i], p = w.t / w.dauer, wx = w.x0 + (w.x1 - w.x0) * p - camX, wy = w.y0 + (w.y1 - w.y0) * p - camY - 24 - Math.sin(p * Math.PI) * 50; ell(ctx, wx, wy, 5, 4.6, "#1c1512"); flamme(ctx, wx, wy - 3, 3, i); glut(ctx, wx, wy, 24, "255,150,50", 0.5); }
  for (i = 0; i < z.muenzen.length; i++) { var m = z.muenzen[i], h = m.t < 0.35 ? Math.sin(m.t / 0.35 * Math.PI) * 12 : 0; ell(ctx, m.x - camX, m.y - camY - 2 - h, 3.2, 2.2, "#8a5e1e"); ell(ctx, m.x - camX, m.y - camY - 3 - h, 3, 2, "#f0cf6a"); }
}

// ---- Fundstuecke der Nebenaufgaben ------------------------------------------------------------------------------------
function aufgabeZeichnen(ctx, f, camX, camY) {
  var x = f.x - camX, y = f.y - camY + 6, t = ANIM;
  schatten(ctx, x, y, 11); glut(ctx, x, y - 10, 44 + Math.sin(t * 3) * 4, "190,235,140", 0.24);
  if (f.sorte === "briefe") { for (var b = 0; b < 4; b++) rc(ctx, x - 9 + b, y - 4 - b * 3, 17, 3, b % 2 ? "#e2d4ac" : "#cdbb8c"); lin(ctx, x, y - 14, x, y - 1, "#7a5a34", 1.6); lin(ctx, x - 9, y - 7, x + 9, y - 7, "#7a5a34", 1.6); }
  else if (f.sorte === "tafel") { ctx.save(); ctx.translate(x, y - 12); ctx.rotate(-0.16); rc(ctx, -15, -7, 30, 14, "#8a6238"); rc(ctx, -15, -7, 30, 1.6, "#a87c4c"); for (var q = 0; q < 5; q++) lin(ctx, -10 + q * 3.4, -1, -8.4 + q * 3.4, 3, "#3a2412", 1.2); kr(ctx, 10, -3, 2.2, "#a8542a"); ctx.restore(); }
  else if (f.sorte === "kater") katerZeichnen(ctx, x, y);
  else if (f.sorte === "kraxe") { rc(ctx, x - 9, y - 26, 18, 24, "#6b4a2a"); rc(ctx, x - 11, y - 34, 22, 12, "#7d745c"); lin(ctx, x - 11, y - 28, x + 11, y - 28, "#4a3a22", 1.6); kr(ctx, x, y - 28, 3.4, "#b3261c"); lin(ctx, x - 9, y - 2, x - 9, y - 36, "#4a3018", 2.4); lin(ctx, x + 9, y - 2, x + 9, y - 36, "#4a3018", 2.4); }
  else if (f.sorte === "acker") { rc(ctx, x - 12, y - 12, 24, 11, "#4a3220"); rc(ctx, x - 12, y - 12, 24, 2, "#6b4a2a"); poly(ctx, [x - 7, y - 13, x + 7, y - 15, x + 9, y - 22, x - 6, y - 20], "#e2d4ac"); kr(ctx, x + 5, y - 17, 2, "#a02a24"); }
  else { for (var c = 0; c < 6; c++) ell(ctx, x, y - 58 + c * 5, 1.8, 2.8, c % 2 ? "#8a8e98" : "#5a5e68"); ctx.save(); ctx.translate(x, y - 20); ctx.rotate(0.12 * Math.sin(t)); rc(ctx, -4, -14, 8, 30, "#8a6238"); for (var n = 0; n < 8; n++) rc(ctx, -4, -12 + n * 3.4, 4.6, 1.2, n > 5 ? "#e8d4a8" : "#1e120a"); ctx.restore(); }      // Kerbholz an der Kette
}
function katerZeichnen(ctx, x, y) {
  var w = Math.sin(ANIM * 2) * 3; ctx.strokeStyle = "#6a6a72"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x - 7, y - 3); ctx.quadraticCurveTo(x - 15, y - 4, x - 13 + w * 0.4, y - 12); ctx.stroke(); ctx.lineWidth = 1;
  ell(ctx, x, y - 6, 8, 6.4, "#7a7a84"); kr(ctx, x + 5, y - 13, 5, "#7a7a84"); poly(ctx, [x + 1.4, y - 16, x + 2, y - 21, x + 5, y - 17], "#7a7a84"); poly(ctx, [x + 6, y - 17, x + 8, y - 19, x + 9, y - 15], "#7a7a84"); kr(ctx, x + 4, y - 13.4, 0.9, "#e8d84a"); kr(ctx, x + 7.4, y - 13.4, 0.9, "#e8d84a");
}
