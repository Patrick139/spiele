// schwimmbad.js — Buch „Mampfi im Schwimmbad“. Aufbau eines Buchs: siehe buch.js.
// Suchspaß: Schlafi schläft auf jedem Bild irgendwo im Hintergrund; das verrät erst die letzte Seite. Neue Bilder brauchen ihn deshalb auch.

(function (F) {
  "use strict";
  var e = F.e, k = F.k, r = F.r, p = F.p, l = F.l, g = F.g, nur = F.nur, weg = F.weg, statt = F.statt, rand = F.rand, X = F.monster, M = function (o) { return X("mampfi", o); }, T = F.TINTE, A = F.ARTEN;

  function nass(o) { var a = { kleid: F.badehose() }; for (var x in o) a[x] = o[x]; return M(a); }
  function schlafi(x, y, s, w, mehr) { var a = { x: x, y: y, s: s, dreh: w === undefined ? -84 : w, schatten: false, armL: [44, 172], armLvorn: true, armR: [172, 168] }; for (var q in mehr) a[q] = mehr[q]; return g(X("schlafi", a), "", "schlafi"); }
  function matratze(x, y, s, kl) { return g(F.matratze(x, y, s, true, kl), "", "schlafi"); }
  function liegewiese(y) { return F.himmel() + F.sonne(354, 40, 20) + F.huegel(80, y + 36, 180, 60, "#c3e99f") + F.huegel(330, y + 40, 180, 66, "#b5e08f") + F.wiese(y, "#a9dc7c", 6); }
  // Rutsche im Hintergrund: Turm links, Bahn nach rechts ins Wasser
  function rutsche(x, y, s) { return g(l("M20 170 V26 M62 170 V26 M20 146 H62 M20 118 H62 M20 90 H62 M20 62 H62", "#8fa3b8", 6) + r(8, 14, 70, 12, 5, "#e5735f") + p("M70 20 C120 20 116 78 158 90 C200 102 196 150 236 156 L232 176 C178 172 182 122 146 110 C100 94 108 42 70 42 Z", "#ffcf3d") + l("M70 20 C120 20 116 78 158 90 C200 102 196 150 236 156", "#e0a91f", 5) + p("M4 14 L43 -16 L82 14 Z", "#6ab2f2"), "translate(" + x + " " + y + ") scale(" + s + ")"); }

  BUECHER.push({
    id: "schwimmbad", ort: "erde", farbe: "#8fdcf7", farbe2: "#2b86ad",
    titel: { de: ["Mamp-fi", "im Schwimm-bad"], en: ["Mamp-fi", "at the Pool"], ko: ["수영장에 간", "맘피"] },
    bild: function () {
      return F.himmel() + F.sonne(56, 52, 24, true) + F.wolke(196, 40, 0.8) + F.huegel(90, 226, 190, 60, "#c3e99f") + F.wiese(188, "#a9dc7c", 6) + F.schirm(330, 196, 0.72) + schlafi(350, 200, 0.4, -86) + rutsche(150, 30, 0.96) + F.beckenrand(212) + F.wasser(214) + F.wellen([[30, 250], [320, 244], [350, 292], [40, 300, 34]]) +
        g(X("huepfi", { x: 66, y: 300, s: 0.72, mund: "auf", armL: [20, 60], armR: [180, 60], schatten: false }), "", "a-huepf") + F.wasser(272, "#6fcbed", 0.88) +
        g(F.reifen(214, 250, 88, 30, "hinten") + nass({ x: 214, y: 312, s: 1.02, augen: "froh", mund: "auf", armL: [10, 58], armR: [190, 58], schatten: false }) + F.reifen(214, 252, 88, 30, "vorn"), "", "a-schaukeln") + F.wasser(286, "#6fcbed", 0.9) + F.wellen([[24, 300], [150, 306, 34], [330, 302]]) + F.tropfen(118, 176, 0.8) + F.tropfen(312, 172, 0.9);
    },
    woerter: [
      ["Mamp-fi", "Mamp-fi", "맘피", function () { return M({ x: 60, y: 112, s: 0.56 }); }],
      ["Hüp-fi", "Hop-py", "깡충이", function () { return X("huepfi", { x: 60, y: 113, s: 0.54 }); }],
      ["Stamp-fi", "Stomp-y", "쿵쿵이", function () { return X("stampfi", { x: 60, y: 112, s: 0.54 }); }],
      ["Schla-fi", "Snooz-y", "쿨쿨이", function () { return X("schlafi", { x: 60, y: 112, s: 0.56 }); }],
      ["Rei-fen", "ring", "튜브", function () { return g(F.reifen(60, 62, 42, 24), ""); }],
      ["Krin-gel", "do-nut", "도넛", function () { return F.kringel(60, 60, 2); }]
    ],
    seiten: [
      { de: ["Es ist heiß, heiß, heiß!", "Mamp-fi isst ein Eis.", "Das Eis tropft.", "Mamp-fi tropft auch."],
        en: ["It is hot, hot, hot!", "Mamp-fi has an ice cream.", "The ice cream drips.", "Mamp-fi drips, too."],
        ko: ["더워요! 더워요! 더워요!", "맘피가 아이스크림을 먹어요.", "아이스크림이 녹아요.", "맘피도 녹아요."], ton: "brutzel|schleck|tropf",
        bild: function () {
          return F.grund("#ffe08a", "#fff3cf") + g(F.sonne(70, 66, 40, true), "", "a-gluehen||") + F.huegel(120, 292, 220, 74, "#dfe08c") + F.huegel(340, 286, 180, 70, "#cfdc82") + F.baum(262, 212, 0.9) + F.baum(376, 212, 0.9) + l("M272 164 Q320 218 368 164", "#fff", 5) + p("M282 172 Q320 214 358 172 Q344 212 320 212 Q296 212 282 172 Z", "#ffb3b3") + schlafi(346, 186, 0.36, -88) + p("M282 174 Q320 222 358 174 Q346 216 320 216 Q294 216 282 174 Z", "#ff9a9a") +
            p("M0 236 Q200 222 400 236 V320 H0 Z", "#d8d77f") + F.halme(34, 290, 1, "#b9b45e") + F.halme(370, 296, 1, "#b9b45e") +
            g(M({ x: 178, y: 302, s: 1.12, augen: "halb", brauen: "sorge", mund: "zunge", armR: [186, 86], armL: [18, 152], handR: F.eis(190, 70, 1.05, 8), mienen: [[1, { augen: "kneif", brauen: "sorge", mund: "zaehne" }, "d3"], [2, { augen: "froh", mund: "zunge" }, "d3"]] }), "", "a-schnauf|a-schleck|a-schmelz") + nur(g(l("M34 218 q-9 -12 0 -24 t0 -24 M72 214 q-9 -12 0 -24 t0 -24 M330 134 q-9 -12 0 -24 t0 -24 M372 140 q-9 -12 0 -24 t0 -24", "#ff9d2e", 6), "", "a-steig"), 1) +
            g(F.tropfen(96, 158, 0.9) + F.tropfen(258, 168, 0.8) + F.tropfen(110, 206, 0.7) + F.tropfen(250, 214, 0.9), "", "||a-tropf") + g(F.tropfen(286, 200, 0.8, "#ffb3d0") + F.tropfen(282, 238, 0.7, "#ffb3d0"), "", "|a-tropf|") + g(F.tropfen(134, 120, 0.7), "", "||a-tropf") + g(e(286, 296, 22, 6, "#ffb3d0"), "", "|a-dick|") + g(e(100, 300, 26, 6, "#8fdcf7"), "", "||a-dick");
        } },
      { de: ["Er packt sei-ne Ta-sche.", "Ei-ne Ho-se. Ein Tuch.", "Zehn Sem-meln. Ein Kä-se.", "Die Ta-sche ist voll!"],
        en: ["He packs his bag.", "Swim trunks. A tow-el.", "Ten rolls. A big cheese.", "The bag is full!"],
        ko: ["맘피가 가방을 싸요.", "수영복 하나. 수건 하나.", "빵 열 개. 치즈 하나.", "가방이 꽉 찼어요!"], ton: "raschel|stapel|gummi",
        bild: function () {
          var semmeln = ""; [[0, 0], [1, 0], [2, 0], [3, 0], [0.5, 1], [1.5, 1], [2.5, 1], [1, 2], [2, 2], [1.5, 3]].forEach(function (q, i) { semmeln += g(F.semmel(42 + q[0] * 31, 312 - q[1] * 19, 0.66), "", "|a-klopf w" + (i + 1) + "|"); });
          return r(0, 0, 400, 320, 0, "#e6f3ff") + r(0, 236, 400, 84, 0, "#e9c897") + r(0, 230, 400, 9, 0, "#fff") + r(276, 66, 104, 172, 6, "#c58b52") + r(284, 76, 42, 152, 3, "#d9a566") + r(330, 76, 42, 152, 3, "#d9a566") + k(319, 152, 4, "#ffcf3d") + k(337, 152, 4, "#ffcf3d") + schlafi(362, 68, 0.36, -88) +
            r(24, 40, 92, 82, 8, "#bfe8fb", rand("#fff", 8)) + F.sonne(70, 82, 13) + e(208, 298, 184, 16, "#f7b8c4") + e(208, 296, 162, 11, "#ffd3db") +
            g(M({ x: 148, y: 246, s: 0.94, blick: [5, 5], mund: "zunge", armR: [186, 118], armL: [16, 140], mienen: [[1, { augen: "froh", mund: "auf" }], [2, { augen: "herz", mund: "zunge" }, "d4"], [3, { augen: "kneif", mund: "zaehne" }, "d3"]] }), "", "a-huepf|a-lach|a-nick") +
            g(F.tasche(262, 304, 1.16, "#4fa9d6", true) + g(p("M236 196 L246 150 L290 156 L284 210 Z", "#fff") + l("M243 164 L288 170 M240 180 L286 186", "#ff8f3d", 6), "", "a-plopp v3||") + g(p("M208 206 L212 168 Q230 176 248 170 L254 208 L236 214 L230 196 L224 214 Z", "#e5484d") + [[219, 180], [232, 186], [244, 182], [220, 196], [244, 198]].map(function (q) { return k(q[0], q[1], 3, "#ffc7c9"); }).join(""), "", "a-plopp||") + e(262, 212, 47, 8, "#4a3a3a") + p("M215 212 Q262 224 309 212 V226 H215 Z", "#4fa9d6"), "", "||a-dick") +
            semmeln + g(F.kaese(350, 308, 0.86), "", "|a-huepf w9|");
        } },
      { de: ["Im Bad ist viel los.", "Hüp-fi ruft: „Komm rein!“", "Mamp-fi hält den Zeh rein.", "Er ruft: „Iiih! Kalt!“"],
        en: ["The pool is full of fun.", "Hop-py shouts, “Jump in!”", "Mamp-fi dips a toe in.", "He shouts, “Eek! Cold!”"],
        ko: ["수영장에 친구가 많아요.", "깡충이가 불러요. “들어와!”", "맘피가 발을 넣어 봐요.", "“*앗! 차가워!”"], ton: "jubel|ruf|iih",
        bild: function () {
          return liegewiese(148) + F.schirm(62, 172, 0.6, "#3fa9d6") + F.schirm(150, 164, 0.5) + rutsche(246, 4, 0.92) + F.beckenrand(182) + F.wasser(184) + F.wellen([[150, 206], [350, 214], [240, 296, 34], [330, 270]]) + matratze(196, 214, 0.4, "a-schaukeln||") +
            F.frosch({ x: 26, y: 180, s: 0.52, froh: true, kl: "a-huepf||" }) + nur(g(k(232, 176, 17, "#fff") + p("M215 176 A17 17 0 0 1 249 176 Q232 184 215 176 Z", "#ff6b6b") + p("M226 160 Q232 176 227 192 A17 17 0 0 0 238 192 Q234 176 238 160 A17 17 0 0 0 226 160 Z", "#ffcf3d"), "", "a-huepf"), 1) +
            g(X("huepfi", { x: 306, y: 330, s: 0.92, mund: "auf", augen: "froh", armL: [22, 64], armR: [180, 70], schatten: false, mienen: [[2, { augen: "auf", mund: "gross", blick: [-7, -2] }]] }), "", "a-lach|a-huepf|") + nur(g(F.tropfen(248, 236, 1) + F.tropfen(366, 232, 1.1) + F.tropfen(270, 206, 0.8) + F.tropfen(350, 200, 0.8), "", "a-steig"), 2) + F.wasser(282, "#6fcbed", 0.9) + F.wellen([[258, 300, 34], [338, 304, 30]]) +
            p("M0 262 H176 Q190 262 190 276 V320 H0 Z", "#f7fbfd") + p("M0 290 H190 V320 H0 Z", "#cfe6f0") + l("M40 264 V290 M84 264 V290 M128 264 V290 M172 266 V290", "#dbe9f0", 3) +
            g(nass({ x: 110, y: 276, s: 0.98, augen: "gross", brauen: "sorge", mund: "zaehne", dreh: -7, armL: [18, 66], armR: [182, 66], beine: "", mienen: [[1, { augen: "gross", mund: "auf", blick: [6, -4] }, "d3"], [2, { augen: "gross", brauen: "hoch", mund: "o", blick: [7, 3] }, "d3"], [3, { augen: "kneif", brauen: "sorge", mund: "gross" }, "d2"]] }) + e(84, 270, 21, 11, A.mampfi.f.fuss) + l("M146 262 L196 280", A.mampfi.f.arm, 19) + g(e(0, 0, 21, 11, A.mampfi.f.fuss), "translate(206 284) rotate(24)"), "", "||a-zitter") +
            g(l("M192 300 q8 -6 16 0 M218 304 q8 -6 16 0", "#fff", 4), "", "||a-blitz") + l("M22 150 q-7 9 0 18 M196 138 q7 9 0 18", "#7fcdf0", 5);
        } },
      { de: ["Da kommt Stamp-fi.", "Er nimmt An-lauf.", "Eins, zwei, drei …", "PLATSCH!", "Jetzt sind al-le nass."],
        en: ["Here comes Stomp-y.", "He runs and jumps.", "One, two, three …", "SPLASH!", "Now they are all wet."],
        ko: ["쿵쿵이가 와요.", "쿵쿵이가 달려요.", "하나, 둘, 셋…", "*풍덩!", "모두 다 젖었어요."], ton: "lauf|zaehl|platsch",
        bild: function () {
          return liegewiese(150) + F.beckenrand(182) + F.wasser(184) + F.wellen([[20, 208], [330, 206]]) +
            nur(F.matratze(196, 240, 0.5, true), [1, 2], "d4") + nur(g(X("stampfi", { x: 104, y: 186, s: 0.56, mund: "auf", blick: [6, 0], beine: "lauf", armL: [2, 96], armR: [198, 96] }), "", "a-reinl"), 1, "d4") +
            nur(g(X("stampfi", { x: 104, y: 186, s: 0.56, augen: "auf", brauen: "boese", mund: "zaehne", blick: [7, 4], armL: [2, 172], armR: [198, 172] }), "", "a-nick") + g(F.t(172, 104, "1", 60, "#ff6b6b"), "", "a-pop w1") + g(F.t(222, 88, "2", 60, "#ff8f3d"), "", "a-pop w3") + g(F.t(272, 104, "3", 60, "#8668d8"), "", "a-pop w6"), 2, "d4") +
            weg(g(F.spritzer(204, 268, 2.1), "", "||a-platsch") + matratze(330, 58, 0.56, "||a-huepf") +
            g(X("stampfi", { x: 204, y: 238, s: 0.96, augen: "froh", mund: "auf", armL: [0, 60], armR: [200, 60], beine: "", schatten: false }) + g(e(0, 0, 36, 18, A.stampfi.f.fuss) + e(-18, 4, 6, 5, "#a9d3f7") + e(0, 7, 6, 5, "#a9d3f7") + e(18, 4, 6, 5, "#a9d3f7"), "translate(156 238) rotate(-20)") + g(e(0, 0, 36, 18, A.stampfi.f.fuss) + e(-18, 4, 6, 5, "#a9d3f7") + e(0, 7, 6, 5, "#a9d3f7") + e(18, 4, 6, 5, "#a9d3f7"), "translate(252 238) rotate(20)"), "", "||a-plumps") +
            F.wasser(250, "#8fdcf7", 0.95), [1, 2], "d4") + F.wasser(272, "#6fcbed") + g(X("huepfi", { x: 350, y: 330, s: 0.7, augen: "kneif", mund: "zaehne", ohrL: [20, 40], ohrR: [190, 60], schatten: false, mienen: [[1, { augen: "auf", mund: "lach", blick: [-7, -4] }, "d4"], [2, { augen: "gross", brauen: "hoch", mund: "o", blick: [-6, -4] }, "d4"]] }), "", "a-lach||a-zitter") + g(nass({ x: 58, y: 334, s: 0.84, augen: "kneif", mund: "zaehne", armL: [20, 70], armR: [180, 70], schatten: false, mienen: [[1, { augen: "auf", mund: "lach", blick: [4, -7] }, "d4"], [2, { augen: "gross", brauen: "hoch", mund: "o", blick: [4, -7] }, "d4"]] }), "", "a-lach||a-zitter") + F.wasser(296, "#6fcbed", 0.92) + F.wellen([[140, 300, 34], [226, 308, 34]]) +
            weg(g(F.tropfen(88, 158, 1.1) + F.tropfen(40, 188, 0.9) + F.tropfen(318, 178, 1) + F.tropfen(376, 176, 0.9) + F.tropfen(26, 128, 0.8), "", "||a-tropf"), [1, 2], "d4");
        } },
      { de: ["Mamp-fi hat ei-nen Rei-fen.", "Der Rei-fen ist rund.", "Er sieht aus wie", "ein Krin-gel. Le-cker!"],
        en: ["Mamp-fi has a ring.", "The ring is round.", "It looks like a do-nut.", "Yum-my!"],
        ko: ["맘피는 튜브가 있어요.", "튜브는 동그래요.", "꼭 도넛 같아요.", "*음! 맛있겠다!"], ton: "gluck|wirbel|mmm",
        bild: function () {
          return liegewiese(168) + F.schirm(54, 214, 0.86) + schlafi(88, 206, 0.42, -86) + F.beckenrand(212) + F.wasser(214) + F.wellen([[24, 246], [330, 240], [350, 284], [40, 292]]) +
            F.gedanke(318, 70, 124, 88, 246, 116, g(F.kringel(318, 70, 1.3), "", "||a-gluehen")) +
            g(F.reifen(196, 236, 106, 34, "hinten") + nass({ x: 196, y: 316, s: 1.22, blick: [4, 5], mund: "zunge", armL: [2, 92], armR: [198, 92], schatten: false, mienen: [[1, { augen: "froh", mund: "auf" }, "d3"], [2, { augen: "wirr", mund: "auf" }, "d3"], [3, { augen: "herz", mund: "zunge" }, "d3"]] }) + F.reifen(196, 240, 106, 34, "vorn"), "", "a-schaukeln|a-kreisen|a-lach") + F.wasser(284, "#6fcbed", 0.9) + F.wellen([[60, 304, 34], [170, 308, 40], [300, 302, 34]]);
        } },
      { de: ["Mamp-fi beißt rein.", "Die Luft zischt raus.", "Der Rei-fen saust los.", "Mamp-fi saust mit!"],
        en: ["Mamp-fi takes a bite.", "The air hiss-es out.", "The ring zooms off.", "Mamp-fi zooms off, too!"],
        ko: ["맘피가 앙 깨물어요.", "*푸슈슈!", "튜브가 슝 날아가요.", "맘피도 슝 날아가요!"], ton: "haps|pfff|huii",
        bild: function () {
          return liegewiese(150) + F.beckenrand(190) + F.wasser(192) + F.wellen([[340, 222], [30, 300, 34], [300, 300, 34]]) + matratze(66, 224, 0.46) +
            g(g(nass({ x: 170, y: 316, s: 1.2, augen: "gross", brauen: "hoch", blick: [5, 3], mund: "gross", armL: [20, 60], schatten: false, armR: null, mienen: [[1, { augen: "froh", brauen: "", mund: "gross" }, "d2"]] }), "", "|a-zitter|") +
            g(F.reifenVorn(252, 226, 1.12) + r(185, 203, 15.6, 13.6, 3, "#fff") + l("M232 304 L246 288", A.mampfi.f.arm, 30) + l("M318 182 L332 158 M336 218 L364 210 M332 258 L358 268", "#ff8f3d", 6), "", "|a-zitter|") + weg(F.dampf(222, 172, 1.65, "|a-steig|") + F.dampf(262, 160, 1.15, "|a-steig|"), 1, "d2"), "", "a-biss||a-vorbei") +
            F.wasser(286, "#6fcbed", 0.92) + F.wellen([[320, 304, 34], [90, 306, 34], [200, 300, 30]]);
        } },
      { de: ["Er saust ü-ber Hüp-fi.", "Er saust ü-ber Stamp-fi.", "Er lan-det o-ben", "auf der Rut-sche."],
        en: ["He zooms o-ver Hop-py.", "He zooms o-ver Stomp-y.", "He lands on top", "of the slide."],
        ko: ["깡충이 위로 *슝!", "쿵쿵이 위로 *슝!", "미끄럼틀 위에 앉았어요."], ton: "huii|pfeif|landung",
        bild: function () {
          var flieger = g(F.reifen(0, 0, 56, 17, "hinten"), "translate(332 102) rotate(-12)") + nass({ x: 336, y: 146, s: 0.7, dreh: 10, augen: "gross", brauen: "hoch", mund: "auf", armL: [6, 60], armR: [194, 60], beine: "", schatten: false }) + g(F.reifen(0, 0, 56, 17, "vorn"), "translate(331 105) rotate(-12)");
          return F.himmel() + F.wolke(60, 60, 0.8) + F.wolke(236, 128, 0.6) + F.huegel(80, 236, 190, 50, "#c3e99f") + F.wiese(206, "#a9dc7c", 6) +
            l("M326 240 V150 M376 240 V150 M326 216 H376 M326 188 H376", "#8fa3b8", 8) + r(308, 138, 92, 14, 6, "#e5735f") + p("M322 140 C284 142 300 184 266 192 C236 200 242 220 206 230 L202 252 C250 250 246 216 280 208 C318 198 306 164 326 162 Z", "#ffcf3d") + l("M322 140 C284 142 300 184 266 192 C236 200 242 220 206 230", "#e0a91f", 6) +
            r(16, 200, 62, 6, 3, "#c58b52") + l("M24 204 V246 M70 204 V246 M24 224 H70", "#c58b52", 6) + schlafi(76, 201, 0.36, -86) + F.beckenrand(244) + F.wasser(246) +
            '<path d="M-6 176 C40 90 96 180 126 124 C150 78 92 48 104 86 C116 124 196 108 262 104" fill="none" stroke="#fff" stroke-width="7" stroke-dasharray="3 15" stroke-linecap="round"/>' +
            weg(g(flieger, "", "||a-saus"), [1, 2], "d2") + nur(g(flieger, "", "a-ueber1"), 1, "d2") + nur(g(flieger, "", "a-ueber2"), 2, "d2") +
            g(X("huepfi", { x: 112, y: 336, s: 0.76, augen: "gross", blick: [4, -7], mund: "auf", ohrL: [40, 6], ohrR: [128, 0], schatten: false, mienen: [[1, { augen: "kneif", mund: "zaehne" }]] }), "", "a-ducken||a-huepf") + g(X("stampfi", { x: 236, y: 344, s: 0.72, augen: "gross", blick: [4, -7], mund: "o", schatten: false, mienen: [[2, { augen: "kneif", mund: "zaehne" }], [3, { augen: "froh", mund: "auf" }, "v8 d3"]] }), "", "|a-ducken|a-huepf2") + F.wasser(292, "#6fcbed", 0.9) + F.wellen([[24, 304], [140, 306, 30], [300, 280], [330, 306, 34]]);
        } },
      { de: ["HUIII! Mamp-fi rutscht.", "Er rutscht ganz schnell.", "Er ruft: „Hil-fe!", "Ich kann nicht", "schwim-men!“"],
        en: ["WHEEE! Mamp-fi slides.", "He slides ver-y fast.", "He shouts, “Help!", "I can’t swim!”"],
        ko: ["*슈웅! 미끄러져요.", "아주 빨리 내려가요.", "맘피가 외쳐요.", "“도와줘! 나 수영 못해!”"], ton: "huii|flitz|hilfe",
        bild: function () {
          return liegewiese(196) + F.schirm(336, 226, 0.7, "#7bd17b") + F.beckenrand(250) + F.wasser(252) + F.wellen([[250, 276], [340, 290, 34], [190, 306, 30]]) + schlafi(384, 238, 0.42, -86) +
            p("M-20 40 C90 34 118 96 176 140 C226 178 262 206 318 212 L322 262 C240 258 190 222 138 180 C86 138 66 104 -20 102 Z", "#ffcf3d") + p("M-20 58 C84 54 110 112 168 154 C216 190 258 220 318 226 L318 240 C250 236 206 206 156 168 C100 126 78 76 -20 78 Z", "#8fdcf7") + l("M-20 40 C90 34 118 96 176 140 C226 178 262 206 318 212", "#e0a91f", 8) +
            l("M46 118 V262 M120 178 V262", "#8fa3b8", 9) +
            g(nass({ x: 142, y: 168, s: 0.84, dreh: 28, augen: "gross", brauen: "sorge", mund: "gross", armL: [4, 44], armR: [190, 40], beine: "sitz", schatten: false, mienen: [[1, { augen: "froh", mund: "auf" }, "d3"], [2, { augen: "wirr", mund: "zaehne" }, "d4"]] }), "", "a-rutsch|a-rasen|a-zappel") + g(l("M36 34 L4 20 M52 14 L26 -2 M20 62 L-8 54", "#fff", 7), "", "a-blitz|a-blitz|") + g(F.tropfen(222, 118, 0.9) + F.tropfen(250, 146, 0.8) + F.tropfen(92, 134, 0.7), "", "a-tropf|a-tropf|a-tropf") +
            p("M-20 88 C72 92 96 132 146 172 C196 212 246 246 322 250 L322 262 C240 258 190 222 138 180 C86 138 66 104 -20 102 Z", "#f5b92c");
        } },
      { de: ["PLATSCH!", "Mamp-fi ist im Was-ser.", "Er zap-pelt und ruft.", "Da lacht Hüp-fi:", "„Steh doch auf!“"],
        en: ["SPLASH!", "Mamp-fi is in the wa-ter.", "He kicks and yells.", "Hop-py laughs and says,", "“Just stand up!”"],
        ko: ["*풍덩!", "맘피가 물에 빠졌어요.", "*허우적허우적!", "깡충이가 웃어요.", "“그냥 일어서 봐!”"], ton: "platsch|hilfe|kichern",
        bild: function () {
          return liegewiese(120) + F.beckenrand(156) + F.wasser(158) + F.wellen([[30, 186], [220, 182], [350, 206]]) + schlafi(394, 148, 0.36, -86) +
            g(F.spritzer(146, 258, 1.36), "", "a-platsch|a-platsch|") + g(nass({ x: 146, y: 346, s: 1.12, augen: "gross", brauen: "sorge", mund: "gross", armL: [4, 60], armR: [196, 60], schatten: false, mienen: [[1, { augen: "kneif", mund: "zaehne" }, "d2"], [3, { augen: "gross", brauen: "hoch", mund: "schief", blick: [8, 0] }, "v5 d3"]] }), "", "a-plumps|a-zappel|") +
            F.wasser(270, "#6fcbed", 0.95) + g(k(62, 276, 12, "#fff") + k(82, 271, 15, "#fff") + k(106, 278, 12, "#fff") + k(130, 281, 13, "#fff") + k(156, 281, 13, "#fff") + k(182, 278, 12, "#fff") + k(208, 271, 15, "#fff") + k(230, 277, 11, "#fff"), "", "|a-lach|") +
            g(X("huepfi", { x: 318, y: 330, s: 1.02, augen: "froh", mund: "auf", armL: [64, 150], armLvorn: true, armR: [178, 92], schatten: false, mienen: [[1, { augen: "gross", brauen: "hoch", mund: "o", blick: [-7, 0] }, "d3"], [2, { augen: "gross", brauen: "hoch", mund: "schief", blick: [-7, 2] }, "d3"]] }), "", "||a-lach") + F.wasser(290, "#6fcbed", 0.86) + F.wellen([[40, 306, 34], [150, 308, 34], [270, 304, 30]]) + g(F.tropfen(40, 220, 0.9) + F.tropfen(250, 190, 1), "", "a-tropf|a-tropf|");
        } },
      { de: ["Mamp-fi steht auf.", "Das Was-ser geht", "nur bis zum Bauch.", "Jetzt lacht er auch."],
        en: ["Mamp-fi stands up.", "The wa-ter is not deep.", "It is up to his tum-my.", "Now he laughs, too."],
        ko: ["맘피가 일어서요.", "어? 물이 배까지만 와요.", "이제 맘피도 웃어요."], ton: "auftauch|hae|gelaechter",
        bild: function () {
          return liegewiese(120) + F.beckenrand(156) + F.wasser(158) + F.wellen([[40, 186], [196, 180], [350, 190]]) + g(X("stampfi", { x: 66, y: 296, s: 0.72, augen: "froh", mund: "auf", schatten: false, mienen: [[1, { mund: "lach", blick: [7, 0] }, "d3"], [2, { mund: "lach", blick: [7, 3] }, "d3"]] }), "", "||a-lach") + g(X("huepfi", { x: 330, y: 294, s: 0.78, augen: "froh", mund: "auf", schatten: false, mienen: [[1, { mund: "lach", blick: [-7, 0] }, "d3"], [2, { mund: "lach", blick: [-7, 3] }, "d3"]] }), "", "||a-lach") +
            g(nass({ x: 200, y: 326, s: 1.24, augen: "froh", mund: "auf", armL: [40, 152], armR: [160, 152], armLvorn: true, armRvorn: true, biegL: [-34, 0], biegR: [34, 0], schatten: false, mienen: [[1, { augen: "gross", brauen: "sorge", mund: "o" }, "d3"], [2, { augen: "gross", brauen: "hoch", mund: "o", blick: [0, 10] }, "d3"]] }), "", "a-auftauch||a-lach") + F.wasser(272, "#6fcbed", 0.82) + F.wellen([[30, 292, 30], [120, 300, 34], [236, 296, 34]]) +
            matratze(338, 296, 0.5) + nur(g(l("M84 270 H122 M110 258 L124 270 L110 282", "#ff8f3d", 8), "", "a-blitz"), 2) + g(g(e(0, 0, 13, 9, "#ffd95e") + k(9, -10, 8, "#ffd95e") + p("M16 -11 l9 3 l-9 3 Z", "#ff8f3d") + k(11, -12, 1.6, T), "translate(40 296)"), "", "|a-ziehr|");
        } },
      { de: ["Hüp-fi zeigt es ihm:", "Ar-me vor! Ar-me auf!", "Bei-ne wie ein Frosch!", "Mamp-fi ruft:", "„Ich kann schwim-men!“"],
        en: ["Hop-py shows him how.", "Arms out! Arms back!", "Kick like a frog!", "Mamp-fi shouts,", "“I can swim!”"],
        ko: ["깡충이가 가르쳐 줘요.", "팔을 앞으로! 팔을 옆으로!", "다리는 개구리처럼!", "맘피가 외쳐요.", "“나 수영할 수 있어!”"], ton: "turnen|quak|stufe",
        bild: function () {
          return liegewiese(96) + F.schirm(40, 124, 0.5, "#7bd17b") + F.frosch({ x: 352, y: 126, s: 0.7, armL: [4, 34], armR: [96, 34], kl: "|a-huepf|" }) + F.beckenrand(130) + F.wasser(132) + F.wellen([[150, 156], [300, 160], [20, 236], [180, 190]]) + matratze(206, 164, 0.42) +
            g(statt(l("M58 222 L20 236 M138 222 L176 236", A.huepfi.f.arm, 17), "", 1, "takt") + X("huepfi", { x: 98, y: 262, s: 0.84, augen: "froh", mund: "auf", armL: null, armR: null, ohrL: [40, 6], ohrR: [160, 6], schatten: false }) + nur(l("M62 218 L88 238 M134 218 L108 238", A.huepfi.f.arm, 17), 1, "takt"), "", "a-schwimm||") + F.wasser(232, "#6fcbed", 0.95, 274) + l("M22 246 Q98 262 174 246", "#fff", 5, 'opacity=".8"') +
            g(weg(l("M208 238 L160 262 M316 238 L364 262", A.mampfi.f.arm, 29), 3, "takt") + M({ x: 262, y: 322, s: 1.12, augen: "stern", mund: "auf", armL: null, armR: null, schatten: false, mienen: [[1, { mund: "lach", blick: [-9, 0] }, "d3"], [2, { augen: "gross", brauen: "hoch", mund: "o", blick: [7, -8] }, "d3"]] }) + nur(l("M212 236 L246 262 M312 236 L278 262", A.mampfi.f.arm, 29), 3, "takt"), "", "||a-schwimm") + F.wasser(270, "#6fcbed", 0.96) + l("M150 284 Q262 306 374 284 M190 300 Q262 314 334 300", "#fff", 5, 'opacity=".8"') + weg(F.striche(262, 156, 46, 60, 5, 230, 310, "#ff8f3d", 5, "||a-blitz"), [1, 2], "d3") + g(F.tropfen(146, 240, 0.8) + F.tropfen(382, 240, 0.8), "", "||a-steig");
        } },
      { de: ["Ba-den macht hung-rig!", "Al-le es-sen Pom-mes.", "Und wo war Schla-fi?", "Er war auf je-dem Bild.", "Hast du ihn ge-se-hen?"],
        en: ["Now they are all hun-gry.", "They eat fries.", "Where was Snooz-y?", "He was in ev-ery pic-ture.", "Did you see him?"],
        ko: ["수영하면 배가 고파요!", "모두 감자튀김을 먹어요.", "쿨쿨이는 어디 있었죠?", "그림마다 다 있었어요.", "다 찾았나요?"], ton: "mampf|hae|schnarch",
        bild: function () {
          return F.grund("#ffcfa6", "#fff0d8") + F.sonne(330, 96, 30, true) + F.huegel(90, 236, 200, 70, "#cfe39a") + F.huegel(330, 240, 180, 62, "#c3dc8f") + F.wiese(172, "#b7dc7e", 6) + F.schirm(44, 214, 0.9, "#3fa9d6") + p("M10 316 L58 214 H342 L390 316 Z", "#ff9a9a") + p("M26 316 L71 214 H98 L64 316 Z M126 316 L140 214 H168 L166 316 Z M232 316 L230 214 H258 L272 316 Z M334 316 L300 214 H328 L372 316 Z", "#fff", 'opacity=".55"') +
            g(X("huepfi", { x: 314, y: 262, s: 0.76, augen: "froh", mund: "voll", armL: [30, 124], armR: [150, 140], armRvorn: true, beine: "sitz", mienen: [[2, { augen: "gross", brauen: "hoch", mund: "o", blick: [6, -4] }, "d3"], [3, { augen: "auf", mund: "lach", blick: [-4, 8] }, "d3"]] }), "", "a-lach||") + g(X("stampfi", { x: 88, y: 260, s: 0.72, augen: "froh", mund: "voll", mienen: [[2, { augen: "gross", brauen: "hoch", mund: "o", blick: [-6, -4] }, "d3"], [3, { augen: "auf", mund: "lach", blick: [6, 7] }, "d3"]] }), "", "a-lach||") +
            g(nass({ x: 200, y: 270, s: 1.04, augen: "froh", mund: "gross", armL: [30, 128], armR: [170, 128], beine: "sitz", mienen: [[1, { augen: "herz", mund: "voll" }, "d3"], [2, { augen: "gross", brauen: "hoch", mund: "o", blick: [0, -8] }, "d3"], [3, { augen: "auf", mund: "auf", blick: [5, 9] }, "d3"]] }), "", "a-lach|a-guck|") + g(F.pommes(130, 250, 0.84), "", "a-huepf||") + g(F.pommes(270, 250, 0.84), "", "a-huepf2||") + g(F.pommes(352, 268, 0.62), "", "a-huepf||") + g(F.pommes(44, 270, 0.62), "", "a-huepf2||") + nur(g(F.t(140, 82, "?", 54, "#e5573f") + F.t(266, 78, "?", 44, "#ff8f3d"), "", "a-huepf"), 2, "d3") +
            g(g(X("schlafi", { x: 270, y: 296, s: 0.74, dreh: -86, schatten: false, armL: [44, 172], armLvorn: true, armR: [172, 168], mund: "klein" }), "", "||a-atmen"), "", "schlafi") + F.zzz(300, 304, 0.6, "||a-steig");
        } }
    ],
    raetsel: [
      { seite: 6, de: ["Wo beißt Mamp-fi rein?", "in den Rei-fen", "in ein Brot", "in den Kä-se"],
        en: ["What does Mamp-fi bite?", "the ring", "a roll", "the cheese"],
        ko: ["맘피가 뭘 깨물어요?", "튜브", "빵", "치즈"] },
      { seite: 10, de: ["Wie tief ist das Was-ser?", "bis zum Bauch", "bis zur Na-se", "bis zum Mond"],
        en: ["How deep is the wa-ter?", "up to his tum-my", "up to his nose", "up to the moon"],
        ko: ["물이 어디까지 와요?", "배까지", "코까지", "달까지"] },
      { seite: 12, de: ["Wer schläft auf je-dem Bild?", "Schla-fi", "Hüp-fi", "der Frosch"],
        en: ["Who sleeps in ev-ery pic-ture?", "Snooz-y", "Hop-py", "the frog"],
        ko: ["그림마다 누가 자요?", "쿨쿨이", "깡충이", "개구리"] }
    ],
    malen: { de: "Mal Mamp-fi im Was-ser!", en: "Draw Mamp-fi in the wa-ter!", ko: "물속의 맘피를 그려 봐요!" }
  });
})(FIGUREN);
