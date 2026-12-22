// sport.js — Buch „Mampfi macht Sport“. Aufbau eines Buchs: siehe buch.js.

(function (F) {
  "use strict";
  var e = F.e, k = F.k, r = F.r, p = F.p, l = F.l, g = F.g, rand = F.rand, X = F.monster, M = function (o) { return X("mampfi", o); }, T = F.TINTE, A = F.ARTEN;

  function sportler(o) { var a = { kopf: F.stirnband() }; for (var x in o) a[x] = o[x]; return M(a); }
  function platz(y, wimpel) { return F.himmel() + F.wolke(70, 44, 0.8) + F.wolke(300, 34, 0.9) + F.huegel(80, y + 40, 190, 74, "#c3e99f") + F.huegel(330, y + 44, 190, 80, "#b5e08f") + (wimpel ? F.wimpel(-6, 14, 206, 22, 14, 7) + F.wimpel(206, 22, 406, 12, 14, 7) : "") + F.wiese(y, "#a9dc7c", 5); }
  function bahn(y1, y2) { var h = p("M0 " + y1 + " H400 V" + y2 + " H0 Z", "#e58a62"), z = (y2 - y1) / 3; return h + l("M0 " + (y1 + 2) + " H400 M0 " + (y1 + z) + " H400 M0 " + (y1 + 2 * z) + " H400 M0 " + (y2 - 2) + " H400", "#fff", 3.5, 'opacity=".85"'); }

  BUECHER.push({
    id: "sport", titel: ["Mampfi", "macht Sport"], sagTitel: "Mampfi macht Sport", farbe: "#ffd64f", farbe2: "#d9912c",
    bild: function () {
      return platz(206, true) + F.tor(214, 96, 176, 128) + F.wiese(236, "#93cf66", 5) + g(X("stampfi", { x: 66, y: 272, s: 0.7, mund: "auf", armL: [6, 70], armR: [194, 70] }), "", "a-huepf") + g(X("huepfi", { x: 330, y: 272, s: 0.72, augen: "froh", mund: "auf", armL: [20, 70], armR: [180, 70] }), "", "a-huepf2") +
        g(sportler({ x: 190, y: 304, s: 1.08, augen: "auf", mund: "auf", armL: [6, 70], armR: [178, 152], beine: "lauf", blick: [5, 3] }), "", "a-huepf") + F.ball(292, 284, 27, 14, "a-kick");
    },
    woerter: [
      ["Mamp-fi", function () { return M({ x: 60, y: 112, s: 0.56 }); }],
      ["Hüp-fi", function () { return X("huepfi", { x: 60, y: 113, s: 0.54 }); }],
      ["Stamp-fi", function () { return X("stampfi", { x: 60, y: 112, s: 0.54 }); }],
      ["Ball", function () { return F.ball(60, 62, 40, 10); }],
      ["Tor", function () { return r(4, 12, 112, 100, 14, "#a9dc7c") + F.tor(16, 34, 88, 60); }],
      ["Würs-tel", function () { return F.wurst(58, 48, 1.3, -8) + F.wurst(62, 82, 1.3, 6); }]
    ],
    seiten: [
      { text: ["Mamp-fi isst ei-nen Keks.", "Dann noch ei-nen Keks.", "Dann noch ei-nen Keks.", "Dann ist die Do-se leer."], ton: "mampf",
        bild: function () {
          var kr = ""; [[96, 262], [112, 274], [300, 268], [286, 280], [150, 288], [262, 292], [330, 256], [72, 284]].forEach(function (q, i) { kr += k(q[0], q[1], 2.6 + i % 3, "#c08544"); });
          return r(0, 0, 400, 320, 0, "#fde7d3") + r(0, 250, 400, 70, 0, "#e3bd8a") + r(0, 244, 400, 8, 0, "#fff") + g(r(0, 0, 70, 56, 4, "#fff", rand("#c58b52", 6)) + F.stern(35, 28, 18, 8, 5, "#ffcf3d"), "translate(36 34)") + l("M346 244 V118", "#8a7a63", 6) + p("M312 122 L326 68 H366 L380 122 Z", "#ffcf3d") + e(346, 122, 34, 6, "#ffe9a8") +
            r(60, 128, 280, 130, 34, "#5fb8c9") + r(74, 188, 252, 76, 20, "#74c8d8") + r(34, 164, 54, 104, 24, "#4fa5b6") + r(312, 164, 54, 104, 24, "#4fa5b6") + r(60, 264, 16, 16, 4, "#8d6240") + r(324, 264, 16, 16, 4, "#8d6240") +
            g(M({ x: 200, y: 262, s: 1.08, augen: "froh", mund: "voll", beine: "sitz", armL: [6, 104], armR: [150, 142], armRvorn: true, biegR: [16, 14], handL: F.keks(-4, 94, 1.2), schatten: false }), "", "a-lach") + kr +
            g(r(-30, -40, 60, 50, 8, "#ff6b6b") + e(0, -40, 30, 8, "#7a2f2f") + r(-34, -18, 68, 20, 4, "#fff") + F.t(0, -3, "KEKSE", 16, "#b9503f"), "translate(276 296)") + g(e(0, 0, 32, 9, "#d94a4a") + e(0, -3, 32, 9, "#ff8a8a") + k(0, -9, 5, "#d94a4a"), "translate(342 304) rotate(-8)");
        } },
      { text: ["Da kommt Hüp-fi.", "Sie ruft:", "„Komm mit zum Sport!“", "Mamp-fi fragt:", "„Kann man das es-sen?“"], ton: "boing",
        bild: function () {
          return r(0, 0, 400, 320, 0, "#fde7d3") + r(0, 250, 400, 70, 0, "#e3bd8a") + r(0, 244, 400, 8, 0, "#fff") + r(20, 60, 110, 190, 4, "#c58b52") + r(30, 70, 90, 180, 2, "#bfe8fb") + p("M30 214 Q74 196 120 210 V250 H30 Z", "#a9dc7c") + F.sonne(98, 100, 11) +
            '<path d="M8 292 Q24 232 44 292" fill="none" stroke="#fff" stroke-width="5" stroke-dasharray="2 12" stroke-linecap="round"/>' +
            g(X("huepfi", { x: 122, y: 268, s: 1.06, augen: "froh", mund: "auf", beine: "sprung", armL: [14, 66], armR: [186, 84], kopf: p("M53 74 Q100 58 147 74 L149 84 Q100 68 51 84 Z", "#6ab2f2"), handR: F.ball(196, 72, 23, 20) }), "", "a-huepf") + e(122, 300, 48, 6, "rgba(60,40,20,.14)") +
            M({ x: 300, y: 300, s: 1.02, spiegel: true, augen: "auf", brauen: "hoch", mund: "zunge", blick: [5, -3], armL: [16, 150], armR: [146, 132], armRvorn: true, biegR: [22, 16] }) +
            F.gedanke(322, 58, 122, 78, 312, 124, F.ball(300, 58, 18, 0) + F.t(328, 68, "+", 30, T) + F.wurst(356, 58, 0.5, -10));
        } },
      { text: ["Zu-erst tur-nen al-le.", "Ar-me hoch! Ar-me run-ter!", "Mamp-fi macht mit.", "Er sagt: „Puh! Fer-tig?“", "Hüp-fi lacht: „Nein!“"], ton: "schnauf",
        bild: function () {
          return platz(196, true) + F.baum(366, 210, 0.8) + e(200, 292, 176, 22, "#93cf66") +
            g(X("stampfi", { x: 72, y: 282, s: 0.8, augen: "auf", mund: "lach", armL: [14, 40], armR: [186, 40] }), "", "a-huepf") + g(X("huepfi", { x: 330, y: 284, s: 0.86, augen: "froh", mund: "auf", armL: [34, 34], armR: [166, 34], kopf: p("M53 74 Q100 58 147 74 L149 84 Q100 68 51 84 Z", "#6ab2f2") }), "", "a-huepf2") +
            g(sportler({ x: 200, y: 304, s: 1.02, augen: "halb", brauen: "sorge", mund: "zunge", armL: [12, 158], armR: [188, 158] }), "", "a-schnauf") + F.tropfen(122, 176, 0.9) + F.tropfen(282, 172, 0.9) + F.tropfen(108, 214, 0.7) + F.tropfen(296, 212, 0.7);
        } },
      { text: ["Jetzt lau-fen al-le.", "Ach-tung! Fer-tig! Los!", "Hüp-fi hüpft.", "Stamp-fi stampft.", "Mamp-fi schnauft."], ton: "lauf",
        bild: function () {
          return platz(150, true) + bahn(178, 312) + r(6, 118, 12, 190, 3, "#fff") + p("M6 118 h12 v12 h-12 Z M6 142 h12 v12 h-12 Z M6 166 h12 v12 h-12 Z", "#2f3a4a") +
            '<path d="M210 206 Q250 120 290 200 Q310 128 338 170" fill="none" stroke="#fff" stroke-width="5" stroke-dasharray="2 11" stroke-linecap="round"/>' +
            g(X("huepfi", { x: 344, y: 226, s: 0.78, augen: "froh", mund: "auf", beine: "sprung", armL: [14, 80], armR: [186, 60], schatten: false }), "", "a-huepf") + e(344, 252, 34, 5, "rgba(60,40,20,.16)") +
            g(X("stampfi", { x: 214, y: 278, s: 0.86, augen: "auf", blick: [4, 0], mund: "auf", beine: "lauf", armL: [0, 120], armR: [196, 96] }), "", "a-stampf") + F.staub(150, 288, 0.9, "a-staub") +
            g(sportler({ x: 82, y: 310, s: 0.88, dreh: 6, augen: "halb", brauen: "sorge", mund: "zunge", beine: "lauf", armL: [4, 122], armR: [184, 150] }), "", "a-schnauf") + F.tropfen(26, 186, 0.8) + F.tropfen(150, 188, 0.7) + F.dampf(140, 236, 0.36, "a-steig");
        } },
      { text: ["Was riecht da so gut?", "Da gibt es Würs-tel!", "Mamp-fi bleibt ste-hen.", "Er sagt: „Zwei, bit-te!“"], ton: "mmm",
        bild: function () {
          return platz(168) + X("dampfi", { x: 296, y: 186, s: 0.46, augen: "froh", mund: "auf", schatten: false }) + F.stand(296, 246, 1.02) + r(204, 150, 184, 14, 5, "#f0c58a") + F.wurst(248, 150, 0.6, -4) + F.wurst(346, 150, 0.6, 5) +
            bahn(246, 318) + l("M218 132 q-14 -14 -30 -4 t-34 -4", "#fff", 7, 'opacity=".9"') + l("M226 112 q-16 -12 -34 -2 t-30 -8", "#fff", 6, 'opacity=".75"') +
            g(sportler({ x: 116, y: 306, s: 1.04, augen: "herz", mund: "zunge", armR: [186, 92], armL: [16, 146], beine: "steh", handR: l("M178 74 L172 54 M192 72 L198 53", A.mampfi.f.arm, 13) }), "", "a-huepf");
        } },
      { text: ["Mamp-fi ist der Letz-te.", "A-ber er ist satt.", "Er ruft: „Das war toll!", "Was kommt jetzt?“"], ton: "geschafft",
        bild: function () {
          return platz(166) + bahn(206, 320) + l("M262 64 V250 M392 64 V250", "#8a7a63", 8) + r(256, 58, 142, 38, 6, "#e5484d") + F.t(327, 85, "ZIEL", 27, "#fff") + p("M286 206 h12 v114 h-12 Z", "#fff") + p("M286 206 h6 v12 h-6 Z M292 218 h6 v12 h-6 Z M286 230 h6 v12 h-6 Z M292 242 h6 v12 h-6 Z M286 254 h6 v12 h-6 Z M292 266 h6 v12 h-6 Z M286 278 h6 v12 h-6 Z M292 290 h6 v12 h-6 Z M286 302 h6 v12 h-6 Z", "#2f3a4a") +
            X("stampfi", { x: 352, y: 262, s: 0.62, augen: "zu", mund: "o" }) + X("huepfi", { x: 312, y: 226, s: 0.54, augen: "halb", mund: "schief" }) + F.zzz(344, 142, 0.5, "a-steig") +
            g(sportler({ x: 160, y: 308, s: 1.14, augen: "froh", mund: "auf", beine: "lauf", armL: [8, 84], armR: [192, 78], handL: F.wurst(2, 72, 0.8, -50), handR: F.wurst(196, 64, 0.8, 50), kleid: e(100, 152, 52, 40, A.mampfi.f.bauch) + k(100, 172, 3, "#8fd3ba") }), "", "a-huepf");
        } },
      { text: ["Jetzt sprin-gen al-le weit.", "Hüp-fi springt sehr weit.", "Mamp-fi springt auch.", "PLUMPS!", "Da ist jetzt ein Loch."], ton: "plumps",
        bild: function () {
          return platz(150) + p("M60 194 H400 V320 H20 Z", "#f3dfae") + l("M100 214 q10 -6 20 0 M330 212 q10 -6 20 0 M70 300 q10 -6 20 0 M344 300 q10 -6 20 0 M240 206 q10 -6 20 0", "#dfc584", 4) +
            '<path d="M16 178 Q170 6 326 176" fill="none" stroke="#fff" stroke-width="6" stroke-dasharray="2 14" stroke-linecap="round"/>' + X("huepfi", { x: 344, y: 218, s: 0.72, augen: "froh", mund: "auf", armL: [20, 60], armR: [180, 60] }) +
            F.staub(94, 256, 1.2, "a-staub") + F.staub(286, 260, 1.2, "a-staub") + e(188, 276, 104, 30, "#cfae69") + e(188, 280, 92, 23, "#8f7440") +
            g(sportler({ x: 188, y: 348, s: 1.08, augen: "wirr", mund: "schief", armL: [10, 78], armR: [190, 78], schatten: false, beine: "" }), "", "a-plumps") + p("M84 276 A104 30 0 0 0 292 276 L292 330 H84 Z", "#f3dfae") + p("M84 276 A104 30 0 0 0 292 276 A104 34 0 0 1 84 276 Z", "#cfae69") + F.sternchen(188, 128, 56, 4, "a-dreh") +
            l("M70 306 q10 -6 20 0 M290 312 q10 -6 20 0", "#dfc584", 4) + k(74, 284, 4, "#dfc584") + k(306, 284, 5, "#dfc584") + k(320, 270, 3, "#dfc584");
        } },
      { text: ["Jetzt kommt der Ball.", "Mamp-fi steht im Tor.", "Stamp-fi schießt.", "BUMM!", "Der Ball fliegt!"], ton: "bumm",
        bild: function () {
          return platz(140) + F.tor(196, 66, 190, 142) + F.wiese(196, "#93cf66", 3) + e(292, 214, 110, 12, "#86c25c") +
            sportler({ x: 292, y: 216, s: 0.82, augen: "gross", brauen: "hoch", mund: "o", blick: [-6, 2], armL: [2, 66], armR: [198, 66], kopf: F.stirnband("#3fa9d6") }) +
            g(X("stampfi", { x: 92, y: 306, s: 1.02, spiegel: false, augen: "auf", blick: [5, -3], brauen: "boese", mund: "auf", beine: "steh", armL: [2, 96], armR: [198, 82] }) + g(e(0, 0, 38, 17, A.stampfi.f.fuss) + e(20, 2, 6.5, 5, "#a9d3f7") + e(26, -7, 5, 5, "#a9d3f7"), "translate(176 270) rotate(-34)"), "", "a-stampf") +
            F.striche(206, 244, 6, 22, 5, -80, 40, "#ff8f3d", 6, "a-blitz") + l("M196 238 L214 218 M210 250 L228 230", "#fff", 5) + F.ball(244, 200, 22, 30, "a-kick") + F.staub(44, 312, 0.9, "a-staub");
        } },
      { text: ["Der Mund geht auf.", "HAPS!", "Der Mund geht zu.", "Wo ist der Ball?"], ton: "haps",
        bild: function () {
          return F.grund("#a9dc7c") + r(0, 0, 400, 250, 0, "#bfe8fb") + F.wiese(214, "#93cf66", 4) + F.tor(22, 14, 356, 246) +
            g(sportler({ x: 200, y: 308, s: 1.5, augen: "gross", brauen: "hoch", mund: "", blick: [0, 5], armL: [10, 92], armR: [190, 92], kopf: F.stirnband("#3fa9d6"), vorne: k(56, 130, 19, A.mampfi.f.backe) + k(144, 130, 19, A.mampfi.f.backe) + p("M60 124 Q100 110 140 124 Q146 164 100 168 Q54 164 60 124 Z", "#7a1f3d") + F.ball(100, 143, 23, 20) + r(74, 119, 13, 12, 2.5, "#fff") + r(113, 119, 13, 12, 2.5, "#fff") }), "", "a-lach") +
            l("M86 44 L108 70 M58 92 L84 106 M314 44 L292 70 M342 92 L316 106", "#ff8f3d", 7);
        } },
      { text: ["Al-le su-chen den Ball.", "Ist er im Gras? Nein.", "Ist er im Baum? Nein.", "Er ist im Bauch!"], ton: "gluck",
        bild: function () {
          return platz(170) + F.baum(80, 214, 1.32) + g(X("huepfi", { x: 92, y: 116, s: 0.5, augen: "gross", brauen: "hoch", mund: "o", blick: [4, 6], schatten: false }), "", "a-huepf") + F.busch(80, 60, 0.7, "#6fbf6a", "#5aa95a") +
            F.wiese(240, "#93cf66", 6) + g(X("stampfi", { x: 86, y: 300, s: 0.78, dreh: 10, augen: "halb", brauen: "hoch", blick: [-3, 6], mund: "schief", armL: [4, 170], armR: [170, 178] }), "") + [20, 44, 112, 138, 160].map(function (x, i) { return F.halme(x, 306 + (i % 2) * 6, 1.5, "#6fb24a"); }).join("") +
            g(sportler({ x: 284, y: 304, s: 1.18, augen: "gross", blick: [-5, 2], mund: "strich", armL: [22, 156], armR: [178, 156], kopf: F.stirnband("#3fa9d6"), bauch: k(100, 156, 37, "#dffaf0") + '<g opacity=".4">' + F.ball(100, 156, 29, 14) + "</g>" + k(100, 156, 37, "none", rand("#8fd9c0", 3)) }), "", "a-zitter") + F.t(330, 74, "?", 60, "#e5573f") + F.t(232, 62, "?", 40, "#ff8f3d");
        } },
      { text: ["Mamp-fi macht RÜLPS!", "Der Ball fliegt raus.", "Er fliegt und fliegt.", "TOR! TOR! TOR!", "Mamp-fi hat ge-won-nen!"], ton: "ruelpstor",
        bild: function () {
          return platz(140, true) + F.tor(262, 84, 128, 100) + F.wiese(182, "#93cf66", 3) + X("schlafi", { x: 344, y: 190, s: 0.48 }) +
            '<path d="M168 184 C196 120 236 94 276 104" fill="none" stroke="#fff" stroke-width="8" stroke-dasharray="3 15" stroke-linecap="round"/>' + F.ball(292, 116, 19, 40, "a-kick") + F.striche(292, 116, 26, 40, 6, 90, 330, "#ff8f3d", 5, "a-blitz") +
            g(sportler({ x: 104, y: 304, s: 1.22, augen: "kneif", mund: "gross", armL: [30, 156], armR: [170, 156], kopf: F.stirnband("#3fa9d6") }), "", "a-ruelps") + F.dampf(176, 196, 0.6, "a-steig") +
            g(X("huepfi", { x: 236, y: 306, s: 0.66, augen: "froh", mund: "auf", armL: [20, 60], armR: [180, 60], beine: "sprung" }), "", "a-huepf") + g(X("stampfi", { x: 340, y: 308, s: 0.66, augen: "froh", mund: "auf", armL: [6, 60], armR: [194, 60] }), "", "a-huepf2");
        } },
      { text: ["Mamp-fi be-kommt Gold.", "Es glänzt. Es ist rund.", "Es ist aus Scho-ko-la-de.", "MAMPF!", "Jetzt ist es weg."], ton: "mampf",
        bild: function () {
          var s = ""; for (var i = 0; i < 16; i += 2) { var a = i * Math.PI / 8, b = (i + 1) * Math.PI / 8; s += p("M200 150 L" + F.n(200 + 420 * Math.cos(a)) + " " + F.n(150 + 420 * Math.sin(a)) + " L" + F.n(200 + 420 * Math.cos(b)) + " " + F.n(150 + 420 * Math.sin(b)) + " Z", "#cdefff"); }
          return F.grund("#aee2fa") + s + F.wimpel(-6, 12, 206, 20, 12, 7) + F.wimpel(206, 20, 406, 10, 12, 7) + r(130, 248, 140, 80, 4, "#fff", rand("#d3dde6", 3)) + F.t(200, 302, "1", 44, "#e0a91f") + r(18, 274, 114, 60, 4, "#eef3f7", rand("#d3dde6", 3)) + F.t(75, 312, "2", 32, "#8fa3b8") + r(268, 284, 114, 50, 4, "#eef3f7", rand("#d3dde6", 3)) + F.t(325, 315, "3", 28, "#c98f4e") +
            X("huepfi", { x: 74, y: 276, s: 0.72, augen: "gross", brauen: "hoch", mund: "o", blick: [5, -2] }) + X("stampfi", { x: 328, y: 286, s: 0.66, augen: "gross", brauen: "hoch", mund: "o", blick: [-5, -2] }) +
            g(sportler({ x: 200, y: 250, s: 1.06, augen: "froh", mund: "voll", armL: [44, 146], armR: [156, 146], armLvorn: true, armRvorn: true, biegL: [-26, 4], biegR: [26, 4], kopf: F.stirnband("#3fa9d6"), kleid: p("M52 116 L90 150 H110 L148 116 H132 L100 142 L68 116 Z", "#e5484d") + k(100, 164, 25, "#8a5232") + p("M75 164 A25 25 0 0 0 119 180 L104 166 L98 139 A25 25 0 0 0 75 164 Z", "#ffcf3d", rand("#e0a91f", 2.5)) + k(119, 146, 9, A.mampfi.f.bauch) + k(108, 138, 8, A.mampfi.f.bauch) + k(126, 159, 8, A.mampfi.f.bauch) }), "", "a-lach") +
            F.stern(118, 74, 13, 5.5, 5, "#ffcf3d") + F.stern(284, 66, 15, 6, 5, "#ffcf3d") + F.stern(40, 118, 10, 4, 5, "#ffcf3d") + F.stern(364, 128, 11, 4.6, 5, "#ffcf3d") + k(166, 214, 2.6, "#8a5232") + k(236, 216, 2.6, "#8a5232") + k(228, 228, 2, "#8a5232");
        } }
    ],
    raetsel: [
      ["Was isst Mamp-fi zu-erst?", "Kek-se", "Äp-fel", "Sup-pe", 1],
      ["Wo ist der Ball?", "im Bauch", "im Baum", "im Gras", 10],
      ["Was ist aus Scho-ko-la-de?", "das Gold", "das Tor", "der Baum", 12]
    ],
    malen: "Wo fliegt der Ball hin? Mal es!"
  });
})(FIGUREN);
