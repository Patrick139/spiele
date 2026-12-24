// kulisse.js — malt ein Zimmer von oben: Boden, Straße, Begrenzung, Pfützen, Schanzen und die Gegenstände ringsum. Alles, was sich nicht
// bewegt, wird vor dem Rennen einmal in ein großes Bild gemalt (boden); die Brücke kommt in ein zweites (oben), weil Autos darunter durchfahren.
// Aufruf: var B = KULISSE.bauen(S, px);  px = Bildpunkte je Einheit;  B.boden (Leinwand), B.oben (null oder { bild, x, y })
// THEMEN beschreibt je Strecke: boden, strasse, saum (Begrenzung), dinge [Art, x, y, Drehung, Größe, Angaben], klein (zufällig verstreut).
var KULISSE = (function () {
"use strict";
var F = FAHRZEUGE, D = DINGE, rr = F.rr, kasten = F.kasten, kreis = F.kreis, hell = F.hell, dunkel = F.dunkel, linie = D.linie, form = D.form, ell = D.ell, rund = D.rund, quer = D.quer;
var W = STRECKEN.W, H = STRECKEN.H, PI2 = Math.PI * 2, PX = 1;
var RD = 180, XA = -RD, YA = -RD, BG = W + 2 * RD, HG = H + 2 * RD;                          // Streifen Boden rund um die Welt: Die Kamera darf etwas hinaus, sonst liegt das Auto am Rand unter dem Daumen
var RAND = "rgba(45,25,20,.55)";

function leinwand(b, h) { var l = document.createElement("canvas"); l.width = Math.max(1, Math.round(b)); l.height = Math.max(1, Math.round(h)); return l; }
function schatten(c, dx, dy, weich, a) { c.shadowColor = "rgba(10,5,20," + a + ")"; c.shadowOffsetX = dx * PX; c.shadowOffsetY = dy * PX; c.shadowBlur = weich * PX; }
function ohne(c) { c.shadowColor = "transparent"; c.shadowBlur = 0; c.shadowOffsetX = c.shadowOffsetY = 0; }
// Muster, das in Welteinheiten liegt (wird je Einheit mit PX Bildpunkten gemalt)
function muster(c, g, fn) { var l = leinwand(g * PX, g * PX), k = l.getContext("2d"); k.scale(l.width / g, l.height / g); fn(k, g); var p = c.createPattern(l, "repeat"); if (p.setTransform) p.setTransform(new DOMMatrix().scale(g / l.width, g / l.height)); return p; }
function koernung(c, g, n, farben, gr, saat) { return muster(c, g, function (k) { var z = RENNEN.zufall(saat || 7); for (var i = 0; i < n; i++) { k.fillStyle = farben[Math.floor(z() * farben.length)]; var x = z() * g, y = z() * g, r = gr * (0.5 + z()); for (var dx = -g; dx <= g; dx += g) for (var dy = -g; dy <= g; dy += g) if (x + dx > -r && x + dx < g + r && y + dy > -r && y + dy < g + r) k.fillRect(x + dx, y + dy, r, r); } }); }
function fuelle(c, f) { c.fillStyle = f; c.fillRect(XA, YA, BG, HG); }

// ---------- Böden ----------
function dielen(c, x, y, w, h, basis, breit, saat, senkrecht) {
  var z = RENNEN.zufall(saat || 3); c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
  if (senkrecht) { c.translate(x, y); c.rotate(Math.PI / 2); c.translate(0, -w); var t = w; w = h; h = t; x = y = 0; }
  for (var j = 0; j * breit < h; j++) {
    var x0 = x - z() * 500; while (x0 < x + w) {
      var l = 420 + z() * 520, y0 = y + j * breit, ton = z(); c.fillStyle = ton < 0.5 ? dunkel(basis, ton * 0.16) : hell(basis, (ton - 0.5) * 0.2); c.fillRect(x0, y0, l, breit);
      c.strokeStyle = "rgba(60,25,0,.13)"; c.lineWidth = 1.6; for (var g = 0; g < breit / 9; g++) { var gy = y0 + 4 + z() * (breit - 8), b = (z() - 0.5) * 10; c.beginPath(); c.moveTo(x0, gy); c.bezierCurveTo(x0 + l * 0.3, gy + b, x0 + l * 0.7, gy - b, x0 + l, gy); c.stroke(); }
      if (z() < 0.35) { var ax = x0 + l * (0.2 + z() * 0.6), ay = y0 + breit * (0.3 + z() * 0.4); ell(c, ax, ay, 13, 6, 0, "rgba(70,30,0,.2)"); ell(c, ax, ay, 22, 11, 0, null, "rgba(70,30,0,.13)", 2); }
      c.fillStyle = "rgba(255,240,210,.12)"; c.fillRect(x0, y0 + 1, l, 3); c.fillStyle = "rgba(40,15,0,.32)"; c.fillRect(x0 + l - 2, y0, 2.4, breit); x0 += l;
    }
    c.fillStyle = "rgba(40,15,0,.32)"; c.fillRect(x, y + (j + 1) * breit - 1.6, w, 2.6);
  }
  c.restore();
}
function fliesen(c, x, y, w, h, g, a, b, fuge) { c.fillStyle = fuge; c.fillRect(x, y, w, h); for (var j = 0; j * g < h; j++) for (var i = 0; i * g < w; i++) { var fx = x + i * g + 2.5, fy = y + j * g + 2.5, f = (i + j) % 2 ? a : b; c.fillStyle = f; c.fillRect(fx, fy, g - 5, g - 5); c.fillStyle = "rgba(255,255,255,.35)"; c.fillRect(fx, fy, g - 5, 4); c.fillRect(fx, fy, 4, g - 5); c.fillStyle = "rgba(0,30,50,.1)"; c.fillRect(fx, fy + g - 9, g - 5, 4); c.fillRect(fx + g - 9, fy, 4, g - 5); } }
function parkett(c, basis) { var z = RENNEN.zufall(5), l = 190, b = 38; fuelle(c, dunkel(basis, 0.35)); c.save(); c.translate(W / 2, H / 2); c.rotate(Math.PI / 4); for (var i = -52; i < 52; i++) for (var j = -11; j < 11; j++) for (var k = 0; k < 2; k++) { var x = j * l * 2 + i * b, y = i * b; if (Math.abs(x) > 1950 || Math.abs(y) > 1950) continue; c.save(); if (k) { c.translate(x + l, y + b); c.rotate(-Math.PI / 2); } else c.translate(x, y); var t = z(); c.fillStyle = t < 0.5 ? dunkel(basis, t * 0.2) : hell(basis, (t - 0.5) * 0.18); c.fillRect(0.8, 0.8, l - 1.6, b - 1.6); c.strokeStyle = "rgba(50,20,0,.14)"; c.lineWidth = 1.4; for (var g = 0; g < 3; g++) { var gy = 6 + z() * (b - 12); c.beginPath(); c.moveTo(2, gy); c.quadraticCurveTo(l / 2, gy + (z() - 0.5) * 10, l - 2, gy); c.stroke(); } c.fillStyle = "rgba(255,235,200,.12)"; c.fillRect(1, 1, l - 2, 3); c.restore(); } c.restore(); }
function rasen(c) {
  fuelle(c, "#6bb444"); for (var x = -200, n = 0; x < W + RD; x += 200, n++) { c.fillStyle = n % 2 ? "rgba(255,255,190,.1)" : "rgba(0,50,0,.08)"; c.fillRect(x, YA, 200, HG); }
  c.fillStyle = muster(c, 240, function (k, g) { var z = RENNEN.zufall(11); k.lineCap = "round"; for (var i = 0; i < 900; i++) { var x = z() * g, y = z() * g, l = 5 + z() * 8, n = (z() - 0.5) * 6; k.strokeStyle = ["rgba(40,110,20,.5)", "rgba(150,215,90,.45)", "rgba(80,160,45,.6)", "rgba(30,90,20,.35)"][i % 4]; k.lineWidth = 1.5; for (var dx = -g; dx <= g; dx += g) for (var dy = -g; dy <= g; dy += g) { k.beginPath(); k.moveTo(x + dx, y + dy); k.lineTo(x + n + dx, y - l + dy); k.stroke(); } } }); c.fillRect(XA, YA, BG, HG);
}

// ---------- Straße als Linienzug ----------
// teil: 0 = unten (ohne Brücke), 1 = nur die Brücke, undefined = alles
function pfad(c, S, teil, d) {
  c.beginPath(); var n = S.n, i, k, q;
  if (teil === undefined || !S.def.bruecke) { for (i = 0; i <= n; i++) { k = i % n; c.lineTo(S.x[k] - S.ty[k] * (d || 0), S.y[k] + S.tx[k] * (d || 0)); } if (!d) c.closePath(); return; }
  var a = Math.round(S.idx(S.def.bruecke[0])), e = Math.round(S.idx(S.def.bruecke[1])), von = teil ? a - 1 : e - 2, m = teil ? e - a + 2 : n - (e - a) + 4;
  for (i = 0; i <= m; i++) { q = ((von + i) % n + n) % n; c.lineTo(S.x[q] - S.ty[q] * (d || 0), S.y[q] + S.tx[q] * (d || 0)); }
}
function zug(c, S, teil, breit, farbe, d, strich) { pfad(c, S, teil, d); c.strokeStyle = farbe; c.lineWidth = breit; c.lineJoin = "round"; c.lineCap = "butt"; if (strich) c.setLineDash(strich); c.stroke(); if (strich) c.setLineDash([]); }
// Schritt für Schritt am Rand entlang: fn(x, y, Winkel, Nummer) alle „laenge“ Einheiten; abstand = Entfernung von der Grenze
function saum(S, seite, abstand, laenge, fn, teil, fest) {
  var n = S.n, s = seite === "l" ? -1 : 1, nr = 0, vx = null, vy, lim = s < 0 ? S.limL : S.limR, kante = s < 0 ? S.kanteL : S.kanteR, i, ganz = 0, rund = teil === undefined;
  var ort = function (k) { var d = (fest === undefined ? lim[k] + abstand : fest) * s; return [S.x[k] - S.ty[k] * d, S.y[k] + S.tx[k] * d]; };
  if (fest === undefined) for (i = 0; i < n; i++) if (kante[i]) rund = false;
  if (rund) { for (i = 0; i < n; i++) { var p = ort(i), q = ort((i + 1) % n); if ((q[0] - p[0]) * S.tx[i] + (q[1] - p[1]) * S.ty[i] > 0) ganz += Math.hypot(q[0] - p[0], q[1] - p[1]); } laenge = ganz / Math.round(ganz / laenge); }
  var rest = laenge * 0.5, uebergang = S.zug ? S.zug.kreuzung.map(function (u) { return u.i; }) : [];
  for (i = 0; i <= n; i++) {
    var k = i % n, o = ort(k), x = o[0], y = o[1], zu = (fest !== undefined || !kante[k]) && (teil === undefined || (S.ebene[k] ? 1 : 0) === teil);
    for (var g = 0; g < uebergang.length; g++) if (Math.abs(RENNEN.umlauf(k - uebergang[g], n)) < 3.4) zu = false;
    if (vx !== null && zu) { var l = Math.hypot(x - vx, y - vy), a = 0, w = Math.atan2(y - vy, x - vx), vor = Math.cos(w - Math.atan2(S.ty[k], S.tx[k])) > 0; if (vor) { while (rest <= l - a) { a += rest; fn(vx + (x - vx) * a / l, vy + (y - vy) * a / l, w, nr++, k); rest = laenge; } rest -= l - a; } }
    vx = x; vy = y;
  }
}
function beide(S, abstand, laenge, fn, teil, fest) { saum(S, "l", abstand, laenge, function (x, y, w, nr, k) { fn(x, y, w, nr, k, -1); }, teil, fest); saum(S, "r", abstand, laenge, function (x, y, w, nr, k) { fn(x, y, w, nr + 2, k, 1); }, teil, fest); }
function an(c, x, y, w, s, fn) { c.save(); c.translate(x, y); c.rotate(w); if (s !== 1) c.scale(s, s); fn(c); c.restore(); }

// ---------- Die sechs Zimmer ----------
var REGEN = ["#e8453c", "#ff9a2e", "#ffd23f", "#4cc25a", "#3f8fe8", "#9a5be0"];
var THEMEN = {
  kinderzimmer: {
    boden: function (c) {
      dielen(c, XA, YA, BG, HG, "#d9a566", 92, 4); schatten(c, 5, 8, 16, 0.4); kasten(c, 34, 34, W - 68, H - 68, 26, "#e9f3d2"); ohne(c); kasten(c, 44, 44, W - 88, H - 88, 20, "#79c465");
      c.save(); rr(c, 44, 44, W - 88, H - 88, 20); c.clip(); c.fillStyle = koernung(c, 160, 1500, ["rgba(255,255,220,.12)", "rgba(20,80,20,.1)"], 3, 5); c.fillRect(0, 0, W, H); c.restore();
      c.strokeStyle = "rgba(255,255,255,.55)"; c.lineWidth = 4; c.setLineDash([16, 12]); rr(c, 54, 54, W - 108, H - 108, 14); c.stroke(); c.setLineDash([]);
    },
    druck: [["teichdruck", 640, 480, 0.1, 1.15], ["hausdruck", 420, 420, 0, 0.95, { farbe: "#e8705c" }], ["hausdruck", 430, 590, 0, 0.95, { farbe: "#5c9fe0" }], ["parkdruck", 890, 430, 0, 1.05], ["hausdruck", 1080, 480, 0.1, 0.9, { farbe: "#f0b83c" }], ["hausdruck", 1720, 745, 0, 0.8, { farbe: "#b07ae0" }], ["hausdruck", 460, 1120, 0, 0.9, { farbe: "#f0b83c" }], ["teichdruck", 1870, 940, 0.4, 0.7], ["hausdruck", 1620, 310, 0, 1, { farbe: "#e8705c" }]],
    strasse: function (c, S, t) { var b = S.breite; zug(c, S, t, 2 * (S.lim + 5), "#5aa64a"); zug(c, S, t, 2 * b + 14, "#f4f4ea"); zug(c, S, t, 2 * b, "#6c7383"); pfad(c, S, t); c.strokeStyle = koernung(c, 128, 700, ["rgba(255,255,255,.07)", "rgba(0,0,0,.09)"], 2.6, 3); c.lineWidth = 2 * b; c.stroke(); zug(c, S, t, 4, "rgba(255,255,255,.75)", b - 12); zug(c, S, t, 4, "rgba(255,255,255,.75)", -(b - 12)); zug(c, S, t, 6, "rgba(255,255,255,.9)", 0, [32, 28]); },
    saum: function (c, S, t) { beide(S, 13, 41, function (x, y, w, nr) { an(c, x, y, w, 1, function () { var f = REGEN[(nr * 5 + (nr >> 2)) % 6]; schatten(c, 3, 4, 5, 0.4); kasten(c, -19.5, -11, 39, 22, 3.5, quer(c, -11, 11, [hell(f, 0.3), f, dunkel(f, 0.18)]), "rgba(0,0,0,.35)", 1.4); ohne(c); [-9.5, 9.5].forEach(function (k) { kreis(c, k, 0, 6.2, dunkel(f, 0.12)); kreis(c, k - 0.8, -1, 5.6, hell(f, 0.22), "rgba(0,0,0,.18)", 0.8); }); }); }, t); },
    dinge: [["teddy", 1905, 175, 0.42, 0.86], ["buch", 2190, 230, -0.22, 0.78], ["klotz1", 1500, 110, 0.2, 1, { t: "W", farbe: "#3f8fe8" }], ["klotz1", 1600, 90, -0.12, 1, { t: "M", farbe: "#e8453c" }], ["klotz1", 1545, 200, 0.35, 1, { t: "A", farbe: "#45b954" }], ["dino", 1840, 1110, -0.08, 0.92], ["wasserball", 1110, 1300, 0.4, 1.15], ["kreiselding", 930, 1480, 0, 0.95], ["socke", 1290, 1470, 0.7, 0.72], ["stift2", 1000, 1175, 0.75, 0.8, { farbe: "#ff8a2b" }], ["stift2", 930, 1290, 1.35, 0.8, { farbe: "#9a5be0" }], ["bahnhof", 1040, 605, 0.05, 1.1], ["puzzle", 505, 960, 0.4, 0.9, { farbe: "#22b8b0" }], ["puzzle", 575, 1010, 1.4, 0.9, { farbe: "#ff7eb0" }], ["klotz1", 1930, 728, 0.3, 0.66, { t: "B", farbe: "#ffb71e" }], ["stift2", 2050, 420, 0.3, 0.9, { farbe: "#45b954" }]],
    klein: [["baumdruck", 0.85, 26], ["gaensebluemchen", 0.9, 22]], kleinFlach: true, rampe: "#ffd23f"
  },
  fruehstueck: {
    boden: function (c, S) {
      fliesen(c, XA, YA, BG, HG, 150, "#7f93a8", "#9fb2c4", "#6a7c8f"); fuelle(c, "rgba(20,25,45,.34)");
      var T = S.def.tisch; schatten(c, 26, 34, 50, 0.65); kasten(c, T[0] - 6, T[1] - 6, T[2] - T[0] + 12, T[3] - T[1] + 12, 26, "#8a5226"); ohne(c);
      c.save(); rr(c, T[0], T[1], T[2] - T[0], T[3] - T[1], 20); c.clip(); dielen(c, T[0], T[1], T[2] - T[0], T[3] - T[1], "#d69a56", 128, 8); c.restore();
      rr(c, T[0] + 3, T[1] + 3, T[2] - T[0] - 6, T[3] - T[1] - 6, 18); c.strokeStyle = "rgba(255,230,180,.55)"; c.lineWidth = 5; c.stroke();
    },
    strasse: function (c, S, t) { var b = S.breite; beide(S, 0, 17, function (x, y) { kreis(c, x, y, 9, "#fff", "rgba(120,60,40,.25)", 1); }, t, b + 1);
      zug(c, S, t, 2 * b + 6, "#fff"); pfad(c, S, t); c.strokeStyle = muster(c, 44, function (k) { k.fillStyle = "#fffdf8"; k.fillRect(0, 0, 44, 44); k.fillStyle = "rgba(222,52,48,.5)"; k.fillRect(0, 0, 22, 44); k.fillRect(0, 0, 44, 22); k.fillStyle = "rgba(255,255,255,.12)"; for (var i = 0; i < 44; i += 4) k.fillRect(0, i, 44, 1.4); }); c.lineWidth = 2 * b - 4; c.stroke(); zug(c, S, t, 5, "#c92c2a", b - 8); zug(c, S, t, 5, "#c92c2a", -(b - 8)); zug(c, S, t, 5, "rgba(255,255,255,.95)", 0, [26, 30]); },
    saum: function (c, S, t) { var z = RENNEN.zufall(2); beide(S, 12, 25.5, function (x, y, w, nr) { an(c, x, y, w + (z() - 0.5) * 0.16, 1, function () { schatten(c, 3, 4, 5, 0.38); kasten(c, -11, -10.5, 22, 21, 3.5, quer(c, -10, 10, ["#ffffff", "#f6efe3", "#d8cbb8"]), "rgba(120,90,60,.45)", 1.2); ohne(c); c.fillStyle = "rgba(255,255,255,.95)"; c.fillRect(-8, -8, 9, 5); c.fillStyle = "rgba(150,120,90,.22)"; c.fillRect(2, 3, 3, 3); c.fillRect(-5, 5, 2, 2); }); }, t); },
    dinge: [["teller", 560, 590, 0.2, 1.08, { t: "ei" }], ["gabel", 372, 600, -1.57, 0.95], ["messer", 755, 610, -1.57, 0.95], ["serviette", 470, 850, 0.1, 0.72, { farbe: "#7ac943" }], ["tasse", 1230, 240, 0.5, 1.05, {}], ["croissant", 1010, 170, 0.3, 0.82], ["glasum", 1125, 415, 2.45, 1], ["schuessel", 1400, 960, 0, 1.12, { farbe: "#3f9fd8" }], ["loeffel", 1450, 1160, 0.12, 0.84], ["teller", 1850, 500, 0, 0.98, { farbe: "#e8705c" }], ["banane", 1720, 640, -0.5, 0.75], ["glas", 830, 1190, 0, 1.1, { t: "deckel" }], ["glas", 920, 1300, 0, 1.05, { farbe: "#f0a41e" }], ["honigloeffel", 800, 1400, -0.35, 0.95], ["butter", 1090, 806, 0.08, 0.74], ["eierbecher", 2085, 940, 0, 0.8], ["salz", 440, 1130, 0, 0.95], ["salz", 395, 1050, 0, 0.8], ["toast", 1205, 905, 0.4, 0.62]],
    klein: [["ring", 1.15, 60], ["erdbeere", 0.55, 9], ["krume", 1, 90]], innen: true, rampe: "#e0a45c"
  },
  schreibtisch: {
    boden: function (c) { dielen(c, XA, YA, BG, HG, "#c98d52", 150, 12); schatten(c, 6, 9, 14, 0.4); kasten(c, 60, 50, W - 120, H - 100, 30, "#2f5d86"); ohne(c); kasten(c, 72, 62, W - 144, H - 124, 22, "#3a6f9e"); c.save(); rr(c, 72, 62, W - 144, H - 124, 22); c.clip(); c.fillStyle = koernung(c, 128, 900, ["rgba(255,255,255,.05)", "rgba(0,0,30,.06)"], 2.6, 9); c.fillRect(0, 0, W, H); c.strokeStyle = "rgba(255,255,255,.07)"; c.lineWidth = 2; for (var x = 72; x < W; x += 60) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H); c.stroke(); } for (var y = 62; y < H; y += 60) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); } c.restore(); },
    strasse: function (c, S, t) { var b = S.breite; schatten(c, 3, 4, 8, 0.4); zug(c, S, t, 2 * (S.lim + 3), "#f3efe2"); ohne(c); zug(c, S, t, 2 * b, "#fffef9"); pfad(c, S, t); c.strokeStyle = muster(c, 100, function (k, g) { k.strokeStyle = "rgba(90,150,225,.38)"; k.lineWidth = 1.4; for (var i = 10; i < g; i += 20) { k.beginPath(); k.moveTo(i, 0); k.lineTo(i, g); k.moveTo(0, i); k.lineTo(g, i); k.stroke(); } }); c.lineWidth = 2 * b; c.stroke(); zug(c, S, t, 4, "rgba(228,60,60,.75)", b - 6); zug(c, S, t, 4, "rgba(228,60,60,.75)", -(b - 6)); zug(c, S, t, 5.5, "rgba(80,85,105,.75)", 0, [24, 24]); },
    saum: function (c, S, t) { beide(S, 10, 100, function (x, y, w, nr) { an(c, x, y, w, 1, function () { var f = D.BUNT[(nr * 3) % 8]; schatten(c, 3, 4, 5, 0.42); form(c, "M-47 -7.5 H32 L49 0 L32 7.5 H-47 Z", "#f3dcae", "rgba(50,30,20,.5)", 1.4); ohne(c); kasten(c, -47, -7.5, 79, 15, 1.5, quer(c, -7.5, 7.5, [hell(f, 0.42), f, dunkel(f, 0.28)])); form(c, "M42 -3 L49 0 L42 3 Z", dunkel(f, 0.15)); kasten(c, -49, -7.5, 6, 15, 2, "#ffb0c6", "rgba(50,30,20,.4)", 1); }); }, t); },
    dinge: [["heft", 610, 700, -0.06, 0.86], ["stift2", 560, 960, -0.35, 1, { farbe: "#e8453c" }], ["radiergummi", 760, 1000, 0.4, 1], ["zettel", 480, 1130, 0.12, 1, { farbe: "#ff9ac0", t: "1×1", gr: 38 }], ["zettel", 640, 1160, -0.16, 1, { farbe: "#a8e36a" }], ["stiftebecher", 1190, 170, 0, 1.12], ["klebestift", 1140, 345, 0.42, 0.86], ["zettel", 1290, 300, 0.2, 0.86], ["spitzer", 1200, 460, 0.6, 1], ["rechner", 1300, 1430, 0.24, 0.92], ["schere", 1090, 1480, -0.5, 0.86], ["klammern", 1190, 1240, 0, 0.8], ["stundenplan", 1610, 790, 0.05, 0.86], ["tintenfass", 1560, 1010, 0.2, 0.9], ["radiergummi", 1780, 1160, 0.2, 0.9], ["tacker", 1830, 390, 0.12, 0.9], ["spitzer", 1960, 1080, 1, 0.9], ["lampe", 1690, 430, 0.4, 0.62]],
    klein: [["span", 1, 34], ["klammer", 1.5, 14], ["sticker", 1, 16]], rampe: "#e8453c"
  },
  garten: {
    boden: rasen,
    strasse: function (c, S, t) { var b = S.breite; zug(c, S, t, 2 * (S.lim + 4), "rgba(70,110,40,.55)"); zug(c, S, t, 2 * b + 12, "#a87b45"); zug(c, S, t, 2 * b, "#dcb679"); pfad(c, S, t); c.strokeStyle = koernung(c, 180, 900, ["rgba(130,90,40,.24)", "rgba(255,240,200,.3)", "rgba(100,65,25,.16)"], 4.4, 6); c.lineWidth = 2 * b; c.stroke(); zug(c, S, t, 16, "rgba(130,88,40,.2)", 26); zug(c, S, t, 16, "rgba(130,88,40,.2)", -26); var z = RENNEN.zufall(8); for (var i = 0; i < S.n; i += 3) { var p = S.punkt(i, (z() * 2 - 1) * (b - 6)); ell(c, p.x, p.y, 3 + z() * 3.4, 2 + z() * 2.4, z() * 3, z() < 0.5 ? "#c4a272" : "#b89058", "rgba(90,60,20,.3)", 0.8); } },
    saum: function (c, S, t) { var z = RENNEN.zufall(4), f = ["#b7b1a5", "#9c958a", "#cdc6b8", "#a69a86", "#8f8c88", "#c0ab8e"]; beide(S, 12, 27, function (x, y, w, nr) { an(c, x, y, w + (z() - 0.5) * 0.5, 0.92 + z() * 0.26, function () { schatten(c, 3, 4, 5, 0.42); ell(c, 0, 0, 14.5, 10.5 + z() * 2, 0, rund(c, 0, 0, 15, f[Math.floor(z() * 6)]), "rgba(50,45,35,.5)", 1.3); ohne(c); ell(c, -4, -4, 4.4, 2.2, -0.4, "rgba(255,255,255,.4)"); }); }, t); },
    dinge: [["sonnenblume", 440, 430, 0.3, 0.86], ["sonnenblume", 445, 640, 1.2, 0.8], ["zwerg", 440, 850, 0.6, 1.05], ["erdbeerbusch", 440, 1040, 0, 1], ["erdbeerbusch", 435, 1170, 2, 0.9], ["giesskanne", 720, 432, 0.12, 0.66], ["igel", 1560, 430, 2.9, 0.86], ["pilz", 1700, 390, 0, 0.9], ["pilz", 1745, 440, 0, 0.7], ["eimer", 1940, 420, 0, 0.95, { farbe: "#e8453c" }], ["schaufel", 1950, 610, 1.4, 0.86], ["topf", 1945, 1150, 0, 0.92, { farbe: "#ffb71e" }], ["topf", 830, 1320, 0, 0.88, { farbe: "#c94fe0" }], ["schaufel", 830, 1130, 1.57, 0.8, { farbe: "#45b954" }], ["falter", 830, 960, 0.6, 0.8], ["blume", 1200, 815, 0, 1.3, { farbe: "#ff5c8a" }], ["blume", 1290, 840, 0, 1.1, { farbe: "#ffb71e" }], ["blume", 1110, 850, 0, 1, { farbe: "#9a5be0" }], ["schnecke", 1480, 820, 0.2, 0.9], ["erdbeerbusch", 960, 815, 0, 0.9], ["igel", 1330, 1190, -0.2, 0.78], ["blume", 1600, 1190, 0, 1.2, { farbe: "#ff8a2b" }], ["blume", 1690, 1205, 0, 1, { farbe: "#ffffff" }], ["topf", 1800, 1190, 0, 0.7, { farbe: "#ff5c8a" }]],
    klein: [["gaensebluemchen", 1, 110], ["grasbueschel", 1, 100], ["laub", 0.5, 22]], rampe: "#b9824a"
  },
  bad: {
    boden: function (c) { fliesen(c, XA, YA, BG, HG, 118, "#dff1f5", "#c3e3ec", "#9cc3cf"); fuelle(c, koernung(c, 200, 60, ["rgba(255,255,255,.35)"], 5, 2)); },
    strasse: function (c, S, t) { var b = S.breite; zug(c, S, t, 2 * (S.lim + 4), "rgba(120,200,225,.5)"); zug(c, S, t, 2 * b + 12, "#ffffff"); zug(c, S, t, 2 * b, "#43b5d6"); pfad(c, S, t); c.strokeStyle = muster(c, 90, function (k, g) { k.lineCap = "round"; k.strokeStyle = "rgba(255,255,255,.2)"; k.lineWidth = 4.5; [[4, 20], [48, 65]].forEach(function (o) { for (var y = o[1]; y < g + 40; y += 90) { k.beginPath(); k.moveTo(o[0], y); k.quadraticCurveTo(o[0] + 9, y - 9, o[0] + 18, y); k.quadraticCurveTo(o[0] + 27, y + 9, o[0] + 36, y); k.stroke(); } }); k.fillStyle = "rgba(0,70,110,.07)"; k.fillRect(0, 0, g / 2, g / 2); k.fillRect(g / 2, g / 2, g / 2, g / 2); }); c.lineWidth = 2 * b; c.stroke(); zug(c, S, t, 5, "rgba(255,255,255,.75)", b - 11); zug(c, S, t, 5, "rgba(255,255,255,.75)", -(b - 11)); zug(c, S, t, 6, "rgba(255,255,255,.85)", 0, [4, 26]); },
    saum: function (c, S, t) { var z = RENNEN.zufall(4), f = ["#ffd84a", "#ff9cc4", "#8fd86a", "#7cc4f4", "#ffb066"]; beide(S, 13, 45, function (x, y, w, nr) { an(c, x, y, w, 1, function () { var g = f[(nr * 3) % 5]; schatten(c, 3, 4, 5, 0.32); kasten(c, -21, -11.5, 42, 23, 6, quer(c, -11, 11, [hell(g, 0.4), g, dunkel(g, 0.14)]), "rgba(40,40,60,.35)", 1.3); ohne(c); c.fillStyle = dunkel(g, 0.24); for (var i = 0; i < 7; i++) { c.beginPath(); c.ellipse(-16 + z() * 32, -7 + z() * 14, 1 + z() * 2.2, 0.8 + z() * 1.6, z() * 3, 0, PI2); c.fill(); } }); }, t); },
    dinge: [["wanne", 205, 1205, 1.57, 0.95], ["waage", 1700, 460, 0.12, 0.82], ["handtuch", 1290, 460, -0.06, 0.62, { farbe: "#ff7eb0" }], ["zahnpasta", 560, 412, 0.03, 0.72], ["zahnbuerste", 800, 408, 0.03, 0.62], ["klopapier", 1915, 470, 0.5, 0.68], ["shampoo", 1180, 800, 1.3, 0.86, { farbe: "#9a5be0", t: "GLANZ" }], ["schwamm", 1185, 1010, 0.3, 0.74], ["boot", 960, 1130, -0.4, 0.95], ["haarbuerste", 1920, 885, 0.04, 0.75], ["shampoo", 2270, 890, 0.1, 0.8, { farbe: "#45b954", t: "SEIFE" }], ["ente", 1190, 600, 0.6, 1.8], ["zahnbuerste", 1700, 892, 0.05, 0.58, { farbe: "#ff8a2b" }], ["klopapier", 460, 790, 0.4, 0.62]],
    klein: [["tropfen", 1, 90], ["blase", 1, 34]], rampe: "#7cc4f4"
  },
  christbaum: {
    boden: function (c) { parkett(c, "#a9693a"); var g = c.createRadialGradient(1200, 690, 200, 1200, 690, 1500); g.addColorStop(0, "rgba(255,220,130,.24)"); g.addColorStop(0.5, "rgba(255,200,110,.05)"); g.addColorStop(1, "rgba(30,5,20,.34)"); fuelle(c, g); schatten(c, 4, 6, 16, 0.4); kreis(c, 1200, 702, 322, "#8f1c2e"); ohne(c); kreis(c, 1200, 702, 312, "#b3263c", "#f1d58a", 6); },
    strasse: function (c, S, t) { var b = S.breite; schatten(c, 4, 6, 10, 0.4); zug(c, S, t, 2 * b + 4, "#d9a83a"); ohne(c); zug(c, S, t, 2 * b, "#f2cf6a"); zug(c, S, t, 2 * b - 16, "#a5152c"); zug(c, S, t, 2 * b - 22, "#cc2440"); zug(c, S, t, 46, "rgba(255,255,255,.07)", -26); zug(c, S, t, 30, "rgba(60,0,20,.13)", 36); for (var i = 0; i < S.n; i += 9) { var p = S.punkt(i, (i / 9) % 2 ? 27 : -27); D.stern(c, p.x, p.y, 5, 9, 3.8, p.w, "rgba(255,216,110,.75)"); } },
    saum: function (c, S, t) { var z = RENNEN.zufall(4); beide(S, 12, 9, function (x, y, w, nr) { an(c, x, y, w, 1, function () { var f = nr % 3 ? "#2c7a3c" : "#3f9a50"; for (var i = 0; i < 6; i++) { var a = (z() - 0.5) * 2.4 + (z() < 0.5 ? Math.PI / 2 : -Math.PI / 2), l = 11 + z() * 8; linie(c, [0, 0, Math.cos(a) * l, Math.sin(a) * l], i % 2 ? f : "#1f5a2c", 3.1); } }); }, t); beide(S, 12, 72, function (x, y, w, nr) { if (nr % 2) D.kugel(c, x, y, 9.5, ["#ffc832", "#e0342c", "#3f8fe8", "#f5f7fa"][(nr >> 1) % 4]); else an(c, x, y, w, 1, function () { form(c, "M0 0 Q-20 -15 -18 0 Q-20 15 0 0 Q20 -15 18 0 Q20 15 0 0 Z", "#ffd84a", "rgba(110,60,0,.6)", 1.2); kreis(c, 0, 0, 4, "#e0a516"); }); }, t); },
    dinge: [["christbaum", 1200, 702, 0, 0.78], ["geschenk", 700, 860, 0.2, 1, { farbe: "#3f8fe8", band: "#ffffff", g: 150, h: 120, t: "stern", saat: 4 }], ["geschenk", 650, 690, -0.15, 1, { farbe: "#45b954", band: "#e0342c", g: 110, h: 110, saat: 7 }], ["geschenk", 800, 1000, -0.3, 0.8, { farbe: "#ffb71e", band: "#9a5be0", g: 110, h: 90, t: "streif" }], ["geschenk", 1720, 720, 0.25, 1, { farbe: "#c94fe0", band: "#ffd84a", g: 140, h: 140, saat: 9 }], ["geschenk", 1760, 890, -0.1, 1, { farbe: "#22b8b0", band: "#ffffff", g: 120, h: 90, t: "streif" }], ["lebkuchenmann", 1610, 985, 0.35, 0.72], ["nussknacker", 1590, 160, -1.1, 0.72], ["schneekugel", 820, 165, 0, 0.95], ["keksteller", 1200, 1450, 0, 0.96], ["mandarine", 1010, 1420, 0, 1], ["mandarine", 960, 1490, 0, 0.9], ["zuckerstange", 1420, 1470, -0.5, 0.86], ["strohstern", 1440, 1350, 0.2, 0.62], ["kerze", 180, 860, 0, 1], ["kerze", 2220, 860, 0, 1], ["stiefel", 90, 130, -0.4, 0.62], ["strohstern", 2310, 120, 0, 0.8], ["geschenk", 120, 1500, 0.4, 0.8, { farbe: "#e0342c", band: "#ffd84a", g: 130, h: 110 }], ["geschenk", 2310, 1510, -0.3, 0.8, { farbe: "#3f8fe8", band: "#ffd84a", g: 130, h: 110, t: "stern" }]],
    klein: [["nadel", 1, 130], ["zimtstern", 1, 14], ["nuss", 1, 16]], rampe: "#c98a4a"
  }
};
// Kleinkram, der nur hier vorkommt
var KLEIN = {
  krume: function (c, z) { for (var i = 0; i < 3; i++) ell(c, z() * 14 - 7, z() * 14 - 7, 1.5 + z() * 2.5, 1.2 + z() * 2, z() * 3, "#b9763a", "rgba(80,40,10,.4)", 0.7); },
  span: function (c, z) { c.beginPath(); c.arc(0, 0, 11, 0.4, 4.6); c.strokeStyle = "rgba(80,50,20,.5)"; c.lineWidth = 7.5; c.stroke(); c.strokeStyle = "#f3dcae"; c.lineWidth = 5.4; c.stroke(); c.beginPath(); c.arc(0, 0, 14, 0.4, 4.6); c.strokeStyle = D.BUNT[Math.floor(z() * 8)]; c.lineWidth = 1.8; c.stroke(); },
  sticker: function (c, z) { D.stern(c, 0, 0, 5, 19, 9, 0, "#fff"); D.stern(c, 0, 0, 5, 15, 7, 0, D.BUNT[Math.floor(z() * 8)]); },
  grasbueschel: function (c, z) { for (var i = 0; i < 9; i++) { var a = -Math.PI / 2 + (z() - 0.5) * 2, l = 12 + z() * 12; linie(c, [0, 0, Math.cos(a) * l, Math.sin(a) * l], i % 2 ? "#3f8f2c" : "#9ad65c", 2.4); } },
  tropfen: function (c, z) { var r = 3 + z() * 7; ell(c, 0, 0, r * 1.15, r, z() * 3, "rgba(120,200,235,.5)", "rgba(255,255,255,.75)", 1.2); ell(c, -r * 0.3, -r * 0.3, r * 0.3, r * 0.2, 0, "#fff"); },
  nadel: function (c, z) { linie(c, [-6, 0, 6, 0], z() < 0.5 ? "#2c7a3c" : "#1f5a2c", 1.9); },
  zimtstern: function (c) { c.save(); c.scale(1.7, 1.7); D.streu(c, "stern", 0); c.restore(); }, nuss: function (c) { c.save(); c.scale(1.5, 1.5); D.streu(c, "nuss", 0); c.restore(); },
  blase: function (c, z) { var s = 0.6 + z(); c.save(); c.scale(s, s); D.streu(c, "blase", 0); c.restore(); }
};

// ---------- Flecken, Schanzen, Lücken, Startlinie ----------
function klecks(c, l, b, saat, rauh) { var z = RENNEN.zufall(saat), n = 14, p = [], i; for (i = 0; i < n; i++) { var a = i / n * PI2, r = 1 + (z() - 0.5) * (rauh || 0.3); p.push([Math.cos(a) * l * r, Math.sin(a) * b * r]); } c.beginPath(); for (i = 0; i < n; i++) { var q = p[i], o = p[(i + 1) % n]; if (!i) c.moveTo((q[0] + p[n - 1][0]) / 2, (q[1] + p[n - 1][1]) / 2); c.quadraticCurveTo(q[0], q[1], (q[0] + o[0]) / 2, (q[1] + o[1]) / 2); } c.closePath(); }
var FLECK = {
  milch: function (c, l, b, s) { schatten(c, 2, 3, 4, 0.25); klecks(c, l * 1.05, b * 1.08, s); c.fillStyle = "#ffffff"; c.fill(); ohne(c); klecks(c, l * 0.9, b * 0.88, s); c.fillStyle = "#f2f6fb"; c.fill(); ell(c, -l * 0.35, -b * 0.35, l * 0.24, b * 0.16, -0.2, "#fff"); c.strokeStyle = "rgba(150,170,200,.35)"; c.lineWidth = 2; klecks(c, l * 1.05, b * 1.08, s); c.stroke(); },
  honig: function (c, l, b, s) { klecks(c, l * 1.05, b * 1.08, s, 0.34); c.fillStyle = "rgba(245,165,20,.9)"; c.fill(); c.strokeStyle = "rgba(150,85,0,.6)"; c.lineWidth = 2.4; c.stroke(); ell(c, -l * 0.3, -b * 0.35, l * 0.34, b * 0.2, -0.2, "rgba(255,240,170,.85)"); ell(c, l * 0.3, b * 0.3, l * 0.16, b * 0.1, 0, "rgba(255,240,170,.5)"); },
  marmelade: function (c, l, b, s) { klecks(c, l * 1.05, b * 1.08, s, 0.4); c.fillStyle = "rgba(200,20,50,.92)"; c.fill(); c.strokeStyle = "rgba(110,0,20,.6)"; c.lineWidth = 2.4; c.stroke(); ell(c, -l * 0.3, -b * 0.35, l * 0.3, b * 0.18, -0.2, "rgba(255,170,190,.75)"); for (var i = 0; i < 7; i++) kreis(c, Math.cos(i * 2.1) * l * 0.5, Math.sin(i * 2.1) * b * 0.5, 2.6, "rgba(255,220,120,.8)"); },
  tinte: function (c, l, b, s) { klecks(c, l * 1.05, b * 1.08, s, 0.42); c.fillStyle = "#26348f"; c.fill(); klecks(c, l * 0.8, b * 0.78, s + 1, 0.3); c.fillStyle = "#1a2470"; c.fill(); ell(c, -l * 0.3, -b * 0.35, l * 0.24, b * 0.14, -0.2, "rgba(160,180,255,.6)"); var z = RENNEN.zufall(s); for (var i = 0; i < 9; i++) { var a = z() * PI2; kreis(c, Math.cos(a) * l * (1.1 + z() * 0.3), Math.sin(a) * b * (1.15 + z() * 0.4), 2 + z() * 4.5, "#26348f"); } },
  klebeband: function (c, l, b) { schatten(c, 2, 2, 3, 0.25); c.beginPath(); c.moveTo(-l, -b); c.lineTo(l, -b); for (var y = -b; y < b; y += b / 4) { c.lineTo(l + 5, y + b / 8); c.lineTo(l, y + b / 4); } c.lineTo(-l, b); for (y = b; y > -b; y -= b / 4) { c.lineTo(-l - 5, y - b / 8); c.lineTo(-l, y - b / 4); } c.closePath(); c.fillStyle = "rgba(240,215,130,.88)"; c.fill(); ohne(c); c.strokeStyle = "rgba(140,105,30,.55)"; c.lineWidth = 1.8; c.stroke(); c.fillStyle = "rgba(255,255,255,.35)"; c.fillRect(-l, -b * 0.7, l * 2, b * 0.28); },
  pfuetze: function (c, l, b, s) { klecks(c, l * 1.1, b * 1.12, s, 0.3); c.fillStyle = "rgba(120,85,45,.5)"; c.fill(); klecks(c, l, b, s, 0.3); c.fillStyle = "#6db7d9"; c.fill(); ell(c, -l * 0.2, -b * 0.25, l * 0.45, b * 0.28, -0.1, "rgba(220,245,255,.6)"); ell(c, l * 0.3, b * 0.3, l * 0.3, b * 0.18, 0, null, "rgba(255,255,255,.5)", 2); },
  sand: function (c, l, b, s) { klecks(c, l * 1.05, b * 1.05, s, 0.2); c.fillStyle = "#f4dda4"; c.fill(); c.save(); c.clip(); var z = RENNEN.zufall(s); for (var i = 0; i < 260; i++) { c.fillStyle = z() < 0.5 ? "rgba(170,125,60,.4)" : "rgba(255,255,235,.7)"; c.fillRect((z() * 2 - 1) * l, (z() * 2 - 1) * b, 2.6, 2.6); } c.strokeStyle = "rgba(190,145,75,.45)"; c.lineWidth = 3; for (var y = -b; y < b; y += 17) { c.beginPath(); for (var x = -l; x <= l; x += 14) c.lineTo(x, y + Math.sin(x / 17) * 3.4); c.stroke(); } c.restore(); },
  schaum: function (c, l, b, s) { var z = RENNEN.zufall(s), i, a, r; schatten(c, 2, 3, 4, 0.2); for (i = 0; i < 46; i++) { a = z() * PI2; r = Math.sqrt(z()); kreis(c, Math.cos(a) * r * l * 0.95, Math.sin(a) * r * b * 0.95, 9 + z() * 12, "rgba(255,255,255,.95)"); if (i === 20) ohne(c); } ohne(c); for (i = 0; i < 40; i++) { a = z() * PI2; r = Math.sqrt(z()); kreis(c, Math.cos(a) * r * l * 0.9, Math.sin(a) * r * b * 0.9, 4 + z() * 8, "rgba(235,248,255,.8)", "rgba(130,185,215,.5)", 1.2); } },
  schnee: function (c, l, b, s) { schatten(c, 2, 3, 6, 0.25); klecks(c, l * 1.08, b * 1.1, s, 0.34); c.fillStyle = "#f7fbff"; c.fill(); ohne(c); klecks(c, l * 0.8, b * 0.76, s + 2, 0.3); c.fillStyle = "#e6f1fc"; c.fill(); var z = RENNEN.zufall(s); for (var i = 0; i < 34; i++) { var a = z() * PI2, r = Math.sqrt(z()); D.stern(c, Math.cos(a) * r * l, Math.sin(a) * r * b, 4, 4.6, 1.2, z(), "#ffffff"); kreis(c, Math.cos(a + 1) * r * l * 1.15, Math.sin(a + 1) * r * b * 1.2, 1.6 + z() * 2, "#fff"); } },
  matte: function (c, l, b) { schatten(c, 3, 4, 6, 0.3); kasten(c, -l, -b, l * 2, b * 2, 16, "#fff4d8", "rgba(120,90,50,.35)", 2); ohne(c); c.fillStyle = "#ffb35c"; for (var x = -l + 16; x < l - 12; x += 34) c.fillRect(x, -b + 10, 17, b * 2 - 20); rr(c, -l + 7, -b + 7, l * 2 - 14, b * 2 - 14, 11); c.strokeStyle = "rgba(255,255,255,.9)"; c.lineWidth = 4; c.setLineDash([7, 6]); c.stroke(); c.setLineDash([]); }
};
function schanze(c, S, r, th) {
  var b = S.breite - 3, l = 66, f = th.rampe, p = S.punkt(r.i, 0);
  an(c, p.x, p.y, p.w, 1, function () {
    schatten(c, 9, 7, 9, 0.5); c.beginPath(); c.moveTo(-l, -b + 6); c.lineTo(0, -b); c.lineTo(0, b); c.lineTo(-l, b - 6); c.closePath(); var g = c.createLinearGradient(-l, 0, 0, 0); g.addColorStop(0, dunkel(f, 0.24)); g.addColorStop(0.75, f); g.addColorStop(1, hell(f, 0.45)); c.fillStyle = g; c.fill(); ohne(c);
    c.strokeStyle = RAND; c.lineWidth = 2.4; c.stroke(); c.fillStyle = "rgba(255,255,255,.85)"; for (var y = -b + 26; y < b - 10; y += (2 * b - 52) / 2) { for (var k = 0; k < 2; k++) { var x = -l + 14 + k * 21; c.beginPath(); c.moveTo(x, y - 13); c.lineTo(x + 13, y); c.lineTo(x, y + 13); c.lineTo(x + 7, y + 13); c.lineTo(x + 20, y); c.lineTo(x + 7, y - 13); c.closePath(); c.fill(); } }
    kasten(c, -5, -b, 6, b * 2, 1.5, hell(f, 0.6), RAND, 1.2);
  });
}
function luecke(c, S, r) {
  if (!r.m) return; var p = S.punkt(r.i + r.m / 2 + 0.6, 0), l = r.loch / 2 + 3, b = S.lim + 40;
  an(c, p.x, p.y, p.w, 1, function () {
    if (S.id === "garten") {                                                              // Bächlein quer über den Weg, mündet innen in einen kleinen Teich
      var bach = "M" + (-l) + " -700 C" + (-l - 14) + " -300 " + (-l + 12) + " -160 " + (-l) + " -60 L" + (-l) + " 60 C" + (-l - 30) + " 130 -100 200 -70 270 C-30 320 60 316 96 262 C120 200 " + (l + 26) + " 130 " + l + " 60 L" + l + " -60 C" + (l + 14) + " -160 " + (l - 12) + " -300 " + l + " -700 Z";
      form(c, bach, "#4aa6d6", "#8a6a3c", 11); form(c, bach, "rgba(0,0,0,0)", "rgba(255,255,255,.35)", 3); c.strokeStyle = "rgba(255,255,255,.55)"; c.lineWidth = 3; c.lineCap = "round"; for (var i = -11; i < 9; i++) { var y = i * 31, x = Math.sin(i * 2.3) * 32; c.beginPath(); c.moveTo(x - 8, y - 12); c.quadraticCurveTo(x + 6, y, x - 6, y + 12); c.stroke(); }
      [[20, 262, 24], [-34, 244, 18]].forEach(function (s) { kreis(c, s[0], s[1], s[2], "#5cb53e", "rgba(10,60,10,.5)", 2); c.beginPath(); c.moveTo(s[0], s[1]); c.arc(s[0], s[1], s[2] + 1, 0.2, 0.9); c.fillStyle = "#4aa6d6"; c.fill(); }); an(c, 20, 262, 0, 0.55, function () { D.male(c, "blume", { farbe: "#ff9cc4" }); });
    } else {                                                                              // Kabelkanal im Schreibtisch
      kasten(c, -l - 8, -b - 8, l * 2 + 16, b * 2 + 16, 30, "#c9d1dc", RAND, 3); kasten(c, -l, -b, l * 2, b * 2, 24, "#140f1e"); c.save(); rr(c, -l, -b, l * 2, b * 2, 24); c.clip();
      [["#e8453c", -30, 20], ["#ffd23f", 4, -26], ["#3f8fe8", 30, 14], ["#8f99a9", -8, 34]].forEach(function (k) { var d = "M" + k[1] + " " + (-b - 10) + " C" + (k[1] + k[2]) + " " + (-b / 2) + " " + (k[1] - k[2]) + " " + b / 2 + " " + k[1] + " " + (b + 10); form(c, d, null, "rgba(0,0,0,.6)", 13); form(c, d, null, dunkel(k[0], 0.45), 9); }); var g = c.createLinearGradient(-l, 0, l, 0); g.addColorStop(0, "rgba(0,0,0,.75)"); g.addColorStop(0.3, "rgba(0,0,0,.15)"); g.addColorStop(1, "rgba(0,0,0,.3)"); c.fillStyle = g; c.fillRect(-l, -b, l * 2, b * 2); c.restore();
    }
  });
}
function startlinie(c, S) {
  var p = S.punkt(0, 0), b = S.breite - 3, q = b * 2 / 12; an(c, p.x, p.y, p.w, 1, function () { c.fillStyle = "#fff"; c.fillRect(-q * 1.5, -b, q * 3, b * 2); c.fillStyle = "#20202c"; for (var i = 0; i < 3; i++) for (var j = 0; j < 12; j++) if ((i + j) % 2) c.fillRect(-q * 1.5 + i * q, -b + j * q, q, q); c.strokeStyle = "rgba(0,0,0,.35)"; c.lineWidth = 1.5; c.strokeRect(-q * 1.5, -b, q * 3, b * 2); });
  for (var k = 0; k < 5; k++) { var o = S.punkt(-5.5 - k * 4.4 + 2.9, k % 2 ? 32 : -32); an(c, o.x, o.y, o.w, 1, function () { c.strokeStyle = { fruehstueck: "rgba(120,20,20,.8)", schreibtisch: "rgba(70,80,105,.75)", christbaum: "#ffe39a" }[S.id] || "rgba(255,255,255,.85)"; c.lineWidth = 3.4; c.beginPath(); c.moveTo(-12, -18); c.lineTo(0, -18); c.lineTo(0, 18); c.lineTo(-12, 18); c.stroke(); }); }
}
function schienenMalen(c, Z) {
  var i, p = Z.p, n = Z.n; schatten(c, 2, 3, 4, 0.35); c.beginPath(); for (i = 0; i < n; i++) c.lineTo(p[i][0], p[i][1]); c.strokeStyle = "#e6c487"; c.lineWidth = 40; c.lineJoin = "round"; c.stroke(); ohne(c); c.strokeStyle = "rgba(120,75,25,.5)"; c.lineWidth = 41.5; c.globalCompositeOperation = "destination-over"; c.stroke(); c.globalCompositeOperation = "source-over";
  for (i = 0; i < n - 1; i++) { var w = Math.atan2(p[i + 1][1] - p[i][1], p[i + 1][0] - p[i][0]); if (i % 14 === 0) an(c, p[i][0], p[i][1], w, 1, function () { c.fillStyle = "rgba(90,50,10,.55)"; c.fillRect(-1, -20, 2.4, 40); }); }
  [-11, 11].forEach(function (d) { c.beginPath(); for (i = 0; i < n; i++) { var a = p[Math.max(0, i - 1)], b = p[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; c.lineTo(p[i][0] - (b[1] - a[1]) / l * d, p[i][1] + (b[0] - a[0]) / l * d); } c.strokeStyle = "rgba(100,60,15,.75)"; c.lineWidth = 7; c.stroke(); c.strokeStyle = "rgba(70,38,8,.55)"; c.lineWidth = 3; c.stroke(); });
}
function brueckeMalen(c, S, th) {
  var D0 = S.def.bruecke, a = Math.round(S.idx(D0[0])), e = Math.round(S.idx(D0[1])), b = S.lim + 6;
  schatten(c, 14, 18, 22, 0.55); zug(c, S, 1, b * 2 + 4, "#b9801e"); ohne(c); zug(c, S, 1, b * 2, "#f7c948"); zug(c, S, 1, b * 2 - 10, "#ffdc6e");
  for (var i = a, nr = 0; i <= e; i++, nr++) { var p = S.punkt(i, 0); an(c, p.x, p.y, p.w, 1, function () { var l = nr % 10 === 0 ? 30 : nr % 5 === 0 ? 22 : 13; c.fillStyle = "rgba(60,40,0,.8)"; c.fillRect(-0.9, b - 4 - l, 1.9, l); if (nr % 10 === 0 && nr) D.text(c, String(nr / 10), -10, b - 25, 17, "rgba(60,40,0,.85)", Math.PI / 2); }); }
  zug(c, S, 1, 4, "rgba(255,255,255,.8)", S.breite - 12); zug(c, S, 1, 4, "rgba(255,255,255,.8)", -(S.breite - 12)); zug(c, S, 1, 5.5, "rgba(90,60,0,.55)", 0, [24, 24]);
  [[a, 0], [e, Math.PI]].forEach(function (q) { var p = S.punkt(q[0], 0); an(c, p.x, p.y, p.w + q[1], 1, function () { var g = c.createLinearGradient(-6, 0, 36, 0); g.addColorStop(0, "rgba(90,55,0,.5)"); g.addColorStop(1, "rgba(90,55,0,0)"); c.fillStyle = g; c.fillRect(-10, -b, 46, b * 2); }); });
  th.saum(c, S, 1);
}

// ---------- Alles zusammen ----------
function bauen(S, px) {
  PX = px; var th = THEMEN[S.id], boden = leinwand(BG * px, HG * px), c = boden.getContext("2d", { alpha: false }), i; c.scale(boden.width / BG, boden.height / HG); c.translate(RD, RD); c.lineCap = "butt";
  var frei = function (x, y, r) { for (var k = 0; k < S.n; k += 2) { var dx = x - S.x[k], dy = y - S.y[k], l = S.lim + 30 + r; if (dx * dx + dy * dy < l * l) return false; } if (S.zug) for (k = 0; k < S.zug.n; k += 3) if (Math.hypot(x - S.zug.p[k][0], y - S.zug.p[k][1]) < 34 + r) return false; if (S.def.tisch) { var T = S.def.tisch; if (x < T[0] + r + 8 || y < T[1] + r + 8 || x > T[2] - r - 8 || y > T[3] - r - 8) return false; } return true; };
  var dinge = function (liste, flach) { (liste || []).forEach(function (o) { an(c, o[1], o[2], o[3], o[4], function () { if (!flach) { schattenDing(c, o, S); } D.male(c, o[0], o[5]); }); }); };
  c.save(); th.boden(c, S); c.restore();
  dinge(th.druck, true);
  S.rampen.forEach(function (r) { if (S.id === "garten") luecke(c, S, r); });                 // der Bach liegt unter dem Weg
  c.save(); th.strasse(c, S, S.def.bruecke ? 0 : undefined); c.restore();
  if (S.zug) schienenMalen(c, S.zug);
  startlinie(c, S);
  S.flecken.forEach(function (f, k) { an(c, f.x, f.y, f.w, 1, function () { FLECK[f.art](c, f.l, f.b, k * 17 + 3); }); });
  if (S.id === "fruehstueck") { an(c, 0, 0, 0, 1, function () { c.beginPath(); c.moveTo(1085, 455); c.quadraticCurveTo(1040, 500, 1050, 560); c.lineTo(1100, 560); c.quadraticCurveTo(1080, 500, 1118, 470); c.closePath(); c.fillStyle = "#fff"; c.fill(); }); }
  S.rampen.forEach(function (r) { if (S.id !== "garten") luecke(c, S, r); else bachUeberWeg(c, S, r); schanze(c, S, r, th); });
  th.saum(c, S, S.def.bruecke ? 0 : undefined); ohne(c);
  // Kleinkram an freien Stellen
  var frei0 = frei, grenze = S.id === "kinderzimmer" ? 76 : -RD + 6; frei = function (x, y, r) { return x > grenze + r && y > grenze + r && x < W - grenze - r && y < H - grenze - r && !(S.id === "garten" && x > 1800 && Math.abs(y - S.punkt(S.rampen[0].i + S.rampen[0].m / 2, 0).y) < 125) && frei0(x, y, r); };      // auf dem Bach wächst nichts
  var z = RENNEN.zufall(99), belegt = (th.dinge || []).concat(th.druck || []).map(function (o) { return [o[1], o[2], GROESSE[o[0]] * o[4] || 70 * o[4]]; });
  (th.klein || []).forEach(function (k) { for (var n = 0, v = 0; n < k[2] && v < k[2] * 14; v++) { var x = XA + z() * BG, y = YA + z() * HG, r = k[1] * 24; if (!frei(x, y, r * 0.6) || belegt.some(function (b) { return Math.hypot(b[0] - x, b[1] - y) < b[2] + r * 0.7; })) continue; n++; if (k[1] > 0.6 && k[0] !== "nadel" && k[0] !== "krume" && k[0] !== "tropfen" && k[0] !== "grasbueschel") belegt.push([x, y, r]);
    an(c, x, y, k[0] === "grasbueschel" || k[0] === "baumdruck" ? 0 : z() * 6.28, k[1] * (0.8 + z() * 0.4), function () { if (KLEIN[k[0]]) KLEIN[k[0]](c, z); else { if (!th.kleinFlach || k[0] === "gaensebluemchen") schatten(c, 2, 3, 3, 0.25); D.male(c, k[0], { farbe: k[0] === "ring" ? ["#ffb71e", "#e8453c", "#7ac943", "#ff8a2b", "#9a5be0"][n % 5] : k[0] === "laub" ? ["#e08a2b", "#d9552b", "#c9b42e"][n % 3] : undefined, s: 1 }); ohne(c); } }); } });
  dinge(th.dinge, false);
  S.pfosten.forEach(function (o) { an(c, o.x, o.y, o.w, 1, function () { schatten(c, 5, 7, 8, 0.5); kreis(c, 0, 0, o.r * 0.8, "#000"); ohne(c); D.male(c, { wuerfel: "wuerfel", topf: "topfklein", geschenk: "paeckchen" }[o.art] || "wuerfel"); }); });
  if (S.def.sprenger) an(c, S.def.sprenger.x, S.def.sprenger.y, 0, 1, function () { form(c, "M0 0 C-60 50 -190 -40 -350 10", null, "rgba(20,60,10,.45)", 13); form(c, "M0 0 C-60 50 -190 -40 -350 10", null, "#2f8f4a", 9); });
  // Licht: Ränder etwas dunkler, das hält den Blick in der Mitte
  var g = c.createRadialGradient(W / 2, H / 2, H * 0.55, W / 2, H / 2, W * 0.66); g.addColorStop(0, "rgba(20,10,40,0)"); g.addColorStop(1, "rgba(20,10,40,.24)"); fuelle(c, g);
  // Brücke auf ein eigenes Bild
  var oben = null;
  if (S.def.bruecke) {
    var a = Math.round(S.idx(S.def.bruecke[0])), e = Math.round(S.idx(S.def.bruecke[1])), x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (i = a; i <= e; i++) { x0 = Math.min(x0, S.x[i]); x1 = Math.max(x1, S.x[i]); y0 = Math.min(y0, S.y[i]); y1 = Math.max(y1, S.y[i]); }
    x0 -= 170; y0 -= 170; x1 += 170; y1 += 170; var l = leinwand((x1 - x0) * px, (y1 - y0) * px), o = l.getContext("2d"); o.scale(px, px); o.translate(-x0, -y0); brueckeMalen(o, S, th); oben = { bild: l, x: x0, y: y0, b: l.width / px, h: l.height / px };
  }
  return { S: S, boden: boden, oben: oben, px: boden.width / BG, x: XA, y: YA, thema: th };
}
// Kleines Bild des Zimmers fürs Menü
function vorschau(id, b, h) {
  var B = bauen(STRECKEN.bauen(id), b / W), l = leinwand(b, h), c = l.getContext("2d"); c.drawImage(B.boden, RD * B.px, RD * B.px, W * B.px, H * B.px, 0, 0, b, h); if (B.oben) { var s = b / W; c.drawImage(B.oben.bild, B.oben.x * s, B.oben.y * s, B.oben.b * s, B.oben.h * s); } return l;
}
// Schatten unter einem Gegenstand: das Ding selbst als Umriss, weich und nach rechts unten versetzt
var GROESSE = { teddy: 210, buch: 190, dino: 180, heft: 340, christbaum: 385, wanne: 450, sandkiste: 280, stundenplan: 185, handtuch: 215, teller: 160, schuessel: 125, tasse: 105, serviette: 145, waage: 170, keksteller: 145, lampe: 110, klotz1: 62, wasserball: 90, bahnhof: 120, rechner: 135, nussknacker: 170, lebkuchenmann: 110, giesskanne: 170, schere: 180, messer: 160, gabel: 140, loeffel: 140, banane: 130, geschenk: 100, zahnbuerste: 155, zahnpasta: 130, haarbuerste: 140, klopapier: 150, schaufel: 130, sonnenblume: 130, croissant: 110, butter: 115, tacker: 110, stiefel: 125 };
function schattenDing(c, o, S) {
  if (o[0] === "lampe") return; var h = { teddy: 14, christbaum: 30, tasse: 12, geschenk: 14, klotz1: 13, wasserball: 16, stiftebecher: 15, tintenfass: 12, topf: 12, eimer: 12, schneekugel: 14, wanne: 18, heft: 4, serviette: 2, handtuch: 5, zettel: 2, stundenplan: 2, lebkuchenmann: 4, buch: 7 }[o[0]] || 7, w = o[3], s = o[4];
  // Umriss und Weichzeichnen in verkleinertem Maßstab (spart fast die ganze Malzeit), der Schatten fällt immer nach rechts unten, egal wie das Ding gedreht ist
  var g = (GROESSE[o[0]] || 70) * 2.3 * s, f = PX * (h > 8 ? 0.25 : 0.4), l = leinwand(g * f, g * f), k = l.getContext("2d"), m = leinwand(g * f, g * f), n = m.getContext("2d"), weg = l.width * 2;
  k.translate(l.width / 2, l.height / 2); k.rotate(w); k.scale(s * f, s * f); D.male(k, o[0], o[5]);
  n.shadowColor = "#0c0616"; n.shadowBlur = h * 0.64 * f; n.shadowOffsetX = weg; n.drawImage(l, -weg, 0);                       // nur der Schatten landet im Bild
  c.save(); c.rotate(-w); c.scale(1 / s, 1 / s); c.globalAlpha = 0.36; c.drawImage(m, -g / 2 + h * 0.75, -g / 2 + h, g, g); c.restore();
}
function bachUeberWeg(c, S, r) {                                                           // der Weg ist am Bach unterbrochen: Wasser über die Straße malen
  var p = S.punkt(r.i + r.m / 2 + 0.6, 0), l = r.loch / 2 + 3, b = S.lim + 22; an(c, p.x, p.y, p.w, 1, function () { c.fillStyle = "#8a6a3c"; c.fillRect(-l - 5, -b, l * 2 + 10, b * 2); c.fillStyle = "#4aa6d6"; c.fillRect(-l + 1, -b, l * 2 - 2, b * 2); c.fillStyle = "rgba(0,40,80,.25)"; c.fillRect(-l + 1, -b, 15, b * 2); c.strokeStyle = "rgba(255,255,255,.6)"; c.lineWidth = 3.2; c.lineCap = "round"; for (var i = -4; i < 5; i++) for (var j = -1; j < 2; j++) { var y = i * 26 + j * 8, x = j * 34 + Math.sin(i * 2.1 + j) * 8; c.beginPath(); c.moveTo(x - 7, y - 10); c.quadraticCurveTo(x + 5, y, x - 5, y + 10); c.stroke(); } });
}
// Kleine Karte der Strecke (Auswahl im Menü, Übersicht im Rennen): Linienzug in ein Feld b × h einpassen
function karte(c, S, b, h, farbe, dick) {
  var s = Math.min(b / W, h / H); c.save(); c.translate((b - W * s) / 2, (h - H * s) / 2); c.scale(s, s); pfad(c, S); c.lineJoin = "round"; c.strokeStyle = "rgba(0,0,0,.55)"; c.lineWidth = (dick || 150) + 46; c.stroke(); c.strokeStyle = farbe || "#fff"; c.lineWidth = dick || 150; c.stroke();
  var p = S.punkt(0, 0); an(c, p.x, p.y, p.w, 1, function () { c.fillStyle = "#e0342c"; c.fillRect(-22, -(dick || 150) / 2 - 30, 44, (dick || 150) + 60); }); c.restore(); return s;
}
return { bauen: bauen, vorschau: vorschau, RAND: RD, karte: karte, THEMEN: THEMEN, an: an, leinwand: leinwand };
})();
