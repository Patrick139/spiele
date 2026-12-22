// buch.js — Mampfis Bücher: Bücherregal, Lesen, Leserätsel und Drucken. Kein Modul; globales Objekt BUCH.
// Aufbau eines Buchs (drache.js, schule.js …), eingetragen mit BUECHER.push({ … }):
//   id          Kennung, nie ändern (daran hängen Lesezeichen und Sterne)
//   titel       zwei Zeilen fürs Titelbild; sagTitel: derselbe Titel in einer Zeile; farbe, farbe2: Einband
//   bild()      Titelbild; jedes Bild ist SVG-Text, 400 x 320 (Zeichenkasten: figuren.js, tiere.js, dinge.js)
//   woerter     sechs Wörter mit kleinem Bild (120 x 120), sie stehen vorne im Buch
//   seiten      zwölf Seiten { text: [Zeilen], bild(), ton }; ton: Geräusch beim Antippen des Bilds (klang.js)
//   raetsel     drei Fragen [Frage, richtige Antwort, falsch, falsch, Seite zum Nachschauen (1 bis 12)]; malen: Aufgabe für die Rückseite im Druck
// Bindestriche im Text sind Silbengrenzen. Regeln für den Text stehen in README.md („Neue Bücher“); tests/pruefe.mjs prüft sie.
// Seitenzahlen wie im gedruckten Buch: 1 Titel, 2 Wörter, 3 bis 14 Geschichte, 15 Rätsel, 16 Rückseite (nur im Druck).

var BUCH = {
  b: null, nr: 1, frage: 0, liest: false, fertig: false, zurueckZumRaetsel: false, wischen: null, sperre: 0, tief: false,
  ERSTE: 3, RAETSEL: 15, SEITEN: 16,
  PAUSE: 320, geblaettert: 0,                                                     // so lange (ms) zählt nach dem Blättern kein zweites Tippen, sonst überspringt ein Doppeltipp eine Seite
  // Lautwörter, die die Handystimme nicht sagen kann oder zu denen ein Geräusch gehört. Schlüssel: klein, Wiederholungen zusammengezogen.
  // sag: was gesprochen wird (leer = nur das Geräusch); fehlt es, wird das Wort selbst gesagt.
  LAUTE: { bum: { ton: "bumm", sag: "Bumm" }, plumps: { ton: "plumps" }, knack: { ton: "knack" }, hicks: { ton: "hicks" }, boing: { ton: "boing" }, platsch: { ton: "platsch" }, haps: { ton: "haps" },
    mampf: { ton: "mampf" }, "rülps": { ton: "ruelps" }, tor: { ton: "tor" }, hui: { ton: "huii", sag: "Hui" }, ih: { ton: "schreck", sag: "Ih" }, chr: { ton: "schnarch", sag: "" }, m: { ton: "mmm", sag: "" }, mh: { ton: "mmm", sag: "" }, pft: { ton: "pfff", sag: "" } },

  el: function (id) { return document.getElementById(id); },
  stand: function () { return LERNEN.lies("buecher", {}); },
  merke: function (id, was) { var st = this.stand(), x; st[id] = st[id] || { n: 0, s: 1 }; for (x in was) st[id][x] = was[x]; LERNEN.schreib("buecher", st); },
  wahl: function () { return LERNEN.lies("buecher_wahl", { silben: false, getippt: false }); },
  setzeWahl: function (k, v) { var w = this.wahl(); w[k] = v; LERNEN.schreib("buecher_wahl", w); },
  buch: function (id) { return BUECHER.filter(function (b) { return b.id === id; })[0] || null; },
  klang: function (name) { var s = KLANG[name] ? KLANG : TOENE; if (s[name]) s[name](); },

  // ---------- Text: Zeile in Wörter, Wort in Silben ----------
  // Ein Wort: vor („), silben, nach (.!?“), rein (ohne Silbenstriche), sag (für die Stimme), ton (Geräusch)
  zerlege: function (zeile) {
    var self = this;
    return String(zeile).split(" ").map(function (t) {
      var m = /^([„‚(]*)(.*?)([.,:;!?…“‘)]*)$/.exec(t), rein = m[2].replace(/-/g, ""), kurz = rein.toLowerCase().replace(/(.)\1+/g, "$1"), laut = self.LAUTE[kurz], gross = /^[A-ZÄÖÜ]{3,}$/.test(rein);
      if (laut && !gross && kurz === "tor") laut = null;                          // „im Tor“ ist kein Ausruf
      var sag = laut && laut.sag !== undefined ? laut.sag : gross ? rein.charAt(0) + rein.slice(1).toLowerCase() : rein;
      return { vor: m[1], silben: m[2] ? m[2].split("-") : [], nach: m[3], rein: rein, sag: sag, ton: laut ? laut.ton : "", laut: gross };
    });
  },
  wortHtml: function (w) {
    if (!w.rein) return '<span class="wz">' + w.vor + w.nach + "</span>";
    return '<span class="w' + (w.laut ? " laut" : "") + '" role="button" data-w="' + w.rein + '" data-sag="' + w.sag + '" data-ton="' + w.ton + '" data-nach="' + w.nach + '">' + w.vor + w.silben.map(function (s) { return "<i>" + s + "</i>"; }).join("") + w.nach + "</span>";
  },
  zeileHtml: function (zeile) { var self = this; return this.zerlege(zeile).map(function (w) { return self.wortHtml(w); }).join(" "); },
  ohneStriche: function (t) { return String(t).replace(/-/g, ""); },
  anzahl: function (b) { var self = this; return b.seiten.reduce(function (n, s) { return n + s.text.reduce(function (m, z) { return m + self.zerlege(z).filter(function (w) { return w.rein; }).length; }, 0); }, 0); },

  // ---------- Seiten (Bildschirm und Druck benutzen dieselben) ----------
  svg: function (inhalt, blick) { return '<svg viewBox="' + (blick || "0 0 400 320") + '" preserveAspectRatio="xMidYMid ' + (blick ? "meet" : "slice") + '" aria-hidden="true">' + inhalt + "</svg>"; },
  seite: function (b, nr, druck) {
    var self = this, h = "", s;
    if (nr === 1) {
      h = '<div class="bs bs-titel" style="--f:' + b.farbe + ";--f2:" + b.farbe2 + '"><div class="bt-schild">' + b.titel.map(function (z) { return '<div class="bt">' + (druck === "regal" ? z : self.titelZeile(b, z)) + "</div>"; }).join("") + '</div><div class="bild" data-ton="kichern">' + this.svg(b.bild()) + '</div><div class="bt-fuss">Mampfis Bücher</div></div>';
    } else if (nr === 2) {
      var name = druck ? "" : LERNEN.name();
      h = '<div class="bs bs-woerter"><h3>Das kommt vor:</h3><div class="bw-gitter">' + b.woerter.map(function (w) { return '<div class="bw"><div class="bw-bild">' + self.svg(w[1](), "0 0 120 120") + "</div><p>" + self.zeileHtml(w[0]) + "</p></div>"; }).join("") + "</div>" +
        (druck || name ? '<div class="bw-name">Das Buch gehört: <b>' + (name ? self.sicher(name) : "") + "</b></div>" : "<div></div>") + '<div class="bs-nr">2</div></div>';
    } else if (nr >= this.ERSTE && nr < this.RAETSEL) {
      s = b.seiten[nr - this.ERSTE];
      h = '<div class="bs bs-szene"><div class="bild" data-ton="' + (s.ton || "tipp") + '">' + this.svg(s.bild()) + '</div><div class="bs-text">' + s.text.map(function (z) { return "<p>" + self.zeileHtml(z) + "</p>"; }).join("") + '</div><div class="bs-nr">' + nr + "</div></div>";
    } else if (nr === this.RAETSEL) {
      if (druck) h = '<div class="bs bs-raetsel"><h3>Leserätsel</h3><div class="br-alle">' + b.raetsel.map(function (q, i) {
        var a = [[1, 2, 3], [2, 1, 3], [3, 2, 1]][(i + b.id.length) % 3];                       // feste Reihenfolge, die richtige Antwort steht nicht immer oben
        return '<div class="br-frage"><p>' + self.zeileHtml(q[0]) + "</p>" + a.map(function (k) { return '<div class="br-antwort"><span class="br-kasten"></span><span>' + self.zeileHtml(q[k]) + "</span></div>"; }).join("") + "</div>"; }).join("") + '</div><div class="bs-nr">15</div></div>';
      else h = '<div class="bs bs-raetsel"><h3>Leserätsel</h3><div class="br-punkte"></div><p class="br-gross"></p><div class="br-knoepfe"></div><div class="br-hilfe"></div></div>';
    } else if (nr === this.SEITEN) {
      h = '<div class="bs bs-rueck" style="--f:' + b.farbe + ";--f2:" + b.farbe2 + '"><h3>' + this.zeileHtml(b.malen) + '</h3><div class="bk-rahmen"></div><p>Gelesen? Mal einen Stern an!</p><div class="bk-sterne">' + [1, 2, 3, 4, 5].map(function () { return self.svg(FIGUREN.stern(60, 63, 52, 22, 5, "#fff", FIGUREN.rand("#c9a24a", 5)), "0 0 120 120"); }).join("") + "</div></div>";
    }
    return h;
  },
  // Titelzeile mit antippbaren Wörtern; die Silben stehen im Text der Geschichte nicht, deshalb aus der Liste
  TITELSILBEN: { Mampfi: "Mamp-fi", Drache: "Dra-che", Schule: "Schu-le", Schwimmbad: "Schwimm-bad" },
  titelZeile: function (b, z) { var self = this; return z.split(" ").map(function (w) { return self.wortHtml(self.zerlege(self.TITELSILBEN[w] || w)[0]); }).join(" "); },
  sicher: function (t) { return String(t).replace(/[&<>"]/g, function (z) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[z]; }); },

  // ---------- Bücherregal ----------
  // begruessen: nur, wer von der Übersicht kommt, wird angesprochen
  regal: function (begruessen) {
    var self = this, st = this.stand(), box = this.el("rgBuecher"), m = this.el("rgMampfi");
    TOENE.tipp(); this.liest = false; document.body.classList.remove("im-buch"); LERNEN.zeige("regal"); this.merkeOrt();
    this.bogenZeigen(""); document.title = "Lernen";
    if (!m.querySelector("svg")) { MAMPFI.einsetzen(m); m.onclick = function () { MAMPFI.kitzeln(m); }; }
    MAMPFI.ruhe(m, null);
    box.innerHTML = "";
    BUECHER.forEach(function (b) {
      var k = document.createElement("button"), s = st[b.id] || { n: 0, s: 1 }, mitten = s.s > 1 && s.s < self.SEITEN;
      k.className = "rg-buch"; k.setAttribute("data-buch", b.id); k.setAttribute("aria-label", b.sagTitel);
      k.innerHTML = '<span class="blatt">' + self.seite(b, 1, "regal") + "</span>" + '<span class="rg-info">' + (mitten ? "🔖 Seite " + s.s : s.n ? "⭐ " + s.n : "neu") + "</span>";
      k.onclick = function () { self.oeffne(b.id, mitten ? s.s : 1); };
      box.appendChild(k);
    });
    MAMPFI.blase(m, "Lies mir was vor!", 3200);
    if (begruessen) STIMME.sag("Such dir ein Buch aus und lies mir vor!", "de");
  },

  // Zurück-Geste des Handys: führt aus dem Buch ins Regal und aus dem Regal zur Übersicht, nicht gleich aus der Lernecke hinaus
  // (beim Blättern wischt ein Kind leicht vom Rand herein). Dafür liegt ein eigener Eintrag im Verlauf, solange die Bücher offen sind.
  merkeOrt: function () { if (this.tief) return; try { history.pushState({ buecher: 1 }, ""); this.tief = true; } catch (e) {} },
  zurueckGeste: function () {
    var offen = document.querySelector(".schirm:not(.weg)").id;
    if (!this.tief) return;
    this.tief = false;
    if (offen === "buch" || offen === "druckwahl") { this.halt(); this.regal(); } else if (offen === "hub") history.back(); else LERNEN.heim();
  },

  // ---------- Lesen ----------
  oeffne: function (id, nr) {
    this.b = this.buch(id); if (!this.b) return;
    this.frage = 0; this.zurueckZumRaetsel = false;
    document.body.classList.add("im-buch"); LERNEN.zeige("buch");
    this.el("buch").classList.toggle("silben", this.wahl().silben); this.el("buSilben").classList.toggle("an", this.wahl().silben);
    this.el("buBlatt").innerHTML = ""; this.nr = 0; this.zu(nr || 1);
  },
  // Zu einer Seite blättern: vor = Blatt klappt nach links weg, zurück = es kommt von links wieder
  zu: function (nr) {
    if (nr < 1 || nr > this.RAETSEL || nr === this.nr) return;
    var blatt = this.el("buBlatt"), alt = blatt.lastElementChild, vor = nr > this.nr, erst = this.nr === 0, neu, box = document.createElement("div");
    this.halt(); this.nr = nr;
    box.innerHTML = this.seite(this.b, nr); neu = box.firstChild;
    while (blatt.children.length > 1) blatt.removeChild(blatt.firstElementChild);
    if (erst || !alt) blatt.appendChild(neu);
    else if (vor) { blatt.insertBefore(neu, alt); alt.classList.add("weg-klappen"); this.nachher(alt, function () { if (alt.parentNode) alt.parentNode.removeChild(alt); }); }
    else { blatt.appendChild(neu); neu.classList.add("her-klappen"); this.nachher(neu, function () { neu.classList.remove("her-klappen"); if (alt.parentNode) alt.parentNode.removeChild(alt); }); }
    this.blatt = neu;
    var bild = neu.querySelector(".bild");
    if (bild && !this.wahl().getippt && nr >= this.ERSTE) bild.classList.add("tippen");
    this.el("buFort").style.width = (100 * (nr - 1) / (this.RAETSEL - 1)).toFixed(1) + "%";
    this.el("buZurueck").style.visibility = nr === 1 ? "hidden" : "visible"; this.el("buVor").style.visibility = nr === this.RAETSEL ? "hidden" : "visible";
    this.el("buRaetsel").classList.toggle("weg", !this.zurueckZumRaetsel || nr === this.RAETSEL);
    if (!this.zurueckZumRaetsel) this.merke(this.b.id, { s: nr });
    if (nr === this.RAETSEL) { this.zurueckZumRaetsel = false; this.raetsel(); }
    if (!erst) TOENE.ton(300, 0.12, "triangle", 0.03, 700);
  },
  nachher: function (e, fn) { var weg = false, f = function () { if (!weg) { weg = true; fn(); } }; e.addEventListener("animationend", function (x) { if (x.target === e) f(); }); setTimeout(f, 700); },
  blaettere: function (um) { if (Date.now() - this.geblaettert < this.PAUSE) return; this.geblaettert = Date.now(); this.zu(this.nr + um); },
  vor: function () { this.blaettere(1); }, zurueck: function () { this.blaettere(-1); },
  halt: function () {
    LERNEN.gen++; STIMME.still(); this.liest = false; this.el("buHoeren").classList.remove("an"); this.el("buLupe").classList.add("weg");
    Array.prototype.forEach.call(document.querySelectorAll("#buch .w.an, #buch .w.satz, #buch .w.jetzt"), function (w) { w.classList.remove("an", "satz", "jetzt"); });
  },
  // Ein Wort antippen: hören und groß in Silben sehen
  tippWort: function (w) {
    var self = this, sag = w.getAttribute("data-sag"), ton = w.getAttribute("data-ton");
    this.halt(); w.classList.add("an"); this.lupe(w);
    if (!sag) { this.klang(ton); LERNEN.spaeter(function () { w.classList.remove("an"); }, 1500); return; }
    LERNEN.nachAnsage(STIMME.sag(sag, "de"), function () { if (ton) self.klang(ton); w.classList.remove("an"); }, 120);
  },
  lupe: function (w) {
    var l = this.el("buLupe"), box = this.el("buBuehne").getBoundingClientRect(), r = w.getBoundingClientRect(), x, self = this;
    l.innerHTML = Array.prototype.map.call(w.querySelectorAll("i"), function (s) { return "<span>" + self.sicher(s.textContent) + "</span>"; }).join("");
    l.classList.remove("weg");
    x = Math.max(l.offsetWidth / 2 + 6, Math.min(box.width - l.offsetWidth / 2 - 6, r.left + r.width / 2 - box.left));
    l.style.left = x + "px"; l.style.top = Math.max(4, r.top - box.top - l.offsetHeight - 10) + "px";
    LERNEN.spaeter(function () { l.classList.add("weg"); }, 3000);
  },
  tippBild: function (bild) {
    bild.classList.remove("los", "tippen"); void bild.offsetWidth; bild.classList.add("los");
    this.klang(bild.getAttribute("data-ton"));
    clearTimeout(bild._t); bild._t = setTimeout(function () { bild.classList.remove("los"); }, 2000);
    if (this.nr >= this.ERSTE && !this.wahl().getippt) this.setzeWahl("getippt", true);
  },
  // Vorlesen: Satz für Satz; wo das Gerät es meldet, wird das gerade gesprochene Wort hervorgehoben
  vorlesen: function () {
    if (this.liest) { this.halt(); return; }
    this.halt(); this.liest = true; this.el("buHoeren").classList.add("an");
    var self = this, gen = LERNEN.gen, saetze = [[]], i = 0;
    Array.prototype.forEach.call(this.blatt.querySelectorAll(".w"), function (w) {
      saetze[saetze.length - 1].push(w);
      var letztes = w.parentNode.querySelectorAll(".w"); letztes = letztes[letztes.length - 1] === w && !w.closest(".bs-text, .bt-schild");
      if (/[.!?:…]/.test(w.getAttribute("data-nach")) || letztes || (w.nextElementSibling && w.nextElementSibling.className === "wz")) saetze.push([]);
    });
    saetze = saetze.filter(function (s) { return s.length; });
    (function weiter() {
      if (gen !== LERNEN.gen) return;
      if (i) saetze[i - 1].forEach(function (w) { w.classList.remove("satz", "jetzt"); });
      if (i >= saetze.length) { self.halt(); return; }
      var s = saetze[i++], text = "", ab = [], ton = "";
      s.forEach(function (w) { w.classList.add("satz"); var sag = w.getAttribute("data-sag"); if (w.getAttribute("data-ton")) ton = w.getAttribute("data-ton"); if (!sag) return; if (text) text += " "; ab.push([text.length, w]); text += sag + w.getAttribute("data-nach").replace(/[“‘]/g, ""); });
      if (!text) { self.klang(ton); setTimeout(weiter, 1100); return; }
      STIMME.sag(text, "de", function (stelle) { if (gen !== LERNEN.gen) return; ab.forEach(function (a, k) { a[1].classList.toggle("jetzt", a[0] <= stelle && (k === ab.length - 1 || ab[k + 1][0] > stelle)); }); })
        .then(function () { if (gen !== LERNEN.gen) return; if (ton) self.klang(ton); setTimeout(weiter, ton ? 750 : 240); });
    })();
  },
  silben: function () { var an = !this.wahl().silben; this.setzeWahl("silben", an); this.el("buch").classList.toggle("silben", an); this.el("buSilben").classList.toggle("an", an); TOENE.tipp(); },

  // ---------- Leserätsel: drei Fragen, dann gibt es einen Stern. Wer es nicht weiß, schaut im Buch nach ----------
  raetsel: function () {
    var self = this, q = this.b.raetsel[this.frage], s = this.blatt, knoepfe = s.querySelector(".br-knoepfe"), hilfe = s.querySelector(".br-hilfe"), p = "";
    for (var i = 0; i < this.b.raetsel.length; i++) p += '<span class="' + (i < this.frage ? "voll" : "") + '"></span>';
    s.querySelector(".br-punkte").innerHTML = p; s.querySelector(".br-gross").innerHTML = this.zeileHtml(q[0]); knoepfe.innerHTML = ""; hilfe.innerHTML = "";
    this.fertig = false;
    LERNEN.mische([1, 2, 3]).forEach(function (k) {
      var b = document.createElement("div");
      b.className = "br-wahl"; b.setAttribute("data-k", k);
      b.innerHTML = '<button class="br-tipp">' + self.zeileHtml(q[k]) + '</button><button class="br-ohr" aria-label="Antwort hören">🔊</button>';
      b.querySelector(".br-tipp").onclick = function () { self.antwort(b, k === 1, q[4]); };
      b.querySelector(".br-ohr").onclick = function () { self.halt(); STIMME.sag(self.ohneStriche(q[k]), "de"); };
      knoepfe.appendChild(b);
    });
  },
  antwort: function (b, richtig, seite) {
    var self = this, hilfe = this.blatt.querySelector(".br-hilfe"), knopf;
    if (this.fertig || b.classList.contains("falsch")) return;
    this.halt();
    if (!richtig) {
      b.classList.add("falsch"); TOENE.falsch();
      hilfe.innerHTML = ""; knopf = document.createElement("button"); knopf.className = "br-nach"; knopf.textContent = "📖 Schau auf Seite " + (seite + this.ERSTE - 1) + " nach!";
      knopf.onclick = function () { TOENE.tipp(); self.zurueckZumRaetsel = true; self.zu(seite + self.ERSTE - 1); };
      hilfe.appendChild(knopf);
      return;
    }
    this.fertig = true; b.classList.add("richtig"); hilfe.innerHTML = ""; TOENE.richtig(); LERNEN.konfetti(16, b);
    this.frage++;
    LERNEN.nachAnsage(STIMME.sag(LERNEN.zufall(WOERTER.de.saetze.lob), "de"), function () { if (self.frage < self.b.raetsel.length) self.raetsel(); else self.geschafft(); }, 350);
  },
  geschafft: function () {
    var st = this.stand()[this.b.id] || { n: 0 }, self = this;
    this.merke(this.b.id, { n: (st.n || 0) + 1, s: 1 });
    document.body.classList.remove("im-buch");
    LERNEN.belohnung("lesen", function () { self.regal(); });
  },

  // ---------- Drucken ----------
  // art: "einzeln" = vier Seiten je A4-Blatt, der Reihe nach, einseitig; "heft" = beidseitig, quer durchschneiden, falten, klammern
  // Heft: 16 Seiten auf vier Streifen (A5 quer), je zwei Streifen auf einem Blatt; Vorder- und Rückseite, lange Kante
  HEFT: [[[16, 1], [14, 3]], [[2, 15], [4, 13]], [[12, 5], [10, 7]], [[6, 11], [8, 9]]],
  bogen: function (art) {
    if (art === "heft") return this.HEFT.map(function (s) { return s[0].concat(s[1]); });
    var l = [], i; for (i = 1; i <= this.SEITEN; i += 4) l.push([i, i + 1, i + 2, i + 3]); return l;
  },
  druckHtml: function (ids, art, silben) {
    var self = this;
    return '<div class="druck ' + art + (silben ? " silben" : "") + '">' + ids.map(function (id) {
      var b = self.buch(id);
      return self.bogen(art).map(function (vier) { return '<div class="a4">' + vier.map(function (nr) { return '<div class="blatt" data-nr="' + nr + '">' + self.seite(b, nr, true) + "</div>"; }).join("") + '<i class="schnitt quer"></i><i class="schnitt laengs"></i></div>'; }).join("");
    }).join("") + "</div>";
  },
  // legt den Bogen bereit; solange er da ist (Klasse druckt), druckt der Browser nur ihn. Am Bildschirm bleibt er unsichtbar
  bogenZeigen: function (html) { this.el("druck").innerHTML = html; document.body.classList.toggle("druckt", !!html); },
  druckwahl: function () {
    var self = this, box = this.el("drBuecher");
    TOENE.tipp(); LERNEN.zeige("druckwahl"); this.bogenZeigen(""); document.title = "Mampfis Bücher";     // so heißt dann auch die PDF-Datei
    if (!box.children.length) BUECHER.forEach(function (b) { var l = document.createElement("label"); l.className = "ein-zeile"; l.innerHTML = '<input type="checkbox" checked value="' + b.id + '"><span>' + b.sagTitel + "</span>"; box.appendChild(l); });
    var rechne = function () {
      var n = box.querySelectorAll("input:checked").length, heft = document.querySelector("#druckwahl [name=drArt]:checked").value === "heft", blaetter = n * (heft ? 2 : 4);
      self.el("drZahl").textContent = n ? blaetter + " Blatt A4" + (heft ? ", beidseitig" : "") : "Kein Buch gewählt.";
      self.el("drLos").disabled = !n; self.el("drHeft").classList.toggle("weg", !heft); self.el("drEinzeln").classList.toggle("weg", heft);
    };
    Array.prototype.forEach.call(document.querySelectorAll("#druckwahl input"), function (i) { i.onchange = rechne; });
    rechne();
  },
  drucken: function () {
    var ids = Array.prototype.map.call(document.querySelectorAll("#drBuecher input:checked"), function (i) { return i.value; });
    if (!ids.length) return;
    this.bogenZeigen(this.druckHtml(ids, document.querySelector("#druckwahl [name=drArt]:checked").value, this.el("drSilben").checked));
    var los = function () { window.print(); };                                    // der Bogen bleibt stehen, bis man die Seite verlässt: Am Handy druckt das System erst nach print()
    if (document.fonts && document.fonts.load) Promise.all([document.fonts.load("20px Andika"), document.fonts.load("700 20px Andika")]).then(los, los); else los();
  },

  init: function () {
    var self = this, buehne = this.el("buBuehne"), pf = function (id, fn) { self.el(id).onclick = fn; };
    pf("kBuecher", function () { self.regal(true); });
    pf("rgDrucken", function () { self.druckwahl(); }); pf("drZurueck", function () { self.regal(); }); pf("drLos", function () { self.drucken(); });
    pf("buRegal", function () { self.halt(); self.regal(); }); pf("buHoeren", function () { self.vorlesen(); }); pf("buSilben", function () { self.silben(); });
    pf("buVor", function () { self.vor(); }); pf("buZurueck", function () { self.zurueck(); }); pf("buRaetsel", function () { TOENE.tipp(); self.zu(self.RAETSEL); });
    window.addEventListener("popstate", function () { self.zurueckGeste(); });
    // Drucken über das Menü des Browsers (Strg+P) bei offenem Buch: dieses Buch, vier Seiten je Blatt
    window.addEventListener("beforeprint", function () { if (document.body.classList.contains("im-buch")) self.bogenZeigen(self.druckHtml([self.b.id], "einzeln", self.wahl().silben)); });
    // Antippen und Wischen auf der Buchseite
    buehne.addEventListener("click", function (e) {
      if (Date.now() < self.sperre) return;
      var w = e.target.closest(".w"), bild = e.target.closest(".bild, .bw-bild");
      if (e.target.closest("button")) return;                                     // Antworten im Rätsel sind Knöpfe, keine Wörter zum Hören
      if (w) self.tippWort(w); else if (bild && bild.classList.contains("bw-bild")) self.tippWort(bild.parentNode.querySelector(".w")); else if (bild) self.tippBild(bild);
    });
    buehne.addEventListener("pointerdown", function (e) { self.wischen = [e.clientX, e.clientY]; });
    window.addEventListener("pointerup", function (e) {
      var a = self.wischen; self.wischen = null;
      if (!a || !document.body.classList.contains("im-buch")) return;
      var dx = e.clientX - a[0], dy = e.clientY - a[1];
      if (Math.abs(dx) > 45 && Math.abs(dx) > 1.6 * Math.abs(dy)) { self.sperre = Date.now() + 350; if (dx < 0) self.vor(); else self.zurueck(); }
    });
    window.addEventListener("pointercancel", function () { self.wischen = null; });
    document.addEventListener("keydown", function (e) {
      if (!document.body.classList.contains("im-buch")) return;
      if (e.key === "ArrowRight" || e.key === "PageDown") self.vor(); else if (e.key === "ArrowLeft" || e.key === "PageUp") self.zurueck(); else if (e.key === "Escape") { self.halt(); self.regal(); }
    });
  }
};
