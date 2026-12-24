// fahrzeuge.js — die Spielzeugautos: Werte fürs Fahren und die Zeichnung von oben.
// Maße wie auf der Strecke: Mitte bei 0/0, x zeigt nach vorn, ein Auto ist rund 46 lang und 26 breit.
//   tempo  Höchsttempo      zug   wie schnell es das Tempo erreicht      griff  Haftung je Sekunde (weniger = rutscht mehr)
//   dreh   Wendigkeit       masse schwer schiebt leicht weg              neben  Tempo neben der Straße (1 = normal, mehr = besser)
// Jedes Auto kann eine Sache besonders gut (kann); die Wirkung steht in physik.js. Die Punkte (1 bis 5) sind nur für die Anzeige im Menü.
var FAHRZEUGE = (function () {
"use strict";
var LISTE = [
  { id: "rettung", name: "Rettungswagen", kurz: "Rettung", kann: "steht nach Unfällen doppelt so schnell wieder auf", tempo: 372, zug: 2.0, griff: 26, dreh: 3.35, masse: 1.25, neben: 1, punkte: [4, 4, 4] },
  { id: "feuerwehr", name: "Feuerwehr", kurz: "Feuerwehr", kann: "schwer: schiebt alle zur Seite", tempo: 378, zug: 1.7, griff: 25, dreh: 3.1, masse: 2.1, neben: 1, punkte: [4, 2, 3] },
  { id: "polizei", name: "Polizei", kurz: "Polizei", kann: "Turbo hält länger", tempo: 376, zug: 2.1, griff: 26, dreh: 3.35, masse: 1.1, neben: 1, punkte: [4, 4, 4] },
  { id: "rennwagen", name: "Rennwagen", kurz: "Rennwagen", kann: "der Schnellste, aber leicht und rutschig", tempo: 390, zug: 2.3, griff: 20, dreh: 3.5, masse: 0.8, neben: 0.86, punkte: [5, 5, 2] },
  { id: "muellauto", name: "Müllauto", kurz: "Müllauto", kann: "Kaugummi und Honig machen ihm nichts", tempo: 368, zug: 1.75, griff: 30, dreh: 3.15, masse: 1.9, neben: 1, punkte: [3, 3, 5] },
  { id: "traktor", name: "Traktor", kurz: "Traktor", kann: "neben der Straße genauso schnell", tempo: 362, zug: 2.3, griff: 31, dreh: 3.3, masse: 1.6, neben: 1.7, punkte: [3, 5, 5] },
  { id: "eiswagen", name: "Eiswagen", kurz: "Eiswagen", kann: "rutscht nicht auf Milch, Schaum und Schnee", tempo: 372, zug: 1.95, griff: 25, dreh: 3.35, masse: 1.2, neben: 1, punkte: [4, 4, 3] },
  { id: "monster", name: "Monstertruck", kurz: "Monster", kann: "rollt über Hindernisse und springt weiter", tempo: 370, zug: 1.95, griff: 26, dreh: 3.3, masse: 1.5, neben: 1.2, punkte: [4, 4, 4] }
];
var nach = {}; LISTE.forEach(function (f) { nach[f.id] = f; });
function hol(id) { return nach[id] || LISTE[0]; }

// ---------- Zeichnen ----------
var PI = Math.PI;
function rr(c, x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
function kasten(c, x, y, w, h, r, farbe, rand, dick) { rr(c, x, y, w, h, r); c.fillStyle = farbe; c.fill(); if (rand) { c.strokeStyle = rand; c.lineWidth = dick || 1; c.stroke(); } }
function kreis(c, x, y, r, farbe, rand, dick) { c.beginPath(); c.arc(x, y, r, 0, 2 * PI); c.fillStyle = farbe; c.fill(); if (rand) { c.strokeStyle = rand; c.lineWidth = dick || 1; c.stroke(); } }
function lack(c, b, hell, mitte, dunkel) { var g = c.createLinearGradient(0, -b, 0, b); g.addColorStop(0, hell); g.addColorStop(0.35, mitte); g.addColorStop(1, dunkel); return g; }      // Licht von oben links
function scheibe(c, x, y, w, h, r) { var g = c.createLinearGradient(x, y, x + w, y + h); g.addColorStop(0, "#d8f3ff"); g.addColorStop(0.45, "#6fb7dd"); g.addColorStop(1, "#2f6f98"); kasten(c, x, y, w, h, r, g, "rgba(20,40,60,.75)", 0.9); }
function lampen(c, x, y, b) { kasten(c, x - 2.2, -y - b / 2, 3, b, 1.2, "#fff6c2", "rgba(90,70,0,.5)", 0.5); kasten(c, x - 2.2, y - b / 2, 3, b, 1.2, "#fff6c2", "rgba(90,70,0,.5)", 0.5); }
function schluss(c, x, y, b) { kasten(c, x, -y - b / 2, 2, b, 0.8, "#ff4338"); kasten(c, x, y - b / 2, 2, b, 0.8, "#ff4338"); }
function mische(f, g, a) { var p = function (s) { var n = parseInt(s.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }, x = p(f), y = p(g); return "rgb(" + x.map(function (v, i) { return Math.round(v + (y[i] - v) * a); }).join(",") + ")"; }
function hell(f, a) { return mische(f, "#ffffff", a); }
function dunkel(f, a) { return mische(f, "#000000", a); }
var RAND = "rgba(25,20,40,.8)";

// Räder: [x, y, Länge, Breite, lenkt]
var RAEDER = {
  rettung: [[14, 12.2, 9, 4.6, 1], [-14, 12.2, 9, 4.6, 0]], feuerwehr: [[16, 12.2, 9.5, 4.8, 1], [-15, 12.2, 9.5, 4.8, 0]], polizei: [[13.5, 11.6, 9, 4.6, 1], [-13.5, 11.6, 9, 4.6, 0]],
  rennwagen: [[14, 11, 9, 5.4, 1], [-14.5, 11, 10.5, 6.6, 0]], muellauto: [[15, 12.2, 9.5, 4.8, 1], [-11, 12.2, 9.5, 4.8, 0], [-19, 12.2, 8, 4.8, 0]], traktor: [[15, 9.5, 8.5, 4.4, 1], [-10, 12.6, 18, 7.6, 0]],
  eiswagen: [[13.5, 12.4, 9, 4.6, 1], [-14, 12.4, 9, 4.6, 0]], monster: [[14.5, 14.2, 15.5, 8.6, 1], [-14.5, 14.2, 15.5, 8.6, 0]]
};
// Blinklichter: [x, y, Farbe, Takt]
var LICHTER = { rettung: [[9, -6.5, "#3aa0ff", 0], [9, 6.5, "#3aa0ff", 1]], feuerwehr: [[15, -7, "#3aa0ff", 0], [15, 7, "#3aa0ff", 1]], polizei: [[0, -5, "#3aa0ff", 0], [0, 5, "#ff4b4b", 1]], muellauto: [[12, 0, "#ffb020", 0]] };

function rad(c, l, b, felge) {
  kasten(c, -l / 2, -b / 2, l, b, 1.8, "#26232e", "#0d0b12", 0.6);
  c.strokeStyle = "rgba(255,255,255,.18)"; c.lineWidth = 0.7; for (var x = -l / 2 + 2; x < l / 2 - 0.5; x += 2.4) { c.beginPath(); c.moveTo(x, -b / 2 + 0.7); c.lineTo(x, b / 2 - 0.7); c.stroke(); }
  if (felge) kasten(c, -l * 0.22, -b * 0.28, l * 0.44, b * 0.56, 1, felge);
}
function raeder(c, id, lenk, nurFest, nurLenk) {
  RAEDER[id].forEach(function (r) {
    if ((nurFest && r[4]) || (nurLenk && !r[4])) return;
    for (var s = -1; s <= 1; s += 2) { c.save(); c.translate(r[0], r[1] * s); if (r[4]) c.rotate(lenk * 0.45); rad(c, r[2], r[3], id === "traktor" ? "#e8503a" : id === "monster" ? "#ffd23f" : null); c.restore(); }
  });
}

var MALE = {
  rettung: function (c) {
    kasten(c, -24, -12.5, 48, 25, 5, lack(c, 12.5, "#ffffff", "#f7f5ee", "#cfcbbf"), RAND, 1.2);
    kasten(c, -23.4, -11.9, 34, 3.4, 1.5, "#e8352e"); kasten(c, -23.4, 8.5, 34, 3.4, 1.5, "#e8352e");                         // rote Streifen an den Seiten
    c.fillStyle = "#ffd23f"; for (var x = -21; x < 8; x += 6) { c.fillRect(x, -11.9, 3, 3.4); c.fillRect(x, 8.5, 3, 3.4); }
    kasten(c, -20, -7.4, 25, 14.8, 3, "#fffdf6", "rgba(0,0,0,.18)", 0.8);
    kreis(c, -8, 0, 6.2, "#e8352e", "rgba(90,0,0,.4)", 0.6); c.fillStyle = "#fff"; c.fillRect(-9.4, -4.4, 2.8, 8.8); c.fillRect(-12.4, -1.4, 8.8, 2.8);
    kasten(c, 6.6, -9.6, 5, 19.2, 2, "#d9e2ea", "rgba(0,0,0,.35)", 0.6);
    scheibe(c, 12.6, -9.6, 5.6, 19.2, 2.2); lampen(c, 23.6, 8.4, 4.4); schluss(c, -24, 9, 4);
  },
  feuerwehr: function (c) {
    kasten(c, -26, -12.5, 52, 25, 4, lack(c, 12.5, "#ff6a55", "#e02a22", "#9c1712"), RAND, 1.2);
    kasten(c, 9, -12, 1.6, 24, 0.5, "rgba(60,0,0,.5)"); kasten(c, -25.4, -11.8, 34, 2.6, 1, "#fff2d8"); kasten(c, -25.4, 9.2, 34, 2.6, 1, "#fff2d8");
    kasten(c, -23, -7.6, 30, 15.2, 2, "#b41d17", "rgba(0,0,0,.25)", 0.6);
    c.strokeStyle = "#8d96a3"; c.lineWidth = 2.6; c.beginPath(); c.moveTo(-25, -3.4); c.lineTo(17, -3.4); c.moveTo(-25, 3.4); c.lineTo(17, 3.4); c.stroke();                                           // Leiter
    c.strokeStyle = "#e9eef4"; c.lineWidth = 1.5; c.stroke(); c.beginPath(); for (var x = -23; x <= 15; x += 4.6) { c.moveTo(x, -3.4); c.lineTo(x, 3.4); } c.stroke();
    kreis(c, -14, 0, 4.4, "#c9d1da", "rgba(0,0,0,.35)", 0.8);
    scheibe(c, 19, -9.8, 4.6, 19.6, 1.8); lampen(c, 26, 8.6, 4.6); schluss(c, -26, 9.4, 3.6);
  },
  polizei: function (c) {
    kasten(c, -23, -11.5, 46, 23, 7.5, lack(c, 11.5, "#ffffff", "#eef2f7", "#b9c3d0"), RAND, 1.2);
    c.save(); rr(c, -23, -11.5, 46, 23, 7.5); c.clip(); c.fillStyle = "#1f5fc4"; c.fillRect(-24, -12, 48, 5); c.fillRect(-24, 7, 48, 5); c.fillStyle = "#e8352e"; c.fillRect(-24, -7, 48, 1.7); c.fillRect(-24, 5.3, 48, 1.7); c.restore();
    kasten(c, -13, -8.6, 23, 17.2, 4.5, "#f9fbff", "rgba(0,0,0,.3)", 0.8);
    scheibe(c, 5.4, -8, 6, 16, 2.6); scheibe(c, -15, -7.4, 4.6, 14.8, 2);
    kasten(c, -2.4, -8.2, 4.8, 16.4, 1.6, "#27324a", "rgba(0,0,0,.5)", 0.6);
    c.save(); c.translate(17, 0); c.rotate(PI / 2); c.fillStyle = "#1f5fc4"; c.font = "900 3.7px system-ui, sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("POLIZEI", 0, 0); c.restore();
    lampen(c, 22.6, 7.4, 4.4); schluss(c, -23, 7.6, 4);
  },
  rennwagen: function (c, f) {
    kasten(c, 18, -11.5, 5.4, 23, 1.6, dunkel(f, 0.2), RAND, 1);                                                                      // Frontflügel
    kasten(c, -24, -10.5, 6, 21, 1.4, dunkel(f, 0.3), RAND, 1);
    c.strokeStyle = "#454052"; c.lineWidth = 1.6; c.beginPath(); c.moveTo(14, -10); c.lineTo(12, 10); c.moveTo(-14, -10); c.lineTo(-14, 10); c.stroke();
    c.beginPath(); c.moveTo(23, -2.4); c.quadraticCurveTo(8, -4.5, 4, -7); c.quadraticCurveTo(-4, -9.5, -12, -8); c.lineTo(-20, -4.5); c.lineTo(-20, 4.5); c.lineTo(-12, 8); c.quadraticCurveTo(-4, 9.5, 4, 7); c.quadraticCurveTo(8, 4.5, 23, 2.4); c.closePath();
    c.fillStyle = lack(c, 9, hell(f, 0.5), f, dunkel(f, 0.35)); c.fill(); c.strokeStyle = RAND; c.lineWidth = 1.1; c.stroke();
    c.fillStyle = "#fff"; c.beginPath(); c.moveTo(22, -1.2); c.lineTo(6, -2.2); c.lineTo(6, 2.2); c.lineTo(22, 1.2); c.fill(); c.fillRect(-19, -1.6, 8, 3.2);
    kasten(c, -6.5, -4.6, 9.5, 9.2, 4, "#1b1826", "rgba(0,0,0,.6)", 0.6);
    kreis(c, -2.4, 0, 3.7, "#ffe45e", "rgba(60,40,0,.7)", 0.8); kasten(c, -0.8, -2.6, 2, 5.2, 1, "#3b4660");
  },
  muellauto: function (c) {
    kasten(c, 10.5, -12, 14.5, 24, 4.5, lack(c, 12, "#ffc27a", "#ff8a1e", "#c25a06"), RAND, 1.2);
    kasten(c, -23, -12.6, 32, 25.2, 3, lack(c, 12.6, "#ffb866", "#f57f17", "#b85506"), RAND, 1.2);
    c.strokeStyle = "rgba(120,50,0,.45)"; c.lineWidth = 1.2; c.beginPath(); for (var x = -17; x < 8; x += 5) { c.moveTo(x, -11.4); c.lineTo(x, 11.4); } c.stroke();
    kasten(c, -19, -5.6, 24, 11.2, 2, "rgba(255,255,255,.3)"); c.fillStyle = "#fff"; c.strokeStyle = "#fff"; c.lineWidth = 1.5;                                           // Pfeilkreis
    for (var k = 0; k < 3; k++) { c.save(); c.translate(-7, 0); c.rotate(k * 2.094); c.beginPath(); c.arc(0, 0, 3.6, -0.3, 1.25); c.stroke(); c.beginPath(); c.moveTo(-0.3, 5.6); c.lineTo(-0.2, 1.7); c.lineTo(-3, 3.8); c.fill(); c.restore(); }
    kasten(c, -26, -11.4, 5, 22.8, 1.6, "#39424f", RAND, 1); c.fillStyle = "#ffd23f"; for (var y = -10; y < 10; y += 5.2) c.fillRect(-25.4, y, 3.8, 2.6);
    scheibe(c, 18, -9.6, 4.8, 19.2, 2); lampen(c, 25, 8.4, 4.4); schluss(c, -26.4, 9.6, 3);
  },
  traktor: function (c) {
    kasten(c, -20, -8, 16, 16, 4, "#3a3f4a", RAND, 1);
    kasten(c, -4, -6.6, 27, 13.2, 4, lack(c, 6.6, "#a9e07a", "#4fae32", "#2c6f1b"), RAND, 1.2);
    c.strokeStyle = "rgba(20,60,10,.5)"; c.lineWidth = 1; c.beginPath(); c.moveTo(0, -3); c.lineTo(19, -3); c.moveTo(0, 3); c.lineTo(19, 3); c.stroke();
    kasten(c, 20.6, -4.6, 3, 9.2, 1.2, "#2c3440"); kreis(c, 7, -4.6, 2, "#2c2833", "#11101a", 0.6);
    kasten(c, -18, -13.6, 13, 4, 2, "#4fae32", RAND, 0.8); kasten(c, -18, 9.6, 13, 4, 2, "#4fae32", RAND, 0.8);
    kreis(c, -10.5, 0, 6.8, "#e9c46a", "rgba(80,50,0,.6)", 0.9); kreis(c, -10.5, 0, 3.9, "#f4dc9a", "rgba(80,50,0,.4)", 0.7);                                             // Strohhut
    c.strokeStyle = "#1d1a26"; c.lineWidth = 1.5; c.beginPath(); c.arc(-1.6, 0, 3.2, -1.3, 1.3); c.stroke(); lampen(c, 22.4, 4.6, 2.6);
  },
  eiswagen: function (c) {
    kasten(c, -24, -12.6, 47, 25.2, 6, lack(c, 12.6, "#fff0f6", "#ff9cc4", "#d1608f"), RAND, 1.2);
    c.save(); rr(c, -23.4, -12, 34, 24, 5); c.clip(); for (var y = -12, k = 0; y < 12; y += 4, k++) { c.fillStyle = k % 2 ? "#ffffff" : "#8fe3d0"; c.fillRect(-23.4, y, 34, 4); } c.restore();
    c.strokeStyle = "rgba(60,20,50,.35)"; c.lineWidth = 0.8; rr(c, -23.4, -12, 34, 24, 5); c.stroke();
    c.beginPath(); c.moveTo(-21, 0); c.lineTo(-6.5, -5); c.lineTo(-6.5, 5); c.closePath(); c.fillStyle = "#e7a951"; c.fill(); c.strokeStyle = "rgba(110,60,0,.7)"; c.lineWidth = 0.9; c.stroke();                         // Eistüte
    c.beginPath(); c.moveTo(-17, -1.4); c.lineTo(-9, 4); c.moveTo(-17, 1.4); c.lineTo(-9, -4); c.moveTo(-12, -3); c.lineTo(-7, 1); c.moveTo(-12, 3); c.lineTo(-7, -1); c.lineWidth = 0.6; c.stroke();
    kreis(c, -4.2, -3.7, 4.3, "#fff3d6", "rgba(100,70,30,.5)", 0.7); kreis(c, -4.2, 3.7, 4.3, "#7a4a2e", "rgba(50,20,0,.6)", 0.7); kreis(c, 1, 0, 4.5, "#ff6f91", "rgba(120,20,50,.6)", 0.7); kreis(c, 4.4, 0, 1.5, "#e01e37");
    c.fillStyle = "rgba(255,255,255,.75)"; c.beginPath(); c.arc(0, -1.6, 1.1, 0, 2 * PI); c.arc(-5.4, -5, 1, 0, 2 * PI); c.fill();
    scheibe(c, 13.4, -9.8, 5.2, 19.6, 2.2); lampen(c, 22.6, 8.4, 4.4); schluss(c, -24, 9, 4);
  },
  monster: function (c) {
    c.strokeStyle = "#8c94a3"; c.lineWidth = 3; c.beginPath(); c.moveTo(14.5, -12); c.lineTo(14.5, 12); c.moveTo(-14.5, -12); c.lineTo(-14.5, 12); c.stroke();
    kasten(c, -22, -9.8, 44, 19.6, 4.5, lack(c, 9.8, "#c59bff", "#7b3fe0", "#47188f"), RAND, 1.2);
    c.fillStyle = "#ffb52e"; c.beginPath(); c.moveTo(21, -8.6); c.lineTo(6, -8.6); c.lineTo(11, -5.4); c.lineTo(2, -4.4); c.lineTo(10, -1.8); c.lineTo(3, 0); c.lineTo(10, 1.8); c.lineTo(2, 4.4); c.lineTo(11, 5.4); c.lineTo(6, 8.6); c.lineTo(21, 8.6); c.closePath(); c.fill();   // Flammen
    c.fillStyle = "#ff5a36"; c.beginPath(); c.moveTo(21, -6.4); c.lineTo(12, -5.2); c.lineTo(15, -3); c.lineTo(9, -1.4); c.lineTo(15, 0.6); c.lineTo(10, 2.6); c.lineTo(15, 4); c.lineTo(12, 6.4); c.lineTo(21, 6.4); c.closePath(); c.fill();
    kasten(c, -9.6, -8, 12.6, 16, 3, "#5d29b8", "rgba(0,0,0,.45)", 0.8); scheibe(c, 0.4, -7.4, 4.6, 14.8, 2);
    kasten(c, -20.4, -7.6, 9.6, 15.2, 1.6, "#2d2140", "rgba(0,0,0,.5)", 0.8); c.strokeStyle = "rgba(255,255,255,.22)"; c.lineWidth = 0.8; c.beginPath(); c.moveTo(-19.5, -3); c.lineTo(-11.6, -3); c.moveTo(-19.5, 3); c.lineTo(-11.6, 3); c.stroke();
    kreis(c, -5, -5.4, 1.5, "#fff6c2"); kreis(c, -5, -1.8, 1.5, "#fff6c2"); kreis(c, -5, 1.8, 1.5, "#fff6c2"); kreis(c, -5, 5.4, 1.5, "#fff6c2");
    lampen(c, 21.6, 6.8, 3.6); schluss(c, -22, 6.6, 3.6);
  }
};
// Ganzes Auto (Menü, Siegerbild): Räder, Aufbau, Lichter
function male(c, id, farbe, lenk) { raeder(c, id, lenk || 0); MALE[id](c, farbe || "#e8352e"); (LICHTER[id] || []).forEach(function (l) { kreis(c, l[0], l[1], 2.5, l[2], "rgba(0,0,40,.5)", 0.6); }); }

return { liste: LISTE, hol: hol, male: male, aufbau: MALE, raeder: raeder, LICHTER: LICHTER, rr: rr, kasten: kasten, kreis: kreis, hell: hell, dunkel: dunkel, mische: mische };
})();
if (typeof module !== "undefined") module.exports = FAHRZEUGE;
