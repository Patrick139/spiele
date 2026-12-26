// hausland.js — Zeichenkasten für „Mampfi ist Kunst“: Menschen (Kind, Onkel, Tante), zwei dicke Katzen, Herrenhaus, Klapotetz, Kunst, Werkstatt und Jause. Erweitert FIGUREN (figuren.js).
// Menschen: F.mensch(art, o), Angaben wie bei F.monster (x, y, s, dreh, spiegel, armL, armR, handL, handR, augen, mund, brauen, blick, mienen, vorne, hinten, kl), dazu brille: "nase", "stirn" oder null.
// Erwachsene sind 300 hoch, das Kind 200; die Füße stehen auf (x, y).

(function (F) {
  "use strict";
  var e = F.e, k = F.k, r = F.r, p = F.p, l = F.l, g = F.g, n = F.n, nur = F.nur, weg = F.weg, rand = F.rand, setze = F.setze, T = F.TINTE;
  var mit = function (a, b) { var h = {}, x; for (x in a) h[x] = a[x]; for (x in b) h[x] = b[x]; return h; };

  // ---------- Menschen ----------
  var HAUT = "#f8cfae", HAUTD = "#e9b18c";
  var LEUTE = {
    kind: { hoch: 200, haut: "#f9d3b2", hautd: "#ecb892", auge: { xl: 82, xr: 118, y: 72, r: 12 }, brau: { f: "#3a2b27", d: 4.5 }, mund: [100, 90, 0.62], nase: 81, backe: [66, 134, 86], schulter: [[70, 124], [130, 124]], arm: [[52, 154], [148, 154]], aermel: "#d9d6d2", aermelbis: 0.86, dick: 17, hand: 9.5,
      hinten: function () { return p("M50 72 C44 26 72 8 101 8 C132 8 156 28 150 72 C150 84 147 92 142 94 L58 94 C52 92 50 84 50 72 Z", "#33251f"); },
      leib: function () { return p("M76 156 H124 L132 188 Q118 193 104 188 L100 170 L96 188 Q82 193 68 188 Z", "#a26a3a") + l("M84 160 V186 M92 160 V184 M108 160 V184 M116 160 V186", "#8b5729", 1.6) + e(82, 193, 16, 7.5, "#fff", rand("#c9ced6", 2)) + e(118, 193, 16, 7.5, "#fff", rand("#c9ced6", 2)) +
        p("M72 114 Q100 104 128 114 Q136 136 133 160 Q100 168 67 160 Q64 136 72 114 Z", "#e6e3df") + p("M67 154 Q100 163 133 154 L133 161 Q100 169 67 161 Z", "#cfcbc6") + r(90, 130, 20, 15, 4, "#2b55c8") + l("M84 112 Q100 122 116 112", "#cfcbc6", 4); },
      kopf: function (c) { return e(51, 76, 8, 10, c.haut) + e(149, 76, 8, 10, c.haut) + p("M100 24 C134 24 148 48 147 74 C146 98 126 114 100 114 C74 114 54 98 53 74 C52 48 66 24 100 24 Z", c.haut); },
      haar: function () { return p("M49 74 C42 26 70 6 101 6 C133 6 158 27 151 74 C150 82 148 86 145 88 C146 76 145 66 142 57 Q122 63 100 59 Q78 63 58 57 C55 66 54 76 55 88 C52 86 50 82 49 74 Z", "#43322b") + l("M100 58 Q98 36 106 22 M80 58 Q76 38 84 24 M122 59 Q124 40 118 26 M64 52 Q62 40 68 32", "#5d473c", 3) + l("M98 7 Q96 1 90 0 M106 7 Q110 2 116 3", "#43322b", 3.4); } },
    onkel: { hoch: 300, haut: HAUT, hautd: HAUTD, auge: { xl: 81, xr: 119, y: 70, r: 11.5 }, brau: { f: "#b08f62", d: 5.5 }, mund: [100, 98, 0.86], nase: 82, backe: [64, 136, 90], schulter: [[56, 142], [144, 142]], arm: [[40, 200], [160, 200]], aermel: "#fff", aermelr: "#d5dbe2", aermelbis: 0.42, dick: 22, hand: 12,
      hinten: function () { return ""; },
      leib: function (c) { return p("M66 214 H134 L138 284 Q122 290 108 284 L100 236 L92 284 Q78 290 62 284 Z", "#4d6f9e") + patschen(80, 291) + patschen(120, 291) +
        r(86, 108, 28, 26, 10, c.hautd) + p("M54 132 Q76 118 100 120 Q124 118 146 132 Q154 170 146 222 Q100 234 54 222 Q46 170 54 132 Z", "#fff", rand("#dfe4ea", 2)) + p("M84 120 L100 142 L116 120 Q100 116 84 120 Z", c.haut) + l("M84 120 L100 142 L116 120", "#dfe4ea", 3) +
        p("M70 152 H130 L144 180 Q150 216 146 250 Q100 262 54 250 Q50 216 56 180 Z", "#2f5fa8") + l("M70 152 L84 122 M130 152 L116 122", "#2f5fa8", 6) + r(74, 194, 52, 32, 6, "#274f8e") + l("M84 194 V180 M96 194 V176", "#d9a566", 5) + p("M80 182 L88 182 L86 168 H82 Z", "#ff8f3d") + p("M92 178 L100 178 L98 163 H94 Z", "#7bd17b") + r(108, 178, 8, 18, 2, "#ffcf3d"); },
      kopf: function (c) { return e(50, 74, 9, 12, c.hautd) + e(150, 74, 9, 12, c.hautd) + e(50, 74, 7.5, 10.5, c.haut) + e(150, 74, 7.5, 10.5, c.haut) + p("M100 14 C136 14 150 42 149 74 C148 106 130 128 100 128 C70 128 52 106 51 74 C50 42 64 14 100 14 Z", c.haut); },
      haar: function () { return p("M49 68 C42 38 54 16 78 8 C98 0 126 4 140 18 C154 32 156 50 151 68 C147 60 146 50 142 42 C138 30 128 24 116 26 C104 20 92 20 84 26 C70 26 62 34 58 46 C54 54 53 62 49 68 Z", "#d2b98f") + l("M86 24 Q88 12 98 8 M104 22 Q108 10 118 10 M70 30 Q68 20 76 14 M128 28 Q134 20 132 14", "#b99a6b", 3) + l("M92 5 L88 -3 M106 3 L108 -6 M120 7 L127 0", "#d2b98f", 4.5); } },
    tante: { hoch: 300, haut: "#f7cdae", hautd: HAUTD, auge: { xl: 82, xr: 118, y: 72, r: 11.5 }, brau: { f: "#a9834c", d: 4.2 }, mund: [100, 98, 0.78], nase: 83, backe: [66, 134, 92], schulter: [[60, 142], [140, 142]], arm: [[44, 196], [156, 196]], aermel: "#b9b4ac", aermelbis: 0.66, dick: 20, hand: 11,
      hinten: function () { return p("M46 70 C40 22 74 0 104 2 C142 4 162 34 156 74 C156 100 166 120 158 134 C146 144 132 138 128 124 L72 124 C68 140 54 144 42 134 C34 120 46 96 46 70 Z", "#c08a48"); },
      leib: function (c) { return p("M70 214 H130 L134 284 Q120 290 107 284 L100 238 L93 284 Q80 290 66 284 Z", "#5b6478") + patschen(82, 291, "#c94f6d", "#a63b57") + patschen(118, 291, "#c94f6d", "#a63b57") +
        r(88, 108, 24, 26, 9, c.hautd) + p("M58 134 Q80 120 100 122 Q120 120 142 134 Q152 176 144 226 Q100 238 56 226 Q48 176 58 134 Z", "#c9c4bc") + p("M84 122 L100 158 L116 122 Q100 118 84 122 Z", c.haut) + l("M84 122 L100 158 L116 122", "#aaa49b", 4.5) + l("M56 220 Q100 233 144 220", "#aaa49b", 4); },
      kopf: function (c) { return p("M100 18 C134 18 148 44 147 74 C146 104 128 126 100 126 C72 126 54 104 53 74 C52 44 66 18 100 18 Z", c.haut); },
      haar: function () { return p("M48 92 C42 40 66 2 104 2 C142 4 160 38 154 92 C152 72 146 54 130 42 C120 34 112 26 108 16 C98 36 74 44 60 60 C52 70 50 80 48 92 Z", "#dba75c") + l("M104 6 C90 24 66 34 56 58 M116 8 C130 20 146 36 150 62", "#efc886", 4) + p("M48 84 C46 104 38 118 44 132 C54 138 62 132 62 118 C56 108 54 98 55 84 Z", "#dba75c") + p("M153 84 C154 104 162 118 156 132 C146 138 138 132 138 118 C144 108 147 98 146 84 Z", "#dba75c"); } }
  };
  function patschen(x, y, f, d) { f = f || "#8d6a4a"; return e(x, y, 21, 8.5, d || "#6f5138") + p("M" + (x - 21) + " " + y + " Q" + (x - 18) + " " + (y - 14) + " " + x + " " + (y - 14) + " Q" + (x + 18) + " " + (y - 14) + " " + (x + 21) + " " + y + " Q" + x + " " + (y + 7) + " " + (x - 21) + " " + y + " Z", f) + k(x, y - 10, 5, "#fff"); }      // Hausschuhe mit Bommel

  // Brillen: Mitte zwischen den Gläsern (0, 0)
  F.brille = function (art) {
    if (art === "rund") return k(-18, 0, 15.5, "rgba(255,255,255,.28)", rand("#c99a2e", 2.8)) + k(18, 0, 15.5, "rgba(255,255,255,.28)", rand("#c99a2e", 2.8)) + l("M-3 -3 Q0 -7 3 -3 M-33.5 -3 L-47 -6 M33.5 -3 L47 -6", "#c99a2e", 2.8);
    return r(-37, -13, 33, 25, 7, "rgba(255,255,255,.32)", rand("#23202b", 5.5)) + r(4, -13, 33, 25, 7, "rgba(255,255,255,.32)", rand("#23202b", 5.5)) + l("M-4 -4 Q0 -8 4 -4 M-37 -6 L-48 -8 M37 -6 L48 -8", "#23202b", 5.5);
  };
  // Gesicht eines Menschen: kleine dunkle Augen, bei „gross“ aufgerissen; Mund aus dem Kasten der Monster
  function gesicht(c, o) {
    var a = c.auge, au = o.augen || "auf", b = o.blick || [0, 0], h = "", links = au, rechts = au;
    if (au === "zwinker") { links = "auf"; rechts = "froh"; }
    var eins = function (x, art, seite) {
      if (art === "auf") return e(x + b[0] * 0.55, a.y + b[1] * 0.55, a.r * 0.5, a.r * 0.62, T) + k(x + b[0] * 0.55 + a.r * 0.16, a.y + b[1] * 0.55 - a.r * 0.22, a.r * 0.17, "#fff") + (a.wimpern ? l("M" + n(x + seite * a.r * 0.45) + " " + n(a.y - a.r * 0.5) + " l" + n(seite * 5) + " -4 M" + n(x + seite * a.r * 0.6) + " " + n(a.y - a.r * 0.15) + " l" + n(seite * 6) + " -2", T, 2.4) : "");
      if (art === "kneifl") return l("M" + n(x - 8) + " " + a.y + " Q" + x + " " + n(a.y - 4) + " " + n(x + 8) + " " + a.y, T, 3.6) + l("M" + n(x - 7) + " " + n(a.y + 5) + " Q" + x + " " + n(a.y + 7) + " " + n(x + 7) + " " + n(a.y + 5), c.hautd, 2.6);      // zusammengekniffen, sieht schlecht
      return F.auge(x, a.y, a.r, art, b, seite, { lid: c.haut });
    };
    h += eins(a.xl, links, -1) + eins(a.xr, rechts, 1);
    h += '<g opacity=".7">' + e(c.backe[0], c.backe[2], 9, 5.5, "#ff9b9b") + e(c.backe[1], c.backe[2], 9, 5.5, "#ff9b9b") + "</g>";
    h += l("M" + 95 + " " + (c.nase + 1) + " Q100 " + (c.nase + 7) + " 105 " + (c.nase + 1), c.hautd, 4.4);
    h += o.mund === "grins" ? g(p("M-34 -4 Q0 4 34 -4 Q30 26 0 27 Q-30 26 -34 -4 Z", "#7a1f3d") + p("M-31 -2 Q0 5 31 -2 L29 8 Q0 14 -29 8 Z", "#fff"), "translate(" + c.mund[0] + " " + c.mund[1] + ") scale(" + c.mund[2] + ")") : F.mund(o.mund === undefined ? "lach" : o.mund, c.mund[0], c.mund[1], c.mund[2]);
    var y = a.y - a.r - 7, B = o.brauen, d = c.brau;
    if (B !== null) h += l(B === "boese" ? "M" + (a.xl - 9) + " " + (y - 3) + " L" + (a.xl + 9) + " " + (y + 4) + " M" + (a.xr + 9) + " " + (y - 3) + " L" + (a.xr - 9) + " " + (y + 4) : B === "sorge" ? "M" + (a.xl - 9) + " " + (y + 3) + " L" + (a.xl + 9) + " " + (y - 4) + " M" + (a.xr + 9) + " " + (y + 3) + " L" + (a.xr - 9) + " " + (y - 4) :
      B === "hoch" ? "M" + (a.xl - 10) + " " + (y - 4) + " Q" + a.xl + " " + (y - 13) + " " + (a.xl + 10) + " " + (y - 5) + " M" + (a.xr - 10) + " " + (y - 5) + " Q" + a.xr + " " + (y - 13) + " " + (a.xr + 10) + " " + (y - 4) : "M" + (a.xl - 9) + " " + y + " Q" + a.xl + " " + (y - 5) + " " + (a.xl + 9) + " " + y + " M" + (a.xr - 9) + " " + y + " Q" + a.xr + " " + (y - 5) + " " + (a.xr + 9) + " " + y, d.f, d.d);
    return h;
  }
  function mensch(art, o) {
    o = o || {};
    var c = LEUTE[art], h = "", miene, H = c.hoch;
    // Arm: Schulter fest, Hand frei; der Ärmel deckt den oberen Teil
    var arm = function (i, ziel, bieg) {
      var a = c.schulter[i], b = ziel || c.arm[i], m = [(a[0] + b[0]) / 2 + (bieg ? bieg[0] : (i ? 7 : -7)), (a[1] + b[1]) / 2 + (bieg ? bieg[1] : 4)], u = c.aermelbis;
      var q1 = [a[0] + (m[0] - a[0]) * u, a[1] + (m[1] - a[1]) * u], q2 = [m[0] + (b[0] - m[0]) * u, m[1] + (b[1] - m[1]) * u], x = [q1[0] + (q2[0] - q1[0]) * u, q1[1] + (q2[1] - q1[1]) * u];
      var aermel = "M" + a[0] + " " + a[1] + " Q" + n(q1[0]) + " " + n(q1[1]) + " " + n(x[0]) + " " + n(x[1]);
      return l("M" + a[0] + " " + a[1] + " Q" + n(m[0]) + " " + n(m[1]) + " " + n(b[0]) + " " + n(b[1]), c.haut, c.dick * 0.8) + k(b[0], b[1], c.hand, c.haut) + (c.aermelr ? l(aermel, c.aermelr, c.dick + 5) : "") + l(aermel, c.aermel, c.dick + 1.5);
    };
    var aL = o.armL === null ? "" : arm(0, o.armL, o.biegL), aR = o.armR === null ? "" : arm(1, o.armR, o.biegR);
    h += (o.hinten || "") + c.hinten();
    if (!o.armLvorn) h += (o.handLoben ? "" : o.handL || "") + aL + (o.handLoben ? o.handL || "" : ""); if (!o.armRvorn) h += (o.handRoben ? "" : o.handR || "") + aR + (o.handRoben ? o.handR || "" : "");
    h += c.leib(c) + (o.kleid || "");
    miene = gesicht(c, o);
    (o.mienen || []).forEach(function (m) { miene = weg(miene, m[0], m[2]) + nur(gesicht(c, m[1]), m[0], m[2]); });
    var kopf = c.kopf(c) + miene + c.haar() + (o.kopf || "");
    if (o.brille) kopf += g(F.brille(o.brillenart || "eckig"), o.brille === "stirn" ? "translate(100 " + (c.auge.y - 37) + ") rotate(-3) scale(.98)" : "translate(100 " + (c.auge.y + 1) + ")");
    h += o.kopfDreh ? g(kopf, "rotate(" + o.kopfDreh + " 100 120)") : o.klKopf ? g(kopf, "", o.klKopf) : kopf;
    if (o.armLvorn) h += (o.handLoben ? "" : o.handL || "") + aL + (o.handLoben ? o.handL || "" : ""); if (o.armRvorn) h += (o.handRoben ? "" : o.handR || "") + aR + (o.handRoben ? o.handR || "" : "");
    h += (o.vorne || "");
    return setze((o.schatten === false ? "" : e(100, H + 1, 52, 6.5, "rgba(60,40,20,.14)")) + h, o, 100, H);
  }
  F.mensch = mensch; F.LEUTE = LEUTE;

  // ---------- Die zwei Katzen: grau getigert und eher dick. (x, y) = worauf sie liegen; pose: laib (liegt wie ein Brotlaib), rolle (eingerollt), sitz, kopf (schaut nur heraus), lang (auf dem Rücken) ----------
  var KZ = { k: "#a3a9b4", d: "#6f7683", hell: "#e4e7ec", ohr: "#f2a9b5" };
  function katzenkopf(o) {
    var h = p("M-25 -8 L-23 -33 L-6 -20 Z", KZ.k) + p("M25 -8 L23 -33 L6 -20 Z", KZ.k) + p("M-21 -14 L-20 -26 L-11 -19 Z", KZ.ohr) + p("M21 -14 L20 -26 L11 -19 Z", KZ.ohr);
    h += e(0, 0, 30, 23, KZ.k) + e(0, 9, 17, 11.5, KZ.hell) + l("M0 -22 V-12 M-8 -21 V-13 M8 -21 V-13", KZ.d, 3.4) + l("M-29 -2 L-20 -1 M-27 6 L-20 5 M29 -2 L20 -1 M27 6 L20 5", KZ.d, 3);
    var au = o.augen || "zu";
    if (au === "zu") h += l("M-17 -2 Q-11 4 -5 -2 M5 -2 Q11 4 17 -2", T, 3);
    else if (au === "froh") h += l("M-17 1 Q-11 -6 -5 1 M5 1 Q11 -6 17 1", T, 3);
    else if (au === "boese") h += k(-11, 0, 6.6, "#d8e06a", rand(T, 1.4)) + k(11, 0, 6.6, "#d8e06a", rand(T, 1.4)) + e(-10, 0, 2.4, 5, T) + e(10, 0, 2.4, 5, T) + p("M-21 -9 L-2 -2 L-2 -10 Z M21 -9 L2 -2 L2 -10 Z", KZ.k) + l("M-19 -8 L-3 -2 M19 -8 L3 -2", T, 2.8);
    else if (au === "halb") h += e(-11, -1, 6.5, 6.5, "#d8e06a") + e(11, -1, 6.5, 6.5, "#d8e06a") + e(-11, 0, 2.2, 5, T) + e(11, 0, 2.2, 5, T) + p("M-19 -1 A8 8 0 0 1 -3 -1 Z M3 -1 A8 8 0 0 1 19 -1 Z", KZ.k) + l("M-18 -1 H-4 M4 -1 H18", T, 2.4);
    else { var b = o.blick || [0, 0], R = au === "gross" ? 8.2 : 6.8; h += k(-11, -1, R, "#d8e06a", rand(T, 1.4)) + k(11, -1, R, "#d8e06a", rand(T, 1.4)) + e(-11 + b[0], -1 + b[1], au === "gross" ? 4.2 : 2.6, au === "gross" ? 5 : 5.2, T) + e(11 + b[0], -1 + b[1], au === "gross" ? 4.2 : 2.6, au === "gross" ? 5 : 5.2, T); }
    h += p("M-4 5 H4 L0 9.5 Z", "#e88a98") + l("M0 9 Q-1 14 -6 13 M0 9 Q1 14 6 13", T, 2.2) + l("M-14 9 L-31 6 M-14 12 L-30 14 M14 9 L31 6 M14 12 L30 14", "#8b919d", 1.3);
    if (o.brille) h += g(F.brille("eckig"), "translate(0 -1) scale(.68)");
    return h + (o.kopf || "");
  }
  F.katze = function (o) {
    var pose = o.pose || "laib", h = "", pfote = function (x, y) { return e(x, y, 9, 6.5, KZ.hell); }, kopf = function (x, y, w) { return g(F.mitMienen(katzenkopf, o), "translate(" + x + " " + y + ")" + (w ? " rotate(" + w + ")" : "")); };
    if (pose === "laib") h = g(l("M54 -6 C82 -2 88 -22 74 -28", KZ.k, 12) + l("M76 -27 C74 -29 72 -29 70 -28", KZ.d, 12), "", o.klSchwanz) + p("M-62 0 C-72 -40 -38 -58 0 -58 C40 -58 74 -40 62 0 Z", KZ.k) + l("M30 -53 Q26 -40 30 -28 M43 -46 Q39 -33 43 -21 M17 -56 Q13 -45 16 -36 M54 -34 Q50 -24 52 -14", KZ.d, 5) + pfote(-26, -5) + pfote(-6, -5) + kopf(-20, -37);
    else if (pose === "rolle") h = e(0, -21, 52, 23, KZ.k) + l("M4 -43 Q0 -34 4 -26 M20 -41 Q16 -32 20 -24 M34 -36 Q30 -28 33 -20 M-12 -43 Q-15 -36 -12 -30", KZ.d, 5) + g(l("M46 -14 C30 4 -8 4 -24 -4", KZ.k, 12) + l("M-14 -1 C-18 -2 -21 -3 -24 -4", KZ.d, 12) + l("M22 -2 L24 -9 M6 0 L7 -7", KZ.d, 4), "", o.klSchwanz) + kopf(-30, -21, -10);
    else if (pose === "sitz") h = g(l("M34 -8 C66 -6 62 -40 50 -44", KZ.k, 11) + l("M53 -42 C52 -44 51 -44 50 -44", KZ.d, 11), "", o.klSchwanz) + p("M-47 0 C-62 -36 -30 -68 0 -68 C30 -68 62 -36 47 0 Z", KZ.k) + e(0, -24, 28, 25, KZ.hell) + l("M-47 -30 L-34 -28 M-48 -17 L-35 -16 M47 -30 L34 -28 M48 -17 L35 -16", KZ.d, 5) + pfote(-14, -3) + pfote(14, -3) + kopf(0, -72);
    else if (pose === "kopf") h = kopf(0, -16) + (o.ohnePfoten ? "" : e(-18, 2, 9, 7, KZ.hell) + e(18, 2, 9, 7, KZ.hell));
    else if (pose === "lang") h = g(l("M54 -10 C80 -8 86 -22 92 -14", KZ.k, 10) + l("M90 -15 L92 -14", KZ.d, 10), "", o.klSchwanz) + e(4, -19, 56, 20, KZ.k) + e(6, -25, 40, 12, KZ.hell) + l("M40 -34 Q42 -44 34 -48 M22 -38 Q22 -50 14 -52", KZ.k, 11) + e(33, -49, 7, 6, KZ.hell) + e(13, -53, 7, 6, KZ.hell) + l("M-14 -4 L-10 -12 M4 0 L6 -9 M22 0 L22 -9", KZ.d, 5) + kopf(-50, -20, -16);
    return '<g class="katze">' + setze((o.hinten || "") + h + (o.vorne || ""), o, 0, 0) + "</g>";
  };
  F.schnurr = function (x, y, s, kl) { return setze(F.t(0, 0, "r", 17, "#8b919d") + F.t(13, -10, "r", 21, "#8b919d") + F.t(29, -22, "r", 26, "#8b919d"), { x: x, y: y, s: s || 1, kl: kl }, 0, 0); };      // schnurrt
  F.mit = F.mit || mit;

  // ---------- Draußen: Weinberge, Klapotetz, Herrenhaus ----------
  F.weinberg = function (x, y, rx, ry, f, d) {                  // Hügel mit Rebzeilen
    var id = F.id("w"), h = "", i; for (i = -7; i <= 7; i++) h += l("M" + n(x + i * rx * 0.05) + " " + n(y - ry) + " Q" + n(x + i * rx * 0.12) + " " + n(y - ry * 0.5) + " " + n(x + i * rx * 0.2) + " " + n(y + 6), d || "#6fae4e", 4.6, 'stroke-dasharray="3 6.5"');
    return e(x, y, rx, ry, f || "#b5dd84") + '<clipPath id="' + id + '">' + e(x, y, rx, ry, "#000") + '</clipPath><g clip-path="url(#' + id + ')">' + h + "</g>";
  };
  F.reben = function (x, y, b) { var h = "", i, z = Math.round(b / 46); for (i = 0; i <= z; i++) h += l("M" + (x + i * b / z) + " " + y + " v-46", "#8d6a44", 4.5); h += l("M" + x + " " + (y - 38) + " h" + b + " M" + x + " " + (y - 22) + " h" + b, "#b7a78c", 1.8); for (i = 0; i < z * 2; i++) { var X = x + 12 + i * b / z / 2; h += k(X, y - 34 - (i % 2) * 5, 11, i % 3 ? "#7dbb55" : "#6aa845") + k(X + 9, y - 25, 9, "#8cc862"); if (i % 2) h += F.traube(X + 2, y - 26, 0.5); } return h; };
  F.traube = function (x, y, s, f) { f = f || "#6d4bb0"; return setze([[-8, 0], [0, 0], [8, 0], [-4, 8], [4, 8], [0, 16]].map(function (q) { return k(q[0], q[1], 5.6, f) + k(q[0] - 1.6, q[1] - 1.8, 1.5, "rgba(255,255,255,.6)"); }).join("") + l("M0 -5 V-11", "#6b8a3a", 2.6), { x: x, y: y, s: s || 1 }, 0, 0); };
  // Klapotetz: Windrad mit acht Flügeln, dahinter klopfen die Klöppel aufs Brett, hinten steckt der Birkenbusch. (x, y) = Fuß der Stange; klRad, klKloeppel: Bewegungen
  F.klapotetz = function (o) {
    var rad = "", i, h = "";
    for (i = 0; i < 8; i++) rad += g(p("M-3 -8 L-8.5 -50 H8.5 L3 -8 Z", i % 2 ? "#d9a566" : "#c98f4e", rand("#8d5a2e", 1.8)), "rotate(" + i * 45 + ")");
    rad = g(k(0, 0, 52, "rgba(0,0,0,0)") + rad + k(0, 0, 9, "#8d5a2e") + k(0, 0, 3.6, "#d9a566"), "", o.klRad);
    h += l("M0 0 V-" + (o.hoch || 150), "#a9774a", 9) + l("M-13 0 L0 -26 L13 0", "#8d5a2e", 5);
    h += g(l("M10 0 H66", "#8d5a2e", 6) + r(18, 9, 42, 6.5, 2, "#c98f4e", rand("#8d5a2e", 1.6)) + g([26, 39, 52].map(function (x) { return l("M" + x + " 0 V6", "#8d5a2e", 3.4) + k(x, 6.5, 4.4, "#7a4a24"); }).join(""), "", o.klKloeppel) + l("M64 0 L98 -20 M64 0 L103 -8 M64 0 L103 5 M64 0 L95 15", "#8a7a55", 2.6) + [[96, -20], [104, -8], [103, 6], [95, 15], [88, -12], [90, 4]].map(function (q) { return e(q[0], q[1], 9, 6, "#7dbb55"); }).join(""), "translate(0 -" + (o.hoch || 150) + ")") + g(rad, "translate(0 -" + (o.hoch || 150) + ")");
    return setze(h, o, 0, 0);
  };
  function fenster(x, y, b, h, laden) { return (laden === false ? "" : r(x - b * 0.95, y, b * 0.42, h, 1, "#4f8a5b") + r(x + b * 0.53, y, b * 0.42, h, 1, "#4f8a5b") + l("M" + n(x - b * 0.88) + " " + n(y + h * 0.3) + " h" + n(b * 0.28) + " M" + n(x - b * 0.88) + " " + n(y + h * 0.6) + " h" + n(b * 0.28) + " M" + n(x + b * 0.6) + " " + n(y + h * 0.3) + " h" + n(b * 0.28) + " M" + n(x + b * 0.6) + " " + n(y + h * 0.6) + " h" + n(b * 0.28), "#3d7049", 1.4)) + r(x - b / 2, y, b, h, 1.5, "#bfe3f5", rand("#fff", 2.6)) + l("M" + x + " " + y + " v" + h + " M" + (x - b / 2) + " " + n(y + h * 0.42) + " h" + b, "#fff", 1.7); }
  F.herrenhaus = function (x, y, s, o) {                        // (x, y) = Mitte unten; zwei Stockwerke, 280 breit
    o = o || {}; var h = "", i;
    h += r(-96, -172, 15, 34, 2, "#b98a6a") + r(-99, -175, 21, 6, 2, "#8f6448") + r(78, -172, 15, 34, 2, "#b98a6a") + r(75, -175, 21, 6, 2, "#8f6448");
    h += p("M-150 -100 L-112 -158 H112 L150 -100 Z", "#b9583f") + l("M-122 -143 H122 M-132 -128 H132 M-142 -113 H142", "#a34a34", 3, 'stroke-dasharray="8 5"');
    for (i = -1; i <= 1; i++) h += p("M" + (i * 72 - 17) + " -112 V-128 L" + i * 72 + " -143 L" + (i * 72 + 17) + " -128 V-112 Z", "#f7e3b0") + p("M" + (i * 72 - 22) + " -124 L" + i * 72 + " -147 L" + (i * 72 + 22) + " -124 L" + i * 72 + " -138 Z", "#93402c") + r(i * 72 - 6, -127, 12, 13, 1, "#bfe3f5", rand("#fff", 2));
    h += r(-140, -102, 280, 102, 2, "#f6dd9f") + r(-144, -104, 288, 7, 2, "#fff6dc") + r(-140, -54, 280, 4.5, 0, "#fff6dc") + r(-140, -9, 280, 9, 0, "#cdb98d");
    for (i = 0; i < 6; i++) h += r(-140, -98 + i * 15, i % 2 ? 9 : 13, 9, 1, "#fff6dc") + r(140 - (i % 2 ? 9 : 13), -98 + i * 15, i % 2 ? 9 : 13, 9, 1, "#fff6dc");
    [-112, -75, -38, 0, 38, 75, 112].forEach(function (X) { h += fenster(X, -92, 15, 28); if (X) h += fenster(X, -43, 15, 28); });
    h += p("M-19 0 V-32 Q0 -52 19 -32 V0 Z", "#fff6dc") + p("M-14 0 V-30 Q0 -45 14 -30 V0 Z", "#7a4a2c") + l("M0 -38 V0", "#5d361e", 1.8) + k(4, -17, 1.8, "#ffcf3d") + r(-26, -3, 52, 5, 1.5, "#d8c9a4") + r(-31, 1, 62, 5, 1.5, "#c7b78f");
    h += [[-140, -14], [-134, -26], [-140, -38], [-131, -46], [-138, -58], [-128, -66], [-136, -76], [-125, -84], [-116, -98], [-128, -98], [-104, -101], [-122, -54], [-128, -12]].map(function (q, j) { return k(q[0], q[1], 8 - (j % 3), ["#7dbb55", "#c8553d", "#6aa845", "#e0884a"][j % 4]); }).join("");
    return setze(h, { x: x, y: y, s: s || 1 }, 0, 0);
  };
  F.kuerbis = function (x, y, s, f) { f = f || "#ff9f43"; return setze(e(0, -18, 33, 20, f) + e(-15, -18, 15, 19, "#f5882b") + e(15, -18, 15, 19, "#f5882b") + e(0, -18, 12, 20, "#ffb45e") + l("M0 -37 Q-1 -46 7 -49", "#6b8a3a", 6.5), { x: x, y: y, s: s || 1 }, 0, 0); };
  F.vogel = function (x, y, s, f) { return setze(e(0, 0, 11, 7.5, f || "#5b6478") + k(9, -6, 6, f || "#5b6478") + p("M14 -7 L22 -5 L14 -3 Z", "#ffb02e") + k(10.5, -7, 1.6, "#fff") + p("M-4 -3 Q-14 -22 -20 -16 Q-14 -6 2 2 Z", "#444c5e") + p("M-10 0 L-22 4 L-10 5 Z", "#444c5e"), { x: x, y: y, s: s || 1 }, 0, 0); };

  // ---------- Drinnen: Kunst ----------
  // Rahmen aus Gold: linke obere Ecke x, y; inhalt ist 100 x 80 gezeichnet und wird eingepasst
  F.rahmen = function (x, y, b, h, inhalt, o) {
    o = o || {}; var id = F.id("r"), R = o.rand || 9, f = o.f || "#e0b040", d = o.d || "#a97c1f", q = "", i;
    for (i = 0; i < 4; i++) q += k(i % 2 ? x + b + R * 0.2 : x - R * 0.2, i < 2 ? y - R * 0.2 : y + h + R * 0.2, R * 0.72, f, rand(d, 1.6)) + k(i % 2 ? x + b + R * 0.2 : x - R * 0.2, i < 2 ? y - R * 0.2 : y + h + R * 0.2, R * 0.28, "#fff2b8");
    return r(x - R, y - R, b + 2 * R, h + 2 * R, 5, f, rand(d, 2)) + r(x - R * 0.45, y - R * 0.45, b + R * 0.9, h + R * 0.9, 3, "none", rand("#fff2b8", 1.8)) + '<clipPath id="' + id + '">' + r(x, y, b, h, 1, "#000") + '</clipPath><g clip-path="url(#' + id + ')">' + r(x, y, b, h, 0, "#efe3c6") + g(inhalt, "translate(" + n(x) + " " + n(y) + ") scale(" + (b / 100).toFixed(3) + " " + (h / 80).toFixed(3) + ")") + "</g>" + r(x, y, b, h, 1, "none", rand(d, 1.6)) + q;
  };
  F.gemaelde = {
    berg: function () { return r(0, 0, 100, 80, 0, "#cfe9f7") + p("M0 58 L26 18 L44 44 L62 10 L100 56 V80 H0 Z", "#8fa3bd") + p("M26 18 L35 31 L27 34 L20 28 Z M62 10 L73 25 L63 30 L54 24 Z", "#fff") + r(0, 54, 100, 26, 0, "#5fae6a") + e(56, 68, 30, 8, "#7fcdf0") + p("M10 80 V60 L16 48 L22 60 V80 Z", "#3f7d55"); },
    kuh: function () { return r(0, 0, 100, 80, 0, "#d8efc4") + r(0, 50, 100, 30, 0, "#9ed072") + r(24, 32, 46, 24, 9, "#fff") + e(38, 40, 9, 7, "#8d5a3a") + e(58, 48, 8, 6, "#8d5a3a") + l("M30 56 V70 M40 56 V70 M56 56 V70 M64 56 V70", "#fff", 5) + e(76, 32, 11, 9, "#8d5a3a") + e(79, 37, 8, 5, "#f6c1b8") + k(73, 29, 2, T) + k(80, 29, 2, T) + l("M68 25 L64 19 M83 25 L87 19", "#f3dfc0", 3.4) + l("M24 38 Q14 40 16 54", "#fff", 3); },
    schiff: function () { return r(0, 0, 100, 80, 0, "#ffdca6") + k(74, 26, 11, "#ff8f5e") + r(0, 50, 100, 30, 0, "#4f93b8") + p("M26 50 H72 L64 62 H34 Z", "#8d5a2e") + l("M48 50 V14", "#5d361e", 3) + p("M50 16 Q70 26 66 44 H50 Z", "#fff") + p("M46 20 Q32 30 34 44 H46 Z", "#f3e6cc") + l("M8 66 q6 -4 12 0 t12 0 M60 72 q6 -4 12 0 t12 0", "#9fd0ea", 2.6); },
    // Bildnisse: die Augen (Klasse kl) schauen beim Antippen herum
    herr: function (kl) { return r(0, 0, 100, 80, 0, "#6d4f3f") + p("M18 80 Q22 60 50 58 Q78 60 82 80 Z", "#2f3a4a") + p("M40 60 L50 74 L60 60 Z", "#fff") + e(50, 36, 18, 21, "#f3cda8") + p("M31 34 Q30 12 50 12 Q70 12 69 34 Q64 22 50 22 Q36 22 31 34 Z", "#4a3a2e") + e(43, 34, 5, 4.4, "#fff") + e(57, 34, 5, 4.4, "#fff") + g(k(43, 34, 2.4, T) + k(57, 34, 2.4, T), "", kl) + p("M50 45 Q40 40 32 48 Q42 52 50 47 Q58 52 68 48 Q60 40 50 45 Z", "#4a3a2e"); },
    dame: function (kl) { return r(0, 0, 100, 80, 0, "#5b7a6b") + e(50, 32, 27, 29, "#c8763d") + p("M16 80 Q24 58 50 58 Q76 58 84 80 Z", "#b03a55") + e(50, 60, 13, 7, "#f7d3b4") + e(50, 37, 17, 20, "#f7d3b4") + p("M33 32 Q36 14 50 15 Q64 14 67 32 Q58 24 50 24 Q42 24 33 32 Z", "#c8763d") + e(43, 36, 5, 4.4, "#fff") + e(57, 36, 5, 4.4, "#fff") + g(k(43, 36, 2.4, T) + k(57, 36, 2.4, T), "", kl) + l("M43 47 Q50 52 57 47", "#b03a55", 3) + k(33, 48, 2.6, "#fff2b8") + k(67, 48, 2.6, "#fff2b8"); },
    bub: function () { return r(0, 0, 100, 80, 0, "#ffe9b8") + k(50, 44, 25, "#ff8fa6") + k(42, 40, 3.4, T) + k(58, 40, 3.4, T) + l("M38 50 Q50 62 62 50", T, 3.4) + l("M30 72 L20 80 M70 72 L80 80 M50 19 V8 M40 21 L34 11 M60 21 L66 11", "#3b83c6", 4); }
  };
  F.engel = function (x, y, s, o) {                             // vergoldeter Holzengel, sitzt auf (x, y)
    o = o || {}; var gold = "#eebf4d", d = "#bf8d26", hell = "#ffe08a";
    var fl = p("M0 0 C16 -26 42 -30 50 -16 C46 -12 48 -6 44 -2 C40 2 38 6 32 6 C22 12 8 10 0 0 Z", hell, rand(d, 2)) + l("M10 -2 Q24 -14 40 -14 M14 3 Q26 -4 38 -4", d, 2);
    return setze((o.ohneFluegel ? "" : g(fl, "translate(-8 -44) scale(-1 1)")) + g(fl, "translate(8 -44)") + e(-13, -8, 9, 14, gold, 'transform="rotate(26 -13 -8)"') + e(13, -8, 9, 14, gold, 'transform="rotate(-26 13 -8)"') + e(0, -28, 17, 21, gold) + p("M-20 -18 Q0 -8 20 -18 Q22 -4 12 -4 Q0 2 -12 -4 Q-22 -4 -20 -18 Z", "#fff3cf", rand(d, 1.8)) + l(o.arme || "M-13 -36 Q-26 -30 -14 -22 M13 -36 Q26 -30 14 -22", gold, 9) + k(0, -60, 17, gold) + [[-13, -70], [-5, -76], [5, -76], [13, -70], [-17, -62], [17, -62]].map(function (q) { return k(q[0], q[1], 6, d); }).join("") + l("M-9 -60 Q-6 -64 -3 -60 M3 -60 Q6 -64 9 -60", T, 2.4) + l("M-4 -52 Q0 -48 4 -52", T, 2.4) + e(-10, -54, 3.6, 2.4, "#ff9b7a", 'opacity=".7"') + e(10, -54, 3.6, 2.4, "#ff9b7a", 'opacity=".7"') + (o.vorne || ""), { x: x, y: y, s: s || 1, kl: o.kl, spiegel: o.spiegel }, 0, 0);
  };
  F.vase = function (x, y, s, art, f, kl) {                      // steht auf (x, y)
    f = f || "#6ab2f2"; var h = art === "schlank" ? p("M-12 -92 Q-6 -70 -8 -58 C-30 -44 -26 -8 -14 0 H14 C26 -8 30 -44 8 -58 Q6 -70 12 -92 Z", f) + e(0, -92, 12, 3.6, "#2b3f63") : art === "dick" ? p("M-20 -70 Q-14 -60 -18 -54 C-46 -40 -40 -6 -20 0 H20 C40 -6 46 -40 18 -54 Q14 -60 20 -70 Z", f) + e(0, -70, 20, 5, "#2b3f63") + l("M-20 -52 C-44 -58 -42 -28 -31 -26 M20 -52 C44 -58 42 -28 31 -26", f, 6) : p("M-15 -54 C-34 -40 -24 -8 -12 0 H12 C24 -8 34 -40 15 -54 Z", f) + e(0, -54, 15, 4, "#2b3f63");
    var y0 = art === "schlank" ? -32 : -28;
    return setze(h + l("M-19 " + (y0 - 8) + " Q0 " + (y0 - 2) + " 19 " + (y0 - 8), "#fff", 3) + [[-9, 3], [0, 6], [9, 3]].map(function (q) { return k(q[0], y0 + q[1], 3.6, "#fff"); }).join("") + l("M-17 " + (y0 + 15) + " Q0 " + (y0 + 20) + " 17 " + (y0 + 15), "#fff", 3), { x: x, y: y, s: s || 1, kl: kl }, 0, 0);
  };
  F.saeule = function (x, y, b, h, f) { return r(x - b / 2 - 5, y - h, b + 10, 9, 2.5, f || "#efe6d6", rand("#c9bda6", 1.6)) + r(x - b / 2, y - h + 9, b, h - 18, 0, f || "#f7f0e2") + l("M" + (x - b / 4) + " " + (y - h + 13) + " v" + (h - 26) + " M" + (x + b / 4) + " " + (y - h + 13) + " v" + (h - 26), "#d8ccb4", 3) + r(x - b / 2 - 6, y - 9, b + 12, 9, 2.5, f || "#efe6d6", rand("#c9bda6", 1.6)); };
  // Sockel mit Schild: Oberkante bei y - h
  F.sockel = function (x, y, b, h, text) { return r(x - b / 2, y - h + 8, b, h - 14, 2, "#f3ecdf") + r(x - b / 2 + b * 0.72, y - h + 8, b * 0.28, h - 14, 2, "#e2d8c4") + r(x - b / 2 - 7, y - h, b + 14, 10, 3, "#fffaf0", rand("#cdbfa4", 1.8)) + r(x - b / 2 - 7, y - 9, b + 14, 9, 3, "#fffaf0", rand("#cdbfa4", 1.8)) + (text ? r(x - b * 0.36, y - h * 0.62, b * 0.72, Math.min(22, h * 0.36), 3, "#e0b040", rand("#a97c1f", 1.8)) + F.t(x, y - h * 0.62 + Math.min(22, h * 0.36) * 0.74, text, Math.min(16, h * 0.27), "#4a3410") : ""); };
  F.standuhr = function (x, y, s, kl) { return setze(p("M-26 -150 Q0 -178 26 -150 Z", "#7a4a2c") + r(-26, -152, 52, 50, 4, "#8d5a36") + k(0, -127, 19, "#fff8e6", rand("#e0b040", 3.6)) + l("M0 -127 V-139 M0 -127 L9 -122", T, 3) + r(-19, -104, 38, 78, 2, "#8d5a36") + r(-13, -98, 26, 64, 2, "#4a2d1a") + g(l("M0 -98 V-52", "#e0b040", 3) + k(0, -48, 8, "#ffcf3d", rand("#a97c1f", 1.6)), "", kl).replace("<g", '<g style="transform-box:view-box;transform-origin:0px -98px"') + r(-26, -28, 52, 28, 3, "#7a4a2c"), { x: x, y: y, s: s || 1 }, 0, 0); };
  // Bemalter Bauernkasten
  F.bauernkasten = function (x, y, s) { var bl = function (a, b) { return [0, 72, 144, 216, 288].map(function (w) { return k(a + 6 * Math.cos(w * Math.PI / 180), b + 6 * Math.sin(w * Math.PI / 180), 4.6, "#f0605a"); }).join("") + k(a, b, 3.8, "#ffcf3d") + l("M" + a + " " + (b + 9) + " v16", "#7dbb55", 3) + e(a - 6, b + 17, 5, 3, "#7dbb55") + e(a + 6, b + 20, 5, 3, "#7dbb55"); };
    return setze(r(-54, -138, 108, 134, 4, "#3f7f86") + r(-60, -146, 120, 13, 4, "#2f636a") + r(-58, -8, 116, 8, 3, "#2f636a") + r(-46, -122, 42, 110, 3, "#f2e2b6", rand("#c8553d", 2.4)) + r(4, -122, 42, 110, 3, "#f2e2b6", rand("#c8553d", 2.4)) + bl(-25, -104) + bl(25, -104) + bl(-25, -56) + bl(25, -56) + k(-8, -66, 2.4, "#4a3410") + k(8, -66, 2.4, "#4a3410") + F.t(0, -135.5, "1788", 10, "#f2e2b6"), { x: x, y: y, s: s || 1 }, 0, 0); };
  F.ohrensessel = function (x, y, s, f, d) { f = f || "#c8553d"; d = d || "#a8432e"; return setze(p("M-46 -30 C-60 -96 -40 -118 0 -118 C40 -118 60 -96 46 -30 Z", d) + p("M-36 -34 C-46 -92 -30 -106 0 -106 C30 -106 46 -92 36 -34 Z", f) + [[-14, -84], [14, -84], [0, -66]].map(function (q) { return k(q[0], q[1], 2.6, d); }).join("") + r(-42, -46, 84, 22, 9, f) + r(-62, -58, 24, 50, 11, f) + r(38, -58, 24, 50, 11, f) + r(-44, -28, 88, 20, 5, d) + r(-52, -9, 9, 11, 2, "#5d361e") + r(43, -9, 9, 11, 2, "#5d361e"), { x: x, y: y, s: s || 1 }, 0, 0); };
  F.salon = function (boden, wand, streif) {                    // Zimmer: gestreifte Tapete, Vertäfelung, Parkett
    var h = r(0, 0, 400, 320, 0, wand || "#dfe9d2"), i; for (i = 0; i < 14; i++) h += r(i * 30 + 6, 0, 13, 320, 0, streif || "#d2dfc2");
    h += r(0, boden - 34, 400, 36, 0, "#f4ead3") + r(0, boden - 37, 400, 5, 0, "#d9c79f") + r(0, boden - 3, 400, 6, 0, "#c9b389"); h += r(0, boden, 400, 320 - boden, 0, "#d79f63");
    for (i = 0; i < 9; i++) h += l("M" + (i * 58 - 60) + " 320 L" + (i * 42 + 34) + " " + boden, "#c58a4e", 2.4); return h + l("M0 " + (boden + 26) + " H400 M0 " + (boden + 62) + " H400", "#c58a4e", 2);
  };

  // ---------- Scheibtruhe und Werkstatt ----------
  // Scheibtruhe, fährt nach links: (x, y) = Rad am Boden; die Holme enden rechts bei (150, -62)
  F.scheibtruhe = function (o, drin) { return setze(l("M4 -20 L150 -62", "#a9774a", 7) + (drin || "") + p("M-6 -76 H112 L92 -26 H18 Z", "#4f9a6b", rand("#34704b", 3)) + p("M-6 -76 H112 L109 -68 H-3 Z", "#6fbf8a") + l("M84 -28 L94 -2 M84 -28 L76 -4", "#34704b", 6) + g(k(0, -20, 20, "#4a4f5c") + k(0, -20, 12.5, "#e9edf2") + l("M0 -32 V-8 M-12 -20 H12 M-8 -28 L8 -12 M8 -28 L-8 -12", "#9aa3b2", 2.4) + k(0, -20, 3.6, "#4a4f5c"), "", o.klRad) + l("M128 -56 L152 -63", "#2f5fa8", 10), o, 0, 0); };
  F.huette = function (x, y, s) { return setze(r(-52, -66, 104, 66, 2, "#b98050") + l("M-36 -66 V0 M-18 -66 V0 M18 -66 V0 M36 -66 V0", "#a06c40", 2.4) + p("M-64 -62 L0 -104 L64 -62 Z", "#8b5a3a") + p("M-64 -62 L0 -104 L64 -62 L58 -58 L0 -95 L-58 -58 Z", "#6f452b") + r(-16, -44, 32, 44, 2, "#7a4a2c") + r(26, -46, 18, 18, 2, "#ffe9a8", rand("#fff", 3)) + g(l("M-6 -6 L8 8", "#d9a566", 4.5) + r(-13, -13, 14, 9, 2, "#8fa3b6", 'transform="rotate(45 -6 -8)"'), "translate(0 -80)"), { x: x, y: y, s: s || 1 }, 0, 0); };
  F.werkstatt = function (boden) {
    var h = r(0, 0, 400, 320, 0, "#e6c08d"), i; for (i = 0; i < 11; i++) h += l("M" + (i * 38 + 12) + " 0 V" + boden, "#d6ab74", 2.6);
    h += r(0, boden, 400, 320 - boden, 0, "#c9a57a") + l("M0 " + boden + " H400", "#b08a5e", 4) + [[40, 20], [150, 38], [250, 24], [340, 44]].map(function (q) { return g(p("M-9 3 Q0 -9 9 3 Q0 -2 -9 3 Z", "#f3d9ae"), "translate(" + q[0] + " " + (boden + q[1]) + ") rotate(" + q[0] + ")"); }).join("");
    return h;
  };
  // Werkzeug an der Wand: linke obere Ecke
  F.werkzeugwand = function (x, y) { return r(x, y, 128, 62, 4, "#b98050", rand("#8d5a36", 3)) + g(l("M0 0 V34", "#d9a566", 5.5) + r(-12, -6, 24, 12, 2.5, "#8fa3b6"), "translate(" + (x + 20) + " " + (y + 16) + ")") + g(p("M-5 -4 L34 4 L34 12 L-5 14 Z", "#c9d3de", rand("#8fa3b6", 1.6)) + p("M-5 -7 H-20 Q-24 6 -18 17 H-5 Z", "#d9664f"), "translate(" + (x + 62) + " " + (y + 18) + ")") + g(l("M-5 -12 L4 12 M5 -12 L-4 12", "#6a7486", 4.4) + l("M4 12 L8 30 M-4 12 L-8 30", "#e5484d", 5), "translate(" + (x + 112) + " " + (y + 20) + ")") + [[44, 0], [56, 1], [68, 2]].map(function (q) { return l("M" + (x + q[0]) + " " + (y + 42) + " v12", "#d9a566", 5) + l("M" + (x + q[0]) + " " + (y + 36) + " v5", ["#6ab2f2", "#ff6b6b", "#7bd17b"][q[1]], 6); }).join(""); };
  F.farbtopf = function (x, y, s, f) { return setze(r(-12, -26, 24, 26, 3, "#dfe5ec", rand("#a9b4c2", 1.8)) + e(0, -26, 12, 4, f || "#ff6b6b") + p("M-12 -26 Q-10 -12 -6 -18 Q-3 -8 1 -18 Q5 -14 7 -22 Z", f || "#ff6b6b"), { x: x, y: y, s: s || 1 }, 0, 0); };
  F.regal = function (x, y, b) { return r(x, y, b, 7, 2, "#a06c40") + l("M" + (x + 12) + " " + (y + 7) + " l0 11 M" + (x + b - 12) + " " + (y + 7) + " l0 11", "#8d5a36", 4); };
  // Werktisch: Platte oben bei y
  F.werkbank = function (x, y, b, h) { return r(x - b / 2 + 12, y + 10, 15, h - 10, 2, "#a9703a") + r(x + b / 2 - 27, y + 10, 15, h - 10, 2, "#a9703a") + r(x - b / 2 + 14, y + h * 0.6, b - 28, 9, 2, "#96602f") + r(x - b / 2, y, b, 15, 4, "#d9a566", rand("#a9703a", 2)) + l("M" + (x - b / 2 + 14) + " " + (y + 6) + " h" + b * 0.4 + " M" + (x + 6) + " " + (y + 9) + " h" + b * 0.32, "#c08a4a", 2); };

  // ---------- Jause ----------
  // Tisch aus dicken Brettern, ein Sprung ist mit einem Schwalbenschwanz aus Holz geflickt. Platte oben bei y
  F.jausentisch = function (x, y, b, h) { return p("M" + (x - b / 2 + 26) + " " + (y + 22) + " l-9 " + (h - 22) + " h18 l7 " + -(h - 22) + " Z M" + (x + b / 2 - 26) + " " + (y + 22) + " l9 " + (h - 22) + " h-18 l-7 " + -(h - 22) + " Z", "#a9703a") + p("M" + (x - b / 2 + 14) + " " + y + " H" + (x + b / 2 - 14) + " L" + (x + b / 2) + " " + (y + 20) + " H" + (x - b / 2) + " Z", "#e2b679") + r(x - b / 2, y + 19, b, 9, 3, "#c08a4a") + l("M" + (x - b / 2 + 8) + " " + (y + 11) + " H" + (x + b / 2 - 8), "#c99a5b", 1.8) + p("M" + (x + b * 0.2) + " " + (y + 5) + " h15 l-4 6 l4 6 h-15 l4 -6 Z", "#f3d9ae", rand("#8d5a36", 1.4)); };
  F.krapfen = function (x, y, s) { return setze(e(0, 0, 21, 15, "#d98a3a") + e(0, -1.5, 21, 5.4, "#f6dba4") + p("M-20 -4 C-18 -18 18 -18 20 -4 Q0 -9 -20 -4 Z", "#e39a48") + p("M-15 -9 C-10 -18 10 -18 15 -9 Q8 -7 4 -10 Q0 -6 -5 -10 Q-10 -6 -15 -9 Z", "#fff") + k(0, -11, 3, "#e5484d"), { x: x, y: y, s: s || 1 }, 0, 14); };
  F.teller = function (x, y, b) { return e(x, y, b, b * 0.22, "#dfe5ec") + e(x, y - 2, b, b * 0.2, "#fff") + e(x, y - 2, b * 0.68, b * 0.12, "#eef2f6"); };
  F.krapfenteller = function (x, y, s, zahl) { var q = [[-24, 0], [0, 0], [24, 0], [-12, -17], [12, -17], [0, -34]], h = F.teller(0, 2, 48), i; for (i = 0; i < (zahl === undefined ? 6 : zahl); i++) h += F.krapfen(q[i][0], q[i][1], 0.9); return setze(h, { x: x, y: y, s: s || 1 }, 0, 0); };
  F.hauswurst = function (x, y, s, dreh) { return setze(l("M-34 0 Q0 16 34 0", "#8f3b2a", 17) + l("M-32 -3 Q0 11 30 -3", "#b9553d", 4) + l("M-34 0 L-44 -5 M34 0 L44 -5", "#d9b98a", 3.4), { x: x, y: y, s: s || 1, dreh: dreh }, 0, 0); };
  F.kernoel = function (x, y, s) { return setze(p("M-7 -62 H7 V-48 Q18 -40 18 -26 V-4 Q18 0 14 0 H-14 Q-18 0 -18 -4 V-26 Q-18 -40 -7 -48 Z", "#24452c") + r(-9, -70, 18, 10, 3, "#e0b040") + r(-18, -31, 36, 21, 2, "#fff6dc") + F.t(0, -17, "KERNÖL", 8.6, "#24452c") + l("M-11 -42 Q-13 -36 -13 -33", "#6a9a74", 3), { x: x, y: y, s: s || 1 }, 0, 0); };
  F.glas = function (x, y, s, f) { return setze(p("M-10 -30 H10 L8 0 H-8 Z", "rgba(255,255,255,.6)", rand("#a9c6d6", 1.8)) + p("M-9.4 -21 H9.4 L8 -1 H-8 Z", f || "#8e3460"), { x: x, y: y, s: s || 1 }, 0, 0); };
  F.laube = function () {                                       // Laube mit Weinblättern über dem Tisch
    var h = l("M20 320 V26 M380 320 V26", "#a9774a", 11) + r(0, 18, 400, 12, 3, "#b98050"), i; for (i = 0; i < 15; i++) h += k(i * 29 - 4, 16 + (i % 3) * 5, 17, i % 2 ? "#7dbb55" : "#6aa845") + k(i * 29 + 10, 28 + (i % 2) * 5, 12, "#8cc862");
    return h + F.traube(62, 48, 0.9) + F.traube(146, 44, 0.8, "#9ecb4d") + F.traube(252, 46, 0.9) + F.traube(338, 48, 0.8, "#9ecb4d");
  };

  // ---------- Für Mampfi, in seinen eigenen Koordinaten ----------
  // Steirerhut mit Gamsbart
  F.steirerhut = function (dreh) { var b = "", i; for (i = -5; i <= 5; i++) b += l("M0 0 Q" + i * 2 + " -20 " + i * 6 + " -36", i % 2 ? "#6b4a30" : "#4a3222", 4.6) + l("M" + i * 5.6 + " -34 L" + i * 6.2 + " -39", "#f3e6cc", 4); return g(g(b, "translate(136 26) rotate(16)") + e(100, 50, 66, 12, "#6f7f63") + p("M60 48 C58 16 74 2 88 6 Q100 0 112 6 C126 2 142 16 140 48 Q100 58 60 48 Z", "#7f9172") + p("M60 38 Q100 50 140 38 L140 49 Q100 60 60 49 Z", "#3d6b3f") + l("M88 6 Q100 14 112 6", "#6f7f63", 3.4) + k(136, 34, 5.6, "#e0b040", rand("#a97c1f", 1.6)), dreh ? "rotate(" + dreh + " 100 50)" : ""); };
  // Mampfi aus Holz
  F.ARTEN.mampfiholz = mit(F.ARTEN.mampfi, { f: { k: "#d9a566", arm: "#c98f4e", fuss: "#a9703a", fleck: "#c08a4a", bauch: "#efcf9f", backe: "#e2b679", horn: "#8d5a2e" },
    leib: function (f) { return F.ARTEN.mampfi.leib(f) + l("M44 96 Q36 126 48 160 M58 66 Q50 74 47 84 M152 74 Q164 104 158 140 M140 60 Q148 66 152 72 M66 186 Q100 194 134 186", "#b97f42", 2.6) + l("M78 144 Q100 138 122 146 M74 160 Q100 154 126 162", "#d9b27c", 2.2); } });
})(FIGUREN);
