// buch.js — Mampfis Bücher: Bücherregal, Lesen, Leserätsel und Drucken. Kein Modul; globales Objekt BUCH.
// Aufbau eines Buchs (drache.js, schule.js …), eingetragen mit BUECHER.push({ … }):
//   id          Kennung, nie ändern (daran hängen Lesezeichen und Sterne)
//   teil        nur bei einer Reihe: der wievielte Teil es ist; mit dieser Nummer steht das Buch im Regal. Ohne weitere Angabe ist es die Weltraum-Reihe
//   hut()       nur wo nötig: Zeichnung (100 x 80), die im Regal auf der Nummer sitzt. Der Pluto trägt eine Zwergenmütze, damit niemand glaubt, er sei der neunte Planet
//   reihe       "meer" = Meer-Reihe (eigenes Brett im Regal, siehe BRETTER)
//   titel       zwei Zeilen fürs Titelbild; farbe, farbe2: Einband
//   bild()      Titelbild; jedes Bild ist SVG-Text, 400 x 320 (Zeichenkasten: figuren.js, tiere.js, dinge.js, weltraum.js, park.js, kosmos.js, eis.js, mondland.js, jupiterland.js, saturnland.js, uranusland.js, neptunland.js, plutoland.js, meerland.js, kloland.js, dinoland.js, hausland.js)
//   woerter     sechs Wörter [Deutsch, Englisch, Koreanisch, kleines Bild (120 x 120)], sie stehen vorne im Buch
//   seiten      zwölf Seiten { de: [Zeilen], en: [Zeilen], ko: [Zeilen], bild(), ton, musik }; ton: drei Geräusche (klang.js), mit | getrennt ("landung|knack|klapper").
//               Das Bild macht bei jedem Antippen etwas anderes, in der Reihenfolge des Textes, dann wieder von vorn.
//               Welche Figur sich wann bewegt, steht im Bild (Klassen wie "a-huepf||a-dreh", siehe figuren.js). musik: leise Musik, solange die Seite offen ist (musik.js)
//               voll: true, wenn eine Zeile die Breite fast ausfüllt und sich nicht anders teilen lässt: Der Text darf dann weiter in den rechten Blattrand und ist um zwei Hundertstel kleiner; so bleibt auch dort Luft, wo ein Gerät fette Schrift breiter setzt
//   ort         wo die Geschichte spielt: "erde", "mond", "mars" … "pluto", "milchstrasse"; so findet man das Buch auf der Sternenkarte (karte.js). Auch einzelne Seiten können einen ort haben; er zählt, solange es dort kein eigenes Buch gibt
//   merk        nur im Planeten-Buch: ein Merkspruch als eigene Seite nach der Geschichte (und im Druck auf der Rückseite). Je Sprache kopf (Überschrift) und spruch (drei Zeilen, je Wort ein Planet),
//               dazu kopf2 und mampfi (der Spruch, den Mampfi sich ausgedacht hat); bild(), ton und musik wie bei einer Seite. Im Bild hat jeder Planet die Klasse pl und seine Nummer (data-pl, ab 0)
//   laute       nur wo nötig: Lautwörter, die in diesem Buch anders klingen als sonst, je Sprache { de: { wusch: "spuelung" } }; Schlüssel wie in LAUTE unten, dazu das Geräusch aus klang.js
//   raetsel     drei Fragen { seite: zum Nachschauen (1 bis 12), de, en, ko: [Frage, richtige Antwort, falsch, falsch] }; malen: Aufgabe für die Rückseite im Druck
// Jeder Text steht in allen Sprachen (SPRACHEN). Bindestriche im deutschen und englischen Text sind Silbengrenzen; im Koreanischen ist jedes Schriftzeichen eine Silbe,
// dort kennzeichnet * ein Lautwort (im Deutschen und Englischen sind das die Wörter in Großbuchstaben). Ein echter Bindestrich steht als = im Text („Schwer-kraft=E-ga-li-sa-tor“).
// Regeln für den Text stehen in README.md („Neue Bücher“); tests/pruefe.mjs prüft sie. Neue koreanische Texte brauchen Aufnahmen (werkzeug/ton_buecher.py).
// Seitenzahlen wie im gedruckten Buch: 1 Titel, 2 Wörter, 3 bis 14 Geschichte, 15 Rätsel, 16 Rückseite (nur im Druck). Der Merkspruch liegt dazwischen und hat die Nummer 14,5 (MERK).

var BUCH = {
  b: null, nr: 1, frage: 0, liest: false, fertig: false, zurueckZumRaetsel: false, wischen: null, sperre: 0, tief: false,
  ERSTE: 3, MERK: 14.5, RAETSEL: 15, SEITEN: 16, merkWer: false,                  // merkWer: true = auf der Merkseite steht gerade Mampfis Spruch
  PAUSE: 320, geblaettert: 0,                                                     // so lange (ms) zählt nach dem Blättern kein zweites Tippen, sonst überspringt ein Doppeltipp eine Seite
  SPRACHEN: ["de", "en", "ko"], spr: "de",                                        // Sprache der Bücher; unabhängig von der Lernecke umschaltbar
  FLAGGEN: { de: "🇩🇪", en: "🇬🇧", ko: "🇰🇷" },
  // Feste Texte auf den Buchseiten (auch im Druck) und im Regal
  TEXTE: {
    de: { reihe: "Mampfis Bücher", woerter: "Das kommt vor:", gehoert: "Das Buch gehört:", raetsel: "Leserätsel", stern: "Gelesen? Mal einen Stern an!", nach: "📖 Schau auf Seite % nach!", seite: "🔖 Seite %", neu: "neu", karte: "Karte", weltall: "Im Weltall", meer: "Im Meer", erde: "Auf der Erde", teil: "Teil %", blase: "Lies mir was vor!", gruss: "Such dir ein Buch aus und lies mir vor!", merkMampfi: "Mampfis Spruch", merkSchule: "Der echte Spruch", lob: null },
    en: { reihe: "Mampfi’s Books", woerter: "In this book:", gehoert: "This book belongs to:", raetsel: "Quiz", stern: "Read it? Colour in a star!", nach: "📖 Look at page %!", seite: "🔖 Page %", neu: "new", karte: "Map", weltall: "In space", meer: "In the sea", erde: "On Earth", teil: "Part %", blase: "Read to me!", gruss: "Pick a book and read it to me!", merkMampfi: "Mampfi’s way", merkSchule: "The real one", lob: null },
    ko: { reihe: "맘피 그림책", woerter: "이 책에 나와요:", gehoert: "이 책의 주인:", raetsel: "퀴즈", stern: "다 읽었나요? 별을 색칠해요!", nach: "📖 %쪽을 봐요!", seite: "🔖 %쪽", neu: "새 책", karte: "지도", weltall: "우주에서", meer: "바다에서", erde: "지구에서", teil: "%편", blase: "나한테 읽어 줘!", gruss: "책을 골라서 나한테 읽어 줘!", merkMampfi: "맘피의 방법", merkSchule: "진짜 방법", lob: ["잘했어!", "최고야!", "맞았어!", "대단해!"] }
  },
  t: function (k, zahl, spr) { return String(this.TEXTE[spr || this.spr][k]).replace("%", zahl); },
  // Lautwörter, die die Stimme nicht sagen kann oder zu denen ein Geräusch gehört. Schlüssel: klein, Wiederholungen zusammengezogen.
  // sag: was gesprochen wird (leer = nur das Geräusch); fehlt es, wird das Wort selbst gesagt. nurLaut: nur, wenn das Wort als Lautwort dasteht („im Tor“ ist kein Ausruf).
  LAUTE: {
    de: { bum: { ton: "bumm", sag: "Bumm" }, plumps: { ton: "plumps" }, knack: { ton: "knack" }, hicks: { ton: "hicks" }, boing: { ton: "boing" }, platsch: { ton: "platsch" }, haps: { ton: "haps" },
      mampf: { ton: "mampf" }, "rülps": { ton: "ruelps" }, piep: { ton: "knopf" }, pling: { ton: "toast" }, klick: { ton: "klick" }, schleck: { ton: "schleck" }, tor: { ton: "tor", nurLaut: true }, hui: { ton: "huii", sag: "Hui" }, ih: { ton: "schreck", sag: "Ih" }, chr: { ton: "schnarch", sag: "" }, m: { ton: "mmm", sag: "" }, mh: { ton: "mmm", sag: "" }, pft: { ton: "pfff", sag: "" }, ritsch: { ton: "saege" }, wusch: { ton: "rakete" }, hop: { ton: "hopp" }, br: { ton: "bohr", sag: "" }, klir: { ton: "klirr", sag: "Klirr" }, "schlürf": { ton: "schluerf" }, klong: { ton: "klong" }, rums: { ton: "bumm" }, plop: { ton: "plopps" }, knur: { ton: "magenknurr" }, autsch: { ton: "aua" }, blub: { ton: "blubb" }, zisch: { ton: "zisch" }, wuf: { ton: "wuff" }, schwup: { ton: "schwupp" }, pups: { ton: "pups" }, zwick: { ton: "zwick" }, piks: { ton: "piks" }, "tröt": { ton: "troete", sag: "Tröt" }, gur: { ton: "gurr" }, kratz: { ton: "kratz" }, gack: { ton: "gackern" }, klap: { ton: "klapotetz", sag: "Klapp" }, rumpel: { ton: "rumpel" }, igit: { ton: "schreck", sag: "Igitt" }, hmpf: { ton: "hmpf", sag: "" }, pah: { ton: "pah", sag: "" } },
    en: { bom: { ton: "bumm" }, bump: { ton: "plumps" }, crack: { ton: "knack" }, hic: { ton: "hicks" }, boing: { ton: "boing" }, splash: { ton: "platsch" }, gulp: { ton: "haps" }, munch: { ton: "mampf" }, burp: { ton: "ruelps" }, bep: { ton: "knopf", sag: "Beep" }, ping: { ton: "toast" }, click: { ton: "klick" }, slurp: { ton: "schleck" }, goal: { ton: "tor", nurLaut: true },
      whe: { ton: "huii", sag: "Whee" }, ek: { ton: "schreck", sag: "Eek" }, z: { ton: "schnarch", sag: "" }, m: { ton: "mmm", sag: "", nurLaut: true }, pft: { ton: "pfff", sag: "" }, scratch: { ton: "saege" }, whosh: { ton: "rakete", sag: "Whoosh" }, hop: { ton: "hopp", nurLaut: true }, br: { ton: "bohr", sag: "" }, clink: { ton: "klirr" }, clonk: { ton: "klong" }, chomp: { ton: "haps" }, plop: { ton: "plumps" }, pop: { ton: "plopps" }, rumble: { ton: "magenknurr" }, ouch: { ton: "aua" }, blub: { ton: "blubb" }, his: { ton: "zisch", nurLaut: true }, wof: { ton: "wuff" }, swosh: { ton: "schwupp", sag: "Swoosh" }, tot: { ton: "pups", sag: "Toot" }, nip: { ton: "zwick" }, slap: { ton: "piks" }, splat: { ton: "platsch" }, mph: { ton: "mmm", sag: "" }, flush: { ton: "spuelung" }, co: { ton: "gurr" }, scritch: { ton: "kratz" }, cluck: { ton: "gackern" }, clack: { ton: "klapotetz" }, ratle: { ton: "rumpel", sag: "Rattle" }, yuck: { ton: "schreck" }, hmph: { ton: "hmpf", sag: "" }, bah: { ton: "pah", sag: "" } },
    ko: { "쿵": { ton: "bumm" }, "뻥": { ton: "bumm" }, "꽈당": { ton: "plumps" }, "빠직": { ton: "knack" }, "똑": { ton: "klopf" }, "딸꾹": { ton: "hicks" }, "깡충": { ton: "boing" }, "풍덩": { ton: "platsch" }, "꿀꺽": { ton: "haps" }, "냠냠": { ton: "mampf" }, "꺼억": { ton: "ruelps" }, "삐": { ton: "knopf" }, "띵": { ton: "toast" }, "찰칵": { ton: "klick" }, "할짝": { ton: "schleck" }, "골": { ton: "tor" },
      "슝": { ton: "huii" }, "슈웅": { ton: "huii" }, "앗": { ton: "schreck" }, "드르렁": { ton: "schnarch" }, "쿨쿨": { ton: "schnarch" }, "음": { ton: "mmm" }, "푸슈슈": { ton: "pfff" }, "쾅": { ton: "bumm" }, "쓱싹": { ton: "saege" }, "철퍽": { ton: "platsch" }, "슈우웅": { ton: "rakete" }, "폴짝": { ton: "hopp" }, "드르륵": { ton: "bohr" }, "달그락": { ton: "klirr" }, "후루룩": { ton: "schluerf" }, "땡": { ton: "klong" }, "털썩": { ton: "plumps" }, "덥석": { ton: "haps" }, "뿅": { ton: "plopps" }, "꼬르륵": { ton: "magenknurr" }, "뽀글뽀글": { ton: "blubb" }, "치익": { ton: "zisch" }, "멍멍": { ton: "wuff" }, "슈욱": { ton: "schwupp" }, "뽕": { ton: "pups" }, "뿌웅": { ton: "pups" }, "뿌우우웅": { ton: "pups" }, "꼬집": { ton: "zwick" }, "휘휘": { ton: "ruehren" }, "철썩": { ton: "platsch" }, "읍읍": { ton: "mmm", sag: "" }, "휘잉": { ton: "windstoss" }, "딱": { ton: "knack" }, "뿌우": { ton: "troete" }, "쏴아": { ton: "spuelung" }, "퐁당": { ton: "plumps" }, "으웩": { ton: "iih" }, "촤악": { ton: "platsch" }, "구구": { ton: "gurr" }, "벅벅": { ton: "kratz" }, "꼬꼬댁": { ton: "gackern" }, "짝": { ton: "klapotetz" }, "덜컹": { ton: "rumpel" }, "흥": { ton: "hmpf" }, "쳇": { ton: "pah" }, "휙": { ton: "besenwusch" } }
  },
  LESUNG: { "ㅁ을": "미음을", "1학년이에요": "일 학년이에요" },                      // so spricht man es; geschrieben steht es anders

  el: function (id) { return document.getElementById(id); },
  stand: function () { return LERNEN.lies("buecher", {}); },
  merke: function (id, was) { var st = this.stand(), x; st[id] = st[id] || { n: 0, s: 1 }; for (x in was) st[id][x] = was[x]; LERNEN.schreib("buecher", st); },
  wahl: function () { return LERNEN.lies("buecher_wahl", { silben: false, getippt: false, sprache: "", musik: true }); },
  setzeWahl: function (k, v) { var w = this.wahl(); w[k] = v; LERNEN.schreib("buecher_wahl", w); },
  buch: function (id) { return BUECHER.filter(function (b) { return b.id === id; })[0] || null; },
  klang: function (name) { var s = KLANG[name] ? KLANG : TOENE; if (s[name]) s[name](); },

  // ---------- Text: Zeile in Wörter, Wort in Silben, Wörter zu Sätzen ----------
  // Ein Wort: vor („), silben, nach (.!?“), rein (ohne Silbenstriche), sag (für die Stimme), ton (Geräusch), laut (Lautwort: fett und farbig). b: das Buch, falls es eigene Laute hat
  zerlege: function (zeile, spr, b) {
    var self = this, eigen; spr = spr || this.spr; eigen = b && b.laute && b.laute[spr] || {};
    return String(zeile).split(" ").map(function (t) {
      var m = /^([„‚“‘(]*)(\*?)(.*?)([.,:;!?…“‘”’)]*)$/.exec(t), rein = self.ohneStriche(m[3]), kurz = rein.toLowerCase().replace(/(.)\1+/g, spr === "ko" ? "$&" : "$1"), laut = spr === "ko" ? !!m[2] : /^[A-ZÄÖÜ]{3,}$/.test(rein);
      var l = spr === "ko" && !laut ? null : self.LAUTE[spr][kurz];
      if (l && l.nurLaut && !laut && !/^(.)\1{2,}$/i.test(rein)) l = null;         // „Mmmmm“ gilt als Lautwort, „ein M“ nicht
      var sag = l && l.sag !== undefined ? l.sag : spr === "ko" ? self.LESUNG[rein] || rein : laut ? rein.charAt(0) + rein.slice(1).toLowerCase() : rein;
      return { vor: m[1], silben: !m[3] ? [] : spr === "ko" ? m[3].split("") : m[3].replace(/=/g, "=-").split("-").map(function (s) { return s.replace("=", "-"); }), nach: m[4], rein: rein, sag: sag, ton: l ? eigen[kurz] || l.ton : "", laut: laut };
    });
  },
  // pl: nur im Merkspruch, der wievielte Planet zu diesem Wort gehört (ab 0); dann ist der Anfangsbuchstabe hervorgehoben
  wortHtml: function (w, pl) {
    var merk = pl !== undefined;
    if (!w.rein) return '<span class="wz">' + w.vor + w.nach + "</span>";
    return '<span class="w' + (w.laut ? " laut" : "") + '" role="button"' + (merk ? ' data-pl="' + pl + '"' : "") + ' data-w="' + w.rein + '" data-sag="' + w.sag + '" data-ton="' + w.ton + '" data-vor="' + w.vor + '" data-nach="' + w.nach + '">' + w.vor + w.silben.map(function (s, i) { return "<i>" + (merk && !i ? "<b>" + s.charAt(0) + "</b>" + s.slice(1) : s) + "</i>"; }).join("") + w.nach + "</span>";
  },
  zeileHtml: function (zeile, spr, b) { var self = this; return this.zerlege(zeile, spr, b).map(function (w) { return self.wortHtml(w); }).join(" "); },
  ohneStriche: function (t) { return String(t).replace(/[-*]/g, "").replace(/=/g, "-"); },
  titel: function (b, spr) { return this.ohneStriche(b.titel[spr || this.spr].join(" ")); },
  anzahl: function (b, spr) { var self = this; return b.seiten.reduce(function (n, s) { return n + s[spr].reduce(function (m, z) { return m + self.zerlege(z, spr).filter(function (w) { return w.rein; }).length; }, 0); }, 0); },
  // Wörter zu Sätzen (fürs Vorlesen und für die Aufnahmen): Punkt, Doppelpunkt, Ruf- und Fragezeichen beenden einen Satz, eine wörtliche Rede beginnt einen neuen;
  // dasselbe Lautwort mehrmals hintereinander („BUMM! BUMM! BUMM!“) bleibt ein Satz. Ergebnis: Listen von Wörtern aus zerlege()
  saetze: function (woerter) {
    var aus = [], s = [];
    woerter.forEach(function (w, i) {
      var n = woerter[i + 1];
      if (s.length && /[„“‘]/.test(w.vor)) { aus.push(s); s = []; }
      s.push(w);
      if (/[.!?:…]/.test(w.nach) && !(n && w.laut && n.laut && n.rein === w.rein)) { aus.push(s); s = []; }
    });
    if (s.length) aus.push(s);
    return aus.map(function (x) { return x.filter(function (w) { return w.rein; }); }).filter(function (x) { return x.length; });
  },
  // Was die Stimme bei einem Satz sagt; ab[i]: Stelle, an der das i-te Wort beginnt (-1 = wird nicht gesprochen)
  sprechtext: function (satz) {
    var text = "", ab = [], ton = "";
    satz.forEach(function (w) { if (w.ton) ton = w.ton; if (!w.sag) { ab.push(-1); return; } if (text) text += " "; ab.push(text.length); text += w.sag + w.nach.replace(/[“”‘’)]/g, ""); });
    return { text: text, ab: ab, ton: ton };
  },
  // Spricht in der Sprache der Bücher. Koreanisch kommt aus Aufnahmen: Der Dateiname ist aus dem Text gerechnet, eine Liste ist deshalb nicht nötig
  sprich: function (text, beiWort) {
    var nr = ++this.sprechNr, self = this, p = this.spr === "ko" ? STIMME.spiele(this.tonDatei(text), text, "ko", beiWort) : STIMME.sag(text, this.spr, beiWort);
    MUSIK.leiser(true); p.then(function () { if (nr === self.sprechNr) MUSIK.leiser(false); });              // die Musik tritt zurück, solange gesprochen wird
    return p;
  },
  sprechNr: 0,
  tonDatei: function (text) { return "buecher/ton/" + this.kennung(text) + ".mp3"; },
  kennung: function (text) { var h = 2166136261; for (var i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return ("0000000" + h.toString(16)).slice(-8); },
  // Die Aufnahmen einer Seite holen, sobald sie einen Augenblick offen ist; dann kommt der Ton beim Antippen ohne Wartezeit (sw.js behält sie, auch für später ohne Internet)
  geholt: {}, holzeit: 0,
  vorladen: function () {
    var self = this;
    clearTimeout(this.holzeit);
    if (this.spr === "ko" && window.fetch) this.holzeit = setTimeout(function () { if (self.spr === "ko" && document.body.classList.contains("im-buch")) self.holen(); }, 350);
  },
  holen: function () {
    var self = this, texte = {};
    this.teile().forEach(function (s) { texte[self.sprechtext(s).text] = 1; s.forEach(function (w) { texte[w.sag] = 1; }); });
    if (this.nr === this.MERK) FIGUREN.PLANETEN.forEach(function (x, i) { texte[self.planetName(i)] = 1; });
    Object.keys(texte).filter(Boolean).forEach(function (t) { var d = self.tonDatei(t); if (self.geholt[d]) return; self.geholt[d] = true; fetch(d).catch(function () { self.geholt[d] = false; }); });
  },
  // Alle koreanischen Texte, die gesprochen werden können (für werkzeug/ton_buecher.py und tests/pruefe.mjs)
  aufnahmen: function () {
    var self = this, aus = {}, nimm = function (zeilen) {
      var w = []; zeilen.forEach(function (z) { w = w.concat(self.zerlege(z, "ko")); });
      self.saetze(w).forEach(function (s) { aus[self.sprechtext(s).text] = 1; }); w.forEach(function (x) { if (x.sag) aus[x.sag] = 1; });
    };
    BUECHER.forEach(function (b) {
      nimm(b.titel.ko); b.woerter.forEach(function (x) { nimm([x[2]]); }); b.seiten.forEach(function (s) { nimm(s.ko); });
      b.raetsel.forEach(function (q) { q.ko.forEach(function (z) { nimm([z]); aus[self.ohneStriche(z)] = 1; }); });
      if (b.merk) { nimm([b.merk.ko.kopf]); nimm(b.merk.ko.spruch); nimm([b.merk.ko.kopf2]); nimm(b.merk.ko.mampfi); }
    });
    this.TEXTE.ko.lob.concat(this.TEXTE.ko.gruss, KARTE.gesprochen().map(this.ohneStriche)).forEach(function (z) { aus[z] = 1; });
    return Object.keys(aus).filter(Boolean).map(function (x) { return { id: self.kennung(x), ko: x }; });
  },

  // ---------- Seiten (Bildschirm und Druck benutzen dieselben) ----------
  svg: function (inhalt, blick) { return '<svg viewBox="' + (blick || "0 0 400 320") + '" preserveAspectRatio="xMidYMid ' + (blick ? "meet" : "slice") + '" aria-hidden="true">' + inhalt + "</svg>"; },
  // druck: true = Druckbogen, "regal" = Titelbild im Regal (Wörter nicht antippbar); spr: Sprache, sonst die eingestellte
  seite: function (b, nr, druck, spr) {
    var self = this, h = "", s, i, auf, zeile, zuege;
    spr = spr || this.spr; i = this.SPRACHEN.indexOf(spr); FIGUREN.spr = spr;
    auf = function (art, stil) { return '<div class="bs ' + art + " " + spr + '" lang="' + spr + '"' + (stil ? ' style="--f:' + b.farbe + ";--f2:" + b.farbe2 + '"' : "") + ">"; };
    zeile = function (z) { return self.zeileHtml(z, spr, b); };
    if (nr === 1) {
      h = auf("bs-titel", true) + '<div class="bt-schild">' + b.titel[spr].map(function (z) { return '<div class="bt">' + (druck === "regal" ? self.ohneStriche(z) : zeile(z)) + "</div>"; }).join("") + '</div><div class="bild" data-ton="kichern">' + this.svg(b.bild()) + '</div><div class="bt-fuss">' + this.t("reihe", 0, spr) + "</div></div>";
    } else if (nr === 2) {
      var name = druck ? "" : LERNEN.name();
      h = auf("bs-woerter") + "<h3>" + this.t("woerter", 0, spr) + '</h3><div class="bw-gitter">' + b.woerter.map(function (w) { return '<div class="bw"><div class="bw-bild">' + self.svg(w[3](), "0 0 120 120") + "</div><p>" + zeile(w[i]) + "</p></div>"; }).join("") + "</div>" +
        (druck || name ? '<div class="bw-name">' + this.t("gehoert", 0, spr) + " <b>" + (name ? self.sicher(name) : "") + "</b></div>" : "<div></div>") + '<div class="bs-nr">2</div></div>';
    } else if (nr >= this.ERSTE && nr < this.RAETSEL) {
      var merk = nr === this.MERK; s = merk ? b.merk : b.seiten[nr - this.ERSTE];
      zuege = (s.ton || "").split("|").length;
      h = auf("bs-szene" + (merk ? " bs-merk" : "")) + '<div class="bild" data-ton="' + (s.ton || "tipp") + '">' + this.svg(s.bild()) + (druck ? "" : (zuege > 1 ? '<span class="bild-zuege">' + new Array(zuege + 1).join("<i></i>") + "</span>" : "") + (s.musik === "karte" ? '<button class="bild-karte" lang="' + spr + '">🪐 ' + this.t("karte", 0, spr) + "</button>" : "") + (s.musik ? '<button class="bild-musik" aria-label="Musik" aria-pressed="' + (this.wahl().musik !== false) + '">🎵</button>' : "")) + "</div>" +
        (merk ? '<div class="bs-text">' + this.merkText(b, spr, this.merkWer) + '</div><button class="merk-wechsel">' + this.merkKnopf(spr) + "</button></div>" : '<div class="bs-text' + (s.voll ? " voll" : "") + '">' + s[spr].map(function (z) { return "<p>" + zeile(z) + "</p>"; }).join("") + '</div><div class="bs-nr">' + nr + "</div></div>");
    } else if (nr === this.RAETSEL) {
      if (druck) h = auf("bs-raetsel") + "<h3>" + this.t("raetsel", 0, spr) + '</h3><div class="br-alle">' + b.raetsel.map(function (q, i) {
        var a = [[1, 2, 3], [2, 1, 3], [3, 2, 1]][(i + b.id.length) % 3];                       // feste Reihenfolge, die richtige Antwort steht nicht immer oben
        return '<div class="br-frage"><p>' + zeile(q[spr][0]) + "</p>" + a.map(function (k) { return '<div class="br-antwort"><span class="br-kasten"></span><span>' + zeile(q[spr][k]) + "</span></div>"; }).join("") + "</div>"; }).join("") + '</div><div class="bs-nr">15</div></div>';
      else h = auf("bs-raetsel") + "<h3>" + this.t("raetsel", 0, spr) + '</h3><div class="br-punkte"></div><p class="br-gross"></p><div class="br-knoepfe"></div><div class="br-hilfe"></div></div>';
    } else if (nr === this.SEITEN) {
      h = auf("bs-rueck" + (b.merk ? " mit-merk" : ""), true) + (b.merk ? '<div class="bk-merk"><div class="bild">' + this.svg(b.merk.bild(), "0 68 400 129") + '</div><div class="bs-text">' + this.merkText(b, spr) + "</div></div>" : "") + "<h3>" + zeile(b.malen[spr]) + '</h3><div class="bk-rahmen"></div><p>' + this.t("stern", 0, spr) + '</p><div class="bk-sterne">' + [1, 2, 3, 4, 5].map(function () { return self.svg(FIGUREN.stern(60, 63, 52, 22, 5, "#fff", FIGUREN.rand("#c9a24a", 5)), "0 0 120 120"); }).join("") + "</div></div>";
    }
    return h;
  },
  // Merkspruch: Überschrift und drei Zeilen; wer: true = der von Mampfi
  merkText: function (b, spr, wer) {
    var self = this, t = b.merk[spr], pl = 0;
    return '<p class="merk-kopf">' + this.zeileHtml(wer ? t.kopf2 : t.kopf, spr) + "</p>" + (wer ? t.mampfi : t.spruch).map(function (z) { return '<p class="merk-zeile' + (wer ? " klein" : "") + '">' + self.zerlege(z, spr).map(function (w) { return self.wortHtml(w, pl++); }).join(" ") + "</p>"; }).join("");
  },
  merkKnopf: function (spr) { return this.merkWer ? "🏫 " + this.t("merkSchule", 0, spr) : "🍉 " + this.t("merkMampfi", 0, spr); },
  planetName: function (nr) { return this.ohneStriche(KARTE.NAME[FIGUREN.PLANETEN[nr]][this.SPRACHEN.indexOf(this.spr)]); },
  sicher: function (t) { return String(t).replace(/[&<>"]/g, function (z) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[z]; }); },

  // ---------- Bücherregal ----------
  // Die Bretter, von oben nach unten: jede Reihe in ihrer Ordnung (Bücher mit teil), ganz unten die einzelnen Geschichten auf der Erde. Der Name steht in TEXTE
  BRETTER: ["weltall", "meer", "erde"],
  brettVon: function (b) { return b.teil ? b.reihe || "weltall" : "erde"; },
  // Die ersten drei Geschichten sind der erste Rundflug; danach folgen die einzelnen Planeten. Ihre Nummer bleibt die Position von der Sonne aus.
  AUFTAKT: { rakete: { nr: -3, zeichen: "🚀" }, planeten: { nr: -2, zeichen: "🪐" }, mond: { nr: -1, zeichen: "🌙" } },
  regalfolge: function (b) { return this.brettVon(b) === "weltall" && this.AUFTAKT[b.id] ? this.AUFTAKT[b.id].nr : b.teil || 0; },
  regalzeichen: function (b) { return this.brettVon(b) === "weltall" && this.AUFTAKT[b.id] ? this.AUFTAKT[b.id].zeichen : b.teil || ""; },
  // Eine kleine gezeichnete Reise zeigt die Reihenfolge im Regal; die 3D-Sternenkarte bleibt davon unabhängig.
  reiseImRegal: function () {
    var self = this, F = FIGUREN, spr = this.SPRACHEN.indexOf(this.spr), panel = document.createElement("section");
    var name = [["Mampfis Reise", "Mampfi’s journey", "맘피의 여행"], ["Erste Reise", "First trip", "첫 번째 여행"], ["Zweite Reise", "Second trip", "두 번째 여행"], ["Rakete", "Rocket", "로켓"], ["Planeten", "Planets", "행성들"], ["Mond", "Moon", "달"], ["Erde vorbei", "Past Earth", "지구를 지나"], ["Kommt noch", "Coming later", "준비 중"]];
    panel.className = "rg-reise"; panel.lang = this.spr;
    var titel = document.createElement("h4"); titel.textContent = name[0][spr]; panel.appendChild(titel);
    function zeile(nr, stationen) {
      var titel = document.createElement("p"), reihe = document.createElement("div");
      titel.className = "rg-reise-titel"; titel.textContent = name[nr][spr];
      reihe.className = "rg-reise-stationen" + (nr === 1 ? " rg-reise-erst" : "");
      stationen.forEach(function (z, i) {
        var b = self.buch(z[0]), art = z[2], knopf = document.createElement(b ? "button" : "span");
        knopf.className = "rg-reise-station" + (b ? "" : " ohne-buch");
        var beschriftung = z[1], bild;
        if (art === "rakete") bild = F.rakete({ x: 32, y: 58, s: .22, spitze: true, fenster: true, bunt: true });
        else if (art === "planeten") bild = F.weltsonne(18, 30, 8, 8) + F.planet("erde", 35, 18, 7) + F.planet("jupiter", 44, 41, 12);
        else if (art === "mond") bild = F.mond(32, 32, 22);
        else if (art === "pluto") bild = F.pluto(32, 32, 19);
        else bild = F.planet(art, 32, 32, 18);
        knopf.innerHTML = '<svg viewBox="0 0 64 64" aria-hidden="true">' + bild + '</svg><span>' + (nr === 2 ? '<i>' + (i + 1) + '</i> ' : '') + self.sicher(beschriftung) + '</span>';
        if (b) { knopf.type = "button"; knopf.setAttribute("data-reise-buch", b.id); knopf.setAttribute("aria-label", self.titel(b)); knopf.onclick = function () { self.oeffne(b.id, 1); }; }
        else if (z[0] !== "vorbei") knopf.title = name[7][spr];
        reihe.appendChild(knopf);
      });
      panel.appendChild(titel); panel.appendChild(reihe);
    }
    zeile(1, [["rakete", name[3][spr], "rakete"], ["planeten", name[4][spr], "planeten"], ["mond", name[5][spr], "mond"]]);
    zeile(2, F.PLANETEN.concat("pluto").map(function (art) { return art === "erde" ? ["vorbei", name[6][spr], art] : [art, self.ohneStriche(KARTE.NAME[art][spr]), art]; }));
    return panel;
  },
  // begruessen: nur, wer von der Übersicht kommt, wird angesprochen
  regal: function (begruessen) {
    var self = this, st = this.stand(), box = this.el("rgBuecher"), m = this.el("rgMampfi");
    TOENE.tipp(); this.liest = false; document.body.classList.remove("im-buch"); LERNEN.zeige("regal"); this.merkeOrt(); MUSIK.spiele("");
    this.bogenZeigen(""); document.title = "Lernen";
    if (!m.querySelector("svg")) { MAMPFI.einsetzen(m); m.onclick = function () { MAMPFI.kitzeln(m); }; }
    MAMPFI.ruhe(m, null);
    this.sprachknoepfe(); this.el("rgTitel").textContent = this.t("reihe"); KARTE.eingang();
    box.innerHTML = "";
    this.BRETTER.forEach(function (brett) {
      var reihe = document.createElement("section"), buecher = document.createElement("div"); reihe.className = "rg-brett " + brett; reihe.lang = self.spr;
      reihe.innerHTML = "<h3>" + self.t(brett) + "</h3>"; buecher.className = "rg-buecher"; if (brett === "weltall" && self.buch("merkur")) reihe.appendChild(self.reiseImRegal()); reihe.appendChild(buecher); box.appendChild(reihe);
      BUECHER.filter(function (b) { return self.brettVon(b) === brett; }).sort(function (a, b) { return self.regalfolge(a) - self.regalfolge(b); }).forEach(function (b, i, alle) {
        var k = self.buchImRegal(b, st); [2, 3, 6].forEach(function (breit) { k.style.setProperty("--s" + breit, self.spalte(i, alle.length, breit)); }); buecher.appendChild(k);
      });
    });
    MAMPFI.blase(m, this.t("blase"), 3200);
    if (begruessen) this.sprich(this.t("gruss"));
  },
  // In welcher Spalte ein Buch beginnt (je Buch zwei Spalten, siehe .rg-buecher in buch.css), wenn „breit“ Bücher nebeneinander Platz haben. Geht es nicht auf, werden sie gleichmäßig auf die Reihen
  // verteilt (sieben Bücher: vier und drei, nicht sechs und eines), und jede Reihe steht in der Mitte. nr: das wievielte Buch auf dem Brett, ab 0
  spalte: function (nr, zahl, breit) {
    for (var reihen = Math.ceil(zahl / breit), da = 0, n; reihen > 0; reihen--, da += n) { n = Math.ceil((zahl - da) / reihen); if (nr < da + n) return breit - n + 1 + 2 * (nr - da); }
    return 1;
  },
  // Ein Buch im Regal: Titelbild, darunter wie oft gelesen oder wo das Lesezeichen steckt; die Bücher einer Reihe tragen ihre Nummer
  buchImRegal: function (b, st) {
    var self = this, k = document.createElement("button"), s = st[b.id] || { n: 0, s: 1 }, mitten = s.s > 1 && s.s < self.SEITEN;
    k.className = "rg-buch"; k.setAttribute("data-buch", b.id); k.setAttribute("aria-label", (b.teil ? self.t(self.brettVon(b)) + (self.AUFTAKT[b.id] ? ": " : ", " + self.t("teil", b.teil) + ": ") : "") + self.titel(b));
    k.innerHTML = '<span class="blatt">' + self.seite(b, 1, "regal") + "</span>" + (b.teil ? '<i class="rg-teil" aria-hidden="true">' + self.regalzeichen(b) + (b.hut && !self.AUFTAKT[b.id] ? '<svg viewBox="0 0 100 80">' + b.hut() + "</svg>" : "") + "</i>" : "") + '<span class="rg-info">' + (mitten ? self.t("seite", Math.floor(s.s)) : s.n ? "⭐ " + s.n + " " + self.SPRACHEN.filter(function (x) { return (s.in || ["de"]).indexOf(x) >= 0; }).map(function (x) { return self.FLAGGEN[x]; }).join("") : self.t("neu")) + "</span>";
    k.onclick = function () { self.oeffne(b.id, mitten ? s.s : 1); };
    return k;
  },

  // ---------- Sprache umschalten: im Regal die Titel, im offenen Buch dieselbe Seite in der anderen Sprache ----------
  setzeSprache: function (spr) {
    var offen = document.querySelector(".schirm:not(.weg)").id;
    if (this.SPRACHEN.indexOf(spr) < 0) return;
    if (offen === "buch") this.halt();
    this.spr = spr; this.setzeWahl("sprache", spr); this.sprachknoepfe();
    if (offen === "buch") { this.zu(this.nr, true); TOENE.tipp(); } else if (offen === "regal") this.regal();
  },
  sprachknoepfe: function () {
    var self = this;
    Array.prototype.forEach.call(document.querySelectorAll("[data-buchspr]"), function (k) { var an = k.getAttribute("data-buchspr") === self.spr; k.classList.toggle("an", an); k.setAttribute("aria-pressed", an); });
  },

  // Zurück-Geste des Handys: führt aus dem Buch ins Regal und aus dem Regal zur Übersicht, nicht gleich aus der Lernecke hinaus
  // (beim Blättern wischt ein Kind leicht vom Rand herein). Dafür liegt ein eigener Eintrag im Verlauf, solange die Bücher offen sind.
  merkeOrt: function () { if (this.tief) return; try { history.pushState({ buecher: 1 }, ""); this.tief = true; } catch (e) {} },
  zurueckGeste: function () {
    var offen = document.querySelector(".schirm:not(.weg)").id;
    if (!this.tief) return;
    this.tief = false;
    if (offen === "sternkarte") KARTE.zurueck(); else if (offen === "buch" || offen === "druckwahl") { this.halt(); this.regal(); } else if (offen === "hub") history.back(); else LERNEN.heim();
  },

  // ---------- Lesen ----------
  oeffne: function (id, nr) {
    this.b = this.buch(id); if (!this.b) return;
    this.frage = 0; this.zurueckZumRaetsel = false;
    document.body.classList.add("im-buch"); LERNEN.zeige("buch"); this.sprachknoepfe();
    this.el("buch").classList.toggle("silben", this.wahl().silben); this.el("buSilben").classList.toggle("an", this.wahl().silben);
    this.el("buBlatt").innerHTML = ""; this.nr = 0; this.zu(nr || 1);
  },
  // Zu einer Seite blättern: vor = Blatt klappt nach links weg, zurück = es kommt von links wieder; tausch = dieselbe Seite neu (andere Sprache), ohne Klappen
  zu: function (nr, tausch) {
    if (nr < 1 || nr > this.RAETSEL || (nr === this.nr && !tausch)) return;
    var blatt = this.el("buBlatt"), alt = blatt.lastElementChild, vor = nr > this.nr, erst = this.nr === 0 || tausch, neu, box = document.createElement("div");
    if (!tausch) this.merkWer = false;
    this.halt(); this.nr = nr;
    box.innerHTML = this.seite(this.b, nr); neu = box.firstChild;
    if (tausch) { blatt.innerHTML = ""; neu.classList.add("frisch"); }
    while (blatt.children.length > 1) blatt.removeChild(blatt.firstElementChild);
    if (erst || !alt) blatt.appendChild(neu);
    else if (vor) { blatt.insertBefore(neu, alt); alt.classList.add("weg-klappen"); this.nachher(alt, function () { if (alt.parentNode) alt.parentNode.removeChild(alt); }); }
    else { blatt.appendChild(neu); neu.classList.add("her-klappen"); this.nachher(neu, function () { neu.classList.remove("her-klappen"); if (alt.parentNode) alt.parentNode.removeChild(alt); }); }
    this.blatt = neu;
    var bild = neu.querySelector(".bild");
    if (bild && !this.wahl().getippt && nr >= this.ERSTE) bild.classList.add("tippen");
    this.el("buFort").style.width = (100 * (nr - 1) / (this.RAETSEL - 1)).toFixed(1) + "%";
    this.el("buZurueck").style.visibility = this.el("buAnfang").style.visibility = nr === 1 ? "hidden" : "visible"; this.el("buVor").style.visibility = nr === this.RAETSEL ? "hidden" : "visible";
    this.el("buRaetsel").classList.toggle("weg", !this.zurueckZumRaetsel || nr === this.RAETSEL);
    if (!this.zurueckZumRaetsel && !tausch) this.merke(this.b.id, { s: nr });
    if (nr === this.RAETSEL) { this.zurueckZumRaetsel = false; this.raetsel(); } else this.vorladen();
    this.musik();
    if (!erst) TOENE.ton(300, 0.12, "triangle", 0.03, 700);
  },
  nachher: function (e, fn) { var weg = false, f = function () { if (!weg) { weg = true; fn(); } }; e.addEventListener("animationend", function (x) { if (x.target === e) f(); }); setTimeout(f, 700); },
  blaettere: function (um) { if (Date.now() - this.geblaettert < this.PAUSE) return; this.geblaettert = Date.now(); this.zu(this.daneben(um)); },
  // Die Seite davor oder danach: Hat das Buch einen Merkspruch, liegt er zwischen der letzten Seite der Geschichte und dem Rätsel
  daneben: function (um) { var n = this.nr, m = this.b.merk ? this.MERK : 0; return um > 0 ? (Math.ceil(m) - 1 === n ? m : Math.floor(n) + 1) : Math.floor(m) + 1 === n ? m : Math.ceil(n) - 1; },
  vor: function () { this.blaettere(1); }, zurueck: function () { this.blaettere(-1); },
  anfang: function () { this.zu(1); },                                            // Knopf |◀ oben: gleich auf die erste Seite (das Lesezeichen wandert mit)
  halt: function () {
    LERNEN.gen++; STIMME.still(); this.liest = false; this.el("buHoeren").classList.remove("an"); this.el("buLupe").classList.add("weg");
    Array.prototype.forEach.call(document.querySelectorAll("#buch .w.an, #buch .w.satz, #buch .w.jetzt"), function (w) { w.classList.remove("an", "satz", "jetzt"); });
    this.planet(-1);
  },
  // Ein Wort antippen: hören und groß in Silben sehen
  tippWort: function (w) {
    var self = this, sag = w.getAttribute("data-sag"), ton = w.getAttribute("data-ton");
    this.halt(); w.classList.add("an"); this.lupe(w);
    if (w.hasAttribute("data-pl")) { this.planet(+w.getAttribute("data-pl")); LERNEN.nachAnsage(this.sprich(sag), function () { self.nenne(w); }, 200); return; }
    if (!sag) { this.klang(ton); LERNEN.spaeter(function () { w.classList.remove("an"); }, 1500); return; }
    LERNEN.nachAnsage(this.sprich(sag), function () { if (ton) self.klang(ton); w.classList.remove("an"); }, 120);
  },
  // ---------- Merkspruch: Zu jedem Wort gehört ein Planet. Ein Wort antippen: erst das Wort, dann der Planet; einen Planeten antippen: sein Name, und sein Wort leuchtet ----------
  // Einen Planeten im Bild hervorheben (nr ab 0; -1: keinen)
  planet: function (nr) {
    var bild = this.blatt && this.blatt.querySelector(".bild"); if (!bild) return;
    bild.classList.toggle("merkt", nr >= 0);
    Array.prototype.forEach.call(bild.querySelectorAll(".pl"), function (p) { p.classList.toggle("an", +p.getAttribute("data-pl") === nr); });
  },
  // Den Planeten zu einem Wort hervorheben und beim Namen nennen; danach: was dann geschieht (sonst geht alles wieder aus)
  nenne: function (w, danach) {
    var self = this, nr = +w.getAttribute("data-pl");
    w.classList.add("an"); this.planet(nr);
    LERNEN.nachAnsage(this.sprich(this.planetName(nr)), function () { w.classList.remove("an"); self.planet(-1); if (danach) danach(); }, 180);
  },
  tippPlanet: function (nr) { var w = this.blatt.querySelector('.w[data-pl="' + nr + '"]'); this.halt(); TOENE.pling(nr + 1); if (w) this.nenne(w); },
  // Nach dem Vorlesen: alle acht der Reihe nach
  aufzaehlen: function () {
    var self = this, w = this.blatt.querySelectorAll(".w[data-pl]"), i = 0;
    (function weiter() { if (i >= w.length) { self.halt(); return; } self.nenne(w[i++], weiter); })();
  },
  merkWechsel: function () {
    this.halt(); this.merkWer = !this.merkWer; this.klang(this.merkWer ? "kichern" : "tipp");
    this.blatt.querySelector(".bs-text").innerHTML = this.merkText(this.b, this.spr, this.merkWer); this.blatt.querySelector(".merk-wechsel").textContent = this.merkKnopf(this.spr);
    this.vorladen();
  },
  lupe: function (w, silben) {
    var l = this.el("buLupe"), box = this.el("buBuehne").getBoundingClientRect(), r = w.getBoundingClientRect(), x, self = this;
    silben = silben || Array.prototype.map.call(w.querySelectorAll("i"), function (s) { return s.textContent; });
    l.innerHTML = silben.map(function (s) { return "<span>" + self.sicher(s) + "</span>"; }).join("");
    l.classList.remove("weg"); l.classList.toggle("ko", this.spr === "ko");
    x = Math.max(l.offsetWidth / 2 + 6, Math.min(box.width - l.offsetWidth / 2 - 6, r.left + r.width / 2 - box.left));
    l.style.left = x + "px"; l.style.top = Math.max(4, r.top - box.top - l.offsetHeight - 10) + "px";
    LERNEN.spaeter(function () { l.classList.add("weg"); }, 3000);
  },
  // Bild antippen: Es macht, was im Text steht. Gibt es mehrere Bewegungen, kommt jedes Mal die nächste, passend dazu das Geräusch
  tippBild: function (bild) {
    var toene = bild.getAttribute("data-ton").split("|"), zug = bild._zug === undefined || bild._zug + 1 >= toene.length ? 0 : bild._zug + 1;
    bild._zug = zug;
    bild.classList.remove("los", "tippen");
    Array.prototype.forEach.call(bild.querySelectorAll("[data-takt]"), function (e) { e.setAttribute("class", e.getAttribute("data-takt").split("|")[zug] || "a-ruhe"); });
    Array.prototype.forEach.call(bild.querySelectorAll(".bild-zuege i"), function (e, i) { e.classList.toggle("an", i === zug); });
    void bild.offsetWidth; bild.classList.add("los");
    MUSIK.platzMachen(); this.klang(toene[zug]);
    clearTimeout(bild._t); bild._t = setTimeout(function () { bild.classList.remove("los"); }, toene.length > 1 ? 4800 : 2000);
    if (this.nr >= this.ERSTE && !this.wahl().getippt) this.setzeWahl("getippt", true);
  },
  // Musik der offenen Seite; der Knopf im Bild schaltet sie aus und wieder ein (gemerkt für alle Seiten)
  musik: function () { var s = this.b && this.nr >= this.ERSTE && this.nr < this.RAETSEL ? (this.nr === this.MERK ? this.b.merk : this.b.seiten[this.nr - this.ERSTE]) : null; MUSIK.spiele(s && s.musik && this.wahl().musik !== false ? s.musik : ""); },
  musikAnAus: function (knopf) { var an = this.wahl().musik === false; this.setzeWahl("musik", an); knopf.setAttribute("aria-pressed", an); this.musik(); },
  // Sätze der offenen Seite: Listen von Wörtern wie aus zerlege(), dazu el (das Element auf der Seite)
  teile: function () {
    var self = this, aus = [];
    Array.prototype.forEach.call(this.blatt.querySelectorAll(".bt-schild, .bw p, .bs-text, .br-gross, .br-tipp"), function (teil) {
      aus = aus.concat(self.saetze(Array.prototype.map.call(teil.querySelectorAll(".w, .wz"), function (w) {
        var d = function (k) { return w.getAttribute("data-" + k) || ""; };
        return { el: w, rein: d("w"), sag: d("sag"), ton: d("ton"), vor: d("vor"), nach: d("nach") || (d("w") ? "" : w.textContent), laut: w.classList.contains("laut") };
      })));
    });
    return aus;
  },
  // Vorlesen: Satz für Satz; wo das Gerät es meldet, wird das gerade gesprochene Wort hervorgehoben
  vorlesen: function () {
    if (this.liest) { this.halt(); return; }
    this.halt(); this.liest = true; this.el("buHoeren").classList.add("an");
    var self = this, gen = LERNEN.gen, saetze = this.teile(), i = 0;
    (function weiter() {
      if (gen !== LERNEN.gen) return;
      if (i) saetze[i - 1].forEach(function (w) { w.el.classList.remove("satz", "jetzt"); });
      if (i >= saetze.length) { if (self.nr === self.MERK) self.aufzaehlen(); else self.halt(); return; }
      var s = saetze[i++], q = self.sprechtext(s);
      s.forEach(function (w) { w.el.classList.add("satz"); });
      if (!q.text) { self.klang(q.ton); setTimeout(weiter, 1100); return; }
      self.sprich(q.text, function (stelle) { if (gen !== LERNEN.gen) return; var j = -1; q.ab.forEach(function (a, k) { if (a >= 0 && a <= stelle) j = k; }); s.forEach(function (w, k) { w.el.classList.toggle("jetzt", k === j); }); if (j >= 0 && s[j].el.hasAttribute("data-pl")) self.planet(+s[j].el.getAttribute("data-pl")); })
        .then(function () { if (gen !== LERNEN.gen) return; if (q.ton) self.klang(q.ton); setTimeout(weiter, q.ton ? 750 : 240); });
    })();
  },
  silben: function () { var an = !this.wahl().silben; this.setzeWahl("silben", an); this.el("buch").classList.toggle("silben", an); this.el("buSilben").classList.toggle("an", an); TOENE.tipp(); },

  // ---------- Leserätsel: drei Fragen, dann gibt es einen Stern. Wer es nicht weiß, schaut im Buch nach ----------
  raetsel: function () {
    if (this.frage >= this.b.raetsel.length) { this.geschafft(); return; }        // Sprache gewechselt, während das Lob nach der letzten Antwort lief
    var self = this, seite = this.b.raetsel[this.frage].seite, q = this.b.raetsel[this.frage][this.spr], s = this.blatt, knoepfe = s.querySelector(".br-knoepfe"), hilfe = s.querySelector(".br-hilfe"), p = "";
    for (var i = 0; i < this.b.raetsel.length; i++) p += '<span class="' + (i < this.frage ? "voll" : "") + '"></span>';
    s.querySelector(".br-punkte").innerHTML = p; s.querySelector(".br-gross").innerHTML = this.zeileHtml(q[0], this.spr, this.b); knoepfe.innerHTML = ""; hilfe.innerHTML = "";
    this.fertig = false;
    LERNEN.mische([1, 2, 3]).forEach(function (k) {
      var b = document.createElement("div");
      b.className = "br-wahl"; b.setAttribute("data-k", k);
      b.innerHTML = '<button class="br-tipp">' + self.zeileHtml(q[k], self.spr, self.b) + '</button><button class="br-ohr" aria-label="Antwort hören">🔊</button>';
      b.querySelector(".br-tipp").onclick = function () { self.antwort(b, k === 1, seite); };
      b.querySelector(".br-ohr").onclick = function () { self.halt(); self.sprich(self.ohneStriche(q[k])); };
      knoepfe.appendChild(b);
    });
    this.vorladen();
  },
  antwort: function (b, richtig, seite) {
    var self = this, hilfe = this.blatt.querySelector(".br-hilfe"), knopf;
    if (this.fertig || b.classList.contains("falsch")) return;
    this.halt();
    if (!richtig) {
      b.classList.add("falsch"); TOENE.falsch();
      hilfe.innerHTML = ""; knopf = document.createElement("button"); knopf.className = "br-nach"; knopf.textContent = this.t("nach", seite + this.ERSTE - 1);
      knopf.onclick = function () { TOENE.tipp(); self.zurueckZumRaetsel = true; self.zu(seite + self.ERSTE - 1); };
      hilfe.appendChild(knopf);
      return;
    }
    this.fertig = true; b.classList.add("richtig"); hilfe.innerHTML = ""; TOENE.richtig(); LERNEN.konfetti(16, b);
    this.frage++;
    LERNEN.nachAnsage(this.sprich(LERNEN.zufall(this.TEXTE[this.spr].lob || WOERTER[this.spr].saetze.lob)), function () { if (self.frage < self.b.raetsel.length) self.raetsel(); else self.geschafft(); }, 350);
  },
  geschafft: function () {
    var st = this.stand()[this.b.id] || { n: 0 }, self = this, schon = st.in || (st.n ? ["de"] : []);     // in: Sprachen, in denen das Buch schon zu Ende gelesen ist
    this.merke(this.b.id, { n: (st.n || 0) + 1, s: 1, in: schon.indexOf(this.spr) < 0 ? schon.concat(this.spr) : schon });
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
  druckHtml: function (ids, art, silben, sprachen) {
    var self = this;
    return '<div class="druck ' + art + (silben ? " silben" : "") + '">' + (sprachen || [this.spr]).map(function (spr) {
      return ids.map(function (id) {
        var b = self.buch(id);
        return self.bogen(art).map(function (vier) { return '<div class="a4">' + vier.map(function (nr) { return '<div class="blatt" data-nr="' + nr + '">' + self.seite(b, nr, true, spr) + "</div>"; }).join("") + '<i class="schnitt quer"></i><i class="schnitt laengs"></i></div>'; }).join("");
      }).join("");
    }).join("") + "</div>";
  },
  // legt den Bogen bereit; solange er da ist (Klasse druckt), druckt der Browser nur ihn. Am Bildschirm bleibt er unsichtbar
  bogenZeigen: function (html) { this.el("druck").innerHTML = html; document.body.classList.toggle("druckt", !!html); },
  druckwahl: function () {
    var self = this, box = this.el("drBuecher"), spr = document.querySelectorAll("#drSprachen input");
    TOENE.tipp(); LERNEN.zeige("druckwahl"); this.bogenZeigen("");
    if (!box.children.length) BUECHER.forEach(function (b) { var l = document.createElement("label"); l.className = "ein-zeile"; l.innerHTML = '<input type="checkbox" checked value="' + b.id + '"><span>' + self.titel(b, "de") + "</span>"; box.appendChild(l); });
    Array.prototype.forEach.call(spr, function (i) { i.checked = i.value === self.spr; });                 // vorgewählt ist die Sprache, in der gerade gelesen wird
    var rechne = function () {
      var n = box.querySelectorAll("input:checked").length, sp = self.gewaehlt("drSprachen"), heft = document.querySelector("#druckwahl [name=drArt]:checked").value === "heft", blaetter = n * sp.length * (heft ? 2 : 4);
      self.el("drZahl").textContent = blaetter ? blaetter + " Blatt A4" + (heft ? ", beidseitig" : "") : n ? "Keine Sprache gewählt." : "Kein Buch gewählt.";
      self.el("drLos").disabled = !blaetter; self.el("drHeft").classList.toggle("weg", !heft); self.el("drEinzeln").classList.toggle("weg", heft);
      document.title = self.t("reihe", 0, sp.length === 1 ? sp[0] : "de");                              // so heißt dann auch die PDF-Datei
    };
    Array.prototype.forEach.call(document.querySelectorAll("#druckwahl input"), function (i) { i.onchange = rechne; });
    rechne();
  },
  gewaehlt: function (id) { return Array.prototype.map.call(document.querySelectorAll("#" + id + " input:checked"), function (i) { return i.value; }); },
  drucken: function () {
    var ids = this.gewaehlt("drBuecher"), sp = this.gewaehlt("drSprachen");
    if (!ids.length || !sp.length) return;
    this.bogenZeigen(this.druckHtml(ids, document.querySelector("#druckwahl [name=drArt]:checked").value, this.el("drSilben").checked, sp));
    var los = function () { window.print(); };                                    // der Bogen bleibt stehen, bis man die Seite verlässt: Am Handy druckt das System erst nach print()
    if (document.fonts && document.fonts.load) Promise.all(this.SCHRIFTEN.map(function (s) { return document.fonts.load(s, "Aa맘"); })).then(los, los); else los();
  },
  SCHRIFTEN: ["20px Andika", "700 20px Andika", '20px "Gowun Dodum"', "20px Jua"],

  init: function () {
    var self = this, buehne = this.el("buBuehne"), pf = function (id, fn) { self.el(id).onclick = fn; };
    this.spr = this.SPRACHEN.indexOf(this.wahl().sprache) >= 0 ? this.wahl().sprache : LERNEN.sprache;
    Array.prototype.forEach.call(document.querySelectorAll("[data-buchspr]"), function (k) { k.onclick = function () { self.setzeSprache(k.getAttribute("data-buchspr")); }; });
    pf("kBuecher", function () { self.regal(true); });
    KARTE.init(); pf("rgKarte", function () { TOENE.tipp(); KARTE.oeffne("regal"); });
    pf("rgDrucken", function () { self.druckwahl(); }); pf("drZurueck", function () { self.regal(); }); pf("drLos", function () { self.drucken(); });
    pf("buRegal", function () { self.halt(); self.regal(); }); pf("buHoeren", function () { self.vorlesen(); }); pf("buSilben", function () { self.silben(); });
    pf("buVor", function () { self.vor(); }); pf("buZurueck", function () { self.zurueck(); }); pf("buAnfang", function () { self.anfang(); }); pf("buRaetsel", function () { TOENE.tipp(); self.zu(self.RAETSEL); });
    window.addEventListener("popstate", function () { self.zurueckGeste(); });
    // Drucken über das Menü des Browsers (Strg+P) bei offenem Buch: dieses Buch, vier Seiten je Blatt
    window.addEventListener("beforeprint", function () { if (document.body.classList.contains("im-buch")) self.bogenZeigen(self.druckHtml([self.b.id], "einzeln", self.wahl().silben)); });
    // Antippen und Wischen auf der Buchseite
    buehne.addEventListener("click", function (e) {
      if (Date.now() < self.sperre) return;
      var w = e.target.closest(".w"), bild = e.target.closest(".bild, .bw-bild"), ding = e.target.closest(".ding"), note = e.target.closest(".bild-musik");
      if (note) { self.musikAnAus(note); return; }
      if (e.target.closest(".bild-karte")) { self.halt(); TOENE.tipp(); KARTE.oeffne({ id: self.b.id, nr: self.nr }); return; }
      if (e.target.closest(".merk-wechsel")) { self.merkWechsel(); return; }
      if (e.target.closest("button")) return;                                     // Antworten im Rätsel sind Knöpfe, keine Wörter zum Hören
      if (e.target.closest(".pl")) { self.tippPlanet(+e.target.closest(".pl").getAttribute("data-pl")); return; }
      if (ding) { self.halt(); KARTE.oeffne({ id: self.b.id, nr: self.nr }, ding.getAttribute("data-art")); return; }      // Planet auf der gezeichneten Karte: gleich groß ansehen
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
      if (e.key === "ArrowRight" || e.key === "PageDown") self.vor(); else if (e.key === "ArrowLeft" || e.key === "PageUp") self.zurueck(); else if (e.key === "Home") self.anfang(); else if (e.key === "Escape") { self.halt(); self.regal(); }
    });
  }
};
