// spiel.js — Ablauf: Startseite, Tetris-Menues, Verbinden, Runde (Zaehler, Spiel, Ende), Nachrichten zwischen den Handys, Hauptschleife.
// Nachrichten (JSON): h = Hallo mit Namen, s = Start mit Zufallswert, b = Abbild des Felds (alle 0,066 s), e = Eier senden,
// w = Stein rueber (Ruebergeben/Einbauen), fs/fe = Stein beim Freund steuern/fertig, g = Gruss (Emoji), d = ich bin raus,
// r = noch eine Runde, x = ich gehe. Unbekannte Nachrichten werden uebergangen (aeltere Fassung auf dem anderen Handy).
// Kein Modul; nutzt tetris.js, render.js, sound.js, input.js, verbindung.js.

var ZAEHLER_DUELL = 3.0, ZAEHLER_ALLEIN = 1.5;      // s Vorlauf vor der Runde
var SENDE_TAKT = 0.066;                               // s zwischen zwei Feld-Abbildern
var HUHN = { ERSTES: 9, LANGSAM: 12, SCHNELL: 4.5, JE_STUFE: 0.6, STREU: 3, SCHRECK_JE_ZEILE: 0.8 };   // Allein mit Huhn: Sekunden bis zum naechsten Ei
var GRUESSE = ["😂", "😱", "🐔", "👍", "😎", "🙈"];
var SPRUECHE = {
  gewonnen: ["Eierkönig!", "Starke Runde!", "Das Huhn ist stolz auf dich.", "Unaufhaltsam!"],
  verloren: ["Revanche?", "Zu viele Eier im Nest.", "Knapp daneben ist auch vorbei.", "Beim nächsten Mal!"],
  remis: ["Gleichstand – gleich nochmal!"],
  huhn: ["Das Huhn hat gewonnen.", "Gack gack – nochmal?", "Das Huhn legt schneller, als du räumst."],
  allein: ["Gut gestapelt!", "Nochmal, schneller?", "Schöne Runde."]
};

var S = {
  s: null, g: null, modus: null, phase: "aus", zahl: 0, zahlLetzte: 99, sendT: 0, totZeit: 0, ende: null, huhn: null, solo: "klassisch",
  name: "Du", variante: "eier", wahl: "eier", soloWahl: "klassisch", hintStart: 0, gegnerName: "Freund", fpsZ: 0, fpsAn: false, fpsMittel: 16, nochmalIch: false, nochmalEr: false,
  gestartet: false, eingefroren: false, grussT: 0, test: /[?&]test/.test(location.search)
};

function el(id) { return document.getElementById(id); }
function zufall(liste) { return liste[Math.floor(Math.random() * liste.length)]; }
function zeige(id) {
  var alle = document.querySelectorAll(".schirm");
  for (var i = 0; i < alle.length; i++) alle[i].classList.add("weg");
  if (id) { el(id).classList.remove("weg"); el(id).scrollTop = 0; }
  var imSpiel = !id;
  el("steuer").classList.toggle("weg", !imSpiel);
  el("kopf").classList.toggle("weg", !imSpiel);
  if (!imSpiel) grussLeiste(false);
  if (id === "menu") zuletztZeigen();
  if (id === "tmenu") rekordZeigen();
}
function sichtbar(id) { return !el(id).classList.contains("weg"); }
function nameLesen() {
  var n = (el("name").value || "").trim().slice(0, 12) || "Du";
  S.name = n; try { localStorage.setItem("sammlung_name", n); } catch (e) {}
  return n;
}
function schlafen(ms) { return new Promise(function (ok) { setTimeout(ok, ms); }); }
function lies(k, standard) { try { var v = localStorage.getItem(k); return v === null ? standard : v; } catch (e) { return standard; } }
function schreib(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }

// ---- Startseite: zuletzt geoeffnet ------------------------------------------------------------------
function zuletztLesen() { try { var l = JSON.parse(lies("sammlung_zuletzt", "[]")); return Array.isArray(l) ? l.filter(function (x) { return typeof x === "string"; }) : []; } catch (e) { return []; } }
function zuletztMerken(id) { var l = zuletztLesen().filter(function (x) { return x !== id; }); l.unshift(id); schreib("sammlung_zuletzt", JSON.stringify(l.slice(0, 3))); }
function zuletztZeigen() {
  var liste = el("zuletztListe"); liste.innerHTML = "";
  zuletztLesen().forEach(function (id) {
    var k = document.querySelector('.kachel[data-id="' + id + '"]');
    if (!k || k.classList.contains("bald")) return;
    var a = document.createElement("a"), bild = k.querySelector(".bild");
    a.href = id === "tetris" ? "#tetris" : k.getAttribute("href");
    a.textContent = (bild && bild.tagName.toLowerCase() !== "svg" ? bild.textContent : "🟦") + " " + k.querySelector("b").textContent;
    a.onclick = function (e) { zuletztMerken(id); if (id === "tetris") { e.preventDefault(); tetrisOeffnen(); } };
    liste.appendChild(a);
  });
  el("zuletzt").classList.toggle("weg", !liste.children.length);
}

// ---- Zurueck-Taste des Handys: Startseite -> Tetris (#tetris). Zurueck aus einer Runde fuehrt in die Tetris-Auswahl. ----
function tetrisOeffnen() {
  zuletztMerken("tetris"); SOUND.start();
  if (location.hash !== "#tetris") { try { history.pushState({ tetris: 1 }, "", "#tetris"); } catch (e) {} }
  zeige("tmenu");
}
function zurStartseite() {
  if (history.state && history.state.tetris) { history.back(); return; }     // der Eintrag "#tetris" wird so verbraucht
  zeige("menu");
}
window.addEventListener("popstate", function () {
  if (location.hash === "#tetris") { if (sichtbar("menu")) zeige("tmenu"); return; }     // vorwaerts zu Tetris
  if (VERB.nummerAus(location.hash) || VERB.codeAusLink(location.hash)) return;          // Link mit Nummer oder Code: siehe hashchange
  var imTetris = !sichtbar("menu");
  if (!imTetris) return;
  if (S.phase === "lauf" || S.phase === "zahl" || S.phase === "pause" || S.phase === "ende" || VERB.pc) {
    if (S.phase === "lauf" && S.modus === "duell" && !confirm("Runde verlassen? Das zählt als verloren.")) { try { history.pushState({ tetris: 1 }, "", "#tetris"); } catch (e) {} return; }
    rundeVerlassen();
    try { history.pushState({ tetris: 1 }, "", "#tetris"); } catch (e) {}
    zeige("tmenu"); return;
  }
  if (!sichtbar("tmenu")) { try { history.pushState({ tetris: 1 }, "", "#tetris"); } catch (e) {} zeige("tmenu"); return; }
  zeige("menu");
});

// ---- Runde ------------------------------------------------------------------------------------
function neueRunde(seed, modus, variante) {
  S.variante = modus === "duell" && (variante === "wurf" || variante === "einbau") ? variante : "eier";   // eier | wurf (Ruebergeben) | einbau (beim Freund einbauen)
  S.solo = modus === "allein" && variante === "huhn" ? "huhn" : "klassisch";
  S.modus = modus; S.s = tNeu(seed); S.ende = null; S.nochmalIch = S.nochmalEr = false; S.totZeit = 0; S.sendT = 0; S.draussenT = 0;
  S.g = modus === "duell" ? { abbild: new Array(T_B * T_H + 1).join("0"), eier: 0, tot: false, name: S.gegnerName, oben: false, fremd: null } : null;
  S.huhn = S.solo === "huhn" ? { t: HUHN.ERSTES, x: 0.75, ziel: 0.75, gack: 0, schreck: 0, unruhig: false, gelegt: 0 } : null;
  if (S.variante !== "eier") tTorStart(S.s);
  ZEICH.setWurf(S.variante !== "eier"); ZEICH.einbau = S.variante === "einbau"; S.hintStart = ZEICH.zeit;
  FX.reset(); FX.duell = modus === "duell"; INPUT.stopp(); INPUT.start(S.s); INPUT.aktiv = false;
  S.zahl = modus === "duell" ? ZAEHLER_DUELL : ZAEHLER_ALLEIN; S.zahlLetzte = 99; S.phase = "zahl";
  S.gestartet = true;
  zeige(null);
  el("endeKnopf").classList.remove("weg");
  el("grussKnopf").classList.toggle("weg", modus !== "duell");
}

function ereignisseAbarbeiten() {
  var s = S.s, i;
  for (i = 0; i < s.ev.length; i++) {
    var e = s.ev[i];
    if (e.art === "zeilen" && S.huhn) { S.huhn.t += HUHN.SCHRECK_JE_ZEILE * e.n; if (e.n >= 3) { S.huhn.schreck = 0.7; e.huhnSchreck = true; } }   // Zeilen raeumen erschreckt das Huhn
    FX.ereignis(e, s); SOUND.ereignis(e);
    if (e.art === "fremdFertig" && S.modus === "duell") VERB.senden({ t: "fe", v: e.verpufft ? 1 : 0 });   // Stein des Freundes ist eingebaut oder verpufft
  }
  s.ev.length = 0;
  while (s.ausgehend.length) {                                          // Eier an den Freund
    var n = s.ausgehend.shift();
    if (S.modus === "duell") VERB.senden({ t: "e", n: n, l: Math.floor(Math.random() * T_B) });
  }
  while (s.ausgehendSteine.length) {                                    // Steine fuer den Freund (Ruebergeben)
    var w = s.ausgehendSteine.shift();
    if (S.modus === "duell") VERB.senden({ t: "w", ty: w.typ, r: w.rot, y: w.y, ein: S.variante === "einbau" ? 1 : 0 });
  }
}

// Allein mit Huhn: Das Huhn spaziert oben auf dem Rand und legt dir in immer kuerzeren Abstaenden Eier-Zeilen ins Feld.
function huhnSchritt(dt, s) {
  var h = S.huhn;
  h.t -= dt; h.gack = Math.max(0, h.gack - dt); h.schreck = Math.max(0, h.schreck - dt);
  if (Math.abs(h.x - h.ziel) < 0.01) h.ziel = 0.45 + Math.random() * 0.5;           // laeuft rechts oben, links stehen die Punkte
  h.x += Math.sign(h.ziel - h.x) * Math.min(Math.abs(h.ziel - h.x), dt * 0.12);
  h.rechts = h.ziel > h.x;
  h.unruhig = h.t < 1.4;
  if (h.t <= 0) {
    var n = s.level >= 8 && Math.random() < 0.35 ? 2 : 1;
    tEierKommen(s, n, Math.floor(Math.random() * T_B));
    h.gelegt += n; h.gack = 0.8;
    s.ev.push({ art: "gack", n: n, x: h.x });
    h.t = Math.max(HUHN.SCHNELL, HUHN.LANGSAM - HUHN.JE_STUFE * (s.level - 1)) + Math.random() * HUHN.STREU;
  }
}

function rekordSchluessel(solo) { return solo === "huhn" ? "tetris_hs_huhn" : "tetris_hs"; }
function rekordZeigen() {
  var hs = parseInt(lies(rekordSchluessel(S.soloWahl), "0"), 10) || 0;
  el("rekord").textContent = hs ? "Dein Rekord: " + String(hs).replace(/\B(?=(\d{3})+(?!\d))/g, ".") + " Punkte" : "";
}
function runde_ende(art) {                    // art: "verloren" | "gewonnen" | "remis" | "abbruch"
  if (S.ende) return;
  S.ende = { art: art, t: 0 }; S.phase = "ende"; INPUT.stopp();
  if (art === "gewonnen") { SOUND.ereignis({ art: "sieg" }); S.s.gewonnen = true; }
  if (S.modus === "allein") {
    var k = rekordSchluessel(S.solo), hs = parseInt(lies(k, "0"), 10) || 0;
    S.ende.neuerRekord = S.s.punkte > hs && S.s.punkte > 0; if (S.ende.neuerRekord) schreib(k, String(S.s.punkte));
    S.ende.rekord = Math.max(hs, S.s.punkte);
  }
  S.ende.verzoegerung = art === "verloren" ? 1.1 : 0.9;
}
function endeZeigen() {
  var s = S.s, e = S.ende, t = el("endeTitel"), z = el("endeZahlen");
  t.className = e.art === "gewonnen" || e.neuerRekord ? "sieg" : (e.art === "verloren" && S.modus === "duell" ? "nieder" : "");
  t.textContent = { gewonnen: "GEWONNEN!", verloren: S.modus === "allein" ? (e.neuerRekord ? "Neuer Rekord!" : "Geschafft!") : "Verloren", remis: "Unentschieden", abbruch: "Verbindung weg" }[e.art];
  el("endeSpruch").textContent = e.art === "abbruch" ? "" : S.modus === "duell" ? zufall(SPRUECHE[e.art] || SPRUECHE.verloren) : zufall(S.solo === "huhn" ? SPRUECHE.huhn : SPRUECHE.allein);
  var zeilen = [["Punkte", s.punkte], ["Zeilen", s.linien], ["Stufe", s.level]];
  if (S.modus === "duell") zeilen.push(["Eier gelegt", s.eierGelegt], ["Eier bekommen", s.eierErhalten]);
  if (S.solo === "huhn") zeilen.push(["Eier vom Huhn", S.huhn ? S.huhn.gelegt : 0]);
  if (S.variante !== "eier") zeilen.push(["Steine geworfen", s.gewuerfe], ["Steine bekommen", s.steineErhalten]);
  if (S.modus === "allein") zeilen.push(["Rekord", e.rekord + (e.neuerRekord ? "  (neu!)" : "")]);
  z.innerHTML = zeilen.map(function (q) { return "<span>" + q[0] + "</span><b>" + q[1] + "</b>"; }).join("");
  el("endeStatus").textContent = "";
  el("bNochmal").classList.toggle("weg", e.art === "abbruch");
  zeige("ende");
}

// ---- Gruesse (Emojis) an den Freund ---------------------------------------------------------------------
function grussLeiste(auf) {
  if (auf === undefined) auf = el("grussLeiste").classList.contains("weg");
  el("grussLeiste").classList.toggle("weg", !auf); el("grussKnopf").setAttribute("aria-expanded", auf ? "true" : "false");
}
function grussZeigen(i, von) {
  var d = document.createElement("div"), b = document.createElement("b");
  d.className = "gruss" + (von ? "" : " eigen"); b.textContent = GRUESSE[i]; d.appendChild(b);
  if (von) { var sp = document.createElement("span"); sp.textContent = von; d.appendChild(sp); SOUND.ereignis({ art: "gruss" }); }
  el("grussAnzeige").appendChild(d);
  setTimeout(function () { if (d.parentNode) d.parentNode.removeChild(d); }, 2300);
}
function grussSchicken(i) {
  if (S.modus !== "duell" || !VERB.offen || i < 0 || i >= GRUESSE.length) return;
  var jetzt = performance.now(); if (jetzt - S.grussT < 700) return; S.grussT = jetzt;
  VERB.senden({ t: "g", z: i }); grussZeigen(i, null); grussLeiste(false);
}

// ---- Nachrichten ----------------------------------------------------------------------------------
function verbindStatus(text) {                    // Meldung auf dem gerade sichtbaren Verbinden-Bild
  var ziel = ["einladStatus", "mitStatus", "zeigStatus", "einStatus"].filter(function (id) { return !el(id).closest(".schirm").classList.contains("weg"); })[0];
  if (ziel) el(ziel).textContent = text;
}
VERB.aufStatus = function (st) {
  if (st === "offen") {
    VERB.senden({ t: "h", n: S.name });
    if (!S.gestartet) verbindStatus("Verbunden! Gleich geht's los …");
  } else if (st === "zu" || st === "fehler") {
    if (S.modus === "duell" && S.phase !== "ende" && S.phase !== "aus") { runde_ende("abbruch"); }
    else if (S.modus === "duell" && S.phase === "ende") { el("endeStatus").textContent = "Der Freund ist weg."; }
    else if (!S.gestartet && st === "fehler") verbindStatus("Die Handys finden sich nicht. Sind beide im selben WLAN? Beim Einladen die Kamera erlauben und nochmal versuchen.");
  }
};
VERB.aufNachricht = function (m) {
  if (m.t === "h") {
    S.gegnerName = String(m.n || "Freund").slice(0, 12);
    if (S.gegnerName === S.name) S.gegnerName = "Freund";            // zwei gleiche Namen sind verwirrend
    if (S.g) S.g.name = S.gegnerName;
    if (VERB.rolle === "host" && S.phase === "aus") startDuell();
  } else if (m.t === "s") {
    if (VERB.rolle === "gast") neueRunde(m.seed >>> 0, "duell", m.v);
  } else if (m.t === "b") {
    if (S.g) { S.g.abbild = String(m.a || S.g.abbild); S.g.eier = m.e | 0; S.g.oben = m.o === undefined ? null : !!m.o; S.g.fremd = m.f || null; }
  } else if (m.t === "w") {
    if (S.s && S.phase === "lauf") { if (m.ein) tFremdKommt(S.s, String(m.ty), m.r, m.y); else tSteinKommt(S.s, String(m.ty), m.r); }
    else if (m.ein) VERB.senden({ t: "fe", v: 1 });                     // Runde laeuft hier nicht: Stein zurueckweisen
  } else if (m.t === "fs") {                                             // Befehl fuer den Stein des Freundes in deinem Feld
    if (S.s && S.phase === "lauf" && S.s.fremd) tFremdBefehl(S.s, String(m.a));
  } else if (m.t === "fe") {                                             // dein Stein beim Freund ist eingebaut (oder verpufft): dein naechster kommt
    if (S.s && S.s.draussen) { S.s.ev.push({ art: "eingebaut", verpufft: !!m.v }); tDraussenFertig(S.s); }
  } else if (m.t === "e") {
    if (S.s && S.phase === "lauf") tEierKommen(S.s, Math.max(1, Math.min(20, m.n | 0)), Math.max(0, Math.min(T_B - 1, m.l | 0)));
  } else if (m.t === "g") {
    if (S.modus === "duell" && S.phase !== "aus") grussZeigen(Math.max(0, Math.min(GRUESSE.length - 1, m.z | 0)), S.gegnerName);
  } else if (m.t === "d") {
    if (S.g) S.g.tot = true;
    if (S.phase === "lauf" || S.phase === "zahl") runde_ende("gewonnen");
    else if (S.ende && S.ende.art === "verloren" && performance.now() - S.totZeit < 800) S.ende.art = "remis";
  } else if (m.t === "r") {
    S.nochmalEr = true; pruefeNochmal();
    if (S.phase === "ende") el("endeStatus").textContent = S.gegnerName + " will noch eine Runde.";
  } else if (m.t === "x") {
    if (S.phase !== "ende") runde_ende("abbruch"); else el("endeStatus").textContent = S.gegnerName + " ist gegangen.";
  }
};
function startDuell() {                            // nur der Gastgeber
  var seed = (Math.random() * 4294967296) >>> 0;
  VERB.senden({ t: "s", seed: seed, v: S.wahl });
  neueRunde(seed, "duell", S.wahl);
}
function pruefeNochmal() {
  if (VERB.rolle === "host" && S.nochmalIch && S.nochmalEr) { S.nochmalIch = S.nochmalEr = false; startDuell(); }
}
function zurAuswahlVorbereiten() { nameLesen(); S.gestartet = false; S.phase = "aus"; S.modus = "duell"; }

// ---- Zu zweit mit Internet: Spielnummer -----------------------------------------------------------------------
async function einladen() {
  zurAuswahlVorbereiten();
  var nummer = VERB.nummerNeu(), lauf = S.einladLauf = {};
  el("nummer").textContent = nummer;
  VERB.qrZeichnen(el("qrEin"), VERB.nummerAlsLink(nummer), 230);
  el("einladStatus").textContent = "Wird vorbereitet …";
  el("kameraHinweis").classList.toggle("weg", S.test);
  zeige("einladen");
  if (!S.test) await Promise.race([VERB.kameraFreischalten(), schlafen(7000)]);     // nur so zeigt der Browser die Adressen im WLAN
  if (lauf !== S.einladLauf || !sichtbar("einladen")) return;
  el("kameraHinweis").classList.add("weg");
  try {
    await VERB.einladen(nummer, S.name, function (text, art) {
      if (lauf !== S.einladLauf) return;
      if (art === "bereit") el("einladStatus").textContent = "Warte auf deinen Freund …";
      else if (art === "fehler") { ohneNetzEinladen("Die Vermittlung ist gerade nicht erreichbar (kein Internet oder im WLAN gesperrt). So geht es ohne:"); }
      else el("einladStatus").textContent = text;
    });
  } catch (e) { if (lauf === S.einladLauf) ohneNetzEinladen("Die Spielnummer geht gerade nicht – so geht es ohne Internet:"); }
}
function mitspielenZeigen(nummer) {
  zurAuswahlVorbereiten();
  el("nummerEin").value = nummer || ""; el("nummerEin").disabled = false; el("mitStatus").textContent = "";
  el("bScan").classList.toggle("weg", !VERB.scannerMoeglich()); el("videoBox2").classList.add("weg");
  zeige("mitspielen");
  if (nummer) nummerVerbinden();
  else el("nummerEin").focus();                      // am Handy geht damit gleich die Zifferntastatur auf
}
function nummerVerbinden() {
  var nummer = VERB.nummerAus(el("nummerEin").value);
  if (!nummer) { el("mitStatus").textContent = "Die Nummer hat vier Ziffern."; return; }
  VERB.scanStopp(); el("videoBox2").classList.add("weg");
  el("nummerEin").value = nummer; el("nummerEin").disabled = true; el("nummerEin").blur();
  el("mitStatus").textContent = "Suche das Spiel " + nummer + " …";
  var lauf = S.mitLauf = {};
  VERB.mitspielen(nummer, function (text, art) {
    if (lauf !== S.mitLauf || S.gestartet) return;
    el("mitStatus").textContent = text;
    if (art === "fehler") el("nummerEin").disabled = false;
  }).catch(function (e) {
    if (lauf !== S.mitLauf || S.gestartet) return;
    el("mitStatus").textContent = e.message || String(e); el("nummerEin").disabled = false;
  });
}
async function mitspielenScannen() {
  el("mitStatus").textContent = "Kamera wird gestartet …";
  try {
    el("videoBox2").classList.remove("weg"); el("bScan").classList.add("weg");
    await VERB.scannen(el("video2"), function (text) {
      VERB.scanStopp(); el("videoBox2").classList.add("weg"); el("bScan").classList.remove("weg");
      var n = VERB.nummerAus(text);
      if (n) { el("nummerEin").value = n; nummerVerbinden(); }
      else if (/T1\./.test(text)) { gastBeitreten(); el("einText").value = text; einUebernehmen(); }     // Code ohne Internet
      else el("mitStatus").textContent = "Das ist kein Tetris-Code.";
    });
    el("mitStatus").textContent = "Halte die Kamera auf den QR-Code des anderen Handys.";
  } catch (e) { el("videoBox2").classList.add("weg"); el("bScan").classList.remove("weg"); el("mitStatus").textContent = "Kamera nicht verfügbar – gib die Nummer ein."; }
}

// ---- Zu zweit ohne Internet: zwei QR-Codes -----------------------------------------------------------------
function ohneNetzEinladen(hinweis) { S.einladLauf = null; VERB.schliessen(); hostEroeffnen(hinweis); }
async function hostEroeffnen(hinweis) {
  zurAuswahlVorbereiten();
  el("zeigTitel").textContent = "Ohne Internet";
  el("zeigHinweis").textContent = (hinweis ? hinweis + " " : "") + "1. Dein Freund scannt diesen Code (in Tetris mit „Mitspielen“ oder mit der Handy-Kamera). 2. Sein Handy zeigt dann einen Code – den scannst du mit „Weiter“.";
  el("zeigText").value = ""; el("qrWarte").classList.remove("weg"); el("qrWarte").textContent = "Wird vorbereitet …";
  el("bWeiter").classList.add("weg"); el("zeigStatus").textContent = "";
  zeige("zeigen");
  try {
    if (!S.test) await Promise.race([VERB.kameraFreischalten(), schlafen(7000)]);
    var code = await VERB.hostStart();
    el("zeigText").value = code; VERB.qrZeichnen(el("qr"), VERB.alsLink(code), 300);
    el("qrWarte").classList.add("weg"); el("bWeiter").classList.remove("weg");
  } catch (e) { el("qrWarte").textContent = "Fehler: " + e.message; }
}
function einlesenZeigen(titel, hinweis, aufCode) {
  el("einTitel").textContent = titel; el("einHinweis").textContent = hinweis; el("einText").value = ""; el("einStatus").textContent = "";
  S.einAuf = aufCode; el("videoBox").classList.add("weg"); el("bUebernehmen").classList.remove("weg");
  el("bKamera").classList.toggle("weg", !VERB.scannerMoeglich());
  zeige("einlesen");
  if (VERB.scannerMoeglich() && !S.test && !S.ohneKamera) kameraStarten();
}
async function kameraStarten() {
  el("einStatus").textContent = "Kamera wird gestartet …";
  try {
    el("videoBox").classList.remove("weg"); el("bKamera").classList.add("weg");
    await VERB.scannen(el("video"), function (text) { VERB.scanStopp(); el("einText").value = text; einUebernehmen(); });
    el("einStatus").textContent = "Halte die Kamera auf den Code des anderen Handys.";
  } catch (e) { el("videoBox").classList.add("weg"); el("bKamera").classList.remove("weg"); el("einStatus").textContent = "Kamera nicht verfügbar — Code einfügen geht auch."; }
}
async function einUebernehmen() {
  var text = el("einText").value.trim();
  if (!text) { el("einStatus").textContent = "Noch kein Code."; return; }
  if (VERB.rolle !== "host" && VERB.nummerAus(text) && !/T1\./.test(text)) { VERB.scanStopp(); mitspielenZeigen(VERB.nummerAus(text)); return; }   // Spielnummer statt Code
  el("einStatus").textContent = "Wird geprüft …";
  try { VERB.scanStopp(); await S.einAuf(text); } catch (e) { el("einStatus").textContent = e.message || String(e); }
}
function hostWeiter() {
  einlesenZeigen("Code vom Freund einlesen", "Scanne den Code auf dem Handy deines Freundes.", async function (text) {
    await VERB.hostAntwort(text);
    el("einStatus").textContent = "Verbinde …";
    // Weiter geht es, sobald der Kanal offen ist (aufStatus) -> "h" -> startDuell
  });
}
function gastBeitreten() {
  zurAuswahlVorbereiten(); VERB.rolle = "gast";
  einlesenZeigen("Ohne Internet", "Scanne den Code vom Handy des Gastgebers (dort „Ohne Internet“ wählen) oder füge ihn ein.", async function (text) {
    var antwort = await VERB.gastAnnehmen(text);
    el("zeigTitel").textContent = "Dein Antwortcode";
    el("zeigHinweis").textContent = "Zeig diesen Code dem Gastgeber – er scannt ihn jetzt mit „Weiter“.";
    el("zeigText").value = antwort; VERB.qrZeichnen(el("qr"), VERB.alsLink(antwort), 300); el("qrWarte").classList.add("weg");
    el("bWeiter").classList.add("weg"); el("zeigStatus").textContent = "Warte auf den Gastgeber …";
    zeige("zeigen");
  });
}

function wurfVersuch() {                          // ▶ an der Wand: Stein ueber das Tor zum Freund
  var s = S.s, L = ZEICH.lay;
  if (!s || !s.tor || S.phase !== "lauf" || !tWurfMoeglich(s) || !S.g || S.g.tot) return;
  if (S.variante === "einbau") {                    // Einbauen: Platz am linken Rand seines Felds auf derselben Hoehe?
    var st = tFremdStart(s.akt.typ, s.akt.rot, s.akt.y), ab = S.g.abbild;
    var belegt = tZellen(st.typ, st.rot, st.x, st.y).some(function (q) { var i = (q[1] - T_VERDECKT) * T_B + q[0]; return i >= 0 && ab.charAt(i) !== "0"; });
    if (belegt || S.g.fremd) { FX.text("Kein Platz am Tor", L.bx + 5 * L.c, L.by + 5 * L.c, "#ff9aa8", 24); return; }
    tWurfRaus(s); S.draussenT = 0; return;
  }
  // Ruebergeben: nur sein Feld zaehlt, nicht sein fallender Stein (aeltere Fassung ohne "oben": wie bisher am Abbild)
  var voll = S.g.oben !== null && S.g.oben !== undefined ? S.g.oben : /[^0]/.test(S.g.abbild.slice(0, 2 * T_B));
  if (voll) { FX.text("Sein Feld ist zu voll", L.bx + 5 * L.c, L.by + 5 * L.c, "#ff9aa8", 24); return; }
  tWurf(s);
}
function rundeVerlassen() {                         // Runde oder Verbindung beenden, ohne den Bildschirm zu wechseln
  ZEICH.setWurf(false);
  if (S.modus === "duell" && VERB.offen) { if (S.phase === "lauf") VERB.senden({ t: "d" }); VERB.senden({ t: "x" }); }
  S.einladLauf = S.mitLauf = null;
  VERB.scanStopp(); VERB.schliessen(); INPUT.stopp();
  S.phase = "aus"; S.modus = null; S.gestartet = false; S.s = null; S.g = null; S.ende = null; S.huhn = null;
}
function insMenue() { rundeVerlassen(); zeige("tmenu"); }

function soloWahl(v) {
  S.soloWahl = v === "huhn" ? "huhn" : "klassisch"; schreib("tetris_solo", S.soloWahl);
  el("mKlassisch").classList.toggle("an", S.soloWahl === "klassisch"); el("mHuhn").classList.toggle("an", S.soloWahl === "huhn");
  el("soloText").textContent = S.soloWahl === "huhn" ? "Ein Huhn läuft oben herum und legt dir Eier ins Feld – immer schneller. Räum die Eier weg, dann gibt es Rührei."
    : "Zeilen füllen, Zeilen räumen. Alle zehn Zeilen wird es schneller.";
  rekordZeigen();
}
function duellWahl(v) {
  S.wahl = v === "wurf" || v === "einbau" ? v : "eier"; schreib("tetris_duell", S.wahl);
  el("mEier").classList.toggle("an", S.wahl === "eier"); el("mWurf").classList.toggle("an", S.wahl === "wurf"); el("mEinbau").classList.toggle("an", S.wahl === "einbau");
  el("modiText").textContent = S.wahl === "wurf" ? "Beide Felder nebeneinander. Ein Tor in der Wand öffnet sich: Stein dagegen schieben, und er kommt beim Freund als nächster Stein."
    : S.wahl === "einbau" ? "Beide Felder nebeneinander. Stein durchs offene Tor schieben: Er taucht beim Freund am Rand auf, du steuerst ihn dort und baust ihn ein."
    : "Wer Zeilen räumt, legt dem Freund Eier ins Feld. Wer zuerst oben anstößt, verliert.";
}

function einrichten() {
  var n = lies("sammlung_name", ""); if (n) el("name").value = n;
  soloWahl(lies("tetris_solo", "klassisch")); duellWahl(lies("tetris_duell", "eier"));
  // Startseite
  el("kTetris").onclick = tetrisOeffnen;
  var kacheln = document.querySelectorAll("a.kachel[data-id]");
  for (var i = 0; i < kacheln.length; i++) (function (k) { k.addEventListener("click", function () { zuletztMerken(k.getAttribute("data-id")); }); })(kacheln[i]);
  // Tetris-Auswahl
  el("bZurueck1").onclick = zurStartseite;
  el("mKlassisch").onclick = function () { soloWahl("klassisch"); }; el("mHuhn").onclick = function () { soloWahl("huhn"); };
  el("mEier").onclick = function () { duellWahl("eier"); }; el("mWurf").onclick = function () { duellWahl("wurf"); }; el("mEinbau").onclick = function () { duellWahl("einbau"); };
  el("bAllein").onclick = function () { SOUND.start(); nameLesen(); neueRunde((Math.random() * 4294967296) >>> 0, "allein", S.soloWahl); };
  INPUT.fern = function (a) { if (S.modus === "duell") VERB.senden({ t: "fs", a: a }); };
  INPUT.aufWurf = wurfVersuch;
  // Zu zweit
  el("bHost").onclick = function () { SOUND.start(); einladen(); };
  el("bGast").onclick = function () { SOUND.start(); mitspielenZeigen(""); };
  el("bOhneNetz").onclick = function () { ohneNetzEinladen(""); };
  el("bOhneNetz2").onclick = function () { S.mitLauf = null; VERB.schliessen(); gastBeitreten(); };
  el("bZurueck4").onclick = insMenue; el("bZurueck5").onclick = insMenue;
  el("nummerEin").addEventListener("input", function () {
    var t = el("nummerEin"), v = t.value.replace(/\D/g, "").slice(0, 4); if (v !== t.value) t.value = v;
    if (v.length === 4) nummerVerbinden(); else el("mitStatus").textContent = "";
  });
  el("nummerEin").addEventListener("keydown", function (e) { if (e.key === "Enter") nummerVerbinden(); });
  el("bNummer").onclick = nummerVerbinden;
  el("bScan").onclick = mitspielenScannen;
  el("bWeiter").onclick = hostWeiter;
  el("bZurueck2").onclick = insMenue;
  el("bZurueck3").onclick = insMenue;
  el("bUebernehmen").onclick = einUebernehmen;
  el("bKamera").onclick = kameraStarten;
  el("bKopieren").onclick = function () {
    var t = el("zeigText"); t.select();
    function alt() {                       // aeltere Browser oder Zwischenablage gesperrt
      var ok = false; try { ok = document.execCommand("copy"); } catch (e) {}
      el("zeigStatus").textContent = ok ? "Kopiert." : "Kopieren ging nicht. Bitte den Code markieren und selbst kopieren.";
    }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t.value).then(function () { el("zeigStatus").textContent = "Kopiert."; }, alt);
    else alt();
  };
  el("bTeilen").onclick = function () { var t = el("zeigText").value; if (navigator.share) navigator.share({ text: t }).catch(function () {}); else el("bKopieren").onclick(); };
  // Ende, Kopfzeile im Spiel
  el("bNochmal").onclick = function () {
    if (S.modus === "allein") { neueRunde((Math.random() * 4294967296) >>> 0, "allein", S.solo); return; }
    S.nochmalIch = true; VERB.senden({ t: "r" });
    el("endeStatus").textContent = S.nochmalEr ? "Los geht's …" : "Warte auf " + S.gegnerName + " …";
    pruefeNochmal();
  };
  el("bMenue").onclick = insMenue;
  el("endeKnopf").onclick = function () { if (S.phase === "lauf" && S.modus === "duell" && !confirm("Runde verlassen? Das zählt als verloren.")) return; insMenue(); };
  el("tonKnopf").onclick = function () { SOUND.an = !SOUND.an; el("tonKnopf").style.opacity = SOUND.an ? 1 : 0.4; SOUND.start(); };
  el("grussKnopf").onclick = function () { grussLeiste(); };
  var gb = el("grussLeiste").querySelectorAll("button");
  for (i = 0; i < gb.length; i++) (function (b) { b.onclick = function () { grussSchicken(+b.getAttribute("data-g")); }; })(gb[i]);
  window.addEventListener("keydown", function (e) {                          // Zifferntasten 1 bis 6: Gruss an den Freund (PC)
    if (S.modus === "duell" && S.phase !== "aus" && /^[1-6]$/.test(e.key) && !(e.target && /input|textarea/i.test(e.target.tagName))) grussSchicken(+e.key - 1);
  });
  INPUT.aufAktion = function (a) {
    if (a === "fps") { S.fpsAn = !S.fpsAn; el("fps").classList.toggle("weg", !S.fpsAn); return; }                         // Esc / P: allein pausieren, im Duell nichts (die Runde laeuft weiter)
    if (a === "pause" && S.modus === "allein" && (S.phase === "lauf" || S.phase === "pause")) {
      if (S.phase === "lauf") { S.phase = "pause"; INPUT.stopp(); } else { S.phase = "lauf"; INPUT.start(S.s); }
    }
  };
  INPUT.einrichten(el("cv"));
  el("cv").addEventListener("pointerdown", function () { if (S.phase === "pause") INPUT.aufAktion("pause"); grussLeiste(false); });
  document.addEventListener("visibilitychange", function () { if (document.hidden && S.modus === "allein" && S.phase === "lauf") INPUT.aufAktion("pause"); });   // allein: beim Wegwischen pausieren
  ZEICH.init(el("cv"));
  zeige("menu");
}

// ---- Hauptschleife ----------------------------------------------------------------------------------
function aktualisieren(dt) {
  var s = S.s;
  if (!s) return;
  if (S.phase === "zahl") {
    S.zahl -= dt;
    var ganz = Math.ceil(S.zahl);
    if (ganz < S.zahlLetzte && ganz >= 1) { SOUND.ereignis({ art: "zahl", letzte: ganz === 1 }); S.zahlLetzte = ganz; }
    if (S.zahl <= 0) { S.phase = "lauf"; INPUT.start(s); FX.ereignis({ art: "los" }, s); SOUND.ereignis({ art: "los" }); }
  } else if (S.phase === "lauf") {
    INPUT.schritt(dt, s); tSchritt(s, dt);
    if (S.huhn) huhnSchritt(dt, s);
    if (s.fremd) tFremdSchritt(s, dt);                                    // Stein des Freundes in deinem Feld
    if (s.draussen) { S.draussenT += dt; if (S.draussenT > 30) tDraussenFertig(s); }   // Sicherheit: kommt keine Rueckmeldung, geht es nach 30 s weiter
    if (s.tor) tTorSchritt(s, dt);
    ereignisseAbarbeiten();
    if (S.modus === "duell") {
      S.sendT += dt;
      if (S.sendT >= SENDE_TAKT) { S.sendT = 0; VERB.senden({ t: "b", a: tAbbild(s), e: tEierAnzahl(s), o: tObenBelegt(s) ? 1 : 0, f: s.fremd ? [s.fremd.typ, s.fremd.rot, s.fremd.x, s.fremd.y] : 0 }); }
    }
    if (s.tot) {
      S.totZeit = performance.now();
      if (S.modus === "duell") { VERB.senden({ t: "b", a: tAbbild(s), e: 0 }); VERB.senden({ t: "d" }); }
      runde_ende("verloren");
    }
  } else if (S.phase === "ende" && S.ende) {
    ereignisseAbarbeiten();
    S.ende.t += dt;
    if (!S.ende.gezeigt && S.ende.t >= S.ende.verzoegerung) { S.ende.gezeigt = true; endeZeigen(); }
  }
}
function bildDaten() { return { countdown: S.phase === "zahl" ? S.zahl : 0, pause: S.phase === "pause", start: S.hintStart, huhn: S.huhn }; }
var letzteZeit = 0, letztesBild = 0, BILD_MIN_MS = 15;      // hoechstens ~60 Bilder/s zeichnen, auch auf 144-Hz-Monitoren
function schleife(t) {
  var dt = Math.min(0.05, (t - letzteZeit) / 1000 || 0.016); letzteZeit = t;
  if (!S.eingefroren) aktualisieren(dt);
  if (t - letztesBild < BILD_MIN_MS) { requestAnimationFrame(schleife); return; }
  var bdt = Math.min(0.05, (t - letztesBild) / 1000); letztesBild = t; dt = bdt;
  S.fpsMittel = (S.fpsMittel || 16) * 0.95 + bdt * 1000 * 0.05;                    // F: Bildrate anzeigen (Taste oder Menue-Taste)
  if (S.fpsAn && (++S.fpsZ || 0) % 20 === 0) el("fps").textContent = Math.round(1000 / S.fpsMittel) + " Bilder/s  ·  " + ZEICH.cv.width + "×" + ZEICH.cv.height + " px";
  if (S.s && S.phase !== "aus") ZEICH.frame(dt, S.s, S.g, bildDaten());
  else ZEICH.frame(dt, null, null, null);
  requestAnimationFrame(schleife);
}
// ---- Beitritt ueber Link (QR mit der normalen Handy-Kamera gescannt) -------------------------------------
var KANAL = (typeof BroadcastChannel !== "undefined") ? new BroadcastChannel("sammlung-verbindung") : null;
if (KANAL) KANAL.onmessage = function (ev) {         // offenes Spiel im Gastgeber-Handy bekommt den Antwortcode aus einem anderen Tab
  var m = ev.data || {};
  if (m.t !== "antwort" || VERB.rolle !== "host" || !VERB.pc || VERB.offen) return;
  VERB.hostAntwort(m.code).then(function () {
    el("zeigStatus").textContent = "Verbinde …"; KANAL.postMessage({ t: "ack" });
  }).catch(function (e) { el("zeigStatus").textContent = e.message || String(e); KANAL.postMessage({ t: "fehler", text: e.message || String(e) }); });
};
async function linkBeitritt(code) {
  var o;
  try { o = JSON.parse(await VERB.dekodieren(code)); } catch (e) { return; }
  if (o.t === "o") {                                  // Code des Gastgebers (ohne Internet): direkt beitreten
    S.ohneKamera = true; gastBeitreten(); S.ohneKamera = false; el("einText").value = code; einUebernehmen();
  } else if (o.t === "a") {                           // Antwortcode: an das offene Spiel im anderen Tab geben
    zeige("einlesen"); el("einTitel").textContent = "Antwortcode"; el("einHinweis").textContent = "";
    el("videoBox").classList.add("weg"); el("bKamera").classList.add("weg"); el("einText").value = ""; el("bUebernehmen").classList.add("weg");
    el("einStatus").textContent = "Wird an dein Spiel übergeben …";
    var fertig = false;
    if (KANAL) {
      KANAL.addEventListener("message", function (ev) {
        var m = ev.data || {};
        if (m.t === "ack") { fertig = true; el("einStatus").textContent = "Übergeben. Wechsle zurück zu deinem Spiel (dieses Fenster kannst du schließen)."; }
        else if (m.t === "fehler") { fertig = true; el("einStatus").textContent = m.text; }
      });
      KANAL.postMessage({ t: "antwort", code: code });
    }
    setTimeout(function () { if (!fertig) el("einStatus").textContent = "Dein Spiel hat den Code nicht angenommen. Wechsle zu deinem Spiel (Spiel eröffnet?) und scanne den Code dort mit „Weiter“, oder füge ihn ein:"; el("einText").value = code; el("bUebernehmen").classList.add("weg"); }, 2500);
  }
}
function startAusLink() {                            // #tetris, #t=Nummer (mit Internet) oder #c=Code (ohne Internet)
  var h = location.hash, nummer = VERB.nummerAus(h), code = VERB.codeAusLink(h);
  if (!nummer && !code && h !== "#tetris") return;
  try { history.replaceState(null, "", location.pathname + location.search); history.pushState({ tetris: 1 }, "", "#tetris"); } catch (e) {}
  zeige("tmenu");
  if (nummer) mitspielenZeigen(nummer);
  else if (code) linkBeitritt(code);
}
window.addEventListener("load", function () {
  einrichten(); requestAnimationFrame(schleife);
  startAusLink();
  if ("serviceWorker" in navigator && /^https?:$/.test(location.protocol) && !S.test) navigator.serviceWorker.register("sw.js").catch(function () {});   // offline nach dem ersten Besuch
});
window.addEventListener("hashchange", function () {    // Link mit Nummer oder Code, waehrend die Seite schon offen ist
  if (!VERB.nummerAus(location.hash) && !VERB.codeAusLink(location.hash)) return;
  if (S.phase === "lauf" || S.phase === "zahl") return;                          // laufende Runde nicht unterbrechen
  rundeVerlassen(); startAusLink();
});
window.addEventListener("pagehide", function () { if (VERB.offen) VERB.senden({ t: "x" }); });

// Schnittstelle fuer Tests
window.SPIELE = {
  get S() { return S; }, step: function (dt, n) { for (var i = 0; i < (n || 1); i++) { aktualisieren(dt); if (S.s) ZEICH.frame(dt, S.s, S.g, bildDaten()); } },
  set eingefroren(v) { S.eingefroren = !!v; }, get eingefroren() { return S.eingefroren; },
  neueRunde: neueRunde, hostEroeffnen: hostEroeffnen, startDuell: startDuell, insMenue: insMenue, einladen: einladen, mitspielenZeigen: mitspielenZeigen, grussSchicken: grussSchicken
};
