// bild.js — zeichnet Snake: Feld in fünf Welten (dazu das alte Handy), Schlangen, Obst, Extras, Huhn, Effekte.
// Das Feld steht in kern.js immer hochkant. Hält man das Handy quer, dreht BILD.layout die Anzeige um 90 Grad mit (B.dreh 1 oder 3),
// damit das Feld auch dann den ganzen Bildschirm füllt und an derselben Stelle des Glases bleibt. BILD.nachWelt und BILD.richtung rechnen zurück.
// Kein Modul; globales Objekt BILD. Braucht kern.js.

var BILD = (function () {
  "use strict";
  var DX = KERN.DX, DY = KERN.DY, TINTE = "#2a1240";
  var cv, ctx, dpr = 1, vw = 0, vh = 0, B = { c: 20, ox: 0, oy: 0, dreh: 0, W: 15, H: 27, bw: 0, bh: 0 };
  var grund = null, grundVon = "", steine = null, steineVon = "", hilf = null, dunkel = null, sprites = {};
  var zeit = 0, teile = [], texte = [], anims = [], luft = [], ansicht = {}, ruettel = 0, blitz = 0, blitzFarbe = "#fff", banner = null, ueberblende = 0, altGrund = null;
  var ruhig = typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;

  var THEMEN = [
    { a: "#a5dc55", b: "#98d349", um: "#2f6b2c", um2: "#3a7c34", rand: "#6b4a2b", randH: "#8f6a42", schatten: "rgba(38,84,22,.35)", so: "#c3bdd3", sv: "#847d9e", deko: "gras", luft: "pollen" },
    { a: "#fbe0a0", b: "#f5d591", um: "#1699b5", um2: "#2fb4cd", rand: "#b5763a", randH: "#dba05c", schatten: "rgba(130,84,26,.32)", so: "#ffffff", sv: "#c48a4c", deko: "sand", luft: "" },
    { a: "#eaf7ff", b: "#d9eefc", um: "#3f86c4", um2: "#5b9fd8", rand: "#76b5e2", randH: "#c5e8ff", schatten: "rgba(40,92,140,.28)", so: "#ffffff", sv: "#86c8ee", deko: "schnee", luft: "schnee" },
    { a: "#33237a", b: "#2c1d6b", um: "#120a2e", um2: "#1d1247", rand: "#5a3ed6", randH: "#a58bff", schatten: "rgba(5,0,25,.45)", so: "#7a5cf0", sv: "#46309f", deko: "nacht", luft: "funkel" },
    { a: "#6a3a42", b: "#5f323b", um: "#2a0f17", um2: "#3b1620", rand: "#3a1a20", randH: "#ff7a33", schatten: "rgba(20,4,8,.45)", so: "#4b3640", sv: "#271820", deko: "asche", luft: "glut" }
  ];

  // ---------- Häute ----------
  // f(s, t): Farbe im Abstand s (in Feldern) vom Kopf; fleck: dunklere Tupfen auf dem Rücken; kopf: Farbe des Kopfs
  function stufen(l, breit) { return function (s) { return l[Math.floor(s / breit) % l.length]; }; }
  var bogen = []; for (var bi = 0; bi < 60; bi++) bogen.push("hsl(" + bi * 6 + ",92%,60%)");
  var glut = ["#ffe14d", "#ffcf3d", "#ffb52e", "#ff9824", "#ff7a1f", "#ff5c22", "#f23f2a", "#d92b35", "#b81f3e"];
  var HAEUTE = [
    { name: "Grasnatter", kopf: "#35c759", f: function () { return "#35c759"; }, fleck: "#1f9e45" },
    { name: "Blaubeere", kopf: "#3f8cff", f: function () { return "#3f8cff"; }, fleck: "#2463cc" },
    { name: "Tomate", kopf: "#ff5043", f: function () { return "#ff5043"; }, fleck: "#c92b2b" },
    { name: "Biene", kopf: "#ffc922", f: stufen(["#ffc922", "#ffc922", "#3a2a18"], 0.55) },
    { name: "Baustein", kopf: "#12cfee", f: stufen(["#12cfee", "#ffc61a", "#b03cf0", "#34dc50", "#f03442", "#4a6bff", "#ff8418"], 1), kante: 1 },
    { name: "Korallenotter", kopf: "#2b2130", f: stufen(["#f0353f", "#f0353f", "#fff1c9", "#2b2130", "#fff1c9"], 0.5) },
    { name: "Eiszapfen", kopf: "#8fe3ff", f: stufen(["#c9f3ff", "#a5e8ff", "#7fd8fb", "#a5e8ff"], 0.4), fleck: "#ffffff" },
    { name: "Zebra", kopf: "#ffffff", f: stufen(["#ffffff", "#ffffff", "#33293f"], 0.42) },
    { name: "Glut", kopf: "#ffe14d", f: function (s, t) { return glut[Math.min(glut.length - 1, Math.floor(s * 0.55 + Math.sin(t * 5 + s) * 0.5 + 0.5))]; } },
    { name: "Regenbogen", kopf: "#ff5c8a", f: function (s, t) { return bogen[Math.floor(s * 5 + 58 - t * 14 % 60 + 60) % 60]; } },
    { name: "Gold", kopf: "#ffd447", f: function (s, t) { var v = Math.sin(s * 1.1 - t * 3); return v > 0.8 ? "#fff6c2" : v > 0.2 ? "#ffdf66" : v > -0.5 ? "#f5bd2b" : "#dd9a17"; } },
    { name: "Klapperskelett", kopf: "#f6f1ff", f: stufen(["#f6f1ff", "#3a2a5c"], 0.5) }
  ];

  // ---------- Hilfen ----------
  function rr(g, x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
  function kreis(g, x, y, r, f) { g.fillStyle = f; g.beginPath(); g.arc(x, y, r, 0, 6.2832); g.fill(); }
  function oval(g, x, y, a, b, f, w) { g.fillStyle = f; g.beginPath(); g.ellipse(x, y, a, b, w || 0, 0, 6.2832); g.fill(); }
  function leinwand(w, h) { var c = document.createElement("canvas"); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; }
  function wuerfler(n) { return function () { n = (n * 1664525 + 1013904223) >>> 0; return n / 4294967296; }; }
  function px(x, y) { return B.ox + ((B.dreh === 0 ? x : B.dreh === 1 ? y : B.H - 1 - y) + 0.5) * B.c; }
  function py(x, y) { return B.oy + ((B.dreh === 0 ? y : B.dreh === 1 ? B.W - 1 - x : x) + 0.5) * B.c; }
  function schirmR(r) { return (r + (B.dreh === 1 ? 3 : B.dreh === 3 ? 1 : 0)) % 4; }
  function richtung(rs) { return (rs + (B.dreh === 1 ? 1 : B.dreh === 3 ? 3 : 0)) % 4; }     // Richtung am Bildschirm -> Richtung im Feld
  function nachWelt(sx, sy) {
    var a = (sx - B.ox) / B.c - 0.5, b = (sy - B.oy) / B.c - 0.5;
    return B.dreh === 0 ? { x: a, y: b } : B.dreh === 1 ? { x: B.W - 1 - b, y: a } : { x: b, y: B.H - 1 - a };
  }
  function schrift(gr) { return "900 " + Math.round(gr) + "px ui-rounded, 'Arial Rounded MT Bold', 'Nunito', system-ui, sans-serif"; }

  // ---------- Layout ----------
  function init(c) { cv = c; ctx = cv.getContext("2d"); }
  function winkelGeraet() { var a = 0; try { a = screen.orientation ? screen.orientation.angle : (window.orientation || 0); } catch (e) {} return (a + 360) % 360; }
  // rand: Platz für Anzeige und Tasten { o, r, u, l } in CSS-Pixeln
  function layout(w, rand) {
    vw = window.innerWidth; vh = window.innerHeight; dpr = Math.min(2, window.devicePixelRatio || 1);
    var bw = Math.round(vw * dpr), bh = Math.round(vh * dpr);
    if (cv.width !== bw || cv.height !== bh) { cv.width = bw; cv.height = bh; cv.style.width = vw + "px"; cv.style.height = vh + "px"; }
    var aw = vw - rand.l - rand.r, ah = vh - rand.o - rand.u, quer = aw > ah;
    B.W = w.W; B.H = w.H; B.dreh = quer && w.H > w.W ? (winkelGeraet() === 270 ? 3 : 1) : 0;
    var sp = B.dreh ? w.H : w.W, ze = B.dreh ? w.W : w.H;
    B.c = Math.max(6, Math.floor(Math.min(aw / (sp + 0.7), ah / (ze + 0.8)) * dpr) / dpr);
    B.bw = B.c * sp; B.bh = B.c * ze; B.sp = sp; B.ze = ze;
    B.ox = Math.round((rand.l + (aw - B.bw) / 2) * dpr) / dpr; B.oy = Math.round((rand.o + (ah - B.bh) / 2 + B.c * 0.05) * dpr) / dpr;
    grundVon = steineVon = ""; sprites = {}; teile = []; luft = [];
  }
  function platz(rand) { return { b: window.innerWidth - rand.l - rand.r, h: window.innerHeight - rand.o - rand.u }; }

  // ---------- Grund: Umgebung, Rahmen, Schachbrett, Eis ----------
  function grundZeichnen(w) {
    var T = THEMEN[w.thema], g, c = B.c, z = wuerfler(77 + w.thema * 13), i, x, y, j;
    grund = leinwand(vw * dpr, vh * dpr); g = grund.getContext("2d"); g.scale(dpr, dpr);
    g.fillStyle = T.um; g.fillRect(0, 0, vw, vh);
    for (i = 0; i < Math.min(140, vw * vh / 5200); i++) {                    // Umgebung
      x = z() * vw; y = z() * vh; var gr = c * (0.4 + z() * 0.9);
      if (T.deko === "gras") { kreis(g, x, y, gr, T.um2); kreis(g, x - gr * 0.3, y - gr * 0.3, gr * 0.55, "rgba(255,255,255,.06)"); }
      else if (T.deko === "sand") { g.strokeStyle = T.um2; g.lineWidth = 3; g.lineCap = "round"; g.beginPath(); g.moveTo(x - gr, y); g.quadraticCurveTo(x - gr / 2, y - gr * 0.5, x, y); g.quadraticCurveTo(x + gr / 2, y + gr * 0.5, x + gr, y); g.stroke(); }
      else if (T.deko === "schnee") oval(g, x, y, gr * 1.6, gr * 0.6, T.um2);
      else if (T.deko === "nacht") kreis(g, x, y, 0.6 + z() * 1.5, "rgba(255,255,255," + (0.25 + z() * 0.6) + ")");
      else { kreis(g, x, y, gr * 0.8, T.um2); if (z() < 0.25) kreis(g, x, y, gr * 0.22, "#ff6a2b"); }
    }
    var d = c * 0.32;                                                        // Rahmen
    if (!w.offen) {
      rr(g, B.ox - d, B.oy - d + c * 0.12, B.bw + 2 * d, B.bh + 2 * d, c * 0.55); g.fillStyle = "rgba(0,0,0,.28)"; g.fill();
      rr(g, B.ox - d, B.oy - d, B.bw + 2 * d, B.bh + 2 * d, c * 0.55); g.fillStyle = T.rand; g.fill();
      rr(g, B.ox - d * 0.72, B.oy - d * 0.72, B.bw + 1.44 * d, B.bh + 1.44 * d, c * 0.45); g.strokeStyle = T.randH; g.lineWidth = Math.max(1.5, c * 0.09); g.stroke();
    }
    g.save(); rr(g, B.ox, B.oy, B.bw, B.bh, w.offen ? 0 : c * 0.28); g.clip();
    g.fillStyle = T.a; g.fillRect(B.ox, B.oy, B.bw, B.bh); g.fillStyle = T.b;
    for (y = 0; y < B.ze; y++) for (x = y % 2; x < B.sp; x += 2) g.fillRect(B.ox + x * c, B.oy + y * c, c, c);
    for (i = 0; i < w.W * w.H * 0.09; i++) {                                 // kleine Verzierungen auf dem Feld
      x = B.ox + z() * B.bw; y = B.oy + z() * B.bh; var q = z();
      if (T.deko === "gras") {
        if (q < 0.7) { g.strokeStyle = "rgba(60,130,30,.38)"; g.lineWidth = Math.max(1, c * 0.06); g.lineCap = "round"; g.beginPath(); for (j = -1; j < 2; j++) { g.moveTo(x + j * c * 0.08, y); g.lineTo(x + j * c * 0.16, y - c * (0.24 - Math.abs(j) * 0.07)); } g.stroke(); }
        else { for (j = 0; j < 5; j++) kreis(g, x + Math.cos(j * 1.257) * c * 0.09, y + Math.sin(j * 1.257) * c * 0.09, c * 0.06, q < 0.85 ? "rgba(255,255,255,.9)" : "rgba(255,190,225,.95)"); kreis(g, x, y, c * 0.055, "#ffc922"); }
      } else if (T.deko === "sand") { if (q < 0.82) kreis(g, x, y, c * 0.045, "rgba(170,115,50,.35)"); else { g.strokeStyle = "rgba(255,255,255,.75)"; g.lineWidth = c * 0.05; g.beginPath(); g.arc(x, y, c * 0.13, 0.4, 5.6); g.stroke(); } }
      else if (T.deko === "schnee") { g.strokeStyle = "rgba(120,180,225,.35)"; g.lineWidth = Math.max(1, c * 0.05); g.beginPath(); g.moveTo(x, y); g.lineTo(x + c * 0.3 * q, y - c * 0.16); g.stroke(); }
      else if (T.deko === "nacht") kreis(g, x, y, c * 0.03 + q * c * 0.03, "rgba(180,160,255,.35)");
      else { g.strokeStyle = q < 0.2 ? "rgba(255,120,50,.5)" : "rgba(25,5,10,.3)"; g.lineWidth = Math.max(1, c * 0.06); g.beginPath(); g.moveTo(x, y); g.lineTo(x + c * 0.22, y + c * 0.1); g.lineTo(x + c * 0.3, y + c * 0.3 * q); g.stroke(); }
    }
    for (i = 0; i < w.feld.length; i++) if (w.feld[i] === KERN.EIS) {         // Glatteis
      x = px(i % w.W, Math.floor(i / w.W)); y = py(i % w.W, Math.floor(i / w.W));
      g.fillStyle = "#74c9f2"; g.fillRect(x - c / 2 - 0.4, y - c / 2 - 0.4, c + 0.8, c + 0.8);
      g.strokeStyle = "rgba(255,255,255,.7)"; g.lineWidth = c * 0.07; g.lineCap = "round"; g.beginPath(); g.moveTo(x - c * 0.25, y + c * 0.18); g.lineTo(x + c * 0.1, y - c * 0.22); if (i % 3 === 0) { g.moveTo(x + c * 0.1, y + c * 0.25); g.lineTo(x + c * 0.28, y + c * 0.05); } g.stroke();
    }
    g.restore();
    if (w.offen) { g.setLineDash([c * 0.32, c * 0.32]); g.lineDashOffset = c * 0.16; g.strokeStyle = "rgba(255,255,255,.75)"; g.lineWidth = Math.max(2, c * 0.12); g.lineCap = "round"; g.strokeRect(B.ox - c * 0.1, B.oy - c * 0.1, B.bw + c * 0.2, B.bh + c * 0.2); g.setLineDash([]); }
  }

  // ---------- Steine: eigene Ebene über den Schlangen, mit Vorderseite ----------
  function einStein(g, x, y, c, th, z, auf) {
    var T = THEMEN[th], h = c * 0.26 * auf, r = c * 0.5;
    rr(g, x - r, y - r - h, c, c + h, c * 0.24); g.fillStyle = T.sv; g.fill();
    rr(g, x - r, y - r - h, c, c * 0.98, c * 0.24); g.fillStyle = T.so; g.fill();
    var oy = y - h;
    if (th === 0) { oval(g, x - c * 0.14, oy - c * 0.18, c * 0.2, c * 0.11, "rgba(255,255,255,.55)"); if (z() < 0.6) oval(g, x + c * 0.18, oy + c * 0.2, c * 0.22, c * 0.13, "#79b84a"); g.strokeStyle = "rgba(70,60,95,.35)"; g.lineWidth = c * 0.05; g.beginPath(); g.moveTo(x + c * 0.1, oy - c * 0.3); g.lineTo(x + c * 0.2, oy - c * 0.08); g.stroke(); }
    else if (th === 1) { g.save(); rr(g, x - r, oy - r, c, c * 0.98, c * 0.24); g.clip(); g.fillStyle = "#2f86dd"; g.fillRect(x - c * 0.34, oy - r, c * 0.2, c); g.fillRect(x + c * 0.14, oy - r, c * 0.2, c); g.restore(); }
    else if (th === 2) { g.strokeStyle = "rgba(120,200,240,.9)"; g.lineWidth = c * 0.07; g.lineCap = "round"; g.beginPath(); g.moveTo(x - c * 0.22, oy + c * 0.12); g.lineTo(x + c * 0.12, oy - c * 0.24); g.moveTo(x + c * 0.02, oy + c * 0.24); g.lineTo(x + c * 0.24, oy); g.stroke(); }
    else if (th === 3) { rr(g, x - r + c * 0.1, oy - r + c * 0.1, c * 0.8, c * 0.78, c * 0.17); g.strokeStyle = "#c9b8ff"; g.lineWidth = c * 0.07; g.stroke(); }
    else { g.strokeStyle = "#ff7a2e"; g.lineWidth = c * 0.075; g.lineJoin = "round"; g.beginPath(); g.moveTo(x - c * 0.32, oy - c * 0.06 + z() * c * 0.16); g.lineTo(x - c * 0.08, oy + c * 0.08); g.lineTo(x + c * 0.08, oy - c * 0.14); g.lineTo(x + c * 0.32, oy + z() * c * 0.14); g.stroke(); }
  }
  function steineZeichnen(w) {
    var g, z = wuerfler(5), l = [], i;
    steine = leinwand(vw * dpr, vh * dpr); g = steine.getContext("2d"); g.scale(dpr, dpr);
    for (i = 0; i < w.feld.length; i++) if (w.feld[i] === KERN.STEIN) l.push([px(i % w.W, Math.floor(i / w.W)), py(i % w.W, Math.floor(i / w.W))]);
    l.sort(function (a, b) { return a[1] - b[1]; });
    l.forEach(function (p) { oval(g, p[0], p[1] + B.c * 0.5, B.c * 0.5, B.c * 0.13, THEMEN[w.thema].schatten); });
    l.forEach(function (p) { einStein(g, p[0], p[1], B.c, w.thema, z, 1); });
  }

  // ---------- Obst und Extras (einmal gezeichnet, dann als Bild wiederverwendet) ----------
  var ZEICHEN = { geist: "👻", magnet: "🧲", zeit: "🐌", schere: "✂️", drache: "🔥", herz: "❤️", frost: "❄️", schwindel: "🌀", braten: "🍗" };
  var EFARBE = { geist: "#b9a6ff", magnet: "#ff5a5f", zeit: "#8fd14f", schere: "#cfd6e6", drache: "#ff8a1f", herz: "#ff6fa3", frost: "#6fd0ff", schwindel: "#c77dff" };
  function sprite(art, c) {
    var k = art + "|" + Math.round(c * dpr); if (sprites[k]) return sprites[k];
    var gr = c * 1.7, l = leinwand(gr * dpr, gr * dpr), g = l.getContext("2d"); g.scale(dpr, dpr); g.translate(gr / 2, gr / 2); g.scale(c, c);
    var linie = 0.075; g.lineJoin = g.lineCap = "round"; g.strokeStyle = TINTE; g.lineWidth = linie;
    var form = function (f, zeichne) { g.beginPath(); zeichne(); g.fillStyle = f; g.fill(); g.stroke(); };
    var blatt = function (x, y, w, gr2, f) { g.save(); g.translate(x, y); g.rotate(w); form(f || "#3cb54a", function () { g.moveTo(0, 0); g.quadraticCurveTo(gr2 * 0.5, -gr2 * 0.5, gr2, 0); g.quadraticCurveTo(gr2 * 0.5, gr2 * 0.4, 0, 0); }); g.restore(); };
    var stiel = function (x0, y0, x1, y1) { g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(x0, (y0 + y1) / 2, x1, y1); g.lineWidth = 0.09; g.strokeStyle = "#6a3d1c"; g.stroke(); g.strokeStyle = TINTE; g.lineWidth = linie; };
    var glanz = function (x, y, a, b, w) { oval(g, x, y, a, b, "rgba(255,255,255,.75)", w || -0.6); };
    if (art === "apfel" || art === "gold") {
      stiel(0, -0.24, 0.07, -0.5); blatt(0.05, -0.4, -0.35, 0.32);
      form(art === "gold" ? "#ffcf2e" : "#f23b3b", function () { g.moveTo(0, -0.26); g.bezierCurveTo(0.22, -0.42, 0.46, -0.24, 0.42, 0.06); g.bezierCurveTo(0.38, 0.36, 0.18, 0.46, 0, 0.38); g.bezierCurveTo(-0.18, 0.46, -0.38, 0.36, -0.42, 0.06); g.bezierCurveTo(-0.46, -0.24, -0.22, -0.42, 0, -0.26); });
      glanz(-0.2, -0.1, 0.07, 0.12, 0.4);
    } else if (art === "kirsche") {
      g.lineWidth = 0.08; g.strokeStyle = "#3a8f3a"; g.beginPath(); g.moveTo(-0.2, 0.08); g.quadraticCurveTo(-0.12, -0.3, 0.12, -0.46); g.moveTo(0.22, 0.12); g.quadraticCurveTo(0.24, -0.2, 0.12, -0.46); g.stroke(); g.lineWidth = linie; g.strokeStyle = TINTE;
      blatt(0.1, -0.44, 0.35, 0.34);
      form("#d81e4a", function () { g.arc(-0.2, 0.18, 0.23, 0, 6.2832); }); form("#e62a56", function () { g.arc(0.22, 0.22, 0.23, 0, 6.2832); }); glanz(-0.28, 0.1, 0.045, 0.08, 0.5); glanz(0.14, 0.14, 0.045, 0.08, 0.5);
    } else if (art === "erdbeere") {
      form("#ff4757", function () { g.moveTo(0, 0.48); g.bezierCurveTo(-0.34, 0.24, -0.46, -0.02, -0.34, -0.2); g.quadraticCurveTo(0, -0.38, 0.34, -0.2); g.bezierCurveTo(0.46, -0.02, 0.34, 0.24, 0, 0.48); });
      [[-0.18, -0.04], [0.04, 0.02], [0.22, -0.06], [-0.08, 0.2], [0.13, 0.2]].forEach(function (p) { oval(g, p[0], p[1], 0.026, 0.042, "#ffe27a"); });
      form("#3cb54a", function () { g.moveTo(-0.3, -0.24); g.lineTo(-0.1, -0.12); g.lineTo(0, -0.26); g.lineTo(0.1, -0.12); g.lineTo(0.3, -0.24); g.quadraticCurveTo(0.12, -0.42, 0, -0.36); g.quadraticCurveTo(-0.12, -0.42, -0.3, -0.24); });
    } else if (art === "orange") {
      form("#ff9a1f", function () { g.arc(0, 0.04, 0.4, 0, 6.2832); }); blatt(0, -0.34, -0.25, 0.32); kreis(g, 0, -0.32, 0.05, "#6a3d1c"); glanz(-0.18, -0.1, 0.07, 0.12, 0.6); [[0.1, 0.18], [0.2, 0.02], [-0.05, 0.26]].forEach(function (p) { kreis(g, p[0], p[1], 0.022, "rgba(190,90,0,.55)"); });
    } else if (art === "traube") {
      stiel(0, -0.26, 0.05, -0.5); blatt(0.03, -0.38, -0.2, 0.34);
      [[-0.24, -0.14], [0, -0.17], [0.24, -0.14], [-0.13, 0.08], [0.13, 0.08], [0, 0.3]].forEach(function (p) { form("#8a4be8", function () { g.arc(p[0], p[1], 0.15, 0, 6.2832); }); kreis(g, p[0] - 0.05, p[1] - 0.05, 0.035, "rgba(255,255,255,.7)"); });
    } else if (art === "birne") {
      stiel(0, -0.36, 0.06, -0.54); form("#c3dd3a", function () { g.moveTo(0, -0.4); g.bezierCurveTo(0.24, -0.4, 0.16, -0.12, 0.32, 0.06); g.bezierCurveTo(0.46, 0.3, 0.22, 0.47, 0, 0.46); g.bezierCurveTo(-0.22, 0.47, -0.46, 0.3, -0.32, 0.06); g.bezierCurveTo(-0.16, -0.12, -0.24, -0.4, 0, -0.4); }); blatt(0.03, -0.42, -0.1, 0.28); glanz(-0.18, 0.12, 0.06, 0.12, 0.3);
    } else if (art === "ei") {
      form("#fffaf0", function () { g.ellipse(0, 0.04, 0.27, 0.35, 0, 0, 6.2832); }); kreis(g, -0.08, 0.1, 0.035, "#e2c9a4"); kreis(g, 0.1, 0.2, 0.03, "#e2c9a4"); kreis(g, 0.08, -0.06, 0.028, "#e2c9a4");
    } else if (art === "krume") {
      form("#ffe27a", function () { g.arc(0, 0, 0.2, 0, 6.2832); }); kreis(g, -0.06, -0.06, 0.05, "#fff");
    } else if (ZEICHEN[art]) {
      if (EFARBE[art]) { form("#fff", function () { g.arc(0, 0, 0.62, 0, 6.2832); }); kreis(g, 0, 0, 0.5, EFARBE[art]); oval(g, -0.2, -0.3, 0.2, 0.11, "rgba(255,255,255,.55)", -0.5); }
      g.font = (EFARBE[art] ? 0.6 : 0.86) + "px 'Noto Color Emoji','Apple Color Emoji','Segoe UI Emoji',sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#000";
      g.setTransform(dpr, 0, 0, dpr, gr / 2 * dpr, gr / 2 * dpr); g.font = Math.round(c * (EFARBE[art] ? 0.62 : 0.9)) + "px 'Noto Color Emoji','Apple Color Emoji','Segoe UI Emoji',sans-serif"; g.fillText(ZEICHEN[art], 0, c * 0.05);
    }
    l.gr = gr; sprites[k] = l; return l;
  }
  function stempel(g, art, x, y, c, skal, dreh) {
    var s = sprite(art, c), h = s.gr / 2;
    if (dreh || (skal !== undefined && skal !== 1)) { g.save(); g.translate(x, y); if (dreh) g.rotate(dreh); g.scale(skal, skal); g.drawImage(s, -h, -h, s.gr, s.gr); g.restore(); }
    else g.drawImage(s, x - h, y - h, s.gr, s.gr);
  }
  var gesehen = {};
  function dingeZeichnen(w, dt) {
    var c = B.c, da = {};
    w.dinge.forEach(function (d) {
      var a = gesehen[d.id] || (gesehen[d.id] = { x: d.x, y: d.y, t: 0 }); da[d.id] = 1; a.t += dt;
      var k = 1 - Math.pow(0.0005, dt); a.x += (d.x - a.x) * k; a.y += (d.y - a.y) * k;      // Magnet: gleitet heran
      var x = px(a.x, a.y), y = py(a.x, a.y), auf = Math.min(1, a.t / 0.28), sk = auf < 1 ? 1.25 * Math.sin(auf * 1.9) : 1, extra = !!EFARBE[d.art];
      if (!ruhig) sk *= 1 + Math.sin(zeit * (extra ? 4 : 2.6) + d.id) * 0.045;
      if (d.voll && d.ttl < 2600 && Math.floor(d.ttl / 170) % 2) return;                        // blinkt, bevor es verschwindet
      oval(ctx, x, y + c * 0.44, c * 0.32, c * 0.1, THEMEN[w.thema].schatten);
      if (d.art === "gold" || extra) { ctx.globalAlpha = 0.35 + 0.15 * Math.sin(zeit * 5); kreis(ctx, x, y, c * 0.85, d.art === "gold" ? "#ffe066" : EFARBE[d.art]); ctx.globalAlpha = 1; }
      stempel(ctx, d.art, x, y - (ruhig ? 0 : Math.abs(Math.sin(zeit * 2.6 + d.id)) * c * 0.07), c, sk * (extra ? 1 : 1.08));
      if (extra && d.voll) { ctx.strokeStyle = "#fff"; ctx.lineWidth = c * 0.09; ctx.lineCap = "round"; ctx.beginPath(); ctx.arc(x, y, c * 0.76, -1.5708, -1.5708 + 6.2832 * d.ttl / d.voll); ctx.stroke(); }
    });
    for (var id in gesehen) if (!da[id]) delete gesehen[id];
  }

  // ---------- Huhn ----------
  function huhn(g, x, y, c, li, lauf, panik) {
    g.save(); g.translate(x, y); g.scale(li ? -c : c, c); g.lineJoin = g.lineCap = "round"; g.strokeStyle = TINTE; g.lineWidth = 0.075;
    var b = Math.sin(lauf * 6.2832) * 0.13;
    g.strokeStyle = "#e88a12"; g.lineWidth = 0.09; g.beginPath(); g.moveTo(-0.06, 0.26); g.lineTo(-0.06 + b, 0.5); g.lineTo(0.05 + b, 0.5); g.moveTo(0.1, 0.26); g.lineTo(0.1 - b, 0.5); g.lineTo(0.21 - b, 0.5); g.stroke(); g.strokeStyle = TINTE; g.lineWidth = 0.075;
    g.beginPath(); g.moveTo(-0.56, -0.24); g.quadraticCurveTo(-0.44, 0.36, 0.04, 0.34); g.quadraticCurveTo(0.42, 0.3, 0.38, -0.12); g.quadraticCurveTo(0.42, -0.5, 0.18, -0.52); g.quadraticCurveTo(-0.02, -0.5, -0.02, -0.18); g.quadraticCurveTo(-0.3, -0.12, -0.56, -0.24); g.closePath(); g.fillStyle = "#fff"; g.fill(); g.stroke();
    g.beginPath(); g.moveTo(0.06, -0.5); g.quadraticCurveTo(0.02, -0.7, 0.13, -0.62); g.quadraticCurveTo(0.18, -0.76, 0.24, -0.62); g.quadraticCurveTo(0.36, -0.68, 0.32, -0.46); g.closePath(); g.fillStyle = "#f03442"; g.fill(); g.stroke();
    g.beginPath(); g.moveTo(0.36, -0.36); g.lineTo(0.6, -0.26 + (panik ? -0.05 : 0)); g.lineTo(0.36, -0.2); g.closePath(); g.fillStyle = "#ffb01f"; g.fill(); g.stroke();
    oval(g, 0.34, -0.1, 0.05, 0.09, "#f03442");
    kreis(g, 0.21, -0.32, panik ? 0.1 : 0.055, panik ? "#fff" : TINTE); if (panik) { g.beginPath(); g.arc(0.21, -0.32, 0.1, 0, 6.2832); g.lineWidth = 0.05; g.stroke(); kreis(g, 0.23, -0.32, 0.045, TINTE); }
    g.save(); g.translate(-0.12, 0.02); g.rotate(panik ? Math.sin(zeit * 40) * 0.5 - 0.4 : 0); g.beginPath(); g.ellipse(-0.06, 0.04, 0.2, 0.12, 0.2, 0, 6.2832); g.fillStyle = "#efe6ff"; g.lineWidth = 0.06; g.fill(); g.stroke(); g.restore();
    g.restore();
  }
  function huhnZeichnen(w) {
    var h = w.huhn; if (!h) return;
    var p = Math.min(1, h.akk / Math.min(h.takt, 240)), nah = Math.abs(h.x - h.ax) + Math.abs(h.y - h.ay) === 1, x = nah ? h.ax + (h.x - h.ax) * p : h.x, y = nah ? h.ay + (h.y - h.ay) * p : h.y;
    var sx = px(x, y), sy = py(x, y), rs = schirmR(h.r); if (rs === 0) h.li = false; else if (rs === 2) h.li = true; if (ansicht.li === undefined || rs === 0 || rs === 2) ansicht.li = rs === 2;
    oval(ctx, sx, sy + B.c * 0.48, B.c * 0.36, B.c * 0.1, THEMEN[w.thema].schatten);
    huhn(ctx, sx, sy - Math.sin(p * 3.1416) * B.c * 0.16, B.c * 1.12, ansicht.li, p, h.panik);
  }

  // ---------- Schlange ----------
  // Läufe: zusammenhängende Stücke des Körpers vom Kopf zum Schwanz als [x, y, Abstand vom Kopf]. Unterbrochen am offenen Rand und an Löchern;
  // dort reicht jedes Stück ein Feld weiter (bis in das Loch oder hinter den Rand), damit es sauber hinein- und herausgleitet.
  function laeufe(s) {
    var p = Math.min(1, s.akk / s.takt), k = s.k, n = k.length, h = k[0], alle = [], l, i;
    l = [[h.x - DX[h.r] * (1 - p), h.y - DY[h.r] * (1 - p), 0]];
    for (i = 0; i < n - 1; i++) {
      var a = k[i], b = k[i + 1], dx = DX[a.r], dy = DY[a.r];
      if (a.x - dx !== b.x || a.y - dy !== b.y) {
        l.push([a.x - dx, a.y - dy, p + i]); alle.push(l);
        l = [i === 0 ? [b.x + dx * p, b.y + dy * p, 0] : [b.x + dx, b.y + dy, p + i - 1]];
      }
      l.push([b.x, b.y, p + i]);
    }
    if (n > 1 && !s.gewachsen) { var e = k[n - 1]; l.push([e.x - DX[e.r] * (1 - p), e.y - DY[e.r] * (1 - p), n - 1]); }
    alle.push(l); alle.lang = n > 1 ? (s.gewachsen ? n - 2 + p : n - 1) : 0.01;
    return alle;
  }
  function glatt(l, fein) {                    // Kurven abrunden und in kurzen Schritten abtasten
    var aus = [[l[0][0], l[0][1], l[0][2]]], c = l[0], m = l.length - 1, i, t;
    for (i = 1; i < m; i++) {
      var q = l[i], z = l[i + 1], M = [(q[0] + z[0]) / 2, (q[1] + z[1]) / 2, (q[2] + z[2]) / 2], n = Math.max(1, Math.ceil((Math.abs(q[0] - c[0]) + Math.abs(q[1] - c[1]) + 0.5) / fein));
      for (t = 1; t <= n; t++) { var u = t / n, v = 1 - u; aus.push([v * v * c[0] + 2 * u * v * q[0] + u * u * M[0], v * v * c[1] + 2 * u * v * q[1] + u * u * M[1], c[2] + (M[2] - c[2]) * u]); }
      c = M;
    }
    if (m > 0) { var e = l[m], k = Math.max(1, Math.ceil((Math.abs(e[0] - c[0]) + Math.abs(e[1] - c[1])) / fein)); for (t = 1; t <= k; t++) aus.push([c[0] + (e[0] - c[0]) * t / k, c[1] + (e[1] - c[1]) * t / k, c[2] + (e[2] - c[2]) * t / k]); }
    return aus;
  }
  function schlangeZeichnen(w, s, dt) {
    var A = ansicht[s.id] || (ansicht[s.id] = { winkel: null, maul: 0, beulen: [], zwinker: 2 + Math.random() * 3 });
    if (!s.lebt || !s.k.length) { A.winkel = null; return; }
    var c = B.c, H = HAEUTE[s.haut] || HAEUTE[0], T = THEMEN[w.thema], ls = laeufe(s), lang = ls.lang;
    var durchs = (s.eff.geist > 0 || s.schutz > 0), haupt = ctx, g = ctx;
    if (durchs) { if (!hilf || hilf.width !== cv.width || hilf.height !== cv.height) hilf = leinwand(cv.width, cv.height); g = hilf.getContext("2d"); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, hilf.width, hilf.height); g.scale(dpr, dpr); }
    A.beulen = A.beulen.map(function (b) { return b + dt * 13; }).filter(function (b) { return b < lang + 1; });
    var frost = s.eff.frost > 0, dick = 0.4;
    var radius = function (d) {
      var r = dick; if (d < 1.1) r = 0.38; var rest = lang - d; if (rest < 2.4) r *= 0.3 + 0.7 * Math.sqrt(Math.max(0, rest) / 2.4);
      for (var b = 0; b < A.beulen.length; b++) { var q = d - A.beulen[b]; if (q > -1.4 && q < 1.4) r += 0.15 * Math.exp(-q * q * 2.6); }
      return r * c;
    };
    var pts = ls.map(function (l) { return glatt(l, lang > 70 ? 0.26 : c > 32 ? 0.12 : 0.18).map(function (p) { return [px(p[0], p[1]), py(p[0], p[1]), p[2]]; }); });
    g.lineCap = g.lineJoin = "round";
    g.beginPath(); pts.forEach(function (l) { l.forEach(function (p, i) { if (p[2] > lang - 0.7 && i) return; if (i) g.lineTo(p[0], p[1] + c * 0.17); else g.moveTo(p[0], p[1] + c * 0.17); }); }); g.strokeStyle = T.schatten; g.lineWidth = c * 0.84; g.stroke();
    // Vom Schwanz zum Kopf: Stücke mit gleicher Farbe und Dicke als ein Strich, dort wo die Dicke sich ändert (Schwanz, Beulen) als Scheiben
    var ziehen = function (farbe, mehr) {
      for (var i = pts.length - 1; i >= 0; i--) {
        var l = pts[i], j = l.length - 1, f, r, n;
        while (j >= 0) {
          f = farbe(l[j][2]); r = radius(l[j][2]); n = j;
          while (n > 0 && Math.abs(radius(l[n - 1][2]) - r) < 0.05 && farbe(l[n - 1][2]) === f) n--;
          if (n === j) { g.fillStyle = f; g.beginPath(); g.arc(l[j][0], l[j][1], r + mehr, 0, 6.2832); g.fill(); j--; continue; }
          g.strokeStyle = f; g.lineWidth = 2 * (r + mehr); g.beginPath(); g.moveTo(l[j][0], l[j][1]); for (var k = j - 1; k >= n; k--) g.lineTo(l[k][0], l[k][1]); g.stroke(); j = n - 1;
        }
      }
    };
    var kante = w.thema === 3 || w.thema === 4 ? "#12062a" : TINTE;
    ziehen(function () { return kante; }, c * 0.075);
    ziehen(frost ? function (d) { return Math.floor(d * 2) % 3 ? "#bfeaff" : "#e9f9ff"; } : function (d) { return H.f(d, zeit); }, 0);
    if (H.fleck && !frost) pts.forEach(function (l) { var letzter = -9; l.forEach(function (p) { var n = Math.round(p[2] / 0.9); if (n !== letzter && Math.abs(p[2] - n * 0.9) < 0.16 && p[2] > 0.9 && p[2] < lang - 0.8) { letzter = n; g.fillStyle = H.fleck; g.beginPath(); g.arc(p[0], p[1], radius(p[2]) * 0.46, 0, 6.2832); g.fill(); } }); });
    g.beginPath(); pts.forEach(function (l) { var an = false; l.forEach(function (p) { if (p[2] < 0.5 || p[2] > lang - 1.6) return; if (an) g.lineTo(p[0] - c * 0.09, p[1] - c * 0.15); else { g.moveTo(p[0] - c * 0.09, p[1] - c * 0.15); an = true; } }); }); g.strokeStyle = "rgba(255,255,255,.3)"; g.lineWidth = c * 0.13; g.stroke();
    pts.forEach(function (l) { if (l[0][2] === 0) kopfZeichnen(g, w, s, A, H, l[0][0], l[0][1], dt, frost); });
    if (durchs) { var rest = Math.max(s.eff.geist, s.schutz); haupt.save(); haupt.setTransform(1, 0, 0, 1, 0, 0); haupt.globalAlpha = rest < 1400 ? 0.5 + 0.4 * (Math.floor(rest / 140) % 2) : 0.5; haupt.drawImage(hilf, 0, 0); haupt.restore(); }
    if (s.typ === "mensch" || w.art === "duell") ringe(s, pts[0][0][0], pts[0][0][1], w);
    A.x = pts[0][0][0]; A.y = pts[0][0][1];
  }
  function kopfZeichnen(g, w, s, A, H, x, y, dt, frost) {
    var c = B.c, ziel = schirmR(s.r) * 1.5708;
    if (A.winkel === null) A.winkel = ziel;
    var d = ((ziel - A.winkel) % 6.2832 + 9.4248) % 6.2832 - 3.1416; A.winkel += d * (1 - Math.pow(0.0000005, dt));
    var h = s.k[0], nah = null, nd = 99;
    w.dinge.concat(w.huhn ? [w.huhn] : []).forEach(function (q) { var e = Math.abs(q.x - h.x) + Math.abs(q.y - h.y); if (e < nd) { nd = e; nah = q; } });
    var auf = s.bissT > 0 ? 0 : nd <= 2 ? 1 : 0; A.maul += (auf - A.maul) * (1 - Math.pow(0.00002, dt));
    A.zwinker -= dt; if (A.zwinker < -0.13) A.zwinker = 1.8 + Math.random() * 3.5;
    var farbe = frost ? "#bfeaff" : s.eff.drache > 0 && Math.floor(zeit * 10) % 2 ? "#ff8a3d" : H.kopf, tinte = w.thema === 3 || w.thema === 4 ? "#12062a" : TINTE;
    g.save(); g.translate(x, y); g.rotate(A.winkel); g.scale(c, c);
    var zt = (zeit * 0.9 + s.id * 0.37) % 1.7; if (zt < 0.4 && A.maul < 0.3) {         // Zunge
      var zl = 0.3 * Math.sin(zt / 0.4 * 3.1416); g.strokeStyle = "#ff3355"; g.lineWidth = 0.075; g.lineCap = "round"; g.beginPath(); g.moveTo(0.44, 0); g.lineTo(0.52 + zl, 0); g.lineTo(0.62 + zl, -0.09); g.moveTo(0.52 + zl, 0); g.lineTo(0.62 + zl, 0.09); g.stroke();
    }
    var form = function (gr) { g.beginPath(); g.moveTo(-0.42 - gr, 0); g.bezierCurveTo(-0.42 - gr, -0.56 - gr, 0.06, -0.58 - gr, 0.28, -0.44 - gr); g.bezierCurveTo(0.56 + gr, -0.32 - gr, 0.62 + gr, -0.12, 0.62 + gr, 0); g.bezierCurveTo(0.62 + gr, 0.12, 0.56 + gr, 0.32 + gr, 0.28, 0.44 + gr); g.bezierCurveTo(0.06, 0.58 + gr, -0.42 - gr, 0.56 + gr, -0.42 - gr, 0); };
    form(0.075); g.fillStyle = tinte; g.fill(); form(0); g.fillStyle = farbe; g.fill();
    oval(g, -0.02, 0, 0.3, 0.36, "rgba(255,255,255,.12)");
    if (A.maul > 0.05) { oval(g, 0.5, 0, 0.12 + 0.1 * A.maul, 0.31 * A.maul, tinte); oval(g, 0.55, 0, 0.09 * A.maul, 0.18 * A.maul, "#ff5c7a"); }
    else { kreis(g, 0.52, -0.09, 0.028, tinte); kreis(g, 0.52, 0.09, 0.028, tinte); }
    var bx = 0, by = 0; if (nah) { var zx = px(nah.x, nah.y) - x, zy = py(nah.x, nah.y) - y, zl2 = Math.hypot(zx, zy) || 1, ca = Math.cos(-A.winkel), sa = Math.sin(-A.winkel); bx = (zx * ca - zy * sa) / zl2 * 0.06; by = (zx * sa + zy * ca) / zl2 * 0.06; }
    [-1, 1].forEach(function (v) {
      kreis(g, 0.1, v * 0.29, 0.215, tinte); kreis(g, 0.1, v * 0.29, 0.165, "#fff");
      if (A.zwinker < 0) { kreis(g, 0.1, v * 0.29, 0.165, farbe); g.strokeStyle = tinte; g.lineWidth = 0.06; g.beginPath(); g.moveTo(0.1, v * 0.29 - 0.12); g.lineTo(0.1, v * 0.29 + 0.12); g.stroke(); }
      else if (s.eff.schwindel > 0) { g.strokeStyle = tinte; g.lineWidth = 0.05; g.beginPath(); for (var t = 0; t < 14; t++) { var r = t * 0.011, a = t * 0.9 + zeit * 9 * v; g.lineTo(0.1 + Math.cos(a) * r, v * 0.29 + Math.sin(a) * r); } g.stroke(); }
      else { kreis(g, 0.12 + bx, v * 0.29 + by, 0.09, tinte); kreis(g, 0.15 + bx, v * 0.29 + by - 0.035, 0.03, "#fff"); }
    });
    if (s.krone) { g.translate(-0.22, 0); g.beginPath(); g.moveTo(0.1, -0.24); g.lineTo(-0.2, -0.26); g.lineTo(-0.06, -0.1); g.lineTo(-0.26, 0); g.lineTo(-0.06, 0.1); g.lineTo(-0.2, 0.26); g.lineTo(0.1, 0.24); g.closePath(); g.fillStyle = "#ffd23f"; g.fill(); g.strokeStyle = tinte; g.lineWidth = 0.06; g.lineJoin = "round"; g.stroke(); }
    g.restore();
    if (s.herz) stempelHerz(g, x, y - c * 0.95, c * 0.5);
  }
  function stempelHerz(g, x, y, c) { g.save(); g.translate(x, y + Math.sin(zeit * 4) * c * 0.08); g.scale(c, c); g.beginPath(); g.moveTo(0, 0.4); g.bezierCurveTo(-0.7, -0.05, -0.38, -0.55, 0, -0.2); g.bezierCurveTo(0.38, -0.55, 0.7, -0.05, 0, 0.4); g.fillStyle = "#ff4d79"; g.fill(); g.strokeStyle = TINTE; g.lineWidth = 0.11; g.stroke(); g.restore(); }
  function ringe(s, x, y) {                    // Restzeit der Extras als Ring um den Kopf
    var r = B.c * 0.86;
    KERN.EFF.forEach(function (e) {
      if (s.eff[e] <= 0) return;
      ctx.lineCap = "round"; ctx.strokeStyle = "rgba(20,5,40,.55)"; ctx.lineWidth = B.c * 0.2; ctx.beginPath(); ctx.arc(x, y, r, -1.5708, -1.5708 + 6.2832 * Math.min(1, s.eff[e] / KERN.ART[e].dauer)); ctx.stroke();
      ctx.strokeStyle = EFARBE[e]; ctx.lineWidth = B.c * 0.12; ctx.stroke(); r += B.c * 0.24;
    });
    if (s.eff.magnet > 0 && !ruhig) { ctx.strokeStyle = "rgba(255,90,95,.5)"; ctx.lineWidth = 2; var q = 1 - zeit * 1.1 % 1; ctx.globalAlpha = 1 - q * 0.7; ctx.beginPath(); ctx.arc(x, y, B.c * 5 * q, 0, 6.2832); ctx.stroke(); ctx.globalAlpha = 1; }
  }

  // ---------- Löcher, Schlote, Ausgang ----------
  var LOCHFARBE = ["#ff9f1c", "#27c4f5", "#ff5fa2"];
  function bodenZeichnen(w) {
    var c = B.c;
    w.portale.forEach(function (p, n) { p.forEach(function (i, e) {
      var x = px(i % w.W, Math.floor(i / w.W)), y = py(i % w.W, Math.floor(i / w.W)), f = LOCHFARBE[n % 3];
      ctx.globalAlpha = 0.3; kreis(ctx, x, y, c * (0.8 + 0.05 * Math.sin(zeit * 3)), f); ctx.globalAlpha = 1;
      kreis(ctx, x, y, c * 0.6, TINTE); kreis(ctx, x, y, c * 0.52, f); kreis(ctx, x, y, c * 0.36, "#1a0a33");
      ctx.strokeStyle = "#fff"; ctx.lineCap = "round"; ctx.lineWidth = c * 0.07; for (var k = 0; k < 3; k++) { ctx.beginPath(); ctx.arc(x, y, c * 0.44, zeit * (e ? -3 : 3) + k * 2.094, zeit * (e ? -3 : 3) + k * 2.094 + 0.8); ctx.stroke(); }
    }); });
    if (w.thema === 4 || w.level) for (var i = 0; i < w.feld.length; i++) if (w.feld[i] === KERN.SCHLOT) {
      var x = px(i % w.W, Math.floor(i / w.W)), y = py(i % w.W, Math.floor(i / w.W)), st = KERN.schlotStand(w, i);
      kreis(ctx, x, y, c * 0.52, "#2b1118"); kreis(ctx, x, y, c * 0.36, st === 0 ? "#7c2a1c" : st === 1 && Math.floor(zeit * 8) % 2 ? "#ffd23f" : "#ff5a1f"); kreis(ctx, x, y, c * 0.2, st === 0 ? "#a63a1c" : "#fff0a0");
      if (st === 1) { ctx.strokeStyle = "#ffd23f"; ctx.lineWidth = c * 0.09; ctx.beginPath(); ctx.arc(x, y, c * 0.62, 0, 6.2832); ctx.stroke(); }
      if (st === 2) for (var f = 0; f < 5; f++) { var ph = (zeit * 2.6 + f * 0.2) % 1; ctx.globalAlpha = 1 - ph; kreis(ctx, x + Math.sin(f * 9 + zeit * 7) * c * 0.16, y - ph * c * 0.95, c * 0.36 * (1 - ph * 0.6), f % 2 ? "#ffb01f" : "#ff5a1f"); ctx.globalAlpha = 1; }
    }
    w.warn.forEach(function (q) { var x = px(q.i % w.W, Math.floor(q.i / w.W)), y = py(q.i % w.W, Math.floor(q.i / w.W)); ctx.globalAlpha = 0.35 + 0.3 * Math.sin(zeit * 12); rr(ctx, x - c * 0.44, y - c * 0.44, c * 0.88, c * 0.88, c * 0.2); ctx.fillStyle = "#ff3b3b"; ctx.fill(); ctx.globalAlpha = 1; ctx.strokeStyle = "#fff"; ctx.lineWidth = c * 0.07; ctx.stroke(); });
    if (w.tor >= 0) {
      var tx = px(w.tor % w.W, Math.floor(w.tor / w.W)), ty = py(w.tor % w.W, Math.floor(w.tor / w.W)), hu = Math.abs(Math.sin(zeit * 4)) * c * 0.25;
      ctx.save(); ctx.translate(tx, ty); ctx.rotate(zeit * 0.6); ctx.globalAlpha = 0.4; ctx.fillStyle = "#fff7b0"; for (var s = 0; s < 8; s++) { ctx.rotate(0.7854); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(c * 1.7, -c * 0.22); ctx.lineTo(c * 1.7, c * 0.22); ctx.fill(); } ctx.restore();
      oval(ctx, tx, ty, c * 0.72, c * 0.62, TINTE); oval(ctx, tx, ty, c * 0.64, c * 0.54, "#a8703a"); oval(ctx, tx, ty + c * 0.03, c * 0.46, c * 0.38, "#1d0b14");
      ctx.beginPath(); ctx.moveTo(tx, ty - c * 0.75 - hu); ctx.lineTo(tx - c * 0.34, ty - c * 1.2 - hu); ctx.lineTo(tx - c * 0.13, ty - c * 1.2 - hu); ctx.lineTo(tx - c * 0.13, ty - c * 1.65 - hu); ctx.lineTo(tx + c * 0.13, ty - c * 1.65 - hu); ctx.lineTo(tx + c * 0.13, ty - c * 1.2 - hu); ctx.lineTo(tx + c * 0.34, ty - c * 1.2 - hu); ctx.closePath(); ctx.fillStyle = "#ffd23f"; ctx.fill(); ctx.strokeStyle = TINTE; ctx.lineWidth = c * 0.08; ctx.lineJoin = "round"; ctx.stroke();
    }
  }

  // ---------- Teilchen, Texte ----------
  function teil(o) { if (teile.length < 420) teile.push(o); }
  function spritzer(x, y, farben, n, wucht, form) { for (var i = 0; i < n; i++) { var a = Math.random() * 6.2832, v = (0.3 + Math.random()) * wucht * B.c; teil({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - v * 0.3, g: 13 * B.c, r: B.c * (0.07 + Math.random() * 0.12), f: farben[i % farben.length], t: 0, d: 0.45 + Math.random() * 0.45, form: form || 0, w: Math.random() * 6, dw: Math.random() * 14 - 7 }); } }
  function text(t, x, y, f, gr, d) { texte.push({ t: t, x: Math.max(B.ox + gr * t.length * 0.3, Math.min(B.ox + B.bw - gr * t.length * 0.3, x)), y: Math.max(B.oy + gr, y), f: f, gr: gr, a: 0, d: d || 0.9 }); if (texte.length > 14) texte.shift(); }
  function bannerZeigen(t, f, d) { banner = { t: t, f: f || "#fff", a: 0, d: d || 1.5 }; }
  function konfetti(n) { var f = ["#ffd23f", "#ff5043", "#35c759", "#3f8cff", "#c77dff", "#fff"]; for (var i = 0; i < n; i++) teil({ x: Math.random() * vw, y: -10 - Math.random() * vh * 0.3, vx: (Math.random() - 0.5) * 60, vy: 90 + Math.random() * 160, g: 60, r: 4 + Math.random() * 5, f: f[i % 6], t: 0, d: 2.4 + Math.random(), form: 1, w: Math.random() * 6, dw: Math.random() * 10 - 5 }); }
  function teileZeichnen(dt) {
    var i, p, n = 0;
    for (i = 0; i < teile.length; i++) {
      p = teile[i]; p.t += dt; if (p.t >= p.d) continue; teile[n++] = p;
      p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.w += p.dw * dt;
      ctx.globalAlpha = Math.min(1, (1 - p.t / p.d) * 2);
      if (p.form === 1) { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.w); ctx.fillStyle = p.f; ctx.fillRect(-p.r, -p.r * 0.5, p.r * 2, p.r); ctx.restore(); }
      else if (p.form === 2) { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.w); oval(ctx, 0, 0, p.r * 2.2, p.r * 0.8, p.f); ctx.restore(); }
      else if (p.form === 3) { ctx.strokeStyle = p.f; ctx.lineWidth = Math.max(1, B.c * 0.12 * (1 - p.t / p.d)); ctx.beginPath(); ctx.arc(p.x, p.y, p.r * p.t / p.d, 0, 6.2832); ctx.stroke(); }
      else kreis(ctx, p.x, p.y, p.r, p.f);
    }
    teile.length = n; ctx.globalAlpha = 1;
  }
  function texteZeichnen(dt) {
    ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.lineJoin = "round";
    texte = texte.filter(function (t) {
      t.a += dt; if (t.a >= t.d) return false;
      var p = t.a / t.d, sk = p < 0.15 ? 0.5 + p / 0.15 * 0.65 : 1.15 - Math.min(0.15, (p - 0.15)); ctx.globalAlpha = p > 0.65 ? (1 - p) / 0.35 : 1;
      ctx.save(); ctx.translate(t.x, t.y - p * B.c * 1.3); ctx.scale(sk, sk); ctx.font = schrift(t.gr); ctx.lineWidth = t.gr * 0.26; ctx.strokeStyle = TINTE; ctx.strokeText(t.t, 0, 0); ctx.fillStyle = t.f; ctx.fillText(t.t, 0, 0); ctx.restore(); ctx.globalAlpha = 1;
      return true;
    });
    if (banner) {
      banner.a += dt; if (banner.a >= banner.d) { banner = null; return; }
      var b = banner.a / banner.d, gr = Math.min(vw * 0.13, vh * 0.13, 84), sk2 = b < 0.12 ? b / 0.12 * 1.12 : b < 0.2 ? 1.12 - (b - 0.12) * 1.5 : 1; gr = Math.min(gr, vw * 1.5 / Math.max(4, banner.t.length));
      ctx.save(); ctx.globalAlpha = b > 0.75 ? (1 - b) * 4 : 1; ctx.translate(B.ox + B.bw / 2, B.oy + B.bh * 0.3); ctx.scale(sk2, sk2); ctx.rotate(-0.04); ctx.font = schrift(gr); ctx.lineWidth = gr * 0.24; ctx.strokeStyle = TINTE; ctx.strokeText(banner.t, 0, 0); ctx.fillStyle = banner.f; ctx.fillText(banner.t, 0, 0); ctx.restore();
    }
  }
  function luftZeichnen(w, dt) {               // Schnee, Glut, Blütenstaub, Funkeln über dem ganzen Bildschirm
    var a = THEMEN[w.thema].luft; if (!a || ruhig) { luft.length = 0; return; }
    if (luft.art !== a) { luft.length = 0; luft.art = a; }
    while (luft.length < (a === "schnee" ? 46 : 26)) luft.push({ x: Math.random() * vw, y: Math.random() * vh, s: 0.5 + Math.random(), p: Math.random() * 6 });
    luft.forEach(function (l) {
      l.p += dt;
      if (a === "schnee") { l.y += 34 * l.s * dt; l.x += Math.sin(l.p) * 12 * dt; kreis(ctx, l.x, l.y, 1.6 * l.s + 0.6, "rgba(255,255,255,.9)"); }
      else if (a === "glut") { l.y -= 42 * l.s * dt; l.x += Math.sin(l.p * 2) * 16 * dt; kreis(ctx, l.x, l.y, 1.2 * l.s + 0.6, "rgba(255," + Math.floor(120 + 80 * Math.sin(l.p * 5)) + ",50,.85)"); }
      else if (a === "pollen") { l.x += 12 * l.s * dt; l.y += Math.sin(l.p) * 9 * dt; kreis(ctx, l.x, l.y, 1.4 * l.s + 0.4, "rgba(255,255,220,.6)"); }
      else kreis(ctx, l.x, l.y, 1.1 * l.s, "rgba(210,195,255," + (0.35 + 0.35 * Math.sin(l.p * 3)) + ")");
      if (l.y > vh + 5) l.y = -5; if (l.y < -5) l.y = vh + 5; if (l.x > vw + 5) l.x = -5; if (l.x < -5) l.x = vw + 5;
    });
  }
  function dunkelZeichnen(w) {                 // Nacht: nur rund um Kopf, Obst und Löcher ist es hell
    var q = 0.25, bw = Math.ceil(B.bw * q), bh = Math.ceil(B.bh * q), g, licht = function (x, y, r, k) { var gx = (px(x, y) - B.ox) * q, gy = (py(x, y) - B.oy) * q, gr = r * B.c * q, v = g.createRadialGradient(gx, gy, gr * (k || 0.45), gx, gy, gr); v.addColorStop(0, "rgba(0,0,0,1)"); v.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = v; g.fillRect(gx - gr, gy - gr, gr * 2, gr * 2); };
    if (!dunkel || dunkel.width !== bw || dunkel.height !== bh) dunkel = leinwand(bw, bh);
    g = dunkel.getContext("2d"); g.globalCompositeOperation = "source-over"; g.clearRect(0, 0, bw, bh); g.fillStyle = "rgba(9,3,30,.78)"; g.fillRect(0, 0, bw, bh); g.globalCompositeOperation = "destination-out";
    w.schlangen.forEach(function (s) { if (!s.lebt) return; var p = Math.min(1, s.akk / s.takt), h = s.k[0]; licht(h.x - DX[h.r] * (1 - p), h.y - DY[h.r] * (1 - p), s.typ === "ki" ? 2.2 : 7 + Math.sin(zeit * 9) * 0.08); if (s.typ !== "ki") for (var i = 3; i < s.k.length; i += 2) licht(s.k[i].x, s.k[i].y, 1.7, 0.1); });
    w.dinge.forEach(function (d) { licht(d.x, d.y, 1.5, 0.2); }); if (w.huhn) licht(w.huhn.x, w.huhn.y, 1.7, 0.2); if (w.tor >= 0) licht(w.tor % w.W, Math.floor(w.tor / w.W), 3); w.portale.forEach(function (p) { p.forEach(function (i) { licht(i % w.W, Math.floor(i / w.W), 1.4, 0.3); }); }); w.geschosse.forEach(function (f) { licht(f.x, f.y, 2.6); });
    ctx.imageSmoothingEnabled = true; ctx.drawImage(dunkel, B.ox, B.oy, B.bw, B.bh);
  }

  // ---------- Ereignisse aus dem Kern -> Effekte ----------
  var SAFT = { apfel: ["#f23b3b", "#ffd9d0"], kirsche: ["#d81e4a", "#ff9ab5"], erdbeere: ["#ff4757", "#ffe27a"], orange: ["#ff9a1f", "#ffe0a8"], traube: ["#8a4be8", "#d9c2ff"], birne: ["#c3dd3a", "#f4ffb8"], gold: ["#ffcf2e", "#fff6c2"], ei: ["#fffaf0", "#ffd23f"], braten: ["#c9702b", "#ffe0a8"], krume: ["#ffe27a", "#fff"] };
  function ereignis(e, w) {
    var c = B.c, x = e.x !== undefined ? px(e.x, e.y) : 0, y = e.x !== undefined ? py(e.x, e.y) : 0, A = ansicht[e.id];
    if (e.art === "fress") {
      if (A) A.beulen.push(0);
      anims.push({ art: "schluck", ding: e.ding, x: e.x, y: e.y, t: 0, d: 0.09 });
      if (e.p && w.art !== "demo" && w.art !== "klassisch" && w.art !== "duell") text("+" + e.p, x, y - c * 0.7, ["#fff", "#fff", "#fff3a0", "#ffd23f", "#ffa52e", "#ff6f61"][Math.min(5, e.kombo || 0)], c * (0.62 + 0.09 * Math.min(5, e.kombo || 0)));
      if (e.kombo === KERN.KOMBO_MAX && Math.random() < 0.35) teil({ x: x, y: y, vx: 0, vy: 0, g: 0, r: c * 2.4, f: "#ffd23f", t: 0, d: 0.45, form: 3 });
    } else if (e.art === "extra") { teil({ x: x, y: y, vx: 0, vy: 0, g: 0, r: c * 3, f: EFARBE[e.ding], t: 0, d: 0.5, form: 3 }); spritzer(x, y, [EFARBE[e.ding], "#fff"], 14, 5); if (w.art !== "demo") text(NAMEN[e.ding], x, y - c, EFARBE[e.ding], c * 0.72, 1.3); }
    else if (e.art === "huhn") { if (A) A.beulen.push(0); spritzer(x, y, ["#fff", "#efe6ff"], 22, 6, 2); if (w.art !== "demo") { text(e.p ? "+" + e.p : "+2", x, y - c, "#ffd23f", c * 1.05, 1.3); bannerZeigen("Erwischt!", "#ffd23f", 1.1); } ruettel = Math.max(ruettel, 0.25); }
    else if (e.art === "braten") { spritzer(x, y, ["#fff", "#ff8a1f", "#ffd23f"], 24, 6, 2); if (w.art !== "demo") bannerZeigen("Brathuhn!", "#ff8a1f", 1.2); }
    else if (e.art === "huhnDa") { spritzer(x, y, ["#fff"], 8, 3, 2); if (w.art !== "demo") text("Gack!", x, y - c, "#fff", c * 0.8, 1.2); }
    else if (e.art === "huhnWeg") spritzer(x, y, ["#fff"], 12, 4, 2);
    else if (e.art === "stein") { spritzer(x, y, [THEMEN[w.thema].so, THEMEN[w.thema].sv], 16, 6, 1); ruettel = Math.max(ruettel, 0.18); }
    else if (e.art === "steinDa") spritzer(x, y, ["rgba(255,255,255,.8)"], 5, 2.4);
    else if (e.art === "puff") spritzer(x, y, ["#ff8a1f", "#ffd23f"], 6, 3);
    else if (e.art === "schnitt") { e.k.forEach(function (q) { spritzer(px(q[0], q[1]), py(q[0], q[1]), [HAEUTE[w.schlangen[e.id].haut].kopf, "#fff"], 4, 3); }); }
    else if (e.art === "portal" || e.art === "da") { if (e.art === "portal" || w.zeit > 200) teil({ x: x, y: y, vx: 0, vy: 0, g: 0, r: c * 1.8, f: "#fff", t: 0, d: 0.4, form: 3 }); }
    else if (e.art === "tot") { anims.push({ art: "zerfall", k: e.k, haut: e.haut, t: 0, d: Math.min(1.1, 0.3 + e.k.length * 0.03), n: 0 }); ruettel = Math.max(ruettel, w.art === "demo" ? 0 : 0.5); if (w.art !== "demo" && e.k[0]) { blitz = 0.16; blitzFarbe = "#fff"; if (e.grund === "gegner" && w.art === "duell") text("Bumm!", px(e.k[0][0], e.k[0][1]), py(e.k[0][0], e.k[0][1]) - c, "#ff6f61", c); } }
    else if (e.art === "gerettet") { blitz = 0.2; blitzFarbe = "#ff9ac0"; bannerZeigen("Gerettet!", "#ff9ac0", 1.2); }
    else if (e.art === "welt") { altGrund = grund; ueberblende = 1; bannerZeigen(LEVEL.welten[e.thema], "#fff", 1.7); }
    else if (e.art === "tor") bannerZeigen("Ab ins Loch!", "#ffd23f", 1.6);
    else if (e.art === "enger") { bannerZeigen("Es wird eng!", "#ff6f61", 1.6); }
  }
  var NAMEN = { geist: "Geist", magnet: "Magnet", zeit: "Schneckentempo", schere: "Schnipp!", drache: "Drachenfeuer", herz: "Schutzherz", frost: "Eingefroren!", schwindel: "Schwindlig!" };
  function animsZeichnen(dt, w) {
    anims = anims.filter(function (a) {
      a.t += dt; var c = B.c;
      if (a.art === "schluck") { if (a.t >= a.d) { spritzer(px(a.x, a.y), py(a.x, a.y), SAFT[a.ding] || ["#fff"], ruhig ? 5 : 11, 4.6); return false; } stempel(ctx, a.ding, px(a.x, a.y), py(a.x, a.y), c, 1.08 * (1 - a.t / a.d * 0.5)); return true; }
      var soll = Math.min(a.k.length, Math.floor(Math.max(0, a.t - 0.12) / a.d * a.k.length + 0.001)), H = HAEUTE[a.haut] || HAEUTE[0], i;
      while (a.n < soll) { var q = a.k[a.n]; spritzer(px(q[0], q[1]), py(q[0], q[1]), [H.f(a.n, zeit), H.kopf, "#fff"], a.k.length > 40 ? 3 : 6, 5); a.n++; }
      for (i = a.k.length - 1; i >= a.n; i--) { var x = px(a.k[i][0], a.k[i][1]), y = py(a.k[i][0], a.k[i][1]); kreis(ctx, x, y, c * 0.47, TINTE); kreis(ctx, x, y, c * 0.4, i ? H.f(i, zeit) : H.kopf); }
      if (a.n === 0 && a.k[0]) { var kx = px(a.k[0][0], a.k[0][1]), ky = py(a.k[0][0], a.k[0][1]); [-1, 1].forEach(function (v) { kreis(ctx, kx + v * c * 0.2, ky - c * 0.08, c * 0.17, "#fff"); ctx.strokeStyle = TINTE; ctx.lineWidth = c * 0.06; ctx.beginPath(); ctx.moveTo(kx + v * c * 0.2 - c * 0.08, ky - c * 0.16); ctx.lineTo(kx + v * c * 0.2 + c * 0.08, ky); ctx.moveTo(kx + v * c * 0.2 + c * 0.08, ky - c * 0.16); ctx.lineTo(kx + v * c * 0.2 - c * 0.08, ky); ctx.stroke(); }); }
      return a.t < a.d + 0.15;
    });
  }

  // ---------- Ein Bild ----------
  function bild(w, dt) {
    zeit += dt;
    if (w.art === "klassisch") { klassisch(w, dt); return; }
    var kenn = [w.thema, vw, vh, B.c, B.ox, B.oy, B.dreh, w.offen, w.feldNrGrund || 0, w.level ? w.level.name : ""].join();
    if (kenn !== grundVon) { grundZeichnen(w); grundVon = kenn; steineVon = ""; }
    if (steineVon !== w.feldNr + "," + w.thema) { steineZeichnen(w); steineVon = w.feldNr + "," + w.thema; }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ruettel = Math.max(0, ruettel - dt * 1.6); if (ruettel > 0 && !ruhig) { ctx.fillStyle = THEMEN[w.thema].um; ctx.fillRect(0, 0, vw, vh); ctx.translate((Math.random() - 0.5) * ruettel * B.c * 0.9, (Math.random() - 0.5) * ruettel * B.c * 0.9); }
    ctx.drawImage(grund, 0, 0, vw, vh);
    if (ueberblende > 0 && altGrund) { ueberblende -= dt * 1.4; if (ueberblende > 0) { ctx.globalAlpha = Math.min(1, ueberblende); ctx.drawImage(altGrund, 0, 0, vw, vh); ctx.globalAlpha = 1; } else altGrund = null; }
    ctx.save(); ctx.beginPath(); ctx.rect(B.ox - 0.5, B.oy - (w.offen ? 0.5 : B.c * 0.3), B.bw + 1, B.bh + (w.offen ? 1 : B.c * 0.3 + 1)); ctx.clip();
    bodenZeichnen(w);
    w.schlangen.forEach(function (s) { if (!(s.eff.geist > 0 || s.schutz > 0)) schlangeZeichnen(w, s, dt); });
    ctx.restore();
    ctx.drawImage(steine, 0, 0, vw, vh);
    ctx.save(); ctx.beginPath(); ctx.rect(B.ox - 0.5, B.oy - (w.offen ? 0.5 : B.c * 0.3), B.bw + 1, B.bh + (w.offen ? 1 : B.c * 0.3 + 1)); ctx.clip();
    dingeZeichnen(w, dt); huhnZeichnen(w);                                    // über den Steinen, damit nichts Essbares dahinter verschwindet
    w.schlangen.forEach(function (s) { if (s.eff.geist > 0 || s.schutz > 0) schlangeZeichnen(w, s, dt); });
    w.geschosse.forEach(function (f) { var p = f.akk / 55, x = px(f.x + DX[f.r] * p, f.y + DY[f.r] * p), y = py(f.x + DX[f.r] * p, f.y + DY[f.r] * p); kreis(ctx, x, y, B.c * 0.42, "#ff5a1f"); kreis(ctx, x, y, B.c * 0.28, "#ffb01f"); kreis(ctx, x, y, B.c * 0.13, "#fff6c2"); if (!ruhig) teil({ x: x, y: y, vx: (Math.random() - 0.5) * 30, vy: (Math.random() - 0.5) * 30, g: 0, r: B.c * 0.16, f: Math.random() < 0.5 ? "#ff8a1f" : "#ffd23f", t: 0, d: 0.3, form: 0, w: 0, dw: 0 }); });
    animsZeichnen(dt, w);
    if (w.dunkel) dunkelZeichnen(w);
    ctx.restore();
    luftZeichnen(w, dt); teileZeichnen(dt); texteZeichnen(dt);
    if (blitz > 0) { blitz -= dt; ctx.globalAlpha = Math.max(0, blitz * 2.4); ctx.fillStyle = blitzFarbe; ctx.fillRect(0, 0, vw, vh); ctx.globalAlpha = 1; }
  }

  // ---------- Klassisch: das alte Handy ----------
  function klassisch(w, dt) {
    var c = B.c, i, x, y, INK = "#1d2b12", s = w.schlangen[0];
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.fillStyle = "#8fae46"; ctx.fillRect(0, 0, vw, vh); ctx.fillStyle = "#a8c256"; ctx.fillRect(B.ox, B.oy, B.bw, B.bh);
    ctx.strokeStyle = INK; ctx.lineWidth = Math.max(2, c * 0.14); ctx.strokeRect(B.ox - ctx.lineWidth, B.oy - ctx.lineWidth, B.bw + 2 * ctx.lineWidth, B.bh + 2 * ctx.lineWidth);
    ctx.fillStyle = "rgba(29,43,18,.2)"; for (y = 0; y < B.ze; y++) for (x = 0; x < B.sp; x++) ctx.fillRect(B.ox + (x + 0.5) * c - 1, B.oy + (y + 0.5) * c - 1, 2, 2);
    ctx.fillStyle = INK; var q = c / 4;
    w.dinge.forEach(function (d) { if (zeit % 0.5 < 0.34 || w.ende) { x = px(d.x, d.y); y = py(d.x, d.y); [[0, -1], [-1, 0], [1, 0], [0, 1]].forEach(function (p) { ctx.fillRect(x + p[0] * q - q / 2, y + p[1] * q - q / 2, q * 0.92, q * 0.92); }); } });
    var k = s.lebt ? s.k : ansicht.leiche && Math.floor(zeit * 5) % 2 ? ansicht.leiche : [];
    k.forEach(function (p, i) { x = px(p.x, p.y); y = py(p.x, p.y); ctx.fillRect(x - c * 0.45, y - c * 0.45, c * 0.9, c * 0.9); if (i + 1 < k.length) ctx.fillRect((x + px(k[i + 1].x, k[i + 1].y)) / 2 - c * 0.3, (y + py(k[i + 1].x, k[i + 1].y)) / 2 - c * 0.3, c * 0.6, c * 0.6); });
    if (k.length) { var rs = schirmR(s.r), hx = px(k[0].x, k[0].y), hy = py(k[0].x, k[0].y); ctx.fillStyle = "#a8c256"; [-1, 1].forEach(function (v) { ctx.fillRect(hx + DX[rs] * c * 0.12 + DY[rs] * v * c * 0.2 - c * 0.08, hy + DY[rs] * c * 0.12 + DX[rs] * v * c * 0.2 - c * 0.08, c * 0.16, c * 0.16); }); }
    if (s.lebt) ansicht.leiche = s.k.slice();
  }

  function neueRunde() { teile = []; texte = []; anims = []; ansicht = {}; gesehen = {}; banner = null; ruettel = blitz = 0; altGrund = null; ueberblende = 0; }
  // Kleine Schlange für die Auswahl der Haut
  function hautBild(c2, nr) {
    var g = c2.getContext("2d"), H = HAEUTE[nr], b = c2.width, h = c2.height, gr = h * 0.36, i, n = 60; g.clearRect(0, 0, b, h);
    var p = function (t) { return [b * 0.86 - t * b * 0.74, h * 0.5 + Math.sin(t * 7.2 + 0.6) * h * 0.18]; }, r = function (t) { return gr * 0.62 * (t > 0.72 ? 1 - (t - 0.72) / 0.28 * 0.8 : 1); };
    for (i = n; i >= 0; i--) { var a = p(i / n); kreis(g, a[0], a[1], r(i / n) + h * 0.035, TINTE); } for (i = n; i >= 0; i--) { var q = p(i / n); kreis(g, q[0], q[1], r(i / n), H.f(i / n * 7, 1.2)); }
    var k = p(0); oval(g, k[0], k[1], gr * 0.86 + h * 0.035, gr * 0.76 + h * 0.035, TINTE); oval(g, k[0], k[1], gr * 0.86, gr * 0.76, H.kopf); [-1, 1].forEach(function (v) { kreis(g, k[0] + gr * 0.14, k[1] + v * gr * 0.36, gr * 0.32, TINTE); kreis(g, k[0] + gr * 0.14, k[1] + v * gr * 0.36, gr * 0.25, "#fff"); kreis(g, k[0] + gr * 0.22, k[1] + v * gr * 0.36, gr * 0.13, TINTE); });
  }

  return { init: init, layout: layout, platz: platz, bild: bild, ereignis: ereignis, neueRunde: neueRunde, richtung: richtung, nachWelt: nachWelt, hautBild: hautBild, banner: bannerZeigen, konfetti: function () { if (!ruhig) konfetti(110); }, HAEUTE: HAEUTE, THEMEN: THEMEN, ZEICHEN: ZEICHEN,
    get B() { return B; }, get dreh() { return B.dreh; } };
})();
