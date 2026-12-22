// bedingung.js — die kleine Sprache für Bedingungen („phase=3 & !tat.verraten & hat(kerbholz)“) und Wirkungen („+kennt.gesa; schuld(du,gesa,2)“).
// Setzt nur kern.js (SW) voraus und läuft ohne Seite. Jeder Text wird einmal zerlegt und dann zwischengespeichert.
// Schnittstelle: BED.pruefe(text, stand) → wahr/falsch · BED.wirke(text, stand) · BED.namen(text, "bedingung"|"wirkung") → was der Text liest/schreibt/nennt
// · BED.frage(name, fn, arten) / BED.tat(name, fn, arten) melden eigene Fragen und Wirkungen an · BED.vergeh(stand, stunden) lässt die Uhr laufen.
// Wirkungen ändern nur den Stand und senden Nachrichten; was die laufende Welt angeht (szene, kampf, handel …), ist nur eine Nachricht.
"use strict";
var BED = (function () {
  const B = {};

  // ---- Hilfen am Stand ----------------------------------------------------------------------------------------------------------------------
  const zwischen = (u, a, b) => a <= b ? u >= a && u < b : u >= a || u < b;       // Uhrzeit zwischen a und b, auch über Mitternacht
  B.zwischen = zwischen;
  B.seite = s => s.ort && s.ort.karte === "aussen" && s.ort.z < 60 ? "nord" : "sued";   // regeln.js ersetzt das (kennt auch die Räume)
  B.nach = null;                                                                 // regeln.js hängt hier die Regeln ein, die von selbst greifen
  const offen = (s, id) => { const v = s.versprechen[id]; return v && !v.aus ? v : null; };
  B.schuld = (s, a, b) => s.schuld[a + ">" + b] || 0;
  B.glaeubiger = (s, a) => Object.keys(s.schuld).filter(k => k.startsWith(a + ">") && s.schuld[k] > 0).map(k => k.slice(a.length + 1));
  B.gebunden = (s, a) => Object.keys(s.versprechen).filter(id => offen(s, id) && (s.versprechen[id].von || "du") === a);

  // Feste Namen: lesen
  const FEST = {
    phase: s => s.phase, tag: s => s.tag, uhr: s => s.uhr, nacht: s => zwischen(s.uhr, 21, 5) ? 1 : 0, dunkel: s => zwischen(s.uhr, 20, 6) ? 1 : 0,
    geld: s => s.geld, lp: s => s.lp, leben: s => s.leben, "ruf.wort": s => s.ruf.wort, "ruf.ruecken": s => s.ruf.ruecken,
    wasser: s => s.wasser, karte: s => s.ort.karte, drueben: s => B.seite(s) === "nord" ? 1 : 0
  };
  // Feste Namen: schreiben (alles andere landet in stand.f)
  const WASSER = { hoch: 1, normal: 1, tief: 1 };
  const SETZE = {
    phase: (s, v) => { s.phase = SW.klemme(Math.round(+v) || 1, 1, 5); },
    geld: (s, v) => { const alt = s.geld; s.geld = Math.max(0, Math.round(+v) || 0); if (s.geld !== alt) SW.sende("geld", { n: s.geld - alt }); },
    lp: (s, v) => { const alt = s.lp; s.lp = Math.max(0, Math.round(+v) || 0); if (s.lp !== alt) SW.sende("lernpunkt", { n: s.lp - alt }); },
    leben: (s, v) => { s.leben = SW.klemme(+v || 0, 1, s.lebenMax); },
    "ruf.wort": (s, v) => { const alt = s.ruf.wort; s.ruf.wort = SW.klemme(Math.round(+v) || 0, -9, 9); if (s.ruf.wort !== alt) SW.sende("ruf", { gruppe: "wort", n: s.ruf.wort - alt }); },
    "ruf.ruecken": (s, v) => { const alt = s.ruf.ruecken; s.ruf.ruecken = SW.klemme(Math.round(+v) || 0, -9, 9); if (s.ruf.ruecken !== alt) SW.sende("ruf", { gruppe: "ruecken", n: s.ruf.ruecken - alt }); },
    wasser: (s, v) => { if (WASSER[v] && s.wasser !== v) { s.wasser = v; SW.sende("wasserstand", { art: v }); } }
  };
  B.FEST = Object.keys(FEST);
  B.lies = (s, name) => FEST[name] ? FEST[name](s) : (s.f[name] || 0);
  B.setze = function (s, name, v) {
    if (SETZE[name]) return SETZE[name](s, v);
    if (v === 0 || v === "" || v == null) delete s.f[name]; else s.f[name] = v;
  };

  // Die Uhr läuft: Stunde für Stunde, damit Regeln, die an der Uhrzeit hängen, in der richtigen Stunde greifen
  B.vergeh = function (s, stunden) {
    let rest = SW.klemme(+stunden || 0, 0, 240);
    while (rest > 1e-9) {
      const bisVoll = Math.floor(s.uhr + 1e-9) + 1 - s.uhr, d = Math.min(rest, bisVoll); s.uhr += d; rest -= d;
      if (d >= bisVoll - 1e-9) {
        s.uhr = Math.round(s.uhr); if (s.uhr >= 24) { s.uhr = 0; s.tag++; }
        SW.sende("stunde", { uhr: s.uhr, tag: s.tag }); if (B.nach) B.nach(s);
      }
    }
  };
  B.stundenBis = (s, uhr) => { const d = ((+uhr - s.uhr) % 24 + 24) % 24; return d < 1e-6 ? 0 : d; };

  // ---- Fragen: name(…) in Bedingungen. arten sagt den Prüfungen, was die Angaben sind ----------------------------------------------------------
  const FRAGEN = {}, TATEN = {};
  B.frage = function (name, fn, arten) { FRAGEN[name] = { fn, arten: arten || [] }; ablage.clear(); };
  B.tat = function (name, fn, arten, welt) { TATEN[name] = { fn, arten: arten || [], welt: !!welt }; ablage.clear(); };
  const ablage = new Map();

  B.frage("hat", (s, d, n) => (s.dinge[d] || 0) >= (n === undefined ? 1 : n) ? 1 : 0, ["ding", "zahl?"]);
  B.frage("traegt", (s, d) => Object.keys(s.an).some(p => s.an[p] === d) ? 1 : 0, ["ding"]);
  B.frage("kann", (s, k) => s.kann[k] ? 1 : 0, ["kann"]);
  B.frage("schuld", (s, a, b) => B.schuld(s, a, b), ["figur", "figur"]);
  B.frage("schulden", (s, a) => B.glaeubiger(s, a).length, ["figur"]);
  B.frage("frei", (s, a) => !B.glaeubiger(s, a).length && !B.gebunden(s, a).length ? 1 : 0, ["figur"]);
  B.frage("versprochen", (s, id) => offen(s, id) ? 1 : 0, ["versprechen"]);
  B.frage("gehalten", (s, id) => s.versprechen[id] && s.versprechen[id].aus === "erfuellt" ? 1 : 0, ["versprechen"]);
  B.frage("gebrochen", (s, id) => s.versprechen[id] && s.versprechen[id].gebrochen ? 1 : 0, ["versprechen"]);
  B.frage("aufgabe", (s, id) => s.aufgaben[id] || 0, ["aufgabe"]);
  B.frage("regel", (s, n) => s.regeln.includes(n) ? 1 : 0, ["regel"]);
  B.frage("uhr", (s, a, b) => zwischen(s.uhr, a, b) ? 1 : 0, ["zahl", "zahl"]);
  B.frage("da", (s, f) => !s.fort[f] && !(s.tot && s.tot[f]) ? 1 : 0, ["figur"]);
  B.frage("tot", (s, f) => s.tot && s.tot[f] ? 1 : 0, ["figur"]);
  B.frage("besiegt", (s, g) => s.besiegt[g] ? 1 : 0, ["gruppe"]);
  B.frage("genommen", (s, a) => s.genommen[a] ? 1 : 0, ["ausloeser"]);
  B.frage("eintrag", (s, id) => s.tagebuch.some(e => e.id === id || e.id.endsWith("." + id)) ? 1 : 0, ["eintrag"]);

  // ---- Wirkungen: name(…) --------------------------------------------------------------------------------------------------------------------
  const zahl = (v, sonst) => v === undefined ? sonst : (+v || 0);
  function schuldSetze(s, a, b, neu) {
    const k = a + ">" + b, alt = s.schuld[k] || 0; neu = Math.max(0, Math.round(neu));
    if (a === b) neu = 0;                                                         // sich selbst schuldet keiner etwas
    if (neu > 0) s.schuld[k] = neu; else delete s.schuld[k];                      // Betrag 0 löscht
    if (neu !== alt) SW.sende("schuld", { von: a, an: b, n: neu - alt, alt, neu });
  }
  B.schuldSetze = schuldSetze;
  B.tat("gib", (s, d, n) => { n = zahl(n, 1); if (n <= 0) return; s.dinge[d] = (s.dinge[d] || 0) + n; SW.sende("nehmen", { ding: d, n }); }, ["ding", "zahl?"]);
  B.tat("nimm", (s, d, n) => {
    n = Math.min(zahl(n, 1), s.dinge[d] || 0); if (n <= 0) return; s.dinge[d] -= n;
    if (!s.dinge[d]) { delete s.dinge[d]; for (const p in s.an) if (s.an[p] === d) s.an[p] = null; }
    SW.sende("verlieren", { ding: d, n });
  }, ["ding", "zahl?"]);
  B.tat("geld", (s, n) => SETZE.geld(s, s.geld + zahl(n, 0)), ["zahl"]);
  B.tat("lp", (s, n) => SETZE.lp(s, s.lp + zahl(n, 1)), ["zahl?"]);
  B.tat("schuld", (s, a, b, n) => schuldSetze(s, a, b, B.schuld(s, a, b) + zahl(n, 0)), ["figur", "figur", "zahl"]);
  B.tat("zahle", (s, a, b, n) => {                                                // ohne Zahl: alles; die Spielfigur zahlt und bekommt in Ösen
    const alt = B.schuld(s, a, b); n = Math.min(zahl(n, alt), alt); if (a === "du") n = Math.min(n, s.geld); if (n <= 0) return;
    if (a === "du") SETZE.geld(s, s.geld - n); if (b === "du") SETZE.geld(s, s.geld + n);
    schuldSetze(s, a, b, alt - n);
  }, ["figur", "figur", "zahl?"]);
  B.tat("erlass", (s, a, b) => {                                                  // erlass(a,b): Schuld · erlass(id): Versprechen
    if (b === undefined) { const v = offen(s, a) || (s.versprechen[a] && s.versprechen[a].gebrochen && s.versprechen[a]); if (v) { v.aus = "erlassen"; SW.sende("versprechen", { id: a, was: "erlassen" }); } return; }
    schuldSetze(s, a, b, 0);
  }, ["figur|versprechen", "figur?"]);
  B.tat("einstehen", (s, a, fuer) => {                                            // alle Schulden von „fuer“ gehen auf a über
    for (const g of B.glaeubiger(s, fuer)) { const n = B.schuld(s, fuer, g); schuldSetze(s, fuer, g, 0); if (g !== a) schuldSetze(s, a, g, B.schuld(s, a, g) + n); }
  }, ["figur", "figur"]);
  B.tat("versprich", (s, id, an, von) => {
    if (offen(s, id)) return; s.versprechen[id] = { an, tag: s.tag }; if (von && von !== "du") s.versprechen[id].von = von;
    SW.sende("versprechen", { id, was: "neu" });
  }, ["versprechen", "figur", "figur?"]);
  B.tat("erfuelle", (s, id) => { const v = s.versprechen[id]; if (v && v.aus !== "erfuellt" && v.aus !== "erlassen") { v.aus = "erfuellt"; SW.sende("versprechen", { id, was: "erfuellt" }); } }, ["versprechen"]);
  B.tat("brich", (s, id) => { const v = offen(s, id); if (v && !v.gebrochen) { v.gebrochen = 1; SW.sende("versprechen", { id, was: "gebrochen" }); } }, ["versprechen"]);   // bindet weiter, bis es erfüllt oder erlassen ist
  B.tat("lerne", (s, id) => { if (!s.kann[id]) { s.kann[id] = 1; SW.sende("lernen", { id }); } }, ["kann"]);
  B.tat("regel", (s, n) => {                                                      // jede begriffene Regel des Flussrechts gibt einen Lernpunkt
    if (s.regeln.includes(n)) return; s.regeln.push(n); s.regeln.sort((a, b) => a - b); SW.sende("regel", { nr: n }); SETZE.lp(s, s.lp + 1);
  }, ["regel"]);
  B.tat("aufgabe", (s, id, n) => {
    n = SW.klemme(zahl(n, 1), 0, 3); const alt = s.aufgaben[id] || 0; if (alt === n) return; if (n) s.aufgaben[id] = n; else delete s.aufgaben[id];
    SW.sende("aufgabe", { id, status: n });
    const A = typeof AUFGABEN !== "undefined" && AUFGABEN[id]; if (n === 2 && A && A.lp) SETZE.lp(s, s.lp + A.lp);
  }, ["aufgabe", "zahl?"]);
  B.eintrag = function (id) {                                                     // „kennung“ oder „aufgabe.kennung“ → [aufgabe, volle Kennung] oder null
    if (typeof AUFGABEN === "undefined") return null;
    const p = id.indexOf("."), a = p > 0 ? id.slice(0, p) : null, k = p > 0 ? id.slice(p + 1) : id;
    if (a) return AUFGABEN[a] && AUFGABEN[a].eintraege && AUFGABEN[a].eintraege[k] !== undefined ? [a, id] : null;
    for (const q in AUFGABEN) if (AUFGABEN[q].eintraege && AUFGABEN[q].eintraege[k] !== undefined) return [q, q + "." + k];
    return null;
  };
  B.tat("tb", (s, id) => {
    const e = B.eintrag(id), voll = e ? e[1] : id; if (s.tagebuch.some(t => t.id === voll)) return;
    s.tagebuch.push({ id: voll, tag: s.tag, uhr: Math.round(s.uhr * 100) / 100 }); SW.sende("tagebuch", { id: voll });
    if (e && !s.aufgaben[e[0]]) { s.aufgaben[e[0]] = 1; SW.sende("aufgabe", { id: e[0], status: 1 }); }       // der erste Eintrag öffnet die Aufgabe
  }, ["eintrag"]);
  B.tat("zeit", (s, h) => B.vergeh(s, zahl(h, 1)), ["zahl"]);
  B.tat("bis", (s, uhr) => B.vergeh(s, B.stundenBis(s, zahl(uhr, 6))), ["zahl"]);
  B.tat("fort", (s, f) => { s.fort[f] = 1; }, ["figur"]);
  B.tat("zurueck", (s, f) => { delete s.fort[f]; }, ["figur"]);
  B.tat("stirb", (s, wer, erbe) => B.stirbt(s, wer, erbe), ["figur", "figur?"]);
  B.tat("erbe", (s, von, neu) => B.erbt(s, von, neu), ["figur", "figur"]);
  // Flussrecht 4 und 6: Schuld endet mit dem Tod des Schuldners; Forderungen erben sich oder werden herrenlos
  B.stirbt = function (s, wer, erbe) {
    if (!s.tot) s.tot = {}; s.tot[wer] = 1; delete s.fort[wer];
    for (const g of B.glaeubiger(s, wer)) schuldSetze(s, wer, g, 0);
    for (const id of B.gebunden(s, wer)) { s.versprechen[id].aus = "tot"; SW.sende("versprechen", { id, was: "erlassen" }); }
    if (erbe === undefined && typeof LEUTE !== "undefined" && LEUTE[wer] && LEUTE[wer].erbe) erbe = LEUTE[wer].erbe;
    if (erbe && !(s.tot[erbe])) B.erbt(s, wer, erbe);
  };
  B.erbt = function (s, von, neu) {                                               // alle Forderungen von „von“ gehen an „neu“
    for (const k of Object.keys(s.schuld)) { const [a, b] = k.split(">"); if (b !== von) continue; const n = s.schuld[k]; schuldSetze(s, a, von, 0); if (a !== neu) schuldSetze(s, a, neu, B.schuld(s, a, neu) + n); }
    for (const id in s.versprechen) if (s.versprechen[id].an === von && !s.versprechen[id].aus) s.versprechen[id].an = neu;
  };
  // nur Nachrichten: die laufende Welt, die Anzeigen und die Szenen hören zu
  B.tat("szene", (s, id) => SW.sende("szene", { id }), ["szene"], true);
  B.tat("handel", (s, id) => SW.sende("handel", { id }), ["haendler"], true);
  B.tat("kampf", (s, g) => SW.sende("kampf", { gruppe: g }), ["gruppe"], true);
  B.tat("lies", (s, id) => { const L = typeof LESEN !== "undefined" && LESEN[id] || {}; SW.sende("lesen", { id, titel: L.titel || "", text: L.text || "" }); }, ["lesen"], true);
  B.tat("gehe", (s, f, stelle) => SW.sende("gehe", { figur: f, stelle }), ["figur", "stelle"], true);
  B.tat("rede", (s, f, knoten) => SW.sende("rede", { figur: f, knoten: knoten || "start" }), ["figur", "knoten?"], true);
  B.tat("ausgang", (s, id) => SW.sende("ausgang", { id }), ["ausgang"], true);
  B.tat("melde", (s, text) => SW.sende("meldung", { text: String(text), art: "hinweis" }), ["text"], true);

  // ---- Zerlegen: Text → Zeichenfolgen ----------------------------------------------------------------------------------------------------------
  const ZEICHEN = ["<=", ">=", "!=", "+=", "-=", "(", ")", ",", "&", "|", "!", "=", "<", ">", "+", "-", ";"];
  function fehler(art, text, stelle, was) { const e = new Error(art + " „" + text + "“, Stelle " + (stelle + 1) + ": " + was + (stelle < text.length ? " (bei „" + text.slice(stelle, stelle + 12) + "“)" : " (am Ende)")); e.stelle = stelle; e.bed = true; return e; }
  function zerlege(text, art) {
    const aus = []; let i = 0;
    while (i < text.length) {
      const c = text[i];
      if (c === " " || c === "\t") { i++; continue; }
      if (c === '"' || c === "'") { const j = text.indexOf(c, i + 1); if (j < 0) throw fehler(art, text, i, "Anführungszeichen wird nicht geschlossen"); aus.push({ t: "text", w: text.slice(i + 1, j), p: i }); i = j + 1; continue; }
      const m = /^[a-z0-9_.]+/.exec(text.slice(i));
      if (m) { const w = m[0]; aus.push(/^\d+(\.\d+)?$/.test(w) ? { t: "zahl", w: +w, p: i } : { t: "name", w, p: i }); i += w.length; if (/^[.]|[.]$|[.][.]/.test(w)) throw fehler(art, text, i - w.length, "Name mit Punkt am Rand oder doppeltem Punkt"); continue; }
      const z = ZEICHEN.find(q => text.startsWith(q, i));
      if (!z) throw fehler(art, text, i, /[A-ZÄÖÜäöüß]/.test(c) ? "Namen bestehen nur aus a-z, 0-9, _ und ." : "unerwartetes Zeichen");
      aus.push({ t: z, p: i }); i += z.length;
    }
    aus.push({ t: "ende", p: text.length }); return aus;
  }
  const ART_LISTE = { ding: "dinge", figur: "figuren", kann: "koennen", aufgabe: "aufgaben", eintrag: "eintraege", regel: "regeln", versprechen: "versprechen", szene: "szenen", haendler: "haendler", gruppe: "gruppen", lesen: "lesen", stelle: "stellen", ausgang: "ausgaenge", ausloeser: "ausloeser", knoten: "knoten" };
  function neueNamen() { const n = { liest: [], schreibt: [], woerter: [], fragen: [], taten: [], aufrufe: [] }; for (const a in ART_LISTE) n[ART_LISTE[a]] = []; return n; }
  const merke = (liste, w) => { if (!liste.includes(w)) liste.push(w); };

  // Angaben in Klammern: Namen, Zahlen (auch negative), Texte
  function angaben(Z, st, art, text, name, tafel, N) {
    const args = [], def = tafel[name]; let i = st.i;
    if (Z[i].t !== ")") for (;;) {
      let z = Z[i];
      if (z.t === "-" && Z[i + 1].t === "zahl") { args.push(-Z[i + 1].w); i += 2; }
      else if (z.t === "zahl" || z.t === "name" || z.t === "text") { args.push(z.w); i++; }
      else throw fehler(art, text, z.p, "hier fehlt eine Angabe");
      if (Z[i].t === ",") { i++; continue; }
      break;
    }
    if (Z[i].t !== ")") throw fehler(art, text, Z[i].p, "hier fehlt „)“");
    const p = Z[i].p; st.i = i + 1;
    const noetig = def.arten.filter(a => !a.endsWith("?")).length;
    if (args.length < noetig || args.length > def.arten.length) throw fehler(art, text, p, name + "(…) braucht " + (noetig === def.arten.length ? noetig : noetig + " bis " + def.arten.length) + " Angaben, hier stehen " + args.length);
    args.forEach((a, k) => {
      const arten = def.arten[k].replace("?", "").split("|");
      if (arten[0] === "zahl" && typeof a !== "number") throw fehler(art, text, p, name + "(…): Angabe " + (k + 1) + " muss eine Zahl sein");
      if (arten[0] === "regel" && typeof a !== "number") throw fehler(art, text, p, name + "(…): die Regel wird als Zahl angegeben");
      if (arten[0] !== "zahl" && arten[0] !== "regel" && arten[0] !== "text" && typeof a === "number") throw fehler(art, text, p, name + "(…): Angabe " + (k + 1) + " muss ein Name sein");
      let ar = arten[0]; if (arten.length > 1) ar = args.length === 1 ? arten[1] : arten[0];                 // erlass(id) meint ein Versprechen, erlass(a,b) Figuren
      if (ART_LISTE[ar]) merke(N[ART_LISTE[ar]], a); if (ar === "haendler") merke(N.figuren, a);
    });
    N.aufrufe.push({ name, args });
    return args;
  }

  // ---- Bedingung: oder := und ( | und )* · und := nicht ( & nicht )* · nicht := ! nicht | vergleich · vergleich := wert ( = != < > <= >= wert )? ---
  const VERGLEICH = {
    "=": (a, b) => a == b, "!=": (a, b) => a != b, "<": (a, b) => +a < +b, ">": (a, b) => +a > +b, "<=": (a, b) => +a <= +b, ">=": (a, b) => +a >= +b
  };
  function baueBedingung(text) {
    const art = "Bedingung", Z = zerlege(text, art), st = { i: 0 }, N = neueNamen();
    if (Z.length === 1) return { fn: () => true, namen: N };
    function wert() {
      const z = Z[st.i];
      if (z.t === "(") { st.i++; const f = oder(); if (Z[st.i].t !== ")") throw fehler(art, text, Z[st.i].p, "hier fehlt „)“"); st.i++; return f; }
      if (z.t === "zahl") { st.i++; const v = z.w; return () => v; }
      if (z.t === "-" && Z[st.i + 1].t === "zahl") { st.i += 2; const v = -Z[st.i - 1].w; return () => v; }
      if (z.t === "name") {
        st.i++;
        if (Z[st.i].t === "(") {
          if (!FRAGEN[z.w]) throw fehler(art, text, z.p, "die Frage „" + z.w + "(…)“ gibt es nicht" + (TATEN[z.w] ? " (das ist eine Wirkung)" : ""));
          st.i++; const a = angaben(Z, st, art, text, z.w, FRAGEN, N), fn = FRAGEN[z.w].fn; merke(N.fragen, z.w);
          return a.length === 1 ? s => fn(s, a[0]) : a.length === 2 ? s => fn(s, a[0], a[1]) : s => fn(s, ...a);
        }
        const n = z.w; merke(N.liest, n); const fest = FEST[n];
        return fest || (s => s.f[n] || 0);
      }
      throw fehler(art, text, z.p, z.t === "ende" ? "der Text bricht ab" : "hier wird ein Name, eine Zahl oder eine Klammer erwartet");
    }
    function vergleich() {
      const l = wert(), z = Z[st.i]; if (!VERGLEICH[z.t]) return l;
      st.i++; const r = Z[st.i], op = VERGLEICH[z.t]; let v;
      if (r.t === "zahl") { v = r.w; st.i++; }
      else if (r.t === "-" && Z[st.i + 1].t === "zahl") { v = -Z[st.i + 1].w; st.i += 2; }
      else if (r.t === "name" && Z[st.i + 1].t !== "(") { v = r.w; st.i++; merke(N.woerter, v); }
      else if (r.t === "text") { v = r.w; st.i++; }
      else throw fehler(art, text, r.p, "rechts vom Vergleich steht eine Zahl oder ein Wort");
      if (VERGLEICH[Z[st.i].t]) throw fehler(art, text, Z[st.i].p, "zwei Vergleiche hintereinander");
      return s => op(l(s), v) ? 1 : 0;
    }
    function nicht() { if (Z[st.i].t === "!") { st.i++; const f = nicht(); return s => f(s) ? 0 : 1; } return vergleich(); }
    function und() { let f = nicht(); while (Z[st.i].t === "&") { st.i++; const a = f, b = nicht(); f = s => a(s) && b(s) ? 1 : 0; } return f; }
    function oder() { let f = und(); while (Z[st.i].t === "|") { st.i++; const a = f, b = und(); f = s => a(s) || b(s) ? 1 : 0; } return f; }
    const f = oder();
    if (Z[st.i].t !== "ende") throw fehler(art, text, Z[st.i].p, Z[st.i].t === ")" ? "„)“ ohne „(“" : "hier fehlt „&“ oder „|“");
    return { fn: s => !!f(s), namen: N };
  }

  // ---- Wirkung: mehrere durch ; · +name · -name · name=wert · name+=zahl · name-=zahl · name(…) ----------------------------------------------------
  const NUR_LESEN = { tag: 1, uhr: 1, nacht: 1, dunkel: 1, karte: 1, drueben: 1 };
  function baueWirkung(text) {
    const art = "Wirkung", Z = zerlege(text, art), st = { i: 0 }, N = neueNamen(), schritte = [];
    const ziel = z => { if (z.t !== "name") throw fehler(art, text, z.p, "hier wird ein Name erwartet"); if (NUR_LESEN[z.w]) throw fehler(art, text, z.p, "„" + z.w + "“ lässt sich nicht setzen" + (z.w === "uhr" || z.w === "tag" ? " (dafür gibt es zeit(…) und bis(…))" : "")); merke(N.schreibt, z.w); return z.w; };
    while (Z[st.i].t !== "ende") {
      const z = Z[st.i];
      if (z.t === ";") { st.i++; continue; }
      if (z.t === "+" || z.t === "-") { const n = ziel(Z[st.i + 1]), v = z.t === "+" ? 1 : 0; st.i += 2; schritte.push(s => B.setze(s, n, v)); }
      else if (z.t === "name" && Z[st.i + 1].t === "(") {
        if (!TATEN[z.w]) throw fehler(art, text, z.p, "die Wirkung „" + z.w + "(…)“ gibt es nicht" + (FRAGEN[z.w] ? " (das ist eine Frage)" : ""));
        st.i += 2; const a = angaben(Z, st, art, text, z.w, TATEN, N), fn = TATEN[z.w].fn; merke(N.taten, z.w); schritte.push(s => fn(s, ...a));
      } else if (z.t === "name") {
        const op = Z[st.i + 1], r = Z[st.i + 2]; let v;
        if (op.t !== "=" && op.t !== "+=" && op.t !== "-=") throw fehler(art, text, op.p, "nach dem Namen wird „=“, „+=“, „-=“ oder „(“ erwartet");
        const n = ziel(z); st.i += 3;
        if (r.t === "zahl") v = r.w; else if (r.t === "-" && Z[st.i].t === "zahl") { v = -Z[st.i].w; st.i++; }
        else if ((r.t === "name" || r.t === "text") && op.t === "=") { v = r.w; merke(N.woerter, v); }
        else throw fehler(art, text, r.p, op.t === "=" ? "hier wird eine Zahl oder ein Wort erwartet" : "hier wird eine Zahl erwartet");
        if (n === "wasser" && !WASSER[v]) throw fehler(art, text, r.p, "wasser ist hoch, normal oder tief");
        if (op.t === "=") schritte.push(s => B.setze(s, n, v));
        else { const d = op.t === "+=" ? v : -v; schritte.push(s => B.setze(s, n, (+B.lies(s, n) || 0) + d)); }
      } else throw fehler(art, text, z.p, "hier beginnt keine Wirkung");
      if (Z[st.i].t !== ";" && Z[st.i].t !== "ende") throw fehler(art, text, Z[st.i].p, "zwischen zwei Wirkungen fehlt „;“");
    }
    return { fn: s => { for (let i = 0; i < schritte.length; i++) schritte[i](s); }, namen: N, n: schritte.length };
  }
  function hole(text, art) {
    text = text == null ? "" : String(text); const k = art + text; let e = ablage.get(k);
    if (!e) { try { e = art === "w" ? baueWirkung(text) : baueBedingung(text); } catch (f) { e = { fehler: f }; } ablage.set(k, e); }
    if (e.fehler) throw e.fehler;
    return e;
  }

  // ---- Schnittstelle ---------------------------------------------------------------------------------------------------------------------------
  B.pruefe = (text, stand) => !text || hole(text, "b").fn(stand);
  let tiefe = 0;
  B.wirke = function (text, stand) {
    if (!text) return; const e = hole(text, "w"); if (!e.n) return;
    tiefe++; try { e.fn(stand); if (tiefe === 1 && B.nach) B.nach(stand); } finally { tiefe--; }
    if (!tiefe) SW.sende("stand", {});
  };
  // Mehrere Änderungen am Stand als eine: fn läuft, danach greifen die Regeln, die von selbst greifen, und es geht einmal „stand“ hinaus
  B.buendel = function (stand, fn) {
    let r; tiefe++; try { r = fn(); if (tiefe === 1 && B.nach) B.nach(stand); } finally { tiefe--; }
    if (!tiefe) SW.sende("stand", {}); return r;
  };
  B.namen = (text, art) => hole(text, art === "wirkung" || art === "w" ? "w" : "b").namen;
  B.fehler = function (text, art) { try { hole(text, art === "wirkung" || art === "w" ? "w" : "b"); return null; } catch (e) { return e.message; } };
  B.FRAGEN = FRAGEN; B.TATEN = TATEN;
  return B;
})();
