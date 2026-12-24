// asteroids.mjs — Prüfungen für Asteroids, damit pruefe.mjs und browser.mjs nicht länger werden.
//   asteroidsDaten    ohne Browser (aus pruefe.mjs): Kennungen und Preise von Modulen und Werft, Modulwahl (immer eine Waffe und etwas anderes),
//                     Sektoren vollständig, jede Überschrift lässt sich mit der Strichschrift schreiben, Musikmuster gültig
//   asteroidsSpielen  im Browser (aus browser.mjs), eigenes Fenster mit WebGL ohne Grafikkarte: Eingabe (Tasten bzw. Daumen), jede Station aller
//                     fünf Sektoren einmal durchgespielt und gezeichnet (Wellen, Zwischenlevel, Bosse), Modulwahl, Wurmloch, Ende und Sieg, Werft,
//                     Weiterfliegen nach dem Neuladen, alle Geräusche und Stücke, einfache Darstellung mit ?2d
import vm from "node:vm";

export function asteroidsDaten({ lies, melde, dateien }) {
  const wo = "Asteroids", ord = "spiele/asteroids/js/", k = {}; k.window = k; vm.createContext(k);
  ["mathe.js", "schrift.js", "module.js", "sektoren.js"].forEach(d => vm.runInContext(lies(ord + d), k, { filename: d }));
  const A = k.AST, U = A.Ausbau, S = A.Sektoren, quellen = dateien.filter(d => d.startsWith(ord)).map(lies).join("\n");
  // Seite und Ordner passen zusammen: jede Datei in js/ wird geladen
  const seite = lies("spiele/asteroids/index.html"); dateien.filter(d => d.startsWith(ord)).forEach(d => { if (!seite.includes('src="js/' + d.slice(ord.length) + '"')) melde(wo, d + " wird von der Seite nicht geladen"); });
  const einmalig = (liste, was) => { const da = new Set(); liste.forEach(x => { if (!x.id || da.has(x.id)) melde(wo, was + " doppelt oder ohne Kennung: " + x.id); da.add(x.id); if (!x.name) melde(wo, was + " " + x.id + " ohne Namen"); }); };
  einmalig(U.MODULE, "Modul"); einmalig(U.WERFT, "Ausbau"); einmalig(U.SCHIFFE, "Schiff"); einmalig(U.LACKE, "Lack");
  U.MODULE.forEach(m => { for (let n = 1; n <= m.max; n++) if (!/\S/.test(m.text(n)) || /undefined|NaN/.test(m.text(n))) melde(wo, "Modul " + m.id + ", Stufe " + n + ": Text fehlt"); if (m.id !== "paket" && U.symbol(m.id) === U.symbol("gibtesnicht")) melde(wo, "Modul " + m.id + " hat kein Zeichen"); });
  U.WERFT.forEach(p => { if (p.preis.length !== p.max || p.preis.some((x, i) => i && x <= p.preis[i - 1])) melde(wo, "Ausbau " + p.id + ": zu jeder Stufe gehört ein Preis, und sie müssen steigen"); for (let n = 1; n <= p.max; n++) if (/undefined|NaN/.test(p.text(n))) melde(wo, "Ausbau " + p.id + ": Text fehlt"); });
  if (U.SCHIFFE[0].preis !== 0) melde(wo, "Das erste Schiff muss frei sein");
  const voll = l => Object.fromEntries(l.map(x => [x.id, x.max])), zahlen = w => Object.entries(w).filter(e => typeof e[1] === "number" && !(e[1] >= 0)).map(e => e[0]);
  U.SCHIFFE.forEach((s, i) => { const leer = U.werte(i, {}, {}, 1), alles = U.werte(i, voll(U.WERFT), voll(U.MODULE), 1), z = zahlen(leer).concat(zahlen(alles)); if (z.length) melde(wo, s.name + ": keine gültige Zahl für " + z.join(", ")); if (!(alles.schaden > leer.schaden && alles.takt > leer.takt && alles.tempo > leer.tempo && alles.rumpfMax > leer.rumpfMax && alles.schildMax > leer.schildMax && alles.sprungZeit < leer.sprungZeit)) melde(wo, s.name + ": voller Ausbau macht das Schiff nicht besser"); });
  for (let i = 0; i < 4000; i++) { const m = {}; U.MODULE.forEach(x => { if (i % 4 && Math.random() < 0.5) m[x.id] = Math.floor(Math.random() * (x.max + 1)); }); const n = 3 + i % 2, w = U.ziehen(m, n, i % 3 === 0).map(x => x.id); if (w.length !== n || new Set(w).size !== n || !w.some(x => U.WAFFEN.has(x)) || w.every(x => U.WAFFEN.has(x)) || w.some(x => (m[x] || 0) >= U.nachId[x].max)) { melde(wo, "Modulwahl zieht falsche Karten: " + w.join(", ") + " bei " + JSON.stringify(m)); break; } }
  if (U.ziehen(voll(U.MODULE), 3).length) melde(wo, "Modulwahl bietet etwas an, obwohl alles eingebaut ist");
  const GEGNER = ["untertasse", "drohne", "jaeger", "mine", "lanze", "traeger"];
  if (S.SEKTOREN.length !== 5) melde(wo, "Es müssen fünf Sektoren sein");
  S.SEKTOREN.forEach((s, i) => { const o = "Sektor " + (i + 1); if (!s.name || !s.kurz || !s.funk || (i < 4 && !s.danach) || !S.ZWISCHEN[s.zwischen] || !S.BOSSE[s.boss] || !s.himmel) melde(wo, o + ": Angabe fehlt"); if (s.wellen.length !== 3) melde(wo, o + ": braucht drei Wellen"); s.wellen.forEach((w, n) => { if (!(w.masse > 0 && w.dichte > 0) || w.gegner.some(g => !GEGNER.includes(g[0]) || !(g[1] >= 0 && g[1] < 1) || !(g[2] > 0))) melde(wo, o + ", Welle " + (n + 1) + " stimmt nicht"); }); if (s.arten.some(a => !(a[0] >= 0 && a[0] <= 7 && a[1] > 0))) melde(wo, o + ": Gesteinssorte unbekannt"); });
  // Überschriften und Texte im Spielfeld stehen in der Strichschrift; was sie nicht kennt, fehlte einfach
  const texte = S.SEKTOREN.map(s => s.name).concat(Object.values(S.ZWISCHEN).map(z => z.name), Object.values(S.BOSSE), S.STATION, [...quellen.matchAll(/(?:\bsvg|\bE\.text|\bansage)\("([^"]+)"/g)].map(x => x[1])); texte.forEach(t => { if (!A.Schrift.kann(t)) melde(wo, "Die Strichschrift kann „" + t + "“ nicht schreiben"); });
  // Musikmuster: 16 Stellen (oder ein Teiler davon), nur bekannte Zeichen
  let muster = 0; for (const m of lies(ord + "musik.js").matchAll(/\b(?:bass|kick|snare|hat|klirr|riff|tom): \[([^\]]+)\]/g)) for (const x of m[1].matchAll(/"([^"]*)"/g)) { muster++; if (16 % x[1].length || /[^.0-9a-f]/.test(x[1])) melde(wo, "Musikmuster „" + x[1] + "“ ist nicht 16 Stellen lang oder enthält ein unbekanntes Zeichen"); }
  if (!muster) melde(wo, "keine Musikmuster gefunden");
  console.log("Asteroids: " + U.MODULE.length + " Module, " + U.WERFT.length + " Ausbauten, " + U.SCHIFFE.length + " Schiffe, " + S.SEKTOREN.length + " Sektoren, " + texte.length + " Überschriften, " + muster + " Musikmuster");
}

export async function asteroidsSpielen({ chromium, BASIS, fehler, pruefe }) {
  const browser = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ["--no-sandbox", "--autoplay-policy=no-user-gesture-required", "--enable-unsafe-swiftshader"] });
  for (const [breite, hoehe] of [[1280, 800], [390, 780]]) {
    const fenster = await browser.newContext({ viewport: { width: breite, height: hoehe }, hasTouch: breite < 500, serviceWorkers: "block" }), seite = await fenster.newPage(), wo = "spiele/asteroids/index.html (" + breite + " px)";
    // „GPU stall“ meldet Chrome ohne Grafikkarte beim Zusammensetzen des Bildes
    seite.on("console", m => { if ((m.type() === "error" || m.type() === "warning") && !/Service Worker registration blocked|GPU stall due to ReadPixels/.test(m.text())) fehler.push(wo + ": Konsole: " + m.text()); });
    seite.on("pageerror", e => fehler.push(wo + ": Fehler im Skript: " + e.message)); seite.on("requestfailed", r => fehler.push(wo + ": nicht geladen: " + r.url())); seite.on("response", r => { if (r.status() >= 400) fehler.push(wo + ": Antwort " + r.status() + ": " + r.url()); });
    await seite.goto(BASIS + "spiele/asteroids/index.html");
    try { await anspielen(seite, wo, BASIS, pruefe); } catch (e) { fehler.push(wo + ": Anspielen abgebrochen: " + e.message.split("\n")[0]); }
    const zuBreit = await seite.evaluate(() => document.documentElement.scrollWidth - window.innerWidth); pruefe(zuBreit <= 0, wo + ": Seite ist " + zuBreit + " px breiter als der Bildschirm");
    await fenster.close();
  }
  await browser.close();
}

async function anspielen(seite, wo, BASIS, pruefe) {
  const handy = wo.includes("(390 px)"), bereit = () => seite.waitForFunction(() => window.ASTEROIDS && window.ASTEROIDS.bereit, null, { timeout: 90000 });
  const helfer = () => seite.evaluate(() => {
    const R = window.ASTEROIDS, V = R.V; R.einst.guete = "0"; window.STARK = { zwilling: 3, wucht: 4, takt: 4, ziel: 2, brand: 3, blitz: 3, rakete: 4, klinge: 3, hagel: 3 };
    window.PILOT = () => { const s = V.s; window.PW = (window.PW || 0) + 0.02;      // hält Abstand zum nächsten Ziel und umkreist es; gezielt und geschossen wird von selbst
      let z = null, d = 1e9; V.jedesZiel(o => { const e = Math.hypot(o.x - s.x, o.y - s.y); if (e < d) { d = e; z = o; } }); const k = V.boss ? 330 : 240, w = z ? Math.atan2(z.y - s.y, z.x - s.x) + (d < k ? 1.9 : 0.5) : window.PW; return { fx: Math.cos(w), fy: Math.sin(w), auto: true, feuer: false, zielAn: false, nova: s.nova >= 1, sprung: false }; };
  });
  await bereit(); await helfer();
  pruefe(await seite.evaluate(() => window.AST.Grafik.art === "3d"), wo + ": Asteroids, 3D-Grafik startet nicht (WebGL2)");
  pruefe(await seite.evaluate(() => !!document.querySelector(".titel [data-a='neu']") && !document.querySelector("[data-a='weiter']")), wo + ": Asteroids, Titel unvollständig");
  // Eingabe: Losfliegen, Funkspruch, fliegen
  await seite.click(".titel [data-a='neu']"); await seite.click(".funk [data-a='weiter']");
  await seite.waitForFunction(() => window.ASTEROIDS.zustand === "flug", null, { timeout: 5000 });
  await seite.evaluate(() => { const V = window.ASTEROIDS.V; V.unverwundbar = true; V.station.schritt = () => {}; V.brocken.length = 0; });
  if (handy) await seite.evaluate(() => { const f = document.getElementById("feld"), e = (t, x, y) => f.dispatchEvent(new PointerEvent(t, { pointerId: 5, pointerType: "touch", clientX: x, clientY: y, bubbles: true, cancelable: true })); e("pointerdown", 80, 600); e("pointermove", 80, 580); e("pointermove", 80, 530); });
  else await seite.keyboard.down("KeyW");
  const flog = await seite.waitForFunction(() => window.ASTEROIDS.V.s.vy > 60, null, { timeout: 15000 }).then(() => true, () => false);
  pruefe(flog, wo + ": Asteroids, " + (handy ? "der Daumen" : "die Taste W") + " fliegt das Schiff nicht");
  if (!handy) { await seite.keyboard.up("KeyW"); await seite.keyboard.press("KeyP"); } else await seite.evaluate(() => document.getElementById("bPause").click());
  pruefe(await seite.evaluate(() => window.ASTEROIDS.pause && !!document.querySelector("[data-a='weiter']")), wo + ": Asteroids, Pause geht nicht");
  await seite.click("[data-a='weiter']"); await seite.evaluate(() => { window.ASTEROIDS.laeuft = false; });
  // Jede Station: läuft bis zum Ende, zwischendurch werden Bilder gezeichnet
  for (let sektor = 0; sektor < 5; sektor++) {
    const schlecht = await seite.evaluate(sektor => {
      const R = window.ASTEROIDS, V = R.V, aus = [];
      for (let stufe = 0; stufe < 5; stufe++) {
        R.neu(sektor, stufe); Object.assign(R.lauf.module, window.STARK); V.werteNeu(0); V.unverwundbar = true; const name = window.AST.Stationen.titel(sektor, stufe);
        R.spulen(5, window.PILOT, () => R.zustand !== "flug"); R.zeichnen(1 / 60); R.spulen(9, window.PILOT, () => R.zustand !== "flug"); R.zeichnen(1 / 60);
        if (!R.spulen(400, window.PILOT, () => R.zustand !== "flug")) aus.push(name + " endet nicht (" + V.brocken.length + " Brocken, " + V.gegner.map(g => g.art) + (V.boss ? ", Boss " + V.boss.anteil().toFixed(2) : "") + ")");
        else if (R.zustand !== "ausklang") aus.push(name + " endet als " + R.zustand);
        else {                                               // Ausklang: Was beim Ende noch herumliegt, muss beim Schiff ankommen, egal wie weit es weg ist (danach räumt die nächste Station auf)
          R.spulen(1.9, window.PILOT); const rest = V.dinge.filter(d => d.t > 1.85).length; if (rest) aus.push(name + ": " + rest + " Kristalle oder Fundstücke kommen im Ausklang nicht an");
          // Hinter der Kartenwahl fliegt das Schiff weiter, aber es kommt nichts mehr nach: Sonst wüchsen Punkte und Kristalle, solange man wartet
          R.spulen(1, null, () => R.zustand === "ruhe"); const alt = V.brockenVonAussen; let neue = 0; V.brockenVonAussen = (...a) => { neue++; return alt(...a); }; R.spulen(20, null); V.brockenVonAussen = alt; if (neue) aus.push(name + ": hinter der Kartenwahl kommen " + neue + " Brocken nach");
        }
        if (![V.s.x, V.s.y, V.punkte, V.kristalle].every(Number.isFinite)) aus.push(name + ": ungültige Zahl"); if (V.kristalle < 1) aus.push(name + ": keine Kristalle");
      }
      return aus;
    }, sektor);
    pruefe(schlecht.length === 0, wo + ": Asteroids, Sektor " + (sektor + 1) + ": " + schlecht.join("; "));
  }
  // Letzter Boss: Sieg, danach geht es in der nächsten Runde weiter
  pruefe(await seite.evaluate(() => { const R = window.ASTEROIDS; R.spulen(5, null, () => R.zustand === "ruhe"); const da = !!document.querySelector("[data-a='runde']") && R.werft.siege >= 1; if (da) document.querySelector("[data-a='runde']").click(); return da && R.lauf.runde === 1 && R.lauf.sektor === 0; }), wo + ": Asteroids, nach dem letzten Boss kommt kein Sieg oder keine neue Runde");
  // Modulwahl nach einer Welle, dann die nächste Station
  await seite.evaluate(() => { const R = window.ASTEROIDS; R.neu(0, 0); R.V.werteNeu(0); Object.assign(R.lauf.module, { wucht: 4, takt: 4 }); R.V.werteNeu(0); R.V.unverwundbar = true; R.spulen(400, window.PILOT, () => R.zustand === "ruhe"); R.takt(0.3, {}); });
  pruefe(await seite.evaluate(() => document.querySelectorAll("#schirm .karte").length === 3), wo + ": Asteroids, nach der Welle fehlen die drei Karten");
  const karte = await seite.evaluate(() => { const b = document.querySelector("#schirm .karte"); b.click(); return b.dataset.w; }); await seite.waitForTimeout(450);
  pruefe(await seite.evaluate(k => { const R = window.ASTEROIDS; return R.zustand === "flug" && R.lauf.stufe === 1 && R.lauf.module[k] >= 1 && JSON.parse(localStorage.getItem("asteroids_lauf")).stufe === 1; }, karte), wo + ": Asteroids, gewähltes Modul (" + karte + ") wird nicht eingebaut oder die nächste Welle beginnt nicht");
  // Wurmloch in den nächsten Sektor
  pruefe(await seite.evaluate(() => { const R = window.ASTEROIDS; R.schritt("wurmloch"); R.spulen(8, null, () => R.zustand !== "wurmloch"); R.zeichnen(1 / 60); return R.spulen(60, null, () => R.zustand !== "wurmloch") && R.lauf.sektor === 1 && /Im Eis/i.test(document.querySelector(".funk svg").getAttribute("aria-label")); }), wo + ": Asteroids, das Wurmloch führt nicht in den nächsten Sektor");
  // Absturz: Kristalle bleiben, der Flug ist vorbei
  pruefe(await seite.evaluate(() => { const R = window.ASTEROIDS, V = R.V; R.neu(0, 1); V.kristalle = 60; const vorher = R.werft.kristalle; V.unverwundbar = false; for (let i = 0; i < 40 && !V.s.tot; i++) { V.s.unver = 0; V.schiffTreffer(1, V.s.x + 9, V.s.y, "die Prüfung"); } return V.s.tot && R.spulen(8, null, () => R.zustand === "ruhe") && R.werft.kristalle === vorher + 60 && !localStorage.getItem("asteroids_lauf") && /die Prüfung/.test(document.getElementById("schirm").textContent); }), wo + ": Asteroids, nach dem Absturz fehlen Kristalle oder die Abrechnung");
  // Werft: Ausbau und Schiff kaufen, Preis abgezogen, gespeichert
  pruefe(await seite.evaluate(() => {
    const R = window.ASTEROIDS, k = (a, w) => document.querySelector("#schirm [data-a='" + a + "'][data-w='" + w + "']"); R.titel(); R.werft.kristalle = 1000; R.werft.ausbau = {}; document.querySelector("[data-a='werft']").click(); k("kauf", "kanone").click(); k("kauf", "kanone").click(); R.zeichnen(1 / 60); k("reiter", "schiffe").click(); k("schiff", "1").click(); k("reiter", "lack").click(); k("lack", "3").click(); k("reiter", "ausbau").click();
    const g = JSON.parse(localStorage.getItem("asteroids_werft")); return g.ausbau.kanone === 2 && g.kristalle === 1000 - 60 - 150 - 450 && g.schiff === 1 && g.lack === 3;
  }), wo + ": Asteroids, Kaufen in der Werft stimmt nicht");
  // Weiterfliegen nach dem Neuladen
  await seite.evaluate(() => { const R = window.ASTEROIDS; R.neu(2, 1); R.lauf.module = { zwilling: 2, blitz: 1 }; R.V.werteNeu(0); R.V.kristalle = 77; R.V.punkte = 4321; R.V.s.rumpf = 2; R.schritt("station"); });
  await seite.reload(); await bereit(); await helfer(); await seite.click("[data-a='weiter']");
  pruefe(await seite.evaluate(() => { const R = window.ASTEROIDS; return R.zustand === "flug" && R.lauf.sektor === 2 && R.lauf.stufe === 1 && R.V.kristalle === 77 && R.V.punkte === 4321 && R.V.s.rumpf === 2 && R.V.s.w.salve === 3 && R.lauf.bauart === 1; }), wo + ": Asteroids, Weiterfliegen nach dem Neuladen stimmt nicht");
  // Alle Geräusche und Stücke einmal rechnen (ohne Lautsprecher)
  const stumm = await seite.evaluate(async () => {
    const T = window.AST.Ton, M = window.AST.Musik, k = new OfflineAudioContext(2, 44100 * 3, 44100), aus = []; window.ASTEROIDS.laeuft = false; T.bauen(k); T.pruefen = true; T.laut(0.8, 0.6); M.vonHand = true; M.bereit(k);
    for (const n of T.namen()) try { T.klang(n, {}); } catch (e) { aus.push(n + ": " + e.message); }
    for (const [n, nr] of [["titel"], ["funk"], ["werft"], ["ende"], ["wurmloch"], ["z0"], ["z1"], ["z2"], ["z3"], ["z4"]].concat([0, 1, 2, 3, 4].flatMap(i => [["welle", i], ["boss", i]]))) try { for (let i = 0; i < 3; i++) M.taktVorab(n, nr, 0.9, 0.1 + i * 0.5, i); } catch (e) { aus.push("Stück " + n + (nr === undefined ? "" : nr) + ": " + e.message); }
    const b = (await k.startRendering()).getChannelData(0); let m = 0; for (let i = 0; i < b.length; i++) m = Math.max(m, Math.abs(b[i])); if (!(m > 0.05 && m <= 1.5)) aus.push("Pegel " + m); return aus;
  });
  pruefe(stumm.length === 0, wo + ": Asteroids, Ton: " + stumm.join("; "));
  // Einfache Darstellung für Geräte ohne WebGL2
  await seite.goto(BASIS + "spiele/asteroids/index.html?2d"); await bereit(); await helfer();
  pruefe(await seite.evaluate(() => { const R = window.ASTEROIDS; R.laeuft = false; for (const [s, t] of [[0, 1], [1, 4], [2, 2], [3, 4], [4, 4]]) { R.neu(s, t); R.V.unverwundbar = true; R.spulen(7, window.PILOT); R.zeichnen(1 / 60); } R.schritt("dock"); R.zeichnen(1 / 60); return window.AST.Grafik.art === "2d"; }), wo + ": Asteroids, einfache Darstellung mit ?2d geht nicht");
  await seite.evaluate(() => localStorage.clear());
}
