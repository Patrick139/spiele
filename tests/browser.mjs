// browser.mjs — startet jede Seite im Browser (PC- und Handygröße) und spielt die Lernprogramme kurz an.
// Braucht das Paket playwright:  cd tests && npm install --no-save --no-package-lock playwright && npx playwright install chromium
// Aufruf im Hauptverzeichnis:    node tests/browser.mjs      (eigener Chrome: CHROME=/usr/bin/google-chrome node tests/browser.mjs)
// Nur ein Teil, z. B. beim Arbeiten an einer Seite:  NUR=gitarre node tests/browser.mjs   (prüft die Seiten, deren Pfad das Wort enthält)
// Es zählt als Fehler: Meldung in der Konsole, Fehler im Skript, nicht ladbare Datei, Seite breiter als der Bildschirm.
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { anspielenSegeln } from "./segeln.mjs";
import { chromium } from "playwright";
import { flitzerSpielen, flitzerHandys, flitzerKachel } from "./flitzer.mjs";
import { vermittlerStarten } from "./vermittler.mjs";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ART = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".mp3": "audio/mpeg", ".woff2": "font/woff2" };
const server = http.createServer((anfrage, antwort) => {
  let p = decodeURIComponent(anfrage.url.split("?")[0]); if (p.endsWith("/")) p += "index.html";
  const datei = path.join(WURZEL, path.normalize(p));
  if (!datei.startsWith(WURZEL) || !fs.existsSync(datei) || fs.statSync(datei).isDirectory()) { antwort.writeHead(404); antwort.end(); return; }
  antwort.writeHead(200, { "Content-Type": ART[path.extname(datei)] || "application/octet-stream" }); fs.createReadStream(datei).pipe(antwort);
});
await new Promise(fertig => server.listen(0, "127.0.0.1", fertig));
const BASIS = "http://127.0.0.1:" + server.address().port + "/";

const NUR = process.env.NUR || "";
const SEITEN = ["index.html", "spiele/snake/index.html", "spiele/asteroids/index.html", "spiele/dungeon/index.html", "spiele/schiessbude/index.html",
  "spiele/lernen/index.html", "spiele/lernen/noten/index.html", "spiele/lernen/koreanisch/index.html", "spiele/lernen/linux/index.html", "spiele/lernen/segeln/index.html", "spiele/gitarre/index.html", "spiele/liederbuch/index.html", "spiele/panzer/index.html"].filter(s => s.includes(NUR));
const fehler = [];
const pruefe = (bedingung, text) => { if (!bedingung) fehler.push(text); };

// ---------- Asteroids braucht WebGL und bekommt deshalb einen eigenen Browser (asteroids.mjs) ----------
import { asteroidsSpielen } from "./asteroids.mjs";
if (SEITEN.some(s => s.includes("asteroids"))) await asteroidsSpielen({ chromium, BASIS, fehler, pruefe });
// Der Zehnte ebenso (zehnte.mjs)
import { zehnteSpielen } from "./zehnte.mjs";
if (SEITEN.some(s => s.includes("dungeon"))) await zehnteSpielen({ chromium, BASIS, fehler, pruefe });
// Mampfis Sternenkarte ebenso (sternkarte.mjs)
import { sternkarteSpielen } from "./sternkarte.mjs";
if (SEITEN.some(s => s.includes("lernen/index"))) await sternkarteSpielen({ chromium, BASIS, fehler, pruefe });
// Mampfis Einmaleins ebenso (einmaleins.mjs)
import { einmaleinsSpielen } from "./einmaleins.mjs";
if (SEITEN.some(s => s.includes("lernen/index"))) await einmaleinsSpielen({ chromium, BASIS, fehler, pruefe });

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
    // Start: Lernweg mit Leveln und Abzeichen, abhaken, jeder Knopf führt irgendwohin
    await seite.click('#modi [data-modus="start"]');
    pruefe(await seite.evaluate(() => { const W = window.GITARRE.WEG, aufgaben = W.level.reduce((n, l) => n + l.aufgaben.length, 0);
      return W.level.length === 7 && document.querySelectorAll("#weg .lw-level").length === 7 && document.querySelectorAll("#weg .lw-aufg").length === aufgaben && document.querySelectorAll("#weg .lw-reihe .lw-abz1").length === 7 + W.extra.length &&
        !!document.querySelector("#weg .lw-kopf h3") && document.querySelectorAll("#kurz button").length === 3 && document.getElementById("brettBox").classList.contains("weg"); }), wo + ": Gitarre, Startseite unvollständig");
    pruefe(await seite.evaluate(() => { const ids = {}, W = window.GITARRE.WEG; let gut = true; W.level.forEach(l => { [l].concat(l.aufgaben).forEach(x => { if (ids[x.id]) gut = false; ids[x.id] = 1; }); if (!l.abz.s || !l.abz.n || !l.ziel || l.aufgaben.some(a => !a.t || !a.x || !a.k.length)) gut = false; });
      W.extra.forEach(x => { if (ids[x.id] || !x.s || !x.n || !x.x || typeof x.hat !== "function") gut = false; ids[x.id] = 1; }); return gut; }), wo + ": Gitarre, Lernweg: Kennung doppelt oder Angabe fehlt");
    pruefe(await seite.evaluate(() => { const G = window.GITARRE, h = document.getElementById("eingangHinweis"), r = [document.querySelectorAll("#anschluss ol.schritte li").length === 7];
      G.eingangHinweis("Scarlett Solo USB Analog Stereo"); r.push(!h.classList.contains("weg")); G.eingangHinweis("Eingebautes Mikrofon"); r.push(h.classList.contains("weg")); return r.every(Boolean); }), wo + ": Gitarre, Anleitung zum Anschließen oder Scarlett-Hinweis fehlt");
    // Haken setzen und wieder nehmen (eine Aufgabe zum Abhaken; von selbst erkannte Aufgaben sind gesperrt)
    await seite.evaluate(() => { const d = document.querySelector('#weg [data-level="l2"]'); d.open = true; });
    const vorHaken = await seite.evaluate(() => document.querySelectorAll("#weg .lw-aufg.fertig").length);
    await seite.click('#weg [data-aufgabe="em"] .lw-haken');
    pruefe(await seite.evaluate(v => document.querySelectorAll("#weg .lw-aufg.fertig").length === v + 1 && window.GITARRE.lies("haken", {}).em === 1 && document.querySelector('#weg [data-level="l2"]').open, vorHaken), wo + ": Gitarre, Aufgabe lässt sich nicht abhaken");
    await seite.click('#weg [data-aufgabe="em"] .lw-haken');
    pruefe(await seite.evaluate(v => document.querySelectorAll("#weg .lw-aufg.fertig").length === v && !("em" in window.GITARRE.lies("haken", {})), vorHaken), wo + ": Gitarre, Haken lässt sich nicht wieder nehmen");
    const ziele = await seite.evaluate(() => { const G = window.GITARRE, schlecht = []; G.WEG.level.forEach(l => l.aufgaben.forEach(s => s.k.forEach(k => { try { G.modus("start"); k[1](); if (G.Z.modus === "start" && s.id !== "stimmen") schlecht.push(s.id + "/" + k[0]); } catch (e) { schlecht.push(s.id + "/" + k[0] + ": " + e.message); } }))); document.getElementById("gitPanel").classList.add("weg"); G.modus("start"); return schlecht; });
    pruefe(ziele.length === 0, wo + ": Gitarre, Lernweg-Knopf führt nicht ans Ziel: " + ziele.join(", "));
    // Abzeichen: Sobald alle Aufgaben eines Levels geschafft sind, wird es gemeldet und gemerkt; ein Level 1 aus gespielten Liedern, Haken und Stimmgerät
    const abz = await seite.evaluate(() => { const G = window.GITARRE, r = { vorher: G.lies("abz", []).indexOf("l1") >= 0 };
      G.schreib("lieder", Object.assign(G.lies("lieder", {}), { buns: 0, entchen: 2, ue_leer: 0 })); G.schreib("gestimmt", "2026-01-01"); G.schreib("haken", { tab: 1 });
      r.gemeldet = G.abzPruefen(); r.toast = document.getElementById("toast").textContent; r.gemerkt = G.lies("abz", []).indexOf("l1") >= 0; r.nochmal = G.abzPruefen();
      r.kopf = document.querySelector("#weg .lw-kopf h3").textContent; r.fertig = document.querySelector('#weg [data-level="l1"]').classList.contains("fertig"); r.gesperrt = document.querySelector('#weg [data-aufgabe="buns"] .lw-haken').disabled;
      G.schreib("haken", {}); G.startZeigen(); r.zurueck = !document.querySelector('#weg [data-level="l1"]').classList.contains("fertig"); return r; });
    pruefe(!abz.vorher && abz.gemeldet && /Startklar/.test(abz.toast) && abz.gemerkt && !abz.nochmal && /Level 2 von 7/.test(abz.kopf) && abz.fertig && abz.gesperrt && abz.zurueck, wo + ": Gitarre, Abzeichen für Level 1 stimmt nicht: " + JSON.stringify(abz));
    // Technik: Tonleitern auf dem Griffbrett; das Griffbrett steht dort in der Karte und danach wieder an seinem Platz
    await seite.click('#modi [data-modus="technik"]');
    await seite.click('#technik [data-skala="ue_pent_a"]');
    pruefe(await seite.evaluate(() => { const b = document.getElementById("brettBox"), p = document.querySelectorAll("#marken .punkt"); return b.parentNode.id === "tkBrett" && !b.classList.contains("weg") && p.length === 12 && document.querySelectorAll("#marken .punkt.ziel").length === 3 &&
      window.GITARRE.Z.brettBis === 8 && /5\. Bund/.test(document.getElementById("tkText").textContent) && document.querySelectorAll("#technik .karte").length === 6; }), wo + ": Gitarre, Technik: Pentatonik in der 5. Lage wird nicht richtig gezeigt");
    await seite.click('#tkText [data-lied="ue_pent_a"]');
    pruefe(await seite.evaluate(() => { const G = window.GITARRE, L = G.Z.lied; return G.Z.modus === "lied" && L.id === "ue_pent_a" && L.t.every(t => t.lage.f >= 5 && t.lage.f <= 8) && document.getElementById("brettBox").parentNode.id === "wrap" && document.getElementById("liedKlavier").style.display === "none"; }), wo + ": Gitarre, Übung in der 5. Lage liegt nicht in der Lage");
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
    // mit Schlagmuster: Achtel laufen, das Muster steht da, Wechsel am Stück werden gemerkt (auch die mit Aufschlägen)
    await seite.click("#wMuster button:nth-child(2)"); await seite.click("#wStart"); await seite.waitForTimeout(1900);
    pruefe(await seite.evaluate(() => { const G = window.GITARRE, e = G.lies("wLog", {})["G-C-D"] || {}; return G.W.laeuft && G.W.muster === 1 && document.querySelectorAll("#wPfeile .ns-muster > span").length === 8 && document.querySelectorAll("#wPfeile .ns-muster > span.an").length === 1 && e.n >= 1 && e.m >= 1 && G.HAT.muster() >= 1; }), wo + ": Gitarre, Wechsel im Takt mit Schlagmuster läuft nicht oder merkt nichts");
    await seite.click("#wStart"); await seite.click("#wMuster button:nth-child(1)");
    await seite.click("#wFolgen button:nth-child(1)"); await seite.click("#wTempi button:nth-child(2)"); await seite.click("#wSchlaege button:nth-child(2)");
    // Minuten-Wechsel: Uhr läuft ab (für die Prüfung verkürzt), Zahl eintragen, Bestwert steht am Griffpaar
    await seite.evaluate(() => { window.GITARRE.MW.dauer = 1; });
    await seite.click("#mPaare button:nth-child(3)"); await seite.click("#mStart");
    pruefe(await seite.evaluate(() => window.GITARRE.MW.laeuft && /Abbrechen/.test(document.getElementById("mStart").textContent) && document.querySelectorAll("#mBuehne svg.griff").length === 2), wo + ": Gitarre, Minuten-Wechsel startet nicht");
    await seite.waitForFunction(() => !document.getElementById("mEingabe").classList.contains("weg"), null, { timeout: 5000 }).catch(() => fehler.push(wo + ": Gitarre, Minuten-Wechsel endet nicht"));
    await seite.click('#mEingabe [data-m="5"]'); await seite.click('#mEingabe [data-m="-1"]'); await seite.click("#mSpeichern");
    pruefe(await seite.evaluate(() => { const G = window.GITARRE, e = G.lies("minute", {})["G-D"] || {}; return e.best === 24 && e.letzte === 24 && e.verlauf.length === 1 && /24/.test(document.querySelector("#mPaare button:nth-child(3)").textContent) && /Bestwert/.test(document.getElementById("mInfo").textContent) && G.HAT.minute() === 24 && document.getElementById("mEingabe").classList.contains("weg"); }), wo + ": Gitarre, Minuten-Wechsel merkt den Wert nicht");
    await seite.evaluate(() => { window.GITARRE.MW.dauer = 60; }); await seite.click("#mPaare button:nth-child(1)");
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
    // nach dem Vorspielen: „mitgespielt?“ zählt für den Lernweg
    await seite.evaluate(() => window.GITARRE.begleitFrage());
    await seite.click("#wahl button:nth-child(1)");
    pruefe(await seite.evaluate(() => { const G = window.GITARRE; return G.lies("begleitet", {}).haenschen === 1 && G.HAT.begleitet() >= 1 && /begleitet/.test(document.getElementById("rueck").textContent) && /schon begleitet/.test(document.getElementById("aufgabe").textContent); }), wo + ": Gitarre, begleitetes Lied wird nicht gemerkt");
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
    await seite.evaluate(() => { const st = window._echteUhr = window.setTimeout; window.setTimeout = (f, ms, ...a) => st(f, (ms || 0) / 15, ...a); window.STIMME.sag = () => Promise.resolve(); window._breit = 0; window._nr = 0; });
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
    // Mampfis Bücher: Regal, jedes Buch von vorne bis hinten, Wort und Bild antippen, vorlesen, Rätsel mit Fehler und Nachschauen, Stern
    await seite.evaluate(() => { window._gesagt = []; window.STIMME.sag = (t, spr, wort) => { window._gesagt.push(spr + ":" + t); if (wort) wort(0); return Promise.resolve(); }; return Promise.all([document.fonts.load("20px Andika"), document.fonts.load("700 20px Andika")]); });
    // Doppeltipp auf den Pfeil blättert nur eine Seite; danach ohne Wartezeit weiter
    pruefe(await seite.evaluate(() => { const B = window.BUCH; B.regal(); B.oeffne("drache", 3); B.vor(); B.vor(); const nr = B.nr; B.halt(); B.PAUSE = 0; window.LERNEN.schreib("buecher", {}); document.querySelector("#buRegal").click(); document.querySelector("#regal .heim").click(); return nr; }) === 4, wo + ": Bücher, Doppeltipp überspringt eine Seite");
    await seite.click("#kBuecher");
    const buecher = await seite.evaluate(() => [...document.querySelectorAll("#rgBuecher .rg-buch")].map(b => b.getAttribute("data-buch")));
    pruefe(buecher.length >= 4 && await seite.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), wo + ": Bücher, Regal unvollständig oder zu breit (" + buecher + ")");
    // Bretter: jede Reihe für sich, mit den Nummern 1, 2, 3 …, darunter die einzelnen Geschichten ohne Nummer; jedes Buch steht genau einmal da
    const bretter = await seite.evaluate(() => [...document.querySelectorAll("#rgBuecher .rg-brett")].map(b => b.querySelector("h3").textContent + ": " + [...b.querySelectorAll(".rg-buch")].map(k => (k.querySelector(".rg-teil") || { textContent: "-" }).textContent).join(" ")).join(" | "));
    pruefe(/^Im Weltall: 🚀 🪐 🌙( 1)?( 2)? 4 5 6 7 8 9 \| Im Meer: 1( \d)* \| Auf der Erde: -( -)*$/u.test(bretter) && new Set(buecher).size === await seite.evaluate(() => window.BUECHER.length), wo + ": Bücher, Bretter im Regal: " + bretter);
    pruefe(await seite.evaluate(() => document.fonts.check("20px Andika") && document.fonts.check("700 20px Andika")), wo + ": Bücher, Schrift Andika wird nicht geladen");
    // Zeilen eines Blatts: Keine bricht um, und im Text bleiben rechts mindestens 2,5 % frei; auf anderen Geräten läuft die Schrift eine Spur breiter
    await seite.evaluate(() => { window._zeilen = s => [...s.querySelectorAll(".bs-text p, .bt, .bw p")].flatMap(p => {
      const platz = p.getBoundingClientRect(), r = document.createRange(); r.selectNodeContents(p); const voll = 100 * r.getBoundingClientRect().width / platz.width;
      return platz.height > 1.9 * parseFloat(getComputedStyle(p).fontSize) ? ["Zeile bricht um: " + p.textContent] : p.closest(".bs-text") && voll > 97.5 ? ["Zeile ist fast zu lang (" + voll.toFixed(1) + " %): " + p.textContent] : []; }); });
    for (const id of buecher) {
      await tippe('#rgBuecher [data-buch="' + id + '"]');
      const nummern = await seite.evaluate(() => { const B = window.BUCH; return [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14].concat(B.b.merk ? B.MERK : [], 15); });      // der Merkspruch liegt zwischen der Geschichte und dem Rätsel
      for (const [i, nr] of nummern.entries()) {
        const f = await seite.evaluate(async nr => {
          const B = window.BUCH, s = B.blatt, aus = [], r = s.getBoundingClientRect(), warte = ms => new Promise(ok => requestAnimationFrame(() => setTimeout(ok, ms)));
          if (B.nr !== nr) aus.push("steht auf Seite " + B.nr);
          if (s.scrollHeight > s.clientHeight + 1 || s.scrollWidth > s.clientWidth + 1) aus.push("Inhalt ragt über die Seite (" + s.scrollWidth + "x" + s.scrollHeight + " statt " + s.clientWidth + "x" + s.clientHeight + ")");
          aus.push(...window._zeilen(s));
          const b = s.querySelector(".bild"); if (b) { const q = b.getBoundingClientRect(); if (q.width < 120 || q.height < 90 || q.left < r.left - 1 || q.right > r.right + 1) aus.push("Bild fehlt oder sitzt falsch"); }
          if (nr >= 3 && nr <= 14) {
            // letztes Wort antippen: genau dieses Wort wird gesagt, die Silben stehen darüber und ganz im Bild
            const w = [...s.querySelectorAll(".w")].filter(x => x.getAttribute("data-sag")).pop(); window._gesagt = []; w.click();
            const l = document.getElementById("buLupe"), q = l.getBoundingClientRect();
            if (window._gesagt.join() !== "de:" + w.getAttribute("data-sag") || l.textContent !== w.getAttribute("data-w") || l.querySelectorAll("span").length !== w.querySelectorAll("i").length) aus.push("Wort antippen: " + w.textContent + " -> " + window._gesagt);
            if (q.left < 0 || q.right > window.innerWidth + 1 || q.top < 0) aus.push("Silbenfeld ragt hinaus: " + w.textContent);
            b.click(); if (!b.classList.contains("los")) aus.push("Bild reagiert nicht");
            // mehrere Bewegungen: jedes Antippen bringt die nächste mit ihrem Geräusch und ihrem Punkt, danach geht es von vorn los
            const toene = b.getAttribute("data-ton").split("|"), punkte = b.querySelectorAll(".bild-zuege i");
            if (punkte.length !== (toene.length > 1 ? toene.length : 0)) aus.push("Punkte im Bild: " + punkte.length + " statt " + toene.length);
            if (toene.length > 1) {
              const klang = B.klang, gehoert = []; B.klang = t => gehoert.push(t); delete b._zug;
              for (let z = 0; z <= toene.length; z++) {
                const i = z % toene.length; b.click();
                if ([...b.querySelectorAll("[data-takt]")].some(e => e.getAttribute("class") !== (e.getAttribute("data-takt").split("|")[i] || "a-ruhe")) || [...punkte].findIndex(p => p.classList.contains("an")) !== i) aus.push((z + 1) + ". Antippen zeigt nicht Bewegung " + (i + 1));
                if (!b.getAnimations({ subtree: true }).some(a => /^b[A-Z]/.test(a.animationName))) aus.push((z + 1) + ". Antippen: nichts bewegt sich");
              }
              if (gehoert.join() !== toene.concat(toene[0]).join()) aus.push("Geräusche beim Antippen: " + gehoert); B.klang = klang;
            }
            // vorlesen: alles außer den reinen Geräuschen, danach ist der Knopf wieder aus
            window._gesagt = []; document.getElementById("buHoeren").click(); for (let i = 0; i < 200 && B.liest; i++) await warte(5);
            const soll = [...s.querySelectorAll(".w")].map(x => x.getAttribute("data-sag")).filter(Boolean).join(" "), ist = window._gesagt.map(x => x.slice(3)).join(" ").replace(/[.,!?:]/g, "");
            if (B.liest || ist !== soll) aus.push("Vorlesen: „" + ist + "“ statt „" + soll + "“");
          }
          return aus;
        }, nr);
        f.forEach(t => pruefe(false, wo + ": Buch " + id + ", Seite " + nr + ": " + t));
        if (nr < 15) { if (i % 2) await seite.keyboard.press("ArrowRight"); else await tippe("#buVor"); await seite.waitForTimeout(60); }
      }
      const r = await seite.evaluate(async () => {
        const B = window.BUCH, warte = ms => new Promise(ok => requestAnimationFrame(() => setTimeout(ok, ms))), q = x => B.blatt.querySelector(x), vorher = window.LERNEN.sterne().lesen || 0, aus = [];
        q('.br-wahl[data-k="2"] .br-tipp').click(); const nach = q(".br-nach"); if (!nach) return ["kein Hinweis zum Nachschauen"];
        nach.click(); await warte(60); if (B.nr !== B.b.raetsel[0].seite + 2 || document.getElementById("buRaetsel").classList.contains("weg")) aus.push("Nachschauen führt auf Seite " + B.nr);
        document.getElementById("buRaetsel").click(); await warte(60); if (B.nr !== 15 || B.frage !== 0) aus.push("Rückweg zum Rätsel stimmt nicht");
        for (let i = 0; i < 3; i++) { q('.br-wahl[data-k="1"] .br-tipp').click(); for (let k = 0; k < 80 && B.frage <= i || (k < 80 && B.fertig && i < 2); k++) await warte(5); }
        for (let k = 0; k < 80 && document.getElementById("belohnung").classList.contains("weg"); k++) await warte(5);
        if (document.getElementById("belohnung").classList.contains("weg") || (window.LERNEN.sterne().lesen || 0) !== vorher + 1 || B.stand()[B.b.id].n < 1 || document.body.classList.contains("im-buch")) aus.push("kein Stern nach dem Rätsel");
        return aus;
      });
      r.forEach(t => pruefe(false, wo + ": Buch " + id + ", Rätsel: " + t));
      await tippe("#beNochmal"); await seite.waitForTimeout(60);
    }
    // Lesezeichen, Wischen, Silbenfarben
    const buch = await seite.evaluate(async () => { const B = window.BUCH, warte = ms => new Promise(ok => requestAnimationFrame(() => setTimeout(ok, ms))), aus = [], e = document.getElementById("buBuehne");
      B.oeffne("drache", 5); const zieh = (a, b) => { const o = (x, t) => e.dispatchEvent(new PointerEvent(t, { clientX: x, clientY: 300, bubbles: true })); o(a, "pointerdown"); o(b, "pointerup"); };
      zieh(300, 180); await warte(60); if (B.nr !== 6) aus.push("Wischen nach links blättert nicht vor"); zieh(100, 260); await warte(60); if (B.nr !== 5) aus.push("Wischen nach rechts blättert nicht zurück");
      const f = () => { const i = B.blatt.querySelectorAll(".bs-text .w i"), l = [...i].find(x => x.nextElementSibling); return getComputedStyle(l).color + getComputedStyle(l.nextElementSibling).color; }, ohne = f(); document.getElementById("buSilben").click(); if (f() === ohne) aus.push("Silben werden nicht gefärbt"); document.getElementById("buSilben").click(); if (f() !== ohne) aus.push("Silbenfarben gehen nicht mehr weg");
      document.getElementById("buRegal").click(); if (!/Seite 5$/.test(document.querySelector('[data-buch="drache"] .rg-info').textContent)) aus.push("Lesezeichen fehlt im Regal"); return aus; });
    buch.forEach(t => pruefe(false, wo + ": Bücher: " + t));
    // Knopf |◀ oben: von überall auf die erste Seite (auch mit der Taste Pos1), dort ist er weg; das Lesezeichen wandert mit
    const anfang = await seite.evaluate(() => { const B = window.BUCH, k = document.getElementById("buAnfang"), aus = [], da = () => getComputedStyle(k).visibility === "visible", taste = () => document.dispatchEvent(new KeyboardEvent("keydown", { key: "Home" }));
      for (const [nr, los] of [[2, () => k.click()], [9, () => k.click()], [15, () => k.click()], [6, taste]]) { B.oeffne("drache", nr); if (!da()) aus.push("Knopf fehlt auf Seite " + nr); los(); if (B.nr !== 1 || da()) aus.push("von Seite " + nr + " führt er auf Seite " + B.nr + (da() ? " und bleibt stehen" : "")); }
      B.halt(); B.regal(); if (/Seite/.test(document.querySelector('[data-buch="drache"] .rg-info').textContent)) aus.push("altes Lesezeichen bleibt im Regal"); return aus; });
    anfang.forEach(t => pruefe(false, wo + ": Bücher, zur ersten Seite: " + t));
    // Planeten: Musik beginnt in der Kommandozentrale, läuft beim Umblättern weiter, lässt sich abschalten und schweigt auf den anderen Seiten und im Regal; jeder Planet auf der gezeichneten Karte öffnet die große
    const planeten = await seite.evaluate(async () => { const B = window.BUCH, M = window.MUSIK, aus = [], warte = ms => new Promise(ok => requestAnimationFrame(() => setTimeout(ok, ms)));
      B.sperre = 0; B.oeffne("planeten", 4); if (M.name || M.lauf) aus.push("Musik spielt schon auf Seite 4"); B.zu(5); const lauf = M.lauf; if (M.name !== "karte" || !lauf || !(lauf.achtel > 0)) aus.push("auf Seite 5 spielt keine Musik"); B.zu(6); if (M.lauf !== lauf) aus.push("Musik beginnt beim Umblättern von vorn");
      const k = B.blatt.querySelector(".bild-musik"), los = () => B.blatt.querySelector(".bild").classList.contains("los"); k.click(); if (M.name || M.lauf || k.getAttribute("aria-pressed") !== "false" || B.wahl().musik !== false || los()) aus.push("Notenknopf schaltet die Musik nicht aus (oder tippt das Bild an)"); k.click(); if (M.name !== "karte" || k.getAttribute("aria-pressed") !== "true") aus.push("Notenknopf schaltet die Musik nicht wieder ein");
      let leiser = 0; const platz = M.platzMachen; M.platzMachen = function () { leiser++; return platz.call(M); }; const bild6 = B.blatt.querySelector(".bild"); B.tippBild(bild6); M.platzMachen = platz; bild6.classList.remove("los"); if (leiser !== 1) aus.push("Musik tritt beim Antippen des Bilds nicht zurück");
      // antippen: Die Sternenkarte geht auf, mit diesem Planeten; sie sagt Namen und Satz, und zurück geht es auf dieselbe Seite (alles Weitere prüft sternkarte.mjs)
      const C = window.KARTE, male = window.KARTE3D.bild, arten = [...B.blatt.querySelectorAll(".ding")].map(d => d.getAttribute("data-art")), falsch = []; window.KARTE3D.bild = () => {}; for (const a of arten) { window._gesagt = []; B.sperre = 0; B.blatt.querySelector('.ding[data-art="' + a + '"] circle').dispatchEvent(new MouseEvent("click", { bubbles: true })); await warte(20); if (!C.S.offen || C.S.an !== a || window._gesagt.join() !== "de:" + C.NAME[a][0].replace(/-/g, "") + ". " + C.SATZ[a][0].replace(/-/g, "") || M.name !== "karte") falsch.push(a + " (" + [C.S.offen, C.S.an, window._gesagt] + ")"); C.zurueck(true); if (C.S.offen || B.nr !== 6 || !document.body.classList.contains("im-buch")) falsch.push(a + ": führt nicht zurück"); } window.KARTE3D.bild = male;
      if (arten.length !== 9 || new Set(arten).size !== 9 || falsch.length) aus.push("Planeten antippen: " + arten.length + " auf der Karte, falsch: " + falsch.join("; "));
      B.zu(7); if (M.name || B.blatt.querySelector(".bild-musik")) aus.push("Musik läuft auf Seite 7 weiter"); B.zu(14); if (M.name !== "karte") aus.push("auf Seite 14 spielt keine Musik"); B.halt(); B.regal(); if (M.name || M.lauf) aus.push("Musik läuft im Regal weiter"); return aus; });
    planeten.forEach(t => pruefe(false, wo + ": Bücher, Planeten: " + t));
    // Merkspruch: Ein Wort antippen sagt das Wort und dann den Planeten dazu (er leuchtet im Bild), ein Planet im Bild sagt seinen Namen, vorgelesen wird der Spruch und danach alle acht;
    // der Knopf darunter wechselt zu Mampfis Spruch, nach dem Umblättern steht wieder der echte da. In jeder Sprache, und von der Sternenkarte geht es auf diese Seite zurück
    const merk = await seite.evaluate(async () => { const B = window.BUCH, S = window.STIMME, aus = [], warte = ms => new Promise(ok => requestAnimationFrame(() => setTimeout(ok, ms))), echt = S.spiele, ruhig = async () => { for (let i = 0; i < 60 && B.blatt.querySelector(".merkt, .w.an"); i++) await warte(5); };
      S.spiele = (d, t, spr, wort) => { window._gesagt.push(spr + ":" + t); if (wort) wort(0); return Promise.resolve(); }; B.sperre = 0; B.oeffne("planeten", 14); B.vor();
      for (const [i, l] of B.SPRACHEN.entries()) { B.setzeSprache(l); const namen = window.FIGUREN.PLANETEN.map(x => window.KARTE.NAME[x][i].replace(/-/g, "")), q = x => B.blatt.querySelector(x), wo = l + ": ", text = () => q(".bs-text").textContent, sagt = f => f.map(x => l + ":" + x).join("|");
        if (B.nr !== B.MERK || window.MUSIK.name !== "karte") { aus.push(wo + "nach Seite 14 kommt Seite " + B.nr + ", Musik: " + window.MUSIK.name); break; }
        const schule = text(), an = () => [...B.blatt.querySelectorAll(".pl.an")].map(p => p.getAttribute("data-pl")).join();
        for (const wer of ["Schule", "Mampfi"]) {
          window._zeilen(B.blatt).forEach(t => aus.push(wo + wer + ": " + t)); const w = [...B.blatt.querySelectorAll(".w[data-pl]")], n = wer === "Schule" ? 3 : 6;
          if (w.length !== 8 || w.some((x, k) => x.querySelector("b").textContent.toLowerCase() !== namen[k].charAt(0).toLowerCase())) aus.push(wo + wer + ": Anfangsbuchstaben passen nicht zu den Planeten");
          window._gesagt = []; w[n].click(); if (an() !== String(n)) aus.push(wo + wer + ": zum Wort leuchtet Planet " + an()); await ruhig(); if (window._gesagt.join("|") !== sagt([w[n].getAttribute("data-sag"), namen[n]]) || an()) aus.push(wo + wer + ": Wort antippen sagt " + window._gesagt.join("|"));
          window._gesagt = []; q('.pl[data-pl="4"] .pl-kugel').dispatchEvent(new MouseEvent("click", { bubbles: true })); if (!w[4].classList.contains("an") || an() !== "4" || q(".bild").classList.contains("los")) aus.push(wo + wer + ": Planet antippen hebt das Wort nicht hervor"); await ruhig(); if (window._gesagt.join("|") !== sagt([namen[4]])) aus.push(wo + wer + ": Planet antippen sagt " + window._gesagt.join("|"));
          window._gesagt = []; document.getElementById("buHoeren").click(); for (let k = 0; k < 400 && B.liest; k++) await warte(5); if (B.liest || window._gesagt.slice(-8).join("|") !== sagt(namen) || window._gesagt.length < 10 || an()) aus.push(wo + wer + ": Vorlesen: " + window._gesagt.join("|"));
          if (wer === "Schule") { q(".merk-wechsel").click(); if (text() === schule || !/🏫/.test(q(".merk-wechsel").textContent)) aus.push(wo + "Knopf zeigt nicht Mampfis Spruch"); }
        }
        B.zu(14); B.vor(); if (text() !== schule) aus.push(wo + "nach dem Umblättern steht noch Mampfis Spruch da");
      }
      B.vor(); if (B.nr !== 15) aus.push("nach dem Merkspruch kommt Seite " + B.nr); B.zurueck(); if (B.nr !== B.MERK) aus.push("zurück vom Rätsel kommt Seite " + B.nr); B.zurueck(); if (B.nr !== 14) aus.push("zurück vom Merkspruch kommt Seite " + B.nr); B.vor(); B.setzeSprache("de");
      const male = window.KARTE3D.bild; window.KARTE3D.bild = () => {}; B.sperre = 0; B.blatt.querySelector(".bild-karte").click(); await warte(20); if (!window.KARTE.S.offen) aus.push("Knopf „Karte“ öffnet die Sternenkarte nicht"); window.KARTE.zurueck(true); if (B.nr !== B.MERK) aus.push("von der Sternenkarte geht es auf Seite " + B.nr); window.KARTE3D.bild = male;
      B.halt(); B.regal(); if (!/Seite 14$/.test(document.querySelector('[data-buch="planeten"] .rg-info').textContent)) aus.push("Lesezeichen im Regal: " + document.querySelector('[data-buch="planeten"] .rg-info').textContent); S.spiele = echt; return aus; });
    merk.slice(0, 12).forEach(t => pruefe(false, wo + ": Bücher, Merkspruch: " + t));
    // Mars: auf Seite 4 dieselbe Musik wie bei der Sternenkarte, in den Eishöhlen (9 und 12) eine andere, sonst Stille. Mond: auf Seite 3 die der Sternenkarte, auf Seite 8 (weit draußen) eine eigene. Meer: nur in der Kommandozentrale (12 und 13)
    for (const [id, soll] of [["mars", "- karte - - - - eis - - eis - -"], ["mond", "karte - - - - schweben - - - - - -"], ["jupiter", "karte - - - - - - sturmauge sturmauge - - -"], ["saturn", "karte - ringe - - ringe - - - - - -"], ["uranus", "karte - - riesenrad - - - - - - - -"], ["neptun", "geburtstag karte - - - - - verkehrt - - - geburtstag"], ["pluto", "- - - - - - - zwerge - karte - zwergenfest"], ["insee", "- - - - - - - - - tiefe tiefe -"]]) {
      const ist = await seite.evaluate(id => { const B = window.BUCH, M = window.MUSIK, da = []; B.sperre = 0; B.oeffne(id, 3); for (let nr = 3; nr <= 14; nr++) { B.zu(nr); da.push((M.name || "-") + (M.name && !(M.lauf && M.lauf.achtel > 0) ? " (spielt nicht)" : "")); } B.halt(); B.regal(); return da.join(" ") + (M.name || M.lauf ? ", im Regal läuft sie weiter" : ""); }, id);
      pruefe(ist === soll, wo + ": Bücher, " + id + ": Musik auf den Seiten 3 bis 14: " + ist);
    }
    // Tablet hochkant und fast quadratische Fenster: Fünf Zeilen passen zwischen Bild und Seitenzahl (einmal messen, beim breiten Bildschirm)
    const gross = seite.viewportSize();
    for (const [width, height] of gross.width > 600 ? [[768, 1024], [820, 1180], [760, 820]] : []) {
      await seite.setViewportSize({ width, height });
      const eng = await seite.evaluate(() => { const B = window.BUCH, aus = []; B.sperre = 0;
        for (const b of window.BUECHER) { B.oeffne(b.id, 3); for (const l of B.SPRACHEN) { B.setzeSprache(l); for (let nr = 3; nr <= 14; nr++) { B.zu(nr, true); const r = q => B.blatt.querySelector(q).getBoundingClientRect(), t = r(".bs-text"); if (t.top < r(".bild").bottom - 1 || t.bottom > r(".bs-nr").top + 1) aus.push(b.id + " (" + l + "), Seite " + nr); }
            if (b.merk) { B.zu(B.MERK, true); B.merkWechsel(); const r = q => B.blatt.querySelector(q).getBoundingClientRect(); if (r(".merk-kopf").top < r(".bild").bottom - 1 || r(".merk-zeile:last-child").bottom > r(".merk-wechsel").top + 1) aus.push(b.id + " (" + l + "), Merkspruch"); B.merkWer = false; } } B.halt(); }
        B.setzeSprache("de"); B.regal(); return aus; });
      pruefe(!eng.length, wo + ": Bücher bei " + width + " x " + height + ": Text stößt an Bild oder Seitenzahl: " + eng.slice(0, 4).join(", ") + (eng.length > 4 ? " und " + (eng.length - 4) + " weitere" : ""));
    }
    // Die Knöpfe oben im Buch stehen in einer Zeile nebeneinander, auch am schmalen Handy und quer
    for (const [width, height] of gross.width > 600 ? [[320, 568], [344, 882], [360, 640], [412, 915], [844, 390]] : []) {
      await seite.setViewportSize({ width, height });
      const passt = await seite.evaluate(() => { const B = window.BUCH; B.sperre = 0; B.oeffne("drache", 8); const t = [...document.querySelectorAll("#buch .leiste > :not(.bu-fort)")].map(e => e.getBoundingClientRect()); B.halt(); B.regal();
        return t.every((r, i) => r.right <= innerWidth && r.width >= 40 && (!i || (r.left >= t[i - 1].right + 2 && Math.abs(r.top + r.bottom - t[0].top - t[0].bottom) < 8))); });
      pruefe(passt, wo + ": Bücher bei " + width + " x " + height + ": Die Knöpfe oben stehen nicht in einer Zeile");
    }
    await seite.setViewportSize(gross);
    // Sprachen: im Regal umschalten, jede Seite jedes Buchs auf Englisch und Koreanisch messen, mitten im Buch dieselbe Seite wechseln, vorlesen, Rätsel, eine echte Aufnahme abspielen
    const sprachen = await seite.evaluate(async () => {
      const B = window.BUCH, S = window.STIMME, aus = [], warte = ms => new Promise(ok => setTimeout(ok, ms)), flagge = l => document.querySelector('#buch [data-buchspr="' + l + '"]').click(), text = () => B.blatt.querySelector(".bs-text").textContent, echt = S.spiele;
      S.spiele = (d, t, s, wort) => { window._gesagt.push(s + ":" + t); if (wort) wort(0); return Promise.resolve(); };
      for (const [l, wort] of [["en", /Dragon/], ["ko", /용/]]) { document.querySelector('#regal [data-buchspr="' + l + '"]').click(); if (!wort.test(document.querySelector('[data-buch="drache"] .bt-schild').textContent) || document.documentElement.scrollWidth > window.innerWidth) aus.push("Regal schaltet nicht um oder ist zu breit: " + l); }
      await Promise.all(B.SCHRIFTEN.map(f => document.fonts.load(f, "Aa맘"))); if (!B.SCHRIFTEN.every(f => document.fonts.check(f, "Aa맘"))) aus.push("koreanische Schrift wird nicht geladen");
      for (const l of ["en", "ko"]) for (const b of window.BUECHER) {
        B.oeffne(b.id, 1); B.setzeSprache(l);
        for (const nr of [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14].concat(b.merk ? B.MERK : [], 15)) { B.zu(nr, true); const s = B.blatt, wo = b.id + " (" + l + "), Seite " + nr + ": ";
          if (B.nr !== nr || s.lang !== l || !s.classList.contains(l)) aus.push(wo + "falsche Seite oder Sprache"); if (s.scrollHeight > s.clientHeight + 1 || s.scrollWidth > s.clientWidth + 1) aus.push(wo + "Inhalt ragt über die Seite");
          window._zeilen(s).forEach(t => aus.push(wo + t)); }
        B.halt();
      }
      B.sperre = 0;                                                                // nach dem Wischen (Probe davor) zählt 350 ms lang kein Antippen; ein schneller Rechner ist früher hier
      B.setzeSprache("de"); B.oeffne("drache", 9); const deutsch = text(); flagge("en"); const englisch = text(); if (B.nr !== 9 || !/^Der Drache/.test(deutsch) || !/^The dragon/.test(englisch)) aus.push("Flagge zeigt nicht dieselbe Seite auf Englisch: " + B.nr + " " + englisch);
      window._gesagt = []; [...B.blatt.querySelectorAll(".w")].pop().click(); flagge("ko"); if (window._gesagt.join() !== "en:Bump" || window.LERNEN.lies("buecher_wahl", {}).sprache !== "ko") aus.push("Wort auf Englisch oder gemerkte Sprache stimmt nicht: " + window._gesagt);
      window._gesagt = []; document.getElementById("buHoeren").click(); for (let i = 0; i < 400 && B.liest; i++) await warte(5); if (B.liest || window._gesagt.join("|") !== "ko:용이 나와요.|ko:용은 빨개요.|ko:용은 아주 커요.|ko:어, 어…|ko:꽈당!") aus.push("Vorlesen auf Koreanisch: " + window._gesagt.join("|"));
      B.zu(15, true); B.blatt.querySelector('.br-wahl[data-k="2"] .br-tipp').click(); if (!/^📖 4쪽/.test((B.blatt.querySelector(".br-nach") || {}).textContent)) aus.push("Rätsel auf Koreanisch: Hinweis fehlt");
      window._gesagt = []; let stellen = 0; const schnell = window.setTimeout; window.setTimeout = window._echteUhr;      // eine Aufnahme läuft in echter Zeit
      const ergebnis = await Promise.race([echt.call(S, B.tonDatei("용이 나와요."), "용이 나와요.", "ko", () => stellen++).then(() => "fertig"), warte(9000).then(() => "hängt")]); if (ergebnis !== "fertig" || stellen < 2 || window._gesagt.length) aus.push("Aufnahme spielt nicht: " + ergebnis + ", " + stellen + " Stellen, ersatzweise gesagt: " + window._gesagt); window.setTimeout = schnell;
      B.halt(); B.setzeSprache("de"); B.regal(); return aus;
    });
    sprachen.slice(0, 12).forEach(t => pruefe(false, wo + ": Bücher, Sprachen: " + t));
    // Drucken: Bogen aufbauen wie beim Knopf „Drucken“, in der Druckansicht messen; vorgewählt ist nur die Sprache, in der gelesen wird
    await seite.evaluate(() => { window.print = () => { window._druck = (window._druck || 0) + 1; }; }); await seite.click("#rgDrucken");
    pruefe(await seite.evaluate(() => [...document.querySelectorAll("#drSprachen input:checked")].map(i => i.value).join()) === "de", wo + ": Drucken: falsche Sprache vorgewählt"); await seite.click('#drSprachen [value="en"]'); await seite.click('#drSprachen [value="ko"]');
    for (const [art, blatt] of [["einzeln", 4], ["heft", 4]]) {
      await seite.click('#druckwahl [name=drArt][value="' + art + '"]'); await seite.click("#drLos"); await seite.waitForTimeout(150); await seite.emulateMedia({ media: "print" });
      const d = await seite.evaluate(() => { const aus = [], mm = 96 / 25.4; document.querySelectorAll("#druck .blatt").forEach(b => { const s = b.firstElementChild, wo = "Seite " + b.dataset.nr + " (" + s.lang + ")";
          if (Math.abs(b.offsetWidth - 105 * mm) > 2 || Math.abs(b.offsetHeight - 148.4 * mm) > 2) aus.push(wo + " ist nicht A6"); if (s.scrollHeight > s.clientHeight + 1 || s.scrollWidth > s.clientWidth + 1) aus.push(wo + ": Inhalt ragt hinaus: " + s.textContent.slice(0, 40));
          s.querySelectorAll(".bs-text p, .bt").forEach(p => { const g = parseFloat(getComputedStyle(p).fontSize); if (p.getBoundingClientRect().height > 1.9 * g) aus.push(wo + ", Zeile bricht um: " + p.textContent); if (g < (p.closest(".bk-merk") ? 14 : 24)) aus.push(wo + ": Schrift kleiner als 18 Punkt"); }); });      // Der Merkspruch auf der Rückseite darf kleiner sein
        // Im Druck keine Maße in cqw, cqh, cqmin: Firefox setzt den Text damit falsch (Titel und Wörterseite zerfielen); .blatt legt dafür feste Millimeter fest
        for (const r of document.querySelector('link[href*="buch.css"]').sheet.cssRules) if (r.selectorText && r.selectorText !== ".blatt" && /\dcq(w|h|min)/.test(r.cssText) && document.getElementById("druck").querySelector(r.selectorText)) aus.push("Regel " + r.selectorText + " misst im Druck mit cqw, cqh oder cqmin");
        if (document.querySelector("#druck button, #druck .bild-zuege, #druck .los")) aus.push("Knöpfe oder Punkte aus der Bildschirmansicht im Druck");
        if (getComputedStyle(document.querySelector("#druck .blatt")).containerType !== "normal") aus.push(".blatt ist im Druck noch ein Container");
        return { aus, bogen: document.querySelectorAll("#druck .a4").length, seiten: document.querySelectorAll("#druck .blatt").length, sonst: [...document.body.children].filter(e => e.id !== "druck" && e.offsetHeight).length, druck: window._druck }; });
      pruefe(d.bogen === 3 * blatt * buecher.length && d.seiten === 48 * buecher.length && !d.sonst && d.druck, wo + ": Drucken (" + art + "): " + JSON.stringify(d).slice(0, 200)); d.aus.slice(0, 5).forEach(t => pruefe(false, wo + ": Drucken (" + art + "): " + t));
      await seite.emulateMedia({ media: null });
    }
    // Zurück-Geste: Druckseite -> Regal, Buch -> Regal, Regal -> Übersicht; danach über den Knopf ins Regal und wieder heraus
    const offen = () => seite.evaluate(() => document.querySelector(".schirm:not(.weg)").id), weg = [];
    await seite.goBack(); await seite.waitForTimeout(80); weg.push(await offen()); await tippe('#rgBuecher [data-buch="sport"]'); await seite.goBack(); await seite.waitForTimeout(80); weg.push(await offen(), await seite.evaluate(() => String(document.body.classList.contains("im-buch")) + document.querySelectorAll("#druck *").length));
    await seite.goBack(); await seite.waitForTimeout(80); weg.push(await offen()); await seite.click("#kBuecher"); await seite.click("#rgDrucken"); await seite.click("#drZurueck"); await seite.click("#regal .heim"); weg.push(await offen());
    pruefe(weg.join() === "regal,regal,false0,hub,hub", wo + ": Bücher, Zurück-Geste führt falsch: " + weg);
    // Strg+P: im Regal bleibt der Bogen leer (nichts wird ausgeblendet), bei offenem Buch kommt genau dieses Buch
    pruefe(await seite.evaluate(() => { const B = window.BUCH, d = document.getElementById("druck"), r = [], stand = () => d.querySelectorAll(".a4").length + (document.body.classList.contains("druckt") ? "ja" : "nein"), strgP = () => window.dispatchEvent(new Event("beforeprint"));
      B.regal(); strgP(); r.push(stand()); B.oeffne("sport", 5); strgP(); r.push(stand(), d.querySelector(".bt").textContent.trim()); B.halt(); B.regal(); r.push(stand()); return r.join(); }) === "0nein,4ja,Mampfi,0nein", wo + ": Bücher, Drucken mit Strg+P");
  },
  "spiele/lernen/noten/index.html": async (seite, wo) => {
    // erster Besuch: Lernweg mit sechs Leveln; ein Haken lässt sich setzen und wieder nehmen
    await seite.click("#startBtn");
    pruefe(await seite.evaluate(() => { const W = window.GAME.WEG, ids = {}; let gut = document.body.classList.contains("lernweg") && W.level.length === 6 && document.querySelectorAll("#weg .lw-level").length === 6 && document.querySelectorAll("#weg .lw-reihe .lw-abz1").length === 6 + W.extra.length;
      W.level.forEach(l => { [l].concat(l.aufgaben).forEach(x => { if (ids[x.id]) gut = false; ids[x.id] = 1; }); if (!l.abz.s || !l.abz.n || !l.ziel || l.aufgaben.some(a => !a.t || !a.x || !a.k.length)) gut = false; });
      W.extra.forEach(x => { if (ids[x.id] || !x.s || !x.n || !x.x) gut = false; ids[x.id] = 1; }); return gut; }), wo + ": Notenrally, Lernweg unvollständig");
    await seite.click('#weg [data-aufgabe="lesen2"] .lw-haken');
    pruefe(await seite.evaluate(() => window.GAME.S.haken.lesen2 === 1 && document.querySelector('#weg [data-aufgabe="lesen2"]').classList.contains("fertig")), wo + ": Notenrally, Aufgabe lässt sich nicht abhaken");
    await seite.click('#weg [data-aufgabe="lesen2"] .lw-haken');
    const ziele = await seite.evaluate(() => { const G = window.GAME, schlecht = []; G.WEG.level.forEach(l => l.aufgaben.forEach(a => a.k.forEach(k => { try { G.mode = "lernweg"; k[1](); if (G.mode === "lernweg" || (G.mode === "lieder" && !G.lied)) schlecht.push(a.id + "/" + k[0]); } catch (e) { schlecht.push(a.id + "/" + k[0] + ": " + e.message); } })));
      G.S.liedStufe = 0; G.S.liedArt = ""; G.S.nurLeicht = false; G.S.liedLh = "melodie"; G.S.liedHand = "r"; return schlecht; });
    pruefe(ziele.length === 0, wo + ": Notenrally, Lernweg-Knopf führt nicht ans Ziel: " + ziele.join(", "));
    await seite.click('#modeSeg [data-mode="lesen"]');
    const falsch = await seite.evaluate(() => {
      const G = window.GAME; let falsch = 0;
      for (const d of ["einsteiger", "normal", "expert"]) for (const c of ["violin", "bass"]) for (const m of ["lesen", "hoeren"]) {
        G.diff = d; G.clef = c; G.mode = m;
        for (let l = 1; l <= 4; l++) { G.level = l; for (let i = 0; i < 4; i++) { G.newQuestion(); const z = G.current(); if (G.answer(i % 2 ? z.m : z.m + 1) !== (i % 2 === 1)) falsch++; } }
      }
      G.diff = "normal"; G.clef = "violin"; return falsch;
    });
    pruefe(falsch === 0, wo + ": Notenrally wertet " + falsch + " Antworten falsch");
    // Lesen: Mit richtigen Antworten steigt die Stufe; die erreichte Stufe wird für den Lernweg gemerkt
    const rally = await seite.evaluate(() => { const G = window.GAME; G.diff = "einsteiger"; G.clef = "violin"; G.mode = "lesen"; G.level = 1; G.S.correctTotal = 0; G.S.rally = {};
      for (let i = 0; i < 5; i++) { G.newQuestion(); G.answer(G.current().m); }
      const r = { stufe: G.S.rally["einsteiger|violin|lesen"], hat: G.HAT.rally("einsteiger|violin|lesen"), tage: G.S.tage.length }; G.diff = "normal"; return r; });
    pruefe(rally.stufe === 2 && rally.hat === 2 && rally.tage === 1, wo + ": Notenrally merkt die erreichte Stufe nicht: " + JSON.stringify(rally));
    await seite.click('#modeSeg [data-mode="lieder"]');
    await seite.evaluate(() => { document.getElementById("liedMehr").open = true; });
    const lieder = await seite.evaluate(() => document.getElementById("liedWahl").options.length);
    for (let i = 0; i < lieder; i++) {
      await seite.selectOption("#liedWahl", { index: i });
      // linke Hand: jede angebotene Art zeichnen. Durchspielen: bei jedem Lied die leichteste Art mit der linken Hand allein und mit beiden
      // Händen; am PC bei jedem dritten Lied auch alle übrigen Arten mit beiden Händen (alles bei allen würde mehrere Minuten länger dauern).
      const arten = await seite.evaluate(() => [...document.getElementById("liedLh").options].filter(o => !o.disabled).map(o => o.value));
      const erste = arten[1], breit = seite.viewportSize().width > 600;
      for (const art of arten.reverse()) {
        await seite.selectOption("#liedLh", art);
        pruefe(await seite.evaluate(() => { const b = document.getElementById("liedNoten"); return !!b.querySelector(".ns-zeile .ton.jetzt") && !/NaN|undefined/.test(b.innerHTML); }), wo + ": Notenrally, Lied " + (i + 1) + ", linke Hand „" + art + "“ wird nicht richtig gezeichnet");
        if (art === "melodie" || (art !== erste && (!breit || i % 3))) continue;
        const h = await seite.evaluate(([a, haende]) => { const G = window.GAME, r = [];
          for (const hand of haende) {
            G.liedHand(hand); const L = G.lied; let n = 0, gut = L.hand === hand && L.lh === a && L.schritte.length > 0 && (L.schritte[0].l >= 0) === !!document.querySelector("#liedNoten .lton.jetzt") && (L.schritte[0].r >= 0) === !!document.querySelector("#liedNoten .ton.jetzt") && (hand === "b" || L.schritte[0].l >= 0);
            gut = gut && L.schritte.every(s => s.m.every(m => !!document.querySelector('#kb [data-midi="' + m + '"]'))) && document.querySelectorAll("#kb .hint").length === L.schritte[0].m.length;
            while (L.pos < L.schritte.length && n++ < 3000) L.offen.slice().forEach(m => G.submit(m, true));      // ohne Ton: Zehntausende Klänge würden die Prüfung bremsen
            gut = gut && L.pos === L.schritte.length && L.fehler === 0 && ((G.S.hand[L.id] || {})[hand] || {})[a] === 0;
            if (!gut) r.push(hand);
          }
          G.liedHand("r"); return r; }, [art, art === erste ? ["l", "b"] : ["b"]]);
        pruefe(h.length === 0, wo + ": Notenrally, Lied " + (i + 1) + ", linke Hand „" + art + "“ lässt sich nicht durchspielen: " + h.join(" "));
      }
      const r = await seite.evaluate(() => { const L = window.GAME.lied; let n = 0; while (L.pos < L.t.length && n++ < 500) { const m = L.t[L.pos].m; if (!document.querySelector('#kb [data-midi="' + m + '"]')) return false; window.GAME.submit(m); } return L.pos === L.t.length && L.fehler === 0; });
      pruefe(r, wo + ": Notenrally, Lied " + (i + 1) + " lässt sich nicht fehlerfrei durchspielen");
    }
    pruefe(lieder >= 45 && lieder === await seite.evaluate(() => LIEDER.filter({ fuer: "klavier" }).length), wo + ": Notenrally, Liedauswahl unvollständig (" + lieder + ")");
    // beide Hände: Ein Schritt wartet auf alle Töne; ein falscher Ton zählt als Fehler, ein schon gedrückter nicht; Tasten des E-Pianos zählen wie getippte
    const beide = await seite.evaluate(() => { const G = window.GAME; G.liedLaden("entchen"); G.liedLh("leicht"); G.liedHand("b"); const L = G.lied, r = { schritte: L.schritte.length, erster: L.schritte[0].m.slice().sort().join() };
      G.submit(60); r.halb = L.pos === 0 && L.offen.join() === "48"; G.submit(60); r.doppelt = L.fehler === 0; G.submit(50); r.fehler = L.fehler === 1 && L.pos === 0;
      G.midiEingang({ data: [0x90, 48, 80] }); r.midi = L.pos === 1; G.midiEingang({ data: [0x80, 48, 0] }); G.midiEingang({ data: [0x90, 62, 0] }); r.los = L.pos === 1 && L.fehler === 1;
      r.stand = document.getElementById("stats").textContent; G.liedHand("r"); G.liedLh("melodie");
      document.querySelector('#liedHand [data-hand="l"]').click(); r.knopf = G.lied.hand === "l" && G.lied.lh === "leicht" && document.getElementById("liedLh").value === "leicht";      // „linke Hand“ bei „nur Melodie“: nimmt die leichteste Art
      G.liedLaden("cancan"); r.ohne = document.querySelector('#liedHand [data-hand="b"]').disabled === !LIEDER.begleitArten(LIEDER.finde("cancan")).length;
      G.liedLaden("kl_tonleiter"); r.gesperrt = document.querySelector('#liedHand [data-hand="b"]').disabled && G.lied.hand === "r";
      G.liedHand("r"); G.liedLh("melodie"); return r; });
    pruefe(beide.schritte === 27 && beide.erster === "48,60" && beide.halb && beide.doppelt && beide.fehler && beide.midi && beide.los && beide.knopf && beide.ohne && beide.gesperrt && /beide Hände · Schritt 2 von 27/.test(beide.stand), wo + ": Notenrally, Spiel mit beiden Händen stimmt nicht: " + JSON.stringify(beide));
    // Lernweg: Die durchgespielten Lieder haben Aufgaben abgehakt und Abzeichen gebracht
    const weg = await seite.evaluate(() => { const G = window.GAME, st = LERNWEG.stand(G.WEG, G.S.haken); return { abz: G.S.abz.length, k3: st.level[2].fertig === (G.HAT.rally("einsteiger|bass|lesen") >= 3), beide: G.HAT.hand("b") >= 20 && G.HAT.hand("l") >= 20, sauber: G.S.abz.indexOf("sauber") >= 0, lieder: G.S.abz.indexOf("lieder25") >= 0 }; });
    pruefe(weg.abz >= 4 && weg.k3 && weg.beide && weg.sauber && weg.lieder, wo + ": Notenrally, Lernweg erkennt die gespielten Lieder nicht: " + JSON.stringify(weg));
    await seite.selectOption("#liedStufe", "4"); await seite.selectOption("#liedArt", "klassik");
    pruefe(await seite.evaluate(() => document.getElementById("liedWahl").options.length === LIEDER.filter({ stufe: 4, art: "klassik" }).length && window.GAME.lied.lied.stufe === 4), wo + ": Notenrally, Filter geht nicht");
    await seite.selectOption("#liedArt", ""); await seite.selectOption("#liedStufe", "0");
    await seite.click("#liedLeicht");
    pruefe(await seite.evaluate(() => document.getElementById("liedWahl").options.length === LIEDER.filter({ fuer: "klavier", leicht: true }).length && !!window.GAME.lied.lied.leicht && document.getElementById("liedLeicht").classList.contains("on")), wo + ": Notenrally, Filter „leichte linke Hand“ geht nicht");
    await seite.click("#liedLeicht");
    await seite.click('#modeSeg [data-mode="lernweg"]');
    pruefe(await seite.evaluate(() => ["buns", "entchen", "m5", "beide3", "beide8", "quintlied"].every(id => { const a = document.querySelector('#weg [data-aufgabe="' + id + '"]'); return a.classList.contains("fertig") && a.querySelector(".lw-haken").disabled; }) && getComputedStyle(document.getElementById("stage")).display === "none"), wo + ": Notenrally, Lernweg zeigt den Stand nicht");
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
      B.Z.alle = false; B.Z.lied = "stille"; B.alles(true);
      return { schlecht: schlecht, blaetter: blaetter, alle: alle, lieder: LIEDER.filter({ fuer: "klavier" }).length };
    });
    pruefe(r.schlecht.length === 0, wo + ": Liederbuch zeichnet nicht richtig: " + r.schlecht.join(", "));
    pruefe(r.alle === r.lieder && r.blaetter > 4 * r.lieder, wo + ": Liederbuch, „alle drucken“ zeigt " + r.alle + " von " + r.lieder + " Liedern");
    const schmal = await seite.evaluate(() => window.innerWidth < 1000);
    const zuSehen = id => seite.evaluate(i => getComputedStyle(document.getElementById(i)).display !== "none", id);
    const liste = async () => { if (!(await zuSehen("auswahl"))) { await seite.click("#zurListe"); await seite.waitForTimeout(200); } };
    const zeilen = () => seite.evaluate(() => [...document.querySelectorAll("#lieder .lw")].map(b => b.dataset.lied));
    const anzahl = f => seite.evaluate(f => LIEDER.filter(f).length, f);
    await liste();
    // Suche: koreanischer Titel; Umlaute, Akzente und Satzzeichen zählen nicht
    await seite.fill("#suche", "아리랑"); await seite.waitForTimeout(250);
    pruefe((await zeilen()).join() === "arirang" && /1 von/.test(await seite.textContent("#zahl")), wo + ": Liederbuch, Suche nach koreanischem Titel findet nichts");
    for (const [frage, soll] of [["fur elise", "elise"], ["rock n roll", "rocknroll_g,saints_rock"], ["Gläub", "adeste"], ["gothic", "diesirae,gothic_dm,walzer_em"]]) {
      await seite.fill("#suche", frage); await seite.waitForTimeout(250);
      const z = (await zeilen()).sort().join(); pruefe(z === soll, wo + ": Liederbuch, Suche „" + frage + "“ findet " + z);
    }
    await seite.fill("#suche", "아리랑"); await seite.waitForTimeout(250);
    await seite.click('#lieder .lw[data-lied="arirang"]');
    pruefe(await seite.evaluate(() => /아리랑/.test(document.querySelector("#blatt h2").textContent) && /#lied=arirang&/.test(location.hash)), wo + ": Liederbuch, koreanischer Titel fehlt auf dem Blatt");
    if (schmal) {      // am Handy: nach der Wahl das Blatt statt der Liste; die Zurück-Taste führt wieder zur Liste
      pruefe(!(await zuSehen("auswahl")) && await zuSehen("buehne"), wo + ": Liederbuch zeigt am Handy nach der Wahl nicht das Blatt");
      await seite.goBack(); await seite.waitForTimeout(300);
      pruefe(await zuSehen("auswahl") && !(await zuSehen("buehne")) && await seite.evaluate(() => location.hash === "#liste"), wo + ": Liederbuch, Zurück-Taste führt nicht zur Liste");
    } else pruefe(await zuSehen("auswahl") && await zuSehen("buehne"), wo + ": Liederbuch, am PC stehen Liste und Blatt nicht nebeneinander");
    await liste(); await seite.click("#sucheWeg");
    // Genre und Stufe als Knöpfe mit Zahlen, zusammen wirksam; Zurücksetzen
    const rock = await anzahl({ art: "rock", fuer: "klavier" });
    await seite.click('#genres [data-genre="rock"]');
    pruefe((await zeilen()).length === rock && rock >= 20 && new RegExp("Rock und Blues\\s*" + rock).test(await seite.textContent('#genres [data-genre="rock"]')), wo + ": Liederbuch, Genre Rock zeigt nicht alle Rockstücke");
    await seite.click('#stufen [data-stufe="4"]');
    pruefe((await zeilen()).length === await anzahl({ art: "rock", stufe: 4, fuer: "klavier" }) && /Stufe 4/.test(await seite.textContent("#stufeText")), wo + ": Liederbuch, Stufe 4 im Genre Rock stimmt nicht");
    await seite.click("#fWeg");
    pruefe((await zeilen()).length === await anzahl({ fuer: "klavier" }) && await seite.evaluate(() => document.getElementById("fWeg").hidden), wo + ": Liederbuch, „Auswahl zurücksetzen“ geht nicht");
    // Sortieren
    await seite.selectOption("#sort", "titel");
    pruefe(await seite.evaluate(() => { const t = [...document.querySelectorAll("#lieder .lw")].map(b => LIEDER.finde(b.dataset.lied).titel); return t.length > 50 && t.every((x, i) => !i || t[i - 1].localeCompare(x, "de") <= 0); }), wo + ": Liederbuch, Sortierung nach Titel stimmt nicht");
    await seite.selectOption("#sort", "genre");
    pruefe(await seite.evaluate(() => document.querySelector("#lieder h3").textContent === "Rock und Blues"), wo + ": Liederbuch, Sortierung nach Genre beginnt nicht mit Rock");
    await seite.selectOption("#sort", "stufe");
    // Neu: nur Lieder aus den letzten Runden, jedes mit Marke
    if (await seite.evaluate(() => !document.getElementById("fNeu").hidden)) {
      await seite.click("#fNeu");
      pruefe(await seite.evaluate(() => { const z = [...document.querySelectorAll("#lieder .lw")]; return z.length > 0 && z.every(b => window.LIEDERBUCH.istNeu(LIEDER.finde(b.dataset.lied)) && b.querySelector(".marke")) && /^Dazugekommen/.test(document.querySelector("#lieder h3").textContent); }), wo + ": Liederbuch, „Neu“ zeigt andere Lieder");
      await seite.click("#fNeu"); await seite.selectOption("#sort", "stufe");
    }
    // Merkliste: Stern in der Liste, Schalter zeigt nur gemerkte Lieder, bleibt nach dem Neuladen; blättern und Stern über dem Blatt
    await seite.click('#lieder .ls[data-stern="boogie_c"]'); await seite.click('#lieder .ls[data-stern="entertainer"]'); await seite.click("#fMerk");
    pruefe((await zeilen()).sort().join() === "boogie_c,entertainer", wo + ": Liederbuch, Merkliste zeigt " + (await zeilen()).join());
    await seite.reload(); await seite.waitForSelector("#lieder .lw");
    pruefe((await zeilen()).sort().join() === "boogie_c,entertainer" && await seite.evaluate(() => document.getElementById("fMerk").getAttribute("aria-pressed") === "true"), wo + ": Liederbuch, Merkliste bleibt nach dem Neuladen nicht");
    await liste(); await seite.click('#lieder .lw[data-lied="boogie_c"]'); await seite.click("#nach");
    pruefe(await seite.evaluate(() => window.LIEDERBUCH.Z.lied === "entertainer" && /2 \/ 2/.test(document.getElementById("pos").textContent) && /The Entertainer/.test(document.querySelector("#blatt h2").textContent)), wo + ": Liederbuch, „nächstes Lied“ geht nicht");
    await seite.click("#stern");
    pruefe(await seite.evaluate(() => window.LIEDERBUCH.Z.merkliste.join() === "boogie_c" && document.getElementById("stern").getAttribute("aria-pressed") === "false"), wo + ": Liederbuch, Stern über dem Blatt geht nicht");
    await liste(); await seite.click("#fMerk");
    // Die Auswahl „Linke Hand“ ist eine Darstellung und kein Filter: Sie blendet nie Lieder aus, auch nicht mit einer alten gespeicherten Auswahl
    await seite.evaluate(() => { const z = JSON.parse(localStorage.getItem("liederbuch") || "{}"); z.leicht = true; z.satz = true; localStorage.setItem("liederbuch", JSON.stringify(z)); });
    await seite.reload(); await seite.waitForSelector("#lieder .lw"); await liste();
    await seite.click('#lieder .lw[data-lied="sailor"]'); await seite.selectOption("#art", "leicht");
    pruefe(await seite.evaluate(() => document.querySelectorAll("#lieder .lw").length === LIEDER.filter({ fuer: "klavier" }).length && /leichter Satz/.test(document.querySelector("#blatt .von").textContent) && document.querySelectorAll("#blatt .ns-zeile .lton").length >= 16 &&
      /art=leicht$/.test(location.hash) && /Quinte/.test(document.getElementById("hinweis").textContent) && document.getElementById("artName").textContent === "Linke Hand" && document.getElementById("ersatz").textContent === ""), wo + ": Liederbuch, leichter Satz für die linke Hand fehlt oder blendet Lieder aus");
    // Gibt es die gewählte Art für ein Lied nicht: nächstliegende zeigen, das sagen, Liste und Auswahl bleiben
    await liste(); await seite.click('#lieder .lw[data-lied="menuett_g"]');
    pruefe(await seite.evaluate(() => document.getElementById("art").value === "satz" && /leichter Satz.*nicht.*ausgeschrieben/.test(document.getElementById("ersatz").textContent) && window.LIEDERBUCH.Z.art === "leicht" &&
      document.querySelectorAll("#lieder .lw").length === LIEDER.filter({ fuer: "klavier" }).length), wo + ": Liederbuch sagt nicht, dass es die gewählte linke Hand für dieses Stück nicht gibt");
    await liste(); await seite.click('#lieder .lw[data-lied="boogie_c"]'); await seite.selectOption("#art", "satz");
    pruefe(await seite.evaluate(() => /eigenes Stück/.test(document.querySelector("#blatt .fuss").textContent) && document.querySelectorAll("#blatt .ns-zeile .lton").length >= 180 && document.getElementById("ersatz").textContent === ""), wo + ": Liederbuch, Boogie mit ausgeschriebener linker Hand fehlt");
    // Anhören mit halbem Tempo: läuft, markiert Töne, hält an
    await liste(); await seite.click('#lieder .lw[data-lied="hymne_c"]'); await seite.selectOption("#tempo", "0.5"); await seite.click("#hoeren"); await seite.waitForTimeout(1200);
    pruefe(await seite.evaluate(() => /Stopp/.test(document.getElementById("hoeren").textContent) && !!document.querySelector("#blatt .ton.jetzt")), wo + ": Liederbuch, Anhören startet nicht oder markiert keine Töne");
    await seite.click("#hoeren"); await seite.selectOption("#tempo", "1");
    pruefe(await seite.evaluate(() => /Anhören/.test(document.getElementById("hoeren").textContent) && window.LIEDERBUCH.Z.tempo === 1), wo + ": Liederbuch, Anhören hält nicht an");
    // Gitarrenübung in der 5. Lage: Tabulatur mit Bund 5 bis 8, kein Klavierblatt
    await seite.click('[data-fuer="gitarre"]'); await liste(); await seite.click('#lieder .lw[data-lied="ue_pent_a"]'); await seite.selectOption("#art", "tab");
    pruefe(await seite.evaluate(() => { const z = [...document.querySelectorAll("#blatt .ns-zeile .ton text")].map(t => +t.textContent).filter(n => !isNaN(n)); return z.length === 24 && z.every(n => n >= 5 && n <= 8) && !!document.querySelector("#blatt .erkl") &&
      document.querySelectorAll("#lieder .lw").length === LIEDER.filter({ fuer: "gitarre" }).length && document.getElementById("artName").textContent === "Ansicht"; }), wo + ": Liederbuch, Übung in der 5. Lage steht nicht in der Lage");
    await seite.click('[data-fuer="klavier"]');
    pruefe(await seite.evaluate(() => LIEDER.finde(window.LIEDERBUCH.Z.lied).nur !== "gitarre"), wo + ": Liederbuch zeigt eine Gitarrenübung als Klavierblatt");
    await seite.click('[data-fuer="gitarre"]'); await liste(); await seite.click('#stufen [data-stufe="3"]'); await seite.click('#lieder .lw[data-lied="greensleeves"]');
    await seite.selectOption("#art", "akkorde"); await seite.click("#namen"); await seite.click("#gross");
    pruefe(await seite.evaluate(() => /#lied=greensleeves&fuer=gitarre&art=akkorde$/.test(location.hash) && document.querySelectorAll("#lieder .lw").length === LIEDER.filter({ stufe: 3, fuer: "gitarre" }).length && !!document.querySelector("#blatt .ns-schema")), wo + ": Liederbuch, Auswahl oder Adresse stimmt nicht");
    await seite.click("#namen"); await seite.click("#gross"); await liste(); await seite.click("#fWeg"); await seite.click('[data-fuer="klavier"]');
  },
  "spiele/lernen/koreanisch/index.html": async (seite, wo) => {
    // eine Lerneinheit anklicken
    await seite.click('[data-akt="einheit"]');
    for (let i = 0; i < 30; i++) await seite.evaluate(() => { const b = document.querySelector("#v-einheit .knoepfe .haupt") || document.querySelector('#v-einheit [data-g="3"]') || document.querySelector("#v-einheit .wahl button") || document.querySelector("#v-einheit [data-akt=stein]:not([disabled])"); if (b) b.click(); });
    pruefe(await seite.evaluate(() => window.KO.tag().neu > 0), wo + ": Koreanisch, Lerneinheit zählt keine neuen Karten");
    await seite.evaluate(() => { if (window.UI.einheit) window.UI.akt.abbruch.call(window.UI); });
    const karten = await seite.evaluate(() => JSON.stringify(window.KO.stand.karten));
    // letzte Bewertung zurücknehmen: Stand der Karte und Zähler wie vorher
    const zurueck = await seite.evaluate(() => {
      const KO = window.KO, UI = window.UI; UI.starteEinheit(5);
      for (let i = 0; i < 40 && UI.jetzt; i++) {
        const b = document.querySelector('#v-einheit [data-g="3"]');
        if (b) { const vor = JSON.stringify([KO.stand.karten, KO.tag().neu, UI.einheit.fertig]), karte = UI.jetzt.karte; b.click(); if (!UI.einheit) return "Einheit zu kurz"; const da = !!KO.stand.karten[karte]; document.querySelector("#v-einheit [data-akt=rueckgaengig]").click();
          const gut = da && JSON.stringify([KO.stand.karten, KO.tag().neu, UI.einheit.fertig]) === vor && UI.jetzt.karte === karte; UI.akt.abbruch.call(UI); return gut ? "gut" : "Stand nicht wiederhergestellt"; }
        const w = document.querySelector("#v-einheit .knoepfe .haupt") || document.querySelector("#v-einheit .wahl button") || document.querySelector("#v-einheit [data-akt=stein]:not([disabled])"); if (!w) return "kein Knopf"; w.click();
      }
      return "keine Bewertung erreicht";
    });
    pruefe(zurueck === "gut", wo + ": Koreanisch, Bewertung zurücknehmen: " + zurueck);
    const kartenDavor = await seite.evaluate(() => JSON.stringify(window.KO.stand.karten));
    // Themenübungen: Lektionen, Regel, Zahlen, Verbformen, Wortbausteine, Lehnwörter und kurze Runde; jede Übungsart, per Klick; jede vierte Antwort falsch
    const spiele = () => seite.evaluate(async () => {
      const UI = window.UI, UE = window.UE, KO = window.KO, warte = ms => new Promise(r => setTimeout(r, ms));
      const box = () => document.getElementById("v-" + UI.ansicht);
      const lege = (a, falsch, akt) => {
        const ziel = falsch ? a.S.richtig.slice().reverse() : a.S.richtig, benutzt = {};
        if (falsch && ziel.join("") === a.S.richtig.join("")) ziel[0] = a.S.steine.find(s => s !== ziel[0]) || ziel[0];
        for (const z of ziel) { let nr = a.S.steine.findIndex((s, i) => s === z && !benutzt[i]); if (nr < 0) nr = a.S.steine.findIndex((s, i) => !benutzt[i]); benutzt[nr] = 1; box().querySelector("[data-akt=" + akt + '][data-nr="' + nr + '"]').click(); }
      };
      if (UI.ansicht === "paare") {
        for (let n = 0; n < 60 && UI.P; n++) {
          const P = UI.P, d = P.links.find(x => !P.weg[x.id]); if (!d) { await warte(120); continue; }
          if (n === 1) { const f = P.rechts.findIndex(x => x.id !== d.id && !P.weg[x.id]); if (f >= 0) { UI.paarWahl("l", P.links.indexOf(d)); UI.paarWahl("r", f); await warte(450); } }
          box().querySelector('[data-s="l"][data-i="' + P.links.indexOf(d) + '"]').click(); box().querySelector('[data-s="r"][data-i="' + P.rechts.indexOf(d) + '"]').click();
          if (n % 5 === 4) await warte(480);
        }
        await warte(500); return UI.P ? "Paare: kein Ende" : "ende";
      }
      if (UI.ansicht === "blitz") {
        UI.BLITZ_ZEIT = 1; box().querySelector("[data-akt=blitzLos]").click();
        for (let n = 0; n < 4 && UI.Z && UI.Z.jetzt; n++) { box().querySelector('[data-akt=blitz][data-j="' + (UI.Z.jetzt.stimmt ? 1 : 0) + '"]').click(); await warte(190); }
        const gut = UI.Z ? UI.Z.richtig : -1; await warte(1300); return UI.Z ? "Blitz: kein Ende" : gut === 4 ? "ende" : "Blitz: " + gut + " von 4 gezählt";
      }
      if (UI.ansicht === "gespraech") {
        KO.ton.spiele = (d, l, f) => { if (f) setTimeout(f, 1); };
        for (let n = 0; n < 60 && UI.gs; n++) {
          const g = UI.gs; if (!g.wahl) { await warte(120); continue; }
          if (n % 2 === 0 && !g.falsch) { const f = g.wahl.findIndex(w => !w.ok); box().querySelectorAll(".aw")[f].click(); if (!box().querySelector(".grund")) return "Gespräch: keine Begründung"; }
          box().querySelectorAll(".aw")[g.wahl.findIndex(w => w.ok)].click(); await warte(60);
        }
        if (UI.gs) return "Gespräch: kein Ende"; if (!box().querySelector(".neust, .karte")) return "Gespräch: Auswertung fehlt";
        box().querySelector("[data-akt=gsRolle]").click();
        for (let n = 0; n < 60 && UI.gs; n++) { const h = box().querySelector(".antworten .haupt"); if (h) h.click(); else await warte(120); }
        return UI.gs ? "Rolle: kein Ende" : "ende";
      }
      for (let n = 1; n < 400; n++) {
        const U = UI.ueb; if (!U || !U.jetzt) return "ende";
        const a = U.jetzt, falsch = n % 4 === 0 && !a.wdh, b = box();
        if (a.art === "karte") { b.querySelector("[data-akt=uebAuf]").click(); b.querySelector('[data-ok="' + (falsch ? 0 : 1) + '"]').click(); continue; }
        if (a.art === "bau") {
          const ziel = falsch ? a.B.richtig.slice().reverse() : a.B.richtig, benutzt = {};
          ziel.forEach(w => { const nr = a.B.steine.findIndex((s, i) => s === w && !benutzt[i]); benutzt[nr] = 1; box().querySelector('[data-akt=uebStein][data-nr="' + nr + '"]').click(); });
        } else if (a.S) { if (new Set(a.S.steine).size < 2 || a.S.richtig.some(z => !a.S.steine.includes(z))) return "Silben unbrauchbar: " + JSON.stringify(a.S); lege(a, falsch, "uebLege"); }
        else if (a.art === "zahlTipp") { (falsch ? "7" : a.d.ziffern).split("").forEach(z => box().querySelector('[data-z="' + z + '"]').click()); box().querySelector("[data-akt=uebTippFertig]").click(); }
        else {
          if (a.wahl.length !== 4 || new Set(a.wahl).size !== 4 || !a.wahl.includes(a.richtig)) return "Antworten unbrauchbar: " + JSON.stringify(a.wahl);
          b.querySelectorAll(".wahl button")[falsch ? a.wahl.findIndex(w => w !== a.richtig) : a.wahl.indexOf(a.richtig)].click();
        }
        if (!UI.ueb.jetzt.geloest) return "Aufgabe nicht gelöst: " + a.art;
        if (UI.ueb.jetzt.ok === falsch && a.art !== "bau") return "falsch gewertet: " + a.art + " " + a.d.ko;
        if (!box().querySelector(".urteil")) return "Rückmeldung fehlt: " + a.art;
        box().querySelector("[data-akt=uebWeiter]").click();
      }
      return "kein Ende";
    });
    for (const thema of ["a1-03", "b1-05", "grund", "r:a2-01n1", "z:geld1", "z:anteil", "f:A1", "f:notiz", "b:5", "b:B1", "l:de"]) {
      await seite.evaluate(t => window.UI.akt.thema.call(window.UI, { getAttribute: () => t }), thema);
      const arten = await seite.evaluate(() => [...document.querySelectorAll("#v-thema [data-akt=uebStart]")].map(b => b.dataset.art));
      pruefe(arten.length > 0, wo + ": Koreanisch, Thema " + thema + " bietet keine Übung");
      if (thema === "a1-03") pruefe(["gespraech", "silben", "diktat", "paare", "blitz", "misch", "bau", "gram"].every(a => arten.includes(a)), wo + ": Koreanisch, Lektion bietet nicht alle Übungen: " + arten);
      for (const art of arten) {
        await seite.evaluate(t => window.UI.akt.thema.call(window.UI, { getAttribute: () => t }), thema);
        await seite.click('#v-thema [data-art="' + art + '"]');
        const r = await spiele();
        pruefe(r === "ende", wo + ": Koreanisch, " + thema + " / " + art + ": " + r);
      }
    }
    for (let i = 0; i < 4; i++) { await seite.evaluate(() => window.UI.akt.uebRunde.call(window.UI)); const n = await seite.evaluate(() => window.UI.ueb.gesamt), r = await spiele(); pruefe(r === "ende" && n === 10, wo + ": Koreanisch, kurze Runde (" + n + " Aufgaben): " + r); }
    // alle 60 Gespräche lassen sich zeigen; Stempel nach fehlerfreiem Durchgang
    const stempel = await seite.evaluate(() => { const UI = window.UI, KO = window.KO, T = window.UE.thema("a1-05"); delete KO.stand.stempel["a1-05"]; const neu = UI.stempelPruefen(T, { wort: { g: 9, r: 8 }, hoer: { g: 4, r: 4 }, satz: { g: 8, r: 5 } }).map(s => s[0]).join(); return neu + "|" + Object.keys(KO.stand.stempel["a1-05"] || {}).join(); });
    pruefe(stempel === "wort|wort", wo + ": Koreanisch, Stempel falsch vergeben: " + stempel);
    pruefe(kartenDavor === await seite.evaluate(() => JSON.stringify(window.KO.stand.karten)), wo + ": Koreanisch, Themenübungen haben die Lernkarten verändert");
    // jede Grammatikseite zeichnen: Bauplan, Kurzprüfung, Baukasten; Adresse und Zurück-Taste
    const seiten = await seite.evaluate(() => { const UI = window.UI, aus = []; window.KO.regeln.forEach(r => { UI.regelId = r.id; UI.male_regel(); const v = document.getElementById("v-regel"); if (r.art === "regel" && !v.querySelector(".bauplan .bz")) aus.push(r.id + " ohne Bauplan"); if (/undefined|NaN|\[object/.test(v.textContent)) aus.push(r.id + " fehlerhafter Text"); if (window.FO.SEITEN[r.id] && !v.querySelector(".kasten .ke b")) aus.push(r.id + " Baukasten leer"); }); return aus; });
    pruefe(!seiten.length, wo + ": Koreanisch, Grammatikseiten: " + seiten.slice(0, 5).join("; "));
    await seite.evaluate(() => { const UI = window.UI; UI.brichAb(); UI.zeig("heute"); UI.zeig("grammatik"); });
    await seite.click("#gListe details summary"); await seite.click("#gListe details[open] .regelz");
    pruefe(await seite.evaluate(() => window.UI.ansicht === "regel" && /^#regel\//.test(location.hash)), wo + ": Koreanisch, Regelseite hat keine Adresse");
    await seite.click("#v-regel [data-akt=gtWahl]"); pruefe(await seite.evaluate(() => !!document.querySelector("#kurztest .urteil")), wo + ": Koreanisch, Kurzprüfung ohne Rückmeldung");
    if (await seite.$("#v-regel [data-akt=regelUeben]")) { await seite.click("#v-regel [data-akt=regelUeben]"); await seite.goBack(); await seite.waitForFunction(() => window.UI.ansicht !== "uebung", null, { timeout: 5000 }).catch(() => fehler.push(wo + ": Koreanisch, Zurück-Taste beendet die Übung nicht")); }
    for (let i = 0; i < 4 && await seite.evaluate(() => window.UI.ansicht !== "grammatik"); i++) { await seite.goBack(); await seite.waitForTimeout(80); }
    pruefe(await seite.evaluate(() => window.UI.ansicht === "grammatik" && !!document.querySelector("#gListe details[open]")), wo + ": Koreanisch, Zurück-Taste führt nicht zur Grammatikliste oder die Gruppe ist wieder zu");
    for (const s of ["A1", "A2", "B1", ""]) { await seite.click('#v-grammatik [data-akt=gStufe][data-w="' + s + '"]'); pruefe(await seite.evaluate(() => document.querySelectorAll("#gListe details").length > 5), wo + ": Koreanisch, Grammatik Stufe " + s + " leer"); }
    await seite.click('#v-grammatik [data-akt=gOrdnung][data-w="lektion"]'); pruefe(await seite.evaluate(() => document.querySelectorAll("#gListe details").length === 61), wo + ": Koreanisch, Grammatik nach Lektion unvollständig"); await seite.click('#v-grammatik [data-akt=gOrdnung][data-w="zweck"]');
    for (const w of ["gespraeche", "zahlen", "formen", "bausteine", "lehn"]) { await seite.evaluate(x => window.UI.akt.werk.call(window.UI, { getAttribute: n => n === "data-id" ? x : null }), w); pruefe(await seite.evaluate(() => document.querySelectorAll("#v-werk .zeile, #v-werk .steinwand button").length >= 3 && document.documentElement.scrollWidth <= innerWidth), wo + ": Koreanisch, Werkstatt " + w + " leer oder zu breit"); }
    await seite.click('nav [data-akt="suche"]'); await seite.fill("#such", "weil"); pruefe(await seite.evaluate(() => document.querySelectorAll("#treffer .regelz").length > 0 && document.querySelectorAll("#treffer .ding").length > 0), wo + ": Koreanisch, Suche findet nicht beides, Sätze und Grammatik");
    await seite.fill("#such", ""); await seite.click('#v-karten [data-r="eigene"]');
    // Sicherungsdatei teilen (das Teilen-Menü wird nachgestellt) und wieder einlesen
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
    await seite.click('#v-heute [data-akt="kopieLaden"]');                // die Kopie enthält auch Stempel und Bestwerte
    pruefe(await seite.evaluate(() => Object.keys(window.KO.stand.karten).length) === vorher && vorher > 0, wo + ": Koreanisch, Kopie stellt den Lernstand nicht wieder her");
    for (const ziel of ["ueben", "lektionen", "grammatik", "karten", "mehr", "heute"]) await seite.click('nav [data-ziel="' + ziel + '"]');
  },
  "spiele/lernen/segeln/index.html": (seite, wo) => anspielenSegeln(seite, wo, { pruefe, fehler, BASIS }),
  "spiele/lernen/linux/index.html": async (seite, wo) => {
    // jede Ansicht öffnen, Befehlsliste in allen Stufen, Suche
    for (const ziel of ["befehle", "ueben", "terminal", "mitreden", "start"]) await seite.click('nav [data-ziel="' + ziel + '"]');
    await seite.click('nav [data-ziel="befehle"]');
    for (const s of [2, 3, 1]) { await seite.click('#v-befehle .reiter [data-s="' + s + '"]'); pruefe(await seite.evaluate(st => document.querySelectorAll("#bListe details").length === window.LX.L.befehle.filter(c => c.s === st).length, s), wo + ": Linux, Befehlsliste der Stufe " + s + " unvollständig"); }
    await seite.evaluate(() => document.querySelectorAll("#bListe details").forEach(d => { d.open = true; }));
    await seite.fill("#bSuche", "journal"); pruefe(await seite.evaluate(() => !!document.getElementById("b-journalctl") && !document.getElementById("b-pwd")), wo + ": Linux, Suche filtert nicht");
    await seite.click('nav [data-ziel="mitreden"]'); await seite.evaluate(() => document.querySelectorAll("#v-mitreden details").forEach(d => { d.open = true; }));
    // Fragerunden: jede Art einmal durch, die dritte Frage absichtlich falsch (sie kommt am Ende wieder)
    for (const art of ["mix", "tip", "bed", "bef", "beg"]) {
      await seite.click('nav [data-ziel="ueben"]'); await seite.click('#v-ueben [data-s="0"]'); await seite.click('#v-ueben [data-art="' + art + '"]'); await seite.click('#v-ueben [data-akt="rundeLos"]');
      let n = 0, ende = false;
      for (; n < 40 && !ende; n++) {
        const f = await seite.evaluate(() => { const R = window.LX.runde(), q = R && R.nr < R.fragen.length ? R.fragen[R.nr] : null; return q && { typ: q.typ, a: q.a, wahl: q.wahl, richtig: q.richtig, wdh: !!q.wdh }; });
        if (!f) { ende = true; break; }
        const falsch = n === 2;
        pruefe(!(await seite.isVisible("#rWeiter")), wo + ": Linux, Runde " + art + ": „Weiter“ ist schon vor der Antwort zu sehen");
        if (f.typ === "tip") { await seite.fill("#rEin", falsch ? "quatsch" : "  " + f.a[f.a.length - 1].replace(/ /g, "  ")); await seite.click("#rForm button"); }
        else { if (f.wahl.length !== 4 || new Set(f.wahl).size !== 4 || !f.wahl.includes(f.richtig)) fehler.push(wo + ": Linux, Antworten unbrauchbar: " + JSON.stringify(f.wahl)); await seite.click('#v-runde .wahl [data-i="' + (falsch ? f.wahl.findIndex(w => w !== f.richtig) : f.wahl.indexOf(f.richtig)) + '"]'); }
        pruefe(await seite.evaluate(falsch => { const u = document.getElementById("rUrteil"); return !u.hidden && !!u.querySelector(falsch ? ".schlecht" : ".gut"); }, falsch), wo + ": Linux, Runde " + art + ": Frage " + (n + 1) + " falsch gewertet");
        await seite.click("#rWeiter");
        ende = await seite.evaluate(() => { const R = window.LX.runde(); return R.nr >= R.fragen.length; });
      }
      pruefe(n === 11 && await seite.evaluate(() => { const R = window.LX.runde(); return R.richtig === 9 && R.erste === 10 && !!document.querySelector("#v-runde .zahlen"); }), wo + ": Linux, Runde " + art + " endet nicht nach zehn Fragen und einer Wiederholung mit der Auswertung (" + n + " Fragen)");
    }
    pruefe(await seite.evaluate(() => { const st = window.LX.stand(), s = JSON.parse(localStorage.getItem("linux_v1")); return Object.keys(st.k).length > 20 && JSON.stringify(s.k) === JSON.stringify(st.k); }), wo + ": Linux, Lernstand wird nicht gespeichert");
    // Übungsterminal: erste Mission über die Tastatur, mit Tab, Verlauf und Tipp; dann alle Missionen mit ihren Musterlösungen
    await seite.click('nav [data-ziel="terminal"]'); await seite.click('#v-terminal [data-id="erste"]');
    await seite.click('#v-mission [data-akt="tipp"]'); pruefe(await seite.evaluate(() => /Tipp/.test(document.getElementById("mTipp").textContent)), wo + ": Linux, Tipp erscheint nicht");
    for (const z of ["pwd", "ls"]) { await seite.fill("#tEin", z); await seite.press("#tEin", "Enter"); }
    await seite.fill("#tEin", "cd Dok"); await seite.press("#tEin", "Tab"); pruefe(await seite.inputValue("#tEin") === "cd Dokumente/", wo + ": Linux, Tab ergänzt den Ordner nicht"); await seite.press("#tEin", "Enter");
    await seite.press("#tEin", "ArrowUp"); pruefe(await seite.inputValue("#tEin") === "cd Dokumente/", wo + ": Linux, Pfeil hoch holt den letzten Befehl nicht"); await seite.fill("#tEin", "");
    pruefe(await seite.evaluate(() => window.LX.mission().nr === 3 && document.querySelectorAll("#tAus .o").length >= 4 && /Schritt 4 von 7/.test(document.getElementById("mKopf").textContent)), wo + ": Linux, Mission zählt die Schritte nicht");
    await seite.click('#tTasten [data-z="/"]'); pruefe(await seite.inputValue("#tEin") === "/", wo + ": Linux, Zeichentaste schreibt nicht"); await seite.fill("#tEin", "");
    const anzahl = await seite.evaluate(() => window.LX.L.missionen.length);
    for (let m = 0; m < anzahl; m++) {
      await seite.click('#v-mission [data-akt="mEnde"]'); await seite.click("#v-terminal .liste .zeile:nth-child(" + (m + 1) + ")");
      const zeilen = await seite.evaluate(m => window.LX.L.missionen[m].schritte.flatMap(s => [].concat(s.l)), m);
      for (const z of zeilen) { await seite.fill("#tEin", z); await seite.press("#tEin", "Enter"); }
      pruefe(await seite.evaluate(m => { const M = window.LX.L.missionen[m]; return !!window.LX.stand().m[M.id] && /geschafft/.test(document.getElementById("mKopf").textContent); }, m), wo + ": Linux, Mission " + (m + 1) + " wird mit den Musterlösungen nicht fertig");
      const breit = await seite.evaluate(() => { const t = document.getElementById("term"); return Math.max(document.documentElement.scrollWidth - window.innerWidth, t.scrollWidth - t.clientWidth); });
      pruefe(breit <= 0, wo + ": Linux, Mission " + (m + 1) + ": Übungsterminal ist " + breit + " px zu breit");
    }
    await seite.click('#v-mission [data-akt="mEnde"]'); await seite.click('#v-terminal [data-akt="frei"]');
    await seite.fill("#tEin", "sudo dnf install cowsay && cowsay Muh"); await seite.press("#tEin", "Enter"); await seite.press("#tEin", "Control+l");
    pruefe(await seite.evaluate(() => document.getElementById("tAus").children.length === 0 && !!window.LX.mission().sh.pakete.cowsay), wo + ": Linux, freies Üben oder Strg+L geht nicht");
    await seite.click('#v-mission [data-akt="mEnde"]'); await seite.click('nav [data-ziel="start"]');
    pruefe(await seite.evaluate(() => window.LX.punkte() >= 30 && document.getElementById("rangName").textContent === window.LX.rang(window.LX.punkte()).n && document.querySelectorAll("#v-start .fz").length === 5), wo + ": Linux, Startseite zeigt Rang oder Fortschritt nicht");
  }
};
// Mini-Flitzer steht in flitzer.mjs
if ("spiele/flitzer/index.html".includes(NUR)) SEITEN.push("spiele/flitzer/index.html");
ANSPIELEN["spiele/flitzer/index.html"] = (seite, wo) => flitzerSpielen(seite, wo, pruefe);

// Panzer: drei Computer spielen zwei Runden ganz durch (Rundenende, Endergebnis); Mensch gegen Computer: Zielen über die Knöpfe, Schuss, Laden mit
// Kauf, Schild in der nächsten Runde, Waffenwahl, Fortsetzen nach dem Neuladen. Dann auf ebenem Boden einzeln: Windstärke aus dem Menü, Wind in jedem
// Zug anders, Fahren mit begrenztem Sprit, Halt am Ufer, Rückstoß, Kiste, Untergang mit Abschuss, steigendes Wasser, Spielstand der ersten Fassung
ANSPIELEN["spiele/panzer/index.html"] = async (seite, wo) => {
  const P = f => seite.evaluate(f), sagt = (ok, text) => pruefe(ok, wo + ": Panzer, " + text);
  await P(() => window.PANZER.neu({ runden: 2, wind: "stark", spieler: [{ name: "A", art: "ki", stufe: "schwer" }, { name: "B", art: "ki", stufe: "leicht" }, { name: "C", art: "ki", stufe: "mittel" }] }));
  for (const runde of [1, 2]) {
    sagt(await P(() => window.PANZER.bis("rundeEnde", 900)), "Runde " + runde + " der Computer endet nicht");
    sagt(await seite.evaluate(r => { const Z = window.PANZER.Z, b = Z.bericht; return b && b.runde === r && b.zeilen.length === 3 && Z.spieler.every(sp => sp.verdient > 0) &&
      (b.sieger < 0 || b.zeilen[b.sieger].verdienst >= 2500); }, runde), "Abrechnung der Runde " + runde + " stimmt nicht");
    await seite.click("#ueber [data-aktion='weiter']");
  }
  sagt(await P(() => window.PANZER.Z.phase === "gesamt" && /Gesamtsieger|Gleichstand/.test(document.getElementById("ueberInhalt").textContent) && !localStorage.getItem("panzer_spiel")), "Endergebnis fehlt oder Spielstand bleibt liegen");
  await P(() => window.PANZER.neu({ runden: 3, spieler: [{ name: "Mensch", art: "mensch" }, { name: "Rechner", art: "ki", stufe: "leicht" }] }));
  await seite.waitForTimeout(200);
  sagt(await P(() => window.PANZER.Z.phase === "zielen" && window.PANZER.Z.dran === 0), "der Mensch beginnt nicht");
  const vorher = await P(() => window.PANZER.Z.spieler[0].t.kraft);
  for (let i = 0; i < 3; i++) await seite.click("#kPlus");
  await seite.click("#wLinks");
  sagt(await seite.evaluate(v => window.PANZER.Z.spieler[0].t.kraft === v + 3, vorher), "Knopf „mehr Kraft“ wirkt nicht");
  await seite.click("#bFeuer");
  sagt(await P(() => window.PANZER.Z.phase === "flug" && window.PANZER.Z.geschosse.length === 1), "FEUER schießt nicht");
  sagt(await P(() => { window.PANZER.Z.spieler[0].geld = 5000; return window.PANZER.bis("rundeEnde", 900, true); }), "Runde Mensch gegen Computer endet nicht");
  await seite.click("#ueber [data-aktion='weiter']");
  sagt(await P(() => window.PANZER.Z.phase === "laden" && document.querySelectorAll("#ueber .kauf").length === 10), "Laden fehlt");
  const vorKauf = await P(() => { const sp = window.PANZER.Z.spieler[0]; return { geld: sp.geld, gross: sp.waffen.gross }; });
  await seite.click("#ueber [data-wert='schild']"); await seite.click("#ueber [data-wert='gross']");
  sagt(await seite.evaluate(v => { const sp = window.PANZER.Z.spieler[0]; return sp.geld === v.geld - 2200 && sp.dinge.schild === 1 && sp.waffen.gross === v.gross + 3; }, vorKauf), "Kaufen im Laden stimmt nicht");
  await seite.click("#ueber [data-aktion='ladenFertig']");
  sagt(await P(() => { const Z = window.PANZER.Z; return Z.runde === 2 && Z.spieler[0].t.schild === 50 && Z.spieler[0].dinge.schild === 0; }), "Schild wird in der neuen Runde nicht eingesetzt");
  sagt(await P(() => window.PANZER.bis("zielen", 120)), "Mensch kommt in Runde 2 nicht dran");
  await seite.click("#bWaffe"); await seite.click("#ueber [data-wert='gross']");
  sagt(await P(() => window.PANZER.Z.spieler[0].waffe === "gross" && document.getElementById("ueber").classList.contains("weg")), "Waffenwahl wirkt nicht");
  // Spielstand vom Beginn des Zugs: nach dem Neuladen steht alles wieder so da, Punkt für Punkt
  const bild = () => { const Z = window.PANZER.Z; let h = 7; for (let i = 0; i < Z.erde.length; i++) h = (h * 31 + Z.erde[i]) | 0;
    return JSON.stringify([h, Z.runde, Z.zug, Z.wind, Z.wasser, Z.kisten.map(k => k.art), Z.spieler.map(sp => [sp.t.x, Math.round(sp.t.y), sp.t.hp, sp.t.schild, sp.waffen.gross])]); };
  const stand = await P(bild);
  await seite.reload(); await seite.waitForTimeout(300);
  await seite.click("#bFortsetzen"); await seite.waitForTimeout(200);
  sagt(await P(() => window.PANZER.Z.phase === "zielen") && (await P(bild)) === stand, "Fortsetzen nach dem Neuladen stimmt nicht");

  // Wind: Wahl im Menü bleibt gemerkt; jede Stärke hält ihre Grenze ein und weicht genug vom letzten eigenen Zug ab
  await P(() => window.PANZER.menue()); await seite.click("#windWahl [data-wind='leicht']");
  sagt(await P(() => JSON.parse(localStorage.getItem("panzer_einst")).wind === "leicht" && document.querySelector("#windWahl .an").textContent === "Leicht" && document.getElementById("windInfo").textContent.length > 20), "Windstärke im Menü wird nicht gemerkt");
  for (const wind of ["aus", "leicht", "mittel", "stark"]) sagt(await seite.evaluate(wind => {
    const P = window.PANZER, w = P.WINDE[wind]; P.neu({ runden: 3, wind, spieler: [{ name: "A", art: "mensch" }, { name: "B", art: "mensch" }] });
    let alt = P.wind(null), gut = Math.abs(P.Z.wind) <= w.max, links = 0, rechts = 0;
    for (let i = 0; i < 400; i++) { const neu = P.wind(alt); if (Math.abs(neu) > w.max || Math.abs(neu - alt) < w.anders) gut = false; if (neu < 0) links++; if (neu > 0) rechts++; alt = neu; }
    return gut && (w.max ? links > 60 && rechts > 60 : !links && !rechts); }, wind), "Wind „" + wind + "“ hält seine Grenzen nicht ein");
  sagt(await P(() => { const P = window.PANZER, Z = P.Z; P.neu({ runden: 3, wind: "stark", spieler: [{ name: "A", art: "mensch" }, { name: "B", art: "mensch" }] }); return P.bis("zielen", 5) && Z.spieler[Z.dran].windAlt === Z.wind; }), "Wind des Zugs wird nicht gemerkt");
  await seite.waitForTimeout(100);
  sagt(await P(() => { const w = window.PANZER.Z.wind; return document.getElementById("kWindT").textContent === "Wind " + (w ? w < 0 ? "◀ " + -w : w + " ▶" : "0") && document.getElementById("kWindB").style.width === Math.abs(w) * 5 + "%"; }), "Windanzeige stimmt nicht");

  // Ab hier ebener Boden (Höhe 400, Meer an beiden Seiten), A links bei 240, B rechts bei 720, A ist am Zug
  const eben = () => P(() => {
    const P = window.PANZER, Z = P.Z; P.neu({ runden: 3, wind: "mittel", spieler: [{ name: "A", art: "mensch" }, { name: "B", art: "mensch" }] });
    for (let y = 0; y < 600; y++) for (let x = 0; x < 960; x++) Z.erde[y * 960 + x] = y >= 400 && x >= 60 && x < 900 ? 1 : 0;
    P.farbe(); Z.kisten = []; Z.spieler.forEach((sp, i) => { sp.t.x = i ? 720 : 240; sp.t.y = sp.t.zy = 400; }); return P.bis("zielen", 5) && Z.dran === 0; });
  const vor = (n, f) => seite.evaluate(({ n, f }) => { const P = window.PANZER; for (let i = 0; i < n; i++) { if (f) P.Z.fahren = f; P.schritt(1 / 60); } P.Z.fahren = 0; const t = P.Z.spieler[0].t; return { x: t.x, y: t.y, sprit: t.sprit, lebt: t.lebt }; }, { n, f });
  sagt(await eben(), "Prüfboden: A ist nicht am Zug");
  sagt(await P(() => { const P = window.PANZER, x = w => { const g = P.schuss(60, 64, "granate", w); return g && g.x; }; P.Z.spieler[1].t.x = 870;
    return x(3) - x(0) > 55 && x(0) - x(-3) > 55 && Math.abs(x(6) - x(0)) < 200 && P.schuss(60, 64, "kugel", 0).x === x(0); }), "Wind trägt die Granate nicht spürbar ab");
  sagt(await P(() => { const P = window.PANZER, Z = P.Z, sp = Z.spieler[0]; sp.waffen.kugel = 1; sp.waffe = "kugel"; Z.wind = 6; const w = P.geschoss(sp, 60, 60, "kugel").wind; sp.waffe = "granate"; return w === 0 && P.geschoss(sp, 60, 60, "granate").wind === 6; }), "der Wind trägt auch die Bowlingkugel ab");
  // Fahren: Knopf halten fährt, loslassen hält an; der Sprit begrenzt die Strecke
  const r = await seite.locator("#bRechts").boundingBox();
  await seite.mouse.move(r.x + r.width / 2, r.y + r.height / 2); await seite.mouse.down(); await seite.waitForTimeout(500); await seite.mouse.up(); await seite.waitForTimeout(60);
  const x1 = await P(() => { const Z = window.PANZER.Z; return { x: Z.spieler[0].t.x, f: Z.fahren, balken: parseInt(document.getElementById("sSpritB").style.width, 10) }; });
  sagt(x1.x > 245 && x1.f === 0 && x1.balken < 100, "Fahren mit gehaltenem Knopf geht nicht: " + JSON.stringify(x1));
  const leer = await vor(400, 1); await vor(60, 1);
  sagt(leer.sprit === 0 && leer.x >= 338 && leer.x <= 341 && (await vor(1, 0)).x === leer.x, "Sprit begrenzt die Strecke nicht: " + JSON.stringify(leer));
  // Ufer: der eigene Panzer bremst, statt ins Wasser zu fahren
  await eben(); await P(() => { const t = window.PANZER.Z.spieler[0].t; t.x = 100; t.sprit = 500; });
  const ufer = await vor(300, -1);
  sagt(ufer.lebt && ufer.x > 50 && ufer.x < 75, "Panzer hält am Ufer nicht an: " + JSON.stringify(ufer));
  await eben(); await P(() => { const Z = window.PANZER.Z, t = Z.spieler[0].t; for (let x = 60; x < 130; x++) for (let y = 400; y < 400 + (130 - x) * 6 && y < 600; y++) Z.erde[y * 960 + x] = 0; t.x = 160; t.sprit = 500; });
  const klippe = await vor(300, -1);
  sagt(klippe.lebt && klippe.x > 115 && klippe.x < 145 && klippe.y < 420, "Panzer stürzt über ein steiles Ufer ins Wasser: " + JSON.stringify(klippe));
  // Stufe hinauf und Wand
  await eben(); await P(() => { const P = window.PANZER, Z = P.Z; for (let y = 380; y < 400; y++) for (let x = 270; x < 330; x++) Z.erde[y * 960 + x] = 1; for (let y = 300; y < 400; y++) for (let x = 360; x < 380; x++) Z.erde[y * 960 + x] = 1; Z.spieler[0].t.sprit = 500; });
  const stufe = await vor(65, 1), wand = await vor(400, 1);
  sagt(stufe.y < 385 && wand.x > 335 && wand.x < 350 && wand.y === 400, "Stufe oder Wand beim Fahren stimmt nicht: " + JSON.stringify([stufe, wand]));
  // Rückstoß: eine Explosion links vom Panzer schiebt ihn nach rechts und kostet Leben
  await eben();
  const schub = await P(() => { const P = window.PANZER, t = P.Z.spieler[1].t, x = t.x; P.knall(x - 24, 396, 24, 40, 0, "granate", 1); for (let i = 0; i < 240; i++) P.schritt(1 / 60); return { weg: t.x - x, hp: t.hp, luft: t.luft }; });
  sagt(schub.weg > 15 && schub.weg < 120 && schub.hp < 75 && schub.hp > 40 && !schub.luft, "Rückstoß stimmt nicht: " + JSON.stringify(schub));
  // Kiste: hinfahren und einsammeln
  await eben(); await P(() => window.PANZER.Z.kisten.push({ x: 300, y: 400, vy: 0, luft: false, schirm: false, art: "geld" }));
  await vor(70, 1);
  sagt(await P(() => window.PANZER.Z.kisten.length === 0 && window.PANZER.Z.spieler[0].geld >= 500), "Kiste wird nicht eingesammelt");
  // Treffer am Ufer: B fällt ins Wasser, das zählt als Abschuss von A und beendet die Runde
  await eben();
  const nass = await P(() => { const P = window.PANZER, Z = P.Z, a = Z.spieler[0].t, b = Z.spieler[1].t; b.x = 870; a.winkel = 90; a.kraft = 5; P.feuer(); Z.geschosse = []; P.knall(b.x - 30, 392, 38, 10, 0, "gross", 1);
    const ok = P.bis("rundeEnde", 20); return { ok, weg: b.weg, abschuesse: Z.spieler[0].rK, sieger: Z.bericht && Z.bericht.sieger }; });
  sagt(nass.ok && nass.weg && nass.abschuesse === 1 && nass.sieger === 0, "Sturz ins Wasser stimmt nicht: " + JSON.stringify(nass));
  // Lange Runde: Das Wasser steigt
  await eben(); sagt(await P(() => { const P = window.PANZER, Z = P.Z, w = Z.wasser; Z.zug = 40; Z.spieler[0].t.winkel = 120; Z.spieler[0].t.kraft = 100; P.feuer(); P.schritt(1 / 30); return P.bis("zielen", 40) && Z.wasser < w && Z.dran === 1; }), "das Wasser steigt nicht");
  // Spielstand der ersten Fassung (Höhenlinie, Treibstoff) lässt sich fortsetzen
  await P(() => { const sp = (i, x) => ({ i, name: "Alt " + i, farbe: "#ff5252", art: "mensch", stufe: "mittel", geld: 700, siege: 1, verdient: 900, waffen: { gross: 2, huepf: 0, splitter: 0, atom: 0 }, dinge: { panzerung: 0, schild: 0, fallschirm: 1, treibstoff: 100, zielfernrohr: 0 },
    waffe: "gross", rS: 0, rK: 0, kiZiel: -1, kiFolge: 0, t: { x, y: 350, hp: 80, max: 100, schild: 0, lebt: true, winkel: 60, kraft: 50 } });
    localStorage.setItem("panzer_spiel", JSON.stringify({ v: 1, phase: "zug", einst: { runden: 5, spieler: [{ name: "Alt 0", art: "mensch" }, { name: "Alt 1", art: "mensch" }] }, runde: 2, dran: 0, zug: 3, wind: 2, thema: 1, sterne: [], boden: Array(960).fill(350), bericht: null, ladenReihe: [], ladenPos: 0, spieler: [sp(0, 200), sp(1, 700)] })); });
  await seite.reload(); await seite.waitForTimeout(300); await seite.click("#bFortsetzen"); await seite.waitForTimeout(200);
  sagt(await P(() => { const Z = window.PANZER.Z, a = Z.spieler[0]; return Z.phase === "zielen" && Z.runde === 2 && Math.round(a.t.y) === 350 && a.t.hp === 80 && a.waffen.gross === 2 && a.waffen.kugel === 0 && a.dinge.tank === 1 && a.t.sprit === 150 && Z.einst.wind === "mittel"; }), "alter Spielstand lässt sich nicht fortsetzen");
  await P(() => localStorage.clear());
};

// Snake: Menü und Levelkarte, Wischen, Handy drehen, Steuerarten, Level schaffen (Sterne), Endlosspiel bis zum Ende (Rekord, neue Haut),
// Duell an einem Handy (jeder lenkt auf seiner Hälfte), gegen den Computer, Klassisch mit dem alten Rekord, Zurück-Taste
ANSPIELEN["spiele/snake/index.html"] = async (seite, wo) => {
  const quer = seite.viewportSize().width > seite.viewportSize().height, gr = seite.viewportSize(), Z = f => seite.evaluate(f);
  const wisch = async (x0, y0, x1, y1) => { await seite.mouse.move(x0, y0); await seite.mouse.down(); for (let i = 1; i <= 5; i++) await seite.mouse.move(x0 + (x1 - x0) * i / 5, y0 + (y1 - y0) * i / 5); await seite.mouse.up(); };
  const kiSpielt = (ms, halt) => seite.evaluate(([ms, halt]) => { const S = window.SNAKE; S.Z.eingefroren = true; if (S.Z.phase === "bereit") S.loslegen(); S.Z.w.schlangen.forEach(s => { if (s.typ === "mensch") { s.typ = "ki"; s.stufe = "schwer"; } });
    for (let t = 0; t < ms; t += 640) { S.schritt(0.032, 20); if (["tafel", "schluss"].includes(S.Z.phase) && halt !== "durch") break; } return S.Z.phase; }, [ms, halt]);
  pruefe(await Z(() => window.SNAKE.Z.phase === "demo" && window.SNAKE.Z.w.schlangen.length === 2 && !document.getElementById("menue").classList.contains("weg")), wo + ": Snake, Menü mit spielenden Schlangen fehlt");
  await seite.evaluate(() => { localStorage.setItem("snake.hiscore", "432"); window.SNAKE.STAND.einst.voll = false; });      // im Vollbild lässt sich das Testfenster nicht drehen; Vollbild kommt ganz zum Schluss dran
  await seite.click("#bAbenteuer");
  pruefe(await Z(() => { const b = [...document.querySelectorAll("#kartenListe [data-level]")]; return b.length === 20 && b.filter(x => !x.disabled).length === 1 && document.querySelectorAll("#kartenListe .welt").length === 5; }), wo + ": Snake, Levelkarte stimmt nicht");
  await seite.click('[data-level="0"]'); await seite.waitForTimeout(200);
  pruefe(await Z(() => window.SNAKE.Z.phase === "bereit" && /Raus ins Grüne/.test(document.getElementById("ansage").textContent)), wo + ": Snake, Level 1 wartet nicht auf den ersten Wisch");
  const mx = gr.width / 2, my = gr.height / 2, kopf = () => Z(() => window.SNAKE.Z.w.schlangen[0].r);
  await wisch(mx, my, quer ? mx + 3 : mx + 60, quer ? my + 60 : my + 3); await seite.waitForTimeout(450);
  const vorher = await kopf();
  pruefe(await Z(() => window.SNAKE.Z.phase === "lauf") && vorher === (quer ? 2 : 0), wo + ": Snake, Wischen startet und lenkt nicht (Richtung " + vorher + ")");
  // Drehen: Anzeige dreht mit, das Spiel hält kurz an; Wischen nach links am Bildschirm bleibt links am Bildschirm
  await seite.setViewportSize({ width: gr.height, height: gr.width }); await seite.waitForTimeout(150);
  pruefe(await Z(() => { const B = window.BILD.B, W = innerWidth, H = innerHeight; return window.SNAKE.Z.phase === "zahl" && (B.dreh !== 0) === (W > H) && B.ox >= 0 && B.oy >= 0 && B.ox + B.bw <= W && B.oy + B.bh <= H; }), wo + ": Snake, Drehen des Handys hält nicht an oder das Feld passt nicht");
  await seite.waitForFunction(() => window.SNAKE.Z.phase === "lauf", null, { timeout: 5000 });
  const dreh = await Z(() => { const S = window.SNAKE, w = S.Z.w, s = w.schlangen[0]; S.Z.eingefroren = true; s.k = [{ x: Math.floor(w.W / 2), y: Math.floor(w.H / 2), r: 3 }]; s.r = innerWidth > innerHeight ? 0 : 1; s.q = []; S.lenke(0, 2); const r = s.q[0]; S.Z.eingefroren = false; return [r, window.BILD.richtung(2)]; });
  pruefe(dreh[0] === dreh[1], wo + ": Snake, Lenken nach dem Drehen stimmt nicht: " + dreh);
  await seite.setViewportSize(gr); await seite.waitForTimeout(150);
  // Pause und Zurück-Taste
  await Z(() => { window.SNAKE.runde({ art: "abenteuer", level: 0 }); window.SNAKE.loslegen(); });
  await seite.click("#hud .bPause"); pruefe(await Z(() => window.SNAKE.Z.phase === "pause" && /Pause/.test(document.getElementById("tafelInhalt").textContent)), wo + ": Snake, Pause fehlt");
  await seite.click("#tafelInhalt .taste.gelb"); await seite.waitForFunction(() => window.SNAKE.Z.phase === "lauf", null, { timeout: 5000 });
  await seite.goBack(); await seite.waitForTimeout(150); pruefe(await Z(() => window.SNAKE.Z.phase === "pause"), wo + ": Snake, Zurück-Taste hält das Spiel nicht an");
  await seite.goBack(); await seite.waitForTimeout(200); pruefe(await Z(() => window.SNAKE.Z.phase === "demo" && window.SNAKE.Z.seite === "menue"), wo + ": Snake, Zurück-Taste führt aus der Pause nicht ins Menü");
  // Level schaffen: Obst bis zum Loch, Sterne, nächstes Level offen
  await Z(() => { window.SNAKE.runde({ art: "abenteuer", level: 0 }); window.SNAKE.Z.eingefroren = true; window.SNAKE.loslegen(); window.SNAKE.Z.w.schlangen[0].gefressen = 6; window.SNAKE.schritt(0.016, 2); });
  pruefe(await Z(() => window.SNAKE.Z.w.tor >= 0 && /Loch/.test(document.querySelector("#hud .ziel").textContent)), wo + ": Snake, das Loch öffnet sich nicht");
  await Z(() => { const S = window.SNAKE, w = S.Z.w, s = w.schlangen[0]; w.dinge = []; w.tor = (s.k[0].y - 3) * w.W + s.k[0].x; S.schritt(0.032, 90); });
  pruefe(await Z(() => window.SNAKE.Z.phase === "tafel" && window.SNAKE.STAND.sterne[0] === 3 && document.querySelectorAll("#tafel .sterne b").length === 3 && /Level 2/.test(document.getElementById("tafel").textContent)), wo + ": Snake, Level 1 wird nicht mit drei Sternen gewertet");
  await seite.click("#tafelInhalt .taste.gelb"); pruefe(await Z(() => window.SNAKE.Z.o.level === 1 && window.SNAKE.Z.phase === "bereit"), wo + ": Snake, Weiter führt nicht zu Level 2");
  // Rivale gewinnt
  await Z(() => { window.SNAKE.runde({ art: "abenteuer", level: 2 }); window.SNAKE.loslegen(); window.SNAKE.Z.w.schlangen[1].gefressen = 7; window.SNAKE.schritt(0.032, 50); });
  pruefe(await Z(() => /Rivale war schneller/.test(document.getElementById("tafel").textContent)), wo + ": Snake, Sieg des Rivalen beendet das Level nicht");
  // Steuerkreuz und zwei Daumen
  const arten = await Z(() => { const S = window.SNAKE, r = {}; S.STAND.einst.steuer = "kreuz"; S.runde({ art: "endlos" }); r.kreuz = !document.getElementById("kreuz").classList.contains("weg"); const B = window.BILD.B, k = document.getElementById("kreuz").getBoundingClientRect(); r.frei = !r.kreuz || B.oy + B.bh <= k.top + 2 || B.ox + B.bw <= k.left + 2;
    S.STAND.einst.steuer = "daumen"; S.runde({ art: "endlos" }); S.Z.eingefroren = true; S.loslegen(); const s = S.Z.w.schlangen[0]; const t = x => document.getElementById("cv").dispatchEvent(new PointerEvent("pointerdown", { clientX: x, clientY: 200, pointerId: 5, pointerType: "touch", bubbles: true })); t(innerWidth - 20); r.rechts = s.q[0]; t(20); r.dann = s.q[1]; S.STAND.einst.steuer = "wisch"; return r; });
  pruefe(arten.kreuz === (gr.width < 500) && arten.frei && arten.rechts === 0 && arten.dann === 3, wo + ": Snake, Steuerkreuz oder Daumen-Steuerung stimmt nicht: " + JSON.stringify(arten));
  // Endlosspiel bis zum Ende, Rekord und Häutung (Zebra ab 1.000 Punkten)
  await Z(() => { window.SNAKE.runde({ art: "endlos" }); }); await kiSpielt(20000);
  await Z(() => { const S = window.SNAKE, s = S.Z.w.schlangen[0]; if (S.Z.phase === "lauf") { s.typ = "mensch"; s.herz = 0; s.eff.geist = 0; s.punkte = Math.max(s.punkte, 1200); for (let i = 0; i < 40 && S.Z.phase !== "tafel"; i++) S.schritt(0.032, 10); } });
  pruefe(await Z(() => { const S = window.SNAKE; return S.Z.phase === "tafel" && S.STAND.best["zu-normal"] >= 1000 && /Neuer Rekord/.test(document.getElementById("tafel").textContent) && /Zebra/.test(document.getElementById("tafel").textContent) && JSON.parse(localStorage.getItem("snake_stand")).best["zu-normal"] === S.STAND.best["zu-normal"]; }), wo + ": Snake, Endlosspiel: Ende, Rekord oder neue Haut fehlt");
  // An einem Handy: Finger auf der eigenen Hälfte lenkt die eigene Schlange
  await Z(() => { const S = window.SNAKE; S.Z.eingefroren = true; S.duellRunde(S.duellOptionen("ein", "jagd", 0)); S.schritt(0.032, 80); });
  const haelfte = quer ? [[gr.width * 0.8, my], [gr.width * 0.3, my]] : [[mx, gr.height * 0.75], [mx, gr.height * 0.25]];
  for (const [x, y] of haelfte) await wisch(x, y, quer ? x : x + 50, quer ? y + 50 : y);
  pruefe(await Z(() => window.SNAKE.Z.phase === "lauf" && window.SNAKE.Z.w.schlangen.every(s => s.q.length === 1) && document.getElementById("hud2").classList.contains("weg") === (innerWidth > innerHeight)), wo + ": Snake, Duell an einem Handy: Hälften lenken nicht die eigene Schlange");
  await kiSpielt(150000, "durch"); pruefe(await Z(() => window.SNAKE.Z.phase === "tafel" && document.querySelectorAll("#tafel .rang").length === 2 && /Revanche/.test(document.getElementById("tafel").textContent)), wo + ": Snake, Futterjagd endet nicht mit der Tafel");
  // Gegen drei Computer-Schlangen bis zu drei Punkten
  await Z(() => { const S = window.SNAKE; S.duellRunde(S.duellOptionen("pc", "letzte", 3, "mittel")); }); await kiSpielt(900000, "durch");
  pruefe(await Z(() => { const S = window.SNAKE; return S.Z.phase === "tafel" && Math.max(...S.Z.w.schlangen.map(s => s.siege)) === 3 && S.Z.o.runde >= 3; }), wo + ": Snake, Letzte Schlange endet nicht bei drei Punkten");
  // Klassisch: alter Rekord bleibt
  await Z(() => { window.SNAKE.runde({ art: "klassisch" }); }); await kiSpielt(3000); pruefe(await Z(() => window.SNAKE.Z.w.schlangen.length === 1 && window.SNAKE.Z.rekordVorher === 432 && document.body.classList.contains("klassisch")), wo + ": Snake, Klassisch übernimmt den alten Rekord nicht");
  await Z(() => { window.SNAKE.insMenue(); window.SNAKE.Z.eingefroren = false; });
  await seite.click("#bHaeute"); pruefe(await Z(() => document.querySelectorAll("#hautListe .haut").length === 12 && !document.querySelector('[data-haut="7"]').disabled && document.querySelector('[data-haut="11"]').disabled), wo + ": Snake, Häute stimmen nicht");
  await seite.click('[data-haut="7"]'); pruefe(await Z(() => window.SNAKE.STAND.haut === 7), wo + ": Snake, Haut lässt sich nicht wählen"); await seite.click("#haeute [data-zurueck]"); await seite.waitForTimeout(150);
  await seite.click("#bEinst"); await seite.click('#wRand [data-w="offen"]'); await seite.click("#einst [data-zurueck]"); await seite.waitForTimeout(150); pruefe(await Z(() => /ohne Mauer/.test(document.getElementById("enText").textContent)), wo + ": Snake, Option „Ohne Mauer“ wirkt nicht");
  // Vollbild (nur am Handy). Dort verschwinden die Leisten nacheinander, die Seite wird mehrmals höher, zuletzt nachdem der Browser „fertig“ gemeldet hat. Das
  // Spiel muss danach auf den ersten Wisch warten, und ein echter Finger bringt es zum Laufen. Vollbild und Höhe werden in der Seite nachgestellt: So stimmen die
  // Abstände auch auf einem langsamen Prüfrechner, und das Testfenster kommt nie wirklich ins Vollbild (von dort gäbe es keinen Wechsel mehr zu prüfen).
  await Z(() => {
    const e = document.documentElement, w = ms => new Promise(f => setTimeout(f, ms)), h0 = innerHeight; let da = null, h = h0; const hoeher = () => { h += 30; dispatchEvent(new Event("resize")); }; window.SNAKE.STAND.einst.voll = true;
    Object.defineProperty(window, "innerHeight", { get: () => h, configurable: true }); Object.defineProperty(document, "fullscreenElement", { get: () => da, configurable: true });
    document.exitFullscreen = async () => { da = null; h = h0; }; e.requestFullscreen = async () => { await w(40); hoeher(); da = e; (async () => { await w(60); hoeher(); await w(60); hoeher(); })(); };
  });
  const amHandy = gr.width < 500, hand = await seite.context().newCDPSession(seite), finger = (type, x, y) => hand.send("Input.dispatchTouchEvent", { type, touchPoints: type === "touchEnd" ? [] : [{ x, y, id: 1 }] });
  for (const knopf of ["#bEndlos", "#bKlassisch"]) {
    await Z(() => { document.exitFullscreen(); window.SNAKE.insMenue(); }); await seite.waitForTimeout(300); await seite.click(knopf);
    await seite.waitForFunction(() => window.SNAKE.Z.phase !== "demo", null, { timeout: 5000 }).catch(() => {}); await seite.waitForTimeout(700);      // so lange, dass kein Zeitgeber aus dem Menü mehr läuft
    const steht = await Z(() => [window.SNAKE.Z.phase, window.SNAKE.Z.w.schlangen.length, !!document.fullscreenElement]);
    if (amHandy) { await finger("touchStart", 200, 400); for (let i = 1; i <= 5; i++) await finger("touchMove", 200 - i * 14, 400); await finger("touchEnd"); } else await seite.keyboard.press("ArrowLeft");
    const dann = await seite.waitForFunction(() => window.SNAKE.Z.phase === "lauf", null, { timeout: 2000 }).then(() => true, () => false);
    pruefe(steht.join() === "bereit,1," + amHandy && dann, wo + ": Snake kommt nicht über den Startbildschirm, wenn Vollbild eingeschaltet ist (" + knopf + ": " + steht + ", danach " + (dann ? "läuft es" : "geschieht nichts") + ")");
  }
};
const browser = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ["--no-sandbox", "--autoplay-policy=no-user-gesture-required"] });
for (const [breite, hoehe] of [[1280, 800], [390, 780]]) {
  const fenster = await browser.newContext({ viewport: { width: breite, height: hoehe }, hasTouch: breite < 500, serviceWorkers: "block" });
  for (const s of SEITEN.filter(s => !/asteroids|dungeon/.test(s))) {
    const seite = await fenster.newPage(), wo = s + " (" + breite + " px)";
    seite.on("console", m => { if ((m.type() === "error" || m.type() === "warning") && !/Service Worker registration blocked|GPU stall due to ReadPixels/.test(m.text())) fehler.push(wo + ": Konsole: " + m.text()); });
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
  if (!NUR) { // Wechsel zwischen den Instrumenten: #lied=... öffnet dasselbe Lied auf der anderen Seite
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

if ("spiele/flitzer/index.html".includes(NUR)) await flitzerHandys({ chromium, vermittlerStarten, BASIS, fehler, pruefe });       // drei Handys fahren dasselbe Rennen

// ---------- Startseite und Tetris: zuletzt geöffnet, Zurück-Taste, Huhn, Rührei, zu zweit verbinden (Nummer, Link, ohne Internet) ----------
// Zwei Seiten im selben Browser spielen zwei Handys. Die öffentlichen Vermittler ersetzt tests/vermittler.mjs (window.SPIELE_VERMITTLER).
if (!NUR || /index|tetris/.test(NUR)) {
  const vermittler = await vermittlerStarten();
  const zwei = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ["--no-sandbox", "--autoplay-policy=no-user-gesture-required", "--disable-features=WebRtcHideLocalIpsWithMdns"] });
  const fenster = await zwei.newContext({ viewport: { width: 390, height: 780 }, hasTouch: true, serviceWorkers: "block" });
  await fenster.addInitScript(url => { window.SPIELE_VERMITTLER = [url]; }, vermittler.url);
  const seite = async name => { const s = await fenster.newPage(); s.on("pageerror", e => fehler.push("Tetris " + name + ": Fehler im Skript: " + e.message));
    s.on("console", m => { if ((m.type() === "error" || m.type() === "warning") && !/Service Worker registration blocked/.test(m.text())) fehler.push("Tetris " + name + ": Konsole: " + m.text()); }); return s; };
  const imSpiel = s => s.waitForFunction(() => window.SPIELE.S.phase === "zahl" || window.SPIELE.S.phase === "lauf", null, { timeout: 20000 }).then(() => true, () => false);
  try {
    const A = await seite("Gastgeber"), G = await seite("Gast"), wo = "Tetris zu zweit";
    await flitzerKachel(A, BASIS, pruefe);                                     // prüft die Kachel von Mini-Flitzer; unten zählen nur die übrigen
    // Startseite: Kacheln in drei Gruppen, "Zuletzt" merkt sich Tetris, Zurück-Taste führt aus Tetris zur Startseite
    await A.goto(BASIS + "index.html?test"); await A.waitForTimeout(300);
    pruefe(await A.evaluate(() => document.querySelectorAll("#menu .gruppe-k").length === 3 && document.querySelectorAll("#menu .kachel").length === 13 && document.getElementById("zuletzt").classList.contains("weg")), "Startseite: Gruppen oder Kacheln fehlen");
    await A.click("#kTetris");
    pruefe(await A.evaluate(() => location.hash === "#tetris" && !document.getElementById("tmenu").classList.contains("weg")), "Startseite: Tetris öffnet sich nicht");
    await A.goBack(); await A.waitForTimeout(200);
    pruefe(await A.evaluate(() => !document.getElementById("menu").classList.contains("weg") && /Tetris/.test(document.getElementById("zuletztListe").textContent)), "Startseite: Zurück-Taste oder „Zuletzt“ geht nicht");
    // Allein mit Huhn: das Huhn legt Eier; geräumte Eier geben Rührei
    await A.goto(BASIS + "index.html?test#tetris"); await A.waitForTimeout(300);
    await A.click("#mHuhn"); await A.click("#bAllein");
    const huhn = await A.evaluate(() => { const T = window.SPIELE; T.eingefroren = true; T.step(0.05, 40); T.S.huhn.t = 0.01; T.step(0.05, 2);
      const r = { gelegt: T.S.huhn.gelegt, kommen: tEierAnzahl(T.S.s) };
      const s = tNeu(5); s.feld[21] = s.feld[21].map((v, x) => x ? T_EI : 0); tEinbauen(s, "I", [[0, 18], [0, 19], [0, 20], [0, 21]]);
      r.ruehrei = (s.ev.find(e => e.art === "zeilen") || {}).ruehrei; T.insMenue(); T.eingefroren = false; return r; });
    pruefe(huhn.gelegt >= 1 && huhn.kommen >= 1 && huhn.ruehrei === 9, "Tetris mit Huhn: Huhn legt nicht oder kein Rührei: " + JSON.stringify(huhn));
    // Mit Internet: Gastgeber lädt ein, Gast gibt die Nummer ein
    await A.fill("#name", "Papa"); await A.click("#bHost");
    await A.waitForFunction(() => /Warte/.test(document.getElementById("einladStatus").textContent), null, { timeout: 8000 }).catch(() => fehler.push(wo + ": Vermittlung meldet sich nicht"));
    const nummer = await A.evaluate(() => document.getElementById("nummer").textContent);
    await G.goto(BASIS + "index.html?test#tetris"); await G.waitForTimeout(300);
    await G.fill("#name", "Kind"); await G.click("#bGast"); await G.fill("#nummerEin", nummer);
    const verbunden = (await imSpiel(A)) && (await imSpiel(G));
    pruefe(/^\d{4}$/.test(nummer) && verbunden, wo + ": Verbinden mit der Spielnummer geht nicht (Nummer " + nummer + ")");
    if (verbunden) {
      pruefe(await A.evaluate(() => window.SPIELE.S.gegnerName === "Kind" && !VERB.vermittlung) && await G.evaluate(() => window.SPIELE.S.gegnerName === "Papa" && !VERB.vermittlung), wo + ": Namen fehlen oder die Vermittlung bleibt offen");
      await A.evaluate(() => window.SPIELE.grussSchicken(2));
      await G.waitForFunction(() => /🐔\s*Papa/.test(document.getElementById("grussAnzeige").textContent), null, { timeout: 3000 }).catch(() => fehler.push(wo + ": Gruß kommt nicht an"));
      await G.waitForFunction(() => window.SPIELE.S.phase === "lauf", null, { timeout: 5000 });
      await A.evaluate(() => VERB.senden({ t: "e", n: 2, l: 3 }));
      await G.waitForFunction(() => tEierAnzahl(window.SPIELE.S.s) === 2, null, { timeout: 3000 }).catch(() => fehler.push(wo + ": Eier kommen nicht an"));
      await G.evaluate(() => { const s = window.SPIELE.S.s; s.feld[3][4] = 1; tSterben(s); });
      await A.waitForFunction(() => window.SPIELE.S.ende && window.SPIELE.S.ende.art === "gewonnen", null, { timeout: 4000 }).catch(() => fehler.push(wo + ": Sieg kommt beim Gastgeber nicht an"));
    }
    // Mit Internet: Gast kommt über den Link im QR-Code (#t=Nummer)
    await A.evaluate(() => window.SPIELE.insMenue()); await G.evaluate(() => window.SPIELE.insMenue());
    await A.click("#bHost");
    await A.waitForFunction(() => /Warte/.test(document.getElementById("einladStatus").textContent), null, { timeout: 8000 }).catch(() => {});
    const L = await seite("Gast über Link");
    await L.goto(BASIS + "index.html?test#t=" + await A.evaluate(() => document.getElementById("nummer").textContent));
    pruefe((await imSpiel(A)) && (await imSpiel(L)), wo + ": Beitritt über den Link mit #t= geht nicht");
    await L.close();
    // Ohne Internet: zwei Codes, hier als Text eingefügt
    await A.evaluate(() => window.SPIELE.insMenue()); await G.evaluate(() => window.SPIELE.insMenue());
    await A.click("#bHost"); await A.click("#bOhneNetz");
    await A.waitForFunction(() => /^T1\./.test(document.getElementById("zeigText").value), null, { timeout: 8000 });
    await G.click("#bGast"); await G.click("#bOhneNetz2");
    await G.fill("#einText", await A.evaluate(() => document.getElementById("zeigText").value)); await G.click("#bUebernehmen");
    await G.waitForFunction(() => /^T1\./.test(document.getElementById("zeigText").value) && !document.getElementById("zeigen").classList.contains("weg"), null, { timeout: 8000 });
    await A.click("#bWeiter"); await A.fill("#einText", await G.evaluate(() => document.getElementById("zeigText").value)); await A.click("#bUebernehmen");
    pruefe((await imSpiel(A)) && (await imSpiel(G)), wo + ": Verbinden ohne Internet (zwei Codes) geht nicht");
    // Falsche Nummer: klare Meldung statt endlosem Warten
    await G.evaluate(() => window.SPIELE.insMenue()); await A.evaluate(() => window.SPIELE.insMenue());
    await G.click("#bGast"); await G.fill("#nummerEin", "1000");
    await G.waitForFunction(() => /Kein Spiel mit der Nummer 1000/.test(document.getElementById("mitStatus").textContent), null, { timeout: 30000 }).catch(() => fehler.push(wo + ": keine Meldung bei falscher Nummer"));
  } catch (e) { fehler.push("Tetris zu zweit: abgebrochen: " + e.message.split("\n").slice(0, 3).join(" | ")); }
  await zwei.close(); await vermittler.stopp();
}

// ---------- Snake mit zwei Handys: Nummer, Lenken des Gasts, Gruß, Pause, Rundenende, Revanche, Link, ohne Internet; Tetris und Snake bleiben getrennt ----------
if (!NUR || /snake/.test(NUR)) {
  const vermittler = await vermittlerStarten();
  const zwei = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ["--no-sandbox", "--autoplay-policy=no-user-gesture-required", "--disable-features=WebRtcHideLocalIpsWithMdns", "--disable-background-timer-throttling", "--disable-renderer-backgrounding", "--disable-backgrounding-occluded-windows"] });
  const wo = "Snake zu zweit", S = BASIS + "spiele/snake/index.html?test";
  const handy = async (name, w, h) => { const f = await zwei.newContext({ viewport: { width: w, height: h }, hasTouch: true, serviceWorkers: "block" }); await f.addInitScript(url => { window.SPIELE_VERMITTLER = [url]; }, vermittler.url); const s = await f.newPage();
    s.on("pageerror", e => fehler.push(wo + ", " + name + ": Fehler im Skript: " + e.message)); s.on("console", m => { if ((m.type() === "error" || m.type() === "warning") && !/Service Worker registration blocked/.test(m.text())) fehler.push(wo + ", " + name + ": Konsole: " + m.text()); }); await s.goto(S); await s.waitForTimeout(300); return s; };
  const warte = (s, f, was, ms = 9000) => s.waitForFunction(f, null, { timeout: ms }).then(() => true, () => { fehler.push(wo + ": " + was); return false; });
  const imSpiel = () => ["lauf", "zahl"].includes(window.SNAKE.Z.phase) && window.SNAKE.Z.o.netz === true;
  try {
    const A = await handy("Gastgeber", 412, 860), G = await handy("Gast", 780, 360);       // Gast hält das Handy quer
    await A.click("#bZweit"); await A.fill("#name", "Papa"); await A.click('#wRegel [data-w="letzte"]'); await A.click("#bHost");
    await warte(A, () => /Warte/.test(document.getElementById("einladStatus").textContent), "Vermittlung meldet sich nicht");
    const nummer = await A.evaluate(() => document.getElementById("nummer").textContent);
    await G.click("#bZweit"); await G.fill("#name", "Kind"); await G.click("#bGast"); await G.fill("#nummerEin", nummer);
    if (await warte(A, imSpiel, "Verbinden mit der Nummer geht nicht", 20000) && await warte(G, imSpiel, "Gast kommt nicht ins Spiel", 20000)) {
      await warte(A, () => window.SNAKE.Z.phase === "lauf", "Runde beginnt nicht"); await warte(G, () => window.SNAKE.Z.phase === "lauf" && window.SNAKE.Z.w.schlangen[1].k.length > 1, "Stand kommt beim Gast nicht an");
      const namen = [await A.evaluate(() => window.SNAKE.Z.w.schlangen.map(s => s.name + s.haut).join()), await G.evaluate(() => window.SNAKE.Z.w.schlangen.map(s => s.name + s.haut).join())];
      pruefe(namen[0] === namen[1] && /^Papa\d,Kind\d$/.test(namen[0]) && await A.evaluate(() => { const s = window.SNAKE.Z.w.schlangen; return s[0].haut !== s[1].haut && !VERB.vermittlung; }), wo + ": Namen oder Häute stimmen nicht: " + namen);
      // Gast lenkt: Wischen auf seinem quer gehaltenen Handy dreht seine Schlange beim Gastgeber
      const seite2 = await G.evaluate(() => { const w = window.SNAKE.Z.w, h = w.schlangen[1].k[0], r = h.x < w.W / 2 ? 0 : 2; for (let rs = 0; rs < 4; rs++) if (window.BILD.richtung(rs) === r) { window.SNAKE.lenke(1, rs); return r; } });
      await A.waitForFunction(r => window.SNAKE.Z.w.schlangen[1].r === r, seite2, { timeout: 2500 }).catch(() => fehler.push(wo + ": Lenken des Gasts kommt nicht an"));
      await G.evaluate(() => NETZ.gruss(2)); await warte(A, () => /🐔/.test((document.querySelector(".gruss") || {}).textContent || ""), "Gruß kommt nicht an", 3000);
      await G.evaluate(() => window.SNAKE.pause()); await warte(A, () => window.SNAKE.Z.phase === "pause", "Pause kommt nicht an", 3000); await A.evaluate(() => window.SNAKE.weiter()); await warte(G, () => window.SNAKE.Z.phase !== "pause", "Weiter kommt nicht an", 3000);
      // Rundenende: Gast stirbt, der Punkt geht an den Gastgeber, die nächste Runde beginnt von selbst; beim dritten Punkt kommt die Tafel, dann Revanche
      const gastRaus = async n => { await warte(A, () => window.SNAKE.Z.phase === "lauf", "Runde " + n + " beginnt nicht"); await A.evaluate(() => { const w = window.SNAKE.Z.w, s = w.schlangen[1], a = w.schlangen[0]; a.schutz = 1e6; s.schutz = 0; s.eff.geist = 0; s.k = [{ x: 0, y: 1, r: 2 }]; s.r = 2; s.q = []; }); };
      await gastRaus(1); await warte(G, () => window.SNAKE.Z.o.runde === 2, "zweite Runde beginnt beim Gast nicht"); pruefe(await G.evaluate(() => window.SNAKE.Z.w.schlangen[0].siege === 1), wo + ": Punkt fehlt beim Gast");
      await A.evaluate(() => { window.SNAKE.Z.o.siege[0] = 2; window.SNAKE.Z.w.schlangen[0].siege = 2; }); await gastRaus(2);
      await warte(A, () => window.SNAKE.Z.phase === "tafel" && /Du hast gewonnen/.test(document.getElementById("tafel").textContent), "Endtafel beim Gastgeber fehlt"); await warte(G, () => window.SNAKE.Z.phase === "tafel" && /Papa gewinnt/.test(document.getElementById("tafel").textContent), "Endtafel beim Gast fehlt");
      await G.click("#tafelInhalt .taste.gelb"); await warte(A, () => /Revanche/.test(document.getElementById("tafelStatus").textContent), "Wunsch nach Revanche kommt nicht an", 3000); await A.click("#tafelInhalt .taste.gelb");
      await warte(G, () => window.SNAKE.Z.phase === "zahl" && window.SNAKE.Z.o.runde === 1 && window.SNAKE.Z.w.schlangen[0].siege === 0, "Revanche beginnt nicht");
      await G.evaluate(() => window.SNAKE.insMenue()); await warte(A, () => /Verbindung weg/.test(document.getElementById("tafel").textContent), "Gastgeber merkt nicht, dass der Gast weg ist");
    }
    // Link aus dem QR-Code; dieselbe Nummer in Tetris führt nicht zu Snake
    await A.evaluate(() => window.SNAKE.insMenue()); await A.click("#bZweit"); await A.click('#wRegel [data-w="jagd"]'); await A.click("#bHost"); await warte(A, () => /Warte/.test(document.getElementById("einladStatus").textContent), "zweite Einladung geht nicht");
    const n2 = await A.evaluate(() => document.getElementById("nummer").textContent);
    pruefe(await A.evaluate(async n => { const a = await VERB.raum(n); VERB.SPIEL = "tetris"; const b = await VERB.raum(n); VERB.SPIEL = "snake"; return a.thema !== b.thema && /^spiele-p139\/tetris\//.test(b.thema); }, n2), wo + ": Snake und Tetris teilen sich einen Raum");
    await G.goto(S + "#t=" + n2); await warte(A, imSpiel, "Beitritt über den Link geht nicht", 20000); await warte(G, () => window.SNAKE.Z.phase === "lauf" && window.SNAKE.Z.o.regel === "jagd", "Futterjagd beginnt beim Gast nicht", 12000);
    // Ohne Internet: zwei Codes, hier als Text
    await A.evaluate(() => window.SNAKE.insMenue()); await G.evaluate(() => window.SNAKE.insMenue());
    await A.click("#bZweit"); await A.click("#bHost"); await A.click("#bOhneNetz"); await warte(A, () => /^T1\./.test(document.getElementById("zeigText").value), "Code des Gastgebers fehlt");
    await G.click("#bZweit"); await G.click("#bGast"); await G.click("#bOhneNetz2"); await G.fill("#einText", await A.evaluate(() => document.getElementById("zeigText").value)); await G.click("#bUebernehmen"); await warte(G, () => /^T1\./.test(document.getElementById("zeigText").value) && !document.getElementById("zeigen").classList.contains("weg"), "Antwortcode fehlt");
    await A.click("#bWeiter"); await A.fill("#einText", await G.evaluate(() => document.getElementById("zeigText").value)); await A.click("#bUebernehmen"); await warte(A, imSpiel, "Verbinden ohne Internet geht nicht", 15000); await warte(G, imSpiel, "Verbinden ohne Internet geht beim Gast nicht", 15000);
  } catch (e) { fehler.push(wo + ": abgebrochen: " + e.message.split("\n").slice(0, 3).join(" | ")); }
  await zwei.close(); await vermittler.stopp();
}

// ---------- Stimmgerät mit künstlichem Mikrofon: der Browser spielt eine erzeugte Tondatei als Eingang ab ----------
// Leise A-Saite mit Rauschen, erst 30 Cent zu tief, dann richtig; die Datei läuft in Schleife. Erwartet: erst „zu tief“, dann „stimmt“.
if (!NUR || "spiele/gitarre/index.html".includes(NUR)) {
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
console.log(NUR ? "Alles in Ordnung (nur „" + NUR + "“): " + SEITEN.length + " Seiten in zwei Größen gestartet und angespielt."
  : "Alles in Ordnung: " + SEITEN.length + " Seiten in zwei Größen gestartet, Tetris (allein mit Huhn, zu zweit mit Nummer, Link und ohne Internet), Gitarre (mit Stimmgerät am künstlichen Mikrofon), Kinderecke, Notenrally, Liederbuch, Koreanisch, Linux und Snake (allein und zu zweit) angespielt.");
