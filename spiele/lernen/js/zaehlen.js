// zaehlen.js — Mampfi zaehlt: fuenf Aufgabenarten rund ums Zaehlen und um die Zahlenreihe, je Runde gemischt.
//   gib       "Mampfi moechte genau 7 Kekse." Kekse einzeln antippen (jeder fliegt in Mampfis Mund, es wird laut mitgezaehlt), dann auf den Haken.
//             Zu viele: Mampfi platzt fast, alles kommt zurueck. Zu wenige: weiterfuettern.
//   wieviele  Menge bestimmen: verstreut (bis 10), in Zehnerfeldern (bis 30), in Zehnerschachteln und Einzelnen (bis 100). Antippen zaehlt mit.
//   reihe     Mampfi huepft ueber fuenf Zahlensteine, eine Zahl fehlt. Schritte +1, −1, +2, +5, +10 und rueckwaerts, je nach Stufe.
//   mehr      Wer hat mehr (oder weniger)? Zwei Teller mit Bildern, ab Stufe 3 zwei Zahlen (auch Zahlendreher wie 47 und 74).
//   ordnen    Vier Zahlen der Groesse nach antippen.
// Stufen siehe STUFEN; Stufenwechsel ueber LERNEN.fortschritt. Die Aufgaben selbst (ohne Anzeige) macht aufgabe(art, stufe); das prueft tests/pruefe.mjs.
// Kein Modul; globales Objekt ZAEHLEN.

var ZAEHLEN = {
  STUFEN: ["Zählen bis 10", "Zählen bis 20, Zahlenreihe bis 12", "Vorwärts und rückwärts bis 20, Zahlen ordnen",
    "Bis 30, auch über den Zehner; Zweierschritte", "Zahlen bis 100: Zehner und Einer, Zehner- und Fünferschritte",
    "Bis 100 vorwärts und rückwärts, Zahlendreher (47 und 74)"],
  FREUNDE: [["🦔", "Der Igel", "The hedgehog"], ["🐿️", "Das Eichhörnchen", "The squirrel"], ["👵", "Oma", "Grandma"], ["👨", "Papa", "Dad"]],
  RUNDE: 5, MAX: 6, nr: 0, gut: 0, a: null, erster: true, frei: false, zaehler: 0, fehler: 0, benutzt: {}, letzteArt: "", gehabt: [],
  // Je Stufe: [Art, Anteil]
  MIX: [null,
    [["gib", 0.45], ["wieviele", 0.35], ["mehr", 0.2]],
    [["gib", 0.3], ["wieviele", 0.25], ["reihe", 0.3], ["mehr", 0.15]],
    [["reihe", 0.35], ["ordnen", 0.2], ["gib", 0.15], ["wieviele", 0.15], ["mehr", 0.15]],
    [["reihe", 0.35], ["wieviele", 0.25], ["ordnen", 0.2], ["mehr", 0.2]],
    [["reihe", 0.35], ["wieviele", 0.3], ["mehr", 0.2], ["ordnen", 0.15]],
    [["reihe", 0.4], ["wieviele", 0.2], ["mehr", 0.2], ["ordnen", 0.2]]],

  schluessel: function () { return "zaehlen"; },
  stand: function () { return LERNEN.lies("zaehlen", { stufe: 2 }); },
  z: function (lo, hi) { return lo + Math.floor(Math.random() * (hi - lo + 1)); },

  // ---------- Aufgaben ausdenken (ohne Anzeige) ----------
  ARTEN: {
    gib: function (s, z) {
      var n = s <= 1 ? z(3, 10) : s === 2 ? z(5, 15) : z(8, 20);
      return { n: n, vorrat: Math.min(s <= 1 ? 15 : 25, n + z(2, 5)), loesung: n };
    },
    wieviele: function (s, z) {
      var n, form;
      if (s <= 1) { n = z(3, 10); form = "wild"; }
      else if (s === 2) { n = z(6, 20); form = n <= 10 && Math.random() < 0.5 ? "wild" : "feld"; }
      else if (s === 3) { n = z(11, 20); form = "feld"; }
      else if (s === 4) { n = z(12, 30); form = "feld"; }
      else { n = s === 5 ? z(20, 69) : z(30, 99); form = "pack"; }
      return { n: n, form: form, loesung: n };
    },
    reihe: function (s, z) {
      var schritt, start, luecke = z(0, 4), wahl;
      if (s <= 2) { schritt = 1; start = z(1, 8); luecke = z(2, 4); }
      else if (s === 3) { schritt = Math.random() < 0.5 ? 1 : -1; start = schritt > 0 ? z(0, 16) : z(4, 20); }
      else if (s === 4) {
        if (Math.random() < 0.5) { schritt = 2; start = z(0, 12); }
        else { schritt = Math.random() < 0.5 ? 1 : -1; var zehner = LERNEN.zufall([10, 20, 30]); start = schritt > 0 ? zehner - z(1, 4) : zehner + z(0, 3); if (start + 4 * schritt > 30) start = 26; }
      } else if (s === 5) {
        wahl = LERNEN.zufall(["10", "10", "5", "5", "2", "-1"]);
        if (wahl === "10") { schritt = 10; start = 10 * z(0, 6); }
        else if (wahl === "5") { schritt = 5; start = 5 * z(0, 8); }
        else if (wahl === "2") { schritt = 2; start = z(10, 40); }
        else { schritt = -1; start = 10 * z(3, 6) + z(1, 3); }
      } else {
        wahl = LERNEN.zufall(["1", "-1", "-10", "-2", "-5", "10x", "5"]);
        if (wahl === "1") { schritt = 1; start = 10 * z(3, 9) - z(1, 4); if (start + 4 > 100) start = 96; }
        else if (wahl === "-1") { schritt = -1; start = 10 * z(3, 10) + z(0, 3); if (start > 100) start = 100; }
        else if (wahl === "-10") { schritt = -10; start = 10 * z(5, 10); }
        else if (wahl === "-2") { schritt = -2; start = z(12, 40); }
        else if (wahl === "-5") { schritt = -5; start = 5 * z(5, 12); }
        else if (wahl === "10x") { schritt = 10; start = z(1, 9) + 10 * z(0, 4); }       // 3, 13, 23, 33, 43
        else { schritt = 5; start = 5 * z(4, 16); }
      }
      var zahlen = [];
      for (var i = 0; i < 5; i++) zahlen.push(start + i * schritt);
      return { schritt: schritt, zahlen: zahlen, luecke: luecke, loesung: zahlen[luecke] };
    },
    mehr: function (s, z) {
      var a, b, form = s <= 2 ? "bild" : "zahl", n = 0;
      do {
        if (s <= 1) { a = z(1, 6); b = z(1, 6); if (Math.abs(a - b) < 2) a = b; }
        else if (s === 2) { a = z(3, 10); b = z(3, 10); }
        else if (s === 3) { a = z(2, 20); b = z(2, 20); }
        else if (s === 4) { a = z(8, 30); var ab = LERNEN.zufall([-3, -2, -1, 1, 2, 3, 10, -10]); b = a + ab > 30 ? a - ab : a + ab; }
        else {
          var r = Math.random(), ze = z(1, 9), e = z(0, 9);
          if (r < 0.4 && ze !== e && e > 0) { a = ze * 10 + e; b = e * 10 + ze; }                 // Zahlendreher
          else if (r < 0.7) { a = ze * 10 + e; b = ze * 10 + z(0, 9); }                           // gleicher Zehner
          else { a = ze * 10 + z(8, 9); b = ze * 10 + 10 + z(0, 2); if (Math.random() < 0.5) { var t = a; a = b; b = t; } }   // ueber den Zehner
        }
      } while ((a === b || a < 1 || b < 1 || a > 100 || b > 100) && ++n < 50);
      if (a === b) b = a + 1;
      var frage = s >= 3 && Math.random() < 0.35 ? "weniger" : "mehr";
      return { a: a, b: b, form: form, frage: frage, loesung: frage === "mehr" ? Math.max(a, b) : Math.min(a, b) };
    },
    ordnen: function (s, z) {
      var max = s <= 3 ? 20 : s === 4 ? 30 : 100, zahlen = [], n = 0, rund = s === 5 && Math.random() < 0.4;
      while (zahlen.length < 4 && ++n < 200) { var x = rund ? 10 * z(1, 10) : z(s >= 5 ? 10 : 0, max); if (zahlen.indexOf(x) < 0) zahlen.push(x); }
      var ab = s >= 6 && Math.random() < 0.35, soll = zahlen.slice().sort(function (p, q) { return ab ? q - p : p - q; });
      if (zahlen.join() === soll.join()) zahlen.reverse();
      return { zahlen: zahlen, soll: soll, ab: ab, loesung: soll[0] };
    }
  },
  // Art fuer die naechste Aufgabe: nach den Anteilen der Stufe, aber nicht zweimal hintereinander dieselbe und keine oefter als zweimal je Runde
  waehleArt: function (stufe) {
    var self = this, mix = this.MIX[stufe].filter(function (m) { return m[0] !== self.letzteArt && (self.benutzt[m[0]] || 0) < 2; });
    if (!mix.length) mix = this.MIX[stufe];
    var summe = mix.reduce(function (s, m) { return s + m[1]; }, 0), r = Math.random() * summe;
    for (var i = 0; i < mix.length; i++) { if (r < mix[i][1]) return mix[i][0]; r -= mix[i][1]; }
    return mix[mix.length - 1][0];
  },
  aufgabe: function (art, stufe) {
    var t = this.ARTEN[art](Math.min(this.MAX, Math.max(1, stufe)), this.z);
    t.art = art;
    return t;
  },
  // Drei Zahlen zur Auswahl: die richtige und zwei naheliegende falsche
  auswahl: function (t) {
    var l = t.loesung, opt = [l], typisch = [], kand = [l + 1, l - 1, l + 2, l - 2];
    if (t.art === "wieviele" && t.form === "pack") {
      var dreher = (l % 10) * 10 + Math.floor(l / 10);
      if (l % 10) typisch.push(dreher); typisch.push(l + 10, l - 10);
    } else if (t.art === "wieviele" && l > 10) typisch.push(l + 10, l - 10);
    if (t.art === "reihe") {
      kand = [l + t.schritt, l - t.schritt, l + 1, l - 1, l + 2, l - 2];
      if (Math.abs(t.schritt) === 1) typisch.push(l + 10, l - 10);
    }
    var gut = function (x) { return x >= 0 && x <= 100 && x !== l && opt.indexOf(x) < 0 && (t.art !== "reihe" || t.zahlen.indexOf(x) < 0); };
    typisch = LERNEN.mische(typisch.filter(gut));
    if (typisch.length && Math.random() < 0.7) opt.push(typisch[0]);
    kand = LERNEN.mische(kand.filter(gut)).concat(typisch);
    for (var k = 0; k < kand.length && opt.length < 3; k++) if (gut(kand[k])) opt.push(kand[k]);
    for (var d = 3; opt.length < 3 && d <= 100; d++) { if (gut(l + d)) opt.push(l + d); else if (gut(l - d)) opt.push(l - d); }   // am Rand des Zahlenraums
    return LERNEN.mische(opt);
  },

  // ---------- Ablauf ----------
  start: function () {
    this.nr = 0; this.gut = 0; this.benutzt = {}; this.letzteArt = ""; this.gehabt = [];
    LERNEN.zeige("zaehlen"); LERNEN.punkte(0);
    var m = LERNEN.el("zaMampfi");
    if (!m.querySelector("svg")) { MAMPFI.einsetzen(m); m.onclick = function () { MAMPFI.kitzeln(m); }; }
    this.neu();
  },
  neu: function () {
    var stufe = Math.min(this.MAX, Math.max(1, this.stand().stufe)), art = this.waehleArt(stufe), t, n = 0;
    LERNEN.zeigeStufe(stufe);
    do { t = this.aufgabe(art, stufe); } while (this.gehabt.indexOf(art + t.loesung) >= 0 && ++n < 20);   // in einer Runde nicht zweimal dieselbe Aufgabe
    this.gehabt.push(art + t.loesung); this.letzteArt = art; this.benutzt[art] = (this.benutzt[art] || 0) + 1;
    t.essen = LERNEN.zufall(FUETTERN.ESSEN); t.freund = LERNEN.zufall(this.FREUNDE);
    this.a = t; this.erster = true; this.frei = true; this.zaehler = 0; this.fehler = 0;
    var m = LERNEN.el("zaMampfi");
    m.style.transition = "none"; m.style.transform = ""; void m.offsetWidth; m.style.transition = "";   // ohne Gleiten zurueck: sonst ragt er nach der Zahlenreihe kurz ueber den Rand
    MAMPFI.ruhe(m, null);
    LERNEN.el("zaSzene").className = "za-szene art-" + art + (t.form ? " form-" + t.form : "");
    LERNEN.el("zaFeld").innerHTML = ""; LERNEN.el("zaOpt").innerHTML = ""; LERNEN.el("zaOpt").className = "optionen zahlen";
    this["zeige_" + art](t);
  },
  name: function (t) { return LERNEN.sprache === "en" ? t.essen[2] : t.essen[1]; },
  text: function (anzeige, gesprochen) { LERNEN.el("zaText").textContent = anzeige; return LERNEN.sag(gesprochen || anzeige); },
  zahlKnoepfe: function (t) {
    var self = this, ob = LERNEN.el("zaOpt");
    this.auswahl(t).forEach(function (o) {
      var b = document.createElement("button");
      b.className = "opt"; b.textContent = o; b.setAttribute("data-z", o);
      b.onclick = function () { self.tippZahl(o, b); };
      ob.appendChild(b);
    });
  },
  ding: function (bild) { var d = document.createElement("button"); d.className = "ding"; d.textContent = bild; return d; },
  // Zehnerfelder mit n Bildern (wie beim Fuettern)
  zehnerfelder: function (n, bild, beiTipp) {
    var box = document.createElement("div"), felder = Math.max(1, Math.ceil(n / 10));
    box.className = "zehnerfelder";
    for (var f = 0; f < felder; f++) {
      var zf = document.createElement("div"); zf.className = "zehner";
      for (var i = 0; i < 10; i++) {
        var c = document.createElement("div"); c.className = "zelle";
        if (f * 10 + i < n) { var d = this.ding(bild); if (beiTipp) d.onclick = (function (el) { return function () { beiTipp(el); }; })(d); c.appendChild(d); }
        zf.appendChild(c);
      }
      box.appendChild(zf);
    }
    return box;
  },
  zaehle: function (d, schritt) {
    if (d.classList.contains("gezaehlt")) return;
    this.zaehler += schritt || 1;
    d.classList.add("gezaehlt"); d.setAttribute("data-n", this.zaehler);
    TOENE.tipp(); LERNEN.sagNur(String(this.zaehler));
  },

  // ---- gib: genau n verfuettern ----
  zeige_gib: function (t) {
    var W = LERNEN.W(), self = this, m = LERNEN.el("zaMampfi"), feld = LERNEN.el("zaFeld");
    var teller = document.createElement("div"); teller.className = "zehner teller";
    for (var i = 0; i < t.vorrat; i++) {
      var c = document.createElement("div"), d = this.ding(t.essen[0]); c.className = "zelle";
      d.onclick = (function (el, zelle) { return function () { self.fuettere(el, zelle); }; })(d, c);
      c.appendChild(d); teller.appendChild(c);
    }
    var zahl = document.createElement("div"); zahl.className = "za-zaehler"; zahl.id = "zaZahl"; zahl.textContent = "0";
    feld.appendChild(zahl); feld.appendChild(teller);
    var ob = LERNEN.el("zaOpt"), b = document.createElement("button");
    ob.className = "optionen n1"; b.className = "opt fertig-knopf"; b.textContent = "✓"; b.setAttribute("aria-label", "Fertig");
    b.onclick = function () { self.pruefeGib(); };
    ob.appendChild(b);
    MAMPFI.ruhe(m, "offen");
    this.text(W.saetze.zaGib(t.n, t.essen[0]), W.saetze.zaGib(t.n, this.name(t)) + " " + W.saetze.zaGibWie);
  },
  fuettere: function (d, zelle) {
    if (!this.frei || zelle.classList.contains("kruemel")) return;
    var m = LERNEN.el("zaMampfi"), zahl = LERNEN.el("zaZahl");
    this.zaehler++;
    LERNEN.fliege(d, m, 380, function () { TOENE.mampf(); });
    zelle.classList.add("kruemel");
    zahl.textContent = this.zaehler; zahl.classList.remove("plopp"); void zahl.offsetWidth; zahl.classList.add("plopp");
    MAMPFI.setze(m, "kaut", 500);
    LERNEN.sagNur(String(this.zaehler));
  },
  pruefeGib: function () {
    if (!this.frei) return;
    var t = this.a, W = LERNEN.W(), m = LERNEN.el("zaMampfi"), self = this;
    if (this.zaehler === t.n) { this.richtig(W.saetze.zaGibRichtig(t.n, this.name(t)), LERNEN.el("zaOpt").firstChild, Math.random() < 0.4 ? "ruelps" : ""); return; }
    this.erster = false; TOENE.falsch();
    if (this.zaehler < t.n) { MAMPFI.sagt(m, "zuwenig", "verwirrt", 1300); LERNEN.sagNur(W.saetze.zaGibWenig(this.zaehler, t.n)); return; }
    this.frei = false; MAMPFI.platzt(m);                                  // zu viele: alles zurueck auf den Teller
    var p = LERNEN.sagNur(W.saetze.zaGibViel(this.zaehler, t.n));
    LERNEN.spaeter(function () {
      Array.prototype.forEach.call(LERNEN.el("zaFeld").querySelectorAll(".zelle"), function (c) { c.classList.remove("kruemel"); c.firstChild.classList.add("neu"); });
      self.zaehler = 0; LERNEN.el("zaZahl").textContent = "0";
    }, 900);
    LERNEN.nachAnsage(p, function () { self.frei = true; LERNEN.sag(W.saetze.zaGib(t.n, self.name(t))); }, 200);
  },

  // ---- wieviele: Menge bestimmen ----
  zeige_wieviele: function (t) {
    var W = LERNEN.W(), self = this, feld = LERNEN.el("zaFeld"), bild = t.essen[0], i;
    var tipp = function (el) { self.zaehle(el); };
    if (t.form === "wild") {                                             // verstreut: n Bilder auf zufaelligen Plaetzen eines Rasters
      var zeilen = Math.ceil(t.n / 4) + 1, plaetze = [], wiese = document.createElement("div");
      wiese.className = "za-wiese";
      for (i = 0; i < zeilen * 5; i++) plaetze.push(i);
      LERNEN.mische(plaetze); plaetze = plaetze.slice(0, t.n).sort(function (p, q) { return p - q; });
      plaetze.forEach(function (p) {
        var d = self.ding(bild);
        d.style.gridColumn = String(p % 5 + 1); d.style.gridRow = String(Math.floor(p / 5) + 1);
        d.style.transform = "translate(" + (Math.random() * 14 - 7).toFixed(0) + "px," + (Math.random() * 10 - 5).toFixed(0) + "px) rotate(" + (Math.random() * 24 - 12).toFixed(0) + "deg)";
        d.onclick = function () { tipp(d); };
        wiese.appendChild(d);
      });
      feld.appendChild(wiese);
    } else if (t.form === "feld") feld.appendChild(this.zehnerfelder(t.n, bild, tipp));
    else {                                                               // Zehnerschachteln und Einzelne
      var box = document.createElement("div"), zehner = Math.floor(t.n / 10), einer = t.n % 10;
      box.className = "za-packs";
      for (i = 0; i < zehner; i++) {
        var p = document.createElement("button"); p.className = "ding pack";
        p.innerHTML = "<span>" + new Array(11).join("<i>" + bild + "</i>") + "</span>";
        p.onclick = (function (el) { return function () { self.zaehle(el, 10); }; })(p);
        box.appendChild(p);
      }
      var lose = document.createElement("div"); lose.className = "za-lose";
      for (i = 0; i < einer; i++) { var d = this.ding(bild); d.onclick = (function (el) { return function () { tipp(el); }; })(d); lose.appendChild(d); }
      box.appendChild(lose); feld.appendChild(box);
    }
    this.zahlKnoepfe(t);
    if (t.form === "pack") this.text(W.saetze.zaPack(bild), W.saetze.zaPack(this.name(t)));
    else this.text(W.saetze.zaWieviele(bild), W.saetze.zaWieviele(this.name(t)));
  },

  // ---- reihe: Zahlensteine ----
  zeige_reihe: function (t) {
    var W = LERNEN.W(), feld = LERNEN.el("zaFeld"), steine = document.createElement("div");
    steine.className = "steine";
    t.zahlen.forEach(function (x, i) {
      var s = document.createElement("div");
      s.className = "stein" + (i === t.luecke ? " luecke" : ""); s.textContent = i === t.luecke ? "?" : x;
      steine.appendChild(s);
    });
    feld.appendChild(steine);
    this.zahlKnoepfe(t);
    this.aufStein(0, false);
    this.text(W.saetze.zaReihe[String(t.schritt)] || W.saetze.zaReihe["1"]);
  },
  aufStein: function (i, huepft) {
    var m = LERNEN.el("zaMampfi"), s = LERNEN.el("zaFeld").querySelectorAll(".stein")[i];
    if (!s) return;
    var dx = s.offsetLeft + s.offsetWidth / 2 - (m.offsetLeft + m.offsetWidth / 2);     // beide liegen in .za-szene (position: relative)
    m.style.transform = "translateX(" + dx.toFixed(1) + "px)";
    if (huepft) { MAMPFI.setze(m, "huepft", 380); TOENE.pling(i * 2); s.classList.add("betreten"); }
  },
  // Mampfi huepft ueber alle fuenf Steine; das Versprechen erfuellt sich, wenn er drueben ist (oder die Aufgabe nicht mehr da ist)
  huepfe: function () {
    var self = this, i = 0, g = LERNEN.gen, t = this.a;
    return new Promise(function (fertig) {
      var schritt = function () {
        if (g !== LERNEN.gen || self.a !== t || i > 4) { fertig(); return; }
        self.aufStein(i, true); i++;
        setTimeout(schritt, 430);
      };
      schritt();
    });
  },

  // ---- mehr: zwei Teller oder zwei Zahlen ----
  zeige_mehr: function (t) {
    var W = LERNEN.W(), self = this, feld = LERNEN.el("zaFeld"), spr = LERNEN.sprache;
    var seite = function (wert, kopf) {
      var b = document.createElement("button"), k = document.createElement("span"), inhalt = document.createElement("span");
      b.className = "za-seite"; b.setAttribute("data-z", wert); k.className = "za-kopf";
      if (kopf) k.textContent = kopf; else { var mm = document.createElement("span"); mm.className = "mini-m"; MAMPFI.einsetzen(mm); k.appendChild(mm); }
      if (t.form === "bild") {
        inhalt.className = "za-haufen";
        inhalt.style.gridTemplateColumns = "repeat(" + Math.min(5, wert) + ", auto)";
        for (var i = 0; i < wert; i++) { var d = document.createElement("i"); d.textContent = t.essen[0]; inhalt.appendChild(d); }
      } else { inhalt.className = "za-zahl"; inhalt.textContent = wert; }
      b.appendChild(k); b.appendChild(inhalt);
      b.onclick = function () { self.tippSeite(wert, b); };
      return b;
    };
    feld.appendChild(seite(t.a, null)); feld.appendChild(seite(t.b, t.freund[0]));
    var mehr = t.frage === "mehr";
    if (t.form === "bild") this.text(W.saetze.zaMehr(t.essen[0], mehr), W.saetze.zaMehr(this.name(t), mehr));
    else this.text(W.saetze.zaMehrZahl("Mampfi", t.a, t.freund[0], t.b, t.essen[0], mehr), W.saetze.zaMehrZahl("Mampfi", t.a, spr === "en" ? t.freund[2].toLowerCase() : this.klein(t.freund[1]), t.b, this.name(t), mehr));
  },
  klein: function (s) { return /^(Der|Das|Die) /.test(s) ? s.charAt(0).toLowerCase() + s.slice(1) : s; },
  tippSeite: function (wert, b) {
    if (!this.frei || b.disabled) return;
    var t = this.a, W = LERNEN.W(), m = b.querySelector(".mampfi") || LERNEN.el("zaFeld").querySelector(".mampfi");
    if (wert === t.loesung) {
      var gross = Math.max(t.a, t.b), klein = Math.min(t.a, t.b);
      this.richtig(W.saetze.zaMehrRichtig(t.frage === "mehr" ? gross : klein, t.frage === "mehr" ? klein : gross, t.frage === "mehr"), b, "", m);
    } else {
      this.erster = false; b.classList.remove("wackelt"); void b.offsetWidth; b.classList.add("wackelt"); TOENE.falsch();
      if (m) MAMPFI.wundert(m);
      LERNEN.sagNur(W.saetze.nochmal + " " + (t.form === "bild" ? W.saetze.zaMehrTipp : ""));
    }
  },

  // ---- ordnen: vier Zahlen der Groesse nach ----
  zeige_ordnen: function (t) {
    var W = LERNEN.W(), self = this, feld = LERNEN.el("zaFeld"), felder = document.createElement("div"), box = document.createElement("div");
    felder.className = "felder zahl-felder"; felder.style.setProperty("--n", t.zahlen.length); box.className = "karten-box";
    t.zahlen.forEach(function (x) {
      var f = document.createElement("div"); f.className = "feld"; felder.appendChild(f);
      var k = document.createElement("button"); k.className = "karte-b zahl"; k.textContent = x; k.setAttribute("data-z", x);
      k.onclick = function () { self.tippOrdnen(x, k); };
      box.appendChild(k);
    });
    feld.appendChild(felder); feld.appendChild(box);
    this.text(t.ab ? W.saetze.zaOrdnenAb : W.saetze.zaOrdnenAuf);
  },
  tippOrdnen: function (x, k) {
    if (!this.frei || k.classList.contains("benutzt")) return;
    var t = this.a, W = LERNEN.W(), feld = LERNEN.el("zaFeld"), m = LERNEN.el("zaMampfi");
    if (x === t.soll[this.zaehler]) {
      var f = feld.querySelectorAll(".feld")[this.zaehler];
      f.textContent = x; f.classList.add("voll"); k.classList.add("benutzt");
      Array.prototype.forEach.call(feld.querySelectorAll(".tipp"), function (e) { e.classList.remove("tipp"); });
      TOENE.pling(this.zaehler * 2); this.zaehler++; this.fehler = 0;
      if (this.zaehler >= t.soll.length) this.richtig(t.soll.join(", ") + ".", null);
      else LERNEN.sagNur(String(x));
    } else {
      this.erster = false; this.fehler++;
      k.classList.remove("wackelt"); void k.offsetWidth; k.classList.add("wackelt"); TOENE.falsch();
      if (this.fehler === 1) MAMPFI.wundert(m);
      if (this.fehler >= 2) {
        var ziel = feld.querySelector('.karte-b[data-z="' + t.soll[this.zaehler] + '"]');
        if (ziel) ziel.classList.add("tipp");
      }
      LERNEN.sagNur(this.zaehler ? W.saetze.nochmal : (t.ab ? W.saetze.zaOrdnenAb : W.saetze.zaOrdnenAuf));
    }
  },

  // ---- Antwort mit Zahlenknopf (wieviele, reihe) ----
  tippZahl: function (o, k) {
    if (!this.frei || k.disabled) return;
    var t = this.a, W = LERNEN.W(), self = this;
    if (o === t.loesung) {
      if (t.art === "reihe") {
        var s = LERNEN.el("zaFeld").querySelectorAll(".stein")[t.luecke];
        s.textContent = t.loesung; s.classList.remove("luecke"); s.classList.add("geloest");
        this.richtig(t.zahlen.join(", ") + ".", k, "huepf", null, this.huepfe());
      } else if (t.form === "pack") this.richtig(W.saetze.zaPackRichtig(Math.floor(t.n / 10), t.n % 10, t.n), k);
      else this.richtig(W.saetze.zaWievieleRichtig(t.n, this.name(t)), k);
    } else {
      var hilfe = this.erster && t.art === "wieviele" ? " " + (t.form === "pack" ? W.saetze.zaPackTipp : W.saetze.zaehlTipp) : "";
      this.erster = false;
      k.disabled = true; k.classList.add("falsch"); MAMPFI.wundert(LERNEN.el("zaMampfi"));
      LERNEN.sagNur(W.saetze.nochmal + hilfe);
    }
  },

  // Gemeinsam: richtige Antwort. knopf leuchtet, Mampfi freut sich (wie: "ruelps", "huepf" oder leer), dann die naechste Aufgabe.
  // vorher: Versprechen, das zusaetzlich abgewartet wird (das Huepfen)
  richtig: function (satz, knopf, wie, mampfi, vorher) {
    var W = LERNEN.W(), m = mampfi || LERNEN.el("zaMampfi"), self = this;
    this.frei = false;
    if (knopf) { knopf.classList.add("richtig"); LERNEN.konfetti(16, knopf); }
    TOENE.richtig();
    if (this.erster) this.gut++;
    this.nr++; LERNEN.punkte(this.nr);
    var hoch = LERNEN.fortschritt(this, this.erster) > 0;
    if (hoch) { MAMPFI.begeistert(m); LERNEN.zeigeStufe(this.stand().stufe, true); LERNEN.konfetti(30); satz += " " + W.saetze.stufeHoch; }
    else if (wie === "ruelps") { MAMPFI.setze(m, "ruelpst", 900); TOENE.ruelps(); MAMPFI.blase(m, MAMPFI.spruch("ruelps"), 1500); }
    else if (wie === "huepf") { /* huepft schon ueber die Steine */ }
    else MAMPFI.jubelt(m);
    var p = LERNEN.sagNur(LERNEN.lob() + " " + satz);
    LERNEN.nachAnsage(vorher ? Promise.all([p, vorher]) : p, function () { self.weiter(); }, 500);
  },
  weiter: function () { if (this.nr >= this.RUNDE) this.ende(); else this.neu(); },
  ende: function () { LERNEN.belohnung("zaehlen", function () { ZAEHLEN.start(); }); }
};
