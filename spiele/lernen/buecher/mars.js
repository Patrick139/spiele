// mars.js — Buch „Mampfi am Mars“ (Weltraum, Teil 4). Beginnt nach mond.js: Alle waren daheim und sind wieder unterwegs, Blinki auch. Aufbau eines Buchs: siehe buch.js.
// Jedes Bild hat drei Bewegungen, eine je Antippen, in der Reihenfolge des Textes; dazu drei Geräusche. Marsland, Eishöhle, Klirri und die Eiswürfel stehen in eis.js, der Roboter in kosmos.js.
// Auf Seite 4, 9 und 12 läuft leise Musik (musik.js).
//
// Was davon stimmt (Stand Dezember 2026) und was erfunden ist:
//   Seite 4   Unter dem Marsboden liegt viel Eis. Man könnte daraus Wasser machen und aus dem Wasser Treibstoff für eine Rakete.
//   Seite 5   Der Mars hat zwei Monde, Phobos und Deimos. Sie sind zu klein, um rund zu sein, und sehen aus wie Kartoffeln. Phobos ist der größere und fliegt näher am Mars.
//             Hier steht zum ersten Mal in der Reihe, dass auch andere Planeten Monde haben: Ein Kind kennt „den Mond“ nur bei der Erde (Teil 3). Links oben ist sie mit ihrem einen Mond zu sehen;
//             die gestrichelten Linien zeigen, wer um wen fliegt (F.mondbahn, kosmos.js).
//   Seite 6   Am Mars ist alles nur gut ein Drittel so schwer wie auf der Erde, deshalb springt man dort viel höher. Der Schwerkraft-Egalisator aus Teil 3 ist aus und zeigt 8 statt 20 Kilo.
//   Seite 7   Die Sonde Phoenix hat 2008 in ihrem Graben helle Stückchen gefunden, so groß wie Würfel; vier Tage später waren sie weg. Daran hat man das Eis erkannt
//             (Beine hatten sie nicht: Am Mars wird Eis zu Dampf, ohne zu schmelzen). Der europäische Rover Rosalind Franklin soll ab 2030 zwei Meter tief bohren.
//   Seite 10  Schneeflocken aus Trockeneis müssten am Mars winzige Würfel sein; das folgt aus der Form der Kristalle. Lebewesen hat dort noch niemand gefunden: Klirri ist erfunden.
//   Seite 11  Im Durchschnitt hat es am Mars rund 60 Grad unter null.
//   Seite 12  Ob es unter dem Boden auch flüssiges Wasser gibt, ist offen. In geringer Tiefe müsste es sehr salzig sein, sonst würde es frieren.
//   Seite 13  Im Frühling schießt am Mars sehr wahrscheinlich Gas aus dem Boden, wenn die Sonne das Trockeneis erwärmt. Gesehen hat man die dunklen Flecken davon, nicht die Fontänen selbst.
//   Seite 14  Am Abend wird der Marshimmel rund um die Sonne blau.
//
// Der Bogen zu Teil 2: Dort war der Roboter ganz allein. Dabei wohnen seine Freunde genau unter seinen Rädern.
// Am Saturn hat Mampfi das Eis abgeschleckt; hier schleckt das Eis Mampfi ab (Seite 10).
// Zum Entdecken: kleine Eiswürfel mit Augen. Auf Seite 5 ist es einer, auf jeder Seite kommt einer dazu, auf Seite 14 sind es zehn (der zehnte sitzt im Glas).
// Klirri zählt nicht mit; tests/pruefe.mjs zählt nach (Klasse wuerfel).

(function (F) {
  "use strict";
  var e = F.e, k = F.k, r = F.r, p = F.p, l = F.l, g = F.g, n = F.n, nur = F.nur, weg = F.weg, statt = F.statt, rand = F.rand, X = F.monster, M = function (o) { return X("mampfi", o); }, T = F.TINTE, A = F.ARTEN;
  var mit = F.mit, helm = F.siebmampfi, rakete = F.reiserakete, handstand = F.handstand, W = F.wuerfel, MK = F.MARSKRATER;

  // ---------- Bausteine für dieses Buch ----------
  function arm(d, wer, dick) { return l(d, A[wer].f.arm, dick); }
  function schal(f, d) { return p("M34 142 Q100 168 166 142 L170 158 Q100 186 30 158 Z", f || "#e5484d") + p("M52 158 L44 194 L64 196 L70 164 Z", d || "#c93b41"); }
  function eisbart() { return [[52, 62, 20], [70, 58, 14], [88, 56, 22], [106, 56, 13], [122, 58, 20], [140, 61, 15], [152, 64, 21]].map(function (q) { return F.zapfen(q[0], q[1], 9, q[2], ["#bfe9f8", "#f2fbff"]); }).join(""); }      // Zapfen am Rand vom Nudelsieb
  // Nudeln: Kringel aus einer Linie; Mitte (x, y)
  function nudeln(x, y, s) { return g(l("M-40 4 q10 -16 22 -2 t22 -2 t20 2 t18 -4 M-34 14 q12 -14 24 0 t24 -2 t24 2 M-28 -8 q12 -12 22 0 t22 -2 t16 4", "#ffe6a3", 6.5) + l("M-40 4 q10 -16 22 -2 t22 -2 t20 2 t18 -4", "#f3cf7a", 2), "translate(" + x + " " + y + ") scale(" + (s || 1) + ")"); }
  // Eisbecher: so stellt sich Mampfi den Mars vor. Mitte (x, y)
  function eisbecher(x, y, s) {
    return g(k(-30, -22, 34, "#fff4ea") + k(30, -22, 34, "#8a5232") + k(18, -34, 4, "#a86a48") + k(44, -28, 4, "#a86a48") + k(0, -48, 37, "#e67a58") + p("M-35 -56 Q-32 -88 0 -88 Q32 -88 35 -56 Q28 -42 20 -53 Q10 -36 0 -50 Q-10 -36 -20 -53 Q-28 -42 -35 -56 Z", "#fff") + p("M34 -52 L62 -104 L74 -98 L48 -42 Z", "#e8b46a") + l("M46 -62 l12 6 M54 -78 l12 6", "#c98f4e", 2.6) +
      l("M3 -104 Q8 -122 22 -126", "#5fae4e", 3.6) + k(0, -96, 13, "#e5484d") + k(-4, -100, 4, "#ffb3b5") + p("M-66 -6 H66 Q62 46 14 54 V70 H-14 V54 Q-62 46 -66 -6 Z", "#dff4fd", 'opacity=".62"') + r(-34, 68, 68, 9, 4.5, "#e9f8ff") + l("M-66 -6 H66 Q62 46 14 54 M-66 -6 Q-62 46 -14 54", "#fff", 4) + l("M-46 8 Q-40 30 -22 40", "#fff", 5, 'opacity=".8"'), "translate(" + x + " " + y + ") scale(" + s + ")");
  }
  function schlitten(x, y, s) { return g(l("M-46 4 H34 Q50 4 52 -14 M-30 4 V-14 M22 4 V-14", "#8a5a34", 7) + r(-46, -22, 92, 9, 4, "#e5735f") + r(-46, -31, 92, 7, 3.5, "#ff9a86") + l("M52 -14 Q62 -34 78 -30", "#ffcf3d", 4), "translate(" + x + " " + y + ") scale(" + s + ")"); }

  BUECHER.push({
    id: "mars", teil: 4, ort: "mars", farbe: "#ffab73", farbe2: "#b9482e",
    titel: { de: ["Mamp-fi", "am Mars"], en: ["Mamp-fi", "on Mars"], ko: ["화성에 간", "맘피"] },
    bild: function () {
      return F.marsland(178, { sonne: false }) + F.kartoffel(56, 44, 1.15, -8) + F.kartoffel(352, 36, 0.7, 24) + rakete({ x: 366, y: 192, s: 0.4, dreh: 7 }, null, handstand({ augen: "froh", mund: "lach" })) +
        F.krater(310, 246, 58, X("klirri", { x: 310, y: 304, s: 0.8, augen: "auf", blick: [-6, 2], mund: "auf", armL: [4, 100], armR: [190, 96], schatten: false }), "", MK) +
        p("M0 286 Q70 276 140 284 T280 283 T400 281 V320 H0 Z", "#7a2413") + p("M0 294 Q70 284 140 292 T280 291 T400 289 V320 H0 Z", "#8fdcf5") + p("M0 294 Q70 284 140 292 T280 291 T400 289 V295 Q340 298 280 297 T140 298 T0 300 Z", "#dff6ff") + l("M196 308 l26 -3 M286 310 l18 2 M350 306 l24 -3 M24 308 l16 2 M96 306 l14 -2", "#e9faff", 4) +
        g(helm({ x: 138, y: 288, s: 1.08, blick: [7, 0], mund: "zunge", armL: [14, 142], armR: [188, 84], handR: g(F.saftglas(0, 0, 0.8, W(0, 30, 0.95, { augen: "gross", mund: "o", arme: true }), true), "translate(218 116)"), armRvorn: true }), "", "a-huepf");
    },
    woerter: [
      ["Mars", "Mars", "화성", function () { return r(5, 5, 110, 110, 16, "#1b2459") + F.sterne([[20, 24, 2], [100, 98, 2.2], [98, 22, 4.6]]) + F.planet("mars", 60, 60, 38); }],
      ["Klir-ri", "Chil-ly", "꽁꽁이", function () { return X("klirri", { x: 60, y: 113, s: 0.5, mund: "auf" }); }],
      ["Eis-wür-fel", "ice cube", "얼음", function () { return g(p("M22 40 L48 20 H104 V74 L82 96 H22 Z", "#78c4e9", rand("#78c4e9", 12)) + p("M22 38 L48 17 H102 L80 38 Z", "#e3f7ff", rand("#e3f7ff", 6)) + r(15, 36, 68, 66, 10, "#a8e0f7") + r(22, 43, 54, 52, 7, "#c6edfb") + l("M26 62 V52 Q26 47 32 47 H42", "#fff", 5) + k(66, 84, 4, "#fff") + k(58, 90, 2.4, "#fff"), "translate(1 2)"); }],
      ["Erd-ap-fel", "po-ta-to", "감자", function () { return F.kartoffel(60, 62, 1.5, -8, "kartoffel"); }],
      ["Schlit-ten", "sledge", "썰매", function () { return e(60, 96, 54, 10, "#e3f7ff") + schlitten(48, 90, 0.98); }],
      ["See", "lake", "호수", function () { return e(60, 70, 54, 34, "#dff6ff") + e(60, 72, 45, 26, "#3fb3d9") + e(60, 68, 45, 24, "#6fd0ec") + l("M32 66 q7 -6 14 0 t14 0 M56 80 q7 -6 14 0 t14 0", "#fff", 4) + F.kristall(18, 58, 0.36) + F.kristall(100, 104, 0.34, F.LILAEIS); }]
    ],
    seiten: [
      // 3: kein Wasser mehr
      { de: ["Mamp-fi isst ei-nen Keks.", "PFFFT! Die Ra-ke-te steht.", "Damp-fi ruft:", "„Kein Was-ser mehr!", "Kein Dampf mehr!“"],
        en: ["Mamp-fi eats a cook-ie.", "Then it goes PFFFT!", "The rock-et stops.", "Puff-y cries, “No wa-ter!", "No wa-ter, no steam!”"],
        ko: ["맘피가 과자를 먹어요.", "*푸슈슈! 로켓이 멈춰요.", "모락이가 외쳐요.", "“물이 없어!", "물이 없으면 김도 없어!”"], ton: "fang|stotter|tropf",
        bild: function () {
          var z = 7, wurf = function () { z = (z * 16807) % 2147483647; return z / 2147483647; }, sterne = "", i;
          for (i = 0; i < 170; i++) sterne += k((wurf() - 0.5) * 540, (wurf() + wurf() + wurf() - 1.5) * 62, 0.6 + wurf() * 1.4, ["#fff", "#cfe6ff", "#ffd9ef", "#fff3c4"][i % 4], i % 3 ? 'opacity=".75"' : "");
          return F.weltall() + F.sternenfeld(60, 71) + g(F.schein(0, 0, 300, "#9fb4ff", 0.6, 0.3) + F.schein(-30, 4, 200, "#ffc9ec", 0.5, 0.2) + F.schein(60, -4, 160, "#fff3d6", 0.45, 0.16) + sterne, "translate(232 84) rotate(-20)") + F.erde(26, 44, 34) + F.mond(80, 22, 8, { schein: false }) +
            F.qualm([[70, 288, 5], [82, 280, 7], [62, 278, 3.6]], "|a-steig|") +
            g(rakete({ x: 100, y: 266, s: 0.62, dreh: 57, vorne: e(0, 6, 30, 8, "#4a5568") }) + helm({ x: 122, y: 222, s: 0.84, dreh: -4, beine: "sitz", augen: "froh", mund: "zunge", armL: [2, 92], handL: F.ziel(F.keks(-4, 80, 1.15), 104, 42, "a-flieg||"), armR: [178, 150], schatten: false, mienen: [[1, { augen: "froh", mund: "gross" }, "d1"], [1, { augen: "herz", mund: "voll" }, "v12 d2"], [2, { augen: "gross", brauen: "hoch", mund: "zaehne", blick: [0, 8] }, "d3"], [3, { augen: "gross", brauen: "hoch", mund: "o", blick: [9, 3] }, "d3"]] }), "", "|a-stotter|") +
            X("blinki", { x: 222, y: 316, s: 0.48, augen: "gross", mund: "klein", blick: [-3, -5], schatten: false, mienen: [[3, { augen: "gross", mund: "o", blick: [6, -2] }, "d3"]] }) +
            g(X("dampfi", { x: 308, y: 314, s: 0.86, augen: "auf", brauen: "sorge", blick: [5, -6], mund: "auf", armL: [20, 170], armR: [174, 68], schatten: false, mienen: [[3, { augen: "gross", brauen: "sorge", mund: "gross", blick: [4, -7] }, "d3"]] }), "", "||a-huepf") +
            g(g(F.saftglas(0, 0, 0.66, "", true), "translate(372 170) rotate(184)") + k(372, 200, 10.5, A.dampfi.f.arm), "", "||a-schuettel") + nur(F.tropfen(372, 252, 1.2), 3, "v3 d2") + nur(g(F.tropfen(372, 262, 1), "", "a-tropf"), 3, "d2");
        } },
      // 4: das Eis im Mars
      { de: ["Die Kar-te leuch-tet.", "Im Mars ist et-was blau.", "Damp-fi ruft: „Eis!", "Eis ist Was-ser!“", "Mamp-fi fragt: „Scho-ko?“"],
        en: ["The map lights up.", "It is blue in-side Mars.", "Puff-y shouts, “Ice!", "Ice is wa-ter!”", "Mamp-fi asks, “Cream?”"],
        ko: ["지도가 반짝 빛나요.", "화성 속이 파래요.", "모락이가 외쳐요. “얼음이다!", "얼음은 물이야!”", "맘피가 물어봐요. “팥빙수?”"], ton: "aufleucht|eisglanz|mmm", musik: "karte",
        bild: function () {
          var mars = F.schein(200, 122, 168, "#ff9a6b", 0.55) + F.marsschnitt(200, 122, 97, "|a-funkel|") + e(200, 122, 128, 34, "none", rand("#ffd2b8", 1.6) + ' stroke-dasharray="1 7" transform="rotate(-10 200 122)"') + e(200, 122, 116, 118, "none", rand("#8ff0ff", 1.4) + ' stroke-dasharray="26 14" opacity=".7"');
          return g(F.zentrale({ ohnePult: true, strahl: 0.75, fenster: F.weltall() }), "translate(200 262) scale(1.5) translate(-200 -238)") + r(0, 0, 400, 320, 0, "#0a0f33", 'opacity=".62"') + F.schein(200, 124, 230, "#2f9be8", 0.55, 0.7) + F.kartentisch(200, 276, 1.18, 0.55, "i-strahl") +
            statt(g(mars, "", "a-sonne||"), F.schein(200, 122, 160, "#fff", 0.5) + g(eisbecher(200, 142, 1.12), "", "a-lach"), 3, "v3 d3") +
            nur([[262, 58, 13], [292, 92, 16], [297, 130, 12], [282, 164, 15], [262, 184, 9]].map(function (q, i) { return g(F.stern(q[0], q[1], q[2], q[2] * 0.28, 4, "#fff"), "", "a-blitz v" + [1, 3, 2, 5, 1][i]); }).join(""), 2, "d3") +
            g(X("schlafi", { x: 18, y: 106, s: 0.44, dreh: 82, schatten: false }), "", "i-atmen") + F.zzz(96, 82, 0.42) + X("blinki", { x: 204, y: 336, s: 0.54, glimmt: true, augen: "stern", mund: "auf", schatten: false, mienen: [[2, { augen: "gross", mund: "o", blick: [3, -8] }, "d3"]] }) +
            g(X("dampfi", { x: 62, y: 344, s: 0.94, blick: [7, -8], mund: "auf", armL: [20, 168], armR: [184, 52], schatten: false, mienen: [[1, { augen: "auf", mund: "lach", blick: [7, -7] }, "d2"], [2, { augen: "stern", mund: "gross" }, "d3"], [3, { augen: "halb", brauen: "hoch", mund: "strich", blick: [9, 0] }, "v5 d3"]] }), "", "|a-huepf|") +
            g(helm({ x: 344, y: 346, s: 0.92, blick: [-7, -8], mund: "zunge", armL: [16, 62], armR: [182, 160], handL: g(l("M0 34 V-18", "#cfe0ee", 7) + e(0, -30, 11, 15, "#cfe0ee"), "translate(14 58) rotate(-14)"), schatten: false, mienen: [[1, { augen: "gross", brauen: "hoch", mund: "o", blick: [-7, -7] }, "d2"], [3, { augen: "herz", mund: "zunge" }, "d4"]] }), "", "||a-huepf");
        } },
      // 5: Rülps-Antrieb und Erdäpfelmonde
      { de: ["Mamp-fi macht RÜLPS!", "HUIII! Da ist der Mars!", "Die Er-de hat ei-nen Mond.", "Der Mars hat zwei.", "Mamp-fi ruft: „Erd-äp-fel!“"],
        en: ["Mamp-fi goes BURP!", "The rock-et zooms to Mars.", "Earth has one moon.", "Mars has two!", "Mamp-fi says, “Po-ta-toes!”"],
        ko: ["맘피가 트림해요. *꺼억!", "로켓이 화성으로 날아가요.", "지구는 달이 하나예요.", "화성은 두 개예요!", "맘피가 외쳐요. “감자다!”"], ton: "riesenruelps|huii|plopps",
        bild: function () {
          var wolke = [[-8, 128, 22], [20, 136, 20], [-30, 152, 24], [2, 160, 26], [34, 160, 22], [-14, 186, 30], [24, 190, 28], [-44, 182, 18], [52, 186, 16], [4, 216, 30]];
          var monde = function (art) { return F.kartoffel(84, 252, 1.2, -12, art) + F.kartoffel(356, 46, 0.76, 30, art); };
          return F.weltall() + F.sternenfeld(90, 83, [[310, 330, 150]]) + F.schein(310, 356, 220, "#ff9a6b", 0.5) + F.mondbahn(310, 356, 249) + F.mondbahn(310, 356, 313) + F.mondbahn(214, 28, 24) + F.erde(214, 28, 12.5) + F.mond(233, 13, 5.2, { schein: false }) + F.planet("mars", 310, 356, 150, { dreh: 20 }) + F.krater(252, 226, 13, W(252, 237, 0.66, { augen: "gross", blick: [-6, -8] }), "a-lach||a-huepf", MK) + F.krater(352, 238, 10, "", "", MK) +
            statt(g(monde(), "", "|a-schaukeln|"), g(monde("kartoffel"), "", "a-huepf") + F.dampf(80, 224, 0.5, "a-steig") + F.dampf(356, 28, 0.36, "a-steig"), 3, "d4") +
            g(g(wolke.map(function (q) { return k(q[0], q[1], q[2] + 3, "#a9c46a"); }).join("") + wolke.map(function (q) { return k(q[0], q[1], q[2], "#dff0a6"); }).join("") + k(-20, 150, 9, "#f0f9cf") + k(-4, 184, 11, "#f0f9cf") + k(28, 182, 8, "#f0f9cf"), "translate(158 104) rotate(102) scale(.7)"), "", "a-staub|a-sog|") +
            g(rakete({ x: 158, y: 104, s: 0.7, dreh: 102, fenster: g(X("dampfi", { x: 0, y: -31, s: 0.46, augen: "froh", mund: "auf", schatten: false, armL: null, armR: null, mienen: [[1, { augen: "gross", brauen: "hoch", mund: "o" }, "d2"]] }), "rotate(-92 0 -76)"),
              hinten: helm({ x: 0, y: -42, s: 0.86, dreh: 180, beine: "", augen: "kneif", mund: "gross", armL: [4, 84], armR: [196, 84], schatten: false, mienen: [[2, { augen: "froh", mund: "auf" }, "d3"], [3, { augen: "herz", mund: "zunge" }, "d4"]] }) }), "", "a-zitter|a-vorbei|a-lach");
        } },
      // 6: Der Roboter war allein
      { de: ["Da ist der Ro-bo-ter!", "Er war so al-lein.", "Al-le hüp-fen vor Freu-de.", "Hier hüpft man so hoch!"],
        en: ["There is the ro-bot!", "It was all a-lone.", "They all jump for joy.", "You can jump high here!"],
        ko: ["저기 로봇이 있어요!", "로봇은 늘 혼자였어요.", "모두 신나서 뛰어요.", "여기서는 아주 높이 뛰어요!"], ton: "robofahrt|allein|marshopp",
        bild: function () {
          var springt = function (inhalt, hoehe, wie) { return F.ziel(inhalt, 0, hoehe, "||a-marssprung" + (wie || "")); };
          var spur = function (x, y1, y2) { return '<path d="M' + x + " " + y1 + " V" + y2 + '" fill="none" stroke="#fff" stroke-width="5" stroke-dasharray="1 11" stroke-linecap="round" opacity=".8"/>' + e(x, y1 + 6, 26, 5, "rgba(80,20,10,.25)"); };
          return F.marsland(214, { sonne: [212, 34] }) + F.kartoffel(30, 30, 0.42, -10) + F.kartoffel(372, 58, 0.28, 20) + rakete({ x: 28, y: 232, s: 0.36, dreh: -5, schlafi: null }) +
            spur(108, 290, 232) + spur(214, 246, 164) + spur(280, 214, 110) + F.egalisator({ x: 42, y: 308, s: 0.66, zahl: 8 }) +
            springt(X("dampfi", { x: 214, y: 154, s: 0.48, augen: "froh", mund: "auf", armL: [10, 78], armR: [190, 78], beine: "sprung", schatten: false }), 98, " v2") + springt(X("blinki", { x: 280, y: 100, s: 0.4, augen: "froh", mund: "auf", armL: [14, 96], armR: [186, 96], beine: "sprung", schatten: false }), 118, " v3") +
            F.steinmann(360, 292, 0.84, "a-lach||") + F.roboter({ x: 262, y: 302, s: 0.96, kl: "a-fahrt||a-huepf", klKopf: "||a-guck", klRad: "a-rad||" }) + g(F.herz(318, 132, 0.7) + F.herz(338, 150, 0.45, "", "#ff9ec4"), "", "||a-steig") +
            springt(helm({ x: 106, y: 224, s: 0.92, augen: "froh", mund: "auf", armL: [6, 64], armR: [194, 64], beine: "sprung", schatten: false }), 66) + springt(X("schlafi", { x: 40, y: 178, s: 0.44, dreh: -14, schatten: false }) + F.zzz(8, 84, 0.42), 104, " v5") +
            F.krater(176, 304, 15, W(177, 315, 0.7, { augen: "gross", blick: [4, -7] }), "a-lach||a-huepf", MK) + W(388, 258, 0.6, { spiegel: true, blick: [-2, 3], kl: "a-lach||a-huepf" }) + F.marsstein(394, 266, 0.42) +
            nur(F.marsland(214, { nacht: true }) + F.sternenfeld(80, 23, [[200, 260, 130]]) + F.kartoffel(96, 50, 0.6, -10) + F.schein(290, 178, 90, "#5fc8f5", 0.35) + F.steinmann(360, 292, 0.84) + F.roboter({ x: 262, y: 302, s: 0.96, klKopf: "|a-traurig|" }) + g(F.tropfen(300, 196, 0.8), "", "a-tropf"), 2, "d4");
        } },
      // 7: Würfel im Loch
      { de: ["Der Ro-bo-ter bohrt. BRR!", "Im Loch sind Eis-wür-fel.", "Mamp-fi holt ein Glas.", "Da sind die Wür-fel weg!", "Ha-ben Wür-fel Bei-ne?"],
        en: ["The ro-bot drills. BRRRR!", "It finds ice cubes.", "Mamp-fi gets a glass.", "The cubes are gone!", "Do cubes have legs?"],
        ko: ["로봇이 땅을 파요. *드르륵!", "구멍에 얼음이 있어요.", "맘피가 컵을 가져와요.", "어? 얼음이 없어졌어요!", "얼음에 다리가 달렸나요?"], ton: "bohr|klirr|trippel",
        bild: function () {
          var ecken = l("M20 286 l26 -10 M70 300 l20 6 M322 292 l28 8 M366 276 l20 -6 M112 288 l10 12", "#dff6ff", 4), gewinde = ""; for (var i = 0; i < 9; i++) gewinde += "M-8 " + (i * 13) + " L8 " + (i * 13 + 7) + " ";
          var bohrer = g(r(-5, -4, 10, 122, 3, "#8fa3b8") + l(gewinde, "#e3eaf1", 4.5) + p("M-10 116 H10 L0 138 Z", "#5d6f82") + r(-13, -16, 26, 16, 4, "#cfd9e3") + r(-13, -10, 26, 5, 0, "#e5484d"), "translate(178 122)");
          var laeufer = [[196, 0], [226, 1], [256, 2]].map(function (q) { return F.ziel(W(q[0], 286, 0.86, { beine: true, spiegel: true, augen: "gross", mund: "o", blick: [6, 0] }).replace('class="wuerfel"', ""), 312 - q[0], -14, "a-weglauf v" + [3, 2, 1][q[1]]); }).join("");
          return F.marsland(150, { sonne: [250, 30], ohneBerge: true }) + p("M200 162 L262 92 Q280 78 298 92 L352 162 Z", "#d9714e") + p("M262 92 Q280 78 298 92 L290 99 Q280 91 270 100 Z", "#b9482e") + r(0, 186, 400, 134, 0, "#a63d26") + p("M0 186 Q100 180 200 186 T400 184 V196 Q300 200 200 197 T0 199 Z", "#cc5638") +
            F.gestein([[24, 220, 12, "#8f3420", 10], [70, 236, 8, "#b9482e", -8], [112, 214, 7, "#8f3420", 0], [334, 216, 9, "#8f3420", 12], [378, 232, 12, "#b9482e", -10], [318, 240, 6, "#8f3420", 0]]) + p("M0 252 Q100 244 200 252 T400 250 V320 H0 Z", "#8fdcf5") + p("M0 252 Q100 244 200 252 T400 250 V257 Q300 260 200 259 T0 260 Z", "#dff6ff") + ecken +
            p("M142 186 L158 278 Q160 288 172 288 H276 Q288 288 290 278 L306 186 Q224 190 142 186 Z", "#5c1c10") + p("M154 256 L158 278 Q160 288 172 288 H276 Q288 288 290 278 L294 256 Q224 262 154 256 Z", "#3a86b8") + p("M166 288 Q224 278 282 288 Z", "#bfe9f8") + e(290, 268, 9, 14, "#173a5c") +
            X("dampfi", { x: 218, y: 188, s: 0.36, blick: [2, 7], mund: "o", armL: [44, 176], armR: [156, 176], armLvorn: true, armRvorn: true, schatten: false, beine: "", mienen: [[3, { augen: "gross", brauen: "hoch", mund: "gross" }, "d4"]] }) + p("M196 182 Q220 188 244 183 V192 Q220 196 196 192 Z", "#5c1c10") + l("M196 185 Q220 190 244 186", "#cc5638", 4) +
            F.roboter({ x: 92, y: 188, s: 0.84, schatten: false, kl: "a-zitter||", klKopf: "|a-guck|a-schreck" }) + g(X("blinki", { x: 62, y: 116, s: 0.3, augen: "gross", mund: "o", blick: [6, 5], schatten: false, beine: "sitz" }), "", "a-zitter||a-huepf") +
            statt(W(196, 279, 0.86, { blick: [2, -6], kl: "|a-huepf|" }) + W(226, 283, 0.86, { mund: "auf", augen: "froh", kl: "|a-huepf2|" }) + W(256, 279, 0.86, { blick: [6, -7], kl: "|a-huepf|" }), laeufer, 3, "d4") +
            nur(r(136, 187, 174, 72, 0, "#a63d26") + F.gestein([[166, 216, 9, "#8f3420", 8], [214, 228, 11, "#b9482e", -8], [268, 212, 8, "#8f3420", 4], [282, 238, 7, "#b9482e", 0]]) + p("M130 186 Q165 183 200 186 T314 185 V198 Q255 199 200 197 T130 198 Z", "#cc5638") + p("M130 250 Q165 248 200 252 T314 251 V294 H130 Z", "#8fdcf5") + p("M130 250 Q165 248 200 252 T314 251 V259 Q255 261 200 259 T130 257 Z", "#dff6ff"), 1, "d2") +
            g(bohrer, "", "a-bohr||") + l("M136 128 H172", "#8fa3b8", 9) +
            nur(F.qualm([[160, 184, 8], [198, 182, 9], [178, 176, 10]], "a-staub").replace(/#fff"/g, '#e6a184"').replace(/#b7c8d8/g, "#b9583a") + g(k(150, 160, 4, "#8f3420") + k(206, 154, 5, "#8f3420") + k(192, 140, 3.4, "#b9482e") + k(164, 142, 4, "#b9482e"), "", "a-steig"), 1, "d2") +
            nur([[190, 238, 8], [232, 232, 10], [270, 240, 7]].map(function (q) { return g(F.stern(q[0], q[1], q[2], q[2] * 0.28, 4, "#fff"), "", "a-blitz"); }).join(""), 2, "d2") +
            g(helm({ x: 336, y: 190, s: 0.78, augen: "auf", blick: [-7, 7], mund: "auf", armL: [4, 118], armR: [180, 142], schatten: false, mienen: [[1, { augen: "auf", mund: "o", blick: [-8, 6] }, "d2"], [3, { augen: "gross", brauen: "hoch", mund: "o", blick: [-8, 8] }, "d4"]] }) + g(F.saftglas(0, 0, 0.56, "", true), "translate(258 150) rotate(-12)") + k(263, 127, 10, A.mampfi.f.arm), "", "|a-huepf|a-schreck");
        } },
      // 8: die Eisrutsche
      { de: ["Mamp-fi schaut ins Loch.", "HUIII! Al-le rut-schen.", "Schla-fi ist der Schlit-ten.", "Er schläft wei-ter.", "Mamp-fi ruft: „Schnel-ler!“"],
        en: ["Mamp-fi looks in the hole.", "WHEEE! They all slide.", "Snooz-y is the sledge.", "He just sleeps on.", "Mamp-fi shouts, “Fast-er!”"],
        ko: ["맘피가 구멍을 들여다봐요.", "*슈웅! 모두 미끄러져요.", "쿨쿨이가 썰매예요.", "쿨쿨이는 계속 자요.", "맘피가 외쳐요. “더 빨리!”"], ton: "huii|schnarch|flitz",
        bild: function () {
          var auf = function (d, inhalt) { return g(inhalt, "translate(" + n(196 + d * 0.9189) + " " + n(204 + d * 0.3945) + ") rotate(23.2)"); };      // Stelle auf der Bahn: d vor (+) oder hinter (-) der Mitte
          var nische = function (x, y, inhalt) { return e(x, y - 10, 27, 23, "#7a2413") + e(x, y - 9, 22, 18, "#3a86b8") + inhalt; };
          return r(0, 0, 400, 320, 0, "#9c3b25") + F.gestein([[330, 30, 22, "#8f3420", 12], [384, 78, 14, "#b9482e", 0], [270, 22, 10, "#b9482e", -10], [20, 300, 20, "#8f3420", -8], [70, 250, 12, "#b9482e", 14], [150, 306, 11, "#8f3420", 0], [356, 128, 9, "#8f3420", 0], [16, 214, 9, "#8f3420", 0]]) +
            l("M-60 34 L460 257", "#6b2414", 214) + l("M-60 34 L460 257", "#5fb4e0", 200) + l("M-60 34 L460 257", "#a9dff5", 184) + l("M-60 6 L460 229", "#c9eefb", 96) + l("M-60 106 L460 329", "#eefaff", 30) + g(l("M-20 6 L70 45 M110 20 L190 54 M250 122 L330 156 M30 70 L84 93 M286 186 L390 230 M-10 120 L40 142", "#fff", 6), "", "a-blitz||a-blitz") +
            nische(252, 34, W(250, 44, 0.74, { arme: true, augen: "froh", mund: "auf", kl: "a-huepf||a-huepf" })) + nische(352, 84, W(350, 94, 0.74, { arme: true, mund: "auf", blick: [-6, 5], kl: "a-huepf2||a-huepf2" })) + nische(54, 284, W(52, 294, 0.74, { arme: true, mund: "auf", blick: [6, -6], kl: "a-huepf||a-huepf" })) + nische(196, 300, W(194, 310, 0.74, { arme: true, augen: "froh", mund: "auf", kl: "a-huepf2||a-huepf2" })) +
            g(g(auf(-4, X("schlafi", { x: -92, y: -2, s: 1.16, dreh: 90, sx: 0.66, schatten: false, armL: [26, 176], armR: [174, 176], mund: "o" })), "", "|a-atmen|") +
              auf(-76, X("blinki", { x: 0, y: -34, s: 0.44, augen: "gross", mund: "auf", armL: [14, 90], armR: [186, 90], schatten: false })) + auf(-24, X("dampfi", { x: 0, y: -40, s: 0.5, augen: "kneif", mund: "gross", armL: [10, 70], armR: [190, 70], beine: "", schatten: false })) +
              auf(42, helm({ x: 0, y: -34, s: 0.76, augen: "froh", mund: "auf", armL: [6, 58], armR: [194, 58], beine: "sitz", schatten: false, mienen: [[1, { augen: "gross", brauen: "hoch", mund: "gross" }, "d2"], [3, { augen: "froh", mund: "gross" }, "d3"]] })) + F.zzz(334, 236, 0.62, "|a-steig|"), "", "a-bergab||a-rasen");
        } },
      // 9: die Eishöhle
      { de: ["Hier un-ten ist es dun-kel.", "Blin-ki macht Licht.", "Al-les ist aus Eis!", "Es glit-zert wie Zu-cker.", "KLIRR! Wer ist da?"],
        en: ["It is dark down here.", "Blink-y lights up.", "It is all ice!", "It glit-ters like sug-ar.", "CLINK! Who is there?"],
        ko: ["아래는 깜깜해요.", "깜빡이가 불을 켜요.", "온통 얼음이에요!", "설탕처럼 반짝여요.", "*달그락! 누구지?"], ton: "lichtan|glitzer|klirr", musik: "eis",
        bild: function () {
          var auge = function (x, y, R) { return F.auge(x - R * 1.15, y, R, "gross", [0, 0], -1) + F.auge(x + R * 1.15, y, R, "gross", [0, 0], 1); };
          var sims = function (x, y, b) { return p("M" + (x - b / 2) + " " + (y - 3) + " Q" + x + " " + (y - 8) + " " + (x + b / 2) + " " + (y - 3) + " Q" + (x + b * 0.3) + " " + (y + 16) + " " + x + " " + (y + 20) + " Q" + (x - b * 0.34) + " " + (y + 14) + " " + (x - b / 2) + " " + (y - 3) + " Z", "#8fd3f0") + p("M" + (x - b / 2) + " " + (y - 3) + " Q" + x + " " + (y - 8) + " " + (x + b / 2) + " " + (y - 3) + " Q" + x + " " + (y + 4) + " " + (x - b / 2) + " " + (y - 3) + " Z", "#eefaff"); };
          return F.eishoehle(254, { licht: [150, 176] }) + sims(92, 124, 52) + W(92, 122, 0.62, { augen: "gross", blick: [5, 5], kl: "||a-lach" }) + sims(240, 152, 58) + W(238, 150, 0.6, { blick: [-6, 5], kl: "||a-huepf" }) + F.kristall(34, 262, 1.5) + F.kristall(88, 270, 0.62, F.LILAEIS) + F.kristall(262, 262, 1.05, F.ROSAEIS, "", true) + F.kristall(300, 280, 0.6) +
            F.ziel(X("klirri", { x: 338, y: 284, s: 0.74, augen: "gross", mund: "o", blick: [-9, 0], armL: [8, 150], schatten: false, klSchirm: "||a-wackel" }), 60, 0, "||a-lugt") +
            p("M346 -10 Q352 90 342 160 Q334 230 330 296 H420 V-10 Z", "#7cc8ec") + p("M356 -10 Q362 90 354 160 Q346 230 344 296 H366 Q366 200 372 130 Q376 60 372 -10 Z", "#dff6ff") + p("M330 296 Q372 280 420 292 V310 H330 Z", "#a9dff5") + '<g opacity=".72">' + W(386, 142, 0.72, { augen: "zu", dreh: -14, kl: "||a-lach" }) + "</g>" + W(388, 316, 0.7, { augen: "gross", mund: "o", blick: [-8, 0], kl: "||a-huepf" }) +
            F.kristall(12, 316, 0.8, F.ROSAEIS) + W(26, 314, 0.7, { augen: "gross", blick: [6, -5], kl: "||a-huepf2" }) +
            [[60, 60, 9, "v1"], [120, 116, 12, "v3"], [206, 84, 14, "v2"], [262, 130, 10, "v5"], [306, 76, 12, "v8"], [36, 170, 11, "v3"], [228, 196, 8, "v1"], [316, 204, 9, "v5"], [90, 206, 8, "v8"]].map(function (q) { return g(F.stern(q[0], q[1], q[2], q[2] * 0.28, 4, "#fff"), "", "|a-blitz " + q[3] + "|"); }).join("") +
            g(X("blinki", { x: 150, y: 276, s: 0.78, glimmt: "ruhig", augen: "stern", mund: "auf", armL: [14, 104], armR: [186, 104], schatten: false, mienen: [[3, { augen: "gross", mund: "o", blick: [9, 0] }, "d3"]] }), "", "a-huepf||") +
            helm({ x: 80, y: 314, s: 0.62, augen: "stern", mund: "auf", schatten: false, mienen: [[3, { augen: "gross", brauen: "hoch", mund: "o", blick: [9, -1] }, "d3"]] }) + X("dampfi", { x: 214, y: 314, s: 0.56, augen: "auf", mund: "auf", blick: [2, -8], schatten: false, mienen: [[3, { augen: "gross", brauen: "hoch", mund: "o", blick: [8, -2] }, "d3"]] }) + X("schlafi", { x: 262, y: 304, s: 0.46, dreh: 84, schatten: false }) +
            nur(r(-5, -5, 410, 330, 0, "#040d24", 'opacity=".94"') + auge(150, 201, 18.6) + auge(80, 247, 11.6) + auge(214, 257, 9.8), 1, "d1") + nur(F.schein(150, 150, 260, "#fff0f8", 0.95), 1, "v8 d1") + nur(l("M310 116 L294 104 M306 140 H286 M314 164 L298 176", "#fff", 6), 3, "d2");
        } },
      // 10: Klirri
      { de: ["Das ist Klir-ri.", "Klir-ri ist ein Eis-wür-fel.", "Klir-ri schleckt Mamp-fi ab.", "SCHLECK!", "Klir-ri sagt: „Mmh, warm!“"],
        en: ["This is Chil-ly.", "Chil-ly is an ice cube.", "Chil-ly licks Mamp-fi.", "SLURP!", "Chil-ly says, “So warm!”"],
        ko: ["이 친구는 꽁꽁이예요.", "꽁꽁이는 네모난 얼음이에요.", "꽁꽁이가 맘피를 핥아요.", "*할짝!", "꽁꽁이가 말해요. “따뜻해!”"], ton: "klirr|schleck|mmm",
        bild: function () {
          var zunge = p("M0 -10 C10 -13 20 -7 34 -9 C52 -11 66 -6 84 -9 C100 -12 112 -14 120 -6 C128 4 122 14 110 13 C96 12 84 8 66 9 C46 10 24 13 10 11 C-6 9 -8 -7 0 -10 Z", "#ff7a9a", rand(T, 2.6)) + l("M8 1 Q56 3 112 2", "#e0577c", 3);
          return F.eishoehle(262, { licht: [230, 130], hell: 0.9 }) + F.kristall(20, 272, 1.1, F.LILAEIS) + F.kristall(384, 270, 1.2, F.ROSAEIS, "", true) + X("dampfi", { x: 32, y: 312, s: 0.52, augen: "gross", brauen: "hoch", mund: "o", blick: [8, -3], schatten: false, mienen: [[3, { augen: "froh", mund: "auf" }, "d3"]] }) +
            W(384, 306, 0.8, { spiegel: true, augen: "froh", mund: "auf", arme: true, kl: "a-huepf||a-lach" }) +
            g(helm({ x: 122, y: 314, s: 1.14, augen: "gross", brauen: "hoch", mund: "schief", blick: [9, 1], armL: [10, 100], armR: [184, 152], mienen: [[1, { augen: "auf", brauen: "hoch", mund: "o", blick: [9, 0] }, "d3"], [2, { augen: "kneif", mund: "zaehne" }, "d3"]] }) + W(158, 104, 0.64, { augen: "froh", mund: "auf", arme: true, dreh: 12, kl: "a-huepf||a-lach" }), "", "|a-zitter|") +
            g(X("klirri", { x: 306, y: 312, s: 1.08, augen: "froh", mund: "auf", armL: [6, 176], armR: [192, 122], klSchirm: "a-kreisen||", mienen: [[1, { augen: "auf", mund: "auf", blick: [-6, 0] }, "d3"], [3, { augen: "herz", mund: "auf" }, "d4"]] }) + W(362, 166, 0.62, { blick: [-7, 6], kl: "a-lach||" }), "", "a-huepf||a-lach") +
            weg(g(g(zunge, "", "|a-leck|"), "translate(290 258) rotate(197)"), [1, 3], "d3") + nur(g(F.dampf(196, 200, 0.4) + F.dampf(176, 190, 0.34), "", "a-steig"), 2, "d3") + F.herz(250, 122, 0.8, "||a-steig") + F.herz(226, 142, 0.5, "||a-steig", "#ff9ec4") + F.herz(382, 118, 0.7, "||a-steig") +
            W(248, 316, 0.72, { blick: [-6, -8], kl: "a-huepf2||a-lach" }) + W(212, 318, 0.66, { augen: "gross", mund: "o", blick: [-5, -9], kl: "a-lach||" }) + W(352, 319, 0.66, { blick: [-6, -9], kl: "a-lach||a-huepf" });
        } },
      // 11: Sommer bei minus 60 Grad
      { de: ["Mamp-fi friert so sehr.", "Sei-ne Zäh-ne klap-pern.", "Klir-ri schwitzt.", "Klir-ri ruft: „Puh, heiß!", "Heu-te ist Som-mer!“"],
        en: ["Mamp-fi is so cold.", "His teeth chat-ter.", "Chil-ly sweats.", "Chil-ly says, “Phew, hot!", "It is sum-mer to-day!”"],
        ko: ["맘피는 너무 추워요.", "이가 딱딱 부딪쳐요.", "꽁꽁이는 땀이 나요.", "꽁꽁이가 말해요. “더워!", "오늘은 여름이야!”"], ton: "klapper|tropf|sommer",
        bild: function () {
          var tuch = function (x, y, b, f, f2) { var h = p("M" + x + " " + y + " h" + b + " l14 20 h-" + b + " Z", f); for (var i = 0; i < 3; i++) h += p("M" + (x + b * (0.1 + i * 0.32)) + " " + y + " h" + n(b * 0.14) + " l14 20 h-" + n(b * 0.14) + " Z", f2); return h; };
          var faecher = g(l("M0 14 V-6", "#c58b52", 5) + p("M0 -4 L-24 -26 Q0 -48 24 -26 Z", "#ffcf3d") + l("M0 -6 L-14 -30 M0 -6 V-36 M0 -6 L14 -30", "#ff8f3d", 2.6), "translate(2 118) rotate(-24)"), brille = g(F.sonnenbrille(), "translate(-22 -28) scale(.17)");
          return F.eishoehle(214, { licht: [290, 80], hell: 0.85 }) + l("M286 -6 V26 M306 -6 V26", "#e8d9b8", 2.4) + g(F.schein(296, 48, 70, "#ffd95e", 0.6) + F.sonne(296, 48, 25, true), "", "||a-gluehen") + F.thermometer(190, 226, 0.94, 0.1, "60", "a-zitter||") +
            W(312, 222, 0.62, { arme: true, augen: "froh", mund: "auf", kl: "||a-huepf" }) + g(F.ball(337, 178, 9, 12), "", "||a-ballwurf") + W(364, 221, 0.62, { arme: true, mund: "auf", blick: [-6, -8], spiegel: true, kl: "||a-huepf2" }) +
            tuch(300, 246, 78, "#ff9ec4", "#fff") + W(334, 264, 0.74, { vorne: brille, mund: "auf", kl: "||a-lach" }) + W(368, 262, 0.62, { augen: "zu", kl: "||a-lach" }) + F.schirm(388, 272, 0.62, "#3fa9d6") +
            X("dampfi", { x: 22, y: 300, s: 0.66, augen: "kneif", mund: "zaehne", armL: [54, 150], armR: [146, 150], armLvorn: true, armRvorn: true, biegL: [-20, 10], biegR: [20, 10], kl: "a-zitter||" }) +
            g(helm({ x: 98, y: 310, s: 0.96, augen: "gross", brauen: "sorge", mund: "zaehne", blick: [7, 0], armL: [70, 152], armR: [130, 152], armLvorn: true, armRvorn: true, biegL: [-30, 14], biegR: [30, 14], kleid: schal(), vorne: eisbart(), mienen: [[1, { augen: "kneif", mund: "zaehne" }, "d3"], [3, { augen: "halb", brauen: "hoch", mund: "schief", blick: [9, 0] }, "d4"]] }), "", "a-zitter||") + nur(l("M26 178 q-8 8 0 16 M20 208 q-8 8 0 16 M172 186 q8 8 0 16 M178 216 q8 8 0 16", "#fff", 5), 1, "d2") +
            g(X("klirri", { x: 240, y: 310, s: 0.76, augen: "halb", mund: "zunge", armL: [4, 122], handL: g(faecher, "", "|a-wink|"), armR: [188, 170], mienen: [[3, { augen: "froh", mund: "auf" }, "d4"]] }), "", "|a-schmelz|a-huepf") + g(F.tropfen(186, 214, 0.8) + F.tropfen(300, 226, 0.8) + F.tropfen(194, 238, 0.6) + F.tropfen(304, 254, 0.6), "", "|a-tropf|") + nur(e(236, 311, 68, 7, "#5fcdf0"), 2, "v5 d3") +
            W(334, 312, 0.8, { augen: "froh", mund: "auf", vorne: F.reifen(-3, -9, 24, 7, "vorn"), kl: "||a-huepf" }) + W(162, 316, 0.62, { spiegel: true, blick: [2, -8], augen: "gross", mund: "o", kl: "||a-huepf2" }) + W(384, 316, 0.66, { vorne: brille + g(F.saftglas(0, 0, 0.2), "translate(24 -14)") + l("M17 -14 L24 -20", "#82cbeb", 5), mund: "auf", kl: "||a-lach" });
        } },
      // 12: der See unter dem Eis
      { de: ["Klir-ri zeigt ei-nen See.", "Damp-fi trinkt und trinkt.", "Jetzt macht sie Dampf!", "Mamp-fi kos-tet: „Sal-zig!", "Das ist Nu-del-was-ser!“"],
        en: ["Chil-ly shows them a lake.", "Puff-y drinks and drinks.", "Now she makes steam!", "Mamp-fi says, “Salt-y!", "That is pas-ta wa-ter!”"],
        ko: ["꽁꽁이가 호수를 보여 줘요.", "모락이가 물을 마셔요.", "이제 김이 나요!", "맘피가 외쳐요. “짜다!", "이건 라면 국물이야!”"], ton: "auftauch|trinkdampf|plopps", musik: "eis",
        bild: function () {
          var schwimmt = function (x, y, s, o) { return W(x, y, s, o) + p("M" + n(x - 26 * s) + " " + n(y - 7 * s) + " q" + n(9 * s) + " " + n(-6 * s) + " " + n(18 * s) + " 0 t" + n(18 * s) + " 0 t" + n(14 * s) + " 0 v" + n(10 * s) + " h" + n(-50 * s) + " Z", "#49c0e0") + l("M" + n(x - 30 * s) + " " + n(y + 1) + " h" + n(58 * s), "#c9f4ff", 3); };
          return F.eishoehle(200, { licht: [206, 170], hell: 1, boden: false }) + F.kristall(70, 190, 0.8, F.LILAEIS) + F.kristall(322, 188, 0.9, F.ROSAEIS, "", true) + F.kristall(206, 184, 0.5) + p("M0 184 Q100 172 200 180 T400 178 V204 H0 Z", "#8fd3f0") +
            p("M-10 196 Q100 186 200 194 T410 192 V330 H-10 Z", "#2f9fc9") + F.schein(204, 250, 190, "#a8fff4", 0.85, 0.4) + g(F.wellen([[60, 214, 30], [150, 206, 34], [256, 212, 30], [120, 236, 36], [232, 238, 30], [300, 232, 34], [180, 262, 40]], "#e6fdff"), "", "a-schwimm||") +
            schwimmt(202, 216, 0.6, { augen: "froh", mund: "auf", arme: true, kl: "a-platsch v1||" }) + schwimmt(248, 211, 0.56, { mund: "auf", blick: [-4, -4], kl: "a-platsch v3||" }) + schwimmt(232, 240, 0.68, { augen: "froh", mund: "auf", arme: true, kl: "a-platsch v5||" }) + schwimmt(272, 244, 0.66, { augen: "zu", kl: "a-platsch v2||" }) + schwimmt(206, 268, 0.82, { augen: "froh", mund: "auf", arme: true, kl: "a-platsch v8||" }) +
            nur(nudeln(156, 238, 1) + nudeln(238, 236, 1.1) + nudeln(206, 212, 0.8) + nudeln(296, 214, 0.7) + nudeln(236, 280, 1.1) + F.dampf(150, 178, 0.6, "a-steig") + F.dampf(262, 176, 0.6, "a-steig"), 3, "d4") +
            p("M-10 226 Q60 214 116 230 Q138 238 126 258 Q140 284 236 292 Q262 300 262 330 H-10 Z", "#bfe9f8") + p("M-10 226 Q60 214 116 230 Q132 236 130 248 Q70 226 -10 240 Z", "#eefaff") + p("M410 238 Q350 228 312 262 Q290 288 296 330 H410 Z", "#bfe9f8") + p("M410 238 Q350 228 312 262 Q306 268 302 276 Q354 244 410 254 Z", "#eefaff") +
            W(214, 312, 0.7, { blick: [6, -5], kl: "a-huepf||" }) + W(184, 190, 0.5, { mund: "auf", kl: "a-huepf2||" }) + g(X("klirri", { x: 46, y: 240, s: 0.6, augen: "froh", mund: "auf", armL: [6, 100], armR: [204, 96], schatten: false, mienen: [[3, { augen: "gross", brauen: "hoch", mund: "o", blick: [9, 0] }, "d4"]] }), "", "a-huepf||") +
            g(X("dampfi", { x: 352, y: 292, s: 0.74, augen: "froh", mund: "pust", armL: [10, 150], armR: [184, 168], schatten: false }), "", "|a-dick|") + l("M349 245 Q322 228 306 240 L286 270", "#ff6b6b", 6) + e(284, 272, 13, 4, "none", rand("#c9f4ff", 2.6)) + F.dampf(304, 184, 0.56, "|a-steig|") + F.dampf(400, 184, 0.56, "|a-steig v3|") + W(380, 314, 0.7, { spiegel: true, blick: [-2, -8], augen: "gross", mund: "o", kl: "|a-huepf|" }) +
            g(helm({ x: 122, y: 330, s: 0.78, augen: "auf", brauen: "hoch", mund: "zunge", blick: [5, 2], armL: [16, 160], armR: [166, 160], armRvorn: true, biegR: [10, 10], handR: g(l("M0 26 V-16", "#d9a566", 7) + e(0, -28, 11, 15, "#d9a566") + e(0, -28, 7, 10, "#8fe3f2"), "translate(160 154) rotate(-57)"), schatten: false, mienen: [[1, { augen: "gross", brauen: "hoch", mund: "o", blick: [-7, -5] }, "d3"], [2, { augen: "gross", brauen: "hoch", mund: "o", blick: [9, -4] }, "d3"], [3, { augen: "herz", mund: "auf" }, "d4"]] }), "", "||a-huepf");
        } },
      // 13: Der Mars macht Rülps
      { de: ["Da brummt der Bo-den.", "Der Mars macht RÜLPS!", "Al-le flie-gen raus.", "Mamp-fi sagt:", "„Das war ich nicht!“"],
        en: ["The ground rum-bles.", "Mars goes BURP!", "They all fly out.", "Mamp-fi says,", "“It was not me!”"],
        ko: ["땅이 우르르 흔들려요.", "화성이 트림해요. *꺼억!", "모두 밖으로 날아가요.", "맘피가 말해요.", "“나 아니야!”"], ton: "grummel|marsruelps|hae",
        bild: function () {
          var auge = function (x) { return p("M" + (x - 62) + " 250 Q" + (x - 56) + " 168 " + x + " 166 Q" + (x + 56) + " 168 " + (x + 62) + " 250 Z", "#d9714e") + p("M" + (x - 46) + " 200 Q" + (x - 34) + " 172 " + x + " 170 Q" + (x + 34) + " 172 " + (x + 46) + " 200 Q" + x + " 176 " + (x - 46) + " 200 Z", "#e88a66"); };
          var blick = function (art, bl) { return F.auge(70, 206, 23, art, bl, -1) + F.auge(330, 206, 23, art, bl, 1); };
          var flieger = function (x, y, inhalt, wie) { return F.ziel(inhalt, 200 - x, 268 - y, "|a-rauswurf" + (wie || "") + "|"); };                                // (x, y): dort fliegt er; er kommt aus dem Mund
          var strahl = p("M150 262 Q172 150 128 40 Q110 6 132 -12 H268 Q290 6 272 40 Q228 150 250 262 Z", "#f7ddca", 'opacity=".92"') + p("M172 262 Q188 160 160 60 Q150 20 166 -12 H222 Q236 40 222 90 Q206 170 222 262 Z", "#fff", 'opacity=".9"') + F.qualm([[126, 26, 24], [150, 2, 28], [200, -4, 32], [250, 2, 28], [276, 28, 22]]);
          var wer = function (bl) { return [[3, { augen: "auf", brauen: "hoch", mund: "schief", blick: bl }, "d4"]]; };
          return g(F.marsland(232, { sonne: [30, 34], ohneBerge: true }) + auge(70) + auge(330) + statt(statt(blick("gross", [0, -6]), blick("gross", [0, 7]), 1, "d3"), blick("kneif"), 2, "d2") + '<g opacity=".7">' + e(34, 246, 17, 9, "#ff8f7a") + e(366, 246, 17, 9, "#ff8f7a") + "</g>" +
              e(200, 274, 104, 36, "#e67a58") + statt(e(200, 268, 84, 25, "#4a130b") + e(200, 282, 46, 11, "#ff7a9a") + r(164, 246, 17, 15, 3, "#fff") + r(219, 246, 17, 15, 3, "#fff"), e(200, 268, 84, 25, "#e67a58") + l("M128 268 Q164 286 200 266 T272 270", "#7a2413", 8), 1, "d4") + p("M96 274 A104 36 0 0 0 304 274 A104 29 0 0 1 96 274 Z", "#f29a7c"), "", "a-beben||") +
            weg(g(strahl, "", "|a-strahl|") + flieger(330, 40, X("schlafi", { x: 330, y: 70, s: 0.48, dreh: 38, schatten: false }) + F.zzz(352, 40, 0.4), " v2") + flieger(82, 110, X("dampfi", { x: 82, y: 142, s: 0.56, dreh: -16, augen: "gross", brauen: "hoch", mund: "gross", armL: [10, 70], armR: [190, 70], beine: "sprung", schatten: false, mienen: wer([9, 0]) }), " v1") + flieger(40, 40, X("blinki", { x: 40, y: 62, s: 0.36, dreh: -24, augen: "gross", mund: "auf", armL: [14, 90], armR: [186, 90], schatten: false, mienen: wer([8, 3]) }), " v3") +
              flieger(322, 120, X("klirri", { x: 322, y: 156, s: 0.56, dreh: 14, augen: "froh", mund: "auf", armL: [4, 90], armR: [192, 90], beine: "sprung", schatten: false, mienen: wer([-9, -1]) }), " v1") +
              [[130, 74, 0.6, -20, "froh"], [260, 26, 0.56, 24, "auf"], [288, 72, 0.58, -14, "froh"], [120, 184, 0.6, 18, "gross"], [282, 210, 0.6, -26, "froh"], [18, 122, 0.56, 30, "auf"], [391, 138, 0.54, -10, "gross"], [104, 24, 0.5, 12, "froh"], [384, 184, 0.54, 22, "froh"]].map(function (q, i) { return flieger(q[0], q[1], W(q[0], q[1], q[2], { dreh: q[3], augen: q[4], mund: "auf", arme: i % 2 === 0 }), ["", " v1", " v2", " v3"][i % 4]); }).join("") +
              flieger(200, 140, g(helm({ x: 200, y: 206, s: 0.86, augen: "gross", brauen: "hoch", mund: "schief", blick: [0, 0], armL: [4, 74], armR: [196, 74], beine: "sprung", schatten: false, mienen: [[2, { augen: "gross", brauen: "hoch", mund: "gross" }, "d3"]] }), "", "||a-nein")), 1, "d4");
        } },
      // 14: der blaue Abend
      { de: ["Der Him-mel wird blau.", "Der Ro-bo-ter hat Freun-de.", "Mamp-fi trinkt Saft.", "Da ruft es im Glas:", "„Halt! Ich will mit!“"],
        en: ["The sky turns blue.", "The ro-bot has friends.", "Mamp-fi sips his juice.", "The glass shouts,", "“Stop! Take me with you!”"],
        ko: ["하늘이 파래져요.", "로봇은 친구가 생겼어요.", "맘피가 주스를 마셔요.", "컵 속에서 누가 외쳐요.", "“잠깐! 나도 갈래!”"], ton: "abend|robotanz|klirr",
        bild: function () {
          var tanzt = function (x, y, s, wie, o) { return W(x, y, s, mit({ augen: "froh", mund: "auf", arme: true, kl: "|" + wie + "|" }, o)); };
          var schirm = p("M62 26 Q70 -10 106 -14 Q142 -10 150 26 Q139 18 128 25 Q117 17 106 25 Q95 17 84 25 Q73 18 62 26 Z", "#ff6b6b") + p("M84 25 Q86 -2 106 -14 Q92 -10 80 -5 Q66 6 62 26 Q73 18 84 25 Z M128 25 Q126 -2 106 -14 Q104 6 106 25 Q117 17 128 25 Z", "#ffe08a") + k(106, -15, 4, "#ffcf3d");
          return F.marsland(192, { abend: true, sonne: false, ohneBerge: true }) + nur(F.grund("#eda27c", "#f8d5b4"), 1, "daemmert") +
            g(F.schein(236, 146, 150, "#e4f6ff", 0.95) + F.schein(236, 146, 60, "#ffffff", 0.9) + k(236, 146, 12, "#ffffff"), "", "a-untergang||") + g(F.sterne([[60, 22, 2], [96, 52, 1.8], [138, 24, 4.4], [176, 56, 1.8], [214, 22, 2], [252, 54, 4.6], [376, 22, 1.8]]), "", "a-blitz v12||") + F.kartoffel(30, 40, 0.4, -10) + F.kartoffel(190, 84, 0.22, 24) +
            p("M-10 196 L62 112 Q82 98 104 112 L190 196 Z", "#a34f4a") + p("M62 112 Q82 98 104 112 L95 120 Q82 110 72 121 Z", "#6d2d2c") + p("M190 200 L286 144 L420 200 Z", "#8f4240") + p("M0 192 Q100 174 200 192 T400 188 V320 H0 Z", "#7d3634") + p("M0 236 Q110 218 220 238 T400 232 V320 H0 Z", "#6d2d2c") +
            rakete({ x: 34, y: 206, s: 0.4, dreh: -4 }, null, handstand({ augen: "froh", mund: "auf" })) + F.dampf(12, 226, 0.34, "||a-steig") + F.dampf(60, 226, 0.34, "||a-steig v2") + X("blinki", { x: 84, y: 224, s: 0.34, glimmt: "ruhig", augen: "froh", mund: "auf", schatten: false }) +
            g(F.roboter({ x: 150, y: 272, s: 0.86, klKopf: "|a-wackel|" }) + tanzt(104, 194, 0.5, "a-tanz2") + tanzt(134, 197, 0.5, "a-tanz") + g(schirm, "translate(178 142) rotate(8) scale(.5) translate(-106 -20)"), "", "|a-tanz|") +
            g(X("klirri", { x: 64, y: 306, s: 0.6, augen: "froh", mund: "auf", armL: [4, 96], armR: [192, 96], schatten: false, ohneSchmuck: true, mienen: [[3, { augen: "gross", mund: "auf", blick: [9, -3] }, "d3"]] }), "", "|a-tanz2|a-huepf") +
            tanzt(18, 314, 0.62, "a-tanz") + tanzt(122, 310, 0.72, "a-tanz2") + tanzt(156, 296, 0.62, "a-tanz") + tanzt(188, 312, 0.7, "a-tanz2") + tanzt(200, 272, 0.56, "a-tanz") + tanzt(211, 317, 0.54, "a-tanz2") + tanzt(214, 214, 0.48, "a-tanz") +
            g(l("M250 292 L257 222", "#ff6b6b", 6.5) + F.saftglas(246, 310, 1, W(-3, 6, 0.98, { augen: "gross", mund: "auf", arme: true, blick: [4, -8], kl: "||a-huepf" }), false, true), "", "a-lach||") +
            g(helm({ x: 344, y: 322, s: 1.04, augen: "auf", mund: "pust", blick: [-7, 5], armL: [22, 166], armR: [180, 156], armLvorn: true, biegL: [-6, 12], schatten: false, mienen: [[1, { augen: "froh", mund: "pust" }, "d3"], [3, { augen: "gross", brauen: "hoch", mund: "o", blick: [-9, 7] }, "d4"]] }), "", "||a-zitter") +
            l("M255 240 L258 216 Q261 203 275 208 L340 246", "#ff6b6b", 6.5) + nur(l("M206 226 L192 218 M216 206 L208 192", "#fff", 5), 3, "d3");
        } }
    ],
    raetsel: [
      { seite: 1, de: ["Was braucht Damp-fi?", "Was-ser", "Sup-pe", "Feu-er"],
        en: ["What does Puff-y need?", "wa-ter", "soup", "fire"],
        ko: ["모락이는 뭐가 필요해요?", "물", "수프", "불"] },
      { seite: 3, de: ["Wie vie-le Mon-de hat der Mars?", "zwei", "ei-nen", "zehn"],
        en: ["How man-y moons does Mars have?", "two", "one", "ten"],
        ko: ["화성은 달이 몇 개예요?", "두 개", "한 개", "열 개"] },
      { seite: 9, de: ["Wem ist heiß?", "Klir-ri", "Mamp-fi", "Blin-ki"],
        en: ["Who is hot?", "Chil-ly", "Mamp-fi", "Blink-y"],
        ko: ["누가 더워요?", "꽁꽁이", "맘피", "깜빡이"] }
    ],
    malen: { de: "Wer wohnt noch im Eis? Mal es!", en: "Who else lives in the ice? Draw it!", ko: "얼음 속에 누가 또 살까요? 그려 봐요!" }
  });
})(FIGUREN);
