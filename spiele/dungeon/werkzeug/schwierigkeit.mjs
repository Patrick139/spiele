// schwierigkeit.mjs — misst, wie schwer das Spiel ist, bevor und nachdem man an js/schwere.js, js/klassen.js oder an einem Gegner etwas aendert.
//
//   node spiele/dungeon/werkzeug/schwierigkeit.mjs [Laeufe=20] [Held: 0 Garrick, 1 Mara, 2 Anselm; sonst alle] [gruendlich] [hiebe] [flucht]
//   (im Hauptverzeichnis; braucht playwright in tests/ wie tests/browser.mjs, eigener Chrome: CHROME=/usr/bin/google-chrome)
//
// spielautomat.js kaempft sich als neuer Held durch den ersten Durchgang: vier Ebenen, auf jeder zum Schluss ihr Einzelgaenger, am Ende der Pfarrer in der Kammer
// (zwei Zeugen, eine offene Kerbe). Er stirbt dabei nie; gezaehlt wird, was er abbekommt.
//   kostet     verlorenes Leben / (Leben und Heiltraenke, die er in der Zeit findet; beim Einzelgaenger und beim Pfarrer dazu ein voller Gurt). 100 % waere der Tod.
//   10 s       die schlimmsten zehn Sekunden, gemessen am Leben ohne Traenke
// Ohne Zusatz legt er an, was der Pfeil als besser zeigt, und war nie beim Schmied. gruendlich: Er nimmt die Beute der Einzelgaenger mit, laesst schmieden und kocht
// Kraeuter. hiebe: nur Hieb und Wurf, keine Faehigkeiten. flucht: stattdessen der Pfarrer auf der Flucht, auf jeder Ebene.
//
// So ist es gewollt: Mit jeder Ebene kostet es etwas mehr, und der Pfarrer kostet ungefaehr so viel wie die vierte. Unter 20 Laeufen schwankt es stark.
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
const HIER = new URL(".", import.meta.url), { chromium } = createRequire(new URL("../../../tests/", HIER))("playwright");
const W = process.argv.slice(2), ZAHLEN = W.filter(q => /^\d+$/.test(q)).map(Number), LAEUFE = ZAHLEN[0] || 20, NUR = ZAHLEN[1], hat = q => W.includes(q);
const O = { gruendlich: hat("gruendlich"), koennen: !hat("hiebe"), flucht: hat("flucht"), zeugen: 2, kerben: 1 };

const browser = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ["--no-sandbox", "--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
const seite = await browser.newPage({ viewport: { width: 960, height: 600 } }), fehler = [];
seite.on("pageerror", e => fehler.push(e.message));
await seite.goto(new URL("../index.html", HIER).href); await seite.waitForTimeout(700);
await seite.addScriptTag({ content: readFileSync(fileURLToPath(new URL("spielautomat.js", HIER)), "utf8") });

// Einmal vorbereiten: nichts zeichnen, kein Ton, und jeden Schlag gegen den Helden mitschreiben. Sein Leben steht waehrend der Messung auf 9000, damit er nicht stirbt.
await seite.evaluate(() => {
  zustand.eingefroren = true; zeichnen = () => {}; window.klangUpdate = null; const echt = playerTreffer;
  playerTreffer = function (sp) { sp.leben = 9000; const traf = echt.apply(null, arguments), weg = 9000 - sp.leben; sp.leben = 9000; if (weg > 0 && weg < 500) MESSEN.schlaege.push([MESSEN.n, weg]); return traf; };      // ueber 500: Es war eine neue Stufe, die heilt voll
  window.MESSEN = {
    n: 0, schlaege: [],
    // Ein Abschnitt: laeuft, bis ende() stimmt oder niemand mehr da ist. gurt = Heiltraenke, die er mitbringt; grenze in Sekunden
    abschnitt(name, o, ende, gurt, grenze) {
      const z = zustand, stand = { n: 0 }, vorher = z.spieler.lebenMax, traenke = z.traenke.length, l = this.schlaege = []; this.n = 0; z.spieler.leben = 9000; let fertig = false;
      for (; this.n < 60 * grenze; this.n++) { if (fertig = ende() || SPIELAUTOMAT.bild(z, stand, o) === "fertig") break; schritt(); z.spieler.leben = 9000; if (this.n % 200 === 0) SPIELAUTOMAT.punkteAusgeben(z, o.koennen); }
      const leben = (vorher + z.spieler.lebenMax) / 2; let weg = 0, arg = 0; l.forEach((q, i) => { weg += q[1]; let s = 0; for (let j = i; j < l.length && l[j][0] - q[0] < 600; j++) s += l[j][1]; arg = Math.max(arg, s); });
      return { name, fertig, kostet: weg / (leben + (z.traenke.length - traenke + gurt) * z.spieler.trank), zehn: arg / leben, sek: this.n / 60, leben, schaden: z.spieler.schadenPlus, geist: z.spieler.geist };
    },
    neuerHeld(h) { HELD = h; localStorage.clear(); zustand.fortschritt = [fortschrittNeu(), fortschrittNeu(), fortschrittNeu()]; Object.assign(zustand, standNeu()); zustand.zauber = { nova: true, gewaehlt: "axt" }; zustand.gestartet = false; neuesSpiel(); },
    aufEbene(nr) { const z = zustand; z.ebenenNr = nr; z.ebene = neueEbene(nr); z.spieler = neuerSpieler(z.ebene.start); z.nebel = neuerNebel(); kampfZuruecksetzenEbene(nr); },
    zeugen(o) { ["tafel", "briefe", "licht", "kraxe", "berta", "acker"].slice(0, o.zeugen).forEach(k => { zustand.aufgaben[k] = "fertig"; }); zustand.kerben = o.kerben; }
  };
});

const lauf = (h, o) => seite.evaluate(([h, o]) => {
  const aus = [], z = zustand, S = SPIELAUTOMAT, M = MESSEN, danach = () => { if (!o.gruendlich) S.anlegenWennBesser(z); S.punkteAusgeben(z, o.koennen); }; M.neuerHeld(h);
  for (let nr = 1; nr <= EBENEN_MAX; nr++) {
    if (z.ebenenNr !== nr) M.aufEbene(nr); z.funde = z.funde.filter(f => f.art !== "ambros"); const u = unholdVon(z);      // sonst liefe er dem Pfarrer nach
    aus.push(M.abschnitt("Ebene " + nr, o, () => false, 0, 700)); danach();
    if (u && !u.tot) {                                         // zum Schluss zum Einzelgaenger: gesund, allein, von seiner Tuer aus
      const t = u.heim.tuerPlaetze[0], sp = z.spieler; z.gegner = [u]; z.funde = []; z.gefahren = []; z.pfeile = []; u.x = u.heimX; u.y = u.heimY; u.zustand = "idle"; u.leben = u.lebenMax; sp.x = (t.ax + 0.5) * 32; sp.y = (t.ay + 0.5) * 32;
      aus.push(M.abschnitt("  " + UNHOLDE[nr].name, Object.assign({ unhold: true }, o), () => u.tot, GURT_PLAETZE, 200)); danach();
    }
    if (o.gruendlich) S.imDorf(z, nr);
  }
  M.zeugen(o); betreteKammer(); aus.push(M.abschnitt("Der Pfarrer", o, () => zustand.ziel, GURT_PLAETZE, 300)); return aus;
}, [h, o]);
const flucht = (h, o) => seite.evaluate(([h, o]) => {
  const aus = [], z = zustand, M = MESSEN;
  for (let nr = 1; nr <= EBENEN_MAX; nr++) {                       // ein Held, wie er um diese Zeit ungefaehr dasteht
    M.neuerHeld(h); const f = fp(); while (f.stufe < Math.min(STUFE_MAX, 1 + 3 * nr)) xpGeben(z, 20); SLOTS.forEach(s => { f.ausruestung[s] = itemNeu(Math.max(1, nr - 1), HELDEN[h].klasseId, s, 1); }); M.zeugen(o); z.verfolgung = true; M.aufEbene(nr); SPIELAUTOMAT.punkteAusgeben(z, o.koennen);
    const a = z.funde.find(q => q.art === "ambros"), sp = z.spieler, frei = [[2, 0], [-2, 0], [0, 2], [0, -2]].find(([x, y]) => begehbar(z.ebene, Math.floor(a.x / 32) + x, Math.floor(a.y / 32) + y)) || [0, 0]; z.gegner = []; z.funde = []; sp.x = a.x + frei[0] * 32; sp.y = a.y + frei[1] * 32;
    verfolgerStart(z, a); const b = bossVon(z); aus.push(M.abschnitt("Auf der Flucht, Ebene " + nr, o, () => z.gegner.indexOf(b) < 0, GURT_PLAETZE, 300));
  }
  z.verfolgung = false; return aus;
}, [h, o]);

const mittel = (l, k) => l.reduce((s, q) => s + q[k], 0) / l.length, proz = v => (Math.round(v * 100) + " %").padStart(7);
for (const h of [0, 1, 2].filter(q => NUR === undefined || q === NUR)) {
  const alle = new Map(); for (let i = 0; i < LAEUFE; i++) for (const q of await (O.flucht ? flucht : lauf)(h, O)) alle.set(q.name, (alle.get(q.name) || []).concat(q));
  console.log("\n" + ["Garrick", "Mara", "Anselm"][h] + (O.gruendlich ? ", gründlich" : "") + (O.koennen ? "" : ", nur Hiebe und Wurf") + ", " + LAEUFE + " Läufe\n" + "".padEnd(30) + " kostet    10 s   Zeit   Leben  Schaden  Geist");
  for (const [name, l] of alle) console.log(name.padEnd(30) + proz(mittel(l, "kostet")) + proz(mittel(l, "zehn")) + (mittel(l, "sek").toFixed(0) + " s").padStart(8) + mittel(l, "leben").toFixed(0).padStart(7) + ("+" + mittel(l, "schaden").toFixed(1)).padStart(9) + mittel(l, "geist").toFixed(1).padStart(7) + (l.every(q => q.fertig) ? "" : "   (" + l.filter(q => !q.fertig).length + "-mal nicht fertig geworden)"));
}
if (fehler.length) console.log("\nFehler im Skript: " + [...new Set(fehler)].slice(0, 5).join("; "));
await browser.close();
