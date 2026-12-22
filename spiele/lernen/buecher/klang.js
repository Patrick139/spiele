// klang.js — Geräusche zu den Bildern in Mampfis Büchern, mit denselben Bausteinen wie in js/stimme.js (TOENE: ton, rauschen).
// Kein Modul; globales Objekt KLANG. BUCH.klang(name) spielt sie; steht ein Name hier nicht, wird er in TOENE gesucht (z. B. mampf, kichern).

var KLANG = {
  mal: function (n, abstand, fn) { for (var i = 0; i < n; i++) (function (v) { fn(v); })(i * abstand); },
  bumm: function () { this.mal(3, 0.36, function (v) { TOENE.ton(95, 0.28, "sine", 0.5, 42, v); TOENE.rauschen(0.1, 0.2, 180, v, 0.7); }); },
  plumps: function () { TOENE.ton(520, 0.3, "sine", 0.1, 130); TOENE.ton(110, 0.26, "sine", 0.45, 48, 0.3); TOENE.rauschen(0.14, 0.25, 260, 0.3, 0.7); },
  knack: function () { this.mal(2, 0.16, function (v) { TOENE.rauschen(0.035, 0.6, 2600, v, 2.5); TOENE.rauschen(0.05, 0.4, 900, v + 0.03, 2); }); },
  klopf: function () { this.mal(3, 0.24, function (v) { TOENE.ton(210, 0.09, "sine", 0.35, 120, v); TOENE.rauschen(0.04, 0.3, 700, v, 1.5); }); },
  klong: function () { TOENE.ton(620, 0.6, "triangle", 0.14, 590); TOENE.ton(1370, 0.5, "sine", 0.07, 1330); TOENE.ton(2210, 0.3, "sine", 0.03, 2180); },
  hicks: function () { TOENE.ton(420, 0.09, "sine", 0.2, 980); TOENE.ton(300, 0.05, "square", 0.03, 700, 0.02); this.mal(4, 0.1, function (v) { TOENE.ton(700 + v * 900, 0.08, "sine", 0.05, 1000 + v * 900, 0.35 + v); }); },
  boing: function () { this.mal(3, 0.36, function (v) { TOENE.ton(170, 0.3, "triangle", 0.2, 520, v); TOENE.ton(340, 0.22, "sine", 0.06, 900, v + 0.02); }); },
  platsch: function () { TOENE.ton(300, 0.14, "sine", 0.16, 90); TOENE.rauschen(0.55, 0.5, 1500, 0.08, 0.5); TOENE.rauschen(0.5, 0.25, 3200, 0.2, 0.6); this.mal(4, 0.11, function (v) { TOENE.ton(600 + v * 700, 0.07, "sine", 0.05, 900 + v * 700, 0.55 + v); }); },
  pfff: function () { TOENE.rauschen(1.0, 0.32, 3000, 0, 0.6); TOENE.ton(900, 0.9, "sawtooth", 0.02, 260); },
  huii: function () { TOENE.ton(360, 0.35, "sine", 0.13, 1100); TOENE.ton(1100, 0.8, "sine", 0.13, 260, 0.34); },
  piep: function () { this.mal(5, 0.17, function (v) { TOENE.ton(2100, 0.09, "sine", 0.1, 2800, v); }); },
  gack: function () { this.mal(3, 0.2, function (v) { TOENE.ton(620, 0.1, "sawtooth", 0.05, 480, v); }); TOENE.ton(560, 0.3, "sawtooth", 0.06, 900, 0.62); },
  schnarch: function () { TOENE.rauschen(0.8, 0.3, 240, 0, 2.5); TOENE.ton(82, 0.8, "sawtooth", 0.09, 70); TOENE.ton(700, 0.5, "sine", 0.04, 420, 0.95); },
  mmm: function () { TOENE.ton(165, 0.9, "triangle", 0.2, 175); TOENE.ton(330, 0.9, "sine", 0.06, 350); },
  haps: function () { TOENE.ton(260, 0.1, "square", 0.05, 620); TOENE.rauschen(0.07, 0.5, 600, 0.12, 1.2); },
  gluck: function () { this.mal(3, 0.2, function (v) { TOENE.ton(210, 0.11, "sine", 0.24, 430, v); }); },
  tropf: function () { this.mal(4, 0.26, function (v) { TOENE.ton(900 - v * 200, 0.07, "sine", 0.12, 1500 - v * 200, v); }); },
  spitz: function () { this.mal(6, 0.13, function (v) { TOENE.rauschen(0.09, 0.2, 3400 + v * 500, v, 2); }); },
  raschel: function () { this.mal(5, 0.12, function (v) { TOENE.rauschen(0.07, 0.18, 4200 - v * 900, v, 0.8); }); },
  wuehl: function () { this.raschel(); this.mal(3, 0.2, function (v) { TOENE.ton(240, 0.06, "triangle", 0.1, 180, 0.1 + v); }); },
  schnauf: function () { this.mal(3, 0.42, function (v) { TOENE.rauschen(0.2, 0.16, 1200, v, 0.7); TOENE.rauschen(0.16, 0.1, 700, v + 0.21, 0.7); }); },
  lauf: function () { this.mal(8, 0.12, function (v) { TOENE.ton(140, 0.05, "sine", 0.2, 90, v); }); },
  tor: function () { TOENE.rauschen(1.4, 0.22, 1100, 0.05, 0.5); [523, 659, 784, 1046].forEach(function (f, i) { TOENE.ton(f, 0.24, "triangle", 0.13, null, i * 0.1); }); },
  radau: function () { this.bumm(); this.mal(2, 0.36, function (v) { TOENE.ton(200, 0.26, "triangle", 0.14, 560, 0.18 + v); }); },
  ruelpstor: function () { var self = this; TOENE.ruelps(); setTimeout(function () { self.tor(); }, 750); }
};
