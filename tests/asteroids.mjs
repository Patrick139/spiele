// asteroids.mjs — Prüfungen für Asteroids, damit pruefe.mjs und browser.mjs nicht länger werden.
//   asteroidsDaten    ohne Browser (aus pruefe.mjs): Kennungen und Preise von Modulen und Werft, Modulwahl (immer eine Waffe und etwas anderes),
//                     Verschmelzungen (Zutaten vorhanden, kommen als erste Karte), Sektoren vollständig, jede Überschrift lässt sich mit der
//                     Strichschrift schreiben, Musikmuster gültig, kein ungeschütztes pow() im Shader
//   asteroidsSpielen  im Browser (aus browser.mjs), eigenes Fenster mit WebGL ohne Grafikkarte: Eingabe (Tasten bzw. Daumen), jede Station aller
//                     sieben Sektoren und jedes Zwischenlevel einmal durchgespielt und gezeichnet, jedes Schiff mit allen Modulen, Modulwahl,
//                     Verschmelzung, Wegwahl, Wurmloch, Absturz, Rettungskapsel, Ende und Sieg, Werft, Weiterfliegen nach dem Neuladen, Anheben alter
//                     Spielstände, ein ungültiger Bildpunkt bleibt klein, alle Geräusche und Stücke, einfache Darstellung mit ?2d
import vm from "node:vm";

export function asteroidsDaten({ lies, melde, dateien }) {
  const wo = "Asteroids", ord = "spiele/asteroids/js/", k = {}; k.window = k; vm.createContext(k);
  ["mathe.js", "schrift.js", "module.js", "sektoren.js"].forEach(d => vm.runInContext(lies(ord + d), k, { filename: d }));
  const A = k.AST, U = A.Ausbau, S = A.Sektoren, quellen = dateien.filter(d => d.startsWith(ord)).map(lies).join("\n");
  // Seite und Ordner passen zusammen: jede Datei in js/ wird geladen
  const seite = lies("spiele/asteroids/index.html"); dateien.filter(d => d.startsWith(ord)).forEach(d => { if (!seite.includes('src="js/' + d.slice(ord.length) + '"')) melde(wo, d + " wird von der Seite nicht geladen"); });
  const einmalig = (liste, was) => { const da = new Set(); liste.forEach(x => { if (!x.id || da.has(x.id)) melde(wo, was + " doppelt oder ohne Kennung: " + x.id); da.add(x.id); if (!x.name) melde(wo, was + " " + x.id + " ohne Namen"); }); };
  einmalig(U.MODULE, "Modul"); einmalig(U.WERFT, "Ausbau"); einmalig(U.SCHIFFE, "Schiff"); einmalig(U.LACKE, "Lack");
  U.MODULE.forEach(m => { for (const s of U.SCHIFFE) for (let n = 1; n <= m.max; n++) { const x = U.text(m, n, s.form); if (!/\S/.test(x) || /undefined|NaN/.test(x)) melde(wo, "Modul " + m.id + ", Stufe " + n + ", " + s.name + ": Text fehlt"); } if (m.id !== "paket" && U.symbol(m.id) === U.symbol("gibtesnicht")) melde(wo, "Modul " + m.id + " hat kein Zeichen"); });
  U.WERFT.forEach(p => { if (p.preis.length !== p.max || p.preis.some((x, i) => i && x <= p.preis[i - 1])) melde(wo, "Ausbau " + p.id + ": zu jeder Stufe gehört ein Preis, und sie müssen steigen"); for (let n = 1; n <= p.max; n++) if (/undefined|NaN/.test(p.text(n))) melde(wo, "Ausbau " + p.id + ": Text fehlt"); });
  if (U.SCHIFFE[0].preis !== 0) melde(wo, "Das erste Schiff muss frei sein");
  const voll = l => Object.fromEntries(l.map(x => [x.id, x.max])), zahlen = w => Object.entries(w).filter(e => typeof e[1] === "number" && !(e[1] >= 0)).map(e => e[0]);
  U.SCHIFFE.forEach((s, i) => { const leer = U.werte(i, {}, {}, 1), alles = U.werte(i, voll(U.WERFT), voll(U.MODULE), 1), z = zahlen(leer).concat(zahlen(alles)); if (z.length) melde(wo, s.name + ": keine gültige Zahl für " + z.join(", ")); if (!(alles.schaden > leer.schaden && alles.takt > leer.takt && alles.tempo > leer.tempo && alles.rumpfMax > leer.rumpfMax && alles.schildMax > leer.schildMax && alles.sprungZeit < leer.sprungZeit)) melde(wo, s.name + ": voller Ausbau macht das Schiff nicht besser"); });
  for (let i = 0; i < 4000; i++) { const m = {}; U.MODULE.forEach(x => { if (i % 4 && Math.random() < 0.5) m[x.id] = Math.floor(Math.random() * (x.max + 1)); }); const n = 3 + i % 2, w = U.ziehen(m, n, i % 3 === 0).map(x => x.id); if (w.length !== n || new Set(w).size !== n || !w.some(x => U.WAFFEN.has(x)) || w.every(x => U.WAFFEN.has(x)) || w.some(x => (m[x] || 0) >= U.nachId[x].max)) { melde(wo, "Modulwahl zieht falsche Karten: " + w.join(", ") + " bei " + JSON.stringify(m)); break; } }
  if (U.ziehen(voll(U.MODULE), 3).length) melde(wo, "Modulwahl bietet etwas an, obwohl alles eingebaut ist");
  // Verschmelzungen: beide Zutaten gibt es in der verlangten Stufe; bereit = erste Karte, vorher nie; die Karte davor weist darauf hin
  if (!U.FUSIONEN.length) melde(wo, "keine Verschmelzungen gefunden");
  U.FUSIONEN.forEach(f => {
    const [a, b] = f.aus, m = { [a[0]]: a[1], [b[0]]: b[1] }, fast = { [a[0]]: a[1] - 1, [b[0]]: b[1] }; if (f.aus.length !== 2 || f.aus.some(z => !U.nachId[z[0]] || U.nachId[z[0]].aus || z[1] < 1 || z[1] > U.nachId[z[0]].max)) { melde(wo, "Verschmelzung " + f.id + ": Zutaten stimmen nicht"); return; }
    for (let i = 0; i < 30; i++) { if (U.ziehen(m, 3)[0].id !== f.id) { melde(wo, "Verschmelzung " + f.id + " liegt nicht als erste Karte da, obwohl beide Zutaten eingebaut sind"); break; } if (U.ziehen(fast, 3).some(x => x.id === f.id)) { melde(wo, "Verschmelzung " + f.id + " kommt zu früh"); break; } }
    const h = U.fuehrtZu(a[0], fast); if (!h || h.f.id !== f.id || !h.bereit || h.mit.id !== b[0]) melde(wo, "Verschmelzung " + f.id + ": die Karte " + a[0] + " weist nicht darauf hin");
  });
  // Eine negative Basis macht pow() ungültig, und der Lichthof breitet so einen Bildpunkt zu einer schwarzen Fläche aus. Deshalb nur über hoch() und quad().
  const nackt = [...lies(ord + "shader.js").replace(/\/\/.*$/gm, "").matchAll(/^.*\bpow\((?!max\().*$/gm)].filter(z => !/float hoch\(/.test(z[0])); if (nackt.length) melde(wo, "shader.js: pow() ohne Schutz, bitte hoch() oder quad() nehmen: " + nackt[0][0].trim().slice(0, 90));
  const GEGNER = ["untertasse", "drohne", "jaeger", "mine", "lanze", "traeger", "einsiedler", "schirmer", "zaun"], N = S.SEKTOREN.length;
  if (N !== 7) melde(wo, "Es müssen sieben Sektoren sein (sonst standAnheben() in spiel.js und die Texte anpassen)");
  S.SEKTOREN.forEach((s, i) => { const o = "Sektor " + (i + 1); if (!s.name || !s.kurz || !s.funk || (i < N - 1 && !s.danach) || !S.ZWISCHEN[s.zwischen] || !S.BOSSE[s.boss] || !S.BOSSWORT[s.boss] || !s.himmel) melde(wo, o + ": Angabe fehlt"); if (s.wellen.length !== 3) melde(wo, o + ": braucht drei Wellen"); if (!s.umwege.length || s.umwege.some(z => !S.ZWISCHEN[z] || z === s.zwischen)) melde(wo, o + ": Umwege stimmen nicht"); if (i && !(s.start > S.SEKTOREN[i - 1].start && s.leben > S.SEKTOREN[i - 1].leben)) melde(wo, o + ": Startmodule und Härte müssen steigen"); s.wellen.forEach((w, n) => { if (!(w.masse > 0 && w.dichte > 0) || w.gegner.some(g => !GEGNER.includes(g[0]) || !(g[1] >= 0 && g[1] < 1) || !(g[2] > 0))) melde(wo, o + ", Welle " + (n + 1) + " stimmt nicht"); }); if (s.arten.some(a => !(a[0] >= 0 && a[0] <= 9 && a[1] > 0))) melde(wo, o + ": Gesteinssorte unbekannt"); });
  Object.entries(S.ZWISCHEN).forEach(([id, z]) => { if (!z.name || !z.text || !z.lohn || !z.musik) melde(wo, "Zwischenlevel " + id + ": Angabe fehlt"); if (!S.SEKTOREN.some(s => s.zwischen === id || s.umwege.includes(id))) melde(wo, "Zwischenlevel " + id + " kommt nirgends vor"); });
  // Überschriften und Texte im Spielfeld stehen in der Strichschrift; was sie nicht kennt, fehlte einfach
  const texte = S.SEKTOREN.map(s => s.name).concat(Object.values(S.ZWISCHEN).map(z => z.name), Object.values(S.BOSSE), S.STATION, [...quellen.matchAll(/(?:\bsvg|\bE\.text|\bansage)\("([^"]+)"/g)].map(x => x[1])); texte.forEach(t => { if (!A.Schrift.kann(t)) melde(wo, "Die Strichschrift kann „" + t + "“ nicht schreiben"); });
  // Musikmuster: 16 Stellen (oder ein Teiler davon), nur bekannte Zeichen
  let muster = 0; for (const m of lies(ord + "musik.js").matchAll(/\b(?:bass|kick|snare|hat|klirr|riff|tom): \[([^\]]+)\]/g)) for (const x of m[1].matchAll(/"([^"]*)"/g)) { muster++; if (16 % x[1].length || /[^.0-9a-f]/.test(x[1])) melde(wo, "Musikmuster „" + x[1] + "“ ist nicht 16 Stellen lang oder enthält ein unbekanntes Zeichen"); }
  if (!muster) melde(wo, "keine Musikmuster gefunden");
  console.log("Asteroids: " + U.MODULE.length + " Module (davon " + U.FUSIONEN.length + " Verschmelzungen), " + U.WERFT.length + " Ausbauten, " + U.SCHIFFE.length + " Schiffe, " + S.SEKTOREN.length + " Sektoren, " + texte.length + " Überschriften, " + muster + " Musikmuster");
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
    const R = window.ASTEROIDS, V = R.V, G = window.AST.Grafik; R.einst.guete = "0"; G.aufloesung = 0.35; G.masse();      // Ohne Grafikkarte dauert ein Bild in voller Größe eine halbe Sekunde
    window.STARK = { zwilling: 3, wucht: 4, takt: 4, ziel: 2, brand: 3, blitz: 3, rakete: 4, klinge: 3, hagel: 3 };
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
  const sektoren = await seite.evaluate(() => window.AST.Sektoren.SEKTOREN.length);
  for (let sektor = 0; sektor < sektoren; sektor++) {
    const schlecht = await seite.evaluate(sektor => {
      const R = window.ASTEROIDS, V = R.V, aus = [], SK = window.AST.Sektoren, fest = SK.SEKTOREN.map(s => s.zwischen), uebrig = Object.keys(SK.ZWISCHEN).filter(z => !fest.includes(z)).filter((z, i) => i % 4 === sektor);      // Zwischenlevel, die nur als Umweg vorkommen, verteilt auf die ersten Sektoren
      for (const [stufe, zw] of [[0], [1], [2], [3], [4]].concat(uebrig.map(z => [2, z])).sort((a, b) => a[0] - b[0])) {
        R.neu(sektor, stufe, zw); Object.assign(R.lauf.module, window.STARK); V.werteNeu(0); V.unverwundbar = true; const name = window.AST.Stationen.titel(sektor, stufe, zw); R.zeichnen(0);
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
  // Jedes Schiff einmal mit allem, was es gibt: alle Module und Verschmelzungen zugleich, dazu jedes Fundstück
  const voll = await seite.evaluate(() => {
    const R = window.ASTEROIDS, V = R.V, U = window.AST.Ausbau, aus = [];
    for (let i = 0; i < U.SCHIFFE.length; i++) {
      R.werft.schiff = i; R.neu(4 + i % 3, 1); U.MODULE.forEach(m => { R.lauf.module[m.id] = m.max; }); V.werteNeu(0); V.unverwundbar = true; let n = 0; const alt = V.treffer; V.treffer = (...a) => { n++; return alt(...a); };
      const pilot = () => { const e = window.PILOT(); e.sprung = Math.random() < 0.02; return e; }; R.spulen(3, pilot); for (const f of ["reparatur", "ueber", "novaladung", "ramme", "zeit", "doppelt"]) V.fundstueck(V.s.x + 5, V.s.y, f); R.spulen(4, pilot); R.zeichnen(1 / 60); R.spulen(3, pilot); V.treffer = alt; if (!n) aus.push(U.SCHIFFE[i].name + " trifft nichts"); if (![V.s.x, V.s.y, V.punkte, V.kristalle].every(Number.isFinite)) aus.push(U.SCHIFFE[i].name + ": ungültige Zahl");
    } R.werft.schiff = 0; return aus;
  });
  pruefe(voll.length === 0, wo + ": Asteroids, Schiffe mit allen Modulen: " + voll.join("; "));
  const faul = await seite.evaluate(() => window.AST.Grafik.faul); pruefe(faul === 0, wo + ": Asteroids, " + faul + "-mal sollte etwas mit ungültigen Zahlen gezeichnet werden");
  // Ein einzelner ungültiger Bildpunkt (hier ein kleiner Brocken, der NaN ausgibt) darf sich nicht zu einer schwarzen Fläche ausbreiten. Die Zahl schwindelt sich am Schutz in grafik.js vorbei: beim Prüfen 0, beim Eintragen NaN
  const dunkel = await seite.evaluate(() => {
    const R = window.ASTEROIDS, V = R.V, G = window.AST.Grafik, l = document.createElement("canvas"), c = l.getContext("2d", { willReadFrequently: true }), bild = document.getElementById("bild"); l.width = 160; l.height = 100; R.neu(3, 0); V.unverwundbar = true; R.spulen(2, window.PILOT);
    const lies = () => { R.zeichnen(0); c.drawImage(bild, 0, 0, 160, 100); return c.getImageData(0, 0, 160, 100).data; }, vor = lies().slice(), alt = G.brocken; let da = false; G.brocken = function (...a) { if (!da) { da = true; alt("fels0", V.kam.x + 60, V.kam.y + 80, 0, 13, [0, 0, 0, 1], 0, { n: 0, valueOf() { return this.n++ ? NaN : 0; } }, 0, 0.3, 1, 1, 1, 0); } return alt.apply(this, a); }; const nach = lies(); G.brocken = alt;
    let n = 0; for (let i = 0; i < vor.length; i += 4) if (nach[i] + nach[i + 1] + nach[i + 2] < 0.5 * (vor[i] + vor[i + 1] + vor[i + 2]) - 6) n++; return { n, da };
  });
  pruefe(dunkel.da && dunkel.n < 160, wo + ": Asteroids, ein ungültiger Bildpunkt schwärzt " + dunkel.n + " von 16000 Punkten");
  // Letzter Boss: Sieg, danach geht es in der nächsten Runde weiter
  pruefe(await seite.evaluate(() => { const R = window.ASTEROIDS; R.neu(6, 4); Object.assign(R.lauf.module, window.STARK); R.V.werteNeu(0); R.V.unverwundbar = true; R.spulen(400, window.PILOT, () => R.zustand === "ausklang"); R.spulen(5, null, () => R.zustand === "ruhe"); const da = !!document.querySelector("[data-a='runde']") && R.werft.siege >= 1; if (da) document.querySelector("[data-a='runde']").click(); return da && R.lauf.runde === 1 && R.lauf.sektor === 0; }), wo + ": Asteroids, nach dem letzten Boss kommt kein Sieg oder keine neue Runde");
  // Modulwahl nach einer Welle, dann die nächste Station
  await seite.evaluate(() => { const R = window.ASTEROIDS; R.neu(0, 0); R.V.werteNeu(0); Object.assign(R.lauf.module, { wucht: 4, takt: 4 }); R.V.werteNeu(0); R.V.unverwundbar = true; R.spulen(400, window.PILOT, () => R.zustand === "ruhe"); R.takt(0.3, {}); });
  pruefe(await seite.evaluate(() => document.querySelectorAll("#schirm .karte").length === 3), wo + ": Asteroids, nach der Welle fehlen die drei Karten");
  const karte = await seite.evaluate(() => { const b = document.querySelector("#schirm .karte"); b.click(); return b.dataset.w; }); await seite.waitForTimeout(450);
  pruefe(await seite.evaluate(k => { const R = window.ASTEROIDS; return R.zustand === "flug" && R.lauf.stufe === 1 && R.lauf.module[k] >= 1 && JSON.parse(localStorage.getItem("asteroids_lauf")).stufe === 1; }, karte), wo + ": Asteroids, gewähltes Modul (" + karte + ") wird nicht eingebaut oder die nächste Welle beginnt nicht");
  // Wegwahl vor dem Zwischenlevel: zwei verschiedene Karten, die gewählte Station beginnt
  await seite.evaluate(() => { const R = window.ASTEROIDS; R.neu(0, 1); R.lauf.stufe = 2; R.lauf.zwischen = null; R.schritt("station"); R.takt(0.3, {}); });
  const wege = await seite.evaluate(() => { const k = [...document.querySelectorAll("#schirm .wege .karte")].map(b => b.dataset.w); const b = document.querySelectorAll("#schirm .wege .karte")[1]; if (b) b.click(); return k; }); await seite.waitForTimeout(450);
  pruefe(wege.length === 2 && wege[0] !== wege[1] && await seite.evaluate(z => { const R = window.ASTEROIDS; return R.zustand === "flug" && R.V.station.art === z && JSON.parse(localStorage.getItem("asteroids_lauf")).zwischen === z; }, wege[1]), wo + ": Asteroids, die Wegwahl (" + wege.join(", ") + ") führt nicht ins gewählte Zwischenlevel");
  // Verschmelzung: liegt als erste Karte da und wird eingebaut
  await seite.evaluate(() => { const R = window.ASTEROIDS; R.neu(1, 0); R.lauf.module = { klinge: 2, blitz: 1 }; R.V.werteNeu(0); R.lauf.wahl = null; R.schritt("wahl"); R.takt(0.3, {}); });
  pruefe(await seite.evaluate(() => { const b = document.querySelector("#schirm .karte"); const da = b && b.classList.contains("fusion") && b.dataset.w === "gewitter"; if (b) b.click(); return !!da; }), wo + ": Asteroids, die Verschmelzung liegt nicht als erste Karte da"); await seite.waitForTimeout(800);
  pruefe(await seite.evaluate(() => { const R = window.ASTEROIDS; return R.lauf.module.gewitter === 1 && R.V.s.w.gewitter === 1 && R.zustand === "flug"; }), wo + ": Asteroids, die Verschmelzung wird nicht eingebaut");
  // Wurmloch in den nächsten Sektor
  pruefe(await seite.evaluate(() => { const R = window.ASTEROIDS; R.neu(0, 4); R.schritt("wurmloch"); R.spulen(8, null, () => R.zustand !== "wurmloch"); R.zeichnen(1 / 60); return R.spulen(60, null, () => R.zustand !== "wurmloch") && R.lauf.sektor === 1 && /Im Eis/i.test(document.querySelector(".funk svg").getAttribute("aria-label")); }), wo + ": Asteroids, das Wurmloch führt nicht in den nächsten Sektor");
  // Absturz: Kristalle bleiben, der Flug ist vorbei
  pruefe(await seite.evaluate(() => { const R = window.ASTEROIDS, V = R.V; R.neu(0, 1); V.kristalle = 60; const vorher = R.werft.kristalle; V.unverwundbar = false; for (let i = 0; i < 40 && !V.s.tot; i++) { V.s.unver = 0; V.schiffTreffer(1, V.s.x + 9, V.s.y, "die Prüfung"); } return V.s.tot && R.spulen(8, null, () => R.zustand === "ruhe") && R.werft.kristalle === vorher + 60 && !localStorage.getItem("asteroids_lauf") && /die Prüfung/.test(document.getElementById("schirm").textContent); }), wo + ": Asteroids, nach dem Absturz fehlen Kristalle oder die Abrechnung");
  // Rettungskapsel: Nach dem Absturz geht es am Anfang derselben Station weiter, mit den Kristallen von dort
  pruefe(await seite.evaluate(() => {
    const R = window.ASTEROIDS, V = R.V; R.neu(5, 0); V.kristalle = 40; R.lauf.kapsel = 1; R.lauf.stufe = 1; R.lauf.module = { takt: 2 }; V.werteNeu(0); R.schritt("station"); V.kristalle = 90; V.unverwundbar = false; for (let i = 0; i < 40 && !V.s.tot; i++) { V.s.unver = 0; V.schiffTreffer(1, V.s.x + 9, V.s.y, "die Prüfung"); }
    if (!R.spulen(8, null, () => R.zustand === "ruhe")) return false; const b = document.querySelector("[data-a='kapsel']"); if (!b) return false; b.click(); return R.zustand === "flug" && !V.s.tot && R.lauf.sektor === 5 && R.lauf.stufe === 1 && R.lauf.kapsel === 0 && R.lauf.module.takt === 2 && V.kristalle === 40 && V.s.rumpf >= 2;
  }), wo + ": Asteroids, die Rettungskapsel bringt nicht an den Anfang der Station zurück");
  // Werft: Ausbau und Schiff kaufen, Preis abgezogen, gespeichert
  pruefe(await seite.evaluate(() => {
    const R = window.ASTEROIDS, k = (a, w) => document.querySelector("#schirm [data-a='" + a + "'][data-w='" + w + "']"); R.titel(); R.werft.kristalle = 1000; R.werft.ausbau = {}; document.querySelector("[data-a='werft']").click(); k("kauf", "kanone").click(); k("kauf", "kanone").click(); R.zeichnen(1 / 60); k("reiter", "schiffe").click(); k("schiff", "1").click(); k("reiter", "lack").click(); k("lack", "3").click(); k("reiter", "ausbau").click();
    const g = JSON.parse(localStorage.getItem("asteroids_werft")); return g.ausbau.kanone === 2 && g.kristalle === 1000 - 60 - 150 - 450 && g.schiff === 1 && g.lack === 3;
  }), wo + ": Asteroids, Kaufen in der Werft stimmt nicht");
  // Weiterfliegen nach dem Neuladen
  await seite.evaluate(() => { const R = window.ASTEROIDS; R.neu(2, 1); R.lauf.module = { zwilling: 2, blitz: 1 }; R.V.werteNeu(0); R.V.kristalle = 77; R.V.punkte = 4321; R.V.s.rumpf = 2; R.schritt("station"); });
  await seite.reload(); await bereit(); await helfer(); await seite.click("[data-a='weiter']");
  pruefe(await seite.evaluate(() => { const R = window.ASTEROIDS; return R.zustand === "flug" && R.lauf.sektor === 2 && R.lauf.stufe === 1 && R.V.kristalle === 77 && R.V.punkte === 4321 && R.V.s.rumpf === 2 && R.V.s.w.salve === 3 && R.lauf.bauart === 1; }), wo + ": Asteroids, Weiterfliegen nach dem Neuladen stimmt nicht");
  if (!handy) await vonDerGroesseUnabhaengig(seite, wo, pruefe, bereit, helfer);
  // Einfache Darstellung für Geräte ohne WebGL2
  await seite.goto(BASIS + "spiele/asteroids/index.html?2d"); await bereit(); await helfer();
  pruefe(await seite.evaluate(() => { const R = window.ASTEROIDS; R.laeuft = false; for (const [s, t, z] of [[0, 1], [1, 4], [2, 2], [3, 4], [4, 4], [5, 4], [6, 4], [0, 2, "birne"], [1, 2, "torlauf"]]) { R.neu(s, t, z); R.V.unverwundbar = true; R.spulen(7, window.PILOT); R.zeichnen(1 / 60); } R.schritt("dock"); R.zeichnen(1 / 60); return window.AST.Grafik.art === "2d"; }), wo + ": Asteroids, einfache Darstellung mit ?2d geht nicht");
  await seite.evaluate(() => localStorage.clear());
}

// Nur einmal nötig, das Ergebnis hängt nicht am Bildschirm; der Ton braucht eine halbe Minute
async function vonDerGroesseUnabhaengig(seite, wo, pruefe, bereit, helfer) {
  // Stand aus der Fassung mit fünf Sektoren: Das Loch war Nummer 4 und ist jetzt Nummer 6
  await seite.evaluate(() => { const w = JSON.parse(localStorage.getItem("asteroids_werft")), l = JSON.parse(localStorage.getItem("asteroids_lauf")); delete w.v; w.sektorMax = 4; delete l.v; l.sektor = 4; l.ab = 4; l.stufe = 0; localStorage.setItem("asteroids_werft", JSON.stringify(w)); localStorage.setItem("asteroids_lauf", JSON.stringify(l)); });
  await seite.reload(); await bereit(); await helfer(); await seite.click("[data-a='weiter']");
  pruefe(await seite.evaluate(() => { const R = window.ASTEROIDS; return R.zustand === "flug" && R.lauf.sektor === 6 && R.lauf.ab === 6 && R.werft.sektorMax === 6 && R.V.station.art === "welle"; }), wo + ": Asteroids, ein Spielstand aus der Fassung mit fünf Sektoren landet am falschen Ort");
  await seite.evaluate(() => { const R = window.ASTEROIDS; R.laeuft = false; });
  // Alle Geräusche und Stücke einmal rechnen (ohne Lautsprecher)
  const stumm = await seite.evaluate(async () => {
    const T = window.AST.Ton, M = window.AST.Musik, k = new OfflineAudioContext(2, 44100 * 3, 44100), aus = []; window.ASTEROIDS.laeuft = false; T.bauen(k); T.pruefen = true; T.laut(0.8, 0.6); M.vonHand = true; M.bereit(k);
    for (const [n, o] of T.namen().map(n => [n, {}]).concat(window.AST.Ausbau.SCHIFFE.map(s => ["schuss", { form: s.form }]), window.AST.Effekte.GESTEIN.map((g, i) => ["bruch", { gr: 2, art: i }]))) try { T.klang(n, o); } catch (e) { aus.push(n + " " + JSON.stringify(o) + ": " + e.message); }
    for (const [n, nr] of [["titel"], ["funk"], ["werft"], ["ende"], ["wurmloch"]].concat(Object.values(window.AST.Sektoren.ZWISCHEN).map(z => [z.musik]), window.AST.Sektoren.SEKTOREN.flatMap(s => [["welle", s.musik], ["boss", s.musik]]))) try { for (let i = 0; i < 3; i++) M.taktVorab(n, nr, 0.9, 0.1 + i * 0.5, i); } catch (e) { aus.push("Stück " + n + (nr === undefined ? "" : nr) + ": " + e.message); }
    const b = (await k.startRendering()).getChannelData(0); let m = 0; for (let i = 0; i < b.length; i++) m = Math.max(m, Math.abs(b[i])); if (!(m > 0.05 && m <= 1.5)) aus.push("Pegel " + m); return aus;
  });
  pruefe(stumm.length === 0, wo + ": Asteroids, Ton: " + stumm.join("; "));
}
