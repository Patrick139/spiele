// sektoren.js — der Ablauf des Flugs: fünf Sektoren mit je fünf Stationen (Welle, Welle, Zwischenlevel, Welle, Boss), dazwischen das Wurmloch.
// Wer am Schwierigkeitsgrad drehen will, tut es hier.
//   masse    was in der Welle insgesamt zu zerlegen ist (ein großer Brocken zählt 8, ein mittlerer 3, ein kleiner 1, ein riesiger 20)
//   dichte   so viel Masse ist höchstens gleichzeitig unterwegs
//   gegner   [Art, ab welchem Fortschritt der Welle (0..1), Anzahl]
//   arten    Gesteinssorten mit Häufigkeit: 0 Fels, 1 Eis, 2 Magma, 3 Gold, 4 Eisen, 5 Kristall, 6 Schwerkern, 7 Brutgestein
"use strict";
(function (A) {
  const SEKTOREN = [
    { name: "Der zerbrochene Mond", kurz: "Trümmerfeld", komet: 0, ton: [1, 0.72, 0.36],
      funk: "Vor elf Tagen ist der Mond zerbrochen. Niemand weiß, warum. Du fliegst das letzte Bergungsschiff, das noch starten konnte.",
      danach: "Der Koloss war innen hohl. Glatte Wände, wie gefräst. Etwas hat ihn ausgeräumt.",
      leben: 1, kristalle: 1, tempo: 1, arten: [[0, 86], [4, 6], [3, 8]],
      wellen: [
        { masse: 56, dichte: 34, gegner: [["untertasse", 0.45, 1]] },
        { masse: 76, dichte: 42, gegner: [["untertasse", 0.15, 1], ["mine", 0.35, 3], ["untertasse", 0.6, 2]] },
        { masse: 96, dichte: 50, gegner: [["untertasse", 0.1, 2], ["drohne", 0.3, 4], ["mine", 0.5, 4], ["untertasse", 0.7, 2], ["drohne", 0.82, 4]] }
      ], zwischen: "goldader", boss: "koloss",
      himmel: { nebel: [[0.05, 0.09, 0.2], [0.2, 0.09, 0.05], [0.12, 0.14, 0.22]], saat: 1, staerke: 0.42, grund: [0.002, 0.003, 0.007], sonne: [0.58, 0.52, 0.63], sonnenton: [1.75, 1.56, 1.34], oben: [0.045, 0.062, 0.1], unten: [0.012, 0.01, 0.024], ferne: [0.012, 0.017, 0.032], sonnenort: [760, 520], tiefen: [0, 0.004, 0.012], hoehen: [1.02, 1, 0.97], planet: "mond", fern: 0 } },
    { name: "Im Eis", kurz: "Eisgürtel", komet: 1, ton: [0.45, 0.85, 1],
      funk: "Die Spur führt hinaus ins Eis. Hier war noch nie jemand. Trotzdem ist die Schneise frisch.",
      danach: "Er hat nicht gejagt. Er ist vor etwas geflohen.",
      leben: 1.6, kristalle: 1.2, tempo: 1.12, arten: [[1, 52], [0, 30], [5, 11], [3, 7]],
      wellen: [
        { masse: 104, dichte: 52, gegner: [["drohne", 0.1, 5], ["untertasse", 0.35, 2], ["drohne", 0.6, 7]] },
        { masse: 118, dichte: 56, gegner: [["jaeger", 0.1, 1], ["drohne", 0.3, 6], ["mine", 0.5, 5], ["untertasse", 0.65, 2], ["jaeger", 0.8, 1]] },
        { masse: 132, dichte: 60, gegner: [["drohne", 0.08, 7], ["jaeger", 0.3, 2], ["drohne", 0.55, 8], ["untertasse", 0.75, 3]] }
      ], zwischen: "finsternis", boss: "wurm",
      himmel: { nebel: [[0.03, 0.13, 0.2], [0.05, 0.2, 0.22], [0.14, 0.2, 0.28]], saat: 4.4, staerke: 0.46, grund: [0.001, 0.005, 0.009], sonne: [-0.52, 0.6, 0.6], sonnenton: [1.25, 1.55, 1.8], oben: [0.04, 0.085, 0.125], unten: [0.008, 0.016, 0.034], ferne: [0.008, 0.026, 0.04], sonnenort: [-740, 520], tiefen: [0, 0.008, 0.014], hoehen: [0.96, 1, 1.04], planet: "eis", fern: 1 } },
    { name: "Glutfeld", kurz: "Glutfeld", komet: 2, ton: [1, 0.42, 0.14],
      funk: "Eine ganze Welt, zu Erz verarbeitet. Die Öfen brennen noch, obwohl niemand mehr da ist, der sie braucht.",
      danach: "Die Schmiede hat bis zuletzt gearbeitet. Auf ihrer Liste stand als Nächstes: Erde.",
      leben: 2.4, kristalle: 1.4, tempo: 1.24, arten: [[2, 46], [0, 28], [4, 18], [3, 8]],
      wellen: [
        { masse: 126, dichte: 56, gegner: [["jaeger", 0.08, 2], ["mine", 0.25, 5], ["jaeger", 0.45, 2], ["drohne", 0.7, 8]] },
        { masse: 142, dichte: 60, gegner: [["untertasse", 0.06, 2], ["jaeger", 0.25, 2], ["lanze", 0.45, 1], ["drohne", 0.6, 9], ["jaeger", 0.8, 2]] },
        { masse: 156, dichte: 64, gegner: [["jaeger", 0.06, 3], ["lanze", 0.3, 1], ["mine", 0.45, 6], ["jaeger", 0.6, 3], ["lanze", 0.8, 2]] }
      ], zwischen: "sonnensturm", boss: "schmiede",
      himmel: { nebel: [[0.2, 0.05, 0.03], [0.26, 0.1, 0.03], [0.12, 0.04, 0.07]], saat: 8.1, staerke: 0.4, grund: [0.007, 0.002, 0.002], sonne: [0.6, -0.4, 0.68], sonnenton: [1.95, 1.2, 0.78], oben: [0.1, 0.04, 0.035], unten: [0.03, 0.008, 0.01], ferne: [0.034, 0.012, 0.01], sonnenort: [820, -420], tiefen: [0.012, 0.002, 0.002], hoehen: [1.04, 0.99, 0.93], planet: "glut", fern: 2 } },
    { name: "Die stille Flotte", kurz: "Stille Flotte", komet: 7, ton: [0.42, 1, 0.55],
      funk: "Hunderte Schiffe, alle mit dem Bug in dieselbe Richtung. Keines hat sich gewehrt. Einige Triebwerke laufen noch.",
      danach: "Im Logbuch des Mutterschiffs steht nur ein Satz: „Wir wollten es zurückbringen.“",
      leben: 3.4, kristalle: 1.65, tempo: 1.34, arten: [[0, 28], [4, 28], [7, 26], [5, 11], [3, 7]],
      wellen: [
        { masse: 138, dichte: 56, gegner: [["lanze", 0.08, 2], ["drohne", 0.25, 8], ["jaeger", 0.45, 3], ["traeger", 0.7, 1]] },
        { masse: 152, dichte: 60, gegner: [["traeger", 0.08, 1], ["lanze", 0.35, 2], ["jaeger", 0.55, 3], ["drohne", 0.8, 9]] },
        { masse: 168, dichte: 62, gegner: [["jaeger", 0.06, 3], ["traeger", 0.25, 1], ["lanze", 0.45, 2], ["drohne", 0.62, 9], ["traeger", 0.8, 1]] }
      ], zwischen: "geleit", boss: "mutterschiff",
      himmel: { nebel: [[0.04, 0.13, 0.09], [0.12, 0.06, 0.2], [0.1, 0.2, 0.12]], saat: 12.7, staerke: 0.42, grund: [0.002, 0.005, 0.004], sonne: [-0.5, -0.5, 0.7], sonnenton: [1.2, 1.55, 1.15], oben: [0.05, 0.08, 0.075], unten: [0.02, 0.012, 0.034], ferne: [0.012, 0.024, 0.022], sonnenort: [-780, -460], tiefen: [0.003, 0.008, 0.006], hoehen: [0.98, 1.02, 0.97], planet: "gas", fern: 4 } },
    { name: "Wo alles hinfällt", kurz: "Das Loch", komet: 5, ton: [0.78, 0.5, 1],
      funk: "Am Ende der Spur liegt kein Ort. Nur ein Loch, in das alles fällt. Und darin schlägt etwas.",
      danach: "",
      leben: 4.7, kristalle: 1.9, tempo: 1.44, arten: [[6, 14], [0, 20], [1, 19], [2, 19], [4, 14], [5, 8], [3, 6]],
      wellen: [
        { masse: 152, dichte: 60, gegner: [["jaeger", 0.06, 3], ["lanze", 0.22, 2], ["drohne", 0.42, 9], ["traeger", 0.6, 1], ["jaeger", 0.8, 3]] },
        { masse: 168, dichte: 64, gegner: [["traeger", 0.06, 1], ["jaeger", 0.25, 3], ["lanze", 0.42, 3], ["mine", 0.58, 7], ["jaeger", 0.72, 3], ["drohne", 0.86, 10]] },
        { masse: 184, dichte: 66, gegner: [["lanze", 0.05, 2], ["traeger", 0.2, 1], ["jaeger", 0.38, 4], ["drohne", 0.55, 10], ["traeger", 0.7, 2], ["lanze", 0.85, 2]] }
      ], zwischen: "echo", boss: "herz",
      himmel: { nebel: [[0.09, 0.05, 0.16], [0.18, 0.07, 0.08], [0.09, 0.08, 0.16]], saat: 17.3, staerke: 0.3, grund: [0.002, 0.001, 0.005], sonne: [0.2, 0.62, 0.76], sonnenton: [1.55, 1.25, 1.1], oben: [0.06, 0.045, 0.1], unten: [0.02, 0.008, 0.03], ferne: [0.016, 0.01, 0.028], sonnenort: [0, 1500], tiefen: [0.004, 0, 0.012], hoehen: [1.02, 0.98, 1.0], planet: "loch", fern: 6 } }
  ];
  const ZWISCHEN = {
    goldader: { name: "Goldader", text: "Alles Gold, und nichts schießt zurück. Hol dir, was du kriegen kannst.", zeit: 26 },
    finsternis: { name: "Finsternis", text: "Die Sonne ist weg. Du siehst nur, was dein Scheinwerfer und deine Schüsse beleuchten." },
    sonnensturm: { name: "Sonnensturm", text: "Wenn die Warnung kommt: hinter einen großen Brocken, in den Schatten. Sonst verbrennst du.", wellen: 5 },
    geleit: { name: "Geleitschutz", text: "Ein Frachter mit Überlebenden. Bring ihn durch.", zeit: 48 },
    echo: { name: "Dein Echo", text: "Etwas fliegt dir entgegen. Es fliegt genau wie du." }
  };
  const BOSSE = { koloss: "Der Koloss", wurm: "Der Flüchtling", schmiede: "Die Schmiede", mutterschiff: "Das Mutterschiff", herz: "Das Herz" };
  const STATION = ["1. Welle", "2. Welle", "Zwischenlevel", "3. Welle", "Boss"];
  const ENDE = ["Als das Herz stillsteht, wird es zum ersten Mal leise.", "Über der Erde legen sich die Trümmer langsam zu einem Ring.", "Es wird keinen Vollmond mehr geben. Aber die Nächte bleiben hell."];
  A.Sektoren = { SEKTOREN, ZWISCHEN, BOSSE, STATION, ENDE };
})(window.AST);
