// kosmos.js — Sonne, Planeten, Sternenkarte, Kommandozentrale, Blinki, Siebhelm und Roboter für die Weltraum-Bücher. Erweitert FIGUREN (figuren.js, dinge.js, weltraum.js).
// Angaben wie dort: x, y (Fußpunkt oder Mitte, steht dabei), s (Größe), dreh, kl (Bewegung beim Antippen, mehrere mit | getrennt).
// Klassen i-…: Bewegung, die von selbst läuft, solange die Seite offen ist (nur auf der Sternenkarte und in der Kommandozentrale; im Regal und im Druck steht alles still).

(function (F) {
  "use strict";
  var e = F.e, k = F.k, r = F.r, p = F.p, l = F.l, g = F.g, n = F.n, rand = F.rand, setze = F.setze, TINTE = F.TINTE;

  // ---------- Licht ----------
  // Weicher Lichtschein: Mitte (x, y), Halbmesser R, deck: Deckkraft in der Mitte
  F.schein = function (x, y, R, farbe, deck, flach) {
    var id = F.id("s");
    return '<radialGradient id="' + id + '"><stop offset="0" stop-color="' + farbe + '" stop-opacity="' + deck + '"/><stop offset=".45" stop-color="' + farbe + '" stop-opacity="' + n(deck * 4) / 10 + '"/><stop offset="1" stop-color="' + farbe + '" stop-opacity="0"/></radialGradient>' + e(x, y, R, R * (flach || 1), "url(#" + id + ")");
  };
  F.weltall = function (oben, unten) { return F.nacht(oben || "#10163c", unten || "#33296b"); };
  // Viele kleine Sterne, zufällig verteilt, aber jedes Mal gleich (saat); frei: Kreise [x, y, R], in denen keiner stehen soll
  F.sternenfeld = function (zahl, saat, frei) {
    var h = "", z = saat || 1, wurf = function () { z = (z * 16807) % 2147483647; return z / 2147483647; };
    for (var i = 0; i < zahl; i++) {
      var x = wurf() * 400, y = wurf() * 320, R = 0.7 + wurf() * 1.5, f = wurf();
      if ((frei || []).some(function (q) { return (x - q[0]) * (x - q[0]) + (y - q[1]) * (y - q[1]) < q[2] * q[2]; })) continue;
      h += k(x, y, R, f < 0.2 ? "#bfe3ff" : f < 0.35 ? "#ffd9b8" : "#fff6c9", f > 0.7 ? 'opacity=".55"' : "");
    }
    return h;
  };

  // ---------- Sonne und Planeten ----------
  // Sonne im Weltall: Mitte (x, y), Halbmesser R; strahl: Zahl der Zacken; klZacken: Bewegung nur der Zacken
  F.weltsonne = function (x, y, R, strahl, klZacken) {
    var id = F.id("v"), z = 2 * Math.round((strahl || 18) / 2), punkt = function (w, a) { return n(Math.cos(w) * a) + " " + n(Math.sin(w) * a); }, d = "M" + punkt(0, R * 1.3), i, w = 2 * Math.PI / z;
    for (i = 0; i < z; i++) d += " Q" + punkt((i + 0.5) * w, R * 0.98) + " " + punkt((i + 1) * w, R * (i % 2 ? 1.3 : 1.18));
    return F.schein(x, y, R * 2.3, "#ffb03b", 0.75) + g(g(p(d + " Z", "#ff9d2e"), "", klZacken), "translate(" + n(x) + " " + n(y) + ")") +
      '<radialGradient id="' + id + '" cx=".42" cy=".4" r=".62"><stop offset="0" stop-color="#fff6c4"/><stop offset=".55" stop-color="#ffd84f"/><stop offset="1" stop-color="#ffb02e"/></radialGradient>' + k(x, y, R, "url(#" + id + ")") +
      l([[-0.5, 0.35, 0.28], [0.18, -0.42, 0.28], [0.1, 0.55, 0.2]].map(function (q) { return "M" + n(x + q[0] * R) + " " + n(y + q[1] * R) + " q" + n(R * q[2] / 2) + " " + n(-R * q[2] * 0.44) + " " + n(R * q[2]) + " 0"; }).join(" "), "#ffb93d", R * 0.07);
  };
  // Kugel mit Halbmesser 100 um den Nullpunkt: Grundfarbe, helle Seite links oben, Muster, Schatten rechts unten
  function kugel(f, hell, muster) {
    var id = F.id("p");
    return '<clipPath id="' + id + '">' + k(0, 0, 100, "#000") + "</clipPath>" + k(0, 0, 100, f) + '<g clip-path="url(#' + id + ')">' + k(-26, -28, 106, hell) + muster + k(-26, -28, 136, "none", rand("rgba(24,16,70,.20)", 60)) + "</g>";
  }
  function band(y, h, f, w) { w = w === undefined ? 6 : w; return p("M-104 " + y + " Q-60 " + (y - w) + " -20 " + y + " T60 " + y + " T110 " + y + " V" + (y + h) + " Q60 " + (y + h + w) + " 20 " + (y + h) + " T-60 " + (y + h) + " T-104 " + (y + h) + " Z", f); }
  function krater(liste, dunkel, hell) { return liste.map(function (q) { return e(q[0], q[1], q[2], q[2] * 0.86, dunkel) + p("M" + (q[0] - q[2]) + " " + q[1] + " A" + q[2] + " " + n(q[2] * 0.86) + " 0 0 0 " + (q[0] + q[2]) + " " + q[1] + " A" + q[2] + " " + n(q[2] * 0.62) + " 0 0 1 " + (q[0] - q[2]) + " " + q[1] + " Z", hell); }).join(""); }
  // Flacher Ring um den Nullpunkt: teil "ganz" (hinter die Kugel zeichnen) oder "vorn" (nur die untere Hälfte, darüber); außen und innen als [waagrecht, senkrecht]
  function ring(teil, a, i, f) {
    var halb = function (q, unten, dann) { return (dann ? "L" : "M") + (unten === 2 ? q[0] : -q[0]) + " 0 A" + q[0] + " " + q[1] + " 0 0 " + (unten === 2 ? 1 : 0) + " " + (unten === 2 ? -q[0] : q[0]) + " 0 "; };
    if (teil === "vorn") return p(halb(a, 1) + halb(i, 2, true) + "Z", f);
    return p("M" + -a[0] + " 0 A" + a[0] + " " + a[1] + " 0 1 0 " + a[0] + " 0 A" + a[0] + " " + a[1] + " 0 1 0 " + -a[0] + " 0 Z M" + -i[0] + " 0 A" + i[0] + " " + i[1] + " 0 1 1 " + i[0] + " 0 A" + i[0] + " " + i[1] + " 0 1 1 " + -i[0] + " 0 Z", f, 'fill-rule="evenodd"');
  }
  F.ring = ring;
  function saturnring(halb) { return ring(halb, [204, 52], [178, 44], "#cdb07a") + ring(halb, [176, 43], [146, 34], "#f3e0b4") + ring(halb, [146, 34], [126, 28], "#dcc18a"); }
  var PLANET = {
    merkur: function () { return kugel("#a2948b", "#c0b3aa", krater([[-44, -40, 19], [24, -56, 13], [40, 6, 23], [-20, 18, 12], [-58, 30, 14], [6, 58, 18], [62, -40, 9], [-8, -18, 7], [52, 54, 10]], "#8b7d75", "#d3c8c0")); },
    venus: function () { return kugel("#e6b058", "#f3cb80", band(-78, 16, "#fbe3b0", 9) + band(-42, 20, "#e0a54c", 10) + band(-8, 15, "#fdeac2", 11) + band(24, 22, "#e0a54c", 9) + band(58, 16, "#fbe3b0", 8) + l("M-70 -26 q18 -12 34 0 t30 2 M10 6 q20 -12 38 0 M-40 50 q16 -10 32 0", "#fff4dc", 6)); },
    mars: function () { return kugel("#cc5638", "#e67a58", p("M-96 -10 C-70 -36 -40 -18 -22 -30 C0 -44 26 -30 22 -12 C16 8 -18 0 -34 14 C-54 30 -84 20 -96 -10 Z", "#b9482e") + p("M18 34 C36 20 70 26 84 40 C72 66 38 70 22 58 C12 50 10 42 18 34 Z", "#b9482e") + p("M-46 -96 C-30 -76 24 -74 46 -92 L30 -110 H-30 Z", "#fff1e6") + l("M-52 44 q24 14 46 4 t42 2", "#a63d26", 5) + krater([[46, -34, 12], [-10, 68, 10], [-62, 58, 7]], "#b9482e", "#f29a7c")); },
    jupiter: function (o) { return kugel("#e6bf90", "#f3dab6", band(-84, 14, "#c98f62") + band(-58, 9, "#fff0da") + band(-36, 21, "#bd7c50", 7) + band(-6, 11, "#fff0da", 8) + band(16, 25, "#cf9365", 7) + band(52, 9, "#fff0da") + band(70, 14, "#c08458") + (o.ohneFleck ? "" : F.jupiterfleck(34, 30, 1))); },
    saturn: function (o) { return (o.ohneRing ? "" : saturnring("ganz")) + kugel("#e3bb6c", "#f4d998", band(-70, 14, "#d3a858", 4) + band(-34, 12, "#fbeac2", 5) + band(4, 14, "#d3a858", 5) + band(44, 14, "#fbeac2", 4)) + (o.ohneRing ? "" : saturnring("vorn")); },
    uranus: function (o) { return (o.ohneRing ? "" : ring("ganz", [150, 24], [141, 21], "#d9f6f7")) + kugel("#86d0d8", "#b4e9ec", band(-50, 16, "#a3e0e5", 3) + band(6, 18, "#c9f3f4", 3) + band(52, 14, "#a3e0e5", 3)) + (o.gesicht || "") + (o.ohneRing ? "" : ring("vorn", [150, 24], [141, 21], "#effdfd")); },
    neptun: function () { return kugel("#3a5fcf", "#5a82ea", band(-60, 14, "#6f96f3", 6) + band(34, 18, "#4a70dd", 7) + e(-22, 6, 27, 15, "#2c4aa8") + e(-22, 4, 18, 8, "#3a5fcf") + l("M-46 -16 q24 -12 48 0 M22 -34 q18 -9 34 0 M26 28 q18 -8 36 0 M-30 62 q14 -7 28 0", "#e8f0ff", 7)); }
  };
  F.PLANETEN = ["merkur", "venus", "erde", "mars", "jupiter", "saturn", "uranus", "neptun"];             // von innen nach außen
  // Großer Roter Fleck: ein Wirbelsturm; Mitte (x, y) in den Koordinaten der Kugel
  F.jupiterfleck = function (x, y, s) { return g(e(0, 0, 31, 19, "#f7d9b4") + e(0, 0, 26, 15, "#e58a62") + e(0, 0, 19, 10.5, "#d3543a") + l("M-11 0 Q-5 -6 3 -4 T12 1", "#f0a184", 3), "translate(" + x + " " + y + ") scale(" + (s || 1) + ")"); };
  // Planet: Mitte (x, y), Halbmesser R; o: dreh, kl, ohneRing, ohneFleck, schein (Farbe eines Lichtscheins)
  F.planet = function (art, x, y, R, o) {
    o = o || {};
    var dreh = o.dreh === undefined ? { saturn: -16, uranus: 82, jupiter: -5, mars: -8 }[art] || 0 : o.dreh, h = o.schein ? F.schein(x, y, R * 1.7, o.schein, 0.5) : "";
    if (art === "erde") h += g(F.erde(0, 0, R), "translate(" + n(x) + " " + n(y) + ")" + (dreh ? " rotate(" + dreh + ")" : ""));
    else h += g(PLANET[art](o), "translate(" + n(x) + " " + n(y) + ")" + (dreh ? " rotate(" + dreh + ")" : "") + " scale(" + (R / 100).toFixed(4) + ")");
    return o.kl ? g(h, "", o.kl) : h;
  };

  F.knoedel = function (x, y, R) { return k(x, y, R, "#e9c98a") + k(x - R * 0.08, y - R * 0.1, R * 0.9, "#f8e7bd") + [[-0.4, 0.2, "#7cb85a"], [0.3, -0.35, "#c98f4e"], [0.42, 0.3, "#7cb85a"], [-0.1, 0.55, "#c98f4e"], [0.02, -0.02, "#c98f4e"], [-0.45, -0.3, "#c98f4e"]].map(function (q) { return k(x + q[0] * R, y + q[1] * R, R * 0.1, q[2]); }).join("") + e(x - R * 0.34, y - R * 0.5, R * 0.24, R * 0.13, "#fffaf0", 'transform="rotate(-30 ' + n(x - R * 0.34) + " " + n(y - R * 0.5) + ')"'); };

  // ---------- Sternenkarte: das Sonnensystem als Hologramm ----------
  // Bahn (Halbmesser, bezogen auf die äußerste = 1), Größe des Planeten, Winkel in Ruhe (Grad, 90 = vorne), Sekunden für eine Runde von selbst, Runden beim Wirbeln
  var BAHN = { merkur: [0.2, 0.036, 205, 16, 4], venus: [0.31, 0.05, 332, 24, 3], erde: [0.42, 0.055, 118, 32, 3], mars: [0.53, 0.042, 245, 42, 2], jupiter: [0.66, 0.104, 22, 60, 2], saturn: [0.79, 0.078, 158, 78, 1], uranus: [0.9, 0.064, 303, 96, 1], neptun: [1, 0.066, 72, 120, 1] };
  // Mitte (x, y), b: Halbmesser der äußersten Bahn, flach: Höhe zu Breite. Beim ersten Antippen gehen Sonne und Bahnen von innen nach außen an, beim zweiten wirbelt alles im Kreis,
  // beim dritten sieht man, was Mampfi sieht (Knödel). antippbar: Sonne und Planeten lassen sich einzeln antippen (buch.js öffnet dann karte.js); still: nichts bewegt sich
  F.sternenkarte = function (o) {
    var b = o.b, q = o.flach || 0.44, h = "", ding = function (art, inhalt) { return o.antippbar ? '<g class="ding" data-art="' + art + '">' + inhalt + "</g>" : inhalt; }, kl = function (x) { return o.still ? "" : x; };
    h += F.schein(0, 0, b * 1.15, "#49c4ff", 0.5, q * 1.05) + e(0, 0, b * 0.595, b * 0.595 * q, "none", rand("#bdeeff", b * 0.02) + ' stroke-dasharray="0.1 ' + n(b * 0.035) + '" opacity=".55"') + e(0, 0, b * 1.07, b * 1.07 * q, "none", rand("#7fe3ff", b * 0.006) + ' stroke-dasharray="' + n(b * 0.004) + " " + n(b * 0.032) + '" opacity=".8"') + l("M" + n(-b * 1.12) + " 0 H" + n(-b * 1.02) + " M" + n(b * 1.02) + " 0 H" + n(b * 1.12) + " M0 " + n(-b * q * 1.13) + " V" + n(-b * q * 1.02) + " M0 " + n(b * q * 1.02) + " V" + n(b * q * 1.13), "#7fe3ff", b * 0.008, 'opacity=".7"');
    F.PLANETEN.forEach(function (art, i) { h += g(e(0, 0, BAHN[art][0] * b, BAHN[art][0] * b * q, "none", rand("#49c4ff", b * 0.03) + ' opacity=".16"') + e(0, 0, BAHN[art][0] * b, BAHN[art][0] * b * q, "none", rand("#a5efff", b * 0.0075) + ' opacity=".75"'), "", kl("a-bahn w" + (i + 1) + "||")); });
    h += ding("sonne", g(F.weltsonne(0, 0, b * 0.092, 14, o.still ? "" : "i-sonne"), "", kl("a-sonne|a-sonne|")) + (o.antippbar ? k(0, 0, b * 0.12, "transparent") : ""));
    // Reihenfolge von hinten nach vorn: Wer oben auf der Bahn steht, ist weiter weg
    F.PLANETEN.slice().sort(function (a, c) { return Math.sin(BAHN[a][2] * Math.PI / 180) * BAHN[a][0] - Math.sin(BAHN[c][2] * Math.PI / 180) * BAHN[c][0]; }).forEach(function (art) {
      var B = BAHN[art], i = F.PLANETEN.indexOf(art), R = B[1] * b, w = B[2], zeit = ' style="animation-duration:' + B[3] + 's"';
      var kugel = g(k(0, 0, R * 1.32, "none", rand("#9beeff", b * 0.006) + ' opacity=".5"') + F.planet(art, 0, 0, R), "", kl("a-pop w" + (i + 1) + "||a-weg d3")) + (o.still ? "" : F.nur(F.knoedel(0, 0, Math.max(R * 1.15, b * 0.062)), 3, "d3")) + (o.antippbar ? k(0, 0, Math.max(R * 1.5, b * 0.085), "transparent") : "");
      // Bahn als gedrehter, flach gedrückter Kreis; der Planet selbst wird zurückgedreht und bleibt rund
      var innen = g(g(kugel, "scale(1 " + (1 / q).toFixed(4) + ")"), "rotate(" + -w + ")"), dreh = function (inhalt, gegen) { return o.still ? inhalt : '<g class="i-orbit' + (gegen ? " zurueck" : "") + '"' + zeit + ">" + g(inhalt, "", "a-ruhe|a-kreisel" + B[4] + (gegen ? " zurueck" : "") + "|a-ruhe") + "</g>"; };
      h += ding(art, g(g(g(dreh(g(dreh(innen, true), "translate(" + n(B[0] * b) + " 0)")), "rotate(" + w + ")"), "scale(1 " + q + ")")));
    });
    if (o.pluto) h += g(e(b * 0.07, 0, b * 1.12, b * 1.02 * q, "none", rand("#a5efff", b * 0.0075) + ' stroke-dasharray="' + n(b * 0.03) + " " + n(b * 0.024) + '" opacity=".6"'), "rotate(-11)") + ding("pluto", F.pluto(b * 1.1, -b * 0.35, b * 0.036) + (o.antippbar ? k(b * 1.1, -b * 0.35, b * 0.085, "transparent") : ""));      // nur auf der Karte ohne 3D: Der Zwerg fährt schräg zu den anderen
    return g(h, "translate(" + n(o.x) + " " + n(o.y) + ")");
  };

  // Die Milchstraße als Hologramm: Mitte (x, y), Halbmesser b; still wie oben
  F.galaxie = function (o) {
    var h = "", z = 11, wurf = function () { z = (z * 16807) % 2147483647; return z / 2147483647; }, arm, i, w, R, d, farben = ["#ffffff", "#d6f1ff", "#9fdcff", "#ffc9ec", "#fff3c4"];
    for (arm = 0; arm < 4; arm++) { d = ""; for (i = 0; i <= 26; i++) { w = arm * Math.PI / 2 + i * 0.17; R = 9 * Math.pow(1.098, i); d += (i ? " L" : "M") + n(Math.cos(w) * R) + " " + n(Math.sin(w) * R); } h += l(d, arm % 2 ? "#7a8bff" : "#59c8ff", 24, 'opacity=".2"') + l(d, arm % 2 ? "#ff9ede" : "#a5efff", 11, 'opacity=".34"'); }
    for (i = 0; i < 300; i++) { arm = i % 4; var u = Math.pow(wurf(), 0.55) * 27, streu = (wurf() - 0.5) * (0.42 - u * 0.006); w = arm * Math.PI / 2 + u * 0.17 + streu; R = 9 * Math.pow(1.098, u) * (1 + (wurf() - 0.5) * 0.16); h += e(Math.cos(w) * R, Math.sin(w) * R, 0.55 + wurf() * 1.1, 1 + wurf() * 1.6, farben[Math.floor(wurf() * 5)]); }
    h = F.schein(0, 0, 108, "#59c8ff", 0.35) + '<g class="' + (o.still ? "" : "i-galaxie") + '">' + h + "</g>" + F.schein(0, 0, 34, "#fff6d8", 1) + k(0, 0, 8, "#fffdf2");
    return g(g(h, "", o.kl), "translate(" + n(o.x) + " " + n(o.y) + ") scale(" + (o.b / 100).toFixed(3) + " " + (o.b / 100 * (o.flach || 0.44)).toFixed(3) + ")");
  };
  // Glas Milch mit Strohhalm: Mitte unten (x, y)
  F.milch = function (x, y, s, kl) { return setze(l("M12 -96 L22 -132 L40 -138", "#ff6b6b", 7) + p("M-34 -104 H34 L27 0 Q0 6 -27 0 Z", "#dff4fd", 'opacity=".55"') + p("M-32 -84 Q-16 -90 0 -84 T32 -84 L27 0 Q0 6 -27 0 Z", "#fff") + p("M14 -86 Q24 -88 32 -84 L27 0 Q18 4 10 4 Z", "#e4eef6") + l("M-34 -104 L-27 0 Q0 6 27 0 L34 -104", "#bfe3f5", 4) + e(0, -104, 34, 7, "none", rand("#bfe3f5", 4)), { x: x, y: y, s: s || 1, kl: kl }, 0, 0); };
  // Offene Keksdose (wie im Buch „Mampfi beim Sport“): Mitte unten (x, y), 68 breit; klKekse: Bewegung nur der Kekse
  F.keksdose = function (x, y, s, klKekse) { return setze(e(0, -50, 30, 8, "#7a2f2f") + g(F.keks(-13, -56, 0.72) + F.keks(13, -57, 0.76) + F.keks(0, -63, 0.8), "", klKekse) + p("M-30 -50 A30 8 0 0 0 30 -50 V-4 Q30 4 0 4 Q-30 4 -30 -4 Z", "#ff6b6b") + r(-34, -30, 68, 21, 4, "#fff") + F.t(0, -14, "KEKSE", 16, "#b9503f"), { x: x, y: y, s: s || 1 }, 0, 0); };
  F.eisbrocken = function (x, y, s, dreh) { return setze(p("M-10 4 L-7 -7 L3 -10 L11 -3 L9 7 L-2 11 Z", "#dff5fd") + p("M-7 -7 L3 -10 L4 0 L-3 1 Z", "#fff") + p("M4 0 L11 -3 L9 7 L-2 11 L-3 1 Z", "#b5e2f4"), { x: x, y: y, s: s || 1, dreh: dreh }, 0, 0); };

  // ---------- Kommandozentrale: innen in der Tonne ----------
  // Leuchtender Bildschirm in der Luft: linke obere Ecke x, y; schief: die rechte Seite so viel höher oder tiefer; art: "balken", "kurve", "zzz", "punkte"
  function schirm(x, y, b, h, schief, art, f) {
    f = f || "#ffb347"; var y2 = function (u) { return y + schief * u; }, d = "", i, m = '<g opacity=".9">';
    if (art === "balken") for (i = 0; i < 5; i++) d += "M" + n(x + b * (0.18 + i * 0.16)) + " " + n(y2(0.18 + i * 0.16) + h * 0.82) + " V" + n(y2(0.18 + i * 0.16) + h * [0.5, 0.3, 0.62, 0.22, 0.45][i]) + " ";
    if (art === "kurve") d = "M" + n(x + b * 0.1) + " " + n(y2(0.1) + h * 0.7) + " L" + n(x + b * 0.28) + " " + n(y2(0.28) + h * 0.45) + " L" + n(x + b * 0.45) + " " + n(y2(0.45) + h * 0.6) + " L" + n(x + b * 0.65) + " " + n(y2(0.65) + h * 0.25) + " L" + n(x + b * 0.9) + " " + n(y2(0.9) + h * 0.4);
    if (art === "punkte") for (i = 0; i < 9; i++) d += "M" + n(x + b * (0.22 + (i % 3) * 0.28)) + " " + n(y2(0.22 + (i % 3) * 0.28) + h * (0.25 + Math.floor(i / 3) * 0.26)) + " l0.1 0 ";
    return m + p("M" + n(x) + " " + n(y) + " L" + n(x + b) + " " + n(y + schief) + " V" + n(y + schief + h) + " L" + n(x) + " " + n(y + h) + " Z", f, 'opacity=".22"') + l("M" + n(x) + " " + n(y) + " L" + n(x + b) + " " + n(y + schief) + " V" + n(y + schief + h) + " L" + n(x) + " " + n(y + h) + " Z", f, 1.8) +
      (d ? g(l(d, f, art === "balken" ? b * 0.09 : art === "punkte" ? b * 0.12 : 2.6), "", "i-flacker") : "") + (art === "zzz" ? g(F.t(x + b / 2, y + schief / 2 + h * 0.68, "ZZZZZ", h * 0.44, f), "", "i-flacker") : "") + "</g>";
  }
  // Bild 400 x 320. o: fenster (was man durch das runde Fenster sieht; fensterR, fensterY: größer, höher), brote (Zahl der Brote im Regal; fehlt die Angabe, gibt es kein Regal), hinten (Figuren hinter dem Tisch mit der Karte), strahl (Licht aus dem Tisch: 0 bis 1; ohneTisch: nur der leere Boden),
  // karte (Zeichnung über dem Tisch), vorne (Figuren davor), dunkel (0 bis 1), schlafi (schläft auf den Tasten)
  F.zentrale = function (o) {
    var h = F.grund("#0c1130"), i, X0 = 200, Y0 = 122, reif = function (R, f, d, x) { return e(X0, Y0, R, R * 0.95, "none", rand(f, d) + (x || "")); };
    [[330, "#1c2560"], [246, "#18204f"], [186, "#141b45"], [140, "#11173c"], [106, "#1b2459"]].forEach(function (q) { h += e(X0, Y0, q[0], q[0] * 0.95, q[1]); });
    for (i = 0; i < 16; i++) { var w = (i + 0.5) * Math.PI / 8; h += l("M" + n(X0 + Math.cos(w) * 106) + " " + n(Y0 + Math.sin(w) * 100) + " L" + n(X0 + Math.cos(w) * 330) + " " + n(Y0 + Math.sin(w) * 313), "#0e1438", 3); }
    [[250, 13], [189, 10], [143, 8], [109, 6]].forEach(function (q) { h += reif(q[0], "#313f8f", q[1]) + reif(q[0] - q[1] * 0.62, "#56d6ff", q[1] * 0.2, ' opacity=".85"'); });
    // Boden mit Lichtstreifen
    h += p("M112 178 H288 L470 320 H-70 Z", "#10173f") + p("M150 178 H250 L356 320 H44 Z", "#19225a") + l("M150 178 L44 320 M250 178 L356 320", "#56d6ff", 2.6, 'opacity=".8"') + l("M112 178 H288", "#313f8f", 5) + l("M128 206 H272 M94 240 H306 M50 284 H350", "#25317a", 2);
    // rundes Fenster: der Schwimmreifen
    h += F.fensterreifen(X0, o.fensterY || 98, o.fensterR || 52, o.fenster || F.weltall() + F.sternenfeld(200, 5));
    // links das Brotregal, rechts Bauplan und Pult mit Bildschirmen
    h += (o.brote === undefined ? "" : F.brotregal(22, 86, o.brote)) + (o.ohnePult ? "" : F.bauplan(350, 62, 0.42, 5) + schirm(302, 96, 44, 32, 6, "balken") + p("M296 164 L400 178 V204 L296 184 Z", "#2a3685") + p("M296 164 L306 152 L400 162 V178 Z", "#3a49a6") + l("M308 160 l8 1 M322 161.500 l8 1 M336 163 l8 1 M350 165 l8 1 M364 166.500 l8 1", "#ffb347", 4) + schirm(352, 104, 46, 32, 6, o.schlafi ? "zzz" : "kurve") + (o.schlafi || ""));
    h += o.ohnePult ? "" : schirm(2, 126, 40, 30, -6, "kurve") + schirm(50, 122, 34, 28, -4, "punkte", "#7bf0c0") + p("M104 164 L0 178 V204 L104 184 Z", "#2a3685") + p("M104 164 L94 152 L0 162 V178 Z", "#3a49a6") + l("M92 160 l-8 1 M78 161.500 l-8 1 M64 163 l-8 1 M50 165 l-8 1 M36 166.500 l-8 1", "#7bf0c0", 4);
    h += (o.hinten || "") + (o.ohneTisch ? "" : F.kartentisch(200, 238, 1, o.strahl));
    return h + (o.karte || "") + (o.vorne || "");
  };
  // Tisch, aus dem die Karte kommt: Mitte der Platte (x, y), rund 180 breit; strahl: Deckkraft des Lichts, klStrahl: Bewegung
  F.kartentisch = function (x, y, s, strahl, klStrahl) {
    var id = F.id("v"), h = p("M-90 0 V15 C-90 32 90 32 90 15 V0 Z", "#232e74") + l("M-90 8 C-90 25 90 25 90 8", "#56d6ff", 2.4) + e(0, 0, 90, 21, "#33429c") + e(0, 0, 80, 18, "#141b45") + e(0, 0, 64, 14, "none", rand("#56d6ff", 1.6) + ' opacity=".7"') + e(0, 0, 44, 9.5, "#1f2a6d") + e(0, 0, 34, 7, "#8ff0ff") + e(0, 0, 22, 4.4, "#eaffff");
    for (var i = 0; i < 8; i++) { var w = (i + 0.5) * Math.PI / 4; h += k(Math.cos(w) * 72, Math.sin(w) * 16, 1.9, i % 2 ? "#ffb347" : "#ff8fc4"); }
    if (strahl) h += '<linearGradient id="' + id + '" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#8ff0ff" stop-opacity="' + strahl + '"/><stop offset="1" stop-color="#8ff0ff" stop-opacity="0"/></linearGradient>' + g(p("M-32 0 L-150 -190 H150 L32 0 Z", "url(#" + id + ")"), "", klStrahl);
    return g(h, "translate(" + n(x) + " " + n(y) + ")" + (s && s !== 1 ? " scale(" + s + ")" : ""));
  };
  // Rundes Fenster aus dem Schwimmreifen, von innen gesehen; inhalt ist ein Bild 400 x 320, davon sieht man die Mitte
  F.fensterreifen = function (x, y, R, inhalt) { return F.kreisschnitt(x, y, R * 0.7, g(inhalt, "translate(" + n(x - 200) + " " + n(y - 160) + ")")) + F.bullauge(x, y, R, null, true); };
  // Regal mit zahl Broten in zwei Reihen: linke obere Ecke (x, y)
  F.brotregal = function (x, y, zahl) {
    var h = "", i; for (i = 0; i < zahl; i++) h += '<g class="brot">' + F.laib(x + 13 + (i % 5) * 20.5, y + (i < 5 ? 0 : 24), 0.245) + "</g>";
    return r(x - 4, y - 14, 114, 42, 4, "#0e1438") + h + r(x - 5, y, 116, 4.5, 2, "#c58b52") + r(x - 5, y + 24, 116, 4.5, 2, "#c58b52");
  };

  // ---------- Blinki, das Kind vom Mond ----------
  // Schaut in „Mampfi baut eine Rakete“ auf der letzten Seite aus einem Krater. Seine Fühler blinken; o.glimmt: sie leuchten im Dunkeln ("ruhig": ohne zu blinken).
  F.ARTEN.blinki = { f: { k: "#cfdaf7", arm: "#b3c2ec", fuss: "#8f7fd1", fleck: "#b3c2ec", bauch: "#f1f5ff", backe: "#e2e9fc", horn: "#8f7fd1" },
    auge: { xl: 70, xr: 130, y: 96, r: 27 }, mund: [100, 141, 0.8], backe: [56, 144, 140], sl: [48, 146], sr: [152, 146], al: [28, 168], ar: [172, 168], dick: 17, fuss: [78, 122, 193, 18, 9],
    hinten: function (f, o) {
      var fl = o.fuehlerL || [58, 22], fr = o.fuehlerR || [142, 22], h = l("M80 74 Q" + n((80 + fl[0]) / 2 - 8) + " " + n((74 + fl[1]) / 2) + " " + fl[0] + " " + fl[1] + " M120 74 Q" + n((120 + fr[0]) / 2 + 8) + " " + n((74 + fr[1]) / 2) + " " + fr[0] + " " + fr[1], f.horn, 7);
      if (o.glimmt) h += g(F.schein(fl[0], fl[1], 42, "#ff8fc4", 0.95), "", o.glimmt === "ruhig" ? "" : "i-blink") + g(F.schein(fr[0], fr[1], 42, "#ff8fc4", 0.95), "", o.glimmt === "ruhig" ? "" : "i-blink");
      return h + g(k(fl[0], fl[1], 11.5, "#ff9ec4") + k(fl[0] - 3.5, fl[1] - 3.5, 3.6, "#ffe0ee") + k(fr[0], fr[1], 11.5, "#ff9ec4") + k(fr[0] - 3.5, fr[1] - 3.5, 3.6, "#ffe0ee"), "", o.klFuehler);
    },
    leib: function (f) { return k(70, 96, 33, f.k) + k(130, 96, 33, f.k) + p("M100 74 C142 74 162 112 162 148 C162 181 138 197 100 197 C62 197 38 181 38 148 C38 112 58 74 100 74 Z", f.k) + krater([[52, 158, 7], [150, 164, 6], [146, 134, 4]], f.fleck, "#e6edff") + e(100, 170, 34, 19, f.bauch); } };
  // Krater mit Rand; wer: schaut heraus (gezeichnet um den Nullpunkt der Öffnung, unten abgeschnitten)
  F.krater = function (x, y, b, wer, kl, f) {
    f = f || ["#e0a93a", "#ffec9e", "#f3cf60"]; var id = F.id("c"), h = b * 0.3;
    return e(x, y + h * 0.12, b * 1.16, h * 1.32, f[2]) + e(x, y, b, h, f[0]) + (wer ? '<clipPath id="' + id + '"><path d="M' + n(x - b * 3) + " " + n(y - 400) + " H" + n(x + b * 3) + " V" + n(y) + " H" + n(x + b) + " A" + n(b) + " " + n(h) + " 0 0 1 " + n(x - b) + " " + n(y) + " H" + n(x - b * 3) + ' Z"/></clipPath><g clip-path="url(#' + id + ')">' + g(wer, "", kl) + "</g>" : "") +
      p("M" + n(x - b) + " " + n(y) + " A" + n(b) + " " + n(h) + " 0 0 0 " + n(x + b) + " " + n(y) + " L" + n(x + b * 1.1) + " " + n(y + h * 0.1) + " A" + n(b * 1.12) + " " + n(h * 1.24) + " 0 0 1 " + n(x - b * 1.1) + " " + n(y + h * 0.1) + " Z", f[1]);
  };

  // ---------- Für Mampfi, in seinen eigenen Koordinaten (kopf) ----------
  // Weltraumhelm: ein Nudelsieb, oben ein Kochlöffel als Antenne; die Hörner schauen durch zwei Löcher. leer: niemand hat ihn auf
  F.siebhelm = function (dreh, leer) {
    var h = l("M100 6 V-16", "#d9a566", 7) + e(100, -26, 9, 13, "#d9a566") + e(100, -26, 5, 8.5, "#c08c4f") + p("M44 62 Q40 4 100 0 Q160 4 156 62 Q100 44 44 62 Z", "#aebfce") + p("M44 62 Q40 4 100 0 Q62 14 62 57 Z", "#d5e0e9");
    [[100, 14], [82, 20], [118, 20], [100, 30], [70, 34], [86, 40], [114, 40], [130, 34], [58, 48], [142, 48]].forEach(function (q) { h += e(q[0], q[1], 4, 3.4, "#6f8496"); });
    h += (leer ? "" : p("M56 34 L45 1 L74 24 Z M144 34 L155 1 L126 24 Z", "#ffb347")) + l("M38 63 Q100 42 162 63", "#8a9fb2", 10) + l("M40 61 Q100 41 160 61", "#e6edf3", 3) + l("M38 64 q-13 -2 -11 9 M162 64 q13 -2 11 9", "#8a9fb2", 6);
    return dreh ? g(h, "rotate(" + dreh + " 100 50)") : h;
  };

  // Bahn eines Monds: gestrichelte Linie rund um seinen Planeten (Mitte des Planeten x, y; R = Abstand des Monds). So sieht man, zu wem ein Mond gehört
  F.mondbahn = function (x, y, R) { return k(x, y, n(R), "none", rand("#ffe9a8", 2.2) + ' stroke-dasharray="' + (R < 40 ? "4 4.5" : "9 9") + '" stroke-linecap="round" opacity=".62"'); };

  // ---------- Unterwegs: für Teil 2 bis 4 ----------
  F.mit = function (a, o) { var b = {}, x; for (x in a) b[x] = a[x]; for (x in o) b[x] = o[x]; return b; };                       // Angaben a, ergänzt oder ersetzt durch o
  F.siebmampfi = function (o) { return F.monster("mampfi", F.mit({ kopf: F.siebhelm() }, o)); };                                  // Mampfi mit Nudelsieb
  // Mampfis Rakete wie am Ende von Teil 1: Schlafi schaut oben heraus, von den Pizza-Flügeln ist nur ein Rest übrig. wer: Gesicht im Fenster (bleibt aufrecht); unten: Dampfi macht unten den Dampf
  F.reiserakete = function (o, wer, unten) {
    return F.rakete(F.mit({ spitze: true, fenster: wer ? g(F.imFenster(0, -76, 35, wer), "rotate(" + n(-(o.dreh || 0) * 0.85) + " 0 -76)") : true, fluegel: [3, 3], bunt: true, schlafi: "da", dampfi: unten }, o));
  };
  F.handstand = function (o) { return F.mit({ armL: [16, -10], armR: [184, -10], biegL: [-22, 0], biegR: [22, 0] }, o); };        // Dampfi unter der gelandeten Rakete steht auf den Händen

  // ---------- Schwerkraft ----------
  // Wie schwer alles ist, verglichen mit der Erde (NASA, Planetary Fact Sheet; bei den Gasplaneten oben in den Wolken)
  F.SCHWERE = { sonne: 27.9, merkur: 0.378, venus: 0.907, erde: 1, mond: 0.166, mars: 0.377, jupiter: 2.36, saturn: 0.916, uranus: 0.889, neptun: 1.12, pluto: 0.063 };
  // Wo man leicht ist, wird man lang und schmal, wo man schwer ist, platt und breit: [Breite, Höhe]. Bei Menschen sind es im All bis zu drei Hundertstel, bei Mampfi übertreiben wir
  F.verformt = function (g) { var h = g < 1 ? 1 + 0.62 * (1 - g) : Math.max(0.2, 1 / (1 + (g - 1) * 0.66)); return [Math.pow(h, h > 1 ? -0.5 : -0.56), h]; };
  // Der Schwerkraft-Egalisator: Küchenwaage mit einem Pömpel als Hebel. Mampfi steht oben auf dem Teller (Fußpunkt x, y - 56 * s). Mitte unten (x, y); zahl steht auf der Scheibe; an: Hebel gedrückt, Lampe grün; hoch: Hebel hinaufgezogen, Lampe gelb; tief: Hebel ganz hinuntergedrückt, Lampe orange (viel zu schwer); mond: statt der Zahl steht ein Mond auf der Scheibe
  F.egalisator = function (o) {
    var an = o.an ? 13 : o.hoch ? -20 : o.tief ? 22 : 0;
    return setze(l("M53 " + n(-40 + an) + " V-10", "#d9a566", 6) + g(p("M37 -46 Q37 -64 53 -64 Q69 -64 69 -46 Z", "#c0392b") + p("M37 -46 Q37 -64 53 -64 Q44 -58 44 -46 Z", "#e8685c") + r(35, -48, 36, 6, 3, "#96281b"), "translate(0 " + an + ")", o.klHebel) + r(44, -14, 18, 14, 3, "#7f93a8") +
      p("M-44 0 L-37 -38 Q-36 -44 -29 -44 H29 Q36 -44 37 -38 L44 0 Z", "#3fa9d6") + p("M-44 0 L-42 -9 H42 L44 0 Z", "#2b86ad") + r(-7, -52, 14, 10, 2, "#8fa3b8") + e(0, -53, 40, 6, "#8fa3b8") + e(0, -55.500, 40, 5.500, "#dbe4ec") +
      k(-3, -21, 17.500, "#2b6f92") + k(-3, -22, 16.500, "#fff") + (o.mond ? k(-3, -22, 11, "#ffcf3d") + k(-6.500, -25, 2.600, "#e0a93a") + k(0, -18, 3, "#e0a93a") + k(1.500, -27, 1.700, "#e0a93a") : F.t(-3, -16.500, String(o.zahl === undefined ? "" : o.zahl), o.zahl > 99 ? 13 : 17, TINTE)) + k(28, -30, 5.500, "#2b6f92") + k(28, -30, 4.200, o.an ? "#63e06b" : o.hoch ? "#ffcf3d" : o.tief ? "#ff8a2b" : "#e5484d") + (o.an ? F.schein(28, -30, 15, "#7bf08a", 0.8) : o.tief ? F.schein(28, -30, 20, "#ffa13d", 0.9) : ""), o, 0, 0);
  };

  // ---------- Roboter auf dem Mars ----------
  // Steht mit den Rädern auf (x, y), rund 150 breit; schaut nach rechts (spiegel: nach links). klKopf, klRad: Bewegung nur des Kopfs, nur der Räder
  F.roboter = function (o) {
    var h = "", rad = function (x, y, R, f) { return g(k(x, y, R, f) + k(x, y, R * 0.55, "#c9d5e0") + k(x, y, R * 0.2, "#5d6f82") + '<path d="M' + n(x - R * 0.86) + " " + y + " a" + n(R * 0.86) + " " + n(R * 0.86) + " 0 1 0 " + n(R * 1.72) + " 0 a" + n(R * 0.86) + " " + n(R * 0.86) + " 0 1 0 " + n(-R * 1.72) + ' 0" fill="none" stroke="#7f93a8" stroke-width="3" stroke-dasharray="4 5"/>', "", o.klRad); };
    h += rad(-44, -13, 13, "#3c4657") + rad(6, -13, 13, "#3c4657") + rad(56, -13, 13, "#3c4657") + l("M-54 -30 L-28 -44 L0 -26 M-28 -44 H30 L52 -26", "#8fa3b8", 6);
    h += p("M-58 -78 L38 -78 Q50 -78 50 -66 V-52 Q50 -42 38 -42 H-46 Q-58 -42 -58 -52 Z", "#eef2f6") + p("M-58 -60 H50 V-52 Q50 -42 38 -42 H-46 Q-58 -42 -58 -52 Z", "#cfd9e3") + r(-50, -70, 26, 6, 0, "#e5484d") + r(-50, -64, 26, 6, 0, "#fff") + r(-50, -58, 26, 6, 0, "#e5484d") + k(-2, -60, 4, "#7bd17b") + k(11, -60, 4, "#ffcf3d") + k(24, -60, 4, "#6ab2f2");
    h += p("M-72 -98 L10 -92 L2 -80 L-80 -86 Z", "#3f74c2") + l("M-51 -96.500 L-59 -84.500 M-31 -95 L-39 -83 M-10 -93.500 L-18 -81.500 M-76 -92 L6 -86", "#8fb9f0", 2);
    h += l("M30 -78 V-112", "#8fa3b8", 8) + g(r(4, -146, 56, 38, 11, "#eef2f6") + r(4, -126, 56, 18, 9, "#cfd9e3") + k(37, -127, 14, "#3c4657") + k(37, -127, 9.5, "#5fc8f5") + k(33.5, -131, 3.4, "#fff") + k(14, -137, 4, "#e5484d") + l("M16 -146 V-160", "#8fa3b8", 3.5) + k(16, -163, 5, "#ffcf3d"), "", o.klKopf);
    h += k(-10, -13, 0, "none") + (o.vorne || "");
    h += [[-20, 12], [31, 12]].map(function (q) { return rad(q[0], -11, q[1], "#2f3a4a"); }).join("");
    return setze((o.schatten === false ? "" : e(4, 1, 78, 6, "rgba(60,20,10,.22)")) + h, o, 0, 0);
  };
})(FIGUREN);
