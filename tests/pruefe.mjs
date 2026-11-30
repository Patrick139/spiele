// pruefe.mjs — Prüfungen ohne Browser und ohne fremde Pakete. Aufruf im Hauptverzeichnis: node tests/pruefe.mjs
//   1. Syntax aller Skripte (Dateien und Skripte in den HTML-Seiten)
//   2. Verweise in den HTML-Seiten (src, href) zeigen auf vorhandene Dateien
//   3. Liste DATEIEN in sw.js stimmt mit den vorhandenen Dateien überein
//   4. Lieder: Takte voll (Auftakt und Schlusstakt ergänzen sich), Töne auf der Gitarre spielbar, Stufe 1 nur Stammtöne,
//      zu jedem Akkord ein Griff, linke Hand so lang wie die Melodie und unter ihr
//   5. Koreanisch: Kennungen eindeutig, zu jedem Eintrag eine Tondatei, Grammatikseiten passen zu den Lektionen
// Mit --sw wird die Liste in sw.js neu geschrieben und VERSION um eins erhöht (nach dem Anlegen oder Löschen von Dateien).
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const lies = p => fs.readFileSync(path.join(WURZEL, p), "utf8");
const gibt = p => fs.existsSync(path.join(WURZEL, p));
const fehler = [];
const melde = (wo, was) => fehler.push(wo + ": " + was);

// Dateien, die nicht ausgeliefert werden müssen oder nicht vorab in die Offline-Ablage gehören
const NICHT_IN_ABLAGE = [/^\.git/, /^\.nojekyll$/, /^tests\//, /\.md$/, /^sw\.js$/, /\/ton\//, /\/werkzeug\//, /\/\.gitignore$/, /node_modules\//, /__pycache__/];
function alleDateien(ordner = "") {
  let aus = [];
  for (const e of fs.readdirSync(path.join(WURZEL, ordner), { withFileTypes: true })) {
    const p = ordner ? ordner + "/" + e.name : e.name;
    if (e.name === ".git" || e.name === "node_modules") continue;
    if (e.isDirectory()) aus = aus.concat(alleDateien(p)); else aus.push(p);
  }
  return aus;
}
const dateien = alleDateien();

// ---------- 1. Syntax ----------
function syntax(code, name) { try { new vm.Script(code, { filename: name }); } catch (e) { melde(name, "Syntaxfehler: " + e.message); } }
dateien.filter(d => d.endsWith(".js") && !d.startsWith("tests/")).forEach(d => syntax(lies(d), d));
const seiten = dateien.filter(d => d.endsWith(".html"));
seiten.forEach(s => {
  const t = lies(s); let m; const re = /<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g;
  while ((m = re.exec(t))) syntax("\n".repeat(t.slice(0, m.index).split("\n").length - 1) + m[1], s);
});

// ---------- 2. Verweise ----------
seiten.forEach(s => {
  const t = lies(s).replace(/<script(?![^>]*\bsrc=)[^>]*>[\s\S]*?<\/script>/g, ""); let m; const re = /<(?:script|link|a|img|audio|source)\b[^>]*?\b(?:src|href)="([^"#?]+)[^"]*"/g;
  while ((m = re.exec(t))) {
    if (/^(https?:|data:|mailto:|blob:|javascript:)/.test(m[1])) continue;
    const ziel = path.posix.normalize(path.posix.join(path.posix.dirname(s), m[1]));
    if (!gibt(ziel)) melde(s, "Verweis auf fehlende Datei " + m[1]);
  }
});

// ---------- 3. Offline-Ablage ----------
{
  let sw = lies("sw.js");
  const m = /var DATEIEN = \[([\s\S]*?)\];/.exec(sw), v = /var VERSION = "sammlung-v(\d+)";/.exec(sw);
  if (!m || !v) melde("sw.js", "Liste DATEIEN oder VERSION nicht gefunden");
  else {
    const liste = [...m[1].matchAll(/"([^"]+)"/g)].map(x => x[1]);
    const soll = dateien.filter(d => !NICHT_IN_ABLAGE.some(r => r.test(d))).sort();
    const fehlt = soll.filter(d => !liste.includes(d)), zuviel = liste.filter(d => d !== "./" && !gibt(d)), doppelt = liste.filter((d, i) => liste.indexOf(d) !== i);
    if (process.argv.includes("--sw")) {
      if (fehlt.length || zuviel.length || doppelt.length) {
        const zeilen = ["./"].concat(soll).reduce((z, d) => { const ordner = d.includes("/") ? d.slice(0, d.lastIndexOf("/")) : ""; (z[ordner] = z[ordner] || []).push('"' + d + '"'); return z; }, {});
        const neu = "var DATEIEN = [" + Object.keys(zeilen).sort().map(o => zeilen[o].join(", ")).join(",\n  ") + "];";
        sw = sw.replace(m[0], neu).replace(v[0], 'var VERSION = "sammlung-v' + (+v[1] + 1) + '";');
        fs.writeFileSync(path.join(WURZEL, "sw.js"), sw);
        console.log("sw.js neu geschrieben: " + (soll.length + 1) + " Dateien, Version " + (+v[1] + 1) + (fehlt.length ? "; neu: " + fehlt.join(", ") : "") + (zuviel.length ? "; entfernt: " + zuviel.join(", ") : ""));
      } else console.log("sw.js stimmt schon, nichts geändert.");
    } else {
      fehlt.forEach(d => melde("sw.js", "Datei fehlt in der Liste DATEIEN (ohne Netz nicht da): " + d));
      zuviel.forEach(d => melde("sw.js", "steht in DATEIEN, gibt es aber nicht (die Ablage lässt sich dann gar nicht einrichten): " + d));
      doppelt.forEach(d => melde("sw.js", "steht doppelt in DATEIEN: " + d));
      if (fehlt.length || zuviel.length) console.log("Abhilfe: node tests/pruefe.mjs --sw");
    }
  }
}

// ---------- 4. Lieder ----------
{
  const k = { window: {} }; vm.createContext(k);
  vm.runInContext(lies("spiele/lieder.js") + "\n" + lies("spiele/akkorde.js") + "\n;this.LIEDER = LIEDER; this.AKKORDE = AKKORDE;", k);
  const L = k.LIEDER, A = k.AKKORDE, ids = {}, jeStufe = [0, 0, 0, 0, 0]; let stufeVor = 0;
  const nah = (a, b) => Math.abs(a - b) < 1e-9;
  L.liste.forEach(l => {
    const wo = "lieder.js, " + l.titel;
    if (ids[l.id]) melde(wo, "Kennung doppelt: " + l.id); ids[l.id] = 1;
    if (!(l.stufe >= 1 && l.stufe <= 4) || l.stufe < stufeVor) melde(wo, "Stufe fehlt, oder die Liste ist am Dateiende nicht nach Stufen geordnet"); stufeVor = l.stufe; jeStufe[l.stufe]++;
    if (l.art === "korea" && !/[\uac00-\ud7a3]/.test(l.titel2 || "")) melde(wo, "koreanisches Lied ohne koreanischen Titel (titel2)");
    if (!L.ARTEN[l.art]) melde(wo, "Art unbekannt: " + l.art);
    if (!(l.tonart in L.VORZ)) melde(wo, "Tonart unbekannt: " + l.tonart);
    if (!/^\d\/\d$/.test(l.takt || "")) melde(wo, "Taktart fehlt");
    if (!l.von) melde(wo, "Herkunft (von) fehlt; nur gemeinfreie Lieder aufnehmen");
    if (!(l.tempo >= 40 && l.tempo <= 200)) melde(wo, "Tempo fehlt oder ist unplausibel");
    const M = L.lesen(l);
    M.fehler.forEach(f => melde(wo, f));
    M.summen.forEach((s, i) => { if (!(nah(s, M.lang) || (i === 0 && s < M.lang) || (i === M.takte - 1 && M.auftakt && nah(s + M.auftakt, M.lang)))) melde(wo, "Takt " + (i + 1) + " hat " + s + " statt " + M.lang + " Schläge"); });
    if (M.auftakt && !nah(M.summen[M.takte - 1] + M.auftakt, M.lang)) melde(wo, "Auftakt (" + M.auftakt + ") und Schlusstakt (" + M.summen[M.takte - 1] + ") ergeben zusammen keinen vollen Takt");
    if (M.l && JSON.stringify(M.summen) !== JSON.stringify(M.summenL)) melde(wo, "linke Hand: Takte sind anders lang als in der Melodie");
    if (l.nur !== "klavier" && (M.tief < 52 || M.hoch > 88)) melde(wo, "Ton außerhalb der Gitarre (tiefe E-Saite bis 12. Bund der e-Saite); sonst nur: \"klavier\" setzen");
    if (l.stufe === 1 && M.schwarz) melde(wo, "Stufe 1 hat nur Stammtöne (weiße Tasten)");
    M.namen.forEach(n => { if (!A.liste[n]) melde(wo, "kein Gitarrengriff für den Akkord " + n); if (!L.akkord(n)) melde(wo, "Akkordname nicht lesbar: " + n); });
    if (l.strophen && (!l.text || !Array.isArray(l.strophen) || !l.strophen.length || l.strophen.some(s => !Array.isArray(s) || !s.length || s.some(z => typeof z !== "string" || !z.trim() || /\[/.test(z))))) melde(wo, "weitere Strophen: je Strophe eine Liste von Textzeilen ohne Akkorde, und das Lied braucht eine erste Strophe in text");
    (l.text || []).forEach(z => (z.match(/\[([^\]]+)\]/g) || []).forEach(a => { if (!M.namen.includes(a.slice(1, -1))) melde(wo, "Akkord im Text kommt in der Melodie nicht vor: " + a); }));
    L.begleitArten(l).forEach(art => {
      const b = L.begleitung(l, art);
      if (!nah(b.reduce((s, e) => s + e.dauer, 0), M.dauer)) melde(wo, "linke Hand (" + art + ") ist nicht so lang wie die Melodie");
      if (art !== "satz" && b.some(e => !e.pause && e.koepfe.some(x => x.m >= M.tief))) melde(wo, "linke Hand (" + art + ") liegt nicht unter der Melodie");
    });
  });
  Object.keys(A.liste).forEach(n => { const a = A.liste[n]; [a].concat(a.leicht ? [a.leicht] : []).forEach(g => { if (!/^[x0-9]{6}$/.test(g.g) || !/^[x0-4]{6}$/.test(g.f)) melde("akkorde.js", "Griff " + n + " braucht je sechs Zeichen für Bund und Finger"); }); });
  if (L.filter({ suche: "아리랑" }).length !== 1 || L.filter({ stufe: 4, art: "klassik" }).length < 4 || L.filter({ fuer: "gitarre" }).some(l => l.nur === "klavier")) melde("lieder.js", "Filter liefert nicht, was er soll");
  console.log("Lieder: " + L.liste.length + " (je Stufe " + jeStufe.slice(1).join(", ") + "), " + Object.keys(A.liste).length + " Gitarrengriffe");
}

// ---------- 5. Koreanisch ----------
{
  const ko = "spiele/lernen/koreanisch/", k = { window: {}, localStorage: { getItem: () => null, setItem: () => {} } }; vm.createContext(k);
  vm.runInContext(lies(ko + "js/srs.js") + "\n" + lies(ko + "js/kern.js") + "\n;this.KO = KO;", k);
  const seite = lies(ko + "index.html"), daten = fs.readdirSync(path.join(WURZEL, ko, "daten")).filter(d => d.endsWith(".js"));
  // in der Reihenfolge der Seite laden; jede Datendatei muss dort auch eingetragen sein
  const folge = [...seite.matchAll(/<script src="daten\/([^"]+)"/g)].map(x => x[1]);
  daten.forEach(d => { if (!folge.includes(d)) melde(ko + "index.html", "Datendatei nicht eingebunden: " + d); });
  const vorher = {};
  folge.forEach(d => {
    const lekVor = Object.keys(k.KO.lektionen).length;
    vm.runInContext(lies(ko + "daten/" + d), k, { filename: d });
    Object.keys(k.KO.lektionen).slice(lekVor).forEach(id => { if (vorher[id]) melde(d, "Lektionskennung doppelt: " + id); vorher[id] = d; });
  });
  k.KO.stand = k.KO.leer(); k.KO.baueGrammatik();
  const KO = k.KO, dinge = Object.values(KO.dinge), bsp = Object.values(KO.gbsp);
  const anzahl = Object.values(KO.lektionen).reduce((n, l) => n + l.dinge.length, 0);
  if (anzahl !== dinge.length) melde(ko, "Kennungen von Wörtern oder Sätzen sind nicht eindeutig (" + anzahl + " Einträge, " + dinge.length + " Kennungen)");
  dinge.concat(bsp).forEach(d => {
    if (!d.ko || !d.de) melde(ko, d.id + ": Koreanisch oder Deutsch fehlt");
    if (!gibt(ko + "ton/" + d.id + ".mp3")) melde(ko, d.id + ": Tondatei fehlt (werkzeug/ton_erzeugen.py laufen lassen)");
  });
  bsp.forEach(b => { if ((b.roh.match(/\[/g) || []).length !== (b.roh.match(/\]/g) || []).length) melde(ko, b.id + ": eckige Klammern nicht paarig"); });
  Object.keys((KO.gramRoh || {}).regeln || {}).forEach(id => { if (!KO.regel[id]) melde(ko, "Grammatikseite " + id + " gehört zu keiner Notiz einer Lektion"); });
  KO.regeln.forEach(r => (r.siehe || []).concat(r.verweis ? [r.verweis] : []).forEach(id => { if (!KO.regel[id]) melde(ko, r.id + ": verweist auf unbekannte Seite " + id); }));
  console.log("Koreanisch: " + Object.keys(KO.lektionen).length + " Lektionen, " + dinge.length + " Wörter und Sätze, " + bsp.length + " Grammatikbeispiele");
}

if (fehler.length) { console.error("\n" + fehler.length + " Fehler:\n- " + fehler.join("\n- ")); process.exit(1); }
console.log("Alles in Ordnung: " + dateien.filter(d => d.endsWith(".js")).length + " Skripte, " + seiten.length + " Seiten.");
