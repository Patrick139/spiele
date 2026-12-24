// flitzer.mjs — Mini-Flitzer im Browser, aufgerufen von browser.mjs.
// flitzerSpielen: Menü, alle sechs Zimmer, Lenken (Finger, Pfeile oder Tasten), Extra, Pause, Rennen bis zum Ergebnis, Bestzeit, Pokal,
//                 mehrere an einem Gerät (geteiltes Bild, gegenüber, ein Bild für alle).
// flitzerHandys:  drei Seiten fahren dasselbe Rennen (Gastgeber, Beitritt mit Nummer, Beitritt über den Link im QR-Code), gleiches Ergebnis auf
//                 allen; dann ein Pokal, bei dem ein Gast ausfällt und der Computer für ihn weiterfährt; am Ende geht der Gastgeber.
// flitzerKachel:  die Kachel auf der Startseite: da, breit, führt zum Spiel. Danach zählt sie auf dieser Seite nicht mehr als Kachel mit, damit
//                 browser.mjs die übrigen zählen kann, ohne dass gleichzeitig offene Pull Requests an derselben Zahl drehen.
const bis = (seite, fn, ms = 15000) => seite.waitForFunction(fn, null, { timeout: ms }).then(() => true, () => false);

export async function flitzerSpielen(seite, wo, pruefe) {
  const gross = seite.viewportSize().width > 500, ort = wo + ": Mini-Flitzer";
  await seite.evaluate(() => { localStorage.clear(); localStorage.setItem("sammlung_name", "Papa"); }); await seite.reload(); await seite.waitForTimeout(500);
  const menue = await seite.evaluate(() => ({ autos: document.querySelectorAll("#autos .auto").length, strecken: document.querySelectorAll("#strecken .strecke").length, mit: document.querySelectorAll("#cMit .chip").length, extras: document.querySelectorAll("#extraListe canvas").length }));
  pruefe(menue.autos === 8 && menue.strecken === 8 && menue.mit === (gross ? 5 : 3) && menue.extras === 6, ort + ", Menü unvollständig: " + JSON.stringify(menue));
  pruefe(await bis(seite, () => !!window.FLITZER.S.demo), ort + ", Vorführung im Menü läuft nicht");
  await seite.evaluate(() => { window.FLITZER.S.schnellstart = true; });
  // Auto und Strecke wählen, Rennen starten; danach steht alles gespeichert
  await seite.click('#autos [data-id="feuerwehr"]'); await seite.click('#strecken [data-id="garten"]'); await seite.click("#bStart");
  pruefe(await bis(seite, () => window.FLITZER.S.phase === "rennen"), ort + ", das Rennen startet nicht");
  pruefe(await seite.evaluate(() => { const S = window.FLITZER.S, e = JSON.parse(localStorage.getItem("flitzer_einst")); return S.R.S.id === "garten" && S.R.autos.length === 5 && S.R.autos[0].fz.id === "feuerwehr" && S.R.autos[0].name === "Papa" && e.autos[0] === "feuerwehr" && e.strecke === "garten"; }), ort + ", Auswahl kommt nicht im Rennen an");
  // Lenken: das Auto fährt nach dem Start dorthin, wohin Finger oder Taste zeigen
  await seite.evaluate(() => { const S = window.FLITZER.S; S.halt = true; window.FLITZER.vor(6, R => R.t > 0.3); });
  const winkel = () => seite.evaluate(() => { const a = window.FLITZER.S.R.autos[0]; return { w: a.w, v: a.tempo, gas: a.eing.gas }; }), hand = await seite.context().newCDPSession(seite);
  const finger = (type, punkte) => hand.send("Input.dispatchTouchEvent", { type, touchPoints: punkte.map(([x, y, id]) => ({ x, y, id: id || 1 })) });
  if (gross) { await seite.keyboard.down("ArrowRight"); await seite.evaluate(() => window.FLITZER.vor(0.5)); const w = await winkel(); await seite.keyboard.up("ArrowRight"); pruefe(w.gas === 1 && w.v > 60 && w.w > 0.15, ort + ", Pfeiltasten lenken nicht: " + JSON.stringify(w)); }
  else {
    await finger("touchStart", [[150, 560]]); await finger("touchMove", [[150, 610]]); await seite.evaluate(() => window.FLITZER.vor(0.5)); let w = await winkel(); pruefe(w.gas === 1 && w.v > 60 && w.w > 0.15, ort + ", Lenken mit dem Finger geht nicht: " + JSON.stringify(w));
    // kurz loslassen (umsetzen): es geht in derselben Richtung mit Gas weiter, erst danach rollt das Auto aus
    await finger("touchEnd", []); const los = await seite.evaluate(() => { const F = window.FLITZER, a = F.S.R.autos[0]; F.vor(0.3); const r = [a.eing.gas, F.S.spieler[0].ziel !== null]; F.vor(0.4); return r.concat(a.eing.gas, F.S.spieler[0].ziel === null); });
    pruefe(los[0] === 1 && los[1] && los[2] === 0 && los[3], ort + ", Loslassen des Fingers: " + JSON.stringify(los));
    await seite.evaluate(() => { const F = window.FLITZER; F.E.lenken = "pfeile"; dispatchEvent(new Event("resize")); F.vor(1); }); const vorher = await winkel(); await finger("touchStart", [[340, 700]]); await seite.evaluate(() => window.FLITZER.vor(0.3)); w = await winkel(); await finger("touchEnd", []);
    pruefe(Math.sin(w.w - vorher.w) > 0.08, ort + ", Pfeil rechts lenkt nicht nach rechts: " + JSON.stringify([vorher, w])); await seite.evaluate(() => { window.FLITZER.E.lenken = "finger"; dispatchEvent(new Event("resize")); });
  }
  // Extra benutzen: Leertaste oder Knopf unten rechts
  await seite.evaluate(() => { const a = window.FLITZER.S.R.autos[0]; Object.assign(a, { extra: "blase", schild: 0, schleuder: 0, fall: 0 }); });
  if (gross) await seite.keyboard.down("Space"); else { const k = await seite.evaluate(() => { const z = window.FLITZER.S.zonen[0]; return [z.x + z.knopf.x, z.y + z.knopf.y]; }); await finger("touchStart", [k]); }
  await seite.evaluate(() => window.FLITZER.vor(0.1)); pruefe(await seite.evaluate(() => { const a = window.FLITZER.S.R.autos[0]; return a.extra === null && a.schild > 0; }), ort + ", Extra lässt sich nicht benutzen"); if (gross) await seite.keyboard.up("Space"); else await finger("touchEnd", []);
  // Pause und weiter, auch über die Zurück-Taste
  await seite.click("#bPause"); pruefe(await seite.evaluate(() => window.FLITZER.S.phase === "pause" && /Pause/.test(document.getElementById("kasten").textContent)), ort + ", Pause geht nicht"); await seite.click("[data-a=weiter]");
  await seite.evaluate(() => history.back()); pruefe(await bis(seite, () => window.FLITZER.S.phase === "pause", 3000), ort + ", Zurück-Taste hält das Rennen nicht an"); await seite.click("[data-a=weiter]");
  // bis ins Ziel, Ergebnis und Bestzeit, nächste Strecke
  pruefe(await seite.evaluate(() => { const F = window.FLITZER; F.vor(200, null, true); return F.S.phase === "ergebnis" && document.querySelectorAll("#kasten .rang li").length === 5 && document.querySelectorAll("#kasten .rang li.ich").length === 1 && JSON.parse(localStorage.getItem("flitzer_best")).garten.r3 > 30; }), ort + ", Rennen endet nicht mit Ergebnis und Bestzeit");
  await seite.click("[data-a=andere]"); pruefe(await bis(seite, () => window.FLITZER.S.phase === "rennen" && window.FLITZER.S.R.S.id === "bad"), ort + ", „Nächste Strecke“ geht nicht"); await seite.evaluate(() => window.FLITZER.menue());
  // jedes Zimmer malen, ein Stück fahren und das Bild ansehen (nicht einfarbig)
  for (const id of ["kinderzimmer", "fruehstueck", "schreibtisch", "garten", "bad", "christbaum"]) {
    await seite.click('#strecken [data-id="' + id + '"]'); await seite.click("#bStart"); await bis(seite, () => window.FLITZER.S.phase === "rennen");
    pruefe(await seite.evaluate(id => { const F = window.FLITZER, S = F.S; if (!S.R || S.R.S.id !== id) return false; F.vor(9, null, true); F.bild(0); const c = document.getElementById("cv"), k = document.createElement("canvas"); k.width = k.height = 24; const g = k.getContext("2d"); g.drawImage(c, 0, 0, 24, 24); const d = g.getImageData(0, 0, 24, 24).data, f = new Set(); for (let i = 0; i < d.length; i += 4) f.add((d[i] >> 4) + "," + (d[i + 1] >> 4) + "," + (d[i + 2] >> 4)); return f.size > 20; }, id), ort + ", Zimmer " + id + " wird nicht gezeichnet"); await seite.evaluate(() => window.FLITZER.menue());
  }
  // Pokal mit drei Strecken bis zur Siegerehrung: jedes Rennen vergibt 26 Punkte
  await seite.click('#strecken [data-id="pokal3"]'); await seite.click("#bStart");
  for (let i = 0; i < 3; i++) {
    await bis(seite, () => window.FLITZER.S.phase === "rennen"); pruefe(await seite.evaluate(() => { window.FLITZER.vor(1); return window.FLITZER.S.phase === "rennen"; }), ort + ", Pokal: Rennen " + (i + 1) + " ist sofort wieder aus"); await seite.evaluate(() => window.FLITZER.vor(200, null, true));
    pruefe(await seite.evaluate(i => { const S = window.FLITZER.S; return S.phase === "ergebnis" && S.pokal.i === i && S.pokal.punkte.reduce((a, b) => a + b, 0) === 26 * (i + 1); }, i), ort + ", Pokal: Rennen " + (i + 1) + " zählt nicht richtig");
    await seite.evaluate(() => { window.FLITZER.S.endeT = 0.3; }); await seite.click(i < 2 ? "[data-a=naechstes]" : "[data-a=sieger]");         // ein Rest vom Ende dieses Rennens darf das nächste nicht beenden
  }
  pruefe(await seite.evaluate(() => document.querySelectorAll("#kasten .podest canvas").length === 3 && /Pokal/.test(document.querySelector("#kasten h2").textContent)), ort + ", Siegerehrung fehlt"); await seite.evaluate(() => window.FLITZER.menue());
  // mehrere an einem Gerät: geteiltes Bild (am Handy gegenüber, am PC zu viert), dann ein Bild für alle bis zum Sieg
  await seite.click('#strecken [data-id="kinderzimmer"]'); await seite.click('#cMit [data-w="' + (gross ? 4 : 2) + '"]'); await seite.click('#cBild [data-w="' + (gross ? "geteilt" : "gegenueber") + '"]'); await seite.click("#bStart"); await bis(seite, () => window.FLITZER.S.phase === "rennen");
  pruefe(await seite.evaluate(n => { const F = window.FLITZER, S = F.S; F.vor(6, null, true); F.bild(0); return S.an.length === n && S.zonen.length === n && S.R.autos.filter(a => a.mensch).length === n && (n > 2 || S.an[1].dreh); }, gross ? 4 : 2), ort + ", geteiltes Bild stimmt nicht"); await seite.evaluate(() => window.FLITZER.menue());
  await seite.click('#cBild [data-w="eins"]'); await seite.click("#bStart"); await bis(seite, () => window.FLITZER.S.phase === "rennen");
  pruefe(await seite.evaluate(() => { const F = window.FLITZER, S = F.S; if (S.R.modus !== "ko" || S.an.length !== 1) return false; F.vor(5, null, true); F.bild(0); F.vor(600, null, true); return S.phase === "ergebnis" && Math.max(...S.R.autos.map(a => a.punkte)) === 3 && /gewinnt/.test(document.querySelector("#kasten h2").textContent); }), ort + ", „Ein Bild für alle“ geht nicht bis zum Sieg");
  await seite.evaluate(() => { window.FLITZER.menue(); localStorage.clear(); });
}

export async function flitzerKachel(seite, BASIS, pruefe) {
  await seite.goto(BASIS + "index.html"); await seite.waitForTimeout(300);
  pruefe(await seite.evaluate(() => { const k = document.querySelector('#menu .spiele .kachel[data-id="flitzer"]'), t = document.getElementById("kTetris").getBoundingClientRect(); return !!k && /\/spiele\/flitzer\/index\.html$/.test(k.href) && k.getBoundingClientRect().width > t.width * 1.9 && document.documentElement.scrollWidth <= innerWidth; }), "Startseite: Kachel von Mini-Flitzer fehlt, ist zu schmal oder führt nicht zum Spiel");
  await seite.addInitScript(() => addEventListener("DOMContentLoaded", () => { const k = document.querySelector('#menu [data-id="flitzer"]'); if (k) k.classList.remove("kachel"); }));
}

export async function flitzerHandys({ chromium, vermittlerStarten, BASIS, fehler, pruefe }) {
  const vermittler = await vermittlerStarten(), ort = "Mini-Flitzer mit drei Handys", b = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ["--no-sandbox", "--autoplay-policy=no-user-gesture-required", "--disable-features=WebRtcHideLocalIpsWithMdns"] });
  const handy = async (name, auto, breite, hoehe, anker = "") => {                     // jedes Handy hat seinen eigenen Speicher
    const f = await b.newContext({ viewport: { width: breite, height: hoehe }, hasTouch: true, serviceWorkers: "block" }); await f.addInitScript(([url, n, a]) => { window.SPIELE_VERMITTLER = [url]; localStorage.setItem("sammlung_name", n); if (!localStorage.getItem("flitzer_einst")) localStorage.setItem("flitzer_einst", JSON.stringify({ mit: "netz", autos: [a, "polizei", "traktor", "monster"], strecke: "kinderzimmer", runden: 2 })); }, [vermittler.url, name, auto]);
    const s = await f.newPage(); s.on("pageerror", e => fehler.push(ort + ", " + name + ": Fehler im Skript: " + e.message)); s.on("console", m => { if ((m.type() === "error" || m.type() === "warning") && !/Service Worker registration blocked/.test(m.text())) fehler.push(ort + ", " + name + ": Konsole: " + m.text()); });
    await s.goto(BASIS + "spiele/flitzer/index.html" + anker); await s.evaluate(() => { window.FLITZER.S.test = window.FLITZER.S.schnellstart = true; }); return s;
  };
  // alle Seiten abwechselnd in kleinen Schritten vorspulen; dazwischen haben die Nachrichten Zeit anzukommen
  const spulen = async (seiten, sek, fertig) => { for (let t = 0; t < sek; t += 0.2) { await Promise.all(seiten.map(s => s.evaluate(() => { const F = window.FLITZER; F.S.halt = true; if (F.S.R && F.S.phase === "rennen") { F.S.R.autos.forEach(a => { if (a.art === "mensch") a.art = "ki"; }); F.vor(0.2); } }))); if (fertig && (await Promise.all(seiten.map(s => s.evaluate(fertig)))).every(Boolean)) return true; } return !fertig; };
  const imRaum = s => bis(s, () => /Im Raum/.test(document.getElementById("kasten").textContent) && document.querySelectorAll("#nLeute li").length > 1), faehrt = s => bis(s, () => window.FLITZER.S.phase === "rennen", 20000);
  try {
    const A = await handy("Papa", "rettung", 390, 780), G = await handy("Kind", "feuerwehr", 390, 780);
    await A.click("#bStart"); await A.click("[data-a=nAuf]"); pruefe(await bis(A, () => /Mitfahrer/.test(document.getElementById("nStatus").textContent)), ort + ": Vermittlung meldet sich nicht");
    const nummer = await A.evaluate(() => document.getElementById("nNummer").textContent); pruefe(/^\d{4}$/.test(nummer) && await A.evaluate(() => document.getElementById("nQr").width > 40 && document.getElementById("nStart").disabled), ort + ": Nummer oder QR-Code fehlt");
    await G.click("#bStart"); await G.click("[data-a=nRein]"); await G.fill("#nEin", nummer); pruefe(await imRaum(G), ort + ": Beitritt mit der Nummer geht nicht");
    const H = await handy("Mama", "eiswagen", 780, 390, "#t=" + nummer); pruefe(await imRaum(H), ort + ": Beitritt über den Link geht nicht");
    await bis(A, () => document.querySelectorAll("#nLeute li").length === 3); await G.click('#nAutos [data-id="traktor"]');
    pruefe(await bis(A, () => /Kind/.test(document.querySelectorAll("#nLeute li")[1].textContent) && document.querySelector("#nLeute li:nth-child(2) canvas").getAttribute("data-auto") === "traktor") && await bis(H, () => /Mama\s*\(du\)/.test(document.getElementById("nLeute").textContent)), ort + ": Namen, Autowahl oder „(du)“ stimmen im Raum nicht");
    // gemeinsames Rennen bis ins Ziel
    await A.click("#nStart"); pruefe((await faehrt(A)) && (await faehrt(G)) && (await faehrt(H)), ort + ": das Rennen startet nicht auf allen Handys");
    await spulen([A, G, H], 8);
    // beim Vorspulen sind die letzten Stände noch unterwegs (die Autos stehen dann bis zu 90 Punkte auseinander); ein kurzes Stück fast in Echtzeit, dann sind sie überall angekommen
    for (let i = 0; i < 10; i++) { await Promise.all([A, G, H].map(s => s.evaluate(() => window.FLITZER.vor(0.034)))); await A.waitForTimeout(40); }
    const orte = await Promise.all([A, G, H].map(s => s.evaluate(() => { const R = window.FLITZER.S.R; return { t: R.t, eigen: R.autos.filter(a => a.eigen).map(a => a.nr).join(), autos: R.autos.map(a => [a.x, a.y, a.name, a.fz.id]) }; })));
    pruefe(orte[0].eigen === "0,3,4" && orte[1].eigen === "1" && orte[2].eigen === "2" && orte.every(o => Math.abs(o.t - orte[0].t) < 0.5), ort + ": Autos oder Rennzeit sind falsch verteilt: " + JSON.stringify(orte.map(o => [o.t, o.eigen])));
    pruefe(orte.every(o => o.autos.every((a, i) => Math.hypot(a[0] - orte[0].autos[i][0], a[1] - orte[0].autos[i][1]) < 90 && a[2] === orte[0].autos[i][2] && a[3] === orte[0].autos[i][3])), ort + ": die Autos stehen nicht überall an derselben Stelle: " + JSON.stringify(orte.map(o => o.autos)));
    pruefe(await spulen([A, G, H], 130, () => window.FLITZER.S.phase === "ergebnis"), ort + ": das Rennen endet nicht auf allen Handys"); const tafel = await Promise.all([A, G, H].map(s => s.evaluate(() => [...document.querySelectorAll("#kasten .rang li")].map(l => l.querySelector(".wer").firstChild.textContent + " " + l.querySelector(".zt").textContent).join(" | "))));
    pruefe(tafel[0].split("|").length === 5 && tafel[0] === tafel[1] && tafel[1] === tafel[2], ort + ": die Ergebnisse sind verschieden: " + JSON.stringify(tafel));
    // zurück in den Raum, kleiner Pokal zu dritt; im zweiten Rennen verschwindet ein Gast: Der Computer fährt sein Auto weiter, auch im dritten, samt Punkten
    await A.click("[data-a=raum]"); pruefe((await imRaum(G)) && (await imRaum(H)), ort + ": zurück in den Raum geht nicht"); await A.selectOption("#nStrecke", "pokal3"); await A.click("#nStart"); let wer = [A, G, H];
    for (let r = 0; r < 3; r++) {
      const wo = ort + ", Pokal, Rennen " + (r + 1); pruefe((await Promise.all(wer.map(faehrt))).every(Boolean), wo + ": startet nicht auf allen Handys");
      if (r === 1) {
        await spulen(wer, 5); await H.context().close(); wer = [A, G]; pruefe(await bis(A, () => window.FLITZER.S.R.autos[2].eigen === true && window.FLITZER.S.R.autos[2].art === "ki"), wo + ": der Computer übernimmt den ausgefallenen Gast nicht");
        const weg0 = await A.evaluate(() => window.FLITZER.S.R.autos[2].weg); await spulen(wer, 4); pruefe(await A.evaluate(w => window.FLITZER.S.R.autos[2].weg > w + 20, weg0), wo + ": das Auto des ausgefallenen Gastes bleibt stehen");
      }
      if (r === 2) pruefe(await A.evaluate(() => window.FLITZER.S.R.autos.map(a => a.art).join() === "mensch,fern,ki,ki,ki" && window.FLITZER.S.R.autos[2].name === "Mama"), wo + ": nach dem Ausfall fahren nicht dieselben weiter");
      pruefe(await spulen(wer, 130, () => window.FLITZER.S.phase === "ergebnis"), wo + ": endet nicht auf allen Handys"); const p = await Promise.all(wer.map(s => s.evaluate(() => window.FLITZER.S.pokal.punkte))); pruefe(p.every(x => x.join() === p[0].join()) && p[0].reduce((a, b) => a + b, 0) === 26 * (r + 1), wo + ": Punkte stimmen nicht: " + JSON.stringify(p)); if (r < 2) await A.click("[data-a=naechstes]");
    }
    for (const s of wer) { await s.click("[data-a=sieger]"); pruefe(await s.evaluate(() => document.querySelectorAll("#kasten .podest canvas").length === 3), ort + ": Siegerehrung fehlt"); }
    await A.evaluate(() => { window.FLITZER.S.halt = false; window.FLITZER.menue(); }); pruefe(await bis(G, () => /Gastgeber ist weg/.test(document.getElementById("kasten").textContent)), ort + ": der Gast erfährt nicht, dass der Gastgeber weg ist");
    // falsche Nummer: klare Meldung statt endlosem Warten
    await G.click("[data-a=nRein]"); await G.fill("#nEin", "1000"); pruefe(await bis(G, () => /1000/.test(document.getElementById("nStatus").textContent) && !/Suche/.test(document.getElementById("nStatus").textContent), 30000), ort + ": keine Meldung bei falscher Nummer");
  } catch (e) { fehler.push(ort + ": abgebrochen: " + e.message.split("\n").slice(0, 3).join(" | ")); }
  await b.close(); await vermittler.stopp();
}
