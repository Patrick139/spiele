// skateboard.js — Buch „Mampfi am Skateboard“. Aufbau eines Buchs: siehe buch.js. Bretter, Helm und Rampen stehen in park.js.
// Der Witz: Mampfi hält das Brett für ein Jausenbrett (Englisch: cheese board; Koreanisch: ein Esstisch auf Rädern). Danach halten ihn alle für einen Könner,
// dabei will er nur sein Käsebrot, das vorne auf dem Brett mitfährt.
// Zum Entdecken: Der Helm war auf Seite 4 noch Salatschüssel (deshalb hängt danach ein Blatt heraus), und die Sonnenbrille gehört eigentlich Stampfi (Seite 8).

(function (F) {
  "use strict";
  var e = F.e, k = F.k, r = F.r, p = F.p, l = F.l, g = F.g, nur = F.nur, weg = F.weg, statt = F.statt, rand = F.rand, X = F.monster, M = function (o) { return X("mampfi", o); }, T = F.TINTE, A = F.ARTEN;

  // Jemand steht auf einem Skateboard: (x, y) ist der Boden unter dem Brett; wer: Figur, m: Angaben zur Figur, brot: Stelle auf dem Brett (0 Mitte, 60 vorne), brett: Angaben zum Brett
  function faehrt(o) {
    var s = o.s || 1, b = s * (o.gross || 1.14), oben = -F.BRETT * b, m = { x: o.steht === undefined ? -14 * s : o.steht * s, y: oben, s: s, schatten: false }, x, bretter = { x: 0, y: 0, s: b };
    if (!o.wer) m.kopf = F.skatehelm(o.salat) + (o.brille ? F.sonnenbrille() : "");
    for (x in o.m) m[x] = o.m[x]; for (x in o.brett) bretter[x] = o.brett[x];
    var h = F.skateboard(bretter) + X(o.wer || "mampfi", m) + (o.brot === undefined ? "" : g(F.kaesebrot({ x: o.brot * b, y: oben + 1, s: 0.86 * s }), "", o.brotKl));
    h = g((o.schatten ? e(0, 2, 78 * b, 6, "rgba(60,40,20,.14)") : "") + h, "translate(" + o.x + " " + o.y + ")" + (o.dreh ? " rotate(" + o.dreh + ")" : ""));
    return o.kl ? g(h, "", o.kl) : h;
  }
  function park(y, zaun, dahinter) { return F.skatepark(y, zaun, dahinter); }
  function wiese(y) { return F.himmel() + F.wolke(66, 42, 0.8) + F.wolke(320, 36, 0.8) + F.huegel(80, y + 28, 190, 70, "#c3e99f") + F.huegel(340, y + 32, 190, 78, "#b5e08f") + F.wiese(y, "#a9dc7c", 6); }
  function kruemel(liste) { return liste.map(function (q, i) { return k(q[0], q[1], 2.2 + i % 3, i % 2 ? "#ffcf3d" : "#d8954a"); }).join(""); }

  BUECHER.push({
    id: "skateboard", ort: "erde", farbe: "#a6e07c", farbe2: "#4c9a3a",
    titel: { de: ["Mamp-fi", "am Skate-board"], en: ["Mamp-fi", "on a Skate-board"], ko: ["맘피의", "스케이트보드"] },
    bild: function () {
      return park(236, true, X("stumpfi", { x: 40, y: 256, s: 0.5, augen: "froh", mund: "auf", armL: [10, 70], armR: [190, 70] }) + X("dampfi", { x: 362, y: 258, s: 0.5, augen: "froh", mund: "auf", armL: [10, 80], armR: [190, 80] })) + F.rampe(-14, 306, 118, 92) +
        '<path d="M108 208 Q150 128 220 116" fill="none" stroke="#fff" stroke-width="6" stroke-dasharray="1 13" stroke-linecap="round"/>' +
        faehrt({ x: 226, y: 246, s: 1.04, dreh: -13, brille: true, kl: "a-flug", m: { mund: "auf", armL: [4, 74], armR: [196, 70] } }) + g(F.kaesebrot({ x: 350, y: 122, s: 0.9, dreh: -16 }), "", "a-huepf") + F.striche(350, 112, 38, 50, 5, 200, 340, "#ff8f3d", 5, "a-blitz") + e(236, 300, 74, 7, "rgba(60,40,90,.16)");
    },
    woerter: [
      ["Mamp-fi", "Mamp-fi", "맘피", function () { return M({ x: 60, y: 112, s: 0.56 }); }],
      ["Skate-board", "skate-board", "스케이트보드", function () { return F.skateboardUnten(60, 60, 0.7, 26); }],
      ["Helm", "hel-met", "헬멧", function () { return g(F.skatehelm(false, 0, true), "translate(-32 8) scale(.92)"); }],
      ["Brot", "bread", "빵", function () { return F.laib(60, 86, 1.32); }],
      ["Kä-se", "cheese", "치즈", function () { return F.kaese(60, 98, 1.3); }],
      ["Ram-pe", "ramp", "점프대", function () { return F.rampe(8, 104, 102, 82); }]
    ],
    seiten: [
      { de: ["Hüp-fi hat ein Ge-schenk.", "Mamp-fi packt es aus.", "Ein Brett mit vier Rä-dern!", "Und ein Helm."],
        en: ["Hop-py has a pre-sent.", "Mamp-fi o-pens it.", "It is a board with wheels!", "And a hel-met."],
        ko: ["깡충이가 선물을 줘요.", "맘피가 열어 봐요.", "바퀴 달린 판자예요!", "헬멧도 있어요."], ton: "stufe|vier|hopp",
        bild: function () {
          return wiese(226) + F.baum(26, 228, 0.8) + F.blume(120, 306, 0.9) + F.blume(384, 236, 0.8, "#ffcf3d") +
            g(X("huepfi", { x: 74, y: 292, s: 0.9, augen: "froh", mund: "auf", beine: "sprung", armL: [18, 70], armR: [182, 78] }), "", "a-huepf||") + e(74, 306, 38, 5, "rgba(60,40,20,.14)") +
            g(F.schachtel(336, 304, 0.94, g(g(F.skatehelm(false, 0, true), "translate(-62 -114) scale(.62)"), "", "||a-toast")), "", "a-wackel||") + F.schleife(262, 296, 0.62, -12) +
            statt(g(M({ x: 206, y: 302, s: 1.04, augen: "gross", brauen: "hoch", blick: [0, -6], mund: "auf", armL: [42, 8], armR: [158, 8], biegL: [-30, 0], biegR: [30, 0], mienen: [[3, { augen: "gross", brauen: "hoch", mund: "o", blick: [9, 2] }, "d3"]] }) + F.skateboardUnten(206, 82, 1.06, 90) + l("M146 102 l2 0 M265 102 l2 0", A.mampfi.f.arm, 27), "", "|a-lach|"),
              g(M({ x: 206, y: 302, s: 1.04, augen: "stern", mund: "auf", armL: [16, 92], armR: [184, 92] }), "", "a-huepf2"), 1, "d3") +
            [[164, 34, "1", "#e5484d", 1], [248, 34, "2", "#ff8f3d", 3], [164, 130, "3", "#4f9a4f", 5], [248, 130, "4", "#8668d8", 7]].map(function (q) { return nur(g(k(q[0], q[1], 17, "#fff", rand(q[3], 4)) + F.t(q[0], q[1] + 9, q[2], 25, q[3]), "", "a-pop w" + q[4]), 2, "d4"); }).join("");
        } },
      { de: ["Mamp-fi ruft: „Toll!", "Ein Jau-sen-brett!“", "Er holt Brot und Kä-se.", "Hüp-fi lacht: „Nein!", "Ein Skate-board!“"],
        en: ["He gets bread and cheese.", "He says,", "“A cheese board!”", "Hop-py laughs. “No!", "It is a skate-board!”"],
        ko: ["맘피가 빵과 치즈를 올려요.", "“바퀴 달린 밥상이다!”", "깡충이가 웃어요. “아니야!", "그건 스케이트보드야!”"], ton: "mmm|plopps|kichern",
        bild: function () {
          var gabel = g(l("M0 26 V-22", "#aab6c2", 7) + l("M-9 -44 V-28 Q-9 -20 0 -20 Q9 -20 9 -28 V-44 M0 -44 V-22", "#aab6c2", 5), "translate(6 92) rotate(-10)"), messer = g(l("M0 26 V-8", "#8d6240", 9) + p("M-5 -8 V-52 Q9 -46 7 -8 Z", "#c9d5e0"), "translate(194 92) rotate(12)");
          return wiese(214) + F.baum(376, 218, 0.8) + F.blume(18, 246, 0.8, "#ffcf3d") +
            g(M({ x: 164, y: 274, s: 1.16, blick: [2, 7], mund: "zunge", armL: [8, 104], armR: [192, 104], handL: g(gabel, "", "a-klopf||"), handR: g(messer, "", "a-klopf v1||"), mienen: [[1, { augen: "herz", mund: "zunge" }, "d3"], [3, { augen: "gross", brauen: "hoch", mund: "schief", blick: [8, 0] }, "d3"]], kleid: p("M62 136 Q100 154 138 136 L146 186 Q100 204 54 186 Z", "#fff", rand("#e6dcc8", 2)) + [[80, 160], [104, 168], [124, 156], [92, 182], [116, 184]].map(function (q) { return k(q[0], q[1], 4, "#ff8a8a"); }).join("") }), "", "a-lach||") +
            g(X("huepfi", { x: 336, y: 298, s: 0.96, spiegel: true, augen: "froh", mund: "auf", armL: [66, 152], armLvorn: true, biegL: [-14, 4], armR: [186, 96], mienen: [[1, { augen: "auf", mund: "lach", blick: [6, 4] }, "d3"], [2, { augen: "gross", brauen: "hoch", mund: "o", blick: [6, 7] }, "d3"]] }), "", "||a-lach") +
            F.skateboard({ x: 164, y: 304, s: 1.42 }) + g(F.laib(100, 267, 0.82), "", "|a-stapel|") + g(F.kaese(166, 267, 0.86), "", "|a-stapel w1|") + g(F.kaesebrot({ x: 224, y: 266, s: 0.72 }), "", "|a-stapel w2|") + g(F.gurke(124, 262, 0.62, -8), "", "|a-stapel w3|") + g(F.radieschen(202, 261, 0.62), "", "|a-stapel w4|") + g(F.radieschen(142, 262, 0.55), "", "|a-stapel w5|") +
            g(k(74, 30, 17, "#8fd36a") + k(100, 22, 19, "#7cc45a") + k(126, 30, 17, "#8fd36a") + k(88, 24, 9, "#e5484d") + k(114, 20, 8, "#e5484d") + g(F.skatehelm(false, 0, true), "rotate(180 100 48)"), "translate(-12 258) scale(.5)");
        } },
      { de: ["Das Brett rollt los.", "Das Brot rollt mit.", "Mamp-fi ruft: „Halt!", "Das ist mein Brot!“"],
        en: ["The board rolls a-way.", "The bread rolls, too.", "Mamp-fi shouts, “Stop!", "That is my bread!”"],
        ko: ["보드가 굴러가요.", "빵도 같이 굴러가요.", "맘피가 외쳐요. “멈춰!", "그건 내 빵이야!”"], ton: "rollen|boing|ruf",
        bild: function () {
          return F.himmel() + F.sonne(352, 46, 20) + F.wolke(180, 42, 0.8) + F.huegel(80, 240, 190, 66, "#c3e99f") + F.huegel(340, 262, 190, 78, "#b5e08f") + F.baum(30, 214, 0.74) + p("M0 214 Q200 212 400 262 V320 H0 Z", "#a9dc7c") + p("M0 246 Q200 246 400 292 V320 H0 Z", "#ecd9ae") +
            X("huepfi", { x: 44, y: 254, s: 0.5, augen: "gross", brauen: "hoch", mund: "o", armL: [20, 70], armR: [180, 70], kl: "||a-huepf" }) +
            g(F.wind([[258, 262, 26], [246, 246, 34], [262, 278, 20]], "#fff", 5), "", "a-blitz||") + g(g(F.skateboard({ x: 0, y: 0, s: 0.98 }) + F.kaesebrot({ x: 4, y: -25, s: 0.98, kl: "|a-huepf|" }), "translate(330 294) rotate(9)"), "", "a-roll|a-wackel|") +
            g(M({ x: 142, y: 300, s: 1.02, dreh: 8, augen: "gross", brauen: "sorge", mund: "gross", blick: [6, 2], beine: "lauf", armL: [14, 84], armR: [204, 96], kopf: F.skatehelm(true), mienen: [[1, { augen: "auf", brauen: "hoch", mund: "o", blick: [8, 5] }, "d3"], [2, { augen: "gross", brauen: "hoch", mund: "o", blick: [9, 3] }, "d3"]] }), "", "|a-guck|a-huepf") + F.staub(72, 304, 0.8, "||a-staub") + g(F.radieschen(246, 306, 0.6), "", "a-dreh||");
        } },
      { de: ["Mamp-fi läuft und läuft.", "Er springt. HOPP!", "Jetzt steht er drauf.", "A-ber wo ist die Brem-se?"],
        en: ["Mamp-fi runs and runs.", "He jumps. HOP!", "Now he is on the board.", "But where is the brake?"],
        ko: ["맘피가 달리고 또 달려요.", "*폴짝! 뛰어올라요.", "이제 보드 위에 서 있어요.", "그런데 브레이크는 어디 있죠?"], ton: "lauf|hopp|hae",
        bild: function () {
          return F.himmel() + F.sonne(48, 44, 20) + F.wolke(214, 36, 0.8) + F.huegel(80, 246, 190, 66, "#c3e99f") + F.huegel(340, 254, 190, 78, "#b5e08f") + F.baum(376, 226, 0.8) + F.wiese(222, "#a9dc7c", 5) + p("M0 256 Q200 250 400 264 V320 H0 Z", "#ecd9ae") +
            '<path d="M24 290 Q40 108 128 98" fill="none" stroke="#fff" stroke-width="6" stroke-dasharray="1 13" stroke-linecap="round"/>' + F.staub(26, 306, 0.8, "|a-staub|") + weg(F.wind([[112, 262, 34], [104, 280, 44], [116, 298, 28]], "#fff", 5), 1, "d3") +
            nur(g(M({ x: 92, y: 300, s: 1, augen: "auf", brauen: "boese", mund: "auf", blick: [7, 2], beine: "lauf", armL: [10, 92], armR: [198, 100], kopf: F.skatehelm(true) }), "", "a-reinl"), 1, "d3") +
            g(F.skateboard({ x: 214, y: 302, s: 1.24 }) + F.kaesebrot({ x: 288, y: 272, s: 0.92, kl: "|a-huepf v8|" }), "", "a-roll||") + weg(g(M({ x: 202, y: 269, s: 1.08, augen: "gross", brauen: "hoch", mund: "schief", blick: [0, 7], armL: [0, 74], armR: [200, 74], kopf: F.skatehelm(true), schatten: false, mienen: [[2, { augen: "froh", mund: "auf" }, "d2"]] }), "", "|a-aufsprung|a-guck"), 1, "d3") +
            weg(g(F.t(336, 118, "?", 58, "#e5573f") + F.t(368, 92, "?", 36, "#ff8f3d"), "", "||a-huepf"), [1, 2], "d3");
        } },
      { de: ["Es geht den Berg run-ter.", "Es geht im-mer schnel-ler.", "Das Brot wa-ckelt.", "Mamp-fi wa-ckelt auch."],
        en: ["He rolls down the hill.", "He goes fast-er and fast-er.", "The bread wob-bles.", "Mamp-fi wob-bles, too."],
        ko: ["언덕을 내려가요.", "점점 더 빨라져요.", "빵이 흔들흔들해요.", "맘피도 흔들흔들해요."], ton: "rollen|flitz|klapper",
        bild: function () {
          return F.himmel() + F.sonne(350, 48, 22) + F.wolke(250, 42, 0.8) + F.huegel(340, 316, 220, 110, "#c3e99f") + F.tanne(392, 262, 0.6) + F.tanne(350, 266, 0.46) + p("M0 96 L400 268 V320 H0 Z", "#a9dc7c") + p("M0 120 L400 292 V320 H0 Z", "#ecd9ae") + l("M0 120 L400 292", "#d9c08a", 4) + F.halme(28, 92, 1) + F.blume(70, 118, 0.8) + F.halme(300, 222, 1) +
            g(l("M8 92 L64 116 M22 70 L62 87 M54 140 L92 156", "#fff", 6), "", "|a-blitz|") + faehrt({ x: 168, y: 194, s: 0.86, dreh: 23, salat: true, brot: 62, brotKl: "||a-wackel", kl: "a-bergab|a-rasen|a-zitter", m: { mienen: [[1, { augen: "auf", brauen: "hoch", mund: "o", blick: [6, 4] }, "d2"], [2, { augen: "gross", brauen: "sorge", mund: "gross" }, "d3"]], augen: "gross", brauen: "sorge", mund: "zaehne", armL: [0, 66], armR: [198, 60] } }) + g(l("M267 184 q8 7 2 16 M282 190 q8 7 2 16", "#fff", 4), "", "||a-blitz") +
            g(F.huhn({ x: 340, y: 244, s: 0.62, spiegel: true, schnabel: "auf" }), "", "a-huepf|a-schreck|a-lach") + F.kueken({ x: 296, y: 300, s: 0.62, schnabel: "auf", kl: "|a-schreck|a-huepf" }) + F.kueken({ x: 330, y: 312, s: 0.62, schnabel: "auf", kl: "|a-schreck v1|a-huepf2" }) + F.striche(326, 170, 6, 18, 3, 200, 270, "#ff8f3d", 4, "|a-blitz|");
        } },
      { de: ["Da ist ei-ne Ram-pe.", "HUIII!", "Er fliegt ü-ber Stamp-fi.", "Er fliegt ü-ber ei-nen Baum.", "Das Brot fliegt mit."],
        en: ["Here comes a ramp.", "WHEEE!", "He flies o-ver Stomp-y.", "He flies o-ver a tree.", "The bread flies, too."],
        ko: ["점프대가 나타났어요!", "*슈웅!", "쿵쿵이 위로 날아가요.", "나무 위로 날아가요.", "빵도 같이 날아가요."], ton: "huii|wirbel|boing",
        bild: function () {
          return F.himmel() + F.wolke(52, 44, 0.8) + F.wolke(170, 30, 0.6) + F.huegel(80, 262, 190, 62, "#c3e99f") + F.huegel(330, 268, 190, 70, "#b5e08f") + F.wiese(248, "#a9dc7c", 5) + r(0, 286, 400, 34, 0, "#dcd6e6") + F.rampe(-22, 300, 106, 84) + F.baum(306, 292, 0.94) +
            '<path d="M84 206 Q132 92 214 96" fill="none" stroke="#fff" stroke-width="7" stroke-dasharray="1 14" stroke-linecap="round"/>' +
            X("stampfi", { x: 168, y: 306, s: 0.72, mund: "o", brauen: "", armL: [2, 140], armR: [198, 140], kopf: F.ziel(g(F.sonnenbrille(), "translate(0 -9)"), 100, -216, "|a-flieg|"), kl: "a-ducken||a-lach", mienen: [[2, { augen: "gross", brauen: "hoch", mund: "o", blick: [4, -7] }, "d4"]] }) +
            faehrt({ x: 262, y: 162, s: 0.7, dreh: -7, salat: true, kl: "a-flug|a-wirbel|a-schaukeln", m: { kopf: F.skatehelm(true) + nur(F.sonnenbrille(), 2, "v8 d2"), mienen: [[3, { augen: "herz", mund: "zunge" }, "d3"]], augen: "gross", brauen: "hoch", mund: "auf", blick: [6, 0], armL: [4, 60], armR: [196, 70] } }) + g(F.kaesebrot({ x: 362, y: 88, s: 0.76, dreh: 14 }), "", "a-hoch|a-wirbel|a-huepf") + g(l("M330 58 l-13 -5 M326 78 l-14 1", "#fff", 5), "", "||a-blitz");
        } },
      { de: ["Al-le ru-fen: „Toll!", "Mamp-fi ist so cool!“", "A-ber Mamp-fi will nur", "sein Brot."],
        en: ["They all shout, “Wow!", "Mamp-fi is so cool!”", "But Mamp-fi just wants", "his bread."],
        ko: ["모두 외쳐요. “우아!", "맘피 진짜 멋지다!”", "그런데 맘피는", "빵만 먹고 싶어요."], ton: "jubel|rollen|mmm",
        bild: function () {
          return park(214, true, g(F.eule({ x: 34, y: 232, s: 0.56, augen: "froh", schnabel: "auf" }), "", "a-huepf||") + g(X("stumpfi", { x: 92, y: 232, s: 0.54, augen: "froh", mund: "auf", armL: [10, 60], armR: [190, 60] }), "", "a-huepf2||") + g(X("huepfi", { x: 262, y: 230, s: 0.58, augen: "froh", mund: "auf", armL: [20, 56], armR: [180, 56] }), "", "a-huepf2||") + g(X("stampfi", { x: 338, y: 236, s: 0.6, augen: "kneif", mund: "o", armL: [30, 78], armR: [186, 140] }), "", "a-huepf||")) +
            weg(F.gedanke(294, 56, 128, 84, 224, 122, g(F.kaesebrot({ x: 294, y: 74, s: 1.12 }), "", "||a-huepf") + F.herz(334, 34, 0.5, "||a-gluehen")), 2, "d2") +
            g(F.wind([[74, 262, 40], [62, 280, 52], [76, 298, 34]], "#fff", 6), "", "|a-blitz|") + faehrt({ x: 184, y: 302, s: 1.02, brille: true, brot: 64, schatten: true, brotKl: "||a-lach", kl: "|a-roll|a-nick", m: { mund: "lach", armL: [16, 146], armR: [198, 134] } });
        } },
      { de: ["Er rollt rauf und run-ter.", "Rauf und run-ter!", "Das Brot rutscht weg.", "Mamp-fi greift da-nach."],
        en: ["Up and down he goes.", "Up and down!", "The bread slides a-way.", "Mamp-fi tries to grab it."],
        ko: ["올라갔다 내려갔다!", "올라갔다 내려갔다!", "빵이 미끄러져요.", "맘피가 손을 뻗어요."], ton: "huii|rollen|hopp",
        bild: function () {
          return F.himmel() + F.sonne(204, 40, 18) + F.wolke(120, 46, 0.7) + F.wolke(292, 52, 0.7) + F.huegel(200, 214, 240, 70, "#c3e99f") + F.halfpipe(104, 286) +
            X("stumpfi", { x: 382, y: 103, s: 0.42, augen: "gross", mund: "auf", armL: [10, 70], armR: [190, 70], kl: "a-huepf||" }) + F.frosch({ x: 16, y: 102, s: 0.52, froh: true, armL: [4, 60], armR: [96, 60], kl: "a-huepf2||" }) +
            g('<path d="M150 262 Q246 280 316 206" fill="none" stroke="#fff" stroke-width="6" stroke-dasharray="1 14" stroke-linecap="round"/><path d="M298 207 L318 203 L315 223" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>', "", "a-blitz||") +
            statt(faehrt({ x: 84, y: 247, s: 0.86, dreh: 44, brille: true, kl: "a-pipe||", m: { mund: "auf", armL: [8, 80], armR: [204, 142], mienen: [[2, { augen: "auf", mund: "o" }, "d3"]] } }),
              faehrt({ x: 84, y: 247, s: 0.86, dreh: 44, brille: true, m: { mund: "gross", armL: [22, 60], armR: [232, 110] } }), 3, "takt") + g(F.kaesebrot({ x: 184, y: 280, s: 0.86, dreh: 6 }), "", "|a-rutschweg|a-huepf");
        } },
      { de: ["Da kippt das Brett.", "Mamp-fi macht ei-nen", "Hand-stand!", "Al-le ru-fen: „Oh!“"],
        en: ["The board tips.", "Mamp-fi is up-side down!", "He stands on his hands.", "They all shout, “Ooh!”"],
        ko: ["보드가 기우뚱해요.", "맘피가 거꾸로 섰어요!", "두 손으로 서 있어요!", "모두 외쳐요. “우아!”"], ton: "wackel|wirbel|staun",
        bild: function () {
          return park(226, true) + F.sonne(48, 44, 18) + g(X("huepfi", { x: 50, y: 300, s: 0.72, augen: "gross", brauen: "hoch", mund: "o", armL: [50, 126], armR: [150, 126], armLvorn: true, armRvorn: true, blick: [4, -5], mienen: [[1, { augen: "auf", mund: "lach", blick: [6, -2] }, "d2"]] }), "", "||a-schreck") + g(X("dampfi", { x: 350, y: 302, s: 0.7, augen: "gross", brauen: "hoch", mund: "o", armL: [50, 140], armR: [150, 140], armLvorn: true, armRvorn: true, blick: [-4, -5], mienen: [[1, { augen: "auf", mund: "lach", blick: [-6, -2] }, "d2"]] }), "", "||a-schreck v1") +
            g(F.skateboard({ x: 200, y: 304, s: 1.14, dreh: -7, kl: "||a-lach" }) + g(M({ x: 198, y: 88, s: 0.92, dreh: 180, augen: "auf", mund: "auf", armL: [40, 4], armR: [160, 12], biegL: [-22, 0], biegR: [22, 0], kopf: F.skatehelm() + F.sonnenbrille(), schatten: false }), "", "|a-kopfueber|") + F.ziel(F.kaesebrot({ x: 198, y: 82, s: 0.92 }), 90, -60, "|a-wurf v12|"), "", "a-wackel||") + g(l("M96 116 q-9 9 0 19 M302 116 q9 9 0 19", "#fff", 5), "", "a-blitz||") + F.striche(198, 66, 44, 58, 5, 205, 335, "#ff8f3d", 5, "||a-blitz");
        } },
      { de: ["Das Brot fliegt hoch.", "Mamp-fi fliegt hoch.", "Er dreht sich ein-mal.", "Er dreht sich zwei-mal.", "Er dreht sich drei-mal!"],
        en: ["The bread flies up.", "Mamp-fi flies up.", "He spins one time.", "He spins two times.", "He spins three times!"],
        ko: ["빵이 날아올라요.", "맘피도 날아올라요.", "한 바퀴 돌아요.", "두 바퀴 돌아요.", "세 바퀴 돌아요!"], ton: "hopp|huii|wirbel",
        bild: function () {
          var pfeil = function (d, sp) { return l(d, "#fff", 8) + l(sp, "#fff", 8); }, zahl = function (x, y, t, f) { return k(x, y, 17, f) + F.t(x, y + 8.5, t, 24, "#fff"); };
          return F.grund("#8fd3f5", "#e6f7ff") + F.wolke(54, 60, 1) + F.wolke(352, 246, 1.1) + F.wolke(40, 236, 0.8) + F.wolke(348, 30, 0.7) + F.huegel(90, 336, 200, 34, "#c3e99f") + F.huegel(320, 338, 190, 34, "#b5e08f") +
            g(pfeil("M84 214 A124 124 0 0 1 118 98", "M99 106 L120 95 L124 119"), "", "||a-pop") + g(pfeil("M282 82 A124 124 0 0 1 324 176", "M309 163 L325 179 L339 161"), "", "||a-pop v8") + g(pfeil("M292 262 A124 124 0 0 1 152 296", "M166 281 L150 296 L169 308"), "", "||a-pop w5") + g(zahl(68, 126, "1", "#ff6b6b"), "", "||a-pop v2") + g(zahl(334, 112, "2", "#ff8f3d"), "", "||a-pop w3") + g(zahl(232, 304, "3", "#8668d8"), "", "||a-pop w5") +
            faehrt({ x: 222, y: 262, s: 0.84, dreh: -20, brille: true, kl: "|a-hoch|a-wirbel", m: { mund: "auf", armL: [2, 72], armR: [198, 72], mienen: [[1, { augen: "auf", mund: "o" }, "d2"]] } }) + g(F.kaesebrot({ x: 214, y: 50, s: 0.98, dreh: 12 }), "", "a-hoch||a-lach") + g(l("M178 52 l-12 3 M182 32 l-10 -6 M250 34 l10 -7", "#ff8f3d", 5), "", "a-blitz v8||");
        } },
      { de: ["Der Mund geht auf.", "HAPS!", "Das Brot ist weg.", "PLUMPS!", "Er sitzt auf dem Brett."],
        en: ["His mouth o-pens.", "GULP!", "The bread is gone.", "BUMP!", "He sits on the board."],
        ko: ["맘피가 입을 벌려요.", "*꿀꺽!", "빵이 없어졌어요.", "*쿵!", "보드 위에 앉았어요."], ton: "fang|mampf|plumps",
        bild: function () {
          return park(208, true) + F.staub(76, 302, 1.2, "||a-staub") + F.staub(330, 302, 1.2, "||a-staub") + F.skateboard({ x: 204, y: 306, s: 1.42 }) +
            g(M({ x: 200, y: 272, s: 1.24, beine: "sitz", augen: "froh", mund: "voll", armL: [58, 162], armR: [142, 162], armLvorn: true, armRvorn: true, biegL: [-26, 4], biegR: [26, 4], kopf: F.skatehelm(false, -5) + g(F.sonnenbrille(), "translate(2 -52) rotate(-5 100 92)"), schatten: false, mienen: [[1, { augen: "gross", mund: "gross", blick: [0, -8] }, "d1"]] }), "", "a-lach v12|a-lach|a-plumps") + nur(F.ziel(F.kaesebrot({ x: 316, y: 66, s: 1.1, dreh: 10 }), -114, 122, "a-flieg"), 1) + weg(g(kruemel([[138, 214], [262, 212], [126, 240], [280, 236], [148, 262], [256, 258], [118, 292], [292, 288]]), "", "|a-tropf|"), 1, "d1") +
            g(l("M84 86 L104 104 M62 130 L88 136 M318 86 L298 104 M340 130 L314 136", "#ff8f3d", 7), "", "||a-blitz") + F.herz(66, 184, 0.7, "|a-steig|") + F.herz(338, 188, 0.6, "|a-steig|", "#ff9ec4");
        } },
      { de: ["Mamp-fi hat ge-won-nen!", "Al-le fra-gen:", "„Wie geht der Trick?“", "Mamp-fi sagt:", "„Mit Kä-se!“"],
        en: ["Mamp-fi wins!", "They all ask,", "“How did you do that?”", "Mamp-fi says,", "“With cheese!”"],
        ko: ["맘피가 이겼어요!", "모두 물어봐요.", "“어떻게 한 거야?”", "맘피가 말해요.", "“치즈만 있으면 돼!”"], ton: "geschafft|hae|kichern",
        bild: function () {
          var s = ""; [[132, 62, 11, "#ffcf3d"], [226, 52, 10, "#ff9ec4"], [40, 92, 10, "#ff9ec4"], [360, 88, 11, "#ffcf3d"], [92, 116, 8, "#6ab2f2"], [316, 118, 8, "#7bd17b"]].forEach(function (q) { s += g(F.stern(q[0], q[1], q[2], q[2] * 0.42, 5, q[3]), "", "a-blitz||"); });
          return park(226) + F.wimpel(-6, 12, 206, 20, 12, 7) + F.wimpel(206, 20, 406, 10, 12, 7) + s +
            faehrt({ wer: "stumpfi", x: 110, y: 240, s: 0.5, brot: 62, kl: "|a-lach|", m: { blick: [7, 6], mund: "zunge", mienen: [[2, { augen: "gross", brauen: "hoch", mund: "o", blick: [7, -5] }, "d3"]] }, brett: { f: "#6ab2f2", f2: "#3b83c6", rad: "#ff9ec4" } }) + faehrt({ wer: "dampfi", x: 362, y: 236, s: 0.5, brot: 62, kl: "|a-lach|", m: { blick: [-3, 5], mund: "zunge", mienen: [[2, { augen: "gross", brauen: "hoch", mund: "o", blick: [-7, -5] }, "d3"]] }, brett: { f: "#b79cff", f2: "#8668d8", rad: "#7bd17b" } }) +
            r(146, 252, 108, 80, 5, "#fff", rand("#d3dde6", 3)) + r(146, 252, 108, 10, 5, "#e3eaf1") +
            g(M({ x: 200, y: 254, s: 0.88, augen: "auf", mund: "auf", armL: [14, 142], armR: [182, 66], kopf: F.skatehelm() + F.sonnenbrille() }) + F.pokal(276, 140, 0.72, F.kaesebrot({ x: 0, y: -88, s: 0.86, kl: "||a-huepf" })) + l("M272 138 l1 0", A.mampfi.f.arm, 22), "", "a-huepf||a-lach") + F.konfetti(1, 23) + nur(g(F.t(66, 158, "?", 38, "#4f9a4f") + F.t(114, 118, "?", 30, "#3b83c6"), "", "a-huepf") + g(F.t(326, 170, "?", 38, "#d9669a") + F.t(372, 112, "?", 30, "#8668d8"), "", "a-huepf2"), 2, "d3") +
            g(faehrt({ wer: "huepfi", x: 66, y: 310, s: 0.64, brot: 62, m: { augen: "froh", mund: "auf", armL: [20, 70], armR: [180, 80] }, brett: { f: "#7bd17b", f2: "#4f9a4f", rad: "#ff8f3d" } }), "", "a-huepf|a-lach|") + g(faehrt({ wer: "stampfi", x: 312, y: 312, s: 0.6, brot: 66, m: { augen: "auf", blick: [5, 5], mund: "zunge" }, brett: { f: "#ff9ec4", f2: "#d9669a", rad: "#6ab2f2" } }), "", "a-huepf2|a-lach|") +
            F.skateboard({ x: 200, y: 316, s: 0.4, f: "#ffcf3d", f2: "#d99a1e", rad: "#ff6b6b" }) + F.kueken({ x: 197, y: 306, s: 0.6, augen: "froh", kl: "||a-huepf" });
        } }
    ],
    raetsel: [
      { seite: 2, de: ["Was legt er auf das Brett?", "Brot und Kä-se", "ei-nen Ball", "ein Ei"],
        en: ["What does he put on the board?", "bread and cheese", "a ball", "an egg"],
        ko: ["맘피가 판자에 뭘 올려요?", "빵과 치즈", "공", "달걀"] },
      { seite: 7, de: ["Was will Mamp-fi?", "sein Brot", "ei-nen Hut", "ein Eis"],
        en: ["What does Mamp-fi want?", "his bread", "a hat", "an ice cream"],
        ko: ["맘피는 뭘 먹고 싶어요?", "빵", "사과", "아이스크림"] },
      { seite: 10, de: ["Wie oft dreht er sich?", "drei-mal", "ein-mal", "zehn-mal"],
        en: ["How man-y times does he spin?", "three times", "one time", "ten times"],
        ko: ["맘피가 몇 바퀴 돌아요?", "세 바퀴", "한 바퀴", "열 바퀴"] }
    ],
    malen: { de: "Wie sieht dein Skate-board aus? Mal es!", en: "What does your skate-board look like? Draw it!", ko: "나만의 스케이트보드를 그려 봐요!" }
  });
})(FIGUREN);
