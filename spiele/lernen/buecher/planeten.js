// planeten.js — Buch „Mampfi und die Planeten“ (Weltraum, Teil 2). Beginnt dort, wo rakete.js aufhört: kurz vor dem Mond. Aufbau eines Buchs: siehe buch.js.
// Jedes Bild hat drei Bewegungen, eine je Antippen, in der Reihenfolge des Textes; dazu drei Geräusche (ton: "eins|zwei|drei"). Planeten, Karte und Zentrale stehen in kosmos.js.
// Auf Seite 5, 6 und 14 (musik) läuft leise Musik (musik.js) und die Karte bewegt sich von selbst; von dort geht es auch auf die große Sternenkarte (karte.js), auf Seite 6 auch mit einem Tipp auf einen Planeten.
// Jeder findet seinen Planeten: Dampfi die heiße Venus, Blinki das Auge des Jupiter, Mampfi das Eis des Saturn, Schlafi den Uranus, der auch auf der Seite liegt.
// Zum Entdecken: Von den zehn Broten aus Teil 1 ist auf jeder Seite eines weniger da (Seite 3: zehn … Seite 12: eines, dann keines mehr; tests/pruefe.mjs zählt mit).
// Die letzte Seite zeigt zur Milchstraße. Danach geht es heim, und unterwegs fällt Blinki sein Kuschelstein ein: Damit beginnt Teil 3 (mond.js).

(function (F) {
  "use strict";
  var e = F.e, k = F.k, r = F.r, p = F.p, l = F.l, g = F.g, n = F.n, nur = F.nur, rand = F.rand, X = F.monster, M = function (o) { return X("mampfi", o); }, T = F.TINTE, A = F.ARTEN;

  // ---------- Bausteine für dieses Buch ----------
  var mit = F.mit, helm = F.siebmampfi, rakete = F.reiserakete, handstand = F.handstand;                             // stehen in kosmos.js, Teil 3 und 4 (mond.js, mars.js) nehmen sie auch
  function gabel(x, y, dreh, drauf, f) { f = f || "#aab6c2"; return g(l("M0 34 V-26", f, 7) + l("M-9 -48 V-32 Q-9 -24 0 -24 Q9 -24 9 -32 V-48 M0 -48 V-26", f, 5) + (drauf || ""), "translate(" + x + " " + y + ") rotate(" + dreh + ")"); }
  function brot(x, y, s, dreh) { return '<g class="brot">' + F.laib(x, y, s, dreh) + "</g>"; }
  // Haufen aus zahl Broten: Mitte unten (x, y), jedes b breit
  function brote(x, y, zahl, b) {
    var h = "", unten = Math.ceil((Math.sqrt(8 * zahl + 1) - 1) / 2), da = 0, reihe = 0, i;
    while (da < zahl) { for (i = 0; i < unten - reihe && da < zahl; i++, da++) h += brot(x + (i - (unten - reihe - 1) / 2) * b, y - reihe * b * 0.46, b / 78); reihe++; }
    return h;
  }
  function mondboden(y) { return p("M0 " + (y + 14) + " Q200 " + (y - 14) + " 400 " + (y + 12) + " V320 H0 Z", "#ffe27a") + p("M0 " + (y + 14) + " Q200 " + (y - 14) + " 400 " + (y + 12) + " V" + (y + 24) + " Q200 " + (y - 1) + " 0 " + (y + 27) + " Z", "#fff0b0"); }
  // Auf einer Kugel stehen: Mittelpunkt (cx, cy), Halbmesser R, w Grad rechts von oben; inhalt steht mit den Füßen im Nullpunkt
  function auf(cx, cy, R, w, inhalt) { return g(inhalt, "translate(" + n(cx + Math.sin(w * Math.PI / 180) * R) + " " + n(cy - Math.cos(w * Math.PI / 180) * R) + ") rotate(" + w + ")"); }
  function schweiss(liste, kl) { return g(liste.map(function (q) { return F.tropfen(q[0], q[1], q[2]); }).join(""), "", kl); }
  function arm(d, wer, dick) { return l(d, A[wer].f.arm, dick); }

  // Die acht Planeten in einer Reihe, von der Sonne nach außen, für den Merkspruch: [Mitte x, Halbmesser]. Der Name steht abwechselnd darüber und darunter, gegenüber die Nummer.
  // Ab dem Mond-Buch ist das dieselbe Nummer wie auf dem Buch im Regal. Die Größen sind nicht maßstäblich, aber wer größer ist, ist auch hier größer
  var REIHE = { merkur: [58, 7.5], venus: [94, 11], erde: [131, 12], mars: [165, 9.5], jupiter: [206, 25], saturn: [265, 17.5], uranus: [315, 14], neptun: [360, 14.5] }, REIHE_Y = 133;
  function planetenreihe() {
    var i = BUCH.SPRACHEN.indexOf(F.spr), h = F.schein(200, REIHE_Y, 250, "#49c4ff", 0.42, 0.42) + F.weltsonne(-10, REIHE_Y, 36, 18, "i-sonne");
    F.PLANETEN.forEach(function (art, nr) { var R = REIHE[art][0] + 10; h += g(e(-10, REIHE_Y, R, R * 0.6, "none", rand("#a5efff", 1.5) + ' opacity=".45"'), "", "a-bahn w" + (nr + 1) + "||"); });
    F.PLANETEN.forEach(function (art, nr) {
      var x = REIHE[art][0], R = REIHE[art][1], oben = nr % 2 === 0, hoch = oben ? -1 : 1, halb = art === "saturn" ? R * 0.95 : art === "uranus" ? R * 1.5 : R, name = BUCH.ohneStriche(KARTE.NAME[art][i]), yn = REIHE_Y + (oben ? -40 : 57), yz = REIHE_Y - hoch * (halb + 12);
      h += '<g class="pl" data-pl="' + nr + '">' + r(x - 24, REIHE_Y - 66, 48, 132, 12, "transparent") + l("M" + x + " " + n(REIHE_Y + hoch * (halb + 3)) + " V" + (REIHE_Y + (oben ? -35 : 41)), "#a5efff", 1.6, 'opacity=".7"') + '<g class="pl-schein">' + F.schein(x, REIHE_Y, R * 1.5 + 16, "#ffe27a", 0.95) + "</g>" +
        '<g class="pl-kugel">' + g(F.planet(art, x, REIHE_Y, R), "", "a-pop w" + (nr + 1) + "|a-huepf" + (nr % 2 ? "2" : "") + "|a-weg d3") + "</g>" + nur(F.knoedel(x, REIHE_Y, Math.max(R, 13)), 3, "d3") +
        g(k(x, yz, 8.6, "#262a63", rand("#fff", 1.8)) + F.t(x, yz + 4.3, String(nr + 1), 12, "#fff") + '<text class="pl-name" x="' + x + '" y="' + n(yn) + '" font-size="' + (F.spr === "ko" ? 21 : 18.5) + '" font-weight="700" fill="#fff" text-anchor="middle"><tspan fill="#ffcf3d">' + name.charAt(0) + "</tspan>" + name.slice(1) + "</text>", "", "a-pop w" + (nr + 1) + "||") + "</g>";
    });
    return h;
  }

  BUECHER.push({
    id: "planeten", teil: 2, ort: "mond", farbe: "#6f8cf0", farbe2: "#2f48b3",
    titel: { de: ["Mamp-fi und", "die Pla-ne-ten"], en: ["Mamp-fi and", "the Plan-ets"], ko: ["맘피의", "행성 여행"] },
    bild: function () {
      return F.weltall() + F.sternenfeld(90, 21) + F.planet("neptun", 34, 38, 21) + F.planet("venus", 100, 30, 12) + F.planet("mars", 74, 88, 13) + F.planet("uranus", 370, 128, 17) + F.planet("merkur", 282, 22, 6) + F.planet("erde", 346, 34, 13) + F.planet("jupiter", 366, 290, 78) +
        F.qualm([[62, 306, 6], [72, 312, 8], [56, 318, 8]]) + rakete({ x: 48, y: 256, s: 0.4, dreh: -14 }, { augen: "froh", mund: "auf" }, { augen: "froh", mund: "auf" }) + X("blinki", { x: 352, y: 218, s: 0.46, augen: "froh", mund: "auf", armL: [14, 110], armR: [186, 110], schatten: false }) +
        g(helm({ x: 184, y: 314, s: 1.14, blick: [6, -7], mund: "zunge", armL: [14, 142], armR: [186, 78], handR: gabel(188, 72, 15, F.planet("saturn", 0, -68, 28)) }), "", "a-huepf");
    },
    woerter: [
      ["Blin-ki", "Blink-y", "깜빡이", function () { return X("blinki", { x: 60, y: 114, s: 0.6 }); }],
      ["Son-ne", "sun", "해", function () { return r(5, 5, 110, 110, 16, "#1b2459") + F.weltsonne(60, 60, 30); }],
      ["Pla-net", "plan-et", "행성", function () { return r(5, 5, 110, 110, 16, "#1b2459") + F.sterne([[20, 24, 2], [100, 98, 2.2], [22, 96, 4.6]]) + F.planet("jupiter", 60, 60, 36); }],
      ["Knö-del", "dump-ling", "주먹밥", function () { return e(60, 96, 48, 11, "#e3eaf1") + e(60, 92, 48, 11, "#fff") + F.knoedel(42, 74, 20) + F.knoedel(80, 74, 20) + F.knoedel(61, 44, 20); }],
      ["Ro-bo-ter", "ro-bot", "로봇", function () { return F.roboter({ x: 62, y: 106, s: 0.62 }); }],
      ["Ring", "ring", "고리", function () { return r(5, 5, 110, 110, 16, "#1b2459") + F.sterne([[24, 26, 2], [98, 96, 2.2], [96, 24, 4.6]]) + g(F.ring("ganz", [206, 60], [160, 45], "#a9dbef") + F.ring("ganz", [156, 44], [112, 30], "#e4f6fd"), "translate(60 60) rotate(-16) scale(.235 .34)"); }]
    ],
    seiten: [
      // 3: Landung am Mond
      { de: ["Mamp-fi fliegt zum Mond.", "PLUMPS! Er ist da.", "Er beißt in den Mond.", "KNACK!", "Der Kä-se ist aus Stein!"],
        en: ["Mamp-fi flies to the moon.", "BUMP! He is there.", "He bites in-to the moon.", "CRACK!", "This cheese is stone!"],
        ko: ["맘피가 달로 날아가요.", "*쿵! 도착했어요.", "맘피가 달을 깨물어요.", "*빠직!", "이 치즈는 돌이에요!"], ton: "landung|knack|klapper",
        bild: function () {
          var stein = p("M46 160 L56 139 L80 130 Q100 140 121 129 L145 141 L154 162 L144 187 L112 198 L82 196 L56 185 Z", "#ffdf70", rand("#cf9a2b", 3.5)) + p("M46 160 L56 185 L82 196 L112 198 L144 187 L154 162 L140 176 L110 185 L80 184 L58 174 Z", "#eab53f") + e(76, 160, 9, 6.5, "#e3ae3c") + e(122, 164, 11, 7.5, "#e3ae3c") + e(100, 174, 5, 3.5, "#e3ae3c") + l("M90 138 l5 11 l-9 7 M112 137 l-4 10 l8 8", "#a9772a", 3);
          return F.weltall() + F.sternenfeld(60, 7, [[300, 120, 70]]) + F.erde(40, 42, 21) + mondboden(228) + F.krater(242, 300, 30) + F.krater(22, 300, 20) + F.krater(236, 244, 12) + F.krater(390, 252, 15) +
            brote(232, 284, 10, 19) + e(320, 302, 46, 7, "rgba(120,80,10,.25)") + F.staub(286, 308, 0.9, "a-staub v5||") + F.staub(356, 308, 0.9, "a-staub v5||") +
            g(rakete({ x: 320, y: 236, s: 0.56, dreh: 5 }, null, handstand({ augen: "kneif", mund: "zaehne" })), "", "a-lande||") +
            g(helm({ x: 112, y: 308, s: 1.06, augen: "kneif", mund: null, armL: [48, 168], armR: [152, 168], armLvorn: true, armRvorn: true, biegL: [-24, 6], biegR: [24, 6], mienen: [[3, { augen: "wirr", mund: null }, "d3"]], bauch: stein + F.mund("zaehne", 100, 122, 1.05) }), "", "|a-biss|a-zitter") +
            g(l("M20 210 L2 202 M22 236 H2 M26 262 L10 270 M204 210 L220 202 M202 236 H222", "#ff8f3d", 6), "", "|a-blitz|") + nur(F.sternchen(112, 100, 50, 5, "a-dreh"), 3, "d3");
        } },
      // 4: langweilig, und Blinki
      { de: ["Der Mond ist lang-wei-lig.", "Kein Baum. Kein Ball.", "Da wohnt Blin-ki.", "Blin-ki gähnt: „So fad!", "Nehmt mich mit!“"],
        en: ["The moon is bor-ing.", "No tree. No ball.", "Blink-y lives here.", "Blink-y yawns, “So dull!", "Take me with you!”"],
        ko: ["달은 재미없어요.", "나무도 없고 공도 없어요.", "여기 깜빡이가 살아요.", "깜빡이가 하품해요. “심심해!", "나도 데려가!”"], ton: "zirp|kuckuck|gaehnrunde",
        bild: function () {
          var kreuz = function (x, y, R) { return l("M" + (x - R) + " " + (y - R) + " L" + (x + R) + " " + (y + R) + " M" + (x + R) + " " + (y - R) + " L" + (x - R) + " " + (y + R), "#e5484d", 6); };
          return F.weltall() + F.sternenfeld(80, 12, [[120, 60, 78]]) + F.erde(356, 46, 22) + mondboden(206) + F.krater(178, 238, 17) + F.krater(30, 232, 14) + F.krater(206, 306, 17) + F.krater(384, 256, 11) +
            rakete({ x: 236, y: 218, s: 0.34, dreh: 4 }) + brote(373, 218, 9, 12) + X("dampfi", { x: 186, y: 230, s: 0.36, augen: "halb", mund: "strich", mienen: [[3, { augen: "zu", mund: "gross" }, "v8 d3"]] }) +
            nur(g(k(0, 0, 8, "#d59a2e") + k(-2, -2, 5.5, "#f3cf60"), "translate(14 262)"), 1, "d4 rollstein") +
            F.gedanke(126, 56, 176, 92, 96, 142, "") + g(F.baum(92, 90, 0.42) + kreuz(92, 62, 21), "", "a-lach||") + g(F.ball(160, 64, 19) + kreuz(160, 64, 19), "", "a-huepf||") +
            e(168, 303, 26, 5, "rgba(120,80,10,.2)") + g(F.siebhelm(-8, true), "translate(168 302) scale(.4) translate(-100 -68)") +
            g(M({ x: 74, y: 306, s: 0.96, beine: "sitz", augen: "halb", mund: "strich", blick: [6, 2], armL: [66, 142], armR: [134, 142], armLvorn: true, armRvorn: true, biegL: [-30, 16], biegR: [30, 16], mienen: [[3, { augen: "zu", mund: "gross" }, "v5 d3"]] }), "", "||a-gaehn v5") +
            F.krater(302, 282, 66, X("blinki", { x: 302, y: 330, s: 0.88, augen: "zu", mund: "gross", armL: [20, 98], armR: [180, 98], mienen: [[2, { augen: "gross", mund: "auf" }, "d3"]], schatten: false }), "|a-kuckuck|a-gaehn");
        } },
      // 5: Kommandozentrale
      { de: ["Die Ra-ke-te ist klein.", "A-ber in-nen ist sie rie-sig!", "Damp-fi drückt den Knopf.", "PIEP! Das Licht geht aus."],
        en: ["The rock-et is small.", "But in-side it is huge!", "Puff-y press-es the but-ton.", "BEEP! The lights go out."],
        ko: ["로켓은 작아요.", "그런데 안은 아주 넓어요!", "모락이가 버튼을 눌러요.", "*삐! 불이 꺼져요."], ton: "weite|knopf|lichtaus", musik: "karte",
        bild: function () {
          var pult = p("M-17 0 L-13 -44 H13 L17 0 Z", "#2a3685") + p("M-19 -44 H19 L15 -54 H-15 Z", "#3a49a6") + g(e(0, -55, 11, 4.4, "#a3282d") + p("M-11 -55 V-61 A11 5 0 0 1 11 -61 V-55 A11 4.4 0 0 1 -11 -55 Z", "#e5484d") + e(0, -61.5, 11, 5, "#ff7a7e") + e(-3, -63, 3.6, 1.4, "#ffd0d1"), "", "|a-knopf|");
          return r(0, 0, 400, 320, 0, "#0a0e28") + g(F.zentrale({ brote: 8, strahl: 0.45, fenster: F.weltall() + F.sternenfeld(200, 5) + F.mond(214, 192, 28, { schein: false }),
            schlafi: g(X("schlafi", { x: 374, y: 172, s: 0.38, dreh: -64, schatten: false }), "", "i-atmen"),
            hinten: X("blinki", { x: 168, y: 234, s: 0.48, glimmt: true, augen: "gross", mund: "o", blick: [6, -4], schatten: false }),
            karte: g(F.sternenkarte({ x: 200, y: 172, b: 62, flach: 0.42, still: true }), "", "||a-weg d4"),
            vorne: helm({ x: 96, y: 306, s: 0.7, augen: "stern", mund: "auf", armL: [6, 92], armR: [194, 92] }) + g(pult, "translate(256 304)") + g(X("dampfi", { x: 322, y: 306, s: 0.66, blick: [-7, 3], armL: [2, 104], biegL: [-4, -14], armLvorn: true }), "", "|a-druecken|") +
              nur(F.schein(200, 238, 120, "#a8f4ff", 0.95, 0.36) + g([[176, 214, 9], [206, 200, 12], [226, 220, 8], [190, 178, 7]].map(function (q) { return F.stern(q[0], q[1], q[2], q[2] * 0.3, 4, "#eaffff"); }).join(""), "", "a-steig"), 2, "v2 d2") +
              nur(r(-200, -160, 800, 640, 0, "#04071a", 'opacity=".7"'), 3, "d4") + nur(r(-200, -160, 800, 640, 0, "#04071a", 'opacity=".8"') + F.auge(80.6, 230.4, 14, "gross", [1, -1]) + F.auge(111.4, 230.4, 14, "gross", [1, -1]) + F.auge(307.5, 238.7, 12, "gross", [-1, -1]) + F.auge(336.5, 238.7, 12, "gross", [-1, -1]) + F.auge(153.6, 184, 12, "gross", [0, 0]) + F.auge(182.4, 184, 12, "gross", [0, 0]), 3, "d1") +
              nur(F.schein(200, 190, 190, "#3fa9f0", 0.55, 0.8) + F.sternenkarte({ x: 200, y: 150, b: 172, flach: 0.5, still: true }), 3, "aufgehen") }), "", "a-weite||");
        } },
      // 6: die Sternenkarte
      { de: ["Da leuch-tet die Son-ne.", "Acht Ku-geln dre-hen sich.", "Damp-fi sagt: „Pla-ne-ten!“", "Mamp-fi ruft: „Knö-del!", "Die will ich es-sen!“"],
        en: ["The sun be-gins to glow.", "Eight balls spin a-round.", "Puff-y says, “Plan-ets!”", "Mamp-fi says, “Dump-lings!", "I want to eat them!”"],
        ko: ["해가 반짝 빛나요.", "공 여덟 개가 돌아요.", "모락이가 말해요. “행성이야!”", "맘피가 외쳐요. “주먹밥이다!", "다 먹을 거야!”"], ton: "bahnen|kreisel|plopps", musik: "karte",
        bild: function () {
          return g(F.zentrale({ ohnePult: true, strahl: 0.75, fenster: F.weltall() }), "translate(200 262) scale(1.5) translate(-200 -238)") + r(0, 0, 400, 320, 0, "#0a0f33", 'opacity=".62"') + F.schein(200, 124, 230, "#2f9be8", 0.55, 0.7) +
            F.kartentisch(200, 276, 1.18, 0.55, "i-strahl") +
            X("schlafi", { x: 264, y: 326, s: 0.5, dreh: 6, schatten: false }) + X("blinki", { x: 200, y: 332, s: 0.56, glimmt: true, augen: "stern", mund: "auf", schatten: false }) +
            g(M({ x: 64, y: 342, s: 0.92, augen: "auf", blick: [7, -8], mund: "zunge", armR: [178, 66], handR: gabel(180, 58, 14, "", "#cfe0ee"), schatten: false }), "", "||a-huepf") +
            brote(142, 317, 7, 16) + F.sternenkarte({ x: 200, y: 118, b: 184, flach: 0.52, antippbar: true }) +
            g(X("dampfi", { x: 352, y: 346, s: 0.84, blick: [-6, -8], mund: "auf", armL: [20, 54], schatten: false }), "", "a-lach||");
        } },
      // 7: Merkur
      { de: ["Der Mer-kur ist klein.", "Die Son-ne ist groß.", "Hier ist es heiß!", "Das Brot wird zu Toast.", "PLING!"],
        en: ["Mer-cu-ry is small.", "The sun is big.", "It is ver-y hot here!", "The bread turns to toast.", "PING!"],
        ko: ["수성은 작아요.", "해는 커요.", "여기는 아주 뜨거워요!", "빵이 토스트가 됐어요.", "*띵!"], ort: "merkur", ton: "brutzel|toast|mampf",
        bild: function () {
          var toast = function (x, y, w) { return g(p("M-13 13 V-6 C-19 -12 -13 -19 0 -19 C13 -19 19 -12 13 -6 V13 Z", "#c98a45", rand("#8a5426", 3)) + l("M-6 -8 l12 0 M-6 0 l12 0 M-6 8 l12 0", "#8a5426", 2.6), "translate(" + x + " " + y + ") rotate(" + w + ")"); }, grau = ["#8b7d75", "#ded4cc", "#b3a59b"];
          var stelle = function (w, inhalt, tiefer) { return auf(212, 402, 192 - (tiefer || 0), w, inhalt); };
          return F.weltall("#0b0f2c", "#2b2257") + F.sternenfeld(50, 31, [[60, 40, 170]]) + F.weltsonne(52, 34, 112, 26, "a-sonnendreh||") + F.schein(212, 402, 236, "#ffcf6b", 0.35) + k(212, 402, 192, "#a2948b") + F.kreisschnitt(212, 402, 192, k(196, 392, 188, "#c9bbb0")) +
            stelle(-34, F.krater(0, 0, 16, "", "", grau), 46) + stelle(24, F.krater(0, 0, 20, "", "", grau), 74) + stelle(-10, F.krater(0, 0, 13, "", "", grau), 74) +
            stelle(38, rakete({ x: 0, y: -22, s: 0.36 }, null, handstand({ augen: "froh", mund: "lach" })), 4) + stelle(-42, brote(0, 2, 6, 18), 4) + stelle(18, F.schirm(0, 4, 0.44) + X("blinki", { x: -6, y: 6, s: 0.42, augen: "froh", schatten: false }), 2) +
            g(helm({ x: 168, y: 236, s: 0.88, dreh: -10, mund: "zunge", armL: [8, 74], handL: gabel(6, 72, -22, g(toast(0, -52, -8), "", "||a-weg d3")), armR: [180, 150], schatten: false, vorne: F.sonnenbrille(), mienen: [[3, { mund: "voll" }, "d3"]] }), "", "||a-lach") +
            schweiss([[224, 142, 0.62], [104, 152, 0.6], [98, 184, 0.62]], "a-tropf||") +
            stelle(6, e(0, 0, 25, 6, "#6f625b") + g(toast(-9, -9, -8) + toast(10, -10, 7), "", "|a-toast|") + p("M-26 0 Q0 11 26 0 L22 16 Q0 24 -22 16 Z", "#b9aba0") + nur(l("M-32 -30 l-9 -7 M0 -44 V-56 M32 -30 l9 -7", "#ff8f3d", 5), 2, "v3 d1"), 34);
        } },
      // 8: Venus
      { de: ["Die Ve-nus ist voll Wol-ken.", "Hier ist es noch hei-ßer!", "Mamp-fi schwitzt.", "Damp-fi ruft: „Wie schön!", "Hier will ich woh-nen!“"],
        en: ["Ve-nus is full of clouds.", "It is e-ven hot-ter!", "Mamp-fi sweats.", "Puff-y shouts, “How nice!", "I want to live here!”"],
        ko: ["금성은 구름이 많아요.", "여기는 더 뜨거워요!", "맘피는 땀이 나요.", "모락이가 외쳐요. “좋다!", "나 여기서 살래!”"], ort: "venus", ton: "sturm|tropf|pfeif",
        bild: function () {
          return F.grund("#f7c765", "#ea8f45") + F.schein(70, 40, 120, "#fff6cf", 0.95) + g(F.wolke(300, 40, 1.5, "#fbdc96") + F.wolke(150, 66, 1.3, "#f9d284") + F.wolke(390, 96, 1.4, "#f9d284"), "", "a-ziehl||") +
            g(F.wolke(20, 112, 1.6, "#f6c873") + F.wolke(232, 118, 1.6, "#fbdc96"), "", "a-ziehr||") + rakete({ x: 214, y: 232, s: 0.42, dreh: -8 }) + p("M0 236 Q100 214 200 234 T400 232 V320 H0 Z", "#d77f3c") + p("M0 262 Q110 246 210 262 T400 258 V320 H0 Z", "#c96f33") +
            g(F.wolke(210, 238, 1.5, "#fbe3b0"), "", "a-ziehl||") +
            g(M({ x: 96, y: 306, s: 1.02, sy: 0.94, sx: 1.05, augen: "halb", mund: "zunge", brauen: "sorge", armL: [12, 176], armR: [186, 176], kopf: F.siebhelm(-9) }), "", "|a-schmelz|") + schweiss([[44, 196, 0.9], [150, 186, 0.8], [58, 228, 0.7], [142, 226, 0.9], [100, 146, 0.8]], "|a-tropf|") + nur(e(96, 310, 74, 9, "#8fdcf7"), 2, "v5 d3") +
            g(X("dampfi", { x: 304, y: 300, s: 0.98, augen: "froh", mund: "auf", armL: [6, 70], armR: [194, 70] }), "", "||a-huepf") + g(F.dampf(240, 142, 0.62) + F.dampf(368, 142, 0.62), "", "||a-steig") + F.herz(232, 170, 0.8, "||a-steig") + F.herz(384, 176, 0.7, "||a-steig", "#ff9ec4") +
            g(F.wolke(300, 300, 1.7, "#fdeccb") + F.wolke(392, 306, 1.5, "#fbe3b0"), "", "a-ziehr||") + F.wolke(200, 318, 1.1, "#fdeccb") +
            g(X("blinki", { x: 200, y: 330, s: 0.42, augen: "gross", mund: "o", schatten: false }), "", "a-lach||") + F.wolke(196, 326, 0.9, "#fbe3b0") + brot(24, 316, 0.3) + brot(140, 316, 0.3) + brot(258, 318, 0.3) + brot(330, 318, 0.3) + brot(384, 314, 0.3);
        } },
      // 9: Erde
      { de: ["Da ist die Er-de!", "Al-le win-ken.", "Hüp-fi ruft: „Knö-del!“", "Mamp-fi ruft: „Spä-ter!“", "Das gab es noch nie!"],
        en: ["There is the Earth!", "They all wave.", "Hop-py says, “Dump-lings!”", "Mamp-fi shouts, “Lat-er!”", "He has nev-er said that!"],
        ko: ["저기 지구가 있어요!", "모두 손을 흔들어요.", "깡충이가 외쳐요. “주먹밥!”", "맘피가 외쳐요. “나중에!”", "이런 일은 처음이에요!"], ton: "jubel|plopps|staun",
        bild: function () {
          var stelle = function (w, inhalt) { return auf(200, 420, 200, w, inhalt); }, staunt = function () { return [[3, { augen: "gross", mund: "o", brauen: "hoch", blick: [0, -5] }, "v8 d3"]]; };
          var topf = g([[31, 6], [49, 3], [67, 3], [85, 6], [40, -10], [58, -13], [76, -10], [58, -28]].map(function (q) { return F.knoedel(q[0], q[1], 11); }).join(""), "", "|a-huepf|") + p("M14 8 H102 V36 Q102 46 92 46 H24 Q14 46 14 36 Z", "#e5484d") + r(9, 5, 98, 8, 4, "#ff7a7e") + l("M12 20 q-13 2 -2 12 M104 20 q13 2 2 12", "#b8343a", 5);
          return F.weltall("#10163c", "#4a5fae") + F.sternenfeld(60, 17) + F.schein(200, 420, 268, "#8fd3ff", 0.95) + k(200, 420, 202, "#56b3ee") + F.kreisschnitt(200, 420, 202, k(180, 404, 194, "#74c5f5") + p("M10 348 Q60 214 168 216 Q196 240 178 270 Q150 288 158 328 H10 Z", "#7bd17b") + p("M246 222 Q336 244 392 328 H292 Q276 298 256 278 Q232 248 246 222 Z", "#7bd17b") + F.wellen([[196, 258], [212, 284, 34], [184, 308]])) +
            stelle(-46, F.baum(0, 3, 0.44)) + stelle(-39, F.tanne(0, 3, 0.4)) + stelle(43, F.baum(0, 3, 0.42)) + stelle(-8.5, F.ball(0, -7, 9)) +
            stelle(-27, g(X("stampfi", { x: 0, y: 4, s: 0.46, augen: "froh", mund: "auf", armL: [6, 60], armR: [194, 60], schatten: false, mienen: staunt() }), "", "a-huepf||")) +
            stelle(-14.5, g(X("stumpfi", { x: 0, y: 4, s: 0.36, augen: "froh", mund: "auf", armL: [10, 70], armR: [190, 70], schatten: false, mienen: staunt() }), "", "a-huepf2||")) +
            stelle(27, g(F.drache({ x: 0, y: 4, s: 0.4, augen: "froh", mund: "auf", armL: [30, 110], armR: [230, 110], schatten: false }), "", "a-huepf2||")) +
            stelle(6, g(X("huepfi", { x: 0, y: 4, s: 0.54, augen: "auf", blick: [0, -6], mund: "auf", armL: [46, 24], armR: [154, 24], biegL: [-26, 0], biegR: [26, 0], ohrL: [22, 26], ohrR: [178, 26], schatten: false, mienen: staunt(), vorne: g(topf, "translate(42 -30)") }), "", "a-lach||") + g(F.dampf(-16, -128, 0.2) + F.dampf(2, -132, 0.22) + F.dampf(18, -128, 0.2), "", "|a-steig|")) +
            g(l("M156 52 Q128 74 96 56 T22 66", "#e8d9b8", 2.4) + brot(128, 76, 0.33, 6) + brot(96, 70, 0.33, -8) + brot(62, 66, 0.33, 4) + brot(28, 78, 0.33, 10) + F.qualm([[176, 40, 5], [166, 46, 7], [154, 48, 8]]) +
              rakete({ x: 224, y: 50, s: 0.42, dreh: 86 }, { augen: "froh", mund: "auf" }, { augen: "froh", mund: "lach" }) + arm("M266 38 Q280 30 276 12", "mampfi", 10) + k(276, 11, 6.5, A.mampfi.f.arm), "", "||a-vorbei");
        } },
      // 10: Mars
      { de: ["Der Mars ist rot.", "Da fährt ein Ro-bo-ter.", "Er macht ein Fo-to.", "KLICK!", "Mamp-fi ruft: „Kä-se!“"],
        en: ["Mars is red.", "Here comes a ro-bot.", "It takes a pho-to.", "CLICK!", "Mamp-fi shouts, “Cheese!”"],
        ko: ["화성은 빨개요.", "저기 로봇이 와요.", "로봇이 사진을 찍어요.", "*찰칵!", "맘피가 외쳐요. “치즈!”"], ton: "robofahrt|klick|kichern",
        bild: function () {
          var foto = r(-34, -40, 68, 80, 4, "#fff") + r(-28, -34, 56, 52, 2, "#f2b08a") + F.kreisschnitt(0, -8, 26, M({ x: 0, y: 74, s: 1.02, augen: "froh", mund: "zaehne", schatten: false }));
          return F.grund("#eda27c", "#f8d5b4") + F.schein(330, 42, 44, "#fff6dc", 0.8) + k(330, 42, 12, "#fff6dc") + p("M-10 210 L70 128 Q92 112 116 128 L206 210 Z", "#d9714e") + p("M70 128 Q92 112 116 128 L106 136 Q92 126 80 137 Z", "#b9482e") + p("M210 214 L300 158 L420 214 Z", "#dd7a55") + p("M0 206 Q100 188 200 206 T400 202 V320 H0 Z", "#cc5638") + p("M0 250 Q110 232 220 252 T400 246 V320 H0 Z", "#bd4a2f") + F.stein(28, 262, 0.4, "#a63d26", "#d9714e") + F.stein(392, 268, 0.5, "#a63d26", "#d9714e") + F.krater(206, 306, 18, "", "", ["#8f3420", "#d9714e", "#b34429"]) +
            rakete({ x: 36, y: 226, s: 0.36, dreh: -5, schlafi: null }) + brote(250, 222, 3, 16) +
            g(X("dampfi", { x: 74, y: 296, s: 0.72, augen: "froh", mund: "auf", armL: [6, 80] }), "", "||a-huepf2") + X("schlafi", { x: 206, y: 288, s: 0.56, dreh: -14 }) +
            g(helm({ x: 140, y: 304, s: 0.92, augen: "auf", mund: "zaehne", blick: [6, 0], armL: [16, 150], armR: [188, 66], mienen: [[3, { augen: "froh", mund: "gross" }, "d3"]] }), "", "||a-huepf") + g(X("blinki", { x: 212, y: 312, s: 0.48, augen: "auf", blick: [5, -2], mund: "auf", armL: [14, 110], armR: [186, 110] }), "", "||a-huepf2") +
            l("M400 296 q-14 -5 -28 0 M396 304 q-12 -4 -22 0", "#a63d26", 4) + F.roboter({ x: 322, y: 296, s: 1, spiegel: true, kl: "a-fahrt||", klKopf: "|a-guck|", klRad: "a-rad||" }) +
            nur(F.sprechblase(156, 54, 84, 58, 146, 128, F.kaese(198, 104, 0.66)), 3, "d3") + nur(r(-60, -60, 520, 440, 0, "#fff"), 2, "blitzlicht") + nur(g(g(foto, "", "a-foto"), "translate(262 108) rotate(8)"), 2, "v5 d4");
        } },
      // 11: Jupiter
      { de: ["Der Ju-pi-ter ist rie-sig.", "Er hat ein ro-tes Au-ge.", "Blin-ki blin-zelt.", "Das Au-ge blin-zelt auch.", "Mamp-fi ruft: „IIIH!“"],
        en: ["Ju-pi-ter is huge.", "It has one red eye.", "Blink-y blinks.", "The eye blinks back.", "Mamp-fi shouts, “EEEK!”"],
        ko: ["목성은 엄청 커요.", "빨간 눈이 하나 있어요.", "깜빡이가 눈을 깜빡여요.", "빨간 눈도 깜빡여요.", "맘피가 외쳐요. “*앗!”"], ort: "jupiter", ton: "sturm|zwinker|schreck",
        bild: function () {
          var iris = k(0, 0, 33, "#d3543a") + g(l("M0 -26 A26 26 0 0 1 25 6 M8 25 A26 26 0 0 1 -25 6 M-24 -10 A26 26 0 0 1 -8 -25", "#f0a184", 5) + l("M0 -17 A17 17 0 0 1 16 5 M4 16.5 A17 17 0 0 1 -16 4", "#f7b79c", 4), "", "a-strudel||") + k(0, 0, 14.5, T) + k(-6, -7, 7, "#fff") + k(6, 6, 3, "#fff");
          return F.weltall() + F.sternenfeld(60, 41, [[320, 190, 190]]) + F.planet("jupiter", 306, 186, 208, { ohneFleck: true, dreh: -4 }) +
            g(e(0, 0, 78, 50, "#f7d9b4") + e(0, 2, 66, 41, "#fff8ec") + g(iris, "translate(-18 3)") + nur(e(0, 1, 70, 44, "#e6bf90") + l("M-60 8 Q0 44 60 8", "#9c5a37", 8), 2, "v12 lid") + l("M-70 -24 Q0 -72 70 -24", "#9c5a37", 9) +
              nur(e(0, 0, 92, 62, "none", rand("#fffaf0", 5) + ' stroke-dasharray="34 26"') + e(0, 0, 108, 76, "none", rand("#c98f62", 5) + ' stroke-dasharray="22 38"'), 1, "d3 kreist"), "translate(252 164)") +
            X("blinki", { x: 84, y: 190, s: 0.78, augen: "gross", blick: [8, 2], mund: "klein", armL: [16, 136], armR: [186, 118], schatten: false, mienen: [[2, { augen: "zu", mund: "klein" }, "lid"]] }) +
            g(rakete({ x: 84, y: 288, s: 0.46, dreh: 62 }, { augen: "gross", mund: "gross", brauen: "hoch", blick: [6, -5] }, { augen: "froh", mund: "auf" }), "", "||a-flucht") + brot(30, 40, 0.36, -14) + brot(150, 28, 0.36, 12);
        } },
      // 12: Saturn
      { de: ["Der Sa-turn hat Rin-ge.", "Sie sind aus Eis.", "Mamp-fi ruft: „Eis!“", "SCHLECK!", "Die Zun-ge klebt fest."],
        en: ["Sat-urn has rings.", "They are made of ice.", "Mamp-fi says, “Ice cream!”", "SLURP!", "His tongue is stuck."],
        ko: ["토성에는 고리가 있어요.", "고리는 얼음이에요.", "맘피가 외쳐요. “아이스크림!”", "*할짝!", "혀가 딱 붙었어요."], ort: "saturn", ton: "glitzer|schleck|gummi",
        bild: function () {
          var S = [330, 106], w = -13, c = Math.cos(w * Math.PI / 180), d = Math.sin(w * Math.PI / 180);
          var ringe = function (teil) { return g(F.ring(teil, [206, 60], [183, 52], "#a9dbef") + F.ring(teil, [181, 51], [148, 41], "#e4f6fd") + F.ring(teil, [146, 40], [124, 33], "#b9e4f4"), "translate(" + S[0] + " " + S[1] + ") rotate(" + w + ")"); };
          var am = function (t, a, b, inhalt) { var x = a * Math.cos(t * Math.PI / 180), y = b * Math.sin(t * Math.PI / 180); return g(inhalt, "translate(" + n(S[0] + x * c - y * d) + " " + n(S[1] + x * d + y * c) + ")"); };     // Stelle auf dem Ring: Winkel t (0 rechts, 90 vorne)
          var brocken = function (liste, kl) { return g(liste.map(function (q) { return am(q[0], q[1], q[1] * 0.288, F.eisbrocken(0, 0, q[2], q[3])); }).join(""), "", kl); };
          return F.weltall() + F.sternenfeld(70, 51) + ringe("ganz") + brocken([[200, 190, 0.9, 20], [222, 168, 0.7, 80], [318, 170, 0.8, 10]], "a-huepf2||") + F.planet("saturn", S[0], S[1], 80, { ohneRing: true, dreh: w }) + ringe("vorn") +
            brocken([[160, 165, 1, 0], [138, 192, 1.1, 40], [118, 160, 0.9, 110], [100, 190, 1.2, 15], [80, 168, 1, 70], [62, 192, 1.1, 130]], "a-huepf||") + brocken([[150, 136, 0.8, 60], [126, 134, 0.7, 30], [92, 136, 0.8, 100], [70, 134, 0.8, 5]], "a-huepf2||") +
            [[150, 190, 11, "v1"], [108, 150, 8, "v3"], [128, 172, 13, "v5"], [74, 188, 12, "v2"], [214, 178, 9, "v8"]].map(function (q) { return am(q[0], q[1], q[1] * 0.288, g(F.stern(0, 0, q[2], q[2] * 0.28, 4, "#fff"), "", "a-blitz " + q[3] + "||")); }).join("") +
            am(96, 176, 54, g(X("blinki", { x: 0, y: 6, s: 0.5, dreh: -16, beine: "sitz", augen: "froh", mund: "auf", armL: [14, 90], armR: [186, 90], schatten: false }), "", "a-gleit||")) +
            rakete({ x: 226, y: 292, s: 0.42, dreh: 66 }, null, { augen: "froh", mund: "lach" }) + g(brot(0, 9, 0.44) + p("M-27 -14 L-20 -21 H28 L22 -14 Z", "#f2fbff", 'opacity=".9"') + r(-27, -14, 49, 32, 3, "#bfe9f8", 'opacity=".55" ' + rand("#e9f9ff", 2.5)) + p("M22 -14 L28 -21 V11 L22 18 Z", "#8fd0e8", 'opacity=".8"') + l("M-20 -7 V4 M-14 -8 V-4", "#fff", 3), "translate(58 284) rotate(-9)") +
            g(helm({ x: 82, y: 240, s: 0.9, augen: "gross", brauen: "sorge", blick: [6, -1], mund: "auf", armL: [4, 84], armR: [190, 150], beine: "sprung", schatten: false }), "", "|a-schleck|a-zerr") +
            g(g(p("M0 -11 C-9 -13 -10 12 0 11 C14 10 22 6 34 7 C46 8 54 12 63 10 C73 7 73 -9 62 -11 C52 -12 44 -7 32 -7 C20 -7 12 -10 0 -11 Z", "#ff7a9a", rand(T, 2.6)) + l("M6 0 Q32 2 60 -1", "#e0577c", 2.8), "", "||a-dehn"), "translate(142 152) rotate(160)") + F.stern(143, 151, 16, 7, 6, "#e9f9ff") + F.stern(143, 151, 8, 3.5, 6, "#9fdcf2") + F.herz(150, 108, 0.7, "|a-steig|") + F.herz(176, 122, 0.5, "|a-steig|", "#ff9ec4");
        } },
      // 13: Uranus
      { de: ["Der U-ra-nus ist kalt.", "Er liegt auf der Sei-te.", "Schla-fi liegt auch so.", "CHRRR! CHRRR!", "Mamp-fi sagt: „Psst!“"],
        en: ["U-ra-nus is cold.", "It lies on its side.", "Snooz-y does that, too.", "ZZZZZ! ZZZZZ!", "Mamp-fi says, “Shhh!”"],
        ko: ["천왕성은 추워요.", "옆으로 누워 있어요.", "쿨쿨이도 누워 있어요.", "*드르렁! *드르렁!", "맘피가 말해요. “쉿!”"], ort: "uranus", ton: "roll|schnarchduett|psst",
        bild: function () {
          var kissen = function (x, y, s, dreh) { return g(p("M-70 -10 Q0 -26 70 -10 Q82 -16 78 -2 Q84 14 68 14 Q0 28 -68 14 Q-84 14 -78 -2 Q-82 -16 -70 -10 Z", "#f6f8ff") + p("M-70 8 Q0 22 70 8 L68 14 Q0 28 -68 14 Z", "#c9d3f2") + l("M-44 -8 Q0 -16 44 -8", "#dfe6fb", 4), "translate(" + x + " " + y + ") rotate(" + dreh + ") scale(" + s + ")"); };
          var flocke = function (x, y, R) { var d = ""; for (var i = 0; i < 3; i++) { var u = i * Math.PI / 3 + 0.3; d += "M" + n(x + Math.cos(u) * R) + " " + n(y + Math.sin(u) * R) + " L" + n(x - Math.cos(u) * R) + " " + n(y - Math.sin(u) * R) + " "; } return l(d, "#dff5fd", R * 0.26); };
          var muetze = p("M-70 -70 Q-66 -128 0 -132 Q72 -134 106 -74 Q114 -58 100 -58 Q76 -96 66 -68 Q0 -92 -70 -70 Z", "#5b8def") + l("M-70 -69 Q0 -94 68 -68", "#fff", 18) + l("M-34 -112 Q-16 -100 -18 -84 M14 -124 Q36 -106 34 -84", "#8fb2f5", 8) + k(104, -52, 15, "#fff");
          var schlaf = l("M-56 -36 Q-38 -20 -20 -36 M20 -36 Q38 -20 56 -36", T, 7) + e(0, -6, 10, 12, "#7a1f3d", rand(T, 2.5)) + '<g opacity=".7">' + e(-58, -14, 13, 8, "#ff9bb5") + e(58, -14, 13, 8, "#ff9bb5") + "</g>";
          var leise = function (wer, finger, o) { return mit({ mund: "klein", armR: [110, 156], armRvorn: true, biegR: [14, 18], schatten: false, handR: arm(finger, wer, 12), handRoben: true }, o); };      // Finger vor dem Mund
          return F.weltall("#0f1a44", "#2f5d86") + F.sternenfeld(60, 61) + [[36, 142, 7], [152, 40, 9], [368, 34, 7], [128, 196, 6], [382, 196, 9], [20, 306, 8], [250, 306, 7]].map(function (q) { return flocke(q[0], q[1], q[2]); }).join("") +
            rakete({ x: 96, y: 74, s: 0.25, dreh: 38, schlafi: null }, null, { augen: "auf", mund: "klein" }) + kissen(306, 220, 1.1, 4) +
            g(g(g(F.planet("uranus", 0, 0, 88, { dreh: 0, gesicht: schlaf }) + g(muetze, "scale(.88)"), "", "|a-schnarch|"), "", "a-rolle||a-wende"), "translate(254 126) rotate(84)") +
            kissen(196, 296, 0.62, 3) + g(g(g(X("schlafi", { x: 0, y: 62, s: 0.62, mund: "o", schatten: false }), "", "|a-schnarch|"), "", "||a-wende"), "translate(150 258) rotate(84)") +
            F.zzz(338, 54, 0.72, "|a-steig|") + F.zzz(226, 246, 0.46, "|a-steig|") +
            g(helm(leise("mampfi", "M106 152 L102 116", { x: 62, y: 268, s: 0.76, blick: [2, 0], brauen: "hoch", vorne: l("M52 64 V80 M68 60 V84 M86 57 V72 M102 56 V80 M120 57 V70 M136 60 V82 M150 64 V76", "#dff5fd", 6), kleid: p("M34 142 Q100 168 166 142 L170 158 Q100 186 30 158 Z", "#e5484d") + p("M52 158 L44 194 L64 196 L70 164 Z", "#c93b41") })), "", "||a-klopf") +
            g(X("blinki", leise("blinki", "M106 170 L102 134", { x: 352, y: 314, s: 0.5, armR: [110, 172], augen: "gross", blick: [-3, -3] })), "", "||a-klopf");
        } },
      // 14: Neptun und Milchstraße
      { de: ["Der Nep-tun ist der letz-te.", "Damp-fi zeigt nach vorn:", "„Da ist die Milch-stra-ße!“", "Mamp-fi ruft: „Milch!", "Ich ho-le die Kek-se!“"],
        en: ["Nep-tune is the last.", "Puff-y says,", "“There is the Milk-y Way!”", "Mamp-fi shouts, “Milk!", "I will get the cook-ies!”"],
        ko: ["해왕성이 마지막이에요.", "모락이가 말해요.", "“저건 은하수야!”", "맘피가 물어봐요.", "“무슨 음료수야?”"], ort: "neptun", ton: "sturm|glitzer|kekse", musik: "karte",
        bild: function () {
          return F.zentrale({ brote: 0, strahl: 0.55, fensterR: 86, fensterY: 92, fenster: F.weltall("#0f1a4a", "#26398a") + F.sternenfeld(200, 9) + F.planet("neptun", 192, 146, 35) + nur(l("M150 118 q26 -14 52 0 t44 2 M144 146 q30 -12 60 2 t40 0 M156 176 q24 -12 48 0 t36 2", "#e8f0ff", 5), 1, "d2 wehen"),
            karte: g(X("schlafi", { x: 26, y: 118, s: 0.46, dreh: 86, schatten: false }), "", "i-atmen") + g(F.schein(200, 176, 178, "#060a26", 0.95, 0.56) + F.galaxie({ x: 200, y: 176, b: 168, flach: 0.46, kl: "|a-galaxie|" }), "", "||a-weg v3 d3") + nur(F.schein(200, 170, 90, "#fff", 0.55) + g(F.milch(200, 224, 0.92), "", "a-plopp"), 3, "v3 d3"),
            vorne: X("blinki", { x: 196, y: 316, s: 0.46, glimmt: true, augen: "stern", mund: "auf", armL: [14, 110], armR: [186, 110], schatten: false }) + F.raumschnecke(142, 319, 0.62, { ohneHelm: true }) + g(X("dampfi", { x: 74, y: 310, s: 0.78, blick: [6, -6], mund: "auf", armR: [196, 66], armRvorn: true, biegR: [10, 0] }), "", "|a-lach|") +
              g(helm({ x: 316, y: 312, s: 0.88, augen: "auf", blick: [-7, -5], mund: "auf", armL: [54, 164], armR: [146, 164], armLvorn: true, armRvorn: true, biegL: [-22, 6], biegR: [22, 6], bauch: F.keksdose(100, 196, 1.06, "||a-huepf2"), mienen: [[3, { augen: "froh", mund: "gross" }, "d3"]] }), "", "||a-huepf") });
        } }
    ],
    // Merkspruch: die Seite nach der Geschichte (siehe buch.js). Zuerst der Spruch, den man in der Schule lernt, dann der von Mampfi. Je Wort ein Planet, in der Reihenfolge von F.PLANETEN, mit demselben Anfangsbuchstaben
    // (im Koreanischen mit derselben ersten Silbe). Jede Zeile ist eine Sorte: vier Planeten aus Stein, zwei aus Gas, zwei Eisriesen
    merk: { ton: "bahnen|kreisel|plopps", musik: "karte",
      de: { kopf: "So merkst du dir die Pla-ne-ten:", kopf2: "Mamp-fi merkt es sich so:", spruch: ["Mein Va-ter er-klärt mir", "je-den Sonn-tag", "un-se-ren Nacht-him-mel."], mampfi: ["Mamp-fi ver-putzt elf Me-lo-nen,", "je-de Sem-mel", "und Nu-deln!"] },
      en: { kopf: "How to re-mem-ber the plan-ets:", kopf2: "Mamp-fi has his own way:", spruch: ["My ver-y ed-u-cat-ed moth-er", "just served", "us noo-dles."], mampfi: ["Mamp-fi’s ver-y e-nor-mous mouth", "just swal-lowed", "un-cooked noo-dles!"] },
      ko: { kopf: "행성 순서는 이렇게 외워요.", kopf2: "맘피는 이렇게 외워요.", spruch: ["수 금 지 화", "목 토", "천 해!"], mampfi: ["수박, 금귤, 지렁이젤리, 화채,", "목살, 토마토,", "천도복숭아, 해물파전!"] },
      bild: function () {
        return g(F.zentrale({ ohnePult: true, strahl: 0.75, fenster: F.weltall() }), "translate(200 262) scale(1.5) translate(-200 -238)") + r(0, 0, 400, 320, 0, "#0a0f33", 'opacity=".7"') + F.schein(200, 124, 230, "#2f9be8", 0.5, 0.7) + F.kartentisch(200, 284, 1.18, 0.5, "i-strahl") + planetenreihe() +
          X("schlafi", { x: 258, y: 334, s: 0.46, dreh: 6, schatten: false }) + X("blinki", { x: 198, y: 336, s: 0.5, glimmt: true, augen: "stern", mund: "auf", schatten: false }) +
          g(M({ x: 66, y: 352, s: 0.8, augen: "auf", blick: [7, -8], mund: "zunge", armR: [178, 74], handR: gabel(180, 66, 14, "", "#cfe0ee"), schatten: false }), "", "||a-huepf") +
          g(X("dampfi", { x: 342, y: 352, s: 0.76, blick: [-6, -8], mund: "auf", armL: [10, 56], handL: g(l("M0 26 V-52", "#d9a566", 6) + k(0, -54, 5, "#ff6b6b"), "translate(10 52) rotate(-24)"), schatten: false }), "", "a-lach|a-lach|");
      } },
    raetsel: [
      { seite: 1, de: ["Wo-raus ist der Mond?", "aus Stein", "aus Kä-se", "aus Eis"],
        en: ["What is the moon made of?", "stone", "cheese", "ice"],
        ko: ["달은 뭐로 되어 있어요?", "돌", "치즈", "얼음"] },
      { seite: 4, de: ["Wie vie-le Pla-ne-ten sind es?", "acht", "drei", "zehn"],
        en: ["How man-y plan-ets are there?", "eight", "three", "ten"],
        ko: ["행성은 몇 개예요?", "여덟 개", "세 개", "열 개"] },
      { seite: 9, de: ["Wer hat ein ro-tes Au-ge?", "der Ju-pi-ter", "der Mars", "der Sa-turn"],
        en: ["Who has one red eye?", "Ju-pi-ter", "Mars", "Sat-urn"],
        ko: ["어느 행성에 빨간 눈이 있어요?", "목성", "화성", "토성"] }
    ],
    malen: { de: "Wie sieht dein Pla-net aus? Mal ihn!", en: "What does your plan-et look like? Draw it!", ko: "나만의 행성을 그려 봐요!" }
  });
})(FIGUREN);
