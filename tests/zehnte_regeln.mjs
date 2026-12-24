// zehnte_regeln.mjs — „Der Zehnte“ ohne Browser prüfen, aufgerufen aus pruefe.mjs.
// Das Spiel besteht aus gewöhnlichen Skripten, die sich einen Namensraum teilen. Vergibt ein zweites Skript denselben Namen noch einmal,
// überschreibt es den ersten, ohne dass etwas gemeldet wird. Deshalb hier: jeder globale Name genau einmal, jede Datei in js/ eingebunden,
// und zu jeder Nebenaufgabe die Texte, die das Aufgabenbuch je nach Stand zeigt. Zu jedem gesprochenen Satz gehört ein Ton mit
// demselben Wortlaut (js/stimmen_daten.js, gemacht mit werkzeug/stimmen.py).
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
  ["held", "geschichte", "dorfleute", "aufgaben", "ambros", "enden", "kammer", "haendler"].forEach(d => vm.runInContext(lies(ordner + "js/" + d + ".js"), k, { filename: d }));
  vm.runInContext("var KACHEL = 32, EBENEN_MAX = 4; var zustand = { aufgaben: {}, bekannt: {}, lichter: [], beweise: {}, wahlen: [], kerben: 0, tiefste: 3, tode: 0, geld: 0, phase: 'dorf' };", k);
  const r = vm.runInContext(`(function () {
    var fehlt = [], seiten = 0, worte = 0, gesehen = {};
    function gehe(l, tiefe, wo) { if (typeof l === "function") l = l(); l.forEach(function (s) {
      if (!s || typeof s.text !== "string" || !s.text || /undefined|NaN|\\[object/.test(s.text + s.wer)) { fehlt.push(wo + ": kaputte Seite"); return; }
      if (/ {2}|"| ,| \\.(?!\\.)/.test(s.text)) fehlt.push(wo + ": Satzzeichen in „" + s.text.slice(0, 40) + "…“");
      if (!gesehen[s.text]) { gesehen[s.text] = 1; seiten++; worte += s.text.split(/\\s+/).length; }
      (s.wahl || []).forEach(function (w) { if (!w.text) fehlt.push(wo + ": Antwort ohne Text"); if (tiefe < 9) gehe(w.antwort || [], tiefe + 1, wo); }); }); }
    AUFGABEN_FOLGE.forEach(function (id) { ["offen", "fund", "fertig", "erbrochen", "veruntreut", "behalten"].forEach(function (st) {
      zustand.aufgaben = {}; zustand.aufgaben[id] = st; var nur = { erbrochen: "kraxe", veruntreut: "kraxe", behalten: "acker" }[st]; if ((nur && nur !== id) || (st === "fund" && (id === "licht" || id === "gegenholz"))) return;
      if (!buchText(id)) fehlt.push("Aufgabenbuch: " + id + " " + st + " hat keinen Text"); }); });
    var ids = {}; FUNDE.forEach(function (l, e) { if (l.length < 4) fehlt.push("Ebene " + (e + 1) + " hat nur " + l.length + " Dinge zum Lesen"); l.forEach(function (f) {
      if (ids[f.id] || !f.hinweis || ["buch", "zettel", "schild"].indexOf(f.form) < 0) fehlt.push("Fund " + f.id + ": doppelt, ohne Hinweis oder mit unbekannter Form"); ids[f.id] = 1; gehe(f.seiten, 0, "Fund " + f.id); }); });
    for (var h = 0; h < 3; h++) { HELD = h; gehe(prologSeiten(h), 0, "Vorgeschichte");
      Object.keys(DORF_REDEN).forEach(function (wer) { ["", "offen", "fund", "fertig", "erbrochen", "veruntreut", "behalten"].forEach(function (st) { var id = AUFGABE_VON[wer]; zustand.aufgaben = {}; if (id && st) zustand.aufgaben[id] = st; zustand.bekannt = {}; gehe(DORF_REDEN[wer](h), 0, wer); zustand.bekannt[wer] = true; gehe(DORF_REDEN[wer](h), 0, wer); }); });
      zustand.beweise = {}; KAMMER_DINGE_OBEN.concat(KAMMER_DINGE_GEHEIM, KAMMER_DINGE_KELLER).forEach(function (k) { zustand.beweise[k] = true; }); gehe(konfrontation(h), 0, "Zur Rede stellen"); ["dorf", "treppe"].forEach(function (ort) { gehe(reizKette(h, ort), 0, "Zur Rede stellen"); }); [["pult"], ["k_riemen"], ["g_briefe"], ["schrank"]].forEach(function (l) { zustand.beweise = {}; zustand.beweise[l[0]] = true; gehe(reizKette(h, "dorf"), 0, "Zur Rede stellen"); gehe(konfrontation(h), 0, "Zur Rede stellen"); }); zustand.beweise = {};
      zustand.aufgaben = {}; [false, true].forEach(function (war) { zustand.bekannt = {}; for (var n = 1; n <= 4; n++) { if (war) zustand.bekannt["treppe" + n] = zustand.bekannt["jagd" + n] = true; gehe(begegnungSeiten(n, h), 0, "Treppe " + n); gehe(verfolgerVor(n, h).concat(verfolgerFlucht(n, h)), 0, "Verfolgung " + n); }
      if (war) zustand.bekannt.kammer = true; gehe(kammerVor(h), 0, "Kammer"); gehe(kammerVorVerfolgt(h), 0, "Kammer"); }); zustand.bekannt = {};
      [0, 1, 3, 6].forEach(function (z) { zustand.aufgaben = {}; ["tafel", "briefe", "licht", "kraxe", "berta", "acker"].slice(0, z).forEach(function (id) { zustand.aufgaben[id] = "fertig"; }); gehe(kammerSieg(h), 0, "Ende"); }); }
    return { fehlt: fehlt, seiten: seiten, worte: worte }; })()`, k);
  [...new Set(r.fehlt)].forEach(f => melde("spiele/dungeon", f));
  // Die Räume unten: ihre Texte stehen mitten in den Funktionen, deshalb hier nur die Satzzeichen
  for (const d of ["kammer", "orte", "unholde", "stimmung", "stimmen", "tueren", "aufgaben", "dorf"]) for (const m of lies(ordner + "js/" + d + ".js").matchAll(/"((?:[^"\\\n]|\\.)*)"/g)) {
    const t = m[1].replace(/^E {2}— {2}/, ""); if (/[a-zäöüß]{3,} [a-zäöüß]{2,}/i.test(t) && (/ {2}| [,;:!?]| \.(?!\.)|[a-zäöüß][.,!?][A-ZÄÖÜa-zäöüß]/.test(t.replace(/\\n/g, " ")))) melde(ordner + "js/" + d + ".js", "Satzzeichen in „" + t.slice(0, 50) + "…“");
  }
  // Stimmen: Tabelle, Töne und Aufrufe passen zusammen
  const st = vm.createContext({}); ["stimmen", "stimmen_daten"].forEach(d => vm.runInContext(lies(ordner + "js/" + d + ".js"), st));
  for (const n of Object.keys(st.SAETZE)) if (!st.STIMMEN[n] || st.STIMMEN_TEXT[n] !== st.SAETZE[n][1]) melde(ordner + "js/stimmen_daten.js", "Satz „" + n + "“ ist nicht oder mit anderem Wortlaut gesprochen (werkzeug/stimmen.py)");
  for (const n of Object.keys(st.STIMMEN)) if (!st.SAETZE[n]) melde(ordner + "js/stimmen_daten.js", "Ton „" + n + "“ hat keinen Satz in stimmen.js");
  for (const d of skripte) for (const m of lies(ordner + d).matchAll(/sprechen\("(\w+)"\s*[,)]/g)) if (!st.SAETZE[m[1]]) melde(ordner + d, "sprechen(„" + m[1] + "“) gibt es nicht");
  return "Der Zehnte: " + skripte.length + " Skripte mit " + Object.keys(wer).length + " Namen, " + r.seiten + " Gesprächsseiten (" + r.worte + " Wörter), " + Object.keys(st.STIMMEN).length + " gesprochene Sätze";
}
