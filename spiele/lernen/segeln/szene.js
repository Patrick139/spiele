// szene.js — zeichnet Boote, Wind, Ufer und Bojen von oben als SVG (Zeichenketten, ohne Zugriff auf die Seite).
// Winkel in Grad im Uhrzeigersinn, 0 = nach oben. Wind immer als Richtung, AUS der er kommt. Rechts am Boot = Steuerbord.
var SZENE = (function () {
  "use strict";
  var BLAU = "#2f74a8", ROT = "#c0392b", KONTUR = "#2a2019", G = Math.PI / 180;
  function norm(a) { a = a % 360; return a > 180 ? a - 360 : a <= -180 ? a + 360 : a; }
  function r1(v) { return Math.round(v * 10) / 10; }
  function richtung(h) { return [Math.sin(h * G), -Math.cos(h * G)]; }
  // Wind relativ zum Boot: positiv = kommt von Steuerbord (rechts), negativ = von Backbord (links)
  function relativ(h, wind) { return norm(wind - h); }
  function seite(h, wind) { return relativ(h, wind) >= 0 ? "stb" : "bb"; }
  // Baumwinkel zur Längsachse: am Wind dicht, vor dem Wind ganz offen; im Wind weht das Segel aus
  function baum(rel) { var a = Math.abs(rel); return a < 38 ? a : 9 + (Math.min(a, 180) - 38) * (77 / 142); }
  function kursName(rel) { var a = Math.abs(rel); return a < 38 ? "wind" : a < 65 ? "amwind" : a < 108 ? "halb" : a < 160 ? "raum" : "vor"; }

  // Segelboot, Bug nach oben, Mitte (0,0), rund 46 lang; o: rel Wind relativ, killt Segel flattert, back Fock back, farbe, ohneSegel, crew
  function segelboot(o) {
    var v = o.rel >= 0 ? -1 : 1, b = baum(o.rel) * (o.dicht || 1), killt = o.killt || Math.abs(o.rel) < 38, w = b * G, mx = 0, my = -6, L = 25, ex = mx + v * Math.sin(w) * L, ey = my + Math.cos(w) * L, s = "", bauch = killt ? 0 : 6.4;
    // Bauch nach Lee: senkrecht zum Baum
    var nx = v * Math.cos(w), ny = -Math.sin(w), qx = (mx + ex) / 2 + nx * bauch - (ex - mx) * .12, qy = (my + ey) / 2 + ny * bauch - (ey - my) * .12;
    s += '<path d="M0 -23C6.5 -16 9 -5 8.4 8C8 15 6.6 20 5.4 22.5L-5.4 22.5C-6.6 20 -8 15 -8.4 8C-9 -5 -6.5 -16 0 -23Z" fill="' + (o.farbe || BLAU) + '" stroke="' + KONTUR + '" stroke-width="1.3"/>' +
      '<path d="M0 -16C4 -11 5.8 -4 5.4 7L4 18L-4 18L-5.4 7C-5.8 -4 -4 -11 0 -16Z" fill="#fff" fill-opacity=".34"/>';
    if (o.crew !== false) { var c = -v * (Math.abs(o.rel) > 150 ? 2 : 5.4); s += '<circle cx="' + r1(c) + '" cy="13" r="2.9" fill="#f2c9a1" stroke="' + KONTUR + '" stroke-width="1"/>'; }
    if (o.ohneSegel) return s;
    // Fock
    var fv = o.back ? -v : v, fw = Math.min(b + 6, 62) * G, fx = fv * Math.sin(fw) * 15, fy = -20 + Math.cos(fw) * 15;
    s += killt && !o.back ? '<path d="M0 -21q' + r1(fv * 3) + ' 4 ' + r1(fx * .35) + ' 7t' + r1(fx * .4) + ' 7" fill="none" stroke="#fff" stroke-width="3.6" stroke-linecap="round"/><path d="M0 -21q' + r1(fv * 3) + ' 4 ' + r1(fx * .35) + ' 7t' + r1(fx * .4) + ' 7" fill="none" stroke="#5a5148" stroke-width="1.5" stroke-linecap="round"/>'
      : '<path d="M0 -21Q' + r1(fx * .5 + fv * 5) + ' ' + r1(-20 + (fy + 20) * .45) + ' ' + r1(fx) + ' ' + r1(fy) + '" fill="none" stroke="#fff" stroke-width="3.8" stroke-linecap="round"/><path d="M0 -21Q' + r1(fx * .5 + fv * 5) + ' ' + r1(-20 + (fy + 20) * .45) + ' ' + r1(fx) + ' ' + r1(fy) + '" fill="none" stroke="#5a5148" stroke-width="1.6" stroke-linecap="round"/>';
    // Großsegel mit Baum
    s += '<line x1="0" y1="-6" x2="' + r1(ex) + '" y2="' + r1(ey) + '" stroke="' + KONTUR + '" stroke-width="1.6" stroke-linecap="round"/>';
    if (killt) { var ux = (ex - mx) / 4, uy = (ey - my) / 4, p = "M0 -6"; for (var i = 0; i < 4; i++) p += "q" + r1(ux / 2 + nx * (i % 2 ? -3 : 3)) + " " + r1(uy / 2 + ny * (i % 2 ? -3 : 3)) + " " + r1(ux) + " " + r1(uy); s += '<path d="' + p + '" fill="none" stroke="#fff" stroke-width="4.6" stroke-linecap="round"/><path d="' + p + '" fill="none" stroke="#5a5148" stroke-width="1.8" stroke-linecap="round"/>'; }
    else s += '<path d="M0 -6Q' + r1(qx + (ex - mx) * .06) + ' ' + r1(qy + (ey - my) * .06) + ' ' + r1(ex) + ' ' + r1(ey) + 'Z" fill="#fff" stroke="#3d362e" stroke-width="1.6" stroke-linejoin="round"/>';
    return s + '<circle cx="0" cy="-6" r="1.9" fill="' + KONTUR + '"/>';
  }
  function motorboot(f) { return '<path d="M0 -21C7 -14 9 -5 8.6 6L8 19L-8 19L-8.6 6C-9 -5 -7 -14 0 -21Z" fill="' + (f || "#e9e4da") + '" stroke="' + KONTUR + '" stroke-width="1.3"/><path d="M-5.6 -5Q0 -10 5.6 -5L5 2L-5 2Z" fill="#9fc4d6" stroke="' + KONTUR + '" stroke-width="1"/><rect x="-4.6" y="5" width="9.2" height="9" rx="2" fill="#c9b48f" stroke="' + KONTUR + '" stroke-width="1"/><rect x="-2.4" y="18" width="4.8" height="5.5" rx="1.4" fill="#444"/>'; }
  function ruderboot() { return '<path d="M0 -24C4 -16 5.4 -6 5.2 4C5 13 3 20 0 24C-3 20 -5 13 -5.2 4C-5.4 -6 -4 -16 0 -24Z" fill="#c98f4e" stroke="' + KONTUR + '" stroke-width="1.3"/><path d="M-4 2L-23 -5M4 2L23 -5" stroke="' + KONTUR + '" stroke-width="1.5"/><path d="M-23 -5l-6 -2M23 -5l6 -2" stroke="#e9e4da" stroke-width="4" stroke-linecap="round"/><circle cx="0" cy="3" r="3.4" fill="#f2c9a1" stroke="' + KONTUR + '" stroke-width="1"/>'; }
  function tretboot() { return '<rect x="-11" y="-17" width="7.4" height="36" rx="3.7" fill="#e6b325" stroke="' + KONTUR + '" stroke-width="1.3"/><rect x="3.6" y="-17" width="7.4" height="36" rx="3.7" fill="#e6b325" stroke="' + KONTUR + '" stroke-width="1.3"/><rect x="-7.5" y="-8" width="15" height="17" rx="2.5" fill="#f7efdc" stroke="' + KONTUR + '" stroke-width="1.1"/><circle cx="-3.6" cy="2" r="3" fill="#f2c9a1" stroke="' + KONTUR + '"/><circle cx="3.8" cy="2" r="3" fill="#f2c9a1" stroke="' + KONTUR + '"/>'; }
  function brett(rel) { var v = rel >= 0 ? -1 : 1, w = baum(rel) * G, x = v * Math.sin(w) * 19, y = Math.cos(w) * 19; return '<path d="M0 -21C4 -14 4.6 0 3.6 17L-3.6 17C-4.6 0 -4 -14 0 -21Z" fill="#fff" stroke="' + KONTUR + '" stroke-width="1.3"/><path d="M0 -4Q' + r1(x * .5 + v * 5) + ' ' + r1(-4 + y * .4) + ' ' + r1(x) + ' ' + r1(y - 4) + 'Z" fill="#e58aa3" stroke="' + KONTUR + '" stroke-width="1.2"/><circle cx="' + (-v * 4.6) + '" cy="4" r="3" fill="#f2c9a1" stroke="' + KONTUR + '"/>'; }
  function schiff(blaulicht) {
    if (blaulicht) return '<path d="M0 -27C8 -18 10.5 -7 10 6L9.4 25L-9.4 25L-10 6C-10.5 -7 -8 -18 0 -27Z" fill="#fff" stroke="' + KONTUR + '" stroke-width="1.4"/><path d="M-9.9 8h19.8v5h-19.8z" fill="#2f5fc0"/><rect x="-5.6" y="-8" width="11.2" height="14" rx="2" fill="#9fc4d6" stroke="' + KONTUR + '"/><circle cx="0" cy="-1" r="6.5" fill="#3f7bff" fill-opacity=".35"/><circle cx="0" cy="-1" r="3" fill="#1f55e0" stroke="#fff" stroke-width="1"/>';
    return '<path d="M0 -50C10 -40 14 -24 14 -4L13 44Q0 50 -13 44L-14 -4C-14 -24 -10 -40 0 -50Z" fill="#f7f4ec" stroke="' + KONTUR + '" stroke-width="1.5"/><rect x="-9.4" y="-20" width="18.8" height="54" rx="4" fill="#d8cfbd" stroke="' + KONTUR + '"/><path d="M-9.4 -8h18.8M-9.4 6h18.8M-9.4 20h18.8" stroke="' + KONTUR + '" stroke-opacity=".45"/><circle cx="0" cy="-30" r="6" fill="#2e9b4f" stroke="' + KONTUR + '" stroke-width="1.3"/>';
  }
  // Boot an Ort und Stelle; b: art, x, y, h, farbe, killt …
  function boot(b, wind, gr) {
    var rel = relativ(b.h, wind), i = b.art === "segel" ? segelboot({ rel: rel, farbe: b.farbe, killt: b.killt, back: b.back, dicht: b.dicht, ohneSegel: b.ohneSegel, crew: b.crew }) : b.art === "motor" ? motorboot(b.farbe) : b.art === "ruder" ? ruderboot() : b.art === "tret" ? tretboot() : b.art === "brett" ? brett(rel) : schiff(b.art === "blaulicht");
    return '<g transform="translate(' + r1(b.x) + ' ' + r1(b.y) + ') rotate(' + r1(b.h) + ')' + (gr ? ' scale(' + gr + ')' : '') + '"' + (b.blass ? ' opacity="' + b.blass + '"' : '') + '>' + i + '</g>';
  }
  function pfeilKopf(x, y, h, gr, c) { var d = richtung(h), n = [-d[1], d[0]]; return '<path d="M' + r1(x + d[0] * gr) + ' ' + r1(y + d[1] * gr) + 'L' + r1(x + n[0] * gr * .62) + ' ' + r1(y + n[1] * gr * .62) + 'L' + r1(x - n[0] * gr * .62) + ' ' + r1(y - n[1] * gr * .62) + 'Z" fill="' + c + '"/>'; }
  // Windpfeil mit Schild; er zeigt dorthin, wohin der Wind weht
  function windpfeil(x, y, wind, gr) {
    gr = gr || 1; var d = richtung(wind + 180), l = 21 * gr, a = [x - d[0] * l, y - d[1] * l], b = [x + d[0] * l * .55, y + d[1] * l * .55];
    return '<g><circle cx="' + r1(x) + '" cy="' + r1(y) + '" r="' + r1(27 * gr) + '" fill="#fffdf8" fill-opacity=".92" stroke="#7a8f99" stroke-width="1.2"/><line x1="' + r1(a[0]) + '" y1="' + r1(a[1]) + '" x2="' + r1(b[0]) + '" y2="' + r1(b[1]) + '" stroke="#24566b" stroke-width="' + r1(4.6 * gr) + '" stroke-linecap="round"/>' + pfeilKopf(b[0], b[1], wind + 180, 11 * gr, "#24566b") + '</g>' +
      '<text x="' + r1(x) + '" y="' + r1(y + 39 * gr) + '" text-anchor="middle" font-size="' + r1(12.5 * gr) + '" font-weight="700" fill="#24566b">Wind</text>';
  }
  function wasser(x, y, b, h, wind) {
    var s = '<rect x="' + x + '" y="' + y + '" width="' + b + '" height="' + h + '" fill="#d5e8ee"/>', i, d = (wind || 0) + 90, px, py;
    s += '<g stroke="#aecfd9" stroke-width="1.6" stroke-linecap="round" fill="none">';
    for (i = 0; i < 26; i++) { px = x + ((i * 97 + 31) % 100) / 100 * b; py = y + ((i * 61 + 17) % 100) / 100 * h; s += '<path d="M' + r1(px) + ' ' + r1(py) + 'q4 -4 8 0t8 0" transform="rotate(' + r1(d - 90) + ' ' + r1(px) + ' ' + r1(py) + ')"/>'; }
    return s + '</g>';
  }
  function boje(x, y, c) { return '<circle cx="' + x + '" cy="' + y + '" r="7.5" fill="' + (c || "#e2571e") + '" stroke="' + KONTUR + '" stroke-width="1.4"/><circle cx="' + (x - 2) + '" cy="' + (y - 2.4) + '" r="2.4" fill="#fff" fill-opacity=".7"/>'; }
  function person(x, y) { return '<circle cx="' + x + '" cy="' + y + '" r="12" fill="none" stroke="#c0392b" stroke-width="1.6" stroke-dasharray="3 3"/><circle cx="' + x + '" cy="' + y + '" r="6.2" fill="#ff8a1f" stroke="' + KONTUR + '" stroke-width="1.2"/><circle cx="' + x + '" cy="' + y + '" r="3" fill="#f2c9a1" stroke="' + KONTUR + '"/>'; }
  function steg(x, y, b) { var s = '<rect x="' + x + '" y="' + y + '" width="' + b + '" height="17" fill="#b98f5e" stroke="' + KONTUR + '" stroke-width="1.3"/>', i; for (i = 10; i < b; i += 10) s += '<line x1="' + (x + i) + '" y1="' + y + '" x2="' + (x + i) + '" y2="' + (y + 17) + '" stroke="' + KONTUR + '" stroke-opacity=".35"/>'; return s; }

  // Boot von der Seite (Bug rechts) mit den Teilen aus daten.js; o: hell { Kennung: Farbe }, nummern { Kennung: Zahl }
  function seitenbild(teile, o) {
    o = o || {}; var hell = o.hell || {}, nr = o.nummern || {}, ruhig = {}, s, leine = { grossschot: 1, vorschot: 1, niederholer: 1, want: 1, vorstag: 1 }, kante = { vorliek: 1, achterliek: 1, unterliek: 1 };
    teile.forEach(function (t) { ruhig[t.id] = t; });
    function teil(id) {
      var t = ruhig[id], f = hell[id]; if (!t) return "";
      if (t.art === "punkt") return f ? '<circle cx="' + t.d[0] + '" cy="' + t.d[1] + '" r="9" fill="none" stroke="' + f + '" stroke-width="4"/>' : "";
      if (t.art === "flaeche") return '<path d="' + t.d + '" fill="' + (f || (id === "gross" || id === "fock" ? "#fffdf8" : id === "schwert" || id === "ruder" ? "#c9a36c" : "none")) + '"' + (f ? ' fill-opacity=".85"' : '') + ' stroke="' + (id === "bug" || id === "heck" ? (f || "none") : KONTUR) + '" stroke-width="1.6" stroke-linejoin="round"/>';
      if (kante[id]) return f ? '<path d="' + t.d + '" fill="none" stroke="' + f + '" stroke-width="6" stroke-linecap="round"/>' : "";
      var b = leine[id] ? 1.8 : id === "ausleger" ? 2.6 : id === "pinne" ? 4 : 5;
      return (f ? '<path d="' + t.d + '" fill="none" stroke="' + f + '" stroke-width="' + (b + 5) + '" stroke-linecap="round"/>' : '') + '<path d="' + t.d + '" fill="none" stroke="' + (f ? "#fff" : KONTUR) + '" stroke-width="' + (f ? Math.max(1, b - 1) : b) + '" stroke-linecap="round"/>' + (!f && b >= 4 ? '<path d="' + t.d + '" fill="none" stroke="#c9a36c" stroke-width="' + (b - 2.2) + '" stroke-linecap="round"/>' : '');
    }
    s = '<rect x="0" y="272" width="330" height="76" fill="#d5e8ee"/><path d="M0 272q14 -5 27.500 0t27.500 0t27.500 0t27.500 0t27.500 0t27.500 0t27.500 0t27.500 0t27.500 0t27.500 0t27.500 0t27.500 0" fill="none" stroke="#9cc3cf" stroke-width="1.6"/>';
    s += teil("schwert") + teil("ruder") + '<path d="M52 252L300 240C296 258 284 270 268 279Q212 294 150 293Q104 293 80 289C64 286 53 272 52 252Z" fill="' + BLAU + '" stroke="' + KONTUR + '" stroke-width="1.8" stroke-linejoin="round"/><path d="M54 258L298 246" stroke="#fff" stroke-opacity=".5" stroke-width="3"/>';
    s += teil("bug") + teil("heck") + teil("vorstag") + teil("gross") + '<path d="M150 98L190 102M116 152L191 156" stroke="#b8b0a2" stroke-width="1.2" fill="none"/>' + teil("mast") + teil("baum") + teil("fock") + teil("want");
    ["achterliek", "unterliek", "vorliek", "niederholer", "grossschot", "vorschot", "pinne", "ausleger", "kopf", "hals", "schothorn", "verklicker"].forEach(function (id) { s += teil(id); });
    s += '<path d="M197 23V13M197 13l-17 -3.500l0 7z" fill="#c0392b" stroke="' + KONTUR + '" stroke-width="1.3" stroke-linejoin="round"/>';
    teile.forEach(function (t) { if (!nr[t.id]) return; s += '<circle cx="' + t.an[0] + '" cy="' + t.an[1] + '" r="11.500" fill="' + (hell[t.id] || "#1f4e5f") + '" stroke="#fff" stroke-width="2"/><text x="' + t.an[0] + '" y="' + (t.an[1] + 5) + '" text-anchor="middle" font-size="14" font-weight="700" fill="#fff">' + nr[t.id] + '</text>'; });
    return '<svg viewBox="0 0 330 345" role="img" aria-label="Jolle von der Seite, Bug rechts">' + s + '</svg>';
  }

  return { seitenbild: seitenbild, norm: norm, richtung: richtung, relativ: relativ, seite: seite, baum: baum, kursName: kursName, boot: boot, windpfeil: windpfeil, wasser: wasser, boje: boje, person: person, steg: steg, pfeilKopf: pfeilKopf, r1: r1, BLAU: BLAU, ROT: ROT, KONTUR: KONTUR };
})();
