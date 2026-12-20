// akkorde.js — Gitarrengriffe, gemeinsam fuer die Gitarrenseite (spiele/gitarre) und das Liederbuch (spiele/liederbuch).
// Kein Modul; globales Objekt AKKORDE. Deutsche Namen: H statt B, Hm = h-Moll.
//   liste[name]   g = Bund je Saite (tiefe E-Saite zuerst, x = nicht anschlagen), f = Finger (1 Zeigefinger bis 4 kleiner Finger),
//                 b = Barré [Bund, von Saite, bis Saite], n = ausgeschriebener Name, leicht = einfacherer Ersatzgriff
//   svg(name, leicht)     Griffbild als SVG-Text
//   worte(name, leicht)   derselbe Griff in Worten, Finger fuer Finger
//   aufbau(name)          aus welchen Toenen der Akkord besteht
//   muster[takt]          Schlagmuster je Taktart
var AKKORDE = {
  STIMMUNG: [40, 45, 50, 55, 59, 64],
  SAITE: ["E", "A", "D", "G", "H", "e"],
  SAITE_TEXT: ["tiefe E-Saite", "A-Saite", "D-Saite", "G-Saite", "H-Saite", "hohe e-Saite"],
  FINGER: ["", "Zeigefinger", "Mittelfinger", "Ringfinger", "kleiner Finger"],
  TON: ["C", "Cis", "D", "Dis", "E", "F", "Fis", "G", "Gis", "A", "B", "H"],
  liste: {
    "C":   { g: "x32010", f: "x32010", n: "C-Dur" },
    "G":   { g: "320003", f: "210003", n: "G-Dur" },
    "D":   { g: "xx0232", f: "xx0132", n: "D-Dur" },
    "A":   { g: "x02220", f: "x01230", n: "A-Dur" },
    "E":   { g: "022100", f: "023100", n: "E-Dur" },
    "Am":  { g: "x02210", f: "x02310", n: "a-Moll" },
    "Em":  { g: "022000", f: "023000", n: "e-Moll" },
    "Dm":  { g: "xx0231", f: "xx0231", n: "d-Moll" },
    "E5":  { g: "022xxx", f: "012xxx", n: "E-Powerchord" },
    "A5":  { g: "x022xx", f: "x012xx", n: "A-Powerchord" },
    "G5":  { g: "355xxx", f: "134xxx", n: "G-Powerchord" },
    "C5":  { g: "x355xx", f: "x134xx", n: "C-Powerchord" },
    "D5":  { g: "x577xx", f: "x134xx", n: "D-Powerchord" },
    "E7":  { g: "020100", f: "020100", n: "E-Dur-Septakkord" },
    "A7":  { g: "x02020", f: "x02030", n: "A-Dur-Septakkord" },
    "D7":  { g: "xx0212", f: "xx0213", n: "D-Dur-Septakkord" },
    "G7":  { g: "320001", f: "320001", n: "G-Dur-Septakkord" },
    "H7":  { g: "x21202", f: "x21304", n: "H-Dur-Septakkord" },
    "F":   { g: "133211", f: "134211", n: "F-Dur (Barré)", b: [1, 0, 5], leicht: { g: "xx3211", f: "xx3211", b: [1, 4, 5], n: "F-Dur (kleiner Griff)" } },
    "Fm":  { g: "133111", f: "134111", n: "f-Moll (Barré)", b: [1, 0, 5] },
    "F♯m": { g: "244222", f: "134111", n: "fis-Moll (Barré)", b: [2, 0, 5] },
    "Hm":  { g: "x24432", f: "x13421", n: "h-Moll (Barré)", b: [2, 1, 5], leicht: { g: "xx4432", f: "xx3421", n: "h-Moll (kleiner Griff)" } },
    "H":   { g: "x24442", f: "x13331", n: "H-Dur (Barré)", b: [2, 1, 5] },
    "Cm":  { g: "x35543", f: "x13421", n: "c-Moll (Barré)", b: [3, 1, 5] },
    "Gm":  { g: "355333", f: "134111", n: "g-Moll (Barré)", b: [3, 0, 5] },
    "B":   { g: "x13331", f: "x13331", n: "B-Dur (Barré)", b: [1, 1, 5] },
    "C7":  { g: "x32310", f: "x32410", n: "C-Dur-Septakkord" },
    "F7":  { g: "131211", f: "131211", n: "F-Dur-Septakkord (Barré)", b: [1, 0, 5] }
  },
  // Schlagmuster: z = Zaehlzeiten, s = Schlag je Zaehlzeit (↓ ab, ↑ auf, leer = Hand geht ohne Anschlag durch)
  muster: {
    "4/4": [ { n: "Viertel", z: ["1", "2", "3", "4"], s: ["↓", "↓", "↓", "↓"] },
             { n: "Achtel auf 2 und 4", z: ["1", "und", "2", "und", "3", "und", "4", "und"], s: ["↓", "", "↓", "↑", "↓", "", "↓", "↑"] },
             { n: "Lagerfeuer", z: ["1", "und", "2", "und", "3", "und", "4", "und"], s: ["↓", "", "↓", "↑", "", "↑", "↓", "↑"] } ],
    "3/4": [ { n: "Viertel", z: ["1", "2", "3"], s: ["↓", "↓", "↓"] },
             { n: "Walzer", z: ["1", "und", "2", "und", "3", "und"], s: ["↓", "", "↓", "↑", "↓", "↑"] } ],
    "3/8": [ { n: "Achtel", z: ["1", "2", "3"], s: ["↓", "↓", "↓"] } ]
  },
  griff: function (name, leicht) { var a = this.liste[name]; return a && leicht && a.leicht ? a.leicht : a; },
  toene: function (name) {
    var r = [], self = this;
    this.liste[name].g.split("").forEach(function (c, s) { if (c !== "x") { var pc = (self.STIMMUNG[s] + (+c)) % 12; if (r.indexOf(pc) < 0) r.push(pc); } });
    return r;
  },
  svg: function (name, leicht) {
    var a = this.griff(name, leicht), g = a.g.split(""), fi = a.f.split(""), fr = g.map(function (c) { return c === "x" ? -1 : +c; });
    var gedr = fr.filter(function (x) { return x > 0; }), max = gedr.length ? Math.max.apply(null, gedr) : 1, min = gedr.length ? Math.min.apply(null, gedr) : 1;
    var start = max <= 4 ? 1 : min, nB = 4, L = 30, T = 36, W = 2 * L + 100, H = T + nB * 24 + 12;
    function sx(s) { return L + s * 20; } function by(j) { return T + j * 24; }
    var s = '<svg viewBox="0 0 ' + W + " " + H + '" class="griff" role="img" aria-label="Griff ' + name + '">';
    s += start === 1 ? '<rect x="' + (sx(0) - 1.5) + '" y="' + (T - 5) + '" width="' + (sx(5) - sx(0) + 3) + '" height="6" fill="#2e261d"/>'
      : '<text x="' + (sx(0) - 9) + '" y="' + (by(0) + 17) + '" text-anchor="end" font-size="13" font-weight="800" fill="#76685a">' + start + "</text>";
    for (var j = 0; j <= nB; j++) s += '<line x1="' + sx(0) + '" x2="' + sx(5) + '" y1="' + by(j) + '" y2="' + by(j) + '" stroke="#a89a85" stroke-width="1.6"/>';
    for (var i = 0; i < 6; i++) s += '<line x1="' + sx(i) + '" x2="' + sx(i) + '" y1="' + by(0) + '" y2="' + by(nB) + '" stroke="#5a4e40" stroke-width="' + (1.2 + (5 - i) * 0.25) + '"/>';
    if (a.b) { var jb = a.b[0] - start; s += '<rect x="' + (sx(a.b[1]) - 9) + '" y="' + (by(jb) + 3) + '" width="' + (sx(a.b[2]) - sx(a.b[1]) + 18) + '" height="18" rx="9" fill="#c4572a"/>' +
      '<text x="' + sx(a.b[1]) + '" y="' + (by(jb) + 16.5) + '" text-anchor="middle" font-size="12" font-weight="800" fill="#fff">1</text>'; }
    fr.forEach(function (f, k) {
      if (f < 0) s += '<text x="' + sx(k) + '" y="' + (T - 12) + '" text-anchor="middle" font-size="15" font-weight="800" fill="#cf4436">×</text>';
      else if (f === 0) s += '<circle cx="' + sx(k) + '" cy="' + (T - 17) + '" r="5" fill="none" stroke="#2e261d" stroke-width="2"/>';
      else {
        var cy = by(f - start) + 12, imBarre = a.b && f === a.b[0] && k >= a.b[1] && k <= a.b[2] && fi[k] === "1";
        if (!imBarre) s += '<circle cx="' + sx(k) + '" cy="' + cy + '" r="8.6" fill="#c4572a"/><text x="' + sx(k) + '" y="' + (cy + 4.4) + '" text-anchor="middle" font-size="12" font-weight="800" fill="#fff">' + fi[k] + "</text>";
      }
    });
    return s + "</svg>";
  },
  // Griff in Worten: je Finger eine Zeile, dann leere und stumme Saiten
  worte: function (name, leicht) {
    var a = this.griff(name, leicht), g = a.g.split(""), fi = a.f.split(""), self = this, zeilen = [], leer = [], stumm = [];
    if (a.b) zeilen.push("Zeigefinger: quer über " + (a.b[2] - a.b[1] + 1 === 6 ? "alle sechs Saiten" : "die Saiten " + this.SAITE[a.b[1]] + " bis " + this.SAITE[a.b[2]]) + " im " + a.b[0] + ". Bund (Barré)");
    for (var nr = 1; nr <= 4; nr++) g.forEach(function (c, s) {
      if (c === "x" || c === "0" || +fi[s] !== nr) return;
      if (a.b && nr === 1 && +c === a.b[0] && s >= a.b[1] && s <= a.b[2]) return;
      zeilen.push(self.FINGER[nr] + ": " + self.SAITE_TEXT[s] + ", " + c + ". Bund");
    });
    g.forEach(function (c, s) { if (c === "0") leer.push(self.SAITE[s]); if (c === "x") stumm.push(self.SAITE[s]); });
    if (leer.length) zeilen.push("leer mitklingen: " + leer.join(", "));
    if (stumm.length) zeilen.push("nicht anschlagen: " + stumm.join(", "));
    return zeilen;
  },
  aufbau: function (name) {
    var a = this.liste[name], m = /^([CDEFGAH])(♯)?(m)?(7|5)?$/.exec(name), self = this;
    if (!a || !m) return "";
    var grund = ({ C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, H: 11 }[m[1]] + (m[2] ? 1 : 0)) % 12, was = { 0: "Grundton", 3: "kleine Terz", 4: "große Terz", 7: "Quinte", 10: "kleine Septime" };
    var teile = this.toene(name).map(function (pc) { return (pc - grund + 12) % 12; }).sort(function (x, y) { return x - y; })
      .map(function (abst) { return self.TON[(grund + abst) % 12] + " (" + (was[abst] || abst + " Halbtöne") + ")"; });
    var art = m[4] === "5" ? "Powerchord: nur Grundton und Quinte, weder Dur noch Moll." : m[4] === "7" ? "Septakkord: Dur-Dreiklang mit kleiner Septime, klingt nach Weitergehen." :
      m[3] ? "Moll: kleine Terz, klingt dunkler." : "Dur: große Terz, klingt hell.";
    return teile.join(" · ") + ". " + art;
  }
};
