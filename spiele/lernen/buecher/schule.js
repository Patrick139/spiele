// schule.js — Buch „Mampfi geht in die Schule“ (1. Klasse). Aufbau eines Buchs: siehe buch.js.
// Zum Entdecken: Auf jedem Bild kriecht irgendwo die Schnecke mit ihrer Schultasche zur Schule. Auf der letzten Seite kommt sie an, da ist die Schule aus.

(function (F) {
  "use strict";
  var e = F.e, k = F.k, r = F.r, p = F.p, l = F.l, g = F.g, nur = F.nur, weg = F.weg, statt = F.statt, rand = F.rand, X = F.monster, M = function (o) { return X("mampfi", o); }, T = F.TINTE;

  function zimmer(boden, wand) {                                // Klassenzimmer: Wand, Boden, Sockelleiste
    boden = boden || 230;
    return r(0, 0, 400, 320, 0, wand || "#fff1cf") + r(0, boden, 400, 320 - boden, 0, "#e9c897") + r(0, boden - 7, 400, 9, 0, "#d9ae74") + l("M40 " + (boden + 34) + " H150 M210 " + (boden + 26) + " H350 M90 " + (boden + 66) + " H240 M290 " + (boden + 62) + " H380", "#dab782", 4);
  }
  function fenster(x, y, s) { return g(r(0, 0, 84, 78, 6, "#bfe8fb", rand("#fff", 8)) + F.wolke(46, 34, 0.6) + l("M42 2 V76 M2 40 H82", "#fff", 5) + r(-8, 80, 100, 8, 4, "#d9ae74"), "translate(" + x + " " + y + ") scale(" + (s || 1) + ")"); }
  function abc(x, y) { return ["A", "B", "C"].map(function (b, i) { return g(r(-17, -20, 34, 40, 6, ["#ffb3b3", "#ffe08a", "#b5e3b0"][i]) + F.t(0, 10, b, 28, T), "translate(" + (x + i * 42) + " " + (y + (i % 2 ? 4 : 0)) + ") rotate(" + [-5, 4, -3][i] + ")"); }).join(""); }
  function spaene(x, y, s) {                                    // Spitzerspäne
    var h = "", w = [[-46, 6, 10], [-30, -2, 40], [-14, 6, -20], [4, -4, 15], [20, 5, 60], [38, 0, -30], [52, 8, 20], [-22, -14, 70], [-4, -18, -10], [14, -16, 30], [30, -12, -50], [-8, -32, 20], [8, -30, -30], [0, -44, 10], [-60, 10, -20], [66, 12, 10]];
    w.forEach(function (q, i) { h += g(p("M-11 4 Q0 -14 11 4 Q0 -3 -11 4 Z", ["#f3d9ae", "#e8c48f", "#f7e6c6"][i % 3]) + l("M-11 4 Q0 -14 11 4", ["#ff6b6b", "#ffcf3d", "#6ab2f2"][i % 3], 2.6), "translate(" + q[0] + " " + q[1] + ") rotate(" + q[2] + ")"); });
    return F.setze(p("M-64 14 Q-40 -26 -4 -44 Q34 -28 66 14 Z", "#eed3a4") + h, { x: x, y: y, s: s || 1 }, 0, 14);
  }

  // Die Schnecke mit der Schultasche: (x, y) = Boden, schaut nach rechts (spiegel: nach links)
  function schnecke(x, y, s, spiegel, kl) { return '<g class="schnecke">' + F.setze(F.schnecke(36, 41, 1) + F.tasche(26, 13, 0.27, "#e5735f"), { x: x, y: y, s: s, spiegel: spiegel, kl: kl }, 36, 41) + "</g>"; }
  function glocke(x, y, zug) { return nur(g(g(l("M0 -14 V4", "#8a7a63", 5) + p("M-24 34 Q-22 2 0 2 Q22 2 24 34 Z", "#ffcf3d") + p("M-24 34 Q-22 2 0 2 Q-10 8 -11 34 Z", "#ffe59a") + r(-29, 31, 58, 8, 4, "#e0a91f") + k(0, 43, 6, "#b9790f"), "translate(" + x + " " + y + ")"), "", "a-klingel"), zug, "d2"); }

  BUECHER.push({
    id: "schule", ort: "erde", farbe: "#8cc6f7", farbe2: "#3b83c6",
    titel: { de: ["Mamp-fi geht", "in die Schu-le"], en: ["Mamp-fi goes", "to School"], ko: ["학교에 간", "맘피"] },
    bild: function () {
      return F.himmel() + F.sonne(352, 44, 20) + F.wolke(66, 46, 0.9) + F.huegel(60, 262, 180, 60, "#c3e99f") + F.schulhaus(200, 212, 1.02) + F.wiese(206, "#a9dc7c", 6) + p("M160 320 L186 206 H216 L262 320 Z", "#ecd9ae") +
        X("schlafi", { x: 160, y: 80, s: 0.34, dreh: -80, schatten: false }) + F.zzz(82, 62, 0.42) +
        g(X("stampfi", { x: 50, y: 272, s: 0.62, mund: "auf", armL: [6, 70] }), "", "a-huepf") + g(X("huepfi", { x: 122, y: 258, s: 0.6, mund: "auf", armL: [24, 60] }), "", "a-huepf2") +
        g(X("dampfi", { x: 280, y: 260, s: 0.6, augen: "froh" }), "", "a-huepf2") + g(X("stumpfi", { x: 352, y: 274, s: 0.62, mund: "auf", armR: [190, 60] }), "", "a-huepf") +
        M({ x: 196, y: 312, s: 0.84, augen: "froh", mund: "auf", armL: [34, 146], armR: [160, 140], armRvorn: true, handR: F.tuete(158, 214, 0.8, 12) });
    },
    woerter: [
      ["Mamp-fi", "Mamp-fi", "맘피", function () { return M({ x: 60, y: 112, s: 0.56 }); }],
      ["Stamp-fi", "Stomp-y", "쿵쿵이", function () { return X("stampfi", { x: 60, y: 112, s: 0.54 }); }],
      ["Damp-fi", "Puff-y", "모락이", function () { return X("dampfi", { x: 60, y: 112, s: 0.56 }); }],
      ["Stump-fi", "Stump-y", "몽당이", function () { return X("stumpfi", { x: 60, y: 112, s: 0.58 }); }],
      ["Hüp-fi", "Hop-py", "깡충이", function () { return X("huepfi", { x: 60, y: 113, s: 0.54 }); }],
      ["Schla-fi", "Snooz-y", "쿨쿨이", function () { return X("schlafi", { x: 60, y: 112, s: 0.56 }); }]
    ],
    seiten: [
      { de: ["Mamp-fi geht zur Schu-le.", "In die ers-te Klas-se!", "Er hat ei-ne Schul-tü-te.", "Sie ist grö-ßer als er."],
        en: ["Mamp-fi goes to school.", "It is his first day!", "He has a school cone.", "It is big-ger than he is."],
        ko: ["맘피가 학교에 가요.", "맘피는 1학년이에요!", "커다란 선물 고깔이 있어요.", "맘피보다 더 커요."], ton: "tapp|raschel|staun",
        bild: function () {
          return F.himmel() + F.sonne(44, 44, 20) + F.wolke(214, 34, 0.8) + F.huegel(340, 262, 180, 74, "#c3e99f") + F.schulhaus(308, 194, 0.66) + F.wiese(192, "#a9dc7c", 8) + F.baum(196, 204, 0.62) + p("M40 320 Q150 250 236 238 Q292 226 300 194 H316 Q322 240 268 262 Q214 284 210 320 Z", "#ecd9ae") +
            g(M({ x: 150, y: 304, s: 0.98, beine: "lauf", augen: "gross", blick: [-3, -5], brauen: "sorge", mund: "schief", armL: [60, 142], armR: [160, 140], hinten: F.tasche(158, 152, 0.92, "#ff8f3d"), mienen: [[2, { augen: "froh", mund: "auf", brauen: "" }, "d3"], [3, { augen: "gross", brauen: "hoch", mund: "o", blick: [-4, -8] }, "d3"]] }) + F.tuete(120, 312, 1.34, -8, "||a-wachs") +
              l("M200 252 Q176 262 146 250", F.ARTEN.mampfi.f.arm, 25) + l("M110 268 L84 262", F.ARTEN.mampfi.f.arm, 25), "", "a-reinl|a-wackel|") + nur(g(F.stern(26, 60, 13, 4, 4, "#fff") + F.stern(166, 74, 15, 4.5, 4, "#fff") + F.stern(150, 26, 10, 3, 4, "#fff"), "", "a-blitz"), 2) + schnecke(262, 310, 0.5) + F.blume(30, 306, 1) + F.blume(342, 296, 0.9, "#ffcf3d") + F.halme(372, 308, 1) + F.blume(376, 254, 0.7, "#6ab2f2");
        } },
      { de: ["Da ist die Klas-se.", "Der Bo-den wa-ckelt.", "BUMM! BUMM! BUMM!", "Wer ist das?", "Das ist Stamp-fi."],
        en: ["Here is the class.", "The floor shakes.", "BOOM! BOOM! BOOM!", "Who is that?", "That is Stomp-y."],
        ko: ["여기는 교실이에요.", "바닥이 흔들려요.", "*쿵! *쿵! *쿵!", "누구일까요?", "쿵쿵이예요!"], ton: "grummel|bumm|hoho",
        bild: function () {
          return g(zimmer(232) + fenster(24, 42) + abc(272, 48) + g(F.pult(80, 206, 128, 78) + g(F.stift(60, 178, -24, 40) + F.stift(104, 170, 30, 34, "#6ab2f2") + g(r(-22, -14, 44, 28, 3, "#ff6b6b") + r(-18, -10, 36, 20, 2, "#fff"), "translate(28 176) rotate(16)"), "", "a-huepf|a-huepf|"), "") + schnecke(96, 123, 0.44) + nur(g(F.t(262, 190, "?", 90, "#e5573f"), "", "a-huepf"), 1, "d3") +
            weg(l("M262 300 L238 284 L222 296 L204 282 M330 300 L352 284 L368 298 L390 284", "#b98a52", 5) + F.striche(296, 296, 66, 86, 7, 170, 370, "#fff", 6, "|a-blitz|") + F.staub(222, 306, 1, "|a-staub|") + F.staub(374, 306, 1, "|a-staub|") +
            g(X("stampfi", { x: 296, y: 298, s: 1.04, mund: "auf", armL: [4, 70], armR: [196, 70], beine: "steh", mienen: [[3, { augen: "froh", mund: "gross" }, "d3"]] }), "", "|a-stampf|a-lach"), 1, "d3") +
            g(M({ x: 144, y: 278, s: 0.74, augen: "gross", brauen: "hoch", mund: "o", armL: [10, 56], armR: [190, 56], beine: "sprung", blick: [5, -2], mienen: [[3, { augen: "froh", mund: "auf" }, "d3"]] }), "", "a-schreck||a-huepf") + l("M104 290 h-14 M184 290 h14", "#fff", 5), "", "a-beben|a-beben|");
        } },
      { de: ["Das ist Stump-fi.", "Sein Stift ist stumpf.", "Er spitzt und spitzt.", "Jetzt ist der Stift weg!"],
        en: ["This is Stump-y.", "His pen-cil is not sharp.", "He turns it and turns it.", "Now it is just a stump!"],
        ko: ["몽당이예요.", "연필이 뭉툭해요.", "깎고 또 깎아요.", "이제 몽당연필이 됐어요!"], ton: "kichern|spitz|hae",
        bild: function () {
          return zimmer(246, "#e3f2e1") + F.tafel(18, 20, 112, 78, F.t(74, 74, "Aa", 44, "#fff")) + abc(284, 44) +
            schnecke(88, 102, 0.42) + g(M({ x: 346, y: 300, s: 0.8, spiegel: true, augen: "gross", brauen: "hoch", mund: "o", blick: [6, 2], mienen: [[1, { mund: "lach", blick: [6, -2] }, "d3"], [2, { mund: "schief", brauen: "hoch", blick: [7, 5] }, "d3"]] }), "", "||a-schreck") +
            g(X("stumpfi", { x: 186, y: 272, s: 1.2, augen: "gross", brauen: "hoch", mund: "o", blick: [0, 8], armL: null, armR: null, schatten: false, mienen: [[1, { augen: "froh", mund: "auf" }, "d3"], [2, { augen: "auf", brauen: "boese", mund: "zaehne", blick: [0, 9] }, "d2"]] }), "", "a-nick||a-schreck") +
            F.pult(170, 238, 316, 90) + g(spaene(68, 240, 1.02), "", "|a-haeufel|") + g(spaene(286, 240, 0.6), "", "|a-haeufel|") + g(l("M118 204 L156 225", F.ARTEN.stumpfi.f.arm, 25) + l("M254 204 L218 225", F.ARTEN.stumpfi.f.arm, 25) + g(r(-16, -12, 32, 24, 5, "#7bd17b") + r(-10, -8, 20, 5, 2, "#4f9a4f"), "translate(170 223)") + nur(F.stift(238, 224, 180, 72, "#ffcf3d", true, 1.15), 1, "d3") + nur(g(F.stift(238, 224, 180, 72, "#ffcf3d", true, 1.15), "", "a-kuerzer"), 2, "d2") +
              weg(F.stift(198, 224, 180, 3, "#ffcf3d", true, 1.15), 3, "v5 d3"), "", "|a-zitter|") + nur(F.striche(203, 224, 12, 24, 8, 0, 315, "#ff8f3d", 5, "a-blitz") + g(F.t(262, 196, "?", 46, "#e5573f"), "", "a-huepf"), 3, "v5 d3");
        } },
      { de: ["BOING! BOING! BOING!", "Das ist Hüp-fi.", "Hüp-fi sagt: „Hal-lo!“", "Sie hängt an der Lam-pe."],
        en: ["BOING! BOING! BOING!", "This is Hop-py.", "Hop-py says, “Hel-lo!”", "She hangs from the lamp."],
        ko: ["*깡충! *깡충! *깡충!", "깡충이예요.", "깡충이가 말해요. “안녕!”", "전등에 매달려 있어요."], ton: "boing|kichern|quietsch",
        bild: function () {
          return zimmer(256, "#ffe7ee") + fenster(22, 60) + '<path d="M398 306 Q382 236 358 306 Q334 190 300 306 Q286 250 268 226" fill="none" stroke="#fff" stroke-width="6" stroke-dasharray="2 13" stroke-linecap="round"/>' +
            schnecke(36, 141, 0.42) + g(F.lampe(222, 26, 1.06) + g(X("huepfi", { x: 244, y: 268, s: 0.96, mund: "auf", augen: "froh", beine: "sprung", armL: [64, 0], biegL: [-14, 0], armR: [192, 84], ohrL: [8, 60], ohrR: [168, 14], dreh: 6, schatten: false, mienen: [[2, { augen: "auf", mund: "auf", blick: [-6, 2] }, "d3"], [3, { augen: "froh", mund: "gross" }, "d2"]] }), "", "a-lampensprung|a-lach|"), "", "||a-schaukel") +
            g(M({ x: 96, y: 304, s: 0.94, augen: "gross", blick: [7, -7], brauen: "hoch", mund: "auf", armR: [184, 78], armL: [18, 140], mienen: [[1, { augen: "gross", brauen: "hoch", mund: "o", blick: [7, 0] }], [2, { augen: "froh", mund: "auf" }, "d3"]] }), "", "|a-huepf|a-nick") + nur(F.sprechblase(288, 84, 104, 48, 268, 154, F.t(340, 117, "Hallo!", 27, T)), 2, "d3") + e(226, 300, 40, 6, "rgba(60,40,20,.13)");
        } },
      { de: ["Da schnarcht je-mand.", "Wer schnarcht da?", "Das ist Schla-fi.", "Er schläft auf dem Tisch.", "Die Schu-le fängt erst an!"],
        en: ["A loud snore.", "Who is snor-ing?", "This is Snooz-y.", "He sleeps on the desk.", "School has just be-gun!"],
        ko: ["*드르렁! *쿨쿨!", "누가 코를 골아요?", "쿨쿨이예요.", "책상 위에서 자요.", "학교는 이제 시작인데!"], ton: "schnarch|hae|glocke",
        bild: function () {
          return zimmer(250, "#e6e4fb") + F.tafel(196, 24, 178, 92, F.t(285, 82, "Hallo!", 38, "#fff")) + fenster(24, 30, 0.92) +
            F.pult(262, 230, 252, 90) + g(X("schlafi", { x: 332, y: 184, s: 0.92, dreh: -90, schatten: false, armL: [40, 170], armLvorn: true, armR: [172, 168], mund: "o" }), "", "a-atmen|a-atmen|a-wackel") + F.zzz(150, 158, 0.9, "a-steig||a-steig") + schnecke(62, 104, 0.44) + glocke(150, 14, 3) + nur(g(F.t(124, 142, "?", 50, "#e5573f"), "", "a-huepf"), 2, "d3") +
            g(M({ x: 82, y: 302, s: 0.96, augen: "halb", brauen: "hoch", mund: "schief", blick: [6, -1], armR: [122, 126], armRvorn: true, biegR: [26, 14], mienen: [[2, { augen: "gross", brauen: "hoch", mund: "o", blick: [8, -3] }, "d3"], [3, { augen: "zwinker", brauen: "hoch", mund: "zunge" }, "d3"]] }), "", "|a-nick|a-lach");
        } },
      { de: ["Frau Eu-le fragt:", "„Was ist 2 plus 2?“", "Da dampft ein Kopf.", "Das ist Damp-fi.", "Sie ruft: „Vier!“"],
        en: ["Mrs Owl asks,", "“What is 2 plus 2?”", "One head puffs and puffs.", "That is Puff-y.", "She shouts, “Four!”"],
        ko: ["부엉이 선생님이 물어봐요.", "“둘 더하기 둘은?”", "머리에서 김이 모락모락!", "모락이예요.", "모락이가 외쳐요. “넷!”"], ton: "klopf|pfff|stufe",
        bild: function () {
          return zimmer(248) + F.tafel(24, 22, 202, 122, statt(F.t(112, 96, "2 + 2 = ?", 38, "#fff"), F.t(112, 96, "2 + 2 = 4", 38, "#ffe08a"), 3, "v3 d3")) + fenster(292, 34, 0.94) + schnecke(324, 110, 0.44) +
            F.eule({ x: 74, y: 300, s: 0.86, zeigt: 34, schnabel: "auf", blick: [5, 2], handR: "", kl: "a-lach||a-nick", mienen: [[3, { augen: "froh", schnabel: "auf" }, "v5 d3"]] }) + g(l("M124 172 L150 118", "#a87040", 6), "", "a-wink||") +
            weg(g(F.dampf(228, 126, 1.05) + F.dampf(356, 120, 1.05), "", "|a-steig|"), 1, "d3") + g(X("dampfi", { x: 288, y: 304, s: 1.02, augen: "stern", mund: "auf", armR: [186, 44], armL: [14, 152], mienen: [[1, { augen: "auf", blick: [-7, -6], mund: "klein" }, "d3"], [2, { augen: "kneif", mund: "zaehne" }, "d3"]] }), "", "|a-zitter|a-huepf") + weg(F.striche(376, 140, 12, 24, 4, -120, 20, "#ff8f3d", 5, "||a-blitz"), [1, 2], "d3");
        } },
      { de: ["Frau Eu-le malt ein M.", "Al-le sum-men das M.", "Mamp-fi denkt an Es-sen.", "Er ruft: „Le-cker!“"],
        en: ["Mrs Owl draws an M.", "They all hum the M.", "Mamp-fi thinks of food.", "He cries, “Yum-my!”"],
        ko: ["선생님이 ㅁ을 써요.", "모두 말해요. “*음!”", "맘피도 말해요.", "“*음! 맛있다!”"], ton: "kreide|mmm|mampf",
        bild: function () {
          return zimmer(262, "#e3f2e1") + F.tafel(66, 18, 214, 150, g(g(F.t(172, 142, "M", 148, "#ffe08a"), "", "a-schreib||"), "", "|a-huepf|") + nur(k(112, 44, 17, "#3f7d62") + k(130, 32, 12, "#3f7d62") + k(100, 66, 12, "#3f7d62") + k(236, 126, 18, "#3f7d62") + k(222, 144, 12, "#3f7d62"), 3, "v3 d4")) + F.eule({ x: 344, y: 250, s: 0.82, spiegel: true, zeigt: 20, augen: "froh", mienen: [[3, { augen: "gross", schnabel: "auf" }, "v5 d3"]] }) + g(l("M294 138 L268 112", "#fff", 7), "", "a-malt||") + schnecke(96, 172, 0.42) +
            g(X("stampfi", { x: 60, y: 314, s: 0.66, mund: "strich", blick: [4, -6], mienen: [[2, { augen: "zu", mund: "strich" }, "d2"]] }), "", "|a-atmen|") + g(X("huepfi", { x: 300, y: 318, s: 0.62, mund: "strich", blick: [-4, -6], mienen: [[2, { augen: "zu", mund: "strich" }, "d2"]] }), "", "|a-atmen|") +
            g(M({ x: 186, y: 316, s: 0.94, augen: "herz", mund: "zunge", armL: [66, 158], armR: [134, 158], armLvorn: true, armRvorn: true, biegL: [-28, 0], biegR: [28, 0], mienen: [[1, { augen: "auf", mund: "lach", blick: [0, -8] }, "d2"], [2, { augen: "zu", mund: "strich" }, "d2"], [3, { augen: "herz", mund: "voll" }, "d3"]] }), "", "|a-atmen|a-lach") + weg(F.herz(114, 188, 0.7, "||a-steig") + F.herz(258, 196, 0.6, "||a-steig", "#ff9ec4"), 1, "d2");
        } },
      { de: ["End-lich ist Pau-se!", "Wo ist die Jau-se?", "Mamp-fi sucht und sucht.", "Oh! Er hat sie schon", "ges-tern ge-ges-sen."],
        en: ["It is break time!", "Where is his snack?", "Mamp-fi looks and looks.", "Oh no! He ate it", "yes-ter-day!"],
        ko: ["쉬는 시간이에요!", "간식은 어디 있을까요?", "맘피가 찾고 또 찾아요.", "아! 어제 다 먹었어요."], ton: "glocke|wuehl|knurr",
        bild: function () {
          return zimmer(232, "#fff1cf") + fenster(286, 34) + abc(48, 48) +
            g(M({ x: 190, y: 284, s: 1.06, augen: "gross", brauen: "sorge", mund: "traurig", armL: [40, 158], armR: [160, 158], armLvorn: true, armRvorn: true, blick: [0, 8], mienen: [[1, { augen: "froh", mund: "auf" }, "d3"], [3, { augen: "zu", brauen: "sorge", mund: "schief" }, "d4"]] }), "", "a-lach||") + schnecke(350, 115, 0.44) + glocke(232, 16, 1) +
            g(F.tasche(190, 318, 1.06, "#ff8f3d", true), "", "|a-wackel|") + l("M126 246 L144 250 M254 246 L236 250", F.ARTEN.mampfi.f.arm, 26) +
            weg(F.ziel(p("M54 150 h20 v30 q0 10 10 12 l14 4 q8 6 0 14 h-30 q-14 0 -14 -16 Z", "#ff9ec4") + l("M54 158 h20 M54 168 h20", "#fff", 4), 120, 60, "|a-wurf w1|") + F.ziel(F.stift(98, 108, -40, 42), 92, 124, "|a-wurf w3|") + F.ziel(k(300, 176, 19, "#ff6b6b") + p("M281 176 A19 19 0 0 1 319 176 Q300 184 281 176 Z", "#fff"), -110, 56, "|a-wurf w2|") + F.ziel(F.stift(330, 214, 24, 36, "#6ab2f2"), -140, 18, "|a-wurf w5|") +
              F.ziel(l("M42 236 h44 M48 228 v16 M56 226 v20 M64 226 v20 M72 229 v14", "#c9bba0", 4) + p("M86 236 l14 -9 v18 Z", "#c9bba0"), 120, -4, "|a-wurf w4|"), 1, "d3") + nur(F.gedanke(84, 74, 148, 112, 142, 152, M({ x: 78, y: 108, s: 0.36, augen: "froh", mund: "voll", schatten: false, armR: [186, 104], handR: F.brot(190, 98, 1.3) })), 3, "d4") +
            g(g(r(0, 0, 62, 34, 7, "#8fdcf7", rand("#3fa9d6", 3)) + r(6, 6, 50, 22, 4, "#e6f7fe") + k(18, 20, 2, "#c08544") + k(34, 16, 1.6, "#c08544") + k(44, 21, 2, "#c08544"), "translate(322 262)"), "", "||a-huepf");
        } },
      { de: ["Hüp-fi gibt ihm Brot.", "Damp-fi gibt ihm Sup-pe.", "Stump-fi gibt ihm", "ei-nen Stift.", "Mamp-fi isst al-les auf."],
        en: ["Hop-py gives him bread.", "Puff-y gives him soup.", "Stump-y gives him", "a pen-cil.", "Mamp-fi eats it all up."],
        ko: ["깡충이가 빵을 줘요.", "모락이가 수프를 줘요.", "몽당이가 연필을 줘요.", "맘피가 몽땅 먹어요!"], ton: "fang|schluerf|knusper",
        bild: function () {
          return F.himmel() + F.wolke(54, 40, 0.8) + F.wolke(352, 52, 0.7) + F.huegel(200, 268, 300, 70, "#c3e99f") + F.wiese(236, "#a9dc7c", 8) + F.baum(26, 236, 0.8) + F.baum(382, 230, 0.72) +
            g(X("stumpfi", { x: 356, y: 286, s: 0.78, armL: [30, 60], mienen: [[3, { augen: "gross", brauen: "hoch", mund: "o" }, "v8 d3"]] }), "", "||a-schreck v8") + g(X("dampfi", { x: 292, y: 308, s: 0.74, augen: "froh", armL: [56, 158] }), "", "|a-lach|") +
            g(M({ x: 166, y: 304, s: 1.02, augen: "froh", mund: "gross", armL: [22, 142], armR: [178, 142], mienen: [[1, { augen: "herz", mund: "voll" }, "v8 d2"], [2, { augen: "zu", mund: "voll" }, "v8 d2"], [3, { augen: "stern", mund: "voll" }, "v8 d3"]] }), "", "a-lach v8|a-lach v8|a-lach v8") + schnecke(226, 314, 0.52) +
            X("huepfi", { x: 48, y: 310, s: 0.84, mund: "lach", armR: [172, 104], armRvorn: true, handR: F.ziel(F.brot(186, 100, 1.05), 58, 40, "a-flieg||") }) + F.ziel(F.suppe(254, 268, 0.92, "|a-steig|"), -88, -8, "|a-flieg|") + F.ziel(F.stift(278, 172, 172, 46, "#ffcf3d", false, 1.25), -112, 68, "||a-flieg") + l("M302 180 L304 180", F.ARTEN.stumpfi.f.arm, 20);
        } },
      { de: ["In der Tü-te sind Kek-se.", "Je-der be-kommt ei-nen.", "Mamp-fi be-kommt zehn.", "Frau Eu-le sagt:", "„Oh, Mamp-fi!“"],
        en: ["In the cone: cook-ies!", "Ev-ery-one gets one.", "Mamp-fi gets ten.", "Mrs Owl says,", "“Oh, Mamp-fi!”"],
        ko: ["고깔 안에 과자가 있어요.", "모두 한 개씩 먹어요.", "맘피는 열 개 먹어요.", "선생님이 말해요.", "“아이고, 맘피야!”"], ton: "plopps|richtig|stapel",
        bild: function () {
          var turm = ""; for (var i = 0; i < 10; i++) turm += g(F.keksFlach(272 + (i % 3 - 1) * 2.5, 238 - i * 11.5, 23), "", "||a-stapel w" + (i + 1));
          return zimmer(246, "#ffe9d6") + fenster(20, 22, 0.8) + abc(284, 34) + schnecke(66, 87, 0.42) + F.eule({ x: 346, y: 262, s: 0.8, spiegel: true, augen: "gross", schnabel: "auf", kl: "||a-nein w8", mienen: [[1, { augen: "froh", schnabel: "zu" }, "d3"], [2, { augen: "froh", schnabel: "zu" }, "d3"]] }) +
            g(X("stampfi", { x: 40, y: 280, s: 0.58, augen: "froh" }), "", "|a-lach|") + g(X("huepfi", { x: 112, y: 270, s: 0.56, mienen: [[2, { augen: "froh", mund: "auf" }, "d3"], [3, { augen: "gross", mund: "o", blick: [6, -3] }, "v12 d3"]] }), "", "|a-lach|") + g(M({ x: 200, y: 296, s: 0.98, augen: "herz", mund: "zunge", blick: [4, 0], armL: [44, 150], armR: [164, 132], armRvorn: true, biegR: [16, 26], mienen: [[1, { augen: "stern", mund: "auf" }, "d3"]] }) + g(g(F.tuete(0, 0, 0.5, 180), "translate(196 38)"), "", "a-wackel||"), "", "a-lach||a-lach w9") + nur([[150, 78], [238, 88], [178, 56], [212, 104], [128, 116], [262, 60]].map(function (q, i) { return g(F.keks(q[0], q[1], 0.85), "", "a-konfetti w" + (i + 1)); }).join(""), 1, "d4") + g(F.keks(72, 218, 0.9), "", "|a-plopp|") + g(F.keks(128, 220, 0.9), "", "|a-plopp|") + nur(g(F.keks(320, 216, 0.9), "", "a-plopp"), 2, "d3") + F.pult(200, 244, 388, 80) + weg(turm + weg(F.striche(272, 112, 10, 20, 5, 200, 340, "#ff8f3d", 4), 3, "d3"), [1, 2], "d4");
        } },
      { de: ["Die Schu-le ist aus.", "Al-le lau-fen raus.", "BUMM! BOING! BUMM!", "Da-von wacht Schla-fi auf."],
        en: ["School is o-ver.", "They all run out.", "BOOM! BOING! BOOM!", "That wakes Snooz-y up."],
        ko: ["학교가 끝났어요.", "모두 밖으로 뛰어가요.", "*쿵! *깡충! *쿵!", "쿨쿨이가 잠에서 깨요."], ton: "schulschluss|radau|aufwach",
        bild: function () {
          var schlaeft = g(X("schlafi", { x: 164, y: 168, s: 0.86, dreh: -90, schatten: false, armL: [40, 170], armLvorn: true, armR: [172, 168], mund: "o" }), "", "a-atmen") + F.zzz(26, 142, 0.5);
          return g(zimmer(238, "#e6e4fb") + r(266, 52, 118, 192, 5, "#c58b52") + r(276, 60, 98, 184, 3, "#bfe8fb") + F.sonne(352, 90, 14) + F.huegel(326, 246, 60, 40, "#a9dc7c") + r(256, 238, 138, 10, 0, "#d9ae74") + F.t(325, 44, "AUS", 20, "#3f6fb5") +
            glocke(214, 18, 1) + g(X("dampfi", { x: 350, y: 238, s: 0.4, beine: "lauf", armL: [10, 70], armR: [190, 70], mund: "auf" }), "", "a-reinl|a-lach|") +
            g(X("huepfi", { x: 268, y: 206, s: 0.6, beine: "sprung", mund: "auf", augen: "froh", armL: [14, 60], armR: [186, 60], schatten: false }), "", "a-reinl|a-huepf|") +
            g(X("stampfi", { x: 330, y: 312, s: 0.68, spiegel: true, beine: "lauf", mund: "auf", armL: [6, 70], armR: [194, 70] }), "", "a-reinl v2|a-stampf|") + F.striche(330, 306, 58, 72, 3, 160, 200, "#fff", 5, "|a-blitz|") + F.staub(258, 310, 0.9, "|a-staub|") +
            g(X("stumpfi", { x: 222, y: 306, s: 0.62, beine: "lauf", mund: "auf", armL: [14, 80], armR: [186, 80] }), "", "a-reinl v1|a-lach|") + schnecke(92, 312, 0.56) + l("M178 268 h-20 M176 284 h-26", "#fff", 5) +
            fenster(20, 28, 0.8) + F.pult(92, 214, 168, 100) + weg(weg(g(X("schlafi", { x: 92, y: 214, s: 0.86, augen: "gross", mund: "o", armL: [4, 88], armR: [196, 88], schatten: false }), "", "||a-schreck v12") + F.striche(92, 130, 66, 80, 5, 205, 335, "#ff8f3d", 5, "||a-blitz v12"), [1, 2], "d4"), 3, "d1") +
            nur(schlaeft, [1, 2], "d4") + nur(schlaeft, 3, "d1"), "", "|a-beben|");
        } },
      { de: ["Schla-fi fragt:", "„Fängt die Schu-le an?“", "Al-le la-chen laut.", "Mamp-fi ruft:", "„Bis mor-gen, Freun-de!“"],
        en: ["Snooz-y asks,", "“Is it time for school?”", "They all laugh.", "Mamp-fi says,", "“See you to-mor-row!”"],
        ko: ["쿨쿨이가 물어봐요.", "“이제 학교 시작해?”", "모두 깔깔 웃어요.", "맘피가 말해요.", "“내일 또 만나!”"], ton: "hae|gelaechter|ruf",
        bild: function () {
          var staunt = function (blick) { return [[1, { augen: "gross", brauen: "hoch", mund: "o", blick: blick }, "d3"]]; };
          return F.grund("#ffd9b0", "#fff3dc") + F.sonne(56, 74, 26, true) + F.huegel(60, 262, 190, 70, "#cfe39a") + F.huegel(350, 262, 170, 60, "#c3dc8f") + F.schulhaus(262, 176, 0.72) + F.wiese(172, "#b7dc7e", 6) + p("M190 320 L250 172 H274 L350 320 Z", "#f0dcb0") +
            schnecke(205, 198, 0.44) + g(X("stampfi", { x: 50, y: 246, s: 0.62, augen: "froh", mund: "auf", mienen: staunt([6, 3]) }), "", "|a-lach|a-huepf") + g(X("dampfi", { x: 150, y: 226, s: 0.56, augen: "froh", mund: "auf", mienen: staunt([6, 4]) }), "", "|a-lach|a-huepf2") + g(X("huepfi", { x: 248, y: 228, s: 0.58, augen: "froh", mund: "auf", mienen: staunt([0, 6]) }), "", "|a-lach|a-huepf") +
            g(X("stumpfi", { x: 344, y: 244, s: 0.62, augen: "froh", mund: "auf", mienen: staunt([-8, 5]) }), "", "|a-lach|a-huepf2") +
            statt(g(M({ x: 108, y: 314, s: 0.74, augen: "froh", mund: "auf", armL: [4, 92], armR: [170, 150], mienen: staunt([7, 0]) }), "", "|a-lach|"), nur(M({ x: 108, y: 314, s: 0.74, augen: "froh", mund: "auf", armL: [-2, 84], armR: [170, 150] }), 3, "takt") + weg(M({ x: 108, y: 314, s: 0.74, augen: "froh", mund: "auf", armL: [30, 34], armR: [170, 150] }), 3, "takt"), 3, "d3") +
            g(X("schlafi", { x: 262, y: 314, s: 0.76, augen: "halb", brauen: "hoch", mund: "o", armL: [40, 156], armR: [182, 96], hinten: F.tasche(100, 172, 1.5, "#5b8def"), mienen: [[1, { augen: "gross", brauen: "hoch", mund: "o" }, "d3"], [2, { augen: "gross", brauen: "sorge", mund: "schief" }, "d3"]] }), "", "a-lach||") + g(F.t(299, 196, "?", 42, "#e5573f"), "", "a-huepf||");
        } }
    ],
    raetsel: [
      { seite: 4, de: ["Wer hängt an der Lam-pe?", "Hüp-fi", "Stamp-fi", "Frau Eu-le"],
        en: ["Who hangs from the lamp?", "Hop-py", "Stomp-y", "Mrs Owl"],
        ko: ["누가 전등에 매달려 있어요?", "깡충이", "쿵쿵이", "부엉이 선생님"] },
      { seite: 10, de: ["Was ist in der Tü-te?", "Kek-se", "Stif-te", "Kä-se"],
        en: ["What is in the cone?", "cook-ies", "pen-cils", "cheese"],
        ko: ["고깔 안에 뭐가 있어요?", "과자", "연필", "치즈"] },
      { seite: 5, de: ["Wer schläft in der Schu-le?", "Schla-fi", "Stump-fi", "Damp-fi"],
        en: ["Who sleeps at school?", "Snooz-y", "Stump-y", "Puff-y"],
        ko: ["누가 학교에서 자요?", "쿨쿨이", "몽당이", "모락이"] }
    ],
    malen: { de: "Mal ein neu-es Mons-ter für die Klas-se! Wie heißt es?", en: "Draw a new mon-ster for the class! What is its name?", ko: "새 친구를 그려 봐요! 이름은 뭐예요?" }
  });
})(FIGUREN);
