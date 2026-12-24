// flitzer_regeln.mjs — Mini-Flitzer ohne Browser: wird von pruefe.mjs aufgerufen (einzeln: node tests/flitzer_regeln.mjs).
// Prüft jede Strecke (Kurven nicht zu eng, Bahnen berühren sich nicht, Kisten auf der Straße, alles im Zimmer), lässt die Computer auf jeder
// Strecke in jeder Stärke Rennen fahren (jeder kommt ins Ziel, stärker heißt schneller), probiert jedes Extra aus, spielt „ein Bild für alle“
// bis zum Sieg, vergleicht zwei verbundene Rennen und sieht nach, ob es zu jedem Zimmer die Lieder gibt. Dazu das Fahrgefühl: Autos wenden
// schnell und rutschen kaum, und ein nachgestellter Mensch (flitzer_mensch.mjs) kommt ohne viele Wandberührungen durch jedes Zimmer.
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";
import { wende, mittel } from "./flitzer_mensch.mjs";

export function flitzerRegeln(lies, melde) {
  const k = { console, Math, Float32Array, Uint8Array, performance }; vm.createContext(k);
  for (const d of ["spiele/lieder.js", ...["strecken", "fahrzeuge", "physik", "ki", "ton", "netz"].map(n => "spiele/flitzer/js/" + n + ".js")]) vm.runInContext(lies(d), k, { filename: d });
  const { STRECKEN, FAHRZEUGE, RENNEN, TON, NETZ, LIEDER } = vm.runInContext("({ STRECKEN, FAHRZEUGE, RENNEN, TON, NETZ, LIEDER })", k);
  const ids = FAHRZEUGE.liste.map(f => f.id), wo = "Mini-Flitzer";
  const feld = (art, n = 5) => ids.slice(0, n).map((f, i) => ({ name: "Auto " + i, fahrzeug: f, farbe: "#fff", art: typeof art === "string" ? art : art[i], stufe: "mittel" }));
  const fahre = (R, sek, bed) => { for (let t = 0; t < sek; t += 1 / 60) { if (bed && bed()) return true; R.schritt(1 / 60); R.merk = (R.merk || []).concat(R.ev.map(e => e.a)); R.ev.length = 0; } return !bed || bed(); };

  // ---------- Strecken ----------
  if (STRECKEN.liste.length < 6) melde(wo, "weniger als sechs Strecken");
  STRECKEN.liste.forEach(D => {
    const S = STRECKEN.bauen(D.id), n = S.n, ort = wo + ", " + D.name, abst = (i, j) => Math.hypot(S.x[i] - S.x[j], S.y[i] - S.y[j]); let eng = 1e9, nah = 1e9;
    if (!D.name || !D.text) melde(ort, "Name oder Hinweis fehlt");
    if (abst(0, n - 1) > STRECKEN.DS * 1.6) melde(ort, "Strecke ist nicht geschlossen");
    for (let i = 0; i < n; i++) {
      const a = (i + n - 6) % n, b = (i + 6) % n, w = Math.abs(STRECKEN.winkel(Math.atan2(S.y[b] - S.y[i], S.x[b] - S.x[i]) - Math.atan2(S.y[i] - S.y[a], S.x[i] - S.x[a]))); if (w > 0.01) eng = Math.min(eng, 6 * STRECKEN.DS / w);
      if (S.x[i] < S.lim || S.y[i] < S.lim || S.x[i] > STRECKEN.W - S.lim || S.y[i] > STRECKEN.H - S.lim) { melde(ort, "Straße ragt bei Stelle " + i + " aus dem Zimmer"); break; }
      for (let j = i + 40; j < n && j < i + n - 40; j += 2) if (S.ebene[i] === S.ebene[j] && !(D.bruecke && abst(i, j) < 400 && [i, j].some(q => S.ebene[(q + 12) % n] || S.ebene[(q + n - 12) % n] || S.ebene[q]))) nah = Math.min(nah, abst(i, j));
    }
    if (eng < 115) melde(ort, "Kurve zu eng (Radius " + Math.round(eng) + ")");
    if (nah < S.lim * 2 + 12) melde(ort, "zwei Straßenstücke kommen sich zu nahe (" + Math.round(nah) + ", nötig " + Math.round(S.lim * 2 + 12) + ")");
    S.kisten.forEach((q, i) => { if (Math.abs(q.d) > S.breite) melde(ort, "Kiste " + i + " steht neben der Straße"); });
    if (!S.kisten.length) melde(ort, "keine Kisten");
    S.rampen.forEach(r => { for (let i = 1; i <= (r.loch ? 23.5 : 15); i++) if (Math.abs(S.kr[Math.floor(r.i + i) % n]) > 0.0021) { melde(ort, "Schanze bei " + (r.i / n * 100).toFixed(1) + " %: Man fliegt in eine Kurve (gerade sind nur " + i * STRECKEN.DS + ")"); break; } });
    // Musik: jedes genannte Lied gibt es, und es lässt sich setzen
    (TON.LIED[D.id] || []).forEach(l => { if (!LIEDER.finde(l[0])) melde(ort, "Lied „" + l[0] + "“ gibt es in lieder.js nicht"); });
    const p = TON.partitur(D.id); if (!p || p.some(t => t.P.length < 60 || t.P.some(x => !(x.t >= 0)))) melde(ort, "Musik fehlt oder ist unvollständig");
  });

  // ---------- Fahrzeuge ----------
  FAHRZEUGE.liste.forEach(f => { if (!f.name || !f.kurz || !f.kann || !f.punkte || [f.tempo, f.zug, f.griff, f.dreh, f.masse].some(z => !(z > 0))) melde(wo, "Fahrzeug " + f.id + " ist unvollständig"); });

  // ---------- Fahrgefühl ----------
  const G = { STRECKEN, FAHRZEUGE, RENNEN };
  FAHRZEUGE.liste.forEach(f => { const w = wende(G, f.id); if (w.t > 0.36 || w.weit > 95 || w.quer > 20) melde(wo, f.name + " lenkt schwammig: 90° in " + w.t.toFixed(2) + " s, " + Math.round(w.weit) + " weit hinausgetragen, " + Math.round(w.quer) + "° quer (höchstens 0,36 s, 95 und 20°)"); });
  // Die Leine am Finger: Wer nach rechts fährt und dann 1 cm (54 Punkte) gerade nach oben zieht, will nach oben und nicht schräg
  { const f = { ox: 0, oy: 0 }; RENNEN.leine(f, RENNEN.ZEIGEN.leine, 0); let w = 0; for (let y = 1; y <= 54; y++) w = RENNEN.leine(f, RENNEN.ZEIGEN.leine, -y); if (w > -75 * Math.PI / 180) melde(wo, "1 cm Ziehen nach oben ergibt nur " + Math.round(-w * 180 / Math.PI) + "° statt rund 90°"); if (RENNEN.leine({ ox: 0, oy: 0 }, 3, 0) !== null) melde(wo, "Schon das Auflegen des Fingers lenkt"); }
  const mensch = [["ziehen", "normal", 2.6, false], ["ziehen", "kind", 4, true], ["tippen", "geuebt", 3.6, false]].map(([art, wer, grenze, hilfe]) => { const m = mittel(G, { art, wer, hilfe }); if (m.ohneZiel) melde(wo, "Mensch (" + art + ", " + wer + "): " + m.ohneZiel + " von " + m.n + " Rennen enden nicht im Ziel"); if (m.wand > grenze) melde(wo, "Mensch (" + art + ", " + wer + "): " + m.wand.toFixed(1) + " Wandberührungen je Rennen, höchstens " + grenze); return m.wand.toFixed(1); });
  // Genau von vorn gegen ein festes Hindernis, der Finger zeigt stur die Straße entlang: Das Auto kommt trotzdem vorbei
  STRECKEN.liste.forEach(D => STRECKEN.bauen(D.id).pfosten.forEach(o => [-6, 0, 6].forEach(d => {
    const R = RENNEN.neu(D.id, [{ name: "a", fahrzeug: "rettung", farbe: "#fff", art: "mensch" }], { saat: 1, extras: false }), a = R.autos[0], S = R.S, i = o.i - 25, p = S.punkt(i, o.d + d); R.phase = "lauf"; R.t = 1; a.roh.gas = 1; Object.assign(a, { x: p.x, y: p.y, w: p.w, vx: Math.cos(p.w) * 300, vy: Math.sin(p.w) * 300, i, k: Math.round(i), weg: i, stillWeg: i });
    let t = 0; while (t < 5 && a.weg < o.i + 8) { const z = S.punkt(a.i + 8, 0); a.roh.ziel = Math.atan2(z.y - a.y, z.x - a.x); R.schritt(1 / 60); t += 1 / 60; } if (a.weg < o.i + 8) melde(wo + ", " + D.name, "Auto bleibt am Hindernis hängen");
  })));

  // ---------- Rennen der Computer ----------
  let rennen = 0, sek = 0;
  STRECKEN.liste.forEach(D => {
    const mittel = {};
    ["leicht", "mittel", "schwer"].forEach(stufe => {
      let zeit = 0, zahl = 0;
      for (let r = 0; r < 2; r++) {
        const R = RENNEN.neu(D.id, [0, 1, 2, 3, 4].map(j => ({ name: "K" + j, fahrzeug: ids[(r * 5 + j * 3) % 8], farbe: "#fff", art: "ki", stufe })), { runden: 3, saat: r + 3 }), ort = wo + ", " + D.name + " (" + stufe + ", Rennen " + (r + 1) + ")"; let daneben = 0;
        while (R.phase !== "ende" && R.t < 200) { R.schritt(1 / 60); R.ev.length = 0; R.autos.forEach(a => { if (!(a.x > -1e4 && a.x < 1e4 && a.y > -1e4)) daneben = 1e9; else if (a.fall <= 0 && a.z <= 0 && Math.abs(a.d) > R.S.lim + 30) daneben++; }); }
        rennen++; sek += R.t; const spaet = R.autos.filter(a => !a.zeit); if (spaet.length) melde(ort, spaet.length + " Autos kommen nicht ins Ziel"); if (daneben > 20) melde(ort, "Autos fahren außerhalb der Begrenzung");
        if (R.autos.map(a => a.platz).sort().join() !== "1,2,3,4,5") melde(ort, "Plätze stimmen nicht: " + R.autos.map(a => a.platz)); R.autos.forEach(a => { if (a.zeit) { zeit += a.zeit; zahl++; } if (a.zeiten.length !== 3) melde(ort, "Rundenzeiten fehlen"); });
      }
      mittel[stufe] = zeit / (zahl || 1);
    });
    if (!(mittel.leicht > mittel.mittel && mittel.mittel > mittel.schwer)) melde(wo + ", " + D.name, "stärkere Gegner sind nicht schneller: " + JSON.stringify(mittel));
    if (mittel.mittel < 45 || mittel.mittel > 100) melde(wo + ", " + D.name, "ein Rennen dauert " + Math.round(mittel.mittel) + " s (gedacht ist rund eine Minute)");
  });

  // ---------- Extras ----------
  // zwei Autos hintereinander auf freier Bahn, das hintere oder das vordere benutzt ein Extra
  const probe = () => { const R = RENNEN.neu("garten", feld(["mensch", "mensch"], 2), { saat: 4, reihe: [1, 0] }); fahre(R, 3.5); R.streu.length = 0; [[0, 60], [1, 72]].forEach(([nr, i]) => { const a = R.autos[nr], p = R.S.punkt(i, 0); Object.assign(a, { x: p.x, y: p.y, w: p.w, i, k: i, weg: i, d: 0, vx: Math.cos(p.w) * 200, vy: Math.sin(p.w) * 200, schutz: 0 }); a.roh.gas = 1; }); return R; };
  const nimm = (R, nr, was) => { R.autos[nr].extra = was; R.autos[nr].roh.extra = true; R.schritt(1 / 60); R.autos[nr].roh.extra = false; };
  { const R = probe(), Q = probe(); nimm(R, 0, "turbo"); fahre(R, 0.6); fahre(Q, 0.6 + 1 / 60); if (!(R.autos[0].tempo > Q.autos[0].tempo + 60)) melde(wo, "Turbo schiebt nicht an (" + Math.round(R.autos[0].tempo) + " statt " + Math.round(Q.autos[0].tempo) + ")"); }
  { const R = probe(); nimm(R, 0, "murmel"); if (!fahre(R, 4, () => R.autos[1].schleuder > 0)) melde(wo, "Murmel trifft den Vordermann nicht"); }
  { const R = probe(); R.autos[1].schild = 8; nimm(R, 0, "murmel"); fahre(R, 4, () => R.autos[1].schild <= 0); if (R.autos[1].schleuder > 0 || !R.merk.includes("blaseWeg")) melde(wo, "Seifenblase schützt nicht vor der Murmel"); }
  { const R = probe(); nimm(R, 1, "kaugummi"); if (R.gummis.length !== 1 || !fahre(R, 3, () => R.autos[0].kleb > 0)) melde(wo, "Kaugummi klebt nicht"); }
  { const R = probe(); nimm(R, 0, "schrumpf"); if (!(R.autos[1].klein > 0) || R.autos[0].klein > 0) melde(wo, "Schrumpfstrahl wirkt nicht auf die anderen"); }
  { const R = probe(), v = Math.hypot(R.autos[1].vx, R.autos[1].vy); nimm(R, 0, "hupe"); if (!(Math.hypot(R.autos[1].vx, R.autos[1].vy) > v + 80)) melde(wo, "Riesenhupe bläst niemanden weg"); }
  { const R = probe(); nimm(R, 0, "blase"); if (!(R.autos[0].schild > 0)) melde(wo, "Seifenblase umhüllt das eigene Auto nicht"); }

  // ---------- Ein Bild für alle ----------
  { const R = RENNEN.neu("kinderzimmer", feld("ki", 4), { modus: "ko", saat: 6 }); let runden = 0;
    for (let t = 0; t < 400 && R.phase !== "ende"; t += 1 / 60) { R.schritt(1 / 60); if (R.ev.some(e => e.a === "punkt")) runden++; R.ev.length = 0; if (R.phase === "lauf" && R.koWarte <= 0) { const v = R.autos.filter(a => !a.raus).sort((a, b) => b.weg - a.weg)[0]; RENNEN.koPruefen(R, { x: v.x, y: v.y, b: 420, h: 420 }); } }
    const p = R.autos.map(a => a.punkte); if (R.phase !== "ende" || Math.max(...p) !== R.punkteZiel || p.reduce((s, x) => s + x, 0) !== runden) melde(wo, "„Ein Bild für alle“ geht nicht bis zum Sieg (Punkte " + p + ", Runden " + runden + ")"); }

  // ---------- Zwei verbundene Rennen: jedes Gerät rechnet sein Auto, das andere zeigt es an derselben Stelle ----------
  { const A = RENNEN.neu("bad", feld(["ki", "fern"], 2), { saat: 8 }), B = RENNEN.neu("bad", feld(["fern", "ki"], 2), { saat: 8 }); let fern = 0, zahl = 0; A.melde = m => NETZ.anwenden(B, JSON.parse(JSON.stringify(m))); B.melde = m => NETZ.anwenden(A, JSON.parse(JSON.stringify(m)));
    for (let i = 0; i < 60 * 100 && !(A.autos.every(a => a.fertig) && B.autos.every(a => a.fertig)); i++) { A.schritt(1 / 60); B.schritt(1 / 60); A.ev.length = B.ev.length = 0; if (i % 3 === 0) { NETZ.entpacke(B, JSON.parse(JSON.stringify(NETZ.packe(A.autos[0])))); NETZ.entpacke(A, JSON.parse(JSON.stringify(NETZ.packe(B.autos[1])))); }
      if (A.t > 1 && !A.autos[0].fertig && !(A.autos[0].fall > 0)) { fern += Math.hypot(A.autos[0].x - B.autos[0].x, A.autos[0].y - B.autos[0].y); zahl++; } }
    if (!A.autos.every(a => a.zeit) || A.autos.some((a, i) => Math.abs(a.zeit - B.autos[i].zeit) > 0.05 || a.platz !== B.autos[i].platz)) melde(wo, "verbundene Rennen enden verschieden: " + JSON.stringify([A, B].map(R => R.autos.map(a => [a.zeit, a.platz])))); if (fern / zahl > 14) melde(wo, "verbundene Rennen: Autos stehen im Mittel " + Math.round(fern / zahl) + " Einheiten auseinander"); }
  return "Mini-Flitzer: " + STRECKEN.liste.length + " Strecken, " + ids.length + " Autos, " + rennen + " Rennen der Computer durchgerechnet (im Mittel " + Math.round(sek / rennen) + " s), alle Extras ausprobiert; ein Mensch berührt die Wand je Rennen " + mensch[0] + "-mal (ziehen), " + mensch[1] + "-mal (Kind mit Fahrhilfe), " + mensch[2] + "-mal (Tasten)";
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const wurzel = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), fehler = [], t = Date.now();
  console.log(flitzerRegeln(p => fs.readFileSync(path.join(wurzel, p), "utf8"), (o, w) => fehler.push(o + ": " + w)) + " (" + ((Date.now() - t) / 1000).toFixed(1) + " s)");
  if (fehler.length) { console.error(fehler.length + " Fehler:\n- " + fehler.join("\n- ")); process.exit(1); }
}
