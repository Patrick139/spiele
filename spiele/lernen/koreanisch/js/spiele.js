// spiele.js — das Spielerische der Koreanisch-App: Gespräch, Paare finden, Blitzrunde, kurze Runde, Werkstatt (Zahlen, Verbformen, Wortbausteine,
// Lehnwörter, alle Gespräche) und die Stempel je Lektion. Ergänzt UE und UI; wird als Letztes geladen.
//
// Stempel (도장) halten fest, was in einer Lektion schon sitzt: je einer für Wörter, Hören, Sätze, Grammatik und das Gespräch.
// Es gibt ihn für mindestens fünf Aufgaben einer Art in einer Übung mit 80 % auf Anhieb. Keine Punkte, keine Serien, nichts geht verloren.

// ================= Stempel =================
UE.STEMPEL = [["wort", "단어", "Wörter"], ["hoer", "듣기", "Hören"], ["satz", "문장", "Sätze"], ["gram", "문법", "Grammatik"], ["gespr", "대화", "Gespräch"]];
UE.kategorie = function (a) {
  if (a.art === "hoer" || a.art === "diktat") return "hoer";
  if (a.art === "luecke" || a.art === "bau" || (a.art === "karte" && a.d.typ === "s")) return "satz";
  return a.art === "gram" ? "gram" : a.art === "wort" || a.art === "wortUm" || a.art === "silben" || a.art === "karte" ? "wort" : "";
};
UI.siegel = function (s, an, neu) { return '<span class="siegel' + (an ? " an" : "") + (neu ? " neu" : "") + '"><b lang="ko">' + s[1].charAt(0) + '<br>' + s[1].charAt(1) + '</b><small>' + s[2] + '</small></span>'; };
UI.stempelReihe = function (lek) {
  var st = KO.stand.stempel[lek] || {}, self = this, voll = UE.STEMPEL.every(function (s) { return st[s[0]]; });
  return '<div class="siegelreihe' + (voll ? " voll" : "") + '">' + UE.STEMPEL.map(function (s) { return self.siegel(s, !!st[s[0]]); }).join("") + (voll ? '<span class="gross" lang="ko">참<br>잘했어요</span>' : "") + '</div>';
};
UI.stempelPunkte = function (lek) {
  var st = KO.stand.stempel[lek]; if (!st) return "";
  var n = UE.STEMPEL.filter(function (s) { return st[s[0]]; }).length;
  return '<span class="stp" title="' + n + ' von 5 Stempeln" aria-label="' + n + ' von 5 Stempeln">' + UE.STEMPEL.map(function (s) { return '<i' + (st[s[0]] ? ' class="an"' : "") + '></i>'; }).join("") + '</span>';
};
UI.gibStempel = function (lek, art) { var st = KO.stand.stempel[lek] || (KO.stand.stempel[lek] = {}), neu = !st[art]; if (neu) st[art] = KO.heute(); return neu; };
// kat: { wort: {g Aufgaben, r auf Anhieb}, … } einer beendeten Übung; liefert die neu verdienten Stempel
UI.stempelPruefen = function (T, kat) {
  var self = this;
  return UE.STEMPEL.filter(function (s) {
    var k = kat[s[0]], genug = Math.min(5, s[0] === "gram" ? T.g.length : s[0] === "satz" ? T.s.length : T.w.length || 5);
    return k && k.g >= genug && k.r / k.g >= 0.8 && self.gibStempel(T.lek.id, s[0]);
  });
};
UI.neueStempel = function (neue) {
  var self = this; if (!neue.length) return "";
  return '<div class="neust">' + neue.map(function (s) { return self.siegel(s, true, true); }).join("") + '<p>' + (neue.length === 1 ? "Neuer Stempel" : "Neue Stempel") + ' für diese Lektion</p></div>';
};

// ================= Startseite: kurze Runde und die Lektion, die dran ist =================
UI.karteRunde = function () {
  return '<div class="karte runde"><h2>Kurze Runde</h2><p>Zehn Aufgaben, jede anders, aus dem, was du schon kennst.</p><button class="neben" data-akt="uebRunde">Runde starten</button></div>';
};
// die angeheftete Lektion, sonst die mit den nächsten neuen Karten, sonst die erste ohne alle Stempel
UI.lektionDran = function (lek) {
  if (lek) return lek;
  var rest = Object.keys(KO.lektionen).filter(function (id) { var s = KO.stand.stempel[id] || {}; return UE.STEMPEL.some(function (x) { return !s[x[0]]; }); })[0];
  return rest ? KO.lektionen[rest] : null;
};
UI.karteLektion = function (l) {
  var st = KO.stand.stempel[l.id] || {}, art = { wort: "silben", hoer: "hoer", satz: "luecke", gram: "gram", gespr: "gespraech" }, offen = UE.STEMPEL.filter(function (s) { return !st[s[0]]; });
  var naechst = offen.filter(function (s) { return s[0] === "gespr" || s[0] === "wort"; })[0] || offen[0];
  var name = naechst && { wort: "Silben legen", hoer: "Hören", satz: "Lückensätze", gram: "Grammatik", gespr: "Gespräch: " + (KO.gespraech[l.id] || {}).titel }[naechst[0]];
  return '<div class="karte"><h2>Deine Lektion</h2><button class="regelknopf" data-akt="thema" data-id="' + l.id + '"><b>' + l.nr + ' · ' + this.esc(l.titel) + '</b></button>' + this.stempelReihe(l.id) +
    (naechst ? '<button class="neben" data-akt="uebDirekt" data-id="' + l.id + '" data-art="' + art[naechst[0]] + '">' + this.esc(name) + '</button>' : "") + '</div>';
};
// Thema der kurzen Runde: alles aus Lektionen, in denen schon etwas gelernt ist (sonst die erste Lektion), dazu Zahlen, Formen und Bausteine der erreichten Stufen
UE.rundenThema = function () {
  var lek = Object.keys(KO.lektionen).filter(function (id) { return KO.lektionStand(id).gelernt >= 3; }), da = {}, w = [], s = [], g = [];
  if (!lek.length) lek = [Object.keys(KO.lektionen)[0]];
  lek.forEach(function (id) {
    da[KO.stufeVon(id)] = 1;
    KO.lektionen[id].dinge.forEach(function (d) { if (!KO.gelernt(d) && lek.length > 1) return; (d.typ === "s" ? s : w).push(d); });
    KO.regeln.forEach(function (r) { if (r.lek === id) r.bsp.forEach(function (b) { if (UE.KLAMMER.test(b.roh)) g.push(b); }); });
  });
  var in_ = function (x) { return da[x.stufe]; };
  return { id: "runde", titel: "Kurze Runde", w: w, s: s, g: g, lek: null, regel: "", arten: [], stufen: Object.keys(da),
    z: [].concat.apply([], KO.zgruppen.filter(in_).map(function (x) { return x.dinge; })), b: [].concat.apply([], KO.stein.filter(in_).map(function (x) { return x.dinge; })).concat([].concat.apply([], KO.lehn.map(function (x) { return x.dinge; }))) };
};
UE.baueRunde = function (T, n) {
  var self = this, m = function (l) { return KO.mische(l); }, legbar = m(this.legbare(T)), w = m(T.w), s = m(T.s.filter(function (d) { return KO.teile(d.ko).length >= 3; })), g = m(T.g), z = m(T.z), b = m(T.b), f = m(this.formListe(T.stufen[Math.floor(Math.random() * T.stufen.length)], null, 12)), aus = [];
  var nimm = function (art, topf) { var d = topf.pop(); if (d) aus.push(self.aufgabe(art, d, T)); };
  nimm("silben", legbar); nimm("diktat", legbar); nimm("wort", w); nimm("hoer", w); nimm("luecke", s); nimm("bau", s); nimm("gram", g); nimm(Math.random() < 0.5 ? "zahlHoer" : "zahlLies", z); nimm("form", f);
  var d = b.pop(); if (d) { var W = this.werkThema((d.her ? "l:" : "b:") + (d.her ? d.id.slice(2).replace(/w\d+$/, "") : d.id.slice(2).replace(/w\d+$/, ""))); aus.push(this.aufgabe("raten", d, W)); }
  while (aus.length < n && w.length) nimm("wortUm", w);
  return KO.mische(aus).slice(0, n);
};

// ================= Werkstatt: Zahlen, Verbformen, Wortbausteine, Lehnwörter, Gespräche =================
UE.WERK = {
  zahlen: { titel: "Zahlen", ko: "숫자", kurz: "Preise, Uhrzeit, Datum, 만 und 억", lang: "Zwei Zahlenreihen und Zehntausender statt Tausender: Das braucht Übung im Ohr. Jede Gruppe gibt es zum Lesen, Hören und bei Preisen auch zum Eintippen." },
  formen: { titel: "Verbformen", ko: "활용", kurz: "먹다 → 먹었어요, aus Silben gelegt", lang: "Ein Verb, eine Zielform: Lege sie aus Silben. Falsche Silben sind die, die man gern verwechselt. Unregelmäßige Verben kommen öfter dran." },
  bausteine: { titel: "Wortbausteine", ko: "한자어", kurz: "Eine Silbe, viele Wörter: 학 = lernen", lang: "Ein großer Teil des Wortschatzes besteht aus Silben chinesischer Herkunft. Wer die häufigsten kennt, errät neue Wörter." },
  lehn: { titel: "Lehnwörter", ko: "외래어", kurz: "아르바이트 kennst du schon", lang: "Laut lesen, dann verstehst du es. Manche Wörter kommen aus dem Deutschen, manche hat man in Korea erfunden." },
  gespraeche: { titel: "Gespräche", ko: "대화", kurz: "60 kurze Szenen aus dem Alltag", lang: "Zu jeder Lektion eine Szene: Du hörst dein Gegenüber und wählst die passende Antwort. Danach kannst du deine Rolle laut sprechen." }
};
// Wörterliste zu einer Form: d = fertige Aufgabe (Verb + Form). formId leer: Formen der Stufe gemischt. Unregelmäßige werden bevorzugt.
UE.formListe = function (stufe, formId, hoechstens) {
  var rang = { A1: 1, A2: 2, B1: 3 }, aus = [], da = {};
  var formen = FO.FORMEN.filter(function (f) { return formId ? f[0] === formId : f[1] === stufe; }).map(function (f) { return FO.form(f[0]); });
  var woerter = Object.keys(KO.dinge).map(function (id) { return KO.dinge[id]; }).filter(function (d) { if (d.typ !== "w" || !d.form || da[d.ko]) return false; da[d.ko] = 1; return true; });
  formen.forEach(function (f) {
    var l = woerter.filter(function (d) { return rang[KO.stufeVon(d.lek)] <= Math.max(rang[f.stufe], 1) && FO.passt(d, f); }), un = [], reg = [];
    l.forEach(function (d) { var v = FO.stamm(d.ko, d.form); (v.art || v.l ? un : /하다$/.test(d.ko) ? [] : reg).push(d); });
    var hada = l.filter(function (d) { return /하다$/.test(d.ko); }), n = Math.ceil(hoechstens / formen.length);
    KO.mische(un).slice(0, Math.ceil(n * 0.45)).concat(KO.mische(reg).slice(0, Math.ceil(n * 0.45)), KO.mische(hada).slice(0, Math.max(1, Math.floor(n * 0.1)))).forEach(function (d) {
      var r = FO.beuge(d, f.id);
      aus.push({ id: "f-" + f.id + "-" + d.ko, typ: "f", eigen: true, ko: r.ganz, de: d.de.split(",")[0] + " · " + f.name, kern: r.kern, rest: r.rest, art: r.art, beugung: r, grundform: d.ko, wortDe: d.de, formName: f.name, endung: f.endung });
    });
  });
  return KO.mische(aus).slice(0, hoechstens);
};
// Themen der Werkstatt: z:geld1, f:weil, f:A1, b:3, b:A1, l:de
UE.werkThema = function (id) {
  var art = id.slice(0, 2), x = id.slice(2), leer = function (o) { o.id = id; ["w", "s", "g"].forEach(function (k) { o[k] = o[k] || []; }); o.lek = null; o.regel = ""; return o; }, e = function (t) { return UI.esc(t); };
  if (art === "z:") {
    var g = KO.zgruppen.filter(function (y) { return y.id === x; })[0]; if (!g) return null;
    return leer({ titel: g.titel, werk: "zahlen", z: g.dinge, arten: ["zahlLies", "zahlHoer"].concat(g.eintippen ? ["zahlTipp"] : []),
      kopf: '<div class="merk"><span lang="ko">' + e(g.kurz) + '</span></div><p>' + UI.koText(g.tipp) + '</p>', fuss: '<details class="gruppe"><summary><span class="mitte"><b>Alle ansehen</b></span><span class="rechts">' + g.dinge.length + '</span></summary><div class="liste">' + g.dinge.map(function (d) {
        return '<div class="zeile ding"><button class="spiel" data-akt="ton" data-id="' + d.id + '" aria-label="Anhören">▶</button><span class="mitte"><span class="k" lang="ko">' + e(d.ko) + '</span><span class="d">' + e(d.de) + '</span></span></div>'; }).join("") + '</div></details>' });
  }
  if (art === "f:") {
    var stufe = /^(A1|A2|B1)$/.test(x) ? x : "", f = stufe ? null : FO.form(x); if (!stufe && !f) return null;
    var seite = stufe ? "" : Object.keys(FO.SEITEN).filter(function (s) { return FO.SEITEN[s] === x && KO.regel[s]; })[0];
    return leer({ titel: stufe ? "Formen der Stufe " + stufe : f.name, werk: "formen", f: this.formListe(stufe, stufe ? null : x, 40), arten: ["form"],
      kopf: stufe ? "" : '<div class="rform" lang="ko">' + e(f.endung) + '</div><p class="klein">' + e(f.de) + '</p>', fuss: (stufe ? "" : UI.baukasten(x, true)) + (seite ? '<button class="neben" data-akt="regel" data-id="' + seite + '">Erklärung der Regel</button>' : "") });
  }
  if (art === "b:") {
    var bs = KO.stein.filter(function (b) { return String(b.nr) === x || b.stufe === x; }), B = bs.length === 1 ? bs[0] : null; if (!bs.length) return null;
    var alle = [].concat.apply([], KO.stein.map(function (b) { return b.dinge; }));
    return leer({ titel: B ? B.silbe + " = " + B.de : "Bausteine der Stufe " + x, werk: "bausteine", eigen: true, w: B ? B.dinge : [].concat.apply([], bs.map(function (b) { return b.dinge; })), arten: ["raten", "silben", "diktat"].concat(B ? [] : ["paare", "blitz"]),
      nachbarn: function (d) { return KO.mische(alle.filter(function (y) { return y.silbe === d.silbe && y.de !== d.de; })).slice(0, 2).concat(KO.mische(alle)); },
      kopf: B ? '<div class="steinkopf"><span class="gl" lang="ko">' + B.silbe + '</span><span class="hz" lang="ko">' + B.zeichen + '</span></div><div class="liste">' + B.dinge.map(function (d) {
        return '<div class="zeile ding"><button class="spiel" data-akt="ton" data-id="' + d.id + '" aria-label="Anhören">▶</button><span class="mitte"><span class="k" lang="ko">' + e(d.ko).replace(B.silbe, '<b class="m">' + B.silbe + '</b>') + '</span><span class="d">' + e(d.de) + '</span><span class="h">' + e(d.zer) + '</span></span></div>'; }).join("") + '</div>' : "" });
  }
  if (art === "l:") {
    var L = KO.lehn.filter(function (y) { return y.id === x; })[0]; if (!L) return null;
    return leer({ titel: L.titel, werk: "lehn", eigen: true, w: L.dinge, arten: ["raten", "silben", "diktat", "paare", "blitz"], kopf: '<p>' + e(L.kurz) + '</p>', fuss: '<details class="gruppe"><summary><span class="mitte"><b>Alle ansehen</b></span><span class="rechts">' + L.dinge.length + '</span></summary><div class="liste">' + L.dinge.map(function (d) {
      return '<div class="zeile ding"><button class="spiel" data-akt="ton" data-id="' + d.id + '" aria-label="Anhören">▶</button><span class="mitte"><span class="k" lang="ko">' + e(d.ko) + '</span><span class="d">' + e(d.de) + '</span><span class="h">' + e(d.her) + '</span></span></div>'; }).join("") + '</div></details>' });
  }
  return null;
};
UI.werkKacheln = function () {
  var e = this.esc;
  return '<div class="kacheln werk"><button class="ka runde" data-akt="uebRunde"><i lang="ko">한판</i><b>Kurze Runde</b><span>Zehn Aufgaben quer durch</span></button>' + ["gespraeche", "zahlen", "formen", "bausteine", "lehn"].map(function (id) {
    var w = UE.WERK[id]; return '<button class="ka" data-akt="werk" data-id="' + id + '"><i lang="ko">' + w.ko + '</i><b>' + w.titel + '</b><span>' + UI.esc(w.kurz) + '</span></button>'; }).join("") + '</div>';
};
UI.werkId = "zahlen"; UI.wStufe = "";
UI.male_werk = function () {
  var id = this.werkId, w = UE.WERK[id], e = this.esc, self = this, stufen = ["A1", "A2", "B1"];
  var h = '<button class="link" data-akt="nav" data-stelle="1" data-ziel="ueben">‹ Üben</button><div class="etikett" lang="ko">' + w.ko + '</div><h1 class="regeltitel">' + w.titel + '</h1><p class="klein">' + this.koText(w.lang) + '</p>';
  if (id === "zahlen") stufen.forEach(function (s) { h += '<h2>' + s + '</h2><div class="liste">' + KO.zgruppen.filter(function (g) { return g.stufe === s; }).map(function (g) { return self.themaZeile("z:" + g.id, "#", g.titel, g.kurz); }).join("") + '</div>'; });
  if (id === "formen") stufen.forEach(function (s) {
    h += '<h2>' + s + '</h2><div class="liste">' + self.themaZeile("f:" + s, "↻", "Alle Formen gemischt", "Stufe " + s) + FO.FORMEN.filter(function (f) { return f[1] === s; }).map(function (f) { return self.themaZeile("f:" + f[0], "·", f[2], f[3]); }).join("") + '</div>';
  });
  if (id === "lehn") h += '<div class="liste">' + KO.lehn.map(function (g) { return self.themaZeile("l:" + g.id, "·", g.titel, g.kurz); }).join("") + '</div>';
  if (id === "bausteine") stufen.forEach(function (s) {
    h += '<h2>' + s + '</h2><div class="steinwand">' + KO.stein.filter(function (b) { return b.stufe === s; }).map(function (b) {
      var r = UE.ergebnis("b:" + b.nr); return '<button data-akt="thema" data-id="b:' + b.nr + '"' + (r && r.r / r.g >= 0.8 ? ' class="sitzt"' : "") + '><b lang="ko">' + b.silbe + '</b><span>' + e(b.de) + '</span></button>'; }).join("") + '</div>' +
      '<button class="neben" data-akt="thema" data-id="b:' + s + '">Alle ' + s + '-Bausteine gemischt erraten</button>';
  });
  if (id === "gespraeche") KO.bloecke.forEach(function (b) {
    h += '<h2>' + e(b.titel) + '</h2><div class="liste">' + b.lektionen.filter(function (l) { return KO.gespraech[l.id]; }).map(function (l) {
      var G = KO.gespraech[l.id], st = (KO.stand.stempel[l.id] || {}).gespr;
      return '<button class="zeile lek" data-akt="gespraech" data-id="' + l.id + '"><span class="nr">' + l.nr + '</span><span class="mitte"><b>' + e(G.titel) + '</b><span class="d kurz">' + e(G.szene) + '</span></span><span class="rechts">' + (st ? '<span class="stp"><i class="an"></i></span>' : "›") + '</span></button>'; }).join("") + '</div>';
  });
  this.el("v-werk").innerHTML = h;
};

// ================= Spiele mit eigener Ansicht =================
UI.zeitText = function (s) { s = Math.round(s); return s < 60 ? s + " s" : Math.floor(s / 60) + ":" + ("0" + s % 60).slice(-2) + " min"; };
UI.themaBest = function (T, art, wert, kleiner) { var k = T.id + ":" + art, alt = KO.stand.best[k], neu = alt === undefined || (kleiner ? wert < alt : wert > alt); if (neu) KO.stand.best[k] = wert; KO.speichere(); return { alt: alt, neu: neu }; };

// ---------- Paare finden: fünf Paare je Tafel, bis zu drei Tafeln ----------
UI.startePaare = function (T) {
  var da = {}, w = KO.mische(T.w).filter(function (d) { if (da[d.ko] || da[d.de]) return false; da[d.ko] = da[d.de] = 1; return true; }), tafeln = [];
  while (w.length >= 5 && tafeln.length < 3) tafeln.push(w.splice(0, 5));
  if (!tafeln.length) tafeln.push(w);
  this.P = { T: T, tafeln: tafeln, nr: 0, fehler: 0, daneben: {}, start: 0, fertig: 0, gesamt: tafeln.reduce(function (n, t) { return n + t.length; }, 0) };
  this.zeig("paare"); this.neueTafel();
};
UI.neueTafel = function () { var P = this.P, t = P.tafeln[P.nr]; P.links = KO.mische(t); P.rechts = KO.mische(t); P.weg = {}; P.wahl = null; this.malePaare(); };
UI.malePaare = function () {
  var P = this.P, x = this.esc;
  var spalte = function (liste, seite) { return '<div>' + liste.map(function (d, i) { return '<button class="pk' + (P.weg[d.id] ? " weg" : P.wahl && P.wahl.s === seite && P.wahl.i === i ? " an" : "") + (seite === "l" ? ' ko" lang="ko' : "") + '" data-akt="paar" data-s="' + seite + '" data-i="' + i + '"' + (P.weg[d.id] ? " disabled" : "") + '>' + x(seite === "l" ? d.ko : d.de) + '</button>'; }).join("") + '</div>'; };
  this.el("v-paare").innerHTML = this.ueKopf("spielEnde", P.fertig, P.gesamt, null) + '<div class="etikett">Paare finden <span class="thema">· ' + x(P.T.titel) + (P.tafeln.length > 1 ? ' · Tafel ' + (P.nr + 1) + ' von ' + P.tafeln.length : "") + '</span></div><div class="paare">' + spalte(P.links, "l") + spalte(P.rechts, "r") + '</div>';
};
UI.paarWahl = function (s, i, el) {
  var P = this.P, d = (s === "l" ? P.links : P.rechts)[i], w = P.wahl, self = this;
  if (!P.start) P.start = Date.now();
  if (s === "l" && KO.stand.einst.auto) KO.ton.spiele(d);
  if (!w || w.s === s) { P.wahl = w && w.i === i && w.s === s ? null : { s: s, i: i }; this.malePaare(); return; }
  var andere = (w.s === "l" ? P.links : P.rechts)[w.i];
  if (andere.id === d.id) {
    P.weg[d.id] = 1; P.fertig++; P.wahl = null; this.malePaare(); this.ansage("Richtig");
    if (Object.keys(P.weg).length === P.links.length) { P.nr++; setTimeout(function () { if (self.P !== P) return; if (P.nr < P.tafeln.length) self.neueTafel(); else self.paareEnde(); }, 450); }
  } else {
    P.fehler++; P.daneben[andere.id] = andere; P.daneben[d.id] = d; P.wahl = null; this.ansage("Passt nicht");
    var box = this.el("v-paare"), a = box.querySelector('[data-s="' + w.s + '"][data-i="' + w.i + '"]'); [a, el].forEach(function (b) { if (b) b.classList.add("falsch"); });
    setTimeout(function () { if (self.P === P && !P.wahl) self.malePaare(); }, 420);
  }
};
UI.paareEnde = function () {
  var P = this.P, T = P.T, zeit = (Date.now() - P.start) / 1000, voll = P.gesamt === 15, b = voll ? this.themaBest(T, "paare", Math.round(zeit * 10) / 10, true) : { neu: false }, self = this, neue = [];
  if (T.lek && !T.regel && P.fehler <= P.gesamt * 0.2 && this.gibStempel(T.lek.id, "wort")) { neue = [UE.STEMPEL[0]]; KO.speichere(); }
  var schwer = Object.keys(P.daneben).map(function (k) { return P.daneben[k]; });
  this.el("v-paare").innerHTML = '<h1>Alle Paare gefunden</h1>' + this.neueStempel(neue) + '<div class="karte"><div class="etikett" style="margin-top:0">' + this.esc(T.titel) + '</div><div class="zahlen"><div><b>' + this.zeitText(zeit) + '</b><span>' + (b.neu && b.alt !== undefined ? "neue Bestzeit, bisher " + this.zeitText(b.alt) : b.alt !== undefined ? "Bestzeit " + this.zeitText(b.alt) : "für " + P.gesamt + " Paare") + '</span></div><div><b>' + P.fehler + '</b><span>' + (P.fehler === 1 ? "Fehlgriff" : "Fehlgriffe") + '</span></div></div>' + this.spielKnoepfe(T, "paare") + '</div>' +
    (schwer.length ? '<h2>Noch einmal ansehen</h2><div class="liste">' + schwer.map(function (d) { return self.dingZeile(d); }).join("") + '</div>' : "");
  this.P = null; window.scrollTo(0, 0);
};
UI.spielKnoepfe = function (T, art) { return '<button class="haupt" data-akt="uebDirekt" data-id="' + this.esc(T.id) + '" data-art="' + art + '">Noch einmal</button><button class="neben" data-akt="thema" data-id="' + this.esc(T.id) + '">Andere Übung zu diesem Thema</button>'; };

// ---------- Blitzrunde: 60 Sekunden, passt die Übersetzung? ----------
UI.BLITZ_ZEIT = 60;
UI.starteBlitz = function (T) {
  this.Z = { T: T, topf: [], richtig: 0, falsch: 0, daneben: {}, ende: 0, zu: false, serie: 0 };
  this.zeig("blitz");
  this.el("v-blitz").innerHTML = '<div class="ekopf"><button class="zu" data-akt="spielEnde" aria-label="Beenden">✕</button><div class="fort zeit"><i id="bUhr"></i></div><span class="rest" id="bZahl">0</span></div><div class="etikett">Blitzrunde <span class="thema">· ' + this.esc(T.titel) + '</span></div><div class="flaeche" id="bKarte"></div>' +
    '<div class="knoepfe blitz"><button class="schlecht" data-akt="blitz" data-j="0"><span aria-hidden="true">✗</span> Stimmt nicht</button><button class="gut" data-akt="blitz" data-j="1"><span aria-hidden="true">✓</span> Stimmt</button></div>';
  this.el("bKarte").innerHTML = '<div class="frage">Passt die Übersetzung zum Wort?<br>60 Sekunden, so viele wie möglich.</div><button class="haupt" data-akt="blitzLos">Los</button>';
};
UI.blitzLos = function () {
  var Z = this.Z, self = this; Z.ende = Date.now() + this.BLITZ_ZEIT * 1000; this.blitzNeu();
  Z.uhr = setInterval(function () {
    if (self.Z !== Z) { clearInterval(Z.uhr); return; }
    var rest = Math.max(0, Z.ende - Date.now()); var u = self.el("bUhr"); if (u) u.style.width = 100 * rest / (self.BLITZ_ZEIT * 1000) + "%";
    if (!rest) { clearInterval(Z.uhr); self.blitzEnde(); }
  }, 200);
};
UI.blitzNeu = function () {
  var Z = this.Z, x = this.esc; if (!Z.topf.length) Z.topf = KO.mische(Z.T.w);
  var d = Z.topf.pop(), stimmt = Math.random() < 0.5, de = stimmt ? d.de : UE.andere(d, "de", Z.T, 1)[0];
  Z.jetzt = { d: d, stimmt: stimmt }; Z.zu = false;
  this.el("bKarte").innerHTML = '<div class="ko" lang="ko">' + x(d.ko) + '</div>' + (d.zusatz ? '<div class="zusatz">' + x(d.zusatz) + '</div>' : "") + '<hr><div class="de gross">' + x(de) + '</div>';
};
UI.blitzAntwort = function (ja) {
  var Z = this.Z, self = this; if (!Z || !Z.jetzt || Z.zu || !Z.ende) return;
  var ok = ja === Z.jetzt.stimmt, k = this.el("bKarte"), d = Z.jetzt.d; Z.zu = true;
  if (ok) Z.richtig++; else { Z.falsch++; Z.daneben[d.id] = d; }
  this.el("bZahl").textContent = Z.richtig; k.classList.add(ok ? "ja" : "nein");
  if (!ok) k.innerHTML = '<div class="ko" lang="ko">' + this.esc(d.ko) + '</div><hr><div class="de gross">' + this.esc(d.de) + '</div>';
  setTimeout(function () { if (self.Z !== Z || Z.aus) return; k.classList.remove("ja", "nein"); self.blitzNeu(); }, ok ? 160 : 1300);
};
UI.blitzEnde = function () {
  var Z = this.Z, T = Z.T, b = this.themaBest(T, "blitz", Z.richtig, false), self = this, schwer = Object.keys(Z.daneben).map(function (k) { return Z.daneben[k]; }); Z.aus = true;
  this.el("v-blitz").innerHTML = '<h1>Zeit um</h1><div class="karte"><div class="etikett" style="margin-top:0">' + this.esc(T.titel) + '</div><div class="zahlen"><div><b>' + Z.richtig + '</b><span>richtig' + (b.neu && b.alt !== undefined ? ", neuer Bestwert (bisher " + b.alt + ")" : b.alt !== undefined ? ", Bestwert " + Math.max(b.alt, Z.richtig) : "") + '</span></div><div><b>' + Z.falsch + '</b><span>falsch</span></div></div>' + this.spielKnoepfe(T, "blitz") + '</div>' +
    (schwer.length ? '<h2>Noch einmal ansehen</h2><div class="liste">' + schwer.map(function (d) { return self.dingZeile(d); }).join("") + '</div>' : "");
  this.Z = null; window.scrollTo(0, 0);
};

// ---------- Gespräch ----------
// Erst wählen (die passende Antwort aus dreien), danach auf Wunsch die eigene Rolle laut sprechen: Man sieht Deutsch, spricht, deckt auf.
UI.starteGespraech = function (lek, rolle) {
  this.gs = { G: KO.gespraech[lek], nr: 0, falsch: 0, wahlen: 0, rolle: !!rolle, wahl: null, weg: {}, grund: null, offen: false };
  this.zeig("gespraech"); this.gsWeiter();
};
UI.gsWeiter = function () {                                   // nächste Zeile; Zeilen des Gegenübers laufen von selbst
  var g = this.gs, z = g.G.z[g.nr], self = this, du = z && z.wer === "p" ? z : null;
  if (!z) { this.gsEnde(); return; }
  g.wahl = null; g.weg = {}; g.grund = null; g.offen = false;
  if (du) z = g.G.z[++g.nr];
  if (z) { g.wahlen++; g.wahl = g.rolle ? null : KO.mische([{ ko: z.ko, ok: true }].concat(z.falsch)); }      // die Antworten stehen schon da, während das Gegenüber spricht
  this.maleGespraech();
  if (du && z) { if (KO.stand.einst.auto) KO.ton.spiele(du); }
  else if (du) this.gsSpiele(du, function () { if (self.gs === g) self.gsWeiter(); });
};
UI.gsSpiele = function (z, danach) { if (KO.stand.einst.auto) KO.ton.spiele(z, false, function () { setTimeout(danach, 250); }); else setTimeout(danach, 700); };
UI.maleGespraech = function () {
  var g = this.gs, G = g.G, x = this.esc, E = KO.stand.einst, z = G.z[g.nr], dran = z && z.wer === "i" && (g.wahl || g.rolle);
  var h = this.ueKopf("gsZu", g.nr, G.z.length, null, '<button class="zu schalter' + (E.uebers ? " an" : "") + '" data-akt="gsUebers" aria-pressed="' + !!E.uebers + '" aria-label="Übersetzung zeigen" title="Übersetzung zeigen">DE</button>');
  h += '<div class="etikett">' + (g.rolle ? "Deine Rolle sprechen" : "Gespräch") + ' <span class="thema">· ' + x(G.titel) + '</span></div><p class="szene">' + x(G.szene) + '</p><div class="chat">' +
    G.z.slice(0, g.nr).map(function (d) { return '<button class="blase ' + (d.wer === "i" ? "ich" : "du") + '" data-akt="ton" data-id="' + d.id + '"><span lang="ko">' + x(d.ko) + '</span>' + (E.uebers ? '<small>' + x(d.de) + '</small>' : "") + '</button>'; }).join("") +
    (dran && g.rolle ? '<div class="blase ich leer">' + (g.offen ? '<span lang="ko">' + x(z.ko) + '</span>' : "") + '<small>' + x(z.de) + '</small></div>' : "") + '</div>';
  if (dran && g.rolle) h += '<div class="antworten"><button class="haupt" data-akt="' + (g.offen ? "gsRolleWeiter" : "gsAufdecken") + '">' + (g.offen ? "Weiter" : "Laut gesagt? Aufdecken") + '</button></div>';
  else if (dran) h += '<div class="antworten"><div class="klein">' + (g.grund ? '<div class="grund"><b lang="ko">' + x(g.grund.ko) + '</b>' + (g.grund.de ? ' <i>„' + x(g.grund.de) + '“</i>' : "") + '<br>' + this.koText(g.grund.grund) + '</div>' : "Was antwortest du?") + '</div>' +
    g.wahl.map(function (w, i) { return '<button lang="ko" class="aw' + (g.weg[i] ? " schlecht" : "") + '" data-akt="gsWahl" data-nr="' + i + '"' + (g.weg[i] ? " disabled" : "") + '>' + x(w.ko) + '</button>'; }).join("") + '</div>';
  this.el("v-gespraech").innerHTML = h;
  var c = this.el("v-gespraech").querySelector(".chat"); if (c.lastChild && c.lastChild.scrollIntoView) { var b = this.el("v-gespraech"); window.scrollTo(0, b.scrollHeight); }
};
UI.gsEnde = function () {
  var g = this.gs, G = g.G, lek = KO.lektionen[G.id], neue = [], gut = g.falsch <= 1, self = this;
  if (!g.rolle && gut && this.gibStempel(G.id, "gespr")) neue = [UE.STEMPEL[4]];
  if (!g.rolle) { KO.stand.ueb["g:" + G.id] = { t: KO.heute(), r: Math.max(0, g.wahlen - g.falsch), g: g.wahlen }; }
  KO.speichere();
  var folge = Object.keys(KO.gespraech), n = KO.gespraech[folge[folge.indexOf(G.id) + 1]];
  this.el("v-gespraech").innerHTML = '<h1>' + (g.rolle ? '<span lang="ko">수고했어요!</span> Gut gesprochen' : g.falsch ? "Geschafft" : '<span lang="ko">완벽해요!</span> Alles auf Anhieb') + '</h1>' + this.neueStempel(neue) + '<div class="karte"><div class="etikett" style="margin-top:0">' + this.esc(G.titel) + '</div>' +
    (g.rolle ? "" : '<p>' + g.wahlen + ' Antworten, ' + (g.falsch ? g.falsch + (g.falsch === 1 ? " Fehlgriff." : " Fehlgriffe.") : "kein Fehlgriff.") + (gut ? "" : " Den Stempel gibt es mit höchstens einem.") + '</p>') +
    (g.rolle ? '<button class="haupt" data-akt="gsRolle" data-id="' + G.id + '">Noch einmal sprechen</button>' : '<button class="haupt" data-akt="gsRolle" data-id="' + G.id + '">Jetzt deine Rolle laut sprechen</button>') +
    '<button class="neben" data-akt="gespraech" data-id="' + G.id + '">' + (g.rolle ? "Wieder mit Auswahl" : "Noch einmal") + '</button>' + (n ? '<button class="neben" data-akt="gespraech" data-id="' + n.id + '">Nächstes Gespräch: ' + this.esc(n.titel) + '</button>' : "") +
    '<button class="neben" data-akt="thema" data-id="' + lek.id + '">Zur Lektion: ' + this.esc(lek.titel) + '</button></div><h2>Zum Nachlesen</h2><div class="liste">' + G.z.map(function (d) {
      return '<div class="zeile ding"><button class="spiel" data-akt="ton" data-id="' + d.id + '" aria-label="Anhören">▶</button><span class="mitte"><span class="k" lang="ko">' + self.esc(d.ko) + '</span><span class="d">' + (d.wer === "i" ? "Du: " : "") + self.esc(d.de) + '</span></span></div>'; }).join("") + '</div>';
  this.gs = null; window.scrollTo(0, 0);
};

UI.SPIEL = { paare: UI.startePaare, blitz: UI.starteBlitz, gespraech: function (T) { this.starteGespraech(T.lek.id); } };
document.addEventListener("keydown", function (ev) {
  if (/INPUT|TEXTAREA|SELECT/.test(ev.target.tagName) || ev.ctrlKey || ev.metaKey || ev.altKey) return;
  var k = ev.key;
  if (UI.ansicht === "blitz" && UI.Z) { if (k === "ArrowLeft") UI.blitzAntwort(false); else if (k === "ArrowRight") UI.blitzAntwort(true); }
  else if (UI.ansicht === "gespraech" && UI.gs) {
    if (k >= "1" && k <= "3") { var b = UI.el("v-gespraech").querySelectorAll(".aw")[+k - 1]; if (b && !b.disabled) b.click(); }
    else if (k === "Enter" || k === " ") { var h = UI.el("v-gespraech").querySelector(".antworten .haupt"); if (h) { ev.preventDefault(); h.click(); } }
  }
});

// ================= Aktionen =================
(function (A) {
  A.uebRunde = function () { this.brichAb(); this.starteUebung("runde", "runde"); };
  A.uebDirekt = function (e) { this.brichAb(); this.starteUebung(e.getAttribute("data-id"), e.getAttribute("data-art")); };
  A.werk = function (e) { this.brichAb(); this.werkId = e.getAttribute("data-id"); this.zeig("werk", { stelle: !!e.getAttribute("data-stelle") }); };
  A.spielEnde = function () { var T = (this.P || this.Z || {}).T; this.brichAb(); if (T) { this.themaId = T.id; this.zeig("thema"); } else this.zeig("ueben"); };
  A.paar = function (e) { this.paarWahl(e.getAttribute("data-s"), parseInt(e.getAttribute("data-i"), 10), e); };
  A.blitzLos = function () { this.blitzLos(); };
  A.blitz = function (e) { this.blitzAntwort(e.getAttribute("data-j") === "1"); };
  A.gespraech = function (e) { this.brichAb(); this.themaId = e.getAttribute("data-id"); this.starteGespraech(this.themaId); };
  A.gsRolle = function (e) { this.brichAb(); this.themaId = e.getAttribute("data-id"); this.starteGespraech(this.themaId, true); };
  A.gsZu = function () { var id = this.gs ? this.gs.G.id : this.themaId; this.brichAb(); this.themaId = id; this.zeig("thema"); };
  A.gsUebers = function () { var E = KO.stand.einst; E.uebers = !E.uebers; KO.speichere(); this.maleGespraech(); };
  A.gsWahl = function (e) {
    var g = this.gs, i = parseInt(e.getAttribute("data-nr"), 10), w = g.wahl[i], self = this;
    if (!w.ok) { g.falsch++; g.weg[i] = 1; g.grund = w; this.ansage("Falsch. " + w.grund); this.maleGespraech(); return; }
    var z = g.G.z[g.nr]; g.wahl = null; g.nr++; this.ansage("Richtig"); this.maleGespraech();
    this.gsSpiele(z, function () { if (self.gs === g) self.gsWeiter(); });
  };
  A.gsAufdecken = function () { var g = this.gs; g.offen = true; this.maleGespraech(); KO.ton.spiele(g.G.z[g.nr]); };
  A.gsRolleWeiter = function () { this.gs.nr++; this.gsWeiter(); };
})(UI.akt);
