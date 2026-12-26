// uranus.js — Buch „Mampfi am Uranus“ (Weltraum, Teil 7). Aufbau eines Buchs: siehe buch.js.
// Jedes Bild hat drei Bewegungen, eine je Antippen, in der Reihenfolge des Textes; dazu drei Geräusche. Müffi, Mief, Flickenmond, Riesenrad, Wecker und Ei stehen in uranusland.js.
// Auf Seite 3 läuft die Musik der Sternenkarte, auf Seite 6 ein Walzer wie auf dem Jahrmarkt (musik.js, „riesenrad“). Der Mief und das Riesenrad bewegen sich von selbst.
//
// Was davon stimmt und was erfunden ist (Stand Dezember 2026):
//   Seite 4   In den Wolken des Uranus ist Schwefelwasserstoff, das Gas, nach dem faule Eier riechen (Teleskop Gemini, 2018). Bis in eine Rakete kommt der Geruch nicht: Im Weltall ist nichts, was ihn trägt.
//   Seite 5   Der Uranus liegt auf der Seite (98 Grad gekippt) und rollt um die Sonne wie ein Ball. Vielleicht hat ihn vor langer Zeit ein Brocken umgeworfen, der ungefähr so groß war wie die Erde (NASA).
//   Seite 6   Seine Ringe (13) und seine Monde (mindestens 28) sind mitgekippt. Deshalb fahren die Monde nicht rundherum wie ein Ringelspiel, sondern hinauf und hinunter wie ein Riesenrad.
//   Seite 7   Der Mond heißt Miranda und schaut wirklich aus wie aus Flicken zusammengenäht. Weil alles auf der Seite liegt, scheint an einem Pol 42 Jahre lang die Sonne, dann ist 42 Jahre lang Nacht.
//             Im Buch steht rund „vierzig“, das liest sich leichter.
//   Seite 11  Auf Miranda steht die höchste Klippe, die man im Sonnensystem kennt, Verona Rupes. Sie ist vielleicht 20 Kilometer hoch, ältere Schätzungen sagen 5 bis 10.
//   Seite 12  Miranda ist so klein, dass sie kaum zieht: Mampfi wiegt dort so viel wie auf der Erde ein Apfel. Ein Sturz von der Klippe dauert rund zwölf Minuten.
//             Alle fallen gleich schnell, nur Müffi überholt sie: Er pupst nach oben, und das schiebt ihn nach unten. So fliegt auch eine Rakete (Rückstoß).
//   Seite 13  Schnell wird man dabei trotzdem, unten rund 200 Kilometer in der Stunde. Mit einem Luftkissen könnte man das überleben, schreibt die NASA. Auf der Erde geht das nicht: Hier fällt man viel schneller.
//   Seite 14  Kaltes riecht schwächer, weil weniger davon in die Luft kommt. Deshalb riecht man kalten Käse kaum und warmen sofort.
//
// Der Bogen zu den anderen Teilen: „Das war ich nicht!“ sagt Mampfi seit dem Mars. Am Saturn hat er das erste Mal etwas zugegeben; hier gibt er etwas zu, das er gar nicht war (Seite 3), und am Schluss war er es wirklich.
// In Teil 2 hat der Uranus mit Schlafmütze geschlafen, darum gefällt es Schlafi hier. Der Eiswürfel im Glas ist seit dem Mars dabei; an Bord sind Mampfi, Dampfi, Schlafi, Wirbli und der Würfel. Müffi bleibt an Bord.
// Zum Entdecken: ein Ei (Klasse ei). Auf jeder Seite hat es einen Sprung mehr, auf Seite 14 schlüpft ein Küken.

(function (F) {
  "use strict";
  var e = F.e, k = F.k, r = F.r, p = F.p, l = F.l, g = F.g, n = F.n, nur = F.nur, weg = F.weg, statt = F.statt, ziel = F.ziel, rand = F.rand, X = F.monster, T = F.TINTE;
  var mit = F.mit, helm = F.siebmampfi, W = F.wuerfel, WI = F.wirbli, MU = F.mueffi, EI = F.sprungei, dunst = F.schwaden;

  // ---------- Bausteine für dieses Buch ----------
  function glas(x, y, s, o, kl) { return g(F.saftglas(x, y, s, W(-2, 6, 0.98, mit({ augen: "gross", mund: "auf", arme: true, blick: [2, -8] }, o)), false, true), "", kl); }
  function gabel(x, y, dreh, s) { return g(l("M0 34 V-26", "#aab6c2", 7) + l("M-9 -48 V-32 Q-9 -24 0 -24 Q9 -24 9 -32 V-48 M0 -48 V-26", "#aab6c2", 5), "translate(" + x + " " + y + ") rotate(" + dreh + ") scale(" + (s || 1) + ")"); }
  function an(zug, was, wie) { return [zug, was, wie || "d3"]; }                 // ein Gesicht für ein einzelnes Mal Antippen
  function schlafiPult(kl) { return g(X("schlafi", { x: 374, y: 172, s: 0.38, dreh: -64, schatten: false }), "", kl || "i-atmen"); }
  // Kleine Wolke mit Beinen: So schauen die anderen aus, die vor Müffi davonlaufen. Mitte (x, y)
  function woelkchen(x, y, s, kl) { return F.setze(l("M-9 14 l-9 9 M7 14 l11 5", "#7f9fc9", 4) + k(-13, 3, 11, "#b9d3ee") + k(12, 4, 11, "#b9d3ee") + k(0, -5, 14, "#b9d3ee") + e(0, 7, 21, 8, "#b9d3ee") + k(0, -6, 4.4, "#fff") + k(9, -5, 4.4, "#fff") + k(1.6, -6, 1.8, T) + k(10.6, -5, 1.8, T) + e(6, 5, 2.8, 3.6, "#7a1f3d"), { x: x, y: y, s: s, kl: kl }, 0, 0); }
  // Grün im Gesicht, in den Koordinaten einer Figur: für ein einzelnes Mal Antippen
  function gruen(zug, x, y, a, b) { return nur(e(x, y, a, b, "#7fc241", 'opacity=".42"'), zug, "d3"); }

  // Der Flickenmond: Umriss und helle Kante
  var LAND = "M-10 208 Q90 178 210 196 T410 184 V330 H-10 Z", KANTE = "M-10 208 Q90 178 210 196 T410 184";
  function flickenmond(o) { return F.flickenland(LAND, 9, mit({ y: 172, rand: KANTE }, o)); }

  BUECHER.push({
    id: "uranus", teil: 7, ort: "uranus", farbe: "#c3ecd4", farbe2: "#2f7a5c",
    titel: { de: ["Mamp-fi", "am U-ra-nus"], en: ["Mamp-fi", "on U-ra-nus"], ko: ["천왕성에 간", "맘피"] },
    bild: function () {
      return F.uhimmel(12, [[200, 116, 90]]) + F.planet("uranus", 204, 112, 72, { dreh: 82 }) + F.schwaden([[62, 13, 0.3], [112, 16, 0.4], [160, 14, 0.32]]) +
        g(helm({ x: 112, y: 314, s: 0.92, augen: "herz", mund: "zunge", armL: [8, 92], armR: [190, 118], schatten: false }), "", "a-schaukeln") + g(MU({ x: 284, y: 312, s: 0.9, augen: "froh", mund: "gross", armL: [-4, 110], armR: [202, 88] }), "", "a-lach") + F.herz(196, 128, 0.8, "a-huepf") + EI(356, 296, 0.8, 0, { dreh: 14, kl: "a-wackel" });
    },
    woerter: [
      ["Ei", "egg", "달걀", function () { return e(60, 104, 34, 7, "#e6dcc6") + p("M36 78 H84 L76 104 Q60 110 44 104 Z", "#5b8def") + p("M36 78 H84 L82 86 H38 Z", "#8fb2f5") + p("M60 12 C82 12 96 46 96 66 C96 78 84 84 60 84 C36 84 24 78 24 66 C24 46 38 12 60 12 Z", "#fff7e2", rand("#d9c7a0", 3)) + e(45, 40, 8, 13, "#ffffff", 'transform="rotate(20 45 40)"') + l("M32 78 Q60 92 88 78", "#8fb2f5", 7); }],
      ["Rie-sen-rad", "Fer-ris wheel", "대관람차", function () {
        var h = l("M60 58 L34 112 M60 58 L86 112 M44 92 H76", "#e5484d", 6), i, w, x, y, f = ["#ffcf3d", "#5b8def", "#3fa36b", "#ff8fc4", "#ffb347", "#8668d8"], sp = "";
        for (i = 0; i < 6; i++) { w = (i * 60 - 90) * Math.PI / 180; sp += "M60 58 L" + n(60 + Math.cos(w) * 42) + " " + n(58 + Math.sin(w) * 42) + " "; }
        h += l(sp, "#b9c8d8", 3) + k(60, 58, 42, "none", rand("#8fa3b8", 5)) + k(60, 58, 7, "#e5484d");
        for (i = 0; i < 6; i++) { w = (i * 60 - 90) * Math.PI / 180; x = n(60 + Math.cos(w) * 42); y = n(58 + Math.sin(w) * 42); h += p("M" + (+x - 11) + " " + (+y + 1) + " h22 l-3 12 h-16 Z", f[i]) + k(x, y, 3.4, "#6b7f93"); }
        return h; }],
      ["Nacht", "night", "밤", function () { return r(5, 5, 110, 110, 16, "#1b2459") + '<mask id="nachtw">' + r(0, 0, 120, 120, 0, "#fff") + k(76, 44, 27, "#000") + "</mask>" + '<g mask="url(#nachtw)">' + k(58, 54, 32, "#ffe08a") + "</g>" + F.sterne([[26, 26, 2], [92, 30, 5], [100, 74, 2.4], [84, 62, 2], [30, 98, 5], [70, 102, 2.2]]); }],
      ["Wol-ke", "cloud", "구름", function () { return [[34, 74, 22], [60, 82, 20], [88, 74, 20], [48, 50, 22], [76, 52, 23]].map(function (q) { return k(q[0], q[1] + 4, q[2], "#b9d3ee"); }).join("") + [[34, 72, 22], [60, 80, 20], [88, 72, 20], [48, 48, 22], [76, 50, 23]].map(function (q) { return k(q[0], q[1], q[2], "#eaf4fd"); }).join("") + k(44, 42, 10, "#ffffff"); }],
      ["Brot", "sand-wich", "샌드위치", function () { return F.jausenbrot(60, 66, 1.6, -8, 0); }],
      ["Pols-ter", "pil-low", "베개", function () { return p("M14 34 Q10 24 22 26 Q60 34 98 26 Q110 24 106 34 Q98 60 106 88 Q110 98 98 96 Q60 88 22 96 Q10 98 14 88 Q22 60 14 34 Z", "#dfe8ff", rand("#8fa7e0", 4)) + l("M26 38 Q60 44 94 38 M26 84 Q60 78 94 84", "#ffffff", 4) + F.stern(60, 61, 13, 5.6, 5, "#8fa7e0") + k(32, 60, 3.4, "#8fa7e0") + k(88, 60, 3.4, "#8fa7e0"); }]
    ],
    seiten: [
      // 3: Es stinkt
      { de: ["In der Ra-ke-te stinkt es!", "Al-le schau-en Mamp-fi an.", "Er denkt nach.", "„Das war ich!“", "A-ber es stinkt wei-ter."],
        en: ["It stinks in the rock-et!", "They all look at Mamp-fi.", "He thinks hard.", "“It was me!”", "But it still stinks."],
        ko: ["로켓에서 고약한 냄새가 나요!", "모두 맘피를 쳐다봐요.", "맘피가 곰곰이 생각해요.", "“내가 그랬어!”", "그래도 냄새가 계속 나요."], ton: "mief|denkpause|zugegeben", musik: "karte",
        bild: function () {
          var ort = { x: 190, y: 318, s: 0.86, schatten: false }, M = function (o) { return helm(mit(ort, o)); };
          return F.zentrale({ fenster: F.weltall() + F.sternenfeld(110, 5), fensterR: 40, fensterY: 60, schlafi: schlafiPult() }) + dunst([[128, 15, 0.34], [172, 18, 0.4], [216, 16, 0.34], [256, 12, 0.26]], "a-wabert||a-wabert v12") + EI(258, 238, 0.62, 0, { dreh: 12, kl: "a-wackel||" }) +
            g(X("dampfi", { x: 74, y: 318, s: 0.66, augen: "halb", brauen: "boese", mund: "strich", blick: [7, 0], armL: [34, 176], armR: [166, 176], schatten: false, mienen: [an(1, { augen: "kneif", brauen: "sorge", mund: "schief" })] }), "", "a-nein|a-ruck|a-nein v12") +
            g(WI({ x: 338, y: 320, s: 0.58, augen: "halb", mund: "strich", blick: [-7, 0], mienen: [an(1, { augen: "kneif", mund: "schief" })] }), "", "a-nein|a-ruck|a-nein v12") + glas(278, 316, 0.46, { augen: "halb", mund: "klein", blick: [-9, 0] }, "a-zitter|a-wackel|a-wackel v12") +
            g(weg(weg(M({ augen: "froh", mund: "gross", armL: [6, 42], armR: [116, 170], biegR: [26, 14], armRvorn: true }), 1, "d3"), 2, "d4") + nur(M({ augen: "gross", brauen: "hoch", mund: "o", blick: [6, -4] }), 1, "d3") + nur(M({ augen: "auf", brauen: "hoch", mund: "schief", blick: [-6, -8], armR: [116, 138], biegR: [36, 14], armRvorn: true }), 2, "d4"), "", "a-guck|a-wackel|a-huepf") +
            nur(F.gedanke(130, 62, 168, 98, 178, 116, g(e(84, 80, 31, 8, "#d5dee8") + e(84, 78, 31, 8, "#ffffff") + F.nudelhaufen(84, 69, 0.62), "", "|a-pop|") + g(F.io(131, 50, 19), "", "|a-pop v8|") + g(F.saturn(180, 66, 13, -13), "", "|a-pop w6|")), 2, "d4");
        } },
      // 4: der Planet stinkt
      { de: ["Da ist der U-ra-nus!", "Er stinkt", "nach fau-len Ei-ern.", "Al-len wird schlecht.", "Mamp-fi ruft: „Früh-stück!“"],
        en: ["There is U-ra-nus!", "It smells", "of rot-ten eggs.", "They all feel sick.", "Mamp-fi cries, “Break-fast!”"],
        ko: ["저기 천왕성이 있어요!", "썩은 달걀 냄새가 나요.", "모두 속이 울렁거려요.", "맘피가 외쳐요.", "“아침밥이다!”"], ton: "stinkstern|uebel|fruehstueck",
        bild: function () {
          return F.uhimmel(21, [[290, 116, 110]]) + F.planet("uranus", 292, 112, 88, { dreh: 82, kl: "a-naeher||" }) + weg(dunst([[60, 13, 0.32], [106, 17, 0.42], [150, 15, 0.36], [196, 12, 0.26]], "|a-wabert|", 40), 1, "d2") +
            F.mief(228, 44, 1, "a-qualmt||") + F.mief(354, 70, 1.1, "a-qualmt v2||") + F.mief(172, 130, 0.8, "a-qualmt v3||") + EI(382, 214, 0.6, 1, { dreh: -14, kl: "||a-huepf" }) +
            g(helm({ x: 86, y: 312, s: 0.84, augen: "herz", mund: "zunge", armL: [4, 84], armR: [190, 82], handR: gabel(192, 86, 14, 1.15), schatten: false, mienen: [an(1, { augen: "gross", brauen: "hoch", mund: "o", blick: [8, -6] }), an(2, { augen: "auf", mund: "lach", blick: [-6, 2] })] }), "", "a-guck|a-schnauf|a-huepf") +
            g(X("dampfi", { x: 222, y: 316, s: 0.62, augen: "kneif", brauen: "sorge", mund: "schief", armL: [66, 146], armLvorn: true, armR: [134, 146], armRvorn: true, schatten: false, kleid: gruen(2, 100, 118, 72, 56), mienen: [an(1, { augen: "gross", mund: "auf", blick: [5, -7] })] }), "", "a-schnauf|a-schwindel|") +
            glas(290, 314, 0.44, { augen: "kneif", mund: "o" }, "a-zitter|a-wackel|") + g(WI({ x: 348, y: 318, s: 0.54, augen: "wirr", mund: "schief", kleid: gruen(2, 100, 108, 62, 44), mienen: [an(1, { augen: "gross", mund: "auf", blick: [-3, -8] })] }), "", "a-schnauf|a-schwindel v2|");
        } },
      // 5: Er liegt auf der Seite
      { de: ["Der U-ra-nus liegt", "auf der Sei-te!", "Wer hat ihn um-ge-wor-fen?", "Al-le schau-en Mamp-fi an.", "„Das war ich nicht!“"],
        en: ["U-ra-nus lies on its side!", "Who knocked it o-ver?", "They all look at Mamp-fi.", "“It was not me!”"],
        ko: ["천왕성이 옆으로 누워 있어요!", "누가 넘어뜨렸을까요?", "모두 맘피를 쳐다봐요.", "“나 아니야!”"], ton: "kegel|umwurf|hae",
        bild: function () {
          var id = F.id("c");
          return F.uhimmel(33, [[214, 124, 84]]) + F.planet("uranus", 206, 132, 60, { dreh: 82, kl: "a-rollball||" }) +
            weg(F.gedanke(322, 66, 124, 90, 256, 214, F.planet("uranus", 298, 74, 23, { dreh: 82, kl: "|a-umkipp|" }) + '<clipPath id="' + id + '">' + e(322, 66, 61, 43, "#000") + '</clipPath><g clip-path="url(#' + id + ')">' + ziel(l("M372 28 L352 42 M380 40 L360 53", "#c9b8a8", 4) + F.stein(343, 62, 0.36, "#8b6455", "#b98a74"), 52, -36, "|a-einschlag|") + "</g>" + g(F.stern(322, 60, 18, 8, 9, "#ffcf3d", rand("#f0842c", 3)), "", "|a-pop v8|")), 1, "d3") +
            g(helm({ x: 84, y: 314, s: 0.84, augen: "gross", brauen: "hoch", mund: "o", armL: [-2, 78], armR: [202, 78], schatten: false, mienen: [an(1, { augen: "gross", mund: "auf", blick: [8, -8] }), an(2, { augen: "auf", brauen: "sorge", mund: "schief", blick: [9, 0] })] }), "", "a-guck|a-zitter v12|a-nein") +
            g(X("dampfi", { x: 220, y: 316, s: 0.62, augen: "halb", brauen: "boese", mund: "strich", blick: [-7, 0], armL: [34, 176], armR: [166, 176], schatten: false, mienen: [an(1, { augen: "gross", mund: "o", blick: [-2, -8] })] }), "", "a-guck|a-ruck v12|") + glas(290, 314, 0.44, { augen: "halb", mund: "klein", blick: [-9, 0] }, "a-wackel|a-ruck v12|") +
            g(WI({ x: 348, y: 318, s: 0.54, augen: "halb", mund: "strich", blick: [-7, 0], mienen: [an(1, { augen: "gross", mund: "o", blick: [-5, -7] })] }), "", "a-guck|a-ruck v12|") + EI(22, 104, 0.6, 2, { dreh: 20, kl: "a-wackel||" });
        } },
      // 6: das Riesenrad
      { de: ["Sei-ne Rin-ge ste-hen.", "Sei-ne Mon-de fah-ren", "hin-auf und hin-un-ter.", "Das ist ein Rie-sen-rad!", "Al-le stei-gen ein."],
        en: ["Its rings stand up.", "Its moons go up", "and down a-gain.", "It is a Fer-ris wheel!", "All a-board!"],
        ko: ["고리가 똑바로 서 있어요.", "천왕성의 달들은", "오르락내리락해요.", "대관람차예요!", "모두 타요!"], ton: "aufrichten|radlauf|einsteigen", musik: "riesenrad",
        bild: function () {
          var fahrgast = { schatten: false, x: 0, y: 50 };
          return F.uhimmel(41, [[200, 146, 124]]) + nur(F.konfetti(3, 5), 3, "d3") + F.riesenrad(200, 148, 106, 42, [
            [helm(mit(fahrgast, { s: 0.35, augen: "stern", mund: "gross", armL: [-6, 60], armR: [206, 60] })), "#e5484d"],
            [X("dampfi", mit(fahrgast, { s: 0.33, augen: "froh", mund: "gross", armL: [0, 70], armR: [200, 70] })), "#e07a2b"],
            [glas(0, 50, 0.44, { augen: "froh", mund: "auf" }), "#3fa36b"],
            [X("schlafi", mit(fahrgast, { s: 0.32, mund: "o" })), "#8668d8"],
            [WI({ x: 0, y: 56, s: 0.32, augen: "wirr", mund: "gross" }), "#3f8fd0"],
            [EI(0, 27, 1, 3, { dreh: 8 }), "#e8a21f"]
          ], { klRing: "a-ringsteht||", klRad: "|a-radrunde|", klGondeln: "a-spaeter||", klWer: "||a-einsteig%" });
        } },
      // 7: der Mond aus Flicken
      { de: ["Die-ser Mond ist lus-tig.", "Er ist aus Fli-cken.", "Die Nacht dau-ert hier", "vier-zig Jah-re!", "Schla-fi ruft: „Ju-hu!“"],
        en: ["This moon is fun-ny.", "It is made of patch-es.", "The night here lasts", "for-ty years!", "Snooz-y shouts, “Yip-pee!”"],
        ko: ["이 달은 웃기게 생겼어요.", "알록달록 조각이불 같아요.", "밤이 사십 년이나 계속돼요!", "쿨쿨이가 외쳐요.", "“야호!”"], ton: "naehmaschine|jahrelang|juhu",
        bild: function () {
          return F.unacht(1, [[0, 0, 900]]) + g(g(sternrund(170, 51), "", "|a-sternkreis|"), "translate(200 40)") + k(336, 58, 38, "#12163c") + F.planet("uranus", 336, 58, 34, { dreh: 82 }) + flickenmond({ takt: "a-flick%||", klNaht: "a-spaeter||" }) +
            nur(nadel(), 1, "d3 naeht") + F.schlafbett(112, 220, { augen: "stern", mund: "auf", klSchlafi: "||a-huepf", mienen: [an(1, { augen: "auf", mund: "lach" }), an(2, { augen: "gross", mund: "o" })] }) +
            F.wecker(38, 280, 0.82, 40, "||a-wackel", "|a-zeiger|") + g(helm({ x: 344, y: 316, s: 0.56, augen: "gross", brauen: "hoch", mund: "o", blick: [-7, -2], schatten: false, mienen: [an(1, { augen: "gross", mund: "auf", blick: [-6, -6] })] }), "", "a-guck||a-schreck") + EI(262, 294, 0.62, 4, { dreh: -16, kl: "||a-huepf" });
        } },
      // 8: Müffi
      { de: ["Im Dun-keln weint je-mand.", "Das ist Müf-fi.", "Er ist ei-ne Wol-ke.", "„Al-le lau-fen weg!", "Ich stin-ke so.“"],
        en: ["Some-one cries in the dark.", "This is Whiff-y.", "He is a cloud.", "“They all run a-way!", "I stink so much.”"],
        ko: ["깜깜한 데서 누가 울어요.", "얘는 솔솔이예요.", "작은 구름이에요.", "“나한테서 냄새가 나서", "다들 도망가.”"], ton: "schluchzen|taschenlampe|alleweg",
        bild: function () {
          var augen = function (x, y, R, a, bl) { return F.auge(x - a, y, R, "gross", bl, -1) + F.auge(x + a, y, R, "gross", bl, 1); };
          var id = F.id("c"), finster = r(-10, -10, 420, 340, 0, "#05071c", 'opacity=".86"');
          return F.unacht(57) + F.flickenland("M-10 236 Q90 206 210 222 T410 206 V330 H-10 Z", 23, { y: 200, dunkel: 0.42, rand: "M-10 236 Q90 206 210 222 T410 206" }) + p("M168 224 L410 92 V306 Z", "#fff3b0", 'opacity=".2"') + p("M168 224 L410 128 V276 Z", "#fff3b0", 'opacity=".18"') + F.schein(296, 190, 104, "#fff3b0", 0.55) +
            g(MU({ x: 296, y: 268, s: 0.86, augen: "gross", brauen: "sorge", mund: "traurig", traenen: true, blick: [-4, 4], klMief: "||a-qualmt" }), "", "|a-schreck v5|a-schnauf") + F.tropfen(238, 262, 0.7, "", "|a-tropf|a-tropf") + F.tropfen(352, 270, 0.6, "", "|a-tropf|a-tropf v1") + F.flickenland("M196 330 Q250 246 340 262 T410 270 V330 Z", 15, { y: 240, sp: 7, ze: 3, dunkel: 0.3 }) +
            g(helm({ x: 76, y: 314, s: 0.8, augen: "gross", brauen: "hoch", mund: "o", blick: [7, -3], armL: [14, 150], armR: [192, 116], handR: F.taschenlampe(204, 104, 1.1, -12), schatten: false }), "", "|a-schnauf|a-guck") + EI(216, 306, 0.62, 5, { dreh: 18, kl: "|a-wackel|" }) +
            weg(F.gedanke(176, 62, 158, 88, 262, 124, '<clipPath id="' + id + '">' + e(176, 62, 74, 38, "#000") + '</clipPath><g clip-path="url(#' + id + ')">' + ziel(woelkchen(130, 66, 0.8), -90, 6, "||a-weglauf") + ziel(woelkchen(170, 48, 0.72), -120, -4, "||a-weglauf v1") + ziel(woelkchen(176, 78, 0.84), -130, 8, "||a-weglauf v2") + "</g>" + g(MU({ x: 224, y: 86, s: 0.2, augen: "gross", brauen: "sorge", mund: "traurig" }), "", "||a-schnauf v8")), [1, 2], "d3") +
            nur(finster + augen(296, 180, 17, 21, [-3, 4]) + augen(76, 228, 15, 18, [7, -3]) + F.tropfen(270, 208, 0.8, "", "a-tropf||") + F.tropfen(322, 208, 0.8, "", "a-tropf v2||"), 1, "d3") + nur(finster + augen(296, 180, 17, 21, [-3, 4]) + augen(76, 228, 15, 18, [7, -3]), 2, "d0");
        } },
      // 9: Er riecht wie ein Ei
      { de: ["Mamp-fi läuft nicht weg.", "„Du riechst wie ein Ei!“", "Müf-fi lacht. PUPS!", "Da lau-fen", "die an-de-ren weg."],
        en: ["Mamp-fi does not run a-way.", "“You smell like an egg!”", "Whiff-y laughs. TOOT!", "Now the oth-ers run."],
        ko: ["맘피는 도망가지 않아요.", "“달걀 냄새다! 좋아!”", "솔솔이가 웃어요. *뽕!", "이제 다른 친구들이 도망가요."], ton: "eiduft|pups|ausreissen",
        bild: function () {
          var wolke = [[300, 270, 16], [324, 256, 22], [352, 262, 20], [380, 250, 16], [398, 262, 14], [336, 280, 14], [366, 284, 13]];
          return F.unacht(63) + F.flickenland("M-10 232 Q90 204 210 218 T410 200 V330 H-10 Z", 37, { y: 196, rand: "M-10 232 Q90 204 210 218 T410 200" }) + weg(l("M258 178 h22 M250 192 h28 M262 206 h16", "#fff", 3.4, 'opacity=".6"'), [1, 2], "d3") +
            weg(ziel(g(X("dampfi", { x: 306, y: 214, s: 0.33, augen: "kneif", mund: "zaehne", beine: "lauf", armL: [0, 80], armR: [200, 80], schatten: false }) + F.kluppe(291, 160, 0.56, -32) + WI({ x: 350, y: 208, s: 0.31, augen: "kneif", mund: "zaehne" }) + F.kluppe(351, 144, 0.56, 8) + glas(385, 206, 0.3, { augen: "kneif", mund: "zaehne" }), "", ""), -10, 96, "||a-ausreissen"), [1, 2], "d3") +
            nur(X("dampfi", { x: 316, y: 314, s: 0.5, augen: "auf", mund: "lach", blick: [-6, 0], schatten: false, mienen: [an(2, { augen: "kneif", brauen: "sorge", mund: "zaehne" })] }) + WI({ x: 368, y: 316, s: 0.44, augen: "auf", mund: "lach", blick: [-6, 0], mienen: [an(2, { augen: "wirr", mund: "zaehne" })] }), [1, 2], "d3") +
            weg(F.pups(wolke, 236, 270, "|a-pufft%|"), 1, "d3") +
            g(MU({ x: 222, y: 304, s: 0.84, augen: "froh", mund: "gross", armL: [-4, 92], armR: [204, 96], mienen: [an(1, { augen: "gross", brauen: "hoch", mund: "o", blick: [-7, 2] })] }), "", "a-schnauf|a-lach|a-lach") + g(helm({ x: 92, y: 314, s: 0.84, augen: "herz", mund: "zunge", armL: [6, 96], armR: [186, 118], schatten: false }), "", "a-schleck|a-lach|a-guck") +
            F.herz(168, 118, 0.9, "a-steig|a-huepf|") + F.herz(194, 94, 0.6, "a-steig v2|a-huepf|", "#ff9ec4") + EI(166, 306, 0.6, 6, { dreh: -10, kl: "||a-wackel" });
        } },
      // 10: Schlafi wacht nicht auf
      { de: ["Al-le wol-len wei-ter.", "A-ber Schla-fi schläft.", "Ru-fen hilft nicht.", "KLONG! Das auch nicht.", "„Nur noch vier-zig Jah-re!“"],
        en: ["Time to go!", "But Snooz-y is a-sleep.", "Shout-ing does not help.", "CLONK! No good.", "“Just for-ty more years!”"],
        ko: ["이제 가야 해요.", "그런데 쿨쿨이가 안 일어나요.", "소리쳐도 소용없어요.", "*땡! 그래도 안 깨요.", "“사십 년만 더!”"], ton: "weckruf|deckel|schlummertaste",
        bild: function () {
          return F.unacht(71) + flickenmond({}) + F.schlafbett(142, 214, { augen: "zu", mund: "o", klSchlafi: "a-atmen|a-atmen|", klDecke: "a-atmen|a-atmen|" }) + F.zzz(196, 92, 0.7, "a-steig|a-steig|a-steig v12") +
            g(helm({ x: 56, y: 316, s: 0.6, augen: "kneif", mund: "gross", armL: [10, 90], armR: [168, 96], schatten: false }) + F.trichter(86, 263, 0.86, 0), "", "a-pusten||") + F.striche(134, 262, 10, 26, 3, -24, 24, "#fff", 4, "a-blitz||") + F.striche(146, 262, 26, 40, 3, -28, 28, "#fff", 4, "a-blitz v2||") +
            g(X("dampfi", { x: 340, y: 316, s: 0.64, augen: "auf", brauen: "sorge", mund: "schief", blick: [-6, -3], armL: [34, 118], armLvorn: true, armR: [172, 118], armRvorn: true, schatten: false, mienen: [an(2, { augen: "kneif", mund: "zaehne" })] }), "", "|a-zitter|") + ziel(F.topfdeckel(296, 262, 0.5), 34, 0, "|a-schlag|") + ziel(F.topfdeckel(388, 262, 0.5), -34, 0, "|a-schlag|") + F.striche(296, 262, 27, 39, 4, 126, 234, "#ffcf3d", 4.5, "|a-blitz v2|") +
            F.wecker(218, 286, 0.74, 40, "||a-rasselt", "") + nur(l("M252 246 Q240 226 220 250", "#a386f2", 19), 3, "v12 d2") + EI(268, 302, 0.6, 7, { dreh: 14, kl: "|a-huepf|" });
        } },
      // 11: Müffi weckt ihn
      { de: ["Müf-fi holt tief Luft.", "PUUUPS!", "„I-gitt!“ Schla-fi ist wach.", "Al-le ren-nen weg.", "Da ist kein Bo-den mehr!"],
        en: ["Whiff-y breathes in.", "TOOOOT!", "“Yuck!” Snooz-y wakes up.", "They all run a-way.", "Oh no! No more ground!"],
        ko: ["솔솔이가 숨을 들이마셔요.", "*뿌웅!", "“윽, 냄새!” 쿨쿨이가 깼어요.", "모두 도망가요.", "어, 땅이 없어요!"], ton: "einatmen|pupsgross|luftlauf",
        bild: function () {
          var wolke = [[122, 214, 13], [142, 200, 19], [166, 186, 24], [196, 178, 28], [226, 186, 22], [176, 214, 18], [206, 212, 18]];
          var amBoden = function (schreck) { return X("dampfi", { x: 206, y: 210, s: 0.36, augen: schreck ? "kneif" : "auf", brauen: "sorge", mund: schreck ? "zaehne" : "schief", blick: [-5, 3], schatten: false }) + helm({ x: 240, y: 209, s: 0.36, augen: schreck ? "kneif" : "auf", mund: schreck ? "zaehne" : "lach", blick: [-6, 2], schatten: false }); };
          var luft = function (was, dx, dy, v) { return ziel(was, dx, dy, "||a-luftlauf" + (v || "")); };
          return F.unacht(77) + F.flickenland("M-10 222 Q90 200 180 212 L262 206 L254 240 L268 274 L250 330 H-10 Z", 9, { y: 186, b: 290, rand: "M-10 222 Q90 200 180 212 L262 206" }) + nur(amBoden(false), 1, "d3") + nur(amBoden(true), 2, "d3") +
            nur(g(X("schlafi", { x: 246, y: 246, s: 0.5, dreh: -86, augen: "zu", mund: "o", schatten: false, armL: null, armR: null }), "", "a-atmen") + F.zzz(166, 186, 0.5), 1, "d3") + nur(X("schlafi", { x: 246, y: 246, s: 0.5, dreh: -86, augen: "zu", mund: "o", schatten: false, armL: null, armR: null }), 2, "d0") + weg(F.pups(wolke, 112, 236, "|a-pufft%|"), 1, "d3") + EI(200, 292, 0.6, 8, { dreh: -12, kl: "|a-huepf|" }) +
            g(MU({ x: 68, y: 306, s: 0.8, augen: "kneif", mund: "pust", armL: [4, 120], armR: [196, 120], mienen: [an(1, { augen: "auf", mund: "o", blick: [5, 0] }), an(3, { augen: "gross", brauen: "hoch", mund: "o", blick: [7, 0] })] }), "", "a-atemzug|a-ruelps|a-guck") + nur(g(g(l("M-17 -16 h34 M-27 2 h44 M-13 20 h30", "#eaf4ff", 4.5, 'opacity=".8"'), "", "a-sog"), "translate(166 262) scale(-1 1)"), 1, "d2") +
            weg(weg(luft(g(X("schlafi", { x: 246, y: 164, s: 0.56, augen: "gross", brauen: "hoch", mund: "gross", armL: [-4, 70], armR: [204, 70], beine: "sprung", schatten: false }), "", "|a-schreck v5|"), -82, 48), 1, "d3"), 2, "d0") +
            weg(luft(helm({ x: 326, y: 256, s: 0.56, augen: "gross", brauen: "hoch", mund: "zaehne", blick: [0, 8], armL: [-4, 74], armR: [204, 74], beine: "lauf", schatten: false }), -128, -44, " v1") + luft(X("dampfi", { x: 354, y: 118, s: 0.44, augen: "gross", brauen: "hoch", mund: "o", blick: [0, 8], armL: [-2, 80], armR: [202, 80], beine: "lauf", schatten: false }), -116, 90) +
              luft(WI({ x: 292, y: 318, s: 0.3, augen: "gross", mund: "o", blick: [2, 8] }), -160, -104, " v3") + luft(glas(378, 312, 0.42, { augen: "gross", mund: "o", blick: [0, 6] }), -150, -102, " v2"), [1, 2], "d3");
        } },
      // 12: der lange Fall
      { de: ["Die-ser Mond ist klein.", "Er zieht nur we-nig.", "Al-le fal-len lang-sam.", "Mamp-fi isst ein Brot.", "„Sind wir bald da?“"],
        en: ["This moon is small.", "It on-ly pulls a bit.", "They fall slow-ly.", "Mamp-fi eats a sand-wich.", "“Are we there yet?”"],
        ko: ["이 달은 아주 작아요.", "살짝만 당겨요.", "모두 천천히 떨어져요.", "맘피는 샌드위치를 먹어요.", "“아직 멀었어?”"], ton: "langerfall|brotzeit|wannda",
        bild: function () {
          return F.weltall("#1a1f52", "#3f3a86") + F.sternenfeld(70, 83) + klippe() +
            g(helm({ x: 172, y: 166, s: 0.62, dreh: -8, augen: "froh", mund: "voll", armL: [0, 78], armR: [182, 104], beine: "sprung", schatten: false }), "", "a-schwebt|a-kauen|a-nein v8") + weg(F.jausenbrot(234, 106, 0.66, -12, 1), 2, "d3") + [["d0"], ["d0 v5"], ["d0 w4"], ["d1 w6"]].map(function (q, i) { return nur(F.jausenbrot(234, 106, 0.66, -12, i), 2, q[0]); }).join("") + g(X("schlafi", { x: 392, y: 152, s: 0.52, dreh: -82, mund: "o", schatten: false }), "", "a-schwebt||") + F.zzz(276, 128, 0.46, "||a-steig v8") + g(WI({ x: 330, y: 84, s: 0.36, augen: "wirr", mund: "gross" }), "", "a-schwebt||") +
            g(X("dampfi", { x: 196, y: 190, s: 0.52, dreh: 172, augen: "auf", mund: "lach", blick: [0, 5], armL: [46, 156], armLvorn: true, armR: [154, 156], armRvorn: true, schatten: false, vorne: F.zeitung(100, 176, 1, 180) }), "", "a-schwebt||a-nein v8") + F.egalisator({ x: 354, y: 312, s: 0.66, zahl: 0 }) +
            glas(272, 314, 0.52, { augen: "halb", mund: "klein" }, "||a-huepf") +
            ziel([[150, 208, 6], [140, 222, 8], [150, 238, 9], [138, 252, 11]].map(function (q) { return F.bausch(q[0], q[1], q[2]); }).join("") + MU({ x: 132, y: 316, s: 0.32, dreh: 8, augen: "auf", brauen: "boese", mund: "pust", blick: [0, 7], ohneMief: true, armL: [30, 60], armR: [170, 60] }), 14, -340, "a-vorsturz||") + EI(120, 60, 0.6, 9, { dreh: 24 });
        } },
      // 13: weich gelandet
      { de: ["Müf-fi macht sich dick.", "PUUUUUPS!", "Al-le lan-den auf Müf-fi.", "Er ist weich", "wie ein Pols-ter."],
        en: ["Whiff-y puffs him-self up.", "TOOOOOOT!", "They all land on him.", "He is as soft", "as a pil-low."],
        ko: ["솔솔이가 몸을 부풀려요.", "*뿌우우웅!", "모두 솔솔이 위에 떨어져요.", "베개처럼 푹신해요."], ton: "aufblasen|pupsriesig|weich",
        bild: function () {
          var wolke = [[34, 272, 20], [366, 272, 20], [12, 258, 15], [390, 258, 15], [62, 284, 16], [338, 284, 16]];
          var bande = function (b) { b = b || ["", "", "", "", ""]; return g(X("dampfi", { x: 112, y: 190, s: 0.5, dreh: -18, augen: "froh", mund: "gross", armL: [-4, 60], armR: [204, 60], beine: "sprung", schatten: false }), "", b[0]) + g(helm({ x: 230, y: 168, s: 0.62, dreh: 10, augen: "froh", mund: "gross", armL: [-6, 60], armR: [206, 60], beine: "sprung", schatten: false }), "", b[1]) + g(X("schlafi", { x: 352, y: 192, s: 0.46, dreh: -76, mund: "o", schatten: false }), "", b[2]) + g(WI({ x: 168, y: 150, s: 0.3, augen: "wirr", mund: "gross" }), "", b[3]) + glas(320, 112, 0.38, { augen: "froh", mund: "auf" }, b[4]); };
          return F.weltall("#1a1f52", "#3f3a86") + F.sternenfeld(70, 89) + F.flickenland("M-10 -10 H46 L38 60 L54 120 L36 190 L52 250 H350 L366 180 L350 110 L364 50 L356 -10 H410 V330 H-10 Z", 47, { x: -20, y: -10, b: 440, h: 344, sp: 7, ze: 6 }) + weg(F.pups(wolke, 200, 290, "|a-pufft%|"), 1, "d3") +
            nur(g(g(bande(), "", "a-schwebt"), "translate(118 -6) scale(.42)"), 1, "d3") + weg(bande(["|a-draufplatsch|a-trampolin", "|a-draufplatsch v2|a-trampolin v1", "|a-draufplatsch v3|a-trampolin v2", "|a-draufplatsch v1|a-trampolin v3", "|a-draufplatsch v3|a-trampolin v1"]), 1, "d3") +
            g(MU({ x: 200, y: 316, s: 1.02, sx: 1.42, sy: 0.72, augen: "froh", mund: "gross", ohneMief: true, armL: [-2, 110], armR: [202, 110], mienen: [an(1, { augen: "auf", mund: "pust", blick: [0, -8] })] }), "", "a-aufblasen|a-mulde|a-mulde") + EI(106, 306, 0.6, 11, { dreh: -12, kl: "||a-huepf" });
        } },
      // 14: Müffi fliegt mit
      { de: ["Müf-fi fliegt mit.", "Er sitzt auf dem Eis.", "Kalt stinkt er nicht.", "A-ber was stinkt da?", "„Das war ich!“"],
        en: ["Whiff-y comes a-long.", "He sits on the ice.", "The cold stops the stink.", "But what stinks now?", "“It was me!”"],
        ko: ["솔솔이도 같이 가요.", "얼음 위에 앉아요.", "차가우면 냄새가 안 나요.", "그런데 이 냄새는 뭐지?", "“내가 그랬어!”"], ton: "eingefroren|verdacht|ertappt",
        bild: function () {
          var ort = { x: 324, y: 318, s: 0.84, schatten: false }, M = function (o) { return helm(mit(ort, o)); }, grinst = M({ augen: "halb", brauen: "hoch", mund: "lach", blick: [-6, -3], armL: [40, 172], armR: [160, 172], mienen: [an(1, { augen: "auf", mund: "lach", blick: [-8, -4] }), an(2, { augen: "auf", brauen: "hoch", mund: "pust", blick: [8, -8] })] });
          return F.zentrale({ fenster: F.weltall() + F.sternenfeld(110, 5) + F.planet("uranus", 200, 160, 22, { dreh: 82 }), fensterR: 40, fensterY: 60, schlafi: schlafiPult() }) + weg(dunst([[150, 14, 0.3], [196, 17, 0.38], [240, 14, 0.32]], "|a-wabert|a-wabert", 150), 1, "d3") +
            g(X("dampfi", { x: 226, y: 318, s: 0.56, augen: "halb", brauen: "boese", mund: "strich", blick: [-7, 0], armL: [34, 176], armR: [166, 176], schatten: false, mienen: [an(1, { augen: "froh", mund: "lach" }), an(3, { augen: "halb", brauen: "boese", mund: "strich", blick: [7, 0] })] }), "", "|a-ruck|a-nein v5") + g(statt(grinst, M({ augen: "froh", mund: "gross", armL: [6, 42], armR: [116, 170], biegR: [26, 14], armRvorn: true }), 3, "d3"), "", "||a-huepf") +
            glas(86, 316, 1.12, { augen: "froh", mund: "auf" }) + g(MU({ x: 86, y: 224, s: 0.5, augen: "gross", brauen: "hoch", mund: "o", ohneMief: true, armL: [-6, 84], armR: [206, 84], mienen: [an(1, { augen: "froh", mund: "auf" })] }), "", "a-plumps|a-nein|") + nur(F.mief(86, 134, 0.62), 1, "d1") + nur(F.mief(86, 134, 0.62, "", "#c9eefb"), 1, "eisfall") + [[30, 214, 8], [142, 196, 9], [26, 262, 6], [146, 250, 7]].map(function (q, i) { return F.flocke(q[0], q[1], q[2], "a-blitz" + ["", " v1", " v2", " v3"][i] + "||"); }).join("") +
            weg(EI(160, 304, 0.8, 11, { kueken: true, kl: "||a-schluepf" }), [1, 2], "d3") + nur(EI(160, 304, 0.8, 11, { kl: "|a-wackel|" }), [1, 2], "d3");
        } }
    ],
    raetsel: [
      { seite: 2, de: ["Was stinkt nach Ei-ern?", "der U-ra-nus", "die Ra-ke-te", "das Brot"], en: ["What smells of rot-ten eggs?", "U-ra-nus", "the rock-et", "the sand-wich"], ko: ["썩은 달걀 냄새는 어디서 나요?", "천왕성", "로켓", "샌드위치"] },
      { seite: 5, de: ["Wie lan-ge dau-ert die Nacht?", "vier-zig Jah-re", "ei-nen Tag", "ei-ne Stun-de"], en: ["How long is the night?", "for-ty years", "one day", "one hour"], ko: ["밤이 얼마나 길어요?", "사십 년", "하루", "한 시간"] },
      { seite: 9, de: ["Wer weckt Schla-fi auf?", "Müf-fi", "Mamp-fi", "Wirb-li"], en: ["Who wakes Snooz-y up?", "Whiff-y", "Mamp-fi", "Twirl-y"], ko: ["누가 쿨쿨이를 깨웠어요?", "솔솔이", "맘피", "빙글이"] }
    ],
    malen: { de: "Was riechst du am liebs-ten? Mal es!", en: "What do you like to smell best? Draw it!", ko: "어떤 냄새를 제일 좋아해요? 그려 봐요!" }
  });

  // ---------- Größere Teile einzelner Bilder ----------
  // Sterne rund um den Punkt, um den sich der Himmel dreht (Seite 7); so weit hinaus, dass auch beim Drehen keine Ecke leer wird
  function sternrund(zahl, saat) {
    var z = saat, w = function () { z = (z * 16807) % 2147483647; return z / 2147483647; }, h = "", i, R, u, f; w();
    for (i = 0; i < zahl; i++) { R = Math.sqrt(w()) * 300; u = w() * 2 * Math.PI; f = w(); h += k(Math.cos(u) * R, Math.sin(u) * R, 0.8 + w() * 1.5, f < 0.2 ? "#bfe3ff" : f < 0.35 ? "#ffd9b8" : "#fff6c9", f > 0.7 ? 'opacity=".55"' : ""); }
    return h;
  }
  // Nähnadel mit Faden: Spitze bei (30, 204), dort beginnt die Naht am Rand des Mondes
  function nadel() { return l("M30 204 L62 132", "#8b97a6", 8) + l("M31 202 L62 132", "#e8eef5", 4.4) + l("M60 137 l2.500 -5.600", "#5d6a7a", 2.4) + l("M61 134 C40 96 6 128 -14 100 S-80 120 -120 90", "#ffffff", 3); }
  // Die Klippe auf Seite 12: drei gleiche Stücke übereinander, damit sie beim Antippen ohne Sprung vorbeizieht (320 hoch, siehe a-klippe)
  function klippe() {
    var stueck = function () { return F.flickenland("M-10 0 H86 L78 40 L94 68 L80 106 L98 148 L82 184 L96 230 L78 268 L86 320 H-10 Z", 43, { x: -20, y: 0, b: 124, h: 320, sp: 2, ze: 6 }) + l("M-10 0 H86", "rgba(58,60,120,.5)", 5.5) + l("M-10 0 H86", "#ffffff", 2.8, 'stroke-dasharray="7 7"'); };
    var wind = "M150 14 v34 M242 6 v26 M388 60 v34 M118 178 v30 M212 254 v34 M392 214 v30 M300 288 v18";
    return g(g(stueck(), "translate(0 -22)") + g(stueck(), "translate(0 298)") + g(stueck(), "translate(0 618)"), "", "a-klippe||") + g(l(wind, "#fff", 4, 'opacity=".4"') + g(l(wind, "#fff", 4, 'opacity=".4"'), "translate(0 320)"), "", "a-klippe||");
  }
})(FIGUREN);
