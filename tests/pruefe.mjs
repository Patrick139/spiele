// pruefe.mjs — Prüfungen ohne Browser und ohne fremde Pakete. Aufruf im Hauptverzeichnis: node tests/pruefe.mjs
//   1. Syntax aller Skripte (Dateien und Skripte in den HTML-Seiten)
//   2. Verweise in den HTML-Seiten (src, href) zeigen auf vorhandene Dateien
//   3. Liste DATEIEN in sw.js stimmt mit den vorhandenen Dateien überein
//   4. Lieder: Takte voll (Auftakt und Schlusstakt ergänzen sich), Töne auf der Gitarre spielbar (Übungen in einer Lage bleiben in dieser Lage),
//      Stufe 1 nur Stammtöne, zu jedem Akkord ein Griff, linke Hand so lang wie die Melodie und unter ihr; der leichte Satz für die
//      linke Hand hat höchstens zwei Töne zugleich und liegt in jedem Augenblick unter dem Melodieton, der gerade klingt
//   5. Koreanisch: Kennungen eindeutig, zu jedem Eintrag eine Tondatei, Grammatikseiten passen zu den Lektionen
//   6. Lernecke für Kinder: Wörter mit der eigenen Schrift schreibbar, Silben passen zu den Wörtern, Rechen- und Zählaufgaben jeder Stufe
//      bleiben in ihrem Zahlenraum und haben genau eine richtige Antwort, Sätze in Deutsch und Englisch vollständig, Mampfis Geschenke
//   7. Linux: Kennungen eindeutig, Beispiele und Erklärungen im Quiz eindeutig, jede Mission des Übungsterminals geht mit ihren
//      Musterlösungen Schritt für Schritt auf
//   8. Segeln: jeder gezeichnete Knoten ist mathematisch der, der danebensteht (Jones-Polynom, locker und beim Festziehen), Texte passen zu den
//      Schritten; Vorrang in einigen tausend Situationen unabhängig nachgerechnet, beim Ausweichen berührt sich nichts; Kurse der Manöver;
//      Fragen eindeutig
// Mit --sw wird die Liste in sw.js neu geschrieben und VERSION um eins erhöht (nach dem Anlegen oder Löschen von Dateien).
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";
import { pruefeKnoten } from "../spiele/lernen/segeln/werkzeug/knoten_pruefen.mjs";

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
    if (M.e && JSON.stringify(M.summen) !== JSON.stringify(M.summenE)) melde(wo, "leichte linke Hand: Takte sind anders lang als in der Melodie (" + JSON.stringify(M.summenE) + " statt " + JSON.stringify(M.summen) + ")");
    if (l.nur !== undefined && l.nur !== "klavier" && l.nur !== "gitarre") melde(wo, "nur: entweder \"klavier\" oder \"gitarre\"");
    if (l.nur === "gitarre" && (l.links || l.leicht)) melde(wo, "eine reine Gitarrenübung braucht keine linke Hand");
    if (l.lage !== undefined) {
      if (!(Number.isInteger(l.lage) && l.lage >= 1 && l.lage <= 8)) melde(wo, "lage: ganze Zahl von 1 bis 8");
      else L.toene(l, 48).forEach(t => { const st = L.stelle(t.m, l.lage); if (!st || st.f < l.lage || st.f > l.lage + 4) melde(wo, "Ton " + t.name + " liegt nicht in der " + l.lage + ". Lage (Bund " + l.lage + " bis " + (l.lage + 4) + ")"); });
    }
    if (l.nur !== "klavier" && L.toene(l, 48).some(t => !L.stelle(t.m, l.lage))) melde(wo, "Ton ohne Stelle auf dem Griffbrett");
    if (l.nur !== "klavier" && (M.tief < 52 || M.hoch > 88)) melde(wo, "Ton außerhalb der Gitarre (tiefe E-Saite bis 12. Bund der e-Saite); sonst nur: \"klavier\" setzen");
    if (l.stufe === 1 && M.schwarz) melde(wo, "Stufe 1 hat nur Stammtöne (weiße Tasten)");
    M.namen.forEach(n => { if (!A.liste[n]) melde(wo, "kein Gitarrengriff für den Akkord " + n); if (!L.akkord(n)) melde(wo, "Akkordname nicht lesbar: " + n); });
    if (l.strophen && (!l.text || !Array.isArray(l.strophen) || !l.strophen.length || l.strophen.some(s => !Array.isArray(s) || !s.length || s.some(z => typeof z !== "string" || !z.trim() || /\[/.test(z))))) melde(wo, "weitere Strophen: je Strophe eine Liste von Textzeilen ohne Akkorde, und das Lied braucht eine erste Strophe in text");
    (l.text || []).forEach(z => (z.match(/\[([^\]]+)\]/g) || []).forEach(a => { if (!M.namen.includes(a.slice(1, -1))) melde(wo, "Akkord im Text kommt in der Melodie nicht vor: " + a); }));
    L.begleitArten(l).forEach(art => {
      const b = L.begleitung(l, art);
      if (!nah(b.reduce((s, e) => s + e.dauer, 0), M.dauer)) melde(wo, "linke Hand (" + art + ") ist nicht so lang wie die Melodie");
      if (art !== "satz" && art !== "leicht" && b.some(e => !e.pause && e.koepfe.some(x => x.m >= M.tief))) melde(wo, "linke Hand (" + art + ") liegt nicht unter der Melodie");
      if ((art === "grund" || art === "wechsel") && b.some(e => e.koepfe.length > 1)) melde(wo, "linke Hand (" + art + ") soll einstimmig sein");
      if (art === "quinte" && b.some(e => !e.pause && (e.koepfe.length !== 2 || Math.abs(e.koepfe[0].m - e.koepfe[1].m) !== 7))) melde(wo, "linke Hand (quinte) besteht nicht aus Quinten");
      if (art === "leicht") b.forEach(e => {
        if (e.pause) return;
        if (e.koepfe.length > 2) melde(wo, "leichte linke Hand: höchstens zwei Töne zugleich, keine Dreiklänge (Takt " + (e.takt + 1) + ")");
        const oben = Math.max(...e.koepfe.map(x => x.m));
        if (oben > 62 || Math.min(...e.koepfe.map(x => x.m)) < 40) melde(wo, "leichte linke Hand: Ton außerhalb des Bereichs der linken Hand (Takt " + (e.takt + 1) + ")");
        M.r.forEach(r => { if (!r.pause && r.t < e.t + e.dauer - 1e-9 && r.t + r.dauer > e.t + 1e-9 && r.koepfe.some(x => x.m <= oben)) melde(wo, "leichte linke Hand: in Takt " + (e.takt + 1) + " liegt sie nicht unter dem Melodieton"); });
      });
    });
  });
  Object.keys(A.liste).forEach(n => { const a = A.liste[n]; [a].concat(a.leicht ? [a.leicht] : []).forEach(g => { if (!/^[x0-9]{6}$/.test(g.g) || !/^[x0-4]{6}$/.test(g.f)) melde("akkorde.js", "Griff " + n + " braucht je sechs Zeichen für Bund und Finger"); }); });
  if (L.filter({ suche: "아리랑" }).length !== 1 || L.filter({ stufe: 4, art: "klassik" }).length < 4 || L.filter({ fuer: "gitarre" }).some(l => l.nur === "klavier") || L.filter({ fuer: "klavier" }).some(l => l.nur === "gitarre") ||
    L.filter({ leicht: true }).some(l => !l.leicht) || L.filter({ satz: true }).length !== L.liste.filter(l => l.links || l.leicht).length) melde("lieder.js", "Filter liefert nicht, was er soll");
  if (L.HAND.map(h => h.k).join() !== "melodie,leicht,grund,quinte,wechsel,akkord,gebrochen,satz" || L.liste.some(l => L.begleitArten(l).some(a => L.hand(a).k !== a))) melde("lieder.js", "HAND beschreibt nicht jede Art der linken Hand");
  if (JSON.stringify([L.stelle(48), L.stelle(59), L.stelle(59, 1), L.stelle(64, 5), L.stelle(39)]) !== JSON.stringify([{ s: 1, f: 3 }, { s: 4, f: 0 }, { s: 3, f: 4 }, { s: 4, f: 5 }, null])) melde("lieder.js", "stelle() nennt die falsche Saite oder den falschen Bund");
  console.log("Lieder: " + L.liste.length + " (je Stufe " + jeStufe.slice(1).join(", ") + "), davon " + L.liste.filter(l => l.leicht).length + " mit leichter linker Hand, " + L.filter({ fuer: "gitarre" }).length + " für Gitarre, " +
    L.filter({ fuer: "klavier" }).length + " für Klavier; " + Object.keys(A.liste).length + " Gitarrengriffe");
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

// ---------- 6. Lernecke für Kinder ----------
{
  const le = "spiele/lernen/js/", wo = "Lernecke";
  const k = { Math, console, LERNEN: { sprache: "de", lies: (n, std) => Object.assign({}, std), gesamt: () => 0, name: () => "", zufall: a => a[Math.floor(Math.random() * a.length)],
    mische: a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; } } };
  vm.createContext(k);
  ["schrift.js", "woerter.js", "mampfi.js", "bauen.js", "fuettern.js", "zaehlen.js"].forEach(d => vm.runInContext(lies(le + d), k, { filename: d }));
  vm.runInContext("this.S = SCHRIFT; this.W = WOERTER; this.M = MAMPFI; this.B = BAUEN; this.F = FUETTERN; this.Z = ZAEHLEN;", k);
  const { S, W, M, B, F, Z } = k, ganz = x => Number.isInteger(x);
  const schreibbar = t => [...t].every(z => S.Z[z]);
  // Sätze: beide Sprachen haben dieselben Einträge
  const gleicheSchluessel = (a, b, was) => { Object.keys(a).forEach(x => { if (!(x in b)) melde(wo, was + ": „" + x + "“ fehlt auf Englisch"); }); Object.keys(b).forEach(x => { if (!(x in a)) melde(wo, was + ": „" + x + "“ fehlt auf Deutsch"); }); };
  gleicheSchluessel(W.de.saetze, W.en.saetze, "woerter.js, Sätze");
  gleicheSchluessel(W.de.saetze.zaReihe, W.en.saetze.zaReihe, "woerter.js, zaReihe");
  gleicheSchluessel(M.SPRUECHE.de, M.SPRUECHE.en, "mampfi.js, Sprüche");
  // Wörter bauen
  const bilder = {}, woerterDe = {};
  B.KONZEPTE.forEach(x => {
    if (bilder[x[0]]) melde(wo, "bauen.js: Bild doppelt (beim Lesen stünden zwei gleiche Bilder zur Wahl): " + x[1]); bilder[x[0]] = 1;
    if (woerterDe[x[1]]) melde(wo, "bauen.js: Wort doppelt: " + x[1]); woerterDe[x[1]] = 1;
    [x[1], x[2]].forEach(w => { if (w && !schreibbar(w)) melde(wo, "bauen.js: „" + w + "“ enthält ein Zeichen, das schrift.js nicht hat (ß, großer Umlaut, Bindestrich)"); });
    if (!"etd".includes(x[3])) melde(wo, "bauen.js: Art unbekannt bei " + x[1]);
  });
  const silben = {};
  B.SILBEN.forEach(e => {
    const w = e.replace(/-/g, "");
    if (!woerterDe[w]) melde(wo, "bauen.js, SILBEN: „" + e + "“ gehört zu keinem Wort"); if (silben[w]) melde(wo, "bauen.js, SILBEN: doppelt: " + e); silben[w] = 1;
    if (e.split("-").length < 2 || e.split("-").some(t => !t)) melde(wo, "bauen.js, SILBEN: „" + e + "“ braucht mindestens zwei Silben");
  });
  ["de", "en"].forEach(spr => {
    k.LERNEN.sprache = spr;
    const g = B.stufen(spr);
    if (g.some(x => x.length < 6)) melde(wo, "bauen.js: zu wenige Wörter in einer Stufe (" + spr + ")");
    for (let stufe = 1; stufe <= B.MAX; stufe++) {
      const plan = B.planen(stufe, spr);
      if (plan.length !== B.RUNDE || plan[0] !== "bauen" || plan.filter(a => a === "bauen").length < 3) melde(wo, "bauen.js: Rundenplan Stufe " + stufe + " (" + spr + ") stimmt nicht: " + plan);
      for (let i = 0; i < 300; i++) for (const art of ["bauen", "luecke", "silben", "lesen"]) {
        if (art === "silben" && (spr !== "de" || stufe < 2)) continue;
        const w = B.waehleWort(art, stufe, g);
        if (art === "silben" && (!B.silben(w.wort) || B.falscheSilben(w.wort, 2).some(t => B.silben(w.wort).includes(t)))) melde(wo, "bauen.js: Silbenaufgabe ohne Silben oder mit doppelter Silbe: " + w.wort);
        if (art === "luecke") {
          B.offen = B.luecken(w.wort, stufe);
          const karten = B.lueckenKarten(w.wort, stufe);
          if (!B.offen.length || B.offen.some(j => !karten.includes(w.wort[j])) || !karten.every(schreibbar) || karten.length < 3) melde(wo, "bauen.js: Lückenaufgabe „" + w.wort + "“ hat falsche Kärtchen: " + karten);
          if (stufe <= 2 && B.offen.includes(0)) melde(wo, "bauen.js: bis Stufe 2 fehlt nie der erste Buchstabe (" + w.wort + ")");
        }
      }
    }
  });
  k.LERNEN.sprache = "de";
  // Mampfi füttern
  for (let stufe = 1; stufe <= F.MAX; stufe++) {
    const mix = F.MIX[stufe], max = stufe <= 1 ? 10 : stufe <= 4 ? 20 : 30;
    if (Math.abs(mix.reduce((n, m) => n + m[1], 0) - 1) > 1e-9 || mix.some(m => !F.ARTEN[m[0]])) melde(wo, "fuettern.js: Anteile der Stufe " + stufe + " ergeben nicht 1, oder eine Art gibt es nicht");
    for (let i = 0; i < 3000; i++) {
      const t = F.aufgabe(stufe), mitte = t.op === "+" ? t.a + t.b : t.a - t.b, zahlen = [t.a, t.b, t.c, t.loesung, mitte];
      const stimmt = t.c === mitte - (t.dann || 0) && (!t.ziel || mitte === t.ziel) && t.loesung === (t.gefragt === "b" ? t.b : t.c);
      if (!zahlen.every(ganz) || zahlen.some(x => x < 0 || x > max) || t.a < 1 || t.b < 1 || !stimmt) { melde(wo, "fuettern.js: Stufe " + stufe + " liefert eine unpassende Aufgabe: " + JSON.stringify(t)); break; }
      if (!F.gleichung(t, true).includes("?") || F.gleichung(t, false).includes("?")) { melde(wo, "fuettern.js: Rechnung wird falsch angezeigt: " + JSON.stringify(t)); break; }
    }
  }
  if (F.STUFEN.length !== F.MAX || Z.STUFEN.length !== Z.MAX || B.STUFEN.length !== B.MAX) melde(wo, "zu jeder Stufe gehört eine Beschreibung in STUFEN");
  // Mampfi zählt
  for (let stufe = 1; stufe <= Z.MAX; stufe++) {
    const mix = Z.MIX[stufe], max = [0, 10, 20, 20, 33, 100, 100][stufe];
    if (Math.abs(mix.reduce((n, m) => n + m[1], 0) - 1) > 1e-9 || mix.some(m => !Z.ARTEN[m[0]])) melde(wo, "zaehlen.js: Anteile der Stufe " + stufe + " ergeben nicht 1, oder eine Art gibt es nicht");
    mix.forEach(([art]) => {
      for (let i = 0; i < 2000; i++) {
        const t = Z.aufgabe(art, stufe), opt = Z.auswahl(t); let gut = ganz(t.loesung) && t.loesung >= 0 && t.loesung <= max;
        gut = gut && opt.length === 3 && new Set(opt).size === 3 && opt.includes(t.loesung) && opt.every(x => ganz(x) && x >= 0 && x <= 100);
        if (art === "gib") gut = gut && t.n >= 1 && t.vorrat > t.n && t.vorrat <= 25;
        if (art === "wieviele") gut = gut && t.n >= 1 && (t.form !== "wild" || t.n <= 10) && (t.form !== "feld" || t.n <= 30);
        if (art === "reihe") {
          gut = gut && t.zahlen.length === 5 && t.zahlen.every((x, j) => ganz(x) && x >= 0 && x <= max && (!j || x - t.zahlen[j - 1] === t.schritt)) && t.zahlen[t.luecke] === t.loesung;
          gut = gut && !!W.de.saetze.zaReihe[String(t.schritt)] && opt.filter(x => t.zahlen.includes(x)).length === 1;
        }
        if (art === "mehr") gut = gut && t.a !== t.b && [t.a, t.b].every(x => ganz(x) && x >= 1 && x <= max) && t.loesung === (t.frage === "mehr" ? Math.max(t.a, t.b) : Math.min(t.a, t.b)) && (t.form !== "bild" || Math.max(t.a, t.b) <= 10);
        if (art === "ordnen") gut = gut && t.zahlen.length === 4 && new Set(t.zahlen).size === 4 && t.zahlen.every(x => x >= 0 && x <= max) && t.soll.every((x, j) => !j || (t.ab ? x < t.soll[j - 1] : x > t.soll[j - 1])) && t.zahlen.join() !== t.soll.join();
        if (!gut) { melde(wo, "zaehlen.js: Stufe " + stufe + ", Art " + art + " liefert eine unpassende Aufgabe: " + JSON.stringify(t) + " Auswahl " + opt); break; }
      }
    });
  }
  // Mampfis Geschenke
  const ids = {}, plaetze = [...M.svg().matchAll(/data-slot="([^"]+)"/g)].map(x => x[1]).concat(["farbe"]);
  M.SACHEN.forEach(s => {
    if (ids[s.id]) melde(wo, "mampfi.js: Geschenk doppelt: " + s.id); ids[s.id] = 1;
    if (!plaetze.includes(s.slot) || !s.de || !s.en || !s.blick || !(s.slot === "farbe" ? s.farbe && s.farbe.k : s.svg)) melde(wo, "mampfi.js: Geschenk " + s.id + " ist unvollständig (slot, de, en, blick, svg oder farbe)");
  });
  console.log("Lernecke: " + B.KONZEPTE.length + " Wörter (" + B.SILBEN.length + " mit Silben), " + M.SACHEN.length + " Geschenke für Mampfi, Aufgaben aller Stufen durchgerechnet");
}

// ---------- 7. Linux ----------
{
  const k = {}; vm.createContext(k); const ord = "spiele/lernen/linux/";
  vm.runInContext(lies(ord + "daten.js") + "\n" + lies(ord + "terminal.js") + "\n" + lies(ord + "missionen.js") + "\n;this.LINUX = LINUX; this.T = LINUX_TERMINAL;", k);
  const L = k.LINUX, T = k.T, wo = "Linux", ids = {}, texte = {}, gruppen = {};
  L.gruppen.forEach(g => { if (gruppen[g.id]) melde(wo, "Gruppe doppelt: " + g.id); gruppen[g.id] = g; });
  const einmal = (t, wer) => { if (texte[t]) melde(wo, "Beispiel oder Erklärung doppelt (im Quiz nicht eindeutig): „" + t + "“ bei " + texte[t] + " und " + wer); texte[t] = wer; };
  L.befehle.forEach(c => {
    if (ids[c.id]) melde(wo, "Kennung doppelt: " + c.id); ids[c.id] = 1;
    if (!c.b || !c.kurz || !(c.s >= 1 && c.s <= 3) || !Array.isArray(c.bsp) || !c.bsp.length) melde(wo, "Befehl " + c.id + " ist unvollständig (b, kurz, s, bsp)");
    if (!gruppen[c.g] || gruppen[c.g].s !== c.s) melde(wo, "Befehl " + c.id + ": Gruppe fehlt oder gehört zu einer anderen Stufe");
    (c.bsp || []).forEach(b => { if (!b[0] || !b[1]) melde(wo, "Befehl " + c.id + ": Beispiel ohne Befehl oder Erklärung"); if (b[2] !== 0) { einmal(b[0], c.id); einmal(b[1], c.id); } });
    (c.tipp || []).forEach(t => { if (!t.f || !Array.isArray(t.a) || !t.a.length || t.a.some(x => !x || x !== x.trim())) melde(wo, "Befehl " + c.id + ": Tippaufgabe ohne Frage oder mit leerer Antwort"); });
  });
  [1, 2, 3].forEach(s => { if (L.befehle.filter(c => c.s === s && (c.tipp || []).length).length < 10) melde(wo, "Stufe " + s + " hat weniger als zehn Befehle mit Tippaufgabe (eine Runde hat zehn Fragen)"); });
  L.begriffe.forEach(g => { if (ids["g_" + g.id]) melde(wo, "Begriff doppelt: " + g.id); ids["g_" + g.id] = 1; if (!g.w || !g.kurz) melde(wo, "Begriff " + g.id + " ist unvollständig"); einmal(g.kurz, "Begriff " + g.id); });
  [["saetze", 2], ["tasten", 2], ["zeichen", 2], ["baum", 2], ["vergleich", 3]].forEach(([n, lang]) => { if (!L[n].length || L[n].some(z => z.length !== lang || z.some(t => !t))) melde(wo, "Liste " + n + ": jede Zeile braucht " + lang + " Angaben"); });
  // Missionen mit den Musterlösungen durchspielen: jeder Schritt geht auf und ist nicht schon vorher erfüllt
  const mids = {};
  L.missionen.forEach(m => {
    if (mids[m.id]) melde(wo, "Mission doppelt: " + m.id); mids[m.id] = 1;
    if (!m.n || !m.kurz || !(m.s >= 1 && m.s <= 3) || !m.schritte.length) melde(wo, "Mission " + m.id + " ist unvollständig");
    const S = new T.Shell(); if (m.start) m.start(S); let z = "", aus = "";
    m.schritte.forEach((s, i) => {
      const ort = "Mission " + m.id + ", Schritt " + (i + 1);
      if (!s.t || !s.l || typeof s.ok !== "function") { melde(wo, ort + ": Aufgabe, Musterlösung oder Prüfung fehlt"); return; }
      if (i && s.ok(S, z, aus)) melde(wo, ort + " ist schon erfüllt, bevor etwas getippt wurde");
      [].concat(s.l).forEach(l => { z = l; aus = S.ausfuehren(l).aus; });
      if (!s.ok(S, z, aus)) melde(wo, ort + ": Die Musterlösung „" + z + "“ erfüllt die Aufgabe nicht (Ausgabe: " + JSON.stringify(aus) + ")");
    });
  });
  // Übungsterminal: Grundverhalten
  const S = new T.Shell(), lauf = z => S.ausfuehren(z).aus;
  const soll = (z, erwartet) => { const a = lauf(z); if (!(erwartet instanceof RegExp ? erwartet.test(a) : a === erwartet)) melde(wo, "Übungsterminal: „" + z + "“ liefert " + JSON.stringify(a)); };
  soll("pwd", "/home/lerner"); soll("ls", "Bilder  Dokumente  Downloads  Musik"); soll("cd Dokumente && pwd", "/home/lerner/Dokumente"); soll("cd - ", "/home/lerner");
  soll("touch /etc/neu", /Keine Berechtigung/); soll("sudo touch /etc/neu && ls /etc | grep neu", /neu$/); soll("rm -rf /", /gefährlich/); soll("unsinn", /Befehl nicht gefunden/);
  soll("echo eins > a.txt; echo zwei >> a.txt; cat a.txt | wc -l", "2"); soll("cp -r Dokumente Kopie && ls Kopie | wc -l", "3"); soll("rm Kopie", /Ist ein Verzeichnis/); soll("rm -r Kopie; ls", /^(?!.*Kopie)/);
  if (S.vervollstaendigen("cd Dok").zeile !== "cd Dokumente/" || S.vervollstaendigen("cd Do").liste.length !== 2 || S.vervollstaendigen("sudo syst").zeile !== "sudo systemctl ") melde(wo, "Übungsterminal: Tab ergänzt nicht richtig");
  if (S.prompt() !== "[lerner@fedora ~]$ ") melde(wo, "Übungsterminal: Eingabezeile sieht anders aus als bei Fedora");
  console.log("Linux: " + L.befehle.length + " Befehle (je Stufe " + [1, 2, 3].map(s => L.befehle.filter(c => c.s === s).length).join(", ") + "), " + L.begriffe.length + " Begriffe, " + L.missionen.length + " Missionen mit ihren Musterlösungen durchgespielt");
}

// ---------- 8. Segeln ----------
{
  const k = {}; k.window = k; vm.createContext(k); const ord = "spiele/lernen/segeln/", wo = "Segeln";
  vm.runInContext(["formen.js", "seil.js", "szene.js", "vorrang.js", "manoever.js", "daten.js"].map(f => lies(ord + f)).join("\n;") + "\n;this.A = { F: SEGELN_FORMEN, S: SEIL, Z: SZENE, V: VORRANG, M: MANOEVER, D: SEGELN };", k);
  const { F, S, Z, V, M, D } = k.A, ids = {}, texte = {};
  const einmal = (t, wer) => { if (texte[t]) melde(wo, "Text doppelt (in den Fragen nicht eindeutig): „" + t + "“ bei " + texte[t] + " und " + wer); texte[t] = wer; };
  const kennung = (vor, liste, felder) => liste.forEach(x => { if (ids[vor + x.id]) melde(wo, "Kennung doppelt: " + vor + x.id); ids[vor + x.id] = 1; felder.forEach(f => { if (!x[f] || (Array.isArray(x[f]) && !x[f].length)) melde(wo, vor + x.id + ": Angabe „" + f + "“ fehlt"); }); });
  kennung("kn_", D.knoten, ["n", "form", "kurz", "wo", "enden", "schritte", "rahmen", "klein", "blau", "pruef", "fehler", "loesen", "einsatz", "wege", "video"]);
  kennung("be_", D.begriffe, ["w", "k"]); kennung("te_", D.teile, ["n", "k", "art", "d", "an"]); kennung("wi_", D.wissen, ["f", "r", "w", "m"]);
  kennung("vr_", V.REGELN, ["n", "kurz", "u", "par"]); kennung("ku_", M.KURSE, ["n", "w", "u", "segel", "schwert", "crew"]); kennung("ma_", M.LISTE, ["n", "kurz", "wann", "bahn", "schritte", "fehler"]);
  // Knoten: Form stimmt mathematisch, Texte passen zu den Bildern
  pruefeKnoten(F).forEach(t => melde(wo, "formen.js, " + t));
  D.knoten.forEach(n => {
    const f = F[n.form], ort = "Knoten " + n.id; if (!f) { melde(wo, ort + ": Form fehlt in formen.js"); return; }
    if (n.schritte.length !== f.schritte.length + 1) melde(wo, ort + ": " + n.schritte.length + " Sätze für " + f.schritte.length + " Schritte und das Festziehen");
    if (n.falsch && (!F[n.falsch] || !n.warum)) melde(wo, ort + ": falsche Fassung ohne Form oder ohne Begründung");
    f.r.forEach((_, s) => { if (f.starr && f.starr[s]) return; ["fest", "los"].forEach(a => { if (!n.enden.some(e => e[0] === s && e[1] === a)) melde(wo, ort + ": Schildchen für das " + (a === "fest" ? "feste" : "lose") + " Ende von Seil " + s + " fehlt"); }); });
    const soll = n.wege.map(i => { const l = f.lagen[i]; return l && (n.wegSeil !== undefined && l.s !== n.wegSeil ? !l.o : l.o); }); if (soll.some(x => x === undefined) || !soll.includes(true) || !soll.includes(false)) melde(wo, ort + ": „Drüber oder drunter?“ braucht gültige Kreuzungen, darunter beide Antworten");
    if (n.wege.some((w, i) => i && w <= n.wege[i - 1])) melde(wo, ort + ": Kreuzungen in „wege“ stehen nicht in der Reihenfolge des Knotens");
    n.einsatz.forEach(e => { einmal(e[0], ort); if (e.slice(1).some(x => !D.knoten.some(q => q.id === x) || x === n.id) || D.knoten.length - e.length + 1 < 4) melde(wo, ort + ": „einsatz“ nennt unbekannte Knoten oder lässt keine vier Antworten übrig"); });
    n.video.forEach(v => { if (v.length !== 3 || !/^https:\/\/www\.youtube\.com\/watch\?v=[\w-]{11}$/.test(v[1])) melde(wo, ort + ": Video ist unvollständig oder keine YouTube-Adresse"); });
    // Das lose Ende bleibt in jedem Bild im Rahmen
    const G = S.form(n.form), drin = (p, r) => p[0] > r[0] && p[0] < r[2] && p[1] > r[1] && p[1] < r[3];
    f.r.forEach((_, s) => { if (f.starr && f.starr[s]) return; const L = G.bilder[0][s], Z1 = G.bilder[G.bilder.length - 1][s];
      f.schritte.forEach((t, i) => { if (t[s] > 0 && !drin(L[Math.round(t[s] * (L.length - 1))], n.rahmen)) melde(wo, ort + ", Schritt " + (i + 1) + ": loses Ende liegt außerhalb des Bildes"); });
      if (!drin(Z1[Z1.length - 1], n.rahmen) || !drin(Z1[Z1.length - 1], n.klein)) melde(wo, ort + ", festgezogen: loses Ende liegt außerhalb des Bildes"); });
    if (n.falsch) F[n.falsch].r.forEach((_, s) => { const L = S.form(n.falsch).bilder[0][s]; if (!drin(L[L.length - 1], n.rahmenFalsch || n.rahmen)) melde(wo, ort + ", falsche Fassung: loses Ende liegt außerhalb des Bildes"); });
  });
  // Vorrang: unabhängig nachgerechnet, nur aus Kurs, Ort und Windrichtung (SFVO § 77, § 81, § 94)
  let saat = 20260101; const zufall = () => { saat = (saat * 16807) % 2147483647; return saat / 2147483647; }, vek = g => [Math.sin(g * Math.PI / 180), -Math.cos(g * Math.PI / 180)], kreuz = (a, b) => a[0] * b[1] - a[1] * b[0];
  let situationen = 0, eng = 1e9;
  V.REGELN.forEach(r => {
    const zaehl = { ich: 0, er: 0 };
    for (let i = 0; i < 400; i++) {
      const s = V.baue(r.id, zufall); if (!s) { melde(wo, "Vorrang " + r.id + ": keine Situation gefunden"); break; } situationen++; zaehl[s.weicht]++;
      const w = vek(s.wind), a = s.ich, b = s.er, rechtsA = kreuz(vek(a.h), w) > 0, rechtsB = kreuz(vek(b.h), w) > 0, luvA = a.x * w[0] + a.y * w[1], luvB = b.x * w[0] + b.y * w[1]; let soll;
      if (r.id === "seite") { soll = rechtsA ? "er" : "ich"; if (rechtsA === rechtsB) melde(wo, "Vorrang seite: beide haben den Wind von derselben Seite"); }
      else if (r.id === "luv") { soll = luvA > luvB ? "ich" : "er"; if (rechtsA !== rechtsB || Math.abs(luvA - luvB) < 40) melde(wo, "Vorrang luv: Lage nicht eindeutig"); }
      else if (r.id === "ueberholen") { const d = vek(a.h); soll = a.x * d[0] + a.y * d[1] < b.x * d[0] + b.y * d[1] ? "ich" : "er"; if ((soll === "ich" ? a.v <= b.v : b.v <= a.v) || Math.abs(Z.norm(a.h - b.h)) > 10) melde(wo, "Vorrang ueberholen: Der Hintere ist nicht schneller oder fährt woandershin"); }
      else if (r.id === "unsicher") { soll = "ich"; if (rechtsA || luvB < luvA) melde(wo, "Vorrang unsicher: gilt nur mit Wind von links und einem Boot in Luv"); }
      else if (r.id === "ufer") { soll = s.ufer.wer === "ich" ? "er" : "ich"; const ohne = rechtsA !== rechtsB ? (rechtsA ? "er" : "ich") : luvA > luvB ? "ich" : "er"; if (ohne === soll) melde(wo, "Vorrang ufer: Die Uferregel macht hier keinen Unterschied"); }
      else soll = { motor: "er", muskel: "er", brett: "er", fahrgast: "ich", blaulicht: "ich" }[r.id];
      if (s.weicht !== soll) { melde(wo, "Vorrang " + r.id + ": falsch entschieden (" + JSON.stringify(s) + ")"); break; }
      if (!V.grund(s) || /undefined|NaN/.test(V.grund(s))) melde(wo, "Vorrang " + r.id + ": Begründung fehlt");
      if (i < 40) { eng = Math.min(eng, V.abstand(s, V.lage(s, 0))); [0, .5].forEach(t => { if (/undefined|NaN/.test(V.zeichne(s, { t, hinweis: true }))) melde(wo, "Vorrang " + r.id + ": Bild ist unvollständig"); }); }
    }
    if (["seite", "luv", "ueberholen", "ufer"].includes(r.id) && Math.min(zaehl.ich, zaehl.er) < 100) melde(wo, "Vorrang " + r.id + ": fast immer dieselbe Antwort (" + JSON.stringify(zaehl) + ")");
    const b = V.baue(r.id, (q => () => { q = (q * 16807) % 2147483647; return q / 2147483647; })(V.BILD[r.id]), 0); if (!b || b.wind !== 0) melde(wo, "Vorrang " + r.id + ": Bild für die Übersicht fehlt");
  });
  if (eng < 25) melde(wo, "Vorrang: Beim Ausweichen berühren sich die Boote (Abstand " + eng.toFixed(0) + ")");
  // Kurse und Manöver: Der Wind kommt von oben, also ist der Kurs zugleich der Winkel zum Wind
  M.KURSE.forEach(c => c.w.forEach(g => [g, -g].forEach(h => { if (Z.kursName(h) !== c.id) melde(wo, "Kurs " + c.id + ": Winkel " + h + " gehört zu " + Z.kursName(h)); })));
  const kurse = id => { const m = M.LISTE.find(x => x.id === id); return Array.from({ length: 201 }, (_, i) => Z.norm(M.ort(m, i / 200).h)); }, durch = (K, g) => K.some((h, i) => i && Math.abs(Z.norm(h - g)) < 60 && Z.norm(h - g) * Z.norm(K[i - 1] - g) <= 0), nah = (h, g) => Math.abs(Z.norm(h - g)) < 16;
  const we = kurse("wende"), ha = kurse("halse"), qw = kurse("qwende"), bo = kurse("boje"), mo = kurse("mob");
  if (!nah(we[0], 45) || !nah(we[200], -45) || !durch(we, 0) || durch(we, 180)) melde(wo, "Manöver Wende: geht nicht am Wind mit dem Bug durch den Wind");
  if (!nah(ha[0], 135) || !nah(ha[200], -135) || !durch(ha, 180) || durch(ha, 0)) melde(wo, "Manöver Halse: geht nicht mit dem Heck durch den Wind");
  if (!nah(qw[0], 135) || !nah(qw[200], -135) || !durch(qw, 0) || durch(qw, 180)) melde(wo, "Manöver Q-Wende: soll dieselbe Kursänderung wie die Halse mit einer Wende schaffen");
  if (!nah(bo[0], 90) || !nah(bo[200], 0) || durch(bo, 180)) melde(wo, "Manöver Aufschießer: endet nicht im Wind");
  if (!nah(mo[0], 90) || !nah(mo[200], 0) || !durch(mo, 0) || durch(mo, 180)) melde(wo, "Manöver Mensch über Bord: enthält eine Halse oder endet nicht im Wind");
  M.LISTE.forEach(m => { if (m.schritte[m.schritte.length - 1][0] !== 1 || m.schritte.some((s, i) => !s[1] || (i && s[0] <= m.schritte[i - 1][0]))) melde(wo, "Manöver " + m.id + ": Schritte unvollständig oder nicht aufsteigend"); [null, 0, .5, 1].forEach(t => { if (/undefined|NaN/.test(M.zeichne(m, t))) melde(wo, "Manöver " + m.id + ": Bild ist unvollständig"); }); });
  // Fragen: Wörter und Erklärungen eindeutig, bei den Bootsteilen genug Platz für vier Nummern
  D.begriffe.forEach(b => { einmal(b.w, "Begriff " + b.id); einmal(b.k, "Begriff " + b.id); }); D.teile.forEach(t => { einmal(t.n, "Bootsteil " + t.id); if (!["linie", "flaeche", "punkt"].includes(t.art)) melde(wo, "Bootsteil " + t.id + ": Art unbekannt"); });
  D.teile.forEach(t => { const frei = D.teile.filter(q => q !== t && Math.hypot(q.an[0] - t.an[0], q.an[1] - t.an[1]) > 27); if (frei.length < 12) melde(wo, "Bootsteil " + t.id + ": zu wenige Teile mit genug Abstand"); });
  D.wissen.forEach(w => { einmal(w.f, "Wissen " + w.id); if (w.w.length !== 3 || new Set([w.r, ...w.w]).size !== 4) melde(wo, "Wissen " + w.id + ": braucht drei falsche Antworten, alle verschieden"); });
  ["part", "bucht", "auge", "toern", "schlag"].forEach(id => { if (!D.begriffe.some(b => b.id === id)) melde(wo, "Begriff " + id + " fehlt (steht in der Knotenliste)"); });
  console.log("Segeln: " + D.knoten.length + " Knoten (" + Object.keys(F).length + " Formen nachgerechnet), Vorrang in " + situationen + " Situationen, " + M.LISTE.length + " Manöver, " + D.begriffe.length + " Begriffe, " + D.teile.length + " Bootsteile, " + D.wissen.length + " Wissensfragen");
}

if (fehler.length) { console.error("\n" + fehler.length + " Fehler:\n- " + fehler.join("\n- ")); process.exit(1); }
console.log("Alles in Ordnung: " + dateien.filter(d => d.endsWith(".js")).length + " Skripte, " + seiten.length + " Seiten.");
