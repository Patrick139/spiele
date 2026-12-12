// notensatz.js — zeichnet ein Lied aus lieder.js als Noten, Tabulatur, Klaviersystem oder Liedblatt. Gemeinsam fuer Gitarre, Klavier und Liederbuch.
// Kein Modul; globales Objekt NOTENSATZ. Braucht LIEDER (lieder.js), fuer Griffbilder im Liedblatt auch AKKORDE (akkorde.js).
//   NOTENSATZ.zeichne(lied, opt) -> { zeilen: [SVG je Notenzeile], zeileVon: [Zeile je Ton], markiere(pos),
//                                    zeileVonL: [Zeile je Anschlag der linken Hand], markiereLinks(pos) }
//     opt.breite    Breite einer Zeile in Zeicheneinheiten (1000 = Druck und PC, rund 480 = Handy)
//     opt.gewicht   wie viel in eine Zeile passt (17 = Druck; kleiner = weniger Takte je Zeile)
//     opt.noten     Notensystem zeigen;  opt.gitarre  Violinschluessel mit 8 (Gitarre klingt eine Oktave tiefer)
//     opt.tab       Tabulatur zeigen; opt.lage(nr) liefert {s, f} = Saite (0 = tiefe E) und Bund fuer den Ton nr
//     opt.bass      linke Hand: eine Art aus LIEDER.HAND, z. B. "leicht", "grund", "quinte", "akkord" (siehe LIEDER.begleitung)
//     opt.akkorde   Akkordnamen ueber den Noten;  opt.namen  Tonnamen an den Noten;  opt.taktart  false = Taktart weglassen (Schaubilder)
//   NOTENSATZ.liedblatt(lied, opt) -> Element mit Griffbildern, Text mit Akkorden darueber, weiteren Strophen (lied.strophen) und Akkordfolge je Takt
//   NOTENSATZ.stil()   legt die Formatvorlage an (fuer Seiten, die z. B. ein Schlagmuster zeigen, bevor das erste Lied gezeichnet ist)
// Farben kommen aus der Seite: Die Zeichnung nimmt die Schriftfarbe; "ton jetzt" und "ton fertig" faerben den naechsten und die gespielten Toene
// (--ns-jetzt, --ns-fertig, --ns-papier, --ns-marke).
var NOTENSATZ = (function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  function el(tag, a, txt) { var e = document.createElementNS(NS, tag); for (var k in a) e.setAttribute(k, a[k]); if (txt != null) e.textContent = txt; return e; }
  function breit(d) { return d <= 0.25 ? 0.64 : d <= 0.5 ? 0.82 : d <= 0.75 ? 0.98 : d <= 1 ? 1.12 : d <= 1.5 ? 1.36 : d <= 2 ? 1.6 : d <= 3 ? 2 : 2.4; }
  var PUNKT = { 0.75: 1, 1.5: 1, 3: 1, 6: 1 };
  var CSS = ".ns-zeile{display:block;width:100%;height:auto;overflow:visible;font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif}" +
    ".ns-zeile .ton.jetzt,.ns-zeile .lton.jetzt{color:var(--ns-jetzt,#c4572a)}.ns-zeile .ton.fertig,.ns-zeile .lton.fertig{color:var(--ns-fertig,#3f9c55)}" +
    ".ns-zeile .ns-hg{fill:var(--ns-papier,#fff)}.ns-zeile .ton.jetzt .ns-hg{fill:var(--ns-marke,#f3c13a)}" +
    ".ns-blatt{line-height:1.3}.ns-griffe{display:flex;flex-wrap:wrap;gap:6px 14px;margin:0 0 14px}.ns-griffe figure{margin:0;text-align:center;width:92px;cursor:pointer}" +
    ".ns-griffe figure svg{width:100%;height:auto;display:block}.ns-griffe figcaption{font-size:12px;opacity:.75}.ns-griffe b{font-size:17px}" +
    ".ns-text{margin:0 0 14px;font-size:18px}.ns-zl{display:flex;flex-wrap:wrap;align-items:flex-end;margin:0 0 6px}.ns-sg{display:inline-flex;flex-direction:column;white-space:pre}" +
    ".ns-sg b{color:var(--ns-jetzt,#c4572a);font-size:.92em;min-height:1.25em;padding-right:.35em}" +
    ".ns-schema{display:grid;grid-template-columns:repeat(4,1fr);gap:0;margin:0 0 12px;max-width:560px;font-weight:700}" +
    ".ns-schema span{border:1.5px solid currentColor;margin:0 -1.5px -1.5px 0;padding:6px 8px;min-height:2.2em}" +
    ".ns-schema i{font-style:normal;font-weight:400;opacity:.6;font-size:.8em}.ns-klein{font-size:14px;opacity:.8;margin:0 0 6px}" +
    ".ns-muster{display:inline-grid;grid-auto-flow:column;grid-template-rows:auto auto;gap:0 0;margin:2px 14px 8px 0;vertical-align:top;text-align:center}" +
    ".ns-muster span{min-width:1.9em;font-size:20px;font-weight:800;line-height:1.2}.ns-muster small{opacity:.7;font-size:12px}" +
    ".ns-strophe{display:flex;gap:10px;margin:0 0 12px;font-size:17px;line-height:1.4;break-inside:avoid}.ns-strophe b{min-width:1.3em}" +
    ".ns-dazu{font-size:14px;line-height:1.45;opacity:.85;margin:8px 0 0;max-width:46em}";
  function stil() { if (document.getElementById("ns-stil")) return; var s = document.createElement("style"); s.id = "ns-stil"; s.textContent = CSS; document.head.appendChild(s); }

  function zeichne(lied, opt) {
    stil();
    var o = { breite: 1000, gap: 10, gewicht: 17, noten: true, tab: false, bass: null, gitarre: false, akkorde: true, namen: false, lage: null, taktart: true }, k;
    for (k in opt) o[k] = opt[k];
    var M = LIEDER.lesen(lied), g = o.gap, VZ = LIEDER.vorzeichen(M.vz), rx = 0.62 * g, W = o.breite;
    var bassAn = !!o.bass && o.noten, tg = 1.3 * g;                                  // tg = Abstand der Tabulaturlinien
    var basL = bassAn && o.bass === "satz" && lied.linksViolin ? 37 : 25;            // unterste Linie der linken Hand: Bassschluessel, bei hoch liegender Stimme Violinschluessel

    // ---------- Ereignisse ----------
    var mel = M.r.map(function (e) {
      return { takt: e.takt, tt: e.tt, dauer: e.dauer, pause: !!e.pause, bind: e.bind, geb: e.geb, nr: e.nr, name: e.pause ? "" : LIEDER.tonName(e.bst, e.alt),
        koepfe: e.pause ? [] : e.koepfe.map(function (x) { return { stufe: x.stufe, alt: x.alt }; }) };
    });
    var lnr = 0;                                                                     // Anschlaege der linken Hand zaehlen (ohne Pausen und angebundene Noten)
    var bas = bassAn ? LIEDER.begleitung(lied, o.bass).map(function (e) {
      return { takt: e.takt, tt: e.tt, dauer: e.dauer, pause: e.pause, bind: e.bind, geb: e.geb, nr: -1, lnr: e.pause ? -1 : e.geb ? lnr - 1 : lnr++, koepfe: e.koepfe.map(function (x) { return { stufe: x.stufe, alt: x.alt }; }).sort(function (a, b) { return a.stufe - b.stufe; }) };
    }) : [];
    // Versetzungszeichen: nur zeigen, wo ein Ton von der Tonart oder vom Stand im Takt abweicht
    function versetzung(liste) {
      var takt = -1, stand = {};
      liste.forEach(function (e) {
        if (e.takt !== takt) { takt = e.takt; stand = {}; }
        e.koepfe.forEach(function (x) { var soll = x.stufe in stand ? stand[x.stufe] : VZ[x.stufe % 7]; if (x.alt !== soll && !e.geb) x.zeig = x.alt; stand[x.stufe] = x.alt; });
      });
    }
    versetzung(mel); versetzung(bas);

    // ---------- Takte: Zeitpunkte und Platzbedarf ----------
    var T = [], i;
    for (i = 0; i < M.takte; i++) T.push({ r: [], l: [], pos: {}, gew: 0, von: i === 0 && M.auftakt ? M.lang - M.auftakt : 0, lang: M.summen[i] });
    mel.forEach(function (e) { T[e.takt].r.push(e); }); bas.forEach(function (e) { if (T[e.takt]) T[e.takt].l.push(e); });
    T.forEach(function (t) {
      var zs = {}, vz = {};
      t.r.concat(t.l).forEach(function (e) { zs[e.tt] = 1; if (e.koepfe.some(function (x) { return x.zeig !== undefined; })) vz[e.tt] = 1; });
      var zeiten = Object.keys(zs).map(Number).sort(function (a, b) { return a - b; }), x = 0, ende = t.von + t.lang;
      zeiten.forEach(function (z, n) { if (vz[z]) x += 0.34; t.pos[z] = x; x += breit((n + 1 < zeiten.length ? zeiten[n + 1] : ende) - z) * (lied.dicht || 1); });
      t.gew = 0.55 + x + 0.1;
    });

    // ---------- Zeilenumbruch ----------
    var zeilen = [[]], summe = 0;
    T.forEach(function (t, nr) {
      if (zeilen[zeilen.length - 1].length && summe + t.gew > o.gewicht) { zeilen.push([]); summe = 0; }
      zeilen[zeilen.length - 1].push(nr); summe += t.gew;
    });
    // eine einsame kurze Schlusszeile vermeiden: den letzten Takt der Vorzeile mitnehmen
    if (zeilen.length > 1 && zeilen[zeilen.length - 1].length === 1 && zeilen[zeilen.length - 2].length > 2) zeilen[zeilen.length - 1].unshift(zeilen[zeilen.length - 2].pop());

    // ---------- Hoehen ----------
    function grenzen(liste, tief, hoch) { liste.forEach(function (e) { e.koepfe.forEach(function (x) { if (x.stufe < tief) tief = x.stufe; if (x.stufe > hoch) hoch = x.stufe; }); }); return [tief, hoch]; }
    var gr = grenzen(mel, 37, 45), gl = grenzen(bas, basL, basL + 8);
    var oberR = Math.max(2.7 * g, (gr[1] - 45) * g / 2 + 1.7 * g), unterR = Math.max(2.5 * g, (37 - gr[0]) * g / 2 + 1.7 * g);
    var oberL = Math.max(1.6 * g, (gl[1] - basL - 8) * g / 2 + 1.4 * g), unterL = Math.max(2.4 * g, (basL - gl[0]) * g / 2 + 1.7 * g);
    var y = 0.3 * g, Y = {};
    if (o.akkorde && M.akkorde.length) { Y.akk = y + 1.5 * g; y += 1.9 * g; }
    if (o.noten) { Y.rOben = y + oberR; Y.rUnten = Y.rOben + 4 * g; y = Y.rUnten + unterR; }
    else if (o.namen) { Y.name = y + 1.2 * g; y += 1.7 * g; }
    if (o.noten && o.namen) { Y.name = y + 0.5 * g; y += 1.5 * g; }
    if (bassAn) { Y.lOben = y + oberL; Y.lUnten = Y.lOben + 4 * g; y = Y.lUnten + unterL; }
    if (o.tab) { Y.tOben = y + (o.noten ? 1.1 * g : 0.9 * g); Y.tUnten = Y.tOben + 5 * tg; y = Y.tUnten + 1.3 * g; }
    var H = y + 0.3 * g;

    var zeileVon = [], zeileVonL = [], svgs = [], alleToene = [], alleLinks = [];

    zeilen.forEach(function (takte, znr) {
      var svg = el("svg", { viewBox: "0 0 " + W + " " + H, class: "ns-zeile", role: "img", "aria-label": lied.titel + ", Zeile " + (znr + 1) });
      var F = "currentColor", erste = znr === 0, letzte = znr === zeilen.length - 1;
      function linie(x1, y1, x2, y2, w, kl) { var l = el("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: F, "stroke-width": w || 0.12 * g }); if (kl) l.setAttribute("class", kl); svg.appendChild(l); return l; }
      function text(x, yy, s, gr, a) { var t = el("text", Object.assign({ x: x, y: yy, "font-size": gr, fill: F, "text-anchor": "middle" }, a || {}), s); svg.appendChild(t); return t; }
      var xL = bassAn ? 1.7 * g : 0.5 * g, x = xL;

      // ----- Kopf der Zeile: Schluessel, Vorzeichen, Taktart -----
      function schluessel(art, unten) {
        var G = el("g", { class: "ns-schluessel", stroke: F, fill: "none", "stroke-width": 4.4, "stroke-linecap": "round", "stroke-linejoin": "round" });
        if (art === "violin") {
          G.setAttribute("transform", "translate(" + (xL + 1.75 * g) + " " + (unten - g) + ") scale(" + g / 18 + ")");
          G.appendChild(el("path", { d: "M 3 3 C -9 3 -9 -14 3 -15 C 17 -16 21 2 13 13 C 5 23 -14 23 -20 9 C -26 -8 -10 -26 3 -38 C 15 -50 17 -68 9 -80 C 3 -89 -6 -82 -5 -68 C -4 -45 8 10 9 40 C 10 52 3 59 -5 55" }));
          G.appendChild(el("circle", { cx: -5, cy: 50, r: 5, fill: F, stroke: "none" }));
          if (o.gitarre) G.appendChild(el("text", { x: 2, y: 77, "text-anchor": "middle", "font-size": 16, "font-weight": 800, fill: F, stroke: "none" }, "8"));
        } else {
          G.setAttribute("transform", "translate(" + (xL + 0.6 * g) + " " + (unten - 3 * g) + ") scale(" + g / 21 + ")");
          G.appendChild(el("circle", { cx: 2, cy: 0, r: 6.5, fill: F, stroke: "none" }));
          G.appendChild(el("path", { d: "M 2 -2 C 2 -20 26 -24 36 -12 C 48 2 40 30 4 50", "stroke-width": 5 }));
          G.appendChild(el("circle", { cx: 50, cy: -9, r: 3.6, fill: F, stroke: "none" })); G.appendChild(el("circle", { cx: 50, cy: 9, r: 3.6, fill: F, stroke: "none" }));
        }
        svg.appendChild(G);
      }
      function tonart(x0, unten, basis) {                                           // basis = Stufe der untersten Linie (37 Violin-, 25 Bassschluessel)
        var folge = M.vz > 0 ? [45, 42, 46, 43, 40, 44, 41] : [41, 44, 40, 43, 39, 42, 38], n = Math.abs(M.vz), ab = basis === 37 ? 0 : 14;
        for (var q = 0; q < n; q++) text(x0 + (q + 0.5) * 0.95 * g, unten - (folge[q] - ab - basis) * g / 2 + (M.vz > 0 ? 0.62 : 0.42) * g, M.vz > 0 ? "♯" : "♭", 2.3 * g);
      }
      function taktart(x0, oben) {
        var a = { "font-weight": 800, "font-family": "Georgia,'Times New Roman',serif" };
        text(x0, oben + 1.82 * g, M.zaehler, 2.35 * g, a); text(x0, oben + 3.82 * g, M.nenner, 2.35 * g, a);
      }
      x = xL + (o.noten ? 3.5 * g : 2.4 * g);
      if (o.noten) {
        if (M.vz) { tonart(x, Y.rUnten, 37); if (bassAn) tonart(x, Y.lUnten, basL); x += Math.abs(M.vz) * 0.95 * g + 0.5 * g; }
        if (erste && o.taktart) { taktart(x + 0.9 * g, Y.rOben); if (bassAn) taktart(x + 0.9 * g, Y.lOben); x += 2.2 * g; }
      } else if (erste && o.taktart) { taktart(x + 0.7 * g, Y.tOben + (5 * tg - 4 * g) / 2); x += 2 * g; }
      var xStart = x + 0.3 * g, xR = W - 0.5 * g;

      // ----- Breite der Takte -----
      var gew = 0; takte.forEach(function (nr) { gew += T[nr].gew; });
      var einheit = (xR - xStart) / Math.max(gew, letzte && zeilen.length > 1 ? o.gewicht * 0.72 : letzte ? Math.min(o.gewicht, gew * 1.15) : gew);
      var xEnde = xStart + gew * einheit, x0 = xStart;
      takte.forEach(function (nr) { T[nr].x0 = x0; T[nr].breite = T[nr].gew * einheit; x0 += T[nr].breite; });
      function xVon(e) { return T[e.takt].x0 + (0.55 + T[e.takt].pos[e.tt]) * einheit; }

      // ----- Linien, Taktstriche -----
      var oben = o.noten ? Y.rOben : Y.tOben, unten = o.tab ? Y.tUnten : bassAn ? Y.lUnten : Y.rUnten;
      function system(yo) { for (var q = 0; q < 5; q++) linie(xL, yo + q * g, xEnde, yo + q * g, 0.1 * g); }
      if (o.noten) { system(Y.rOben); schluessel("violin", Y.rUnten); }
      if (bassAn) {
        system(Y.lOben); schluessel(basL === 37 ? "violin" : "bass", Y.lUnten);
        linie(xL, Y.rOben, xL, Y.lUnten, 0.14 * g);
        var ym = (Y.rOben + Y.lUnten) / 2, hh = Y.lUnten - Y.rOben, xb = xL - 0.45 * g;
        svg.appendChild(el("path", { d: "M " + xb + " " + Y.rOben + " C " + (xb - 1.5 * g) + " " + (Y.rOben + hh * 0.2) + " " + (xb + 0.5 * g) + " " + (Y.rOben + hh * 0.4) + " " + (xb - 0.95 * g) + " " + ym +
          " C " + (xb + 0.5 * g) + " " + (Y.rOben + hh * 0.6) + " " + (xb - 1.5 * g) + " " + (Y.rOben + hh * 0.8) + " " + xb + " " + Y.lUnten, fill: "none", stroke: F, "stroke-width": 0.26 * g, "stroke-linecap": "round" }));
      }
      if (o.tab) {
        for (var q = 0; q < 6; q++) linie(xL, Y.tOben + q * tg, xEnde, Y.tOben + q * tg, 0.09 * g, "ns-tablinie");
        ["T", "A", "B"].forEach(function (b, n) { text(xL + 1.15 * g, Y.tOben + (1.45 + n * 1.5) * tg, b, 1.75 * g, { "font-weight": 800, "font-family": "Georgia,serif" }); });
        if (o.noten) linie(xL, Y.rOben, xL, Y.tUnten, 0.14 * g); else linie(xL, Y.tOben, xL, Y.tUnten, 0.14 * g);
      }
      function strich(xs, dick) {
        if (o.noten) linie(xs, Y.rOben, xs, bassAn ? Y.lUnten : Y.rUnten, dick);
        if (o.tab) linie(xs, Y.tOben, xs, Y.tUnten, dick);
      }
      takte.forEach(function (nr, n) {
        var ende = T[nr].x0 + T[nr].breite, schluss = nr === M.takte - 1;
        if (schluss) { strich(ende - 0.45 * g, 0.12 * g); strich(ende - 0.12 * g, 0.38 * g); } else strich(ende, 0.12 * g);
        if (n === 0 && !erste) text(xL + 0.2 * g, oben - 0.5 * g, nr + (M.auftakt ? 0 : 1), 0.95 * g, { "text-anchor": "start", opacity: 0.65 });
      });

      // ----- eine Stimme zeichnen -----
      function stimme(liste, untenY, basis, istMelodie) {
        var mitteY = untenY - 2 * g, vorige = null, offen = [];
        function yVon(st) { return untenY - (st - basis) * g / 2; }
        takte.forEach(function (nr) {
          var ev = (istMelodie ? T[nr].r : T[nr].l), t = T[nr];
          // Balkengruppen: aufeinanderfolgende Achtel/Sechzehntel im selben Schlag
          var teil = M.nenner === 8 ? (M.zaehler % 3 === 0 && M.zaehler > 3 ? 1.5 : M.lang) : 1, gruppen = [], lauf = null;
          ev.forEach(function (e) {
            var kurz = !e.pause && e.dauer < 1, schlag = Math.floor((e.tt + 1e-9) / teil);
            if (kurz && lauf && lauf.schlag === schlag) lauf.e.push(e); else { lauf = kurz ? { schlag: schlag, e: [e] } : null; if (lauf) gruppen.push(lauf); }
            if (!kurz) lauf = null;
          });
          gruppen = gruppen.filter(function (G) { return G.e.length > 1; });
          gruppen.forEach(function (G) { var s = 0, n = 0; G.e.forEach(function (e) { e.gruppe = G; e.koepfe.forEach(function (x) { s += x.stufe; n++; }); }); G.auf = s / n < basis + 4; });

          ev.forEach(function (e) {
            var ganzerTakt = e.pause && ev.length === 1 && t.lang === M.lang, xx = ganzerTakt ? t.x0 + t.breite / 2 : xVon(e);
            var G = el("g", e.nr >= 0 ? { class: "ton", "data-nr": e.nr } : e.lnr >= 0 ? { class: "lton", "data-lnr": e.lnr } : {});
            svg.appendChild(G); e.G = G; e.x = xx;
            function L(x1, y1, x2, y2, w) { G.appendChild(el("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: F, "stroke-width": w || 0.12 * g, "stroke-linecap": "butt" })); }
            if (e.pause) { pause(G, xx, mitteY, ganzerTakt ? 4 : e.dauer); return; }
            var st = e.koepfe.map(function (x) { return x.stufe; }), tief = Math.min.apply(null, st), hoch = Math.max.apply(null, st), mittel = (tief + hoch) / 2;
            var auf = e.gruppe ? e.gruppe.auf : mittel < basis + 4;
            e.auf = auf; e.yTief = yVon(tief); e.yHoch = yVon(hoch);
            // Hilfslinien
            for (var s = basis - 2; s >= tief; s -= 2) L(xx - 1.05 * g, yVon(s), xx + 1.05 * g, yVon(s));
            for (s = basis + 10; s <= hoch; s += 2) L(xx - 1.05 * g, yVon(s), xx + 1.05 * g, yVon(s));
            // Koepfe; bei Sekunden weicht ein Kopf auf die andere Seite des Halses aus
            var folge = e.koepfe.slice().sort(function (a, b) { return auf ? a.stufe - b.stufe : b.stufe - a.stufe; }), vor = null, rechts = false, nv = 0;
            folge.forEach(function (x) {
              x.weg = !!(vor && Math.abs(x.stufe - vor.stufe) === 1 && !vor.weg); vor = x;
              var kx = xx + (x.weg ? (auf ? 2 * rx - 0.1 * g : -2 * rx + 0.1 * g) : 0), ky = yVon(x.stufe), hohl = e.dauer >= 2, ganz = e.dauer >= 4;
              if (x.weg && auf) rechts = true;
              G.appendChild(el("ellipse", { cx: kx, cy: ky, rx: (ganz ? 0.74 : 0.62) * g - (hohl ? 0.08 * g : 0), ry: (ganz ? 0.44 : 0.45) * g - (hohl ? 0.08 * g : 0), transform: ganz ? "" : "rotate(-20 " + kx + " " + ky + ")",
                fill: hohl ? "none" : F, stroke: F, "stroke-width": hohl ? 0.17 * g : 0 }));
              if (x.zeig !== undefined) { G.appendChild(el("text", { x: xx - 1.55 * g - (nv % 2) * 0.9 * g, y: ky + (x.zeig < 0 ? 0.45 : 0.62) * g, "font-size": 2.2 * g, fill: F, "text-anchor": "middle" }, x.zeig > 0 ? "♯" : x.zeig < 0 ? "♭" : "♮")); nv++; }
            });
            if (PUNKT[e.dauer]) e.koepfe.forEach(function (x) { G.appendChild(el("circle", { cx: xx + (rechts ? 2.55 : 1.35) * g, cy: yVon(x.stufe) - ((x.stufe - basis) % 2 === 0 ? g / 2 : 0), r: 0.19 * g, fill: F })); });
            // Hals und Faehnchen (Noten in einer Balkengruppe bekommen ihren Hals mit dem Balken)
            if (e.dauer < 4 && !e.gruppe) {
              var xs = auf ? xx + rx - 0.06 * g : xx - rx + 0.06 * g, ye = auf ? Math.min(e.yHoch - 3.4 * g, mitteY) : Math.max(e.yTief + 3.4 * g, mitteY);
              L(xs, auf ? e.yTief - 0.15 * g : e.yHoch + 0.15 * g, xs, ye, 0.13 * g);
              if (e.dauer < 1) for (var fz = 0; fz < (e.dauer <= 0.25 ? 2 : 1); fz++) {
                var yf = ye + (auf ? 1 : -1) * fz * 0.8 * g, v = auf ? 1 : -1;
                G.appendChild(el("path", { d: "M " + xs + " " + yf + " c " + 0.1 * g + " " + 0.9 * g * v + " " + 1.05 * g + " " + 1.1 * g * v + " " + 0.75 * g + " " + 2.3 * g * v, fill: "none", stroke: F, "stroke-width": 0.17 * g, "stroke-linecap": "round" }));
              }
            }
            if (istMelodie) {
              if (o.namen && Y.name && !e.geb) G.appendChild(el("text", { x: xx, y: Y.name + 0.4 * g, "text-anchor": "middle", "font-size": 1.15 * g, "font-weight": 700, fill: F, class: "ns-name" }, e.name));
            }
          });

          // Balken
          gruppen.forEach(function (Gr) {
            var E = Gr.e, auf = Gr.auf, a = E[0], b = E[E.length - 1], v = auf ? -1 : 1;
            function xs(e) { return auf ? e.x + rx - 0.06 * g : e.x - rx + 0.06 * g; }
            function spitze(e) { return auf ? e.yHoch - 3.3 * g : e.yTief + 3.3 * g; }
            var dy = Math.max(-1.1 * g, Math.min(1.1 * g, spitze(b) - spitze(a))), steig = dy / (xs(b) - xs(a)), y0 = spitze(a), rueck = 0;
            E.forEach(function (e) { var soll = auf ? e.yHoch - 2.7 * g : e.yTief + 2.7 * g, ist = y0 + (xs(e) - xs(a)) * steig, d = soll - ist; if (auf ? d < rueck : d > rueck) rueck = d; });
            y0 += rueck;
            function yB(xp) { return y0 + (xp - xs(a)) * steig; }
            function balken(x1, x2, stufe) {
              var d = stufe * 0.78 * g * -v, h = 0.48 * g * -v;
              svg.appendChild(el("polygon", { points: [x1, yB(x1) + d, x2, yB(x2) + d, x2, yB(x2) + d + h, x1, yB(x1) + d + h].join(" "), fill: F }));
            }
            E.forEach(function (e) { e.G.appendChild(el("line", { x1: xs(e), y1: auf ? e.yTief - 0.15 * g : e.yHoch + 0.15 * g, x2: xs(e), y2: yB(xs(e)), stroke: F, "stroke-width": 0.13 * g })); });
            balken(xs(a) - 0.06 * g, xs(b) + 0.06 * g, 0);
            E.forEach(function (e, n) {                                               // zweiter Balken fuer Sechzehntel
              if (e.dauer > 0.25) return;
              var nach = E[n + 1], vorE = E[n - 1];
              if (nach && nach.dauer <= 0.25) balken(xs(e), xs(nach), 1);
              else if (!(vorE && vorE.dauer <= 0.25)) balken(vorE ? xs(e) - 0.85 * g : xs(e), vorE ? xs(e) : xs(e) + 0.85 * g, 1);
            });
          });
        });
        // Haltebogen
        var reihe = []; takte.forEach(function (nr) { reihe = reihe.concat(istMelodie ? T[nr].r : T[nr].l); });
        reihe.forEach(function (e, n) {
          function bogen(x1, x2, auf, yy) {
            var v = auf ? 1 : -1, y1 = yy + v * 0.85 * g;
            svg.appendChild(el("path", { d: "M " + x1 + " " + y1 + " Q " + (x1 + x2) / 2 + " " + (y1 + v * 1.25 * g) + " " + x2 + " " + y1, fill: "none", stroke: F, "stroke-width": 0.15 * g, "stroke-linecap": "round" }));
          }
          if (e.pause) return;
          if (e.bind) e.koepfe.forEach(function (x) { bogen(e.x + 0.5 * g, reihe[n + 1] ? reihe[n + 1].x - 0.5 * g : xEnde - 0.2 * g, e.auf, yVon(x.stufe)); });
          if (e.geb && n === 0) e.koepfe.forEach(function (x) { bogen(xStart - 0.4 * g, e.x - 0.5 * g, e.auf, yVon(x.stufe)); });
        });
      }
      // Pausenzeichen (dauer in Schlaegen), vereinfacht gezeichnet
      function pause(G, xx, mitteY, dauer) {
        var a = { stroke: F, fill: "none", "stroke-width": 0.24 * g, "stroke-linecap": "round", "stroke-linejoin": "round" };
        if (dauer >= 4) { G.appendChild(el("rect", { x: xx - 0.75 * g, y: mitteY - g, width: 1.5 * g, height: 0.55 * g, fill: F })); return; }
        if (dauer >= 2) { G.appendChild(el("rect", { x: xx - 0.75 * g, y: mitteY - 0.55 * g, width: 1.5 * g, height: 0.55 * g, fill: F })); if (dauer === 3) G.appendChild(el("circle", { cx: xx + 1.25 * g, cy: mitteY - 0.5 * g, r: 0.19 * g, fill: F })); return; }
        if (dauer >= 1) {
          G.appendChild(el("path", Object.assign({ d: "M " + (xx - 0.3 * g) + " " + (mitteY - 1.5 * g) + " L " + (xx + 0.4 * g) + " " + (mitteY - 0.55 * g) + " L " + (xx - 0.35 * g) + " " + (mitteY + 0.2 * g) + " L " + (xx + 0.45 * g) + " " + (mitteY + 1.0 * g) +
            " C " + (xx - 0.5 * g) + " " + (mitteY + 0.55 * g) + " " + (xx - 0.75 * g) + " " + (mitteY + 1.25 * g) + " " + (xx + 0.05 * g) + " " + (mitteY + 1.65 * g) }, a)));
          if (dauer === 1.5) G.appendChild(el("circle", { cx: xx + 1.05 * g, cy: mitteY - 0.5 * g, r: 0.19 * g, fill: F }));
          return;
        }
        for (var n = 0; n < (dauer <= 0.25 ? 2 : 1); n++) {
          var yy = mitteY - 0.45 * g + n * g, xo = xx - n * 0.25 * g;
          G.appendChild(el("circle", { cx: xo - 0.4 * g, cy: yy, r: 0.3 * g, fill: F }));
          G.appendChild(el("path", Object.assign({ d: "M " + (xo - 0.35 * g) + " " + (yy + 0.2 * g) + " Q " + (xo + 0.2 * g) + " " + (yy + 0.3 * g) + " " + (xo + 0.55 * g) + " " + (yy - 0.3 * g) }, a)));
        }
        G.appendChild(el("line", { x1: xx + 0.55 * g, y1: mitteY - 0.75 * g, x2: xx - 0.05 * g - (dauer <= 0.25 ? 0.25 * g : 0), y2: mitteY + (dauer <= 0.25 ? 2.1 : 1.2) * g, stroke: F, "stroke-width": 0.2 * g, "stroke-linecap": "round" }));
        if (dauer === 0.75) G.appendChild(el("circle", { cx: xx + 1.05 * g, cy: mitteY - 0.5 * g, r: 0.19 * g, fill: F }));
      }

      if (o.noten) stimme(mel, Y.rUnten, 37, true);
      if (bassAn) stimme(bas, Y.lUnten, basL, false);

      // ----- Tabulatur, Tonnamen ohne Noten -----
      takte.forEach(function (nr) {
        T[nr].r.forEach(function (e) {
          if (e.pause) return;
          var xx = xVon(e), G = e.G && o.noten ? e.G : el("g", e.nr >= 0 ? { class: "ton", "data-nr": e.nr } : {});
          if (!G.parentNode) svg.appendChild(G);
          if (o.tab && o.lage) {
            var lg = o.lage(e.nr); if (!lg) return;
            var ty = Y.tOben + (5 - lg.s) * tg, s = String(lg.f);
            if (e.geb) return;
            G.appendChild(el("rect", { x: xx - (s.length > 1 ? 0.95 : 0.62) * g, y: ty - 0.72 * g, width: (s.length > 1 ? 1.9 : 1.24) * g, height: 1.44 * g, rx: 0.5 * g, class: "ns-hg" }));
            G.appendChild(el("text", { x: xx, y: ty + 0.5 * g, "text-anchor": "middle", "font-size": 1.4 * g, "font-weight": 800, fill: F }, s));
          }
          if (!o.noten && o.namen && !e.geb) G.appendChild(el("text", { x: xx, y: Y.name, "text-anchor": "middle", "font-size": 1.15 * g, "font-weight": 700, fill: F, class: "ns-name", opacity: 0.75 }, e.name));
        });
      });

      // ----- Akkordnamen -----
      if (Y.akk) M.akkorde.forEach(function (a) {
        if (takte.indexOf(a.takt) < 0) return;
        text(T[a.takt].x0 + (0.55 + T[a.takt].pos[a.tt]) * einheit - 0.6 * g, Y.akk, a.name, 1.5 * g, { "text-anchor": "start", "font-weight": 800, class: "ns-akk" });
      });

      svgs.push(svg);
      [].forEach.call(svg.querySelectorAll(".ton"), function (G) { var nr = +G.getAttribute("data-nr"); zeileVon[nr] = znr; (alleToene[nr] = alleToene[nr] || []).push(G); });
      [].forEach.call(svg.querySelectorAll(".lton"), function (G) { var nr = +G.getAttribute("data-lnr"); if (zeileVonL[nr] === undefined) zeileVonL[nr] = znr; (alleLinks[nr] = alleLinks[nr] || []).push(G); });
    });

    return {
      zeilen: svgs, zeileVon: zeileVon, zeileVonL: zeileVonL, toene: M.toene.length, links: alleLinks.length,
      // Toene vor pos als gespielt faerben, den Ton pos als naechsten (ohneJetzt: der naechste Ton ist noch nicht dran und bleibt ungefaerbt)
      markiere: function (pos, ohneFertig, ohneJetzt) {
        alleToene.forEach(function (liste, nr) { liste.forEach(function (G) { G.setAttribute("class", "ton" + (nr === pos && !ohneJetzt ? " jetzt" : nr < pos && !ohneFertig ? " fertig" : "")); }); });
      },
      // dasselbe fuer die linke Hand: pos zaehlt ihre Anschlaege (ein Griff aus mehreren Toenen ist ein Anschlag)
      markiereLinks: function (pos, ohneFertig, ohneJetzt) {
        alleLinks.forEach(function (liste, nr) { liste.forEach(function (G) { G.setAttribute("class", "lton" + (nr === pos && !ohneJetzt ? " jetzt" : nr < pos && !ohneFertig ? " fertig" : "")); }); });
      }
    };
  }

  // ---------- Liedblatt: Griffbilder, Text mit Akkorden, Akkordfolge ----------
  function liedblatt(lied, opt) {
    stil();
    opt = opt || {};
    var M = LIEDER.lesen(lied), d = document.createElement("div"), A = window.AKKORDE; d.className = "ns-blatt";
    function p(kl, html) { var e = document.createElement("div"); e.className = kl; e.innerHTML = html; d.appendChild(e); return e; }
    if (A && M.namen.length && opt.griffe !== false) {
      var box = p("ns-griffe", "");
      M.namen.forEach(function (n) {
        if (!A.liste[n]) return;
        var f = document.createElement("figure"), leicht = !!A.liste[n].leicht && opt.leicht !== false; f.setAttribute("data-akk", n);
        f.innerHTML = "<b>" + n + "</b>" + A.svg(n, leicht) + "<figcaption>" + A.griff(n, leicht).n + "</figcaption>"; box.appendChild(f);
      });
    }
    if (lied.text) {
      var t = p("ns-text", "");
      lied.text.forEach(function (zeile) {
        var z = document.createElement("div"); z.className = "ns-zl";
        var teile = zeile.split(/(\[[^\]]+\])/), akk = "";
        teile.forEach(function (s) {
          if (/^\[.+\]$/.test(s)) { if (akk) seg(akk, ""); akk = s.slice(1, -1); return; }
          if (s === "" && !akk) return;
          seg(akk, s); akk = "";
        });
        if (akk) seg(akk, "");
        function seg(a, s) { var sp = document.createElement("span"); sp.className = "ns-sg"; var b = document.createElement("b"); b.textContent = a || " "; var x = document.createElement("span"); x.textContent = s || " "; sp.appendChild(b); sp.appendChild(x); z.appendChild(sp); }
        t.appendChild(z);
      });
    }
    if (lied.strophen && opt.strophen !== false) {                   // weitere Strophen: nur der Text, die Akkorde bleiben wie in der ersten
      lied.strophen.forEach(function (zeilen, nr) {
        var s = p("ns-strophe", "<b>" + (nr + 2) + ".</b><div></div>");
        zeilen.forEach(function (z) { var e = document.createElement("div"); e.textContent = z.replace(/\[[^\]]+\]/g, ""); s.lastChild.appendChild(e); });
      });
    }
    if (M.akkorde.length) {
      p("ns-klein", "Akkordfolge, ein Kästchen je Takt (" + lied.takt + "-Takt)" + (M.auftakt ? "; das Lied beginnt mit einem Auftakt vor dem ersten Kästchen" : "") + ":");
      var s = "", je = LIEDER.akkordeJeTakt(lied);
      je.forEach(function (liste, nr) { if (nr === 0 && M.auftakt) return; s += "<span>" + (liste.map(function (a) { return a.name; }).join(" · ") || "<i>–</i>") + "</span>"; });
      p("ns-schema", s);
      if (A && A.muster[lied.takt] && opt.muster !== false) {
        var m = "<div class='ns-klein'>Schlagmuster dazu (↓ Abschlag, ↑ Aufschlag), je Takt einmal:</div>";
        A.muster[lied.takt].forEach(function (mu) { m += "<span class='ns-muster'>" + mu.z.map(function (z, n) { return "<span>" + (mu.s[n] || "·") + "</span><small>" + (z === "und" ? "+" : z) + "</small>"; }).join("") + "</span>"; });
        p("ns-muster-box", m);
      }
    }
    if (lied.dazu && opt.dazu !== false) lied.dazu.forEach(function (z) { var e = p("ns-dazu", ""); e.textContent = z; });
    return d;
  }

  return { zeichne: zeichne, liedblatt: liedblatt, stil: stil };
})();
