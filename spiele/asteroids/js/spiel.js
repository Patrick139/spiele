// spiel.js — Ablauf, Spielstand und Hauptschleife.
// Ein Flug läuft in Schritten (lauf.schritt): startwahl -> funk -> station -> wahl -> station … -> Boss -> wahl -> danach -> dock -> wurmloch -> funk …
// Vor dem Zwischenlevel steht die Wegwahl (weg): das des Sektors oder ein anderes; gemerkt in lauf.zwischen.
// Gespeichert wird vor jedem Schritt; „Weiterfliegen“ setzt genau dort wieder an.
// Spielstände im localStorage: asteroids_high (Rekord, schon aus dem alten Spiel), asteroids_werft (Kristalle, Ausbau), asteroids_lauf (laufender Flug), asteroids_einst (Einstellungen).
// Für die Prüfung im Browser: window.ASTEROIDS (unten).
"use strict";
(function (A) {
  const V = A.Welt, G = A.Grafik, Z = A.Zeichnen, S = A.Szenen, U = A.Ausbau, ST = A.Stationen, SK = A.Sektoren, O = A.Ober, X = A.Eingabe, E = A.Effekte, T = A.Ton, M = A.Musik, $ = id => document.getElementById(id);
  const K = { werft: "asteroids_werft", lauf: "asteroids_lauf", einst: "asteroids_einst", high: "asteroids_high", stumm: "asteroids_stumm" };
  const lies = (k, s) => { try { const v = JSON.parse(localStorage.getItem(k)); return v && typeof v === "object" ? v : s; } catch (e) { return s; } }, schreib = (k, v) => { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, typeof v === "string" ? v : JSON.stringify(v)); } catch (e) { /* ohne Speicher spielt es sich trotzdem */ } };

  // ---------- Spielstand ----------
  const LETZTER = SK.SEKTOREN.length - 1, WERFT0 = () => ({ v: 2, kristalle: 0, ausbau: {}, schiffe: [0], schiff: 0, lack: 0, sektorMax: 0, siege: 0, fluege: 0, gesehen: {} }), EINST0 = () => ({ musik: 60, klang: 80, schwer: 1, auto: null, einhand: false, ruetteln: true, wackeln: matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 1, guete: "auto", stufe: null });
  let werft = lies(K.werft, {}), einst = Object.assign(EINST0(), lies(K.einst, {})), rekord = 0, lauf = null; try { rekord = parseInt(localStorage.getItem(K.high) || "0", 10) || 0; if (!lies(K.einst, null) && localStorage.getItem(K.stumm) === "1") { einst.musik = 0; einst.klang = 0; } } catch (e) { /* kein Speicher */ }
  // Stände aus älteren Fassungen anheben. 1 → 2: Vor dem Loch kamen zwei Sektoren dazu, es hat seither die Nummer 6 statt 4.
  const standAnheben = (w, l) => { if (w && (w.v || 1) < 2) { if (w.sektorMax >= 4) w.sektorMax = 6; w.v = 2; } if (l && (l.v || 1) < 2) { if (l.sektor === 4) l.sektor = 6; if (l.ab === 4) l.ab = 6; l.v = 2; } return l; };
  standAnheben(werft); werft = Object.assign(WERFT0(), werft); werft.ausbau = werft.ausbau || {}; werft.gesehen = werft.gesehen || {}; if (!Array.isArray(werft.schiffe) || !werft.schiffe.length) werft.schiffe = [0];      // erst anheben, dann ergänzen: ein alter Stand hat noch keine Nummer
  const werftSichern = () => schreib(K.werft, werft), einstSichern = () => schreib(K.einst, einst);
  function laufSichern() {
    if (!lauf) return; const s = V.s; if (s && !s.tot) { lauf.rumpf = s.rumpf; lauf.nova = s.nova; } lauf.punkte = V.punkte; lauf.kristalle = V.kristalle; lauf.besteSerie = V.besteSerie; lauf.zerlegt = V.zerlegt; schreib(K.lauf, Object.assign({}, lauf, { werft: undefined }));
  }
  const gutschreiben = () => { const n = V.kristalle - (lauf.gut || 0); if (n > 0) werft.kristalle += n; lauf.gut = V.kristalle; werftSichern(); };
  const rekordPruefen = () => { if (V.punkte > rekord) { rekord = V.punkte; schreib(K.high, String(rekord)); return true; } return false; };
  const kaufbar = () => U.WERFT.filter(p => (werft.ausbau[p.id] || 0) < p.max && p.preis[werft.ausbau[p.id] || 0] <= werft.kristalle).length;

  // ---------- Zustände ----------
  let zustand = "laden", pause = false, uhr = 0, sicher = false, titelNeu = true, vorher = null;
  const auto = () => X.auto, setzeAuto = () => { X.auto = einst.auto === "true" ? true : einst.auto === "false" ? false : null; X.einhand = einst.einhand === true || einst.einhand === "true"; }; void auto;
  function geh(z) { zustand = z; uhr = 0; pause = false; const spiel = z === "flug" || z === "ausklang" || z === "wurmloch"; X.aktiv = spiel; if (!spiel) X.loslassen(); document.body.classList.toggle("imspiel", spiel); document.body.classList.remove("kino"); document.body.classList.toggle("tief", !["titel", "laden"].includes(z)); O.hudAn(spiel || z === "tot"); wach(spiel); }

  function titel() {
    geh("titel"); lauf = null; const l = standAnheben(null, lies(K.lauf, null)); Z.schiffNetz(werft.schiff, werft.ausbau); if (titelNeu) { S.titel.neu(); } M.stueck("titel");
    O.titel({ lauf: l && SK.SEKTOREN[l.sektor] ? l : null, kristalle: werft.kristalle, kaufbar: kaufbar(), rekord, siege: werft.siege, jahr: titelNeu ? "1979" : "2026" }, {
      weiter: () => fortsetzen(l), neu: () => werft.sektorMax > 0 ? sektorwahl() : flugNeu(0), werft: () => werftZeigen(titel), einst: () => einstellungen(titel), hilfe: () => hilfe(titel)
    }); titelNeu = false;
  }
  const sektorwahl = () => { zustand = "titel"; O.sektorwahl({ sektorMax: werft.sektorMax, paket: werft.ausbau.paket || 0, schwer: einst.schwer }, { los: w => flugNeu(+w), schwer: w => { einst.schwer = +w; einstSichern(); sektorwahl(); }, zurueck: titel }); };
  function hilfe(zurueck) { O.hilfe({ touch: X.touch() }, { zurueck }); }
  function einstellungen(zurueck) {
    const neu = () => { einstSichern(); setzeAuto(); anwenden(); einstellungen(zurueck); };
    O.einstellungen(Object.assign({}, einst, { loeschbar: zustand === "titel", sicher }), { zurueck: () => { sicher = false; zurueck(); }, musik: v => { einst.musik = v; einstSichern(); anwenden(); }, klang: (v, el) => { einst.klang = v; einstSichern(); anwenden(); void el; if (T) T.klang("kristall", { n: 4 }); }, schwer: w => { einst.schwer = +w; neu(); }, auto: w => { einst.auto = w === "null" ? null : w; neu(); }, einhand: w => { einst.einhand = w === "true"; neu(); }, ruetteln: w => { einst.ruetteln = w === "true"; if (einst.ruetteln) A.ruettel(60); neu(); }, wackeln: w => { einst.wackeln = +w; neu(); }, guete: w => { einst.guete = w; einst.stufe = null; neu(); gueteSetzen(); },
      voll: w => { vollbild(w === "true"); setTimeout(() => { if (O.offen()) einstellungen(zurueck); }, 350); }, loeschen: () => { if (!sicher) { sicher = true; einstellungen(zurueck); return; } sicher = false; werft = WERFT0(); rekord = 0; [K.werft, K.lauf, K.high].forEach(k => schreib(k, null)); zurueck(); } });
  }
  function anwenden() { if (T) T.laut(einst.klang / 100, einst.musik / 100); E.staerke = +einst.wackeln; }

  // ---------- Werft ----------
  let werftZurueck = null;
  function werftZeigen(zurueck, imFlug) {
    if (zustand !== "werft") geh("werft"); M.stueck("werft"); werftZurueck = zurueck; const neu = () => werftZeigen(zurueck, imFlug); Z.schiffNetz(werft.schiff, werft.ausbau);
    O.werft({ werft, imFlug: !!imFlug, weiter: imFlug ? "Ins Wurmloch" : "Fertig" }, { fertig: () => zurueck(), zurueck: () => zurueck(), drehen: d => { S.werft.w += d; S.werft.zug = d * 14; }, lack: w => { werft.lack = +w; if (lauf) lauf.lack = werft.lack; werftSichern(); T.klang("tick"); neu(); },
      kauf: id => { const p = U.WERFT.find(x => x.id === id), n = werft.ausbau[id] || 0; if (n >= p.max) return; if (p.preis[n] > werft.kristalle) { T.klang("nein"); return; } werft.kristalle -= p.preis[n]; werft.ausbau[id] = n + 1; werftSichern(); T.klang("kauf"); A.ruettel(25); S.werft.funkel = 1; if (lauf && V.s) { if (id === "misch") lauf.misch++; if (id === "kapsel") lauf.kapsel = (lauf.kapsel || 0) + 1; V.werteNeu(0); } neu(); },
      schiff: w => { const i = +w; if (werft.schiffe.includes(i)) { if (werft.schiff !== i) T.klang("tick"); werft.schiff = i; } else if (U.SCHIFFE[i].preis <= werft.kristalle) { werft.kristalle -= U.SCHIFFE[i].preis; werft.schiffe.push(i); werft.schiff = i; S.werft.funkel = 1; T.klang("kauf"); } else { T.klang("nein"); return; } werftSichern(); neu(); } });
  }

  // ---------- Flug ----------
  function flugNeu(sektor) {
    lauf = { v: 2, bauart: werft.schiff, lack: werft.lack, schwer: einst.schwer, sektor, stufe: 0, runde: 0, module: {}, nova: 0, punkte: 0, kristalle: 0, gut: 0, zerlegt: 0, besteSerie: 0, zeit: 0, misch: werft.ausbau.misch || 0, kapsel: werft.ausbau.kapsel || 0, extra: 0, geflogen: [], zwischen: null, wege: null, startwahl: (werft.ausbau.paket || 0) + SK.SEKTOREN[sektor].start, wahl: null, schritt: "startwahl", ab: sektor };
    werft.fluege++; werftSichern(); losfliegen(); schritt("startwahl");
  }
  function losfliegen() { lauf.werft = werft.ausbau; V.unverwundbar = false; V.getroffen = 0; V.neuerFlug(lauf); V.sektorLeben = 1; Z.schiffNetz(lauf.bauart, werft.ausbau); O.hudNeu(); if (!history.state || !history.state.flug) history.pushState({ flug: 1 }, ""); }
  function fortsetzen(l) { lauf = l; lauf.module = lauf.module || {}; losfliegen(); schritt(lauf.schritt || "station"); }

  const SCHRITTE = {
    startwahl() { if (lauf.startwahl > 0) wahlZeigen(true); else schritt("funk"); },
    funk() { const sk = SK.SEKTOREN[lauf.sektor]; werft.sektorMax = Math.max(werft.sektorMax, lauf.sektor); werftSichern(); geh("ruhe"); V.leeren(); V.station = null; Z.himmel(sk.himmel); Z.folgen(0.016, true); M.stueck("funk"); O.funk({ nr: "Sektor " + (lauf.sektor + 1) + (lauf.runde ? ", Runde " + (lauf.runde + 1) : ""), titel: sk.name, text: sk.funk, knopf: "Los" }, { weiter: () => schritt("station") }); },
    // Wegwahl vor dem Zwischenlevel: das des Sektors oder ein Umweg, der in diesem Flug noch nicht dran war
    weg() {
      const sk = SK.SEKTOREN[lauf.sektor]; if (!lauf.wege || lauf.wege.some(z => !SK.ZWISCHEN[z])) { const da = lauf.geflogen || [], frei = sk.umwege.filter(z => !da.includes(z)); lauf.wege = [sk.zwischen, A.wahl(frei.length ? frei : sk.umwege)]; laufSichern(); }
      geh("ruhe"); V.schweigen = true; Z.himmel(sk.himmel); M.stueck("funk"); O.weg({ karten: lauf.wege.map(z => Object.assign({ id: z }, SK.ZWISCHEN[z])) }, { nimm: (id, b) => { if (zustand !== "ruhe" || uhr < 0.25) return; b.classList.add("gewaehlt"); T.klang("wahl"); lauf.zwischen = id; zustand = "uebergang"; setTimeout(() => { zustand = "ruhe"; schritt("station"); }, 260); } });
    },
    station() {
      if (lauf.stufe === 2 && !SK.ZWISCHEN[lauf.zwischen]) { schritt("weg"); return; }
      const sk = SK.SEKTOREN[lauf.sektor]; O.leer(); O.hudNeu(); V.schweigen = false; ST.start(lauf.sektor, lauf.stufe, lauf.runde, lauf.zwischen); Z.himmel(sk.himmel); geh("flug"); X.loslassen(); const boss = lauf.stufe === 4, zw = lauf.stufe === 2 ? SK.ZWISCHEN[lauf.zwischen] : null; O.ansage(ST.titel(lauf.sektor, lauf.stufe, lauf.zwischen), zw ? zw.text : boss ? SK.BOSSWORT[sk.boss] : "", zw ? 5 : boss ? 3.4 : 2.4); T.klang(boss ? "ansageBoss" : "ansage"); if (zw) M.stueck(zw.musik); else M.stueck(boss ? "boss" : "welle", sk.musik); lehren(true);
    },
    wahl() { wahlZeigen(false); },
    danach() { const sk = SK.SEKTOREN[lauf.sektor]; geh("ruhe"); M.stueck("funk"); O.funk({ titel: "Leitstelle", text: sk.danach, knopf: "Andocken" }, { weiter: () => schritt("dock") }); },
    dock() { gutschreiben(); werftZeigen(() => schritt("wurmloch"), true); },
    wurmloch() { O.leer(); O.hudNeu(); const a = SK.SEKTOREN[lauf.sektor].himmel, b = SK.SEKTOREN[lauf.sektor + 1].himmel; V.sektorKristalle = SK.SEKTOREN[lauf.sektor].kristalle; V.station = null; E.leer(); S.wurmloch.neu(a, b, lauf.sektor); geh("wurmloch"); O.ansage("Wurmloch", X.touch() ? "Ziehen steuert. Sammeln, ausweichen, durch die Tore." : "Sammeln, ausweichen, durch die Tore.", 3.4); M.stueck("wurmloch"); },
    sieg() { gutschreiben(); const neu = rekordPruefen(); if (!lauf.gesiegt) { werft.siege++; lauf.gesiegt = true; } werftSichern(); geh("ruhe"); M.stueck("ende"); O.sieg(standDaten(neu), { runde: () => { lauf.runde++; lauf.sektor = 0; lauf.stufe = 0; lauf.geflogen = []; lauf.gesiegt = false; schritt("funk"); }, werft: () => { lauf = null; schreib(K.lauf, null); werftZeigen(titel); } }); }
  };
  function schritt(s) { lauf.schritt = s; laufSichern(); SCHRITTE[s](); }
  const standDaten = neu => ({ punkte: V.punkte, neu, rekord, kristalle: V.kristalle, zerlegt: V.zerlegt, besteSerie: V.besteSerie, zeit: lauf.zeit });

  function wahlZeigen(start) {                               // eine Karte aus drei (mit Scanner vier, mit Weitblick noch eine mehr)
    if (zustand !== "ruhe") geh("ruhe"); V.schweigen = true; Z.himmel(SK.SEKTOREN[lauf.sektor].himmel); const n = 3 + (werft.ausbau.scanner ? 1 : 0) + (lauf.module.weitblick ? 1 : 0), boss = lauf.nachBoss; if (!lauf.wahl || !lauf.wahl.length) lauf.wahl = U.ziehen(lauf.module, n, boss).map(m => m.id); if (!lauf.wahl.length) { nachWahl(start); return; } laufSichern(); if (start) M.stueck("funk"); const s = V.s, fehlt = s.w.rumpfMax - s.rumpf;
    O.module({ karten: lauf.wahl, module: lauf.module, misch: lauf.misch, form: V.s.w.form, titel: "Modul wählen", unter: start ? "Startpaket: noch " + lauf.startwahl + (lauf.startwahl === 1 ? " Modul" : " Module") : lauf.extra > 0 ? "Dein Lohn: Danach darfst du noch " + (lauf.extra === 1 ? "einmal" : lauf.extra + "-mal") + " wählen" : "", wuerfeln: start && lauf.startwahl > 2, reparieren: !start && fehlt > 0 ? Math.min(2, fehlt) : 0 }, {
      nimm: (id, b) => { if (zustand !== "ruhe" || uhr < 0.25) return; b.classList.add("gewaehlt"); T.klang(U.nachId[id].aus ? "fusion" : "wahl"); A.ruettel(U.nachId[id].aus ? [30, 40, 60] : 25); lauf.module[id] = (lauf.module[id] || 0) + 1; V.werteNeu(id === "rumpf" ? 2 : 0); zustand = "uebergang"; setTimeout(() => { zustand = "ruhe"; nachWahl(start); }, U.nachId[id].aus ? 620 : 260); },
      wuerfeln: () => { while (lauf.startwahl > 0) { const k = U.ziehen(lauf.module, n, false); if (!k.length) break; const m = k[0].aus ? k[0] : A.wahl(k); lauf.module[m.id] = (lauf.module[m.id] || 0) + 1; lauf.startwahl--; } lauf.startwahl = 0; lauf.wahl = null; V.werteNeu(99); T.klang("kauf"); schritt("startwahl"); },
      misch: () => { lauf.misch--; lauf.wahl = null; T.klang("tick"); wahlZeigen(start); }, reparieren: () => { s.rumpf = Math.min(s.w.rumpfMax, s.rumpf + 2); T.klang("fund"); nachWahl(start); }
    });
  }
  function nachWahl(start) { lauf.wahl = null; if (start) { lauf.startwahl--; schritt("startwahl"); } else if (lauf.extra > 0) { lauf.extra--; schritt("wahl"); } else if (lauf.nachBoss) { lauf.nachBoss = false; schritt(lauf.sektor < LETZTER ? "danach" : "sieg"); } else schritt("station"); }

  function stationGeschafft() { const s = V.s; if (s.w.flicken && s.rumpf < s.w.rumpfMax) { s.rumpf++; E.text("Rumpf geflickt", s.x, s.y + 60, 16, 0.7, 3, 1, 1.4); } ST.abschluss(); geh("ausklang"); T.klang("geschafft"); O.ansage(lauf.stufe === 4 ? "Besiegt" : lauf.stufe === 2 && V.station.verloren ? "Verloren" : "Geschafft", lauf.stufe === 2 && V.station.verloren ? "Der Frachter ist weg. Du bist noch da." : "", 1.7); M.ruhig(); }
  function nachAusklang() {
    gutschreiben(); rekordPruefen(); if (lauf.stufe === 4) { if (lauf.sektor === LETZTER) { schritt("sieg"); return; } lauf.nachBoss = true; }
    else { if (lauf.stufe === 2) { lauf.geflogen = (lauf.geflogen || []).concat(lauf.zwischen); lauf.extra = SK.ZWISCHEN[lauf.zwischen].extra || 0; lauf.zwischen = lauf.wege = null; } lauf.stufe++; } schritt("wahl");
  }
  function nachWurmloch() { gutschreiben(); V.punkteDazu(100 + 30 * S.wurmloch.tore); lauf.sektor++; lauf.stufe = 0; E.leer(); schritt("funk"); }
  function abgestuerzt() {
    const stand = lies(K.lauf, null), kapsel = lauf.kapsel > 0 && stand && stand.schritt === "station" && !lauf.aufgegeben;      // Stand vom Beginn der Station, nur für die Rettungskapsel
    gutschreiben(); const neu = rekordPruefen(), d = Object.assign(standDaten(neu), { kaufbar: kaufbar(), wo: "Sektor " + (lauf.sektor + 1) + ", " + ST.titel(lauf.sektor, lauf.stufe, lauf.zwischen), ursache: V.ursache, kapsel: kapsel ? lauf.kapsel : 0 }), ab = lauf.ab;
    if (kapsel) { stand.kapsel = lauf.kapsel - 1; stand.rumpf = Math.max(stand.rumpf || 1, Math.ceil(V.s.w.rumpfMax / 2)); stand.werft = undefined; schreib(K.lauf, stand); } else schreib(K.lauf, null); geh("ruhe"); V.stumm = true; M.stueck("ende"); const weg = () => { V.stumm = false; schreib(K.lauf, null); };
    O.ende(d, { kapsel: () => { V.stumm = false; T.klang("frachterWeg"); fortsetzen(lies(K.lauf, stand)); }, neu: () => { weg(); flugNeu(Math.min(ab, werft.sektorMax)); }, werft: () => { weg(); lauf = null; werftZeigen(titel); }, titel: () => { weg(); titel(); } });
  }

  // ---------- Pause ----------
  function pauseAn() {
    if (pause || !["flug", "wurmloch", "ausklang"].includes(zustand)) return; pause = true; X.aktiv = false; X.loslassen(); sicher = false; wach(false); T.pause(true); document.body.classList.remove("imspiel"); pauseZeigen();
  }
  const pauseZeigen = () => O.pause({ module: lauf.module, sicher, gesichert: "Der Stand vom Beginn dieser Station bleibt gespeichert" }, { weiter: pauseAus, zurueck: pauseAus, einst: () => einstellungen(pauseZeigen), hilfe: () => hilfe(pauseZeigen), titel: () => { T.pause(false); titel(); }, aufgeben: () => { if (!sicher) { sicher = true; pauseZeigen(); return; } sicher = false; T.pause(false); pause = false; O.leer(); V.ursache = "dein eigener Entschluss"; lauf.aufgegeben = true; abgestuerzt(); } });
  function pauseAus() { if (!pause) return; pause = false; O.leer(); X.aktiv = true; X.loslassen(); document.body.classList.add("imspiel"); T.pause(false); wach(true); letzt = 0; }
  const pauseTaste = () => { if (pause) { if (O.offen()) pauseAus(); } else if (["flug", "wurmloch", "ausklang"].includes(zustand)) pauseAn(); else O.taste("Escape"); };

  // ---------- Hinweise beim ersten Mal ----------
  const SORTE = [null, "Eis splittert, wenn es zerspringt. Abstand halten.", "Magma explodiert kurz nach dem Zerspringen.", "Gold: viermal so viele Kristalle.", "Eisen hält dreimal so viel aus.", "Kristallgestein lädt die Nova.", "Schwerkerne ziehen dich und deine Schüsse an.", "Brutgestein: Da schlüpft etwas.", "Blitzgestein entlädt sich beim Zerspringen auf alles in der Nähe, auch auf dich.", "Geode: außen grau, innen Kristall."], ART = { untertasse: "Untertassen schießen. Hinter Brocken bist du sicher.", mine: "Minen gehen hoch, wenn du zu nah kommst. Lass sie zwischen Brocken explodieren.", jaeger: "Jäger umkreisen dich. Bleib in Bewegung.", lanze: "Lanzen peilen erst an. Wenn der Strich hell wird: weg da.", drohne: "Drohnen wollen dich rammen. Mit dem Sprung kommst du durch.", traeger: "Träger stoßen Drohnen aus. Zuerst abschießen.", einsiedler: "Einsiedler sitzen in einem Brocken. Erst das Haus, dann der Krebs.", schirmer: "Der Schirmer schützt alle in seiner Nähe. Schieß ihn zuerst ab.", zaun: "Zwei Pfosten, dazwischen ein Laser. Schieß einen Pfosten ab, dann ist er aus." };
  // Hinweise zu den Bossen: [Merkname, wann, Text]
  const BOSSLEHRE = { sammler: [["sammler", () => true, "Ziel auf den Kopf. Das Mondhaus hält alles aus."], ["schwindel", b => b.schwindel > 0, "Ihm ist schwindlig: Jetzt zählt jeder Treffer am Kopf doppelt."]], waerter: [["waerter", b => b.strahlen > 0, "Das Licht brennt. Große Brocken halten es auf."], ["blitzlicht", b => b.phase > 1, "Wenn die Sirene geht, kommt ein Blitz. Dann schnell in einen der blauen Keile.", 6]] };
  let lehrT = 0; const einmal = (k, text, d) => { if (werft.gesehen[k]) return false; werft.gesehen[k] = 1; werftSichern(); O.hinweis(text, d || 4.5); lehrT = 5.5; return true; };
  function lehren(anfang, dt) {
    if (anfang) { lehrT = 1.2; return; } if ((lehrT -= dt) > 0 || zustand !== "flug" || V.auftritt > 0) return; lehrT = 0.4; const s = V.s, touch = X.touch();
    if (!werft.gesehen.flug) { einmal("flug", touch ? "Links auflegen und ziehen: fliegen" : X.art === "pad" ? "Linker Stick: fliegen" : "WASD: fliegen – oder die Pfeiltasten wie 1979"); return; } if (V.zeit > 9 && !werft.gesehen.zielen) { einmal("zielen", touch ? "Das Schiff schießt von selbst. Rechts ziehen: selbst zielen" : X.art === "pad" ? "Rechter Stick: zielen und schießen" : "Maus: zielen, linke Taste: schießen"); return; }
    if (V.zeit > 19 && !werft.gesehen.sprung) { einmal("sprung", touch ? "Blauer Knopf: Sprung. Kurz unverwundbar, bricht durch Brocken" : "Leertaste: Sprung. Kurz unverwundbar, bricht durch Brocken"); return; } if (s.nova >= 1 && !werft.gesehen.nova) { einmal("nova", touch ? "Die Nova ist geladen: gelber Knopf" : X.art === "pad" ? "Die Nova ist geladen: Kreis (B)" : "Die Nova ist geladen: Taste E"); return; }
    if (V.leuchtturm && V.licht > 0.3 && !werft.gesehen.licht) { einmal("licht", "Wenn das Licht kommt, schießt du schneller, und die anderen sehen nichts.", 6); return; } if ((V.knapp || 0) > 2 && !werft.gesehen.knapp) { einmal("knapp", "Haarscharf vorbei bringt Punkte und lädt die Nova."); return; }
    if (s.rumpf < s.w.rumpfMax && !werft.gesehen.rumpf) { einmal("rumpf", "Der Rumpf heilt nicht von selbst. Nach der Welle kannst du reparieren"); return; }
    const bo = V.boss; if (bo && !bo.weg && BOSSLEHRE[bo.art]) for (const [k, wann, text, d] of BOSSLEHRE[bo.art]) if (!werft.gesehen[k] && wann(bo)) { einmal(k, text, d); return; }
    const nah = o => Math.abs(o.x - V.kam.x) < V.sicht.b * 0.45 && Math.abs(o.y - V.kam.y) < V.sicht.h * 0.45; for (const b of V.brocken) if (SORTE[b.art] && !werft.gesehen["s" + b.art] && nah(b) && lauf.stufe !== 2) { einmal("s" + b.art, SORTE[b.art]); return; } for (const g of V.gegner) if (ART[g.art] && !werft.gesehen[g.art] && nah(g)) { einmal(g.art, ART[g.art]); return; }
  }

  // ---------- Umgebung: Rütteln, Vollbild, Bildschirm wach halten, Zurück-Taste ----------
  A.ruettel = m => { if (!einst.ruetteln) return; if (X.art === "pad") { const n = Array.isArray(m) ? m.reduce((a, b) => a + b, 0) : m; X.rumpeln(Math.min(1, n / 160), Math.min(400, n * 1.6)); } else if (X.art === "touch" && navigator.vibrate) { try { navigator.vibrate(m); } catch (e) { /* egal */ } } };
  function vollbild(an) { const d = document; try { if (an === undefined) an = !d.fullscreenElement; if (an && !d.fullscreenElement) d.documentElement.requestFullscreen({ navigationUI: "hide" }).catch(() => {}); else if (!an && d.fullscreenElement) d.exitFullscreen().catch(() => {}); } catch (e) { /* nicht überall erlaubt */ } }
  let sperre = null; function wach(an) { if (!("wakeLock" in navigator)) return; if (an && !sperre && document.visibilityState === "visible") navigator.wakeLock.request("screen").then(l => { sperre = l; l.addEventListener("release", () => { sperre = null; }); }).catch(() => {}); else if (!an && sperre) { sperre.release().catch(() => {}); sperre = null; } }
  addEventListener("popstate", () => { if (["flug", "wurmloch", "ausklang"].includes(zustand)) { history.pushState({ flug: 1 }, ""); if (pause) { T.pause(false); titel(); } else pauseAn(); } else if (zustand !== "titel" && zustand !== "laden") { history.pushState({ flug: 1 }, ""); T.pause(false); if (zustand === "werft" && werftZurueck) werftZurueck(); else titel(); } });
  document.addEventListener("visibilitychange", () => { if (document.hidden) { pauseAn(); T.schlafen(true); } else { T.schlafen(false); letzt = 0; if (G.verloren) setTimeout(() => location.reload(), 1200); } });
  addEventListener("blur", () => { if (!X.touch()) pauseAn(); });

  // ---------- Grafikgüte: läuft es zu langsam, wird die Auflösung verringert, dann die Güte ----------
  const STUFEN = [[2, 1], [2, 0.82], [1, 0.8], [1, 0.66], [0, 0.66], [0, 0.52], [0, 0.42]]; let messN = 0, messT = 0, langsam = 0, gueteN = 0, ruheT = 2;
  function gueteSetzen() { if (einst.guete === "auto") { gueteN = einst.stufe === null ? 0 : A.klemme(einst.stufe - 1, 0, STUFEN.length - 1);      // jeder Start probiert es eine Stufe besser
    [G.guete, G.aufloesung] = STUFEN[gueteN]; } else { G.guete = +einst.guete; G.aufloesung = [0.6, 0.8, 1][G.guete]; } E.menge([0.55, 0.8, 1][G.guete]); G.masse(); }
  function messen(dt) { if (einst.guete !== "auto" || G.art !== "3d") return; if (ruheT > 0) { ruheT -= dt; messN = messT = langsam = 0; return; } messN++; messT += Math.min(dt, 0.5); if (dt > 1 / 46) langsam++; if (messT < 1.1 || messN < 3) return; const mittel = messT / messN, zaeh = langsam > messN / 2; messN = messT = langsam = 0;      // ein einzelner Aussetzer zählt nicht
    if (zaeh && mittel > 1 / 46 && gueteN < STUFEN.length - 1) { gueteN += mittel > 1 / 26 && gueteN < STUFEN.length - 2 ? 2 : 1; einst.stufe = gueteN; einstSichern(); [G.guete, G.aufloesung] = STUFEN[gueteN]; E.menge([0.55, 0.8, 1][G.guete]); G.masse(); ruheT = 1.2; } }

  // ---------- Hauptschleife ----------
  const NICHTS = { fx: 0, fy: 0, zielAn: false, zx: 0, zy: 0, feuer: false, auto: false, hilfe: 0, dreh: 0, schub: false, klassisch: false, sprung: false, nova: false };
  // Spiel um dt weiterrechnen (ohne zu zeichnen); e = Eingabe
  function takt(dt, e) {
    uhr += dt;
    if (zustand === "flug" || zustand === "ausklang" || zustand === "tot") {
      if (zustand === "flug") lauf.zeit += dt; V.lupeT -= dt; if (V.auftritt > 0) { V.auftritt = Math.max(0, V.auftritt - dt); if (!V.auftritt) document.body.classList.remove("kino"); else document.body.classList.add("kino"); } const k = V.auftritt > 0.7 ? 0.3 : V.lupeT > 0 ? V.lupe : 1, r = dt * k, n = Math.max(1, Math.ceil(r / (1 / 70))); for (let i = 0; i < n; i++) { V.schritt(r / n, zustand === "tot" ? NICHTS : e); if (e.sprung || e.nova) e = Object.assign({}, e, { sprung: false, nova: false }); } Z.folgen(r); E.weiter(r); lehren(false, dt);
      if (V.s.tot && zustand !== "tot") { geh("tot"); O.ansageWeg(); O.hinweisWeg(); M.ruhig(); } else if (zustand === "flug" && V.station.fertig) stationGeschafft(); else if (zustand === "ausklang" && uhr > 2.1) nachAusklang(); else if (zustand === "tot" && uhr > 2.6) abgestuerzt();
    } else if (zustand === "wurmloch") { S.wurmloch.schritt(dt, e, V.s.w); if (S.wurmloch.fertig) nachWurmloch(); }
    else if ((zustand === "ruhe" || zustand === "uebergang") && lauf && V.s && !V.s.tot) { V.schweigen = true; V.s.unver = 1; V.schritt(dt * 0.6, Object.assign({}, NICHTS, { fx: Math.cos(V.s.a) * 0.35, fy: Math.sin(V.s.a) * 0.35 })); Z.folgen(dt * 0.6); E.weiter(dt * 0.6); }
    else if (zustand === "ruhe") { E.weiter(dt); }
  }
  function zeichnen(dt) {
    E.steht = pause; G.anfang(pause ? 0 : dt);
    if (zustand === "titel" || zustand === "laden") { S.titel.bild(dt, { bauart: werft.schiff, lack: werft.lack }); const x = S.titel.schnitt(); O.jahr(x === null ? "2026" : x < 0.12 ? "1979" : String(1979 + Math.round(47 * (x - 0.12) / 0.88))); } else if (zustand === "werft") S.werft.bild(dt, { bauart: werft.schiff, lack: werft.lack }, lauf ? SK.SEKTOREN[lauf.sektor].himmel : null);
    else if (zustand === "wurmloch") S.wurmloch.bild(pause ? 0 : dt, lauf); else Z.spielbild(pause ? 0 : dt); G.ende();
  }
  let letzt = 0, standbild = 0;
  function bild(jetzt) {
    requestAnimationFrame(bild); if (!laeuft || document.hidden) return; if (letzt && jetzt - letzt < 10.5 && X.touch() && einst.guete !== "2") return;      // Handys mit 120 Hz: 60 Bilder reichen und schonen den Akku
    const roh = letzt ? (jetzt - letzt) / 1000 : 1 / 60; letzt = jetzt; const dt = Math.min(roh, 0.05); if (G.masse()) standbild = 0;      // Größe geändert: Die Leinwand ist jetzt leer, also auch in der Pause sofort neu zeichnen
    if (pause) { X.menuePad({ pause: pauseTaste }); if (standbild++ % 6 === 0) zeichnen(0); return; } if (roh < 4) messen(roh);
    let e = NICHTS; if (X.aktiv && V.s) e = X.lesen(V.s, { pause: pauseTaste }); else X.menuePad({ pause: pauseTaste }); if (pause) return; takt(dt, e); zeichnen(dt); if (["flug", "ausklang", "tot"].includes(zustand)) O.hud(V, dt, null); else if (zustand === "wurmloch") O.hud(V, dt, S.wurmloch); M.lage(spannung());
  }
  // Wie viel gerade los ist (0..1): steuert die Musik
  function spannung() { if (zustand !== "flug") return zustand === "wurmloch" ? 0.7 : 0.2; const s = V.s; let m = 0; for (const b of V.brocken) if (Math.hypot(b.x - s.x, b.y - s.y) < 420) m += b.gr * 0.035; m += Math.min(0.5, V.gegner.length * 0.09); if (V.boss) m = Math.max(m, 0.75); if (s.rumpf <= 1) m += 0.2; return Math.min(1, m + V.mal() * 0.03); }

  // ---------- Start ----------
  let laeuft = false;
  function starten() {
    const art = new URLSearchParams(location.search), einfach = neu => { let c = $("bild"); if (neu) { const n = c.cloneNode(false); c.replaceWith(n); c = n; } A.Grafik2d.uebernehmen(c); }; try { if (art.has("2d") || !G.start($("bild"))) einfach(false); } catch (e) { console.info("Einfache Darstellung, weil: " + e.message); einfach(true); } setzeAuto(); gueteSetzen(); anwenden();
    X.start({ feld: $("feld"), stickL: $("stickL"), stickR: $("stickR"), sprung: $("bSprung"), nova: $("bNova"), pause: pauseTaste, stumm: () => { const an = einst.musik + einst.klang > 0; if (an) { vorher = [einst.musik, einst.klang]; einst.musik = einst.klang = 0; } else [einst.musik, einst.klang] = vorher || [60, 80]; einstSichern(); anwenden(); }, vollbild: () => vollbild(), menuetaste: O.taste, padDa: () => {} });
    const artZeigen = () => { document.body.classList.toggle("touch", X.art === "touch"); document.body.classList.toggle("maus", X.art === "maus"); const k = { maus: ["E", "Leertaste"], tasten: ["N", "Pfeil runter"], pad: ["Kreis", "Kreuz"], touch: ["", ""] }[X.art]; $("bNova").lastElementChild.textContent = k[0]; $("bSprung").lastElementChild.textContent = k[1]; }; X.beiWechsel = artZeigen; artZeigen(); $("bPause").addEventListener("click", pauseAn);
    const wecken = () => { if (T) T.wecken(); }; ["pointerdown", "keydown", "touchend"].forEach(x => addEventListener(x, wecken, { passive: true })); addEventListener("resize", () => { ruheT = 1; });
    // Formen in Häppchen bauen, damit der Balken läuft
    const plan = Z.bauplan(), balken = document.querySelector("#ladebalken i"); let i = 0; (function weiter() { const t0 = performance.now(); while (i < plan.length && performance.now() - t0 < 30) plan[i++](); if (balken) balken.style.transform = "scaleX(" + i / plan.length + ")"; if (i < plan.length) setTimeout(weiter, 0); else { try { if (G.art === "3d") G.pruefen(); } catch (e) { console.info("Einfache Darstellung, weil: " + e.message); einfach(true); } laeuft = true; titel(); requestAnimationFrame(bild); } })();
  }
  starten();

  // ---------- Zugang für die Prüfungen ----------
  window.ASTEROIDS = {
    A, V, get zustand() { return zustand; }, get lauf() { return lauf; }, get werft() { return werft; }, get einst() { return einst; }, get rekord() { return rekord; }, get pause() { return pause; }, get bereit() { return laeuft; }, set laeuft(v) { laeuft = v; letzt = 0; },
    neu: (sektor, stufe, zwischen) => { flugNeu(sektor || 0); if (stufe !== undefined) { lauf.stufe = stufe; lauf.startwahl = 0; lauf.zwischen = zwischen || SK.SEKTOREN[sektor || 0].zwischen; schritt("station"); } }, schritt, nachWahl, titel, takt, zeichnen, pauseAn, pauseAus, kaufen: id => { werft.kristalle += 99999; const p = U.WERFT.find(x => x.id === id); werft.ausbau[id] = Math.min(p.max, (werft.ausbau[id] || 0) + 1); },
    // sek Sekunden ohne Zeichnen vorspulen; denken(dt) liefert die Eingabe, bis(…) bricht ab
    spulen(sek, denken, bis) { const n = Math.round(sek * 60); for (let i = 0; i < n; i++) { if (bis && bis()) return true; takt(1 / 60, denken ? denken(1 / 60) : Object.assign({}, NICHTS)); } return bis ? !!bis() : true; }
  };
})(window.AST);
