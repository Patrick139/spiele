// vorrang.js — Vorrangregeln nach der österreichischen Seen- und Fluss-Verkehrsordnung (SFVO) und Situationen dazu.
// Rechnet und zeichnet Zeichenketten, greift nicht auf die Seite zu; tests/pruefe.mjs rechnet damit einige tausend Situationen nach.
//   Situation: { regel, wind, ich, er, ufer?, weicht: "ich" | "er" }   Boote mit art, x, y, h (Kurs), v (Fahrt); Mitte (0,0) ist der Treffpunkt der Kurse
var VORRANG = (function () {
  "use strict";
  var S = SZENE, D = 100, GR = 1.24;                                                  // Abstand der Boote vom Treffpunkt
  // n Name, kurz Merksatz, u Erklärung, par Fundstelle in der SFVO; Kennungen (id) nicht ändern, daran hängt der Lernstand (vr_…)
  var REGELN = [
    { id: "seite", u: "Schau auf den Baum. Steht er links, kommt der Wind von rechts: Du hältst Kurs. Steht er rechts, kommt der Wind von links: Du weichst. In der Seglersprache: Backbordbug vor Steuerbordbug.", n: "Wind von verschiedenen Seiten", kurz: "Wer den Wind von links hat, weicht aus.", par: "§ 77 Abs. 4 Z 1" },
    { id: "luv", u: "Beide haben den Baum auf derselben Seite. Dann zählt die Lage: Wer in Luv fährt, also näher dort, wo der Wind herkommt, weicht aus.", n: "Wind von derselben Seite", kurz: "Luv weicht Lee: Wer näher am Wind liegt, weicht aus.", par: "§ 77 Abs. 4 Z 2" },
    { id: "ueberholen", u: "Der Schnellere kommt von hinten und muss sich freihalten. Ein Segelboot geht am anderen in der Regel in Luv vorbei, also auf der Seite, von der der Vordere den Wind hat.", n: "Überholen", kurz: "Wer überholt, hält sich frei.", par: "§ 81" },
    { id: "unsicher", u: "Du hast den Wind von links, und in Luv kommt ein Boot, dessen Segel du nicht erkennst. Es könnte Vorrang haben. Nimm das an und weiche aus.", n: "Nicht zu erkennen", kurz: "Im Zweifel weichst du aus.", par: "§ 77 Abs. 4 Z 3" },
    { id: "ufer", u: "Wer das Ufer rechts hat und ihm folgt, behält den Kurs, auch wenn er sonst ausweichen müsste. Er hat dort keinen Platz.", n: "Am Ufer entlang", kurz: "Wer das Ufer rechts hat und ihm folgt, hält Kurs.", par: "§ 77" },
    { id: "motor", u: "Das gilt auch für Elektroboote und für Segelboote, bei denen der Motor läuft. Ausnahme: Das Motorboot hat das Ufer rechts und folgt ihm, dann behält es den Kurs.", n: "Motorboot und Elektroboot", kurz: "Motor weicht Segel.", par: "§ 77 Abs. 3 Z 1" },
    { id: "muskel", u: "Boote ohne Motor und ohne Segel weichen Segelbooten. Motorboote weichen wiederum ihnen.", n: "Ruderboot und Tretboot", kurz: "Muskelkraft weicht Segel.", par: "§ 77 Abs. 3 Z 2" },
    { id: "brett", u: "Surfbretter mit Segel zählen rechtlich als Schwimmkörper und stehen in der Rangordnung ganz unten. Viele wissen das nicht, also Augen auf.", n: "Surfbrett", kurz: "Schwimmkörper weichen allen.", par: "§ 94 Z 6" },
    { id: "fahrgast", u: "Großen Schiffen lässt du Raum, auch ohne grünen Ball (§ 75). Sie können kaum bremsen und nicht schnell ausweichen.", n: "Fahrgastschiff mit grünem Ball", kurz: "Hat Vorrang vor dir; 50 m Abstand.", par: "§ 94 Z 3, § 97" },
    { id: "blaulicht", u: "Polizei, Feuerwehr und Wasserrettung mit blauem Blinklicht: Platz machen, Fahrt wegnehmen.", n: "Einsatzboot mit Blaulicht", kurz: "Hat Vorrang vor allen.", par: "§ 94 Z 1 und 2" }];

  // Die Regeln selbst, unabhängig davon, wie die Situation entstanden ist: Wer weicht aus?
  function entscheide(s) {
    var a = s.ich, b = s.er, ra, rb, w, la, lb, vor = { blaulicht: 1, fahrgast: 2 };
    if (vor[b.art]) return { weicht: "ich", regel: b.art };
    if (b.art === "brett") return { weicht: "er", regel: "brett" };
    if (s.schneller) return { weicht: s.schneller, regel: "ueberholen" };   // das hintere, schnellere Boot
    if (s.ufer) return { weicht: s.ufer.wer === "ich" ? "er" : "ich", regel: "ufer" };
    if (b.art === "motor") return { weicht: "er", regel: "motor" };
    if (b.art === "ruder" || b.art === "tret") return { weicht: "er", regel: "muskel" };
    ra = S.relativ(a.h, s.wind); rb = S.relativ(b.h, s.wind);
    if (b.ohneSegel && ra < 0) return { weicht: "ich", regel: "unsicher" };
    if (ra * rb < 0) return { weicht: ra < 0 ? "ich" : "er", regel: "seite" };  // Wind von Backbord (links) weicht
    w = S.richtung(s.wind); la = a.x * w[0] + a.y * w[1]; lb = b.x * w[0] + b.y * w[1];
    return { weicht: la > lb ? "ich" : "er", regel: "luv" };
  }

  // ---------- Situationen bauen ----------
  function baue(regel, R, wind) {
    var i, s, z = function (a, b) { return a + (b - a) * R(); }, muenze = function () { return R() < .5; };
    for (i = 0; i < 4000; i++) {
      s = versuch(regel, z, muenze, wind === undefined ? Math.round(z(0, 359)) : wind);
      if (s && gut(s)) { s.regel = regel; s.weicht = entscheide(s).weicht; return s; }
    }
    return null;
  }
  function setz(b, d) { var r = S.richtung(b.h); b.x = -r[0] * d; b.y = -r[1] * d; return b; }
  function segel(h, d, f) { return setz({ art: "segel", h: S.norm(h), farbe: f, v: 1 }, d); }
  function versuch(regel, z, muenze, W) {
    var rel = function () { return (muenze() ? 1 : -1) * z(46, 150); }, ra = rel(), rb, s = { wind: W }, k, art, ich;
    if (regel === "seite" || regel === "luv") {
      rb = regel === "seite" ? -Math.sign(ra) * z(46, 150) : Math.sign(ra) * z(46, 150);
      s.ich = segel(W - ra, D, S.BLAU); s.er = segel(W - rb, D, S.ROT); return s;
    }
    if (regel === "unsicher") { ra = -z(46, 110); s.ich = segel(W - ra, D, S.BLAU); s.er = segel(W + z(-150, 150), D, S.ROT); s.er.ohneSegel = true; return s; }
    if (regel === "ueberholen") {
      ich = muenze(); s.ich = segel(W - ra, 0, S.BLAU); s.er = segel(W - ra + z(-7, 7), 0, S.ROT); s.schneller = ich ? "ich" : "er";
      var h = ich ? s.ich : s.er, v = ich ? s.er : s.ich, d = S.richtung(v.h), q = z(-9, 9); v.x = d[0] * 32; v.y = d[1] * 32; v.v = .55; h.x = -d[0] * 84 - d[1] * q; h.y = -d[1] * 84 + d[0] * q; h.v = 1.25; return s;
    }
    if (regel === "ufer") {                                                // eines folgt dem Ufer rechts von ihm, das andere kommt vom offenen Wasser
      ich = muenze(); s.ich = segel(W - ra, D, S.BLAU); s.er = segel(W - rel(), D, S.ROT); var am = ich ? s.ich : s.er, ab = ich ? s.er : s.ich, w = S.norm(ab.h - am.h);
      if (w < 38 || w > 125) return null;
      s.ufer = { wer: ich ? "ich" : "er", h: am.h };
      var ohne = entscheide({ wind: W, ich: s.ich, er: s.er }); if (ohne.weicht !== s.ufer.wer) return null;   // nur Fälle, in denen die Uferregel den Unterschied macht
      return s;
    }
    s.ich = segel(W - ra, D, S.BLAU); k = S.norm(s.ich.h + (muenze() ? 1 : -1) * z(48, 135));
    art = regel === "muskel" ? (muenze() ? "ruder" : "tret") : regel;
    s.er = setz({ art: art, h: k, v: 1 }, regel === "fahrgast" ? D + 12 : D);
    if (art === "brett" && Math.abs(S.relativ(k, W)) < 46) return null;
    return s;
  }
  function gut(s) {
    var a = s.ich, b = s.er, w = Math.abs(S.norm(a.h - b.h)), v, e = Math.hypot(a.x - b.x, a.y - b.y);
    if (s.schneller) return e > 90;
    if (w < 34 || w > 148 || e < 92) return false;
    if (b.art === "segel" && !b.ohneSegel && S.relativ(a.h, s.wind) * S.relativ(b.h, s.wind) > 0 && !s.ufer) { v = S.richtung(s.wind); if (Math.abs((a.x - b.x) * v[0] + (a.y - b.y) * v[1]) < 46) return false; }
    if (b.ohneSegel) { v = S.richtung(s.wind); if ((b.x - a.x) * v[0] + (b.y - a.y) * v[1] < 46) return false; }
    return true;
  }

  // ---------- Begründung in einem Satz ----------
  function grund(s) {
    var r = s.regel, ich = s.weicht === "ich", ra = S.relativ(s.ich.h, s.wind), von = function (x) { return x >= 0 ? "von rechts (Steuerbord)" : "von links (Backbord)"; }, baum = function (x) { return x >= 0 ? "links" : "rechts"; };
    if (r === "seite") return "Dein Baum steht " + baum(ra) + ", du hast den Wind " + von(ra) + ". Rot hat ihn " + von(-ra) + ". " + (ich ? "Wind von links weicht: du." : "Wind von links weicht: Rot.");
    if (r === "luv") return "Beide haben den Wind " + von(ra) + ". " + (ich ? "Du liegst in Luv, also näher am Wind: Du weichst." : "Rot liegt in Luv, also näher am Wind: Rot weicht.");
    if (r === "ueberholen") return ich ? "Du bist schneller und kommst von hinten: Du überholst und hältst dich frei. Vorbei geht es in der Regel auf der Seite, von der der andere den Wind hat." : "Rot kommt schneller von hinten und überholt. Rot muss sich freihalten, du hältst deinen Kurs.";
    if (r === "unsicher") return "Du hast den Wind von links, und in Luv kommt ein Boot, bei dem du die Segelstellung nicht erkennst. Dann weichst du aus.";
    if (r === "ufer") return ich ? "Rot hat das Ufer rechts und folgt ihm: Es darf Kurs halten, auch wenn sonst du Vorrang hättest." : "Du hast das Ufer rechts und folgst ihm: Du hältst Kurs, auch wenn sonst Rot Vorrang hätte.";
    if (r === "motor") return "Boote mit Motor weichen allen anderen kleinen Booten, auch Elektroboote. Rechne aber damit, dass Mieter die Regel nicht kennen.";
    if (r === "muskel") return "Kleine Boote ohne Motor und ohne Segel weichen Segelbooten.";
    if (r === "brett") return "Surfbretter zählen als Schwimmkörper. Sie stehen in der Reihenfolge ganz unten und weichen allen Booten.";
    if (r === "fahrgast") return "Der grüne Ball zeigt ein Fahrgastschiff mit Vorrang. Du weichst und hältst mindestens 50 m Abstand.";
    return "Polizei, Feuerwehr und Wasserrettung mit Blaulicht haben Vorrang vor allen.";
  }

  // ---------- Ausweichen: hinter dem Heck des anderen durch; geht das wegen Wind oder Ufer nicht, Fahrt wegnehmen und warten ----------
  // liefert { wer, punkte } (Bahn) oder { wer, ab } (wartet bis zum Zeitpunkt ab); gewählt wird das Erste, bei dem der Abstand reicht
  function bahn(s) {
    var a = s.weicht === "ich" ? s.ich : s.er, b = s.weicht === "ich" ? s.er : s.ich, da = S.richtung(a.h), db = S.richtung(b.h), soll = b.art === "fahrgast" ? 56 : 36, l, ab, neu = null;
    function versuch(x) { neu = x; neu.wer = s.weicht; s.bahn = neu; return neu; }
    if (s.schneller) {                                                       // überholen in Luv des Langsameren
      var w = S.richtung(s.wind), sei = (w[0] * -db[1] + w[1] * db[0]) >= 0 ? 1 : -1, n = [-db[1] * sei * 40, db[0] * sei * 40];
      l = weg([[a.x, a.y], [a.x + da[0] * 26, a.y + da[1] * 26], [b.x + n[0] + db[0] * 10, b.y + n[1] + db[1] * 10], [b.x + n[0] + db[0] * 118, b.y + n[1] + db[1] * 118]]);
      return versuch(segelbar(a, l, s.wind) ? { punkte: l } : { ab: 9 });
    }
    if (s.ufer) return versuch({ ab: 9 });
    for (l = 70; l <= 175; l += 15) {
      ab = weg([[a.x, a.y], [a.x + da[0] * 22, a.y + da[1] * 22], [-db[0] * l, -db[1] * l], [-db[0] * l + da[0] * 96, -db[1] * l + da[1] * 96]]);
      if (segelbar(a, ab, s.wind) && abstand(s, versuch({ punkte: ab })) >= soll) return neu;
    }
    for (ab = .4; ab < .95; ab += .06) if (abstand(s, versuch({ ab: ab })) >= soll) return neu;
    return versuch({ ab: 9 });
  }
  function weg(P) { var K = [], i; for (i = 0; i <= 60; i++) K.push(kurve(P, i / 60)); return K; }
  function segelbar(q, K, wind) { if (q.art !== "segel") return true; for (var i = 0; i < 60; i++) if (Math.abs(S.relativ(winkel(K[i], K[i + 1]), wind)) < 40) return false; return true; }
  // kleinster Abstand der beiden Bootskörper (Mittellinien) während des Ausweichens
  function abstand(s) {
    var m = 1e9, t, i, j, L, da, db, la, lb; for (t = 0; t <= 1.001; t += .04) { L = lage(s, t); da = S.richtung(L[0].h); db = S.richtung(L[1].h); la = 26; lb = L[1].art === "fahrgast" ? 42 : 26; for (i = -1; i <= 1; i += .25) for (j = -1; j <= 1; j += .25) m = Math.min(m, Math.hypot(L[0].x + da[0] * la * i - L[1].x - db[0] * lb * j, L[0].y + da[1] * la * i - L[1].y - db[1] * lb * j)); }
    return m;
  }
  function kurve(P, t) { var n = P.length - 1, x = Math.min(n - 1e-6, t * n), i = Math.floor(x), f = x - i, p = function (j) { return j < 0 ? [2 * P[0][0] - P[1][0], 2 * P[0][1] - P[1][1]] : j > n ? [2 * P[n][0] - P[n - 1][0], 2 * P[n][1] - P[n - 1][1]] : P[j]; }, a = p(i - 1), b = p(i), c = p(i + 1), d = p(i + 2); return [0, 1].map(function (k) { return .5 * (2 * b[k] + (c[k] - a[k]) * f + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * f * f + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * f * f * f); }); }
  function winkel(a, b) { return Math.atan2(b[0] - a[0], -(b[1] - a[1])) * 180 / Math.PI; }

  // ---------- zeichnen; t = 0 bis 1 für das Ausweichen ----------
  // Wo beide Boote beim Ausweichen sind, t = 0 bis 1: Einer hält Kurs, der andere weicht (oder nimmt Fahrt weg)
  function lage(s, t) {
    var a = kopie(s.ich), b = kopie(s.er), B1 = s.bahn || bahn(s);
    if (t) [a, b].forEach(function (q, i) {
      var d = S.richtung(q.h), weg = 2.05 * D * t * (q.v || 1), K = B1.punkte, x, j, f;
      if (B1.wer !== (i ? "er" : "ich")) { q.x += d[0] * weg; q.y += d[1] * weg; return; }
      if (K) { x = Math.min(59.999, t * 60); j = Math.floor(x); f = x - j; q.x = K[j][0] + (K[j + 1][0] - K[j][0]) * f; q.y = K[j][1] + (K[j + 1][1] - K[j][1]) * f; q.h = winkel(K[j], K[j + 1]); return; }
      weg = 2.05 * D * (Math.min(t, .3) * .2 + Math.max(0, t - B1.ab) * 1.1); q.x += d[0] * weg; q.y += d[1] * weg; q.killt = q.art === "segel" && t > .03 && t < B1.ab + .02;
    });
    return [a, b];
  }
  function zeichne(s, o) {
    o = o || {}; var t = o.t || 0, L = lage(s, t), a = L[0], b = L[1], aus = "", X = -160, Y = -142, B = 320, H = 284, K = t && s.bahn.punkte, w = s.weicht === "ich" ? a : b;
    function kurs(q, l) { var d = S.richtung(q.h), c = q.farbe || "#6d655a"; return '<line x1="' + S.r1(q.x) + '" y1="' + S.r1(q.y) + '" x2="' + S.r1(q.x + d[0] * l) + '" y2="' + S.r1(q.y + d[1] * l) + '" stroke="' + c + '" stroke-width="2" stroke-dasharray="5 5" stroke-opacity=".75"/>' + S.pfeilKopf(q.x + d[0] * l, q.y + d[1] * l, q.h, 7, c); }
    aus += S.wasser(X, Y, B, H, s.wind);
    if (s.ufer) {
      var u = S.richtung(s.ufer.h), n = [-u[1], u[0]], am = s.ufer.wer === "ich" ? s.ich : s.er, ecken = [[-400, 34], [400, 34], [400, 434], [-400, 434]].map(function (e) { return S.r1(am.x + u[0] * e[0] + n[0] * e[1]) + " " + S.r1(am.y + u[1] * e[0] + n[1] * e[1]); });
      aus += '<path d="M' + ecken.join("L") + 'Z" fill="#cfd9a6" stroke="#8a9a55" stroke-width="3"/><text x="' + S.r1(am.x + n[0] * 60 + u[0] * 96) + '" y="' + S.r1(am.y + n[1] * 60 + u[1] * 96) + '" font-size="13" font-weight="700" fill="#5d6b2f" text-anchor="middle">Ufer</text>';
    }
    if (!t) aus += kurs(a, s.schneller === "ich" ? 66 : s.schneller ? 40 : D - 14) + kurs(b, s.schneller === "er" ? 66 : s.schneller ? 40 : (b.art === "fahrgast" ? D : D - 14));
    if (K) aus += '<path d="M' + K.map(function (p) { return S.r1(p[0]) + " " + S.r1(p[1]); }).join("L") + '" fill="none" stroke="' + (w.farbe || "#6d655a") + '" stroke-width="2" stroke-dasharray="5 5" stroke-opacity=".6"/>';
    aus += S.boot(b, s.wind, b.art === "fahrgast" ? .92 : GR) + S.boot(a, s.wind, GR);
    if (b.ohneSegel) aus += '<circle cx="' + S.r1(b.x) + '" cy="' + S.r1(b.y) + '" r="31" fill="#d5e8ee" fill-opacity=".62"/><text x="' + S.r1(b.x) + '" y="' + S.r1(b.y + 9) + '" font-size="27" font-weight="800" fill="#7a2418" text-anchor="middle">?</text>';
    // Windpfeil in die Ecke, die am weitesten von Booten und Kursen weg ist
    var ecke = o.ecke || s.ecke; if (!ecke) { ecke = [[-128, -110], [128, -110], [-128, 96], [128, 96]].map(function (e) { var m = 1e9, i, d; [s.ich, s.er].forEach(function (q) { d = S.richtung(q.h); for (i = -10; i <= 230; i += 20) m = Math.min(m, Math.hypot(q.x + d[0] * i - e[0], q.y + d[1] * i - e[1]) + (i > 110 ? 40 : 0)); }); if (s.ufer) { var u2 = S.richtung(s.ufer.h), am2 = s.ufer.wer === "ich" ? s.ich : s.er; if ((e[0] - am2.x) * -u2[1] + (e[1] - am2.y) * u2[0] > 10) m -= 30; } return [m, e]; }).sort(function (x, y) { return y[0] - x[0]; })[0][1]; s.ecke = ecke; }
    aus += S.windpfeil(ecke[0], ecke[1], s.wind, .9);
    aus += schilder(namen(s, o.hinweis), s, L, ecke, t);
    return '<svg viewBox="' + X + ' ' + Y + ' ' + B + ' ' + H + '" role="img" aria-label="' + (o.titel || "Zwei Boote auf Begegnungskurs, von oben") + '">' + aus + '</svg>';
  }
  // Schildchen an den Booten; mit hinweis steht dabei, worauf es ankommt (Übersicht und nach der Antwort)
  function namen(s, hinweis) {
    var ra = S.relativ(s.ich.h, s.wind), art = { motor: "Motorboot", ruder: "Ruderboot", tret: "Tretboot", brett: "Surfbrett", fahrgast: "Fahrgastschiff", blaulicht: "Blaulicht" };
    if (s.schneller) return ["Du" + (hinweis && s.schneller === "ich" ? ", schneller" : ""), s.schneller === "er" ? "schneller" : "langsamer"];
    if (!hinweis) return ["Du", ""];
    if (s.regel === "seite") return ra >= 0 ? ["Du, Baum links", "Baum rechts"] : ["Du, Baum rechts", "Baum links"];
    if (s.regel === "luv") return s.weicht === "ich" ? ["Du, in Luv", "in Lee"] : ["Du, in Lee", "in Luv"];
    if (s.regel === "ufer") return s.ufer.wer === "ich" ? ["Du, Ufer rechts", ""] : ["Du", "Ufer rechts"];
    if (s.regel === "unsicher") return ["Du, Baum rechts", "Baum links?"];
    return ["Du", art[s.er.art] || ""];
  }
  // Schildchen dorthin, wo es möglichst nichts verdeckt: Boote, Kurse, Windpfeil, andere Schildchen.
  // Der Platz neben dem Boot wird einmal gesucht und beim Ausweichen beibehalten, sonst springt das Schildchen.
  function schilder(texte, s, jetzt, ecke, t) {
    var plan = t ? s.plan : null, breit = function (x) { return x.length * 6.7 + 13; };
    if (!plan) {
      var L = (t ? [0, .12, .25, .37, .5, .62, .75, .87, 1] : [0]).map(function (z) { return lage(s, z); }); plan = [];
      var voll = L.map(function (l) { var v = [[ecke[0], ecke[1], 27, 6], [ecke[0], ecke[1] + 34, 14, 6]]; l.forEach(function (q) { var d = S.richtung(q.h), n = q.art === "fahrgast" ? 44 : 26, i; for (i = -n; i <= n; i += 8) v.push([q.x + d[0] * i, q.y + d[1] * i, 15, 6]); if (!t) for (i = n + 8; i < D; i += 9) v.push([q.x + d[0] * i, q.y + d[1] * i, 4, 2]); }); return v; });
      texte.forEach(function (x, nr) {
        var best = null, br = breit(x), w, r; plan.push(null); if (!x) return;
        for (w = 0; w < 24; w++) for (r = 20; r <= 60; r += 8) {
          var g = w / 24 * Math.PI * 2, dx = Math.cos(g) * (r + br / 2 * Math.abs(Math.cos(g))), dy = Math.sin(g) * (r + 9), strafe = (r - 20) * .25 * L.length;
          L.forEach(function (l, z) {
            var mx = l[nr].x + dx, my = l[nr].y + dy; if (Math.abs(mx) + br / 2 > 157 || Math.abs(my) > 130) strafe += z && Math.abs(l[nr].x) < 140 ? 15 : z ? 0 : 500;
            voll[z].forEach(function (p) { var ax = Math.max(mx - br / 2 - p[0], 0, p[0] - mx - br / 2), ay = Math.max(my - 9 - p[1], 0, p[1] - my - 9); if (ax * ax + ay * ay < p[2] * p[2]) strafe += p[3]; });
            if (nr && plan[0] && Math.abs(mx - l[0].x - plan[0][0]) < (br + breit(texte[0])) / 2 + 3 && Math.abs(my - l[0].y - plan[0][1]) < 22) strafe += 60;
          });
          if (!best || strafe < best[2]) best = [dx, dy, strafe];
        }
        plan[nr] = best;
      });
      if (t) s.plan = plan;
    }
    return texte.map(function (x, nr) {
      if (!x) return ""; var q = jetzt[nr], br = breit(x), c = q.farbe || "#6d655a", mx = Math.max(-157 + br / 2, Math.min(157 - br / 2, q.x + plan[nr][0])), my = Math.max(-130, Math.min(130, q.y + plan[nr][1]));
      return '<rect x="' + S.r1(mx - br / 2) + '" y="' + S.r1(my - 9) + '" width="' + S.r1(br) + '" height="18" rx="5" fill="#fffdf8" fill-opacity=".95" stroke="' + c + '" stroke-width="1.3"/><text x="' + S.r1(mx) + '" y="' + S.r1(my + 4.3) + '" font-size="12.5" font-weight="700" text-anchor="middle" fill="' + (q.farbe || "#4a4238") + '">' + x + '</text>';
    }).join("");
  }
  function kopie(q) { var k = {}, i; for (i in q) k[i] = q[i]; return k; }

  // Startzahl des Zufalls für das feste Bild jeder Regel in der Übersicht
  var BILD = { seite: 4471, luv: 3354, ueberholen: 4471, unsicher: 4471, ufer: 3354, motor: 4471, muskel: 6705, brett: 5588, fahrgast: 5588, blaulicht: 1120 };
  return { BILD: BILD, REGELN: REGELN, regel: function (id) { return REGELN.filter(function (r) { return r.id === id; })[0]; }, entscheide: entscheide, baue: baue, grund: grund, zeichne: zeichne, lage: lage, abstand: abstand };
})();
