// pruefe.mjs — Prüfungen ohne Browser und ohne fremde Pakete. Aufruf im Hauptverzeichnis: node tests/pruefe.mjs
//   1. Syntax aller Skripte (Dateien und Skripte in den HTML-Seiten)
//   2. Verweise in den HTML-Seiten (src, href) zeigen auf vorhandene Dateien, und jeder Bereich (details, ul, div …) ist richtig geschlossen
//   3. Liste DATEIEN in sw.js stimmt mit den vorhandenen Dateien überein
//   4. Lieder: Takte voll (Auftakt und Schlusstakt ergänzen sich), Töne auf der Gitarre spielbar (Übungen in einer Lage bleiben in dieser Lage),
//      Stufe 1 nur Stammtöne, zu jedem Akkord ein Griff, linke Hand so lang wie die Melodie und unter ihr; der leichte Satz für die
//      linke Hand hat höchstens zwei Töne zugleich und liegt in jedem Augenblick unter dem Melodieton, der gerade klingt
//   5. Koreanisch: Kennungen eindeutig, zu jedem Eintrag eine Tondatei, Grammatikseiten passen zu den Lektionen, jede Regel hat einen Bauplan und
//      genau eine Zweckgruppe, zu jeder Lektion ein Gespräch mit zwei falschen Antworten je Zeile, Verbformen stimmen mit einer Mustertabelle überein
//   6. Lernecke für Kinder: Wörter mit der eigenen Schrift schreibbar, Silben passen zu den Wörtern, Rechen- und Zählaufgaben jeder Stufe
//      bleiben in ihrem Zahlenraum und haben genau eine richtige Antwort, Sätze in Deutsch und Englisch vollständig, Mampfis Geschenke
//      Mampfis Einmaleins: Rechenwege aller 100 Aufgaben, Dampfis Tafel, Aufgaben aller Arten, zehn Reihen mit Bild, Zählpunkten und Texten (einmaleins.mjs)
//      Mampfis Bücher, jede Regel in Deutsch, Englisch und Koreanisch: Aufbau (zwölf Seiten, sechs Wörter, drei Rätselfragen), Regeln für
//      Leseanfänger (Länge von Seiten, Zeilen und Sätzen), Silben vollständig und überall gleich getrennt, Bilder sauberes SVG, Druckbogen
//      des Hefts in der richtigen Reihenfolge; zu jedem koreanischen Text eine Aufnahme, jedes koreanische Zeichen in den Schriftdateien
//      Sternenkarte: zu jedem Planeten eine Geschichte, Bahnen und Mondphasen gegen Termine aus dem Himmelskalender, Schwerkraft nach den Zahlen der NASA
//   7. Linux: Kennungen eindeutig, Beispiele und Erklärungen im Quiz eindeutig, jede Mission des Übungsterminals geht mit ihren
//      Musterlösungen Schritt für Schritt auf
//   8. Snake: jedes Level und jede Arena auf allen Feldgrößen (alles erreichbar, freie Bahn am Start, genug Platz für Obst), Computer-Schlangen
//      spielen Level, Duelle und Endlosspiel zu Ende; Regeln (Rand, Kopf an Kopf, Extras, Löcher, später Schwenk), Stand für zwei Handys
// Mit --sw wird die Liste in sw.js neu geschrieben und VERSION um eins erhöht (nach dem Anlegen oder Löschen von Dateien).
import fs from "node:fs";
import { flitzerRegeln } from "./flitzer_regeln.mjs";                          // Mini-Flitzer: Strecken, Rennen der Computer, Extras
import { zehnteRegeln } from "./zehnte_regeln.mjs";                            // Der Zehnte: Namen der Skripte, Texte der Geschichte
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";
import { pruefeSegeln } from "./segeln.mjs";
import { einmaleinsRegeln } from "./einmaleins.mjs";                            // Mampfis Einmaleins: Rechenwege, Tafel, Aufgaben, die zehn Reihen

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

// ---------- Asteroids (steht in asteroids.mjs): Module, Werft, Sektoren, Überschriften, Musikmuster ----------
import { asteroidsDaten } from "./asteroids.mjs";
asteroidsDaten({ lies, melde, dateien });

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

// ---------- 2b. Offene Bereiche ----------
// Fehlt ein Ende (</details>, </ul>, </div> …), rutscht der nächste Bereich in den vorigen hinein und ist auf der Seite nicht zu sehen; der Browser meldet das nicht.
seiten.forEach(s => {
  const t = lies(s).replace(/<!--[\s\S]*?-->|<(script|style|svg|textarea)\b[\s\S]*?<\/\1>/g, x => x.replace(/[^\n]/g, " ")), offen = [];
  const re = /<(\/?)(html|head|body|main|header|footer|nav|section|article|aside|details|summary|div|ul|ol|dl|table|form|select|button|h[1-6])\b(?:"[^"]*"|'[^']*'|[^>"'])*>/g; let m;
  while ((m = re.exec(t))) {
    const zeile = t.slice(0, m.index).split("\n").length;
    if (!m[1]) { offen.push([m[2], zeile]); continue; }
    const [n, z] = offen.pop() || [];
    if (n !== m[2]) return melde(s, "Zeile " + zeile + ": </" + m[2] + "> passt nicht" + (n ? ", offen ist noch <" + n + "> aus Zeile " + z : ", nichts ist offen"));
  }
  if (offen.length) melde(s, "<" + offen[offen.length - 1][0] + "> aus Zeile " + offen[offen.length - 1][1] + " wird nicht geschlossen");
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

// ---------- Segeln (steht in segeln.mjs) ----------
pruefeSegeln(lies, melde);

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

// ---------- Mini-Flitzer (steht in flitzer_regeln.mjs) ----------
console.log(flitzerRegeln(lies, melde));

// ---------- Der Zehnte (steht in zehnte_regeln.mjs) ----------
console.log(zehnteRegeln(lies, melde, dateien));

// ---------- 5. Koreanisch ----------
{
  const ko = "spiele/lernen/koreanisch/", k = { window: {}, localStorage: { getItem: () => null, setItem: () => {} } }; vm.createContext(k);
  vm.runInContext(lies(ko + "js/srs.js") + "\n" + lies(ko + "js/kern.js") + "\n" + lies(ko + "js/formen.js") + "\n;this.KO = KO; this.FO = FO; this.HG = HG;", k);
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
  k.KO.stand = k.KO.leer(); k.KO.baueGrammatik(); k.KO.verbindeToene();
  const KO = k.KO, dinge = Object.values(KO.dinge), bsp = Object.values(KO.gbsp);
  const anzahl = Object.values(KO.lektionen).reduce((n, l) => n + l.dinge.length, 0);
  if (anzahl !== dinge.length) melde(ko, "Kennungen von Wörtern oder Sätzen sind nicht eindeutig (" + anzahl + " Einträge, " + dinge.length + " Kennungen)");
  dinge.concat(bsp, Object.values(KO.extra)).forEach(d => {
    if (!d.ko || !d.de) melde(ko, d.id + ": Koreanisch oder Deutsch fehlt");
    if (!gibt(ko + "ton/" + (d.ton || d.id) + ".mp3")) melde(ko, d.id + ": Tondatei fehlt (werkzeug/ton_erzeugen.py laufen lassen)");
  });
  // Gespräche: eines je Lektion, abwechselnd, je eigener Zeile zwei falsche Antworten mit Begründung
  Object.keys(KO.lektionen).forEach(id => { if (!KO.gespraech[id]) melde(ko, id + ": kein Gespräch"); });
  Object.values(KO.gespraech).forEach(G => {
    if (!KO.lektionen[G.id]) melde(ko, "Gespräch zu unbekannter Lektion " + G.id);
    if (!G.titel || !G.szene || KO.STIMMEN[G.st] === undefined) melde(ko, "Gespräch " + G.id + ": Titel, Szene oder Stimme fehlt");
    if (G.z.filter(z => z.wer === "i").length !== 3) melde(ko, "Gespräch " + G.id + ": braucht drei eigene Antworten");
    G.z.forEach((z, i) => {
      if (i && G.z[i - 1].wer === z.wer) melde(ko, z.id + ": zweimal dieselbe Seite hintereinander");
      if (/[\u3164\u200b\u00a0]/.test(z.ko)) melde(ko, z.id + ": unsichtbares Zeichen im Text");
      if (z.wer === "i" && (z.falsch.length !== 2 || new Set([z.ko, ...z.falsch.map(f => f.ko)]).size !== 3 || z.falsch.some(f => !f.grund))) melde(ko, z.id + ": braucht zwei verschiedene falsche Antworten mit Begründung");
    });
  });
  // Grammatik: Bauplan und Zweckgruppe
  const inGruppe = {}; KO.zweck.forEach(z => z.regeln.forEach(id => { inGruppe[id] = (inGruppe[id] || 0) + 1; if (!KO.regel[id]) melde(ko, "Zweckgruppe „" + z.titel + "“: unbekannte Regel " + id); }));
  KO.regeln.filter(r => r.art === "regel").forEach(r => { if (!KO.plan[r.id]) melde(ko, r.id + ": Bauplan fehlt (daten/bauplan.js)"); if (inGruppe[r.id] !== 1) melde(ko, r.id + ": steht in " + (inGruppe[r.id] || 0) + " Zweckgruppen statt in einer"); });
  Object.keys(KO.plan).forEach(id => { if (!KO.regel[id]) melde(ko, "Bauplan zu unbekannter Regel " + id); });
  // Zahlen: Texte und Anzeigen je Gruppe eindeutig; Beträge zum Eintippen haben Ziffern
  KO.zgruppen.forEach(g => { if (g.dinge.length < 8 || new Set(g.dinge.map(d => d.ko)).size !== g.dinge.length || new Set(g.dinge.map(d => d.de)).size !== g.dinge.length) melde(ko, "Zahlengruppe " + g.id + ": zu wenige oder doppelte Einträge"); if (g.eintippen && g.dinge.some(d => !/^[1-9]\d*$/.test(d.ziffern))) melde(ko, "Zahlengruppe " + g.id + ": Ziffern fehlen"); });
  if (KO.zahlwort.sino(12500) !== "만 이천오백" || KO.zahlwort.sino(350000000) !== "삼억 오천만" || KO.zahlwort.kor(20, true) !== "스무" || KO.zahlwort.kor(34, true) !== "서른네") melde(ko, "Zahlwörter falsch gebildet");
  KO.stein.forEach(b => b.dinge.forEach(d => { if (!d.ko.includes(b.silbe) || !d.zer) melde(ko, d.id + ": Silbe " + b.silbe + " oder Zerlegung fehlt"); }));
  // Verbformen: Mustertabelle mit allen Arten unregelmäßiger Stämme
  const FO = k.FO, wort = f => dinge.find(d => d.ko === f && d.form);
  Object.entries({ "먹다": "geg 먹어요 verg 먹었어요 zuk 먹을_거예요 bitte 먹으세요 weil 먹어서 wenn 먹으면 nachdem 먹은_후에 foerm 먹습니다 schrift 먹는다 notiz 먹음", "가다": "geg 가요 verg 갔어요 zuk 갈_거예요 bitte 가세요 wenn 가면 foerm 갑니다 schrift 간다 sollen 갔어야_했어요 notiz 감",
    "듣다": "geg 들어요 zuk 들을_거예요 wunsch 듣고_싶어요 bitte 들으세요 wenn 들으면 schrift 듣는다 dabei 들으면서", "덥다": "geg 더워요 verg 더웠어요 wenn 더우면 aber 덥지만 vor 더운_것 werden 더워져요 schrift 덥다 jedesto 더울수록", "만들다": "bitte 만드세요 wenn 만들면 nachdem 만든_후에 vor 만드는_것 foerm 만듭니다 schrift 만든다 grund 만드니까 zuk 만들_거예요 notiz 만듦",
    "쓰다": "geg 써요 verg 썼어요 zuk 쓸_거예요 wenn 쓰면", "바쁘다": "geg 바빠요 weil 바빠서 vor 바쁜_것", "빠르다": "geg 빨라요 verg 빨랐어요 wenn 빠르면 vor 빠른_것", "붓다": "geg 부어요 wenn 부으면", "맛있다": "vor 맛있는_것 schrift 맛있다 dachte 맛있는_줄_알았어요", "크다": "geg 커요 vor 큰_것 notiz 큼" })
    .forEach(([f, soll]) => { const t = soll.split(" "); for (let i = 0; i < t.length; i += 2) { const ist = FO.beuge(wort(f), t[i]).ganz, s = t[i + 1].replace(/_/g, " "); if (ist !== s) melde(ko, "Verbform " + f + " / " + t[i] + ": " + ist + " statt " + s); } });
  dinge.filter(d => d.typ === "w" && d.form).forEach(d => FO.FORMEN.forEach(f => { const F = FO.form(f[0]); if (!FO.passt(d, F)) return; const r = FO.beuge(d, f[0]); if (!/^[가-힣]+$/.test(r.kern) || r.kern.length > 7) melde(ko, "Verbform nicht legbar: " + d.ko + " / " + f[0] + ": " + r.kern); }));
  Object.entries(FO.SEITEN).forEach(([id, f]) => { if (!KO.regel[id] || !FO.form(f)) melde(ko, "Formen-Baukasten: " + id + " / " + f + " gibt es nicht"); });
  bsp.forEach(b => { if ((b.roh.match(/\[/g) || []).length !== (b.roh.match(/\]/g) || []).length) melde(ko, b.id + ": eckige Klammern nicht paarig"); });
  Object.keys((KO.gramRoh || {}).regeln || {}).forEach(id => { if (!KO.regel[id]) melde(ko, "Grammatikseite " + id + " gehört zu keiner Notiz einer Lektion"); });
  KO.regeln.forEach(r => (r.siehe || []).concat(r.verweis ? [r.verweis] : []).forEach(id => { if (!KO.regel[id]) melde(ko, r.id + ": verweist auf unbekannte Seite " + id); }));
  console.log("Koreanisch: " + Object.keys(KO.lektionen).length + " Lektionen, " + dinge.length + " Wörter und Sätze, " + bsp.length + " Grammatikbeispiele, " + Object.keys(KO.gespraech).length + " Gespräche, " + KO.zgruppen.length + " Zahlengruppen, " + KO.stein.length + " Wortbausteine, " + FO.FORMEN.length + " Verbformen");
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

einmaleinsRegeln({ lies, melde });

// ---------- 6b. Mampfis Bücher ----------
{
  const ord = "spiele/lernen/buecher/", wo = "Bücher", k = { window: {}, Promise, setTimeout, LERNEN: { lies: (n, std) => std, name: () => "" } }; vm.createContext(k);
  const seite = lies("spiele/lernen/index.html"), folge = [...seite.matchAll(/<script src="buecher\/([^"]+)"/g)].map(x => x[1]);
  dateien.filter(d => d.startsWith(ord) && d.endsWith(".js") && !d.includes("/werkzeug/")).forEach(d => { if (!folge.includes(d.slice(ord.length))) melde(wo, "nicht in spiele/lernen/index.html eingebunden: " + d); });
  vm.runInContext(lies("spiele/lernen/js/stimme.js"), k); folge.forEach(d => vm.runInContext(lies(ord + d), k, { filename: d }));
  vm.runInContext("this.L = BUECHER; this.B = BUCH; this.K = KLANG; this.T = TOENE; this.F = FIGUREN; this.MUSIK = MUSIK; this.KARTE = KARTE;", k);
  const { L, B, K, T, F } = k, ids = {}, zahl = {}, SPR = B.SPRACHEN;
  // Grenzen je Sprache: zeile = Zeichen (im Koreanischen Silben), dazu Wörter je Seite und je Satz; zeichen = was im Text nicht vorkommen darf
  const REGEL = { de: { zeile: 26, seite: 20, satz: 7, zeichen: /[^A-Za-zÄÖÜäöüß0-9 .,:!?…„“=-]/, zitat: ["„", "“"] }, en: { zeile: 26, seite: 20, satz: 7, zeichen: /[^A-Za-z0-9 .,:!?…“”’=-]/, zitat: ["“", "”"] }, ko: { zeile: 12, seite: 16, satz: 5, zeichen: /[^가-힣ㄱ-ㅎ0-9 .,!?…“”*]/, zitat: ["“", "”"] } };
  const VOKALE = { de: /(?:aa|ai|au|äu|ee|ei|eu|ie|oi|oo|ui|[aeiouäöüy])/g, en: /[aeiouy]+/g };
  const getrennt = { de: {}, en: {}, ko: {} };
  // Deutsch: Jede Silbe hat genau einen Vokal oder Zwielaut (Lautwörter ohne Vokal wie „CHRRR“ ausgenommen). Englisch: jede Silbe einen Vokal, und ein Wort ohne Strich ist einsilbig
  // (stummes e am Ende zählt nicht). In beiden Sprachen ist dasselbe Wort überall gleich getrennt. Koreanisch: jedes Schriftzeichen ist eine Silbe, da ist nichts zu prüfen.
  const FREMD = ["skate-board", "toast", "t--rex", "griaß", "schiach"], STUMM = ["tongue"];  // englische Wörter im deutschen Text, bei denen ein Vokal stumm ist, und der T-Rex, dessen T ein Buchstabe ist und keine Silbe mit Vokal; einsilbige englische Wörter mit stummem „ue“
  const silben = (w, ort, spr) => {
    if (!w.rein) return;
    if (spr === "ko") { getrennt.ko[w.rein] = 1; return; }
    const t = w.silben.map(s => s.toLowerCase().replace(/([aeiouäöü])\1{2,}/g, "$1")), wort = t.join(""), form = t.join("-");
    if (!/[aeiouäöüy]/.test(wort) || /^i+h$/.test(wort)) return;
    const n = s => (s.match(VOKALE[spr]) || []).length;
    if (FREMD.includes(form) ? false : spr === "de" ? t.some(s => n(s) !== 1) : t.some(s => !n(s)) || (t.length === 1 && !STUMM.includes(wort) && n(wort.replace(/’.*$/, "").replace(/([^aeiouy])(e|es|ed)$/, "$1")) > 1)) melde(wo, ort + ": Silben prüfen: „" + form + "“");
    if (getrennt[spr][wort] && getrennt[spr][wort] !== form) melde(wo, ort + ": „" + form + "“ ist anderswo „" + getrennt[spr][wort] + "“ getrennt"); getrennt[spr][wort] = form;
  };
  const zeile = (z, ort, spr) => {
    if (typeof z !== "string" || !z) { melde(wo, ort + ": Text fehlt"); return []; }
    if (z !== z.trim() || / {2}/.test(z) || /[-=]( |$)|(^| )[-=]|[-=][-=]/.test(z) || /[^“ ]\*|\*( |$)/.test(z)) melde(wo, ort + ": Leerzeichen, Silbenstrich oder Stern falsch: „" + z + "“");
    if (REGEL[spr].zeichen.test(z)) melde(wo, ort + ": Zeichen, das im Buch nicht vorgesehen ist: „" + z + "“");
    const w = B.zerlege(z, spr); w.forEach(x => silben(x, ort, spr)); return w;
  };
  const svg = (h, ort) => {                                   // Tags paarig, keine Rechenreste
    const offen = []; let m; const re = /<(\/?)([a-zA-Z]+)([^<>]*?)(\/?)>/g;
    if (/undefined|NaN|\[object|Infinity/.test(h)) melde(wo, ort + ": Bild enthält undefined oder NaN");
    while ((m = re.exec(h))) { if (m[1]) { if (offen.pop() !== m[2]) { melde(wo, ort + ": Bild, Tag </" + m[2] + "> passt nicht"); return; } } else if (!m[4]) offen.push(m[2]); }
    if (offen.length) melde(wo, ort + ": Bild, Tag <" + offen.pop() + "> bleibt offen");
  };
  // Zum Entdecken: Etwas Verstecktes ist auf jeder Seite dabei (Klasse im Bild; n zählt die Seiten ab 0). genau: so viele sind es auf dieser Seite, sonst mindestens eines
  const SUCHE = { merkur: { kl: "merkurkoffer", genau: () => 1 }, drache: { kl: "maus" }, schule: { kl: "schnecke" }, schwimmbad: { kl: "schlafi" }, sport: { kl: "kueken" }, planeten: { kl: "brot", genau: n => Math.max(0, 10 - n) }, mars: { kl: "wuerfel", genau: n => Math.max(0, n - 1) }, mond: { kl: "kuschelstein" }, jupiter: { kl: "juno" }, saturn: { kl: "ente" }, uranus: { kl: "ei" }, neptun: { kl: "kueken" }, pluto: { kl: "zwerg", genau: () => 1 }, insee: { kl: "krakenarm", genau: n => n === 11 ? 8 : 1 }, klo: { kl: "fliege", genau: () => 1 }, dino: { kl: "huhn", genau: n => 1 }, kunst: { kl: "katze", genau: () => 2 } };
  // Bewegungen: jede Klasse aus den Bildern steht in buch.css, und bei jedem der drei Male Antippen („eins|zwei|drei“) bewegt sich etwas
  const css = lies(ord + "buch.css"), bekannt = {}, regel = kl => bekannt[kl] === undefined ? (bekannt[kl] = new RegExp("\\." + kl + "(?![\\w-])").test(css)) : bekannt[kl];
  // Kein Name zweimal: Entstehen zwei Bücher gleichzeitig, nähme das spätere dem anderen sonst still eine Bewegung, ein Geräusch oder ein Stück aus dem Zeichenkasten weg
  const doppelt = (was, namen) => new Set(namen.filter((n, i) => namen.indexOf(n) !== i)).forEach(n => melde(wo, was + " „" + n + "“ gibt es zweimal"));
  doppelt("Bewegung (buch.css)", [...css.matchAll(/@keyframes\s+([\w-]+)/g)].map(m => m[1]));
  doppelt("Geräusch (klang.js)", [...lies(ord + "klang.js").matchAll(/^ {2}(\w+): /gm)].map(m => m[1]));
  doppelt("Zeichenkasten", fs.readdirSync(path.join(WURZEL, ord)).filter(d => d.endsWith(".js")).flatMap(d => [...lies(ord + d).matchAll(/^\s*F\.(\w+) = function/gm)].map(m => "F." + m[1])));
  const bewegung = (h, ort, zuege) => {
    const takte = [...h.matchAll(/data-takt="([^"]*)"/g)].map(m => m[1].split("|"));
    new Set([...h.matchAll(/class="([^"]*)"/g)].flatMap(m => m[1].split(" ")).concat(takte.flat().flatMap(x => x.split(" ")))).forEach(kl => { if (kl && kl !== "a-ruhe" && kl !== "ding" && !Object.values(SUCHE).some(q => q.kl === kl) && !regel(kl)) melde(wo, ort + ": Bewegung „" + kl + "“ steht nicht in buch.css"); });
    if (/<g(?: opacity="0")? class="(?:[ai]-(?!ruhe")[^"]*"|a-ruhe" data-takt=)[^>]* transform="/.test(h)) melde(wo, ort + ": Eine Gruppe hat zugleich einen Platz (transform) und eine Bewegung; beim Antippen springt sie dann an den Rand. Zwei Gruppen ineinander daraus machen");
    if (zuege !== 3) melde(wo, ort + ": braucht drei Geräusche, für dreimal Antippen (ton: \"eins|zwei|drei\")");
    if (takte.some(x => x.length > zuege + 1 || x.slice(zuege).join(""))) melde(wo, ort + ": Bild hat andere Bewegungen als Geräusche");
    for (let z = 0; z < zuege; z++) if (!takte.some(x => x[z] && x[z] !== "a-ruhe")) melde(wo, ort + ": beim " + (z + 1) + ". Antippen bewegt sich nichts");
  };
  SPR.forEach(spr => {
    const R = REGEL[spr], z0 = zahl[spr] = { woerter: 0, saetze: 0 }; F.spr = spr;
    if (Object.keys(B.TEXTE[spr]).sort().join() !== Object.keys(B.TEXTE.de).sort().join() || !/%/.test(B.TEXTE[spr].nach) || !/%/.test(B.TEXTE[spr].seite)) melde(wo, "TEXTE." + spr + " unvollständig");
    Object.values(B.LAUTE[spr]).forEach(l => { if (!(K[l.ton] || T[l.ton])) melde(wo, "LAUTE: Geräusch unbekannt: " + l.ton); });
    L.forEach(b => Object.entries((b.laute || {})[spr] || {}).forEach(([w, t]) => { if (!B.LAUTE[spr][w] || !(K[t] || T[t])) melde(wo, b.id + " (" + spr + "), laute: „" + w + "“ steht nicht in LAUTE, oder das Geräusch fehlt: " + t); }));
    if (![...seite.matchAll(/data-buchspr="([a-z]+)"/g)].filter(x => x[1] === spr).length) melde(wo, "Knopf für die Sprache fehlt: " + spr);
    L.forEach(b => {
      const bo = b.id + " (" + spr + ")", i = SPR.indexOf(spr);
      if (!b.titel[spr] || b.titel[spr].length !== 2) melde(wo, bo + ": Titel braucht zwei Zeilen"); else b.titel[spr].forEach(t => zeile(t, bo + ", Titel", spr));
      svg(b.bild(), bo + ", Titelbild"); zeile(b.malen[spr], bo + ", Rückseite", spr);
      b.woerter.forEach(w => { zeile(w[i], bo + ", Wörter", spr); svg(w[3](), bo + ", Wort " + w[i]); });
      b.raetsel.forEach(q => { const t = q[spr] || []; t.forEach(x => zeile(x, bo + ", Rätsel", spr)); if (t.length !== 4 || !(q.seite >= 1 && q.seite <= 12) || new Set(t.slice(1, 4)).size !== 3) melde(wo, bo + ": Rätselfrage unvollständig: " + t[0]); });
      b.seiten.forEach((s, n) => {
        const ort = bo + ", Seite " + (n + B.ERSTE), zeilen = s[spr] || [], alle = zeilen.flatMap(z => zeile(z, ort, spr)), text = zeilen.join(" ");
        if (zeilen.length < 3 || zeilen.length > 5) melde(wo, ort + ": drei bis fünf Zeilen");
        zeilen.forEach(z => { const t = B.ohneStriche(z), lang = spr === "ko" ? (t.match(/[가-힣ㄱ-ㅎ0-9]/g) || []).length : t.length; if (lang > R.zeile) melde(wo, ort + ": Zeile zu lang (höchstens " + R.zeile + (spr === "ko" ? " Silben" : " Zeichen") + "): „" + t + "“"); });
        const n2 = alle.filter(w => w.rein).length, sa = B.saetze(alle); if (n2 > R.seite) melde(wo, ort + ": mehr als " + R.seite + " Wörter"); z0.woerter += n2; z0.saetze += sa.length;
        sa.forEach(x => { if (x.length > R.satz) melde(wo, ort + ": Satz mit mehr als " + R.satz + " Wörtern: " + x.map(w => w.rein).join(" ")); });
        if (text.split(R.zitat[0]).length !== text.split(R.zitat[1]).length) melde(wo, ort + ": Anführungszeichen nicht paarig");
        if (!/[.!?…][“”]?$/.test(text)) melde(wo, ort + ": Satzzeichen am Ende fehlt");
        const h = s.bild(); svg(h, ort); if (!/class="a-/.test(h)) melde(wo, ort + ": Beim Antippen bewegt sich nichts (keine Klasse a-…)");
        if (spr === "de") bewegung(h, b.id + ", Seite " + (n + B.ERSTE), (s.ton || "").split("|").length);
        const q = SUCHE[b.id], da = q ? h.split('class="' + q.kl + '"').length - 1 : 0;
        if (q && (q.genau ? da !== q.genau(n) : !da)) melde(wo, ort + ": zum Entdecken: „" + q.kl + "“ ist " + da + "-mal im Bild" + (q.genau ? ", es sollen " + q.genau(n) + " sein" : ", gehört aber auf jede Seite"));
      });
    });
  });
  // Merkspruch (im Planeten-Buch): acht Wörter, in jeder Sprache mit denselben Anfangsbuchstaben wie die acht Planeten von der Sonne weg, in drei Zeilen (vier Planeten aus Stein, zwei aus Gas, zwei aus Eis);
  // im Bild steht jeder Planet einmal, mit Nummer und Namen. Der Satz darf länger sein als in der Geschichte, die Zeilen nicht (Mampfis eigener Spruch steht etwas kleiner da und darf zwei Zeichen mehr haben)
  if (L.filter(b => b.merk).map(b => b.id).join() !== "planeten") melde(wo, "Merkspruch: steht nicht (nur) im Planeten-Buch");
  L.filter(b => b.merk).forEach(b => SPR.forEach((spr, i) => {
    const m = b.merk, t = m[spr] || {}, ort = b.id + " (" + spr + "), Merkspruch", namen = F.PLANETEN.map(a => B.ohneStriche(k.KARTE.NAME[a][i])); F.spr = spr;
    ["kopf", "kopf2"].forEach(x => { if (!zeile(t[x], ort, spr).length || !/[.:]$/.test(t[x])) melde(wo, ort + ": Überschrift fehlt oder endet ohne Punkt oder Doppelpunkt: " + x); });
    [["spruch", 0], ["mampfi", 2]].forEach(([x, mehr]) => {
      const zeilen = t[x] || [], w = zeilen.map(z => zeile(z, ort, spr)); if (w.map(z => z.length).join() !== "4,2,2") melde(wo, ort + ", " + x + ": braucht vier, zwei und zwei Wörter");
      w.flat().forEach((q, n) => { if (!namen[n] || q.rein.charAt(0).toLowerCase() !== namen[n].charAt(0).toLowerCase()) melde(wo, ort + ", " + x + ": „" + q.rein + "“ beginnt nicht wie " + namen[n]); });
      zeilen.forEach(z => { const s = B.ohneStriche(z), lang = spr === "ko" ? (s.match(/[가-힣]/g) || []).length : s.length; if (lang > REGEL[spr].zeile + mehr) melde(wo, ort + ": Zeile zu lang: „" + s + "“"); });
      if (!/[.!]$/.test(zeilen.join(" "))) melde(wo, ort + ", " + x + ": Satzzeichen am Ende fehlt");
    });
    const h = m.bild(), da = [...h.matchAll(/data-pl="(\d)"/g)].map(q => q[1]).join(""), text = [...h.matchAll(/<text class="pl-name"[^>]*>(.*?)<\/text>/g)].map(q => q[1].replace(/<[^>]+>/g, "")); svg(h, ort);
    if (da !== "01234567" || text.join() !== namen.join()) melde(wo, ort + ": Im Bild fehlen Planeten oder stehen falsch: " + da + " " + text); if (spr === "de") bewegung(h, ort, m.ton.split("|").length);
    if (m.ton.split("|").some(x => !(K[x] || T[x])) || !k.MUSIK.STUECKE[m.musik]) melde(wo, ort + ": Geräusch oder Musik unbekannt");
  }));
  // Die Weltraum-Bücher stehen in der Reihenfolge der Planeten: Ab Teil 3 ist die Nummer auf dem Buch die Nummer des Planeten von der Sonne weg (der Mond steht an der Stelle der Erde)
  L.filter(b => B.brettVon(b) === "weltall" && !B.AUFTAKT[b.id]).forEach(b => { const soll = b.teil === 9 ? "pluto" : F.PLANETEN[b.teil - 1]; if (b.ort !== soll) melde(wo, b.id + ": Teil " + b.teil + " gehört zum Planeten " + soll + ", spielt aber hier: " + b.ort); });
  // Regal: Auf jedem Brett steht jedes Buch an seiner Stelle, und keine Reihe hat mehr als ein Buch weniger als die Reihe darüber
  [2, 3, 6].forEach(breit => { for (let n = 1; n < 25; n++) { const reihen = []; for (let i = 0; i < n; i++) { const s = B.spalte(i, n, breit), r = reihen[reihen.length - 1]; if (!r || s <= r[r.length - 1]) reihen.push([s]); else r.push(s); }
    if (reihen.length !== Math.ceil(n / breit) || reihen.some((r, i) => r.some((s, k) => s !== breit - r.length + 1 + 2 * k) || (i && (r.length > reihen[i - 1].length || r.length < reihen[0].length - 1)))) melde(wo, "Regal: " + n + " Bücher, " + breit + " nebeneinander, sind schlecht verteilt: " + reihen.map(r => r.length).join(" + ")); } });
  // Musik: Akkorde vollständig, Töne im Umfang, die Glasstimme bleibt in ihrem Akkord
  Object.entries(k.MUSIK.STUECKE).forEach(([x, m]) => m.akkorde.forEach((a, i) => { const gl = a.glas || [], t = [a.bass, ...a.flaeche, ...a.perlen, ...gl.map(q => q[1])]; if (t.some(n => !(n >= 28 && n <= 96)) || a.flaeche.length < 3 || a.perlen.length !== 5 || gl.some(q => !(q[0] >= 0 && q[2] > 0 && q[0] + q[2] <= (m.takt || (m.walzer ? 12 : 16)) && (q[3] === undefined || (q[3] > 0 && q[3] <= 1))))) melde(wo, "Musik „" + x + "“, Akkord " + (i + 1) + " ist unvollständig oder ragt über seine Takte"); }));
  // Bretter im Regal: Jede Reihe hat einen Namen in jeder Sprache und die Nummern 1, 2, 3 … ohne Lücke; wer reihe angibt, braucht auch teil
  B.BRETTER.forEach(x => { const r = L.filter(b => B.brettVon(b) === x), nr = r.map(b => b.teil).filter(Boolean).sort((a, b) => a - b); if (!r.length || SPR.some(s => !B.TEXTE[s][x]) || (x === "weltall" ? Object.keys(B.AUFTAKT).some(id => !r.some(b => b.id === id)) || new Set(r.filter(b => !B.AUFTAKT[b.id]).map(b => b.teil)).size !== r.filter(b => !B.AUFTAKT[b.id]).length : x === "erde" ? nr.length : nr.join() !== r.map((b, i) => i + 1).join())) melde(wo, "Brett „" + x + "“: Name fehlt, leer oder Nummern falsch (" + nr + ")"); });
  L.forEach(b => { if (!B.BRETTER.includes(B.brettVon(b)) || (b.reihe && !b.teil)) melde(wo, b.id + ": steht auf keinem Brett, oder zur Reihe fehlt der Teil"); });
  L.forEach(b => {
    if (ids[b.id]) melde(wo, "Kennung doppelt: " + b.id); ids[b.id] = 1; if (!b.farbe || !b.farbe2) melde(wo, b.id + ": Farben fehlen");
    if (b.seiten.length !== 12 || b.woerter.length !== 6 || b.raetsel.length !== 3) melde(wo, b.id + ": braucht zwölf Seiten, sechs Wörter und drei Rätselfragen (sonst geht der Druck nicht auf)");
    b.seiten.forEach((s, n) => { (s.ton || "").split("|").forEach(t => { if (!t || !(K[t] || T[t])) melde(wo, b.id + ", Seite " + (n + B.ERSTE) + ": Geräusch unbekannt: " + t); }); if (s.musik && !k.MUSIK.STUECKE[s.musik]) melde(wo, b.id + ", Seite " + (n + B.ERSTE) + ": Musik unbekannt: " + s.musik); });
  });
  // Sternenkarte: Namen und Sätze in jeder Sprache, zu jedem Planeten eine Geschichte oder eine Seite, die Bahnen gegen Termine aus dem Himmelskalender gerechnet
  {
    const C = k.KARTE, alle = ["sonne"].concat(C.ALLE), tag = d => C.tageSeit(new Date(d + "Z")), grad = x => ((x * 180 / Math.PI) % 360 + 540) % 360 - 180, laenge = (a, t) => { const p = C.bahnort(a, t).p; return Math.atan2(-p[2], p[0]); }, weg = (a, b, t) => { const p = C.bahnort(a, t).p, q = C.bahnort(b, t).p; return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]); };
    alle.forEach(a => SPR.forEach((spr, i) => { if (!C.NAME[a][i] || !C.SATZ[a][i]) { melde(wo, "Karte, " + a + " (" + spr + "): Name oder Satz fehlt"); return; } zeile(C.NAME[a][i], "Karte, " + a, spr); zeile(C.SATZ[a][i], "Karte, " + a, spr); if (B.ohneStriche(C.SATZ[a][i]).length > REGEL[spr].zeile + (spr === "ko" ? 2 : 0)) melde(wo, "Karte, " + a + " (" + spr + "): Satz zu lang"); }));
    Object.entries(C.TEXT).forEach(([x, t]) => { if (t.length !== SPR.length || new Set(t.map(z => z.split("#").length)).size !== 1) melde(wo, "Karte, Text „" + x + "“ ist nicht in jeder Sprache da oder hat nicht überall dieselbe Zahl drin"); });
    const orte = L.flatMap(b => [[b.id, b.ort]].concat(b.seiten.map((q, n) => [b.id + ", Seite " + (n + B.ERSTE), q.ort]).filter(q => q[1]))); orte.forEach(([x, o]) => { if (!o || !C.NAME[o] || o === "sonne") melde(wo, x + ": ort fehlt oder steht nicht auf der Karte: " + o); });
    C.ALLE.forEach(a => { const z = C.ziele(a); if (!z.length || z.some(q => q.nr < 1 || q.nr > 14)) melde(wo, "Karte: Zum Ort „" + a + "“ gibt es weder Buch noch Seite"); });
    L.forEach(b => b.seiten.forEach((q, n) => [...q.bild().matchAll(/data-art="([^"]*)"/g)].forEach(m => { if (!C.NAME[m[1]]) melde(wo, b.id + ", Seite " + (n + B.ERSTE) + ": unbekannter Ort im Bild: " + m[1]); })));
    // Venus vor der Sonne, Mars, Jupiter, Saturn, Uranus, Neptun gegenüber der Sonne (Termine: NAOJ); Vollmond und Neumond; Abstand Erde–Sonne am sonnennächsten Tag (NASA)
    [["venus", "2026-10-24T04:00"], ["mars", "2027-02-19T16:00"], ["jupiter", "2027-02-11T00:00"], ["saturn", "2026-10-04T12:00"], ["uranus", "2026-11-25T23:00"], ["neptun", "2026-09-26T02:00"], ["pluto", "2026-07-27T06:48"]].forEach(([a, d]) => { const x = Math.abs(grad(laenge(a, tag(d)) - laenge("erde", tag(d)))); if (x > 1) melde(wo, "Karte: " + a + " steht am " + d.slice(0, 10) + " um " + x.toFixed(1) + " Grad falsch"); });
    [["2026-12-24T01:28", 180], ["2027-01-07T20:24", 0]].forEach(([d, soll]) => { const x = Math.abs(grad(C.mondwinkel(tag(d)) - laenge("erde", tag(d)) - Math.PI + soll * Math.PI / 180)); if (x > 3) melde(wo, "Karte: Mond steht am " + d.slice(0, 10) + " um " + x.toFixed(1) + " Grad falsch"); });
    { const t0 = tag("2027-01-03T02:33"), r = Math.hypot(...C.bahnort("erde", t0).p); if (Math.abs(r - 0.98333) > 0.0003 || weg("erde", "mars", tag("2027-02-20T00:00")) > 0.69) melde(wo, "Karte: Abstände stimmen nicht (" + r.toFixed(5) + ")"); }
    // Schwerkraft: Zahlen der NASA; auf der Erde ist Mampfi, wie er ist, sonst lang und schmal oder platt und breit
    const G = { merkur: 0.378, venus: 0.907, erde: 1, mond: 0.166, mars: 0.377, jupiter: 2.36, saturn: 0.916, uranus: 0.889, neptun: 1.12 };
    alle.forEach(a => { const g = F.SCHWERE[a], [breit, hoch] = F.verformt(g || 1); if (!g || (G[a] && G[a] !== g)) melde(wo, "Schwerkraft: " + a + " " + g); if (g === 1 ? breit !== 1 || hoch !== 1 : (hoch > 1) !== (g < 1) || (breit < 1) !== (g < 1) || hoch < 0.15 || hoch > 1.7) melde(wo, "Schwerkraft: Mampfis Gestalt auf " + a + ": " + breit + " x " + hoch); });
  }
  // Koreanisch: zu jedem Text eine Aufnahme, keine überzählige; jedes Zeichen in den mitgelieferten Schriften
  const auf = B.aufnahmen(), soll = new Set(auf.map(x => x.id + ".mp3")), hat = fs.existsSync(path.join(WURZEL, ord + "ton")) ? fs.readdirSync(path.join(WURZEL, ord + "ton")) : [];
  if (soll.size !== auf.length) melde(wo, "Aufnahmen: zwei Texte haben dieselbe Kennung");
  const fehlen = auf.filter(x => !hat.includes(x.id + ".mp3")), zuviel = hat.filter(f => !soll.has(f));
  if (fehlen.length) melde(wo, fehlen.length + " koreanische Aufnahmen fehlen (werkzeug/ton_buecher.py), z. B. „" + fehlen[0].ko + "“"); if (zuviel.length) melde(wo, zuviel.length + " Aufnahmen gehören zu keinem Text mehr, z. B. " + zuviel[0]);
  const zeichen = new Set(lies(ord + "werkzeug/zeichen_ko.txt")), ohne = [...new Set(folge.flatMap(d => lies(ord + d).match(/[\u3131-\u318e\uac00-\ud7a3]/g) || []))].filter(z => !zeichen.has(z));
  if (ohne.length) melde(wo, "Zeichen fehlen in den koreanischen Schriftdateien (werkzeug/schrift_ko.py): " + ohne.join(""));
  // Heft: jede Seite einmal, auf jedem Streifen zusammen 17, Rückseite passend zur Vorderseite
  const h = B.bogen("heft"), streifen = h.flatMap(s => [s.slice(0, 2), s.slice(2)]);
  if (h.flat().slice().sort((a, b) => a - b).join() !== Array.from({ length: 16 }, (_, i) => i + 1).join() || streifen.some(s => s[0] + s[1] !== 17)) melde(wo, "Heft: Seiten fehlen oder stehen falsch nebeneinander");
  [0, 2].forEach(i => { for (let j = 0; j < 4; j += 2) if (h[i + 1][j] !== h[i][j + 1] + 1 || h[i][j] !== h[i + 1][j + 1] + 1) melde(wo, "Heft: Vorder- und Rückseite passen nicht zusammen"); });
  if (B.bogen("einzeln").flat().join() !== Array.from({ length: 16 }, (_, i) => i + 1).join()) melde(wo, "Einzelblätter: Reihenfolge stimmt nicht");
  console.log("Mampfis Bücher: " + L.length + " in " + SPR.length + " Sprachen; " + SPR.map(s => s + ": " + L.map(b => B.anzahl(b, s)).join(", ") + " Wörter, im Schnitt " + (zahl[s].woerter / zahl[s].saetze).toFixed(1) + " je Satz, " + Object.keys(getrennt[s]).length + " verschiedene").join("; ") + "; " + auf.length + " koreanische Aufnahmen");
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

// ---------- 8. Snake ----------
{
  const wo = "Snake", c = vm.createContext({ Math, console });
  ["level.js", "kern.js"].forEach(d => vm.runInContext(lies("spiele/snake/js/" + d), c));
  const K = c.KERN, L = c.LEVEL, soll = (ok, was) => { if (!ok) melde(wo, was); };
  const mensch = { name: "A", typ: "mensch", haut: 0 }, ki = (stufe, n) => ({ name: "K" + (n || ""), typ: "ki", stufe, haut: 1 });
  const groessen = [[1, 1], [3, 4], [2, 3], [10, 16], [9, 16], [9, 17], [9, 18], [9, 20], [1, 3]].map(([a, b]) => K.groesse(a, b, 400));
  groessen.push(K.groesse(9, 12, 330), K.groesse(9, 18, 432));
  groessen.forEach(g => soll(g.W >= 12 && g.W <= 22 && g.H >= g.W && g.H <= 40, "Feldgröße außerhalb des Rahmens: " + g.W + "x" + g.H));
  soll(L.liste.length === 20 && L.welten.length === 5, "Es sind nicht 20 Level in fünf Welten");
  // Aufbau: von überall kommt man überall hin; vor dem Start ist frei; Löcher führen nie in eine Mauer
  const pruefeFeld = (w, name) => {
    const e = K.erreichbar(w); let frei = 0, er = 0, gut = 0;
    for (let i = 0; i < e.length; i++) if (w.feld[i] !== K.STEIN && w.feld[i] !== K.PORTAL) { frei++; er += e[i]; gut += w.gut[i]; }
    soll(er === frei, name + ": " + (frei - er) + " Felder sind nicht erreichbar"); soll(gut > frei * 0.5, name + ": zu wenig Platz für Obst (" + gut + " von " + frei + ")");
    let i = w.start; for (let n = 0; n < 5; n++) { soll(i >= 0 && w.feld[i] === K.LEER, name + ": Bahn vor dem Start ist nicht frei"); if (i >= 0) i = K.weiter(w, i, 3); }
    w.portale.forEach(p => p.forEach((q, n) => { for (let r = 0; r < 4; r++) { const vor = q - K.DX[r] - K.DY[r] * w.W, z = K.weiter(w, vor, r); soll(z === p[1 - n] + K.DX[r] + K.DY[r] * w.W && w.feld[z] === K.LEER, name + ": Loch führt nicht sauber hindurch"); } }));
  };
  groessen.forEach(g => {
    L.liste.forEach((l, n) => pruefeFeld(K.neu({ art: "abenteuer", level: n, W: g.W, H: g.H, saat: n, spieler: [mensch].concat(l.rivale ? [ki(l.rivale)] : []) }), "Level " + (n + 1) + " (" + l.name + ") auf " + g.W + "x" + g.H));
    L.arenen.forEach((a, n) => pruefeFeld(K.neu({ art: "duell", arena: n, W: g.W, H: g.H, saat: n, spieler: [mensch, ki("mittel")] }), "Arena " + n + " auf " + g.W + "x" + g.H));
  });
  const lauf = (w, ms, dabei) => { for (let t = 0; t < ms && !w.ende; t += 16) { K.tick(w, 16); if (dabei) dabei(w); w.ev.length = 0; } return w; };
  // Jedes Level ist zu schaffen: eine Computer-Schlange spielt es, bis das Loch aufgeht, und findet hinein
  L.liste.forEach((l, n) => {
    let ok = false;
    for (let v = 0; v < 6 && !ok; v++) {
      const w = K.neu({ art: "abenteuer", level: n, W: 15, H: 27, saat: n * 50 + v, spieler: [ki("schwer")].concat(l.rivale ? [ki("leicht", 2)] : []) });
      lauf(w, 240000, w => { if (w.tor >= 0 && !w.gelegt) { w.gelegt = 1; if (w.schlangen[1]) w.schlangen[1].lebt = false; w.dinge = [{ id: 9999, x: w.tor % w.W, y: Math.floor(w.tor / w.W), art: "apfel", ttl: 0, voll: 0 }]; } });
      ok = !!w.ende && w.ende.art === "geschafft";
    }
    soll(ok, "Level " + (n + 1) + " (" + l.name + ") ist in sechs Versuchen nicht zu schaffen");
  });
  const siege = { leicht: 0, schwer: 0 };
  for (let k = 0; k < 24; k++) {
    const w = lauf(K.neu({ art: "duell", regel: k % 2 ? "letzte" : "jagd", arena: k % 5, W: 15, H: 27, saat: k, dauer: 60000, spieler: [ki("leicht"), ki("schwer")] }), 260000);
    soll(w.ende && w.ende.art === "runde", "Duell " + k + " geht nicht zu Ende"); if (w.ende && w.ende.sieger >= 0) siege[w.ende.sieger ? "schwer" : "leicht"]++;
  }
  soll(siege.schwer > siege.leicht, "Die schwere Computer-Schlange ist nicht besser als die leichte: " + JSON.stringify(siege));
  const arten = {}; let welten = 0;
  for (let k = 0; k < 10; k++) { const w = K.neu({ art: "endlos", W: 15, H: 27, saat: k, offen: k % 2 === 1, spieler: [ki("schwer")] }); lauf(w, 400000, w => w.ev.forEach(e => { arten[e.art] = 1; if (e.ding) arten[e.ding] = 1; if (e.art === "welt") welten++; })); soll(w.schlangen[0].gefressen > (w.ende ? 10 : 100), "Endlosspiel " + k + " endet zu früh oder gar nicht"); }
  ["fress", "extra", "huhnDa", "ei", "huhn", "welt", "steinDa", "feuer", "geist", "magnet", "zeit", "drache", "schere", "herz", "gold"].forEach(a => soll(arten[a], "Endlosspiel: „" + a + "“ kommt nie vor"));
  // Regeln im Einzelnen
  const leer = (o, k, r) => { const w = K.neu(Object.assign({ art: "endlos", W: 15, H: 27, saat: 1, spieler: [Object.assign({}, mensch)] }, o)), s = w.schlangen[0]; w.dinge = []; w.obstSoll = 0; w.bisHuhn = 99; s.k = k; s.r = r; s.wachsen = 0; s.akk = 0; return [w, s]; };
  { const [w, s] = leer({}, [{ x: 14, y: 5, r: 0 }, { x: 13, y: 5, r: 0 }], 0); K.tick(w, s.takt + 40); soll(s.lebt, "Kopf wartet nicht vor der Mauer"); K.lenken(w, 0, 3); K.tick(w, 16); soll(s.lebt && s.k[0].y === 4, "späte Lenkung vor der Mauer zählt nicht"); }
  { const [w, s] = leer({}, [{ x: 14, y: 5, r: 0 }, { x: 13, y: 5, r: 0 }], 0); for (let i = 0; i < 40; i++) K.tick(w, 16); soll(!s.lebt && w.ende && w.ende.grund === "rand", "Mauer ist nicht tödlich"); }
  { const [w, s] = leer({ offen: true }, [{ x: 14, y: 5, r: 0 }, { x: 13, y: 5, r: 0 }], 0); K.tick(w, s.takt + 1); soll(s.lebt && s.k[0].x === 0, "ohne Mauer geht es nicht auf der anderen Seite weiter"); }
  { const [w, s] = leer({}, [{ x: 7, y: 9, r: 0 }, { x: 6, y: 9, r: 0 }], 0); soll(!K.lenken(w, 0, 2) && K.lenken(w, 0, 3) && K.lenken(w, 0, 2) && !K.lenken(w, 0, 0), "Kehrtwende auf der Stelle wird nicht verhindert"); }
  { const [w, s] = leer({}, [{ x: 7, y: 9, r: 0 }, { x: 6, y: 9, r: 0 }], 0); s.herz = 1; s.k[0].x = 14; s.k[1].x = 13; for (let i = 0; i < 30; i++) K.tick(w, 16); soll(s.lebt && !s.herz && s.eff.geist > 0, "Herz fängt den Unfall nicht ab"); }
  { const [w, s] = leer({}, [{ x: 7, y: 9, r: 0 }, { x: 6, y: 9, r: 0 }], 0); s.eff.magnet = 5000; K.legen(w, 5 * 15 + 9, "apfel"); let n = 0; while (!s.gefressen && n++ < 100) K.tick(w, 16); soll(s.gefressen === 1, "Magnet zieht das Obst nicht heran"); }
  { const [w, s] = leer({}, [{ x: 3, y: 9, r: 0 }, { x: 2, y: 9, r: 0 }], 0); w.feld[9 * 15 + 9] = K.STEIN; s.eff.drache = 5000; s.feuerT = 10; for (let i = 0; i < 40; i++) K.tick(w, 16); soll(w.feld[9 * 15 + 9] === K.LEER, "Drachenfeuer sprengt den Stein nicht"); }
  { const w = K.neu({ art: "duell", regel: "letzte", W: 15, H: 27, saat: 1, spieler: [Object.assign({}, mensch), Object.assign({}, mensch)] }), [a, b] = w.schlangen; a.k = [{ x: 5, y: 9, r: 0 }]; b.k = [{ x: 7, y: 9, r: 2 }]; a.r = 0; b.r = 2; w.dinge = []; for (let i = 0; i < 60 && !w.ende; i++) K.tick(w, 16); soll(w.ende && w.ende.sieger === -1, "Kopf an Kopf ist kein Unentschieden: " + JSON.stringify(w.ende)); }
  // Zwei Handys: Der Stand des Gastgebers kommt beim Gast vollständig an
  { const sp = [ki("schwer"), ki("mittel")], a = K.neu({ art: "duell", regel: "letzte", arena: 2, W: 15, H: 27, saat: 4, spieler: sp }), b = K.neu({ art: "duell", regel: "letzte", arena: 2, W: 15, H: 27, saat: 9, spieler: sp.map(s => Object.assign({}, s, { typ: "fern" })) }); let gleich = true, groesster = 0;
    lauf(a, 90000, a => { const t = JSON.stringify(K.packen(a)); groesster = Math.max(groesster, t.length); K.auspacken(b, JSON.parse(t)); if (a.schlangen.some((s, i) => s.lebt !== b.schlangen[i].lebt || JSON.stringify(s.k) !== JSON.stringify(b.schlangen[i].k)) || a.dinge.length !== b.dinge.length || a.feld.join() !== b.feld.join()) gleich = false; });
    soll(gleich && b.ende, "Stand für das zweite Handy stimmt nicht mit dem des Gastgebers überein"); soll(groesster < 9000, "Stand für das zweite Handy ist zu groß: " + groesster + " Zeichen"); }
  console.log("Snake: 20 Level und " + L.arenen.length + " Arenen auf " + groessen.length + " Feldgrößen geprüft, Duelle leicht gegen schwer " + siege.leicht + " zu " + siege.schwer + ", " + welten + " Weltwechsel im Endlosspiel");
}

if (fehler.length) { console.error("\n" + fehler.length + " Fehler:\n- " + fehler.join("\n- ")); process.exit(1); }
console.log("Alles in Ordnung: " + dateien.filter(d => d.endsWith(".js")).length + " Skripte, " + seiten.length + " Seiten.");
