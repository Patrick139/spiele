// kloland.js — für „Mampfi im Klo“: Bad, Klo von vorne, die Kurve im Schnitt, Saugglocke, Schrumpf-Tröte, Duschhaube, Gaxi, die Fliege zum Suchen, die winzigen Fresser und Toast.
// Erweitert FIGUREN (figuren.js, dinge.js, weltraum.js, kosmos.js, uranusland.js, meerland.js). Spülkasten, Kanal, Kläranlage und Küche zeichnet das Buch selbst (klo.js).
// kl ist wie überall die Bewegung beim Antippen ("a-huepf||a-dreh"); wo sich mehrere Teile einzeln bewegen, steht es bei der Funktion.

(function (F) {
  "use strict";
  var e = F.e, k = F.k, r = F.r, p = F.p, l = F.l, g = F.g, n = F.n, rand = F.rand, setze = F.setze, mit = F.mit, T = F.TINTE;
  var PO = "#ffffff", POD = "#a9bfd3", POH = "#e6eff7";                                   // Porzellan wie bei der Badewanne im Meer-Buch

  // Nur der Teil von inhalt, der im Umriss d liegt. Bewegt sich inhalt, bleibt der Umriss stehen
  F.ausschnitt = function (d, inhalt) { var id = F.id("k"); return '<clipPath id="' + id + '">' + p(d, "#000") + '</clipPath><g clip-path="url(#' + id + ')">' + inhalt + "</g>"; };
  // Wie F.nur (in Ruhe unsichtbar), aber mit eigener Dauer für jedes Antippen: "a-da d4|a-da d3|a-da d1"
  F.da = function (inhalt, takt) { return g(inhalt, "", takt).replace("<g", '<g opacity="0"'); };
  // Gedankenblase mit Rand, damit man sie auch vor hellem Hintergrund sieht (sonst wie F.gedanke)
  F.denkt = function (x, y, b, h, zx, zy, inhalt) { return F.gedanke(x, y, b + 9, h + 9, zx, zy).replace(/#fff/g, "#9fc0d6") + F.gedanke(x, y, b, h, zx, zy, inhalt); };
  // Dreht sich um den Punkt (x, y) im Bild statt um die eigene Mitte
  F.angel = function (inhalt, x, y, takt) { return g(inhalt, "", takt).replace("<g", '<g style="transform-box:view-box;transform-origin:' + x + "px " + y + 'px"'); };
  // Wird mit der Tröte kleiner oder größer (a-klein1, a-klein2, a-gross): s1 so viel größer ist jemand am Anfang, s2 auf halbem Weg; (dx, dy) so weit weg steht er dann
  F.schrumpft = function (inhalt, dx, dy, s1, s2, takt) { return F.ziel(inhalt, dx, dy, takt).replace('px"', "px;--s1:" + s1 + ";--s2:" + s2 + '"'); };

  // ---------- Bad ----------
  // Fliesenwand bis zur Linie y, darunter der Boden
  F.bad = function (y, hinten) {
    var h = F.grund("#cdeef2", "#e4f7f9"), i;
    for (i = 0; i <= 9; i++) h += l("M" + (i * 46 - 8) + " -12 V" + y, "#b5e0e7", 2.4);
    for (i = 0; y - i * 46 > 0; i++) h += l("M-12 " + (y - i * 46) + " H412", "#b5e0e7", 2.4);
    h += r(-12, y - 58, 424, 12, 0, "#7fcbd8"); for (i = 0; i < 18; i++) h += k(i * 23 + 8, y - 52, 3, "#e4f7f9");
    h += (hinten || "") + r(-12, y, 424, 332 - y, 0, "#f3d8ab") + r(-12, y, 424, 7, 0, "#d9b77f");
    for (i = -3; i <= 11; i++) h += l("M" + (200 + (i - 4) * 46) + " " + (y + 7) + " L" + (200 + (i - 4) * 92) + " 320", "#e3c18c", 2.4);
    h += l("M-12 " + n(y + (320 - y) * 0.42) + " H412", "#e3c18c", 2.4);
    return h;
  };
  // Klo von vorne: Mitte unten (x, y), rund 130 breit und 190 hoch. o: voll (Wasser bis zum Rand), deckel (false: keiner), wer (sitzt drauf, Nullpunkt: Mitte der Brille), druckt (Knopf gedrückt), kl
  F.klo = function (x, y, s, o) {
    o = o || {};
    var h = e(0, 2, 58, 7, "rgba(60,40,20,.16)") + r(-54, -186, 108, 76, 10, PO, rand(POD, 3)) + r(-46, -176, 20, 56, 8, POH) + r(-60, -196, 120, 16, 7, PO, rand(POD, 3)) + r(-15, o.druckt ? -199 : -204, 30, 9, 4, "#8fa3b6");
    if (o.deckel !== false) h += p("M-47 -72 C-56 -130 -42 -158 0 -158 C42 -158 56 -130 47 -72 Z", "#f6fafd", rand(POD, 3)) + p("M-37 -80 C-43 -126 -32 -147 0 -147 C32 -147 43 -126 37 -80 Z", POH);
    h += p("M-62 -70 C-60 -34 -46 -20 -36 -12 H36 C46 -20 60 -34 62 -70 Z", PO, rand(POD, 3)) + p("M-54 -58 C-50 -36 -42 -26 -34 -18 H-16 C-28 -30 -34 -42 -36 -58 Z", POH) + r(-42, -14, 84, 15, 7, PO, rand(POD, 3));
    h += e(0, -71, 67, 20, PO, rand(POD, 3)) + e(0, -71, 49, 12.5, o.voll ? "#6fcbed" : "#bcd3e2", rand(POD, 2.4)) + (o.voll ? l("M-32 -72 q8 -4 16 0 t16 0 t16 0 t14 0", "#e9fbff", 3) : e(0, -67, 34, 6.5, "#6fcbed"));
    return setze(h + (o.wer || ""), { x: x, y: y, s: s || 1, kl: o.kl }, 0, 0);
  };
  F.klorolle = function (x, y, s) { return setze(r(-20, -8, 40, 5, 2.5, "#8fa3b6") + r(-17, 0, 34, 30, 6, "#fff", rand("#c9d7e6", 2.4)) + p("M5 26 V58 q4 5 8 0 q3 -4 4 0 V16 Z", "#fff", rand("#c9d7e6", 2.4)) + l("M6 40 h11", "#c9d7e6", 1.8, 'stroke-dasharray="2 4"') + e(-17, 15, 4.5, 15, "#e6eff7", rand("#c9d7e6", 2)) + e(-17, 15, 1.8, 6, "#c08c4f"), { x: x, y: y, s: s || 1 }, 0, 0); };
  F.badezimmertuch = function (x, y, s, f, d) { return setze(l("M-34 0 H34", "#8fa3b6", 5) + p("M-26 -2 H26 V66 H-26 Z", f || "#ffb3a7") + r(-26, 46, 52, 7, 0, d || "#ff8f7f") + r(-26, 56, 52, 4, 0, d || "#ff8f7f") + r(-26, -3, 52, 8, 3, d || "#ff8f7f"), { x: x, y: y, s: s || 1 }, 0, 0); };
  // Pfütze mit Glanz: Mitte (x, y), Breite b
  F.lacke = function (x, y, b, f) { return p("M" + n(x - b / 2) + " " + y + " C" + n(x - b * 0.52) + " " + n(y - b * 0.09) + " " + n(x - b * 0.2) + " " + n(y - b * 0.07) + " " + n(x - b * 0.08) + " " + n(y - b * 0.1) + " C" + n(x + b * 0.12) + " " + n(y - b * 0.14) + " " + n(x + b * 0.5) + " " + n(y - b * 0.1) + " " + n(x + b * 0.5) + " " + y + " C" + n(x + b * 0.54) + " " + n(y + b * 0.1) + " " + n(x + b * 0.2) + " " + n(y + b * 0.08) + " " + n(x + b * 0.06) + " " + n(y + b * 0.11) + " C" + n(x - b * 0.14) + " " + n(y + b * 0.13) + " " + n(x - b * 0.5) + " " + n(y + b * 0.1) + " " + n(x - b / 2) + " " + y + " Z", f || "#7fd0ee") + l("M" + n(x - b * 0.3) + " " + n(y - b * 0.01) + " q" + n(b * 0.1) + " " + n(-b * 0.04) + " " + n(b * 0.2) + " 0", "#e9fbff", 3); };

  // ---------- Werkzeug ----------
  // Saugglocke: Griff oben bei (x, y), die Glocke hängt nach unten
  F.saugglocke = function (x, y, w, s) { return setze(l("M0 0 V72", "#c58b52", 10) + l("M-2 3 V68", "#e2b679", 3) + p("M-25 104 C-28 80 -14 72 0 72 C14 72 28 80 25 104 Q0 113 -25 104 Z", "#e5484d", rand("#b8343a", 2.5)) + e(0, 104, 25, 6.5, "#b8343a") + l("M-15 96 C-16 86 -10 80 -4 79", "#ff8f8f", 4), { x: x, y: y, s: s || 1, dreh: w }, 0, 0); };
  // Schrumpf-Tröte: Mundstück bei (x, y), der Trichter zeigt nach rechts
  F.troete = function (x, y, w, s, kl) { return setze(l("M2 0 H34", "#5b8def", 11) + p("M30 -7 C52 -8 64 -14 78 -27 V27 C64 14 52 8 30 7 Z", "#ffcf3d", rand("#d9a41e", 2.6)) + e(79, 0, 8.5, 28, "#f3b73c", rand("#d9a41e", 2.6)) + e(80, 0, 4.6, 18, "#8a5a12") + r(-5, -7, 9, 14, 3.5, "#e5484d") + k(18, -6, 4.2, "#e5484d") + k(28, -6, 4.2, "#7bd17b") + F.stern(53, 0, 6.5, 2.8, 5, "#fff"), { x: x, y: y, s: s || 1, dreh: w, kl: kl }, 0, 0); };
  F.schallwellen = function (x, y, w, s, farbe) { return setze(l("M4 -14 Q14 0 4 14 M18 -23 Q34 0 18 23 M33 -32 Q55 0 33 32", farbe || "#ff8f3d", 5.5), { x: x, y: y, s: s || 1, dreh: w }, 0, 0); };
  // Duschhaube für Mampfi (kopf, eigene Koordinaten); die Hörner schauen durch
  F.duschhaube = function (f, d) {
    f = f || "#ff9ec4"; d = d || "#f07fb0"; var i, h = p("M42 66 C22 14 66 -10 100 -10 C134 -10 178 14 158 66 Q100 42 42 66 Z", f, rand(d, 2.6)) + p("M54 54 C42 22 66 4 88 0 C70 12 62 30 66 50 Z", "#ffc9de");
    [[80, 18], [112, 8], [134, 30], [102, 34], [144, 54], [74, 42]].forEach(function (q) { h += k(q[0], q[1], 5.5, "#fff"); });
    for (i = 0; i <= 10; i++) { var t = i / 10, a = 1 - t; h += k(a * a * 40 + 2 * a * t * 100 + t * t * 160, a * a * 69 + 2 * a * t * 43 + t * t * 69, 8.5, "#fff", rand(d, 2.2)); }
    return h;
  };
  // Klobürste, steht auf dem Stiel: unten (x, y), Stiel lang; im Kanal ist sie der Mast
  F.klobuerste = function (x, y, lang) { return l("M" + x + " " + y + " V" + (y - lang), "#8fa3b6", 7) + setze(r(-13, -38, 26, 38, 12, "#fff", rand("#a9bfd3", 2.4)) + l("M-13 -30 h-5 M-13 -20 h-6 M-13 -10 h-5 M13 -30 h5 M13 -20 h6 M13 -10 h5", "#a9bfd3", 3), { x: x, y: y - lang + 4 }, 0, 0); };

  // ---------- Gaxi ----------
  // Hüpft bei Stampfi heraus und kennt den Weg. Schal aus Klopapier, drei Maiskörner als Knöpfe (Stampfi hat auf Seite 3 Mais gegessen). Angaben wie bei jedem Monster
  var GX = { k: "#9c6438", d: "#7b4a27", h: "#bd8352" };
  F.ARTEN.gaxi = { f: { k: GX.k, arm: GX.d, fuss: GX.d, fleck: GX.d, bauch: GX.h, backe: GX.h, horn: GX.d },
    auge: { xl: 77, xr: 123, y: 104, r: 18.5 }, mund: [100, 134, 0.9], backe: [52, 148, 130], sl: [42, 146], sr: [158, 146], al: [16, 170], ar: [184, 170], dick: 17, fuss: [84, 116, 196, 1, 1],
    hinten: function () { return ""; },
    leib: function () {
      return p("M14 170 C8 138 50 128 100 128 C150 128 192 138 186 170 C184 192 152 198 100 198 C48 198 16 192 14 170 Z", GX.k, rand(GX.d, 3)) + p("M26 166 C24 148 48 142 70 141 C50 152 44 166 52 184 C38 182 28 176 26 166 Z", GX.h) +
        p("M38 128 C28 92 62 82 100 82 C138 82 172 92 162 128 C160 146 134 152 100 152 C66 152 40 146 38 128 Z", GX.k, rand(GX.d, 3)) + p("M66 86 C58 62 78 54 92 44 C103 36 100 26 90 16 C120 18 140 44 134 72 C133 92 118 98 100 98 C80 98 68 96 66 86 Z", GX.k, rand(GX.d, 3)) +
        p("M76 82 C72 68 86 58 98 50 C108 43 110 34 106 26 C120 36 126 50 122 62 C110 60 90 66 88 88 C82 88 78 86 76 82 Z", GX.h) + p("M48 122 C44 104 58 96 72 93 C60 102 58 116 62 134 C54 132 50 128 48 122 Z", GX.h);
    },
    schmuck: function (f, o) {
      if (o.ohneMais) return "";
      return [[70, 176, -14], [101, 182, 8], [132, 175, 18]].map(function (q) { return g(p("M-7 -6 Q0 -12 7 -6 Q9 4 3 9 Q0 11 -3 9 Q-9 4 -7 -6 Z", "#ffcf3d", rand("#d9a41e", 2)) + e(-2, -4, 2, 2.6, "#fff3bf"), "translate(" + q[0] + " " + q[1] + ") rotate(" + q[2] + ")"); }).join("");
    } };
  // Schal aus Klopapier (kopf, eigene Koordinaten): weht nach hinten. weht: false = hängt nicht weg; kl: nur das Ende bewegt sich, dann ist er in zwei Teilen gezeichnet
  F.papierschal = function (weht, kl) {
    var P = rand("#c3d3e4", 2.6), L = function (d) { return l(d, "#c3d3e4", 2, 'stroke-dasharray="2 4"'); };
    if (kl) return g(p("M146 147 C176 140 190 128 214 134 L212 151 C192 146 178 160 146 162 Z", "#fff", P) + L("M168 142 v15 M190 134 v15"), "", kl) + p("M50 146 Q100 166 150 146 L152 161 Q100 182 48 160 Z", "#fff", P) + L("M76 156 v14 M124 156 v14");
    return p(weht === false ? "M50 148 Q100 168 150 148 L152 162 Q100 184 48 162 Z" : "M50 146 Q100 166 150 146 C176 140 190 128 214 134 L212 151 C192 146 178 160 152 161 Q100 182 48 160 Z", "#fff", P) + L("M76 156 v14 M124 156 v14" + (weht === false ? "" : " M168 142 v15 M190 134 v15"));
  };
  F.gaxi = function (o) { return F.monster("gaxi", mit({ beine: "keine", schatten: false, augen: "froh", mund: "auf" }, o)); };

  // ---------- Zum Entdecken: die Fliege mit Lätzchen ----------
  // Sie ist verliebt in Gaxi und auf jedem Bild dabei. Mitte (x, y), rund 34 breit
  F.fliege = function (x, y, s, o) {
    o = o || {}; var h = g(e(-9, -11, 7, 12, "rgba(210,235,250,.9)", 'transform="rotate(-38 -9 -11)" ' + rand("#7f9db8", 1.6)) + e(9, -11, 7, 12, "rgba(210,235,250,.9)", 'transform="rotate(38 9 -11)" ' + rand("#7f9db8", 1.6)), "", o.klFluegel);
    h += l("M-8 8 l-6 6 M8 8 l6 6 M-3 11 l-2 7 M3 11 l2 7", "#2f3a4a", 2) + e(0, 3, 10, 11, "#3f4f66") + k(0, -8, 8.5, "#3f4f66") + k(-5, -10, 5.2, "#e5484d") + k(5, -10, 5.2, "#e5484d") + k(-4, -11, 1.8, "#fff") + k(6, -11, 1.8, "#fff");
    h += p("M-6.5 -2 H6.5 L8 9 Q0 14 -8 9 Z", "#fff", rand("#c3d3e4", 1.6)) + k(0, 5, 1.8, "#9c6438") + l("M-3 -4 Q0 -2 3 -4", "#fff", 1.6);
    if (o.gabel) h += l("M13 2 L20 -10 M17.5 -12 l4 -4 M20 -10 l4.500 -4 M22 -8 l4 -4", "#8fa3b6", 1.8);
    if (o.herz) h += F.herz(0, -27, 0.42);
    return '<g class="fliege">' + setze(h, { x: x, y: y, s: s || 1, dreh: o.dreh, spiegel: o.spiegel, kl: o.kl }, 0, 0) + "</g>";
  };
  // Maiskolben: unten (x, y), rund 70 hoch; biss: oben ist schon jemand gewesen (die Stelle ist wirklich ausgeschnitten)
  F.maiskolben = function (x, y, w, s, biss) {
    var h = p("M-14 0 C-17 -34 -10 -62 0 -66 C10 -62 17 -34 14 0 Q0 8 -14 0 Z", "#ffcf3d", rand("#d9a41e", 2.4)), i, j, m = F.id("m");
    for (i = 0; i < 6; i++) for (j = -1; j <= 1; j++) if (!(biss && i > 2 && j > -1)) h += k(j * (7.6 - i * 0.5), -6 - i * 9.6, 3.1, "#ffe48a");
    if (biss) h = '<mask id="' + m + '" maskUnits="userSpaceOnUse" x="-30" y="-80" width="60" height="100">' + r(-30, -80, 60, 100, 0, "#fff") + p("M18 -66 C6 -60 4 -52 9 -46 C2 -42 3 -34 10 -30 C16 -34 20 -50 18 -66 Z", "#000") + '</mask><g mask="url(#' + m + ')">' + h + "</g>";
    return setze(p("M-13 6 C-26 -2 -26 -30 -20 -44 C-12 -30 -8 -10 -4 6 Z", "#6fae4a") + h + p("M13 6 C26 -2 24 -28 18 -40 C12 -26 6 -10 4 6 Z", "#7fbf57") + l("M0 4 V18", "#5fae4e", 6), { x: x, y: y, s: s || 1, dreh: w }, 0, 0);
  };

  // ---------- Im Klo ----------
  // Die Kurve (Siphon) im Schnitt, ganzes Bild. Links geht es hinauf ins Klo, rechts hinunter in den Kanal. Das Wasser steht auf beiden Seiten gleich hoch, bei y = 150.
  // o: imWasser (unter der Oberfläche), vorne (darüber), beides am Rohr abgeschnitten; klLinks, klRechts: die zwei Wassersäulen einzeln (sie schwappen gegeneinander)
  var INNEN = "M-14 -10 C-6 128 40 296 168 296 C254 296 244 164 292 154 C330 148 336 226 338 334 H446 C442 150 392 44 300 44 C232 44 242 146 228 184 C220 208 196 208 189 184 C178 146 172 60 176 -10 Z";
  F.kurve = function (o) {
    o = o || {}; var v = F.id("v"), v2 = F.id("v"), v3 = F.id("v"), schaum = function (d) { return l(d, "#eafcff", 4.5); }, h = F.grund("#dbe9f2", "#c3d6e4");
    h += '<linearGradient id="' + v + '" gradientUnits="userSpaceOnUse" x1="0" y1="150" x2="0" y2="330"><stop offset="0" stop-color="#7fd6f0"/><stop offset="1" stop-color="#2f93c9"/></linearGradient><linearGradient id="' + v3 + '" gradientUnits="userSpaceOnUse" x1="0" y1="150" x2="0" y2="200"><stop offset="0" stop-color="#7fd6f0"/><stop offset=".6" stop-color="#72cbea"/><stop offset="1" stop-color="#69c3e5" stop-opacity="0"/></linearGradient><linearGradient id="' + v2 + '" x1="0" y1="0" x2="1" y2="0"><stop offset=".5" stop-color="#eaf6fb"/><stop offset=".72" stop-color="#8b9b6a"/><stop offset="1" stop-color="#4c5836"/></linearGradient>';
    h += p(INNEN, "#fff", rand("#8fa9c4", 26)) + p(INNEN, "#fff", rand("#ffffff", 19)) + p(INNEN, "url(#" + v2 + ")");
    h += F.ausschnitt(INNEN, r(-20, 166, 316, 164, 0, "url(#" + v + ")") + g(r(-20, 150, 226, 50, 0, "url(#" + v3 + ")"), "", o.klLinks) + g(r(206, 150, 90, 50, 0, "url(#" + v3 + ")"), "", o.klRechts) + F.ausschnitt("M-20 150 H296 V330 H-20 Z", o.imWasser || "") +
      g(schaum("M-20 150 q14 -6 28 0 t28 0 t28 0 t28 0 t28 0 t28 0 t28 0"), "", o.klLinks) + g(schaum("M224 150 q9 -5 18 0 t18 0 t18 0 t18 0"), "", o.klRechts) + (o.vorne || ""));
    return h + p(INNEN, "none", rand("#8fa9c4", 3));
  };

  // ---------- Kläranlage und Küche ----------
  // Gaxi als Licht in der Lampe
  F.ARTEN.gaxilicht = mit({}, F.ARTEN.gaxi);
  (function () { var f = { k: "#ffd95e", d: "#f0a92e", h: "#fff6c9" }, alt = F.ARTEN.gaxi.leib; F.ARTEN.gaxilicht.f = { k: f.k, arm: f.d, fuss: f.d, fleck: f.d, bauch: f.h, backe: f.h, horn: f.d }; F.ARTEN.gaxilicht.leib = function () { return alt().replace(/#9c6438/g, f.k).replace(/#7b4a27/g, f.d).replace(/#bd8352/g, f.h); }; F.ARTEN.gaxilicht.schmuck = null; })();
  var alt = F.gaxi; F.gaxi = function (o) { return o.art === "licht" ? F.monster("gaxilicht", mit({ beine: "keine", schatten: false, augen: "froh", mund: "auf" }, mit(o, { art: undefined }))) : alt(o); };
  // Winzige Fresser aus der Kläranlage: lauter kleine Mampfis. Mitte (x, y), rund 44 breit; f: [Farbe, dunkel]; zu: Backen voll
  F.fresser = function (x, y, s, f, o) {
    o = o || {}; var h = p("M-11 -16 L-15 -29 L-3 -19 Z M11 -16 L15 -29 L3 -19 Z", "#ffb347"), i;
    for (i = 0; i < 7; i++) { var w = (i * 30) * Math.PI / 180; h += l("M" + n(Math.cos(w) * 19) + " " + n(Math.sin(w) * 17) + " l" + n(Math.cos(w) * 7) + " " + n(Math.sin(w) * 7), f[1], 3); }
    h += e(0, 0, 21, 19, f[0], rand(f[1], 2)) + k(-8, -5, 6, "#fff") + k(8, -5, 6, "#fff") + k(-7, -4, 2.8, "#2b2233") + k(9, -4, 2.8, "#2b2233");
    h += o.zu ? k(-11, 7, 5.5, f[0], rand(f[1], 1.6)) + k(11, 7, 5.5, f[0], rand(f[1], 1.6)) + l("M-5 7 Q0 10 5 7", "#2b2233", 2.4) : p("M-10 3 Q0 0 10 3 Q9 15 0 15 Q-9 15 -10 3 Z", "#7a1f3d") + r(-6, 2, 4, 4, 1, "#fff") + r(2, 2, 4, 4, 1, "#fff");
    return setze(h, { x: x, y: y, s: s || 1, dreh: o.dreh }, 0, 0);
  };
  F.toast = function (x, y, s, w) { return setze(p("M-24 26 V-6 C-36 -14 -28 -30 0 -30 C28 -30 36 -14 24 -6 V26 Q0 30 -24 26 Z", "#d8954a", rand("#a9672a", 3)) + p("M-17 20 V-8 C-26 -14 -18 -23 0 -23 C18 -23 26 -14 17 -8 V20 Q0 23 -17 20 Z", "#f3c98a"), { x: x, y: y, s: s || 1, dreh: w }, 0, 0); };
  F.krumen = function (liste) { return liste.map(function (q, i) { return p("M" + q[0] + " " + q[1] + " l5 -3 l4 3 l-2 4 l-6 0 Z", i % 2 ? "#d8954a" : "#b9773a"); }).join(""); };
})(FIGUREN);
