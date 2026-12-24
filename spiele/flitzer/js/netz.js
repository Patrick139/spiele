// netz.js — jeder am eigenen Handy: bis zu fünf Handys im selben WLAN fahren dasselbe Rennen.
// Der Gastgeber ist mit jedem Gast direkt verbunden (WebRTC) und reicht weiter, was die anderen wissen müssen. Zum Verbinden dient dieselbe
// vierstellige Nummer wie bei Tetris; die Vermittlung (VERB.vermitteln in ../../js/verbindung.js) kann mehrere Gäste nacheinander aufnehmen.
// Je Gast zwei Kanäle: „g“ sicher und der Reihe nach (Raum, Start, Ereignisse), „p“ schnell und ohne Wiederholung (Positionen, 25-mal je Sekunde).
//
// Nachrichten (t): hallo { n, f, v }          Gast an Gastgeber: Name, Fahrzeug, Fassung
//                  raum { sp, strecke, … }    Gastgeber an alle: wer da ist und was gefahren wird
//                  start { … }, bereit, los   Rennen aufbauen; jeder meldet, wenn sein Zimmer steht; dann starten alle gleichzeitig
//                  p { z, a }                 Positionen: Rennzeit und je Auto eine Zahlenreihe (packe / entpacke)
//                  e { … }                    Ereignis aus physik.js (R.melde): Kiste genommen, Extra benutzt, Murmel getroffen, im Ziel
//                  ende { rang }, weg { nr }  Ergebnis des Gastgebers; ein Gast ist ausgefallen, der Computer übernimmt
//                  da, ade                    Lebenszeichen jede Sekunde (wer STILL lang schweigt, gilt als weg); jemand geht von sich aus
// Neue Nachrichtenarten nur dazunehmen und FASSUNG erhöhen, wenn alte Fassungen nicht mehr mitspielen können.
var NETZ = (function () {
"use strict";
var FASSUNG = 2, STILL = 8000, MAX = 5;                                                        // MAX = Autos im Rennen, also höchstens fünf Handys
var N = { rolle: null, nummer: null, v: null, gaeste: {}, reihe: [], pc: null, g: null, p: null, offen: false, aufNachricht: null, aufStatus: null, wieder: null, gehoert: 0, puls: null };

function kanal(dc, id) {
  dc.onmessage = function (ev) {
    var o, g = N.gaeste[id]; try { o = JSON.parse(ev.data); } catch (e) { return; } if (!o) return; if (g) g.gehoert = Date.now(); else N.gehoert = Date.now();
    if (o.t === "ade") { if (g) gastWeg(id); else hostWeg(); } else if (o.t !== "da" && N.aufNachricht) N.aufNachricht(o, id);
  };
}
// Der Browser meldet eine abgerissene Verbindung oft erst nach einer halben Minute. Deshalb schickt jeder jede Sekunde ein Lebenszeichen.
function pulsAn() {
  clearInterval(N.puls); N.puls = setInterval(function () {
    var t = Date.now(); if (t - N.schlag > 4000) { N.gehoert = t; N.reihe.forEach(function (id) { N.gaeste[id].gehoert = t; }); } N.schlag = t;                 // das eigene Handy war eingefroren: neu zählen
    if (N.rolle === "gast") { schick(N.g, { t: "da" }); if (N.offen && t - N.gehoert > STILL) hostWeg(); }
    else { sende({ t: "da" }); N.reihe.slice().forEach(function (id) { if (t - N.gaeste[id].gehoert > STILL) gastWeg(id); }); }
  }, 1000); N.schlag = Date.now();
}
function hostWeg() { if (N.offen) { N.offen = false; melde("host weg"); } }
function schick(dc, o) { if (dc && dc.readyState === "open") { try { dc.send(typeof o === "string" ? o : JSON.stringify(o)); return true; } catch (e) {} } return false; }

// ---------- Gastgeber ----------
function gastNeu(id) {
  var pc = new RTCPeerConnection({ iceServers: [] }), g = { id: id, pc: pc, g: null, p: null, da: false, sdp: null, letzt: 0, angenommen: false, seit: Date.now(), gehoert: 0 };
  N.gaeste[id] = g; g.g = pc.createDataChannel("g", { ordered: true }); g.p = pc.createDataChannel("p", { ordered: false, maxRetransmits: 0 }); kanal(g.g, id); kanal(g.p, id);
  g.g.onopen = function () { g.da = true; g.gehoert = Date.now(); if (N.reihe.indexOf(id) < 0) N.reihe.push(id); pulsAn(); melde("gast", id); };
  g.g.onclose = function () { gastWeg(id); };
  pc.onconnectionstatechange = function () { if (pc.connectionState === "failed" || pc.connectionState === "closed") gastWeg(id); };
  pc.createOffer().then(function (o) { return pc.setLocalDescription(o); }).then(function () { return VERB.warteAufIce(pc); }).then(function () { g.sdp = pc.localDescription.sdp; angebot(g); }).catch(function () { gastWeg(id); });
  return g;
}
function angebot(g) { if (g.sdp && N.v && Date.now() - g.letzt > 700) { g.letzt = Date.now(); N.v.senden({ a: "angebot", an: g.id, sdp: g.sdp }); } }
function gastWeg(id) {
  var g = N.gaeste[id]; if (!g) return; delete N.gaeste[id]; N.reihe = N.reihe.filter(function (x) { return x !== id; });
  try { g.pc.onconnectionstatechange = null; g.g.onclose = null; g.pc.close(); } catch (e) {} if (g.da) melde("weg", id);
}
function melde(art, x) { if (N.aufStatus) N.aufStatus(art, x); }
// Raum unter einer Nummer öffnen; aufStatus("bereit" | "fehler" | "gast" | "weg", Kennung)
function eroeffnen(nummer) {
  N.rolle = "host"; N.nummer = nummer; VERB.SPIEL = "flitzer";
  return VERB.vermitteln(nummer, function (m, von) {
    if (N.rolle !== "host" || !N.v) return; var g = N.gaeste[von];
    if (m.a === "hallo") {
      if (!g) { aufraeumen(); if (Object.keys(N.gaeste).length >= MAX - 1) { N.v.senden({ a: "voll", an: von }); return; } g = gastNeu(von); } else angebot(g);
    } else if (m.a === "antwort" && m.an === N.v.id && g && !g.angenommen) { g.angenommen = true; g.pc.setRemoteDescription({ type: "answer", sdp: String(m.sdp) }).catch(function () { g.angenommen = false; }); }
  }, function (st) { if (N.rolle === "host") melde(st); }).then(function (v) { if (N.rolle !== "host") { v.schliessen(); return; } N.v = v; });
}
function aufraeumen() { Object.keys(N.gaeste).forEach(function (id) { var g = N.gaeste[id]; if (!g.da && Date.now() - g.seit > 25000) gastWeg(id); }); }     // angefangene Verbindungen, aus denen nichts wurde
function vermittlungZu() { if (N.v) { N.v.schliessen(); N.v = null; } clearInterval(N.wieder); }

// ---------- Gast ----------
// Versprechen geht auf, sobald beide Kanäle offen sind; sonst Fehler mit Text
function beitreten(nummer, aufText) {
  schliessen(); N.rolle = "gast"; N.nummer = nummer; VERB.SPIEL = "flitzer";
  var pc = N.pc = new RTCPeerConnection({ iceServers: [] });
  return new Promise(function (ok, nein) {
    var host = null, antwort = null, mal = 0, fertig = false;
    var aus = function (text) { if (fertig) return; fertig = true; clearInterval(N.wieder); schliessen(); nein(new Error(text)); };
    var auf = function () { if (fertig || !N.g || !N.p || N.g.readyState !== "open" || N.p.readyState !== "open") return; fertig = true; clearInterval(N.wieder); vermittlungZu(); N.offen = true; N.gehoert = Date.now(); pulsAn(); ok(); };
    pc.ondatachannel = function (ev) { var dc = ev.channel; if (dc.label === "p") N.p = dc; else N.g = dc; kanal(dc, "host"); dc.onopen = auf; if (dc.label === "g") dc.onclose = hostWeg; auf(); };
    pc.onconnectionstatechange = function () { if (pc !== N.pc) return; if (pc.connectionState === "failed") { if (N.offen) hostWeg(); else aus("Die Handys finden sich nicht. Sind alle im selben WLAN?"); } };
    VERB.vermitteln(nummer, function (m, von) {
      if (pc !== N.pc || !N.v || m.an !== N.v.id) return;
      if (m.a === "voll") { aus("Das Rennen ist schon voll (höchstens " + MAX + " Handys)."); return; }
      if (m.a !== "angebot" || host) return; host = von; if (aufText) aufText("Gefunden. Verbinde …");
      pc.setRemoteDescription({ type: "offer", sdp: String(m.sdp) }).then(function () { return pc.createAnswer(); }).then(function (a) { return pc.setLocalDescription(a); }).then(function () { return VERB.warteAufIce(pc); })
        .then(function () { antwort = pc.localDescription.sdp; takt(); }).catch(function (e) { aus("Verbinden ging nicht: " + (e && e.message || e)); });
    }, function (st) { if (st === "fehler") aus("Die Vermittlung ist nicht erreichbar. Für mehrere Handys braucht es beim Verbinden Internet."); }).then(function (v) { if (fertig || pc !== N.pc) { v.schliessen(); return; } N.v = v; v.aufBereit = takt; }).catch(function (e) { aus("Vermittlung ging nicht: " + (e && e.message || e)); });
    var takt = function () {
      if (fertig || !N.v || !N.v.bereit()) return; mal++;
      if (!host) { if (mal > 16) { aus("Kein Rennen mit der Nummer " + nummer + " gefunden. Stimmt die Nummer? Ist der Raum am anderen Handy noch offen?"); return; } N.v.senden({ a: "hallo" }); }
      else if (antwort) { if (mal > 50) { aus("Die Handys finden sich nicht. Sind alle im selben WLAN?"); return; } N.v.senden({ a: "antwort", an: host, sdp: antwort }); }
    };
    N.wieder = setInterval(takt, 1200);
  });
}

// ---------- Senden ----------
function sende(o, ausser) { if (N.rolle === "gast") return schick(N.g, o); var s = JSON.stringify(o); N.reihe.forEach(function (id) { if (id !== ausser) schick(N.gaeste[id].g, s); }); return true; }
function sendeAn(id, o) { var g = N.gaeste[id]; return !!g && schick(g.g, o); }
function schnell(o) { if (N.rolle === "gast") return schick(N.p, o); var s = JSON.stringify(o); N.reihe.forEach(function (id) { schick(N.gaeste[id].p, s); }); return true; }
// Alles beenden. Wer noch verbunden ist, bekommt ein „ade“; die Verbindungen gehen einen Augenblick später zu, sonst käme es nicht mehr an.
function schliessen() {
  vermittlungZu(); clearInterval(N.puls); var alle = []; if (N.rolle === "gast") { if (N.offen) schick(N.g, { t: "ade" }); } else sende({ t: "ade" });
  Object.keys(N.gaeste).forEach(function (id) { var g = N.gaeste[id]; g.pc.onconnectionstatechange = null; g.g.onclose = g.g.onmessage = g.p.onmessage = null; alle.push(g.pc); }); if (N.pc) { N.pc.onconnectionstatechange = null; if (N.g) N.g.onclose = N.g.onmessage = null; if (N.p) N.p.onmessage = null; alle.push(N.pc); }
  N.gaeste = {}; N.reihe = []; N.pc = N.g = N.p = null; N.offen = false; N.rolle = null; setTimeout(function () { alle.forEach(function (pc) { try { pc.close(); } catch (e) {} }); }, 250);
}

// ---------- Positionen ----------
var MARKEN = ["turbo", "kleb", "klein", "schild", "schleuder", "schutz"];
function packe(a) { var f = 0; MARKEN.forEach(function (k, i) { if (a[k] > 0) f |= 1 << i; }); if (a.fall > 0) f |= 64; if (a.fertig) f |= 128; return [a.nr, Math.round(a.x * 10) / 10, Math.round(a.y * 10) / 10, Math.round(a.w * 1000) / 1000, Math.round(a.vx), Math.round(a.vy), Math.round(a.z), Math.round(a.weg * 10) / 10, f, Math.round(a.lenk * 10) / 10, Math.round(a.quer || 0)]; }
function entpacke(R, z) {
  var a = R.autos[z[0]]; if (!a || a.eigen) return; var erst = !a.netz; a.netz = { x: z[1], y: z[2], w: z[3], vx: z[4], vy: z[5], z: z[6], weg: z[7], alter: 0 }; a.lenk = z[9]; a.quer = z[10];
  MARKEN.forEach(function (k, i) { if (z[8] & (1 << i)) a[k] = Math.max(a[k], 0.25); else if (a[k] > 0.25 || k === "schleuder" || k === "schild") a[k] = Math.min(a[k], 0.02); });
  if (z[8] & 64) { if (!a.fallGemerkt) { a.fall = 0.95; a.fallGemerkt = true; } } else { a.fall = 0; a.fallGemerkt = false; }
  if (erst) { a.x = z[1]; a.y = z[2]; a.w = z[3]; }
}
// Ereignis von einem anderen Handy auf das eigene Rennen anwenden
function anwenden(R, m) {
  var a = R.autos[m.nr];
  if (m.e === "kiste") { if (R.kisten[m.k]) RENNEN.kisteWeg(R, m.k, m.nr); }
  else if (m.e === "extra") { if (a) RENNEN.wirke(R, m); }
  else if (m.e === "murmelWeg") { var u = R.murmeln.filter(function (x) { return x.id === m.id; })[0]; if (u) R.ev.push({ a: "murmelTrifft", nr: u.ziel, von: u.von, x: u.x, y: u.y }); RENNEN.weg(R.murmeln, m.id); }
  else if (m.e === "gummiWeg") RENNEN.weg(R.gummis, m.id);
  else if (m.e === "ziel") { if (a && !a.fertig) { a.runde = R.runden; RENNEN.imZiel(R, a, m.zeit); } }
}
N.FASSUNG = FASSUNG; N.MAX = MAX; N.eroeffnen = eroeffnen; N.beitreten = beitreten; N.vermittlungZu = vermittlungZu; N.sende = sende; N.sendeAn = sendeAn; N.schnell = schnell; N.schliessen = schliessen; N.packe = packe; N.entpacke = entpacke; N.anwenden = anwenden; N.gastWeg = gastWeg;
return N;
})();
