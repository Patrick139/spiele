// fuettern.js — Mampfi fuettern: Rechengeschichten mit Zehnerfeldern. Mampfi frisst sichtbar weg (Minus), Helfer bringen dazu (Plus).
// Beim Plus ueber den Zehner fuellt sich zuerst das Zehnerfeld, dann geht es im naechsten weiter. Beim Minus ueber den Zehner frisst Mampfi
// zuerst das angebrochene Zehnerfeld leer, haelt kurz an (der volle Zehner leuchtet) und frisst dann weiter: 15 − 7 = 15 − 5 − 2.
// Dazu vier besondere Geschichten:
//   umgekehrt  ab Stufe 3 manchmal: "Jetzt sind noch 8 da. Wie viele hat er gefressen?" (15 − ? = 8)
//   ergaenzen  "Mampfi hat 6 Kekse. Er moechte 10 haben. Wie viele fehlen noch?" (6 + ? = 10, spaeter auf 20). Die leeren Felder leuchten
//              und lassen sich zum Zaehlen antippen.
//   doppelt    "Oma bringt ihm noch einmal so viele." (6 + 6)
//   kette      zwei Schritte: "Oma bringt 4 dazu. Dann frisst Mampfi 3." (5 + 4 − 3), ab Stufe 4
// Stufen siehe STUFEN; jede Stufe mischt leichtere Aufgaben bei. Stufenwechsel ueber LERNEN.fortschritt. Kein Modul; globales Objekt FUETTERN.

var FUETTERN = {
  // [Bild, deutsch Mehrzahl, englisch Mehrzahl]
  ESSEN: [["🍪", "Kekse", "cookies"], ["🍎", "Äpfel", "apples"], ["🍓", "Erdbeeren", "strawberries"], ["🧁", "Muffins", "muffins"], ["🍩", "Donuts", "donuts"],
    ["🥕", "Karotten", "carrots"], ["🍌", "Bananen", "bananas"], ["🍬", "Zuckerl", "sweets"], ["🌭", "Würstel", "sausages"]],
  // [Bild, deutsch, englisch]
  HELFER: [["👵", "Oma", "Grandma"], ["👨", "Papa", "Dad"], ["🦔", "Der Igel", "The hedgehog"], ["🐿️", "Das Eichhörnchen", "The squirrel"], ["🧒", "Du", "You"]],
  STUFEN: ["Minus bis 10, auf 10 ergänzen", "Minus und Plus bis 20 ohne Zehnerübergang (17 − 4), verdoppeln bis 10", "Minus über den Zehner bis 20 (15 − 7), verdoppeln, auf 20 ergänzen",
    "Plus und Minus über den Zehner bis 20 (8 + 6, 14 − 9), zwei Schritte (5 + 4 − 3)", "Minus bis 30, auch über den Zehner (23 − 6), zwei Schritte", "Plus und Minus bis 30 gemischt"],
  RUNDE: 5, MAX: 6, nr: 0, gut: 0, a: null, erster: true, frei: false, zaehler: 0, letzte: "", besondere: ["", ""],

  schluessel: function () { return "fuettern"; },
  stand: function () { return LERNEN.lies("fuettern", { stufe: 1 }); },
  z: function (lo, hi) { return lo + Math.floor(Math.random() * (hi - lo + 1)); },
  // Aufgabenarten
  ARTEN: {
    minus10: function (z) { var a = z(3, 10); return { a: a, b: z(1, a - 1), op: "-" }; },
    minusOhne20: function (z) { var a = z(13, 19); return { a: a, b: z(1, a % 10), op: "-" }; },                       // 17 − 4, 16 − 6
    plusOhne20: function (z) { var a = z(10, 17); return { a: a, b: z(1, 9 - a % 10), op: "+" }; },                     // 13 + 4
    minusUeber20: function (z) {                                                                                     // 15 − 7, 20 − 6
      if (Math.random() < 0.12) return { a: 20, b: z(2, 9), op: "-" };
      var a = z(11, 18); return { a: a, b: z(a % 10 + 1, 9), op: "-" };
    },
    plusUeber20: function (z) { var a = z(5, 9); return { a: a, b: z(11 - a, 9), op: "+" }; },                          // 8 + 6
    minus30: function (z) {                                                                                          // 23 − 6, 30 − 4, 27 − 5, 26 − 10
      var r = Math.random(), a, u;
      if (r < 0.15) return { a: z(20, 30), b: 10, op: "-" };                                                          // einen Zehner weg
      if (r < 0.75) { a = LERNEN.zufall([21, 22, 23, 24, 25, 26, 27, 28, 30]); u = a % 10; return { a: a, b: z(u + 1, 9), op: "-" }; }   // ueber den Zehner
      a = z(23, 29); return { a: a, b: z(2, a % 10), op: "-" };                                                       // ohne Uebergang
    },
    plus30: function (z) { var a = z(11, 24); return { a: a, b: z(2, Math.min(9, 30 - a)), op: "+" }; },            // 18 + 7
    ergaenze10: function (z) { var a = z(2, 9); return { a: a, b: 10 - a, op: "+", ziel: 10 }; },                     // 6 + ? = 10
    ergaenze20: function (z) { var a = z(11, 19); return { a: a, b: 20 - a, op: "+", ziel: 20 }; },                   // 14 + ? = 20
    doppelt10: function (z) { var a = z(2, 5); return { a: a, b: a, op: "+", doppelt: true }; },                      // 4 + 4
    doppelt20: function (z) { var a = z(6, 10); return { a: a, b: a, op: "+", doppelt: true }; },                     // 7 + 7
    kette20: function (z) { var a = z(3, 12), b = z(2, Math.min(8, 20 - a)); return { a: a, b: b, op: "+", dann: z(2, Math.min(9, a + b - 1)) }; },   // 5 + 4 − 3
    kette30: function (z) { var a = z(12, 22), b = z(3, Math.min(9, 30 - a)); return { a: a, b: b, op: "+", dann: z(3, 9) }; }                       // 17 + 6 − 8
  },
  // Je Stufe: [Art, Anteil]
  MIX: [null,
    [["minus10", 0.7], ["ergaenze10", 0.3]],
    [["minusOhne20", 0.45], ["plusOhne20", 0.2], ["doppelt10", 0.15], ["minus10", 0.1], ["ergaenze10", 0.1]],
    [["minusUeber20", 0.6], ["doppelt20", 0.15], ["ergaenze20", 0.15], ["minusOhne20", 0.1]],
    [["minusUeber20", 0.35], ["plusUeber20", 0.3], ["kette20", 0.2], ["ergaenze20", 0.15]],
    [["minus30", 0.5], ["kette20", 0.15], ["kette30", 0.1], ["minusUeber20", 0.15], ["plusUeber20", 0.1]],
    [["minus30", 0.35], ["plus30", 0.3], ["kette30", 0.2], ["minusUeber20", 0.1], ["plusUeber20", 0.05]]],
  aufgabe: function (stufe) {
    var mix = this.MIX[Math.min(this.MAX, Math.max(1, stufe))], r = Math.random(), art = mix[mix.length - 1][0];
    for (var i = 0; i < mix.length; i++) { if (r < mix[i][1]) { art = mix[i][0]; break; } r -= mix[i][1]; }
    var t = this.ARTEN[art](this.z);
    t.c = t.op === "+" ? t.a + t.b : t.a - t.b;
    if (t.dann) t.c -= t.dann;
    t.gefragt = t.ziel ? "b" : (stufe >= 3 && t.op === "-" && t.b < 10 && Math.random() < 0.18) ? "b" : "c";   // umgekehrt: wie viele gefressen?
    t.loesung = t.gefragt === "b" ? t.b : t.c;
    return t;
  },
  // Rechnung als Text; offen = mit Fragezeichen, sonst mit hervorgehobener Loesung
  gleichung: function (t, offen) {
    var x = function (wert) { return offen ? '<span class="frage">?</span>' : '<span class="loesung">' + wert + "</span>"; };
    if (t.ziel) return t.a + " + " + x(t.b) + " = " + t.ziel;
    if (t.dann) return t.a + " + " + t.b + " − " + t.dann + " = " + x(t.c);
    if (t.gefragt === "b") return t.a + " − " + x(t.b) + " = " + t.c;
    return t.a + (t.op === "+" ? " + " : " − ") + t.b + " = " + x(t.c);
  },

  start: function () {
    this.nr = 0; this.gut = 0;
    LERNEN.zeige("fuettern"); LERNEN.punkte(0);
    var m = LERNEN.el("fuMampfi");
    if (!m.querySelector("svg")) { MAMPFI.einsetzen(m); m.onclick = function () { MAMPFI.kitzeln(m); }; }
    this.neu();
  },
  neu: function () {
    var W = LERNEN.W(), spr = LERNEN.sprache, stufe = Math.min(this.MAX, Math.max(1, this.stand().stufe)), t, n = 0, self = this;
    LERNEN.zeigeStufe(stufe);
    // nicht dieselbe Rechnung wie eben; besondere Geschichten (ergaenzen, doppelt, zwei Schritte) nicht in zwei der letzten drei Aufgaben
    var bes = function (x) { return x.ziel ? "ziel" : x.dann ? "kette" : x.doppelt ? "doppelt" : ""; };
    do { t = this.aufgabe(stufe); } while ((t.a + t.op + t.b === this.letzte || (bes(t) && this.besondere.indexOf(bes(t)) >= 0)) && ++n < 20);
    this.letzte = t.a + t.op + t.b; this.besondere = [bes(t), this.besondere[0]];
    t.essen = LERNEN.zufall(this.ESSEN); t.helfer = LERNEN.zufall(this.HELFER);
    this.a = t; this.erster = true; this.frei = false; this.zaehler = 0;
    var m = LERNEN.el("fuMampfi");
    MAMPFI.ruhe(m, null);

    // Geschichte: einmal mit Woertern zum Vorlesen, einmal mit Bildern zum Anzeigen
    var du = t.helfer[1] === "Du", S = W.saetze;
    var satz = function (essen, helfer) {
      if (t.ziel) return S.fuetternZiel(t.a, essen, t.ziel);
      if (t.dann) return S.fuetternKette(t.a, essen, helfer, t.b, t.dann, du);
      if (t.doppelt) return S.fuetternDoppelt(t.a, essen, helfer, du);
      if (t.op === "+") return S.fuetternPlus(t.a, essen, helfer, t.b, du);
      return t.gefragt === "b" ? S.fuetternMinusEtwas(t.a, essen) : S.fuetternMinus(t.a, essen, t.b);
    };
    var hName = spr === "en" ? t.helfer[2] : t.helfer[1];
    LERNEN.el("fuText").textContent = satz(t.essen[0], t.helfer[0] + " " + hName);
    LERNEN.el("fuAufgabe").innerHTML = "&nbsp;";
    LERNEN.el("fuOpt").innerHTML = "";

    // Zehnerfelder: so viele, wie die groesste Zahl braucht
    var gross = Math.max(t.a, t.c, t.op === "+" ? t.a + t.b : 0), felder = Math.max(1, Math.ceil(gross / 10)), box = LERNEN.el("fuFelder");
    box.innerHTML = ""; box.style.setProperty("--zf", felder);
    for (var f = 0; f < felder; f++) {
      var zf = document.createElement("div"); zf.className = "zehner";
      for (var i = 0; i < 10; i++) { var c = document.createElement("div"); c.className = "zelle"; zf.appendChild(c); }
      box.appendChild(zf);
    }
    this.zellen = box.querySelectorAll(".zelle"); this.zehner = box.querySelectorAll(".zehner");
    for (var k = 0; k < t.a; k++) this.setze(k);
    if (t.ziel) for (var e = t.a; e < t.ziel; e++) {                 // die fehlenden Plaetze leuchten und lassen sich zaehlen
      this.zellen[e].classList.add("fehlt");
      this.zellen[e].onclick = (function (zelle) { return function () { self.zaehleLeer(zelle); }; })(this.zellen[e]);
    }

    var p = LERNEN.sag(satz(spr === "en" ? t.essen[2] : t.essen[1], hName)), g = LERNEN.gen;
    var frage = function () { if (g === LERNEN.gen) self.frage(); };
    p.then(function () {
      setTimeout(function () {                                       // nach der Ansage: Geschichte vorspielen, dann Frage
        if (g !== LERNEN.gen) return;
        if (t.ziel) frage();
        else if (t.dann) self.bringe(t.a, t.b, function () { setTimeout(function () { if (g === LERNEN.gen) self.friss(t.a + t.b, t.dann, frage); }, 500); });
        else if (t.op === "+") self.bringe(t.a, t.b, frage);
        else self.friss(t.a, t.b, frage);
      }, 250);
    });
  },
  setze: function (i) {
    var self = this, d = document.createElement("button");
    d.className = "ding"; d.textContent = this.a.essen[0];
    d.onclick = function () { self.zaehle(d); };
    this.zellen[i].classList.remove("kruemel", "fehlt"); this.zellen[i].onclick = null;
    this.zellen[i].innerHTML = ""; this.zellen[i].appendChild(d);
    return d;
  },
  // anzahl Stueck kommen dazu, ab Platz ab
  bringe: function (ab, anzahl, fertig) {
    var self = this, i = 0, g = LERNEN.gen;
    var dazu = function () {
      if (g !== LERNEN.gen) return;
      if (i >= anzahl) { fertig(); return; }
      self.setze(ab + i).classList.add("neu"); TOENE.pling(i % 9); i++;
      setTimeout(dazu, 380);
    };
    dazu();
  },
  // Mampfi frisst anzahl Stueck von bestand, von hinten; am vollen Zehner haelt er kurz an
  friss: function (bestand, anzahl, fertig) {
    var self = this, m = LERNEN.el("fuMampfi"), j = 0, g = LERNEN.gen;
    MAMPFI.setze(m, "offen");
    var weg = function () {
      if (g !== LERNEN.gen) return;
      if (j >= anzahl) { MAMPFI.setze(m, "kaut", 700); setTimeout(fertig, 500); return; }
      var zelle = self.zellen[bestand - 1 - j], d = zelle.querySelector(".ding");
      j++;
      if (d) { LERNEN.fliege(d, m, 420, function () { TOENE.mampf(); }); d.classList.add("gefressen"); zelle.classList.add("kruemel"); }
      var rest = bestand - j;
      if (j < anzahl && rest > 0 && rest % 10 === 0 && anzahl < 10) {     // Zehner erreicht: kurz anhalten, der volle Zehner leuchtet
        setTimeout(function () {
          if (g !== LERNEN.gen) return;
          var zf = self.zehner[rest / 10 - 1];
          zf.setAttribute("data-z", rest); zf.classList.add("zehn-blitz"); TOENE.pling(8);
          setTimeout(function () { zf.classList.remove("zehn-blitz"); }, 1100);
          setTimeout(weg, 1000);
        }, 450);
      } else setTimeout(weg, 520);
    };
    setTimeout(weg, 300);
  },
  frage: function () {
    var t = this.a, self = this, W = LERNEN.W(), loesung = t.loesung;
    this.frei = true;
    LERNEN.el("fuAufgabe").innerHTML = this.gleichung(t, true);
    var opt = [loesung], kand = [loesung + 1, loesung - 1, loesung + 2, loesung - 2], typisch = [];
    if (t.ziel) typisch.push(t.a);                                                   // die Zahl, die schon da ist
    else if (t.gefragt === "b") typisch.push(t.c);                                   // Rest statt Gefressenes
    else if (t.dann) typisch.push(t.a + t.b, t.a - t.dann);                          // einen der zwei Schritte vergessen
    else {
      if (t.c >= 10) kand.push(t.c + 10, t.c - 10);
      var u = t.a % 10;
      if (t.op === "-" && t.b < 10 && t.b > u) typisch.push(t.a - u + (t.b - u));      // 15 − 7 → 12 (Einer verkehrt herum abgezogen)
      if (t.op === "+" && t.a % 10 + t.b >= 10) typisch.push(t.c - 10);                // Zehner vergessen
    }
    var gut = function (x) { return x >= 0 && x <= 30 && x !== loesung && opt.indexOf(x) < 0; };
    typisch = LERNEN.mische(typisch.filter(gut));
    if (typisch.length && Math.random() < 0.7) opt.push(typisch[0]);
    kand = LERNEN.mische(kand.filter(gut));
    for (var k = 0; k < kand.length && opt.length < 3; k++) if (opt.indexOf(kand[k]) < 0) opt.push(kand[k]);
    LERNEN.mische(opt);
    var ob = LERNEN.el("fuOpt");
    ob.className = "optionen zahlen"; ob.innerHTML = "";
    opt.forEach(function (o) {
      var b = document.createElement("button");
      b.className = "opt"; b.textContent = o; b.setAttribute("data-z", o);
      b.onclick = function () { self.tipp(o, b); };
      ob.appendChild(b);
    });
    if (t.ziel) LERNEN.sag(W.saetze.fuetternFrageZiel);
    else if (t.gefragt === "b") LERNEN.sag(W.saetze.fuetternFrageGefressen(t.c));
    else LERNEN.sag(t.op === "+" || t.dann ? W.saetze.fuetternFragePlus : W.saetze.fuetternFrageMinus);
  },
  zaehle: function (d) {
    if (d.classList.contains("gefressen") || d.classList.contains("gezaehlt")) return;
    this.zaehler++;
    d.classList.add("gezaehlt"); d.setAttribute("data-n", this.zaehler);
    TOENE.tipp(); LERNEN.sagNur(String(this.zaehler));
  },
  // Beim Ergaenzen: leere Plaetze zaehlen
  zaehleLeer: function (zelle) {
    if (!this.frei || zelle.classList.contains("gezaehlt")) return;
    this.zaehler++;
    zelle.classList.add("gezaehlt"); zelle.setAttribute("data-n", this.zaehler);
    TOENE.tipp(); LERNEN.sagNur(String(this.zaehler));
  },
  tipp: function (o, k) {
    if (!this.frei || k.disabled) return;
    var W = LERNEN.W(), t = this.a, m = LERNEN.el("fuMampfi"), self = this;
    if (o === t.loesung) {
      this.frei = false;
      k.classList.add("richtig"); TOENE.richtig(); LERNEN.konfetti(16, k);
      if (this.erster) this.gut++;
      this.nr++; LERNEN.punkte(this.nr);
      var hoch = LERNEN.fortschritt(this, this.erster) > 0;
      LERNEN.el("fuAufgabe").innerHTML = this.gleichung(t, false);
      var satz = t.dann ? W.saetze.rechnenKette(t.a, t.b, t.dann, t.c) : W.saetze.rechnenRichtig(t.a, t.op, t.b, t.ziel || t.c);
      if (t.ziel) {                                                  // die fehlenden kommen jetzt wirklich dazu
        Array.prototype.forEach.call(this.zellen, function (z) { z.classList.remove("gezaehlt"); });
        this.bringe(t.a, t.b, function () {});
      }
      if (hoch) { MAMPFI.begeistert(m); LERNEN.zeigeStufe(this.stand().stufe, true); LERNEN.konfetti(30); satz += " " + W.saetze.stufeHoch; }
      else if (!t.ziel && Math.random() < 0.3) { MAMPFI.setze(m, "ruelpst", 900); TOENE.ruelps(); MAMPFI.blase(m, MAMPFI.spruch("ruelps"), 1500); }
      else MAMPFI.jubelt(m);
      var p = LERNEN.sagNur(LERNEN.lob() + " " + satz);
      LERNEN.nachAnsage(p, function () { FUETTERN.weiter(); }, t.ziel ? 500 + 380 * t.b : 500);
    } else {
      var hilfe = this.erster ? " " + (t.ziel ? W.saetze.leerTipp : W.saetze.zaehlTipp) : "";
      this.erster = false;
      k.disabled = true; k.classList.add("falsch"); MAMPFI.wundert(m);
      LERNEN.sagNur(W.saetze.nochmal + hilfe);
    }
  },
  weiter: function () { if (this.nr >= this.RUNDE) this.ende(); else this.neu(); },
  ende: function () { LERNEN.belohnung("fuettern", function () { FUETTERN.start(); }); }
};
