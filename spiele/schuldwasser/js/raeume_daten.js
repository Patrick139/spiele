// raeume_daten.js — die Innenräume als Daten: Grundriss, Türen, Fenster, Möbel und Kleinkram, Lichter, Stellen für die Leute, Plätze für Funde.
// Setzt karte_daten.js voraus (ORTE.BAUTEN, ORTE.tuerPunkt). Füllt ORTE.RAEUME[id]; dazu ORTE.raumTuer(raum, tuerId) und ORTE.raumEingang(bauId, tuerNr).
// Jeder Raum hat einen eigenen Ursprung: x 0..b nach Osten, z 0..t nach Süden, Boden y = 0. Wände = Rand der Vereinigung von „flaechen“ (wie koerper.js).
// Drehung der Dinge („dreh“) wie bei den Häusern und in koerper.js: Die Breite b läuft entlang (cos, sin), die Vorderseite zeigt nach (-sin, cos);
// also 0 = Vorderseite nach Süden, PI/2 = nach Westen, PI = nach Norden, -PI/2 = nach Osten. „blick“ der Leute: 0 = Osten, PI/2 = Süden.
// plaetze mit sitz/liegt liegen auf einem Möbel; „von“ ist dann der freie Punkt davor, bis zu dem man geht. tueren[].ein = wo man steht, wenn man durch diese Tür hereinkommt.
"use strict";
(function () {
  const PI = Math.PI, E = 0, S = PI / 2, W = PI, N = -PI / 2;             // Blickrichtungen
  const VS = 0, VW = PI / 2, VN = PI, VO = -PI / 2;                        // Vorderseite eines Dings nach Süden, Westen, Norden, Osten
  const R = ORTE.RAEUME = ORTE.RAEUME || {};

  // ---- Kurzschreibweisen ------------------------------------------------------------------------------------------------------------------
  // Hindernismaße je Art: [Breite, Tiefe] oder Radius; o = Angaben zum Aussehen (o.b, o.t, o.l überschreiben die Maße)
  const FEST = {
    tisch: o => [o.b || 1.6, o.t || 0.8], bank: o => [o.b || 1.6, 0.34], hocker: 0.2, stuhl: 0.24, bett: o => [o.b || 0.95, o.l || 1.95], pritsche: o => [o.b || 0.78, o.l || 1.9],
    truhe: o => [o.b || 0.95, 0.5], regal: o => [o.b || 1.4, o.t || 0.36], schrank: o => [o.b || 1.2, 0.52], theke: o => [o.b || 3, 0.62], pult: [0.9, 0.62],
    ofen: o => [o.b || 1.4, o.t || 0.9], esse: [1.7, 1.1], amboss: 0.32, blasebalg: [1.3, 0.7], werkbank: o => [o.b || 2.2, 0.62], trog: [1.0, 0.5], schleifstein: [0.9, 0.5],
    stiege: o => [o.b || 0.85, o.l || 2.2], kellertreppe: o => [o.b || 0.95, o.l || 1.7], bodenluke: o => [o.b || 0.9, o.l || 1.2], kerbstangen: o => [o.b || 2, 0.5],
    pfand_regal: o => [o.b || 2, 0.5], sensenwand: o => [o.b || 2, 0.3], standuhr: [0.5, 0.4], schaukelpferd: 0.45, boot_bock: [4.6, 1.3], balkenwaage: [2.2, 0.8],
    bretterwand: o => [o.b || 2, 0.08], gittertuer: o => [o.b || 1.1, 0.1], tuer_innen: o => [o.b || 1, 0.1], fassbock: [0.9, 0.62], eisenlager: [2.0, 0.4], kohlenkiste: [1.0, 0.7],
    staubtuch: o => [o.b || 1.2, o.t || 0.6], bretterstapel: o => [o.b || 2.2, 0.5], holzstoss: o => [o.b || 1.2, 0.44], torfstapel: o => [o.b || 0.9, 0.5], heuhaufen: o => o.r || 0.8,
    fass: 0.3, kiste: o => [o.b || 0.7, o.t || 0.5], sack: 0.24, korb: 0.22, torfkorb: 0.25, poller: 0.15, lehnstuhl: 0.3, pechtopf: 0.2, hackklotz: 0.25, buchpult: 0.35
  };
  // D: Ding auf dem Boden (mit Hindernis nach FEST), A: Ding in der Höhe y (auf einem Möbel, an der Wand; ohne Hindernis)
  function D(art, x, z, dreh, o, mehr) {
    const d = { art: art, x: x, z: z }; if (dreh) d.dreh = dreh; if (o) d.o = o;
    let f = FEST[art]; if (typeof f === "function") f = f(o || {}); if (f && !(o && o.offen && (art === "gittertuer" || art === "tuer_innen"))) d.fest = typeof f === "number" ? { r: f } : { b: f[0], t: f[1] };
    return mehr ? Object.assign(d, mehr) : d;
  }
  function A(y, art, x, z, dreh, o, mehr) { const d = { art: art, x: x, z: z, y: y }; if (dreh) d.dreh = dreh; if (o) d.o = o; return mehr ? Object.assign(d, mehr) : d; }
  const P = (x, z, blick, mehr) => Object.assign({ x: x, z: z, blick: blick }, mehr);
  const sitz = (x, z, blick, vx, vz, h) => ({ x: x, z: z, blick: blick, sitz: h || 0.46, von: [vx, vz] });
  const liegt = (x, z, blick, vx, vz, h) => ({ x: x, z: z, blick: blick, liegt: h || 0.5, von: [vx, vz] });
  const FARBE = { feuer: [1, 0.55, 0.25], kerze: [1, 0.74, 0.42], laterne: [1, 0.68, 0.36], esse: [1, 0.42, 0.16], fenster: [0.62, 0.72, 0.9] };
  const Li = (art, x, y, z, staerke, reich, an, mehr) => Object.assign({ art: art, x: x, y: y, z: z, farbe: FARBE[art], staerke: staerke, reich: reich, an: an || "immer", flamme: art === "feuer" || art === "esse" ? 0.25 : (art === "fenster" ? 0 : 0.06) }, mehr);
  const F = (x, z, blick, mehr) => Object.assign({ x: x, z: z, blick: blick, b: 0.8, y: 1.15, h: 0.75 }, mehr);       // Fenster: Ort auf der Wand, blick = hinein
  // Tisch mit Geschirr: gibt die Dinge zurück, die auf der Platte stehen (y = Plattenhöhe)
  const gedeck = (x, z, n, saat) => { const l = []; for (let i = 0; i < n; i++) { const q = SW.rausch(i, saat, 5), w = SW.rausch(i, saat, 6) * 6.28, dx = (i - (n - 1) / 2) * 0.42 + (q - 0.5) * 0.1, dz = (i % 2 ? 0.2 : -0.2); l.push(A(0.77, q > 0.45 ? "teller" : "becher", x + dx, z + dz, w, q > 0.7 ? { loeffel: 1 } : null)); if (q < 0.6) l.push(A(0.77, "becher", x + dx + 0.16, z + dz * 0.5)); } return l; };

  // ---- Gasthaus „Zum Halben Holz“: Schankraum ----------------------------------------------------------------------------------------------
  R.gasthaus = {
    name: "Zum Halben Holz", b: 11, t: 7.6, h: 3, flaechen: [[0, 0, 11, 7.6]], boden: "dielen", wand: "putz", ton: [1, 0.92, 0.8],
    balken: [[3, 0, 3, 7.6], [6, 0, 6, 7.6], [9, 0, 9, 7.6]],
    fenster: [F(1.9, 0, S), F(3.75, 0, S), F(10.2, 0, S), F(0, 3.7, E), F(1.9, 7.6, N), F(4.3, 7.6, N), F(9.9, 7.6, N)],
    tueren: [
      { id: "haustuer", art: "tuer", x: 5.5, z: 0, blick: S, nach: "aussen", bau: "gasthaus", tuer: 0, name: "Hinaus auf den Platz" },
      { id: "gesas_tuer", art: "tuer", x: 11, z: 5.6, blick: W, nach: "kerbkammer", gegen: "schanktuer", name: "Kerbkammer" },
      { id: "stiege", art: "treppe", x: 6.55, z: 0.75, blick: 2.36, nach: "heuboden", gegen: "luke", name: "Hinauf zum Heuboden" }
    ],
    dinge: [
      D("stiege", 7.9, 0.55, VW, { b: 0.85, l: 2.2, h: 3 }),
      D("theke", 9.0, 2.9, VW, { b: 2.8 }), D("regal", 10.82, 2.7, VW, { b: 2.2, h: 1.9, voll: "schank" }), D("fassbock", 10.25, 0.5), D("eimer", 9.65, 0.75),
      A(1.05, "krug", 9.0, 1.85), A(1.05, "becher", 8.9, 2.15), A(1.05, "becher", 9.12, 2.3), A(1.05, "brot", 9.02, 2.75, 0.5), A(1.05, "kaese", 9.05, 3.1), A(1.05, "kerbholz", 8.9, 3.45, 0.3), A(1.05, "kerbholz", 9.0, 3.55, -0.2),
      A(1.05, "krug", 9.1, 3.9), A(1.05, "becher", 8.85, 4.05), A(1.05, "talglicht", 9.15, 2.55), A(1.05, "schuessel", 8.88, 1.6),
      A(1.5, "kerbbrett", 10.97, 4.45, VW, { n: 9 }), A(2.28, "halbholz", 10.96, 5.6, VW), A(1.0, "schloss", 10.93, 5.98, VW, null, { id: "kerbschloss", wenn: "tat.kerbholz_gestohlen" }),
      A(2.86, "speck", 9.0, 1.9), A(2.86, "speck", 9.0, 2.3, 1), A(2.86, "kraeuterbund", 9.0, 3.3), A(2.86, "kraeuterbund", 9.0, 3.65, 1), A(2.86, "laterne", 9.0, 2.85, 0, { haengt: 0.7 }),
      D("ofen", 7.3, 7.1, VN, { b: 1.6, t: 0.9, h: 2.1, art: "kachel", kessel: 1 }), D("bank", 6.27, 7.05, VW, { b: 0.9 }), D("torfstapel", 8.5, 7.25, VN, { b: 0.6 }), D("torfkorb", 8.45, 6.6),
      D("fass", 10.5, 6.95), D("fass", 9.8, 7.2), D("sack", 9.25, 7.3), A(0, "besen", 10.75, 7.45, 0.4),
      // Tisch 1 (Ecke Nordwest), Tisch 2 (Südwest), Tisch 3 (Mitte, Hocker), Tisch 4 (Südwand, der gute Platz)
      D("tisch", 1.9, 1.45, 0, { b: 1.8 }), D("bank", 1.9, 0.5, 0, { b: 1.8, lehne: 1 }), D("bank", 1.9, 2.25, 0, { b: 1.8 }),
      D("tisch", 1.9, 6.15, 0, { b: 1.8 }), D("bank", 1.9, 7.1, VN, { b: 1.8, lehne: 1 }), D("bank", 1.9, 5.35, 0, { b: 1.8 }),
      D("tisch", 4.4, 3.6, 0, { b: 1.0, t: 1.0 }), D("hocker", 4.4, 2.8), D("hocker", 4.4, 4.4), D("hocker", 3.6, 3.6), D("hocker", 5.2, 3.6),
      D("tisch", 4.3, 6.45, 0, { b: 1.4, t: 0.7 }), D("bank", 4.3, 7.2, VN, { b: 1.4, lehne: 1 }), D("bank", 4.3, 5.7, 0, { b: 1.4 }),
      A(0.77, "krug", 1.95, 1.4), A(0.77, "talglicht", 1.55, 1.5), A(0.77, "krug", 2.0, 6.2), A(0.77, "talglicht", 1.5, 6.1), A(0.77, "talglicht", 4.4, 3.6), A(0.77, "brot", 4.6, 3.75, 1), A(0.77, "becher", 4.2, 3.4), A(0.77, "becher", 4.55, 3.35),
      A(0.77, "krug", 4.6, 6.4), A(0.77, "talglicht", 4.05, 6.45), A(0.77, "teller", 4.3, 6.3, 0, { loeffel: 1 }), A(0.77, "becher", 4.75, 6.6),
      A(1.55, "haken_leiste", 4.7, 0.03, VS, { b: 0.7, dran: ["mantel", "hut"] }), A(1.55, "haken_leiste", 0.03, 4.75, VO, { b: 0.7, dran: ["mantel", "seil"] }), D("torfkorb", 0.45, 3.2),
      D("stuhl", 8.15, 4.6, VW, null, { id: "gesas_stuhl", wenn: "gasthaus.stuhl" })
    ].concat(gedeck(1.9, 1.45, 3, 1), gedeck(1.9, 6.15, 3, 2)),
    lichter: [
      Li("feuer", 7.3, 0.7, 6.45, 1.4, 7.5), Li("laterne", 9.0, 2.0, 2.85, 0.9, 5.5, "dunkel"), Li("kerze", 9.15, 1.25, 2.55, 0.45, 3.5, "dunkel"),
      Li("kerze", 1.55, 0.98, 1.5, 0.6, 4, "dunkel"), Li("kerze", 1.5, 0.98, 6.1, 0.6, 4, "dunkel"), Li("kerze", 4.4, 0.98, 3.6, 0.7, 4.5, "dunkel"), Li("kerze", 4.05, 0.98, 6.45, 0.6, 4, "dunkel"),
      Li("fenster", 1.9, 1.6, 0.7, 0.5, 4.5, "tag"), Li("fenster", 3.75, 1.6, 0.7, 0.5, 4.5, "tag"), Li("fenster", 0.7, 1.6, 3.7, 0.5, 4.5, "tag"), Li("fenster", 3.1, 1.6, 6.9, 0.5, 5, "tag"), Li("fenster", 9.9, 1.6, 6.9, 0.45, 4.5, "tag")
    ],
    plaetze: {
      theke: P(10.0, 2.9, W), theke_vor: P(8.2, 2.4, E), theke_vor2: P(8.2, 3.5, E), fass: P(10.1, 1.35, N), ofen: P(7.3, 6.0, S), ofenbank: sitz(6.27, 7.05, W, 5.7, 7.05),
      tisch1_a: sitz(1.45, 0.5, S, 0.6, 0.5), tisch1_b: sitz(2.35, 0.5, S, 3.2, 0.5), tisch1_c: sitz(1.45, 2.25, N, 1.45, 2.8), tisch1_d: sitz(2.35, 2.25, N, 2.35, 2.8),
      tisch2_a: sitz(1.45, 7.1, N, 0.6, 7.1), tisch2_b: sitz(2.35, 7.1, N, 3.2, 7.1), tisch2_c: sitz(1.45, 5.35, S, 1.45, 4.8), tisch2_d: sitz(2.35, 5.35, S, 2.35, 4.8),
      tisch3_a: sitz(4.4, 2.8, S, 4.4, 2.25), tisch3_b: sitz(5.2, 3.6, W, 5.75, 3.6), tisch3_c: sitz(4.4, 4.4, N, 4.4, 4.95), tisch3_d: sitz(3.6, 3.6, E, 3.05, 3.6),
      tisch4_a: sitz(4.3, 5.7, S, 4.3, 5.15), tisch4_b: sitz(4.0, 7.2, N, 3.25, 7.2), tisch4_c: sitz(4.65, 7.2, N, 5.5, 7.2),
      tuer: P(5.0, 1.2, S), fenster: P(3.75, 0.6, N), lauschen: P(10.2, 5.6, E), kehren: P(6.8, 3.6, W), stiege: P(6.0, 1.5, E), stuhl: sitz(8.15, 4.6, E, 7.5, 4.6)
    },
    funde: { fund_1: { x: 10.55, z: 6.3 }, fund_2: { x: 0.45, z: 4.2 } }
  };

  // ---- Heuboden über dem Schankraum: Ecks Verschlag, Heu, Luke ---------------------------------------------------------------------------------
  R.heuboden = {
    name: "Heuboden", b: 11, t: 5, h: 2.9, dach: { knie: 1.25, first: 2.9, sparren: [1.7, 3.4, 5.3, 7.2, 9.1] }, flaechen: [[0, 0, 11, 5]], boden: "dielen", wand: "bretter", ton: [1, 0.95, 0.82],
    fenster: [F(0, 2.5, E, { b: 0.7, y: 1.2, h: 0.7 }), F(11, 2.5, W, { b: 0.9, y: 1.1, h: 0.9 })],
    tueren: [{ id: "luke", art: "luke", x: 8.05, z: 0.8, blick: W, nach: "gasthaus", gegen: "stiege", name: "Hinunter in den Schankraum" }],
    dinge: [
      D("bodenluke", 8.95, 0.75, VW, { b: 0.9, l: 1.2 }),
      D("bretterwand", 3.4, 1.65, VW, { b: 3.3, h: 2.0 }), D("bretterwand", 3.4, 4.7, VW, { b: 0.6, h: 2.0 }),
      D("bett", 0.75, 1.25, 0, { decke: "#b9ad8e", kissen: 1 }), D("tisch", 2.7, 0.65, 0, { b: 1.0, t: 0.6 }), D("stuhl", 2.7, 1.3, VN), D("truhe", 0.75, 4.45, VN, { eisen: 1 }),
      A(0.77, "buch", 2.55, 0.62, 0.2, { offen: 1 }), A(0.77, "kerze", 3.0, 0.5), A(0.77, "geldkatze", 2.3, 0.75), A(0.77, "brief", 2.85, 0.8, 0.5),
      A(1.5, "haken_leiste", 3.34, 2.2, VW, { b: 0.8, dran: ["mantel_hell", "hut"] }), A(1.25, "spiegel", 0.03, 3.3, VO), A(0.01, "teppich", 1.95, 2.7, 0, { b: 1.5, t: 1.0, f: "#6e3b2c" }), A(0, "stiefel", 1.45, 0.4, 0.3),
      D("heuhaufen", 9.3, 4.0, 0, { r: 1.0 }), D("heuhaufen", 7.3, 4.3, 0, { r: 0.75 }), D("heuhaufen", 10.35, 0.75, 0, { r: 0.6 }), D("heuhaufen", 5.4, 0.7, 0, { r: 0.7 }),
      D("hocker", 10.4, 2.6), D("sack", 5.0, 4.55), D("sack", 5.5, 4.6), D("kiste", 4.2, 4.55), A(0, "wagenrad", 4.3, 0.12, 0, { lehnt: 1 }), A(0, "heugabel", 6.6, 0.1), A(0, "seil_rolle", 6.1, 4.6),
      A(2.3, "kraeuterbund", 5.3, 2.0), A(2.3, "kraeuterbund", 5.3, 2.4, 1), A(2.25, "kraeuterbund", 7.2, 3.0),
      A(0, "buendel", 8.15, 3.35, 0.4, null, { id: "ulis_lager", wenn: "uli.gewarnt" })
    ],
    lichter: [Li("kerze", 3.0, 1.0, 0.5, 0.7, 4.5, "dunkel"), Li("fenster", 0.6, 1.5, 2.5, 0.45, 4, "tag"), Li("fenster", 10.4, 1.5, 2.5, 0.6, 5, "tag"), Li("laterne", 8.95, 0.3, 0.75, 0.5, 3.5, "immer", { flamme: 0 })],
    plaetze: { eck_bett: liegt(0.75, 1.3, S, 1.7, 1.6), eck_tisch: sitz(2.7, 1.3, N, 2.7, 1.9), eck_steht: P(2.1, 3.0, E), heu: P(8.2, 3.3, W, { liegt: 0.2 }), heu2: P(6.2, 4.0, E, { liegt: 0.15 }), luke: P(7.4, 1.3, E), giebel: sitz(10.4, 2.6, E, 9.8, 2.5, 0.42), mitte: P(5.6, 2.6, S) },
    funde: { fund_1: { x: 10.55, z: 4.55 }, fund_2: { x: 4.75, z: 4.2 } }
  };

  // ---- Kerbkammer: Gesas Pult, die Truhe mit den zwei Büchern, Treppe zum Keller -----------------------------------------------------------------
  R.kerbkammer = {
    name: "Kerbkammer", b: 6, t: 5.4, h: 2.6, flaechen: [[0, 0, 6, 5.4]], boden: "dielen", wand: "putz", ton: [1, 0.9, 0.76], balken: [[3, 0, 3, 5.4]],
    fenster: [F(4.3, 0, S), F(2.6, 5.4, N)],
    tueren: [
      { id: "schanktuer", art: "tuer", x: 0, z: 3.3, blick: E, nach: "gasthaus", gegen: "gesas_tuer", name: "Schankraum" },
      { id: "kellertreppe", art: "treppe", x: 3.95, z: 4.78, blick: W, nach: "kerbkeller", gegen: "treppe", name: "Hinunter in den Kerbkeller" }
    ],
    dinge: [
      D("kellertreppe", 5.05, 4.78, VW, { b: 0.95, l: 1.7 }),
      D("pult", 3.9, 2.3, VO, { buch: 1 }), D("hocker", 4.7, 2.3, 0, { h: 0.6 }), D("tisch", 3.9, 1.35, 0, { b: 0.7, t: 0.5 }), { id: "erstes_buch", art: "stelle", x: 3.9, z: 2.3, y: 1.05 },
      A(0.77, "kerbmesser", 3.8, 1.3, 0.4, null, { id: "kerbmesser" }), A(0.77, "kerbholz", 4.0, 1.25, 1.2), A(0.77, "kerbholz", 4.05, 1.45, 0.9), A(0.77, "kerze", 3.68, 1.48), A(0.77, "schale", 4.1, 1.3, 0, { oesen: 1 }),
      D("truhe", 5.72, 1.0, VW, { eisen: 1 }, { id: "buchtruhe" }), D("regal", 2.2, 0.2, 0, { b: 1.6, h: 1.8, voll: "kerb" }), A(1.45, "kerbbrett", 0.03, 1.5, VO, { n: 12 }),
      D("hackklotz", 0.8, 4.65), A(0, "kerbholzbuendel", 1.45, 5.05, 0.5), A(0, "kerbholzbuendel", 0.4, 0.5, 1.2), D("korb", 1.0, 0.55, 0, { voll: "holz" }),
      A(1.4, "schluesselbrett", 1.5, 5.37, VN), A(1.45, "kerbmesser", 5.97, 2.7, VW, { wand: 1 }, { id: "kerbmesser2" }), A(0.01, "teppich", 4.75, 2.3, VW, { b: 1.8, t: 1.0, f: "#7a2f24" }),
      A(2.46, "laterne", 3.0, 3.5, 0, { haengt: 0.5 })
    ],
    lichter: [Li("kerze", 3.68, 1.05, 1.48, 1.0, 5.5, "dunkel"), Li("laterne", 3.0, 1.9, 3.5, 0.6, 4.5, "dunkel"), Li("fenster", 4.3, 1.6, 0.7, 0.55, 4.5, "tag"), Li("fenster", 2.6, 1.6, 4.7, 0.5, 4.5, "tag")],
    plaetze: { pult: sitz(4.7, 2.3, W, 4.7, 3.1, 0.6), vor_pult: P(2.9, 2.3, E), tuer: P(0.9, 3.3, E), truhe: P(5.0, 1.0, E), fenster: P(4.3, 0.75, N), treppe: P(3.3, 4.75, E), regal: P(2.2, 0.85, N), hackklotz: P(1.3, 4.2, 2.3) },
    funde: { fund_1: { x: 0.4, z: 5.0 } }
  };

  // ---- Kerbkeller: Stangenkeller, Geldkammer, Gang zur Luke -------------------------------------------------------------------------------------
  const stangen = (x, z, dreh, b, jahr, n) => D("kerbstangen", x, z, dreh, { b: b, jahr: jahr, n: n });
  R.kerbkeller = {
    name: "Kerbkeller", b: 11.2, t: 8, h: 2.5, flaechen: [[0, 0, 6.6, 8], [6.6, 4.9, 7.0, 6.1], [7.0, 4.4, 11.2, 6.6], [8.5, 3.9, 9.6, 4.4], [7.0, 0.4, 10.8, 3.9]], boden: "stein", wand: "feldstein", ton: [0.95, 0.85, 0.72],
    bereiche: [{ id: "stangenkeller", name: "Stangenkeller", x0: 0, z0: 0, x1: 6.6, z1: 8 }, { id: "geldkammer", name: "Geldkammer", x0: 7, z0: 0.4, x1: 10.8, z1: 3.9 }, { id: "gang", name: "Gang zur Luke", x0: 6.6, z0: 4.4, x1: 11.2, z1: 6.6 }],
    balken: [[0, 4, 6.6, 4]],
    tueren: [
      { id: "treppe", art: "treppe", x: 0.6, z: 3.0, blick: S, nach: "kerbkammer", gegen: "kellertreppe", name: "Hinauf in die Kerbkammer" },
      { id: "luke", art: "luke", x: 9.75, z: 5.5, blick: W, nach: "aussen", bau: "kerbkammer", tuer: 0, name: "Durch die Luke hinaus", zu: "!tat.luke_entriegelt" }
    ],
    dinge: [
      D("stiege", 0.6, 1.45, 0, { b: 0.9, l: 2.5, h: 2.5, stein: 1 }),
      stangen(2.35, 0.3, 0, 2.0, 1, 22), stangen(4.45, 0.3, 0, 2.0, 2, 20), stangen(6.0, 0.3, 0, 1.0, 3, 18), stangen(6.3, 1.75, VW, 2.0, 4, 17), stangen(6.3, 3.75, VW, 1.8, 5, 15),
      stangen(5.5, 7.7, VN, 1.8, 6, 14), stangen(3.6, 7.7, VN, 2.0, 7, 12), stangen(1.5, 7.7, VN, 2.0, 8, 10), stangen(0.3, 5.3, VO, 2.0, 9, 8),
      D("tisch", 1.75, 3.3, 0, { b: 0.9, t: 0.6 }), D("hocker", 1.75, 4.0), A(0.77, "laterne", 1.5, 3.3), A(0.77, "kerbholz", 1.9, 3.2, 0.7), A(0.77, "kerbholz", 2.0, 3.4, 0.2), A(0.77, "seil_rolle", 1.85, 3.42, 0, { s: 0.4 }),
      D("fass", 6.25, 6.6, 0, { sand: 1 }), D("eimer", 5.75, 6.75), D("eimer", 5.9, 7.1), A(0, "kerbholzbuendel", 0.35, 6.75, 0.2), A(0, "kerbholzbuendel", 0.4, 7.15, 1.4), A(0.2, "kerbholzbuendel", 0.38, 6.95, 0.8),
      A(0, "tritt", 3.4, 0.95), A(2.38, "laterne", 3.3, 4.0, 0, { haengt: 0.45 }),
      D("sturz", 6.8, 5.5, VW, { b: 1.2, t: 0.4 }, { fest: null }), D("sturz", 9.05, 4.15, 0, { b: 1.1, t: 0.5 }, { fest: null }),
      D("gittertuer", 9.05, 4.15, 0, { b: 1.1 }, { id: "geldgitter", wenn: "!offen.geldkammer" }), D("gittertuer", 9.05, 4.15, 0, { b: 1.1, offen: 1 }, { id: "geldgitter_auf", wenn: "offen.geldkammer" }),
      D("truhe", 8.0, 0.75, 0, { eisen: 1, b: 1.0 }, { id: "muenztruhe_1" }), D("truhe", 9.5, 0.75, 0, { eisen: 1, b: 1.0, offen: 1, oesen: 1 }, { id: "muenztruhe_2" }), D("regal", 7.2, 2.3, VO, { b: 1.6, h: 1.7, voll: "geld" }),
      A(1.25, "oesenbrett", 10.77, 1.9, VW, { n: 7 }), D("tisch", 10.2, 2.9, 0, { b: 0.7, t: 0.6 }), A(0.77, "waage_klein", 10.2, 2.85), A(0.77, "kerze", 10.42, 3.05), A(0.77, "schale", 10.0, 3.05, 0, { oesen: 1 }),
      D("stiege", 10.6, 5.5, VW, { b: 1.0, l: 1.2, h: 1.5, stein: 1 }), A(1.5, "kellerluke", 11.18, 5.5, VW, { b: 1.1 }), A(1.05, "riegel", 11.0, 5.5, VW, null, { id: "lukenriegel", wenn: "!tat.luke_entriegelt" }),
      A(1.75, "laterne", 9.0, 6.52, VN, { wand: 1 }), D("kiste", 7.5, 6.25, 0, { b: 0.6, t: 0.45 })
    ],
    lichter: [Li("laterne", 3.3, 1.85, 4.0, 1.0, 6.5), Li("laterne", 1.5, 1.0, 3.3, 0.6, 4), Li("laterne", 9.0, 1.7, 6.35, 0.75, 5), Li("kerze", 10.42, 1.0, 3.05, 0.6, 4), Li("fenster", 10.8, 1.9, 5.5, 0.3, 3, "tag")],
    plaetze: {
      treppe: P(0.6, 3.6, S), mitte: P(3.3, 4.3, N), stangen_n: P(3.4, 1.15, N), stangen_s: P(3.0, 6.85, S), stangen_w: P(1.15, 5.3, W), stangen_o: P(5.45, 2.6, E), tisch: sitz(1.75, 4.0, N, 2.4, 4.3),
      gang: P(8.0, 5.5, E), wache: P(9.0, 5.75, W), gitter: P(9.05, 4.85, N), geldkammer: P(9.0, 2.7, N), truhe: P(8.0, 1.45, N), luke: P(9.5, 5.5, E), kampf_1: P(2.6, 3.0, E), kampf_2: P(4.4, 5.2, W)
    },
    funde: { fund_1: { x: 0.45, z: 3.95 }, fund_2: { x: 10.4, z: 0.85 } }
  };

  // ---- Ilses Kramladen ----------------------------------------------------------------------------------------------------------------------------
  R.laden = {
    name: "Ilses Kramladen", b: 7.2, t: 6, h: 2.7, flaechen: [[0, 0, 7.2, 6]], boden: "dielen", wand: "putz", ton: [1, 0.93, 0.8], balken: [[3.9, 0, 3.9, 6]],
    fenster: [F(3.85, 0, S, { b: 0.6 }), F(7.2, 0.8, W, { b: 0.7 }), F(7.2, 3.3, W, { b: 0.7 }), F(4.4, 6, N), F(5.7, 6, N)],
    tueren: [{ id: "ladentuer", art: "tuer", x: 7.2, z: 2.1, blick: W, nach: "aussen", bau: "laden", tuer: 0, name: "Hinaus" }],
    dinge: [
      D("theke", 3.9, 2.3, VO, { b: 3.0, laden: 1 }), D("fass", 3.9, 0.42), D("regal", 0.2, 1.6, VO, { b: 2.2, h: 2.0, voll: "laden" }), D("regal", 1.8, 0.2, 0, { b: 2.4, h: 2.0, voll: "laden2" }), D("regal", 5.4, 0.2, 0, { b: 2.2, h: 1.9, voll: "waren" }),
      A(1.05, "kraemerwaage", 3.9, 1.3, VO), A(1.05, "gewichtsatz", 3.85, 1.85, VO, null, { id: "ladengewichte" }), A(1.05, "kerze", 4.05, 3.3), A(1.05, "krug", 3.8, 2.7), A(1.05, "schale", 3.95, 2.3, 0, { eier: 1 }), A(1.05, "brot", 3.9, 3.0, 0.4),
      A(2.56, "kraeuterbund", 3.9, 0.9), A(2.56, "kraeuterbund", 3.9, 1.25, 1), A(2.56, "kraeuterbund", 3.9, 1.6, 2), A(2.56, "kraeuterbund", 3.9, 2.05), A(2.56, "kraeuterbund", 3.9, 2.5, 1), A(2.56, "kraeuterbund", 3.9, 3.4, 2),
      A(2.56, "speck", 3.9, 2.9, 0, null, { id: "speckschwarte" }), A(2.56, "speck", 3.9, 3.75, 1),
      D("ofen", 0.45, 3.35, VO, { b: 0.7, t: 0.6, h: 1.0, art: "eisen", kessel: 1 }), D("stuhl", 1.3, 3.3, VW), A(1.65, "schluesselbrett", 0.03, 3.35, VO, null, { id: "harms_schluessel" }),
      D("bretterwand", 0.7, 4.0, 0, { b: 1.4, h: 2.0 }), D("bretterwand", 2.3, 5.0, VW, { b: 2.0, h: 2.0 }), A(0, "vorhang", 1.85, 4.0, 0, { b: 0.9, h: 2.0, f: "#7d6a3c", offen: 0.55 }),
      D("bett", 1.1, 5.45, VO, { b: 0.9, l: 1.9, decke: "#3d3a44", kissen: 1 }), A(1.4, "wandbord", 1.0, 5.97, VN, { b: 0.8, voll: "andenken" }), A(1.5, "haken_leiste", 0.03, 4.5, VO, { b: 0.5, dran: ["tuch_gelb"] }),
      D("tisch", 3.05, 5.65, 0, { b: 1.1, t: 0.6 }), D("hocker", 3.05, 5.0), A(0.77, "moerser", 2.8, 5.6), A(0.77, "kraeuterbund", 3.2, 5.7, 1, { liegt: 1 }), A(0.77, "kraeuterbund", 3.35, 5.5, 2, { liegt: 1 }), A(0.77, "schale", 3.0, 5.8),
      D("regal", 7.02, 4.65, VW, { b: 1.4, h: 1.7, voll: "pfand" }, { id: "ilses_pfaender" }), D("fass", 6.85, 0.47), D("sack", 6.75, 5.65), D("sack", 6.25, 5.7), D("kiste", 5.3, 5.65), D("korb", 5.8, 5.15, 0, { voll: "zwiebeln" }),
      A(0, "spaten", 4.55, 5.92), A(0, "hacke", 4.85, 5.92), A(1.6, "haken_leiste", 7.17, 1.35, VW, { b: 0.6, dran: ["seil", "seil"] }), A(1.35, "kerbholz", 0.42, 0.25, 0, { wand: 1 }, { id: "jorins_holz" })
    ],
    lichter: [Li("kerze", 4.05, 1.3, 3.3, 0.8, 5, "dunkel"), Li("feuer", 0.75, 0.45, 3.35, 0.7, 4.5), Li("fenster", 6.5, 1.6, 0.8, 0.5, 4.5, "tag"), Li("fenster", 6.5, 1.6, 3.3, 0.5, 4.5, "tag"), Li("fenster", 5.0, 1.6, 5.3, 0.55, 5, "tag"), Li("kerze", 1.0, 1.55, 5.85, 0.35, 3, "dunkel")],
    plaetze: { ladentisch: P(3.0, 2.3, E), kunde: P(4.9, 2.3, W), kunde2: P(5.0, 3.4, W), regal: P(1.8, 0.85, N), ofen: sitz(1.3, 3.3, W, 1.9, 3.3), bett: liegt(1.1, 5.45, E, 1.85, 4.5), waage: P(3.0, 1.3, E), fenster: P(5.0, 5.0, S), kraeuter: sitz(3.05, 5.0, S, 3.05, 4.4), tuer: P(6.4, 2.1, W) },
    funde: { fund_1: { x: 0.45, z: 4.5 }, fund_2: { x: 6.75, z: 3.55 } }
  };

  // ---- Schmiede: Esse, Amboss, Blasebalg, Werkbank, Kammer mit zwei Betten -----------------------------------------------------------------------
  R.schmiede = {
    name: "Schmiede", b: 8.2, t: 6.2, h: 3, flaechen: [[0, 0, 5, 6.2], [5, 2.9, 8.2, 6.2], [6.1, 2.6, 7.0, 2.9], [5.3, 0, 8.2, 2.6]], boden: "lehmboden", wand: "feldstein", ton: [1, 0.86, 0.72],
    bereiche: [{ id: "werkstatt", name: "Schmiede", x0: 0, z0: 0, x1: 8.2, z1: 6.2 }, { id: "kammer", name: "Kammer", x0: 5.3, z0: 0, x1: 8.2, z1: 2.6 }], balken: [[0, 3.1, 5, 3.1]],
    fenster: [F(4.3, 6.2, N), F(0, 3.9, E, { y: 1.5, h: 0.6 }), F(7.7, 0, S, { b: 0.6 })],
    tueren: [{ id: "tor", art: "tor", x: 8.2, z: 4.3, blick: W, breit: 2.2, nach: "aussen", bau: "schmiede", tuer: 0, name: "Hinaus" }],
    dinge: [
      D("esse", 2.2, 0.6, 0, null, { id: "esse" }), D("blasebalg", 0.7, 0.75), D("amboss", 2.4, 2.6, 0.3), D("trog", 3.75, 2.2, VW), D("kohlenkiste", 4.2, 0.45), D("eisenlager", 0.25, 3.0, VO),
      D("werkbank", 2.0, 5.85, VN, { b: 2.6, schraubstock: 1 }), A(1.25, "werkzeugwand", 2.0, 6.17, VN, { b: 2.4, art: "schmied" }), D("schleifstein", 4.2, 4.6, VW), D("fass", 0.45, 5.7, 0, { wasser: 1 }),
      A(0, "wagenrad", 0.1, 4.75, VO, { lehnt: 1 }), A(0, "hammer", 2.75, 2.95, 0.8, { gross: 1 }), A(0.92, "hammer", 1.4, 5.8, 0.4), A(0.92, "zange", 2.3, 5.9, 2.0), A(0.92, "hufeisen", 2.9, 5.8), A(0.92, "kerze", 0.95, 5.95),
      D("tisch", 6.6, 5.75, 0, { b: 1.6, t: 0.55 }), A(1.3, "werkzeugwand", 6.6, 6.17, VN, { b: 1.8, art: "verkauf" }), A(0.77, "haumesser", 6.3, 5.75, 1.4, null, { id: "haumesser" }), A(0.77, "sichel", 6.9, 5.8, 0.3), A(0.77, "hufeisen", 7.2, 5.7),
      A(2.1, "achse", 6.55, 2.93, VS, { wand: 1 }, { id: "brandts_achse" }), D("sturz", 6.55, 2.75, 0, { b: 0.9, t: 0.3 }, { fest: null }),
      D("bett", 6.3, 0.6, VO, { decke: "#5a4a3a", kissen: 1 }), D("bett", 7.75, 1.72, 0, { b: 0.72, l: 1.5, decke: "#8a3b2a", kissen: 1 }), D("truhe", 5.57, 2.0, VO, { b: 0.8 }),
      A(0.5, "kerze", 5.55, 1.8), A(0, "angel", 8.1, 2.45), A(0, "angel", 7.95, 2.5, 0.5), A(1.4, "haken_leiste", 5.33, 1.45, VO, { b: 0.5, dran: ["schal"] }), A(0, "stiefel", 6.9, 1.3, 1.9), A(0, "spielboot", 7.3, 2.35, 0.7),
      D("korb", 4.6, 5.85, 0, { voll: "kohle" }), D("eimer", 3.3, 1.45), A(0, "spaten", 5.12, 3.02, 0.2)
    ],
    lichter: [Li("esse", 2.2, 1.05, 0.85, 1.7, 7.5, "immer", { wenn: "!schmiede.kalt" }), Li("kerze", 5.55, 0.8, 1.8, 0.6, 3.5, "dunkel"), Li("fenster", 4.3, 1.6, 5.5, 0.5, 4.5, "tag"), Li("fenster", 7.5, 1.5, 4.3, 0.8, 5.5, "tag"), Li("fenster", 7.7, 1.6, 0.7, 0.4, 3.5, "tag"), Li("kerze", 0.95, 1.2, 5.95, 0.5, 3.5, "dunkel")],
    plaetze: {
      amboss: P(2.4, 3.3, N), esse: P(1.6, 1.75, N), blasebalg: P(0.7, 1.6, N), werkbank: P(2.0, 5.2, S), trog: P(3.1, 2.2, E), schleifstein: P(3.5, 4.6, E), verkauf: P(6.6, 5.1, S), kunde: P(7.4, 4.3, W), tuer: P(7.4, 3.6, W),
      bett_brandt: liegt(6.3, 0.6, E, 6.4, 1.5), bett_piet: liegt(7.75, 1.7, S, 7.0, 1.9), kammer: P(6.5, 1.9, N)
    },
    funde: { fund_1: { x: 5.6, z: 1.35 }, fund_2: { x: 4.7, z: 5.3 } }
  };

  // ---- Fährhaus: Mettes Stube -------------------------------------------------------------------------------------------------------------------
  R.faehrhaus = {
    name: "Fährhaus", b: 5.6, t: 4.2, h: 2.5, flaechen: [[0, 0, 5.6, 4.2]], boden: "dielen", wand: "bretter", ton: [0.96, 0.92, 0.84], balken: [[2.8, 0, 2.8, 4.2]],
    fenster: [F(2.4, 0, S), F(4.2, 0, S)],
    tueren: [{ id: "tuer", art: "tuer", x: 5.6, z: 2.4, blick: W, nach: "aussen", bau: "faehrhaus", tuer: 0, name: "Hinaus zur Lände" }],
    dinge: [
      D("bett", 1.1, 3.7, VO, { b: 0.9, l: 1.9, koje: 1, decke: "#2f4257", kissen: 1 }), D("ofen", 0.45, 1.9, VO, { b: 0.7, t: 0.6, h: 1.0, art: "eisen", kessel: 1 }),
      D("tisch", 2.4, 0.6, 0, { b: 0.9, t: 0.6 }), D("hocker", 2.4, 1.3), A(0.77, "geldkatze", 2.25, 0.6), A(0.77, "oesenschnur", 2.55, 0.5, 0.4), A(0.77, "becher", 2.7, 0.75), A(0.77, "talglicht", 2.1, 0.45), A(0.77, "brot", 2.5, 0.78, 1),
      D("regal", 5.42, 0.95, VW, { b: 1.3, h: 1.7, voll: "post" }, { id: "postregal" }), A(1.22, "brief", 5.3, 0.8, 0.3, { steht: 1 }, { id: "sibbes_brief" }),
      A(1.95, "stangenhalter", 3.7, 4.17, VN, { b: 3.2 }), A(1.45, "haken_leiste", 4.3, 4.17, VN, { b: 1.2, dran: ["seil", "oeljacke", "seil"] }), D("truhe", 2.9, 3.87, VN, { b: 0.9 }), A(0, "seil_rolle", 4.9, 3.65, 0, { s: 1.4 }),
      A(0, "faehrhaken", 5.45, 3.55, 0, null, { id: "faehrhaken" }), D("fass", 0.45, 0.5), D("eimer", 1.15, 0.4, 0, { teer: 1 }), A(1.45, "wandbord", 1.0, 0.03, VS, { b: 0.9, voll: "krug" }),
      A(1.7, "laterne", 5.57, 3.2, VW, { wand: 1 }), A(0, "stiefel", 2.2, 3.0, 2.0), A(0, "kerbstock", 0.12, 2.75),
      A(0, "buendel", 3.9, 3.3, 0.5, { gross: 1 }, { id: "mettes_gepaeck", wenn: "mette.packt" })
    ],
    lichter: [Li("feuer", 0.75, 0.45, 1.9, 0.8, 4.5), Li("kerze", 2.1, 0.98, 0.45, 0.7, 4.5, "dunkel"), Li("laterne", 5.4, 1.65, 3.2, 0.5, 3.5, "dunkel"), Li("fenster", 2.4, 1.6, 0.7, 0.55, 4.5, "tag"), Li("fenster", 4.2, 1.6, 0.7, 0.55, 4.5, "tag")],
    plaetze: { tisch: sitz(2.4, 1.3, N, 2.4, 1.9), ofen: P(1.3, 1.9, W), koje: liegt(1.1, 3.7, E, 1.6, 2.85), post: P(4.7, 0.95, E), fenster: P(4.2, 0.6, N), tuer: P(4.8, 2.4, W), seile: P(4.3, 3.4, S), kunde: P(3.6, 1.6, W) },
    funde: { fund_1: { x: 0.4, z: 2.85 } }
  };

  // ---- Lange Bank: Schlafbaracke der Hänger, zehn Pritschen. Jede erzählt, wer hier liegt. ----------------------------------------------------------
  const PRITSCHEN = [   // von Westen (bei der Tür) nach Osten (am Ofen)
    { wer: "stecher", o: { decke: "#5b4a38", art: "wuehl" }, dazu: (x) => [A(0, "stiefel", x - 0.1, 3.28, 0.3, { schlamm: 1 }), A(0, "spaten", x - 0.42, 5.3), A(0.52, "becher", x + 0.2, 4.2)] },
    { wer: "oswin", o: { decke: "#6b6a66", art: "gemacht" }, dazu: (x) => [A(0, "buendel", x, 3.25, 0.2, { gross: 1 }), A(1.3, "wandbord", x, 5.37, VN, { b: 0.6, voll: "schleifer" }), A(0, "stiefel", x + 0.4, 3.3, -1.57)] },
    { wer: "du", o: { decke: "#7a7468", art: "gefaltet" }, dazu: (x) => [A(0, "buendel", x - 0.05, 5.0, 1, null, { id: "eigenes_buendel" })] },
    { wer: "rike", o: { decke: "#2f5f9a", art: "gemacht", kissen: 1 }, dazu: (x) => [A(0, "webrahmen", x + 0.52, 5.22, 0, { klein: 1 }), D("korb", x - 0.1, 3.25, 0, { voll: "garn" }, { fest: null }), A(1.3, "wandbord", x, 5.37, VN, { b: 0.6, voll: "naeh" }), A(1.55, "haken_leiste", x - 0.5, 5.37, VN, { b: 0.3, dran: ["tuch_blau"] })] },
    { wer: "fenna", o: { decke: "#6a5238", art: "wuehl" }, dazu: (x) => [A(0.06, "bohle", x + 0.05, 3.9, VW, { l: 1.9 }, { id: "fennas_bohle" }), A(0, "stiefel", x + 0.3, 3.3, 0.5, { gross: 1 }), A(1.5, "haken_leiste", x, 5.37, VN, { b: 0.3, dran: ["mantel"] })] },
    { wer: "lorenz", o: { art: "kahl" }, dazu: (x) => [A(0.5, "becher", x - 0.15, 4.9), A(0.5, "talglicht", x + 0.1, 5.0, 0, { aus: 1 })] },
    { wer: "jorin", o: { decke: "#2f5f9a", art: "gefaltet" }, dazu: (x) => [A(0.5, "garn", x + 0.1, 4.3), A(1.3, "wandbord", x, 5.37, VN, { b: 0.6, voll: "leer" })] },
    { wer: "veit", o: { art: "kahl", strohsack: 1 }, dazu: (x) => [A(1.2, "wandkerben", x, 5.37, VN, { n: 9 }), A(0, "hundenapf", x + 0.2, 3.3), A(0, "seil_rolle", x - 0.25, 3.35, 0, { s: 0.5 })] },
    { wer: "sibbe", o: { art: "stroh" }, dazu: (x) => [A(0, "jochriemen", x, 3.35, 0.4), A(0, "buendel", x, 3.3, 0.7, { hut: 1 }, { id: "ulis_buendel", wenn: "uli.sechs" })] },
    { wer: "stecher2", o: { decke: "#4a3d33", art: "wuehl", fell: 1, kissen: 1 }, dazu: (x) => [A(1.3, "wandbord", x, 5.37, VN, { b: 0.6, voll: "krug" }), A(1.05, "wandkerben", x + 0.45, 5.37, VN, { n: 6 }), A(0, "stiefel", x, 3.3, 0.2)] }
  ];
  const lb = { dinge: [], plaetze: {} };
  PRITSCHEN.forEach((p, i) => { const x = 0.62 + i * 1.07; lb.dinge.push(D("pritsche", x, 4.42, VN, p.o, { id: "pritsche_" + (i + 1), wer: p.wer })); lb.dinge.push.apply(lb.dinge, p.dazu(x)); lb.plaetze["pritsche_" + (i + 1)] = liegt(x, 4.5, N, x, 3.05, 0.45); });
  R.langebank = {
    name: "Lange Bank", b: 11, t: 5.4, h: 2.3, flaechen: [[0, 0, 11, 5.4]], boden: "dielen", wand: "bretter", ton: [0.95, 0.9, 0.8], balken: [[2.7, 0, 2.7, 5.4], [5.5, 0, 5.5, 5.4], [8.3, 0, 8.3, 5.4]],
    fenster: [F(1.45, 0, S, { b: 0.6, y: 1.2, h: 0.55 }), F(5.6, 0, S, { b: 0.6, y: 1.2, h: 0.55 }), F(7.6, 0, S, { b: 0.6, y: 1.2, h: 0.55 }), F(9.6, 0, S, { b: 0.6, y: 1.2, h: 0.55 }), F(3.28, 5.4, N, { b: 0.5, y: 1.45, h: 0.45 }), F(7.56, 5.4, N, { b: 0.5, y: 1.45, h: 0.45 })],
    tueren: [{ id: "tuer", art: "tuer", x: 3.2, z: 0, blick: S, nach: "aussen", bau: "langebank", tuer: 0, name: "Hinaus" }],
    dinge: lb.dinge.concat([
      D("ofen", 10.5, 1.5, VW, { b: 0.8, t: 0.7, h: 1.15, art: "eisen", kessel: 1 }), D("torfstapel", 10.6, 0.4, VW, { b: 0.6 }), D("torfkorb", 10.45, 2.35),
      D("tisch", 7.6, 1.45, 0, { b: 2.8, t: 0.75 }), D("bank", 7.6, 0.72, 0, { b: 2.6 }), D("bank", 7.6, 2.2, 0, { b: 2.6 }),
      A(0.77, "talglicht", 7.6, 1.45), A(0.77, "krug", 7.1, 1.5), A(0.77, "brot", 8.1, 1.35, 0.6), A(0.77, "wuerfel", 6.6, 1.55),
      D("fass", 0.5, 0.5, 0, { wasser: 1 }), D("bank", 1.5, 0.42, 0, { b: 1.2 }), A(0.47, "schuessel", 1.3, 0.42), A(0.47, "krug", 1.8, 0.4), A(1.55, "haken_leiste", 4.6, 0.03, VS, { b: 1.5, dran: ["mantel", "joppe", "mantel", "seil"] }),
      A(0, "spaten", 2.0, 0.1), A(0, "spaten", 2.2, 0.1, 0.3), A(0, "spaten", 2.42, 0.1, -0.2), A(0, "trippen", 4.2, 0.3), A(0, "trippen", 4.75, 0.28, 0.2), D("torfkorb", 0.42, 1.9), D("torfkorb", 0.45, 2.5),
      A(1.5, "brief", 5.05, 0.03, VS, { wand: 1 }, { id: "sibbes_brief_wand", wenn: "brief.zugestellt" })
    ], gedeck(7.6, 1.45, 4, 7)),
    lichter: [Li("feuer", 10.2, 0.5, 1.5, 1.1, 6.5), Li("kerze", 7.6, 0.98, 1.45, 0.7, 5, "dunkel"), Li("kerze", 3.8, 1.5, 5.2, 0.35, 3, "dunkel"), Li("fenster", 1.45, 1.5, 0.7, 0.45, 4, "tag"), Li("fenster", 5.6, 1.5, 0.7, 0.45, 4, "tag"), Li("fenster", 8.6, 1.5, 0.7, 0.5, 4.5, "tag"), Li("fenster", 3.3, 1.6, 4.7, 0.35, 3.5, "tag"), Li("fenster", 7.56, 1.6, 4.7, 0.35, 3.5, "tag")],
    plaetze: Object.assign(lb.plaetze, {
      bett: liegt(0.62 + 2 * 1.07, 4.5, N, 0.62 + 2 * 1.07, 3.05, 0.45), tisch_a: sitz(6.9, 0.72, S, 5.9, 0.72), tisch_b: sitz(8.3, 0.72, S, 9.3, 0.72), tisch_c: sitz(6.9, 2.2, N, 6.9, 2.75), tisch_d: sitz(8.3, 2.2, N, 8.3, 2.75),
      ofen: P(9.6, 1.5, E), tuer: P(3.2, 0.9, S), wasserfass: P(1.15, 1.05, 3.9), fenster: P(5.6, 0.6, N), flicken: sitz(0.62 + 3 * 1.07, 3.75, N, 0.62 + 3 * 1.07, 3.05, 0.42)
    }),
    funde: { fund_1: { x: 0.4, z: 3.1 } }
  };

  // ---- Harms Haus: seit zwei Wintern leer -----------------------------------------------------------------------------------------------------------
  const laden = (x, z, dreh) => A(1.1, "laden_zu", x, z, dreh, null, { wenn: "!harm.offen" });
  R.harmhaus = {
    name: "Harms Haus", b: 7.4, t: 5.8, h: 2.7, flaechen: [[0, 0, 7.4, 5.8]], boden: "dielen", wand: "putz", ton: [0.78, 0.82, 0.9], staub: 1, balken: [[3.7, 0, 3.7, 5.8]],
    fenster: [F(1.8, 0, S), F(6.1, 0, S), F(0, 2.2, E), F(0, 4.7, E), F(7.4, 4.7, W)],
    tueren: [{ id: "tuer", art: "tuer", x: 4.4, z: 0, blick: S, nach: "aussen", bau: "harmhaus", tuer: 0, name: "Hinaus" }],
    dinge: [
      laden(1.8, 0.03, VS), laden(6.1, 0.03, VS), laden(0.03, 2.2, VO), laden(0.03, 4.7, VO), laden(7.37, 4.7, VW),
      D("ofen", 6.55, 2.9, VW, { b: 1.3, t: 0.9, h: 1.9, art: "kalt" }), A(0.02, "kerbholzbuendel", 7.2, 2.7, 1.3, { n: 5 }, { id: "harms_hoelzer" }), D("stuhl", 5.4, 3.3, VO, { decke: 1 }),
      D("tisch", 2.6, 2.9, 0, { b: 1.4 }), D("stuhl", 2.6, 3.65, VN), A(0, "stuhl", 1.4, 2.3, 0.6, { liegt: 1 }), A(0.77, "teller", 2.5, 3.05, 0, { loeffel: 1 }), A(0.77, "becher", 2.85, 2.95), A(0.77, "krug", 2.2, 2.75, 0, { liegt: 1 }), A(0.77, "talglicht", 3.0, 2.7, 0, { aus: 1 }),
      D("bett", 0.65, 4.7, VN, { b: 1.0, kahl: 1, strohsack: 1 }), D("truhe", 0.65, 3.25, 0, { eisen: 1 }, { id: "harms_truhe" }), D("schrank", 0.35, 1.0, VO, { offen: 1, leer: 1 }),
      A(1.55, "haken_leiste", 3.2, 0.03, VS, { b: 0.7, dran: ["mantel"] }), A(0, "stiefel", 3.2, 0.32, 0.2), A(1.45, "kerbbrett", 4.6, 5.77, VN, { n: 3 }), D("staubtuch", 3.0, 5.4, 0, { b: 1.3, t: 0.6, h: 1.05 }),
      A(0, "spinnweb", 0, 0, 0), A(0, "spinnweb", 7.4, 0, VW), A(0, "spinnweb", 7.4, 5.8, VN), A(0, "spinnweb", 0, 5.8, VO), A(0.01, "staubspur", 5.2, 1.6, 0.5),
      D("fass", 6.9, 0.5, 0, { leer: 1 }), A(0, "eimer", 6.3, 0.5, 0, { liegt: 1 }), D("korb", 5.9, 5.35, 0, { voll: "leer" }), A(0, "besen", 7.25, 5.4, -0.3)
    ],
    lichter: [
      Li("fenster", 1.8, 1.5, 0.5, 0.22, 3, "tag", { wenn: "!harm.offen" }), Li("fenster", 0.5, 1.5, 2.2, 0.22, 3, "tag", { wenn: "!harm.offen" }), Li("fenster", 6.9, 1.5, 4.7, 0.22, 3, "tag", { wenn: "!harm.offen" }), Li("fenster", 6.1, 1.5, 0.5, 0.2, 3, "tag", { wenn: "!harm.offen" }),
      Li("fenster", 1.8, 1.6, 0.8, 0.7, 5.5, "tag", { wenn: "harm.offen" }), Li("fenster", 0.8, 1.6, 2.2, 0.6, 5, "tag", { wenn: "harm.offen" }), Li("fenster", 0.8, 1.6, 4.7, 0.6, 5, "tag", { wenn: "harm.offen" }), Li("fenster", 6.6, 1.6, 4.7, 0.6, 5, "tag", { wenn: "harm.offen" }), Li("fenster", 6.1, 1.6, 0.8, 0.6, 5, "tag", { wenn: "harm.offen" })
    ],
    plaetze: { tuer: P(4.4, 0.9, S), ofen: P(5.3, 2.3, E), ofen_hinten: P(6.9, 1.85, S), tisch: sitz(2.6, 3.65, N, 3.45, 3.7), bett: P(1.6, 4.6, W), truhe: P(1.55, 3.25, W), fenster: P(1.8, 0.7, N), stuhl: sitz(5.4, 3.3, E, 5.0, 2.55), mitte: P(4.2, 3.0, S) },
    funde: { fund_1: { x: 0.4, z: 2.2 }, fund_2: { x: 6.9, z: 5.35 } }
  };

  // ---- Tönnes' Bootsschuppen ---------------------------------------------------------------------------------------------------------------------
  R.schuppen = {
    name: "Bootsschuppen", b: 8.4, t: 5.2, h: 2.6, flaechen: [[0, 0, 8.4, 5.2]], boden: "erde", wand: "bretter", ton: [0.96, 0.9, 0.78], balken: [[2.2, 0, 2.2, 5.2], [6.4, 0, 6.4, 5.2]],
    fenster: [F(7.4, 5.2, N, { b: 0.6 }), F(8.4, 4.3, W, { b: 0.6 })],
    tueren: [{ id: "tuer", art: "tuer", x: 3.1, z: 5.2, blick: N, nach: "aussen", bau: "schuppen", tuer: 0, name: "Hinaus" }],
    dinge: [
      D("boot_bock", 4.3, 2.5), D("pritsche", 4.3, 0.55, VO, { decke: "#8a8474", art: "wuehl", kissen: 1 }, { id: "toennes_pritsche" }), D("hocker", 5.7, 0.6),
      A(1.3, "wandbord", 5.95, 0.03, VS, { b: 0.8, voll: "arznei" }), A(1.5, "kerbholz_nagel", 2.95, 0.03, VS, { n: 5 }, { id: "toennes_schulden" }), A(1.55, "haken_leiste", 2.45, 0.03, VS, { b: 0.4, dran: ["kittel"] }), A(0, "holzschuhe", 3.55, 1.12, 0.3),
      A(0.1, "buch", 4.85, 0.5, 0.3, { gross: 1 }, { id: "hauptbuch" }), A(0, "tor_zu", 1.15, 0.03, VS, { b: 2.0, h: 2.2 }),
      D("regal", 7.0, 0.2, 0, { b: 1.6, h: 1.7, voll: "laternen" }), D("werkbank", 8.05, 2.2, VW, { b: 2.4 }), A(1.3, "werkzeugwand", 8.37, 2.2, VW, { b: 2.2, art: "boot" }), A(0.92, "saege", 8.0, 1.6, 1.2, null, { id: "saege" }), A(0.92, "hammer", 8.05, 2.5, 0.4), A(0.92, "kerze", 8.2, 3.2),
      D("kiste", 7.95, 4.45, 0, { b: 0.7, t: 0.5, offen: 1 }), A(0.3, "achsstueck", 7.95, 4.45, 0.5, null, { id: "achsstueck" }),
      D("bretterstapel", 5.6, 4.78, 0, { b: 2.2 }), D("pechtopf", 6.95, 3.95), A(0, "seil_rolle", 1.0, 4.75, 0, { s: 1.2 }), D("fass", 0.5, 0.55, 0, { teer: 1 }),
      A(0, "reuse", 0.5, 1.5, 0.3), A(0, "reuse", 0.5, 2.3, -0.2), A(0.62, "reuse", 0.5, 1.9, 0.9), A(1.9, "netz", 0.04, 3.5, VO, { b: 1.8 }), A(0, "ruder", 0.14, 4.3), A(0, "ruder", 0.14, 4.6, 0.2),
      A(0, "stangenlaterne", 2.25, 5.05, 0, null, { id: "toennes_laterne" }), A(0, "kerbstock", 3.95, 5.1), A(2.46, "laterne", 4.3, 2.5, 0, { haengt: 0.4 }),
      A(0.55, "hammer", 4.0, 2.5, 1.0), A(0.55, "topf", 4.9, 2.45)
    ],
    lichter: [Li("laterne", 4.3, 1.95, 2.5, 0.9, 6.5, "dunkel"), Li("kerze", 5.95, 1.45, 0.2, 0.45, 3.5, "dunkel"), Li("fenster", 7.4, 1.6, 4.5, 0.45, 4, "tag"), Li("fenster", 7.7, 1.6, 4.3, 0.4, 4, "tag"), Li("fenster", 1.2, 1.2, 0.6, 0.35, 4, "tag"), Li("fenster", 3.1, 1.3, 4.6, 0.3, 3.5, "tag")],
    plaetze: { pritsche: liegt(4.3, 0.55, E, 4.3, 1.4, 0.45), boot: P(4.0, 3.65, N), werkbank: P(7.3, 2.2, E), laternen: P(7.0, 0.85, N), tuer: P(3.1, 4.4, N), hocker: sitz(5.7, 0.6, W, 5.9, 1.4), achse: P(7.2, 4.4, E), netz: P(1.0, 3.5, W) },
    funde: { fund_1: { x: 0.4, z: 4.95 } }
  };

  // ---- Die Waage im Sodden -------------------------------------------------------------------------------------------------------------------------
  R.waage = {
    name: "Die Waage", b: 5, t: 4, h: 2.5, flaechen: [[0, 0, 5, 4]], boden: "dielen", wand: "bretter", ton: [0.95, 0.92, 0.84],
    fenster: [F(0, 1.75, E, { b: 0.6 }), F(3.5, 4, N, { b: 0.6 })],
    tueren: [{ id: "tuer", art: "tuer", x: 2.5, z: 0, blick: S, nach: "aussen", bau: "waage", tuer: 0, name: "Hinaus" }],
    dinge: [
      D("balkenwaage", 1.7, 2.4), D("bank", 1.5, 3.78, VN, { b: 1.8, h: 0.3 }),
      A(0.31, "wiegestein", 0.8, 3.78, 0, { s: 1.5 }), A(0.31, "wiegestein", 1.2, 3.78, 0, { s: 1.25 }), A(0.31, "wiegestein", 1.55, 3.78, 0, { s: 1.05 }, { id: "wiegestein_hohl" }), A(0.31, "wiegestein", 1.85, 3.78, 0, { s: 0.85 }), A(0.31, "wiegestein", 2.1, 3.78, 0, { s: 0.7 }), A(0.31, "wiegestein", 2.3, 3.78, 0, { s: 0.55 }),
      D("pult", 4.55, 1.5, VW, { buch: 1 }), { id: "wiegebuch", art: "stelle", x: 4.55, z: 1.5, y: 1.05 }, A(1.6, "laterne", 4.97, 0.9, VW, { wand: 1 }),
      D("torfkorb", 4.5, 3.5, 0, { voll: 1 }), D("torfkorb", 4.0, 3.6, 0, { voll: 1 }), D("torfkorb", 4.55, 2.9, 0, { voll: 1 }), D("torfkorb", 0.45, 0.5), D("torfkorb", 0.45, 1.05), A(0.5, "torfkorb", 0.45, 0.5),
      A(1.3, "strichtafel", 3.85, 0.03, VS, { b: 1.2 }), A(1.7, "muetze", 1.4, 0.03, VS, null, { id: "kass_muetze", wenn: "kass.bloss" }), A(0, "brandeisen", 4.85, 0.2, 0, null, { id: "brandeisen" }), A(0, "spaten", 1.0, 0.1),
      A(0.6, "torfkorb", 1.15, 2.4, 0, { voll: 1 })
    ],
    lichter: [Li("laterne", 4.8, 1.55, 0.9, 0.9, 5.5, "dunkel"), Li("fenster", 0.6, 1.6, 1.75, 0.55, 4.5, "tag"), Li("fenster", 3.5, 1.6, 3.4, 0.5, 4.5, "tag"), Li("fenster", 2.5, 1.4, 0.6, 0.35, 3.5, "tag")],
    plaetze: { pult: P(3.85, 1.5, E), waage: P(1.7, 1.5, S), korb: P(3.25, 2.5, W), steine: P(1.5, 3.2, S), tuer: P(2.5, 0.85, S), fenster: P(3.5, 3.4, S) },
    funde: { fund_1: { x: 4.6, z: 0.55 } }
  };

  // ---- Turmstube im Zollstumpf: Alheit. Rund gemauert; für die Zusammenstöße ein Achteck aus Rechtecken ------------------------------------------------
  const rw = (grad, r) => [3.4 + Math.cos(grad * PI / 180) * (r || 3.4), 3.4 + Math.sin(grad * PI / 180) * (r || 3.4)];      // Punkt auf der runden Wand
  const rf = (grad, mehr) => { const p = rw(grad); return F(p[0], p[1], (grad + 180) * PI / 180, Object.assign({ b: 0.55, y: 1.2, h: 0.9 }, mehr)); };
  R.turmstube = {
    name: "Turmstube", b: 6.8, t: 6.8, h: 3.2, rund: { x: 3.4, z: 3.4, r: 3.47, ecken: 16 }, flaechen: [[1, 1, 5.8, 5.8], [0.2, 2.3, 6.6, 4.5], [2.3, 0.2, 4.5, 6.6], [0.5, 1.65, 6.3, 5.15], [1.65, 0.5, 5.15, 6.3]], boden: "dielen", wand: "quader", ton: [0.98, 0.92, 0.84],
    fenster: [rf(0), rf(180), rf(67.5), rf(112.5)],
    tueren: [
      { id: "tuer", art: "tuer", x: 3.4, z: 6.6, blick: N, nach: "aussen", bau: "zollstumpf", tuer: 0, name: "Hinaus" },
      { id: "treppe", art: "treppe", x: 4.55, z: 3.4, blick: W, nach: "pfandkeller", gegen: "treppe", name: "Hinunter in den Pfandkeller" }
    ],
    dinge: [
      D("kellertreppe", 5.6, 3.4, VW, { b: 0.95, l: 1.6 }),
      A(1.15, "zolltafel", 3.4, 0.04, VS, { b: 1.5 }, { id: "zolltafel" }), D("buchpult", 3.4, 0.75, 0, null, { id: "buchpult" }), A(1.12, "buch", 3.4, 0.72, 0, { gross: 1, offen: 1 }, { id: "hauptbuch_alheit", wenn: "hauptbuch.alheit" }),
      D("ofen", 5.3, 1.5, PI / 4, { b: 0.75, t: 0.65, h: 1.5, art: "eisen", kessel: 1 }, { fest: { r: 0.5 } }), D("bett", 1.45, 2.12, 0, { b: 0.9, l: 1.95, decke: "#3f5a3a", kissen: 1 }),
      D("tisch", 1.5, 4.2, 0, { b: 0.8, t: 1.0 }), D("stuhl", 2.4, 4.2, VW), A(0.77, "schale", 1.55, 3.9, 0, { oesen: 1 }), A(0.77, "waage_klein", 1.4, 4.2), A(0.77, "kerze", 1.3, 4.55), A(0.77, "becher", 1.7, 4.5), A(0.77, "buch", 1.6, 4.25, 0.4),
      D("regal", 1.55, 5.65, -2.475, { b: 1.1, h: 1.7, voll: "pfand" }, { fest: { r: 0.55 }, id: "verfallene_pfaender" }), D("lehnstuhl", 4.4, 5.6, -0.31),
      A(1.5, "zoellnerstab", 4.72, 0.3, 0.39, { wand: 1 }), A(0.01, "teppich", 3.3, 3.3, 0, { b: 2.2, t: 2.2, rund: 1, f: "#5c2f2a" }), A(1.5, "haken_leiste", 5.95, 5.05, 2.36, { b: 0.5, dran: ["schluessel", "mantel_gruen"] }),
      A(0, "stock", 2.05, 5.2), D("hocker", 2.55, 2.0, 0, null, { fest: null })
    ],
    lichter: [Li("feuer", 5.05, 0.5, 1.75, 1.0, 6), Li("kerze", 1.3, 1.0, 4.55, 0.8, 4.5, "dunkel", { wenn: "!alheit.schankraum" }), Li("fenster", 4.5, 1.7, 6.0, 0.5, 4.5, "tag"), Li("fenster", 2.3, 1.7, 6.0, 0.5, 4.5, "tag"), Li("fenster", 0.8, 1.7, 3.4, 0.45, 4, "tag"), Li("fenster", 6.0, 1.7, 3.4, 0.45, 4, "tag")],
    plaetze: { tisch: sitz(2.4, 4.2, W, 3.0, 4.2), fenster: sitz(4.4, 5.6, 1.26, 3.9, 4.9), ofen: P(4.55, 2.25, -PI / 4), bett: liegt(1.45, 2.2, S, 2.3, 2.5), zolltafel: P(3.4, 1.6, N), treppe: P(4.2, 3.4, E), tuer: P(3.4, 5.3, S), besucher: P(2.9, 3.5, 2.6) },
    funde: { fund_1: { x: 5.4, z: 4.85 } }
  };

  // ---- Pfandkeller unter dem Zollstumpf: Vorkeller, Pfandgang, Zollschreiberei, Nasse Kammer -----------------------------------------------------------
  const pf = (x, z, dreh, art, saat) => D("pfand_regal", x, z, dreh, { b: 2.0, art: art, saat: saat });
  R.pfandkeller = {
    name: "Pfandkeller", b: 10.2, t: 17.2, h: 2.6, flaechen: [[0, 0, 5.2, 4.2], [1.9, 4.2, 3.3, 4.7], [0.9, 4.7, 4.3, 13.2], [4.3, 7.8, 5.0, 8.9], [5.0, 6.2, 10.0, 10.4], [2.0, 13.2, 3.2, 13.7], [0.2, 13.7, 5.8, 17.2]], boden: "stein", wand: "quader", ton: [0.86, 0.9, 0.95],
    bereiche: [{ id: "vorkeller", name: "Vorkeller", x0: 0, z0: 0, x1: 5.2, z1: 4.45 }, { id: "pfandgang", name: "Pfandgang", x0: 0.9, z0: 4.45, x1: 4.65, z1: 13.45 }, { id: "zollschreiberei", name: "Zollschreiberei", x0: 4.65, z0: 6.2, x1: 10, z1: 10.4 }, { id: "nasse_kammer", name: "Nasse Kammer", x0: 0.2, z0: 13.45, x1: 5.8, z1: 17.2, nass: 0.95 }],
    balken: [[0.9, 6.9, 4.3, 6.9], [0.9, 11.1, 4.3, 11.1]],
    tueren: [
      { id: "treppe", art: "treppe", x: 2.1, z: 0.8, blick: 2.36, nach: "turmstube", gegen: "treppe", name: "Hinauf in die Turmstube" },
      { id: "flusstuer", art: "tuer", x: 3.0, z: 17.2, blick: N, nach: "aussen", an: { x: 150, z: 46.4, blick: S }, name: "Hinaus zum Fluss", zu: "wasser!=tief" }
    ],
    dinge: [
      // Vorkeller
      D("stiege", 3.6, 0.6, VW, { b: 0.9, l: 2.4, h: 2.6, stein: 1 }), D("fass", 0.45, 1.9), D("fass", 0.45, 2.6), D("fass", 0.5, 3.3, 0, { leer: 1 }), D("regal", 5.02, 2.6, VW, { b: 1.8, h: 1.8, voll: "vorrat" }), D("kiste", 4.6, 3.85),
      D("holzstoss", 1.0, 0.3, 0, { b: 1.4 }), A(0, "schranke", 0.6, 4.1, 0), A(1.45, "zollschild", 4.25, 4.17, VN), A(1.75, "laterne", 0.03, 1.2, VO, { wand: 1 }),
      D("sturz", 2.6, 4.45, 0, { b: 1.4, t: 0.5 }, { fest: null }), D("gittertuer", 2.6, 4.45, 0, { b: 1.4 }, { id: "pfandgitter", wenn: "!offen.pfandgang" }), D("gittertuer", 2.6, 4.45, 0, { b: 1.4, offen: 1 }, { id: "pfandgitter_auf", wenn: "offen.pfandgang" }),
      // Pfandgang: hundert Jahre nie ausgelöster Pfänder
      pf(1.15, 5.9, VO, "schuhe", 1), pf(1.15, 8.0, VO, "kram", 2), D("sensenwand", 1.05, 10.1, VO, { b: 2.0 }), pf(1.15, 12.15, VO, "kram", 4),
      pf(4.05, 5.85, VW, "kram", 5), D("standuhr", 4.05, 7.3, VW, null, { id: "pfanduhr" }), D("schaukelpferd", 3.8, 10.1, 1.9, null, { id: "schaukelpferd" }), pf(4.05, 12.15, VW, "schuhe", 7),
      A(2.48, "laterne", 2.6, 6.9, 0, { haengt: 0.45 }), A(2.48, "laterne", 2.6, 11.1, 0, { haengt: 0.45 }), A(0, "spinnweb", 0.9, 13.2, VO), A(0, "spinnweb", 4.3, 4.7, VW), A(0, "spinnweb", 4.3, 13.2, VN),
      D("kiste", 3.85, 9.3, 0.2, { b: 0.6, t: 0.45 }), A(0, "wiege", 3.8, 11.0, 0.3), D("sturz", 2.6, 13.45, 0, { b: 1.2, t: 0.5 }, { fest: null }),
      // Zollschreiberei
      D("sturz", 4.65, 8.35, VW, { b: 1.1, t: 0.7 }, { fest: null }), D("tuer_innen", 4.65, 8.35, VW, { b: 1.1 }, { id: "schreibereituer", wenn: "!offen.schreiberei" }), D("tuer_innen", 4.65, 8.35, VW, { b: 1.1, offen: 1 }, { id: "schreibereituer_auf", wenn: "offen.schreiberei" }),
      D("schrank", 6.6, 6.48, 0, { b: 1.8, offen: 1, voll: "buecher" }, { id: "zollschrank" }), D("schrank", 8.6, 6.48, 0, { b: 1.5 }), D("pult", 8.9, 8.3, 0, { buch: 1 }), { id: "zollbuch", art: "stelle", x: 8.9, z: 8.3, y: 1.05 },
      D("regal", 9.82, 9.3, VW, { b: 1.6, h: 1.8, voll: "rollen" }), D("truhe", 5.9, 10.12, VN, { eisen: 1 }), D("regal", 8.2, 10.2, VN, { b: 1.8, h: 1.7, voll: "kerb" }),
      D("tisch", 6.9, 8.7, 0, { b: 1.2, t: 0.7 }), D("hocker", 6.9, 9.4), A(0.77, "waage_klein", 6.7, 8.65), A(0.77, "kerze", 7.3, 8.5), A(0.77, "schale", 7.05, 8.9, 0, { oesen: 1 }), A(0.77, "buch", 6.55, 8.9, 0.5),
      A(1.3, "wandkarte", 5.03, 9.65, VO), A(0, "spinnweb", 10, 6.2, VW),
      // Nasse Kammer
      A(0, "wasser", 3.0, 15.45, 0, { b: 5.6, t: 3.5, y: 0.1 }, { id: "wasser_normal", wenn: "wasser=normal" }), A(0, "wasser", 3.0, 15.45, 0, { b: 5.6, t: 3.5, y: 0.8 }, { id: "wasser_hoch", wenn: "wasser=hoch" }),
      D("poller", 1.1, 16.3), D("poller", 4.9, 16.3), A(0.9, "eisenring", 0.23, 15.0, VO), A(0.9, "eisenring", 5.77, 15.0, VW), A(0.9, "eisenring", 0.23, 16.4, VO),
      D("truhe", 4.95, 14.3, -0.4, { eisen: 1, nass: 1 }, { id: "zoellnertruhe", fest: { r: 0.5 } }), A(0, "fass", 1.2, 14.5, 0.6, { liegt: 1 }), A(0, "kette", 1.1, 16.3, 0.4)
    ],
    lichter: [
      Li("laterne", 0.3, 1.7, 1.2, 0.8, 5.5), Li("laterne", 2.6, 1.95, 6.9, 0.8, 5.5), Li("laterne", 2.6, 1.95, 11.1, 0.85, 5.5), Li("kerze", 7.3, 1.0, 8.5, 0.8, 5),
      Li("fenster", 3.0, 1.2, 16.6, 0.6, 5, "tag"), Li("fenster", 3.0, 0.6, 15.2, 0.3, 5, "immer", { farbe: [0.3, 0.48, 0.62] })
    ],
    plaetze: {
      treppe: P(1.6, 1.6, S), vorkeller: P(2.6, 2.6, S), gitter: P(2.6, 3.7, S), gang_1: P(2.6, 5.6, S), gang_2: P(2.6, 8.4, S), gang_3: P(2.6, 11.8, S), schuhe: P(1.95, 5.9, W), uhr: P(3.3, 7.3, E), sensen: P(1.85, 10.1, W), schaukelpferd: P(3.0, 10.1, E),
      schreiberei: P(5.6, 8.35, E), pult: P(8.9, 9.1, N), schrank: P(6.6, 7.3, N), tisch: sitz(6.9, 9.4, N, 7.6, 9.5), nasse_tuer: P(2.6, 12.7, S), nasse_kammer: P(3.0, 15.2, S), flusstuer: P(3.0, 16.6, S), truhe: P(4.2, 14.7, E), kampf_1: P(2.6, 7.2, S), kampf_2: P(2.6, 9.4, N)
    },
    funde: { fund_1: { x: 4.9, z: 1.4 }, fund_2: { x: 9.6, z: 10.05 }, fund_3: { x: 0.6, z: 14.1 } }
  };

  // ---- Türen verbinden: an = Ankunft in der anderen Karte, ein = Ankunft in diesem Raum ----------------------------------------------------------------
  const winkel = w => { while (w > PI) w -= 2 * PI; while (w < -PI) w += 2 * PI; return w; };
  for (const id in R) { const r = R[id]; r.id = id; for (const t of r.tueren) t.ein = { x: t.x + Math.cos(t.blick) * 0.8, z: t.z + Math.sin(t.blick) * 0.8, blick: t.blick }; }
  for (const id in R) for (const t of R[id].tueren) {
    if (t.an) continue;
    if (t.nach === "aussen") { const b = ORTE.bau(t.bau), p = ORTE.tuerPunkt(b, b.tueren[t.tuer], 1.0); t.an = { x: p.x, z: p.z, blick: winkel(p.blick + PI) }; }
    else { const g = R[t.nach].tueren.find(q => q.id === t.gegen); t.an = { x: g.ein.x, z: g.ein.z, blick: g.ein.blick }; }
  }
  ORTE.raumTuer = (raum, tuerId) => { const r = R[raum]; return r ? r.tueren.find(t => t.id === tuerId) || null : null; };
  // Zu einer Haustür draußen (Haus und Nummer der Tür) den Raum und die Tür darin finden: → { raum, tuer } oder null
  ORTE.raumEingang = function (bauId, tuerNr) { for (const id in R) for (const t of R[id].tueren) if (t.nach === "aussen" && t.bau === bauId && (t.tuer || 0) === (tuerNr || 0)) return { raum: id, tuer: t }; return null; };
})();
