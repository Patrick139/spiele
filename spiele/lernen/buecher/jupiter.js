// jupiter.js — Buch „Mampfi am Jupiter“ (Weltraum, Teil 5). Der erste Planet, auf dem alles schwerer ist als auf der Erde. Aufbau eines Buchs: siehe buch.js.
// Jedes Bild hat drei Bewegungen, eine je Antippen, in der Reihenfolge des Textes; dazu drei Geräusche. Wolken, Wirbli, Sturm, Ballon, Korb, Juno, Matschbälle, Io und die platten Figuren stehen in jupiterland.js.
// Auf Seite 3 läuft die Musik der Sternenkarte, auf Seite 10 und 11 eine eigene (musik.js).
//
// Was davon stimmt und was erfunden ist:
//   Seite 3   Die Streifen sind Wolken; der Wind treibt sie rund um den Planeten, in benachbarten Streifen in entgegengesetzte Richtungen.
//   Seite 4   Der Jupiter hat keinen festen Boden (NASA). Am 7. Dezember 1995 fiel die Sonde Galileo am Fallschirm hinein und funkte 58 Minuten lang. Solange man fällt, spürt man
//             das eigene Gewicht nicht: Alles schwebt, und die Waage zeigt 0.
//   Seite 5   Jupiters Luft besteht vor allem aus Wasserstoff, dem leichtesten Gas. Ein Ballon mit Helium würde dort sinken, nur heiße Luft trägt.
//   Seite 6   Oben in den Wolken wiegt alles 2,4-mal so viel wie auf der Erde (NASA, Jupiter Fact Sheet): aus 20 Kilo werden 47. Man merkt es erst, wenn einen etwas hält. Wer liegt oder
//             steht, wird platt gedrückt, wer hängt, wird lang gezogen (deshalb hat Schlafi so lange Arme). Wie Palatschinken schaut dort aber niemand aus.
//   Seite 7   Ein Tag dauert nicht ganz zehn Stunden. In der Nacht sieht man die vier großen Monde; der bunte ist Io (Seite 14).
//   Seite 8   Die oberen Wolken sind aus Ammoniak und stechen in der Nase. Zum Essen sind sie nicht.
//   Seite 10  Das rote Auge ist ein Wirbelsturm, mindestens 190 Jahre alt (Sánchez-Lavega und andere, 2024) und noch immer etwas breiter als die Erde. Er schrumpft: 1879 war er 39.000 Kilometer
//             breit, heute sind es rund 14.000. Im Bild ist er im Vergleich zur Erde etwas zu groß.
//   Seite 11  Warum er schrumpft, ist nicht sicher. In Rechnungen am Computer wächst er, wenn er kleine Stürme schluckt (Keaveney, Lackmann und Dowling, Icarus 2024); vielleicht bekommt er
//             zu wenige davon. Er hat also wirklich so etwas wie Hunger.
//   Seite 12  In den Gewittern entstehen sehr wahrscheinlich Matschbälle aus Wasser und Ammoniak, weich wie Schneematsch, mit einer Kruste aus Eis. Dafür sprechen Messungen der Sonde Juno.
//   Seite 13  Vom Jupiter kommt man nur mit fast 60 Kilometern in der Sekunde weg. Das schafft kein Rülpser.
//   Seite 14  Auf Io gibt es hunderte Vulkane, mehr als irgendwo sonst im Sonnensystem. Schwefel färbt ihn gelb, rot und schwarz; mit einer Pizza vergleicht ihn auch die NASA.
//
// Der Bogen zu den anderen Teilen: Das rote Auge hat in Teil 2 schon einmal zurückgeblinzelt. Schlafi war in Teil 3 das Trampolin und in Teil 4 der Schlitten, hier ist er der Ballon.
// Blinki ist daheim am Mond und winkt auf Seite 3 durchs Fenster. Der Pizza-Mond ist schon auf Seite 7 am Himmel zu sehen.
// Zum Entdecken: die Sonde Juno (Klasse juno). Sie kreist seit 2016 um den Jupiter; drei Figuren aus Metall fahren wirklich mit. Am 30. Dezember 2023 kam sie auch an Io ganz nah vorbei.

(function (F) {
  "use strict";
  var e = F.e, k = F.k, r = F.r, p = F.p, l = F.l, g = F.g, n = F.n, nur = F.nur, weg = F.weg, statt = F.statt, rand = F.rand, X = F.monster, T = F.TINTE, A = F.ARTEN;
  var mit = F.mit, helm = F.siebmampfi, rakete = F.reiserakete, handstand = F.handstand, W = F.wuerfel, WI = F.wirbli, JU = F.juno, bank = F.wolkenbank, setze = F.setze;

  // ---------- Bausteine für dieses Buch ----------
  function glas(x, y, s, o, sonst) { return F.saftglas(x, y, s, W(-2, 6, 0.98, mit({ augen: "gross", mund: "auf", arme: true, blick: [2, -8] }, o)), false, true) + (sonst || ""); }
  // Himmel über den Wolken: Stimmung und Bänke dahinter; Liste [y, Farbe, saat, Größe]
  function himmel(stimmung, baenke, streifen) { return F.verlauf(stimmung) + F.windstreifen(streifen || [[52, 13, "#ffe0c0", 0.2], [104, 18, "#ffe0c0", 0.16]]) + baenke.map(function (q) { return bank(q[0], q[1], q[2], q[3]); }).join(""); }
  function frage(x, y, gr, kl) { return g(F.t(x, y, "?", gr, "#ffcf3d", 'stroke="#2b2233" stroke-width="5" paint-order="stroke"'), "", kl); }
  // Papier vom Zuckerl: zwei gedrehte Enden links und rechts einer Kugel mit Halbmesser R
  function papier(x, y, R, kl) {
    var s = R / 50, ende = function (sp) { return g(p("M46 -10 L92 -40 Q84 -20 98 0 Q84 20 92 40 L46 10 Z", "#ff8fc4") + p("M46 -4 L94 -18 Q90 -8 98 0 Q90 8 94 18 L46 4 Z", "#ffc9e2") + l("M60 -17 L84 -30 M60 17 L84 30", "#fff", 3.5) + r(42, -13, 9, 26, 4.5, "#e5569a"), "scale(" + sp + " 1)"); };
    return g(g(ende(1) + ende(-1), "", kl), "translate(" + x + " " + y + ") scale(" + s + ")");
  }
  function teller(x, y, b, f) { return e(x, y + 3, b, b * 0.2, "#c9d3de") + e(x, y, b, b * 0.2, f || "#fff") + e(x, y - 0.5, b * 0.66, b * 0.12, "#e8eef4"); }
  function egal(x, y, s) { return F.egalisator({ x: x, y: y, s: s, an: true, zahl: 20 }); }

  // Nudelringe um einen Wirbel; vorn: nur die vordere Hälfte jedes Rings
  function nudelringe(vorn) { return [[-4, 44, 10], [-24, 56, 12], [-46, 66, 13], [-104, 62, 12], [-126, 48, 10]].map(function (q, i) { var sp = i % 2 ? 1 : -1; return F.nudel("M" + -q[1] + " " + (q[0] + sp * 4) + " A" + q[1] + " " + q[2] + " 0 0 " + (vorn ? 0 : 1) + " " + q[1] + " " + (q[0] - sp * 4), 7); }).join(""); }

  BUECHER.push({
    id: "jupiter", teil: 5, ort: "jupiter", farbe: "#efd0a0", farbe2: "#97582c",
    titel: { de: ["Mamp-fi", "am Ju-pi-ter"], en: ["Mamp-fi", "on Ju-pi-ter"], ko: ["목성에 간", "맘피"] },
    bild: function () {
      return himmel("abend", [[150, "tief", 3, 1]]) + F.sturm({ x: 300, y: 118, s: 0.52, blick: [-20, 12] }) + JU(356, 30, 0.5, { dreh: 12 }) + bank(206, "rot", 11, 1.1) + bank(250, "orange", 6, 1.2) +
        F.ballonfahrt({ x: 128, y: 236, s: 0.8, wer: helm({ x: 4, y: 44, s: 0.6, augen: "herz", mund: "zunge", armL: [10, 70], armR: [206, 96], schatten: false }), kl: "a-schaukel" }) + bank(288, "creme", 17, 1.25) + g(WI({ x: 288, y: 306, s: 0.76, augen: "gross", mund: "lach", blick: [-7, -3] }), "", "a-huepf");
    },
    woerter: [
      ["Zu-ckerl", "sweet", "사탕", function () { return papier(60, 62, 31) + F.planet("jupiter", 60, 62, 31, { ohneFleck: true, dreh: -14 }); }],
      ["Bal-lon", "bal-loon", "풍선", function () { return g(F.muetzenballon("", 1.35), "translate(56 104) scale(.29)"); }],
      ["Pa-lat-schin-ke", "pan-cake", "부침개", function () { return teller(60, 92, 54) + [[84, 0], [75, 4], [66, -2]].map(function (q) { return e(60 + q[1], q[0] + 4, 43, 11, "#c98436") + e(60 + q[1], q[0], 43, 11, "#f2c06a"); }).join("") + p("M34 62 Q44 52 60 56 Q80 52 84 64 Q80 72 74 70 Q72 82 66 74 Q56 74 48 71 Q40 74 34 62 Z", "#f08a2c") + k(56, 62, 2.4, "#ffc070") + k(70, 64, 2, "#ffc070") + F.dampf(60, 44, 0.32); }],
      ["Sturm", "storm", "폭풍", function () { return F.sturm({ x: 60, y: 62, s: 0.29 }); }],
      ["Matsch-ball", "mush-ball", "슬러시 공", function () { return l("M20 10 V20 M60 8 V24 M100 12 V20", "#8fc3c1", 5) + F.matschball(60, 72, 1.75, "", true) + F.matschball(20, 44, 0.6) + F.matschball(100, 42, 0.52); }],
      ["Piz-za", "piz-za", "피자", function () { return F.io(60, 60, 50); }]
    ],
    seiten: [
      // 3: das Zuckerl
      { de: ["Mamp-fi sieht ein Zu-ckerl.", "Es ist rie-sen-groß!", "Es hat brau-ne Strei-fen.", "Damp-fi lacht: „Das ist", "der Ju-pi-ter!“"],
        en: ["Mamp-fi sees a sweet.", "It is huge!", "It has brown stripes.", "Puff-y laughs, “That is", "Ju-pi-ter!”"],
        ko: ["맘피가 사탕을 봤어요.", "사탕이 엄청 커요!", "갈색 줄무늬도 있어요.", "모락이가 웃어요.", "“저건 목성이야!”"], ton: "mmm|naeherkommt|gelaechter", musik: "karte",
        bild: function () {
          var mond = F.weltall() + F.sternenfeld(110, 5) + F.mond(200, 186, 27) + X("blinki", { x: 196, y: 164, s: 0.16, augen: "froh", mund: "auf", armR: [186, 70], schatten: false }) + F.kuschelstein(215, 161, 0.3, { klein: true });
          return F.zentrale({ fenster: mond, fensterR: 40, fensterY: 64, strahl: 0.6, schlafi: g(X("schlafi", { x: 374, y: 172, s: 0.38, dreh: -64, schatten: false }), "", "i-atmen") }) +
            g(F.schein(200, 156, 86, "#8ff0ff", 0.5) + g(weg(papier(200, 156, 45, "a-wackel||"), 3, "d3") + F.planet("jupiter", 200, 156, 45, { ohneFleck: false }) + e(200, 156, 45, 45, "none", rand("#c9f8ff", 1.6)), "", "|a-riesig|") + JU(270, 112, 0.46, { dreh: 14, kl: "|a-huepf|" }), "", "i-schwebt") +
            g(helm({ x: 88, y: 322, s: 0.92, augen: "herz", mund: "zunge", armL: [14, 92], armR: [186, 74], schatten: false, mienen: [[2, { augen: "gross", brauen: "hoch", mund: "auf", blick: [8, -7] }, "d3"], [3, { augen: "auf", brauen: "hoch", mund: "o", blick: [9, 0] }, "d3"]] }), "", "a-schnauf|a-huepf|") +
            g(X("dampfi", { x: 322, y: 322, s: 0.82, augen: "froh", mund: "gross", armL: [22, 92], armR: [172, 168], schatten: false, mienen: [[1, { augen: "auf", mund: "klein", blick: [-9, 0] }, "d3"]] }), "", "||a-lach") + glas(206, 320, 0.36, { blick: [0, -9], kl: "|a-huepf|a-huepf" });
        } },
      // 4: kein Boden
      { de: ["Wo ist hier der Bo-den?", "Der Ju-pi-ter hat kei-nen!", "Er ist ganz aus Gas.", "Al-le fal-len und fal-len."],
        en: ["Where is the ground?", "Ju-pi-ter has none!", "It is all gas.", "They fall and fall."],
        ko: ["땅이 어디 있지?", "목성에는 땅이 없어요!", "목성은 온통 가스예요.", "모두 계속 떨어져요."], ton: "frageton|weite|sturzflug",
        bild: function () {
          // links und rechts Wolken, alle 320 Einheiten wieder dieselben: So können sie beim Fallen endlos nach oben vorbeiziehen
          var reihe = function (liste) { return [0, 320].map(function (u) { return liste.map(function (q) { return F.jwolke(q[0], q[1] + u, q[2], q[3], { spiegel: q[4] }); }).join(""); }).join(""); };
          var links = reihe([[40, 30, 1.1, "creme"], [18, 118, 1.3, "orange", true], [62, 196, 0.9, "rot"], [10, 276, 1.4, "rot", true]]), rechts = reihe([[352, 66, 1.2, "creme", true], [392, 150, 1.3, "orange"], [336, 226, 0.95, "rot", true], [384, 306, 1.3, "rot"]]);
          return F.verlauf(["#8b79cf", "#de94a4", "#b0557f", "#4a2a63", "#241645"]) + F.windstreifen([[70, 14, "#fff0dc", 0.25], [168, 18, "#ffd0b0", 0.16], [262, 16, "#c98ac0", 0.16]]) + JU(306, 30, 0.5, { dreh: -16 }) + g(g(links, "", "||a-aufwind"), "", "|a-ziehl|") + g(g(rechts, "", "||a-aufwind"), "", "|a-ziehr|") + bank(296, "tief", 8, 1.2) +
            l("M150 30 V-10 M262 44 V6 M120 96 V70 M286 128 V96 M206 22 V-8", "#fff", 4, 'opacity=".55"') +
            g(F.laib(300, 146, 0.42, 34) + F.laib(112, 52, 0.36, -30) + setze(F.kochtopf(0, 0, 0.44) + F.nudel("M-20 -40 q-14 -14 -4 -26 t-6 -20", 4) + F.nudel("M12 -40 q12 -14 2 -26 t8 -18", 4), { x: 318, y: 226, dreh: 26 }, 0, 0) + F.egalisator({ x: 92, y: 252, s: 0.66, zahl: 0, dreh: -16 }) + F.saftglas(108, 158, 0.36, "", true) + W(122, 112, 0.9, { augen: "gross", mund: "o", arme: true, dreh: 24 }) + F.tropfen(96, 104, 0.6, "#ffb02e") + F.tropfen(148, 92, 0.5, "#ffb02e") + F.tropfen(114, 78, 0.45, "#ffb02e"), "", "|a-schwebt|a-beben") +
            g(rakete({ x: 212, y: 232, s: 0.66, dreh: 7 }, { augen: "gross", brauen: "hoch", mund: "gross", blick: [0, 7] }, { augen: "gross", brauen: "sorge", mund: "o", blick: [0, -8], armL: [-14, 30], armR: [214, 30], mienen: [[1, { augen: "gross", brauen: "hoch", mund: "klein", blick: [-7, -4] }, "d1"], [3, { augen: "kneif", mund: "gross" }, "d3"]] }), "", "|a-schaukel|a-flatter") + frage(146, 300, 40, "a-huepf||") + frage(268, 306, 34, "a-huepf2||");
        } },
      // 5: der Ballon
      { de: ["Damp-fi hat ei-ne I-dee:", "hei-ße Luft", "in Schla-fis Müt-ze!", "PFFT! Sie wird rie-sig.", "Schla-fi ist der Bal-lon."],
        en: ["Puff-y has an i-dea:", "hot air", "for Snooz-y’s cap!", "PFFT! The cap gets big.", "Snooz-y is the bal-loon."],
        ko: ["모락이가 꾀를 냈어요.", "쿨쿨이 모자에", "뜨거운 공기를 넣어요.", "*푸슈슈! 모자가 커져요.", "쿨쿨이가 풍선이 됐어요."], ton: "trinkdampf|aufblasen|schnarch",
        bild: function () {
          var wer = helm({ x: -23, y: 42, s: 0.48, augen: "stern", mund: "auf", armL: [8, 70], armR: [170, 90], blick: [4, -8], schatten: false }) + g(X("dampfi", { x: 24, y: 30, s: 0.52, augen: "froh", mund: "pust", armL: [22, 150], armR: [184, 92], schatten: false, mienen: [[1, { augen: "stern", mund: "auf" }, "d1"]] }), "", "a-schnauf||");
          return himmel("tag", [[206, "rot", 5, 1.1], [250, "orange", 9, 1.2]]) + JU(58, 58, 0.62, { dreh: -10, kl: "||a-schaukeln" }) + F.jwolke(338, 74, 0.8, "creme", { kl: "||a-ziehl" }) + F.jwolke(44, 158, 0.7, "creme", { kl: "||a-ziehr" }) +
            g(F.ballonfahrt({ x: 196, y: 262, s: 0.9, hoch: 0.84, breit: 1.5, wer: wer, klBallon: "|a-aufblasen|", hinten: F.tuetenspitze(-70, 26, 0.6, 196), unten: F.qualm([[45, -20, 6], [60, -34, 8], [64, -58, 10], [54, -84, 11], [38, -106, 9]], "a-steig|a-steig|") }), "", "||a-schwebt") + nur(F.striche(246, 236, 16, 30, 5, -150, -20, "#ffcf3d", 5), 1, "d1") + F.zzz(262, 138, 0.5, "||a-steig") + bank(306, "creme", 13, 1.2);
        } },
      // 6: Palatschinken
      { de: ["RUMMS! Der Bal-lon hält.", "Al-le sind Pa-lat-schin-ken!", "Mamp-fi ist hier schwer.", "Er kriecht zum He-bel.", "PLOPP! Al-le sind rund."],
        en: ["BUMP! They stop.", "They are all pan-cakes!", "Mamp-fi is so heav-y.", "He crawls to the le-ver.", "POP! All round a-gain."],
        ko: ["*쿵! 풍선이 멈췄어요.", "모두 부침개가 됐어요!", "여기서는 몸이 너무 무거워요.", "맘피가 손잡이로 기어가요.", "*뿅! 다시 동글동글해요."], ton: "quetsch|kriech|plopps",
        bild: function () {
          var fenster = F.verlauf("tag") + bank(150, "rot", 5, 0.5) + bank(172, "orange", 9, 0.6) + JU(204, 152, 0.6, { dreh: 10 });
          var stapel = g(helm(F.platt({ x: 134, y: 306, s: 0.92, augen: "gross", brauen: "sorge", mund: "zaehne", blick: [8, 0], armL: [0, 190], armR: [216, 168], armRvorn: true, schatten: false }, 2)), "", "a-plattsch||") + g(X("dampfi", F.platt({ x: 126, y: 236, s: 0.8, augen: "wirr", mund: "schief", armL: [6, 176], armR: [196, 180], schatten: false }, 2)), "", "a-draufplatsch v2||") + g(g(W(0, 0, 1.15, { augen: "wirr", mund: "o" }), "translate(130 194) scale(1.7 .42)"), "", "a-draufplatsch v5||");
          var rund = helm({ x: 226, y: 308, s: 0.92, augen: "froh", mund: "gross", armL: [14, 90], armR: [204, 116], schatten: false }) + X("dampfi", { x: 108, y: 304, s: 0.8, augen: "froh", mund: "auf", armL: [18, 90], armR: [182, 90], schatten: false }) + glas(30, 308, 0.46, { augen: "froh" });
          return g(F.zentrale({ ohneTisch: true, fenster: fenster, fensterR: 48, fensterY: 80 }) + e(134, 307, 128, 9, "rgba(6,8,30,.4)") + statt(l("M262 306 H272", "#7bf0c0", 4, 'stroke-dasharray="1 9"') + g(stapel, "", "|a-kriech|") + F.egalisator({ x: 316, y: 306, s: 1.08, zahl: 47 }), g(rund, "", "a-huepf") + F.egalisator({ x: 316, y: 306, s: 1.08, an: true, zahl: 20 }), 3, "d4"), "", "a-beben||");
        } },
      // 7: kurze Tage
      { de: ["Mamp-fi isst Früh-stück.", "Da wird es schon Nacht!", "Gleich ist wie-der Mor-gen.", "Mamp-fi isst Früh-stück.", "Er mag kur-ze Ta-ge."],
        en: ["Mamp-fi eats break-fast.", "Then it is night!", "Soon it is morn-ing.", "Mamp-fi eats break-fast.", "He likes short days."],
        ko: ["맘피가 아침을 먹어요.", "벌써 밤이 됐어요!", "금방 다시 아침이에요.", "맘피가 또 아침을 먹어요.", "짧은 하루가 좋아요."], ton: "mampf|nachtfall|morgenmampf",
        bild: function () {
          var id = F.id("c"), tag = function (kl) { return F.verlauf(["#8fb6ef", "#ffd3b4", "#ffe6b8"]) + g(F.weltsonne(100, 48, 14, 12), "", kl) + bank(188, "orange", 7, 1) + bank(232, "creme", 15, 1.1); };
          var mond = function (x, y, R, f, d) { return k(x, y, R, f) + k(x - R * 0.2, y - R * 0.2, R * 0.72, d); };
          var nacht = function (kl) { return F.verlauf("nacht") + F.sternenfeld(70, 9, [[200, 280, 60]]) + g(F.io(300, 58, 15) + mond(262, 28, 11, "#cfd6e6", "#eef2fa") + l("M255 24 L268 32 M257 34 L266 22", "#c79a86", 1.4) + mond(244, 96, 17, "#8f8a92", "#aaa5ad") + mond(378, 34, 10, "#5d5564", "#776f80"), "", kl) + bank(188, "tief", 7, 1) + bank(232, "lila", 15, 1.1); };
          var stapel = "", i; for (i = 0; i < 6; i++) stapel += teller(214 + (i % 2 ? 2 : -2), 268 - i * 7, 32);
          return tag() + '<clipPath id="' + id + '"><path d="M204 -10 Q236 60 196 130 T186 250 T190 330 H410 V-10 Z"/></clipPath><g clip-path="url(#' + id + ')">' + nacht() + "</g>" + nur(tag("a-aufgang"), [1, 3], "d3") + nur(nacht("a-aufgang"), 2, "d3") + JU(180, 80, 0.56, { dreh: 8 }) +
            F.korb({ x: 200, y: 246, b: 146, wer: helm({ x: 126, y: 296, s: 0.92, augen: "froh", mund: "voll", armL: [30, 150], armR: [170, 130], armRvorn: true, handR: F.semmel(172, 116, 1.05), schatten: false, kl: "a-schleck||a-schleck", mienen: [[2, { augen: "gross", brauen: "hoch", mund: "o", blick: [7, -8] }, "d3"], [3, { augen: "herz", mund: "voll" }, "d3"]] }) + X("dampfi", { x: 290, y: 300, s: 0.72, augen: "halb", mund: "o", armL: [24, 130], armR: [176, 130], schatten: false, mienen: [[2, { augen: "zu", mund: "klein" }, "d3"], [3, { augen: "gross", brauen: "hoch", mund: "o" }, "d3"]] }),
              vorne: egal(108, 318, 0.72) + g(stapel + k(206, 230, 2, "#dca35f") + k(219, 232, 1.6, "#dca35f"), "", "||a-huepf") }) + nur(F.zzz(318, 186, 0.4), 2, "d3");
        } },
      // 8: die Wolke im Bauch
      { de: ["Mamp-fi isst ei-ne Wol-ke.", "HAPS! In sei-nem Bauch", "dreht sich et-was.", "Da dreht sich Mamp-fi mit.", "Wer ist da drin?"],
        en: ["Mamp-fi eats a cloud.", "GULP! His tum-my spins.", "Mamp-fi spins a-round too.", "Who is in there?"],
        ko: ["맘피가 구름을 먹어요.", "*꿀꺽! 배가 빙글빙글 돌아요.", "맘피도 빙글빙글 돌아요.", "배 속에 누가 있지?"], ton: "haps|bauchwirbel|karussell",
        bild: function () {
          var spirale = k(0, 0, 33, "#fff1d9") + g(l("M0 0 C6 -8 16 0 10 9 C3 19 -15 14 -16 0 C-17 -19 8 -27 21 -14 C28 -6 28 7 23 15", "#ff9d73", 7) + l("M-22 12 C-14 26 4 30 15 23", "#ffc3a4", 5), "", "|a-strudel|a-strudel") + k(0, 0, 33, "none", rand("#a9e4cf", 4));
          return himmel("abend", [[176, "lila", 4, 1.1], [220, "rot", 12, 1.2]]) + JU(298, 40, 0.58, { dreh: 14 }) + F.jwolke(104, 66, 0.86, "creme", { biss: true }) + F.jwolke(310, 128, 0.6, "orange") + nur(F.ziel(F.jwolke(152, 66, 0.42, "creme"), 54, 92, "a-schnapp"), 1, "d1") +
            F.korb({ x: 200, y: 262, b: 158, wer: X("dampfi", { x: 306, y: 306, s: 0.66, augen: "gross", brauen: "hoch", mund: "o", blick: [-8, -2], armL: [20, 120], armR: [180, 130], schatten: false }), vorne: egal(306, 319, 0.62) }) + F.sternchen(208, 94, 70, 6, "|a-dreh|a-dreh") +
            g(g(helm({ x: 208, y: 284, s: 1, beine: "sitz", augen: "wirr", mund: "schief", armL: [4, 96], armR: [196, 96], bauch: weg(g(spirale, "translate(100 165) scale(.82)"), 1, "d1"), schatten: false, mienen: [[1, { augen: "froh", mund: "gross" }, "d1"]] }), "", "a-biss|a-dick|"), "", "||a-pirouette");
        } },
      // 9: Wirbli
      { de: ["RÜLPS! Da ist Wirb-li.", "Er ist ein klei-ner Wir-bel.", "Er dreht sich", "die gan-ze Zeit.", "Da-rum ist ihm schwind-lig."],
        en: ["BURP! Here is Twirl-y.", "He is a lit-tle storm.", "He spins all the time.", "So he is al-ways diz-zy."],
        ko: ["*꺼억! 빙글이가 나왔어요.", "빙글이는 작은 회오리예요.", "빙글이는 늘 빙빙 돌아요.", "그래서 늘 어지러워요."], ton: "ruelps|wirbel|schwindel",
        bild: function () {
          return himmel("abend", [[196, "lila", 6, 1.1], [240, "rot", 3, 1.2]]) + JU(104, 46, 0.58, { dreh: -12 }) + F.jwolke(356, 60, 0.7, "orange", { spiegel: true }) +
            F.korb({ x: 88, y: 250, b: 104, wer: X("dampfi", { x: 34, y: 300, s: 0.62, augen: "gross", brauen: "hoch", mund: "auf", blick: [9, -4], armL: [20, 120], armR: [180, 130], schatten: false }) + g(helm({ x: 112, y: 296, s: 0.88, augen: "gross", brauen: "hoch", mund: "gross", blick: [8, -2], armL: [20, 140], armR: [186, 96], schatten: false, mienen: [[1, { augen: "kneif", mund: "gross" }, "d1"], [2, { augen: "stern", mund: "auf" }, "d3"], [3, { augen: "froh", mund: "lach" }, "d3"]] }), "", "a-ruelps||"), vorne: egal(88, 318, 0.66) }) +
            g(F.qualm([[158, 206, 10], [178, 196, 14], [172, 220, 9], [200, 204, 13]]).replace(/#fff"/g, '#e4f7d4"').replace(/#b7c8d8/g, "#a5cf8f"), "", "a-steig||") +
            F.ziel(g(g(WI({ x: 298, y: 286, s: 1.12, augen: "wirr", mund: "auf", armL: [-2, 72], armR: [202, 80] }), "", "|a-pirouette|"), "", "||a-schwindel"), -150, 20, "a-rauswurf||") + F.sternchen(292, 74, 62, 5, "||a-dreh") + nur(e(292, 190, 118, 30, "none", rand("#fff3dc", 5) + ' stroke-dasharray="34 26"') + e(292, 236, 92, 22, "none", rand("#ffc3a4", 5) + ' stroke-dasharray="22 38"'), 2, "d3 kreist");
        } },
      // 10: das rote Auge
      { de: ["Da ist das ro-te Au-ge!", "Es ist ein Rie-sen-sturm.", "Grö-ßer als die Er-de!", "Wirb-li hat Angst:", "„Er frisst klei-ne Wir-bel!“"],
        en: ["There is the red eye!", "A gi-ant storm!", "It is big-ger than Earth!", "Twirl-y cries, “Help!", "It eats lit-tle storms!”"],
        ko: ["빨간 눈이 나타났어요!", "빨간 눈은 큰 폭풍이에요.", "지구보다 더 커요.", "빙글이가 무서워해요.", "“작은 회오리를 먹는대!”"], ton: "sturm|staun|klapper", musik: "sturmauge",
        bild: function () {
          return F.verlauf(["#54377c", "#b35c80", "#f0a070"]) + F.windstreifen([[30, 22, "#ffe0c0", 0.22], [92, 20, "#ffd0b0", 0.2], [236, 26, "#ffe0c0", 0.3]]) + JU(52, 34, 0.56, { dreh: 10 }) +
            statt(F.sturm({ x: 284, y: 138, s: 0.76, blick: [-26, 12], brauen: "boese" }), F.sturm({ x: 284, y: 138, s: 0.76, lid: "zu", brauen: false }), 1, "lid") + nur(g(F.erde(284, 138, 97), "", "a-bahn") + k(284, 138, 101, "none", rand("#fff", 4) + ' stroke-dasharray="4 11"'), 2, "d3") +
            bank(268, "orange", 8, 1.2) + F.korb({ x: 88, y: 258, b: 100, wer: g(helm({ x: 56, y: 300, s: 0.84, augen: "gross", brauen: "hoch", mund: "o", blick: [9, -7], armL: [20, 140], armR: [150, 150], schatten: false }), "", "a-schreck||"), vorne: "" }) + g(statt(F.wirblieis(146, 218, 0.86, { augen: "gross", brauen: "sorge", mund: "gross", blick: [8, -7] }, 6), F.wirblieis(146, 218, 0.86, { augen: "gross", brauen: "sorge", mund: "o", blick: [6, -9] }, 40), 3, "d3"), "", "||a-zitter") + l("M128 262 Q132 244 142 240", A.mampfi.f.arm, 22);
        } },
      // 11: Der Sturm knurrt
      { de: ["Der Sturm saugt al-les ein.", "Mamp-fi hält Wirb-li fest.", "KNURR! Was ist das?", "Mamp-fi kennt das:", "„Er hat nur Hun-ger!“"],
        en: ["The storm pulls them in.", "Mamp-fi holds Twirl-y tight.", "RUM-BLE! What is that?", "Mamp-fi knows:", "“It is just hun-gry!”"],
        ko: ["폭풍이 모두 빨아들여요.", "맘피가 빙글이를 꼭 잡아요.", "*꼬르륵! 이게 무슨 소리지?", "맘피는 알아요.", "“배고픈 거야!”"], ton: "einsaugen|magenknurr|idee", musik: "sturmauge",
        bild: function () {
          var knurr = function (x, y, sp) { return g(l("M0 -26 q12 8 0 17 t0 17 t0 17 M18 -34 q14 11 0 22 t0 22 t0 22", "#fff0da", 6), "translate(" + x + " " + y + ") scale(" + sp + " 1)"); };
          return F.verlauf(["#54377c", "#b35c80", "#f0a070"]) + F.windstreifen([[30, 22, "#ffe0c0", 0.22], [236, 26, "#ffe0c0", 0.3]]) + JU(252, 24, 0.48, { dreh: -10, kl: "a-wackel||" }) +
            g(F.sturm({ x: 300, y: 142, s: 0.76, blick: [-24, 18], brauen: "sorge", mund: "saugt", mundS: 1.1, klSaug: "a-dick||" }), "", "|a-beben|") + nur(knurr(206, 218, -1) + knurr(392, 218, 1), 2, "d2") +
            g(l("M-8 118 Q96 92 214 168 M-8 172 Q90 150 206 186 M60 62 Q170 70 236 150 M150 20 Q214 60 262 142", "#fff4e2", 5, 'opacity=".8" stroke-dasharray="46 22 12 26"'), "", "a-sog||") + g(F.laib(196, 96, 0.44, 40) + F.keks(236, 112, 0.7) + F.jwolke(172, 40, 0.42, "creme"), "", "a-schwebt||") + bank(282, "orange", 8, 1.2) +
            g(F.gedanke(92, 48, 118, 76, 84, 128, teller(92, 62, 34) + F.nudelhaufen(92, 52, 0.62) + F.dampf(80, 34, 0.24) + F.dampf(104, 34, 0.24)), "", "||a-huepf") +
            g(g(F.korb({ x: 66, y: 262, b: 96, arme: true, wer: "" }) + g(F.wirbli({ x: 160, y: 204, s: 0.66, dreh: 72, augen: "gross", brauen: "sorge", mund: "gross", armL: [14, 60], armR: [186, 60] }), "", "a-zitter|a-zitter|") +
              F.korb({ x: 66, y: 262, b: 96, arme: false, wer: helm({ x: 66, y: 304, s: 0.86, augen: "gross", brauen: "hoch", mund: "zaehne", blick: [8, -3], armL: [14, 150], armR: [206, 84], armRvorn: true, schatten: false, mienen: [[2, { augen: "gross", brauen: "hoch", mund: "o", blick: [9, -5] }, "d3"], [3, { augen: "stern", mund: "gross" }, "d3"]] }), vorne: egal(66, 320, 0.6) }), "rotate(5 66 320)"), "", "a-wackel||");
        } },
      // 12: Nudeln mit Matschbällen
      { de: ["Mamp-fi kocht Nu-deln.", "Da ha-gelt es Matsch-bäl-le.", "PLATSCH! In den Topf!", "Wirb-li rührt ganz schnell.", "Das wird ein Nu-del-sturm!"],
        en: ["Mamp-fi cooks noo-dles.", "It hails mush-balls!", "SPLASH! In-to the pot!", "Twirl-y stirs so fast.", "It is a noo-dle storm!"],
        ko: ["맘피가 국수를 삶아요.", "슬러시 공이 떨어져요.", "*풍덩! 냄비에 쏙 들어가요.", "빙글이가 빨리 저어요.", "국수 폭풍이 됐어요!"], ton: "brodel|matschhagel|nudelsturm",
        bild: function () {
          var ball = function (x, y, s, v) { return l("M" + x + " " + n(y - 38 * s) + " v" + n(-15 * s), "#d8f3f0", 4, 'opacity=".7"') + F.matschball(x, y, s, "|a-hagel" + (v || "") + "|"); };
          return himmel("abend", [[210, "lila", 16, 1.1], [252, "rot", 19, 1.2]], [[40, 16, "#ffe0c0", 0.2]]) + F.jwolke(26, -2, 1.5, "tief") + F.jwolke(384, 0, 1.5, "tief", { spiegel: true }) + F.jwolke(118, -14, 1.5, "tief", { spiegel: true }) + F.jwolke(296, -12, 1.6, "tief") + JU(110, 52, 0.56, { dreh: 12 }) +
            F.nudel("M148 -10 C140 40 150 90 144 142", 5) + F.nudel("M296 -10 C304 40 294 90 300 142", 5) + ball(40, 60, 0.9) + ball(74, 128, 0.72, " v2") + ball(362, 74, 0.95, " v1") + ball(336, 150, 0.7, " v3") + ball(376, 186, 0.66, " v5") +
            F.korb({ x: 200, y: 268, b: 156, wer: helm({ x: 104, y: 312, s: 0.8, augen: "stern", mund: "auf", blick: [8, -8], armL: [6, 84], armR: [182, 92], handR: F.kochloeffel(182, 92, 30, 84), schatten: false, kl: "a-klopf|a-ducken|" }) + F.qualm([[208, 222, 7], [224, 212, 9], [240, 220, 7]], "a-steig||") + X("dampfi", { x: 226, y: 318, s: 0.62, augen: "froh", mund: "pust", armL: [22, 110], armR: [178, 110], schatten: false }), vorne: egal(296, 319, 0.62) + glas(330, 262, 0.36, { blick: [-6, -8], kl: "|a-huepf|" }) }) +
            F.kochtopf(222, 206, 0.94, g(nudelringe(false) + F.wirbli({ x: 0, y: 26, s: 0.84, augen: "wirr", mund: "gross", armL: [-4, 90], armR: [204, 90] }) + nudelringe(true), "", "||a-nudelwirbel"), "a-wackel||") + nur(F.spritzer(222, 150, 0.6), 2, "v8 d1") + g(F.matschball(92, 148, 0.7), "", "|a-hagel v8|");
        } },
      // 13: satt
      { de: ["HAPS! Der Sturm isst.", "Nu-deln mag er lie-ber", "als klei-ne Wir-bel.", "Er ist satt. RÜLPS!", "Al-le flie-gen ins All."],
        en: ["GULP! The storm eats.", "It likes noo-dles more", "than lit-tle storms.", "Now it is full. BURP!", "They fly in-to space."],
        ko: ["*꿀꺽! 폭풍이 먹어요.", "작은 회오리보다", "국수가 더 맛있대요.", "배부른 폭풍이 *꺼억!", "모두 우주로 날아가요."], ton: "riesenhaps|satt|riesenruelps",
        bild: function () {
          var wer = helm({ x: -20, y: 46, s: 0.44, augen: "gross", mund: "gross", armL: [4, 50], armR: [196, 50], schatten: false }) + F.wirbli({ x: 24, y: 36, s: 0.4, augen: "froh", mund: "gross" });
          return F.verlauf(["#10163c", "#4b3476", "#c06a86", "#f6b184"]) + F.sternenfeld(60, 31, [[200, 230, 140]]) + JU(48, 46, 0.6, { dreh: -14 }) + bank(214, "rot", 3, 1.1) +
            g(g(F.sturm({ x: 176, y: 184, s: 0.8, sx: 1.06, lid: "froh", mund: "ruelps", brauen: false, mundS: 1 }), "", "|a-dick|"), "", "||a-ruelps") + nur(F.sturm({ x: 176, y: 184, s: 0.8, sx: 1.06, lid: "lacht", mund: "kaut", brauen: "hoch", mundS: 1, blick: [0, -6], klMund: "a-kauen" }), 1, "d3") + nur(F.ziel(g(nudelringe(false) + nudelringe(true), "translate(318 120) scale(.8)"), -142, 160, "a-schnapp"), 1, "d1") + nur(F.sturm({ x: 176, y: 184, s: 0.86, sx: 1.06, lid: "froh", mund: "satt", brauen: false, mundS: 1 }), 2, "d3") +
            weg(F.nudel("M150 250 q-10 12 0 22 t-4 20", 7) + F.nudel("M198 252 q12 10 4 22 t6 16", 7), 2, "d3") + nur(F.herz(66, 116, 0.9) + F.herz(286, 110, 0.8, "", "#ff9ec4") + F.herz(120, 86, 0.6), 2, "d3") +
            weg(g(F.qualm([[222, 210, 14], [250, 194, 18], [280, 176, 20], [262, 164, 13], [304, 158, 15]]).replace(/#fff"/g, '#e4f7d4"').replace(/#b7c8d8/g, "#a5cf8f"), "", "||a-steig"), [1, 2], "d3") +
            g(F.ballonfahrt({ x: 330, y: 128, s: 0.42, hoch: 0.84, dreh: 12, wer: wer }), "", "||a-hoch") + bank(292, "orange", 8, 1.2);
        } },
      // 14: der Pizza-Mond
      { de: ["Da fliegt ei-ne Piz-za!", "Nein, ein Ju-pi-ter=Mond!", "Mamp-fi beißt hin-ein.", "AUTSCH! Ist das heiß!", "Wirb-li pus-tet."],
        en: ["Look! A piz-za!", "No, a moon of Ju-pi-ter!", "Mamp-fi takes a bite.", "OUCH! It is hot!", "Twirl-y blows on it."],
        ko: ["피자가 날아가요!", "아니, 목성의 달이에요.", "맘피가 한입 깨물어요.", "*앗! 너무 뜨거워요!", "빙글이가 후후 불어 줘요."], ton: "jubel|heissbiss|pusten",
        bild: function () {
          var kaese = F.nudel("M-70 4 q-26 30 -50 6 t-34 10", 6).replace(/#d9a53a/g, "#e0952e").replace(/#ffe08a/g, "#ffd25c");
          var zunge = function (f, d) { return p("M80 128 C76 168 82 196 102 198 C122 196 124 166 118 128 Z", f, rand(T, 3)) + l("M100 134 V176", d, 4); }, heiss = zunge("#ff5a48", "#d93a2c");
          // was erst nach dem Biss da ist: beim ersten Antippen gar nicht, beim zweiten einen Augenblick später
          var nachher = function (inhalt, vorher) { return vorher ? statt(statt(inhalt, vorher, 1, "d3"), vorher, 2, "d0") : weg(weg(inhalt, 1, "d3"), 2, "d0"); };
          return F.weltall() + F.sternenfeld(110, 44, [[290, 180, 120]]) + F.mondbahn(46, 34, 318) + F.planet("jupiter", 46, 34, 84, { ohneFleck: true }) + F.sturm({ x: 72, y: 56, s: 0.15, lid: "lacht", mund: "satt", brauen: false, dreh: -5 }) + JU(204, 66, 0.62, { dreh: 16 }) + rakete({ x: 362, y: 100, s: 0.34, dreh: 14 }, { art: "dampfi", augen: "froh", mund: "auf" }) +
            g(nachher(F.io(312, 208, 100, { biss: 184, vulkan: -112, klVulkan: "|a-strahl|" }), F.io(312, 208, 100)), "", "a-naeher||") +
            g(helm({ x: 150, y: 296, s: 0.88, dreh: 3, augen: "kneif", mund: "gross", armL: [4, 74], armR: [190, 84], beine: "sprung", schatten: false, vorne: nachher(statt(g(heiss, "", "|a-gluehen|"), zunge("#ff9ab0", "#e2607f"), 3, "v8 d3")), mienen: [[1, { augen: "herz", mund: "gross" }, "d3"], [2, { augen: "herz", mund: "gross" }, "d0"], [3, { augen: "froh", mund: "gross" }, "v8 d3"]] }), "", "|a-biss|") + nachher(g(F.dampf(0, 0, 0.44, "|a-steig|"), "translate(208 178) rotate(48)") + g(F.dampf(0, 0, 0.44, "|a-steig v2|"), "translate(98 172) rotate(-48)")) +
            g(WI({ x: 44, y: 314, s: 0.66, augen: "auf", mund: "pust", blick: [7, -5], armL: [8, 96], armR: [190, 90], mienen: [[1, { augen: "wirr", mund: "auf" }, "d3"]] }), "", "||a-pusten") + weg(F.wind([[132, 256, 34], [128, 269, 24], [126, 244, 22]], "#dff6ff", 5), [1, 2], "d3") + nur(F.wind([[140, 250, 30], [132, 262, 40], [142, 274, 26]], "#fff", 5), 3, "wehen") + glas(374, 312, 0.4, { augen: "gross", mund: "o", blick: [-7, -7] });
        } }
    ],
    raetsel: [
      { seite: 3, de: ["Was wird zum Bal-lon?", "ei-ne Müt-ze", "ei-ne Ho-se", "ein Schuh"], en: ["What turns in-to a bal-loon?", "a cap", "a sock", "a shoe"], ko: ["무엇이 풍선이 돼요?", "모자", "바지", "신발"] },
      { seite: 7, de: ["Wer ist Wirb-li?", "ein klei-ner Wir-bel", "ein Eis", "ei-ne Wol-ke"], en: ["Who is Twirl-y?", "a lit-tle storm", "an ice cream", "a cloud"], ko: ["빙글이는 누구예요?", "작은 회오리", "아이스크림", "구름"] },
      { seite: 9, de: ["Wa-rum knurrt der Sturm?", "Er hat Hun-ger.", "Er ist bö-se.", "Er ist mü-de."], en: ["Why does the storm rum-ble?", "It is hun-gry.", "It is an-gry.", "It is tired."], ko: ["폭풍에서 왜 소리가 나요?", "배가 고파서", "화가 나서", "졸려서"] }
    ],
    malen: { de: "Was kochst du dem Sturm? Mal es!", en: "What would you cook for the storm? Draw it!", ko: "폭풍에게 뭘 요리해 줄까요? 그려 봐요!" }
  });
})(FIGUREN);
