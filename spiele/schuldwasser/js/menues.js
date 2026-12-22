// menues.js — alles über dem Spielbild, Teil 2: die Schirme. Titel, Neues Spiel, Laden und Speichern, Einstellungen, Steuerung, Pause,
// Beutel, Handel, Können, Tagebuch, Karte, Lesen, Ausgang. Setzt oberflaeche.js (UI) und steuerung.js (STEU) voraus.
// Jeder Schirm ist eine Funktion UI.schirme[art](daten, z) → Element; z gehört dem Schirm (Auswahl, Seite, eigene Tasten: z.ok, z.zurueck,
// z.neben, z.blaettern, z.ziffer). Der Stand wird nur über REG.* geändert; gelesen wird über UI.D (ein Ort für alle Nachschlagewege).
"use strict";
(function () {
  const U = UI, h = U.h, D = U.D, S = U.schirme, bild = U.bild, kbd = U.kbd;
  const hat = n => typeof window[n] !== "undefined" && !!window[n];

  // ---- Bausteine ------------------------------------------------------------------------------------------------------------------------------
  function knopf(t, fn, o) { o = o || {}; return h("button", { klasse: "knopf " + (o.k || ""), "data-nav": o.erst ? "erst" : "ja", type: "button", disabled: o.aus, an: e => { e.stopPropagation(); fn(); } }, o.bild ? bild(o.bild) : null, h("span", {}, t), o.klein ? h("small", {}, o.klein) : null, o.taste ? kbd(o.taste) : null); }
  function zuKnopf() { return STEU.modus === "pad" ? null : h("button", { klasse: "zu", type: "button", "aria-label": "Schließen", an: () => U.zurueck(), html: U.zeichen("zu") }); }
  function fuss(...l) { const t = l.filter(q => q && U.taste(q[0])).map(q => h("span", {}, kbd(q[0]), q[1])); return t.length ? h("footer", { klasse: "tasten" }, t) : null; }
  const NAMEN = { beutel: "Beutel", koennen: "Können", tagebuch: "Tagebuch", karte: "Karte" };
  function reiter(aktiv) { return h("nav", { klasse: "reiter" }, U.REITER.map(r => h("button", { klasse: r === aktiv ? "an" : "", type: "button", an: () => U.kurz(r) }, bild(r), h("span", {}, NAMEN[r]), STEU.modus === "maus" ? kbd(r) : null))); }
  // Tafel: Brett (dunkel) oder Blatt (Papier). kopf = Titel oder Reiter
  function tafel(klasse, kopf, inhalt, unten, rechts) { return h("div", { klasse: "mitte" }, h("section", { klasse: "tafel " + klasse }, h("header", {}, typeof kopf === "string" ? h("h2", {}, kopf) : kopf, rechts ? h("div", { klasse: "kopfrechts" }, rechts) : null, zuKnopf()), inhalt, unten || null)); }
  const oesen = n => h("span", { klasse: "oesen" }, bild("oese"), h("b", {}, String(n)));
  const zeitText = e => "Tag " + (e.tag || 1) + (typeof e.uhr === "number" ? ", " + D.tageszeit(e.uhr) : "");
  const dauer = s => { const m = Math.round((s || 0) / 60); return m < 60 ? m + " min" : Math.floor(m / 60) + " h " + (m % 60) + " min"; };

  // ---- Spielstände -----------------------------------------------------------------------------------------------------------------------------
  function speicher() { try { return window.localStorage; } catch (e) { return null; } }
  function plaetze() {
    let l = null; try { l = hat("STAND") && STAND.plaetze ? STAND.plaetze(speicher()) : null; } catch (e) { console.warn(e); }
    const r = []; if (Array.isArray(l)) l.forEach((p, i) => { if (p) r.push(Object.assign({ platz: p.platz !== undefined ? p.platz : i + 1 }, p)); }); else if (l) for (const k in l) if (l[k]) r.push(Object.assign({ platz: /^\d+$/.test(k) ? +k : k }, l[k]));
    return r.filter(p => !p.leer);
  }
  function platzText(p) { return [p.name, zeitText(p), p.gegend || p.ort && p.ort.name, p.gespielt ? dauer(p.gespielt) : null].filter(q => q && typeof q === "string").join(" · "); }
  function laden(p) { U.spielen(); U.befehl("laden", { platz: p }); }

  // ---- Titel ------------------------------------------------------------------------------------------------------------------------------------
  S.titel = function () {
    const pl = plaetze(), letzter = pl.slice().sort((a, b) => (b.zeit || 0) - (a.zeit || 0) || (a.platz === "auto" ? -1 : 1))[0], l = [];
    if (letzter) l.push(knopf("Weiter", () => { U.vollbildBeiHandy(); laden(letzter.platz); }, { erst: true, klein: platzText(letzter) }));
    l.push(knopf("Neues Spiel", () => { U.vollbildBeiHandy(); U.oeffne("neu"); }, { erst: !letzter }), knopf("Laden", () => U.oeffne("laden"), { aus: !pl.length }), knopf("Einstellungen", () => U.oeffne("einst")));
    if (document.fullscreenEnabled && STEU.touchGeraet()) l.push(knopf(document.fullscreenElement ? "Vollbild verlassen" : "Vollbild", U.vollbild));
    l.push(h("a", { klasse: "knopf leise", "data-nav": "ja", href: "../../index.html" }, "‹ Alle Spiele"));
    return h("div", { klasse: "titel" }, h("header", {}, h("h1", {}, "Schuldwasser"), U.holz(9), h("p", {}, "Wer schuldet, den trägt das Wasser nicht.")), h("nav", {}, l));
  };

  // ---- Neues Spiel: Name und Gestalt ---------------------------------------------------------------------------------------------------------------
  const VORNAMEN = { a: ["Ansgar", "Hinnerk", "Tjark", "Merten", "Detlef", "Ocke"], b: ["Wiebke", "Almut", "Frauke", "Geske", "Tomke", "Heilwig"] };
  S.neu = function (d, z) {
    if (!z.gestalt) { z.gestalt = "a"; z.nr = Math.floor(Math.random() * 6); z.name = ""; }
    const vorschlag = () => VORNAMEN[z.gestalt][z.nr % 6], feld = h("input", { type: "text", maxlength: "14", placeholder: vorschlag(), value: z.name, "aria-label": "Name", autocomplete: "off", spellcheck: "false", "data-nav": "ja" });
    feld.addEventListener("input", () => { z.name = feld.value; }); feld.addEventListener("click", e => e.stopPropagation());
    const waehle = g => { if (z.gestalt !== g) { z.gestalt = g; U.befehl("gestalt", { gestalt: g }); U.neu(); } }, los = () => { const n = (z.name || "").trim().replace(/[<>{}]/g, "") || vorschlag(); U.spielen(); U.befehl("neu", { name: n, gestalt: z.gestalt }); };
    return h("div", { klasse: "titel neu" }, h("header", {}, h("h2", {}, "Wer kommt den Hohlweg herunter?"), U.holz(3)),
      h("section", { klasse: "neufeld" },
        h("div", { klasse: "zeile" }, h("label", {}, "Name"), feld, knopf("anderer", () => { z.nr++; z.name = ""; U.neu(); }, { k: "klein" })),
        h("div", { klasse: "zeile" }, h("label", {}, "Gestalt"), h("div", { klasse: "paar" }, knopf("Tagelöhner", () => waehle("a"), { k: z.gestalt === "a" ? "an" : "" }), knopf("Tagelöhnerin", () => waehle("b"), { k: z.gestalt === "b" ? "an" : "" }))),
        h("p", { klasse: "leise" }, "Ein Bündel, ein stumpfes Brotmesser, drei Ösen fürs Übersetzen. Bis Monatsende nimmt der Deichbau in Nordhagen noch Leute."),
        h("nav", { klasse: "quer" }, knopf("Zurück", () => U.zu(), { k: "leise", taste: "zurueck" }), knopf("Zur Fähre", los, { erst: true, k: "gross" }))));
  };

  // ---- Laden und Speichern ---------------------------------------------------------------------------------------------------------------------------
  function platzListe(art, z) {
    const pl = plaetze(), namen = art === "laden" ? ["auto", 1, 2, 3] : [1, 2, 3];
    return h("nav", { klasse: "plaetze" }, namen.map((n, i) => { const p = pl.find(q => String(q.platz) === String(n)), frage = z.frage === n; return h("button", { klasse: "knopf platz" + (p ? "" : " leer") + (frage ? " frage" : ""), "data-nav": i ? "ja" : "erst", type: "button", disabled: art === "laden" && !p, an: () => { if (art === "laden") laden(n); else if (p && !frage) { z.frage = n; U.neu(); } else { z.frage = null; U.befehl("speichern", { platz: n }); U.neu(); } } }, h("b", {}, n === "auto" ? "Zuletzt" : "Platz " + n), h("span", {}, frage ? "Überschreiben? Noch einmal drücken." : (p ? platzText(p) : "leer"))); }));
  }
  S.laden = (d, z) => tafel("brett schmal", "Laden", platzListe("laden", z), fuss(["ok", "laden"], ["zurueck", "zurück"]));
  S.speichern = (d, z) => tafel("brett schmal", "Speichern", platzListe("speichern", z), fuss(["ok", "speichern"], ["zurueck", "zurück"]));

  // ---- Einstellungen -----------------------------------------------------------------------------------------------------------------------------------
  S.einst = function () {
    const E = STEU.einst, G = { auto: "automatisch", schoen: "schön", sparsam: "sparsam" }, proz = v => Math.round(v * 100) + " %";
    const zeile = (name, wert, stell) => { const e = h("button", { klasse: "schalter", "data-nav": "ja", type: "button", an: () => stell(0) }, h("span", {}, name), h("b", {}, h("i", { klasse: "pf", an: ev => { ev.stopPropagation(); stell(-1); } }, "‹"), h("em", {}, wert), h("i", { klasse: "pf", an: ev => { ev.stopPropagation(); stell(1); } }, "›"))); e.stellFn = stell; return e; };
    const regler = (name, k, a, b, schritt) => zeile(name, proz(E[k]), r => { let v = E[k] + (r || 1) * schritt; if (!r && v > b + 1e-6) v = a; v = Math.round(Math.max(a, Math.min(b, v)) * 100) / 100; if (v !== E[k]) { STEU.stelle(k, v); U.neu(); } });
    const schalter = (name, k, dann) => zeile(name, E[k] ? "an" : "aus", () => { STEU.stelle(k, !E[k]); if (dann) dann(); U.neu(); });
    const wahl = (name, k, werte, texte) => zeile(name, texte[E[k]] || E[k], r => { const i = werte.indexOf(E[k]); STEU.stelle(k, werte[(i + (r || 1) + werte.length) % werte.length]); if (k === "schrift") document.body.dataset.schrift = E[k]; U.neu(); });
    const l = [regler("Maus", "maus", 0.3, 2, 0.1), regler("Stock und Wischen", "stock", 0.3, 2, 0.1), schalter("Hoch und runter umkehren", "umkehren"), schalter("Kamera zieht nach", "nachziehen"), schalter("Rüttler", "ruettel", () => STEU.stoss(0.6, 0.6, 150)), wahl("Grafik", "grafik", ["auto", "schoen", "sparsam"], G),
      regler("Musik", "musik", 0, 1, 0.1), regler("Umgebung", "umgebung", 0, 1, 0.1), regler("Geräusche", "geraeusche", 0, 1, 0.1), wahl("Schrift im Gespräch", "schrift", ["normal", "gross"], { normal: "normal", gross: "groß" }), schalter("Wegweiser am Kompass", "wegweiser")];
    if (document.fullscreenEnabled) l.push(zeile("Vollbild", document.fullscreenElement ? "an" : "aus", U.vollbild)); l[0].dataset.nav = "erst";
    return tafel("brett einst", "Einstellungen", h("div", { klasse: "einstliste rollt" }, l), fuss(["zurueck", "zurück"]), knopf("Steuerung", () => U.oeffne("steuerung"), { k: "klein" }));
  };

  // ---- Steuerung -----------------------------------------------------------------------------------------------------------------------------------------
  S.steuerung = function (d, z) {
    if (z.r === undefined) z.r = STEU.modus === "pad" ? 2 : (STEU.modus === "touch" ? 1 : 0); z.blaettern = r => { z.r = (z.r + r + 3) % 3; U.neu(); };
    const T = [["Laufen", "W A S D oder Pfeile", "linker Daumen, überall links", "linker Stock"], ["Rennen", "Umschalt halten", "Stock bis über den Rand ziehen", "L3 drücken"], ["Umsehen", "Maus (Klick fängt den Zeiger)", "rechte Bildhälfte wischen", "rechter Stock"], ["Abstand der Kamera", "Mausrad", "", ""],
      ["Reden, nehmen, Türen", "E", "großer Knopf", "✕"], ["Schlag", "Linksklick", "Klinge, kurz tippen", "□ oder R2"], ["Schwerer Schlag", "halten oder Strg + Klick", "Klinge halten", "△"], ["Blocken", "Rechtsklick halten", "Schild halten", "L1"], ["Ausweichen", "Leertaste", "Pfeil", "○ (✕, wenn Gegner wach sind)"],
      ["Waffe ziehen, wegstecken", "Q", "Messer", "R3"], ["Ziel wechseln", "Tab", "von selbst", "R1"], ["Heilkraut", "H", "Blatt", "↑"], ["Beutel, Tagebuch", "I, J", "oben rechts", "←, →"], ["Karte, Können", "M, K", "oben rechts, im Beutel", "↓, CREATE"], ["Im Gespräch", "E weiter, 1 bis 9 wählen", "tippen", "✕ weiter und wählen"], ["Pause", "Esc", "oben rechts", "OPTIONS"]], n = ["Tastatur und Maus", "Handy", "Controller"];
    const hinweis = ["Ohne gefangenen Zeiger dreht die rechte Maustaste die Kamera.", "Das Handy quer halten, am besten im Vollbild. Die Knöpfe erscheinen, sobald du den Bildschirm berührst.", "DualSense koppeln: CREATE und PS-Taste halten, bis das Licht schnell blinkt, dann in den Bluetooth-Einstellungen „DualSense Wireless Controller“ wählen und im Spiel eine Taste drücken. Xbox-Controller: dieselbe Lage der Tasten."][z.r];
    return tafel("brett steuer", "Steuerung", [h("nav", { klasse: "reiter klein" }, n.map((t, i) => h("button", { klasse: i === z.r ? "an" : "", "data-nav": i === z.r ? "erst" : "ja", type: "button", an: () => { z.r = i; U.neu(); } }, t))), h("div", { klasse: "rollt" }, h("dl", {}, T.filter(q => q[z.r + 1]).map(q => [h("dt", {}, q[0]), h("dd", {}, q[z.r + 1])])), h("p", { klasse: "leise" }, hinweis))], fuss(["blatt", "Gerät"], ["zurueck", "zurück"]));
  };

  // ---- Pause -----------------------------------------------------------------------------------------------------------------------------------------------
  S.pause = function (d, z) {
    const s = D.stand() || {}, sch = D.schulden().filter(q => q.von === "du"), summe = sch.reduce((a, q) => a + q.n, 0);
    const l = [knopf("Weiter", () => U.zu(), { erst: true, k: "gross", taste: "zurueck" }), knopf("Speichern", () => U.oeffne("speichern")), knopf("Laden", () => U.oeffne("laden"), { aus: !plaetze().length }), knopf("Einstellungen", () => U.oeffne("einst")), knopf("Steuerung", () => U.oeffne("steuerung")),
      knopf(z.frage ? "Wirklich? Noch einmal drücken." : "Zum Titel", () => { if (!z.frage) { z.frage = true; U.neu(); } else { U.befehl("titel"); U.oeffne("titel"); } }, { k: z.frage ? "frage" : "" })];
    const lage = h("aside", { klasse: "lage" }, h("h3", {}, s.name || ""), h("p", {}, zeitText(s) + "."), h("p", {}, sch.length ? sch.map(q => "Du schuldest " + D.kurzname(q.an) + " " + D.oesen(q.n) + ".").join(" ") : "Du schuldest niemandem etwas."), U.holz(summe, "gross"), D.versprechen().map(v => h("p", { klasse: "bund" }, bild("knoten"), v.text)), h("p", { klasse: "leise" }, oesen(s.geld || 0), " Ösen im Beutel"));
    return tafel("brett pause", "Pause", h("div", { klasse: "zwei" }, h("nav", {}, l), lage));
  };

  // ---- Beutel ------------------------------------------------------------------------------------------------------------------------------------------------
  const GRUPPEN = [["Waffen", /waffe/], ["Am Leib", /kleid|schuh|licht/], ["Kraut und Kost", /kraut|essen|trank|kost/], ["Geschriebenes", /brief|buch|schrift/], ["Allerlei", /./]];
  const WERT = { angriff: "Angriff", schutz: "Schutz", ausdauer: "Ausdauer", tempo: "Tempo", leben: "Leben", reichweite: "Reichweite", licht: "Licht", halt: "Halt", wucht: "Wucht", tritt: "Tritt" };
  const zahlText = n => (Math.round(n * 10) / 10).toString().replace(".", ",");
  function werteZeile(s) { const w = D.reg("werte", s) || {}; return Object.keys(w).filter(k => typeof w[k] === "number" && WERT[k]).map(k => h("span", {}, WERT[k] + " ", h("b", {}, zahlText(w[k])))); }
  function vergleich(d, s) {
    if (!d.werte) return null; const alt = d.platz && s.an && s.an[d.platz] && s.an[d.platz] !== d.id ? D.ding(s.an[d.platz]) : null, keys = Object.keys(Object.assign({}, d.werte, alt && alt.werte || {}));
    return h("ul", { klasse: "werte" }, keys.map(k => { const n = d.werte[k] || 0, diff = alt ? n - ((alt.werte || {})[k] || 0) : 0; return h("li", {}, (WERT[k] || D.gross(k)) + " " + (n > 0 ? "+" : "") + zahlText(n), alt && diff ? h("em", { klasse: diff > 0 ? "gut" : "warn" }, (diff > 0 ? "▲ " : "▼ ") + zahlText(Math.abs(diff))) : null); }), alt ? h("li", { klasse: "leise" }, "statt: " + alt.name) : null);
  }
  S.beutel = function (d, z) {
    const s = D.stand() || { dinge: {}, an: {} }, ids = Object.keys(s.dinge || {}).filter(id => s.dinge[id] > 0), an = id => Object.keys(s.an || {}).find(p => s.an[p] === id), info = h("div", { klasse: "info" }), reihen = {};
    const tun = id => { const q = D.ding(id), p = an(id); if (p) D.reg("ablegen", s, p); else if (q.platz) D.reg("anlegen", s, id); else if (q.lesbar || q.benutzbar) D.reg("benutze", s, id); U.neu(); };
    const tat = q => an(q.id) ? "Ablegen" : q.platz ? "Anlegen" : q.lesbar ? "Lesen" : q.benutzbar ? "Benutzen" : "";
    const zeige = id => { z.wahl = id; for (const k in reihen) reihen[k].classList.toggle("wahl", k === id); if (!id || !s.dinge[id]) { info.replaceChildren(h("p", { klasse: "leise" }, ids.length ? "Wähle etwas aus dem Beutel." : "Der Beutel ist leer.")); return; } const q = D.ding(id), t = tat(q); info.replaceChildren(h("h4", {}, q.name, s.dinge[id] > 1 ? h("small", {}, "× " + s.dinge[id]) : null), an(id) ? h("p", { klasse: "leise" }, "angelegt") : null, h("p", {}, q.text), vergleich(q, s), t ? h("button", { klasse: "knopf gross", type: "button", an: () => tun(id) }, h("span", {}, t), STEU.modus === "pad" ? kbd("ok") : null) : null); };
    const liste = GRUPPEN.map(([titel, re], gi) => { const l = ids.filter(id => { const a = D.ding(id).art; return re.test(a) && !GRUPPEN.slice(0, gi).some(g => g[1].test(a)); }); return l.length ? [h("h3", {}, titel), l.map(id => { const q = D.ding(id), e = h("button", { klasse: "reihe" + (an(id) ? " an" : ""), "data-nav": "ja", type: "button", an: () => { if (z.wahl === id && STEU.modus !== "touch") tun(id); else zeige(id); } }, h("span", {}, q.name), s.dinge[id] > 1 ? h("small", {}, "× " + s.dinge[id]) : null, an(id) ? h("em", {}, "angelegt") : null); e.fokusFn = () => zeige(id); e.addEventListener("mouseenter", () => { if (STEU.modus === "maus") zeige(id); }); reihen[id] = e; return e; })] : null; });
    setTimeout(() => zeige(z.wahl && s.dinge[z.wahl] ? z.wahl : null)); const erste = reihen[z.wahl] || Object.values(reihen)[0]; if (erste) erste.dataset.nav = "erst";
    return tafel("brett breit beutel", reiter("beutel"), h("div", { klasse: "spalten" }, h("div", { klasse: "liste rollt" }, ids.length ? liste : h("p", { klasse: "leise" }, "Nichts als das, was du am Leib trägst.")), h("div", { klasse: "seite" }, info, h("p", { klasse: "summe" }, werteZeile(s)))), fuss(["ok", "nehmen"], ["blatt", "blättern"], ["zurueck", "zu"]), oesen(s.geld || 0));
  };

  // ---- Handel: links, was es gibt; rechts, was du hast ---------------------------------------------------------------------------------------------------------
  S.handel = function (d, z) {
    const s = D.stand() || { dinge: {} }, wer = d.haendler, info = h("p", { klasse: "info schmal" }, "Preise in Ösen. Vorher.");
    const angebot = (D.reg("angebot", s, wer) || []).map(a => typeof a === "string" ? { ding: a } : { ding: a.ding || a.id, n: a.n, preis: a.preis }).map(a => Object.assign(a, { preis: a.preis !== undefined ? a.preis : D.reg("preis", s, wer, a.ding, "kauf") }));
    const eigen = Object.keys(s.dinge || {}).filter(id => s.dinge[id] > 0).map(id => ({ ding: id, n: s.dinge[id], preis: D.reg("preis", s, wer, id, "verkauf") })).filter(a => a.preis > 0);
    const handle = (a, kauf) => { const r = D.reg(kauf ? "kaufe" : "verkaufe", s, wer, a.ding); if (r === false || (r && r.ok === false)) U.meldung((r && r.grund) || (kauf ? "Dafür reicht es nicht." : "Das nimmt " + D.kurzname(wer) + " nicht."), "warn"); U.neu(); };
    const reihe = (a, kauf, i) => { const q = D.ding(a.ding), zuTeuer = kauf && (s.geld || 0) < a.preis, e = h("button", { klasse: "reihe" + (zuTeuer ? " teuer" : ""), "data-nav": kauf && !i ? "erst" : "ja", type: "button", an: () => handle(a, kauf) }, h("span", {}, q.name), a.n > 1 ? h("small", {}, "× " + a.n) : null, oesen(a.preis)); e.fokusFn = () => { info.replaceChildren(h("b", {}, q.name + ". "), q.text || "", vergleich(q, s)); }; e.addEventListener("mouseenter", e.fokusFn); return e; };
    return tafel("brett breit handel", h("h2", {}, D.name(wer), h("small", {}, "Handel")), [h("div", { klasse: "spalten" }, h("div", { klasse: "liste rollt" }, h("h3", {}, "Kaufen"), angebot.length ? angebot.map((a, i) => reihe(a, true, i)) : h("p", { klasse: "leise" }, "Nichts zu haben.")), h("div", { klasse: "liste rollt" }, h("h3", {}, "Verkaufen"), eigen.length ? eigen.map((a, i) => reihe(a, false, i)) : h("p", { klasse: "leise" }, "Nichts, was hier jemand will."))), info], fuss(["ok", "kaufen, verkaufen"], ["zurueck", "fertig"]), oesen(s.geld || 0));
  };

  // ---- Können: was du kannst, wer was lehrt --------------------------------------------------------------------------------------------------------------------
  S.koennen = function (d, z) {
    const s = D.stand() || {}, lehrer = d.lehrer, info = h("div", { klasse: "info" }), reihen = {};
    let l = D.koennenListe(); const lb = lehrer ? (D.reg("lernbar", s, lehrer) || []).map(k => typeof k === "string" ? { id: k, geht: true } : k) : null; if (lb) l = lb.map(k => Object.assign({}, D.koennen(k.id), k, { lernbar: true }));
    const preis = k => k.preis && typeof k.preis === "string" ? k.preis : [k.lp ? (k.lp === 1 ? "ein Lernpunkt" : D.zahl(k.lp) + " Lernpunkte") : null, k.geld ? D.oesen(k.geld) : null].filter(Boolean).join(", ");
    const lerne = k => { const r = D.reg("lerne", s, k.id, lehrer); if (r === false || (r && r.ok === false)) U.meldung((r && r.grund) || "Das geht noch nicht.", "warn"); U.neu(); };
    const zeige = k => { z.wahl = k.id; for (const id in reihen) reihen[id].classList.toggle("wahl", id === k.id); info.replaceChildren(h("h4", {}, k.name), h("p", { klasse: "leise" }, k.kann ? "gelernt" : [k.lehrer ? "lehrt " + D.name(k.lehrer) : null, preis(k)].filter(Boolean).join(" · ")), h("p", {}, k.text), k.grund && !k.kann ? h("p", { klasse: "warn" }, k.grund) : null, k.lernbar && !k.kann ? h("button", { klasse: "knopf gross", type: "button", disabled: k.geht === false, an: () => lerne(k) }, h("span", {}, "Lernen"), STEU.modus === "pad" ? kbd("ok") : null) : null); };
    const liste = l.map((k, i) => { const e = h("button", { klasse: "reihe" + (k.kann ? " an" : ""), "data-nav": i ? "ja" : "erst", type: "button", an: () => { if (k.lernbar && !k.kann && k.geht !== false && z.wahl === k.id && STEU.modus !== "touch") lerne(k); else zeige(k); } }, bild(k.kann ? "kerbe" : "koennen"), h("span", {}, k.name), k.kann ? null : h("small", {}, k.lehrer && !lehrer ? D.kurzname(k.lehrer) : preis(k))); e.fokusFn = () => zeige(k); e.addEventListener("mouseenter", () => { if (STEU.modus === "maus") zeige(k); }); reihen[k.id] = e; return e; });
    setTimeout(() => { const k = l.find(q => q.id === z.wahl) || l[0]; if (k) zeige(k); else info.replaceChildren(h("p", { klasse: "leise" }, "Noch hat dir hier niemand etwas beigebracht.")); });
    const lp = h("span", { klasse: "lp" }, "Lernpunkte ", h("b", {}, String(s.lp || 0)));
    return tafel("brett breit koennen", lehrer ? h("h2", {}, D.name(lehrer), h("small", {}, "lehrt")) : reiter("koennen"), h("div", { klasse: "spalten" }, h("div", { klasse: "liste rollt" }, liste), h("div", { klasse: "seite" }, info, h("p", { klasse: "summe" }, werteZeile(s)))), fuss(["ok", lehrer ? "lernen" : "ansehen"], lehrer ? null : ["blatt", "blättern"], ["zurueck", "zu"]), lp);
  };

  // ---- Tagebuch: Papier und Tinte ----------------------------------------------------------------------------------------------------------------------------------
  function tagebuchDaten(s) { const t = D.reg("tagebuch", s) || {}; const a = Array.isArray(t) ? t : (t.aufgaben || []); return { aufgaben: a.map(q => ({ id: q.id || q.aufgabe, name: q.name || D.aufgabe(q.id || q.aufgabe), status: q.status || 1, eintraege: q.eintraege || [] })), lose: t.lose || [], regeln: t.regeln || (s.regeln || []).map(nr => ({ nr: nr, text: D.reg("regel", nr) || "" })), schulden: t.schulden || D.schulden().filter(q => q.von === "du" || q.an === "du") }; }
  S.tagebuch = function (d, z) {
    const s = D.stand() || {}, t = tagebuchDaten(s), SEITEN = ["Aufgaben", "Flussrecht", "Wer schuldet wem"]; if (z.seite === undefined) z.seite = 0; z.neben = () => { z.seite = (z.seite + 1) % 3; U.neu(); };
    const kopf = h("nav", { klasse: "seiten" }, SEITEN.map((n, i) => h("button", { klasse: i === z.seite ? "an" : "", "data-nav": "ja", type: "button", an: () => { z.seite = i; U.neu(); } }, n)));
    const eintrag = e => h("div", { klasse: "eintrag" }, h("small", {}, zeitText(e)), h("p", {}, e.text)); let blatt;
    if (z.seite === 0) {
      const offen = t.aufgaben.filter(a => a.status === 1), fertig = t.aufgaben.filter(a => a.status !== 1), alle = offen.concat(fertig); if (t.lose.length) alle.push({ id: "_lose", name: "Sonst", status: 0, eintraege: t.lose });
      const wahl = alle.find(a => a.id === z.wahl) || alle[0], text = h("div", { klasse: "text rollt" }), zeige = a => { z.wahl = a.id; links.querySelectorAll("button").forEach(b => b.classList.toggle("wahl", b.aid === a.id)); text.replaceChildren(h("h4", {}, a.name, a.status === 2 ? h("small", {}, "erledigt") : a.status === 3 ? h("small", {}, "gescheitert") : null), a.eintraege.length ? a.eintraege.map(eintrag) : h("p", { klasse: "leise" }, "Noch nichts aufgeschrieben.")); text.scrollTop = text.scrollHeight; };
      const reihe = (a, i) => { const e = h("button", { klasse: "aufgabe s" + a.status, "data-nav": i ? "ja" : "erst", type: "button", an: () => zeige(a) }, a.name); e.aid = a.id; e.fokusFn = () => zeige(a); return e; };
      const links = h("div", { klasse: "aufgaben" }, offen.length ? h("h3", {}, "Offen") : null, offen.map(reihe), fertig.length ? h("h3", {}, "Erledigt") : null, fertig.map((a, i) => reihe(a, i + offen.length)), t.lose.length ? reihe(alle[alle.length - 1], alle.length - 1) : null);
      blatt = alle.length ? h("div", { klasse: "doppel" }, links, text) : h("p", { klasse: "leise leer" }, "Die Seiten sind noch leer."); if (wahl) setTimeout(() => zeige(wahl));
    } else if (z.seite === 1) {
      blatt = h("div", { klasse: "text rollt recht" }, h("p", { klasse: "leise" }, "Was an der Zehre gilt. Jede Regel muss man erleben oder kaufen."), [1, 2, 3, 4, 5, 6, 7].map(nr => { const r = t.regeln.find(q => q.nr === nr); return h("div", { klasse: "regel" + (r ? "" : " fehlt") }, h("b", {}, nr + "."), h("p", {}, r ? (r.text || "Begriffen.") : "…")); }));
    } else {
      const zeile = q => h("p", { klasse: "schuld" + (q.von === "du" ? " du" : "") }, (q.von === "du" ? "Ich schulde " : D.name(q.von) + " schuldet ") + (q.an === "du" ? "mir" : D.name(q.an)) + " " + D.oesen(q.n) + ".", q.fuer ? h("small", {}, " (" + q.fuer + ")") : null), ver = D.versprechen();
      blatt = h("div", { klasse: "text rollt recht" }, t.schulden.length ? t.schulden.map(zeile) : h("p", { klasse: "leise" }, "Ich weiß von keiner Schuld."), ver.length ? [h("h4", {}, "Hand drauf"), ver.map(v => h("p", { klasse: "schuld du" }, bild("knoten"), v.text, v.an ? h("small", {}, " (" + D.name(v.an) + (v.tag ? ", Tag " + v.tag : "") + ")") : null))] : null);
    }
    return tafel("blatt breit tagebuch", reiter("tagebuch"), [kopf, blatt], fuss(["neben", "Seite"], ["blatt", "blättern"], ["zurueck", "zu"]), h("span", { klasse: "leise" }, zeitText(s)));
  };

  // ---- Karte: aus dem Gelände gezeichnet wie mit Tusche ---------------------------------------------------------------------------------------------------------------
  const kartenbild = {};
  function landkarte(wasser, M) {                                        // das Feste: Wasser, Moor, Höhen, Wege, Häuser. M = Bildpunkte je Meter
    const key = wasser.toFixed(2) + "_" + M; if (kartenbild[key]) return kartenbild[key]; const B = GEL.B, T = GEL.T, c = document.createElement("canvas"); c.width = B * M; c.height = T * M; const g = c.getContext("2d"); if (GEL.start) GEL.start();
    const nass = new Uint8Array((B + 1) * (T + 1)), stufe = new Int8Array((B + 1) * (T + 1)); for (let z = 0; z <= T; z++) for (let x = 0; x <= B; x++) { const hh = GEL.hoehe(x, z), q = z * (B + 1) + x; nass[q] = hh < wasser - 0.04 ? 1 : 0; stufe[q] = Math.floor(hh / 3.5); }
    g.fillStyle = "rgba(52, 84, 96, .30)"; for (let z = 0; z < T; z++) for (let x = 0; x < B; x++) if (nass[z * (B + 1) + x]) g.fillRect(x * M, z * M, M, M);
    g.fillStyle = "rgba(34, 46, 52, .8)"; for (let z = 1; z < T; z++) for (let x = 1; x < B; x++) { const q = z * (B + 1) + x; if (nass[q] && (!nass[q + 1] || !nass[q - 1] || !nass[q + B + 1] || !nass[q - B - 1])) g.fillRect(x * M, z * M, M * 0.6, M * 0.6); }
    g.fillStyle = "rgba(60, 44, 28, .30)"; for (let z = 1; z < T; z++) for (let x = 1; x < B; x++) { const q = z * (B + 1) + x; if (!nass[q] && stufe[q] > 0 && (stufe[q] !== stufe[q + 1] || stufe[q] !== stufe[q + B + 1])) g.fillRect(x * M, z * M, M * 0.55, M * 0.55); }
    g.strokeStyle = "rgba(50, 38, 26, .5)"; g.lineWidth = 0.8; g.lineCap = "round";
    for (let z = 3; z < T; z += 4) for (let x = 3; x < B; x += 5) { const jx = x + SW.rausch(x, z, 21) * 3, jz = z + SW.rausch(x, z, 22) * 3, q = Math.round(jz) * (B + 1) + Math.round(jx); if (nass[q]) continue; if (GEL.imMoor && GEL.imMoor(jx, jz) > 0.55) { g.beginPath(); g.moveTo(jx * M - 2.5, jz * M); g.lineTo(jx * M + 2.5, jz * M); g.moveTo(jx * M - 1, jz * M - 2.4); g.lineTo(jx * M - 1, jz * M); g.moveTo(jx * M + 1, jz * M - 3); g.lineTo(jx * M + 1, jz * M); g.stroke(); } else if (GEL.wald && GEL.wald[q] > 120) { g.beginPath(); g.arc(jx * M, jz * M, 2.6, Math.PI * 0.9, Math.PI * 2.1); g.moveTo(jx * M, jz * M); g.lineTo(jx * M, jz * M + 3); g.stroke(); } }
    const zug = p => { g.beginPath(); p.forEach((q, i) => i ? g.lineTo(q[0] * M, q[1] * M) : g.moveTo(q[0] * M, q[1] * M)); g.stroke(); };
    g.strokeStyle = "rgba(70, 48, 26, .85)"; g.setLineDash([5, 3]); for (const n in GEL.WEGE || {}) { g.lineWidth = Math.max(1, GEL.WEGE[n][0] * 0.42); zug(GEL.WEGE[n][1]); }
    g.setLineDash([1.4, 2.2]); g.lineCap = "butt"; g.lineWidth = 3.4; g.strokeStyle = "rgba(40, 30, 20, .9)"; for (const n in GEL.BOHLEN || {}) zug(GEL.BOHLEN[n]); g.setLineDash([]);
    g.fillStyle = "rgba(40, 30, 20, .9)"; if (hat("ORTE")) { for (const p of ORTE.TRITTSTEINE || []) { g.beginPath(); g.arc(p[0] * M, p[1] * M, 1.1, 0, 7); g.fill(); } for (const b of ORTE.BAUTEN || []) { g.save(); g.translate(b.x * M, b.z * M); g.rotate(b.dreh || 0); g.fillRect(-b.b / 2 * M, -b.t / 2 * M, b.b * M, b.t * M); g.restore(); } }
    kartenbild[key] = c; return c;
  }
  function aussenOrt(w) {                                               // wo die Spielfigur auf der großen Karte ist (im Haus: vor dem Haus)
    const sp = w.spieler; if (w.karte === "aussen") return { x: sp.x, z: sp.z, blick: sp.blick }; if (!hat("ORTE")) return null;
    let b = (ORTE.BAUTEN || []).find(q => (q.tueren || []).some(t => t.raum === w.karte)); const r = ORTE.RAEUME && ORTE.RAEUME[w.karte]; if (!b && r) for (const t of r.tueren || []) { if (t.bau) b = ORTE.bau(t.bau); else if (t.nach && t.nach !== "aussen") b = b || (ORTE.BAUTEN || []).find(q => (q.tueren || []).some(u => u.raum === t.nach)); }
    return b ? { x: b.x, z: b.z, blick: null } : null;
  }
  S.karte = function (d, z) {
    const w = typeof W !== "undefined" ? W : null, s = D.stand() || {}, c = h("canvas", { klasse: "karte", "aria-label": "Karte von Zehrstade" }), M = 3;
    if (hat("GEL") && w) { const basis = landkarte(typeof w.wasser === "number" ? w.wasser : 0, M); c.width = basis.width; c.height = basis.height; const g = c.getContext("2d"); g.drawImage(basis, 0, 0);
      g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round";
      if (hat("ORTE")) for (const o of ORTE.GEGENDEN || []) { if (!D.besucht(o.id)) continue; const gross = !o.r, x = (o.r ? o.x : (o.x0 + o.x1) / 2) * M, y = (o.r ? o.z - Math.min(o.r * 0.55, 9) : (o.z0 + o.z1) / 2 + (o.id === "zehrstade" ? 26 : o.id === "sodden" ? 50 : -14)) * M; g.font = (gross ? "italic 600 " + 9.5 * M + "px " : "italic " + 5.2 * M + "px ") + "Georgia, 'Palatino Linotype', serif"; if (gross) { try { g.letterSpacing = "3px"; } catch (e) {} } else { try { g.letterSpacing = "0px"; } catch (e) {} } g.strokeStyle = "rgba(216, 200, 162, .85)"; g.lineWidth = 4; g.strokeText(o.name, x, y); g.fillStyle = gross ? "rgba(48, 34, 22, .62)" : "rgba(30, 22, 14, .95)"; g.fillText(o.name, x, y); }
      if (w.faehre && typeof w.faehre.x === "number") { g.save(); g.translate(w.faehre.x * M, w.faehre.z * M); g.fillStyle = "#3a2a1a"; g.fillRect(-2.2 * M, -3.5 * M, 4.4 * M, 7 * M); g.restore(); }
      const o = aussenOrt(w); if (o) { g.save(); g.translate(o.x * M, o.z * M); g.strokeStyle = "rgba(216, 200, 162, .9)"; g.lineWidth = 5; g.fillStyle = "#a8402a"; g.beginPath(); if (o.blick === null) g.arc(0, 0, 2.2 * M, 0, 7); else { g.rotate(o.blick); g.moveTo(4.2 * M, 0); g.lineTo(-2.6 * M, -2.6 * M); g.lineTo(-1.2 * M, 0); g.lineTo(-2.6 * M, 2.6 * M); g.closePath(); } g.stroke(); g.fill(); g.restore(); z.ort = o; }
      g.save(); g.translate(246 * M, 204 * M); g.strokeStyle = g.fillStyle = "rgba(40, 30, 20, .85)"; g.lineWidth = 1.5; g.beginPath(); g.moveTo(0, 9 * M); g.lineTo(0, -8 * M); g.moveTo(-2.4 * M, -4 * M); g.lineTo(0, -8.6 * M); g.lineTo(2.4 * M, -4 * M); g.stroke(); g.font = "600 " + 5 * M + "px Georgia, serif"; g.fillText("N", 0, -12 * M); g.restore();
    }
    const ws = s.wasser || "normal", pegel = h("div", { klasse: "pegel p-" + ws }, h("span", {}, "Wasserstand"), h("i", {}, h("u")), h("b", {}, { hoch: "hoch", normal: "gewöhnlich", tief: "niedrig" }[ws] || ws));
    const hier = w && w.karte !== "aussen" && hat("ORTE") && ORTE.RAEUME && ORTE.RAEUME[w.karte] ? ORTE.RAEUME[w.karte].name : (w && hat("ORTE") && ORTE.gegend && w.spieler ? (ORTE.gegend(w.spieler.x, w.spieler.z) || {}).name : "");
    return tafel("blatt breit kartenblatt", reiter("karte"), h("div", { klasse: "kartenfeld" }, c), fuss(["blatt", "blättern"], ["zurueck", "zu"]), [hier ? h("span", { klasse: "leise hier" }, hier) : null, pegel]);
  };

  // ---- Lesen: Brief oder Buch ---------------------------------------------------------------------------------------------------------------------------------------------
  S.lesen = function (d) { return tafel("blatt lesen" + (d.art === "buch" ? " buch" : ""), d.titel || "", h("div", { klasse: "text rollt" }, String(d.text || "").split(/\n+/).map(a => h("p", {}, a))), h("nav", { klasse: "quer" }, knopf("Weglegen", () => U.zu(), { erst: true, taste: "zurueck" }))); };

  // ---- Ausgang: Schlusstext Absatz für Absatz ---------------------------------------------------------------------------------------------------------------------------------
  S.ausgang = function (d, z) {
    const abs = (d.absaetze || String(d.text || "").split(/\n+/)).filter(Boolean); if (z.n === undefined) z.n = 1; const fertig = z.n >= abs.length; z.ok = fertig ? null : () => { z.n++; U.neu(); };
    const e = h("div", { klasse: "ausgang", an: () => { if (!fertig) { z.n++; U.neu(); } } }, h("div", { klasse: "schluss rollt" }, h("h2", {}, d.titel || ""), U.holz(d.kerben === undefined ? 0 : d.kerben), abs.slice(0, z.n).map((a, i) => h("p", { klasse: i === z.n - 1 ? "neu" : "" }, a)), fertig ? h("nav", { klasse: "quer" }, d.ohneDorf ? null : knopf("Noch einmal durchs Dorf", () => { U.spielen(); U.befehl("nochmal"); }, { erst: true }), knopf("Titel", () => { U.befehl("titel"); U.oeffne("titel"); }, { erst: !!d.ohneDorf })) : h("footer", {}, STEU.modus === "touch" ? "tippen" : [kbd("ok"), " weiter"])));
    setTimeout(() => { const r = e.querySelector(".rollt"); if (r) r.scrollTop = r.scrollHeight; }); return e;
  };
})();
