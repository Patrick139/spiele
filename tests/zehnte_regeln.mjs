// zehnte_regeln.mjs — „Der Zehnte“ ohne Browser prüfen, aufgerufen aus pruefe.mjs.
// Das Spiel besteht aus gewöhnlichen Skripten, die sich einen Namensraum teilen. Vergibt ein zweites Skript denselben Namen noch einmal,
// überschreibt es den ersten, ohne dass etwas gemeldet wird. Deshalb hier: jeder globale Name genau einmal, jede Datei in js/ eingebunden,
// und zu jeder Nebenaufgabe die Texte, die das Aufgabenbuch je nach Stand zeigt.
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
    for (var h = 0; h < 3; h++) { HELD = h; gehe(prologSeiten(h), 0, "Vorgeschichte");
      Object.keys(DORF_REDEN).forEach(function (wer) { ["", "offen", "fund", "fertig", "erbrochen", "veruntreut", "behalten"].forEach(function (st) { var id = AUFGABE_VON[wer]; zustand.aufgaben = {}; if (id && st) zustand.aufgaben[id] = st; zustand.bekannt = {}; gehe(DORF_REDEN[wer](h), 0, wer); zustand.bekannt[wer] = true; gehe(DORF_REDEN[wer](h), 0, wer); }); });
      zustand.aufgaben = {}; [false, true].forEach(function (war) { zustand.bekannt = {}; for (var n = 1; n <= 4; n++) { if (war) zustand.bekannt["treppe" + n] = zustand.bekannt["jagd" + n] = true; gehe(begegnungSeiten(n, h), 0, "Treppe " + n); gehe(verfolgerVor(n, h).concat(verfolgerFlucht(n, h)), 0, "Verfolgung " + n); }
      if (war) zustand.bekannt.kammer = true; gehe(kammerVor(h), 0, "Kammer"); gehe(kammerVorVerfolgt(h), 0, "Kammer"); }); zustand.bekannt = {};
      [0, 1, 3, 6].forEach(function (z) { zustand.aufgaben = {}; ["tafel", "briefe", "licht", "kraxe", "berta", "acker"].slice(0, z).forEach(function (id) { zustand.aufgaben[id] = "fertig"; }); gehe(kammerSieg(h), 0, "Ende"); }); }
    return { fehlt: fehlt, seiten: seiten, worte: worte }; })()`, k);
  [...new Set(r.fehlt)].forEach(f => melde("spiele/dungeon", f));
  return "Der Zehnte: " + skripte.length + " Skripte mit " + Object.keys(wer).length + " Namen, " + r.seiten + " Gesprächsseiten (" + r.worte + " Wörter)";
}
