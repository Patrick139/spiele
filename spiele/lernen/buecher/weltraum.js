// weltraum.js — Nachthimmel, Mond, Erde, Werkzeug und Mampfis Rakete für die Weltraum-Bücher. Erweitert FIGUREN (figuren.js, dinge.js).
// Angaben wie dort: x, y (Fußpunkt oder Mitte, steht dabei), s (Größe), dreh, kl (Bewegung beim Antippen).
// Die Rakete ist aus lauter Sachen gebaut, die es in den anderen Büchern schon gibt: Tonne, Schultüte (Schule), Reifen (Schwimmbad); die Flügel sind Pizza.
// In der Tonne schläft von Anfang an Schlafi. Man sieht nur den Zipfel seiner Mütze; das ist der Witz der letzten Seite von „Mampfi baut eine Rakete“.

(function (F) {
  "use strict";
  var e = F.e, k = F.k, r = F.r, p = F.p, l = F.l, g = F.g, n = F.n, rand = F.rand, setze = F.setze, TINTE = F.TINTE;

  // ---------- Himmel ----------
  F.nacht = function (oben, unten) { return F.grund(oben || "#2a3370", unten || "#7d78c4"); };
  // Sterne: Liste [x, y, Größe]; ab Größe 4 mit vier Zacken, sonst ein Punkt
  F.sterne = function (liste, kl) { var h = liste.map(function (q) { return q[2] < 4 ? k(q[0], q[1], q[2], "#fff6c9") : F.stern(q[0], q[1], q[2], q[2] * 0.3, 4, "#fff3b0"); }).join(""); return kl ? g(h, "", kl) : h; };
  // Rund ausschneiden: inhalt nur innerhalb des Kreises zeigen
  F.kreisschnitt = function (x, y, R, inhalt) { var id = F.id("c"); return '<clipPath id="' + id + '">' + k(x, y, R, "#000") + '</clipPath><g clip-path="url(#' + id + ')">' + inhalt + "</g>"; };
  // Mond mit Löchern wie ein Käse; guck: Augen, die aus einem Krater schauen
  F.mond = function (x, y, R, o) {
    o = o || {};
    var h = (o.schein === false ? "" : k(x, y, R * 1.34, "rgba(255,240,170,.14)") + k(x, y, R * 1.17, "rgba(255,240,170,.18)")) + k(x, y, R, "#ffe27a");
    h += F.kreisschnitt(x, y, R, k(x - R * 0.3, y - R * 0.3, R * 1.02, "#ffec9e") + [[-0.42, -0.34, 0.17], [0.28, -0.52, 0.11], [0.47, 0.02, 0.2], [-0.08, 0.12, 0.1], [-0.52, 0.32, 0.13], [0.1, 0.58, 0.17], [0.02, -0.2, 0.06], [-0.2, -0.72, 0.08], [0.62, 0.5, 0.1], [-0.84, -0.02, 0.09]].map(function (q) {
      var X = x + q[0] * R, Y = y + q[1] * R, z = q[2] * R; return k(X, Y, z, "#eebb47") + p("M" + n(X - z) + " " + n(Y) + " A" + n(z) + " " + n(z) + " 0 0 0 " + n(X + z) + " " + n(Y) + " A" + n(z) + " " + n(z * 0.72) + " 0 0 1 " + n(X - z) + " " + n(Y) + " Z", "#fff3bd"); }).join(""));
    return o.kl ? g(h, "", o.kl) : h;
  };
  F.erde = function (x, y, R) {
    return k(x, y, R * 1.16, "rgba(160,215,255,.22)") + k(x, y, R, "#56b3ee") + F.kreisschnitt(x, y, R, k(x - R * 0.35, y - R * 0.35, R, "#74c5f5") +
      p("M" + n(x - R * 0.75) + " " + n(y - R * 0.5) + " q" + n(R * 0.35) + " " + n(-R * 0.35) + " " + n(R * 0.62) + " " + n(-R * 0.05) + " q" + n(R * 0.1) + " " + n(R * 0.35) + " " + n(-R * 0.22) + " " + n(R * 0.42) + " q" + n(-R * 0.1) + " " + n(R * 0.42) + " " + n(-R * 0.3) + " " + n(R * 0.24) + " q" + n(-R * 0.28) + " " + n(-R * 0.2) + " " + n(-R * 0.1) + " " + n(-R * 0.61) + " Z", "#7bd17b") +
      p("M" + n(x + R * 0.2) + " " + n(y + R * 0.05) + " q" + n(R * 0.4) + " " + n(-R * 0.3) + " " + n(R * 0.7) + " " + n(R * 0.05) + " q" + n(R * 0.05) + " " + n(R * 0.5) + " " + n(-R * 0.35) + " " + n(R * 0.62) + " q" + n(-R * 0.42) + " " + n(-R * 0.1) + " " + n(-R * 0.35) + " " + n(-R * 0.67) + " Z", "#7bd17b") +
      l("M" + n(x - R * 0.8) + " " + n(y + R * 0.42) + " h" + n(R * 0.5) + " M" + n(x + R * 0.1) + " " + n(y - R * 0.55) + " h" + n(R * 0.52), "#fff", R * 0.13));
  };
  // Wolke aus Dampf: Liste [x, y, Halbmesser]
  F.qualm = function (liste, kl) { var h = liste.map(function (q) { return k(q[0], q[1], q[2] + 2.4, "#b7c8d8"); }).join("") + liste.map(function (q) { return k(q[0], q[1], q[2], "#fff"); }).join(""); return kl ? g(h, "", kl) : h; };
  // Sprechblase: linke obere Ecke x, y; die Spitze zeigt zum Punkt (zx, zy)
  F.sprechblase = function (x, y, b, h, zx, zy, inhalt) {
    var mx = Math.max(x + 26, Math.min(x + b - 26, zx)), unten = zy > y + h / 2, ky = unten ? y + h - 3 : y + 3;
    return p("M" + n(mx - 12) + " " + n(ky) + " L" + n(zx) + " " + n(zy) + " L" + n(mx + 12) + " " + n(ky) + " Z", "#fff") + r(x, y, b, h, Math.min(20, h / 2), "#fff") + (inhalt || "");
  };

  // ---------- Werkstatt ----------
  // Bauhelm für Mampfis Kopf (in seinen eigenen Koordinaten); f: Farbe
  F.bauhelm = function (dreh, f, d, hell) {
    f = f || "#ffcf3d"; d = d || "#eaa91c"; hell = hell || "#ffe28a";
    return g(p("M49 54 C44 12 70 -2 100 -2 C130 -2 156 12 151 54 Z", f) + p("M60 48 C58 24 71 9 87 4 C77 15 72 30 73 48 Z", hell) + p("M89 -3 H111 Q114 -3 114 2 L116 48 H84 L86 2 Q86 -3 89 -3 Z", d) + p("M92 0 H108 L110 46 H90 Z", f) + p("M40 54 Q100 38 160 54 Q164 62 156 63 Q100 50 44 63 Q36 62 40 54 Z", d), dreh ? "rotate(" + dreh + " 100 50)" : "");
  };
  F.hammer = function (x, y, w, s) { return g(l("M0 34 V-34", "#c58b52", 9) + p("M-24 -52 H16 Q26 -52 28 -42 L20 -40 V-30 H-24 Z", "#7f93a8") + r(-28, -54, 11, 26, 3, "#5d6f82"), "translate(" + x + " " + y + ") rotate(" + (w || 0) + ") scale(" + (s || 1) + ")"); };
  // Säge: Griff links bei (x, y), Blatt nach rechts, Zähne unten
  F.saege = function (x, y, w, s) { var z = ""; for (var i = 0; i < 10; i++) z += " l5 7 l5 -7"; return g(p("M10 -18 L114 -8 V8 L112 10" + " H12 Z", "#c9d5e0") + p("M12 9" + z + " Z", "#c9d5e0") + l("M16 -10 L108 -2", "#eef3f7", 3) + p("M-24 -18 Q-30 -26 -16 -27 L14 -22 V14 H-10 Q-26 12 -24 -18 Z M-14 -14 Q-14 2 -4 4 L4 4 V-14 Z", "#e58a2b", 'fill-rule="evenodd"'), "translate(" + x + " " + y + ") rotate(" + (w || 0) + ") scale(" + (s || 1) + ")"); };
  // Pinsel: Hand hält ihn bei (x, y), die Borsten zeigen nach oben
  F.pinsel = function (x, y, w, f, s) { return g(l("M0 26 V-22", "#c58b52", 8) + r(-8, -36, 16, 15, 2, "#93a7bb") + p("M-9 -36 H9 Q13 -54 3 -68 Q-2 -58 -7 -56 Q-13 -46 -9 -36 Z", f || "#ff6b6b"), "translate(" + x + " " + y + ") rotate(" + (w || 0) + ") scale(" + (s || 1) + ")"); };
  F.eimer = function (x, y, s, f) { return setze(l("M8 14 Q30 -22 52 14", "#8fa3b8", 3.5) + p("M4 14 H56 L50 58 Q30 64 10 58 Z", "#a9bccc") + p("M4 14 H18 L20 60 Q14 60 10 58 Z", "#c3d1dd") + e(30, 14, 26, 6.5, "#7f93a8") + e(30, 14, 21, 4.6, f || "#ff6b6b") + p("M36 17 Q38 34 42 34 Q47 34 46 16 Z", f || "#ff6b6b"), { x: x, y: y, s: s || 1 }, 30, 60); };
  F.kiste = function (x, y, b, h) { return r(x, y, b, h, 3, "#d9a566", rand("#a9774a", 4)) + l("M" + (x + 3) + " " + (y + h / 3) + " H" + (x + b - 3) + " M" + (x + 3) + " " + (y + 2 * h / 3) + " H" + (x + b - 3), "#b98550", 3); };
  // Leiter von vorne: Mitte x, Fußpunkt y, h hoch, unten b breit
  F.leiter = function (x, y, h, b) { var s = "", m = Math.floor(h / 26), i, u; for (i = 1; i <= m; i++) { u = i / (m + 0.4); s += "M" + n(x - b / 2 * (1 - 0.42 * u)) + " " + n(y - h * u) + " H" + n(x + b / 2 * (1 - 0.42 * u)) + " "; }
    return l(s, "#d9a566", 7) + l("M" + n(x - b / 2) + " " + y + " L" + n(x - b * 0.29) + " " + n(y - h) + " M" + n(x + b / 2) + " " + y + " L" + n(x + b * 0.29) + " " + n(y - h), "#b98550", 9); };
  F.laib = function (x, y, s, dreh) { return setze(p("M4 34 C-4 8 14 0 40 0 C66 0 84 8 76 34 Q40 42 4 34 Z", "#d8954a") + p("M8 27 C4 9 20 4 40 4 C60 4 76 9 72 27 Q40 34 8 27 Z", "#e9b26c") + l("M22 10 q6 5 5 13 M39 8 q6 5 5 14 M56 10 q5 5 3 12", "#c07f38", 3.4), { x: x, y: y, s: s || 1, dreh: dreh }, 40, 37); };
  // Bauplan: Mitte (x, y); auf blauem Papier die Rakete in weißen Strichen
  F.bauplan = function (x, y, s, dreh, kl) { return setze(r(-62, -48, 124, 96, 4, "#3f74c2") + l("M-62 -24 H62 M-62 0 H62 M-62 24 H62 M-38 -48 V48 M-14 -48 V48 M10 -48 V48 M34 -48 V48", "#5b8fd8", 1.3) + r(-62, -48, 124, 96, 4, "none", rand("#fff", 3)) +
    l("M-14 26 V-12 Q-12 -34 0 -42 Q12 -34 14 -12 V26 Z M-14 6 L-30 28 H-14 M14 6 L30 28 H14 M-8 32 L-12 41 M0 32 V42 M8 32 L12 41", "#fff", 3.2) + k(0, -10, 7, "none", rand("#fff", 3)) + l("M20 -28 H34 M24 -10 H40", "#fff", 2.4) + p("M42 -40 l12 -4 v12 h-12 Z", "none", rand("#ffe08a", 2.4)), { x: x, y: y, s: s || 1, dreh: dreh, kl: kl }, 0, 0); };
  F.schnecke = function (x, y, s, spiegel, kl) { return setze(p("M2 40 Q4 30 18 32 H48 Q60 32 62 14 Q64 6 70 10 Q76 16 72 30 Q68 41 54 41 H6 Q0 42 2 40 Z", "#f3c98f") + l("M64 11 L60 -1 M70 11 L73 0", "#f3c98f", 3.4) + k(60, -2, 3.4, TINTE) + k(73, -1, 3.4, TINTE) + k(30, 21, 18, "#c98be0") + l("M30 21 q5 -5 7 2 q-1 9 -10 6 q-8 -8 2 -16 q14 -6 18 7", "#a562c4", 3.6) + l("M63 24 q4 3 7 0", TINTE, 2.4), { x: x, y: y, s: s || 1, spiegel: spiegel, kl: kl }, 36, 41); };

  // ---------- Mampfis Rakete ----------
  // Eigener Nullpunkt: Mitte des Bodens der Tonne. Die Tonne ist 150 hoch und rund 104 breit.
  var KLECKSE = [[-30, -122, 9, "#ff6b6b"], [31, -128, 7, "#6ab2f2"], [-34, -52, 8, "#7bd17b"], [36, -42, 10, "#ff9ec4"], [-22, -22, 7, "#6ab2f2"], [12, -20, 9, "#ffcf3d"], [40, -92, 6, "#7bd17b"], [-42, -88, 6, "#ffcf3d"]];
  F.kleckse = function (liste) { return liste.map(function (q) { return k(q[0], q[1], q[2], q[3]) + r(q[0] - q[2] * 0.3, q[1], q[2] * 0.6, q[2] * 1.9, q[2] * 0.3, q[3]); }).join(""); };
  function tonne(offen, bunt) {
    var h = offen ? e(0, -147, 46, 12, "#7f93a8") + e(0, -146, 39, 8.5, "#4a5568") : "";
    h += p("M-46 -148 C-56 -112 -56 -36 -46 0 Q0 15 46 0 C56 -36 56 -112 46 -148 Q0 " + (offen ? -134 : -160) + " -46 -148 Z", "#dde5ed") + p("M-46 -148 C-56 -112 -56 -36 -46 0 Q-38 4 -30 6 C-40 -36 -40 -110 -31 " + (offen ? -143 : -151) + " Z", "#f3f7fa") + p("M46 -148 C56 -112 56 -36 46 0 Q40 3 33 5 C43 -36 43 -110 35 " + (offen ? -144 : -151) + " Z", "#c2ceda");
    h += l("M-51 -114 Q0 -99 51 -114 M-53 -34 Q0 -18 53 -34", "#9fb0c2", 6.5);
    return h + (bunt ? F.kleckse(KLECKSE) : "");
  }
  // Spitze: die Schultüte, mit der Öffnung nach unten; unten schauen Papier und Schleife heraus
  function tuetenspitze(y) {
    var h = p("M-46 -6 Q-64 4 -54 15 Q-42 27 -28 16 Q-14 29 0 18 Q14 29 28 16 Q42 27 54 15 Q64 4 46 -6 Q0 6 -46 -6 Z", "#ff9ec4") + l("M-40 4 L-43 14 M-16 9 L-17 20 M16 9 L17 20 M40 4 L43 14", "#f07fb0", 3);
    h += p("M-44 0 L0 -100 L44 0 Q0 14 -44 0 Z", "#4f8fe0") + p("M-44 0 L0 -100 L-6 9 Q-26 7 -44 0 Z", "#6aa6ee") + F.stern(-19, -20, 11, 4.6, 5, "#ffcf3d") + F.stern(13, -32, 9, 3.8, 5, "#ffcf3d") + F.stern(-4, -58, 7, 3, 5, "#ffcf3d") + F.stern(22, -9, 6, 2.6, 5, "#fff");
    return g(h + l("M-43 1 Q0 15 43 1", "#e5484d", 7) + p("M0 9 L-15 0 Q-19 11 -14 20 Z M0 9 L15 0 Q19 11 14 20 Z", "#e5484d") + k(0, 9, 5, "#b8343a"), "translate(0 " + y + ")");
  }
  F.tuetenspitze = function (x, y, s, dreh, kl) { return setze(tuetenspitze(0), { x: x, y: y, s: s || 1, dreh: dreh, kl: kl }, 0, 0); };
  // Rundes Fenster aus dem Schwimmreifen; inhalt: wer herausschaut; nurRing: ohne Glas
  F.bullauge = function (x, y, R, inhalt, nurRing) {
    var m = R * 0.81, h = nurRing ? "" : k(x, y, R * 0.7, "#bfe8fb") + F.kreisschnitt(x, y, R * 0.68, p("M" + n(x - R) + " " + n(y + R * 0.4) + " L" + n(x + R * 0.2) + " " + n(y - R) + " h" + n(R * 0.4) + " L" + n(x - R) + " " + n(y + R) + " Z", "#dff4fd") + (inhalt || ""));
    var ring = function (f, dy) { var a = R, i = R * 0.62; return '<path d="M' + n(x - a) + " " + n(y + dy) + " a" + n(a) + " " + n(a) + " 0 1 0 " + n(2 * a) + " 0 a" + n(a) + " " + n(a) + " 0 1 0 " + n(-2 * a) + " 0 Z M" + n(x - i) + " " + n(y + dy) + " a" + n(i) + " " + n(i) + " 0 1 1 " + n(2 * i) + " 0 a" + n(i) + " " + n(i) + " 0 1 1 " + n(-2 * i) + ' 0 Z" fill-rule="evenodd" fill="' + f + '"/>'; };
    h += ring("#e07aa6", R * 0.07) + ring("#ff9ec4", 0);
    [[20, 40, "#ffcf3d"], [62, -30, "#6ab2f2"], [100, 70, "#fff"], [140, 10, "#7bd17b"], [185, -50, "#ffcf3d"], [225, 30, "#6ab2f2"], [262, 80, "#7bd17b"], [300, -20, "#ffcf3d"], [338, 60, "#fff"]].forEach(function (q) { var w = q[0] * Math.PI / 180; h += r(-R * 0.13, -R * 0.055, R * 0.26, R * 0.11, R * 0.055, q[2], 'transform="translate(' + n(x + Math.cos(w) * m) + " " + n(y + Math.sin(w) * m) + ") rotate(" + q[1] + ')"'); });
    return h;
  };
  // Mampfis Gesicht im runden Fenster: Mitte (x, y), Halbmesser des Rings R; o.art: jemand anderer, z. B. "dampfi"
  F.imFenster = function (x, y, R, o) { var a = { x: x, y: y + R * 1.32, s: R * 0.0136, schatten: false, armL: null, armR: null }; for (var q in o) a[q] = o[q]; return F.monster(o.art || "mampfi", a); };
  // Flügel: ein Stück Pizza, Spitze oben an der Tonne. seite: 1 rechts, -1 links; biss: 0 ganz, 1 bis 3 immer mehr abgebissen
  function pizzafluegel(seite, biss) {
    var form = ["M44 -88 L104 4 Q74 18 44 8 Z", "M44 -88 L80 -33 q-11 3 -9 13 q-10 2 -8 13 q-7 3 -5 18 L44 8 Z", "M44 -88 L68 -51 q-10 2 -9 11 q-9 2 -8 12 L44 -26 Z", "M44 -88 L56 -69 q-7 2 -7 9 L44 -58 Z"][biss || 0];
    var h = p(form, "#ffd25c", rand("#e8a93a", 3));
    if (!biss) h += k(58, -38, 7, "#d6453a") + k(76, -14, 8.5, "#d6453a") + k(54, -8, 6, "#d6453a") + e(68, -31, 5, 2.6, "#5fae4e", 'transform="rotate(-40 68 -31)"') + l("M44 9 Q74 20 105 5", "#d08d42", 12) + l("M46 7 Q74 16 102 3", "#e6ae67", 4);
    else if (biss === 1) h += k(58, -38, 7, "#d6453a") + k(53, -10, 6, "#d6453a") + e(66, -40, 5, 2.6, "#5fae4e", 'transform="rotate(-40 66 -40)"') + l("M44 9 L55 11", "#d08d42", 12);
    else if (biss === 2) h += k(54, -54, 6, "#d6453a");
    return g(h, seite < 0 ? "scale(-1 1)" : "");
  }
  F.pizzafluegel = function (x, y, s, dreh, biss, seite) { return setze(pizzafluegel(seite || 1, biss), { x: x, y: y, s: s || 1, dreh: dreh }, 74, -34); };
  // Der Zipfel von Schlafis Mütze hängt über den Rand der Tonne
  function zipfel(y) { return g(p("M-2 1 Q14 -17 32 -8 Q50 2 47 28 Q39 28 38 18 Q34 6 14 8 Z", "#5b8def") + l("M16 -8 Q27 -3 28 6", "#8fb2f5", 4) + k(43, 33, 9, "#fff") + k(41, 31, 4, "#eef3ff"), "translate(4 " + y + ")"); }
  // Teile: spitze (spitzeKl, fensterKl, fluegelKl: Bewegung nur dieses Teils), fenster (true oder Inhalt), fluegel ([Biss links, Biss rechts]), bunt, schlafi ("muetze": nur der Zipfel; "da": er schaut schlafend heraus und trägt die Spitze als Hut),
  // dampfi (Angaben für Dampfi, die kopfüber unten in der Tonne steckt und Dampf macht). hinten, vorne: Weiteres
  F.rakete = function (o) {
    var h = o.hinten || "", oben = o.schlafi === "da" ? -222 : -150, d = o.dampfi;
    if (d) { var a = { x: 0, y: -14, s: 0.62, dreh: 180, schatten: false, armL: [12, 60], armR: [188, 60] }; for (var x in d) a[x] = d[x]; h += F.monster("dampfi", a); }
    if (o.fluegel) { var fl = pizzafluegel(-1, o.fluegel[0]) + pizzafluegel(1, o.fluegel[1]); h += o.fluegelKl ? g(fl, "", o.fluegelKl) : fl; }
    if (o.schlafi === "da") h += e(0, -147, 46, 12, "#7f93a8") + F.monster("schlafi", { x: 0, y: -112, s: 0.62, schatten: false, mund: "o", armL: null, armR: null });
    h += tonne(!o.spitze || o.spitzeKl || o.schlafi === "da", o.bunt);
    if (o.schlafi === "da") h += g(l("M-30 -150 V-138 M30 -150 V-138", "#a386f2", 15), "");
    if (o.fenster) { var fe = F.bullauge(0, -76, 35, o.fenster === true ? "" : o.fenster); h += o.fensterKl ? g(fe, "", o.fensterKl) : fe; }
    if (o.spitze) h += o.spitzeKl ? g(tuetenspitze(oben), "", o.spitzeKl) : tuetenspitze(oben);
    if (o.schlafi === "muetze") h += zipfel(o.spitze ? -137 : -152);
    return setze((o.schatten ? e(0, 8, 74, 9, "rgba(60,40,20,.16)") : "") + h + (o.vorne || ""), o, 0, 0);
  };
})(FIGUREN);
