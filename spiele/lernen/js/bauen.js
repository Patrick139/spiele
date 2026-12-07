// bauen.js — Woerter bauen, Deutsch und Englisch. Vier Aufgabenarten; je Runde drei Mal "bauen" und zwei andere, die erste ist immer "bauen":
//   bauen   Bild sehen, Wort hoeren, Buchstaben-Kaertchen in der richtigen Reihenfolge antippen.
//   silben  dasselbe mit Silben-Kaertchen (Ba-na-ne); nur Deutsch, ab Stufe 2. So gehen auch lange Woerter.
//   luecke  Mampfi hat Buchstaben weggeknabbert: Das Wort steht da, ein Buchstabe fehlt (ab Stufe 4 zwei). Ab Stufe 2.
//           Zur Wahl stehen die fehlenden und aehnliche Buchstaben (a/e, b/p, d/t, m/n ...).
//   lesen   Das Wort steht da und wird NICHT vorgelesen; das passende Bild antippen. Ab Stufe 3 fangen die anderen Bilder
//           moeglichst mit demselben Buchstaben an (Hund, Haus, Hase), damit das ganze Wort gelesen werden muss.
// Stufen 1-5: Woerter nach Schwierigkeit (Laenge plus Stolpersteine wie sch, ie, Doppelbuchstaben, Dehnungs-h; englisch sh, ee, stummes e),
// ab Stufe 3 kommen falsche Kaertchen dazu (1, 2, 3). Stufe 6: ganze Tastatur. Stufenwechsel ueber LERNEN.fortschritt.
// Stand je Sprache: lernen_bauen_de / _en. Kein Modul; globales Objekt BAUEN.

var BAUEN = {
  // [Bild, Deutsch, Englisch, Art] — Art: e = Essen (Mampfi frisst es), t = Tier, d = Ding. null = in dieser Sprache nicht dabei.
  // Deutsche Woerter ohne ß und ohne grossen Umlaut am Anfang (die Schrift in schrift.js hat sie nicht); tests/pruefe.mjs prueft das.
  KONZEPTE: [
    ["🐱", "Katze", "cat", "t"], ["🐶", "Hund", "dog", "t"], ["🐭", "Maus", "mouse", "t"], ["🐷", "Schwein", "pig", "t"], ["🐮", "Kuh", "cow", "t"],
    ["🐻", "Bär", "bear", "t"], ["🦊", "Fuchs", "fox", "t"], ["🐸", "Frosch", "frog", "t"], ["🐟", "Fisch", "fish", "t"], ["🦆", "Ente", "duck", "t"],
    ["🐝", "Biene", "bee", "t"], ["🐰", "Hase", "rabbit", "t"], ["🦁", "Löwe", "lion", "t"], ["🐯", "Tiger", "tiger", "t"], ["🦓", "Zebra", "zebra", "t"],
    ["🐒", "Affe", "monkey", "t"], ["🐍", "Schlange", "snake", "t"], ["🐑", "Schaf", "sheep", "t"], ["🐴", "Pferd", "horse", "t"], ["🦉", "Eule", "owl", "t"],
    ["🐳", "Wal", "whale", "t"], ["🐺", "Wolf", "wolf", "t"], ["🐧", "Pinguin", "penguin", "t"], ["🦒", "Giraffe", "giraffe", "t"], ["🐔", "Huhn", "hen", "t"],
    ["🐬", "Delfin", "dolphin", "t"], ["🦀", "Krabbe", "crab", "t"], ["🐘", "Elefant", "elephant", "t"], ["🦄", "Einhorn", "unicorn", "t"], ["🐉", "Drache", "dragon", "t"],
    ["🏠", "Haus", "house", "d"], ["🚗", "Auto", "car", "d"], ["🚌", "Bus", "bus", "d"], ["🚂", "Zug", "train", "d"], ["🚲", "Rad", "bike", "d"],
    ["⛵", "Boot", "boat", "d"], ["🚀", "Rakete", "rocket", "d"], ["⚽", "Ball", "ball", "d"], ["🎩", "Hut", "hat", "d"], ["👟", "Schuh", "shoe", "d"],
    ["🧦", "Socke", "sock", "d"], ["🛏️", "Bett", "bed", "d"], ["📖", "Buch", "book", "d"], ["☕", "Tasse", "cup", "d"], ["🌙", "Mond", "moon", "d"],
    ["⭐", "Stern", "star", "d"], ["☀️", "Sonne", "sun", "d"], ["🌳", "Baum", "tree", "d"], ["🌸", "Blume", "flower", "d"], ["👃", "Nase", "nose", "d"],
    ["👂", "Ohr", "ear", "d"], ["✋", "Hand", "hand", "d"], ["🦷", "Zahn", "tooth", "d"], ["❤️", "Herz", "heart", "d"], ["🔑", "Schlüssel", "key", "d"],
    ["⏰", "Uhr", "clock", "d"], ["🎁", "Geschenk", "gift", "d"], ["🔥", "Feuer", "fire", "d"], ["🌈", "Regenbogen", "rainbow", "d"], ["☂️", "Schirm", "umbrella", "d"],
    ["👑", "Krone", "crown", "d"], ["🎈", "Ballon", "balloon", "d"], ["🧸", "Teddy", "teddy", "d"], ["🏰", "Burg", "castle", "d"], ["🪑", "Stuhl", "chair", "d"],
    ["🚪", "Tür", "door", "d"], ["🍄", "Pilz", "mushroom", "d"],
    ["🍎", "Apfel", "apple", "e"], ["🍌", "Banane", "banana", "e"], ["🍓", "Erdbeere", "strawberry", "e"], ["🍕", "Pizza", "pizza", "e"], ["🍦", "Eis", null, "e"],
    ["🥚", "Ei", "egg", "e"], ["🧀", "Käse", "cheese", "e"], ["🍞", "Brot", "bread", "e"], ["🥛", "Milch", "milk", "e"], ["🍪", "Keks", "cookie", "e"],
    ["🎂", "Kuchen", "cake", "e"], ["🍅", "Tomate", "tomato", "e"], ["🥕", "Karotte", "carrot", "e"], ["🍋", "Zitrone", "lemon", "e"], ["🍇", "Trauben", "grapes", "e"],
    ["🧁", "Muffin", "muffin", "e"], ["🍯", "Honig", "honey", "e"], ["🍉", "Melone", "melon", "e"], ["🍩", "Donut", "donut", "e"],
    ["🤖", "Roboter", "robot", "d"], ["🦕", "Dino", "dino", "t"], ["👻", "Geist", "ghost", "d"], ["🦈", "Hai", "shark", "t"], ["🐊", "Krokodil", "crocodile", "t"],
    ["🕷️", "Spinne", "spider", "t"], ["🦔", "Igel", "hedgehog", "t"], ["🐌", "Schnecke", "snail", "t"], ["🎹", "Klavier", "piano", "d"], ["🎸", "Gitarre", "guitar", "d"],
    ["🥁", "Trommel", "drum", "d"], ["🚜", "Traktor", "tractor", "d"], ["🌋", "Vulkan", "volcano", "d"], ["🪐", "Planet", "planet", "d"], ["🧲", "Magnet", "magnet", "d"],
    ["⚓", "Anker", "anchor", "d"], ["🥨", "Brezel", "pretzel", "e"], ["🍝", "Nudeln", "pasta", "e"]
  ],
  // Silbentrennung der deutschen Woerter mit mehr als einer Silbe (Trennstrich = Silbengrenze). Einsilbige stehen nicht drin.
  SILBEN: ["Kat-ze", "En-te", "Bie-ne", "Ha-se", "Lö-we", "Ti-ger", "Ze-bra", "Af-fe", "Schlan-ge", "Eu-le", "Pin-gu-in", "Gi-raf-fe", "Del-fin", "Krab-be",
    "E-le-fant", "Ein-horn", "Dra-che", "Au-to", "Ra-ke-te", "So-cke", "Tas-se", "Son-ne", "Blu-me", "Na-se", "Schlüs-sel", "Ge-schenk", "Feu-er", "Re-gen-bo-gen",
    "Kro-ne", "Bal-lon", "Ted-dy", "Ap-fel", "Ba-na-ne", "Erd-bee-re", "Piz-za", "Kä-se", "Ku-chen", "To-ma-te", "Ka-rot-te", "Zi-tro-ne", "Trau-ben", "Muf-fin",
    "Ho-nig", "Me-lo-ne", "Do-nut", "Ro-bo-ter", "Di-no", "Kro-ko-dil", "Spin-ne", "I-gel", "Schne-cke", "Kla-vier", "Gi-tar-re", "Trom-mel", "Trak-tor", "Vul-kan",
    "Pla-net", "Mag-net", "An-ker", "Bre-zel", "Nu-deln"],
  STOLPER: {
    de: ["sch", "ch", "ck", "ie", "ei", "eu", "äu", "au", "pf", "tz", "ng", "qu", "ä", "ö", "ü", "ah", "eh", "ih", "oh", "uh"],
    en: ["sh", "ch", "th", "ck", "ee", "oo", "ea", "ai", "ay", "ow", "ou", "ir", "er", "ar", "or", "wh", "igh", "oe", "ey"]
  },
  // Buchstaben, die Kinder leicht verwechseln (fuer die falschen Kaertchen bei den Luecken)
  AEHNLICH: { a: "eoä", e: "aiä", i: "eü", o: "uaö", u: "oü", "ä": "ea", "ö": "oü", "ü": "ui", b: "pd", p: "bd", d: "tb", t: "dk", g: "kc", k: "gt", c: "kz",
    m: "n", n: "m", f: "wv", w: "fv", v: "fw", s: "z", z: "s", l: "r", r: "l", h: "k", j: "g", q: "k", x: "k", y: "i" },
  STUFEN: ["die leichtesten Wörter", "leichte Wörter; dazu Silben und Lücken", "mittlere Wörter, 1 falsches Kärtchen", "schwerere Wörter, 2 falsche Kärtchen, 2 Lücken",
    "schwere Wörter (sch, ie, Doppelbuchstaben), 3 falsche Kärtchen", "ganze Tastatur"],
  RUNDE: 5, MAX: 6, nr: 0, gut: 0, a: null, art: "bauen", soll: [], offen: [], pos: 0, fehler: 0, erster: true, frei: false, zuletzt: [], stufenCache: {}, plan: [], silbenCache: null,

  schluessel: function () { return "bauen_" + LERNEN.sprache; },
  stand: function () { return LERNEN.lies(this.schluessel(), { stufe: 2 }); },
  schwierigkeit: function (w, spr) {
    var s = w.toLowerCase(), n = s.length, extra = 0;
    this.STOLPER[spr].forEach(function (m) { var i = s.indexOf(m); while (i >= 0) { extra++; i = s.indexOf(m, i + m.length); } });
    for (var i = 1; i < n; i++) if (s[i] === s[i - 1]) extra++;                       // Doppelbuchstaben
    if (spr === "en" && /[^aeiou]e$/.test(s) && n > 3) extra++;                         // stummes e (cake, snake)
    return n + 1.5 * extra;
  },
  // Woerter der Sprache in 5 gleich grosse Gruppen nach Schwierigkeit
  stufen: function (spr) {
    if (this.stufenCache[spr]) return this.stufenCache[spr];
    var self = this, idx = spr === "en" ? 2 : 1;
    var l = this.KONZEPTE.filter(function (k) { return k[idx]; }).map(function (k) { return { bild: k[0], wort: k[idx], de: k[1], en: k[2], art: k[3], s: self.schwierigkeit(k[idx], spr) }; });
    l.sort(function (x, y) { return x.s - y.s; });
    var g = [[], [], [], [], []];
    l.forEach(function (k, i) { g[Math.min(4, Math.floor(i * 5 / l.length))].push(k); });
    return (this.stufenCache[spr] = g);
  },
  // Silben eines deutschen Worts als Liste, oder null (einsilbig, oder andere Sprache)
  silben: function (wort) {
    if (!this.silbenCache) { var c = this.silbenCache = {}; this.SILBEN.forEach(function (s) { c[s.replace(/-/g, "")] = s.split("-"); }); }
    return LERNEN.sprache === "de" ? this.silbenCache[wort] || null : null;
  },
  // Aufgabenarten einer Runde: drei Mal bauen und zwei andere; die erste ist bauen
  planen: function (stufe, spr) {
    var andere = stufe <= 1 ? ["lesen"] : ["lesen", "luecke"];
    if (spr === "de" && stufe >= 2) andere.push("silben");
    andere = LERNEN.mische(andere).slice(0, 2);
    var rest = ["bauen", "bauen"].concat(andere);
    while (rest.length < this.RUNDE - 1) rest.push("bauen");
    return ["bauen"].concat(LERNEN.mische(rest));
  },

  start: function () {
    this.nr = 0; this.gut = 0;
    this.plan = this.planen(Math.min(this.MAX, Math.max(1, this.stand().stufe)), LERNEN.sprache);
    LERNEN.zeige("bauen"); LERNEN.punkte(0);
    var m = LERNEN.el("baMampfi");
    if (!m.querySelector("svg")) { MAMPFI.einsetzen(m); m.onclick = function () { MAMPFI.kitzeln(m); }; }
    LERNEN.el("baBild").onclick = function () {
      TOENE.tipp(); if (!BAUEN.a) return;
      if (BAUEN.art === "lesen" && BAUEN.frei) MAMPFI.sagt(m, "lesen", "denkt", 1400); else LERNEN.sagNur(BAUEN.a.wort);
    };
    this.neu();
  },
  // Wort fuer die Aufgabe: meist aus der Gruppe der Stufe, manchmal aus einer leichteren; nicht eines der letzten zehn
  waehleWort: function (art, stufe, g) {
    var self = this, gruppe = stufe >= 6 ? g[2].concat(g[3], g[4]) : (Math.random() < 0.7 || stufe === 1 ? g[stufe - 1] : g[Math.floor(Math.random() * (stufe - 1))]);
    if (art === "silben") {                                         // Silben machen lange Woerter leichter: auch aus den schwereren Gruppen
      gruppe = [].concat.apply([], g.slice(Math.max(0, Math.min(4, stufe - 1) - 1))).filter(function (k) { return self.silben(k.wort); });
    }
    if (art === "luecke") gruppe = gruppe.filter(function (k) { return k.wort.length >= 3; });
    if (!gruppe.length) gruppe = g[Math.min(4, stufe - 1)];
    var kand = gruppe.filter(function (k) { return self.zuletzt.indexOf(k.wort) < 0; });
    if (!kand.length) kand = gruppe;
    var k = LERNEN.zufall(kand);
    this.zuletzt.push(k.wort); if (this.zuletzt.length > 10) this.zuletzt.shift();
    return k;
  },
  neu: function () {
    var spr = LERNEN.sprache, W = LERNEN.W(), stufe = Math.min(this.MAX, Math.max(1, this.stand().stufe)), g = this.stufen(spr), self = this;
    var art = this.plan[this.nr] || "bauen";
    if ((art === "silben" && (spr !== "de" || stufe < 2)) || (art === "luecke" && stufe < 2)) art = "bauen";
    LERNEN.zeigeStufe(stufe);
    var k = this.waehleWort(art, stufe, g), m = LERNEN.el("baMampfi");
    this.a = k; this.art = art; this.pos = 0; this.fehler = 0; this.erster = true; this.frei = true; this.tastatur = art === "bauen" && stufe >= 6;

    var bild = LERNEN.el("baBild");
    bild.textContent = art === "lesen" ? "❓" : k.bild;
    bild.classList.remove("weg-geflogen");
    LERNEN.el("baUebers").innerHTML = "&nbsp;";
    var felder = LERNEN.el("baFelder"), box = LERNEN.el("baKarten");
    felder.innerHTML = ""; box.innerHTML = "";
    felder.className = "felder" + (art === "silben" ? " silben" : art === "lesen" ? " lesewort" : "");
    box.className = this.tastatur ? "karten-box tastatur" : "karten-box";

    if (art === "lesen") { this.zeigeLesen(k, stufe, g); return; }

    // Was in die Felder gehoert (soll) und welche Felder noch leer sind (offen)
    this.soll = art === "silben" ? this.silben(k.wort) : k.wort.split("");
    this.offen = this.soll.map(function (x, i) { return i; });
    if (art === "luecke") this.offen = this.luecken(k.wort, stufe);
    felder.style.setProperty("--n", this.soll.length);
    this.soll.forEach(function (teil, i) {
      var f = document.createElement("div"); f.className = "feld";
      if (art === "silben") f.style.width = (16 + 23 * teil.length) + "px";
      if (self.offen.indexOf(i) < 0) { f.innerHTML = SCHRIFT.svgEins(teil); f.classList.add("fest"); }
      felder.appendChild(f);
    });

    // Kaertchen oder Tastatur
    var zeichen, versuch = 0, falsch = stufe >= 3 ? Math.min(3, stufe - 2) : 0;
    if (this.tastatur) zeichen = ("abcdefghijklmnopqrstuvwxyz" + (spr === "de" ? "äöü" : "")).split("");
    else if (art === "silben") zeichen = this.soll.concat(this.falscheSilben(k.wort, Math.min(2, falsch)));
    else if (art === "luecke") zeichen = this.lueckenKarten(k.wort, stufe);
    else {
      var pool = LERNEN.mische("abcdefghiklmnoprstuwz".split("").filter(function (b) { return k.wort.toLowerCase().indexOf(b) < 0; }));
      zeichen = this.soll.concat(pool.slice(0, falsch));
    }
    if (!this.tastatur) do { LERNEN.mische(zeichen); } while (zeichen.join("") === this.soll.join("") && ++versuch < 10);
    zeichen.forEach(function (b) { box.appendChild(self.karte(b)); });

    if (art === "luecke") {
      var n = this.offen.length;
      LERNEN.el("baText").textContent = W.saetze.bauenLuecke(n);
      MAMPFI.ruhe(m, null); MAMPFI.sagt(m, "knabber", "kaut", 1300); TOENE.mampf();
      LERNEN.sag(W.saetze.bauenLuecke(n) + " " + W.saetze.bauenLueckeFrage(k.wort, n));
    } else if (art === "silben") {
      LERNEN.el("baText").textContent = W.saetze.bauenSilben(k.bild);
      MAMPFI.ruhe(m, k.art === "e" ? "offen" : null);
      LERNEN.sag(W.saetze.bauenSilben(k.wort));
    } else {
      LERNEN.el("baText").textContent = W.saetze.bauen(k.art, k.bild);
      MAMPFI.ruhe(m, k.art === "e" ? "offen" : null);
      LERNEN.sag(W.saetze.bauen(k.art, k.wort));
    }
  },
  // Welche Buchstaben fehlen: einer, ab Stufe 4 zwei; bis Stufe 2 nie der erste
  luecken: function (wort, stufe) {
    var n = wort.length, anzahl = stufe >= 4 && n >= 4 ? 2 : 1, idx = [];
    for (var i = stufe <= 2 ? 1 : 0; i < n; i++) idx.push(i);
    return LERNEN.mische(idx).slice(0, anzahl).sort(function (p, q) { return p - q; });
  },
  lueckenKarten: function (wort, stufe) {
    var self = this, karten = this.offen.map(function (i) { return wort[i]; }), ziel = stufe >= 4 ? 5 : stufe >= 3 ? 4 : 3;
    var dazu = function (b) { if (b && karten.indexOf(b) < 0 && karten.length < ziel) karten.push(b); };
    this.offen.forEach(function (i) {
      var z = wort[i], gross = z !== z.toLowerCase();
      LERNEN.mische((self.AEHNLICH[z.toLowerCase()] || "").split("")).forEach(function (b) {
        if (LERNEN.sprache !== "de" && "äöü".indexOf(b) >= 0) return;
        if (gross && "äöü".indexOf(b) >= 0) return;                 // grosse Umlaute hat die Schrift nicht
        dazu(gross ? b.toUpperCase() : b);
      });
    });
    var gross0 = this.offen[0] === 0 && this.offen.length === 1;
    LERNEN.mische("aeioumnrstlbdk".split("")).forEach(function (b) { dazu(gross0 ? b.toUpperCase() : b); });
    return karten;
  },
  // Silben aus anderen Woertern, die in diesem Wort nicht vorkommen (klein geschrieben, also nie die erste Silbe)
  falscheSilben: function (wort, anzahl) {
    var eigene = this.silben(wort).map(function (s) { return s.toLowerCase(); }), pool = [];
    this.SILBEN.forEach(function (s) { s.split("-").slice(1).forEach(function (t) { if (eigene.indexOf(t) < 0 && pool.indexOf(t) < 0 && t.length >= 2 && t.length <= 4) pool.push(t); }); });
    return LERNEN.mische(pool).slice(0, anzahl);
  },
  karte: function (b) {
    var self = this, el = document.createElement("button");
    el.className = "karte-b"; el.setAttribute("data-z", b);
    el.innerHTML = b.length > 1 ? SCHRIFT.svgWort(b) : SCHRIFT.svgEins(b);
    if (this.art === "silben") { el.classList.add("silbe"); el.style.width = (22 + 24 * b.length) + "px"; }
    el.onclick = function () { self.tipp(b, el); };
    return el;
  },
  tipp: function (b, el) {
    if (!this.frei || el.classList.contains("benutzt")) return;
    var i = this.offen[this.pos], soll = this.soll[i];
    var passt = this.tastatur ? b === soll.toLowerCase() : b === soll;
    if (passt) {
      var f = LERNEN.el("baFelder").children[i];
      f.innerHTML = soll.length > 1 ? SCHRIFT.svgWort(soll) : SCHRIFT.svgEins(soll); f.classList.add("voll");
      if (!this.tastatur) el.classList.add("benutzt");
      else { el.classList.add("gedrueckt"); setTimeout(function () { el.classList.remove("gedrueckt"); }, 200); }
      LERNEN.el("baKarten").querySelectorAll(".tipp").forEach(function (t) { t.classList.remove("tipp"); });
      TOENE.pling(this.pos); this.pos++; this.fehler = 0;
      if (this.pos >= this.offen.length) this.fertig();
    } else {
      this.erster = false; this.fehler++;
      el.classList.remove("wackelt"); void el.offsetWidth; el.classList.add("wackelt");
      TOENE.falsch();
      if (this.fehler === 1) MAMPFI.wundert(LERNEN.el("baMampfi"));
      if (this.fehler >= 2) {                                        // Hilfe: das passende Kaertchen leuchtet
        var ziel = this.tastatur ? soll.toLowerCase() : soll, k = LERNEN.el("baKarten").querySelectorAll(".karte-b");
        for (var j = 0; j < k.length; j++) if (k[j].getAttribute("data-z") === ziel && !k[j].classList.contains("benutzt")) { k[j].classList.add("tipp"); break; }
        LERNEN.sagNur(this.a.wort);
      }
    }
  },

  // ---- lesen: Wort steht da, Bild antippen ----
  zeigeLesen: function (k, stufe, g) {
    var W = LERNEN.W(), self = this, m = LERNEN.el("baMampfi"), felder = LERNEN.el("baFelder"), box = LERNEN.el("baKarten");
    felder.innerHTML = SCHRIFT.svgWort(k.wort);
    var alle = [].concat.apply([], g).filter(function (x) { return x.wort !== k.wort && x.bild !== k.bild; }), anzahl = stufe >= 4 ? 4 : 3;
    var a0 = k.wort.charAt(0).toLowerCase(), gleich = LERNEN.mische(alle.filter(function (x) { return x.wort.charAt(0).toLowerCase() === a0; }));
    var andere = LERNEN.mische(alle.filter(function (x) { return x.wort.charAt(0).toLowerCase() !== a0; }));
    var wahl = [k].concat((stufe >= 3 ? gleich.concat(andere) : andere.concat(gleich)).slice(0, anzahl - 1));
    box.className = "karten-box bilder n" + anzahl;
    LERNEN.mische(wahl).forEach(function (x) {
      var el = document.createElement("button");
      el.className = "karte-b bildwahl"; el.textContent = x.bild; el.setAttribute("data-w", x.wort);
      el.onclick = function () { self.tippBild(x, el); };
      box.appendChild(el);
    });
    LERNEN.el("baText").textContent = W.saetze.bauenLesen;
    MAMPFI.ruhe(m, null); MAMPFI.sagt(m, "lesen", "denkt", 1500);
    LERNEN.sag(W.saetze.bauenLesen);
  },
  tippBild: function (x, el) {
    if (!this.frei || el.disabled) return;
    if (x.wort === this.a.wort) {
      el.classList.add("richtig");
      LERNEN.el("baBild").textContent = this.a.bild;
      this.fertig();
    } else {
      this.erster = false; this.fehler++;
      el.disabled = true; el.classList.add("falsch"); TOENE.falsch();
      if (this.fehler === 1) { MAMPFI.wundert(LERNEN.el("baMampfi")); LERNEN.sagNur(LERNEN.W().saetze.nochmal); }
      else LERNEN.sagNur(this.a.wort);                               // Hilfe: jetzt wird das Wort doch vorgelesen
    }
  },

  fertig: function () {
    var a = this.a, W = LERNEN.W(), m = LERNEN.el("baMampfi"), bild = LERNEN.el("baBild"), andereSpr = LERNEN.sprache === "de" ? "en" : "de";
    this.frei = false; if (this.erster) this.gut++;
    this.nr++; LERNEN.punkte(this.nr);
    var hoch = LERNEN.fortschritt(this, this.erster) > 0;
    if (hoch) LERNEN.zeigeStufe(this.stand().stufe, true);
    LERNEN.el("baFelder").classList.add("geschafft");
    setTimeout(function () { LERNEN.el("baFelder").classList.remove("geschafft"); }, 900);
    TOENE.richtig();
    var anders = a[andereSpr];
    LERNEN.el("baUebers").innerHTML = anders ? '<button class="uebers" data-spr="' + andereSpr + '">' + (andereSpr === "en" ? "🇬🇧 " : "🇩🇪 ") + anders + " 🔊</button>" : "&nbsp;";
    var ub = LERNEN.el("baUebers").querySelector(".uebers");
    if (ub) ub.onclick = function () { TOENE.tipp(); STIMME.sag(anders, andereSpr); };
    if (hoch) { MAMPFI.begeistert(m); LERNEN.konfetti(30); }
    if (a.art === "e") {
      LERNEN.fliege(bild, m, 650, function () { bild.classList.add("weg-geflogen"); if (!hoch) MAMPFI.frisst(m, Math.random() < 0.35); });
    } else { if (!hoch) MAMPFI.jubelt(m); LERNEN.konfetti(18, bild); }
    var satz = this.art === "lesen" ? W.saetze.bauenLesenRichtig(a.wort) : a.wort + ".";
    var p = LERNEN.sagNur(LERNEN.lob() + " " + satz + (hoch ? " " + W.saetze.stufeHoch : ""));
    LERNEN.nachAnsage(p, function () { BAUEN.weiter(); }, 1300);
  },
  weiter: function () { if (this.nr >= this.RUNDE) this.ende(); else this.neu(); },
  ende: function () { LERNEN.belohnung("bauen", function () { BAUEN.start(); }); }
};
