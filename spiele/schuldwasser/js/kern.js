// kern.js — kleine Werkzeuge, die überall gebraucht werden: Rechnen, Zufall, Nachrichten zwischen den Bausteinen.
// Greift nicht auf die Seite zu und läuft deshalb auch in den Prüfungen ohne Browser.
"use strict";
var SW = (function () {
  const S = { TAU: Math.PI * 2 };
  S.klemme = (v, a, b) => v < a ? a : (v > b ? b : v);
  S.misch = (a, b, t) => a + (b - a) * t;
  S.weich = t => { t = t < 0 ? 0 : (t > 1 ? 1 : t); return t * t * (3 - 2 * t); };
  S.stufe = (a, b, x) => S.weich((x - a) / (b - a));                       // weicher Übergang von 0 (bei a) nach 1 (bei b)
  S.winkel = d => { while (d > Math.PI) d -= S.TAU; while (d < -Math.PI) d += S.TAU; return d; };
  S.naehere = (v, ziel, rate, dt) => v + (ziel - v) * (1 - Math.exp(-rate * dt));
  S.drehe = (v, ziel, rate, dt) => v + S.winkel(ziel - v) * (1 - Math.exp(-rate * dt));
  S.abstand = (ax, az, bx, bz) => Math.hypot(ax - bx, az - bz);
  // Abstand Punkt–Strecke; gibt [Abstand, Anteil 0..1] zurück
  S.strecke = function (x, z, ax, az, bx, bz) {
    const dx = bx - ax, dz = bz - az, l = dx * dx + dz * dz, t = l ? S.klemme(((x - ax) * dx + (z - az) * dz) / l, 0, 1) : 0;
    return [Math.hypot(x - ax - dx * t, z - az - dz * t), t];
  };
  S.zug = function (x, z, p) {                                            // Abstand zu einem Linienzug [[x,z],...]
    let d = 1e9; for (let i = 0; i + 1 < p.length; i++) d = Math.min(d, S.strecke(x, z, p[i][0], p[i][1], p[i + 1][0], p[i + 1][1])[0]); return d;
  };

  // ---- Zufall: rausch() ist fest (gleiche Zahlen, gleiches Ergebnis), zufall() läuft weiter und lässt sich für Prüfungen setzen ----
  S.rausch = function (i, j, saat) {
    let h = Math.imul(i | 0, 374761393) + Math.imul(j | 0, 668265263) + Math.imul(saat | 0, 1274126177) | 0;
    h = Math.imul(h ^ h >>> 13, 1274126177); h = Math.imul(h ^ h >>> 15, 1911520717); return ((h ^ h >>> 14) >>> 0) / 4294967296;
  };
  S.feld = function (x, z, saat) {                                         // weiches Rauschen 0..1
    const i = Math.floor(x), j = Math.floor(z), u = S.weich(x - i), v = S.weich(z - j);
    return S.misch(S.misch(S.rausch(i, j, saat), S.rausch(i + 1, j, saat), u), S.misch(S.rausch(i, j + 1, saat), S.rausch(i + 1, j + 1, saat), u), v);
  };
  S.wolke = (x, z, saat) => S.feld(x, z, saat) * 0.5 + S.feld(x * 2.03 + 7.1, z * 2.03 + 3.7, saat + 1) * 0.3 + S.feld(x * 4.1 + 1.3, z * 4.1 + 9.2, saat + 2) * 0.2;
  let z0 = (Date.now() ^ 0x5f3759df) >>> 0;
  S.saat = n => { z0 = n >>> 0; };
  S.zufall = function () { z0 = z0 + 0x6D2B79F5 | 0; let t = Math.imul(z0 ^ z0 >>> 15, 1 | z0); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  S.zwischen = (a, b) => a + (b - a) * S.zufall();
  S.wahl = l => l[Math.floor(S.zufall() * l.length)];

  // ---- Nachrichten: Spielregeln senden, Bild, Ton und Anzeigen hören zu ----
  const ohren = {};
  S.hoere = (name, fn) => { (ohren[name] || (ohren[name] = [])).push(fn); return fn; };
  S.sende = function (name, d) {
    const l = ohren[name]; if (l) for (const f of l) f(d || {});
    const a = ohren["*"]; if (a) for (const f of a) f(name, d || {});
  };
  return S;
})();
