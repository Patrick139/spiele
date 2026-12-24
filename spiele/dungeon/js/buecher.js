// buecher.js — drei Schirme der Oberflaeche: das Aufgabenbuch (Taste J), Walburgas Waren und das Schlussbild.
// Nutzt die Bausteine aus oberflaeche.js (UI.teile). Inhalte: aufgaben.js (buchText), haendler.js (waren, kaufen), enden.js.
"use strict";
(function () {
  const T = UI.teile, { h, knopf, zu, zeichen, itemBild, werteListe, besserPfeil, BAU } = T;
  const zahlwort = n => ["kein", "ein", "zwei", "drei", "vier", "fünf", "sechs", "sieben", "acht", "neun"][n] || String(n);
  const kreuzer = n => n + " Kreuzer";

  T.endenSatz = function () { const n = endenGesehen().length, a = Object.keys(ENDEN).length; return n >= a ? "Alle fünf Ausgänge gesehen" : "Von fünf Ausgängen hast du " + (n === 1 ? "einen" : zahlwort(n)) + " gesehen"; };

  // ---- Aufgabenbuch ------------------------------------------------------------------------------------------------
  BAU.aufgaben = function (z) {
    const da = AUFGABEN_FOLGE.filter(id => aufgabe(id)), fertig = id => ["fertig", "veruntreut", "behalten"].includes(aufgabe(id)), alle = da.filter(id => !fertig(id)).concat(da.filter(fertig)), w = zeugen(), unholde = unholdBuch(), links = Math.max(0, Math.floor((alle.length - 3 - unholde.length - (z.kerben ? 1 : 0)) / 2));      // so viele stehen noch auf der linken Seite
    const NAMEN = { agnes: "Mutter Agnes", brandt: "Brandt", ilse: "Schwester Ilse", walburga: "Walburga", berta: "Berta", marthe: "Marthe Hagen" };
    const eintrag = id => h("article", { klasse: fertig(id) ? "erledigt" : "" }, h("h3", {}, AUFGABEN[id].titel, h("small", {}, AUFGABEN[id].wer)), h("p", {}, buchText(id)));
    const reden = w.length === 0 ? "Bis jetzt will niemand reden." : "Am Brunnen " + (w.length === 1 ? "will reden: " : "wollen reden: ") + w.map(k => NAMEN[k]).join(", ") + ".";
    return h("div", { klasse: "mitte" }, h("section", { klasse: "buch" }, h("header", {}, h("h2", {}, "Was zu tun ist"), zu(() => { z.buchOffen = false; })),
      h("div", { klasse: "rollt seiten" },
        h("div", {}, h("article", {}, h("h3", {}, "Die neun Kinder"), h("p", {}, hauptText())),
          h("article", {}, h("h3", {}, "Wer am Brunnen redet"), h("p", {}, reden), h("p", { klasse: "klein" }, w.length ? "Jeder, der redet, macht Ambros schwächer." : "Im Dorf wissen einige mehr, als sie sagen. Hilf ihnen, dann reden sie.")),
          z.kerben ? h("article", {}, h("h3", {}, "Das Kerbholz"), h("p", {}, "Du hast bei Walburga noch " + (z.kerben === 1 ? "eine Kerbe" : zahlwort(z.kerben) + " Kerben") + " offen, " + kreuzer(KERBE_WERT) + " für jede. Bezahl sie, bevor du ganz hinuntergehst.")) : null, unholde.length ? h("article", {}, h("h3", {}, "Vor wem du dich in Acht nimmst"), unholde.map(u => h("p", { klasse: u.tot ? "klein" : "" }, h("b", {}, u.tot ? "" : u.name + ". "), u.text))) : null, alle.slice(0, links).map(eintrag)),
        h("div", {}, alle.length ? alle.slice(links).map(eintrag) : h("article", {}, h("p", { klasse: "klein" }, "Hier steht noch nichts. Red mit den Leuten im Dorf.")))),
      h("nav", { klasse: "fuss" }, knopf("Zuklappen", () => { z.buchOffen = false; }, { erst: true, taste: "zurueck" }))));
  };

  // ---- Walburgas Waren --------------------------------------------------------------------------------------------------
  let wahl = null, frage = "";                                       // wahl = { art: "ware", id } oder { art: "beutel", idx }; frage = Ware, die nur mit Kerbe geht
  let info = null, bau = null;
  const bildVon = w => w.item ? h("img", { src: itemBild(w.item), alt: "" }) : h("span", { klasse: "icon", html: zeichen(w.bild) });
  function kauf(z, w) {
    const k = kreditMoeglich(z, w.preis);
    if (w.aus) { UI.meldung(w.aus); return; }
    if (k < 0) { UI.meldung(aufgabe("kraxe") === "veruntreut" ? "Dafür reicht dein Geld nicht." : "So viel schreibt dir Walburga nicht an."); return; }
    if (k > 0 && frage !== w.id) { frage = w.id; zeig(z, wahl); return; }
    frage = ""; if (kaufen(z, w) && w.item) wahl = null;
  }
  function verkauf(z, i) { if (verkaufen(z, i)) { wahl = null; frage = ""; } }
  function zeig(z, w) {
    if (!info) return; if (!wahl || !w || wahl.id !== w.id) frage = ""; wahl = w;
    if (bau) bau.querySelectorAll("[data-w]").forEach(e => e.classList.toggle("wahl", !!w && e.dataset.w === (w.art === "ware" ? w.id : "b" + w.idx)));
    if (w && w.art === "beutel") {
      const it = fp().beutel[w.idx]; if (!it) return zeig(z, null);
      info.replaceChildren(h("div", {}, ...werteListe(it, fp().ausruestung[it.slot] || null)), h("nav", {}, knopf("Verkaufen für " + kreuzer(verkaufsPreis(it)), () => verkauf(z, w.idx), { k: "gross" }))); return;
    }
    const x = w && waren(z).find(q => q.id === w.id);
    if (!x) { info.replaceChildren(h("p", { klasse: "leise" }, "„Schau dich in Ruhe um. Was du nicht mehr brauchst, kauf ich dir ab.“")); return; }
    const k = kreditMoeglich(z, x.preis), alt = x.item ? fp().ausruestung[x.item.slot] || null : null;
    const text = x.aus ? h("p", { klasse: "leise" }, x.aus) : (k < 0 ? h("p", { klasse: "warn" }, "Dir fehlen " + kreuzer(x.preis - z.geld) + ".") :
      (k > 0 ? h("p", { klasse: "warn" }, "Dir fehlen " + kreuzer(x.preis - z.geld) + ". Walburga schreibt es an, das macht " + (k === 1 ? "eine Kerbe" : zahlwort(k) + " Kerben") + ".") : null));
    info.replaceChildren(h("div", {}, ...(x.item ? werteListe(x.item, alt) : [h("h4", {}, x.name), h("p", {}, x.text)])), h("nav", {}, text,
      x.aus || k < 0 ? null : knopf(k > 0 ? (frage === x.id ? "Ja, schreib es an" : "Anschreiben lassen") : "Kaufen für " + kreuzer(x.preis), () => kauf(z, x), { k: k > 0 ? "rot" : "gross" })));
  }
  T.ladenNeben = function () { const z = zustand; if (wahl && wahl.art === "beutel") verkauf(z, wahl.idx); else if (z.kerben) kerbeZahlen(z); };
  BAU.laden = function (z) {
    info = h("div", { klasse: "info" }); const f = fp(), r = T.reiter() % 2, finger = () => STEU.modus === "touch";
    const ware = (w, i) => { const g = { art: "ware", id: w.id }, k = kreditMoeglich(z, w.preis), e = h("button", { klasse: "ware" + (w.aus || k < 0 ? " aus" : ""), "data-w": w.id, "data-nav": i ? "ja" : "erst", type: "button", style: w.item ? "--s:" + SELTENHEIT[w.item.seltenheit].farbe : null, an: ev => { ev.stopPropagation(); if (finger() && !(wahl && wahl.id === w.id)) { zeig(z, g); return; } zeig(z, g); kauf(z, w); } }, bildVon(w), h("b", {}, w.name, w.item ? besserPfeil(w.item) : null), h("em", { klasse: k > 0 ? "warn" : "" }, w.preis)); e.fokusFn = () => zeig(z, g); e.addEventListener("mouseenter", () => { if (STEU.modus === "maus" && !(wahl && wahl.id === w.id)) zeig(z, g); }); return e; };
    const platz = i => { const it = f.beutel[i], g = { art: "beutel", idx: i }, e = h("button", { klasse: "platz" + (it ? "" : " leer"), "data-w": "b" + i, style: it ? "--s:" + SELTENHEIT[it.seltenheit].farbe : null, "data-nav": it ? "ja" : null, type: "button", "aria-label": it ? it.name : "leer", an: ev => { ev.stopPropagation(); if (!it) { zeig(z, null); return; } if (wahl && wahl.art === "beutel" && wahl.idx === i && finger()) verkauf(z, i); else zeig(z, g); } }, it ? h("img", { src: itemBild(it), alt: "" }) : null, besserPfeil(it), it ? h("small", {}, verkaufsPreis(it)) : null); e.fokusFn = () => zeig(z, g); e.addEventListener("mouseenter", () => { if (STEU.modus === "maus" && it) zeig(z, g); }); return e; };
    const st = aufgabe("kraxe");
    bau = h("div", { klasse: "mitte" }, h("section", { klasse: "tafel breit laden" }, h("header", {}, h("div", {}, h("h2", {}, "Walburgas Kraxe"), h("small", {}, st === "fertig" ? "Für dich zum Einkaufspreis" : (st === "veruntreut" ? "Angeschrieben wird nichts" : "Salben, Klingen, Kerzen und mehr"))), h("strong", { klasse: "geldstand" }, h("span", { klasse: "icon", html: zeichen("muenze") }), kreuzer(z.geld)), zu(() => { z.ladenOffen = false; })),
      h("div", { klasse: "reiter schmal" }, ["Kaufen", "Verkaufen"].map((t, i) => h("button", { klasse: i === r ? "an" : "", type: "button", an: () => T.setzReiter(i) }, t))),
      h("div", { klasse: "spalten rollt" },
        h("div", { klasse: "spalte" + (r ? "" : " an") }, h("h3", {}, "Was sie dabeihat"), waren(z).map(ware),
          z.kerben ? h("div", { klasse: "kerbzeile" }, h("p", {}, z.kerben === 1 ? "Eine Kerbe ist noch offen." : zahlwort(z.kerben).replace(/^./, c => c.toUpperCase()) + " Kerben sind noch offen."), knopf("Eine bezahlen, " + kreuzer(KERBE_WERT), () => { if (!kerbeZahlen(z)) UI.meldung("Dafür reicht dein Geld nicht."); }, { aus: z.geld < KERBE_WERT, taste: "neben" })) : null),
        h("div", { klasse: "spalte" + (r ? " an" : "") }, h("h3", {}, "Dein Beutel ", h("small", {}, f.beutel.length + " / " + BEUTEL_MAX)), h("div", { klasse: "beutel" }, [...Array(BEUTEL_MAX).keys()].map(platz)))),
      info));
    const w = wahl, k = frage; setTimeout(() => { zeig(z, w); frage = k; }); return bau;
  };

  // ---- Schlussbild ------------------------------------------------------------------------------------------------------------
  BAU.ende = function (z) {
    const e = ENDEN[z.endeId] || { titel: SPIELTITEL, rat: "" }, w = zeugenZahl();
    return h("div", { klasse: "tod ruhig" }, h("p", { klasse: "leise" }, SPIELTITEL), h("h1", {}, e.titel), h("p", {}, z.spieler.held.name + ", Stufe " + fp().stufe + (z.tode ? ", " + (z.tode === 1 ? "einmal" : z.tode + "-mal") + " gestorben" : ", kein einziges Mal gestorben") + ". " + (w === 0 ? "Am Brunnen hat niemand geredet." : (w === 1 ? "Am Brunnen hat einer geredet." : "Am Brunnen haben " + zahlwort(w) + " geredet."))),
      h("p", { klasse: "kerze" }, T.endenSatz() + ". " + e.rat), h("nav", {}, knopf("Zurück ins Dorf", insDorf, { erst: true, k: "gross", klein: "vor dem letzten Abstieg" }), knopf("Zum Titelbild", insTitel), h("a", { klasse: "knopf leise", "data-nav": "ja", href: "../../index.html" }, "‹ Alle Spiele")));
  };
})();
