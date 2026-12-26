// aufgaben.js — Mampfis Einmaleins, der Teil ohne Bild: Rechenwege, Aufgaben, Auswahl, Fortschritt. Kein Modul; globales Objekt MAL.
// Die Figuren und Texte der zehn Reihen stehen in reihen.js, Karte, Bühne und Ablauf in spiel.js. Diese Datei fasst die Seite nicht an; tests/pruefe.mjs rechnet sie durch.
//
// Grundgedanke: Keine Reihe wird auswendig gelernt, jede Aufgabe wird aus einer leichteren hergeleitet.
//   3 × 9 ist 2 × 9 und noch 9: 18 + 9 = 27            (bis 5 × kommt immer eins dazu)
//   7 × 9 geht von 5 × 9 aus: 45, 54, 63               (5 × hat man da schon)
//   9 × 9 ist 10 × 9 weniger 9: 90 − 9 = 81            (10 × weiß man sofort)
// m × n heißt immer: m Gruppen mit je n. „3 × 9“ sind drei Neuner. Warum das so ist und woher es kommt, steht in README.md („Einmaleins“).
//
// Eine Sprosse der Leiter: { m, n, art, a, b, e }
//   art "summe": 3 × 9 = 9 + 9 + 9, so fangen Kinder an · "anker": e ist schon bekannt (1 ×, 5 ×, 10 ×) · "plus": a + b = e, eine Gruppe mehr · "minus": a − b = e, eine Gruppe weniger
//   "zehner": 10 × n sind n Zehner
// Eine Runde hat fünf Aufgaben. Jede Reihe hat drei Stufen: 1 = von 1 × bis 5 ×, 2 = von 5 × weiter bis 10 ×, 3 = kreuz und quer (ARTEN).
// Gespeichert wird in lernen_mal: s[n] = die drei Stufen der Reihe n (1 = geschafft), k["3x9"] = wie gut diese Aufgabe sitzt (0 bis 3), letzte = zuletzt gespielte Reihe.

var MAL = {
  RUNDE: 5, STUFEN: 3, GUT: 3,
  FOLGE: [2, 5, 10, 1, 3, 4, 9, 6, 8, 7],                     // so geht es am leichtesten: zuerst die Reihen, aus denen man die anderen herleitet
  z: function (lo, hi) { return lo + Math.floor(Math.random() * (hi - lo + 1)); },

  // ---------- Rechenwege ----------
  // Dampfis Weg zu m × n. Bis 5 × steht zuerst die ganze Summe da, dann wird sie Schritt für Schritt kürzer: 9 + 9 + 9, zuerst 9 + 9 = 18, dann 18 + 9 = 27
  leiter: function (m, n) {
    var l = [], i, ab = m <= 5 ? 1 : 5;
    if (m === 10) return [{ m: 10, n: n, art: "zehner", a: n, b: 10, e: 10 * n }];
    if (m === 9) return [{ m: 10, n: n, art: "anker", e: 10 * n }, { m: 9, n: n, art: "minus", a: 10 * n, b: n, e: 9 * n }];
    if (m > 2 && m < 6) l.push({ m: m, n: n, art: "summe", e: m * n });
    l.push({ m: ab, n: n, art: "anker", e: ab * n });
    for (i = ab + 1; i <= m; i++) l.push(this.schritt(i, n));
    return l;
  },
  schritt: function (m, n) { return { m: m, n: n, art: "plus", a: (m - 1) * n, b: n, e: m * n }; },

  // Wie Dampfi a + b oder a − b vorrechnet: über den Zehner in zwei Schritten. Ergebnis { art, s1, z, s2, r }:
  //   zehner      b sind lauter Zehner                                 30 + 10
  //   sofort      a hat keine Einer                                     30 + 6
  //   bleibt      die Zehner bleiben, nur die Einer ändern sich         12 + 6
  //   voll        es geht genau bis zum nächsten Zehner                 12 + 8
  //   ueber       zuerst s1 bis zum Zehner z, dann noch s2              48 + 8 = 48 + 2 + 6
  //   beides      zuerst die Zehner, dann die Einer                     12 + 12
  //   zehnerweg   lauter Zehner weg                                     100 − 10
  //   auf         ein Zehner geht auf, r bleiben übrig                  90 − 9
  //   genau       alle Einer sind weg                                   25 − 5
  //   einer       nur die Einer werden weniger                          15 − 3
  //   unter       zuerst s1 bis zum Zehner z, dann noch s2 weg          45 − 9 = 45 − 5 − 4
  zerlege: function (a, b, minus) {
    var ea = a % 10, eb = b % 10;
    if (!minus) {
      if (!eb) return { art: "zehner" };
      if (!ea) return { art: "sofort" };
      if (b > 10) return { art: "beides", z: a + b - eb };
      if (ea + b < 10) return { art: "bleibt" };
      if (ea + b === 10) return { art: "voll", z: a + b };
      return { art: "ueber", s1: 10 - ea, z: a + 10 - ea, s2: b - 10 + ea };
    }
    if (!eb) return { art: "zehnerweg" };
    if (!ea) return { art: "auf", r: 10 - b, z: a - 10 };
    if (b === ea) return { art: "genau", z: a - b };
    if (b < ea) return { art: "einer", r: ea - b };
    return { art: "unter", s1: ea, z: a - ea, s2: b - ea };
  },

  // ---------- Fortschritt ----------
  stand: function () { return LERNEN.lies("mal", { s: {}, k: {}, letzte: 0 }); },
  sterne: function (n, st) { return ((st || this.stand()).s[n] || [0, 0, 0]).slice(); },
  zahl: function (n, st) { return this.sterne(n, st).reduce(function (a, b) { return a + b; }, 0); },
  geschafft: function (n, st) { return this.zahl(n, st) === this.STUFEN; },
  // Wie gut eine Aufgabe sitzt; 3 × 9 und 9 × 3 zählen gemeinsam (das zeigt Itti)
  kann: function (m, n, st) { var k = (st || this.stand()).k; return Math.max(k[m + "x" + n] || 0, k[n + "x" + m] || 0); },
  // Auf Anhieb richtig: eine Stufe besser; beim Hinaufsteigen auf der Leiter höchstens 1. Falsch: eine Stufe schlechter, aber nie wieder auf 0
  merke: function (m, n, gut, leiter) {
    var st = this.stand(), k = m + "x" + n, v = this.kann(m, n, st);
    st.k[k] = gut ? (leiter ? Math.max(v, 1) : Math.min(this.GUT, v + 1)) : Math.max(Math.min(v, 1), v - 1);
    LERNEN.schreib("mal", st);
  },
  schaffe: function (n, stufe) {
    var st = this.stand(), s = this.sterne(n, st), neu = !s[stufe - 1];
    s[stufe - 1] = 1; st.s[n] = s; st.letzte = n; LERNEN.schreib("mal", st);
    return neu;
  },
  // Wo es gut weitergeht: eine angefangene Reihe zu Ende, sonst die nächste aus FOLGE; 0 = alle geschafft
  naechste: function (st) {
    var self = this; st = st || this.stand();
    if (st.letzte && !this.geschafft(st.letzte, st)) return st.letzte;
    return this.FOLGE.filter(function (n) { return !self.geschafft(n, st) && self.zahl(n, st); }).concat(this.FOLGE.filter(function (n) { return !self.geschafft(n, st); }))[0] || 0;
  },
  naechsteStufe: function (n, st) { var s = this.sterne(n, st), i = s.indexOf(0); return i < 0 ? this.STUFEN : i + 1; },
  // Reihen für „Kunterbunt“: alle, in denen schon ein Stern steht
  bunte: function (st) { var self = this; st = st || this.stand(); return this.FOLGE.filter(function (n) { return self.zahl(n, st); }).sort(function (a, b) { return a - b; }); },

  // ---------- Aufgaben ----------
  // Stufe 1 und 2: eine Gruppe nach der anderen kommt dazu
  stufenAufgaben: function (n, stufe) { var l = [], i, ab = stufe === 1 ? 1 : 6; for (i = ab; i < ab + this.RUNDE; i++) l.push({ art: i === 1 ? "eins" : "dazu", m: i, n: n, a: (i - 1) * n, b: n, e: i * n, loesung: i * n }); return l; },
  // Stufe 3 und „Kunterbunt“. Jede Art macht aus Reihe n und Zahl m eine Aufgabe oder gibt null zurück, wenn es mit diesen Zahlen nicht passt
  ARTEN: {
    frei: function (m, n) { return { e: m * n }; },
    // Mampfi behauptet etwas. Seine Fehler sind die, die Kinder machen: Ziffern nebeneinander, plus statt mal, eine Gruppe zu viel oder zu wenig
    irrtum: function (m, n, z) {
      var e = m * n, falsch = [10 * m + n, m + n, (m + 1) * n, (m - 1) * n].filter(function (x) { return x !== e && x > 0 && x <= 110; }), stimmt = Math.random() < 0.35;
      return { e: e, sagt: stimmt ? e : falsch[z(0, falsch.length - 1)], loesung: stimmt };
    },
    // Itti dreht das Blech um: Aus 3 Reihen mit 5 Keksen werden 5 Reihen mit 3
    tausch: function (m, n) { return m === n || m * n > 60 ? null : { e: m * n }; },
    // Drei Bilder: Welches zeigt m × n?
    bild: function (m, n, z) {
      if (m > 5) return null;
      var w = [m], k = LERNEN.mische([m - 1, m + 1, m - 2, m + 2].filter(function (x) { return x >= 1 && x <= 5; }));
      while (w.length < 3) w.push(k.shift());
      return { e: m * n, wahl: LERNEN.mische(w), loesung: m };
    },
    // Eine Gruppe geht weg: 9 × aus 10 ×, 4 × aus 5 ×
    weniger: function (m, n) { return m !== 9 && m !== 4 ? null : { a: (m + 1) * n, b: n, e: m * n }; },
    // Der Spiegel macht alles doppelt: 4 × aus 2 ×. Nur, wo das Verdoppeln leicht ist
    doppelt: function (m, n) { var h = m / 2 * n; return m % 2 || (h % 10) * 2 > 10 || (h > 30 && h % 10) ? null : { a: h, b: h, e: m * n }; }
  },
  aufgabe: function (art, m, n) {
    var t = this.ARTEN[art](m, n, this.z);
    if (!t) return null;
    t.art = art; t.m = m; t.n = n; if (t.loesung === undefined) t.loesung = t.e;
    return t;
  },
  // Fünf Aufgaben: drei verschiedene besondere und zweimal frei; was noch nicht sitzt, kommt eher dran. reihen: eine Reihe oder mehrere
  // hoch: nur bis zu diesem m (bei „Kunterbunt“ für Reihen, von denen erst die erste Stufe geschafft ist)
  mischen: function (reihen, st) {
    var self = this, gehabt = {}, liste = [], arten = LERNEN.mische(["irrtum", "tausch", "bild", "weniger", "doppelt"]), viele = reihen.length > 1, i;
    st = st || this.stand();
    var hole = function (art) {
      var k = [], m, j, n, hoch, t, summe, r;
      for (j = 0; j < reihen.length; j++) {
        n = reihen[j]; hoch = viele && !self.sterne(n, st)[1] && !self.sterne(n, st)[2] ? 5 : 10;
        for (m = 2; m <= hoch; m++) if (!gehabt[m + "x" + n] && (t = self.aufgabe(art, m, n))) k.push([t, 1 + 3 * (self.GUT - self.kann(m, n, st))]);
      }
      if (!k.length) return null;
      summe = k.reduce(function (s, x) { return s + x[1]; }, 0); r = Math.random() * summe;
      for (j = 0; j < k.length - 1 && r >= k[j][1]; j++) r -= k[j][1];
      t = k[j][0]; gehabt[t.m + "x" + t.n] = 1;
      return t;
    };
    for (i = 0; i < arten.length && liste.length < 3; i++) { var t = hole(arten[i]); if (t) liste.push(t); }
    LERNEN.mische(liste);
    while (liste.length < this.RUNDE) {                                                          // die erste und eine spätere sind frei
      var f = hole("frei"); if (!f) { gehabt = {}; f = hole("frei"); }
      liste.splice(liste.length === 3 ? 0 : 3, 0, f);
    }
    return liste;
  },

  // Drei Zahlen zur Auswahl: die richtige und zwei naheliegende falsche
  auswahl: function (t) {
    var e = t.e, opt = [e], nah = [e - 1, e + 1, e - 2, e + 2], typisch = [e - 10, e + 10];      // ein Zehner zu wenig oder zu viel
    if (t.art === "dazu") typisch.push(e - 1);                                                   // beim Weiterzählen die erste Zahl mitgezählt
    else if (t.art === "weniger") typisch.push(e + 1, t.a);
    else if (t.art === "frei" || t.art === "tausch") typisch.push(e - t.n, e + t.n);             // eine Gruppe zu wenig oder zu viel
    var gut = function (x) { return x > 0 && x <= 100 && opt.indexOf(x) < 0; };
    typisch = LERNEN.mische(typisch.filter(gut));
    if (typisch.length && Math.random() < 0.75) opt.push(typisch[0]);
    nah = LERNEN.mische(nah.filter(gut)).concat(typisch, [e + 3, e + 4, e - 3]);
    for (var i = 0; i < nah.length && opt.length < 3; i++) if (gut(nah[i])) opt.push(nah[i]);
    return LERNEN.mische(opt);
  }
};
