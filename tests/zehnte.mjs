// zehnte.mjs — spielt „Der Zehnte“ im Browser an, aufgerufen aus browser.mjs. Eigener Browser, weil das 3D-Bild WebGL 2 braucht und die
// Prüfrechner keine Grafikkarte haben (--enable-unsafe-swiftshader rechnet das Bild im Prozessor).
// Titel, Heldenwahl und Vorgeschichte mit nachgestelltem DualSense bis ins Dorf, 3D-Bild im Dungeon ohne WebGL-Fehler, Laufen, Zielen und
// Schlag mit dem Controller, Menüs, Trennen des Controllers, Fingersteuerung, Endkammer, klassische Ansicht und Weiterspielen nach dem Neuladen
export async function zehnteSpielen({ chromium, BASIS, fehler, pruefe }) {
  const browser = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ["--no-sandbox", "--enable-unsafe-swiftshader", "--autoplay-policy=no-user-gesture-required"] });
  for (const [breite, hoehe] of [[1280, 800], [390, 780]]) {
    const fenster = await browser.newContext({ viewport: { width: breite, height: hoehe }, hasTouch: breite < 500, serviceWorkers: "block" }), seite = await fenster.newPage(), wo = "spiele/dungeon/index.html (" + breite + " px)";
    // „GPU stall“ meldet der Browser ohne Grafikkarte bei jeder WebGL-Seite
    seite.on("console", m => { if ((m.type() === "error" || m.type() === "warning") && !/Service Worker registration blocked|GPU stall due to ReadPixels/.test(m.text())) fehler.push(wo + ": Konsole: " + m.text()); });
    seite.on("pageerror", e => fehler.push(wo + ": Fehler im Skript: " + e.message)); seite.on("requestfailed", r => fehler.push(wo + ": nicht geladen: " + r.url())); seite.on("response", r => { if (r.status() >= 400) fehler.push(wo + ": Antwort " + r.status() + ": " + r.url()); });
    await seite.goto(BASIS + "spiele/dungeon/index.html"); await seite.waitForTimeout(700);
    try { await anspielen(seite, wo, pruefe); } catch (e) { fehler.push(wo + ": Anspielen abgebrochen: " + e.message.split("\n")[0]); }
    await seite.waitForTimeout(300); const zuBreit = await seite.evaluate(() => document.documentElement.scrollWidth - window.innerWidth); pruefe(zuBreit <= 0, wo + ": Seite ist " + zuBreit + " px breiter als der Bildschirm");
    await fenster.close();
  }
  await browser.close();
}

async function anspielen(seite, wo, pruefe) {
  const alt = seite.viewportSize(), finger = alt.width < 500;
  if (finger) { pruefe(await seite.evaluate(() => getComputedStyle(document.getElementById("drehen")).display !== "none"), wo + ": Zehnter, Hinweis zum Drehen fehlt im Hochformat"); await seite.setViewportSize({ width: 780, height: 390 }); await seite.waitForTimeout(200); }
  pruefe(await seite.evaluate(() => G3.ok && !KLASSISCH), wo + ": Zehnter, 3D-Bild startet nicht: " + await seite.evaluate(() => G3.fehler || "")); await seite.evaluate(() => einstSetzen("grafik", "sparsam"));
  await seite.evaluate(() => { const G = window.PAD = { an: true, t: {}, l: [0, 0], r: [0, 0] }, N = ["kreuz", "kreis", "viereck", "dreieck", "l1", "r1", "l2", "r2", "share", "options", "l3", "r3", "hoch", "runter", "links", "rechts", "ps", "touch"];
    navigator.getGamepads = () => G.an ? [{ id: "DualSense Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 0ce6)", connected: true, mapping: "standard", timestamp: performance.now(), axes: [...G.l, ...G.r], buttons: N.map(n => ({ pressed: !!G.t[n], value: G.t[n] ? 1 : 0 })) }] : [];
    // ein Tastendruck, der sicher einen ganzen Durchlauf der Spielschleife lang anliegt (langsame Prüfrechner)
    window.druck = async n => { const bild = () => new Promise(f => requestAnimationFrame(() => requestAnimationFrame(f))); G.t[n] = 1; await bild(); G.t[n] = 0; await bild(); }; window.warteAuf = async (fn, ms) => { for (const t = performance.now(); performance.now() - t < ms;) { if (fn()) return true; await new Promise(f => setTimeout(f, 30)); } return !!fn(); }; });
  const start = await seite.evaluate(async () => { for (let i = 0; i < 4 && zustand.phase === "titel"; i++) await druck("kreuz"); const r = { modus: STEU.modus, meldung: document.getElementById("meldung").textContent, wahl: zustand.phase === "held" }; if (zustand.phase === "held") await druck("kreuz"); r.text = zustand.phase === "text"; for (let i = 0; i < 80 && zustand.phase === "text"; i++) await druck("kreuz"); r.dorf = zustand.phase === "dorf"; return r; });
  pruefe(start.modus === "pad" && /DualSense/.test(start.meldung) && start.wahl && start.text && start.dorf, wo + ": Zehnter, mit dem Controller geht es nicht vom Titel ins Dorf: " + JSON.stringify(start));
  const menue = await seite.evaluate(async () => { const r = []; await druck("options"); r.push(zustand.pause); await druck("runter"); r.push(!!document.querySelector("#schirm .fokus")); await druck("kreis"); r.push(!zustand.pause); await druck("links"); r.push(zustand.invOffen); await druck("kreis"); await druck("rechts"); r.push(!zustand.invOffen && zustand.skillOffen); await druck("kreis"); r.push(!zustand.skillOffen); return r; });
  pruefe(menue.every(Boolean), wo + ": Zehnter, Menüs mit dem Controller: " + JSON.stringify(menue));
  const kampf = await seite.evaluate(async () => { const z = zustand; neuesSpiel(); z.blendeT = 0; const sp = z.spieler, r = {}; z.gegner.length = 1; const g = z.gegner[0]; sp.leben = sp.lebenMax = 200;
    const frei = [[1, 0], [0, 1], [-1, 0], [0, -1]].map(q => [G3.strahl((a, b) => !(z.ebene.feld[b] && z.ebene.feld[b][a]), sp.x / 32, sp.y / 32, Math.atan2(q[1], q[0]), 9), q]).sort((a, b) => b[0] - a[0])[0][1];
    g.x = sp.x + frei[0] * 60; g.y = sp.y + frei[1] * 60; const l0 = g.leben; PAD.r = frei; await warteAuf(() => Math.abs(Math.cos(sp.blick) - frei[0]) < 0.3, 4000); r.zielt = Math.abs(Math.cos(sp.blick) - frei[0]) < 0.3 && Math.abs(Math.sin(sp.blick) - frei[1]) < 0.3; PAD.t.viereck = 1; r.trifft = await warteAuf(() => g.leben < l0 || g.tot, 8000); PAD.t.viereck = 0; PAD.r = [0, 0]; z.gegner = [];
    const x0 = sp.x, y0 = sp.y; PAD.l = frei; r.laeuft = await warteAuf(() => Math.hypot(sp.x - x0, sp.y - y0) > 40, 8000); PAD.l = [0, 0]; await druck("runter"); r.ich = await warteAuf(() => DREI_D, 1500); await new Promise(f => setTimeout(f, 300)); await druck("runter"); r.oben = await warteAuf(() => !DREI_D, 1500);
    r.gl = G3.gl.getError(); PAD.an = false; r.getrennt = await warteAuf(() => z.pause, 3000); return r; });
  pruefe(kampf.zielt && kampf.trifft && kampf.laeuft && kampf.ich && kampf.oben && kampf.gl === 0 && kampf.getrennt, wo + ": Zehnter, Spielen mit dem Controller: " + JSON.stringify(kampf));
  await seite.evaluate(() => { zustand.pause = false; });
  if (finger) {   // Stock links und Angriff rechts gleichzeitig, dann der Beutel
    const hand = await seite.context().newCDPSession(seite), tipp = (type, punkte) => hand.send("Input.dispatchTouchEvent", { type, touchPoints: punkte.map(([x, y, id]) => ({ x, y, id })) });
    await tipp("touchStart", [[120, 290, 1]]); await tipp("touchMove", [[175, 290, 1]]); const knopf = await seite.evaluate(() => { const r = document.getElementById("kAngriff").getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; });
    await tipp("touchStart", [[175, 290, 1], [knopf[0], knopf[1], 2]]); const beide = await seite.evaluate(() => warteAuf(() => STEU.modus === "touch" && STEU.lx > 0.8 && STEU.angriff, 1500)); await tipp("touchEnd", []);
    pruefe(beide && await seite.evaluate(() => warteAuf(() => !STEU.angriff && STEU.lx === 0, 1500)), wo + ": Zehnter, Stock und Angriff mit zwei Fingern gehen nicht zugleich"); await seite.tap("#kBeutel"); pruefe(await seite.evaluate(() => warteAuf(() => zustand.invOffen, 1500)), wo + ": Zehnter, Beutel öffnet nicht"); await seite.evaluate(() => { zustand.invOffen = false; });
  }
  const rest = await seite.evaluate(async () => { const r = {}, bild = () => new Promise(f => setTimeout(f, 250)); zustand.pause = false; betreteKammer(); zustand.blendeT = 0; await bild(); r.kammer = !!bossVon(zustand) && G3.gl.getError() === 0; einstSetzen("grafik", "klassisch"); grafikAnwenden(); await bild(); r.klassisch = KLASSISCH; einstSetzen("grafik", "sparsam"); grafikAnwenden(); await bild(); r.zurueck = !KLASSISCH; insDorf(); r.stand = !!spielstandInfo(0); return r; });
  pruefe(Object.values(rest).every(Boolean), wo + ": Zehnter, Endkammer, klassische Ansicht oder Spielstand: " + JSON.stringify(rest));
  await seite.reload(); await seite.waitForTimeout(600); pruefe(await seite.evaluate(() => { const k = [...document.querySelectorAll("#schirm button")].find(b => /Weiterspielen/.test(b.textContent)); if (!k) return false; k.click(); return true; }) && await seite.evaluate(() => zustand.phase === "dorf"), wo + ": Zehnter, Weiterspielen nach dem Neuladen geht nicht");
  await seite.evaluate(() => localStorage.clear()); await seite.setViewportSize(alt);
}
