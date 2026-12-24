// park.js — Skateboard, Helm, Rampen und Drumherum für Mampfis Bücher auf Rollen. Erweitert FIGUREN (figuren.js, dinge.js).
// Angaben wie dort: x, y (Fußpunkt oder Mitte, steht dabei), s (Größe), dreh, kl (Bewegung beim Antippen).

(function (F) {
  "use strict";
  var e = F.e, k = F.k, r = F.r, p = F.p, l = F.l, g = F.g, n = F.n, rand = F.rand, setze = F.setze, TINTE = F.TINTE;

  // ---------- Skateboard ----------
  // Von der Seite: (x, y) ist der Boden unter der Mitte, das Brett ist 150 lang, darauf steht man bei y - 27 * s (F.BRETT). Alle vier Räder sind zu sehen.
  F.BRETT = 27;
  F.skateboard = function (o) {
    var f = o.f || "#ff6b6b", d = o.f2 || "#d94a4a", rad = o.rad || "#ffcf3d", h = "";
    [[-44, 1], [44, 1]].forEach(function (q) { h += k(q[0] + 13, -10, 8.5, "#c99a1e") + k(q[0] + 13, -10, 3, "#fff3c4"); });
    h += p("M-52 -20 h22 l-6 9 h-10 Z M30 -20 h22 l-6 9 h-10 Z", "#8fa3b8");
    [[-44, 1], [44, 1]].forEach(function (q) { h += k(q[0], -9, 9.5, rad) + k(q[0], -9, 3.6, "#fff"); });
    h += l("M-76 -31 Q-64 -21 -52 -21 H52 Q64 -21 76 -31", d, 10) + l("M-76 -33 Q-64 -23 -52 -23 H52 Q64 -23 76 -33", f, 8) + l("M-74 -36 Q-63 -27 -52 -27 H52 Q63 -27 74 -36", "#3a3346", 2.6);
    return setze((o.hinten || "") + h + (o.vorne || ""), o, 0, 0);
  };
  // Von unten: so hält man es hoch, damit man die vier Räder zählen kann. Mitte (x, y), hochkant 150 lang
  F.skateboardUnten = function (x, y, s, dreh, kl) {
    var h = r(-24, -76, 48, 152, 24, "#d94a4a") + r(-22, -76, 44, 148, 22, "#ff6b6b") + F.stern(0, 0, 19, 8, 5, "#ffcf3d", rand("#fff", 3)) + l("M-12 -62 Q0 -70 12 -62 M-12 60 Q0 68 12 60", "#ffb3b3", 4);
    [-40, 40].forEach(function (y1) { h += r(-29, y1 - 4, 58, 8, 4, "#8fa3b8") + r(-8, y1 - 9, 16, 18, 4, "#a9bccc"); [-32, 32].forEach(function (x1) { h += r(x1 - 8, y1 - 12, 16, 24, 7, "#e0a91f") + r(x1 - 8, y1 - 12, 11, 24, 5.5, "#ffcf3d"); }); });
    return setze(h, { x: x, y: y, s: s || 1, dreh: dreh, kl: kl }, 0, 0);
  };

  // ---------- Für Mampfi, in seinen eigenen Koordinaten (kopf) ----------
  // Skatehelm; die Hörner schauen durch zwei Löcher. salat: ein Blatt hängt heraus (der Helm war gerade noch Salatschüssel); leer: niemand hat ihn auf (keine Hörner, dafür das Band)
  F.skatehelm = function (salat, dreh, leer) {
    var h = (leer ? l("M58 64 Q62 108 100 110 Q138 108 142 64", "#2f62b0", 6) + r(92, 103, 16, 12, 4, "#ffcf3d") : "") + p("M44 66 Q38 26 72 9 Q100 -2 128 9 Q162 26 156 66 Q152 73 144 68 Q100 48 56 68 Q48 73 44 66 Z", "#4f8fe0") + p("M44 66 Q38 26 72 9 Q82 5 92 4 Q64 20 62 65 L56 68 Q48 73 44 66 Z", "#7db0f0");
    h += p("M84 28 q3 -13 9 -14 q3 8 0 22 Z M116 28 q-3 -13 -9 -14 q-3 8 0 22 Z", "#2f62b0") + l("M46 60 Q100 38 154 60", "#fff", 5);
    h += e(64, 34, 12, 7, "#2f62b0", 'transform="rotate(-38 64 34)"') + e(136, 34, 12, 7, "#2f62b0", 'transform="rotate(38 136 34)"') + (leer ? "" : p("M56 38 L46 5 L74 30 Z M144 38 L154 5 L126 30 Z", "#ffb347"));
    if (salat) h += p("M140 60 Q160 58 168 72 Q172 86 162 96 Q156 90 150 94 Q148 84 140 82 Q144 72 136 66 Z", "#8fd36a") + l("M144 64 Q160 74 160 90", "#5fae4e", 2.6) + k(58, 66, 9, "#e5484d") + k(58, 66, 6, "#ff8a7a") + k(55.5, 64.5, 1.2, "#fff3c4") + k(60, 68, 1.2, "#fff3c4");
    return dreh ? g(h, "rotate(" + dreh + " 100 50)") : h;
  };
  F.sonnenbrille = function (dreh) { return g(p("M52 80 Q76 73 98 81 Q99 114 77 115 Q54 115 52 80 Z M102 81 Q124 73 148 80 Q146 115 123 115 Q101 114 102 81 Z", "#2b2233") + l("M50 81 Q76 73 100 82 Q124 73 150 81", "#2b2233", 6) + p("M60 84 L74 82 L64 104 Q59 96 60 84 Z M110 84 L124 82 L114 104 Q109 96 110 84 Z", "rgba(255,255,255,.34)"), dreh ? "rotate(" + dreh + " 100 92)" : ""); };

  // ---------- Essen ----------
  // Käsebrot, schräg von oben gesehen; Mitte unten (x, y)
  F.kaesebrot = function (o) { return setze(e(0, -9, 36, 14, "#b9773a") + e(0, -13, 36, 14, "#d8954a") + e(0, -14, 32, 11.5, "#f7e0b3") + p("M-24 -21 L12 -29 L31 -13 L-6 -4 Z", "#ffcf3d") + p("M-24 -21 L-6 -4 V2 L-24 -15 Z M-6 -4 L31 -13 V-7 L-6 2 Z", "#eeb12e") + e(-4, -20, 5, 2.6, "#e8a92a") + e(12, -15, 5.5, 3, "#e8a92a") + e(10, -24, 3, 1.7, "#e8a92a") + e(-3, -10, 3, 1.7, "#e8a92a") + (o.vorne || ""), o, 0, 0); };
  F.gurke = function (x, y, s, dreh) { return setze(r(-19, -7, 38, 14, 7, "#6fae4a") + r(-15, -5, 30, 4, 2, "#93cc6c") + k(-8, 3, 1.4, "#4f8a34") + k(3, 3.4, 1.4, "#4f8a34") + k(12, 2, 1.4, "#4f8a34"), { x: x, y: y, s: s || 1, dreh: dreh }, 0, 0); };
  F.radieschen = function (x, y, s) { return setze(l("M0 -8 q-7 -8 -10 -6 M0 -8 q0 -10 3 -11 M0 -8 q7 -6 10 -3", "#5fae4e", 4) + k(0, 0, 9, "#e8486f") + k(-3, -3, 2.6, "#ff9ab3") + p("M-2.4 8 L0 15 L2.4 8 Z", "#fff"), { x: x, y: y, s: s || 1 }, 0, 0); };

  // ---------- Rampen ----------
  // Sprungrampe: steigt von links unten (x, y) nach rechts, b breit, h hoch
  F.rampe = function (x, y, b, h) { var t = "M" + x + " " + y + " Q" + n(x + b * 0.68) + " " + n(y - h * 0.06) + " " + (x + b) + " " + n(y - h); return p(t + " V" + y + " Z", "#b79cff") + p("M" + n(x + b * 0.5) + " " + y + " L" + n(x + b * 0.62) + " " + n(y - h * 0.24) + " L" + n(x + b * 0.74) + " " + y + " Z M" + n(x + b * 0.76) + " " + y + " L" + n(x + b * 0.87) + " " + n(y - h * 0.5) + " L" + n(x + b * 0.96) + " " + y + " Z", "#9d80ec") + l(t, "#ffe08a", 8) + l("M" + (x + b) + " " + n(y - h + 3) + " V" + (y - 3), "#8668d8", 6); };
  // Halfpipe über die ganze Breite: Rand oben bei y1, tiefste Stelle bei y2
  F.halfpipe = function (y1, y2) { var t = "M34 " + y1 + " C40 " + n(y1 + (y2 - y1) * 0.78) + " 104 " + y2 + " 200 " + y2 + " C296 " + y2 + " 360 " + n(y1 + (y2 - y1) * 0.78) + " 366 " + y1; return p("M0 " + y1 + " H34 " + t.slice(t.indexOf("C")) + " H400 V320 H0 Z", "#b79cff") + F.stern(60, 286, 17, 7, 5, "#cdbaff") + F.stern(338, 288, 19, 8, 5, "#cdbaff") + k(112, 304, 7, "#cdbaff") + k(292, 306, 6, "#cdbaff") + l(t, "#ffe08a", 9) + l("M0 " + y1 + " H34 M366 " + y1 + " H400", "#8668d8", 9) + k(34, y1, 6.5, "#dfe7ee") + k(366, y1, 6.5, "#dfe7ee"); };
  // Skatepark: Himmel, Hügel, Zaun und heller Boden ab y; dahinter: wer hinter dem Zaun steht
  F.skatepark = function (y, zaun, dahinter) { var h = F.himmel() + F.wolke(70, 40, 0.8) + F.wolke(310, 34, 0.9) + F.huegel(80, y + 30, 190, 70, "#c3e99f") + F.huegel(330, y + 34, 190, 78, "#b5e08f") + (dahinter || ""); if (zaun) { for (var i = 0; i < 14; i++) h += r(i * 30 - 4, y - 34, 9, 40, 4, "#fff"); h += r(0, y - 27, 400, 6, 3, "#fff") + r(0, y - 11, 400, 6, 3, "#fff"); } return h + r(0, y, 400, 320 - y, 0, "#dcd6e6") + r(0, y, 400, 5, 0, "#c8c0d8"); };
  // Fahrtwind: Striche nach links, Liste [x, y, Länge]
  F.wind = function (liste, farbe, dick, kl) { return l(liste.map(function (q) { return "M" + q[0] + " " + q[1] + " h" + (-q[2]); }).join(" "), farbe || "#fff", dick || 6, kl ? 'class="' + kl + '"' : ""); };

  // ---------- Geschenk und Pokal ----------
  // Offene Schachtel: Mitte unten (x, y); inhalt schaut oben heraus (Nullpunkt wie die Schachtel, Rand bei -60)
  F.schachtel = function (x, y, s, inhalt) { return setze(p("M-60 -58 L-84 -78 L-52 -90 L-30 -62 Z M60 -58 L86 -76 L56 -90 L30 -62 Z", "#ffdf7e") + p("M-60 -62 H60 L50 -72 H-50 Z", "#c98f1e") + (inhalt || "") + r(-60, -60, 120, 60, 4, "#ffcf3d") + r(-60, -60, 120, 9, 2, "#e8b02a") + r(-11, -60, 22, 60, 0, "#e5484d"), { x: x, y: y, s: s || 1 }, 0, 0); };
  F.schleife = function (x, y, s, dreh) { return setze(p("M0 0 L-26 -16 Q-34 0 -26 15 Z M0 0 L26 -16 Q34 0 26 15 Z", "#e5484d") + l("M-4 6 Q-14 22 -24 28 M4 6 Q12 24 26 26", "#e5484d", 7) + k(0, 0, 8, "#b8343a"), { x: x, y: y, s: s || 1, dreh: dreh }, 0, 0); };
  // Pokal: Fuß bei (x, y); inhalt liegt oben drin
  F.pokal = function (x, y, s, inhalt) { return setze(l("M-30 -84 C-58 -84 -54 -46 -22 -46 M30 -84 C58 -84 54 -46 22 -46", "#e0a91f", 7) + (inhalt || "") + p("M-34 -92 H34 C34 -56 20 -36 7 -32 V-16 H-7 V-32 C-20 -36 -34 -56 -34 -92 Z", "#ffcf3d") + p("M-34 -92 H-20 C-20 -60 -12 -40 -4 -33 C-20 -36 -34 -56 -34 -92 Z", "#ffe59a") + r(-37, -96, 74, 9, 4.5, "#ffdf7e") + r(-24, -16, 48, 16, 4, "#a9774a") + F.stern(4, -66, 12, 5, 5, "#fff6d6"), { x: x, y: y, s: s || 1 }, 0, 0); };
})(FIGUREN);
