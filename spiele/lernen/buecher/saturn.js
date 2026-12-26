// saturn.js — Buch „Mampfi am Saturn“ (Weltraum, Teil 6). Beginnt dort, wo jupiter.js aufhört: Mampfis Zunge brennt noch vom Pizza-Mond. Aufbau eines Buchs: siehe buch.js.
// Jedes Bild hat drei Bewegungen, eine je Antippen, in der Reihenfolge des Textes; dazu drei Geräusche. Flocki, Ring, Eisbrocken, Badewanne, Badeente und Fernrohr stehen in saturnland.js.
// Auf Seite 3 läuft die Musik der Sternenkarte, auf Seite 5 und 8 eine eigene (musik.js, „ringe“).
//
// Was davon stimmt und was erfunden ist (Stand Dezember 2026):
//   Seite 3   Die Ringe bestehen fast ganz aus Wassereis, dazu kommt ein wenig Staub (NASA).
//   Seite 4   Genau von der Seite verschwinden die Ringe, weil sie so dünn sind. Galileo Galilei hat das 1612 verblüfft: Zwei Jahre vorher hatte er am Saturn noch „Ohren“ gesehen. Er fragte sich, ob der Saturn
//             seine Kinder gefressen hat. Von der Erde aus geschah es zuletzt am 23. März 2025, das nächste Mal ist es 2038 so weit.
//   Seite 5   Die hellen Ringe sind rund 273.000 Kilometer breit, mehr als zwanzig Erden nebeneinander, aber meist nur rund zehn Meter dick. Ein Blatt Papier ist im Verhältnis rund neuntausendmal dicker.
//   Seite 6   Der Saturn ist riesig, hat aber wenig Masse für seine Größe: Oben in den Wolken wiegt alles etwas weniger als auf der Erde, aus 20 Kilo werden 18 (NASA, Planetary Fact Sheet).
//   Seite 7   Ein Stück Saturn wiegt im Durchschnitt weniger als gleich viel Wasser (0,69 Gramm je Kubikzentimeter), ein Stück Jupiter mehr (1,33). Eine so große Wanne gibt es natürlich nicht.
//   Seite 8   Die Brocken im Ring sind kleiner als ein Sandkorn bis so groß wie ein Berg (NASA). Omas sind keine dabei.
//   Seite 9   Eine Zunge klebt an sehr kaltem Eis fest, weil die Spucke gefriert (Teil 2). Ob eine heiße davonkommt, sollte man nicht ausprobieren.
//   Seite 10  Kleine Monde halten die Ringe in Ordnung, man nennt sie Hirtenmonde. Einer heißt Pan. Auf den Bildern der Sonde Cassini vom März 2017 sieht er aus wie ein Ravioli: Um seine Mitte
//             hat sich Eis aus dem Ring gelegt. Der Saturn hat die meisten Monde von allen Planeten, im August 2026 waren es 293.
//   Seite 11  Ohne die Hirtenmonde würden manche Ringe auseinanderlaufen.
//   Seite 12  Alles, was schwer ist, zieht anderes an; das ist die Schwerkraft. Bei Dingen, die kleiner sind als ein Mond, merkt man davon nichts.
//   Seite 13  Eine Wolke aus Brocken, die sich dreht, wird mit der Zeit flach, weil die Brocken aneinanderstoßen. So bleibt ein Ring übrig. Auch kleine Himmelskörper haben Ringe: Chariklo ist nur 250 Kilometer groß.
//   Seite 14  Im Ring gibt es Lücken. In der Encke-Lücke, 325 Kilometer breit, zieht Pan alle 14 Stunden eine Runde und hält sie frei.
//
// Der Bogen zu den anderen Teilen: In Teil 2 ist Mampfis Zunge am Ring festgeklebt. „Das war ich nicht!“ hat er schon am Mars gesagt; hier stimmt es zuerst (Seite 4), dann nicht mehr (Seite 9), und am Schluss gibt er es zu.
// Am Jupiter waren alle platt, deshalb legen sie sich auf Seite 6 gleich hin. Der Eiswürfel im Glas ist der, der am Ende von Teil 4 mitwollte. Stampfi ist daheim; an Bord sind Mampfi, Dampfi, Schlafi, Wirbli und der Würfel.
// Zum Entdecken: eine gelbe Badeente (Klasse ente). Sie schwimmt, weil sie leichter ist als Wasser, wie der Saturn. Die NASA hat 2008 neunzig Badeenten in einen Gletscher in Grönland gesetzt, um zu sehen, wohin das Schmelzwasser rinnt.

(function (F) {
  "use strict";
  var e = F.e, k = F.k, r = F.r, p = F.p, l = F.l, g = F.g, n = F.n, nur = F.nur, weg = F.weg, statt = F.statt, rand = F.rand, X = F.monster, T = F.TINTE;
  var mit = F.mit, helm = F.siebmampfi, rakete = F.reiserakete, W = F.wuerfel, WI = F.wirbli, FL = F.flocki, EN = F.ente, fels = F.eisfels, bank = F.wolkenbank;

  // ---------- Bausteine für dieses Buch ----------
  function all(saat, frei) { return F.weltall("#10163c", "#2c3a7d") + F.sternenfeld(80, saat, frei); }
  function glas(x, y, s, o, kl) { return g(F.saftglas(x, y, s, W(-2, 6, 0.98, mit({ augen: "gross", mund: "auf", arme: true, blick: [2, -8] }, o)), false, true), "", kl); }
  function gabel(x, y, dreh, s) { return g(l("M0 34 V-26", "#aab6c2", 7) + l("M-9 -48 V-32 Q-9 -24 0 -24 Q9 -24 9 -32 V-48 M0 -48 V-26", "#aab6c2", 5), "translate(" + x + " " + y + ") rotate(" + dreh + ") scale(" + (s || 1) + ")"); }
  function zunge(f, d) { return p("M80 128 C76 168 82 196 102 198 C122 196 124 166 118 128 Z", f, rand(T, 3)) + l("M100 134 V176", d, 4); }        // hängt aus Mampfis offenem Mund, in seinen Koordinaten
  function knopf(x, y, kl) { return g(p("M-17 0 L-13 -44 H13 L17 0 Z", "#2a3685") + p("M-19 -44 H19 L15 -54 H-15 Z", "#3a49a6") + g(e(0, -55, 11, 4.4, "#a3282d") + p("M-11 -55 V-61 A11 5 0 0 1 11 -61 V-55 A11 4.4 0 0 1 -11 -55 Z", "#e5484d") + e(0, -61.5, 11, 5, "#ff7a7e") + e(-3, -63, 3.6, 1.4, "#ffd0d1"), "", kl), "translate(" + x + " " + y + ")"); }
  function frage(x, y, gr, kl) { return g(F.t(x, y, "?", gr, "#ffcf3d", 'stroke="#2b2233" stroke-width="5" paint-order="stroke"'), "", kl); }
  function zahl(x, y, was, wie) { return nur(F.t(x, y, was, 70, "#ffcf3d", 'stroke="#2b2233" stroke-width="9" paint-order="stroke" stroke-linejoin="round"'), 2, wie); }
  function funkeln(liste, kl) { return liste.map(function (q, i) { return g(F.stern(q[0], q[1], q[2], q[2] * 0.26, 4, "#ffffff"), "", kl.replace("%", ["", " v2", " v5", " v3", " v8", " v1"][i % 6])); }).join(""); }

  // Seite 9: der Ring aus der Nähe und das Loch, das Mampfi hineinisst. Ein Bissen nach dem anderen: [x, y, Halbmesser]
  var BISSE = [[214, 104, 27], [250, 84, 30], [288, 94, 29], [246, 118, 26], [284, 62, 25]];
  function ringnah() { return F.eisring("vorn", 200, -176, 100, 0, { kipp: 0.68 }).replace("scale(1)", "scale(1.92)"); }

  BUECHER.push({
    id: "saturn", teil: 6, ort: "saturn", farbe: "#a8e0ea", farbe2: "#1f6b86",
    titel: { de: ["Mamp-fi", "am Sa-turn"], en: ["Mamp-fi", "on Sat-urn"], ko: ["토성에 간", "맘피"] },
    bild: function () {
      return all(12, [[206, 110, 80]]) + F.saturn(206, 112, 66, -13) + funkeln([[70, 146, 9], [340, 88, 10], [300, 146, 8], [120, 168, 7]], "a-blitz%") + EN(352, 66, 0.42, { dreh: -12 }) + F.eisfeld(26, 8, -10, 270, 410, 330, 0.6, 1.8) +
        g(helm({ x: 112, y: 314, s: 0.92, augen: "herz", mund: "zunge", armL: [10, 96], armR: [192, 88], handR: g(l("M192 96 V60", "#d9a566", 8) + fels(192, 34, 0.62, 5)), schatten: false }), "", "a-schaukeln") + g(FL({ x: 290, y: 312, s: 0.92, augen: "auf", mund: "zunge", blick: [-6, -3], klSchwanz: "a-wedel" }), "", "a-huepf");
    },
    woerter: [
      ["Zun-ge", "tongue", "혀", function () { return p("M16 36 Q60 18 104 36 Q106 84 60 88 Q14 84 16 36 Z", "#7a1f3d") + r(34, 30, 14, 13, 3, "#fff") + r(72, 30, 14, 13, 3, "#fff") + p("M38 60 C34 92 42 112 60 112 C78 112 86 92 82 60 Q60 50 38 60 Z", "#ff5a48", rand(T, 3)) + l("M60 66 V94", "#d93a2c", 4); }],
      ["Ring", "ring", "고리", function () { return r(5, 5, 110, 110, 16, "#1b2459") + F.sterne([[20, 24, 2], [100, 98, 2.2], [98, 20, 4.4]]) + F.saturn(60, 60, 20, -13); }],
      ["Pa-pier", "pa-per", "종이", function () { return g(p("M28 14 H82 L98 30 V106 H28 Z", "#fffdf7", rand("#b9b2a6", 3)) + p("M82 14 V30 H98 Z", "#e4ddcf", rand("#b9b2a6", 3)) + l("M40 44 H86 M40 58 H86 M40 72 H86 M40 86 H68", "#a9cdea", 4), "rotate(-7 60 60)"); }],
      ["Ra-vi-o-li", "ra-vi-o-li", "만두", function () { return e(60, 84, 52, 11, "#c9d3de") + e(60, 80, 52, 11, "#ffffff") + F.ravioli(40, 66, 0.96, -10) + F.ravioli(80, 68, 0.96, 12) + F.ravioli(60, 46, 1, 4); }],
      ["Loch", "hole", "구멍", function () { return g('<mask id="lochw">' + r(0, 0, 120, 120, 0, "#fff") + [[48, 48, 19], [74, 50, 20], [60, 70, 19], [84, 70, 14], [36, 66, 13]].map(function (q) { return k(q[0], q[1], q[2], "#000"); }).join("") + "</mask>") + r(5, 5, 110, 110, 16, "#1b2459") + F.sterne([[52, 46, 2], [76, 62, 2.4], [60, 72, 1.8]]) + '<g mask="url(#lochw)">' + r(5, 5, 110, 110, 16, "#d3effa") + l("M5 30 H115 M5 92 H115", "#ffffff", 7) + l("M5 18 H115 M5 104 H115", "#a6d9f1", 4) + "</g>"; }],
      ["He-bel", "le-ver", "손잡이", function () { return F.egalisator({ x: 47, y: 102, s: 0.94, an: false, zahl: 20 }) + F.striche(97, 54, 24, 35, 4, -158, -62, "#ffb020", 5); }]
    ],
    seiten: [
      // 3: die heiße Zunge
      { de: ["Der Piz-za=Mond war heiß!", "Mamp-fis Zun-ge brennt.", "Er braucht Eis. Viel Eis!", "Damp-fi drückt den Knopf:", "„Da! Der Sa-turn!“"],
        en: ["The piz-za moon was hot!", "Mamp-fi’s tongue burns.", "He needs ice. Lots of it!", "Puff-y push-es a but-ton:", "“There! Sat-urn!”"],
        ko: ["피자 달이 너무 뜨거웠어요.", "맘피 혀가 화끈거려요.", "얼음이 많이 필요해요!", "모락이가 버튼을 눌러요.", "“저기! 토성이야!”"], ton: "aua|mmm|aufleucht", musik: "karte",
        bild: function () {
          var eislutscher = g(l("M0 40 V14", "#d9a566", 7) + g(W(5, 16, 1.25, { augen: "gross", mund: "o" }), ""), "translate(148 82)");
          return F.zentrale({ fenster: F.weltall() + F.sternenfeld(110, 5) + F.io(200, 160, 20), fensterR: 38, fensterY: 58, strahl: 0.6, schlafi: g(X("schlafi", { x: 374, y: 172, s: 0.38, dreh: -64, schatten: false }), "", "i-atmen") }) + EN(318, 152, 0.34, { kl: "a-huepf||" }) +
            g(F.schein(212, 146, 84, "#8ff0ff", 0.5) + g(F.saturn(212, 146, 31, -13), "", "||a-riesig"), "", "i-schwebt") + nur(funkeln([[140, 164, 9], [284, 128, 10], [250, 182, 8], [176, 112, 7]], "||a-blitz%"), 3, "d3") +
            g(helm({ x: 88, y: 322, s: 0.92, augen: "kneif", mund: "gross", armL: [4, 80], armR: [190, 78], schatten: false, vorne: g(zunge("#ff5a48", "#d93a2c"), "", "a-gluehen|a-schnauf|"), mienen: [[2, { augen: "herz", mund: "gross" }, "d3"], [3, { augen: "stern", mund: "gross" }, "d3"]] }), "", "a-zitter|a-schnauf|a-huepf") + F.dampf(118, 206, 0.36, "a-steig||") + F.dampf(26, 212, 0.34, "a-steig v2||") +
            nur(F.gedanke(148, 76, 92, 84, 108, 132, eislutscher), 2, "d3") + glas(206, 318, 0.42, { augen: "gross", mund: "o", blick: [-9, -5] }, "|a-zitter|") + knopf(266, 312, "||a-knopf") + g(X("dampfi", { x: 332, y: 314, s: 0.68, augen: "auf", mund: "auf", blick: [-8, -4], armL: [2, 107], biegL: [-4, -14], armLvorn: true, armR: [178, 164], schatten: false, mienen: [[3, { augen: "froh", mund: "gross" }, "d3"]] }), "", "||a-druecken");
        } },
      // 4: Wo ist der Ring?
      { de: ["Da ist der Sa-turn.", "A-ber wo ist der Ring?", "Al-le schau-en Mamp-fi an.", "Mamp-fi ruft:", "„Das war ich nicht!“"],
        en: ["There is Sat-urn.", "But where is the ring?", "They all look at Mamp-fi.", "Mamp-fi cries,", "“It was not me!”"],
        ko: ["저기 토성이 있어요.", "그런데 고리는 어디 있지?", "모두 맘피를 쳐다봐요.", "맘피가 외쳐요.", "“나 아니야!”"], ton: "frageton|verdacht|hae",
        bild: function () {
          var suchen = { augen: "gross", brauen: "hoch", mund: "o" };
          return all(23, [[268, 112, 92]]) + rakete({ x: 34, y: 112, s: 0.32, dreh: -12 }) + F.saturn(272, 112, 80, -13, { kipp: 0.007 }) + EN(116, 44, 0.44, { dreh: -8, kl: "a-schwebt||" }) +
            g(X("dampfi", { x: 212, y: 316, s: 0.64, augen: "halb", brauen: "boese", mund: "strich", blick: [-7, 0], armL: [30, 172], armR: [170, 172], schatten: false, mienen: [[1, mit(suchen, { blick: [6, -7] }), "d3"]] }), "", "a-guck|a-ruck|") + glas(286, 314, 0.46, { augen: "halb", mund: "klein", blick: [-9, 0] }, "a-wackel|a-ruck|") + g(WI({ x: 348, y: 318, s: 0.56, augen: "halb", mund: "strich", blick: [-7, 0], mienen: [[1, mit(suchen, { blick: [-4, -8] }), "d3"]] }), "", "a-guck|a-ruck|") +
            nur(p("M-10 -10 H410 V330 H-10 Z", "#070a24", 'opacity=".5"') + p("M44 -10 H136 L214 330 H-34 Z", "#fff3c4", 'opacity=".2"') + e(92, 312, 96, 15, "#fff3c4", 'opacity=".3"'), 2, "d3") + frage(176, 84, 44, "a-huepf||") + frage(312, 246, 34, "a-huepf2||") + frage(152, 158, 32, "a-huepf2||") +
            g(helm({ x: 92, y: 312, s: 0.88, augen: "gross", brauen: "hoch", mund: "o", armL: [-2, 78], armR: [202, 78], schatten: false, mienen: [[1, mit(suchen, { blick: [8, -8] }), "d3"], [2, { augen: "gross", brauen: "sorge", mund: "zaehne", blick: [8, 0] }, "d3"], [3, { augen: "kneif", mund: "gross" }, "d3"]] }), "", "a-guck|a-zitter|a-nein") + nur(F.tropfen(38, 196, 0.8) + F.tropfen(150, 194, 0.8) + F.tropfen(30, 224, 0.6), [2, 3], "d3");
        } },
      // 5: der Ring
      { de: ["Die Ra-ke-te fliegt hö-her.", "Da ist der Ring!", "Er ist rie-sen-groß,", "a-ber dünn wie Pa-pier."],
        en: ["The rock-et flies up.", "There is the ring!", "It is huge,", "but thin as pa-per."],
        ko: ["로켓이 위로 올라가요.", "고리가 나타났어요!", "고리는 아주아주 커요.", "하지만 종이처럼 얇아요."], ton: "rakete|ringauf|papier", musik: "ringe",
        bild: function () {
          return all(31, [[204, 190, 90]]) + F.saturn(206, 192, 78, -13, { klRing: "a-ringauf|a-ringgross|a-ringdreh" }) + weg(funkeln([[54, 236, 12], [118, 252, 9], [262, 232, 13], [352, 168, 10], [300, 142, 8], [196, 250, 10]], "|a-blitz%|"), [1, 3], "d3") + EN(356, 276, 0.5, { dreh: -10, kl: "||a-schaukeln" }) +
            F.ziel(rakete({ x: 82, y: 136, s: 0.43, dreh: 18 }, { augen: "herz", mund: "zunge", mienen: [[3, { augen: "gross", brauen: "hoch", mund: "o" }, "d3"]] }, { augen: "froh", mund: "auf" }), -22, 190, "a-aufstieg||");
        } },
      // 6: Nichts passiert
      { de: ["Der Sa-turn ist ein Rie-se.", "Al-le le-gen sich hin:", "„Gleich sind wir platt!“", "Eins. Zwei. Drei.", "Und nichts pas-siert!"],
        en: ["Sat-urn is a gi-ant.", "They all lie down:", "“Now we get flat!”", "One. Two. Three.", "Noth-ing hap-pens!"],
        ko: ["토성은 아주 커요.", "모두 미리 누워요.", "“이제 납작해질 거야!”", "하나. 둘. 셋.", "아무 일도 없어요!"], ton: "plumps|zaehl|zirp",
        bild: function () {
          return F.zentrale({ ohneTisch: true, fenster: F.verlauf(["#fbeecb", "#f3dda2", "#dfbd74"]) + bank(150, "gold", 5, 0.5) + bank(172, "creme", 9, 0.6), fensterR: 48, fensterY: 80 }) + e(134, 311, 132, 8, "rgba(6,8,30,.4)") +
            g(g(helm({ x: 232, y: 250, s: 0.82, dreh: -90, augen: "kneif", mund: "zaehne", armL: [30, 70], armR: [170, 70], armRvorn: true, schatten: false, mienen: [[3, { augen: "gross", brauen: "hoch", mund: "o", blick: [-4, 6] }, "d4 v5"]] }), "", "a-umfall|a-zitter|") + g(g(X("dampfi", { x: 216, y: 158, s: 0.6, dreh: -90, augen: "kneif", mund: "zaehne", armL: [22, 78], armR: [178, 78], schatten: false, mienen: [[3, { augen: "gross", mund: "o", blick: [6, 6] }, "d4 v8"]] }) + EN(150, 104, 0.4), "", "a-drauf v5||"), "", "|a-zitter|"), "", "") +
            F.egalisator({ x: 322, y: 306, s: 1.04, zahl: 18 }) + glas(256, 308, 0.46, { augen: "gross", mund: "o", blick: [-8, -4] }, "|a-zitter|a-guck") + zahl(300, 176, "1", "d0 v2") + zahl(326, 170, "2", "d0 w3") + zahl(352, 164, "3", "d1 w6") + nur(frage(262, 232, 38), 3, "d3");
        } },
      // 7: in der Badewanne
      { de: ["Damp-fi weiß, wa-rum:", "Der Rie-se ist ganz leicht.", "Er könn-te schwim-men!", "Der Ju-pi-ter geht un-ter.", "BLUBB!"],
        en: ["Puff-y knows why:", "The gi-ant is ver-y light.", "He could e-ven float!", "Ju-pi-ter sinks.", "BLUB!"],
        ko: ["모락이는 왜 그런지 알아요.", "토성은 크지만 가벼워요.", "물에도 뜰 수 있어요!", "목성은 가라앉아요.", "*뽀글뽀글!"], ton: "platsch|quietsch|blubb",
        bild: function () {
          var S = [184, 114], R = 38, ring = { kipp: 0.2, farben: true }, gesicht = F.auge(S[0] - 14, S[1] - 2, 8.5, "froh", null, -1) + F.auge(S[0] + 15, S[1] - 5, 8.5, "froh", null, 1) + g(F.mund("lach", 0, 0, 0.55), "translate(" + (S[0] + 2) + " " + (S[1] + 9) + ") rotate(-4)");
          var haube = p("M-41 -10 C-46 -52 40 -58 42 -16 Q0 -30 -41 -10 Z", "#ff8fc4") + l("M-41 -9 Q0 -30 42 -15", "#ffc9e2", 7) + [[-20, -28, 4], [2, -36, 5], [23, -28, 4]].map(function (q) { return k(q[0], q[1], q[2], "#fff"); }).join("");
          var kugel = g(F.saturnkugel(S[0], S[1], R, -5) + gesicht + g(haube, "translate(" + S[0] + " " + S[1] + ")"), "", "a-reinplatsch|a-schwimm|");
          var fliesen = l([20, 56, 92, 128, 164, 200, 236].map(function (y) { return "M0 " + y + " H400"; }).join(" ") + [26, 62, 98, 134, 170, 206, 242, 278, 314, 350, 386].map(function (x) { return " M" + x + " 0 V260"; }).join(""), "#bcdfec", 2.5);
          return F.zentrale({ ohneTisch: true, ohnePult: true }) + F.traum(202, 128, 166, 98, 84, 250, "#d6eef6", fliesen) +
            F.badewanne(70, 104, 264, 126, "",
              g(F.eisring("ganz", S[0], S[1] + 4, R, -4, ring), "", "a-reinplatsch|a-schwimm|") + kugel + g(F.planet("jupiter", 276, 194, 28, { ohneFleck: true, dreh: 8 }) + F.auge(266, 190, 7, "gross", [0, -3], -1) + F.auge(287, 192, 7, "gross", [0, -3], 1) + e(275, 206, 4.5, 5.5, "#7a1f3d"), "", "||a-sinkt") + g(F.blase(262, 158, 5) + F.blase(276, 146, 7) + F.blase(290, 158, 4), "", "||a-steig") + nur(F.blase(254, 170, 6) + F.blase(300, 164, 5) + F.blase(270, 134, 4), 3, "d3"),
              g(F.eisring("vorn", S[0], S[1] + 4, R, -4, ring), "", "a-reinplatsch|a-schwimm|") + EN(290, 114, 0.42, { spiegel: true, kl: "|a-huepf|" })) + nur(F.spritzer(92, 112, 0.5) + F.spritzer(258, 108, 0.6), 1, "d1 v3") +
            g(helm({ x: 352, y: 320, s: 0.62, augen: "stern", mund: "auf", armL: [8, 84], armR: [186, 92], schatten: false, mienen: [[3, { augen: "gross", brauen: "hoch", mund: "o", blick: [-7, -7] }, "d3"]] }), "", "|a-lach|") + g(X("dampfi", { x: 60, y: 320, s: 0.64, augen: "froh", mund: "auf", armL: [22, 160], armR: [188, 84], handR: F.kochloeffel(188, 84, 24, 84), schatten: false }), "", "a-schnauf||a-schnauf");
        } },
      // 8: Oma
      { de: ["Im Ring sind Eis-bro-cken.", "Groß wie ein Haus!", "Der Eis-wür-fel winkt:", "„Hal-lo, O-ma!“", "O-ma sagt nichts."],
        en: ["The ring is lumps of ice.", "Some are huge!", "The ice cube waves:", "“Hel-lo, Gran-ny!”", "Gran-ny says noth-ing."],
        ko: ["고리에 얼음덩어리가 많아요.", "집처럼 큰 것도 있어요!", "꼬마 얼음이 손을 흔들어요.", "“할머니, 안녕!”", "할머니는 말이 없어요."], ton: "eisglanz|echo|schweigen", musik: "ringe",
        bild: function () {
          return all(41) + F.planet("saturn", -10, -26, 118, { ohneRing: true, dreh: -13 }) + g(F.eisfeld(56, 5, -20, 40, 420, 300, 0.4, 1.3, [[290, 150, 80]]), "", "a-ziehl||") + g(fels(150, 46, 0.42, 31) + fels(206, 92, 0.3, 14) + fels(40, 152, 0.36, 22) + fels(176, 208, 0.34, 8) + fels(384, 268, 0.6, 12), "", "a-ziehr||") +
            g(F.oma(292, 146, 1.42), "", "a-schwebt||a-kippt") + EN(178, 192, 0.42, { dreh: -6, kl: "a-schwebt||" }) + g(fels(18, 292, 0.9, 4) + fels(214, 330, 0.7, 19), "", "a-ziehr||") +
            g(helm({ x: 236, y: 322, s: 0.6, dreh: 5, augen: "gross", brauen: "hoch", mund: "o", blick: [6, -8], armL: [8, 92], armR: [190, 96], beine: "sprung", schatten: false, mienen: [[3, { augen: "auf", brauen: "hoch", mund: "klein", blick: [-9, 0] }, "d3"]] }), "", "|a-schnauf|a-guck") + g(X("dampfi", { x: 342, y: 322, s: 0.5, dreh: -6, augen: "gross", mund: "o", blick: [-6, -8], armL: [10, 110], armR: [190, 110], beine: "sprung", schatten: false }), "", "|a-schnauf|") +
            statt(glas(98, 292, 1, { augen: "froh", mund: "auf" }, "|a-huepf|"), glas(98, 292, 1, { augen: "gross", mund: "", blick: [9, -7] }), 3, "d4");
        } },
      // 9: das Loch
      { de: ["Mamp-fi schleckt am Ring.", "ZISCH! Das tut gut!", "Er isst und isst.", "Da ist ein Loch.", "„Das war ich nicht!“"],
        en: ["Mamp-fi licks the ring.", "HISS! That feels good!", "He eats and eats.", "Look, a hole!", "“It was not me!”"],
        ko: ["맘피가 고리를 핥아요.", "*치익! 아, 시원해!", "먹고 또 먹어요.", "어, 구멍이 났어요!", "“나 아니야!”"], ton: "zisch|eismampf|unschuld",
        bild: function () {
          var id = F.id("m"), stueck = function (q) { var c = F.id("c"); return '<clipPath id="' + c + '">' + k(q[0], q[1], q[2] + 1.5, "#000") + '</clipPath><g clip-path="url(#' + c + ')">' + ringnah() + "</g>"; };
          var lang = "M118 248 C152 262 174 218 200 146", heiss = l(lang, T, 33) + l(lang, "#ff5a48", 27) + l("M124 249 C152 256 172 216 196 154", "#d93a2c", 3.5);
          return all(43) + '<mask id="' + id + '">' + r(-10, -10, 420, 340, 0, "#fff") + BISSE.map(function (q) { return k(q[0], q[1], q[2], "#000"); }).join("") + '</mask><g mask="url(#' + id + ')">' + ringnah() + "</g>" + EN(252, 92, 0.4, { dreh: 8, kl: "||a-schwebt" }) + weg(weg(F.eisfeld(14, 3, 206, 50, 300, 130, 0.35, 0.8, [[252, 84, 22]]), 1, "d3"), 2, "d2") +
            nur(BISSE.map(stueck).join(""), 1, "d3") + BISSE.map(function (q, i) { return nur(stueck(q), 2, ["d0", "d1", "d2", "d2 v3", "d3"][i]); }).join("") +
            g(X("dampfi", { x: 338, y: 320, s: 0.62, augen: "gross", brauen: "sorge", mund: "o", blick: [-5, -8], armL: [22, 96], armR: [178, 96], schatten: false, mienen: [[1, { augen: "froh", mund: "auf" }, "d3"]] }), "", "||a-schreck") + glas(262, 316, 0.46, { augen: "gross", mund: "auf", blick: [-6, -9] }, "|a-zitter|a-zitter") +
            g(helm({ x: 116, y: 318, s: 0.98, augen: "gross", brauen: "hoch", mund: "voll", blick: [-8, -7], armL: [22, 156], armR: [178, 156], schatten: false, mienen: [[1, { augen: "herz", mund: "gross" }, "d3"], [2, { augen: "froh", mund: "voll" }, "d3"], [3, { augen: "auf", brauen: "hoch", mund: "pust", blick: [-9, -8] }, "d3"]] }) + weg(F.eisfeld(9, 6, 62, 246, 170, 306, 0.35, 0.7, [[116, 232, 18]]), 1, "d3"), "", "|a-biss|a-nein") +
            nur(heiss, 1, "d3") + nur(F.dampf(214, 92, 0.6, "a-steig||") + F.dampf(180, 104, 0.46, "a-steig v3||"), 1, "d3") + nur(g(l("M196 214 v-26 l16 -5 v26 M226 196 v-24 l14 -4 v24", "#fff", 4.5) + e(190, 215, 7, 5.5, "#fff") + e(206, 210, 7, 5.5, "#fff") + e(221, 197, 6, 5, "#fff") + e(235, 193, 6, 5, "#fff"), "", "||a-steig"), 3, "d3");
        } },
      // 10: Flocki
      { de: ["WUFF! Ein Ra-vi-o-li bellt!", "Nein, das ist Flo-cki.", "Er ist ein klei-ner", "Sa-turn=Mond.", "Er passt auf das Eis auf."],
        en: ["WOOF! A ra-vi-o-li barks!", "No, this is Flur-ry.", "He is a lit-tle moon", "of Sat-urn.", "He looks af-ter the ice."],
        ko: ["*멍멍! 만두가 짖어요!", "아니, 얘는 뭉치예요.", "뭉치는 토성의 작은 달이에요.", "얼음을 잘 지켜요."], ton: "wuff|hechel|herde",
        bild: function () {
          var herde = [[152, 292, 0.28, 3, -120, -190], [186, 302, 0.32, 11, 60, -230], [224, 306, 0.3, 5, -30, -120], [264, 307, 0.34, 8, 120, -210], [304, 306, 0.3, 17, 90, -90], [342, 301, 0.33, 21, 60, -260], [377, 291, 0.28, 14, 50, -140]];
          return all(47, [[276, 190, 120]]) + F.saturn(62, 64, 27, -13) + F.eisfeld(16, 15, 130, 10, 400, 70, 0.4, 1) + EN(130, 98, 0.42, { dreh: -10, kl: "|a-schwebt|" }) + nur(F.schein(276, 186, 168, "#fff3c4", 0.85) + k(276, 186, 118, "#fff6d8", 'opacity=".25"'), 2, "d3") +
            nur(F.striche(276, 176, 126, 148, 9, -172, -8, "#ffcf3d", 6), 1, "v12 d1") + nur(F.ziel(F.ravioli(276, 196, 2.3, 8), 150, -230, "a-anflug||"), 1, "d1") +
            g(weg(FL({ x: 270, y: 296, s: 1.02, augen: "gross", mund: "gross", blick: [-5, 2], klSchwanz: "|a-wedel|a-wedel", mienen: [[1, { augen: "gross", brauen: "boese", mund: "gross", blick: [-6, 2] }, "d3"], [2, { augen: "froh", mund: "zunge" }, "d3"], [3, { augen: "auf", mund: "lach", blick: [-4, 5] }, "d3"]] }), 1, "d1"), "", "a-bell v12|a-schwebt|a-nick") +
            herde.map(function (q, i) { return F.ziel(fels(q[0], q[1], q[2], q[3]), q[4], q[5], "||a-anflug" + ["", " v1", " v2", " v3", " v5", " v8", " v2"][i]); }).join("") +
            g(helm({ x: 76, y: 316, s: 0.8, augen: "gross", brauen: "hoch", mund: "o", blick: [8, -3], armL: [6, 92], armR: [186, 72], schatten: false, mienen: [[1, { augen: "herz", mund: "zunge" }, "d1"], [2, { augen: "stern", mund: "auf" }, "d3"], [3, { augen: "froh", mund: "auf" }, "d3"]] }) + gabel(146, 208, 14, 0.9), "", "a-schreck v12||a-schnauf");
        } },
      // 11: Das Eis läuft davon
      { de: ["Das Eis läuft da-von!", "Al-les rutscht durchs Loch.", "Flo-cki ruft: „Halt!“", "Schla-fi soll es zäh-len.", "Eins. Zwei. Er schläft."],
        en: ["The ice flees!", "It slips through the hole.", "Flur-ry calls, “Stop!”", "Snooz-y has to count it.", "One. Two. He sleeps."],
        ko: ["얼음이 도망가요!", "모두 구멍으로 빠져나가요.", "뭉치가 외쳐요. “멈춰!”", "쿨쿨이가 얼음을 세요.", "하나. 둘. *쿨쿨!"], ton: "eisrutsch|hetz|zaehlschlaf",
        bild: function () {
          var id = F.id("m"), zug = [[178, 92, 0.22, 3], [204, 104, 0.27, 11], [232, 118, 0.3, 5], [264, 134, 0.36, 8], [300, 146, 0.42, 17], [344, 152, 0.5, 21], [390, 150, 0.56, 12]];
          return all(53) + '<mask id="' + id + '">' + r(-10, -10, 420, 340, 0, "#fff") + BISSE.map(function (q) { return k(q[0] - 86, q[1] - 14, q[2], "#000"); }).join("") + '</mask><g mask="url(#' + id + ')">' + ringnah() + "</g>" + F.eisfeld(12, 4, 116, 40, 220, 110, 0.35, 0.8) +
            l("M214 82 h-22 M252 98 h-26 M288 112 h-30 M330 116 h-34 M382 108 h-36 M250 156 h-26 M322 186 h-34", "#fff", 4, 'opacity=".45"') + zug.map(function (q, i) { return F.ziel(fels(q[0], q[1], q[2], q[3]), 150 - q[0], 82 - q[1], "a-strom" + ["", " v1", " v1", " v2", " v2", " v3", " v3"][i] + "||"); }).join("") + g(EN(300, 124, 0.36, { dreh: 6 }), "", "a-schwimm||") +
            g(FL({ x: 214, y: 300, s: 0.72, dreh: 6, beine: "lauf", augen: "gross", brauen: "sorge", mund: "gross", blick: [7, -5] }), "", "|a-hetz|") + nur(l("M112 232 h34 M104 258 h40 M118 284 h28", "#fff", 5, 'opacity=".6"'), 2, "d3") +
            g(helm({ x: 348, y: 322, s: 0.62, augen: "gross", brauen: "sorge", mund: "zaehne", blick: [-3, -8], armL: [6, 60], armR: [194, 60], schatten: false }), "", "a-huepf|a-guck|") +
            F.gedanke(70, 172, 124, 62, 64, 214, g(F.eisschaf(46, 188, 0.66) + F.t(56, 156, "1", 17, "#5b8def"), "", "||a-pop") + g(F.eisschaf(100, 188, 0.66) + F.t(110, 156, "2", 17, "#5b8def"), "", "||a-pop v8")) + g(X("schlafi", { x: 62, y: 320, s: 0.66, augen: "zu", mund: "o", schatten: false, mienen: [[3, { augen: "halb", mund: "auf" }, "d2"]] }), "", "||a-atmen v12") + F.zzz(104, 262, 0.42, "||a-steig v12");
        } },
      // 12: viel zu schwer
      { de: ["Mamp-fi drückt den He-bel.", "Jetzt ist er ganz schwer.", "Schwe-res zieht al-les an.", "SCHWUPP! Das gan-ze Eis", "klebt an Mamp-fi."],
        en: ["Mamp-fi push-es the le-ver.", "Now he is so heav-y.", "Heav-y things pull.", "SWOOSH! All the ice", "sticks to Mamp-fi."],
        ko: ["맘피가 손잡이를 눌러요.", "이제 아주 무거워요.", "무거우면 다 끌어당겨요.", "*슈욱! 얼음이 몽땅", "맘피한테 붙었어요."], ton: "schwerer|anziehen|schwupp",
        bild: function () {
          var V = ["", " v1", " v2", " v3", " v5", " v8"], kleid = F.EISKLEID.map(function (q, i) { var u = Math.atan2(q[1] - 130, q[0] - 100); return F.ziel(fels(q[0], q[1], q[2], q[3]), Math.cos(u) * 230, Math.sin(u) * 200, "|a-anflug" + V[(i * 5) % 6] + "|"); }).join("");
          var rund = [[34, 70, 0.4, 3], [100, 30, 0.34, 9], [300, 34, 0.4, 14], [372, 84, 0.44, 5], [24, 150, 0.36, 22], [382, 176, 0.36, 18], [70, 204, 0.3, 26], [330, 140, 0.3, 7]].map(function (q, i) { var dx = 200 - q[0], dy = 170 - q[1], m = Math.hypot(dx, dy); return g(l("M" + n(q[0] - dx / m * 24) + " " + n(q[1] - dy / m * 24) + " l" + n(-dx / m * 22) + " " + n(-dy / m * 22), "#fff", 4, 'opacity=".5"') + fels(q[0], q[1], q[2], q[3]), "", "a-zitter||") }).join("");
          return all(59, [[200, 170, 110]]) + F.schein(200, 196, 150, "#8fd0ff", 0.35) + rund + g(FL({ x: 58, y: 318, s: 0.5, augen: "stern", mund: "gross", klSchwanz: "|a-wedel|a-wedel" }), "", "||a-huepf") + g(X("dampfi", { x: 344, y: 320, s: 0.58, augen: "gross", brauen: "hoch", mund: "o", blick: [-8, -4], armL: [14, 104], armR: [186, 104], schatten: false }), "", "|a-ruck|a-lach") +
            g(statt(F.egalisator({ x: 200, y: 322, s: 1.04, tief: true, zahl: 999 }), F.egalisator({ x: 200, y: 322, s: 1.04, an: true, zahl: 20 }), 1, "d0") + g(helm({ x: 200, y: 265, s: 0.92, augen: "gross", brauen: "hoch", mund: "zaehne", armL: [12, 104], armR: [188, 104], schatten: false, vorne: weg(kleid + F.ziel(g(F.saftglas(24, 172, 0.42, W(-2, 6, 0.98, { augen: "gross", mund: "o", arme: true }), false, true), "rotate(-14 24 172)"), -190, 90, "|a-anflug v5|"), 1, "d3"), mienen: [[1, { augen: "auf", mund: "auf", blick: [6, 5] }, "d0"], [3, { augen: "froh", mund: "gross" }, "d3"]] }) + weg(F.ziel(EN(204, 61, 0.42, { dreh: -8 }), 150, -70, "|a-anflug v8|"), 1, "d3"), "", "a-schwer||a-dick"), "", "a-beben||");
        } },
      // 13: Mampfi hat einen Ring
      { de: ["Wirb-li dreht Mamp-fi.", "Das Eis wird ein Ring!", "Da-heim schaut Stamp-fi:", "„Der Sa-turn", "hat ein Ba-by!“"],
        en: ["Twirl-y spins Mamp-fi.", "The ice turns in-to a ring!", "At home, Stomp-y looks:", "“Sat-urn", "has a ba-by!”"],
        ko: ["빙글이가 맘피를 돌려요.", "얼음이 고리가 됐어요!", "집에서 쿵쿵이가 봐요.", "“토성이 아기를 낳았어!”"], ton: "wirbel|ringauf|staun",
        bild: function () {
          var M = [152, 204], R = 38, ring = function (teil) { return weg(F.eisring(teil, M[0], M[1], R, -10, { kl: "|a-ringwerd|" }), 1, "d4"); }, klumpen = function (zug, wie) { return nur(F.eiskleid(), zug, wie); };
          return all(61, [[150, 180, 120]]) + F.saturn(58, 62, 33, -13) + nur(e(152, 300, 92, 17, "none", rand("#ffc3a4", 5) + ' stroke-dasharray="34 26"') + e(152, 268, 116, 24, "none", rand("#dff4fd", 5) + ' stroke-dasharray="30 30"'), 1, "d3 kreist") + g(WI({ x: 152, y: 330, s: 0.56, augen: "froh", mund: "gross", armL: [22, 30], armR: [178, 30] }), "", "a-pirouette||a-lach") +
            ring("ganz") + g(helm({ x: 152, y: 238, s: 0.76, augen: "stern", mund: "gross", armL: [-2, 62], armR: [202, 62], beine: "sprung", schatten: false, vorne: klumpen(1, "d4") + klumpen(2, "d0"), mienen: [[1, { augen: "wirr", mund: "o" }, "d4"], [3, { augen: "froh", mund: "lach" }, "d3"]] }), "", "a-pirouette|a-schnauf|a-huepf") + ring("vorn") + weg(funkeln([[70, 226, 8], [128, 244, 9], [214, 226, 8], [246, 192, 7]], "|a-blitz%|"), 1, "d4") + EN(222, 208, 0.36, { dreh: -8, kl: "|a-huepf|" }) + g(FL({ x: 48, y: 316, s: 0.46, augen: "froh", mund: "gross", klSchwanz: "|a-wedel|a-wedel" }), "", "|a-huepf|") + g(X("dampfi", { x: 306, y: 320, s: 0.52, augen: "froh", mund: "gross", armL: [14, 84], armR: [186, 84], schatten: false }), "", "|a-lach|") + glas(368, 316, 0.42, { augen: "froh", mund: "auf" }, "|a-huepf2|") +
            g(k(316, 96, 74, "#ffffff") + F.kreisschnitt(316, 96, 69, F.nacht("#2a3370", "#6a69c0") + F.sterne([[270, 60, 2], [300, 44, 1.8], [336, 56, 2.2], [360, 84, 1.8], [286, 92, 1.6]]) + e(316, 186, 120, 46, "#6fae4a") + g(X("stampfi", { x: 290, y: 162, s: 0.46, augen: "gross", brauen: "hoch", mund: "gross", blick: [5, -5], armL: [0, 60], armR: [184, 96], schatten: false }), "", "||a-lach") + F.fernrohr(340, 118, 0.62, -34)) + k(262, 168, 9, "#ffffff") + k(250, 184, 5.500, "#ffffff"), "", "||a-pop") + nur(F.herz(296, 24, 0.7) + F.herz(372, 34, 0.55, "", "#ff9ec4"), 3, "d3");
        } },
      // 14: Flockis Rennbahn
      { de: ["Flo-cki holt das Eis heim.", "Nur ei-ne Lü-cke bleibt.", "„Ja, das war ich!“", "WUFF! Flo-cki freut sich:", "„Mei-ne Renn-bahn!“"],
        en: ["Flur-ry takes the ice back.", "On-ly one gap is left.", "“Yes, it was me!”", "WOOF! Flur-ry is hap-py:", "“My race-track!”"],
        ko: ["뭉치가 얼음을 데려가요.", "틈이 하나 남았어요.", "“맞아, 내가 그랬어!”", "*멍멍! 뭉치가 좋아해요.", "“내 달리기 트랙이야!”"], ton: "herde|gestanden|galopp",
        bild: function () {
          var S = [236, 118, 72, -13], lu = [244, 214], a0 = 96, q = 0.285, hund = function (zug) { return FL({ x: 0, y: 14, s: 0.36, augen: "froh", mund: "gross", beine: "lauf", klSchwanz: zug }); };
          // Flocki läuft in der Lücke im Kreis: außen dreht sich alles, innen dreht es sich zurück, so bleibt er aufrecht. Einmal hinter der Kugel gezeichnet und einmal davor; das vordere Bild ist nur zu sehen, solange er vorne ist
          var lauf = function (vorn) { return g(g(g(g(g(hund("|"), "scale(" + n(100 / S[2] * 100) / 100 + ") rotate(" + -S[3] + ")"), "scale(1 " + n(1 / q * 1000) / 1000 + ")"), "", "||a-runde zurueck"), "rotate(" + a0 + ") translate(229 0) rotate(" + -a0 + ")"), "", "||a-runde" ); };
          var bahn = function (vorn) { return g(g(lauf(vorn), "", vorn ? "||a-vornrum" : ""), "translate(" + S[0] + " " + S[1] + ") rotate(" + S[3] + ") scale(" + S[2] / 100 + " " + n(S[2] / 100 * q * 10000) / 10000 + ")"); };
          var heim = [[148, 0.19, 3], [130, 0.23, 11], [66, 0.23, 5], [50, 0.27, 8], [34, 0.2, 17], [17, 0.17, 21]].map(function (w, i) { var c = Math.cos(-13 * Math.PI / 180), s = Math.sin(-13 * Math.PI / 180), u = 2.02 * 72 * Math.cos(w[0] * Math.PI / 180), v = 2.02 * 72 * q * Math.sin(w[0] * Math.PI / 180), x = S[0] + u * c - v * s, y = S[1] + u * s + v * c; return F.ziel(fels(x, y, w[1], w[2]), 84 - x, 256 - y, "a-anflug" + ["", " v1", " v2", " v3", " v5", " v8"][i] + "||"); }).join("");
          return all(67, [[236, 118, 100]]) + rakete({ x: 34, y: 96, s: 0.29, dreh: -10 }) + F.saturn(S[0], S[1], S[2], S[3], { luecke: lu, hinten: nur(bahn(false), 3, "d3") }) + heim + bahn(true) + EN(368, 188, 0.44, { dreh: 8, kl: "|a-schwebt|" }) +
            g(X("dampfi", { x: 238, y: 320, s: 0.52, augen: "froh", mund: "gross", armL: [22, 92], armR: [178, 92], schatten: false, mienen: [[2, { augen: "halb", brauen: "hoch", mund: "klein", blick: [-8, 0] }, "d1"]] }), "", "|a-ruck|a-lach") + glas(298, 316, 0.42, { augen: "froh", mund: "auf" }, "||a-huepf") + g(WI({ x: 350, y: 318, s: 0.48, augen: "froh", mund: "gross", mienen: [[2, { augen: "halb", mund: "strich", blick: [-7, 0] }, "d1"]] }), "", "|a-ruck|a-lach") +
            g(helm({ x: 78, y: 316, s: 0.82, augen: "froh", mund: "schief", armL: [26, 152], armR: [180, 56], schatten: false, mienen: [[1, { augen: "gross", mund: "auf", blick: [8, -8] }, "d3"], [2, { augen: "gross", brauen: "sorge", mund: "schief", blick: [8, 0] }, "d1"], [2, { augen: "froh", mund: "gross" }, "v12 d2"], [3, { augen: "stern", mund: "auf", blick: [8, -8] }, "d3"]] }), "", "|a-nick v12|a-huepf");
        } }
    ],
    raetsel: [
      { seite: 2, de: ["Was ist weg?", "der Ring", "das Glas", "die Ra-ke-te"], en: ["What is gone?", "the ring", "the glass", "the rock-et"], ko: ["뭐가 없어졌어요?", "고리", "컵", "로켓"] },
      { seite: 7, de: ["Wer hat das Loch ge-ges-sen?", "Mamp-fi", "Damp-fi", "Schla-fi"], en: ["Who ate the hole?", "Mamp-fi", "Puff-y", "Snooz-y"], ko: ["누가 구멍을 냈어요?", "맘피", "모락이", "쿨쿨이"] },
      { seite: 8, de: ["Wer passt auf das Eis auf?", "Flo-cki", "Wirb-li", "O-ma"], en: ["Who looks af-ter the ice?", "Flur-ry", "Twirl-y", "Gran-ny"], ko: ["누가 얼음을 지켜요?", "뭉치", "빙글이", "할머니"] }
    ],
    malen: { de: "Du be-kommst auch ei-nen Ring. Wo-raus ist er? Mal ihn!", en: "You get a ring too! What is it made of? Draw it!", ko: "나도 고리가 생겼어요! 무엇으로 만들까요? 그려 봐요!" }
  });
})(FIGUREN);
