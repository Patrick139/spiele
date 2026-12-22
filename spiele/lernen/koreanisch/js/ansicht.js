// ansicht.js — Oberfläche: Heute, Lerneinheit, Lektionen, Grammatik, Karten, Mehr. Kein Modul; globales Objekt UI.
// Weitere Ansichten hängen sich an UI an: regel.js (Grammatik), ueben.js (Themenübungen), spiele.js (Gespräch, Paare, Blitzrunde, Werkstatt).
// Bedienung über data-akt="name" an Knöpfen; ein Klick ruft UI.akt.name(element) auf.
// Jede Ansicht hat eine Adresse (#regel/a1-03n2). Damit führt die Zurück-Taste des Handys zur vorigen Ansicht, und Listen stehen wieder dort, wo man war.
var UI = {
  einheit: null, jetzt: null, lektion: "", kartenReiter: "eigene", suche: "",

  el: function (id) { return document.getElementById(id); },
  esc: function (t) { return String(t == null ? "" : t).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); },
  tage: function (n) { return n <= 1 ? "morgen" : n < 30 ? "in " + n + " Tagen" : n < 335 ? "in " + Math.round(n / 30) + " Monaten" : "in 1 Jahr"; },

  ANSICHTEN: ["heute", "einheit", "ueben", "thema", "uebung", "paare", "blitz", "gespraech", "werk", "lektionen", "lektion", "abhaken", "grammatik", "regel", "karten", "mehr"],
  // Übungen im Vollbild: ohne Kopf und Fußleiste; im Verlauf werden sie beim Verlassen ersetzt, damit „Zurück“ nicht in eine beendete Übung führt
  VOLLBILD: { einheit: 1, uebung: 1, paare: 1, blitz: 1, gespraech: 1 },
  HAUPT: { lektion: "lektionen", abhaken: "lektionen", einheit: "heute", regel: "grammatik", thema: "ueben", uebung: "ueben", paare: "ueben", blitz: "ueben", gespraech: "ueben", werk: "ueben" },
  ansicht: "", adr: "", rollen: {},

  start: function () {
    KO.lade(); KO.baueGrammatik(); KO.verbindeToene();
    var self = this;
    document.addEventListener("click", function (ev) {
      var e = ev.target.closest ? ev.target.closest("[data-akt]") : null;
      if (e && self.akt[e.getAttribute("data-akt")]) self.akt[e.getAttribute("data-akt")].call(self, e, ev);
    });
    document.addEventListener("keydown", function (ev) { self.taste(ev); });
    window.addEventListener("popstate", function (ev) { self.zurueckZu(ev.state && ev.state.adr || self.ausHash()); });
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    if ("speechSynthesis" in window) { try { speechSynthesis.getVoices(); } catch (e) {} }
    // Offline-Ablage auch dann einrichten, wenn die Seite direkt (über ein Lesezeichen) geöffnet wird und nicht über die Spielesammlung
    if ("serviceWorker" in navigator && /^https?:$/.test(location.protocol)) navigator.serviceWorker.register("../../../sw.js").catch(function () {});
    this.zeig(this.stelleEin(this.ausHash()));
  },
  // ---------- Adressen und Verlauf ----------
  ausHash: function () { try { return decodeURIComponent(location.hash.slice(1)) || "heute"; } catch (e) { return "heute"; } },
  adresse: function (name) {
    if (name === "lektion") return "lektion/" + this.lektion;
    if (name === "abhaken") return "abhaken/" + (this.abhakModus === "lektionen" ? "alle" : this.lektion);
    if (name === "regel") return "regel/" + this.regelId;
    if (name === "thema") return "thema/" + this.themaId;
    if (name === "werk") return "werk/" + this.werkId;
    return name;
  },
  // Adresse → Ansicht samt Auswahl; was es nicht (mehr) gibt, führt zur passenden Liste
  stelleEin: function (adr) {
    var i = adr.indexOf("/"), name = i < 0 ? adr : adr.slice(0, i), x = i < 0 ? "" : adr.slice(i + 1);
    if (this.ANSICHTEN.indexOf(name) < 0) return "heute";
    if (name === "lektion") { if (!KO.lektionen[x]) return "lektionen"; this.lektion = x; }
    if (name === "abhaken") { this.abhakModus = x === "alle" ? "lektionen" : "woerter"; if (x !== "alle") { if (!KO.lektionen[x]) return "lektionen"; this.lektion = x; } }
    if (name === "regel") { if (!KO.regel[x]) return "grammatik"; this.regelId = x; }
    if (name === "thema") { if (!UE.thema(x)) return "ueben"; this.themaId = x; }
    if (name === "werk") { if (!UE.WERK[x]) return "ueben"; this.werkId = x; }
    if (this.VOLLBILD[name]) return name === "einheit" || !this.themaId ? "heute" : "thema";
    return name;
  },
  // Zurück-Taste
  zurueckZu: function (adr) {
    var war = this.adr;
    this.brichAb();
    var name = this.stelleEin(adr);
    if (this.adresse(name) === war) { history.back(); return; }              // zweimal dieselbe Ansicht hintereinander (nach einer Übung): eine weiter zurück
    this.zeig(name, { verlauf: true, stelle: true });
  },
  brichAb: function () { this.einheit = null; this.jetzt = null; this.ueb = null; this.P = null; this.Z = null; this.gs = null; KO.ton.halt(); },
  // opt.verlauf: Aufruf kommt aus dem Verlauf (nichts eintragen); opt.stelle: an die zuletzt gelesene Stelle rollen
  zeig: function (name, opt) {
    opt = opt || {};
    var alt = this.ansicht, altAdr = this.adr;
    if (alt && !this.VOLLBILD[alt]) this.rollen[altAdr] = window.pageYOffset;
    this.ansicht = name; this.adr = this.adresse(name);
    this.ANSICHTEN.forEach(function (v) { UI.el("v-" + v).hidden = v !== name; });
    var haupt = this.HAUPT[name] || name;
    Array.prototype.forEach.call(document.querySelectorAll("nav button"), function (b) {
      var an = b.getAttribute("data-ziel") === haupt; b.classList.toggle("an", an);
      if (an) b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current");
    });
    document.body.classList.toggle("lernt", !!this.VOLLBILD[name]);
    if (this["male_" + name]) this["male_" + name]();
    if (!opt.verlauf) {
      var ersetzen = !alt || this.VOLLBILD[alt] || this.adr === altAdr;
      try { history[ersetzen ? "replaceState" : "pushState"]({ adr: this.adr }, "", "#" + this.adr); } catch (e) { /* als Datei geöffnet: ohne Verlauf */ }
    }
    window.scrollTo(0, opt.stelle ? this.rollen[this.adr] || 0 : 0);
  },
  // Text für Vorleseprogramme (richtig, falsch)
  ansage: function (t) { this.el("ansage").textContent = t; },
  // Hilfe unter einem Satz: wörtliche Übersetzung oder, mit ! am Anfang, ein Hinweis
  woertlich: function (d) { return (d.wl ? '<div class="wl">' + (d.wl.charAt(0) === "!" ? this.esc(d.wl.slice(1)) : "wörtlich: " + this.esc(d.wl)) + '</div>' : "") + (d.notiz ? '<div class="wl">' + this.esc(d.notiz) + '</div>' : ""); },
  // Rückmeldung nach einer Antwort, auf Koreanisch mit Übersetzung
  LOB: [["맞아요!", "Stimmt!"], ["잘했어요!", "Gut gemacht!"], ["좋아요!", "Gut!"], ["정확해요!", "Genau!"], ["대단해요!", "Beachtlich!"]],
  TROST: [["아쉬워요", "Schade"], ["괜찮아요", "Macht nichts"], ["아직이에요", "Noch nicht"]],
  urteil: function (ok, zusatz) {
    var l = ok ? this.LOB : this.TROST, x = l[Math.floor(Math.random() * l.length)];
    this.ansage(ok ? "Richtig" : "Falsch");
    return '<div class="urteil ' + (ok ? "gut" : "schlecht") + '"><span class="zeichen" aria-hidden="true">' + (ok ? "✓" : "✗") + '</span><b lang="ko">' + x[0] + '</b><span>' + x[1] + (zusatz ? " " + zusatz : "") + '</span></div>';
  },
  // Kopfzeile einer Übung: schließen, Fortschritt, wie viel noch kommt, Stern
  ueKopf: function (akt, fertig, gesamt, d, mehr) {
    var m = d && KO.stand.gemerkt[d.id];
    return '<div class="ekopf"><button class="zu" data-akt="' + akt + '" aria-label="Beenden">✕</button><div class="fort" role="progressbar" aria-valuemin="0" aria-valuemax="' + gesamt + '" aria-valuenow="' + fertig + '"><i style="width:' + Math.round(100 * fertig / Math.max(1, gesamt)) + '%"></i></div>' +
      '<span class="rest">noch ' + (gesamt - fertig) + '</span>' + (mehr || "") + (d ? '<button class="stern' + (m ? " an" : "") + '" data-akt="merken" data-id="' + d.id + '" aria-label="Merken">' + (m ? "★" : "☆") + '</button>' : "") + '</div>';
  },

  // ================= Heute =================
  male_heute: function () {
    var z = KO.zahlen(), v = KO.vorschau(7), max = Math.max.apply(null, v.concat([1])), e = this.esc, h = "";
    var naechste = KO.naechsteNeue(1)[0], lek = naechste && naechste.lek ? KO.lektionen[naechste.lek] : null;
    h += '<h1>Heute</h1>';
    var anzKarten = Object.keys(KO.stand.karten).length, kop = anzKarten ? null : KO.kopie();
    if (kop && Object.keys(kop.stand.karten).length) {
      h += '<div class="karte hinweis"><b>Kein Lernstand gefunden – aber eine Kopie vom ' + KO.datum(kop.tag) + '.</b><p class="klein">Die Kopie enthält ' + Object.keys(kop.stand.karten).length + ' Lernkarten.</p>' +
        '<button class="neben" data-akt="kopieLaden">Kopie wiederherstellen</button></div>';
    }
    if (z.faellig + z.neuRest > 0) {
      h += '<div class="karte"><h2>Lernkarten</h2><div class="zahlen"><div><b>' + z.faellig + '</b><span>Wiederholungen fällig</span></div><div><b>' + z.neuRest + '</b><span>neue Karten</span></div></div>' +
        '<button class="haupt" data-akt="einheit">Lerneinheit starten</button>' +
        (lek ? '<p class="klein">Neue Karten aus: ' + e(lek.titel) + '</p>' : "") + '</div>';
    } else {
      h += '<div class="karte"><h2>Lernkarten</h2><p><b>Für heute erledigt.</b> ' + (v[1] ? "Morgen sind " + v[1] + " Wiederholungen fällig." : "Morgen ist nichts fällig.") + '</p>' +
        (naechste ? '<button class="neben" data-akt="mehrNeue">5 weitere neue Karten lernen</button>' : '<p class="klein">Alle vorhandenen Karten sind gelernt.</p>') + '</div>';
    }
    if (!z.woerter && !z.saetze) {
      h += '<div class="karte hinweis"><b>Du kannst schon etwas Koreanisch?</b><p>Unter „Lektionen“ hakst du mit „Einstufung“ ganze Lektionen ab, die du schon kannst, oder in einer Lektion einzelne Wörter. Abgehaktes wird später nur kurz nachgeprüft.</p>' +
        '<button class="neben" data-akt="nav" data-ziel="lektionen">Zu den Lektionen</button></div>';
    }
    if (z.woerter) h += this.karteRunde();
    var dran = this.lektionDran(lek);
    if (dran) h += this.karteLektion(dran);
    var gr = KO.grammatikVorschlag();
    if (gr) h += '<div class="karte"><h2>Eine Regel zum Auffrischen</h2><button class="regelknopf" data-akt="regel" data-id="' + gr.id + '">' + this.regelKopf(gr, "b") + (gr.kurzBsp ? '<span class="bsp" lang="ko">' + e(gr.kurzBsp) + '</span>' : "") +
      '<span class="weiter">Bauplan, Beispiele, kurze Prüfung ›</span></button></div>';
    h += '<div class="karte"><h2>Stand</h2><div class="zahlen drei"><div><b>' + z.woerter + '</b><span>Wörter gelernt</span></div><div><b>' + z.saetze + '</b><span>Sätze gelernt</span></div><div><b>' + z.fest + '</b><span>davon gefestigt</span></div></div>' +
      '<p class="klein">Heute: ' + z.wdhHeute + ' Wiederholungen, ' + z.neuHeute + ' neue Karten. Gefestigt heißt: Abstand von drei Wochen oder mehr.</p>';
    h += '<h3>Fällig in den nächsten Tagen</h3><div class="balken">';
    var namen = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"], d0 = new Date(KO.jetzt() - 4 * 3600000);
    v.forEach(function (n, i) {
      var d = new Date(d0.getTime() + i * 86400000);
      h += '<div><span class="wert">' + n + '</span><i style="height:' + Math.round(4 + 56 * n / max) + 'px"></i><span>' + (i === 0 ? "heute" : namen[d.getDay()]) + '</span></div>';
    });
    h += '</div></div>';
    var seit = KO.stand.sich ? KO.heute() - KO.stand.sich : -1;
    if (anzKarten >= 30 && (seit < 0 || seit >= 14)) {
      h += '<div class="karte hinweis"><b>Lernstand sichern</b><p class="klein">' + (seit < 0 ? "Bisher gibt es keine Sicherungsdatei." : "Die letzte Sicherungsdatei ist " + seit + " Tage alt.") +
        ' Der Lernstand liegt nur in diesem Browser auf diesem Gerät.</p><button class="neben" data-akt="sichern">Sicherungsdatei speichern</button></div>';
    }
    this.el("v-heute").innerHTML = h;
  },

  // ================= Lerneinheit =================
  starteEinheit: function (zusatzNeu) {
    var s = KO.baueEinheit(zusatzNeu);
    if (!s.length) { this.zeig("heute"); return; }
    this.einheit = { schlange: s, fertig: 0, wdh: 0, neu: 0, falsch: 0 };
    this.zeig("einheit");
    this.naechste();
  },
  wieder: function (eintrag) { var s = this.einheit.schlange; s.splice(Math.min(3, s.length), 0, eintrag); },
  naechste: function () {
    var E = this.einheit, e = E.schlange.shift();
    if (!e) { this.ende(); return; }
    this.jetzt = e; e.offen = false; e.geloest = false;
    if (e.art === "neu") { this.maleNeu(KO.ding(e.ding)); return; }
    var d = KO.dingVon(e.karte), k = KO.stand.karten[e.karte], n = k ? k.n : 0, rest = e.karte.slice(-2);
    if (!d) { this.naechste(); return; }
    if (rest === ":s") e.modus = (e.art === "wdh") ? KO.satzArt(d, n) : "lesen";
    else if (rest === ":r") e.modus = (e.art === "wdh" && n % 3 === 2 && !d.eigen) ? "hoeren" : "lesen";
    else e.modus = e.art !== "nochmal" && n < 4 && !d.eigen && UE.legbar(d) ? "silben" : "schreiben";      // Deutsch → Koreanisch: anfangs aus Silben legen, später frei aus dem Kopf
    this.maleKarte();
  },
  kopf: function (d, etikett) {
    var E = this.einheit;
    return this.ueKopf("abbruch", E.fertig, E.fertig + E.schlange.length + 1, d, E.vorher ? '<button class="zu" data-akt="rueckgaengig" aria-label="Letzte Bewertung zurücknehmen" title="Letzte Bewertung zurücknehmen">↶</button>' : "") +
      '<div class="etikett">' + this.esc(etikett) + '</div>';
  },
  tonKnoepfe: function (d) {
    return '<div class="ton"><button data-akt="ton" data-id="' + d.id + '"><span aria-hidden="true">▶</span> Anhören</button><button data-akt="ton" data-langsam="1" data-id="' + d.id + '">langsam</button></div>';
  },
  maleNeu: function (d) {
    var e = this.esc, h = this.kopf(d, d.typ === "s" ? "Neuer Satz" : d.eigen ? "Neue eigene Karte" : "Neues Wort");
    h += '<div class="flaeche"><div class="ko' + (d.typ === "s" ? " satz" : "") + '">' + e(d.ko) + '</div>' +
      (d.zusatz ? '<div class="zusatz">' + e(d.zusatz) + '</div>' : "") +
      (d.form ? '<div class="form">höflich: <span lang="ko">' + e(d.form) + '</span></div>' : "") +
      '<div class="de">' + e(d.de) + '</div>' + this.woertlich(d) +
      this.tonKnoepfe(d) + '</div><div class="knoepfe"><button class="haupt" data-akt="weiterNeu">Weiter</button></div>';
    this.el("v-einheit").innerHTML = h;
    if (KO.stand.einst.auto) KO.ton.spiele(d);
  },
  etikett: function (e, d) {
    if (e.art === "nochmal") return "Noch einmal";
    if (e.modus === "hoeren") return "Hören";
    if (e.modus === "luecke") return "Lücke füllen";
    if (e.modus === "bau") return "Satz bauen";
    if (e.modus === "silben") return "Aus Silben legen";
    if (e.modus === "schreiben") return "Deutsch → Koreanisch";
    return d.typ === "s" ? "Satz verstehen" : "Koreanisch → Deutsch";
  },
  maleKarte: function () {
    var e = this.jetzt, d = KO.dingVon(e.karte), x = this.esc, h = this.kopf(d, this.etikett(e, d)), offen = e.offen;
    var antwort = '<div class="ko' + (d.typ === "s" ? " satz" : "") + '">' + x(d.ko) + '</div>' + (d.form ? '<div class="form">höflich: <span lang="ko">' + x(d.form) + '</span></div>' : "");
    var deutsch = '<div class="de">' + x(d.de) + '</div>' + this.woertlich(d);
    h += '<div class="flaeche">';
    if (e.modus === "lesen") {
      h += antwort.replace('</div>', '</div>' + (d.zusatz ? '<div class="zusatz">' + x(d.zusatz) + '</div>' : "")) + (offen ? '<hr>' + deutsch : "") + this.tonKnoepfe(d);
    } else if (e.modus === "hoeren") {
      h += (offen ? antwort + '<hr>' + deutsch : '<div class="frage">Was hörst du?</div>') + this.tonKnoepfe(d);
    } else if (e.modus === "schreiben") {
      h += '<div class="de gross">' + x(d.de) + '</div>' + (offen ? '<hr>' + antwort + this.tonKnoepfe(d) : '<div class="frage">Wie heißt das auf Koreanisch?</div>');
    } else if (e.modus === "luecke") {
      var L = e.luecke || (e.luecke = KO.luecke(d, (KO.stand.karten[e.karte] || { n: 0 }).n));
      h += '<div class="de">' + x(d.de) + '</div><div class="ko satz">' + L.teile.map(function (t, i) {
        if (i !== L.nr) return x(t);
        var rest = t.slice(KO.ohneZeichen(t).length);
        return (e.geloest ? '<b class="' + (e.richtig ? "gut" : "schlecht") + '">' + x(L.richtig) + '</b>' : '<span class="leer"></span>') + x(rest);
      }).join(" ") + '</div>';
      if (!e.geloest) h += '<div class="wahl">' + L.wahl.map(function (w) { return '<button lang="ko" data-akt="wahl" data-w="' + x(w) + '">' + x(w) + '</button>'; }).join("") + '</div>';
      else h += this.woertlich(d) + this.tonKnoepfe(d);
    } else if (e.modus === "silben") {
      var S = e.silben || (e.silben = UE.legen(d.ko)); if (!e.gelegt) e.gelegt = [];
      h += '<div class="de gross">' + x(d.de) + '</div>' + (d.zusatz ? '<div class="zusatz">' + x(d.zusatz) + '</div>' : "") + this.legeFeld(S, e.gelegt, e.geloest, e.richtig, "lege", "legeWeg") +
        (e.geloest ? (e.richtig ? "" : '<div class="klein">Richtig:</div><div class="ko">' + x(d.ko) + '</div>') + (d.form ? '<div class="form">höflich: <span lang="ko">' + x(d.form) + '</span></div>' : "") + this.tonKnoepfe(d) : "");
    } else if (e.modus === "bau") {
      var B = e.bau || (e.bau = KO.bau(d)); if (!e.gelegt) e.gelegt = [];
      h += '<div class="de">' + x(d.de) + '</div>';
      if (!e.geloest) {
        h += '<div class="reihe ziel">' + (e.gelegt.length ? e.gelegt.map(function (nr) { return '<button lang="ko" data-akt="zurueck" data-nr="' + nr + '">' + x(B.steine[nr]) + '</button>'; }).join("") : '<span class="klein">Tippe die Teile in der richtigen Reihenfolge an.</span>') + '</div>' +
          '<div class="reihe">' + B.steine.map(function (s, nr) { return '<button lang="ko" data-akt="stein" data-nr="' + nr + '"' + (e.gelegt.indexOf(nr) >= 0 ? ' disabled' : "") + '>' + x(s) + '</button>'; }).join("") + '</div>';
      } else {
        h += '<div class="ko satz ' + (e.richtig ? "gut" : "schlecht") + '">' + x(e.gelegt.map(function (nr) { return B.steine[nr]; }).join(" ")) + '</div>' +
          (e.richtig ? "" : '<div class="klein">Richtig:</div><div class="ko satz">' + x(d.ko) + '</div>') + this.woertlich(d) + this.tonKnoepfe(d);
      }
    }
    h += '</div><div class="fusszone' + (/^(luecke|bau|silben)$/.test(e.modus) ? "" : " flach") + '">' + (e.geloest ? this.urteil(e.richtig) : "") + '<div class="knoepfe">';
    var selbst = e.modus === "lesen" || e.modus === "hoeren" || e.modus === "schreiben";
    if (selbst && !offen) h += '<button class="haupt" data-akt="auf">Aufdecken</button>';
    else if (selbst) {
      var k = KO.stand.karten[e.karte], heute = KO.heute(), v = function (g) { return UI.tage(SRS.vorschau(k, g, heute, e.karte)); };
      if (e.art === "nochmal") h += '<button class="schlecht" data-akt="note" data-g="1">Nicht gewusst</button><button class="gut" data-akt="note" data-g="3">Gewusst</button>';
      else if (e.art === "wdh") h += '<button class="schlecht" data-akt="note" data-g="1">Nicht gewusst<small>morgen</small></button><button class="gut" data-akt="note" data-g="3">Gewusst<small>' + v(3) + '</small></button><button class="leicht" data-akt="note" data-g="4">Leicht<small>' + v(4) + '</small></button>';
      else h += '<button class="schlecht" data-akt="note" data-g="1">Nicht gewusst<small>gleich nochmal</small></button><button class="gut" data-akt="note" data-g="3">Gewusst<small>' + (e.fehl ? "morgen" : UI.tage(SRS.vorschau(null, 3, heute, e.karte))) + '</small></button>' +
        (e.fehl ? "" : '<button class="leicht" data-akt="note" data-g="4">Leicht<small>' + UI.tage(SRS.vorschau(null, 4, heute, e.karte)) + '</small></button>');
    } else if (e.geloest) {
      // Koreanisch erlaubt oft mehrere Reihenfolgen; wer eine andere richtige gelegt hat, kann das selbst bestätigen
      if (e.modus === "bau" && !e.richtig) h += '<button data-akt="dochRichtig">Meine Reihenfolge<small>stimmt auch</small></button>';
      h += '<button class="haupt" data-akt="weiterAuto">Weiter</button>';
    }
    h += '</div></div>';
    this.el("v-einheit").innerHTML = h;
    var zeigtKo = (e.modus === "lesen" && !offen) || (e.modus === "hoeren" && !offen) || (e.modus === "schreiben" && offen) || ((e.modus === "luecke" || e.modus === "bau" || e.modus === "silben") && e.geloest);
    if (zeigtKo && KO.stand.einst.auto || (e.modus === "hoeren" && !offen)) KO.ton.spiele(d);
  },
  // Bewertung verarbeiten: g 1 nicht gewusst, 3 gewusst, 4 leicht
  note: function (g) {
    var e = this.jetzt, E = this.einheit;
    this.merkeStand();
    if (e.art === "wdh") {
      KO.werte(e.karte, g); E.wdh++;
      if (g === 1) { E.falsch++; this.wieder({ art: "nochmal", karte: e.karte }); } else E.fertig++;
    } else if (e.art === "nochmal") {
      if (g === 1) this.wieder({ art: "nochmal", karte: e.karte }); else E.fertig++;
    } else {                                   // erste Prüfung einer neuen Karte oder neuen Richtung
      if (g === 1) { E.falsch++; this.wieder({ art: e.art, karte: e.karte, fehl: true }); }
      else { KO.werte(e.karte, e.fehl ? 1 : g); E.fertig++; if (e.art === "erst") E.neu++; }
    }
    this.naechste();
  },
  // Vor jeder Bewertung den Stand der Karte und der Warteschlange aufheben; ↶ nimmt die letzte Bewertung zurück (vertippt)
  merkeStand: function () {
    var e = this.jetzt, E = this.einheit, k = KO.stand.karten[e.karte], t = KO.tag();
    E.vorher = { karte: e.karte, stand: k ? JSON.stringify(k) : "", neu: t.neu, wdh: t.wdh, schlange: E.schlange.slice(), jetzt: { art: e.art, karte: e.karte, fehl: e.fehl }, z: [E.fertig, E.wdh, E.neu, E.falsch] };
  },
  nimmZurueck: function () {
    var E = this.einheit, v = E && E.vorher; if (!v) return;
    var t = KO.tag();
    if (v.stand) KO.stand.karten[v.karte] = JSON.parse(v.stand); else delete KO.stand.karten[v.karte];
    t.neu = v.neu; t.wdh = v.wdh; KO.speichere();
    E.fertig = v.z[0]; E.wdh = v.z[1]; E.neu = v.z[2]; E.falsch = v.z[3]; E.vorher = null;
    E.schlange = [v.jetzt].concat(v.schlange);
    this.naechste();
  },
  ende: function () {
    var E = this.einheit, z = KO.zahlen(), h = '<h1>Einheit fertig</h1><div class="karte"><div class="zahlen drei"><div><b>' + E.wdh + '</b><span>wiederholt</span></div><div><b>' + E.neu + '</b><span>neu gelernt</span></div><div><b>' + E.falsch + '</b><span>nicht gewusst</span></div></div>';
    if (z.faellig + z.neuRest > 0) h += '<p>Noch offen: ' + z.faellig + ' Wiederholungen, ' + z.neuRest + ' neue Karten.</p><button class="haupt" data-akt="einheit">Noch eine Einheit</button>';
    else h += '<p>Für heute ist alles erledigt.</p>' + (KO.naechsteNeue(1).length ? '<button class="neben" data-akt="mehrNeue">5 weitere neue Karten lernen</button>' : "");
    h += '<button class="neben" data-akt="uebRunde">Zum Abschluss: kurze Runde mit zehn Aufgaben</button><button class="neben" data-akt="nav" data-ziel="heute">Zur Übersicht</button></div>';
    this.einheit = null; this.jetzt = null;
    this.el("v-einheit").innerHTML = h;
  },
  taste: function (ev) {
    if (!this.jetzt || this.el("v-einheit").hidden || /INPUT|TEXTAREA|SELECT/.test(ev.target.tagName)) return;
    var k = ev.key, haupt = this.el("v-einheit").querySelector(".knoepfe .haupt");
    if (k === " " || k === "Enter") {
      ev.preventDefault();
      if (haupt) haupt.click(); else { var g = this.el("v-einheit").querySelector('.knoepfe [data-g="3"]'); if (g) g.click(); }
    } else if (k === "1" || k === "2" || k === "3") {
      var b = this.el("v-einheit").querySelector('.knoepfe [data-g="' + { 1: 1, 2: 3, 3: 4 }[k] + '"]'); if (b) b.click();
    } else if (k === "z" || k === "Z") { if (!ev.ctrlKey && !ev.metaKey) this.nimmZurueck();
    } else if (k === "a" || k === "A") { KO.ton.spiele(KO.ding(this.jetzt.ding || this.jetzt.karte.split(":")[0])); }
  },

  // ================= Lektionen =================
  male_lektionen: function () {
    var e = this.esc, self = this, pin = KO.stand.einst.pin, h = '<h1>Lektionen</h1><p class="klein">Fünf Stempel je Lektion: ' + UE.STEMPEL.map(function (s) { return s[2]; }).join(", ") + '. Man bekommt sie beim Üben mit 80 % auf Anhieb.</p>';
    KO.bloecke.forEach(function (b) {
      var g = 0, a = 0;
      b.lektionen.forEach(function (l) { var s = KO.lektionStand(l.id); g += s.gesamt; a += s.gelernt; });
      h += '<h2>' + e(b.titel) + ' <span class="anteil">' + Math.round(100 * a / g) + ' %</span></h2><div class="liste">';
      b.lektionen.forEach(function (l) {
        var s = KO.lektionStand(l.id), fertig = s.gelernt >= s.gesamt;
        h += '<button class="zeile lek" data-akt="lektion" data-id="' + l.id + '"><span class="nr' + (fertig ? " fertig" : "") + '">' + (fertig ? "✓" : l.nr) + '</span><span class="mitte"><b>' + (fertig ? l.nr + " · " : "") + e(l.titel) + '</b>' + (pin === l.id ? '<em>als Nächstes</em>' : "") +
          '<span class="fort"><i style="width:' + Math.round(100 * s.gelernt / s.gesamt) + '%"></i></span></span><span class="rechts">' + self.stempelPunkte(l.id) + '<span>' + s.gelernt + ' / ' + s.gesamt + '</span></span></button>';
      });
      h += '</div>';
    });
    h += '<h2>Schon Vorkenntnisse?</h2><button class="neben" data-akt="einstufung">Einstufung: ganze Lektionen abhaken</button><p class="klein">B1 Teil 2 folgt als weiterer Block.</p>';
    this.el("v-lektionen").innerHTML = h;
  },
  dingZeile: function (d) {
    var e = this.esc, g = KO.gelernt(d), m = KO.stand.gemerkt[d.id];
    return '<div class="zeile ding"><button class="spiel" data-akt="ton" data-id="' + d.id + '" aria-label="Anhören">▶</button><span class="mitte"><span class="k" lang="ko">' + e(d.ko) + (d.form ? ' <small>' + e(d.form) + '</small>' : "") + '</span><span class="d">' + e(d.de) + '</span></span>' +
      '<span class="punkt' + (g ? " an" : "") + '" title="' + (g ? "gelernt" : "noch neu") + '"></span><button class="stern' + (m ? " an" : "") + '" data-akt="merken" data-id="' + d.id + '" aria-label="Merken">' + (m ? "★" : "☆") + '</button></div>';
  },
  male_lektion: function () {
    var l = KO.lektionen[this.lektion], e = this.esc, self = this, s = KO.lektionStand(l.id), pin = KO.stand.einst.pin === l.id;
    var h = '<button class="link" data-akt="nav" data-stelle="1" data-ziel="lektionen">‹ Lektionen</button><div class="etikett">Lektion ' + l.nr + '</div><h1 class="regeltitel">' + e(l.titel) + '</h1><p class="klein">' + s.gelernt + ' von ' + s.gesamt + ' gelernt</p>' + this.stempelReihe(l.id) +
      '<div class="knopfzeile"><button class="haupt" data-akt="thema" data-id="' + l.id + '">Dieses Thema üben</button>' + (KO.gespraech[l.id] ? '<button class="neben" data-akt="gespraech" data-id="' + l.id + '">Gespräch: ' + e(KO.gespraech[l.id].titel) + '</button>' : "") + '</div>' +
      '<div class="knopfzeile"><button class="neben" data-akt="pin">' + (pin ? "Nicht mehr als Nächstes" : "Als Nächstes lernen") + '</button>' + (s.gelernt < s.gesamt ? '<button class="neben" data-akt="abhaken">Bekanntes abhaken</button>' : "") + '</div>';
    if (l.notiz && l.notiz.length) h += '<h2>Grammatik</h2>' + l.notiz.map(function (n, i) {
      return '<button class="karte regelknopf" data-akt="regel" data-id="' + l.id + 'n' + (i + 1) + '">' + self.regelKopf(KO.regel[l.id + "n" + (i + 1)], "b") + '<span>' + e(n[1]) + '</span>' + (n[2] ? '<span class="bsp" lang="ko">' + e(n[2]) + '</span>' : "") + '<span class="weiter">Bauplan und Beispiele ›</span></button>';
    }).join("");
    h += '<h2>Wörter</h2><div class="liste">' + l.dinge.filter(function (d) { return d.typ === "w"; }).map(function (d) { return self.dingZeile(d); }).join("") + '</div>';
    h += '<h2>Sätze</h2><div class="liste">' + l.dinge.filter(function (d) { return d.typ === "s"; }).map(function (d) { return self.dingZeile(d); }).join("") + '</div>';
    this.el("v-lektion").innerHTML = h;
  },
  male_abhaken: function () {
    if (this.abhakModus === "lektionen") { this.maleEinstufung(); return; }
    var l = KO.lektionen[this.lektion], e = this.esc, offen = l.dinge.filter(function (d) { return d.typ === "w" && !KO.gelernt(d); });
    var h = '<button class="link" data-akt="lektion" data-id="' + l.id + '">‹ ' + e(l.titel) + '</button><h1>Bekanntes abhaken</h1><p>Hake nur an, was du sofort lesen und übersetzen kannst. Abgehakte Wörter gelten als gelernt und werden in ein bis drei Wochen einmal nachgeprüft.</p>';
    if (!offen.length) h += '<p>In dieser Lektion sind alle Wörter schon gelernt.</p>';
    else h += '<div class="knopfzeile"><button class="neben" data-akt="alleAn">Alle auswählen</button><button class="neben" data-akt="alleAus">Keine</button></div><div class="liste">' +
      offen.map(function (d) { return '<label class="zeile ding"><input type="checkbox" value="' + d.id + '"><span class="mitte"><span class="k" lang="ko">' + e(d.ko) + '</span><span class="d">' + e(d.de) + '</span></span></label>'; }).join("") +
      '</div><div class="knoepfe fest"><button class="haupt" data-akt="abhakenFertig">Auswahl übernehmen</button></div>';
    this.el("v-abhaken").innerHTML = h;
  },

  // Einstufung: ganze Lektionen als bekannt abhaken (für alle, die nicht bei null anfangen)
  maleEinstufung: function () {
    var e = this.esc, h = '<button class="link" data-akt="nav" data-stelle="1" data-ziel="lektionen">‹ Lektionen</button><h1>Einstufung</h1>' +
      '<p>Hake die Lektionen an, deren Wörter und Sätze du schon sicher kannst. Alles darin gilt dann als gelernt und wird in ein bis drei Wochen einmal nachgeprüft. Neue Karten kommen danach aus der ersten Lektion, die du nicht angehakt hast.</p>' +
      '<p class="klein">Bei einer Lektion unsicher? Dann nicht anhaken, sondern die Lektion öffnen und dort mit „Bekanntes abhaken“ nur einzelne Wörter wählen.</p>';
    KO.bloecke.forEach(function (b) {
      var z = b.lektionen.map(function (l) {
        var s = KO.lektionStand(l.id);
        return s.gelernt >= s.gesamt ? "" : '<label class="zeile ding"><input type="checkbox" value="' + l.id + '"><span class="mitte"><b>' + l.nr + ' · ' + e(l.titel) + '</b><span class="d">' + s.gelernt + ' von ' + s.gesamt + ' gelernt</span></span></label>';
      }).join("");
      if (z) h += '<h2>' + e(b.titel) + '</h2><div class="liste">' + z + '</div>';
    });
    h += '<div class="knoepfe fest"><button class="haupt" data-akt="abhakenFertig">Auswahl übernehmen</button></div>';
    this.el("v-abhaken").innerHTML = h;
  },

  // ================= Karten =================
  male_karten: function () {
    var e = this.esc, self = this, r = this.kartenReiter, h = '<h1>' + (r === "suche" ? "Suche" : "Karten") + '</h1><div class="reiter">' +
      [["eigene", "Eigene"], ["gemerkt", "Gemerkt"], ["suche", "Suche"]].map(function (x) { return '<button data-akt="reiter" data-r="' + x[0] + '"' + (r === x[0] ? ' class="an"' : "") + '>' + x[1] + '</button>'; }).join("") + '</div>';
    if (r === "eigene") {
      h += '<div class="karte"><h2>Neue eigene Karte</h2><label>Koreanisch<input id="eKo" lang="ko" autocomplete="off" placeholder="예: 수고하셨습니다"></label><label>Deutsch<input id="eDe" autocomplete="off" placeholder="z. B.: Gut gemacht, danke für die Mühe"></label>' +
        '<label>Notiz (optional)<input id="eNotiz" autocomplete="off" placeholder="z. B.: sagt man nach getaner Arbeit"></label><button class="haupt" data-akt="eigeneNeu">Karte speichern</button><p class="klein" id="eMeldung">Eigene Karten kommen in der nächsten Lerneinheit als Erstes dran. Vorgelesen werden sie mit der Stimme deines Geräts, falls es eine koreanische hat.</p></div>';
      var eig = KO.stand.eigene.slice().reverse();
      h += '<h2>Deine Karten (' + eig.length + ')</h2>' + (eig.length ? '<div class="liste">' + eig.map(function (x) {
        return '<div class="zeile ding"><button class="spiel" data-akt="ton" data-id="' + x.id + '" aria-label="Anhören">▶</button><span class="mitte"><span class="k" lang="ko">' + e(x.ko) + '</span><span class="d">' + e(x.de) + (x.notiz ? ' · ' + e(x.notiz) : "") + '</span></span><button class="link" data-akt="eigeneWeg" data-id="' + x.id + '">löschen</button></div>';
      }).join("") + '</div>' : '<p class="klein">Noch keine.</p>');
    } else if (r === "gemerkt") {
      var ids = Object.keys(KO.stand.gemerkt).filter(function (id) { return KO.ding(id); });
      h += ids.length ? '<div class="liste">' + ids.map(function (id) { return self.dingZeile(KO.ding(id)); }).join("") + '</div>' : '<p class="klein">Mit dem Stern ☆ merkst du dir Wörter und Sätze. Sie stehen dann hier.</p>';
    } else {
      h += '<input id="such" type="search" placeholder="Koreanisch oder Deutsch, auch Grammatik" value="' + e(this.suche) + '" autocomplete="off"><div id="treffer">' + this.treffer() + '</div>';
    }
    this.el("v-karten").innerHTML = h;
    var s = this.el("such");
    if (s) s.oninput = function () { self.suche = s.value; self.el("treffer").innerHTML = self.treffer(); };
  },
  treffer: function () {
    var q = this.suche.trim().toLowerCase(), self = this;
    if (q.length < 1) return '<p class="klein">Suchbegriff eingeben.</p>';
    var t = Object.keys(KO.dinge).map(function (id) { return KO.dinge[id]; }).filter(function (d) { return d.ko.indexOf(q) >= 0 || d.de.toLowerCase().indexOf(q) >= 0 || (d.form && d.form.indexOf(q) >= 0); }).slice(0, 60);
    var g = KO.regeln.filter(function (r) { return (r.titel + " " + r.kurz + " " + (r.kurzBsp || "")).toLowerCase().indexOf(q) >= 0; }).slice(0, 12);
    var h = t.length ? '<h2>Wörter und Sätze' + (t.length === 60 ? " (die ersten 60)" : "") + '</h2><div class="liste">' + t.map(function (d) { return self.dingZeile(d); }).join("") + '</div>' : "";
    if (g.length) h = (t.length > 8 ? "" : h) + '<h2>Grammatik</h2><div class="liste">' + g.map(function (r) { return self.regelZeile(r); }).join("") + '</div>' + (t.length > 8 ? h : "");
    return h || '<p class="klein">Nichts gefunden.</p>';
  },

  // ================= Mehr =================
  male_mehr: function () {
    var e = this.esc, E = KO.stand.einst, h = '<h1>Mehr</h1>';
    var offen = Array.prototype.map.call(this.el("v-mehr").querySelectorAll("details"), function (d) { return d.open; });   // aufgeklappte Abschnitte merken
    h += '<details class="karte" open><summary>Einstellungen</summary>' +
      '<label>Neue Karten pro Tag<select id="sNeu">' + [0, 5, 10, 15, 20, 30].map(function (n) { return '<option' + (E.neu === n ? " selected" : "") + '>' + n + '</option>'; }).join("") + '</select></label>' +
      '<label class="haken"><input type="checkbox" id="sAuto"' + (E.auto ? " checked" : "") + '> Ton automatisch abspielen</label>' +
      '<label class="haken"><input type="checkbox" id="sDeko"' + (E.deko ? " checked" : "") + '> Auch Deutsch → Koreanisch abfragen</label>' +
      '<label class="haken"><input type="checkbox" id="sWeiter"' + (E.weiter ? " checked" : "") + '> In Übungen nach einer richtigen Antwort von selbst weitergehen</label>' +
      '<p class="klein">Tasten am PC: Leertaste aufdecken und „Gewusst“, 1 nicht gewusst, 2 gewusst, 3 leicht, A anhören, Z Bewertung zurücknehmen. In den Übungen 1 bis 4 für die Antworten.</p></details>';
    h += '<details class="karte"><summary>Sichern und Laden</summary><p>Der Lernstand liegt nur in diesem Browser auf diesem Gerät. Mit einer Sicherungsdatei überträgst du ihn auf ein anderes Gerät oder hebst ihn auf.</p>' +
      '<div class="knopfzeile"><button class="neben" data-akt="sichern">Sicherungsdatei speichern</button><label class="neben dateiwahl">Sicherungsdatei laden<input type="file" id="ladeDatei" accept=".json,.txt,application/json,text/plain"></label></div>' +
      (this.teilbar() ? '<button class="neben" data-akt="teilen">Sicherungsdatei teilen (an dich selbst schicken)</button>' : "") + '<p class="klein" id="sichMeldung">' +
      (KO.stand.sich ? "Letzte Sicherungsdatei: " + KO.datum(KO.stand.sich) + "." : "Bisher keine Sicherungsdatei gespeichert.") + '</p>';
    var kop = KO.kopie();
    if (kop) h += '<p><b>Kopie im Browser:</b> Stand vom ' + KO.datum(kop.tag) + ' mit ' + Object.keys(kop.stand.karten).length + ' Lernkarten. Sie wird einmal am Tag von selbst angelegt und hilft, wenn der Lernstand versehentlich zurückgesetzt wurde.</p>' +
      '<button class="neben" data-akt="kopieLaden">Kopie wiederherstellen</button>';
    if (navigator.storage && navigator.storage.persist) h += '<p id="schutzText" class="klein">Browser dürfen Daten selten besuchter Seiten von selbst löschen. Mit dem Knopf bittest du den Browser, das hier nicht zu tun.</p>' +
      '<button class="neben" data-akt="schuetzen" id="schutzKnopf">Lernstand vor dem Löschen durch den Browser schützen</button>';
    h += '</details>';
    h += '<details class="karte"><summary>Ton für unterwegs</summary><p>Lädt alle Tondateien aufs Gerät, damit sie auch ohne Internet abgespielt werden (' + KO.tonListe().length + ' kleine Dateien).</p><button class="neben" data-akt="tonLaden">Alle Tondateien laden</button><p class="klein" id="tonMeldung"></p></details>';
    h += '<details class="karte"><summary>Durchsicht für Muttersprachler</summary><p>Hier kann jemand, der Koreanisch als Muttersprache spricht, Fehler im Text oder im Ton markieren. Der Bericht lässt sich kopieren und weitergeben.</p>' +
      '<label>Lektion<select id="pLek">' + KO.lektionsFolge().sort().map(function (id) { return '<option value="' + id + '"' + (UI.pruefLek === id ? " selected" : "") + '>' + e(KO.lektionen[id].titel) + '</option>'; }).join("") + '</select></label><div id="pListe"></div>' +
      '<button class="neben" data-akt="bericht">Bericht anzeigen</button><textarea id="pBericht" readonly hidden rows="8"></textarea></details>';
    h += '<details class="karte"><summary>Lernstand zurücksetzen</summary><p>Löscht alle Lernstände, eigenen Karten und Markierungen auf diesem Gerät.</p><button class="neben schlecht" data-akt="zurueckSetzen" id="rKnopf">Alles löschen</button></details>';
    h += '<p class="klein">Stimme: Supertonic (Supertone, Seoul), einmalig erzeugt. Wiederholung nach dem FSRS-Verfahren. Inhalte ohne Gewähr – Fehler bitte über die Durchsicht melden.</p>';
    this.el("v-mehr").innerHTML = h;
    if (offen.length) Array.prototype.forEach.call(this.el("v-mehr").querySelectorAll("details"), function (d, i) { d.open = !!offen[i]; });
    var self = this;
    this.el("sNeu").onchange = function () { E.neu = parseInt(this.value, 10) || 0; KO.speichere(); };
    this.el("sAuto").onchange = function () { E.auto = this.checked; KO.speichere(); };
    this.el("sDeko").onchange = function () { E.deko = this.checked; KO.speichere(); };
    this.el("sWeiter").onchange = function () { E.weiter = this.checked; KO.speichere(); };
    this.el("pLek").onchange = function () { self.pruefLek = this.value; self.malePruef(); };
    this.el("ladeDatei").onchange = function () { self.ladeDatei(this.files[0]); this.value = ""; };
    if (!this.pruefLek) this.pruefLek = this.el("pLek").value;
    this.malePruef();
    if (navigator.storage && navigator.storage.persisted) navigator.storage.persisted().then(function (ja) { if (ja) self.schutzAn(); }, function () {});
  },
  schutzAn: function () {
    var t = this.el("schutzText"), k = this.el("schutzKnopf");
    if (t) t.textContent = "Der Browser hat zugesagt, den Lernstand nicht von selbst zu löschen. Wer die Browserdaten von Hand löscht, löscht ihn trotzdem.";
    if (k) k.hidden = true;
  },
  malePruef: function () {
    var l = KO.lektionen[this.pruefLek], e = this.esc, P = KO.stand.pruef, box = this.el("pListe");
    var zeilen = l.dinge.slice();                      // Wörter und Sätze der Lektion, danach die Beispiele ihrer Grammatikregeln
    KO.regeln.forEach(function (r) { if (r.lek === l.id) zeilen = zeilen.concat(r.bsp); });
    if (KO.gespraech[l.id]) zeilen = zeilen.concat(KO.gespraech[l.id].z);
    box.innerHTML = zeilen.map(function (d) {
      var p = P[d.id] || {};
      return '<div class="pruef" data-id="' + d.id + '"><div class="zeile ding"><button class="spiel" data-akt="ton" data-id="' + d.id + '" aria-label="Anhören">▶</button><span class="mitte"><span class="k" lang="ko">' + e(d.ko) + '</span><span class="d">' + e(d.de) + '</span></span></div>' +
        '<div class="pzeile"><label class="haken"><input type="checkbox" data-f="text"' + (p.text ? " checked" : "") + '> Text falsch</label><label class="haken"><input type="checkbox" data-f="ton"' + (p.ton ? " checked" : "") + '> Ton falsch</label><input type="text" data-f="k" placeholder="Besser wäre …" value="' + e(p.k || "") + '"></div></div>';
    }).join("");
    box.onchange = function (ev) {
      var z = ev.target.closest(".pruef"); if (!z) return;
      var id = z.getAttribute("data-id"), p = P[id] || (P[id] = {}), f = ev.target.getAttribute("data-f");
      if (f === "k") p.k = ev.target.value.trim(); else p[f] = ev.target.checked;
      if (!p.text && !p.ton && !p.k) delete P[id];
      KO.speichere();
    };
  },
  // Sicherungsdatei: zum Speichern als .json; zum Teilen als .txt mit demselben Inhalt, weil das Teilen-Menü der Handys .json oft nicht annimmt
  sicherungsName: function (endung) {
    var d = new Date(KO.jetzt());
    return "koreanisch-lernstand-" + d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2) + "." + endung;
  },
  teilDatei: function (inhalt) {
    try { return new File([inhalt], this.sicherungsName("txt"), { type: "text/plain" }); } catch (e) { return null; }
  },
  teilbar: function () {
    var f = this.teilDatei("{}");
    try { return !!(f && navigator.share && navigator.canShare && navigator.canShare({ files: [f] })); } catch (e) { return false; }
  },
  ladeDatei: function (datei) {
    var m = this.el("sichMeldung"), self = this;
    if (!datei) return;
    var r = new FileReader();
    r.onload = function () {
      var s = null; try { s = KO.pruefeStand(JSON.parse(r.result)); } catch (e) { s = null; }
      if (!s) { m.textContent = "Das ist keine gültige Sicherungsdatei dieser App."; return; }
      KO.kopiere(true);                                // den bisherigen Stand als Kopie aufheben, falls die falsche Datei gewählt wurde
      KO.stand = s; KO.stand.sich = KO.heute(); KO.kopieTag = KO.heute(); KO.speichere();
      self.male_mehr(); self.el("sichMeldung").textContent = "Geladen: " + Object.keys(s.karten).length + " Lernkarten, " + s.eigene.length + " eigene Karten.";
    };
    r.readAsText(datei);
  },

  // ================= Aktionen =================
  akt: {
    // data-stelle: Rückweg innerhalb der Seite („‹ Grammatik“) – die Liste steht dann wieder dort, wo man war
    nav: function (e) { this.brichAb(); this.zeig(e.getAttribute("data-ziel"), { stelle: !!e.getAttribute("data-stelle") }); },
    suche: function () { this.brichAb(); this.kartenReiter = "suche"; this.zeig("karten"); var s = this.el("such"); if (s) s.focus(); },
    einheit: function () { this.starteEinheit(0); },
    mehrNeue: function () { this.starteEinheit(5); },
    abbruch: function () { this.brichAb(); this.zeig("heute"); },
    rueckgaengig: function () { this.nimmZurueck(); },
    ton: function (e) { KO.ton.spiele(KO.ding(e.getAttribute("data-id")), !!e.getAttribute("data-langsam")); },
    merken: function (e) {
      var id = e.getAttribute("data-id"), g = KO.stand.gemerkt;
      if (g[id]) delete g[id]; else g[id] = 1;
      KO.speichere();
      e.classList.toggle("an", !!g[id]); e.textContent = g[id] ? "★" : "☆";
    },
    weiterNeu: function () { var d = KO.ding(this.jetzt.ding); this.wieder({ art: "erst", karte: KO.ersteKarte(d) }); this.naechste(); },
    auf: function () { this.jetzt.offen = true; this.maleKarte(); },
    note: function (e) { this.note(parseInt(e.getAttribute("data-g"), 10)); },
    wahl: function (e) { var j = this.jetzt; j.geloest = true; j.richtig = e.getAttribute("data-w") === j.luecke.richtig; this.maleKarte(); },
    stein: function (e) {
      var j = this.jetzt; j.gelegt.push(parseInt(e.getAttribute("data-nr"), 10));
      if (j.gelegt.length === j.bau.steine.length) { j.geloest = true; j.richtig = j.gelegt.map(function (nr) { return j.bau.steine[nr]; }).join(" ") === j.bau.richtig.join(" "); }
      this.maleKarte();
    },
    zurueck: function (e) { var j = this.jetzt, nr = parseInt(e.getAttribute("data-nr"), 10); j.gelegt = j.gelegt.filter(function (x) { return x !== nr; }); this.maleKarte(); },
    lege: function (e) {
      var j = this.jetzt; j.gelegt.push(parseInt(e.getAttribute("data-nr"), 10));
      if (j.gelegt.length === j.silben.richtig.length) { j.geloest = true; j.richtig = UE.gelegtRichtig(j.silben, j.gelegt); }
      this.maleKarte();
    },
    legeWeg: function (e) { var j = this.jetzt, nr = parseInt(e.getAttribute("data-nr"), 10); j.gelegt = j.gelegt.filter(function (x) { return x !== nr; }); this.maleKarte(); },
    weiterAuto: function () { this.note(this.jetzt.richtig ? 3 : 1); },
    dochRichtig: function () { this.jetzt.richtig = true; this.note(3); },
    lektion: function (e) { this.lektion = e.getAttribute("data-id"); this.zeig("lektion"); },
    pin: function () { var E = KO.stand.einst; E.pin = E.pin === this.lektion ? "" : this.lektion; KO.speichere(); this.male_lektion(); },
    abhaken: function () { this.abhakModus = "woerter"; this.zeig("abhaken"); },
    einstufung: function () { this.abhakModus = "lektionen"; this.zeig("abhaken"); },
    regel: function (e) { this.regelId = e.getAttribute("data-id"); this.zeig("regel"); },
    alleAn: function () { Array.prototype.forEach.call(this.el("v-abhaken").querySelectorAll("input[type=checkbox]"), function (c) { c.checked = true; }); },
    alleAus: function () { Array.prototype.forEach.call(this.el("v-abhaken").querySelectorAll("input[type=checkbox]"), function (c) { c.checked = false; }); },
    abhakenFertig: function () {
      var ids = Array.prototype.map.call(this.el("v-abhaken").querySelectorAll("input[type=checkbox]:checked"), function (c) { return c.value; });
      if (this.abhakModus === "lektionen") {
        var alle = [];
        ids.forEach(function (lek) { KO.lektionen[lek].dinge.forEach(function (d) { alle.push(d.id); }); });
        KO.hakeAb(alle); this.zeig("lektionen");
      } else { KO.hakeAb(ids); this.zeig("lektion"); }
    },
    reiter: function (e) { this.kartenReiter = e.getAttribute("data-r"); this.male_karten(); },
    eigeneNeu: function () {
      var ko = this.el("eKo").value.trim(), de = this.el("eDe").value.trim(), n = this.el("eNotiz").value.trim();
      if (!ko || !de) { this.el("eMeldung").textContent = "Bitte Koreanisch und Deutsch ausfüllen."; return; }
      KO.stand.eigene.push({ id: "e" + KO.jetzt().toString(36), ko: ko, de: de, notiz: n });
      KO.speichere(); this.male_karten();
    },
    eigeneWeg: function (e) {
      var id = e.getAttribute("data-id"), s = KO.stand;
      if (e.getAttribute("data-sicher") !== "1") { e.setAttribute("data-sicher", "1"); e.textContent = "wirklich löschen?"; return; }
      s.eigene = s.eigene.filter(function (x) { return x.id !== id; });
      delete s.karten[id + ":r"]; delete s.karten[id + ":p"]; delete s.gemerkt[id];
      KO.speichere(); this.male_karten();
    },
    sichern: function () {
      var name = this.sicherungsName("json");
      var a = document.createElement("a"), url = URL.createObjectURL(new Blob([JSON.stringify(KO.stand)], { type: "application/json" }));
      a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 2000);
      KO.stand.sich = KO.heute(); KO.speichere();
      var m = this.el("v-mehr").hidden ? null : this.el("v-mehr").querySelector("#sichMeldung");
      if (m) m.textContent = "Gespeichert als " + name + " (im Download-Ordner).";
      else if (!this.el("v-heute").hidden) this.male_heute();
    },
    teilen: function () {
      var f = this.teilDatei(JSON.stringify(KO.stand)), m = this.el("v-mehr").querySelector("#sichMeldung");
      if (!f) return;
      navigator.share({ files: [f], title: "Koreanisch-Lernstand" }).then(function () {
        KO.stand.sich = KO.heute(); KO.speichere();
        if (m) m.textContent = "Geteilt als " + f.name + ". Auf dem anderen Gerät die Datei speichern und hier mit „Sicherungsdatei laden“ einlesen.";
      }, function (fehler) {
        if (m && !(fehler && fehler.name === "AbortError")) m.textContent = "Teilen hat nicht geklappt. Nimm stattdessen „Sicherungsdatei speichern“.";
      });
    },
    kopieLaden: function (e) {
      if (e.getAttribute("data-sicher") !== "1" && Object.keys(KO.stand.karten).length) { e.setAttribute("data-sicher", "1"); e.textContent = "Der jetzige Lernstand wird ersetzt. Nochmal tippen."; return; }
      if (KO.kopieZurueck()) this.zeig("heute");
    },
    schuetzen: function (e) {
      var self = this;
      navigator.storage.persist().then(function (ja) {
        if (ja) self.schutzAn();
        else self.el("schutzText").textContent = "Der Browser hat das abgelehnt oder noch nicht entschieden. Chrome sagt meist erst zu, wenn die Seite als App installiert oder oft besucht ist; Firefox fragt nach. Die Sicherungsdatei schützt in jedem Fall.";
      }, function () {});
    },
    tonLaden: function (e) {
      var m = this.el("tonMeldung"); e.disabled = true; m.textContent = "Lade …";
      KO.ton.ladeAlle(function (f, x, g) { m.textContent = (f + x) + " von " + g + " …"; }).then(function (r) {
        m.textContent = r.fehler ? r.fertig + " Dateien geladen, " + r.fehler + " nicht erreichbar. Später noch einmal versuchen." : "Alle " + r.fertig + " Tondateien liegen auf dem Gerät.";
        e.disabled = false;
      }, function (err) { m.textContent = err.message; e.disabled = false; });
    },
    bericht: function () {
      var P = KO.stand.pruef, ids = Object.keys(P).sort(), t = this.el("pBericht");
      var text = ids.length ? ids.map(function (id) { var d = KO.ding(id), p = P[id]; return id + " | " + (d ? d.ko + " | " + d.de : "?") + " | " + [p.text ? "Text falsch" : "", p.ton ? "Ton falsch" : "", p.k || ""].filter(function (x) { return x; }).join(" · "); }).join("\n") : "Nichts markiert.";
      t.hidden = false; t.value = text; t.focus(); t.select();
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).catch(function () {});
    },
    zurueckSetzen: function (e) {
      if (e.getAttribute("data-sicher") !== "1") { e.setAttribute("data-sicher", "1"); e.textContent = "Wirklich alles löschen? Nochmal tippen."; return; }
      KO.kopiere(true);                                // letzter Stand bleibt als Kopie im Browser (Mehr → Sichern und Laden)
      KO.stand = KO.leer(); KO.kopieTag = KO.heute(); KO.speichere(); this.zeig("heute");
    }
  }
};
document.addEventListener("DOMContentLoaded", function () { UI.start(); });
