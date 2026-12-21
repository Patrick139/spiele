// ueben.js — Themenübungen: ein Thema (eine Lektion, eine Grammatikregel, eine Zahlengruppe, eine Verbform …) gezielt üben.
// Kein Modul; globales Objekt UE (Aufgaben zusammenstellen) und Ergänzungen an UI (Ansichten ueben, thema, uebung) und UI.akt.
// Wird nach ansicht.js und regel.js geladen; spiele.js ergänzt Gespräch, Paare, Blitzrunde, Werkstatt und Stempel.
//
// Die Übungen sind vom Lernstand der Lernkarten unabhängig: Sie lesen ihn nicht (außer für „Schwierige Karten“ und die kurze Runde) und ändern
// keine Wiederholungsabstände. Gemerkt werden je Thema das letzte Ergebnis (stand.ueb) und die Stempel der Lektion (stand.stempel).
//
// Aufgabenarten: wort (Koreanisch → Bedeutung wählen), wortUm (Deutsch → Koreanisch wählen), hoer (anhören → Bedeutung wählen),
// luecke (fehlendes Wort im Satz), bau (Satz aus Teilen), gram (markierte Stelle eines Grammatikbeispiels einsetzen), karte (aufdecken, selbst einschätzen),
// silben (Deutsch → Wort aus Silben legen), diktat (anhören → aus Silben legen), form (Verbform legen), raten (Wortbaustein oder Lehnwort erraten),
// zahlLies, zahlHoer (Zahl → Auswahl), zahlTipp (anhören → Ziffern eingeben).
var UE = {
  // [Art, Name, kurz, koreanischer Name]; spiel: eigene Ansicht in spiele.js
  ARTEN: [
    ["gespraech", "Gespräch", "die passende Antwort wählen", "대화"],
    ["silben", "Silben legen", "das Wort aus Silben bauen", "글자"],
    ["diktat", "Diktat", "anhören und aus Silben legen", "받아쓰기"],
    ["paare", "Paare finden", "Koreanisch und Deutsch zuordnen", "짝"],
    ["blitz", "Blitzrunde", "60 Sekunden: Stimmt das?", "번개"],
    ["misch", "Gemischt", "quer durch alles", "섞기"],
    ["wort", "Wörter", "lesen, Bedeutung wählen", "단어"],
    ["wortUm", "Umgekehrt", "Deutsch lesen, Koreanisch wählen", "거꾸로"],
    ["hoer", "Hören", "anhören, Bedeutung wählen", "듣기"],
    ["luecke", "Lückensätze", "das fehlende Wort einsetzen", "빈칸"],
    ["bau", "Sätze bauen", "Teile richtig ordnen", "문장"],
    ["gram", "Grammatik", "die fehlende Form einsetzen", "문법"],
    ["karte", "Durchblättern", "aufdecken, selbst einschätzen", "카드"],
    ["raten", "Erraten", "Was könnte das heißen?", "맞히기"],
    ["form", "Formen legen", "die Verbform aus Silben bauen", "활용"],
    ["zahlLies", "Lesen", "Zahl sehen, Koreanisch wählen", "읽기"],
    ["zahlHoer", "Hören", "anhören, Zahl wählen", "듣기"],
    ["zahlTipp", "Eintippen", "anhören, Betrag eingeben", "입력"]
  ],
  SPIELERISCH: ["gespraech", "silben", "diktat", "paare", "blitz", "raten", "form", "zahlTipp", "zahlHoer", "zahlLies"],
  LAENGEN: [[10, "10"], [20, "20"], [0, "alle"]],
  KLAMMER: /\[([^\]]+)\]/,

  // ---------- Thema ----------
  // Liefert { id, titel, w: Wörter, s: Sätze, g: Grammatikbeispiele mit markierter Stelle, lek: Lektion oder null }
  thema: function (id) {
    var w = [], s = [], g = [], titel = "", lek = null, self = this, mehr = this.werkThema(id) || (id === "runde" ? this.rundenThema() : null);
    if (mehr) return mehr;
    var nimm = function (d) { if (d && d.typ === "s") s.push(d); else if (d && d.typ === "w") w.push(d); };
    var beispiele = function (r) { r.bsp.forEach(function (b) { if (self.KLAMMER.test(b.roh)) g.push(b); }); };
    if (KO.lektionen[id]) {
      lek = KO.lektionen[id]; titel = lek.titel; lek.dinge.forEach(nimm);
      KO.regeln.forEach(function (r) { if (r.lek === id) beispiele(r); });
    } else if (id === "gemerkt") {
      titel = "Gemerkt ★"; Object.keys(KO.stand.gemerkt).forEach(function (x) { nimm(KO.ding(x)); });
    } else if (id === "schwer") {
      titel = "Schwierige Karten"; var da = {};
      Object.keys(KO.stand.karten).forEach(function (k) { var x = k.split(":")[0]; if (KO.stand.karten[k].x >= 2 && !da[x]) { da[x] = 1; nimm(KO.ding(x)); } });
    } else if (id === "grund") {
      titel = "Grammatik: Grundlagen"; KO.regeln.forEach(function (r) { if (r.art === "grund") beispiele(r); });
    } else if (id.slice(0, 2) === "r:" && KO.regel[id.slice(2)]) {
      var r = KO.regel[id.slice(2)]; titel = r.titel; beispiele(r); lek = r.lek ? KO.lektionen[r.lek] : null;
    } else return null;
    return { id: id, titel: titel, w: w, s: s, g: g, lek: lek, regel: id.slice(0, 2) === "r:" ? id.slice(2) : "" };
  },
  // Welche Übungsarten ein Thema hergibt
  moeglich: function (T, art) {
    if (T.arten) return T.arten.indexOf(art) >= 0;
    var lang = function (min) { return T.s.filter(function (d) { return KO.teile(d.ko).length >= min; }).length; };
    if (art === "wort" || art === "wortUm") return T.w.length > 0;
    if (art === "hoer" || art === "karte") return T.w.length + T.s.length > 0;
    if (art === "luecke") return lang(2) > 0;
    if (art === "bau") return lang(3) > 0;
    if (art === "gram") return T.g.length > 0;
    if (art === "silben" || art === "diktat") return this.legbare(T).length >= 4;
    if (art === "paare" || art === "blitz") return T.w.length >= 8;
    if (art === "gespraech") return !!(T.lek && !T.regel && KO.gespraech[T.lek.id]);
    if (art === "misch") return T.w.length + T.s.length + T.g.length > 0;
    return false;
  },
  // Wörter, die sich aus Silben legen lassen: zwei bis sechs koreanische Silben, ohne Leerzeichen
  legbar: function (d) { return d.typ === "w" && /^[가-힣]{2,6}$/.test(d.ko); },
  legbare: function (T) { var self = this; return T.w.filter(function (d) { return self.legbar(d); }); },
  // Silben zum Legen: die richtigen und bis zu drei ähnliche falsche, gemischt. extra: bestimmte falsche Silben (Formentrainer)
  legen: function (text, extra) {
    var richtig = text.split(""), da = {}, falsch = [], platz = Math.max(2, Math.min(4, 9 - richtig.length));
    richtig.forEach(function (z) { da[z] = 1; });
    var nimm = function (z) { if (z && !da[z] && falsch.length < platz) { da[z] = 1; falsch.push(z); } };
    (extra || []).forEach(nimm);
    if (!extra) KO.mische(richtig).forEach(function (z) { nimm(KO.mische(HG.aehnlich(z).filter(function (x) { return !da[x]; }))[0]); });
    var steine = KO.mische(richtig.concat(falsch)), v = 0;
    while (steine.join("").indexOf(text) >= 0 && ++v < 6) steine = KO.mische(steine);
    return { richtig: richtig, steine: steine };
  },
  gelegtRichtig: function (S, gelegt) { return gelegt.map(function (nr) { return S.steine[nr]; }).join("") === S.richtig.join(""); },

  // ---------- falsche Antworten ----------
  // n verschiedene Werte des Felds (ko oder de) aus anderen Einträgen; zuerst aus dem Thema, dann aus der Lektion, dann aus allem.
  // Bei Wörtern bevorzugt dieselbe Art (Verb zu Verb), damit die Auswahl nicht schon an der Form zu erraten ist.
  andere: function (d, feld, T, n) {
    var self = this, aus = [], da = {}; da[d[feld]] = 1;
    var gleicheArt = function (x) { return x.typ === d.typ && x.id !== d.id && (d.typ !== "w" || !!x.form === !!d.form); };
    var nimm = function (liste, streng, folge) {              // folge: Reihenfolge behalten
      (folge ? liste : KO.mische(liste)).forEach(function (x) {
        if (aus.length >= n || !x || x.typ !== d.typ || x.id === d.id || da[x[feld]] || x.ko === d.ko || x.de === d.de) return;
        if (streng && !gleicheArt(x)) return;
        da[x[feld]] = 1; aus.push(x[feld]);
      });
    };
    if (T.nachbarn) nimm(T.nachbarn(d), false, true);          // Wortbausteine: zuerst Wörter mit derselben Silbe
    if (T.eigen) { nimm(T.w, false); return aus; }
    var thema = d.typ === "s" ? T.s : T.w, lek = d.lek && KO.lektionen[d.lek] ? KO.lektionen[d.lek].dinge : [];
    var alle = function () { return Object.keys(KO.dinge).map(function (id) { return KO.dinge[id]; }); };
    nimm(thema, true); if (aus.length < n) nimm(lek, true);
    if (aus.length < n) nimm(thema, false); if (aus.length < n) nimm(lek, false);
    if (aus.length < n) nimm(alle(), true); if (aus.length < n) nimm(alle(), false);
    return aus;
  },
  // Grammatik: andere markierte Stellen, zuerst aus derselben Regel (das ist der Gegensatz, um den es geht), dann aus der Lektion, dann aus allem
  andereFormen: function (b, richtig, n) {
    var self = this, aus = [], da = {}; da[richtig] = 1;
    var regelId = b.id.replace(/b\d+$/, ""), regel = KO.regel[regelId];
    var nimm = function (regeln, hoechstens) {
      var topf = [];
      regeln.forEach(function (r) { r.bsp.forEach(function (x) { var re = /\[([^\]]+)\]/g, t; while ((t = re.exec(x.roh))) if (!da[t[1]]) { da[t[1]] = 1; topf.push(t[1]); } }); });
      KO.mische(topf).slice(0, hoechstens).forEach(function (x) { if (aus.length < n) aus.push(x); });
    };
    if (regel) nimm([regel], 2);
    if (aus.length < n && regel && regel.lek) nimm(KO.regeln.filter(function (r) { return r.lek === regel.lek && r !== regel; }), n - aus.length);
    if (aus.length < n) nimm(KO.regeln, n - aus.length);
    return aus;
  },

  // ---------- Aufgaben ----------
  aufgabe: function (art, d, T) {
    var a = { art: art, d: d };
    if (art === "wort" || art === "hoer") { a.richtig = d.de; a.wahl = KO.mische([d.de].concat(this.andere(d, "de", T, 3))); }
    else if (art === "wortUm") { a.richtig = d.ko; a.wahl = KO.mische([d.ko].concat(this.andere(d, "ko", T, 3))); }
    else if (art === "luecke") { a.L = KO.luecke(d, Math.floor(Math.random() * 6)); a.richtig = a.L.richtig; a.wahl = a.L.wahl; }
    else if (art === "bau") { a.B = KO.bau(d); a.gelegt = []; }
    else if (art === "gram") {
      var m = this.KLAMMER.exec(d.roh);
      a.richtig = m[1]; a.vor = KO.ohneKlammern(d.roh.slice(0, m.index)); a.nach = KO.ohneKlammern(d.roh.slice(m.index + m[0].length));
      a.wahl = KO.mische([a.richtig].concat(this.andereFormen(d, a.richtig, 3)));
    }
    else if (art === "silben" || art === "diktat") { a.S = this.legen(d.ko); a.gelegt = []; }
    else if (art === "form") { a.S = this.legen(d.kern, FO.falscheSilben(d.beugung)); a.gelegt = []; }
    else if (art === "raten") { a.richtig = d.de; a.wahl = KO.mische([d.de].concat(this.andere(d, "de", T, 3))); }
    else if (art === "zahlLies" || art === "zahlHoer") {
      // falsche Antworten aus derselben Gruppe, bevorzugt in der Nähe (ähnlich große Beträge)
      var feld = art === "zahlLies" ? "ko" : "de", nah = KO.mische(T.z.filter(function (x) { return x !== d && x.gruppe === d.gruppe; })).sort(function (p, q) { return Math.min(6, Math.abs(p.nr - d.nr)) - Math.min(6, Math.abs(q.nr - d.nr)); });
      a.richtig = d[feld]; a.wahl = KO.mische([a.richtig].concat(nah.slice(0, 3).map(function (x) { return x[feld]; })));
    }
    else if (art === "zahlTipp") a.tipp = "";
    return a;
  },
  // Stellt die Aufgaben einer Übung zusammen. n = 0 heißt alles.
  baue: function (T, art, n) {
    var self = this, aus = [], m = KO.mische.bind(KO);
    var lang = function (min) { return T.s.filter(function (d) { return KO.teile(d.ko).length >= min; }); };
    var nimm = function (a, liste, anzahl) { m(liste).slice(0, anzahl).forEach(function (d) { aus.push(self.aufgabe(a, d, T)); }); };
    if (art === "wort" || art === "wortUm" || art === "raten") nimm(art, T.w, n || T.w.length);
    else if (art === "silben" || art === "diktat") nimm(art, this.legbare(T), n || 999);
    else if (art === "form") nimm(art, T.f, n || 40);
    else if (art === "zahlLies" || art === "zahlHoer" || art === "zahlTipp") nimm(art, T.z, n || 999);
    else if (art === "runde") return this.baueRunde(T, n);
    else if (art === "hoer" || art === "karte") nimm(art, T.w.concat(T.s), n || 999);
    else if (art === "luecke") nimm(art, lang(2), n || 999);
    else if (art === "bau") nimm(art, lang(3), n || 999);
    else if (art === "gram") nimm(art, T.g, n || 999);
    else {
      // Gemischt: jeder Eintrag höchstens einmal, die Art je Eintrag gelost; Anteile ungefähr Wörter 45 %, Sätze 35 %, Grammatik 20 %
      var w = m(T.w), s = m(T.s), g = m(T.g), gesamt = n || (w.length + s.length + g.length);
      var nw = Math.round(gesamt * 0.45), ng = Math.round(gesamt * 0.2), ns = gesamt - nw - ng;
      if (!n) { nw = w.length; ns = s.length; ng = g.length; }
      // was eine Gruppe nicht hergibt, bekommen die anderen
      var fehlt = Math.max(0, nw - w.length) + Math.max(0, ns - s.length) + Math.max(0, ng - g.length);
      nw = Math.min(nw, w.length); ns = Math.min(ns, s.length); ng = Math.min(ng, g.length);
      while (fehlt > 0 && (nw < w.length || ns < s.length || ng < g.length)) {
        if (nw < w.length) { nw++; fehlt--; } if (fehlt > 0 && ns < s.length) { ns++; fehlt--; } if (fehlt > 0 && ng < g.length) { ng++; fehlt--; }
      }
      w.slice(0, nw).forEach(function (d, i) { var a = ["wort", "silben", "wortUm", "hoer", "diktat"][i % 5]; if ((a === "silben" || a === "diktat") && !self.legbar(d)) a = "wort"; aus.push(self.aufgabe(a, d, T)); });
      s.slice(0, ns).forEach(function (d, i) {
        var t = KO.teile(d.ko).length, a = ["luecke", "bau", "hoer"][i % 3];
        if (a === "bau" && t < 3) a = "luecke"; if (a === "luecke" && t < 2) a = "hoer";
        aus.push(self.aufgabe(a, d, T));
      });
      g.slice(0, ng).forEach(function (d) { aus.push(self.aufgabe("gram", d, T)); });
      aus = m(aus);
    }
    return aus;
  },
  // letztes Ergebnis je Thema
  ergebnis: function (id) { return (KO.stand.ueb || {})[id] || null; },
  vorTagen: function (tag) { var n = KO.heute() - tag; return n <= 0 ? "heute" : n === 1 ? "gestern" : "vor " + n + " Tagen"; }
};

// ================= Ansicht: Themenliste =================
UI.uebStufe = ""; UI.uebSuche = ""; UI.themaId = ""; UI.ueb = null;

UI.themaZeile = function (id, nr, titel, unter) {
  var e = this.esc, r = UE.ergebnis(id), lek = !!KO.lektionen[id];
  return '<button class="zeile lek" data-akt="thema" data-id="' + e(id) + '"><span class="nr">' + nr + '</span><span class="mitte"><b>' + e(titel) + '</b><span class="d kurz">' + e(unter) + '</span></span>' +
    '<span class="rechts">' + (lek ? this.stempelPunkte(id) : "") + '<span' + (r ? ' title="zuletzt geübt ' + UE.vorTagen(r.t) + '"' : "") + '>' + (r ? r.r + " / " + r.g : lek ? "" : "›") + '</span></span></button>';
};
UI.themenListe = function () {
  var q = this.uebSuche.trim().toLowerCase(), stufe = this.uebStufe, self = this, e = this.esc, h = "";
  if (!q && !stufe) {
    var gem = UE.thema("gemerkt"), schwer = UE.thema("schwer"), z = "";
    if (gem.w.length + gem.s.length) z += this.themaZeile("gemerkt", "★", "Gemerkt", (gem.w.length + gem.s.length) + " Wörter und Sätze mit Stern");
    if (schwer.w.length + schwer.s.length) z += this.themaZeile("schwer", "!", "Schwierige Karten", (schwer.w.length + schwer.s.length) + " Wörter und Sätze, die du öfter nicht gewusst hast");
    z += this.themaZeile("grund", "G", "Grammatik: Grundlagen", "Partikeln, Gegenwart, Sprechstufen, Bindeformen …");
    h += '<div class="liste">' + z + '</div>';
  }
  KO.bloecke.forEach(function (b) {
    if (stufe && b.stufe !== stufe) return;
    var z = b.lektionen.filter(function (l) {
      if (!q) return true;
      var text = l.titel + " " + (l.notiz || []).map(function (n) { return n[0] + " " + n[1]; }).join(" ") + " " + (KO.gespraech[l.id] ? KO.gespraech[l.id].titel : "") + " " + l.dinge.map(function (d) { return d.ko + " " + d.de; }).join(" ");
      return text.toLowerCase().indexOf(q) >= 0;
    }).map(function (l) { return self.themaZeile(l.id, l.nr, l.titel, (l.notiz || []).map(function (n) { return n[0]; }).join(" · ")); }).join("");
    if (z) h += '<h2>' + e(b.titel) + '</h2><div class="liste">' + z + '</div>';
  });
  return h || '<p class="klein">Kein Thema gefunden.</p>';
};
UI.male_ueben = function () {
  var e = this.esc, self = this, stufen = [""];
  KO.bloecke.forEach(function (b) { if (stufen.indexOf(b.stufe) < 0) stufen.push(b.stufe); });
  this.el("v-ueben").innerHTML = '<h1>Üben</h1>' + this.werkKacheln() + '<h2>Nach Thema</h2>' +
    '<div class="reiter" id="uStufen">' + stufen.map(function (s) { return '<button data-akt="uebStufe" data-s="' + s + '"' + (self.uebStufe === s ? ' class="an" aria-pressed="true"' : ' aria-pressed="false"') + '>' + (s || "Alle") + '</button>'; }).join("") + '</div>' +
    '<input id="uSuch" type="search" placeholder="Thema suchen, z. B. Arzt, Büro, 병원, weil" value="' + e(this.uebSuche) + '" autocomplete="off" aria-label="Thema suchen"><div id="uListe" style="margin-top:12px">' + this.themenListe() + '</div>' +
    '<p class="klein">Üben ändert die Abstände der Lernkarten nicht. Rechts stehen die Stempel der Lektion und dein letztes Ergebnis.</p>';
  var s = this.el("uSuch");
  s.oninput = function () { self.uebSuche = s.value; self.el("uListe").innerHTML = self.themenListe(); };
};

// ================= Ansicht: ein Thema =================
UI.male_thema = function () {
  var T = UE.thema(this.themaId), e = this.esc, E = KO.stand.einst;
  if (!T) { this.zeig("ueben"); return; }
  var r = UE.ergebnis(T.id), teile = [];
  if (T.w.length) teile.push(T.w.length + (T.w.length === 1 ? " Wort" : " Wörter"));
  if (T.s.length) teile.push(T.s.length + (T.s.length === 1 ? " Satz" : " Sätze"));
  if (T.g.length) teile.push(T.g.length + " Grammatikbeispiele");
  var zurueck = T.werk ? '<button class="link" data-akt="werk" data-stelle="1" data-id="' + T.werk + '">‹ ' + e(UE.WERK[T.werk].titel) + '</button>' : '<button class="link" data-akt="nav" data-stelle="1" data-ziel="ueben">‹ Üben</button>';
  if (T.z && T.z.length) teile.push(T.z.length + " Beispiele");
  if (T.f && T.f.length) teile.push(T.f.length + " Wörter zum Beugen");
  var h = zurueck + (T.lek ? '<div class="etikett"><span class="stufe">' + KO.stufeVon(T.lek.id) + '</span> Lektion ' + T.lek.nr + (T.regel ? ' · ' + e(T.lek.titel) : "") + '</div>' : "") + '<h1 class="regeltitel">' + this.koText(T.titel) + '</h1>' +
    '<p class="klein">' + (teile.join(" · ") || "Hier gibt es noch nichts zu üben.") + (r ? '<br>Zuletzt geübt: ' + UE.vorTagen(r.t) + ', ' + r.r + ' von ' + r.g + ' auf Anhieb richtig.' : "") + '</p>';
  if (T.lek && !T.regel) h += this.stempelReihe(T.lek.id);
  if (T.kopf) h += T.kopf;
  var arten = UE.ARTEN.filter(function (a) { return UE.moeglich(T, a[0]); }), self = this;
  var kachel = function (a) {
    var best = KO.stand.best[T.id + ":" + a[0]], zus = a[0] === "paare" && best ? "Bestzeit " + self.zeitText(best) : a[0] === "blitz" && best ? "Bestwert " + best : a[0] === "gespraech" ? KO.gespraech[T.lek.id].titel : a[2];
    return '<button class="ka" data-akt="uebStart" data-art="' + a[0] + '"><i lang="ko">' + a[3] + '</i><b>' + a[1] + '</b><span>' + e(zus) + '</span></button>';
  };
  var sp = arten.filter(function (a) { return UE.SPIELERISCH.indexOf(a[0]) >= 0; }), ge = arten.filter(function (a) { return UE.SPIELERISCH.indexOf(a[0]) < 0; });
  if (arten.length === 1) h += '<button class="haupt" data-akt="uebStart" data-art="' + arten[0][0] + '">' + arten[0][1] + ' üben</button>';
  else if (sp.length) h += (ge.length ? '<h2>Spielerisch</h2>' : "") + '<div class="kacheln">' + sp.map(kachel).join("") + '</div>';
  if (ge.length) h += (sp.length ? '<h2>Gezielt</h2>' : "") + '<div class="kacheln">' + ge.map(kachel).join("") + '</div>';
  if (arten.length) h += '<div class="umschalter laenge"><span>Aufgaben</span>' + UE.LAENGEN.map(function (l) { return '<button data-akt="uebLaenge" data-n="' + l[0] + '"' + (E.ul === l[0] ? ' class="an" aria-pressed="true"' : ' aria-pressed="false"') + '>' + l[1] + '</button>'; }).join("") + '</div>';
  if (T.lek) h += '<div class="knopfzeile"><button class="neben" data-akt="lektion" data-id="' + T.lek.id + '">Wörter und Sätze ansehen</button>' +
    (T.regel ? '<button class="neben" data-akt="regel" data-id="' + e(T.regel) + '">Erklärung der Regel</button>' : "") + '</div>';
  if (T.fuss) h += T.fuss;
  this.el("v-thema").innerHTML = h;
};

// ================= Übung =================
UI.starteUebung = function (themaId, art, liste) {
  var T = UE.thema(themaId), nach = !!liste;                 // nach: Nachübung nur der Fehler, zählt nicht als Ergebnis des Themas
  if (!T) return;
  if (!liste && this.SPIEL[art]) { this.themaId = themaId; this.SPIEL[art].call(this, T); return; }
  liste = liste || UE.baue(T, art, art === "runde" ? 10 : KO.stand.einst.ul);
  if (!liste.length) return;
  this.themaId = themaId;
  this.ueb = { thema: T, art: art, nach: nach, schlange: liste, gesamt: liste.length, fertig: 0, anhieb: 0, fehler: [], gewusst: [], jetzt: null, kat: {} };
  this.zeig("uebung");
  this.uebNaechste();
};
UI.uebNaechste = function () {
  var U = this.ueb, a = U.schlange.shift();
  if (!a) { this.uebEnde(); return; }
  U.jetzt = a; a.geloest = false; a.offen = false;
  this.maleUebung();
};
UI.uebEtikett = function (a) {
  var name = { wort: "Bedeutung wählen", wortUm: "Deutsch → Koreanisch", hoer: "Hören", luecke: "Lücke füllen", bau: "Satz bauen", gram: "Grammatik", karte: a.d.typ === "s" ? "Satz verstehen" : "Koreanisch → Deutsch",
    silben: "Aus Silben legen", diktat: "Diktat", form: "Verbform legen", raten: a.d.her ? "Lehnwort erraten" : "Wort erraten", zahlLies: "Zahl lesen", zahlHoer: "Zahl hören", zahlTipp: "Betrag eintippen" }[a.art];
  return (a.wdh ? "Noch einmal · " : "") + name;
};
UI.maleUebung = function () {
  var U = this.ueb, a = U.jetzt, d = a.d, x = this.esc, gesamt = U.fertig + U.schlange.length + 1;
  var h = this.ueKopf("uebAbbruch", U.fertig, gesamt, d.typ === "w" || d.typ === "s" ? d : null) +
    '<div class="etikett">' + x(this.uebEtikett(a)) + ' <span class="thema">· ' + x(U.thema.titel) + '</span></div><div class="flaeche">';
  var koGross = '<div class="ko' + (d.typ === "w" ? "" : " satz") + '" lang="ko">' + x(d.ko) + '</div>' + (d.form ? '<div class="form">höflich: <span lang="ko">' + x(d.form) + '</span></div>' : "");
  var wahl = function (klasse, sprache) {
    return '<div class="wahl ' + klasse + '">' + a.wahl.map(function (w, i) {
      var k = !a.geloest ? "" : w === a.richtig ? " gut" : i === a.gewaehlt ? " schlecht" : " blass";
      return '<button' + (sprache ? ' lang="ko"' : "") + ' class="' + k + '" data-akt="uebWahl" data-nr="' + i + '"' + (a.geloest ? " disabled" : "") + '><kbd>' + (i + 1) + '</kbd>' + x(w) + '</button>';
    }).join("") + '</div>';
  };
  var loesung = this.woertlich(d) + (d.hin ? '<div class="wl">' + this.koText(d.hin) + '</div>' : "") + this.tonKnoepfe(d);
  if (a.art === "wort") h += koGross + (d.zusatz ? '<div class="zusatz">' + x(d.zusatz) + '</div>' : "") + this.tonKnoepfe(d) + wahl("de");
  else if (a.art === "hoer") h += (a.geloest ? koGross : '<div class="frage">Was hörst du?</div>') + this.tonKnoepfe(d) + wahl("de");
  else if (a.art === "wortUm") h += '<div class="de gross">' + x(d.de) + '</div>' + (d.zusatz ? '<div class="zusatz">' + x(d.zusatz) + '</div>' : "") + wahl(d.typ === "s" ? "de" : "", true) + (a.geloest ? this.tonKnoepfe(d) : "");
  else if (a.art === "luecke") {
    h += '<div class="de">' + x(d.de) + '</div><div class="ko satz" lang="ko">' + a.L.teile.map(function (t, i) {
      if (i !== a.L.nr) return x(t);
      return (a.geloest ? '<b class="' + (a.ok ? "gut" : "schlecht") + '">' + x(a.L.richtig) + '</b>' : '<span class="leer"></span>') + x(t.slice(KO.ohneZeichen(t).length));
    }).join(" ") + '</div>' + wahl("", true) + (a.geloest ? loesung : "");
  } else if (a.art === "gram") {
    h += '<div class="de">' + x(d.de) + '</div><div class="ko satz" lang="ko">' + x(a.vor) + (a.geloest ? '<b class="' + (a.ok ? "gut" : "schlecht") + '">' + x(a.richtig) + '</b>' : '<span class="leer"></span>') + x(a.nach) + '</div>' +
      wahl("", true) + (a.geloest ? loesung : "");
  } else if (a.art === "bau") {
    h += '<div class="de">' + x(d.de) + '</div>';
    if (!a.geloest) {
      h += '<div class="reihe ziel">' + (a.gelegt.length ? a.gelegt.map(function (nr) { return '<button lang="ko" data-akt="uebZurueck" data-nr="' + nr + '">' + x(a.B.steine[nr]) + '</button>'; }).join("") : '<span class="klein">Tippe die Teile in der richtigen Reihenfolge an.</span>') + '</div>' +
        '<div class="reihe">' + a.B.steine.map(function (s, nr) { return '<button lang="ko" data-akt="uebStein" data-nr="' + nr + '"' + (a.gelegt.indexOf(nr) >= 0 ? ' disabled' : "") + '>' + x(s) + '</button>'; }).join("") + '</div>';
    } else {
      h += '<div class="ko satz ' + (a.ok ? "gut" : "schlecht") + '" lang="ko">' + x(a.gelegt.map(function (nr) { return a.B.steine[nr]; }).join(" ")) + '</div>' +
        (a.ok ? "" : '<div class="klein">Richtig:</div><div class="ko satz" lang="ko">' + x(d.ko) + '</div>') + loesung;
    }
  } else if (a.art === "silben") {
    h += '<div class="de gross">' + x(d.de) + '</div>' + (d.zusatz ? '<div class="zusatz">' + x(d.zusatz) + '</div>' : "") + this.legeFeld(a.S, a.gelegt, a.geloest, a.ok, "uebLege", "uebLegeWeg") +
      (a.geloest ? (a.ok ? "" : '<div class="klein">Richtig:</div><div class="ko" lang="ko">' + x(d.ko) + '</div>') + (d.zer ? '<div class="wl">' + x(d.zer) + '</div>' : "") + this.tonKnoepfe(d) : "");
  } else if (a.art === "diktat") {
    h += '<div class="frage">Was hörst du?</div>' + this.tonKnoepfe(d) + this.legeFeld(a.S, a.gelegt, a.geloest, a.ok, "uebLege", "uebLegeWeg") +
      (a.geloest ? (a.ok ? "" : '<div class="klein">Richtig:</div><div class="ko" lang="ko">' + x(d.ko) + '</div>') + '<div class="de">' + x(d.de) + '</div>' : "");
  } else if (a.art === "form") {
    h += '<div class="fkopf"><span class="ko" lang="ko">' + x(d.grundform) + '</span><span class="klein">' + x(d.wortDe) + '</span></div><div class="fziel"><b>' + x(d.formName) + '</b><span lang="ko">' + x(d.endung) + '</span></div>' +
      this.legeFeld(a.S, a.gelegt, a.geloest, a.ok, "uebLege", "uebLegeWeg", d.rest) +
      (a.geloest ? (a.ok ? "" : '<div class="klein">Richtig:</div><div class="ko" lang="ko">' + x(d.ko) + '</div>') + (d.art ? '<div class="wl">' + this.koText(this.ART_HINWEIS[d.art]) + '</div>' : "") + (KO.ton.koreanischeStimme() ? this.tonKnoepfe(d) : "") : "");
  } else if (a.art === "raten") {
    h += '<div class="ko" lang="ko">' + (d.silbe ? x(d.ko).replace(d.silbe, '<b class="m">' + d.silbe + '</b>') : x(d.ko)) + '</div>' + (d.zer ? '<div class="zer">' + x(d.zer) + '</div>' : a.geloest && d.her ? '<div class="zer">' + x(d.her) + '</div>' : '<div class="frage">Lies laut mit.</div>') + this.tonKnoepfe(d) + wahl("de");
  } else if (a.art === "zahlLies") h += '<div class="zahlgross">' + x(d.de) + '</div>' + wahl("de zk", true) + (a.geloest ? this.tonKnoepfe(d) : "");
  else if (a.art === "zahlHoer") h += '<div class="frage">Welche Zahl hörst du?</div>' + this.tonKnoepfe(d) + (a.geloest ? '<div class="ko satz" lang="ko">' + x(d.ko) + '</div>' : "") + wahl("");
  else if (a.art === "zahlTipp") {
    h += '<div class="frage">Wie viel kostet es?</div>' + this.tonKnoepfe(d) + '<div class="zahlgross' + (a.geloest ? (a.ok ? " gut" : " schlecht") : "") + '">' + (a.tipp ? KO.zahlwort.punkt(a.tipp) : "–") + ' ₩</div>' +
      (a.geloest ? (a.ok ? "" : '<div class="klein">Richtig: ' + x(d.de) + '</div>') + '<div class="ko satz" lang="ko">' + x(d.ko) + '</div>' : '<div class="block">' + ["1", "2", "3", "4", "5", "6", "7", "8", "9", "000", "0", "⌫"].map(function (z) { return '<button data-akt="uebZiffer" data-z="' + z + '"' + (z === "⌫" ? ' aria-label="Letzte Ziffer löschen"' : "") + '>' + z + '</button>'; }).join("") + '</div>');
  } else {                                                   // karte
    h += koGross + (d.zusatz ? '<div class="zusatz">' + x(d.zusatz) + '</div>' : "") + (a.offen ? '<hr><div class="de">' + x(d.de) + '</div>' + this.woertlich(d) : "") + this.tonKnoepfe(d);
  }
  h += '</div><div class="fusszone' + (a.art === "karte" || a.art === "zahlTipp" ? " flach" : "") + '">' + (a.geloest && a.art !== "karte" ? this.urteil(a.ok) : "") + '<div class="knoepfe">';
  if (a.art === "karte") h += a.offen ? '<button class="schlecht" data-akt="uebSelbst" data-ok="0">Nicht gewusst</button><button class="gut" data-akt="uebSelbst" data-ok="1">Gewusst</button>' : '<button class="haupt" data-akt="uebAuf">Aufdecken</button>';
  else if (a.art === "zahlTipp" && !a.geloest) h += '<button class="haupt" data-akt="uebTippFertig"' + (a.tipp ? "" : " disabled") + '>Prüfen</button>';
  else if (a.geloest) {
    if (!a.ok && (a.art === "bau" || a.art === "gram")) h += '<button data-akt="uebDoch">Meine Antwort<small>stimmt auch</small></button>';
    h += '<button class="haupt" data-akt="uebWeiter">Weiter</button>';
  }
  h += '</div></div>';
  this.el("v-uebung").innerHTML = h;
  // Ton: beim Hören sofort; beim Lesen eines koreanischen Worts, wenn "Ton automatisch" an ist; sonst nach der Antwort
  var sofort = !a.geloest && (a.art === "hoer" || ((a.art === "diktat" || a.art === "zahlHoer" || a.art === "zahlTipp") && !(a.gelegt && a.gelegt.length) && !a.tipp) || ((a.art === "wort" || a.art === "karte" || a.art === "raten") && !a.offen && KO.stand.einst.auto));
  var danach = a.geloest && !/^(wort|hoer|raten|diktat|zahlHoer|zahlTipp|karte)$/.test(a.art) && KO.stand.einst.auto && (a.art !== "form" || !!KO.ton.koreanischeStimme());
  if ((sofort && !a.gespielt) || danach) { a.gespielt = true; KO.ton.spiele(d); }
};
UI.uebGeloest = function (ok) {
  var U = this.ueb, a = U.jetzt;
  a.geloest = true; a.ok = ok;
  this.maleUebung();
  if (ok && KO.stand.einst.weiter) { var self = this; setTimeout(function () { if (self.ueb === U && U.jetzt === a) self.uebWeiter(); }, 1300); }
};
UI.uebWeiter = function () {
  var U = this.ueb, a = U.jetzt;
  if (!a.wdh) {
    var kat = UE.kategorie(a), K = U.kat[kat] || (U.kat[kat] = { g: 0, r: 0 }); K.g++; if (a.ok) K.r++;
    if (a.ok) { U.anhieb++; U.gewusst.push(a.d); } else U.fehler.push(a.d);
  }
  if (a.ok) U.fertig++;
  else {                                                     // Falsches kommt nach ein paar anderen Aufgaben noch einmal, neu gemischt
    var neu = UE.aufgabe(a.art, a.d, U.thema); neu.wdh = true;
    U.schlange.splice(Math.min(4, U.schlange.length), 0, neu);
  }
  this.uebNaechste();
};
UI.uebEnde = function () {
  var U = this.ueb, T = U.thema, e = this.esc, self = this, quote = U.gesamt ? U.anhieb / U.gesamt : 0, runde = T.id === "runde", neue = [];
  if (!U.nach) { KO.stand.ueb[T.id] = { t: KO.heute(), r: U.anhieb, g: U.gesamt }; if (T.lek && !T.regel) neue = this.stempelPruefen(T, U.kat); KO.speichere(); }
  var h = '<h1>' + (quote === 1 ? '<span lang="ko">완벽해요!</span> Alles richtig' : quote >= 0.8 ? '<span lang="ko">잘했어요!</span> Gut gemacht' : 'Übung fertig') + '</h1>' + this.neueStempel(neue) +
    '<div class="karte"><div class="etikett" style="margin-top:0">' + e(T.titel) + '</div><div class="zahlen"><div><b>' + U.anhieb + ' / ' + U.gesamt + '</b><span>auf Anhieb richtig</span></div><div><b>' + U.fehler.length + '</b><span>noch einmal gebraucht</span></div></div>';
  if (U.fehler.length && !runde) h += '<button class="haupt" data-akt="uebFehler">' + (U.fehler.length === 1 ? "Den einen Fehler" : "Die " + U.fehler.length + " Fehler") + ' noch einmal üben</button>';
  if (runde) h += '<button class="haupt" data-akt="uebRunde">Noch eine Runde</button><button class="neben" data-akt="nav" data-ziel="heute">Zur Übersicht</button>';
  else {
    h += '<button class="' + (U.fehler.length ? "neben" : "haupt") + '" data-akt="uebNochmal">Nochmal, neu gemischt</button><button class="neben" data-akt="thema" data-id="' + e(T.id) + '">Andere Übung zu diesem Thema</button>';
    var folge = Object.keys(KO.lektionen), i = T.lek && !T.regel ? folge.indexOf(T.lek.id) : -1;
    if (i >= 0 && folge[i + 1]) h += '<button class="neben" data-akt="thema" data-id="' + folge[i + 1] + '">Nächstes Thema: ' + e(KO.lektionen[folge[i + 1]].titel) + '</button>';
    h += T.werk ? '<button class="neben" data-akt="werk" data-id="' + T.werk + '">Zurück zu: ' + e(UE.WERK[T.werk].titel) + '</button>' : '<button class="neben" data-akt="nav" data-ziel="ueben">Zur Themenliste</button>';
  }
  h += '</div>';
  // Was auf Anhieb gewusst wurde und noch keine Lernkarte ist, lässt sich als bekannt eintragen (dann kommt es nicht mehr als neue Karte)
  var neuBekannt = U.gewusst.filter(function (d) { return KO.dinge[d.id] && !KO.gelernt(d); });
  if (neuBekannt.length) {
    U.neuBekannt = neuBekannt.map(function (d) { return d.id; });
    h += '<div class="karte hinweis"><b>' + neuBekannt.length + (neuBekannt.length === 1 ? " Eintrag, den" : " Einträge, die") + ' du auf Anhieb wusstest, ' + (neuBekannt.length === 1 ? "ist" : "sind") + ' noch nicht in deinen Lernkarten.</b>' +
      '<p class="klein">Als bekannt eingetragen kommen sie in der Lerneinheit nicht mehr als neue Karten, sondern werden in ein bis drei Wochen einmal nachgeprüft. Wer das nicht will, lässt es einfach.</p>' +
      '<button class="neben" data-akt="uebBekannt">Als bekannt eintragen</button></div>';
  }
  if (U.fehler.length) h += '<h2>Noch einmal ansehen</h2><div class="liste">' + U.fehler.map(function (d) {
    if (d.typ === "f") return '<div class="zeile ding"><span class="mitte"><span class="k" lang="ko">' + e(d.grundform) + ' → ' + e(d.ko) + '</span><span class="d">' + e(d.de) + '</span></span></div>';
    if (d.typ === "z") return '<div class="zeile ding"><button class="spiel" data-akt="ton" data-id="' + d.id + '" aria-label="Anhören">▶</button><span class="mitte"><span class="k" lang="ko">' + e(d.ko) + '</span><span class="d">' + e(d.de) + '</span></span></div>';
    return d.typ === "g" ? '<div class="zeile ding"><button class="spiel" data-akt="ton" data-id="' + d.id + '" aria-label="Anhören">▶</button><span class="mitte"><span class="k" lang="ko">' + self.markiere(d.roh) + '</span><span class="d">' + e(d.de) + '</span></span></div>' : self.dingZeile(d);
  }).join("") + '</div>';
  U.jetzt = null;
  this.el("v-uebung").innerHTML = h;
  window.scrollTo(0, 0);
};
UI.uebTaste = function (ev) {
  var U = this.ueb;
  if (!U || !U.jetzt || this.el("v-uebung").hidden || /INPUT|TEXTAREA|SELECT/.test(ev.target.tagName) || ev.ctrlKey || ev.metaKey || ev.altKey) return;
  var k = ev.key, box = this.el("v-uebung"), haupt = box.querySelector(".knoepfe .haupt");
  if (k === " " || k === "Enter") { ev.preventDefault(); if (haupt) haupt.click(); else { var g = box.querySelector('.knoepfe [data-ok="1"]'); if (g) g.click(); } }
  else if (U.jetzt.art === "zahlTipp" && !U.jetzt.geloest && (/^[0-9]$/.test(k) || k === "Backspace")) { ev.preventDefault(); this.tippe(k === "Backspace" ? "⌫" : k); }
  else if (k === "Backspace" && U.jetzt.gelegt && U.jetzt.gelegt.length && !U.jetzt.geloest) { ev.preventDefault(); U.jetzt.gelegt.pop(); this.maleUebung(); }
  else if (/^[1-9]$/.test(k) && U.jetzt.S && !U.jetzt.geloest) { var st = box.querySelectorAll(".steine button")[+k - 1]; if (st && !st.disabled) st.click(); }
  else if (k >= "1" && k <= "4") {
    var b = box.querySelectorAll(".wahl button")[+k - 1] || (U.jetzt.art === "karte" ? box.querySelector('.knoepfe [data-ok="' + (k === "1" ? 0 : 1) + '"]') : null);
    if (b && !b.disabled) b.click();
  } else if (k === "a" || k === "A") KO.ton.spiele(U.jetzt.d);
};
document.addEventListener("keydown", function (ev) { UI.uebTaste(ev); });

UI.tippe = function (z) {
  var a = this.ueb.jetzt; if (a.geloest) return;
  if (z === "⌫") a.tipp = a.tipp.slice(0, -1); else if ((a.tipp + z).length <= 9) a.tipp = (a.tipp + z).replace(/^0+/, "");
  this.maleUebung();
};
// Feld zum Legen: oben die gelegten Silben (antippen nimmt sie zurück), unten die Steine; rest = fester Teil dahinter („ 거예요“)
UI.legeFeld = function (S, gelegt, geloest, ok, akt, weg, rest) {
  var x = this.esc, h = '<div class="lege' + (geloest ? (ok ? " gut" : " schlecht") : "") + '">';
  for (var i = 0; i < S.richtig.length; i++) h += gelegt[i] === undefined ? '<span class="fach"></span>' : '<button class="fach voll" lang="ko" data-akt="' + weg + '" data-nr="' + gelegt[i] + '"' + (geloest ? " disabled" : "") + '>' + x(S.steine[gelegt[i]]) + '</button>';
  h += (rest ? '<span class="rest" lang="ko">' + x(rest) + '</span>' : "") + '</div>';
  if (!geloest) h += '<div class="steine">' + S.steine.map(function (s, nr) { return '<button lang="ko" data-akt="' + akt + '" data-nr="' + nr + '"' + (gelegt.indexOf(nr) >= 0 ? " disabled" : "") + '>' + x(s) + '</button>'; }).join("") + '</div>';
  return h;
};

// ================= Aktionen =================
(function (A) {
  A.thema = function (e) { this.brichAb(); this.themaId = e.getAttribute("data-id"); this.zeig("thema"); };
  A.uebStufe = function (e) { this.uebStufe = e.getAttribute("data-s"); this.male_ueben(); };
  A.uebLaenge = function (e) { KO.stand.einst.ul = parseInt(e.getAttribute("data-n"), 10) || 0; KO.speichere(); this.male_thema(); };
  A.uebStart = function (e) { this.starteUebung(this.themaId, e.getAttribute("data-art")); };
  A.regelUeben = function (e) { this.starteUebung("r:" + e.getAttribute("data-id"), "gram"); };
  A.uebAbbruch = function () { var id = this.ueb ? this.ueb.thema.id : this.themaId; this.brichAb(); if (id === "runde") { this.zeig("heute"); return; } this.themaId = id; this.zeig("thema"); };
  A.uebLege = function (e) { var a = this.ueb.jetzt; if (a.geloest) return; a.gelegt.push(parseInt(e.getAttribute("data-nr"), 10)); if (a.gelegt.length === a.S.richtig.length) this.uebGeloest(UE.gelegtRichtig(a.S, a.gelegt)); else this.maleUebung(); };
  A.uebLegeWeg = function (e) { var a = this.ueb.jetzt, nr = parseInt(e.getAttribute("data-nr"), 10); a.gelegt = a.gelegt.filter(function (x) { return x !== nr; }); this.maleUebung(); };
  A.uebZiffer = function (e) { this.tippe(e.getAttribute("data-z")); };
  A.uebTippFertig = function () { var a = this.ueb.jetzt; if (a.tipp && !a.geloest) this.uebGeloest(a.tipp === a.d.ziffern); };
  A.uebWahl = function (e) { var a = this.ueb.jetzt; if (a.geloest) return; a.gewaehlt = parseInt(e.getAttribute("data-nr"), 10); this.uebGeloest(a.wahl[a.gewaehlt] === a.richtig); };
  A.uebStein = function (e) {
    var a = this.ueb.jetzt; a.gelegt.push(parseInt(e.getAttribute("data-nr"), 10));
    if (a.gelegt.length === a.B.steine.length) this.uebGeloest(a.gelegt.map(function (nr) { return a.B.steine[nr]; }).join(" ") === a.B.richtig.join(" "));
    else this.maleUebung();
  };
  A.uebZurueck = function (e) { var a = this.ueb.jetzt, nr = parseInt(e.getAttribute("data-nr"), 10); a.gelegt = a.gelegt.filter(function (x) { return x !== nr; }); this.maleUebung(); };
  A.uebAuf = function () { this.ueb.jetzt.offen = true; this.maleUebung(); };
  A.uebSelbst = function (e) { var a = this.ueb.jetzt; a.geloest = true; a.ok = e.getAttribute("data-ok") === "1"; this.uebWeiter(); };
  A.uebWeiter = function () { this.uebWeiter(); };
  A.uebDoch = function () { this.ueb.jetzt.ok = true; this.uebWeiter(); };
  A.uebNochmal = function () { this.starteUebung(this.ueb.thema.id, this.ueb.art); };
  A.uebFehler = function () {
    var U = this.ueb, T = U.thema, art = U.art;
    var liste = KO.mische(U.fehler).map(function (d) {
      var a = art !== "misch" ? (art === "silben" || art === "diktat") && !UE.legbar(d) ? "wort" : art : d.typ === "g" ? "gram" : d.typ === "w" ? "wort" : KO.teile(d.ko).length >= 2 ? "luecke" : "hoer";
      return UE.aufgabe(a, d, T);
    });
    this.starteUebung(T.id, art, liste);
  };
  A.uebBekannt = function (e) {
    var n = KO.hakeAb(this.ueb.neuBekannt || []);
    e.disabled = true; e.textContent = "Eingetragen (" + n + " Lernkarten)";
  };
})(UI.akt);
