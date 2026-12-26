// kunst.js — Buch „Mampfi ist Kunst“ (Auf der Erde). Will besucht mit Mampfi Onkel Chrissy und Tante Petzi in der Steiermark. Aufbau eines Buchs: siehe buch.js.
// Menschen, Katzen, Herrenhaus, Klapotetz, Kunst, Werkstatt und Jause stehen in hausland.js. Jedes Bild hat drei Bewegungen, eine je Antippen, in der Reihenfolge des Textes; dazu drei Geräusche.
//
// Der Bogen: Mampfi beißt in ein gemaltes Käsebild und muss sich als Kunst ausgeben. Onkel Chrissy hat die Brille auf der Stirn und merkt nichts; er restauriert ihn. Ab da gelten die Regeln der Kunst:
// Kunst sagt nichts, lacht nicht, isst nichts – bis zum Rülpser: „Kunst rülpst nicht!“ Tante Petzi hat ihre Brille auf der Nase und sieht alles. „Das war ich nicht!“ sagt diesmal Will, und bei ihm stimmt es.
// Zum Entdecken: zwei dicke, grau getigerte Katzen (Klasse katze), beide auf jedem Bild. Auf Seite 11 haben sie die Wurst, nach der niemand fragt, und auf Seite 14 trägt die eine die Brille.
//
// Was davon stimmt:
//   Seite 3   Der Klapotetz ist eine Windmühle aus Holz mit meist acht Flügeln. Er klappert von Jakobi (25. Juli) bis Martini (11. November), damit die Vögel die Trauben in Ruhe lassen (austria-forum.org, steiermark.com).
//   Seite 6   Auf gemaltes Essen fällt man schon lange herein: Der Grieche Zeuxis soll vor rund 2.400 Jahren Trauben so echt gemalt haben, dass die Vögel daran pickten (Plinius, Naturgeschichte).
//   Seite 9   Restauratoren klopfen alte Wandbilder wirklich vorsichtig ab: Wo es hohl klingt, hat sich etwas gelöst (Universität Oldenburg).
//   Seite 13  Die Steiermark nennt man die grüne Mark.

(function (F) {
  "use strict";
  var e = F.e, k = F.k, r = F.r, p = F.p, l = F.l, g = F.g, n = F.n, nur = F.nur, weg = F.weg, statt = F.statt, rand = F.rand, T = F.TINTE, mit = F.mit, G = F.gemaelde, gruen = F.ARTEN.mampfi.f.arm;

  // ---------- Bausteine für dieses Buch ----------
  function M(o) { return F.monster("mampfi", o); }
  function W(o) { return F.mensch("kind", o); }
  function O(o) { return F.mensch("onkel", mit({ brille: "stirn", augen: "kneifl", mund: "grins" }, o)); }
  function P(o) { return F.mensch("tante", mit({ brille: "nase", brillenart: "rund", mund: "grins" }, o)); }
  var STEIF = { armL: [18, 36], biegL: [-8, 14], armR: [158, 164], biegR: [30, -4] };                                          // so steht Mampfi als Denkmal
  function frage(x, y, s, zug) { return nur(g(F.t(x, y, "?", s || 46, "#e5573f"), "", new Array(zug).join("|") + "a-huepf"), zug, "d3"); }
  function schweiss(x, y, s) { return F.tropfen(x, y, s || 0.7); }
  // Stillleben mit Käse; loch: Mampfi hat schon hineingebissen (dahinter sieht man die Wand)
  function stillleben() { return r(0, 0, 100, 80, 0, "#5d4637") + e(46, 34, 46, 34, "#74594a") + r(0, 58, 100, 22, 0, "#8d5a36") + p("M8 60 H92 L96 70 H4 Z", "#f3ead6") + F.traube(17, 47, 0.95) + F.traube(27, 51, 0.8, "#9ecb4d") + F.kaese(56, 65, 0.8) + F.glas(91, 64, 0.8); }
  function loch(x, y, R, wand) { var q = [[0, 0, 1], [-0.72, -0.34, 0.6], [-0.2, -0.78, 0.56], [0.55, -0.6, 0.56], [0.78, 0.12, 0.56], [0.24, 0.66, 0.56], [-0.5, 0.52, 0.56]]; return q.map(function (c) { return k(x + c[0] * R, y + c[1] * R, c[2] * R + 2.6, "#fff6dc"); }).join("") + q.map(function (c) { return k(x + c[0] * R, y + c[1] * R, c[2] * R, wand || "#dfe9d2"); }).join(""); }
  function fetzen(x, y, s, w) { return g(p("M-14 -9 Q-4 -15 8 -10 L15 -2 Q10 9 0 11 L-12 7 Z", "#ffcf3d", rand("#fff6dc", 3)) + k(-3, -1, 3, "#e8b02a") + k(6, 2, 2.4, "#e8b02a"), "translate(" + x + " " + y + ") rotate(" + (w || 0) + ") scale(" + (s || 1) + ")"); }
  function topfblume() { return p("M70 40 H130 L122 4 H78 Z", "#c8683d", rand("#a04e2a", 3)) + r(66, 34, 68, 12, 3, "#d97a4b", rand("#a04e2a", 2.4)) + l("M88 4 Q84 -18 76 -28 M100 4 V-34 M112 4 Q118 -16 126 -24", "#5fae4e", 5) + [[74, -34, "#ff6b8f"], [100, -42, "#ff4f6b"], [128, -30, "#ff6b8f"]].map(function (q) { return [0, 72, 144, 216, 288].map(function (w) { return k(q[0] + 8 * Math.cos(w * Math.PI / 180), q[1] + 8 * Math.sin(w * Math.PI / 180), 7, q[2]); }).join("") + k(q[0], q[1], 5, "#ffcf3d"); }).join("") + e(88, -8, 9, 5, "#7dbb55") + e(113, -10, 9, 5, "#7dbb55"); }
  function zucker(x, y, b) { b = b || 1; return [[-34, -6, 7], [-28, 6, 6], [34, -6, 7], [28, 6, 6], [-41, 3, 3.4], [41, 2, 3.4], [-36, 13, 2.8], [36, 14, 2.8], [-22, 15, 3.6], [21, 16, 3.6]].map(function (q) { return k(x + q[0] * b, y + q[1], q[2], "#fff", 'opacity=".95"'); }).join(""); }
  // Garten mit Laube und Tisch, für Seite 10 bis 12. was: was auf dem Tisch steht; davor: Leute hinter dem Tisch
  function garten(leute, was) { return F.himmel() + F.weinberg(92, 236, 150, 92, "#c3e59a") + F.weinberg(330, 240, 150, 110) + F.wiese(204, "#a9dc7c", 6) + g(F.klapotetz({ x: 352, y: 176, s: 0.42 }), "") + F.laube() + leute + F.jausentisch(222, 232, 216, 84) + was; }
  function denkmal(o) { return F.sockel(60, 316, 78, 40) + g(M(mit(mit({ x: 60, y: 278, s: 0.78, schatten: false }, STEIF), o)), "", o.klM); }
  function strahl(x, y, b) { return p("M" + (x - 14) + " -10 H" + (x + 14) + " L" + (x + b) + " " + y + " H" + (x - b) + " Z", "#fff6c4", 'opacity=".5"') + e(x, y, b, b * 0.16, "#fff6c4", 'opacity=".6"'); }

  BUECHER.push({
    id: "kunst", ort: "erde", farbe: "#f4d27a", farbe2: "#7a4a2c",
    titel: { de: ["Mamp-fi", "ist Kunst"], en: ["Mamp-fi", "is Art"], ko: ["맘피는", "예술 작품"] },
    bild: function () {
      return F.salon(236) + F.rahmen(26, 44, 78, 58, G.berg()) + F.rahmen(312, 12, 40, 50, G.herr(""), { rand: 7 }) + F.katze({ x: 66, y: 35, s: 0.46 }) + strahl(200, 300, 92) + F.sockel(200, 314, 104, 62, "KUNST") +
        g(M(mit({ x: 200, y: 254, s: 0.98, augen: "auf", blick: [7, -2], mund: "schief", brauen: "hoch", schatten: false }, STEIF)), "", "a-wackel") +
        W({ x: 62, y: 316, s: 0.86, augen: "zwinker", mund: "o", armR: [106, 100], biegR: [26, 16], armRvorn: true }) + O({ x: 336, y: 322, s: 0.8, mund: "schief", brauen: "hoch", armL: [84, 122], biegL: [-30, 34], armLvorn: true }) + F.katze({ x: 134, y: 316, s: 0.5, pose: "rolle" });
    },
    woerter: [
      ["Kla-po-tetz", "wind-mill", "풍차", function () { return F.klapotetz({ x: 44, y: 114, s: 0.74, hoch: 86 }); }],
      ["Bril-le", "glass-es", "안경", function () { return g(F.brille("eckig"), "translate(60 62) scale(1.06)"); }],
      ["Kunst", "art", "예술", function () { return F.rahmen(18, 24, 84, 68, G.berg(), { rand: 11 }); }],
      ["Scheib-tru-he", "wheel-bar-row", "손수레", function () { return F.scheibtruhe({ x: 17, y: 98, s: 0.6 }); }],
      ["Krap-fen", "dough-nut", "도넛", function () { return F.krapfen(60, 96, 2.5); }],
      ["ge-müt-lich", "co-sy", "아늑해요", function () { return F.ohrensessel(60, 114, 0.86) + F.katze({ x: 60, y: 78, s: 0.62, pose: "laib", augen: "froh" }); }]
    ],
    seiten: [
      // 3: Ankunft. Der Klapotetz klatscht, Mampfi verbeugt sich
      { de: ["Das ist die Stei-er-mark.", "Da steht ein al-tes Haus.", "KLAPP! KLAPP! KLAPP!", "Da klatscht der Kla-po-tetz.", "Mamp-fi ver-beugt sich."],
        en: ["This is the coun-try-side.", "Here is an old house.", "CLACK! CLACK! CLACK!", "The wind-mill is clap-ping.", "Mamp-fi takes a bow."],
        ko: ["여기는 남쪽 시골이에요.", "오래된 집이 있어요.", "*짝! *짝! *짝!", "나무 풍차가 박수를 쳐요.", "맘피가 꾸벅 인사해요."], ton: "ankunft|klapotetz|verbeugung",
        bild: function () {
          return F.himmel() + F.sonne(40, 40, 19) + F.wolke(210, 34, 0.75) + F.weinberg(330, 236, 156, 116) + F.weinberg(26, 240, 130, 84, "#c3e59a") + F.herrenhaus(146, 196, 0.76) + F.katze({ x: 184, y: 78, s: 0.24 }) + F.wiese(194, "#a9dc7c", 5) + p("M134 196 H158 Q176 236 250 262 Q312 284 318 322 H176 Q170 268 134 196 Z", "#ecd9ae") +
            F.klapotetz({ x: 338, y: 262, s: 0.98, klRad: "|a-radlauf|a-radlauf", klKloeppel: "|a-kloeppel|a-kloeppel" }) + F.ziel(F.vogel(288, 62, 0.9), -190, -80, "|a-fliegtweg|") + F.ziel(F.vogel(392, 60, 0.8), 80, -90, "|a-fliegtweg v1|") +
            F.reben(-14, 252, 92) + F.kuerbis(352, 310, 0.86) + F.kuerbis(386, 316, 0.7, "#ffb347") + F.katze({ x: 300, y: 316, s: 0.52, pose: "laib", augen: "halb" }) +
            g(W({ x: 74, y: 314, s: 0.8, augen: "froh", mund: "auf", armR: [168, 60], biegR: [10, 4], mienen: [[2, { augen: "gross", brauen: "hoch", mund: "o", blick: [6, -5] }, "d3"]] }), "", "a-reinl||a-lach") +
            g(M({ x: 184, y: 312, s: 0.88, dreh: 24, augen: "zu", mund: "lach", armL: [18, 96], armR: [104, 158], biegR: [28, 14], armRvorn: true, mienen: [[1, { augen: "froh", mund: "auf" }, "d3"], [2, { augen: "gross", brauen: "hoch", mund: "o", blick: [5, -7] }, "d3"]] }), "", "a-reinl|a-huepf|a-verbeug");
        } },
      // 4: Onkel Chrissy sucht die Brille
      { de: ["On-kel Chris-sy ruft:", "„Griaß di, Will!", "Wo ist mei-ne Bril-le?“", "Sie ist auf sei-nem Kopf!", "Er sieht Mamp-fi nicht."],
        en: ["Un-cle Chris-sy calls,", "“Ser-vus, Will!", "Where are my glass-es?”", "They are on his head!", "He does not see Mamp-fi."],
        ko: ["크리시 삼촌이 외쳐요.", "“안녕, 윌!", "내 안경 어디 있지?”", "삼촌 머리 위에 있어요!", "맘피를 못 봤어요."], ton: "gruss|brillensuche|hallohier",
        bild: function () {
          var stein = "#fff6dc", brl = g(F.brille("eckig"), "translate(94 60) scale(.95)");
          return r(0, 0, 400, 320, 0, "#f6dd9f") + [0, 1, 2, 3, 4, 5, 6].map(function (i) { return r(0, i * 40, i % 2 ? 26 : 36, 26, 2, stein); }).join("") + r(0, 278, 400, 42, 0, "#e6d6b0") +
            p("M152 282 V118 Q152 28 232 28 Q312 28 312 118 V282 Z", stein) + p("M168 282 V120 Q168 44 232 44 Q296 44 296 120 V282 Z", "#6d4a35") + g(F.rahmen(186, 84, 26, 32, G.dame(""), { rand: 4 }) + F.rahmen(256, 78, 26, 32, G.berg(), { rand: 4 }), "", "") + p("M168 282 V120 Q168 88 178 72 V282 Z M296 282 V120 Q296 88 286 72 V282 Z", "#8d5a36") + r(140, 276, 184, 12, 3, "#fffaf0", rand("#cdbfa4", 2)) + r(128, 288, 208, 13, 3, "#f3ecdf", rand("#cdbfa4", 2)) +
            r(50, 34, 74, 88, 3, "#bfe3f5", rand("#fff", 6)) + l("M87 36 V120 M52 70 H122", "#fff", 4) + r(42, 122, 90, 9, 3, "#fffaf0", rand("#cdbfa4", 2)) + F.katze({ x: 88, y: 122, s: 0.6, pose: "rolle", klSchwanz: "|a-wackel|" }) + r(338, 34, 60, 88, 3, "#bfe3f5", rand("#fff", 6)) + l("M368 36 V120 M340 70 H396", "#fff", 4) + r(330, 122, 80, 9, 3, "#fffaf0", rand("#cdbfa4", 2)) +
            [[318, 24], [330, 38], [321, 54], [336, 14], [352, 22], [334, 70], [368, 12], [384, 20], [398, 10], [324, 88], [331, 104], [322, 120]].map(function (q, i) { return k(q[0], q[1], 13 - i % 4, ["#7dbb55", "#6aa845", "#c8553d", "#8cc862"][i % 4]); }).join("") +
            nur(F.gedanke(94, 62, 130, 80, 188, 86, brl), 2, "d3") +
            g(O({ x: 232, y: 284, s: 0.84, armL: [-6, 92], biegL: [-8, 20], armR: [206, 92], biegR: [8, 20], schatten: false, mienen: [[2, { augen: "kneifl", brauen: "sorge", mund: "schief" }, "d3"]] }), "", "a-huepf|a-guck|") + F.katze({ x: 250, y: 310, s: 0.52, pose: "lang", augen: "froh" }) +
            g(W({ x: 92, y: 316, s: 0.86, augen: "auf", blick: [6, -6], mund: "auf", armR: [132, 34], biegR: [30, 14], armRvorn: true, mienen: [[1, { augen: "froh", mund: "auf" }, "d3"]] }), "", "a-lach|a-nein|") +
            g(M({ x: 348, y: 316, s: 0.8, augen: "gross", blick: [-6, -2], brauen: "sorge", mund: "auf", armL: [10, 52], armR: [190, 52], beine: "sprung" }), "", "||a-huepf");
        } },
      // 5: Alles ist Kunst
      { de: ["Im Haus ist es ge-müt-lich.", "Bil-der! Va-sen! En-gel!", "Al-les ist Kunst.", "Will flüs-tert:", "„Nichts an-grei-fen!“"],
        en: ["The house is co-sy.", "Paint-ings! Va-ses! An-gels!", "It is all art.", "Will whis-pers,", "“Do not touch!”"],
        ko: ["집 안이 아늑해요.", "그림! 꽃병! 천사!", "모두 예술 작품이에요.", "윌이 속삭여요.", "“아무것도 만지지 마!”"], ton: "schnurr|kunstwackel|luftanhalten",
        bild: function () {
          return F.salon(232) + F.rahmen(18, 18, 62, 46, G.berg(), { rand: 7 }) + F.rahmen(104, 16, 40, 52, G.herr("|a-augen|"), { rand: 7 }) + F.rahmen(168, 20, 62, 46, G.schiff(), { rand: 7 }) + F.rahmen(254, 16, 40, 52, G.dame("|a-augen|"), { rand: 7 }) + F.rahmen(18, 88, 36, 28, G.kuh(), { rand: 5 }) + F.rahmen(262, 92, 44, 32, G.bub(), { rand: 5 }) +
            F.bauernkasten(76, 262, 0.72) + F.engel(76, 158, 0.6, { kl: "|a-wackel|" }) + F.standuhr(358, 268, 0.98, "a-pendelt||") + F.katze({ x: 352, y: 98, s: 0.5, pose: "laib", augen: "zu", klSchwanz: "a-wackel||" }) + F.schnurr(326, 74, 0.7, "a-steig||") +
            F.saeule(136, 296, 26, 74) + F.vase(136, 222, 0.66, "schlank", "#6ab2f2", "|a-wackel|") + F.saeule(290, 296, 26, 74) + F.engel(290, 222, 0.72, { kl: "|a-wackel|" }) +
            g(M({ x: 214, y: 310, s: 0.94, sx: 0.88, sy: 1.04, augen: "gross", blick: [-4, 5], brauen: "hoch", mund: "voll", armL: [50, 164], biegL: [-4, 0], armR: [150, 164], biegR: [4, 0] }), "", "||a-dick") + schweiss(166, 158, 0.6) +
            F.vase(352, 318, 1.02, "dick", "#e5735f") + F.katze({ x: 352, y: 246, s: 0.62, pose: "kopf", augen: "gross", blick: [-2, 0], kl: "|a-huepf|" }) +
            g(W({ x: 70, y: 316, s: 0.84, augen: "gross", brauen: "hoch", mund: "pust", blick: [5, 0], armR: [106, 98], biegR: [28, 16], armRvorn: true }), "", "||a-schnauf");
        } },
      // 6: Das Käsebild
      { de: ["Auf dem Bild ist Kä-se.", "HAPS! I-GITT! Nur Far-be!", "Jetzt hat es ein Loch.", "Da kommt je-mand!"],
        en: ["The paint-ing has cheese.", "GULP! YUCK! On-ly paint!", "Now it has a hole.", "Some-one is com-ing!"],
        ko: ["그림 속에 치즈가 있어요.", "*덥석! 으악! 물감이에요!", "그림에 구멍이 났어요.", "누가 와요!"], ton: "kaeseliebe|igitt|patschen",
        bild: function () {
          var bild = function (zu) { return F.rahmen(54, 52, 176, 132, stillleben(), { rand: 13 }) + (zu ? "" : loch(158, 134, 34)); };
          return F.salon(236) + weg(bild(false), 1, "d4") + nur(bild(true), 1, "d4") + F.katze({ x: 118, y: 38, s: 0.52, pose: "laib", augen: "gross", blick: [2, 1] }) +
            r(-6, 200, 44, 104, 0, "#ffeebb") + p("M38 304 L74 322 H-6 V304 Z", "#ffeebb", 'opacity=".75"') + l("M40 198 V304", "#8d5a36", 8) + l("M-4 198 H43", "#8d5a36", 8) + g(l("M16 212 L20 290", "#4d6f9e", 27) + e(32, 306, 27, 10.5, "#6f5138") + p("M5 306 Q8 286 31 287 Q55 289 59 306 Q32 315 5 306 Z", "#8d6a4a") + k(36, 289, 6.4, "#fff"), "", "||a-tappen") + nur(F.striche(40, 296, 34, 47, 5, -72, 14, "#e5573f", 4), 3, "d3 v1") +
            F.katze({ x: 128, y: 308, s: 0.56, pose: "sitz", augen: "gross", blick: [3, -2], kl: "|a-huepf|" }) +
            g(M({ x: 234, y: 312, s: 0.94, augen: "kneif", brauen: "sorge", mund: "zunge", armL: [10, 84], armR: [182, 110], armLvorn: true, handL: weg(fetzen(4, 72, 1.25, -14), 1, "d4"), vorne: weg(k(76, 128, 5, "#ffcf3d") + k(124, 132, 6, "#ffcf3d") + k(112, 146, 4, "#ffcf3d"), 1, "d4"),
              mienen: [[1, { augen: "herz", mund: "auf" }, "d4"], [3, { augen: "gross", brauen: "hoch", mund: "zaehne", blick: [-8, 3] }, "d3"]] }), "", "a-huepf|a-nein|a-schreck") + nur(F.herz(178, 108, 0.8, "a-steig||") + F.herz(206, 92, 0.6, "a-steig v2||"), 1, "d3") +
            g(W({ x: 350, y: 316, s: 0.88, augen: "gross", brauen: "hoch", mund: "o", blick: [-5, 0], armL: [58, 98], biegL: [-22, 18], armR: [142, 98], biegR: [22, 18], armLvorn: true, armRvorn: true }), "", "|a-schreck|a-zitter");
        } },
      // 7: Du bist jetzt Kunst
      { de: ["Will flüs-tert:", "„Du bist jetzt Kunst!“", "On-kel Chris-sy staunt:", "„Ha-be ich den ge-kauft?", "Der ist a-ber schiach!“"],
        en: ["Will whis-pers,", "“You are art now!”", "Un-cle Chris-sy stares,", "“Did I buy that?", "It is so ug-ly!”"],
        ko: ["윌이 속삭여요.", "“넌 이제 작품이야!”", "삼촌이 깜짝 놀라요.", "“내가 이걸 샀나?", "참 못생겼네!”"], ton: "aufsockel|kopfkratzen|beleidigt",
        bild: function () {
          return F.salon(238) + F.rahmen(30, 28, 92, 72, stillleben(), { rand: 9 }) + loch(84, 72, 21) + F.katze({ x: 84, y: 82, s: 0.56, pose: "kopf", augen: "gross", blick: [3, 1], ohnePfoten: true }) + F.rahmen(318, 20, 46, 58, G.dame("|a-augen|"), { rand: 7 }) + F.sockel(200, 316, 92, 60, "KUNST") +
            g(M(mit({ x: 200, y: 258, s: 0.94, augen: "auf", blick: [0, -7], mund: "strich", schatten: false, mienen: [[1, { augen: "gross", brauen: "hoch", mund: "o" }, "d1"], [2, { augen: "auf", blick: [7, 1], mund: "strich" }, "d3"], [3, { augen: "halb", brauen: "boese", mund: "strich", blick: [7, 2] }, "d3"]] }, STEIF)), "", "a-hoch||a-zitter") +
            g(W({ x: 66, y: 316, s: 0.86, augen: "auf", blick: [-5, -6], mund: "pust", armL: [82, 150], biegL: [-14, 12], armR: [118, 150], biegR: [14, 12], armLvorn: true, armRvorn: true, vorne: F.vase(100, 178, 0.86, "schlank", "#6ab2f2") + k(82, 152, 9.5, "#f9d3b2") + k(118, 152, 9.5, "#f9d3b2"), mienen: [[1, { augen: "zwinker", mund: "auf" }, "d3"]] }), "", "a-huepf|a-schnauf|") +
            g(O({ x: 330, y: 322, s: 0.86, dreh: -4, brauen: "hoch", mund: "schief", armL: [84, 122], biegL: [-34, 34], armLvorn: true, armR: [146, 22], biegR: [52, 14], armRvorn: true, mienen: [[3, { augen: "kneifl", brauen: "sorge", mund: "zunge" }, "d3"]] }), "", "|a-guck|a-nein") + frage(258, 96, 48, 2) + F.katze({ x: 262, y: 318, s: 0.5, pose: "rolle" });
        } },
      // 8: Scheibtruhe
      { de: ["Er ruft: „Der wird schön!", "Ab in die Scheib-tru-he!“", "RUM-PEL! „Ge-müt-lich?“", "Mamp-fi sagt nichts.", "Kunst sagt nichts."],
        en: ["“I will make it pret-ty!”", "Mamp-fi rides the", "wheel-bar-row. RAT-TLE!", "“Co-sy?”", "Art does not talk."],
        ko: ["“내가 예쁘게 고쳐 줄게!”", "맘피가 손수레를 타요.", "*덜컹! “아늑하지?”", "맘피는 말이 없어요.", "작품은 말을 안 해요."], ton: "aufheben|rumpel|stumm",
        bild: function () {
          var fahrt = F.scheibtruhe({ x: 62, y: 306, s: 1.06, klRad: "|a-radzurueck|" }, g(M(mit({ x: 54, y: -34, s: 0.8, augen: "gross", blick: [-3, 0], brauen: "sorge", mund: "zaehne", schatten: false, mienen: [[1, { augen: "auf", blick: [6, -6], mund: "strich" }, "d3"], [3, { augen: "auf", blick: [0, -8], mund: "strich" }, "d3"]] }, STEIF)), "", "|a-zitter|") + schweiss(-8, -132, 0.7) + schweiss(118, -120, 0.6)) + F.katze({ x: 66, y: 228, s: 0.62, pose: "kopf", augen: "froh" });
          return F.himmel() + F.sonne(360, 38, 17) + F.wolke(236, 40, 0.8) + F.weinberg(300, 234, 170, 104) + F.weinberg(40, 238, 140, 76, "#c3e59a") + F.wiese(196, "#a9dc7c", 6) + F.huette(64, 208, 0.96) + F.katze({ x: 64, y: 110, s: 0.36, pose: "laib" }) + p("M-6 266 Q120 250 260 262 T406 258 V322 H-6 Z", "#ecd9ae") + F.stein(28, 308, 0.3) + F.stein(196, 316, 0.28) + F.halme(16, 262, 0.9) + F.blume(212, 254, 0.8, "#ffcf3d") + F.blume(392, 250, 0.8) +
            g(fahrt, "", "a-kippt|a-rumpel|") + g(O({ x: 258, y: 316, s: 0.88, armL: [38, 214], biegL: [-10, 10], armR: [62, 218], biegR: [10, 34], armRvorn: true, mienen: [[1, { augen: "kneifl", brauen: "boese", mund: "zaehne" }, "d2"]] }), "", "a-schnauf|a-schiebt|") +
            g(W({ x: 356, y: 316, s: 0.82, augen: "froh", mund: "auf", armL: [40, 104], armR: [162, 96], biegL: [-10, -8] }), "", "|a-schiebt|a-lach") + nur(l("M166 306 l-12 6 M176 296 l-14 2 M40 292 l-16 -6 M44 302 l-18 2", "#b99a6b", 4.4), 2, "d3") + nur(F.staub(176, 308, 0.8, "|a-staub|") + F.staub(120, 314, 0.6, "|a-staub|"), 2, "d2");
        } },
      // 9: In der Werkstatt
      { de: ["Er klopft auf den Bauch:", "„Da ist nichts drin!“", "Das stimmt lei-der.", "Dann kit-zelt der Pin-sel.", "Kunst lacht nicht."],
        en: ["He taps the tum-my.", "“Noth-ing in there!”", "Sad-ly, that is true.", "Then the brush tick-les.", "Art does not gig-gle."],
        ko: ["삼촌이 배를 두드려요.", "“속이 텅 비었네!”", "맞아요. 배고프거든요.", "그다음 붓으로 간질간질!", "작품은 안 웃어요."], ton: "hohl|magenknurr|kitzel",
        bild: function () {
          var teller = e(116, 54, 34, 11, "#dfe5ec") + e(116, 52, 34, 10, "#fff") + e(116, 52, 23, 6, "#eef2f6") + l("M70 66 V44 M66 44 V36 M70 44 V36 M74 44 V36 M162 66 V36", "#9aa7b5", 3.6);
          return F.werkstatt(244) + F.werkzeugwand(18, 22) + F.regal(236, 48, 156) + F.farbtopf(252, 48, 0.86) + F.farbtopf(276, 48, 0.86, "#6ab2f2") + F.farbtopf(380, 48, 0.86, "#7bd17b") + F.katze({ x: 326, y: 48, s: 0.52, pose: "laib", augen: "halb" }) + F.werkbank(188, 268, 158, 52) +
            nur(F.gedanke(116, 54, 132, 84, 164, 116, teller), 2, "d3") + F.engel(40, 146, 0.56, { vorne: g(r(-11, -4, 22, 8, 3, "#fff", rand("#e0a0a0", 1.4)) + k(0, 0, 2, "#e0a0a0"), "translate(27 -58) rotate(-24)") }) + r(8, 146, 66, 7, 2, "#a06c40") +
            g(M({ x: 188, y: 270, s: 0.94, augen: "kneif", brauen: "sorge", mund: "voll", traenen: true, armL: [18, 36], biegL: [-8, 14], armR: [186, 64], biegR: [10, 16], schatten: false, mienen: [[1, { augen: "auf", blick: [6, 5], mund: "strich" }, "d3"], [2, { augen: "auf", brauen: "sorge", mund: "traurig", blick: [-6, -7] }, "d3"]] }), "", "||a-zitter") +
            g(nur(k(206, 226, 20, "none", rand("#fff", 4.5)) + k(206, 226, 32, "none", rand("#fff", 3.5)) + k(206, 226, 44, "none", rand("#fff", 2.5)), 1, "takt"), "") +
            g(O({ x: 330, y: 322, s: 0.86, mund: "schief", brauen: "hoch", armL: [8, 204], biegL: [-16, 18], armLvorn: true, handL: statt(g(F.pinsel(0, 0, 0, "#ffcf3d", 0.95), "translate(-10 203) rotate(-88)"), g(F.hammer(0, 0, 0, 0.62), "translate(-8 194) rotate(-62)"), 1, "d3"), armR: [172, 196], mienen: [[1, { augen: "kneifl", brauen: "hoch", mund: "o" }, "d3"]] }), "", "a-hammert||a-pinselt") +
            g(W({ x: 74, y: 318, s: 0.84, augen: "froh", mund: "pust", armL: [84, 100], biegL: [-30, 22], armR: [116, 100], biegR: [30, 22], armLvorn: true, armRvorn: true, mienen: [[1, { augen: "auf", mund: "o", blick: [6, -3] }, "d3"], [2, { augen: "auf", mund: "lach", blick: [6, -5] }, "d3"]] }), "", "||a-lach") + nur(F.t(232, 118, "hi", 22, "#e5573f") + F.t(254, 100, "hi", 26, "#e5573f"), 3, "d3") +
            F.kiste(214, 288, 56, 34) + F.katze({ x: 242, y: 288, s: 0.52, pose: "kopf", augen: "zu" });
        } },
      // 10: Die Jause
      { de: ["Tan-te Pet-zi bringt Jau-se:", "Wurst, Kä-se und Krap-fen.", "Al-le sit-zen ge-müt-lich.", "Mamp-fi steht da-ne-ben.", "Kunst isst nichts."],
        en: ["Aunt Pet-zi brings a snack.", "Sau-sage! Cheese!", "Dough-nuts! How co-sy!", "Mamp-fi stands there.", "Art does not eat."],
        ko: ["페찌 이모가 와요!", "소시지! 치즈! 도넛!", "모두 아늑하게 앉아요.", "맘피는 옆에 서 있어요.", "작품은 안 먹어요."], ton: "auftischen|gemuetlich|sabbern", musik: "laendler",
        bild: function () {
          return garten(g(O({ x: 246, y: 354, s: 0.8, mund: "grins", augen: "froh", armL: [58, 128], biegL: [-16, 20], handL: F.glas(56, 122, 1.25), armLvorn: true, armR: [140, 178] }), "", "|a-schunkel|") + g(W({ x: 158, y: 312, s: 0.86, augen: "auf", blick: [6, -2], mund: "auf", armL: [64, 118], armR: [136, 118], biegL: [-10, 6], biegR: [10, 6], mienen: [[2, { augen: "froh", mund: "auf" }, "d3"], [3, { augen: "auf", blick: [-8, 0], mund: "pust" }, "d3"]] }), "", "|a-schunkel v1|"),
              F.teller(184, 245, 26) + F.kaese(184, 244, 0.62) + F.glas(140, 247, 0.72) + e(240, 246, 32, 6.5, "#a9703a") + e(240, 244, 32, 6.5, "#d9a566") + F.hauswurst(240, 238, 0.62) + F.kernoel(286, 247, 0.56)) + F.katze({ x: 214, y: 316, s: 0.54, pose: "laib", augen: "auf", blick: [0, -3], klSchwanz: "a-wackel||" }) + F.katze({ x: 118, y: 33, s: 0.48, pose: "laib" }) +
            g(P({ x: 346, y: 326, s: 0.86, augen: "froh", armL: [44, 188], biegL: [-14, 12], armR: [84, 196], biegR: [30, 18], armLvorn: true, armRvorn: true, vorne: F.krapfenteller(58, 180, 1.1) }), "", "a-reinr||") +
            denkmal({ kopf: topfblume(), augen: "auf", blick: [9, 3], mund: "strich", vorne: g(p("M112 124 Q116 136 113 146 Q108 148 107 142 Q108 132 105 124 Z", "#bfeeff", rand("#3fa9d6", 2)), "", "||a-tropf w3"), mienen: [[1, { augen: "gross", blick: [9, 2], brauen: "hoch", mund: "strich" }, "d3"], [3, { augen: "halb", blick: [9, 3], brauen: "sorge", mund: "voll" }, "d3"]], klM: "||a-schnauf" });
        } },
      // 11: Alles ist weg
      { de: ["HAPS! Wo ist der Kä-se?", "HAPS! Und der Krap-fen?", "Al-le schau-en Will an.", "„Das war ich nicht!“"],
        en: ["GULP! The cheese is gone!", "GULP! The dough-nut too!", "They all look at Will.", "“It was not me!”"],
        ko: ["*덥석! 치즈 어디 갔지?", "*덥석! 도넛 어디 갔지?", "모두 윌을 쳐다봐요.", "“나 아니야!”"], ton: "haps|haps|unschuldig", musik: "laendler",
        bild: function () {
          return garten(g(O({ x: 256, y: 352, s: 0.8, mund: "schief", brauen: "hoch", armL: [62, 178], armR: [140, 178], kopfDreh: -6 }), "", "a-guck||a-ruck"), F.teller(222, 245, 26) + k(214, 243, 2, "#ffcf3d") + k(228, 244, 1.7, "#ffcf3d") + e(276, 246, 32, 6.5, "#a9703a") + e(276, 244, 32, 6.5, "#d9a566") + k(270, 243, 1.8, "#8f3b2a") + k(284, 244, 1.6, "#8f3b2a")) +
            g(P({ x: 352, y: 326, s: 0.86, mund: "o", brauen: "hoch", augen: "auf", blick: [-8, 3], kopfDreh: -5, armL: [44, 188], biegL: [-14, 12], armR: [84, 196], biegR: [30, 18], armLvorn: true, armRvorn: true, vorne: F.krapfenteller(58, 180, 1.1, 0) + [[40, 177], [52, 180], [64, 176], [74, 180]].map(function (q) { return k(q[0], q[1], 2.2, "#e39a48"); }).join("") }), "", "|a-guck|a-ruck v1") + nur(p("M136 -10 H196 L236 322 H98 Z", "#fff6c4", 'opacity=".42"'), 3, "d3") +
            g(W({ x: 168, y: 310, s: 0.88, augen: "gross", brauen: "sorge", mund: "zaehne", armL: [26, 88], armR: [174, 88], biegL: [-6, 14], biegR: [6, 14], mienen: [[[1, 2], { augen: "auf", mund: "auf", blick: [-6, 4] }, "d3"]] }), "", "||a-nein") +
            F.katze({ x: 236, y: 316, s: 0.52, pose: "laib", augen: "boese", spiegel: true, kl: "a-ruck||a-ruck" }) + F.katze({ x: 336, y: 317, s: 0.52, pose: "laib", augen: "boese", kl: "|a-ruck|a-ruck v1" }) + g(F.hauswurst(286, 301, 0.94), "", "a-ruck|a-ruck|a-ruck") +
            denkmal({ kopf: topfblume(), augen: "auf", blick: [2, -8], mund: "voll", vorne: zucker(100, 126) + k(80, 141, 3.6, "#ffcf3d") + k(119, 144, 3, "#ffcf3d"), mienen: [[1, { augen: "auf", blick: [8, 3], mund: "gross" }, "d1"], [2, { augen: "auf", blick: [8, 3], mund: "gross" }, "d1"]], klM: "a-schluck|a-schluck|a-kauen" }) +
            nur(F.ziel(F.kaese(222, 244, 0.7), -160, -50, "a-schnapp||"), 1, "d1") + nur(F.ziel(F.krapfen(318, 214, 1.15), -256, -20, "|a-schnapp|"), 2, "d1");
        } },
      // 12: Kunst rülpst nicht
      { de: ["RÜLPS!", "On-kel Chris-sy sagt:", "„Kunst rülpst nicht!“", "Will lacht: „Die Bril-le", "ist auf dei-nem Kopf!“"],
        en: ["BURP!", "Un-cle Chris-sy says,", "“Art does not burp!”", "Will laughs, “Look!", "They are on your head!”"],
        ko: ["*꺼억!", "삼촌이 말해요.", "“작품은 트림 안 해!”", "윌이 웃어요. “안경!", "삼촌 머리 위에 있어!”"], ton: "denkmalruelps|kunstverstand|brillenglanz",
        bild: function () {
          var wolke = [[128, 150, 15], [152, 134, 20], [180, 150, 22], [160, 164, 17], [206, 134, 18], [212, 158, 15]].map(function (q) { return k(q[0], q[1], q[2], "#d9efb0", 'opacity=".92"'); }).join("") + F.t(172, 157, F.spr === "ko" ? "꺼억" : F.spr === "en" ? "BURP" : "RÜLPS", F.spr === "de" ? 24 : 27, "#5f8a2e");
          return garten("", F.teller(196, 244, 27) + F.kernoel(150, 246, 0.56) + g(F.glas(286, 246, 0.72), "", "a-huepf||")) + F.katze({ x: 142, y: 35, s: 0.5, pose: "laib", augen: "gross", blick: [-2, 3], kl: "a-schreck||" }) + F.katze({ x: 184, y: 316, s: 0.54, pose: "laib", augen: "gross", blick: [-3, -2], kl: "a-huepf||", vorne: F.hauswurst(-22, -14, 0.5) }) +
            g(O({ x: 260, y: 324, s: 0.88, dreh: 4, augen: "gross", brauen: "hoch", mund: "o", armL: [26, 70], biegL: [-10, 26], armLvorn: true, handL: l("M26 68 V50", "#f8cfae", 8), handLoben: true, armR: [172, 196], mienen: [[2, { augen: "kneifl", brauen: "boese", mund: "schief" }, "d3"]] }), "", "a-ruck|a-nein|") + g(F.stern(222, 74, 13, 4, 4, "#ffcf3d", rand("#e0a91f", 1.5)) + F.stern(328, 92, 14, 4.4, 4, "#ffcf3d", rand("#e0a91f", 1.5)) + F.stern(300, 50, 10, 3.4, 4, "#ffcf3d", rand("#e0a91f", 1.5)), "", "||a-blitz") +
            g(W({ x: 364, y: 318, s: 0.88, augen: "froh", mund: "gross", armL: [32, 22], biegL: [-14, 12], armLvorn: true, handL: l("M32 22 L21 6", "#f9d3b2", 7), handLoben: true, armR: [128, 142], biegR: [22, 6], armRvorn: true }), "", "|a-lach|a-lach") +
            F.sockel(66, 316, 84, 40) + g(M({ x: 66, y: 278, s: 0.86, augen: "gross", brauen: "hoch", mund: "gross", armL: [18, 60], biegL: [-8, 14], armR: [178, 150], schatten: false, vorne: zucker(100, 128, 1.36), mienen: [[[2, 3], { augen: "gross", brauen: "sorge", mund: "zaehne", blick: [6, 0] }, "d3"]] }), "", "a-ruelps||a-zitter") + F.ziel(g(topfblume(), "translate(10 60) scale(.62) rotate(-24 100 0)"), 0, 40, "a-hutflug||") +
            weg(g(wolke, "", "a-pufft2||"), [2, 3], "d3");
        } },
      // 13: Ein Steirer
      { de: ["Jetzt sieht er Mamp-fi:", "„Jes-sas! Der lebt!“", "Tan-te Pet-zi lacht:", "„Grün und hung-rig?", "Das ist ein Stei-rer!“"],
        en: ["Now he sees Mamp-fi:", "“Good-ness! It is a-live!”", "Aunt Pet-zi laughs,", "“Green and hun-gry?", "He is one of us!”"],
        ko: ["이제 맘피가 보여요.", "“아이고! 살아 있네!”", "이모가 웃어요.", "“초록색이고 배고파?", "그럼 우리 식구네!”"], ton: "brillenrutsch|jessas|jodler",
        bild: function () {
          var auf = { augen: "gross", brauen: "hoch", mund: "o" };
          return F.himmel() + F.sonne(176, 32, 15) + F.wolke(300, 30, 0.7) + F.weinberg(60, 240, 150, 96) + F.weinberg(330, 246, 160, 100, "#c3e59a") + F.herrenhaus(214, 176, 0.5) + F.klapotetz({ x: 40, y: 226, s: 0.72, klRad: "||a-radlauf", klKloeppel: "||a-kloeppel" }) + F.wiese(190, "#a9dc7c", 6) +
            g(O({ x: 100, y: 320, s: 0.86, brille: null, augen: "gross", brauen: "hoch", mund: "grins", armL: [22, 178], biegL: [-12, 8], armR: [192, 80], vorne: F.ziel(g(F.brille("eckig"), "translate(100 71)"), 0, -37, "a-einschlag||"), mienen: [[1, { augen: "kneifl", mund: "schief" }, "d0"], [2, auf, "d3"]] }), "", "|a-schreck|a-lach") +
            g(M({ x: 212, y: 314, s: 0.96, augen: "stern", mund: "auf", armL: [8, 70], armR: [184, 150], kopf: g(F.steirerhut(), "", "||a-plopp"), mienen: [[[1, 2], { augen: "gross", brauen: "hoch", mund: "zaehne", blick: [-7, -2] }, "d3"]] }), "", "|a-huepf|") +
            g(P({ x: 314, y: 322, s: 0.88, augen: "froh", armL: [0, 62], biegL: [-6, 26], armLvorn: true, armR: [96, 200], biegR: [40, 16], armRvorn: true, vorne: g(F.katze({ x: 104, y: 196, s: 0.92, pose: "laib", augen: "froh" }), "") + l("M140 150 Q160 186 108 196", "#c9c4bc", 21) + k(98, 197, 11, "#f7cdae") }), "", "a-lach||a-huepf") +
            g(W({ x: 370, y: 318, s: 0.68, augen: "froh", mund: "auf", armL: [22, 70], armR: [178, 70] }), "", "||a-huepf2") + F.katze({ x: 150, y: 318, s: 0.52, pose: "sitz", augen: "froh", klSchwanz: "||a-wackel" });
        } },
      // 14: Zwei Mampfis
      { de: ["On-kel Chris-sy schnitzt", "ei-nen Mamp-fi aus Holz.", "Der kriegt den Krap-fen.", "Halt! Fal-scher Mamp-fi!", "Wo ist die Bril-le?"],
        en: ["Un-cle Chris-sy carves", "a wood-en Mamp-fi.", "It gets the dough-nut.", "Stop! Wrong Mamp-fi!", "Where are the glass-es?"],
        ko: ["삼촌이 나무 맘피를 만들어요.", "그리고 도넛을 줘요.", "잠깐! 그건 가짜예요!", "안경은 어디 있을까요?"], ton: "enthuellt|falscher|brillenkatze",
        bild: function () {
          return F.salon(238, "#f3dcb4", "#ecd0a0") + F.rahmen(86, 20, 88, 64, stillleben() + k(56, 47, 23, "#fff6dc") + g(F.monster("mampfi", { x: 56, y: 72, s: 0.26, augen: "froh", mund: "auf", schatten: false }), ""), { rand: 9 }) + F.rahmen(336, 20, 42, 54, G.herr("|a-augen|"), { rand: 7 }) + F.rahmen(18, 40, 44, 34, G.bub(), { rand: 6 }) +
            F.sockel(118, 314, 92, 50, "KUNST") + g(F.monster("mampfiholz", mit({ x: 118, y: 266, s: 0.84, augen: "auf", mund: "lach", kopf: F.steirerhut(), schatten: false }, STEIF)), "", "a-richtauf||") + g(F.stern(58, 118, 12, 3.8, 4, "#fff") + F.stern(182, 132, 14, 4.2, 4, "#fff") + F.stern(70, 206, 10, 3.2, 4, "#fff"), "", "a-blitz||") +
            g(M({ x: 318, y: 242, s: 0.72, augen: "gross", brauen: "boese", mund: "gross", blick: [-7, 0], armL: [4, 50], armR: [196, 50], beine: "sprung", kopf: F.steirerhut(-6), schatten: false }), "", "|a-huepf|") +
            g(O({ x: 228, y: 322, s: 0.86, brille: null, mund: "grins", armL: [16, 180], biegL: [-16, 20], armLvorn: true, handL: F.krapfen(2, 180, 1.25), handLoben: true, armR: [166, 198], mienen: [[3, { augen: "kneifl", brauen: "sorge", mund: "schief" }, "d3"]] }), "", "|a-nick|a-guck") +
            g(W({ x: 38, y: 318, s: 0.76, augen: "froh", mund: "gross", armL: [84, 146], biegL: [-24, 6], armR: [168, 78], armLvorn: true }), "", "|a-lach|a-lach") + F.katze({ x: 176, y: 318, s: 0.5, pose: "rolle", klSchwanz: "||a-wackel" }) + F.ohrensessel(346, 322, 0.86) + F.katze({ x: 348, y: 286, s: 0.8, pose: "laib", augen: "froh", brille: true, kl: "||a-atmen" }) + F.schnurr(376, 236, 0.7, "||a-steig");
        } }
    ],
    raetsel: [
      { seite: 1, de: ["Wer klatscht da?", "der Kla-po-tetz", "ein Frosch", "die Kat-ze"], en: ["Who is clap-ping?", "the wind-mill", "a frog", "the cat"], ko: ["누가 박수를 쳐요?", "풍차", "개구리", "고양이"] },
      { seite: 9, de: ["Wer hat die Wurst?", "die Kat-zen", "Mamp-fi", "Will"], en: ["Who has the sau-sage?", "the cats", "Mamp-fi", "Will"], ko: ["누가 소시지를 가졌어요?", "고양이들", "맘피", "윌"] },
      { seite: 12, de: ["Wo ist die Bril-le?", "auf der Kat-ze", "im Krap-fen", "im Klo"], en: ["Where are the glass-es?", "on the cat", "in the dough-nut", "in the loo"], ko: ["안경은 어디 있어요?", "고양이 얼굴에", "도넛 속에", "화장실에"] }
    ],
    malen: { de: "Mal ein Bild für On-kel Chris-sy!", en: "Draw a pic-ture for Un-cle Chris-sy!", ko: "삼촌한테 줄 그림을 그려요!" }
  });
})(FIGUREN);
