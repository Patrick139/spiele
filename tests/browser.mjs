// browser.mjs — startet jede Seite im Browser (PC- und Handygröße) und spielt die Lernprogramme kurz an.
// Braucht das Paket playwright:  cd tests && npm install --no-save --no-package-lock playwright && npx playwright install chromium
// Aufruf im Hauptverzeichnis:    node tests/browser.mjs      (eigener Chrome: CHROME=/usr/bin/google-chrome node tests/browser.mjs)
// Es zählt als Fehler: Meldung in der Konsole, Fehler im Skript, nicht ladbare Datei, Seite breiter als der Bildschirm.
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ART = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".mp3": "audio/mpeg" };
const server = http.createServer((anfrage, antwort) => {
  let p = decodeURIComponent(anfrage.url.split("?")[0]); if (p.endsWith("/")) p += "index.html";
  const datei = path.join(WURZEL, path.normalize(p));
  if (!datei.startsWith(WURZEL) || !fs.existsSync(datei) || fs.statSync(datei).isDirectory()) { antwort.writeHead(404); antwort.end(); return; }
  antwort.writeHead(200, { "Content-Type": ART[path.extname(datei)] || "application/octet-stream" }); fs.createReadStream(datei).pipe(antwort);
});
await new Promise(fertig => server.listen(0, "127.0.0.1", fertig));
const BASIS = "http://127.0.0.1:" + server.address().port + "/";

const SEITEN = ["index.html", "spiele/snake/index.html", "spiele/asteroids/index.html", "spiele/dungeon/index.html", "spiele/schiessbude/index.html",
  "spiele/lernen/index.html", "spiele/lernen/noten/index.html", "spiele/lernen/koreanisch/index.html", "spiele/gitarre/index.html", "spiele/liederbuch/index.html"];
const fehler = [];
const pruefe = (bedingung, text) => { if (!bedingung) fehler.push(text); };

// ---------- Anspielen der Lernprogramme über ihre Test-Zugänge ----------
const ANSPIELEN = {
  "spiele/gitarre/index.html": async (seite, wo) => {
    for (const modus of ["griff", "noten", "akk", "theo"]) {
      await seite.click('#modi [data-modus="' + modus + '"]');
      const ok = await seite.evaluate(() => {
        const G = window.GITARRE; let gut = 0;
        for (let i = 0; i < 12; i++) {
          const A = G.Z.aufg;
          if (G.Z.modus === "griff") { if (A.typ === "wo") G.wo(G.STIMMUNG[A.s] + A.f, A.s, A.f); else G.name(A.pc, null); }
          else if (G.Z.modus === "noten") { const l = G.lagen(A.e.m, G.Z.brettBis)[0]; G.note(A.e.m, l.s, l.f); }
          else if (G.Z.modus === "akk") G.akk(A.ziel, null);
          else if (A.typ === "nah") G.nah(G.STIMMUNG[A.s] + A.f2, A.s, A.f2);
          else G.theo(A.typ === "hg" ? A.schritt : A.ziel, null);
          if (document.getElementById("rueck").className === "gut") gut++;
          G.Z.wiederhole = null; G.neu();
        }
        return gut;
      });
      pruefe(ok === 12, wo + ": Gitarre " + modus + " wertet richtige Antworten nicht als richtig (" + ok + " von 12)");
    }
    // Start: Lernweg mit zehn Schritten, abhaken, jeder Knopf führt irgendwohin
    await seite.click('#modi [data-modus="start"]');
    pruefe(await seite.evaluate(() => document.querySelectorAll("#weg .schritt").length === window.GITARRE.WEG.length && document.querySelectorAll("#kurz button").length === 3 && document.getElementById("brettBox").classList.contains("weg")), wo + ": Gitarre, Startseite unvollständig");
    pruefe(await seite.evaluate(() => { const G = window.GITARRE, h = document.getElementById("eingangHinweis"), r = [document.querySelectorAll("#anschluss ol.schritte li").length === 7];
      G.eingangHinweis("Scarlett Solo USB Analog Stereo"); r.push(!h.classList.contains("weg")); G.eingangHinweis("Eingebautes Mikrofon"); r.push(h.classList.contains("weg")); return r.every(Boolean); }), wo + ": Gitarre, Anleitung zum Anschließen oder Scarlett-Hinweis fehlt");
    await seite.click("#weg .schritt:nth-child(2) .nr");
    pruefe(await seite.evaluate(() => document.querySelectorAll("#weg .schritt.fertig").length === 1 && /1 von/.test(document.getElementById("wegStand").textContent)), wo + ": Gitarre, Schritt lässt sich nicht abhaken");
    await seite.click("#weg .schritt:nth-child(2) .nr");
    const ziele = await seite.evaluate(() => { const G = window.GITARRE, schlecht = []; G.WEG.forEach(s => s.k.forEach(k => { try { G.modus("start"); k[1](); if (G.Z.modus === "start" && s.id !== "stimmen") schlecht.push(s.id + "/" + k[0]); } catch (e) { schlecht.push(s.id + "/" + k[0] + ": " + e.message); } })); document.getElementById("gitPanel").classList.add("weg"); return schlecht; });
    pruefe(ziele.length === 0, wo + ": Gitarre, Lernweg-Knopf führt nicht ans Ziel: " + ziele.join(", "));
    // Stimmgerät ohne Mikrofon: sechs Saitenknöpfe und „Auto“, Anweisung je nach Abweichung, Schließen
    await seite.click("#gitKnopf");
    pruefe(await seite.evaluate(() => !document.getElementById("gitPanel").classList.contains("weg") && document.querySelectorAll("#stimmSaiten button").length === 7 && /Verbinden/.test(document.getElementById("stimmRat").textContent)), wo + ": Gitarre, Stimmgerät unvollständig");
    await seite.click('#stimmSaiten button[data-s="1"]');
    pruefe(await seite.evaluate(() => window.GITARRE.ST.saite === 1 && document.querySelector('#stimmSaiten button[data-s="1"]').classList.contains("an") && document.getElementById("stimmTon").textContent === "A-Saite"), wo + ": Gitarre, Saite im Stimmgerät lässt sich nicht wählen");
    const rat = await seite.evaluate(() => { const G = window.GITARRE, lies = () => document.getElementById("stimmRat").textContent + " | " + document.getElementById("stimmInfo").textContent, r = {};
      G.stimmZeige(45 - 0.3, 1); r.tief = lies(); G.stimmZeige(45 + 0.2, 2); r.hoch = lies(); G.stimmZeige(45 - 1.6, 3); r.viel = lies(); G.stimmZeige(40.02, 4); r.fremd = lies();
      G.stimmZeige(45.02, 5); G.stimmZeige(45.01, 5.6); r.gut = lies(); r.haken = !!G.ST.fertig[1] && /stimmt/.test(document.querySelector('#stimmSaiten button[data-s="1"]').textContent);
      document.querySelector('#stimmSaiten button[data-s="-1"]').click(); G.stimmZeige(64.1, 7); r.auto = document.getElementById("stimmTon").textContent + " " + lies(); return r; });
    pruefe(/zu tief.*höher/.test(rat.tief) && /-30 Cent/.test(rat.tief) && /zu hoch.*tiefer/.test(rat.hoch) && /viel zu tief/.test(rat.viel) && /Halbtöne/.test(rat.viel) && /klingt nach der E-Saite/.test(rat.fremd) && /stimmt/.test(rat.gut) && rat.haken && /^e-Saite zu hoch/.test(rat.auto),
      wo + ": Gitarre, Stimmgerät gibt die falsche Anweisung: " + JSON.stringify(rat));
    // Tonerkennung mit künstlicher Saite: schwacher Grundton und Rauschen wie über ein Handy-Mikrofon; nur Rauschen darf keinen Ton ergeben
    const erk = await seite.evaluate(() => { const G = window.GITARRE, sr = 48000, n = 8192, schlecht = []; let saat = 3;
      const zufall = () => { saat = (saat * 1664525 + 1013904223) >>> 0; return saat / 4294967296; }, gauss = () => Math.sqrt(-2 * Math.log(zufall() + 1e-12)) * Math.cos(6.2832 * zufall());
      const klang = (f0, rausch) => { const x = new Float32Array(n); let p = 0;
        for (let k = 1; k <= 10; k++) { const f = k * f0, d = (f / 200) * (f / 200), amp = d / Math.sqrt(1 + d * d) / k, ph = zufall() * 6.28; for (let i = 0; i < n; i++) x[i] += amp * Math.sin(6.2832 * f * i / sr + ph); }
        for (let i = 0; i < n; i++) p += x[i] * x[i]; p = Math.sqrt(p / n); for (let i = 0; i < n; i++) x[i] += rausch * p * gauss(); return x; };
      G.STIMMUNG.forEach(m => [-20, 0, 15].forEach(cent => { const soll = 440 * Math.pow(2, (m - 69 + cent / 100) / 12);
        const e = G.grundton(klang(soll, 0.7), sr, 55, 500, 0.45, 4, 1000), ab = e.f ? 1200 * Math.log2(e.f / soll) : 999;
        if (Math.abs(ab) > 4 || e.klar < 0.88) schlecht.push("Stimmgerät " + m + "/" + cent + ": " + ab.toFixed(1) + " Cent, klar " + e.klar.toFixed(2));
        const s = G.grundton(klang(soll, 0.4).subarray(4096), sr, 70, 1500, 0.2, 2, 2500); if (!s.f || Math.abs(1200 * Math.log2(s.f / soll)) > 15) schlecht.push("Spiel " + m + "/" + cent); }));
      for (let i = 0; i < 20; i++) { const x = new Float32Array(n); for (let k = 0; k < n; k++) x[k] = 0.02 * gauss(); if (G.grundton(x, sr, 55, 500, 0.45, 4, 1000).f || G.grundton(x.subarray(4096), sr, 70, 1500, 0.2, 2, 2500).f) schlecht.push("Ton im Rauschen erkannt"); }
      return schlecht; });
    pruefe(erk.length === 0, wo + ": Gitarre, Tonerkennung: " + erk.slice(0, 4).join("; "));
    await seite.click("#stimmZu");
    pruefe(await seite.evaluate(() => document.getElementById("gitPanel").classList.contains("weg")), wo + ": Gitarre, Stimmgerät schließt nicht");
    // Spielen mit echter Gitarre, nachgestellt: künstliche Klänge laufen Fenster für Fenster durch die Auswertung.
    // Eine lange nachklingende Saite zählt einmal (auch wenn beim Ausklingen die Oktave übrig bleibt), neu gezupft zählt sie wieder.
    const gehoert = await seite.evaluate(() => {
      const G = window.GITARRE, SR = 48000;
      const lauf = (sek, teile) => {                       // teile: [Beginn in s, Ton, Art]; "lang" klingt nach, "kurz" endet beim nächsten Ton
        const n = sek * SR, x = new Float32Array(n); let saat = 11;
        const zufall = () => { saat = (saat * 1664525 + 1013904223) >>> 0; return saat / 4294967296; }, gauss = () => Math.sqrt(-2 * Math.log(zufall() + 1e-12)) * Math.cos(6.2832 * zufall());
        teile.forEach(([start, m, art], nr) => {
          const f0 = 440 * Math.pow(2, (m - 69) / 12), i0 = Math.round(start * SR), ende = art === "kurz" && teile[nr + 1] ? Math.round(teile[nr + 1][0] * SR) : n;
          for (let k = 1; k <= 30 && k * f0 < 6000; k++) {
            const f = k * f0 * Math.sqrt(1 + 0.00005 * k * k), ph = zufall() * 6.28, lang = art === "lang", ab = lang ? (k === 1 ? 1.6 : k % 2 || k > 4 ? 2.2 + 0.25 * k : 0.35) : 0.7 + 0.3 * k, amp = 0.2 / k * (lang && k === 2 ? 1.6 : 1);
            for (let i = 0; i0 + i < ende; i++) { const z = i / SR; x[i0 + i] += amp * Math.exp(-ab * z) * Math.min(1, i / 150) * Math.min(1, (ende - i0 - i) / 600) * (1 + (lang ? 0.3 : 0) * Math.sin(6.2832 * 2.7 * z + k)) * Math.sin(6.2832 * f * z + ph); }
          }
        });
        for (let i = 0; i < n; i++) x[i] += 0.0008 * gauss();
        const neu = () => Object.assign(G.GIT, { rausch: 0.003, hRausch: 0.001, hoehen: [], anschlagZeit: -9, vorher: 0, stabil: 0, stabilSeit: 0, still: 0, letzt: 0, gemeldet: null, armiert: true, ereignisse: [] });
        neu(); const f = new Float32Array(8192);
        for (let ende = 8192; ende <= n; ende += 800) { f.set(x.subarray(ende - 8192, ende)); let q = 0; for (let i = 6144; i < 8192; i++) q += f[i] * f[i]; G.gitAuswerten(f, Math.sqrt(q / 2048), 1e6 + ende / SR, SR, null); }
        const r = G.GIT.ereignisse.map(e => e.ton).join(" "); neu(); return r;
      };
      G.modus("griff");
      return { lang: lauf(8, [[1, 40, "lang"]]), hoch: lauf(5, [[1, 64, "lang"]]), neu: lauf(7, [[1, 40, "lang"], [2.6, 40, "lang"], [4.2, 40, "lang"]]), wechsel: lauf(8, [[1, 40, "lang"], [3, 45, "kurz"], [5, 40, "lang"]]),
        gleich: lauf(6, [0, 1, 2, 3, 4, 5].map(i => [1 + i * 0.7, 43, "kurz"])), folge: lauf(7, [0, 1, 2, 3, 4, 5, 6, 7].map(i => [1 + i * 0.6, [40, 43, 45, 47][i % 4], "kurz"])) };
    });
    pruefe(gehoert.lang === "40" && gehoert.hoch === "64" && gehoert.neu === "40 40 40" && gehoert.wechsel === "40 45 40" && gehoert.gleich === "43 43 43 43 43 43" && gehoert.folge === "40 43 45 47 40 43 45 47",
      wo + ": Gitarre, gespielte Töne werden falsch gezählt: " + JSON.stringify(gehoert));
    // Klavier <-> Gitarre: Taste zeigt Stellen, Stelle zeigt Taste, Akkord auf beiden
    await seite.click('#modi [data-modus="bruecke"]');
    await seite.click('#tasten [data-m="55"]');
    pruefe(await seite.evaluate(() => document.querySelectorAll("#marken .punkt").length === 2 && document.querySelector('#tasten [data-m="55"]').classList.contains("an") && /G-Saite/.test(document.getElementById("brText").textContent)), wo + ": Gitarre, Taste zeigt die Stellen auf dem Griffbrett nicht");
    await seite.click('#brett .zelle[data-s="4"][data-f="1"]');
    pruefe(await seite.evaluate(() => document.querySelector('#tasten [data-m="60"]').classList.contains("an")), wo + ": Gitarre, Stelle auf dem Griffbrett zeigt die Taste nicht");
    await seite.click("#brAkk button:nth-child(1)");
    pruefe(await seite.evaluate(() => document.querySelectorAll("#tasten .an").length === 5 && document.querySelectorAll("#marken .punkt").length === 5), wo + ": Gitarre, Akkord auf Klaviatur und Griffbrett stimmt nicht");
    // Akkorde: Wechsel im Takt läuft und hält an; nachschlagen: jeder Griff bekommt Bild und Beschreibung
    await seite.click('#modi [data-modus="akk"]');
    await seite.click("#wFolgen button:nth-child(6)"); await seite.click("#wTempi button:nth-child(4)"); await seite.click("#wSchlaege button:nth-child(3)");
    await seite.click("#wStart"); await seite.waitForTimeout(1500);
    pruefe(await seite.evaluate(() => window.GITARRE.W.laeuft && window.GITARRE.W.schlag >= 2 && !!document.querySelector("#wJetzt svg") && document.querySelectorAll("#wZaehler i").length === 2), wo + ": Gitarre, Wechsel im Takt läuft nicht");
    await seite.click("#wStart");
    pruefe(await seite.evaluate(() => !window.GITARRE.W.laeuft), wo + ": Gitarre, Wechsel im Takt hält nicht an");
    await seite.click("#wFolgen button:nth-child(1)"); await seite.click("#wTempi button:nth-child(2)"); await seite.click("#wSchlaege button:nth-child(2)");
    const griffe = await seite.evaluate(() => Object.keys(window.GITARRE.AKK).filter(n => { window.GITARRE.akkKarte(n); const k = document.getElementById("akkKarte"); return !k.querySelector("svg") || k.querySelectorAll("li").length < 2; }));
    pruefe(griffe.length === 0, wo + ": Gitarre, Nachschlagen ohne Bild oder Beschreibung: " + griffe.join(" "));
    // Lesen: alle Schaubilder da
    await seite.click('#modi [data-modus="lesen"]');
    pruefe(await seite.evaluate(() => document.querySelectorAll("#lesen .ns-zeile").length >= 8 && document.querySelectorAll("#lesZahlen figure code").length === 5 && !!document.querySelector("#lesZupf .ns-zeile") && !!document.querySelector("#lesBlatt .ns-text") && document.querySelectorAll("#lesMuster button").length >= 5 && !/NaN/.test(document.getElementById("lesen").innerHTML)),
      wo + ": Gitarre, im Bereich Lesen fehlen Schaubilder");
    await seite.click('#les-tab [data-ueben="tab"]');
    pruefe(await seite.evaluate(() => window.GITARRE.Z.modus === "lied" && window.GITARRE.liedAnsicht() === "tab"), wo + ": Gitarre, Sprung von Lesen zu den Liedern geht nicht");
    // Lieder: jedes Lied in jeder Ansicht zeichnen, dann als Tabulatur durchspielen
    // Filter: Stufe und Art engen die Auswahl ein, das Lied wechselt mit
    await seite.selectOption("#liedArt", "korea");
    pruefe(await seite.evaluate(() => { const w = document.getElementById("liedWahl"); return w.options.length === LIEDER.filter({ art: "korea", fuer: "gitarre" }).length && /아리랑/.test(w.options[0].textContent) && LIEDER.finde(window.GITARRE.Z.lied.id).art === "korea"; }), wo + ": Gitarre, Filter nach Art geht nicht");
    await seite.selectOption("#liedArt", ""); await seite.selectOption("#liedStufe", "4");
    pruefe(await seite.evaluate(() => document.getElementById("liedWahl").options.length === LIEDER.filter({ stufe: 4, fuer: "gitarre" }).length && LIEDER.finde(window.GITARRE.Z.lied.id).stufe === 4), wo + ": Gitarre, Filter nach Stufe geht nicht");
    await seite.selectOption("#liedStufe", "0");
    const lieder = await seite.evaluate(() => document.getElementById("liedWahl").options.length);
    pruefe(lieder >= 45 && lieder === await seite.evaluate(() => LIEDER.filter({ fuer: "gitarre" }).length), wo + ": Gitarre, Liedauswahl unvollständig (" + lieder + ")");
    for (let i = 0; i < lieder; i++) {
      await seite.selectOption("#liedWahl", { index: i });
      for (const ansicht of ["noten", "beides", "akkorde", "tab"]) {
        if (await seite.evaluate(a => document.querySelector('#liedAnsichten [data-ansicht="' + a + '"]').disabled, ansicht)) continue;
        await seite.click('#liedAnsichten [data-ansicht="' + ansicht + '"]');
        const gut = await seite.evaluate(a => { const b = document.getElementById("tabBox"); return !/NaN|undefined/.test(b.innerHTML) && !!b.querySelector(a === "akkorde" ? ".ns-schema" : ".ns-zeile .ton.jetzt") && (a !== "akkorde" || b.querySelectorAll(".liedMelodie .ns-zeile:not(.weg)").length >= 1) && document.getElementById("brettBox").classList.contains("weg") === (a === "akkorde"); }, ansicht);
        pruefe(gut, wo + ": Gitarre, Lied " + (i + 1) + ", Ansicht " + ansicht + " wird nicht richtig gezeichnet");
      }
      const r = await seite.evaluate(() => { const L = window.GITARRE.Z.lied; let n = 0; while (L.pos < L.t.length && n++ < 500) { const t = L.t[L.pos]; window.GITARRE.lied(t.m, t.lage.s, t.lage.f); } return L.pos === L.t.length && L.fehler === 0 && L.t.every(t => t.lage && t.lage.f <= 12); });
      pruefe(r, wo + ": Gitarre, Lied " + (i + 1) + " lässt sich nicht fehlerfrei durchspielen");
    }
    // Mehrere Strophen: die Melodie läuft je Strophe einmal, der Text der Strophe steht dabei; abschaltbar; das Liedblatt zeigt alle
    await seite.selectOption("#liedWahl", "haenschen"); await seite.click('#liedAnsichten [data-ansicht="tab"]');
    const str = await seite.evaluate(() => { const G = window.GITARRE, L = () => G.Z.lied, r = { mal: L().mal, toene: L().t.length === L().mal * L().n0, knopf: document.getElementById("liedStrophen").textContent };
      for (let i = 0; i < L().n0; i++) { const n = L().t[L().pos]; G.lied(n.m, n.lage.s, n.lage.f); }
      r.zweite = document.getElementById("liedStrophe").textContent; r.kopf = document.getElementById("aufgabe").textContent;
      document.getElementById("liedStrophen").click(); r.eine = L().mal === 1 && L().t.length === L().n0 && document.getElementById("liedStrophe").classList.contains("weg");
      document.getElementById("liedStrophen").click(); r.wieder = L().mal; return r; });
    pruefe(str.mal === 3 && str.toene && /3 Strophen/.test(str.knopf) && /Strophe 2 von 3.*Sieben Jahr/.test(str.zweite) && /Strophe 2 von 3/.test(str.kopf) && str.eine && str.wieder === 3, wo + ": Gitarre, Strophen laufen nicht richtig durch: " + JSON.stringify(str));
    await seite.click('#liedAnsichten [data-ansicht="akkorde"]');
    pruefe(await seite.evaluate(() => document.querySelectorAll("#tabBox .ns-strophe").length === 2), wo + ": Gitarre, Liedblatt zeigt die weiteren Strophen nicht");
    // Ansicht „Akkorde“: Die Melodie steht in Noten und Tabulatur darüber und läuft beim Vorspielen mit
    await seite.selectOption("#liedWahl", "haenschen"); await seite.click('#liedAnsichten [data-ansicht="akkorde"]');
    const mel = await seite.evaluate(() => { const m = document.querySelector("#tabBox .liedMelodie"), z = m.querySelectorAll(".ns-zeile"), r = { zeilen: z.length, sichtbar: m.querySelectorAll(".ns-zeile:not(.weg)").length, markiert: m.querySelectorAll(".ton.jetzt").length };
      m.querySelector("button").click(); r.ganz = document.querySelectorAll("#tabBox .liedMelodie .ns-zeile:not(.weg)").length; document.querySelector("#tabBox .liedMelodie button").click(); return r; });
    pruefe(mel.zeilen >= 2 && mel.sichtbar >= 1 && mel.sichtbar <= 2 && mel.markiert === 0 && mel.ganz === mel.zeilen, wo + ": Gitarre, Melodie in der Ansicht Akkorde fehlt: " + JSON.stringify(mel));
    await seite.click("#liedVor"); await seite.waitForTimeout(900);
    pruefe(await seite.evaluate(() => window.GITARRE.Z.lied.spielt >= 0 && document.querySelectorAll("#tabBox .liedMelodie .ns-zeile:not(.weg) .ton.jetzt").length >= 1 && !!document.querySelector("#tabBox .ns-schema")), wo + ": Gitarre, beim Vorspielen in der Ansicht Akkorde läuft die Melodie nicht mit");
    await seite.click("#liedVor");
    pruefe(await seite.evaluate(() => window.GITARRE.Z.lied.spielt < 0 && document.querySelectorAll("#tabBox .ton.jetzt").length === 0), wo + ": Gitarre, Vorspielen in der Ansicht Akkorde hält nicht an");
    await seite.click('#liedAnsichten [data-ansicht="tab"]');
    pruefe(await seite.evaluate(() => /liederbuch\/index\.html#lied=\w+&fuer=gitarre&art=tab$/.test(document.getElementById("liedDruck").getAttribute("href")) && /noten\/index\.html#lied=\w+$/.test(document.getElementById("liedKlavier").getAttribute("href"))), wo + ": Gitarre, Druckknopf oder Klavierknopf zeigt ins Leere");
    await seite.click("#liedTempo");
    pruefe(await seite.evaluate(() => /75/.test(document.getElementById("liedTempo").textContent)), wo + ": Gitarre, Tempo lässt sich nicht umschalten");
    await seite.click("#liedTempo"); await seite.click("#liedTempo");
    for (let i = 0; i < 3; i++) await seite.click("#ansichtKnopf");
  },
  // Kinderecke: jede Stufe von Zählen, Füttern und Wörter bauen (auch Englisch) sowie Rechnen, Anlaute und Uhr je eine Runde durchspielen,
  // dabei bei jeder zweiten Aufgabe zuerst falsch antworten. Danach Geschenke auspacken, Schrank, Einstellungen.
  "spiele/lernen/index.html": async (seite, wo) => {
    // Zeit raffen und Stimme stumm, damit eine Runde in ein, zwei Sekunden durch ist
    await seite.evaluate(() => { const st = window.setTimeout; window.setTimeout = (f, ms, ...a) => st(f, (ms || 0) / 15, ...a); window.STIMME.sag = () => Promise.resolve(); window._breit = 0; window._nr = 0; });
    const schritt = () => seite.evaluate(() => {
      const schirm = document.querySelector(".schirm:not(.weg)"), id = schirm.id, q = s => document.querySelector(s), klick = el => { if (el) el.click(); return !!el; };
      const zuBreit = Math.max(document.documentElement.scrollWidth - window.innerWidth, schirm.scrollWidth - schirm.clientWidth);
      if (zuBreit > window._breit) { window._breit = zuBreit; const sp = { zaehlen: "ZAEHLEN", fuettern: "FUETTERN", bauen: "BAUEN" }[id], a = sp && window[sp].a; window._wo = id + (a ? " " + JSON.stringify(a) + " " + (window[sp].art || "") : ""); }
      const neu = t => { if (t._gesehen) return false; t._gesehen = true; return window._nr++ % 2 === 0; };       // jede zweite Aufgabe: erst ein Fehler
      if (id === "zaehlen") { const Z = window.ZAEHLEN, t = Z.a; if (!Z.frei) return id; const falsch = neu(t);
        if (t.art === "gib") { if (falsch) klick(q("#zaOpt .opt")); if (t._zuviel === undefined) t._zuviel = window._nr % 3 === 0;
          if (Z.zaehler < t.n + (t._zuviel ? 1 : 0)) klick(q("#zaFeld .zelle:not(.kruemel) .ding")); else { t._zuviel = false; klick(q("#zaOpt .opt")); } }
        else if (t.art === "mehr") { if (falsch) klick(q('.za-seite:not([data-z="' + t.loesung + '"])')); klick(q('.za-seite[data-z="' + t.loesung + '"]')); }
        else if (t.art === "ordnen") { if (falsch) { klick(q('#zaFeld .karte-b[data-z="' + t.soll[3] + '"]')); klick(q('#zaFeld .karte-b[data-z="' + t.soll[2] + '"]')); } klick(q('#zaFeld .karte-b[data-z="' + t.soll[Z.zaehler] + '"]')); }
        else { klick(q("#zaFeld .ding")); if (falsch) klick(q('#zaOpt .opt:not([data-z="' + t.loesung + '"])')); klick(q('#zaOpt [data-z="' + t.loesung + '"]')); } }
      else if (id === "fuettern") { const F = window.FUETTERN, t = F.a; if (!F.frei) return id; const falsch = neu(t);
        klick(q("#fuFelder .fehlt:not(.gezaehlt)")); klick(q("#fuFelder .ding:not(.gefressen)"));
        if (falsch) klick(q('#fuOpt .opt:not([data-z="' + t.loesung + '"])')); klick(q('#fuOpt [data-z="' + t.loesung + '"]')); }
      else if (id === "bauen") { const B = window.BAUEN, a = B.a; if (!B.frei) return id; const falsch = neu(a);
        if (B.art === "lesen") { klick(q("#baBild")); if (falsch) { klick(q('#baKarten .bildwahl:not([data-w="' + a.wort + '"]):not(:disabled)')); klick(q('#baKarten .bildwahl:not([data-w="' + a.wort + '"]):not(:disabled)')); } klick(q('#baKarten [data-w="' + a.wort + '"]')); }
        else { const soll = B.soll[B.offen[B.pos]], ziel = B.tastatur ? soll.toLowerCase() : soll, k = [...document.querySelectorAll("#baKarten .karte-b:not(.benutzt)")];
          if (falsch) { const f = k.find(e => e.getAttribute("data-z") !== ziel); klick(f); klick(f); }
          klick(k.find(e => e.getAttribute("data-z") === ziel)); } }
      else if (id === "rechnen") { const R = window.RECHNEN; if (!R.frei) return id; if (neu(R.a)) klick(q('#reOpt .opt:not([data-z="' + R.a.c + '"])')); klick(q("#reBilder .ding")); klick(q('#reOpt [data-z="' + R.a.c + '"]')); }
      else if (id === "anlaut") { const A = window.ANLAUT; if (!A.frei) return id; if (neu(A.a)) klick(q('#anOpt .opt:not([data-b="' + A.a.b + '"])')); klick(q('#anOpt [data-b="' + A.a.b + '"]')); }
      else if (id === "uhr") { const U = window.UHR, a = U.a; if (!U.frei) return id; const falsch = neu(a);
        if (a.modus === "lesen" || a.modus === "welche") { if (falsch) klick(q('#uhOpt .opt:not([data-t="' + a.ziel + '"])')); klick(q('#uhOpt [data-t="' + a.ziel + '"]')); }
        else { if (falsch) klick(q("#uhOpt .opt")); U.zeige(a.ziel); klick(q("#uhOpt .opt")); } }
      return id;
    });
    const tippe = sel => seite.evaluate(s => { const e = document.querySelector(s); if (e) e.click(); return !!e; }, sel);   // das Geschenk wackelt; für page.click hält es nie still
    const runde = async (spiel, start, stufe) => {
      const vorher = await seite.evaluate(([sp, st, stu]) => { const L = window.LERNEN; if (stu) L.setzeStufe(window[st], stu, true); window[st].start(); return L.sterne()[sp] || 0; }, [spiel, start, stufe]);
      let id = "";
      for (let i = 0; i < 400 && id !== "belohnung"; i++) { id = await schritt(); if (id !== "belohnung") await seite.waitForTimeout(25); }
      const nachher = await seite.evaluate(sp => window.LERNEN.sterne()[sp] || 0, spiel);
      pruefe(id === "belohnung" && nachher === vorher + 1, wo + ": Kinderecke, " + spiel + (stufe ? " Stufe " + stufe : "") + ": Runde endet nicht mit einem Stern (Bildschirm " + id + ")");
      await seite.waitForTimeout(60);
      await tippe("#beGeschenk .geschenk");
      await seite.click("#beHeim");
    };
    for (let stufe = 1; stufe <= 6; stufe++) { await runde("zaehlen", "ZAEHLEN", stufe); await runde("fuettern", "FUETTERN", stufe); await runde("bauen", "BAUEN", stufe); }
    await seite.click('#hub [data-spr="en"]');
    for (const stufe of [2, 4, 6]) await runde("bauen", "BAUEN", stufe);
    await runde("zaehlen", "ZAEHLEN", 5);
    await seite.click('#hub [data-spr="de"]');
    await runde("rechnen", "RECHNEN", 5); await runde("anlaut", "ANLAUT", 0);
    for (const stufe of [1, 4]) await runde("uhr", "UHR", stufe);
    pruefe(await seite.evaluate(() => window._breit) <= 0, wo + ": Kinderecke, ein Spiel ist " + await seite.evaluate(() => window._breit) + " px breiter als der Bildschirm: " + await seite.evaluate(() => window._wo));
    // Geschenke: nach so vielen Sternen sind mehrere verdient; im Schrank alle auspacken, eine Sache aus- und wieder anziehen
    await seite.click("#kSchrank");
    for (let i = 0; i < 20 && await tippe("#scGeschenk .geschenk"); i++) await seite.waitForTimeout(30);
    const g = await seite.evaluate(() => { const M = window.MAMPFI, st = M.stand(); return { frei: M.frei(), gesehen: st.gesehen, offen: document.querySelectorAll("#scSachen .sache:not(.zu)").length, an: Object.keys(st.an).length,
      gemalt: document.querySelectorAll("#hubMampfi .m-s > *").length }; });
    pruefe(g.frei >= 5 && g.gesehen === g.frei && g.offen === g.frei && g.an >= 2 && g.gemalt > 0, wo + ": Kinderecke, Geschenke: verdient " + g.frei + ", ausgepackt " + g.gesehen + ", im Schrank offen " + g.offen + ", an " + g.an);
    await seite.click("#scSachen .sache.an"); await seite.click("#scSachen .sache.zu");
    pruefe(await seite.evaluate(() => Object.keys(window.MAMPFI.stand().an).length) === g.an - 1, wo + ": Kinderecke, Schrank: Ausziehen wirkt nicht");
    await seite.click("#schrank .heim"); await seite.click("#kEinst");
    await seite.fill("#einName", "Testkind");
    pruefe(await seite.evaluate(() => window.LERNEN.name() === "Testkind" && document.querySelectorAll("#einStufen .stufen-zeile").length === 5), wo + ": Kinderecke, Einstellungen: Name oder Stufenliste fehlt");
    await seite.click("#einstellungen .heim"); await seite.click("#hubMampfi");
  },
  "spiele/lernen/noten/index.html": async (seite, wo) => {
    await seite.click("#startBtn");
    const falsch = await seite.evaluate(() => {
      const G = window.GAME; let falsch = 0;
      for (const d of ["einsteiger", "normal", "expert"]) for (const c of ["violin", "bass"]) for (const m of ["lesen", "hoeren"]) {
        G.diff = d; G.clef = c; G.mode = m;
        for (let l = 1; l <= 4; l++) { G.level = l; for (let i = 0; i < 4; i++) { G.newQuestion(); const z = G.current(); if (G.answer(i % 2 ? z.m : z.m + 1) !== (i % 2 === 1)) falsch++; } }
      }
      G.diff = "normal"; G.clef = "violin"; return falsch;
    });
    pruefe(falsch === 0, wo + ": Notenrally wertet " + falsch + " Antworten falsch");
    await seite.click('#modeSeg [data-mode="lieder"]');
    const lieder = await seite.evaluate(() => document.getElementById("liedWahl").options.length);
    for (let i = 0; i < lieder; i++) {
      await seite.selectOption("#liedWahl", { index: i });
      // linke Hand: jede angebotene Art zeichnen
      const arten = await seite.evaluate(() => [...document.getElementById("liedLh").options].filter(o => !o.disabled).map(o => o.value));
      for (const art of arten.reverse()) {
        await seite.selectOption("#liedLh", art);
        pruefe(await seite.evaluate(() => { const b = document.getElementById("liedNoten"); return !!b.querySelector(".ns-zeile .ton.jetzt") && !/NaN|undefined/.test(b.innerHTML); }), wo + ": Notenrally, Lied " + (i + 1) + ", linke Hand „" + art + "“ wird nicht richtig gezeichnet");
      }
      const r = await seite.evaluate(() => { const L = window.GAME.lied; let n = 0; while (L.pos < L.t.length && n++ < 500) { const m = L.t[L.pos].m; if (!document.querySelector('#kb [data-midi="' + m + '"]')) return false; window.GAME.submit(m); } return L.pos === L.t.length && L.fehler === 0; });
      pruefe(r, wo + ": Notenrally, Lied " + (i + 1) + " lässt sich nicht fehlerfrei durchspielen");
    }
    pruefe(lieder >= 45, wo + ": Notenrally, Liedauswahl unvollständig (" + lieder + ")");
    await seite.selectOption("#liedStufe", "4"); await seite.selectOption("#liedArt", "klassik");
    pruefe(await seite.evaluate(() => document.getElementById("liedWahl").options.length === LIEDER.filter({ stufe: 4, art: "klassik" }).length && window.GAME.lied.lied.stufe === 4), wo + ": Notenrally, Filter geht nicht");
    await seite.selectOption("#liedArt", ""); await seite.selectOption("#liedStufe", "0");
    await seite.click('#modeSeg [data-mode="lesen"]');
  },
  "spiele/liederbuch/index.html": async (seite, wo) => {
    // jedes Lied in jeder Darstellung für beide Instrumente zeichnen (in Druckbreite), dann alle Lieder auf einmal
    const r = await seite.evaluate(() => {
      const B = window.LIEDERBUCH, schlecht = []; let blaetter = 0;
      for (const fuer of ["klavier", "gitarre"]) for (const lied of LIEDER.filter({ fuer: fuer })) {
        B.Z.fuer = fuer; B.Z.lied = lied.id;
        for (const art of B.arten(lied)) {
          B.Z.art = art; B.zeichne(true); blaetter++;
          const a = document.querySelector("#blatt article");
          if (!a || /NaN|undefined/.test(a.innerHTML) || !a.querySelector(art === "akkorde" ? ".ns-schema" : ".ns-zeile") || (art !== "melodie" && fuer === "klavier" && a.querySelectorAll(".ns-zeile ellipse").length <= LIEDER.lesen(lied).toene.length)) schlecht.push(fuer + "/" + lied.id + "/" + art);
        }
      }
      B.Z.fuer = "klavier"; B.Z.art = "akkord"; B.Z.alle = true; B.zeichne(true);
      const alle = document.querySelectorAll("#blatt article").length;
      B.Z.alle = false; B.Z.lied = "stille"; B.alles();
      return { schlecht: schlecht, blaetter: blaetter, alle: alle, lieder: LIEDER.liste.length };
    });
    pruefe(r.schlecht.length === 0, wo + ": Liederbuch zeichnet nicht richtig: " + r.schlecht.join(", "));
    pruefe(r.alle === r.lieder && r.blaetter > 4 * r.lieder, wo + ": Liederbuch, „alle drucken“ zeigt " + r.alle + " von " + r.lieder + " Liedern");
    // Suche und Filter
    await seite.fill("#suche", "아리랑"); await seite.waitForTimeout(250);
    pruefe(await seite.evaluate(() => document.querySelectorAll("#lieder button").length === 1 && /1 von/.test(document.getElementById("zahl").textContent)), wo + ": Liederbuch, Suche nach koreanischem Titel findet nichts");
    await seite.click('#lieder [data-lied="arirang"]');
    pruefe(await seite.evaluate(() => /아리랑/.test(document.querySelector("#blatt h2").textContent)), wo + ": Liederbuch, koreanischer Titel fehlt auf dem Blatt");
    await seite.click("#fWeg"); await seite.click("#fSatz");
    pruefe(await seite.evaluate(() => document.querySelectorAll("#lieder button").length === LIEDER.liste.filter(l => l.links).length), wo + ": Liederbuch, Filter „linke Hand ausgeschrieben“ stimmt nicht");
    await seite.click("#fWeg");
    pruefe(await seite.evaluate(() => document.querySelectorAll("#lieder button").length === LIEDER.liste.length), wo + ": Liederbuch, „Filter löschen“ geht nicht");
    await seite.click('[data-fuer="gitarre"]'); await seite.selectOption("#art", "akkorde"); await seite.selectOption("#stufe", "3"); await seite.click("#namen"); await seite.click("#gross");
    await seite.click('#lieder [data-lied="greensleeves"]');
    pruefe(await seite.evaluate(() => /#lied=greensleeves&fuer=gitarre&art=akkorde$/.test(location.hash) && document.querySelectorAll("#lieder button").length === LIEDER.liste.filter(l => l.stufe === 3).length), wo + ": Liederbuch, Auswahl oder Adresse stimmt nicht");
    await seite.selectOption("#stufe", "0"); await seite.click("#namen"); await seite.click("#gross");
  },
  "spiele/lernen/koreanisch/index.html": async (seite, wo) => {
    // eine Lerneinheit anklicken
    await seite.click('[data-akt="einheit"]');
    for (let i = 0; i < 30; i++) await seite.evaluate(() => { const b = document.querySelector("#v-einheit .knoepfe .haupt") || document.querySelector('#v-einheit [data-g="3"]') || document.querySelector("#v-einheit .wahl button") || document.querySelector("#v-einheit [data-akt=stein]:not([disabled])"); if (b) b.click(); });
    pruefe(await seite.evaluate(() => window.KO.tag().neu > 0), wo + ": Koreanisch, Lerneinheit zählt keine neuen Karten");
    await seite.evaluate(() => { if (window.UI.einheit) window.UI.akt.abbruch.call(window.UI); });
    const karten = await seite.evaluate(() => JSON.stringify(window.KO.stand.karten));
    // Themenübungen: drei Themen, jede Übungsart, per Klick; jede vierte Antwort falsch
    for (const thema of ["a1-03", "b1-05", "grund"]) {
      await seite.evaluate(t => window.UI.akt.thema.call(window.UI, { getAttribute: () => t }), thema);
      const arten = await seite.evaluate(() => [...document.querySelectorAll("#v-thema [data-akt=uebStart]")].map(b => b.dataset.art));
      pruefe(arten.length > 0, wo + ": Koreanisch, Thema " + thema + " bietet keine Übung");
      for (const art of arten) {
        await seite.evaluate(t => window.UI.akt.thema.call(window.UI, { getAttribute: () => t }), thema);
        await seite.click('#v-thema [data-art="' + art + '"]');
        const r = await seite.evaluate(() => {
          const UI = window.UI, box = document.getElementById("v-uebung");
          for (let n = 1; n < 300; n++) {
            const U = UI.ueb; if (!U || !U.jetzt) return "ende";
            const a = U.jetzt, falsch = n % 4 === 0 && !a.wdh;
            if (a.art === "karte") { box.querySelector("[data-akt=uebAuf]").click(); box.querySelector('[data-ok="' + (falsch ? 0 : 1) + '"]').click(); continue; }
            if (a.art === "bau") {
              const ziel = falsch ? a.B.richtig.slice().reverse() : a.B.richtig, benutzt = {};
              ziel.forEach(w => { const nr = a.B.steine.findIndex((s, i) => s === w && !benutzt[i]); benutzt[nr] = 1; box.querySelector('[data-akt=uebStein][data-nr="' + nr + '"]').click(); });
            } else {
              if (a.wahl.length !== 4 || new Set(a.wahl).size !== 4 || !a.wahl.includes(a.richtig)) return "Antworten unbrauchbar: " + JSON.stringify(a.wahl);
              box.querySelectorAll(".wahl button")[falsch ? a.wahl.findIndex(w => w !== a.richtig) : a.wahl.indexOf(a.richtig)].click();
            }
            if (!UI.ueb.jetzt.geloest) return "Aufgabe nicht gelöst: " + a.art;
            box.querySelector("[data-akt=uebWeiter]").click();
          }
          return "kein Ende";
        });
        pruefe(r === "ende", wo + ": Koreanisch, " + thema + " / " + art + ": " + r);
        pruefe(await seite.evaluate(() => !!document.querySelector("#v-uebung .zahlen")), wo + ": Koreanisch, " + thema + " / " + art + ": Auswertung fehlt");
      }
    }
    pruefe(karten === await seite.evaluate(() => JSON.stringify(window.KO.stand.karten)), wo + ": Koreanisch, Themenübungen haben die Lernkarten verändert");
    // Sicherungsdatei teilen (das Teilen-Menü wird nachgestellt) und wieder einlesen
    await seite.click('#v-uebung [data-ziel="ueben"]');                  // die Auswertung hat keine Fußleiste; über ihren Knopf zurück
    await seite.evaluate(() => { navigator.canShare = () => true; navigator.share = d => { window.geteilt = d.files[0]; return Promise.resolve(); }; });
    await seite.click('nav [data-ziel="mehr"]');
    await seite.evaluate(() => document.querySelectorAll("#v-mehr details").forEach(d => { d.open = true; }));
    await seite.click('#v-mehr [data-akt="teilen"]');
    const geteilt = await seite.evaluate(async () => { const f = window.geteilt; if (!f) return "nichts geteilt"; const s = window.KO.pruefeStand(JSON.parse(await f.text())); return s && Object.keys(s.karten).length === Object.keys(window.KO.stand.karten).length && /\.txt$/.test(f.name) ? "gut" : "Inhalt stimmt nicht"; });
    pruefe(geteilt === "gut", wo + ": Koreanisch, Sicherungsdatei teilen: " + geteilt);
    // Zurücksetzen und Kopie wiederherstellen
    const vorher = await seite.evaluate(() => Object.keys(window.KO.stand.karten).length);
    await seite.click('nav [data-ziel="mehr"]');
    await seite.evaluate(() => document.querySelectorAll("#v-mehr details").forEach(d => { d.open = true; }));
    await seite.click("#rKnopf"); await seite.click("#rKnopf");
    pruefe(await seite.evaluate(() => Object.keys(window.KO.stand.karten).length) === 0, wo + ": Koreanisch, Zurücksetzen löscht nicht");
    await seite.click('#v-heute [data-akt="kopieLaden"]');
    pruefe(await seite.evaluate(() => Object.keys(window.KO.stand.karten).length) === vorher && vorher > 0, wo + ": Koreanisch, Kopie stellt den Lernstand nicht wieder her");
    for (const ziel of ["ueben", "lektionen", "grammatik", "karten", "mehr", "heute"]) await seite.click('nav [data-ziel="' + ziel + '"]');
  }
};

const browser = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ["--no-sandbox", "--autoplay-policy=no-user-gesture-required"] });
for (const [breite, hoehe] of [[1280, 800], [390, 780]]) {
  const fenster = await browser.newContext({ viewport: { width: breite, height: hoehe }, hasTouch: breite < 500, serviceWorkers: "block" });
  for (const s of SEITEN) {
    const seite = await fenster.newPage(), wo = s + " (" + breite + " px)";
    seite.on("console", m => { if ((m.type() === "error" || m.type() === "warning") && !/Service Worker registration blocked/.test(m.text())) fehler.push(wo + ": Konsole: " + m.text()); });
    seite.on("pageerror", e => fehler.push(wo + ": Fehler im Skript: " + e.message));
    seite.on("requestfailed", r => { if (!/\/ton\/.*\.mp3/.test(r.url())) fehler.push(wo + ": nicht geladen: " + r.url()); });   // abgebrochene Tondateien sind normal, wenn schnell weitergeklickt wird
    seite.on("response", r => { if (r.status() >= 400) fehler.push(wo + ": Antwort " + r.status() + ": " + r.url()); });
    await seite.goto(BASIS + s); await seite.waitForTimeout(700);
    try { if (ANSPIELEN[s]) await ANSPIELEN[s](seite, wo); } catch (e) { fehler.push(wo + ": Anspielen abgebrochen: " + e.message.split("\n")[0]); }
    await seite.waitForTimeout(300);
    const zuBreit = await seite.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    pruefe(zuBreit <= 0, wo + ": Seite ist " + zuBreit + " px breiter als der Bildschirm");
    await seite.close();
  }
  { // Wechsel zwischen den Instrumenten: #lied=... öffnet dasselbe Lied auf der anderen Seite
    const seite = await fenster.newPage(), wo = "Verweis mit #lied (" + breite + " px)";
    seite.on("pageerror", e => fehler.push(wo + ": Fehler im Skript: " + e.message));
    await seite.goto(BASIS + "spiele/gitarre/index.html#lied=arirang"); await seite.waitForTimeout(500);
    pruefe(await seite.evaluate(() => window.GITARRE.Z.modus === "lied" && document.getElementById("liedWahl").value === "arirang"), wo + ": Gitarre öffnet das verlinkte Lied nicht");
    await seite.goto(BASIS + "spiele/lernen/noten/index.html#lied=house"); await seite.waitForTimeout(500);
    pruefe(await seite.evaluate(() => document.getElementById("liedWahl").value === "house" && /gitarre\/index\.html#lied=house$/.test(document.getElementById("liedGitarre").getAttribute("href"))), wo + ": Notenrally öffnet das verlinkte Lied nicht");
    await seite.close();
  }
  await fenster.close();
}
await browser.close();

// ---------- Stimmgerät mit künstlichem Mikrofon: der Browser spielt eine erzeugte Tondatei als Eingang ab ----------
// Leise A-Saite mit Rauschen, erst 30 Cent zu tief, dann richtig; die Datei läuft in Schleife. Erwartet: erst „zu tief“, dann „stimmt“.
{
  const os = await import("node:os"), datei = path.join(os.tmpdir(), "stimmtest-" + process.pid + ".wav"), sr = 48000, teile = [[0, 1], [-30, 3], [0, 1], [1, 3], [0, 1]];
  const n = teile.reduce((a, t) => a + t[1], 0) * sr, x = new Float32Array(n); let pos = 0, saat = 9;
  const zufall = () => { saat = (saat * 1664525 + 1013904223) >>> 0; return saat / 4294967296; };
  teile.forEach(([cent, sek], nr) => {
    if (nr % 2) for (let k = 1; k <= 10; k++) { const f = k * 110 * Math.pow(2, cent / 1200), d = (f / 200) * (f / 200), amp = 0.02 / k * d / Math.sqrt(1 + d * d), ph = zufall() * 6.28;
      for (let i = 0; i < sek * sr; i++) x[pos + i] += amp * Math.exp(-(0.9 + 0.35 * k) * i / sr) * Math.min(1, i / 200) * Math.sin(2 * Math.PI * f * i / sr + ph); }
    pos += sek * sr;
  });
  const b = Buffer.alloc(44 + n * 2); b.write("RIFF", 0); b.writeUInt32LE(36 + n * 2, 4); b.write("WAVEfmt ", 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22);
  b.writeUInt32LE(sr, 24); b.writeUInt32LE(sr * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write("data", 36); b.writeUInt32LE(n * 2, 40);
  for (let i = 0; i < n; i++) b.writeInt16LE(Math.round((x[i] + 0.0025 * (zufall() + zufall() + zufall() + zufall() - 2) * 1.73) * 32767), 44 + i * 2);
  fs.writeFileSync(datei, b);
  const mikro = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ["--no-sandbox", "--autoplay-policy=no-user-gesture-required", "--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream", "--use-file-for-fake-audio-capture=" + datei] });
  const seite = await (await mikro.newContext({ viewport: { width: 390, height: 780 }, serviceWorkers: "block" })).newPage(), wo = "Stimmgerät mit Mikrofon";
  seite.on("pageerror", e => fehler.push(wo + ": Fehler im Skript: " + e.message));
  try {
    await seite.goto(BASIS + "spiele/gitarre/index.html"); await seite.waitForTimeout(400);
    await seite.click("#gitKnopf"); await seite.click("#gitVerbinden");
    const warte = (muster, text) => seite.waitForFunction(m => new RegExp(m).test(document.getElementById("stimmTon").textContent + " " + document.getElementById("stimmRat").textContent + " " + document.getElementById("stimmInfo").textContent), muster, { timeout: 20000 })
      .catch(() => fehler.push(wo + ": " + text));
    await warte("A-Saite zu tief.*-(2[6-9]|3[0-4]) Cent", "30 Cent zu tiefe A-Saite wird nicht als „zu tief“ gezeigt");
    await warte("A-Saite ✓ stimmt", "richtig gestimmte A-Saite wird nicht als „stimmt“ gezeigt");
    await seite.waitForFunction(() => !!window.GITARRE.ST.fertig[1], null, { timeout: 20000 }).catch(() => fehler.push(wo + ": gestimmte Saite wird nicht abgehakt"));
    pruefe(await seite.evaluate(() => window.GITARRE.GIT.ereignisse.length === 0), wo + ": Töne zählen beim Stimmen als Antwort");
  } catch (e) { fehler.push(wo + ": abgebrochen: " + e.message.split("\n")[0]); }
  await mikro.close(); fs.rmSync(datei, { force: true });
}
server.close();
if (fehler.length) { console.error(fehler.length + " Fehler:\n- " + fehler.join("\n- ")); process.exit(1); }
console.log("Alles in Ordnung: " + SEITEN.length + " Seiten in zwei Größen gestartet, Gitarre (mit Stimmgerät am künstlichen Mikrofon), Kinderecke, Notenrally, Liederbuch und Koreanisch angespielt.");
