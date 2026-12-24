// eis.js — Marsland, Eishöhle, Klirri und die Eiswürfel für die Weltraum-Bücher. Erweitert FIGUREN (figuren.js, dinge.js, weltraum.js, kosmos.js).
// Angaben wie dort: x, y (Fußpunkt oder Mitte, steht dabei), s (Größe), dreh, kl (Bewegung beim Antippen, mehrere mit | getrennt).

(function (F) {
  "use strict";
  var e = F.e, k = F.k, r = F.r, p = F.p, l = F.l, g = F.g, n = F.n, rand = F.rand, setze = F.setze, TINTE = F.TINTE;

  // ---------- Mars von außen ----------
  // Die zwei Marsmonde Phobos und Deimos sind so klein, dass sie nicht rund geworden sind: Sie sehen aus wie Kartoffeln. Mitte (x, y), etwa 66 breit; art: "mond" oder "kartoffel" (gleiche Form, mit Dampf und Butter)
  F.kartoffel = function (x, y, s, dreh, art, kl) {
    var mond = art !== "kartoffel", h = p("M-31 -5 C-36 -23 -14 -29 3 -25 C22 -28 37 -14 34 3 C33 20 15 26 -3 22 C-19 26 -29 13 -31 -5 Z", mond ? "#a5897a" : "#d39a4c") + p("M-28 -7 C-32 -21 -14 -26 2 -22 C18 -25 31 -14 29 -1 C24 13 8 15 -6 12 C-20 14 -26 4 -28 -7 Z", mond ? "#c2a797" : "#e8b970");
    h += mond ? [[-14, -9, 6.5], [9, -13, 4.5], [16, 3, 7], [-5, 8, 4]].map(function (q) { return e(q[0], q[1], q[2], q[2] * 0.84, "#957868") + p("M" + (q[0] - q[2]) + " " + q[1] + " A" + q[2] + " " + n(q[2] * 0.84) + " 0 0 0 " + (q[0] + q[2]) + " " + q[1] + " A" + q[2] + " " + n(q[2] * 0.5) + " 0 0 1 " + (q[0] - q[2]) + " " + q[1] + " Z", "#d9c2b4"); }).join("")
      : l("M-17 -11 l5 1 M10 -15 l4 2 M17 4 l5 -1 M-7 9 l5 1 M-22 5 l3 2", "#a8732f", 3) + r(-9, -9, 17, 12, 3, "#ffe07a", 'transform="rotate(-12)"') + r(-7, -8, 9, 4, 2, "#fff3b8", 'transform="rotate(-12)"');
    return setze(h, { x: x, y: y, s: s || 1, dreh: dreh, kl: kl }, 0, 0);
  };
  // Mars aufgeschnitten, damit man hineinsieht: Mitte (x, y), Halbmesser R. Unter der roten Kruste liegt eine blaue Schicht aus Eis (klEis: Bewegung nur der Schicht)
  F.marsschnitt = function (x, y, R, klEis) {
    var punkt = function (q, w) { return n(Math.cos(w * Math.PI / 180) * q) + " " + n(Math.sin(w * Math.PI / 180) * q); }, keil = function (a, f) { return p("M0 0 L" + punkt(a, -62) + " A" + a + " " + a + " 0 0 1 " + punkt(a, 34) + " Z", f); };
    return g(F.planet("mars", 0, 0, 100, { dreh: -8 }) + keil(101, "#7a2413") + keil(93, "#a63d26") + g(keil(87, "#8ff0ff"), "", klEis) + keil(72, "#c9593a") + keil(56, "#e07b45") + keil(37, "#ffb04f") + keil(21, "#ffe08a") + l("M0 0 L" + punkt(100, -62) + " M0 0 L" + punkt(100, 34), "#6e1f10", 2.4), "translate(" + n(x) + " " + n(y) + ") scale(" + (R / 100).toFixed(4) + ")");
  };

  // ---------- Auf dem Mars ----------
  // Himmel, Berge und Boden ab der Linie y. o: abend (der Himmel wird blau, das ist am Mars wirklich so), nacht, sonne: [x, y] oder false, ohneBerge
  F.marsland = function (y, o) {
    o = o || {};
    var a = o.abend, N = o.nacht, s = o.sonne === undefined ? [330, 42] : o.sonne, f = N ? ["#5a2a35", "#4b222e", "#3f1c28", "#34161f"] : a ? ["#a34f4a", "#8f4240", "#7d3634", "#6d2d2c"] : ["#d9714e", "#dd7a55", "#cc5638", "#bd4a2f"];
    var h = N ? F.grund("#0d1231", "#3a2747") : a ? F.grund("#2f5fa3", "#b9dcf0") : F.grund("#eda27c", "#f8d5b4");
    if (s && !N) h += a ? F.schein(s[0], s[1], 150, "#e4f6ff", 0.95) + F.schein(s[0], s[1], 60, "#ffffff", 0.9) + k(s[0], s[1], 12, "#ffffff") : F.schein(s[0], s[1], 44, "#fff6dc", 0.8) + k(s[0], s[1], 12, "#fff6dc");
    if (!o.ohneBerge) h += p("M-10 " + (y + 4) + " L70 " + (y - 78) + " Q92 " + (y - 94) + " 116 " + (y - 78) + " L206 " + (y + 4) + " Z", f[0]) + p("M70 " + (y - 78) + " Q92 " + (y - 94) + " 116 " + (y - 78) + " L106 " + (y - 70) + " Q92 " + (y - 80) + " 80 " + (y - 69) + " Z", f[3]) + p("M210 " + (y + 8) + " L300 " + (y - 48) + " L420 " + (y + 8) + " Z", f[1]);
    return h + p("M0 " + y + " Q100 " + (y - 18) + " 200 " + y + " T400 " + (y - 4) + " V320 H0 Z", f[2]) + p("M0 " + (y + 44) + " Q110 " + (y + 26) + " 220 " + (y + 46) + " T400 " + (y + 40) + " V320 H0 Z", f[3]);
  };
  F.MARSKRATER = ["#8f3420", "#d9714e", "#b34429"];
  F.marsstein = function (x, y, s) { return F.stein(x, y, s, "#a63d26", "#d9714e"); };
  // Der Steinmann: den hat sich der Roboter gebaut, weil er so allein war. Mitte unten (x, y)
  F.steinmann = function (x, y, s, kl) { return setze(e(0, 0, 34, 5, "rgba(60,20,10,.22)") + l("M-26 -34 L-50 -52 M-50 -52 l-9 -2 M-50 -52 l-3 -9 M26 -34 L50 -50 M50 -50 l9 -3 M50 -50 l2 -9", "#7b5648", 4.5) + p("M-32 0 C-38 -18 -20 -30 0 -30 C22 -30 38 -18 32 0 Q0 6 -32 0 Z", "#8b6455") + p("M-25 -26 C-30 -44 -14 -52 2 -52 C18 -52 29 -42 24 -26 Q0 -18 -25 -26 Z", "#a17766") + p("M-18 -49 C-23 -66 -10 -75 1 -75 C14 -75 23 -65 18 -49 Q0 -42 -18 -49 Z", "#b98d7a") + k(-7, -62, 2.6, TINTE) + k(7, -62, 2.6, TINTE) + l("M-7 -54 Q0 -48 7 -54", TINTE, 2.6), { x: x, y: y, s: s || 1, kl: kl }, 0, 0); };

  // ---------- Eis ----------
  var EIS = { vorn: "#a8e0f7", oben: "#e3f7ff", seite: "#78c4e9", hell: "#c6edfb" };
  // Klirri, das Kind aus Eis: ein Eiswürfel mit Schirmchen. Am Mars ist Schnee aus Trockeneis wirklich würfelförmig
  F.ARTEN.klirri = { f: { k: EIS.vorn, arm: "#82cbeb", fuss: "#5bb0da", fleck: "#8fd3f0", bauch: EIS.hell, backe: EIS.hell, horn: "#ff6b6b" },
    auge: { xl: 65, xr: 109, y: 112, r: 18 }, mund: [87, 143, 0.95], backe: [45, 129, 139], sl: [34, 142], sr: [158, 134], al: [10, 170], ar: [186, 166], dick: 17, fuss: [66, 116, 193, 20, 9],
    hinten: function () { return ""; },
    leib: function (f) { return p("M38 86 L64 60 H162 V160 L138 184 H38 Z", EIS.seite, rand(EIS.seite, 18)) + p("M38 82 L66 55 H160 L134 82 Z", EIS.oben, rand(EIS.oben, 8)) + r(29, 78, 116, 115, 15, f.k) + r(38, 87, 98, 97, 10, f.bauch) + l("M42 116 V100 Q42 92 50 92 H66", "#fff", 6) + l("M155 82 V112", "#a9dcf3", 5) + k(127, 98, 4, "#fff", 'opacity=".9"') + k(119, 170, 5.5, "#fff", 'opacity=".75"') + k(131, 160, 3, "#fff", 'opacity=".75"') + k(48, 172, 3.4, "#fff", 'opacity=".75"'); },
    schmuck: function (f, o) { var h = l("M100 66 L106 4", "#c99a5b", 5) + p("M62 26 Q70 -10 106 -14 Q142 -10 150 26 Q139 18 128 25 Q117 17 106 25 Q95 17 84 25 Q73 18 62 26 Z", f.horn) + p("M84 25 Q86 -2 106 -14 Q92 -10 80 -5 Q66 6 62 26 Q73 18 84 25 Z M128 25 Q126 -2 106 -14 Q104 6 106 25 Q117 17 128 25 Z", "#ffe08a") + k(106, -15, 4, "#ffcf3d"); return g(g(h, "", o.klSchirm), "rotate(9 100 60)"); } };
  // Kleiner Eiswürfel mit Augen, zum Suchen und Zählen: Mitte unten (x, y), rund 40 breit. o: augen, mund, blick, dreh, kl, spiegel; beine (true: er läuft), arme (true: er winkt), schirm; hinten, vorne: Weiteres
  F.wuerfel = function (x, y, s, o) {
    o = o || {};
    var b = o.beine ? 9 : 0, h = "", au = o.augen || "auf", bl = o.blick || [0, 0];
    if (o.beine) h += l("M-12 -10 l-5 6 M4 -10 l6 4", "#5bb0da", 5) + e(-19, -3, 6, 3.4, "#5bb0da") + e(12, -5, 6, 3.4, "#5bb0da");
    if (o.arme) h += l("M-19 " + (-14 - b) + " L-29 " + (-28 - b) + " M17 " + (-16 - b) + " L28 " + (-29 - b), "#82cbeb", 5.5);
    h += g(p("M-17 -30 L-9 -37 H15 V-7 L8 -2 H-17 Z", EIS.seite, rand(EIS.seite, 5)) + p("M-17 -31 L-9 -38 H14 L7 -31 Z", EIS.oben, rand(EIS.oben, 3)) + r(-20, -32, 30, 32, 5, EIS.vorn) + r(-17, -29, 24, 26, 3.5, EIS.hell) + l("M-16 -20 V-27 H-10", "#fff", 2.4), b ? "translate(0 " + -b + ")" : "");
    var ge = "", aug = function (X) { return F.auge(X, -17, 5.2, au === "auf" ? "auf" : au, [bl[0] * 0.3, bl[1] * 0.3], X < -5 ? -1 : 1); };
    ge += aug(-11.5) + aug(1.5) + (o.mund === "auf" ? p("M-9.500 -10 Q-5 -11 -0.500 -10 Q-1 -3.500 -5 -3.500 Q-9 -3.500 -9.500 -10 Z", "#7a1f3d") : o.mund === "o" ? e(-5, -7, 2.2, 2.9, "#7a1f3d") : l("M-8.500 -8.500 Q-5 -5 -1.500 -8.500", TINTE, 1.9));
    h += b ? g(ge, "translate(0 " + -b + ")") : ge;
    return '<g class="wuerfel">' + setze((o.hinten || "") + h + (o.vorne || ""), { x: x, y: y, s: s || 1, dreh: o.dreh, spiegel: o.spiegel, kl: o.kl }, 0, 0) + "</g>";
  };
  // Eiszapfen von der Decke: Mitte oben (x, y), b breit, h lang
  F.zapfen = function (x, y, b, h, f, kl) { f = f || ["#8fd3f0", "#d9f5ff"]; var d = p("M" + n(x - b / 2) + " " + n(y) + " Q" + n(x - b * 0.2) + " " + n(y + h * 0.5) + " " + n(x) + " " + n(y + h) + " Q" + n(x + b * 0.2) + " " + n(y + h * 0.5) + " " + n(x + b / 2) + " " + n(y) + " Z", f[0]) + p("M" + n(x - b * 0.3) + " " + n(y) + " Q" + n(x - b * 0.1) + " " + n(y + h * 0.4) + " " + n(x - b * 0.03) + " " + n(y + h * 0.78) + " Q" + n(x + b * 0.02) + " " + n(y + h * 0.36) + " " + n(x + b * 0.02) + " " + n(y) + " Z", f[1]); return kl ? g(d, "", kl) : d; };
  // Gruppe aus Eiskristallen: Mitte unten (x, y); f: [dunkel, mittel, hell]
  F.kristall = function (x, y, s, f, kl, spiegel) {
    f = f || ["#5fb4e0", "#93d6f3", "#dff6ff"];
    var s1 = function (X, b, h, w) { return g(p("M" + -b + " 0 V" + n(-h * 0.78) + " L0 " + -h + " V0 Z", f[2]) + p("M0 0 V" + -h + " L" + b + " " + n(-h * 0.72) + " V0 Z", f[0]) + p("M" + n(-b * 0.42) + " 0 V" + n(-h * 0.88) + " L0 " + -h + " L" + n(b * 0.34) + " " + n(-h * 0.84) + " V0 Z", f[1]), "translate(" + X + " 4) rotate(" + w + ")"); };
    return setze(s1(-26, 9, 44, -28) + s1(27, 10, 50, 26) + s1(-12, 12, 74, -9) + s1(13, 14, 92, 7) + s1(34, 7, 26, 44) + s1(0, 9, 40, 0), { x: x, y: y, s: s || 1, spiegel: spiegel, kl: kl }, 0, 0);
  };
  F.LILAEIS = ["#9a86e6", "#c3b3fb", "#f1ecff"]; F.ROSAEIS = ["#e58ac0", "#fbb9dd", "#ffe9f5"];
  // Eishöhle: Wände, Zapfen, Boden ab der Linie y. o: hell (Licht in der Mitte, 0 bis 1), licht: [x, y] (wo das Licht ist), zapfen: false = keine, boden: false = keiner (Seite mit dem See), rot (oben schaut das Marsgestein durch)
  F.eishoehle = function (y, o) {
    o = o || {};
    var L = o.licht || [200, 150], h = F.grund("#174a86", "#3f97cc") + p("M0 0 H400 V60 L330 96 L262 58 L188 84 L120 50 L56 92 L0 70 Z", "#103a70") + p("M0 70 L56 92 L82 176 L40 262 L0 270 Z", "#1d5c9c") + p("M56 92 L120 50 L150 148 L82 176 Z", "#2a72b2") + p("M400 60 L330 96 L312 184 L356 262 L400 268 Z", "#1a5595") + p("M330 96 L262 58 L244 150 L312 184 Z", "#2c76b6") + p("M82 176 L150 148 L244 150 L312 184 L300 270 H96 Z", "#3a8dc7");
    h += F.schein(L[0], L[1], 210, "#c9f4ff", o.hell === undefined ? 0.75 : o.hell);
    h += p("M150 148 L120 50 L188 84 Z M244 150 L262 58 L188 84 Z", "#ffffff", 'opacity=".1"') + p("M150 148 L188 84 L244 150 Z", "#ffffff", 'opacity=".16"') + p("M82 176 L56 92 L40 262 Z M312 184 L330 96 L356 262 Z", "#ffffff", 'opacity=".07"');
    if (o.zapfen !== false) h += [[14, 40, 86], [48, 30, 58], [82, 34, 104], [118, 24, 48], [150, 26, 66], [186, 20, 40], [218, 26, 58], [252, 22, 42], [284, 32, 92], [318, 26, 54], [350, 36, 112], [386, 32, 70]].map(function (q) { return F.zapfen(q[0], -6, q[1], q[2]); }).join("");
    if (o.boden !== false) h += p("M0 " + (y + 6) + " Q90 " + (y - 14) + " 200 " + (y + 2) + " T400 " + (y - 4) + " V320 H0 Z", "#a9dff5") + p("M0 " + (y + 6) + " Q90 " + (y - 14) + " 200 " + (y + 2) + " T400 " + (y - 4) + " V" + (y + 6) + " Q300 " + (y + 14) + " 200 " + (y + 12) + " T0 " + (y + 18) + " Z", "#dcf5fe") + l("M30 " + (y + 34) + " l34 -4 M110 " + (y + 48) + " l22 3 M250 " + (y + 40) + " l40 -5 M330 " + (y + 54) + " l26 2 M182 " + (y + 32) + " l18 2", "#e9faff", 5);
    return h;
  };
  // Schlittenbahn, Boden: der Mars von der Seite aufgeschnitten. Kleine Steine im roten Gestein, damit es nicht leer aussieht
  F.gestein = function (liste) { return liste.map(function (q) { return e(q[0], q[1], q[2], q[2] * 0.62, q[3] || "#a63d26", 'transform="rotate(' + (q[4] || 0) + " " + q[0] + " " + q[1] + ')"'); }).join(""); };
  // Thermometer: Mitte unten (x, y), 120 hoch; hoehe: wie hoch die Flüssigkeit steht (0 bis 1); minus: Zahl unter null auf dem Schild darüber (Strich und Gradzeichen sind gezeichnet, die Schriften haben sie nicht)
  F.thermometer = function (x, y, s, hoehe, minus, kl) { return setze(r(-15, -122, 30, 112, 15, "#fff") + k(0, -14, 19, "#fff") + r(-6, -112, 12, 96, 6, "#dbe9f0") + g(r(-6, -20 - 84 * hoehe, 12, 84 * hoehe + 8, 6, "#3b83f0"), "", kl) + k(0, -14, 13, "#3b83f0") + k(-4, -18, 3.6, "#a9ccff") + l("M11 -96 h7 M11 -80 h7 M11 -64 h7 M11 -48 h7", "#8fa3b8", 3) + (minus ? r(-34, -164, 68, 35, 9, "#fff", rand("#3b83f0", 3)) + l("M-25 -146.500 H-16", "#2f62c0", 3.6) + F.t(3, -138, minus, 25, "#2f62c0") + k(24, -153, 3.4, "none", rand("#2f62c0", 2.6)) : ""), { x: x, y: y, s: s || 1 }, 0, 0); };
  // Glas mit Saft und Strohhalm: Mitte unten (x, y); inhalt: was drin schwimmt (Nullpunkt: Oberfläche des Safts), f: Farbe; leer: nur das Glas, ohneHalm: ohne Strohhalm
  F.saftglas = function (x, y, s, inhalt, leer, ohneHalm) { return setze((leer || ohneHalm ? "" : l("M8 -20 L22 -112 L40 -118", "#ff6b6b", 6)) + p("M-32 -92 H32 L25 0 Q0 6 -25 0 Z", "#e9f8ff", 'opacity="' + (leer ? 0.5 : 0.6) + '"') + (leer ? "" : p("M-30 -66 Q-15 -71 0 -66 T30 -66 L25 -2 Q0 4 -25 -2 Z", "#ffb02e") + p("M14 -67 Q22 -69 30 -66 L25 -2 Q18 1 10 1 Z", "#f39a1e")) + (inhalt ? g(inhalt, "translate(0 -62)") : "") + (leer ? "" : p("M-29.500 -58 Q-15 -63 0 -58 T29.500 -58 L25 -2 Q0 4 -25 -2 Z", "#ffb02e", 'opacity=".55"')) + l("M-32 -92 L-25 0 Q0 6 25 0 L32 -92", leer ? "#e9f8ff" : "#bfe3f5", 4) + l("M-22 -80 L-18 -22", "#fff", 4, 'opacity=".8"') + e(0, -92, 32, 6, "none", rand(leer ? "#e9f8ff" : "#bfe3f5", 3.6)), { x: x, y: y, s: s || 1 }, 0, 0); };
})(FIGUREN);
