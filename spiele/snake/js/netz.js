// netz.js — Snake mit zwei Handys im selben WLAN; verbindet wie Tetris (js/verbindung.js): Nummer oder QR-Code, ohne Internet zwei QR-Codes.
// Der Gastgeber rechnet das Spiel. Nachrichten (JSON): h Hallo (Name, Haut, Seitenverhältnis), s Start einer Runde, z Stand nach einem Zug,
// l Gast lenkt (Richtung im Feld), a Gast biegt ab (Daumen), p Pause an/aus, r Revanche, g Gruß, x ich gehe. Unbekanntes wird übergangen;
// neue Nachrichtenarten nur dazunehmen, nicht umbenennen (das andere Handy kann eine ältere Fassung haben).
// Kein Modul; globales Objekt NETZ. Braucht spiel.js.

VERB.SPIEL = "snake";
var NETZ = (function () {
  "use strict";
  var GRUESSE = ["😂", "😱", "🐔", "👍", "😎", "🙈"], N = { name: "Freund", gast: null, aktiv: false }, lauf = null, zugAlt = -1, sendT = 0, willIch = false, willEr = false, grussT = 0, o = null, lang = 1.8, einAuf = null;

  function status(t) { ["einladStatus", "mitStatus", "zeigStatus", "einStatus"].forEach(function (id) { if (!el(id).closest(".schirm").classList.contains("weg")) el(id).textContent = t; }); }
  function seitenverhaeltnis() { return Math.max(window.innerWidth, window.innerHeight) / Math.max(1, Math.min(window.innerWidth, window.innerHeight)); }
  VERB.aufStatus = function (st) {
    if (st === "offen") { N.aktiv = true; VERB.senden({ t: "h", n: meinName(), h: STAND.haut, v: seitenverhaeltnis() }); status("Verbunden! Gleich geht’s los …"); }
    else if (N.aktiv && Z.o && Z.o.netz) weg();
    else if (st === "fehler") status("Die Handys finden sich nicht. Sind beide im selben WLAN? Beim Einladen die Kamera erlauben und nochmal versuchen.");
  };
  function weg() { if (!N.aktiv) return; N.aktiv = false; VERB.schliessen(); Z.phase = "tafel"; ansage(); TON.musikAn(false); tafel("<h2>Verbindung weg</h2><p>" + sauber(N.name) + " ist nicht mehr da.</p>", [["gelb", "Neu verbinden", function () { insMenue(); oeffnen("zweit"); }], ["text", "Zum Menü", insMenue]]); }
  VERB.aufNachricht = function (m) {
    if (m.t === "h") {
      N.name = String(m.n || "Freund").slice(0, 12); if (N.name === meinName() || N.name === "Du") N.name = "Freund"; lang = +m.v || 1.8;
      if (VERB.rolle === "host") { o = duellOptionen("netz", STAND.einst.regel, 0, "mittel", { name: N.name, haut: Math.max(0, Math.min(BILD.HAEUTE.length - 1, m.h | 0)) }); o.netz = true; neuesSpiel(); }
    } else if (m.t === "s") {
      if (VERB.rolle !== "gast") return; merken(); willIch = willEr = false;
      runde({ art: "duell", ort: "netz", netz: true, regel: m.regel, W: m.W, H: m.H, arena: m.arena, thema: m.thema, dauer: m.dauer, runde: m.runde, siege: m.siege, spieler: m.spieler.map(function (s, i) { return { name: i === 0 && String(s.name) === meinName() ? "Freund" : i === 1 ? meinName() : String(s.name).slice(0, 12), haut: s.haut | 0, typ: i === 1 ? "mensch" : "fern" }; }) });
      Z.gast = true; Z.ich = 1; hudBauen();
    } else if (m.t === "z") { if (Z.gast && Z.w && Z.o && Z.o.netz) { var e = Z.w.ende; KERN.auspacken(Z.w, m.w); if (e && !Z.w.ende) Z.w.ende = e; if (Z.phase === "zahl" && m.w.z > 60) { Z.zahl = 0; } } }
    else if (m.t === "l") { if (!Z.gast && Z.w && Z.o && Z.o.netz) KERN.lenken(Z.w, 1, (m.r | 0) & 3); }
    else if (m.t === "a") { if (!Z.gast && Z.w && Z.o && Z.o.netz) KERN.abbiegen(Z.w, 1, m.s > 0 ? 1 : -1); }
    else if (m.t === "p") { if (m.an) pause(true); else weiter(true); }
    else if (m.t === "r") { willEr = true; var s = el("tafelStatus"); if (s && !willIch) s.textContent = N.name + " will eine Revanche."; beide(); }
    else if (m.t === "g") gruss(Math.max(0, Math.min(GRUESSE.length - 1, m.z | 0)), N.name);
    else if (m.t === "x") weg();
  };
  function neuesSpiel() {                      // Feldgröße, die auf beiden Handys möglichst wenig Rand lässt
    var g = KERN.groesse(1, Math.sqrt(Math.max(1.35, Math.min(2.05, lang - 0.14)) * Math.max(1.35, Math.min(2.05, seitenverhaeltnis() - 0.14))), 400);
    o.W = g.W; o.H = g.H; o.runde = 0; merken(); duellRunde(o); o = Z.o;
  }
  N.startSenden = function (q) { zugAlt = -1; willIch = willEr = false; o = q; VERB.senden({ t: "s", regel: q.regel, W: q.W, H: q.H, arena: q.arena, thema: q.thema, dauer: 120000, runde: q.runde, siege: q.siege, spieler: q.spieler.map(function (s) { return { name: s.name, haut: s.haut }; }) }); };
  N.stand = function (w) {                     // nach jedem Zug, sonst mindestens alle 0,25 s
    var jetzt = performance.now(); if (!VERB.offen || (Z.phase !== "lauf" && Z.phase !== "schluss")) return;
    if (w.zugNr === zugAlt && !w.ev.length && jetzt - sendT < 250) return;
    if (Z.phase === "schluss" && !w.ev.length && jetzt - sendT < 250) return;
    zugAlt = w.zugNr; sendT = jetzt; VERB.senden({ t: "z", w: KERN.packen(w) });
  };
  N.lenken = function (r) { VERB.senden({ t: "l", r: r }); }; N.abbiegen = function (s) { VERB.senden({ t: "a", s: s }); };
  N.pause = function (an) { VERB.senden({ t: "p", an: an ? 1 : 0 }); };
  function beide() { if (VERB.rolle === "host" && willIch && willEr) { o = Object.assign({}, Z.o, { siege: Z.o.regel === "letzte" ? Z.o.siege.map(function () { return 0; }) : Z.o.siege }); neuesSpiel(); } }
  N.nochmal = function () { willIch = true; VERB.senden({ t: "r" }); el("tafel").classList.remove("weg"); var s = el("tafelStatus"); if (s) s.textContent = "Warte auf " + N.name + " …"; beide(); };
  N.beenden = function () { if (VERB.offen) VERB.senden({ t: "x" }); N.aktiv = false; lauf = null; VERB.scanStopp(); if (VERB.pc || VERB.vermittlung) VERB.schliessen(); };
  function gruss(i, von) { var d = document.createElement("div"); d.className = "gruss" + (von ? "" : " eigen"); d.textContent = GRUESSE[i]; if (von) { var s = document.createElement("small"); s.textContent = von; d.appendChild(s); TON.ereignis({ art: "gruss" }); } document.body.appendChild(d); setTimeout(function () { d.remove(); }, 2100); }
  N.gruss = function (i) { var t = performance.now(); if (!VERB.offen || t - grussT < 700) return; grussT = t; VERB.senden({ t: "g", z: i }); gruss(i, null); grussLeiste(false); };

  // ---------- Verbinden mit Internet: vierstellige Nummer ----------
  function vorbereiten() { N.beenden(); }
  async function einladen() {
    vorbereiten(); var nr = VERB.nummerNeu(), l = lauf = {}; el("nummer").textContent = nr; VERB.qrZeichnen(el("qrEin"), VERB.nummerAlsLink(nr), 210); el("einladStatus").textContent = "Wird vorbereitet …"; el("kameraHinweis").classList.toggle("weg", Z.test); oeffnen("einladen");
    if (!Z.test) await Promise.race([VERB.kameraFreischalten(), schlafen(7000)]);
    if (l !== lauf) return; el("kameraHinweis").classList.add("weg");
    try { await VERB.einladen(nr, meinName(), function (t, art) { if (l !== lauf) return; if (art === "bereit") el("einladStatus").textContent = "Warte auf deinen Freund …"; else if (art === "fehler") ohneNetz("Die Vermittlung ist gerade nicht erreichbar. So geht es ohne: "); else el("einladStatus").textContent = t; }); }
    catch (e) { if (l === lauf) ohneNetz("Die Nummer geht gerade nicht. So geht es ohne Internet: "); }
  }
  function mitspielen(nr) { vorbereiten(); el("nummerEin").value = nr || ""; el("nummerEin").disabled = false; el("mitStatus").textContent = ""; el("bScan").classList.toggle("weg", !VERB.scannerMoeglich()); el("videoBox2").classList.add("weg"); oeffnen("mitspielen"); if (nr) verbinden(); else el("nummerEin").focus(); }
  function verbinden() {
    var nr = VERB.nummerAus(el("nummerEin").value); if (!nr) { el("mitStatus").textContent = "Die Nummer hat vier Ziffern."; return; }
    VERB.scanStopp(); el("videoBox2").classList.add("weg"); el("nummerEin").value = nr; el("nummerEin").disabled = true; el("nummerEin").blur(); el("mitStatus").textContent = "Suche das Spiel " + nr + " …";
    var l = lauf = {}, fehler = function (t) { if (l !== lauf || N.aktiv) return; el("mitStatus").textContent = t; el("nummerEin").disabled = false; };
    VERB.mitspielen(nr, function (t, art) { if (art === "fehler") fehler(t); else if (l === lauf && !N.aktiv) el("mitStatus").textContent = t; }).catch(function (e) { fehler(e.message || String(e)); });
  }
  async function scannen() {
    el("mitStatus").textContent = "Kamera wird gestartet …";
    try {
      el("videoBox2").classList.remove("weg"); el("bScan").classList.add("weg");
      await VERB.scannen(el("video2"), function (t) { VERB.scanStopp(); el("videoBox2").classList.add("weg"); el("bScan").classList.remove("weg"); var n = VERB.nummerAus(t); if (n) { el("nummerEin").value = n; verbinden(); } else if (/T1\./.test(t)) { beitreten(true); el("einText").value = t; uebernehmen(); } else el("mitStatus").textContent = "Das ist kein Code von Snake."; });
      el("mitStatus").textContent = "Halte die Kamera auf den QR-Code des anderen Handys.";
    } catch (e) { el("videoBox2").classList.add("weg"); el("bScan").classList.remove("weg"); el("mitStatus").textContent = "Kamera nicht verfügbar. Gib die Nummer ein."; }
  }

  // ---------- Ohne Internet: zwei QR-Codes ----------
  async function ohneNetz(hinweis) {
    vorbereiten(); var l = lauf = {}; el("zeigTitel").textContent = "Ohne Internet"; el("zeigHinweis").textContent = (hinweis || "") + "Dein Freund scannt diesen Code (in Snake mit „Mitspielen“ oder mit der Handy-Kamera). Sein Handy zeigt dann auch einen Code: Den scannst du mit „Weiter“."; el("zeigText").value = ""; el("zeigStatus").textContent = "Wird vorbereitet …"; el("bWeiter").classList.add("weg"); oeffnen("zeigen");
    try { if (!Z.test) await Promise.race([VERB.kameraFreischalten(), schlafen(7000)]); if (l !== lauf) return; var c = await VERB.hostStart(); el("zeigText").value = c; VERB.qrZeichnen(el("qr"), VERB.alsLink(c), 300); el("zeigStatus").textContent = ""; el("bWeiter").classList.remove("weg"); } catch (e) { el("zeigStatus").textContent = "Fehler: " + e.message; }
  }
  function einlesen(titel, hinweis, auf, ohneKamera) { el("einTitel").textContent = titel; el("einHinweis").textContent = hinweis; el("einText").value = ""; el("einStatus").textContent = ""; einAuf = auf; el("videoBox").classList.add("weg"); el("bKamera").classList.toggle("weg", !VERB.scannerMoeglich()); oeffnen("einlesen"); if (VERB.scannerMoeglich() && !Z.test && !ohneKamera) kamera(); }
  async function kamera() { el("einStatus").textContent = "Kamera wird gestartet …"; try { el("videoBox").classList.remove("weg"); el("bKamera").classList.add("weg"); await VERB.scannen(el("video"), function (t) { VERB.scanStopp(); el("einText").value = t; uebernehmen(); }); el("einStatus").textContent = "Halte die Kamera auf den Code des anderen Handys."; } catch (e) { el("videoBox").classList.add("weg"); el("bKamera").classList.remove("weg"); el("einStatus").textContent = "Kamera nicht verfügbar. Du kannst den Code auch einfügen."; } }
  async function uebernehmen() { var t = el("einText").value.trim(); if (!t) { el("einStatus").textContent = "Noch kein Code."; return; } el("einStatus").textContent = "Wird geprüft …"; try { VERB.scanStopp(); await einAuf(t); } catch (e) { el("einStatus").textContent = e.message || String(e); } }
  function weiterMitCode() { einlesen("Code vom Freund", "Scanne den Code auf dem Handy deines Freundes.", async function (t) { await VERB.hostAntwort(t); el("einStatus").textContent = "Verbinde …"; }); }
  function beitreten(ohneKamera) {
    vorbereiten(); VERB.rolle = "gast";
    einlesen("Ohne Internet", "Scanne den Code vom Handy des Gastgebers oder füge ihn ein.", async function (t) { var a = await VERB.gastAnnehmen(t); el("zeigTitel").textContent = "Dein Antwortcode"; el("zeigHinweis").textContent = "Zeig diesen Code dem Gastgeber. Er scannt ihn mit „Weiter“."; el("zeigText").value = a; VERB.qrZeichnen(el("qr"), VERB.alsLink(a), 300); el("bWeiter").classList.add("weg"); el("zeigStatus").textContent = "Warte auf den Gastgeber …"; oeffnen("zeigen"); }, ohneKamera);
  }

  // ---------- Links aus den QR-Codes: #t=Nummer, #c=Code ----------
  var KANAL = typeof BroadcastChannel !== "undefined" ? new BroadcastChannel("snake-verbindung") : null;
  if (KANAL) KANAL.onmessage = function (ev) { var m = ev.data || {}; if (m.t !== "antwort" || VERB.rolle !== "host" || !VERB.pc || VERB.offen) return; VERB.hostAntwort(m.code).then(function () { el("zeigStatus").textContent = "Verbinde …"; KANAL.postMessage({ t: "ack" }); }).catch(function (e) { KANAL.postMessage({ t: "fehler", text: e.message || String(e) }); }); };
  async function linkCode(code) {
    var q; try { q = JSON.parse(await VERB.dekodieren(code)); } catch (e) { return; }
    if (q.t === "o") { beitreten(true); el("einText").value = code; uebernehmen(); }
    else if (q.t === "a") {                    // Antwortcode mit der normalen Kamera gescannt: an das offene Spiel im anderen Fenster geben
      einlesen("Antwortcode", "Wird an dein offenes Spiel übergeben …", function () {}, true); el("bKamera").classList.add("weg"); var da = false;
      if (KANAL) { KANAL.addEventListener("message", function (ev) { var m = ev.data || {}; if (m.t === "ack") { da = true; el("einStatus").textContent = "Übergeben. Wechsle zurück zu deinem Spiel, dieses Fenster kannst du schließen."; } else if (m.t === "fehler") { da = true; el("einStatus").textContent = m.text; } }); KANAL.postMessage({ t: "antwort", code: code }); }
      setTimeout(function () { if (!da) { el("einStatus").textContent = "Dein Spiel hat den Code nicht angenommen. Wechsle zu deinem Spiel und scanne ihn dort mit „Weiter“."; el("einText").value = code; } }, 2500);
    }
  }
  N.linkOffen = function () { return !!(VERB.nummerAus(location.hash) || VERB.codeAusLink(location.hash)); };
  function ausLink() {
    var nr = VERB.nummerAus(location.hash), code = VERB.codeAusLink(location.hash); if (!nr && !code) return;
    if (Z.phase !== "demo") return; try { history.replaceState(null, "", location.pathname + location.search); } catch (e) {}
    if (nr) mitspielen(nr); else linkCode(code);
  }
  window.addEventListener("hashchange", ausLink); window.addEventListener("pagehide", function () { if (VERB.offen) VERB.senden({ t: "x" }); });

  el("bHost").onclick = einladen; el("bGast").onclick = function () { mitspielen(""); }; el("bOhneNetz").onclick = function () { ohneNetz(""); }; el("bOhneNetz2").onclick = function () { beitreten(false); };
  el("bNummer").onclick = verbinden; el("bScan").onclick = scannen; el("bWeiter").onclick = weiterMitCode; el("bKamera").onclick = kamera; el("bUebernehmen").onclick = uebernehmen;
  el("nummerEin").addEventListener("input", function () { var t = el("nummerEin"), v = t.value.replace(/\D/g, "").slice(0, 4); if (v !== t.value) t.value = v; if (v.length === 4) verbinden(); else el("mitStatus").textContent = ""; });
  el("bKopieren").onclick = function () { var t = el("zeigText"); t.select(); var ok = function () { el("zeigStatus").textContent = "Kopiert."; }, alt = function () { var g = false; try { g = document.execCommand("copy"); } catch (e) {} if (g) ok(); else el("zeigStatus").textContent = "Kopieren ging nicht. Bitte den Code markieren und selbst kopieren."; }; if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t.value).then(ok, alt); else alt(); };
  var ab = document.querySelectorAll("[data-abbrechen]"); for (var i = 0; i < ab.length; i++) ab[i].onclick = function () { N.beenden(); zeige("zweit"); };
  GRUESSE.forEach(function (g, i) { var b = document.createElement("button"); b.textContent = g; b.onclick = function () { N.gruss(i); }; el("grussLeiste").appendChild(b); });
  setTimeout(ausLink, 0);
  return N;
})();
