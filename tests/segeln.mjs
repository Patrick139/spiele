// segeln.mjs — Prüfungen für spiele/lernen/segeln, aufgerufen von pruefe.mjs (ohne Browser) und browser.mjs.
// Ohne Browser: Jeder gezeichnete Knoten ist mathematisch der, der danebensteht (Jones-Polynom, locker und in jedem Bild beim Festziehen), die Texte
// passen zu den Schritten; Vorrang in einigen tausend zufälligen Situationen unabhängig nachgerechnet, beim Ausweichen berührt sich nichts;
// die Manöver fahren die richtigen Kurse; Fragen und Antworten sind eindeutig.
import vm from "node:vm";
import { pruefeKnoten } from "../spiele/lernen/segeln/werkzeug/knoten_pruefen.mjs";

export function pruefeSegeln(lies, melde) {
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

// Im Browser: jeder Knoten mit allen Bildern, Vormachen, Drehen, „Drüber oder drunter?“ und Stoppuhr; Vorrang mit Spiel; Windrose und Manöver;
// Bootsteile; jede Art der Fragerunde mit einem Fehler, der am Ende wiederkommt; Zurück-Taste und Lernstand
export async function anspielenSegeln(seite, wo, { pruefe, fehler, BASIS }) {
  const w = wo + ": Segeln, ", geh = async z => { await seite.evaluate(z => { location.hash = z; }, z); await seite.waitForTimeout(40); };
  // Ist auf der Zeichenfläche ein Seil zu sehen (blaues und oranges Stück)?
  const seil = wahl => seite.evaluate(wahl => Array.from(document.querySelectorAll(wahl)).map(c => { const h = document.createElement("canvas"); h.width = 120; h.height = 80; const x = h.getContext("2d", { willReadFrequently: true }); x.drawImage(c, 0, 0, 120, 80); const d = x.getImageData(0, 0, 120, 80).data; let b = 0, o = 0; for (let i = 0; i < d.length; i += 4) { if (d[i + 3] < 200) continue; if (d[i + 2] > d[i] + 50) b++; if (d[i] > d[i + 2] + 110) o++; } return b > 25 && o > 10; }), wahl);
  const rollen = async () => { const h = await seite.evaluate(() => document.documentElement.scrollHeight); for (let y = 0; y < h; y += 500) { await seite.evaluate(y => window.scrollTo(0, y), y); await seite.waitForTimeout(35); } await seite.evaluate(() => window.scrollTo(0, 0)); };
  for (const [z, v] of [["knoten", "knoten"], ["vorrang", "vorrang"], ["manoever", "manoever"], ["ueben", "ueben"], ["", "start"]]) { await seite.click('nav [data-geh="' + z + '"]'); await seite.waitForTimeout(40); pruefe(await seite.evaluate(v => !document.getElementById("v-" + v).hidden && document.querySelector("nav .an") !== null, v), w + "Ansicht " + v + " öffnet nicht"); }
  // mit Bewegung: ein Knoten wird vorgemacht, gedreht und von hinten gezeigt; Pfeiltasten blättern
  await geh("knoten/acht"); await seite.click("#kSpiel"); await seite.waitForTimeout(500);
  pruefe(await seite.evaluate(() => window.SE.knoten().spielt && window.SE.knoten().p > 0 && window.SE.knoten().p < 1), w + "Vormachen läuft nicht an");
  await seite.click("#kSpiel"); await seite.press("body", "ArrowRight"); await seite.waitForFunction(() => window.SE.knoten().p === 1, null, { timeout: 5000 }).catch(() => fehler.push(w + "Pfeiltaste geht nicht zum nächsten Schritt"));
  const k0 = await seite.locator("#kGross").boundingBox(); await seite.mouse.move(k0.x + 100, k0.y + 60); await seite.mouse.down(); await seite.mouse.move(k0.x + 180, k0.y + 62, { steps: 5 }); await seite.mouse.up();
  pruefe(await seite.evaluate(() => Math.abs(window.SE.knoten().dreh - .88) < .1 && document.getElementById("kHinten").textContent === "von vorne"), w + "Ziehen dreht den Knoten nicht");
  await seite.click("#kHinten"); await seite.waitForFunction(() => window.SE.knoten().dreh === 0, null, { timeout: 4000 }).catch(() => fehler.push(w + "„von vorne“ dreht nicht zurück"));
  // ab hier ohne Bewegung (Einstellung des Geräts), dann geht alles sofort
  await seite.emulateMedia({ reducedMotion: "reduce" }); await seite.goto(BASIS + "spiele/lernen/segeln/index.html"); await seite.waitForTimeout(200);
  await seite.click('nav [data-geh="knoten"]'); await rollen(); const liste = await seil("#v-knoten canvas"); pruefe(liste.length === 9 && liste.every(Boolean), w + "Knotenliste: Bild fehlt (" + liste.join() + ")");
  const knoten = await seite.evaluate(() => window.SE.D.knoten.map(k => ({ id: k.id, n: k.schritte.length, fragen: k.wege.length })));
  for (const k of knoten) {
    await seite.click('#v-knoten [data-geh="knoten/' + k.id + '"]'); await rollen(); await seite.waitForTimeout(60);
    const bilder = await seil("#v-knot .schritte canvas"); pruefe(bilder.length === k.n && bilder.every(Boolean) && (await seil("#kGross"))[0], w + k.id + ": Bild fehlt oder ist leer (" + bilder.join() + ")");
    await seite.click("#kSpiel"); await seite.waitForFunction(n => !window.SE.knoten().spielt && window.SE.knoten().p === n, k.n, { timeout: 5000 }).catch(() => fehler.push(w + k.id + ": Vormachen kommt nicht ans Ende"));
    for (let i = k.n; i > 1; i--) await seite.click('[data-akt="kZurueck"]'); pruefe(await seite.evaluate(() => window.SE.knoten().p === 1 && document.getElementById("kNr").textContent === "1"), w + k.id + ": Zurückblättern geht nicht");
    // Drüber oder drunter: beim ersten Knoten zuerst mit einem Fehler (zählt nicht), dann fehlerfrei
    for (const patzer of k.id === "acht" ? [true, false] : [false]) {
      await geh("knoten/" + k.id); await geh("knoten/" + k.id + "/weg");
      for (let i = 0; i < k.fragen; i++) {
        await seite.waitForFunction(i => window.SE.weg().phase === "frage" && window.SE.weg().nr === i, i, { timeout: 5000 });
        const o = await seite.evaluate(() => { const W = window.SE.weg(); return window.SE.wegSoll(W.k, W.liste[W.nr]); }), falsch = patzer && i === 1;
        await seite.click(o !== falsch ? "#wO" : "#wU"); if (falsch) await seite.click('[data-akt="wWeiter"]');
      }
      await seite.waitForFunction(() => window.SE.weg().phase === "fertig", null, { timeout: 5000 }).catch(() => fehler.push(w + k.id + ": „Drüber oder drunter?“ endet nicht"));
      pruefe(await seite.evaluate(([id, patzer]) => !!window.SE.stand().weg[id] === !patzer && window.SE.weg().fehler === (patzer ? 1 : 0), [k.id, patzer]), w + k.id + ": „Drüber oder drunter?“ wird falsch gewertet");
    }
    await geh("knoten");
  }
  // Mit echter Leine: „Nein“ zählt nicht, „Ja“ zählt, beim zehnten Mal ist der Knoten in der Hand
  await geh("knoten/palstek/hand");
  for (let i = 0; i < 11; i++) { await seite.click('[data-akt="hStart"]'); await seite.click('[data-akt="hStopp"]'); if (!i) pruefe((await seil("#hBild"))[0], w + "Vergleichsbild nach der Stoppuhr fehlt"); await seite.click(i ? '[data-akt="hJa"]' : '[data-akt="hNein"]'); }
  pruefe(await seite.evaluate(() => { const h = window.SE.stand().hand.palstek; return h.n === 10 && h.z > 0 && window.SE.BEREICHE.hand()[0] === 1; }), w + "Zählen mit echter Leine stimmt nicht");
  // Vorrang: Übersicht, Ausweichen zeigen, Spiel mit Serie; ein Fehler setzt die Serie zurück
  await geh("vorrang"); await seite.evaluate(() => document.querySelectorAll("#v-vorrang details").forEach(d => { d.open = true; }));
  pruefe(await seite.evaluate(() => document.querySelectorAll("#v-vorrang .regeln svg").length === 10), w + "Vorrangregeln unvollständig"); await seite.click('[data-akt="vZeig"][data-id="luv"]'); await seite.waitForTimeout(60);
  await geh("vorrang/spiel");
  for (let i = 0; i < 14; i++) {
    const soll = await seite.evaluate(() => window.SE.spiel().s.weicht === "ich" ? "weichen" : "halten"), falsch = i === 9; await seite.click('#v-spiel [data-w="' + (falsch ? (soll === "weichen" ? "halten" : "weichen") : soll) + '"]');
    pruefe(await seite.evaluate(falsch => !document.getElementById("sUrteil").hidden && !!document.querySelector("#sUrteil " + (falsch ? ".schlecht" : ".gut")), falsch), w + "Vorrangspiel wertet falsch"); await seite.click("#sWeiter");
  }
  pruefe(await seite.evaluate(() => { const P = window.SE.spiel(); return P.serie === 4 && P.richtig === 13 && window.SE.stand().serie === 9; }), w + "Serie im Vorrangspiel stimmt nicht");
  // Windrose mit Regler und durch Ziehen, jedes Manöver abspielen
  await geh("manoever"); await seite.evaluate(() => document.querySelectorAll("#v-manoever details").forEach(d => { d.open = true; }));
  for (const [grad, name] of [[0, "Im Wind"], [48, "Am Wind"], [270, "Halber Wind"], [140, "Raumer Wind"], [180, "Vor dem Wind"]]) { await seite.evaluate(g => { const r = document.getElementById("roseRegler"); r.value = g; r.dispatchEvent(new Event("input", { bubbles: true })); }, grad); pruefe(await seite.evaluate(n => document.querySelector("#roseText h3").textContent === n, name), w + "Windrose: " + grad + " Grad heißt nicht " + name); }
  const ro = await seite.locator("#rose svg").boundingBox(), mitte = [ro.x + ro.width / 2, ro.y + ro.height * 178 / 340]; await seite.mouse.move(mitte[0], mitte[1] + 60); await seite.mouse.down(); await seite.mouse.move(mitte[0] + 80, mitte[1], { steps: 6 }); await seite.mouse.up();
  pruefe(await seite.evaluate(() => document.querySelector("#roseText h3").textContent === "Halber Wind" && Math.abs(document.getElementById("roseRegler").value - 90) < 4), w + "Windrose lässt sich nicht drehen");
  for (const id of ["wende", "halse", "qwende", "boje", "mob"]) await seite.click('[data-akt="mSpiel"][data-id="' + id + '"]');
  // Boot: jeder Teil leuchtet und wird erklärt
  await geh("boot"); const teile = await seite.evaluate(() => window.SE.D.teile.map(t => t.id)); for (const t of teile) { await seite.click('#bWahl [data-id="' + t + '"]'); pruefe(await seite.evaluate(t => { const T = window.SE.D.teile.find(x => x.id === t); return document.getElementById("bSatz").textContent.startsWith(T.n) && /e37a20/.test(document.getElementById("bBild").innerHTML); }, t), w + "Bootsteil " + t + " leuchtet nicht"); }
  // Fragerunden: jede Art, die dritte Frage absichtlich falsch
  const typen = {};
  for (const art of ["mix", "kn", "vr", "ma", "te", "be", "wi"]) {
    await geh("ueben"); await seite.click('#v-ueben [data-art="' + art + '"]'); await seite.click('#v-ueben [data-akt="runde"]'); await seite.waitForSelector("#v-runde .flaeche"); let n = 0;
    for (; n < 30; n++) {
      const f = await seite.evaluate(() => { const R = window.SE.runde(), q = !R.ende && R.fragen[R.nr]; return q ? { typ: q.typ, richtig: q.wahl ? q.wahl.indexOf(q.richtig) : q.richtig, wahl: q.wahl ? q.wahl.length : 0, verschieden: q.wahl ? new Set(q.wahl.map(x => x.id || x)).size : 0 } : null; }); if (!f) break;
      const falsch = n === 2; typen[f.typ] = 1;
      if (f.typ === "vor") await seite.click('#v-runde [data-w="' + ((f.richtig === "weichen") !== falsch ? "weichen" : "halten") + '"]');
      else if (f.typ === "folge") { if (falsch) await seite.click('#v-runde [data-j="1"]'); for (let j = 0; j < f.wahl; j++) await seite.click('#v-runde [data-j="' + j + '"]'); }
      else { pruefe(f.wahl === (f.typ === "falsch" ? 2 : 4) && f.verschieden === f.wahl && f.richtig >= 0, w + "Antworten unbrauchbar bei " + f.typ); if (f.typ === "name") pruefe((await seil("#fBild"))[0], w + "Bild in der Frage fehlt"); await seite.click('#v-runde [data-i="' + (falsch ? (f.richtig + 1) % f.wahl : f.richtig) + '"]'); }
      pruefe(await seite.evaluate(falsch => { const u = document.getElementById("rUrteil"); return !u.hidden && !!u.querySelector(falsch ? ".schlecht" : ".gut") && !/undefined/.test(u.textContent); }, falsch), w + "Runde " + art + ": Frage " + (n + 1) + " (" + f.typ + ") falsch gewertet");
      const zuBreit = await seite.evaluate(() => document.documentElement.scrollWidth - window.innerWidth); pruefe(zuBreit <= 0, w + "Frage " + f.typ + " ist " + zuBreit + " px zu breit"); await seite.click("#rWeiter");
    }
    pruefe(n === 11 && await seite.evaluate(() => { const R = window.SE.runde(); return R.ende && R.richtig === 9 && R.erste === 10; }), w + "Runde " + art + " endet nicht nach zehn Fragen und einer Wiederholung (" + n + ")");
  }
  // jede Fragenart muss sich auch einzeln zeigen lassen (in den Runden kommt zufällig nicht immer jede dran)
  for (const typ of ["name", "zweck", "falsch", "vor", "kurs", "folge", "teil", "tippe", "sinn", "wort", "wis"]) { await seite.evaluate(t => window.SE.probe(t), typ); await seite.waitForTimeout(40); pruefe(await seite.evaluate(t => window.SE.runde().fragen[0].typ === t && document.querySelectorAll("#v-runde .flaeche button").length >= 2 && document.getElementById("rWeiter").hidden, typ), w + "Frage " + typ + " wird nicht gezeigt"); if (typ === "falsch") { const b = await seil("#v-runde .bilder canvas"); pruefe(b.length === 2 && b.every(Boolean), w + "Bilder „richtig oder falsch gelegt“ fehlen"); } }
  // Zurück-Taste führt vom Knoten zur Liste; Lernstand ist gespeichert und zählt am Start
  await geh("knoten"); await seite.click('#v-knoten [data-geh="knoten/klampe"]'); await seite.goBack(); await seite.waitForTimeout(80); pruefe(await seite.evaluate(() => !document.getElementById("v-knoten").hidden), w + "Zurück-Taste führt nicht zur Knotenliste");
  await seite.reload(); await geh("");
  pruefe(await seite.evaluate(() => { const S = window.SE.stand(), P = window.SE.punkte(); return Object.keys(S.weg).length === 9 && Object.keys(S.k).length > 30 && P >= 12 && document.getElementById("rangName").textContent === window.SE.rang(P).n && document.querySelectorAll("#v-start .fz").length === 8; }), w + "Lernstand oder Rang stimmt nach dem Neuladen nicht");
  await seite.evaluate(() => localStorage.removeItem("segeln_v1"));
}
