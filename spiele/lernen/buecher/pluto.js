// pluto.js — Buch „Mampfi am Pluto“ (Weltraum, Teil 9). Aufbau eines Buchs: siehe buch.js.
// Jedes Bild hat drei Bewegungen, eine je Antippen, in der Reihenfolge des Textes; dazu drei Geräusche. Schmolli, die Zwerge, der Gartenzwerg, Pluto und sein Mond stehen in plutoland.js.
// Musik (musik.js): auf Seite 10 schleichen die Zwerge herein, auf Seite 14 feiern sie, auf Seite 12 die Sternenkarte.
//
// Was davon stimmt und was erfunden ist (Stand Dezember 2026):
//   Seite 3   Es gibt acht Planeten. Bis 2006 war der Pluto der neunte, seither ist er ein Zwergplanet. Einen anderen neunten hat bisher niemand gefunden.
//   Seite 4   Vom Pluto aus ist die Sonne nur ein sehr heller Stern. Es hat dort rund minus 230 Grad. Mampfi (20 Kilo) wiegt nur ein Kilo, darum ist er so lang.
//   Seite 5   So einen Streit hat es wirklich gegeben: Viele waren böse, als der Pluto kein Planet mehr sein durfte. Seinen Namen hat ihm 1930 ein elfjähriges Mädchen gegeben.
//   Seite 6   Die Größen passen: Wäre die Erde eine Pizza mit 32 Zentimetern, dann wäre unser Mond ein Donut mit 9 und der Pluto ein Keks mit 6 Zentimetern. Er ist also kleiner als unser Mond.
//   Seite 7   Das ist die Regel von 2006: um die Sonne fliegen, rund sein und die eigene Bahn frei geräumt haben. Beim Pluto fliegen dort noch tausende Eisbrocken herum. Klein sein ist kein Grund.
//   Seite 8   Wer im Weltall etwas wegschiebt, fliegt selber in die andere Richtung, und das Schwerere langsamer (Rückstoß). So fliegt auch eine Rakete.
//   Seite 10  Fünf Zwergplaneten sind bisher anerkannt, wahrscheinlich sind es viel mehr. Ceres ist zwischen Mars und Jupiter daheim, die anderen sind draußen beim Pluto oder noch weiter weg. Haumea dreht sich
//             in vier Stunden einmal und ist davon länglich wie ein Ei. Makemake hieß zuerst „Osterhase“, weil man ihn um Ostern gefunden hat.
//   Seite 11  Ein Planet räumt mit seiner Schwerkraft auf: Was in der Nähe ist, fällt auf ihn oder fliegt davon. Die Venus hat nicht einmal einen Mond.
//   Seite 12  Forscher nennen Sterne wie unsere Sonne wirklich „Gelber Zwerg“. In der Milchstraße gibt es mindestens hundert Milliarden Sterne.
//   Seite 13  Der Pluto hat ein Herz aus Eis, das haben 2015 die ersten Bilder aus der Nähe gezeigt. Es schaut immer von seinem großen Mond weg. Der heißt Charon und hat oben eine rötliche Kappe.
//
// Der Bogen: Schmolli ist beleidigt und hat die Arme verschränkt. Was er darunter versteckt, sieht man erst auf Seite 13; bis dahin ist auch vom Pluto immer nur die Seite ohne Herz zu sehen.
// Seine Mütze liegt seit Seite 5 am Boden, am Schluss setzt er sie auf. „Das war ich nicht!“ sagt Mampfi diesmal mit vollem Mund.
// Zum Entdecken: Auf jeder Seite steht ein Gartenzwerg (Klasse zwerg). Am Schluss ist er der siebte.

(function (F) {
  "use strict";
  var e = F.e, k = F.k, r = F.r, p = F.p, l = F.l, g = F.g, n = F.n, nur = F.nur, weg = F.weg, statt = F.statt, ziel = F.ziel, rand = F.rand, X = F.monster, T = F.TINTE;
  var mit = F.mit, helm = F.siebmampfi, W = F.wuerfel, WI = F.wirbli, MU = F.mueffi, SM = F.schmolli, Z = F.zwergi, GZ = F.gartenzwerg, boe = F.boe;

  // ---------- Bausteine für dieses Buch ----------
  function an(zug, was, wie) { return [zug, was, wie || "d3"]; }                 // ein Gesicht für ein einzelnes Mal Antippen
  function all(saat, frei) { return F.weltall() + F.sternenfeld(80, saat, frei); }
  // Glas mit dem Würfel, obendrauf sitzt Müffi: Fuß des Glases bei (x, y); o: Angaben für den Würfel, m: für Müffi
  function paar(x, y, s, o, m, kl) { return g(F.saftglas(x, y, s, W(-2, 6, 0.98, mit({ augen: "gross", mund: "auf", arme: true, blick: [2, -8] }, o)), false, true) + MU(mit({ x: x, y: y - 88 * s, s: 0.52 * s, ohneMief: true }, m)), "", kl); }
  // Wort im Bild, mit dunklem Rand
  function wort(x, y, text, gr, dreh, kl) { return g(g(F.t(0, 0, text, gr, "#fff", 'stroke="' + T + '" stroke-width="' + n(gr / 6) + '" paint-order="stroke" stroke-linejoin="round"'), "", kl), "translate(" + x + " " + y + ") rotate(" + (dreh || 0) + ")"); }
  function frage(x, y, gr, kl) { return g(F.t(x, y, "?", gr, "#ffcf3d"), "", kl); }
  // Gestrichelte Bahn um (x, y): a waagrecht, b senkrecht
  function bahn(x, y, a, b, dreh, dick, f) { return g(e(0, 0, a, b, "none", rand(f || "#ffe9a8", dick || 2.2) + ' stroke-dasharray="8 8" stroke-linecap="round" opacity=".62"'), "translate(" + x + " " + y + ") rotate(" + (dreh || 0) + ")"); }
  // Was auf so einer Bahn fährt (wie in neptun.js): q = b durch a, w = wo es steht (Grad). Beim Antippen dreht sich die Bahn (kl), und was darauf fährt, bleibt aufrecht
  function umlauf(x, y, a, q, w, was, kl) {
    var gegen = kl.split("|").map(function (t) { return t ? t + " zurueck" : ""; }).join("|");
    return g(g(g(g(g(was, "rotate(" + -w + ") scale(1 " + (1 / q).toFixed(4) + ")"), "", gegen), "translate(" + a + " 0)"), "", kl), "translate(" + x + " " + y + ") scale(1 " + q + ") rotate(" + w + ")");
  }
  function brocken(liste) { return liste.map(function (q) { return F.eisfels(q[0], q[1], q[2], q[3], { dreh: q[4], kl: q[5] }); }).join(""); }
  function schild(x, y, text, b, f) { return r(x - b / 2, y - 13, b, 26, 8, f || "#262a63", rand("#fff", 2.4)) + F.t(x, y + 6, text, 17, "#fff"); }
  function pfeil(x1, y1, x2, y2, d) { var w = Math.atan2(y2 - y1, x2 - x1), a = d * 1.9; return l("M" + x1 + " " + y1 + " L" + x2 + " " + y2 + " M" + n(x2 - a * Math.cos(w - 0.6)) + " " + n(y2 - a * Math.sin(w - 0.6)) + " L" + x2 + " " + y2 + " L" + n(x2 - a * Math.cos(w + 0.6)) + " " + n(y2 - a * Math.sin(w + 0.6)), "#9beeff", d); }
  // Mampfi am Pluto ohne Egalisator: lang und dünn
  function lang(o) { return helm(mit({ sx: 0.8, sy: 1.56, schatten: false }, o)); }

  BUECHER.push({
    id: "pluto", teil: 9, ort: "pluto", farbe: "#f3d9b8", farbe2: "#8a4f33",
    hut: function () { return F.zwergenmuetzeBei(48, 76, 0.86, 0); },              // sitzt im Regal auf der 9: Er ist der neunte Teil, aber kein neunter Planet
    laute: { de: { wusch: "besenwusch" }, en: { whosh: "besenwusch" } },           // WUSCH ist hier der Besen
    titel: { de: ["Mamp-fi", "am Plu-to"], en: ["Mamp-fi", "on Plu-to"], ko: ["명왕성에 간", "맘피"] },
    bild: function () {
      return all(12, [[292, 78, 84]]) + F.fernsonne(52, 46, 0.8) + F.pluto(292, 78, 66, { hinten: true, dreh: -12 }) + F.plutoland(214, 5, { frei: [[210, 340]] }) +
        g(lang({ x: 92, y: 314, s: 0.6, augen: "gross", brauen: "hoch", mund: "o", blick: [9, 0], armL: [8, 88], armR: [192, 100] }), "", "a-schaukeln") + g(SM({ x: 258, y: 314, s: 1.02, zu: true, augen: "auf", brauen: "boese", mund: "schnute", blick: [-9, -2] }), "", "a-nein") +
        F.zwergenmuetzeBei(352, 306, 0.44, -24, "a-wackel") + GZ(168, 300, 0.46, { ding: "laterne", kl: "a-huepf2" });
    },
    woerter: [
      ["Schild", "sign", "팻말", function () { return l("M60 112 V60", "#8a5a34", 9) + r(14, 18, 92, 48, 7, "#d9a566", rand("#8a5a34", 4)) + F.t(60, 49, "ZU!", 25, "#7a2f2f"); }],
      ["Keks", "cook-ie", "과자", function () { return F.keks(60, 60, 2.3); }],
      ["Be-sen", "broom", "빗자루", function () { return F.besen(54, 48, 24, 0.94); }],
      ["Fens-ter", "win-dow", "창문", function () { return r(18, 16, 84, 84, 7, "#8a5a34") + r(25, 23, 70, 70, 4, "#ffe27a") + l("M60 23 V93 M25 58 H95", "#8a5a34", 6) + r(12, 98, 96, 10, 4, "#a9714a"); }],
      ["Herz", "heart", "하트", function () { return F.herzform(60, 64, 1.42, "#ff5d7e", "#d63a5e", 3); }],
      ["Müt-ze", "hat", "모자", function () { return F.zwergenmuetzeBei(56, 96, 0.94, 0); }]
    ],
    seiten: [
      // 3: alle Planeten abgehakt, und einer ist durchgestrichen
      { de: ["Mamp-fi macht Ha-kerl:", "Acht Pla-ne-ten! Fer-tig!", "A-ber wer ist denn der da?", "Er ist durch-ge-stri-chen!", "Das ist der Plu-to."],
        en: ["Mamp-fi makes ticks:", "Eight plan-ets! Done!", "But who is that one?", "It is crossed out!", "That is Plu-to."],
        ko: ["행성이 여덟 개예요.", "이제 다 가 봤어요!", "그런데 얘는 누구예요?", "가위표가 있어요!", "명왕성이에요."], ton: "achthaken|werdenn|plutobild",
        bild: function () {
          var h = r(74, 8, 252, 196, 8, "#e9dfc6") + r(78, 5, 244, 194, 6, "#fffdf6") + r(180, -2, 40, 16, 2, "#ffd98a", 'opacity=".9"'), ort = function (i) { return [118 + (i % 3) * 82, 44 + Math.floor(i / 3) * 61]; }, zahl = function (i) { return F.t(ort(i)[0] - 30, ort(i)[1] - 10, String(i + 1), 15, "#97582c"); };
          F.PLANETEN.forEach(function (a, i) { var q = ort(i); h += zahl(i) + F.planet(a, q[0], q[1], a === "saturn" ? 15 : 20) + F.haken(q[0] + 23, q[1] + 15, 0.95, "a-pop w" + (i + 1) + "||"); });
          return F.zentrale({ fenster: F.weltall(), fensterR: 10, fensterY: 130, ohnePult: true, ohneTisch: true }) + h + zahl(8) + g(F.pluto(282, 166, 19, { hinten: true }) + g(l("M255 145 Q284 164 309 186 M308 144 Q280 168 256 188", "#e5484d", 5), "", "|a-schreib|"), "", "|a-wackel v5|a-wachs") +
            nur(frage(222, 226, 40, "|a-pop|") + frage(250, 214, 28, "|a-pop v2|"), 2, "d3") + GZ(294, 314, 0.42, { ding: "laterne", spiegel: true, kl: "a-huepf2||a-wackel" }) +
            g(helm({ x: 58, y: 318, s: 0.68, augen: "gross", brauen: "hoch", mund: "o", blick: [8, -8], armL: [8, 150], armR: [196, 72], handR: l("M192 82 L206 36", "#37b24d", 11) + l("M206.500 35 L208 29", "#1f7a35", 6), schatten: false, mienen: [an(1, { augen: "froh", mund: "gross" }), an(3, { augen: "auf", brauen: "sorge", mund: "schief", blick: [8, -8] })] }), "", "a-huepf|a-guck|a-atmen") +
            g(X("dampfi", { x: 354, y: 318, s: 0.62, augen: "gross", brauen: "hoch", mund: "klein", blick: [-6, -8], armL: [-2, 84], armR: [186, 150], schatten: false, mienen: [an(1, { augen: "froh", mund: "gross" }), an(3, { augen: "auf", brauen: "sorge", mund: "auf", blick: [-6, -8] })] }), "", "a-lach||a-nick") +
            paar(250, 316, 0.48, { augen: "gross", mund: "o", blick: [2, -9] }, { augen: "gross", brauen: "hoch", mund: "o", blick: [3, -9], mienen: [an(1, { augen: "froh", mund: "gross" })] }, "a-huepf2 v1|a-guck v1|") + g(WI({ x: 126, y: 318, s: 0.5, augen: "auf", mund: "o", blick: [6, -8] }), "", "a-huepf2|a-dreh|");
        } },
      // 4: Landung bei jemandem, der nicht will
      { de: ["Die Ra-ke-te lan-det.", "Kei-ner winkt.", "Da ist nur ein Schild:", "„Zu! Bin be-lei-digt!“", "„Hal-lo?“ Es brummt."],
        en: ["The rock-et lands.", "No-bod-y waves.", "There is on-ly a sign:", "“Shut! I am sulk-ing!”", "“Hel-lo?” A grunt."],
        ko: ["로켓이 명왕성에 내려요.", "아무도 안 나와요.", "팻말만 하나 있어요.", "“문 닫음! 나 삐졌음!”", "“안녕?” *흥!"], ton: "zwergland|schildknall|hallohmpf",
        bild: function () {
          return all(11, [[70, 50, 40], [330, 64, 50]]) + F.fernsonne(66, 48, 1, "a-blitz||") + F.charon(336, 58, 34) + F.plutoland(206, 5) + GZ(216, 203, 0.32, { ding: "angel", kl: "a-guck|a-schreck v5|a-guck" }) +
            nur(F.qualm([[26, 256, 11], [44, 260, 13], [66, 261, 14], [86, 258, 12], [102, 254, 9]], "a-staub w6||"), 1, "d3") + ziel(nur(F.qualm([[52, 262, 8], [62, 268, 10], [73, 262, 8]], "a-funkel||"), 1, "d2") + F.reiserakete({ x: 62, y: 250, s: 0.42 }, { art: "dampfi", augen: "gross", mund: "o" }), 0, -250, "a-aufschweb||") +
            weg(g(lang({ x: 160, y: 312, s: 0.52, augen: "gross", brauen: "hoch", mund: "auf", blick: [8, 1], armL: [8, 84], armR: [192, 88], mienen: [an(2, { augen: "gross", brauen: "hoch", mund: "o", blick: [9, 4] })] }), "", "|a-guck|a-wackel") + F.egalisator({ x: 94, y: 318, s: 0.5, zahl: 1 }), 1, "d3") +
            weg(g(l("M250 300 V232", "#8a5a34", 7) + g(r(-52, -30, 104, 52, 6, "#d9a566", rand("#8a5a34", 3.4)) + F.t(0, -8, "ZU!", 21, "#7a2f2f") + F.t(0, 13, "BIN BELEIDIGT!", 12.6, "#4a2f1c"), "translate(250 232) rotate(-4)"), "", "|a-plopp|"), 1, "d3") +
            g(F.schmolliHinten({ x: 344, y: 312, s: 0.62 }), "", "||a-schreck v5") + weg(weg(wort(338, 178, "HMPF!", 23, -6, "||a-pop v8") + g(F.sprechblase(164, 112, 80, 38, 172, 178, F.t(204, 138, "Hallo?", 19, T)), "", "||a-blase"), 1, "d3"), 2, "d3");
        } },
      // 5: Schmolli schmollt
      { de: ["Das ist Schmol-li.", "Er ist sehr be-lei-digt:", "„Der Plu-to war ein Pla-net!", "Jetzt sa-gen al-le", "Zwerg=Pla-net! Wie fies!“"],
        en: ["This is Sulk-y.", "He is ver-y up-set:", "“Plu-to was a plan-et!", "Now they all say", "dwarf plan-et! Not fair!”"],
        ko: ["얘는 삐돌이예요.", "많이 삐졌어요.", "“명왕성은 행성이었어!", "이제 다들 꼬마 행성이래!", "*쳇!”"], ton: "umdrehschmoll|planetglanz|muetzenwurf",
        bild: function () {
          var ort = { x: 246, y: 314, s: 1.16 }, strich = l("M-48 -38 Q0 -2 48 34 M46 -40 Q0 2 -47 36", "#e5484d", 5.5);
          return all(17, [[90, 70, 80], [230, 44, 60]]) + F.charon(368, 104, 24) + F.plutoland(214, 9) +
            nur(F.schein(82, 76, 104, "#ffe27a", 0.7), 2, "d3") + g(g(r(-62, -52, 124, 104, 5, "#c98a14") + r(-54, -44, 108, 88, 3, "#1b2459") + F.pluto(0, -9, 29, { hinten: true }) + r(-46, 25, 92, 17, 4, "#ffcf3d") + F.t(0, 38.5, "9. PLANET", 14, "#5b3a00") + weg(g(strich, "", "||a-schreib"), 2, "d3") + nur(F.glanz(-40, -34, 13, "|a-blitz|") + F.glanz(38, 6, 9, "|a-blitz v5|"), 2, "d3"), "", "|a-wachs|a-wackel v8"), "translate(82 76) rotate(-6)") +
            GZ(136, 238, 0.36, { ding: "fernrohr", kl: "a-guck||a-schreck v5" }) +
            nur(g(F.schmolliHinten(ort), "", "a-drehweg"), 1, "d1") + weg(g(SM(mit(ort, { zu: true, mund: "schnute", augen: "auf", brauen: "boese", blick: [9, -4], mienen: [an(2, { augen: "stern", mund: "auf" }), an(3, { augen: "kneif", mund: "gross" })] })), "", "a-drehher||a-stampf"), 1, "d1") +
            g(helm({ x: 74, y: 318, s: 0.62, augen: "gross", brauen: "hoch", mund: "o", blick: [8, -5], armL: [8, 150], armR: [184, 104], schatten: false, mienen: [an(1, { augen: "auf", mund: "lach", blick: [8, -4] }), an(2, { augen: "gross", mund: "lach", blick: [2, -9] })] }), "", "a-wackel||a-schreck v5") +
            ziel(F.zwergenmuetzeBei(352, 304, 0.42, -26), -104, -166, "||a-einschlag v2") + weg(weg(g(F.sprechblase(252, 6, 104, 62, 256, 136, F.pluto(304, 44, 17, { hinten: true }) + F.zwergenmuetzeBei(304, 30, 0.24, 0) + l("M278 16 L332 60 M330 16 L278 60", "#e5484d", 6)), "", "||a-blase v5"), 1, "d3"), 2, "d3");
        } },
      // 6: Pizza, Donut, Keks
      { de: ["Die Er-de ist ei-ne Piz-za.", "Der Mond ist ein Do-nut.", "Der Plu-to ist ein Keks.", "HAPS! Weg ist er."],
        en: ["The Earth is a piz-za.", "The moon is a do-nut.", "Plu-to is a cook-ie.", "CHOMP! It is gone."],
        ko: ["지구가 피자라면", "달은 도넛이에요.", "명왕성은 과자예요.", "*꿀꺽! 없어졌어요."], ton: "pizzadonut|kekschen|kekshaps",
        bild: function () {
          var keks = function (x, y, kl) { return g(F.keks(x, y, 0.57), "", kl); };
          return all(23) + F.plutoland(200, 13, { frei: [[200, 300]] }) + g(SM({ x: 252, y: 212, s: 0.52, zu: true, augen: "gross", brauen: "hoch", mund: "gross", blick: [6, 5], mienen: [an(1, { augen: "auf", brauen: "boese", mund: "schnute", blick: [-8, 2] }), an(2, { augen: "gross", brauen: "hoch", mund: "o", blick: [-5, 7] })] }), "", "a-guck||a-schreck v5") +
            g(X("dampfi", { x: 152, y: 216, s: 0.52, augen: "auf", mund: "auf", blick: [-3, 3], armL: [-10, 118], armR: [192, 142], schatten: false, mienen: [an(2, { augen: "auf", mund: "lach", blick: [5, 6] }), an(3, { augen: "gross", brauen: "hoch", mund: "o", blick: [8, 4] })] }), "", "a-lach|a-nick|") +
            r(10, 224, 246, 15, 4, "#c58b52") + r(10, 235, 246, 5, 2, "#9a6a3a") + r(22, 238, 12, 72, 2, "#9a6a3a") + r(232, 238, 12, 72, 2, "#9a6a3a") + g(F.io(72, 164, 58, {}), "", "a-plopp||") + g(F.kringel(182, 208, 0.73), "", "a-plopp v8||") + '<circle cx="228" cy="212" r="11" fill="none" stroke="#fff" stroke-width="2.4" stroke-dasharray="5 4"/>' + nur(keks(228, 212, "|a-pop|"), 2, "d3") +
            schild(72, 258, "Erde", 58) + schild(168, 258, "Mond", 58) + g(schild(232, 258, "Pluto", 60, "#e5484d"), "", "|a-huepf2|") + GZ(122, 312, 0.42, { ding: "gabel", kl: "a-huepf2|a-guck|a-schreck v5" }) +
            g(helm({ x: 332, y: 318, s: 0.78, augen: "herz", mund: "gross", armL: [66, 158], armLvorn: true, biegL: [-30, 6], armR: [186, 150], schatten: false, mienen: [an(1, { augen: "gross", mund: "zunge", blick: [-9, -2] }), an(2, { augen: "herz", mund: "zunge" }), an(3, { augen: "froh", mund: "voll" }, "v8 d2")] }), "", "a-guck|a-atmen|a-schnauf v8") + weg(weg(weg(keks(320, 262), 1, "d3"), 2, "d3"), 3, "d3") + nur(ziel(keks(228, 212), 90, 42, "||a-verputzt"), 3, "d0") +
            nur(kruemel(318, 270), 3, "v5 d2") + nur(F.gedanke(270, 52, 74, 58, 256, 118, F.t(270, 66, "!", 40, "#e5484d")), 3, "v5 d2");
        } },
      // 7: Was ein Planet können muss
      { de: ["Klein sein ist er-laubt!", "Was muss ein Pla-net tun?", "Um die Son-ne flie-gen? Ja!", "Rund sein? Ja!", "Auf-räu-men? Oh."],
        en: ["Small is o-kay!", "What must a plan-et do?", "Fly a-round the sun? Yes!", "Be round? Yes!", "Ti-dy up? Oh."],
        ko: ["작아도 괜찮아요!", "행성은 뭘 해야 해요?", "해를 빙빙 돌아요? 네!", "동글동글해요? 네!", "청소를 해요? 어…"], ton: "regelrund|regelkugel|regelfalsch",
        bild: function () {
          var K = "#eaf6ef", nr = function (y, z) { return F.t(92, y + 9, z + ".", 24, "#ffcf3d"); };
          return all(29) + F.plutoland(212, 17) + F.tafel(72, 8, 176, 190, nr(38, 1) + nr(98, 2) + nr(158, 3) + e(156, 38, 36, 17, "none", rand(K, 2.6) + ' stroke-dasharray="6 5"') + F.weltsonne(156, 38, 8, 8) + umlauf(156, 38, 36, 0.4722, -24, F.pluto(0, 0, 8, { hinten: true }), "a-jahr||") + g(F.pluto(156, 98, 21, { hinten: true }), "", "|a-wirbel|") +
              g(F.besen(164, 150, 52, 0.52), "", "||a-schrubbt") + F.eisbrocken(134, 170, 0.9, 10) + F.eisbrocken(146, 174, 0.7, 60) + F.haken(222, 38, 1.5, "a-pop w8||") + weg(F.haken(222, 98, 1.5, "|a-pop v12|"), 1, "d3") + weg(weg(F.kreuz(222, 158, 1.7, "||a-pop v12"), 1, "d3"), 2, "d3")) +
            g(X("dampfi", { x: 50, y: 318, s: 0.62, augen: "auf", mund: "auf", blick: [6, -6], armL: [14, 150], armR: [192, 60], handR: l("M192 60 L226 -16", "#a8743f", 8), schatten: false, mienen: [an(3, { augen: "auf", brauen: "sorge", mund: "schief", blick: [6, -4] })] }), "", "a-lach|a-nick|") +
            brocken([[216, 300, 0.42, 3, 0, "||a-wackel"], [378, 298, 0.5, 7, 0, "||a-wackel v2"], [262, 312, 0.3, 5, 0, "||a-wackel v3"]]) + g(F.socke(236, 296, 70, 0.7), "", "||a-huepf2") + GZ(208, 222, 0.38, { ding: "besen", kl: "a-huepf2|a-huepf2|a-nein" }) +
            g(SM({ x: 318, y: 312, s: 0.86, zu: true, augen: "gross", brauen: "hoch", mund: "o", mienen: [an(1, { augen: "auf", mund: "lach", blick: [-9, -6] }), an(2, { augen: "froh", mund: "auf" })] }), "", "a-huepf|a-dreh|a-schreck v5") +
            g(helm({ x: 150, y: 318, s: 0.48, augen: "gross", brauen: "hoch", mund: "klein", blick: [7, -7], armL: [14, 150], armR: [186, 150], schatten: false, mienen: [an(1, { augen: "froh", mund: "gross" }), an(2, { augen: "froh", mund: "gross" })] }), "", "a-huepf2|a-huepf2|a-guck") +
            weg(weg(g(F.sprechblase(262, 62, 126, 66, 318, 150, F.besen(296, 82, 40, 0.44) + F.t(352, 108, "?!", 36, "#e5484d")), "", "||a-blase v12"), 1, "d3"), 2, "d3");
        } },
      // 8: Aufräumen im Weltall
      { de: ["Da hilft ein Be-sen.", "WUSCH! Das Eis fliegt", "nach links.", "Mamp-fi fliegt nach rechts.", "„He! Ich bin kein Eis!“"],
        en: ["A broom helps. WHOOSH!", "The ice flies to the left.", "Mamp-fi flies to the right.", "“Hey! I am not ice!”"],
        ko: ["빗자루로 쓸어요. *휙!", "얼음은 왼쪽으로 날아가요.", "맘피는 오른쪽으로 날아가요.", "“나는 얼음이 아니야!”"], ton: "besenwusch|eisfort|rueckstoss",
        bild: function () {
          var eis = [[44, 104, 0.5, 3, 108, 60], [100, 64, 0.62, 5, 86, 62], [116, 146, 0.42, 7, 82, 36], [30, 48, 0.34, 9, 112, 64], [160, 96, 0.36, 11, 54, 78]], wirft = { armL: [12, 100], armR: [198, 66], beine: "sprung", schatten: false };
          return all(37) + bahn(20, 470, 420, 330, 0, 2.6) + F.pluto(46, 296, 86, { dreh: -20, hinten: true }) + brocken([[222, 296, 0.34, 13], [164, 236, 0.26, 15]]) + g(SM({ x: 62, y: 222, s: 0.46, zu: true, augen: "auf", brauen: "hoch", mund: "klein", blick: [6, -7], mienen: [an(2, { augen: "gross", brauen: "hoch", mund: "o", blick: [-3, -9] }), an(3, { augen: "froh", mund: "auf" })] }), "", "a-guck||a-lach") +
            GZ(103, 232, 0.36, { ding: "schaufel", dreh: 40, kl: "a-huepf2|a-ducken|a-huepf2" }) +
            weg(eis.map(function (q, i) { return ziel(F.eisfels(q[0], q[1], q[2], q[3]), q[4], q[5], "|a-abstoss|"); }).join("") + boe([[196, 78, 40], [204, 110, 48], [196, 142, 36]], "#fff", 4, 0.6, "|a-sog|") + g(pfeil(150, 26, 60, 18, 7), "", "|a-blitz|") + g(pfeil(304, 272, 384, 290, 7), "", "||a-blitz") +
              ziel(g(F.besen(0, 0, 0, 1.15), "translate(218 156) rotate(64)") + helm(mit(wirft, { x: 292, y: 238, s: 0.82, dreh: 16, augen: "gross", brauen: "hoch", mund: "gross", mienen: [an(2, { augen: "gross", brauen: "hoch", mund: "o", blick: [-9, -2] })] })), -26, 2, "|a-abstoss lahm|a-trudelt"), 1, "d3") +
            nur(eis.map(function (q) { return F.eisfels(q[0] + q[4], q[1] + q[5], q[2], q[3]); }).join("") + helm(mit(wirft, { x: 288, y: 240, s: 0.82, augen: "auf", brauen: "boese", mund: "zaehne", armR: [186, 140], armL: [20, 112] })) + g(g(F.besen(0, 40, 0, 1.15), "", "a-kehrt"), "translate(228 152)"), 1, "d3") + nur(F.striche(170, 176, 58, 78, 5, 150, 250, "#fff", 5), 1, "v12 d1");
        } },
      // 9: Da wohnt wer
      { de: ["Mamp-fi isst das Eis auf.", "KNACK! Da geht", "ein Fens-ter auf.", "„He! Das ist mein Haus!“", "„Das war ich nicht!“"],
        en: ["Mamp-fi eats up the ice.", "CRACK! A win-dow o-pens.", "“Hey! That is my house!”", "“It was not me!”"],
        ko: ["맘피가 얼음을 먹어요.", "*딱! 창문이 열려요.", "“야! 여긴 우리 집이야!”", "“나 아니야!”"], ton: "eisknack|fensterchen|meinhaus",
        bild: function () {
          return all(43) + brocken([[34, 40, 0.42, 3], [372, 290, 0.5, 5], [30, 118, 0.3, 9]]) + abgebissen(F.eisfels(262, 172, 2.35, 7)) + weg(eishaus(), 1, "d3") + GZ(352, 268, 0.38, { ding: "laterne", kl: "a-guck|a-schreck v5|a-nein" }) +
            g(helm({ x: 100, y: 304, s: 0.88, dreh: 6, beine: "sprung", augen: "gross", brauen: "hoch", mund: "voll", blick: [8, -4], armL: [16, 96], armR: [184, 150], schatten: false, mienen: [an(1, { augen: "kneif", mund: "zaehne" }), an(2, { augen: "gross", brauen: "hoch", mund: "zaehne", blick: [8, -6] })] }), "", "a-ruck|a-schreck v5|a-nein") +
            F.eisbrocken(150, 252, 1.7, 10) + F.eisbrocken(174, 206, 1.1, 40) + F.eisbrocken(162, 284, 0.9, 60) + nur(F.striche(166, 236, 22, 46, 6, -60, 240, "#fff", 5, "a-blitz"), 1, "d2");
        } },
      // 10: Fünf Zwerge
      { de: ["Ü-ber-all woh-nen Zwer-ge!", "Mit Schmol-li sind es fünf.", "Mamp-fi zählt nach:", "„Nur fünf?", "Es sind doch sie-ben!“"],
        en: ["Dwarfs live ev-ery-where!", "With Sulk-y, that is five.", "Mamp-fi counts a-gain:", "“On-ly five?", "There should be sev-en!”"],
        ko: ["꼬마 행성이 여기저기 있어요!", "삐돌이까지 모두 다섯이에요.", "맘피가 다시 세어 봐요.", "“다섯뿐이야?", "일곱 난쟁이잖아!”"], ton: "zwergeplopp|zwergezaehl|nurfuenf", musik: "zwerge",
        bild: function () {
          var reihe = [["ceres", 42, 0.5, "Ceres"], ["haumea", 122, 0.48, "Haumea"], ["schmolli", 204, 0.5, "Schmolli"], ["makemake", 282, 0.5, "Makemake"], ["eris", 358, 0.5, "Eris"]], muetze = function (x, y, leer) { return leer ? g(l("M50 76 Q58 28 98 -10 Q124 -32 152 -12 Q130 -12 128 8 Q142 40 150 76 Q100 58 50 76 Z", "#8a93b8", 9, 'stroke-dasharray="16 14"'), "translate(" + x + " " + y + ") scale(.2) translate(-100 -76)") : F.zwergenmuetzeBei(x, y, 0.2, 0); };
          return all(53, [[304, 46, 30], [98, 62, 90]]) + F.fernsonne(296, 46, 0.7) + F.plutoland(196, 21) + GZ(306, 186, 0.32, { ding: "fernrohr", kl: "a-huepf2|a-huepf2|a-guck" }) +
            g(helm({ x: 200, y: 226, s: 0.62, augen: "gross", brauen: "hoch", mund: "auf", blick: [0, 7], armL: [6, 110], armR: [194, 110], schatten: false, mienen: [an(1, { augen: "stern", mund: "gross" }), an(2, { augen: "auf", mund: "auf", blick: [0, 8] })] }), "", "a-huepf|a-guck|a-schreck") +
            reihe.map(function (q, i) {
              var o = { x: q[1], y: 292, s: q[2] }, f = q[0] === "schmolli" ? SM(mit(o, { zu: true, augen: "auf", mund: "klein", blick: [0, -6], mienen: [an(1, { augen: "gross", brauen: "hoch", mund: "o" })] })) : q[0] === "haumea" ? g(Z("haumea", mit(o, { augen: "wirr", mund: "zunge" })), "", "a-pirouette||") : Z(q[0], mit(o, { mund: i % 2 ? "auf" : "lach", mienen: [an(3, { augen: "auf", brauen: "hoch", mund: "o", blick: [0, -6] })] }));
              return g(f, "", (q[0] === "schmolli" ? "a-schreck" : q[0] === "haumea" ? "" : "a-plopp " + ["", "", "", "v3", "v5"][i]) + "|a-huepf einmal w" + (i * 2 + 1) + "|a-wackel") + weg(F.t(q[1], 312, q[3], 15.5, "#fff", 'stroke="#5a2f1c" stroke-width="4" paint-order="stroke" stroke-linejoin="round"'), 2, "d4") + nur(g(k(q[1], 304, 13, "#262a63", rand("#fff", 2.6)) + F.t(q[1], 311, String(i + 1), 19, "#fff"), "", "|a-pop w" + (i * 2 + 1) + "|"), 2, "d4");
            }).join("") + weg(weg(g(F.gedanke(100, 62, 162, 96, 172, 124, [[56, 52], [86, 52], [116, 52], [146, 52], [71, 84], [102, 84, 1], [133, 84, 1]].map(function (q) { return muetze(q[0], q[1], q[2]); }).join("")), "", "||a-blase"), 1, "d3"), 2, "d4");
        } },
      // 11: Wer aufräumt, ist allein
      { de: ["Die Ve-nus räumt auf.", "Da ist sie ganz al-lein.", "Schmol-li hat Nach-barn!", "„Nie mehr auf-räu-men!“", "„Nur im All, Mamp-fi!“"],
        en: ["Ve-nus has ti-died up.", "Now it is all a-lone.", "Sulk-y has neigh-bours!", "“No more ti-dy-ing up!”", "“On-ly in space, Mamp-fi!”"],
        ko: ["금성은 청소를 다 했어요.", "그래서 혼자예요.", "삐돌이는 이웃이 많아요!", "“이제 청소 안 할래!”", "“우주에서만이야, 맘피!”"], ton: "venusfegt|nachbarn|niemehr",
        bild: function () {
          var winkt = { armL: [0, 90], armR: [200, 90], mund: "auf" };
          return all(59, [[70, 58, 60]]) + bahn(-70, 170, 208, 172, 0, 3) + nur(brocken([[146, 60, 0.3, 3, 0, "a-verweht"], [128, 116, 0.36, 5, 0, "a-verweht v2"], [16, 28, 0.26, 7, 0, "a-verweht v3"], [124, 22, 0.24, 9, 0, "a-verweht v1"]]), 1, "d1") + g(F.planet("venus", 68, 56, 38), "", "a-schnauf||") + g(F.besen(18, 104, 24, 0.56), "", "a-schrubbt||") +
            bahn(280, 450, 360, 350, 0, 3) + brocken([[196, 40, 0.4, 3], [228, 264, 0.36, 5], [184, 154, 0.32, 9], [296, 206, 0.34, 11]]) + F.pluto(298, 116, 46, { hinten: true }) + g(F.wimpel(206, 12, 396, 10, 16, 10), "", "|a-flatter|") +
            g(Z("ceres", mit(winkt, { x: 222, y: 122, s: 0.42 })), "", "|a-huepf|") + g(Z("haumea", mit(winkt, { x: 364, y: 116, s: 0.38 })), "", "|a-huepf2|") + g(Z("makemake", mit(winkt, { x: 238, y: 214, s: 0.42 })), "", "|a-huepf2|") + g(Z("eris", mit(winkt, { x: 352, y: 214, s: 0.42 })), "", "|a-huepf|") +
            g(SM({ x: 298, y: 98, s: 0.42, zu: true, augen: "froh", mund: "auf", mienen: [an(1, { augen: "auf", brauen: "hoch", mund: "klein", blick: [-9, 0] })] }), "", "a-guck|a-dreh|a-lach") + GZ(196, 316, 0.42, { ding: "besen", kl: "a-guck|a-huepf|a-nein" }) +
            ziel(F.besen(26, 244, -58, 0.56), 76, 24, "||a-wurf") + g(helm({ x: 104, y: 318, s: 0.62, augen: "froh", mund: "gross", armL: [-6, 80], armR: [206, 70], schatten: false, mienen: [an(1, { augen: "auf", brauen: "sorge", mund: "schief", blick: [-6, -9] })] }), "", "a-guck|a-huepf|a-huepf") +
            g(X("dampfi", { x: 292, y: 318, s: 0.54, augen: "auf", brauen: "hoch", mund: "schief", blick: [-7, 0], armL: [18, 150], armR: [186, 64], schatten: false, mienen: [an(1, { augen: "auf", mund: "klein", blick: [-8, -9] }), an(2, { augen: "froh", mund: "gross" })] }), "", "|a-lach|a-nein v5");
        } },
      // 12: Auch die Sonne ist ein Zwerg
      { de: ["„Zwerg klingt so klein!“", "Damp-fi zoomt hin-aus.", "Das ist die Milch-stra-ße.", "Der Punkt? Un-se-re Son-ne!", "Die ist auch ein Zwerg!"],
        en: ["“Dwarf sounds so small!”", "Puff-y zooms out.", "The Milk-y Way!", "The dot? Our sun!", "It is a dwarf too!"],
        ko: ["“꼬마라니! 너무 작잖아!”", "모락이가 멀리멀리 보여 줘요.", "저게 은하수예요.", "이 점이 우리 해예요.", "해도 꼬마 별이에요!"], ton: "zoomhinaus|milchstrasse|sonnenzwerg", musik: "karte", ort: "milchstrasse",
        bild: function () {
          return F.zentrale({ fenster: F.weltall(), fensterR: 10, fensterY: -40, ohnePult: true, strahl: 0.55 }) + g(F.galaxie({ x: 200, y: 112, b: 188, flach: 0.52, still: true, kl: "|a-galdreh|" }), "", "a-heranzoom||") + nur(sonnensystem(), 1, "d2") +
            weg(weg(g(k(262, 152, 3.6, "#ffcf3d", rand("#fff", 1.6)), "", "||a-blitz") + g(l("M262 152 L294 132", "#fff", 2.4), "", "||a-schreib") + g(k(326, 112, 38, "#111a44", rand("#fff", 3.4)) + F.weltsonne(326, 122, 19, 9.5) + g(F.zwergenmuetzeBei(326, 104, 0.34, 0), "", "||a-hutdrauf"), "", "||a-klatsch v2"), 1, "d3"), 2, "d3") +
            GZ(120, 316, 0.4, { ding: "fernrohr", kl: "a-guck|a-huepf2|a-huepf" }) + g(helm({ x: 66, y: 318, s: 0.66, augen: "gross", brauen: "hoch", mund: "o", blick: [6, -9], armL: [10, 150], armR: [186, 110], schatten: false, mienen: [an(2, { augen: "stern", mund: "auf" })] }), "", "a-guck|a-atmen|a-schreck v8") +
            g(SM({ x: 196, y: 312, s: 0.64, zu: true, augen: "stern", mund: "auf", mienen: [an(1, { augen: "auf", brauen: "sorge", mund: "schnute", blick: [0, -8] }), an(2, { augen: "gross", brauen: "hoch", mund: "o", blick: [0, -9] })] }), "", "a-nein||a-huepf v8") +
            g(X("dampfi", { x: 330, y: 318, s: 0.62, augen: "auf", mund: "auf", blick: [-6, -5], armL: [-4, 90], armR: [190, 146], schatten: false, mienen: [an(3, { augen: "froh", mund: "gross" })] }), "", "a-klopf|a-nick|a-lach");
        } },
      // 13: Das Herz
      { de: ["Schmol-li öff-net die Ar-me.", "Ein Herz! Der Plu-to auch!", "Plu-tos Mond sieht es nie.", "Mamp-fi holt den Spie-gel:", "„Da! Schau!“"],
        en: ["Sulk-y o-pens his arms.", "A heart! Just like Plu-to!", "Its moon nev-er sees it.", "Mamp-fi gets the mir-ror:", "“There! Look!”"],
        ko: ["삐돌이가 팔을 벌려요.", "하트예요! 명왕성에도 있어요!", "명왕성 달은 하트를 못 봐요.", "맘피가 거울을 들어요.", "“자, 봐!”"], ton: "armeauf|plutoherz|spiegelmond",
        bild: function () {
          var ort = { x: 112, y: 312, s: 0.76 };
          return all(67, [[140, 110, 110], [340, 60, 50]]) + g(F.schein(140, 112, 130, "#ffb9c9", 0.35), "", "|a-atmen|") + nur(F.pluto(140, 112, 98, { hinten: true }), 1, "d3") + nur(g(F.pluto(140, 112, 98, { hinten: true }), "", "|a-drehweg|"), 2, "d1") + weg(weg(g(F.pluto(140, 112, 98, { klHerz: "|a-herzschlag v12|" }), "", "|a-drehher|"), 1, "d3"), 2, "d1") + g(F.charon(344, 54, 36), "", "||a-huepf v12") + F.plutoland(262, 25, { flach: true }) +
            nur(g(SM(mit(ort, { zu: true, augen: "froh", mund: "klein" })), "", "a-zitter"), 1, "d0") + weg(g(SM(mit(ort, { augen: "froh", mund: "auf", armL: [-14, 92], armR: [214, 92], klHerz: "a-herzschlag v5||" })), "", "a-huepf v5|a-lach|a-lach"), 1, "d0") +
            GZ(202, 312, 0.42, { ding: "herz", kl: "a-huepf2|a-huepf2|a-huepf2" }) + g(helm({ x: 318, y: 318, s: 0.62, augen: "froh", mund: "gross", armL: [-4, 60], armR: [186, 140], schatten: false, mienen: [an(1, { augen: "gross", brauen: "hoch", mund: "o", blick: [-9, 0] }), an(2, { augen: "stern", mund: "auf" })] }), "", "a-schreck v5|a-guck|a-lach") +
            weg(weg(g(l("M258 220 L262 236", "#6f8496", 7) + F.rueckspiegel(244, 190, 32, F.herzform(0, 0, 0.72, "#fffbf0", "#c79f77", 3)), "", "||a-hochhalt"), 1, "d3"), 2, "d3") + weg(weg(g(l("M282 164 Q312 140 326 106", "#ffcf3d", 4, 'stroke-dasharray="1 9"'), "", "||a-schreib v5"), 1, "d3"), 2, "d3") +
            F.herz(214, 60, 0.8, "|a-steig|a-steig") + F.herz(30, 44, 0.5, "a-steig||") + F.herz(236, 118, 0.5, "|a-steig v2|a-steig v2") + nur(F.herz(70, 140, 0.9, "a-steig v5") + F.herz(152, 150, 0.7, "a-steig v8"), 1, "d3");
        } },
      // 14: Sieben Zwerge
      { de: ["Schmol-li trägt die Müt-ze.", "Das sind fünf Zwer-ge.", "Und Schla-fi? Sechs!", "Und der sieb-te?", "Hast du ihn ge-se-hen?"],
        en: ["Sulk-y puts on the hat.", "That makes five dwarfs.", "And Snooz-y? Six!", "And the sev-enth?", "Did you see him?"],
        ko: ["삐돌이가 모자를 써요.", "모두 다섯이에요.", "쿨쿨이는? 여섯!", "일곱 번째 난쟁이는?", "혹시 봤어요?"], ton: "muetzeauf|schlafisechs|siebter", musik: "zwergenfest",
        bild: function () {
          var zahl = function (x, z, kl) { return g(k(x, 308, 10, "#262a63", rand("#fff", 2.4)) + F.t(x, 313.2, z, 14.5, "#fff"), "", kl); }, reihe = [["ceres", 74, 0.44], ["haumea", 136, 0.42], ["schmolli", 200, 0.46], ["makemake", 262, 0.44], ["eris", 319, 0.44]];
          return all(71, [[210, 54, 60]]) + g(F.galaxie({ x: 0, y: 0, b: 150, flach: 0.3, still: true }), "translate(210 54) rotate(-14)") + F.plutoland(204, 29) + g(F.wimpel(-6, 122, 406, 116, 18, 15), "", "a-flatter||a-flatter") +
            g(WI({ x: 366, y: 240, s: 0.42, augen: "froh", mund: "auf" }), "", "a-huepf2||a-dreh") + g(helm({ x: 122, y: 244, s: 0.6, augen: "froh", mund: "gross", armL: [4, 74], armR: [196, 74], schatten: false }), "", "a-huepf|a-guck|a-huepf") + g(X("dampfi", { x: 226, y: 244, s: 0.54, augen: "froh", mund: "gross", armL: [4, 84], armR: [196, 84], schatten: false }), "", "a-huepf2|a-lach|a-huepf2") + paar(302, 244, 0.46, { augen: "froh", mund: "auf" }, { augen: "froh", mund: "auf" }, "a-lach||a-huepf2") +
            reihe.map(function (q, i) {
              var o = { x: q[1], y: 312, s: q[2], mund: "auf", mienen: [an(3, { augen: "auf", brauen: "hoch", mund: "o", blick: [-8, 0] })] };
              return g(q[0] === "schmolli" ? SM(mit(o, { augen: "froh", armL: [-4, 90], armR: [204, 90], kopf: g(F.zwergenmuetze(), "", "a-hutdrauf||") })) : Z(q[0], o), "", (i === 2 ? "a-huepf v8" : "a-lach v" + [1, 2, 0, 3, 5][i]) + "|a-guck|a-guck") + zahl(q[1], String(i + 1), "a-pop w" + (i + 3) + "||");
            }).join("") + g(X("schlafi", { x: 368, y: 312, s: 0.46, augen: "halb", mund: "o", schatten: false, mienen: [an(1, { augen: "zu", mund: "klein" }), an(2, { augen: "gross", brauen: "hoch", mund: "o", blick: [-6, 0] }), an(3, { augen: "halb", mund: "o", blick: [-8, 0] })] }), "", "a-atmen|a-schreck v5|a-guck") + weg(zahl(368, "6", "|a-pop v12|"), 1, "d3") +
            GZ(20, 314, 0.56, { ding: "laterne", spiegel: true, kl: "||a-huepf" }) + weg(g(k(20, 236, 12, "#e5484d", rand("#fff", 2.6)) + F.t(20, 242.4, "?", 18, "#fff"), "", "|a-wackel|"), 3, "d3") + nur(g(k(20, 234, 14, "#37b24d", rand("#fff", 2.6)) + F.t(20, 241.2, "7", 20, "#fff"), "", "||a-pop"), 3, "d3") + nur(F.konfetti(3, 11), 3, "d4");
        } }
    ],
    raetsel: [
      { seite: 3, de: ["Wa-rum ist Schmol-li be-lei-digt?", "Al-le sa-gen Zwerg.", "Er hat Hun-ger.", "Er ist mü-de."], en: ["Why is Sulk-y up-set?", "They all say dwarf.", "He is hun-gry.", "He is tired."], ko: ["삐돌이는 왜 삐졌어요?", "꼬마 행성이라고 해서", "배가 고파서", "너무 졸려서"] },
      { seite: 4, de: ["Was wird zum Plu-to?", "ein Keks", "ei-ne Piz-za", "ein Do-nut"], en: ["Which snack is Plu-to?", "a cook-ie", "a piz-za", "a do-nut"], ko: ["명왕성은 무슨 간식이에요?", "과자", "피자", "도넛"] },
      { seite: 11, de: ["Was hat Schmol-li ver-steckt?", "ein Herz", "ei-nen Keks", "ei-nen Be-sen"], en: ["What did Sulk-y hide?", "a heart", "a cook-ie", "a broom"], ko: ["삐돌이는 뭘 숨겼어요?", "하트", "과자", "빗자루"] }
    ],
    malen: { de: "Er-fin-de ei-nen Zwerg=Pla-ne-ten! Wer wohnt dort?", en: "In-vent a dwarf plan-et! Who lives there?", ko: "꼬마 행성을 만들어 봐요! 누가 살아요?" }
  });

  // ---------- Größere Teile einzelner Bilder ----------
  // Seite 6: Brösel um Mampfis Mund
  function kruemel(x, y) { return [[-26, -8, 3], [-14, 14, 2.4], [2, 20, 3.4], [18, 10, 2.6], [30, -6, 3], [-32, 10, 2.2], [10, 30, 2.4], [-8, 32, 3]].map(function (q, i) { return k(x + q[0], y + q[1], q[2], i % 3 ? "#dca35f" : "#6b4423"); }).join(""); }
  // Seite 9: dem Eisbrocken fehlt links ein Stück
  function abgebissen(was) { var c = F.id("a"); return '<clipPath id="' + c + '"><path clip-rule="evenodd" d="M0 0 H400 V320 H0 Z M130 188 Q178 178 186 198 Q206 198 204 218 Q216 232 200 244 Q196 262 176 256 Q160 268 130 258 Z"/></clipPath><g clip-path="url(#' + c + ')">' + was + "</g>"; }
  // Seite 9: Makemakes Haus in einem Eisbrocken. Beim zweiten Antippen geht das große Fenster auf, und er schaut heraus
  function eishaus() {
    var c = F.id("f"), scheibe = function (x, y, b, h) { return r(x - b / 2, y - h / 2, b, h, 3, "#ffe27a") + l("M" + x + " " + (y - h / 2) + " v" + h + " M" + (x - b / 2) + " " + y + " h" + b, "#8a5a34", 3); };
    var laden = function (x, seite) { return g(g(r(seite < 0 ? 0 : -29, -25, 29, 50, 3, "#e5484d") + l(seite < 0 ? "M6 -14 H23 M6 0 H23 M6 14 H23" : "M-23 -14 H-6 M-23 0 H-6 M-23 14 H-6", "#b8343a", 3), "", "|a-laden" + (seite < 0 ? "L" : "R") + "|"), "translate(" + x + " 128)"); };
    return r(212, 34, 22, 50, 3, "#b8543c") + r(207, 28, 32, 10, 3, "#8e3d2a") + g(F.qualm([[226, 14, 9], [240, 2, 11]]), "", "|a-steig|") + r(203, 99, 66, 58, 5, "#8a5a34") + r(207, 103, 58, 50, 3, "#2b3f7a") +
      '<clipPath id="' + c + '">' + r(180, 40, 120, 114, 0, "#000") + '</clipPath><g clip-path="url(#' + c + ')">' + g(Z("makemake", { x: 236, y: 169, s: 0.42, augen: "auf", brauen: "boese", mund: "auf", blick: [-7, 2], armL: [-6, 92], armR: [196, 120], mienen: [an(3, { augen: "auf", brauen: "boese", mund: "gross", blick: [-7, 2] })] }), "", "|a-fensterguck|a-nein") + "</g>" + r(203, 151, 66, 9, 3, "#a9714a") +
      nur(g(laden(207, -1) + laden(265, 1)), 2, "d2") + r(291, 129, 42, 42, 5, "#8a5a34") + scheibe(312, 150, 34, 34) + r(276, 206, 38, 62, 18, "#8a5a34") + r(281, 211, 28, 57, 14, "#e5484d") + k(303, 242, 3, "#ffcf3d") + k(326, 214, 5, "#ffcf3d", rand("#8a5a34", 2));
  }
  // Seite 12: das Sonnensystem, das beim Hinauszoomen zu einem Punkt wird, dort, wo in der Milchstraße unsere Sonne ist
  function sonnensystem() {
    var h = "", f = ["#b7aaa1", "#efc073", "#56b3ee", "#e0704c", "#efd2aa", "#ecca86", "#9bdde3", "#4a70dd"], w = [20, 130, 250, 330, 70, 200, 300, 160];
    [22, 34, 46, 58, 82, 106, 128, 150].forEach(function (R, i) { var a = w[i] * Math.PI / 180; h += e(262, 122, R, R * 0.52, "none", rand("#8ff0ff", 1.6) + ' opacity=".7"') + k(262 + Math.cos(a) * R, 122 + Math.sin(a) * R * 0.52, [2.4, 3.4, 3.6, 2.8, 8, 7, 5, 5][i], f[i]); });
    return g(F.schein(262, 122, 34, "#ffd25c", 0.9) + h + k(262, 122, 9, "#ffcf3d"), "", "a-zumpunkt||");
  }
})(FIGUREN);
