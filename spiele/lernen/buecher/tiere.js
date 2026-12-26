// tiere.js — die übrigen Figuren der Bücher: Drache Stolpi, Huhn, Küken, Eier, Frau Eule, Bademeister Frosch. Erweitert FIGUREN (figuren.js).

(function (F) {
  "use strict";
  var e = F.e, k = F.k, r = F.r, p = F.p, l = F.l, g = F.g, n = F.n, rand = F.rand, TINTE = F.TINTE;

  // ---------- Drache Stolpi: groß, rund und tollpatschig, ein Auge schaut hierhin, das andere dorthin ----------
  var D = { k: "#f2705f", d: "#d95a4c", hell: "#ff9a86", bauch: "#ffe3ad", streif: "#f4c878", horn: "#fff1cf", fl: "#ffb054", flD: "#e8923a", kralle: "#fff8e6", zacke: "#ffcf3d" };
  // Kopf um den Punkt (0, 0); etwa 150 breit
  function drachenkopf(o) {
    var au = o.augen || "doof", bl = o.blick, h = "";
    h += p("M-54 -6 C-84 -30 -98 -14 -86 -4 C-100 0 -92 18 -78 14 C-82 26 -66 28 -52 16 Z", D.fl) + p("M54 -6 C84 -30 98 -14 86 -4 C100 0 92 18 78 14 C82 26 66 28 52 16 Z", D.fl);
    h += p("M-40 -40 L-54 -76 L-18 -52 Z", D.horn) + p("M40 -40 L54 -76 L18 -52 Z", D.horn);
    h += p("M-11 -50 L0 -72 L11 -50 Z", D.zacke);
    h += e(0, -4, 64, 46, D.k) + k(-26, -34, 24, D.k) + k(26, -34, 24, D.k) + e(0, 20, 55, 31, D.hell);
    h += e(-15, 7, 5, 6.5, "#a63b30") + e(15, 7, 5, 6.5, "#a63b30");
    if (au === "doof") h += F.auge(-26, -36, 19, "auf", [-7, -5], -1) + F.auge(26, -36, 19, "auf", [3, 5], 1);
    else h += F.auge(-26, -36, 19, au, bl, -1, { lid: D.k }) + F.auge(26, -36, 19, au, bl, 1, { lid: D.k });
    if (o.brauen === "boese") h += l("M-46 -62 L-14 -52 M46 -62 L14 -52", TINTE, 6);
    else if (o.brauen === "sorge") h += l("M-46 -56 L-16 -66 M46 -56 L16 -66", TINTE, 5.5);
    else if (o.brauen === "hoch") h += l("M-44 -62 Q-28 -76 -10 -66 M44 -62 Q28 -76 10 -66", TINTE, 5.5);
    if (o.traenen) h += F.traenen(-34, 34, -20);
    h += '<g opacity=".8">' + e(-46, 16, 9, 6, "#ff7f8e") + e(46, 16, 9, 6, "#ff7f8e") + "</g>";
    var m = o.mund || "lach";
    if (m === "lach") h += l("M-34 24 Q0 50 34 24", TINTE, 6) + p("M-19 34 l7 12 l6 -9 Z", "#fff", rand(TINTE, 1.6));
    else if (m === "auf") h += p("M-36 20 Q0 28 36 20 Q32 58 0 60 Q-32 58 -36 20 Z", "#7a1f3d") + e(0, 50, 18, 8, "#ff7a9a") + p("M-20 23 l7 11 l7 -9 Z", "#fff");
    else if (m === "o") h += e(0, 34, 9, 11, "#7a1f3d", rand(TINTE, 2));
    else if (m === "schief") h += l("M-28 34 Q-12 22 2 32 T28 26", TINTE, 6) + p("M-14 28 l6 11 l6 -8 Z", "#fff", rand(TINTE, 1.6));
    else if (m === "traurig") h += l("M-24 42 Q0 22 24 42", TINTE, 6);
    else if (m === "pust") h += k(-44, 20, 17, D.hell) + k(44, 20, 17, D.hell) + l("M-9 34 Q0 28 9 34", TINTE, 6);
    return h;
  }
  function kralle(x, y, w) { return g(e(-13, 6, 5, 7, D.kralle) + e(0, 9, 5.5, 7.5, D.kralle) + e(13, 6, 5, 7, D.kralle), "translate(" + n(x) + " " + n(y) + ")" + (w ? " rotate(" + w + ")" : "")); }
  function fluegel() { return p("M0 0 C-30 -40 -62 -44 -78 -30 C-64 -26 -62 -14 -64 -2 C-50 -10 -40 -2 -38 10 C-26 2 -14 8 -8 22 Z", D.fl) + l("M-4 2 L-58 -28 M-6 8 L-50 -8", D.flD, 3.5); }
  // Eigene Zeichenfläche 260 x 270, Füße bei y = 270, Mitte x = 130. pose: steh, sitz, bauch (auf die Nase gefallen), guck (nur Kopf und Krallen)
  F.drache = function (o) {
    var pose = o.pose || "steh", h = "", schw;
    var arm = function (x1, y1, hand, bieg) { var mx = (x1 + hand[0]) / 2 + (bieg ? bieg[0] : 0), my = (y1 + hand[1]) / 2 + (bieg ? bieg[1] : 0);
      return l("M" + x1 + " " + y1 + " Q" + n(mx) + " " + n(my) + " " + n(hand[0]) + " " + n(hand[1]), D.d, 30); };
    if (pose === "guck") return F.setze(g(F.mitMienen(drachenkopf, o), "translate(130 200)") + (o.vorne || ""), o, 130, 270);
    if (pose === "bauch") {
      schw = p("M176 206 C224 196 246 150 226 108 C222 100 212 102 212 110 C214 142 200 162 156 170 Z", D.k) + p("M220 116 L196 96 L224 70 L240 104 Z", D.zacke);
      h += e(130, 268, 118, 9, "rgba(60,40,20,.14)") + schw;
      h += g(e(0, 0, 25, 30, D.d) + e(0, -4, 14, 16, D.bauch), "translate(76 158) rotate(-14)") + g(e(0, 0, 25, 30, D.d) + e(0, -4, 14, 16, D.bauch), "translate(170 154) rotate(12)");
      h += p("M46 262 C28 200 70 158 130 158 C190 158 232 200 214 262 Z", D.k);
      h += p("M118 162 L130 140 L142 162 Z", D.zacke) + p("M88 172 L94 150 L110 164 Z", D.zacke) + p("M172 172 L166 150 L150 164 Z", D.zacke);
      h += g(fluegel(), "translate(74 196) rotate(-6)") + g(fluegel(), "translate(186 196) scale(-1 1) rotate(-6)");
      h += arm(66, 240, o.armL || [16, 256]) + arm(194, 240, o.armR || [244, 256]) + kralle(8, 256, 80) + kralle(252, 256, -80);
      h += g(F.mitMienen(drachenkopf, o), "translate(130 214)");
      return F.setze(h + (o.vorne || ""), o, 130, 270);
    }
    schw = p("M168 256 C236 268 270 236 254 192 C250 184 240 186 240 194 C242 216 222 230 172 220 Z", D.k) + p("M246 200 L224 184 L246 154 L264 186 Z", D.zacke);
    h += (o.schatten === false ? "" : e(130, 271, 92, 9, "rgba(60,40,20,.14)")) + (o.hinten || "") + schw;
    h += g(fluegel(), "translate(82 140)") + g(fluegel(), "translate(178 140) scale(-1 1)");
    var al = arm(78, 160, o.armL || [48, 200], o.biegL), ar = arm(182, 160, o.armR || [212, 200], o.biegR);
    if (!o.armLvorn) h += (o.handL || "") + al; if (!o.armRvorn) h += (o.handR || "") + ar;
    h += p("M130 92 C182 92 206 150 206 198 C206 250 174 264 130 264 C86 264 54 250 54 198 C54 150 78 92 130 92 Z", D.k);
    h += p("M130 122 C164 122 178 162 178 200 C178 240 158 254 130 254 C102 254 82 240 82 200 C82 162 96 122 130 122 Z", D.bauch) + l("M94 162 Q130 172 166 162 M85 192 Q130 204 175 192 M90 222 Q130 234 170 222", D.streif, 5);
    if (pose === "sitz") h += g(e(0, 0, 34, 30, D.d) + e(0, 2, 20, 18, D.bauch) + kralle(0, -34, 180), "translate(74 246)") + g(e(0, 0, 34, 30, D.d) + e(0, 2, 20, 18, D.bauch) + kralle(0, -34, 180), "translate(186 246)");
    else h += g(e(0, 0, 36, 17, D.d) + kralle(0, 4), "translate(" + (o.fussL || "88 260") + ")") + g(e(0, 0, 36, 17, D.d) + kralle(0, 4), "translate(" + (o.fussR || "172 260") + ")");
    h += (o.bauch || "") + g(F.mitMienen(drachenkopf, o), "translate(130 " + (o.kopfY || 78) + ")" + (o.kopfDreh ? " rotate(" + o.kopfDreh + ")" : ""));
    if (o.armLvorn) h += (o.handL || "") + al; if (o.armRvorn) h += (o.handR || "") + ar;
    return F.setze(h + (o.vorne || ""), o, 130, 270);
  };
  F.drachenkopf = function (o) { return F.setze(drachenkopf(o), o, 0, 0); };

  // ---------- Huhn: schaut nach rechts (spiegel: nach links). zehen: 3 = auch die mittlere Zehe ist zu sehen (Dino-Buch); klBein: das vordere Bein, dreht sich um die Hüfte; klFluegel: der Flügel, um die Schulter ----------
  F.huhn = function (o) {
    var c = "#fffaf0", s = "#efe0c4", h = "", bein = function (x) { return "M" + x + " 108 V130 M" + x + " 130 l-9 3 M" + x + " 130 l9 3" + (o.zehen === 3 ? " M" + x + " 130 v7" : ""); };
    var gelenk = function (was, x, y, kl) { return kl ? g(was, "", kl).replace("<g", '<g style="transform-box:view-box;transform-origin:' + x + "px " + y + 'px"') : was; };
    h += e(75, 133, 44, 5, "rgba(60,40,20,.14)") + (o.klBein ? l(bein(66), "#f0962e", 5) + gelenk(l(bein(88), "#f0962e", 5), 88, 108, o.klBein) : l(bein(66) + " " + bein(88), "#f0962e", 5));
    h += p("M30 70 C6 62 2 38 12 28 C16 36 22 38 26 38 C22 30 24 20 32 16 C34 34 44 48 58 56 Z", s);
    h += p("M24 68 C24 100 48 114 78 114 C108 114 124 94 124 66 C124 52 120 46 120 32 C120 14 88 12 86 34 C84 56 66 58 52 54 C36 50 24 54 24 68 Z", c);
    h += gelenk(p("M46 74 C52 66 76 64 92 76 C86 98 60 102 46 74 Z", s), 86, 74, o.klFluegel);
    h += p("M88 22 C82 10 92 4 97 11 C99 0 110 2 110 11 C117 5 124 12 118 24 C110 14 96 14 88 22 Z", "#e5484d");
    if (o.schnabel === "auf") h += p("M118 30 L142 26 L122 38 Z", "#ffb02e") + p("M120 39 L138 46 L117 46 Z", "#f0962e"); else h += p("M118 30 L140 38 L118 46 Z", "#ffb02e");
    h += p("M112 47 q8 13 0 17 q-8 -4 0 -17 Z", "#e5484d");
    if (o.auge === "froh") h += l("M97 37 Q104 27 111 37", TINTE, 4); else if (o.auge === "zu" || o.auge === "wein") h += l("M97 33 Q104 41 111 33", TINTE, 4);
    else h += k(104, 34, 5.5, TINTE) + k(106, 32, 2, "#fff");
    if (o.auge === "wein") h += p("M98 42 q7 11 0 16 q-7 -5 0 -16 Z", "#bfeeff", rand("#3fa9d6", 2)) + p("M108 62 q6 9 0 14 q-6 -5 0 -14 Z", "#bfeeff", rand("#3fa9d6", 2));
    h += '<g opacity=".7">' + e(100, 48, 6, 4, "#ff9bb5") + "</g>";
    return F.setze(h + (o.vorne || ""), o, 75, 135);
  };
  // Küken aus Gold; schale: sitzt noch in der halben Eierschale
  F.kueken = function (o) {
    var h = "";
    if (!o.schale) h += l("M24 46 V54 M36 46 V54", "#f0962e", 3.5);
    h += k(30, 30, 19, "#ffd548") + p("M22 13 Q28 2 31 11 Q36 3 38 13 Z", "#ffd548") + e(12, 33, 6, 9, "#f3bf2a", 'transform="rotate(20 12 33)"') + e(48, 33, 6, 9, "#f3bf2a", 'transform="rotate(-20 48 33)"');
    if (o.augen === "froh") h += l("M18 28 Q22 22 26 28 M34 28 Q38 22 42 28", TINTE, 2.6); else h += k(22, 26, 3.4, TINTE) + k(38, 26, 3.4, TINTE) + k(23, 25, 1.2, "#fff") + k(39, 25, 1.2, "#fff");
    h += o.schnabel === "auf" ? p("M24 32 L36 32 L30 27 Z", "#ff9a2e") + p("M25 34 L35 34 L30 42 Z", "#e5742a") : p("M25 31 L35 31 L30 38 Z", "#ff9a2e");
    if (o.schale) h += p("M8 32 L14 38 L20 32 L26 38 L32 32 L38 38 L44 32 L52 37 C54 50 42 57 30 57 C18 57 6 48 8 32 Z", "#ffe08a", rand("#e0a91f", 2));
    return F.setze((o.hinten || "") + h + (o.vorne || ""), o, 30, 56);
  };
  // Goldenes Ei; riss: springt gerade auf
  F.ei = function (o) {
    var h = p("M20 2 C32 2 38 20 38 32 C38 43 30 50 20 50 C10 50 2 43 2 32 C2 20 8 2 20 2 Z", "#ffcf3d", rand("#e0a91f", 2)) + e(13, 20, 4, 8, "#fff3bf", 'transform="rotate(18 13 20)"');
    if (o.riss) h += l("M4 26 L11 32 L17 24 L23 33 L29 25 L36 31", "#8a5a12", 2.6);
    if (o.glanz) h += F.stern(38, 6, 8, 2.4, 4, "#fff") + F.stern(0, 40, 6, 1.8, 4, "#fff");
    return F.setze(h, o, 20, 50);
  };

  // ---------- Frau Eule, die Lehrerin ----------
  F.eule = function (o) {
    var c = "#b07a4d", d = "#96633a", hell = "#f3dfc0", h = "";
    var fluegelR = o.zeigt ? g(e(0, -34, 17, 38, d), "translate(140 122) rotate(" + (o.zeigt === true ? 62 : o.zeigt) + ")") : e(150, 130, 16, 42, d, 'transform="rotate(-10 150 130)"');
    h += e(90, 206, 52, 6, "rgba(60,40,20,.14)") + l("M70 194 v8 m-8 2 l8 -2 l8 2 M110 194 v8 m-8 2 l8 -2 l8 2", "#f0962e", 6);
    h += (o.handR || "") + fluegelR;
    h += p("M40 62 L34 12 L72 40 Z", c) + p("M140 62 L146 12 L108 40 Z", c);
    h += p("M90 26 C134 26 150 70 150 122 C150 172 126 198 90 198 C54 198 30 172 30 122 C30 70 46 26 90 26 Z", c);
    h += p("M90 112 C122 112 128 140 126 160 C122 184 108 192 90 192 C72 192 58 184 54 160 C52 140 58 112 90 112 Z", hell) + l("M74 134 q5 7 10 0 M96 134 q5 7 10 0 M85 150 q5 7 10 0 M66 150 q5 7 10 0 M104 150 q5 7 10 0 M76 166 q5 7 10 0 M95 166 q5 7 10 0", c, 3.5);
    h += e(30, 130, 16, 42, d, 'transform="rotate(10 30 130)"');
    h += k(65, 78, 30, hell) + k(115, 78, 30, hell) + F.mitMienen(eulengesicht, o);
    return F.setze(h + (o.vorne || ""), o, 90, 205);
  };
  function eulengesicht(o) {
    var b = o.blick || [0, 0], h = "";
    if (o.augen === "froh") h += l("M52 84 Q65 66 78 84 M102 84 Q115 66 128 84", TINTE, 5.5); else if (o.augen === "gross") h += k(65, 78, 21, "#fff") + k(115, 78, 21, "#fff") + k(66, 79, 6, TINTE) + k(116, 79, 6, TINTE);
    else h += k(65, 78, 18, "#fff") + k(115, 78, 18, "#fff") + k(66 + b[0], 80 + b[1], 8.5, TINTE) + k(116 + b[0], 80 + b[1], 8.5, TINTE) + k(69 + b[0], 76 + b[1], 3, "#fff") + k(119 + b[0], 76 + b[1], 3, "#fff");
    h += k(65, 78, 22, "none", rand("#3f6fb5", 4.5)) + k(115, 78, 22, "none", rand("#3f6fb5", 4.5)) + l("M86 74 Q90 69 94 74", "#3f6fb5", 4.5);
    h += o.schnabel === "auf" ? p("M80 96 L100 96 L90 88 Z", "#ffb02e") + p("M82 99 L98 99 L90 112 Z", "#f0962e") : p("M80 94 L100 94 L90 110 Z", "#ffb02e");
    return h;
  }

  // ---------- Bademeister Frosch ----------
  F.frosch = function (o) {
    var c = "#8bcf5c", d = "#6fb344", h = "";
    h += e(50, 122, 34, 5, "rgba(60,40,20,.14)") + e(28, 116, 17, 7, d) + e(72, 116, 17, 7, d);
    h += l("M24 84 Q10 96 " + (o.armL ? o.armL.join(" ") : "16 108"), d, 12) + l("M76 84 Q90 96 " + (o.armR ? o.armR.join(" ") : "84 108"), d, 12);
    h += e(50, 88, 32, 30, c) + p("M20 88 Q50 98 80 88 L82 112 Q50 124 18 112 Z", "#e5484d");
    h += k(32, 24, 15, c) + k(68, 24, 15, c) + e(50, 46, 40, 28, c) + k(32, 23, 10, "#fff") + k(68, 23, 10, "#fff") + k(34, 24, 5, TINTE) + k(70, 24, 5, TINTE);
    h += l("M26 50 Q50 " + (o.froh === false ? 44 : 68) + " 74 50", TINTE, 4.5) + p("M22 14 Q50 -10 78 14 Q50 6 22 14 Z", "#fff", rand("#d8cdb8", 2)) + l("M20 15 Q50 4 80 15", "#e5484d", 5);
    h += l("M38 72 Q50 88 62 72", "#ffcf3d", 3) + k(50, 83, 5, "#ffcf3d", rand("#e0a91f", 1.5));
    return F.setze(h + (o.vorne || ""), o, 50, 120);
  };
})(FIGUREN);
