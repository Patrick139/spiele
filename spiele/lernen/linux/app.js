// app.js — Oberfläche der Linux-Lernseite: Start, Befehlsliste, Fragerunden, Übungsterminal mit Missionen, Mitreden.
// Inhalte stehen in daten.js und missionen.js, die nachgebaute Shell in terminal.js.
// Lernstand im Browser unter dem Schlüssel linux_v1 (nicht umbenennen):
//   k  je Kennung, wie oft zuletzt hintereinander richtig (Befehle mit ihrer id, Begriffe mit g_ davor); ab 2 gilt „sitzt“
//   m  geschaffte Missionen;  w  zuletzt gewählte Stufe und Art der Fragerunde
// Für die Prüfung im Browser (tests/browser.mjs) gibt window.LX Einblick in den Zustand.
(function () {
  "use strict";
  var L = window.LINUX, T = window.LINUX_TERMINAL, KEY = "linux_v1";
  var RAENGE = [[0, "Neuling"], [10, "Terminal-Tourist"], [30, "Benutzer"], [60, "Fortgeschrittener"], [95, "Admin"], [130, "Graubart"]];
  var ARTEN = [["mix", "Gemischt"], ["tip", "Selbst tippen"], ["bed", "Was macht der Befehl?"], ["bef", "Welcher Befehl?"], ["beg", "Begriffe"]];
  var FOLGE = ["bed", "tip", "bef", "tip", "beg", "bed", "tip", "bef", "beg", "tip"];        // gemischte Runde: Tippen am häufigsten
  var stand = lade(), bStufe = 1, R = null, M = null, hPos = 0;

  function $(id) { return document.getElementById(id); }
  function x(t) { return String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  function gr(t) { return t.charAt(0).toUpperCase() + t.slice(1); }
  function mische(a) { for (var i = a.length - 1, j, t; i > 0; i--) { j = Math.floor(Math.random() * (i + 1)); t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function lade() { try { var s = JSON.parse(localStorage.getItem(KEY) || "null"); if (s && typeof s === "object" && s.k && s.m) return s; } catch (e) {} return { k: {}, m: {} }; }
  function sichere() { try { localStorage.setItem(KEY, JSON.stringify(stand)); } catch (e) {} }
  function sitzt(id) { return (stand.k[id] || 0) >= 2; }
  function zaehl(s) { var b = L.befehle.filter(function (c) { return c.s === s; }); return [b.filter(function (c) { return sitzt(c.id); }).length, b.length]; }
  function zaehlBegriffe() { return [L.begriffe.filter(function (g) { return sitzt("g_" + g.id); }).length, L.begriffe.length]; }
  function zaehlMissionen() { return [L.missionen.filter(function (m) { return stand.m[m.id]; }).length, L.missionen.length]; }
  function punkte() { return zaehl(1)[0] + zaehl(2)[0] + zaehl(3)[0] + zaehlBegriffe()[0] + 3 * zaehlMissionen()[0]; }
  function rang(p) { var i = 0; while (i + 1 < RAENGE.length && p >= RAENGE[i + 1][0]) i++; return { n: RAENGE[i][1], dann: RAENGE[i + 1] ? RAENGE[i + 1][1] : null, bis: RAENGE[i + 1] ? RAENGE[i + 1][0] : 0 }; }
  function naechsteMission() { return L.missionen.filter(function (m) { return !stand.m[m.id]; })[0] || null; }
  function wahl() { var w = stand.w || {}; return { s: w.s >= 0 && w.s <= 3 ? w.s : 1, art: ARTEN.some(function (a) { return a[0] === w.art; }) ? w.art : "mix" }; }

  // ---------- Ansichten ----------
  function zeig(name) {
    ["start", "befehle", "ueben", "runde", "terminal", "mission", "mitreden"].forEach(function (n) { $("v-" + n).hidden = n !== name; });
    var haupt = name === "runde" ? "ueben" : name === "mission" ? "terminal" : name;
    Array.prototype.forEach.call(document.querySelectorAll("nav button"), function (b) { b.className = b.getAttribute("data-ziel") === haupt ? "an" : ""; });
    document.body.className = name === "runde" || name === "mission" ? "lernt" : "";
    window.scrollTo(0, 0);
  }
  function fz(text, z, akt) { return '<button class="fz" ' + akt + '><span>' + text + '</span><span class="zahl">' + z[0] + ' von ' + z[1] + '</span><span class="fort"><i style="width:' + Math.round(z[0] / z[1] * 100) + '%"></i></span></button>'; }
  function start() {
    var p = punkte(), r = rang(p), m = naechsteMission(), h;
    h = '<h1>Linux im Terminal</h1><p class="klein">Befehle, Begriffe und ein Übungsterminal für Fedora. Dort kann nichts kaputtgehen.</p>' +
      '<div class="karte rang"><div class="tier">🐧</div><div><span class="etikett">Dein Rang</span><b id="rangName">' + r.n + '</b><span class="klein">' +
      (r.dann ? 'noch ' + (r.bis - p) + (r.bis - p === 1 ? ' Punkt' : ' Punkte') + ' bis „' + r.dann + '“' : 'Höher geht es nicht.') + '</span></div></div>';
    if (m) h += '<button class="haupt" data-akt="mission" data-id="' + m.id + '">Weiter: Mission ' + (L.missionen.indexOf(m) + 1) + ' – ' + x(m.n) + '</button><button class="neben" data-akt="schnell">Schnellrunde: 10 Fragen</button>';
    else h += '<button class="haupt" data-akt="schnell">Schnellrunde: 10 Fragen</button>';
    h += '<div class="karte">' + [1, 2, 3].map(function (s) { return fz(L.stufen[s].n, zaehl(s), 'data-akt="stufe" data-s="' + s + '"'); }).join("") +
      fz("Begriffe zum Mitreden", zaehlBegriffe(), 'data-akt="nav" data-ziel="mitreden"') + fz("Missionen im Übungsterminal", zaehlMissionen(), 'data-akt="nav" data-ziel="terminal"') + '</div>' +
      '<div class="karte"><span class="etikett">Fünf Dinge, die sofort helfen</span><ul class="schlicht">' +
      '<li><kbd>Tab</kbd> ergänzt Befehle und Dateinamen. Wer Tab nicht benutzt, tippt zu viel.</li>' +
      '<li><kbd>↑</kbd> holt den vorigen Befehl zurück, <kbd>Strg</kbd>+<kbd>R</kbd> sucht im Verlauf.</li>' +
      '<li><kbd>Strg</kbd>+<kbd>C</kbd> bricht ab, was gerade läuft. <kbd>q</kbd> beendet less, man und top.</li>' +
      '<li><code>BEFEHL --help</code> oder <code>man BEFEHL</code> erklärt jeden Befehl.</li>' +
      '<li>Kopieren und Einfügen im Terminal: <kbd>Strg</kbd>+<kbd>Umschalt</kbd>+<kbd>C</kbd> und <kbd>V</kbd>.</li></ul></div>' +
      '<p class="klein">Ein Befehl „sitzt“, wenn du ihn zweimal hintereinander richtig hattest. Sitzende Befehle und Begriffe zählen je einen Punkt, eine Mission drei. Der Lernstand liegt nur in diesem Browser.</p>';
    $("v-start").innerHTML = h; zeig("start");
  }

  function befKarte(c) {
    var kopf = [c.lang ? 'steht für <b>' + x(c.lang) + '</b>' : '', c.sprich ? 'gesprochen ' + x(c.sprich) : ''].filter(Boolean).join(' · ');
    return '<details class="karte" id="b-' + c.id + '"><summary><code>' + x(c.b) + '</code><span class="kurz">' + x(c.kurz) + '</span>' + (sitzt(c.id) ? '<span class="haken" title="sitzt">✓</span>' : '') + '</summary><div class="notiz">' +
      (kopf ? '<p class="klein">' + gr(kopf) + '</p>' : '') + (c.wann ? '<p>' + x(c.wann) + '</p>' : '') + (c.form ? '<p><span class="klein">Grundform</span> <code>' + x(c.form) + '</code></p>' : '') +
      '<div class="bsp">' + c.bsp.map(function (b) { return '<div><code>' + x(b[0]) + '</code><span>' + x(gr(b[1])) + '</span></div>'; }).join("") + '</div>' +
      (c.falle ? '<p class="falle"><b>Achtung:</b> ' + x(c.falle) + '</p>' : '') + '</div></details>';
  }
  function befListe() {
    var q = ($("bSuche").value || "").trim().toLowerCase(), t, h;
    if (q) {
      t = L.befehle.filter(function (c) { return (c.b + " " + c.kurz + " " + (c.lang || "") + " " + c.bsp.map(function (b) { return b[0] + " " + b[1]; }).join(" ")).toLowerCase().indexOf(q) >= 0; });
      h = t.length ? '<p class="klein">' + t.length + ' Treffer in allen drei Stufen</p>' + t.map(befKarte).join("") : '<p class="klein">Nichts gefunden.</p>';
    } else h = '<p class="klein">' + L.stufen[bStufe].u + '</p>' + L.gruppen.filter(function (g) { return g.s === bStufe; }).map(function (g) { return '<h2>' + x(g.n) + '</h2>' + L.befehle.filter(function (c) { return c.g === g.id; }).map(befKarte).join(""); }).join("");
    $("bListe").innerHTML = h;
  }
  function befehle() {
    $("v-befehle").innerHTML = '<h1>Befehle</h1><div class="reiter">' + [1, 2, 3].map(function (s) { var z = zaehl(s); return '<button data-akt="stufe" data-s="' + s + '"' + (s === bStufe ? ' class="an"' : '') + '>' + L.stufen[s].n + '<small>' + z[0] + ' von ' + z[1] + ' sitzen</small></button>'; }).join("") + '</div>' +
      '<input class="suche" id="bSuche" type="search" placeholder="Befehl oder Stichwort suchen" aria-label="Befehl oder Stichwort suchen" autocapitalize="off" autocomplete="off" spellcheck="false"><div id="bListe"></div>';
    befListe(); zeig("befehle");
  }

  function paar(liste, klasse, alsCode) { return '<div class="paar' + (klasse ? ' ' + klasse : '') + '">' + liste.map(function (z) { return '<div>' + (alsCode ? '<span><code>' + x(z[0]) + '</code></span>' : '<b>' + x(z[0]) + '</b>') + '<span>' + x(z[1]) + '</span></div>'; }).join("") + '</div>'; }
  function klapp(titel, inhalt, offen) { return '<details class="karte"' + (offen ? ' open' : '') + '><summary><b>' + titel + '</b></summary><div class="notiz">' + inhalt + '</div></details>'; }
  function mitreden() {
    var z = zaehlBegriffe(), laute = L.befehle.filter(function (c) { return c.sprich; }).map(function (c) { return [c.b, c.sprich]; }).concat(L.begriffe.filter(function (g) { return g.sprich; }).map(function (g) { return [g.w, g.sprich]; }));
    $("v-mitreden").innerHTML = '<h1>Mitreden</h1><p class="klein">Was Linux-Leute sagen, was sie damit meinen und wie man es ausspricht.</p>' +
      '<div class="karte"><span class="etikett">Fedora in vier Sätzen</span><p>' + x(L.fedora) + '</p></div>' +
      klapp("So redet man – und was gemeint ist", paar(L.saetze, "satz"), true) +
      klapp("Begriffe (" + z[0] + " von " + z[1] + " sitzen)", '<div class="paar satz">' + L.begriffe.map(function (g) { return '<div><b>' + x(g.w) + (sitzt("g_" + g.id) ? ' <span class="haken" style="color:var(--gut)">✓</span>' : '') + '</b><span>' + x(gr(g.kurz)) + '.' + (g.mehr ? ' ' + x(g.mehr) : '') + '</span></div>'; }).join("") + '</div><button class="neben" data-akt="begriffe">Begriffe abfragen</button>') +
      klapp("Aussprache", paar(laute, "", true)) +
      klapp("Der Verzeichnisbaum", paar(L.baum, "", true)) +
      klapp("Tasten im Terminal", '<div class="paar">' + L.tasten.map(function (t) { return '<div><span><kbd>' + x(t[0]) + '</kbd></span><span>' + x(t[1]) + '</span></div>'; }).join("") + '</div>') +
      klapp("Zeichen mit Bedeutung", paar(L.zeichen, "", true)) +
      klapp("Fedora und Ubuntu: wer sagt was", '<table class="vgl"><tr><th></th><th>Fedora</th><th>Ubuntu, Debian</th></tr>' + L.vergleich.map(function (v) { return '<tr><td>' + x(v[0]) + '</td><td>' + x(v[1]) + '</td><td>' + x(v[2]) + '</td></tr>'; }).join("") + '</table><p class="klein">Die meisten Anleitungen im Netz sind für Ubuntu geschrieben. Mit dieser Tabelle lassen sie sich übersetzen.</p>');
    zeig("mitreden");
  }

  // ---------- Fragerunden ----------
  function ueben() {
    var w = wahl();
    $("v-ueben").innerHTML = '<h1>Üben</h1><p class="klein">Zehn Fragen je Runde. Was falsch war, kommt am Ende noch einmal. Bevorzugt wird gefragt, was noch nicht sitzt.</p>' +
      '<h2>Stufe</h2><div class="chips">' + [[1, "Muss"], [2, "Sollte"], [3, "Kann"], [0, "Alle drei"]].map(function (s) { return '<button data-akt="wStufe" data-s="' + s[0] + '"' + (w.s === s[0] ? ' class="an"' : '') + '>' + s[1] + '</button>'; }).join("") + '</div>' +
      '<h2>Art</h2><div class="chips">' + ARTEN.map(function (a) { return '<button data-akt="wArt" data-art="' + a[0] + '"' + (w.art === a[0] ? ' class="an"' : '') + '>' + a[1] + '</button>'; }).join("") + '</div>' +
      '<button class="haupt" data-akt="rundeLos">Runde starten</button>';
    zeig("ueben");
  }
  function vorrat(s, art) {
    var f = [];
    L.befehle.forEach(function (c) {
      if (s && c.s !== s) return;
      c.bsp.forEach(function (b) {
        if (b[2] === 0) return;
        if (art === "bed" || art === "mix") f.push({ typ: "bed", id: c.id, frage: b[0], richtig: b[1], c: c });
        if (art === "bef" || art === "mix") f.push({ typ: "bef", id: c.id, frage: b[1], richtig: b[0], c: c });
      });
      if (art === "tip" || art === "mix") (c.tipp || []).forEach(function (t) { f.push({ typ: "tip", id: c.id, frage: t.f, a: t.a, c: c }); });
    });
    if (art === "beg" || art === "mix") L.begriffe.forEach(function (g) { f.push({ typ: "beg", id: "g_" + g.id, frage: g.w, richtig: g.kurz, g: g }); });
    return f;
  }
  function antworten(f) {
    var feld = f.typ === "bef" ? 0 : 1, nah = [], fern = [], gesehen = {}, aus = [f.richtig];
    gesehen[f.richtig] = 1;
    if (f.typ === "beg") nah = L.begriffe.filter(function (g) { return "g_" + g.id !== f.id; }).map(function (g) { return g.kurz; });
    else L.befehle.forEach(function (c) { if (c.id !== f.id) c.bsp.forEach(function (b) { if (b[2] !== 0 && b[1 - feld] !== f.frage) (c.s === f.c.s ? nah : fern).push(b[feld]); }); });
    mische(nah).concat(mische(fern)).forEach(function (t) { if (aus.length < 4 && !gesehen[t]) { gesehen[t] = 1; aus.push(t); } });
    return mische(aus);
  }
  function baueRunde(s, art, n) {
    var f = mische(vorrat(s, art)), fragen = [], ids = {}, i, k, typ;
    f.sort(function (a, b) { return (sitzt(a.id) ? 1 : 0) - (sitzt(b.id) ? 1 : 0); });
    function nimm(typ) { for (var j = 0; j < f.length; j++) if (!ids[f[j].id] && (!typ || f[j].typ === typ)) { ids[f[j].id] = 1; return f[j]; } return null; }
    for (i = 0; i < n; i++) { typ = art === "mix" ? FOLGE[i % FOLGE.length] : null; k = nimm(typ) || nimm(null); if (k) fragen.push(k); }
    fragen.forEach(function (q) { if (q.typ !== "tip") q.wahl = antworten(q); });
    return { fragen: mische(fragen), nr: 0, richtig: 0, erste: fragen.length, neu: [], fertig: false, s: s, art: art, vorher: rang(punkte()).n };
  }
  function norm(t) {
    var aus = [];
    t = String(t).replace(/[“”„]/g, '"').replace(/[‘’‚]/g, "'").replace(/—/g, "--").trim().replace(/\s*\|\s*/g, " | ").replace(/\s*(>>|>)\s*/g, " $1 ").replace(/\s+/g, " ");
    t.split(" ").forEach(function (w) {
      var v = aus[aus.length - 1], kurz = /^-[A-Za-z]+$/;
      if (kurz.test(w) && v && kurz.test(v)) aus[aus.length - 1] = "-" + (v.slice(1) + w.slice(1)).split("").sort().join("");
      else aus.push(kurz.test(w) ? "-" + w.slice(1).split("").sort().join("") : w);
    });
    return aus.join(" ");
  }
  function stimmt(f, text) { var t = norm(text); return f.a.some(function (a) { return norm(a) === t; }); }
  function zeigFrage() {
    var f = R.fragen[R.nr], h;
    R.fertig = false;
    h = '<div class="ekopf"><span class="fort"><i style="width:' + Math.round(R.nr / R.fragen.length * 100) + '%"></i></span><span class="klein">' + (R.nr + 1) + ' / ' + R.fragen.length + '</span><button class="link" data-akt="rundeEnde">beenden</button></div><div class="flaeche">';
    if (f.typ === "bed") h += '<span class="frage">Was macht dieser Befehl?</span><code class="gross">' + x(f.frage) + '</code>';
    else if (f.typ === "bef") h += '<span class="frage">Welcher Befehl passt?</span><span class="gross">' + x(gr(f.frage)) + '</span>';
    else if (f.typ === "beg") h += '<span class="frage">Was ist das?</span><span class="gross">' + x(f.frage) + '</span>';
    else h += '<span class="frage">Tippe den Befehl</span><span class="gross">' + x(f.frage) + '</span><form class="tipp" id="rForm"><span class="p">$</span><input id="rEin" aria-label="Befehl" autocapitalize="off" autocomplete="off" autocorrect="off" spellcheck="false"><button class="haupt" type="submit">Prüfen</button></form>';
    if (f.wahl) h += '<div class="wahl">' + f.wahl.map(function (w, i) { return '<button data-akt="antwort" data-i="' + i + '"' + (f.typ === "bef" ? ' class="fest"' : '') + '><kbd>' + (i + 1) + '</kbd>' + x(f.typ === "bef" ? w : gr(w)) + '</button>'; }).join("") + '</div>';
    h += '<div class="urteil" id="rUrteil" hidden></div></div><button class="haupt" id="rWeiter" data-akt="weiterFrage" hidden>Weiter</button>';
    $("v-runde").innerHTML = h; zeig("runde");
    if (f.typ === "tip") $("rEin").focus();
  }
  function werte(ok, f, eingabe) {
    var u = $("rUrteil"), h = ok ? '<span class="gut">Richtig.</span>' : '<span class="schlecht">Nicht ganz.</span>', schon, kopie;
    if (R.fertig) return;
    R.fertig = true;
    if (f.typ === "tip" && !ok) h += ' Gesucht war <code>' + x(f.a[0]) + '</code>' + (f.a.some(function (a) { return norm(a).toLowerCase() === norm(eingabe).toLowerCase(); }) ? ' – Groß- und Kleinschreibung zählt.' : '.');
    if (f.c) h += '<br><code>' + x(f.c.b) + '</code> ' + x(f.c.kurz) + '.';
    else if (f.g && f.g.mehr) h += '<br>' + x(f.g.mehr);
    if (!f.wdh) {
      if (ok) { R.richtig++; schon = sitzt(f.id); stand.k[f.id] = (stand.k[f.id] || 0) + 1; if (!schon && sitzt(f.id)) R.neu.push(f); }
      else { stand.k[f.id] = 0; kopie = { typ: f.typ, id: f.id, frage: f.frage, richtig: f.richtig, a: f.a, c: f.c, g: f.g, wdh: true }; if (f.wahl) kopie.wahl = mische(f.wahl.slice()); R.fragen.push(kopie); }
      sichere();
    }
    u.innerHTML = h; u.hidden = false; $("rWeiter").hidden = false; $("rWeiter").focus();
  }
  function auswertung() {
    var r = rang(punkte()), h = '<h1>Runde geschafft</h1><div class="flaeche"><div class="zahlen"><div><b>' + R.richtig + '</b><span>von ' + R.erste + ' richtig</span></div><div><b>' + R.neu.length + '</b><span>sitzen neu</span></div><div><b>' + punkte() + '</b><span>Punkte</span></div></div>';
    if (r.n !== R.vorher) h += '<p class="gross">Neuer Rang: ' + r.n + ' 🐧</p>';
    if (R.neu.length) h += '<p class="klein">Neu gelernt: ' + R.neu.map(function (f) { return f.c ? '<code>' + x(f.c.b) + '</code>' : x(f.g.w); }).join(' ') + '</p>';
    h += '</div><button class="haupt" data-akt="nochmal">Noch eine Runde</button><div class="knopfzeile"><button class="neben" data-akt="nav" data-ziel="ueben">Andere Runde wählen</button><button class="neben" data-akt="nav" data-ziel="start">Zur Übersicht</button></div>';
    $("v-runde").innerHTML = h; document.body.className = ""; window.scrollTo(0, 0);
    Array.prototype.forEach.call(document.querySelectorAll("nav button"), function (b) { b.className = b.getAttribute("data-ziel") === "ueben" ? "an" : ""; });
  }
  function starteRunde(s, art) { R = baueRunde(s, art, 10); if (!R.fragen.length) { R = null; ueben(); return; } zeigFrage(); }

  // ---------- Übungsterminal ----------
  function terminal() {
    $("v-terminal").innerHTML = '<h1>Übungsterminal</h1><p class="klein">Ein nachgebautes Fedora-Terminal mit eigenem kleinen Dateisystem. Tab und Pfeil hoch funktionieren wie im echten. Kaputtgehen kann hier nichts, auch nicht mit rm.</p>' +
      '<h2>Missionen</h2><div class="liste">' + L.missionen.map(function (m, i) { return '<button class="zeile" data-akt="mission" data-id="' + m.id + '"><span class="nr' + (stand.m[m.id] ? ' an">✓' : '">' + (i + 1)) + '</span><span class="mitte"><b>' + x(m.n) + '</b><span>' + x(m.kurz) + '</span></span><span class="rechts">' + L.stufen[m.s].k + '</span></button>'; }).join("") + '</div>' +
      '<button class="neben" data-akt="frei">Freies Üben ohne Aufgabe</button>';
    zeig("terminal");
  }
  function tPre(html, klasse) { var d = document.createElement(klasse ? "div" : "pre"); if (klasse) d.className = klasse; d.innerHTML = html; $("tAus").appendChild(d); }
  function tRollen() { var t = $("term"); t.scrollTop = t.scrollHeight; }
  function tInfo(text, gut) { tPre(x(text), "info" + (gut ? " gut" : "")); }
  function zeigSchritt() {
    var m = M.m, nr = m ? L.missionen.indexOf(m) + 1 : 0, n = m ? m.schritte.length : 0, naechste;
    $("mTipp").hidden = true; $("mTipp").innerHTML = "";
    if (!m) {
      $("mKopf").textContent = "Freies Üben"; $("mText").textContent = "Probier aus, was du willst. Der Befehl hilfe zeigt, was das Übungsterminal kennt.";
      $("mKnoepfe").innerHTML = '<button class="link" data-akt="frei">alles zurücksetzen</button>';
    } else if (M.nr >= n) {
      naechste = L.missionen[nr] || null;
      $("mKopf").textContent = "Mission " + nr + " geschafft"; $("mText").textContent = "Alle " + n + " Schritte erledigt: " + m.kurz + ".";
      $("mKnoepfe").innerHTML = (naechste ? '<button class="haupt" data-akt="mission" data-id="' + naechste.id + '">Weiter: Mission ' + (nr + 1) + ' – ' + x(naechste.n) + '</button>' : '') + '<button class="neben" data-akt="mEnde">Zur Übersicht</button>';
    } else {
      $("mKopf").textContent = "Mission " + nr + " · Schritt " + (M.nr + 1) + " von " + n; $("mText").textContent = m.schritte[M.nr].t;
      $("mKnoepfe").innerHTML = '<button class="link" data-akt="tipp">' + (m.schritte[M.nr].tipp ? 'Tipp zeigen' : 'Lösung zeigen') + '</button>';
    }
  }
  function starteMission(m) {
    M = { m: m, nr: 0, tipp: 0, sh: new T.Shell() };
    if (m && m.start) m.start(M.sh);
    $("tAus").innerHTML = ""; $("tEin").value = ""; $("tPrompt").textContent = M.sh.prompt(); hPos = 0;
    tInfo(m ? "Mission " + (L.missionen.indexOf(m) + 1) + ": " + m.n + ". Die Aufgabe steht oben, getippt wird hier unten." : "Freies Üben. Tab ergänzt Namen, Pfeil hoch holt frühere Befehle.");
    zeigSchritt(); zeig("mission"); sichtHoehe(); $("tEin").focus();
  }
  function pruefeSchritt(z, aus) {
    var s, ok = false;
    if (!M.m || M.nr >= M.m.schritte.length) return;
    s = M.m.schritte[M.nr];
    try { ok = !!s.ok(M.sh, z, aus); } catch (e) { ok = false; }
    if (!ok) return;
    tInfo("✓ " + (s.d || "Erledigt."), true);
    M.nr++; M.tipp = 0;
    if (M.nr >= M.m.schritte.length) { stand.m[M.m.id] = 1; sichere(); tInfo("Mission geschafft.", true); }
    zeigSchritt();
  }
  function tEingabe(zeile) {
    var sh = M.sh, r;
    tPre('<span class="p">' + x(sh.prompt()) + '</span>' + x(zeile));
    r = sh.ausfuehren(zeile);
    if (r.leeren) $("tAus").innerHTML = "";
    else if (r.bunt) tPre(x(r.bunt).replace(/\u0001/g, '<span class="o">').replace(/\u0002/g, '</span>'));
    $("tPrompt").textContent = sh.prompt(); hPos = sh.verlauf.length;
    pruefeSchritt(zeile.trim().replace(/\s+/g, " "), r.aus);
    tRollen();
  }
  function tTaste(t) {
    var e = $("tEin"), sh = M.sh, r;
    if (t === "los") { r = e.value; e.value = ""; tEingabe(r); }
    else if (t === "Tab") { r = sh.vervollstaendigen(e.value); if (r.liste.length) { tPre('<span class="p">' + x(sh.prompt()) + '</span>' + x(e.value)); tPre(x(r.liste.join("  "))); tRollen(); } e.value = r.zeile; }
    else if (t === "hoch") { if (hPos > 0) { hPos--; e.value = sh.verlauf[hPos]; } }
    else if (t === "runter") { if (hPos < sh.verlauf.length) hPos++; e.value = sh.verlauf[hPos] || ""; }
    else if (t === "leeren") { $("tAus").innerHTML = ""; pruefeSchritt("clear", ""); }
    else if (t === "abbruch") { tPre('<span class="p">' + x(sh.prompt()) + '</span>' + x(e.value) + "^C"); e.value = ""; tRollen(); }
    e.focus();
  }
  function sichtHoehe() { var h = window.visualViewport ? window.visualViewport.height : window.innerHeight; document.documentElement.style.setProperty("--sicht", Math.round(h) + "px"); if (M && !$("v-mission").hidden) { window.scrollTo(0, 0); tRollen(); } }

  // ---------- Bedienung ----------
  var AKT = {
    nav: function (el) { ({ start: start, befehle: befehle, ueben: ueben, terminal: terminal, mitreden: mitreden })[el.getAttribute("data-ziel")](); },
    stufe: function (el) { bStufe = +el.getAttribute("data-s"); befehle(); },
    wStufe: function (el) { var w = wahl(); w.s = +el.getAttribute("data-s"); stand.w = w; sichere(); ueben(); },
    wArt: function (el) { var w = wahl(); w.art = el.getAttribute("data-art"); stand.w = w; sichere(); ueben(); },
    rundeLos: function () { var w = wahl(); starteRunde(w.s, w.art); },
    schnell: function () { var s = [1, 2, 3].filter(function (n) { var z = zaehl(n); return z[0] < z[1]; })[0] || 0; starteRunde(s, "mix"); },
    begriffe: function () { starteRunde(0, "beg"); },
    nochmal: function () { starteRunde(R.s, R.art); },
    antwort: function (el) { var f = R.fragen[R.nr], i = +el.getAttribute("data-i"), ok = f.wahl[i] === f.richtig; if (R.fertig) return; Array.prototype.forEach.call(document.querySelectorAll("#v-runde .wahl button"), function (b, j) { b.className = (f.typ === "bef" ? "fest " : "") + (f.wahl[j] === f.richtig ? "gut" : j === i ? "schlecht" : "blass"); }); werte(ok, f); },
    weiterFrage: function () { if (!R.fertig) return; R.nr++; if (R.nr >= R.fragen.length) auswertung(); else zeigFrage(); },
    rundeEnde: function () { R = null; ueben(); },
    mission: function (el) { var id = el.getAttribute("data-id"); starteMission(L.missionen.filter(function (m) { return m.id === id; })[0]); },
    frei: function () { starteMission(null); },
    mEnde: function () { M = null; terminal(); },
    tipp: function (el) { var s = M.m.schritte[M.nr], t = $("mTipp"); M.tipp++; if (M.tipp === 1 && s.tipp) { t.innerHTML = "Tipp: " + x(s.tipp); el.textContent = "Lösung zeigen"; } else { t.innerHTML = "Lösung: <code>" + x([].concat(s.l).join(" ; ")) + "</code>"; el.hidden = true; } t.hidden = false; $("tEin").focus(); },
    taste: function (el) { var z = el.getAttribute("data-z"), e = $("tEin"); if (z) { e.value += z; e.focus(); } else tTaste(el.getAttribute("data-t")); }
  };
  document.addEventListener("click", function (ev) {
    var el = ev.target.closest ? ev.target.closest("[data-akt]") : null;
    if (el) { AKT[el.getAttribute("data-akt")](el); return; }
    if (ev.target.closest && ev.target.closest("#term") && !String(window.getSelection()).length) $("tEin").focus();
  });
  document.addEventListener("input", function (ev) { if (ev.target.id === "bSuche") befListe(); });
  document.addEventListener("submit", function (ev) { ev.preventDefault(); if (ev.target.id === "rForm" && R && !R.fertig && $("rEin").value.trim()) { var f = R.fragen[R.nr]; $("rEin").readOnly = true; werte(stimmt(f, $("rEin").value), f, $("rEin").value); } });
  document.addEventListener("keydown", function (ev) {
    var t = ev.target, f;
    if (t.id === "tEin" && M) {
      if (ev.key === "Enter") { ev.preventDefault(); tTaste("los"); }
      else if (ev.key === "Tab") { ev.preventDefault(); tTaste("Tab"); }
      else if (ev.key === "ArrowUp") { ev.preventDefault(); tTaste("hoch"); }
      else if (ev.key === "ArrowDown") { ev.preventDefault(); tTaste("runter"); }
      else if (ev.ctrlKey && ev.key === "l") { ev.preventDefault(); tTaste("leeren"); }
      else if (ev.ctrlKey && ev.key === "c" && t.selectionStart === t.selectionEnd) { ev.preventDefault(); tTaste("abbruch"); }
      return;
    }
    if (!R || $("v-runde").hidden || t.tagName === "INPUT" || t.tagName === "BUTTON" || ev.ctrlKey || ev.altKey || ev.metaKey) return;
    f = R.fragen[R.nr];
    if (!R.fertig && f && f.wahl && /^[1-4]$/.test(ev.key) && f.wahl[+ev.key - 1]) AKT.antwort(document.querySelectorAll("#v-runde .wahl button")[+ev.key - 1]);
    else if (R.fertig && ev.key === "Enter" && R.nr < R.fragen.length) AKT.weiterFrage();
  });
  if (window.visualViewport) window.visualViewport.addEventListener("resize", sichtHoehe);
  window.addEventListener("resize", sichtHoehe);
  if ("serviceWorker" in navigator && /^https?:$/.test(location.protocol)) navigator.serviceWorker.register("../../../sw.js").catch(function () {});

  window.LX = { L: L, stand: function () { return stand; }, runde: function () { return R; }, mission: function () { return M; }, norm: norm, stimmt: stimmt, baueRunde: baueRunde, punkte: punkte, rang: rang };
  sichtHoehe(); start();
})();
