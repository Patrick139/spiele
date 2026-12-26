// neptun.js — Buch „Mampfi am Neptun“ (Weltraum, Teil 8). Aufbau eines Buchs: siehe buch.js.
// Jedes Bild hat drei Bewegungen, eine je Antippen, in der Reihenfolge des Textes; dazu drei Geräusche. Itti, sein Mond, die Torte, Diamanten und der Sturm stehen in neptunland.js.
// Musik (musik.js): auf Seite 3 und 14 ein Geburtstagslied, auf Seite 10 dasselbe Lied rückwärts, auf Seite 4 die Sternenkarte. Der Sturm zieht von selbst.
//
// Was davon stimmt und was erfunden ist (Stand Dezember 2026):
//   Seite 4   Ein Geburtstag ist eine Runde: Die Erde war wieder einmal um die Sonne. Sie fährt gegen den Uhrzeigersinn, wenn man von Norden daraufschaut, wie alle Planeten.
//   Seite 5   So hat man den Neptun gefunden: 1846 rechnete Urbain Le Verrier aus, wo er sein muss, weil etwas am Uranus zog. Johann Galle schaute hin, und da war er. Der Uranus auf Dampfis Tafel eiert deshalb.
//             Auf Bildern ist er oft kräftig blau; wirklich ist er heller, fast wie der Uranus (Neuberechnung 2024). „100 + 100 = 200“ hat Dampfi schon in Teil 1 gerechnet.
//   Seite 6   Am Neptun weht der stärkste Wind von allen Planeten, über 2000 Kilometer in der Stunde, doppelt so schnell wie ein Flugzeug fliegt. Fährt Luft schnell an einem offenen Fenster vorbei, zieht sie Dinge hinaus.
//   Seite 8   Wer nichts wiegt, fällt nicht hinunter, und derselbe Wind trägt ihn gleich schnell wie die Torte. Tief im Neptun regnet es wahrscheinlich Diamanten; im Labor hat man das nachgemacht.
//             Ein Diamant ist der härteste Stein, den es in der Natur gibt.
//   Seite 9   Der Neptun hat 16 Monde, die man kennt. Der größte heißt Triton. Als einziger großer Mond im Sonnensystem fliegt er verkehrt herum um seinen Planeten. Ein paar ganz kleine tun das auch.
//             Darum steht im Buch „der größte“, und nicht „einer“. Ein Teil von ihm schaut aus wie die Schale einer Zuckermelone. Es piept dort nichts.
//   Seite 11  Eine Runde um die Sonne dauert am Neptun 165 Jahre: Sein Weg ist länger, und er ist langsamer. Seit man ihn entdeckt hat, ist er erst einmal herumgekommen, 2011. So alt ist auch Itti.
//   Seite 12  Weil Ittis Mond gegen den Wind fährt, kommt ihm die Torte entgegen.
//   Seite 14  Dass man eine Kerze anpusten kann, stimmt nur bei Itti.
//
// Der Bogen zu den anderen Teilen: „Das war ich nicht!“ sagt Mampfi seit dem Mars, meistens war er es doch. Diesmal stimmt es, und keiner glaubt ihm. Der Beweis klebt an der Torte: seine Pflaster (ab Seite 8).
// Müffi ist seit dem Uranus dabei und sitzt auf dem Eis, damit er nicht stinkt. An Bord sind Mampfi, Dampfi, Schlafi, Wirbli, der Würfel und Müffi. Schlafi verschläft alles bis zur letzten Seite.
// Ittis Name und sein Gruß sind verkehrt herum gleich lustig: Itti, „Ollah“ (Hallo), auf Englisch Pip und „Olleh“, auf Koreanisch 삐삐 und 녕안 (안녕). „Um dich dreh!“ heißt „Dreh dich um!“.
// Zum Entdecken: das Küken aus dem Ei vom Uranus (Klasse kueken) auf jeder Seite. Am Schluss sitzt es auf Ittis Lampe und bleibt bei ihm, denn der macht auch PIEP.

(function (F) {
  "use strict";
  var e = F.e, k = F.k, r = F.r, p = F.p, l = F.l, g = F.g, n = F.n, nur = F.nur, weg = F.weg, statt = F.statt, ziel = F.ziel, rand = F.rand, X = F.monster, T = F.TINTE;
  var mit = F.mit, helm = F.siebmampfi, W = F.wuerfel, WI = F.wirbli, MU = F.mueffi, IT = F.itti, torte = F.torte, boe = F.boe, HUT = F.partyhut();

  // ---------- Bausteine für dieses Buch ----------
  function an(zug, was, wie) { return [zug, was, wie || "d3"]; }                 // ein Gesicht für ein einzelnes Mal Antippen
  function all(saat, frei) { return F.weltall() + F.sternenfeld(80, saat, frei); }
  // Glas mit dem Würfel, obendrauf sitzt Müffi: Fuß des Glases bei (x, y); o: Angaben für den Würfel, m: für Müffi
  function paar(x, y, s, o, m, kl) { return g(F.saftglas(x, y, s, W(-2, 6, 0.98, mit({ augen: "gross", mund: "auf", arme: true, blick: [2, -8] }, o)), false, true) + MU(mit({ x: x, y: y - 88 * s, s: 0.52 * s, ohneMief: true }, m)), "", kl); }
  function schlafiPult() { return g(X("schlafi", { x: 374, y: 172, s: 0.38, dreh: -64, schatten: false }), "", "i-atmen"); }
  function kueken(x, y, s, kl, o) { return '<g class="kueken">' + F.kueken(mit({ x: x, y: y, s: s, kl: kl }, o)) + "</g>"; }
  function wimpel(kl) { return g(F.wimpel(4, 20, 150, 26, 12, 6) + F.wimpel(250, 26, 396, 14, 12, 6), "", kl); }
  // Die Kommandozentrale mit Wimpeln (Seite 3 und 7)
  function zimmer(fenster, kl) { return F.zentrale({ fenster: F.weltall() + F.sternenfeld(110, 5) + (fenster || ""), fensterR: 40, fensterY: 58, schlafi: schlafiPult() }) + wimpel(kl); }
  // Gestrichelte Bahn um (x, y): a waagrecht, b senkrecht
  function bahn(x, y, a, b, dreh, dick) { return g(e(0, 0, a, b, "none", rand("#ffe9a8", dick || 2.2) + ' stroke-dasharray="8 8" stroke-linecap="round" opacity=".62"'), "translate(" + x + " " + y + ") rotate(" + (dreh || 0) + ")"); }
  // Was auf so einer Bahn fährt: q = b durch a, w = wo es steht (Grad, 0 ist rechts, dann im Uhrzeigersinn weiter). Beim Antippen dreht sich die Bahn (kl), und was darauf fährt, dreht sich zurück und bleibt aufrecht
  function umlauf(x, y, a, q, w, was, kl) {
    var gegen = kl.split("|").map(function (t) { return t ? t + " zurueck" : ""; }).join("|");
    return g(g(g(g(g(was, "rotate(" + -w + ") scale(1 " + (1 / q).toFixed(4) + ")"), "", gegen), "translate(" + a + " 0)"), "", kl), "translate(" + x + " " + y + ") scale(1 " + q + ") rotate(" + w + ")");
  }
  // Zahlen, die beim Antippen durchlaufen; am Schluss steht die letzte da. b: Breite des Schilds
  function zaehlwerk(zahlen, zug, b) { return zahlen.map(function (z, i) { return i === zahlen.length - 1 ? weg(F.rundenzahl(z, b), zug, "zlang") : nur(F.rundenzahl(z, b), zug, "zaehl z" + i); }).join(""); }

  BUECHER.push({
    id: "neptun", teil: 8, ort: "neptun", farbe: "#a9c4ff", farbe2: "#2c4aa8",
    laute: { de: { wusch: "windstoss" }, en: { whosh: "windstoss" } },             // WUSCH ist hier der Sturm und nicht die Rakete
    titel: { de: ["Mamp-fi", "am Nep-tun"], en: ["Mamp-fi", "on Nep-tune"], ko: ["해왕성에 간", "맘피"] },
    bild: function () {
      return all(12, [[204, 112, 92]]) + boe([[92, 40, 104, 9], [70, 74, 82], [100, 104, 104], [404, 60, 88], [372, 96, 58, 9], [410, 128, 62]], "#cfe0ff", 5, 0.5) + F.planet("neptun", 204, 110, 74) +
        g(helm({ x: 84, y: 316, s: 0.86, augen: "gross", brauen: "hoch", blick: [9, 1], mund: "", vorne: F.pflaster(), armL: [10, 158], armR: [196, 118], schatten: false }), "", "a-schaukeln") + g(IT({ x: 320, y: 306, s: 0.82, augen: "froh", mund: "gross", armL: [4, 100], armR: [202, 84] }), "", "a-lach") + F.partyhutBei(345, 299, 0.52, 118, "a-huepf") +
        torte(202, 314, 0.92, { zahl: 8, teller: true, flamme: true, kl: "a-wackel" }) + kueken(268, 316, 0.56, "a-huepf2");
    },
    woerter: [
      ["Tor-te", "cake", "케이크", function () { return torte(60, 104, 0.72, { teller: true }); }],
      ["Ker-ze", "can-dle", "촛불", function () { return F.schein(60, 34, 46, "#ffd25c", 0.9) + p("M32 104 Q32 94 44 94 H76 Q88 94 88 104 Q88 110 60 110 Q32 110 32 104 Z", "#6ab2f2") + r(47, 46, 26, 54, 4, "#fff6d6", rand("#e6d3a3", 2)) + p("M47 60 L73 48 V58 L47 70 Z M47 80 L73 68 V78 L47 90 Z", "#ff8fae") + l("M60 46 V38", "#6b5a45", 3.4) + p("M60 8 q15 18 0 32 q-15 -14 0 -32 Z", "#ffb02e") + p("M60 20 q7 10 0 17 q-7 -7 0 -17 Z", "#fff2b0"); }],
      ["Hut", "hat", "모자", function () { return F.partyhutBei(60, 108, 1.34, 0); }],
      ["Wind", "wind", "바람", function () { return l("M12 44 H74 a15 15 0 1 0 -15 -15 M12 62 H96 a13 13 0 1 1 -13 13 M22 80 H58 a12 12 0 1 1 -12 12", "#5b8def", 8) + l("M12 44 H74 M12 62 H96 M22 80 H58", "#9cc0f8", 2.6); }],
      ["Di-a-mant", "dia-mond", "다이아몬드", function () { return F.diamant(60, 66, 2.24) + F.glanz(98, 26, 15) + F.glanz(24, 92, 9); }],
      ["Spie-gel", "mir-ror", "거울", function () { return l("M60 84 V108", "#e5484d", 12) + k(60, 46, 42, "#e5484d") + k(60, 46, 36, "#bfe9fb") + F.kreisschnitt(60, 46, 36, k(60, 46, 36, "#d8f3fd") + helm({ x: 60, y: 118, s: 0.52, schatten: false, augen: "auf", mund: "lach", armL: null, armR: null })) + l("M33 36 Q38 20 54 16", "#fff", 5); }]
    ],
    seiten: [
      // 3: Mampfi darf nicht kosten
      { de: ["Damp-fi hat Ge-burts-tag!", "Mamp-fi hat ei-ne Tor-te.", "Er darf nicht kos-ten!", "Sein Mund ist zu-ge-klebt.", "Er mum-melt."],
        en: ["It is Puff-y’s birth-day!", "Mamp-fi has a cake.", "He must not taste it!", "His mouth is taped shut.", "He mum-bles."],
        ko: ["모락이 생일이에요!", "맘피가 케이크를 가져와요.", "먼저 먹으면 안 돼요!", "입에 반창고를 붙였어요.", "*읍읍!"], ton: "festauftakt|nichtkosten|zugeklebt", musik: "geburtstag",
        bild: function () {
          var ort = { x: 176, y: 318, s: 0.8, schatten: false }, M = function (o) { return helm(mit(ort, o)); };
          return zimmer(F.planet("uranus", 196, 164, 20, { dreh: 82 }), "a-flatter||") + torte(98, 312, 1.2, { zahl: 8, teller: true, flamme: function (h) { return g(h, "", "a-pop v12||"); }, kl: "a-roll|a-zitter|" }) +
            g(X("dampfi", { x: 338, y: 318, s: 0.68, augen: "froh", mund: "lach", kopf: HUT, armL: [30, 176], armR: [170, 176], schatten: false, mienen: [an(1, { augen: "froh", mund: "gross" }), an(2, { augen: "auf", brauen: "boese", mund: "auf", blick: [-7, 0] })] }), "", "a-huepf|a-nein|a-lach") +
            paar(262, 316, 0.5, { augen: "gross", mund: "o", blick: [-7, -3] }, { augen: "gross", brauen: "hoch", mund: "o", blick: [-6, 0], mienen: [an(1, { augen: "froh", mund: "gross" })] }, "a-huepf2|a-nein v1|a-wackel") +
            weg(weg(g(M({ augen: "gross", brauen: "hoch", blick: [-7, 1], mund: "", armL: [-24, 118], biegL: [0, -14], armR: [178, 160], vorne: nur(F.mund("zunge", 100, 122), 3, "d0") + F.pflaster("||a-wurf", "||a-wurf v3") }), "", "||a-zitter v12"), 1, "d3"), 2, "d3") +
            nur(g(M({ augen: "froh", mund: "gross", armL: [-24, 118], biegL: [0, -14], armR: [196, 74] }), "", "a-huepf"), 1, "d3") + nur(g(M({ augen: "herz", mund: "zunge", armL: [-46, 66], biegL: [0, -10], armR: [178, 160] }), "", "|a-schleck") + F.tropfen(194, 288, 0.8, "", "|a-tropf") + F.tropfen(206, 292, 0.6, "", "|a-tropf v2"), 2, "d3") +
            kueken(26, 316, 0.56, "a-huepf||a-guck") + nur(F.konfetti(1, 5), 1, "d4");
        } },
      // 4: Eine Runde ist ein Jahr
      { de: ["Ei-ne Run-de um die Son-ne:", "Das ist ein Jahr.", "Damp-fi hat schon acht!", "Sie wünscht sich", "den ach-ten Pla-ne-ten."],
        en: ["One lap a-round the sun:", "That is one year.", "Puff-y has done eight!", "She wish-es for", "plan-et num-ber eight."],
        ko: ["지구가 해를 돌아요.", "한 바퀴가 일 년이에요.", "모락이는 벌써 여덟 바퀴예요!", "소원은 여덟 번째 행성이에요."], ton: "jahresrunde|achtrunden|wunsch", musik: "karte",
        bild: function () {
          var X0 = 138, Y0 = 196, a = 112, q = 0.68;
          return all(63, [[X0, Y0, 92], [92, 40, 60]]) + F.weltsonne(X0, Y0, 33, 16, "i-sonne") + bahn(X0, Y0, a, a * q, 0, 3) + F.zielfahne(X0, Y0 - a * q, 0.66) +
            umlauf(X0, Y0, a, q, 22, g(g(F.erde(0, 0, 33) + X("dampfi", { x: 0, y: -20, s: 0.47, augen: "froh", mund: "gross", kopf: HUT, armL: [-6, 64], armR: [206, 64], beine: "sitz", schatten: false, mienen: [an(3, { augen: "stern", mund: "auf" })] }), "rotate(6)"), "", "||a-lach"), "a-jahr|a-achtjahre|") + boe([[206, 284, 34], [190, 299, 30], [222, 300, 12]], "#fff", 4, 0.6, "a-weg d3|a-weg zlang|") +
            weg(g(F.gedanke(298, 58, 116, 92, 270, 122, F.planet("neptun", 296, 61, 26) + g(l("M-26 0 H26 M0 -26 V26", "#ff6b8b", 6), "translate(296 61) rotate(-8)") + F.schleife(296, 34, 0.6) + r(314, 71, 24, 26, 7, "#e5484d", rand("#fff", 2.4)) + F.t(326, 91, "8", 19, "#fff")), "", "||a-blase"), [1, 2], "d4") +
            F.rundenschild(296, 290, 8, 1.24, weg(zaehlwerk([0, 1, 2, 3, 4, 5, 6, 7, 8], 2, 66), 1, "d4") + nur(F.rundenzahl(0, 66), 1, "d3") + nur(F.rundenzahl(1, 66), 1, "d1 w10")) +
            g(helm({ x: 44, y: 318, s: 0.42, augen: "gross", brauen: "hoch", blick: [6, -8], mund: "", vorne: F.pflaster(), armL: [16, 150], armR: [184, 150], schatten: false }), "", "a-guck|a-schwindel|a-nick") + kueken(326, 268, 0.46, "a-guck|a-wackel|a-huepf");
        } },
      // 5: Dampfi rechnet
      { de: ["Wo ist Nep-tun heu-te?", "Damp-fi rech-net und dampft.", "„Da muss er sein!“", "Und da ist er!", "Er ist ganz blau."],
        en: ["Where is Nep-tune to-day?", "Puff-y thinks hard.", "“It must be there!”", "And there it is!", "All blue."],
        ko: ["해왕성은 어디 있을까요?", "모락이가 계산해요. *푸슈슈!", "“바로 저기야!”", "정말 거기 있어요!", "아주 파래요."], ton: "wosuchen|kopfdampf|entdeckt",
        bild: function () {
          var K = "#eaf6ef", frage = function (x, y, gr, v) { return g(F.t(x, y, "?", gr, "#ffcf3d"), "", "a-pop" + v); };
          return F.zentrale({ fenster: F.weltall(), fensterR: 6, fensterY: 130, ohnePult: true }) + F.fensterreifen(326, 78, 68, F.weltall() + F.sternenfeld(160, 9, [[200, 160, 34]]) + weg(F.planet("neptun", 200, 160, 31, { kl: "||a-naeher" }), [1, 2], "d3")) +
            F.tafel(16, 82, 194, 134, g(k(44, 190, 13, "none", rand(K, 3)) + F.striche(44, 190, 18, 25, 7, -100, 10, K, 3) + '<path d="M44 118 A72 72 0 0 1 116 190" fill="none" stroke="' + K + '" stroke-width="2.4" stroke-dasharray="5 6" opacity=".8"/>' + l("M66 108 q10 -7 17 3 t17 6 t13 14", K, 3), "", "|a-schreib|") + g(F.planet("uranus", 100, 131, 13, { dreh: 82 }), "", "|a-pop v5|") +
              g(l("M116 127 L146 118 M138 113 L147 118 L141 126", "#ffcf3d", 3.4) + '<circle cx="168" cy="112" r="16" fill="none" stroke="#ffcf3d" stroke-width="3" stroke-dasharray="6 5"/>', "", "|a-schreib v12|") + g(weg(F.t(168, 120, "?", 23, "#ffcf3d"), 3, "d3"), "", "a-wackel|a-pop w7|") + nur(g(F.planet("neptun", 168, 112, 15), "", "||a-pop"), 3, "d3") + g(F.t(158, 172, "100 + 100", 15, K) + F.t(158, 192, "= 200", 15, K), "", "|a-schreib v12|")) +
            F.dampf(216, 206, 0.62, "|a-steig|") + F.dampf(318, 206, 0.62, "|a-steig v2|") + nur(F.dampf(196, 168, 0.95, "|a-steig v3") + F.dampf(306, 164, 1, "|a-steig v5"), 2, "d3") +
            g(X("dampfi", { x: 268, y: 318, s: 0.8, augen: "stern", mund: "gross", kopf: HUT, armL: [-34, 70], biegL: [0, 10], armR: [196, 40], biegR: [14, 0], schatten: false, mienen: [an(1, { augen: "gross", brauen: "hoch", mund: "o", blick: [6, -8] }), an(2, { augen: "auf", brauen: "boese", mund: "strich", blick: [-8, -4] })] }), "", "a-guck|a-zitter|a-huepf") +
            g(helm({ x: 370, y: 318, s: 0.48, augen: "gross", brauen: "hoch", mund: "", blick: [-4, -9], armR: [176, 60], vorne: F.pflaster(), schatten: false }), "", "a-guck v2|a-schreck v5|a-huepf2") + nur(frage(236, 158, 34, "") + frage(268, 132, 48, " v2") + frage(304, 164, 30, " v3"), 1, "d3") + F.glanz(286, 34, 9, "||a-blitz v5") + F.glanz(372, 118, 7, "||a-blitz v8") + kueken(150, 317, 0.56, "a-guck|a-schreck v5|a-huepf");
        } },
      // 6: Das Fenster geht auf
      { de: ["Müf-fi macht PUPS! I-gitt!", "Au-gen zu! Fens-ter auf!", "WUSCH! So ein Wind!", "Die Tor-te ist weg!"],
        en: ["Whiff-y goes TOOT! Yuck!", "Eyes shut! Win-dow o-pen!", "WHOOSH! What a wind!", "The cake is gone!"],
        ko: ["*뽕! 솔솔이 방귀예요.", "모두 눈을 감아요.", "맘피가 창문을 열어요.", "*휘잉! 바람이 아주 세요!", "케이크가 없어졌어요!"], ton: "pups|fensterauf|windstoss",
        bild: function () {
          var ort = { x: 218, y: 320, s: 0.74, schatten: false }, M = function (o) { return helm(mit(ort, o)); }, FX = 292, FY = 116, FR = 116;
          var scheibe = '<g opacity=".5">' + k(81, 0, 81, "#bfe9fb") + "</g>" + l("M28 -26 Q40 -58 74 -66", "#fff", 7, 'opacity=".8"') + k(81, 0, 81, "none", rand("#e9f8ff", 5)) + r(146, -10, 12, 20, 4, "#ffcf3d");
          var wolke = [[128, 204, 12], [186, 196, 15], [150, 204, 16], [146, 180, 18], [182, 172, 17], [166, 190, 22]];
          return F.zentrale({ fenster: F.weltall(), fensterR: 6, fensterY: 130, ohnePult: true, ohneTisch: true }) + g(F.wimpel(2, 18, 176, 14, 14, 7), "", "||a-flatter") + F.fensterreifen(FX, FY, FR, F.sturmhimmel(6, null, null, "||a-sturm")) +
            weg(ziel(torte(FX + 14, FY + 44, 0.62, { zahl: 8, dreh: 24, rauch: true, pflaster: function (h) { return weg(h, 3, "d1"); } }), 44, 158, "||a-hinausweh"), [1, 2], "d3") + boe([[262, 86, 74], [250, 116, 104], [258, 148, 84]], "#fff", 5, 0.8, "a-weg d3|a-weg d3|a-sog") + weg(boe([[366, 92, 34], [360, 142, 26]], "#fff", 4, 0.7), [1, 2], "d3") +
            nur(torte(350, 316, 0.98, { zahl: 8, flamme: true }), [1, 2], "d3") + weg(g(g(scheibe, "", "|a-aufklapp|"), "translate(" + (FX - 81) + " " + FY + ") scale(-.2 1)"), 1, "d3") + nur(g(scheibe, "translate(" + (FX - 81) + " " + FY + ")"), 1, "d3") +
            g(X("dampfi", { x: 60, y: 318, s: 0.66, augen: "kneif", brauen: "sorge", mund: "schief", kopf: HUT, armL: [62, 108], armR: [138, 108], armLvorn: true, armRvorn: true, biegL: [-26, 10], biegR: [26, 10], schatten: false }), "", "a-schreck||a-zitter") +
            paar(134, 316, 0.5, { augen: "kneif", mund: "o" }, { augen: "zu", mund: "klein", mienen: [an(1, { augen: "froh", mund: "gross" })] }, "a-lach||a-zitter") + nur(F.pups(wolke, 150, 268, "a-pufft%"), 1, "d3") +
            weg(weg(g(M({ augen: "gross", brauen: "hoch", mund: "gross", blick: [7, -7], armL: [30, 30], armR: [182, 20], vorne: F.batz(150, 118, 0.3, false, 0, "||a-pop v8") + F.batz(66, 146, 0.16, true, 0, "||a-pop v8") }), "", "||a-zitter"), 1, "d3"), 2, "d3") +
            nur(g(M({ augen: "kneif", brauen: "sorge", mund: "", vorne: F.pflaster(), armL: [40, 150], armR: [160, 150] }), "", "a-schreck v2"), 1, "d3") + nur(g(M({ augen: "zu", mund: "", vorne: F.pflaster(), armL: [6, 60], armR: [150, 4], biegR: [22, 10] }), "", "|a-ruck"), 2, "d3") +
            nur(ziel(g(F.pflaster(), "translate(218 266) scale(.74) translate(-100 -127)"), 108, -120, "||a-flieg"), 3, "d1") + kueken(236, 160, 0.56, "||a-zitter", { dreh: 64 });
        } },
      // 7: Keiner glaubt ihm
      { de: ["Al-le schau-en Mamp-fi an.", "Er hat Tor-te am Mund.", "„Das war ich nicht!“", "Dies-mal stimmt es!", "A-ber kei-ner glaubt ihm."],
        en: ["They all look at Mamp-fi.", "Cake on his mouth!", "“It was not me!”", "This time it’s true!", "No-bod-y be-lieves him."],
        ko: ["모두 맘피를 쳐다봐요.", "입에 케이크가 묻었어요.", "“나 아니야!”", "이번에는 진짜예요!", "그런데 아무도 안 믿어요."], ton: "verdacht|unschuld|traurigfest",
        bild: function () {
          var ort = { x: 88, y: 316, s: 0.86, schatten: false };
          return zimmer("", "||") + F.leerteller(196, 303, 58) + nur(p("M70 -10 H106 L186 330 H-10 Z", "#fff3b0", 'opacity=".26"'), 1, "d3") +
            g(helm(mit(ort, { augen: "gross", brauen: "hoch", mund: "o", armL: [2, 96], armR: [198, 96], vorne: F.cremebart(100, 130, 0.92, "a-pop|"), mienen: [an(1, { augen: "gross", brauen: "hoch", mund: "klein", blick: [8, 0] }), an(2, { augen: "gross", brauen: "sorge", mund: "auf" }), an(3, { augen: "auf", brauen: "sorge", mund: "traurig", blick: [7, 2] })] })), "", "a-schreck v5|a-nein|a-atmen") +
            g(X("dampfi", { x: 266, y: 318, s: 0.62, augen: "auf", brauen: "sorge", mund: "traurig", blick: [-7, 0], kopf: g(HUT, "rotate(-14 100 60)"), armL: [34, 176], armR: [166, 176], schatten: false, mienen: [an(1, { augen: "gross", mund: "o", blick: [-8, 0] })] }), "", "a-guck||a-schnauf") + F.tropfen(240, 268, 0.7, "", "a-weg d3||a-tropf") + F.tropfen(290, 268, 0.7, "", "a-weg d3||a-tropf v2") +
            paar(326, 316, 0.48, { augen: "halb", mund: "strich", blick: [-9, 0] }, { augen: "halb", brauen: "boese", mund: "strich", blick: [-7, 0] }, "a-guck v1||a-nein") + g(WI({ x: 376, y: 318, s: 0.44, augen: "halb", mund: "strich", blick: [-7, 0] }), "", "a-guck v2||a-nein v1") +
            nur(F.gedanke(212, 122, 150, 104, 128, 164, F.fensterreifen(212, 120, 46, F.sturmhimmel(6)) + ziel(torte(226, 134, 0.2, { zahl: 8, dreh: 24 }), -38, 30, "|a-hinausweh") + boe([[204, 104, 26], [200, 120, 34], [206, 136, 24]], "#fff", 3, 0.9, "|a-sog")), 2, "d3") + kueken(196, 299, 0.5, "||a-huepf");
        } },
      // 8: Der Torte nach
      { de: ["Mamp-fi macht sich leicht.", "Er fliegt der Tor-te nach.", "Da reg-net es Di-a-man-ten!", "KNACK! Zu hart!", "Den be-kommt Damp-fi."],
        en: ["Mamp-fi gets ver-y light.", "He flies af-ter the cake.", "It is rain-ing dia-monds!", "CRACK! Too hard!", "Puff-y can have it."],
        ko: ["맘피가 아주 가벼워져요.", "케이크를 따라 날아가요.", "다이아몬드 비가 내려요!", "*딱! 너무 딱딱해요.", "이건 모락이 선물이에요."], ton: "leichtflug|diamantregen|zahnknack",
        bild: function () {
          var ort = { x: 146, y: 300, s: 0.9, dreh: -7, beine: "sprung", schatten: false }, M = function (o) { return helm(mit(ort, o)); };
          return F.sturmhimmel(23, "#121d5c", "#3c6bd2", "a-sturm||") + F.diamantregen(3, [[150, 210, 96]], "a-weg d3|a-diaregen|") + torte(360, 100, 0.42, { zahl: 8, dreh: 14, rauch: true, pflaster: true, kl: "a-flatter||" }) + boe([[318, 74, 40], [306, 96, 52]], "#fff", 3.4, 0.6, "a-sog||") +
            F.qualm([[228, 310, 13], [250, 304, 16], [276, 306, 15], [298, 312, 11]]) + statt(F.egalisator({ x: 262, y: 304, s: 0.5, hoch: true, zahl: 0 }), F.egalisator({ x: 262, y: 304, s: 0.5, zahl: 22 }), 1, "d0") +
            ziel(weg(weg(g(M({ augen: "kneif", brauen: "sorge", mund: "zaehne", armL: [56, 166], armLvorn: true, armR: [144, 166], armRvorn: true, biegL: [-16, 10], biegR: [16, 10], vorne: F.diamant(100, 160, 1.4, 0), kopf: F.siebhelm() + F.diamant(128, 30, 0.8, 24) + F.glanz(142, 14, 11, "||a-blitz") }), "", "||a-knackbiss"), 1, "d3"), 2, "d3") +
              nur(M({ augen: "auf", mund: "lach", blick: [9, -6], armL: [6, 176], armR: [204, 60] }), 1, "d3") + nur(M({ augen: "stern", mund: "gross", armL: [-8, 70], armR: [208, 70], kopf: F.siebhelm() + F.diamant(128, 30, 0.8, 24, "|a-hagel") }), 2, "d3"), 116, -36, "a-abheben||") +
            F.striche(104, 226, 40, 54, 4, 130, 230, "#fff", 4.5, "a-weg d3|a-weg d3|a-blitz") + F.striche(178, 222, 40, 54, 4, -50, 50, "#fff", 4.5, "a-weg d3|a-weg d3|a-blitz") +
            nur(g(F.gedanke(312, 196, 112, 96, 236, 176, X("dampfi", { x: 308, y: 232, s: 0.34, augen: "herz", mund: "gross", kopf: HUT + F.diamant(100, -8, 1.05, 0), armL: [4, 90], armR: [196, 90], schatten: false }) + F.herz(344, 178, 0.6)), "", "||a-blase v12"), 3, "v12 d3") + F.schirm(34, 262, 0.5) + kueken(34, 316, 0.6, "|a-huepf|a-schreck v5");
        } },
      // 9: Sechzehn Monde
      { de: ["Die Er-de hat ei-nen Mond.", "Der Nep-tun hat sech-zehn!", "Der größ-te fährt", "rück-wärts: PIEP! PIEP!", "Da wohnt It-ti. „Ol-lah!“"],
        en: ["The Earth has one moon.", "Nep-tune has six-teen!", "The big one goes", "back-wards. BEEP! BEEP!", "Pip lives here. “Ol-leh!”"],
        ko: ["지구는 달이 하나예요.", "해왕성은 열여섯 개예요!", "큰 달은 뒤로 가요.", "*삐! *삐!", "거기 삐삐가 살아요. “녕안!”"], ton: "einmond|sechzehn|rueckwaerts",
        bild: function () {
          var NX = 118, NY = 112, zeile = function (x, y, zahl, s, gelb) { var b = String(zahl).length * 14.5; return g(F.t(n(-13 + b * 0.02), 8.6, String(zahl), 25, "#fff") + (gelb ? F.mond(b / 2 + 0.5, 0, 9.5, { schein: false }) : F.kleinmond(n(b / 2 + 0.5), 0, 9.5)), "translate(" + x + " " + y + ") scale(" + (s || 1) + ")"); };
          return all(29, [[NX, NY, 74], [300, 236, 90], [56, 262, 60]]) + F.schein(NX, NY, 120, "#4f86ff", 0.45) + monde(NX, NY) + g(g(r(-41, -19, 82, 38, 12, "#262a63", rand("#fff", 2.6)) + zeile(0, 0, 16), "", "|a-blase w8|"), "translate(" + NX + " " + (NY + 2) + ")") +
            bahn(NX, NY, 226, 138, -8, 3.4) + g(ziel(F.triton(300, 236, 74) + p("M229 206 q-10 26 2 54 l-7 3 q-12 -30 -2 -60 Z", "#8fa3b8") + k(230, 214, 7.5, "#fff") + k(231, 250, 7.5, "#fff") + g(F.schein(230, 214, 28, "#fff3b0", 0.95) + F.schein(231, 250, 28, "#fff3b0", 0.95) + l("M206 218 q-9 14 0 28 M193 209 q-15 23 0 46 M180 200 q-21 32 0 64", "#ffb03b", 5), "", "||a-blinklicht") +
              IT({ x: 300, y: 176, s: 0.56, augen: "auf", mund: "gross", blick: [-5, 0], armL: [-6, 80], armR: [206, 70], klLicht: "||a-blinklicht", mienen: [an(3, { augen: "auf", mund: "lach", blick: [-9, -2] }, "d2")] }) + kueken(364, 178, 0.5, "|a-huepf|", { schnabel: "auf" }), 148, 30, "||a-rueckfahrt"), "", "|a-huepf v12|") +
            l("M198 298 H132 M146 284 L131 298 L146 312", "#ffcf3d", 7) +
            g(r(6, 210, 100, 104, 16, "#141a4a", rand("#fff", 2.6)) + F.mondbahn(56, 250, 33) + F.erde(56, 250, 18) + g(g(F.mond(28, -17, 7.5, { schein: false }), "", "a-monat||"), "translate(56 250)") + zeile(57, 296, 1, 0.84, true), "", "a-wachs links||");
        } },
      // 10: Alles verkehrt
      { de: ["It-ti macht al-les ver-kehrt.", "Sein Haus steht am Kopf.", "Der Hut sitzt am Fuß.", "„Ich ha-be Ge-burts-tag!", "Zum ers-ten Mal!“"],
        en: ["Pip does it all back-wards.", "His house is up-side down.", "His hat is on his foot.", "“My ver-y first birth-day!”"],
        ko: ["삐삐는 뭐든지 거꾸로예요.", "집이 거꾸로 서 있어요.", "모자는 발에 썼어요.", "“오늘 내 생일이야!", "첫 번째 생일이야!”"], ton: "kopfstand|hutfuss|erstesmal", musik: "verkehrt",
        bild: function () {
          var name = { en: "PIP", ko: "삐삐" }[F.spr] || "ITTI";
          return all(37, [[356, 40, 70]]) + F.planet("neptun", 356, 40, 58) + F.tritonland(206, 7) + g(haus(122, 214, 0.94), "", "a-verkehrtrum||") + l("M172 238 V104 M250 236 V100", "#8a5a34", 5) + g(F.wimpel(172, 0, 250, 0, 8, 4), "translate(0 104) scale(1 -1)") +
            F.haengeballon(188, 110, 20, "#ff6b8b", 0.86, "a-haengt||a-klingel") + F.haengeballon(211, 112, 34, "#ffcf3d", 0.86, "a-haengt v1||a-klingel") + F.haengeballon(233, 110, 16, "#7bd17b", 0.86, "a-haengt v2||a-klingel") +
            g(l("M0 0 V-34", "#8a5a34", 6) + r(-32, -60, 64, 28, 5, "#fff6d6", rand("#8a7a55", 3)) + F.t(0, -39, name, 21, T), "translate(202 272)") +
            g(helm({ x: 52, y: 318, s: 0.62, augen: "gross", brauen: "hoch", mund: "auf", blick: [8, -5], armL: [8, 96], armR: [186, 112], schatten: false, mienen: [an(1, { augen: "gross", brauen: "hoch", mund: "o", blick: [6, -6] }), an(2, { augen: "auf", brauen: "hoch", mund: "schief", blick: [9, 6] })] }), "", "a-schreck v8|a-guck|a-huepf") +
            weg(F.gedanke(300, 60, 92, 82, 318, 134, F.zahlkerze(300, 84, 1, 0.92, true) ), [1, 2], "d3") +
            g(IT({ x: 326, y: 310, s: 0.84, augen: "froh", mund: "gross", armL: [4, 60], armR: [202, 74], mienen: [an(1, { augen: "auf", mund: "lach", blick: [-7, -2] }), an(2, { augen: "auf", mund: "lach", blick: [6, 8] })] }) + ziel(F.partyhutBei(352, 304, 0.5, 118), -26, -148, "|a-hutfuss|"), "", "||a-huepf") + konfettiHinauf(3, 9) + kueken(150, 316, 0.52, "a-schreck v5||a-huepf");
        } },
      // 11: So lang ohne Torte
      { de: ["Der Nep-tun ist lang-sam.", "Ei-ne Run-de dau-ert", "ü-ber hun-dert Jah-re!", "„So lang oh-ne Tor-te?“", "BUMM! Mamp-fi fällt um."],
        en: ["Nep-tune is slow.", "One lap takes", "o-ver a hun-dred years!", "“So long with no cake?”", "BOOM! Mamp-fi falls o-ver."],
        ko: ["해왕성은 아주 느려요.", "한 바퀴가 백 년도 넘어요!", "“그동안 케이크가 없었어?”", "*쿵! 맘피가 쓰러져요."], ton: "langsam|ohnetorte|umfallen",
        bild: function () {
          var steht = function (o) { return helm(mit({ x: 50, y: 268, s: 0.66, augen: "gross", brauen: "sorge", mund: "o", armL: [14, 60], armR: [186, 60], schatten: false }, o)); };
          return all(41, [[86, 88, 66], [318, 92, 50]]) + F.weltsonne(86, 88, 24, 14, "i-sonne") + bahn(86, 88, 50, 44, 0, 2.4) + umlauf(86, 88, 50, 0.88, -28, F.erde(0, 0, 11), "a-hundertjahre||") + bahn(86, 88, 236, 142, 0, 3.4) + F.zielfahne(338, 60, 0.76) +
            ziel(F.planet("neptun", 318, 92, 33), -22, 74, "a-schleicht||") + F.rundenschild(198, 88, 165, 0.94, zaehlwerk([1, 14, 39, 67, 92, 118, 143, 158, 165], 1, 94)) + F.tritonland(216, 17) + F.rundenschild(366, 138, 1, 0.94, statt(F.rundenzahl(1), F.rundenzahl(0), 1, "d3")) +
            g(IT({ x: 312, y: 314, s: 0.72, augen: "froh", mund: "gross", armL: [-2, 142], armLvorn: true, armR: [200, 70], mienen: [an(1, { augen: "auf", mund: "lach", blick: [2, -9] }), an(2, { augen: "gross", brauen: "hoch", mund: "o", blick: [-7, 0] })] }) + F.partyhutBei(334, 308, 0.44, 118) + F.zahlkerze(242, 268, 1, 1.15, true), "", "a-nick||a-schreck v8") +
            weg(g(g(helm({ x: 0, y: 0, s: 0.66, dreh: 96, augen: "wirr", mund: "zunge", armL: [4, 60], armR: [196, 60], beine: "sprung", schatten: false }), "", "||a-umfallen"), "translate(50 268)") + weg(F.sternchen(168, 202, 34, 3, "||a-kreisen v12"), 3, "d1"), [1, 2], "d3") +
            nur(g(steht({ mienen: [an(1, { augen: "gross", brauen: "hoch", mund: "lach", blick: [7, -8] })] }), "", "a-guck|a-zitter"), [1, 2], "d3") + nur(g(F.gedanke(176, 176, 116, 82, 96, 204, '<g opacity=".6">' + torte(176, 204, 0.46) + "</g>" + l("M148 152 L204 204 M204 152 L148 204", "#e5484d", 9)), "", "|a-blase"), 2, "d3") + kueken(208, 316, 0.5, "||a-schreck v8");
        } },
      // 12: Um dich dreh
      { de: ["It-ti sieht im Spie-gel:", "Die Tor-te kommt!", "Er ruft: „Um dich dreh!“", "Mamp-fi ver-steht nichts.", "„Was sagst du?“"],
        en: ["Pip sees in the mir-ror:", "Here comes the cake!", "He shouts, “A-round turn!”", "Mamp-fi does not get it.", "“Say what?”"],
        ko: ["삐삐가 거울을 봐요.", "케이크가 날아와요!", "삐삐가 외쳐요. “봐 를뒤!”", "맘피는 못 알아들어요.", "“뭐라고?”"], ton: "spiegelblick|umdichdreh|wasmeinst",
        bild: function () {
          var frage = function (x, y, gr, v) { return g(F.t(x, y, "?", gr, "#ffcf3d"), "", "||a-pop" + v); };
          return all(47, [[350, 40, 70]]) + F.planet("neptun", 350, 40, 58) + boe([[60, 46, 60], [50, 80, 50], [62, 116, 62]], "#fff", 5, 0.7, "a-sog||a-sog") + F.tritonland(206, 27) + F.reiserakete({ x: 40, y: 262, s: 0.3, dreh: -6 }, { art: "dampfi", augen: "auf", mund: "auf", kopf: HUT }) +
            ziel(torte(96, 134, 0.66, { zahl: 8, dreh: 14, rauch: true, pflaster: true }), -120, -44, "a-heranweh||a-wachs") + g(helm({ x: 158, y: 316, s: 0.82, augen: "auf", brauen: "hoch", mund: "schief", blick: [7, -1], armL: [22, 156], armR: [178, 150], schatten: false, mienen: [an(1, { augen: "auf", mund: "lach", blick: [8, 2] }), an(2, { augen: "gross", brauen: "hoch", mund: "klein", blick: [8, 0] })] }), "", "a-schnauf|a-guck|a-kopfkratz") +
            g(IT({ x: 326, y: 314, s: 0.8, augen: "gross", brauen: "hoch", mund: "auf", blick: [-8, -4], armL: [-6, 104], armR: [186, 160], klLicht: "|a-blinklicht|", mienen: [an(1, { augen: "gross", brauen: "hoch", mund: "o", blick: [-9, -8] }), an(2, { augen: "gross", brauen: "hoch", mund: "gross", blick: [-8, -2] })] }), "", "a-guck|a-huepf|") +
            l("M286 176 Q300 190 296 204", "#8fa3b8", 6) + F.rueckspiegel(248, 166, 40, g(torte(0, 30, 0.42, { zahl: 8, dreh: 14, rauch: true, pflaster: true }), "", "a-naeher|a-zitter|"), "a-wackel||") +
            weg(F.sprechblase(240, 62, 74, 62, 306, 178, g(l("M291 82 A19 19 0 1 0 296 96", "#3f74c2", 6) + l("M281 85 L292 83 L294 71", "#3f74c2", 6), "", "|a-wirbelrueck|")), [1, 3], "d3") + nur(frage(184, 88, 38, "") + frage(214, 104, 28, " v2") + frage(238, 82, 25, " v3"), 3, "d3") + kueken(218, 316, 0.56, "|a-huepf|a-wackel", { schnabel: "auf" });
        } },
      // 13: Platsch
      { de: ["PLATSCH! Die Tor-te!", "Der Wind war der Dieb.", "Mamp-fi war es nicht!", "Al-le ru-fen:", "„Es tut uns leid!“"],
        en: ["SPLAT! There is the cake!", "The wind was the thief.", "It was not Mamp-fi!", "They all shout,", "“We are sor-ry!”"],
        ko: ["*철퍽! 케이크가 왔어요!", "바람이 도둑이었어요.", "맘피가 아니었어요.", "모두 말해요. “미안해!”"], ton: "tortenplatsch|winddieb|leidtun",
        bild: function () {
          return all(53, [[344, 36, 66]]) + F.planet("neptun", 344, 36, 56) + F.tritonland(206, 37) + F.batz(196, 170, 2.5, true, 14, "a-klatsch v5||") + F.batz(196, 170, 2.15, false, 0, "a-klatsch v5||") +
            nur(windgesicht(), 2, "d3") + nur(ziel(torte(196, 220, 0.8, { zahl: 8, dreh: 20 }), -210, -120, "a-heranweh d0"), 1, "d0") +
            g(WI({ x: 28, y: 318, s: 0.46, augen: "wirr", mund: "auf", mienen: [an(3, { augen: "auf", brauen: "sorge", mund: "auf", blick: [6, 0] })] }) + F.batz(16, 268, 0.2, true, 0, "a-pop v8||"), "", "a-schreck v5||a-verbeug") +
            ziel(g(X("dampfi", { x: 92, y: 318, s: 0.6, augen: "auf", brauen: "sorge", mund: "schief", kopf: HUT, armL: [20, 150], armR: [198, 120], schatten: false, mienen: [an(1, { augen: "kneif", mund: "o" }), an(3, { augen: "froh", mund: "auf" })] }) + F.batz(70, 252, 0.28, false, 0, "a-pop v8||"), "", "a-schreck v5|a-guck|"), 22, 0, "||a-drueck") +
            g(helm({ x: 192, y: 316, s: 0.9, augen: "gross", mund: "gross", armL: [-6, 80], armR: [206, 80], schatten: false, mienen: [an(1, { augen: "kneif", mund: "zaehne" }, "v5 d1"), an(3, { augen: "froh", mund: "lach" })] }) + F.batz(152, 200, 0.4, false, 0, "a-pop v8||") + F.batz(234, 232, 0.33, true, 0, "a-pop v8||"), "", "a-schreck v5|a-huepf|a-quetsch") +
            ziel(g(IT({ x: 334, y: 316, s: 0.64, augen: "stern", mund: "zunge", mienen: [an(1, { augen: "kneif", mund: "o" }), an(3, { augen: "froh", mund: "lach" })] }) + F.batz(358, 250, 0.28, false, 0, "a-pop v8||"), "", "a-schreck v5|a-lach|"), -20, 0, "||a-drueck") +
            paar(272, 318, 0.42, { augen: "kneif", mund: "o" }, { augen: "auf", brauen: "sorge", mund: "schief", blick: [-6, -4], vorne: F.batz(60, 60, 0.5, true, 0, "a-pop v8||") }, "a-schreck v5||a-verbeug") + nur(F.herz(140, 130, 1, "||a-steig") + F.herz(196, 96, 1.2, "||a-steig v2") + F.herz(252, 128, 0.9, "||a-steig v3", "#ff9ec4"), 3, "d3") + kueken(146, 318, 0.46, "a-schreck v5||a-huepf");
        } },
      // 14: Wer hat die Torte gegessen?
      { de: ["Damp-fi pus-tet: Ker-ze aus!", "It-ti pus-tet: Ker-ze an!", "Da wacht Schla-fi auf:", "„Wo ist die Tor-te?“", "„Das war ich nicht!“"],
        en: ["Puff-y blows: can-dle out!", "Pip blows: can-dle on!", "Snooz-y wakes up:", "“Where is the cake?”", "“It was not me!”"],
        ko: ["모락이가 촛불을 불어 꺼요.", "삐삐는 촛불을 불어 켜요!", "쿨쿨이가 일어났어요.", "“케이크 어디 있어?”", "“나 아니야!”"], ton: "auspusten|schlafiwach|vollermund", musik: "geburtstag",
        bild: function () {
          var satt = { augen: "auf", mund: "voll", blick: [0, -8], schatten: false }, schaut = an(2, { augen: "auf", mund: "voll", blick: [-9, 0] }), S = { x: 30, y: 306, s: 0.6, schatten: false };
          var bart = function (y, s) { return weg(F.cremebart(100, y, s), 1, "d3"); }, wartet = function (o) { return an(1, mit({ augen: "auf", mund: "lach" }, o)); };
          return all(59, [[344, 44, 78]]) + F.planet("neptun", 344, 44, 66) + F.geysir(136, 208, 42, "a-strahl||") + F.geysir(230, 204, 44, "a-strahl v2||") + F.tritonland(206, 47) + g(F.wimpel(-6, 104, 406, 96, 22, 17), "", "a-flatter||") +
            g(helm(mit(satt, { x: 98, y: 298, s: 0.66, armL: [26, 176], armR: [174, 176], vorne: bart(124, 0.95), mienen: [wartet({ mund: "zunge", blick: [8, 4] }), schaut] })), "", "a-lach|a-guck|a-nein") +
            g(WI(mit(satt, { x: 380, y: 300, s: 0.5, vorne: bart(136, 0.8), mienen: [wartet({ blick: [-8, 2] }), schaut] })), "", "a-lach v1|a-guck|a-nein v1") +
            g(X("dampfi", mit(satt, { x: 168, y: 294, s: 0.62, kopf: HUT + F.diamant(100, -8, 1.05, 0) + F.glanz(120, -24, 12, "a-blitz||"), armL: [26, 176], armR: [174, 176], vorne: bart(128, 0.9), mienen: [wartet({ augen: "froh" }), an(1, { augen: "zu", mund: "pust" }, "d1"), schaut] })), "", "a-pusten einmal|a-guck|a-nein v1") +
            g(IT(mit(satt, { x: 298, y: 294, s: 0.64, armL: [20, 180], armR: [180, 180], vorne: bart(134, 0.85), mienen: [wartet({ augen: "froh" }), an(1, { augen: "zu", mund: "pust" }, "v12 d1"), schaut] })) + kueken(298, 180, 0.48, "a-huepf||a-wackel", { augen: "froh" }), "", "a-pusten einmal v12|a-guck|a-nein") +
            paar(346, 314, 0.5, satt, mit(satt, { vorne: bart(128, 0.9), mienen: [wartet({ blick: [-8, 2] }), schaut] }), "a-lach|a-guck|a-nein v1") +
            weg(g(X("schlafi", mit(S, { augen: "auf", mund: "auf", armL: [2, 76], armR: [196, 84], mienen: [an(3, { augen: "gross", brauen: "hoch", mund: "o", blick: [8, 0] })] })), "", "|a-schreck v8|a-guck"), 1, "d3") + nur(g(X("schlafi", mit(S, { mund: "o" })), "", "a-atmen") + F.zzz(48, 192, 0.6, "a-steig"), 1, "d3") + nur(X("schlafi", mit(S, { mund: "o" })), 2, "d0") +
            F.leerteller(233, 309, 76, 7) + weg(F.zahlkerze(212, 307, 8, 0.8, false, true) + F.zahlkerze(254, 307, 1, 0.8, true), 1, "d3") +
            nur(F.tortenrest(233, 309, 0.62) + F.zahlkerze(217, 277, 8, 0.7, function (h) { return nur(h, 1, "d1"); }, function (h) { return weg(h, 1, "d1"); }) + F.zahlkerze(249, 277, 1, 0.7, function (h) { return g(h, "", "a-pop w7"); }) + F.wind([[204, 239, 13], [207, 247, 18], [204, 255, 13]], "#fff", 3, "a-da d0 v2") + F.wind([[275, 239, 13], [278, 247, 18], [275, 255, 13]], "#fff", 3, "a-da d0 w5"), 1, "d3") + nur(F.konfetti(1, 11), 1, "d4");
        } }
    ],
    raetsel: [
      { seite: 2, de: ["Wie alt wird Damp-fi?", "acht", "eins", "hun-dert"], en: ["How old is Puff-y?", "eight", "one", "a hun-dred"], ko: ["모락이는 몇 살이에요?", "여덟 살", "한 살", "백 살"] },
      { seite: 7, de: ["Wo wohnt It-ti?", "auf ei-nem Nep-tun=Mond", "auf dem Mond der Er-de", "in der Ra-ke-te"], en: ["Where does Pip live?", "on a moon of Nep-tune", "on the Earth’s moon", "in the rock-et"], ko: ["삐삐는 어디에 살아요?", "해왕성의 달", "지구의 달", "로켓 안"] },
      { seite: 11, de: ["Wer war der Dieb?", "der Wind", "Mamp-fi", "It-ti"], en: ["Who was the thief?", "the wind", "Mamp-fi", "Pip"], ko: ["누가 도둑이었어요?", "바람", "맘피", "삐삐"] }
    ],
    malen: { de: "Was wünschst du dir zum Ge-burts-tag? Mal es!", en: "What do you wish for on your birth-day? Draw it!", ko: "생일에 뭐 받고 싶어요? 그려 봐요!" }
  });

  // ---------- Größere Teile einzelner Bilder ----------
  // Seite 9: der Neptun mit fünfzehn kleinen Monden auf drei Bahnen. Beim zweiten Antippen kommen sie der Reihe nach, beim dritten fahren alle in dieselbe Richtung, nur der große kommt ihnen entgegen
  function monde(x, y) {
    var h = "", farbe = ["#d9d2c6", "#c3ccd8", "#e6d3b8"], z = 0, B = [[92, 0.37, 7, 10, 5], [132, 0.424, 5, 40, 6.4], [170, 0.47, 3, 28, 7.6]], hinten = "", vorne = "";
    B.forEach(function (b) { h += bahn(x, y, b[0], b[0] * b[1], -14, 1.8); });
    B.forEach(function (b) {
      for (var j = 0; j < b[2]; j++) {
        var w = b[3] + j * 360 / b[2], R = b[4], m = g(k(0, 0, R, farbe[z % 3], rand("#7d86a0", 1.2)) + k(-R * 0.3, -R * 0.24, R * 0.26, "#9aa2b5") + k(R * 0.34, R * 0.3, R * 0.2, "#9aa2b5"), "", "|a-pop w" + (1 + Math.floor(z / 2)) + "|"), s = umlauf(0, 0, b[0], b[1], w, m, "||a-mondlauf");
        if (Math.sin(w * Math.PI / 180) < 0) hinten += s; else vorne += s; z++;
      }
    });
    return h + g(hinten, "translate(" + x + " " + y + ") rotate(-14)") + F.planet("neptun", x, y, 60) + g(vorne, "translate(" + x + " " + y + ") rotate(-14)");
  }
  // Seite 10: Ittis Haus steht auf dem Dach. Spitze des Dachs bei (x, y + 40 s)
  function haus(x, y, s) { return F.setze(r(-34, -58, 68, 58, 5, "#ffd98a", rand("#c98f3e", 3)) + p("M-44 0 L0 40 L44 0 Z", "#e5484d", rand("#b8343a", 3)) + r(14, 8, 12, 30, 2, "#b8343a") + r(-13, -58, 26, 36, 4, "#8a5a34") + k(-7, -40, 2.4, "#ffcf3d") + r(-29, -24, 14, 14, 3, "#8fdcf7", rand("#fff", 2.4)) + r(16, -24, 14, 14, 3, "#8fdcf7", rand("#fff", 2.4)), { x: x, y: y, s: s }, 0, 0); }
  // Konfetti, das hinauffliegt statt herunter
  function konfettiHinauf(zug, saat) {
    var h = "", z = saat, i, x, y, f = ["#ff6b6b", "#ffcf3d", "#6ab2f2", "#7bd17b", "#b79cff", "#ff9ec4"], wurf = function () { z = (z * 16807) % 2147483647; return z / 2147483647; };
    for (i = 0; i < 26; i++) { x = 14 + wurf() * 372; y = 90 + wurf() * 150; h += g(i % 3 ? r(x - 5, y - 3.5, 10, 7, 1.5, f[i % 6], 'transform="rotate(' + n(wurf() * 180) + " " + n(x) + " " + n(y) + ')"') : k(x, y, 4.4, f[i % 6]), "", "||a-konfettiauf" + ["", " v1", " v2", " v3", " v5", " v8"][i % 6]); }
    return nur(h, zug, "d4");
  }
  // Seite 13: der Wind als Dieb, mit Maske und einem Stück Torte
  function windgesicht() {
    return g(p("M36 74 Q18 74 18 56 Q18 38 40 38 Q46 16 74 16 Q98 16 106 34 Q134 28 142 50 Q148 74 122 76 Z", "#dcebff", rand("#8fbaf8", 4)) + p("M44 44 Q80 34 124 44 Q126 62 104 62 Q92 62 86 54 Q80 62 66 62 Q42 62 44 44 Z", "#262a63") + F.auge(68, 51, 7.5, "auf", [5, 1], -1) + F.auge(102, 51, 7.5, "auf", [5, 1], 1) + l("M76 68 Q90 74 104 66", T, 4) +
      l("M20 88 H70 a9 9 0 1 1 -9 9 M46 104 H112 a10 10 0 1 0 -10 -10", "#bcd6ff", 5) + p("M150 58 L182 46 V66 Q166 78 150 72 Z", "#a8663a") + p("M150 58 L182 46 V52 Q166 66 150 63 Z", "#ff9ec4") + k(174, 44, 5, "#e5484d"), "", "|a-schwebt");
  }
})(FIGUREN);
