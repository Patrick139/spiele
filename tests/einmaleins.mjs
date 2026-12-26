// einmaleins.mjs — prüft Mampfis Einmaleins (spiele/lernen/einmaleins/).
// einmaleinsRegeln (ohne Browser, aufgerufen aus pruefe.mjs): Rechenwege aller 100 Aufgaben, Dampfis Tafel zu jeder Rechnung, die vorkommen kann, Aufgaben und Auswahl aller Arten,
//   Fortschritt, dazu die zehn Reihen: so viele Zählpunkte wie die Zahl der Reihe, Bilder, Geräusche und Texte in beiden Sprachen vollständig.
// einmaleinsSpielen (im Browser, aufgerufen aus browser.mjs): Karte, alle zehn Reihen mit allen Stufen (mit Fehlern, mit Dampfis Hilfe, mit Antippen und Zählen), Leiter Zeile für Zeile,
//   Kunterbunt, Keksblech, Vorrechnen, Hüte im Schrank, Deutsch und Englisch, vier Bildschirmgrößen.
import vm from "node:vm";

const REIHEN = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], ARTEN = ["frei", "irrtum", "tausch", "bild", "weniger", "doppelt"];

export function einmaleinsRegeln({ lies, melde }) {
  const wo = "Einmaleins", ord = "spiele/lernen/einmaleins/", seite = lies("spiele/lernen/index.html"), css = lies(ord + "einmaleins.css"), lager = {}, einmal = {};
  const sagt = (ok, text) => { if (!ok && !einmal[text]) { einmal[text] = 1; melde(wo, text); } };
  const k = { Math, console, window: {}, Promise, setTimeout, LERNEN: { sprache: "de", lies: (n, std) => JSON.parse(JSON.stringify(lager[n] || std)), schreib: (n, w) => { lager[n] = JSON.parse(JSON.stringify(w)); }, name: () => "",
    mische: a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }, zufall: a => a[Math.floor(Math.random() * a.length)] } };
  vm.createContext(k);
  vm.runInContext(lies("spiele/lernen/js/stimme.js"), k); [...seite.matchAll(/<script src="(buecher\/[^"]+)"/g)].forEach(x => vm.runInContext(lies("spiele/lernen/" + x[1]), k, { filename: x[1] }));
  // Drei Dateien füllen dasselbe Objekt: Kein Name darf zweimal vorkommen, sonst überschreibt die spätere Datei die frühere
  let vorher = {};
  ["aufgaben.js", "reihen.js", "spiel.js"].forEach(d => {
    sagt(seite.includes('<script src="einmaleins/' + d + '"></script>'), "nicht in spiele/lernen/index.html eingebunden: " + d);
    vm.runInContext(lies(ord + d), k, { filename: d }); Object.keys(vorher).forEach(x => sagt(vorher[x] === k.MAL[x], d + " überschreibt MAL." + x + " aus einer früheren Datei")); vorher = Object.assign({}, k.MAL);
  });
  const M = k.MAL, SPR = ["de", "en"], kaputt = t => /undefined|NaN|null|\[object/.test(t);

  // Rechenwege: jede Sprosse stimmt und baut auf der vorigen auf
  for (const m of REIHEN) for (const n of REIHEN) {
    const l = M.leiter(m, n), name = m + " × " + n; let e = null, bei = 0;
    sagt(l.length && l[l.length - 1].e === m * n && l[l.length - 1].m === m, name + ": Weg endet falsch"); sagt((l[0].art === "summe") === (m > 2 && m < 6), name + ": Von 3 × bis 5 × steht zuerst die ganze Summe da");
    l.forEach((s, i) => {
      const gut = { summe: () => i === 0 && s.m === m, anker: () => s.e === s.m * n && [1, 5, 10].includes(s.m), plus: () => s.a === e && s.b === n && s.a + s.b === s.e && s.m === bei + 1, minus: () => s.m === 9 && s.a === e && s.b === n && s.a - s.b === s.e, zehner: () => m === 10 && s.e === 10 * n }[s.art];
      sagt(gut && gut() && s.n === n, name + ": Sprosse stimmt nicht: " + JSON.stringify(s)); if (s.art !== "summe") { e = s.e; bei = s.m; }
      const zu = M.sprosseHtml(s, false).replace(/<[^>]+>/g, " ").replace(/\s+/g, ""), offen = M.sprosseHtml(s, true).replace(/<[^>]+>/g, " ").replace(/\s+/g, "");
      sagt(!kaputt(zu + offen) && zu.startsWith(s.m + "×" + n + "=") && (s.art === "summe" ? zu === m + "×" + n + "=" + Array(m).fill(n).join("+") : zu.endsWith("=" + s.e) && offen.endsWith("=?")), name + ": Sprosse wird falsch gezeigt: " + zu + " / " + offen);
      SPR.forEach(spr => { k.LERNEN.sprache = spr; sagt(!kaputt(M.sprossenText(s, false) + M.sprossenText(s, true)), name + ": Text zur Sprosse (" + spr + ")"); }); k.LERNEN.sprache = "de";
    });
  }

  // Dampfis Tafel: jede Rechnung, die vorkommen kann. Gezeichnet sind genau so viele Punkte, wie die Zahlen sagen, und die Kreidezeilen führen zum Ergebnis, ohne es zu verraten
  const rechnungen = {}, dazu = (a, b, minus) => { rechnungen[a + (minus ? " − " : " + ") + b] = [a, b, !!minus]; };
  for (const n of REIHEN) { for (let m = 2; m <= 10; m++) { dazu((m - 1) * n, n); const w = M.ARTEN.weniger(m, n), d = M.ARTEN.doppelt(m, n); if (w) dazu(w.a, w.b, true); if (d) dazu(d.a, d.b); } }
  const wege = {}; let tafel = null; M.anTafel = (h, b, y, satz, kreide) => { tafel = { h, y, satz, kreide: kreide.filter(Boolean) }; };
  Object.entries(rechnungen).forEach(([name, [a, b, minus]]) => {
    const z = M.zerlege(a, b, minus), e = minus ? a - b : a + b, ea = a % 10, eb = b % 10; wege[z.art] = 1;
    const gut = { zehner: () => !minus && !eb, sofort: () => !ea && b < 10, bleibt: () => ea && ea + b < 10, voll: () => ea + b === 10 && z.z === e, ueber: () => z.s1 === 10 - ea && z.z === a + z.s1 && z.s1 + z.s2 === b && z.s2 > 0 && z.s2 < 10, beides: () => b > 10 && ea + eb <= 10,
      zehnerweg: () => minus && !eb, auf: () => !ea && z.r === 10 - b && z.z + z.r === e, genau: () => b === ea && z.z === e, einer: () => b < ea && z.r === ea - b, unter: () => z.s1 === ea && z.z === a - ea && z.s1 + z.s2 === b && z.s2 > 0 }[z.art];
    sagt(gut && gut(), "Dampfis Weg zu " + name + " stimmt nicht: " + JSON.stringify(z));
    SPR.forEach(spr => { k.LERNEN.sprache = spr; M.tafel(a, b, minus); sagt(!kaputt(tafel.h + tafel.satz), "Tafel zu " + name + " (" + spr + "): " + tafel.satz); }); k.LERNEN.sprache = "de";
    const zahl = r => (tafel.h.match(r) || []).length, blau = 10 * zahl(/class="t-zehn(?: fort)?"/g) + zahl(/class="t-punkt a/g), orange = minus ? 10 * zahl(/class="t-zehn fort"/g) + zahl(/class="t-punkt a x"/g) : 10 * zahl(/class="t-zehn neu"/g) + zahl(/class="t-punkt b"/g);
    sagt(blau === a && orange === b, "Tafel zu " + name + ": gezeichnet sind " + blau + " und " + orange);
    const rechne = q => q[1] === "+" ? q[0] + q[2] : q[0] - q[2], zeilen = tafel.kreide, offen = zeilen.filter(q => q[3] === undefined);
    sagt(zeilen.length && zeilen.every(q => q[3] === undefined || (q[3] === rechne(q) && q[3] !== e)) && offen.reduce((s, q) => s + rechne(q), 0) === e, "Kreide zu " + name + ": " + zeilen.map(q => q.join(" ")).join(" | "));
  });
  ["zehner", "sofort", "bleibt", "voll", "ueber", "beides", "zehnerweg", "auf", "genau", "einer", "unter"].forEach(w => sagt(wege[w], "Dampfis Weg „" + w + "“ kommt nie vor"));

  // Aufgaben und Auswahl
  const pruefeAufgabe = (t, name) => {
    const w = JSON.stringify(t), r = { eins: () => t.m === 1, dazu: () => t.a + t.b === t.e && t.b === t.n, frei: () => true, irrtum: () => (t.sagt === t.e) === t.loesung && t.sagt > 0 && t.sagt <= 110, tausch: () => t.m !== t.n && t.e <= 60, weniger: () => t.a - t.b === t.e && t.b === t.n,
      doppelt: () => t.a + t.b === t.e && t.a === t.b && t.m % 2 === 0, bild: () => t.wahl.length === 3 && new Set(t.wahl).size === 3 && t.wahl.includes(t.m) && t.wahl.every(x => x >= 1 && x <= 5) }[t.art];
    sagt(r && r() && t.e === t.m * t.n && t.m >= 1 && t.m <= 10 && t.n >= 1 && t.n <= 10 && (t.art === "irrtum" || t.loesung === (t.art === "bild" ? t.m : t.e)), name + " liefert eine unpassende Aufgabe: " + w);
    if (t.art !== "irrtum" && t.art !== "bild") { const o = M.auswahl(t); sagt(o.length === 3 && new Set(o).size === 3 && o.includes(t.e) && o.every(x => Number.isInteger(x) && x > 0 && x <= 100), name + ": Auswahl " + o + " zu " + w); }
  };
  for (const n of REIHEN) for (const stufe of [1, 2]) for (let i = 0; i < 40; i++) { const l = M.stufenAufgaben(n, stufe); sagt(l.map(t => t.m).join() === (stufe === 1 ? "1,2,3,4,5" : "6,7,8,9,10"), "Stufe " + stufe + ": falsche Folge"); l.forEach(t => pruefeAufgabe(t, "Stufe " + stufe)); }
  const kam = {}, runden = (reihen, st, hoch) => { for (let i = 0; i < 150; i++) { const l = M.mischen(reihen, st); l.forEach(t => { kam[t.art] = 1; pruefeAufgabe(t, "Reihe " + reihen); sagt(reihen.includes(t.n) && t.m >= 2 && t.m <= (hoch || 10), "Reihe " + reihen + ": falsche Aufgabe " + t.m + " × " + t.n); });
    sagt(l.length === 5 && new Set(l.map(t => t.m + "x" + t.n)).size === 5 && l[0].art === "frei" && l.filter(t => t.art === "frei").length === 2, "Reihe " + reihen + ": Runde ist nicht gemischt: " + l.map(t => t.art + " " + t.m + "x" + t.n)); } };
  REIHEN.forEach(n => runden([n], { s: {}, k: {} })); runden([2, 5], { s: { 2: [1, 0, 0], 5: [1, 0, 0] }, k: {} }, 5); runden(REIHEN, { s: Object.fromEntries(REIHEN.map(n => [n, [1, 1, 1]])), k: { "3x9": 3, "7x8": 1 } });
  ARTEN.forEach(a => sagt(kam[a], "Aufgaben der Art „" + a + "“ kommen nie vor"));

  // Fortschritt
  delete lager.mal; const F = (ok, was) => sagt(ok, "Fortschritt: " + was);
  F(M.naechste() === 2 && M.bunte().length === 0, "begonnen wird mit der Zweierreihe"); F(M.schaffe(3, 1) && !M.schaffe(3, 1) && M.naechste() === 3 && M.naechsteStufe(3) === 2, "eine angefangene Reihe geht vor"); M.schaffe(3, 2); M.schaffe(3, 3); F(M.geschafft(3) && M.naechste() === 2, "nach einer fertigen Reihe kommt die nächste");
  for (let i = 0; i < 5; i++) M.merke(4, 9, true, true); F(M.kann(4, 9) === 1, "Hinaufsteigen allein macht noch keinen Meister"); M.merke(4, 9, true); M.merke(9, 4, true); F(M.kann(4, 9) === 3 && M.kann(9, 4) === 3, "4 × 9 und 9 × 4 zählen gemeinsam"); for (let i = 0; i < 6; i++) M.merke(4, 9, false); F(M.kann(4, 9) >= 1, "gebackene Kekse werden nie wieder roh");
  REIHEN.forEach(n => [1, 2, 3].forEach(s => M.schaffe(n, s))); F(M.naechste() === 0 && M.bunte().length === 10, "alle Reihen geschafft"); delete lager.mal;

  // Die zehn Reihen
  const schluessel = (a, b, was) => { const x = Object.keys(a).sort().join(), y = Object.keys(b).sort().join(); sagt(x === y, was + ": Deutsch und Englisch haben nicht dieselben Einträge: " + x + " / " + y); };
  schluessel(M.TEXTE.de, M.TEXTE.en, "Texte"); sagt(Object.keys(M.REIHEN).join() === REIHEN.join(), "es gibt nicht genau zehn Reihen"); const orte = {};
  Object.values(M.REIHEN).concat([Object.assign({ itti: true }, M.ITTI)]).forEach(r => {
    const name = r.itti ? "Itti" : "Reihe " + r.n, ton = x => [M.KLAENGE, k.KLANG, k.TOENE].some(o => typeof o[x] === "function");
    [["grund", r.grund()], ["gast", r.gast(false)], ["gast (froh)", r.gast(true)]].concat(r.itti ? [] : [["bild", r.bild()], ["hut", r.hut()]]).forEach(([was, h]) => { const auf = (h.match(/<g[ >]/g) || []).length, zu = (h.match(/<\/g>/g) || []).length; sagt(h.length > 60 && !kaputt(h) && auf === zu && (h.match(/"/g) || []).length % 2 === 0, name + ": Zeichnung „" + was + "“ ist kein sauberes SVG"); });
    sagt(ton(r.gastTon), name + ": Geräusch fehlt: " + r.gastTon); if (r.itti) return;
    sagt(ton(r.kommt) && css.includes(".mal-kommt-" + r.kommt), name + ": Ankunft „" + r.kommt + "“ hat kein Geräusch oder keine Bewegung");
    sagt(r.punkte.length === r.n && r.punkte.every(p => p[0] >= 0 && p[0] <= 120 && p[1] >= 0 && p[1] <= 120) && new Set(r.punkte.map(String)).size === r.n, name + ": braucht genau " + r.n + " Zählpunkte im Bild"); schluessel(r.de, r.en, name);
    SPR.forEach(spr => { const x = r[spr], alle = [x.da, x.eins, x.frage, x.frei, x.haben, ...x.schluss, ...x.noch, ...x.weg, ...x.wer, ...x.hut, x.ort, x.was];
      sagt(!orte[x.ort] && (orte[x.ort] = 1) && x.wer.length === 2 && x.noch.length === 2 && x.weg.length === 2 && x.schluss.length === 3 && x.hut.length === 2 && alle.every((t, i) => typeof t === "string" && t === t.trim() && !/ {2}/.test(t)), name + " (" + spr + "): Text fehlt oder hat Leerzeichen am Rand");
      sagt(/#/.test(x.frei) && !/§/.test(x.frei) && /#/.test(x.haben) && /§/.test(x.haben), name + " (" + spr + "): „frei“ braucht #, „haben“ braucht # und §");
      [x.da, x.eins, x.frage, x.frei, x.haben, x.noch[1], x.weg[1], ...x.schluss].forEach(t => { const s = M.sprich(M.setz(t, 3, r.n)); sagt(s && /[.!?]$/.test(s) && !/[A-ZÄÖÜ]{3}|[#§„“”]/.test(s) && !/[A-ZÄÖÜ]{3,}[^!A-ZÄÖÜ]/.test(t), name + " (" + spr + "): wird falsch vorgelesen: „" + s + "“"); }); });
  });
  SPR.forEach(spr => { k.LERNEN.sprache = spr; const T = M.T(); REIHEN.forEach(z => ["kurz", "reihe", "reiheSag", "geschafft", "hutFuer", "zehnmal", "blechZahl", "weiter", "zehner"].forEach(x => sagt(!kaputt(T[x](z)), "Text " + x + "(" + z + ") (" + spr + ")"))); });
  console.log("Einmaleins: 10 Reihen, 100 Rechenwege, " + Object.keys(rechnungen).length + " Rechnungen an Dampfis Tafel, Aufgaben aller Arten durchgerechnet");
}

// ---------- Im Browser ----------
export async function einmaleinsSpielen({ chromium, BASIS, fehler, pruefe }) {
  const browser = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ["--no-sandbox", "--autoplay-policy=no-user-gesture-required"] });
  // Am Handy werden alle zehn Reihen gespielt, auf den anderen Größen die mit den breitesten Bildern und Zahlen
  await Promise.all([[390, 800, REIHEN], [320, 568, [9, 10]], [844, 390, [6, 10]], [1280, 800, [7, 9]]].map(async ([breite, hoehe, reihen]) => {
    const fenster = await browser.newContext({ viewport: { width: breite, height: hoehe }, hasTouch: breite < 900, serviceWorkers: "block" }), seite = await fenster.newPage(), wo = "spiele/lernen/index.html (" + breite + " px), Einmaleins";
    seite.on("console", m => { if ((m.type() === "error" || m.type() === "warning") && !/Service Worker registration blocked/.test(m.text())) fehler.push(wo + ": Konsole: " + m.text()); });
    seite.on("pageerror", e => fehler.push(wo + ": Fehler im Skript: " + e.message)); seite.on("response", r => { if (r.status() >= 400) fehler.push(wo + ": Antwort " + r.status() + ": " + r.url()); });
    await seite.goto(BASIS + "spiele/lernen/index.html"); await seite.waitForTimeout(400);
    try { await anspielen(seite, wo, pruefe, reihen); } catch (e) { fehler.push(wo + ": Anspielen abgebrochen: " + e.message.split("\n")[0]); }
    await fenster.close();
  }));
  await browser.close();
}

async function anspielen(seite, wo, pruefe, reihen) {
  const sagt = (ok, text) => pruefe(ok, wo + ": " + text), liste = async (fn, arg) => (await seite.evaluate(fn, arg)).forEach(t => sagt(false, t)), alle = reihen.length === 10;
  await seite.evaluate(() => {
    // Zeit raffen, Stimme stumm, aber mitgeschrieben
    const uhr = window.setTimeout; window.setTimeout = (f, ms, ...a) => uhr(f, (ms || 0) / 15, ...a); window._gesagt = []; window.STIMME.sag = t => { window._gesagt.push(t); return Promise.resolve(); };
    window.q = s => document.querySelector(s); window.qa = s => [...document.querySelectorAll(s)]; window.warte = ms => new Promise(ok => uhr(ok, ms));
    window.bis = async (f, was) => { for (let i = 0; i < 900; i++) { const x = f(); if (x) return x; await warte(5); } throw new Error("wartet vergeblich auf: " + was); };
    window.auf = id => !document.getElementById(id).classList.contains("weg"); window.zeilen = () => qa("#malLeiter .sprosse:not(.kommt)").map(z => z.textContent.replace(/\s+/g, ""));
    // Passt alles auf den Schirm? Nichts muss gerollt werden, die Antworten sind ganz zu sehen, jede Gruppe liegt in ihrem Gehege, jeder Satz hat höchstens zwei Zeilen (auf 320 px drei)
    window.passt = (aus, t) => {
      const s = q("#mal"), was = t.art + " " + t.m + " × " + t.n + ": ", b = q("#malBuehne"), x = q("#malText"), stil = getComputedStyle(x), hoch = (x.clientHeight - parseFloat(stil.paddingTop) - parseFloat(stil.paddingBottom)) / parseFloat(stil.lineHeight);
      if (s.scrollHeight > s.clientHeight + 1 || s.scrollWidth > s.clientWidth + 1) aus.push(was + "Spiel ist größer als der Bildschirm (" + s.scrollWidth + "x" + s.scrollHeight + " statt " + s.clientWidth + "x" + s.clientHeight + ")");
      qa("#malOpt .opt, #malExtra .mal-karte").forEach(o => { const r = o.getBoundingClientRect(); if (r.width < 40 || r.left < 0 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1) aus.push(was + "Antwort ist nicht ganz zu sehen"); });
      qa("#malBuehne .mal-pferch").forEach(p => [...p.querySelectorAll(".mal-gruppe")].forEach(g => { const eigen = g.offsetParent === p, l = g.offsetLeft - (eigen ? 0 : p.offsetLeft), o = g.offsetTop - (eigen ? 0 : p.offsetTop); if (g.offsetWidth < 12 || l < -1 || o < -1 || l + g.offsetWidth > p.offsetWidth + 1 || o + g.offsetHeight > p.offsetHeight + 1) aus.push(was + "Gruppe ragt aus dem Gehege oder ist zu klein (" + g.offsetWidth + " px)"); }));
      const zeile = qa("#malLeiter .sprosse").find(z => z.offsetWidth > q("#malLeiter").clientWidth + 1); if (zeile) aus.push(was + "Zeile der Leiter ist zu breit: " + zeile.textContent);
      if (hoch > (innerWidth < 340 ? 3.4 : 2.4)) aus.push(was + "Text hat zu viele Zeilen: " + x.textContent); if (/undefined|NaN|[#§]/.test(b.textContent + q("#malLeiter").textContent + q("#malOpt").textContent)) aus.push(was + "Text ist unvollständig: " + b.textContent);
      const soll = { eins: [0, 1], dazu: [t.m - 1, 1], frei: [t.m, 0], irrtum: [t.m, 0], weniger: [t.m + 1, 0], doppelt: [t.m / 2, t.m / 2], tausch: [0, 0], bild: [0, 0] }[t.art], ist = [qa("#malGehege .mal-gruppe").length, qa("#malNeu .mal-gruppe").length]; if (ist.join() !== soll.join()) aus.push(was + "auf der Bühne stehen " + ist + " Gruppen statt " + soll);
      if (t.art === "bild" && qa("#malExtra .mal-karte").some(p => p.querySelectorAll(".mal-gruppe").length !== +p.getAttribute("data-z"))) aus.push(was + "ein Bild zeigt die falsche Zahl");
    };
    // Spielt eine Runde bis zur Belohnung. wie: „fehler“ (jede zweite Aufgabe zuerst falsch), „hilfe“ (jedes Mal Dampfi fragen), „zaehlen“ (alles antippen). los: beginnt die Runde
    window.spiele = async (los, wie) => {
      const aus = [], M = MAL, sterne = LERNEN.sterne().mal || 0; los(); const n = M.runde.n, stufe = M.runde.stufe, gut = M.aufgaben.map(t => t.art + " " + t.m + "x" + t.n).join();
      for (let nr = 0; nr < 5; nr++) {
        await bis(() => M.frei || q("#malNoch"), "Aufgabe " + (nr + 1) + " von " + gut); if (!M.frei) { q("#malNoch").click(); await bis(() => M.frei, "Aufgabe nach dem Knopf „noch“"); }
        const t = M.a, was = t.art + " " + t.m + " × " + t.n + ": ", wahl = () => qa("#malOpt .opt, #malExtra .mal-karte"), richtig = () => wahl().find(o => o.getAttribute("data-z") === String(t.loesung)), falsch = () => wahl().find(o => o !== richtig() && !o.disabled);
        await new Promise(ok => requestAnimationFrame(() => requestAnimationFrame(ok))); if (t.art !== "weniger") passt(aus, t); if (!richtig()) { aus.push(was + "richtige Antwort fehlt"); break; }
        if (wie === "zaehlen" && q("#malNeu .mal-z")) { qa("#malNeu .mal-z").forEach(z => z.dispatchEvent(new MouseEvent("click", { bubbles: true }))); const z = qa("#malNeu .mal-z text").map(x => +x.textContent), a = t.a || 0; if (z.join() !== Array.from({ length: t.n }, (_, i) => a + i + 1).join() || _gesagt[_gesagt.length - 1] !== String(t.e)) aus.push(was + "Zählen ergibt " + z); }
        if (wie === "hilfe" || (wie === "fehler" && nr % 2 === 0)) {
          if (wie === "hilfe") q("#malHilfe").click(); else { falsch().click(); if (M.nr !== nr) aus.push(was + "falsche Antwort gilt als richtig"); if (t.art !== "irrtum") { if (auf("malTafel")) aus.push(was + "Tafel kommt schon beim ersten Fehler"); falsch().click(); } }
          if (t.art === "eins") { if (!q("#malNeu").classList.contains("zaehl-mit")) aus.push(was + "Hilfe zeigt nicht, was zu zählen ist"); }
          else if (["dazu", "weniger", "doppelt"].includes(t.art) || (t.art === "frei" && t.m === 10)) { if (!auf("malTafel") || !q("#malTafel .t-zehn, #malTafel .t-punkt") || !q("#malTafel .t-kreide p") || !q("#malTafel .t-dampfi svg")) aus.push(was + "Dampfis Tafel fehlt"); const r = q("#malTafel .t-brett").getBoundingClientRect(), k = q("#malTafel .t-kreide").getBoundingClientRect(); if (r.height < 50 || k.top < r.bottom - 1) aus.push(was + "Tafel: Bild und Kreide liegen übereinander"); }
          else if (t.art === "tausch") { if (!q(".mal-blech.leuchtet")) aus.push(was + "Hilfe: Das Blech leuchtet nicht"); }
          else if (t.art === "bild") { if (!q('.mal-karte.tipp[data-z="' + t.m + '"]')) aus.push(was + "Hilfe: Das richtige Bild leuchtet nicht"); }
          else { const ende = "=" + (t.art === "irrtum" ? t.e : "?"), vor = _gesagt.length; await bis(() => { const z = zeilen(); return z.length === M.leiter(t.m, t.n).length && z[z.length - 1].startsWith(t.m + "×") && z[z.length - 1].endsWith(ende); }, was + "Dampfi rechnet nicht zu Ende: " + zeilen()); await bis(() => _gesagt.length > vor && (t.art === "irrtum" ? /\?$/ : /\?$/).test(_gesagt[_gesagt.length - 1]), was + "Frage nach dem Vorrechnen"); if (t.art === "irrtum" && !auf("malSagt")) aus.push(was + "Mampfis Behauptung ist weg, bevor man vergleichen kann"); }
          if (M.nr !== nr || !M.frei) { aus.push(was + "nach der Hilfe geht es nicht weiter"); break; }
        }
        richtig().click(); if (M.nr !== nr + 1) { aus.push(was + "richtige Antwort zählt nicht"); break; } if (auf("malTafel")) aus.push(was + "Tafel bleibt nach der Antwort stehen");
        if (nr < 4) await bis(() => M.a !== t || q("#malNoch"), was + "weiter nach der Antwort");
      }
      await bis(() => auf("belohnung"), "Belohnung nach " + gut); if ((LERNEN.sterne().mal || 0) !== sterne + 1) aus.push("kein Stern nach der Runde");
      if (n && stufe < 3) { const ab = stufe === 1 ? 1 : 5, soll = [ab + "×" + n + "=" + ab * n]; for (let m = ab + 1; m <= stufe * 5; m++) soll.push(m + "×" + n + "=" + (m - 1) * n + "+" + n + "=" + m * n); if (zeilen().join() !== soll.join()) aus.push("Leiter der Reihe " + n + ": " + zeilen()); }
      if (n && !M.sterne(n)[stufe - 1]) aus.push("Reihe " + n + ", Stufe " + stufe + " ist nicht gemerkt"); return aus;
    };
  });
  // Karte: zehn Orte ohne Stern, Mampfi sitzt bei der Zweierreihe, Kunterbunt ist noch zu und sagt, was fehlt
  await seite.click("#kMal");
  await liste(() => { const aus = [], s = q("#einmaleins"); if (!auf("einmaleins") || qa("#emOrte .em-ort").length !== 10 || qa("#emOrte .em-sterne .voll").length) aus.push("Karte ist unvollständig"); if (qa(".em-da").length !== 1 || !q('.em-ort[data-n="2"] .em-da svg')) aus.push("Mampfi sitzt nicht bei der Zweierreihe");
    if (s.scrollWidth > s.clientWidth + 1) aus.push("Karte ist zu breit"); _gesagt = []; q("#emBunt").click(); if (!auf("einmaleins") || _gesagt.join() !== MAL.T().buntNoch) aus.push("Kunterbunt ist ohne Sterne nicht verschlossen"); return aus; });
  // Jede Reihe vom ersten Stern bis zum Hut
  for (const [i, n] of reihen.entries()) {
    await liste(async ([n, i]) => {
      const aus = [], M = MAL, ort = () => q('.em-ort[data-n="' + n + '"]'), weiter = async s => { q("#beNochmal").click(); if (!auf("einmaleins") || ort().querySelectorAll(".voll").length !== s || !ort().querySelector(".neu")) aus.push("Stern " + s + " steht nicht auf der Karte"); await warte(40); };
      try {
        aus.push(...await spiele(() => ort().click(), ["zaehlen", "fehler", "hilfe"][i % 3])); await weiter(1);
        const stufe = async (s, wie) => { ort().click(); if (!auf("emWahl") || qa("#emStufen .em-stufe").length !== 3 || !q('#emStufen [data-s="' + s + '"]').classList.contains("dran")) aus.push("Stufenwahl vor Stufe " + s + " stimmt nicht"); q("#emZu").click(); if (auf("emWahl")) aus.push("Stufenwahl geht nicht zu"); ort().click(); aus.push(...await spiele(() => q('#emStufen [data-s="' + s + '"]').click(), wie)); };
        await stufe(2, ["hilfe", "zaehlen", "fehler"][i % 3]); await weiter(2); await stufe(3, ["fehler", "hilfe", ""][i % 3]);
        if (!M.geschafft(n) || MAMPFI.stand().an.kopf !== "einmaleins" + n || !q('#beMampfi [data-slot="kopf"]').innerHTML) aus.push("kein Hut nach der letzten Stufe"); await weiter(3); if (!ort().classList.contains("gold")) aus.push("fertige Reihe ist nicht golden");
      } catch (e) { aus.push(e.message); }
      return aus.map(t => "Reihe " + n + ": " + t);
    }, [n, i]);
  }
  await liste(async alle => { const aus = []; if (alle && (qa(".em-da").length || !_gesagt.includes(MAL.T().alle) || qa(".em-ort.gold").length !== 10)) aus.push("alle zehn Reihen geschafft, aber die Karte weiß es nicht");
    // jede Art von Aufgabe noch einmal, mit Hilfe und mit Fehlern
    for (const art of ["frei", "irrtum", "tausch", "bild", "weniger", "doppelt"]) for (const wie of ["hilfe", "fehler"]) { try { aus.push(...await spiele(() => { const l = []; for (let n = 1; n <= 10; n++) for (let m = 2; m <= 10; m++) { const t = MAL.aufgabe(art, m, n); if (t) l.push(t); } MAL.runde = { bunt: true, n: 0, stufe: 3 }; MAL.beginne(LERNEN.mische(l).slice(0, 5)); }, wie)); } catch (e) { aus.push(e.message); } }
    try { aus.push(...await spiele(() => { MAL.karte(); q("#emBunt").click(); }, "")); } catch (e) { aus.push("Kunterbunt: " + e.message); } return aus; }, alle);
  // Leiter: Jede Zeile, die vorkommen kann, passt hinein, allein, zu zweit und in der ganzen Leiter; auch mit einer Schrift, die 4 % breiter läuft als die hier
  await liste(() => { const aus = [], l = q("#malLeiter"), M = MAL, zeilen = [], dazu = (s, wo) => zeilen.push([s, wo]); M.start(9, 1); M.takt++; l.style.letterSpacing = ".025em";
    for (let m = 1; m <= 10; m++) for (let n = 1; n <= 10; n++) { M.leiter(m, n).forEach(s => dazu(s, s.art === "zehner" ? 1 : 3)); if (m > 1) dazu(M.schritt(m, n), 6); dazu({ m, n, art: "frei", e: m * n }, 1); [10 * m + n, 110].forEach(x => { if (x <= 110) dazu({ m, n, art: "sagt", sagt: x }, 1); });
      const w = M.ARTEN.weniger(m, n), d = M.ARTEN.doppelt(m, n); if (w) dazu({ m, n, art: "minus", a: w.a, b: w.b, e: w.e }, 2); if (d) dazu({ m, n, art: "plus", a: d.a, b: d.b, e: d.e }, 2); }
    zeilen.forEach(([s, viele]) => { l.innerHTML = ""; for (let i = 1; i < viele; i++) l.appendChild(document.createElement("div")).className = "sprosse"; const z = M.sprosse(s); if (z.offsetWidth > l.clientWidth) aus.push("Leiter: „" + z.textContent.replace(/\s+/g, "") + "“ ist zu breit (" + z.offsetWidth + " statt " + l.clientWidth + ")"); });
    l.style.letterSpacing = ""; return aus.slice(0, 5); });
  // Keksblech: 100 Kekse, einer angetippt, Dampfi rechnet ihn vor; bis 5 × steht zuerst die ganze Summe da
  await liste(async () => { const aus = []; MAL.karte(); q("#emBlech").click(); const roh = qa("#blFeld button").filter(b => !b.querySelector('circle[r="1.4"]')).length, s = q("#malblech"), zahl = +q("#blText").textContent.match(/\d+/)[0];
    if (qa("#blFeld button").length !== 100 || !(zahl > 0 && zahl <= 100) || roh === 100) aus.push("Keksblech: " + qa("#blFeld button").length + " Kekse, gebacken " + zahl); if (s.scrollWidth > s.clientWidth + 1) aus.push("Keksblech ist zu breit");
    for (const [m, n, gruppen] of [[3, 9, 3], [7, 8, 7], [9, 6, 10], [10, 7, 10], [1, 4, 1], [5, 10, 5]]) { q('#blFeld [data-m="' + m + '"][data-n="' + n + '"]').click(); if (qa("#blFeld .an").length !== 1 || qa("#blFeld .dabei").length !== m * n) aus.push("Keksblech: " + m + " × " + n + " leuchtet falsch"); q("#blWahl").click(); await bis(() => q("#malOpt .opt"), "Ende des Vorrechnens von " + m + " × " + n);
      const z = zeilen(), soll = MAL.leiter(m, n).map(x => MAL.sprosseHtml(x).replace(/<[^>]+>/g, "").replace(/\s+/g, "")); if (z.join() !== soll.join() || !z[z.length - 1].endsWith("=" + m * n) || qa("#malGehege .mal-gruppe").length !== gruppen) aus.push("Vorrechnen von " + m + " × " + n + ": " + z); if (m === 3 && z.join() !== "3×9=9+9+9,1×9=9,2×9=9+9=18,3×9=18+9=27") aus.push("Herleitung von 3 × 9: " + z);
      const w = q("#mal"); if (w.scrollHeight > w.clientHeight + 1) aus.push("Vorrechnen ist höher als der Bildschirm"); qa("#malOpt .opt")[1].click(); if (!auf("malblech")) aus.push("vom Vorrechnen geht es nicht zurück aufs Blech"); }
    // mittendrin weg: Nichts läuft weiter
    MAL.zeigen(5, 5); await warte(20); q("#malZurueck").click(); const vor = _gesagt.length; await warte(250); if (!auf("malblech") || _gesagt.length > vor + 1) aus.push("Vorrechnen läuft nach dem Zurückgehen weiter"); q("#blZurueck").click(); if (!auf("einmaleins")) aus.push("vom Blech geht es nicht zurück auf die Karte"); return aus; });
  // Schrank: ein Hut je fertiger Reihe, die anderen verschlossen; Englisch
  await liste(async n => { const aus = []; q("#einmaleins .heim").click(); q("#kSchrank").click(); const offen = qa("#scHuete .sache:not(.zu)"), zu = qa("#scHuete .sache.zu"); if (offen.length !== n || offen.length + zu.length !== 10) aus.push("Schrank: " + offen.length + " von " + n + " Hüten offen"); if (zu[0]) { zu[0].click(); if (!/Einmaleins/.test(q("#scText").textContent)) aus.push("Schrank: verschlossener Hut sagt nicht, wofür es ihn gibt"); }
    offen[0].click(); const an = MAMPFI.stand().an.kopf; qa("#scHuete .sache:not(.zu)")[0].click(); if (!(/^einmaleins/.test(an || "") !== /^einmaleins/.test(MAMPFI.stand().an.kopf || ""))) aus.push("Schrank: Hut lässt sich nicht an- und ausziehen"); q("#schrank .heim").click(); if (!/⭐ \d+/.test(q('.sterne[data-spiel="mal"]').textContent)) aus.push("Sterne fehlen auf der Startseite");
    q('#hub [data-spr="en"]').click(); q("#kMal").click(); if (q("#emTitel").textContent !== MAL.TEXTE.en.titel || q(".em-ort b").textContent !== "× 1") aus.push("Karte bleibt deutsch"); for (const [r, s] of [[8, 1], [6, 2], [10, 3]]) try { _gesagt = []; aus.push(...(await spiele(() => MAL.start(r, s), s === 3 ? "hilfe" : "fehler")).map(t => "Englisch: " + t)); if (_gesagt.some(t => /[äöüß]|\b(und|ist|noch|Reihe|Zehner)\b/.test(t))) aus.push("Englisch: deutscher Satz: " + _gesagt.find(t => /[äöüß]|\b(und|ist|noch|Reihe|Zehner)\b/.test(t))); } catch (e) { aus.push("Englisch: " + e.message); } return aus; }, reihen.length);
}
