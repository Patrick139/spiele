// ki.js — die Computergegner und die Fahrhilfe für kleine Kinder. Beide lenken mit derselben Vorschrift (lenkung), der Computer fährt damit
// ganz, die Fahrhilfe mischt sie mit dem, was das Kind lenkt. Kein Zugriff auf die Seite.
//   tf      Höchsttempo gegenüber dem Auto eines Menschen     linie   wie sauber die Kurve innen genommen wird (0 bis 1)
//   band    wie stark er sich dem besten Menschen anpasst: liegt er zurück, wird er schneller, liegt er vorn, langsamer (bleibt spannend)
//   extra   so viele Sekunden behält er ein Extra mindestens und höchstens
var KI = (function () {
"use strict";
var DS = STRECKEN.DS, winkel = STRECKEN.winkel;
var STUFEN = {
  leicht: { tf: 0.765, linie: 0.2, band: 0.7, unten: 0.12, oben: 0.03, extra: [4, 9], gemein: 0.35 },
  mittel: { tf: 0.825, linie: 0.5, band: 0.7, unten: 0.10, oben: 0.05, extra: [2, 6], gemein: 0.7 },
  schwer: { tf: 0.905, linie: 0.85, band: 0.6, unten: 0.05, oben: 0.05, extra: [0.8, 3], gemein: 1 },
  hilfe: { tf: 1, linie: 0.7 }
};
var STREUUNG = [1.025, 1.005, 0.98, 0.95];                      // die Gegner sind verschieden stark: einer ist immer zu schlagen
function klemm(v, a, b) { return v < a ? a : v > b ? b : v; }

// Wohin lenken, wie viel Gas? m = Gedächtnis (Spur), st = Stufe
function lenkung(R, a, m, st) {
  var S = R.S, n = S.n, D = R.D, v = Math.max(0, a.tempo), t = R.t, u = RENNEN.umlauf, b = S.breite, k, o, x;
  m.spurT -= 1 / 30; if (m.spurT <= 0) { m.spurT = 1.4 + R.wuerfel() * 2.6; m.spur = (R.wuerfel() * 2 - 1) * b * 0.55; }
  // Kurvenlinie: Mittel der Krümmung voraus, innen fahren
  var kr = 0; for (k = 6; k < 30; k += 3) kr += S.kr[(a.k + k) % n]; kr /= 8;
  var innen = klemm(kr * 165, -1, 1), ziel = m.spur * (1 - Math.abs(innen) * st.linie) + innen * b * 0.52 * st.linie, sicht = 12 + v * 0.085;
  // Lohnendes: Kisten und Pfeile
  if (R.extras && !a.extra && a.wuerfelt <= 0 && !a.fertig) {
    var bd = 1e9, bx = null;
    for (k = 0; k < S.kisten.length; k++) { o = S.kisten[k]; x = u(o.i - a.i, n); if (x < 2 || x > 46 || R.kisten[k].bis > t + x * DS / Math.max(120, v)) continue; var q = Math.abs(o.d - a.d) + x * 0.5; if (q < bd) { bd = q; bx = o; } }
    if (bx) ziel = bx.d;
  }
  for (k = 0; k < S.turbo.length; k++) { o = S.turbo[k]; x = u(o.i - a.i, n); if (x > 1 && x < 34 && Math.abs(o.d - a.d) < 70) ziel = o.d; }
  // Andere Autos: vorbeiziehen
  for (k = 0; k < R.autos.length; k++) { o = R.autos[k]; if (o === a || o.raus || o.fall > 0) continue; x = u(o.i - a.i, n); if (x > 1 && x < 5 + v * 0.02 && Math.abs(o.d - ziel) < 30 && o.tempo < v + 15) { var li = o.d - 36, re = o.d + 36; ziel = re > b - 8 ? li : li < -b + 8 ? re : Math.abs(li - a.d) < Math.abs(re - a.d) ? li : re; } }
  // Hindernisse und Flecken: [Abstand, seitliche Lage, halbe Breite]
  var weiche = function (x, d, br) {
    if (x < -1 || x > sicht || Math.abs(ziel - d) >= br + 21) return;
    var li = d - br - 23, re = d + br + 23, gl = li > -b + 4, gr = re < b - 4;
    ziel = gl && gr ? (Math.abs(li - a.d) <= Math.abs(re - a.d) ? li : re) : gl ? li : gr ? re : (Math.abs(li) < Math.abs(re) ? Math.max(li, -b - 6) : Math.min(re, b + 6));
  };
  for (k = 0; k < S.flecken.length; k++) { o = S.flecken[k]; if (o.art === "matte" || (o.wirkung.zaeh && a.fz.id === "muellauto") || (o.wirkung.glatt && a.fz.id === "eiswagen")) continue; x = u(o.i - a.i, n) - o.l / DS; weiche(x, o.d, o.b * 0.8); }
  for (k = 0; k < S.pfosten.length; k++) { o = S.pfosten[k]; weiche(u(o.i - a.i, n), o.d, o.r); }
  for (k = 0; k < S.roller.length; k++) { o = S.roller[k]; x = u(o.i - a.i, n); if (x > -8 && x < sicht) weiche(Math.max(0, x - o.laenge / 2 / DS), RENNEN.rollerOrt(o, t + Math.max(0, x) * DS / Math.max(150, v)).q, o.r); }
  for (k = 0; k < S.kreisel.length; k++) { o = S.kreisel[k]; x = u(o.i - a.i, n); if (x > -12 && x < sicht + 10) for (var j = 0; j < o.n; j++) { var p = RENNEN.kreiselOrt(o, j, t + Math.max(0, x) * DS / Math.max(150, v)); weiche(x + p.l / DS, p.q, o.r); } }
  for (k = 0; k < R.gummis.length; k++) { o = R.gummis[k]; if (a.fz.id !== "muellauto") weiche(u(o.i - a.i, n), o.d, 12); }
  // nicht über die Tischkante
  if (S.kanteL[(a.k + 6) % n]) ziel = Math.max(ziel, -b + 22); if (S.kanteR[(a.k + 6) % n]) ziel = Math.min(ziel, b - 22);
  ziel = klemm(ziel, -b - 6, b + 6);
  var z = S.punkt(a.i + 6.5 + v * 0.028, ziel), ab = winkel(Math.atan2(z.y - a.y, z.x - a.x) - a.w), aus = { lenk: klemm(ab * 2.7, -1, 1), gas: 1, brems: 0, ab: ab };
  // Tempo vor Kurven
  var halt = 900 * Math.min(1.1, D.griff) * (a.imFleck && a.imFleck.glatt ? 0.5 : 1), darf = 1e9;
  for (k = 2; k < 10 + v * 0.05; k += 2) { var kk = Math.abs(S.kr[(a.k + k) % n]); if (kk > 0.002) darf = Math.min(darf, Math.sqrt(halt / kk + 2 * 420 * Math.max(0, k - 3) * DS)); }
  if (v > darf) aus.gas = v > darf * 1.12 ? 0 : 0.5; if (v > darf * 1.3) aus.brems = 0.6;
  if (Math.abs(ab) > 1.2 && v > 130) aus.gas = 0.35;
  return aus;
}

// Computergegner (und jedes Auto nach dem Zieleinlauf)
function denke(R, a, dt) {
  var st = STUFEN[a.stufe] || STUFEN.mittel, e = a.eing, m = a.ki || (a.ki = { spur: a.d, spurT: 0.5, takt: 0, eigen: STREUUNG[(a.nr * 3 + R.saat) % 4], halten: 2 });
  m.takt -= dt; if (m.takt > 0) return; m.takt = 1 / 30;
  var q = lenkung(R, a, m, a.fertig ? STUFEN.leicht : st); e.ziel = null; e.lenk = q.lenk; e.gas = q.gas; e.brems = q.brems; e.extra = false;
  if (a.fertig) { a.tf = 0.62; return; }
  // Anpassung an den besten Menschen
  var best = null; R.autos.forEach(function (o) { if (o.mensch && !o.raus && (!best || o.weg > best.weg)) best = o; });
  a.tf = st.tf * m.eigen * (best && !best.fertig ? 1 + klemm((best.weg - a.weg) / R.S.n * st.band, -st.unten, st.oben) : 1);
  if (R.modus === "ko") a.tf = Math.max(a.tf, st.tf * 0.97);
  if (a.extra) extraNutzen(R, a, m, st, e);
}
function extraNutzen(R, a, m, st, e) {
  var seit = R.t - a.extraSeit, u = RENNEN.umlauf, n = R.S.n, vor = false, hinter = false, nah = false;
  if (m.fuer !== a.extraSeit) { m.fuer = a.extraSeit; m.halten = st.extra[0] + R.wuerfel() * (st.extra[1] - st.extra[0]); m.los = R.wuerfel() < st.gemein; }
  R.autos.forEach(function (o) { if (o === a || o.raus) return; var x = u(o.i - a.i, n); if (x > 3 && x < 75 && !o.fertig) vor = true; if (x < -4 && x > -26) hinter = true; if (Math.hypot(o.x - a.x, o.y - a.y) < 130) nah = true; });
  if (seit < m.halten) return;
  var x = a.extra, gerade = 0; for (var k = 0; k < 26; k += 4) gerade += Math.abs(R.S.kr[(a.k + k) % n]);
  if (x === "turbo") e.extra = gerade / 7 < 0.0028 || seit > 9;
  else if (x === "murmel") e.extra = (vor && m.los) || seit > 12;
  else if (x === "kaugummi") e.extra = (hinter && m.los) || seit > 10;
  else if (x === "blase") e.extra = true;
  else if (x === "schrumpf") e.extra = m.los || seit > 10;
  else if (x === "hupe") e.extra = nah || seit > 12;
}

// Fahrhilfe: Das Kind lenkt mit, das Auto hält sich selbst auf der Straße. Ohne Eingabe fährt es gemütlich weiter.
function helfen(R, a, dt) {
  var e = a.eing, m = a.hilfeKi || (a.hilfeKi = { spur: 0, spurT: 9, q: null, takt: 0 });
  m.takt -= dt; if (m.takt <= 0 || !m.q) { m.takt = 1 / 30; m.spurT = 9; m.spur = klemm(a.d, -30, 30); m.q = lenkung(R, a, m, STUFEN.hilfe); }
  var S = R.S, richtung = Math.atan2(S.ty[a.k], S.tx[a.k]), will = 0, hat = false;
  if (e.ziel !== null) { if (Math.cos(e.ziel - richtung) > -0.1) { will = klemm(winkel(e.ziel - a.w) * 2.6, -1, 1); hat = true; } }
  else if (Math.abs(e.lenk) > 0.1) { will = e.lenk; hat = true; }
  var rand = klemm((Math.abs(a.d) - S.breite * 0.55) / (S.breite * 0.45), 0, 1), an = hat ? 0.5 * (1 - rand) : 0;       // je näher am Rand, desto mehr hilft es
  e.lenk = m.q.lenk * (1 - an) + will * an; e.ziel = null;
  e.gas = Math.min(e.gas > 0.1 ? Math.max(e.gas, 0.75) : 0.6, m.q.gas < 1 ? 0.6 : 1); if (e.brems > 0.1) e.gas = 0;
}
return { denke: denke, helfen: helfen, lenkung: lenkung, STUFEN: STUFEN };
})();
if (typeof module !== "undefined") module.exports = KI;
