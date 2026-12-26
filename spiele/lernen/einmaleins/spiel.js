// spiel.js — Mampfis Einmaleins: Karte der zehn Reihen, Bühne mit den Gruppen, Leiter mit den Rechnungen, Dampfis Tafel und Keksblech. Kein Modul; erweitert MAL (aufgaben.js, reihen.js).
// Drei Bildschirme in ../index.html:
//   #einmaleins  Karte: zehn Orte, je drei Sterne. Mampfi sitzt dort, wo es gut weitergeht; offen ist alles. Wo schon ein Stern steht, fragt ein Fenster, welche Stufe es sein soll
//   #mal         spielen: Bühne (links das Gehege mit den Gruppen, die schon da sind, rechts die neue), darunter die Leiter und die Antworten
//   #malblech    Keksblech: alle 100 Aufgaben als Kekse. Wer einen antippt, bekommt ihn vorgerechnet
// Farben, überall gleich: blau = was schon da ist, orange = was dazukommt oder weggeht, grün = was herauskommt.
// Auf der Leiter wandert das grüne Ergebnis einer Sprosse als blaue Zahl in die nächste: 2 × 9 = 9 + 9 = 18, 3 × 9 = 18 + 9 = 27. Darauf kommt es an.
// Hilfe gibt Dampfi (Knopf oben): bei a + b an der Tafel über den Zehner, bei m × n Sprosse für Sprosse. Antippen zählt bei der neuen Gruppe weiter, nicht von vorne.

(function (teile) { for (var x in teile) MAL[x] = teile[x]; })({
  runde: null, aufgaben: [], nr: 0, gut: 0, a: null, erster: true, geholfen: false, frei: false, fehler: 0, zaehler: 0, takt: 0, ort: "", gebaut: false,

  el: function (id) { return document.getElementById(id); },
  T: function () { return this.TEXTE[LERNEN.sprache] || this.TEXTE.de; },
  R: function (n) { return this.REIHEN[n][LERNEN.sprache] || this.REIHEN[n].de; },
  setz: function (satz, m, n) { return satz.replace(/#/g, m).replace(/§/g, m * n); },
  // Gesprochen werden Lautwörter (BUMM!) nicht, dafür gibt es das Geräusch
  sprich: function (t) { return t.replace(/„?[A-ZÄÖÜ]{3,}!\s*/g, "").replace(/[„“”]/g, "").replace(/\s+/g, " ").trim(); },
  // Text in die Sprechblase der Bühne; gesagt: falls anders gesprochen als geschrieben. Gibt das Versprechen der Stimme zurück
  text: function (t, gesagt, nurSagen) {
    var x = this.el("malText"), s;
    if (!t) { x.textContent = ""; x.classList.add("weg"); return Promise.resolve(); }
    x.innerHTML = t.replace(/[^.!?]+[.!?]+[“”]?\s*/g, "<span>$&</span> ").replace(/[A-ZÄÖÜ]{3,}!/g, "<em>$&</em>"); x.classList.remove("weg");      // je Satz ein Stück: Umbrochen wird zuerst zwischen den Sätzen
    s = this.sprich(gesagt || t);
    return nurSagen ? LERNEN.sagNur(s) : LERNEN.sag(s);
  },
  klang: function (name) { var f = this.KLAENGE[name] ? this.KLAENGE : KLANG[name] ? KLANG : TOENE; if (f[name]) f[name](); },
  // Schritte nacheinander: Zahl = so viele ms warten, Funktion = ausführen (ein Versprechen wird abgewartet). Hört auf, sobald der Bildschirm oder die Aufgabe wechselt
  folge: function (liste) {
    var g = LERNEN.gen, nr = ++this.takt, self = this, i = 0;
    return new Promise(function (ok) {
      var weiter = function () {
        if (g !== LERNEN.gen || nr !== self.takt) return;
        if (i >= liste.length) { ok(); return; }
        var x = liste[i++];
        if (typeof x === "number") setTimeout(weiter, x); else Promise.resolve(x()).then(weiter);
      };
      weiter();
    });
  },
  svg: function (inhalt, blick, mehr) { return '<svg viewBox="' + (blick || "-6 -6 132 132") + '" aria-hidden="true"' + (mehr || "") + ">" + inhalt + "</svg>"; },

  // ---------- Karte ----------
  init: function () {
    var self = this;
    Object.keys(this.REIHEN).forEach(function (i) {                  // die Hüte der zehn Orte liegen in Mampfis Schrank, sobald ihre Reihe geschafft ist
      var r = self.REIHEN[i];
      MAMPFI.EXTRAS.push({ id: "einmaleins" + i, slot: "kopf", de: r.de.hut[0], en: r.en.hut[0], blick: "26 -44 148 148", svg: r.hut, hat: function () { return self.geschafft(r.n); }, wofuer: function () { return self.T().hutFuer(r.n); }, marke: function () { return self.T().kurz(r.n); } });
    });
    MAMPFI.alleAnziehen();
    this.el("kMal").onclick = function () { TOENE.tipp(); self.karte(); };
    MAMPFI.einsetzen(this.el("maMini"));
    this.el("malZurueck").onclick = function () { TOENE.tipp(); if (self.runde && self.runde.zeigen) self.blech(); else self.karte(); };
    this.el("malHilfe").innerHTML = this.DAMPFI.kopf(); this.el("malHilfe").onclick = function () { self.hilfe(true); };
    this.el("blZurueck").onclick = function () { TOENE.tipp(); self.karte(); };
    this.el("malTafel").onclick = function () { self.tafelWeg(); };
    this.el("malGast").onclick = function () { self.gastTippen(); };
    this.el("malGehege").onclick = function (ev) { var b = ev.target.closest(".mal-gruppe"); if (b) self.stupse(b); };
    this.el("malNeu").onclick = function (ev) { var z = ev.target.closest(".mal-z"); if (z) self.zaehle(z); else { var b = ev.target.closest(".mal-gruppe"); if (b) self.stupse(b); } };
    this.el("emWahl").onclick = function (ev) { if (ev.target === this) self.wahlZu(); };
    this.el("emZu").onclick = function () { TOENE.tipp(); self.wahlZu(); };
    this.el("emBunt").onclick = function () { TOENE.tipp(); self.bunt(); };
    this.el("emBlech").onclick = function () { TOENE.tipp(); self.blech(); };
    if (window.ResizeObserver) { var o = new ResizeObserver(function () { self.ordne(); }); o.observe(this.el("malMitte")); o.observe(this.el("malGehege")); } else window.addEventListener("resize", function () { self.ordne(); });
  },
  // Kleines Bild eines Orts: Hintergrund, wer dort daheim ist, und eine Gruppe
  ortsbild: function (n, blick) {
    var r = this.REIHEN[n], F = FIGUREN, z = { 3: [128, 128, 0.8, 38, 90, 1.22], 4: [206, 118, 0.86, 52, 92, 1.3], 9: [196, 130, 0.82, 40, 84, 1.34], 10: [44, 118, 0.84, 176, 112, 1.2] }[n] || [196, 118, 0.86, 48, 92, 1.3];
    return this.svg(r.grund() + F.g(r.gast(false), "translate(" + z[0] + " " + z[1] + ") scale(" + z[2] + ")") + F.g(r.bild(), "translate(" + z[3] + " " + z[4] + ") scale(" + z[5] + ")"), blick || "40 62 320 236", ' preserveAspectRatio="xMidYMid slice"');
  },
  baueKarte: function () {
    var self = this, box = this.el("emOrte"), h = "", n;
    for (n = 1; n <= 10; n++) h += '<button class="em-ort" data-n="' + n + '" style="--f:' + this.REIHEN[n].farbe[0] + ";--d:" + this.REIHEN[n].farbe[1] + '"><span class="em-bild">' + this.ortsbild(n) + '</span><b></b><span class="em-sterne"><i>★</i><i>★</i><i>★</i></span></button>';
    box.innerHTML = h;
    Array.prototype.forEach.call(box.children, function (b) { b.onclick = function () { TOENE.tipp(); self.waehle(+b.getAttribute("data-n")); }; });
    MAMPFI.einsetzen(this.el("emMampfi")).onclick = function () { MAMPFI.kitzeln(this); };
    this.el("emBuntBild").innerHTML = this.svg([6, 3, 8].map(function (i, j) { return FIGUREN.g(self.REIHEN[i].bild(), "translate(" + [2, 62, 118][j] + " " + [14, 26, 8][j] + ") scale(.62)"); }).join(""), "0 0 194 96");
    this.el("emBlechBild").innerHTML = this.blechBild(3, 4, 96);
    this.gebaut = true;
  },
  // neu: { n, stufe } = dieser Stern ist gerade dazugekommen
  karte: function (neu) {
    var self = this, T = this.T(), st = this.stand(), hier = this.naechste(st), bunte = this.bunte(st), fertig = 0, n;
    this.takt++; this.runde = null; LERNEN.zeige("einmaleins");
    if (!this.gebaut) this.baueKarte();
    this.wahlZu();
    this.el("emTitel").textContent = T.titel; this.el("emBunt").querySelector("b").textContent = T.kunterbunt; this.el("emBlech").querySelector("b").textContent = T.blech;
    Array.prototype.forEach.call(this.el("emOrte").children, function (b) {
      n = +b.getAttribute("data-n"); var s = self.sterne(n, st), i = b.querySelectorAll(".em-sterne i"), gold = self.geschafft(n, st), da = b.querySelector(".em-da");
      if (gold) fertig++;
      b.querySelector("b").textContent = T.kurz(n);
      b.setAttribute("aria-label", T.reihe(n) + ": " + self.R(n).ort + ", " + self.zahl(n, st) + " / 3 ★"); b.classList.toggle("gold", gold); b.classList.toggle("hier", n === hier);
      for (var k = 0; k < 3; k++) { i[k].className = s[k] ? "voll" : ""; if (neu && neu.n === n && neu.stufe === k + 1) i[k].classList.add("neu"); }
      if (da && n !== hier) b.removeChild(da);
      if (n === hier && !da) { da = document.createElement("span"); da.className = "em-da"; b.appendChild(da); MAMPFI.einsetzen(da); }
    });
    this.el("emBunt").classList.toggle("zu", bunte.length < 2);
    MAMPFI.ruhe(this.el("emMampfi"), null);
    var ort = this.el("emOrte").querySelector('[data-n="' + (neu ? neu.n : hier) + '"]');
    if (ort && ort.scrollIntoView) ort.scrollIntoView({ block: "nearest" });                       // am Handy ist die Karte höher als der Schirm
    if (neu) { this.folge([350, function () { TOENE.stufe(); LERNEN.konfetti(18, ort.querySelector(".em-sterne")); }]); }
    LERNEN.sag(fertig === 10 && neu ? T.alle : T.waehle);
  },
  // Ohne Stern geht es gleich los, sonst sucht man sich die Stufe aus
  waehle: function (n) {
    var self = this, st = this.stand(), T = this.T(), s = this.sterne(n, st), dran = this.naechsteStufe(n, st), box = this.el("emStufen");
    if (!this.zahl(n, st)) { this.start(n, 1); return; }
    this.el("emWahlBild").innerHTML = this.ortsbild(n, "20 50 360 248"); this.el("emWahlTitel").textContent = T.reihe(n); this.el("emWahlOrt").textContent = this.R(n).ort;
    box.innerHTML = "";
    T.stufen.forEach(function (t, i) {
      var b = document.createElement("button");
      b.className = "em-stufe" + (s[i] ? " voll" : "") + (!self.geschafft(n, st) && i + 1 === dran ? " dran" : ""); b.setAttribute("data-s", i + 1);
      b.innerHTML = "<i>★</i><span></span>"; b.querySelector("span").textContent = t;
      b.onclick = function () { TOENE.tipp(); self.start(n, i + 1); };
      box.appendChild(b);
    });
    this.el("emWahl").classList.remove("weg");
    LERNEN.sagNur(T.reiheSag(n) + " " + T.stufenSag);
  },
  wahlZu: function () { this.el("emWahl").classList.add("weg"); },

  // ---------- Runde beginnen ----------
  start: function (n, stufe) { this.runde = { n: n, stufe: stufe }; this.beginne(stufe < 3 ? this.stufenAufgaben(n, stufe) : this.mischen([n])); },
  bunt: function () { var b = this.bunte(); if (b.length < 2) { TOENE.weg(); LERNEN.sagNur(this.T().buntNoch); return; } this.runde = { bunt: true, n: 0, stufe: 3 }; this.beginne(this.mischen(b)); },
  beginne: function (aufgaben) {
    var self = this, r = this.runde, m = this.el("malMampfi");
    this.takt++; this.aufgaben = aufgaben; this.nr = 0; this.gut = 0; this.a = null; this.frei = false; this.ort = "";
    LERNEN.zeige("mal"); LERNEN.punkte(0); this.el("mal").classList.remove("zeigt");
    if (!m.querySelector("svg")) { MAMPFI.einsetzen(m); m.onclick = function () { MAMPFI.kitzeln(m); }; }
    this.raeume(); this.buehne(aufgaben[0].n);
    if (r.stufe < 3) this.leiterBauen(r.stufe === 1 ? 1 : 5, r.stufe * 5, r.n);
    if (r.stufe === 2) {                                             // weiter ab 5 ×: die ersten fünf Gruppen sind schon da
      var R = this.R(r.n), i;
      for (i = 0; i < 5; i++) this.insGehege(r.n); this.summe(5 * r.n); this.ordne();
      this.sprosse({ m: 5, n: r.n, art: "anker", e: 5 * r.n });
      this.folge([function () { return self.text(self.setz(R.haben, 5, r.n)); }, 150, function () { self.knopfNoch(); }]);
    } else this.naechsteAufgabe();
  },
  // Alles von der Bühne und der Leiter
  raeume: function () {
    this.leereMitte(); this.el("malLeiter").innerHTML = ""; this.el("malOpt").innerHTML = ""; this.text(""); this.el("malBuehne").classList.remove("bebt");
    this.tafelWeg(); this.behauptung("");
  },
  leereMitte: function () {
    var mi = this.el("malMitte");
    mi.className = "mal-mitte"; this.el("malGehege").innerHTML = '<span class="mal-summe weg"></span>'; this.el("malNeu").innerHTML = ""; this.el("malPlus").textContent = ""; this.el("malExtra").innerHTML = "";
  },
  // Ort auf die Bühne: Hintergrund, Gast, Mampfis Hut
  buehne: function (n) {
    var o = n === "itti" ? this.ITTI : this.REIHEN[n], s = this.el("malSzene"), m = this.el("malMampfi"), g = this.el("malGast");
    if (this.ort === n) return;
    this.ort = n;
    s.innerHTML = this.svg(o.grund(), "0 0 400 320", ' preserveAspectRatio="xMidYMax slice"'); s.classList.remove("neu"); void s.offsetWidth; s.classList.add("neu");
    g.innerHTML = this.svg(o.gast(false), "0 0 200 200") + this.svg(o.gast(true), "0 0 200 200"); g.className = "mal-gast";
    MAMPFI.anziehen(m); MAMPFI.ruhe(m, null);
    m.querySelector('[data-slot="kopf"]').innerHTML = (n === "itti" ? this.REIHEN[1] : o).hut();
  },
  gastFroh: function (ms) { var g = this.el("malGast"); g.classList.remove("froh"); void g.offsetWidth; g.classList.add("froh"); clearTimeout(this._gT); this._gT = setTimeout(function () { g.classList.remove("froh"); }, ms || 1500); },
  gastTippen: function () { var o = this.ort === "itti" ? this.ITTI : this.REIHEN[this.ort]; if (!o) return; this.gastFroh(1600); this.klang(o.gastTon); },
  stupse: function (b) { b.classList.remove("stups"); void b.offsetWidth; b.classList.add("stups"); if (typeof this.ort === "number") this.klang(this.REIHEN[this.ort].kommt); },

  // ---------- Gruppen ----------
  gruppe: function (n) { var b = document.createElement("button"); b.className = "mal-gruppe"; b.setAttribute("data-n", n); b.setAttribute("aria-label", this.R(n).wer[0]); b.innerHTML = this.svg(this.REIHEN[n].bild()); return b; },
  // Dieselbe Gruppe, groß und zum Zählen: Über jedem Ding liegt ein Feld, beim Antippen erscheint die Zahl. ab: so viele sind schon da
  zaehlgruppe: function (n) {
    var r = this.REIHEN[n], b = document.createElement("div"), R = [0, 26, 24, 20, 17, 15, 14.5, 11.5, 13, 11, 10.5][n];
    b.className = "mal-gruppe mal-gross mal-kommt-" + r.kommt; b.setAttribute("data-n", n);
    b.innerHTML = this.svg(r.bild() + r.punkte.map(function (q, i) {
      return '<g class="mal-z" data-i="' + i + '" transform="translate(' + q[0] + " " + q[1] + ')"><circle class="feld" r="' + R + '"/><circle class="kreis" r="9.5"/><text y="4.2" text-anchor="middle"></text></g>'; }).join(""));
    return b;
  },
  insGehege: function (n, vorne) { var b = this.gruppe(n), g = this.el("malGehege"); g.insertBefore(b, vorne ? g.firstChild : g.querySelector(".mal-summe")); return b; },
  summe: function (zahl) { var s = this.el("malGehege").querySelector(".mal-summe"); s.textContent = zahl; s.classList.toggle("weg", zahl === ""); s.classList.remove("plopp"); void s.offsetWidth; s.classList.add("plopp"); },
  // Gruppen im Gehege so groß wie möglich: beste Zahl an Spalten für den Platz, der da ist. Ist nur das Gehege da, stehen ab sechs Gruppen immer fünf in einer Reihe:
  // So sieht man „fünf und noch zwei“, und daraus wird gerechnet
  ordne: function () {
    var self = this, allein = /nur-gehege/.test(this.el("malMitte").className);
    Array.prototype.forEach.call(document.querySelectorAll("#malBuehne .mal-pferch"), function (g) {
      var k = g.querySelectorAll(".mal-gruppe").length, w = g.clientWidth - 14, h = g.clientHeight - 14, best = 0, sp = 1, s, z;
      if (!k || w < 10) return;
      for (s = 1; s <= k; s++) { z = Math.min(w / s, h / Math.ceil(k / s)); if (z > best + 0.5) { best = z; sp = s; } }
      if (allein && k > 5) { sp = 5; best = Math.min(w / 5, h / Math.ceil(k / 5)); }
      g.style.setProperty("--z", Math.floor(Math.min(best, self.el("malBuehne").clientHeight * 0.46)) + "px"); g.style.setProperty("--sp", sp);
    });
  },
  // Die neue Gruppe schlüpft ins Gehege zu den anderen
  einreihen: function (n, summe) {
    var alt = this.el("malNeu").querySelector(".mal-gruppe"), a = alt && alt.getBoundingClientRect(), b, z;
    this.el("malNeu").innerHTML = ""; this.el("malPlus").textContent = ""; this.el("malMitte").className = "mal-mitte mit-neu";
    b = this.insGehege(n); this.ordne(); this.summe(summe);
    if (!a || !a.width) return;
    z = b.getBoundingClientRect();
    b.style.transition = "none"; b.style.transformOrigin = "0 0"; b.style.transform = "translate(" + (a.left - z.left).toFixed(1) + "px," + (a.top - z.top).toFixed(1) + "px) scale(" + (a.width / Math.max(1, z.width)).toFixed(3) + ")"; void b.offsetWidth;
    b.style.transition = "transform .55s cubic-bezier(.3,.8,.4,1)"; b.style.transform = "";
    setTimeout(function () { b.style.transition = b.style.transformOrigin = ""; }, 700);
  },
  zaehle: function (z) {
    var t = this.a;
    if (!t || z.classList.contains("an")) return;
    this.zaehler++;
    var x = (t.art === "dazu" ? t.a : 0) + this.zaehler;
    z.classList.add("an"); z.querySelector("text").textContent = x; z.classList.toggle("lang", x > 99);
    TOENE.pling((this.zaehler - 1) % 9); LERNEN.sagNur(String(x));
  },

  // ---------- Leiter ----------
  // Eine Sprosse als HTML. offen: Das Ergebnis fehlt noch
  sprosseHtml: function (s, offen) {
    var sp = function (k, t) { return '<span class="s-' + k + '">' + t + "</span>"; }, e = offen ? '<span class="s-e offen">?</span>' : sp("e", s.e), h = sp("mal", s.m + " × " + s.n);
    if (s.art === "nur") return h;
    if (s.art === "summe") return h + sp("g", "=") + Array(s.m + 1).join(sp("p", "+") + sp("b", s.n)).slice(sp("p", "+").length);
    if (s.art === "plus") return h + sp("g", "=") + sp("a", s.a) + sp("p", "+") + sp("b", s.b) + sp("g", "=") + e;
    if (s.art === "minus") return h + sp("g", "=") + sp("a", s.a) + sp("p", "−") + sp("b", s.b) + sp("g", "=") + e;
    if (s.art === "zehner") return h + sp("g", "=") + sp("z", s.n + " × 10") + sp("g", "=") + e;
    if (s.art === "sagt") return h + sp("g", "=") + '<span class="s-sagt">' + s.sagt + "</span>" + sp("g", "?");
    return h + sp("g", "=") + e;
  },
  // Neue Leiter: blass stehen schon alle Sprossen da, die in dieser Runde kommen
  leiterBauen: function (von, bis, n) {
    var h = "", m;
    for (m = von; m <= bis; m++) h += '<div class="sprosse kommt" data-m="' + m + '"><span class="s-mal">' + m + " × " + n + "</span></div>";
    this.el("malLeiter").innerHTML = h; this.el("malLeiter").scrollTop = 0;
  },
  // Eine Sprosse dazu: auf den blassen Platz, der auf sie wartet, sonst unten dran
  sprosse: function (s, offen) {
    var l = this.el("malLeiter"), d = document.createElement("div"), platz = l.querySelector('.kommt[data-m="' + s.m + '"]'), alt, a, von, z;
    d.className = "sprosse" + (s.art === "summe" ? " summe" : ""); d.innerHTML = this.sprosseHtml(s, offen); if (platz) l.replaceChild(d, platz); else l.appendChild(d);
    alt = d.previousElementSibling; Array.prototype.forEach.call(l.children, function (x) { x.classList.toggle("jetzt", x === d); });
    this.rolle(d);
    // das Ergebnis der Sprosse darüber wandert als erste Zahl herunter
    a = d.querySelector(".s-a"); von = alt && alt.querySelector(".s-e");
    if (a && von && +von.textContent === s.a) {
      z = a.getBoundingClientRect(); var q = von.getBoundingClientRect();
      a.classList.add("wandert"); a.style.transition = "none"; a.style.transform = "translate(" + (q.left - z.left).toFixed(1) + "px," + (q.top - z.top).toFixed(1) + "px)"; void a.offsetWidth;
      a.style.transition = "transform .6s cubic-bezier(.4,.1,.3,1) .1s, background .6s, color .6s"; a.style.transform = ""; setTimeout(function () { a.classList.remove("wandert"); }, 120);
    }
    return d;
  },
  // So weit rollen, dass d ganz zu sehen ist; was darunter noch kommt, läuft blass aus
  rolle: function (d) {
    var l = this.el("malLeiter"), y = Math.max(0, d.offsetTop + d.offsetHeight + 6 - l.clientHeight);
    l.scrollTop = y; l.style.setProperty("--rest", (l.scrollHeight - y - l.clientHeight > 9 ? Math.min(30, y + l.clientHeight - d.offsetTop - d.offsetHeight - 4) : 0) + "px");
  },
  loese: function (zahl) { var e = this.el("malLeiter").querySelector(".s-e.offen"); if (e) { e.textContent = zahl; e.classList.remove("offen"); e.classList.add("plopp"); } },

  // ---------- Eine Aufgabe nach der anderen ----------
  naechsteAufgabe: function () {
    var t = this.aufgaben[this.nr];
    this.a = t; this.erster = true; this.geholfen = false; this.fehler = 0; this.zaehler = 0; this.frei = false; this.el("malHilfe").classList.remove("ruft");
    this.tafelWeg(); this.behauptung(""); this.el("malOpt").innerHTML = ""; this.el("malOpt").className = "optionen"; MAMPFI.ruhe(this.el("malMampfi"), null);
    if (t.art !== "dazu" && t.art !== "eins") { this.leereMitte(); this.el("malLeiter").innerHTML = ""; }
    this.buehne(t.art === "tausch" ? "itti" : t.n);
    this["zeige_" + t.art](t, this.R(t.n), this.T());
  },
  antworten: function (t) {
    var self = this, ob = this.el("malOpt"); ob.className = "optionen zahlen"; ob.innerHTML = "";
    this.auswahl(t).forEach(function (o) { var b = document.createElement("button"); b.className = "opt"; b.textContent = o; b.setAttribute("data-z", o); b.onclick = function () { self.tipp(o, b); }; ob.appendChild(b); });
    this.frei = true;
  },
  // Großer Knopf nach jeder Sprosse: Das Kind holt die nächste Gruppe selbst
  knopfNoch: function () {
    var self = this, n = this.runde.n, ob = this.el("malOpt"), b = document.createElement("button"), leer = document.createElement("button");
    this.el("malMitte").className = "mal-mitte mit-neu"; this.el("malNeu").innerHTML = "";                  // rechts wartet schon ihr Platz; auch dort kann man tippen
    leer.className = "mal-platz"; leer.tabIndex = -1; leer.setAttribute("aria-hidden", "true"); leer.innerHTML = this.svg(this.REIHEN[n].bild()); leer.onclick = function () { b.click(); }; this.el("malNeu").appendChild(leer); this.ordne();
    ob.className = "optionen n1 noch"; ob.innerHTML = "";
    b.className = "opt mal-noch"; b.id = "malNoch"; b.innerHTML = this.svg(this.REIHEN[n].bild()) + "<span></span><i>+ " + n + "</i>"; b.querySelector("span").textContent = this.sprich(this.R(n).noch[1]);
    b.onclick = function () { b.onclick = null; TOENE.tipp(); self.naechsteAufgabe(); };
    ob.appendChild(b);
  },
  // Die erste Gruppe: anschauen und zählen
  zeige_eins: function (t, R, T) {
    var self = this;
    this.leereMitte(); this.el("malMitte").classList.add("nur-neu"); this.el("malNeu").appendChild(this.zaehlgruppe(t.n)); this.klang(this.REIHEN[t.n].kommt);
    this.sprosse({ m: 1, n: t.n, art: "anker", e: t.n }, true);
    this.antworten(t);
    this.folge([function () { return self.text(R.da); }, 120, function () { return self.text(R.eins + " " + T.zaehl); }]);
  },
  // Eine Gruppe mehr: a + n
  zeige_dazu: function (t, R, T) {
    var self = this, neu = this.el("malNeu");
    neu.innerHTML = ""; this.el("malMitte").className = "mal-mitte mit-neu"; this.el("malPlus").textContent = "+";
    neu.appendChild(this.zaehlgruppe(t.n)); var z = document.createElement("span"); z.className = "mal-dazu"; z.textContent = "+ " + t.n; neu.appendChild(z);
    this.ordne(); this.klang(this.REIHEN[t.n].kommt);
    this.folge([function () { return self.text((R.noch[0] + " " + R.noch[1]).trim(), R.noch[1], true); }, 60, function () { self.sprosse(self.schritt(t.m, t.n), true); self.antworten(t); return self.text(T.noch(t.a, t.b) + " " + R.frage); }]);
  },
  volleBuehne: function (m, n, wie) { var i; this.el("malMitte").className = "mal-mitte nur-gehege" + (wie ? " " + wie : ""); for (i = 0; i < m; i++) this.insGehege(n).style.setProperty("--i", i); this.ordne(); },
  zeige_frei: function (t, R) {
    this.volleBuehne(t.m, t.n, "mit-zahl"); this.klang(this.REIHEN[t.n].kommt);
    this.sprosse({ m: t.m, n: t.n, art: "frei", e: t.e }, true); this.antworten(t);
    this.text(this.setz(R.frei, t.m, t.n));
  },
  zeige_irrtum: function (t, R, T) {
    var self = this, ob = this.el("malOpt"), m = this.el("malMampfi");
    this.behauptung(t.m + " × " + t.n + " = " + t.sagt + "!"); this.volleBuehne(t.m, t.n, "mit-zahl"); this.sprosse({ m: t.m, n: t.n, art: "sagt", sagt: t.sagt }, true);
    ob.className = "optionen zwei"; ob.innerHTML = "";
    [[true, "👍", T.stimmt], [false, "👎", T.stimmtNicht]].forEach(function (x) { var b = document.createElement("button"); b.className = "opt"; b.setAttribute("data-z", String(x[0])); b.innerHTML = "<b>" + x[1] + "</b><span></span>"; b.querySelector("span").textContent = x[2]; b.onclick = function () { self.tipp(x[0], b); }; ob.appendChild(b); });
    this.frei = true; MAMPFI.setze(m, "freut", 1200);
    this.text(T.irrtum(t.m, t.n, t.sagt));
  },
  // Was Mampfi behauptet, steht groß in seiner Sprechblase
  behauptung: function (t) { var b = this.el("malSagt"); b.textContent = t; b.classList.toggle("weg", !t); this.el("malBuehne").classList.toggle("spricht", !!t); },
  zeige_tausch: function (t, R, T) {
    var self = this;
    this.el("malMitte").className = "mal-mitte extra"; this.el("malExtra").innerHTML = '<div class="mal-blech">' + this.blechBild(t.m, t.n, 200) + "</div>";
    MAMPFI.setze(this.el("malMampfi"), "verliebt", 1600); this.sprosse({ m: t.m, n: t.n, art: "anker", e: t.e });
    this.folge([function () { self.gastFroh(1500); self.behauptungGast(T.ollah); return self.text(T.tauschDa(t.m, t.n)); }, 200, function () {
      self.behauptungGast(""); self.klang("quietsch"); self.el("malExtra").firstChild.classList.add("gedreht");
      self.sprosse({ m: t.n, n: t.m, art: "anker", e: t.e }, true); self.antworten(t);
      return self.text(T.tausch);
    }]);
  },
  behauptungGast: function (t) { var b = this.el("malGastSagt"); b.textContent = t; b.classList.toggle("weg", !t); },
  zeige_bild: function (t, R, T) {
    var self = this, x = this.el("malExtra");
    this.el("malMitte").className = "mal-mitte extra"; this.el("malOpt").className = "optionen leer";
    t.wahl.forEach(function (k) {
      var b = document.createElement("button"), i; b.className = "mal-karte mal-pferch"; b.setAttribute("data-z", k);
      for (i = 0; i < k; i++) { var g = document.createElement("span"); g.className = "mal-gruppe"; g.innerHTML = self.svg(self.REIHEN[t.n].bild()); b.appendChild(g); }
      b.onclick = function () { self.tipp(k, b); }; x.appendChild(b);
    });
    this.ordne(); this.sprosse({ m: t.m, n: t.n, art: "nur" }); this.frei = true;
    this.text(T.bild(t.m, t.n));
  },
  zeige_weniger: function (t, R, T) {
    var self = this, k = t.m + 1;
    this.volleBuehne(k, t.n); this.summe(t.a); this.sprosse({ m: k, n: t.n, art: "anker", e: t.a });
    this.folge([function () { return self.text(self.setz(R.haben, k, t.n)); }, 150, function () {
      self.geht(self.el("malGehege").querySelectorAll(".mal-gruppe")[k - 1]); self.summe("?");
      if (t.n === 10) { TOENE.mampf(); MAMPFI.setze(self.el("malMampfi"), "kaut", 900); } else self.klang(self.REIHEN[t.n].kommt);
      return self.text((R.weg[0] + " " + R.weg[1]).trim(), R.weg[1], true);
    }, 60, function () { self.sprosse({ m: t.m, n: t.n, art: "minus", a: t.a, b: t.b, e: t.e }, true); self.antworten(t); return self.text(T.minus(t.a, t.b) + " " + T.uebrig); }]);
  },
  geht: function (b) { if (b) { b.classList.add("geht"); b.setAttribute("data-weg", "− " + b.getAttribute("data-n")); } },
  zeige_doppelt: function (t, R, T) {
    var self = this, h = t.m / 2, i, s;
    this.el("malMitte").className = "mal-mitte spiegelt"; for (i = 0; i < h; i++) this.insGehege(t.n); this.summe(t.a);
    s = document.createElement("div"); s.className = "mal-spiegel mal-pferch"; for (i = 0; i < h; i++) { var g = document.createElement("span"); g.className = "mal-gruppe"; g.innerHTML = this.svg(this.REIHEN[t.n].bild()); s.appendChild(g); }
    s.insertAdjacentHTML("beforeend", '<span class="mal-summe b">' + t.a + "</span>"); this.el("malNeu").appendChild(s); this.el("malPlus").textContent = "+"; this.ordne(); this.klang("glitzer");
    this.sprosse({ m: h, n: t.n, art: "anker", e: t.a });
    this.folge([function () { return self.text(T.doppelt); }, 100, function () { self.sprosse({ m: t.m, n: t.n, art: "plus", a: t.a, b: t.b, e: t.e }, true); self.antworten(t); return self.text(T.nochmal(t.a) + " " + R.frage); }]);
  },

  // ---------- Antworten ----------
  tipp: function (o, k) {
    if (!this.frei || k.disabled) return;
    var t = this.a, T = this.T(), m = this.el("malMampfi"), S = LERNEN.W().saetze;
    if (o === t.loesung) { this.richtig(t, k); return; }
    this.erster = false; this.fehler++; k.disabled = true; k.classList.add("falsch");
    if (t.art === "irrtum") { MAMPFI.setze(m, "frech", 1300); TOENE.falsch(); } else MAMPFI.wundert(m);
    this.el("malHilfe").classList.add("ruft");
    if (this.fehler > 1 || t.art === "irrtum") { this.takt++; this.hilfe(); return; }               // beim zweiten Fehler hilft Dampfi von selbst
    LERNEN.sagNur(S.nochmal + " " + (t.art === "eins" ? T.zaehl : t.art === "dazu" && t.n < 10 ? T.weiter(t.a) : T.frag));
    if (t.art === "eins" || t.art === "dazu") this.el("malNeu").classList.add("zaehl-mit");
  },
  richtig: function (t, knopf) {
    var self = this, T = this.T(), m = this.el("malMampfi"), hoch = t.art === "dazu" || t.art === "eins", satz, letzte;
    this.takt++; this.frei = false; this.tafelWeg(); this.behauptungGast(""); this.el("malHilfe").classList.remove("ruft"); this.el("malNeu").classList.remove("zaehl-mit");
    knopf.classList.add("richtig"); LERNEN.konfetti(16, knopf); TOENE.richtig();
    if (this.erster) this.gut++;
    if (this.erster && this.geholfen && !hoch) this.merke(t.m, t.n, true, true); else this.merke(t.m, t.n, this.erster, hoch);      // mit Dampfis Hilfe: verstanden, aber es sitzt noch nicht
    this.nr++; LERNEN.punkte(this.nr); letzte = this.nr >= this.aufgaben.length;
    if (t.art !== "bild" && t.art !== "irrtum") this.loese(t.e);
    this.gastFroh(1600);
    if (t.art === "irrtum") {
      this.behauptung(""); this.el("malLeiter").innerHTML = ""; this.sprosse({ m: t.m, n: t.n, art: "frei", e: t.e });
      if (t.loesung) { MAMPFI.jubelt(m); MAMPFI.blase(m, LERNEN.zufall(T.stolz), 1900); } else { MAMPFI.setze(m, LERNEN.zufall(["erschrickt", "schielt", "verwirrt"]), 1500); MAMPFI.blase(m, LERNEN.zufall(T.ausreden), 2100); }
      satz = (t.loesung ? T.recht : T.erwischt) + " " + T.ist(t.m, t.n, t.e);
    } else {
      if (Math.random() < 0.22) { MAMPFI.setze(m, "ruelpst", 900); TOENE.ruelps(); MAMPFI.blase(m, MAMPFI.spruch("ruelps"), 1500); } else MAMPFI.jubelt(m);
      if (t.art === "tausch") satz = T.dieselben + " " + T.auch(t.n, t.m);
      else if (hoch && this.runde.stufe === 1) satz = T.sind(t.m, t.n) + (t.m > 1 ? " " + T.ist(t.m, t.n, t.e) : "");
      else satz = (t.art === "bild" ? this.setz(this.R(t.n).haben, t.m, t.n) : LERNEN.lob()) + " " + T.ist(t.m, t.n, t.e);
    }
    var p = this.text(satz, satz, true);
    if (hoch) this.folge([520, function () { self.einreihen(t.n, t.e); }, 520, function () { if (!letzte) self.knopfNoch(); }].concat(letzte ? [function () { return p; }, 250, function () { self.aufsagen(); }] : []));
    else this.folge([function () { return p; }, 450, function () { if (letzte) self.schluss(); else self.naechsteAufgabe(); }]);
  },

  // ---------- Dampfi hilft ----------
  // selbst: Das Kind hat auf Dampfi getippt
  hilfe: function (selbst) {
    var t = this.a, T = this.T(), self = this;
    if (!t || !this.frei) { if (selbst) TOENE.weg(); return; }
    this.geholfen = true; this.el("malHilfe").classList.remove("ruft"); if (selbst) TOENE.tipp();
    if (t.art === "eins") { this.el("malNeu").classList.add("zaehl-mit"); this.text(T.zaehl); }
    else if (t.art === "dazu" || t.art === "weniger" || t.art === "doppelt") this.tafel(t.a, t.b, t.art === "weniger");
    else if (t.art === "tausch") { this.text(T.dieselben); this.el("malExtra").firstChild.classList.add("leuchtet"); }
    else if (t.art === "bild") { var k = this.el("malExtra").querySelector('[data-z="' + t.m + '"]'); this.text(T.mal(t.m, t.n) + ": " + this.setz(this.R(t.n).haben, t.m, t.n)); if (k) k.classList.add("tipp"); }
    else if (t.m === 10 && t.art === "frei") this.tafelZehn(t.n);
    else if (t.art === "irrtum") this.rechneVor(t.m, t.n).then(function () { self.text(T.irrtum(t.m, t.n, t.sagt)); });      // Mampfis Blase bleibt stehen: Jetzt kann man vergleichen
    else this.rechneVor(t.m, t.n, true).then(function () { self.text(T.wievielNun); });
  },
  // Was Dampfi zu einer Sprosse sagt; offen: ohne das Ergebnis
  sprossenText: function (s, offen) {
    var T = this.T();
    if (s.art === "zehner") return T.zehnmal(s.n);
    if (s.art === "summe") return T.summe(s.m, s.n);
    if (s.art === "anker") return s.m === 1 ? T.sind(1, s.n) : T.start(s.m, s.n);
    return (s.art === "minus" ? T.minus(s.a, s.b) : T.noch(s.a, s.b)) + (offen ? "" : " " + T.ist(s.m, s.n, s.e));
  },
  // Sprosse für Sprosse bis m × n; auf der Bühne leuchten die Gruppen, die schon dabei sind. offen: Die letzte Zahl fehlt noch
  rechneVor: function (m, n, offen) {
    var self = this, l = this.leiter(m, n), mi = this.el("malMitte"), g = this.el("malGehege"), schritte = [], extra = g.querySelector(".geist");
    this.el("malLeiter").innerHTML = ""; if (extra) g.removeChild(extra);
    if (m === 9) { extra = this.insGehege(n); extra.classList.add("geist"); this.ordne(); }                          // die zehnte Gruppe, die es nicht gibt
    var gruppen = g.querySelectorAll(".mal-gruppe"), leuchte = function (k) { Array.prototype.forEach.call(gruppen, function (b, i) { b.classList.toggle("dabei", i < k); b.classList.toggle("fern", i >= k); }); };
    l.forEach(function (s, i) {
      var letzte = offen && i === l.length - 1;
      schritte.push(function () {
        mi.classList.toggle("mit-zahl", s.art === "summe"); self.sprosse(s, letzte); self.summe(s.art === "summe" ? "" : letzte ? "?" : s.e); leuchte(s.m);
        if (s.art === "plus") self.stupse(gruppen[s.m - 1]); else TOENE.pling(Math.min(8, i * 2));
        if (s.art === "minus") self.geht(extra);
        return self.text(self.sprossenText(s, letzte), "", true);
      }, 300);
    });
    return this.folge(schritte);
  },
  tafelWeg: function () { this.el("malTafel").classList.add("weg"); },
  // Kleiner Zehner (zwei Reihen zu fünf Punkten), linke obere Ecke x, y
  zehner: function (x, y, kl, i) { var h = '<rect width="50" height="23" rx="6"/>', k; for (k = 0; k < 10; k++) h += '<circle cx="' + (8.2 + (k % 5) * 8.4) + '" cy="' + (k < 5 ? 7.4 : 15.8) + '" r="3.3"/>'; return '<g class="t-zehn' + (kl ? " " + kl : "") + '" style="--i:' + (i || 0) + '"><g transform="translate(' + x + " " + y + ')">' + h + "</g></g>"; },
  // Zehnerfeld mit zehn Plätzen; zellen: je Platz eine Klasse („a“ schon da, „b“ kommt dazu, „a x“ geht weg) und wann; z: Zahl, die aufleuchtet, wenn es voll oder leer ist
  feld: function (x, y, zellen, z, wann) {
    var h = '<rect class="t-rahmen" width="132" height="54" rx="9"/>', k;
    for (k = 0; k < 10; k++) { var cx = 14 + (k % 5) * 26, cy = k < 5 ? 14.5 : 39.5, q = zellen[k]; h += '<circle class="t-leer" cx="' + cx + '" cy="' + cy + '" r="10"/>'; if (q) h += '<g class="t-punkt ' + q[0] + '" style="--t:' + (q[1] || 0) + 'ms"><circle cx="' + cx + '" cy="' + cy + '" r="10"/>' + (/x/.test(q[0]) ? '<path d="M' + (cx - 6) + " " + (cy - 6) + " l12 12 m0 -12 l-12 12" + '"/>' : "") + "</g>"; }
    if (z) h += '<g class="t-zahl" style="--t:' + wann + 'ms"><rect x="44" y="13" width="44" height="28" rx="14"/><text x="66" y="33.5" text-anchor="middle">' + z + "</text></g>";
    return '<g transform="translate(' + x + " " + y + ')">' + h + "</g>";
  },
  // a + b oder a − b an der Tafel, über den Zehner in zwei Schritten. Daneben steht der Weg mit Kreide; nur das Ergebnis fehlt, das findet das Kind selbst
  tafel: function (a, b, minus) {
    var T = this.T(), z = this.zerlege(a, b, minus), za = Math.floor(a / 10), ea = a % 10, h = "", i, y, ts = [], felder = [], ab = 700, st = 170, zwei, satz, kreide;
    var dazu = function (blau, orange, von) { var l = [], j; for (j = 0; j < blau; j++) l.push(["a"]); for (j = 0; j < orange; j++) l.push(["b", von + j * st]); return l; };
    var weg = function (blau, x, von) { var l = [], j; for (j = 0; j < blau; j++) l.push(j >= blau - x ? ["a x", von + (blau - 1 - j) * st] : ["a"]); return l; };
    zwei = ab + (z.s1 || 0) * st + 1500;                                                          // da beginnt der zweite Schritt
    for (i = 0; i < za - (z.art === "auf" || z.art === "unter" ? 1 : 0); i++) ts.push("");
    switch (z.art) {
      case "zehner": for (i = 0; i < b / 10; i++) ts.push("neu"); if (ea) felder.push([dazu(ea, 0, 0)]); satz = b === 10 ? T.zehner(za) : T.zehnerDazu; break;
      case "sofort": felder.push([dazu(0, b, ab)]); satz = T.sofort(a, b); break;
      case "bleibt": felder.push([dazu(ea, b, ab)]); satz = T.bleibt(ea, b, za > 0); break;
      case "voll": felder.push([dazu(ea, b, ab), z.z, ab + b * st + 250]); satz = T.voll; break;
      case "ueber": felder.push([dazu(ea, z.s1, ab), z.z, ab + z.s1 * st + 250]); felder.push([dazu(0, z.s2, zwei)]); satz = T.ueber(z); kreide = [[a, "+", z.s1, z.z], [z.z, "+", z.s2]]; break;
      case "beides": for (i = 0; i < Math.floor(b / 10); i++) ts.push("neu"); felder.push([dazu(ea, b % 10, zwei)]); satz = T.beides(za * 10, b - b % 10, ea, b % 10); kreide = [[za * 10, "+", b - b % 10], [ea, "+", b % 10]]; break;
      case "zehnerweg": ts[ts.length - 1] = "fort"; satz = T.zehnerweg; break;
      case "auf": felder.push([weg(10, b, ab)]); if (z.z) { satz = T.auf(b, z.r); kreide = [[10, "−", b, z.r], [z.z, "+", z.r]]; } else satz = T.minus(a, b) + " " + T.uebrig; zwei = ab + b * st + 500; break;
      case "genau": felder.push([weg(ea, b, ab), z.z, ab + b * st + 250]); satz = T.genau; break;
      case "einer": felder.push([weg(ea, b, ab)]); satz = T.weniger(ea, b); break;
      case "unter": felder.push([weg(10, z.s2, zwei)]); felder.push([weg(ea, z.s1, ab), z.z, ab + z.s1 * st + 250]); satz = T.unter(z); kreide = [[a, "−", z.s1, z.z], [z.z, "−", z.s2]]; break;
    }
    ts.forEach(function (k, j) { h += MAL.zehner(4 + (j % 5) * 55, 4 + Math.floor(j / 5) * 28, k, j - za); });
    y = 6 + Math.ceil(ts.length / 5) * 28;
    felder.forEach(function (f, j) { h += MAL.feld(4 + j * 140, y + 2, f[0], f[1], f[2]); });
    this.anTafel(h, 280, y + (felder.length ? 62 : 0), satz, kreide || [[a, minus ? "−" : "+", b]], [ab - 300, zwei - 300]);
  },
  tafelZehn: function (n) { var h = "", i; for (i = 0; i < n; i++) h += this.zehner(4 + (i % 5) * 55, 4 + Math.floor(i / 5) * 28, "neu", i); this.anTafel(h, 280, 8 + Math.ceil(n / 5) * 28, this.T().zehnmal(n), [[n, "×", 10]], [500]); },
  // kreide: Zeilen [Zahl, Zeichen, Zahl, Ergebnis]; ohne Ergebnis endet die Zeile mit „= ?“
  anTafel: function (h, breite, hoehe, satz, kreide, wann) {
    var t = this.el("malTafel");
    t.innerHTML = '<div class="t-brett">' + this.svg(h, "0 0 " + breite + " " + Math.max(60, hoehe)) + '</div><div class="t-dampfi">' + this.DAMPFI.rechnet() + '</div><div class="t-kreide">' + kreide.map(function (q, i) {
      return '<p style="--t:' + (wann[i] || 0) + 'ms"><i>' + q[0] + "</i> " + q[1] + ' <b>' + q[2] + "</b> = " + (q[3] === undefined ? "?" : q[3]) + "</p>"; }).join("") + "</div>"; t.classList.remove("weg");
    this.klang("knopf"); this.text(satz);
  },

  // ---------- Ende einer Runde ----------
  // Nach dem Hinaufsteigen: die Zahlen der Reihe noch einmal hintereinander, „6, 12, 18 …“, jede leuchtet auf ihrer Sprosse
  aufsagen: function () {
    var self = this, s = this.el("malLeiter").querySelectorAll(".sprosse:not(.kommt)"), x = this.el("malText"), schritte = [];
    this.el("malNeu").innerHTML = ""; this.el("malMitte").className = "mal-mitte nur-gehege"; this.ordne(); x.textContent = "";
    Array.prototype.forEach.call(s, function (d, i) {
      schritte.push(function () {
        var z = d.querySelector(".s-e").textContent, sagen = LERNEN.sagNur(z);
        x.textContent += (i ? ", " : "") + z + (i === s.length - 1 ? "!" : ""); d.classList.add("klingt"); self.rolle(d); TOENE.pling(i * 1.5 | 0); MAMPFI.setze(self.el("malMampfi"), "huepft", 380);
        return Promise.race([sagen, new Promise(function (ok) { setTimeout(ok, 1500); })]);                    // ohne Stimme nicht zu lange warten
      }, 160);
    });
    this.folge(schritte.concat([250, function () { self.schluss(); }]));
  },
  // Kleine Vorstellung zum Schluss, dann Stern, Geschenk und zurück zur Karte
  schluss: function () {
    var self = this, r = this.runde, T = this.T(), n = r.n, m = this.el("malMampfi"), neu, voll, satz, R, k = r.stufe === 1 ? 5 : 10;
    this.frei = false; this.a = null; this.el("malOpt").innerHTML = "";
    if (r.bunt) { MAMPFI.setze(m, "tanzt"); this.gastFroh(3000); this.klang("jubel"); this.folge([function () { return self.text(LERNEN.lob() + " " + T.kunterbuntSag, "", true); }, 500, function () { LERNEN.belohnung("mal", function () { self.karte(); }); }]); return; }
    R = this.R(n); neu = !this.geschafft(n); this.schaffe(n, r.stufe); voll = neu && this.geschafft(n);
    if (r.stufe === 3) { this.leereMitte(); this.el("malLeiter").innerHTML = ""; this.buehne(n); this.volleBuehne(k, n); this.sprosse({ m: k, n: n, art: "anker", e: k * n }); }
    this.summe(k * n); this.el("malMitte").classList.add("feiert"); this.gastFroh(6000);
    satz = R.schluss[r.stufe - 1];
    this.folge([function () { self.effekt(n, r.stufe, m); return self.text(satz, "", true); }, voll ? 300 : 700].concat(voll ? [function () { TOENE.stufe(); LERNEN.konfetti(40); MAMPFI.setze(m, "begeistert", 4500); return self.text(T.geschafft(n), "", true); }, 200, function () { return self.text(T.behalten(R.hut[1]), "", true); }, 700] : [], [function () {
      if (voll) MAMPFI.bekommt("einmaleins" + n);
      LERNEN.belohnung("mal", function () { self.karte({ n: n, stufe: r.stufe }); });
    }]));
  },
  // Was zum Schlusssatz passiert
  effekt: function (n, stufe, m) {
    var self = this, mi = this.el("malMitte");
    if (n === 9) {                                                    // Stampfi stampft herein, und alle Kegel fallen um
      var g = this.el("malGast"), st = this.REIHEN[2]; this.ort = ""; g.innerHTML = this.svg(st.gast(false), "0 0 200 200") + this.svg(st.gast(true), "0 0 200 200"); g.className = "mal-gast stampft";
      this.klang("alleneune"); this.el("malBuehne").classList.add("bebt"); setTimeout(function () { mi.classList.add("umgefallen"); self.gastFroh(5000); self.el("malBuehne").classList.remove("bebt"); }, 820); MAMPFI.setze(m, "erschrickt", 1800);
    }
    else if (n === 10 && stufe === 2) { TOENE.mampf(); mi.classList.add("aufgegessen"); MAMPFI.setze(m, "kaut", 1500); setTimeout(function () { self.summe("0"); MAMPFI.setze(m, "frech", 2500); }, 1500); }
    else if (n === 10 && stufe === 3) { TOENE.ruelps(); MAMPFI.setze(m, "ruelpst", 1200); }
    else if (n === 5 && stufe === 1) { TOENE.kichern(); MAMPFI.setze(m, "lacht", 2600); }
    else if (n === 7 && stufe === 3) { this.klang("daemmert"); MAMPFI.setze(m, "zwinkert", 2000); }
    else { this.klang(this.REIHEN[n].gastTon); MAMPFI.setze(m, LERNEN.zufall(["tanzt", "lacht", "freut"]), 2600); }
  },

  // ---------- Keksblech ----------
  // m Reihen mit je n Keksen, Bild g × g. Unter jeder Reihe liegt ein heller Streifen, unter jeder Spalte einer, der erst nach dem Umdrehen zu sehen ist
  blechBild: function (m, n, g) {
    var F = FIGUREN, zelle = (g - 20) / Math.max(m, n), x0 = (g - n * zelle) / 2, y0 = (g - m * zelle) / 2, h = F.r(1.5, 1.5, g - 3, g - 3, 12, "#6b7887", 'stroke="#4f5a67" stroke-width="3"') + F.r(6, 6, g - 12, g - 12, 8, "#8794a3"), i, j, s = zelle / 21;
    h += '<g class="b-zeilen">'; for (i = 0; i < m; i++) h += F.r(x0 + 1, y0 + i * zelle + zelle * 0.06, n * zelle - 2, zelle * 0.88, zelle * 0.3, "#fff", 'opacity=".42"'); h += "</g><g class=\"b-spalten\">"; for (j = 0; j < n; j++) h += F.r(x0 + j * zelle + zelle * 0.06, y0 + 1, zelle * 0.88, m * zelle - 2, zelle * 0.3, "#fff", 'opacity=".42"'); h += "</g>";
    for (i = 0; i < m; i++) for (j = 0; j < n; j++) h += F.g(this.keks(2 + (i * 7 + j * 3) % 2), "translate(" + F.n(x0 + (j + 0.5) * zelle) + " " + F.n(y0 + (i + 0.5) * zelle) + ") scale(" + s.toFixed(3) + ")");
    return this.svg(h, "0 0 " + g + " " + g);
  },
  blech: function () {
    var self = this, T = this.T(), st = this.stand(), box = this.el("blFeld"), h = "<i></i>", i, m, n, fertig = 0, v;
    this.takt++; this.runde = null; LERNEN.zeige("malblech");
    for (n = 1; n <= 10; n++) h += "<i>" + n + "</i>";
    for (m = 1; m <= 10; m++) { h += "<i>" + m + "</i>"; for (n = 1; n <= 10; n++) { v = this.kann(m, n, st); if (v) fertig++; h += '<button data-m="' + m + '" data-n="' + n + '" aria-label="' + m + " × " + n + '">' + this.svg(this.keks(v), "-10.500 -10.500 21 21") + "</button>"; } }
    box.innerHTML = h; this.el("blTitel").textContent = T.blech; this.el("blText").textContent = T.blechZahl(fertig);
    i = this.el("blWahl"); i.innerHTML = ""; i.className = "bl-wahl leer"; i.disabled = true; i.innerHTML = '<span class="bl-dampfi">' + this.DAMPFI.kopf() + "</span><b></b>"; i.querySelector("b").textContent = T.blechSag; i.onclick = null;
    box.onclick = function (ev) { var b = ev.target.closest("button"); if (b) self.blechWahl(+b.getAttribute("data-m"), +b.getAttribute("data-n")); };
    LERNEN.sag(T.blechSag);
  },
  blechWahl: function (m, n) {
    var self = this, T = this.T(), i = this.el("blWahl");
    TOENE.pling(m % 9);
    Array.prototype.forEach.call(this.el("blFeld").querySelectorAll("button"), function (b) { var bm = +b.getAttribute("data-m"), bn = +b.getAttribute("data-n"); b.classList.toggle("an", bm === m && bn === n); b.classList.toggle("dabei", bm <= m && bn <= n); });
    i.disabled = false; i.className = "bl-wahl"; i.querySelector("b").textContent = m + " × " + n; i.setAttribute("aria-label", T.zeig + ": " + m + " × " + n);
    i.onclick = function () { TOENE.tipp(); self.zeigen(m, n); };
    LERNEN.sagNur(T.mal(m, n) + ".");
  },
  // Dampfi rechnet eine Aufgabe ganz vor
  zeigen: function (m, n) {
    var self = this, T = this.T(), mf = this.el("malMampfi");
    this.takt++; this.runde = { zeigen: true, m: m, n: n, stufe: 0 }; this.aufgaben = []; this.nr = 0; this.a = null; this.frei = false; this.ort = "";
    LERNEN.zeige("mal"); LERNEN.punkte(0, 1); this.el("mal").classList.add("zeigt");
    if (!mf.querySelector("svg")) { MAMPFI.einsetzen(mf); mf.onclick = function () { MAMPFI.kitzeln(mf); }; }
    this.raeume(); this.buehne(n); this.volleBuehne(m, n);
    this.folge([500, function () {
      self.rechneVor(m, n).then(function () {
        var ob = self.el("malOpt"), wahl = function (bild, text, tun) { var b = document.createElement("button"); b.className = "opt"; b.innerHTML = "<b>" + bild + "</b><span></span>"; b.querySelector("span").textContent = text; b.onclick = function () { TOENE.tipp(); tun(); }; ob.appendChild(b); };
        MAMPFI.jubelt(mf); self.gastFroh(1600); LERNEN.punkte(1, 1); self.text(m === 1 ? T.sind(1, n) : self.setz(self.R(n).haben, m, n));
        ob.className = "optionen zwei"; ob.innerHTML = "";
        wahl("▶", T.nochmalZeigen, function () { self.zeigen(m, n); }); wahl("🍪", T.blech, function () { self.blech(); });
      });
    }]);
  }
});
