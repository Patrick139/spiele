// regeln.js — reine Rechnung auf dem Spielstand: Flussrecht (wen trägt das Wasser?), Anwesenheit, Auslöser, Übergänge, Warten und Schlafen,
// Handel, Ausrüstung, Benutzen, Lernen, Werte, Tagebuch. Setzt kern.js, bedingung.js und zustand.js voraus; die Inhalte (LEUTE, DINGE, KOENNEN,
// AUFGABEN, AUSLOESER, GRUPPEN, SZENEN, AUSGAENGE, REGELN, LESEN, UEBERGAENGE) werden erst beim Aufruf nachgeschlagen. Läuft ohne Seite.
// Schnittstelle: REG.traegt · glaeubiger · zahl · stirbt · seite · anwesend · hier · takt · moeglich/loese (Auslöser) · gegner/besiege/unterliege
// · wege/gehe (Szenen) · uebergang/quere · warte/schlafe · angebot/preis/kaufe/verkaufe · anlegen/ablegen/benutze · lernbar/lerne · werte
// · tagebuch · flussrecht · kerbschnur · ausgang. Alles, was den Stand ändert, sendet die passenden Nachrichten und am Ende einmal „stand“.
"use strict";
var REG = (function () {
  const R = {};
  const leer = {};
  const D = {                                                                    // Inhalte, spät nachgeschlagen (die Datendateien werden nach dieser geladen)
    get leute() { return typeof LEUTE !== "undefined" ? LEUTE : leer; }, get dinge() { return typeof DINGE !== "undefined" ? DINGE : leer; },
    get koennen() { return typeof KOENNEN !== "undefined" ? KOENNEN : leer; }, get aufgaben() { return typeof AUFGABEN !== "undefined" ? AUFGABEN : leer; },
    get ausloeser() { return typeof AUSLOESER !== "undefined" ? AUSLOESER : leer; }, get gruppen() { return typeof GRUPPEN !== "undefined" ? GRUPPEN : leer; },
    get szenen() { return typeof SZENEN !== "undefined" ? SZENEN : leer; }, get ausgaenge() { return typeof AUSGAENGE !== "undefined" ? AUSGAENGE : leer; },
    get regeln() { return typeof REGELN !== "undefined" ? REGELN : []; }, get lesen() { return typeof LESEN !== "undefined" ? LESEN : leer; },
    get orte() { return typeof ORTE !== "undefined" ? ORTE : null; },
    get ueber() { return typeof UEBERGAENGE !== "undefined" ? UEBERGAENGE : R.UEBER; }
  };
  const tu = (stand, fn) => BED.buendel(stand, fn);

  // ---- Zahlen in Worten: so wird man gerufen ---------------------------------------------------------------------------------------------------
  const EINER = ["null", "eins", "zwei", "drei", "vier", "fünf", "sechs", "sieben", "acht", "neun", "zehn", "elf", "zwölf", "dreizehn", "vierzehn", "fünfzehn", "sechzehn", "siebzehn", "achtzehn", "neunzehn"];
  const ZEHNER = ["", "", "zwanzig", "dreißig", "vierzig", "fünfzig", "sechzig", "siebzig", "achtzig", "neunzig"];
  R.zahlwort = function (n) {
    n = Math.round(+n) || 0; if (n < 0 || n > 999) return String(n);
    if (n < 20) return EINER[n];
    if (n < 100) { const e = n % 10; return (e ? (e === 1 ? "ein" : EINER[e]) + "und" : "") + ZEHNER[Math.floor(n / 10)]; }
    const h = Math.floor(n / 100), r = n % 100; return (h === 1 ? "ein" : EINER[h]) + "hundert" + (r ? R.zahlwort(r) : "");
  };
  R.zahl = stand => R.zahlwort(BED.schuld(stand, "du", "gesa"));                  // „neun“, „elf“ …: die Schuld bei Gesa

  // ---- Flussrecht ----------------------------------------------------------------------------------------------------------------------------
  const tot = (stand, wer) => !!(stand.tot && stand.tot[wer]);
  R.glaeubiger = (stand, wer) => BED.glaeubiger(stand, wer).map(an => ({ an, n: BED.schuld(stand, wer, an), herrenlos: tot(stand, an) })).sort((a, b) => b.n - a.n || (a.an < b.an ? -1 : 1));
  // Trägt das Wasser diese Leute zusammen? Jeder, der mitfährt, darf nur denen etwas schulden oder versprochen haben, die auch mitfahren (Geleit).
  // Tote fahren nicht mit: herrenlose Schulden halten immer auf.
  R.traegt = function (stand, wer) {
    const mit = {}, wegen = []; (wer || ["du"]).forEach(w => { if (!tot(stand, w)) mit[w] = 1; });
    for (const w in mit) {
      for (const g of R.glaeubiger(stand, w)) if (!mit[g.an] || g.herrenlos) wegen.push(g.herrenlos ? { schuldner: w, an: g.an, n: g.n, herrenlos: true } : { schuldner: w, an: g.an, n: g.n });
      for (const id of BED.gebunden(stand, w)) { const an = stand.versprechen[id].an; if (!mit[an] || tot(stand, an)) wegen.push({ schuldner: w, an, versprechen: id }); }
    }
    return { ja: !wegen.length, wegen };
  };
  R.stirbt = (stand, wer, erbe) => tu(stand, () => BED.stirbt(stand, wer, erbe));     // Schulden des Toten erlöschen; Forderungen gehen an den Erben oder werden herrenlos
  R.kerbschnur = function (stand) {                                               // was am Gürtel hängt: Hälften für Schulden, Knoten für Versprechen
    return {
      schulden: R.glaeubiger(stand, "du"),
      forderungen: Object.keys(stand.schuld).filter(k => k.endsWith(">du")).map(k => ({ von: k.split(">")[0], n: stand.schuld[k] })),
      versprechen: BED.gebunden(stand, "du").map(id => ({ id, an: stand.versprechen[id].an, tag: stand.versprechen[id].tag, gebrochen: !!stand.versprechen[id].gebrochen }))
    };
  };

  // ---- Wo ist wer: Uferseite, Tagesablauf, Anwesenheit ----------------------------------------------------------------------------------------------
  R.NORD_RAEUME = { turmstube: 1, pfandkeller: 1 }; R.FLUSSMITTE = 60;                 // außen: z kleiner als 60 heißt drüben
  const raumSeite = raum => { const O = D.orte, r = O && O.RAEUME && O.RAEUME[raum]; return r && r.seite ? r.seite : (R.NORD_RAEUME[raum] ? "nord" : "sued"); };
  R.seite = stand => stand.ort.karte === "aussen" ? (stand.ort.z < R.FLUSSMITTE ? "nord" : "sued") : raumSeite(stand.ort.karte);
  BED.seite = R.seite;
  R.stelle = function (name) {                                                    // „laende“ oder „gasthaus.theke“ → { karte, x, z, blick, seite } oder null
    const O = D.orte; if (!O || !name) return null; const p = name.indexOf(".");
    if (p > 0) { const raum = name.slice(0, p), r = O.RAEUME && O.RAEUME[raum], q = r && r.plaetze && r.plaetze[name.slice(p + 1)]; return q ? { karte: raum, x: q.x, z: q.z, blick: q.blick || 0, seite: raumSeite(raum) } : null; }
    const q = O.PLAETZE && O.PLAETZE[name]; return q ? { karte: "aussen", x: q.x, z: q.z, blick: q.blick || 0, seite: q.z < R.FLUSSMITTE ? "nord" : "sued" } : null;
  };
  R.seiteVon = function (eintrag) {                                               // Eintrag mit seite oder stelle → "nord" | "sued" | null (überall)
    if (!eintrag) return null; if (eintrag.seite) return eintrag.seite; if (!eintrag.stelle) return null;
    const s = R.stelle(eintrag.stelle); if (s) return s.seite; const p = eintrag.stelle.indexOf("."); return p > 0 ? raumSeite(eintrag.stelle.slice(0, p)) : "sued";
  };
  R.geheZu = function (stand, stelle, seite) {
    const s = R.stelle(stelle); stand.ort = s ? { karte: s.karte, x: s.x, z: s.z, blick: s.blick } : (seite === "nord" ? { karte: "aussen", x: 78, z: 46.2, blick: -Math.PI / 2 } : { karte: "aussen", x: 78, z: 101, blick: -Math.PI / 2 });
  };
  // Wo ist die Figur jetzt? Der erste Eintrag in plaene, dessen Bedingung und Uhrzeit passen, gilt. → { stelle, tut, seite, drin } oder null (fort, tot, nirgends)
  R.anwesend = function (stand, figur) {
    const L = D.leute[figur]; if (!L || stand.fort[figur] || tot(stand, figur) || L.tot) return null;
    for (const p of L.plaene || []) {
      if (p.von !== undefined && !BED.zwischen(stand.uhr, p.von, p.bis)) continue;
      if (p.wenn && !BED.pruefe(p.wenn, stand)) continue;
      if (!p.stelle) return null;                                                 // Eintrag ohne Stelle: jetzt nicht zu sehen
      return { stelle: p.stelle, tut: p.tut || "stehen", seite: R.seiteVon(p) || L.seite || "sued", drin: !!p.drin };
    }
    return null;
  };
  R.hier = function (stand) {                                                     // alle, die auf der Uferseite der Spielfigur anzutreffen sind
    const seite = R.seite(stand), aus = [];
    for (const f in D.leute) { const a = R.anwesend(stand, f); if (a && a.seite === seite && !a.drin) aus.push(f); }
    return aus;
  };

  // ---- Auslöser: Stellen in der Welt, an denen etwas geschieht; mit selbst: true greifen sie von allein (Regeln der Abschnitte, Wasser, Uhr) ------
  let imTakt = false; R.taktFehler = null;
  R.takt = function (stand) {
    if (imTakt) return; imTakt = true;
    try {
      const A = D.ausloeser;
      for (let runde = 0; runde < 12; runde++) {
        let tat = null;
        for (const id in A) {
          const a = A[id]; if (!a.selbst || (!a.immer && stand.genommen[id]) || !BED.pruefe(a.wenn, stand)) continue;
          if (!a.immer) stand.genommen[id] = 1; tat = id; SW.sende("ausloeser", { id }); BED.wirke(a.tu, stand);
        }
        if (!tat) return;
        if (runde === 11) { R.taktFehler = tat; SW.sende("meldung", { text: "Auslöser " + tat + " greift endlos", art: "fehler" }); }
      }
    } finally { imTakt = false; }
  };
  BED.nach = R.takt;
  const seitePasst = (stand, e) => { const s = R.seiteVon(e); return !s || s === R.seite(stand); };
  R.moeglich = function (stand) {                                                 // Auslöser, die die Spielfigur jetzt betätigen kann (ohne die, die von selbst greifen)
    const A = D.ausloeser, aus = [];
    for (const id in A) { const a = A[id]; if (!a.selbst && (a.immer || !stand.genommen[id]) && seitePasst(stand, a) && BED.pruefe(a.wenn, stand)) aus.push(id); }
    return aus;
  };
  R.loese = function (stand, id) {
    const a = D.ausloeser[id]; if (!a || a.selbst || (!a.immer && stand.genommen[id]) || !BED.pruefe(a.wenn, stand)) return false;
    tu(stand, () => { if (!a.immer) stand.genommen[id] = 1; SW.sende("ausloeser", { id }); BED.wirke(a.tu, stand); }); return true;
  };

  // ---- Gegner: Gruppen mit stelle stehen in der Welt, die anderen kommen nur über kampf(gruppe) ------------------------------------------------------
  R.HEIMTRAGEN = 2; R.HEIM = "langebank_vor";                                     // „Heimtragen, Wasser, eine Nacht Licht: zwei Ösen.“
  R.gegner = function (stand) {
    const G = D.gruppen, aus = [];
    for (const id in G) { const g = G[id]; if ((g.stelle || g.seite) && !stand.besiegt[id] && seitePasst(stand, g) && BED.pruefe(g.wenn, stand)) aus.push(id); }
    return aus;
  };
  R.besiege = function (stand, id) {
    const g = D.gruppen[id] || {}; tu(stand, () => { if (!g.immer) stand.besiegt[id] = 1; SW.sende("besiegt", { wer: "gruppe", gruppe: id }); BED.wirke(g.sieg, stand); }); return true;
  };
  // Wer umfällt, wacht in der Langen Bank auf, und Gesa hat eine Kerbe dazugeschnitten (nur diesseits, und nur solange Gesa da ist)
  R.unterliege = function (stand, id) {
    const g = D.gruppen[id] || {};
    tu(stand, () => {
      SW.sende("niederlage", { gruppe: id }); stand.leben = R.werte(stand).lebenMax;
      if (!g.ohneHeim && R.seite(stand) === "sued" && !tot(stand, "gesa") && !stand.fort.gesa) {
        BED.schuldSetze(stand, "du", "gesa", BED.schuld(stand, "du", "gesa") + R.HEIMTRAGEN); BED.vergeh(stand, BED.stundenBis(stand, 6) || 24); R.geheZu(stand, R.HEIM, "sued");
      }
      BED.wirke(g.niederlage, stand);
    });
    return true;
  };

  // ---- Szenen als Daten: SZENEN[id] = { wenn, wege: [{ id, wenn, tu }] } ---------------------------------------------------------------------------
  R.wege = function (stand, szene) { const S = D.szenen[szene]; return S && S.wege ? S.wege.filter(w => BED.pruefe(w.wenn, stand)).map(w => w.id) : []; };
  R.gehe = function (stand, szene, weg) {
    const S = D.szenen[szene], w = S && (S.wege || []).find(q => q.id === weg); if (!w || !BED.pruefe(w.wenn, stand)) return false;
    tu(stand, () => { SW.sende("weg", { szene, weg }); BED.wirke(w.tu, stand); }); return true;
  };
  R.ausgang = function (stand) {                                                  // der Ausgang, der zu dieser Lage gehört: der erste nach rang, dessen Formel gilt
    const A = D.ausgaenge, ids = Object.keys(A).filter(id => A[id].wenn !== undefined).sort((a, b) => (A[a].rang || 99) - (A[b].rang || 99));
    return ids.find(id => BED.pruefe(A[id].wenn, stand)) || null;
  };
  R.schlusstext = function (stand, id) {                                          // Schlusstext mit allen Nachsätzen, deren Bedingung gilt
    const A = D.ausgaenge[id]; if (!A) return "";
    return [A.text || ""].concat((A.nach || []).filter(n => BED.pruefe(n.wenn, stand)).map(n => n.text)).map(t => GES_fuelle(t, stand)).join("\n\n");
  };
  const GES_fuelle = (t, stand) => typeof GES !== "undefined" ? GES.fuelle(t, stand) : t;

  // ---- Über das Wasser: Fähre, Seichte, Trittsteine. Ersetzbar durch UEBERGAENGE in den Daten -------------------------------------------------------
  // { name, von?: "sued"|"nord", wenn?, geld?, mit?: ["mette", { wer, wenn }], dauer (Stunden), an: { nord, sued } (Stellen), tu? (Wirkung danach), bleibt? (Seite wechselt nicht) }
  R.UEBER = {
    faehre: { name: "Fähre", wenn: "da(mette) & uhr(6,20) & wasser!=hoch", geld: 3, mit: ["mette"], dauer: 0.5, an: { nord: "laende_nord", sued: "laende" } },
    seichte: { name: "Die Seichte", wenn: "wasser=tief | (wasser=normal & kann(moorgang))", dauer: 0.5, an: { nord: "seichte_nord", sued: "seichte_sued" } },
    trittsteine: { name: "Trittsteine", von: "sued", dauer: 0.25, bleibt: true, an: { sued: "trittsteine" } }
  };
  R.mitfahrer = function (stand, id) {
    const u = D.ueber[id], aus = ["du"]; if (!u) return aus;
    (u.mit || []).forEach(m => { if (typeof m === "string") { if (!stand.fort[m] && !tot(stand, m)) aus.push(m); } else if (BED.pruefe(m.wenn, stand)) aus.push(m.wer); });
    return aus;
  };
  // Ginge es? → { geht, grund: ""|"seite"|"wenn"|"geld"|"schuld", wegen: [...], mit: [...] }
  R.uebergang = function (stand, id) {
    const u = D.ueber[id]; if (!u) return { geht: false, grund: "fehlt", wegen: [], mit: [] };
    const mit = R.mitfahrer(stand, id), t = R.traegt(stand, mit);
    const grund = u.von && u.von !== R.seite(stand) ? "seite" : (u.wenn && !BED.pruefe(u.wenn, stand) ? "wenn" : ((u.geld || 0) > stand.geld ? "geld" : (t.ja ? "" : "schuld")));
    return { geht: !grund, grund, wegen: t.wegen, mit };
  };
  // Versuchen: Das Fahrgeld ist weg, auch wenn das Wasser nicht trägt („Sie hat ja gefahren.“)
  R.quere = function (stand, id) {
    const u = D.ueber[id], e = R.uebergang(stand, id); if (!u || (e.grund && e.grund !== "schuld")) return e;
    tu(stand, () => {
      if (u.geld) BED.setze(stand, "geld", stand.geld - u.geld);
      BED.vergeh(stand, u.dauer || 0);
      if (!e.geht) { SW.sende("uebergang", { id, traegt: false, wegen: e.wegen }); return; }
      const nach = u.bleibt ? R.seite(stand) : (R.seite(stand) === "nord" ? "sued" : "nord");
      R.geheZu(stand, u.an && u.an[nach], nach); SW.sende("uebergang", { id, traegt: true, nach }); BED.wirke(u.tu, stand);
    });
    return e;
  };

  // ---- Warten und Schlafen ---------------------------------------------------------------------------------------------------------------------
  R.warte = function (stand, stunden) { tu(stand, () => BED.vergeh(stand, stunden)); return true; };
  R.schlafe = function (stand) {                                                  // im eigenen Bett: bis morgens 6 oder abends 20 Uhr, was eher kommt
    const bis = BED.zwischen(stand.uhr, 6, 20) ? 20 : 6;
    tu(stand, () => { BED.vergeh(stand, BED.stundenBis(stand, bis)); stand.leben = R.werte(stand).lebenMax; SW.sende("schlafen", { bis }); }); return bis;
  };

  // ---- Werte aus Ausrüstung und Können: wirkt = { angriff: 4, schutz: 1, ausdauerMax: 20, blockkosten: -4, ausdauerFaktor: 0.8 … } ---------------------
  // Namen, die auf „Faktor“ enden, werden malgenommen, alle anderen gezählt. Eigene Namen (moorgang: 1, nebelsicht: 1) sind erlaubt.
  R.PLAETZE = ["waffe", "kleid", "schuhe", "licht"];
  R.GRUND = { angriff: 3, schutz: 0, lebenMax: 0, ausdauerMax: 0, ausdauerFaktor: 1, blockkosten: 14, tempo: 3.3, renntempo: 5.6, reichweite: 1.1, wucht: 1 };
  R.werte = function (stand) {
    const w = Object.assign({}, R.GRUND); w.lebenMax += stand.lebenMax; w.ausdauerMax += stand.ausdauerMax;
    const nimm = q => { for (const k in q || leer) { if (k.endsWith("Faktor")) w[k] = (w[k] === undefined ? 1 : w[k]) * q[k]; else w[k] = (w[k] || 0) + q[k]; } };
    for (const p of R.PLAETZE) { const d = stand.an[p] && D.dinge[stand.an[p]]; if (d) nimm(d.wirkt); }
    for (const k in stand.kann) if (D.koennen[k]) nimm(D.koennen[k].wirkt);
    w.blockkosten = Math.max(2, w.blockkosten); w.lebenMax = Math.max(1, Math.round(w.lebenMax)); w.ausdauerMax = Math.max(1, Math.round(w.ausdauerMax));
    return w;
  };

  // ---- Ausrüstung und Benutzen -------------------------------------------------------------------------------------------------------------------
  R.platzVon = ding => { const d = D.dinge[ding]; return d ? (d.platz || (R.PLAETZE.includes(d.art) ? d.art : null)) : null; };
  R.anlegen = function (stand, ding) {
    const p = R.platzVon(ding); if (!p || !stand.dinge[ding]) return false; if (stand.an[p] === ding) return true;
    tu(stand, () => { stand.an[p] = ding; stand.leben = Math.min(stand.leben, R.werte(stand).lebenMax); SW.sende("anlegen", { ding, platz: p }); }); return true;
  };
  R.ablegen = function (stand, platz) {
    if (!stand.an[platz]) return false; tu(stand, () => { const ding = stand.an[platz]; stand.an[platz] = null; stand.leben = Math.min(stand.leben, R.werte(stand).lebenMax); SW.sende("ablegen", { ding, platz }); }); return true;
  };
  // Benutzen: Ausrüstung wird angelegt, Essen und Kräuter heilen (heilt: 25) und sind dann weg, Lesbares (lies: "id") öffnet den Text; tu wirkt dazu.
  // → { ok, grund: ""|"fehlt"|"wenn"|"satt"|"nichts" }
  R.benutze = function (stand, ding) {
    const d = D.dinge[ding]; if (!d || !stand.dinge[ding]) return { ok: false, grund: "fehlt" };
    if (R.platzVon(ding)) return { ok: R.anlegen(stand, ding), grund: "" };
    if (d.wenn && !BED.pruefe(d.wenn, stand)) return { ok: false, grund: "wenn" };
    const max = R.werte(stand).lebenMax;
    if (d.heilt && !d.tu && stand.leben >= max) return { ok: false, grund: "satt" };
    if (!d.heilt && !d.tu && !d.lies) return { ok: false, grund: "nichts" };
    tu(stand, () => {
      if (d.heilt) { stand.leben = Math.min(max, stand.leben + d.heilt); SW.sende("essen", { ding }); }
      if (d.lies) BED.TATEN.lies.fn(stand, d.lies);
      if (d.heilt || d.weg) { if (!d.bleibt) BED.TATEN.nimm.fn(stand, ding, 1); }
      BED.wirke(d.tu, stand);
    });
    return { ok: true, grund: "" };
  };
  R.benutzbar = (stand, ding) => { const d = D.dinge[ding]; return !!(d && stand.dinge[ding] && !R.platzVon(ding) && (d.heilt || d.tu || d.lies) && (!d.wenn || BED.pruefe(d.wenn, stand))); };

  // ---- Handel: LEUTE[id].ware = [{ ding, n?, wenn? }]; Preise nach Ruf, Ankauf zur Hälfte ---------------------------------------------------------------
  R.ANKAUF = 0.5;
  function rufFaktor(stand, h) {
    const L = D.leute[h] || leer, r = L.ruf === "kein" ? 0 : (L.ruf === "ruecken" ? stand.ruf.ruecken : stand.ruf.wort);
    return (r >= 0 ? 1 - 0.05 * Math.min(r, 4) : 1 + 0.1 * Math.min(-r, 4)) * (L.aufschlag || 1);
  }
  R.preis = function (stand, h, ding, art) {
    const d = D.dinge[ding], grund = d && d.preis || 0; if (!grund) return 0;
    if (art === "verkauf") return d.unverkaeuflich ? 0 : Math.max(1, Math.floor(grund * R.ANKAUF));
    return Math.max(1, Math.round(grund * rufFaktor(stand, h)));
  };
  const kaufName = (h, ding) => "kauf." + h + "." + ding;
  R.angebot = function (stand, h) {
    const L = D.leute[h], aus = []; if (!L || !L.ware) return aus;
    for (const w of L.ware) {
      if (w.wenn && !BED.pruefe(w.wenn, stand)) continue;
      const rest = w.n === undefined ? null : w.n - (stand.f[kaufName(h, w.ding)] || 0); if (rest !== null && rest <= 0) continue;
      const d = D.dinge[w.ding] || leer; aus.push({ ding: w.ding, name: d.name || w.ding, art: d.art || "", text: d.text || "", preis: R.preis(stand, h, w.ding, "kauf"), n: rest });
    }
    return aus;
  };
  R.ankauf = function (stand, h) {                                                // was der Händler der Spielfigur abnimmt
    const L = D.leute[h], aus = []; if (!L || (!L.ware && !L.kauft)) return aus;
    for (const ding in stand.dinge) { const p = R.preis(stand, h, ding, "verkauf"), d = D.dinge[ding]; if (p > 0 && d && (!Array.isArray(L.kauft) || L.kauft.includes(d.art))) aus.push({ ding, name: d.name || ding, preis: p, n: stand.dinge[ding] }); }
    return aus;
  };
  // o.kerbe: anschreiben lassen (nur bei Händlern mit kerbe: true): kostet kein Geld, sondern Schuld
  R.kaufe = function (stand, h, ding, o) {
    const a = R.angebot(stand, h).find(q => q.ding === ding), L = D.leute[h] || leer; if (!a) return { ok: false, grund: "angebot" };
    const kerbe = !!(o && o.kerbe && L.kerbe); if (!kerbe && stand.geld < a.preis) return { ok: false, grund: "geld" };
    tu(stand, () => {
      if (kerbe) BED.schuldSetze(stand, "du", h, BED.schuld(stand, "du", h) + a.preis); else BED.setze(stand, "geld", stand.geld - a.preis);
      if (a.n !== null) stand.f[kaufName(h, ding)] = (stand.f[kaufName(h, ding)] || 0) + 1;
      BED.TATEN.gib.fn(stand, ding, 1); SW.sende("gekauft", { haendler: h, ding, preis: a.preis, kerbe });
    });
    return { ok: true, grund: "", preis: a.preis };
  };
  R.verkaufe = function (stand, h, ding) {
    const a = R.ankauf(stand, h).find(q => q.ding === ding); if (!a) return { ok: false, grund: "ankauf" };
    tu(stand, () => { BED.TATEN.nimm.fn(stand, ding, 1); BED.setze(stand, "geld", stand.geld + a.preis); SW.sende("verkauft", { haendler: h, ding, preis: a.preis }); });
    return { ok: true, grund: "", preis: a.preis };
  };

  // ---- Lernen: KOENNEN[id] = { name, lehrer, lp, preis, wenn, text, wirkt } -------------------------------------------------------------------------
  R.lernbar = function (stand, lehrer) {
    const aus = [];
    for (const id in D.koennen) {
      const k = D.koennen[id]; if ((lehrer && k.lehrer !== lehrer) || stand.kann[id]) continue;
      const grund = k.wenn && !BED.pruefe(k.wenn, stand) ? "wenn" : ((k.lp || 0) > stand.lp ? "lp" : ((k.preis || 0) > stand.geld ? "geld" : ""));
      aus.push({ id, name: k.name || id, lehrer: k.lehrer, lp: k.lp || 0, preis: k.preis || 0, text: k.text || "", geht: !grund, grund });
    }
    return aus;
  };
  R.lerne = function (stand, id) {
    const k = D.koennen[id]; if (!k || stand.kann[id]) return { ok: false, grund: "kann" };
    const e = R.lernbar(stand, k.lehrer).find(q => q.id === id); if (!e.geht) return { ok: false, grund: e.grund };
    tu(stand, () => {
      if (e.lp) BED.setze(stand, "lp", stand.lp - e.lp); if (e.preis) BED.setze(stand, "geld", stand.geld - e.preis);
      stand.kann[id] = 1; SW.sende("lernen", { id }); BED.wirke(k.tu, stand);
    });
    return { ok: true, grund: "" };
  };

  // ---- Tagebuch: AUFGABEN[id] = { titel, eintraege: { kennung: "Text in ganzen Sätzen" } } ----------------------------------------------------------------
  // → [{ id, titel, status (1 offen, 2 erledigt, 3 gescheitert), eintraege: [{ id, text, tag, uhr, zeit }] }], offene zuerst, darin nach der Zeit
  R.tagebuch = function (stand) {
    const gruppen = {}, A = D.aufgaben;
    for (const e of stand.tagebuch) {
      const p = e.id.indexOf("."), a = p > 0 && A[e.id.slice(0, p)] ? e.id.slice(0, p) : "", text = a && A[a].eintraege && A[a].eintraege[e.id.slice(p + 1)];
      if (text === undefined || text === "") continue;
      const g = gruppen[a] || (gruppen[a] = { id: a || "notizen", titel: a ? A[a].titel || a : "Notizen", status: a ? stand.aufgaben[a] || 1 : 1, haupt: !!(a && A[a].haupt), eintraege: [] });
      g.eintraege.push({ id: e.id, text: GES_fuelle(text, stand), tag: e.tag, uhr: e.uhr, zeit: "Tag " + e.tag + ", " + STAND.uhrText(e.uhr) + " Uhr" });
    }
    const zeit = g => g.eintraege[0].tag * 24 + g.eintraege[0].uhr;
    return Object.keys(gruppen).map(k => gruppen[k]).sort((a, b) => a.status - b.status || (b.haupt - a.haupt) || zeit(a) - zeit(b));
  };
  R.flussrecht = stand => D.regeln.filter(r => stand.regeln.includes(r.nr)).map(r => ({ nr: r.nr, text: r.text }));   // die Seite „Flussrecht“: nur, was begriffen ist
  return R;
})();
