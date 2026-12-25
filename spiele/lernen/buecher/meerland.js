// meerland.js — Zeichenkasten für die Meer-Bücher: Strand, Watt, Ebbe und Flut, das Schiff aus der Badewanne, Zwicki, Krakenarm und Krake, Gurkenglas,
// Kommandozentrale in der Wanne, das Meer als Torte und der Bauplan vom Meereslaser. Kein Modul; erweitert FIGUREN (figuren.js, dinge.js, weltraum.js, park.js, kosmos.js, mondland.js).
// kl ist wie überall die Bewegung beim Antippen ("a-huepf||a-dreh"); wo mehrere Teile sich einzeln bewegen, heißen die Angaben klMast, klHose … und stehen bei der Funktion.

(function (F) {
  "use strict";
  var e = F.e, k = F.k, r = F.r, p = F.p, l = F.l, g = F.g, n = F.n, rand = F.rand, setze = F.setze, mit = F.mit;
  function zufall(saat) { var q = saat; return function () { q = (q * 16807) % 2147483647; return q / 2147483647; }; }      // jedes Mal gleich, sonst sähe das Bild jedes Mal anders aus
  function kamm(y, f, dick) { return l("M-4 " + y + " q20 -8 40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0", f || "#e9fbff", dick || 4); }      // Wellenkamm quer durchs Bild
  function verlauf(y, f1, f2) { var id = F.id("v"); return [id, '<linearGradient id="' + id + '" gradientUnits="userSpaceOnUse" x1="0" y1="' + y + '" x2="0" y2="320"><stop offset="0" stop-color="' + f1 + '"/><stop offset="1" stop-color="' + f2 + '"/></linearGradient>']; }

  // ---------- Strand, Watt, Ebbe und Flut ----------
  F.muschel = function (x, y, s, f, dreh) { return setze(p("M0 0 L-15 -13 Q-17 -26 -9 -27 Q-5 -33 0 -29 Q5 -33 9 -27 Q17 -26 15 -13 Z", f || "#ffb59e", rand("#d98468", 2)) + l("M0 -3 L-9 -23 M0 -3 V-26 M0 -3 L9 -23", "#d98468", 1.8), { x: x, y: y, s: s || 1, dreh: dreh }, 0, 0); };
  F.seestern = function (x, y, s, dreh) { return setze(F.stern(0, 0, 20, 9, 5, "#ff9a5c", rand("#db7438", 2.5)) + k(0, -9, 1.6, "#ffd2ab") + k(7, -2, 1.6, "#ffd2ab") + k(-7, -2, 1.6, "#ffd2ab") + k(4, 7, 1.6, "#ffd2ab") + k(-4, 7, 1.6, "#ffd2ab"), { x: x, y: y, s: s || 1, dreh: dreh }, 0, 0); };
  F.sandburg = function (x, y, s) { return setze(p("M-44 0 V-30 H-36 V-38 H-28 V-30 H-18 V-56 H-12 V-64 H-5 V-56 H5 V-64 H12 V-56 H18 V-30 H28 V-38 H36 V-30 H44 V0 Z", "#ecca85", rand("#cfa75c", 2.5)) + p("M-8 0 V-16 A8 8 0 0 1 8 -16 V0 Z", "#cfa75c") + l("M0 -62 V-84", "#a86b32", 3) + p("M0 -84 L19 -78 L0 -71 Z", "#ff6f61"), { x: x, y: y, s: s || 1 }, 0, 0); };
  // Strand: Horizont m, Wasserkante s; hinten: was am Himmel und am Horizont ist; kl bewegt die Wasserkante
  F.strand = function (m, s, hinten, saat, kl) {
    var h = F.himmel() + (hinten || "") + r(0, m, 400, s - m + 20, 0, "#4fb6e2") + r(0, m, 400, 6, 0, "#86d5f1"), z = zufall(saat || 5), i;
    h += F.wellen([[24, m + (s - m) * 0.4, 30], [120, m + (s - m) * 0.62, 34], [210, m + (s - m) * 0.36, 28], [300, m + (s - m) * 0.66, 34], [356, m + (s - m) * 0.4, 26]]);
    h += g(p("M0 " + s + " q50 -13 100 0 t100 0 t100 0 t100 0 V320 H0 Z", "#fff") + p("M0 " + (s + 8) + " q50 -13 100 0 t100 0 t100 0 t100 0 V320 H0 Z", "#e2c48a"), "", kl) + p("M0 " + (s + 27) + " q62 -11 132 0 t136 0 t136 0 V320 H0 Z", "#f7e2b2");
    for (i = 0; i < 26; i++) h += k(z() * 400, s + 36 + z() * (300 - s), 1 + z() * 1.4, "#e3c88f");
    return h;
  };
  // Watt, der Meeresboden bei Ebbe: Horizont y; pfuetzen: Liste [x, y, Breite]
  F.watt = function (y, pfuetzen, hinten) {
    var h = F.himmel() + (hinten || "") + r(0, y, 400, 320 - y, 0, "#cfb78f") + r(0, y, 400, 7, 0, "#dcc8a3"), i, z = zufall(31);
    for (i = 0; i < 17; i++) { var yy = y + 16 + (i / 17) * (300 - y), b = 26 + z() * 34, xx = z() * 380; h += l("M" + n(xx) + " " + n(yy) + " q" + n(b / 4) + " -4 " + n(b / 2) + " 0 t" + n(b / 2) + " 0", "#bda277", 2.8); }
    return h + (pfuetzen || []).map(function (q) { return F.pfuetze(q[0], q[1], q[2]); }).join("");
  };
  F.pfuetze = function (x, y, b) { return e(x, y + 1.5, b * 0.54, b * 0.165, "#b0946a") + e(x, y, b * 0.5, b * 0.14, "#7fcbe8") + l("M" + n(x - b * 0.28) + " " + n(y - b * 0.03) + " q" + n(b * 0.1) + " " + n(-b * 0.04) + " " + n(b * 0.2) + " 0", "#d9f3fc", 2.6); };
  // Wasser im Schnitt: Oberfläche y, nach unten dunkler; deck: Deckkraft. Es reicht unter den Bildrand, damit es steigen und fallen kann (kl)
  F.meer = function (y, deck, f1, f2, kl) { var v = verlauf(y, f1 || "#5cc8ea", f2 || "#1f7fbd"); return v[1] + g("<g" + (deck < 1 ? ' opacity="' + deck + '"' : "") + ">" + F.wasser(y, "url(#" + v[0] + ")", 1, 440) + kamm(y) + "</g>", "", kl); };
  // Wasser, das sich vom Horizont y bis zum unteren Bildrand legt (Flut) oder sich dorthin zurückzieht (Ebbe): ein Blatt mit Schaum am unteren Rand; kl schiebt es um --dy zum Horizont
  F.flut = function (y, f1, f2, kl) {
    var v = verlauf(y, f1, f2), c = F.id("c"), weit = 352 - y, rand2 = "M410 340 q-26 11 -52 0 t-52 0 t-52 0 t-52 0 t-52 0 t-52 0 t-52 0 t-52 0";
    return v[1] + '<clipPath id="' + c + '"><rect x="-6" y="' + y + '" width="412" height="' + (330 - y) + '"/></clipPath><g clip-path="url(#' + c + ')">' + F.ziel(p(rand2 + " V" + (y - weit) + " H410 Z", "url(#" + v[0] + ")") + l(rand2, "#fff", 7), 0, -weit, kl) + "</g>";
  };

  // ---------- Sachen ----------
  F.essgabel = function (x, y, w, s) { return setze(l("M0 0 V-62", "#8fa3b6", 7.5) + l("M-14 -94 V-76 Q-14 -62 0 -62 Q14 -62 14 -76 V-94 M0 -94 V-62", "#8fa3b6", 6) + l("M-1.8 -4 V-58", "#e3ebf2", 2.4), { x: x, y: y, s: s || 1, dreh: w }, 0, 0); };
  F.schaufel = function (x, y, w, s) { return setze(l("M0 0 V-40", "#ffcf3d", 7) + l("M-9 0 H9", "#ffcf3d", 7) + p("M-12 -40 H12 V-60 Q0 -76 -12 -60 Z", "#ff6f61", rand("#d9483b", 2.5)), { x: x, y: y, s: s || 1, dreh: w }, 0, 0); };
  F.socke = function (x, y, w, s) { return setze(p("M-9 0 H9 V24 L24 34 Q28 44 16 44 H-1 Q-9 44 -9 34 Z", "#ffcf3d", rand("#d9a41e", 2.5)) + p("M-9 0 H9 V7 H-9 Z", "#ff6f61") + l("M-9 15 H9", "#ff6f61", 3.5), { x: x, y: y, s: s || 1, dreh: w }, 0, 0); };
  F.zahnbuerste = function (x, y, w, s) { return setze(r(-3.5, -66, 7, 66, 3.5, "#ff6f61") + r(3, -66, 9, 20, 2, "#fff", rand("#b9cbdc", 1.8)) + l("M4 -60 h7 M4 -55 h7 M4 -50 h7", "#b9cbdc", 1.4), { x: x, y: y, s: s || 1, dreh: w }, 0, 0); };
  F.strohhalm = function (x1, y1, x2, y2, dick) { var d = "M" + n(x1) + " " + n(y1) + " L" + n(x2) + " " + n(y2); dick = dick || 8; return l(d, "#d9483b", dick + 2.4) + l(d, "#fff", dick) + '<path d="' + d + '" fill="none" stroke="#ff6f61" stroke-width="' + dick + '" stroke-dasharray="9 11"/>'; };
  F.nudelteller = function (x, y, s, kl) { return setze(e(0, 9, 62, 13, "#c9d7e6") + e(0, 6, 62, 13, "#fff") + e(0, 5, 46, 8.5, "#e6eff7") + F.nudelhaufen(0, -8, 0.95) + F.dampf(-18, -26, 0.32, kl) + F.dampf(16, -28, 0.32, kl), { x: x, y: y, s: s || 1 }, 0, 0); };
  F.fischlein = function (x, y, s, f, f2, o) { return setze(p("M-20 0 L-34 -11 V11 Z", f2) + e(0, 0, 22, 13, f) + p("M-4 -13 Q0 0 -4 13 Q6 12 6 0 Q6 -12 -4 -13 Z", f2) + F.auge(11, -3, 5.4, (o && o.augen) || "auf", [0.6, 0], 1, { lid: f }) + ((o && o.dazu) || ""), mit({ x: x, y: y, s: s }, o), 0, 0); };
  F.blasen = function (liste) { return liste.map(function (q) { return k(q[0], q[1], q[2], "rgba(255,255,255,.18)", 'stroke="#eafcff" stroke-width="' + n(Math.max(1.4, q[2] * 0.22)) + '"') + k(q[0] - q[2] * 0.35, q[1] - q[2] * 0.35, q[2] * 0.2, "#fff"); }).join(""); };

  // ---------- Das Schiff ----------
  // Stampfis Unterhose: Mitte oben (x, y), rund 160 breit
  F.unterhose = function (x, y, s, dreh) {
    var H = function (a, b, c, w) { return g(F.herz(0, 0, c), "translate(" + a + " " + b + ") rotate(" + w + ")"); };
    return setze(p("M-60 0 Q0 8 60 0 Q72 40 80 78 Q48 90 16 86 Q12 62 0 52 Q-12 62 -16 86 Q-48 90 -80 78 Q-72 40 -60 0 Z", "#fff", rand("#8fa9c4", 2.5)) + p("M-60 0 Q0 8 60 0 L63 13 Q0 21 -63 13 Z", "#5b8def") + l("M-79 76 Q-48 88 -16 84 M79 76 Q48 88 16 84", "#5b8def", 5) + l("M0 52 V20", "#c3d3e4", 2.5) + l("M0 52 Q-9 46 -10 34 M0 52 Q9 46 10 34", "#dbe6f0", 2) +
      H(-38, 34, 0.62, -8) + H(36, 34, 0.62, 8) + H(-52, 62, 0.55, -10) + H(-27, 63, 0.5, 6) + H(28, 63, 0.5, -6) + H(54, 61, 0.55, 10), { x: x, y: y, s: s || 1, dreh: dreh }, 0, 0);
  };
  // Papierhut in Mampfis eigenen Koordinaten (kopf)
  F.papierhut = function (dreh) { var h = p("M46 60 L100 -8 L154 60 Q100 42 46 60 Z", "#fff", rand("#9fb7cf", 3)) + p("M26 58 Q100 28 174 58 L160 78 Q100 52 40 78 Z", "#f3f7fb", rand("#9fb7cf", 3)) + l("M100 -4 V44", "#c9d7e6", 3) + l("M60 60 h22 M112 57 h24 M64 68 h14", "#b7c6d6", 3); return dreh ? g(h, "rotate(" + dreh + " 100 60)") : h; };
  // Badewanne mit Besen als Mast: Mitte unten (0, 0), 312 breit, Rand bei y = -84. o: mast (false: keiner), segel (false: keines), klMast, klHose (nur das Tuch), klWanne (nur die Wanne), hose (Funktion, die das Tuch einpackt, etwa mit weg),
  // crew (Figuren hinter dem Rand, Füße bei rund y = -58), vorn (vor dem Rand)
  F.wanne = function (o) {
    var h = "", segel = o.mast !== false && o.segel !== false;
    if (o.mast !== false) h += g(l("M14 -70 V-222", "#b9793a", 7) + l("M12.5 -74 V-218", "#dba466", 2.4) + p("M-3 -218 Q14 -226 31 -218 L39 -240 Q14 -248 -11 -240 Z", "#f0c75a", rand("#c9962f", 2.5)) + l("M1 -222 L-4 -240 M8 -224 L6 -242 M20 -224 L22 -242 M27 -222 L32 -240", "#c9962f", 2) + r(-5, -221, 38, 7, 3, "#d9544f") + (segel ? l("M-58 -206 H86", "#a86b32", 6) : ""), "", o.klMast);
    if (segel) h += g((o.hose || String)(F.unterhose(14, -205, 1)), "", o.klHose);
    h += (o.crew || "") + g(p("M-112 -14 q-2 12 -13 14 q15 7 27 -14 Z M112 -14 q2 12 13 14 q-15 7 -27 -14 Z", "#f3b73c", rand("#c9962f", 2)) + p("M-146 -72 H146 Q144 -28 110 -10 H-110 Q-144 -28 -146 -72 Z", "#fff", rand("#a9bfd3", 3)) + p("M-139 -64 H-78 Q-86 -30 -74 -14 H-108 Q-136 -28 -139 -64 Z", "#e6eff7") + r(-157, -84, 314, 15, 7.5, "#fff", rand("#a9bfd3", 3)) + l("M-147 -78 H96", "#eef5fb", 4), "", o.klWanne);
    return setze(h + (o.vorn || ""), o, 0, 0);
  };
  // Handrad von einem Wasserhahn: Mitte (x, y); am Schiff ist es das Steuer
  F.hahnrad = function (x, y, R, dreh, f, kl) { var h = "", i; for (i = 0; i < 4; i++) { var w = i * Math.PI / 2; h += l("M0 0 L" + n(Math.cos(w) * R) + " " + n(Math.sin(w) * R), "#8fa3b6", n(R * 0.26)) + k(Math.cos(w) * R, Math.sin(w) * R, R * 0.24, "#c9d6e2", rand("#8fa3b6", 1.8)); } return setze(h + k(0, 0, R * 0.42, "#fff", rand("#8fa3b6", 2.4)) + k(0, 0, R * 0.24, f || "#5b8def"), { x: x, y: y, dreh: dreh, kl: kl }, 0, 0); };

  // ---------- Figuren ----------
  // Dampfi und Blinki in anderer Farbe: seekrank und verlegen
  F.ARTEN.dampfigruen = mit({}, F.ARTEN.dampfi); F.ARTEN.dampfigruen.f = { k: "#b5d957", arm: "#a2c847", fuss: "#86ab34", fleck: "#a6cc4a", bauch: "#e9f6c4", backe: "#c9e67a", horn: "#e58a2b" };
  F.ARTEN.blinkirot = mit({}, F.ARTEN.blinki); F.ARTEN.blinkirot.f = { k: "#f7b2bf", arm: "#ee9bab", fuss: "#8f7fd1", fleck: "#ee9bab", bauch: "#ffe6eb", backe: "#ffc9d2", horn: "#8f7fd1" };
  // Zwicki, die Strandkrabbe: Mitte unten (0, 0), rund 120 breit. o: scherL, scherR [x, y] (Scheren), wL, wR (ihre Drehung), augen, mund, blick; mienen: [[2, { augen, scherL … }, "d3"]] wie bei den Monstern, hier auch mit anderer Haltung
  F.zwicki = function (o) {
    var f = "#ff8f45", d = "#e06f26", schere = function (q, s, w) { return g(p("M0 6 C-16 4 -19 -16 -8 -28 L-3 -14 L4 -30 C18 -20 17 2 0 6 Z", f, rand(d, 2.5)), "translate(" + q[0] + " " + q[1] + ") rotate(" + (w || 0) + ") scale(" + s + " 1)"); };
    var zeichne = function (a) {
      var L = a.scherL || [-54, -56], R = a.scherR || [54, -56], b = a.blick || [0, 0];
      return l("M-24 -14 L-46 -20 L-54 0 M-20 -10 L-38 -10 L-44 3 M-14 -8 L-26 -2 L-30 5 M24 -14 L46 -20 L54 0 M20 -10 L38 -10 L44 3 M14 -8 L26 -2 L30 5", d, 5) + l("M-28 -26 Q-46 -30 " + L[0] + " " + L[1] + " M28 -26 Q46 -30 " + R[0] + " " + R[1], d, 8) +
        schere(L, 1, a.wL === undefined ? -14 : a.wL) + schere(R, -1, a.wR === undefined ? 14 : a.wR) + l("M-11 -36 V-52 M11 -36 V-52", d, 5) + p("M-36 -20 Q-36 -42 -14 -44 H14 Q36 -42 36 -20 Q24 -2 0 -2 Q-24 -2 -36 -20 Z", f, rand(d, 2.5)) + k(-22, -32, 3, "#ffb27a") + k(24, -30, 3.6, "#ffb27a") + k(-27, -22, 2.4, "#ffb27a") +
        F.auge(-11, -56, 9.5, a.augen || "auf", b, -1, { lid: f }) + F.auge(11, -56, 9.5, a.augen || "auf", b, 1, { lid: f }) + '<g opacity=".8">' + e(-20, -18, 5.5, 3.4, "#ff6f61") + e(20, -18, 5.5, 3.4, "#ff6f61") + "</g>" + F.mund(a.mund || "lach", 0, -20, a.mund === "auf" ? 0.4 : 0.5);
    };
    return setze(F.mitMienen(zeichne, o), o, 0, 0);
  };
  // Krake: ein Arm als Pfad mit Saugnäpfen [x, y, Größe]
  var KF = "#d9487f", KD = "#b13066", KH = "#f58bb0", KN = "#ffd3e1";
  F.arm = function (d, dick, naepfe) { return l(d, KD, dick + 4) + l(d, KF, dick) + (naepfe || []).map(function (q) { return k(q[0], q[1], q[2] || 2.4, KN); }).join(""); };
  // Zum Entdecken: ein Arm, der aus dem Wasser kommt und sich etwas holt. Fuß (x, y); sache: gezeichnet um den Nullpunkt der Spitze. o: spiegel, kl (unter der Wasserlinie ist er nicht zu sehen; "a-auftauch" lässt ihn auftauchen)
  F.krakenarm = function (x, y, s, sache, o) {
    var c = F.id("c"), h = F.arm("M0 6 C-4 -18 14 -28 8 -48 C4 -60 -10 -60 -12 -50 C-13 -43 -5 -40 -2 -45", 9, [[1, -8, 2.2], [6, -20, 2.2], [11.5, -33, 2.2], [6, -47, 2]]); o = o || {};
    return '<g class="krakenarm">' + setze('<clipPath id="' + c + '"><rect x="-80" y="-170" width="160" height="177"/></clipPath><g clip-path="url(#' + c + ')">' + g(g(sache || "", "translate(-5 -50)" + (o.spiegel ? " scale(-1 1)" : "")) + h, "", o.kl) + "</g>" + e(1, 7, 17, 4.4, "#dff5fd") + e(1, 8, 12, 2.8, "#8fd9f3"), { x: x, y: y, s: s || 1, spiegel: o.spiegel }, 0, 0) + "</g>";
  };
  // Der Kopf dazu, Mitte (0, 0); die Arme zeichnet das Bild selbst. o: augen, mund, blick, mienen, kopf (Hut)
  F.krake = function (o) {
    var zeichne = function (a) {
      return p("M-52 30 C-70 -10 -58 -74 0 -76 C58 -74 70 -10 52 30 Q30 52 0 52 Q-30 52 -52 30 Z", KF, rand(KD, 3)) + p("M-42 -8 C-44 -42 -26 -60 -8 -64 C-26 -46 -30 -28 -28 -2 Z", KH) + k(34, -34, 5, KH) + k(24, -50, 3.6, KH) + k(40, -14, 3.6, KH) +
        F.auge(-19, 2, 17, a.augen || "auf", a.blick, -1, { lid: KF }) + F.auge(19, 2, 17, a.augen || "auf", a.blick, 1, { lid: KF }) + e(-38, 24, 8, 5, "#ff8fae") + e(38, 24, 8, 5, "#ff8fae") + F.mund(a.mund || "auf", 0, 25, 0.72);
    };
    return setze(F.mitMienen(zeichne, o) + (o.kopf || ""), o, 0, 0);
  };

  // ---------- Das Tauchboot: ein Gurkenglas ----------
  // Mitte (0, 0), 156 breit, 150 hoch; inhalt: wer im Glas ist
  F.gurkenglas = function (o) {
    var id = F.id("c"), s = '<clipPath id="' + id + '"><rect x="-78" y="-58" width="156" height="136" rx="28"/></clipPath>' + r(-78, -58, 156, 136, 28, "#3c86b3") + '<g clip-path="url(#' + id + ')">' + F.schein(-10, 10, 100, "#fff3c4", 0.8) + (o.inhalt || "") + "</g>", i;
    s += r(-78, -58, 156, 136, 28, "rgba(190,235,255,.16)", rand("#e4f8ff", 5)) + l("M-64 -30 V20 M-64 34 V40", "rgba(255,255,255,.75)", 6) + r(-72, -82, 144, 26, 8, "#4fae5a", rand("#2f7d3b", 3)); for (i = 0; i < 8; i++) s += l("M" + (-56 + i * 16) + " -78 v18", "#3b9147", 3);
    s += r(-46, 52, 92, 24, 5, "#fff6dc", rand("#d8b96a", 2.5)) + F.t(0, 70.5, "GURKEN", 19, "#2f7d3b");
    return setze(s + (o.vorn || ""), o, 0, 0);
  };
  // Bauplan vom Meereslaser (er kommt erst in einem späteren Buch dran): Lampe, Strahl und ein Fisch mit Sonnenbrille; Mitte (x, y)
  F.laserplan = function (x, y, s, dreh) {
    return setze(r(-62, -48, 124, 96, 4, "#3f74c2") + l("M-62 -24 H62 M-62 0 H62 M-62 24 H62 M-38 -48 V48 M-14 -48 V48 M10 -48 V48 M34 -48 V48", "#5b8fd8", 1.3) + r(-62, -48, 124, 96, 4, "none", rand("#fff", 3)) + p("M22 -14 L-20 -30 V22 L22 6 Z", "rgba(255,240,170,.45)") +
      l("M22 -12 H46 V4 H22 Z M22 -16 L16 -20 V12 L22 8 M46 -4 H54", "#fff", 3) + l("M-24 -4 Q-38 -18 -50 -6 L-56 -12 V6 L-50 0 Q-38 12 -24 -4 Z", "#fff", 2.6) + p("M-41 -9 h7 v5 h-7 Z M-32 -9 h7 v5 h-7 Z", "#fff") + l("M-41 -8 H-25", "#fff", 2) + F.t(0, 40, "MEERESLASER", 12.5, "#ffe08a"), { x: x, y: y, s: s || 1, dreh: dreh }, 0, 0);
  };

  // ---------- Kommandozentrale in der Wanne ----------
  var GL = "#6ff5e0";
  // Rundes Fenster mit Messingring: Mitte (x, y), Halbmesser R; inhalt: was draußen schwimmt
  F.luke = function (x, y, R, inhalt) { var h = F.kreisschnitt(x, y, R, k(x, y, R, "#1c86b8") + p("M" + n(x - R) + " " + n(y + R * 0.2) + " L" + n(x + R * 0.3) + " " + n(y - R) + " h" + n(R * 0.5) + " L" + n(x - R) + " " + n(y + R) + " Z", "rgba(255,255,255,.16)") + (inhalt || "")) + k(x, y, R, "none", rand("#c9962f", n(R * 0.3))) + k(x, y, R * 1.02, "none", rand("#f0c75a", n(R * 0.17))), i; for (i = 0; i < 8; i++) h += k(x + Math.cos(i * Math.PI / 4 + 0.4) * R, y + Math.sin(i * Math.PI / 4 + 0.4) * R, R * 0.06, "#a87a20"); return h; };
  // Bild 400 x 320. o: luke1, luke2 (was hinter den Fenstern ist), plan (Zettel an der Wand), strahl (Licht aus dem Duschkopf, 0 bis 1; breit: weiter; klStrahl; licht: Funktion, die es und die Karte einpackt), klDusche, karte (was im Licht schwebt), hinten, vorne
  F.wannenraum = function (o) {
    var h = F.grund("#072a36"), strahl = "", i, X0 = 200, Y0 = 118;
    [[330, "#0f4f5f"], [252, "#0c4250"], [192, "#0a3643"], [140, "#0e4857"]].forEach(function (q) { h += e(X0, Y0, q[0], q[0] * 0.92, q[1]); });
    for (i = 0; i < 16; i++) { var w = (i + 0.5) * Math.PI / 8; h += l("M" + n(X0 + Math.cos(w) * 140) + " " + n(Y0 + Math.sin(w) * 129) + " L" + n(X0 + Math.cos(w) * 330) + " " + n(Y0 + Math.sin(w) * 304), "#093240", 3); }
    [[256, 12], [195, 9], [143, 7]].forEach(function (q) { h += e(X0, Y0, q[0], q[0] * 0.92, "none", rand("#1c6c7e", q[1])) + e(X0, Y0, q[0] - q[1] * 0.62, (q[0] - q[1] * 0.62) * 0.92, "none", rand(GL, n(q[1] * 0.2)) + ' opacity=".8"'); });
    // Boden aus Badezimmerfliesen
    h += p("M96 196 H304 L452 320 H-52 Z", "#0c3b48"); for (i = 0; i <= 8; i++) h += l("M" + (96 + i * 26) + " 196 L" + (-52 + i * 63) + " 320", "#1c6c7e", 2); h += l("M96 196 H304 M76 213 H324 M48 236 H352 M10 268 H390", "#1c6c7e", 2) + l("M96 196 L-52 320 M304 196 L452 320", GL, 2.6, 'opacity=".75"');
    h += F.luke(62, 104, 34, o.luke1) + F.luke(338, 104, 34, o.luke2) + (o.plan || "");
    // Duschkopf unter der Decke: Aus ihm kommt die Karte
    if (o.strahl) { var id = F.id("v"); strahl = '<linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8ffff0" stop-opacity="' + o.strahl + '"/><stop offset="1" stop-color="#8ffff0" stop-opacity="' + n(o.strahl * 2) / 10 + '"/></linearGradient>' + g(p("M176 58 L" + (o.breit ? "70 262 H330" : "120 262 H280") + " L224 58 Z", "url(#" + id + ")"), "", o.klStrahl); }
    h += (o.hinten || "") + (o.licht || String)(strahl + (o.karte || "")) + g(l("M200 -6 V34", "#c9d6e2", 11) + l("M197 -6 V32", "#fff", 3) + p("M182 34 H218 L232 52 H168 Z", "#c9d6e2", rand("#7f93a8", 2.5)) + e(200, 53, 33, 7, "#e6eff7", rand("#7f93a8", 2.5)) + [0, 1, 2, 3, 4, 5, 6].map(function (j) { return k(176 + j * 8, 53, 1.8, "#3c5566"); }).join(""), "", o.klDusche);
    return h + (o.vorne || "");
  };
  // Pult mit zwei Hähnen (rot: heiß, blau: kalt): Mitte unten (x, y); kl dreht den roten Hahn
  F.hahnpult = function (x, y, s, kl) { return setze(p("M-52 0 L-44 -58 H44 L52 0 Z", "#1c6c7e", rand("#0a3643", 2.5)) + p("M-44 -58 L-36 -72 H36 L44 -58 Z", "#2a8ea3", rand("#0a3643", 2.5)) + l("M-36 -40 H36 M-38 -26 H10", GL, 3, 'opacity=".8"') + l("M-20 -70 V-84 M20 -70 V-84", "#c9d6e2", 6) + F.hahnrad(-20, -90, 13, 20, "#ff6f61", kl) + F.hahnrad(20, -90, 13, 45, "#5b8def"), { x: x, y: y, s: s || 1 }, 0, 0); };
  // Das Meer als Torte aus Licht: Mitte der Oberseite (x, y), Halbmesser R, Höhe H; fünf Schichten (0 = oben), nach unten dunkler. zeichen[i]: kleine Bilder auf der i-ten Schicht; kl(i): Bewegung der Schicht
  // dunkel(i): was über der Schicht liegt, wenn es finster wird (bekommt ihren Umriss); oben: was auf der Torte steht
  F.meerestorte = function (x, y, R, H, zeichen, kl, dunkel, oben) {
    var f = ["#6fe3f5", "#2fa9e0", "#1b6fbe", "#173f8a", "#101f55"], deckel = ["#a9f3fb", "#79cdf1", "#4d94d6", "#3a62ac", "#2a3d80"], hh = [0.12, 0.17, 0.23, 0.22, 0.26], q = 0.24, h = "", y0 = y, i;
    var teile = f.map(function (c, j) { var a = [y0, y0 + hh[j] * H, c]; y0 = a[1]; return a; });
    var bogen = function (yy, zurueck) { return "A" + n(R) + " " + n(R * q) + " 0 0 " + (zurueck ? 1 : 0) + " " + n(zurueck ? x - R : x + R) + " " + n(yy); };      // der vordere Rand der Scheibe, nach rechts oder zurück
    for (i = 4; i >= 0; i--) {
      var t = teile[i], umriss = "M" + n(x - R) + " " + n(t[0]) + " V" + n(t[1]) + " " + bogen(t[1]) + " V" + n(t[0]) + " " + bogen(t[0], true) + " Z";
      h += g(e(x, t[0], R, R * q, deckel[i], 'opacity=".96"') + p(umriss, t[2], 'opacity=".95"') + (dunkel ? dunkel(i, umriss) : "") + '<path d="M' + n(x - R) + " " + n(t[1]) + " " + bogen(t[1]) + '" fill="none" stroke="#c9fbff" stroke-width="2.6" opacity=".85"/>' + l("M" + n(x - R) + " " + n(t[0]) + " V" + n(t[1]) + " M" + n(x + R) + " " + n(t[0]) + " V" + n(t[1]), "#c9fbff", 2.4, 'opacity=".7"') +
        (i ? "" : e(x, y, R, R * q, "none", rand("#fff", 2.6)) + l("M" + n(x - R * 0.6) + " " + n(y - 2) + " q" + n(R * 0.1) + " -5 " + n(R * 0.2) + " 0 t" + n(R * 0.2) + " 0 M" + n(x + R * 0.1) + " " + n(y + R * 0.1) + " q" + n(R * 0.1) + " -5 " + n(R * 0.2) + " 0 t" + n(R * 0.2) + " 0", "#fff", 3) + (oben || "")) + ((zeichen && zeichen[i]) || ""), "", kl ? kl(i) : "");
    }
    return h;
  };
})(FIGUREN);
