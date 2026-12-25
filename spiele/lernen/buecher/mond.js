// mond.js — Buch „Mampfi am Mond“ (Weltraum, Teil 4). Beginnt dort, wo mars.js aufhört: auf dem Heimflug vom Mars. Aufbau eines Buchs: siehe buch.js.
// Jedes Bild hat drei Bewegungen, eine je Antippen, in der Reihenfolge des Textes; dazu drei Geräusche. Mondboden, Kuschelstein, Nudeln und die langen Figuren stehen in mondland.js, der Schwerkraft-Egalisator in kosmos.js.
// Auf Seite 3 läuft die Musik der Sternenkarte, auf Seite 8 eine eigene (musik.js).
//
// Was davon stimmt und was erfunden ist:
//   Seite 4   Am Mond wiegt alles nur ein Sechstel (NASA, Moon Fact Sheet). Ein Stein, den man dort gleich fest wirft, fliegt sechsmal so hoch und bleibt sechsmal so lange oben. Dass er erst
//             neun Seiten später herunterkommt, ist übertrieben.
//   Seite 6   Die Astronauten sind am Mond oft gehüpft statt gegangen, auch weil ihre Anzüge so steif waren. Lang wird man im All wirklich, aber nur um bis zu drei Hundertstel.
//   Seite 8   Vom Mond kann man nicht wegspringen: Dazu müsste man 2,38 Kilometer in der Sekunde schnell sein. Vom kleinen Marsmond Deimos (Seite 5 im Mars-Buch) ginge es fast, dort reichen
//             gut fünf Meter in der Sekunde.
//   Seite 11  Schwerkraft kann niemand ein- und ausschalten.
//   Seite 14  Blinki ist am Mond daheim. Auf der Erde ist er sechsmal so schwer, deshalb wird er platt (schon auf Seite 12 und 13, neben dem Schwerkraft-Egalisator).
//
// Der Bogen zu den anderen Teilen: Das Nudelwasser ist das Wasser aus dem See unter dem Mars (Teil 3). Der Eiswürfel im Glas ist der, der mitwollte. Mampfi ist Ingenieur (Teil 1).
// Zum Entdecken: der Kuschelstein (Klasse kuschelstein). Blinki wirft ihn auf Seite 4 hoch, und dann fliegt er auf jeder Seite irgendwo herum, bis er auf Seite 13 landet. Nur der Eiswürfel merkt es.

(function (F) {
  "use strict";
  var e = F.e, k = F.k, r = F.r, p = F.p, l = F.l, g = F.g, n = F.n, nur = F.nur, weg = F.weg, statt = F.statt, rand = F.rand, X = F.monster, M = function (o) { return X("mampfi", o); }, T = F.TINTE, A = F.ARTEN;
  var mit = F.mit, helm = F.siebmampfi, rakete = F.reiserakete, handstand = F.handstand, W = F.wuerfel, KS = F.kuschelstein, lang = F.lang;

  // ---------- Bausteine für dieses Buch ----------
  function platt(o) { return mit({ sx: 1.24, sy: 0.64 }, o); }                       // Blinki, wo er schwer ist
  // Der Eiswürfel im Glas; schaut (blick) meistens nach oben
  function glas(x, y, s, o) { return F.saftglas(x, y, s, W(-2, 6, 0.98, mit({ augen: "gross", mund: "auf", arme: true, blick: [2, -8] }, o)), false, true); }
  // Gepunkteter Umriss von Mampfi ohne Helm: Füße bei (x, y); sx, sy: gestreckt
  function umriss(x, y, s, sx, sy) {
    return g('<g fill="rgba(255,255,255,.16)" stroke="#fff" stroke-width="5" stroke-dasharray="3 12" stroke-linecap="round" stroke-linejoin="round"><path d="M66 54 L56 20 L86 45 M134 54 L144 20 L114 45"/><path d="M100 38 C150 38 173 80 173 123 C173 170 140 194 100 194 C60 194 27 170 27 123 C27 80 50 38 100 38 Z"/></g>', "translate(" + x + " " + y + ") scale(" + n(s * (sx || 1) * 100) / 100 + " " + n(s * (sy || 1) * 100) / 100 + ") translate(-100 -200)");
  }
  function puenktchen(d, x) { return '<path d="' + d + '" fill="none" stroke="#fff" stroke-width="4.5" stroke-dasharray="1 11" stroke-linecap="round" opacity="' + (x || 0.8) + '"/>'; }
  function schatten(x, y, b) { return e(x, y, b, b * 0.17, "rgba(120,80,10,.24)"); }

  BUECHER.push({
    id: "mond", ort: "mond", farbe: "#ff9fc0", farbe2: "#b03a6b",
    titel: { de: ["Mamp-fi", "am Mond"], en: ["Mamp-fi", "on the Moon"], ko: ["달에 간", "맘피"] },
    bild: function () {
      return F.mondhimmel(33, [52, 50, 24], [[226, 120, 90], [330, 60, 34]]) + F.mondboden(238, 24) + F.krater(196, 296, 26) + F.krater(284, 262, 11) + F.krater(372, 304, 18) +
        rakete({ x: 338, y: 246, s: 0.44, dreh: 6 }, { augen: "zu", mund: null }, handstand({ augen: "froh", mund: "lach" })) + KS(330, 62, 0.95, { dreh: 14 }) +
        schatten(222, 262, 34) + g(helm(lang({ x: 222, y: 216, s: 0.66, dreh: 5, augen: "froh", mund: "zaehne", armL: [4, 66], armR: [196, 66], beine: "sprung", schatten: false })) + F.nudel("M120 214 C150 250 176 172 196 200 S 227 190 229 158", 7) + F.biss(lang({ x: 222, y: 216, s: 0.66, dreh: 5 })) +
          X("blinki", { x: 78, y: 300, s: 0.86, augen: "auf", blick: [7, -8], mund: "auf", armL: [20, 120], armR: [176, 104] }), "", "a-huepf");
    },
    woerter: [
      ["Mond", "moon", "달", function () { return r(5, 5, 110, 110, 16, "#1b2459") + F.sterne([[20, 24, 2], [100, 98, 2.2], [98, 22, 4.6]]) + F.mond(60, 60, 36); }],
      ["Ku-schel-stein", "cud-dle stone", "돌멩이 인형", function () { return e(60, 98, 46, 8, "rgba(60,40,20,.14)") + KS(60, 62, 2.1); }],
      ["Topf", "pot", "냄비", function () { return F.kochtopf(60, 104, 0.64, F.nudelhaufen(0, -4, 0.9)) + F.dampf(50, 42, 0.34) + F.dampf(74, 42, 0.3); }],
      ["Tram-po-lin", "tram-po-line", "트램펄린", function () { return l("M20 66 V104 M100 66 V104 M44 72 V108 M76 72 V108", "#7f93a8", 6) + e(60, 64, 52, 15, "#3fa9d6") + e(60, 62, 41, 10.5, "#2b3a55") + l("M60 46 V18 M50 28 L60 16 L70 28", "#ffb347", 6); }],
      ["Nu-del", "noo-dle", "국수", function () { return F.nudel("M12 88 C24 40 40 96 54 58 S 78 24 88 62 S 104 92 108 34", 9); }],
      ["He-bel", "le-ver", "손잡이", function () { return F.egalisator({ x: 45, y: 110, s: 0.9, zahl: 3 }) + l("M93 8 V34 M82 25 L93 37 L104 25", "#ffb347", 6); }]
    ],
    seiten: [
      // 3: Blinki weint
      { de: ["Die Ra-ke-te fliegt heim.", "Da weint Blin-ki:", "„Mein Ku-schel-stein!", "Er liegt noch am Mond!“"],
        en: ["The rock-et flies home.", "Then Blink-y cries,", "“My cud-dle stone!", "It is still on the moon!”"],
        ko: ["로켓이 집으로 날아가요.", "그때 깜빡이가 울어요.", "“내 돌멩이 인형!", "달에 두고 왔어!”"], ton: "rakete|schluchz|allein", musik: "karte",
        bild: function () {
          var gedanke = F.gedanke(92, 116, 146, 92, 100, 190, p("M34 140 Q92 118 150 140 Q134 156 92 158 Q50 156 34 140 Z", "#ffe27a") + e(56, 143, 7, 2.4, "#e0a93a") + e(130, 143, 6, 2, "#e0a93a") + KS(92, 118, 0.92, { kl: "||a-huepf" }));
          var fenster = F.weltall() + F.sternenfeld(150, 5) + g(F.mond(200, 160, 23), "", "a-naeher||");
          return F.zentrale({ fenster: fenster, fensterR: 46, fensterY: 84, strahl: 0.4, schlafi: g(X("schlafi", { x: 374, y: 172, s: 0.38, dreh: -64, schatten: false }), "", "i-atmen") }) +
            g(X("dampfi", { x: 330, y: 286, s: 0.76, augen: "gross", brauen: "sorge", blick: [-8, 0], mund: "o", armL: [14, 120], handL: g(l("M0 44 V-34", "#d9a566", 8), "translate(12 128) rotate(20)"), armR: [186, 160], schatten: false, mienen: [[1, { augen: "froh", mund: "lach" }, "d3"]] }), "", "a-lach||") + F.dampf(276, 226, 0.5, "a-steig||") + F.dampf(306, 214, 0.42, "a-steig v3||") + F.kochtopf(300, 320, 0.8, F.nudelhaufen(0, -5, 1.05)) +
            g(gedanke, "", "||a-lach") +
            g(X("blinki", { x: 82, y: 318, s: 0.88, augen: "zu", mund: "gross", traenen: true, armL: [40, 168], armR: [160, 168], schatten: false, mienen: [[1, { augen: "auf", mund: "klein", blick: [8, -6] }, "d3"], [3, { augen: "gross", brauen: "sorge", mund: "traurig", blick: [2, -8], traenen: true }, "d3"]] }), "", "|a-schnauf|") + weg(F.tropfen(38, 266, 0.9, "", "|a-tropf|") + F.tropfen(128, 266, 0.9, "", "|a-tropf v3|"), 1, "d3") + nur(e(82, 316, 56, 6, "#8fdcf7"), 2, "v5 d3") +
            helm({ x: 200, y: 320, s: 0.72, augen: "gross", brauen: "sorge", blick: [-8, 0], mund: "voll", armL: [14, 156], armR: [178, 128], handR: g(l("M0 34 V-26", "#aab6c2", 7) + l("M-9 -48 V-32 Q-9 -24 0 -24 Q9 -24 9 -32 V-48 M0 -48 V-26", "#aab6c2", 5), "translate(180 118) rotate(10)"), schatten: false, mienen: [[1, { augen: "herz", mund: "zunge" }, "d3"]] }) + F.nudel("M195 268 q-6 10 1 18 t-2 16", 4) + glas(146, 319, 0.33, { blick: [-7, -2], mund: "o" });
        } },
      // 4: Der Stein fliegt
      { de: ["BUMM! Da ist der Mond.", "Und da ist der Stein!", "Blin-ki wirft ihn hoch.", "Er fliegt und fliegt."],
        en: ["BUMP! Here is the moon.", "And there is the stone!", "Blink-y throws it up high.", "The stone flies and flies."],
        ko: ["*쿵! 달에 도착했어요.", "저기 돌멩이가 있어요!", "깜빡이가 돌을 높이 던져요.", "돌이 계속 계속 올라가요."], ton: "landung|kichern|aufwaerts",
        bild: function () {
          return F.mondhimmel(41, [44, 46, 20], [[176, 62, 40], [330, 130, 70]]) + F.mondboden(222) + F.krater(214, 262, 15) + F.krater(384, 306, 18) + F.krater(26, 254, 12) +
            F.krater(52, 300, 32) + p("M26 298 Q52 284 80 299 Q66 308 50 308 Q34 307 26 298 Z", "#ff9ec4") + l("M34 299 Q52 291 72 300", "#ffd3e4", 3) +
            schatten(322, 306, 52) + F.staub(286, 306, 0.9, "a-staub v5||") + F.staub(362, 306, 0.9, "a-staub v5||") +
            g(rakete({ x: 322, y: 232, s: 0.6, dreh: 4 }, { augen: "froh", mund: "auf", mienen: [[3, { augen: "auf", mund: "o", blick: [-6, -7] }, "d4"]] }, handstand({ augen: "froh", mund: "lach" })), "", "a-lande||") +
            weg(puenktchen("M142 178 Q148 120 170 78"), [1, 2], "d2") + weg(F.ziel(KS(174, 62, 1.06, { dreh: 24 }), -36, 112, "||a-hochwurf"), [1, 2], "d2") +
            statt(weg(X("blinki", { x: 138, y: 306, s: 1.02, augen: "froh", mund: "gross", armL: [30, 76], armR: [170, 76] }), 1, "d2"),
              g(X("blinki", { x: 138, y: 306, s: 1.02, augen: "herz", mund: "auf", armL: null, armR: null }) + KS(138, 270, 1.15) + l("M92 250 Q112 284 132 280 M184 250 Q164 284 146 280", A.blinki.f.arm, 17), "", "a-huepf"), 2, "d3") + nur(F.herz(78, 176, 0.8) + F.herz(200, 162, 0.6, "", "#ff9ec4") + F.herz(96, 140, 0.5), 2, "v3 d3");
        } },
      // 5: Keiner schaut nach oben
      { de: ["Wo ist der Stein?", "Al-le su-chen ihn.", "Mamp-fi sucht im Topf.", "Damp-fi sucht im Loch.", "Kei-ner schaut nach o-ben."],
        en: ["Where is the stone?", "They all look.", "Mamp-fi checks the pot.", "Puff-y checks a hole.", "No one looks up."],
        ko: ["돌이 어디 갔지?", "모두 돌을 찾아요.", "맘피는 냄비를 봐요.", "모락이는 구멍을 봐요.", "아무도 위를 안 봐요."], ton: "wuehl|dose|pfeif",
        bild: function () {
          var frage = function (x, y, gr, v) { return g(F.t(x, y, "?", gr, "#ffcf3d", 'stroke="#2b2233" stroke-width="5" paint-order="stroke"'), "", "a-huepf" + (v || "") + "||"); };
          return F.mondhimmel(52, [356, 44, 20], [[212, 60, 44]]) + F.mondboden(212) + F.krater(24, 244, 13) + F.krater(284, 240, 10) + rakete({ x: 172, y: 222, s: 0.31, dreh: -4, schlafi: null }) + X("schlafi", { x: 300, y: 232, s: 0.4, dreh: -84, schatten: false }) + F.zzz(212, 212, 0.34) +
            KS(212, 60, 0.9, { dreh: -16, kl: "||a-schaukeln" }) + nur(F.sternchen(212, 62, 40, 6, ""), 3, "d3") +
            schatten(92, 306, 66) + g(F.siebhelm(-8, true), "translate(30 312) scale(.34) translate(-100 -68)") + F.kochtopf(98, 304, 1, g(M({ x: 0, y: -54, s: 0.7, dreh: 180, sx: 0.9, sy: 1.26, schatten: false, armL: [-6, 148], armR: [206, 148] }), "", "|a-zappel|") + F.nudel("M-30 -74 q-14 6 -14 20 t-8 20", 5) + F.nudel("M30 -86 q14 8 8 24", 5), "a-wackel|a-zitter|") + F.nudel("M58 232 q-10 14 -2 28 t-4 22", 6) + F.nudel("M138 233 q12 12 4 26", 6) + nur(F.nudel("M40 178 q-16 -14 -8 -34", 5) + F.nudel("M158 170 q18 -10 12 -32", 5) + F.nudel("M64 128 q-10 -14 4 -26", 5), 2, "d2") +
            F.krater(344, 290, 47, X("dampfi", { x: 344, y: 233, s: 0.64, dreh: 180, sx: 0.88, sy: 1.22, schatten: false, armL: null, armR: null }), "a-wackel|a-zappel|") + nur(F.qualm([[304, 258, 9], [382, 254, 11], [344, 240, 8]]).replace(/#fff"/g, '#ffec9e"').replace(/#b7c8d8/g, "#e0b64a"), 2, "d2") +
            schatten(232, 311, 34) + g(X("blinki", { x: 232, y: 311, s: 0.7, augen: "auf", brauen: "sorge", blick: [-3, 9], mund: "klein", armL: [40, 70], armR: [160, 70], schatten: false, vorne: F.stein(100, 74, 1.1, "#e9c65f", "#fff0b0") }), "", "a-guck||") +
            glas(288, 318, 0.36, { kl: "||a-huepf" }) + frage(26, 172, 38) + frage(276, 180, 34, "2") + frage(382, 196, 38);
        } },
      // 6: leicht und lang
      { de: ["Mamp-fi will ge-hen.", "BOING! Er hüpft.", "Am Mond ist er leicht.", "Am Mond ist er lang!", "Ge-hen geht hier nicht."],
        en: ["Mamp-fi wants to walk.", "BOING! He hops.", "He is light here.", "He is long here!", "You can-not walk here."],
        ko: ["맘피가 걸으려고 해요.", "*깡충! 자꾸 뛰게 돼요.", "달에서는 몸이 가벼워요.", "달에서는 몸이 길어져요!", "여기서는 못 걸어요."], ton: "mondhopp|pfff|gummi",
        bild: function () {
          var latte = r(346, 54, 13, 246, 3, "#fff6d8", rand("#d9a53a", 2.5)); for (var i = 0; i < 12; i++) latte += l("M346 " + (72 + i * 19) + " h" + (i % 3 ? 6 : 10), "#b98550", 2.4);
          return F.mondhimmel(63, [40, 126, 18], [[196, 130, 100], [92, 44, 36]]) + F.mondboden(238, 9) + F.krater(150, 300, 22) + F.krater(246, 262, 9) + F.krater(20, 268, 11) + KS(92, 44, 0.76, { dreh: 40 }) +
            umriss(306, 300, 0.66) + latte + l("M240 168 H342 M240 60 H342", "#ff8f3d", 3.4, 'stroke-dasharray="9 7"') + g(l("M353 162 V72 M345 82 L353 70 L361 82", "#e5484d", 5.5), "", "||a-huepf") +
            X("dampfi", lang({ x: 374, y: 306, s: 0.54, augen: "gross", brauen: "hoch", mund: "o", blick: [-8, -7], armL: [4, 108], armR: [176, 150], schatten: false })) +
            puenktchen("M-6 292 Q24 214 58 292 Q98 190 146 284 Q162 236 184 214") + schatten(204, 300, 40) +
            g(X("blinki", { x: 66, y: 308, s: 0.72, augen: "froh", mund: "auf", armL: [30, 176], armR: [172, 150], schatten: false, mienen: [[2, { augen: "kneif", mund: "pust" }, "d3"]] }), "", "a-lach||a-lach") + nur(F.wind([[196, 212, 50], [176, 232, 40], [206, 192, 36]], "#fff", 5), 2, "d3") +
            F.ziel(g(g(helm(lang({ x: 204, y: 264, s: 0.66, augen: "gross", brauen: "hoch", mund: "auf", blick: [0, 7], armL: [2, 84], armR: [198, 84], beine: "sprung", schatten: false, mienen: [[3, { augen: "froh", mund: "gross" }, "d3"]] }, 1)), "", "||a-streck"), "", "|a-schweb|"), 0, 34, "a-marssprung||");
        } },
      // 7: Trampolin
      { de: ["Schla-fi liegt am Bo-den.", "Er ist das Tram-po-lin.", "CHRRR! BOING!", "CHRRR! BOING!", "Mamp-fi hüpft sehr hoch."],
        en: ["Snooz-y lies on the ground.", "He is the tram-po-line.", "ZZZZ! BOING!", "ZZZZ! BOING!", "Mamp-fi hops so, so high."],
        ko: ["쿨쿨이가 바닥에 누워 있어요.", "쿨쿨이는 트램펄린이에요.", "*드르렁! *깡충!", "*드르렁! *깡충!", "맘피가 점점 더 높이 뛰어요."], ton: "schnarch|trampolin|hochhinaus",
        bild: function () {
          return F.mondhimmel(74, [40, 48, 18], [[206, 90, 90], [330, 46, 36]]) + F.mondboden(232) + F.krater(30, 250, 12) + F.krater(356, 246, 12) + KS(332, 48, 0.8, { dreh: 70 }) + schatten(208, 308, 96) +
            puenktchen("M206 214 V172") + puenktchen("M150 196 Q160 142 178 184", 0.6) + puenktchen("M236 184 Q256 92 270 190", 0.6) +
            g(X("schlafi", { x: 292, y: 254, s: 0.86, dreh: -90, schatten: false, armL: [22, 142], armR: [178, 142] }), "", "a-schnarch|a-mulde|a-mulde") + F.zzz(70, 220, 0.62, "a-steig||") +
            g(helm(lang({ x: 206, y: 168, s: 0.52, augen: "froh", mund: "gross", armL: [4, 60], armR: [196, 60], beine: "sprung", schatten: false })), "", "|a-trampolin|a-hochhinaus") +
            g(X("blinki", { x: 48, y: 312, s: 0.62, augen: "froh", mund: "auf", blick: [6, -8], armL: [20, 100], armR: [180, 100], schatten: false, mienen: [[3, { augen: "gross", mund: "o", blick: [7, -9] }, "d4"]] }), "", "|a-huepf|") +
            g(X("dampfi", lang({ x: 356, y: 308, s: 0.56, augen: "auf", brauen: "hoch", mund: "auf", blick: [-6, -8], armL: [16, 100], armR: [184, 100], schatten: false, mienen: [[3, { augen: "gross", brauen: "sorge", mund: "o", blick: [-5, -9] }, "d4"]] })), "", "|a-huepf2|") + glas(118, 318, 0.36, { blick: [7, -8], kl: "|a-huepf|" });
        } },
      // 8: zu hoch
      { de: ["Da hüpft Mamp-fi zu hoch.", "Der Mond wird ganz klein.", "Mamp-fi ruft: „Hil-fe!", "Ich flie-ge ins Welt-all!“"],
        en: ["Then he hops too high.", "The moon gets so small.", "Mamp-fi shouts, “Help!", "I am fly-ing in-to space!”"],
        ko: ["맘피가 너무 높이 뛰었어요.", "달이 아주 작아졌어요.", "맘피가 외쳐요. “살려 줘!", "나 우주로 날아가!”"], ton: "weite|hilfe|glitzer", musik: "schweben",
        bild: function () {
          var auf = function (w, inhalt) { return g(inhalt, "translate(" + n(104 + Math.sin(w * Math.PI / 180) * 62) + " " + n(262 - Math.cos(w * Math.PI / 180) * 62) + ") rotate(" + w + ")"); };
          var mond = auf(-34, rakete({ x: 0, y: -4, s: 0.15 })) + F.mond(104, 262, 62) + auf(2, X("blinki", { x: 0, y: 1, s: 0.17, augen: "gross", mund: "gross", armL: [14, 90], armR: [186, 90], schatten: false })) + auf(32, X("dampfi", { x: 0, y: 1, s: 0.17, augen: "gross", mund: "gross", armL: [10, 78], armR: [190, 78], schatten: false }));
          return F.weltall("#0b1030", "#2b2461") + F.sternenfeld(130, 88, [[272, 170, 100], [92, 78, 40]]) + F.erde(370, 286, 22) + g(mond, "", "a-fern||") + puenktchen("M128 192 Q150 150 196 168", 0.7) +
            F.ziel(KS(92, 80, 1.04, { dreh: -18 }), 268, -44, "||a-vorbeizieh") +
            g(helm(lang({ x: 272, y: 270, s: 0.84, dreh: 20, augen: "gross", brauen: "sorge", mund: "gross", blick: [-6, 8], armL: [-6, 78], armR: [206, 82], beine: "lauf", schatten: false, mienen: [[3, { augen: "gross", brauen: "hoch", mund: "o", blick: [6, 9] }, "d4"]] }, 0.6)), "", "a-hoch|a-taumel|");
        } },
      // 9: die lange Nudel
      { de: ["Blin-ki holt ei-ne Nu-del.", "Sie ist ganz, ganz lang.", "Er wirft sie hin-auf.", "HAPS! Mamp-fi beißt zu."],
        en: ["Blink-y gets a noo-dle.", "It is ver-y, ver-y long.", "He throws it up high.", "CHOMP! Mamp-fi bites it."],
        ko: ["깜빡이가 국수를 가져와요.", "국수가 아주아주 길어요.", "깜빡이가 위로 던져요.", "*덥석! 맘피가 꽉 물어요."], ton: "gummi|flitz|haps",
        bild: function () {
          return F.mondhimmel(95, [42, 44, 18], [[300, 80, 96], [78, 118, 34]]) + F.mondboden(248, 16) + F.krater(262, 286, 20) + F.krater(356, 274, 11) + KS(78, 116, 0.82, { dreh: 110 }) + rakete({ x: 352, y: 262, s: 0.34, dreh: 8, schlafi: null }) + X("schlafi", { x: 398, y: 314, s: 0.42, dreh: -86, schatten: false }) + F.zzz(306, 300, 0.3) +
            g(helm(lang({ x: 400, y: 98, s: 0.7, dreh: -78, augen: "gross", brauen: "sorge", mund: "zaehne", blick: [-4, 6], armL: [2, 72], armR: [198, 96], beine: "lauf", schatten: false, mienen: [[1, { augen: "gross", brauen: "sorge", mund: "gross" }, "d3"], [2, { augen: "gross", brauen: "hoch", mund: "gross", blick: [-4, 7] }, "d3"]] }, 0.6)), "", "||a-biss") +
            weg(F.nudel("M176 212 C206 246 222 152 258 184 C 292 214 372 178 372 120 C 372 97 358 88 335 85", 7, "|a-nudelwurf|"), 1, "d3") + weg(weg(g(F.biss(lang({ x: 400, y: 98, s: 0.7, dreh: -78 }, 0.6)), "", "||a-biss"), 1, "d3"), 2, "d3") + nur(l("M308 62 L296 50 M330 54 L330 38 M352 64 L364 52", "#fff", 5), 3, "d2") +
            schatten(204, 312, 52) + F.nudel("M176 212 C160 236 196 236 192 262", 7, "a-zappel||") + F.kochtopf(204, 312, 0.78, F.nudelhaufen(0, -6, 1.05)) +
            g(X("blinki", { x: 96, y: 310, s: 0.96, augen: "auf", brauen: "boese", mund: "auf", blick: [8, -7], armL: [22, 150], armR: [184, 96], mienen: [[1, { augen: "auf", mund: "zunge", blick: [8, 4] }, "d3"], [3, { augen: "froh", mund: "gross" }, "d3"]] }), "", "a-schnauf|a-druecken|a-huepf") +
            nur(F.nudel("M178 214 C164 262 176 296 132 298 S 96 262 72 282 S 60 312 100 310 S 190 292 214 308 S 262 320 250 302 S 120 276 46 296 S 40 318 8 306", 6.5, "a-nudelwurf"), 1, "d3") +
            X("dampfi", lang({ x: 276, y: 314, s: 0.5, augen: "gross", brauen: "sorge", mund: "o", blick: [5, -8], armL: [44, 138], armR: [156, 138], armLvorn: true, armRvorn: true, biegL: [-14, 8], biegR: [14, 8], schatten: false, mienen: [[3, { augen: "froh", mund: "auf" }, "d3"]] })) + glas(30, 318, 0.4, { blick: [4, -9] });
        } },
      // 10: alle ziehen
      { de: ["Un-ten zie-hen al-le.", "O-ben schlürft Mamp-fi.", "SCHLÜRF! SCHLÜRF!", "So kommt er her-un-ter.", "Jetzt ist er satt."],
        en: ["Down be-low they all pull.", "Up high Mamp-fi slurps.", "SLURP! SLURP! SLURP!", "That gets him down.", "Now he is full."],
        ko: ["아래에서 모두 당겨요.", "위에서 맘피가 먹어요.", "*후루룩! *후루룩!", "이제 땅에 내려왔어요.", "맘피는 배가 불러요."], ton: "hauruck|schluerf|satt",
        bild: function () {
          var zieht = function (o) { return mit({ dreh: -14, augen: "kneif", mund: "zaehne", armLvorn: true, armRvorn: true, schatten: false }, o); };
          return F.mondhimmel(106, [40, 38, 17], [[300, 70, 100], [122, 66, 36]]) + F.mondboden(250, 12) + F.krater(262, 288, 18) + F.krater(384, 276, 11) + KS(122, 66, 0.88, { dreh: 150 }) + X("schlafi", { x: 392, y: 306, s: 0.42, dreh: -86, schatten: false }) + F.zzz(300, 294, 0.32) +
            weg(g(helm(lang({ x: 402, y: 96, s: 0.7, dreh: -78, augen: "froh", mund: "voll", armL: [10, 172], armR: [198, 92], beine: "lauf", schatten: false, mienen: [[1, { augen: "gross", brauen: "hoch", mund: "voll", blick: [0, 6] }, "d3"]] }, 0.6)) + g(F.tropfen(310, 128, 0.7, "#ffcf5c") + F.tropfen(334, 140, 0.55, "#ffcf5c") + F.tropfen(290, 104, 0.55, "#ffcf5c"), "", "|a-tropf|"), "", "|a-schluck|"), 3, "d4") +
            weg(g(F.nudel("M8 312 Q50 296 108 276 Q160 262 206 252 L334 82", 7), "", "a-ruck|a-zitter|"), 3, "d4") +
            g(W(32, 312, 0.86, { augen: "kneif", mund: "zaehne", beine: true, dreh: -14 }), "", "a-ruck v2||a-huepf") + g(X("dampfi", lang(zieht({ x: 88, y: 308, s: 0.58, armL: [128, 168], armR: [172, 160], biegL: [10, 12], mienen: [[3, { augen: "froh", mund: "auf" }, "d4"]] }))), "", "a-ruck v1||a-huepf2") +
            g(X("blinki", zieht({ x: 172, y: 308, s: 0.84, armL: [118, 168], armR: [166, 158], biegL: [14, 14], mienen: [[3, { augen: "froh", mund: "gross" }, "d4"]] })), "", "a-ruck||a-huepf") +
            nur(g(schatten(300, 308, 60) + helm({ x: 300, y: 306, s: 0.92, sx: 1.14, beine: "sitz", augen: "froh", mund: "zunge", armL: [58, 156], armR: [142, 156], armLvorn: true, armRvorn: true, biegL: [-34, 10], biegR: [34, 10], schatten: false }) + F.nudel("M306 230 q6 10 -1 18 t3 14", 4.5), "", "a-plumps"), 3, "d4") + F.saftglas(240, 318, 0.34, "", false, true);
        } },
      // 11: die Erfindung
      { de: ["Mamp-fi baut ein Ge-rät.", "Damp-fi sagt: „Das ist ein", "Schwer-kraft=E-ga-li-sa-tor!“", "Mamp-fi sagt es drei-mal.", "Kno-ten in der Zun-ge!"],
        en: ["Mamp-fi builds a thing.", "Puff-y says, “That is a", "Grav-i-ty E-qual-i-ser!”", "Mamp-fi says it fast.", "Now his tongue is tied!"],
        ko: ["맘피가 기계를 만들어요.", "모락이가 말해요. “이건", "중력 평준화 장치야!”", "맘피가 세 번 말해요.", "혀가 꼬였어요!"], ton: "hammer|langwort|zungenknoten",
        bild: function () {
          var wort = { en: [29, 308, 65], ko: [32, 210, 70] }[F.spr] || [22.4, 324, 63];      // Schriftgröße, Breite, Grundlinie: Das lange Wort steht in jeder Sprache unverzerrt mitten in der Blase
          var schraube = function (x, y, w) { return g(r(-7, -3, 5, 6, 1, "#7f93a8") + r(-2, -1.6, 12, 3.2, 1, "#aab6c2"), "translate(" + x + " " + y + ") rotate(" + w + ")"); };
          return F.mondhimmel(117, false, [[200, 46, 170], [250, 112, 34]]) + F.mondboden(228) + F.krater(28, 256, 13) + KS(250, 110, 0.84, { dreh: 200 }) + rakete({ x: 30, y: 240, s: 0.3, dreh: -6, schlafi: null }) +
            F.bauplan(66, 304, 0.5, -8) + schraube(116, 310, 20) + schraube(132, 300, -40) + schraube(286, 312, 160) + g(F.stern(0, 0, 11, 7.6, 8, "#8fa3b8") + k(0, 0, 4, "#ffe27a"), "translate(270 306)") +
            schatten(196, 300, 70) + F.kiste(130, 262, 124, 40) + g(F.egalisator({ x: 188, y: 263, s: 1.5, zahl: 3 }), "", "a-zitter||") + g(r(136, 267, 104, 28, 6, "#1b2459", rand("#e5484d", 3)) + F.mond(154, 281, 9) + l("M172 281 H199 M191 274 L200 281 L191 288", "#ffcf3d", 4) + F.erde(220, 281, 9), "", "a-plopp||") + nur(F.striche(256, 196, 14, 26, 7, 0, 360, "#ffcf3d", 5), 1, "takt d2") +
            g(F.sprechblase(24, 32, 352, 46, 108, 128, F.t(200, wort[2], "SCHWERKRAFT-EGALISATOR", wort[0], T, 'textLength="' + wort[1] + '" lengthAdjust="spacingAndGlyphs"')), "", "|a-schreib|") +
            X("dampfi", lang({ x: 72, y: 296, s: 0.66, augen: "auf", mund: "auf", blick: [6, -6], armL: [16, 150], armR: [184, 76], schatten: false, mienen: [[2, { augen: "froh", mund: "gross" }, "d3"], [3, { augen: "gross", brauen: "hoch", mund: "o", blick: [9, 0] }, "d4"]] })) +
            g(helm(lang({ x: 334, y: 304, s: 0.72, augen: "gross", brauen: "hoch", mund: "knoten", blick: [6, 8], armL: [-10, 74], armR: [186, 140], armLvorn: true, handL: g(F.hammer(-8, 62, -40, 0.9), "", "a-klopfen||"), schatten: false, mienen: [[1, { augen: "auf", mund: "zunge", blick: [-8, 2] }, "d3"], [2, { augen: "wirr", mund: "schief" }, "d3"], [3, { augen: "auf", mund: "auf", blick: [-7, 0] }, "d1"]] }, 0.55)), "", "||a-verhaspel") +
            X("blinki", { x: 290, y: 318, s: 0.4, augen: "stern", mund: "auf", blick: [-4, -8], armL: [16, 100], armR: [184, 100], schatten: false }) + glas(116, 319, 0.32, { blick: [8, -9] });
        } },
      // 12: PLUMPS
      { de: ["Mamp-fi drückt den He-bel.", "PLUMPS! Al-le am Po-po!", "Kei-ner ist mehr lang.", "Jetzt kön-nen al-le ge-hen.", "Links! Rechts! Links!"],
        en: ["Mamp-fi push-es the le-ver.", "PLOP! All fall down.", "No one is long now.", "Now they can walk.", "Left! Right! Left!"],
        ko: ["맘피가 손잡이를 눌러요.", "*털썩! 모두 주저앉아요.", "이제 아무도 안 길어요.", "모두 걸을 수 있어요.", "왼발! 오른발!"], ton: "hebelplumps|gummi|marsch",
        bild: function () {
          var ringe = [150, 112, 74].map(function (b, i) { return e(140, 292, b, b * 0.2, "none", rand("#7bf08a", 4) + ' opacity="' + [0.35, 0.55, 0.8][i] + '"'); }).join("");
          var sitzt = g(helm({ x: 272, y: 306, s: 0.84, beine: "sitz", augen: "gross", brauen: "hoch", mund: "auf", blick: [-6, 2], armL: [13, 104], armR: [180, 160], armLvorn: true, schatten: false }), "", "a-plumpslang|a-nick|") + g(X("dampfi", { x: 362, y: 304, s: 0.58, beine: "sitz", augen: "gross", brauen: "hoch", mund: "o", armL: [16, 176], armR: [184, 176], schatten: false }), "", "a-plumpslang v1|a-nick|") + g(X("blinki", platt({ x: 46, y: 306, s: 0.66, beine: "sitz", augen: "gross", mund: "o", blick: [0, -6], armL: [10, 176], armR: [190, 176], schatten: false })), "", "a-plumpslang v2|a-nick|") + nur(g(umriss(272, 304, 0.84, 1, 1), "", "a-schrumpf") + g(umriss(362, 302, 0.62, 1, 1), "", "a-schrumpf"), 2, "d2");
          var geht = function (inhalt, v) { return g(inhalt, "", "a-marsch" + (v || "")); };
          var reihe = geht(helm({ x: 326, y: 306, s: 0.8, beine: "lauf", augen: "froh", mund: "auf", armL: [6, 110], armR: [190, 128], schatten: false })) + geht(X("dampfi", { x: 226, y: 306, s: 0.68, beine: "lauf", augen: "froh", mund: "auf", armL: [10, 116], armR: [188, 132], schatten: false }), "2") + geht(X("blinki", platt({ x: 126, y: 306, s: 0.72, beine: "lauf", augen: "froh", mund: "auf", armL: [10, 130], armR: [188, 146], schatten: false }))) + geht(W(40, 306, 0.86, { beine: true, augen: "froh", mund: "auf", arme: true }), "2");
          return F.mondhimmel(128, [360, 40, 18], [[272, 44, 40]]) + F.mondboden(226) + F.krater(330, 252, 12) + F.krater(26, 246, 10) + F.krater(210, 246, 9) + ringe +
            KS(272, 50, 0.98, { dreh: 180 }) + l("M254 20 V6 M272 14 V-4 M290 20 V6", "#fff", 4.5, 'opacity=".8"') +
            weg(schatten(46, 306, 44) + schatten(272, 306, 56) + schatten(362, 304, 38) + g(F.egalisator({ x: 140, y: 290, s: 1.16, an: true, zahl: 20 }), "", "a-zitter||") + glas(212, 318, 0.32, { mund: "o", kl: "a-plumpslang||" }) + sitzt, 3, "d4") + nur(F.egalisator({ x: 60, y: 248, s: 0.6, an: true, zahl: 20 }) + reihe, 3, "d4");
        } },
      // 13: KLONG
      { de: ["Da plumpst noch et-was.", "KLONG! Auf den Helm!", "Der Ku-schel-stein ist da.", "Blin-ki drückt ihn fest.", "Mamp-fi sagt: „Au-a!“"],
        en: ["Then some-thing falls.", "CLONK! On the hel-met!", "The cud-dle stone is here.", "Blink-y hugs it tight.", "Mamp-fi says, “Ouch!”"],
        ko: ["뭔가 또 떨어져요.", "*땡! 맘피 머리 위에!", "돌멩이 인형이 왔어요!", "깜빡이가 꼭 안아요.", "맘피가 말해요. “아야!”"], ton: "steinfall|mmm|aua",
        bild: function () {
          var beule = g(k(0, 0, 21, "#ff9bb5") + k(-6, -7, 6, "#ffd0dc") + g(r(-19, -5, 38, 10, 5, "#f7ddb0", rand("#d9b277", 1.5)) + r(-6, -5, 12, 10, 1, "#eec78c"), "rotate(-32)") + g(r(-19, -5, 38, 10, 5, "#f7ddb0", rand("#d9b277", 1.5)) + r(-6, -5, 12, 10, 1, "#eec78c"), "rotate(32)"), "translate(168 76)");
          return F.mondhimmel(139, [356, 46, 20], [[168, 60, 80]]) + F.mondboden(226) + F.krater(376, 254, 12) + F.krater(20, 250, 11) + X("dampfi", { x: 60, y: 240, s: 0.44, augen: "gross", brauen: "hoch", mund: "o", blick: [7, -2], schatten: false, mienen: [[2, { augen: "froh", mund: "auf" }, "d3"]] }) + F.egalisator({ x: 46, y: 270, s: 0.74, an: true, zahl: 20 }) +
            g(helm({ x: 168, y: 316, s: 1.1, augen: "wirr", mund: "schief", armL: [16, 150], armR: [184, 150], mienen: [[1, { augen: "auf", brauen: "hoch", mund: "o", blick: [2, -8] }, "d0"], [2, { augen: "halb", brauen: "hoch", mund: "schief", blick: [9, 0] }, "d4"], [3, { augen: "kneif", mund: "gross" }, "d4"]] }), "", "a-schnauf v5||a-zitter") +
            weg(weg(g(F.sternchen(168, 58, 78, 6, ""), "", "a-dreh v5||"), 1, "d0"), 2, "d4") + weg(g(KS(168, 64, 1.5, { dreh: -8 }), "", "a-steinfall||a-lach"), 2, "d4") + nur(beule, 2, "d4") + nur(l("M104 44 L88 34 M116 24 L106 8 M232 44 L248 34 M220 24 L230 8", "#fff", 6), 1, "v5 d1") +
            weg(X("blinki", platt({ x: 326, y: 312, s: 0.96, augen: "herz", mund: "gross", armL: [6, 84], armR: [190, 90] })), 2, "d4") +
            nur(g(X("blinki", platt({ x: 326, y: 312, s: 0.96, augen: "zu", mund: "lach", armL: null, armR: null })) + KS(326, 292, 1.08) + l("M272 268 Q288 308 316 302 M380 268 Q364 308 338 302", A.blinki.f.arm, 15), "", "a-wackel") + F.herz(270, 196, 0.8) + F.herz(372, 184, 0.6, "", "#ff9ec4") + F.herz(326, 170, 0.7), 2, "d4") + glas(98, 318, 0.4, { augen: "froh", kl: "a-huepf||" });
        } },
      // 14: daheim
      { de: ["Da-heim ist Blin-ki platt.", "Hier ist er schwer.", "Mamp-fi hebt den He-bel.", "HUIII! Wie am Mond!", "So-gar Stamp-fi fliegt."],
        en: ["At home Blink-y is flat.", "Here he is heav-y.", "Mamp-fi lifts the le-ver.", "WHEEE! Moon hops!", "E-ven Stomp-y flies."],
        ko: ["집에 오니 깜빡이가 납작해요.", "여기서는 몸이 무거워요.", "맘피가 손잡이를 올려요.", "*슝! 달나라 같아요!", "쿵쿵이까지 날아가요."], ton: "quetsch|huii|jubel",
        bild: function () {
          // schwebt: oben beim Hebelzug; beim ersten Antippen stehen alle am Boden (hoehe: so weit unten ist er)
          var schwebt = function (inhalt, hoehe, x, y, b, wie) { return e(x, y, b, b * 0.18, "rgba(40,80,20,.2)") + F.ziel(inhalt, 0, hoehe, "a-boden|a-aufschweb" + (wie || "") + "|"); };
          var haus = r(-44, -62, 88, 62, 4, "#ffe9b8") + p("M-56 -58 L0 -104 L56 -58 Z", "#e5735f") + r(-30, -44, 22, 20, 3, "#8fdcf7", rand("#fff", 4)) + r(8, -44, 24, 44, 4, "#b98550") + k(27, -20, 2.6, "#ffcf3d") + r(22, -106, 13, 26, 2, "#b9503f");
          return F.himmel() + F.wolke(60, 40, 0.8) + F.wolke(352, 52, 0.7) + F.huegel(60, 262, 190, 70, "#c3e99f") + F.huegel(330, 266, 190, 78, "#b5e08f") + F.wiese(240, "#a9dc7c", 8) +
            schwebt(g(haus, "translate(46 226) rotate(-7) scale(.8)"), 26, 46, 254, 42, " v2") + F.baum(386, 250, 0.62) +
            schwebt(g(X("stampfi", { x: 200, y: 138, s: 0.66, augen: "gross", brauen: "hoch", mund: "auf", armL: [-8, 84], armR: [208, 84], beine: "sprung", schatten: false, mienen: [[1, { augen: "auf", mund: "klein" }, "d4"], [3, { augen: "stern", mund: "gross" }, "d4"]] }), "", "||a-taumel"), 128, 200, 268, 52) +
            schwebt(X("huepfi", { x: 92, y: 138, s: 0.52, augen: "froh", mund: "auf", armL: [20, 70], armR: [180, 70], schatten: false }), 124, 92, 262, 26, " v1") + schwebt(X("stumpfi", { x: 292, y: 150, s: 0.46, dreh: 12, augen: "gross", mund: "auf", armL: [14, 96], armR: [186, 96], beine: "sprung", schatten: false }), 116, 292, 264, 28, " v3") + schwebt(F.huhn({ x: 372, y: 118, s: 0.4 }).replace("rgba(60,40,20,.14)", "none"), 140, 372, 262, 18, " v2") +
            statt(F.egalisator({ x: 254, y: 312, s: 1.02, hoch: true, mond: true }), F.egalisator({ x: 254, y: 312, s: 1.02, zahl: 20 }), 1, "d4") + g(helm({ x: 360, y: 314, s: 0.72, augen: "froh", mund: "auf", armL: [24, 78], armR: [186, 110], armLvorn: true, mienen: [[1, { augen: "auf", brauen: "sorge", mund: "o", blick: [-9, 2] }, "d4"]] }), "", "|a-schnauf|") +
            statt(schwebt(X("blinki", { x: 146, y: 288, s: 0.82, augen: "froh", mund: "gross", armL: [14, 92], armR: [160, 150], schatten: false, vorne: KS(142, 158, 1.1, { dreh: 10 }) + l("M152 146 Q176 168 156 180", A.blinki.f.arm, 17) }), 20, 146, 308, 44, " v1"),
              X("blinki", { x: 146, y: 312, s: 0.9, sx: 1.36, sy: 0.34, augen: "wirr", mund: "o", armL: [0, 190], armR: [200, 190], beine: "" }) + KS(146, 246, 1), 1, "d4") + glas(38, 314, 0.5, { augen: "froh", kl: "|a-huepf|a-huepf" });
        } }
    ],
    raetsel: [
      { seite: 1, de: ["Was ist Blin-kis Ku-schel-tier?", "ein Stein", "ein Bär", "ein Ha-se"],
        en: ["What does Blink-y cud-dle?", "a stone", "a bear", "a rab-bit"],
        ko: ["깜빡이는 뭘 안고 자요?", "돌", "곰", "토끼"] },
      { seite: 5, de: ["Wer ist das Tram-po-lin?", "Schla-fi", "Damp-fi", "Blin-ki"],
        en: ["Who is the tram-po-line?", "Snooz-y", "Puff-y", "Blink-y"],
        ko: ["누가 트램펄린이에요?", "쿨쿨이", "모락이", "깜빡이"] },
      { seite: 8, de: ["Wo-mit zie-hen al-le?", "mit ei-ner Nu-del", "mit ei-nem Seil", "mit ei-ner Lei-ter"],
        en: ["What do they pull with?", "a noo-dle", "a rope", "a lad-der"],
        ko: ["무엇으로 당겨요?", "국수", "밧줄", "사다리"] }
    ],
    malen: { de: "Wie lang bist du am Mond? Mal dich!", en: "How long are you on the moon? Draw it!", ko: "달에서는 내가 얼마나 길까요? 그려 봐요!" }
  });
})(FIGUREN);
