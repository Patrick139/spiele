// musik.js — leise Musik zu einzelnen Buchseiten, im Browser gerechnet (WebAudio, derselbe Ausgang wie TOENE in js/stimme.js). Kein Modul; globales Objekt MUSIK.
// MUSIK.spiele("karte") blendet ein Stück ein und spielt es im Kreis, MUSIK.spiele("") blendet es aus; ist es dasselbe Stück wie auf der Seite davor, läuft es ohne Unterbrechung weiter.
// MUSIK.leiser(true) macht Platz, solange die Stimme spricht, MUSIK.platzMachen() einen Augenblick lang für das Geräusch beim Antippen. Ist die Seite nicht zu sehen (Handy gesperrt, anderer Reiter), schweigt die Musik.
//
// „Sternenkarte“ ist ein eigenes Stück (ruhig, geheimnisvoll, wie an Bord eines Raumschiffs): 16 Takte, 76 Schläge je Minute, d-Moll mit offenen Akkorden.
// Vier Stimmen: Fläche (lange Akkorde), Grundton, Perlen (fünf Töne im Kreis über Achteln, deshalb fällt die Betonung in jedem Takt anders) und eine langsame Glasstimme, die nur manchmal kommt.
// Dazu ein Hauch Sternenwind und ab und zu ein Funkeln.
// „Eis“ gehört zu den Eishöhlen im Mars-Buch: 16 Takte, 60 Schläge je Minute, fis-Moll und A-Dur, alles höher und mit mehr Luft; die Perlen lassen Lücken (muster), dazwischen tropft es (tropfen).
// „Schweben“ gehört zu Seite 8 im Mond-Buch (Mampfi treibt ins Weltall): 16 Takte, 52 Schläge je Minute, Dur-Akkorde mit großer Septime, die nirgends ankommen; wenige Perlen, eine weite Glasstimme.
// „Sturmauge“ gehört zu Seite 10 und 11 im Jupiter-Buch (das rote Auge): 16 Takte, 63 Schläge je Minute, c-Moll, tief und mit viel Wind; die Perlen gehen im Kreis (3 + 3 + 2), am Schluss drängt G-Dur wieder zum Anfang.
// „Ringe“ gehört zu Seite 5 und 8 im Saturn-Buch: 16 Takte, 84 Schläge je Minute, G-Dur mit einem hellen cis, wie eine Spieluhr. Jede Perle hat ihre eigene Bahn (kreise): Die höchste kommt alle drei Achtel, die tiefste alle acht.
// So ist es auch am Saturn: Das Eis innen im Ring kreist schneller als das Eis außen. Alle zusammen treffen sie sich fast nie.
// „Tiefe“ gehört zu Seite 12 und 13 im ersten Meer-Buch (die Kommandozentrale in der Wanne): 16 Takte, 56 Schläge je Minute, As-Dur und f-Moll. Die Perlen laufen hinauf und wieder hinunter wie eine Welle
// (folge), ab und zu fällt ein Tropfen, und weit weg singt manchmal ein Wal (wal).
// „Riesenrad“ gehört zu Seite 6 im Uranus-Buch: ein Walzer wie aus einer Drehorgel, 32 Takte, 138 Schläge je Minute, F-Dur (walzer). Statt der Fläche geht es tief, hoch, hoch; die Glasstimme spielt hier eine Orgelpfeife.
// Gegen Ende rutscht er kurz nach Des-Dur, da ist man ganz oben und sieht die Sterne.
// „Geburtstag“ gehört zu Seite 3 und 14 im Neptun-Buch: das Geburtstagslied als Walzer aus der Drehorgel, 20 Takte, 126 Schläge je Minute, F-Dur. Die Melodie („Good Morning to All“) ist von Mildred J. Hill und wurde 1893
// gedruckt, sie ist gemeinfrei; Begleitung und Zwischenspiel sind neu. Beim ersten Mal spielt eine Pfeife allein, beim zweiten Mal kommt eine zweite Stimme dazu.
// „Verkehrt“ gehört zu Seite 10 im Neptun-Buch (bei Itti geht alles verkehrt): dasselbe Lied rückwärts, vom letzten Ton zum ersten, und jeder Ton kommt langsam und bricht dann ab, wie bei einem Tonband, das rückwärts läuft.
// „Zwerge“ gehört zu Seite 10 im Pluto-Buch, „Zwergenfest“ zu Seite 14: „In der Halle des Bergkönigs“ aus „Peer Gynt“ von Edvard Grieg (1875, gemeinfrei), h-Moll, 28 Takte (marsch). Zuerst schleichen sie auf Zehenspitzen
// (108 Schläge je Minute, gezupft, ganz tief), am Schluss wird gefeiert (150 Schläge, dazu Glöckchen und ein Amboss). Der Bass geht hin und her, dazwischen zupft es kurz.
// Töne als Nummern wie auf dem Klavier (MIDI): 60 = c', 62 = d', 69 = a'. Ein Akkord dauert zwei Takte, also 16 Achtel, im Walzer 12. Steht bei einem Stück takt, dauert er so viele Achtel (6: im Walzer jeden Takt ein neuer Akkord).

var MUSIK = {
  STUECKE: {
    karte: {
      achtel: 60 / 76 / 2, laut: 0.62,
      // bass: Grundton; flaeche: lange Töne; perlen: fünf Töne im Kreis; glas: [Achtel im Akkord, Ton, Länge in Achteln]; bei der Orgelpfeife dazu, wenn sie leiser sein soll, die Lautstärke
      akkorde: [
        { bass: 38, flaeche: [53, 57, 60, 64], perlen: [62, 69, 64, 72, 65] },
        { bass: 34, flaeche: [53, 57, 62, 64], perlen: [62, 69, 64, 70, 65] },
        { bass: 33, flaeche: [55, 57, 60, 64], perlen: [60, 67, 64, 72, 69], glas: [[0, 81, 4], [4, 79, 2], [6, 76, 6], [12, 72, 4]] },
        { bass: 31, flaeche: [53, 58, 60, 62], perlen: [62, 70, 65, 72, 67], glas: [[0, 74, 6], [6, 77, 2], [8, 79, 8]] },
        { bass: 38, flaeche: [57, 62, 64, 69], perlen: [62, 69, 64, 72, 65] },
        { bass: 36, flaeche: [55, 57, 62, 64], perlen: [60, 67, 62, 69, 64] },
        { bass: 34, flaeche: [53, 57, 60, 62], perlen: [62, 69, 65, 72, 74], glas: [[0, 77, 4], [4, 74, 4], [8, 76, 2], [10, 77, 6]] },
        { bass: 33, flaeche: [55, 57, 62, 64], perlen: [64, 69, 62, 67, 71], glas: [[0, 76, 8], [8, 74, 2], [10, 76, 6]] }
      ]
    },
    eis: {
      achtel: 60 / 60 / 2, laut: 0.6, muster: [1, 0, 1, 1, 0, 1, 0, 0], tropfen: 13,          // muster: welche Achtel eine Perle haben; tropfen: nach so vielen Achteln fällt einer
      akkorde: [
        { bass: 42, flaeche: [57, 61, 64, 68], perlen: [78, 85, 80, 88, 81], glas: [[0, 73, 6], [8, 76, 7]] },
        { bass: 38, flaeche: [57, 61, 64, 68], perlen: [81, 85, 80, 88, 78] },
        { bass: 33, flaeche: [56, 59, 64, 69], perlen: [76, 83, 80, 88, 81], glas: [[2, 71, 4], [8, 68, 6]] },
        { bass: 40, flaeche: [57, 59, 64, 66], perlen: [76, 83, 78, 88, 81] },
        { bass: 42, flaeche: [57, 61, 66, 68], perlen: [78, 85, 81, 90, 80], glas: [[0, 78, 4], [6, 76, 2], [8, 73, 8]] },
        { bass: 35, flaeche: [57, 61, 62, 66], perlen: [74, 81, 78, 86, 85] },
        { bass: 38, flaeche: [54, 57, 61, 64], perlen: [74, 81, 76, 85, 78], glas: [[4, 69, 4], [10, 73, 6]] },
        { bass: 40, flaeche: [56, 59, 62, 66], perlen: [76, 80, 83, 86, 78], glas: [[0, 71, 6], [8, 68, 8]] }
      ]
    },
    schweben: {
      achtel: 60 / 52 / 2, laut: 0.62, muster: [1, 0, 0, 1, 0, 0, 1, 0],
      akkorde: [
        { bass: 41, flaeche: [57, 60, 64, 67], perlen: [77, 84, 79, 88, 81], glas: [[0, 76, 8], [10, 79, 6]] },
        { bass: 44, flaeche: [56, 60, 63, 67], perlen: [75, 84, 80, 87, 79], glas: [[2, 80, 8], [12, 75, 4]] },
        { bass: 37, flaeche: [56, 60, 61, 65], perlen: [77, 84, 80, 89, 85], glas: [[0, 72, 12]] },
        { bass: 46, flaeche: [58, 62, 65, 69], perlen: [77, 86, 81, 89, 82], glas: [[4, 77, 6], [10, 81, 6]] },
        { bass: 39, flaeche: [58, 62, 63, 67], perlen: [79, 86, 82, 91, 87], glas: [[0, 74, 10]] },
        { bass: 44, flaeche: [60, 63, 67, 72], perlen: [80, 87, 84, 91, 79] },
        { bass: 37, flaeche: [56, 60, 65, 68], perlen: [77, 84, 80, 89, 87], glas: [[0, 80, 6], [6, 79, 4], [10, 72, 6]] },
        { bass: 36, flaeche: [58, 60, 65, 67], perlen: [76, 84, 79, 89, 82], glas: [[4, 74, 10]] }
      ]
    },
    sturmauge: {
      achtel: 60 / 63 / 2, laut: 0.6, muster: [1, 1, 0, 1, 1, 0, 1, 0], wind: 3.2,             // muster 3 + 3 + 2: Es dreht sich; wind: so viel mal mehr Wind als sonst
      akkorde: [
        { bass: 36, flaeche: [55, 60, 63, 67], perlen: [72, 79, 75, 82, 74] },
        { bass: 44, flaeche: [56, 60, 63, 67], perlen: [72, 80, 75, 84, 79], glas: [[0, 75, 4], [4, 72, 4], [8, 67, 7]] },
        { bass: 41, flaeche: [56, 60, 63, 67], perlen: [72, 77, 75, 80, 84] },
        { bass: 43, flaeche: [55, 58, 60, 65], perlen: [74, 79, 77, 82, 72], glas: [[2, 74, 4], [6, 77, 2], [8, 74, 7]] },
        { bass: 39, flaeche: [55, 58, 62, 67], perlen: [75, 82, 79, 86, 74], glas: [[0, 79, 6], [8, 77, 2], [10, 74, 5]] },
        { bass: 37, flaeche: [56, 60, 61, 65], perlen: [73, 80, 77, 84, 75] },
        { bass: 44, flaeche: [56, 60, 63, 67], perlen: [75, 80, 79, 87, 72], glas: [[0, 72, 6], [6, 75, 2], [8, 80, 7]] },
        { bass: 43, flaeche: [55, 59, 62, 65], perlen: [74, 79, 77, 83, 71], glas: [[4, 71, 10]] }
      ]
    },
    ringe: {
      achtel: 60 / 84 / 2, laut: 0.6, muster: [0], kreise: [3, 4, 5, 7, 8],                    // muster 0: keine Perlen im Takt; kreise: alle so viele Achtel kommt die erste, zweite … Perle des Akkords
      akkorde: [
        { bass: 43, flaeche: [55, 59, 62, 66], perlen: [86, 83, 78, 74, 67], glas: [[0, 74, 6], [8, 78, 6]] },
        { bass: 40, flaeche: [55, 59, 62, 66], perlen: [86, 83, 79, 71, 64] },
        { bass: 36, flaeche: [55, 59, 64, 66], perlen: [88, 83, 78, 76, 67], glas: [[0, 79, 4], [4, 78, 4], [8, 76, 7]] },
        { bass: 38, flaeche: [54, 57, 61, 64], perlen: [88, 81, 78, 73, 69], glas: [[2, 73, 4], [6, 76, 8]] },
        { bass: 35, flaeche: [54, 57, 62, 66], perlen: [86, 81, 78, 74, 66] },
        { bass: 40, flaeche: [55, 57, 59, 62], perlen: [88, 83, 81, 74, 67], glas: [[0, 71, 6], [6, 74, 2], [8, 79, 7]] },
        { bass: 33, flaeche: [55, 60, 64, 67], perlen: [88, 84, 79, 76, 69], glas: [[0, 76, 8], [10, 72, 5]] },
        { bass: 38, flaeche: [55, 57, 60, 64], perlen: [84, 81, 79, 74, 69], glas: [[4, 74, 10]] }
      ]
    },
    riesenrad: {
      achtel: 60 / 138 / 2, laut: 0.8, walzer: true, muster: [0, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 1],
      akkorde: [
        { bass: 41, flaeche: [57, 60, 65], perlen: [89, 93, 96, 84, 91], glas: [[0, 77, 2], [2, 81, 2], [4, 84, 2], [6, 86, 4], [10, 84, 2]] },
        { bass: 43, flaeche: [58, 60, 64], perlen: [88, 91, 94, 84, 86], glas: [[0, 82, 4], [4, 79, 2], [6, 76, 4], [10, 79, 2]] },
        { bass: 36, flaeche: [58, 60, 64], perlen: [88, 91, 96, 82, 86], glas: [[0, 82, 2], [2, 81, 2], [4, 79, 2], [6, 84, 4], [10, 82, 2]] },
        { bass: 41, flaeche: [57, 60, 65], perlen: [89, 93, 96, 84, 91], glas: [[0, 81, 4], [4, 77, 2], [6, 81, 5]] },
        { bass: 41, flaeche: [57, 60, 65], perlen: [89, 93, 96, 84, 91], glas: [[0, 77, 2], [2, 81, 2], [4, 84, 2], [6, 89, 4], [10, 86, 2]] },
        { bass: 34, flaeche: [58, 62, 65], perlen: [89, 94, 86, 82, 91], glas: [[0, 86, 4], [4, 82, 2], [6, 86, 2], [8, 84, 2], [10, 82, 2]] },
        { bass: 36, flaeche: [58, 60, 64], perlen: [88, 91, 96, 82, 86], glas: [[0, 84, 2], [2, 82, 2], [4, 79, 2], [6, 76, 2], [8, 79, 2], [10, 82, 2]] },
        { bass: 41, flaeche: [57, 60, 65], perlen: [89, 93, 96, 84, 91], glas: [[0, 81, 4], [4, 79, 2], [6, 77, 5]] },
        { bass: 38, flaeche: [57, 62, 65], perlen: [89, 93, 86, 81, 88], glas: [[0, 86, 6], [6, 84, 2], [8, 82, 2], [10, 81, 2]] },
        { bass: 33, flaeche: [57, 61, 64], perlen: [88, 93, 85, 81, 91], glas: [[0, 85, 4], [4, 81, 2], [6, 79, 2], [8, 76, 2], [10, 73, 2]] },
        { bass: 43, flaeche: [58, 62, 67], perlen: [86, 91, 94, 82, 89], glas: [[0, 82, 6], [6, 81, 2], [8, 79, 2], [10, 78, 2]] },
        { bass: 36, flaeche: [58, 60, 64], perlen: [88, 91, 96, 82, 86], glas: [[0, 79, 2], [2, 76, 2], [4, 79, 2], [6, 84, 5]] },
        { bass: 41, flaeche: [57, 60, 65], perlen: [89, 93, 95, 84, 91], glas: [[0, 77, 2], [2, 81, 2], [4, 83, 2], [6, 84, 4], [10, 88, 2]] },
        { bass: 37, flaeche: [56, 61, 65], perlen: [89, 92, 85, 80, 96], glas: [[0, 89, 4], [4, 85, 2], [6, 84, 2], [8, 80, 2], [10, 77, 2]] },
        { bass: 36, flaeche: [58, 60, 64], perlen: [88, 91, 96, 82, 86], glas: [[0, 76, 2], [2, 79, 2], [4, 82, 2], [6, 84, 2], [8, 86, 2], [10, 88, 2]] },
        { bass: 41, flaeche: [57, 60, 65], perlen: [89, 93, 96, 84, 91], glas: [[0, 89, 6], [6, 84, 2], [8, 81, 2], [10, 77, 1]] }
      ]
    },
    geburtstag: {
      achtel: 60 / 126 / 2, laut: 0.72, walzer: true, takt: 6, muster: [0, 0, 0, 1, 0, 1],
      akkorde: [
        // Vorspiel; der Auftakt (zwei Achtel c'') steht immer am Ende des Takts davor
        { bass: 41, flaeche: [57, 60, 65], perlen: [89, 93, 96, 84, 91], glas: [[0, 81, 1], [1, 84, 1], [2, 89, 2], [4, 84, 2]] },
        { bass: 36, flaeche: [58, 60, 64], perlen: [88, 91, 96, 82, 86], glas: [[0, 82, 1], [1, 79, 1], [2, 76, 2], [4, 72, 1], [5, 72, 1]] },
        // einmal allein
        { bass: 41, flaeche: [57, 60, 65], perlen: [89, 93, 96, 84, 91], glas: [[0, 74, 2], [2, 72, 2], [4, 77, 2]] },
        { bass: 36, flaeche: [58, 60, 64], perlen: [88, 91, 96, 82, 86], glas: [[0, 76, 4], [4, 72, 1], [5, 72, 1]] },
        { bass: 36, flaeche: [58, 60, 64], perlen: [88, 91, 96, 82, 86], glas: [[0, 74, 2], [2, 72, 2], [4, 79, 2]] },
        { bass: 41, flaeche: [57, 60, 65], perlen: [89, 93, 96, 84, 91], glas: [[0, 77, 4], [4, 72, 1], [5, 72, 1]] },
        { bass: 41, flaeche: [57, 60, 63], perlen: [89, 93, 96, 84, 91], glas: [[0, 84, 2], [2, 81, 2], [4, 77, 2]] },
        { bass: 34, flaeche: [58, 62, 65], perlen: [89, 94, 86, 82, 91], glas: [[0, 76, 2], [2, 74, 2], [4, 82, 1], [5, 82, 1]] },
        { bass: 36, flaeche: [58, 60, 65], perlen: [88, 91, 96, 84, 86], glas: [[0, 81, 2], [2, 77, 2], [4, 79, 2]] },
        { bass: 41, flaeche: [57, 60, 65], perlen: [89, 93, 96, 84, 91], glas: [[0, 77, 4], [4, 72, 1], [5, 72, 1]] },
        // noch einmal, jetzt zu zweit: die Zweite spielt leiser und darüber (die vierte Zahl ist ihre Lautstärke)
        { bass: 38, flaeche: [57, 62, 65], perlen: [89, 93, 86, 81, 88], glas: [[0, 74, 2], [2, 72, 2], [4, 77, 2], [0, 81, 4, 0.5], [4, 86, 2, 0.5]] },
        { bass: 36, flaeche: [58, 60, 64], perlen: [88, 91, 96, 82, 86], glas: [[0, 76, 4], [4, 72, 1], [5, 72, 1], [0, 84, 3, 0.5], [3, 82, 1, 0.5]] },
        { bass: 43, flaeche: [58, 62, 65], perlen: [86, 91, 94, 82, 89], glas: [[0, 74, 2], [2, 72, 2], [4, 79, 2], [0, 82, 4, 0.5], [4, 86, 2, 0.5]] },
        { bass: 41, flaeche: [57, 60, 65], perlen: [89, 93, 96, 84, 91], glas: [[0, 77, 4], [4, 72, 1], [5, 72, 1], [0, 86, 1, 0.5], [1, 84, 3, 0.5]] },
        { bass: 33, flaeche: [57, 60, 63], perlen: [89, 93, 96, 84, 91], glas: [[0, 84, 2], [2, 81, 2], [4, 77, 2], [0, 89, 2, 0.5], [2, 87, 2, 0.5], [4, 84, 2, 0.5]] },
        { bass: 34, flaeche: [58, 62, 65], perlen: [89, 94, 86, 82, 91], glas: [[0, 76, 2], [2, 74, 2], [4, 82, 1], [5, 82, 1], [2, 89, 2, 0.5]] },
        { bass: 36, flaeche: [58, 60, 65], perlen: [88, 91, 96, 84, 86], glas: [[0, 81, 2], [2, 77, 2], [4, 79, 2], [0, 89, 2, 0.5], [2, 84, 4, 0.5]] },
        { bass: 41, flaeche: [57, 60, 65], perlen: [89, 93, 96, 84, 91], glas: [[0, 77, 4], [0, 89, 4, 0.5], [4, 81, 1], [5, 84, 1]] },
        // Nachspiel: hüpft hinauf und wieder zum Anfang
        { bass: 34, flaeche: [58, 62, 65], perlen: [89, 94, 86, 82, 91], glas: [[0, 86, 1], [1, 82, 1], [2, 86, 2], [4, 89, 2]] },
        { bass: 36, flaeche: [58, 60, 64], perlen: [88, 91, 96, 82, 86], glas: [[0, 88, 1], [1, 84, 1], [2, 82, 2], [4, 79, 2]] }
      ]
    },
    // „Ländler“ gehört zur Jause in „Mampfi ist Kunst“ (Seite 10 und 11): 16 Takte, 126 Schläge je Minute, G-Dur, eine eigene Melodie, gemütlich
    laendler: {
      achtel: 60 / 126 / 2, laut: 0.62, walzer: true, muster: [0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0],
      akkorde: [
        { bass: 43, flaeche: [59, 62, 67], perlen: [83, 86, 91, 79, 88], glas: [[0, 74, 2], [2, 79, 2], [4, 83, 2], [6, 86, 4], [10, 83, 2]] },
        { bass: 38, flaeche: [60, 62, 66], perlen: [84, 86, 90, 78, 81], glas: [[0, 84, 4], [4, 81, 2], [6, 78, 4], [10, 81, 2]] },
        { bass: 38, flaeche: [60, 62, 66], perlen: [84, 86, 90, 78, 81], glas: [[0, 78, 2], [2, 81, 2], [4, 84, 2], [6, 86, 4], [10, 84, 2]] },
        { bass: 43, flaeche: [59, 62, 67], perlen: [83, 86, 91, 79, 88], glas: [[0, 83, 4], [4, 79, 2], [6, 83, 5]] },
        { bass: 43, flaeche: [59, 62, 67], perlen: [83, 86, 91, 79, 88], glas: [[0, 74, 2], [2, 79, 2], [4, 83, 2], [6, 86, 2], [8, 88, 2], [10, 86, 2]] },
        { bass: 36, flaeche: [60, 64, 67], perlen: [84, 88, 91, 79, 88], glas: [[0, 84, 4], [4, 88, 2], [6, 84, 4], [10, 79, 2]] },
        { bass: 38, flaeche: [60, 62, 66], perlen: [84, 86, 90, 78, 81], glas: [[0, 81, 2], [2, 84, 2], [4, 81, 2], [6, 78, 2], [8, 76, 2], [10, 74, 2]] },
        { bass: 43, flaeche: [59, 62, 67], perlen: [83, 86, 91, 79, 88], glas: [[0, 79, 4], [4, 83, 2], [6, 79, 5]] }
      ]
    },
    tiefe: {
      achtel: 60 / 56 / 2, laut: 0.62, folge: [0, 1, 2, 3, 4, 3, 2, 1], tropfen: 19, wal: 48, wind: 1.7,      // folge: welche Perle in jedem Achtel kommt (sonst alle fünf im Kreis); wal: nach so vielen Achteln singt er
      akkorde: [
        { bass: 32, flaeche: [56, 60, 63, 67], perlen: [63, 68, 70, 72, 75], glas: [[0, 75, 8], [10, 72, 6]] },
        { bass: 41, flaeche: [56, 60, 63, 67], perlen: [60, 65, 67, 72, 75] },
        { bass: 37, flaeche: [56, 60, 65, 67], perlen: [61, 68, 72, 75, 79], glas: [[0, 79, 6], [6, 77, 4], [10, 75, 6]] },
        { bass: 39, flaeche: [56, 58, 61, 65], perlen: [63, 68, 70, 73, 77] },
        { bass: 36, flaeche: [55, 58, 63, 67], perlen: [60, 67, 70, 74, 79], glas: [[0, 74, 6], [8, 70, 8]] },
        { bass: 41, flaeche: [56, 60, 63, 68], perlen: [65, 68, 72, 75, 80] },
        { bass: 34, flaeche: [53, 61, 65, 68], perlen: [58, 65, 68, 72, 77], glas: [[0, 72, 8], [8, 77, 8]] },
        { bass: 39, flaeche: [56, 61, 65, 68], perlen: [63, 68, 73, 77, 80], glas: [[4, 75, 10]] }
      ]
    }
  },
  VORAUS: 1.4,                                                                     // so viele Sekunden im Voraus wird eingeplant (Zeitgeber laufen am Handy ungenau)
  name: "", lauf: null, sprichtGerade: false,

  spiele: function (name) {
    if (name === this.name) return;
    this.name = name || ""; this.aus(1.4);
    if (this.name && !(document.hidden)) this.an();
  },
  leiser: function (ja) {
    this.sprichtGerade = ja; var L = this.lauf, c = TOENE.ctx;
    if (L && c) { L.platz.gain.cancelScheduledValues(c.currentTime); L.platz.gain.setTargetAtTime(ja ? 0.3 : 1, c.currentTime, ja ? 0.12 : 0.9); }
  },
  // Kurz zurücktreten, wenn das Bild angetippt wird, damit man das Geräusch dazu gut hört
  platzMachen: function () {
    var L = this.lauf, g, t; if (!L || this.sprichtGerade) return;
    g = L.platz.gain; t = L.c.currentTime; g.cancelScheduledValues(t); g.setTargetAtTime(0.42, t, 0.05); g.setTargetAtTime(1, t + 1.3, 0.6);
  },
  frequenz: function (ton) { return 440 * Math.pow(2, (ton - 69) / 12); },

  an: function () {
    var c = TOENE.ctx, S = this.STUECKE[this.name], self = this, L;
    if (!S) return;
    if (!c) { TOENE.start(); c = TOENE.ctx; }
    if (!c || !c.createConvolver) return;
    try {
      L = this.lauf = { S: S, c: c, achtel: 0, zeit: 0, summe: c.createGain(), platz: c.createGain(), hall: c.createGain(), echo: c.createDelay(2), runde: c.createGain(), weit: c.createGain(), flaeche: c.createBiquadFilter(), ende: false };
      L.summe.gain.setValueAtTime(0.0001, c.currentTime); L.summe.gain.linearRampToValueAtTime(S.laut, c.currentTime + 3);
      L.platz.gain.value = this.sprichtGerade ? 0.3 : 1;
      L.platz.connect(L.summe); L.summe.connect(c.destination);
      L.weit.gain.value = 0.62; this.hallwerk(L); L.weit.connect(L.platz);
      L.echo.delayTime.value = S.achtel * 3; L.runde.gain.value = 0.42; L.echo.connect(L.runde); L.runde.connect(L.echo); L.runde.connect(L.platz); L.runde.connect(L.hall);
      L.flaeche.type = "lowpass"; L.flaeche.frequency.value = 1150; L.flaeche.Q.value = 0.6; L.flaeche.connect(L.platz); L.flaeche.connect(L.hall);
      var welle = c.createOscillator(), tiefe = c.createGain(); welle.frequency.value = 0.045; tiefe.gain.value = 560; welle.connect(tiefe); tiefe.connect(L.flaeche.frequency); welle.start(); L.welle = welle;      // die Fläche wird langsam heller und dunkler
      var wind = L.wind = c.createBufferSource(), band = c.createBiquadFilter(), zart = c.createGain(), hub = c.createGain(); wind.buffer = this.rauschen(c); wind.loop = true; band.type = "bandpass"; band.frequency.value = 2100; band.Q.value = 0.9; zart.gain.value = 0.011 * (S.wind || 1); hub.gain.value = 0.007 * (S.wind || 1);
      wind.connect(band); band.connect(zart); zart.connect(L.platz); zart.connect(L.hall); welle.connect(hub); hub.connect(zart.gain); wind.start();
      L.zeit = c.currentTime + 0.12;
      this.plane(L); L.takt = setInterval(function () { self.plane(L); }, 220);
    } catch (e) { this.lauf = null; }
  },
  aus: function (dauer) {
    var L = this.lauf; if (!L) return;
    this.lauf = null; L.ende = true; clearInterval(L.takt); clearTimeout(this.putzen);
    try { var t = L.c.currentTime; L.summe.gain.cancelScheduledValues(t); L.summe.gain.setTargetAtTime(0.0001, t, dauer / 4); L.welle.stop(t + dauer + 0.2); L.wind.stop(t + dauer + 0.2); } catch (e) {}
    var self = this;
    setTimeout(function () { try { L.summe.disconnect(); L.platz.disconnect(); L.echo.disconnect(); L.runde.disconnect(); L.flaeche.disconnect(); self.hallFrei(L); } catch (e) {} }, 1000 * dauer + 400);
    this.putzen = setTimeout(function () { if (!self.lauf) self.hallen = []; }, 60000);      // eine Minute Stille: den Speicher wieder hergeben
  },
  // Alles einplanen, was in den nächsten VORAUS Sekunden dran ist
  plane: function (L) {
    var S = L.S, T = S.takt || (S.walzer ? 12 : 16), i, a, nr;
    if (L.ende) return;
    if (L.zeit < L.c.currentTime - 0.3) L.zeit = L.c.currentTime + 0.05;                // nach einer Pause des Geräts nicht alles nachholen
    while (L.zeit < L.c.currentTime + this.VORAUS) {
      nr = Math.floor(L.achtel / T) % S.akkorde.length; a = S.akkorde[nr]; i = L.achtel % T;
      if (S.walzer) this.drehorgel(L, a, i, L.zeit); else if (S.marsch) this.zupfbass(L, a, i, L.zeit); else if (i === 0) this.akkord(L, a, L.zeit, T * S.achtel);
      if (!S.muster || S.muster[L.achtel % S.muster.length]) this.perle(L, a.perlen[S.folge ? S.folge[L.achtel % S.folge.length] : L.achtel % a.perlen.length], L.zeit, L.achtel);
      (S.kreise || []).forEach(function (n, k) { if (L.achtel % n === 0) MUSIK.perle(L, a.perlen[k], L.zeit, k < 2 ? 1 : 2); });
      if (S.tropfen && L.achtel % S.tropfen === 6) this.tropfen(L, L.zeit, L.achtel);
      if (S.wal && L.achtel % S.wal === 14) this.wal(L, L.zeit, a);
      (a.glas || []).forEach(function (g) { if (g[0] === i) MUSIK[S.walzer ? "pfeife" : S.marsch ? "zupf" : "glas"](L, g[1], L.zeit, g[2] * S.achtel, g[3]); });
      if (!S.walzer && !S.marsch && L.achtel % 21 === 11) this.funkeln(L, a, L.zeit);
      L.zeit += S.achtel; L.achtel++;
    }
  },

  // ---------- Die vier Stimmen ----------
  // Ein Ton: Wellenform, Anstieg, Länge, Ausklang; ziel: wohin er geht (mehrere möglich)
  ton: function (L, typ, f, t, laut, rein, halten, raus, ziele, verstimmt) {
    var o = L.c.createOscillator(), g = L.c.createGain();
    o.type = typ; o.frequency.value = f; if (verstimmt) o.detune.value = verstimmt;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(laut, t + rein); g.gain.setValueAtTime(laut, t + rein + halten); g.gain.exponentialRampToValueAtTime(0.0001, t + rein + halten + raus);
    o.connect(g); ziele.forEach(function (z) { g.connect(z); }); o.start(t); o.stop(t + rein + halten + raus + 0.05);
    return o;
  },
  akkord: function (L, a, t, dauer) {
    var self = this;
    a.flaeche.forEach(function (n, i) { var f = self.frequenz(n); [-7, 6].forEach(function (v) { self.ton(L, "sawtooth", f, t, 0.024, 2.2, dauer - 2.2, 2.8, [L.flaeche], v + i); }); self.ton(L, "triangle", f, t, 0.03, 2.2, dauer - 2.2, 2.8, [L.flaeche], 0); });
    this.ton(L, "sine", this.frequenz(a.bass), t, 0.055, 0.8, dauer - 0.8, 1.2, [L.platz]);
    this.ton(L, "triangle", this.frequenz(a.bass + 12), t, 0.05, 0.9, dauer - 0.9, 1.4, [L.flaeche]);         // eine Oktave höher, damit man den Grundton auch am Handy hört
  },
  perle: function (L, n, t, i) {
    var f = this.frequenz(n), betont = i % 8 === 0 ? 1.25 : i % 2 ? 0.72 : 1;
    this.ton(L, "triangle", f, t, 0.074 * betont, 0.006, 0.02, 0.62, [L.platz, L.echo, L.hall]);
    this.ton(L, "sawtooth", f, t, 0.02 * betont, 0.004, 0.01, 0.24, [L.flaeche], 4);
    this.ton(L, "sine", f * 2, t, 0.026 * betont, 0.004, 0.01, 0.34, [L.platz, L.echo]);
    this.ton(L, "sine", f * 4, t, 0.007 * betont, 0.002, 0.005, 0.12, [L.platz, L.echo]);
  },
  glas: function (L, n, t, dauer) {
    var f = this.frequenz(n), c = L.c, o = this.ton(L, "sine", f, t, 0.058, 0.22, Math.max(0.05, dauer - 0.3), 1.5, [L.platz, L.hall]), v = c.createOscillator(), h = c.createGain();
    this.ton(L, "sine", f * 2, t, 0.017, 0.3, Math.max(0.05, dauer - 0.4), 1.1, [L.platz, L.hall]); this.ton(L, "sine", f * 3, t, 0.01, 0.02, 0.05, 0.9, [L.hall]);
    v.frequency.value = 4.6; h.gain.setValueAtTime(0, t); h.gain.linearRampToValueAtTime(f * 0.004, t + 0.9); v.connect(h); h.connect(o.frequency); v.start(t); v.stop(t + dauer + 1.6);
  },
  // Walzer: auf eins der Grundton (im zweiten Takt seine Quint), auf zwei und drei kurz der Akkord
  drehorgel: function (L, a, i, t) {
    var self = this, b = a.bass + (i === 6 ? 7 : 0);
    if (L.S.rueckwaerts) { i = (10 - i) % 6; if (i % 2) return; [i ? 0 : b, i ? 0 : b + 12].concat(i ? a.flaeche : []).forEach(function (n, k) { if (n) self.rueckton(L, "triangle", self.frequenz(n), t, i ? 0.03 : 0.08, L.S.achtel * 1.7); }); return; }      // dann zuerst der Akkord und am Schluss der Grundton
    if (i % 6 === 0) { this.ton(L, "sine", this.frequenz(b), t, 0.075, 0.012, 0.1, 0.24, [L.platz]); this.ton(L, "triangle", this.frequenz(b + 12), t, 0.07, 0.012, 0.1, 0.22, [L.platz, L.hall]); }
    else if (i % 2 === 0) a.flaeche.forEach(function (n) { var f = self.frequenz(n); self.ton(L, "triangle", f, t, 0.03, 0.01, 0.05, 0.13, [L.platz, L.hall]); self.ton(L, "sine", f * 2, t, 0.015, 0.008, 0.04, 0.1, [L.platz]); });
  },
  // Marsch auf Zehenspitzen: auf eins und drei der Bass (einmal Grundton, einmal Quint), dazwischen kurz der Akkord; beim Zwergenfest schlägt dazu einer auf den Amboss
  zupfbass: function (L, a, i, t) {
    var self = this, b;
    if (i % 4 === 0) { b = a.bass + (i % 8 ? 7 : 0); this.ton(L, "sine", this.frequenz(b), t, 0.1, 0.006, 0.03, 0.26, [L.platz]); this.ton(L, "triangle", this.frequenz(b + 12), t, 0.075, 0.005, 0.02, 0.2, [L.platz, L.hall]); this.ton(L, "sawtooth", this.frequenz(b + 12), t, 0.03, 0.004, 0.01, 0.12, [L.flaeche]); }
    else if (i % 4 === 2) { a.flaeche.forEach(function (n) { var f = self.frequenz(n); self.ton(L, "triangle", f, t, 0.03, 0.005, 0.015, 0.13, [L.platz, L.hall]); self.ton(L, "sine", f * 2, t, 0.012, 0.004, 0.01, 0.09, [L.platz]); });
      if (L.S.amboss) [[2093, 0.03, 0.5], [3322, 0.018, 0.34], [5280, 0.01, 0.2]].forEach(function (q) { self.ton(L, "sine", q[0], t, q[1], 0.002, 0.005, q[2], [L.platz, L.hall]); }); }
  },
  // Gezupft und ein wenig schnarrend wie ein Fagott; laut unter 1: die leisere zweite Stimme, als Glöckchen
  zupf: function (L, n, t, dauer, laut) {
    var f = this.frequenz(n), h = Math.max(0.03, dauer * 0.42);
    if (laut) { this.ton(L, "sine", f, t, 0.06 * laut, 0.003, 0.01, 0.42, [L.platz, L.hall]); this.ton(L, "sine", f * 2.76, t, 0.014 * laut, 0.002, 0.005, 0.12, [L.platz]); return; }
    this.ton(L, "triangle", f, t, 0.12, 0.007, h, 0.14, [L.platz, L.hall]); this.ton(L, "sawtooth", f, t, 0.05, 0.006, h * 0.8, 0.1, [L.flaeche]); this.ton(L, "sine", f * 2, t, 0.07, 0.005, h * 0.7, 0.13, [L.platz, L.hall]); this.ton(L, "sine", f * 3, t, 0.024, 0.003, h * 0.3, 0.08, [L.platz]);      // die Obertöne trägt auch der kleine Lautsprecher am Handy
  },
  // Orgelpfeife: zwei Reihen, leicht gegeneinander verstimmt, mit einem Hauch am Anfang; der Wind schwankt ein wenig
  pfeife: function (L, n, t, dauer, laut) {
    laut = laut || 1;
    if (L.S.rueckwaerts) { this.rueckton(L, "triangle", this.frequenz(n), t, 0.095 * laut, dauer * 0.96); this.rueckton(L, "sine", this.frequenz(n) * 2, t, 0.03 * laut, dauer * 0.96); return; }
    var f = this.frequenz(n), c = L.c, h = Math.max(0.04, dauer - 0.09), o = this.ton(L, "triangle", f, t, 0.062 * laut, 0.022, h, 0.12, [L.platz, L.hall]), v = c.createOscillator(), w = c.createGain();
    this.ton(L, "triangle", f, t, 0.034 * laut, 0.022, h, 0.12, [L.platz, L.hall], 9); this.ton(L, "sine", f * 2, t, 0.024 * laut, 0.016, h, 0.1, [L.platz, L.hall]); this.ton(L, "sine", f * 3, t, 0.007 * laut, 0.012, h, 0.08, [L.platz]); this.ton(L, "sine", f * 5.2, t, 0.008 * laut, 0.004, 0.01, 0.05, [L.platz]);
    v.frequency.value = 5.6; w.gain.value = f * 0.0035; v.connect(w); w.connect(o.frequency); v.start(t); v.stop(t + dauer + 0.2);
  },
  // Ein Ton, der rückwärts läuft: wird lauter und bricht dann ab
  rueckton: function (L, typ, f, t, laut, dauer) {
    var o = L.c.createOscillator(), g = L.c.createGain(); o.type = typ; o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(laut * 0.08, t + 0.02); g.gain.exponentialRampToValueAtTime(laut, t + dauer - 0.015); g.gain.linearRampToValueAtTime(0.0001, t + dauer); o.connect(g); g.connect(L.platz); g.connect(L.hall); o.start(t); o.stop(t + dauer + 0.03);
  },
  funkeln: function (L, a, t) { var self = this; [0, 2, 1, 4, 3].forEach(function (k, i) { self.ton(L, "sine", self.frequenz(a.perlen[k] + 24), t + i * 0.11, 0.02, 0.006, 0.02, 0.9, [L.hall, L.platz]); }); },
  // Ein Wassertropfen fällt in der Höhle: kurzer Ton nach oben, mit viel Hall
  tropfen: function (L, t, i) {
    var o = L.c.createOscillator(), g = L.c.createGain(), f = 880 + (i * 7919) % 380; o.type = "sine"; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 1.9, t + 0.07);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.06, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.16); o.connect(g); [L.hall, L.echo, L.platz].forEach(function (z) { g.connect(z); }); o.start(t); o.stop(t + 0.2);
  },
  // Weit weg singt ein Wal: Der Ton steigt langsam, kippt und sinkt, fast nur Hall
  wal: function (L, t, a) {
    var c = L.c, f = this.frequenz(a.bass + 24), o = c.createOscillator(), o2 = c.createOscillator(), g = c.createGain(), leise = c.createGain();
    [[o, 1], [o2, 2.01]].forEach(function (q) { var w = q[0].frequency; q[0].type = "sine"; w.setValueAtTime(f * 0.84 * q[1], t); w.linearRampToValueAtTime(f * 1.5 * q[1], t + 1.7); w.linearRampToValueAtTime(f * 1.26 * q[1], t + 2.5); w.linearRampToValueAtTime(f * 0.75 * q[1], t + 4.2); });
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.05, t + 1.3); g.gain.setValueAtTime(0.05, t + 2.4); g.gain.exponentialRampToValueAtTime(0.0001, t + 4.3); leise.gain.value = 0.22;
    o.connect(g); o2.connect(leise); leise.connect(g); g.connect(L.hall); g.connect(L.echo); [o, o2].forEach(function (x) { x.start(t); x.stop(t + 4.4); });
  },
  // Zufallsrauschen, jedes Mal gleich: für den Sternenwind (vier Sekunden im Kreis, am Übergang geglättet)
  rauschen: function (c) {
    var fertig = this.raeume["wind/" + c.sampleRate]; if (fertig) return fertig;
    var n = 4 * c.sampleRate, m = Math.floor(0.2 * c.sampleRate), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0), z = 11, i, x = [];
    for (i = 0; i < n + m; i++) { z = (z * 16807) % 2147483647; x.push(z / 1073741823.5 - 1); }
    for (i = 0; i < n; i++) d[i] = i < m ? x[i] * Math.sqrt(i / m) + x[n + i] * Math.sqrt(1 - i / m) : x[i];
    return (this.raeume["wind/" + c.sampleRate] = b);
  },
  // Ein Hallwerk braucht rund 30 MB Speicher und beim Einrichten so viel Rechenzeit, dass das Umblättern stockt. Darum gibt es nur zwei, die sich abwechseln:
  // Eines klingt noch aus, das andere spielt schon das nächste Stück. In L.hall spielen die Stimmen hinein, aus L.weit kommt der Hall heraus
  hallen: [],
  hallwerk: function (L) {
    var da = this.hallen.filter(function (h) { return h.c === L.c; }), h;
    if (da.length > 1) { h = da.shift(); if (h.L) this.hallFrei(h.L); }
    else { h = { c: L.c, werk: L.c.createConvolver() }; h.werk.buffer = this.raum(L.c, 3.4); }
    h.L = L; L.hallplatz = h; da.push(h); this.hallen = da; L.hall.connect(h.werk); h.werk.connect(L.weit);
  },
  hallFrei: function (L) { var h = L.hallplatz; if (!h || h.L !== L) return; h.L = null; L.hall.disconnect(); h.werk.disconnect(); },
  // Hall: ausklingendes Rauschen, nach hinten dumpfer
  raeume: {},
  raum: function (c, dauer) {
    var schluessel = c.sampleRate + "/" + dauer; if (this.raeume[schluessel]) return this.raeume[schluessel];
    var n = Math.floor(c.sampleRate * dauer), b = c.createBuffer(2, n, c.sampleRate), k, i, d, y, u, z = 7;
    for (k = 0; k < 2; k++) { d = b.getChannelData(k); y = 0; for (i = 0; i < n; i++) { u = i / n; z = (z * 16807) % 2147483647; y += (z / 1073741823.5 - 1 - y) * (0.75 - 0.62 * u); d[i] = y * Math.pow(1 - u, 2.6) * Math.min(1, i / (0.012 * c.sampleRate)); } }
    return (this.raeume[schluessel] = b);
  }
};

// „Verkehrt“ ist „Geburtstag“ von hinten nach vorn
MUSIK.STUECKE.verkehrt = { achtel: 60 / 104 / 2, laut: 1.25, walzer: true, takt: 6, muster: [0], rueckwaerts: true, akkorde: MUSIK.STUECKE.geburtstag.akkorde.slice().reverse().map(function (a) { return { bass: a.bass, flaeche: a.flaeche, perlen: a.perlen, glas: a.glas.map(function (q) { return [6 - q[0] - q[2], q[1], q[2], q[3]]; }) }; }) };

// „Zwerge“ und „Zwergenfest“: dieselben Takte, einmal langsam und tief, einmal schnell mit Glöckchen. Töne in Halbtönen über dem Grundton h; A steht in h-Moll, B eine Quint höher in Fis-Dur
(function () {
  var A = [[[0, 0, 1], [1, 2, 1], [2, 3, 1], [3, 5, 1], [4, 7, 1], [5, 3, 1], [6, 7, 2]], [[0, 6, 1], [1, 2, 1], [2, 6, 2], [4, 5, 1], [5, 1, 1], [6, 5, 2]], [[0, 0, 1], [1, 2, 1], [2, 3, 1], [3, 5, 1], [4, 7, 1], [5, 3, 1], [6, 7, 1], [7, 12, 1]], [[0, 10, 1], [1, 7, 1], [2, 3, 1], [3, 7, 1], [4, 10, 4]]];
  var B1 = [[0, 7, 1], [1, 9, 1], [2, 11, 1], [3, 12, 1], [4, 14, 1], [5, 11, 1], [6, 14, 2]], B = [B1, [[0, 15, 1], [1, 11, 1], [2, 15, 2], [4, 14, 1], [5, 11, 1], [6, 14, 2]], B1, [[0, 15, 1], [1, 11, 1], [2, 15, 2], [4, 14, 4]]];
  // Zwischenspiel: Die Schritte allein, dann huscht einer hinauf
  var Z = [[], [[4, 7, 1], [5, 3, 1], [6, 7, 1]], [], [[2, 0, 1], [3, 3, 1], [4, 6, 1], [5, 7, 1], [6, 12, 2]]];
  var H = { a: [[35, [54, 59, 62]], [35, [54, 59, 66]], [35, [54, 59, 62]], [38, [57, 62, 66]]], b: [[30, [54, 58, 61]], [30, [54, 58, 62]], [30, [54, 58, 61]], [30, [54, 58, 61]]] };
  function stueck(grund, hell) {
    var aus = [];
    [[A, "a", 0], [A, "a", 1], [B, "b", 0], [B, "b", 1], [A, "a", 1], [A, "a", 2], [Z, "a", 0]].forEach(function (q) { q[0].forEach(function (takt, i) {
      var h = H[q[1]][i], oben = grund + (q[1] === "b" ? 12 : 24), glas = takt.map(function (n) { return [n[0], grund + n[1], n[2]]; });
      if (hell && q[2]) takt.forEach(function (n) { glas.push([n[0], oben + n[1], n[2], q[2] > 1 ? 0.9 : 0.6]); });      // ab der Wiederholung klingen Glöckchen mit
      aus.push({ bass: h[0], flaeche: h[1], perlen: [83, 86, 90, 95, 78], glas: glas });
    }); });
    return aus;
  }
  MUSIK.STUECKE.zwerge = { achtel: 60 / 108 / 2, laut: 0.66, marsch: true, takt: 8, muster: [0], akkorde: stueck(47, false) };
  MUSIK.STUECKE.zwergenfest = { achtel: 60 / 150 / 2, laut: 0.6, marsch: true, amboss: true, takt: 8, muster: [0], akkorde: stueck(59, true) };
})();

if (typeof document !== "undefined" && document.addEventListener) document.addEventListener("visibilitychange", function () { if (document.hidden) MUSIK.aus(0.3); else if (MUSIK.name && !MUSIK.lauf) MUSIK.an(); });
