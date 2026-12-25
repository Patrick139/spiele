// zehnte_regeln.mjs — „Der Zehnte“ ohne Browser prüfen, aufgerufen aus pruefe.mjs.
// Das Spiel besteht aus gewöhnlichen Skripten, die sich einen Namensraum teilen. Vergibt ein zweites Skript denselben Namen noch einmal,
// überschreibt es den ersten, ohne dass etwas gemeldet wird. Deshalb hier: jeder globale Name genau einmal, jede Datei in js/ eingebunden,
// und zu jeder Nebenaufgabe die Texte, die das Aufgabenbuch je nach Stand zeigt. Zu jedem gesprochenen Satz gehört ein Ton mit
// demselben Wortlaut (js/stimmen_daten.js, gemacht mit werkzeug/stimmen.py). Und jedes Musikstück benutzt nur Instrumente, die es dort auch gibt.
import vm from "node:vm";

export function zehnteRegeln(lies, melde, dateien) {
  const ordner = "spiele/dungeon/", skripte = [...lies(ordner + "index.html").matchAll(/<script src="(js\/[^"]+)"/g)].map(m => m[1]), wer = {};
  dateien.filter(d => d.startsWith(ordner + "js/") && !skripte.includes(d.slice(ordner.length))).forEach(d => melde(d, "wird in index.html nicht eingebunden"));
  for (const d of skripte) {
    // var und function legt JavaScript schon beim Laden an, auch wenn das Skript allein nicht weit kommt
    const k = vm.createContext({}); try { new vm.Script(lies(ordner + d)).runInContext(k); } catch (e) { /* fehlende Nachbarn: hier egal */ }
    for (const n of Object.keys(k)) (wer[n] = wer[n] || []).push(d);
  }
  for (const [n, l] of Object.entries(wer)) if (l.length > 1) melde(ordner + l[l.length - 1], "Name „" + n + "“ gibt es schon in " + l[0]);

  const k = vm.createContext({ console, window: {}, localStorage: { getItem: () => null, setItem() {} }, sfx() {}, spielSpeichern() {} });
  ["held", "geschichte", "dorfleben", "verbessern", "dorfleute", "aufgaben", "ambros", "enden", "kammer", "haendler"].forEach(d => vm.runInContext(lies(ordner + "js/" + d + ".js"), k, { filename: d }));
  vm.runInContext("var KACHEL = 32, EBENEN_MAX = 4; var zustand = { aufgaben: {}, bekannt: {}, lichter: [], beweise: {}, wahlen: [], kerben: 0, tiefste: 3, tode: 0, geld: 0, phase: 'dorf', kraeuter: {}, sude: {} }, STAT_NAMEN = { schaden: 'Schaden' }, zahlText = String; function unholdTot() { return !!zustand.bekannt.unhold2; } function fp() { return { ausruestung: { waffe: { slot: 'waffe', name: 'Schwert', werte: {} } } }; }", k);
  const r = vm.runInContext(`(function () {
    var fehlt = [], seiten = 0, worte = 0, gesehen = {};
    function gehe(l, tiefe, wo) { if (typeof l === "function") l = l(); l.forEach(function (s) {
      if (!s || typeof s.text !== "string" || !s.text || /undefined|NaN|\\[object/.test(s.text + s.wer)) { fehlt.push(wo + ": kaputte Seite"); return; }
      if (/ {2}|"| ,| \\.(?!\\.)/.test(s.text)) fehlt.push(wo + ": Satzzeichen in „" + s.text.slice(0, 40) + "…“");
      if (!gesehen[s.text]) { gesehen[s.text] = 1; seiten++; worte += s.text.split(/\\s+/).length; }
      (s.wahl || []).forEach(function (w) { if (!w.text) fehlt.push(wo + ": Antwort ohne Text"); if (tiefe < 9) gehe(w.antwort || [], tiefe + 1, wo); }); }); }
    AUFGABEN_FOLGE.forEach(function (id) { ["offen", "fund", "fertig", "erbrochen", "veruntreut", "behalten"].forEach(function (st) {
      zustand.aufgaben = {}; zustand.aufgaben[id] = st; var nur = { erbrochen: "kraxe", veruntreut: "kraxe", behalten: "acker" }[st]; if ((nur && nur !== id) || (st === "fund" && ["licht", "gegenholz", "kraut"].indexOf(id) >= 0)) return;
      if (!buchText(id)) fehlt.push("Aufgabenbuch: " + id + " " + st + " hat keinen Text"); }); });
    var ids = {}; FUNDE.forEach(function (l, e) { if (l.length < 4) fehlt.push("Ebene " + (e + 1) + " hat nur " + l.length + " Dinge zum Lesen"); l.forEach(function (f) {
      if (ids[f.id] || !f.hinweis || ["buch", "zettel", "schild"].indexOf(f.form) < 0) fehlt.push("Fund " + f.id + ": doppelt, ohne Hinweis oder mit unbekannter Form"); ids[f.id] = 1; gehe(f.seiten, 0, "Fund " + f.id); }); });
    for (var h = 0; h < 3; h++) { HELD = h; gehe(prologSeiten(h), 0, "Vorgeschichte");
      Object.keys(DORF_REDEN).forEach(function (wer) { ["", "offen", "fund", "fertig", "erbrochen", "veruntreut", "behalten"].forEach(function (st) { var id = AUFGABE_VON[wer]; zustand.aufgaben = {}; if (id && st) zustand.aufgaben[id] = st; zustand.bekannt = {}; gehe(DORF_REDEN[wer](h), 0, wer); zustand.bekannt[wer] = true; gehe(DORF_REDEN[wer](h), 0, wer); }); });
      // Was es im Dorf ausser den Leuten gibt: vor und nach dem Keller des Pfarrers, jedes Mal so oft, bis nichts Neues mehr kommt
      [{}, { k_riemen: true, k_bank: true, k_wanne: true }].forEach(function (b, nr) { zustand.beweise = b; zustand.bekannt = nr ? { utz: true, afra: true, unhold1: true, unhold2: true, klopf_unten: true, mantelmann: true, suppe_ja: true } : { utz: true }; zustand.aufgaben = {};
        [wirtshausSeiten, thalerSeiten, brueckeSeiten, wagenSeiten, ziegeSeiten, hausSeiten].forEach(function (f) { for (var i = 0; i < 9; i++) gehe(f(h), 0, "Dorf"); if (nr) zustand.bekannt.suppe_spaeter = true; }); gehe(suppeSatz(), 0, "Dorf"); gehe(hausSeiten(h), 0, "Dorf"); [0, 1, 2].forEach(function (n) { gehe(spurSeiten(n)(h), 0, "Spuren"); });
        ["", "offen", "fund"].forEach(function (st) { zustand.aufgaben.spuren = st; gehe(utzSpuren(h), 0, "Spuren"); }); [1, 2, 3, 4].forEach(function (n) { zustand.aufgaben.kraut = "offen"; zustand.kraeuter = {}; zustand.kraeuter[n] = "da"; gehe(afraKocht(h), 7, "Afra"); }); zustand.kraeuter = {}; });
      zustand.beweise = {}; KAMMER_DINGE_OBEN.concat(KAMMER_DINGE_GEHEIM, KAMMER_DINGE_KELLER).forEach(function (k) { zustand.beweise[k] = true; }); gehe(konfrontation(h), 0, "Zur Rede stellen"); ["dorf", "treppe"].forEach(function (ort) { gehe(reizKette(h, ort), 0, "Zur Rede stellen"); }); [["pult"], ["k_riemen"], ["g_briefe"], ["schrank"]].forEach(function (l) { zustand.beweise = {}; zustand.beweise[l[0]] = true; gehe(reizKette(h, "dorf"), 0, "Zur Rede stellen"); gehe(konfrontation(h), 0, "Zur Rede stellen"); }); zustand.beweise = {};
      zustand.aufgaben = {}; [false, true].forEach(function (war) { zustand.bekannt = {}; for (var n = 1; n <= 4; n++) { if (war) zustand.bekannt["treppe" + n] = zustand.bekannt["jagd" + n] = true; gehe(begegnungSeiten(n, h), 0, "Treppe " + n); gehe(verfolgerVor(n, h).concat(verfolgerFlucht(n, h)), 0, "Verfolgung " + n); }
      if (war) zustand.bekannt.kammer = true; gehe(kammerVor(h), 0, "Kammer"); gehe(kammerVorVerfolgt(h), 0, "Kammer"); }); zustand.bekannt = {};
      [0, 1, 3, 6].forEach(function (z) { zustand.aufgaben = {}; ["tafel", "briefe", "licht", "kraxe", "berta", "acker"].slice(0, z).forEach(function (id) { zustand.aufgaben[id] = "fertig"; }); gehe(kammerSieg(h), 0, "Ende"); }); }
    return { fehlt: fehlt, seiten: seiten, worte: worte }; })()`, k);
  [...new Set(r.fehlt)].forEach(f => melde("spiele/dungeon", f));
  // Die Räume unten: ihre Texte stehen mitten in den Funktionen, deshalb hier nur die Satzzeichen
  for (const d of ["kammer", "orte", "orte2", "hallen", "dorfleben", "verbessern", "unholde", "stimmung", "stimmen", "tueren", "aufgaben", "dorf"]) for (const m of lies(ordner + "js/" + d + ".js").matchAll(/"((?:[^"\\\n]|\\.)*)"/g)) {
    const t = m[1].replace(/^E {2}— {2}/, ""); if (/[a-zäöüß]{3,} [a-zäöüß]{2,}/i.test(t) && (/ {2}| [,;:!?]| \.(?!\.)|[a-zäöüß][.,!?][A-ZÄÖÜa-zäöüß]/.test(t.replace(/\\n/g, " ")))) melde(ordner + "js/" + d + ".js", "Satzzeichen in „" + t.slice(0, 50) + "…“");
  }
  // Stimmen: Tabelle, Töne und Aufrufe passen zusammen
  const st = vm.createContext({}); ["stimmen", "stimmen_daten"].forEach(d => vm.runInContext(lies(ordner + "js/" + d + ".js"), st));
  for (const n of Object.keys(st.SAETZE)) if (!st.STIMMEN[n] || st.STIMMEN_TEXT[n] !== st.SAETZE[n][1]) melde(ordner + "js/stimmen_daten.js", "Satz „" + n + "“ ist nicht oder mit anderem Wortlaut gesprochen (werkzeug/stimmen.py)");
  for (const n of Object.keys(st.STIMMEN)) if (!st.SAETZE[n]) melde(ordner + "js/stimmen_daten.js", "Ton „" + n + "“ hat keinen Satz in stimmen.js");
  for (const d of skripte) for (const m of lies(ordner + d).matchAll(/sprechen\("(\w+)"\s*[,)]/g)) if (!st.SAETZE[m[1]]) melde(ordner + d, "sprechen(„" + m[1] + "“) gibt es nicht");
  // Musik: jedes Stück einmal durchlaufen lassen und mitschreiben, was es spielt
  const mu = vm.createContext({ console, Math, performance: { now: () => 0 }, setInterval() {}, setTimeout() {}, window: { addEventListener() {} }, document: { addEventListener() {} } }), noten = [];
  ["audio", "instrumente", "musik", "kampfmusik"].forEach(d => vm.runInContext(lies(ordner + "js/" + d + ".js"), mu, { filename: d }));
  Object.assign(mu, { LAGE: { nr: 1, stand: 3, spannung: 0.8, bewegt: 1, leben: 1 }, klingen: (o, n, t, m, d, v) => noten.push([n, t, m, d, v]), schlag: (o, n, t, v) => noten.push([n, t, null, 1, v]) });
  ["glocke", "kick", "geraeusch", "zupf", "pad", "chor", "bass"].forEach(n => { mu[n] = () => {}; });
  const fassung = mu.KLANG_FASSUNG, gruppeVon = {}, lagen = {}, braucht = mu.KLANG_BRAUCHT;
  for (const g of new Set(Object.values(braucht).flat())) {
    const p = ordner + "ton/" + g + fassung + ".js"; if (!dateien.includes(p)) { melde(p, "fehlt (werkzeug/instrumente.py " + g + ")"); continue; }
    for (const m of lies(p).matchAll(/^KLANGDATEN\.(\w+) = \[|^ *\[(\d+|null), (?:null|\[)/gm)) if (m[1]) { gruppeVon[m[1]] = g; lagen[m[1]] = []; }
    for (const m of lies(p).matchAll(/KLANGDATEN\.(\w+) = \[([\s\S]*?)\];\n/g)) lagen[m[1]] = [...m[2].matchAll(/\[(\d+), (?:null|\[)/g)].map(q => +q[1]);
  }
  const stuecke = Object.keys(mu.SZENEN).flatMap(n => n === "unhold" || n === "waechter" ? [1, 2, 3, 4].map(nr => [n, nr, "ebene" + nr]) : /^boss/.test(n) ? [[n, 5, "kammer"], [n, 1, "ebene1"], [n, 3, "ebene3"]] : [[n, 1, n]]).concat([1, 2, 3, 4].map(nr => ["kampf" + nr, nr, "ebene" + nr]));
  for (const [n, nr, wo] of stuecke) {
    mu.LAGE.nr = nr; noten.length = 0; const kampf = /^kampf/.test(n), sz = kampf ? mu.KAMPF[nr] : mu.SZENEN[n]; if (!kampf && !(mu.szenenPegel(n) > 0)) melde(ordner + "js/musik.js", n + " hat keinen Pegel");
    try { for (let i = 0; i < 70; i++) sz.takt({}, i * 4, i, 240 / (sz.tempo ? sz.tempo(i) : sz.bpm), mu.zuf(i), 1 + i % 3); } catch (e) { melde(ordner + "js/musik.js", n + ": " + e.message); continue; }
    const klagen = new Set(); if (noten.length < 40) klagen.add("spielt fast nichts");
    for (const [name, t, m, d, v] of noten) {
      const g = gruppeVon[name]; if (!g) { klagen.add("„" + name + "“ gibt es nicht"); continue; } if (!(braucht[n] || []).includes(g) && !braucht[wo].includes(g)) klagen.add("„" + name + "“ (" + g + ") ist hier nicht geladen");
      if (![t, d, v].every(Number.isFinite) || d <= 0 || v < 0 || v > 1.3) klagen.add("„" + name + "“: unmögliche Dauer oder Lautstärke"); if (m !== null && Math.min(...lagen[name].map(q => Math.abs(q - m))) > 12.1) klagen.add("„" + name + "“ spielt " + m + ", so weit reicht keine Aufnahme");
    }
    klagen.forEach(q => melde(ordner + "js/musik.js", "Stück „" + n + "“ (" + wo + "): " + q));
  }
  // Geräusche: Was irgendwo gespielt wird, muss es auch geben
  mu.KACHEL = 32; ["klang", "umgebung", "klang2"].forEach(d => vm.runInContext(lies(ordner + "js/" + d + ".js"), mu, { filename: d }));
  const zaehlt = n => typeof mu.EFFEKTE[n] === "function"; for (const l of mu.FERN || []) for (const n of l || []) if (!zaehlt(n)) melde(ordner + "js/stimmung.js", "Geräusch „" + n + "“ gibt es nicht");
  for (const d of skripte) for (const m of lies(ordner + d).matchAll(/\bsfx(?:Ort|Hinter)?\("(\w+)"\s*[,)]/g)) if (!zaehlt(m[1])) melde(ordner + d, "Geräusch „" + m[1] + "“ gibt es nicht");
  for (const d of ["umgebung", "klang", "klang2", "musik", "kampfmusik"]) for (const m of lies(ordner + "js/" + d + ".js").matchAll(/(?:schlag|klingen)\(o, "(\w+)"(?! \+)/g)) if (!gruppeVon[m[1]]) melde(ordner + "js/" + d + ".js", "Klang „" + m[1] + "“ gibt es nicht");
  return "Der Zehnte: " + skripte.length + " Skripte mit " + Object.keys(wer).length + " Namen, " + r.seiten + " Gesprächsseiten (" + r.worte + " Wörter), " + Object.keys(st.STIMMEN).length + " gesprochene Sätze";
}
