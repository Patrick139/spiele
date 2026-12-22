// zustand.js — der Spielstand: anlegen, streng prüfen und ergänzen (kaputte, fremde, ältere Fassungen), speichern und laden.
// Setzt kern.js voraus; die Anfangslage steht, wenn vorhanden, in ANFANG (js/daten). Läuft ohne Seite: der Speicher ({ getItem, setItem, removeItem },
// im Browser localStorage) wird hineingereicht. Nichts hier wirft eine Ausnahme: Unbrauchbares ergibt null, misslungenes Speichern false.
// Schnittstelle: STAND.neu({name, gestalt}) · STAND.lies(text) · STAND.text(stand) · STAND.plaetze(speicher) · STAND.sichere/hole/loesche(speicher, platz)
// · STAND.V (Fassung) und STAND.HEBER = { 1: s => … } heben ältere Stände Fassung für Fassung an.
"use strict";
var STAND = (function () {
  const S = { V: 1, PLAETZE: [1, 2, 3, "auto"], SCHLUESSEL: "schuldwasser_stand_", EINST: "schuldwasser_einst" };
  // Wer die Form des Standes ändert, erhöht V und trägt hier ein, wie aus Fassung n die Fassung n + 1 wird: HEBER[1] = s => { s.neuesFeld = …; }
  S.HEBER = {};
  S.ABSCHNITTE = ["", "Neun", "Drüben", "Was jeder schuldet", "Niedrigwasser", "Der Morgen"];

  // ---- Anlegen -------------------------------------------------------------------------------------------------------------------------------
  function leer() {
    return {
      v: S.V, name: "Durchgang", gestalt: "a", phase: 1, tag: 1, uhr: 7.5, gespielt: 0, f: {}, ruf: { wort: 0, ruecken: 0 }, geld: 0, lp: 0,
      leben: 100, lebenMax: 100, ausdauerMax: 100, dinge: {}, an: { waffe: null, kleid: null, schuhe: null, licht: null }, kann: {},
      schuld: {}, versprechen: {}, aufgaben: {}, tagebuch: [], regeln: [], gesagt: {}, fort: {}, besiegt: {}, genommen: {}, tot: {},
      wasser: "normal", ort: { karte: "aussen", x: 78, z: 65, blick: -Math.PI / 2 }
    };
  }
  const kopie = o => JSON.parse(JSON.stringify(o));
  S.kopie = kopie;
  S.neu = function (o) {
    o = o || {}; const s = leer(), A = typeof ANFANG !== "undefined" && ANFANG ? kopie(ANFANG) : {};
    for (const k in A) { if (A[k] && typeof A[k] === "object" && !Array.isArray(A[k]) && s[k] && typeof s[k] === "object") Object.assign(s[k], A[k]); else s[k] = A[k]; }
    s.v = S.V; if (o.name) s.name = o.name; if (o.gestalt) s.gestalt = o.gestalt;
    return pruefe(s) || leer();
  };

  // ---- Prüfen und ergänzen: lässt nur durch, was die Regeln vertragen; Unbekanntes (Dinge, Namen in f, fremde Felder) bleibt erhalten ----------
  const KENNUNG = /^[a-z0-9_.]{1,60}$/;
  const zahl = (v, a, b, sonst) => typeof v === "number" && isFinite(v) ? Math.min(b, Math.max(a, v)) : sonst;
  const ganz = (v, a, b, sonst) => Math.round(zahl(v, a, b, sonst));
  const ding = v => v && typeof v === "object" && !Array.isArray(v) ? v : {};
  function liste(v, pruef, hoechstens) {                                          // Kennung → Wert; pruef gibt den bereinigten Wert oder undefined
    const aus = {}; let n = 0;
    for (const k in ding(v)) { if (!KENNUNG.test(k) && !/^[a-z0-9_.]{1,40}>[a-z0-9_.]{1,40}$/.test(k)) continue; const w = pruef(v[k], k); if (w !== undefined && n++ < (hoechstens || 2000)) aus[k] = w; }
    return aus;
  }
  const eins = v => v ? 1 : undefined;
  function pruefe(s) {
    if (!s || typeof s !== "object" || Array.isArray(s)) return null;
    if (typeof s.v !== "number" || s.v !== Math.floor(s.v) || s.v < 1 || s.v > S.V) return null;          // fremd oder aus einer neueren Fassung
    while (s.v < S.V) { const h = S.HEBER[s.v]; if (typeof h !== "function") return null; const r = h(s); if (r && typeof r === "object") s = r; s.v = (s.v | 0) + 1; }
    const L = leer();
    s.name = typeof s.name === "string" && s.name.trim() ? s.name.replace(/[\u0000-\u001f<>{}]/g, "").trim().slice(0, 16) || L.name : L.name;
    s.gestalt = s.gestalt === "b" ? "b" : "a";
    s.phase = ganz(s.phase, 1, 5, 1); s.tag = ganz(s.tag, 1, 999, 1); s.uhr = zahl(s.uhr, 0, 23.999, 7.5); s.gespielt = zahl(s.gespielt, 0, 3.6e7, 0);
    s.f = liste(s.f, v => typeof v === "number" && isFinite(v) && v !== 0 ? v : (typeof v === "string" && v && v.length <= 40 ? v : (v === true ? 1 : undefined)));
    const ruf = ding(s.ruf); s.ruf = Object.assign({}, ruf, { wort: ganz(ruf.wort, -9, 9, 0), ruecken: ganz(ruf.ruecken, -9, 9, 0) });
    s.geld = ganz(s.geld, 0, 9999, 0); s.lp = ganz(s.lp, 0, 99, 0);
    s.lebenMax = ganz(s.lebenMax, 1, 999, 100); s.leben = zahl(s.leben, 1, s.lebenMax, s.lebenMax); s.ausdauerMax = ganz(s.ausdauerMax, 1, 999, 100);
    s.dinge = liste(s.dinge, v => { const n = ganz(v, 0, 999, 0); return n > 0 ? n : undefined; });
    const an = ding(s.an); s.an = {}; for (const p in L.an) s.an[p] = typeof an[p] === "string" && s.dinge[an[p]] ? an[p] : null;
    s.kann = liste(s.kann, eins);
    s.schuld = liste(s.schuld, (v, k) => { const n = ganz(v, 0, 9999, 0), t = k.split(">"); return n > 0 && t.length === 2 && t[0] !== t[1] ? n : undefined; });
    s.versprechen = liste(s.versprechen, v => {
      if (!v || typeof v !== "object" || typeof v.an !== "string" || !KENNUNG.test(v.an)) return undefined;
      const e = { an: v.an, tag: ganz(v.tag, 1, 999, 1) }; if (typeof v.von === "string" && KENNUNG.test(v.von) && v.von !== "du") e.von = v.von;
      if (v.gebrochen) e.gebrochen = 1; if (["erfuellt", "erlassen", "tot"].includes(v.aus)) e.aus = v.aus; return e;
    });
    s.aufgaben = liste(s.aufgaben, v => { const n = ganz(v, 0, 3, 0); return n || undefined; });
    const gesehen = {};
    s.tagebuch = (Array.isArray(s.tagebuch) ? s.tagebuch : []).filter(e => e && typeof e.id === "string" && KENNUNG.test(e.id) && !gesehen[e.id] && (gesehen[e.id] = 1)).slice(0, 600)
      .map(e => ({ id: e.id, tag: ganz(e.tag, 1, 999, 1), uhr: zahl(e.uhr, 0, 24, 0) }));
    s.regeln = [...new Set((Array.isArray(s.regeln) ? s.regeln : []).filter(n => typeof n === "number" && n === Math.floor(n) && n >= 1 && n <= 99))].sort((a, b) => a - b);
    for (const k of ["gesagt", "fort", "besiegt", "genommen", "tot"]) s[k] = liste(s[k], eins, 20000);
    s.wasser = s.wasser === "hoch" || s.wasser === "tief" ? s.wasser : "normal";
    const o = ding(s.ort);
    s.ort = typeof o.karte === "string" && /^[a-z0-9_]{1,30}$/.test(o.karte) && isFinite(o.x) && isFinite(o.z) && typeof o.x === "number" && typeof o.z === "number"
      ? Object.assign({}, o, { karte: o.karte, x: zahl(o.x, -50, 400, 78), z: zahl(o.z, -50, 400, 101), blick: zahl(o.blick, -100, 100, 0) }) : L.ort;
    if (s.datum !== undefined && !(typeof s.datum === "number" && isFinite(s.datum))) delete s.datum;
    for (const k in L) if (s[k] === undefined) s[k] = L[k];
    return s;
  }
  S.pruefe = s => { try { return pruefe(kopie(s)); } catch (e) { return null; } };
  S.lies = function (text) {
    try { if (typeof text !== "string" || text.length < 2 || text.length > 600000) return null; return pruefe(JSON.parse(text)); } catch (e) { return null; }
  };
  S.text = function (stand) { try { return JSON.stringify(stand); } catch (e) { return ""; } };

  // ---- Speichern und Laden: drei Plätze und die Automatik -------------------------------------------------------------------------------------
  const schluessel = platz => S.PLAETZE.map(String).includes(String(platz)) ? S.SCHLUESSEL + platz : null;
  S.sichere = function (speicher, platz, stand) {
    try {
      const k = schluessel(platz); if (!k || !speicher || !stand) return false;
      const s = kopie(stand); s.datum = Date.now(); const t = JSON.stringify(s);
      if (!S.lies(t)) return false;                                               // nichts ablegen, was sich nicht wieder lesen ließe
      speicher.setItem(k, t); if (speicher.getItem(k) !== t) return false;
      SW.sende("gespeichert", { platz }); return true;
    } catch (e) { return false; }
  };
  S.hole = function (speicher, platz) { try { const k = schluessel(platz); return k && speicher ? S.lies(speicher.getItem(k)) : null; } catch (e) { return null; } };
  S.loesche = function (speicher, platz) { try { const k = schluessel(platz); if (!k || !speicher) return false; speicher.removeItem(k); return true; } catch (e) { return false; } };
  const zwei = n => (n < 10 ? "0" : "") + n;
  S.uhrText = uhr => { const m = Math.round(uhr * 60) % 1440; return Math.floor(m / 60) + ":" + zwei(m % 60); };
  S.dauerText = sek => { const m = Math.floor(sek / 60); return Math.floor(m / 60) + ":" + zwei(m % 60); };
  S.ortName = function (stand) {
    try {
      const o = stand.ort, O = typeof ORTE !== "undefined" ? ORTE : null; if (!O) return o.karte === "aussen" ? "Zehrstade" : o.karte;
      if (o.karte !== "aussen") return O.RAEUME && O.RAEUME[o.karte] && O.RAEUME[o.karte].name || o.karte;
      const g = O.gegend && O.gegend(o.x, o.z); return g ? g.name : "An der Zehre";
    } catch (e) { return ""; }
  };
  S.kurz = function (stand, platz) {
    const d = stand.datum ? new Date(stand.datum) : null;
    return { platz, leer: false, name: stand.name, tag: stand.tag, uhr: stand.uhr, zeit: S.uhrText(stand.uhr), phase: stand.phase, abschnitt: S.ABSCHNITTE[stand.phase] || "", ort: S.ortName(stand),
      gespielt: stand.gespielt, spielzeit: S.dauerText(stand.gespielt), datum: stand.datum || 0, datumText: d ? zwei(d.getDate()) + "." + zwei(d.getMonth() + 1) + "." + d.getFullYear() + ", " + zwei(d.getHours()) + ":" + zwei(d.getMinutes()) : "" };
  };
  S.plaetze = function (speicher) { return S.PLAETZE.map(p => { const s = S.hole(speicher, p); return s ? S.kurz(s, p) : { platz: p, leer: true }; }); };
  return S;
})();
