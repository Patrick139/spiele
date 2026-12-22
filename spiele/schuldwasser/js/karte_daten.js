// karte_daten.js — was wo steht: Häuser, Bohlenwege, Stellen für Leute und Szenen, Namen der Gegenden, Innenräume.
// Nur Daten, keine Regeln. Die Bedingungen (wenn) stehen in der Sprache aus bedingung.js.
// Drehung: Bogenmaß um die Hochachse, 0 = Längsseite in Ost-West-Richtung. Seiten n/o/s/w gelten für das ungedrehte Haus.
"use strict";
var ORTE = (function () {
  const O = {};

  // ---- Häuser: x/z Mitte, b/t Breite und Tiefe, h Traufhöhe, first = Höhe des Dachs darüber, y = Boden ---------------------------------------
  // tueren: [{ seite, pos (Meter von der Mitte der Wand), raum, breit }]; fenster: Zahl je Seite, z. B. { n: 3, s: 2 }
  O.BAUTEN = [
    { id: "gasthaus", name: "Zum Halben Holz", x: 78, z: 117, b: 14, t: 9, h: 3.4, first: 4.6, y: 2.5, dreh: 0, wand: "fachwerk", dach: "reet", kamin: [3.5, 0.6], fenster: { n: 4, s: 3, w: 2 }, tueren: [{ seite: "n", pos: 0, raum: "gasthaus" }], schild: "halbes_holz" },
    { id: "kerbkammer", name: "Kerbkammer", x: 88.6, z: 118.2, b: 7, t: 6.4, h: 2.7, first: 2.6, y: 2.5, dreh: 0, wand: "fachwerk", dach: "reet", fenster: { n: 1, s: 1 }, tueren: [{ seite: "o", pos: 1.4, raum: "kerbkeller", art: "luke" }] },
    { id: "laden", name: "Ilses Kramladen", x: 58.4, z: 97.4, b: 8.4, t: 7.2, h: 2.9, first: 3.6, y: 2.3, dreh: 0.06, wand: "fachwerk", dach: "schindel", kamin: [-2.6, 0], fenster: { o: 2, s: 2, n: 1 }, tueren: [{ seite: "o", pos: -0.8, raum: "laden" }], schild: "laden" },
    { id: "schmiede", name: "Schmiede", x: 37.6, z: 109.6, b: 9.4, t: 7.4, h: 3.0, first: 3.5, y: 2.6, dreh: -0.12, wand: "feldstein", dach: "schindel", kamin: [-2.2, -1.6], fenster: { s: 2, n: 1 }, tueren: [{ seite: "o", pos: 0.6, raum: "schmiede", breit: 2.2 }], vordach: { seite: "o", tief: 3 } },
    { id: "faehrhaus", name: "Fährhaus", x: 64.6, z: 87.4, b: 6.6, t: 5, h: 2.6, first: 2.9, y: 2.1, dreh: 0.04, wand: "bretter", dach: "reet", kamin: [-1.8, 0.4], fenster: { n: 2, s: 1 }, tueren: [{ seite: "o", pos: 0.3, raum: "faehrhaus" }] },
    { id: "langebank", name: "Lange Bank", x: 122, z: 114.4, b: 16.4, t: 6.2, h: 2.4, first: 2.7, y: 1.9, dreh: 0.05, wand: "bretter", dach: "soden", kamin: [5.8, 0], fenster: { n: 4, s: 2 }, tueren: [{ seite: "n", pos: -3.4, raum: "langebank" }] },
    { id: "harmhaus", name: "Harms Haus", x: 88, z: 143.6, b: 8.6, t: 7, h: 2.8, first: 3.6, y: 2.9, dreh: -0.08, wand: "fachwerk", dach: "reet", kamin: [2.4, 0], fenster: { n: 2, o: 1, w: 2 }, laeden: true, tueren: [{ seite: "n", pos: 0.8, raum: "harmhaus" }] },
    { id: "schuppen", name: "Bootsschuppen", x: 152, z: 90.8, b: 9.4, t: 6, h: 2.7, first: 2.6, y: 1.25, dreh: 0.1, wand: "bretter", dach: "soden", fenster: { s: 1, o: 1 }, tueren: [{ seite: "s", pos: -1.2, raum: "schuppen" }] },
    { id: "waage", name: "Die Waage", x: 189.6, z: 120.4, b: 5.6, t: 4.6, h: 2.6, first: 2.0, y: 0.95, dreh: 0.12, wand: "bretter", dach: "schindel", fenster: { w: 1, s: 1 }, tueren: [{ seite: "n", pos: 0, raum: "waage" }], auf: "pfosten" },
    { id: "zollstumpf", name: "Zollstumpf", x: 150, z: 21, b: 9, t: 9, h: 8.6, first: 0, y: 14.4, dreh: 0.2, wand: "quader", dach: "ruine", fenster: { s: 1, o: 2, w: 2 }, tueren: [{ seite: "s", pos: 0, raum: "turmstube" }] },
    // Häuser ohne begehbaren Raum
    { id: "kasshaus", name: "Haus Wiebe", x: 104.6, z: 97.2, b: 7, t: 6, h: 2.6, first: 3.0, y: 2.1, dreh: 0.09, wand: "fachwerk", dach: "reet", kamin: [2, 0], fenster: { s: 2, o: 1, w: 1 }, tueren: [{ seite: "s", pos: -1, raum: null }] },
    { id: "torfschuppen", name: "Torfschuppen", x: 108.6, z: 128.4, b: 10, t: 5.4, h: 2.6, first: 2.0, y: 2.0, dreh: 0.22, wand: "latten", dach: "soden", tueren: [{ seite: "n", pos: 0, raum: null, breit: 3 }] },
    { id: "leerhaus", name: "das leere Haus", x: 53.6, z: 131.6, b: 7.4, t: 6.4, h: 2.6, first: 3.2, y: 2.7, dreh: 0.5, wand: "fachwerk", dach: "reet_alt", fenster: { n: 2, o: 1 }, laeden: true, tueren: [{ seite: "n", pos: 0, raum: null, zu: true }] },
    { id: "huehnerhaus", name: "Hühnerstall", x: 69.6, z: 128.6, b: 2.6, t: 2, h: 1.3, first: 0.9, y: 2.6, dreh: -0.2, wand: "bretter", dach: "schindel" }
  ];
  O.bau = id => O.BAUTEN.find(b => b.id === id);
  // Punkt vor einer Tür (abstand Meter von der Wand) und Blickrichtung hinein
  O.tuerPunkt = function (b, t, abstand) {
    const q = { n: [t.pos, -b.t / 2, 0, -1], s: [t.pos, b.t / 2, 0, 1], o: [b.b / 2, t.pos, 1, 0], w: [-b.b / 2, t.pos, -1, 0] }[t.seite], a = abstand === undefined ? 0.9 : abstand, x = q[0] + q[2] * a, z = q[1] + q[3] * a, c = Math.cos(b.dreh), s = Math.sin(b.dreh);
    return { x: b.x + x * c - z * s, z: b.z + x * s + z * c, blick: Math.atan2(-(q[2] * s + q[3] * c), -(q[2] * c - q[3] * s)) };
  };

  // ---- Bohlenwege, Stege, Trittsteine: Flächen über dem Boden -------------------------------------------------------------------------------
  // [Name in GEL.BOHLEN oder eigene Punkte, Breite, Höhe, Bedingung]
  O.STEGE = [
    { id: "waage", linie: "waage", breite: 1.6, y: 0.95 }, { id: "seichte", linie: "seichte", breite: 1.5, y: 0.92 }, { id: "elle", linie: "elle", breite: 1.5, y: 0.92 },
    { id: "stich", linie: "stich", breite: 1.4, y: 0.92 }, { id: "rueck", linie: "rueck", breite: 1.4, y: 0.95 },
    { id: "waagepodest", punkte: [[182.5, 116], [196.4, 117]], breite: 6.4, y: 0.95 }, { id: "waagepodest2", punkte: [[185, 122], [194, 123]], breite: 7, y: 0.95 },
    { id: "laende_s", punkte: [[78, 84.6], [78, 79]], breite: 4.6, y: 0.75, rampe: 1.6 }, { id: "laende_n", punkte: [[78, 44.6], [78, 50.6]], breite: 4.2, y: 0.75, rampe: 1.4 },
    { id: "schuppensteg", punkte: [[147.6, 87.4], [147, 79.4]], breite: 1.8, y: 0.62 }
  ];
  O.TRITTSTEINE = [[30.2, 203.6], [29.6, 204.9], [30.4, 206.2], [29.7, 207.5], [30.3, 208.8], [29.8, 210.1]];

  // ---- Stellen: hier stehen, sitzen, arbeiten Leute; karte "aussen" oder ein Innenraum. blick = Richtung (0 = Osten, PI/2 = Süden) ---------------
  const N = -Math.PI / 2, S = Math.PI / 2, W = Math.PI, E = 0;
  O.PLAETZE = {
    start: { x: 78, z: 65, blick: N },                                            // auf der Fähre
    platz: { x: 78, z: 101, blick: N }, brunnen: { x: 72.2, z: 100.4, blick: E }, kerbpfahl: { x: 81.6, z: 87.2, blick: W },
    bank_gasthaus: { x: 73.2, z: 111.4, blick: N, sitz: 0.46 }, bank_gasthaus2: { x: 74.6, z: 111.4, blick: N, sitz: 0.46 },
    laende: { x: 76.6, z: 83.4, blick: N }, laende_neben: { x: 80.2, z: 84.4, blick: N }, laende_nord: { x: 78, z: 46.2, blick: N },
    schmiede_vor: { x: 44.6, z: 109.4, blick: E }, angelplatz: { x: 57.4, z: 80.8, blick: N }, angelplatz2: { x: 59, z: 80.9, blick: N },
    laden_vor: { x: 64.2, z: 97.6, blick: E }, moorrand: { x: 131, z: 124, blick: E }, garten: { x: 58, z: 104.4, blick: S },
    langebank_vor: { x: 117, z: 109.8, blick: N }, schleifplatz: { x: 128.4, z: 109.6, blick: N }, feuer_langebank: { x: 121, z: 106.8, blick: S },
    schuppen_vor: { x: 150.6, z: 95.6, blick: S }, schuppensteg: { x: 147, z: 80.6, blick: N },
    waage_vor: { x: 187.4, z: 116.4, blick: N }, waage_neben: { x: 193.8, z: 116.8, blick: N },
    stich_1: { x: 199.4, z: 121, blick: E }, stich_2: { x: 173.2, z: 137.6, blick: S }, stich_3: { x: 160, z: 122.4, blick: S },
    elle_1: { x: 188.6, z: 163.4, blick: S }, elle_2: { x: 195.6, z: 164.4, blick: E }, elle_3: { x: 186, z: 157.6, blick: W },
    alter_stich: { x: 236.6, z: 185.6, blick: E }, glocke: { x: 217.6, z: 88, blick: N }, seichte_sued: { x: 221.4, z: 83, blick: N }, seichte_mitte: { x: 221.6, z: 66, blick: N }, seichte_nord: { x: 222, z: 48.4, blick: N },
    jorin_feuer: { x: 107, z: 42.4, blick: S }, jorin_neben: { x: 109.4, z: 42.8, blick: W }, zollstumpf_vor: { x: 149, z: 27.4, blick: S }, aussicht: { x: 156, z: 27.6, blick: S },
    lager: { x: 205.4, z: 25, blick: S }, lager_2: { x: 208.6, z: 27.6, blick: W }, lager_3: { x: 202.4, z: 28.4, blick: E }, lager_wache: { x: 206, z: 34, blick: S }, strasse: { x: 42, z: 23.4, blick: W }, kehle: { x: 22, z: 6, blick: N },
    nasse_kammer: { x: 150, z: 46.4, blick: N }, harm_vor: { x: 88.6, z: 138.6, blick: S }, trittsteine: { x: 30, z: 201.6, blick: S }, hohlweg: { x: 37, z: 156, blick: S }, luke: { x: 93.4, z: 119.8, blick: W }
  };

  // ---- Gegenden: Name erscheint beim Betreten; die erste passende gilt -------------------------------------------------------------------------
  O.GEGENDEN = [
    { id: "seichte", name: "Die Seichte", x: 221, z: 74, r: 21 }, { id: "elle", name: "Schwarze Elle", x: 192, z: 164, r: 17 }, { id: "alterstich", name: "Alter Stich", x: 239, z: 186, r: 14 }, { id: "waage", name: "An der Waage", x: 190, z: 118, r: 13 },
    { id: "zollstumpf", name: "Zollstumpf", x: 150, z: 22, r: 19 }, { id: "lager", name: "Erlenbruch", x: 206, z: 26, r: 22 }, { id: "kehle", name: "Die Kehle", x: 24, z: 8, r: 16 }, { id: "laende", name: "Die Lände", x: 78, z: 84, r: 9 },
    { id: "hohlweg", name: "Hohlweg", x: 34, z: 168, r: 38 }, { id: "drueben", name: "Drüben", x0: 0, z0: 0, x1: 260, z1: 51 }, { id: "sodden", name: "Der Sodden", x0: 132, z0: 84, x1: 260, z1: 206 }, { id: "zehrstade", name: "Zehrstade", x0: 20, z0: 80, x1: 134, z1: 152 }
  ];
  O.gegend = (x, z) => O.GEGENDEN.find(g => g.r ? Math.hypot(x - g.x, z - g.z) < g.r : x >= g.x0 && x <= g.x1 && z >= g.z0 && z <= g.z1) || null;

  // Baugründe für das Gelände
  GEL.grund = O.BAUTEN.map(b => { const c = Math.abs(Math.cos(b.dreh)), s = Math.abs(Math.sin(b.dreh)); return [b.x, b.z, (b.b * c + b.t * s) / 2 + 0.7, (b.b * s + b.t * c) / 2 + 0.7, b.auf === "pfosten" ? 0.5 : b.y - 0.06, b.id === "zollstumpf" ? 7 : 4]; });
  return O;
})();
