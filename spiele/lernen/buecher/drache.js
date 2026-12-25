// drache.js — Buch „Mampfi und der Drache“. Aufbau eines Buchs: siehe buch.js.
// Bindestriche im Text trennen die Silben (sie werden nicht gezeigt); jede Zeile steht im Buch als eigene Zeile.
// Zum Entdecken: Auf jedem Bild ist irgendwo die kleine Maus. Von Seite 6 an trägt auch sie einen Helm (einen Fingerhut), am Schluss bekommt sie Kuchen.

(function (F) {
  "use strict";
  var e = F.e, k = F.k, r = F.r, p = F.p, l = F.l, g = F.g, nur = F.nur, weg = F.weg, statt = F.statt, rand = F.rand, M = function (o) { return F.monster("mampfi", o); }, T = F.TINTE;

  // Mampfi als Ritter: Topf auf dem Kopf, Löffel in der einen, Deckel in der anderen Hand
  function ritter(o) {
    var a = { kopf: F.topfhelm(o.helm || 0), armR: [184, 118], armL: [16, 132], armLvorn: true };
    for (var x in o) a[x] = o[x];
    if (!o.ohneLoeffel) a.handR = F.kochloeffel(a.armR[0], a.armR[1], o.loeffel === undefined ? 14 : o.loeffel, 96) + (a.handR || "");
    if (!o.ohneDeckel) { a.handL = F.topfdeckel(a.armL[0], a.armL[1], o.deckel || 0.95); a.handLoben = true; }
    return M(a);
  }
  function wald(hell) {
    return F.grund(hell ? "#cdeedd" : "#2f5b57", hell ? "#eefaf0" : "#5f9a7a");
  }
  function fels(tuer, augen) {                                 // Höhle: Felsen mit Tür (tuer: "zu" oder "auf"); augen: Bewegung der Augen im Türfenster
    var h = p("M150 262 C140 190 156 120 206 78 C232 40 292 22 336 44 C372 40 410 70 420 110 V270 H150 Z", "#a79fb6") + p("M206 78 C232 40 292 22 336 44 C320 56 262 60 236 96 C222 112 214 100 206 78 Z", "#bdb6c9") +
      l("M172 180 Q182 172 192 178 M368 90 Q380 86 390 94 M170 226 Q180 220 188 226 M376 214 Q384 206 396 212", "#8d849f", 6);
    h += p("M222 264 V160 C222 118 250 100 282 100 C314 100 342 118 342 160 V264 Z", "#4a4259");
    if (tuer !== "auf") {
      h += p("M232 264 V162 C232 128 254 110 282 110 C310 110 332 128 332 162 V264 Z", "#c58b52") + l("M257 118 V262 M282 111 V262 M307 118 V262", "#a87040", 4) + k(318, 206, 6, "#ffcf3d", rand("#e0a91f", 2)) +
        k(282, 152, 24, "#4a4259", rand("#a87040", 6)) + (augen || function (x) { return x; })(g(k(272, 150, 9, "#fff") + k(292, 150, 9, "#fff") + k(269, 148, 4, T) + k(294, 153, 4, T), "", augen ? "a-guck||" : "a-guck"));
    } else h += g(p("M222 264 V160 C222 118 250 100 254 101 L236 112 C226 126 206 146 206 172 V276 Z", "#c58b52") + l("M222 134 V268 M213 150 V270", "#a87040", 4) + k(214, 214, 4.5, "#ffcf3d"), "");
    return h;
  }
  // Die Maus: Füße bei (x, y), schaut nach rechts (o.spiegel: nach links); o.helm: Fingerhut auf dem Kopf, o.kuchen: Krümel in den Pfoten
  function maus(x, y, s, o) {
    o = o || {};
    return '<g class="maus">' + F.setze(l("M8 24 Q-10 20 -8 6 Q-6 -4 2 2", "#c9a48b", 4) + e(24, 22, 19, 14, "#c9b1a3") + k(42, 14, 10, "#c9b1a3") + k(37, 4, 6, "#c9b1a3") + k(47, 5, 6, "#c9b1a3") + k(37, 4, 3, "#ffc4d0") + k(47, 5, 3, "#ffc4d0") + k(45, 13, 2.2, T) + k(52, 17, 2.4, "#ff7a9a") + l("M18 35 v3 M32 35 v3", "#c9a48b", 4) +
      (o.helm ? p("M34 5 L36 -9 Q42 -14 48 -9 L51 5 Q42 9 34 5 Z", "#b3c4d3") + l("M34 5 Q42 9 51 5", "#7c90a5", 3) + l("M38 -5 h0.1 M42 -4 h0.1 M46 -5 h0.1 M39 0 h0.1 M44 0 h0.1", "#7c90a5", 1.8) : "") + (o.kuchen ? p("M50 26 l12 -5 v9 l-10 4 Z", "#f0c58a") + p("M50 26 l12 -5 v3 l-12 5 Z", "#ff9ec4") : ""), { x: x, y: y, s: s, spiegel: o.spiegel, kl: o.kl }, 24, 38) + "</g>";
  }
  function flamme(x, y, s) { return F.setze(p("M0 26 C-24 24 -26 0 -12 -14 C-10 -4 -4 -4 -3 -12 C-2 -24 6 -30 12 -36 C10 -24 26 -14 24 6 C23 18 14 26 0 26 Z", "#ff8f3d") + p("M1 24 C-12 22 -12 8 -3 0 C0 6 4 4 5 -4 C12 4 15 12 12 18 C10 22 6 24 1 24 Z", "#ffd95e"), { x: x, y: y, s: s }, 0, 0); }
  function schild(x, y) { return l("M" + x + " " + y + " v-46", "#a9774a", 7) + g(r(-39, -17, 78, 32, 7, "#e2b679", rand("#a9774a", 3)) + F.t(0, 6, "DRACHE", 17, "#6b4423"), "translate(" + x + " " + (y - 56) + ") rotate(-5)"); }

  BUECHER.push({
    id: "drache", ort: "erde", farbe: "#ff9a86", farbe2: "#d95a4c",
    titel: { de: ["Mamp-fi", "und der Dra-che"], en: ["Mamp-fi", "and the Drag-on"], ko: ["맘피와", "빨간 용"] },
    // Titelbild
    bild: function () {
      return F.himmel() + F.wolke(66, 52, 1) + F.wolke(338, 40, 0.8) + F.huegel(80, 292, 190, 92) + F.huegel(330, 300, 190, 86, "#a9dc7c") + F.tanne(34, 236, 0.75) + F.tanne(372, 236, 0.7) + F.wiese(262, "#93cf66", 8) +
        F.drache({ x: 236, y: 296, s: 1.02, kl: "a-wackel" }) + ritter({ x: 104, y: 304, s: 0.86, brauen: "boese", mund: "strich", loeffel: 24, armR: [190, 120], kl: "a-huepf" }) +
        F.ei({ x: 322, y: 308, s: 0.8, glanz: true }) + F.ei({ x: 352, y: 300, s: 0.8 }) + F.ei({ x: 378, y: 310, s: 0.8, glanz: true });
    },
    woerter: [
      ["Mamp-fi", "Mamp-fi", "맘피", function () { return M({ x: 60, y: 112, s: 0.56 }); }],
      ["Dra-che", "drag-on", "용", function () { return F.drache({ x: 58, y: 114, s: 0.4 }); }],
      ["Huhn", "hen", "꼬꼬", function () { return F.huhn({ x: 58, y: 110, s: 0.76 }); }],
      ["Ei-er", "eggs", "황금알", function () { return F.ei({ x: 34, y: 104, s: 1.1 }) + F.ei({ x: 86, y: 104, s: 1.1 }) + F.ei({ x: 60, y: 112, s: 1.2, glanz: true }); }],
      ["Topf", "pot", "냄비", function () { return g(F.topfhelm(), "translate(-44 36) scale(.9)"); }],
      ["Höh-le", "cave", "동굴", function () { return g(fels("zu"), "translate(-36 4) scale(.36 .4)"); }]
    ],
    seiten: [
      { de: ["Das ist Mamp-fi.", "Mamp-fi hat Hun-ger.", "Er will ein Ei."],
        en: ["This is Mamp-fi.", "Mamp-fi is hun-gry.", "He wants an egg."],
        ko: ["맘피예요.", "맘피는 배가 고파요.", "달걀을 먹고 싶어요."], ton: "kichern|klopf|mmm",
        bild: function () {
          return F.grund("#ffe9c4") + r(0, 0, 400, 26, 0, "#ffdca3") + r(26, 48, 92, 86, 10, "#fff", rand("#d9a566", 7)) + r(33, 55, 78, 72, 4, "#bfe8fb") + F.wolke(70, 88, 0.6) + l("M72 52 V130 M30 91 H114", "#d9a566", 5) +
            r(286, 150, 104, 9, 4, "#c58b52") + r(300, 122, 40, 28, 6, "#93a7bb") + l("M340 128 h12", "#5d6f82", 7) + k(368, 136, 13, "#a9bccc") + k(368, 136, 4, "#5d6f82") +
            F.gedanke(314, 62, 128, 86, 240, 124, F.ei({ x: 314, y: 88, s: 1.05, kl: "||a-huepf" })) +
            g(M({ x: 196, y: 292, s: 1.16, blick: [5, -5], mund: "zunge", armL: [10, 126], armR: [190, 126], handL: F.kochloeffel(10, 126, -6, 74), handR: g(l("M0 26 V-30", "#aab6c2", 7) + l("M-9 -52 V-36 Q-9 -28 0 -28 Q9 -28 9 -36 V-52 M0 -52 V-30", "#aab6c2", 5), "translate(190 126) rotate(6)"), schatten: false, mienen: [[1, { augen: "froh", mund: "auf" }], [3, { augen: "herz", mund: "zunge" }, "d3"]] }), "", "a-huepf|a-klopf|a-lach") + maus(100, 131, 0.46) +
            r(0, 228, 400, 92, 0, "#d9a566") + r(0, 228, 400, 10, 0, "#e8bd84") + l("M20 276 H150 M240 292 H372", "#c58b52", 4) +
            e(200, 268, 62, 17, "#fff", rand("#e6dcc8", 3)) + e(200, 266, 42, 10, "#f3ecdf") + nur(F.ei({ x: 200, y: 271, s: 1.25, glanz: true, kl: "a-plopp" }), 3, "d3") + p("M300 248 Q300 266 312 268 V276 H302 V282 H330 V276 H320 V268 Q332 266 332 248 Z", "#8fdcf7", rand("#3fa9d6", 2.5));
        } },
      { de: ["A-ber das Huhn weint.", "Es ruft:", "„Der Dra-che war da!", "Mei-ne Ei-er sind weg!", "Mei-ne Ei-er aus Gold!“"],
        en: ["But the hen is sad.", "She says,", "“The drag-on was here!", "My eggs are gone!", "My gold-en eggs!”"],
        ko: ["그런데 꼬꼬가 울어요.", "“용이 왔었어!", "내 알이 없어졌어!", "내 황금알!”"], ton: "schluchz|gack|glitzer",
        bild: function () {
          var spur = function (x, y, w) { return g(e(0, 8, 15, 12, "#b08d58") + e(-14, -11, 5.5, 9, "#b08d58", 'transform="rotate(-24 -14 -11)"') + e(0, -16, 5.5, 9, "#b08d58") + e(14, -11, 5.5, 9, "#b08d58", 'transform="rotate(24 14 -11)"'), "translate(" + x + " " + y + ") rotate(" + w + ") scale(1 .7)"); };
          return F.himmel() + F.sonne(54, 50, 22) + F.wolke(214, 44, 0.9) + F.huegel(330, 226, 170, 70, "#c3e99f") +
            r(278, 116, 96, 78, 4, "#e5735f") + p("M264 122 L326 74 L388 122 Z", "#b9503f") + p("M308 194 V156 Q326 136 344 156 V194 Z", "#4a3a3a") + l("M278 142 H372 M278 168 H304 M348 168 H372", "#cf5f4c", 3) + F.wiese(196, "#a9dc7c", 8) +
            maus(326, 194, 0.55) + g(spur(384, 210, 62), "", "|a-pop w1|") + g(spur(352, 226, 58), "", "|a-pop w2|") + g(spur(386, 250, 58), "", "|a-pop w3|") + F.halme(28, 262, 1) + F.blume(182, 300, 0.8) + F.blume(24, 306, 0.9, "#ffcf3d") +
            g(M({ x: 86, y: 294, s: 0.9, augen: "gross", brauen: "hoch", mund: "o", blick: [5, 2], armL: [14, 66], armR: [186, 66], mienen: [[1, { augen: "gross", brauen: "sorge", mund: "traurig", blick: [5, 3] }, "d3"], [3, { augen: "stern", mund: "auf" }, "d3"]] }), "", "||a-huepf") +
            p("M222 278 Q290 314 360 278 L352 300 Q290 322 230 300 Z", "#d9b25c") + e(291, 278, 70, 16, "#e9c877") + l("M232 288 l22 8 M262 296 l26 4 M300 300 l26 -6 M334 294 l16 -8", "#c79b43", 4) +
            [258, 291, 324].map(function (x) { return p("M" + x + " 250 c9 0 14 13 14 21 c0 8 -6 12 -14 12 c-8 0 -14 -4 -14 -12 c0 -8 5 -21 14 -21 Z", "none", 'stroke="#fff" stroke-width="3.4" stroke-dasharray="5 6" stroke-linecap="round"'); }).join("") + nur([258, 291, 324].map(function (x, i) { return g(F.ei({ x: x, y: 288, s: 0.82, glanz: true }), "", "a-pop w" + (i + 1)); }).join(""), 3, "d4") +
            g(F.huhn({ x: 236, y: 250, s: 1.12, auge: "wein", schnabel: "auf" }), "", "a-zitter|a-huepf|a-lach") + nur(g(F.tropfen(262, 196, 1.1) + F.tropfen(276, 214, 0.9) + F.tropfen(250, 222, 0.8), "", "a-tropf"), 1) +
            nur(F.sprechblase(124, 14, 100, 88, 262, 120, F.drachenkopf({ x: 174, y: 66, s: 0.46, augen: "gross", brauen: "boese", mund: "auf" })), 2, "d3");
        } },
      { de: ["Mamp-fi ruft:", "„Ich ho-le die Ei-er!", "Ich kämp-fe ge-gen ihn!", "Ich ha-be kei-ne Angst!“"],
        en: ["Mamp-fi says,", "“I will get the eggs!", "I will fight him!", "I am not scared!”"],
        ko: ["맘피가 외쳐요.", "“내가 찾아올게!", "용이랑 싸울 거야!", "난 하나도 안 무서워!”"], ton: "stufe|hieb|klapper",
        bild: function () {
          var s = ""; for (var i = 0; i < 16; i += 2) { var a = i * Math.PI / 8, b = (i + 1) * Math.PI / 8; s += p("M200 176 L" + F.n(200 + 420 * Math.cos(a)) + " " + F.n(176 + 420 * Math.sin(a)) + " L" + F.n(200 + 420 * Math.cos(b)) + " " + F.n(176 + 420 * Math.sin(b)) + " Z", "#ffe08a"); }
          return F.grund("#ffd05a") + s + p("M0 320 V270 Q90 262 128 236 Q200 204 272 236 Q320 262 400 268 V320 Z", "#93cf66") + p("M0 320 V292 Q200 258 400 292 V320 Z", "#7fc057") +
            g(statt(M({ x: 200, y: 244, s: 1.08, brauen: "boese", mund: "auf", armR: [184, 24], armL: [40, 156], armLvorn: true, biegL: [-34, 6], beine: "steh", mienen: [[3, { augen: "gross", brauen: "sorge", mund: "zaehne" }, "v5 d4"]] }) + F.striche(290, 62, 14, 26, 5, -100, 40, "#fff", 5, "a-blitz||"),
              nur(M({ x: 200, y: 244, s: 1.08, dreh: 4, brauen: "boese", mund: "zaehne", armR: [214, 92], armL: [44, 158], armLvorn: true, biegL: [-30, 6] }) + F.striche(322, 126, 16, 32, 5, -70, 70, "#ff8f3d", 6), 2, "takt") + weg(M({ x: 200, y: 244, s: 1.08, dreh: -4, brauen: "boese", mund: "zaehne", armL: [-14, 92], armR: [156, 158], armRvorn: true, biegR: [30, 6] }) + F.striche(76, 126, 16, 32, 5, 110, 250, "#ff8f3d", 6), 2, "takt"), 2, "d3"), "", "a-huepf||a-zitter") + nur(g(F.tropfen(116, 116, 0.9) + F.tropfen(284, 122, 0.8) + F.tropfen(104, 150, 0.7), "", "a-tropf"), 3, "v5") +
            g(F.huhn({ x: 342, y: 300, s: 0.84, spiegel: true, auge: "froh" }), "", "|a-huepf|a-lach") + F.herz(306, 196, 0.6, "a-steig||") + maus(250, 304, 0.5) + F.blume(54, 296, 0.9) + F.blume(92, 308, 0.7, "#6ab2f2") + F.halme(28, 300, 1, "#5fa83e");
        } },
      { de: ["Topf auf den Kopf!", "Löf-fel in die Hand!", "Mamp-fi ist ein Rit-ter.", "Ein Rit-ter mit Hun-ger."],
        en: ["A pot on his head!", "A spoon in his hand!", "Mamp-fi is a knight.", "A hun-gry knight."],
        ko: ["머리에는 냄비!", "손에는 숟가락!", "맘피는 기사예요.", "배고픈 기사예요."], ton: "klong|schwert|knurr",
        bild: function () {
          return F.grund("#d8f0ff") + k(200, 176, 138, "#eef9ff") + F.wiese(262, "#a9dc7c", 8) +
            F.gedanke(64, 70, 116, 82, 138, 128, g(F.kuchenstueck(64, 92, 1.05), "", "||a-huepf")) +
            g(ritter({ x: 188, y: 294, s: 1.24, blick: [3, -2], mund: "zunge", armR: [180, 122], ohneLoeffel: true, handR: g(F.kochloeffel(180, 122, 20, 96), "", "|a-schwing|"), armL: [18, 138], kopf: g(F.topfhelm(), "", "a-plopp||"), deckel: 1, mienen: [[1, { augen: "kneif", mund: "zaehne" }, "d1"], [2, { brauen: "boese", mund: "strich", blick: [5, -4] }], [3, { augen: "herz", mund: "zunge" }, "d3"]] }), "", "||a-lach") + maus(328, 304, 0.72, { helm: true, spiegel: true, kl: "|a-huepf|" }) +
            F.blume(40, 300, 1) + F.blume(362, 304, 1, "#ffcf3d") + F.halme(330, 300, 1) + F.halme(76, 306, 0.9);
        } },
      { de: ["Es geht in den Wald.", "Da macht es KNACK!", "Mamp-fi sagt:", "„Ich ha-be kei-ne Angst!“", "A-ber sein Bauch wa-ckelt."],
        en: ["He goes in-to the woods.", "Then he hears a CRACK!", "Mamp-fi says,", "“I am not scared!”", "But his tum-my wob-bles."],
        ko: ["맘피가 숲으로 가요.", "*빠직!", "맘피가 말해요.", "“난 안 무서워!”", "그런데 다리가 덜덜 떨려요."], ton: "tapp|knack|klapper",
        bild: function () {
          var auge = function (x, y, s) { return e(x - 9 * s, y, 7 * s, 9 * s, "#ffe58a") + e(x + 9 * s, y, 7 * s, 9 * s, "#ffe58a") + e(x - 7 * s, y + 1, 2.6 * s, 5 * s, T) + e(x + 11 * s, y + 1, 2.6 * s, 5 * s, T); };
          var stamm = function (x, b, f) { return p("M" + (x - b) + " 270 Q" + (x - b * 0.6) + " 150 " + (x - b * 0.8) + " 0 H" + (x + b * 0.8) + " Q" + (x + b * 0.6) + " 150 " + (x + b) + " 270 Z", f); };
          return wald() + stamm(140, 16, "#3d6b60") + stamm(262, 18, "#3d6b60") + k(120, 10, 60, "#3f7a62") + k(250, 0, 70, "#3f7a62") + stamm(52, 32, "#54463f") + stamm(356, 36, "#54463f") + k(20, 20, 70, "#478a68") + k(100, -6, 54, "#478a68") + k(380, 16, 82, "#478a68") + k(300, -14, 56, "#478a68") +
            e(356, 128, 20, 25, "#2f2723") + weg(g(auge(356, 128, 0.9), "", "|a-pop|"), 3, "lid") + weg(g(auge(288, 92, 0.7), "", "|a-pop|"), 3, "lid v5") + weg(g(auge(106, 124, 0.62), "", "|a-pop|"), 3, "lid v2") + p("M0 256 Q200 236 400 256 V320 H0 Z", "#6aa86a") + p("M0 284 Q200 266 400 284 V320 H0 Z", "#83bd72") +
            F.pilz(48, 284, 1) + F.pilz(74, 292, 0.7) +
            g(ritter({ x: 196, y: 286, s: 1.02, augen: "gross", brauen: "sorge", mund: "zaehne", blick: [6, 0], armR: [160, 146], armRvorn: true, armL: [34, 140], loeffel: 14, helm: 6, mienen: [[1, { mund: "lach", blick: [6, 1] }, "d2"], [2, { augen: "gross", brauen: "hoch", mund: "o" }]] }), "", "a-reinl|a-schreck|a-zitter") +
            weg(l("M92 174 q-7 9 0 18 q7 9 0 18 M302 170 q7 9 0 18 q-7 9 0 18", "#fff", 4.5), [1, 2], "d3") +
            l("M150 306 L206 296 M222 304 L276 292 M250 297 L262 284 M176 302 L168 292", "#8d6240", 9) + weg(F.striche(214, 294, 10, 24, 5, 215, 325, "#fff", 4, "|a-blitz|"), [1, 3], "d3") +
            maus(342, 304, 1, { helm: true, kl: "|a-schreck|" });
        } },
      { de: ["Da ist die Höh-le.", "Mamp-fi klopft an.", "Er ruft: „Komm raus,", "du bö-ser Dra-che!“"],
        en: ["Here is the cave.", "Mamp-fi knocks.", "He shouts, “Come out,", "you bad drag-on!”"],
        ko: ["용의 동굴이에요.", "*똑! *똑! *똑!", "맘피가 외쳐요.", "“나와라, 나쁜 용아!”"], ton: "hae|klopf|ruf",
        bild: function () {
          return F.grund("#c6e4f2", "#eef7f2") + F.tanne(24, 214, 0.9) + F.tanne(70, 206, 0.7) + F.huegel(40, 280, 160, 80, "#b5e08f") + fels("zu", function (x) { return weg(x, 3, "d3"); }) + p("M0 262 Q200 248 400 262 V320 H0 Z", "#a9d784") + e(284, 280, 62, 13, "#c96f5f") + e(284, 278, 52, 9, "#e08a78") +
            g(schild(356, 300), "", "a-wackel||") +
            g(ritter({ x: 112, y: 300, s: 1, brauen: "boese", mund: "auf", armR: [186, 122], ohneLoeffel: true, armL: [20, 142], mienen: [[1, { augen: "gross", brauen: "hoch", mund: "o", blick: [6, -3] }, "d3"], [3, { augen: "kneif", brauen: "boese", mund: "gross" }, "d3"]] }), "", "||a-lach") + g(g(F.kochloeffel(0, 0, 82, 66), "translate(198 222)"), "", "|a-klopfen|") + l("M198 222 l1 0", F.ARTEN.mampfi.f.arm, 27) +
            weg(F.striche(262, 212, 12, 24, 5, 200, 330, "#fff", 4, "|a-blitz|"), [1, 3], "d3") + nur(g(l("M198 146 q9 10 0 21 M212 137 q16 19 0 39 M226 128 q23 28 0 57", "#fff", 5), "", "a-blitz"), 3) + maus(236, 312, 0.62, { helm: true, kl: "||a-schreck" }) + F.halme(24, 306, 1) + F.halme(188, 312, 0.9);
        } },
      { de: ["Der Dra-che kommt raus.", "Er ist rot.", "Er ist groß.", "Er stol-pert. PLUMPS!"],
        en: ["The drag-on comes out.", "He is red.", "He is big.", "He trips. BUMP!"],
        ko: ["용이 나와요.", "용은 빨개요.", "용은 아주 커요.", "어, 어… *꽈당!"], ton: "bumm|bruell|plumps",
        bild: function () {
          return F.grund("#c6e4f2", "#eef7f2") + F.tanne(20, 190, 0.8) + F.huegel(40, 270, 160, 90, "#b5e08f") + g(fels("auf"), "translate(20 -26)") + p("M0 244 Q200 228 400 244 V320 H0 Z", "#a9d784") +
            weg(F.staub(136, 296, 1.15, "||a-staub") + F.staub(392, 292, 1.1, "||a-staub") +
              g(F.drache({ x: 262, y: 304, s: 0.98, pose: "bauch", augen: "wirr", mund: "schief" }), "", "||a-plumps") + F.sternchen(262, 146, 58, 4, "||a-dreh"), [1, 2], "d4") +
            nur(g(F.drache({ x: 262, y: 300, s: 0.86, mund: "lach" }), "", "a-kommt"), 1, "d4") + nur(g(F.drache({ x: 262, y: 302, s: 0.88, augen: "gross", brauen: "boese", mund: "auf", armL: [20, 108], armR: [240, 108] }), "", "a-wachs"), 2, "d4") +
            weg(g(M({ x: 76, y: 274, s: 0.78, augen: "gross", brauen: "hoch", mund: "o", armL: [14, 50], armR: [186, 50], beine: "sprung" }), "", "||a-schreck") + g(g(F.topfhelm(-18), "translate(8 92) scale(.72)"), "", "||a-huepf") +
              l("M40 172 l-10 -12 M112 168 l9 -12", "#fff", 4.5), [1, 2], "d4") + nur(M({ x: 76, y: 282, s: 0.78, augen: "gross", brauen: "hoch", mund: "o", blick: [7, -5], kopf: F.topfhelm(-4) }), 1, "d4") + nur(g(M({ x: 76, y: 282, s: 0.78, augen: "gross", brauen: "sorge", mund: "zaehne", blick: [7, -7], kopf: F.topfhelm(-8), armL: [62, 150], armR: [138, 150], armLvorn: true, armRvorn: true }), "", "a-zitter"), 2, "d4") + maus(26, 310, 0.56, { helm: true }) + F.stein(196, 316, 0.32);
        } },
      { de: ["Der Dra-che holt Luft.", "Kommt jetzt Feu-er?", "Nein! HICKS!", "Es kom-men Sei-fen-bla-sen."],
        en: ["He takes a deep breath.", "Will there be fire?", "No! HIC!", "Out come bub-bles!"],
        ko: ["용이 숨을 크게 쉬어요.", "불이 나올까요?", "아니요! *딸꾹!", "비눗방울이 나와요."], ton: "einatmen|klapper|hicks",
        bild: function () {
          return F.grund("#bfe3f5", "#f0f9f2") + F.wolke(60, 40, 0.8) + F.huegel(60, 280, 170, 80, "#b5e08f") + F.huegel(360, 286, 160, 100, "#c3bccf") + p("M0 256 Q200 242 400 256 V320 H0 Z", "#a9d784") +
            g(F.drache({ x: 282, y: 300, s: 0.98, mund: "o", augen: "gross", brauen: "hoch", armL: [70, 188], armR: [196, 188], armLvorn: true, armRvorn: true, mienen: [[1, { augen: "zu", brauen: "", mund: "pust" }, "d3"], [2, { augen: "kneif", brauen: "", mund: "pust" }, "d3"]] }), "", "a-atemzug|a-atemzug|a-huepf") +
            weg(g(F.blase(218, 128, 15) + F.blase(186, 96, 22) + F.blase(150, 134, 12) + F.blase(140, 62, 17) + F.blase(214, 52, 11) + F.blase(98, 104, 15) + F.blase(56, 76, 11) + F.blase(178, 28, 9) + F.blase(238, 88, 8), "", "||a-steig"), [1, 2], "d3") + nur(g(l("M150 108 h38 M138 126 h48 M152 144 h34", "#fff", 5.5), "", "a-sog"), 1) + nur(F.gedanke(64, 62, 104, 82, 88, 126, flamme(64, 66, 0.86)), 2, "d3") +
            g(M({ x: 92, y: 302, s: 0.94, augen: "gross", blick: [6, -5], mund: "", brauen: "hoch", mienen: [[2, { augen: "kneif", mund: "", brauen: "sorge" }, "d3"], [3, { augen: "stern", mund: "" }, "d3"]], kopf: F.topfhelm(-4), armL: [70, 150], armR: [128, 150], armLvorn: true, armRvorn: true, vorne: F.topfdeckel(100, 156, 1.18) + k(74, 152, 11, "#49bf98") + k(126, 152, 11, "#49bf98") }), "", "|a-zitter|a-lach") + maus(182, 312, 0.52, { helm: true, spiegel: true, kl: "||a-huepf" }) +
            F.halme(190, 308, 1) + F.blume(380, 312, 0.8);
        } },
      { de: ["Mamp-fi muss la-chen.", "Er fragt: „Wer bist du?“", "Der Dra-che sagt:", "„Ich hei-ße Stol-pi.“", "PLUMPS!"],
        en: ["Mamp-fi has to laugh.", "He asks, “Who are you?”", "The drag-on says,", "“I am Bump-y.”", "BUMP!"],
        ko: ["맘피가 웃어요.", "“넌 누구야?”", "용이 말해요.", "“난 꽈당이야.”", "*꽈당!"], ton: "kichern|brumm|plumps",
        bild: function () {
          return F.grund("#bfe3f5", "#f0f9f2") + F.wolke(330, 42, 0.9) + F.huegel(330, 284, 200, 84, "#b5e08f") + F.baum(360, 226, 0.9) + p("M0 254 Q200 240 400 254 V320 H0 Z", "#a9d784") +
            F.staub(166, 304, 1, "||a-staub") + F.staub(362, 306, 0.9, "||a-staub") + e(266, 306, 84, 8, "rgba(60,40,20,.14)") +
            g(F.drache({ x: 270, y: 306, s: 0.93, pose: "sitz", schatten: false, dreh: 10, mund: "schief", armL: [22, 170], armR: [238, 170], brauen: "hoch", mienen: [[2, { augen: "froh", mund: "auf", brauen: "" }, "d3"]] }), "", "|a-nick|a-plumps") + F.sternchen(296, 74, 44, 3, "||a-dreh") +
            g(M({ x: 94, y: 296, s: 0.98, augen: "froh", mund: "auf", armL: [62, 166], armR: [138, 166], armLvorn: true, armRvorn: true, biegL: [-30, 0], biegR: [30, 0], mienen: [[2, { augen: "auf", mund: "lach", blick: [7, -3] }, "d3"], [3, { augen: "gross", brauen: "hoch", mund: "o", blick: [6, -2] }]] }), "", "a-lach||a-schreck") +
            g(l("M20 142 l-9 -7 M18 160 l-11 0 M168 142 l9 -7 M170 160 l11 0", "#ff8f3d", 4.5), "", "a-blitz||") + maus(190, 252, 0.46, { helm: true, kl: "a-lach||" }) + g(F.topfhelm(-10), "translate(-22 278) scale(.52)") + g(F.kochloeffel(0, 0, 82, 90), "translate(96 316) scale(.72)");
        } },
      { de: ["Mamp-fi fragt:", "„Wo sind die Ei-er?“", "Stol-pi sagt:", "„Ei-er? Das sind Bäl-le!", "A-ber sie hüp-fen nicht.“"],
        en: ["Mamp-fi asks,", "“Where are the eggs?”", "Bump-y says,", "“Eggs? They are balls!", "But they do not bounce.”"],
        ko: ["맘피가 물어봐요.", "“알은 어디 있어?”", "꽈당이가 말해요.", "“알? 이건 공이야!", "그런데 안 튀어.”"], ton: "hae|boing|klong",
        bild: function () {
          return F.grund("#c9e7f4", "#f3f9ef") + F.huegel(60, 290, 220, 110, "#b9b1c8") + F.huegel(360, 292, 150, 70, "#b5e08f") + p("M0 256 Q200 242 400 256 V320 H0 Z", "#a9d784") +
            F.gedanke(318, 56, 118, 78, 212, 88, g(k(318, 56, 24, "#ff6b6b") + p("M294 56 A24 24 0 0 1 342 56 Q318 66 294 56 Z", "#fff") + k(318, 56, 24, "none", rand("#d94a4a", 3)), "", "|a-huepf|")) +
            g(F.drache({ x: 140, y: 302, s: 0.98, mund: "schief", brauen: "hoch", armL: [26, 128], armR: [236, 128], armLvorn: true, armRvorn: true, handL: F.ei({ x: 20, y: 122, s: 1, kl: "|a-huepf|" }), handR: F.ei({ x: 240, y: 122, s: 1, kl: "|a-huepf2|" }), handLoben: false, mienen: [[2, { augen: "froh", mund: "auf", brauen: "" }, "d3"], [3, { augen: "gross", brauen: "sorge", mund: "traurig", blick: [6, 7] }, "d3"]] }), "", "|a-wackel|") +
            g(F.ei({ x: 246, y: 312, s: 0.98, glanz: true }), "", "||a-plopp") + F.striche(246, 300, 26, 36, 2, 200, 340, "#fff", 4, "||a-blitz") +
            g(M({ x: 326, y: 300, s: 0.84, spiegel: true, augen: "gross", brauen: "sorge", mund: "auf", armL: [6, 96], armR: [194, 96], mienen: [[2, { augen: "gross", brauen: "hoch", mund: "o", blick: [-4, -7] }, "d3"], [3, { augen: "halb", brauen: "hoch", mund: "schief", blick: [6, 5] }, "d3"]] }), "", "a-lach||") + nur(g(F.t(384, 176, "?", 44, "#e5573f"), "", "a-huepf"), 1) + maus(22, 306, 0.52, { helm: true });
        } },
      { de: ["Da macht es KNACK!", "Ein Kü-ken kommt raus.", "Noch eins! Noch eins!", "Al-le ru-fen: „Ma-ma!“", "Stol-pi fragt: „Ich?“"],
        en: ["An egg goes CRACK!", "A chick comes out.", "One more! One more!", "They all say, “Ma-ma!”", "Bump-y asks, “Me?”"],
        ko: ["*빠직!", "병아리가 나와요.", "또 나와요! 또 나와요!", "모두 불러요. “엄마!”", "꽈당이가 물어봐요. “나?”"], ton: "knack|schluepf|piep",
        bild: function () {
          return F.grund("#ffe8d2", "#fff6e6") + k(200, 130, 150, "#fff2dc") + p("M0 250 Q200 236 400 250 V320 H0 Z", "#a9d784") +
            g(F.drache({ x: 214, y: 288, s: 0.98, pose: "sitz", augen: "gross", brauen: "hoch", mund: "o", armL: [96, 176], armLvorn: true, armR: [222, 196], blick: [-2, 5], mienen: [[3, { augen: "stern", brauen: "", mund: "auf" }, "v8 d3"]] }), "", "a-schreck||a-lach") +
            g(M({ x: 342, y: 284, s: 0.78, spiegel: true, augen: "stern", mund: "auf", armL: [8, 70], armR: [192, 70], mienen: [[1, { augen: "gross", brauen: "hoch", mund: "o", blick: [6, 6] }, "d1"]] }), "", "|a-huepf|") +
            F.herz(64, 178, 0.75, "||a-steig") + F.herz(104, 206, 0.55, "||a-steig", "#ff9ec4") + F.herz(38, 212, 0.5, "||a-steig", "#ff9ec4") +
            statt(g(F.kueken({ x: 58, y: 296, s: 1.15, schale: true, schnabel: "auf" }), "", "a-huepf v12||a-huepf"), g(F.ei({ x: 58, y: 297, s: 1.3, riss: true }), "", "a-zitter"), 1, "d1") + statt(g(F.kueken({ x: 122, y: 308, s: 1.2, schale: true, schnabel: "auf" }), "", "|a-huepf v12|a-huepf2"), g(F.ei({ x: 122, y: 309, s: 1.35, riss: true }), "", "a-zitter"), 2, "d1") +
            statt(g(F.kueken({ x: 196, y: 314, s: 1.05, schale: true, schnabel: "auf" }), "", "|a-huepf w7|a-huepf"), g(F.ei({ x: 196, y: 315, s: 1.2, riss: true }), "", "a-zitter"), 2, "d2") + maus(300, 314, 0.6, { helm: true, spiegel: true, kl: "||a-huepf2" }) +
            p("M236 316 l6 -9 l7 5 l7 -8 l6 8 l7 -4 q2 12 -14 14 q-16 2 -19 -6 Z", "#ffe08a", rand("#e0a91f", 2)) + F.halme(376, 306, 1);
        } },
      { de: ["Stol-pi bringt sie heim.", "Das Huhn backt Ku-chen.", "Mamp-fi isst fünf Stück.", "Jetzt sind sie Freun-de.", "HICKS!"],
        en: ["Bump-y takes them home.", "The hen bakes a cake.", "Mamp-fi eats five slic-es.", "Now they are all friends.", "HIC!"],
        ko: ["병아리들이 집에 왔어요.", "꼬꼬가 케이크를 구워요.", "맘피는 다섯 조각 먹어요.", "이제 모두 친구예요.", "*딸꾹!"], ton: "toast|mampf|hicks",
        bild: function () {
          return F.himmel() + F.wimpel(-6, 20, 206, 26, 18, 7) + F.wimpel(206, 26, 406, 16, 18, 7) + F.huegel(80, 276, 190, 84, "#c3e99f") + F.huegel(340, 280, 180, 80, "#b5e08f") + F.wiese(248, "#a9dc7c", 8) +
            g(F.drache({ x: 292, y: 290, s: 0.9, augen: "froh", mund: "auf", armL: [40, 118], armR: [220, 118], mienen: [[3, { augen: "gross", brauen: "hoch", mund: "o" }]] }), "", "||a-huepf") + g(F.kueken({ x: 292, y: 62, s: 0.8, augen: "froh" }), "", "|a-lach|a-huepf") +
            g(F.blase(216, 96, 13) + F.blase(194, 60, 9) + F.blase(372, 84, 14) + F.blase(352, 44, 8) + F.blase(236, 62, 6), "", "||a-steig") +
            g(M({ x: 116, y: 284, s: 0.94, augen: "froh", mund: "voll", armL: [16, 112], armR: [184, 112], armLvorn: true, armRvorn: true, handL: weg(F.kuchenstueck(12, 102, 1.05), 2, "v5 d2"), handR: weg(F.kuchenstueck(186, 102, 1.05), 2, "v12 d2"), handLoben: true, handRoben: true, mienen: [[1, { augen: "stern", mund: "auf" }], [2, { augen: "herz", mund: "voll" }, "d3"]] }), "", "|a-lach|") +
            r(20, 262, 366, 14, 7, "#fff", rand("#e6dcc8", 2)) + p("M26 276 H380 V320 H26 Z", "#ff9a86") + [44, 104, 164, 224, 284, 344].map(function (x) { return k(x, 298, 7, "#ffc0b2"); }).join("") +
            [0, 1, 2, 3, 4].map(function (i) { return e(50, 262 - i * 5.5, 25, 5.5, "#fff", rand("#cfd8df", 1.8)); }).join("") + g(F.kuchen(206, 266, 0.82, 3), "", "a-plopp||") + F.huhn({ x: 350, y: 264, s: 0.66, spiegel: true, auge: "froh", kl: "a-huepf||a-lach" }) + F.kueken({ x: 142, y: 265, s: 0.58, augen: "froh", kl: "a-huepf2||a-lach" }) + F.kueken({ x: 272, y: 264, s: 0.62, augen: "froh", kl: "a-huepf2||a-lach" }) + maus(98, 262, 0.56, { helm: true, kuchen: true, kl: "|a-lach|" });
        } }
    ],
    raetsel: [
      { seite: 2, de: ["Was war im Nest?", "Ei-er aus Gold", "Kek-se", "ein Ball"],
        en: ["What was in the nest?", "gold-en eggs", "cook-ies", "a ball"],
        ko: ["둥지에 뭐가 있었어요?", "황금알", "과자", "공"] },
      { seite: 4, de: ["Was hat Mamp-fi auf dem Kopf?", "ei-nen Topf", "ei-nen Hut", "ein Huhn"],
        en: ["What is on Mamp-fi’s head?", "a pot", "a hat", "a hen"],
        ko: ["맘피 머리에 뭐가 있어요?", "냄비", "모자", "꼬꼬"] },
      { seite: 9, de: ["Wie heißt der Dra-che?", "Stol-pi", "Stamp-fi", "Schla-fi"],
        en: ["What is the drag-on’s name?", "Bump-y", "Stomp-y", "Snooz-y"],
        ko: ["용은 이름이 뭐예요?", "꽈당이", "쿵쿵이", "쿨쿨이"] }
    ],
    malen: { de: "Was kocht Mamp-fi im Topf? Mal es!", en: "What is in Mamp-fi’s pot? Draw it!", ko: "냄비에 뭐가 있을까요? 그려 봐요!" }
  });
})(FIGUREN);
