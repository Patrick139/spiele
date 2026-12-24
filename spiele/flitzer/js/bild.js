// bild.js — zeichnet jedes Bild: Ausschnitt des Zimmers, Autos, Bewegtes, Funken und die Anzeige (Platz, Runde, Extra, Übersichtskarte).
// Eine Ansicht V = { x, y, b, h } ist ein Rechteck auf dem Schirm (CSS-Punkte) mit eigener Kamera (kx, ky, zoom); bei geteiltem Bild gibt es
// mehrere. dreh = true stellt sie auf den Kopf (zwei Spieler sitzen einander gegenüber).
var BILD = (function () {
"use strict";
var F = FAHRZEUGE, D = DINGE, kreis = F.kreis, kasten = F.kasten, linie = D.linie, PI = Math.PI, PI2 = PI * 2, W = STRECKEN.W, H = STRECKEN.H, DS = STRECKEN.DS;
var FX = [], SPUR = [], spurNr = 0, SPRITES = {};
var STAUB = { kinderzimmer: "210,215,190", fruehstueck: "250,240,220", schreibtisch: "240,240,235", garten: "205,165,105", bad: "235,250,255", christbaum: "255,225,170" };
var REIFEN = { kinderzimmer: "rgba(15,15,25,.4)", fruehstueck: "rgba(110,40,30,.3)", schreibtisch: "rgba(60,70,95,.35)", garten: "rgba(110,72,30,.4)", bad: "rgba(255,255,255,.5)", christbaum: "rgba(60,0,15,.4)" };
function klemm(v, a, b) { return v < a ? a : v > b ? b : v; }

// ---------- vorgezeichnete Autos ----------
function auto(id, farbe, px) {
  px = Math.max(1, Math.min(4, Math.round(px * 4) / 4)); var k = id + "|" + (id === "rennwagen" ? farbe : "") + "|" + px; if (SPRITES[k]) return SPRITES[k];
  var l = KULISSE.leinwand(66 * px, 46 * px), c = l.getContext("2d"); c.translate(l.width / 2, l.height / 2); c.scale(px, px); F.raeder(c, id, 0, true); F.aufbau[id](c, farbe);
  var s = KULISSE.leinwand(76 * px, 56 * px), q = s.getContext("2d"); q.filter = "blur(" + (1.6 * px).toFixed(1) + "px)"; q.drawImage(l, (s.width - l.width) / 2, (s.height - l.height) / 2); q.filter = "none"; q.globalCompositeOperation = "source-in"; q.fillStyle = "#0a0614"; q.fillRect(0, 0, s.width, s.height);
  return (SPRITES[k] = { bild: l, b: 66, h: 46, schatten: s, sb: 76, sh: 56 });
}
var GLUT = {};
function glut(farbe) { if (GLUT[farbe]) return GLUT[farbe]; var l = KULISSE.leinwand(64, 64), c = l.getContext("2d"), g = c.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, "rgba(" + farbe + ",1)"); g.addColorStop(0.35, "rgba(" + farbe + ",.45)"); g.addColorStop(1, "rgba(" + farbe + ",0)"); c.fillStyle = g; c.fillRect(0, 0, 64, 64); return (GLUT[farbe] = l); }
var KEGEL = null;
function kegel() { if (KEGEL) return KEGEL; KEGEL = KULISSE.leinwand(256, 192); var c = KEGEL.getContext("2d"), g = c.createRadialGradient(8, 96, 0, 8, 96, 248); g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(0.55, "rgba(255,255,255,.75)"); g.addColorStop(1, "rgba(255,255,255,0)"); c.filter = "blur(7px)"; c.fillStyle = g; c.beginPath(); c.moveTo(2, 84); c.lineTo(250, 14); c.lineTo(250, 178); c.lineTo(2, 108); c.fill(); return KEGEL; }

// ---------- Funken, Staub, Spritzer ----------
function fx(o) { if (FX.length > 420) FX.splice(0, 30); o.t = 0; FX.push(o); }
function sprueh(x, y, n, tempo, art, farbe, gr, leben, vx, vy) { for (var i = 0; i < n; i++) { var a = Math.random() * PI2, v = tempo * (0.3 + Math.random() * 0.9); fx({ art: art, x: x, y: y, vx: Math.cos(a) * v + (vx || 0), vy: Math.sin(a) * v + (vy || 0), gr: gr * (0.6 + Math.random() * 0.8), leben: leben * (0.6 + Math.random() * 0.7), farbe: Array.isArray(farbe) ? farbe[i % farbe.length] : farbe, w: a }); } }
var BUNT = ["#ff5252", "#ffd23f", "#45d16a", "#4aa8ff", "#c95ff0", "#ff9a2e"];
// Ereignis aus dem Rennen in Sichtbares übersetzen
function ereignis(R, e) {
  var id = R.S.id, st = "rgba(" + STAUB[id] + ",", a = e.nr !== undefined ? R.autos[e.nr] : null;
  if (e.a === "rums") sprueh(e.x, e.y, 3 + e.k / 70, 90, "staub", st, 7, 0.5);
  else if (e.a === "krach") { sprueh(e.x, e.y, 5 + e.k / 40, 190, "funke", ["#fff3b0", "#ffd23f", "#ff9a2e"], 2.4, 0.35); }
  else if (e.a === "bums") sprueh(e.x, e.y, 6, 120, "stern", ["#ffd23f", "#fff"], 5, 0.5);
  else if (e.a === "schleuder" || e.a === "platt") sprueh(e.x, e.y, 12, 170, "stern", ["#ffd23f", "#fff", "#ff9a2e"], 7, 0.8);
  else if (e.a === "sprung") sprueh(e.x, e.y, 6, 70, "staub", st, 8, 0.5);
  else if (e.a === "landen") sprueh(e.x, e.y, 12, 130, "staub", st, 9, 0.55);
  else if (e.a === "kiste") sprueh(e.x, e.y, 16, 200, "schnipsel", BUNT, 5, 0.7);
  else if (e.a === "turbo" || (e.a === "extra" && e.extra === "turbo")) sprueh(a.x, a.y, 10, 120, "staub", "rgba(255,190,80,", 8, 0.5);
  else if (e.a === "extra" && e.extra === "hupe") { [0, 0.09, 0.18].forEach(function (v) { fx({ art: "ring", x: a.x, y: a.y, vx: 0, vy: 0, gr: 235, leben: 0.5, farbe: "#ffd23f", ab: v }); }); }
  else if (e.a === "extra" && e.extra === "schrumpf") { fx({ art: "ring", x: a.x, y: a.y, vx: 0, vy: 0, gr: 520, leben: 0.7, farbe: "#b98cff", ab: 0 }); }
  else if (e.a === "klein") sprueh(e.x, e.y, 10, 110, "stern", ["#b98cff", "#e6d4ff"], 6, 0.6);
  else if (e.a === "kleb") sprueh(e.x, e.y, 10, 90, "tropfen", "#ff6fae", 5, 0.5);
  else if (e.a === "blaseWeg") sprueh(e.x, e.y, 14, 160, "tropfen", "#d8f3ff", 4, 0.4);
  else if (e.a === "blubb") sprueh(e.x, e.y, 6, 80, "tropfen", "#e8f8ff", 3, 0.3);
  else if (e.a === "murmelTrifft") sprueh(e.x, e.y, 10, 200, "funke", ["#8fdcff", "#fff"], 2.6, 0.4);
  else if (e.a === "fall" && e.art === "wasser") { sprueh(e.x, e.y, 24, 190, "tropfen", "#bfe8ff", 6, 0.7); }
  else if (e.a === "zurueck") sprueh(e.x, e.y, 14, 130, "stern", ["#fff", "#ffd23f"], 6, 0.6);
  else if (e.a === "nass") sprueh(e.x, e.y, 10, 120, "tropfen", "#bfe8ff", 4, 0.5);
  else if (e.a === "fleck") { var f = { milch: "#ffffff", tinte: "#26348f", honig: "#ffb020", marmelade: "#d8203a", schaum: "#ffffff", schnee: "#ffffff", pfuetze: "#8fd0ec", sand: "#f0d79c" }[e.art]; if (f) sprueh(e.x, e.y, 12, 130, "tropfen", f, 5, 0.55, a ? a.vx * 0.3 : 0, a ? a.vy * 0.3 : 0); }
  else if (e.a === "raus") { sprueh(a.x, a.y, 20, 190, "stern", ["#ff5252", "#fff"], 7, 0.7); }
  else if (e.a === "zug") sprueh(e.x, e.y, 14, 220, "stern", ["#ffd23f", "#fff", "#ff5252"], 8, 0.8);
  else if (e.a === "ziel" && a && a.mensch) konfetti(a.x, a.y);
  else if (e.a === "punkt") konfetti(R.autos[e.nr].x, R.autos[e.nr].y);
}
function konfetti(x, y) { sprueh(x, y, 70, 420, "schnipsel", BUNT, 7, 1.7); }
function schritt(R, dt) {
  for (var k = FX.length - 1; k >= 0; k--) { var p = FX[k]; if (p.ab > 0) { p.ab -= dt; continue; } p.t += dt; if (p.t >= p.leben) { FX.splice(k, 1); continue; } var f = Math.exp(-3 * dt); p.vx *= f; p.vy *= f; p.x += p.vx * dt; p.y += p.vy * dt; }
  R.autos.forEach(function (a) {
    if (a.raus || a.fall > 0) { a.spurAlt = null; return; }
    var c = Math.cos(a.w), s = Math.sin(a.w), hx = a.x - c * 14, hy = a.y - s * 14, rutscht = a.z <= 0 && a.tempo > 60 && (Math.abs(a.quer || 0) > 58 || a.schleuder > 0);
    if (rutscht) { if (a.spurAlt) for (var q = -1; q <= 1; q += 2) { SPUR[spurNr++ % 360] = [a.spurAlt[0] - a.spurAlt[3] * 10 * q, a.spurAlt[1] + a.spurAlt[2] * 10 * q, hx - s * 10 * q, hy + c * 10 * q, R.t, a.e]; } a.spurAlt = [hx, hy, c, s]; if (Math.random() < dt * 22) sprueh(hx, hy, 1, 30, "staub", "rgba(" + STAUB[R.S.id] + ",", 7, 0.5); } else a.spurAlt = null;
    if (a.z <= 0 && Math.abs(a.d) > R.S.breite + 6 && a.tempo > 110 && Math.random() < dt * 26) sprueh(hx, hy, 1, 40, "staub", "rgba(" + STAUB[R.S.id] + ",", 8, 0.55);
    if (a.turbo > 0 && Math.random() < dt * 60) fx({ art: "glut", x: hx - c * 12, y: hy - s * 12, vx: -c * 80, vy: -s * 80, gr: 11, leben: 0.3, farbe: Math.random() < 0.5 ? "255,170,40" : "255,90,30" });
    if (a.schleuder > 0 && Math.random() < dt * 14) fx({ art: "stern", x: a.x + (Math.random() - 0.5) * 34, y: a.y + (Math.random() - 0.5) * 34, vx: 0, vy: -40, gr: 6, leben: 0.5, farbe: "#ffd23f", w: 0 });
  });
  if (R.S.zug) { var l = RENNEN.zugOrt(R.S.zug, 0, R.t); if (l && Math.random() < dt * 9) fx({ art: "staub", x: l.x + Math.cos(l.w) * 6, y: l.y + Math.sin(l.w) * 6, vx: (Math.random() - 0.5) * 20, vy: -24, gr: 13, leben: 1, farbe: "rgba(255,255,255," }); }
}
function leeren() { FX.length = 0; SPUR.length = 0; spurNr = 0; }
function fxMalen(c, x0, y0, x1, y1) {
  for (var k = 0; k < FX.length; k++) {
    var p = FX[k]; if (p.ab > 0 || (p.art !== "ring" && (p.x < x0 || p.x > x1 || p.y < y0 || p.y > y1))) continue; var q = p.t / p.leben, a = 1 - q;
    if (p.art === "staub") { c.fillStyle = p.farbe + (a * 0.55).toFixed(2) + ")"; c.beginPath(); c.arc(p.x, p.y, p.gr * (0.6 + q * 1.1), 0, PI2); c.fill(); }
    else if (p.art === "glut") { c.globalAlpha = a; c.drawImage(glut(p.farbe), p.x - p.gr, p.y - p.gr, p.gr * 2, p.gr * 2); c.globalAlpha = 1; }
    else if (p.art === "funke") { c.strokeStyle = p.farbe; c.globalAlpha = a; c.lineWidth = p.gr; c.lineCap = "round"; c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(p.x - p.vx * 0.05, p.y - p.vy * 0.05); c.stroke(); c.globalAlpha = 1; }
    else if (p.art === "ring") { c.globalAlpha = a * 0.9; c.strokeStyle = p.farbe; c.lineWidth = 9 * a + 2; c.beginPath(); c.arc(p.x, p.y, p.gr * Math.sqrt(q), 0, PI2); c.stroke(); c.globalAlpha = 1; }
    else { c.globalAlpha = Math.min(1, a * 1.8); c.save(); c.translate(p.x, p.y); c.rotate((p.w || 0) + q * 6); if (p.art === "stern") D.stern(c, 0, 0, 5, p.gr, p.gr * 0.45, 0, p.farbe); else if (p.art === "schnipsel") { c.scale(1, Math.cos(q * 14 + (p.w || 0))); c.fillStyle = p.farbe; c.fillRect(-p.gr / 2, -p.gr / 3, p.gr, p.gr * 0.66); } else { c.fillStyle = p.farbe; c.beginPath(); c.arc(0, 0, p.gr * (1 - q * 0.6), 0, PI2); c.fill(); } c.restore(); c.globalAlpha = 1; }
  }
}

// ---------- ein Auto ----------
function autoMalen(c, R, a, px, V) {
  var gr = (a.klein > 0 ? 0.62 + 0.38 * klemm(1 - a.klein * 3, 0, 1) : 1) * (1 + a.z / 240), alpha = 1, fall = 0;
  if (a.fall > 0) { fall = 1 - a.fall / 0.95; gr *= 1 - fall * 0.85; alpha = 1 - fall * fall; }
  if (a.schutz > 0 && a.schleuder <= 0 && a.fall <= 0 && Math.floor(R.t * 14) % 2) alpha *= 0.5;
  var S = auto(a.fz.id, a.farbe, px * 1.05), w = a.w + a.dreher, c0 = Math.cos(w), s0 = Math.sin(w);
  if (a.mensch && a.fall <= 0) { c.globalAlpha = 0.55; c.drawImage(glut(a.rgb || "255,255,255"), a.x - 44, a.y - 44, 88, 88); c.globalAlpha = 1; }                       // Farbschein unter den Menschen
  if (!fall) { c.save(); c.globalAlpha = 0.4 / (1 + a.z / 60); c.translate(a.x + 3 + a.z * 0.45, a.y + 5 + a.z * 0.7); c.rotate(w); c.scale(gr, gr); c.drawImage(S.schatten, -S.sb / 2, -S.sh / 2, S.sb, S.sh); c.restore(); }
  c.save(); c.globalAlpha = alpha; c.translate(a.x, a.y); c.rotate(w + (fall ? fall * 7 : 0)); c.scale(gr, gr);
  if (a.turbo > 0) { var fl = 16 + Math.random() * 14; c.fillStyle = "#ff7a1e"; c.beginPath(); c.moveTo(-22, -7); c.lineTo(-24 - fl, 0); c.lineTo(-22, 7); c.fill(); c.fillStyle = "#ffe45e"; c.beginPath(); c.moveTo(-22, -4); c.lineTo(-23 - fl * 0.6, 0); c.lineTo(-22, 4); c.fill(); }
  F.raeder(c, a.fz.id, a.lenk, false, true); c.drawImage(S.bild, -S.b / 2, -S.h / 2, S.b, S.h);
  (F.LICHTER[a.fz.id] || []).forEach(function (l) { var hellt = Math.floor(R.t * 5) % 2 === l[3]; kreis(c, l[0], l[1], 2.7, hellt ? "#ffffff" : l[2], "rgba(0,0,40,.6)", 0.7); if (hellt) { c.globalAlpha = alpha * 0.7; c.drawImage(glut(l[2] === "#ff4b4b" ? "255,70,70" : l[2] === "#ffb020" ? "255,170,40" : "70,160,255"), l[0] - 14, l[1] - 14, 28, 28); c.globalAlpha = alpha; } });
  if (a.kleb > 0) { c.strokeStyle = "rgba(255,111,174,.85)"; c.lineWidth = 4; c.lineCap = "round"; for (var i = 0; i < 4; i++) { c.beginPath(); c.moveTo(-14 + i * 9, i % 2 ? 11 : -11); c.lineTo(-30 + i * 8, (i % 2 ? 16 : -16) + Math.sin(R.t * 9 + i) * 2); c.stroke(); } }
  c.restore();
  if (a.schild > 0) { c.save(); c.translate(a.x, a.y); var p = 1 + Math.sin(R.t * 6) * 0.03, r = 34 * p * (a.schild < 1.5 && Math.floor(R.t * 9) % 2 ? 0.92 : 1), g = c.createRadialGradient(-10, -12, 4, 0, 0, r); g.addColorStop(0, "rgba(255,255,255,.5)"); g.addColorStop(0.6, "rgba(170,225,255,.12)"); g.addColorStop(0.9, "rgba(255,170,230,.3)"); g.addColorStop(1, "rgba(150,220,255,.75)"); kreis(c, 0, 0, r, g, "rgba(255,255,255,.8)", 1.6); D.ell(c, -13, -16, 8, 4.5, -0.7, "rgba(255,255,255,.85)"); c.restore(); }
  c.globalAlpha = 1;
}
function nameMalen(c, a, V, text, farbe) {                                               // Name über dem Auto; die Ansicht ist schon gedreht, der Name steht damit richtig für den, dem sie gehört
  var u = 1 / V.zoom; c.save(); c.translate(a.x, a.y); c.scale(u, u); var y = -30 * V.zoom - 9 - a.z * 0.3; c.font = "800 12px system-ui, sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.lineWidth = 3.5; c.lineJoin = "round"; c.strokeStyle = "rgba(10,5,25,.8)"; c.strokeText(text, 0, y); c.fillStyle = farbe || "#fff"; c.fillText(text, 0, y); c.restore();
}

// ---------- Bewegtes im Zimmer ----------
function schattenKreis(c, x, y, r, h) { c.fillStyle = "rgba(10,5,20,.32)"; c.beginPath(); c.arc(x + 3 + (h || 0) * 0.5, y + 5 + (h || 0) * 0.6, r, 0, PI2); c.fill(); }
function rollerMalen(c, r, t) {
  var p = RENNEN.rollerOrt(r, t), was = { r: r.r, laenge: r.laenge, dreh: p.dreh, farbe: r.farbe };
  if (r.laenge) { c.save(); c.translate(p.x + 3, p.y + 5); c.rotate(r.w); kasten(c, -r.laenge / 2, -r.r, r.laenge, r.r * 2, r.r * 0.6, "rgba(10,5,20,.32)"); c.restore(); } else schattenKreis(c, p.x, p.y, r.r, 3);
  c.save(); c.translate(p.x, p.y); c.rotate(r.w); D.male(c, r.art, was); c.restore();
}
function zugMalen(c, Z, t) { for (var j = Z.wagen - 1; j >= 0; j--) { var p = RENNEN.zugOrt(Z, j, t); if (!p) continue; c.save(); c.translate(p.x + 4, p.y + 7); c.rotate(p.w); kasten(c, -27, -16, 54, 32, 6, "rgba(10,5,20,.35)"); c.restore(); c.save(); c.translate(p.x, p.y); c.rotate(p.w); D.male(c, j ? "wagen" : "lok", { n: j }); c.restore(); } }
function uebergangMalen(c, S, t) {                                                       // Andreaskreuz mit Blinklicht: warnt, bevor der Zug kommt
  S.zug.kreuzung.forEach(function (u) {
    var l = RENNEN.zugOrt(S.zug, 0, t), h = RENNEN.zugOrt(S.zug, S.zug.wagen - 1, t), s = l ? l.s : null, ziel = u.s * DS, naht = (s !== null && ziel - s < S.zug.tempo * 1.9 && ziel - s > -S.zug.wagen * 56 - 30) || (s === null && h && ziel - h.s < 200 && h.s < ziel + 30);
    var i = u.i, tx = S.tx[i], ty = S.ty[i], d = S.lim + 21; [[-1, -1], [1, 1]].forEach(function (q) { var x = S.x[i] + tx * 52 * q[0] - ty * d * q[1], y = S.y[i] + ty * 52 * q[0] + tx * d * q[1]; schattenKreis(c, x, y, 14, 4); kreis(c, x, y, 14, "#2a2536", "#fff", 2.4); var an = naht && Math.floor(t * 5) % 2; [-1, 1].forEach(function (k) { var hell = naht && (an ? k > 0 : k < 0); kreis(c, x + k * 5.4, y, 4.4, hell ? "#ff3b30" : "#5a1c20"); if (hell) c.drawImage(glut("255,60,50"), x + k * 5.4 - 17, y - 17, 34, 34); }); });
  });
}
function windMalen(c, w, t) {
  var k = RENNEN.windKraft(w, t); c.save(); c.translate(w.x, w.y);
  c.fillStyle = "rgba(10,5,20,.3)"; c.beginPath(); c.arc(38, 12, 46, 0, PI2); c.fill(); kasten(c, -18, -108, 34, 230, 15, "rgba(10,5,20,.28)");
  kreis(c, 32, 0, 46, D.rund(c, 32, 0, 46, "#e8edf4", "#fff", "#a8b4c4"), "rgba(40,50,70,.6)", 2.5); kasten(c, -4, -18, 42, 36, 9, "#3f8fe8", "rgba(20,40,80,.7)", 2.5); kasten(c, -24, -112, 30, 224, 14, "rgba(225,238,252,.9)", "rgba(40,60,90,.7)", 3);
  c.save(); c.beginPath(); c.rect(-22, -108, 26, 216); c.clip(); var ph = t * (k > 0 ? 26 : 3); for (var i = 0; i < 4; i++) { var y = Math.sin(ph + i * PI / 2) * 98; kasten(c, -17, Math.min(0, y), 16, Math.abs(y), 6, k > 0 ? "rgba(63,143,232,.35)" : "rgba(63,143,232,.8)"); } c.restore();
  for (i = -96; i <= 96; i += 16) linie(c, [-22, i, 4, i], "rgba(40,60,90,.35)", 1.8);
  if (k > 0) { c.lineCap = "round"; for (i = 0; i < 26; i++) { var q = (t * 1.35 + i * 0.137) % 1, y0 = ((i * 0.618) % 1 * 2 - 1) * w.halb * 0.86, x = -50 - q * w.weit * 0.92, l = 60 + (i % 4) * 22, yy = y0 * (0.42 + q * 0.62); c.strokeStyle = "rgba(255,255,255," + (k * 0.55 * Math.sin(q * PI) * (1 - Math.pow(y0 / w.halb, 2))).toFixed(2) + ")"; c.lineWidth = 3 + i % 3; c.beginPath(); c.moveTo(x, yy); c.quadraticCurveTo(x - l / 2, yy + Math.sin(t * 7 + i) * 7, x - l, yy + (y0 > 0 ? 5 : -5)); c.stroke(); } }
  c.restore();
}
function sprengerMalen(c, s, t) {
  c.save(); c.translate(s.x, s.y);
  for (var j = 0; j < 2; j++) for (var i = 0; i < 34; i++) { var q = ((i / 34 + t * 1.5) % 1 + 1) % 1, r = 24 + q * (s.r - 24), a = t * s.tempo + j * PI - q * 0.17 + Math.sin(i * 7.7) * 0.075 * (0.5 + q), g = 2.6 + q * 4.4; c.fillStyle = "rgba(225,246,255," + (0.85 * (1 - q * 0.72)).toFixed(2) + ")"; c.beginPath(); c.arc(Math.cos(a) * r, Math.sin(a) * r, g, 0, PI2); c.fill(); }
  c.rotate(t * s.tempo); schattenKreis(c, 0, 0, 17, 2); kreis(c, 0, 0, 17, "#ffb71e", "rgba(90,50,0,.7)", 2.4); kasten(c, -30, -5, 60, 10, 5, "#e8edf4", "rgba(40,60,90,.7)", 2); kreis(c, 0, 0, 7, "#e8453c", "rgba(90,0,0,.6)", 1.6); c.restore();
}

// ---------- die Ansicht ----------
function boden(c, B, x0, y0, x1, y1) { var r = KULISSE.RAND, a = Math.max(-r, x0), b = Math.max(-r, y0), e = Math.min(W + r, x1), f = Math.min(H + r, y1); if (e <= a || f <= b) return; c.drawImage(B.boden, (a + r) * B.px, (b + r) * B.px, (e - a) * B.px, (f - b) * B.px, a, b, e - a, f - b); }
function ansicht(c, R, B, V, dpr, opt) {
  var S = R.S, t = R.t, z = V.zoom, hb = V.b / 2 / z, hh = V.h / 2 / z, wx = V.wackeln ? (Math.random() - 0.5) * V.wackeln : 0, wy = V.wackeln ? (Math.random() - 0.5) * V.wackeln : 0, kx = V.kx + wx, ky = V.ky + wy, x0 = kx - hb, x1 = kx + hb, y0 = ky - hh, y1 = ky + hh, k, o;
  var drin = function (x, y, r) { return x > x0 - r && x < x1 + r && y > y0 - r && y < y1 + r; };
  c.save(); c.beginPath(); c.rect(V.x, V.y, V.b, V.h); c.clip(); c.translate(V.x + V.b / 2, V.y + V.h / 2); if (V.dreh) c.rotate(PI); c.save(); c.scale(z, z); c.translate(-kx, -ky);
  var r0 = KULISSE.RAND; if (x0 < -r0 || y0 < -r0 || x1 > W + r0 || y1 > H + r0) { c.fillStyle = "#1a1226"; c.fillRect(x0, y0, x1 - x0, y1 - y0); }
  boden(c, B, x0, y0, x1, y1);
  // Reifenspuren (unten; auf der Brücke liegt ihr Bild darüber)
  var spuren = function (e) { c.strokeStyle = REIFEN[S.id]; c.lineWidth = 4.4; c.lineCap = "butt"; for (var i = 0; i < SPUR.length; i++) { var p = SPUR[i]; if (!p || p[5] !== e || t - p[4] > 9 || !drin(p[0], p[1], 10)) continue; c.globalAlpha = Math.min(1, (9 - t + p[4]) / 3); c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(p[2], p[3]); c.stroke(); } c.globalAlpha = 1; };
  spuren(0);
  S.turbo.forEach(function (p) {                                                          // Schubpfeile laufen nach vorn
    if (!drin(p.x, p.y, 50)) return; c.save(); c.translate(p.x, p.y); c.rotate(p.w); kasten(c, -34, -26, 68, 52, 9, "rgba(255,120,30,.9)", "rgba(255,240,170,.9)", 2.6);
    for (var i = 0; i < 3; i++) { c.globalAlpha = 0.35 + 0.65 * Math.max(0, Math.sin(t * 9 - i * 1.1)); c.fillStyle = "#fff3a0"; c.beginPath(); var x = -25 + i * 18; c.moveTo(x, -17); c.lineTo(x + 7, -17); c.lineTo(x + 17, 0); c.lineTo(x + 7, 17); c.lineTo(x, 17); c.lineTo(x + 10, 0); c.fill(); } c.restore();
  });
  R.gummis.forEach(function (g) { if (!drin(g.x, g.y, 30)) return; c.save(); c.translate(g.x, g.y); D.male(c, "kaugummi", { w: g.w }); c.restore(); });
  R.streu.forEach(function (s) { if (s.weg > 0 || !drin(s.x, s.y, 25)) return; if (s.art !== "blase") schattenKreis(c, s.x - 1, s.y - 2, s.r * 0.95); c.save(); c.translate(s.x, s.y + (s.art === "blase" ? Math.sin(t * 2 + s.ton * 2) * 3 : 0)); c.rotate(s.w); D.streu(c, s.art, s.ton); c.restore(); });
  if (R.extras) S.kisten.forEach(function (q, i) { if (R.kisten[i].bis > t || !drin(q.x, q.y, 25)) return; schattenKreis(c, q.x, q.y + 3, 12, 5); c.save(); c.translate(q.x, q.y); D.male(c, "kiste", { t: t + i * 0.7 }); c.restore(); });
  S.roller.forEach(function (r) { if (drin(r.x, r.y, 190)) rollerMalen(c, r, t); });
  S.kreisel.forEach(function (r) { if (!drin(r.x, r.y, 190)) return; for (var j = 0; j < r.n; j++) { var p = RENNEN.kreiselOrt(r, j, t); schattenKreis(c, p.x, p.y, 17, 1); c.save(); c.translate(p.x, p.y); c.rotate(p.w + (r.art === "ente" ? Math.sin(t * 9 + j) * 0.12 : 0)); D.male(c, r.art, { t: t }); c.restore(); } });
  if (S.zug) uebergangMalen(c, S, t);
  if (S.def.wind) windMalen(c, S.def.wind, t);
  var px = z * dpr, eigene = opt.namen, autos = function (e) { R.autos.forEach(function (a) { if (a.raus || a.e !== e || a.z > 20 || !drin(a.x, a.y, 60)) return; autoMalen(c, R, a, px, V); }); };
  var murmeln = function (e) { R.murmeln.forEach(function (m) { if (m.e !== e || !drin(m.x, m.y, 20)) return; schattenKreis(c, m.x, m.y, 12, 1); c.save(); c.translate(m.x, m.y); c.rotate(m.w); D.male(c, "murmel", { dreh: m.dreh }); c.restore(); }); };
  autos(0); murmeln(0);
  if (B.oben) { o = B.oben; if (drin(o.x + o.b / 2, o.y + o.h / 2, Math.max(o.b, o.h) / 2)) { c.drawImage(o.bild, o.x, o.y, o.b, o.h); spuren(1); } autos(1); murmeln(1); }
  R.autos.forEach(function (a) { if (!a.raus && a.z > 20 && drin(a.x, a.y, 60)) autoMalen(c, R, a, px, V); });
  if (S.zug) zugMalen(c, S.zug, t);
  if (S.def.sprenger && drin(S.def.sprenger.x, S.def.sprenger.y, S.def.sprenger.r)) sprengerMalen(c, S.def.sprenger, t);
  fxMalen(c, x0 - 30, y0 - 30, x1 + 30, y1 + 30);
  if (S.def.licht) dunkel(c, R, B, V, x0, y0, x1, y1);
  if (eigene) R.autos.forEach(function (a) { if (a.raus || a.fall > 0 || !a.mensch || (a.nr === V.nr && !opt.alleNamen) || !drin(a.x, a.y, 20)) return; nameMalen(c, a, V, a.name, a.farbe2); });
  c.restore(); c.restore();
}
// Dunkelheit mit Scheinwerfern: kleines Zwischenbild, aus dem das Licht ausgeschnitten wird
var NACHT = null;
function dunkel(c, R, B, V, x0, y0, x1, y1) {
  var d = RENNEN.dunkelheit(R.D.licht, R.t); if (d <= 0) return;
  var s = 0.34, b = Math.max(2, Math.ceil((x1 - x0) * V.zoom * s)), h = Math.max(2, Math.ceil((y1 - y0) * V.zoom * s)); if (!NACHT) NACHT = KULISSE.leinwand(b, h); if (NACHT.width < b || NACHT.height < h) { NACHT.width = Math.max(NACHT.width, b); NACHT.height = Math.max(NACHT.height, h); }
  var n = NACHT.getContext("2d"), k = b / (x1 - x0); n.setTransform(1, 0, 0, 1, 0, 0); n.globalCompositeOperation = "source-over"; n.globalAlpha = 1; n.clearRect(0, 0, b, h); n.fillStyle = "rgba(8,5,34," + (0.85 * d).toFixed(3) + ")"; n.fillRect(0, 0, b, h);
  n.globalCompositeOperation = "destination-out"; n.setTransform(k, 0, 0, k, -x0 * k, -y0 * k);
  R.autos.forEach(function (a) { if (a.raus || a.fall > 0) return; n.save(); n.translate(a.x, a.y); n.rotate(a.w + a.dreher); n.globalAlpha = 0.95; n.drawImage(kegel(), 14, -105, 280, 210); n.globalAlpha = 0.7; n.drawImage(glut("255,255,255"), -48, -48, 96, 96); n.restore(); });
  n.globalAlpha = 0.6; [[180, 860], [2220, 860]].forEach(function (p) { var g = 190 + Math.sin(R.t * 11 + p[0]) * 9; n.drawImage(glut("255,255,255"), p[0] - g, p[1] - g, g * 2, g * 2); }); n.globalAlpha = 0.55; n.drawImage(glut("255,255,255"), 1200 - 330, 702 - 330, 660, 660);
  c.drawImage(NACHT, 0, 0, b, h, x0, y0, x1 - x0, y1 - y0);
  c.save(); c.globalCompositeOperation = "lighter"; (B.lichter || []).forEach(function (l, i) { if (l.x < x0 || l.x > x1 || l.y < y0 || l.y > y1) return; c.globalAlpha = d * (0.55 + 0.35 * Math.sin(R.t * 3 + i * 1.7)); c.drawImage(glut(l.f), l.x - 24, l.y - 24, 48, 48); });
  c.globalAlpha = d * 0.8; [[180, 860], [2220, 860]].forEach(function (p) { c.drawImage(glut("255,170,60"), p[0] - 50, p[1] - 50, 100, 100); }); c.restore();
}

// ---------- Anzeige je Ansicht (CSS-Punkte, Ursprung links oben in der Ansicht); den Knopf für das Extra zeichnet spiel.js je Bedienfläche ----------
function schrift(c, s, x, y, gr, farbe, aus, dick, rand) { c.font = (dick || 900) + " " + gr + "px system-ui, 'Segoe UI', Roboto, sans-serif"; c.textAlign = aus || "left"; c.textBaseline = "middle"; c.lineJoin = "round"; c.lineWidth = rand === undefined ? Math.max(3, gr * 0.17) : rand; c.strokeStyle = "rgba(15,8,35,.85)"; c.strokeText(s, x, y); c.fillStyle = farbe; c.fillText(s, x, y); }
var PLATZFARBE = ["#ffd23f", "#e4ecf6", "#ffae6b", "#ffffff", "#ffffff"];
function knopfLage(V) { var r = klemm(Math.min(V.b, V.h) * 0.115, 33, 50), rand = r * 0.42 + 6; return { x: V.b - r - rand - (V.rechts || 0), y: V.h - r - rand - (V.unten || 0), r: r }; }
function anzeige(c, R, B, V, a, opt) {
  var klein = Math.min(V.b, V.h) < 300 || V.b * V.h < 170000, g = klein ? 0.78 : 1, l = 10 + (V.links || 0), o = 8 + (V.oben || 0);
  c.save(); c.beginPath(); c.rect(V.x, V.y, V.b, V.h); c.clip(); if (V.dreh) { c.translate(V.x + V.b, V.y + V.h); c.rotate(PI); } else c.translate(V.x, V.y);
  if (R.modus === "rennen") {
    schrift(c, a.platz + ".", l, o + 25 * g, 46 * g, PLATZFARBE[a.platz - 1] || "#fff"); var br = c.measureText(a.platz + ".").width;
    schrift(c, a.fertig ? "im Ziel" : "Runde " + klemm(Math.max(0, a.runde) + 1, 1, R.runden) + "/" + R.runden, l + br + 9, o + 15 * g, 16 * g, "#fff", "left", 800); schrift(c, zeit(a.fertig ? a.zeit : Math.max(0, R.t)), l + br + 9, o + 36 * g, 14 * g, "#cfe6ff", "left", 700);
    // Übersichtskarte
    var kb = (klein ? 74 : 108), kh = kb * H / W, kx = V.b - kb - 8 - (V.rechts || 0), ky = o + (opt.kopf ? 46 : 0); F.rr(c, kx - 3, ky - 3, kb + 6, kh + 6, 9); c.fillStyle = "rgba(20,10,48,.5)"; c.fill(); c.globalAlpha = 0.9; if (!B.karte || B.karteB !== kb) { var kl = KULISSE.leinwand(kb * 3, kh * 3), kc = kl.getContext("2d"); KULISSE.karte(kc, R.S, kl.width, kl.height, "rgba(255,255,255,.9)", 104); B.karte = kl; B.karteB = kb; } c.drawImage(B.karte, kx, ky, kb, kh); c.globalAlpha = 1;
    var s = kb / W; R.autos.slice().sort(function (p, q) { return (p === a) - (q === a); }).forEach(function (q) { if (q.fall > 0) return; kreis(c, kx + q.x * s, ky + q.y * s, q === a ? 4.4 : 3, q.farbe2 || q.farbe, q === a ? "#fff" : "rgba(15,8,35,.8)", q === a ? 1.8 : 1); });
  }
  c.restore();
}
function extraKnopf(c, R, k, a, opt) {                                                  // k = { x, y, r }
  if (!R.extras) return; var hat = a.extra || a.wuerfelt > 0, p = a.extra ? 1 + Math.sin(R.t * 7) * 0.045 : 1; c.save(); c.translate(k.x, k.y); c.scale(p, p); c.globalAlpha = hat ? 1 : 0.42;
  kreis(c, 0, 0, k.r, hat ? "rgba(40,22,86,.88)" : "rgba(20,12,40,.55)", a.extra ? "#ffd23f" : "rgba(255,255,255,.6)", a.extra ? 5 : 2.5);
  if (hat) { var ids = Object.keys(D.ZEICHEN), id = a.extra || ids[Math.floor(R.t * 14) % ids.length]; c.save(); c.scale(k.r / 28, k.r / 28); D.ZEICHEN[id](c); c.restore(); if (a.extra) { c.globalAlpha = 1; schrift(c, RENNEN.EXTRAS[a.extra].name, 0, -k.r - 13, 13, "#ffe9a0", "center", 800); if (opt.taste) schrift(c, opt.taste, 0, k.r + 12, 11, "#fff", "center", 700); } }
  else schrift(c, "?", 0, 1, k.r * 0.8, "rgba(255,255,255,.85)", "center", 900, 0);
  c.restore();
}
function zeit(s) { if (s === null || s === undefined) return "–"; var m = Math.floor(s / 60), r = s - m * 60; return m + ":" + (r < 10 ? "0" : "") + r.toFixed(1).replace(".", ","); }
// Meldung mitten in der Ansicht: springt auf und verblasst (alter in Sekunden)
function meldung(c, V, text, farbe, alter, dauer, gr, unten) {
  var q = alter / dauer; if (q >= 1) return; var s = alter < 0.16 ? 0.4 + alter / 0.16 * 0.75 : alter < 0.26 ? 1.15 - (alter - 0.16) * 1.5 : 1, a = q > 0.75 ? (1 - q) * 4 : 1; c.save(); c.translate(V.x + V.b / 2, V.y + V.h / 2); if (V.dreh) c.rotate(PI); c.translate(0, (unten ? 0.24 : -0.2) * V.h); c.scale(s, s); c.globalAlpha = a; var g = gr || 40; c.font = "900 " + g + "px system-ui, sans-serif"; var b = c.measureText(text).width; if (b > V.b * 0.9) g *= V.b * 0.9 / b; schrift(c, text, 0, 0, g, farbe || "#fff", "center"); c.restore();
}
return { ansicht: ansicht, anzeige: anzeige, extraKnopf: extraKnopf, knopfLage: knopfLage, meldung: meldung, ereignis: ereignis, schritt: schritt, leeren: leeren, zeit: zeit, schrift: schrift, konfetti: konfetti, autoMalen: autoMalen, boden: boden, FX: FX, glut: glut };
})();
