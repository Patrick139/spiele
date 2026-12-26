// sternkarte.mjs — prüft Mampfis Sternenkarte (spiele/lernen/buecher/karte.js) im Browser, aufgerufen aus browser.mjs. Eigener Browser, weil das 3D-Bild
// WebGL 2 braucht und die Prüfrechner keine Grafikkarte haben (--enable-unsafe-swiftshader rechnet das Bild im Prozessor). Ohne WebGL2 läuft die Karte in browser.mjs.
// Vom Regal auf die Karte, jeden Himmelskörper aussuchen (ist er im Bild, frei und richtig beschriftet?), Schwerkraft und Schwerkraft-Egalisator, Flüge bis ins Buch (bleibt die
// Rakete im Bild?), hinaus bis zur Milchstraße und wieder heim, aus dem Buch auf die Karte und zurück (Knopf und Zurück-Geste), Zoom, Antippen und Drehen, drei Sprachen, sechs Bildschirmgrößen.
export async function sternkarteSpielen({ chromium, BASIS, fehler, pruefe }) {
  const browser = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ["--no-sandbox", "--enable-unsafe-swiftshader", "--autoplay-policy=no-user-gesture-required"] });
  for (const [breite, hoehe] of [[390, 800], [1280, 800]]) {
    const fenster = await browser.newContext({ viewport: { width: breite, height: hoehe }, hasTouch: breite < 500, serviceWorkers: "block" }), seite = await fenster.newPage(), wo = "spiele/lernen/index.html (" + breite + " px), Sternenkarte";
    // „GPU stall“ meldet der Browser ohne Grafikkarte bei jeder WebGL-Seite
    seite.on("console", m => { if ((m.type() === "error" || m.type() === "warning") && !/Service Worker registration blocked|GPU stall due to ReadPixels/.test(m.text())) fehler.push(wo + ": Konsole: " + m.text()); });
    seite.on("pageerror", e => fehler.push(wo + ": Fehler im Skript: " + e.message)); seite.on("response", r => { if (r.status() >= 400) fehler.push(wo + ": Antwort " + r.status() + ": " + r.url()); });
    await seite.goto(BASIS + "spiele/lernen/index.html"); await seite.waitForTimeout(500);
    try { await anspielen(seite, wo, pruefe, breite < 500); } catch (e) { fehler.push(wo + ": Anspielen abgebrochen: " + e.message.split("\n")[0]); }
    await fenster.close();
  }
  await browser.close();
}

async function anspielen(seite, wo, pruefe, handy) {
  const sagt = (ok, text) => pruefe(ok, wo + ": " + text), liste = async (fn, arg) => (await seite.evaluate(fn, arg)).forEach(t => sagt(false, t));
  await seite.evaluate(() => document.fonts.ready);
  // Die Uhr der Karte läuft nur auf Befehl: vor(Sekunden). Gesprochen wird nichts, aber mitgeschrieben
  await seite.evaluate(() => {
    window.requestAnimationFrame = () => 0; window._gesagt = []; window.STIMME.sag = (t, spr, wort) => { window._gesagt.push(spr + ":" + t); if (wort) wort(0); return Promise.resolve(); };
    // Gezeichnet wird nur, wo eine Farbe geprüft wird (farbe): Ohne Grafikkarte dauert jedes Bild lang
    const male = KARTE3D.bild; KARTE3D.bild = () => {}; window.vor = (sek, dt = 0.05) => { for (let t = 0; t < sek && KARTE.S.offen; t += dt) KARTE.schritt(dt); };
    // Farbe des Bilds an einer Stelle (gleich nach dem Zeichnen gelesen, danach ist die Leinwand leer): [rot, grün, blau, deckend]
    window.farbe = (x, y) => { const c = document.getElementById("kaBild"), gl = c.getContext("webgl2"), d = c.width / c.clientWidth, p = new Uint8Array(4); KARTE3D.bild = male; KARTE.schritt(0); KARTE3D.bild = () => {}; gl.readPixels(Math.round(x * d), Math.round(c.height - y * d), 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, p); return [...p]; };
    window.kugel = a => { const S = KARTE.S, q = KARTE3D.punkt(S.wo[a].p); return { x: q[0], y: q[1], r: q[2] > 0 ? S.wo[a].r * 1.32 * Math.min(S.frei.b, S.frei.h * 1.15) / q[2] : 0 }; };
  });
  await seite.click("#kBuecher"); await seite.click("#rgKarte");
  sagt(await seite.evaluate(() => KARTE.S.offen && !KARTE.S.flach && !document.getElementById("sternkarte").classList.contains("weg")), "öffnet sich vom Regal aus nicht oder nur flach");
  if (!await seite.evaluate(() => KARTE.S.offen && !KARTE.S.flach)) return;
  await seite.evaluate(() => vor(4.5));
  // Übersicht: Sonne in der Mitte, Merkur bis Mars im Bild, die Rakete steht auf der Erde
  await liste(() => { const aus = [], S = KARTE.S, so = kugel("sonne"), f = farbe(so.x, so.y); if (!(f[0] > 200 && f[1] > 130 && f[2] < 160)) aus.push("Übersicht: Die Sonne leuchtet nicht (" + f + ")");
    ["merkur", "venus", "erde", "mars"].forEach(a => { const k = kugel(a); if (k.x < 5 || k.x > S.w - 5 || k.y < S.frei.y || k.y > S.frei.y + S.frei.h || farbe(k.x, k.y)[3] < 250) aus.push("Übersicht: " + a + " ist nicht zu sehen"); });
    const r = document.getElementById("kaRakete"), e = kugel("erde"), q = r.style.transform.match(/translate\(([-\d.]+)px, ([-\d.]+)px\)/); if (r.style.visibility !== "visible" || Math.abs(q[1] - e.x) > 6 || Math.abs(q[2] - (e.y - e.r)) > 6) aus.push("Übersicht: Die Rakete steht nicht auf der Erde");
    return aus; });
  // jeden Himmelskörper vom Pult aus: Karte, Name und Satz, Kugel frei im Bild, Gewicht und Gestalt
  for (const art of await seite.evaluate(() => KARTE.ALLE)) {
    await seite.click('#kaPult [data-art="' + art + '"]');
    await liste(art => {
      vor(3.6); const aus = [], S = KARTE.S, k = kugel(art), f = farbe(k.x, k.y), v = S.soll, karte = document.getElementById("kaKarte"), name = KARTE.NAME[art][0].replace(/-/g, "");
      if (S.an !== art || karte.classList.contains("weg") || karte.querySelector("h2").textContent !== name) aus.push(art + ": Karte fehlt oder nennt einen anderen Namen");
      if (window._gesagt.pop() !== "de:" + name + ". " + KARTE.SATZ[art][0].replace(/-/g, "").replace(/=/g, "-")) aus.push(art + ": wird nicht vorgelesen");
      if (Math.abs(k.x - v.x - v.b / 2) > 4 || Math.abs(k.y - v.y - v.h / 2) > 4 || k.r * 2 > Math.min(v.b, v.h) || k.r < 40) aus.push(art + ": steht nicht frei in der Mitte (" + [k.x, k.y, k.r].map(Math.round) + ", frei " + [v.x, v.y, v.b, v.h].map(Math.round) + ")");
      if (f[3] < 250 || f[0] + f[1] + f[2] < 110) aus.push(art + ": Kugel fehlt im Bild (" + f + ")");
      const g = FIGUREN.SCHWERE[art], kilo = +document.querySelector("#kaGeraet text").textContent, z = document.getElementById("kaHupf").getAttribute("transform").match(/scale\(([\d.]+) ([\d.]+)\)/).slice(1).map(Number), soll = FIGUREN.verformt(g);
      if (kilo !== Math.round(20 * g)) aus.push(art + ": Waage zeigt " + kilo); if (Math.abs(z[0] / soll[0] - 1) > 0.08 || Math.abs(z[1] / soll[1] - 1) > 0.1) aus.push(art + ": Mampfi ist " + z + " statt " + soll);
      document.getElementById("kaWaage").click(); vor(1.5); const an = document.getElementById("kaHupf").getAttribute("transform").match(/scale\(([\d.]+) /)[1]; if (+document.querySelector("#kaGeraet text").textContent !== 20 || Math.abs(an - 1) > 0.08) aus.push(art + ": Der Schwerkraft-Egalisator wirkt nicht");
      return aus;
    }, art);
  }
  // Flüge: Die Rakete bleibt im Bild und landet im richtigen Buch; danach steht sie dort
  for (const [art, buch, nr] of [["neptun", "neptun", 1], ["mars", "mars", 1], ["mond", "mond", 1], ["erde", "rakete", 1], ["jupiter", "jupiter", 1], ["saturn", "saturn", 1], ["uranus", "uranus", 1], ["pluto", "pluto", 1]].slice(0, handy ? 8 : 2)) {
    await seite.click('#kaPult [data-art="' + art + '"]'); if (await seite.evaluate(art => KARTE.S.an !== art, art)) await seite.click('#kaPult [data-art="' + art + '"]'); await seite.evaluate(() => vor(3));
    await seite.click(await seite.$("#kaKarte .ka-los") ? "#kaKarte .ka-los" : "#kaKarte .ka-buch");      // gibt es dort mehrere Bücher, fliegt die Rakete zum angetippten
    await liste(art => { const aus = [], S = KARTE.S, e = document.getElementById("kaRakete"); let n = 0, schlecht = 0; while (S.flug && !S.flug.ende && n++ < 400) { KARTE.schritt(0.05); if (S.flug.stufe !== "flug") continue; const r = e.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2; if (e.style.visibility !== "visible" || x < 20 || x > S.w - 20 || y < 0 || y > S.h) schlecht++; }
      if (n < 40 || n >= 400) aus.push("Flug nach " + art + ": dauert " + n + " Bilder"); if (schlecht) aus.push("Flug nach " + art + ": Rakete ist " + schlecht + "-mal nicht im Bild"); return aus; }, art);
    await seite.waitForFunction(() => document.body.classList.contains("im-buch"), null, { timeout: 5000, polling: 50 }).catch(() => {});
    const da = await seite.evaluate(() => { const B = window.BUCH, aus = [document.body.classList.contains("im-buch"), B.b && B.b.id, B.nr, KARTE.S.ort]; B.halt(); B.regal(); return aus; });
    sagt(da.join() === [true, buch, nr, art].join(), "Flug nach " + art + " endet bei " + da); await seite.click("#rgKarte"); await seite.evaluate(() => vor(2.5));
  }
  // Antippen im Bild, Ziehen, weit hinaus und mit dem Rad wieder hinein
  const mars = await seite.evaluate(() => {      // an manchen Tagen steht der Mars gerade hinter einem Knopf oder vor der Sonne: dann die Karte zuerst ein Stück drehen
    const S = KARTE.S, frei = k => { const e = document.elementFromPoint(k.x, k.y), so = kugel("sonne"); return e && !e.closest("button, .ka-zoom, #kaPult") && k.y > S.frei.y && Math.hypot(k.x - so.x, k.y - so.y) > so.r + k.r + 12; };
    let k = kugel("mars"); for (let i = 0; i < 24 && !frei(k); i++) { KARTE.kam.w += 0.26; vor(0.05); k = kugel("mars"); } return k; }); await seite.mouse.click(mars.x, mars.y); sagt(await seite.evaluate(() => KARTE.S.an) === "mars", "Antippen im Bild sucht den Mars nicht aus");
  await seite.evaluate(() => { vor(2); KARTE.zurueck(); vor(2.5); }); const w0 = await seite.evaluate(() => KARTE.kam.w), m = await seite.evaluate(() => [KARTE.S.w / 2, KARTE.S.frei.y + KARTE.S.frei.h * 0.7]);
  await seite.mouse.move(m[0] - 60, m[1]); await seite.mouse.down(); await seite.mouse.move(m[0] + 60, m[1], { steps: 6 }); await seite.mouse.up(); sagt(await seite.evaluate(w0 => KARTE.S.an === null && Math.abs(KARTE.kam.w - w0) > 0.4, w0), "Ziehen dreht die Karte nicht");
  await liste(() => { const aus = []; for (let i = 0; i < 12 && KARTE.kam.D < 139.9; i++) { document.getElementById("kaWeit").click(); vor(0.8); } vor(1); if (Math.abs(KARTE.kam.D - 140) > 1 || KARTE.S.gal) aus.push("Der Knopf − führt nicht bis zum Rand des Sonnensystems (" + KARTE.kam.D.toFixed(1) + ")");
    let namen; const schau = () => { const da = [...document.querySelectorAll(".ka-name.da")].map(e => [e.textContent, e.getBoundingClientRect()]); namen = da.map(x => x[0]);
      da.forEach(([a, r], i) => da.slice(i + 1).forEach(([b, q]) => { if (r.left + 3 < q.right && q.left + 3 < r.right && r.top + 3 < q.bottom && q.top + 6 < r.bottom) aus.push("Namen liegen übereinander: " + a + ", " + b); })); return namen.includes("Neptun") && namen.includes("Pluto"); };
    // an manchen Tagen stehen draußen alle so eng beisammen, dass ein Name keinen Platz hat: dann ein Stück drehen
    let ok = schau(); for (let i = 0; i < 12 && !ok; i++) { KARTE.kam.w += 0.5; vor(0.1); ok = schau(); } if (!ok) aus.push("ganz draußen fehlen die Namen von Neptun und Pluto: " + namen); return aus; });
  // noch einmal hinaus: durch die Sterne bis zur Milchstraße. Unsere Sonne bleibt dabei im Bild, am Ziel steht ihr Schild daneben; der Knopf führt wieder heim. Mit dem Rad geht es genauso
  await liste(() => { const aus = [], S = KARTE.S, heim = [...document.querySelectorAll(".ka-name")].pop(), sonne = () => KARTE3D.punkt([0, 0, 0]); document.getElementById("kaWeit").click(); if (!S.gal) aus.push("Noch einmal − führt nicht zur Milchstraße"); let weg = 0;
    for (let i = 0; i < 130 && S.reise; i++) { KARTE.schritt(0.05); const q = sonne(); if (q[2] <= 0 || q[0] < 0 || q[0] > S.w || q[1] < 0 || q[1] > S.h) weg++; } if (S.reise || weg) aus.push("Auf dem Weg zur Milchstraße ist unsere Sonne " + weg + "-mal nicht im Bild"); vor(1);
    const q = sonne(), r = heim.getBoundingClientRect(), m = KARTE3D.punkt(KARTE3D.GALAXIE.mitte), f = farbe(m[0], m[1]), karte = document.getElementById("kaKarte"); if (!(KARTE.kam.D > 5e9 && KARTE.kam.D < 1.2e10)) aus.push("Milchstraße: falsche Entfernung " + KARTE.kam.D.toExponential(1)); if (f[0] + f[1] + f[2] < 500) aus.push("Milchstraße: Die Mitte leuchtet nicht (" + f + ")");
    if (!heim.classList.contains("da") || heim.textContent !== "Da sind wir!" || Math.abs(r.left - q[0] - 16) > 2 || r.right > S.w || r.top < 0 || Math.hypot(q[0] - m[0], q[1] - m[1]) < 40) aus.push("Milchstraße: Schild an unserer Sonne fehlt oder steht falsch"); if (karte.classList.contains("weg") || karte.querySelector("h2").textContent !== "Milchstraße" || window._gesagt.pop() !== "de:Milchstraße. Das sind lauter Sonnen.") aus.push("Milchstraße: Karte fehlt oder wird nicht vorgelesen");
    document.getElementById("kaGal").click(); vor(6); if (S.gal || S.reise || KARTE.kam.D > 10 || heim.classList.contains("da")) aus.push("Von der Milchstraße führt der Knopf nicht heim (" + KARTE.kam.D.toFixed(1) + ")"); return aus; });
  await seite.evaluate(() => { KARTE.kam.D = 140; vor(0.1); }); await seite.mouse.move(m[0], m[1]); for (let i = 0; i < 4; i++) await seite.mouse.wheel(0, 200); await seite.waitForTimeout(60); sagt(await seite.evaluate(() => { const da = KARTE.S.gal; vor(6.5); return da; }), "Rad führt vom Rand nicht zur Milchstraße"); await seite.mouse.wheel(0, -200); await seite.waitForTimeout(60); sagt(await seite.evaluate(() => { const da = !KARTE.S.gal; vor(6); return da && KARTE.kam.D < 10; }), "Rad führt von der Milchstraße nicht heim");
  await seite.evaluate(() => { const p = KARTE.S.wo.jupiter.p; KARTE.kam.D = 11; KARTE.kam.w = Math.atan2(-p[2], -p[0]); vor(0.1); }); const ju = await seite.evaluate(() => kugel("jupiter")); await seite.mouse.move(ju.x, ju.y); await seite.mouse.wheel(0, -200); await seite.waitForTimeout(60);
  sagt(await seite.evaluate(() => KARTE.S.an) === "jupiter", "Rad auf dem Jupiter zoomt nicht zu ihm");
  // aus dem Buch auf die Karte: Planet auf der gezeichneten Karte, Knopf im Bild; zurück mit dem Knopf oben und mit der Zurück-Geste
  await seite.evaluate(() => { KARTE.zurueck(true); BUCH.sperre = 0; BUCH.oeffne("planeten", 6); }); await seite.waitForTimeout(50);
  await seite.evaluate(() => document.querySelector('#buBlatt .ding[data-art="saturn"] circle').dispatchEvent(new MouseEvent("click", { bubbles: true }))); sagt(await seite.evaluate(() => KARTE.S.offen && KARTE.S.an) === "saturn", "Saturn im Buch antippen öffnet die Karte nicht");
  await seite.evaluate(() => vor(2)); await seite.click("#kaZurueck"); const buch = () => seite.evaluate(() => [KARTE.S.offen, document.body.classList.contains("im-buch"), BUCH.b.id, BUCH.nr].join()), soll = "false,true,planeten,6"; let ist = await buch(); sagt(ist === soll, "Knopf oben führt nicht ins Buch zurück: " + ist);
  await seite.evaluate(() => { BUCH.sperre = 0; }); await seite.click("#buBlatt .bild-karte"); await seite.evaluate(() => { vor(1); KARTE.waehle("venus"); vor(2); }); await seite.goBack(); await seite.waitForTimeout(80); sagt(await seite.evaluate(() => KARTE.S.offen && KARTE.S.an === null), "Zurück-Geste führt nicht vom Planeten zur Übersicht");
  await seite.goBack(); await seite.waitForTimeout(80); ist = await buch(); sagt(ist === soll, "Zurück-Geste führt nicht ins Buch zurück: " + ist);
  // Sprachen und Bildschirme: Beschriftung am Pult passt, Karte und Knöpfe liegen frei und sind groß genug
  const alt = seite.viewportSize();
  for (const [width, height] of handy ? [[360, 560], [360, 640], [390, 800], [844, 390]] : [[820, 1180], [1280, 800]]) {
    await seite.setViewportSize({ width, height });
    await liste(async groesse => {
      const aus = [], r = e => e.getBoundingClientRect();
      for (const spr of BUCH.SPRACHEN) {
        BUCH.halt(); BUCH.regal(); BUCH.setzeSprache(spr); KARTE.oeffne("regal"); await document.fonts.load("20px Jua", "달"); vor(1.5); const ort = groesse + " (" + spr + ")", pult = document.getElementById("kaPult");
        if (document.getElementById("kaTitel").textContent !== KARTE.TEXT.frage[BUCH.SPRACHEN.indexOf(spr)].replace(/-/g, "")) aus.push(ort + ": Frage oben in der falschen Sprache");
        [...pult.children].forEach(b => { const n = b.lastChild; if (n.scrollWidth > n.clientWidth + 1) aus.push(ort + ": Name am Pult ist abgeschnitten: " + n.textContent); });
        for (const art of ["erde", "mars", "saturn", "neptun", "pluto"]) {
          KARTE.waehle(art); vor(0.1); document.getElementById("kaKarte").getAnimations().forEach(a => a.finish()); const k = r(document.getElementById("kaKarte")), p = r(pult), los = document.querySelector("#kaKarte .ka-los") || document.querySelector("#kaKarte .ka-buch"), l = r(los), v = KARTE.S.soll;
          if (k.left < 0 || k.right > innerWidth || k.top < 0 || k.bottom > p.top + 1) aus.push(ort + ", " + art + ": Karte ragt hinaus oder über das Pult"); if (l.height < 44 || l.bottom > k.bottom || l.right > k.right + 1 && !document.querySelector("#kaKarte.viele")) aus.push(ort + ", " + art + ": Knopf zu klein oder abgeschnitten");
          if (v.h < 150 || v.b < 200) aus.push(ort + ", " + art + ": zu wenig Platz für den Planeten (" + Math.round(v.b) + " x " + Math.round(v.h) + ")");
        }
        // vor der Milchstraße: Der Knopf zurück ins Sonnensystem liegt frei, zwischen den Knöpfen oben und der Karte
        KARTE.uebersicht(true); KARTE.hinaus(); vor(7); document.getElementById("kaKarte").getAnimations().forEach(a => a.finish()); const g = r(document.getElementById("kaGal")), frei = q => g.left >= q.right || q.left >= g.right || g.top >= q.bottom || q.top >= g.bottom;
        if (!KARTE.S.gal || g.width < 40 || g.bottom > innerHeight || [document.getElementById("kaKarte"), ...document.querySelectorAll("#sternkarte .rund")].some(e => r(e).width && !frei(r(e)))) aus.push(ort + ": Der Knopf an der Milchstraße ist verdeckt");
        KARTE.zurueck(true);
      }
      BUCH.setzeSprache("de"); return aus;
    }, width + " x " + height);
  }
  sagt(await seite.evaluate(() => document.getElementById("kaBild").getContext("webgl2").getError()) === 0, "WebGL meldet einen Fehler");
  // Geräte ohne WebGL2 sehen die gezeichnete Karte: Jeder Planet ist im Bild und liegt nicht unter dem Knopf zur Milchstraße
  for (const [width, height] of handy ? [[360, 560], [390, 800], [500, 900], [844, 390]] : [[820, 1180], [1280, 800]]) {
    await seite.setViewportSize({ width, height });
    await liste(groesse => {
      const aus = []; BUCH.halt(); BUCH.regal(); KARTE.oeffne("regal"); KARTE3D.aufVerlust(); const g = document.getElementById("kaGal").getBoundingClientRect(), da = [...document.querySelectorAll("#kaFlach .ding")]; if (da.length < 10) aus.push(groesse + ": auf der gezeichneten Karte fehlt etwas (" + da.length + ")");
      da.forEach(d => { const q = d.getBoundingClientRect(), x = q.left + q.width / 2, y = q.top + q.height / 2, art = d.getAttribute("data-art"); if (x < 0 || x > innerWidth || y < 60 || y > innerHeight) aus.push(groesse + ": " + art + " ist auf der gezeichneten Karte nicht im Bild"); if (x > g.left - 6 && x < g.right + 6 && y > g.top - 6 && y < g.bottom + 6) aus.push(groesse + ": " + art + " liegt auf der gezeichneten Karte unter dem Knopf"); });
      KARTE.S.flach = false; document.getElementById("sternkarte").classList.remove("flach"); KARTE.zurueck(true); return aus;
    }, width + " x " + height);
  }
  await seite.setViewportSize(alt);
}
