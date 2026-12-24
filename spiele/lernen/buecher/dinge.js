// dinge.js — Landschaft und Dinge für Mampfis Bücher (Himmel, Bäume, Höhle, Topf, Ball, Reifen …). Erweitert FIGUREN (figuren.js).
// Angaben wie bei den Figuren: x, y (Fußpunkt oder Mitte, steht dabei), s (Größe), dreh, kl (Bewegung beim Antippen).

(function (F) {
  "use strict";
  var e = F.e, k = F.k, r = F.r, p = F.p, l = F.l, g = F.g, n = F.n, rand = F.rand, setze = F.setze, TINTE = F.TINTE;

  // ---------- Landschaft ----------
  // Fläche über das ganze Bild, mit Verlauf von oben nach unten
  F.grund = function (oben, unten) {
    if (!unten) return r(0, 0, 400, 320, 0, oben);
    var id = F.id("v");
    return '<defs><linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + oben + '"/><stop offset="1" stop-color="' + unten + '"/></linearGradient></defs>' + r(0, 0, 400, 320, 0, "url(#" + id + ")");
  };
  F.himmel = function () { return F.grund("#bfe8fb", "#eefaff"); };
  F.wiese = function (y, f, welle) { var w = welle === undefined ? 14 : welle; return p("M0 " + y + " Q100 " + (y - w) + " 200 " + y + " T400 " + y + " V320 H0 Z", f || "#a9dc7c"); };
  F.huegel = function (x, y, rx, ry, f) { return e(x, y, rx, ry, f || "#bfe69a"); };
  F.sonne = function (x, y, R, gesicht) {
    var h = "";
    for (var i = 0; i < 12; i++) h += l("M" + n(x + Math.cos(i * Math.PI / 6) * R * 1.28) + " " + n(y + Math.sin(i * Math.PI / 6) * R * 1.28) + " L" + n(x + Math.cos(i * Math.PI / 6) * R * 1.62) + " " + n(y + Math.sin(i * Math.PI / 6) * R * 1.62), "#ffcf3d", R * 0.18);
    h += k(x, y, R, "#ffd95e");
    if (gesicht) h += k(x - R * 0.32, y - R * 0.12, R * 0.1, TINTE) + k(x + R * 0.32, y - R * 0.12, R * 0.1, TINTE) + l("M" + n(x - R * 0.36) + " " + n(y + R * 0.2) + " Q" + x + " " + n(y + R * 0.62) + " " + n(x + R * 0.36) + " " + n(y + R * 0.2), TINTE, R * 0.1) +
      '<g opacity=".6">' + e(x - R * 0.58, y + R * 0.18, R * 0.15, R * 0.1, "#ff9b7a") + e(x + R * 0.58, y + R * 0.18, R * 0.15, R * 0.1, "#ff9b7a") + "</g>";
    return h;
  };
  F.wolke = function (x, y, s, f) { return setze(e(40, 34, 40, 14, f || "#fff") + k(24, 26, 15, f || "#fff") + k(44, 18, 19, f || "#fff") + k(62, 27, 13, f || "#fff"), { x: x, y: y, s: s || 1 }, 40, 24); };
  // Bäume stehen mit dem Stamm auf (x, y)
  F.baum = function (x, y, s, f, d) { f = f || "#6fbf6a"; d = d || "#5aa95a";
    return setze(p("M42 150 L46 90 H58 L62 150 Q52 156 42 150 Z", "#a9774a") + l("M52 112 L66 96", "#a9774a", 6) + k(30, 66, 27, d) + k(74, 66, 27, d) + k(52, 42, 34, f) + k(34, 60, 22, f) + k(70, 60, 22, f) + k(42, 32, 6, "#8fd384") + k(66, 52, 5, "#8fd384") + k(32, 58, 4, "#8fd384"), { x: x, y: y, s: s || 1 }, 52, 152); };
  F.tanne = function (x, y, s, f, d) { f = f || "#4f9a6b"; d = d || "#43875d";
    return setze(r(44, 128, 16, 26, 3, "#8d6240") + p("M52 60 L96 132 Q52 144 8 132 Z", d) + p("M52 34 L88 98 Q52 110 16 98 Z", f) + p("M52 6 L78 62 Q52 72 26 62 Z", "#5cab79"), { x: x, y: y, s: s || 1 }, 52, 152); };
  F.busch = function (x, y, s, f, d) { f = f || "#7cc870"; return setze(k(22, 30, 20, d || "#63b05e") + k(74, 30, 20, d || "#63b05e") + k(48, 22, 24, f) + k(32, 34, 18, f) + k(64, 34, 18, f) + r(6, 34, 84, 16, 8, f), { x: x, y: y, s: s || 1 }, 48, 50); };
  F.blume = function (x, y, s, f) { var h = l("M10 40 Q9 26 10 16", "#5fae4e", 3) + p("M10 32 Q18 26 20 30 Q16 36 10 34 Z", "#5fae4e"); for (var i = 0; i < 5; i++) h += k(10 + 6 * Math.cos(i * 1.2566 - 1.57), 11 + 6 * Math.sin(i * 1.2566 - 1.57), 4.6, f || "#ff8fb0"); return setze(h + k(10, 11, 4, "#ffd95e"), { x: x, y: y, s: s || 1 }, 10, 40); };
  F.halme = function (x, y, s, f) { return setze(l("M4 20 Q4 10 0 4 M10 20 V0 M16 20 Q16 10 21 5", f || "#7fbf57", 3.4), { x: x, y: y, s: s || 1 }, 10, 20); };
  F.stein = function (x, y, s, f, d) { return setze(p("M4 40 C0 20 16 4 38 4 C62 4 78 18 76 40 Q40 48 4 40 Z", f || "#b9b3c4") + p("M14 30 C14 18 26 12 38 12", "none", 'stroke="' + (d || "#d3cedb") + '" stroke-width="5" stroke-linecap="round"'), { x: x, y: y, s: s || 1 }, 40, 42); };
  F.pilz = function (x, y, s, f) { return setze(p("M14 22 Q12 40 16 40 H28 Q32 40 30 22 Z", "#fff4e0") + p("M2 24 C2 6 42 6 42 24 Q22 32 2 24 Z", f || "#e5484d") + k(14, 17, 3.4, "#fff") + k(26, 13, 3, "#fff") + k(33, 20, 2.6, "#fff"), { x: x, y: y, s: s || 1 }, 22, 40); };

  // ---------- Bewegung sichtbar machen ----------
  F.staub = function (x, y, s, kl) { return setze('<g opacity=".9">' + k(14, 18, 11, "#efe3cb") + k(30, 12, 13, "#f7eedd") + k(46, 19, 10, "#efe3cb") + "</g>", { x: x, y: y, s: s || 1, kl: kl }, 30, 24); };
  F.striche = function (x, y, R1, R2, zahl, von, bis, farbe, dick, kl) {        // Strahlen um einen Punkt, Winkel in Grad (0 = rechts, 90 = unten)
    var d = ""; for (var i = 0; i < zahl; i++) { var w = (von + (bis - von) * (zahl > 1 ? i / (zahl - 1) : 0)) * Math.PI / 180; d += "M" + n(x + Math.cos(w) * R1) + " " + n(y + Math.sin(w) * R1) + " L" + n(x + Math.cos(w) * R2) + " " + n(y + Math.sin(w) * R2) + " "; }
    return kl ? g(l(d, farbe || TINTE, dick || 5), "", kl) : l(d, farbe || TINTE, dick || 5);
  };
  F.sternchen = function (x, y, b, zahl, kl) {                                  // Sternchen im Kreis über dem Kopf (schwindlig)
    var h = l("M" + n(x - b) + " " + y + " A" + b + " " + n(b * 0.3) + " 0 1 0 " + n(x + b) + " " + y + " A" + b + " " + n(b * 0.3) + " 0 1 0 " + n(x - b) + " " + y, "#ffcf3d", 2.5, 'stroke-dasharray="3 9"');
    for (var i = 0; i < zahl; i++) { var w = (i * 360 / zahl + 20) * Math.PI / 180; h += F.stern(x + Math.cos(w) * b, y + Math.sin(w) * b * 0.3, 11, 4.8, 5, "#ffcf3d", rand("#e0a91f", 2)); }
    return kl ? g(h, "", kl) : h;
  };
  F.dampf = function (x, y, s, kl) { var q = [[16, 62, 9], [26, 44, 13], [14, 26, 15], [34, 14, 12]]; return setze(q.map(function (c) { return k(c[0], c[1], c[2] + 2.6, "#b7c8d8"); }).join("") + q.map(function (c) { return k(c[0], c[1], c[2], "#fff"); }).join(""), { x: x, y: y, s: s || 1, kl: kl }, 18, 70); };
  F.blase = function (x, y, R) { return k(x, y, R, "#dff6ff", 'opacity=".72" ' + rand("#7fcdf0", Math.max(1.6, R * 0.12))) + l("M" + n(x - R * 0.5) + " " + n(y - R * 0.1) + " A" + n(R * 0.55) + " " + n(R * 0.55) + " 0 0 1 " + n(x - R * 0.05) + " " + n(y - R * 0.55), "#fff", Math.max(1.6, R * 0.16)) + k(x + R * 0.4, y + R * 0.38, R * 0.1, "#ffc4e2"); };
  // Gedankenblase: Mitte x, y; Bläschen führen zum Punkt (zx, zy)
  F.gedanke = function (x, y, b, h, zx, zy, inhalt) {
    var c = "#fff", w = "";
    [[-0.36, 0.05, 0.33], [-0.16, -0.24, 0.36], [0.16, -0.24, 0.36], [0.37, 0.04, 0.32], [0.17, 0.26, 0.35], [-0.18, 0.25, 0.35]].forEach(function (q) { w += e(x + q[0] * b, y + q[1] * h, q[2] * b * 0.78, q[2] * h * 0.95, c); });
    var dx = zx - x, dy = zy - y;
    return g(w + e(x, y, b * 0.42, h * 0.4, c) + k(x + dx * 0.68, y + dy * 0.68, b * 0.07, c) + k(x + dx * 0.85, y + dy * 0.85, b * 0.045, c)) + (inhalt || "");
  };
  F.herz = function (x, y, s, kl, f) { return setze(p("M0 14 C-18 2 -20 -11 -11 -15 C-6 -17 -1 -13 0 -8 C1 -13 6 -17 11 -15 C20 -11 18 2 0 14 Z", f || "#ff5f86"), { x: x, y: y, s: s || 1, kl: kl }, 0, 0); };
  // Konfetti beim wie vielten Antippen; saat: andere Verteilung
  F.konfetti = function (zug, saat) {
    var h = "", z = saat || 7, i, farben = ["#ff6b6b", "#ffcf3d", "#6ab2f2", "#7bd17b", "#b79cff", "#ff9ec4"], warte = ["", " v1", " v2", " v3", " v5", " v8"], wurf = function () { z = (z * 16807) % 2147483647; return z / 2147483647; };
    for (i = 0; i < 26; i++) { var x = 14 + wurf() * 372, y = 60 + wurf() * 150; h += g(i % 3 ? r(x - 5, y - 3.5, 10, 7, 1.5, farben[i % 6], 'transform="rotate(' + n(wurf() * 180) + " " + n(x) + " " + n(y) + ')"') : k(x, y, 4.4, farben[i % 6]), "", "a-konfetti" + warte[i % 6]); }
    return F.nur(h, zug, "d4");
  };
  F.wimpel = function (x1, y1, x2, y2, tief, zahl) {                            // Wimpelkette
    var farben = ["#ff6b6b", "#ffcf3d", "#6ab2f2", "#7bd17b", "#b79cff"], h = l("M" + x1 + " " + y1 + " Q" + n((x1 + x2) / 2) + " " + n((y1 + y2) / 2 + tief * 2) + " " + x2 + " " + y2, "#8a7a63", 2.5);
    for (var i = 0; i < zahl; i++) { var u = (i + 0.5) / zahl, a = 1 - u, mx = (x1 + x2) / 2, my = (y1 + y2) / 2 + tief * 2, X = a * a * x1 + 2 * a * u * mx + u * u * x2, Y = a * a * y1 + 2 * a * u * my + u * u * y2; h += p("M" + n(X - 9) + " " + n(Y) + " H" + n(X + 9) + " L" + n(X) + " " + n(Y + 20) + " Z", farben[i % 5]); }
    return h;
  };

  // ---------- Für Mampfi, in seinen eigenen Koordinaten (kopf, handL, handR) ----------
  F.topfhelm = function (dreh) { return g(p("M58 50 V16 Q58 4 72 4 H128 Q142 4 142 16 V50 Z", "#93a7bb") + p("M58 50 V16 Q58 4 72 4 H84 Q72 6 72 18 V50 Z", "#b3c4d3") + r(52, 44, 96, 11, 5.5, "#7c90a5") + l("M146 20 Q166 18 178 24", "#5d6f82", 11) + r(88, -5, 24, 10, 5, "#7c90a5"), dreh ? "rotate(" + dreh + " 100 50)" : ""); };
  F.kochloeffel = function (x, y, w, lang) { lang = lang || 92; return g(l("M0 22 V" + (-lang + 26), "#d9a566", 9) + e(0, -lang + 8, 17, 23, "#d9a566") + e(0, -lang + 8, 10, 15, "#c08c4f"), "translate(" + x + " " + y + ") rotate(" + (w || 0) + ")"); };
  F.topfdeckel = function (x, y, s) { return g(k(0, 0, 40, "#93a7bb") + k(0, 0, 32, "#a9bccc") + l("M-22 -14 A27 27 0 0 1 -2 -26", "#d3dfe9", 5) + k(0, 0, 9, "#5d6f82"), "translate(" + x + " " + y + ") scale(" + (s || 1) + ")"); };

  // ---------- Kuchen und andere gute Sachen ----------
  F.kuchen = function (x, y, s, kerzen) { var h = e(60, 92, 62, 9, "#e9eef2") + r(12, 48, 96, 42, 10, "#f0c58a") + p("M8 52 Q8 34 26 34 H94 Q112 34 112 52 Q112 62 104 62 Q98 62 96 56 Q93 70 84 70 Q76 70 74 58 Q71 66 62 66 Q54 66 52 58 Q49 74 40 74 Q31 74 29 58 Q26 64 18 64 Q8 64 8 52 Z", "#ff9ec4") + k(30, 44, 3, "#fff") + k(52, 42, 3, "#ffcf3d") + k(74, 45, 3, "#fff") + k(94, 43, 3, "#6ab2f2");
    for (var i = 0; i < (kerzen || 0); i++) { var X = 60 + (i - ((kerzen || 0) - 1) / 2) * 24; h += r(X - 3, 12, 6, 24, 2, "#6ab2f2") + p("M" + X + " 0 q7 8 0 13 q-7 -5 0 -13 Z", "#ffb02e"); }
    return setze(h, { x: x, y: y, s: s || 1 }, 60, 100); };
  F.kuchenstueck = function (x, y, s) { return setze(p("M2 20 L52 8 V34 Q30 46 2 38 Z", "#f0c58a") + p("M2 20 L52 8 V16 Q28 30 2 27 Z", "#ff9ec4") + k(40, 6, 5, "#e5484d"), { x: x, y: y, s: s || 1 }, 27, 40); };

  // ---------- Schule ----------
  // Schultüte: Spitze unten bei (x, y)
  F.tuete = function (x, y, s, dreh, kl) { return setze(p("M50 200 L6 46 Q50 22 94 46 Z", "#4f8fe0") + p("M50 200 L6 46 Q20 38 34 35 L52 192 Z", "#6aa6ee") + F.stern(40, 78, 12, 5, 5, "#ffcf3d") + F.stern(66, 104, 9, 3.8, 5, "#ffcf3d") + F.stern(47, 134, 7, 3, 5, "#ffcf3d") + F.stern(72, 64, 6, 2.6, 5, "#fff") +
      p("M8 48 Q0 18 22 12 Q32 -6 50 6 Q70 -8 80 12 Q102 18 92 48 Q50 24 8 48 Z", "#ff9ec4") + p("M24 40 Q28 22 24 14 M50 32 V8 M76 40 Q72 22 78 14", "none", rand("#f07fb0", 3)) + l("M10 47 Q50 24 90 47", "#e5484d", 8) + p("M50 34 L34 22 Q30 34 35 44 Z M50 34 L66 22 Q70 34 65 44 Z", "#e5484d") + k(50, 34, 5.5, "#b8343a"), { x: x, y: y, s: s || 1, dreh: dreh, kl: kl }, 50, 200); };
  // Schultasche: steht mit dem Boden auf (x, y); offen: Klappe nach hinten
  F.tasche = function (x, y, s, f, offen) { f = f || "#e5735f"; var d = "#b9503f"; return setze(l("M36 22 Q36 4 54 4 Q72 4 72 22", d, 7) + (offen ? p("M10 26 Q12 -10 54 -12 Q96 -10 98 26 Z", d) + e(54, 27, 44, 8, "#4a3a3a") : "") + r(8, 22, 92, 74, 16, f) + (offen ? e(54, 27, 40, 6, "#4a3a3a") : p("M8 38 Q8 22 24 22 H84 Q100 22 100 38 V50 Q54 70 8 50 Z", d) + r(46, 50, 16, 14, 4, "#ffcf3d")) + r(24, 66, 60, 24, 8, d), { x: x, y: y, s: s || 1 }, 54, 96); };
  // Stift: Mitte x, y; lang = Länge ohne Spitze; stumpf: ohne Spitze
  F.stift = function (x, y, w, lang, f, stumpf, s) { lang = lang === undefined ? 60 : lang; var a = -lang / 2; return g(r(a, -7, lang, 14, 1, f || "#ffcf3d") + r(a, -2.4, lang, 4.8, 0, "rgba(255,255,255,.4)") + r(a - 8, -7, 9, 14, 3, "#ff8fb0") + (stumpf ? p("M" + (a + lang) + " -7 L" + (a + lang + 7) + " -4 V4 L" + (a + lang) + " 7 Z", "#f3d9ae") + e(a + lang + 7, 0, 2.5, 4, "#4a3f3a") : p("M" + (a + lang) + " -7 L" + (a + lang + 16) + " 0 L" + (a + lang) + " 7 Z", "#f3d9ae") + p("M" + (a + lang + 10) + " -2.7 L" + (a + lang + 17) + " 0 L" + (a + lang + 10) + " 2.7 Z", "#4a3f3a")), "translate(" + x + " " + y + ") rotate(" + (w || 0) + ") scale(" + (s || 1) + ")"); };
  // Tafel: linke obere Ecke x, y
  F.tafel = function (x, y, b, h, inhalt) { return r(x, y, b, h, 8, "#3f7d62", rand("#c58b52", 9)) + '<path d="M' + (x + 14) + " " + (y + h - 16) + " q30 -8 60 0 t50 -2" + '" fill="none" stroke="#5a9479" stroke-width="7" stroke-linecap="round" opacity=".6"/>' + r(x + 12, y + h + 4, b - 24, 7, 3, "#a87040") + (inhalt || ""); };
  // Schultisch von vorne: Platte oben bei y, Mitte x
  F.pult = function (x, y, b, hoehe) { hoehe = hoehe || 70; return r(x - b / 2 + 14, y + 8, 9, hoehe, 3, "#8fa3b8") + r(x + b / 2 - 23, y + 8, 9, hoehe, 3, "#8fa3b8") + r(x - b / 2, y, b, 14, 6, "#e2b679") + r(x - b / 2, y + 9, b, 5, 2.5, "#c99a5b"); };
  F.lampe = function (x, y, s) { return setze(l("M50 -200 V8", "#7a6a55", 5) + p("M10 46 Q14 6 50 6 Q86 6 90 46 Z", "#ff8f3d") + p("M10 46 Q14 6 50 6 Q34 14 32 46 Z", "#ffa860") + e(50, 46, 40, 7, "#ffe9a8") + k(50, 52, 9, "#fff3b0"), { x: x, y: y, s: s || 1 }, 50, 0); };
  F.keks = function (x, y, s) { return setze(k(20, 20, 18, "#dca35f") + k(20, 20, 18, "none", rand("#c08544", 2.5)) + k(13, 14, 3, "#6b4423") + k(26, 12, 2.6, "#6b4423") + k(28, 25, 3, "#6b4423") + k(15, 27, 2.6, "#6b4423") + k(20, 19, 2.2, "#6b4423"), { x: x, y: y, s: s || 1 }, 20, 20); };
  F.keksFlach = function (x, y, b) { return e(x, y, b, b * 0.24, "#c08544") + e(x, y - 3, b, b * 0.24, "#dca35f") + k(x - b * 0.4, y - 4, 1.8, "#6b4423") + k(x + b * 0.3, y - 2.6, 1.8, "#6b4423") + k(x, y - 4.6, 1.5, "#6b4423"); };
  F.brot = function (x, y, s) { return setze(p("M8 44 V22 C-4 14 6 0 30 0 C54 0 64 14 52 22 V44 Q30 50 8 44 Z", "#f3d7a3", rand("#c58b52", 4)) + p("M12 20 Q30 12 48 20 Q50 26 44 26 Q42 34 36 27 Q30 24 24 28 Q18 30 14 25 Z", "#ffcf3d"), { x: x, y: y, s: s || 1 }, 30, 46); };
  F.suppe = function (x, y, s, kl) { return F.dampf(x - 6 * (s || 1), y - 30 * (s || 1), 0.42 * (s || 1), kl) + F.dampf(x + 12 * (s || 1), y - 30 * (s || 1), 0.36 * (s || 1), kl) + setze(p("M4 14 C6 40 20 46 36 46 C52 46 66 40 68 14 Z", "#6ab2f2") + e(36, 14, 32, 8, "#8cc6f7") + e(36, 14, 26, 5.5, "#ff9f43") + k(28, 14, 2.6, "#7bd17b") + k(42, 13, 2.6, "#e5484d"), { x: x, y: y, s: s || 1 }, 36, 46); };
  F.schulhaus = function (x, y, s) {
    var fe = function (a, b) { return r(a, b, 26, 32, 3, "#bfe8fb", rand("#fff", 4)) + l("M" + (a + 13) + " " + b + " v32 M" + a + " " + (b + 16) + " h26", "#fff", 3); };
    return setze(r(0, 60, 220, 110, 3, "#ffd98a") + p("M-10 62 L20 26 H200 L230 62 Z", "#d9664f") + r(76, 34, 68, 136, 2, "#ffe3a6") + p("M66 38 L110 0 L154 38 Z", "#c25440") + k(110, 58, 15, "#fff", rand("#c58b52", 4)) + l("M110 58 V48 M110 58 L117 62", TINTE, 3) + r(82, 82, 56, 18, 4, "#fff") + F.t(110, 96, "SCHULE", 13.5, "#3f6fb5") +
      p("M92 170 V130 Q110 114 128 130 V170 Z", "#a9654a") + k(122, 150, 2.6, "#ffcf3d") + fe(12, 78) + fe(45, 78) + fe(149, 78) + fe(182, 78) + fe(12, 124) + fe(45, 124) + fe(149, 124) + fe(182, 124), { x: x, y: y, s: s || 1 }, 110, 170);
  };
  F.zzz = function (x, y, s, kl) { return setze(F.t(0, 0, "z", 22, "#5b8def") + F.t(18, -18, "z", 28, "#5b8def") + F.t(42, -40, "Z", 36, "#5b8def"), { x: x, y: y, s: s || 1, kl: kl }, 0, 0); };

  // ---------- Schwimmbad ----------
  // Wasserfläche ab der Linie y bis unten; deckend: 1 = nichts darunter zu sehen
  F.wasser = function (y, f, deckend, bis) { bis = bis || 320; return p("M0 " + y + " q20 -8 40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 V" + bis + " H0 Z", f || "#6fcbed", deckend === undefined || deckend === 1 ? "" : 'opacity="' + deckend + '"'); };
  F.wellen = function (liste, f) { return '<g opacity=".75">' + liste.map(function (q) { var b = q[2] || 26; return l("M" + q[0] + " " + q[1] + " q" + (b / 4) + " -6 " + (b / 2) + " 0 t" + (b / 2) + " 0", f || "#fff", 4); }).join("") + "</g>"; };
  F.beckenrand = function (y) { var h = r(0, y - 16, 400, 18, 0, "#f7fbfd") + r(0, y - 3, 400, 8, 0, "#cfe6f0"); for (var i = 0; i < 12; i++) h += l("M" + (i * 36 + 10) + " " + (y - 16) + " v13", "#dbe9f0", 2.5); return h; };
  F.badehose = function (f, punkt) { f = f || "#e5484d"; return p("M31 154 Q100 174 169 154 C166 176 140 194 100 194 C60 194 34 176 31 154 Z", f) + l("M33 157 Q100 177 167 157", "#fff", 6) + [[62, 178], [88, 186], [116, 184], [142, 174]].map(function (q) { return k(q[0], q[1], 4, punkt || "#ffc7c9"); }).join(""); };
  // Schwimmreifen mit rosa Glasur und Streuseln, sieht aus wie ein Kringel. teil: "hinten", "vorn" oder ganz
  F.reifen = function (x, y, rx, ry, teil) {
    var d = ry * 0.62, id = "", h, streusel = [["#6ab2f2", 200, 30], ["#ffcf3d", 235, -20], ["#7bd17b", 262, 50], ["#fff", 290, 10], ["#6ab2f2", 318, -40], ["#ffcf3d", 345, 60], ["#7bd17b", 150, 20], ["#fff", 172, -50], ["#ffcf3d", 118, 40], ["#6ab2f2", 92, -10], ["#fff", 65, 30], ["#7bd17b", 38, -30], ["#ffcf3d", 12, 10]];
    var bogen = function (oben, farbe, dick, dy) { return '<path d="M' + n(x - rx) + " " + n(y + dy) + " A" + n(rx) + " " + n(ry) + " 0 0 " + (oben ? 1 : 0) + " " + n(x + rx) + " " + n(y + dy) + '" fill="none" stroke="' + farbe + '" stroke-width="' + n(dick) + '" stroke-linecap="round"/>'; };
    var streu = function (oben) { return streusel.map(function (q) { var w = q[1] * Math.PI / 180, unten = Math.sin(w) > 0; if (unten === oben) return ""; return r(-5, -2, 10, 4.4, 2, q[0], 'transform="translate(' + n(x + Math.cos(w) * rx) + " " + n(y - 2 + Math.sin(w) * ry) + ") rotate(" + q[2] + ')"'); }).join(""); };
    h = teil === "vorn" ? "" : bogen(true, "#e07aa6", d * 1.12, 2) + bogen(true, "#ff9ec4", d, -1) + streu(true);
    if (teil !== "hinten") h += bogen(false, "#e07aa6", d * 1.12, 3) + bogen(false, "#ff9ec4", d, -1) + streu(false);
    return h + id;
  };
  // großer Reifen von vorn, den Mampfi in den Händen hält
  F.reifenVorn = function (x, y, s) { var h = k(0, 3, 62, "#e07aa6") + k(0, 0, 60, "#ff9ec4"); [[200, 30, "#6ab2f2"], [235, -20, "#ffcf3d"], [262, 50, "#7bd17b"], [290, 10, "#fff"], [318, -40, "#6ab2f2"], [345, 60, "#ffcf3d"], [150, 20, "#7bd17b"], [172, -50, "#fff"], [118, 40, "#ffcf3d"], [92, -10, "#6ab2f2"], [65, 30, "#fff"], [38, -30, "#7bd17b"], [12, 10, "#ffcf3d"]].forEach(function (q, i) { var w = q[0] * Math.PI / 180, R = i % 2 ? 40 : 50; h += r(-7, -3, 14, 6, 3, q[2], 'transform="translate(' + n(Math.cos(w) * R) + " " + n(Math.sin(w) * R) + ") rotate(" + q[1] + ')"'); });
    return setze('<path d="M-60 0 A60 60 0 1 0 60 0 A60 60 0 1 0 -60 0 Z M-25 0 A25 25 0 1 1 25 0 A25 25 0 1 1 -25 0 Z" fill-rule="evenodd" fill="#e07aa6" transform="translate(0 4)"/>' + '<path d="M-60 0 A60 60 0 1 0 60 0 A60 60 0 1 0 -60 0 Z M-25 0 A25 25 0 1 1 25 0 A25 25 0 1 1 -25 0 Z" fill-rule="evenodd" fill="#ff9ec4"/>' + h.slice(h.indexOf("<rect")), { x: x, y: y, s: s || 1 }, 0, 0); };
  F.kringel = function (x, y, s) { return setze(k(0, 0, 22, "#f0c58a") + k(0, -1, 20, "#ff9ec4") + k(0, 0, 8, "#c98f4e") + k(0, 1.5, 7, "#fff") + r(-15, -8, 7, 3.4, 1.7, "#6ab2f2", 'transform="rotate(40 -12 -6)"') + r(4, -16, 7, 3.4, 1.7, "#ffcf3d") + r(10, 2, 7, 3.4, 1.7, "#7bd17b", 'transform="rotate(-50 13 4)"') + r(-6, 11, 7, 3.4, 1.7, "#fff", 'transform="rotate(20 -2 12)"') + r(-17, 4, 7, 3.4, 1.7, "#ffcf3d", 'transform="rotate(70 -14 6)"'), { x: x, y: y, s: s || 1 }, 0, 0); };
  // Luftmatratze, Mitte (x, y); Schlafi darauf (mit = true)
  F.matratze = function (x, y, s, mit, kl) { var h = mit ? F.monster("schlafi", { x: 62, y: -10, s: 0.62, dreh: -84, schatten: false, armL: [44, 176], armLvorn: true, armR: [172, 168] }) : "";
    var m = r(-78, -6, 156, 26, 13, "#ffcf3d") + [-52, -26, 0, 26, 52].map(function (a) { return l("M" + a + " -4 V18", "#f0a92e", 4); }).join("") + r(-82, -16, 34, 28, 12, "#ffe08a");
    return setze(r(-78, 12, 156, 12, 6, "rgba(20,90,130,.18)") + m + h, { x: x, y: y, s: s || 1, kl: kl }, 0, 0); };
  F.schirm = function (x, y, s, f1, f2) { f1 = f1 || "#e5484d"; f2 = f2 || "#fff"; return setze(l("M80 20 V178", "#c9a06a", 7) + p("M4 62 Q14 8 80 6 Q146 8 156 62 Q80 44 4 62 Z", f1) + p("M42 54 Q48 14 80 6 Q62 26 62 51 Z M118 54 Q112 14 80 6 Q98 26 98 51 Z", f2) + k(80, 6, 5, "#ffcf3d"), { x: x, y: y, s: s || 1 }, 80, 178); };
  F.tropfen = function (x, y, s, f, kl) { return setze(p("M0 -12 Q11 3 7 9 Q0 17 -7 9 Q-11 3 0 -12 Z", f || "#8fdcf7", rand("#3fa9d6", 2)), { x: x, y: y, s: s || 1, kl: kl }, 0, 0); };
  // Spritzer: Krone aus Wasser, Mitte unten (x, y)
  F.spritzer = function (x, y, s, kl) { var h = p("M10 120 C0 84 -10 60 2 40 C10 58 20 66 28 74 C24 46 30 22 46 8 C48 32 56 52 66 60 C68 32 80 12 96 -4 C100 22 100 42 106 58 C118 48 128 32 132 10 C146 28 150 50 144 76 C154 68 164 58 172 42 C184 62 172 88 164 120 Z", "#8fdcf7") + p("M26 120 C18 96 14 82 18 70 C28 84 38 90 46 94 C44 74 48 58 56 50 C62 68 70 82 80 86 C82 64 88 48 96 38 C100 58 102 74 108 86 C118 80 126 70 130 56 C138 70 138 82 132 98 C142 94 150 88 156 80 C160 92 154 106 150 120 Z", "#d6f3fd");
    [[-14, 26, 1], [16, -8, 0.8], [66, -20, 1.1], [122, -26, 0.9], [168, -2, 1], [190, 34, 0.8]].forEach(function (q) { h += F.tropfen(q[0], q[1], q[2]); });
    return setze(h, { x: x, y: y, s: s || 1, kl: kl }, 87, 120); };
  F.pommes = function (x, y, s) { var h = ""; [[14, 6, -12], [22, -4, -5], [30, 2, 3], [38, -8, 0], [46, 0, 8], [54, 6, 14], [26, 10, -14], [42, 10, 10]].forEach(function (q) { h += g(r(-4, -34, 8, 46, 2, "#ffd25c", rand("#e0a91f", 1.6)), "translate(" + (q[0]) + " " + (q[1] + 26) + ") rotate(" + q[2] + ")"); }); return setze(h + p("M4 28 Q34 40 64 28 L56 78 H12 Z", "#e5484d") + p("M22 33 Q34 36 46 33 L43 78 H25 Z", "#fff"), { x: x, y: y, s: s || 1 }, 34, 78); };
  F.semmel = function (x, y, s) { return setze(e(26, 18, 26, 17, "#e0a35a") + e(26, 15, 24, 14, "#efbd78") + l("M26 3 Q22 12 26 16 M6 12 Q18 10 26 16 M46 12 Q34 10 26 16 M14 27 Q20 18 26 16 M38 27 Q32 18 26 16", "#c98843", 2.6), { x: x, y: y, s: s || 1 }, 26, 34); };
  F.kaese = function (x, y, s) { return setze(p("M4 34 L64 10 Q78 18 76 34 Z", "#ffe08a") + p("M4 34 H76 V60 H4 Z", "#ffcf3d") + k(20, 48, 6, "#e8b02a") + k(46, 44, 4.5, "#e8b02a") + k(62, 52, 5.5, "#e8b02a") + k(36, 55, 3, "#e8b02a"), { x: x, y: y, s: s || 1 }, 40, 60); };
  F.eis = function (x, y, s, dreh) { return setze(p("M8 34 L24 84 L40 34 Z", "#e8b46a") + l("M13 46 L34 36 M17 60 L37 46 M14 36 L29 68", "#c98f4e", 2.4) + k(24, 24, 19, "#ffb3d0") + p("M5 28 Q10 44 14 34 Q18 50 24 36 Q30 48 34 34 Q40 42 43 28 Z", "#ffb3d0") + k(17, 16, 4.5, "#ffd9e7"), { x: x, y: y, s: s || 1, dreh: dreh }, 24, 56); };

  // ---------- Sport ----------
  F.ball = function (x, y, R, dreh, kl) { var f5 = function (cx, cy, q, w) { var d = []; for (var i = 0; i < 5; i++) { var a = (i * 72 + w) * Math.PI / 180; d.push(n(cx + Math.cos(a) * q) + " " + n(cy + Math.sin(a) * q)); } return p("M" + d.join(" L") + " Z", "#2f3a4a"); };
    return setze(k(0, 0, 30, "#fff") + f5(0, 0, 10, -90) + l("M0 -10 V-22 M9.5 -3 L21 -7 M6 8 L13 18 M-6 8 L-13 18 M-9.5 -3 L-21 -7", "#2f3a4a", 2.4) + p("M-8 -29 L0 -22 L8 -29 Q0 -31 -8 -29 Z M29 -8 L21 -7 L24 6 L30 3 Z M20 22 L13 18 L4 26 L6 29.5 Q14 28 20 22 Z M-20 22 L-13 18 L-4 26 L-6 29.5 Q-14 28 -20 22 Z M-29 -8 L-21 -7 L-24 6 L-30 3 Z", "#2f3a4a") + k(0, 0, 30, "none", rand("#c9d1da", 2)), { x: x, y: y, s: R / 30, dreh: dreh, kl: kl }, 0, 0); };
  // Tor von vorne: linke obere Ecke x, y
  F.tor = function (x, y, b, h) { var d = ""; for (var i = 1; i < b / 16; i++) d += "M" + (x + i * 16) + " " + y + " V" + (y + h) + " "; for (var j = 1; j < h / 16; j++) d += "M" + x + " " + (y + j * 16) + " H" + (x + b) + " "; return l(d, "rgba(255,255,255,.75)", 2.2) + l("M" + x + " " + (y + h) + " V" + y + " H" + (x + b) + " V" + (y + h), "#fff", 9) + l("M" + (x + 4) + " " + (y + h) + " V" + (y + 4), "#dfe7ee", 2); };
  F.wurst = function (x, y, s, dreh) { return setze(l("M8 12 Q36 26 64 12", "#c4583a", 17) + l("M10 9 Q36 22 60 10", "#e07a55", 5) + l("M20 14 l5 -8 M36 19 l4 -9 M50 16 l5 -8", "#8f3b25", 2.6), { x: x, y: y, s: s || 1, dreh: dreh }, 36, 16); };
  F.stand = function (x, y, s) { var h = r(12, 96, 156, 82, 4, "#e5735f") + r(4, 88, 172, 13, 5, "#f0c58a") + l("M18 92 V34 M162 92 V34", "#a9774a", 7) + p("M0 40 L14 6 H166 L180 40 Z", "#fff"); for (var i = 0; i < 4; i++) h += p("M" + (i * 45) + " 40 L" + (14 + i * 38) + " 6 H" + (33 + i * 38) + " L" + (22.5 + i * 45) + " 40 Z", "#e5484d"); for (var j = 0; j < 8; j++) h += p("M" + (j * 22.5) + " 39 a11.25 11 0 0 0 22.5 0 Z", j % 2 ? "#fff" : "#e5484d");
    return setze(h + r(36, 114, 108, 34, 6, "#fff3d6") + F.t(90, 138, "WÜRSTEL", 20, "#b9503f"), { x: x, y: y, s: s || 1 }, 90, 178); };
  // Medaille für Mampfis Bauch (eigene Koordinaten) oder frei
  F.medaille = function (x, y, s, band) { return setze((band === false ? "" : p("M-34 -70 L-12 -12 H12 L34 -70 H18 L0 -26 L-18 -70 Z", "#e5484d") + p("M-26 -70 L-6 -16 H6 L26 -70 H22 L0 -20 L-22 -70 Z", "#fff", 'opacity=".5"')) + k(0, 8, 26, "#ffcf3d", rand("#e0a91f", 4)) + k(0, 8, 18, "#ffe08a") + F.t(0, 18, "1", 26, "#b9790f"), { x: x, y: y, s: s || 1 }, 0, 0); };
  F.stirnband = function (f) { return p("M44 66 Q100 44 156 66 L160 78 Q100 56 40 78 Z", f || "#e5484d") + l("M46 70 Q100 49 154 70", "#fff", 3.5); };
  F.fahne = function (x, y, s, f) { return setze(l("M6 100 V4", "#8a7a63", 5) + p("M8 6 Q24 -2 40 8 T70 8 V40 Q56 48 40 40 T8 38 Z", f || "#ff6b6b"), { x: x, y: y, s: s || 1 }, 6, 100); };
})(FIGUREN);
