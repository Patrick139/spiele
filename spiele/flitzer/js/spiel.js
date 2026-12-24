// spiel.js — Ablauf und Bedienung: Menü, Rennen, Pokal, geteiltes Bild oder ein Bild für alle, Eingaben (Finger, Tasten, Controller),
// Ergebnis und der Raum für mehrere Handys. Gerechnet wird in physik.js, gezeichnet in bild.js, verbunden in netz.js.
// Gespeichert: „flitzer_einst“ (Auswahl im Menü), „flitzer_best“ (Bestzeiten je Strecke), „flitzer_ton“, „flitzer_musik“; der Name steht wie bei Tetris in „sammlung_name“.
// Für die Prüfung im Browser: window.FLITZER (siehe Ende).
(function () {
"use strict";
var $ = function (id) { return document.getElementById(id); };
var FARBEN = [["#ff5b4a", "255,91,74"], ["#4aa8ff", "74,168,255"], ["#ffd23f", "255,210,63"], ["#45d16a", "69,209,106"], ["#d070ff", "208,112,255"]], FARBNAME = ["Rot", "Blau", "Gelb", "Grün", "Lila"];
var NAMEN = ["Kurven-Karl", "Bremsen-Berta", "Opa Vollgas", "Tante Turbo", "Blitz-Fritz", "Reifen-Resi", "Drift-Doris", "Vollgas-Franz", "Schnecken-Sepp", "Hupen-Hilde", "Sausewind", "Quietsche-Toni"];
var PUNKTE = [10, 7, 5, 3, 1], AUTOS = 5;
var cv = $("cv"), ctx = cv.getContext("2d", { alpha: false });
function lies(k, s) { try { var v = JSON.parse(localStorage.getItem(k)); return v === null ? s : v; } catch (e) { return s; } }
function schreib(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
function mische(l) { l = l.slice(); for (var i = l.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), x = l[i]; l[i] = l[j]; l[j] = x; } return l; }
function klemm(v, a, b) { return v < a ? a : v > b ? b : v; }
var TIPPEN = matchMedia("(pointer: coarse)").matches || "ontouchstart" in window, zeit = BILD.zeit;
function strecke(id) { return STRECKEN.liste.filter(function (s) { return s.id === id; })[0]; }

// ---------- Auswahl (bleibt gespeichert) ----------
var E = (function () {
  var s = { mit: "1", bild: "gegenueber", autos: ["rettung", "feuerwehr", "polizei", "traktor"], strecke: "kinderzimmer", stufe: "mittel", lenken: "finger", runden: 3, extras: true, hilfe: [false, false, false, false], voll: true, gelernt: false }, a = lies("flitzer_einst", {}) || {};
  for (var k in s) if (a[k] !== undefined && typeof a[k] === typeof s[k]) s[k] = a[k];
  s.autos = [0, 1, 2, 3].map(function (i) { return FAHRZEUGE.liste.some(function (f) { return f.id === s.autos[i]; }) ? s.autos[i] : ["rettung", "feuerwehr", "polizei", "traktor"][i]; }); s.hilfe = [0, 1, 2, 3].map(function (i) { return !!s.hilfe[i]; });
  if (!strecke(s.strecke) && !/^pokal[36]$/.test(s.strecke)) s.strecke = "kinderzimmer"; if (!KI.STUFEN[s.stufe] || s.stufe === "hilfe") s.stufe = "mittel"; if ([2, 3, 5].indexOf(s.runden) < 0) s.runden = 3; return s;
})();
function merke() { schreib("flitzer_einst", E); }
function meinName() { try { var n = (localStorage.getItem("sammlung_name") || "").trim(); return n.slice(0, 12) || "Du"; } catch (e) { return "Du"; } }

// ---------- Zustand ----------
var S = { phase: "menue", R: null, B: null, an: [], zonen: [], spieler: [], lauf: null, pokal: null, meld: [], demo: null, wahlFuer: 0, dpr: 1, b: 0, h: 0, rand: [0, 0, 0, 0], musikAb: false, netz: null, koZeit: 0, schleuse: 0 };
var ZIMMER = {};                                                                          // zuletzt gemalte Zimmer (höchstens zwei, sie sind groß)
function zimmer(id, px) {
  var z = ZIMMER[id]; if (z && z.px >= px * 0.86) { z.zuletzt = performance.now(); return z; }
  if (z) { z.boden.width = 1; delete ZIMMER[id]; }
  var ids = Object.keys(ZIMMER).sort(function (a, b) { return ZIMMER[a].zuletzt - ZIMMER[b].zuletzt; }); while (ids.length > 1) { var w = ids.shift(); if (S.B === ZIMMER[w]) continue; ZIMMER[w].boden.width = 1; delete ZIMMER[w]; }
  z = KULISSE.bauen(STRECKEN.bauen(id), px); z.zuletzt = performance.now(); if (id === "christbaum") z.lichter = lichter(z.S); return (ZIMMER[id] = z);
}
function lichter(S1) { var l = [], f = ["255,200,60", "255,90,80", "90,170,255", "255,250,230"]; for (var i = 0; i < S1.n; i += 7) [-1, 1].forEach(function (s, j) { var d = (S1.lim + 12) * s; l.push({ x: S1.x[i] - S1.ty[i] * d, y: S1.y[i] + S1.tx[i] * d, f: f[(i / 7 + j * 2) % 4] }); }); return l; }
function pxFuer(zoom) { var grenze = navigator.deviceMemory && navigator.deviceMemory <= 3 ? 8e6 : TIPPEN ? 13e6 : 26e6, r = 2 * KULISSE.RAND; return klemm(zoom * S.dpr, 0.9, Math.sqrt(grenze / ((STRECKEN.W + r) * (STRECKEN.H + r)))); }

// ---------- Schirm und Ansichten ----------
// Ruckeln fühlt sich an wie schwammiges Lenken. Kommen im Mittel weniger als 45 Bilder je Sekunde, wird deshalb gröber gezeichnet. Bringt das nichts
// (dann bremst etwas anderes, etwa der Stromsparmodus), bleibt es beim feinen Bild.
var TAKT = { fein: 1, mittel: 0.016, n: 0, vorher: 0, fertig: false };
function takten(dt) {
  if (TAKT.fertig || dt <= 0 || dt > 0.15) return; TAKT.mittel += (dt - TAKT.mittel) * 0.04; if (++TAKT.n < 100) return;
  if (TAKT.vorher && TAKT.mittel > TAKT.vorher * 0.9) { TAKT.fein = Math.min(1, TAKT.fein / 0.78); TAKT.fertig = true; groesse(); return; }
  TAKT.vorher = 0; if (TAKT.mittel > 0.0222 && TAKT.fein > 0.5) { TAKT.vorher = TAKT.mittel; TAKT.fein *= 0.78; TAKT.n = 0; groesse(); }
}
function groesse() {
  S.b = innerWidth; S.h = innerHeight; S.dpr = Math.min(window.devicePixelRatio || 1, TIPPEN ? 2.25 : 2) * TAKT.fein; cv.width = Math.round(S.b * S.dpr); cv.height = Math.round(S.h * S.dpr);
  var r = getComputedStyle($("rand")); S.rand = [r.paddingTop, r.paddingRight, r.paddingBottom, r.paddingLeft].map(function (x) { return parseFloat(x) || 0; }); layout();
}
function zoomFuer(b, h, teile) { var m = Math.sqrt(b * h), weit = teile > 1 ? 650 : 800, z = m / (weit + klemm((m - 620) * 0.16, 0, 150)); return teile > 1 ? z : Math.min(z, Math.min(b, h) / 600); }      // an der schmalen Seite mindestens 600 weit sehen
function layout() {
  var R = S.R, b = S.b, h = S.h, r = S.rand, n = S.spieler.length, V = [], Z = [], hoch = h > b;
  if (S.phase === "menue" || S.phase === "raum" || !R) return;
  var alt = S.an, ansicht = function (x, y, bb, hh, i, dreh) { var v = { x: x, y: y, b: bb, h: hh, nr: i < 0 ? -1 : S.spieler[i].nr, i: i, dreh: !!dreh, zoom: zoomFuer(bb, hh, i < 0 ? 1 : n), wackeln: 0, links: 0, rechts: 0, oben: 0, unten: 0 }; var a = alt.filter(function (q) { return q.nr === v.nr; })[0]; if (a) { v.kx = a.kx; v.ky = a.ky; v.lx = a.lx; v.ly = a.ly; } else kameraSetzen(v); V.push(v); return v; };
  if (R.modus === "ko") {
    var v = ansicht(0, 0, b, h, -1); v.zoom = Math.min(zoomFuer(b, h, 1), Math.min(b, h) / 470); v.oben = r[0];
    if (n === 1) Z = [[0, 0, b, h, 0, 0]]; else if (n === 2) Z = hoch ? [[0, h / 2, b, h / 2, 0, 0], [0, 0, b, h / 2, 1, 0]] : [[0, 0, b / 2, h, 0, 1], [b / 2, 0, b / 2, h, 0, 0]]; else Z = [[0, h / 2, b / 2, h / 2, 0, 1], [b / 2, h / 2, b / 2, h / 2, 0, 0], [0, 0, b / 2, h / 2, 1, 0], [b / 2, 0, b / 2, h / 2, 1, 1]].slice(0, n);
    S.zonen = Z.map(function (z, i) { return { i: i, x: z[0], y: z[1], b: z[2], h: z[3], dreh: !!z[4], kippen: false, knopfLinks: !!z[5], links: r[3], rechts: r[1], unten: z[4] ? r[0] : r[2] }; });
  } else {
    var l = 3;
    if (n <= 1) ansicht(0, 0, b, h, 0);
    else if (n === 2) { if (hoch) { ansicht(0, h / 2 + l, b, h / 2 - l, 0); ansicht(0, 0, b, h / 2 - l, 1, E.bild === "gegenueber"); } else { ansicht(0, 0, b / 2 - l, h, 0); ansicht(b / 2 + l, 0, b / 2 - l, h, 1); } }
    else { ansicht(0, 0, b / 2 - l, h / 2 - l, 0); ansicht(b / 2 + l, 0, b / 2 - l, h / 2 - l, 1); if (n === 3) ansicht(0, h / 2 + l, b, h / 2 - l, 2); else { ansicht(0, h / 2 + l, b / 2 - l, h / 2 - l, 2); ansicht(b / 2 + l, h / 2 + l, b / 2 - l, h / 2 - l, 3); } }
    V.forEach(function (v) { var li = v.x < 1 ? r[3] : 0, re = v.x + v.b > b - 1 ? r[1] : 0, ob = v.y < 1 ? r[0] : 0, un = v.y + v.h > h - 1 ? r[2] : 0; if (v.dreh) { v.links = re; v.rechts = li; v.oben = un; v.unten = ob; } else { v.links = li; v.rechts = re; v.oben = ob; v.unten = un; } });
    S.zonen = V.map(function (v) { return { i: v.i, x: v.x, y: v.y, b: v.b, h: v.h, dreh: v.dreh, kippen: v.dreh, knopfLinks: false, links: v.links, rechts: v.rechts, unten: v.unten }; });
  }
  S.zonen.forEach(function (z) { z.knopf = BILD.knopfLage(z); if (pfeileAn()) { var pr = z.knopf.r; z.pfeilR = klemm(Math.min(z.b, z.h) * 0.12, 32, 52); z.knopf.y -= z.pfeilR * 2 + 26; } if (z.knopfLinks) z.knopf.x = z.b - z.knopf.x + (z.links || 0) - (z.rechts || 0); });
  S.an = V; pauseKnopf();
}
function pfeileAn() { return TIPPEN && E.lenken === "pfeile"; }
function pauseKnopf() {
  var k = $("bPause"), n = S.spieler.length, b = S.b, h = S.h, r = S.rand, x = b - 48 - r[1], y = 8 + r[0];
  if (n > 1 && S.R.modus === "rennen") { x = b / 2 - 20; y = h / 2 - 20; } else if (n > 1 && h > b) y = h / 2 - 20;                          // geteiltes Bild: Mitte, wo sich die Ansichten treffen
  k.style.left = x + "px"; k.style.top = y + "px";
}

// ---------- Kamera ----------
// Das eigene Auto steht fast fest im Bild, die Kamera schaut ihm voraus (lx, ly: Vorlauf in Fahrtrichtung). Träge ist nur der Vorlauf: Hinkt die ganze
// Kamera hinterher, fühlt sich auch das Lenken schwammig an. Am Handy hochkant steht das Auto etwas höher, weil unten der Daumen liegt.
function kameraZiel(V, dt) {
  var R = S.R; if (V.nr >= 0) {
    var a = R.autos[V.nr], hb = V.b / 2 / V.zoom, hh = V.h / 2 / V.zoom, k = a.fall > 0 ? 0 : 0.5, g = dt === undefined ? 1 : 1 - Math.exp(-2.6 * dt), zx = klemm(a.vx * k, -hb * 0.4, hb * 0.4), zy = klemm(a.vy * k, -hh * 0.32, hh * 0.36);
    V.lx = (V.lx || 0) + (zx - (V.lx || 0)) * g; V.ly = (V.ly || 0) + (zy - (V.ly || 0)) * g; return [a.x + V.lx, a.y + V.ly + (TIPPEN && S.an.length === 1 && V.h > V.b ? hh * 0.1 : 0)];
  }
  var drin = R.autos.filter(function (a) { return !a.raus && a.fall <= 0; }); if (!drin.length) return [V.kx, V.ky]; drin.sort(function (a, b) { return b.weg - a.weg; });
  var l = drin[0], p = R.S.punkt(l.weg + 13, 0), mx = 0, my = 0; drin.forEach(function (a) { mx += a.x; my += a.y; }); mx /= drin.length; my /= drin.length; return [p.x * 0.6 + l.x * 0.18 + mx * 0.22, p.y * 0.6 + l.y * 0.18 + my * 0.22];
}
function kameraGrenze(V) { var hb = V.b / 2 / V.zoom, hh = V.h / 2 / V.zoom, W = STRECKEN.W, H = STRECKEN.H, u = KULISSE.RAND; V.kx = hb * 2 >= W + u * 2 ? W / 2 : klemm(V.kx, hb - u, W - hb + u); V.ky = hh * 2 >= H + u * 2 ? H / 2 : klemm(V.ky, hh - u, H - hh + u); }
function kameraSetzen(V) { if (!S.R) return; V.kx = 0; V.ky = 0; var z = kameraZiel(V); V.kx = z[0]; V.ky = z[1]; kameraGrenze(V); }
function kamera(V, dt) { var z = kameraZiel(V, dt), g = 1 - Math.exp(-(V.nr < 0 ? 3.4 : Math.hypot(z[0] - V.kx, z[1] - V.ky) > 90 ? 7 : 20) * dt); V.kx += (z[0] - V.kx) * g; V.ky += (z[1] - V.ky) * g; kameraGrenze(V); V.wackeln = Math.max(0, V.wackeln - dt * 34); }
function koSicht(V) { var k = 1 - klemm((S.koZeit - 9) / 22, 0, 0.5); return { x: V.kx, y: V.ky, b: V.b / V.zoom * k, h: V.h / V.zoom * k, k: k }; }

// ---------- Eingaben ----------
var NACHLAUF = 0.5, UNTEN = {}, TASTEN = [
  { l: ["ArrowLeft"], r: ["ArrowRight"], g: ["ArrowUp"], b: ["ArrowDown"], x: ["Space", "Enter", "ShiftRight", "ControlRight"] }, { l: ["KeyA"], r: ["KeyD"], g: ["KeyW"], b: ["KeyS"], x: ["KeyQ", "KeyE", "ShiftLeft", "Tab"] },
  { l: ["KeyJ"], r: ["KeyL"], g: ["KeyI"], b: ["KeyK"], x: ["KeyU", "KeyO"] }, { l: ["Numpad4"], r: ["Numpad6"], g: ["Numpad8"], b: ["Numpad5", "Numpad2"], x: ["Numpad0", "NumpadEnter"] }];
var TASTENTEXT = ["Lenken ◀ ▶   Extra: Leertaste", "Lenken A D   Extra: Q", "Lenken J L   Extra: U", "Ziffernblock 4 6   Extra: 0"];      // steht am PC während des Herunterzählens da
function taste(i, was) { var n = S.spieler.length, t = TASTEN[i] ? TASTEN[i][was].slice() : []; if (n === 1 && i === 0) t = t.concat(TASTEN[1][was]); return t.some(function (k) { return UNTEN[k]; }); }
function neuerSpieler(nr) { return { nr: nr, finger: null, ziel: null, los: 9, knopf: null, pfeile: {}, art: TIPPEN ? "finger" : "tasten" }; }
function eingaben(dt) {
  var R = S.R, pads = navigator.getGamepads ? Array.prototype.filter.call(navigator.getGamepads(), function (p) { return p && p.connected; }) : [], n = S.spieler.length;
  S.spieler.forEach(function (sp, i) {
    var r = R.autos[sp.nr].roh, l = taste(i, "l"), re = taste(i, "r"), br = taste(i, "b"), gs = taste(i, "g"), x = taste(i, "x"); r.lenk = 0; r.gas = 0; r.brems = 0; r.ziel = null; r.extra = sp.knopf !== null || x;
    if (l || re || br || gs) sp.art = "tasten";
    var pad = pads[pads.length >= n ? i : i - (n - pads.length)];
    if (pad) {
      var ax = pad.axes[0] || 0, ay = pad.axes[1] || 0, m = Math.hypot(ax, ay), kn = function (k) { return pad.buttons[k] && pad.buttons[k].pressed; }; if (m > 0.35 || kn(14) || kn(15) || kn(0) || kn(7)) sp.art = "pad";
      if (kn(0) || kn(1) || kn(2) || kn(3) || kn(5)) r.extra = true; if (kn(9) && !S.padPause) pause(); S.padPause = kn(9);
      if (sp.art === "pad") { r.gas = 1; if (kn(14) || kn(15)) r.lenk = kn(14) ? -1 : 1; else if (m > 0.35) r.ziel = Math.atan2(ay, ax); if (kn(6) || kn(13)) { r.gas = 0; r.brems = 1; } return; }
    }
    if (sp.art === "tasten") { r.lenk = (re ? 1 : 0) - (l ? 1 : 0); r.gas = br ? 0 : 1; r.brems = br ? 1 : 0; return; }
    if (pfeileAn()) { var pl = false, pr = false; for (var k in sp.pfeile) { if (sp.pfeile[k] < 0) pl = true; else pr = true; } r.lenk = pl && pr ? 0 : pl ? -1 : pr ? 1 : 0; r.gas = pl && pr ? 0 : 1; r.brems = pl && pr ? 1 : 0; return; }
    // Finger: Das Auto fährt dorthin, wohin gezogen wird, immer mit Vollgas. Kurz umgesetzt (losgelassen und neu angefasst) fährt es in derselben Richtung weiter; danach rollt es aus.
    var f = sp.finger; if (f) { if (f.w !== undefined) sp.ziel = f.kippen ? f.w + Math.PI : f.w; sp.los = 0; } else sp.los += dt || 0;
    if (f || sp.los < NACHLAUF) { r.gas = 1; r.ziel = sp.ziel; } else sp.ziel = null;
  });
}
function zoneBei(x, y) { return S.zonen.filter(function (z) { return x >= z.x && x < z.x + z.b && y >= z.y && y < z.y + z.h; })[0] || S.zonen[0]; }
function knopfAufSchirm(z) { return z.dreh ? [z.x + z.b - z.knopf.x, z.y + z.h - z.knopf.y] : [z.x + z.knopf.x, z.y + z.knopf.y]; }
cv.addEventListener("pointerdown", function (e) {
  TON.wecken(); if (S.phase !== "rennen" || !S.R) return; e.preventDefault(); var z = zoneBei(e.clientX, e.clientY), sp = S.spieler[z.i]; if (!sp) return; try { cv.setPointerCapture(e.pointerId); } catch (x) {}
  var k = knopfAufSchirm(z); if (S.R.extras && Math.hypot(e.clientX - k[0], e.clientY - k[1]) < z.knopf.r * 1.45) { sp.knopf = e.pointerId; return; }
  if (e.pointerType === "mouse" && !TIPPEN && e.button !== 0) return; sp.art = "finger";
  if (pfeileAn()) { var lx = z.dreh ? z.x + z.b - e.clientX : e.clientX - z.x; sp.pfeile[e.pointerId] = lx < z.b / 2 ? -1 : 1; return; }
  if (!sp.finger) sp.finger = { id: e.pointerId, ox: e.clientX, oy: e.clientY, x: e.clientX, y: e.clientY, kippen: z.kippen };
});
cv.addEventListener("pointermove", function (e) {
  for (var i = 0; i < S.spieler.length; i++) { var f = S.spieler[i].finger; if (!f || f.id !== e.pointerId) continue; var l = e.getCoalescedEvents ? e.getCoalescedEvents() : []; for (var k = 0; k < l.length; k++) RENNEN.leine(f, l[k].clientX, l[k].clientY); RENNEN.leine(f, e.clientX, e.clientY); }      // auch die Zwischenpunkte eines schnellen Strichs
});
["pointerup", "pointercancel"].forEach(function (n) { cv.addEventListener(n, function (e) { S.spieler.forEach(function (sp) { if (sp.finger && sp.finger.id === e.pointerId) sp.finger = null; if (sp.knopf === e.pointerId) sp.knopf = null; delete sp.pfeile[e.pointerId]; }); }); });
cv.addEventListener("contextmenu", function (e) { e.preventDefault(); });
addEventListener("keydown", function (e) {
  TON.wecken(); if (S.phase !== "rennen") { if (e.code === "Escape" && S.phase === "pause") weiter(); return; }
  if (e.code === "Escape" || e.code === "KeyP") { if (!e.repeat) pause(); return; } UNTEN[e.code] = true; if (/^(Arrow|Space|Tab|Numpad)/.test(e.code)) e.preventDefault();
});
addEventListener("keyup", function (e) { delete UNTEN[e.code]; });
addEventListener("blur", function () { UNTEN = {}; });

// ---------- ein Rennen aufbauen ----------
// c = { strecke, runden, modus, saat, extras, reihe, fahrer: [{ name, fahrzeug, art, stufe, hilfe, mensch, lokal }] }
function starteRennen(c, fertig) {
  var D = strecke(c.strecke); S.lauf = c; S.phase = "laden"; ueberZu(); TON.musikAus(); TON.motorenAus(); $("menue").classList.add("weg"); $("fuss").classList.add("weg"); $("bPause").classList.add("weg"); document.body.classList.add("imspiel"); S.demo = null;
  $("ladeTitel").textContent = D.name; $("ladeText").textContent = D.text; $("lade").classList.remove("weg"); verlaufRein();
  var seit = performance.now();
  setTimeout(function () {
    S.spieler = []; c.fahrer.forEach(function (f, nr) { if (f.lokal !== undefined) S.spieler[f.lokal] = neuerSpieler(nr); });
    c.fahrer.forEach(function (f, i) { f.farbe = FARBEN[i][0]; });
    var R = RENNEN.neu(c.strecke, c.fahrer, { runden: c.runden, modus: c.modus, saat: c.saat, extras: c.extras, reihe: c.reihe }); R.autos.forEach(function (a, i) { a.farbe2 = FARBEN[i][0]; a.rgb = FARBEN[i][1]; });
    S.R = R; S.an = []; S.meld = []; S.koZeit = 0; S.endeT = 0; BILD.leeren(); UNTEN = {}; S.phase = "laden"; layout(); var zoom = Math.max.apply(null, S.an.map(function (v) { return v.zoom; })); S.B = zimmer(c.strecke, pxFuer(zoom));
    if (!S.B.gemalt) { S.B.gemalt = true; try { S.B.boden.getContext("2d").getImageData(0, 0, 1, 1); } catch (e) {} }      // erzwingt das Malen jetzt, sonst ruckelt der Start
    if (S.netz) R.melde = function (m) { NETZ.sende({ t: "e", m: m }); };
    setTimeout(function () { if (fertig) fertig(); else los(); }, Math.max(0, (S.schnellstart ? 0 : 900) - (performance.now() - seit)));      // so lange bleibt der Hinweis zum Zimmer mindestens stehen
  }, 40);
}
function los() { $("lade").classList.add("weg"); $("bPause").classList.remove("weg"); S.phase = "rennen"; S.an.forEach(kameraSetzen); wachHalten(true); if (!E.gelernt && TIPPEN && !pfeileAn()) S.lernen = 7; }
// Fahrerliste: zuerst die Menschen an diesem Gerät, dann der Computer
function mitComputer(menschen, anzahl) {
  var ids = mische(FAHRZEUGE.liste.map(function (f) { return f.id; }).filter(function (id) { return !menschen.some(function (m) { return m.fahrzeug === id; }); })), nam = mische(NAMEN), l = menschen.slice(); while (l.length < anzahl) l.push({ name: nam.pop(), fahrzeug: ids.pop(), art: "ki", stufe: E.stufe }); return l;
}
function startAusMenue() {
  TON.wecken(); TON.spiel("taste"); if (E.mit === "netz") { netzWahl(); return; }
  var n = +E.mit, ko = n > 1 && E.bild === "eins", m = []; for (var i = 0; i < n; i++) m.push({ name: n === 1 ? meinName() : "Spieler " + (i + 1), fahrzeug: E.autos[i], art: "mensch", hilfe: E.hilfe[i], lokal: i });
  vollbild(true); var id = E.strecke; S.pokal = null; if (/^pokal/.test(id)) { if (ko) id = "kinderzimmer"; else S.pokal = neuerPokal(id); }
  starteRennen({ strecke: S.pokal ? S.pokal.liste[0] : id, runden: E.runden, modus: ko ? "ko" : "rennen", saat: Math.floor(Math.random() * 1e6), extras: E.extras, fahrer: mitComputer(m, ko ? Math.max(4, n) : AUTOS), reihe: reihe(n, ko ? Math.max(4, n) : AUTOS) });
}
function neuerPokal(id) { var alle = STRECKEN.liste.map(function (s) { return s.id; }); if (id === "pokal3") { var w = mische(alle).slice(0, 3); alle = alle.filter(function (x) { return w.indexOf(x) >= 0; }); } return { liste: alle, i: 0, punkte: [0, 0, 0, 0, 0] }; }
function reihe(menschen, n) { var l = []; for (var i = menschen; i < n; i++) l.push(i); return l.concat(mische(Array.from({ length: menschen }, function (_, k) { return k; }))); }      // Menschen starten hinten

// ---------- Ereignisse: Töne, Meldungen, Wackeln ----------
function istHier(nr) { return S.spieler.some(function (sp) { return sp.nr === nr; }); }
function naehe(e) { if (e.nr !== undefined && istHier(e.nr) || e.nr2 !== undefined && istHier(e.nr2)) return 1; if (S.R.modus === "ko") return 0.7; var x = e.x, y = e.y; if (x === undefined && e.nr !== undefined) { x = S.R.autos[e.nr].x; y = S.R.autos[e.nr].y; } if (x === undefined) return 0.5; var d = 1e9; S.spieler.forEach(function (sp) { var a = S.R.autos[sp.nr]; d = Math.min(d, Math.hypot(a.x - x, a.y - y)); }); return klemm(1 - d / 640, 0, 1) * 0.6; }
function melden(nr, text, farbe, dauer, gr, unten) { S.an.forEach(function (V) { if (nr !== null && V.nr !== nr && V.nr !== -1) return; S.meld = S.meld.filter(function (m) { return !(m.V === V && !!m.unten === !!unten); }); S.meld.push({ V: V, text: text, farbe: farbe, t: 0, dauer: dauer, gr: gr, unten: unten }); }); }
function wackel(nr, k) { S.an.forEach(function (V) { if (V.nr === nr) V.wackeln = Math.max(V.wackeln, k); }); }
function zittern(p) { try { if (navigator.vibrate && navigator.userActivation && navigator.userActivation.hasBeenActive) navigator.vibrate(p); } catch (e) {} }
function ereignisse(R) {
  for (var i = 0; i < R.ev.length; i++) {
    var e = R.ev[i], n = naehe(e), hier = e.nr !== undefined && istHier(e.nr), a = e.nr !== undefined ? R.autos[e.nr] : null, g = Math.min(S.b, S.h) < 500 ? 0.8 : 1.15; BILD.ereignis(R, e);
    switch (e.a) {
      case "zahl": TON.spiel("zahl"); melden(null, String(e.n), ["#ffffff", "#ffd23f", "#ff9a2e", "#ff5b4a"][e.n], 0.9, 110 * g); break;
      case "los": TON.spiel("los"); melden(null, "LOS!", "#55e082", 1, 92 * g); if (R.modus === "rennen" || !S.musikAb) { TON.musik(R.S.id); S.musikAb = true; } break;
      case "rums": TON.spiel("rums", e.k / 380 * n); if (hier) { wackel(e.nr, Math.min(9, e.k / 45)); if (e.k > 170) zittern(18); } break;
      case "krach": TON.spiel("krach", e.k / 260 * n); if (hier) wackel(e.nr, Math.min(7, e.k / 50)); break;
      case "bums": TON.spiel(e.art === "ente" || e.art === "kaefer" ? e.art : "bums", klemm(e.k / 200, 0.3, 1) * n); break;
      case "schleuder": TON.spiel("schleuder", n); if (hier) { wackel(e.nr, 11); zittern([45, 30, 70]); } break;
      case "platt": case "kleb": case "zurueck": case "blubb": TON.spiel(e.a, n); break;
      case "klein": case "gross": case "nass": case "fleck": case "extraDa": case "kiste": if (hier) TON.spiel(e.a); break;
      case "sprung": case "landen": if (hier) TON.spiel(e.a, e.a === "landen" ? e.k / 330 : 1); break;
      case "klick": TON.spiel("klick", klemm(e.k / 260, 0.2, 1) * (n + 0.2)); break;
      case "turbo": case "blaseWeg": case "murmelTrifft": TON.spiel(e.a === "murmelTrifft" ? "krach" : e.a, n); break;
      case "extra": TON.spiel(e.extra === "hupe" && /rettung|feuerwehr|polizei/.test(a.fz.id) ? "sirene" : e.extra, Math.max(n, e.extra === "schrumpf" ? 0.8 : 0)); break;
      case "fall": TON.spiel(e.art === "wasser" ? "platsch" : "fall", n); if (hier) { zittern(90); melden(e.nr, e.art === "wasser" ? "Platsch!" : "Hoppla!", "#ffffff", 1.1, 44 * g); } break;
      case "zug": TON.spiel("zug", Math.max(n, 0.15)); if (hier) { wackel(e.nr, 15); zittern(130); melden(e.nr, "Tuuut!", "#ffd23f", 1.1, 52 * g); } break;
      case "runde": if (hier) { TON.spiel(e.letzte ? "letzte" : "runde"); melden(e.nr, e.letzte ? "Letzte Runde!" : "Runde " + e.n, e.letzte ? "#ffd23f" : "#ffffff", 1.5, 44 * g); if (e.letzte && S.spieler.length === 1) TON.musikSchneller(1.13); } break;
      case "platz": if (hier && R.t > 4) { TON.spiel("platz"); melden(e.nr, e.platz + ". Platz", ["#ffd23f", "#e4ecf6", "#ffae6b"][e.platz - 1] || "#fff", 0.9, 32 * g, true); } break;
      case "ziel": if (hier) { TON.spiel(e.platz <= 3 ? "ziel" : "zielSpaet"); melden(e.nr, e.platz + ". Platz!", ["#ffd23f", "#e4ecf6", "#ffae6b"][e.platz - 1] || "#fff", 2.8, 66 * g); bestzeit(R, a); } break;
      case "raus": TON.spiel("raus"); break;
      case "punkt": TON.spiel("punkt"); melden(null, "Punkt für " + (a.mensch && S.spieler.length > 1 ? FARBNAME[a.nr] : a.name) + "!", a.farbe2, 1.9, 46 * g); break;
      case "koNeu": S.koZeit = 0; break;
      case "ende": S.endeT = 0.5; break;
    }
  }
  R.ev.length = 0;
}
function bestzeit(R, a) {
  var B = lies("flitzer_best", {}) || {}, id = R.S.id, b = B[id] || {}, r = Math.min.apply(null, a.zeiten), neu = {}; r = Math.round(r * 100) / 100; if (!b.runde || r < b.runde) { neu.runde = !!b.runde; b.runde = r; } var k = "r" + R.runden, z = Math.round(a.zeit * 100) / 100; if (!b[k] || z < b[k]) { neu.rennen = true; b[k] = z; } B[id] = b; schreib("flitzer_best", B); S.neueBest = neu.rennen ? id : null;
}

// ---------- jedes Bild ----------
var letzte = 0;
function rahmen(t) {
  requestAnimationFrame(rahmen); if (!letzte) letzte = t - 17; var dt = (t - letzte) / 1000; if (S.phase === "menue" || S.phase === "raum") { if (dt < 0.03) return; letzte = t; demoBild(Math.min(dt, 0.1)); return; } letzte = t; if (S.halt) return; if (S.phase === "rennen") takten(dt); bildschritt(dt);
}
function bildschritt(dt) { if (!S.R || S.phase === "laden") return; rechnen(Math.min(dt, 0.25)); if (S.R) malen(); }
function rechnen(dt) {
  var R = S.R; if (S.phase === "rennen" || S.phase === "ergebnis") {
    if (S.phase === "rennen") eingaben(dt); if (S.netz) { netzTakt(dt); if (S.R !== R) return; } R.schritt(dt); ereignisse(R); BILD.schritt(R, Math.min(dt, 0.05)); S.an.forEach(function (V) { kamera(V, Math.min(dt, 0.1)); });
    if (R.modus === "ko" && R.phase === "lauf" && R.koWarte <= 0) { S.koZeit += dt; RENNEN.koPruefen(R, koSicht(S.an[0])); }
    S.meld.forEach(function (m) { m.t += dt; }); S.meld = S.meld.filter(function (m) { return m.t < m.dauer; });
    if (S.phase === "rennen") motoren(R); if (S.lernen > 0 && R.t > 0) { S.lernen -= dt; if (S.spieler.some(function (sp) { return sp.finger && sp.finger.w !== undefined; }) && R.t > 3) { S.lernen = 0; E.gelernt = true; merke(); } }
    if (S.endeT > 0) { S.endeT -= dt; if (S.endeT <= 0) { S.endeT = 0; if (S.phase === "rennen") rennenAus(); } }
  }
}
function motoren(R) { S.spieler.forEach(function (sp, i) { var a = R.autos[sp.nr], an = !a.raus && a.fall <= 0 && !a.fertig; TON.motor(i, a.fz.id, Math.abs(a.tempo) + (a.turbo > 0 ? 90 : 0), an ? (R.phase === "zahl" ? 0.25 : a.eing.gas) : 0, an ? 1 / Math.sqrt(S.spieler.length) : 0); }); }
function malen() {
  var c = ctx, R = S.R; c.setTransform(S.dpr, 0, 0, S.dpr, 0, 0); if (S.an.length > 1) { c.fillStyle = "#1a1040"; c.fillRect(0, 0, S.b, S.h); }
  S.an.forEach(function (V) { BILD.ansicht(c, R, S.B, V, S.dpr, { namen: !!S.netz || S.spieler.length > 1, alleNamen: V.nr < 0 }); });
  if (R.modus === "ko") koAnzeige(c, R); else S.an.forEach(function (V) { BILD.anzeige(c, R, S.B, V, R.autos[V.nr], { kopf: S.an.length === 1 }); });
  S.zonen.forEach(function (z) {
    var a = R.autos[S.spieler[z.i].nr], sp = S.spieler[z.i]; c.save(); if (z.dreh) { c.translate(z.x + z.b, z.y + z.h); c.rotate(Math.PI); } else c.translate(z.x, z.y);
    if (R.modus === "ko" && R.extras && !a.raus) { c.beginPath(); c.arc(z.knopf.x, z.knopf.y, z.knopf.r + 5, 0, 6.283); c.strokeStyle = a.farbe2; c.lineWidth = 5; c.stroke(); }
    if (!a.raus && !a.fertig) { BILD.extraKnopf(c, R, z.knopf, a, { taste: sp.art === "tasten" ? ["Leertaste", "Q", "U", "0"][z.i] : "" }); if (pfeileAn()) pfeileMalen(c, z, sp); } c.restore();
    if (sp.finger && !pfeileAn()) fingerMalen(c, sp.finger, a.farbe2); if (sp.finger && !pfeileAn() && sp.ziel !== null && !a.raus && !a.fertig && a.fall <= 0) zeigerMalen(c, S.an.filter(function (v) { return v.nr === a.nr || v.nr < 0; })[0], a, sp.ziel);
    if (a.falschT > 1.1 && !a.fertig) { var V = S.an.filter(function (v) { return v.nr === a.nr; })[0]; if (V && Math.floor(R.t * 3) % 2) BILD.meldung(c, V, "↶ Falsche Richtung", "#ff8a7a", 0.3, 1.2, 28); }
  });
  S.meld.forEach(function (m) { BILD.meldung(c, m.V, m.text, m.farbe, m.t, m.dauer, m.gr, m.unten); });
  if (S.lernen > 0 && !S.spieler.some(function (sp) { return sp.finger; })) S.zonen.forEach(function (z) { BILD.meldung(c, z, "Finger hier aufs Bild und ziehen", "#ffe9a0", 0.3 + (Math.sin(R.t * 4) + 1) * 0.1, 1.3, 22, true); });
  if (!TIPPEN && R.phase === "zahl" && !R.koRunde && (S.spieler.length > 1 || !E.gelernt)) S.zonen.forEach(function (z) { if (S.spieler[z.i].art === "tasten") BILD.meldung(c, z, TASTENTEXT[z.i], "#ffe9a0", 0.3, 2, 21, true); });
}
// Ring um den Finger mit einer Spitze in die gezogene Richtung (der Daumen verdeckt die Mitte)
function fingerMalen(c, f, farbe) {
  c.save(); c.translate(f.x, f.y); c.globalAlpha = 0.55; c.lineWidth = 3; c.strokeStyle = "#fff"; c.fillStyle = "rgba(20,10,50,.28)"; c.beginPath(); c.arc(0, 0, 45, 0, 6.283); c.fill(); c.stroke();
  if (f.w !== undefined) { c.rotate(f.w); c.globalAlpha = 0.95; c.beginPath(); c.moveTo(70, 0); c.lineTo(50, -15); c.lineTo(50, 15); c.closePath(); c.fillStyle = farbe; c.strokeStyle = "#fff"; c.lineWidth = 2.5; c.lineJoin = "round"; c.fill(); c.stroke(); } c.restore();
}
// Kleine Spitze vor dem Auto: zeigt ohne Verzögerung, wohin gerade gezogen wird
function zeigerMalen(c, V, a, ziel) {
  if (!V) return; var z = V.zoom, d = V.dreh ? -1 : 1; c.save(); c.beginPath(); c.rect(V.x, V.y, V.b, V.h); c.clip(); c.translate(V.x + V.b / 2 + (a.x - V.kx) * z * d, V.y + V.h / 2 + (a.y - V.ky) * z * d); c.rotate(ziel + (V.dreh ? Math.PI : 0)); c.translate(40 * z + 7, 0);
  c.beginPath(); c.moveTo(9, 0); c.lineTo(-5, -9); c.lineTo(-1.5, 0); c.lineTo(-5, 9); c.closePath(); c.fillStyle = "#fff"; c.strokeStyle = a.farbe2; c.lineWidth = 2.5; c.lineJoin = "round"; c.globalAlpha = 0.92; c.stroke(); c.fill(); c.restore();
}
function pfeileMalen(c, z, sp) {
  var r = z.pfeilR, y = z.h - r - 14 - (z.unten || 0), an = {}; for (var k in sp.pfeile) an[sp.pfeile[k]] = 1;
  [[-1, r + 14 + (z.links || 0)], [1, z.b - r - 14 - (z.rechts || 0)]].forEach(function (p) { c.save(); c.translate(p[1], y); c.globalAlpha = an[p[0]] ? 0.95 : 0.55; c.beginPath(); c.arc(0, 0, r, 0, 6.283); c.fillStyle = an[p[0]] ? "#ffd23f" : "rgba(24,12,56,.8)"; c.fill(); c.strokeStyle = "#fff"; c.lineWidth = 3; c.stroke(); c.scale(p[0], 1); c.beginPath(); c.moveTo(-r * 0.3, -r * 0.45); c.lineTo(r * 0.45, 0); c.lineTo(-r * 0.3, r * 0.45); c.closePath(); c.fillStyle = an[p[0]] ? "#2a1b00" : "#fff"; c.fill(); c.restore(); });
}
// Anzeige für „ein Bild für alle“: Punkte oben, Knöpfe in den Ecken, enger werdender Rahmen
function koAnzeige(c, R) {
  var V = S.an[0], s = koSicht(V); if (s.k < 1) { var b = s.b * V.zoom, h = s.h * V.zoom, x = (V.b - b) / 2, y = (V.h - h) / 2; c.save(); c.fillStyle = "rgba(20,5,30,.5)"; c.beginPath(); c.rect(0, 0, V.b, V.h); c.rect(x + b, y, -b, h); c.fill(); c.strokeStyle = Math.floor(R.t * 4) % 2 ? "#ff5b4a" : "#ffd23f"; c.lineWidth = 5; c.strokeRect(x, y, b, h); c.restore(); }
  var n = R.autos.length, hoch = S.h > S.b, platz = S.b - (hoch && S.spieler.length > 1 ? 128 : 116), bk = Math.min(84, platz / n), x0 = hoch && S.spieler.length > 1 ? S.b - n * bk - 6 : (S.b - n * bk) / 2, y0 = 8 + S.rand[0];
  R.autos.forEach(function (a, i) { var x = x0 + i * bk, y = y0; c.save(); c.globalAlpha = a.raus ? 0.4 : 1; FAHRZEUGE.rr(c, x + 2, y, bk - 4, 34, 11); c.fillStyle = "rgba(20,10,48,.82)"; c.fill(); c.strokeStyle = a.farbe2; c.lineWidth = 2.6; c.stroke(); c.save(); c.translate(x + bk * 0.36, y + 17); c.scale(0.62, 0.62); FAHRZEUGE.male(c, a.fz.id, a.farbe); c.restore(); BILD.schrift(c, String(a.punkte), x + bk * 0.76, y + 18, 20, "#fff", "center"); c.restore(); });
}

// ---------- Vorführung im Menü ----------
function demoStart(id) {
  if (S.demo && S.demo.id === id) return; S.demoWunsch = id; clearTimeout(S.demoT); S.demoT = setTimeout(function () {
    if (S.phase !== "menue" && S.phase !== "raum") return; id = S.demoWunsch; var B = zimmer(id, klemm(zoomFuer(S.b, S.h, 1) * S.dpr, 0.9, 1.25)); var f = mitComputer([], AUTOS); f.forEach(function (x, i) { x.farbe = FARBEN[i][0]; x.stufe = "mittel"; });
    var R = RENNEN.neu(id, f, { runden: 999, saat: Math.floor(Math.random() * 1e5) }); R.autos.forEach(function (a, i) { a.farbe2 = FARBEN[i][0]; }); R.t = -0.05; BILD.leeren(); S.demo = { id: id, R: R, B: B, V: { x: 0, y: 0, b: S.b, h: S.h, nr: 0, kx: R.autos[0].x, ky: R.autos[0].y, zoom: 1, wackeln: 0 }, wechsel: 7 };
  }, S.demo ? 120 : 20);
}
function demoBild(dt) {
  var d = S.demo; if (!d) return; var R = d.R, V = d.V; R.schritt(dt); R.ev.forEach(function (e) { BILD.ereignis(R, e); }); R.ev.length = 0; BILD.schritt(R, dt); V.b = S.b; V.h = S.h; V.zoom = zoomFuer(S.b, S.h, 1) * 0.94; d.wechsel -= dt; if (d.wechsel <= 0) { d.wechsel = 9; V.nr = (V.nr + 1) % R.autos.length; }
  // das Auto soll im freien Streifen über den Karten zu sehen sein
  var a = R.autos[V.nr], oben = Math.min(S.h * 0.5, (S.h > 520 ? clampTitel() : 60)), g = 1 - Math.exp(-2.4 * dt), zx = a.x + a.vx * 0.2, zy = a.y + a.vy * 0.12 + (S.h / 2 - oben) / V.zoom; V.kx += (zx - V.kx) * g; V.ky += (zy - V.ky) * g; var hb = V.b / 2 / V.zoom; V.kx = hb * 2 >= STRECKEN.W ? STRECKEN.W / 2 : klemm(V.kx, hb, STRECKEN.W - hb);
  ctx.setTransform(S.dpr, 0, 0, S.dpr, 0, 0); BILD.ansicht(ctx, R, d.B, V, S.dpr, {});
}
function clampTitel() { return klemm(S.h * 0.26, 150, 240) * 0.62; }

// ---------- Ende eines Rennens ----------
function rennenAus() {
  if (S.netz && NETZ.rolle === "gast") { if (S.phase === "rennen") S.netz.warteEnde = 6; return; }                                      // das Ergebnis kommt vom Gastgeber
  var R = S.R, rang = RENNEN.rangliste(R); if (R.modus === "ko") rang = R.autos.slice().sort(function (a, b) { return b.punkte - a.punkte || a.platz - b.platz; });
  var P = S.pokal, l = rang.map(function (a, k) { if (P) P.punkte[a.nr] += PUNKTE[k] || 0; return { nr: a.nr, zeit: a.zeit, punkte: P ? P.punkte[a.nr] : a.punkte, plus: P ? PUNKTE[k] || 0 : 0 }; });
  if (S.netz) NETZ.sende({ t: "ende", l: l, pokal: P ? { i: P.i, n: P.liste.length, punkte: P.punkte } : null }); ergebnis(l);
}
function autoIn(leinwand, id, farbe, dreh) { var c = leinwand.getContext("2d"), b = leinwand.clientWidth || +leinwand.getAttribute("data-b") || 58, h = leinwand.clientHeight || +leinwand.getAttribute("data-h") || 40; leinwand.width = b * 2; leinwand.height = h * 2; c.setTransform(2, 0, 0, 2, b, h); c.translate(0, 0); var s = Math.min(b / 60, h / 38); c.scale(s, s); if (dreh) c.rotate(dreh); c.save(); c.translate(1.5, 2.5); c.fillStyle = "rgba(0,0,0,.28)"; FAHRZEUGE.rr(c, -23, -12, 46, 24, 5); c.fill(); c.restore(); FAHRZEUGE.male(c, id, farbe); }
function autosMalen(el) { Array.prototype.forEach.call(el.querySelectorAll("canvas[data-auto]"), function (k) { autoIn(k, k.getAttribute("data-auto"), k.getAttribute("data-farbe")); }); }
function ergebnis(l) {
  var R = S.R, P = S.pokal, ko = R.modus === "ko", gast = S.netz && NETZ.rolle === "gast", ende = P && P.i >= P.liste.length - 1, A = R.autos; S.phase = "ergebnis"; TON.motorenAus(); TON.musikAus(); $("bPause").classList.add("weg"); wachHalten(false); S.meld = []; if (!TIPPEN && !E.gelernt) { E.gelernt = true; merke(); }
  var ich = l.filter(function (x) { return istHier(x.nr); }), sieger = A[l[0].nr], h;
  if (ko) h = "<h2>" + (sieger.mensch ? "🏆 " + esc(S.spieler.length > 1 ? FARBNAME[sieger.nr] + " gewinnt!" : sieger.name + " gewinnt!") : "🏆 " + esc(sieger.name) + " gewinnt!") + "</h2>";
  else { var pl = l.indexOf(ich[0]) + 1; h = "<h2>" + (S.spieler.length > 1 ? (sieger.mensch ? "🏆 " + esc(sieger.name) + " gewinnt!" : "Der Computer war schneller") : pl === 1 ? "🏆 Gewonnen!" : pl === 2 ? "🥈 Zweiter Platz!" : pl === 3 ? "🥉 Dritter Platz!" : pl + ". Platz") + "</h2>"; }
  h += "<p class='leise'>" + esc(strecke(R.S.id).name) + (P ? " · Rennen " + (P.i + 1) + " von " + P.liste.length : "") + (S.neueBest === R.S.id && S.spieler.length === 1 ? " · <b style='color:var(--gelb)'>neue Bestzeit!</b>" : "") + "</p><ol class='rang'>";
  l.forEach(function (x, k) { var a = A[x.nr]; h += "<li class='" + (istHier(x.nr) ? "ich" : "") + "'><span class='pl' style='color:" + (["#ffd23f", "#e4ecf6", "#ffae6b"][k] || "#fff") + "'>" + (k + 1) + ".</span><canvas data-auto='" + a.fz.id + "' data-farbe='" + a.farbe + "' data-b='58' data-h='40'></canvas><span class='wer'>" + esc(a.name) + "<small>" + esc(a.fz.name) + "</small></span><span class='zt'>" + (ko ? "" : x.zeit ? zeit(x.zeit) : "–") + "</span><span class='pk'>" + (ko ? x.punkte : P ? "+" + x.plus : "") + "</span></li>"; }); h += "</ol>";
  if (P && !ende) h += "<p class='leise'>Pokal bisher: " + A.map(function (a) { return { a: a, p: P.punkte[a.nr] }; }).sort(function (x, y) { return y.p - x.p; }).slice(0, 3).map(function (x) { return "<b>" + esc(x.a.name) + "</b> " + x.p; }).join(" · ") + "</p>";
  S.neueBest = null;
  if (gast) h += "<p class='status'>" + (P && ende ? "" : "Der Gastgeber startet das nächste Rennen …") + "</p>" + (P && ende ? "<button class='gross' data-a='sieger'>Zur Siegerehrung</button>" : "") + "<button class='link' data-a='menue'>Raum verlassen</button>";
  else if (P) h += "<button class='gross" + (ende ? "" : " gruen") + "' data-a='" + (ende ? "sieger" : "naechstes") + "'>" + (ende ? "Zur Siegerehrung" : "Weiter: " + esc(strecke(P.liste[P.i + 1]).name)) + "</button><button class='link' data-a='menue'>Zum Menü</button>";
  else h += "<button class='gross gruen' data-a='nochmal'>Nochmal</button><div class='reihe'><button class='knopf' data-a='andere'>Nächste Strecke</button><button class='knopf' data-a='" + (S.netz ? "raum" : "menue") + "'>" + (S.netz ? "Zum Raum" : "Zum Menü") + "</button></div>";
  ueber(h);
}
function siegerehrung() {
  var P = S.pokal, A = S.R.autos, l = A.slice().sort(function (a, b) { return P.punkte[b.nr] - P.punkte[a.nr] || a.platz - b.platz; }), feld = function (a, k) { return "<div style='padding:0;background:none'><canvas data-auto='" + a.fz.id + "' data-farbe='" + a.farbe + "' data-b='88' data-h='62'></canvas><span class='n' style='display:block'>" + esc(a.name) + "</span><div class='p" + k + "'>" + k + "</div></div>"; }, gast = S.netz && NETZ.rolle === "gast";
  var h = "<h2>🏆 " + esc(l[0].name) + (l[0].mensch && S.spieler.length === 1 && istHier(l[0].nr) ? ": Pokal gewonnen!" : " gewinnt den Pokal!") + "</h2><div class='podest'>" + feld(l[1], 2) + feld(l[0], 1) + feld(l[2], 3) + "</div><ol class='rang'>" + l.map(function (a, k) { return "<li class='" + (istHier(a.nr) ? "ich" : "") + "'><span class='pl'>" + (k + 1) + ".</span><canvas data-auto='" + a.fz.id + "' data-farbe='" + a.farbe + "' data-b='58' data-h='40'></canvas><span class='wer'>" + esc(a.name) + "</span><span></span><span class='pk'>" + P.punkte[a.nr] + "</span></li>"; }).join("") + "</ol>" +
    (gast ? "<p class='status'>Der Gastgeber entscheidet, wie es weitergeht …</p><button class='link' data-a='menue'>Raum verlassen</button>" : "<button class='gross gruen' data-a='neuerPokal'>Neuer Pokal</button><button class='link' data-a='" + (S.netz ? "raum" : "menue") + "'>" + (S.netz ? "Zum Raum" : "Zum Menü") + "</button>");
  ueber(h); TON.spiel("ziel"); S.an.forEach(function (V) { for (var i = 0; i < 4; i++) BILD.konfetti(V.kx + (Math.random() - 0.5) * V.b / V.zoom * 0.7, V.ky + (Math.random() - 0.5) * V.h / V.zoom * 0.6); });
}
function naechstes(strId) {
  var c = S.lauf, P = S.pokal, n = S.spieler.length, neu = { strecke: strId, runden: c.runden, modus: c.modus, saat: Math.floor(Math.random() * 1e6), extras: c.extras, fahrer: c.fahrer, reihe: c.reihe };
  if (P && P.i > 0) neu.reihe = S.R.autos.map(function (a) { return a.nr; }).sort(function (a, b) { return P.punkte[a] - P.punkte[b]; });                    // im Pokal startet der Führende ganz hinten
  if (S.netz) netzStart(neu); else starteRennen(neu);
}

// ---------- Überlagerungen, Pause ----------
function ueber(h) { $("kasten").innerHTML = h; $("ueber").classList.remove("weg"); $("kasten").scrollTop = 0; autosMalen($("kasten")); }
function ueberZu() { $("ueber").classList.add("weg"); $("kasten").innerHTML = ""; }
function schalterHtml(id, an, text) { return "<button class='schalter" + (an ? " an" : "") + "' data-a='" + id + "'><i></i><span>" + text + "</span></button>"; }
function pause() {
  if (S.phase !== "rennen") return; if (S.netz) { pauseNetz(); return; } S.phase = "pause"; TON.pause(true); UNTEN = {}; S.spieler.forEach(function (sp) { sp.finger = null; sp.ziel = null; sp.los = 9; sp.knopf = null; sp.pfeile = {}; });
  ueber("<h2>Pause</h2><button class='gross gruen' data-a='weiter'>Weiterfahren</button><div class='reihe'><button class='knopf' data-a='nochmal'>Neu starten</button><button class='knopf' data-a='menue'>Zum Menü</button></div>" + (TIPPEN ? "<div class='chips'><button class='chip" + (E.lenken === "finger" ? " an" : "") + "' data-a='finger'>Lenken mit dem Finger</button><button class='chip" + (E.lenken === "pfeile" ? " an" : "") + "' data-a='pfeile'>Lenken mit ◀ ▶</button></div>" : "") + schalterHtml("ton", TON.an, "Geräusche") + schalterHtml("musik", TON.musikAn, "Musik"));
}
function pauseNetz() { ueber("<h2>Kurz raus?</h2><p class='leise'>Das Rennen läuft weiter, die anderen fahren schon.</p><button class='gross gruen' data-a='zu'>Weiterfahren</button>" + schalterHtml("ton", TON.an, "Geräusche") + schalterHtml("musik", TON.musikAn, "Musik") + "<button class='link' data-a='menue'>Rennen verlassen</button>"); }
function weiter() { if (S.phase !== "pause") return; S.phase = "rennen"; ueberZu(); TON.pause(false); letzte = 0; }
$("ueber").addEventListener("click", function (e) {
  var b = e.target.closest("[data-a]"); if (!b || b.disabled) return; TON.wecken(); TON.spiel("taste"); var a = b.getAttribute("data-a");
  if (a === "weiter") weiter(); else if (a === "zu") ueberZu(); else if (a === "menue") zumMenue();
  else if (a === "nochmal") { TON.pause(false); naechstes(S.lauf.strecke); }
  else if (a === "naechstes") { S.pokal.i++; naechstes(S.pokal.liste[S.pokal.i]); }
  else if (a === "andere") { var l = STRECKEN.liste.map(function (s) { return s.id; }), id = l[(l.indexOf(S.lauf.strecke) + 1) % l.length]; E.strecke = id; merke(); naechstes(id); }
  else if (a === "sieger") siegerehrung();
  else if (a === "neuerPokal") { S.pokal = neuerPokal(S.pokal.liste.length === 6 ? "pokal6" : "pokal3"); naechstes(S.pokal.liste[0]); }
  else if (a === "ton") { TON.setzeTon(!TON.an); b.classList.toggle("an", TON.an); if (S.phase === "pause") TON.pause(true); } else if (a === "musik") { TON.setzeMusik(!TON.musikAn); b.classList.toggle("an", TON.musikAn); }
  else if (a === "finger" || a === "pfeile") { E.lenken = a; merke(); layout(); Array.prototype.forEach.call(b.parentNode.children, function (k) { k.classList.toggle("an", k === b); }); }
  else netzAktion(a, b);
});
$("bPause").addEventListener("click", pause);
document.addEventListener("visibilitychange", function () { if (document.hidden) { if (!S.netz) pause(); else TON.pause(true); } else { if (S.netz && S.phase === "rennen") TON.pause(false); if (S.phase === "rennen") wachHalten(true); } });
// Zurück-Taste: aus dem Rennen erst in die Pause, von dort ins Menü
var imVerlauf = false;
function verlaufRein() { if (!imVerlauf) { try { history.pushState({ flitzer: 1 }, ""); imVerlauf = true; } catch (e) {} } }
addEventListener("popstate", function () { imVerlauf = false; if (S.phase === "rennen" && !S.netz) { verlaufRein(); pause(); } else if (S.phase !== "menue") zumMenue(true); });
var wach = null;
function wachHalten(an) { try { if (an && navigator.wakeLock && !wach) navigator.wakeLock.request("screen").then(function (w) { wach = w; w.addEventListener("release", function () { wach = null; }); }).catch(function () {}); else if (!an && wach) { wach.release(); wach = null; } } catch (e) {} }
function vollbild(an) {
  try { if (an && TIPPEN && E.voll && !document.fullscreenElement && document.documentElement.requestFullscreen && !matchMedia("(display-mode: fullscreen)").matches) document.documentElement.requestFullscreen({ navigationUI: "hide" }).catch(function () {}); else if (!an && document.fullscreenElement) document.exitFullscreen().catch(function () {}); } catch (e) {}
}
function zumMenue(vonZurueck) {
  if (S.netz) netzAus(); TON.pause(false); TON.musikAus(); TON.motorenAus(); wachHalten(false); vollbild(false); ueberZu(); S.phase = "menue"; S.R = null; S.B = null; S.spieler = []; S.an = []; S.zonen = []; S.pokal = null; S.musikAb = false; document.body.classList.remove("imspiel"); $("bPause").classList.add("weg"); $("lade").classList.add("weg"); $("menue").classList.remove("weg"); $("fuss").classList.remove("weg"); menue();
  if (!vonZurueck && imVerlauf) { imVerlauf = false; history.back(); }
}

// ---------- Menü ----------
function chips(id, liste, wert, fn) { var el = $(id); el.innerHTML = liste.map(function (x) { return "<button class='chip" + (x[0] === wert ? " an" : "") + "' data-w='" + x[0] + "' aria-pressed='" + (x[0] === wert) + "'>" + x[1] + "</button>"; }).join(""); el.onclick = function (e) { var b = e.target.closest("[data-w]"); if (!b) return; TON.wecken(); TON.spiel("taste"); fn(b.getAttribute("data-w")); merke(); menue(); }; }
function menschen() { return E.mit === "netz" ? 1 : +E.mit; }
function menue() {
  var gross = Math.min(innerWidth, innerHeight) >= 560, geraet = gross ? "an diesem Gerät" : "an diesem Handy", mit = [["1", "Allein<small>gegen den Computer</small>"], ["2", "Zu zweit<small>" + geraet + "</small>"]]; if (!gross && +E.mit > 2) E.mit = "2"; if (gross) mit.push(["3", "Zu dritt<small>" + geraet + "</small>"], ["4", "Zu viert<small>" + geraet + "</small>"]); mit.push(["netz", "Eigene Handys<small>bis zu fünf im WLAN</small>"]);
  chips("cMit", mit, E.mit, function (w) { E.mit = w; S.wahlFuer = 0; });
  var n = menschen(); $("zuZweit").classList.toggle("weg", n < 2); if (gross && E.bild === "gegenueber") E.bild = "geteilt";
  chips("cBild", gross ? [["geteilt", "Geteiltes Bild"], ["eins", "Ein Bild für alle"]] : [["gegenueber", "Geteilt<small>gegenüber sitzen</small>"], ["geteilt", "Geteilt<small>nebeneinander</small>"], ["eins", "Ein Bild<small>für alle</small>"]], E.bild, function (w) { E.bild = w; });
  $("bildText").textContent = E.bild === "eins" ? "Wer aus dem Bild fällt, ist raus. Der Letzte bekommt den Punkt, wer drei Punkte hat, gewinnt." : "Jeder sieht sein eigenes Auto" + (gross ? "." : ". Handy hochkant flach auf den Tisch legen.");
  if (S.wahlFuer >= n) S.wahlFuer = 0; $("cWer").classList.toggle("weg", n < 2); $("autoTitel").textContent = n < 2 ? "Dein Auto" : "Autos";
  if (n > 1) chips("cWer", E.autos.slice(0, n).map(function (a, i) { return [String(i), "<span style='display:inline-block;width:11px;height:11px;border-radius:50%;margin-right:6px;background:" + FARBEN[i][0] + "'></span>Spieler " + (i + 1)]; }), String(S.wahlFuer), function (w) { S.wahlFuer = +w; });
  autoWahl($("autos"), E.autos[S.wahlFuer], FARBEN[S.wahlFuer][0], function (id) { E.autos[S.wahlFuer] = id; merke(); menue(); });
  var f = FAHRZEUGE.hol(E.autos[S.wahlFuer]), pk = function (k) { var s = ""; for (var i = 0; i < 5; i++) s += "<i class='" + (i < k ? "v" : "") + "'></i>"; return s; }; $("kann").innerHTML = "<span><b>" + f.name + "</b><br>" + f.kann.charAt(0).toUpperCase() + f.kann.slice(1) + "</span><span class='werte'>Tempo<span>" + pk(f.punkte[0]) + "</span>Antritt<span>" + pk(f.punkte[1]) + "</span>Halt<span>" + pk(f.punkte[2]) + "</span></span>";
  $("sHilfe").classList.toggle("an", E.hilfe[S.wahlFuer]);
  streckenWahl(); chips("cStufe", [["leicht", "Leicht"], ["mittel", "Mittel"], ["schwer", "Schwer"]], E.stufe, function (w) { E.stufe = w; });
  chips("cLenken", [["finger", "Finger<small>zeigt, wohin es geht</small>"], ["pfeile", "Pfeile ◀ ▶<small>links und rechts</small>"]], E.lenken, function (w) { E.lenken = w; }); chips("cRunden", [["2", "2"], ["3", "3"], ["5", "5"]], String(E.runden), function (w) { E.runden = +w; });
  $("sExtras").classList.toggle("an", E.extras); $("sTon").classList.toggle("an", TON.an); $("sMusik").classList.toggle("an", TON.musikAn); $("sVoll").classList.toggle("an", E.voll); $("sVoll").classList.toggle("weg", !TIPPEN);
  $("bStart").textContent = E.mit === "netz" ? "Raum öffnen oder mitfahren" : "Los geht's!"; demoStart(/^pokal/.test(E.strecke) ? (S.demo ? S.demo.id : "kinderzimmer") : E.strecke);
}
function autoWahl(el, wert, farbe, fn) {
  el.innerHTML = FAHRZEUGE.liste.map(function (f) { return "<button class='auto" + (f.id === wert ? " an" : "") + "' data-id='" + f.id + "' aria-pressed='" + (f.id === wert) + "' aria-label='" + f.name + "'><canvas data-auto='" + f.id + "' data-farbe='" + farbe + "' data-b='66' data-h='46'></canvas><span>" + f.kurz + "</span></button>"; }).join(""); autosMalen(el);
  el.onclick = function (e) { var b = e.target.closest("[data-id]"); if (b) { TON.wecken(); TON.spiel("taste"); fn(b.getAttribute("data-id")); } };
}
var BILDER = {};
function streckenWahl() {
  var el = $("strecken"), ko = menschen() > 1 && E.bild === "eins", best = lies("flitzer_best", {}) || {}; if (ko && /^pokal/.test(E.strecke)) E.strecke = "kinderzimmer";
  var l = ko ? [] : [["pokal3", "Kleiner Pokal", "drei Strecken, ausgelost"], ["pokal6", "Großer Pokal", "alle sechs Strecken"]], links = el.scrollLeft;
  el.innerHTML = STRECKEN.liste.map(function (s) { var b = best[s.id] && best[s.id]["r" + E.runden]; return "<button class='strecke" + (E.strecke === s.id ? " an" : "") + "' data-id='" + s.id + "' aria-pressed='" + (E.strecke === s.id) + "'><canvas width='300' height='200'></canvas><b>" + s.name.replace(/(Kinder|Frühstücks|Schreib|Bade|Christ)(?=[a-z])/, "$1&shy;") + "</b><small>" + s.kurz + "</small>" + (b && !ko ? "<small class='rekord'>Bestzeit " + zeit(b) + "</small>" : "") + "</button>"; }).join("") +
    l.map(function (p) { return "<button class='strecke" + (E.strecke === p[0] ? " an" : "") + "' data-id='" + p[0] + "' aria-pressed='" + (E.strecke === p[0]) + "'><span class='pokalbild'>🏆</span><b>" + p[1] + "</b><small>" + p[2] + "</small></button>"; }).join("");
  el.scrollLeft = links; el.onclick = function (e) { var b = e.target.closest("[data-id]"); if (!b) return; TON.wecken(); TON.spiel("taste"); E.strecke = b.getAttribute("data-id"); merke(); menue(); }; bilderMalen();
}
function bilderMalen() {                                                                  // kleine Bilder der Zimmer: eines nach dem anderen, damit das Menü sofort da ist
  var offen = null; Array.prototype.forEach.call($("strecken").querySelectorAll(".strecke canvas"), function (k) { var id = k.parentNode.getAttribute("data-id"); if (BILDER[id]) k.getContext("2d").drawImage(BILDER[id], 0, 0, 300, 200); else if (!offen) offen = id; });
  if (offen && !S.maltBild) { S.maltBild = true; setTimeout(function () { S.maltBild = false; BILDER[offen] = KULISSE.vorschau(offen, 300, 200); bilderMalen(); }, 60); }
}
$("bStart").addEventListener("click", startAusMenue);
$("sHilfe").addEventListener("click", function () { E.hilfe[S.wahlFuer] = !E.hilfe[S.wahlFuer]; merke(); menue(); });
$("sExtras").addEventListener("click", function () { E.extras = !E.extras; merke(); menue(); }); $("sVoll").addEventListener("click", function () { E.voll = !E.voll; merke(); menue(); });
$("sTon").addEventListener("click", function () { TON.setzeTon(!TON.an); TON.spiel("taste"); menue(); }); $("sMusik").addEventListener("click", function () { TON.setzeMusik(!TON.musikAn); menue(); });
Object.keys(RENNEN.EXTRAS).forEach(function (id) { var k = document.createElement("canvas"), t = document.createElement("span"), c = k.getContext("2d"); k.width = k.height = 68; c.translate(34, 34); c.scale(1.35, 1.35); DINGE.ZEICHEN[id](c); t.innerHTML = "<b>" + RENNEN.EXTRAS[id].name + "</b> " + RENNEN.EXTRAS[id].text; $("extraListe").appendChild(k); $("extraListe").appendChild(t); });

// ---------- Mehrere Handys: Raum öffnen, beitreten, gemeinsam starten ----------
// S.netz = { ich: Nummer meines Autos, leute: [{ id, n, f }] (0 = Gastgeber), bereit: {}, sendT, wahl: { strecke, stufe } }
function raumPhase() { S.phase = "raum"; S.R = null; S.an = []; S.zonen = []; S.spieler = []; document.body.classList.remove("imspiel"); $("menue").classList.add("weg"); $("fuss").classList.add("weg"); $("bPause").classList.add("weg"); $("lade").classList.add("weg"); }
function nameFeld() { var n = meinName(); return "<input class='feld' id='nName' maxlength='12' autocomplete='off' placeholder='Dein Name' aria-label='Dein Name' value='" + (n === "Du" ? "" : esc(n)) + "'>"; }
function nameSpeichern() { var f = $("nName"); if (!f) return; var n = f.value.trim().slice(0, 12); try { if (n) localStorage.setItem("sammlung_name", n); } catch (e) {} }
function netzName() { var n = meinName(); return n === "Du" ? FAHRZEUGE.hol(E.autos[0]).name : n; }
function netzWahl(text) { raumPhase(); verlaufRein(); ueber("<h2>Eigene Handys</h2><p class='leise'>Jeder fährt am eigenen Handy, alle im selben WLAN oder Hotspot.</p>" + nameFeld() + "<button class='gross' data-a='nAuf'>Raum öffnen</button><button class='gross blau' data-a='nRein'>Mitfahren</button><p class='status'>" + esc(text || "") + "</p><button class='link' data-a='menue'>Zurück</button>"); }
function schlafen(ms) { return new Promise(function (ok) { setTimeout(ok, ms); }); }
function raumOeffnen() {
  nameSpeichern(); var nummer = VERB.nummerNeu(); S.netz = { ich: 0, leute: [{ id: "host", n: netzName(), f: E.autos[0] }], bereit: {}, sendT: 0, nummer: nummer, status: "Fragt dein Handy nach der Kamera, bitte erlauben: Nur so finden sich die Handys im WLAN. Aufgenommen wird nichts." }; raumZeigen();
  NETZ.aufNachricht = netzNachricht; NETZ.aufStatus = netzStatus;
  Promise.race([S.test ? Promise.resolve() : VERB.kameraFreischalten(), schlafen(7000)]).then(function () { if (!S.netz || S.netz.nummer !== nummer) return; S.netz.status = "Verbinde mit der Vermittlung …"; leuteZeigen(); return NETZ.eroeffnen(nummer); }).catch(function (e) { if (S.netz) { S.netz.status = "Das ging nicht: " + e.message; raumZeigen(); } });
}
function raumZeigen() {
  var Q = S.netz; if (!Q) return; raumPhase(); if (NETZ.rolle === "gast") { raumGast(); return; }
  var st = STRECKEN.liste.map(function (s) { return [s.id, s.name]; }).concat([["pokal3", "Kleiner Pokal (3 Strecken)"], ["pokal6", "Großer Pokal (alle 6)"]]);
  ueber("<h2>Dein Raum</h2><div class='nummer' id='nNummer'>" + Q.nummer + "</div><div class='qr'><canvas id='nQr' width='10' height='10'></canvas></div><p class='leise' style='font-size:14px'>Die anderen scannen den Code mit der Handy-Kamera. Oder sie öffnen Mini-Flitzer, tippen auf „Eigene Handys“, dann „Mitfahren“, und geben die Nummer ein.</p>" +
    "<ul class='leute' id='nLeute'></ul><p class='status' id='nStatus'></p><div class='reihe'><select class='feld' id='nStrecke' aria-label='Strecke'>" + st.map(function (s) { return "<option value='" + s[0] + "'" + (s[0] === E.strecke ? " selected" : "") + ">" + s[1] + "</option>"; }).join("") + "</select><select class='feld' id='nStufe' aria-label='Computergegner' style='flex:.7'>" + [["leicht", "Leicht"], ["mittel", "Mittel"], ["schwer", "Schwer"]].map(function (s) { return "<option value='" + s[0] + "'" + (s[0] === E.stufe ? " selected" : "") + ">" + s[1] + "</option>"; }).join("") + "</select></div>" +
    "<button class='gross' data-a='nStart' id='nStart'>Rennen starten</button><button class='link' data-a='menue'>Raum schließen</button>");
  VERB.qrZeichnen($("nQr"), VERB.nummerAlsLink(Q.nummer), 190); $("nStrecke").onchange = function () { E.strecke = this.value; merke(); raumRund(); }; $("nStufe").onchange = function () { E.stufe = this.value; merke(); raumRund(); }; leuteZeigen();
}
function leuteZeigen() {
  var Q = S.netz, el = $("nLeute"); if (!Q || !el) return; el.innerHTML = Q.leute.map(function (p, i) { return "<li><i style='background:" + FARBEN[i][0] + "'></i><canvas data-auto='" + p.f + "' data-farbe='" + FARBEN[i][0] + "' data-b='55' data-h='38'></canvas>" + esc(p.n) + (i === Q.ich ? " <span class='leise'>(du)</span>" : "") + "</li>"; }).join(""); autosMalen(el);
  if (NETZ.rolle === "host" || NETZ.rolle === null) { var k = $("nStart"); if (k) { k.disabled = Q.leute.length < 2; k.textContent = Q.leute.length < 2 ? "Warte auf Mitfahrer …" : "Rennen starten (" + Q.leute.length + " Handys)"; } var s = $("nStatus"); if (s) s.textContent = Q.leute.length < 2 ? Q.status || "" : ""; }
}
function raumRund() {                                                                     // der Gastgeber sagt jedem, wer da ist und welche Nummer er selbst hat
  if (NETZ.rolle !== "host" || !S.netz) return; var l = S.netz.leute.map(function (p) { return { n: p.n, f: p.f }; });
  S.netz.leute.forEach(function (p, i) { if (i) NETZ.sendeAn(p.id, { t: "raum", sp: l, du: i, strecke: E.strecke, stufe: E.stufe }); });
}
function mitfahrenZeigen(nummer, text) {
  raumPhase(); verlaufRein(); S.netz = null; ueber("<h2>Mitfahren</h2>" + nameFeld() + "<p class='leise'>Nummer vom Handy, das den Raum geöffnet hat:</p><input class='nummer' id='nEin' inputmode='numeric' pattern='[0-9]*' maxlength='4' autocomplete='off' placeholder='····' aria-label='Nummer, vier Ziffern' value='" + (nummer || "") + "'><button class='gross blau' data-a='nVerbinden' id='nVerbinden'>Verbinden</button><p class='status' id='nStatus'>" + esc(text || "") + "</p><button class='link' data-a='menue'>Zurück</button>");
  var f = $("nEin"); f.addEventListener("input", function () { f.value = f.value.replace(/\D/g, "").slice(0, 4); if (f.value.length === 4) verbinden(); }); f.addEventListener("keydown", function (e) { if (e.key === "Enter") verbinden(); });
}
function verbinden() {
  var nummer = VERB.nummerAus($("nEin").value), st = $("nStatus"); nameSpeichern(); if (!nummer) { st.textContent = "Bitte alle vier Ziffern eingeben."; return; } if (S.verbindet) return; S.verbindet = true; $("nVerbinden").disabled = true; $("nEin").blur(); st.textContent = "Suche den Raum …"; NETZ.aufNachricht = netzNachricht; NETZ.aufStatus = netzStatus;
  NETZ.beitreten(nummer, function (t) { if ($("nStatus")) $("nStatus").textContent = t; }).then(function () { S.verbindet = false; S.netz = { ich: -1, leute: [], bereit: {}, sendT: 0, nummer: nummer }; NETZ.sende({ t: "hallo", n: netzName(), f: E.autos[0], v: NETZ.FASSUNG }); }).catch(function (e) { S.verbindet = false; if (S.phase === "raum") mitfahrenZeigen(nummer, e.message); });
}
function raumGast() {
  var Q = S.netz; ueber("<h2>Im Raum " + Q.nummer + "</h2><ul class='leute' id='nLeute'></ul><p class='zeile2' style='text-align:left'>Dein Auto</p><div class='autos' id='nAutos'></div><p class='status' id='nStatus'></p><button class='link' data-a='menue'>Raum verlassen</button>"); leuteZeigen();
  autoWahl($("nAutos"), E.autos[0], FARBEN[Math.max(0, Q.ich)][0], function (id) { E.autos[0] = id; merke(); NETZ.sende({ t: "auto", f: id }); raumGast(); }); var s = Q.wahl; $("nStatus").textContent = (s ? (strecke(s.strecke) ? strecke(s.strecke).name : s.strecke === "pokal3" ? "Kleiner Pokal" : "Großer Pokal") + ". " : "") + "Gleich geht's los, der Gastgeber startet.";
}
function netzStatus(art, id) {
  var Q = S.netz; if (!Q) return;
  if (art === "bereit") { Q.status = "Warte auf Mitfahrer …"; leuteZeigen(); } else if (art === "fehler") { Q.status = "Die Vermittlung ist nicht erreichbar. Zum Verbinden braucht es kurz Internet."; leuteZeigen(); }
  else if (art === "weg") { var i = Q.leute.findIndex(function (p) { return p.id === id; }); if (i > 0) { if (S.R && S.phase !== "raum") ausgefallen(Q.leute[i].nr); Q.leute.splice(i, 1); raumRund(); if (S.phase === "raum") leuteZeigen(); } delete Q.bereit[id]; pruefeBereit(); }
  else if (art === "host weg") { netzAus(); netzWahl("Die Verbindung zum Gastgeber ist weg."); }
}
function ausgefallen(nr) { var a = S.R && S.R.autos[nr]; if (!a || a.eigen) return; a.art = "ki"; a.eigen = true; a.mensch = false; a.netz = null; a.stufe = E.stufe; melden(null, a.name + " ist weg, der Computer fährt weiter", "#ffd23f", 2.4, 20, true); NETZ.sende({ t: "weg", nr: nr }); }
function netzNachricht(m, von) {
  var Q = S.netz, R = S.R, host = NETZ.rolle === "host"; if (!Q || !m) return;
  if (host) {
    var p = Q.leute.filter(function (x) { return x.id === von; })[0];
    if (m.t === "hallo") { if (m.v !== NETZ.FASSUNG) { NETZ.sendeAn(von, { t: "alt" }); return; } if (!p) Q.leute.push({ id: von, n: String(m.n || "Gast").slice(0, 12), f: FAHRZEUGE.hol(m.f).id }); raumRund(); if (S.phase === "raum") leuteZeigen(); }
    else if (m.t === "auto" && p) { p.f = FAHRZEUGE.hol(m.f).id; raumRund(); if (S.phase === "raum") leuteZeigen(); }
    else if (m.t === "bereit") { Q.bereit[von] = true; pruefeBereit(); }
    else if (m.t === "p" && R && p) m.a.forEach(function (z) { if (z[0] !== p.nr) return; var a = R.autos[z[0]]; if (a && !a.eigen) { a.netzRoh = z; NETZ.entpacke(R, z); } });
    else if (m.t === "e" && R && p && m.m) { NETZ.anwenden(R, m.m); NETZ.sende(m, von); }
    return;
  }
  if (m.t === "raum") { Q.leute = m.sp; Q.wahl = { strecke: m.strecke, stufe: m.stufe }; Q.ich = m.du; if (S.phase === "raum") raumGast(); }
  else if (m.t === "zurRaum") { raumZeigen(); }
  else if (m.t === "alt") { netzAus(); netzWahl("Auf den Handys laufen verschiedene Fassungen. Bitte überall die Seite neu laden."); }
  else if (m.t === "start") {
    Q.ich = m.du; Q.warteEnde = 0; S.pokal = m.pokal ? { i: m.pokal.i, liste: m.pokal.liste, punkte: m.pokal.punkte } : null;
    starteRennen({ strecke: m.strecke, runden: m.runden, modus: "rennen", saat: m.saat, extras: m.extras, reihe: m.reihe, fahrer: m.fahrer.map(function (f, i) { return { name: f.n, fahrzeug: f.f, mensch: f.m, art: i === m.du ? "mensch" : "fern", hilfe: i === m.du && E.hilfe[0], lokal: i === m.du ? 0 : undefined }; }) }, function () { $("ladeText").textContent = "Gleich geht's los, die anderen richten noch ein …"; NETZ.sende({ t: "bereit" }); });
  } else if (m.t === "los") { if (S.phase === "laden") los(); }
  else if (m.t === "p" && R) { m.a.forEach(function (z) { NETZ.entpacke(R, z); }); var ab = m.z - R.t; if (Math.abs(ab) > 0.6) R.t += ab; else if (Math.abs(ab) > 0.03) R.t += ab * 0.08; if (R.phase === "zahl" && R.t >= 0) R.t = Math.min(R.t, 0.05); }
  else if (m.t === "e" && R) NETZ.anwenden(R, m.m);
  else if (m.t === "weg" && R && R.autos[m.nr]) R.autos[m.nr].mensch = false;
  else if (m.t === "ende" && R) { Q.warteEnde = 0; if (m.pokal && S.pokal) S.pokal.punkte = m.pokal.punkte; ergebnis(m.l); }
}
function netzStart(c) {                                                                   // nur der Gastgeber: Fahrerliste für alle, jeder bekommt seine Nummer
  var Q = S.netz, ich = Q.leute[0], folge = c && Q.leute.every(function (p) { return c.fahrer[p.nr]; }); NETZ.vermittlungZu(); Q.bereit = {}; clearTimeout(Q.frist);
  if (!folge) Q.leute.forEach(function (p, i) { p.nr = i; });
  var person = function (p) { return { name: p.n, fahrzeug: p.f, mensch: true, art: p === ich ? "mensch" : "fern", hilfe: p === ich && E.hilfe[0], lokal: p === ich ? 0 : undefined }; };
  // im nächsten Rennen behält jeder seine Nummer (und seine Pokalpunkte); wer inzwischen weg ist, wird vom Computer gefahren
  var f = !folge ? mitComputer(Q.leute.map(person), AUTOS) : c.fahrer.map(function (x, i) { var p = Q.leute.filter(function (q) { return q.nr === i; })[0]; return p ? person(p) : { name: x.name, fahrzeug: x.fahrzeug, art: "ki", stufe: E.stufe }; });
  var id = c ? c.strecke : null; if (!id) { id = E.strecke; S.pokal = null; if (/^pokal/.test(id)) { S.pokal = neuerPokal(id); id = S.pokal.liste[0]; } }
  var r = c && c.reihe && S.pokal && S.pokal.i > 0 ? c.reihe : reihe(Q.leute.length, AUTOS), saat = Math.floor(Math.random() * 1e6), P = S.pokal;
  Q.leute.forEach(function (p) { if (p !== ich) NETZ.sendeAn(p.id, { t: "start", du: p.nr, strecke: id, runden: E.runden, saat: saat, extras: E.extras, reihe: r, pokal: P ? { i: P.i, liste: P.liste, punkte: P.punkte } : null, fahrer: f.map(function (x) { return { n: x.name, f: x.fahrzeug, m: !!x.mensch }; }) }); });
  starteRennen({ strecke: id, runden: E.runden, modus: "rennen", saat: saat, extras: E.extras, reihe: r, fahrer: f }, function () { Q.ichBereit = true; $("ladeText").textContent = "Gleich geht's los, die anderen richten noch ein …"; pruefeBereit(); Q.frist = setTimeout(function () { if (S.phase === "laden") allesLos(); }, 9000); }); Q.ichBereit = false;
}
function pruefeBereit() { var Q = S.netz; if (!Q || NETZ.rolle !== "host" || S.phase !== "laden" || !Q.ichBereit) return; if (Q.leute.every(function (p, i) { return !i || Q.bereit[p.id]; })) allesLos(); }
function allesLos() { clearTimeout(S.netz.frist); S.netz.ichBereit = false; NETZ.sende({ t: "los" }); los(); }
function netzTakt(dt) {
  var Q = S.netz, R = S.R; Q.sendT += dt; if (Q.warteEnde > 0) { Q.warteEnde -= dt; if (Q.warteEnde <= 0 && S.phase === "rennen") { netzAus(); netzWahl("Der Gastgeber antwortet nicht mehr."); return; } } if (Q.sendT < 0.04) return; Q.sendT = 0; var l = [];
  R.autos.forEach(function (a) { if (a.eigen) l.push(NETZ.packe(a)); else if (NETZ.rolle === "host" && a.netzRoh) l.push(a.netzRoh); }); NETZ.schnell({ t: "p", z: Math.round(R.t * 1000) / 1000, a: l });
}
function netzAus() { var Q = S.netz; if (Q) clearTimeout(Q.frist); S.netz = null; NETZ.aufNachricht = null; NETZ.aufStatus = null; NETZ.schliessen(); }
function netzAktion(a) {
  if (a === "nAuf") raumOeffnen(); else if (a === "nRein") { nameSpeichern(); mitfahrenZeigen(""); } else if (a === "nVerbinden") verbinden(); else if (a === "nStart") { vollbild(true); netzStart(null); }
  else if (a === "raum") { NETZ.sende({ t: "zurRaum" }); S.pokal = null; TON.musikAus(); TON.motorenAus(); raumZeigen(); raumRund(); demoStart(strecke(E.strecke) ? E.strecke : "kinderzimmer"); if (!NETZ.v) NETZ.eroeffnen(S.netz.nummer).catch(function () {}); }
}
addEventListener("pagehide", function () { if (S.netz) NETZ.schliessen(); });

// ---------- Start ----------
addEventListener("resize", groesse); if (screen.orientation && screen.orientation.addEventListener) screen.orientation.addEventListener("change", function () { setTimeout(groesse, 120); });
groesse(); menue();
var link = VERB.nummerAus(location.hash); if (link) { try { history.replaceState(null, "", location.pathname + location.search); } catch (e) {} mitfahrenZeigen(link); setTimeout(verbinden, 60); }
requestAnimationFrame(rahmen);

// Zugang für die Prüfung im Browser (tests/browser.mjs)
window.FLITZER = {
  S: S, E: E, TAKT: TAKT, starten: startAusMenue, rennen: starteRennen, menue: zumMenue, bild: bildschritt, mitComputer: mitComputer,
  // spult das laufende Rennen vor, bis bed(R) stimmt (höchstens sek Sekunden); mit autopilot fahren die Menschen von selbst
  vor: function (sek, bed, autopilot) { var R = S.R; if (autopilot) R.autos.forEach(function (a) { if (a.art === "mensch") a.art = "ki"; }); for (var t = 0; t < sek && S.phase === "rennen"; t += 1 / 30) { if (bed && bed(R)) break; rechnen(1 / 30); } return !bed || bed(R); }
};
})();
