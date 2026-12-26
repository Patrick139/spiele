// dino.js — Buch „Mampfi und die Dinos“ (Auf der Erde). Eine Geschichte für sich, man braucht dafür kein anderes Buch. Aufbau eines Buchs: siehe buch.js.
// Jedes Bild hat drei Bewegungen, eine je Antippen, in der Reihenfolge des Textes; dazu drei Geräusche. Regenwald, Fußspur, Langhals, T-Rex, Nest und Babys stehen in dinoland.js.
//
// Was davon stimmt und was erfunden ist (Stand Dezember 2026):
//   Seite 3   Die Wanne ist eine Fußspur. 2025 fand man in North Dakota die erste Fährte, die wohl ein erwachsener T-Rex hinterlassen hat: jeder Abdruck rund 90 Zentimeter lang, drei Zehen (Smithsonian Magazine).
//   Seite 4   Einen Wald im Berg gibt es in der Höhle Son Doong in Vietnam: Ein Stück der Decke ist eingestürzt, seither wächst drinnen ein Wald. Eine Stelle dort heißt „Watch out for dinosaurs“ (National Geographic).
//             In New Mexico und Texas lebte zur Zeit des T-Rex wirklich ein Langhals, der Alamosaurus.
//   Seite 6   Geschätzt: Ein großer Langhals machte am Tag 1,9 Kilogramm Methan, eine Kuh macht 0,2 bis 0,3. Ob es vorne oder hinten herauskam, weiß niemand.
//   Seite 7   Der größte versteinerte Haufen eines Fleischfressers ist 67,5 Zentimeter lang und stammt vermutlich von einem T-Rex (Guinness World Records). Der Hügel im Buch gehört dem Langhals und ist übertrieben.
//   Seite 9   Ein T-Rex hatte rund 60 Zähne, manche mit der Wurzel 20 Zentimeter lang.
//   Seite 10  Vermutet: Manche Dinos haben eher mit geschlossenem Maul gegurrt als gebrüllt, so wie Tauben und Krokodile (University of Texas, 2016).
//   Seite 11  Der T-Rex war zwölf Meter lang, seine Arme nur rund einen (Natural History Museum, London).
//   Seite 12  Junge Tyrannosaurier waren beim Schlüpfen ungefähr so groß wie ein mittelgroßer Hund (University of Edinburgh, 2021). Der Flaum ist eine Annahme.
//   Seite 14  Vögel sind die letzten lebenden Dinosaurier; die nächsten Verwandten des T-Rex sind Vögel wie Huhn und Strauß. Beide haben drei große Zehen; die kleine vierte weiter hinten zählt im Buch nicht mit.
//   Erfunden ist, dass es irgendwo noch einen T-Rex und einen Langhals gibt.
//
// Der Bogen: zuerst nur eine Spur, dann der Eingang, das große Staunen, das Beben, der Schreck, und dann ist alles anders als gedacht: Der T-Rex redet nicht, er gurrt, und sein Rücken juckt.
// „BUMM! BUMM! BUMM!“ heißt in „Mampfi geht in die Schule“ und „Mampfi baut eine Rakete“, dass Stampfi kommt. Der Witz auf Seite 8 lebt davon, dass er diesmal danebensteht.
// Seite 3 geht auf Koreanisch anders: Dort duscht der Wald gerade, und Mampfi findet gleich die Wanne dazu.
// Zum Entdecken: das Huhn (Klasse huhn), auf jedem Bild genau einmal. Auf Seite 9 und 10 sitzt es auf dem T-Rex und kitzelt ihn; wer das sieht, weiß vor Mampfi, warum es juckt. Auf der letzten Seite ist es die Lösung.
// Auf Seite 7 schaut die Fliege aus „Mampfi im Klo“ vorbei.

(function (F) {
  "use strict";
  var e = F.e, k = F.k, r = F.r, p = F.p, l = F.l, g = F.g, n = F.n, nur = F.nur, weg = F.weg, ziel = F.ziel, rand = F.rand, X = F.monster, T = F.TINTE, mit = F.mit, setze = F.setze, gelenk = F.gelenk;
  var GROSS = { augen: "gross", brauen: "hoch", mund: "o" }, FROH = { augen: "froh", mund: "auf" };

  // ---------- Bausteine für dieses Buch ----------
  function M(o) { return X("mampfi", mit({ kopf: F.melonenhut() }, o)); }                                                    // Mampfi mit Melonenhut
  function henne(o) { return F.huhn(mit({ zehen: 3 }, o)); }
  function huhn(o) { return '<g class="huhn">' + henne(o) + "</g>"; }
  function an(zug, o, wie) { return [zug, o, wie || "d3"]; }                                                                // eine Miene: beim wie vielten Antippen, welches Gesicht, wie lang
  // Arm, der sich um die Schulter dreht. seite: -1 links, 1 rechts; hand [x, y]; o: bieg, was (in der Hand), vorn (der Arm liegt über dem, was er hält), kl
  function arm(art, seite, hand, o) {
    var A = F.ARTEN[art], s = seite < 0 ? A.sl : A.sr, b = o.bieg || [0, 0], a = l("M" + s[0] + " " + s[1] + " Q" + n((s[0] + hand[0]) / 2 + b[0]) + " " + n((s[1] + hand[1]) / 2 + b[1]) + " " + hand[0] + " " + hand[1], A.f.arm, A.dick);
    return gelenk(o.vorn ? (o.was || "") + a : a + (o.was || ""), s[0], s[1], o.kl);
  }
  function note(x, y, s, kl) { return setze(e(-7, 0, 6.5, 5, T) + l("M-1 -1 V-24 Q9 -20 8 -11", T, 3.4), { x: x, y: y, s: s || 1, kl: kl }, 0, 0); }
  function federchen(liste, kl) { return liste.map(function (q, i) { var wo = 'transform="translate(' + q[0] + " " + q[1] + ") rotate(" + q[2] + ')"'; return g(p("M0 0 C-6 -5 -6 -15 0 -21 C6 -15 6 -5 0 0 Z", "#fffaf0", wo + " " + rand("#d8c8a8", 1.6)) + l("M0 4 V-14", "#d8c8a8", 1.4, wo), "", kl && kl.replace("%", ["", " v2", " v5", " v8"][i % 4])); }).join(""); }
  function rahmen(h) { return F.ausschnitt("M21 5 H99 A16 16 0 0 1 115 21 V99 A16 16 0 0 1 99 115 H21 A16 16 0 0 1 5 99 V21 A16 16 0 0 1 21 5 Z", h); }      // kleines Bild mit runden Ecken
  function feder(x, y, s, w, f, d) { return setze(p("M0 0 C-13 -8 -17 -34 -8 -56 C-5 -66 0 -72 6 -76 C15 -58 16 -24 0 0 Z", f, rand(d, 2.4)) + l("M-2 12 C0 -16 2 -44 5 -66 M0 -14 L-11 -26 M1 -30 L-10 -42 M1 -20 L10 -32 M2 -36 L11 -48", d, 2.4), { x: x, y: y, s: s, dreh: w }, 0, 0); }
  function haufen() {                                                                        // der Hügel, der keiner ist
    var c = "#8a5a34", d = "#6b4326", h = "#a97546", s = "";
    s += p("M24 300 C20 244 70 224 200 224 C330 224 386 244 380 300 C372 326 300 334 200 334 C100 334 34 326 24 300 Z", c, rand(d, 4)) + p("M42 292 C44 254 90 240 146 236 C104 254 84 280 92 316 C64 310 44 304 42 292 Z", h);
    s += p("M76 238 C68 188 120 172 204 172 C290 172 338 188 328 238 C318 262 264 266 202 266 C138 266 82 262 76 238 Z", c, rand(d, 4)) + p("M92 230 C92 200 126 190 164 186 C136 200 126 222 132 250 C108 246 94 240 92 230 Z", h);
    s += p("M126 184 C122 146 160 134 206 134 C254 134 288 146 280 184 C272 202 240 206 204 206 C166 206 132 202 126 184 Z", c, rand(d, 4)) + p("M138 178 C140 156 162 148 184 146 C168 158 162 174 166 194 C150 192 140 186 138 178 Z", h);
    [[118, 300, 30], [226, 304, -20], [300, 288, 40], [178, 240, -34], [282, 222, 18], [240, 174, -24], [344, 304, 10], [60, 306, -14]].forEach(function (q) { s += e(q[0], q[1], 13, 5, "#7fae52", 'transform="rotate(' + q[2] + " " + q[0] + " " + q[1] + ')"') + l("M" + (q[0] - 9) + " " + q[1] + " h18", "#5f8a3c", 1.6, 'transform="rotate(' + q[2] + " " + q[0] + " " + q[1] + ')"'); });
    return s;
  }

  BUECHER.push({
    id: "dino", ort: "erde", farbe: "#c3e59b", farbe2: "#2f6430",
    titel: { de: ["Mamp-fi und", "die Di-nos"], en: ["Mamp-fi and", "the Di-nos"], ko: ["맘피와", "공룡들"] },
    bild: function () {
      return F.regenwald(236, { baeume: [[22, 46], [386, 52]], saat: 4 }) + F.liane(40, 0, 190, 0, 26) + F.palme(330, 246, 0.9, -20) + F.farn(40, 316, 1.05) +
        F.trex({ x: 206, y: 304, s: 0.84, kopf: { mund: "zu", augen: "auf", blick: [-3, -5] }, klSchwanz: "a-schwanzwiegt", klArm: ["a-klingel", "a-klingel v1"] }) + g(M({ x: 160, y: 98, s: 0.4, augen: "stern", mund: "auf", armL: [4, 76], armR: [190, 66], handR: F.essgabel(190, 96, 10, 1), schatten: false }), "", "a-huepf") + F.farn(366, 318, 0.92) +
        g(X("dampfi", { x: 318, y: 312, s: 0.5, augen: "froh", mund: "auf", armL: [6, 88] }), "", "a-lach") + g(X("stampfi", { x: 60, y: 312, s: 0.54, augen: "gross", blick: [5, -6], mund: "auf" }), "", "a-huepf2") + g(huhn({ x: 248, y: 162, s: 0.34 }), "", "a-huepf2");
    },
    woerter: [
      ["Re-gen-wald", "rain-for-est", "정글", function () { return rahmen(g(F.regenwald(238, { baeume: [[76, 60], [318, 72]], regen: 46, saat: 4 }) + F.liane(110, 0, 280, 0, 30) + F.farn(178, 306, 1.3) + F.farn(262, 316, 1.1), "translate(-15 0) scale(.375)")); }],
      ["Ze-he", "toe", "발가락", function () { return g(p("M44 44 C62 34 92 40 98 58 C102 74 86 80 84 94 C82 110 66 118 54 112 C40 106 44 92 42 80 C40 66 30 54 44 44 Z", "#4fc9a8", rand("#2f9f86", 3.4)) + p("M52 54 C64 48 82 52 86 62 C78 58 62 56 52 62 Z", "#8fe3cb") + [[63, 27, 9.5], [79, 28, 8.6], [93, 34, 7.8], [104, 44, 7]].map(function (q) { return k(q[0], q[1], q[2], "#4fc9a8", rand("#2f9f86", 3)); }).join("") + e(42, 30, 12.5, 14.5, "#ffd75e", rand("#e0a91f", 3.4) + ' transform="rotate(-12 42 30)"') + p("M34 21 q7 -6 13 -1 q0 6 -5 7 q-6 0 -8 -6 Z", "#fff3bf") + l("M20 34 L9 37 M22 18 L13 11 M38 9 L36 -1", "#e5484d", 4.6), "translate(5 8) scale(.93)"); }],
      ["Di-no", "di-no", "공룡", function () { return F.trex({ x: 55, y: 103, s: 0.29, kopf: { mund: "zu" } }); }],
      ["Hü-gel", "hill", "언덕", function () { return rahmen(r(0, 0, 120, 120, 0, "#bfe8fb") + k(94, 26, 11, "#ffd75e") + F.wolke(32, 28, 0.42) + e(18, 122, 60, 36, "#a5d67a") + e(68, 128, 62, 72, "#7cc45a") + p("M26 82 C34 66 48 57 64 56 C48 66 40 82 38 104 C30 100 26 92 26 82 Z", "#97d674") + F.blume(46, 92, 0.42) + F.blume(92, 98, 0.42)) + l("M68 57 V34", "#8a7a63", 3.6) + p("M69 34 C78 29 84 39 94 34 V47 C84 52 78 42 69 47 Z", "#ff6b6b"); }],
      ["Fe-der", "fea-ther", "깃털", function () { return feder(72, 90, 0.82, 38, "#fffaf0", "#cdb98f") + feder(38, 100, 1.28, 20, "#2fa39c", "#1f7f79"); }],
      ["Huhn", "hen", "꼬꼬", function () { return henne({ x: 57, y: 108, s: 0.76 }); }]
    ],
    seiten: [
      // 3: Die Wanne mit den drei Zehen. Beim ersten Antippen ist sie leer: Dann sieht man, was sie wirklich ist
      { de: ["Im Re-gen-wald reg-net es.", "Da-rum heißt er so.", "Da ist ei-ne Wan-ne!", "Mamp-fi ba-det.", "Die Wan-ne hat drei Ze-hen."],
        en: ["It rains in a rain-for-est.", "The name says so.", "Look, a tub!", "Mamp-fi jumps in.", "The tub has three toes."],
        ko: ["정글에 비가 와요.", "정글이 샤워를 해요.", "어? 욕조다!", "맘피가 목욕해요.", "욕조에 발가락이 세 개 있어요."], ton: "wolkenbruch|badelied|zehenblitz", voll: true,
        bild: function () {
          var spur = function (o) { return F.fussspur(204, 262, 1.2, mit({ flach: 0.86 }, o)); }, spur2 = function (o) { return F.fussspur(352, 298, 0.23, mit({ flach: 0.7 }, o)); };
          return F.regenwald(112, { baeume: [[50, 38], [352, 44]], regen: 70, klRegen: "a-regnet|a-regnet|a-regnet", saat: 3, boden: "#a98a5c" }) + F.liane(70, 0, 240, 0, 24) + F.farn(20, 160, 0.8) + F.farn(386, 160, 0.86) +
            spur({ innen: "#8d6f49" }) + gelenk(spur({ rand: "none" }), 204, 266, "a-vollwerd||") + g(l("M100 190 q8 -4 16 0 M298 190 q8 -4 16 0 M196 128 q8 -4 16 0", "#e9fbff", 4), "", "a-spaeter|a-guck|") +
            [0, 1, 2].map(function (i) { return nur(spur({ zehe: i, rand: "#ffe066", innen: "#e6fbff" }), 3, "z" + (i + 1)); }).join("") + nur(F.stern(204, 88, 13, 4.4, 4, "#fffbe0") + F.stern(82, 178, 13, 4.4, 4, "#fffbe0") + F.stern(326, 178, 13, 4.4, 4, "#fffbe0"), 3, "z3") +
            nur(g(F.ausschnitt("M0 0 H400 V218 L262 252 C258 304 150 304 146 252 L0 218 Z", F.spritzer(204, 292, 0.92)), "", "a-platsch w8||"), 1, "spritz") +
            F.ausschnitt("M0 0 H400 V276 Q200 300 0 276 Z", g(M({ x: 204, y: 312, s: 0.74, augen: "froh", mund: "auf", armL: [6, 82], armR: null, hinten: arm("mampfi", 1, [192, 78], { was: F.badebuerste(192, 100, 12, 0.9), kl: "|a-schrubbt|" }), schatten: false, mienen: [an(1, { augen: "gross", mund: "gross" }, "d3")] }), "", "a-reinhupf|a-planscht|a-guck")) +
            g(F.schaumberg([[156, 284, 13], [174, 295, 14], [196, 299, 15], [219, 298, 15], [240, 290, 13], [255, 279, 10], [143, 272, 8], [184, 287, 7], [230, 285, 7]]), "", "a-schaeumt w8|a-schwimm|") +
            nur(F.blase(120, 236, 9) + F.blase(286, 246, 12) + F.blase(268, 214, 7) + F.blase(138, 208, 6), 2, "d3") + weg(note(118, 96, 1, "|a-lied|") + note(290, 84, 1.1, "|a-lied v5|") + note(82, 124, 0.8, "|a-lied v8|"), 1, "d4") +
            spur2({ innen: "#8d6f49" }) + gelenk(spur2({ rand: "none" }), 352, 299, "a-vollwerd||") + g(huhn({ x: 352, y: 300, s: 0.42 }), "", "a-guck|a-nick|a-huepf v8") + g(F.schaumberg([[338, 300, 5], [347, 303, 6], [357, 303, 6], [366, 300, 5]]), "", "a-schaeumt w8||") +
            g(X("dampfi", { x: 50, y: 300, s: 0.5, augen: "gross", blick: [6, 4], mund: "o", brauen: "hoch", armR: [176, 92], armRvorn: true, handR: F.urblatt(176, 98, 1, -34, "#6fbf57", "#4f9a43"), mienen: [an(1, { augen: "kneif", mund: "zaehne" }), an(2, FROH)] }), "", "a-zitter|a-nick|a-schreck v2") + nur(F.regen(8, 90, "rgba(235,250,255,.8)", "a-regnet||"), 1, "d3");
        } },
      // 4: Der Berg mit dem Loch
      { de: ["Da ist ein Berg.", "Im Berg ist ein Loch.", "Im Loch ist ein Tal.", "Das hat je-der ver-ges-sen!"],
        en: ["Here is a moun-tain.", "In the moun-tain is a hole.", "In the hole is a val-ley.", "Ev-ery-one for-got it!"],
        ko: ["산이 있어요.", "산에 구멍이 있어요.", "구멍 속에 골짜기가 있어요.", "모두 잊어버린 곳이에요!"], ton: "bergregen|talsonne|talleben",
        bild: function () {
          var h = F.grund("#8fb3bf", "#c6dcd6"), tal = "M96 236 C84 196 108 150 158 136 C190 128 204 120 212 96 L222 24 H272 L276 96 C284 122 306 134 326 158 C352 190 344 236 330 254 C280 270 150 268 96 236 Z", finster = p(tal, "#2f3f3b");
          h += g(F.wolke(66, 44, 1.1, "#dfe9ea"), "", "a-dick||") + g(F.wolke(342, 36, 1.2, "#dfe9ea"), "", "a-dick v3||") + p("M-10 320 V236 C20 226 26 176 52 150 C76 126 82 92 120 70 C150 52 170 30 204 26 L286 22 C322 30 334 74 352 100 C376 132 378 190 410 222 V320 Z", "#7f9478", rand("#5f745c", 4)) + p("M52 150 C76 126 82 92 120 70 C108 104 104 128 84 150 C64 172 54 200 40 236 C30 210 38 172 52 150 Z", "#98ab8d") + l("M150 62 C146 80 150 92 142 108 M330 84 C326 104 334 118 330 136 M364 146 C360 168 368 186 364 206", "#5f745c", 5);
          [[132, 58, 0.5], [176, 38, 0.46], [318, 52, 0.5], [352, 96, 0.5], [70, 128, 0.46], [384, 186, 0.5]].forEach(function (q, i) { h += g(F.busch(q[0], q[1], q[2], "#5fa862", "#4f9a53"), "", "a-zitter" + ["", " v2", " v5"][i % 3] + "||"); });
          var innen = F.grund("#fff6cf", "#bfe8a4") + g(F.schein(246, 110, 170, "#fffbe0", 0.95), "", "|a-gluehen|") + g(p("M222 24 H272 L330 262 H150 Z", "rgba(255,252,220,.6)"), "", "|a-dusche v5|") + p("M130 120 C126 170 128 200 124 246 H152 C150 200 156 170 158 120 Z", "#bfeaf6") + l("M138 140 V236 M148 150 V238", "#fff", 3.4) + e(142, 250, 40, 9, "#7fcbe8") +
            p("M84 246 Q200 228 350 244 V290 H84 Z", "#8cc063") + gelenk(F.palme(306, 246, 0.4, 14), 306, 246, "||a-wiegt") + gelenk(F.palme(182, 240, 0.32, -8), 182, 240, "||a-wiegt v2") + F.langhals({ x: 256, y: 252, s: 0.27, klHals: "||a-halswiegt", klSchwanz: "||a-schwanzwiegt" }) + F.trex({ x: 200, y: 256, s: 0.15, kopf: { mund: "zu" }, schatten: false, kl: "||a-huepf w5" }) + F.farn(324, 262, 0.34) + F.farn(170, 262, 0.3);
          var tropfen = function (liste) { return l(liste.map(function (q) { return "M" + (q[0] - 4) + " " + (q[1] - 2) + " l-5 -4 M" + q[0] + " " + (q[1] - 5) + " v-7 M" + (q[0] + 4) + " " + (q[1] - 2) + " l5 -4"; }).join(" "), "#f4fbfd", 2.6); };
          h += nur(tropfen([[60, 144], [112, 78], [204, 26], [300, 30], [350, 104], [378, 196]]), 1, "takt") + nur(tropfen([[36, 204], [86, 118], [150, 52], [250, 22], [328, 66], [366, 146]]), 1, "takt v2") + F.regen(9, 60, "rgba(255,255,255,.6)", "a-regnet|a-regnet|a-regnet") + nur(F.regen(4, 90, "rgba(255,255,255,.7)", "a-regnet||"), 1, "d4") +
            p(tal, "#5f745c", rand("#5f745c", 9)) + F.ausschnitt(tal, innen) + nur(finster, 1, "d4") + nur(finster, 2, "daemmert");
          // Eingang mit Weg
          h += p("M-10 330 V292 C40 284 60 250 104 236 L112 262 C84 276 70 300 62 330 Z", "#b99a6a") + g(X("stampfi", { x: 26, y: 306, s: 0.27, augen: "gross", blick: [6, -3], mund: "o", mienen: [an(1, { augen: "kneif", mund: "zaehne" })] }), "", "a-zitter|a-schnauf|a-schreck") + g(X("dampfi", { x: 60, y: 288, s: 0.25, augen: "froh", mund: "auf", mienen: [an(1, { augen: "kneif", mund: "zaehne" }), an(3, GROSS)] }), "", "a-zitter v1|a-huepf w5|a-huepf") +
            g(M({ x: 92, y: 264, s: 0.27, augen: "stern", mund: "auf", armR: [196, 80], armL: [6, 90], mienen: [an(1, { augen: "auf", blick: [8, -6], mund: "schief" }), an(2, GROSS, "d2")] }), "", "a-guck|a-huepf w5|a-lach v5") + g(huhn({ x: 12, y: 318, s: 0.2 }), "", "a-zitter|a-huepf w6|a-schreck v5");
          h += p("M62 330 C80 290 150 276 210 280 C300 286 350 276 410 266 V330 Z", "#6d8a5c") + F.farn(150, 326, 0.7) + F.farn(330, 322, 0.8) + F.urblatt(250, 330, 0.7, -16);
          return h;
        } },
      // 5: Der Baum mit den Zehen. Der Kopf kommt erst beim dritten Antippen
      { de: ["Im Tal ist ein Baum.", "Der Baum hat Ze-hen!", "Mamp-fi schaut hin-auf.", "Und hin-auf. Und hin-auf.", "Das ist ein Di-no!"],
        en: ["The val-ley has a tree.", "The tree has toes!", "Mamp-fi looks up.", "And up. And up.", "It is a di-no!"],
        ko: ["골짜기에 나무가 있어요.", "나무에 발가락이 있어요!", "맘피가 위를 봐요.", "더 위로. 더 위로.", "공룡이에요!"], ton: "zehenwackeln|hinaufschau|kopfrunter",
        bild: function () {
          var P = [[250, -40], [420, -40], [430, 90], [352, 104]], h = F.regenwald(214, { saat: 6, baeume: [[372, 40]] }) + F.farn(380, 236, 0.8);
          h += e(120, -34, 250, 92, "#ef9d8b", rand("#d67c6b", 4)) + e(150, 40, 150, 26, "#ffe3da") + F.lhbein(318, 236, 78, 220, "#d67c6b", true);
          h += F.lhbein(104, 292, 128, 300, "#ef9d8b", false, function (i) { return "a-zehwackel" + ["", " v2", " v3"][i] + "||"; }) + [[76, 90, 15], [128, 130, 12], [88, 180, 10], [136, 60, 9]].map(function (q) { return k(q[0], q[1], q[2], "#d67c6b", 'opacity=".75"'); }).join("");
          h += g(weg(F.schlauch(P, 74, 52, "#ef9d8b", rand("#d67c6b", 4)) + k(404, 30, 8, "#d67c6b") + k(396, 70, 7, "#d67c6b") + F.langhalskopf({ x: 306, y: 112, s: 1.24, blick: [-6, 6], mund: "auf" }), [1, 2], "d4"), "", "||a-halsrunter");
          h += F.farn(18, 312, 0.9) + g(M({ x: 236, y: 306, s: 0.62, dreh: 6, augen: "gross", blick: [3, -9], mund: "gross", armL: [4, 96], armR: [196, 100], kopf: gelenk(F.melonenhut(), 54, 66, "|a-hutrutsch|a-huthoch"), mienen: [an(1, mit(GROSS, { blick: [-9, 9] })), an(2, mit(GROSS, { blick: [2, -11] })), an(3, { augen: "kneif", mund: "zunge" }, "d2 v12")] }), "", "a-guck|a-hinauf|a-abgeschleckt") +
            g(X("dampfi", { x: 306, y: 312, s: 0.46, augen: "gross", blick: [0, -8], mund: "o", mienen: [an(1, mit(GROSS, { blick: [-9, 8] })), an(3, FROH, "d2 v12")] }), "", "a-schreck v5|a-hinauf v1|a-lach v12") + g(X("stampfi", { x: 362, y: 314, s: 0.5, augen: "gross", blick: [-3, -8], mund: "o", mienen: [an(1, mit(GROSS, { blick: [-9, 7] })), an(3, FROH, "d2 v12")] }), "", "a-schreck v8|a-hinauf v2|a-lach v12") + g(huhn({ x: 34, y: 306, s: 0.44 }), "", "a-schreck|a-guck|a-huepf v12");
          // die Zunge liegt vor Mampfi, bewegt sich aber mit dem Kopf
          return h + g(nur(gelenk(p("M261 142 C256 176 238 196 219 222 C207 242 221 263 240 256 C258 248 279 198 289 146 Z", "#ff7a9a", rand("#e2557f", 2.5)) + l("M274 152 C268 182 250 206 235 232", "#e2557f", 3), 275, 146, "||a-leckt"), 3, "d2 v12"), "", "||a-halsrunter");
        } },
      // 6: Der Langhals. Solange er frisst, stehen die Palmen gerade, und das Huhn pickt am Boden
      { de: ["Das ist ein Lang-hals.", "Er frisst den gan-zen Tag.", "Mamp-fi ruft: „Wie ich!“", "PUUUPS!", "Da bie-gen sich die Bäu-me."],
        en: ["It has a ver-y long neck.", "It eats all day long.", "Mamp-fi shouts, “Me too!”", "TOOOOT!", "E-ven the trees bend!"],
        ko: ["목이 아주 긴 공룡이에요.", "하루 종일 먹어요.", "맘피가 외쳐요. “나랑 똑같아!”", "*뿌우우웅!", "나무들이 다 휘어요!"], ton: "blattkau|wieich|dinopups",
        bild: function () {
          var h = F.regenwald(228, { saat: 8, baeume: [[18, 44]] }), blatt = ["#6fbf57", "#4f9a43"], ruhig = function (was) { return weg(was, [1, 2], "d4"); };
          h += gelenk(F.palme(262, 236, 0.74, 96), 262, 236, "a-aufrecht|a-aufrecht|a-biegt", -31) + gelenk(F.palme(330, 250, 0.9, 104), 330, 250, "a-aufrecht|a-aufrecht|a-biegt v1", -34) + gelenk(F.palme(226, 226, 0.5, 60), 226, 226, "a-aufrecht|a-aufrecht|a-biegt", -22);
          h += ruhig(F.pups([[262, 206, 14], [282, 190, 20], [290, 220, 18], [314, 200, 25], [320, 232, 18], [346, 214, 21], [308, 168, 15], [370, 232, 14]], 240, 190, "||a-pufft%"));
          h += l("M10 104 Q40 88 66 96", "#6d5238", 7) + gelenk(F.urblatt(56, 98, 0.6, 58), 56, 98, "a-schrubbt||") + gelenk(F.urblatt(34, 92, 0.62, 8, blatt[0], blatt[1]), 34, 92, "a-wiegt||");
          h += F.langhals({ x: 168, y: 292, s: 0.62, hals: [[-70, -120], [-116, -150], [-96, -214], [-128, -262]], klHals: "a-rupft|a-halsnick|a-halszuck", klSchwanz: "||a-schwanzhoch",
            kopf: { augen: "froh", mund: "voll", klBacke: "a-backe|a-backe|", vorne: gelenk(F.urblatt(-50, 20, 0.34, -110, blatt[0], blatt[1]), -48, 16, "a-schrubbt|a-schrubbt|"), mienen: [an(3, { augen: "gross", mund: "lach", blick: [6, 2] }, "d1")] } });
          h += g(M({ x: 58, y: 310, s: 0.62, augen: "froh", mund: "voll", armL: [24, 130], armR: null, vorne: arm("mampfi", 1, [184, 112], { was: gelenk(F.urblatt(184, 122, 0.66, 14, blatt[0], blatt[1]), 184, 118, "|a-abgebissen|"), vorn: true, kl: "|a-zummund|" }), mienen: [an(1, { augen: "auf", blick: [6, -8], mund: "lach" }, "d4"), an(3, GROSS, "d1"), an(3, { augen: "froh", mund: "gross" }, "d2 w4")] }), "", "a-guck|a-mampft|a-lach w4") +
            g(X("dampfi", { x: 350, y: 312, s: 0.5, dreh: 18, augen: "kneif", mund: "zaehne", armL: [22, 100], armR: [196, 110], mienen: [an([1, 2], FROH, "d4"), an(3, FROH, "d0")] }), "", "a-gerade|a-gerade|a-weggepustet") +
            '<g class="huhn">' + ziel(henne({ x: 344, y: 112, s: 0.44, dreh: 30, schnabel: "auf", klFluegel: "||a-fluegel" }), -88, 190, "a-pickt|a-pickt|a-flattert") + "</g>" + ruhig(federchen([[300, 92, 40], [384, 128, 70], [318, 132, 100]], "||a-segelt%"));
          return h;
        } },
      // 7: Der Hügel
      { de: ["Da ist ein Hü-gel.", "Mamp-fi klet-tert hin-auf.", "Der Hü-gel ist weich.", "Der Hü-gel ist warm.", "Damp-fi hält die Na-se zu."],
        en: ["Here is a hill.", "Mamp-fi climbs up.", "The hill is soft.", "The hill is warm.", "Puff-y holds her nose."],
        ko: ["언덕이 있어요.", "맘피가 올라가요.", "언덕이 말랑말랑해요.", "언덕이 따뜻해요.", "모락이가 코를 막아요."], ton: "gipfel|einsink|nasezu",
        bild: function () {
          var h = F.regenwald(212, { saat: 11, baeume: [[30, 40]] }), D = { x: 346, y: 314, s: 0.56 }, oben = { x: 188, y: 156, s: 0.68, armL: [2, 66], schatten: false };
          var fahne = function (kl) { return { armR: null, hinten: arm("mampfi", 1, [192, 60], { was: F.fahne(188, 74, 1, "#ff6b6b"), kl: kl }) }; };
          h += gelenk(F.schlauch([[366, 150], [330, 110], [300, 96], [262, 104]], 78, 9, "#ef9d8b", rand("#d67c6b", 3)), 366, 140, "a-schwanzwiegt||") + F.lhbein(376, 232, 52, 100, "#ef9d8b") + e(414, 122, 66, 66, "#ef9d8b", rand("#d67c6b", 3)) + F.lhbein(376, 232, 52, 96, "#ef9d8b") + k(398, 96, 8, "#d67c6b") + k(384, 124, 6, "#d67c6b");
          h += g(g(haufen(), "translate(-14 0)"), "", "|a-mulde2|") + F.mief(116, 170, 0.8, "|a-steig|a-wackel", "#c3d36a") + F.mief(292, 176, 0.8, "|a-steig v3|a-wackel v1", "#c3d36a") + F.mief(70, 226, 0.6, "|a-steig v5|a-wackel v2", "#c3d36a") +
            nur(F.mief(150, 132, 0.8, "|a-steig v2|", "#fff6d8") + F.mief(232, 130, 0.8, "|a-steig v5|", "#fff6d8") + F.mief(330, 226, 0.7, "|a-steig v8|", "#fff6d8"), 2, "d3 v8");
          h += weg(g(M(mit(oben, mit(fahne("a-fahnwink||a-fahnwink"), { augen: "stern", mund: "auf", mienen: [an(1, { augen: "auf", blick: [5, -8], mund: "schief" }, "d2")] }))), "", "a-klettert||a-wackel"), 2, "d4") +
            nur(F.ausschnitt("M0 -90 H400 V139 L240 143 Q188 152 136 143 L0 139 Z", g(M(mit(oben, mit(fahne(""), { augen: "froh", mund: "auf", mienen: [an(2, { augen: "gross", brauen: "hoch", mund: "o", blick: [0, 9] }, "d2")] }))), "", "|a-einsinkt|")), 2, "d4") + g(p("M140 142 C150 134 226 134 238 142 C240 152 226 158 188 158 C152 158 138 152 140 142 Z", "#8a5a34") + l("M146 144 q12 -7 24 0 t24 0 t24 0", "#a97546", 4), "", "a-spaeter||");
          h += g(weg(weg(X("dampfi", mit(D, { augen: "kneif", mund: "strich", armL: [104, 116], armLvorn: true, biegL: [-4, 24], armR: [188, 150] })), [1, 2], "d4"), 3, "d1") + nur(X("dampfi", mit(D, { augen: "auf", mund: "auf", blick: [-7, -8], armR: [188, 150] })), [1, 2], "d4") + nur(X("dampfi", mit(D, { augen: "gross", brauen: "hoch", mund: "klein", blick: [-7, -5], armR: [188, 150] })), 3, "d1"), "", "a-guck|a-schnauf|a-nein v12") +
            g(X("stampfi", { x: 40, y: 316, s: 0.5, augen: "gross", blick: [6, -6], mund: "o", mienen: [an(1, FROH), an(3, { augen: "kneif", mund: "zaehne" }, "d2 v12")] }), "", "a-lach v12|a-guck|a-ruck v12") + g(huhn({ x: 292, y: 316, s: 0.4, auge: "zu", spiegel: true }), "", "a-huepf v12|a-wackel|a-nein v12") +
            F.fliege(262, 84, 0.8, { herz: true, gabel: true, kl: "a-schwebt||a-fliegkreis", klFluegel: "a-zitter||a-zitter" });
          return h;
        } },
      // 8: Es bebt. Der T-Rex ist erst beim dritten Antippen da, zuerst nur sein Auge
      { de: ["BUMM! BUMM! BUMM!", "Mamp-fi lacht: „Stamp-fi!“", "A-ber Stamp-fi sagt:", "„Ich ste-he doch hier.“", "BUMM! BUMM! BUMM!"],
        en: ["BOOM! BOOM! BOOM!", "Mamp-fi laughs, “Stomp-y!”", "But Stomp-y says,", "“I am right here.”", "BOOM! BOOM! BOOM!"],
        ko: ["*쿵! *쿵! *쿵!", "맘피가 웃어요. “쿵쿵이다!”", "그런데 쿵쿵이가 말해요.", "“나 여기 있는데.”", "*쿵! *쿵! *쿵!"], ton: "stapfen|stehhier|augeauf",
        bild: function () {
          var h = F.regenwald(204, { abend: true, saat: 5, baeume: [[56, 46], [330, 54]] }), da = function (was) { return weg(was, [1, 2], "d4"); };
          // im Finstern: der T-Rex als Schatten mit leuchtendem Auge
          h += da(g(F.trex({ x: 222, y: 224, s: 0.74, kopf: { mund: "zu" }, schatten: false }).replace(/#e39a4c|#f7bf7c|#ffe9c8|#f0962e|#2fa39c|#1f7f79|#fffdf4|#fff3e6|#ffcfa0/g, "#21382f").replace(/#b8702c|#c9731a|#d9c9a8|#8a4f1c|#ff8f7a|#ff9bb5/g, "#1a2e27"), "", "||a-ausdemdunkel")) +
            da(g(F.schein(168, 48, 40, "#ffe36e", 0.55), "", "||a-ausdemdunkel") + g(k(168, 48, 11.5, "#ffe36e") + g(e(166, 49, 3, 8, "#1a2e27"), "", "||a-pupille"), "", "||a-augeauf")) + r(0, 196, 400, 40, 0, "#3f5f3c") + p("M0 204 Q100 192 200 204 T400 204 V330 H0 Z", "#3f5f3c") + F.urbaum(56, 216, 46, "#4a4038", "#38302a");
          var ring = function (q, wie) { return e(200, 284, q[0], q[1], "none", rand("#dff2fa", 3.4)); }, ringe = [[104, 26], [76, 18], [48, 11], [22, 5]];
          h += g(F.lacke(200, 284, 236, "#6f9fb8"), "", "a-bumms3||a-bumms3") + weg(ringe.map(ring).join("") + l("M200 262 v-10 M182 266 l-6 -8 M218 266 l6 -8", "#dff2fa", 3.4), [1, 3], "d3") + [1, 2, 3].map(function (i) { return nur(ring([104, 26]) + ring([62, 15]), [1, 3], "ringweit n" + i) + nur(l("M200 262 v-10 M182 266 l-6 -8 M218 266 l6 -8", "#dff2fa", 3.4), [1, 3], "d0 n" + i); }).join("");
          h += g(M({ x: 76, y: 300, s: 0.7, augen: "froh", mund: "auf", armR: [194, 96], mienen: [an(2, { augen: "gross", brauen: "hoch", mund: "o", blick: [9, 0] }, "d2 w5"), an(3, { augen: "gross", brauen: "sorge", mund: "zaehne", blick: [6, -10] }, "d3 v8")] }), "", "a-bumms3|a-lach|a-bumms3") +
            g(X("stampfi", { x: 318, y: 304, s: 0.72, augen: "gross", blick: [-6, 2], mund: "schief", brauen: "sorge", armL: null, vorne: arm("stampfi", -1, [88, 146], { bieg: [-14, 22], kl: "|a-tippt|" }), mienen: [an(2, { augen: "gross", blick: [-6, 2], mund: "auf", brauen: "sorge" }, "takt"), an(3, { augen: "gross", brauen: "sorge", mund: "zaehne", blick: [-6, -8] }, "d3 v8")] }), "", "a-bumms3|a-nick|a-bumms3") +
            g(X("dampfi", { x: 206, y: 250, s: 0.4, augen: "gross", blick: [0, -7], mund: "o", brauen: "hoch", mienen: [an(1, { augen: "gross", blick: [0, 9], mund: "o", brauen: "hoch" }), an(2, { augen: "gross", blick: [9, 2], mund: "klein", brauen: "hoch" })] }), "", "a-bumms3|a-guck|a-bumms3") + g(huhn({ x: 366, y: 188, s: 0.38, spiegel: true }), "", "a-bumms3|a-guck|a-schreck v12") + F.regen(12, 60, "rgba(210,232,245,.5)", "a-regnet|a-regnet|a-regnet");
          return h;
        } },
      // 9: Der T-Rex. Alle rennen, nur Schlafi schläft, und zwar in seinem Nest
      { de: ["Da ist der T=Rex!", "Er hat sech-zig Zäh-ne.", "Al-le lau-fen weg.", "Nur ei-ner läuft nicht.", "Er schnarcht laut!"],
        en: ["Here comes the T=Rex!", "He has six-ty teeth.", "They all run a-way.", "On-ly one does not.", "He snores loud-ly!"],
        ko: ["티라노가 나타났어요!", "이빨이 육십 개예요.", "모두 도망가요.", "한 친구만 안 뛰어요.", "*드르렁! *드르렁!"], ton: "maulauf|ausreissen|umdreher",
        bild: function () {
          var h = F.regenwald(214, { abend: true, saat: 7, baeume: [[36, 40]] }), lauf = { spiegel: true, augen: "gross", mund: "gross", beine: "lauf" }, starr = an(1, { augen: "gross", brauen: "sorge", mund: "zaehne", blick: [-7, -6] }, "d3");
          h += F.schlauch([[430, 230], [410, 210], [400, 170], [352, 132]], 210, 130, "#e39a4c", rand("#b8702c", 4)) + gelenk(F.trexkopf({ x: 268, y: 132, s: 1.62, mund: "auf", augen: "gross", blick: [-6, 5], brauen: "boese", klKiefer: "a-maulauf||", mienen: [an(3, { mund: "zu", augen: "gross", blick: [-7, 13], brauen: "hoch" }, "d3 v8")] }) +
            nur([[176, 172], [214, 182], [262, 184], [302, 178], [212, 212], [262, 206]].map(function (q, i) { return g(F.stern(q[0], q[1], 13, 3.6, 4, "#ffffff"), "", ["a-blitz", "a-blitz v1", "a-blitz v2"][i % 3] + "||"); }).join(""), 1, "d1 w5") + g(huhn({ x: 318, y: 50, s: 0.42, spiegel: true, klFluegel: "a-fluegel|a-fluegel|" }), "", "a-kitzelt|a-kitzelt|a-guck"), 352, 150, "a-kopfvor|a-kopffolgt|a-kopfschief");
          h += g(F.staub(150, 268, 0.7), "", "|a-sog v5|") + g(F.staub(96, 306, 0.8), "", "|a-sog v8|") + g(F.staub(110, 214, 0.6), "", "|a-sog v3|") + ziel(X("stampfi", mit(lauf, { x: 44, y: 228, s: 0.5, armL: [4, 76], armR: [196, 70], mienen: [starr] })), 150, 24, "a-zitter|a-davon v1|") + ziel(X("dampfi", mit(lauf, { x: 104, y: 262, s: 0.5, armL: [14, 80], armR: [192, 74], mienen: [starr] })), 118, 8, "a-zitter|a-davon v2|") +
            ziel(M(mit(lauf, { x: 48, y: 314, s: 0.64, dreh: -8, brauen: "hoch", armL: [0, 60], armR: [196, 56], mienen: [starr] })), 134, -22, "a-zitter|a-davon|");
          h += F.nest(250, 292, 190, "hinten") + g(X("schlafi", { x: 316, y: 282, s: 0.66, dreh: -84, schatten: false, armL: null, armR: null }), "", "|a-atmen|a-waelzt") + g(F.dinoei(326, 290, 0.56, 14), "", "||a-wackel") + g(F.dinoei(190, 292, 0.5, -12), "", "||a-wackel v1") + F.nest(250, 292, 190, "vorn") + F.zzz(176, 238, 0.6, "a-steig|a-steig|a-steigt3");
          return h;
        } },
      // 10: Er gurrt
      { de: ["Der T=Rex holt Luft.", "Kommt jetzt ein Brül-len?", "Nein! GURR! GURR!", "Er gurrt wie ei-ne Tau-be!", "Und er hüpft. BUMM!"],
        en: ["The T=Rex breathes in.", "Will he roar?", "No! COO! COO!", "He coos like a pi-geon!", "And he hops. BOOM!"],
        ko: ["티라노가 숨을 들이마셔요.", "이제 으르렁거릴까요?", "아니요! *구구! *구구!", "비둘기처럼 울어요!", "그리고 폴짝 뛰어요. *쿵!"], ton: "tiefluft|gurrlied|hupfbumm",
        bild: function () {
          var h = F.regenwald(220, { saat: 9, baeume: [[380, 46]] }), angst = { augen: "kneif", brauen: "sorge", mund: "zaehne" };
          h += g(l("M196 312 h-14 M200 322 l-12 6 M300 312 h14 M296 322 l12 6", "#6d5335", 5), "", "||a-funkel") + nur(g(F.staub(190, 306, 0.8), "", "||a-wolk3") + g(F.staub(316, 306, 0.8), "", "||a-wolk3"), 3, "d3") +
            F.trex({ x: 258, y: 296, s: 0.94, kopf: { mund: "gurr", augen: "froh", mienen: [an(1, { mund: "zu", augen: "auf", brauen: "boese", blick: [-5, 2] }, "d3")] }, kehle: 1.02, bein: "stampf", kopfXY: [-84, -206], klKehle: "a-kehlauf|a-kehlpuls|", klKopf: "a-luftholen|a-gurrnick|", klBein: "||a-stampfbein", kl: "||a-dinohupf" });
          h += weg(note(74, 70, 1.3, "|a-lied|") + note(112, 36, 1, "|a-lied v5|") + note(42, 112, 1, "|a-lied v8|") + F.herz(148, 22, 0.7, "|a-lied v3|"), 1, "d4") + nur(l("M20 78 q26 -10 50 4 M8 104 q32 -8 62 2 M24 130 q24 -4 46 -4", "#ffffff", 5), 1, "wehen");
          h += g(X("stampfi", { x: 48, y: 300, s: 0.6, augen: "gross", blick: [6, -5], mund: "o", mienen: [an(1, angst, "d3 v3"), an(2, FROH, "d2 v12")] }), "", "a-ducken v5|a-nick v8|a-bumms3 v5") + g(X("dampfi", { x: 144, y: 306, s: 0.46, augen: "gross", blick: [4, -7], mund: "o", brauen: "hoch", mienen: [an(1, angst, "d3 v3"), an(2, FROH, "d2 v12")] }), "", "a-ducken v5|a-nick v8|a-bumms3 v5") +
            g(M({ x: 100, y: 310, s: 0.6, augen: "gross", blick: [5, -7], mund: "schief", brauen: "hoch", mienen: [an(1, angst, "d3 v3"), an(2, FROH, "d2 v12"), an(3, { augen: "gross", blick: [5, -7], mund: "auf", brauen: "hoch" })] }), "", "a-ducken v5|a-nick v8|a-bumms3 v5") + F.farn(26, 322, 0.9) + F.farn(120, 326, 0.72) + g(huhn({ x: 294, y: 142, s: 0.4, klFluegel: "||a-fluegel" }), "", "a-zappel|a-kitzelt|a-henhupf");
          return h;
        } },
      // 11: Der Rücken juckt. Solange noch keiner kratzt, sitzt dort das Huhn
      { de: ["Sein Rü-cken juckt.", "Die Ar-me sind zu kurz!", "Mamp-fi holt die Ga-bel.", "KRATZ! KRATZ! KRATZ!", "Jetzt heißt er Krat-zi."],
        en: ["His back itch-es.", "His arms are too short!", "Mamp-fi gets his fork.", "SCRITCH! SCRITCH!", "Now his name is Itch-y."],
        ko: ["등이 근질근질해요.", "팔이 너무 짧아요!", "맘피가 포크를 가져와요.", "*벅벅! *벅벅! *벅벅!", "이제부터 이름은 근질이예요."], ton: "greifen|kratzen|beinzuck",
        bild: function () {
          var h = F.regenwald(224, { saat: 13, baeume: [[24, 42]] }), dann = function (was) { return weg(was, 1, "d4"); }, staunt = an(1, mit(GROSS, { blick: [3, -8] }), "d4");
          h += g(l("M96 262 v18 M80 258 v14 M112 258 v14", "#8a7a63", 4.5), "", "||a-funkel") + F.trex({ x: 206, y: 298, s: 0.98, kopf: { mund: "zunge", augen: "froh", klZunge: "|a-wedelzunge|a-wedelzunge", mienen: [an(1, { mund: "zu", augen: "gross", blick: [9, -5], brauen: "sorge" }, "d4")] }, bein: "stampf", arm: "hoch", kopfXY: [-90, -188], klArm: ["a-greift||", "a-greift v2||"], klKopf: "a-umschau|a-wohlig|a-wohlig", klBein: "a-trippelt||a-beinzuckt", klSchwanz: "a-schwanzwiegt|a-schwanzwiegt|a-wedelt" });
          h += dann(g(M({ x: 256, y: 146, s: 0.6, dreh: 6, augen: "froh", mund: "auf", armL: [20, 170], armR: [66, 176], armLvorn: true, armRvorn: true, schatten: false }) + F.essgabel(208, 88, 158, 1.02), "", "|a-kratzt|a-kratzt") + g(l("M172 158 q-8 8 -2 18 M188 166 q-7 8 -1 17 M204 172 q-6 8 0 16", "#fff", 5), "", "|a-funkel|a-funkel")) +
            nur(g(l("M196 128 q8 -6 4 -14 M214 122 q9 -5 6 -14 M286 120 q9 5 6 14 M302 132 q9 5 5 14", "#fff", 5), "", "a-funkel||"), 1, "d4") + nur(henne({ x: 252, y: 146, s: 0.5 }), 1, "d4");
          h += dann(ziel(huhn({ x: 352, y: 116, s: 0.62, dreh: -14, schnabel: "auf", klFluegel: "|a-fluegel|a-fluegel" }), -96, 30, "|a-auffliegt|a-schwebt") + federchen([[306, 60, -20], [330, 134, 30], [388, 146, 70], [300, 100, -60]], "|a-segelt%|") + F.striche(352, 76, 52, 66, 4, 200, 250, "#fff", 5, "|a-blitz|"));
          h += g(X("dampfi", { x: 330, y: 314, s: 0.5, augen: "froh", mund: "auf", armL: [8, 84], armR: [192, 84], mienen: [staunt] }), "", "a-guck|a-lach|a-huepf") + g(X("stampfi", { x: 40, y: 316, s: 0.52, augen: "froh", mund: "auf", armL: [6, 90], armR: [194, 90], mienen: [staunt] }), "", "a-guck|a-lach v1|a-huepf2");
          return h;
        } },
      // 12: Das Nest. Beim ersten Antippen sind die Eier noch zu, beim zweiten springen sie auf, eines nach dem anderen
      { de: ["Krat-zi zeigt sein Nest.", "Da schläft Schla-fi!", "KNACK! KNACK! KNACK!", "Drei Ba-bys mit Fe-dern!", "Schla-fi hat ge-brü-tet!"],
        en: ["Itch-y shows his nest.", "Snooz-y sleeps in it!", "CRACK! CRACK! CRACK!", "Three fea-ther-y ba-bies!", "Snooz-y kept them warm!"],
        ko: ["여기가 근질이 둥지예요.", "어, 쿨쿨이가 자요!", "*빠직! *빠직! *빠직!", "깃털 달린 아기가 셋!", "쿨쿨이가 알을 품었어요!"], ton: "nestschnarch|dreiknack|babyhupf", voll: true,
        bild: function () {
          var h = F.regenwald(196, { saat: 15, baeume: [[18, 40]] }) + F.farn(20, 222, 0.9), nest = function (was) { return gelenk(was, 212, 300, "a-nestwackelt||"); };
          var ei = function (x, y, s, w, i) { return nur(gelenk(F.dinoei(x, y, s, w), x, y, "a-eiwackelt" + ["", " v2", " v5"][i] + "||"), 1, "d4") + '<g opacity="0" class="a-ruhe" data-takt="|a-eiplatzt n' + (i + 1) + '|">' + F.dinoei(x, y, s, w, true) + "</g>" + nur(setze(p("M-24 -14 L-16 -8 L-8 -14 L0 -8 L8 -14 L16 -8 L24 -14 C25 0 13 6 0 6 C-13 6 -25 0 -24 -14 Z", "#e9f2dc", rand("#a9bd8a", 2.2)) + k(-10, -2, 2.6, "#a9bd8a") + k(9, -1, 3, "#a9bd8a"), { x: x, y: y - 4 * s, s: s }, 0, 0), 2, "z" + (i + 1)); };
          var baby = function (o, dx, dy, i) { return weg(ziel(F.dinobaby(o), dx, dy, "|a-schluepft n" + (i + 1) + "|a-bauchhupf" + ["", " v2", " v1"][i]), 1, "d4"); };
          h += g(F.schlauch([[430, 260], [420, 190], [410, 130], [362, 92]], 170, 96, "#e39a4c", rand("#b8702c", 4)) + F.trexkopf({ x: 300, y: 92, s: 1.12, mund: "gurr", augen: "herz", mienen: [an(2, { mund: "gurr", augen: "gross", blick: [-5, 9], brauen: "hoch" }, "d2")] }), "", "a-nick|a-guck|a-nick") + F.herz(196, 34, 0.9, "a-huepf||a-huepf") + F.herz(222, 62, 0.6, "a-huepf2||a-huepf2", "#ff9ec4");
          h += g(M({ x: 60, y: 238, s: 0.62, augen: "stern", mund: "auf", armL: [6, 84], armR: [194, 84], mienen: [an(1, { augen: "gross", brauen: "hoch", mund: "pust", blick: [8, 5] }, "d4"), an(2, mit(GROSS, { blick: [5, 8] }), "d2")] }), "", "a-guck|a-schnauf|a-lach") + g(X("dampfi", { x: 136, y: 226, s: 0.48, augen: "froh", mund: "auf", armR: [194, 90], mienen: [an(1, { augen: "auf", mund: "klein", blick: [7, 6] }, "d4"), an(2, mit(GROSS, { blick: [-2, 9] }), "d2")] }), "", "a-nick|a-schnauf v2|a-huepf");
          h += nest(F.nest(212, 268, 330, "hinten")) + nest(ei(104, 292, 0.66, -8, 0) + ei(146, 300, 0.7, 7, 1)) + nest(g(X("schlafi", { x: 316, y: 262, s: 0.9, dreh: -86, schatten: false, armL: null, armR: null }), "", "a-schnarch|a-atmen|a-bauchdelle")) + nur(F.zzz(186, 192, 0.8, "a-steigt3 v3||"), 1, "d4");
          h += baby({ x: 236, y: 204, s: 0.94, augen: "froh" }, -132, 84, 0) + baby({ x: 292, y: 212, s: 0.94, blick: -2 }, -146, 84, 1) + ei(340, 276, 0.7, 4, 2) + baby({ x: 340, y: 272, s: 0.94, mund: "auf", schale: true }, 0, 0, 2) + nest(F.nest(212, 268, 330, "vorn")) + weg(p("M196 300 l12 -8 l10 6 l-4 9 l-14 2 Z", "#e9f2dc", rand("#a9bd8a", 2.2)), 1, "d4") +
            g(huhn({ x: 384, y: 304, s: 0.46, spiegel: true, auge: "froh", klFluegel: "||a-fluegel" }), "", "a-nick|a-huepf v8|a-huepf");
          return h;
        } },
      // 13: Heim. Kratzi winkt, so weit die Arme reichen
      { de: ["Al-le müs-sen heim.", "Das Tal bleibt ge-heim!", "Mamp-fi hält den Fin-ger", "vor den Mund.", "Du sagst nichts? Gut."],
        en: ["Time to go home.", "The val-ley is a se-cret!", "Mamp-fi puts a fin-ger", "to his lips.", "You won’t tell? Good."],
        ko: ["이제 집에 가야 해요.", "골짜기는 비밀이에요!", "맘피가 속삭여요. “쉿!”", "아무한테도 말 안 할 거죠?", "좋아요."], ton: "winken|bergdunkel|psstzwinker",
        bild: function () {
          var h = F.grund("#1f2a52", "#4a5a86") + F.sterne([[40, 34, 5], [92, 70, 2], [140, 24, 2.4], [300, 26, 2.4], [352, 52, 5], [384, 18, 2], [20, 92, 2]], "|a-funkel|"), tal = "M118 170 C112 128 140 92 200 92 C262 92 290 128 284 170 C260 180 142 180 118 170 Z", o = { x: 146, y: 312, s: 0.76 };
          h += g(p("M-90 330 V214 C30 200 44 150 76 120 C104 94 128 50 168 40 C206 28 248 34 270 58 C304 88 316 128 344 150 C372 176 384 206 410 216 V330 Z", "#2c4048", rand("#22333a", 4)) + p(tal, "#22333a", rand("#22333a", 8)) + F.ausschnitt(tal, F.grund("#ffe9a8", "#f7b46a") + F.palme(262, 176, 0.36, 10) + F.langhals({ x: 172, y: 176, s: 0.2, spiegel: true, kopf: { augen: "froh" }, klHals: "a-halsnick||" }) +
            F.trex({ x: 226, y: 174, s: 0.24, arm: "hoch", kopf: { mund: "gurr", augen: "froh" }, schatten: false, klArm: ["a-winkarm||", "a-winkarm v1||"], kl: "a-lach||" }) + F.dinobaby({ x: 250, y: 178, s: 0.3, kl: "a-huepf||" }) + F.dinobaby({ x: 268, y: 178, s: 0.3, kl: "a-huepf2||" }) + F.dinobaby({ x: 192, y: 178, s: 0.3, kl: "a-huepf v2||" })) + nur(p(tal, "#263a42", rand("#263a42", 9)), 2, "d3 v3") + weg(F.schein(200, 140, 110, "#ffe9a8", 0.35), 2, "d3 v3"), "translate(60 -14)");
          h += p("M0 232 Q100 216 200 232 T400 232 V330 H0 Z", "#2f4a3c") + F.urbaum(18, 250, 40, "#2b2a30", "#201f26") + F.urbaum(388, 250, 44, "#2b2a30", "#201f26");
          h += g(X("stampfi", { x: 286, y: 302, s: 0.6, augen: "froh", mund: "lach", mienen: [an(2, { augen: "auf", blick: [2, -8], mund: "lach" })] }) + X("schlafi", { x: 316, y: 200, s: 0.34, dreh: -84, schatten: false, armL: null, armR: null }), "", "a-wackel|a-atmen|a-nick") + g(X("dampfi", { x: 46, y: 298, s: 0.52, augen: "zwinker", mund: "lach", mienen: [an(1, FROH), an(2, { augen: "gross", blick: [8, -8], mund: "o" }), an(3, { augen: "auf", mund: "lach" }, "takt")] }), "", "a-huepf|a-guck|a-nick v5");
          h += weg(g(M(mit(o, { augen: "zwinker", mund: "pust", armR: [116, 134], armRvorn: true, biegR: [26, 16], armL: [22, 150], mienen: [an(2, { augen: "auf", blick: [8, -7], mund: "pust" }), an(3, { augen: "auf", mund: "pust" }, "takt")] })), "", "|a-guck|a-verrat"), 1, "d4") + nur(g(M(mit(o, { augen: "froh", mund: "auf", armL: [22, 150], armR: null, hinten: arm("mampfi", 1, [196, 60], { kl: "a-winkt||" }) })), "", "a-wackel||"), 1, "d4") +
            g(weg(huhn({ x: 366, y: 308, s: 0.4, spiegel: true }), 3, "takt") + nur(henne({ x: 366, y: 308, s: 0.4, spiegel: true, auge: "zu" }), 3, "takt"), "", "a-huepf v3|a-guck|a-nick") + F.farn(30, 326, 0.7, "#3f6a4a", "#2f5a3c");
          return h;
        } },
      // 14: Das Huhn. Die Gedankenblase kommt erst, wenn Mampfi draufkommt; darin macht der T-Rex dasselbe wie das Huhn
      { de: ["Da-heim steht das Huhn.", "Es hat drei Ze-hen.", "Es hat Fe-dern.", "Mamp-fi ruft: „Ein Di-no!“", "Das Huhn sagt: „GACK?“"],
        en: ["Back home is the hen.", "She has three toes.", "She has fea-thers.", "Mamp-fi shouts, “A di-no!”", "The hen says, “CLUCK?”"],
        ko: ["집에 꼬꼬가 있어요.", "발가락이 세 개예요.", "깃털도 있어요.", "맘피가 외쳐요. “공룡이다!”", "꼬꼬가 말해요. “*꼬꼬댁?”"], ton: "fusshoch|plustern|dinogack",
        bild: function () {
          var h = F.himmel() + F.sonne(46, 44, 22) + F.wolke(150, 36, 0.8) + F.huegel(80, 232, 190, 70, "#c3e99f") + F.huegel(330, 236, 180, 76, "#b5e08f") + F.wiese(214, "#a9dc7c"), i, wolle = "", kamm = "";
          for (i = 0; i < 9; i++) h += r(i * 50 - 14, 176, 14, 56, 4, "#fff", rand("#cfd9e2", 2)); h += r(-10, 190, 420, 9, 3, "#fff", rand("#cfd9e2", 2)) + r(-10, 212, 420, 9, 3, "#fff", rand("#cfd9e2", 2));
          h += p("M0 300 C100 262 280 262 400 292 V330 H0 Z", "#e6cfa0") + [[156, 306, -58], [190, 292, -62], [226, 302, -66]].map(function (q, j) { return g(F.fussspur(q[0], q[1], 0.13, { dreh: q[2] + 140, flach: 0.8, rand: "#b89b68", innen: "#b89b68" }), "", "a-pop " + ["v3", "v8", "v12"][j] + "||"); }).join("");
          // der gehobene Fuß: So sieht man alle drei Zehen
          var fuss = gelenk(l("M88 114 L107 108 L104 95", "#d97f1c", 7) + l("M104 95 L91 82 M104 95 V76 M104 95 L117 82", "#f0962e", 7), 90, 112, "a-zeigt||a-zeigt");
          [[161, 44, -4], [152, 46, -10], [143, 48, -15], [134, 51, -20], [125, 54, -24], [116, 58, -26], [107, 59, -26], [98, 57, -28], [89, 52, -32]].forEach(function (q, j) { kamm += g(p("M0 0 C-7 -8 -6 -22 0 -30 C6 -22 7 -8 0 0 Z", j % 2 ? "#2fa39c" : "#1f7f79"), "translate(" + q[0] + " " + q[1] + ") rotate(" + q[2] + ") scale(.62)"); });
          for (i = 0; i < 20; i++) { var w = i * Math.PI / 10; wolle += k(284 + Math.cos(w) * 76, 226 + Math.sin(w) * 56, 17, "#fffaf0", rand("#e6d6b8", 3)); }
          h += weg(g(F.gedanke(150, 66, 196, 124, 112, 156, g(nur(kamm, 3, "d1 w7") + F.trex({ x: 152, y: 108, s: 0.36, spiegel: true, kopf: { mund: "zu", mienen: [an(3, { mund: "gurr", augen: "froh" }, "d1 w7")] }, schatten: false, klBein: "||a-fuss3" }), "", "||a-plust3")), "", "||a-denkblase"), [1, 2], "d4");
          h += g(X("mampfi", { x: 74, y: 304, s: 0.8, augen: "stern", mund: "auf", armL: [8, 92], armR: [198, 92], mienen: [an(1, mit(GROSS, { blick: [9, 8] })), an(2, mit(GROSS, { blick: [9, 0] })), an(3, { augen: "auf", brauen: "hoch", mund: "schief", blick: [8, -6] }, "d0")] }), "", "a-guck|a-schreck v3|a-huepf v5");
          var H = { x: 288, y: 300, s: 1.36, klBein: "a-weg fuss||a-weg gleich", klFluegel: "|a-fluegel v3|", vorne: nur(fuss, 1, "fuss") + nur(fuss, 3, "gleich") };
          h += nur(g(wolle, "", "|a-wuschel|"), 2, "d3") + g(weg(huhn(H), 3, "d1 w9") + nur(henne(mit(H, { schnabel: "auf" })), 3, "d1 w9"), "", "a-schaukelt|a-plustert|a-plust3") + nur(federchen([[206, 150, -30], [366, 134, 40], [230, 98, 70], [356, 210, 100], [196, 214, -70], [330, 92, 10]], "|a-segelt%|"), 2, "d3") + nur(F.t(372, 122, "?", 46, "#e5484d"), 3, "d1 w9");
          h += g(X("dampfi", { x: 376, y: 262, s: 0.42, augen: "gross", blick: [-5, 2], mund: "o" }), "", "a-guck|a-schreck v3|a-huepf v8") + g(F.ei({ x: 356, y: 308, s: 0.6 }).replace(/#ffcf3d/g, "#fffaf0").replace(/#e0a91f/g, "#d8c8a8").replace(/#fff3bf/g, "#fff"), "", "|a-wackel|a-wackel v8");
          return h;
        } }
    ],
    raetsel: [
      { seite: 1, de: ["Was ist die Wan-ne?", "ei-ne Fuß-spur", "ein Boot", "ein Tel-ler"], en: ["What is the tub?", "a foot-print", "a boat", "a plate"], ko: ["욕조는 사실 뭐예요?", "발자국", "배", "접시"] },
      { seite: 8, de: ["Wie macht der T=Rex?", "Gurr!", "Muh!", "Wuff!"], en: ["What does the T=Rex say?", "Coo!", "Moo!", "Woof!"], ko: ["티라노는 어떻게 울어요?", "구구!", "음매!", "멍멍!"] },
      { seite: 10, de: ["Wer hat ge-brü-tet?", "Schla-fi", "Stamp-fi", "Damp-fi"], en: ["Who kept the eggs warm?", "Snooz-y", "Stomp-y", "Puff-y"], ko: ["누가 알을 품었어요?", "쿨쿨이", "쿵쿵이", "모락이"] }
    ],
    malen: { de: "Wer wohnt noch im Tal? Mal es!", en: "Who else lives in the val-ley? Draw it!", ko: "골짜기에 누가 또 살까요? 그려 봐요!" }
  });
})(FIGUREN);
