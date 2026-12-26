// klo.js — Buch „Mampfi im Klo“ (Auf der Erde). Aufbau eines Buchs: siehe buch.js.
// Jedes Bild hat drei Bewegungen, eine je Antippen, in der Reihenfolge des Textes; dazu drei Geräusche. Bad, Klo, die Kurve im Schnitt, Tröte, Gaxi, Fliege und die winzigen Fresser stehen in kloland.js.
//
// Was davon stimmt und was erfunden ist (Stand Dezember 2026):
//   Seite 5   Erfunden: die Schrumpf-Tröte. Wer hineinbläst, dem geht die Luft aus, und er wird klein. Auf Englisch heißt „toot“ tröten und auch pupsen, dort klingt sie am Ende auch so;
//             auf Koreanisch liegen 뿌우 (tröten) und 뿡 (pupsen) ähnlich nah beieinander.
//   Seite 6   So geht ein Spülkasten: Der Schwimmer steigt mit dem Wasser und dreht dabei den Hahn zu. Der Knopf hebt den Stöpsel, das Wasser rauscht hinunter.
//   Seite 7   In der Kurve bleibt immer Wasser stehen, und durch das Wasser kommt der Gestank aus dem Kanal nicht herauf (Geruchsverschluss, Baunetz Wissen).
//   Seite 8   Stoff bleibt stecken und gehört nicht ins Klo, Feuchttücher und Essensreste auch nicht (Stadt Wien). In Wien bleiben im Jahr mehr als 79 Millionen Feuchttücher in den
//             Rechen der Kläranlage hängen (ORF Wien).
//   Seite 10  Die Schale vom Mais kann der Bauch nicht verdauen. Darum kommt er oft ganz wieder heraus; der Kolben liegt auf Seite 3.
//   Seite 11  Das Wiener Kanalnetz ist rund 2.500 Kilometer lang, ungefähr wie von Wien nach Paris und zurück (Stadt Wien). Müffi wohnt hier, weil es riecht wie daheim: Im Kanal und in den
//             Wolken des Uranus steckt dasselbe Gas, Schwefelwasserstoff (Live Science).
//   Seite 12  Der Kamm heißt in der Kläranlage Rechen. Danach fressen winzige Lebewesen den Schmutz. Nach 20 Stunden fließt das Wasser weiter in die Donau (Stadt Wien).
//   Seite 13  In den Türmen wird aus dem Schlamm in 25 Tagen Gas und daraus Strom und Wärme (ORF Wien), mehr, als die Kläranlage selbst braucht (Stadt Wien).
//   Sonst     Erfunden ist, dass Gaxi reden kann.
//
// Der Bogen zu den anderen Büchern: „Das war ich nicht!“ sagt Mampfi seit dem Mars. Die Unterhose ist das Segel aus „Mampfi sticht in See“, Müffi ist die Wolke vom Uranus; man versteht das Buch auch ohne sie.
// Geschrumpft sind Mampfi, Dampfi, Schlafi und die Fliege, Stampfi bleibt groß. Das Buch beginnt mit „Stampfi hüpft“ und endet mit „Jetzt hüpft Mampfi“, mit derselben Bewegung.
// Zum Entdecken: eine Fliege mit Lätzchen und Gabel (Klasse fliege, auf jedem Bild genau eine). Ab Seite 10 ist sie in Gaxi verliebt, am Schluss fliegt sie um seine Lampe.

(function (F) {
  "use strict";
  var e = F.e, k = F.k, r = F.r, p = F.p, l = F.l, g = F.g, n = F.n, nur = F.nur, weg = F.weg, statt = F.statt, ziel = F.ziel, da = F.da, rand = F.rand, setze = F.setze, X = F.monster, T = F.TINTE, mit = F.mit;

  // ---------- Bausteine für dieses Buch ----------
  function M(o) { return X("mampfi", mit({ kopf: F.duschhaube() }, o)); }                                                     // Mampfi mit Duschhaube
  function an(zug, was, wie) { return [zug, was, wie || "d3"]; }                                                            // ein Gesicht für ein einzelnes Mal Antippen
  function fliege(x, y, s, o) { return F.fliege(x, y, s, mit({ gabel: true, kl: "a-summt|a-summt|a-summt", klFluegel: "a-surrt|a-surrt|a-surrt" }, o)); }
  // Tropfen [x, y, Größe]; takt: Bewegung, das % wird der Reihe nach durch eine kleine Verspätung ersetzt
  function tropf(liste, f, takt) { return liste.map(function (q, i) { return F.tropfen(q[0], q[1], q[2] || 0.7, f || "#8fdcf7", takt ? takt.replace(/%/g, ["", " v1", " v2", " v3", " v5"][i % 5]) : ""); }).join(""); }
  // Stampfis Fuß, wie ihn figuren.js zeichnet: Mitte (x, y) in seinen Koordinaten
  function tatze(x, y, w) { return g(e(0, 0, 38, 17, "#3b83c6", rand("#2f6fae", 2.4)) + e(-21, 4, 6, 5, "#a9d3f7") + e(0, 8, 6.5, 5, "#a9d3f7") + e(21, 4, 6, 5, "#a9d3f7"), "translate(" + x + " " + y + ") rotate(" + w + ")"); }
  function note(x, y, s, takt) { return setze(e(-7, 0, 6.5, 5, T) + l("M-1 -1 V-24 Q9 -20 8 -11", T, 3.4), { x: x, y: y, s: s || 1, kl: takt }, 0, 0); }
  // Innen in der Muschel, von unten nach oben geschaut
  function muschel(hell) {
    var h = F.grund(hell ? "#d3e2ee" : "#b9cddd"), q = hell ? [[250, 236, "#d9e6f0"], [222, 206, "#e4eef5"], [194, 176, "#edf4f9"], [166, 146, "#f5fafd"]] : [[250, 236, "#b4c8d9"], [222, 206, "#c0d2e1"], [194, 176, "#ccdce8"], [166, 146, "#d6e4ee"]];
    q.forEach(function (a) { h += e(200, 132, a[0], a[1], a[2]); });
    return h;
  }

  BUECHER.push({
    id: "klo", ort: "erde", farbe: "#a9e4ee", farbe2: "#12606f",
    // WUSCH ist hier die Klospülung und nicht die Rakete; das TOOT der Tröte endet auf Englisch mit einem kleinen Pups, und 뚫어뻥 heißt die Saugglocke auf Koreanisch, darum macht sie 뻥
    laute: { de: { wusch: "spuelung" }, en: { tot: "troetpups" }, ko: { "뻥": "plopps" } },
    titel: { de: ["Mamp-fi", "im Klo"], en: ["Mamp-fi", "in the Loo"], ko: ["맘피의", "변기 탐험"] },
    // Mampfi schaut aus dem Klo, daneben Gaxi
    bild: function () {
      return F.bad(222, F.badezimmertuch(352, 40, 0.9)) + F.klorolle(352, 148, 1) + F.klo(200, 306, 1.42, { voll: true }) + g(F.saugglocke(84, 168, 166, 0.9), "", "a-wink") +
        F.ausschnitt("M40 0 H360 V205 Q200 232 40 205 Z", g(M({ x: 176, y: 246, s: 0.86, augen: "froh", mund: "auf", armL: [-14, 78], armR: [176, 66], schatten: false }), "", "a-lach") + g(F.gaxi({ x: 264, y: 212, s: 0.52, kopf: F.papierschal(), armL: [6, 100], armR: [198, 96] }), "", "a-huepf")) +
        l("M128 208 q9 -7 18 0 t18 0 t18 0 t18 0 t18 0 t18 0 t18 0 t16 0", "#e9fbff", 4) + tropf([[318, 150, 0.7], [330, 186, 0.8], [66, 208, 0.7]], "", "a-tropf%") + F.lacke(80, 304, 120) + F.fliege(318, 92, 1, { herz: true, gabel: true, kl: "a-summt", klFluegel: "a-surrt" });
    },
    woerter: [
      ["Klo", "loo", "변기", function () { return F.klo(60, 113, 0.52, {}); }],
      ["Saug-glo-cke", "plun-ger", "뚫어뻥", function () { return F.saugglocke(86, 14, 30, 0.92); }],
      ["Trö-te", "horn", "나팔", function () { return F.troete(18, 74, -20, 0.98) + F.schallwellen(100, 42, -20, 0.36); }],
      ["Un-ter-ho-se", "un-der-pants", "팬티", function () { return F.unterhose(60, 24, 0.68); }],
      ["Ga-xi", "Plop-py", "똥똥이", function () { return F.gaxi({ x: 60, y: 110, s: 0.54 }); }],
      ["Toast", "toast", "토스트", function () { return F.toast(60, 62, 1.5, -5); }]
    ],
    seiten: [
      // 3: Stampfi muss aufs Klo
      { de: ["Stamp-fi hüpft.", "Das macht er sonst nie.", "Er muss aufs Klo!", "A-ber das Klo ist voll.", "BLUBB! BLUBB!"],
        en: ["Stomp-y hops.", "He nev-er hops.", "He needs the loo!", "But the loo is full.", "BLUB! BLUB!"],
        ko: ["쿵쿵이가 깡충깡충 뛰어요.", "원래는 절대 안 뛰어요.", "화장실이 급해요!", "그런데 변기가 꽉 막혔어요.", "*뽀글뽀글! *뽀글뽀글!"], ton: "stampfhopp|verkneif|klovoll",
        bild: function () {
          var S = { x: 106, y: 246, s: 1, augen: "kneif", mund: "zaehne", brauen: "sorge", beine: "sprung", armL: [82, 182], armR: [118, 182], armLvorn: true, armRvorn: true, biegL: [-26, 8], biegR: [26, 8], schatten: false };
          var bach = nur(g(p("M247 199 Q300 226 353 199 L367 205 C364 232 350 258 343 284 H257 C250 258 236 232 233 205 Z", "#8fdcf7", 'opacity=".88"') + l("M258 220 C258 240 264 262 268 278 M284 226 V280 M316 226 V280 M342 220 C342 240 336 262 332 278", "#e9fbff", 3.6), "", "||a-rinnt"), 3, "d3");
          return g(F.bad(220, F.badezimmertuch(220, 44, 0.86)) + F.klorolle(374, 86, 0.9) + g(F.lacke(300, 284, 190), "", "||a-lacke") + F.klo(300, 270, 1.02, { voll: true }) +
              g(p("M246 196 C240 214 244 236 250 252 C256 240 256 214 258 200 Z M338 200 C342 216 344 230 340 246 C332 236 330 214 330 202 Z", "#8fdcf7", rand("#5bbbe0", 2)), "", "||a-rinnt") + bach + g(F.blasen([[288, 190, 8], [306, 180, 11], [322, 192, 6], [298, 168, 5]]), "", "||a-steig") + nur(F.ausschnitt("M252 60 H348 V198 Q300 224 252 198 Z", g(F.blasen([[302, 176, 24]]), "", "||a-blubb")), 3, "d3"), "", "a-aufprall||") +
            g(e(106, 304, 74, 9, "rgba(60,40,20,.18)"), "", "a-hopsschatten||") + weg(l("M40 292 v-12 M106 296 v-12 M172 292 v-12", "#8a7a63", 4.5), [1, 2], "d3") +
            ziel(statt(X("stampfi", mit(S, { mienen: [an(3, { augen: "gross", brauen: "sorge", mund: "o", blick: [7, 3] })] })), X("stampfi", mit(S, { y: 294, beine: "keine", hinten: tatze(126, 199, -24) + tatze(74, 201, 24), augen: "gross", blick: [7, 2] })), 2, "d3"), 0, 42, "a-hopst|a-verkneif|a-zitter") + tropf([[24, 60, 0.8], [188, 46, 0.8], [204, 84, 0.6]], "#bfeeff", "a-tropf%|a-tropf%|a-tropf%") +
            g(X("mampfi", { x: 212, y: 304, s: 0.56, augen: "gross", mund: "o", blick: [5, -4], armR: [184, 96], mienen: [an(1, { augen: "gross", brauen: "hoch", mund: "o", blick: [-6, -8] }), an(2, { augen: "auf", brauen: "sorge", mund: "schief", blick: [-7, -4] })] }), "", "a-mithopst|a-guck|a-schreck v5") +
            g(F.maiskolben(384, 306, -80, 0.66, true), "", "a-mithopst v1||a-schwimm") + fliege(358, 176, 0.92);
        } },
      // 4: Mampfi wird Installateur. Auf Englisch wundert er sich über das stumme B in „plumber“, auf Koreanisch über den Namen der Saugglocke
      { de: ["Hau-be auf den Kopf!", "Saug-glo-cke in die Hand!", "Mamp-fi ist In-stal-la-teur.", "Noch so ein Wort!", "PLOPP! Es bleibt voll."],
        en: ["Cap on! Plun-ger in hand!", "Mamp-fi is a plumb-er.", "What is that B for?", "POP! Still full."],
        ko: ["모자를 쓰고, 뚫어뻥을 들고!", "맘피는 배관공이에요.", "뚫어뻥! 이름도 웃겨요!", "*뻥! 그래도 안 뚫려요."], ton: "haubenplopp|pumpen|ploppflug",
        bild: function () {
          var druck = "a-verkneif|a-verkneif|a-schreck v5", S = { x: 60, y: 262, s: 0.56, augen: "kneif", mund: "schief", brauen: "sorge", armL: [82, 182], armR: [118, 182], armLvorn: true, armRvorn: true, biegL: [-26, 8], biegR: [26, 8], mienen: [an(3, { augen: "gross", brauen: "sorge", mund: "traurig", blick: [7, 0] })] };
          // beim ersten Mal: Er steht da, bekommt Haube und Saugglocke
          var bereit = nur(g(M({ x: 154, y: 302, s: 0.98, augen: "gross", brauen: "hoch", mund: "o", blick: [0, -9], armL: [14, 150], armR: [190, 46], armRvorn: true, kopf: g(F.duschhaube(), "", "a-haube||"), handR: ziel(F.saugglocke(190, 92, 174, 1.04), 250, 40, "a-wurf w4||"), mienen: [an(1, { augen: "stern", mund: "auf" }, "v12 d2")] }), "", "a-schnauf w5||"), 1, "d3");
          // beim zweiten Mal: Er steht breitbeinig auf dem Klo und pumpt
          var pumpt = nur(l("M256 200 L284 158 M352 200 L324 158", "#49bf98", 21) + e(251, 204, 20, 10, "#3aa884") + e(357, 204, 20, 10, "#3aa884") + g(M({ x: 304, y: 200, s: 0.8, augen: "kneif", mund: "zaehne", brauen: "boese", armL: null, armR: null, beine: "keine", schatten: false }), "", "|a-pumpt|") +
            F.ausschnitt("M225 -40 H383 V202 H359 A55 14 0 0 1 249 202 H225 Z", g(F.saugglocke(304, 152, 0, 0.92), "", "|a-pumpt|")) + g(l("M261 132 Q254 184 297 174 M347 132 Q354 180 311 164", "#49bf98", 20.8), "", "|a-pumpt|") + g(tropf([[232, 178, 0.6], [246, 160, 0.7], [362, 160, 0.7], [378, 178, 0.6]]), "", "|a-spritzt|"), 2, "d3");
          return F.bad(220, F.badezimmertuch(44, 40, 0.86)) + F.klorolle(372, 78, 0.9) + F.lacke(268, 292, 240) + g(X("stampfi", S), "", druck) + F.klo(304, 282, 1.12, { voll: true }) +
            weg(g(F.spritzer(304, 206, 0.62), "", "||a-platscht") + [[250, 120, 0.8], [372, 150, 0.8], [226, 176, 0.6], [348, 96, 0.7]].map(function (q, i) { return ziel(F.tropfen(q[0], q[1], q[2]), 304 - q[0], 200 - q[1], "||a-rauswurf v" + [3, 5, 3, 5][i]); }).join(""), [1, 2], "d3") +
            weg(g(F.saugglocke(196, 128, -57, 1.02) + M({ x: 158, y: 300, s: 0.98, dreh: -14, augen: "kneif", mund: "zaehne", brauen: "boese", armL: [-2, 58], armR: [188, 62], armRvorn: true, beine: "lauf", mienen: [an(3, { augen: "gross", brauen: "hoch", mund: "gross" }, "v5 d1")] }), "", "||a-ploppflug"), [1, 2], "d3") +
            weg(g(F.schallwellen(262, 150, -57, 0.6), "", "||a-blitz v3"), [1, 2], "d3") + bereit + pumpt + fliege(108, 58, 0.92, { dreh: -12 });
        } },
      // 5: Schrumpfen
      { de: ["Was steckt da im Klo?", "Mamp-fi bläst die Trö-te.", "TRÖÖÖT! Al-le sind klein.", "TRÖÖÖT! Noch klei-ner!", "Jetzt pas-sen sie hin-ein."],
        en: ["What is stuck in there?", "Mamp-fi blows his horn.", "TOOT! They all shrink.", "TOOT! Small-er still!", "Now they fit in-side."],
        ko: ["변기에 뭐가 걸렸을까요?", "맘피가 나팔을 불어요.", "*뿌우! 모두 작아져요.", "*뿌우! 더 작아져요!", "이제 들어갈 수 있어요."], ton: "troetklein|troetkleiner|verdutzt",
        bild: function () {
          var geist = function (o, deck) { return g(M(o), "").replace("<g", '<g opacity="' + deck + '"'); };
          var klein = function (h, dx, dy, s1, s2, danach) { return F.schrumpft(g(h, "", "||" + danach), dx, dy, s1, s2, "a-klein1|a-klein2|"); };
          return F.bad(206, F.badezimmertuch(150, 34, 0.86)) + g(X("stampfi", { x: 322, y: 296, s: 1.42, augen: "gross", blick: [-6, 5], mund: "schief", brauen: "sorge", armL: [22, 176], armR: null, schatten: false, mienen: [an(1, { augen: "gross", brauen: "hoch", mund: "o", blick: [-10, 0] }, "d4"), an(2, { augen: "gross", brauen: "hoch", mund: "o", blick: [-9, 7] }), an(3, { augen: "gross", brauen: "hoch", mund: "schief", blick: [-9, 9] }), an(3, { augen: "zu", brauen: "hoch", mund: "schief" }, "lid")] }), "", "||a-beugt") +
            e(176, 268, 218, 78, "#fff", rand("#a9bfd3", 3.5)) + e(176, 262, 168, 52, "#8fb6cc", rand("#a9bfd3", 3)) + e(176, 270, 158, 44, "#6fcbed") + l("M70 268 q14 -7 28 0 t28 0 M190 286 q14 -7 28 0 t28 0", "#e9fbff", 4) +
            weg(geist({ x: 46, y: 214, s: 0.78, armR: [184, 104], schatten: false }, 0.24) + geist({ x: 112, y: 208, s: 0.5, armR: [184, 104], schatten: false }, 0.45), [1, 2], "d4") +
            klein(X("schlafi", { x: 96, y: 212, s: 0.26 }) + g(F.zzz(106, 166, 0.3), "", "||a-steig"), -46, 4, 2.5, 1.55, "a-atmen") +
            klein(M({ x: 160, y: 206, s: 0.32, augen: "kneif", mund: "pust", armR: [150, 128], armRvorn: true, vorne: F.troete(106, 131, -12, 1.25), mienen: [an(3, { augen: "froh", mund: "auf" })] }) + g(weg(F.schallwellen(200, 162, -14, 0.62), 3, "d3"), "", "a-toent|a-toent|"), -22, 6, 2.45, 1.55, "a-huepf") +
            klein(X("dampfi", { x: 226, y: 210, s: 0.28, augen: "gross", mund: "o", mienen: [an(1, { augen: "kneif", mund: "zaehne" }, "d2"), an(2, { augen: "kneif", mund: "zaehne" }, "d1")] }), 42, 4, 2.45, 1.55, "a-huepf v2") + F.schrumpft(fliege(262, 196, 0.74), 76, -44, 1.5, 1.2, "a-klein1|a-klein2|");
        } },
      // 6: Im Spülkasten
      { de: ["Im Spül-kas-ten ist Was-ser.", "Ein Ball schwimmt o-ben.", "Er macht den Hahn zu.", "Da drückt Stamp-fi.", "WUSCH! Al-le rut-schen!"],
        en: ["The tank fills up.", "A ball floats up.", "It turns off the tap.", "Then Stomp-y push-es.", "FLUSH! Down they go!"],
        ko: ["물통에 물이 차올라요.", "공도 같이 떠올라요.", "공이 물을 잠가요.", "그때 쿵쿵이가 눌러요.", "*쏴아! 모두 미끄러져요!"], ton: "kastenvoll|hahnzu|spuelgang",
        bild: function () {
          var h = "", v = F.id("v"), w = F.id("v"), innen = "M30 60 H370 V280 Q370 292 358 292 H298 V330 H216 V292 H42 Q30 292 30 280 Z", ruhig = "a-da d4|a-da d3|a-da d1", sprudelt = "a-weg d4|a-weg d3|a-weg d1";
          var blau = function (id) { return '<linearGradient id="' + id + '" gradientUnits="userSpaceOnUse" x1="0" y1="' + (id === w ? 150 : 146) + '" x2="0" y2="330"><stop offset="0" stop-color="#7fd6f0"/><stop offset="1" stop-color="#2f93c9"/></linearGradient>'; };
          h += r(8, 34, 384, 330, 20, "#fff", rand("#8fa9c4", 4)) + r(30, 56, 340, 236, 12, "#e3f0f7") + blau(v) + blau(w);
          // der Strahl aus dem Hahn, dann das ruhige Wasser: Es steigt (1), steht (2), und wenn der Finger drückt (3), rauscht es hinunter
          h += da(g(r(58, 118, 10, 190, 4, "#8fdcf7") + l("M61 120 V300", "#e9fbff", 2.6, 'stroke-dasharray="10 6" class="a-ruhe" data-takt="a-fliesst d3|a-fliesst|"'), "", "|a-versiegt|"), "a-da d3|a-da d2|") + nur(g(F.tropfen(63, 134, 0.7), "", "|a-letzter|"), 2, "d3");
          h += da(F.ausschnitt("M30 60 H370 V280 Q370 292 358 292 H42 Q30 292 30 280 Z", g(r(20, 150, 360, 260, 0, "url(#" + w + ")") + l("M20 150 q15 -7 30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0", "#eafcff", 4.5), "", "a-pegel|a-schwimm|")), ruhig);
          h += g(F.ausschnitt(innen, r(30, 60, 340, 280, 0, "#e3f0f7") + p("M30 152 C90 142 150 152 200 172 C230 186 238 240 240 330 H274 C276 240 290 184 320 164 C340 152 356 150 370 150 V330 H30 Z", "url(#" + v + ")") + p("M216 292 H298 V340 H216 Z", "#4fb6e2") +
            l("M44 158 C110 150 176 160 214 196 M52 190 C120 184 190 200 224 246 M366 156 C330 162 300 190 288 232", "#d9f3fc", 4.5) + l("M232 250 C226 262 288 262 282 250 M236 272 C234 282 280 282 278 272", "#d9f3fc", 4) +
            nur(l("M34 176 C110 166 180 182 216 220 M40 216 C120 206 190 224 232 280 M368 176 C338 182 310 206 292 262", "#fff", 5, 'stroke-dasharray="10 6" class="a-ruhe" data-takt="||a-fliesst d4"'), 3, "d4 v8")), "", sprudelt);
          // Stange und Stöpsel (unten zu, beim Spülen offen), Knopf, Stampfis Finger
          h += l("M257 28 V190", "#8fa3b6", 7) + g(l("M257 110 V196", "#8fa3b6", 7) + p("M222 214 C222 196 240 192 257 192 C274 192 292 196 292 214 Z", "#ff8f45", rand("#d9702a", 3)) + r(214, 212, 86, 11, 5, "#d9702a") + g(l("M206 236 l-9 -9 M308 236 l9 -9", "#ff8f45", 5), "", sprudelt), "", "a-stoepsel d4|a-stoepsel d3|a-stoepselauf");
          h += r(0, 22, 400, 24, 8, "#fff", rand("#8fa9c4", 4)) + g(r(228, 12, 58, 18, 7, "#8fa3b6", rand("#6d8299", 2.5)), "", "a-knopfoben d4|a-knopfoben d3|a-knopfdruck");
          h += g(g(l("M352 -96 L264 -14", "#3b83c6", 58) + l("M352 -96 L264 -14", "#6ab2f2", 51) + k(312, -58, 6, "#5aa5e8") + k(300, -20, 4.5, "#5aa5e8") + p("M244 -4 C240 -22 256 -34 268 -34 C262 -24 258 -12 260 2 C252 4 246 2 244 -4 Z", "#8cc6f7"), "", "||a-finger"), "", "a-weg d4|a-weg d3|");
          // Hahn mit Hebel und Ball; Mampfi reitet darauf
          h += r(20, 84, 34, 20, 4, "#c9d6e2", rand("#7f93a8", 2.5)) + r(50, 78, 26, 32, 5, "#c9d6e2", rand("#7f93a8", 2.5)) + p("M56 110 H70 V122 H56 Z", "#7f93a8") + F.angel(l("M70 90 L142 132", "#8fa3b6", 7) + k(158, 146, 29, "#e5484d", rand("#b8343a", 3)) + p("M134 132 C140 122 150 119 158 119 C148 126 142 136 140 148 Z", "#ff8f8f") + l("M130 152 Q158 164 186 150", "#fff", 5), 66, 92, "a-hebel1|a-hebel2|a-hebel3") + F.hahnrad(62, 70, 12, 20, "#5b8def", "|a-wirbel|");
          h += g(M({ x: 168, y: 122, s: 0.42, dreh: 8, augen: "gross", mund: "auf", brauen: "hoch", armL: [6, 74], armR: [194, 74], schatten: false, mienen: [an(1, { augen: "froh", mund: "auf" }, "d4"), an(2, { augen: "auf", mund: "lach", blick: [-8, 0] }, "d1"), an(2, { augen: "stern", mund: "auf" }, "v12 d2"), an(3, { augen: "gross", brauen: "hoch", mund: "o", blick: [5, -9] }, "d1")] }), "", "a-aufball1|a-aufball2|a-aufball3");
          h += da(g(X("dampfi", { x: 78, y: 242, s: 0.46, augen: "auf", mund: "lach", blick: [2, -8], armL: [2, 110], armR: [198, 110], schatten: false }), "", "a-mitpegel|a-schwimm|") + g(X("schlafi", { x: 360, y: 164, s: 0.44, dreh: -86, schatten: false, armL: null, armR: null }), "", "a-mitpegel|a-schwimm v2|"), ruhig);
          h += g(ziel(X("dampfi", { x: 104, y: 258, s: 0.46, dreh: 38, augen: "gross", mund: "gross", armL: [4, 84], armR: [196, 96], schatten: false }), -26, -60, "||a-mitgerissen") + ziel(X("schlafi", { x: 330, y: 278, s: 0.42, dreh: -24, schatten: false, armL: [22, 100], armR: [178, 100] }), 14, -96, "||a-mitgerissen v1") + ziel(F.troete(196, 238, 60, 0.46), -70, -70, "||a-mitgerissen"), "", sprudelt);
          h += g(F.blasen([[204, 214, 5], [196, 262, 7], [310, 250, 6], [330, 198, 5], [72, 220, 5]]), "", "a-steig||a-steig v12") + fliege(342, 104, 0.86, { dreh: 14 });
          return F.grund("#cdeef2", "#e4f7f9") + g(h, "translate(0 30)");
        } },
      // 7: die Kurve
      { de: ["Un-ten ist ei-ne Kur-ve.", "Da steht im-mer Was-ser.", "Müf-fi will her-auf.", "Er kommt nicht durch!", "So stinkt es o-ben nicht."],
        en: ["Here is a bend.", "It al-ways holds wa-ter.", "Whiff-y wants out.", "No way through!", "So no stink up there."],
        ko: ["관이 구부러졌어요.", "늘 물이 있어요.", "솔솔이가 올라오려고 해요.", "못 지나가요!", "그래서 위엔 냄새가 안 나요."], ton: "schwapp|abprall|schnuppernix",
        bild: function () {
          return F.kurve({ klLinks: "a-schwapplinks|a-dellelinks|", klRechts: "a-schwapprechts|a-dellerechts|", imWasser: g(F.blasen([[150, 232, 6], [168, 262, 8], [112, 214, 5], [206, 254, 5]]), "", "a-steig||") + p("M196 296 C200 264 232 250 262 236 L272 262 C250 272 236 284 236 300 Z", "#fff", rand("#8fa9c4", 2.5)) + F.herz(236, 268, 0.5),
            vorne: F.mief(368, 190, 0.8, "a-steig|a-steig|a-steig", "#c9e03c") + F.mief(396, 260, 0.8, "a-steig v2|a-steig v2|a-steig v2", "#c9e03c") +
              g(F.mueffi({ x: 292, y: 164, s: 0.56, dreh: -14, augen: "kneif", mund: "zaehne", brauen: "boese", armL: [44, 196], armR: [96, 200], armLvorn: true, armRvorn: true, ohneMief: true, mienen: [an(1, { augen: "gross", mund: "o", blick: [-6, 7] }), an(2, { augen: "auf", mund: "zaehne", brauen: "boese", blick: [-7, 0] }, "d1"), an(2, { augen: "wirr", mund: "schief" }, "w5 d0"), an(2, { augen: "wirr", mund: "schief" }, "w9 d1"), an(3, { augen: "halb", mund: "traurig", brauen: "sorge", blick: [-6, 4] })] }), "", "a-schwapprechts|a-anlauf|a-schnauf") +
              g(l("M224 150 q9 6 18 2 t18 2 t18 0 t14 -2", "#eafcff", 5), "", "a-schwapprechts|a-dellerechts|") + nur(g(tropf([[262, 118, 0.6], [246, 128, 0.5], [274, 132, 0.6]]), "", "|a-rauswurf w5|"), 2, "w5 d2") }) +
            g(F.ausschnitt("M-10 0 H190 V166 q-14 -6 -28 0 t-28 0 t-28 0 t-28 0 t-28 0 t-28 0 t-28 0 V0 Z",
              g(M({ x: 118, y: 196, s: 0.66, augen: "gross", blick: [7, 0], mund: "auf", armL: [8, 100], armR: [192, 96], schatten: false, mienen: [an(1, { augen: "gross", brauen: "hoch", mund: "o", blick: [2, 8] }), an(2, { augen: "gross", brauen: "hoch", mund: "o", blick: [8, 0] }, "d1"), an(2, { augen: "froh", mund: "gross" }, "w5 d2"), an(3, { augen: "zu", brauen: "hoch", mund: "klein" }, "d1"), an(3, { augen: "froh", mund: "auf" }, "v12 d2")] }), "", "|a-lach w5|a-schnuppert") +
              g(X("dampfi", { x: 40, y: 190, s: 0.52, augen: "froh", mund: "auf", armR: [190, 80], schatten: false, mienen: [an(1, { augen: "gross", mund: "o", blick: [3, 8] }), an(3, { augen: "auf", mund: "lach", blick: [7, -4] })] }), "", "|a-lach w6|a-guck")) + l("M12 166 q14 -6 28 0 t28 0 t28 0 t28 0 t28 0 t22 0", "#eafcff", 4.5), "", "a-schwapplinks|a-dellelinks|") +
            nur(g(F.denkt(74, 38, 124, 62, 108, 84), "", "||a-bahn w4") + F.stern(48, 32, 8, 2.6, 4, "#8fd0ea") + F.stern(94, 44, 6, 2, 4, "#8fd0ea"), 3, "w4 d2") + fliege(153, 46, 0.92);
        } },
      // 8: die Ursache
      { de: ["A-ber was steckt da?", "Stamp-fis Un-ter-ho-se!", "Al-le schau-en Mamp-fi an.", "„Das war ich nicht!", "Ich woll-te sie wa-schen!“"],
        en: ["But what is stuck?", "Stomp-y’s un-der-pants!", "They all look at Mamp-fi.", "“It was not me!", "I was on-ly wash-ing them!”"],
        ko: ["그런데 뭐가 걸렸을까요?", "쿵쿵이 팬티예요!", "모두 맘피를 쳐다봐요.", "“나 아니야!", "빨아 주려고 했어!”"], ton: "klemmt|verdacht|verlegen",
        bild: function () {
          var kreis = "M106 146 C154 146 180 180 180 224 C180 268 152 296 106 296 C60 296 32 268 32 224 C32 180 58 146 106 146 Z";
          var h = F.kurve({ imWasser: g(g(F.unterhose(0, 0, 1.12), "translate(212 178) rotate(9)"), "", "a-klemmt|a-ruhe|") + g(F.blasen([[92, 188, 6], [80, 176, 4], [172, 178, 6], [186, 166, 4], [44, 176, 4]]), "", "a-steig||a-steig"),
            vorne: F.mief(382, 236, 0.8, "a-steig||a-steig", "#c9e03c") + g(F.mueffi({ x: 312, y: 158, s: 0.5, augen: "halb", blick: [-7, 6], mund: "strich", brauen: "boese", ohneMief: true, mienen: [an(1, { augen: "gross", mund: "o", blick: [-7, 8] })] }), "", "a-schnauf|a-ruck|a-nein") });
          h += g(M({ x: 106, y: 272, s: 0.5, dreh: -6, augen: "auf", blick: [-6, -3], mund: "schief", brauen: "sorge", armL: [18, 104], armR: [182, 100], schatten: false, vorne: nur(e(57, 121, 17, 11, "#ff5f7f", 'opacity=".8"') + e(143, 121, 17, 11, "#ff5f7f", 'opacity=".8"'), 3, "d3"), mienen: [an(1, { augen: "gross", brauen: "hoch", mund: "o", blick: [8, -1] }), an(2, { augen: "gross", brauen: "sorge", mund: "zaehne", blick: [-4, -5] }), an(3, { augen: "auf", brauen: "sorge", mund: "schief", blick: [7, -8] })] }), "", "a-guck|a-zitter v8|a-verlegen") +
            g(X("dampfi", { x: 62, y: 188, s: 0.46, augen: "halb", blick: [6, 6], mund: "strich", brauen: "boese", armR: [200, 130], schatten: false, mienen: [an(1, { augen: "gross", mund: "o", blick: [7, 6] })] }), "", "a-schnauf|a-ruck|a-nein") + F.blasen([[106, 150, 4]]);
          // alle schauen ihn an: Rundherum wird es finster (wie auf Seite 6 von „Mampfi sticht in See“)
          h += nur(p("M-10 -10 H410 V330 H-10 Z " + kreis, "#070a24", 'opacity=".5" fill-rule="evenodd"'), 2, "d3");
          // „Ich wollte sie waschen!“
          var schaum = F.blasen([[56, 58, 7], [68, 64, 8], [84, 65, 9], [99, 60, 7], [108, 68, 5], [50, 68, 5]]).replace(/rgba\(255,255,255,.18\)/g, "#fff").replace(/#eafcff/g, "#8fc4de");
          h += nur(g(F.denkt(80, 52, 146, 102, 102, 158, e(80, 50, 53, 35, "#c3e6f5") + F.ausschnitt("M34 52 H126 V96 H34 Z", F.klo(80, 88, 0.4, { deckel: false, voll: true })) + g(F.unterhose(80, 24, 0.36, -5), "", "||a-klopf") + schaum + g(F.blasen([[58, 36, 4], [106, 32, 5], [116, 48, 3.5]]).replace(/#eafcff/g, "#6fb0d0"), "", "||a-steig")), "", "||a-bahn"), 3, "d3");
          return h + fliege(150, 62, 0.92, { dreh: -10 });
        } },
      // 9: Das Klo ist frei, und Stampfi hat es eilig
      { de: ["Al-le zie-hen. PLOPP!", "Das Klo ist frei!", "O-ben ruft Stamp-fi:", "„End-lich!“ Er setzt sich.", "Un-ten ru-fen al-le: „Halt!“"],
        en: ["They all pull. POP!", "The loo is clear!", "Stomp-y cries, “At last!”", "He sits down.", "They all yell, “Stop!”"],
        ko: ["모두 힘껏 당겨요. *뿅!", "변기가 뚫렸어요!", "위에서 쿵쿵이가 외쳐요.", "“드디어!” 그리고 앉아요.", "밑에서 외쳐요. “안 돼!”"], ton: "hoseraus|pokommt|haltrufe",
        bild: function () {
          var po = k(150, -6, 92, "#6ab2f2", rand("#3b83c6", 4)) + k(250, -6, 92, "#6ab2f2", rand("#3b83c6", 4)) + k(200, -40, 90, "#6ab2f2") + l("M200 -10 Q195 26 200 58", "#3b83c6", 5) + k(112, 34, 7, "#5aa5e8") + k(134, 60, 5, "#5aa5e8") + k(286, 40, 8, "#5aa5e8") + k(262, 64, 4.5, "#5aa5e8") + p("M84 -4 C84 30 104 58 130 68 C106 46 100 22 104 -8 Z", "#8cc6f7");
          var MA = { x: 112, y: 300, s: 0.72, augen: "gross", blick: [3, -8], mund: "gross", armL: [0, 40], armR: [186, 30], schatten: false }, DA = { x: 306, y: 298, s: 0.66, augen: "gross", blick: [-3, -8], mund: "gross", armL: [14, 36], armR: [200, 44], schatten: false }, schau = { augen: "gross", brauen: "hoch", mund: "o" };
          var zieht = nur(g(M(mit(MA, { augen: "kneif", mund: "zaehne", brauen: "boese", armL: [170, 158], armR: [186, 128], biegL: [0, 26], armLvorn: true, armRvorn: true })), "", "a-zerrt||") + g(X("dampfi", mit(DA, { augen: "kneif", mund: "zaehne", brauen: "boese", armL: [2, 138], armR: [16, 164], biegR: [0, 24], armLvorn: true, armRvorn: true })), "", "a-zerrt2||"), 1, "d1");
          return muschel(false) + e(200, 60, 176, 96, "#fff", rand("#8fa9c4", 4)) + e(200, 54, 142, 72, "#fff3c4") + weg(F.ausschnitt("M24 -20 H376 V60 A176 96 0 0 1 24 60 Z", g(po, "", "|a-setztsich|a-schnauf")) + '<path d="M58 60 A142 72 0 0 0 342 60" fill="none" stroke="rgba(43,34,51,.10)" stroke-width="16"/>', 1, "d3") +
            e(200, 304, 214, 66, "#3f9fd0") + e(200, 298, 200, 56, "#6fcbed") + g(l("M40 296 q14 -7 28 0 t28 0 M300 304 q14 -7 28 0 t28 0", "#e9fbff", 4), "", "a-schwimm|a-schwimm|a-schwimm") +
            g(X("schlafi", { x: 262, y: 294, s: 0.62, dreh: -86, schatten: false, armL: null, armR: null }), "", "a-atmen|a-atmen|a-atmen") + e(200, 318, 120, 20, "#5bbbe0") +
            weg(g(statt(M(mit(MA, { mienen: [an(1, { augen: "stern", mund: "auf" }, "w4 d2"), an(2, mit(schau, { blick: [4, -9] }), "d2")] })), M(mit(MA, { armL: [-6, 92], armR: [200, 78] })), 3, "takt"), "", "a-huepf w4|a-guck|a-zappel"), 1, "d1") +
            weg(g(statt(X("dampfi", mit(DA, { mienen: [an(1, { augen: "stern", mund: "auf" }, "w4 d2"), an(2, mit(schau, { blick: [-4, -9] }), "d2")] })), X("dampfi", mit(DA, { armL: [-2, 92], armR: [206, 100] })), 3, "takt"), "", "a-huepf w4|a-guck|a-zappel v1"), 1, "d1") + zieht +
            F.ausschnitt("M-10 -90 H410 V264 H-10 Z", g(g(F.unterhose(0, 0, 0.62), "translate(206 194) rotate(-4)"), "", "a-hoseraus|a-flatter|a-flatter")) + nur(g(F.spritzer(206, 268, 0.5), "", "a-platsch w3||"), 1, "w3 d1") +
            nur(r(-10, -10, 420, 340, 0, "#0b1030"), 2, "dunkelt") + fliege(346, 168, 0.9);
        } },
      // 10: Gaxi
      { de: ["PLUMPS!", "„Hal-lo! Ich bin Ga-xi.", "Ich kom-me von Stamp-fi.“", "Al-le ru-fen: „IIIH!“", "WUSCH! Weg sind sie."],
        en: ["PLOP!", "“Hel-lo! I am Plop-py.", "I come from Stomp-y.”", "They all yell, “EEEK!”", "FLUSH! Off they go."],
        ko: ["*퐁당!", "“안녕! 나는 똥똥이야.", "쿵쿵이한테서 왔어.”", "모두 외쳐요. “*으웩!”", "*쏴아! 모두 사라졌어요."], ton: "gaxiplumps|hallogaxi|weggespuelt",
        bild: function () {
          var GA = { x: 200, y: 292, s: 0.94, kopf: F.papierschal(), armL: [-4, 104], armR: [204, 100] }, nass = [[96, 88, 1], [306, 92, 1], [132, 44, 0.8], [272, 40, 0.8], [200, 22, 0.7]];
          var kreise = "", i; for (i = 0; i < 3; i++) kreise += '<path d="M' + (-46 - i * 52) + " 0 A" + (46 + i * 52) + " " + (46 + i * 52) + " 0 0 1 " + (32 + i * 38) + " " + (-34 - i * 38) + " M" + (46 + i * 52) + " 0 A" + (46 + i * 52) + " " + (46 + i * 52) + " 0 0 1 " + (-32 - i * 38) + " " + (34 + i * 38) + '" fill="none" stroke="#e9fbff" stroke-width="9" stroke-linecap="round"/>';
          var alle = g(F.spritzer(200, 288, 1.06), "", "a-platscht||") + nass.map(function (q, j) { return ziel(F.tropfen(q[0], q[1], q[2]), 200 - q[0], 250 - q[1], "a-rauswurf v5|a-tropf|"); }).join("") +
            g(X("schlafi", { x: 330, y: 246, s: 0.36, dreh: -80, schatten: false, armL: null, armR: null }), "", "a-wellenritt|a-atmen|") +
            g(M({ x: 66, y: 296, s: 0.72, dreh: -10, augen: "gross", blick: [7, -1], mund: "zaehne", brauen: "hoch", armL: [14, 60], armR: [182, 66], schatten: false, mienen: [an(1, { augen: "gross", brauen: "hoch", mund: "o", blick: [5, -9] }, "d0"), an(2, { augen: "kneif", brauen: "sorge", mund: "gross" }, "w4 d2")] }), "", "a-wellenritt|a-weglehnt w4|") +
            g(X("dampfi", { x: 344, y: 300, s: 0.72, dreh: 9, augen: "kneif", mund: "strich", armL: [104, 118], armLvorn: true, biegL: [-6, 26], armR: [190, 70], schatten: false }), "", "a-wellenritt v1|a-weglehnt2 w4|") +
            g(weg(F.gaxi(GA), 2, "d3") + nur(statt(F.gaxi(mit(GA, { kopf: F.papierschal(true, "|a-schalweht|") })), F.gaxi(mit(GA, { kopf: F.papierschal(true, "|a-schalweht|"), armR: [190, 62] })), 2, "takt"), 2, "d3"), "", "a-gaxifaellt|a-huepf|") +
            p("M96 276 Q140 300 200 298 Q262 300 306 276 Q300 316 200 318 Q100 316 96 276 Z", "#8fdcf7") + l("M112 288 q14 9 28 4 M262 292 q14 5 28 -4", "#e9fbff", 4) + nur(tropf([[34, 150, 0.8], [92, 142, 0.9], [70, 196, 0.7], [318, 166, 0.8], [372, 160, 0.9], [350, 214, 0.7]], "", "a-tropf%||"), 1, "v8 d2");
          return muschel(true) + e(200, 296, 226, 74, "#3f9fd0") + g(e(200, 288, 212, 62, "#6fcbed"), "", "||a-abfluss") + nur(g(F.angel(kreise, 0, 0, "||a-strudelt"), "translate(200 288) scale(1 .3)"), 3, "d3") +
            F.angel(alle + fliege(262, 116, 1, { herz: true, dreh: -8, kl: "a-summt|a-summt|" }), 200, 270, "||a-weggespuelt");
        } },
      // 11: im Kanal
      { de: ["Schla-fi ist das Boot.", "Die Ho-se ist das Se-gel.", "Ga-xi schwimmt vo-raus.", "Er ruft: „Ach-tung! Lu-lu!“", "PLATSCH!"],
        en: ["Snooz-y is the boat.", "The pants are the sail.", "Plop-py swims a-head.", "He yells, “Look out! Wee!”", "SPLASH!"],
        ko: ["쿨쿨이는 배예요.", "팬티는 돛이에요.", "똥똥이가 앞에서 헤엄쳐요.", "똥똥이가 외쳐요. “쉬 조심해!”", "*촤악!"], ton: "kanalboot|achtunglulu|lulu",
        bild: function () {
          var h = F.grund("#5a3a30", "#3c2722"), i, j, gelb = function (t) { return t.replace(/#8fdcf7/g, "#ffe15a").replace(/#d6f3fd/g, "#fff4b5").replace(/#3fa9d6/g, "#e8bf2e"); };
          var welle = function (y, x) { var d = "M-80 " + y + " q20 -8 40 0"; for (x = -40; x < 480; x += 40) d += " t40 0"; return d + " V330 H-80 Z"; };
          for (i = 0; i < 9; i++) for (j = -1; j < 10; j++) h += r(j * 46 + (i % 2) * 23 + 2, i * 24 + 2, 42, 20, 3, ["#7a5042", "#84584a", "#6f483b", "#8b5f4f"][(i * 3 + j * 5 + 20) % 4]);
          h += p("M-10 330 V-10 H410 V330 H372 V150 C372 60 300 20 200 20 C100 20 28 60 28 150 V330 Z", "rgba(30,16,14,.35)") + p("M112 210 V150 C112 104 150 82 200 82 C250 82 288 104 288 150 V210 Z", "#2a1a1a") + p("M132 210 V154 C132 118 162 100 200 100 C238 100 268 118 268 154 V210 Z", "#1b1118") + F.schein(200, 190, 150, "#ffd98a", 0.5);
          // Rohr in der Wand, daraus kommt das Lulu
          h += g(k(338, 84, 33, "#a9bccc", rand("#5d6f82", 4)) + k(338, 84, 23, "#33262a"), "", "|a-zitter v5|a-zitter") + nur(tropf([[330, 108, 0.5], [346, 112, 0.6]], "#ffe15a", "|a-tropf%|"), 2, "v5 d2") +
            weg(g(p("M320 84 C318 130 306 180 296 236 H372 C368 180 362 130 356 84 Q338 74 320 84 Z", "#ffe15a", rand("#e8bf2e", 2.5)) + l("M330 92 C328 140 320 190 314 230 M346 94 C348 140 352 190 354 232", "#fff4b5", 4), "", "||a-strahlt"), [1, 2], "d3");
          h += g(p(welle(206), "#8d9a4e"), "", "a-stroemt|a-stroemt|a-stroemt") + F.mueffi({ x: 76, y: 206, s: 0.5, augen: "froh", mund: "auf", klMief: "", kl: "a-schwimm|a-guck|a-huepf", mienen: [an(2, { augen: "gross", mund: "o", blick: [8, -4] })] });
          // Boot: Schlafi liegt auf dem Rücken, Mast ist die Klobürste, Segel die Unterhose
          h += g(F.klobuerste(206, 214, 152) + l("M146 76 H266", "#c58b52", 6) + g(F.unterhose(206, 77, 0.8), "", "a-blaeht||a-flatter") + X("dampfi", { x: 168, y: 228, s: 0.42, augen: "gross", blick: [5, -4], mund: "o", armL: [24, 96], schatten: false, mienen: [an(1, { augen: "froh", mund: "auf" }), an(3, { augen: "kneif", mund: "zaehne" }, "v5 d2")] }) +
            M({ x: 244, y: 232, s: 0.5, augen: "gross", blick: [7, -6], mund: "gross", armL: [8, 84], armR: [196, 60], schatten: false, mienen: [an(1, { augen: "stern", mund: "auf" }), an(2, { augen: "auf", brauen: "hoch", mund: "o", blick: [-8, 3] }, "d1"), an(3, { augen: "kneif", mund: "gross" }, "v5 d2")] }) + X("schlafi", { x: 298, y: 252, s: 0.86, dreh: -87, schatten: false, armL: null, armR: null }), "", "a-herangefahren|a-schaukeln|a-schaukeln v5");
          h += g(p(welle(262), "#7d8a40") + l("M18 284 q12 -6 24 0 t24 0 M196 296 q12 -6 24 0 t24 0 M330 282 q12 -6 24 0 t24 0", "#b4c06a", 4), "", "a-stroemt v1|a-stroemt v1|a-stroemt v1") + weg(g(gelb(F.spritzer(334, 268, 0.44)), "", "||a-platscht v2"), [1, 2], "d3") +
            nur(tropf([[206, 150, 0.8], [252, 118, 0.7], [180, 190, 0.6], [286, 176, 0.8], [150, 160, 0.6]], "#ffe15a", "||a-tropf%"), 3, "v8 d2");
          h += g(F.gaxi({ x: 70, y: 314, s: 0.52, kopf: F.papierschal(), augen: "auf", blick: [6, -6], mund: "auf", armL: [4, 120], armR: [198, 66], mienen: [an(1, { augen: "froh", mund: "auf" }), an(3, { augen: "froh", mund: "gross" })] }), "", "a-schwimm|a-vorschwimmt|a-lach") + p("M10 300 Q70 318 132 300 V330 H10 Z", "#7d8a40");
          return h + fliege(40, 196, 0.92, { gabel: false, herz: true, dreh: 10 });
        } },
      // 12: in der Kläranlage
      { de: ["Ein Kamm fängt die Ho-se.", "Dann schmatzt es.", "MAMPF! Win-zi-ge Fres-ser", "es-sen den gan-zen Dreck.", "Mamp-fi ruft: „Brü-der!“"],
        en: ["A comb grabs the pants.", "MUNCH! MUNCH!", "Ti-ny eat-ers gob-ble up", "all the muck.", "Mamp-fi cries, “Broth-ers!”"],
        ko: ["큰 빗이 팬티를 잡아요.", "쩝쩝 소리가 나요. *냠냠!", "꼬마 먹보들이", "찌꺼기를 다 먹어요.", "맘피가 외쳐요. “형제들아!”"], ton: "kammhoch|fressermampf|brueder",
        bild: function () {
          var h = F.grund("#bfe3ea", "#d9f1ee"), i, kamm, farben = [["#5ccfa8", "#3aa884"], ["#8bd46a", "#62ad45"], ["#6ab2f2", "#3b83c6"], ["#ff9ec4", "#d9669a"], ["#b79cff", "#8668d8"], ["#ffcf3d", "#d9a41e"]];
          var fresser = [[196, 178, 0.9, 0, 1, 26, -2], [232, 232, 0.8, 1, 0, -2, -16], [368, 168, 0.96, 2, 0, -14, -2], [352, 226, 0.84, 3, 1, 4, -20], [192, 258, 0.78, 5, 0, 44, -8], [330, 298, 0.9, 1, 1, -24, -28], [386, 268, 0.72, 4, 0, -40, -24], [246, 152, 0.7, 3, 0, -10, -12]];      // x, y, Größe, Farbe, Backen voll, so weit ist es zu Mampfi
          var brocken = [[212, 196, 0], [250, 206, 1], [346, 188, 2], [334, 246, 3], [208, 238, 4], [372, 214, 3], [226, 168, 7], [312, 262, 5]], mehr = [[178, 206, 0], [262, 180, 7], [384, 196, 2], [300, 288, 5], [214, 276, 4], [366, 246, 6], [272, 262, 1], [340, 150, 2], [184, 232, 4], [250, 286, 5]];
          var krume = function (q, j) { return p("M" + q[0] + " " + q[1] + " l5 -4 l5 3 l-1 6 l-6 1 Z", j % 2 ? "#7b4a27" : "#9c6438"); }, zum = function (q) { var f = fresser[q[2]]; return [f[0] - q[0] - 4, f[1] - q[1] + 4]; };
          h += r(0, 118, 400, 210, 0, "#69b7b0") + l("M-4 118 q14 -7 28 0 t28 0 t28 0 t28 0 t28 0 t28 0 t28 0 t28 0 t28 0 t28 0 t28 0 t28 0 t28 0 t28 0 t28 0", "#eafcff", 5) + r(146, 60, 16, 270, 0, "#c9d1d8", rand("#93a1ad", 3)) + r(0, 118, 146, 210, 0, "#8d9a4e") + l("M-4 118 q14 -7 28 0 t28 0 t28 0 t28 0 t28 0 t12 0", "#dfe6b0", 5);
          // Der Kamm kommt aus dem Wasser und nimmt alles mit, was nicht hineingehört
          kamm = r(-10, 22, 158, 30, 8, "#ff8f45", rand("#d9702a", 3.5)); for (i = 0; i < 7; i++) kamm += r(2 + i * 21, 46, 9, 228, 4.5, "#ff8f45", rand("#d9702a", 2.6));
          kamm += l("M4 34 H136", "#ffb981", 5) + g(g(F.unterhose(0, 0, 0.66), "translate(70 132) rotate(-7)"), "", "a-schaukel||") + F.ente(38, 104, 0.52) + F.socke(116, 86, 14, 0.86) + F.zahnbuerste(26, 262, 16, 0.72);
          h += F.ausschnitt("M-20 -20 H152 V60 H146 V340 H-20 Z", g(kamm, "", "a-kammhoch||") + nur(r(0, 121, 146, 210, 0, "#8d9a4e", 'opacity=".62"'), 1, "d2") + nur(tropf([[22, 292, 0.6], [64, 286, 0.7], [106, 290, 0.6], [44, 226, 0.6], [96, 222, 0.7]], "#c9d98a", "a-tropf%||"), 1, "v12 d2"));
          // Becken mit den winzigen Fressern
          h += nur(r(162, 121, 240, 210, 0, "#6f6a34", 'opacity=".5"'), 2, "daemmert") + g(F.blasen([[190, 290, 8], [214, 262, 6], [380, 286, 9], [366, 252, 6], [176, 218, 5], [300, 300, 7], [322, 276, 5], [246, 306, 6], [386, 176, 6]]), "", "|a-steig|a-steig");
          h += fresser.map(function (q, j) { var zu = F.fresser(q[0], q[1], q[2], farben[q[3]], { zu: 1 }), offen = F.fresser(q[0], q[1], q[2], farben[q[3]], { zu: 0 }); return ziel(g(statt(q[4] ? zu : offen, q[4] ? offen : zu, 2, "takt v" + (1 + j % 3)), "", "a-schwimm|a-huepf v" + (1 + j % 3) + "|"), q[5], q[6], "||a-herzu v" + (1 + j % 3)); }).join("");
          h += brocken.map(function (q, j) { var d = zum(q); return ziel(krume(q, j), d[0], d[1], "|a-verputzt w" + (j + 2) + "|a-weg d3"); }).join("") + nur(mehr.map(function (q, j) { var d = zum(q); return ziel(krume(q, j), d[0], d[1], "|a-verputzt w" + (1 + j % 9) + "|"); }).join(""), 2, "d3");
          h += g(M({ x: 290, y: 246, s: 0.66, augen: "herz", mund: "auf", armL: [-8, 92], armR: [208, 92], schatten: false, mienen: [an(1, { augen: "gross", mund: "o", blick: [-9, -2] }), an(2, { augen: "gross", brauen: "hoch", mund: "auf", blick: [-6, 3] }, "d1"), an(2, { augen: "gross", brauen: "hoch", mund: "auf", blick: [7, 3] }, "v12 d2")] }), "", "a-schwimm|a-guck|a-drueckt") + nur(F.herz(262, 96, 0.8, "||a-steig") + F.herz(318, 92, 0.6, "||a-steig v2", "#ff9ec4") + F.herz(340, 118, 0.7, "||a-steig v5"), 3, "d3");
          h += g(F.gaxi({ x: 96, y: 250, s: 0.36, dreh: -10, kopf: F.papierschal(false), armL: null, armR: [196, 110], mienen: [an(1, { augen: "gross", mund: "o", blick: [-3, -8] })] }), "", "a-schwimm|a-lach|a-huepf") + fliege(196, 88, 0.92, { gabel: false, herz: true });
          return h;
        } },
      // 13: Aus Gaxi wird Strom
      { de: ["Das Was-ser ist sau-ber.", "TRÖÖÖT! Al-le sind groß.", "Und wo ist Ga-xi?", "Aus Ga-xi wird Strom!", "Er ruft: „Ich leuch-te!“"],
        en: ["The wa-ter is clean.", "TOOT! All big a-gain.", "Where is Plop-py?", "Plop-py turns in-to pow-er!", "He shouts, “I glow!”"],
        ko: ["물이 깨끗해졌어요.", "*뿌우! 모두 커졌어요.", "똥똥이는 어디 있지?", "전기가 됐어요!", "똥똥이가 외쳐요. “나 빛나!”"], ton: "fischsprung|troetgross|lichteran",
        bild: function () {
          var h = F.verlauf(["#2b3566", "#6a5593", "#f09a86", "#ffd1a0"]), zahl = 0, aus = "a-da d3|a-da d3|";
          // Häuser; vor jedem hellen Fenster liegt beim Antippen zuerst Finsternis, beim dritten Mal gehen sie der Reihe nach an
          var haus = function (x, b, ho, f, ab) { var s = r(x, 214 - ho, b, ho, 3, f), a, c, hell; for (a = 0; a < Math.floor((b - 8) / 15); a++) for (c = 0; c < Math.floor((ho - 10) / 19); c++) { hell = (a * 3 + c * 5 + ab) % 4; s += r(x + 7 + a * 15, 214 - ho + 9 + c * 19, 8, 11, 1.5, hell ? "#ffe48a" : "#5d5488") + (hell ? da(r(x + 7 + a * 15, 214 - ho + 9 + c * 19, 8, 11, 1.5, "#5d5488"), aus + "a-gehtan w" + (1 + (zahl++ * 5) % 6)) : ""); } return s; };
          var gestalt = function (was, danach) { return F.schrumpft(g(was, "", "||" + danach), 0, 0, 0.34, 0.62, "a-winzig|a-gross|"); };
          var MA = { x: 74, y: 262, s: 0.52, augen: "stern", mund: "auf", armL: [-2, 84], handL: F.troete(-6, 112, -82, 1.15), armR: [182, 140] };
          h += F.sterne([[40, 26, 5], [120, 52, 2], [190, 20, 4.5], [248, 60, 2], [372, 24, 5], [330, 58, 2], [84, 74, 2]], "a-funkel|a-funkel|") + haus(214, 40, 78, "#4a4274", 0) + haus(258, 34, 110, "#3f3866", 1) + haus(296, 46, 66, "#4a4274", 2) + haus(346, 36, 96, "#3f3866", 3) + haus(384, 30, 60, "#4a4274", 1);
          // Faultürme; beim dritten Mal taucht Gaxi in den rechten ein und wird zu Strom
          h += nur(g(F.gaxi({ x: 150, y: 112, s: 0.26, kopf: F.papierschal(), armL: [0, 70], armR: [200, 70] }), "", "||a-tauchtein"), 3, "d1") + [[34, 1], [92, 1.08], [150, 1]].map(function (q) { return setze(p("M-25 0 C-32 -30 -32 -70 -20 -96 Q0 -112 20 -96 C32 -70 32 -30 25 0 Z", "#dfe7ee", rand("#93a1ad", 3)) + p("M-18 -4 C-25 -34 -24 -66 -14 -90 C-10 -66 -12 -30 -8 -4 Z", "#f6fafd") + r(-14, -112, 28, 12, 4, "#93a1ad") + l("M-27 -34 H27 M-28 -66 H27", "#b6c4d1", 2.6), { x: q[0], y: 216, s: q[1], kl: q[0] === 150 ? "||a-schnauf v3" : "" }, 0, 0); }).join("");
          // Ufer und Fluss
          h += p("M0 214 H400 V272 H0 Z", "#7fae62") + p("M0 214 H400 V221 H0 Z", "#97c477") + p("M0 262 q20 -8 40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 V330 H0 Z", "#4fb6e2") + g(l("M18 286 q14 -7 28 0 t28 0 M150 300 q14 -7 28 0 t28 0 M330 288 q14 -7 28 0 t28 0", "#d9f3fc", 4), "", "a-schwimm|a-schwimm|a-schwimm");
          h += ziel(F.fischlein(116, 292, 0.8, "#ffcf3d", "#f39a45", { dreh: -16 }), -64, 0, "a-fischsprung|a-schwimm|a-schwimm") + ziel(F.fischlein(292, 298, 0.72, "#ff8f5e", "#fff", { spiegel: true }), 70, 0, "a-fischsprung2 w2|a-schwimm|a-schwimm") + ziel(F.fischlein(228, 284, 0.6, "#ff9ec4", "#f384b0"), -58, 0, "a-fischsprung w4|a-schwimm|a-schwimm") + nur(tropf([[84, 262, 0.6], [112, 256, 0.7], [140, 264, 0.6], [272, 262, 0.6], [304, 258, 0.7], [210, 262, 0.6], [236, 258, 0.5]], "#d9f3fc", "a-tropf%||"), 1, "d3");
          // Laterne mit Gaxi: finster, bis der Strom kommt
          h += g(F.schein(216, 74, 112, "#ffe9a0", 0.9), "", "a-weg d3|a-weg d3|a-lampean") + l("M172 206 C196 214 176 238 214 246", "#2b2233", 5) + nur(l("M168 204 C196 212 176 238 214 246 V132", "#ffe48a", 5, 'stroke-dasharray="10 6" class="a-ruhe" data-takt="||a-fliesst d4"'), 3, "v5 d2") + r(160, 198, 18, 14, 3, "#5d6f82") + l("M216 258 V128", "#2b2233", 9) + nur(l("M216 246 V130", "#ffe48a", 4, 'stroke-dasharray="10 6" class="a-ruhe" data-takt="||a-fliesst d4"'), 3, "v12 d1") + r(200, 250, 32, 10, 4, "#2b2233") +
            p("M180 44 L188 122 H244 L252 44 Z", "rgba(255,240,180,.55)", rand("#2b2233", 5)) + da(p("M182 46 L190 120 H242 L250 46 Z", "#3d3a63"), aus + "a-gehtan w7") + p("M174 44 L216 14 L258 44 Z", "#2b2233") + r(186, 120, 60, 9, 4, "#2b2233") + g(g(F.gaxi({ x: 216, y: 120, s: 0.36, art: "licht", armL: [2, 100], armR: [198, 100] }), "", "||a-leuchtauf"), "", "a-weg d3|a-weg d3|");
          h += gestalt(statt(M(mit(MA, { mienen: [an(1, { augen: "gross", mund: "auf", blick: [8, 6] }), an(3, { augen: "gross", brauen: "hoch", mund: "o", blick: [9, -7] }, "d2")] })), M(mit(MA, { augen: "kneif", mund: "pust", armL: undefined, handL: "", armR: [150, 128], armRvorn: true, vorne: F.troete(106, 131, -12, 1.25) + g(F.schallwellen(218, 105, -14, 1.9), "", "|a-toent|") })), 2, "d2"), "a-huepf w9") +
            gestalt(X("schlafi", { x: 142, y: 262, s: 0.44 }), "a-atmen") + gestalt(X("dampfi", { x: 318, y: 262, s: 0.5, augen: "froh", mund: "auf", armL: [4, 84], mienen: [an(1, { augen: "gross", mund: "auf", blick: [-7, 6] }), an(3, { augen: "gross", brauen: "hoch", mund: "o", blick: [-8, -6] }, "d2")] }), "a-huepf w9");
          return h + fliege(272, 66, 0.96, { gabel: false, herz: true, dreh: -16 });
        } },
      // 14: Jetzt hüpft Mampfi
      { de: ["Ga-xi macht Toast. PLING!", "Mamp-fi isst zehn Stück.", "Jetzt muss er aufs Klo.", "A-ber da sitzt Stamp-fi.", "Jetzt hüpft Mamp-fi."],
        en: ["Plop-py makes toast. PING!", "Mamp-fi eats ten.", "Now he needs the loo.", "But Stomp-y is on it.", "Now Mamp-fi hops."],
        ko: ["똥똥이가 빵을 구워요. *띵!", "맘피가 열 개나 먹어요.", "화장실이 급해요!", "그런데 쿵쿵이가 있어요.", "이제 맘피가 깡충깡충!"], ton: "zehntoast|umblaettern|mampfihopp",
        bild: function () {
          var h = F.grund("#ffe9c4", "#fff4dc"), i, zehn = "", blatt = l("M8 -10 L38 -14 M8 0 L38 -4 M8 10 L38 6", "#b7c6d6", 2.6);
          for (i = 0; i < 9; i++) h += l("M" + (i * 50) + " 0 V226", "#fbdca8", 7);
          h += r(0, 226, 400, 100, 0, "#e8b987") + r(0, 226, 400, 6, 0, "#cf9c66");
          // Tür zum Klo: Stampfi hat Zeit
          h += r(232, 30, 150, 204, 4, "#a9774a") + r(243, 41, 128, 190, 2, "#cdeef2"); for (i = 1; i < 4; i++) h += l("M" + (243 + i * 32) + " 41 V206", "#b5e0e7", 2); for (i = 1; i < 5; i++) h += l("M243 " + (41 + i * 34) + " H371", "#b5e0e7", 2); h += r(243, 206, 128, 25, 0, "#f3d8ab");
          h += F.ausschnitt("M243 41 H371 V231 H243 Z", F.klo(307, 228, 0.86, {}) + g(X("stampfi", { x: 307, y: 208, s: 0.62, augen: "froh", mund: "lach", beine: "sitz", armL: [48, 150], armR: [152, 150], armLvorn: true, armRvorn: true, schatten: false, mienen: [an(2, { augen: "halb", mund: "klein", blick: [-5, 6] }, "d1"), an(2, { augen: "halb", mund: "klein", blick: [5, 6] }, "v12 d2"), an(3, { augen: "auf", mund: "klein", blick: [-7, 5] })] }), "", "|a-atmen|") +
            setze(p("M-46 -26 L0 -20 L46 -26 V26 L0 32 L-46 26 Z", "#fff", rand("#b7c6d6", 2.4)) + l("M0 -20 V32 M-38 -14 L-8 -10 M-38 -4 L-8 0 M-38 6 L-8 10", "#b7c6d6", 2.6) + blatt + nur(g(p("M0 -20 L46 -26 V26 L0 32 Z", "#fff", rand("#b7c6d6", 2.4)) + blatt, "", "|a-blaettert|") + g(p("M0 -20 L46 -26 V26 L0 32 Z", "#fff", rand("#b7c6d6", 2.4)) + blatt, "", "|a-blaettert w5|"), 2, "d3"), { x: 307, y: 178, s: 0.72 }, 0, 0) + nur(note(268, 84, 0.8, "|a-steig|") + note(350, 78, 0.7, "|a-steig v3|"), 2, "d3"));
          // Lampe mit Gaxi, Kabel zum Toaster
          h += g(F.schein(84, 62, 104, "#fff0a8", 0.95), "", "a-gluehen||") + l("M84 -4 V14", "#5d6f82", 5) + p("M44 34 Q48 10 84 10 Q120 10 124 34 Z", "#e5484d") + g(F.gaxi({ x: 84, y: 98, s: 0.36, art: "licht", armL: [2, 100], armR: [198, 100] }), "", "a-lach|a-schwimm|a-huepf");
          h += r(8, 208, 168, 13, 5, "#a9654a") + r(22, 220, 12, 82, 3, "#8d5240") + r(150, 220, 12, 82, 3, "#8d5240") + l("M44 186 C24 190 20 206 28 212", "#2b2233", 3.5);
          // Zehn Scheiben fliegen in Mampfis Mund (nachzählen!), im Ruhebild stecken die nächsten zwei im Toaster
          for (i = 0; i < 10; i++) zehn += ziel(F.toast(i % 2 ? 112 : 68, i % 2 ? 146 : 138, 0.8, i % 2 ? 11 : -12), i % 2 ? 94 : 138, i % 2 ? 84 : 92, "a-toastflug w" + (i + 1) + "||");
          h += g(F.toast(68, 138, 0.8, -12), "", "a-weg w9 d2||a-mithopst") + g(F.toast(112, 146, 0.8, 11), "", "a-weg w10 d2||a-mithopst");
          var toaster = r(46, 158, 92, 50, 14, "#c9d6e2", rand("#7f93a8", 3)) + r(56, 154, 72, 8, 4, "#5d6f82") + l("M58 172 H112", "#f2f7fb", 5) + r(126, 172, 8, 18, 3, "#e5484d") + k(118, 194, 4, "#5d6f82");
          var HU = { x: 206, y: 296, s: 0.86, dreh: 4, augen: "kneif", mund: "zaehne", brauen: "sorge", beine: "sprung", armL: [84, 180], armR: [116, 180], armLvorn: true, armRvorn: true, biegL: [-24, 8], biegR: [24, 8], schatten: false };
          h += weg(l("M150 262 q-9 12 0 24 M262 262 q9 12 0 24", "#8a7a63", 4), [1, 2, 3], "d4") + weg(g(F.staub(206, 312, 0.7), "", "||a-staub"), [1, 2], "d4") +
            g(toaster, "", "a-klopf v2||a-mithopst") + weg(weg(ziel(X("mampfi", HU), 0, 10, "||a-hopst"), 1, "d4"), 2, "d3") + nur(g(g(X("mampfi", mit(HU, { y: 306, beine: "steh", dreh: 0, augen: "gross", brauen: "", mund: "gross", blick: [-8, -4], armL: [20, 96], armR: [180, 96], biegL: null, biegR: null, armLvorn: false, armRvorn: false, mienen: [an(1, { augen: "froh", mund: "voll" }, "w12 d1")] })), "", "a-schlingt||"), "", "a-wirddick||"), 1, "d4") + nur(zehn, 1, "d4") +
            nur(g(X("mampfi", mit(HU, { y: 306, beine: "steh", dreh: 0, augen: "gross", mund: "zaehne", blick: [8, -4] })), "", "|a-verkneif|"), 2, "d3");
          h += tropf([[136, 150, 0.7], [274, 246, 0.6]], "#bfeeff", "|a-tropf%|a-tropf%") + g(F.krumen([[176, 306], [236, 310], [152, 300], [258, 304], [190, 314]]), "", "a-spaeter||a-mithopst");
          return h + fliege(138, 66, 0.92, { gabel: false, herz: true, dreh: 12 });
        } }
    ],
    raetsel: [
      { seite: 6, de: ["Was steckt im Klo?", "ei-ne Un-ter-ho-se", "ein Kä-se-brot", "ein Fisch"], en: ["What is in the loo?", "un-der-pants", "a cheese sand-wich", "a fish"], ko: ["변기에 뭐가 걸렸어요?", "팬티", "치즈 빵", "물고기"] },
      { seite: 10, de: ["Was darf ins Klo?", "Ga-xi, Lu-lu und Pa-pier", "ei-ne So-cke", "ei-ne En-te"], en: ["What may go in the loo?", "Plop-py, wee and pa-per", "a sock", "a duck"], ko: ["변기에 뭘 넣어도 돼요?", "똥똥이, 쉬, 휴지", "양말", "오리"] },
      { seite: 10, de: ["Wer isst den Dreck?", "win-zi-ge Fres-ser", "Stamp-fi", "die Flie-ge"], en: ["Who eats the muck?", "ti-ny eat-ers", "Stomp-y", "the fly"], ko: ["누가 찌꺼기를 먹어요?", "꼬마 먹보들", "쿵쿵이", "파리"] }
    ],
    malen: { de: "Wie schaut dein Ga-xi aus? Mal ihn!", en: "What does your Plop-py look like? Draw him!", ko: "내 똥똥이는 어떻게 생겼을까요? 그려 봐요!" }
  });
})(FIGUREN);
