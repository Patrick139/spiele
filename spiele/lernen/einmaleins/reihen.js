// reihen.js — Mampfis Einmaleins: die zehn Reihen mit ihren Orten, Figuren, Texten und Geräuschen. Gezeichnet mit dem Zeichenkasten der Bücher (../buecher/figuren.js und die Dateien danach).
// Jede Reihe wohnt an einem Ort aus Mampfis Büchern, bei jemandem, bei dem die Zahl wirklich vorkommt. So ist „3 × 6“ ein Bild: drei Fliegen, jede mit sechs Beinen.
//   1 Schnecken am Mond, je 1 Haus · 2 Stampfis Unterhosen, je 2 Beinlöcher · 3 Spuren vom T-Rex, je 3 Zehen · 4 Katzen bei Onkel Chrissy, je 4 Pfoten · 5 Will klatscht ab, je 5 Finger
//   6 Fliegen im Klo, je 6 Beine (und Socken) · 7 Schlafis Wochen, je 7 Nächte · 8 Kraken, je 8 Arme · 9 Kegelbahnen am Mars, je 9 Kegel · 10 Brotkisten für die Rakete, je 10 Brote
// Eine Reihe (MAL.REIHEN[n]):
//   bild()      eine Gruppe, gezeichnet auf 120 x 120; punkte: wo ihre n Dinge sitzen (dort steht beim Antippen die Zahl), in der Reihenfolge des Zählens
//   grund()     Hintergrund der Bühne, 400 x 320; wichtig ist nur die Mitte (x 60 bis 340), am Handy hochkant fällt links und rechts etwas weg
//   gast(froh)  wer dort daheim ist, 200 x 200, Füße unten; gastTon: sein Geräusch beim Antippen
//   kommt       so kommt eine neue Gruppe an: Klasse „mal-kommt-…“ in einmaleins.css, das Geräusch dazu steht in KLAENGE
//   hut         den bekommt Mampfi für seinen Schrank, wenn die Reihe geschafft ist (Koordinaten wie in js/mampfi.js); am Ort hat er ihn schon auf
//   de, en      Texte: # = Zahl der Gruppen, § = Zahl der Dinge. Wörter in Großbuchstaben (BUMM!) stehen nur da, gesprochen werden sie nicht, dafür gibt es das Geräusch.
//               wer [eine, mehrere], was, da (erste Gruppe), eins (Frage dazu), noch [Laut, Satz], frage, frei, haben, weg [Laut, Satz], schluss [nach Stufe 1, 2, 3], hut [ein …, den …]
// Kein Modul; erweitert MAL (aufgaben.js).

(function (F) {
  "use strict";
  var e = F.e, k = F.k, r = F.r, p = F.p, l = F.l, g = F.g, n = F.n, rand = F.rand, T = F.TINTE, R = MAL.REIHEN = {};
  function drehe(h, x, y, w, s) { return g(h, "translate(" + n(x) + " " + n(y) + ") rotate(" + (w || 0) + ")" + (s ? " scale(" + s + ")" : "")); }
  function spiegel(h) { return g(h, "translate(120 0) scale(-1 1)"); }

  // ---------- 1: Schnecken am Mond ----------
  R[1] = {
    farbe: ["#ffe07a", "#d9ae2c"], punkte: [[44, 80]], kommt: "kriecht", gastTon: "zwinker",
    bild: function () { return F.raumschnecke(51, 105, 1.17, { blick: [1.4, 1] }); },
    grund: function () { return F.mondhimmel(3, [312, 52, 27], []) + F.mondboden(236) + e(96, 286, 26, 7, "#eec25a") + e(300, 270, 20, 5.5, "#eec25a") + e(214, 306, 30, 7, "#eec25a"); },
    gast: function (froh) { return F.monster("blinki", { x: 100, y: 194, s: 0.98, augen: froh ? "froh" : "auf", mund: froh ? "auf" : "lach", blick: [-5, 0] }); },
    hut: function () { return F.siebhelm(); },
    de: { wer: ["eine Schnecke", "Schnecken"], was: "Häuser", ort: "Schnecken am Mond", da: "Am Mond kriecht eine Schnecke mit ihrem Haus.", eins: "Wie viele Häuser hat sie?", noch: ["", "Noch eine Schnecke!"],
      frage: "Wie viele Häuser sind das?", frei: "Wie viele Häuser haben # Schnecken?", haben: "# Schnecken haben § Häuser.", weg: ["", "Eine Schnecke kriecht heim."],
      schluss: ["5 Häuser! Das ist ja ein Dorf!", "10 Häuser! Das ganze Dorf kriecht davon.", "Die Schnecken gratulieren dir. Morgen!"], hut: ["ein Nudelsieb", "das Nudelsieb"] },
    en: { wer: ["a snail", "snails"], was: "houses", ort: "Snails on the Moon", da: "A snail and its house are crawling on the Moon.", eins: "How many houses does it have?", noch: ["", "One more snail!"],
      frage: "How many houses is that?", frei: "How many houses do # snails have?", haben: "# snails have § houses.", weg: ["", "One snail crawls home."],
      schluss: ["5 houses! That's a whole village!", "10 houses! The whole village crawls away.", "The snails will cheer for you. Tomorrow!"], hut: ["a pasta strainer", "the pasta strainer"] }
  };

  // ---------- 2: Stampfis Unterhosen an der Leine ----------
  R[2] = {
    farbe: ["#9fdcf5", "#4fa9d3"], punkte: [[28, 86], [92, 86]], kommt: "flattert", gastTon: "hoho",
    bild: function () {
      var loch = function (x) { return e(x, 85.6, 19.5, 5.4, "#3c4a72", rand("#5b8def", 3.2)); };
      return l("M-8 18 Q60 30 128 18", "#8a7a63", 2.8) + e(28, 88, 20, 5.4, "#3c4a72") + e(92, 88, 20, 5.4, "#3c4a72") + F.unterhose(60, 26, 0.7) + loch(27.8) + loch(92.2) + F.kluppe(26, 25, 0.44, 6) + F.kluppe(94, 25, 0.44, -6);
    },
    grund: function () { return F.strand(112, 200, F.sonne(306, 42, 20, true) + F.wolke(104, 38, 0.8), 3) + F.sandburg(318, 300, 0.62) + F.seestern(92, 298, 0.8, 12) + F.muschel(196, 308, 0.7, "#ffd6a8", -14); },
    gast: function (froh) { return F.monster("stampfi", { x: 100, y: 194, s: 0.94, augen: froh ? "froh" : "auf", mund: froh ? "auf" : "schief", brauen: froh ? undefined : "hoch", blick: [-5, 1] }); },
    hut: function () { return F.papierhut(); },
    de: { wer: ["eine Unterhose", "Unterhosen"], was: "Beinlöcher", ort: "Stampfis Unterhosen", da: "Stampfis Unterhose flattert an der Leine.", eins: "Wie viele Beinlöcher hat sie?", noch: ["", "Noch eine Unterhose!"],
      frage: "Wie viele Beinlöcher sind das?", frei: "Wie viele Beinlöcher haben # Unterhosen?", haben: "# Unterhosen haben § Beinlöcher.", weg: ["WUSCH!", "Der Wind nimmt eine mit."],
      schluss: ["Stampfi ruft: „Halt! Das sind alles meine!“", "20 Löcher! Da zieht es ganz schön.", "Stampfi zieht vor Freude alle auf einmal an!"], hut: ["ein Papierhut", "den Papierhut"] },
    en: { wer: ["a pair of pants", "pairs of pants"], was: "leg holes", ort: "Stompy's underpants", da: "Stompy's underpants are flapping on the line.", eins: "How many leg holes?", noch: ["", "One more pair!"],
      frage: "How many leg holes is that?", frei: "How many leg holes do # pairs have?", haben: "# pairs have § leg holes.", weg: ["WHOOSH!", "The wind takes one pair."],
      schluss: ["Stompy shouts, “Stop! Those are all mine!”", "20 holes! It's rather draughty in there.", "Stompy puts them all on at once, for joy!"], hut: ["a paper hat", "the paper hat"] }
  };

  // ---------- 3: Der T-Rex Kratzi stapft durch den Matsch ----------
  R[3] = {
    farbe: ["#a5d884", "#6ba84c"], punkte: [[25, 61], [60, 44], [95, 61]], kommt: "stampft", gastTon: "gurr",
    bild: function () {
      var kralle = function (x, y, w) { return drehe(p("M-5.500 8 Q-6 -2 0 -12 Q6 -2 5.500 8 Q0 10 -5.500 8 Z", "#fff1cf", rand("#d8b878", 1.4)), x, y, w); };
      return F.fussspur(60, 94, 0.4, { rand: "#a4753f", innen: "#6d4522", flach: 0.94 }) + kralle(60, 29, 0) + kralle(16, 53, -54) + kralle(104, 53, 54);
    },
    grund: function () { return F.regenwald(212, { baeume: [[70, 34], [344, 40]], boden: "#a98a5c" }) + F.farn(92, 226, 0.6) + F.farn(318, 230, 0.7) + F.lacke(118, 296, 70, "#8a6c42") + F.lacke(290, 306, 86, "#8a6c42"); },
    gast: function (froh) { return F.trex({ x: 112, y: 188, s: 0.62, kopf: { mund: froh ? "gurr" : "zu", augen: froh ? "froh" : "auf" }, arm: froh ? "hoch" : "vor" }); },
    hut: function () { return F.melonenhut(); },
    de: { wer: ["eine Spur", "Spuren"], was: "Zehen", ort: "Spuren vom T-Rex", da: "BUMM! Da ist eine Spur von Kratzi.", eins: "Wie viele Zehen hat sie?", noch: ["BUMM!", "Noch eine Spur!"],
      frage: "Wie viele Zehen sind das?", frei: "Wie viele Zehen haben # Spuren?", haben: "# Spuren haben § Zehen.", weg: ["", "Der Regen wäscht eine Spur weg."],
      schluss: ["15 Zehen! Und keine ist gewaschen.", "10 Spuren! 10 Badewannen für Mampfi!", "„GURR! GURR!“ Kratzi freut sich mit dir."], hut: ["ein Melonenhut", "den Melonenhut"] },
    en: { wer: ["a footprint", "footprints"], was: "toes", ort: "T-Rex footprints", da: "BOOM! Here is one of Itchy's footprints.", eins: "How many toes does it have?", noch: ["BOOM!", "One more footprint!"],
      frage: "How many toes is that?", frei: "How many toes do # footprints have?", haben: "# footprints have § toes.", weg: ["", "The rain washes one footprint away."],
      schluss: ["15 toes! And not one of them is clean.", "10 footprints! 10 bathtubs for Mampfi!", "“COO! COO!” Itchy is happy for you."], hut: ["a melon hat", "the melon hat"] }
  };

  // ---------- 4: Katzen im alten Haus ----------
  var KATZE = { k: "#a3a9b4", d: "#6f7683", hell: "#e4e7ec", rosa: "#f2a9b5" };
  R[4] = {
    farbe: ["#f6d79a", "#cfa04e"], punkte: [[17, 51], [103, 51], [22, 108], [98, 108]], kommt: "plumpst", gastTon: "jessas",
    bild: function () {
      var c = KATZE.k, d = KATZE.d, bein = function (x1, y1, x2, y2) { return l("M" + x1 + " " + y1 + " L" + x2 + " " + y2, c, 13); };
      var pfote = function (x, y, w) { return drehe(e(0, 0, 9.5, 8.5, KATZE.hell, rand("#c3c8d2", 1)) + e(0, 2, 4, 3.2, KATZE.rosa) + k(-4.6, -2.6, 1.7, KATZE.rosa) + k(0, -4.4, 1.7, KATZE.rosa) + k(4.6, -2.6, 1.7, KATZE.rosa), x, y, w); };
      return l("M60 106 Q64 119 82 115 Q94 111 91 103", c, 8) + l("M90 107 Q92 105 91 103", d, 8) + bein(44, 67, 19, 54) + bein(76, 67, 101, 54) + bein(44, 95, 25, 106) + bein(76, 95, 95, 106) +
        e(60, 82, 28, 32, c) + l("M34 76 L42 77 M33 86 L42 86 M86 76 L78 77 M87 86 L78 86", d, 4) + e(60, 85, 18, 23, KATZE.hell) +
        pfote(17, 51, -52) + pfote(103, 51, 52) + pfote(22, 108, -128) + pfote(98, 108, 128) + g(F.katze({ x: 0, y: 0, pose: "kopf", ohnePfoten: true, augen: "froh" }), "translate(60 52) scale(.92)");
    },
    grund: function () { var G = F.gemaelde; return F.salon(216) + F.rahmen(84, 22, 66, 50, G.berg(), { rand: 7 }) + F.rahmen(178, 16, 44, 56, G.herr(""), { rand: 7 }) + F.rahmen(250, 24, 66, 48, G.schiff(), { rand: 7 }) + F.standuhr(340, 236, 0.86); },
    gast: function (froh) { return F.mensch("onkel", { x: 100, y: 322, s: 1.04, brille: "stirn", augen: froh ? "froh" : "auf", mund: froh ? "auf" : "lach", schatten: false }); },
    hut: function () { return F.steirerhut(); },
    de: { wer: ["eine Katze", "Katzen"], was: "Pfoten", ort: "Katzen im alten Haus", da: "Bei Onkel Chrissy streckt sich eine Katze.", eins: "Wie viele Pfoten hat sie?", noch: ["PLUMPS!", "Noch eine Katze!"],
      frage: "Wie viele Pfoten sind das?", frei: "Wie viele Pfoten haben # Katzen?", haben: "# Katzen haben § Pfoten.", weg: ["", "Eine Katze riecht Wurst. Weg ist sie!"],
      schluss: ["Onkel Chrissy fragt: „Wer hat die Wurst gegessen?“", "40 Pfoten! Und keine wäscht ab.", "Alle Katzen schnurren für dich."], hut: ["ein Steirerhut", "den Steirerhut"] },
    en: { wer: ["a cat", "cats"], was: "paws", ort: "Cats in the old house", da: "A cat is stretching at Uncle Chrissy's house.", eins: "How many paws does it have?", noch: ["PLOP!", "One more cat!"],
      frage: "How many paws is that?", frei: "How many paws do # cats have?", haben: "# cats have § paws.", weg: ["", "One cat smells sausage. Off it goes!"],
      schluss: ["Uncle Chrissy asks, “Who ate the sausage?”", "40 paws! And not one does the dishes.", "All the cats are purring for you."], hut: ["a mountain hat", "the mountain hat"] }
  };

  // ---------- 5: Will klatscht ab ----------
  var FINGER = [[34, 76, 23, 36], [47, 70, 44, 17], [62, 69, 65, 14], [76, 73, 86, 24], [80, 92, 106, 66]], HAUT = "#f7cfae", HAUTD = "#dda27a";
  R[5] = {
    farbe: ["#ffd0b0", "#e59a6b"], punkte: [[23, 37], [44, 18], [65, 15], [86, 25], [105, 67]], kommt: "klatscht", gastTon: "kichern",
    bild: function () {
      var hand = function (f, mehr) { return FINGER.map(function (q) { return l("M" + q[0] + " " + q[1] + " L" + q[2] + " " + q[3], f, 13 + mehr); }).join("") + r(26 - mehr / 2, 62 - mehr / 2, 60 + mehr, 47 + mehr, 19, f); };
      return r(38, 104, 38, 18, 3, "#dedbd6", rand("#b9b5ae", 2)) + r(35, 101, 44, 9, 4, "#c9c5be", rand("#b9b5ae", 2)) + hand(HAUTD, 4.6) + hand(HAUT, 0) +
        F.auge(46, 82, 6.4, "auf", [0, -1], -1) + F.auge(66, 82, 6.4, "auf", [0, -1], 1) + F.mund("lach", 56, 93, 0.42) + '<g opacity=".7">' + e(37, 92, 4.4, 2.8, "#ff9bb5") + e(75, 92, 4.4, 2.8, "#ff9bb5") + "</g>";
    },
    grund: function () { return F.himmel() + F.sonne(96, 40, 17) + F.wolke(196, 32, 0.7) + F.weinberg(330, 226, 156, 106) + F.weinberg(60, 232, 140, 84, "#c3e59a") + F.wiese(196, "#a9dc7c", 6) + F.klapotetz({ x: 306, y: 220, s: 0.72 }) + F.reben(58, 236, 92) + F.kuerbis(330, 302, 0.7) + F.blume(120, 296, 0.8, "#ff8fb0") + F.blume(236, 304, 0.7, "#fff"); },
    gast: function (froh) { return F.mensch("kind", { x: 100, y: 194, s: 0.98, augen: froh ? "froh" : "auf", mund: froh ? "auf" : "lach", armL: froh ? [22, 62] : undefined, biegL: froh ? [-14, 6] : undefined }); },
    hut: function () {                                                               // Propellerkappe: Der Propeller ist ein kleiner Klapotetz
      var fl = function (s) { return p("M0 0 Q" + 22 * s + " " + 13 * s + " " + 46 * s + " " + 6 * s + " Q" + 50 * s + " " + -2 * s + " " + 44 * s + " " + -6 * s + " Q" + 22 * s + " " + -8 * s + " 0 0 Z", "#d9a566", rand("#a9774a", 2)); };
      return p("M52 58 Q54 22 100 22 Q146 22 148 58 Q100 40 52 58 Z", "#ff6b6b") + p("M84 24 Q92 22 100 22 V44 Q76 46 60 54 Q62 30 84 24 Z", "#ffcf3d") + p("M116 24 Q108 22 100 22 V44 Q124 46 140 54 Q138 30 116 24 Z", "#6ab2f2") + l("M50 58 Q100 38 150 58", "#fff", 7) +
        l("M100 22 V6", "#8a7a63", 5) + g(g(fl(1) + fl(-1), "", "mal-propeller") + k(0, 0, 5, "#8a5a34"), "translate(100 4)");
    },
    de: { wer: ["eine Hand", "Hände"], was: "Finger", ort: "Gib mir fünf!", da: "Will ruft: „Gib mir fünf!“ Da ist seine Hand.", eins: "Wie viele Finger hat sie?", noch: ["KLATSCH!", "Noch eine Hand!"],
      frage: "Wie viele Finger sind das?", frei: "Wie viele Finger haben # Hände?", haben: "# Hände haben § Finger.", weg: ["", "Eine Hand muss Nase bohren."],
      schluss: ["25 Finger! Halt, Mampfi ist kitzlig!", "50 Finger! Und alle kleben vom Krapfen.", "Will ruft: „High five!“ KLATSCH!"], hut: ["eine Propellerkappe", "die Propellerkappe"] },
    en: { wer: ["a hand", "hands"], was: "fingers", ort: "High five!", da: "Will shouts, “High five!” Here is his hand.", eins: "How many fingers does it have?", noch: ["CLAP!", "One more hand!"],
      frage: "How many fingers is that?", frei: "How many fingers do # hands have?", haben: "# hands have § fingers.", weg: ["", "One hand has to pick its nose."],
      schluss: ["25 fingers! Stop, Mampfi is ticklish!", "50 fingers! And they are all sticky.", "Will shouts, “High five!” CLAP!"], hut: ["a propeller cap", "the propeller cap"] }
  };

  // ---------- 6: Fliegen mit Socken im Klo ----------
  var BEINE = [[46, 58, 27, 42, 12, 53], [44, 66, 22, 66, 10, 82], [46, 74, 31, 86, 26, 105]], SOCKEN = ["#ff6b6b", "#ffcf3d", "#5b8def", "#7bd17b", "#b79cff", "#ff9f43"];
  R[6] = {
    farbe: ["#a8e6ea", "#54b3bd"], punkte: [[12, 54], [10, 83], [26, 106], [94, 106], [110, 83], [108, 54]], kommt: "summt", gastTon: "hallogaxi",
    bild: function () {
      var fluegel = e(-17, -18, 13, 23, "rgba(210,235,250,.92)", 'transform="rotate(-40 -17 -18)" ' + rand("#7f9db8", 2.4)) + e(17, -18, 13, 23, "rgba(210,235,250,.92)", 'transform="rotate(40 17 -18)" ' + rand("#7f9db8", 2.4));
      var bein = BEINE.map(function (q) { return l("M" + q[0] + " " + q[1] + " L" + q[2] + " " + q[3] + " L" + q[4] + " " + q[5], "#2f3a4a", 4); }).join("");
      var socke = function (q, f) { return g(p("M-6 -13 H6 V2 Q15 3 14 9 Q13 12 8 12 H-1 Q-6 12 -6 6 Z", f, rand(T, 1.6)) + r(-7, -14.500, 14, 5, 2, "#fff", rand(T, 1.4)) + l("M-5 -4 H5", "#fff", 2.6), "translate(" + q[4] + " " + q[5] + ") scale(-1 1)"); };
      return g(fluegel, "translate(60 50)", "mal-fluegel") + bein + spiegel(bein) + BEINE.map(function (q, i) { return socke(q, SOCKEN[i]) + spiegel(socke(q, SOCKEN[i + 3])); }).join("") +
        e(60, 72, 19, 22, "#3f4f66") + k(60, 48, 17, "#3f4f66") + k(50, 44, 10.4, "#e5484d") + k(70, 44, 10.4, "#e5484d") + k(52, 42, 3.6, "#fff") + k(72, 42, 3.6, "#fff") +
        p("M47 61 H73 L77 84 Q60 94 43 84 Z", "#fff", rand("#c3d3e4", 2.4)) + k(60, 75, 3.4, "#9c6438") + l("M54 56 Q60 61 66 56", "#fff", 2.8);
    },
    grund: function () { return F.bad(214) + F.badezimmertuch(104, 34, 0.84) + F.klo(302, 268, 0.94, {}) + F.klorolle(214, 80, 0.8) + F.lacke(220, 292, 90, "#bfe8f5"); },
    gast: function (froh) { return F.gaxi({ x: 100, y: 196, s: 0.98, augen: froh ? "froh" : "auf", mund: froh ? "gross" : "auf" }); },
    hut: function () { return F.duschhaube(); },
    de: { wer: ["eine Fliege", "Fliegen"], was: "Socken", ort: "Fliegen im Klo", da: "Im Klo summt eine Fliege. In Socken!", eins: "Wie viele Socken hat sie?", noch: ["SUMM!", "Noch eine Fliege!"],
      frage: "Wie viele Socken sind das?", frei: "Wie viele Socken haben # Fliegen?", haben: "# Fliegen haben § Socken.", weg: ["SUMM!", "Eine Fliege fliegt davon."],
      schluss: ["30 Socken! Und alle stinken.", "60 Socken! Gaxi schnuppert: „Herrlich!“", "Alle Fliegen tanzen für dich. In Socken!"], hut: ["eine Duschhaube", "die Duschhaube"] },
    en: { wer: ["a fly", "flies"], was: "socks", ort: "Flies in the loo", da: "A fly is buzzing in the loo. In socks!", eins: "How many socks does it have?", noch: ["BUZZ!", "One more fly!"],
      frage: "How many socks is that?", frei: "How many socks do # flies have?", haben: "# flies have § socks.", weg: ["BUZZ!", "One fly flies away."],
      schluss: ["30 socks! And they all stink.", "60 socks! Ploppy sniffs, “Lovely!”", "All the flies are dancing for you. In socks!"], hut: ["a shower cap", "the shower cap"] }
  };

  // ---------- 7: Schlafi schläft wochenlang ----------
  var MONDE = [0, 1, 2, 3, 4, 5, 6].map(function (i) { var a = (196 + i * 24.7) * Math.PI / 180; return [n(60 + Math.cos(a) * 46), n(67 + Math.sin(a) * 47)]; });
  R[7] = {
    farbe: ["#cfc1ff", "#8f7bd6"], punkte: MONDE, kommt: "daemmert", gastTon: "pups",
    bild: function () {
      var id = F.id("w"), h = r(3, 3, 114, 114, 20, "#1d2352") + [[20, 42, 1.2], [60, 42, 1.5], [100, 44, 1.2], [42, 62, 1], [80, 60, 1], [12, 74, 1], [108, 76, 1]].map(function (q) { return k(q[0], q[1], q[2], "#fff6c9"); }).join("");
      h += MONDE.map(function (q) { return k(q[0], q[1], 9.4, "#ffe27a", rand("#e0b93f", 1.4)) + l("M" + n(q[0] - 5) + " " + n(q[1] - 0.5) + " q2.200 2.200 4 0 M" + n(q[0] + 1) + " " + n(q[1] - 0.5) + " q2.200 2.200 4 0", T, 1.3) + l("M" + n(q[0] - 1.6) + " " + n(q[1] + 4) + " q1.600 1.400 3.200 0", T, 1.2); }).join("");
      h += '<clipPath id="' + id + '">' + r(4, 4, 112, 112, 19, "#000") + '</clipPath><g clip-path="url(#' + id + ')">' + g(F.monster("schlafi", { x: 60, y: 131, s: 0.44, schatten: false, armL: null, armR: null, beine: "keine" }), "", "mal-atmet") + p("M2 104 Q30 92 60 98 T118 102 V120 H2 Z", "#7f8fd8") + l("M2 104 Q30 92 60 98 T118 102", "#fff", 3.4) + "</g>";
      return h + r(3, 3, 114, 114, 20, "none", rand("#cdbaff", 4));
    },
    grund: function () { return F.unacht(5, [[300, 60, 50]]) + F.planet("uranus", 300, 58, 34, { dreh: 82 }) + F.flickenland("M-10 244 Q200 200 410 244 V330 H-10 Z", 4, { x: -10, y: 206, b: 420, h: 120, sp: 8, ze: 3, rand: "M-10 244 Q200 200 410 244", dunkel: 0.2 }); },
    gast: function (froh) { return F.mueffi({ x: 100, y: 176, s: 0.94, augen: froh ? "froh" : "auf", mund: froh ? "auf" : "lach" }); },
    hut: function () { return g(p("M52 60 Q48 14 98 10 Q148 6 172 50 Q176 62 167 64 Q150 40 140 58 Q100 44 52 60 Z", "#5b8def") + l("M50 62 Q98 44 142 60", "#fff", 14) + l("M74 26 Q87 36 84 48 M104 17 Q119 30 116 46", "#8fb2f5", 6) + k(170, 69, 12, "#fff", rand("#dfe7f8", 1.6)), "translate(2 -2)"); },
    de: { wer: ["eine Woche", "Wochen"], was: "Nächte", ort: "Schlafi schläft", da: "Schlafi will nur schlafen. Eine ganze Woche lang!", eins: "Wie viele Nächte sind das?", noch: ["CHRRR!", "Noch eine Woche!"],
      frage: "Wie viele Nächte sind das?", frei: "Wie viele Nächte sind # Wochen?", haben: "# Wochen sind § Nächte.", weg: ["", "Eine Woche ist schon vorbei."],
      schluss: ["35 Nächte! Schlafi ist noch immer müde.", "70 Nächte! Schlafi sagt: „Nur noch 40 Jahre!“", "Psst! Schlafi schläft. Jubel ganz leise!"], hut: ["eine Schlafmütze", "die Schlafmütze"] },
    en: { wer: ["a week", "weeks"], was: "nights", ort: "Snoozy is asleep", da: "Snoozy just wants to sleep. For a whole week!", eins: "How many nights is that?", noch: ["ZZZ!", "One more week!"],
      frage: "How many nights is that?", frei: "How many nights are # weeks?", haben: "# weeks are § nights.", weg: ["", "One week is over already."],
      schluss: ["35 nights! Snoozy is still tired.", "70 nights! Snoozy says, “Only 40 years to go!”", "Shh! Snoozy is asleep. Cheer very quietly!"], hut: ["a nightcap", "the nightcap"] }
  };

  // ---------- 8: Kraken tief im Meer ----------
  var ARME = [["M44 62 C26 60 20 44 9 46", 9, 46, "#ffcf3d"], ["M42 68 C24 76 18 66 8 76", 8, 76, "#6ab2f2"], ["M45 74 C32 88 24 86 19 103", 19, 103, "#7bd17b"], ["M52 78 C48 94 42 98 43 111", 43, 111, "#ff9f43"]];
  R[8] = {
    farbe: ["#8fd0f2", "#3f8fc4"], punkte: ARME.map(function (a) { return [a[1], a[2]]; }).concat(ARME.slice().reverse().map(function (a) { return [120 - a[1], a[2]]; })), kommt: "taucht", gastTon: "zwick",
    bild: function () {
      var arm = ARME.map(function (a) { return F.arm(a[0], 9, []); }).join(""), hand = ARME.map(function (a) { return k(a[1], a[2], 8.4, a[3], rand(T, 1.6)) + k(a[1] + 7, a[2] - 5.5, 3.6, a[3], rand(T, 1.6)); }).join("");
      return arm + spiegel(arm) + F.krake({ x: 60, y: 48, s: 0.6 }) + hand + spiegel(hand);
    },
    grund: function () {
      var tang = function (x, h, f) { return l("M" + x + " 312 q-10 " + n(-h / 6) + " 0 " + n(-h / 3) + " t0 " + n(-h / 3) + " t0 " + n(-h / 3), f, 9); };
      return F.grund("#6fd3ee", "#175f9c") + '<g opacity=".26">' + p("M120 0 H176 L96 320 H0 Z M236 0 H276 L262 320 H190 Z M330 0 H384 L420 320 H336 Z", "#fff") + "</g>" + tang(84, 96, "#2f8f7a") + tang(100, 66, "#3aa884") + tang(322, 104, "#2f8f7a") + tang(306, 60, "#3aa884") +
        p("M-10 292 Q90 268 200 286 T410 280 V330 H-10 Z", "#e2c184") + F.muschel(140, 304, 0.7) + F.seestern(262, 304, 0.7, 20) + F.blasen([[72, 120, 7], [84, 92, 5], [330, 96, 8], [318, 66, 5], [200, 34, 6]]) + F.fischlein(116, 44, 0.6, "#ffcf3d", "#f39a45") + F.fischlein(300, 158, 0.56, "#ff8f5e", "#fff", { spiegel: true });
    },
    gast: function (froh) { return F.zwicki({ x: 100, y: 190, s: 1.5, augen: froh ? "froh" : "auf", mund: froh ? "auf" : "lach", scherL: froh ? [-50, -70] : undefined, scherR: froh ? [50, -70] : undefined }); },
    hut: function () {
      var a = ["M-22 14 C-40 20 -44 34 -58 32", "M-14 20 C-24 34 -26 44 -40 46", "M-5 24 C-8 36 -10 42 -16 49"].map(function (q) { return F.arm(q, 9, []); }).join("");
      return g(a + g(a, "scale(-1 1)") + F.krake({ x: 0, y: 0, s: 0.5 }), "translate(100 24)");
    },
    de: { wer: ["eine Krake", "Kraken"], was: "Arme", ort: "Kraken im Meer", da: "Tief im Meer wohnt eine Krake. Sie winkt mit allen Armen.", eins: "Wie viele Arme hat sie?", noch: ["BLUBB!", "Noch eine Krake!"],
      frage: "Wie viele Arme sind das?", frei: "Wie viele Arme haben # Kraken?", haben: "# Kraken haben § Arme.", weg: ["BLUBB!", "Eine Krake taucht unter."],
      schluss: ["40 Arme! Das wird eine große Umarmung.", "80 Arme! Und Zwicki zwickt in jeden.", "Eine Krake zieht um. Auf Mampfis Kopf!"], hut: ["eine kleine Krake", "die kleine Krake"] },
    en: { wer: ["an octopus", "octopuses"], was: "arms", ort: "Octopuses in the sea", da: "Deep in the sea, an octopus is waving.", eins: "How many arms does it have?", noch: ["BLUB!", "One more octopus!"],
      frage: "How many arms is that?", frei: "How many arms do # octopuses have?", haben: "# octopuses have § arms.", weg: ["BLUB!", "One octopus dives away."],
      schluss: ["40 arms! That will be a big hug.", "80 arms! And Nippy nips them all.", "One octopus moves house. Onto Mampfi's head!"], hut: ["a little octopus", "the little octopus"] }
  };

  // ---------- 9: Kegeln am Mars ----------
  var KEGEL = [[60, 34], [40, 52], [80, 52], [20, 70], [60, 70], [100, 70], [40, 90], [80, 90], [60, 112]];
  function kegel(s) { return e(0, 0, 9, 3, "rgba(60,40,20,.28)") + g(p("M-7 0 C-11 -9 -6 -16 -4.500 -21 C-8 -26 -6 -33 0 -33 C6 -33 8 -26 4.500 -21 C6 -16 11 -9 7 0 Q0 3 -7 0 Z", "#fff", rand("#8d9aa8", 1.6)) + p("M-4.800 -20.500 H4.800 L5.600 -17 H-5.600 Z", "#e5484d") + k(-2.6, -27.5, 1.5, T) + k(2.6, -27.5, 1.5, T) + e(0, -23.6, 1.5, s ? 0.7 : 1.7, "#7a1f3d"), "", "mal-kegel"); }
  R[9] = {
    farbe: ["#ffb28c", "#d66f45"], punkte: KEGEL.map(function (q) { return [q[0], q[1] - 9]; }), kommt: "klackt", gastTon: "robotanz",
    bild: function () { return p("M60 6 L118 66 L60 122 L2 66 Z", "#efcf9c", rand("#c99a5b", 3)) + KEGEL.map(function (q) { return drehe(kegel(), q[0], q[1]); }).join(""); },
    grund: function () { return F.marsland(206, { sonne: [292, 46] }) + p("M150 214 H238 L300 330 H92 Z", "#efcf9c") + l("M150 214 L92 330 M238 214 L300 330", "#c99a5b", 5) + l("M180 214 L160 330 M208 214 L230 330", "#dcb67f", 2.5) + F.marsstein(66, 286, 0.5) + F.marsstein(344, 262, 0.4); },
    gast: function (froh) { return F.roboter({ x: 100, y: 188, s: 1.24, spiegel: true }) + (froh ? F.herz(100, 40, 1, "", "#ff5f86") : ""); },
    hut: function () { return g(kegel(true), "translate(100 50) scale(1.9)"); },
    de: { wer: ["eine Kegelbahn", "Kegelbahnen"], was: "Kegel", ort: "Kegeln am Mars", da: "Am Mars wird gekegelt. Der Roboter stellt die Kegel auf.", eins: "Wie viele Kegel sind das?", noch: ["KLACK!", "Noch eine Bahn!"],
      frage: "Wie viele Kegel sind das?", frei: "Wie viele Kegel stehen auf # Bahnen?", haben: "Auf # Bahnen stehen § Kegel.", weg: ["", "Der Roboter räumt eine Bahn weg."],
      schluss: ["Jetzt kommt Stampfi. BUMM! Alle 45 Kegel fallen um!", "BUMM! 90 Kegel! Und wer stellt die wieder auf?", "BUMM! Alle neune!"], hut: ["ein Kegel", "den Kegel"] },
    en: { wer: ["a lane", "lanes"], was: "skittles", ort: "Skittles on Mars", da: "On Mars, the robot is setting up skittles.", eins: "How many skittles are there?", noch: ["CLACK!", "One more lane!"],
      frage: "How many skittles is that?", frei: "How many skittles are on # lanes?", haben: "There are § skittles on # lanes.", weg: ["", "The robot clears one lane away."],
      schluss: ["Here comes Stompy. BOOM! All 45 skittles fall over!", "BOOM! 90 skittles! And who sets them up again?", "BOOM! All nine!"], hut: ["a skittle", "the skittle"] }
  };

  // ---------- 10: Brotkisten für die Rakete ----------
  var BROTE = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (i) { return [n(21 + (i % 5) * 19.5), i < 5 ? 56 : 88]; });
  R[10] = {
    farbe: ["#ffcf8a", "#d9963c"], punkte: BROTE, kommt: "rumpelt", gastTon: "brodel",
    bild: function () {
      var brett = function (y, h) { return r(6, y, 108, h, 2, "#d9a566", rand("#a9774a", 1.6)); }, pfosten = function (x) { return r(x, 34, 7, 80, 2, "#d9a566", rand("#a9774a", 2)); };
      return p("M8 38 L18 24 H102 L112 38 Z", "#8a5a34") + r(8, 38, 104, 72, 3, "#6d4526") + BROTE.map(function (q) { return drehe(F.laib(0, 0, 0.23), q[0], q[1] + 9); }).join("") + brett(66, 6) + brett(101, 12) + pfosten(4) + pfosten(109) + brett(34, 6);
    },
    grund: function () { return F.himmel() + F.wolke(116, 40, 0.8) + F.wolke(214, 28, 0.6) + F.huegel(90, 226, 150, 60, "#c3e99f") + F.huegel(320, 232, 160, 70, "#b5e08f") + F.wiese(200, "#a9dc7c", 10) + F.rakete({ x: 300, y: 252, s: 0.92, schatten: true, spitze: true, fenster: true, fluegel: [0, 1], bunt: true, schlafi: "muetze" }) + F.blume(92, 300, 0.8, "#fff") + F.blume(220, 306, 0.8, "#ffcf3d"); },
    gast: function (froh) { return F.monster("dampfi", { x: 100, y: 194, s: 0.98, augen: froh ? "froh" : "auf", mund: froh ? "auf" : "lach", blick: [-5, 0] }); },
    hut: function () { return F.bauhelm(); },
    de: { wer: ["eine Kiste", "Kisten"], was: "Brote", ort: "Brot für die Rakete", da: "Die Rakete fliegt bald los. Da kommt eine Kiste mit Brot.", eins: "Wie viele Brote sind drin?", noch: ["RUMMS!", "Noch eine Kiste!"],
      frage: "Wie viele Brote sind das?", frei: "Wie viele Brote sind in # Kisten?", haben: "In # Kisten sind § Brote.", weg: ["HAPS!", "Mampfi isst eine Kiste."],
      schluss: ["50 Brote! Das reicht Mampfi bis Mittag.", "100 Brote! HAPS! Alle weg. „Das war ich nicht!“", "RÜLPS! Mampfi gratuliert dir."], hut: ["ein Bauhelm", "den Bauhelm"] },
    en: { wer: ["a crate", "crates"], was: "loaves", ort: "Bread for the rocket", da: "The rocket is leaving soon. Here comes a crate of bread.", eins: "How many loaves are in it?", noch: ["THUD!", "One more crate!"],
      frage: "How many loaves is that?", frei: "How many loaves are in # crates?", haben: "There are § loaves in # crates.", weg: ["GULP!", "Mampfi has eaten one crate."],
      schluss: ["50 loaves! Enough for Mampfi until lunch.", "100 loaves! GULP! All gone. “It wasn't me!”", "BURP! Mampfi congratulates you."], hut: ["a builder's helmet", "the builder's helmet"] }
  };
  Object.keys(R).forEach(function (i) { R[i].n = +i; });

  // ---------- Itti vom Neptun: Bei ihm ist alles verkehrt herum, deshalb zeigt er, dass 3 × 5 und 5 × 3 gleich viel sind ----------
  MAL.ITTI = {
    grund: function () { return F.weltall() + F.sternenfeld(80, 37, [[310, 52, 62]]) + F.planet("neptun", 310, 50, 46) + F.tritonland(216, 7); },
    gast: function (froh) { return F.itti({ x: 100, y: 190, s: 0.9, augen: froh ? "froh" : "auf", mund: froh ? "auf" : "lach" }); }, gastTon: "umdichdreh"
  };
  // Dampfi rechnet vor: Kopf zum Antippen (oben in der Leiste) und ganze Figur mit Dampf (an der Tafel)
  MAL.DAMPFI = {
    kopf: function () { return '<svg viewBox="8 26 184 150" aria-hidden="true">' + F.monster("dampfi", { x: 100, y: 200, schatten: false, armL: null, armR: null, beine: "keine" }) + "</svg>"; },
    rechnet: function () { return '<svg viewBox="-6 -46 212 250" aria-hidden="true">' + g(F.dampf(50, 34, 0.7) + F.dampf(150, 34, 0.7), "", "mal-dampf") + F.monster("dampfi", { x: 100, y: 200, augen: "auf", blick: [6, -7], mund: "o", brauen: "hoch", armR: [186, 86], biegR: [14, 8], armRvorn: true }) + "</svg>"; }
  };
  // Ein Keks vom Blech: Mitte (0, 0), Halbmesser 9. stufe: 0 = roher Teig, 1 = hell gebacken, 2 und 3 = braun mit Schokolade
  MAL.keks = function (stufe) {
    var f = [["#f4e6cc", "#dccaa6"], ["#f0c987", "#d09f55"], ["#dca35f", "#b57c3c"], ["#cf8f49", "#a06a2e"]][stufe], h = k(0, 0, 9, f[0], rand(f[1], 1.4)), i;
    var ch = [[-3.4, -3.2], [3.6, -2], [-1.2, 3.6], [4, 3.4], [-5, 1.4], [0.4, -5.6]];
    for (i = 0; i < [0, 0, 4, 6][stufe]; i++) h += k(ch[i][0], ch[i][1], 1.4, "#5b3820");
    return h;
  };

  // ---------- Geräusche der Ankunft: kurz, damit sie der Stimme nicht ins Wort fallen ----------
  MAL.KLAENGE = {
    kriecht: function () { TOENE.ton(240, 0.5, "sine", 0.1, 330); TOENE.rauschen(0.45, 0.12, 900, 0, 0.8); TOENE.ton(1100, 0.1, "sine", 0.08, 1500, 0.5); },
    flattert: function () { TOENE.rauschen(0.4, 0.3, 900, 0, 0.6); KLANG.mal(4, 0.1, function (v) { TOENE.rauschen(0.06, 0.34, 1500 + v * 900, 0.18 + v, 0.9); }); },
    stampft: function () { KLANG.stapf(0.18, 1); TOENE.rauschen(0.2, 0.4, 420, 0.24, 0.6); },
    plumpst: function () { TOENE.ton(520, 0.26, "sine", 0.09, 150); TOENE.ton(105, 0.22, "sine", 0.4, 50, 0.26); KLANG.mal(9, 0.062, function (v) { TOENE.rauschen(0.05, 0.9, 190, 0.5 + v, 1.3); TOENE.ton(70, 0.05, "sawtooth", 0.1, 60, 0.5 + v); }); },
    klatscht: function () { [0.2, 0.215, 0.235].forEach(function (v) { TOENE.rauschen(0.05, 1, 1500, v, 0.7); }); TOENE.rauschen(0.16, 0.5, 900, 0.22, 0.6); },
    summt: function () { KLANG.fliege(0, 0.8, 0.05); },
    daemmert: function () { TOENE.rauschen(0.6, 0.3, 240, 0, 2.5); TOENE.ton(82, 0.6, "sawtooth", 0.08, 70); TOENE.ton(700, 0.35, "sine", 0.04, 440, 0.62); },
    taucht: function () { KLANG.mal(6, 0.1, function (v) { TOENE.ton(230 + v * 500, 0.09, "sine", 0.17, 520 + v * 700, v); }); },
    klackt: function () { KLANG.mal(9, 0.07, function (v) { TOENE.ton(640 + v * 420, 0.06, "triangle", 0.16, 520 + v * 380, v); TOENE.rauschen(0.02, 0.4, 2300, v, 2); }); },
    rumpelt: function () { TOENE.ton(110, 0.24, "sine", 0.45, 46, 0.2); TOENE.rauschen(0.18, 0.45, 340, 0.2, 0.8); TOENE.ton(250, 0.1, "triangle", 0.14, 160, 0.36); },
    // Alle Kegel fallen um
    alleneune: function () { TOENE.rauschen(0.7, 0.4, 170, 0, 0.8); KLANG.mal(4, 0.16, function (v) { TOENE.ton(92, 0.13, "sine", 0.28, 60, v); }); KLANG.stapf(0.72, 1); KLANG.mal(11, 0.055, function (v) { TOENE.ton(520 + (v * 7919) % 420, 0.07, "triangle", 0.17, 380, 0.74 + v); TOENE.rauschen(0.03, 0.5, 1900, 0.74 + v, 1.6); }); }
  };

  // ---------- Feste Texte ----------
  MAL.TEXTE = {
    de: {
      einheit: ["", "Einser", "Zweier", "Dreier", "Vierer", "Fünfer", "Sechser", "Siebener", "Achter", "Neuner", "Zehner"], titel: "Mampfis Einmaleins", waehle: "Such dir eine Reihe aus! Mampfi sitzt dort, wo es gut weitergeht.",
      kurz: function (z) { return z + "er"; }, reihe: function (z) { return z + "er-Reihe"; }, reiheSag: function (z) { return "Die " + this.einheit[z] + "reihe."; },
      stufen: ["1 bis 5", "6 bis 10", "gemischt"], stufenSag: "Tipp auf einen Stern!",
      noch: function (a, b) { return a + " und noch " + b + "."; }, minus: function (a, b) { return a + " weniger " + b + "."; }, summe: function (m, z) { return this.mal(m, z) + " ist " + Array(m + 1).join(" plus " + z).slice(6) + "."; }, sind: function (m, z) { return (m === 1 ? "Ein " + this.einheit[z] + " ist " : m + " " + this.einheit[z] + " sind ") + m * z + "."; },
      mal: function (m, z) { return (m === 1 ? "Einmal " : m + " mal ") + z; }, ist: function (m, z, erg) { return this.mal(m, z) + " ist " + erg + "."; },
      zaehl: "Tipp an und zähl nach!", weiter: function (a) { return "Tipp an und zähl von " + a + " weiter!"; }, frag: "Frag Dampfi!",
      irrtum: function (m, z, s) { return "Mampfi sagt: " + m + " mal " + z + " ist " + s + ". Stimmt das?"; }, stimmt: "stimmt", stimmtNicht: "stimmt nicht", erwischt: "Gut aufgepasst!", recht: "Mampfi hat recht!", ausreden: ["Ich hab nur geraten!", "Ich hatte Hunger!", "Ups! Verzählt!", "Das war ich nicht!"], stolz: ["Siehst du!", "Ich bin ein Genie!"],
      tausch: "Itti dreht das Blech um! Wie viele Kekse sind es jetzt?", tauschDa: function (m, z) { return m + " Reihen mit " + (z === 1 ? "einem Keks" : z + " Keksen") + " sind " + m * z + "."; }, dieselben: "Dieselben Kekse!", auch: function (m, z) { return this.mal(m, z) + " ist auch " + m * z + "."; }, ollah: "Ollah!",
      bild: function (m, z) { return "Welches Bild zeigt " + m + " mal " + z + "?"; }, doppelt: "Da ist ein Spiegel. Jetzt sind es doppelt so viele!", nochmal: function (a) { return a + " und noch einmal " + a + "."; }, uebrig: "Wie viele sind noch da?",
      geschafft: function (z) { return "Du hast die " + this.einheit[z] + "reihe geschafft!"; }, behalten: function (h) { return "Mampfi darf " + h + " behalten!"; }, alle: "Du hast alle zehn Reihen geschafft! Mampfi verneigt sich vor dir.",
      kunterbunt: "Kunterbunt", kunterbuntSag: "Kreuz und quer durch alle Reihen!", buntNoch: "Dafür brauchst du zwei Reihen mit einem Stern.", blech: "Keksblech", blechSag: "Tipp einen Keks an. Dampfi rechnet ihn dir vor.", blechZahl: function (z) { return z + " von 100 Keksen sind gebacken."; }, zeig: "Dampfi rechnet vor", nochmalZeigen: "Nochmal zeigen",
      hutFuer: function (z) { return "Das gibt es für die " + this.einheit[z] + "reihe im Einmaleins."; }, huete: "Aus dem Einmaleins",
      // Dampfi an der Tafel
      zehner: function (t) { return (t === 1 ? "Ein" : t) + " Zehner und noch einer. Zähl nur die Zehner!"; }, zehnerDazu: "Zähl nur die Zehner!", sofort: function (a, b) { return a + " hat keine Einer. Jetzt kommen " + b + " dazu."; }, bleibt: function (ea, b, zehner) { return (zehner ? "Die Zehner bleiben. " : "") + ea + " und noch " + b + "."; }, voll: "Das macht den Zehner ganz voll!",
      ueber: function (z) { return "Zuerst " + z.s1 + ", dann sind es " + z.z + ". Und dann noch " + z.s2 + "."; }, beides: function (ta, tb, ea, eb) { return "Zuerst " + ta + " und " + tb + ". Dann " + ea + " und " + eb + "."; },
      zehnerweg: "Ein Zehner ist weg. Zähl nur die Zehner!", auf: function (b, r) { return "Ein Zehner geht auf. " + b + (b === 1 ? " ist" : " sind") + " weg, " + r + (r === 1 ? " bleibt." : " bleiben."); }, genau: "Die Einer sind weg. Die Zehner bleiben.", weniger: function (ea, b) { return this.minus(ea, b) + " Die Zehner bleiben."; }, unter: function (z) { return "Zuerst " + z.s1 + " weg, dann sind es " + z.z + ". Und dann noch " + z.s2 + " weg."; },
      zehnmal: function (z) { return "10 " + this.einheit[z] + (z === 10 ? " sind ein Hunderter." : " sind gleich viel wie " + (z === 1 ? "ein Zehner" : z + " Zehner") + "."); }, start: function (m, z) { return this.ist(m, z, m * z) + (m === 10 ? " Das ist ein " + this.einheit[z] + " zu viel." : " Von da geht es weiter."); }, wievielNun: "Wie viel ist es dann?"
    },
    en: {
      einheit: ["", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"], titel: "Mampfi's Times Tables", waehle: "Pick a table! Mampfi is sitting where it's good to go on.",
      kurz: function (z) { return "× " + z; }, reihe: function (z) { return z + " times table"; }, reiheSag: function (z) { return "The " + z + " times table."; },
      stufen: ["1 to 5", "6 to 10", "mixed"], stufenSag: "Tap a star!",
      noch: function (a, b) { return a + " and " + b + " more."; }, minus: function (a, b) { return a + " take away " + b + "."; }, summe: function (m, z) { return this.mal(m, z) + " is " + Array(m + 1).join(" plus " + z).slice(6) + "."; }, sind: function (m, z) { return (m === 1 ? "One " + this.einheit[z] + " is " : m + " " + this.einheit[z] + (z === 6 ? "es" : "s") + " are ") + m * z + "."; },
      mal: function (m, z) { return m + " times " + z; }, ist: function (m, z, erg) { return this.mal(m, z) + " is " + erg + "."; },
      zaehl: "Tap and count!", weiter: function (a) { return "Tap and count on from " + a + "!"; }, frag: "Ask Puffy!",
      irrtum: function (m, z, s) { return "Mampfi says: " + m + " times " + z + " is " + s + ". Is that right?"; }, stimmt: "right", stimmtNicht: "wrong", erwischt: "Well spotted!", recht: "Mampfi is right!", ausreden: ["I was only guessing!", "I was hungry!", "Oops! Miscounted!", "It wasn't me!"], stolz: ["You see!", "I'm a genius!"],
      tausch: "Pip turns the tray! How many cookies now?", tauschDa: function (m, z) { return m + " rows of " + z + (z === 1 ? " cookie are " : " cookies are ") + m * z + "."; }, dieselben: "The same cookies!", auch: function (m, z) { return m + " times " + z + " is " + m * z + ", too."; }, ollah: "Olleh!",
      bild: function (m, z) { return "Which picture shows " + m + " times " + z + "?"; }, doppelt: "Here is a mirror. Now there are twice as many!", nochmal: function (a) { return a + " and " + a + " again."; }, uebrig: "How many are left?",
      geschafft: function (z) { return "You finished the " + z + " times table!"; }, behalten: function (h) { return "Mampfi may keep " + h + "!"; }, alle: "You finished all ten tables! Mampfi takes a bow to you.",
      kunterbunt: "Mixed up", kunterbuntSag: "All over the place, through all the tables!", buntNoch: "For that you need two tables with a star.", blech: "Cookie tray", blechSag: "Tap a cookie. Puffy shows you how it works.", blechZahl: function (z) { return z + " of 100 cookies are baked."; }, zeig: "Puffy shows you how", nochmalZeigen: "Show me again",
      hutFuer: function (z) { return "You get this for the " + z + " times table."; }, huete: "From the times tables",
      zehner: function (t) { return t + (t === 1 ? " ten" : " tens") + " and one more. Just count the tens!"; }, zehnerDazu: "Just count the tens!", sofort: function (a, b) { return a + " has no ones. Now " + b + " come along."; }, bleibt: function (ea, b, zehner) { return (zehner ? "The tens stay. " : "") + ea + " and " + b + " more."; }, voll: "That fills the ten right up!",
      ueber: function (z) { return "First " + z.s1 + ", that makes " + z.z + ". And then " + z.s2 + " more."; }, beides: function (ta, tb, ea, eb) { return "First " + ta + " and " + tb + ". Then " + ea + " and " + eb + "."; },
      zehnerweg: "One ten is gone. Just count the tens!", auf: function (b, r) { return "One ten opens up. " + b + (b === 1 ? " is" : " are") + " gone, " + r + (r === 1 ? " is" : " are") + " left."; }, genau: "The ones are gone. The tens stay.", weniger: function (ea, b) { return this.minus(ea, b) + " The tens stay."; }, unter: function (z) { return "Take away " + z.s1 + ", that makes " + z.z + ". Then " + z.s2 + " more."; },
      zehnmal: function (z) { return "10 " + this.einheit[z] + (z === 6 ? "es" : "s") + (z === 10 ? " are one hundred." : " are the same as " + (z === 1 ? "one ten" : z + " tens") + "."); }, start: function (m, z) { return this.ist(m, z, m * z) + (m === 10 ? " That's one " + this.einheit[z] + " too many." : " From there we go on."); }, wievielNun: "So how many is that?"
    }
  };
})(FIGUREN);
