// insee.js — Buch „Mampfi sticht in See“ (Im Meer, Teil 1). Damit beginnt die Meer-Reihe: je Tiefe ein Buch. Aufbau eines Buchs: siehe buch.js.
// Jedes Bild hat drei Bewegungen, eine je Antippen, in der Reihenfolge des Textes; dazu drei Geräusche. Strand, Watt, Badewannen-Schiff, Zwicki, Krakenarm und Kommandozentrale stehen in meerland.js.
// Auf Seite 12 und 13 läuft eine eigene Musik (musik.js, „tiefe“).
//
// Was davon stimmt und was erfunden ist (Stand Dezember 2026):
//   Seite 3   Das Meer hat im Durchschnitt rund 35 Gramm Salz in jedem Liter, gutes Nudelwasser rund 10. Es ist also gut dreimal so salzig. Trinken sollte man es nicht.
//   Seite 4   Mehr als zwei Drittel der Erde sind Meer.
//   Seite 5   Eine Badewanne schwimmt wirklich, solange der Stöpsel drin ist: Sie verdrängt mehr Wasser, als sie wiegt. 2005 ist der Engländer Tim FitzHigham in einer Wanne aus Kupfer
//             über den Ärmelkanal gerudert, in rund neun Stunden (Thomas Crapper & Co., der Hersteller der Wanne).
//   Seite 6   An der Nordsee ist das Wasser zweimal am Tag weg. Den nassen Boden, der dann frei liegt, nennt man Watt.
//   Seite 7   Der Mond zieht am Wasser, die Sonne hilft ein wenig mit. So entstehen Ebbe und Flut.
//   Seite 8   Fast alle Krabben laufen seitwärts, weil sich die Gelenke ihrer Beine so am besten bewegen, ähnlich wie unsere Knie nur in eine Richtung (University of Texas, Marine Science Institute).
//   Seite 9   Nach rund sechs Stunden ist das Wasser wieder da. Wer im Watt wandert, muss deshalb rechtzeitig zurück.
//   Seite 10  „In See stechen“ sagen Seeleute, wenn sie losfahren. Mit einer Gabel hat das nichts zu tun. Auf Englisch heißt es „hit the waves“, dort haut Mampfi auf die Wellen; auf Koreanisch
//             ist rudern und umrühren dasselbe Wort, dort rührt er im Meer wie in einer Suppe.
//   Seite 11  Seekrank wird man, wenn Augen und Gleichgewicht einander widersprechen; so lautet jedenfalls die gängige Erklärung (planet-wissen.de).
//   Seite 12  Alles erfunden. An der Wand hängt schon der Plan vom Meereslaser, den Mampfi für die finsteren Bücher braucht: Dort darf das Licht die Tiere nicht blenden.
//   Seite 13  Fachleute teilen das Meer in fünf Schichten: bis 200 Meter, bis 1.000, bis 4.000, bis 6.000 und bis fast 11.000 Meter. Ab 1.000 Metern kommt kein Sonnenlicht mehr hin.
//   Seite 14  In einem Gurkenglas kann niemand tauchen. Aber Messgeräte schickt man wirklich in Kugeln aus dickem Glas bis ganz hinunter.
//
// Der Bogen: Mampfi hält das Meer für Nudelwasser und sucht die Nudeln, durch die ganze Reihe. „Das war ich nicht!“ sagt er auch am Mars und am Saturn; hier stimmt es (und er hält den Strohhalm in der Hand).
// Blinki ist rot, weil es sein Mond war: Er wohnt dort. An Bord gehen Mampfi, Dampfi, Schlafi, Blinki und Zwicki; Stampfi bleibt am Strand und hat keine Unterhose mehr.
// Zum Entdecken: ein Krakenarm (Klasse krakenarm). Er holt sich auf jedem Bild etwas: Schaufel, Kochlöffel, Socke, Hammer, Semmel, Muschel, Zahnbürste und auf Seite 13 Mampfis Gabel; auf Seite 10 bis 12 schaut er nur.
// Auf der letzten Seite winkt die Krake: acht Arme, acht Sachen, und Mampfis Hut hat sie auch.

(function (F) {
  "use strict";
  var e = F.e, k = F.k, r = F.r, p = F.p, l = F.l, g = F.g, n = F.n, nur = F.nur, weg = F.weg, statt = F.statt, rand = F.rand, X = F.monster, T = F.TINTE, mit = F.mit;
  var K = F.krakenarm, Z = F.zwicki, fisch = F.fischlein, gruen = F.ARTEN.mampfi.f.arm;

  // ---------- Bausteine für dieses Buch ----------
  function M(o) { return X("mampfi", mit({ kopf: F.papierhut() }, o)); }                                                     // Mampfi mit Papierhut
  function note(x, y, s, kl) { return F.setze(e(-7, 0, 6.5, 5, "#fff", rand(T, 2.5)) + l("M-1 -1 V-24 Q9 -20 8 -11", T, 3.4), { x: x, y: y, s: s || 1, kl: kl }, 0, 0); }      // jemand pfeift
  function salz(liste) { return liste.map(function (q, i) { return g(g(r(-q[2] / 2, -q[2] / 2, q[2], q[2], 1.5, "#fff", rand("#8fa9c4", 1.8)), "translate(" + q[0] + " " + q[1] + ") rotate(" + i * 34 + ")"), "", "|a-tropf" + ["", " v1", " v2", " v3"][i % 4] + "|"); }).join(""); }
  function angel(h, x, y, kl) { return g(h, "", kl).replace("<g", '<g style="transform-box:view-box;transform-origin:' + x + "px " + y + 'px"'); }      // dreht sich um den Punkt (x, y) im Bild
  function augenpaar(x, y, s, kl) { return g(k(x - 4 * s, y, 3.2 * s, "#fff") + k(x + 4 * s, y, 3.2 * s, "#fff") + k(x - 3.4 * s, y + 0.4, 1.4 * s, T) + k(x + 4.6 * s, y + 0.4, 1.4 * s, T), "", kl); }
  function sahne(x, y, R) { var h = "", i; for (i = 0; i < 10; i++) { var w = (i * 36 + 200) * Math.PI / 180, a = x + Math.cos(w) * R * 0.86, b = y + Math.sin(w) * R * 0.2; h += e(a, b, 17, 9.5, "#fff", rand("#cfd9e6", 2)) + e(a, b - 9, 11.5, 7.5, "#fff", rand("#cfd9e6", 2)) + e(a, b - 17, 6, 5, "#fff", rand("#cfd9e6", 2)) + (i % 2 ? "" : k(a, b - 25, 6.5, "#e5484d", rand("#a3282d", 1.8)) + k(a - 2, b - 27, 1.7, "#ffb3b5")); } return h; }      // Sahnetupfer und Kirschen rund um die Torte

  BUECHER.push({
    id: "insee", reihe: "meer", teil: 1, ort: "erde", farbe: "#8fdcf4", farbe2: "#17638f",
    titel: { de: ["Mamp-fi", "sticht in See"], en: ["Mamp-fi", "sets sail"], ko: ["바다로 간", "맘피"] },
    bild: function () {
      return F.himmel() + F.sonne(66, 58, 26) + F.wolke(182, 34, 0.8) + F.wolke(356, 70, 0.7) + F.meer(196, 1, "#7fd6f0", "#3a9fd2") + F.wellen([[18, 218, 30], [352, 212, 32]]) +
        F.wanne({ x: 206, y: 292, s: 0.98, dreh: -3, kl: "a-schaukeln", klHose: "a-flatter", crew: X("dampfi", { x: 84, y: -48, s: 0.72, augen: "froh", mund: "auf", armL: [8, 84], armR: [186, 60], schatten: false }) + M({ x: -72, y: -48, s: 0.86, augen: "stern", mund: "auf", armL: [6, 84], armR: [176, 158], armLvorn: true, handL: F.essgabel(2, 104, -8, 0.9), schatten: false }), vorn: Z({ x: 14, y: -84, s: 0.62, augen: "froh", scherL: [-50, -76], scherR: [50, -76] }) }) +
        F.meer(266, 0.82, "#6fd0ee", "#2b86c0") + F.fischlein(40, 296, 0.8, "#ffcf3d", "#f39a45", { kl: "a-huepf" }) + K(372, 270, 0.98, F.muschel(-3, -5, 0.86), { kl: "a-wink" });
    },
    woerter: [
      ["Meer", "sea", "바다", function () { var id = F.id("c"); return '<clipPath id="' + id + '">' + r(5, 5, 110, 110, 16, "#000") + '</clipPath><g clip-path="url(#' + id + ')">' + r(0, 0, 120, 60, 0, "#bfe8fb") + k(88, 30, 13, "#ffd75e") + r(0, 48, 120, 72, 0, "#4fb6e2") + p("M0 70 q15 -11 30 0 t30 0 t30 0 t30 0 V120 H0 Z", "#2f93c9") + l("M0 70 q15 -11 30 0 t30 0 t30 0 t30 0", "#fff", 5) + p("M0 95 q15 -9 30 0 t30 0 t30 0 t30 0 V120 H0 Z", "#1f6fae") + l("M12 57 q6 -5 12 0 t12 0 M70 58 q6 -5 12 0 t12 0", "#d9f3fc", 3) + "</g>"; }],
      ["Ba-de-wan-ne", "bath-tub", "욕조", function () { return g([[-46, -84, 9], [-28, -92, 13], [-6, -88, 11], [12, -96, 9], [28, -88, 12], [47, -84, 8]].map(function (q) { return k(q[0] * 2.2, q[1] * 1.04, q[2] * 2.1, "#fff", rand("#b9d3e6", 3)) + k(q[0] * 2.2 - q[2] * 0.7, q[1] * 1.04 - q[2] * 0.7, q[2] * 0.4, "#d9f3fc"); }).join(""), "translate(60 96) scale(.35)") + F.wanne({ x: 60, y: 98, s: 0.35, mast: false }); }],
      ["Un-ter-ho-se", "un-der-pants", "팬티", function () { return F.unterhose(60, 24, 0.68); }],
      ["Krab-be", "crab", "게", function () { return Z({ x: 60, y: 94, s: 0.9 }); }],
      ["Ga-bel", "fork", "포크", function () { return F.essgabel(38, 104, 24, 1.02); }],
      ["Gur-ke", "pick-le", "피클", function () { return F.gurke(60, 42, 2.3, -14) + F.gurke(62, 82, 2.3, 10); }]
    ],
    seiten: [
      // 3: Mampfi kostet das Meer
      { de: ["Mamp-fi kos-tet das Meer.", "SCHLÜRF! Sal-zig!", "Mamp-fi ruft:", "„Das ist Nu-del-was-ser!", "Wo sind die Nu-deln?“"],
        en: ["Mamp-fi tastes the sea.", "SLURP! Salt-y!", "Mamp-fi shouts,", "“This is noo-dle wa-ter!", "Where are the noo-dles?”"],
        ko: ["맘피가 바닷물을 맛봐요.", "*후루룩! 아, 짜!", "맘피가 외쳐요.", "“이건 국수 국물이야!", "국수는 어디 있어?”"], ton: "strohhalm|salzig|nudelfrage",
        bild: function () {
          var trinkt = F.strohhalm(93, 128, -48, 49, 8.2) + nur(l("M-46 50 L92 127", "#3fa9d6", 4.6, 'stroke-dasharray="10 6"'), 1, "d3 fliesst");
          return F.strand(112, 190, F.sonne(352, 46, 22) + F.wolke(262, 34, 0.7), 5, "a-ebbt||") + F.sandburg(66, 304, 0.8) + F.muschel(134, 300, 0.8, "#ffd6a8", -14) +
            g(weg(F.gedanke(112, 62, 172, 108, 220, 142, F.nudelteller(112, 76, 1.08, "||a-steig")), [1, 2], "d4"), "", "||a-bahn") + K(352, 176, 0.84, F.schaufel(-2, 12, 6, 0.8), { kl: "a-auftauch||a-wink" }) + e(116, 169, 14, 3.6, "#dff5fd") +
            g(X("mampfi", { x: 276, y: 300, s: 0.98, dreh: -6, augen: "gross", blick: [-7, 4], mund: "pust", brauen: "hoch", armL: [22, 128], armLvorn: true, armR: [178, 150], vorne: statt(trinkt, F.strohhalm(60, 146, -4, 26, 8.2), [2, 3], "d3") + k(38, 103, 12.7, gruen), mienen: [[2, { augen: "kneif", brauen: "sorge", mund: "zunge" }, "d3"], [3, { augen: "gross", brauen: "hoch", mund: "gross", blick: [-7, -5] }, "d3"]] }), "", "a-dick|a-nein|a-huepf") +
            nur(salz([[246, 250, 12], [226, 262, 11], [262, 268, 11], [240, 282, 10], [214, 240, 9]]), 2, "d3") + weg(l("M150 176 q-6 -8 -1 -15 M172 184 q-6 -8 -1 -15", "#5b8def", 3.4), [2, 3], "d3");
        } },
      // 4: Mampfi ist Abenteurer
      { de: ["Sind sie ganz tief un-ten?", "Da muss Mamp-fi hin!", "Hut auf den Kopf!", "Ga-bel in die Hand!", "Mamp-fi ist A-ben-teu-rer."],
        en: ["Are they deep down there?", "Mamp-fi must find them!", "Hat on! Fork in hand!", "Mamp-fi is an ex-plor-er."],
        ko: ["바다 깊은 곳에 있을까?", "맘피가 찾으러 갈 거예요!", "모자를 쓰고, 포크를 들고!", "맘피는 탐험가예요."], ton: "horchtief|hutplopp|abenteuer",
        bild: function () {
          return F.strand(136, 206, g(k(200, 128, 74, "#fff0b8", 'opacity=".7"'), "", "||a-gluehen") + g(F.sonne(200, 128, 50), "", "||a-gluehen") + F.wolke(58, 44, 0.8) + F.wolke(344, 54, 0.7)) +
            p("M60 322 Q120 262 200 260 Q284 262 340 322 Z", "#efd49a") + K(362, 200, 0.78, F.kochloeffel(-2, 8, 6, 66), { kl: "|a-auftauch|a-wink" }) +
            g(X("dampfi", { x: 62, y: 312, s: 0.52, augen: "stern", mund: "auf", armL: [6, 92], armR: [194, 92], mienen: [[1, { augen: "gross", brauen: "hoch", mund: "o", blick: [6, -6] }, "d3"]] }), "", "a-guck||a-huepf") + g(X("schlafi", { x: 344, y: 312, s: 0.5, dreh: 5 }), "", "|a-atmen|") + F.zzz(376, 232, 0.4, "|a-steig|") +
            g(X("mampfi", { x: 200, y: 280, s: 1.06, augen: "auf", blick: [6, -5], mund: "lach", armL: [46, 158], biegL: [-26, 0], armR: [184, 44], armRvorn: true, kopf: g(weg(F.papierhut(), 1, "d3"), "", "|a-plopp|"), handR: F.ziel(weg(F.essgabel(184, 62, 8, 0.8), [1, 2], "d3"), 150, 70, "||a-wurf"),
              mienen: [[1, { augen: "gross", brauen: "hoch", mund: "o", blick: [0, 9] }, "d3"], [2, { augen: "gross", mund: "auf", blick: [0, -8] }, "d1"], [3, { augen: "stern", mund: "auf" }, "d3"]] }), "", "a-guck|a-schnauf v5|a-held");
        } },
      // 5: Das Schiff
      { de: ["Schiff? Ei-ne Ba-de-wan-ne!", "Mast? Ein Be-sen!", "Se-gel? Ei-ne Un-ter-ho-se!", "Stamp-fi ruft: „Halt!", "Das ist mei-ne!“"],
        en: ["The ship? A bath-tub!", "The mast? A broom!", "The sail? Un-der-pants!", "Stomp-y shouts, “Stop!", "Those are mine!”"],
        ko: ["배는? 욕조예요!", "돛대는? 빗자루예요!", "돛은? 팬티예요!", "쿵쿵이가 외쳐요.", "“안 돼! 그거 내 팬티야!”"], ton: "wannenbau|hosenwind|halt",
        bild: function () {
          var ohne = function (h) { return weg(h, 1, "d3"); }, klammer = function (x, y) { return r(x - 2.6, y - 6, 5.2, 14, 1.6, "#ffcf3d", rand("#c9962f", 1.4)); };
          return F.strand(128, 184, F.wolke(66, 40, 0.8)) + l("M-4 58 Q200 108 404 56", "#a86b32", 3) + nur(F.unterhose(306, 77, 0.56, -7), 1, "d3") + klammer(277, 81) + klammer(335, 73) + F.socke(168, 84, 4, 0.72) + klammer(168, 83) + klammer(376, 63) +
            K(362, 178, 0.94, F.socke(-13, -4, 14, 0.86), { kl: "|a-auftauch|" }) +
            F.wanne({ x: 226, y: 304, s: 0.86, kl: "a-plumps||", klMast: "a-mast v5||", hose: ohne, klHose: "|a-entrollt|a-flatter", crew: g(M({ x: 92, y: -46, s: 0.6, augen: "froh", mund: "auf", armL: [22, 60], armR: [180, 150], schatten: false, mienen: [[1, { augen: "auf", mund: "auf", blick: [-8, -8] }, "d3"], [3, { augen: "gross", brauen: "sorge", mund: "zaehne", blick: [-9, 0] }, "d3"]] }), "", "|a-ruck|a-ducken") + ohne(l("M50 -108 L-52 -200", "#c58b52", 3.4)) }) +
            g(weg(X("stampfi", { x: 66, y: 310, s: 0.84, augen: "gross", brauen: "sorge", mund: "gross", blick: [5, -5], armL: [2, 62], armR: [198, 44], beine: "lauf" }), [1, 2], "d4"), "", "||a-reinl") + F.hammer(330, 306, 74, 0.5) + F.seestern(372, 300, 0.7);
        } },
      // 6: Wo ist das Meer?
      { de: ["Das Schiff ist fer-tig.", "A-ber wo ist das Meer?", "Es ist weg!", "Al-le schau-en Mamp-fi an.", "„Das war ich nicht!“"],
        en: ["The ship is read-y.", "But where is the sea?", "Gone!", "They all look at Mamp-fi.", "“It was not me!”"],
        ko: ["배를 다 만들었어요.", "그런데 바다가 없어요!", "바다가 어디 갔지?", "모두 맘피를 쳐다봐요.", "“나 아니야!”"], ton: "ebbe|verdacht|unschuld",
        bild: function () {
          var fort = { augen: "gross", brauen: "hoch", mund: "o" };
          return F.watt(118, [[196, 214, 60], [42, 300, 84], [368, 210, 46]], F.wolke(74, 40, 0.8) + F.wolke(330, 34, 0.7)) + F.seestern(60, 196, 0.5, 12) + F.muschel(388, 300, 0.7) + nur(F.flut(118, "#5cc8ea", "#3a9fd2", "a-ebbe||"), 1, "d4") +
            F.wanne({ x: 292, y: 186, s: 0.46, dreh: 7, kl: "a-strandet||" }) + nur(e(292, 185, 72, 8, "#50bae1") + l("M212 178 q10 -5 20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0", "#fff", 3.4), 1, "d1") + K(34, 298, 0.86, F.hammer(-2, -8, 4, 0.6), { kl: "||a-auftauch" }) +
            g(X("stampfi", { x: 306, y: 304, s: 0.62, augen: "halb", brauen: "boese", mund: "strich", blick: [-6, 0], armL: [40, 150], armR: [160, 150], mienen: [[1, mit(fort, { blick: [-2, -7] }), "d4"]] }), "", "|a-ruck|") + g(X("dampfi", { x: 234, y: 312, s: 0.56, augen: "halb", brauen: "boese", mund: "strich", blick: [-7, 0], armL: [52, 170], armR: [148, 170], mienen: [[1, mit(fort, { blick: [3, -7] }), "d4"]] }), "", "|a-ruck v1|") +
            g(X("blinki", { x: 368, y: 314, s: 0.5, augen: "auf", blick: [8, -11], mund: "pust", armL: [46, 160], armR: [154, 160] }), "", "|a-schnauf|a-wackel") + nur(note(352, 214, 0.8, "|a-steig|a-steig") + note(382, 206, 0.66, "|a-steig v3|a-steig v3"), [2, 3], "d3") +
            nur(p("M-10 -10 H410 V330 H-10 Z", "#070a24", 'opacity=".46"') + p("M82 -10 H174 L252 330 H4 Z", "#fff3c4", 'opacity=".26"') + e(128, 306, 100, 15, "#fff3c4", 'opacity=".34"'), 2, "d3") +
            g(M({ x: 128, y: 306, s: 0.92, augen: "gross", brauen: "sorge", mund: "zaehne", blick: [5, 0], armL: [8, 74], armR: [192, 82], handL: weg(F.strohhalm(8, 104, 8, 36, 9), 3, "d3"), armLvorn: true, hinten: nur(F.strohhalm(158, 150, 196, 2, 9), 3, "d3"), mienen: [[1, mit(fort, { blick: [6, -8] }), "d4"], [3, { augen: "kneif", mund: "gross" }, "d3"]] }), "", "|a-zitter|a-nein") + nur(F.tropfen(66, 186, 0.8) + F.tropfen(194, 184, 0.8) + F.tropfen(58, 212, 0.6), [2, 3], "d3");
        } },
      // 7: Der Mond war es
      { de: ["Blin-ki wird ganz rot:", "„Das war mein Mond!", "Er zieht am Meer.“", "Mamp-fi ruft hin-auf:", "„Gib es zu-rück!“"],
        en: ["Blink-y goes all red:", "“It was my moon!", "It pulls the sea.”", "Mamp-fi shouts up,", "“Give it back!”"],
        ko: ["깜빡이가 빨개졌어요.", "“내 달이 그랬어!", "달이 바다를 끌어당겨.”", "맘피가 달한테 외쳐요.", "“바다 돌려 줘!”"], ton: "rotwerd|mondzug|hinauf",
        bild: function () {
          var B = { x: 88, y: 308, s: 0.94, augen: "auf", blick: [8, -8], mund: "klein", brauen: "sorge", armL: [58, 148], armR: [142, 148], armLvorn: true, armRvorn: true };
          var berg = p("M-6 218 V176 Q50 178 96 150 Q132 126 160 88 Q176 66 200 66 Q190 78 194 92 Q176 132 146 164 Q104 206 40 218 Z", "#4fb6e2") + p("M-6 192 Q56 194 104 164 Q140 138 168 98 Q180 80 196 78 Q178 118 146 148 Q100 194 -6 208 Z", "#86d5f1") + l("M-6 176 Q50 178 96 150 Q132 126 160 88 Q176 66 200 66", "#fff", 5);
          return F.watt(206, [[206, 296, 74], [352, 232, 56]], F.wolke(66, 42, 0.8)) + g(berg, "", "|a-flutberg|") + g(l("M212 70 L252 78 M210 88 L250 94 M206 54 L250 62", "#fff", 3.4, 'stroke-dasharray="7 9"'), "", "|a-fliesst|") + g(F.mond(306, 86, 54), "", "|a-gluehen|a-nein") + F.seestern(160, 262, 0.6, 20) +
            K(202, 294, 0.84, F.semmel(-3, -5, 0.66), { kl: "a-auftauch||" }) + g(X("blinkirot", B) + nur(X("blinki", mit(B, { schatten: false, augen: "gross", mund: "o" })), 1, "daemmert"), "", "a-zitter|a-nick|") +
            g(M({ x: 302, y: 310, s: 0.86, augen: "auf", brauen: "boese", mund: "gross", blick: [0, -8], armL: [6, 88], armR: [184, 56], armRvorn: true, handR: F.essgabel(184, 74, -2, 0.72), mienen: [[1, { augen: "gross", brauen: "hoch", mund: "o", blick: [-8, 0] }, "d3"], [2, { augen: "gross", brauen: "hoch", mund: "auf", blick: [-3, -9] }, "d3"]] }), "", "|a-guck|a-huepf") + nur(F.striche(302, 238, 92, 112, 5, -128, -72, "#ffcf3d", 5), 3, "d2 v1");
        } },
      // 8: Zwicki
      { de: ["ZWICK! Was war das?", "Das ist Zwi-cki.", "Zwi-cki ist ei-ne Krab-be.", "Sie geht nur seit-wärts:", "Links! Links! Links!"],
        en: ["NIP! What was that?", "This is Nip-py.", "Nip-py is a crab.", "She on-ly walks side-ways:", "Left! Left! Left!"],
        ko: ["*꼬집! 이게 뭐지?", "얘는 꼬집이예요.", "꼬집이는 작은 게예요.", "옆으로만 걸어요.", "왼쪽! 왼쪽! 왼쪽!"], ton: "zwick|scheren|seitwaerts",
        bild: function () {
          var spur = "", i; for (i = 0; i < 5; i++) spur += g(l("M" + (306 + i * 21) + " " + (296 + (i % 2) * 8) + " l5 5 M" + (315 + i * 21) + " " + (294 + (i % 2) * 8) + " l5 5", "#a08458", 3.4), "", "||a-bahn " + ["w9", "w7", "w5", "w3", "w1"][i]);
          return F.watt(96, [[52, 294, 88], [322, 146, 70], [92, 140, 46]], F.wolke(300, 38, 0.8)) + spur + K(42, 290, 0.88, F.muschel(-3, -5, 0.86), { kl: "|a-auftauch|" }) +
            nur(F.striche(192, 268, 24, 40, 7, -70, 70, "#ff5f5f", 5.5), 1, "d1 v5") + e(140, 304, 50, 6, "rgba(60,40,20,.16)") +
            g(X("mampfi", { x: 140, y: 254, s: 1.08, augen: "kneif", mund: "gross", traenen: true, armL: [-6, 62], armR: [206, 62], beine: "sprung", kopf: g(g(F.papierhut(), "translate(0 -26) rotate(-9 100 60)"), "", "a-hutflug||"), schatten: false, mienen: [[1, { augen: "froh", mund: "lach" }, "d0"], [2, { augen: "gross", brauen: "hoch", mund: "o", blick: [7, 8], traenen: true }, "d3"], [3, { augen: "auf", brauen: "hoch", mund: "o", blick: [8, 8] }, "d3"]] }), "", "a-hochspring||a-schnauf") +
            g(Z({ x: 262, y: 302, s: 1, scherL: [-60, -42], wL: -74, scherR: [52, -62], augen: "auf", blick: [-4, -3], mund: "lach", mienen: [[2, { scherL: [-52, -68], scherR: [52, -68], wL: 10, wR: -10, augen: "froh", mund: "auf" }, "d3"], [3, { scherL: [-56, -58], scherR: [54, -60], augen: "auf", blick: [-5, 0], mund: "lach" }, "d3"]] }), "", "a-zwickt|a-huepf|a-seitwaerts");
        } },
      // 9: Das Meer kommt zurück
      { de: ["Das Meer kommt zu-rück!", "Erst bis zum Zeh.", "Dann bis zum Po-po.", "Das Schiff wa-ckelt.", "PLATSCH! Es schwimmt!"],
        en: ["The sea comes back!", "First up to his toes.", "Then up to his bot-tom.", "The ship wob-bles.", "SPLASH! It floats!"],
        ko: ["바다가 돌아와요!", "먼저 발가락까지.", "그다음 엉덩이까지.", "배가 흔들흔들해요.", "*철썩! 배가 떴어요!"], ton: "flut|kalt|aufschwimm",
        bild: function () {
          return F.watt(178, [[330, 232, 60], [30, 220, 44]], F.wolke(60, 38, 0.8) + F.wolke(356, 60, 0.6)) + F.flut(178, "#7fd6f0", "#3a9fd2", "a-flut||") + weg(F.wellen([[30, 206, 30], [330, 196, 34], [366, 226, 28]]), 1, "d3") +
            F.wanne({ x: 254, y: 262, s: 0.84, dreh: -5, kl: "a-steht|a-steht|a-aufschwimm", crew: X("dampfi", { x: 98, y: -52, s: 0.56, augen: "froh", mund: "auf", armL: [8, 80], armR: [192, 70], schatten: false, kl: "||a-lach v12", mienen: [[[1, 2], { augen: "gross", brauen: "hoch", mund: "o", blick: [-6, 4] }, "d3"]] }) + X("schlafi", { x: -34, y: -46, s: 0.5, armL: null, armR: null, schatten: false }) + X("blinki", { x: 36, y: -54, s: 0.46, augen: "stern", mund: "auf", armL: null, armR: null, schatten: false }), vorn: Z({ x: -100, y: -84, s: 0.58, augen: "froh", scherL: [-54, -74], scherR: [54, -74], kl: "||a-huepf" }) }) +
            F.ziel(F.meer(240, 0.62, "#8fdcf4", "#3a9fd2"), 0, 64, "a-flutfuss|a-flutpo|") + weg(g(F.spritzer(146, 252, 0.34), "", "||a-platsch v12"), [1, 2], "d3") + weg(K(370, 262, 0.92, F.zahnbuerste(-1, 4, 4, 0.78), { kl: "||a-auftauch" }), [1, 2], "d3") +
            g(M({ x: 70, y: 316, s: 0.9, augen: "gross", brauen: "hoch", mund: "o", blick: [2, 9], armL: [-4, 66], armR: [204, 66], schatten: false, mienen: [[1, { augen: "auf", mund: "auf", blick: [6, -6] }, "d1"], [1, { augen: "froh", mund: "auf" }, "v12 d2"], [2, { augen: "kneif", mund: "gross" }, "v8 d2"], [3, { augen: "stern", mund: "auf" }, "v12 d2"]] }), "", "a-schnauf v12|a-schreck v8|a-lach v12") + F.ziel(F.meer(270, 0.66, "#8fdcf4", "#2f93c9"), 0, 33, "a-flutfuss|a-flutpo|");
        } },
      // 10: In See stechen. Auf Koreanisch rührt Mampfi um, weil rudern und umrühren dort dasselbe Wort ist
      { de: ["Damp-fi ruft:", "„Wir ste-chen in See!“", "Mamp-fi holt die Ga-bel.", "PIKS! PIKS! PIKS!", "Das Meer macht BLUBB."],
        en: ["Puff-y calls,", "“Let us hit the waves!”", "Mamp-fi gets his fork.", "SLAP! SLAP! SLAP!", "The sea goes BLUB."],
        ko: ["모락이가 외쳐요.", "“다 같이 노를 저어!”", "맘피는 포크로 저어요.", "*휘휘! *휘휘! *휘휘!", "바다가 *뽀글뽀글!"], ton: "schiffshorn|piks|meerblubb",
        bild: function () {
          var insel = p("M318 156 Q354 134 404 140 V160 H318 Z", "#f7e2b2") + g(X("stampfi", { x: 368, y: 146, s: 0.32, augen: "auf", brauen: "sorge", mund: "auf", armL: [-4, 60], armR: [150, 150], schatten: false, kleid: p("M18 118 Q100 134 182 118 V172 Q100 188 18 172 Z", "#ff8fb0") }), "", "a-wackel||"), ko = F.spr === "ko";
          return F.himmel() + F.wolke(70, 40, 0.8) + F.sonne(300, 40, 18) + r(0, 148, 400, 60, 0, "#7fd6f0") + insel + F.wellen([[24, 164, 28], [280, 170, 30], [360, 168, 26]]) +
            F.wanne({ x: 226, y: 244, s: 0.84, kl: "||a-schaukeln", klHose: "a-flatter||", crew: g(X("dampfi", { x: 62, y: -48, s: 0.64, augen: "froh", mund: "gross", armL: [-14, 78], armLvorn: true, armR: [176, 160], schatten: false, mienen: [[2, { augen: "halb", brauen: "hoch", mund: "klein", blick: [-8, 3] }, "d3"], [3, { augen: "gross", brauen: "hoch", mund: "o", blick: [-6, 6] }, "d3"]] }), "", "a-schnauf||") + F.qualm([[98, -168, 6], [106, -182, 9], [118, -200, 12]], "a-steig||"), vorn: Z({ x: -36, y: -84, s: 0.55, augen: "gross", mund: "o", blick: [-4, 3], kl: "|a-huepf|a-ducken" }) }) +
            F.meer(206, 0.86, "#5cc8ea", "#1b6fae") + p("M104 208 Q226 262 348 208 Z", "rgba(255,255,255,.22)") + (ko ? nur(l("M10 214 q28 -13 58 0 q-22 15 -46 4 q14 -8 30 -1", "#fff", 4), 2, "d3") : "") +
            g(M({ x: 138, y: 206, s: 0.66, dreh: -34, augen: "froh", mund: "auf", armL: [-22, 116], armLvorn: true, armR: [178, 160], schatten: false, handL: F.essgabel(-34, 124, 196, 0.86), mienen: [[1, { augen: "auf", mund: "auf", blick: [8, -4] }, "d3"], [3, { augen: "gross", brauen: "hoch", mund: "o", blick: [6, 8] }, "d3"]] }), "", ko ? "|a-ruehr|" : "|a-piks|") + g(F.spritzer(38, 218, 0.26), "", "|a-spritzt|") +
            fisch(76, 284, 1.2, "#ff8f5e", "#fff", { augen: "halb", dazu: l("M9 -15 L24 -10", T, 2.8), kl: "|a-schreck|a-nein" }) + g(F.blasen([[118, 266, 7], [130, 246, 10], [116, 232, 5], [208, 292, 6], [222, 274, 9], [330, 270, 5]]), "", "||a-steig") + nur(g(F.blasen([[238, 244, 34]]), "", "||a-blubb"), 3, "d3") + K(376, 226, 0.9, "", { spiegel: true, kl: "a-auftauch||" });
        } },
      // 11: Links, links, links
      { de: ["Zwi-cki ist am Steu-er.", "Das Schiff fährt jetzt so:", "Links! Links! Links!", "Damp-fi wird ganz grün.", "Mamp-fi ist im-mer grün."],
        en: ["Nip-py is at the wheel.", "The ship goes like this:", "Left! Left! Left!", "Puff-y turns green.", "Mamp-fi is al-ways green."],
        ko: ["꼬집이가 배를 몰아요.", "배가 이렇게 가요.", "왼쪽! 왼쪽! 왼쪽!", "모락이가 초록색이 됐어요.", "맘피는 원래 초록색이에요."], ton: "kurbel|linksum|seekrank",
        bild: function () {
          var D = { x: 6, y: -50, s: 0.74, armL: [66, 168], armR: [134, 168], schatten: false }, gelb = X("dampfi", mit(D, { augen: "gross", brauen: "hoch", mund: "zaehne", blick: [-5, 0] }));
          return F.himmel() + F.wolke(330, 40, 0.8) + F.wolke(82, 56, 0.6) + F.meer(172, 1, "#7fd6f0", "#3a9fd2") + F.wellen([[20, 196, 30], [340, 190, 34]]) + F.wind([[396, 118, 34], [400, 146, 26], [398, 226, 30]], "#fff", 6) +
            g(F.wanne({ x: 198, y: 280, s: 0.94, dreh: 5, klHose: "|a-flatter|", crew: g(weg(X("dampfigruen", mit(D, { augen: "wirr", mund: "voll", brauen: "sorge" })) + F.sternchen(6, -196, 46, 4, "||a-kreisen"), [1, 2], "d4") + nur(gelb, [1, 2], "d4") + nur(gelb, 3, "daemmert"), "", "||a-schwindel") + g(M({ x: -92, y: -46, s: 0.72, augen: "froh", mund: "voll", armL: [34, 116], armLvorn: true, armR: [166, 160], handL: F.semmel(26, 118, 1), schatten: false }), "", "||a-kauen"),
              vorn: l("M112 -82 V-104", "#8fa3b6", 7) + F.hahnrad(112, -122, 28, 18, "#ff6f61", "a-wirbel|a-ruck|") + Z({ x: 112, y: -132, s: 0.72, augen: "stern", mund: "auf", scherL: [-34, -74], scherR: [34, -74], wL: 16, wR: -16, kl: "a-lach||" }) }), "", "|a-linksum|") +
            F.meer(258, 0.86, "#5cc8ea", "#2378b6") + g(F.spritzer(48, 262, 0.5), "", "|a-spritzt|") + K(362, 292, 0.92, "", { spiegel: true, kl: "||a-auftauch" });
        } },
      // 12: Die Kommandozentrale in der Wanne
      { de: ["Die Wan-ne ist klein.", "In-nen ist sie rie-sig!", "Damp-fi dreht am Hahn.", "Kommt da Was-ser? Nein!", "Da kommt ei-ne Kar-te!"],
        en: ["The bath-tub is small.", "In-side it is huge!", "Puff-y turns the tap.", "Wa-ter? No!", "Out comes a map!"],
        ko: ["욕조는 작아요.", "그런데 안은 아주 커요!", "모락이가 수도꼭지를 돌려요.", "물이 나와요? 아니요!", "지도가 나와요!"], ton: "innenweit|hahndreh|kartenregen", musik: "tiefe",
        bild: function () {
          var draussen = F.himmel() + F.sonne(334, 56, 22) + F.wolke(74, 50, 0.9) + F.meer(190, 1, "#7fd6f0", "#3a9fd2") + F.wanne({ x: 200, y: 264, s: 0.8 }) + F.meer(240, 0.8, "#6fd0ee", "#2b86c0");
          var arm = '<g class="krakenarm">' + g(F.arm("M20 146 C26 122 40 126 44 108 C46 96 60 92 66 102 C70 110 62 116 56 112", 9, [[36, 126, 2.4], [43, 112, 2.4], [50, 99, 2.4], [62, 99, 2.4]]), "", "|a-wink|") + "</g>";
          var karte = e(200, 214, 66, 14, "none", rand("#bffff6", 2.4)) + e(200, 214, 44, 9, "none", rand("#bffff6", 1.8)) + l("M150 160 q12 -9 25 0 t25 0 t25 0 t25 0 M160 184 q10 -7 20 0 t20 0 t20 0 t20 0", "#d8fffa", 3.4) + k(178, 130, 3, "#fff") + k(214, 112, 2.4, "#fff") + k(226, 142, 3, "#fff") + k(190, 98, 2, "#fff");
          return draussen + g(F.wannenraum({ strahl: 0.55, klStrahl: "||a-dusche", klDusche: "|a-zitter v5|", licht: function (h) { return weg(h, [1, 2], "d4"); }, luke1: arm, luke2: fisch(340, 108, 0.6, "#ffcf3d", "#f39a45", { spiegel: true, kl: "a-ziehl||" }), plan: F.laserplan(268, 126, 0.5, 4), karte: g(karte, "", "||a-kartenfall"),
            hinten: nur(g(F.tropfen(200, 70, 0.8), "", "|a-einzeltropfen|"), 2, "d3"),
            vorne: F.hahnpult(338, 306, 1.12, "|a-wirbel|") + g(X("dampfi", { x: 240, y: 314, s: 0.78, augen: "froh", mund: "auf", armL: [14, 150], armR: [212, 70], armRvorn: true, biegR: [4, 16], schatten: false, mienen: [[1, { augen: "auf", mund: "auf", blick: [-6, -4] }, "d4"], [2, { augen: "kneif", mund: "zaehne" }, "d2"]] }), "", "|a-druecken|a-lach") +
              g(X("blinki", { x: 158, y: 314, s: 0.54, glimmt: "ruhig", augen: "stern", mund: "auf", schatten: false, mienen: [[2, { augen: "gross", mund: "o", blick: [3, -10] }, "d3"]] }), "", "||a-huepf") + g(M({ x: 74, y: 316, s: 0.9, augen: "stern", mund: "auf", armL: [6, 96], armR: [194, 88], schatten: false, mienen: [[2, { augen: "gross", brauen: "hoch", mund: "klein", blick: [8, -9] }, "d3"]] }), "", "|a-guck|a-huepf") + Z({ x: 306, y: 318, s: 0.5, augen: "gross", mund: "o", blick: [-3, -4], kl: "|a-huepf|" }) }), "", "a-innen||");
        } },
      // 13: Das Meer hat fünf Schichten
      { de: ["Da ist das gan-ze Meer!", "Es hat fünf Schich-ten.", "O-ben hell, un-ten fins-ter.", "Mamp-fi ruft: „Tor-te!", "Die will ich es-sen!“"],
        en: ["The whole sea!", "It has five lay-ers.", "Light on top, dark be-low.", "Mamp-fi shouts, “Cake!", "I want to eat it!”"],
        ko: ["바다가 다 보여요!", "바다는 다섯 층이에요.", "위는 밝고, 아래는 깜깜해요.", "맘피가 외쳐요. “케이크다!", "내가 먹을래!”"], ton: "schichten|finster|torte", musik: "tiefe",
        bild: function () {
          var schnee = [[178, 160], [206, 168], [234, 160], [262, 167]].map(function (q) { return l("M" + q[0] + " " + (q[1] - 5) + " v10 M" + (q[0] - 4.4) + " " + (q[1] - 2.5) + " l8.8 5 M" + (q[0] - 4.4) + " " + (q[1] + 2.5) + " l8.8 -5", "#fff", 1.7); }).join("");
          var zeichen = [fisch(188, 110, 0.44, "#ffcf3d", "#f39a45") + fisch(252, 108, 0.44, "#ff8f5e", "#fff", { spiegel: true }), g(F.schein(246, 134, 15, "#fff3a8", 1), "", "|a-gluehen|") + fisch(246, 134, 0.46, "#9fbdf2", "#5c7fc4", { spiegel: true }) + g(F.schein(196, 136, 12, "#8ff4ff", 0.9), "", "|a-gluehen|") + k(196, 136, 3, "#d8ffff"), schnee,
            weg(F.gurke(190, 195, 0.62, 6) + F.gurke(222, 199, 0.7, -4) + F.gurke(256, 194, 0.6, 5), 2, "d3") + nur(augenpaar(196, 195, 1, "|a-funkel|") + augenpaar(250, 196, 1.1, "|a-funkel|"), 2, "d3 v5"),
            weg([186, 196, 206, 216, 226].map(function (x, i) { return F.nudel("M" + x + " 236 q-4 -7 0 -13 t0 " + (-6 - i % 2 * 4), 3); }).join("") + F.t(248, 233, "?", 24, "#ffe08a"), 2, "d3") + nur(augenpaar(214, 226, 1.3, "|a-funkel|"), 2, "d3 v8")];
          return F.wannenraum({ strahl: 0.5, breit: true, luke2: fisch(340, 104, 0.6, "#ff8f5e", "#fff", { spiegel: true }),
            karte: F.meerestorte(206, 86, 104, 132, zeichen, function (i) { return "a-stapel " + ["w8", "w6", "w4", "w2", "w1"][i] + "||a-schnauf"; },
              function (i, umriss) { return nur(p(umriss, i ? "#03061c" : "#ffffff", 'opacity="' + [0.5, 0.1, 0.42, 0.7, 0.86][i] + '"'), 2, "d3 " + ["v1", "v1", "v2", "v3", "v5"][i]); }, nur(sahne(206, 86, 104), 3, "d3") + g(F.wanne({ x: 146, y: 92, s: 0.17 }), "", "|a-schaukeln|")) + nur(p("M180 58 L116 92 H296 L220 58 Z", "#fff6c9", 'opacity=".6"'), 2, "d3"),
            vorne: g(X("blinki", { x: 236, y: 330, s: 0.42, glimmt: "ruhig", augen: "gross", mund: "o", blick: [-2, -8], schatten: false }), "", "a-huepf||") + g(X("dampfi", { x: 344, y: 336, s: 0.74, augen: "auf", mund: "auf", blick: [-6, -6], armL: [-10, 74], armLvorn: true, schatten: false, mienen: [[3, { augen: "gross", brauen: "hoch", mund: "o", blick: [-8, -2] }, "d3"]] }), "", "a-nick||a-ruck") +
              '<g class="krakenarm">' + g(F.arm("M-8 316 C16 312 2 288 14 278 C24 270 36 274 34 262 C32 254 22 256 24 262", 10, [[2, 312, 2.4], [8, 298, 2.4], [13, 283, 2.4], [24, 273, 2.4]]), "", "||a-angelt") + "</g>" +
              g(M({ x: 104, y: 338, s: 0.82, augen: "stern", mund: "zunge", armL: [4, 92], armLvorn: true, armR: [184, 160], handL: F.essgabel(2, 112, -4, 0.84), schatten: false, mienen: [[1, { augen: "gross", brauen: "hoch", mund: "o", blick: [8, -8] }, "d3"], [2, { augen: "gross", brauen: "hoch", mund: "klein", blick: [8, -4] }, "d3"], [3, { augen: "herz", mund: "gross" }, "d3"]] }), "", "||a-biss") });
        } },
      // 14: Abtauchen
      { de: ["Mamp-fi isst al-le Gur-ken.", "RÜLPS! Das Glas ist leer.", "Al-le klet-tern hin-ein.", "BLUBB! Sie tau-chen ab.", "Da win-ken acht Ar-me!"],
        en: ["Mamp-fi eats the pick-les.", "BURP! The jar is emp-ty.", "They all climb in.", "BLUB! Down they go.", "Eight arms wave!"],
        ko: ["맘피가 피클을 다 먹어요.", "*꺼억! 유리병이 비었어요.", "모두 유리병에 들어가요.", "*뽀글뽀글! 내려가요.", "팔 여덟 개가 인사해요!"], ton: "gurkenmampf|abtauch|achtarme",
        bild: function () {
          // acht Arme, acht Sachen: [Pfad, Saugnäpfe, Sache, Ansatz am Kopf]
          var arme = [["M262 206 C228 210 246 162 226 150", [[246, 205], [237, 188], [236, 168]], F.schaufel(224, 154, -14, 0.8), [264, 206]], ["M262 220 C238 238 236 204 214 212", [[248, 225], [234, 217]], F.kochloeffel(216, 210, -50, 44), [264, 218]],
            ["M268 230 C246 264 240 238 222 256", [[254, 246], [238, 248]], F.socke(220, 254, 16, 0.86), [270, 228]], ["M282 236 C278 264 254 258 260 284", [[277, 252], [263, 266]], F.semmel(258, 312, 0.74), [282, 232]],
            ["M302 236 C306 264 330 260 318 284", [[307, 252], [321, 265]], F.muschel(318, 314, 0.92, "#ffd6a8"), [302, 232]], ["M316 230 C338 262 350 234 362 256", [[330, 246], [348, 245]], F.hammer(364, 262, 24, 0.66), [314, 228]],
            ["M322 220 C346 238 350 200 374 210", [[336, 225], [352, 215]], F.zahnbuerste(374, 222, 12, 0.86), [320, 218]], ["M322 206 C356 206 338 164 360 150", [[338, 204], [347, 188], [348, 170]], F.essgabel(360, 160, 10, 0.8), [320, 206]]].map(function (a, i) {
            return '<g class="krakenarm">' + angel(a[2] + F.arm(a[0], 13, a[1].map(function (q) { return [q[0], q[1], 2.8]; })), a[3][0], a[3][1], "||a-armwink" + [" v5", " v8", " v5", " v8", " v8", " v5", " v8", " v5"][i]) + "</g>"; }).join("");
          var gurken = [[4, 40], [34, 52], [18, 14], [48, 20], [30, -14], [54, -20], [6, -32]].map(function (q, i) { return F.ziel(F.gurke(q[0], q[1], 0.86, i * 47 % 60 - 30), -36 - q[0], 28 - q[1], "a-verputzt w" + [1, 3, 2, 5, 4, 7, 6][i] + "||"); }).join("");
          var kommt = function (h, w) { return g(weg(h, 1, "d4"), "", "|a-stapel " + w + "|"); };
          return F.grund("#7fe0f5", "#1a6fae") + '<g opacity=".34">' + p("M120 0 H176 L96 320 H0 Z M236 0 H276 L262 320 H190 Z M330 0 H384 L420 320 H336 Z", "#fff") + "</g>" + p("M-4 0 H404 V12 q-20 9 -40 0 t-40 0 t-40 0 t-40 0 t-40 0 t-40 0 t-40 0 t-40 0 t-40 0 t-40 0 Z", "#d9f6fd") +
            p("M34 6 H214 Q212 34 190 46 H58 Q36 34 34 6 Z", "#fff", rand("#a9bfd3", 3)) + p("M62 45 q-2 10 -11 12 q13 6 23 -12 Z M186 45 q2 10 11 12 q-13 6 -23 -12 Z", "#f3b73c", rand("#c9962f", 2)) + F.nudel("M124 46 q-8 14 0 28 t0 26", 6, "|a-seil|") +
            g(weg(arme + F.krake({ x: 292, y: 180, s: 0.92, augen: "auf", blick: [-6, 0], mund: "auf", mienen: [[3, { augen: "froh", mund: "gross" }, "d4"]], kopf: g(g(F.papierhut(8), "translate(-64 -120) scale(.64)"), "", "||a-huepf v8") }), [1, 2], "d4"), "", "||a-heran") +
            F.gurkenglas({ x: 96, y: 178, s: 0.9, kl: "|a-abtauch|a-schwebt", inhalt: kommt(X("blinki", { x: 2, y: 36, s: 0.42, augen: "stern", mund: "auf", armL: null, armR: null, schatten: false }), "w2") + kommt(X("dampfi", { x: 46, y: 50, s: 0.46, augen: "froh", mund: "auf", armL: null, armR: null, schatten: false, mienen: [[3, { augen: "gross", brauen: "hoch", mund: "o", blick: [6, 0] }, "d2"]] }), "w3") + kommt(X("schlafi", { x: 34, y: 86, s: 0.42, dreh: -6, armL: null, armR: null, schatten: false }), "w4") +
              g(X("mampfi", { x: -36, y: 74, s: 0.62, augen: "auf", mund: "zunge", blick: [6, 0], armL: null, armR: null, schatten: false, mienen: [[1, { augen: "froh", mund: "gross" }, "d4"], [3, { augen: "gross", brauen: "hoch", mund: "o", blick: [7, 0] }, "d2"]] }), "", "a-ruelps w10|a-stapel w1|") + nur(gurken, 1, "d4"), vorn: Z({ x: -20, y: -81, s: 0.62, augen: "gross", mund: "o", blick: [5, 2], kl: "a-huepf w10||a-schreck v5" }) }) +
            nur(g(F.blasen([[84, 88, 9], [104, 74, 12], [70, 70, 7], [116, 96, 6]]), "", "a-steig w10||"), 1, "d2 w10") + g(F.blasen([[22, 92, 7], [14, 122, 9], [204, 104, 6], [212, 84, 9], [24, 292, 8], [180, 290, 5], [386, 66, 7]]), "", "|a-steig v12|") + fisch(66, 294, 0.7, "#ffcf3d", "#f39a45", { kl: "|a-schwebt|" }) + fisch(330, 44, 0.6, "#ff8f5e", "#fff", { spiegel: true, kl: "|a-ziehl|" });
        } }
    ],
    raetsel: [
      { seite: 3, de: ["Was ist das Se-gel?", "ei-ne Un-ter-ho-se", "ein Tuch", "ein Hut"], en: ["What is the sail?", "un-der-pants", "a sheet", "a hat"], ko: ["돛은 뭐예요?", "팬티", "수건", "모자"] },
      { seite: 5, de: ["Wer zieht am Meer?", "der Mond", "Mamp-fi", "der Wind"], en: ["Who pulls the sea?", "the moon", "Mamp-fi", "the wind"], ko: ["누가 바다를 끌어당겨요?", "달", "맘피", "바람"] },
      { seite: 6, de: ["Wie geht Zwi-cki?", "seit-wärts", "rück-wärts", "gar nicht"], en: ["How does Nip-py walk?", "side-ways", "back-wards", "on her head"], ko: ["꼬집이는 어떻게 걸어요?", "옆으로", "뒤로", "거꾸로"] }
    ],
    malen: { de: "Was ist ganz un-ten im Meer? Mal es!", en: "What is at the bot-tom of the sea? Draw it!", ko: "바다 맨 밑에는 뭐가 있을까요? 그려 봐요!" }
  });
})(FIGUREN);
