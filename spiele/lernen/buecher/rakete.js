// rakete.js — Buch „Mampfi baut eine Rakete“ (Weltraum, Teil 1: Bau und Start). Aufbau eines Buchs: siehe buch.js. Die Rakete selbst steht in weltraum.js.
// Zum Entdecken: Von Seite 6 an hängt der Zipfel von Schlafis Mütze aus der Tonne (er schläft darin; das verrät erst die letzte Seite), und an den Pizza-Flügeln
// fehlt immer mehr. Beides muss in neuen Bildern weitergehen. Teil 2 beginnt am Mond: Aus einem Krater schaut auf Seite 14 schon jemand heraus.
// Die Schnecke sitzt auf Seite 10 und 11 neben der Rakete, auf Seite 14 hängt sie daran; in Teil 3 (mond.js) ist sie die Einzige mit einem richtigen Raumhelm.

(function (F) {
  "use strict";
  var e = F.e, k = F.k, r = F.r, p = F.p, l = F.l, g = F.g, nur = F.nur, weg = F.weg, statt = F.statt, rand = F.rand, X = F.monster, M = function (o) { return X("mampfi", o); }, T = F.TINTE, A = F.ARTEN;

  function bauer(o) { var a = { kopf: F.bauhelm() }; for (var x in o) a[x] = o[x]; return M(a); }                 // Mampfi mit Bauhelm
  // Mampfis Rakete, fertig zusammengebaut; b: wie viel an den Flügeln fehlt [links, rechts], wer: Gesicht im Fenster
  function rakete(o, b, wer) { var a = { spitze: true, fenster: wer ? F.imFenster(0, -76, 35, wer) : true, fluegel: b, bunt: true, schlafi: "muetze" }; for (var x in o) a[x] = o[x]; return F.rakete(a); }
  var STERNE = [[24, 34, 2], [62, 78, 5], [118, 26, 2.4], [150, 92, 2], [196, 40, 4.6], [238, 20, 2], [262, 84, 2.2], [312, 44, 2], [352, 96, 5], [380, 30, 2.4], [30, 140, 2.2], [384, 150, 2], [92, 128, 2]];
  function nachtwiese(y, ohne) { return F.nacht() + F.sterne(STERNE.filter(function (q, i) { return !ohne || ohne.indexOf(i) < 0; })) + F.huegel(70, y + 46, 190, 78, "#5b8f86") + F.huegel(340, y + 50, 190, 84, "#548780") + F.wiese(y, "#6fae76", 7); }
  // Farbe auf Mampfi (in seinen eigenen Koordinaten)
  function bekleckert() { return F.kleckse([[52, 132, 11, "#ff6b6b"], [146, 128, 9, "#ffcf3d"], [84, 168, 9, "#6ab2f2"], [122, 158, 11, "#ff9ec4"], [60, 78, 7, "#6ab2f2"]]); }
  function laeuft(x, y, s) { return l("M" + x + " " + y + " q-7 9 0 18 q7 9 0 18", "#fff", 4.5 * (s || 1)); }

  BUECHER.push({
    id: "rakete", teil: 1, ort: "erde", farbe: "#b79cff", farbe2: "#6d4fc4",
    titel: { de: ["Mamp-fi baut", "ei-ne Ra-ke-te"], en: ["Mamp-fi builds", "a Rock-et"], ko: ["맘피의", "로켓 만들기"] },
    bild: function () {
      return nachtwiese(236, [0, 1, 2, 6]) + F.mond(62, 62, 34) + g(X("huepfi", { x: 356, y: 290, s: 0.62, augen: "froh", mund: "auf", armL: [16, 88], armR: [180, 60], handL: F.pinsel(16, 88, -30, "#ff6b6b", 1.1), beine: "sprung" }), "", "a-huepf2") +
        rakete({ x: 252, y: 298, s: 1.02, schatten: true }, [0, 1]) + g(bauer({ x: 108, y: 306, s: 1.02, augen: "froh", mund: "auf", armL: [12, 78], armR: [186, 96], handR: F.hammer(186, 96, 18, 1.05) }), "", "a-huepf");
    },
    woerter: [
      ["Mamp-fi", "Mamp-fi", "맘피", function () { return M({ x: 60, y: 112, s: 0.56 }); }],
      ["Mond", "moon", "달", function () { return r(5, 5, 110, 110, 16, "#2a3370") + F.sterne([[22, 24, 5], [98, 26, 2.2], [20, 92, 2.2], [102, 96, 4.6]]) + F.mond(60, 60, 34); }],
      ["In-ge-ni-eur", "en-gi-neer", "엔지니어", function () { return F.bauplan(88, 38, 0.5, 6) + bauer({ x: 50, y: 113, s: 0.55, armR: [188, 116], armRvorn: true, handR: F.stift(194, 100, -62, 54, "#ff8f3d", false, 1.2) }); }],
      ["Ton-ne", "bar-rel", "통", function () { return F.rakete({ x: 60, y: 108, s: 0.64 }); }],
      ["Ra-ke-te", "rock-et", "로켓", function () { return F.rakete({ x: 60, y: 108, s: 0.42, spitze: true, fenster: true, fluegel: [0, 0], bunt: true }); }],
      ["Damp-fi", "Puff-y", "모락이", function () { return X("dampfi", { x: 60, y: 112, s: 0.56 }); }]
    ],
    seiten: [
      { de: ["Der Mond ist rund.", "Der Mond ist gelb.", "Mamp-fi sagt:", "„Das ist ein Kä-se!", "Den will ich es-sen!“"],
        en: ["The moon is round.", "The moon is yel-low.", "Mamp-fi says,", "“That is a big cheese!", "I want to eat it!”"],
        ko: ["달은 동그래요.", "달은 노란색이에요.", "맘피가 말해요.", "“저건 치즈야!", "내가 먹을 거야!”"], ton: "glitzer|staun|mmm",
        bild: function () {
          return nachtwiese(244, [4, 5, 6, 7, 8]) + F.tanne(30, 250, 0.72, "#3f7a72", "#356a64") + F.tanne(72, 246, 0.5, "#3f7a72", "#356a64") + statt(F.mond(284, 104, 72, { kl: "a-rad||" }), k(284, 104, 96, "rgba(255,240,170,.14)") + k(284, 104, 84, "rgba(255,240,170,.18)") + g(F.kaese(284, 154, 1.95), "", "a-lach"), 2, "v2 d3") +
            g(M({ x: 128, y: 304, s: 1.16, blick: [6, -7], mund: "zunge", armL: [22, 140], armR: [182, 82], handR: g(l("M0 26 V-26", "#aab6c2", 7) + l("M-9 -48 V-32 Q-9 -24 0 -24 Q9 -24 9 -32 V-48 M0 -48 V-26", "#aab6c2", 5), "translate(184 74) rotate(16)"), mienen: [[1, { augen: "gross", brauen: "hoch", mund: "o", blick: [6, -9] }, "d3"], [2, { augen: "herz", mund: "auf" }, "v2 d3"]] }), "", "|a-schreck|a-huepf") +
            F.halme(236, 300, 1, "#5a9964") + F.halme(370, 296, 1, "#5a9964") + F.blume(330, 306, 0.8, "#fff") + F.blume(28, 308, 0.8, "#ff9ec4");
        } },
      { de: ["A-ber der Mond ist hoch.", "Die Lei-ter ist zu kurz.", "Mamp-fi sagt:", "„Ich bau-e ei-ne Ra-ke-te!“"],
        en: ["But the moon is high up.", "The lad-der is too short.", "Mamp-fi says,", "“I will build a rock-et!”"],
        ko: ["그런데 달이 너무 멀어요.", "사다리가 너무 짧아요.", "맘피가 말해요.", "“로켓을 만들 거야!”"], ton: "hopp|wackel|stufe",
        bild: function () {
          return nachtwiese(256, [1, 3, 4, 6, 7, 8, 9, 12]) + F.mond(338, 58, 34) + p("M-6 320 L10 120 Q-20 96 -10 70 L36 88 Q44 60 34 30 L52 34 Q58 70 48 104 Q60 128 96 124 L98 138 Q62 146 46 136 L60 320 Z", "#6b5a58") + k(20, 22, 44, "#3f7a72") + k(-4, 66, 34, "#3f7a72") + k(62, 22, 28, "#478a7f") +
            F.eule({ x: 82, y: 127, s: 0.4, augen: "gross", kl: "a-nein||", mienen: [[2, { augen: "kneif" }, "d2"]] }) +
            g(F.kiste(142, 252, 96, 54) + F.leiter(190, 252, 118, 74) + g(M({ x: 190, y: 138, s: 0.62, dreh: 5, blick: [6, -7], brauen: "hoch", mund: "zunge", armR: [192, 34], armL: [10, 78], schatten: false, mienen: [[2, { augen: "gross", brauen: "sorge", mund: "zaehne", blick: [0, 9] }, "d2"], [3, { augen: "stern", mund: "auf" }, "d4"]] }), "", "a-huepf||a-nick"), "", "|a-wackel|") +
            nur(F.gedanke(314, 178, 128, 100, 236, 82, F.bauplan(314, 178, 0.6, -4)), 3, "d4") +
            l("M136 200 q-8 9 0 18 M246 196 q8 9 0 18 M128 98 q-8 9 0 18", "#fff", 4) + g('<path d="M250 92 L296 72" fill="none" stroke="#fff" stroke-width="5" stroke-dasharray="1 12" stroke-linecap="round"/>', "", "a-blitz||") + F.halme(290, 304, 1, "#5a9964") + F.halme(112, 310, 1, "#5a9964");
        } },
      { de: ["Helm auf den Kopf!", "Stift in die Hand!", "Mamp-fi ist In-ge-ni-eur.", "Das Wort ist schwer.", "Bau-en ist leicht!"],
        en: ["Hel-met on! Pen-cil out!", "Mamp-fi is an en-gi-neer.", "That word is hard.", "Build-ing is eas-y!"],
        ko: ["머리에는 헬멧!", "손에는 연필!", "맘피는 엔지니어예요.", "참 어려운 말이에요.", "만들기는 쉬워요!"], ton: "klong|kreide|baustelle",
        bild: function () {
          return F.grund("#ffe9c4") + k(170, 176, 142, "#fff3dc") + r(0, 268, 400, 52, 0, "#d9a566") + r(0, 262, 400, 9, 0, "#e8bd84") + g(r(-62, -48, 124, 96, 4, "#3f74c2", rand("#fff", 3)), "translate(322 112) rotate(4) scale(1.12)") + F.bauplan(322, 112, 1.12, 4, "|a-schreib|") + k(322, 58, 5, "#e5484d") +
            r(18, 38, 92, 7, 3, "#c58b52") + g(g(F.saege(0, 0, 90, 0.62), "translate(40 52)"), "", "||a-klingel") + g(g(F.hammer(0, 0, 180, 0.78), "translate(84 78)"), "", "||a-klingel") + g(F.eimer(330, 300, 0.92, "#6ab2f2"), "", "||a-huepf") + g(F.kiste(268, 246, 34, 34), "", "||a-huepf2") +
            g(M({ x: 176, y: 302, s: 1.24, blick: [3, -2], mund: "auf", armR: null, armL: [18, 142], kopf: g(F.bauhelm(), "", "a-plopp||"), hinten: g(l("M154 112 Q169 112 184 112", A.mampfi.f.arm, 26) + F.stift(190, 92, -62, 62, "#ff8f3d", false, 1.15), "", "|a-kritzel|"), mienen: [[1, { augen: "gross", brauen: "hoch", mund: "o", blick: [0, -9] }, "d1"], [2, { augen: "auf", mund: "zunge", blick: [8, -5] }, "d2"], [3, { augen: "stern", mund: "auf" }, "d3"]] }), "", "||a-huepf") + F.stift(60, 300, 8, 44, "#7bd17b") + p("M226 306 l14 -8 l12 6 l-10 10 Z", "#fff") + p("M104 312 l12 -9 l10 9 l-12 7 Z", "#fff");
        } },
      { de: ["BUMM! BUMM! BUMM!", "Da kommt Stamp-fi.", "Er bringt ei-ne Ton-ne.", "Mamp-fi ruft: „Toll!", "Das wird die Ra-ke-te!“"],
        en: ["BOOM! BOOM! BOOM!", "Here comes Stomp-y.", "He has a big bar-rel.", "Mamp-fi says, “Great!", "That is our rock-et!”"],
        ko: ["*쿵! *쿵! *쿵!", "쿵쿵이가 와요.", "커다란 통을 가져와요.", "맘피가 외쳐요.", "“좋아! 이게 로켓이야!”"], ton: "bumm|klong|stufe",
        bild: function () {
          return g(F.himmel() + F.wolke(326, 42, 0.9) + F.huegel(80, 262, 190, 78, "#c3e99f") + F.huegel(340, 270, 180, 84, "#b5e08f") + F.baum(376, 236, 0.86) + F.wiese(236, "#a9dc7c", 6) +
            l("M96 304 L74 292 L58 302 L40 290 M172 304 L194 290 L210 300 L228 288", "#8fc266", 5) + F.striche(134, 300, 72, 94, 7, 170, 370, "#fff", 6, "a-blitz||") + F.staub(56, 308, 1, "a-staub||") + F.staub(214, 308, 1, "a-staub||") +
            g(X("stampfi", { x: 134, y: 304, s: 0.88, mund: "auf", blick: [2, -5], armL: [32, 0], armR: [168, 0], biegL: [-30, 0], biegR: [30, 0], mienen: [[2, { augen: "gross", brauen: "hoch", mund: "o", blick: [2, -9] }, "d3"]] }) + F.rakete({ x: 134, y: 156, s: 0.87, schlafi: "muetze", kl: "|a-wackel|" }) + l("M76 128 l3 0 M189 128 l3 0", A.stampfi.f.arm, 29), "", "a-stampf||a-lach") + F.zzz(206, 52, 0.46, "|a-steig|") +
            g(bauer({ x: 314, y: 302, s: 0.9, augen: "stern", mund: "auf", armL: [10, 64], armR: [190, 64], beine: "sprung", mienen: [[1, { augen: "gross", brauen: "hoch", mund: "o", blick: [-6, -3] }, "d2"], [2, { augen: "auf", brauen: "hoch", mund: "schief", blick: [-6, -9] }, "d3"]] }), "", "||a-huepf") + F.bauplan(252, 292, 0.4, -14), "", "a-beben||");
        } },
      { de: ["Die Spit-ze? Die Schul-tü-te!", "Das Fens-ter? Der Rei-fen!", "Die Flü-gel? Ei-ne Piz-za!", "Hüp-fi ruft: „Mamp-fi!", "Nicht es-sen!“"],
        en: ["The tip? The school cone!", "The win-dow? The ring!", "The wings? A piz-za!", "Hop-py shouts, “Mamp-fi!", "Do not eat it!”"],
        ko: ["꼭대기는? 선물 고깔!", "창문은? 튜브!", "날개는? 피자!", "깡충이가 외쳐요.", "“맘피야, 먹지 마!”"], ton: "hopp|gummi|mampf",
        bild: function () {
          return F.himmel() + F.wolke(66, 44, 0.8) + F.huegel(70, 262, 190, 78, "#c3e99f") + F.huegel(350, 268, 180, 84, "#b5e08f") + F.wiese(234, "#a9dc7c", 6) +
            F.rakete({ x: 206, y: 292, s: 0.98, schatten: true, spitze: true, spitzeKl: "a-plopp||", fenster: true, fensterKl: "|a-rad|", fluegel: [1, 0], fluegelKl: "|a-dick|", schlafi: "muetze" }) + F.zzz(256, 108, 0.32, "|a-steig|") +
            g(bauer({ x: 74, y: 304, s: 0.92, blick: [5, 2], mund: "voll", armL: [16, 146], armR: [156, 138], armRvorn: true, biegR: [18, 18], handR: g(p("M-14 12 L2 -24 L16 8 Z", "#ffd25c", rand("#e8a93a", 2.5)) + k(3, -3, 4.5, "#d6453a") + l("M-14 13 L16 9", "#d08d42", 7), "translate(150 122) rotate(18)"), handRoben: false, mienen: [[1, { augen: "auf", mund: "voll", blick: [7, -8] }, "d2"], [3, { augen: "froh", mund: "voll" }, "d3"]] }), "", "||a-lach") +
            g(k(128, 288, 3, "#e6ae67") + k(116, 300, 2.4, "#e6ae67") + k(136, 304, 2.6, "#ffd25c"), "", "||a-tropf") +
            g(X("huepfi", { x: 350, y: 288, s: 0.88, spiegel: true, brauen: "sorge", augen: "gross", mund: "auf", beine: "sprung", armL: [14, 70], armR: [182, 46], blick: [5, 2], mienen: [[1, { augen: "froh", mund: "auf" }, "d2"], [2, { augen: "froh", mund: "auf" }, "d3"], [3, { augen: "gross", brauen: "boese", mund: "gross", blick: [7, 2] }, "d3"]] }), "", "a-lach|a-lach|a-huepf") + e(350, 304, 36, 5, "rgba(60,40,20,.14)");
        } },
      { de: ["Stamp-fi klopft. BUMM!", "Stump-fi sägt. RITSCH!", "Hüp-fi malt. PLATSCH!", "Jetzt ist die Ra-ke-te bunt.", "Mamp-fi ist auch bunt."],
        en: ["Stomp-y ham-mers. BOOM!", "Stump-y saws. SCRATCH!", "Hop-py paints. SPLASH!", "Now the rock-et has dots.", "Mamp-fi has dots, too."],
        ko: ["쿵쿵이가 망치질해요. *쾅!", "몽당이가 톱질해요. *쓱싹!", "깡충이가 색칠해요. *철퍽!", "로켓이 알록달록해요.", "맘피도 알록달록해요!"], ton: "hammer|saege|platsch",
        bild: function () {
          var spritz = ""; [[262, 134, 7, "#ff6b6b"], [272, 60, 4.5, "#ffcf3d"], [282, 158, 5, "#6ab2f2"], [252, 176, 4.5, "#ff9ec4"], [150, 206, 5, "#6ab2f2"], [234, 212, 5.5, "#ffcf3d"], [246, 40, 4, "#7bd17b"], [140, 232, 4, "#7bd17b"], [252, 236, 4, "#ff6b6b"]].forEach(function (q) { spritz += k(q[0], q[1], q[2], q[3]); });
          return F.himmel() + F.wolke(52, 40, 0.8) + F.huegel(70, 254, 190, 78, "#c3e99f") + F.huegel(350, 262, 180, 84, "#b5e08f") + F.wiese(228, "#a9dc7c", 6) +
            rakete({ x: 204, y: 246, s: 0.86, schatten: true }, [1, 1]) +
            g(X("huepfi", { x: 316, y: 160, s: 0.66, augen: "froh", mund: "auf", beine: "sprung", armL: [2, 96], armR: [176, 64], handL: F.pinsel(0, 96, -58, "#ff6b6b", 1.3), schatten: false }) + F.eimer(371, 94, 0.6, "#ff6b6b"), "", "||a-huepf") + '<path d="M316 236 Q332 188 318 168" fill="none" stroke="#fff" stroke-width="5" stroke-dasharray="1 11" stroke-linecap="round"/>' +
            X("stampfi", { x: 64, y: 292, s: 0.76, mund: "auf", brauen: "boese", blick: [5, -1], armL: [2, 128], armR: null }) + g(g(l("M3 32 L-12 52", A.stampfi.f.arm, 24) + F.hammer(4, -6, 26, 1.05), "translate(122 188)"), "", "a-klopfen||") + F.striche(158, 146, 7, 20, 5, 120, 250, "#ff8f3d", 5, "a-blitz||") +
            F.kiste(290, 270, 88, 44) + X("stumpfi", { x: 352, y: 272, s: 0.64, blick: [-7, 6], mund: "strich", armL: null, armR: [172, 154], schatten: false, beine: "", kl: "|a-lach|", mienen: [[2, { augen: "kneif", mund: "zaehne" }, "d3"]] }) + r(250, 258, 146, 14, 3, "#e2b679", rand("#b98550", 2.5)) + l("M262 265 h40 M320 265 h60", "#c99a5b", 2.4) + g(F.saege(322, 248, 194, 0.66) + l("M336 222 L325 246", A.stumpfi.f.arm, 16), "", "|a-saegen|") + nur(g(k(300, 280, 2.6, "#e8bd84") + k(312, 288, 2, "#e8bd84") + k(290, 292, 2.2, "#e8bd84") + k(306, 300, 2.6, "#e8bd84") + k(320, 282, 2, "#e8bd84"), "", "a-tropf"), 2) +
            g(bauer({ x: 186, y: 316, s: 0.62, augen: "kneif", mund: "zaehne", armL: [8, 76], armR: [192, 76], kleid: bekleckert(), mienen: [[1, { augen: "auf", mund: "auf", blick: [-7, -6] }, "d2"], [2, { augen: "auf", mund: "auf", blick: [8, -2] }, "d2"]] }), "", "||a-zitter") + g(spritz, "", "||a-staub");
        } },
      { de: ["Zehn Bro-te kom-men mit.", "Damp-fi fragt:", "„Wo ist der Kä-se?“", "Mamp-fi lacht:", "„Der Kä-se ist doch o-ben!“"],
        en: ["Mamp-fi packs some bread.", "Ten big loaves!", "Puff-y asks, “No cheese?”", "Mamp-fi laughs.", "“The cheese is up there!”"],
        ko: ["맘피가 빵을 챙겨요.", "빵이 열 개예요!", "모락이가 물어봐요. “치즈는?”", "맘피가 웃어요.", "“치즈는 저 위에 있잖아!”"], ton: "stapel|hae|kichern",
        bild: function () {
          var brote = ""; [[0, 0], [1, 0], [2, 0], [3, 0], [0.5, 1], [1.5, 1], [2.5, 1], [1, 2], [2, 2], [1.5, 3]].forEach(function (q, i) { brote += g(F.laib(126 + q[0] * 44, 128 - q[1] * 20.5, 0.57), "", "a-stapel w" + (i + 1) + "||"); });
          return F.grund("#f59f8e", "#ffe6bd") + F.mond(342, 54, 34, { kl: "||a-huepf" }) + F.huegel(80, 262, 200, 78, "#b7d07e") + F.huegel(340, 268, 190, 84, "#a9c674") + F.wiese(238, "#9dc46c", 6) +
            rakete({ x: 52, y: 286, s: 0.84, schatten: true }, [1, 2]) +
            g(bauer({ x: 192, y: 310, s: 0.88, augen: "auf", blick: [6, -7], mund: "auf", armL: [6, 6], armR: [194, 6], biegL: [-16, 0], biegR: [16, 0], kleid: bekleckert(), mienen: [[1, { augen: "auf", mund: "zunge", blick: [0, -10] }, "d4"], [2, { augen: "auf", brauen: "hoch", mund: "o", blick: [8, 3] }, "d2"]] }) + r(100, 128, 184, 9, 4.5, "#c58b52") + brote + l("M110 140 l1 0 M273 140 l1 0", A.mampfi.f.arm, 23), "", "||a-wackel") +
            g(X("dampfi", { x: 326, y: 306, s: 0.84, augen: "auf", brauen: "hoch", blick: [-6, -5], mund: "o", armL: [66, 158], armLvorn: true, biegL: [-14, 16], armR: [186, 148], mienen: [[3, { augen: "gross", brauen: "hoch", mund: "auf", blick: [3, -9] }, "d3"]] }), "", "|a-guck|") + g(F.t(382, 176, "?", 40, "#e5573f"), "", "|a-huepf|");
        } },
      { de: ["Zehn! Neun! Acht!", "Sie-ben! Sechs! Fünf!", "Vier! Drei! Zwei! Eins!", "Die Ra-ke-te fliegt nicht.", "Sie hat kein Feu-er."],
        en: ["Ten! Nine! Eight!", "Sev-en! Six! Five!", "Four! Three! Two! One!", "The rock-et does not fly.", "It has no fire."],
        ko: ["십! 구! 팔! 칠! 육!", "오! 사! 삼! 이! 일!", "*발사!", "로켓이 안 날아가요.", "불이 없어요."], ton: "countdown|stotter|hae",
        bild: function () {
          return nachtwiese(232, [1, 3, 4, 6, 7, 8]) + [[58, 104, "3", "#ffcf3d", ""], [112, 82, "2", "#ff9ec4", " v3"], [304, 88, "1", "#7bd17b", " v8"], [352, 110, "0", "#6ab2f2", " v12"]].map(function (q) { return statt(g(F.t(q[0], q[1], q[2], 64, q[3]), "", "a-pop" + q[4] + "||"), g(F.t(q[0], q[1], "?", 64, q[3]), "", "a-huepf"), 3, "d3"); }).join("") +
            g(rakete({ x: 206, y: 284, s: 0.96, schatten: true }, [2, 2], { augen: "gross", brauen: "hoch", mund: "o", blick: [0, 7], mienen: [[1, { augen: "stern", mund: "auf" }, "d3"], [2, { augen: "kneif", mund: "zaehne" }, "d3"]] }), "", "|a-stotter|") + nur(F.qualm([[160, 292, 9], [150, 300, 7], [252, 294, 9], [264, 301, 7]], "a-staub"), 2, "d3") +
            X("stampfi", { x: 50, y: 296, s: 0.66, augen: "kneif", mund: "zaehne", armL: [20, 84], armR: [180, 84], armLvorn: true, armRvorn: true, biegL: [-26, 14], biegR: [26, 14], mienen: [[3, { augen: "gross", brauen: "hoch", mund: "o", blick: [7, -2] }, "d3"]] }) + X("stumpfi", { x: 118, y: 306, s: 0.54, augen: "kneif", mund: "zaehne", armL: [34, 92], armR: [166, 92], biegL: [-20, 10], biegR: [20, 10], armLvorn: true, armRvorn: true, mienen: [[3, { augen: "gross", brauen: "hoch", mund: "o", blick: [8, -3] }, "d3"]] }) +
            X("huepfi", { x: 304, y: 304, s: 0.6, augen: "kneif", mund: "zaehne", armL: [50, 92], armR: [150, 92], biegL: [-24, 8], biegR: [24, 8], armLvorn: true, armRvorn: true, mienen: [[3, { augen: "gross", brauen: "hoch", mund: "o", blick: [-7, -3] }, "d3"]] }) + X("dampfi", { x: 362, y: 298, s: 0.58, augen: "kneif", mund: "zaehne", armL: [28, 106], armR: [172, 106], biegL: [-20, 10], biegR: [20, 10], armLvorn: true, armRvorn: true, mienen: [[3, { augen: "gross", brauen: "hoch", mund: "o", blick: [-7, -2] }, "d3"]] }) +
            F.schnecke(226, 313, 0.62, false, "||a-lach");
        } },
      { de: ["Der Dra-che Stol-pi kommt.", "Er soll Feu-er ma-chen.", "HICKS! Sei-fen-bla-sen!", "Die Ra-ke-te fliegt nicht.", "A-ber sie ist jetzt sau-ber."],
        en: ["Bump-y the drag-on comes.", "He tries to make fire.", "HIC! Bub-bles!", "The rock-et does not fly.", "But it is clean."],
        ko: ["용 꽈당이가 와요.", "“내가 불을 뿜을게!”", "*딸꾹! 비눗방울만 나와요.", "로켓이 안 날아가요.", "그래도 깨끗해졌어요!"], ton: "bumm|hicks|glitzer",
        bild: function () {
          return nachtwiese(236, [4, 6, 7, 8]) + rakete({ x: 294, y: 290, s: 0.94, schatten: true, kl: "||a-lach" }, [2, 2], { augen: "froh", mund: "auf", mienen: [[1, { augen: "auf", mund: "lach", blick: [-9, 3] }, "d3"], [2, { augen: "gross", brauen: "hoch", mund: "o", blick: [-9, -3] }, "d3"]] }) +
            g(F.stern(246, 172, 15, 4.4, 4, "#fff") + F.stern(346, 214, 13, 4, 4, "#fff") + F.stern(262, 262, 11, 3.4, 4, "#fff") + F.stern(330, 96, 13, 4, 4, "#fff") + F.stern(272, 104, 10, 3, 4, "#fff"), "", "||a-blitz") +
            g(F.drache({ x: 104, y: 306, s: 0.96, mund: "o", augen: "gross", brauen: "hoch", armL: [70, 188], armR: [196, 188], armLvorn: true, armRvorn: true, mienen: [[1, { mund: "auf", augen: "doof" }, "d3"], [3, { mund: "auf", augen: "froh" }, "d3"]] }), "", "a-reinl|a-schreck|a-lach") +
            weg(g(F.blase(158, 152, 14) + F.blase(190, 122, 21) + F.blase(226, 144, 13) + F.blase(214, 76, 18) + F.blase(172, 64, 11) + F.blase(262, 54, 13) + F.blase(308, 34, 17) + F.blase(362, 66, 14) + F.blase(376, 148, 18) + F.blase(238, 216, 15) + F.blase(362, 236, 12) + F.blase(130, 40, 9) + F.blase(248, 104, 8) + F.blase(208, 184, 9), "", "|a-steig|"), 1, "d3") +
            F.halme(196, 306, 1, "#5a9964") + F.schnecke(378, 312, 0.56, true, "a-schreck||");
        } },
      { de: ["Da sagt Damp-fi:", "„Ich ma-che Dampf!“", "Sie steht auf dem Kopf.", "Mamp-fi fragt:", "„Was ist 100 plus 100?“"],
        en: ["Puff-y says,", "“I can make steam!”", "She stands on her head.", "Mamp-fi asks,", "“What is 100 plus 100?”"],
        ko: ["모락이가 말해요.", "“내가 김을 뿜을게!”", "모락이가 물구나무를 서요.", "맘피가 물어봐요.", "“백 더하기 백은?”"], ton: "pfff|wackel|hae",
        bild: function () {
          return nachtwiese(232, [0, 1, 2, 3, 6]) + F.kiste(148, 214, 46, 74) + F.kiste(280, 214, 46, 74) +
            rakete({ x: 237, y: 210, s: 0.8, kl: "|a-wackel|", dampfi: { kl: "|a-wackel|a-nick", blick: [0, -4], mund: "lach", armL: [0, 40], armR: [200, 40], biegL: [-12, -4], biegR: [12, -4], mienen: [[1, { augen: "froh", mund: "auf" }, "d3"], [2, { augen: "gross", brauen: "hoch", mund: "o" }, "d3"], [3, { augen: "auf", brauen: "hoch", mund: "schief", blick: [6, 6] }, "d4"]] } }, [2, 3], { augen: "gross", brauen: "hoch", mund: "auf", blick: [0, 7], mienen: [[1, { augen: "froh", mund: "lach" }, "d3"], [2, { augen: "gross", brauen: "hoch", mund: "o", blick: [0, 9] }, "d3"]] }) +
            nur(F.dampf(190, 286, 0.62, "a-steig") + F.dampf(284, 286, 0.62, "a-steig"), 1) + weg(g(F.sprechblase(18, 34, 152, 54, 208, 136, F.t(94, 71, "100 + 100 = ?", 21, T)), "", "||a-huepf"), [1, 2], "d3") +
            X("huepfi", { x: 66, y: 298, s: 0.78, augen: "gross", brauen: "hoch", mund: "o", blick: [6, 1], armL: [20, 84], armR: [180, 84], mienen: [[1, { augen: "froh", mund: "auf" }, "d3"], [3, { augen: "wirr", mund: "schief" }, "d3"]] }) + F.drache({ x: 366, y: 306, s: 0.62, augen: "gross", mund: "schief", brauen: "hoch", blick: [-6, 2], mienen: [[1, { augen: "froh", mund: "auf" }, "d3"], [3, { augen: "wirr", mund: "schief" }, "d3"]] }) + e(237, 292, 50, 6, "rgba(20,40,40,.2)");
        } },
      { de: ["Damp-fi denkt und denkt.", "Ihr Kopf dampft.", "PFFFFFT! WUSCH!", "Die Ra-ke-te fliegt!", "Damp-fi ruft: „200!“"],
        en: ["Puff-y thinks and thinks.", "Her head puffs steam.", "PFFFFFT! WHOOSH!", "The rock-et flies!", "Puff-y shouts, “200!”"],
        ko: ["모락이가 열심히 생각해요.", "머리에서 김이 나요.", "*푸슈슈! *슈우웅!", "로켓이 날아가요!", "모락이가 외쳐요. “이백!”"], ton: "brodel|rakete|stufe",
        bild: function () {
          return nachtwiese(262, [3, 4, 5, 6]) + F.mond(58, 58, 30) + weg(l("M124 44 V104 M98 104 V156 M292 30 V84 M318 58 V104 M138 146 V186 M268 196 V226", "#fff", 5, 'opacity=".7"'), 1, "d3") + nur(F.gedanke(92, 178, 132, 84, 172, 288, F.t(92, 186, "100 + 100", 20, T)), 1, "d3") +
            F.qualm([[96, 306, 22], [132, 294, 26], [172, 286, 30], [214, 282, 32], [256, 290, 28], [292, 302, 24], [152, 314, 24], [206, 314, 28], [262, 316, 24]], "a-dick|a-staub|") +
            g(F.qualm([[186, 240, 7], [181, 252, 9.5], [176, 267, 12], [226, 240, 7], [231, 252, 9.5], [236, 267, 12]]) + rakete({ x: 206, y: 176, s: 0.67, dampfi: { augen: "stern", mund: "auf", armL: [6, 78], armR: [194, 78] } }, [2, 3], { augen: "froh", mund: "auf", mienen: [[1, { augen: "gross", brauen: "hoch", mund: "zaehne", blick: [0, 8] }, "d3"], [2, { augen: "gross", brauen: "hoch", mund: "gross" }, "d2"]] }) + weg(g(F.sprechblase(276, 126, 90, 46, 224, 200, F.t(321, 159, "200!", 27, "#c94f4f")), "", "||a-pop"), [1, 2], "d3"), "", "a-zuendet|a-start|a-schaukeln") +
            g(F.drache({ x: 312, y: 324, s: 0.42, augen: "froh", mund: "auf", armL: [30, 110], armR: [230, 110], schatten: false }), "", "||a-huepf") + g(X("stumpfi", { x: 108, y: 322, s: 0.44, augen: "froh", mund: "auf", armL: [10, 70], armR: [190, 70], schatten: false, mienen: [[1, { augen: "gross", brauen: "hoch", mund: "o", blick: [9, -3] }, "d3"]] }), "", "||a-huepf2") +
            g(X("stampfi", { x: 42, y: 318, s: 0.6, augen: "froh", mund: "auf", armL: [6, 60], armR: [194, 60], schatten: false, mienen: [[1, { augen: "gross", brauen: "hoch", mund: "o", blick: [7, -3] }, "d3"]] }), "", "|a-huepf|a-huepf") + g(X("huepfi", { x: 370, y: 318, s: 0.6, augen: "froh", mund: "auf", armL: [20, 60], armR: [180, 60], schatten: false, mienen: [[1, { augen: "gross", brauen: "hoch", mund: "o", blick: [-7, -3] }, "d3"]] }), "", "|a-huepf2|a-huepf2");
        } },
      { de: ["Die Er-de ist ganz klein.", "Der Mond ist ganz groß.", "CHRRR!", "Wer schnarcht da?", "Schla-fi ist auch da-bei!"],
        en: ["The Earth is ver-y small.", "The moon is ver-y big.", "ZZZZZ! Who is snor-ing?", "Snooz-y came, too!"],
        ko: ["지구가 아주 작아요.", "달이 아주 커요.", "*드르렁! 누가 코를 골아요?", "쿨쿨이도 같이 왔어요!"], ton: "weite|staun|schnarch",
        bild: function () {
          var krater = function (x, y) { return e(x, y, 24, 17, "#e0a93a") + F.kreisschnitt(x, y - 9, 26, statt(k(x - 9, y - 5, 9, "#fff") + k(x + 10, y - 5, 9, "#fff") + k(x - 12, y - 3, 4.4, T) + k(x + 7, y - 3, 4.4, T), l("M" + (x - 16) + " " + (y - 5) + " q7 6 14 0 M" + (x + 3) + " " + (y - 5) + " q7 6 14 0", T, 3), 2, "lid") + l("M" + (x - 9) + " " + (y - 14) + " L" + (x - 14) + " " + (y - 26) + " M" + (x + 10) + " " + (y - 14) + " L" + (x + 15) + " " + (y - 26), "#8f7fd1", 3.4) + k(x - 14, y - 27, 4, "#ff9ec4") + k(x + 15, y - 27, 4, "#ff9ec4")) + p("M" + (x - 24) + " " + y + " A24 17 0 0 0 " + (x + 24) + " " + y + " Q" + x + " " + (y + 10) + " " + (x - 24) + " " + y + " Z", "#ffe27a"); };
          return F.nacht("#141b44", "#3d3277") + F.sterne([[26, 34, 5], [70, 96, 2.2], [118, 30, 2.4], [36, 158, 2.2], [92, 188, 4.6], [212, 22, 2.2], [196, 296, 5], [262, 268, 2.4], [330, 302, 2.2], [382, 262, 5], [150, 66, 2], [18, 226, 2], [296, 232, 2]]) + g(F.mond(366, 92, 100) + krater(318, 116), "", "|a-wachs|") +
            g(F.erde(44, 280, 25), "", "a-fern||") + F.qualm([[70, 274, 4], [82, 268, 5.5], [96, 272, 6]], "a-steig|a-steig|") +
            g(rakete({ x: 146, y: 230, s: 0.74, dreh: 34, schlafi: "da", dampfi: { augen: "froh", mund: "auf" } }, [3, 3], { augen: "stern", mund: "zunge", mienen: [[1, { augen: "gross", brauen: "hoch", mund: "o", blick: [-7, 8] }, "d3"], [2, { augen: "herz", mund: "zunge" }, "d3"], [3, { augen: "gross", brauen: "hoch", mund: "schief", blick: [0, -9] }, "d4"]] }) + g(F.raumschnecke(0, 0, 0.78, { ohneHelm: true, blick: [2.6, -0.6], mund: "o" }), "translate(146 230) rotate(34) scale(.74) translate(-53 -62) rotate(-90)"), "", "a-schaukeln||a-atmen") + F.zzz(142, 86, 0.78, "||a-steig");
        } }
    ],
    raetsel: [
      { seite: 1, de: ["Was ist der Mond für Mamp-fi?", "ein Kä-se", "ein Ball", "ein Ei"],
        en: ["What is the moon to Mamp-fi?", "a big cheese", "a ball", "an egg"],
        ko: ["맘피는 달이 뭐라고 했어요?", "치즈", "공", "달걀"] },
      { seite: 5, de: ["Was sind die Flü-gel?", "ei-ne Piz-za", "ein Rei-fen", "ein Helm"],
        en: ["What are the wings?", "a piz-za", "a ring", "a hel-met"],
        ko: ["날개는 뭐로 만들었어요?", "피자", "튜브", "헬멧"] },
      { seite: 11, de: ["Wo-mit fliegt die Ra-ke-te?", "mit Dampf", "mit Feu-er", "mit Sei-fen-bla-sen"],
        en: ["What makes the rock-et fly?", "steam", "fire", "bub-bles"],
        ko: ["로켓은 무엇으로 날아가요?", "김", "불", "비눗방울"] }
    ],
    malen: { de: "Wer wohnt auf dem Mond? Mal es!", en: "Who lives on the moon? Draw it!", ko: "달에는 누가 살까요? 그려 봐요!" }
  });
})(FIGUREN);
