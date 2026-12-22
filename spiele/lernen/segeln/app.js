// app.js — Oberfläche der Segel-Lernseite: Start, Knoten, Vorrang, Manöver, Boot und Begriffe, Fragerunden.
// Inhalte: daten.js (Knoten, Begriffe, Bootsteile, Wissen), vorrang.js (Regeln, Situationen), manoever.js (Kurse, Manöver).
// Zeichnung: seil.js mit den gerechneten Knoten aus formen.js, szene.js (Boote von oben und von der Seite).
// Adressen: #knoten, #knoten/palstek, #knoten/palstek/weg, #knoten/palstek/hand, #vorrang, #vorrang/spiel, #manoever, #boot, #ueben, #ueben/runde
// Lernstand im Browser unter dem Schlüssel segeln_v1 (nicht umbenennen):
//   k     je Kennung, wie oft zuletzt hintereinander richtig; ab 2 gilt „sitzt“ (kn_ Knoten, vr_ Vorrang, ku_ Kurs, ma_ Manöver, be_ Begriff, te_ Bootsteil, wi_ Wissen)
//   weg   Knoten, bei denen „Drüber oder drunter?“ einmal ohne Fehler gelungen ist
//   hand  je Knoten n = wie oft mit echter Leine gelungen, z = beste Zeit in Zehntelsekunden
//   serie beste Serie im Vorrangspiel;  w  zuletzt gewählte Art der Fragerunde
// Für die Prüfung im Browser (tests/browser.mjs) gibt window.SE Einblick in den Zustand.
(function () {
  "use strict";
  var D = SEGELN, V = VORRANG, M = MANOEVER, Z = SZENE, KEY = "segeln_v1", ZIEL = 10;
  var RAENGE = [[0, "Landratte"], [8, "Leichtmatrose"], [25, "Matrose"], [50, "Bootsmann"], [80, "Steuermann"], [110, "Skipper"], [130, "Seebär"]];
  var ARTEN = [["mix", "Gemischt"], ["kn", "Knoten"], ["vr", "Vorrang"], ["ma", "Kurse und Manöver"], ["te", "Bootsteile"], ["be", "Begriffe"], ["wi", "Regeln und Sicherheit"]];
  var FOLGE = ["vr", "kn", "be", "vr", "te", "kn", "ma", "wi", "vr", "be"];                 // gemischte Runde: Vorrang und Knoten am häufigsten
  var FARBEN = ["#d35400", "#1f7a4d", "#7d3c98", "#1f5f8d"];
  var ruhig = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  var stand = lade(), K = null, W = null, H = null, P = null, R = null, kursGrad = 90, teilAn = "mast", lauf = 0, warten = 0, wo = null, rollen = {};

  function $(id) { return document.getElementById(id); }
  function alle(s, in_) { return Array.prototype.slice.call((in_ || document).querySelectorAll(s)); }
  function gr(t) { return t.charAt(0).toUpperCase() + t.slice(1); }
  function mische(a) { for (var i = a.length - 1, j, t; i > 0; i--) { j = Math.floor(Math.random() * (i + 1)); t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function finde(liste, id) { return liste.filter(function (x) { return x.id === id; })[0] || null; }
  function lade() { var s = null; try { s = JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) {} if (!s || typeof s !== "object") s = {}; ["k", "weg", "hand"].forEach(function (f) { if (!s[f] || typeof s[f] !== "object") s[f] = {}; }); s.serie = +s.serie || 0; return s; }
  function sichere() { try { localStorage.setItem(KEY, JSON.stringify(stand)); } catch (e) {} }

  // ---------- Lernstand ----------
  function sitzt(id) { return (stand.k[id] || 0) >= 2; }
  function merke(id, ok) { stand.k[id] = ok ? (stand.k[id] || 0) + 1 : 0; sichere(); }
  function zaehl(vor, liste) { return [liste.filter(function (e) { return sitzt(vor + e.id); }).length, liste.length]; }
  function malHand(id) { return (stand.hand[id] && stand.hand[id].n) || 0; }
  function zeit(z) { return Math.floor(z / 10) + "," + (z % 10) + " s"; }
  var BEREICHE = {
    weg: function () { return [D.knoten.filter(function (k) { return stand.weg[k.id]; }).length, D.knoten.length]; },
    hand: function () { return [D.knoten.filter(function (k) { return malHand(k.id) >= ZIEL; }).length, D.knoten.length]; },
    kn: function () { return zaehl("kn_", D.knoten); }, vr: function () { return zaehl("vr_", V.REGELN); },
    ma: function () { var a = zaehl("ku_", M.KURSE), b = zaehl("ma_", M.LISTE); return [a[0] + b[0], a[1] + b[1]]; },
    te: function () { return zaehl("te_", D.teile); }, be: function () { return zaehl("be_", D.begriffe); }, wi: function () { return zaehl("wi_", D.wissen); }
  };
  function punkte() { var s = 2 * BEREICHE.hand()[0]; for (var b in BEREICHE) s += BEREICHE[b]()[0]; return s; }
  function rang(p) { var i = 0; while (i + 1 < RAENGE.length && p >= RAENGE[i + 1][0]) i++; return { n: RAENGE[i][1], dann: RAENGE[i + 1] ? RAENGE[i + 1][1] : null, bis: RAENGE[i + 1] ? RAENGE[i + 1][0] : 0 }; }

  // ---------- Bewegung: es läuft immer nur eine ----------
  function halt() { lauf++; clearTimeout(warten); if (H && H.takt) { clearInterval(H.takt); H.takt = 0; } }
  function fahre(von, bis, dauer, schritt, danach) {
    var n = ++lauf, anfang = null;
    if (ruhig || dauer < 20) { schritt(bis); if (danach) danach(); return; }
    function tick(j) { if (n !== lauf) return; if (anfang === null) anfang = j; var f = Math.min(1, (j - anfang) / dauer); schritt(von + (bis - von) * f); if (f < 1) requestAnimationFrame(tick); else if (danach) danach(); }
    requestAnimationFrame(tick);
  }
  function spaeter(ms, was) { var n = lauf; clearTimeout(warten); warten = setTimeout(function () { if (n === lauf) was(); }, ruhig ? 0 : ms); }

  // ---------- Ansichten und Adressen ----------
  var ANSICHTEN = ["start", "knoten", "knot", "weg", "hand", "vorrang", "spiel", "manoever", "boot", "ueben", "runde"];
  function zeig(name, haupt, voll) {
    ANSICHTEN.forEach(function (n) { $("v-" + n).hidden = n !== name; });
    alle("nav button").forEach(function (b) { b.className = b.getAttribute("data-geh") === haupt ? "an" : ""; });
    document.body.className = voll ? "lernt" : "";
  }
  function geh(z) { if (location.hash.replace(/^#/, "") === z) leite(); else location.hash = z; }
  function leite() {
    var z = location.hash.replace(/^#/, ""), t = z.split("/"), k = t[0] === "knoten" && t[1] ? finde(D.knoten, t[1]) : null, alt = wo;
    halt(); if (alt !== null) rollen[alt] = window.scrollY; wo = z;
    if (k) { if (t[2] === "weg") wegLos(k); else if (t[2] === "hand") handLos(k); else knotSeite(k); }
    else if (t[0] === "knoten") knotenListe();
    else if (t[0] === "vorrang") { if (t[1] === "spiel") spielLos(); else vorrang(); }
    else if (t[0] === "manoever") manoever();
    else if (t[0] === "boot") boot();
    else if (t[0] === "ueben") { if (t[1] === "runde") { if (!R) starteRunde(artGewaehlt()); else zeigRunde(); } else ueben(); }
    else { wo = ""; start(); }
    window.scrollTo(0, alt !== null && z !== alt && alt.indexOf(z + "/") === 0 && t.length === 1 ? rollen[z] || 0 : 0);
  }

  // ---------- Start ----------
  function fz(text, z, ziel) { return '<button class="fz" data-geh="' + ziel + '"><span>' + text + '</span><span class="zahl">' + z[0] + ' von ' + z[1] + '</span><span class="fort"><i style="width:' + Math.round(z[0] / z[1] * 100) + '%"></i></span></button>'; }
  function naechstes() {
    var k = D.knoten.filter(function (k) { return !stand.weg[k.id]; })[0], h = D.knoten.filter(function (k) { return malHand(k.id) < ZIEL; })[0];
    return k ? ["Weiter: " + k.n + " lernen", "knoten/" + k.id] : h ? ["Weiter: " + h.n + " mit echter Leine", "knoten/" + h.id + "/hand"] : null;
  }
  function start() {
    var p = punkte(), r = rang(p), n = naechstes();
    $("v-start").innerHTML = '<h1>Segeln</h1><p class="klein">Knoten, Vorrang und Manöver für den A‑Schein.</p>' +
      '<div class="karte rang"><div class="tier" aria-hidden="true">⛵</div><div><span class="etikett">Dein Rang</span><b id="rangName">' + r.n + '</b><span class="klein">' + (r.dann ? 'noch ' + (r.bis - p) + (r.bis - p === 1 ? ' Punkt' : ' Punkte') + ' bis „' + r.dann + '“' : 'Höher geht es nicht.') + '</span></div></div>' +
      (n ? '<button class="haupt" data-geh="' + n[1] + '">' + n[0] + '</button>' : '') +
      '<div class="knopfzeile"><button class="neben" data-geh="vorrang/spiel">Vorrang: Kurs halten oder ausweichen?</button><button class="neben" data-akt="runde" data-art="mix">Zehn Fragen gemischt</button></div>' +
      '<div class="karte">' + fz("Knoten im Kopf", BEREICHE.weg(), "knoten") + fz("Knoten in der Hand", BEREICHE.hand(), "knoten") + fz("Knoten erkennen und einsetzen", BEREICHE.kn(), "ueben") + fz("Vorrangregeln", BEREICHE.vr(), "vorrang") +
      fz("Kurse und Manöver", BEREICHE.ma(), "manoever") + fz("Bootsteile", BEREICHE.te(), "boot") + fz("Begriffe", BEREICHE.be(), "boot") + fz("Regeln und Sicherheit", BEREICHE.wi(), "ueben") + '</div>' +
      '<div class="karte"><span class="etikett">Prüfung für den A‑Schein</span><ul class="schlicht"><li>Theorie: 40 Fragen in 60 Minuten, mindestens 32 richtig.</li><li>Praxis: ablegen, wenden, halsen, Boje über Bord, Kurse, Knoten.</li><li>Alle Fragen stehen beim <a href="https://segelverband.at/ausbildung/pruefungswesen-binnen/bfa-binnen" target="_blank" rel="noopener">Segelverband</a>. Die Fragen hier sind eigene und ersetzen den Katalog nicht.</li></ul></div>' +
      '<p class="klein">„Im Kopf“: „Drüber oder drunter?“ ohne Fehler. „In der Hand“: ' + ZIEL + '-mal mit echter Leine geknotet, zählt drei Punkte. Bei den Fragen sitzt etwas, wenn du es zweimal hintereinander richtig hattest. Der Lernstand liegt nur in diesem Browser.</p>';
    zeig("start", "");
  }

  // ---------- Knoten zeichnen ----------
  function kSchritte(k) { return SEIL.schritte(k.form); }
  function mal(c, k, o) {
    var p = { breit: c.clientWidth, rahmen: k.rahmen, natur: k.natur, blau: k.blau, kopf: k.kopf, platte: k.platte, schrift: c.clientWidth > 520 ? 14.5 : 12.5 }, i;
    for (i in o) p[i] = o[i];
    if (k.kopfFest && o.fest) p.kopf = k.kopf + (k.kopfFest - k.kopf) * o.fest;
    if (p.breit) SEIL.bild(c, o.form || k.form, p);
  }
  function flaeche(id, rahmen, text, mehr) { return '<canvas id="' + id + '" style="aspect-ratio:' + (rahmen[2] - rahmen[0]) + '/' + (rahmen[3] - rahmen[1]) + '" role="img" aria-label="' + text + '"' + (mehr || '') + '></canvas>'; }
  function gleich(r, v) { var b = r[2] - r[0], h = r[3] - r[1], x = (r[0] + r[2]) / 2, y = (r[1] + r[3]) / 2; if (b / h < v) b = h * v; else h = b / v; return [x - b / 2, y - h / 2, x + b / 2, y + h / 2]; }
  function schilder(k) { return k.enden.map(function (e) { return { t: e[2], seil: e[0], wo: e[1] === "fest" ? "fest" : "", farbe: e[1] === "fest" ? "blau" : "orange" }; }).concat(k.dinge.map(function (d) { return { t: d[0], an: [d[1], d[2], 0] }; })); }
  function neuAb(k, i) { var s = SEIL.form(k.form).schritte; return s[0].map(function (_, j) { return i > 1 ? s[i - 2][j] : 0; }); }
  function schrittBild(k, i) { var n = kSchritte(k); return i <= n ? { t: i, neuVon: neuAb(k, i), texte: schilder(k) } : { t: n, fest: 1, texte: schilder(k) }; }
  function legende(k) { return '<div class="legende"><span><i></i>festes Ende' + (/Boot/.test(k.enden[0][2]) ? ', hängt am Boot' : k.id === "acht" ? ', hängt am Segel' : ', hier kommt der Zug') + '</span><span class="los"><i></i>loses Ende, damit knotest du</span></div>'; }
  // Bilder erst zeichnen, wenn sie in Sicht kommen
  function nachUndNach(liste) {
    if (!("IntersectionObserver" in window)) { liste.forEach(function (x) { x[1](x[0]); }); return; }
    var io = new IntersectionObserver(function (e) { e.forEach(function (q) { if (!q.isIntersecting) return; io.unobserve(q.target); liste.forEach(function (x) { if (x[0] === q.target) { x[1](x[0]); x[0].setAttribute("data-da", "1"); } }); }); }, { rootMargin: "300px 0px" });
    liste.forEach(function (x) { io.observe(x[0]); });
  }

  // ---------- Knoten: Liste ----------
  function knotenListe() {
    $("v-knoten").innerHTML = '<h1>Knoten</h1><p class="klein">Neun Knoten, alle nach demselben Muster gezeichnet. Das feste Ende ist blau und kommt von links, das lose Ende ist orange.</p>' +
      '<div class="legende"><span><i></i>festes Ende: hier ist der Zug, meist hängt das Boot dran</span><span class="los"><i></i>loses Ende: damit knotest du</span></div>' +
      '<div class="kacheln">' + D.knoten.map(function (k) { var n = malHand(k.id); return '<button class="kn" data-geh="knoten/' + k.id + '">' + flaeche("kl-" + k.id, [0, 0, 3, 2], k.n) + '<b>' + k.n + '</b><span class="was">' + k.kurz + '</span><span class="stand"><span' + (stand.weg[k.id] ? ' class="an">im Kopf ✓' : '>im Kopf –') + '</span><span' + (n >= ZIEL ? ' class="an">Hand ✓' : '>Hand ' + n + '/' + ZIEL) + '</span></span></button>'; }).join("") + '</div>' +
      '<div class="karte"><span class="etikett">So lernst du einen Knoten</span><ol class="schlicht"><li>Nimm eine Leine von gut einem Meter, 6 bis 8 mm dick, und lass dir den Knoten vormachen.</li><li>„Drüber oder drunter?“: Du entscheidest an jeder Kreuzung selbst.</li><li>Knote ihn ' + ZIEL + '-mal mit der echten Leine, auf Zeit und ohne hinzuschauen.</li></ol></div>' +
      '<div class="karte"><span class="etikett">Wörter, die in jeder Anleitung vorkommen</span><div class="paar">' + ["part", "bucht", "auge", "toern", "schlag"].map(function (id) { var b = finde(D.begriffe, id); return '<div><b>' + gr(b.w) + '</b><span>' + gr(b.k) + '</span></div>'; }).join("") + '</div></div>';
    zeig("knoten", "knoten");
    nachUndNach(D.knoten.map(function (k) { return [$("kl-" + k.id), function (c) { mal(c, k, { t: kSchritte(k), fest: 1, rahmen: gleich(k.klein, 1.5) }); }]; }));
  }

  // ---------- Knoten: Anleitung ----------
  function knotSeite(k) {
    var n = k.schritte.length, i = D.knoten.indexOf(k), vor = D.knoten[i - 1], nach = D.knoten[i + 1], hz = stand.hand[k.id], h;
    K = { k: k, n: n, p: n, dreh: 0, nick: 0, spielt: false };
    h = '<button class="link" data-geh="knoten">‹ Alle Knoten</button><h1 style="margin-top:4px">' + k.n + '</h1><p style="margin-top:0">' + k.kurz + '.' + (k.auch ? ' <span class="klein">Auch: ' + k.auch + '.</span>' : '') + '</p><p class="klein">' + k.wo + '</p>' + legende(k) +
      '<div class="karte buehne">' + flaeche("kGross", k.rahmen, k.n) + '<div class="satz"><span class="nr" id="kNr"></span><p id="kSatz" aria-live="polite"></p></div>' +
      '<div class="steuer"><button class="neben pfeil" data-akt="kZurueck" aria-label="Schritt zurück">‹</button><button class="haupt" id="kSpiel" data-akt="kSpiel">Vormachen</button><button class="neben pfeil" data-akt="kVor" aria-label="Schritt weiter">›</button></div>' +
      '<div class="unten"><span class="klein" id="kDrehHinweis">Ziehen dreht den Knoten.</span><button class="link" id="kHinten" data-akt="kHinten">von hinten</button></div></div>' +
      '<h2>Alle Schritte</h2><div class="schritte">' + k.schritte.map(function (t, j) { return '<figure>' + flaeche("ks-" + (j + 1), k.rahmen, k.n + ", Schritt " + (j + 1)) + '<figcaption><span class="nr' + (j === n - 1 ? ' ziel' : '') + '">' + (j === n - 1 ? '✓' : j + 1) + '</span><span>' + t + '</span></figcaption></figure>'; }).join("") + '</div>' +
      '<h2>Prüfen und lösen</h2><div class="karte"><div class="hinweis"><span class="z">✓</span><p><b>Richtig, wenn:</b> ' + k.pruef + '</p></div><div class="hinweis"><span class="z x">!</span><div><p><b>Typischer Fehler:</b> ' + k.fehler + '</p>' + (k.falsch ? '<div class="falschbild">' + flaeche("kFalsch", k.rahmenFalsch || k.rahmen, k.n + ", falsch gelegt") + '<p class="klein" style="margin:4px 6px 6px"><span class="schlecht">So nicht:</span> ' + k.warum + '</p></div>' : '') + '</div></div><div class="hinweis"><span class="z o">↺</span><p><b>Lösen:</b> ' + k.loesen + '</p></div></div>' +
      '<h2>Üben</h2><div class="karte uebkarte"><div><b>Drüber oder drunter?</b><div class="klein">' + (stand.weg[k.id] ? '<span class="gut">✓ ohne Fehler geschafft</span>' : 'Du entscheidest an jeder Kreuzung.') + '</div></div><button class="haupt" data-geh="knoten/' + k.id + '/weg">Los</button></div>' +
      '<div class="karte uebkarte"><div><b>Mit echter Leine</b><div class="klein">' + malHand(k.id) + ' von ' + ZIEL + (hz && hz.z ? ' · beste Zeit ' + zeit(hz.z) : ' · mit Stoppuhr') + '</div></div><button class="haupt" data-geh="knoten/' + k.id + '/hand">Los</button></div>' +
      '<h2>Video</h2><div class="karte" style="padding-top:5px;padding-bottom:5px">' + k.video.map(function (v) { return '<a class="video" href="' + v[1] + '" target="_blank" rel="noopener"><i></i><span>' + v[0] + '<small>' + v[2] + ' auf YouTube</small></span></a>'; }).join("") + '</div>' +
      '<div class="knopfzeile">' + (vor ? '<button class="neben" data-geh="knoten/' + vor.id + '">‹ ' + vor.n + '</button>' : '') + (nach ? '<button class="neben" data-geh="knoten/' + nach.id + '">' + nach.n + ' ›</button>' : '') + '</div>';
    $("v-knot").innerHTML = h; zeig("knot", "knoten"); malK(true); dreher($("kGross"));
    nachUndNach(k.schritte.map(function (_, j) { return [$("ks-" + (j + 1)), function (c) { mal(c, k, schrittBild(k, j + 1)); }]; }).concat(k.falsch ? [[$("kFalsch"), function (c) { mal(c, k, { form: k.falsch, rahmen: k.rahmenFalsch || k.rahmen }); }]] : []));
  }
  function malK(ruhe) {
    var k = K.k, nS = kSchritte(k), t = Math.min(K.p, nS), fest = Math.max(0, K.p - nS), i = Math.max(1, Math.min(K.n, Math.ceil(K.p - 1e-6))), gedreht = Math.abs(K.dreh) > .02 || Math.abs(K.nick) > .02;
    mal($("kGross"), k, { t: t, fest: SEIL.weich(fest), dreh: K.dreh, nick: K.nick, neuVon: K.p > 0 && fest === 0 ? neuAb(k, i) : null, texte: ruhe ? schilder(k) : null });
    $("kNr").textContent = i === K.n ? "✓" : i; $("kNr").className = "nr" + (i === K.n ? " ziel" : ""); $("kSatz").textContent = k.schritte[i - 1];
    $("kSpiel").textContent = K.spielt ? "Anhalten" : "Vormachen"; $("kHinten").textContent = gedreht ? "von vorne" : "von hinten";
  }
  function kFahre(ziel, danach) { var von = K.p; fahre(von, ziel, Math.abs(ziel - von) * 1500, function (p) { K.p = p; malK(p === ziel); }, danach); }
  function kSpielen() {
    K.spielt = true; K.p = 0; malK(false);
    (function weiter() { var z = Math.floor(K.p + 1e-6) + 1; kFahre(z, function () { if (z < K.n) spaeter(1300, weiter); else { K.spielt = false; malK(true); } }); })();
  }
  function kDreh(ziel) { var a = K.dreh, b = K.nick; fahre(0, 1, 700, function (f) { var w = SEIL.weich(f); K.dreh = a + (ziel - a) * w; K.nick = b * (1 - w); malK(f === 1); }); }
  function dreher(c) {
    var d = null;
    c.addEventListener("pointerdown", function (e) { if (e.button) return; d = { x: e.clientX, y: e.clientY, a: K.dreh, b: K.nick, los: false, maus: e.pointerType === "mouse" }; });
    c.addEventListener("pointermove", function (e) {
      if (!d) return; var x = e.clientX - d.x, y = e.clientY - d.y;
      if (!d.los) { if (Math.abs(x) < 6 && !(d.maus && Math.abs(y) > 6)) return; d.los = true; halt(); K.spielt = false; try { c.setPointerCapture(e.pointerId); } catch (f) {} }
      K.dreh = d.a + x * .011; K.nick = d.maus ? Math.max(-1, Math.min(1, d.b + y * .008)) : d.b; malK(false);
    });
    function ende() { if (d && d.los) malK(true); d = null; }
    c.addEventListener("pointerup", ende); c.addEventListener("pointercancel", ende);
  }

  // ---------- Drüber oder drunter? ----------
  function seilLaenge(form, s) { var P = SEIL.form(form).bilder[0][s], l = 0, i; for (i = 1; i < P.length; i++) l += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1], P[i][2] - P[i - 1][2]); return l; }
  function kurzVor(k, l) {                                                  // Ablauf t, bei dem das lose Ende gerade vor der Kreuzung steht
    var S = SEIL.form(k.form).schritte, f = Math.max(0, l.f - 7 / seilLaenge(k.form, l.s)), i = 0; while (i < S.length - 1 && S[i][l.s] < f) i++;
    var vor = i ? S[i - 1][l.s] : 0; return i + (f - vor) / ((S[i][l.s] - vor) || 1);
  }
  function wegSoll(k, l) { return k.wegSeil !== undefined && l.s !== k.wegSeil ? !l.o : !!l.o; }
  function wegLos(k) {
    W = { k: k, liste: k.wege.map(function (i) { return SEIL.lagen(k.form)[i]; }), nr: 0, fehler: 0, erg: [], t: 0, phase: "fahrt" };
    $("v-weg").innerHTML = '<div class="ekopf"><b>' + k.n + '</b><span style="flex:1"></span><button class="link" data-geh="knoten/' + k.id + '">beenden</button></div>' + legende(k) + '<div class="karte buehne" style="padding-bottom:6px">' + flaeche("wBild", k.rahmen, k.n + " im Entstehen") + '</div>' +
      '<div class="punktreihe" id="wPunkte"></div><p id="wFrage" style="text-align:center;font-size:18px;font-weight:600;min-height:1.5em;margin:12px 0 0" aria-live="polite"></p><div class="zwei"><button class="haupt" id="wO" data-akt="wAntwort" data-o="1">Drüber</button><button class="haupt" id="wU" data-akt="wAntwort" data-o="0">Drunter</button></div><div id="wUnten"></div>';
    zeig("weg", "knoten", true); wegFahrt();
  }
  function wegMal(marke, fest) { var l = W.liste[W.nr]; mal($("wBild"), W.k, { t: W.t, fest: fest || 0, marke: marke && l ? [l.x, l.y, 6.5] : null }); }
  function wegPunkte() { $("wPunkte").innerHTML = W.liste.map(function (_, i) { return '<i class="' + (W.erg[i] === undefined ? (i === W.nr ? "j" : "") : W.erg[i] ? "r" : "f") + '"></i>'; }).join(""); }
  function wegKnoepfe(an) { ["wO", "wU"].forEach(function (id) { $(id).disabled = !an; if (an) $(id).className = "haupt"; }); }
  function wegFahrt() {
    var l = W.liste[W.nr], ziel; W.phase = "fahrt"; wegPunkte(); wegKnoepfe(false); $("wUnten").innerHTML = "";
    if (!l) { ziel = kSchritte(W.k); $("wFrage").textContent = "Festziehen …"; fahre(W.t, ziel, Math.max(500, (ziel - W.t) * 1300), function (t) { W.t = t; wegMal(false); }, function () { fahre(0, 1, 900, function (f) { wegMal(false, SEIL.weich(f)); }, wegFertig); }); return; }
    $("wFrage").textContent = "\u00a0"; ziel = Math.max(W.t, kurzVor(W.k, l));
    fahre(W.t, ziel, Math.max(250, (ziel - W.t) * 1300), function (t) { W.t = t; wegMal(false); }, function () { W.phase = "frage"; wegMal(true); $("wFrage").textContent = W.k.wegFrage || "Drüber oder drunter?"; wegKnoepfe(true); });
  }
  function wegAntwort(o) {
    if (!W || W.phase !== "frage") return;
    var l = W.liste[W.nr], soll = wegSoll(W.k, l), ok = o === soll; W.phase = "antwort"; W.erg[W.nr] = ok; if (!ok) W.fehler++;
    wegKnoepfe(false); $(soll ? "wO" : "wU").className = "haupt gutk"; if (!ok) $(o ? "wO" : "wU").className = "haupt falschk"; wegPunkte();
    $("wFrage").innerHTML = ok ? '<span class="gut">Richtig.</span>' : '<span class="schlecht">Hier geht es ' + (soll ? 'drüber' : 'drunter') + '.</span>';
    function weiter() { W.nr++; wegFahrt(); }
    if (ok) spaeter(450, weiter); else { W.weiter = weiter; $("wUnten").innerHTML = '<button class="neben" data-akt="wWeiter">Weiter</button>'; }
  }
  function wegFertig() {
    var k = W.k, neu = !W.fehler && !stand.weg[k.id]; W.phase = "fertig"; if (!W.fehler) { stand.weg[k.id] = 1; sichere(); }
    $("wPunkte").nextElementSibling.nextElementSibling.style.display = "none";
    $("wFrage").innerHTML = W.fehler ? (W.fehler === 1 ? 'Ein Fehler.' : W.fehler + ' Fehler.') + ' Gleich noch einmal?' : '<span class="gut">Ohne Fehler.' + (neu ? ' Der Weg ist im Kopf.' : '') + '</span>';
    $("wUnten").innerHTML = (W.fehler ? '<button class="haupt" data-akt="wNochmal">Noch einmal</button>' : '<button class="haupt" data-geh="knoten/' + k.id + '/hand">Jetzt mit echter Leine</button><button class="neben" data-akt="wNochmal">Noch einmal</button>') + '<button class="neben" data-geh="knoten/' + k.id + '">Zur Anleitung</button>';
  }

  // ---------- Mit echter Leine ----------
  function handLos(k) {
    H = { k: k, takt: 0, ab: 0, z: 0 };
    $("v-hand").innerHTML = '<div class="ekopf"><b>' + k.n + '</b><span style="flex:1"></span><button class="link" data-geh="knoten/' + k.id + '">beenden</button></div><div class="karte" style="text-align:center"><p id="hText">Leine bereitlegen. Drück auf Start und knote ohne Anleitung.</p><div class="uhr" id="hUhr">0,0 s</div><p class="klein" id="hStand"></p></div><div id="hKnopf"><button class="haupt" data-akt="hStart">Start</button></div>';
    handStand(); zeig("hand", "knoten", true);
  }
  function handStand() { var h = stand.hand[H.k.id]; $("hStand").textContent = malHand(H.k.id) + " von " + ZIEL + " geschafft" + (h && h.z ? ", beste Zeit " + zeit(h.z) : ""); }
  function handStart() { H.ab = Date.now(); $("hText").textContent = "Die Uhr läuft."; $("hKnopf").innerHTML = '<button class="haupt" data-akt="hStopp">Fertig</button>'; clearInterval(H.takt); H.takt = setInterval(function () { $("hUhr").textContent = zeit(Math.floor((Date.now() - H.ab) / 100)); }, 100); }
  function handStopp() {
    var k = H.k; clearInterval(H.takt); H.takt = 0; H.z = Math.max(1, Math.floor((Date.now() - H.ab) / 100)); $("hUhr").textContent = zeit(H.z);
    $("hText").innerHTML = '<b>Vergleiche:</b> ' + k.pruef;
    $("hKnopf").innerHTML = '<div class="karte buehne">' + flaeche("hBild", k.rahmen, k.n + ", fertig") + '</div><p style="text-align:center;font-weight:600">Sieht deiner auch so aus?</p><div class="zwei"><button class="haupt" data-akt="hJa">Ja</button><button class="neben" data-akt="hNein">Nein</button></div>';
    mal($("hBild"), k, { t: kSchritte(k), fest: 1, texte: schilder(k) });
  }
  function handErgebnis(ok) {
    var k = H.k, h = stand.hand[k.id] || { n: 0, z: 0 }, rekord = false;
    if (ok) { h.n++; if (!h.z || H.z < h.z) { rekord = h.z > 0; h.z = H.z; } stand.hand[k.id] = h; sichere(); }
    $("hText").innerHTML = ok ? '<span class="gut">' + (h.n === ZIEL ? 'Das zehnte Mal: Der Knoten ist in der Hand.' : rekord ? 'Neue Bestzeit.' : 'Zählt.') + '</span>' : 'Zählt noch nicht. Schau dir den Weg noch einmal an.';
    handStand(); $("hKnopf").innerHTML = '<button class="haupt" data-akt="hStart">Noch einmal</button><button class="neben" data-geh="knoten/' + k.id + '">Zur Anleitung</button>';
  }

  // ---------- Vorrang ----------
  function zufall(s) { return function () { s = (s * 16807) % 2147483647; return s / 2147483647; }; }
  var MUSTER = {};                                                          // je Regel ein festes Bild für die Übersicht
  function muster(id) { return MUSTER[id] || (MUSTER[id] = V.baue(id, zufall(V.BILD[id]), 0)); }
  function musterBild(id) { return V.zeichne(muster(id), { hinweis: true }); }
  function vorrang() {
    $("v-vorrang").innerHTML = '<h1>Vorrang</h1><p class="klein">Nach der Seen- und Fluss-Verkehrsordnung (SFVO). Sie gilt auch auf der Alten Donau. In den Bildern hier kommt der Wind von oben, im Spiel von überall.</p>' +
      '<button class="haupt" data-geh="vorrang/spiel">Kurs halten oder ausweichen?' + (stand.serie ? ' <span style="font-weight:400">Rekord ' + stand.serie + '</span>' : '') + '</button>' +
      '<div class="karte"><span class="etikett">Zwei Segelboote: zwei Fragen</span><ol class="schlicht"><li><b>Wo steht dein Baum?</b> Links: Du hast Vorrang vor allen, deren Baum rechts steht. Rechts: Du weichst allen aus, deren Baum links steht.</li><li><b>Steht der Baum bei beiden auf derselben Seite?</b> Dann weicht, wer in Luv ist, also näher am Wind.</li></ol></div>' +
      '<h2>Die Regeln</h2><div class="regeln">' + V.REGELN.map(function (r) { return '<div class="karte"><div class="bild" id="vb-' + r.id + '">' + musterBild(r.id) + '</div><h3>' + r.n + (sitzt("vr_" + r.id) ? ' <span class="gut">✓</span>' : '') + '</h3><p class="merk">' + r.kurz + '</p><p style="margin:4px 0">' + r.u + '</p><div class="unten" style="padding:0"><span class="klein">SFVO ' + r.par + '</span><button class="link" data-akt="vZeig" data-id="' + r.id + '">Ausweichen zeigen</button></div></div>'; }).join("") + '</div>' +
      '<h2>Nachschlagen</h2>' +
      klapp("Wer kommt vor wem?", '<ol class="schlicht"><li>Polizei mit Blaulicht</li><li>Feuerwehr und Wasserrettung mit Blaulicht</li><li>Fahrgastschiffe mit grünem Ball und schwer bewegliche Fahrzeuge</li><li>Berufsfischer mit weißem Ball</li><li>alle anderen Boote, untereinander: Segel vor Muskelkraft vor Motor</li><li>Surfbretter und andere Schwimmkörper</li></ol><p class="klein">Abstand zu Fahrgastschiffen mit grünem Ball, Berufsfischern mit weißem Ball und Taucherbooten: mindestens 50 m (SFVO § 94, § 97 bis § 99).</p>') +
      klapp("So weichst du richtig aus", '<ul class="schlicht"><li>Früh und deutlich, damit der andere es sieht.</li><li>Hinter seinem Heck vorbei, möglichst nicht vor dem Bug.</li><li>Geht das wegen des Windes nicht: anluven oder die Schoten fieren und warten.</li><li>Wer Vorrang hat, hält Kurs und Tempo. Reagiert der andere nicht, rufst du „Raum!“ und weichst im letzten Moment selbst aus.</li><li>Schwimmer müssen Booten fernbleiben (§ 100). Verlass dich nicht darauf und halte weiten Abstand.</li></ul>') +
      klapp("Alte Donau", '<ul class="schlicht"><li>Es gelten dieselben Vorrangregeln.</li><li>Motorboote dürfen höchstens 10 km/h fahren. Segel- und Ruderboote sind davon ausgenommen.</li><li>Brücken sind Engstellen: durchfahren und im Umkreis von 30 m nicht verweilen.</li></ul><p class="klein">Verordnung für die Alte Donau, in Kraft seit 1. Jänner 2026.</p>') +
      klapp("Schallzeichen", '<div class="paar">' + [["1 langer Ton", "Achtung"], ["1 kurzer Ton", "Ich drehe nach Steuerbord (rechts)"], ["2 kurze Töne", "Ich drehe nach Backbord (links)"], ["3 kurze Töne", "Meine Maschine geht rückwärts"], ["4 kurze Töne", "Ich kann nicht steuern (manövrierunfähig)"], ["Viele sehr kurze", "Gefahr eines Zusammenstoßes"], ["Lange Töne, wiederholt", "Notsignal"]].map(function (t) { return '<div><b>' + t[0] + '</b><span>' + t[1] + '</span></div>'; }).join("") + '</div>');
    zeig("vorrang", "vorrang");
  }
  function klapp(titel, inhalt, offen) { return '<details class="karte"' + (offen ? ' open' : '') + '><summary>' + titel + '</summary><div>' + inhalt + '</div></details>'; }
  function ausweichen(feld, s, danach) { fahre(0, 1, 3000, function (t) { feld.innerHTML = V.zeichne(s, { t: Math.max(.001, t), hinweis: true }); }, danach); }

  // ---------- Vorrangspiel ----------
  function spielLos() { P = { serie: 0, richtig: 0, gesamt: 0, zuletzt: "" }; zeig("spiel", "vorrang", true); spielNeu(); }
  function ziehRegel(zuletzt) {
    var topf = []; V.REGELN.forEach(function (r) { var n = r.id === "seite" || r.id === "luv" ? 4 : r.id === zuletzt ? 0 : 1; if (!sitzt("vr_" + r.id)) n *= 2; while (n--) topf.push(r.id); });
    return topf[Math.floor(Math.random() * topf.length)];
  }
  function spielNeu(regel) {
    regel = regel || ziehRegel(P.zuletzt); P.s = V.baue(regel, Math.random); P.zuletzt = regel; P.fertig = false;
    $("v-spiel").innerHTML = '<div class="ekopf"><span class="klein" id="sStand"></span><span style="flex:1"></span><button class="link" data-geh="vorrang">beenden</button></div><div class="flaeche" style="padding-top:12px"><div class="bild" id="sBild">' + V.zeichne(P.s) + '</div>' + spielKnoepfe("sAntwort") + '<div class="urteil" id="sUrteil" hidden></div></div><div id="sUnten"></div>';
    spielStand(); window.scrollTo(0, 0);
  }
  function spielKnoepfe(akt) { return '<span class="gross">Du bist Blau. Was machst du?</span><div class="zwei" style="width:100%;margin-top:4px"><button class="haupt" data-akt="' + akt + '" data-w="halten">Kurs halten</button><button class="haupt" data-akt="' + akt + '" data-w="weichen">Ausweichen</button></div>'; }
  function spielFarben(in_, s, wahl) { var soll = s.weicht === "ich" ? "weichen" : "halten"; alle(".zwei button", in_).forEach(function (b) { var w = b.getAttribute("data-w"); b.disabled = true; b.className = "haupt" + (w === soll ? " gutk" : w === wahl ? " falschk" : ""); }); return wahl === soll; }
  function spielStand() { $("sStand").innerHTML = 'Serie <b>' + P.serie + '</b> · Rekord <b>' + stand.serie + '</b>' + (P.gesamt ? ' · ' + P.richtig + ' von ' + P.gesamt + ' richtig' : ''); }
  function spielAntwort(wahl) {
    if (!P || P.fertig) return; P.fertig = true; var s = P.s, ok = spielFarben($("v-spiel"), s, wahl), rekord = false;
    P.gesamt++; if (ok) { P.richtig++; P.serie++; if (P.serie > stand.serie) { rekord = P.serie > 2; stand.serie = P.serie; } } else P.serie = 0;
    merke("vr_" + s.regel, ok); spielStand();
    $("sUrteil").innerHTML = (ok ? '<span class="gut">Richtig.</span>' + (rekord ? ' <b>Neuer Rekord: ' + P.serie + '.</b>' : '') : '<span class="schlecht">Falsch.</span>') + ' ' + V.grund(s) + ' <span class="klein">SFVO ' + V.regel(s.regel).par + '</span>'; $("sUrteil").hidden = false;
    $("sUnten").innerHTML = '<button class="haupt" id="sWeiter" data-akt="sWeiter">Weiter</button>'; $("sWeiter").focus({ preventScroll: true }); ausweichen($("sBild"), s);
  }

  // ---------- Kurse und Manöver ----------
  function manoever() {
    $("v-manoever").innerHTML = '<h1>Kurse und Manöver</h1><p class="klein">Der Wind kommt in allen Bildern von oben.</p><h2>Kurse zum Wind</h2><div class="karte"><div class="rose" id="rose"></div><input type="range" id="roseRegler" min="0" max="359" step="1" value="' + kursGrad + '" aria-label="Kurs des Bootes" style="width:100%;accent-color:#1f4e5f;margin-top:10px"><div id="roseText" aria-live="polite"></div></div>' +
      '<h2>Manöver</h2>' + M.LISTE.map(function (m) { return '<div class="karte manoever" id="m-' + m.id + '"><div class="breit"><h3>' + m.n + (sitzt("ma_" + m.id) ? ' <span class="gut">✓</span>' : '') + '</h3><p style="margin:2px 0 0">' + m.kurz + '. <span class="klein">' + m.wann + '</span></p></div><div><div class="bild">' + M.zeichne(m, null) + '</div><button class="neben" data-akt="mSpiel" data-id="' + m.id + '">Abspielen</button></div><div><ol class="ablauf">' + m.schritte.map(function (s, i) { return '<li><span class="nr">' + (i + 1) + '</span><span>' + s[1] + '</span></li>'; }).join("") + '</ol><div class="hinweis"><span class="z x">!</span><p><b>Typischer Fehler:</b> ' + m.fehler + '</p></div></div></div>'; }).join("") +
      '<h2>Wenn es eng wird</h2>' + M.ZETTEL.map(function (z) { return klapp(z.n, '<ol class="schlicht">' + z.p.map(function (p) { return '<li>' + p + '</li>'; }).join("") + '</ol>'); }).join("") + '<button class="haupt" data-akt="runde" data-art="ma">Kurse und Manöver abfragen</button>';
    zeig("manoever", "manoever"); malRose();
  }
  function malRose() {
    var k = M.kurs(Z.kursName(Z.relativ(kursGrad, 0))), rel = Z.relativ(kursGrad, 0), bug = k.id === "wind" ? "" : rel > 0 ? "Wind von rechts, Baum links: Backbordbug, du hast Vorrang vor Steuerbordbug." : "Wind von links, Baum rechts: Steuerbordbug, du weichst Booten auf Backbordbug.";
    $("rose").innerHTML = M.rose(kursGrad);
    $("roseText").innerHTML = '<h3 style="margin-top:8px">' + k.n + '</h3><p style="margin:2px 0 6px">' + k.u + '</p><div class="paar"><div><b>Segel</b><span>' + gr(k.segel) + '</span></div><div><b>Schwert</b><span>' + gr(k.schwert) + '</span></div><div><b>Gewicht</b><span>' + gr(k.crew) + '</span></div>' + (bug ? '<div><b>Bug</b><span>' + bug + '</span></div>' : '') + '</div>';
  }
  function roseZieh(e) { var q = $("rose").querySelector("svg").getBoundingClientRect(), x = (e.clientX - q.left) / q.width * 340 - 170, y = (e.clientY - q.top) / q.height * 340 - 178; if (Math.hypot(x, y) < 12) return; kursGrad = (Math.round(Math.atan2(x, -y) * 180 / Math.PI) + 360) % 360; $("roseRegler").value = kursGrad; malRose(); }
  function mSpiel(id) {
    var m = finde(M.LISTE, id), feld = $("m-" + id).querySelector(".bild"), li = alle("ol.ablauf li", $("m-" + id));
    alle(".manoever").forEach(function (x) { var n = finde(M.LISTE, x.id.slice(2)); x.querySelector(".bild").innerHTML = M.zeichne(n, null); alle("li.jetzt", x).forEach(function (l) { l.className = ""; }); });
    fahre(0, 1, 1700 * m.schritte.length, function (t) { feld.innerHTML = M.zeichne(m, t); var j = M.schrittVon(m, t); li.forEach(function (l, i) { l.className = i === j ? "jetzt" : ""; }); }, function () { spaeter(1500, function () { feld.innerHTML = M.zeichne(m, null); li.forEach(function (l) { l.className = ""; }); }); });
  }

  // ---------- Boot und Begriffe ----------
  function boot() {
    $("v-boot").innerHTML = '<h1>Boot und Begriffe</h1><p class="klein">Tippe auf ein Wort, dann leuchtet der Teil auf.</p><div class="karte"><div class="klebt"><div class="bootbild" id="bBild"></div><p class="teilsatz" id="bSatz" aria-live="polite"></p></div><div class="chips" id="bWahl">' + D.teile.map(function (t) { return '<button data-akt="bTeil" data-id="' + t.id + '">' + t.n + '</button>'; }).join("") + '</div></div>' +
      '<button class="haupt" data-akt="runde" data-art="te">Bootsteile abfragen</button><h2>Begriffe</h2><div class="karte paar">' + D.begriffe.map(function (b) { return '<div><b>' + gr(b.w) + (sitzt("be_" + b.id) ? ' <span class="gut">✓</span>' : '') + '</b><span>' + gr(b.k) + '</span></div>'; }).join("") + '</div><button class="haupt" data-akt="runde" data-art="be">Begriffe abfragen</button>';
    zeig("boot", "ueben"); malTeil();
  }
  function malTeil() { var t = finde(D.teile, teilAn), h = {}; h[t.id] = "#e37a20"; $("bBild").innerHTML = Z.seitenbild(D.teile, { hell: h }); $("bSatz").innerHTML = '<span><b>' + t.n + ':</b> ' + t.k + '</span>'; alle("#bWahl button").forEach(function (b) { b.className = b.getAttribute("data-id") === teilAn ? "an" : ""; }); }

  // ---------- Fragerunden ----------
  function artGewaehlt() { return ARTEN.some(function (a) { return a[0] === stand.w; }) ? stand.w : "mix"; }
  function ueben() {
    var a = artGewaehlt(), z = a === "mix" ? null : BEREICHE[a]();
    $("v-ueben").innerHTML = '<h1>Üben</h1><p class="klein">Zehn Fragen je Runde. Was falsch war, kommt am Ende noch einmal. Zuerst kommt dran, was noch nicht sitzt.</p><div class="chips">' + ARTEN.map(function (x) { return '<button data-akt="art" data-art="' + x[0] + '"' + (x[0] === a ? ' class="an"' : '') + '>' + x[1] + '</button>'; }).join("") + '</div>' + (z ? '<p class="klein">' + z[0] + ' von ' + z[1] + ' sitzen.</p>' : '') +
      '<button class="haupt" data-akt="runde">Runde starten</button><h2>Spiele</h2><div class="knopfzeile"><button class="neben" data-geh="vorrang/spiel">Kurs halten oder ausweichen?</button><button class="neben" data-geh="knoten">Drüber oder drunter? Knoten wählen</button></div><h2>Nachschlagen</h2><button class="neben" data-geh="boot">Bootsteile und Begriffe</button>';
    zeig("ueben", "ueben");
  }
  // Frage: { typ, id (Kennung im Lernstand), … }; typ: name, zweck, falsch (Knoten), vor (Vorrang), kurs, folge (Manöver), teil, tippe (Bootsteile), wort, sinn (Begriffe), wis (Wissen)
  function vorrat(art) {
    var f = []; function dran(a) { return art === "mix" || art === a; }
    if (dran("kn")) D.knoten.forEach(function (k) { f.push({ art: "kn", typ: "name", id: "kn_" + k.id, k: k }); k.einsatz.forEach(function (e) { f.push({ art: "kn", typ: "zweck", id: "kn_" + k.id, k: k, frage: e[0], ohne: e.slice(1) }); }); if (k.falsch) f.push({ art: "kn", typ: "falsch", id: "kn_" + k.id, k: k }); });
    if (dran("vr")) V.REGELN.forEach(function (r) { f.push({ art: "vr", typ: "vor", id: "vr_" + r.id, regel: r.id }); if (r.id === "seite" || r.id === "luv") f.push({ art: "vr", typ: "vor", id: "vr_" + r.id, regel: r.id }); });
    if (dran("ma")) { M.KURSE.forEach(function (k) { f.push({ art: "ma", typ: "kurs", id: "ku_" + k.id, k: k }); }); M.LISTE.forEach(function (m) { f.push({ art: "ma", typ: "folge", id: "ma_" + m.id, m: m }); }); }
    if (dran("te")) D.teile.forEach(function (t) { f.push({ art: "te", typ: "teil", id: "te_" + t.id, t: t }, { art: "te", typ: "tippe", id: "te_" + t.id, t: t }); });
    if (dran("be")) D.begriffe.forEach(function (b) { f.push({ art: "be", typ: "sinn", id: "be_" + b.id, b: b }, { art: "be", typ: "wort", id: "be_" + b.id, b: b }); });
    if (dran("wi")) D.wissen.forEach(function (w) { f.push({ art: "wi", typ: "wis", id: "wi_" + w.id, w: w }); });
    return f;
  }
  function drei(liste, richtig) { var a = [richtig]; mische(liste.slice()).forEach(function (t) { if (a.length < 4 && a.indexOf(t) < 0) a.push(t); }); return mische(a); }
  function fern(t) { var a = [t]; mische(D.teile.slice()).forEach(function (q) { if (a.length < 4 && a.every(function (p) { return p !== q && Math.hypot(p.an[0] - q.an[0], p.an[1] - q.an[1]) > 27; })) a.push(q); }); return mische(a); }
  function fertige(f) {                                                     // Antworten und Bilder zu einer Frage festlegen
    var g = {}, i; for (i in f) g[i] = f[i];
    if (f.typ === "name" || f.typ === "zweck") { g.richtig = f.k.n; g.wahl = drei(D.knoten.filter(function (k) { return !f.ohne || f.ohne.indexOf(k.id) < 0; }).map(function (k) { return k.n; }), f.k.n); }
    else if (f.typ === "falsch") { g.richtig = f.k.form; g.wahl = mische([f.k.form, f.k.falsch]); }
    else if (f.typ === "vor") { g.s = V.baue(f.regel, Math.random); g.richtig = g.s.weicht === "ich" ? "weichen" : "halten"; }
    else if (f.typ === "kurs") { var w = f.k.w; g.wind = Math.floor(Math.random() * 360); g.h = g.wind - (Math.random() < .5 ? 1 : -1) * (w[0] + Math.random() * (w[1] - w[0])); g.richtig = f.k.n; g.wahl = drei(M.KURSE.map(function (k) { return k.n; }), f.k.n); }
    else if (f.typ === "folge") { g.wahl = mische(f.m.schritte.map(function (_, j) { return j; })); g.dran = 0; g.patzer = 0; }
    else if (f.typ === "teil") { g.richtig = f.t.n; g.wahl = drei(D.teile.map(function (t) { return t.n; }), f.t.n); }
    else if (f.typ === "tippe") { g.wahl = fern(f.t); g.richtig = f.t; }
    else if (f.typ === "sinn") { g.richtig = f.b.k; g.wahl = drei(D.begriffe.map(function (b) { return b.k; }), f.b.k); }
    else if (f.typ === "wort") { g.richtig = f.b.w; g.wahl = drei(D.begriffe.map(function (b) { return b.w; }), f.b.w); }
    else { g.richtig = f.w.r; g.wahl = mische([f.w.r].concat(f.w.w)); }
    return g;
  }
  function baueRunde(art, n) {
    var f = mische(vorrat(art)), fragen = [], ids = {}, i, k;
    f.sort(function (a, b) { return (sitzt(a.id) ? 1 : 0) - (sitzt(b.id) ? 1 : 0); });
    function nimm(a, doppelt) { for (var j = 0; j < f.length; j++) if (f[j] && (doppelt || !ids[f[j].id]) && (!a || f[j].art === a)) { var q = f[j]; ids[q.id] = 1; f[j] = null; return q; } return null; }
    for (i = 0; i < n; i++) { k = nimm(art === "mix" ? FOLGE[i % FOLGE.length] : null) || nimm(null) || nimm(null, true); if (k) fragen.push(fertige(k)); }
    return { art: art, fragen: art === "mix" ? fragen : mische(fragen), nr: 0, richtig: 0, erste: fragen.length, neu: [], fertig: false, ende: false, vorher: rang(punkte()).n };
  }
  function starteRunde(art) { R = baueRunde(art, 10); if (location.hash === "#ueben/runde") { halt(); zeigRunde(); window.scrollTo(0, 0); } else geh("ueben/runde"); }
  function zeigRunde() { if (R.ende) auswertung(); else zeigFrage(); }
  function zeigFrage() {
    var f = R.fragen[R.nr], h = '<div class="ekopf"><span class="fort"><i style="width:' + Math.round(R.nr / R.fragen.length * 100) + '%"></i></span><span class="klein">' + (R.nr + 1) + ' / ' + R.fragen.length + '</span><button class="link" data-akt="rundeEnde">beenden</button></div><div class="flaeche">', hell = {}, nr = {}, danach = null;
    function frage(klein, gross) { return '<span class="frage">' + klein + '</span>' + (gross ? '<span class="gross">' + gross + '</span>' : ''); }
    R.fertig = false;
    if (f.typ === "name") { h += frage("Welcher Knoten ist das?") + '<div class="kbild">' + flaeche("fBild", gleich(f.k.klein, 1.6), "ein Knoten") + '</div>'; danach = function () { mal($("fBild"), f.k, { t: kSchritte(f.k), fest: 1, rahmen: gleich(f.k.klein, 1.6) }); }; }
    else if (f.typ === "zweck") h += frage("Welchen Knoten nimmst du?", f.frage);
    else if (f.typ === "falsch") { h += frage(f.k.n, "Welcher ist richtig gelegt?"); danach = function () { f.wahl.forEach(function (n, i) { mal($("fw-" + i), f.k, { form: n, rahmen: f.k.rahmenFalsch || f.k.rahmen }); }); }; }
    else if (f.typ === "vor") h += '<div class="bild" id="fSzene">' + V.zeichne(f.s) + '</div>' + spielKnoepfe("fVor");
    else if (f.typ === "kurs") h += '<div class="bild">' + M.kursBild(f.h, f.wind) + '</div>' + frage("Welcher Kurs zum Wind ist das?");
    else if (f.typ === "folge") h += frage("Tippe die Schritte der Reihe nach an", f.m.n);
    else if (f.typ === "teil") { hell[f.t.id] = "#e37a20"; h += '<div class="bootbild" style="width:100%">' + Z.seitenbild(D.teile, { hell: hell }) + '</div>' + frage("Wie heißt der markierte Teil?"); }
    else if (f.typ === "tippe") { f.wahl.forEach(function (t, i) { hell[t.id] = FARBEN[i]; nr[t.id] = i + 1; }); h += '<div class="bootbild" style="width:100%">' + Z.seitenbild(D.teile, { hell: hell, nummern: nr }) + '</div>' + frage("Wo ist das?", f.t.n); }
    else if (f.typ === "sinn") h += frage("Was heißt das?", gr(f.b.w));
    else if (f.typ === "wort") h += frage("Wie heißt das beim Segeln?", gr(f.b.k));
    else h += '<span class="gross">' + f.w.f + '</span>';
    if (f.typ === "falsch") h += '<div class="wahl bilder">' + f.wahl.map(function (n, i) { return '<button data-akt="antwort" data-i="' + i + '">' + flaeche("fw-" + i, f.k.rahmenFalsch || f.k.rahmen, "Bild " + (i + 1)) + '<span class="nr">' + (i + 1) + '</span></button>'; }).join("") + '</div>';
    else if (f.typ === "folge") h += '<div class="wahl folge">' + f.wahl.map(function (j) { return '<button data-akt="folge" data-j="' + j + '"><span class="nr">·</span><span>' + f.m.schritte[j][1] + '</span></button>'; }).join("") + '</div>';
    else if (f.typ === "tippe") h += '<div class="wahl farbig">' + f.wahl.map(function (t, i) { return '<button data-akt="antwort" data-i="' + i + '" style="background:' + FARBEN[i] + '">' + (i + 1) + '</button>'; }).join("") + '</div>';
    else if (f.wahl) h += '<div class="wahl">' + f.wahl.map(function (w, i) { return '<button data-akt="antwort" data-i="' + i + '"><kbd>' + (i + 1) + '</kbd>' + gr(w) + '</button>'; }).join("") + '</div>';
    $("v-runde").innerHTML = h + '<div class="urteil" id="rUrteil" hidden></div></div><button class="haupt" id="rWeiter" data-akt="weiterFrage" hidden>Weiter</button>';
    zeig("runde", "ueben", true); if (danach) danach();
  }
  function erklaerung(f) {
    if (f.typ === "name" || f.typ === "zweck") return '<b>' + f.k.n + ':</b> ' + f.k.kurz + '. ' + f.k.wo;
    if (f.typ === "falsch") return '<b>Bild ' + (f.wahl.indexOf(f.k.falsch) + 1) + ' ist falsch.</b> ' + f.k.warum;
    if (f.typ === "vor") return V.grund(f.s) + ' <span class="klein">SFVO ' + V.regel(f.regel).par + '</span>';
    if (f.typ === "kurs") return '<b>' + f.k.n + ':</b> ' + f.k.u;
    if (f.typ === "folge") return '<b>Typischer Fehler:</b> ' + f.m.fehler;
    if (f.typ === "teil" || f.typ === "tippe") return '<b>' + f.t.n + ':</b> ' + gr(f.t.k) + '.';
    if (f.typ === "sinn" || f.typ === "wort") return '<b>' + gr(f.b.w) + ':</b> ' + gr(f.b.k) + '.';
    return f.w.m;
  }
  function werte(ok, f) {
    var schon, i, kopie = {}; if (R.fertig) return; R.fertig = true;
    if (!f.wdh) {
      if (ok) { R.richtig++; schon = sitzt(f.id); merke(f.id, true); if (!schon && sitzt(f.id)) R.neu.push(f); }
      else { merke(f.id, false); for (i in f) kopie[i] = f[i]; kopie = fertige(kopie); kopie.wdh = true; R.fragen.push(kopie); }
    }
    $("rUrteil").innerHTML = (ok ? '<span class="gut">Richtig.</span> ' : '<span class="schlecht">' + (f.typ === "folge" ? f.patzer + ' Fehler.' : 'Falsch.') + '</span> ') + erklaerung(f); $("rUrteil").hidden = false; $("rWeiter").hidden = false; $("rWeiter").focus({ preventScroll: true });
    if (f.typ === "vor") ausweichen($("fSzene"), f.s);
    var q = $("rWeiter").getBoundingClientRect(); if (q.bottom > window.innerHeight) window.scrollBy({ top: q.bottom - window.innerHeight + 12, behavior: ruhig ? "auto" : "smooth" });
  }
  function auswertung() {
    var r = rang(punkte()), h = '<h1>Runde geschafft</h1><div class="flaeche"><div class="zahlen"><div><b>' + R.richtig + '</b><span>von ' + R.erste + ' richtig</span></div><div><b>' + R.neu.length + '</b><span>sitzen neu</span></div><div><b>' + punkte() + '</b><span>Punkte</span></div></div>';
    R.ende = true; if (r.n !== R.vorher) h += '<p class="gross">Neuer Rang: ' + r.n + ' ⛵</p>';
    if (R.neu.length) h += '<p class="klein">Neu gelernt: ' + R.neu.map(function (f) { return f.k ? f.k.n : f.t ? f.t.n : f.b ? gr(f.b.w) : f.m ? f.m.n : f.regel ? V.regel(f.regel).n : f.w.r; }).join(", ") + '</p>';
    $("v-runde").innerHTML = h + '</div><button class="haupt" data-akt="nochmal">Noch eine Runde</button><div class="knopfzeile"><button class="neben" data-geh="ueben">Andere Runde wählen</button><button class="neben" data-geh="">Zur Übersicht</button></div>';
    zeig("runde", "ueben"); window.scrollTo(0, 0);
  }

  // ---------- Bedienung ----------
  var AKT = {
    kSpiel: function () { if (K.spielt) { halt(); K.spielt = false; malK(true); } else kSpielen(); },
    kVor: function () { halt(); K.spielt = false; kFahre(Math.min(K.n, Math.floor(K.p + 1e-6) + 1)); },
    kZurueck: function () { halt(); K.spielt = false; K.p = Math.max(1, Math.ceil(K.p - 1e-6) - 1); malK(true); },
    kHinten: function () { halt(); K.spielt = false; K.p = Math.round(K.p) || 1; kDreh(Math.abs(K.dreh) > .02 || Math.abs(K.nick) > .02 ? 0 : Math.PI); },
    wAntwort: function (el) { wegAntwort(el.getAttribute("data-o") === "1"); }, wWeiter: function () { if (W.weiter) { var w = W.weiter; W.weiter = null; w(); } }, wNochmal: function () { halt(); wegLos(W.k); window.scrollTo(0, 0); },
    hStart: handStart, hStopp: handStopp, hJa: function () { handErgebnis(true); }, hNein: function () { handErgebnis(false); },
    vZeig: function (el) { var id = el.getAttribute("data-id"), s = muster(id), feld = $("vb-" + id); V.REGELN.forEach(function (r) { if (r.id !== id) $("vb-" + r.id).innerHTML = musterBild(r.id); }); ausweichen(feld, s, function () { spaeter(1200, function () { feld.innerHTML = musterBild(id); }); }); },
    sAntwort: function (el) { spielAntwort(el.getAttribute("data-w")); }, sWeiter: function () { halt(); spielNeu(); },
    mSpiel: function (el) { mSpiel(el.getAttribute("data-id")); },
    bTeil: function (el) { teilAn = el.getAttribute("data-id"); malTeil(); },
    art: function (el) { stand.w = el.getAttribute("data-art"); sichere(); ueben(); },
    runde: function (el) { starteRunde(el.getAttribute("data-art") || artGewaehlt()); },
    nochmal: function () { starteRunde(R.art); },
    rundeEnde: function () { R = null; geh("ueben"); },
    weiterFrage: function () { if (!R || !R.fertig) return; halt(); R.nr++; if (R.nr >= R.fragen.length) auswertung(); else { zeigFrage(); window.scrollTo(0, 0); } },
    antwort: function (el) { var f = R.fragen[R.nr], i = +el.getAttribute("data-i"), ok = f.wahl[i] === f.richtig; if (R.fertig) return; alle("#v-runde .wahl button").forEach(function (b, j) { b.className = f.wahl[j] === f.richtig ? "gut" : j === i ? "schlecht" : "blass"; }); werte(ok, f); },
    fVor: function (el) { var f = R.fragen[R.nr]; if (R.fertig) return; werte(spielFarben($("v-runde"), f.s, el.getAttribute("data-w")), f); },
    folge: function (el) {
      var f = R.fragen[R.nr], j = +el.getAttribute("data-j"); if (R.fertig || el.className === "gut") return;
      if (j !== f.dran) { f.patzer++; el.className = "schlecht"; setTimeout(function () { if (el.className === "schlecht") el.className = ""; }, 600); return; }
      el.className = "gut"; el.querySelector(".nr").textContent = ++f.dran; if (f.dran < f.wahl.length) return;
      var feld = el.parentNode; alle("button", feld).sort(function (a, b) { return a.getAttribute("data-j") - b.getAttribute("data-j"); }).forEach(function (b) { feld.appendChild(b); }); werte(f.patzer === 0, f);
    }
  };
  document.addEventListener("click", function (ev) {
    var el = ev.target.closest ? ev.target.closest("[data-akt],[data-geh]") : null; if (!el) return;
    if (el.hasAttribute("data-geh")) geh(el.getAttribute("data-geh")); else AKT[el.getAttribute("data-akt")](el);
  });
  document.addEventListener("input", function (ev) { if (ev.target.id === "roseRegler") { kursGrad = +ev.target.value; malRose(); } });
  var zieht = false;
  document.addEventListener("pointerdown", function (e) { var r = e.target.closest ? e.target.closest("#rose") : null; if (!r || !e.target.closest("[data-rose]")) return; zieht = true; try { r.setPointerCapture(e.pointerId); } catch (f) {} roseZieh(e); });
  document.addEventListener("pointermove", function (e) { if (zieht && $("rose")) roseZieh(e); });
  ["pointerup", "pointercancel"].forEach(function (n) { document.addEventListener(n, function () { zieht = false; }); });
  document.addEventListener("keydown", function (ev) {
    if (ev.ctrlKey || ev.altKey || ev.metaKey || ev.target.tagName === "INPUT") return; var t = ev.key, f, b;
    if (!$("v-weg").hidden && W && W.phase === "frage" && (t === "ArrowUp" || t === "ArrowDown")) { ev.preventDefault(); wegAntwort(t === "ArrowUp"); }
    else if (!$("v-knot").hidden && (t === "ArrowRight" || t === "ArrowLeft")) { ev.preventDefault(); AKT[t === "ArrowRight" ? "kVor" : "kZurueck"](); }
    else if (!$("v-spiel").hidden && P && !P.fertig && (t === "ArrowLeft" || t === "ArrowRight" || t === "1" || t === "2")) { ev.preventDefault(); spielAntwort(t === "ArrowLeft" || t === "1" ? "halten" : "weichen"); }
    else if (!$("v-runde").hidden && R && !R.ende && !R.fertig && /^[1-4]$/.test(t)) { f = R.fragen[R.nr]; b = alle(f.typ === "vor" ? "#v-runde .zwei button" : "#v-runde .wahl button")[+t - 1]; if (b) b.click(); }
  });
  var breite = window.innerWidth;
  window.addEventListener("resize", function () { if (window.innerWidth === breite) return; breite = window.innerWidth; if (!$("v-knot").hidden) { malK(!K.spielt); alle("#v-knot canvas[data-da]").forEach(function (c) { var j = /^ks-(\d+)$/.exec(c.id); if (j) mal(c, K.k, schrittBild(K.k, +j[1])); else if (c.id === "kFalsch") mal(c, K.k, { form: K.k.falsch, rahmen: K.k.rahmenFalsch || K.k.rahmen }); }); } else if (!$("v-knoten").hidden) knotenListe(); });
  window.addEventListener("hashchange", leite);
  if ("serviceWorker" in navigator && /^https?:$/.test(location.protocol)) navigator.serviceWorker.register("../../../sw.js").catch(function () {});
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";

  window.SE = { probe: function (typ, id) { R = { art: "mix", fragen: vorrat("mix").filter(function (f) { return f.typ === typ && (!id || f.id === id); }).slice(0, 1).map(fertige), nr: 0, richtig: 0, erste: 1, neu: [], fertig: false, ende: false, vorher: rang(punkte()).n }; geh("ueben/runde"); if (!$("v-runde").hidden) zeigRunde(); }, D: D, stand: function () { return stand; }, runde: function () { return R; }, weg: function () { return W; }, spiel: function () { return P; }, knoten: function () { return K; }, spielNeu: spielNeu, wegSoll: wegSoll, baueRunde: baueRunde, vorrat: vorrat, punkte: punkte, rang: rang, BEREICHE: BEREICHE };
  leite();
})();
