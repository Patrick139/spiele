// regel.js — Ansichten des Grammatikteils: Liste (nach Stufe, Lektion oder Zweck) und Regelseite. Ergänzt das globale Objekt UI; nach ansicht.js laden.
//
// Eine Regelseite besteht aus: Titel (deutsch) und Form (koreanisch), Merksatz, Bauplan (daten/bauplan.js), Formen-Baukasten zum Ausprobieren
// (js/formen.js, wo es eine passende Form gibt), Einzelheiten nach Stichworten, Beispielen zum Anhören und drei Prüfaufgaben.
UI.gStufe = ""; UI.gOrdnung = "zweck"; UI.gSuche = ""; UI.gOffen = {}; UI.bspDeutsch = true; UI.kastenWort = "먹다"; UI.gt = null;

UI.markiere = function (roh) { return this.esc(roh).replace(/\[([^\]]*)\]/g, '<b class="m">$1</b>'); };
// koreanische Stellen in einem deutschen Erklärtext hervorheben und beisammenhalten
UI.KO_STELLE = /-?(?:\((?:으|이)\)|[\uac00-\ud7a3\u3131-\u3163])(?:\((?:으|이)\)|[\uac00-\ud7a3\u3131-\u3163]|\/(?=-?[\uac00-\ud7a3\u3131-\u3163(])-?)*[?!]?(?: (?:[\uac00-\ud7a3]+[?!]?))*/g;
UI.koText = function (t) { return this.esc(t).replace(this.KO_STELLE, function (x) { return '<span class="kt' + (x.length <= 14 ? " eng" : "") + '" lang="ko">' + x + '</span>'; }); };
UI.lektionsNr = function (lekId) { return KO.lektionen[lekId].nr; };
// „Höfliche Gegenwart: -아요 / -어요“ → deutscher Name und koreanische Form getrennt
UI.titelTeile = function (titel) {
  var i = titel.indexOf(": "), k = /[\uac00-\ud7a3\u3131-\u3163]/;
  if (i > 0 && k.test(titel.slice(i + 2)) && !k.test(titel.slice(0, i))) return { de: titel.slice(0, i), ko: titel.slice(i + 2) };
  return { de: titel, ko: "" };
};
UI.regelKopf = function (r, el) { var t = this.titelTeile(r.titel); return '<' + el + '>' + this.koText(t.de) + '</' + el + '>' + (t.ko ? '<span class="formz" lang="ko">' + this.esc(t.ko) + '</span>' : ""); };
UI.regelZeile = function (r) {
  var e = this.esc, erg = (KO.stand.ueb || {})["r:" + r.id], an = KO.stand.gram[r.id], fest = erg && erg.r / erg.g >= 0.8, t = this.titelTeile(r.titel);
  return '<button class="zeile regelz" data-akt="regel" data-id="' + r.id + '"><span class="mitte"><b>' + this.koText(t.de) + '</b><span class="d"' + (r.art === "regel" ? ' lang="ko"' : "") + '>' + e(t.ko || (r.art === "regel" ? r.kurzBsp : r.kurz)) + '</span></span>' +
    '<span class="punkt' + (fest ? " fest" : an ? " an" : "") + '" title="' + (fest ? "sitzt" : an ? "angesehen" : "noch nicht angesehen") + '">' + (fest ? "✓" : "") + '</span><span class="pfeil" aria-hidden="true">›</span></button>';
};
UI.gGruppe = function (kennung, titel, kurz, liste) {
  var self = this, an = liste.filter(function (r) { return KO.stand.gram[r.id]; }).length, offen = this.gOffen[kennung] || this.gSuche.trim();
  return '<details class="gruppe" data-g="' + kennung + '"' + (offen ? " open" : "") + '><summary><span class="mitte"><b>' + this.esc(titel) + '</b>' + (kurz ? '<span class="d">' + this.esc(kurz) + '</span>' : "") + '</span><span class="rechts">' + an + ' / ' + liste.length + '</span></summary>' +
    '<div class="liste">' + liste.map(function (r) { return self.regelZeile(r); }).join("") + '</div></details>';
};
UI.grammatikListe = function () {
  var q = this.gSuche.trim().toLowerCase(), self = this, stufe = this.gStufe, h = "";
  var passt = function (r) {
    if (stufe && (r.art === "grund" || KO.stufeVon(r.lek) !== stufe)) return false;
    return !q || (r.titel + " " + r.kurz + " " + (r.kurzBsp || "") + " " + (r.mehr || "") + " " + r.bsp.map(function (b) { return b.ko + " " + b.de; }).join(" ")).toLowerCase().indexOf(q) >= 0;
  };
  var grund = KO.regeln.filter(function (r) { return r.art === "grund" && passt(r); });
  if (grund.length) h += this.gGruppe("grund", "Grundlagen im Überblick", "Partikeln, Sprechstufen, unregelmäßige Verben …", grund);
  if (this.gOrdnung === "zweck") {
    KO.zweck.forEach(function (z) { var l = z.regeln.map(function (id) { return KO.regel[id]; }).filter(function (r) { return r && passt(r); }); if (l.length) h += self.gGruppe("z" + z.nr, z.titel, z.kurz, l); });
  } else {
    KO.bloecke.forEach(function (b) { b.lektionen.forEach(function (l) { var rr = KO.regeln.filter(function (r) { return r.lek === l.id && passt(r); }); if (rr.length) h += self.gGruppe(l.id, l.nr + " · " + l.titel, "", rr); }); });
  }
  return h || '<p class="klein">Nichts gefunden.</p>';
};
UI.male_grammatik = function () {
  var e = this.esc, self = this, reiter = function (akt, wert, liste) { return liste.map(function (x) { return '<button data-akt="' + akt + '" data-w="' + x[0] + '"' + (wert === x[0] ? ' class="an" aria-pressed="true"' : ' aria-pressed="false"') + '>' + x[1] + '</button>'; }).join(""); };
  this.el("v-grammatik").innerHTML = '<h1>Grammatik</h1><input id="gSuch" type="search" placeholder="Suchen, z. B. 은, müssen, Vergangenheit" value="' + e(this.gSuche) + '" autocomplete="off" aria-label="Grammatik durchsuchen">' +
    '<div class="reiter">' + reiter("gStufe", this.gStufe, [["", "Alle"], ["A1", "A1"], ["A2", "A2"], ["B1", "B1"]]) + '</div>' +
    '<div class="umschalter"><span>Ordnen nach</span>' + reiter("gOrdnung", this.gOrdnung, [["zweck", "Zweck"], ["lektion", "Lektion"]]) + '</div><div id="gListe">' + this.grammatikListe() + '</div>' +
    '<p class="klein legende"><span class="punkt an"></span> angesehen <span class="punkt fest">✓</span> beim Üben mindestens 80 % richtig</p>';
  var s = this.el("gSuch"), box = this.el("gListe");
  s.oninput = function () { self.gSuche = s.value; box.innerHTML = self.grammatikListe(); };
  box.addEventListener("toggle", function (ev) { var g = ev.target.getAttribute && ev.target.getAttribute("data-g"); if (g && !self.gSuche.trim()) self.gOffen[g] = ev.target.open; }, true);
};

// ---------- Bauplan ----------
UI.bauplan = function (id) {
  var plan = KO.plan[id], self = this, k = /[\uac00-\ud7a3\u3131-\u3163]/;
  if (!plan) return "";
  return '<div class="bauplan">' + plan.split(" | ").map(function (z) {
    var teil = z.split(" → "), links = teil.slice(0, teil.length > 1 ? -1 : 1), ergebnis = teil.length > 1 ? teil[teil.length - 1] : "";
    return '<div class="bz"><span class="bl">' + links.map(function (l) {
      var vor = /^([a-zäöüß]+): (.+)$/i.exec(l), kopf = "";
      if (vor && !k.test(vor[1])) { kopf = '<span class="bv">' + self.esc(vor[1]) + '</span>'; l = vor[2]; }
      return kopf + l.split(" + ").map(function (t) {
        var name = KO.PLATZHALTER[t];
        t = t.replace(/^S (?=mit|auf)/, "Stamm ");
        return name ? '<span class="bt">' + self.koText(name) + '</span>' : '<span class="bt' + (k.test(t) && !/^[A-ZÄÖÜ]/.test(t) && !/[a-zäöü]{3}/.test(t) ? ' ko" lang="ko' : "") + '">' + self.esc(t) + '</span>';
      }).join('<i>+</i>');
    }).join('<i>→</i>') + '</span>' + (ergebnis ? '<span class="bp"><i>→</i> <span class="be"' + (k.test(ergebnis) ? ' lang="ko"' : "") + '>' + self.esc(ergebnis) + '</span></span>' : "") + '</div>';
  }).join("") + '</div>';
};

// ---------- Formen-Baukasten: ein Verb antippen und sehen, wie die Form daraus entsteht ----------
UI.KASTEN = ["먹다", "가다", "마시다", "하다", "듣다", "만들다", "쓰다", "덥다", "바쁘다", "빠르다", "좋다", "크다"];
UI.ART_HINWEIS = { "ㅂ": "ㅂ wird vor einem Vokal zu 우.", "ㄷ": "ㄷ wird vor einem Vokal zu ㄹ.", "ㅅ": "ㅅ fällt vor einem Vokal weg.", "ㅡ": "ㅡ fällt vor 아/어 weg.", "르": "르 wird vor 아/어 zu ㄹ라 oder ㄹ러.", "ㄹ": "ㄹ fällt vor ㄴ, ㅂ und ㅅ weg und braucht kein 으." };
UI.kastenWoerter = function (formId) {
  var f = FO.form(formId), alle = Object.keys(KO.dinge).map(function (id) { return KO.dinge[id]; });
  return this.KASTEN.map(function (ko) { return alle.filter(function (d) { return d.ko === ko && d.form; })[0]; }).filter(function (d) { return d && FO.passt(d, f); });
};
UI.baukasten = function (formId, ohneLink) {
  var w = this.kastenWoerter(formId), self = this, e = this.esc; if (!w.length) return "";
  var d = w.filter(function (x) { return x.ko === self.kastenWort; })[0] || w[0], r = FO.beuge(d, formId), gleich = 0;
  while (gleich < r.v.s.length && r.ganz.charAt(gleich) === r.v.s.charAt(gleich)) gleich++;      // unveränderter Teil des Stamms
  return '<div class="kasten" id="kasten" data-form="' + formId + '"' + (ohneLink ? ' data-ohne="1"' : "") + '><h2>Ausprobieren</h2><div class="kw">' + w.map(function (x) { return '<button lang="ko" data-akt="kastenWort" data-w="' + x.ko + '"' + (x === d ? ' class="an" aria-pressed="true"' : ' aria-pressed="false"') + '>' + x.ko + '</button>'; }).join("") + '</div>' +
    '<div class="kr"><span class="kv"><span lang="ko">' + e(r.v.s) + '<s>다</s></span><small>' + e(d.de.split(",")[0]) + '</small></span><i>→</i><span class="ke" lang="ko">' + e(r.ganz.slice(0, gleich)) + '<b>' + e(r.ganz.slice(gleich)) + '</b></span></div>' +
    '<p class="klein">' + (r.art && this.ART_HINWEIS[r.art] ? this.koText(this.ART_HINWEIS[r.art]) : "Regelmäßig: Der Stamm bleibt, blau ist, was dazukommt oder sich ändert.") + (ohneLink ? "" : ' <button class="link" data-akt="formUeben" data-id="' + formId + '">Diese Form legen üben ›</button>') + '</p></div>';
};

// ---------- Einzelheiten nach Stichworten ----------
// „Bildung: … Unregelmäßig: … Achtung: …“ im Erklärtext wird in Abschnitte mit Überschrift zerlegt.
UI.STICHWORT = /(^|[.!?)] )((?:Bildung|Aufbau|Regel|Faustregel|Form|Welche Form|Was es leistet|Unregelmäßig|Vergangenheit|Zukunft|Verneint|Verneinung|Ehrend|Förmlich|Vertraut|Geschrieben|Gesprochen|Nomen|Verb|Vor einem Nomen|Mit Ort|Mit Menge|Zum Vergleich|Unterschied(?: zu [^:]{2,22})?|Achtung|Vorsicht|Zwei Bedeutungen|Drei Verwendungen|Vier Verwendungen|Vier Aufgaben|Drei Wege zum Passiv|Zwei Bauweisen|Bausteine|Schluss|Antworten|Antwort ja|Antwort nein|Antwort|Frage|Sein|Wörtlich|Feste Wünsche|Typische Verben(?: danach)?|Paare|Zweck|Grenze|Ersatz|Ausgleich)): /g;
UI.einzelheiten = function (text) {
  var teile = [], letzt = 0, name = "", m, self = this; this.STICHWORT.lastIndex = 0;
  while ((m = this.STICHWORT.exec(text))) { var bis = m.index + m[1].trim().length; if (text.slice(letzt, bis).trim()) teile.push([name, text.slice(letzt, bis).trim()]); name = m[2]; letzt = m.index + m[0].length; }
  teile.push([name, text.slice(letzt).trim()]);
  // längere Abschnitte in kurze Absätze teilen (am Satzende, nicht in Klammern und nicht nach „z. B.“)
  var absaetze = function (x) {
    if (x.length < 210) return [x];
    var aus = [""], tief = 0;
    x.replace(/([^A-Za-z][.!?]|[a-zäöüß\uac00-\ud7a3)“]{2}[.!?]) (?=[A-ZÄÖÜ„\uac00-\ud7a3-])/g, "$1\n").split("\n").forEach(function (s) {
      if (aus[aus.length - 1].length > 95 && !tief) aus.push("");
      aus[aus.length - 1] += (aus[aus.length - 1] ? " " : "") + s; tief += (s.match(/\(/g) || []).length - (s.match(/\)/g) || []).length;
    });
    if (aus.length > 1 && aus[aus.length - 1].length < 45) { var r = aus.pop(); aus[aus.length - 1] += " " + r; }
    return aus;
  };
  return '<div class="einzel">' + teile.map(function (t) {
    var warn = /^(Achtung|Vorsicht)/.test(t[0]), vgl = /^(Zum Vergleich|Unterschied)/.test(t[0]);
    return '<div class="ez' + (warn ? " warn" : vgl ? " vgl" : "") + '">' + (t[0] ? '<h3>' + self.esc(t[0]) + '</h3>' : "") + absaetze(t[1]).map(function (p) { return '<p>' + self.koText(p) + '</p>'; }).join("") + '</div>';
  }).join("") + '</div>';
};

// ---------- drei Prüfaufgaben auf der Seite ----------
UI.starteKurztest = function (r) {
  var g = r.bsp.filter(function (b) { return UE.KLAMMER.test(b.roh); });
  this.gt = g.length < 3 ? null : { r: r.id, nr: 0, gut: 0, auf: KO.mische(g).slice(0, 3).map(function (b) { return UE.aufgabe("gram", b, { w: [], s: [], g: g }); }) };
};
UI.kurztest = function () {
  var G = this.gt, x = this.esc; if (!G) return "";
  if (G.nr >= G.auf.length) return '<div class="etikett">Kurz geprüft</div><p><b>' + G.gut + ' von ' + G.auf.length + ' richtig.</b> ' + (G.gut === G.auf.length ? "Die Regel sitzt." : "Schau dir den Bauplan oben noch einmal an, dann probiere es neu.") + '</p><button class="neben" data-akt="gtNeu">Drei andere Aufgaben</button>';
  var a = G.auf[G.nr];
  return '<div class="etikett">Kurz geprüft · ' + (G.nr + 1) + ' von ' + G.auf.length + '</div><div class="gtsatz"><span class="de">' + x(a.d.de) + '</span><span class="ko satz" lang="ko">' + x(a.vor) + (a.geloest ? '<b class="' + (a.ok ? "gut" : "schlecht") + '">' + x(a.richtig) + '</b>' : '<span class="leer"></span>') + x(a.nach) + '</span></div>' +
    '<div class="wahl">' + a.wahl.map(function (w, i) { return '<button lang="ko" class="' + (!a.geloest ? "" : w === a.richtig ? "gut" : i === a.gewaehlt ? "schlecht" : "blass") + '" data-akt="gtWahl" data-nr="' + i + '"' + (a.geloest ? " disabled" : "") + '>' + x(w) + '</button>'; }).join("") + '</div>' +
    (a.geloest ? this.urteil(a.ok) + (a.d.hin ? '<p class="klein">' + this.koText(a.d.hin) + '</p>' : "") + '<button class="haupt" data-akt="gtWeiter">' + (G.nr + 1 < G.auf.length ? "Weiter" : "Ergebnis") + '</button>' : "");
};

// ---------- Regelseite ----------
UI.beispielListe = function (r) {
  var self = this, e = this.esc;
  return '<div class="liste bspl' + (this.bspDeutsch ? "" : " ohneDe") + '" id="bspListe">' + r.bsp.map(function (b) {
    return '<div class="zeile ding" data-b="' + b.id + '"><button class="spiel" data-akt="ton" data-id="' + b.id + '" aria-label="Anhören">▶</button><button class="mitte aufdeck" data-akt="bspZeig"><span class="k" lang="ko">' + self.markiere(b.roh) + '</span><span class="d">' + e(b.de) + '</span>' +
      (b.hin ? '<span class="h">' + self.koText(b.hin) + '</span>' : "") + '</button><button class="lang" data-akt="ton" data-langsam="1" data-id="' + b.id + '" aria-label="Langsam anhören">0,7×</button></div>';
  }).join("") + '</div>';
};
UI.male_regel = function () {
  var r = KO.regel[this.regelId], e = this.esc, self = this, t = this.titelTeile(r.titel);
  KO.stand.gram[r.id] = KO.heute(); KO.speichere();
  var nr = KO.regeln.indexOf(r), vor = KO.regeln[nr - 1], nach = KO.regeln[nr + 1], lek = r.lek ? KO.lektionen[r.lek] : null, form = FO.SEITEN[r.id];
  var h = '<button class="link" data-akt="nav" data-stelle="1" data-ziel="grammatik">‹ Grammatik</button><div class="etikett">' + (lek ? '<span class="stufe">' + KO.stufeVon(r.lek) + '</span> Lektion ' + lek.nr + ' · ' + e(lek.titel) : '<span class="stufe">Grundlagen</span> Überblick') + '</div>' +
    '<div class="rkopf"><h1 class="regeltitel">' + this.koText(t.de) + '</h1>' + (t.ko ? '<div class="rform" lang="ko">' + e(t.ko) + '</div>' : "") + '<p class="lead">' + this.koText(r.kurz) + '</p></div>';
  var plan = this.bauplan(r.id);
  if (plan) h += '<h2>Bauplan</h2>' + plan;
  // Kurzbeispiele, die nicht schon als Ergebnis im Bauplan stehen
  var kurz = (r.kurzBsp || "").split(" · ").filter(function (b) { return b && (KO.plan[r.id] || "").indexOf(b.replace(/[.?!]+$/, "")) < 0; });
  if (kurz.length) h += '<div class="merk">' + kurz.map(function (b) { return '<span lang="ko">' + e(b) + '</span>'; }).join("") + '</div>';
  (r.text || []).forEach(function (x) {
    var s = /^(Schritt \d+): /.exec(x);
    h += s ? '<div class="schritt"><b>' + s[1].slice(8) + '</b><p>' + self.koText(x.slice(s[0].length)) + '</p></div>' : '<p>' + self.koText(x) + '</p>';
  });
  if (r.tabelle) h += '<div class="tabwrap"><table class="gt">' + r.tabelle.map(function (z, i) {
    return '<tr>' + z.map(function (c, j) { return (i === 0 ? '<th>' : '<td' + (j === z.length - 1 && z.length > 1 ? ' class="erg"' : "") + '>') + self.koText(c) + (i === 0 ? '</th>' : '</td>'); }).join("") + '</tr>';
  }).join("") + '</table></div>';
  (r.danach || []).forEach(function (x) { h += '<p>' + self.koText(x) + '</p>'; });
  if (form) h += this.baukasten(form);
  if (r.mehr) h += '<h2>Genauer</h2>' + this.einzelheiten(r.mehr);
  if (r.kv) h += '<button class="karte hinweis regelknopf" data-akt="regel" data-id="g-kv"><b>Konsonant oder Vokal?</b><span>' + (r.kv === "stamm" ? 'Sieh dir die letzte Silbe des Stamms an (Grundform ohne 다). Steht unten noch ein Zeichen, endet der Stamm auf Konsonant (먹, 읽, 있). Steht dort nichts, endet er auf Vokal (가, 오, 하).' : 'Sieh dir die letzte Silbe davor an. Steht unten noch ein Zeichen, endet das Wort auf Konsonant (책, 물, 빵). Steht dort nichts, endet es auf Vokal (사과, 친구, 저).') + '</span><span class="weiter">Ganze Erklärung ›</span></button>';
  if (r.verweis && KO.regel[r.verweis]) h += '<button class="karte hinweis regelknopf" data-akt="regel" data-id="' + r.verweis + '"><b>' + e(KO.regel[r.verweis].titel) + '</b><span>' + e(KO.regel[r.verweis].kurz) + '</span><span class="weiter">Zur Übersicht ›</span></button>';
  if (r.bsp.length) h += '<h2>Beispiele</h2><div class="bspkopf"><button data-akt="bspReihe" id="bspReihe"><span aria-hidden="true">▶</span> Alle anhören</button><button data-akt="bspDeutsch" aria-pressed="' + !this.bspDeutsch + '">' + (this.bspDeutsch ? "Deutsch verdecken" : "Deutsch zeigen") + '</button></div>' + this.beispielListe(r);
  this.starteKurztest(r);
  if (this.gt) h += '<div class="karte kurztest" id="kurztest">' + this.kurztest() + '</div>';
  if (r.bsp.some(function (b) { return UE.KLAMMER.test(b.roh); })) h += '<button class="haupt" data-akt="regelUeben" data-id="' + r.id + '">Diese Regel üben</button>';
  if (r.siehe && r.siehe.length) h += '<h2>Dazu gehören</h2><div class="liste">' + r.siehe.map(function (id) { return KO.regel[id] ? self.regelZeile(KO.regel[id]) : ""; }).join("") + '</div>';
  if (lek) h += '<button class="neben" data-akt="lektion" data-id="' + lek.id + '">Zur Lektion ' + lek.nr + ': ' + e(lek.titel) + '</button>';
  h += '<div class="blaettern">' + (vor ? '<button class="neben" data-akt="regel" data-id="' + vor.id + '"><small>‹ Vorige</small>' + this.koText(this.titelTeile(vor.titel).de) + '</button>' : "") + (nach ? '<button class="neben" data-akt="regel" data-id="' + nach.id + '"><small>Nächste ›</small>' + this.koText(this.titelTeile(nach.titel).de) + '</button>' : "") + '</div>';
  this.el("v-regel").innerHTML = h;
};

// ================= Aktionen =================
(function (A) {
  A.gStufe = function (e) { this.gStufe = e.getAttribute("data-w"); this.male_grammatik(); };
  A.gOrdnung = function (e) { this.gOrdnung = e.getAttribute("data-w"); this.male_grammatik(); };
  A.kastenWort = function (e) { this.kastenWort = e.getAttribute("data-w"); var k = this.el("kasten"), id = k.getAttribute("data-form"); k.outerHTML = this.baukasten(id, !!k.getAttribute("data-ohne")); };
  A.bspZeig = function (e) { e.parentNode.classList.toggle("offen"); };
  A.bspDeutsch = function (e) {
    this.bspDeutsch = !this.bspDeutsch; e.textContent = this.bspDeutsch ? "Deutsch verdecken" : "Deutsch zeigen"; e.setAttribute("aria-pressed", String(!this.bspDeutsch));
    this.el("bspListe").classList.toggle("ohneDe", !this.bspDeutsch);
    Array.prototype.forEach.call(this.el("bspListe").children, function (z) { z.classList.remove("offen"); });
  };
  // alle Beispiele nacheinander, die laufende Zeile ist hervorgehoben
  A.bspReihe = function (e) {
    var self = this, r = KO.regel[this.regelId], liste = this.el("bspListe"), laeuft = e.getAttribute("data-an") === "1";
    var aus = function () { e.removeAttribute("data-an"); e.innerHTML = '<span aria-hidden="true">▶</span> Alle anhören'; Array.prototype.forEach.call(liste.children, function (z) { z.classList.remove("dran"); }); };
    if (laeuft) { KO.ton.halt(); aus(); return; }
    e.setAttribute("data-an", "1"); e.innerHTML = '<span aria-hidden="true">■</span> Anhalten';
    var i = -1, weiter = function () {
      if (self.regelId !== r.id || self.ansicht !== "regel" || e.getAttribute("data-an") !== "1") return;
      if (++i >= r.bsp.length) { aus(); return; }
      Array.prototype.forEach.call(liste.children, function (z, n) { z.classList.toggle("dran", n === i); });
      KO.ton.spiele(r.bsp[i], false, function () { setTimeout(weiter, 650); });
    };
    weiter();
  };
  A.gtWahl = function (e) { var G = this.gt, a = G.auf[G.nr]; if (a.geloest) return; a.gewaehlt = parseInt(e.getAttribute("data-nr"), 10); a.geloest = true; a.ok = a.wahl[a.gewaehlt] === a.richtig; if (a.ok) G.gut++; this.el("kurztest").innerHTML = this.kurztest(); if (KO.stand.einst.auto) KO.ton.spiele(a.d); };
  A.gtWeiter = function () { this.gt.nr++; this.el("kurztest").innerHTML = this.kurztest(); };
  A.gtNeu = function () { this.starteKurztest(KO.regel[this.regelId]); this.el("kurztest").innerHTML = this.kurztest(); };
  A.formUeben = function (e) { this.starteUebung("f:" + e.getAttribute("data-id"), "form"); };
})(UI.akt);
