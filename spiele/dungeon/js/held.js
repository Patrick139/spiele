// held.js — die drei Helden: Werte, Farben, Markierung (Anzeige: oberflaeche.js).
// Alle Werte hier zum Nachjustieren. Kein Modul; globale Variablen.

var HELDEN = [
  { id: "garrick", name: "Garrick", klasse: "Krieger", klasseId: "krieger", person: "Elsa", sucht: "seine Tochter Elsa, sieben Jahre alt",
    leben: 20, tempo: 104, ausdauer: 100, mana: 80, reichweite: 62, axtAb: 1.5, licht: 0, trank: 6,
    waffe: "schwert", kurz: "Hält viel aus und trifft weit. Dafür ist er langsam und hat wenig Mana.",
    farben: { haut: "#d1a47c", haar: "#4a3a2c", rock: "#5d6470", umhang: "#3b2a2e", guertel: "#2c2118", beine: "#3c3a3e" } },
  { id: "mara", name: "Mara", klasse: "Druide", klasseId: "druide", person: "Jonas", sucht: "ihren Bruder Jonas, elf Jahre alt",
    leben: 14, tempo: 124, ausdauer: 130, mana: 100, reichweite: 54, axtAb: 0.9, licht: 0, trank: 6,
    waffe: "beil", kurz: "Schnell, hält aber wenig aus. Ihr Wurfbeil ist gleich wieder da.",
    farben: { haut: "#e0b998", haar: "#6a3a22", rock: "#46603f", umhang: "#2f4a34", guertel: "#3a2a1c", beine: "#4a3a2c" } },
  { id: "anselm", name: "Bruder Anselm", klasse: "Zauberer", klasseId: "zauberer", person: "Lene", sucht: "Lene, neun Jahre alt, die er aufgezogen hat",
    leben: 16, tempo: 109, ausdauer: 100, mana: 130, reichweite: 58, axtAb: 1.3, licht: 54, trank: 8, manaReg: 1.6,
    waffe: "stab", kurz: "Sieht mit seiner Laterne weiter. Er hat am meisten Mana, und Tränke helfen ihm besser.",
    farben: { haut: "#d9b595", haar: "#8a8478", rock: "#6a5038", umhang: "#6a5038", guertel: "#d8cfa8", beine: "#4a3a2c" } }
];

var HELD = 0;            // gewaehlter Held (Index in HELDEN)
var HELD_AUSWAHL = 0;    // Markierung im Auswahlbildschirm
