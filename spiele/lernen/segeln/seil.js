// seil.js — zeichnet die Knoten aus formen.js auf eine Zeichenfläche: Seile, Poller, Ring und Klampe als Schläuche im Raum, nach Tiefe sortiert.
// Farben überall gleich: Blau = festes Ende, Orange = loses Ende (wandert beim Knoten mit), dazwischen Naturfarbe.
//   SEIL.bild(flaeche, name, { t, fest, dreh, nick, rahmen, … })   t = Ablauf in Schritten mit Komma (0 = noch nichts gelegt), fest = 0 locker bis 1 festgezogen
//   SEIL.lagen(name)    Kreuzungen im Ablauf (für „Drüber oder drunter“)
var SEIL = (function () {
  "use strict";
  var F = window.SEGELN_FORMEN, BLAU = [47, 116, 168], ORANGE = [227, 122, 32], NATUR = [[236, 221, 188], [193, 222, 205]], KONTUR = "#2a2019";
  var STOFF = { holz: [176, 137, 92], metall: [168, 176, 184], leine: [150, 156, 150] };
  var fertig = {};

  function mix(a, b, f) { return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f]; }
  function rgb(c, a) { return "rgba(" + Math.round(c[0]) + "," + Math.round(c[1]) + "," + Math.round(c[2]) + "," + (a === undefined ? 1 : a) + ")"; }
  function heller(c, f) { return mix(c, [255, 255, 255], f); }
  function dunkler(c, f) { return mix(c, [30, 20, 10], f); }
  function klemme(v, a, b) { return v < a ? a : v > b ? b : v; }
  function weich(f) { f = klemme(f, 0, 1); return f * f * (3 - 2 * f); }

  // Punkte verdichten (Catmull-Rom, drei Stücke je Abschnitt) und Länge mitführen
  function dicht(liste) {
    var n = liste.length / 3, aus = [], i, k, s;
    function p(i, k) { i = klemme(i, 0, n - 1); return liste[i * 3 + k]; }
    for (i = 0; i < n - 1; i++) for (s = 0; s < 3; s++) {
      var t = s / 3, t2 = t * t, t3 = t2 * t, q = [];
      for (k = 0; k < 3; k++) q.push(.5 * (2 * p(i, k) + (p(i + 1, k) - p(i - 1, k)) * t + (2 * p(i - 1, k) - 5 * p(i, k) + 4 * p(i + 1, k) - p(i + 2, k)) * t2 + (3 * p(i, k) - p(i - 1, k) - 3 * p(i + 1, k) + p(i + 2, k)) * t3));
      aus.push(q);
    }
    aus.push([p(n - 1, 0), p(n - 1, 1), p(n - 1, 2)]);
    return aus;
  }
  function form(name) {
    if (fertig[name]) return fertig[name];
    var f = F[name], g = { r: f.r, starr: f.starr || [], schritte: f.schritte, lagen: f.lagen, dinge: f.dinge || [], bilder: [f.locker.map(dicht)] };
    f.fest.forEach(function (b) { g.bilder.push(b.map(dicht)); });
    fertig[name] = g; return g;
  }
  // Lage der Seile zum Zeitpunkt t (Schritte) und fest (0 bis 1): Punkte und wie weit jedes Seil schon liegt
  function lage(g, t, fest) {
    var n = g.schritte.length, k = klemme(Math.floor(t), 0, n - 1), f = klemme(t - k, 0, 1), b = fest * (g.bilder.length - 1), i = klemme(Math.floor(b), 0, Math.max(0, g.bilder.length - 2)), m = b - i;
    var teil = g.r.map(function (_, s) { if (g.starr[s]) return 1; var vor = k ? g.schritte[k - 1][s] : 0; return vor + (g.schritte[k][s] - vor) * f; });
    var A = g.bilder[i], B = g.bilder[i + 1] || A;
    return { teil: teil, q: A.map(function (q, s) { if (m < 1e-4 || A === B) return q; return q.map(function (p, j) { var z = B[s][j]; return [p[0] + (z[0] - p[0]) * m, p[1] + (z[1] - p[1]) * m, p[2] + (z[2] - p[2]) * m]; }); }) };
  }

  function bild(flaeche, name, o) {
    o = o || {};
    var g = form(name), ctx = flaeche.getContext("2d"), dpr = o.dpr || Math.min(3, window.devicePixelRatio || 1);
    var breit = o.breit || flaeche.clientWidth || 320, R = o.rahmen || [-60, -42, 60, 42], hoch = Math.round(breit * (R[3] - R[1]) / (R[2] - R[0]));
    if (flaeche.width !== Math.round(breit * dpr) || flaeche.height !== Math.round(hoch * dpr)) { flaeche.width = Math.round(breit * dpr); flaeche.height = Math.round(hoch * dpr); }
    if (!o.breit) flaeche.style.height = hoch + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, breit, hoch); ctx.lineJoin = "round";
    var m = breit / (R[2] - R[0]), cx = (R[0] + R[2]) / 2, cy = (R[1] + R[3]) / 2, cz = o.mitteZ || 0;
    var cd = Math.cos(o.dreh || 0), sd = Math.sin(o.dreh || 0), cn = Math.cos(o.nick || 0), sn = Math.sin(o.nick || 0);
    function pro(p) {                                                       // drehen, dann auf die Fläche; z zeigt zum Betrachter
      var x = p[0] - cx, y = p[1] - cy, z = p[2] - cz, x2 = x * cd + z * sd, z2 = -x * sd + z * cd, y2 = y * cn - z2 * sn, z3 = y * sn + z2 * cn;
      return [breit / 2 + x2 * m, hoch / 2 - y2 * m, z3];
    }
    var L = lage(g, o.t === undefined ? g.schritte.length : o.t, o.fest || 0), stuecke = [], enden = [];

    // ---------- Dinge und Seile in kurze Stücke zerlegen ----------
    g.dinge.forEach(function (d) {
      var c = STOFF[d.stoff], P = [], i, k;
      for (i = 0; i < d.form.length - 1; i++) { var a = d.form[i], b = d.form[i + 1], n = Math.max(1, Math.round(Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) / 2)); for (k = 0; k < n; k++) P.push(a.map(function (v, j) { return v + (b[j] - v) * k / n; })); }
      P.push(d.form[d.form.length - 1]);
      var zu = Math.hypot(P[0][0] - P[P.length - 1][0], P[0][1] - P[P.length - 1][1], P[0][2] - P[P.length - 1][2]) < .01, Q = P.map(function (p) { var q = pro(p); q.push(p[3] * m); return q; });
      for (i = 0; i < Q.length - 1; i += 2) stuecke.push({ art: "ding", Q: Q, a: i, b: Math.min(Q.length - 1, i + 2), z: (Q[i][2] + Q[Math.min(Q.length - 1, i + 1)][2]) / 2, c: c, stoff: d.stoff, zu: zu });
      if (!zu) [0, Q.length - 1].forEach(function (i) { stuecke.push({ art: "kappe", q: Q[i], z: Q[i][2] + (i ? .02 : 0), c: c, n: pro([P[i][0] + (P[i][0] - P[i ? i - 1 : 1][0]), P[i][1] + (P[i][1] - P[i ? i - 1 : 1][1]), P[i][2] + (P[i][2] - P[i ? i - 1 : 1][2])]) }); });
    });
    if (o.platte) stuecke.push({ art: "platte", z: -99 });
    L.q.forEach(function (q, s) {
      if (L.teil[s] <= 0) return;
      var letzter = L.teil[s] * (q.length - 1), n = Math.floor(letzter), rest = letzter - n, P = q.slice(0, n + 1), i, weg = [0];
      if (rest > .02 && n < q.length - 1) P.push(q[n].map(function (v, k) { return v + (q[n + 1][k] - v) * rest; }));
      if (P.length < 2) return;
      for (i = 1; i < P.length; i++) weg.push(weg[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1], P[i][2] - P[i - 1][2]));
      var Q = P.map(pro), r = g.r[s], ganz = weg[weg.length - 1], voll = 0; for (i = 1; i < q.length; i++) voll += Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1], q[i][2] - q[i - 1][2]);
      var blauBis = (o.blau && o.blau[s] !== undefined ? o.blau[s] : .3) * voll, starr = g.starr[s], natur = NATUR[(o.natur && o.natur[s]) || 0], kopf = o.kopf || 34;
      function farbe(w) {
        if (starr) return STOFF.leine;
        var c = mix(BLAU, natur, weich((w - blauBis) / 14)), vomEnde = ganz - w;
        return mix(ORANGE, c, weich((vomEnde - kopf + 12) / 12));
      }
      var k = Math.max(4, Math.round(r * 2 / .8));
      for (i = 0; i < Q.length - 1; i += k) { var b = Math.min(Q.length - 1, i + k); if (Q.length - 1 - b < Math.round(r * 4.5)) b = Q.length - 1; stuecke.push({ art: "seil", s: s, Q: Q, weg: weg, a: i, b: b, r: r * m, z: (Q[i][2] + Q[b][2] + Q[(i + b) >> 1][2]) / 3, c: farbe(weg[i]), c2: farbe(weg[b]), ende: b === Q.length - 1 && !starr, von: o.neuVon && !starr ? o.neuVon[s] * voll : null }); if (b === Q.length - 1) break; }
      enden.push({ s: s, q: Q[Q.length - 1], vor: Q[Math.max(0, Q.length - 5)], anfang: Q[0], Q: Q, starr: starr });
    });
    stuecke.sort(function (a, b) { return a.z - b.z; });

    // ---------- malen ----------
    function zug(Q, a, b, u) {                                              // Stück a bis b, an beiden Enden um den Anteil u in den Nachbarn verlängert (sonst sieht man die Nähte)
      ctx.beginPath(); u = u || 0; if (a > 0) ctx.moveTo(Q[a][0] + (Q[a - 1][0] - Q[a][0]) * u, Q[a][1] + (Q[a - 1][1] - Q[a][1]) * u); else ctx.moveTo(Q[a][0], Q[a][1]);
      for (var i = a; i <= b; i++) ctx.lineTo(Q[i][0], Q[i][1]);
      if (b < Q.length - 1) ctx.lineTo(Q[b][0] + (Q[b + 1][0] - Q[b][0]) * u, Q[b][1] + (Q[b + 1][1] - Q[b][1]) * u);
    }
    function quer(Q, i) { var a = Q[Math.max(0, i - 1)], b = Q[Math.min(Q.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [-dy / l, dx / l, dx / l, dy / l]; }
    function versetzt(Q, a, b, v) { ctx.beginPath(); for (var i = a; i <= b; i++) { var n = quer(Q, i); ctx[i === a ? "moveTo" : "lineTo"](Q[i][0] + n[0] * v, Q[i][1] + n[1] * v); } }
    function glanz(Q, a, b, v) { var i0 = Math.max(0, a - 1), i1 = Math.min(Q.length - 1, b + 1); ctx.beginPath(); for (var i = i0; i <= i1; i++) { var n = quer(Q, i), s = -(n[0] * .62 + n[1] * .78) * v; ctx[i === i0 ? "moveTo" : "lineTo"](Q[i][0] + n[0] * s, Q[i][1] + n[1] * s); } }
    function strich(breite, c) { ctx.lineWidth = breite; ctx.strokeStyle = c; ctx.stroke(); }
    function verlauf(S, f) { if (!S.c2) return rgb(f(S.c)); var a = S.Q[S.a], b = S.Q[S.b], g = ctx.createLinearGradient(a[0], a[1], b[0], b[1]); g.addColorStop(0, rgb(f(S.c))); g.addColorStop(1, rgb(f(S.c2))); return g; }
    var gemalt = [];
    stuecke.forEach(function (S) {
      var i, k, Q = S.Q;
      if (S.art === "platte") {                                            // Grundplatte mit zwei Schrauben (nur in der Draufsicht)
        if (Math.abs(o.dreh || 0) > .05 || Math.abs(o.nick || 0) > .05) return;
        var e1 = pro([o.platte[0], o.platte[3], 0]), e2 = pro([o.platte[2], o.platte[1], 0]); ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(e1[0], e1[1], e2[0] - e1[0], e2[1] - e1[1], 5 * m); else ctx.rect(e1[0], e1[1], e2[0] - e1[0], e2[1] - e1[1]);
        ctx.fillStyle = "#c9ced3"; ctx.fill(); ctx.lineWidth = 1.4; ctx.strokeStyle = KONTUR; ctx.stroke();
        [o.platte[0] + 4, o.platte[2] - 4].forEach(function (x) { var q = pro([x, (o.platte[1] + o.platte[3]) / 2, 0]); ctx.beginPath(); ctx.arc(q[0], q[1], 1.7 * m, 0, 7); ctx.fillStyle = "#98a0a8"; ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(q[0] - m, q[1] - m); ctx.lineTo(q[0] + m, q[1] + m); ctx.stroke(); });
        return;
      }
      if (S.art === "kappe") {
        var kx = S.n[0] - S.q[0], ky = S.n[1] - S.q[1], kl = Math.hypot(kx, ky), flach = klemme(kl / (2 * m * 1.0 || 1), 0, 1), rr = S.q[3];
        ctx.save(); ctx.translate(S.q[0], S.q[1]); ctx.rotate(Math.atan2(ky, kx)); ctx.beginPath(); ctx.ellipse(0, 0, Math.max(1, rr * Math.sqrt(Math.max(0, 1 - flach * flach))), rr, 0, 0, 7); ctx.fillStyle = rgb(heller(S.c, .28)); ctx.fill(); ctx.lineWidth = 1.3; ctx.strokeStyle = KONTUR; ctx.stroke();
        if (S.c === STOFF.holz && flach < .6) { ctx.strokeStyle = rgb(dunkler(S.c, .25), .55); ctx.lineWidth = 1; [.72, .46, .2].forEach(function (f) { ctx.beginPath(); ctx.ellipse(rr * .04, rr * .03, rr * f * Math.sqrt(1 - flach * flach), rr * f, 0, 0, 7); ctx.stroke(); }); }
        ctx.restore(); return;
      }
      if (S.art === "ding") {
        var r1 = Q[S.a][3], r2 = Q[S.b][3], rm = (r1 + r2) / 2, lang = Math.hypot(Q[S.b][0] - Q[S.a][0], Q[S.b][1] - Q[S.a][1]); if (lang < .4) return;
        ctx.lineCap = "butt"; zug(Q, S.a, S.b, .35); strich(rm * 2 + 2.4, KONTUR); zug(Q, S.a, S.b, .9); strich(rm * 2, rgb(dunkler(S.c, .32)));
        zug(Q, S.a, S.b, .9); strich(rm * 1.7, rgb(S.c)); glanz(Q, S.a, S.b, rm * .34); strich(rm * .8, rgb(heller(S.c, .2)));
        if (S.stoff === "holz") [-.62, -.2, .3, .68].forEach(function (f) { versetzt(Q, S.a, Math.min(Q.length - 1, S.b + 1), rm * f); strich(1, rgb(dunkler(S.c, .4), .5)); });
        gemalt.push(S); return;
      }
      // Schatten nur dort, wo das Stück über etwas anderem liegt
      var mitte = Q[(S.a + S.b) >> 1], drauf = gemalt.some(function (G) { if (G.art === "seil" && G.s === S.s && Math.abs(G.a - S.a) < (S.b - S.a) * 2.5) return false; var q = G.Q[(G.a + G.b) >> 1]; return Math.hypot(q[0] - mitte[0], q[1] - mitte[1]) < (G.r || q[3]) + S.r * 2.4; });
      ctx.lineCap = "butt";
      if (drauf) { ctx.save(); ctx.translate(S.r * .12, S.r * .22); zug(Q, S.a, S.b); strich(S.r * 2 + 6, "rgba(40,28,16,.10)"); zug(Q, S.a, S.b); strich(S.r * 2 + 3.4, "rgba(40,28,16,.22)"); ctx.restore(); }
      var ko = S.r > 4 ? 2.2 : 1.5;
      zug(Q, S.a, S.b, .4); strich(S.r * 2 + ko, KONTUR); zug(Q, S.a, S.b, .9); strich(S.r * 2, verlauf(S, function (c) { return dunkler(c, .3); }));
      zug(Q, S.a, S.b, .9); strich(S.r * 1.66, verlauf(S, function (c) { return c; })); glanz(Q, S.a, S.b, S.r * .32); strich(S.r * .72, verlauf(S, function (c) { return heller(c, .3); }));
      if (S.r > 2.6) for (k = 0; k < 3; k++) {                              // drei Kardeele: schräge Furchen
        var offen = false; ctx.beginPath();
        for (i = S.a; i <= S.b; i++) { var ph = (S.weg[i] * m / (S.r * 6.2) + k / 3) * Math.PI * 2, sicht = Math.cos(ph) > -.05, n = quer(Q, i), v = Math.sin(ph) * S.r * .93; if (sicht) { ctx[offen ? "lineTo" : "moveTo"](Q[i][0] + n[0] * v, Q[i][1] + n[1] * v); offen = true; } else offen = false; }
        strich(Math.max(.8, S.r * .16), rgb(dunkler(S.c, .62), .6));
      }
      if (S.von !== null && S.r > 4) for (i = S.a; i < S.b; i++) {          // Pfeile auf dem Stück, das in diesem Schritt dazukommt
        var w = S.weg[i], takt = 11, j1 = Math.floor((w - S.von) / takt), j2 = Math.floor((S.weg[i + 1] - S.von) / takt), ges = S.weg[S.weg.length - 1];
        if (j2 > j1 && w > S.von + 3 && w < ges - 8) { var n2 = quer(Q, i), h = S.r * .62; ctx.beginPath(); ctx.moveTo(Q[i][0] - n2[2] * h * .8 + n2[0] * h, Q[i][1] - n2[3] * h * .8 + n2[1] * h); ctx.lineTo(Q[i][0] + n2[2] * h * .7, Q[i][1] + n2[3] * h * .7); ctx.lineTo(Q[i][0] - n2[2] * h * .8 - n2[0] * h, Q[i][1] - n2[3] * h * .8 - n2[1] * h); ctx.lineCap = "round"; strich(S.r * .62, "rgba(35,24,14,.85)"); strich(S.r * .34, "#fff"); ctx.lineCap = "butt"; }
      }
      if (S.ende) {                                                        // Takling und Schnittfläche am losen Ende
        var e = Q[S.b], nn = quer(Q, S.b); [[.55, "#fff8e8"], [1.0, "#7c2418"], [1.45, "#fff8e8"]].forEach(function (x) { var ii = S.b, soll = S.weg[S.b] - x[0] * S.r / m * 1.5; while (ii > 1 && S.weg[ii] > soll) ii--; var nq = quer(Q, ii), z = Q[ii]; ctx.beginPath(); ctx.moveTo(z[0] + nq[0] * S.r * .96, z[1] + nq[1] * S.r * .96); ctx.lineTo(z[0] - nq[0] * S.r * .96, z[1] - nq[1] * S.r * .96); strich(S.r * .55, x[1]); });
        ctx.beginPath(); ctx.moveTo(e[0] + nn[0] * (S.r + ko / 2), e[1] + nn[1] * (S.r + ko / 2)); ctx.lineTo(e[0] - nn[0] * (S.r + ko / 2), e[1] - nn[1] * (S.r + ko / 2)); strich(Math.max(1.4, S.r * .3), KONTUR);
      }
      gemalt.push(S);
    });

    // ---------- Markierung einer Kreuzung und Beschriftung ----------
    if (o.marke) { var mp = pro([o.marke[0], o.marke[1], 0]); ctx.beginPath(); ctx.arc(mp[0], mp[1], (o.marke[2] || 8) * m, 0, 7); strich(5, "rgba(255,255,255,.9)"); strich(2.6, "#9c3b2e"); }
    if (o.texte) beschriften(ctx, breit, hoch, o.texte, enden, stuecke, pro, o.schrift || 12.5);
    return { hoch: hoch, enden: enden };
  }

  // Schildchen so setzen, dass sie möglichst wenig Seil verdecken und im Bild bleiben
  function beschriften(ctx, B, H, texte, enden, stuecke, pro, gr) {
    var punkte = [], belegt = [], linien = [];
    function trifft(l, q) { for (var i = 0; i <= 12; i++) { var x = l[0] + (l[2] - l[0]) * i / 12, y = l[1] + (l[3] - l[1]) * i / 12; if (x > q[0] - 3 && x < q[0] + q[2] + 3 && y > q[1] - 3 && y < q[1] + q[3] + 3) return true; } return false; }
    stuecke.forEach(function (S) { if (S.Q) for (var i = S.a; i <= S.b; i += 2) punkte.push([S.Q[i][0], S.Q[i][1], S.r || S.Q[i][3] || 4]); });
    ctx.font = "600 " + gr + "px system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif"; ctx.textBaseline = "middle"; ctx.textAlign = "left";
    texte.forEach(function (T) {
      var zeilen = String(T.t).split("\n"), b = 0, h = zeilen.length * (gr + 2.5) + 7, x, y; zeilen.forEach(function (z) { b = Math.max(b, ctx.measureText(z).width); }); b += 14;
      var E = T.seil === undefined ? null : enden.filter(function (e) { return e.s === T.seil; })[0]; if (T.seil !== undefined && !E) return;
      if (E && T.wo === "fest") {                                          // dort, wo das Seil aus dem Bild läuft
        var i = 0, Q = E.Q, rein = function (q) { return q[0] > 0 && q[0] < B && q[1] > 0 && q[1] < H; }; while (i < Q.length - 1 && !rein(Q[i])) i++; x = klemme(Q[i][0], 6, B - 6); y = Q[i][1];
      } else if (E) { x = E.q[0]; y = E.q[1]; } else { var p = pro(T.an); x = p[0]; y = p[1]; }
      var best = null, d0 = T.weit || 16, wahl = T.fest ? [T.fest] : null;
      for (var w = 0; w < 32; w++) for (var r = d0; r <= d0 + 90; r += 10) {
        var a = w / 32 * Math.PI * 2, bx = x + Math.cos(a) * (r + b / 2 * Math.abs(Math.cos(a))) - b / 2, by = y + Math.sin(a) * (r + h / 2) - h / 2; if (wahl) { bx = wahl[0][0] * B; by = wahl[0][1] * H; }
        var strafe = (r - d0) * .5; if (bx < 3 || by < 3 || bx + b > B - 3 || by + h > H - 3) { if (wahl) { bx = klemme(bx, 3, B - 3 - b); by = klemme(by, 3, H - 3 - h); } else continue; }
        punkte.forEach(function (p) { var dx = Math.max(bx - p[0], 0, p[0] - bx - b), dy = Math.max(by - p[1], 0, p[1] - by - h), l = Math.hypot(dx, dy); if (l < p[2]) strafe += 6; else if (l < p[2] + 4) strafe += .7; });
        belegt.forEach(function (q) { if (bx < q[0] + q[2] + 4 && bx + b + 4 > q[0] && by < q[1] + q[3] + 4 && by + h + 4 > q[1]) strafe += 400; });
        var li = [klemme(x, bx + 6, bx + b - 6), klemme(y, by + 3, by + h - 3), x, y];
        belegt.forEach(function (q) { if (trifft(li, q)) strafe += 200; }); linien.forEach(function (l) { if (trifft(l, [bx, by, b, h])) strafe += 200; });
        if (!best || strafe < best.s) best = { s: strafe, x: bx, y: by }; if (wahl) break;
      }
      if (!best) best = { x: klemme(x - b / 2, 3, B - 3 - b), y: klemme(y - h / 2, 3, H - 3 - h) };
      belegt.push([best.x, best.y, b, h]); linien.push([klemme(x, best.x + 6, best.x + b - 6), klemme(y, best.y + 3, best.y + h - 3), x, y]);
      var c = T.farbe === "blau" ? "#1f5f8d" : T.farbe === "orange" ? "#b4560c" : "#4a4238", zx = klemme(x, best.x + 6, best.x + b - 6), zy = klemme(y, best.y + 3, best.y + h - 3);
      if (Math.hypot(zx - x, zy - y) > 6) { ctx.beginPath(); ctx.moveTo(zx, zy); ctx.lineTo(x, y); ctx.lineCap = "round"; ctx.lineWidth = 4; ctx.strokeStyle = "rgba(255,253,248,.95)"; ctx.stroke(); ctx.lineWidth = 1.8; ctx.strokeStyle = c; ctx.stroke(); ctx.beginPath(); ctx.arc(x, y, 3, 0, 7); ctx.fillStyle = c; ctx.fill(); }
      ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(best.x, best.y, b, h, 6); else ctx.rect(best.x, best.y, b, h); ctx.fillStyle = "rgba(255,253,248,.96)"; ctx.fill(); ctx.lineWidth = 1.4; ctx.strokeStyle = c; ctx.stroke();
      ctx.fillStyle = c; zeilen.forEach(function (z, i) { ctx.fillText(z, best.x + 7, best.y + 4 + (gr + 2.5) * (i + .5)); });
    });
  }

  return { bild: bild, form: form, lagen: function (n) { return form(n).lagen; }, schritte: function (n) { return form(n).schritte.length; }, weich: weich, FARBEN: { blau: "#2f74a8", orange: "#e37a20" } };
})();
