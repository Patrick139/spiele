// oberflaeche.js — alles über dem Spielbild, Teil 1: Anzeigen im Spiel (Kompass, Zeit, Ösen, Leben, Kerbschnur, Hinweise, Meldungen),
// das Gesprächsfenster, Blenden und das Gerüst für die Menüs (Stapel, Fokus mit Tastatur und Controller). Die Menüs selbst baut menues.js.
// Setzt kern.js (SW) und steuerung.js (STEU) voraus; liest W, REG, ORTE, BILD nur, wenn es sie gibt.
// Schnittstelle: UI.start(), UI.takt(dt), UI.offen(), UI.gespraech(sitzung, figur), UI.oeffne(art, daten), UI.zu(alle), UI.meldung(text, art),
// UI.blende(text, sekunden, dann), für Tasten und Controller UI.nav(x, y), UI.ok(), UI.zurueck(), UI.blaettern(d), UI.neben(), UI.ziffer(n),
// UI.kurz(art), UI.kraut(), UI.pauseAuf(). Die Oberfläche meldet Wünsche mit SW.sende("ui", { was: "neu|laden|speichern|titel|nochmal|gespraech_ende", … }).
"use strict";
var UI = (function () {
  const U = { schirme: {}, lage: "titel", hochkant: false }, $ = id => document.getElementById(id), merk = new Map();
  let stapel = [], wurzel = null, fokus = null, schmutz = true, rede = null, blende = null, zeit = 0;
  const hat = n => typeof window[n] !== "undefined" && !!window[n], welt = () => typeof W !== "undefined" && W ? W : null;
  const ruhig = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---- kleine Helfer ----------------------------------------------------------------------------------------------------------------------
  function h(t, a, ...k) { const e = document.createElement(t); for (const n in a || {}) { const v = a[n]; if (v === undefined || v === null || v === false) continue; if (n === "an") e.addEventListener("click", v); else if (n === "klasse") e.className = v; else if (n === "html") e.innerHTML = v; else e.setAttribute(n, v === true ? "" : v); } for (const x of k.flat(Infinity)) if (x !== null && x !== undefined && x !== false) e.append(x); return e; }
  function txt(e, s) { if (merk.get(e) !== s) { merk.set(e, s); e.textContent = s; } }
  function stil(e, n, v) { const k = e.id + n; if (merk.get(k) !== v) { merk.set(k, v); e.style.setProperty(n, v); } }
  function zeig(e, an) { const k = e.id + "_z"; if (merk.get(k) !== an) { merk.set(k, an); e.classList.toggle("weg", !an); } }
  function klasse(e, n, an) { const k = e.id + "." + n; if (merk.get(k) !== an) { merk.set(k, an); e.classList.toggle(n, an); } }
  U.h = h;

  // ---- Zeichen (24 x 24, Strich) und das Halbe Holz ------------------------------------------------------------------------------------------
  const Z = {
    beutel: "M8 8c-3 3-4.5 6-4.5 9a4 4 0 004 4h9a4 4 0 004-4c0-3-1.5-6-4.5-9zM8 8L7 4h10l-1 4M7.5 8h9", tagebuch: "M5 4h11a3 3 0 013 3v13H8a3 3 0 01-3-3zM5 17a3 3 0 013-3h11M9 8h6M9 11h4", karte: "M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14", pause: "M8 5v14M16 5v14",
    koennen: "M5 20l8-8M10 5l9 9M13 4l7 7-3 3-7-7z", hand: "M8 13V6a1.5 1.5 0 013 0v5V4.5a1.5 1.5 0 013 0V11V6a1.5 1.5 0 013 0v8c0 4-2.5 7-6.5 7S5 18.5 4 15l-1-3a1.5 1.5 0 012.8-1L8 13", reden: "M4 5h16v11H11l-5 4v-4H4zM8 9h8M8 12h5", nehmen: "M12 3v10M8 9l4 4 4-4M5 15v5h14v-5", tuer: "M6 21V4h10v17M3 21h18M13 12v1",
    schlag: "M4 20L16 6l4-2-2 4L6 22M4 16l4 4", block: "M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6z", weg: "M4 12h12M12 7l5 5-5 5M4 7h4M4 17h4", kraut: "M12 21V10M12 14C7 14 5 11 5 6c5 0 7 3 7 8zM12 11c0-4 3-6 7-6 0 4-2 7-7 7", waffe: "M7 17L17 7l3-2-2 3L8 18zM5 15l4 4M3 21l3-3",
    oese: "M12 12m-7 0a7 7 0 1014 0a7 7 0 10-14 0M12 12m-3 0a3 3 0 106 0a3 3 0 10-6 0", luege: "M4 13c3-6 5 6 8 0s5 6 8 0", drohen: "M12 4v10M12 18v.6", gehen: "M5 12h12M13 7l5 5-5 5", vollbild: "M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5", zu: "M6 6l12 12M18 6L6 18",
    lernen: "M5 20l8-8M10 5l9 9M13 4l7 7-3 3-7-7z", kerbe: "M3 14l16-8 2 4-16 8zM8 11.5l1.6 3.2M11.5 9.8l1.6 3.2M15 8l1.6 3.2", ding: "M8 8c-3 3-4.5 6-4.5 9a4 4 0 004 4h9a4 4 0 004-4c0-3-1.5-6-4.5-9zM8 8L7 4h10l-1 4", regel: "M3 15c3-3 6 3 9 0s6 3 9 0M3 10c3-3 6 3 9 0s6 3 9 0", aufgabe: "M6 4h12v16l-6-4-6 4z", knoten: "M4 12h5M15 12h5M12 12m-3 0a3 3 0 106 0a3 3 0 10-6 0M10 10l4 4", warn: "M12 5v9M12 18v.6", geraet: "M7 8h10a4 4 0 014 4v3a2 2 0 01-3.6 1.2L16 14H8l-1.4 2.2A2 2 0 013 15v-3a4 4 0 014-4zM8 11v2M7 12h2M16 12v.1", pfeil: "M9 6l6 6-6 6"
  };
  function zeichen(n) { return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + (Z[n] || Z.oese) + '"/></svg>'; }
  U.zeichen = zeichen; U.bild = n => h("span", { klasse: "icon z-" + n, html: zeichen(n) });
  // Das Halbe Holz: ein längs gebrochenes Kerbholz, oben die Bruchkante, unten die Kerben. n = Zahl der Kerben
  U.holz = function (n, klasseName) {
    const B = 220; let oben = "M3 9"; for (let x = 3, i = 0; x < B - 3; i++) { const dx = 7 + SW.rausch(i, 3, 11) * 13, y = 3.5 + SW.rausch(i, 5, 12) * 4.5; x = Math.min(B - 3, x + dx); oben += "L" + x.toFixed(1) + " " + y.toFixed(1); }
    let k = ""; n = Math.min(n === undefined ? 9 : n, 24); for (let i = 0; i < n; i++) { const x = 18 + i * Math.min(13, (B - 40) / Math.max(1, n)); k += "M" + x + " 15.5l2.4-5 2.4 5"; }
    return h("span", { klasse: "holz " + (klasseName || ""), "aria-hidden": "true", html: '<svg viewBox="0 0 ' + B + ' 18" preserveAspectRatio="none"><path class="leib" d="' + oben + "L" + (B - 2) + " 15.5L3 15.5Z" + '"/><path d="' + k + '"/></svg>' });
  };

  // ---- Tastennamen je Gerät -------------------------------------------------------------------------------------------------------------------
  const TASTE = { handeln: ["E", "✕", "A"], ok: ["E", "✕", "A"], zurueck: ["Esc", "○", "B"], neben: ["X", "□", "X"], schlag: ["Linksklick", "□", "X"], schwer: ["halten / Strg", "△", "Y"], block: ["Rechtsklick", "L1", "LB"], weg: ["Leertaste", "○", "B"], ziehen: ["Q", "R3", "RS"], ziel: ["Tab", "R1", "RB"], kraut: ["H", "↑", "↑"], beutel: ["I", "←", "←"], tagebuch: ["J", "→", "→"], koennen: ["K", "CREATE", "VIEW"], karte: ["M", "↓", "↓"], pause: ["Esc", "OPTIONS", "MENU"], blatt: ["Tab", "L1 R1", "LB RB"] };
  U.taste = function (t) { if (STEU.modus === "touch") return ""; const q = TASTE[t]; return !q ? t : (STEU.modus === "pad" ? q[STEU.ps ? 1 : 2] : q[0]); };
  U.kbd = function (t) { const s = U.taste(t); return s ? h("kbd", {}, s) : null; };

  // ---- Zugriff auf die Daten: nur hier wird in REG und den Inhalten nachgeschlagen ----------------------------------------------------------------
  const D = U.D = {
    stand: () => welt() ? W.stand : null,
    gross: s => { s = String(s || ""); s = s.replace(/ae/g, "ä").replace(/oe/g, "ö").replace(/ue/g, "ü").replace(/_/g, " "); return s.charAt(0).toUpperCase() + s.slice(1); },
    reg: (n, ...a) => { try { return hat("REG") && typeof REG[n] === "function" ? REG[n](...a) : undefined; } catch (e) { console.warn("REG." + n, e); return undefined; } },
    ding(id) { const d = D.reg("ding", id) || (hat("DINGE") && DINGE[id]) || {}; return { id: id, name: d.name || D.gross(id), art: d.art || "sache", text: d.text || d.beschreibung || "", platz: d.platz || null, werte: d.werte || null, lesbar: !!(d.lesen || d.lesbar || /brief|buch|schrift/.test(d.art || "")), benutzbar: !!(d.benutzen || d.benutzbar || d.wirkung || /kraut|essen|trank/.test(d.art || "")), wert: d.wert || d.preis || 0 }; },
    name(id) { if (id === "du") return "du"; const n = D.reg("name", id); if (n) return n; const f = hat("LEUTE") && LEUTE[id]; return f && f.name ? f.name : D.gross(id); },
    kurzname(id) { return D.name(id).split(" ")[0]; },
    gegner(g) { return g.name || D.reg("name", g.art) || { torfkneifer: "Torfkneifer", riedhund: "Riedhund", jochochse: "Jochochse", losgaenger: "Losgänger", spatenleute: "Stecher", stecher: "Stecher", ausstand: "Ausstand", grosser_ausstand: "Der Große Ausstand" }[g.art] || D.gross(g.art); },
    koennen(id) { const l = D.koennenListe(); return l.find(k => k.id === id) || { id: id, name: D.gross(id), text: "" }; },
    koennenListe() { const s = D.stand(); let l = D.reg("koennen", s); if (!l && hat("KOENNEN")) l = Array.isArray(KOENNEN) ? KOENNEN : Object.keys(KOENNEN).map(k => Object.assign({ id: k }, KOENNEN[k])); return (l || []).map(k => ({ id: k.id, name: k.name || D.gross(k.id), text: k.text || "", lehrer: k.lehrer || null, lp: k.lp || 0, geld: k.geld || 0, preis: k.preis || "", kann: k.kann !== undefined ? !!k.kann : !!(s && s.kann && s.kann[k.id]) })); },
    aufgabe(id) { const a = D.reg("aufgabe", id) || (hat("AUFGABEN") && AUFGABEN[id]) || {}; return a.name || a.titel || D.gross(id); },
    kraut() { const s = D.stand(); if (!s) return null; const r = D.reg("heilmittel", s); if (r !== undefined) return r || null; for (const id in s.dinge || {}) if (s.dinge[id] > 0 && /kraut|heil/.test(D.ding(id).art)) return id; return null; },
    besucht(id) { const s = D.stand(); return !!(s && s.f && s.f["war." + id]) || !!gesehen[id]; },
    tageszeit(u) { return u < 4 ? "Nacht" : u < 7 ? "früher Morgen" : u < 11 ? "Morgen" : u < 14 ? "Mittag" : u < 17 ? "Nachmittag" : u < 21 ? "Abend" : "Nacht"; },
    zahl(n) { return ["keine", "eine", "zwei", "drei", "vier", "fünf", "sechs", "sieben", "acht", "neun", "zehn", "elf", "zwölf"][n] || String(n); },
    oesen(n) { return Math.abs(n) === 1 ? "eine Öse" : D.zahl(Math.abs(n)) + " Ösen"; },
    schulden() { const s = D.stand(), l = []; if (s) for (const k in s.schuld || {}) { const [von, an] = k.split(">"); if (s.schuld[k] > 0) l.push({ von: von, an: an, n: s.schuld[k] }); } return l; },
    versprechen() { const s = D.stand(), l = [], t = (D.reg("tagebuch", s) || {}).versprechen || []; if (s) for (const id in s.versprechen || {}) { const v = s.versprechen[id], q = t.find(x => x.id === id); l.push({ id: id, an: v.an, tag: v.tag, text: (q && q.text) || D.reg("versprechenText", id) || "Hand drauf: " + D.gross(id) + "." }); } return l; }
  };
  const gesehen = {};

  // ---- Der Stapel der Menüs ---------------------------------------------------------------------------------------------------------------------
  const oben = () => stapel[stapel.length - 1] || null;
  U.offen = () => stapel.length > 0 || !!rede || (!!blende && blende.zu) || U.hochkant;
  U.imSpiel = () => U.lage === "spiel" && !!welt();
  U.redet = () => !!rede; U.oben = () => oben() ? oben().art : "";
  U.oeffne = function (art, daten) {
    if (art === "umgefallen" || art === "schlafen") { daten = daten || {}; U.blende(daten.text || (art === "schlafen" ? "Du schläfst." : "Dir wird schwarz vor Augen."), daten.sekunden || 2.2, daten.dann); return; }
    if (!U.schirme[art]) { console.warn("UI: kein Schirm", art); return; }
    if (art === "titel") { stapel = []; U.lage = "titel"; rede = null; redeZeigen(); } else if (oben() && oben().art === art && art !== "lesen") { oben().daten = daten || oben().daten; schmutz = true; return; }
    stapel.push({ art: art, daten: daten || {}, z: {} }); schmutz = true; fokus = null; if (document.pointerLockElement) STEU.zeigerFangen(false);
  };
  U.zu = function (alle) { const o = oben(); if (alle) stapel = []; else stapel.pop(); if (o && o.daten && o.daten.dann && !alle) { try { o.daten.dann(); } catch (e) { console.error(e); } } schmutz = true; fokus = null; };
  U.neu = function () { schmutz = true; };                                 // der oberste Schirm wird neu gebaut (Fokus und Rollstand bleiben)
  U.spielen = function () { stapel = []; U.lage = "spiel"; schmutz = true; };   // Titel und Menüs weg, das Spiel läuft
  U.befehl = function (was, d) { SW.sende("ui", Object.assign({ was: was }, d || {})); };
  const REITER = ["beutel", "koennen", "tagebuch", "karte"]; U.REITER = REITER;
  U.kurz = function (n) {
    const o = oben(); if (blende) return;
    if (U.lage !== "spiel" || rede) { if (n === "pause" && o) U.zurueck(); return; }
    if (!o) { U.oeffne(n); return; } if (o.art === n) { U.zu(); return; } if (n === "pause") { U.zurueck(); return; }
    if (REITER.indexOf(o.art) >= 0 && REITER.indexOf(n) >= 0 && !o.daten.lehrer) { stapel.pop(); U.oeffne(n); }
  };
  U.pauseAuf = function () { if (U.imSpiel() && !stapel.length && !rede && !blende) U.oeffne("pause"); };

  function bauen() {
    schmutz = false; const o = oben(), k = $("schirm"), gleich = !!wurzel && !!o && wurzel.art === o.art, lage = gleich && fokus ? ziele().indexOf(fokus) : -1, r0 = wurzel && wurzel.querySelector(".rollt"), top = gleich && r0 ? r0.scrollTop : 0;
    wurzel = null; fokus = null; if (o) { try { wurzel = U.schirme[o.art](o.daten, o.z); } catch (e) { console.error("UI: Schirm " + o.art, e); wurzel = h("div", { klasse: "mitte" }, h("section", { klasse: "tafel" }, h("p", {}, "Das lässt sich gerade nicht zeigen."), h("button", { klasse: "knopf", "data-nav": "erst", type: "button", an: () => U.zu() }, "Zurück"))); } wurzel.art = o.art; }
    k.replaceChildren(...(wurzel ? [wurzel] : [])); k.dataset.art = o ? o.art : ""; k.classList.toggle("neu", !gleich);
    if (wurzel) { const l = ziele(), r2 = wurzel.querySelector(".rollt"); if (r2) r2.scrollTop = top; if (l.length && (STEU.modus === "pad" || document.body.classList.contains("tasten") || lage >= 0)) fokusAuf(lage >= 0 && l[lage] ? l[lage] : (l.find(e => e.dataset.nav === "erst") || l[0]), true); }
  }

  // ---- Bewegen, bestätigen, zurück (Tastatur und Controller) ------------------------------------------------------------------------------------
  function ziele() { const w = stapel.length ? wurzel : (rede ? $("rede") : null); return w ? [...w.querySelectorAll("[data-nav]:not([disabled])")].filter(e => e.offsetParent !== null) : []; }
  function fokusAuf(e, leise) { if (fokus) fokus.classList.remove("fokus"); fokus = e; if (e) { e.classList.add("fokus"); if (!leise && e.scrollIntoView) e.scrollIntoView({ block: "nearest", inline: "nearest" }); if (e.fokusFn) e.fokusFn(); } }
  U.fokusAuf = fokusAuf;
  U.nav = function (dx, dy) {
    if (schmutz) bauen(); const l = ziele(); if (!l.length) { if (dy) U.rollen(dy * 60); return; } document.body.classList.add("tasten"); if (!fokus || l.indexOf(fokus) < 0) { fokusAuf(l.find(e => e.dataset.nav === "erst") || l[0]); return; }
    if (dx && fokus.stellFn) { fokus.stellFn(dx); return; }                                             // Regler: links/rechts ändert den Wert
    const a = fokus.getBoundingClientRect(), ax = a.left + a.width / 2, ay = a.top + a.height / 2; let best = null, bw = 1e9;
    for (const e of l) { if (e === fokus) continue; const b = e.getBoundingClientRect(), bx = b.left + b.width / 2 - ax, by = b.top + b.height / 2 - ay, vor = dx ? bx * dx : by * dy, quer = dx ? Math.max(0, Math.max(b.top - a.bottom, a.top - b.bottom)) + Math.abs(by) * 0.25 : Math.max(0, Math.max(b.left - a.right, a.left - b.right)) + Math.abs(bx) * 0.25; if (vor < 4) continue; const w = vor + quer * 2.6; if (w < bw) { bw = w; best = e; } }
    if (!best && dy && !l.some(e => e !== fokus && e.closest(".rollt"))) best = dy > 0 ? l[0] : l[l.length - 1]; if (best) fokusAuf(best);
  };
  U.ok = function () {
    if (blende) return; if (schmutz) bauen();
    if (!stapel.length && rede) { if (rede.art !== "wahl") { redeWeiter(); return; } }
    else if (oben() && oben().z.ok) { oben().z.ok(); return; }
    const l = ziele(); if (!fokus || l.indexOf(fokus) < 0) { fokusAuf(l.find(e => e.dataset.nav === "erst") || l[0], true); if (!stapel.length && rede) { document.body.classList.add("tasten"); return; } } if (fokus) fokus.click();
  };
  U.zurueck = function () {
    if (blende) return; const o = oben();
    if (!o) { if (rede) { if (rede.art === "wahl") { const i = rede.wahl.findIndex(w => marken(w).indexOf("gehen") >= 0); if (i >= 0) redeWaehle(i); } else redeWeiter(); } return; }
    if (o.art === "titel" || o.art === "ausgang") return; if (o.z.zurueck) { o.z.zurueck(); return; } U.zu();
  };
  U.neben = function () { const o = oben(); if (o && o.z.neben) o.z.neben(); };
  U.blaettern = function (r) { const o = oben(); if (!o) return; if (o.z.blaettern) { o.z.blaettern(r); return; } const i = REITER.indexOf(o.art); if (i >= 0 && U.lage === "spiel" && !o.daten.lehrer) { stapel.pop(); U.oeffne(REITER[(i + r + REITER.length) % REITER.length]); } };
  U.rollen = function (d) { const e = wurzel && stapel.length ? wurzel.querySelector(".rollt") : null; if (e) e.scrollTop += d; };
  U.ziffer = function (n) { if (!stapel.length && rede && rede.art === "wahl" && n <= rede.wahl.length) redeWaehle(n - 1); else if (oben() && oben().z.ziffer) oben().z.ziffer(n); };
  U.kraut = function () { const s = D.stand(), id = D.kraut(); if (!s || U.offen()) return; if (!id) { U.meldung("Kein Kraut im Beutel.", "warn"); return; } D.reg("benutze", s, id); };

  // ---- Gespräch ---------------------------------------------------------------------------------------------------------------------------------
  const marken = w => Array.isArray(w.marken) ? w.marken : (w.marken ? String(w.marken).split(/[ ,]+/) : []);
  function fuelle(t) { const s = D.stand(); return String(t || "").replace(/\{name\}/g, s && s.name ? s.name : "Fremder").replace(/\{zahl\}/g, () => { let n = 0; for (const q of D.schulden()) if (q.von === "du") n += q.n; return D.gross(D.zahl(n)); }); }
  U.gespraech = function (sitzung, figur) { if (!sitzung) return; rede = { s: sitzung, figur: figur, art: "", zeile: null, vorher: null, wahl: null, n: 0, voll: false, el: null }; fokus = null; if (document.pointerLockElement) STEU.zeigerFangen(false); redeHole(); };
  function redeHole() {
    let d = null; try { d = rede.s.weiter(); } catch (e) { console.error("Gespräch", e); }
    if (!rede) return; if (!d || d.art === "ende") { const f = rede.figur; rede = null; redeZeigen(); U.befehl("gespraech_ende", { figur: f }); return; }
    if (d.art === "wahl") { if (!d.wahl || !d.wahl.length) { rede.art = ""; return redeHole(); } rede.art = "wahl"; rede.wahl = d.wahl; }
    else { rede.vorher = rede.zeile; rede.art = d.art; rede.zeile = { art: d.art, wer: d.wer, name: d.name || (d.wer ? D.kurzname(d.wer) : ""), text: fuelle(d.text) }; rede.n = ruhig() ? 1e6 : 0; rede.voll = false; rede.wahl = null; }
    redeZeigen();
  }
  function redeWeiter() { if (!rede || rede.art === "wahl") return; if (!rede.voll) { rede.n = 1e6; redeSchreib(); return; } redeHole(); }
  function redeWaehle(i) { if (!rede || rede.art !== "wahl" || !rede.wahl[i]) return; const w = rede.wahl[i]; if (marken(w).indexOf("hand") >= 0) STEU.stoss(0.5, 0.3, 120); rede.art = ""; try { rede.s.waehle(i); } catch (e) { console.error("Gespräch", e); } redeHole(); }
  function redeZeigen() {
    const k = $("rede"); fokus = stapel.length ? fokus : null; if (!rede) { k.replaceChildren(); zeig(k, false); return; }
    const z = rede.zeile, wahl = rede.art === "wahl", du = z && (z.wer === "du" || /^du$/i.test(z.name)), a = h("span"), b = h("span", { klasse: "rest" });
    const zeile = z ? [z.art === "regie" || !z.name ? null : h("h3", { klasse: du ? "du" : "" }, z.name), h("p", { klasse: "text" + (z.art === "regie" ? " regie" : "") + (wahl ? " vorher" : "") }, a, b)] : null;
    const MARKE = { hand: ["hand", "bindet"], luege: ["luege", "gelogen"], drohen: ["drohen", "Drohung"], koennen: ["koennen", "Können"], gehen: ["gehen", ""], zahlen: ["oese", "kostet"] };
    const liste = wahl ? h("ol", { klasse: "wahl" }, rede.wahl.map((w, i) => { const m = marken(w).filter(q => MARKE[q])[0], q = MARKE[m]; return h("li", {}, h("button", { klasse: "antwort" + (m ? " m-" + m : ""), "data-nav": i ? "ja" : "erst", type: "button", an: e => { e.stopPropagation(); redeWaehle(i); } }, h("i", { klasse: "nr" }, String(i + 1)), q ? U.bild(q[0]) : null, h("span", {}, fuelle(w.text)), q && q[1] ? h("em", {}, q[1]) : null)); })) : null;
    const fuss = wahl ? null : h("footer", {}, STEU.modus === "touch" ? "tippen" : [U.kbd("ok"), " weiter"]);
    const e = h("div", { klasse: "redebox" + (wahl ? " hatwahl" : "") + (STEU.einst.schrift === "gross" ? " gross" : ""), an: () => { if (rede && rede.art !== "wahl") redeWeiter(); } }, U.holz(0, "kante"), zeile, liste, fuss);
    rede.el = e; rede.a = a; rede.b = b; rede.sig = STEU.modus + STEU.ps + STEU.einst.schrift; k.replaceChildren(e); zeig(k, true); if (wahl) rede.n = 1e6; redeSchreib(true);
    if (wahl && (STEU.modus === "pad" || document.body.classList.contains("tasten"))) fokusAuf(e.querySelector("[data-nav]"), true);
  }
  function redeSchreib(zwang) { if (!rede || !rede.zeile || !rede.a) return; const t = rede.zeile.text, n = Math.min(t.length, Math.floor(rede.n)); if (!zwang && rede.gezeigt === n) return; rede.gezeigt = n; rede.a.textContent = t.slice(0, n); rede.b.textContent = t.slice(n); rede.voll = n >= t.length; rede.el.classList.toggle("fertig", rede.voll); }

  // ---- Blende: Umgefallen, Schlafen ---------------------------------------------------------------------------------------------------------------
  U.blende = function (text, sekunden, dann) { if (blende) return; blende = { t: 0, halt: sekunden || 2, dann: dann, zu: true, text: text }; const e = $("blende"); e.querySelector("p").textContent = text || ""; e.className = "an"; merk.delete("blende_z"); };
  function blendeTakt(dt) { if (!blende) return; blende.t += dt; const e = $("blende"), b = blende; if (b.t > 0.6 && !b.mitte) { b.mitte = true; e.classList.add("text"); if (b.dann) { try { b.dann(); } catch (f) { console.error(f); } } } if (b.t > 0.6 + b.halt && b.zu) { b.zu = false; e.className = "aus"; } if (b.t > 0.6 + b.halt + 0.9) { e.className = "weg"; blende = null; } }

  // ---- Meldungen nacheinander, Zurufe, Ortsname -----------------------------------------------------------------------------------------------------
  const wartend = [], laufend = []; let meldT = 0, letzteMeldung = "", letzteZeit = -9;
  U.meldung = function (text, art) { if (!text || (text === letzteMeldung && zeit - letzteZeit < 2.5)) return; letzteMeldung = text; letzteZeit = zeit; wartend.push({ text: text, art: art || "" }); if (wartend.length > 8) wartend.shift(); };
  function meldungenTakt(dt) {
    meldT -= dt; const k = $("meldungen"); for (let i = laufend.length - 1; i >= 0; i--) { const m = laufend[i]; m.t -= dt; if (m.t < 0.4 && !m.geht) { m.geht = true; m.el.classList.add("geht"); } if (m.t <= 0) { m.el.remove(); laufend.splice(i, 1); } }
    if (wartend.length && laufend.length < 3 && meldT <= 0 && !blende) { const m = wartend.shift(), ic = { lernen: "lernen", kerbe: "kerbe", tagebuch: "tagebuch", ding: "ding", geld: "oese", regel: "regel", aufgabe: "aufgabe", hand: "hand", warn: "warn", geraet: "geraet", knoten: "knoten" }[m.art]; m.el = h("div", { klasse: "meldung a-" + (m.art || "text") }, ic ? U.bild(ic) : null, h("span", {}, m.text)); m.t = 3.4 + m.text.length * 0.03; k.append(m.el); laufend.push(m); meldT = 0.55; }
  }
  const rufe = [];
  function zuruf(wer, text) { const k = $("zurufe"); while (rufe.length > 1) rufe.shift().el.remove(); const r = { t: 3 + text.length * 0.045, el: h("p", {}, wer ? h("b", {}, wer + ": ") : null, text) }; k.append(r.el); rufe.push(r); }
  function zurufeTakt(dt) { for (let i = rufe.length - 1; i >= 0; i--) { rufe[i].t -= dt; if (rufe[i].t <= 0) { rufe[i].el.remove(); rufe.splice(i, 1); } } }
  function ortsname(name, klein) { const e = $("ortsname"); e.replaceChildren(h("b", {}, name), U.holz(5), klein ? h("i", {}, klein) : ""); e.classList.remove("an"); void e.offsetWidth; e.classList.add("an"); }
  U.ortsname = ortsname;

  function zuhoeren() {
    const H = SW.hoere, n = v => v === undefined ? 1 : v;
    H("meldung", d => U.meldung(d.text, d.art)); H("ruft", d => zuruf(d.name || (d.figur ? D.kurzname(d.figur) : ""), fuelle(d.text)));
    H("gegend", d => { if (d.id) { gesehen[d.id] = 1; const s = D.stand(); if (s && s.f && !s.f["war." + d.id]) { try { if (hat("BED")) BED.wirke("+war." + d.id, s); } catch (e) {} } } if (d.name && U.lage === "spiel") ortsname(d.name, d.klein); });
    H("karte", d => { const r = hat("ORTE") && ORTE.RAEUME && ORTE.RAEUME[d.nach]; if (r && r.name && U.lage === "spiel") ortsname(r.name); });
    H("nehmen", d => U.meldung(D.ding(d.ding).name + (n(d.n) > 1 ? " (" + d.n + ")" : ""), "ding")); H("verlieren", d => U.meldung("Abgegeben: " + D.ding(d.ding).name + (n(d.n) > 1 ? " (" + d.n + ")" : ""), "ding"));
    H("geld", d => { if (d.n) U.meldung((d.n > 0 ? "+ " : "− ") + D.oesen(d.n), "geld"); });
    H("lernen", d => U.meldung("Du hast gelernt: " + D.koennen(d.id).name, "lernen")); H("lernpunkt", d => U.meldung(n(d.n) > 1 ? D.gross(D.zahl(d.n)) + " Lernpunkte" : "Ein Lernpunkt", "lernen"));
    H("regel", d => U.meldung("Flussrecht: Regel " + d.nr + " begriffen", "regel")); H("tagebuch", () => U.meldung("Tagebuch", "tagebuch"));
    H("aufgabe", d => U.meldung((d.status === 2 ? "Erledigt: " : d.status === 3 ? "Gescheitert: " : "Neue Aufgabe: ") + D.aufgabe(d.id), "aufgabe"));
    H("schuld", d => { if (d.von !== "du" && d.an !== "du") return; const wer = D.kurzname(d.von === "du" ? d.an : d.von), neu = d.neu === undefined ? (d.alt || 0) + (d.n || 0) : d.neu, alt = d.alt || 0, diff = Math.abs(neu - alt) || Math.abs(d.n || 0); if (d.von === "du") U.meldung(neu > alt ? "Kerbe: " + wer + ", " + D.oesen(diff) : (neu <= 0 ? "Beglichen: " + wer : "Abgezahlt: " + wer + ", " + D.oesen(diff)), "kerbe"); else U.meldung(neu > alt ? wer + " schuldet dir " + D.oesen(diff) : wer + " hat gezahlt", "kerbe"); });
    H("versprechen", d => { const v = D.versprechen().find(q => q.id === d.id); U.meldung(d.was === "neu" ? "Hand drauf. Das bindet" + (v ? ": " + D.kurzname(v.an) : "") + "." : d.was === "erfuellt" ? "Versprechen gehalten." : "Versprechen gebrochen.", d.was === "neu" ? "hand" : "knoten"); });
    H("gespeichert", () => { U.meldung("Gespeichert", "tagebuch"); schmutz = true; });
    H("lesen", d => U.oeffne("lesen", d)); H("handel", d => U.oeffne("handel", { haendler: d.id || d.haendler }));
    H("schlafen", d => U.blende(d.text || (d.bis !== undefined && d.bis >= 12 ? "Du schläfst bis zum Abend." : "Du schläfst bis zum Morgen."), 2));
    H("stand", () => { if (stapel.length) schmutz = true; }); H("einst", d => { if (d.k === "schrift" && rede) redeZeigen(); if (hat("TON") && TON.laut && /^(musik|umgebung|geraeusche)$/.test(d.k)) { try { TON.laut(d.k, d.v); } catch (e) {} } });
  }

  // ---- Anzeigen im Spiel, einmal je Bild ---------------------------------------------------------------------------------------------------------------
  const RICHTUNG = [["N", -Math.PI / 2, 1], ["NO", -Math.PI / 4, 0], ["O", 0, 1], ["SO", Math.PI / 4, 0], ["S", Math.PI / 2, 1], ["SW", Math.PI * 0.75, 0], ["W", Math.PI, 1], ["NW", -Math.PI * 0.75, 0]];
  let band = null, kraftT = 0, schnurSig = null, nahSig = "", zeitSig = "", knopfSig = "", offeneMarke = null, bandB = 0;
  function kompass(w) {
    const k = $("kompassBand"); if (!band) { band = { r: RICHTUNG.map(q => { const e = h("span", { klasse: q[2] ? "haupt" : "neben" }, q[0]); k.append(e); return e; }), orte: [], weg: h("span", { klasse: "ort ziel" }, h("i")) }; k.append(band.weg); bandB = 0; }
    if (!bandB) bandB = k.clientWidth || 300; const gier = w.kamera && typeof w.kamera.gier === "number" ? w.kamera.gier : w.spieler.blick, halb = bandB / 2, FELD = Math.PI * 0.6;
    const setz = (e, a) => { const d = SW.winkel(a - gier), an = Math.abs(d) < FELD; if (e.an !== an) { e.an = an; e.style.display = an ? "" : "none"; } if (an) { e.style.transform = "translateX(" + (d / FELD * halb).toFixed(1) + "px) translateX(-50%)"; e.style.opacity = (1 - Math.pow(Math.abs(d) / FELD, 3)).toFixed(2); } return d; };
    for (let i = 0; i < 8; i++) setz(band.r[i], RICHTUNG[i][1]);
    const sp = w.spieler, aussen = w.karte === "aussen", l = []; if (aussen && hat("ORTE")) for (const g of ORTE.GEGENDEN || []) { if (!g.r || !D.besucht(g.id)) continue; const d = Math.hypot(g.x - sp.x, g.z - sp.z); if (d > g.r * 0.8 && d < 170) l.push([g.name, Math.atan2(g.z - sp.z, g.x - sp.x), d]); }
    while (band.orte.length < l.length) { const e = h("span", { klasse: "ort" }, h("i"), h("b")); k.append(e); band.orte.push(e); }
    let naechst = null, nw = 0.22; band.orte.forEach((e, i) => { const q = l[i]; if (!q) { if (e.an !== false) { e.an = false; e.style.display = "none"; } return; } const d = Math.abs(setz(e, q[1])); txt(e.lastChild, q[0]); if (d < nw) { nw = d; naechst = e; } }); band.orte.forEach(e => { const z = e === naechst; if (e.zeigt !== z) { e.zeigt = z; e.classList.toggle("zeigt", z); } });
    // Wegweiser: wohin das Tagebuch gerade schickt
    const ww = STEU.einst.wegweiser ? D.reg("wegweiser", w.stand) : null, e = band.weg, t = $("wegweiser");
    if (ww && ww.name) { let a = null; if (aussen && (ww.karte === undefined || ww.karte === "aussen") && typeof ww.x === "number") a = Math.atan2(ww.z - sp.z, ww.x - sp.x); if (a !== null && Math.hypot(ww.x - sp.x, ww.z - sp.z) > 6) setz(e, a); else if (e.an !== false) { e.an = false; e.style.display = "none"; } txt(t, ww.name); } else { if (e.an !== false) { e.an = false; e.style.display = "none"; } txt(t, ""); }
  }
  function gestirn(uhr) {
    const tag = uhr >= 6 && uhr < 20, p = tag ? (uhr - 6) / 14 : ((uhr + 4) % 24) / 10, x = 4 + p * 28, y = 19 - Math.sin(p * Math.PI) * 13;
    return '<svg viewBox="0 0 36 24" aria-hidden="true"><path class="bogen" d="M3 20h30"/>' + (tag ? '<circle class="sonne" cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="3.6"/>' : '<path class="mond" d="M' + (x + 2.6).toFixed(1) + " " + (y - 3.4).toFixed(1) + 'a4 4 0 100 6.8a3.4 3.4 0 010-6.8z"/>') + "</svg>";
  }
  function schnur(s) {
    const sch = D.schulden().filter(q => q.von === "du"), ver = D.versprechen(), sig = JSON.stringify([sch, ver.map(v => v.id), STEU.modus]); if (sig === schnurSig) return; schnurSig = sig; const k = $("schnur"); offeneMarke = null;
    const zettel = h("p", { klasse: "zettel weg" }), zeige = (e, t) => { if (offeneMarke === e) { offeneMarke = null; zettel.classList.add("weg"); return; } offeneMarke = e; zettel.textContent = t; zettel.classList.remove("weg"); };
    const teile = [...sch.map(q => { const kerben = Math.min(q.n, 12); let p = ""; for (let i = 0; i < kerben; i++) p += "M3 " + (7 + i * 2.6).toFixed(1) + "h4"; const e = h("button", { klasse: "haelfte", type: "button", tabindex: "-1", "aria-label": "Schuld bei " + D.kurzname(q.an), html: '<svg viewBox="0 0 12 44"><path d="M6 0v4"/><path class="leib" d="M3 4l1.5-.8L7 4.4l2-.6V' + (10 + kerben * 2.6).toFixed(1) + "l-2.5 1.4L3 " + (9.5 + kerben * 2.6).toFixed(1) + 'z"/><path d="' + p + '"/></svg>' }); e.addEventListener("click", () => zeige(e, "Du schuldest " + D.kurzname(q.an) + " " + D.oesen(q.n) + ".")); return e; }),
      ...ver.map(v => { const e = h("button", { klasse: "knoten", type: "button", tabindex: "-1", "aria-label": "Versprechen", html: '<svg viewBox="0 0 12 44"><path d="M6 0v5M6 13v9"/><circle cx="6" cy="9" r="3.6"/><path d="M3.6 7l4.8 4"/></svg>' }); e.addEventListener("click", () => zeige(e, v.text + (v.an ? " (" + D.kurzname(v.an) + (v.tag ? ", Tag " + v.tag : "") + ")" : ""))); return e; })];
    k.replaceChildren(zettel, h("div", { klasse: "strang" }, teile)); k.classList.toggle("leer", !teile.length);
  }
  function anzeigen(dt) {
    const w = welt(), an = U.lage === "spiel" && !!w && !!w.spieler && !stapel.length && !(blende && blende.zu); zeig($("anzeige"), an); zeig($("touch"), an && !rede && STEU.modus === "touch"); if (!an) return;
    const sp = w.spieler, s = w.stand || {}, gefahr = STEU.gefahr(), kampf = gefahr || !!sp.gezogen; klasse(document.body, "imGespraech", !!rede); klasse(document.body, "imKampf", kampf);
    // Zeit, Ösen
    const uhr = typeof s.uhr === "number" ? s.uhr : 12, zs = Math.floor(uhr * 4) + "_" + s.tag; if (zs !== zeitSig) { zeitSig = zs; $("gestirn").innerHTML = gestirn(uhr); txt($("zeitText"), "Tag " + (s.tag || 1) + " · " + D.tageszeit(uhr)); } txt($("oesenZahl"), String(s.geld || 0));
    kompass(w);
    // Leben und Ausdauer: nur zeigen, wenn es darauf ankommt
    const lm = sp.lebenMax || 100, am = sp.ausdauerMax || 100, wichtig = kampf || sp.leben < lm - 0.5 || sp.ausdauer < am * 0.97; kraftT = wichtig ? 2.5 : kraftT - dt; klasse($("kraft"), "an", kraftT > 0);
    stil($("leben"), "--p", (Math.max(0, sp.leben) / lm * 100).toFixed(1) + "%"); stil($("ausdauer"), "--p", (Math.max(0, sp.ausdauer) / am * 100).toFixed(1) + "%"); klasse($("leben"), "knapp", sp.leben <= lm * 0.3); klasse($("ausdauer"), "knapp", !!sp.atemlos);
    // Hinweis an der Figur oder am Ding
    const nah = rede ? null : w.nah, e = $("nah"); zeig(e, !!nah);
    if (nah) { const sig = nah.text + STEU.modus + STEU.ps; if (sig !== nahSig) { nahSig = sig; e.replaceChildren(...[U.kbd("handeln"), h("span", {}, nah.text || "Ansehen")].filter(Boolean)); } const p = hat("BILD") && BILD.schirm ? BILD.schirm(nah.x, (nah.y || 0) + (nah.art === "leute" ? 2.05 : nah.art === "tuer" ? 1.7 : 0.75), nah.z) : null, B = innerWidth, H2 = innerHeight; let x = B / 2, y = H2 * 0.68; if (p && p.vorn) { x = SW.klemme(p.x * B, 90, B - 90); y = SW.klemme(p.y * H2, 70, H2 - 96); } e.style.transform = "translate(" + x.toFixed(0) + "px," + y.toFixed(0) + "px) translate(-50%,-100%)"; }
    // anvisierter Gegner
    const g = w.ziel && w.ziel.leben > 0 ? w.ziel : null, ze = $("ziel"); zeig(ze, !!g);
    if (g) { txt($("zielName"), D.gegner(g)); stil($("zielLeben"), "--p", (Math.max(0, g.leben) / (g.lebenMax || g.leben || 1) * 100).toFixed(1) + "%"); const p = hat("BILD") && BILD.schirm ? BILD.schirm(g.x, (g.y || 0) + (g.hoch || 2.1), g.z) : null; if (p && p.vorn) { ze.style.transform = "translate(" + (p.x * innerWidth).toFixed(0) + "px," + SW.klemme(p.y * innerHeight, 60, innerHeight - 60).toFixed(0) + "px) translate(-50%,-100%)"; ze.style.opacity = "1"; } else ze.style.opacity = "0"; }
    schnur(s);
    // Fingerknöpfe: im Frieden Handeln und Waffe, im Kampf die Kampfknöpfe
    if (STEU.modus === "touch") { const ic = nah ? (nah.art === "leute" ? "reden" : nah.art === "tuer" ? "tuer" : "nehmen") : "hand", kr = D.kraut(), n = kr && s.dinge ? s.dinge[kr] || 0 : 0, ks = ic + kampf + n + !!nah; if (ks !== knopfSig) { knopfSig = ks; $("kHandeln").querySelector(".icon").innerHTML = zeichen(ic); $("kHandeln").classList.toggle("leer", !nah); $("krautZahl").textContent = n ? String(n) : ""; $("kKraut").classList.toggle("leer", !n); $("knoepfe").classList.toggle("kampf", kampf); } }
  }

  // ---- Vollbild, Querformat ----------------------------------------------------------------------------------------------------------------------------
  // Querformat: der Browser erlaubt das Festhalten nur im Vollbild; hilft auch, wenn am Handy die automatische Drehung aus ist
  function querhalten() { try { if (STEU.touchGeraet() && screen.orientation && screen.orientation.lock) { const p = screen.orientation.lock("landscape"); if (p && p.catch) p.catch(() => {}); } } catch (e) {} }
  function vollbildAn() { const d = document; if (d.fullscreenElement) return querhalten(); if (!d.documentElement.requestFullscreen) return; try { const p = d.documentElement.requestFullscreen({ navigationUI: "hide" }); if (p && p.then) p.then(querhalten).catch(() => {}); } catch (e) {} }
  U.vollbild = function () { if (document.fullscreenElement) document.exitFullscreen(); else vollbildAn(); };
  U.vollbildBeiHandy = function () { if (STEU.touchGeraet() && document.fullscreenEnabled && !document.fullscreenElement) vollbildAn(); };

  // ---- Start und Takt -------------------------------------------------------------------------------------------------------------------------------------
  let geraetSig = "";
  U.takt = function (dt) {
    dt = Math.min(dt || 0.016, 0.1); zeit += dt;
    const hoch = innerHeight > innerWidth * 1.05 && STEU.touchGeraet(); if (hoch && !U.hochkant) U.pauseAuf(); U.hochkant = hoch; zeig($("drehen"), hoch);
    const gs = STEU.modus + STEU.ps; if (gs !== geraetSig) { geraetSig = gs; if (stapel.length) schmutz = true; if (rede && rede.sig !== gs + STEU.einst.schrift) redeZeigen(); }
    if (schmutz) bauen(); const o = oben(); if (o && o.z.takt) o.z.takt(dt);
    if (rede && !stapel.length && !rede.voll && rede.art !== "wahl") { rede.n += dt * 95; redeSchreib(); } zeig($("rede"), !!rede && !stapel.length);
    blendeTakt(dt); meldungenTakt(dt); zurufeTakt(dt); anzeigen(dt);
  };
  U.start = function () {
    for (const [id, n] of [["kHandeln", "hand"], ["kWaffe", "waffe"], ["kSchlag", "schlag"], ["kBlock", "block"], ["kWeg", "weg"], ["kKraut", "kraut"], ["kBeutel", "beutel"], ["kTagebuch", "tagebuch"], ["kKarte", "karte"], ["kPause", "pause"], ["oesen", "oese"]]) $(id).querySelector(".icon").innerHTML = zeichen(n);
    [["kBeutel", "beutel"], ["kTagebuch", "tagebuch"], ["kKarte", "karte"], ["kPause", "pause"]].forEach(([i, t]) => $(i).addEventListener("click", () => U.kurz(t)));
    $("kQuer").addEventListener("click", vollbildAn); $("nah").addEventListener("pointerdown", e => { e.preventDefault(); STEU.druecke("handeln"); });
    document.addEventListener("mousemove", e => { if (Math.abs(e.movementX) + Math.abs(e.movementY) > 1) document.body.classList.remove("tasten"); }); document.addEventListener("fullscreenchange", () => { schmutz = true; }); window.addEventListener("resize", () => { bandB = 0; schmutz = schmutz || !!stapel.length; });
    zuhoeren(); document.body.dataset.schrift = STEU.einst.schrift;
  };
  return U;
})();
