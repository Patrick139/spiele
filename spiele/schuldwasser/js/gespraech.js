// gespraech.js — Gespräche lesen (Textformat aus dem Bauplan) und führen. Setzt kern.js und bedingung.js voraus, läuft ohne Seite.
// Schnittstelle: GES.lade(figur, text) (in js/gespraeche/*.js) · GES.beginne(figur, stand, knoten?) → Sitzung mit weiter() und waehle(nr)
// · GES.alle() → gelesene Knoten je Figur · GES.pruefe({ einstiege }) → { fehler, hinweise } · GES.fuelle(text, stand) setzt {name}, {zahl}, {Zahl} ein
// · GES.spur = fn(art, datei, knoten, nr) meldet den Prüfungen, was im Ablauf erreicht wurde. Lesefehler landen mit Zeilennummer in GES.fehler.
"use strict";
var GES = (function () {
  const G = { fehler: [], spur: null, MARKEN: ["hand", "luege", "drohen", "koennen", "gehen", "zahlen"], LANG_ZEILE: 180, LANG_WAHL: 70 };
  const dateien = {};                                                            // figur → { knoten: { name: Knoten }, reihe: [Namen] }

  // ---- Lesen ---------------------------------------------------------------------------------------------------------------------------------
  const ZIEL = /^(?:[a-z0-9_]+\.)?[a-z0-9_]+$/;
  const SPRECHER = /^([A-ZÄÖÜ][A-Za-zÄÖÜäöüß]*(?: [A-ZÄÖÜ][A-Za-zäöüß]+)?): (.+)$/;
  function kurzwert(text) {                                                       // kurzer, fester Wert aus dem Auswahltext: neue Zeilen verschieben alte Spielstände nicht
    let h = 2166136261; for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 16777619); }
    return (h >>> 0).toString(36);
  }
  G.kurzwert = kurzwert;
  // Zerlegt den Text einer Datei. Gibt { knoten, reihe, fehler: ["Zeile 12: …"] } zurück und wirft nie.
  G.lies = function (figur, text) {
    const D = { knoten: {}, reihe: [] }, fehler = []; let k = null, zu = false;
    const zeilen = String(text).split("\n");
    const bed = (t, art, nr) => { const f = BED.fehler(t, art); if (f) fehler.push("Zeile " + nr + ": " + f); return t; };
    const zielOk = (z, nr) => { if (!ZIEL.test(z)) fehler.push("Zeile " + nr + ": Sprungziel „" + z + "“ ist kein Knotenname (a-z, 0-9, _; andere Datei als figur.knoten)"); return z; };
    for (let nr = 1; nr <= zeilen.length; nr++) {
      let z = zeilen[nr - 1].trim(); if (!z || z.startsWith("//")) continue;
      const melde = was => fehler.push("Zeile " + nr + ": " + was);
      if (z.startsWith("==")) {
        const n = z.slice(2).trim();
        if (!/^[a-z0-9_]+$/.test(n)) { melde("Knotenname „" + n + "“: nur a-z, 0-9 und _"); k = null; continue; }
        if (n === "ende") { melde("„ende“ ist kein Knoten, sondern beendet das Gespräch"); k = null; continue; }
        if (D.knoten[n]) melde("Knoten „" + n + "“ gibt es schon (Zeile " + D.knoten[n].zeile + ")");
        k = D.knoten[n] = { name: n, zeile: nr, teile: [], wahl: [] }; if (!D.reihe.includes(n)) D.reihe.push(n); zu = false; continue;
      }
      if (!k) { melde("Text vor dem ersten Knoten (== name)"); continue; }
      // Auswahl: * oder +, dann Marken [..] und Bedingung {..} in beliebiger Reihenfolge, Text, -> ziel
      if ((z[0] === "*" || z[0] === "+") && z[1] === " ") {
        const w = { nr: k.wahl.length, zeile: nr, bleibt: z[0] === "+", marken: [], bed: "", text: "", ziel: "ende" }; let r = z.slice(2).trim(), m;
        for (;;) {
          if ((m = /^\[([^\]]*)\]\s*/.exec(r))) { if (!G.MARKEN.includes(m[1])) melde("Marke [" + m[1] + "] gibt es nicht (" + G.MARKEN.join(", ") + ")"); else w.marken.push(m[1]); r = r.slice(m[0].length); }
          else if ((m = /^\{([^}]*)\}\s*/.exec(r))) { if (w.bed) melde("zwei Bedingungen an einer Auswahl"); w.bed = bed(m[1].trim(), "b", nr); if (/^(name|zahl|Zahl)$/.test(m[1])) melde("{" + m[1] + "} am Anfang gilt als Bedingung; den Platzhalter nicht an den Anfang stellen"); r = r.slice(m[0].length); }
          else break;
        }
        m = /\s*->\s*(\S+)\s*$/.exec(r);
        if (!m) melde("Auswahl ohne Sprungziel (-> knoten)"); else { w.ziel = zielOk(m[1], nr); r = r.slice(0, m.index); }
        w.text = r.trim(); if (!w.text) melde("Auswahl ohne Text");
        w.schluessel = figur + "." + k.name + "." + kurzwert(w.text);
        if (k.wahl.some(a => a.schluessel === w.schluessel)) melde("derselbe Auswahltext steht zweimal im Knoten „" + k.name + "“");
        if (zu) melde("Auswahl nach einem Sprung: wird nie erreicht");
        k.wahl.push(w); continue;
      }
      if (k.wahl.length) { melde("nach den Auswahlzeilen darf im Knoten „" + k.name + "“ nichts mehr kommen"); continue; }
      if (zu) { melde("Zeile nach einem Sprung: wird nie erreicht"); continue; }
      const t = { art: "", zeile: nr, bed: "" };
      if (z[0] === "?") {                                                         // Weiche
        const m = /^\?\s*(.*?)\s*->\s*(\S+)$/.exec(z);
        if (!m) { melde("Weiche ohne Sprungziel (? bedingung -> knoten)"); continue; }
        t.art = "weiche"; t.bed = bed(m[1], "b", nr); t.ziel = zielOk(m[2], nr); if (!m[1]) melde("Weiche ohne Bedingung (dafür gibt es den Sprung „-> knoten“)"); k.teile.push(t); continue;
      }
      if (z[0] === "{") {
        const j = z.indexOf("}"); if (j < 0) { melde("„{“ ohne „}“"); continue; }
        t.bed = bed(z.slice(1, j).trim(), "b", nr); if (/^(name|zahl|Zahl)$/.test(t.bed)) melde("{" + t.bed + "} am Zeilenanfang gilt als Bedingung; den Platzhalter nicht an den Anfang stellen");
        z = z.slice(j + 1).trim(); if (!z) { melde("Bedingung ohne Zeile"); continue; }
      }
      if (z.startsWith("->")) {
        const n = z.slice(2).trim(); t.ziel = zielOk(n, nr);
        if (t.bed) t.art = "weiche"; else { t.art = "sprung"; zu = true; }
        k.teile.push(t); continue;
      }
      if (z[0] === "!" ) { t.art = "wirkung"; t.tu = bed(z.slice(1).trim(), "w", nr); if (!t.tu) melde("leere Wirkung"); k.teile.push(t); continue; }
      if (z[0] === "(") { if (!z.endsWith(")")) melde("Regie ohne schließende Klammer"); t.art = "regie"; t.text = z.replace(/^\(\s*/, "").replace(/\s*\)$/, ""); if (!t.text) melde("leere Regie"); k.teile.push(t); continue; }
      const m = SPRECHER.exec(z);
      if (!m) { melde("weder Zeile („Name: Text“) noch Regie, Wirkung, Weiche, Sprung oder Auswahl: „" + z.slice(0, 40) + "“"); continue; }
      t.art = "zeile"; t.name = m[1]; t.text = m[2].trim(); k.teile.push(t);
    }
    return { knoten: D.knoten, reihe: D.reihe, fehler };
  };
  G.lade = function (figur, text) {
    const D = G.lies(figur, text); if (dateien[figur]) D.fehler.unshift("Zeile 1: für „" + figur + "“ ist schon ein Gespräch geladen");
    D.fehler.forEach(f => G.fehler.push(figur + ", " + f)); dateien[figur] = { knoten: D.knoten, reihe: D.reihe };
  };
  G.alle = () => { const aus = {}; for (const f in dateien) aus[f] = dateien[f].knoten; return aus; };
  G.hat = (figur, knoten) => !!(dateien[figur] && dateien[figur].knoten[knoten || "start"]);
  G.leere = () => { for (const f in dateien) delete dateien[f]; G.fehler.length = 0; };

  // ---- Platzhalter und Sprecher ----------------------------------------------------------------------------------------------------------------
  G.zahlwort = n => typeof REG !== "undefined" ? REG.zahlwort(n) : String(n);
  G.fuelle = function (text, stand) {
    if (text.indexOf("{") < 0) return text;
    return text.replace(/\{(name|zahl|Zahl)\}/g, (m, w) => {
      if (w === "name") return stand.name;
      const z = G.zahlwort(BED.schuld(stand, "du", "gesa")); return w === "Zahl" ? z[0].toUpperCase() + z.slice(1) : z;
    });
  };
  const sprecher = {};
  G.wer = function (name) {                                                       // „Gesa“ → gesa, „Du“ → du
    if (name === "Du") return "du"; if (sprecher[name]) return sprecher[name];
    const L = typeof LEUTE !== "undefined" ? LEUTE : {}; let id = null;
    for (const k in L) if (L[k].kurz === name || L[k].name === name || (!L[k].kurz && L[k].name && L[k].name.split(" ")[0] === name)) { id = k; break; }
    if (!id) { const klein = name.toLowerCase().replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss").replace(/ /g, "_"); id = L[klein] || dateien[klein] ? klein : null; }
    if (id) sprecher[name] = id; return id;
  };

  // ---- Führen --------------------------------------------------------------------------------------------------------------------------------
  const spur = (art, datei, knoten, nr) => { if (G.spur) G.spur(art, datei, knoten, nr); };
  const sichtbar = (w, stand) => (w.bleibt || !stand.gesagt[w.schluessel]) && BED.pruefe(w.bed, stand);
  G.sichtbar = function (datei, knoten, stand) { const k = dateien[datei] && dateien[datei].knoten[knoten]; return k ? k.wahl.filter(w => sichtbar(w, stand)) : []; };
  function Sitzung(figur, stand) {
    const s = { figur, stand, datei: figur, knoten: null, aus: false, wartet: false }; let k = null, i = 0;
    function springe(ziel) {
      if (ziel === "ende") { k = null; return; }
      const p = ziel.indexOf("."), d = p > 0 ? ziel.slice(0, p) : s.datei, n = p > 0 ? ziel.slice(p + 1) : ziel;
      k = dateien[d] && dateien[d].knoten[n] || null; i = 0;
      if (!k) { SW.sende("meldung", { text: "Gespräch: Knoten " + d + "." + n + " fehlt", art: "fehler" }); return; }
      s.datei = d; s.knoten = n; spur("knoten", d, n, 0);
    }
    const ende = () => { if (!s.aus) { s.aus = true; s.wartet = false; SW.sende("gespraech", { figur, an: false }); } return { art: "ende" }; };
    const wahl = () => ({ art: "wahl", wahl: k.wahl.filter(w => sichtbar(w, stand)).map(w => ({ text: G.fuelle(w.text, stand), marken: w.marken.slice(), nr: w.nr })) });
    s.weiter = function () {
      if (s.aus) return { art: "ende" }; if (s.wartet) return wahl();
      for (let schutz = 0; schutz < 3000; schutz++) {
        if (!k) return ende();
        const t = k.teile[i];
        if (!t) {
          if (!k.wahl.length) return ende();
          const w = wahl(); if (!w.wahl.length) { spur("leer", s.datei, s.knoten, 0); return ende(); }
          s.wartet = true; return w;
        }
        i++;
        if (t.art === "weiche") { if (BED.pruefe(t.bed, stand)) { spur("weiche", s.datei, s.knoten, i - 1); springe(t.ziel); } else spur("vorbei", s.datei, s.knoten, i - 1); continue; }
        if (t.art === "sprung") { springe(t.ziel); continue; }
        if (t.bed) { if (!BED.pruefe(t.bed, stand)) continue; spur("bedingt", s.datei, s.knoten, i - 1); }
        if (t.art === "wirkung") { BED.wirke(t.tu, stand); continue; }
        if (t.art === "regie") { const text = G.fuelle(t.text, stand); return { art: "regie", text }; }
        const text = G.fuelle(t.text, stand), wer = G.wer(t.name) || figur; SW.sende("zeile", { figur: wer, text });
        return { art: "zeile", wer, name: t.name, text };
      }
      SW.sende("meldung", { text: "Gespräch " + s.datei + "." + s.knoten + " dreht sich im Kreis", art: "fehler" }); spur("kreis", s.datei, s.knoten, 0); return ende();
    };
    s.waehle = function (nr) {
      if (!s.wartet || !k) return false; const w = k.wahl[nr]; if (!w || !sichtbar(w, stand)) return false;
      s.wartet = false; if (!w.bleibt) stand.gesagt[w.schluessel] = 1;
      spur("wahl", s.datei, s.knoten, nr); springe(w.ziel); return true;
    };
    s.beende = ende;
    s.merke = () => ({ figur, datei: s.datei, knoten: s.knoten });                   // nur sinnvoll, solange die Sitzung auf eine Auswahl wartet
    s.setze = (d, n, wartet) => { springe(d + "." + n); if (wartet && k) { i = k.teile.length; s.wartet = true; } };
    return s;
  }
  G.beginne = function (figur, stand, knoten) {
    const s = Sitzung(figur, stand); SW.sende("gespraech", { figur, an: true }); s.setze(figur, knoten || "start", false); return s;
  };
  // Eine Sitzung wieder aufnehmen, die an einer Auswahl wartete (für Prüfungen: nichts läuft doppelt)
  G.nimmAuf = function (stand, merk) { const s = Sitzung(merk.figur, stand); const alt = G.spur; G.spur = null; s.setze(merk.datei, merk.knoten, true); G.spur = alt; return s; };

  // ---- Prüfen: was sich ohne Spielen sagen lässt ---------------------------------------------------------------------------------------------------
  // einstiege: Knoten, die von außen betreten werden („figur.knoten“, etwa aus rede(figur,knoten) in den Daten); „start“ gilt immer.
  G.pruefe = function (o) {
    o = o || {}; const fehler = G.fehler.slice(), hinweise = [], ziele = {}, erreicht = {};
    const gibt = z => { const p = z.split("."); return !!(dateien[p[0]] && dateien[p[0]].knoten[p[1]]); };
    const voll = (d, z) => z.indexOf(".") > 0 ? z : d + "." + z;
    const nachfolger = (d, k) => k.teile.filter(t => t.ziel && t.ziel !== "ende").map(t => voll(d, t.ziel)).concat(k.wahl.filter(w => w.ziel !== "ende").map(w => voll(d, w.ziel)));
    const reden = k => { const aus = []; k.teile.forEach(t => { if (t.art === "wirkung" && !BED.fehler(t.tu, "w")) BED.namen(t.tu, "w").aufrufe.forEach(a => { if (a.name === "rede") aus.push(a.args[0] + "." + (a.args[1] || "start")); }); }); return aus; };
    // bindet der Weg hinter einer [hand]-Auswahl? Geht bis zur nächsten Auswahl allen Sprüngen nach.
    function bindet(z, gesehen) {
      if (z === "ende" || gesehen[z] || !gibt(z)) return false; gesehen[z] = 1; const p = z.split("."), k = dateien[p[0]].knoten[p[1]];
      for (const t of k.teile) {
        if (t.art === "wirkung" && !BED.fehler(t.tu, "w") && BED.namen(t.tu, "w").taten.some(n => n === "versprich" || n === "schuld" || n === "einstehen")) return true;
        if (t.ziel && bindet(voll(p[0], t.ziel), gesehen)) return true;
      }
      return false;
    }
    for (const d in dateien) {
      const D = dateien[d];
      if (!D.knoten.start && !(o.einstiege || []).some(e => e.startsWith(d + "."))) fehler.push(d + ": kein Knoten „start“");
      for (const n of D.reihe) {
        const k = D.knoten[n], wo = d + ", Zeile ";
        nachfolger(d, k).forEach(z => { if (!gibt(z)) fehler.push(wo + k.zeile + " (Knoten " + n + "): Sprungziel „" + z + "“ gibt es nicht"); });
        k.teile.forEach(t => {
          if ((t.art === "zeile" || t.art === "regie") && t.text.length > G.LANG_ZEILE) fehler.push(wo + t.zeile + ": Zeile hat " + t.text.length + " Zeichen (höchstens " + G.LANG_ZEILE + ")");
          if (t.art === "zeile" && typeof LEUTE !== "undefined" && !G.wer(t.name)) fehler.push(wo + t.zeile + ": Sprecher „" + t.name + "“ gibt es nicht in LEUTE");
        });
        k.wahl.forEach(w => {
          if (w.text.length > G.LANG_WAHL) fehler.push(wo + w.zeile + ": Auswahl hat " + w.text.length + " Zeichen (höchstens " + G.LANG_WAHL + ")");
          if (w.marken.includes("hand") && !bindet(voll(d, w.ziel), {})) fehler.push(wo + w.zeile + ": [hand] ohne Folgen: bis zur nächsten Auswahl folgt weder versprich(…) noch schuld(…)");
        });
        if (!k.teile.length && !k.wahl.length) fehler.push(wo + k.zeile + ": Knoten „" + n + "“ ist leer");
        if (k.wahl.length && !k.wahl.some(w => w.bleibt && !w.bed)) hinweise.push(wo + k.zeile + ": Knoten „" + n + "“ hat keine Auswahl, die immer bleibt (+ ohne Bedingung, etwa + [gehen] …)");
      }
    }
    // jeder Knoten wird angesprungen: von start, aus anderen Dateien, über rede(…)
    const offen = Object.keys(dateien).filter(d => dateien[d].knoten.start).map(d => d + ".start").concat((o.einstiege || []).filter(gibt));
    for (const d in dateien) for (const n in dateien[d].knoten) reden(dateien[d].knoten[n]).forEach(z => { ziele[z] = 1; });
    while (offen.length) {
      const z = offen.pop(); if (erreicht[z]) continue; erreicht[z] = 1; const p = z.split("."), k = dateien[p[0]].knoten[p[1]];
      nachfolger(p[0], k).concat(reden(k)).forEach(q => { if (gibt(q) && !erreicht[q]) offen.push(q); });
    }
    for (const d in dateien) for (const n of dateien[d].reihe) if (!erreicht[d + "." + n]) fehler.push(d + ", Zeile " + dateien[d].knoten[n].zeile + ": Knoten „" + n + "“ wird von nirgends angesprungen");
    return { fehler, hinweise };
  };
  return G;
})();
