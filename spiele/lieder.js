// lieder.js — Liedersammlung, gemeinsam fuer Gitarre (spiele/gitarre), Klavier (spiele/lernen/noten) und das Liederbuch (spiele/liederbuch).
// Kein Modul; globales Objekt LIEDER. Alle Melodien und Texte sind gemeinfrei (Volkslieder, Kirchenlieder und Klassik; Urheber seit mehr als
// 70 Jahren tot). Die Saetze (Akkorde, linke Hand) sind eigene, einfache Fassungen. Geschuetzte Lieder gehoeren nicht in diese Datei,
// auch nicht nachgebaut oder leicht veraendert (das waere eine Bearbeitung und bliebe geschuetzt). Rock gibt es deshalb auf zwei Wegen:
// alte Volkslieder, die als Rockstuecke bekannt wurden, und eigene Stuecke im Stil (Feld eigen: true; Schemata wie der Zwoelftakter,
// Bassfiguren und Akkordfolgen sind frei, Melodien und Riffs bekannter Songs nicht).
//
// Ein Lied:  id (nie aendern, daran haengen die gespeicherten Haken), titel, titel2 (Titel in der Originalsprache, z. B. koreanisch),
//            von (Herkunft), art (Schluessel aus ARTEN), stufe 1 bis 4,
//            takt ("4/4", "3/4", "3/8"), tonart ("C", "G", "D", "Am", "Em", "Dm", "Hm"), tempo (Viertel je Minute),
//            noten (Melodie), links (ausgeschriebene linke Hand, selten), leicht (leichte linke Hand, ausgeschrieben: einzelne Toene oder
//            Quinten, keine Dreiklaenge), text (Zeilen mit Akkorden in eckigen Klammern), vz (Vorzeichen abweichend von der Tonart, z. B. 0 bei
//            dorischen Liedern), dazu (Zeilen unter dem Liedblatt, z. B. Umschrift und Uebersetzung), nur ("klavier": fuer die Gitarre zu tief
//            oder zweihaendig gedacht; "gitarre": Uebung nur fuer die Gitarre), lage (Gitarre: in dieser Lage greifen, z. B. 5 = Zeigefinger im
//            5. Bund; ohne Angabe moeglichst tief am Hals), dicht (kleiner als 1: Noten enger setzen, fuer Stuecke aus lauter Sechzehnteln).
//            linksViolin (true: die ausgeschriebene linke Hand steht im Violinschluessel, weil sie hoch liegt).
//            eigen (true: eigenes Stueck der Sammlung, kein ueberliefertes Lied; steht so im Fuss des Notenblatts).
// Die Reihenfolge in der Liste ist frei; am Ende der Datei wird nach Stufen geordnet.
// Schreibweise der Melodie: Zeichen durch Leerzeichen getrennt, Takte durch "|".
//   c d e f g a h     Stammtoene (deutsch: h, nicht b), c = c′ (mittleres C)
//   fis cis gis  b es as   Toene mit Kreuz (-is) oder Be (b = erniedrigtes h, es, as, des, ges)
//   ,g  ,,a           Komma davor: eine Oktave tiefer je Komma
//   c'                Strich dahinter: eine Oktave hoeher
//   g2  g3  g1.5      Zahl dahinter: Dauer in Schlaegen (ohne Zahl 1 = Viertelnote)
//   g/  g//  g/.      Achtel, Sechzehntel, punktierte Achtel
//   r  r2  r/         Pause
// Weitere Strophen eines Lieds stehen am Ende der Datei in STROPHEN (Feld "strophen"): Gitarre und Liedblatt zeigen sie, die Melodie laeuft je Strophe einmal.
//   g3~               Bogen: der Ton wird mit dem naechsten gleichen Ton zusammen ausgehalten
//   c+e+g2            mehrere Toene zugleich (Zahl und Bogen nur am letzten); beim Nachspielen zaehlt der hoechste
//   [G7]              Akkord, gilt ab dem naechsten Zeichen
// Ein kuerzerer erster Takt ist ein Auftakt; der letzte Takt ist dann um so viel kuerzer.
// LIEDER.toene(lied, c) liefert die spielbaren Toene der Melodie {m, dauer, t, takt, name}; c = MIDI-Nummer, auf der das "c" liegen soll
// (Klavier 60 = c′, Gitarre 48 = klingendes c, A-Saite 3. Bund). LIEDER.lesen(lied) liefert alles fuer den Notensatz,
// LIEDER.begleitung(lied, art) die linke Hand: "grund", "quinte", "wechsel", "akkord", "gebrochen" aus den Akkorden berechnet,
// "leicht" und "satz" = ausgeschrieben (Felder leicht und links). LIEDER.HAND beschreibt diese Arten in der Reihenfolge, in der man sie lernt.
// LIEDER.stelle(m, lage) nennt Saite und Bund fuer einen klingenden Ton auf der Gitarre.
var LIEDER = {
  STUFEN: ["", "Stufe 1 · erste Lieder, nur Stammtöne", "Stufe 2 · Achtel, punktierte Noten, Auftakt", "Stufe 3 · Vorzeichen, Läufe, mehr Akkorde", "Stufe 4 · anspruchsvollere Stücke"],
  ARTEN: { kinder: "Kinderlieder", volk: "Volkslieder", weihnacht: "Weihnachten", welt: "Aus aller Welt", korea: "Korea", rock: "Rock und Blues", klassik: "Klassik", technik: "Übungen" },
  // Linke Hand am Klavier, vom Leichten zum Schweren. kurz = Name in Auswahllisten, lang = Name auf dem Notenblatt, x = Erklaerung.
  HAND: [
    { k: "melodie", kurz: "nur Melodie", lang: "nur Melodie (rechte Hand)", x: "Nur die Melodie für die rechte Hand. Die Akkordnamen über den Noten zeigen, was die linke Hand dazu greifen kann." },
    { k: "leicht", kurz: "links: leichter Satz", lang: "beide Hände: leichter Satz", x: "Rechts die Melodie, links eine ausgeschriebene leichte Begleitung: einzelne Töne oder zwei Töne im Abstand einer Quinte, noch keine Dreiklänge. Die linke Hand bleibt fast an einer Stelle." },
    { k: "grund", kurz: "links: ein Basston", lang: "beide Hände: links ein Basston", x: "Rechts die Melodie, links ein einzelner Basston je Akkord (sein Grundton). Der leichteste Einstieg in das Spiel mit beiden Händen." },
    { k: "quinte", kurz: "links: Quinten", lang: "beide Hände: links Quinten", x: "Rechts die Melodie, links zwei Töne zugleich: Grundton und Quinte, mit kleinem Finger und Daumen gegriffen. Klingt voller als ein einzelner Ton und ist noch kein Dreiklang." },
    { k: "wechsel", kurz: "links: Wechselbass", lang: "beide Hände: links Wechselbass", x: "Rechts die Melodie, links wechseln Grundton und Quinte einander ab, Ton für Ton (im 3/4-Takt: Grundton, dann zweimal die Quinte). Die linke Hand bekommt einen eigenen Rhythmus." },
    { k: "akkord", kurz: "links: Akkorde", lang: "beide Hände: links Akkorde", x: "Rechts die Melodie, links der Akkord als Griff mit drei Tönen. Die Griffe liegen eng beieinander, die Hand bleibt fast an einer Stelle." },
    { k: "gebrochen", kurz: "links: gebrochene Akkorde", lang: "beide Hände: links gebrochene Akkorde", x: "Rechts die Melodie, links derselbe Griff, aber Ton für Ton nacheinander (im 3/4-Takt: Basston, dann zweimal die beiden oberen Töne)." },
    { k: "satz", kurz: "links: ausgeschrieben", lang: "beide Hände, ausgeschrieben", x: "Beide Hände ausgeschrieben, die linke Hand hat eine eigene Stimme." }
  ],
  hand: function (k) { for (var i = 0; i < this.HAND.length; i++) if (this.HAND[i].k === k) return this.HAND[i]; return this.HAND[0]; },
  liste: [
    // ---------- Stufe 1 ----------
    { id: "entchen", titel: "Alle meine Entchen", von: "Kinderlied, 19. Jh.", art: "kinder", stufe: 1, takt: "4/4", tonart: "C", tempo: 100,
      noten: "[C] c d e f | g2 g2 | [F] a a a a | [C] g4 | [F] a a a a | [C] g4 | [G7] f f f f | [C] e2 e2 | [G7] d d d d | [C] c4",
      text: ["[C]Alle meine Entchen [F]schwimmen auf dem [C]See,", "[F]schwimmen auf dem [C]See,", "[G7]Köpfchen in das [C]Wasser,", "[G7]Schwänzchen in die [C]Höh’."] },
    { id: "haenschen", titel: "Hänschen klein", von: "Volksweise, Text Franz Wiedemann 1860", art: "kinder", stufe: 1, takt: "4/4", tonart: "C", tempo: 108,
      noten: "[C] g e e2 | [G7] f d d2 | [C] c d e f | g g g2 | [C] g e e2 | [G7] f d d2 | [C] c e g g | c4 | " +
             "[G7] d d d d | d e f2 | [C] e e e e | e f g2 | [C] g e e2 | [G7] f d d2 | [C] c e g g | c4",
      text: ["[C]Hänschen klein [G7]ging allein [C]in die weite Welt hinein.", "[C]Stock und Hut [G7]steht ihm gut, [C]ist gar wohlgemut.",
             "[G7]Aber Mutter weinet sehr, [C]hat ja nun kein Hänschen mehr.", "[C]„Wünsch dir Glück“, [G7]sagt ihr Blick, [C]„kehr nur bald zurück!“"] },
    { id: "jakob", titel: "Bruder Jakob", von: "Kanon aus Frankreich, 18. Jh.", art: "kinder", stufe: 1, takt: "4/4", tonart: "C", tempo: 104,
      noten: "[C] c d e c | c d e c | e f g2 | e f g2 | g/ a/ g/ f/ e c | g/ a/ g/ f/ e c | c ,g c2 | c ,g c2",
      text: ["[C]Bruder Jakob, Bruder Jakob,", "schläfst du noch? Schläfst du noch?", "Hörst du nicht die Glocken? Hörst du nicht die Glocken?", "Ding, dang, dong. Ding, dang, dong."] },
    { id: "weihnachtsmann", titel: "Morgen kommt der Weihnachtsmann", von: "Melodie aus Frankreich, 18. Jh.", art: "weihnacht", stufe: 1, takt: "4/4", tonart: "C", tempo: 104,
      noten: "[C] c c g g | [F] a a [C] g2 | [F] f f [C] e e | [G7] d d [C] c2 | [C] g g [F] f f | [C] e e [G7] d2 | [C] g g [F] f f | [C] e e [G7] d2 | " +
             "[C] c c g g | [F] a a [C] g2 | [F] f f [C] e e | [G7] d d [C] c2" },
    { id: "kuckuck", titel: "Kuckuck, Kuckuck, ruft’s aus dem Wald", von: "Volksweise, Text Hoffmann von Fallersleben 1835", art: "kinder", stufe: 1, takt: "3/4", tonart: "C", tempo: 112,
      noten: "[C] g e r | g e r | [G7] d c d | [C] c2 r | [G7] d d e | f2 d | [C] e e f | g2 e | [C] g e r | g e r | [G7] f e d | [C] c2 r",
      text: ["[C]Kuckuck, Kuckuck, [G7]ruft’s aus dem [C]Wald.", "[G7]Lasset uns singen, [C]tanzen und springen!", "[C]Frühling, Frühling [G7]wird es nun [C]bald."] },
    { id: "summ", titel: "Summ, summ, summ", von: "Volksweise, Text Hoffmann von Fallersleben 1835", art: "kinder", stufe: 1, takt: "4/4", tonart: "C", tempo: 112,
      noten: "[C] g2 [G7] f2 | [C] e4 | [G7] d e f d | [C] c4 | [C] e f g e | [G7] d e f d | [C] e f g e | [G7] d e f d | [C] g2 [G7] f2 | [C] e4 | [G7] d e f d | [C] c4",
      text: ["[C]Summ, [G7]summ, [C]summ, [G7]Bienchen summ he[C]rum!", "[C]Ei, wir tun dir [G7]nichts zuleide, [C]flieg nur aus in [G7]Wald und Heide.", "[C]Summ, [G7]summ, [C]summ, [G7]Bienchen summ he[C]rum!"] },
    { id: "lamm", titel: "Mary Had a Little Lamb", von: "Kinderlied aus den USA, 1830", art: "kinder", stufe: 1, takt: "4/4", tonart: "C", tempo: 108,
      noten: "[C] e d c d | e e e2 | [G7] d d d2 | [C] e g g2 | [C] e d c d | e e e e | [G7] d d e d | [C] c4",
      text: ["[C]Mary had a little lamb, [G7]little lamb, [C]little lamb,", "[C]Mary had a little lamb, its [G7]fleece was white as [C]snow."] },
    { id: "clair", titel: "Au clair de la lune", von: "Volkslied aus Frankreich, 18. Jh.", art: "welt", stufe: 1, takt: "4/4", tonart: "C", tempo: 100,
      noten: "[C] c c c d | [G7] e2 d2 | [C] c e [G7] d d | [C] c4 | [C] c c c d | [G7] e2 d2 | [C] c e [G7] d d | [C] c4 | " +
             "[G] d d d d | [D7] ,a2 ,a2 | [G] d c ,h ,a | [G7] ,g4 | [C] c c c d | [G7] e2 d2 | [C] c e [G7] d d | [C] c4",
      text: ["[C]Au clair de la [G7]lune, [C]mon a[G7]mi Pier[C]rot,", "[C]prête-moi ta [G7]plume [C]pour é[G7]crire un [C]mot.",
             "[G]Ma chandelle est [D7]morte, [G]je n’ai plus de [G7]feu.", "[C]Ouvre-moi ta [G7]porte, [C]pour l’a[G7]mour de [C]Dieu."] },
    { id: "fuchs", titel: "Fuchs, du hast die Gans gestohlen", von: "Volksweise, Text Ernst Anschütz 1824", art: "kinder", stufe: 1, takt: "4/4", tonart: "C", tempo: 112,
      noten: "[C] c d e f | g g g g | [F] a f c' a | [C] g4 | [F] a f c' a | [C] g4 | [G7] g f f f | [C] f e e e | [G7] e d e d | [C] c e g2 | " +
             "[G7] g f f f | [C] f e e e | [G7] e d e d | [C] c4",
      text: ["[C]Fuchs, du hast die Gans gestohlen, [F]gib sie wieder [C]her, [F]gib sie wieder [C]her,",
             "[G7]sonst wird dich der [C]Jäger holen [G7]mit dem Schießge[C]wehr,", "[G7]sonst wird dich der [C]Jäger holen [G7]mit dem Schießge[C]wehr."] },
    { id: "mond", titel: "Der Mond ist aufgegangen", von: "J. A. P. Schulz 1790, Text Matthias Claudius", art: "volk", stufe: 1, takt: "4/4", tonart: "C", tempo: 84,
      noten: "c | [C] d c [F] f e | [G7] d2 [C] c e | [C] e e [F] a g | [G7] f2 [C] e e | [C] e e [F] f e | [G7] d3 c | " +
             "[C] d c [F] f e | [G7] d2 [C] c e | [C] e e [F] a g | [G7] f2 [C] e e | [C] e e [F] f e | [G7] d d [C] c",
      text: ["Der [C]Mond ist [F]aufge[G7]gan[C]gen,", "die [C]goldnen [F]Sternlein [G7]pran[C]gen", "am [C]Himmel [F]hell und [G7]klar;",
             "der [C]Wald steht [F]schwarz und [G7]schwei[C]get,", "und [C]aus den [F]Wiesen [G7]stei[C]get", "der [C]weiße [F]Nebel [G7]wunder[C]bar."] },
    { id: "aura", titel: "Aura Lee", von: "George R. Poulton 1861", art: "welt", stufe: 1, takt: "4/4", tonart: "C", tempo: 92,
      noten: "[C] g c' h c' | [D7] d' a d'2 | [G7] c' h a h | [C] c'4 | [C] g c' h c' | [D7] d' a d'2 | [G7] c' h a h | [C] c'4 | " +
             "[C] e' e' e'2 | [Am] e' e' e'2 | [C] e' d' [G7] c' d' | [C] e'4 | [C] e' e' [F] f' e' | [D7] d' a d'2 | [G7] c' h a h | [C] c'4",
      text: ["[C]As the blackbird [D7]in the spring, [G7]’neath the willow [C]tree,", "[C]sat and piped, I [D7]heard him sing, [G7]singing Aura [C]Lee.",
             "[C]Aura Lee, [Am]Aura Lee, [C]maid of [G7]golden [C]hair,", "[C]sunshine [F]came a[D7]long with thee, and [G7]swallows in the [C]air."] },
    // ---------- Stufe 2 ----------
    { id: "freude", titel: "Freude schöner Götterfunken", von: "Ludwig van Beethoven 1824, Text Friedrich Schiller", art: "klassik", stufe: 2, takt: "4/4", tonart: "C", tempo: 112,
      noten: "[C] e e f g | [G7] g f e d | [C] c c d e | [G7] e1.5 d/ d2 | [C] e e f g | [G7] g f e d | [C] c c d e | [G7] d1.5 c/ [C] c2 | " +
             "[G7] d d [C] e c | [G7] d e/ f/ [C] e c | [G7] d e/ f/ [C] e d | [C] c d [G7] ,g2 | [C] e e f g | [G7] g f e d | [C] c c d e | [G7] d1.5 c/ [C] c2",
      text: ["[C]Freude, schöner [G7]Götterfunken, [C]Tochter aus E[G7]lysium,", "[C]wir betreten [G7]feuertrunken, [C]Himmlische, dein [G7]Heilig[C]tum.",
             "[G7]Deine [C]Zauber [G7]binden [C]wieder, [G7]was die [C]Mode [C]streng ge[G7]teilt;", "[C]alle Menschen [G7]werden Brüder, [C]wo dein sanfter [G7]Flügel [C]weilt."] },
    { id: "jingle", titel: "Jingle Bells", von: "James Lord Pierpont 1857", art: "weihnacht", stufe: 2, takt: "4/4", tonart: "C", tempo: 120,
      noten: "[C] ,g e d c | ,g3 ,g/ ,g/ | ,g e d c | [F] ,a3 r | ,a f e d | [G7] ,h3 r | g g f d | [C] e3 r | " +
             "[C] ,g e d c | ,g3 r | ,g e d c | [F] ,a3 ,a | ,a f e d | [C] g g g g | [G7] a g f d | [C] c2 [G7] g2 | " +
             "[C] e e e2 | e e e2 | e g c1.5 d/ | e4 | [F] f f f1.5 f/ | [C] f e e e/ e/ | [G7] e d d e | d2 g2 | " +
             "[C] e e e2 | e e e2 | e g c1.5 d/ | e4 | [F] f f f1.5 f/ | [C] f e e e/ e/ | [G7] g g f d | [C] c4",
      text: ["[C]Dashing through the snow in a one-horse open [F]sleigh,", "o’er the fields we [G7]go, laughing all the [C]way.",
             "[C]Bells on bobtail ring, making spirits [F]bright, what", "fun it is to [C]ride and sing a [G7]sleighing song to[C]night. [G7]Oh!",
             "[C]Jingle bells, jingle bells, jingle all the way.", "[F]Oh what fun it [C]is to ride in a [G7]one-horse open sleigh, hey!",
             "[C]Jingle bells, jingle bells, jingle all the way.", "[F]Oh what fun it [C]is to ride in a [G7]one-horse open [C]sleigh."] },
    { id: "geburtstag", titel: "Zum Geburtstag viel Glück", von: "Mildred und Patty Hill 1893", art: "kinder", stufe: 2, takt: "3/4", tonart: "C", tempo: 100,
      noten: "g/ g/ | [C] a g c' | [G7] h2 g/ g/ | a g d' | [C] c'2 g/ g/ | g' e' c' | [F] h a f'/ f'/ | [C] e' c' [G7] d' | [C] c'2",
      text: ["Zum Ge[C]burtstag viel [G7]Glück, zum Geburtstag viel [C]Glück,", "zum Geburtstag, liebe(r) [F]…, zum Ge[C]burtstag [G7]viel [C]Glück!"] },
    { id: "stille", titel: "Stille Nacht, heilige Nacht", von: "Franz Xaver Gruber 1818, Text Joseph Mohr", art: "weihnacht", stufe: 2, takt: "3/4", tonart: "C", tempo: 84,
      noten: "[C] g1.5 a/ g | e3 | g1.5 a/ g | e3 | [G7] d'2 d' | h3 | [C] c'2 c' | g3 | [F] a2 a | c'1.5 h/ a | [C] g1.5 a/ g | e3 | " +
             "[F] a2 a | c'1.5 h/ a | [C] g1.5 a/ g | e3 | [G7] d'2 d' | f'1.5 d'/ h | [C] c'3 | e'3 | [C] c' g e | [G7] g1.5 f/ d | [C] c3~ | c3",
      text: ["[C]Stille Nacht, heilige Nacht!", "[G7]Alles schläft, [C]einsam wacht", "[F]nur das traute, hoch[C]heilige Paar.",
             "[F]Holder Knabe im [C]lockigen Haar,", "[G7]schlaf in himmlischer [C]Ruh,", "[C]schlaf in [G7]himmlischer [C]Ruh."] },
    { id: "froehliche", titel: "O du fröhliche", von: "Weise aus Sizilien, Text Johannes Daniel Falk 1816", art: "weihnacht", stufe: 2, takt: "4/4", tonart: "C", tempo: 92,
      noten: "[C] g2 [F] a2 | [C] g1.5 f/ e f | [C] g2 [F] a2 | [C] g1.5 f/ e f | [C] g2 g2 | [D7] a2 h c' | [G] h2 [D7] a2 | [G] g4 | " +
             "[G7] d1.5 e/ d e | f1.5 g/ f2 | [C] e1.5 f/ e f | g1.5 a/ g2 | [C] c' h [F] a g | [F] c' a [G7] g f | [C] e2 [G7] d2 | [C] c4",
      text: ["[C]O du [F]fröh[C]liche, [C]o du [F]se[C]lige,", "[C]gnaden[D7]bringende [G]Weih[D7]nachts[G]zeit!",
             "[G7]Welt ging verloren, [C]Christ ist geboren:", "[C]Freue, [F]freue dich, o [C]Chris[G7]ten[C]heit!"] },
    { id: "joy", titel: "Joy to the World", von: "Lowell Mason 1839, Text Isaac Watts", art: "weihnacht", stufe: 2, takt: "4/4", tonart: "C", tempo: 104,
      noten: "[C] c'2 h1.5 a/ | g3 f | e2 [G7] d2 | [C] c3 g | [F] a3 a | [G7] h3 h | [C] c'3 c' | c' h a g | g1.5 f/ e c' | c' h a g | g1.5 f/ e e | " +
             "e e e e/ f/ | g3 f/ e/ | [G7] d d d d/ e/ | f3 e/ d/ | [C] c c'2 [F] a | [C] g1.5 f/ e [G7] f | [C] e2 [G7] d2 | [C] c4",
      text: ["[C]Joy to the world, the Lord [G7]is [C]come!", "Let [F]earth re[G7]ceive her [C]King;", "let every heart prepare Him room,",
             "and heaven and nature sing, and [G7]heaven and nature sing,", "and [C]heaven, and [F]heaven and [C]na[G7]ture [C]sing."] },
    { id: "tochter", titel: "Tochter Zion (Anfang)", von: "Georg Friedrich Händel 1747", art: "weihnacht", stufe: 2, takt: "4/4", tonart: "C", tempo: 96,
      noten: "[C] g2 e1.5 f/ | g2 c2 | [G7] d/ e/ f/ g/ f e | [G] d4 | [C] e/ f/ g/ a/ g g | c'2 g2 | [F] f [C] e [G7] d1.5 c/ | [C] c4",
      text: ["[C]Tochter Zion, [G7]freue [G]dich,", "[C]jauchze laut, Je[F]ru[G7]sa[C]lem!"] },
    { id: "voegel", titel: "Alle Vögel sind schon da", von: "Volksweise, Text Hoffmann von Fallersleben 1835", art: "volk", stufe: 2, takt: "4/4", tonart: "C", tempo: 108,
      noten: "[C] c1.5 e/ g c' | [F] a c'/ a/ [C] g2 | [G7] f1.5 g/ [C] e c | [G7] d2 [C] c2 | [C] g g [G7] f f | [C] e g/ e/ [G7] d2 | [C] g g [G7] f f | [C] e g/ e/ [G7] d2 | " +
             "[C] c1.5 e/ g c' | [F] a c'/ a/ [C] g2 | [G7] f1.5 g/ [C] e c | [G7] d2 [C] c2",
      text: ["[C]Alle Vögel [F]sind schon [C]da, [G7]alle [C]Vögel, [G7]al[C]le!", "[C]Welch ein [G7]Singen, [C]Musi[G7]ziern, [C]Pfeifen, [G7]Zwitschern, [C]Tiri[G7]liern!",
             "[C]Frühling will nun [F]einmar[C]schiern, [G7]kommt mit [C]Sang und [G7]Schal[C]le."] },
    { id: "brahms", titel: "Guten Abend, gut’ Nacht", von: "Johannes Brahms 1868", art: "klassik", stufe: 2, takt: "3/4", tonart: "C", tempo: 80,
      noten: "e/ e/ | [C] g1.5 e/ e | g2 e/ g/ | c' h1.5 a/ | [G7] a g d/ e/ | f d d/ e/ | f2 d/ f/ | h/ a/ g h | [C] c'2 c/ c/ | " +
             "[F] c'2 a/ f/ | [C] g2 e/ c/ | [G7] f g a | [C] g2 c/ c/ | [F] c'2 a/ f/ | [C] g2 e/ c/ | [G7] f1.5 e/ d | [C] c2",
      text: ["Guten [C]Abend, gut’ Nacht, mit Rosen be[G7]dacht,", "mit Näglein besteckt, schlupf unter die [C]Deck.",
             "Morgen [F]früh, wenn Gott [C]will, wirst du [G7]wieder ge[C]weckt,", "morgen [F]früh, wenn Gott [C]will, wirst du [G7]wieder ge[C]weckt."] },
    { id: "amazing", titel: "Amazing Grace", von: "Weise aus den USA, Text John Newton 1772", art: "welt", stufe: 2, takt: "3/4", tonart: "G", tempo: 84,
      noten: "d | [G] g2 h/ g/ | h2 a | [C] g2 e | [G] d2 d | [G] g2 h/ g/ | h2 a | [D7] d'3~ | d'2 h | [G] d'1.5 h/ d'/ h/ | g2 d | [C] e1.5 g/ g/ e/ | [G] d2 d | " +
             "[G] g2 h/ g/ | h2 [D7] a | [G] g3~ | g2",
      text: ["A[G]mazing grace, how [C]sweet the [G]sound,", "that [G]saved a wretch like [D7]me!", "I [G]once was lost, but [C]now am [G]found,", "was [G]blind, but [D7]now I [G]see."] },
    { id: "auld", titel: "Auld Lang Syne", von: "Weise aus Schottland, Text Robert Burns 1788", art: "welt", stufe: 2, takt: "4/4", tonart: "G", tempo: 96,
      noten: "d | [G] g1.5 g/ g h | [D7] a1.5 g/ a h | [G] g1.5 g/ h d' | [C] e'3 e' | [G] d'1.5 h/ h g | [D7] a1.5 g/ a h | [Em] g1.5 e/ [D7] e d | [G] g3 e' | " +
             "[G] d'1.5 h/ h g | [D7] a1.5 g/ a e' | [G] d'1.5 h/ h d' | [C] e'3 e' | [G] d'1.5 h/ h g | [D7] a1.5 g/ a h | [Em] g1.5 e/ [D7] e d | [G] g3",
      text: ["Should [G]auld acquaintance [D7]be forgot, and [G]never brought to [C]mind?", "Should [G]auld acquaintance [D7]be forgot, and [Em]days of [D7]auld lang [G]syne?",
             "For [G]auld lang syne, my [D7]dear, for auld lang [G]syne,", "we’ll tak a [C]cup o’ [G]kindness yet, for [D7]auld lang [G]syne."] },
    { id: "susanna", titel: "Oh! Susanna", von: "Stephen Foster 1848", art: "welt", stufe: 2, takt: "4/4", tonart: "C", tempo: 116,
      noten: "c/ d/ | [C] e g g1.5 a/ | g e c1.5 d/ | e e d c | [G7] d3 c/ d/ | [C] e g g1.5 a/ | g e c1.5 d/ | e e [G7] d d | [C] c3 r | " +
             "[F] f2 f2 | a a2 a | [C] g g e c | [G7] d3 c/ d/ | [C] e g g1.5 a/ | g e c1.5 d/ | e e [G7] d d | [C] c3",
      text: ["Oh, I [C]come from Alabama with my banjo on my [G7]knee,", "I’m [C]going to Louisiana, my true love [G7]for to [C]see.",
             "[F]Oh! Susanna, oh [C]don’t you cry for [G7]me,", "for I [C]come from Alabama with my banjo [G7]on my [C]knee."] },
    { id: "sailor", titel: "Drunken Sailor", von: "Seemannslied, 19. Jh.", art: "welt", stufe: 2, takt: "4/4", tonart: "Dm", vz: 0, tempo: 112,
      noten: "[Dm] a a/ a/ a a/ a/ | a d f a | [C] g g/ g/ g g/ g/ | g c e g | [Dm] a a/ a/ a a/ a/ | a h c' d' | [C] c' a g e | [Dm] d2 d2 | " +
             "[Dm] a2 a2 | a d f a | [C] g2 g2 | g c e g | [Dm] a2 a2 | a h c' d' | [C] c' a g e | [Dm] d2 d2",
      text: ["[Dm]What shall we do with the drunken sailor, [C]what shall we do with the drunken sailor,", "[Dm]what shall we do with the drunken sailor, [C]early in the [Dm]morning?",
             "[Dm]Way, hay and up she rises, [C]way, hay and up she rises,", "[Dm]way, hay and up she rises, [C]early in the [Dm]morning."] },
    { id: "sakura", titel: "Sakura", von: "Volkslied aus Japan", art: "welt", stufe: 2, takt: "4/4", tonart: "Am", tempo: 80,
      noten: "[Am] a a h2 | a a h2 | a h c' h | [Dm] a h/ a/ f2 | [Am] e c e f | [E] e e/ c/ ,h2 | [Am] a h c' h | [Dm] a h/ a/ f2 | " +
             "[Am] e c e f | [E] e e/ c/ ,h2 | [Am] a a h2 | a a h2 | [Dm] e f h/ a/ f | [E] e4" },
    { id: "scarborough", titel: "Scarborough Fair", von: "Volkslied aus England", art: "welt", stufe: 2, takt: "3/4", tonart: "Dm", vz: 0, tempo: 100,
      noten: "[Dm] d2 d | a2 a | [C] e1.5 f/ e | [Dm] d3 | [F] r a c' | [Dm] d'2 c' | [F] a [G] h g | [Dm] a3~ | a2 d' | [F] d'2 d' | [C] c'2 a | [Dm] a g f | " +
             "[C] e c2~ | c3 | [Dm] d2 a | [C] g2 f | [Dm] e d [C] c | [Dm] d3~ | d3",
      text: ["[Dm]Are you going to [C]Scarborough [Dm]Fair?", "[F]Parsley, [Dm]sage, rose[F]ma[G]ry and [Dm]thyme.",
             "Re[F]member [C]me to [Dm]one who lives [C]there,", "[Dm]she once [C]was a [Dm]true love [C]of [Dm]mine."] },
    // ---------- Stufe 3 ----------
    { id: "tannenbaum", titel: "O Tannenbaum", von: "Volksweise, Text Ernst Anschütz 1824", art: "weihnacht", stufe: 3, takt: "3/4", tonart: "G", tempo: 92,
      noten: "d | [G] g/. g// g a | h/. h// h1.5 h/ | [Am] a/ h/ c' [D7] fis | a [G] g d | [G] g/. g// g a | h/. h// h1.5 h/ | [Am] a/ h/ c' [D7] fis | a [G] g d'/ d'/ | " +
             "[Em] h e'1.5 d'/ | [Am] d'/ c'/ c'1.5 c'/ | [D7] c'/ a/ d'1.5 c'/ | [G] c'/ h/ h d | [G] g/. g// g a | h/. h// h1.5 h/ | [Am] a/ h/ c' [D7] fis | a [G] g",
      text: ["O [G]Tannenbaum, o Tannenbaum, wie [Am]treu sind [D7]deine [G]Blätter!", "O [G]Tannenbaum, o Tannenbaum, wie [Am]treu sind [D7]deine [G]Blätter!",
             "Du [Em]grünst nicht nur zur [Am]Sommerzeit, nein [D7]auch im Winter, [G]wenn es schneit.", "O [G]Tannenbaum, o Tannenbaum, wie [Am]treu sind [D7]deine [G]Blätter!"] },
    { id: "wish", titel: "We Wish You a Merry Christmas", von: "Weihnachtslied aus England", art: "weihnacht", stufe: 3, takt: "3/4", tonart: "G", tempo: 120,
      noten: "d | [G] g g/ a/ g/ fis/ | [C] e e e | [A7] a a/ h/ a/ g/ | [D] fis d d | [H7] h h/ c'/ h/ a/ | [Em] g e d/ d/ | [C] e [D7] a fis | [G] g2 d | " +
             "[G] g g g | [D] fis2 fis | [Em] g fis e | [D] d2 a | [G] h a g | [D] d' d d/ d/ | [C] e [D7] a fis | [G] g2",
      text: ["We [G]wish you a merry [C]Christmas, we [A7]wish you a merry [D]Christmas,", "we [H7]wish you a merry [Em]Christmas and a [C]happy [D7]new [G]year.",
             "Good [G]tidings we [D]bring to [Em]you and your [D]kin;", "good [G]tidings for [D]Christmas and a [C]happy [D7]new [G]year."] },
    { id: "deck", titel: "Deck the Halls", von: "Weise aus Wales, 16. Jh.", art: "weihnacht", stufe: 3, takt: "4/4", tonart: "C", tempo: 120,
      noten: "[C] g1.5 f/ e d | c d e c | [G7] d/ e/ f/ d/ [C] e1.5 d/ | c [G7] ,h [C] c2 | [C] g1.5 f/ e d | c d e c | [G7] d/ e/ f/ d/ [C] e1.5 d/ | c [G7] ,h [C] c2 | " +
             "[G7] d1.5 e/ f d | [C] e1.5 f/ g d | e/ fis/ g [D7] a/ h/ c' | [G] h [D7] a [G] g2 | [C] g1.5 f/ e d | c d e c | [F] a/ a/ a/ a/ [C] g1.5 f/ | e [G7] d [C] c2",
      text: ["[C]Deck the halls with boughs of holly, [G7]fa la la la [C]la, la [G7]la la [C]la.", "[C]’Tis the season to be jolly, [G7]fa la la la [C]la, la [G7]la la [C]la.",
             "[G7]Don we now our [C]gay apparel, fa la la, [D7]la la la, [G]la [D7]la [G]la.", "[C]Troll the ancient Yuletide carol, [F]fa la la la [C]la, la [G7]la la [C]la."] },
    { id: "adeste", titel: "Herbei, o ihr Gläub’gen (Adeste fideles)", von: "John Francis Wade 1743", art: "weihnacht", stufe: 3, takt: "4/4", tonart: "G", tempo: 100,
      noten: "g | [G] g2 d g | [D] a2 d2 | [G] h a h c' | h2 [D] a g | [Em] g2 [D] fis e | fis g [A7] a h | [D] fis2 [A7] e1.5 d/ | [D] d3 r | " +
             "[G] d'2 c' h | [Am] c'2 [G] h2 | [Am] a h [G] g a | [D] fis1.5 e/ d [G] g | g fis g a | g2 [D] d [G] h | h a h c' | h2 [D] a [G] h | " +
             "[C] c' h a g | [D] fis2 [G] g [C] c' | [G] h2 [D7] a1.5 g/ | [G] g3",
      text: ["Her[G]bei, o ihr [D]Gläub’gen, [G]fröhlich triumphie[D]ret,", "o [Em]kommet, o [D]kommet nach [A7]Bethle[D]hem!", "[G]Sehet das [Am]Kindlein, uns zum [D]Heil geboren!",
             "O [G]lasset uns anbeten, o lasset uns an[D]beten,", "o [C]lasset uns an[D]beten den [G]Kö[D7]nig, den [G]Herrn!"] },
    { id: "greensleeves", titel: "Greensleeves", von: "Volkslied aus England, 16. Jh.", art: "welt", stufe: 3, takt: "3/4", tonart: "Am", tempo: 108,
      noten: "a | [Am] c'2 d' | e'1.5 fis'/ e' | [G] d'2 h | g1.5 a/ h | [Am] c'2 a | a1.5 gis/ a | [E7] h2 gis | e2 a | [Am] c'2 d' | e'1.5 fis'/ e' | [G] d'2 h | g1.5 a/ h | " +
             "[Am] c'1.5 h/ a | [E7] gis1.5 fis/ gis | [Am] a3~ | a3 | [C] g'3 | g'1.5 fis'/ e' | [G] d'2 h | g1.5 a/ h | [Am] c'2 a | a1.5 gis/ a | [E7] h2 gis | e3 | " +
             "[C] g'3 | g'1.5 fis'/ e' | [G] d'2 h | g1.5 a/ h | [Am] c'1.5 h/ a | [E7] gis1.5 fis/ gis | [Am] a3~ | a2",
      text: ["A[Am]las, my love, you [G]do me wrong to [Am]cast me off dis[E7]courteously,", "for [Am]I have loved you [G]well and long, de[Am]lighting [E7]in your [Am]company.",
             "[C]Greensleeves was [G]all my joy, [Am]Greensleeves was [E7]my delight,", "[C]Greensleeves was my [G]heart of gold, and [Am]who but my [E7]lady [Am]Greensleeves."] },
    { id: "menuett", titel: "Menuett in G-Dur", von: "Christian Petzold, um 1725 (aus dem Notenbüchlein für Anna Magdalena Bach)", art: "klassik", stufe: 3, takt: "3/4", tonart: "G", tempo: 104,
      noten: "[G] d' g/ a/ h/ c'/ | d' g g | [C] e' c'/ d'/ e'/ fis'/ | [G] g' g g | [Am] c' d'/ c'/ h/ a/ | [G] h c'/ h/ a/ g/ | [D] fis g/ a/ h/ g/ | h a2 | " +
             "[G] d' g/ a/ h/ c'/ | d' g g | [C] e' c'/ d'/ e'/ fis'/ | [G] g' g g | [Am] c' d'/ c'/ h/ a/ | [G] h c'/ h/ a/ g/ | [D7] a h/ a/ g/ fis/ | [G] g3",
      links: ",g2 ,a | ,h3 | c3 | ,h3 | ,a3 | ,g3 | d ,h ,g | d ,d/ c/ ,h/ ,a/ | ,h2 ,a | ,g ,h ,g | c3 | ,h c/ ,h/ ,a/ ,g/ | ,a2 ,fis | ,g2 ,h | c d ,d | ,g3" },
    // ---------- Stufe 4 ----------
    { id: "elise", titel: "Für Elise (erster Teil)", von: "Ludwig van Beethoven 1810", art: "klassik", stufe: 4, takt: "3/8", tonart: "Am", tempo: 56,
      noten: "e'// dis'// | [Am] e'// dis'// e'// h// d'// c'// | a/ r// c// e// a// | [E] h/ r// e// gis// h// | [Am] c'/ r// e// e'// dis'// | " +
             "e'// dis'// e'// h// d'// c'// | a/ r// c// e// a// | [E] h/ r// e// c'// h// | [Am] a/ r// h// c'// d'// | " +
             "[C] e'/. g// f'// e'// | [G] d'/. f// e'// d'// | [Am] c'/. e// d'// c'// | [E] h/ r// e// e'// e// | " +
             "e'// e'// e''// dis'// e'// dis'// | e'// dis'// e'// dis'// e'// dis'// | [Am] e'// dis'// e'// h// d'// c'// | a/ r// c// e// a// | " +
             "[E] h/ r// e// gis// h// | [Am] c'/ r// e// e'// dis'// | e'// dis'// e'// h// d'// c'// | a/ r// c// e// a// | " +
             "[E] h/ r// e// c'// h// | [Am] a/ r/",
      links: "r/ | r1.5 | ,,a// ,e// ,a// r// r/ | ,,e// ,e// ,gis// r// r/ | ,,a// ,e// ,a// r// r/ | " +
             "r1.5 | ,,a// ,e// ,a// r// r/ | ,,e// ,e// ,gis// r// r/ | ,,a// ,e// ,a// r// r/ | " +
             ",c// ,g// c// r// r/ | ,,g// ,g// ,h// r// r/ | ,,a// ,e// ,a// r// r/ | ,,e// ,e// e// r// r/ | " +
             "r1.5 | r1.5 | r1.5 | ,,a// ,e// ,a// r// r/ | " +
             ",,e// ,e// ,gis// r// r/ | ,,a// ,e// ,a// r// r/ | r1.5 | ,,a// ,e// ,a// r// r/ | " +
             ",,e// ,e// ,gis// r// r/ | ,,a// ,e// ,a// r//",
      dazu: ["Der ganze erste Teil, ohne Wiederholungen ausgeschrieben. In den Takten 12 bis 14 wechseln sich im Original die Hände mit den Tönen e und dis ab; hier spielt die rechte Hand sie allein."] },
    { id: "kanon", titel: "Kanon in D (Anfang)", von: "Johann Pachelbel, um 1680", art: "klassik", stufe: 4, takt: "4/4", tonart: "D", tempo: 76,
      noten: "[D] fis'2 [A] e'2 | [Hm] d'2 [F♯m] cis'2 | [G] h2 [D] a2 | [G] h2 [A] cis'2 | [D] d'2 [A] cis'2 | [Hm] h2 [F♯m] a2 | [G] g2 [D] fis2 | [G] g2 [A] e2 | " +
             "[D] d'/ cis'/ d'/ d/ [A] cis/ a/ e/ fis/ | [Hm] d/ d'/ cis'/ h/ [F♯m] cis'/ fis'/ a'/ h'/ | [G] g'/ fis'/ e'/ g'/ [D] fis'/ e'/ d'/ cis'/ | [G] h/ a/ g/ fis/ [A] e/ g/ fis/ e/ | [D] d4",
      links: ",d2 ,,a2 | ,,h2 ,,fis2 | ,,g2 ,,d2 | ,,g2 ,,a2 | ,d2 ,,a2 | ,,h2 ,,fis2 | ,,g2 ,,d2 | ,,g2 ,,a2 | ,d2 ,,a2 | ,,h2 ,,fis2 | ,,g2 ,,d2 | ,,g2 ,,a2 | ,d4" },
    { id: "bergkoenig", titel: "In der Halle des Bergkönigs (Thema)", von: "Edvard Grieg 1875", art: "klassik", stufe: 4, takt: "4/4", tonart: "Hm", tempo: 96,
      noten: ",h/ cis/ d/ e/ fis/ d/ fis | eis/ cis/ eis e/ c/ e | ,h/ cis/ d/ e/ fis/ d/ fis/ h/ | a/ fis/ d/ fis/ a2 | " +
             ",h/ cis/ d/ e/ fis/ d/ fis | eis/ cis/ eis e/ c/ e | ,h/ cis/ d/ e/ fis/ d/ fis/ h/ | a/ fis/ d/ fis/ a2",
      links: ",,h ,fis ,,h ,fis | ,,h ,fis ,,h ,fis | ,,h ,fis ,,h ,fis | ,,h ,fis ,,h ,fis | ,,h ,fis ,,h ,fis | ,,h ,fis ,,h ,fis | ,,h ,fis ,,h ,fis | ,,h ,fis ,,h2",
      dazu: ["Die linke Hand pendelt wie die tiefen Streicher im Original zwischen H und Fis, kurz gezupft. Leise und langsam anfangen, dann bei jeder Wiederholung schneller und lauter werden: So steigert sich das Stück im Orchester."] },
    // ---------- zweite Runde (Reihenfolge frei, geordnet wird am Dateiende) ----------
    { id: "buns", titel: "Hot Cross Buns", von: "Kinderlied aus England, 18. Jh.", art: "kinder", stufe: 1, takt: "4/4", tonart: "C", tempo: 96,
      noten: "[C] e d c2 | e d c2 | c/ c/ c/ c/ [G7] d/ d/ d/ d/ | [C] e d c2",
      text: ["[C]Hot cross buns, hot cross buns,", "[C]one a penny, [G7]two a penny, [C]hot cross buns."] },
    { id: "macdonald", titel: "Old MacDonald Had a Farm", von: "Kinderlied aus den USA", art: "kinder", stufe: 1, takt: "4/4", tonart: "C", tempo: 112,
      noten: "[C] c c c ,g | [F] ,a ,a [C] ,g2 | [C] e e [G7] d d | [C] c3 ,g | [C] c c c ,g | [F] ,a ,a [C] ,g2 | [C] e e [G7] d d | [C] c3 ,g/ ,g/ | " +
             "[C] c c c ,g/ ,g/ | c c c2 | c/ c/ c c/ c/ c | c/ c/ c/ c/ c c | [C] c c c ,g | [F] ,a ,a [C] ,g2 | [C] e e [G7] d d | [C] c4",
      text: ["[C]Old MacDonald [F]had a [C]farm, [C]E-I-[G7]E-I-[C]O.", "And [C]on his farm he [F]had a [C]cow, [C]E-I-[G7]E-I-[C]O.",
             "With a [C]moo-moo here and a moo-moo there, here a moo, there a moo, everywhere a moo-moo.", "[C]Old MacDonald [F]had a [C]farm, [C]E-I-[G7]E-I-[C]O."] },
    { id: "london", titel: "London Bridge", von: "Kinderlied aus England, 18. Jh.", art: "kinder", stufe: 2, takt: "4/4", tonart: "C", tempo: 112,
      noten: "[C] g1.5 a/ g f | e f g2 | [G7] d e f2 | [C] e f g2 | [C] g1.5 a/ g f | e f g2 | [G7] d2 g2 | [C] e c2 r",
      text: ["[C]London Bridge is falling down, [G7]falling down, [C]falling down,", "[C]London Bridge is falling down, [G7]my fair [C]lady."] },
    { id: "yankee", titel: "Yankee Doodle", von: "Volkslied aus den USA, 18. Jh.", art: "welt", stufe: 2, takt: "4/4", tonart: "C", tempo: 120,
      noten: "[C] c c d e | c e [G7] d ,g | [C] c c d e | c2 [G7] ,h2 | [C] c c d e | [F] f e d c | [G7] ,h ,g ,a ,h | [C] c2 c2 | " +
             "[F] ,a1.5 ,h/ ,a ,g | ,a ,h c2 | [C] ,g1.5 ,a/ ,g ,f | ,e2 ,g2 | [F] ,a1.5 ,h/ ,a ,g | ,a ,h c ,a | [G7] ,g c ,h d | [C] c2 c2",
      text: ["[C]Yankee Doodle went to [G7]town, [C]riding on a [G7]pony,", "[C]stuck a feather [F]in his cap and [G7]called it maca[C]roni.",
             "[F]Yankee Doodle, keep it up, [C]Yankee Doodle dandy,", "[F]mind the music and the step and [G7]with the girls be [C]handy."] },
    { id: "clementine", titel: "Oh My Darling, Clementine", von: "Volkslied aus den USA, 1884", art: "welt", stufe: 2, takt: "3/4", tonart: "C", tempo: 108,
      noten: "c/ c/ | [C] c ,g e/ e/ | e c c/ e/ | g g f/ e/ | [G7] d2 d/ e/ | f f e/ d/ | [C] e c c/ e/ | [G7] d ,g ,h/ d/ | [C] c2",
      text: ["In a [C]cavern, in a canyon, excavating for a [G7]mine,", "dwelt a miner, forty-[C]niner, and his [G7]daughter Clemen[C]tine.",
             "Oh my [C]darling, oh my darling, oh my darling Clemen[G7]tine,", "you are lost and gone for[C]ever, dreadful [G7]sorry, Clemen[C]tine."] },
    { id: "saints", titel: "When the Saints Go Marching In", von: "Spiritual aus den USA", art: "welt", stufe: 2, takt: "4/4", tonart: "C", tempo: 116,
      noten: "c e f | [C] g4~ | g c e f | g4~ | g c e f | g2 e2 | c2 e2 | [G7] d4~ | d e e d | [C] c3 c | e2 g2 | [F] g2 f2 | f2 e f | [C] g2 e2 | c2 [G7] d2 | [C] c4~ | c",
      text: ["Oh when the [C]saints go marching in, oh when the saints go marching [G7]in,", "oh Lord, I [C]want to be in that [F]number, when the [C]saints go [G7]marching [C]in."] },
    { id: "cancan", titel: "Cancan", von: "Jacques Offenbach 1858", art: "klassik", stufe: 2, takt: "2/4", tonart: "C", tempo: 112,
      noten: "[C] c d/ f/ | e/ d/ g | [G7] g g/ a/ | e/ f/ d | d d/ f/ | [C] e/ d/ c/ c'/ | [G7] h/ a/ g/ f/ | [C] e/ d/ c | " +
             "[C] c d/ f/ | e/ d/ g | [G7] g g/ a/ | e/ f/ d | d d/ f/ | [C] e/ d/ c/ c'/ | [G7] h/ a/ g/ f/ | [C] e/ d/ c" },
    { id: "arirang", titel: "Arirang", titel2: "아리랑", von: "Volkslied aus Korea", art: "korea", stufe: 2, takt: "3/4", tonart: "G", tempo: 84,
      noten: "[G] d1.5 e/ d/ e/ | g1.5 a/ g/ a/ | [Em] h a/ h/ g/ e/ | [D] d1.5 e/ d/ e/ | [G] g1.5 a/ g/ a/ | [Em] h/ a/ g/ e/ d/ e/ | [C] g1.5 a/ g | [G] g3 | " +
             "[D] d'2 d' | d' h a | [G] h a/ h/ g/ e/ | [D] d1.5 e/ d/ e/ | [G] g1.5 a/ g/ a/ | [Em] h/ a/ g/ e/ d/ e/ | [C] g1.5 a/ g | [G] g3",
      text: ["[G]아리랑 아리랑 [Em]아라리[D]요,", "[G]아리랑 [Em]고개로 [C]넘어간[G]다.", "[D]나를 버리고 [G]가시는 [D]님은", "[G]십리도 [Em]못 가서 [C]발병 난[G]다."],
      dazu: ["Umschrift: Arirang, arirang, arariyo, / arirang gogaero neomeoganda. / Nareul beorigo gasineun nimeun / simnido mot gaseo balbyeong nanda.",
             "Deutsch: Arirang, Arirang, Arariyo, über den Arirang-Pass gehst du fort. Wer mich verlässt und geht, dem tun die Füße weh, noch ehe er zehn Li weit ist."] },
    { id: "gohyang", titel: "Frühling in der Heimat", titel2: "고향의 봄", von: "Hong Nan-pa (홍난파) 1929", art: "korea", stufe: 2, takt: "4/4", tonart: "C", tempo: 84,
      noten: "[C] g g e/ f/ g | [F] a a [C] g2 | [C] g c' e' d'/ c'/ | [G7] d'3 r | [C] e' e' [G7] d' d' | [C] c' d'/ c'/ [F] a2 | [C] g g g [G7] e/ d/ | [C] c3 r | " +
             "[G7] d d [C] e c | [G7] d2 [C] e g | [F] a c' [C] e' d'/ c'/ | [G7] d'3 r | [C] e' e' [G7] d' d' | [C] c' d'/ c'/ [F] a a | [C] g g g [G7] e/ d/ | [C] c3 r",
      dazu: ["Koreanisches Kinderlied, in Korea eines der bekanntesten Lieder überhaupt. Umschrift des Titels: Gohyang-ui bom. Im Original steht es in B-Dur, hier in C-Dur."] },
    { id: "morgen", titel: "Morgenstimmung (Thema)", von: "Edvard Grieg 1875", art: "klassik", stufe: 3, takt: "6/8", tonart: "C", tempo: 90,
      noten: "[C] g/ e/ d/ c/ d/ e/ | g/ e/ d/ c/ d// e// d// e// | [Am] g/ e/ g/ a/ e/ a/ | [C] g/ e/ d/ c1.5 | " +
             "[C] g/ e/ d/ c/ d/ e/ | g/ e/ d/ c/ d// e// d// e// | [Am] g/ e/ g/ a/ e/ a/ | [C] g/ e/ d/ c1.5" },
    { id: "romanze", titel: "Spanische Romanze (Melodie)", von: "Spanien, 19. Jh., Verfasser unbekannt", art: "klassik", stufe: 3, takt: "3/4", tonart: "Em", tempo: 96,
      noten: "[Em] h' h' h' | h' a' g' | g' fis' e' | e' g' h' | e'' e'' e'' | [Am] e'' d'' c'' | c'' h' a' | a' h' c'' | " +
             "[H7] h' c'' h' | dis'' c'' h' | [Em] h' a' g' | g' fis' e' | [H7] fis' fis' fis' | fis' g' fis' | [Em] e' e' e' | e'3",
      dazu: ["Auf der Gitarre liegt die ganze Melodie auf der hohen e-Saite, vom leeren Ton bis zum 12. Bund. Im Original zupft die rechte Hand dazu die leeren Saiten H und G."] },
    { id: "blues", titel: "Blues in A (Bassfigur)", von: "Übungsstück im Zwölf-Takt-Schema", art: "rock", stufe: 3, takt: "4/4", tonart: "A", tempo: 96,
      noten: "[A7] ,a/ cis/ e/ fis/ g/ fis/ e/ cis/ | ,a/ cis/ e/ fis/ g/ fis/ e/ cis/ | ,a/ cis/ e/ fis/ g/ fis/ e/ cis/ | ,a/ cis/ e/ fis/ g/ fis/ e/ cis/ | " +
             "[D7] d/ fis/ a/ h/ c'/ h/ a/ fis/ | d/ fis/ a/ h/ c'/ h/ a/ fis/ | [A7] ,a/ cis/ e/ fis/ g/ fis/ e/ cis/ | ,a/ cis/ e/ fis/ g/ fis/ e/ cis/ | " +
             "[E7] ,e/ ,gis/ ,h/ cis/ d/ cis/ ,h/ ,gis/ | [D7] d/ fis/ a/ h/ c'/ h/ a/ fis/ | [A7] ,a/ cis/ e/ fis/ g/ fis/ e/ cis/ | [E7] ,e/ ,gis/ ,h/ cis/ d/ cis/ ,h/ ,gis/ | [A7] ,a4",
      dazu: ["Zwölf Takte, drei Akkorde: viermal A7, zweimal D7, zweimal A7, dann E7 – D7 – A7 – E7. Dieses Schema steckt in sehr vielen Blues- und Rockstücken. Die Achtel leicht schaukelnd spielen (lang – kurz)."] },
    { id: "entertainer", titel: "The Entertainer", von: "Scott Joplin 1902", art: "klassik", stufe: 4, takt: "2/4", tonart: "C", tempo: 72,
      noten: "d''// e''// c''// a'//~ a'// h'// g'/ | d'// e'// c'// a//~ a// h// g/ | d// e// c// ,a//~ ,a// ,h// ,a// ,as// | ,g/ r/ [G7] h+d'+g'/ d// dis// | " +
             "[C] e// c'/ e// c'/ e// c'//~ | [F] c'~ [C] c'// c'// d'// dis'// | e'// c'// d'// e'//~ [G7] e'// h// d'/ | [C] c'1.5 d// dis// | " +
             "[C] e// c'/ e// c'/ e// c'//~ | [F] c'1.5 a// g// | [D7] fis// a// c'// e'//~ e'// d'// c'// a// | [G7] d'1.5 d// dis// | " +
             "[C] e// c'/ e// c'/ e// c'//~ | [F] c'~ [C] c'// c'// d'// dis'// | e'// c'// d'// e'//~ [G7] e'// h// d'/ | [C] c'1.5 c'// d'// | " +
             "[C] e'// c'// d'// e'//~ e'// c'// d'// c'// | [F] e'// c'// d'// e'//~ [Fm] e'// c'// d'// c'// | [C] e'// c'// d'// e'//~ [G7] e'// h// d'/ | [C] c'~ c'// e'// f'// fis'// | " +
             "[C] g'/ a'// g'//~ g'// e'// f'// fis'// | g'/ a'// g'//~ g'// e'// c'// g// | [F] a// h// c'// d'// [Fm] e'// d'// c'// d'// | [C] g// e'// f'// g'// a'// g'// e'// f'// | " +
             "g'/ a'// g'//~ g'// e'// f'// fis'// | g'/ a'// g'//~ g'// g'// a'// ais'// | [G] h'// h'/ h'//~ [D7] h'// a'// fis'// d'// | [G7] g'~ g'// e'// f'// fis'// | " +
             "[C] g'/ a'// g'//~ g'// e'// f'// fis'// | g'/ a'// g'//~ g'// e'// c'// g// | [F] a// h// c'// d'// [Fm] e'// d'// c'// d'// | [C] c'~ c'// g// fis// g// | " +
             "[F] c'/ a// c'//~ c'// a// c'// a// | [C] g// c'// e'// g'//~ g'// e'// c'// g// | [D7] a/ c'/ [G7] e'// d'/ c'//~ | [C] c'2",
      links: "r2 | d// e// c// ,a//~ ,a// ,h// ,g/ | ,d// ,e// ,c// ,,a//~ ,,a// ,,h// ,,a// ,,as// | ,,g/ r/ ,,g/ ,g+,h/ | " +
             ",c/ ,e+,g+c/ ,,g/ ,g+,b+c/ | ,,f/ ,a+c/ ,,e/ ,g+c/ | ,,g/ ,e+,g+c/ ,,g/ ,f+,g+,h/ | ,c/ ,e+,g+c/ ,e+,g+c/ ,g+,h/ | " +
             ",c/ ,e+,g+c/ ,,g/ ,g+,b+c/ | ,,f/ ,a+c/ ,,e/ ,,es/ | ,,d/ ,fis+,a+c/ ,d/ ,fis+,a+c/ | ,g+,h/ ,,g/ ,,a/ ,,h/ | " +
             ",c/ ,e+,g+c/ ,,g/ ,g+,b+c/ | ,,f/ ,a+c/ ,,e/ ,g+c/ | ,,g/ ,e+,g+c/ ,,g/ ,f+,g+,h/ | ,c/ ,e+,g+c/ ,g+c+e/ r/ | " +
             ",c/ ,g+c+e/ ,,b/ ,g+c+e/ | ,,a/ ,a+c+f/ ,,as/ ,as+c+f/ | ,,g/ ,g+c+e/ ,,g/ ,g+,h/ | ,c/ ,,g/ ,,c/ r/ | " +
             ",c/ ,g+c+e/ ,,g/ ,g+c+e/ | ,c/ ,g+c+e/ ,,g/ ,g+c+e/ | ,,f/ ,a+c+f/ ,f/ ,as+c+f/ | ,e/ ,g+c+e/ ,,g/ ,g+c+e/ | " +
             ",c/ ,g+c+e/ ,,g/ ,g+c+e/ | ,c/ ,g+c+e/ ,e/ ,es/ | ,d/ ,g+,h+d/ ,d/ ,a+c+d/ | ,g+,h+d/ ,,f/ ,,e/ ,,d/ | " +
             ",,c/ ,g+c+e/ ,,g/ ,g+c+e/ | ,c/ ,g+c+e/ ,,g/ ,g+c+e/ | ,,f/ ,a+c+f/ ,f/ ,as+c+f/ | ,e/ ,g+c+e/ ,c/ ,b+c+e/ | " +
             ",f+,a+c/ ,f+,a+c/ ,fis+,a+c/ ,fis+,a+c/ | ,g+c+e/ ,g+c+e/ ,g+c+e/ ,g+c+e/ | ,d+c/ ,d+,a/ ,g+,h/ ,g+,h/ | ,c/ ,,g/ ,,c",
      dazu: ["Ragtime: Die linke Hand läuft gleichmäßig in Achteln (Basston – Akkord), die rechte spielt dagegen versetzt. Hier das Vorspiel, Teil A und Teil B; im Original werden A und B wiederholt, danach folgt noch einmal Teil A. Die Melodie steht ohne die Oktavgriffe des Originals, die linke Hand ohne Oktaven im Bass. Erst jede Hand allein und langsam: „Not fast“ steht bei Joplin selbst über den Noten."] },
    { id: "tuerkisch", titel: "Rondo alla turca (erster Teil)", von: "Wolfgang Amadeus Mozart, um 1783", art: "klassik", stufe: 4, takt: "2/4", tonart: "Am", tempo: 84,
      noten: "h// a// gis// a// | [Am] c'/ r/ d'// c'// h// c'// | e'/ r/ f'// e'// dis'// e'// | h'// a'// gis'// a'// h'// a'// gis'// a'// | c'' a'/ c''/ | " +
             "[Em] h'/ fis'+a'/ e'+g'/ fis'+a'/ | h'/ fis'+a'/ e'+g'/ fis'+a'/ | [H7] h'/ fis'+a'/ e'+g'/ dis'+fis'/ | [Em] e' c'+e'/ d'+f'/ | " +
             "[C] e'+g'/ e'+g'/ a'// g'// f'// e'// | [G] h+d' c'+e'/ d'+f'/ | [C] e'+g'/ e'+g'/ a'// g'// f'// e'// | [G] h+d' a+c'/ h+d'/ | " +
             "[Am] c'+e'/ c'+e'/ f'// e'// d'// c'// | [E] gis+h a+c'/ h+d'/ | [Am] c'+e'/ c'+e'/ f'// e'// d'// c'// | [E] gis+h h// a// gis// a// | " +
             "[Am] c'/ r/ d'// c'// h// c'// | e'/ r/ f'// e'// dis'// e'// | h'// a'// gis'// a'// h'// a'// gis'// a'// | [F] c'' a'/ h'/ | " +
             "[Am] c''/ h'/ a'/ gis'/ | a'/ e'/ f'/ d'/ | c' [E] h | [Am] a",
      links: "r | ,a/ c+e/ c+e/ c+e/ | ,a/ c+e/ c+e/ c+e/ | ,a/ c+e/ ,a/ c+e/ | ,a/ c+e/ c+e/ c+e/ | " +
             ",e/ ,h+e/ ,h+e/ ,h+e/ | ,e/ ,h+e/ ,h+e/ ,h+e/ | ,e/ ,h+e/ ,,h/ ,h/ | ,e r | " +
             ",c/ c/ ,e/ e/ | ,g r | ,c/ c/ ,e/ e/ | ,g r | " +
             ",,a/ ,a/ ,c/ c/ | ,e r | ,,a/ ,a/ ,c/ c/ | ,e r | " +
             ",a/ c+e/ c+e/ c+e/ | ,a/ c+e/ c+e/ c+e/ | ,a/ c+e/ ,a/ c+e/ | ,f/ ,a+dis/ ,a+dis/ ,a+dis/ | " +
             ",e/ ,a+e/ ,d/ ,f+,h/ | ,c/ ,e+,a/ ,d/ ,f+,h/ | ,e+,a/ ,e+,a/ ,e+,gis/ ,e+,gis/ | ,,a+,a",
      dazu: ["Der ganze erste Teil in a-Moll, ohne Wiederholungen ausgeschrieben; die Vorschläge und der Triller vor dem Schluss sind weggelassen."] },
    { id: "praeludium", titel: "Präludium in C-Dur (BWV 846)", von: "Johann Sebastian Bach 1722", art: "klassik", stufe: 4, takt: "4/4", tonart: "C", tempo: 60, nur: "klavier", dicht: 0.48,
      noten: "[C] r/ g// c'// e'// g// c'// e'// r/ g// c'// e'// g// c'// e'// | [Dm] r/ a// d'// f'// a// d'// f'// r/ a// d'// f'// a// d'// f'// | [G7] r/ g// d'// f'// g// d'// f'// r/ g// d'// f'// g// d'// f'// | [C] r/ g// c'// e'// g// c'// e'// r/ g// c'// e'// g// c'// e'// | [Am] r/ a// e'// a'// a// e'// a'// r/ a// e'// a'// a// e'// a'// | [D7] r/ fis// a// d'// fis// a// d'// r/ fis// a// d'// fis// a// d'// | [G] r/ g// d'// g'// g// d'// g'// r/ g// d'// g'// g// d'// g'// | [C] r/ e// g// c'// e// g// c'// r/ e// g// c'// e// g// c'// | [Am] r/ e// g// c'// e// g// c'// r/ e// g// c'// e// g// c'// | [D7] r/ d// fis// c'// d// fis// c'// r/ d// fis// c'// d// fis// c'// | [G] r/ d// g// h// d// g// h// r/ d// g// h// d// g// h// | [G] r/ e// g// cis'// e// g// cis'// r/ e// g// cis'// e// g// cis'// | [Dm] r/ d// a// d'// d// a// d'// r/ d// a// d'// d// a// d'// | [Dm] r/ d// f// h// d// f// h// r/ d// f// h// d// f// h// | [C] r/ c// g// c'// c// g// c'// r/ c// g// c'// c// g// c'// | [F] r/ ,a// c// f// ,a// c// f// r/ ,a// c// f// ,a// c// f// | [Dm] r/ ,a// c// f// ,a// c// f// r/ ,a// c// f// ,a// c// f// | [G7] r/ ,g// ,h// f// ,g// ,h// f// r/ ,g// ,h// f// ,g// ,h// f// | [C] r/ ,g// c// e// ,g// c// e// r/ ,g// c// e// ,g// c// e// | [C] r/ ,b// c// e// ,b// c// e// r/ ,b// c// e// ,b// c// e// | [F] r/ ,a// c// e// ,a// c// e// r/ ,a// c// e// ,a// c// e// | [F] r/ ,a// c// es// ,a// c// es// r/ ,a// c// es// ,a// c// es// | [G7] r/ ,h// c// d// ,h// c// d// r/ ,h// c// d// ,h// c// d// | [G7] r/ ,g// ,h// d// ,g// ,h// d// r/ ,g// ,h// d// ,g// ,h// d// | [C] r/ ,g// c// e// ,g// c// e// r/ ,g// c// e// ,g// c// e// | [G7] r/ ,g// c// f// ,g// c// f// r/ ,g// c// f// ,g// c// f// | [G7] r/ ,g// ,h// f// ,g// ,h// f// r/ ,g// ,h// f// ,g// ,h// f// | [D7] r/ ,a// c// fis// ,a// c// fis// r/ ,a// c// fis// ,a// c// fis// | [C] r/ ,g// c// g// ,g// c// g// r/ ,g// c// g// ,g// c// g// | [G7] r/ ,g// c// f// ,g// c// f// r/ ,g// c// f// ,g// c// f// | [G7] r/ ,g// ,h// f// ,g// ,h// f// r/ ,g// ,h// f// ,g// ,h// f// | [C] r/ ,g// ,b// e// ,g// ,b// e// r/ ,g// ,b// e// ,g// ,b// e// | [F] r/ ,f// ,a// c// f// c// ,a// c// ,a// ,f// ,a// ,f// ,d// ,f// ,d// | [G7] r/ g// h// d'// f'// d'// h// d'// h// g// h// d// f// e// d// | [C] e+g+c'4",
      links: "c// e/.~ e c// e/.~ e | c// d/.~ d c// d/.~ d | ,h// d/.~ d ,h// d/.~ d | c// e/.~ e c// e/.~ e | c// e/.~ e c// e/.~ e | c// d/.~ d c// d/.~ d | ,h// d/.~ d ,h// d/.~ d | ,h// c/.~ c ,h// c/.~ c | ,a// c/.~ c ,a// c/.~ c | ,d// ,a/.~ ,a ,d// ,a/.~ ,a | ,g// ,h/.~ ,h ,g// ,h/.~ ,h | ,g// ,b/.~ ,b ,g// ,b/.~ ,b | ,f// ,a/.~ ,a ,f// ,a/.~ ,a | ,f// ,as/.~ ,as ,f// ,as/.~ ,as | ,e// ,g/.~ ,g ,e// ,g/.~ ,g | ,e// ,f/.~ ,f ,e// ,f/.~ ,f | ,d// ,f/.~ ,f ,d// ,f/.~ ,f | ,,g// ,d/.~ ,d ,,g// ,d/.~ ,d | ,c// ,e/.~ ,e ,c// ,e/.~ ,e | ,c// ,g/.~ ,g ,c// ,g/.~ ,g | ,,f// ,f/.~ ,f ,,f// ,f/.~ ,f | ,,fis// ,c/.~ ,c ,,fis// ,c/.~ ,c | ,,as// ,f/.~ ,f ,,as// ,f/.~ ,f | ,,g// ,f/.~ ,f ,,g// ,f/.~ ,f | ,,g// ,e/.~ ,e ,,g// ,e/.~ ,e | ,,g// ,d/.~ ,d ,,g// ,d/.~ ,d | ,,g// ,d/.~ ,d ,,g// ,d/.~ ,d | ,,g// ,es/.~ ,es ,,g// ,es/.~ ,es | ,,g// ,e/.~ ,e ,,g// ,e/.~ ,e | ,,g// ,d/.~ ,d ,,g// ,d/.~ ,d | ,,g// ,d/.~ ,d ,,g// ,d/.~ ,d | ,,c// ,c/.~ ,c ,,c// ,c/.~ ,c | ,,c// ,c/.~ ,c~ ,c2 | ,,c// ,,h/.~ ,,h~ ,,h2 | ,,c+,c4",
      dazu: ["Jeder Takt ist ein Akkord, in fünf Töne zerlegt: zwei mit der linken Hand (beide bleiben liegen), drei mit der rechten, und das zweimal. Der Schlussakkord ist vereinfacht."] },
    // ---------- Rock und Blues: alte Lieder, die als Rockstuecke bekannt wurden, und eigene Riffs. Die Rock-Aufnahmen selbst sind geschuetzt. ----------
    { id: "house", titel: "House of the Rising Sun", von: "Volkslied aus den USA", art: "rock", stufe: 3, takt: "3/4", tonart: "Am", tempo: 108,
      noten: "e' | [Am] a2 h/ a/ | [C] c'2 d'/ dis'/ | [D] e'2 c'/ h/ | [F] a2 e' | [Am] a'2 e' | [C] g'2 e'/ d'/ | [E] e'3~ | e'2 gis'/ a'/ | " +
             "[Am] a'2 a | [C] c'/ c'1.5 e' | [D] e'/ e'/ e' c'/ h/ | [F] a2 d' | [Am] e'2 e' | [E] e'2 c'/ h/ | [Am] a3~ | a2",
      text: ["There [Am]is a [C]house in [D]New Or[F]leans, they [Am]call the [C]Rising [E]Sun,", "and it’s [Am]been the [C]ruin of [D]many a poor [F]boy, and [Am]God, I [E]know I’m [Am]one."],
      links: "r | ,,a/ ,e/ ,a/ c/ ,a/ ,e/ | ,c/ ,g/ c/ e/ c/ ,g/ | ,d/ ,a/ d/ fis/ d/ ,a/ | ,,f/ ,c/ ,f/ ,a/ ,f/ ,c/ | ,,a/ ,e/ ,a/ c/ ,a/ ,e/ | ,c/ ,g/ c/ e/ c/ ,g/ | ,,e/ ,,h/ ,e/ ,gis/ ,e/ ,,h/ | ,,e/ ,,h/ ,e/ ,gis/ ,e/ ,,h/ | ,,a/ ,e/ ,a/ c/ ,a/ ,e/ | ,c/ ,g/ c/ e/ c/ ,g/ | ,d/ ,a/ d/ fis/ d/ ,a/ | ,,f/ ,c/ ,f/ ,a/ ,f/ ,c/ | ,,a/ ,e/ ,a/ c/ ,a/ ,e/ | ,,e/ ,,h/ ,e/ ,gis/ ,e/ ,,h/ | ,,a/ ,e/ ,a/ c/ ,a/ ,e/ | ,,a+,e2",
      dazu: ["Altes Volkslied; weltbekannt wurde es 1964 als Rockstück der Animals. Deren Aufnahme ist geschützt, das Lied selbst nicht. Zum Begleiten passt das Zupfmuster aus dem nächsten Stück.",
             "Am Klavier mit beiden Händen: Die ausgeschriebene linke Hand zerlegt jeden Akkord in Achteln (Grundton, Quinte, Oktave, Terz darüber und zurück). Mit Pedal; nach dem Basston darf die Hand nach oben rutschen."] },
    { id: "house_zupf", titel: "House of the Rising Sun (Zupfmuster)", von: "Begleitung zum Volkslied, Übungsstück", art: "rock", stufe: 3, takt: "6/8", tonart: "Am", tempo: 100,
      noten: "[Am] ,a/ a/ c'/ e'/ c'/ a/ | [C] c/ g/ c'/ e'/ c'/ g/ | [D] d/ a/ d'/ fis'/ d'/ a/ | [F] f/ a/ c'/ f'/ c'/ a/ | [Am] ,a/ a/ c'/ e'/ c'/ a/ | [C] c/ g/ c'/ e'/ c'/ g/ | [E] ,e/ gis/ h/ e'/ h/ gis/ | [E] ,e/ gis/ h/ e'/ h/ gis/ | [Am] ,a/ a/ c'/ e'/ c'/ a/ | [C] c/ g/ c'/ e'/ c'/ g/ | [D] d/ a/ d'/ fis'/ d'/ a/ | [F] f/ a/ c'/ f'/ c'/ a/ | [Am] ,a/ a/ c'/ e'/ c'/ a/ | [E] ,e/ gis/ h/ e'/ h/ gis/ | [Am] ,a/ a/ c'/ e'/ c'/ a/ | [E] ,e/ gis/ h/ e'/ h/ gis/ | [Am] ,a3",
      dazu: ["Den Akkord greifen und liegen lassen, dann zupfen: Basston mit dem Daumen, danach G-, H-, e-, H- und G-Saite. Sechs Achtel je Takt, gezählt 1-2-3-4-5-6. Die Tabulatur zeigt in jedem Takt genau die Töne des Griffs (F als kleiner Griff)."] },
    { id: "whiskey", titel: "Whiskey in the Jar", von: "Volkslied aus Irland", art: "rock", stufe: 3, takt: "4/4", tonart: "G", tempo: 100,
      noten: "h/ | [G] d'/. d'// d'/ e'/ d'/ h d'/ | [Em] e'/. e'// e'/ fis'/ e'/ h e'/ | [C] e'/. e'// e'/ fis'/ g' fis'/ e'/ | [G] d'/ d'/ g'/ fis'/ [Em] e'/ h h/ | " +
             "[G] d'/. d'// d'/ e'/ d'/ h d'/ | [Em] e'/. e'// e'/ fis'/ e'/ h e'/ | [C] e'/. e'// e'/ fis'/ g' fis'/ e'/ | [G] d'/ d'/ g'/ fis'/ e'/ d'/ h/ g/ | " +
             "[D7] a a/ a/ a/ d/ e/ fis/ | [G] g/ h/ h/ a/ h// c'// d'1.5 | [C] r/ e'/ e'/ d'/ e'// fis'// g' e'/ | [G] d'/ h/ [D7] a/ h/ [G] g1.5",
      text: ["As [G]I was going over the [Em]far-famed Kerry mountains,", "I [C]met with Captain Farrell and his [G]money he was [Em]counting.",
             "I [G]first produced my pistol and I [Em]then produced my rapier,", "saying: [C]Stand and deliver, for you [G]are a bold deceiver!",
             "Musha [D7]ring dum-a doo dum-a [G]da, whack for my daddy-o,", "[C]whack for my daddy-o, there’s [G]whiskey [D7]in the [G]jar."],
      dazu: ["Irisches Volkslied; als Rockstück bekannt durch Thin Lizzy (1972) und Metallica (1998)."] },
    { id: "riff_e", titel: "Rock-Riff in E (tiefe Saiten)", von: "Übungsstück", art: "rock", stufe: 2, takt: "4/4", tonart: "Em", tempo: 104,
      noten: "[E5] ,e/ ,e/ ,g/ ,e/ ,a/ ,e/ ,g/ ,a/ | ,e/ ,e/ ,g/ ,e/ ,h/ ,a/ ,g | ,e/ ,e/ ,g/ ,e/ ,a/ ,e/ ,g/ ,a/ | ,e/ ,e/ ,g/ ,e/ d/ ,h/ ,a/ ,g/ | " +
             "[A5] ,a/ ,a/ c/ ,a/ d/ ,a/ c/ d/ | ,a/ ,a/ c/ ,a/ e/ d/ c | [E5] ,e/ ,e/ ,g/ ,e/ ,a/ ,e/ ,g/ ,a/ | ,h/ ,h/ ,a/ ,a/ ,g/ ,fis/ ,e",
      dazu: ["Eigenes Übungsstück auf den drei tiefen Saiten, fast nur leere Saiten und 2. und 3. Bund. Mit Verzerrung und leicht abgedämpft (Handballen an der Brücke) klingt es nach Rock. Erst langsam und gleichmäßig, dann schneller."] },
    // ---------- Rock, Blues und Boogie fuer das Klavier: eigene Stuecke im Stil (eigen: true) und ein Volkslied, das als Spielmusik bekannt wurde ----------
    { id: "boogie_c", titel: "Boogie-Woogie in C", von: "eigenes Stück im Zwölf-Takt-Schema", art: "rock", stufe: 3, takt: "4/4", tonart: "C", tempo: 112, nur: "klavier", eigen: true,
      noten: "[C] r/ es/ e/ g/ a/ g/ e | r/ es/ e/ g/ c'2 | r/ es/ e/ g/ a/ g/ e | r/ es/ e/ g/ b2 | " +
             "[F] r/ as/ a/ c'/ d'/ c'/ a | r/ as/ a/ c'/ es'2 | [C] r/ es/ e/ g/ a/ g/ e | r/ es/ e/ g/ c'2 | " +
             "[G7] r/ b/ h/ d'/ e'/ d'/ h | [F] r/ as/ a/ c'/ d'/ c'/ a | [C] c'/ a/ g/ e/ es/ d/ c | [G7] d/ g/ h/ d'/ f'2 | " +
             "[C] r e+g+c' r/ e+g+c'/ r | r e+g+c' r e+g+b | r e+g+c' r/ e+g+c'/ r | r e+g+c' r e+g+b | " +
             "[F] r f+a+c' r/ f+a+c'/ r | r f+a+c' r f+a+es' | [C] r e+g+c' r/ e+g+c'/ r | r e+g+c' r e+g+b | " +
             "[G7] r f+h+d' r/ f+h+d'/ r | [F] r f+a+c' r/ f+a+es'/ r | [C] g/ a/ g/ e/ es/ d/ c | r/ g/ a/ h/ e+g+c'2",
      links: ",c/ ,e/ ,g/ ,a/ ,b/ ,a/ ,g/ ,e/ | ,c/ ,e/ ,g/ ,a/ ,b/ ,a/ ,g/ ,e/ | ,c/ ,e/ ,g/ ,a/ ,b/ ,a/ ,g/ ,e/ | ,c/ ,e/ ,g/ ,a/ ,b/ ,a/ ,g/ ,e/ | ,,f/ ,,a/ ,c/ ,d/ ,es/ ,d/ ,c/ ,,a/ | ,,f/ ,,a/ ,c/ ,d/ ,es/ ,d/ ,c/ ,,a/ | ,c/ ,e/ ,g/ ,a/ ,b/ ,a/ ,g/ ,e/ | ,c/ ,e/ ,g/ ,a/ ,b/ ,a/ ,g/ ,e/ | ,,g/ ,,h/ ,d/ ,e/ ,f/ ,e/ ,d/ ,,h/ | ,,f/ ,,a/ ,c/ ,d/ ,es/ ,d/ ,c/ ,,a/ | ,c/ ,e/ ,g/ ,a/ ,b/ ,a/ ,g/ ,e/ | ,,g/ ,,h/ ,d/ ,e/ ,f/ ,e/ ,d/ ,,h/ | ,c/ ,e/ ,g/ ,a/ ,b/ ,a/ ,g/ ,e/ | ,c/ ,e/ ,g/ ,a/ ,b/ ,a/ ,g/ ,e/ | ,c/ ,e/ ,g/ ,a/ ,b/ ,a/ ,g/ ,e/ | ,c/ ,e/ ,g/ ,a/ ,b/ ,a/ ,g/ ,e/ | ,,f/ ,,a/ ,c/ ,d/ ,es/ ,d/ ,c/ ,,a/ | ,,f/ ,,a/ ,c/ ,d/ ,es/ ,d/ ,c/ ,,a/ | ,c/ ,e/ ,g/ ,a/ ,b/ ,a/ ,g/ ,e/ | ,c/ ,e/ ,g/ ,a/ ,b/ ,a/ ,g/ ,e/ | ,,g/ ,,h/ ,d/ ,e/ ,f/ ,e/ ,d/ ,,h/ | ,,f/ ,,a/ ,c/ ,d/ ,es/ ,d/ ,c/ ,,a/ | ,c/ ,e/ ,g/ ,a/ ,b/ ,a/ ,g/ ,e/ | ,c/ ,e/ ,g/ ,a/ ,c+c2",
      dazu: ["Zwei Durchgänge durch den Zwölftakter. Die linke Hand spielt durchgehend die Boogie-Figur: Grundton, Terz, Quinte, Sexte, kleine Septime und wieder zurück, auf C, F und G immer in derselben Handform. Erst die linke Hand allein, bis sie von selbst läuft.",
             "Rechts im ersten Durchgang ein kurzes Motiv mit der „Blue Note“ (Es rutscht ins E), im zweiten kurze Akkorde zwischen den Zählzeiten. Die Achtel schaukelnd spielen (lang – kurz)."] },
    { id: "rocknroll_g", titel: "Rock ’n’ Roll in G", von: "eigenes Stück im Zwölf-Takt-Schema", art: "rock", stufe: 3, takt: "4/4", tonart: "G", tempo: 120, nur: "klavier", eigen: true,
      noten: "[G] g g/ b/ h d' | e' d'/ h/ g2 | g g/ b/ h d' | f' d'/ h/ g2 | " +
             "[C] c' c'/ es'/ e' g' | a' g'/ e'/ c'2 | [G] g g/ b/ h d' | e' d'/ h/ g2 | " +
             "[D] d' d'/ f'/ fis' a' | [C] c' c'/ es'/ e' c' | [G] d'/ h/ g/ e/ d/ e/ g | [D7] r/ fis/ a/ c'/ d'2 | " +
             "[G] ,h+d+g ,h+d+g c+e+g ,h+d+g | ,h+d+g ,h+d+g c+e+g ,h+d+g | ,h+d+g ,h+d+g c+e+g ,h+d+g | ,h+d+g ,h+d+g ,h+d+f2 | " +
             "[C] c+e+g c+e+g c+f+a c+e+g | c+e+g c+e+g c+f+a c+e+g | [G] ,h+d+g ,h+d+g c+e+g ,h+d+g | ,h+d+g ,h+d+g c+e+g ,h+d+g | " +
             "[D] d+fis+a d+fis+a d+g+h d+fis+a | [C] c+e+g c+e+g c+f+a c+e+g | [G] g'/ f'/ d'/ h/ g/ f/ d/ ,h/ | ,h+d+g r g+h+d'+g'2",
      links: ",,g+,d/ ,,g+,d/ ,,g+,e/ ,,g+,d/ ,,g+,d/ ,,g+,d/ ,,g+,e/ ,,g+,d/ | ,,g+,d/ ,,g+,d/ ,,g+,e/ ,,g+,d/ ,,g+,d/ ,,g+,d/ ,,g+,e/ ,,g+,d/ | ,,g+,d/ ,,g+,d/ ,,g+,e/ ,,g+,d/ ,,g+,d/ ,,g+,d/ ,,g+,e/ ,,g+,d/ | ,,g+,d/ ,,g+,d/ ,,g+,e/ ,,g+,d/ ,,g+,d/ ,,g+,d/ ,,g+,e/ ,,g+,d/ | ,c+,g/ ,c+,g/ ,c+,a/ ,c+,g/ ,c+,g/ ,c+,g/ ,c+,a/ ,c+,g/ | ,c+,g/ ,c+,g/ ,c+,a/ ,c+,g/ ,c+,g/ ,c+,g/ ,c+,a/ ,c+,g/ | ,,g+,d/ ,,g+,d/ ,,g+,e/ ,,g+,d/ ,,g+,d/ ,,g+,d/ ,,g+,e/ ,,g+,d/ | ,,g+,d/ ,,g+,d/ ,,g+,e/ ,,g+,d/ ,,g+,d/ ,,g+,d/ ,,g+,e/ ,,g+,d/ | ,d+,a/ ,d+,a/ ,d+,h/ ,d+,a/ ,d+,a/ ,d+,a/ ,d+,h/ ,d+,a/ | ,c+,g/ ,c+,g/ ,c+,a/ ,c+,g/ ,c+,g/ ,c+,g/ ,c+,a/ ,c+,g/ | ,,g+,d/ ,,g+,d/ ,,g+,e/ ,,g+,d/ ,,g+,d/ ,,g+,d/ ,,g+,e/ ,,g+,d/ | ,d+,a/ ,d+,a/ ,d+,h/ ,d+,a/ ,d+,a/ ,d+,a/ ,d+,h/ ,d+,a/ | ,,g+,d/ ,,g+,d/ ,,g+,e/ ,,g+,d/ ,,g+,d/ ,,g+,d/ ,,g+,e/ ,,g+,d/ | ,,g+,d/ ,,g+,d/ ,,g+,e/ ,,g+,d/ ,,g+,d/ ,,g+,d/ ,,g+,e/ ,,g+,d/ | ,,g+,d/ ,,g+,d/ ,,g+,e/ ,,g+,d/ ,,g+,d/ ,,g+,d/ ,,g+,e/ ,,g+,d/ | ,,g+,d/ ,,g+,d/ ,,g+,e/ ,,g+,d/ ,,g+,d/ ,,g+,d/ ,,g+,e/ ,,g+,d/ | ,c+,g/ ,c+,g/ ,c+,a/ ,c+,g/ ,c+,g/ ,c+,g/ ,c+,a/ ,c+,g/ | ,c+,g/ ,c+,g/ ,c+,a/ ,c+,g/ ,c+,g/ ,c+,g/ ,c+,a/ ,c+,g/ | ,,g+,d/ ,,g+,d/ ,,g+,e/ ,,g+,d/ ,,g+,d/ ,,g+,d/ ,,g+,e/ ,,g+,d/ | ,,g+,d/ ,,g+,d/ ,,g+,e/ ,,g+,d/ ,,g+,d/ ,,g+,d/ ,,g+,e/ ,,g+,d/ | ,d+,a/ ,d+,a/ ,d+,h/ ,d+,a/ ,d+,a/ ,d+,a/ ,d+,h/ ,d+,a/ | ,c+,g/ ,c+,g/ ,c+,a/ ,c+,g/ ,c+,g/ ,c+,g/ ,c+,a/ ,c+,g/ | ,,g+,d/ ,,g+,d/ ,,g+,e/ ,,g+,d/ ,,g+,d/ ,,g+,d/ ,,g+,e/ ,,g+,d/ | ,,g+,d r ,,g+,g2",
      dazu: ["Die linke Hand spielt die Begleitfigur des frühen Rock ’n’ Roll: Grundton und Quinte in Achteln, auf der Zwei und der Vier rutscht der Daumen kurz zur Sexte. Der kleine Finger bleibt liegen.",
             "Rechts im ersten Durchgang die Melodie (das B vor dem H ist die „Blue Note“), im zweiten gehämmerte Akkorde auf jedem Schlag. Gerade und kräftig spielen, nicht schaukelnd."] },
    { id: "ballade_am", titel: "Rockballade in a-Moll", von: "eigenes Stück", art: "rock", stufe: 3, takt: "4/4", tonart: "Am", tempo: 76, nur: "klavier", eigen: true,
      noten: "[Am] e2 a/ h/ c' | [F] c'1.5 h/ a2 | [C] g2 c'/ d'/ e' | [G] d'1.5 c'/ h2 | [Am] e2 a/ h/ c' | [F] c'1.5 d'/ c'/ h/ a | [C] g2 e'/ d'/ c' | [G] d'2 h2 | " +
             "[F] f'1.5 e'/ f'2 | [G] g'1.5 f'/ g'2 | [Am] a'2 g'/ e'/ c' | e'4 | [F] f'1.5 e'/ f'2 | [G] g'1.5 f'/ d'2 | [C] e'2 d'/ c'/ g | [E] gis2 h2 | " +
             "[Am] e2 a/ h/ c' | [F] c'1.5 h/ a2 | [C] g2 c'/ d'/ e' | [G] d'1.5 c'/ h2 | [Am] e2 a/ h/ c' | [F] c'1.5 d'/ c'/ h/ a | [G] h1.5 c'/ d' h | [Am] a4",
      links: ",,a/ ,e/ ,a/ ,e/ ,,a/ ,e/ ,a/ ,e/ | ,,f/ ,c/ ,f/ ,c/ ,,f/ ,c/ ,f/ ,c/ | ,c/ ,g/ c/ ,g/ ,c/ ,g/ c/ ,g/ | ,,g/ ,d/ ,g/ ,d/ ,,g/ ,d/ ,g/ ,d/ | ,,a/ ,e/ ,a/ ,e/ ,,a/ ,e/ ,a/ ,e/ | ,,f/ ,c/ ,f/ ,c/ ,,f/ ,c/ ,f/ ,c/ | ,c/ ,g/ c/ ,g/ ,c/ ,g/ c/ ,g/ | ,,g/ ,d/ ,g/ ,d/ ,,g/ ,d/ ,g/ ,d/ | ,,f/ ,c/ ,f/ ,c/ ,,f/ ,c/ ,f/ ,c/ | ,,g/ ,d/ ,g/ ,d/ ,,g/ ,d/ ,g/ ,d/ | ,,a/ ,e/ ,a/ ,e/ ,,a/ ,e/ ,a/ ,e/ | ,,a/ ,e/ ,a/ ,e/ ,,a/ ,e/ ,a/ ,e/ | ,,f/ ,c/ ,f/ ,c/ ,,f/ ,c/ ,f/ ,c/ | ,,g/ ,d/ ,g/ ,d/ ,,g/ ,d/ ,g/ ,d/ | ,c/ ,g/ c/ ,g/ ,c/ ,g/ c/ ,g/ | ,,e/ ,,h/ ,e/ ,,h/ ,,e/ ,,h/ ,e/ ,,h/ | ,,a/ ,e/ ,a/ ,e/ ,,a/ ,e/ ,a/ ,e/ | ,,f/ ,c/ ,f/ ,c/ ,,f/ ,c/ ,f/ ,c/ | ,c/ ,g/ c/ ,g/ ,c/ ,g/ c/ ,g/ | ,,g/ ,d/ ,g/ ,d/ ,,g/ ,d/ ,g/ ,d/ | ,,a/ ,e/ ,a/ ,e/ ,,a/ ,e/ ,a/ ,e/ | ,,f/ ,c/ ,f/ ,c/ ,,f/ ,c/ ,f/ ,c/ | ,,g/ ,d/ ,g/ ,d/ ,,g/ ,d/ ,g/ ,d/ | ,,a/ ,e/ ,a/ c/ e2",
      dazu: ["Strophe (Takt 1 bis 8), Refrain (Takt 9 bis 16) und noch einmal die Strophe. Die linke Hand zerlegt jeden Akkord in Grundton, Quinte und Oktave; mit dem rechten Pedal (in jedem Takt neu treten) klingt das voll.",
             "Die Akkordfolge a-Moll – F – C – G trägt sehr viele Rock- und Popballaden. Akkordfolgen sind frei, die Melodie hier ist eine eigene."] },
    { id: "riff_em", titel: "Hardrock-Riff in e-Moll", von: "eigenes Stück", art: "rock", stufe: 4, takt: "4/4", tonart: "Em", tempo: 104, nur: "klavier", eigen: true,
      noten: "[Em] e+h r/ e+h/ g+d' a+e' | r/ e+h/ r/ e+h/ d+a e+h | e+h r/ e+h/ g+d' a+e' | r/ e+h/ r/ e+h/ h+fis'/ a+e'/ g+d' | e+h r/ e+h/ g+d' a+e' | r/ e+h/ r/ e+h/ d+a e+h | e+h r/ e+h/ g+d' a+e' | r/ e+h/ r/ e+h/ h+fis'/ a+e'/ g+d' | " +
             "[Em] h2 e'/ fis'/ g' | [C] g'1.5 fis'/ e'2 | [G] d'2 g'/ fis'/ d' | [D] fis'1.5 e'/ d'2 | [Em] h2 e'/ fis'/ g' | [C] a'1.5 g'/ e'2 | [D] fis'2 e'/ d'/ a | [H7] h2 dis' fis' | " +
             "[Em] e+h r/ e+h/ g+d' a+e' | r/ e+h/ r/ e+h/ d+a e+h | e+h r/ e+h/ g+d' a+e' | r/ e+h/ r/ e+h/ h+fis'/ a+e'/ g+d' | e+h+e'4",
      links: ",,e/ ,e/ ,,e/ ,e/ ,,e/ ,e/ ,,e/ ,e/ | ,,e/ ,e/ ,,e/ ,e/ ,,e/ ,e/ ,,e/ ,e/ | ,,e/ ,e/ ,,e/ ,e/ ,,e/ ,e/ ,,e/ ,e/ | ,,e/ ,e/ ,,e/ ,e/ ,,e/ ,e/ ,,e/ ,e/ | ,,e/ ,e/ ,,e/ ,e/ ,,e/ ,e/ ,,e/ ,e/ | ,,e/ ,e/ ,,e/ ,e/ ,,e/ ,e/ ,,e/ ,e/ | ,,e/ ,e/ ,,e/ ,e/ ,,e/ ,e/ ,,e/ ,e/ | ,,e/ ,e/ ,,e/ ,e/ ,,e/ ,e/ ,,e/ ,e/ | ,,e/ ,e/ ,,e/ ,e/ ,,e/ ,e/ ,,e/ ,e/ | ,,c/ ,c/ ,,c/ ,c/ ,,c/ ,c/ ,,c/ ,c/ | ,,g/ ,g/ ,,g/ ,g/ ,,g/ ,g/ ,,g/ ,g/ | ,,d/ ,d/ ,,d/ ,d/ ,,d/ ,d/ ,,d/ ,d/ | ,,e/ ,e/ ,,e/ ,e/ ,,e/ ,e/ ,,e/ ,e/ | ,,c/ ,c/ ,,c/ ,c/ ,,c/ ,c/ ,,c/ ,c/ | ,,d/ ,d/ ,,d/ ,d/ ,,d/ ,d/ ,,d/ ,d/ | ,,h/ ,h/ ,,h/ ,h/ ,,h/ ,h/ ,,h/ ,h/ | ,,e/ ,e/ ,,e/ ,e/ ,,e/ ,e/ ,,e/ ,e/ | ,,e/ ,e/ ,,e/ ,e/ ,,e/ ,e/ ,,e/ ,e/ | ,,e/ ,e/ ,,e/ ,e/ ,,e/ ,e/ ,,e/ ,e/ | ,,e/ ,e/ ,,e/ ,e/ ,,e/ ,e/ ,,e/ ,e/ | ,,e+,e4",
      dazu: ["Die linke Hand hämmert durchgehend Achtel in Oktaven (kleiner Finger unten, Daumen oben) und hält damit das Tempo wie Bass und Schlagzeug. Rechts liegen leere Quinten, am Klavier das, was auf der Gitarre der Powerchord ist: E, G, A und D, gegen den Schlag gesetzt.",
             "Aufbau: das Riff zweimal, ein Mittelteil mit Melodie (ab Takt 9), dann wieder das Riff. Erst langsam und mit Metronom; die Pausen der rechten Hand sind so wichtig wie die Töne."] },
    { id: "korobeiniki", titel: "Korobeiniki (Tetris-Melodie)", von: "Volkslied aus Russland, 19. Jh.", art: "welt", stufe: 3, takt: "4/4", tonart: "Am", tempo: 120,
      noten: "[E] e' h/ c'/ d' c'/ h/ | [Am] a a/ c'/ e' d'/ c'/ | [E] h1.5 c'/ d' e' | [Am] c' a a2 | [Dm] r/ d' f'/ a' g'/ f'/ | [C] e'1.5 c'/ e' d'/ c'/ | [E] h h/ c'/ d' e' | [Am] c' a a2 | " +
             "[Am] e'2 c'2 | [E] d'2 h2 | [Am] c'2 a2 | [E] gis2 h2 | [Am] e'2 c'2 | [E] d'2 h2 | [Am] c' e' a'2 | [E] gis'4 | " +
             "[E] e' h/ c'/ d' c'/ h/ | [Am] a a/ c'/ e' d'/ c'/ | [E] h1.5 c'/ d' e' | [Am] c' a a2 | [Dm] r/ d' f'/ a' g'/ f'/ | [C] e'1.5 c'/ e' d'/ c'/ | [E] h h/ c'/ d' e' | [Am] c' a a r",
      links: ",,e/ ,e/ ,,e/ ,e/ ,,e/ ,e/ ,,e/ ,e/ | ,,a/ ,a/ ,,a/ ,a/ ,,a/ ,a/ ,,a/ ,a/ | ,,e/ ,e/ ,,e/ ,e/ ,,e/ ,e/ ,,e/ ,e/ | ,,a/ ,a/ ,,a/ ,a/ ,,a/ ,a/ ,,a/ ,a/ | ,,d/ ,d/ ,,d/ ,d/ ,,d/ ,d/ ,,d/ ,d/ | ,,c/ ,c/ ,,c/ ,c/ ,,c/ ,c/ ,,c/ ,c/ | ,,e/ ,e/ ,,e/ ,e/ ,,e/ ,e/ ,,e/ ,e/ | ,,a/ ,a/ ,,a/ ,a/ ,,a/ ,a/ ,,a/ ,a/ | ,,a/ ,a/ ,,a/ ,a/ ,,a/ ,a/ ,,a/ ,a/ | ,,e/ ,e/ ,,e/ ,e/ ,,e/ ,e/ ,,e/ ,e/ | ,,a/ ,a/ ,,a/ ,a/ ,,a/ ,a/ ,,a/ ,a/ | ,,e/ ,e/ ,,e/ ,e/ ,,e/ ,e/ ,,e/ ,e/ | ,,a/ ,a/ ,,a/ ,a/ ,,a/ ,a/ ,,a/ ,a/ | ,,e/ ,e/ ,,e/ ,e/ ,,e/ ,e/ ,,e/ ,e/ | ,,a/ ,a/ ,,a/ ,a/ ,,a/ ,a/ ,,a/ ,a/ | ,,e/ ,e/ ,,e/ ,e/ ,,e/ ,e/ ,,e/ ,e/ | ,,e/ ,e/ ,,e/ ,e/ ,,e/ ,e/ ,,e/ ,e/ | ,,a/ ,a/ ,,a/ ,a/ ,,a/ ,a/ ,,a/ ,a/ | ,,e/ ,e/ ,,e/ ,e/ ,,e/ ,e/ ,,e/ ,e/ | ,,a/ ,a/ ,,a/ ,a/ ,,a/ ,a/ ,,a/ ,a/ | ,,d/ ,d/ ,,d/ ,d/ ,,d/ ,d/ ,,d/ ,d/ | ,,c/ ,c/ ,,c/ ,c/ ,,c/ ,c/ ,,c/ ,c/ | ,,e/ ,e/ ,,e/ ,e/ ,,e/ ,e/ ,,e/ ,e/ | ,,a/ ,a/ ,,a/ ,a/ ,,a r",
      dazu: ["Ein russisches Volkslied aus dem 19. Jahrhundert; weltbekannt wurde die Melodie 1989 als Musik des Spiels Tetris. Geschützt ist die Bearbeitung aus dem Spiel, die Melodie selbst ist frei.",
             "Die ausgeschriebene linke Hand springt in Achteln zwischen zwei Oktaven, wie der Bass im Spiel. Erst langsam; das Lied wird traditionell von Durchgang zu Durchgang schneller."] },
    // ---------- Rock fuers Klavier, Runde Dezember 2026: eigene Stuecke im Stil (eigen: true) und gemeinfreie Lieder mit eigenem Rocksatz;
    //            fast alle mit ausgeschriebener linker Hand, die leichteren zusaetzlich mit leichtem Satz (LEICHT am Dateiende) ----------
    { id: "rock_einstieg", titel: "Erster Rock in a-Moll", von: "eigenes Stück", art: "rock", stufe: 2, takt: "4/4", tonart: "Am", tempo: 112, eigen: true,
      noten: "[Am] a/ c'/ e'/ c'/ d' c' | [F] a/ c'/ f'/ c'/ a2 | [C] g/ c'/ e'/ c'/ d' c' | [G] h2 r/ g/ a/ h/ | " +
             "[Am] a/ c'/ e'/ c'/ d' c' | [F] a/ c'/ f'/ c'/ a2 | [G] d'/ e'/ g'/ e'/ d' h | [Am] a2 r2 | " +
             "[F] a'2 g'/ f'/ c' | [G] d'1.5 e'/ g'2 | [Am] e'1.5 d'/ c' a | a2 r/ e'/ g'/ a'/ | " +
             "[F] a'2 g'/ f'/ c' | [G] d'1.5 e'/ g'/ f'/ e'/ d'/ | [Am] c'/ d'/ e'/ c'/ [G] h/ c'/ d'/ h/ | [Am] a4 | " +
             "[Am] a/ c'/ e'/ c'/ d' c' | [F] a/ c'/ f'/ c'/ a2 | [C] g/ c'/ e'/ c'/ d' c' | [G] h2 r/ g/ a/ h/ | " +
             "[Am] a/ c'/ e'/ c'/ d' c' | [F] a/ c'/ f'/ c'/ a2 | [G] d'/ e'/ g'/ e'/ d' h | [Am] a+c'+e'4",
      links: ",,a/ ,,a/ ,,a/ ,,a/ ,,a/ ,,a/ ,,a/ ,,a/ | ,,f/ ,,f/ ,,f/ ,,f/ ,,f/ ,,f/ ,,f/ ,,f/ | ,c/ ,c/ ,c/ ,c/ ,c/ ,c/ ,c/ ,c/ | ,,g/ ,,g/ ,,g/ ,,g/ ,,g/ ,,g/ ,,g/ ,,g/ | " +
             ",,a/ ,,a/ ,,a/ ,,a/ ,,a/ ,,a/ ,,a/ ,,a/ | ,,f/ ,,f/ ,,f/ ,,f/ ,,f/ ,,f/ ,,f/ ,,f/ | ,,g/ ,,g/ ,,g/ ,,g/ ,,g/ ,,g/ ,,g/ ,,g/ | ,,a/ ,,a/ ,,a/ ,,a/ ,,a/ ,,a/ ,,a/ ,,a/ | " +
             ",,f/ ,,f/ ,,f/ ,,f/ ,,f/ ,,f/ ,,f/ ,,f/ | ,,g/ ,,g/ ,,g/ ,,g/ ,,g/ ,,g/ ,,g/ ,,g/ | ,,a/ ,,a/ ,,a/ ,,a/ ,,a/ ,,a/ ,,a/ ,,a/ | ,,a/ ,,a/ ,,a/ ,,a/ ,,a/ ,,a/ ,,a/ ,,a/ | " +
             ",,f/ ,,f/ ,,f/ ,,f/ ,,f/ ,,f/ ,,f/ ,,f/ | ,,g/ ,,g/ ,,g/ ,,g/ ,,g/ ,,g/ ,,g/ ,,g/ | ,,a/ ,,a/ ,,a/ ,,a/ ,,g/ ,,g/ ,,g/ ,,g/ | ,,a/ ,,a/ ,,a/ ,,a/ ,,a/ ,,a/ ,,a/ ,,a/ | " +
             ",,a/ ,,a/ ,,a/ ,,a/ ,,a/ ,,a/ ,,a/ ,,a/ | ,,f/ ,,f/ ,,f/ ,,f/ ,,f/ ,,f/ ,,f/ ,,f/ | ,c/ ,c/ ,c/ ,c/ ,c/ ,c/ ,c/ ,c/ | ,,g/ ,,g/ ,,g/ ,,g/ ,,g/ ,,g/ ,,g/ ,,g/ | " +
             ",,a/ ,,a/ ,,a/ ,,a/ ,,a/ ,,a/ ,,a/ ,,a/ | ,,f/ ,,f/ ,,f/ ,,f/ ,,f/ ,,f/ ,,f/ ,,f/ | ,,g/ ,,g/ ,,g/ ,,g/ ,,g/ ,,g/ ,,g/ ,,g/ | ,,a+,e4",
      dazu: ["Der Einstieg in Rock am Klavier: Die linke Hand spielt nur den Grundton, aber in gleichmäßigen Achteln („Pump“). Sie bleibt dabei an einer Stelle: kleiner Finger auf F, Daumen auf dem tiefen C, dazwischen G und A.",
             "Aufbau: Riff (Takt 1 bis 8), Refrain (Takt 9 bis 16), noch einmal das Riff. Erst die linke Hand allein, bis die Achtel von selbst laufen; zum Üben gibt es unter „Linke Hand“ den leichten Satz mit einem Ton je Takt.",
             "Die Akkordfolge a-Moll – F – C – G ist frei und steckt in vielen Rocksongs; Riff und Melodie sind eigene."] },
    { id: "punk_g", titel: "Punkrock in G", von: "eigenes Stück", art: "rock", stufe: 2, takt: "4/4", tonart: "G", tempo: 152, eigen: true,
      noten: "[G] d'/ d'/ d'/ d'/ h d' | [C] e'/ e'/ e'/ e'/ g' e' | [D] fis'/ fis'/ fis'/ e'/ d' a | [G] h2 r2 | " +
             "[G] d'/ d'/ d'/ d'/ h d' | [C] e'/ e'/ g'/ g'/ a' g' | [D] fis'/ fis'/ a'/ a'/ [C] g' e' | [G] d'2 r2 | " +
             "[Em] g'2 g'/ fis'/ e' | [C] e'2 e'/ d'/ c' | [G] d'2 g'/ a'/ h' | [D] a'2 fis'2 | " +
             "[Em] g'2 g'/ fis'/ e' | [C] e'2 g'/ a'/ g' | [D] fis'/ g'/ a'/ g'/ fis' d' | [G] g'2 r2 | " +
             "[G] d'/ d'/ d'/ d'/ h d' | [C] e'/ e'/ e'/ e'/ g' e' | [D] fis'/ fis'/ fis'/ e'/ d' a | [G] h2 r2 | " +
             "[G] d'/ d'/ d'/ d'/ h d' | [C] e'/ e'/ g'/ g'/ a' g' | [D] fis'/ fis'/ a'/ a'/ [C] g' e' | [G] d'2 r2 | " +
             "[Em] g'2 g'/ fis'/ e' | [C] e'2 e'/ d'/ c' | [G] d'2 g'/ a'/ h' | [D] a'2 fis'2 | " +
             "[Em] g'2 g'/ fis'/ e' | [C] e'2 g'/ a'/ g' | [D] fis'/ g'/ a'/ g'/ fis' d' | [G] h+d'+g'2 r2",
      links: ",,g/ ,,g/ ,,g/ ,,g/ ,,g/ ,,g/ ,,g/ ,,g/ | ,c/ ,c/ ,c/ ,c/ ,c/ ,c/ ,c/ ,c/ | ,d/ ,d/ ,d/ ,d/ ,d/ ,d/ ,d/ ,d/ | ,,g/ ,,g/ ,,g/ ,,g/ ,,g/ ,,g/ ,,g/ ,,g/ | " +
             ",,g/ ,,g/ ,,g/ ,,g/ ,,g/ ,,g/ ,,g/ ,,g/ | ,c/ ,c/ ,c/ ,c/ ,c/ ,c/ ,c/ ,c/ | ,d/ ,d/ ,d/ ,d/ ,c/ ,c/ ,c/ ,c/ | ,,g/ ,,g/ ,,g/ ,,g/ ,,g/ ,,g/ ,,g/ ,,g/ | " +
             ",,e+,,h ,,e+,,h ,,e+,,h ,,e+,,h | ,c+,g ,c+,g ,c+,g ,c+,g | ,,g+,d ,,g+,d ,,g+,d ,,g+,d | ,d+,a ,d+,a ,d+,a ,d+,a | " +
             ",,e+,,h ,,e+,,h ,,e+,,h ,,e+,,h | ,c+,g ,c+,g ,c+,g ,c+,g | ,d+,a ,d+,a ,d+,a ,d+,a | ,,g+,d ,,g+,d ,,g+,d ,,g+,d | " +
             ",,g/ ,,g/ ,,g/ ,,g/ ,,g/ ,,g/ ,,g/ ,,g/ | ,c/ ,c/ ,c/ ,c/ ,c/ ,c/ ,c/ ,c/ | ,d/ ,d/ ,d/ ,d/ ,d/ ,d/ ,d/ ,d/ | ,,g/ ,,g/ ,,g/ ,,g/ ,,g/ ,,g/ ,,g/ ,,g/ | " +
             ",,g/ ,,g/ ,,g/ ,,g/ ,,g/ ,,g/ ,,g/ ,,g/ | ,c/ ,c/ ,c/ ,c/ ,c/ ,c/ ,c/ ,c/ | ,d/ ,d/ ,d/ ,d/ ,c/ ,c/ ,c/ ,c/ | ,,g/ ,,g/ ,,g/ ,,g/ ,,g/ ,,g/ ,,g/ ,,g/ | " +
             ",,e+,,h ,,e+,,h ,,e+,,h ,,e+,,h | ,c+,g ,c+,g ,c+,g ,c+,g | ,,g+,d ,,g+,d ,,g+,d ,,g+,d | ,d+,a ,d+,a ,d+,a ,d+,a | " +
             ",,e+,,h ,,e+,,h ,,e+,,h ,,e+,,h | ,c+,g ,c+,g ,c+,g ,c+,g | ,d+,a ,d+,a ,d+,a ,d+,a | ,,g+,d2 r2",
      dazu: ["Schnell, laut, drei Akkorde: In der Strophe hämmert die linke Hand den Grundton in Achteln, im Refrain greift sie Quinten (Grundton und Quinte zugleich, kleiner Finger und Daumen) auf jedem Schlag – am Klavier der Powerchord.",
             "Aufbau: Strophe, Refrain, Strophe, Refrain. Erst langsam (etwa halbes Tempo), dann schneller. Akkordfolgen sind frei, die Melodie ist eine eigene."] },
    { id: "garage_d", titel: "Garagenrock in D", von: "eigenes Stück", art: "rock", stufe: 3, takt: "4/4", tonart: "D", tempo: 132, nur: "klavier", eigen: true,
      noten: "[D] a+d'+fis'1.5 a+d'+fis'/ r/ a+d'+fis'/ a+d'+fis' | [C] g+c'+e'1.5 g+c'+e'/ r/ g+c'+e'/ g+c'+e' | [G] g+h+d'1.5 g+h+d'/ r/ g+h+d'/ g+h+d' | [D] a+d'+fis'1.5 a+d'+fis'/ r/ [C] g+c'+e'/ [D] a+d'+fis' | " +
             "[D] a+d'+fis'1.5 a+d'+fis'/ r/ a+d'+fis'/ a+d'+fis' | [C] g+c'+e'1.5 g+c'+e'/ r/ g+c'+e'/ g+c'+e' | [G] g+h+d'1.5 g+h+d'/ r/ g+h+d'/ g+h+d' | [D] a+d'+fis'1.5 a+d'+fis'/ r/ [C] g+c'+e'/ [D] a+d'+fis' | " +
             "[D] d'/ d'/ fis'/ a'/ a' fis' | [C] g'/ g'/ e'/ c'/ e'2 | [G] d'/ d'/ h/ g/ h d' | [D] a2 r/ a/ h/ c'/ | " +
             "[D] d'/ d'/ fis'/ a'/ h' a' | [C] c''/ h'/ a'/ g'/ e'2 | [G] d'/ e'/ g'/ a'/ h'/ a'/ g'/ e'/ | [A] e'/ cis'/ a/ cis'/ e'2 | " +
             "[G] h'2 a'/ g'/ a' | [A] a'1.5 g'/ e'2 | [G] h'1.5 a'/ g' h' | [A] a'2 r/ e'/ fis'/ g'/ | " +
             "[D] a+d'+fis'1.5 a+d'+fis'/ r/ a+d'+fis'/ a+d'+fis' | [C] g+c'+e'1.5 g+c'+e'/ r/ g+c'+e'/ g+c'+e' | [G] g+h+d'1.5 g+h+d'/ r/ g+h+d'/ g+h+d' | [D] a+d'+fis'/ r/ a+d'+fis'/ r/ a+d'+fis'2",
      links: ",,d/ ,d/ ,,d/ ,d/ ,,d/ ,d/ ,,d/ ,d/ | ,,c/ ,c/ ,,c/ ,c/ ,,c/ ,c/ ,,c/ ,c/ | ,,g/ ,g/ ,,g/ ,g/ ,,g/ ,g/ ,,g/ ,g/ | ,,d/ ,d/ ,,d/ ,d/ ,,d/ ,c/ ,,d/ ,d/ | " +
             ",,d/ ,d/ ,,d/ ,d/ ,,d/ ,d/ ,,d/ ,d/ | ,,c/ ,c/ ,,c/ ,c/ ,,c/ ,c/ ,,c/ ,c/ | ,,g/ ,g/ ,,g/ ,g/ ,,g/ ,g/ ,,g/ ,g/ | ,,d/ ,d/ ,,d/ ,d/ ,,d/ ,c/ ,,d/ ,d/ | " +
             ",,d/ ,d/ ,,d/ ,d/ ,,d/ ,d/ ,,d/ ,d/ | ,,c/ ,c/ ,,c/ ,c/ ,,c/ ,c/ ,,c/ ,c/ | ,,g/ ,g/ ,,g/ ,g/ ,,g/ ,g/ ,,g/ ,g/ | ,,d/ ,d/ ,,d/ ,d/ ,,d/ ,d/ ,,d/ ,d/ | " +
             ",,d/ ,d/ ,,d/ ,d/ ,,d/ ,d/ ,,d/ ,d/ | ,,c/ ,c/ ,,c/ ,c/ ,,c/ ,c/ ,,c/ ,c/ | ,,g/ ,g/ ,,g/ ,g/ ,,g/ ,g/ ,,g/ ,g/ | ,,a/ ,a/ ,,a/ ,a/ ,,a/ ,a/ ,,a/ ,a/ | " +
             ",,g/ ,g/ ,,g/ ,g/ ,,g/ ,g/ ,,g/ ,g/ | ,,a/ ,a/ ,,a/ ,a/ ,,a/ ,a/ ,,a/ ,a/ | ,,g/ ,g/ ,,g/ ,g/ ,,g/ ,g/ ,,g/ ,g/ | ,,a/ ,a/ ,,a/ ,a/ ,,a/ ,a/ ,,a/ ,a/ | " +
             ",,d/ ,d/ ,,d/ ,d/ ,,d/ ,d/ ,,d/ ,d/ | ,,c/ ,c/ ,,c/ ,c/ ,,c/ ,c/ ,,c/ ,c/ | ,,g/ ,g/ ,,g/ ,g/ ,,g/ ,g/ ,,g/ ,g/ | ,,d+,d/ r/ ,,d+,d/ r/ ,,d+,d2",
      dazu: ["Rechts Dreiklänge im Rhythmus „lang – kurz – Pause – kurz – lang“. Die Griffe D, C und G liegen so, dass die Hand kaum wandert: Von D nach C rutschen alle Finger einen Schritt nach unten, von C nach G bleiben G und der Daumen fast liegen.",
             "Links springen Oktaven in Achteln (kleiner Finger unten, Daumen oben). Wer das noch nicht schafft, spielt zuerst nur den unteren Ton oder den leichten Satz.",
             "Die Folge D – C – G – D (mit dem C aus der Mixolydischen Tonleiter) ist typisch für Garagen- und Bluesrock; Riff und Melodie sind eigene."] },
    { id: "hymne_c", titel: "Stadionhymne in C", von: "eigenes Stück", art: "rock", stufe: 3, takt: "4/4", tonart: "C", tempo: 80, nur: "klavier", eigen: true,
      noten: "[C] e'+g'+c''1.5 e'+g'+c''/ e'+g'+c''2 | [G] d'+g'+h'1.5 d'+g'+h'/ d'+g'+h'2 | [Am] e'+a'+c''1.5 e'+a'+c''/ e'+a'+c''2 | [F] f'+a'+c''1.5 f'+a'+c''/ f'+a'+c''2 | " +
             "[C] e'1.5 d'/ c' g | [G] d'1.5 c'/ h g | [Am] c'1.5 h/ a e' | [F] d'2 c'2 | " +
             "[C] e'1.5 d'/ c' g | [G] d'1.5 e'/ f' d' | [F] c'1.5 d'/ f' a' | [G] g'2 r2 | " +
             "[F] f'+a'2 e'+g' c'+f' | [G] d'+g'2 d'+f' h+d' | [C] c'+e'2 e'+g' g'+c'' | [Am] c''2 h'/ a'/ e' | " +
             "[F] f'+a'2 e'+g' c'+f' | [G] d'+g'2 d'+f' h+d' | [C] e'+g'2 d'+f'/ c'+e'/ [G] h+d' | [C] c'+e'+g'2 r2 | " +
             "[F] c'+f'+a'2 c'+e'+g' a+c'+f' | [G] h+d'+g'2 h+d'+f' g+h+d' | [C] g+c'+e'2 c'+e'+g' e'+g'+c'' | [Am] e'+a'+c''2 h'/ a'/ e' | " +
             "[F] c'+f'+a'2 c'+e'+g' a+c'+f' | [G] h+d'+g'2 h+d'+f' g+h+d' | [C] c'+e'+g'2 h+d'+f'/ g+c'+e'/ [G] g+h+d' | [C] e'+g'+c''4",
      links: ",,c+,c4 | ,,g+,g4 | ,,a+,a4 | ,,f+,f4 | " +
             ",,c ,,g ,c ,,g | ,,g ,d ,g ,d | ,,a ,e ,a ,e | ,,f ,c ,f ,c | " +
             ",,c ,,g ,c ,,g | ,,g ,d ,g ,d | ,,f ,c ,f ,c | ,,g ,d ,g ,d | " +
             ",,f/ ,f/ ,,f/ ,f/ ,,f/ ,f/ ,,f/ ,f/ | ,,g/ ,g/ ,,g/ ,g/ ,,g/ ,g/ ,,g/ ,g/ | ,,c/ ,c/ ,,c/ ,c/ ,,c/ ,c/ ,,c/ ,c/ | ,,a/ ,a/ ,,a/ ,a/ ,,a/ ,a/ ,,a/ ,a/ | " +
             ",,f/ ,f/ ,,f/ ,f/ ,,f/ ,f/ ,,f/ ,f/ | ,,g/ ,g/ ,,g/ ,g/ ,,g/ ,g/ ,,g/ ,g/ | ,,c/ ,c/ ,,c/ ,c/ ,,c/ ,c/ ,,g/ ,g/ | ,,c/ ,c/ ,,c/ ,c/ ,,c/ ,c/ ,,c/ ,c/ | " +
             ",,f/ ,f/ ,,f/ ,f/ ,,f/ ,f/ ,,f/ ,f/ | ,,g/ ,g/ ,,g/ ,g/ ,,g/ ,g/ ,,g/ ,g/ | ,,c/ ,c/ ,,c/ ,c/ ,,c/ ,c/ ,,c/ ,c/ | ,,a/ ,a/ ,,a/ ,a/ ,,a/ ,a/ ,,a/ ,a/ | " +
             ",,f/ ,f/ ,,f/ ,f/ ,,f/ ,f/ ,,f/ ,f/ | ,,g/ ,g/ ,,g/ ,g/ ,,g/ ,g/ ,,g/ ,g/ | ,,c/ ,c/ ,,c/ ,c/ ,,c/ ,c/ ,,g/ ,g/ | ,,c+,c4",
      dazu: ["Eine Hymne zum Mitsingen in vier Teilen: Vorspiel mit Akkorden, ruhige Strophe (links Grundton – Quinte – Oktave – Quinte in Vierteln), Refrain mit Terzen in der rechten Hand, zweiter Refrain mit vollen Dreiklängen. Links treiben im Refrain Oktaven in Achteln.",
             "Die Akkordfolge C – G – a-Moll – F ist frei und trägt unzählige Pop- und Rocksongs; Melodie und Satz sind eigene."] },
    { id: "walzer_em", titel: "Gothic-Walzer in e-Moll", von: "eigenes Stück", art: "rock", stufe: 3, takt: "3/4", tonart: "Em", tempo: 116, eigen: true,
      noten: "[Em] h'2 c''/ h'/ | [C] g'2 a'/ g'/ | [Am] e'2 fis'/ g'/ | [H7] fis'2 dis' | " +
             "[Em] e'2 g'/ h'/ | [C] e''2 d''/ c''/ | [H7] h'1.5 a'/ fis' | [Em] e'3 | " +
             "[Am] c''2 h'/ a'/ | [D] a'2 fis' | [G] h'2 a'/ g'/ | [C] e''2 c'' | " +
             "[Am] c''2 h'/ a'/ | [H7] h'2 a' | [Em] g'1.5 fis'/ e' | [H7] dis'3 | " +
             "[Em] h'2 c''/ h'/ | [C] g'2 a'/ g'/ | [Am] e'2 fis'/ g'/ | [H7] fis'2 dis' | " +
             "[Em] e'2 g'/ h'/ | [C] e''2 d''/ c''/ | [H7] h'1.5 a'/ fis' | [Em] g'+h'+e''3",
      links: ",,e ,g+,h ,g+,h | ,,c ,e+,g ,e+,g | ,,a ,c+,e ,c+,e | ,,h ,dis+,a ,dis+,a | " +
             ",,e ,g+,h ,g+,h | ,,c ,e+,g ,e+,g | ,,h ,dis+,a ,dis+,a | ,,e ,g+,h ,g+,h | " +
             ",,a ,c+,e ,c+,e | ,,d ,fis+,a ,fis+,a | ,,g ,g+,h ,g+,h | ,,c ,e+,g ,e+,g | " +
             ",,a ,c+,e ,c+,e | ,,h ,dis+,a ,dis+,a | ,,e ,g+,h ,g+,h | ,,h ,dis+,a ,dis+,a | " +
             ",,e ,g+,h ,g+,h | ,,c ,e+,g ,e+,g | ,,a ,c+,e ,c+,e | ,,h ,dis+,a ,dis+,a | " +
             ",,e ,g+,h ,g+,h | ,,c ,e+,g ,e+,g | ,,h ,dis+,a ,dis+,a | ,,e+,,h3",
      dazu: ["Düster und langsam schwingend: Links auf der Eins der tiefe Grundton, auf Zwei und Drei zwei Töne des Akkords eine Oktave höher („Um – pa – pa“). Mit dem rechten Pedal, in jedem Takt neu getreten, verschwimmt das zu einem dunklen Klang.",
             "Das Dis (Takt 4 und 16) ist der Leitton der harmonischen Moll-Tonleiter und gibt dem Stück seinen unheimlichen Zug zum e. Aufbau: Teil A, Teil B, Teil A."] },
    { id: "blues_am", titel: "Slow Blues in a-Moll", von: "eigenes Stück im Zwölf-Takt-Schema", art: "rock", stufe: 3, takt: "4/4", tonart: "Am", tempo: 66, nur: "klavier", eigen: true,
      noten: "[Am] r/ e'/ g'/ a'/ c''1.5 a'/ | g'/ e'/ es'/ d'/ c'2 | r/ e'/ g'/ a'/ c''/ d''/ es''/ e''/ | a'3 r | " +
             "[Dm] r/ d'/ f'/ a'/ c''1.5 a'/ | f'/ d'/ c'/ a/ d'2 | [Am] r/ e'/ g'/ a'/ c''1.5 a'/ | g'/ e'/ es'/ d'/ c'2 | " +
             "[F] a'1.5 g'/ f'2 | [E7] gis'/ h'/ d''/ h'/ gis'2 | [Am] a'/ c''/ e''/ c''/ a'/ g'/ e'/ c'/ | [E7] h1.5 d'/ e'/ gis'/ h'/ d''/ | " +
             "[Am] c'+es'/ c'+e'1.5 a'/ g'/ e'/ c'/ | c'+es'/ c'+e'1.5 r2 | e'+a'/ e'+a'/ r/ e'+a'/ r/ e'+g'/ e'+a' | e'+a'2 r/ a'/ g'/ f'/ | " +
             "[Dm] d'+f'/ d'+f'/ r/ d'+f'/ r/ c'+f'/ d'+f' | f'+a'2 f'/ d'/ c'/ a/ | [Am] c'+es'/ c'+e'1.5 a'/ g'/ e'/ c'/ | e'+a'2 r2 | " +
             "[F] f'+a'1.5 f'+a'/ f'+c''2 | [E7] e'+gis'1.5 e'+gis'/ d'+h'2 | [Am] a'/ e'/ c'/ a/ [E7] gis/ h/ d'/ e'/ | [Am] a+c'+e'+a'4",
      links: ",,a ,e ,g ,e | ,,a ,e ,g ,e | ,,a ,e ,g ,e | ,,a ,e ,g ,e | " +
             ",,d ,,a ,c ,,a | ,,d ,,a ,c ,,a | ,,a ,e ,g ,e | ,,a ,e ,g ,e | " +
             ",,f ,c ,es ,c | ,,e ,,h ,d ,,h | ,,a ,e ,g ,e | ,,e ,,h ,d ,,h | " +
             ",,a ,e ,g ,e | ,,a ,e ,g ,e | ,,a ,e ,g ,e | ,,a ,e ,g ,e | " +
             ",,d ,,a ,c ,,a | ,,d ,,a ,c ,,a | ,,a ,e ,g ,e | ,,a ,e ,g ,e | " +
             ",,f ,c ,es ,c | ,,e ,,h ,d ,,h | ,,a ,e ,,e ,d | ,,a+,e4",
      dazu: ["Langsamer Blues in Moll: zweimal zwölf Takte (a-Moll viermal, d-Moll zweimal, a-Moll zweimal, dann F – E7 – a-Moll – E7). Die Achtel schaukelnd spielen (lang – kurz).",
             "Links in jedem Takt dieselbe Handform: Grundton, Quinte, kleine Septime, Quinte. Rechts im ersten Durchgang einzelne Linien mit der „Blue Note“ Es, im zweiten Doppelgriffe: Das Es rutscht dabei ins E, wie ein gezogener Ton auf der Gitarre."] },
    { id: "walking_c", titel: "Walking-Bass-Blues in C", von: "eigenes Stück im Zwölf-Takt-Schema", art: "rock", stufe: 3, takt: "4/4", tonart: "C", tempo: 108, nur: "klavier", eigen: true,
      noten: "[C7] r/ c'/ es'/ e'/ g'2 | b'/ g'/ es'/ c'/ d'/ c'/ r | r/ c'/ es'/ e'/ g'2 | b'/ a'/ g'/ es'/ e' r | " +
             "[F7] r/ f'/ as'/ a'/ c''2 | es''/ c''/ as'/ f'/ g'/ f'/ r | [C7] r/ c'/ es'/ e'/ g'2 | b'/ g'/ es'/ c'/ d'/ c'/ r | " +
             "[G7] h/ d'/ f'/ g'/ h'2 | [F7] a'/ f'/ c'/ as/ a2 | [C7] c'/ es'/ e'/ g'/ a'/ g'/ e'/ c'/ | [G7] d'1.5 h/ g2 | " +
             "[C7] e'+g'+b'/ e'+g'+b'/ r e'+g'+b'/ r/ e'+g'+b' | e'+g'+b'/ e'+g'+b'/ r e'+g'+b'/ r/ e'+g'+b' | e'+g'+b'/ e'+g'+b'/ r e'+g'+b'/ r/ e'+g'+b' | e'+g'+b'/ e'+g'+b'/ r c''/ b'/ g'/ es'/ | " +
             "[F7] es'+a'+c''/ es'+a'+c''/ r es'+a'+c''/ r/ es'+a'+c'' | es'+a'+c''/ es'+a'+c''/ r es'+a'+c''/ r/ es'+a'+c'' | [C7] e'+g'+b'/ e'+g'+b'/ r e'+g'+b'/ r/ e'+g'+b' | e'+g'+b'/ e'+g'+b'/ r e'+g'+c''2 | " +
             "[G7] d'+f'+h'/ d'+f'+h'/ r d'+f'+h'/ r/ d'+f'+h' | [F7] es'+a'+c''/ es'+a'+c''/ r es'+a'+c''/ r/ es'+a'+c'' | [C7] c'/ es'/ e'/ g'/ a'/ g'/ [G7] f'/ d'/ | [C7] e'+g'+c''2 r2",
      links: ",c ,e ,g ,a | ,b ,a ,g ,e | ,c ,e ,g ,a | ,b ,a ,g ,e | " +
             ",,f ,,a ,c ,d | ,es ,d ,c ,,a | ,c ,e ,g ,a | ,b ,a ,g ,e | " +
             ",,g ,,h ,d ,e | ,,f ,,a ,c ,d | ,c ,e ,g ,a | ,f ,e ,d ,,h | " +
             ",c ,e ,g ,a | ,b ,a ,g ,e | ,c ,e ,g ,a | ,b ,a ,g ,e | " +
             ",,f ,,a ,c ,d | ,es ,d ,c ,,a | ,c ,e ,g ,a | ,b ,a ,g ,e | " +
             ",,g ,,h ,d ,e | ,,f ,,a ,c ,d | ,c ,e ,g ,,g | ,c ,,g ,,c2",
      dazu: ["Die linke Hand „geht“ in Vierteln: im ersten Takt eines Akkords hinauf (Grundton, Terz, Quinte, Sexte), im zweiten über die kleine Septime wieder hinunter. Die Handform bleibt auf C, F und G dieselbe. Erst die linke Hand allein, bis sie läuft.",
             "Rechts im ersten Durchgang ein Thema mit „Blue Notes“ (Es auf C, As auf F), im zweiten kurze Septakkorde zwischen den Schlägen. Die Achtel schaukelnd spielen (lang – kurz)."] },
    { id: "surf_am", titel: "Surfrock in a-Moll", von: "eigenes Stück", art: "rock", stufe: 3, takt: "4/4", tonart: "Am", tempo: 160, eigen: true,
      noten: "[Am] a'/ a'/ a'/ a'/ e'/ e'/ a'/ a'/ | [G] g'/ g'/ g'/ g'/ d'/ d'/ g'/ g'/ | [F] f'/ f'/ f'/ f'/ c'/ c'/ f'/ f'/ | [E] e'/ e'/ gis'/ gis'/ h'/ h'/ gis'/ gis'/ | " +
             "[Am] c''/ c''/ h'/ h'/ a'/ a'/ e'/ e'/ | [G] h'/ h'/ a'/ a'/ g'/ g'/ d'/ d'/ | [F] a'/ a'/ g'/ g'/ f'/ f'/ c'/ c'/ | [E] gis'/ a'/ h'/ c''/ d''/ c''/ h'/ gis'/ | " +
             "[Dm] f'1.5 e'/ d'2 | [Am] e'1.5 d'/ c'2 | [E] h1.5 c'/ d'/ c'/ h/ gis/ | [Am] a2 r/ a/ c'/ e'/ | " +
             "[Dm] f'1.5 e'/ d' f' | [Am] e'1.5 d'/ c' e' | [E] d'1.5 c'/ h gis | [E] e'/ f'/ gis'/ a'/ h'/ c''/ d''/ e''/ | " +
             "[Am] a'/ a'/ a'/ a'/ e'/ e'/ a'/ a'/ | [G] g'/ g'/ g'/ g'/ d'/ d'/ g'/ g'/ | [F] f'/ f'/ f'/ f'/ c'/ c'/ f'/ f'/ | [E] e'/ e'/ gis'/ gis'/ h'/ h'/ gis'/ gis'/ | " +
             "[Am] c''/ c''/ h'/ h'/ a'/ a'/ e'/ e'/ | [G] h'/ h'/ a'/ a'/ g'/ g'/ d'/ d'/ | [F] a'/ a'/ g'/ g'/ f'/ f'/ c'/ c'/ | [Am] a'/ a'/ a'/ a'/ e'+a'2",
      links: ",,a/ ,,a/ ,,a/ ,,a/ ,,a/ ,,a/ ,,a/ ,,a/ | ,,g/ ,,g/ ,,g/ ,,g/ ,,g/ ,,g/ ,,g/ ,,g/ | ,,f/ ,,f/ ,,f/ ,,f/ ,,f/ ,,f/ ,,f/ ,,f/ | ,,e/ ,,e/ ,,e/ ,,e/ ,,e/ ,,e/ ,,e/ ,,e/ | " +
             ",,a/ ,,a/ ,,a/ ,,a/ ,,a/ ,,a/ ,,a/ ,,a/ | ,,g/ ,,g/ ,,g/ ,,g/ ,,g/ ,,g/ ,,g/ ,,g/ | ,,f/ ,,f/ ,,f/ ,,f/ ,,f/ ,,f/ ,,f/ ,,f/ | ,,e/ ,,e/ ,,e/ ,,e/ ,,e/ ,,e/ ,,e/ ,,e/ | " +
             ",,d+,d ,,d+,d ,,d+,d ,,d+,d | ,,a+,a ,,a+,a ,,a+,a ,,a+,a | ,,e+,e ,,e+,e ,,e+,e ,,e+,e | ,,a+,a ,,a+,a ,,a+,a ,,a+,a | " +
             ",,d+,d ,,d+,d ,,d+,d ,,d+,d | ,,a+,a ,,a+,a ,,a+,a ,,a+,a | ,,e+,e ,,e+,e ,,e+,e ,,e+,e | ,,e/ ,,e/ ,,e/ ,,e/ ,,e/ ,,e/ ,,e/ ,,e/ | " +
             ",,a/ ,,a/ ,,a/ ,,a/ ,,a/ ,,a/ ,,a/ ,,a/ | ,,g/ ,,g/ ,,g/ ,,g/ ,,g/ ,,g/ ,,g/ ,,g/ | ,,f/ ,,f/ ,,f/ ,,f/ ,,f/ ,,f/ ,,f/ ,,f/ | ,,e/ ,,e/ ,,e/ ,,e/ ,,e/ ,,e/ ,,e/ ,,e/ | " +
             ",,a/ ,,a/ ,,a/ ,,a/ ,,a/ ,,a/ ,,a/ ,,a/ | ,,g/ ,,g/ ,,g/ ,,g/ ,,g/ ,,g/ ,,g/ ,,g/ | ,,f/ ,,f/ ,,f/ ,,f/ ,,f/ ,,f/ ,,f/ ,,f/ | ,,a/ ,,a/ ,,a/ ,,a/ ,,a+,a2",
      dazu: ["Surfrock lebt von schnell wiederholten Tönen (auf der Gitarre im Wechselschlag gezupft) und der fallenden Akkordfolge a-Moll – G – F – E. Rechts jeden Ton zweimal kurz und locker aus dem Handgelenk, links gleichmäßige Achtel auf dem Grundton.",
             "Im Mittelteil (Takt 9 bis 16) halbes Tempo im Gefühl: links Oktaven in Vierteln, rechts längere Töne. Der Lauf in Takt 16 nimmt die Töne der harmonischen Moll-Tonleiter von E aus. Auch auf der Gitarre spielbar."] },
    { id: "saints_rock", titel: "When the Saints – Rock ’n’ Roll", von: "Spiritual aus den USA, eigener Satz", art: "rock", stufe: 3, takt: "4/4", tonart: "C", tempo: 152, nur: "klavier",
      noten: "c' e' f' | [C] g'4~ | g' c' e' f' | g'4~ | " +
             "g' c' e' f' | g'2 e'2 | c'2 e'2 | [G7] d'4~ | " +
             "d' e' e' d' | [C] c'3 c' | e'2 g'2 | [F] g'2 f'2 | " +
             "f'2 e' f' | [C] g'2 e'2 | c'2 [G7] d'2 | [C] c'4~ | " +
             "c' c' e' f' | [C] g'2 r/ e'/ f'/ fis'/ | g' c' e' f' | g'2 r/ e'/ f'/ fis'/ | " +
             "g' c' e' f' | e'+g'2 c'+e'2 | g+c'2 c'+e'2 | [G7] h+d'2 r/ h/ c'/ cis'/ | " +
             "d' e' e' d' | [C] c'+e'3 c' | c'+e'2 e'+g'2 | [F] g'2 f'2 | " +
             "f'2 e' f' | [C] e'+g'2 c'+e'2 | g+c'2 [G7] h+d'2 | [C] c'+e'+g'/ c'+e'+g'/ r/ c'+e'+g'/ r/ c'+e'+g'/ c'+e'+g' | " +
             "c'+e'+g'+c''",
      links: "r3 | ,,c+,,g/ ,,c+,,g/ ,,c+,,a/ ,,c+,,a/ ,,c+,,g/ ,,c+,,g/ ,,c+,,a/ ,,c+,,a/ | ,,c+,,g/ ,,c+,,g/ ,,c+,,a/ ,,c+,,a/ ,,c+,,g/ ,,c+,,g/ ,,c+,,a/ ,,c+,,a/ | ,,c+,,g/ ,,c+,,g/ ,,c+,,a/ ,,c+,,a/ ,,c+,,g/ ,,c+,,g/ ,,c+,,a/ ,,c+,,a/ | " +
             ",,c+,,g/ ,,c+,,g/ ,,c+,,a/ ,,c+,,a/ ,,c+,,g/ ,,c+,,g/ ,,c+,,a/ ,,c+,,a/ | ,,c+,,g/ ,,c+,,g/ ,,c+,,a/ ,,c+,,a/ ,,c+,,g/ ,,c+,,g/ ,,c+,,a/ ,,c+,,a/ | ,,c+,,g/ ,,c+,,g/ ,,c+,,a/ ,,c+,,a/ ,,c+,,g/ ,,c+,,g/ ,,c+,,a/ ,,c+,,a/ | ,,g+,d/ ,,g+,d/ ,,g+,e/ ,,g+,e/ ,,g+,d/ ,,g+,d/ ,,g+,e/ ,,g+,e/ | " +
             ",,g+,d/ ,,g+,d/ ,,g+,e/ ,,g+,e/ ,,g+,d/ ,,g+,d/ ,,g+,e/ ,,g+,e/ | ,,c+,,g/ ,,c+,,g/ ,,c+,,a/ ,,c+,,a/ ,,c+,,g/ ,,c+,,g/ ,,c+,,a/ ,,c+,,a/ | ,,c+,,g/ ,,c+,,g/ ,,c+,,a/ ,,c+,,a/ ,,c+,,g/ ,,c+,,g/ ,,c+,,a/ ,,c+,,a/ | ,,f+,c/ ,,f+,c/ ,,f+,d/ ,,f+,d/ ,,f+,c/ ,,f+,c/ ,,f+,d/ ,,f+,d/ | " +
             ",,f+,c/ ,,f+,c/ ,,f+,d/ ,,f+,d/ ,,f+,c/ ,,f+,c/ ,,f+,d/ ,,f+,d/ | ,,c+,,g/ ,,c+,,g/ ,,c+,,a/ ,,c+,,a/ ,,c+,,g/ ,,c+,,g/ ,,c+,,a/ ,,c+,,a/ | ,,c+,,g/ ,,c+,,g/ ,,c+,,a/ ,,c+,,a/ ,,g+,d/ ,,g+,d/ ,,g+,e/ ,,g+,e/ | ,,c+,,g/ ,,c+,,g/ ,,c+,,a/ ,,c+,,a/ ,,c+,,g/ ,,c+,,g/ ,,c+,,a/ ,,c+,,a/ | " +
             ",,c+,,g/ ,,c+,,g/ ,,c+,,a/ ,,c+,,a/ ,,c+,,g/ ,,c+,,g/ ,,c+,,a/ ,,c+,,a/ | ,,c+,,g/ ,,c+,,g/ ,,c+,,a/ ,,c+,,a/ ,,c+,,g/ ,,c+,,g/ ,,c+,,a/ ,,c+,,a/ | ,,c+,,g/ ,,c+,,g/ ,,c+,,a/ ,,c+,,a/ ,,c+,,g/ ,,c+,,g/ ,,c+,,a/ ,,c+,,a/ | ,,c+,,g/ ,,c+,,g/ ,,c+,,a/ ,,c+,,a/ ,,c+,,g/ ,,c+,,g/ ,,c+,,a/ ,,c+,,a/ | " +
             ",,c+,,g/ ,,c+,,g/ ,,c+,,a/ ,,c+,,a/ ,,c+,,g/ ,,c+,,g/ ,,c+,,a/ ,,c+,,a/ | ,,c+,,g/ ,,c+,,g/ ,,c+,,a/ ,,c+,,a/ ,,c+,,g/ ,,c+,,g/ ,,c+,,a/ ,,c+,,a/ | ,,c+,,g/ ,,c+,,g/ ,,c+,,a/ ,,c+,,a/ ,,c+,,g/ ,,c+,,g/ ,,c+,,a/ ,,c+,,a/ | ,,g+,d/ ,,g+,d/ ,,g+,e/ ,,g+,e/ ,,g+,d/ ,,g+,d/ ,,g+,e/ ,,g+,e/ | " +
             ",,g+,d/ ,,g+,d/ ,,g+,e/ ,,g+,e/ ,,g+,d/ ,,g+,d/ ,,g+,e/ ,,g+,e/ | ,,c+,,g/ ,,c+,,g/ ,,c+,,a/ ,,c+,,a/ ,,c+,,g/ ,,c+,,g/ ,,c+,,a/ ,,c+,,a/ | ,,c+,,g/ ,,c+,,g/ ,,c+,,a/ ,,c+,,a/ ,,c+,,g/ ,,c+,,g/ ,,c+,,a/ ,,c+,,a/ | ,,f+,c/ ,,f+,c/ ,,f+,d/ ,,f+,d/ ,,f+,c/ ,,f+,c/ ,,f+,d/ ,,f+,d/ | " +
             ",,f+,c/ ,,f+,c/ ,,f+,d/ ,,f+,d/ ,,f+,c/ ,,f+,c/ ,,f+,d/ ,,f+,d/ | ,,c+,,g/ ,,c+,,g/ ,,c+,,a/ ,,c+,,a/ ,,c+,,g/ ,,c+,,g/ ,,c+,,a/ ,,c+,,a/ | ,,c+,,g/ ,,c+,,g/ ,,c+,,a/ ,,c+,,a/ ,,g+,d/ ,,g+,d/ ,,g+,e/ ,,g+,e/ | ,,c+,,g/ ,,c+,,g/ ,,c+,,a/ ,,c+,,a/ ,,c+,,g/ ,,c+,,g/ ,,c+,,a/ ,,c+,,a/ | " +
             ",,c+,c",
      dazu: ["Das alte Spiritual im Gewand des frühen Rock ’n’ Roll: Links Grundton und Quinte in Achteln, auf jedem zweiten Schlag rutscht der Daumen zur Sexte (C+G, C+G, C+A, C+A). Der kleine Finger bleibt liegen.",
             "Erster Durchgang: die Melodie, wie man sie singt. Zweiter Durchgang: kleine Läufe in den langen Tönen und Terzen in der rechten Hand, zum Schluss gehämmerte Akkorde. Gerade und kräftig spielen."] },
    { id: "sailor_rock", titel: "Drunken Sailor – Rockfassung", von: "Seemannslied, 19. Jh., eigener Satz", art: "rock", stufe: 3, takt: "4/4", tonart: "Dm", vz: 0, tempo: 132, nur: "klavier",
      noten: "[Dm] d'+a'/ r/ d'+a'/ r/ d'+a'/ d'+a'/ r | [C] c'+g'/ r/ c'+g'/ r/ c'+g'/ c'+g'/ r | [Dm] a a/ a/ a a/ a/ | a d f a | " +
             "[C] g g/ g/ g g/ g/ | g c e g | [Dm] a a/ a/ a a/ a/ | a h c' d' | " +
             "[C] c' a g e | [Dm] d2 d2 | [Dm] a2 a2 | a d f a | " +
             "[C] g2 g2 | g c e g | [Dm] a2 a2 | a h c' d' | " +
             "[C] c' a g e | [Dm] d2 d2 | [Dm] a' a'/ a'/ a' a'/ a'/ | a' d' f' a' | " +
             "[C] g' g'/ g'/ g' g'/ g'/ | g' c' e' g' | [Dm] a' a'/ a'/ a' a'/ a'/ | a' h' c'' d'' | " +
             "[C] c'' a' g' e' | [Dm] d'2 d'2 | [Dm] d'+a'2 d'+a'2 | a' d' f' a' | " +
             "[C] c'+g'2 c'+g'2 | g' c' e' g' | [Dm] d'+a'2 d'+a'2 | a' h' c'' d'' | " +
             "[C] c'' a' g' e' | [Dm] d'+a'+d''2 r2",
      links: ",,d/ ,,d/ ,,d/ ,,d/ ,,d/ ,,d/ ,,d/ ,,d/ | ,,c/ ,,c/ ,,c/ ,,c/ ,,c/ ,,c/ ,,c/ ,,c/ | ,,d/ ,,d/ ,,d/ ,,d/ ,,d/ ,,d/ ,,d/ ,,d/ | ,,d/ ,,d/ ,,d/ ,,d/ ,,d/ ,,d/ ,,d/ ,,d/ | " +
             ",,c/ ,,c/ ,,c/ ,,c/ ,,c/ ,,c/ ,,c/ ,,c/ | ,,c/ ,,c/ ,,c/ ,,c/ ,,c/ ,,c/ ,,c/ ,,c/ | ,,d/ ,,d/ ,,d/ ,,d/ ,,d/ ,,d/ ,,d/ ,,d/ | ,,d/ ,,d/ ,,d/ ,,d/ ,,d/ ,,d/ ,,d/ ,,d/ | " +
             ",,c/ ,,c/ ,,c/ ,,c/ ,,c/ ,,c/ ,,c/ ,,c/ | ,,d/ ,,d/ ,,d/ ,,d/ ,,d/ ,,d/ ,,d/ ,,d/ | ,,d/ ,,d/ ,,d/ ,,d/ ,,d/ ,,d/ ,,d/ ,,d/ | ,,d/ ,,d/ ,,d/ ,,d/ ,,d/ ,,d/ ,,d/ ,,d/ | " +
             ",,c/ ,,c/ ,,c/ ,,c/ ,,c/ ,,c/ ,,c/ ,,c/ | ,,c/ ,,c/ ,,c/ ,,c/ ,,c/ ,,c/ ,,c/ ,,c/ | ,,d/ ,,d/ ,,d/ ,,d/ ,,d/ ,,d/ ,,d/ ,,d/ | ,,d/ ,,d/ ,,d/ ,,d/ ,,d/ ,,d/ ,,d/ ,,d/ | " +
             ",,c/ ,,c/ ,,c/ ,,c/ ,,c/ ,,c/ ,,c/ ,,c/ | ,,d/ ,,d/ ,,d/ ,,d/ ,,d/ ,,d/ ,,d/ ,,d/ | ,,d/ ,d/ ,,d/ ,d/ ,,d/ ,d/ ,,d/ ,d/ | ,,d/ ,d/ ,,d/ ,d/ ,,d/ ,d/ ,,d/ ,d/ | " +
             ",,c/ ,c/ ,,c/ ,c/ ,,c/ ,c/ ,,c/ ,c/ | ,,c/ ,c/ ,,c/ ,c/ ,,c/ ,c/ ,,c/ ,c/ | ,,d/ ,d/ ,,d/ ,d/ ,,d/ ,d/ ,,d/ ,d/ | ,,d/ ,d/ ,,d/ ,d/ ,,d/ ,d/ ,,d/ ,d/ | " +
             ",,c/ ,c/ ,,c/ ,c/ ,,c/ ,c/ ,,c/ ,c/ | ,,d/ ,d/ ,,d/ ,d/ ,,d/ ,d/ ,,d/ ,d/ | ,,d/ ,d/ ,,d/ ,d/ ,,d/ ,d/ ,,d/ ,d/ | ,,d/ ,d/ ,,d/ ,d/ ,,d/ ,d/ ,,d/ ,d/ | " +
             ",,c/ ,c/ ,,c/ ,c/ ,,c/ ,c/ ,,c/ ,c/ | ,,c/ ,c/ ,,c/ ,c/ ,,c/ ,c/ ,,c/ ,c/ | ,,d/ ,d/ ,,d/ ,d/ ,,d/ ,d/ ,,d/ ,d/ | ,,d/ ,d/ ,,d/ ,d/ ,,d/ ,d/ ,,d/ ,d/ | " +
             ",,c/ ,c/ ,,c/ ,c/ ,,c/ ,c/ ,,c/ ,c/ | ,,d+,d2 r2",
      dazu: ["Das Seemannslied als Rockstück: Nach zwei Takten Powerchords läuft die Melodie zuerst in ihrer Lage, links pumpen Achtel auf D und C. Im zweiten Durchgang liegt die Melodie eine Oktave höher, links springen Oktaven, und auf den langen Tönen greift die rechte Hand leere Quinten (D+A, C+G).",
             "Das Lied steht in D-Dorisch: wie d-Moll, aber mit H statt B."] },
    { id: "pianorock_c", titel: "Piano-Rock in C", von: "eigenes Stück", art: "rock", stufe: 4, takt: "4/4", tonart: "C", tempo: 126, nur: "klavier", eigen: true,
      noten: "[C] e'+g'+c''/ e'+g'+c''/ e'+g'+c''/ e'+g'+c''/ e'+g'+c''/ e'+g'+c''/ f'+a'+c''/ e'+g'+c''/ | [F] f'+a'+c''/ f'+a'+c''/ f'+a'+c''/ f'+a'+c''/ f'+a'+c''/ f'+a'+c''/ f'+b'+d''/ f'+a'+c''/ | [C] e'+g'+c''/ e'+g'+c''/ e'+g'+c''/ e'+g'+c''/ e'+g'+c''/ e'+g'+c''/ f'+a'+c''/ e'+g'+c''/ | [G] d'+g'+h'/ d'+g'+h'/ d'+g'+h'/ d'+g'+h'/ d'+g'+h'/ d'+g'+h'/ e'+g'+c''/ d'+g'+h'/ | " +
             "[Am] e'+a'+c''/ e'+a'+c''/ e'+a'+c''/ e'+a'+c''/ e'+a'+c''/ e'+a'+c''/ f'+a'+d''/ e'+a'+c''/ | [F] f'+a'+c''/ f'+a'+c''/ f'+a'+c''/ f'+a'+c''/ f'+a'+c''/ f'+a'+c''/ f'+b'+d''/ f'+a'+c''/ | [G] d'+g'+h'/ d'+g'+h'/ d'+g'+h'/ d'+g'+h'/ d'+f'+h'/ d'+f'+h'/ d'+f'+h'/ d'+f'+h'/ | [G] d'+g'+h'2 r/ g'/ a'/ h'/ | " +
             "[F] c'+c''2 a'/ c''/ d''/ c''/ | [G] h+h'2 g'/ a'/ h'/ d''/ | [C] e'+e''2 d''/ c''/ g'/ e'/ | [Am] a+a'2 r/ a'/ h'/ c''/ | " +
             "[F] c'+c''2 a'/ c''/ f''/ e''/ | [G] d'+d''2 h'/ d''/ g''/ f''/ | [C] e'+e''1.5 d''/ c''/ h'/ c''/ d''/ | [C] e'+g'+c''2 r2 | " +
             "[F] f'+a'+c''/ f'+a'+c''/ f'+a'+c''/ f'+a'+c''/ f'+a'+c''/ f'+a'+c''/ f'+b'+d''/ f'+a'+c''/ | [C] e'+g'+c''4",
      links: ",,c+,c ,,c+,c ,,d+,d ,,e+,e | ,,f+,f ,,f+,f ,,e+,e ,,d+,d | ,,c+,c ,,c+,c ,,e+,e ,,fis+,fis | ,,g+,g ,,g+,g ,,g+,g ,,gis+,gis | " +
             ",,a+,a ,,a+,a ,,g+,g ,,g+,g | ,,f+,f ,,f+,f ,,f+,f ,,fis+,fis | ,,g+,g ,,g+,g ,,g+,g ,,g+,g | ,,g+,g2 r2 | " +
             ",,f/ ,f/ ,,f/ ,f/ ,,f/ ,f/ ,,f/ ,f/ | ,,g/ ,g/ ,,g/ ,g/ ,,g/ ,g/ ,,g/ ,g/ | ,,c/ ,c/ ,,c/ ,c/ ,,c/ ,c/ ,,c/ ,c/ | ,,a/ ,a/ ,,a/ ,a/ ,,a/ ,a/ ,,a/ ,a/ | " +
             ",,f/ ,f/ ,,f/ ,f/ ,,f/ ,f/ ,,f/ ,f/ | ,,g/ ,g/ ,,g/ ,g/ ,,g/ ,g/ ,,g/ ,g/ | ,,c/ ,c/ ,,c/ ,c/ ,,c/ ,c/ ,,c/ ,c/ | ,,c+,c2 r2 | " +
             ",,f+,f ,,f+,f ,,f+,f ,,f+,f | ,,c+,c4",
      dazu: ["Rock, bei dem das Klavier die Band anführt: In der Strophe hämmert die rechte Hand Dreiklänge in Achteln, auf der vorletzten Achtel kurz der Nachbarakkord (über C das F, über F das B). Locker aus dem Handgelenk, nicht aus dem Arm.",
             "Links Oktaven in Vierteln, die zum nächsten Akkord hinlaufen (C – D – E – F, G – Gis – A). Im Refrain die Melodie rechts mit Oktaven auf den langen Tönen, links springende Oktaven in Achteln."] },
    { id: "gothic_dm", titel: "Gothic-Riff in d-Moll", von: "eigenes Stück", art: "rock", stufe: 4, takt: "4/4", tonart: "Dm", tempo: 112, nur: "klavier", eigen: true,
      noten: "[Dm] d+d'/ d+d'/ f+f'/ e+e'/ d+d'/ cis+cis'/ d+d'/ ,a+a/ | [B] ,b+b/ ,b+b/ d+d'/ c+c'/ ,b+b/ ,a+a/ ,b+b/ f+f'/ | [Gm] ,g+g/ ,g+g/ ,b+b/ ,a+a/ ,g+g/ ,fis+fis/ ,g+g/ d+d'/ | [A] ,a+a/ ,a+a/ cis+cis'/ e+e'/ a+a'/ g+g'/ f+f'/ e+e'/ | " +
             "[Dm] d+d'/ d+d'/ f+f'/ e+e'/ d+d'/ cis+cis'/ d+d'/ ,a+a/ | [B] ,b+b/ ,b+b/ d+d'/ c+c'/ ,b+b/ ,a+a/ ,b+b/ f+f'/ | [Gm] ,g+g/ ,g+g/ ,b+b/ ,a+a/ ,g+g/ ,fis+fis/ ,g+g/ d+d'/ | [A] ,a+a/ ,a+a/ cis+cis'/ e+e'/ a+a'/ g+g'/ f+f'/ e+e'/ | " +
             "[Dm] a'2 d''2 | [B] f''1.5 e''/ d''2 | [F] c''2 a' c'' | [C] e''2 g'2 | " +
             "[Gm] b'2 a'/ g'/ d'' | [Dm] f''1.5 e''/ d'' a' | [A] cis''2 e''2 | a'2 r/ a/ cis'/ e'/ | " +
             "[Dm] d+d'/ d+d'/ f+f'/ e+e'/ d+d'/ cis+cis'/ d+d'/ ,a+a/ | [B] ,b+b/ ,b+b/ d+d'/ c+c'/ ,b+b/ ,a+a/ ,b+b/ f+f'/ | [Gm] ,g+g/ ,g+g/ ,b+b/ ,a+a/ ,g+g/ ,fis+fis/ ,g+g/ d+d'/ | [A] ,a+a/ ,a+a/ cis+cis'/ e+e'/ a+a'/ g+g'/ f+f'/ e+e'/ | " +
             "[Dm] d+d'/ d+d'/ f+f'/ e+e'/ d+d'/ cis+cis'/ d+d'/ ,a+a/ | [B] ,b+b/ ,b+b/ d+d'/ c+c'/ ,b+b/ ,a+a/ ,b+b/ f+f'/ | [Gm] ,g+g/ ,g+g/ ,b+b/ ,a+a/ ,g+g/ ,fis+fis/ ,g+g/ d+d'/ | [Dm] d+d'/ d+d'/ f+f'/ e+e'/ d+f+a+d'2",
      links: ",,d+,d/ ,,d/ ,,d/ ,,d/ ,,d+,d/ ,,d/ ,,d/ ,,d/ | ,,b/ ,,b/ ,,b/ ,,b/ ,,b/ ,,b/ ,,b/ ,,b/ | ,,g/ ,,g/ ,,g/ ,,g/ ,,g/ ,,g/ ,,g/ ,,g/ | ,,a/ ,,a/ ,,a/ ,,a/ ,,a/ ,,a/ ,,a/ ,,a/ | " +
             ",,d+,d/ ,,d/ ,,d/ ,,d/ ,,d+,d/ ,,d/ ,,d/ ,,d/ | ,,b/ ,,b/ ,,b/ ,,b/ ,,b/ ,,b/ ,,b/ ,,b/ | ,,g/ ,,g/ ,,g/ ,,g/ ,,g/ ,,g/ ,,g/ ,,g/ | ,,a/ ,,a/ ,,a/ ,,a/ ,,a/ ,,a/ ,,a/ ,,a/ | " +
             ",,d+,d4 | ,,b+,b4 | ,,f+,f4 | ,,c+,c4 | " +
             ",,g+,g4 | ,,d+,d4 | ,,a+,a4 | ,,a+,a2 r2 | " +
             ",,d+,d/ ,,d/ ,,d/ ,,d/ ,,d+,d/ ,,d/ ,,d/ ,,d/ | ,,b/ ,,b/ ,,b/ ,,b/ ,,b/ ,,b/ ,,b/ ,,b/ | ,,g/ ,,g/ ,,g/ ,,g/ ,,g/ ,,g/ ,,g/ ,,g/ | ,,a/ ,,a/ ,,a/ ,,a/ ,,a/ ,,a/ ,,a/ ,,a/ | " +
             ",,d+,d/ ,,d/ ,,d/ ,,d/ ,,d+,d/ ,,d/ ,,d/ ,,d/ | ,,b/ ,,b/ ,,b/ ,,b/ ,,b/ ,,b/ ,,b/ ,,b/ | ,,g/ ,,g/ ,,g/ ,,g/ ,,g/ ,,g/ ,,g/ ,,g/ | ,,d/ ,,d/ ,,d/ ,,d/ ,,d+,d2",
      dazu: ["Ein dunkles Riff in harmonischem Moll (mit Cis statt C): Rechts jeder Ton als Oktave, Daumen und kleiner Finger, die Hand bleibt dabei locker. Links pumpen Achtel auf dem tiefen Grundton, auf der Eins und der Drei von d-Moll mit Oktave.",
             "Aufbau: Riff zweimal, Mittelteil mit getragener Melodie über liegenden Oktaven (ab Takt 9), dann wieder das Riff. Erst langsam und mit Metronom; zum Üben das Riff zuerst nur mit einzelnen Tönen."] },
    { id: "diesirae", titel: "Dies irae – Gothic-Rock", von: "eigenes Stück über den Anfang des gregorianischen „Dies irae“ (13. Jh.)", art: "rock", stufe: 4, takt: "4/4", tonart: "Dm", tempo: 96, nur: "klavier", dicht: 0.7, eigen: true,
      noten: "[Dm] f'2 [A] e'2 | [Dm] f'2 [B] d'2 | [C] e'2 [F] c'2 | [Gm] d'2 [Dm] d'2 | " +
             "[Dm] f'+f''2 [A] e'+e''2 | [Dm] f'+f''2 [B] d'+d''2 | [C] e'+e''2 [F] c'+c''2 | [Gm] d'+d''2 [Dm] d'+d''2 | " +
             "[Dm] d''// a'// f'// a'// d''// a'// f'// a'// d''// a'// f'// a'// d''// a'// f'// a'// | [B] d''// b'// f'// b'// d''// b'// f'// b'// d''// b'// f'// b'// d''// b'// f'// b'// | [Gm] d''// b'// g'// b'// d''// b'// g'// b'// d''// b'// g'// b'// d''// b'// g'// b'// | [A] cis''// a'// e'// a'// cis''// a'// e'// a'// cis''// a'// e'// a'// cis''// a'// e'// a'// | " +
             "[Dm] f''// d''// a'// d''// f''// d''// a'// d''// f''// d''// a'// d''// f''// d''// a'// d''// | [C] e''// c''// g'// c''// e''// c''// g'// c''// e''// c''// g'// c''// e''// c''// g'// c''// | [B] d''// b'// f'// b'// d''// b'// f'// b'// [A] cis''// a'// e'// a'// cis''// a'// e'// a'// | [A] e''// cis''// a'// cis''// e''// cis''// a'// cis''// a'2 | " +
             "[Dm] a'+d''+f''2 [A] a'+cis''+e''2 | [Dm] a'+d''+f''2 [B] f'+b'+d''2 | [C] g'+c''+e''2 [F] f'+a'+c''2 | [Gm] g'+b'+d''2 [Dm] f'+a'+d''2 | " +
             "[Dm] f'2 [A] e'2 | [Dm] f'2 [B] d'2 | [C] e'2 [F] c'2 | [Dm] d+a+d'4",
      links: ",,d/ ,,d/ ,,d/ ,,d/ ,,a/ ,,a/ ,,a/ ,,a/ | ,,d/ ,,d/ ,,d/ ,,d/ ,,b/ ,,b/ ,,b/ ,,b/ | ,,c/ ,,c/ ,,c/ ,,c/ ,,f/ ,,f/ ,,f/ ,,f/ | ,,g/ ,,g/ ,,g/ ,,g/ ,,d/ ,,d/ ,,d/ ,,d/ | " +
             ",,d/ ,,d/ ,,d/ ,,d/ ,,a/ ,,a/ ,,a/ ,,a/ | ,,d/ ,,d/ ,,d/ ,,d/ ,,b/ ,,b/ ,,b/ ,,b/ | ,,c/ ,,c/ ,,c/ ,,c/ ,,f/ ,,f/ ,,f/ ,,f/ | ,,g/ ,,g/ ,,g/ ,,g/ ,,d/ ,,d/ ,,d/ ,,d/ | " +
             ",,d+,d2 ,,d+,d2 | ,,b+,b2 ,,b+,b2 | ,,g+,g2 ,,g+,g2 | ,,a+,a2 ,,a+,a2 | " +
             ",,d+,d2 ,,d+,d2 | ,,c+,c2 ,,c+,c2 | ,,b+,b2 ,,a+,a2 | ,,a+,a4 | " +
             ",,d/ ,,d/ ,,d/ ,,d/ ,,a/ ,,a/ ,,a/ ,,a/ | ,,d/ ,,d/ ,,d/ ,,d/ ,,b/ ,,b/ ,,b/ ,,b/ | ,,c/ ,,c/ ,,c/ ,,c/ ,,f/ ,,f/ ,,f/ ,,f/ | ,,g/ ,,g/ ,,g/ ,,g/ ,,d/ ,,d/ ,,d/ ,,d/ | " +
             ",,d+,d2 ,,a+,a2 | ,,d+,d2 ,,b+,b2 | ,,c+,c2 ,,f+,f2 | ,,d+,d4",
      dazu: ["Die acht Töne F – E – F – D – E – C – D – D sind der Anfang des „Dies irae“, eines Gesangs aus dem Mittelalter über den Tag des Gerichts. Seitdem stehen sie in Musik und Film für Tod und Unheil. Der Satz darum herum ist ein eigenes Stück.",
             "Aufbau: das Thema einstimmig, dann in Oktaven, ein Mittelteil mit gebrochenen Akkorden in Sechzehnteln wie auf der Orgel (links liegende Oktaven), dann das Thema mit vollen Akkorden und zum Schluss leise einstimmig. Links pumpen tiefe Achtel, je zwei Schläge auf einem Ton."] },
    { id: "greensleeves_rock", titel: "Greensleeves – Rockballade", von: "Volkslied aus England, 16. Jh., eigener Satz", art: "rock", stufe: 3, takt: "3/4", tonart: "Am", tempo: 96, nur: "klavier",
      noten: "a | [Am] c'2 d' | e'1.5 fis'/ e' | [G] d'2 h | " +
             "g1.5 a/ h | [Am] c'2 a | a1.5 gis/ a | [E7] h2 gis | " +
             "e2 a | [Am] c'2 d' | e'1.5 fis'/ e' | [G] d'2 h | " +
             "g1.5 a/ h | [Am] c'1.5 h/ a | [E7] gis1.5 fis/ gis | [Am] a3~ | " +
             "a3 | [C] g'3 | g'1.5 fis'/ e' | [G] d'2 h | " +
             "g1.5 a/ h | [Am] c'2 a | a1.5 gis/ a | [E7] h2 gis | " +
             "e3 | [C] g'3 | g'1.5 fis'/ e' | [G] d'2 h | " +
             "g1.5 a/ h | [Am] c'1.5 h/ a | [E7] gis1.5 fis/ gis | [Am] a3~ | " +
             "a2",
      links: "r | ,,a/ ,e/ ,a/ ,e/ ,a/ ,e/ | ,,a/ ,e/ ,a/ ,e/ ,a/ ,e/ | ,,g/ ,d/ ,g/ ,d/ ,g/ ,d/ | " +
             ",,g/ ,d/ ,g/ ,d/ ,g/ ,d/ | ,,a/ ,e/ ,a/ ,e/ ,a/ ,e/ | ,,a/ ,e/ ,a/ ,e/ ,a/ ,e/ | ,,e/ ,,h/ ,e/ ,,h/ ,d/ ,,h/ | " +
             ",,e/ ,,h/ ,e/ ,,h/ ,d/ ,,h/ | ,,a/ ,e/ ,a/ ,e/ ,a/ ,e/ | ,,a/ ,e/ ,a/ ,e/ ,a/ ,e/ | ,,g/ ,d/ ,g/ ,d/ ,g/ ,d/ | " +
             ",,g/ ,d/ ,g/ ,d/ ,g/ ,d/ | ,,a/ ,e/ ,a/ ,e/ ,a/ ,e/ | ,,e/ ,,h/ ,e/ ,,h/ ,d/ ,,h/ | ,,a/ ,e/ ,a/ ,e/ ,a/ ,e/ | " +
             ",,a/ ,e/ ,a/ ,e/ ,a/ ,e/ | ,,c+,,g ,,c+,,g ,,c+,,g | ,,c+,,g ,,c+,,g ,,c+,,g | ,,g+,d ,,g+,d ,,g+,d | " +
             ",,g+,d ,,g+,d ,,g+,d | ,,a+,e ,,a+,e ,,a+,e | ,,a+,e ,,a+,e ,,a+,e | ,,e+,,h ,,e+,,h ,,e+,,h | " +
             ",,e+,,h ,,e+,,h ,,e+,,h | ,,c+,,g ,,c+,,g ,,c+,,g | ,,c+,,g ,,c+,,g ,,c+,,g | ,,g+,d ,,g+,d ,,g+,d | " +
             ",,g+,d ,,g+,d ,,g+,d | ,,a+,e ,,a+,e ,,a+,e | ,,e+,,h ,,e+,,h ,,e+,,h | ,,a+,e ,,a+,e ,,a+,e | " +
             ",,a+,e2",
      dazu: ["Das alte Lied als dunkle Rockballade: In der Strophe zerlegt die linke Hand jeden Akkord in Achteln (Grundton, Quinte, Oktave), im Refrain „Greensleeves was all my joy“ schlägt sie Quinten auf jedem Schlag, wie eine verzerrte Gitarre.",
             "Das Gis ist der Leitton von a-Moll; es macht die Melodie so wehmütig. Mit Pedal in der Strophe, ohne Pedal im Refrain."] },
    { id: "kl_rockbass", titel: "Rock-Begleitung für die linke Hand", von: "Übung", art: "technik", stufe: 2, takt: "4/4", tonart: "Am", tempo: 100, nur: "klavier",
      noten: "[Am] a+c'+e'4 | [F] a+c'+f'4 | [C] g+c'+e'4 | [G] g+h+d'4 | " +
             "[Am] a+c'+e'4 | [F] a+c'+f'4 | [C] g+c'+e'4 | [G] g+h+d'4 | " +
             "[Am] a+c'+e'4 | [F] a+c'+f'4 | [C] g+c'+e'4 | [G] g+h+d'4 | " +
             "[Am] a+c'+e'4 | [F] a+c'+f'4 | [C] g+c'+e'4 | [G] g+h+d'4 | " +
             "[Am] a+c'+e'4",
      links: ",,a/ ,,a/ ,,a/ ,,a/ ,,a/ ,,a/ ,,a/ ,,a/ | ,,f/ ,,f/ ,,f/ ,,f/ ,,f/ ,,f/ ,,f/ ,,f/ | ,c/ ,c/ ,c/ ,c/ ,c/ ,c/ ,c/ ,c/ | ,,g/ ,,g/ ,,g/ ,,g/ ,,g/ ,,g/ ,,g/ ,,g/ | " +
             ",,a/ ,a/ ,,a/ ,a/ ,,a/ ,a/ ,,a/ ,a/ | ,,f/ ,f/ ,,f/ ,f/ ,,f/ ,f/ ,,f/ ,f/ | ,,c/ ,c/ ,,c/ ,c/ ,,c/ ,c/ ,,c/ ,c/ | ,,g/ ,g/ ,,g/ ,g/ ,,g/ ,g/ ,,g/ ,g/ | " +
             ",,a+,e ,,a+,e ,,a+,e ,,a+,e | ,,f+,c ,,f+,c ,,f+,c ,,f+,c | ,c+,g ,c+,g ,c+,g ,c+,g | ,,g+,d ,,g+,d ,,g+,d ,,g+,d | " +
             ",,a+,e/ ,,a+,e/ ,,a+,fis/ ,,a+,fis/ ,,a+,e/ ,,a+,e/ ,,a+,fis/ ,,a+,fis/ | ,,f+,c/ ,,f+,c/ ,,f+,d/ ,,f+,d/ ,,f+,c/ ,,f+,c/ ,,f+,d/ ,,f+,d/ | ,c+,g/ ,c+,g/ ,c+,a/ ,c+,a/ ,c+,g/ ,c+,g/ ,c+,a/ ,c+,a/ | ,,g+,d/ ,,g+,d/ ,,g+,e/ ,,g+,e/ ,,g+,d/ ,,g+,d/ ,,g+,e/ ,,g+,e/ | " +
             ",,a+,e4",
      dazu: ["Vier Begleitungen aus den Rockstücken der Sammlung, je vier Takte über a-Moll – F – C – G; rechts liegt nur der Akkord. Takt 1 bis 4: Pump (Achtel auf dem Grundton). Takt 5 bis 8: springende Oktaven. Takt 9 bis 12: Quinten auf jedem Schlag (Powerchord). Takt 13 bis 16: Rock ’n’ Roll (Quinte, dann Sexte).",
             "Jede Begleitung zuerst langsam, bis sie ohne Hinsehen läuft; dann das Stück dazu nehmen, in dem sie vorkommt: Erster Rock, Punkrock, Garagenrock, When the Saints."] },
    // ---------- dritte Runde: weitere Lieder mit wenigen Akkorden, zwei klassische Themen ----------
    { id: "skip", titel: "Skip to My Lou", von: "Tanzlied aus den USA, 19. Jh.", art: "kinder", stufe: 1, takt: "4/4", tonart: "C", tempo: 112,
      noten: "[C] e e c c | e e g2 | [G7] d d ,h ,h | d d f2 | [C] e e c c | e e g2 | [G7] d e/ f/ e d | [C] c2 c2",
      text: ["[C]Lost my partner, what’ll I do? [G7]Lost my partner, what’ll I do?", "[C]Lost my partner, what’ll I do? [G7]Skip to my Lou, my [C]darling.",
             "[C]Lou, Lou, skip to my Lou, [G7]Lou, Lou, skip to my Lou,", "[C]Lou, Lou, skip to my Lou, [G7]skip to my Lou, my [C]darling."],
      dazu: ["Zwei Akkorde reichen: C und G7, jeder bleibt zwei Takte liegen. Der Kehrvers („Lou, Lou“) hat dieselbe Melodie wie die Strophe."] },
    { id: "oldman", titel: "This Old Man", von: "Zähllied aus England, überliefert", art: "kinder", stufe: 1, takt: "4/4", tonart: "C", tempo: 108,
      noten: "[C] g e g2 | g e g2 | [F] a g f e | [G7] d e f e/ f/ | [C] g c c/ c/ c | c/ d/ e/ f/ g2 | [G7] g d d f | [C] e d c2",
      text: ["[C]This old man, he played one,", "[F]he played knick-knack [G7]on my thumb,", "with a [C]knick-knack paddywhack, give a dog a bone,", "[G7]this old man came [C]rolling home."] },
    { id: "avignon", titel: "Sur le pont d’Avignon", von: "Volkslied aus Frankreich", art: "welt", stufe: 1, takt: "2/4", tonart: "C", tempo: 100,
      noten: "[C] c/ c/ c | [G7] d/ d/ d | [C] e/ f/ g/ c/ | [G7] ,h/ c/ d/ ,g/ | [C] c/ c/ c | [G7] d/ d/ d | [C] e/ f/ g/ c/ | [G7] d/ ,h/ [C] c",
      text: ["[C]Sur le pont [G7]d’Avignon, [C]l’on y danse, [G7]l’on y danse,", "[C]sur le pont [G7]d’Avignon, [C]l’on y danse [G7]tous en [C]rond."] },
    { id: "wenceslas", titel: "Good King Wenceslas", von: "Melodie aus der Sammlung Piae Cantiones 1582, Text John Mason Neale 1853", art: "weihnacht", stufe: 1, takt: "4/4", tonart: "C", tempo: 108,
      noten: "[C] c c c d | c c ,g2 | [F] ,a ,g [G7] ,a ,h | [C] c2 c2 | [C] c c c d | c c ,g2 | [F] ,a ,g [G7] ,a ,h | [C] c2 c2 | " +
             "[C] g f e d | [G7] e d [C] c2 | [F] ,a ,g [G7] ,a ,h | [C] c2 c2 | [C] ,g ,g [G7] ,a ,h | [C] c c [G7] d2 | [C] g f e d | [C] c2 [F] f2 | [C] c4",
      text: ["[C]Good King Wenceslas looked out [F]on the [G7]feast of [C]Stephen,", "[C]when the snow lay round about, [F]deep and [G7]crisp and [C]even.",
             "[C]Brightly shone the [G7]moon that [C]night, [F]though the [G7]frost was [C]cruel,", "[C]when a [G7]poor man [C]came in [G7]sight, [C]gath’ring winter [F]fu[C]el."] },
    { id: "augustin", titel: "O du lieber Augustin", von: "Volkslied aus Wien, um 1800", art: "volk", stufe: 2, takt: "3/4", tonart: "C", tempo: 126,
      noten: "[C] g1.5 a/ g/ f/ | e c c | [G7] d ,g ,g | [C] e c c | [C] g1.5 a/ g/ f/ | e c c | [G7] d ,g ,g | [C] c3 | " +
             "[G7] d ,g ,g | [C] e c c | [G7] d ,g ,g | [C] e c c | [C] g1.5 a/ g/ f/ | e c c | [G7] d ,g ,g | [C] c3",
      text: ["[C]O du lieber Augustin, [G7]Augustin, [C]Augustin,", "[C]o du lieber Augustin, [G7]alles ist [C]hin.",
             "[G7]Geld ist weg, [C]Mäd’l ist weg, [G7]alles weg, [C]alles weg,", "[C]o du lieber Augustin, [G7]alles ist [C]hin."],
      dazu: ["Ein Walzer mit zwei Akkorden. Auf der Gitarre: Basston auf die Eins, dann zweimal leicht über die hohen Saiten (hm – ta – ta)."] },
    { id: "row", titel: "Row, Row, Row Your Boat", von: "Kanon aus den USA, 1852", art: "kinder", stufe: 2, takt: "6/8", tonart: "C", tempo: 96,
      noten: "[C] c1.5 c1.5 | c d/ e1.5 | e d/ e f/ | g3 | c'/ c'/ c'/ g/ g/ g/ | e/ e/ e/ c/ c/ c/ | [G7] g f/ e d/ | [C] c3",
      text: ["[C]Row, row, row your boat gently down the stream,", "merrily, merrily, merrily, merrily, [G7]life is but a [C]dream."],
      dazu: ["Als Kanon: Die zweite Stimme beginnt von vorn, wenn die erste bei „gently“ (Takt 3) angekommen ist."] },
    { id: "largo", titel: "Largo (aus der Sinfonie „Aus der Neuen Welt“)", von: "Antonín Dvořák 1893", art: "klassik", stufe: 2, takt: "4/4", tonart: "C", tempo: 60,
      noten: "[C] e1.5 g/ g2 | [Am] e1.5 d/ c2 | [G] d1.5 e/ g1.5 e/ | d4 | [C] e1.5 g/ g2 | [Am] e1.5 d/ c2 | [G] d1.5 e/ d1.5 c/ | [C] c4 | " +
             "[Am] a1.5 c'/ c'2 | h1.5 g/ a2 | a1.5 c'/ [G] h1.5 g/ | [Am] a4 | [C] e1.5 g/ g2 | [Am] e1.5 d/ c2 | [G] d1.5 e/ d1.5 c/ | [C] c4",
      dazu: ["Das Thema des langsamen Satzes, im Original in Des-Dur, hier in C-Dur. Ruhig und gebunden spielen; die Melodie kommt mit fünf Tönen aus (C D E G A)."] },
    { id: "pauke", titel: "Sinfonie mit dem Paukenschlag (Thema)", von: "Joseph Haydn 1791", art: "klassik", stufe: 2, takt: "2/4", tonart: "C", tempo: 100,
      noten: "[C] c/ c/ e/ e/ | g/ g/ e | [G7] f/ f/ d/ d/ | ,h/ ,h/ ,g | [C] c/ c/ e/ e/ | g/ g/ e | [D7] c'/ c'/ fis/ fis/ | [G] g r | " +
             "[C] c/ c/ e/ e/ | g/ g/ e | [G7] f/ f/ d/ d/ | ,h/ ,h/ ,g | [C] c/ c/ e/ e/ | g/ g/ e | [D7] c'/ c'/ fis/ fis/ | [G] ,h+d+g r",
      dazu: ["Im Konzert spielt das Orchester das Thema leise und beim zweiten Mal noch leiser, und setzt dann auf den letzten Ton einen lauten Schlag mit der Pauke. Die Achtel kurz und leicht spielen."] },
    { id: "schtschedryk", titel: "Schtschedryk (Carol of the Bells)", titel2: "Щедрик", von: "Mykola Leontowytsch 1916, nach einem alten Neujahrslied aus der Ukraine", art: "weihnacht", stufe: 2, takt: "3/4", tonart: "Am", tempo: 132,
      noten: "[Am] c' h/ c'/ a | c' h/ c'/ a | c' h/ c'/ a | c' h/ c'/ a | [Am] c' h/ c'/ a | [G] c' h/ c'/ a | [F] c' h/ c'/ a | [Em] c' h/ c'/ a | " +
             "[Am] e' d'/ e'/ c' | [G] e' d'/ e'/ c' | [F] e' d'/ e'/ c' | [Em] e' d'/ e'/ c' | [F] a' g'/ a'/ f' | a' g'/ a'/ f' | [Dm] a' g'/ a'/ f' | a' g'/ a'/ f' | " +
             "[Dm] a' a'/ a'/ g'/ f'/ | [Am] e' e'/ e'/ d'/ c'/ | [E7] d' d'/ d'/ e'/ d'/ | [Am] a a/ a/ a | [Am] c' h/ c'/ a | [Em] c' h/ c'/ a | [Am] a3",
      dazu: ["Ein Motiv aus vier Tönen trägt das ganze Stück; es wandert zweimal eine Stufe höher und kehrt am Ende zurück. Darunter steigt der Bass Ton für Ton ab. Weltbekannt wurde das Lied mit englischem Text als „Carol of the Bells“. Hier in a-Moll, gekürzt."] },
    // ---------- Uebungen: eigene Stuecke fuer Technik und Begleitung ----------
    { id: "zwei", titel: "Zwei Griffe: Am und Em", von: "Übungsstück", art: "technik", stufe: 1, takt: "4/4", tonart: "Am", tempo: 92,
      noten: "[Am] a2 c' e' | [Em] h2 g2 | [Am] a c' e' c' | [Em] h4 | [Am] e'2 c' a | [Em] h2 g2 | h g e g | [Am] a4",
      dazu: ["Zum Begleiten mit den ersten zwei Griffen: je Takt ein Griff, vier ruhige Abschläge. ▶ spielt die Melodie, du schlägst die Griffe dazu. Am Klavier greift die linke Hand dazu Quinten."] },
    { id: "ue_leer", titel: "Leere Saiten", von: "Übung", art: "technik", stufe: 1, takt: "4/4", tonart: "C", tempo: 80, nur: "gitarre",
      noten: ",e ,e ,e ,e | ,a ,a ,a ,a | d d d d | g g g g | h h h h | e' e' e' e' | e' h g d | ,a2 ,e2",
      dazu: ["Von der dicksten zur dünnsten Saite: E – A – D – G – H – e. Merksatz: Eine alte Dame geht Hering essen. Nichts greifen, nur anschlagen und die Namen mitsprechen."] },
    { id: "ue_wechsel", titel: "Wechselschlag auf leeren Saiten", von: "Übung", art: "technik", stufe: 1, takt: "4/4", tonart: "C", tempo: 80, nur: "gitarre",
      noten: ",e/ ,e/ ,e/ ,e/ ,e/ ,e/ ,e/ ,e/ | ,a/ ,a/ ,a/ ,a/ ,a/ ,a/ ,a/ ,a/ | d/ d/ d/ d/ d/ d/ d/ d/ | g/ g/ g/ g/ g/ g/ g/ g/ | h/ h/ h/ h/ h/ h/ h/ h/ | e'/ e'/ e'/ e'/ e'/ e'/ e'/ e'/ | " +
             "e'/ e'/ h/ h/ g/ g/ d/ d/ | ,a/ ,a/ ,e/ ,e/ ,e2",
      dazu: ["Mit dem Plektrum abwechselnd nach unten (auf die Zahl) und nach oben (auf „und“) anschlagen: ab – auf – ab – auf. Die Hand schwingt gleichmäßig weiter, auch beim Wechsel auf die nächste Saite."] },
    { id: "ue_cdur", titel: "C-Dur-Tonleiter in der ersten Lage", von: "Übung", art: "technik", stufe: 1, takt: "4/4", tonart: "C", tempo: 80, nur: "gitarre",
      noten: "c d e f | g a h c' | c' h a g | f e d c | c4",
      dazu: ["Die acht Töne von C bis C: A-Saite 3. Bund, D-Saite leer – 2 – 3, G-Saite leer – 2, H-Saite leer – 1. Der Finger entspricht dem Bund (1. Bund Zeigefinger, 2. Bund Mittelfinger, 3. Bund Ringfinger). Auf und ab spielen und die Namen mitsprechen."] },
    { id: "ue_spinne", titel: "Spinne: Finger 1 – 2 – 3 – 4", von: "Übung", art: "technik", stufe: 2, takt: "4/4", tonart: "C", tempo: 72, nur: "gitarre", lage: 1,
      noten: ",f ,fis ,g ,gis | ,b ,h c cis | dis e f fis | gis a b h | c' cis' d' dis' | f' fis' g' gis' | gis' g' fis' f' | dis' d' cis' c' | h b a gis | fis f e dis | cis c ,h ,b | ,gis ,g ,fis ,f",
      dazu: ["Ein Finger je Bund: Zeigefinger 1. Bund, Mittelfinger 2., Ringfinger 3., kleiner Finger 4. Bund, Saite für Saite hinauf und wieder zurück. Die Finger bleiben nah an den Saiten. Langsam und gleichmäßig; die Übung wärmt auf und macht die Finger voneinander unabhängig."] },
    { id: "ue_gdur", titel: "G-Dur-Tonleiter über zwei Oktaven", von: "Übung", art: "technik", stufe: 2, takt: "4/4", tonart: "G", tempo: 84, nur: "gitarre",
      noten: ",g ,a ,h c | d e fis g | a h c' d' | e' fis' g'2 | g' fis' e' d' | c' h a g | fis e d c | ,h ,a ,g2",
      dazu: ["Von der tiefen E-Saite (3. Bund) bis zur hohen e-Saite (3. Bund), alles in der ersten Lage. Das eine Kreuz am Anfang heißt: jedes F ist ein Fis (D-Saite 4. Bund, e-Saite 2. Bund)."] },
    { id: "ue_pent_e", titel: "e-Moll-Pentatonik, offene Lage", von: "Übung", art: "technik", stufe: 2, takt: "4/4", tonart: "Em", tempo: 84, nur: "gitarre",
      noten: ",e ,g ,a ,h | d e g a | h d' e' g' | g' e' d' h | a g e d | ,h ,a ,g ,e",
      dazu: ["Fünf Töne (E G A H D), auf jeder Saite zwei: die leere Saite und der 2. oder 3. Bund. Aus dieser Tonleiter bestehen unzählige Soli in Rock und Blues. Erst auf und ab, dann frei damit spielen: Jeder dieser Töne passt über e-Moll."] },
    { id: "ue_pent_a", titel: "a-Moll-Pentatonik in der 5. Lage", von: "Übung", art: "technik", stufe: 3, takt: "4/4", tonart: "Am", tempo: 84, nur: "gitarre", lage: 5,
      noten: ",a c d e | g a c' d' | e' g' a' c'' | c'' a' g' e' | d' c' a g | e d c ,a",
      dazu: ["Dasselbe Muster wie die e-Moll-Pentatonik, um fünf Bünde verschoben: Der Zeigefinger liegt im 5. Bund und bleibt dort; Ringfinger (7. Bund) oder kleiner Finger (8. Bund) greifen den zweiten Ton jeder Saite. Das bekannteste Griffmuster für Soli."] },
    { id: "ue_blues", titel: "Blues-Tonleiter in A, 5. Lage", von: "Übung", art: "technik", stufe: 3, takt: "4/4", tonart: "Am", tempo: 84, nur: "gitarre", lage: 5,
      noten: ",a c d dis | e g a c' | d' dis' e' g' | a'4 | a' g' e' dis' | d' c' a g | e dis d c | ,a4",
      dazu: ["Die a-Moll-Pentatonik mit einem Zusatzton, dem Dis (die „Blue Note“): A-Saite 6. Bund und G-Saite 8. Bund. Passt über den Blues in A unter den Liedern."] },
    { id: "kl_fuenf", titel: "Fünf Finger, beide Hände", von: "Übung", art: "technik", stufe: 1, takt: "4/4", tonart: "C", tempo: 80, nur: "klavier",
      noten: "c d e f | g f e d | c e g e | c4",
      dazu: ["Jeder Finger hat seine Taste. Rechts liegt der Daumen auf dem c′, links der kleine Finger auf dem c darunter. Beide Hände spielen dasselbe, eine Oktave auseinander. Erst jede Hand allein, dann zusammen."] },
    { id: "kl_quinten", titel: "Quinten in der linken Hand", von: "Übung", art: "technik", stufe: 1, takt: "4/4", tonart: "C", tempo: 84, nur: "klavier",
      noten: "[C] e2 g2 | e d c2 | [F] f2 a2 | [C] g4 | [G] h2 g2 | [C] e d c2",
      dazu: ["Die linke Hand greift zwei Töne im Abstand einer Quinte (kleiner Finger und Daumen) und lässt sie den ganzen Takt liegen. So klingt eine Begleitung schon voll, ganz ohne Dreiklang."] },
    { id: "kl_tonleiter", titel: "C-Dur-Tonleiter, rechte Hand", von: "Übung", art: "technik", stufe: 1, takt: "4/4", tonart: "C", tempo: 80, nur: "klavier",
      noten: "c d e f | g a h c' | c' h a g | f e d c | c4",
      dazu: ["Fingersatz aufwärts: 1 – 2 – 3, dann der Daumen unter dem Mittelfinger hindurch auf das F, weiter 1 – 2 – 3 – 4 – 5. Abwärts 5 – 4 – 3 – 2 – 1, dann der Mittelfinger über den Daumen auf das E, weiter 3 – 2 – 1."] },
    // ---------- vierte Runde: Klavierstuecke mit beiden Haenden, die linke Hand wie im Original (Unterrichtsstuecke fuer Stufe 3 und 4) ----------
    { id: "menuett_g", titel: "Menuett in g-Moll", von: "Christian Petzold, um 1725 (aus dem Notenbüchlein für Anna Magdalena Bach)", art: "klassik", stufe: 3, takt: "3/4", tonart: "Gm", tempo: 100,
      noten: "b' a' g' | a' d' d' | g' g/ a/ b/ c'/ | d'3 | " +
             "es' f'/ es'/ d'/ c'/ | d' es'/ d'/ c'/ b/ | c' d'/ c'/ b/ c'/ | a3 | " +
             "b' a' g' | a' d' d' | g' g/ a/ b/ c'/ | d'3 | " +
             "f' g'/ f'/ es'/ d'/ | es' f'/ es'/ d'/ c'/ | d' g' c' | d+f+b3 | " +
             "d' b/ c'/ d'/ e'/ | f' g' a' | b' g'/ a'/ b'/ g'/ | a' g'/ a'/ f' | " +
             "f/ g/ a/ b/ c'/ d'/ | es' d' c' | f' b a | b3 | " +
             "g d'/ c'/ d' | g es'/ d'/ es' | g/ d'/ fis/ c'/ g/ b/ | a2 r | " +
             "d/ e/ fis/ g/ a/ b/ | c' b a | b/ c'// d'// g fis | ,b+d+g3",
      links: ",g3 | ,f3 | ,es3 | ,d d/ c/ ,b/ ,a/ | " +
             ",g+,b2 ,a | ,b2 ,g | ,a ,fis ,g | ,d d/ c/ ,b/ ,a/ | " +
             ",g3 | ,f3 | ,es3 | ,d d/ c/ ,h/ ,a/ | " +
             ",h+d2 ,g | c ,a ,f | ,b ,es ,f+,a | ,b ,,b2 | " +
             ",b3 | ,a ,g ,f | ,g ,e ,c | ,f2 r | " +
             ",a ,g ,f | ,g ,f ,es | ,d ,es ,f | ,,b d c | " +
             ",h+d3 | c3 | ,b ,a ,g | d ,a/ ,g/ ,fis/ ,e/ | " +
             ",d2 r | ,es ,d ,c | ,,b ,c ,d | ,g ,,g2",
      dazu: ["Das Gegenstück zum Menuett in G-Dur; im Notenbüchlein stehen beide hintereinander. Beide Teile werden im Original wiederholt, die Verzierungen sind weggelassen."] },
    { id: "musette", titel: "Musette in D-Dur", von: "aus dem Notenbüchlein für Anna Magdalena Bach, 1725 (BWV Anh. 126)", art: "klassik", stufe: 3, takt: "2/4", tonart: "D", tempo: 88,
      noten: "a' g'// fis'// e'// d'// | a' g'// fis'// e'// d'// | fis// g// a/ g/ fis/ | e/ a/ fis/ d/ | " +
             "a' g'// fis'// e'// d'// | a' g'// fis'// e'// d'// | fis// g// a/ g/ fis/ | e/ a/ d | " +
             "cis'// d'// e'/ cis'// d'// e'/ | a'/ e'/ e' | a'/ e'/ a'/ e'/ | d'// cis'// h// a// h/ e/ | " +
             "e'/ dis'/ e/ d'/~ | d'/ cis'/ a'/ gis'/ | e'/ dis'/ e/ d'/~ | d'/ cis'/ a'/ gis'/ | " +
             "e'// dis'// cis'// dis'// e'// dis'// cis'// dis'// | e'/ gis/ a/ d'/ | cis'// d'// e'/ a/ d/ | cis// d// e/ ,a | " +
             "a' g'// fis'// e'// d'// | a' g'// fis'// e'// d'// | fis// g// a/ g/ fis/ | e/ a/ fis/ d/ | " +
             "a' g'// fis'// e'// d'// | a' g'// fis'// e'// d'// | fis// g// a/ g/ fis/ | e/ a/ d",
      links: ",,d/ ,d/ ,,d/ ,d/ | ,,d/ ,d/ ,,d/ ,d/ | ,fis// ,g// ,a/ ,g/ ,fis/ | ,e/ ,a/ ,fis/ ,d/ | " +
             ",,d/ ,d/ ,,d/ ,d/ | ,,d/ ,d/ ,,d/ ,d/ | ,fis// ,g// ,a/ ,g/ ,fis/ | ,e/ ,a/ ,d | " +
             ",,a/ ,a/ ,,a/ ,a/ | ,,a/ ,a/ ,,a/ ,a/ | ,,a/ ,a/ ,,a/ ,a/ | ,,a/ ,a/ ,,e/ ,e/ | " +
             ",,e/ ,e/ ,,e/ ,e/ | ,,e/ ,e/ ,,e/ ,e/ | ,,e/ ,e/ ,,e/ ,e/ | ,,e/ ,e/ ,,e/ ,e/ | " +
             ",,e/ ,e/ ,,e/ ,e/ | ,,e/ ,d/ ,cis/ ,d/ | ,e ,,a/ ,d/ | ,cis// ,d// ,e/ ,,a | " +
             ",,d/ ,d/ ,,d/ ,d/ | ,,d/ ,d/ ,,d/ ,d/ | ,fis// ,g// ,a/ ,g/ ,fis/ | ,e/ ,a/ ,fis/ ,d/ | " +
             ",,d/ ,d/ ,,d/ ,d/ | ,,d/ ,d/ ,,d/ ,d/ | ,fis// ,g// ,a/ ,g/ ,fis/ | ,e/ ,a/ ,d",
      dazu: ["Musette heißt Dudelsack: Die linke Hand springt in Oktaven auf einem Ton wie dessen Bordun. Aufbau A – B – A, hier ausgeschrieben."] },
    { id: "schumann_melodie", titel: "Melodie (Album für die Jugend Nr. 1)", von: "Robert Schumann 1848", art: "klassik", stufe: 3, takt: "4/4", tonart: "C", tempo: 84, linksViolin: true,
      noten: "e' d' c' h | a/ c'/ h/ d'/ c' g | g' f' e' c' | h fis+a g r | " +
             "d' c' h r | f' e' d' r | a' g' f' e' | d'/ f'/ e'/ g'/ f'1.5 d'/ | " +
             "c'+e' d' c' h | a/ c'/ h/ d'/ c' g | a' g' h+f' c'+e' | d'/ f'/ h/ d'/ c' r | " +
             "d' c' h r | f' e' d' r | a' g' f' e' | d'/ f'/ e'/ g'/ f'1.5 d'/ | " +
             "c'+e' d' c' h | a/ c'/ h/ d'/ c' g | a' g' h+f' c'+e' | d'/ f'/ h/ d'/ c' r",
      links: "c/ g/ f/ g/ e/ g/ c/ e/ | f/ d/ g/ f/ e/ f/ e/ d/ | e/ g/ d/ g/ c/ g/ e/ g/ | d/ g/ c/ d/ ,h/ d/ ,g | " +
             "f/ g/ e/ g/ d/ g/ fis/ g/ | d/ g/ c/ g/ ,h/ g/ fis/ g/ | f/ g/ e/ g/ d/ g/ c/ g/ | ,h/ g/ c/ cis/ d g | " +
             "c/ g/ f/ g/ e/ g/ c/ e/ | f/ d/ g/ f/ e/ f/ e/ c/ | f/ c'/ e/ c'/ d/ g/ c/ g/ | f/ a/ g/ f/ e/ g/ c/ e/ | " +
             "f/ g/ e/ g/ d/ g/ fis/ g/ | d/ g/ c/ g/ ,h/ g/ fis/ g/ | f/ g/ e/ g/ d/ g/ c/ g/ | ,h/ g/ c/ cis/ d g | " +
             "c/ g/ f/ g/ e/ g/ c/ e/ | f/ d/ g/ f/ e/ f/ e/ c/ | f/ c'/ e/ c'/ d/ g/ c/ g/ | f/ a/ g/ f/ e/ g/ c",
      dazu: ["Die linke Hand steht wie im Original im Violinschlüssel: Beide Hände liegen dicht beieinander. Die ersten vier Takte werden im Original wiederholt."] },
    { id: "soldatenmarsch", titel: "Soldatenmarsch (Album für die Jugend Nr. 2)", von: "Robert Schumann 1848", art: "klassik", stufe: 3, takt: "2/4", tonart: "G", tempo: 100,
      noten: "g+h/. g+c'// g+d'/ r/ | g+e'/ r/ g+d'/ r/ | fis+c'/ r/ g+h/ r/ | fis+a/ r/ g/ r/ | " +
             "g+h/. g+c'// g+d'/ r/ | g+e'/ r/ g+d'/ r/ | e'+g'/ r/ d'+fis'/ r/ | cis'+e'/ r/ d'/ r/ | " +
             "g+h/. g+c'// g+d'/ r/ | g+e'/ r/ g+d'/ r/ | fis+c'/ r/ g+h/ r/ | fis+a/ r/ g/ r/ | " +
             "g+h/. g+c'// g+d'/ r/ | g+e'/ r/ g+d'/ r/ | e'+g'/ r/ d'+fis'/ r/ | cis'+e'/ r/ d'/ r/ | " +
             "d/. e// fis | e d | fis+e'/ r/ g+d'/ r/ | a+c'/ r/ g+h/ r/ | " +
             "d+fis+a/. e// fis | e d | a+c'/ r/ g+h/ r/ | fis+a/ r/ g+h/ r/ | " +
             "g+h/. g+c'// g+d'/ r/ | g+e'/ r/ g+d'/ r/ | fis+c'/ r/ g+h/ r/ | fis+a/ r/ g/ r/ | " +
             "c/. d// e | d c | d a+d'+fis'/ r/ | h+d'+g'/ r/ r",
      links: ",g/. ,a// ,h/ r/ | c/ r/ ,h/ r/ | ,a/ r/ ,g/ r/ | ,d+c/ r/ ,g+,h/ r/ | " +
             ",g/. ,a// ,h/ r/ | c/ r/ ,h/ r/ | cis/ r/ d/ r/ | ,a+g/ r/ d+fis/ r/ | " +
             ",g/. ,a// ,h/ r/ | c/ r/ ,h/ r/ | ,a/ r/ ,g/ r/ | ,d+c/ r/ ,g+,h/ r/ | " +
             ",g/. ,a// ,h/ r/ | c/ r/ ,h/ r/ | cis/ r/ d/ r/ | ,a+g/ r/ d+fis/ r/ | " +
             ",d/. ,e// ,fis | ,e ,d | c/ r/ ,h/ r/ | ,fis+d/ r/ ,g+d/ r/ | " +
             ",d/. ,e// ,fis | ,e ,d | ,fis+d/ r/ ,g+d/ r/ | ,d+d/ r/ ,g+d/ r/ | " +
             ",g/. ,a// ,h/ r/ | c/ r/ ,h/ r/ | ,a/ r/ ,g/ r/ | ,d+c/ r/ ,g+,h/ r/ | " +
             ",c/. ,d// ,e | ,d ,c | ,d d/ r/ | ,g/ r/ r",
      dazu: ["Munter und straff: Alle Achtel kurz, die Pausen genau einhalten. Der zweite Teil (ab Takt 17) wird im Original wiederholt."] },
    { id: "candeur", titel: "Aufrichtigkeit (La Candeur), op. 100 Nr. 1", von: "Friedrich Burgmüller 1851", art: "klassik", stufe: 3, takt: "4/4", tonart: "C", tempo: 108,
      noten: "g'/ e'/ d'/ c'/ g'/ e'/ d'/ c'/ | c''/ a'/ g'/ f'/ c''/ a'/ g'/ f'/ | g'/ e'/ d'/ c'/ h/ c'/ e'/ f'/ | g'/ e'/ d'/ c'/ h/ c'/ d'/ e'/ | " +
             "g'/ f'/ e'/ d'/ g'/ f'/ e'/ d'/ | f'/ e'/ d'/ c'/ f'/ e'/ d'/ c'/ | h/ a/ c'/ h/ d'/ c'/ h/ a/ | g/ h/ c'/ d'/ g r | " +
             "f'/ d'/ c'/ h/ f'/ d'/ c'/ h/ | c'+e'4 | f'/ d'/ c'/ h/ f'/ d'/ c'/ h/ | c'+e'4 | " +
             "g'2 fis'2 | a'/ g'/ c'/ d'/ f'/ e'/ g/ a/ | c'/ h/ g/ a/ c'/ h/ e'/ d'/ | c'/ h/ c'/ d'/ e'/ f'/ g'/ c'/ | " +
             "f'/ d'/ c'/ h/ f'/ d'/ c'/ h/ | c'/ h/ c'/ d'/ e'/ f'/ g'/ c'/ | f'/ d'/ c'/ h/ f'/ d'/ c'/ h/ | c' r r2 | " +
             "g+c'+e'2 r2 | e+c'4",
      links: ",c+,e+,g4 | ,c+,f+,a4 | ,c+,e+,g4~ | ,c+,e+,g4 | " +
             ",,h+,f+,g4 | ,c+,e+,g4 | ,d+,fis+c4 | ,g+,h3 r | " +
             ",g/ ,h/ c/ d/ ,g/ ,h/ c/ d/ | ,g/ ,a/ ,h/ c/ d/ c/ e/ c/ | ,g/ ,h/ c/ d/ ,g/ ,h/ c/ d/ | ,g/ ,a/ ,h/ c/ d/ c/ e/ c/ | " +
             ",a2 ,a+c2 | ,g+c+e4 | ,g+f2 ,g+f2 | c+e2 r2 | " +
             "c+f+as2 c+f+as2 | c+e+g4 | c+f+as2 c+f+as2 | c+e+g r ,c/ ,e/ ,f/ ,g/ | " +
             ",c2 ,c/ ,e/ ,f/ ,g/ | ,c+,g4",
      dazu: ["Die erste der 25 leichten Etüden: gleichmäßige, gebundene Achtel in der rechten Hand, links liegende Akkorde. Beide Teile werden im Original wiederholt; in Takt 13 ist die Mittelstimme weggelassen."] },
    { id: "gymnopedie", titel: "Gymnopédie Nr. 1", von: "Erik Satie 1888", art: "klassik", stufe: 3, takt: "3/4", tonart: "D", tempo: 72,
      noten: "r3 | r3 | r3 | r3 | r fis' a' | g' fis' cis' | h cis' d' | a3 | " +
             "fis3~ | fis3~ | fis3~ | fis3 | r fis' a' | g' fis' cis' | h cis' d' | a3 | " +
             "cis'3 | fis'3 | e3~ | e3~ | e3 | a h c' | e' d' h | d' c' h | " +
             "d'3~ | d'2 d' | e' f' g' | a' c' d' | e' d' h | d'3~ | d'2 d' | g'3 | " +
             "fis'3 | h a h | cis' d' e' | cis' d' e' | fis3 | c+e+a+c'3 | d+fis+a+d'3 | r3 | " +
             "r3 | r3 | r3 | r fis' a' | g' fis' cis' | h cis' d' | a3 | fis3~ | " +
             "fis3~ | fis3~ | fis3 | r fis' a' | g' fis' cis' | h cis' d' | a3 | cis'3 | " +
             "fis'3 | e3~ | e3~ | e3 | a h c' | e' d' h | d' c' h | d'3~ | " +
             "d'2 d' | e' f' g' | a' c' d' | e' d' h | d'3~ | d'2 d' | g'3 | f'3 | " +
             "h c' f' | e' d' c' | e' d' c' | f3 | c+e+a+c'3 | d+f+a+d'3",
      links: ",,g ,h+d+fis2 | ,,d ,a+cis+fis2 | ,,g ,h+d+fis2 | ,,d ,a+cis+fis2 | ,,g ,h+d+fis2 | ,,d ,a+cis+fis2 | ,,g ,h+d+fis2 | ,,d ,a+cis+fis2 | " +
             ",,g ,h+d+fis2 | ,,d ,a+cis+fis2 | ,,g ,h+d+fis2 | ,,d ,a+cis+fis2 | ,,g ,h+d+fis2 | ,,d ,a+cis+fis2 | ,,g ,h+d+fis2 | ,,d ,a+cis+fis2 | " +
             ",,fis ,a+cis+fis2 | ,,,h ,h+d+fis2 | ,,e ,g+,h2 | ,,e ,h+d+g2 | ,,d ,f+,a+d2 | ,,,a ,a+c+e2 | ,,d ,g+,h+e2 | ,,d ,g+,h+e2 | " +
             ",,d ,c+,e+,a2 | ,,d ,c+,fis+,a2 | ,,d ,a+c+f2 | ,,d ,a+c+e2 | ,,d ,g+,h+e2 | ,,d ,c+,e+,a2 | ,,d ,c+,fis+,a2 | ,,e ,h+e+g2 | " +
             ",,fis ,a+cis+fis2 | ,,,h ,h+d+fis2 | ,,e cis+e+a2 | ,,e ,a+cis+fis2 | ,,e ,a+d ,h+d+g | ,,a+,g3 | ,,d+,,a+,d3 | ,,g ,h+d+fis2 | " +
             ",,d ,a+cis+fis2 | ,,g ,h+d+fis2 | ,,d ,a+cis+fis2 | ,,g ,h+d+fis2 | ,,d ,a+cis+fis2 | ,,g ,h+d+fis2 | ,,d ,a+cis+fis2 | ,,g ,h+d+fis2 | " +
             ",,d ,a+cis+fis2 | ,,g ,h+d+fis2 | ,,d ,a+cis+fis2 | ,,g ,h+d+fis2 | ,,d ,a+cis+fis2 | ,,g ,h+d+fis2 | ,,d ,a+cis+fis2 | ,,fis ,a+cis+fis2 | " +
             ",,,h ,h+d+fis2 | ,,e ,g+,h2 | ,,e ,h+d+g2 | ,,d ,f+,a+d2 | ,,,a ,a+c+e2 | ,,d ,g+,h+e2 | ,,d ,g+,h+e2 | ,,d ,c+,e+,a2 | " +
             ",,d ,c+,fis+,a2 | ,,d ,a+c+f2 | ,,d ,a+c+e2 | ,,d ,g+,h+e2 | ,,d ,c+,e+,a2 | ,,d ,c+,fis+,a2 | ,,e ,h+e+g2 | ,,e ,a+d+f2 | " +
             ",,e ,a+c+f2 | ,,e c+e+a2 | ,,e ,a+c+f2 | ,,e ,a+d ,h+d+g | ,,a+,g3 | ,,d+,,a+,d3",
      dazu: ["Langsam und schmerzlich („Lent et douloureux“). Die linke Hand spielt den Basston und springt dann zum Akkord; mit dem rechten Pedal klingt der Basston den ganzen Takt weiter (Pedal in jedem Takt neu treten). Das ganze Stück: Der zweite Durchgang gleicht dem ersten bis auf die letzten acht Takte und endet in d-Moll. Akkorde mit vier Tönen in der linken Hand sind auf drei gekürzt."] },
    // ---------- Stufe 4 ----------
    { id: "wilder_reiter", titel: "Wilder Reiter (Album für die Jugend Nr. 8)", von: "Robert Schumann 1848", art: "klassik", stufe: 4, takt: "6/8", tonart: "Am", tempo: 120,
      noten: "e/ | a/ e/ a/ c'/ a/ c'/ | e'/ c'/ f'/ e'/ c'/ a/ | h/ gis/ c'/ h/ gis/ e/ | a/ e/ c'/ h/ r/ e/ | " +
             "a/ e/ a/ c'/ a/ c'/ | e'/ c'/ f'/ e'/ c'/ a/ | h/ gis/ c'/ h/ gis/ e/ | a/ e/ gis/ a/ r/ r/ | " +
             "c+f+a/ r/ r/ c+f+a/ r/ r/ | f+a f+a/ f+a/ r/ r/ | e+g+c' e+g+c'/ e+g+c'/ r/ r/ | f+a+c'/ a/ f/ e+g/ r/ r/ | " +
             "c+f+a/ r/ r/ c+f+a/ r/ r/ | f+a f+a/ f+a/ r/ r/ | e+g+c' e+g+c'/ e+g+c'/ r/ r/ | c+f+a/ r/ c+g/ f/ r/ e/ | " +
             "a/ e/ a/ c'/ a/ c'/ | e'/ c'/ f'/ e'/ c'/ a/ | h/ gis/ c'/ h/ gis/ e/ | a/ e/ c'/ h/ r/ e/ | " +
             "a/ e/ a/ c'/ a/ c'/ | e'/ c'/ f'/ e'/ c'/ a/ | h/ gis/ c'/ h/ gis/ e/ | a/ e/ gis/ a/ r/",
      links: "r/ | ,a+c/ r/ r/ ,a+c+e/ r/ r/ | ,a+c+e ,a+d+f/ ,a+c+e/ r/ r/ | ,e+,gis+,h ,e+,a+c/ ,e+,gis+,h/ r/ r/ | ,a+c/ r/ ,a+c/ ,e+,gis+,h/ r/ r/ | " +
             ",a+c/ r/ r/ ,a+c+e/ r/ r/ | ,a+c+e ,a+d+f/ ,a+c+e/ r/ r/ | ,e+,gis+,h ,e+,a+c/ ,e+,gis+,h/ r/ r/ | ,a+c/ r/ ,e+,h/ ,a+c/ r/ ,c/ | " +
             ",f/ ,c/ ,f/ ,a/ ,f/ ,a/ | c/ ,a/ d/ c/ ,a/ ,f/ | ,g/ ,e/ ,a/ ,g/ ,e/ ,c/ | ,f/ ,c/ ,a/ ,c+,g/ r/ ,c/ | " +
             ",f/ ,c/ ,f/ ,a/ ,f/ ,a/ | c/ ,a/ d/ c/ ,a/ ,f/ | ,g/ ,e/ ,a/ ,g/ ,e/ ,c/ | ,f/ ,c/ ,e/ ,f/ r/ r/ | " +
             ",a+c/ r/ r/ ,a+c+e/ r/ r/ | ,a+c+e ,a+d+f/ ,a+c+e/ r/ r/ | ,e+,gis+,h ,e+,a+c/ ,e+,gis+,h/ r/ r/ | ,a+c/ r/ ,a+c/ ,e+,gis+,h/ r/ r/ | " +
             ",a+c/ r/ r/ ,a+c+e/ r/ r/ | ,a+c+e ,a+d+f/ ,a+c+e/ r/ r/ | ,e+,gis+,h ,e+,a+c/ ,e+,gis+,h/ r/ r/ | ,a+c/ r/ ,e+,h/ ,a+c/ r/",
      dazu: ["Alle Achtel kurz und federnd. Im Mittelteil (F-Dur, ab Takt 9) tauschen die Hände: Die Melodie liegt in der linken Hand, die rechte begleitet mit Akkorden. Der erste Teil wird im Original wiederholt."] },
    { id: "arabeske", titel: "Arabeske, op. 100 Nr. 2", von: "Friedrich Burgmüller 1851", art: "klassik", stufe: 4, takt: "2/4", tonart: "Am", tempo: 112, nur: "klavier",
      noten: "r2 | r2 | a// h// c'// h// a/ r/ | a// h// c'// d'// e'/ r/ | " +
             "d'// e'// f'// g'// a'/ r/ | a'// h'// c''// d''// e''/ r/ | r/ e'/ e'/ f'/ | d'/ r/ d'~ | " +
             "d'/ g'/ d'/ e'/ | c' c''/ r/ | e'1.5 h/ | c'1.5 a/ | " +
             "e'1.5 h/ | c'1.5 a/ | a'1.5 e'/ | f'1.5 e'/ | " +
             "d'/ c'/ h/ a/ | gis e' | a// h// c'// h// a/ r/ | a// h// c'// d'// e'/ r/ | " +
             "d'// e'// f'// g'// a'/ r/ | a'// h'// c''// d''// e''/ r/ | r/ h/ h/ c'/ | a e'~ | " +
             "e'/ h/ h/ c'/ | a// h// c'// h// a/ r/ | d'// e'// f'// g'// a'/ r/ | a'// h'// c''// h'// a'/ r/ | " +
             "d''// e''// f''// g''// a''/ r/ | e// d// c// ,h// ,a/ r/ | c'+a'2",
      links: ",a+c+e ,a+c+e | ,a+c+e ,a+c+e | ,a+c+e ,a+c+e | ,a+c+e ,a+c+e | " +
             ",a+d+f ,a+d+f | ,a+c+e ,a+c+e | ,g+c+e ,g+c+e | ,g+,h+f ,g+,h+f | " +
             ",g+,h+f ,g+,h+f | c+e1.5 r/ | ,gis// ,a// ,h// ,a// ,gis/ r/ | ,a// ,h// c// d// e/ r/ | " +
             ",gis// ,a// ,h// ,a// ,gis/ r/ | ,a// ,h// c// d// e/ r/ | cis// d// e// d// cis/ r/ | d// e// f// g// a/ g/ | " +
             "f/ e/ d/ dis/ | e/ d/ c/ ,h/ | ,a+c+e ,a+c+e | ,a+c+e ,a+c+e | " +
             ",a+d+f ,a+d+f | ,a+c+e ,a+c+e | ,a+d+e ,a+d+e | ,a+c+e ,a+c+e | " +
             ",a+d+e ,a+d+e | ,a+c+e ,a+c+e | ,a+d+f ,a+d+f | ,a+c+e ,a+c+e | " +
             ",a+d+f ,a+d+f | ,e// ,d// ,c// ,,h// ,,a/ r/ | ,a+e2",
      dazu: ["Aus den 25 leichten Etüden. Die Sechzehntel-Läufe leicht und gleichmäßig, die Akkorde der linken Hand kurz. Im Mittelteil (ab Takt 11) übernimmt die linke Hand die Läufe. Beide Teile werden im Original wiederholt; das Originaltempo ist deutlich schneller."] },
    { id: "clementi", titel: "Sonatine in C-Dur, op. 36 Nr. 1 (1. Satz)", von: "Muzio Clementi 1797", art: "klassik", stufe: 4, takt: "4/4", tonart: "C", tempo: 112,
      noten: "c' e'/ c'/ g g | c' e'/ c'/ g g' | f'/ e'/ d'/ c'/ h/ c'/ h/ c'/ | d'/ c'/ h/ a/ g r | " +
             "c' e'/ c'/ g g | e' g'/ e'/ c' e'/ c'/ | d'/ h/ c'/ a/ h/ g/ a/ fis/ | g/ a/ h/ c'/ d'/ e'/ fis'/ g'/ | " +
             "a a' a' a' | h/ c'/ d'/ e'/ fis'/ g'/ a'/ h'/ | c' c'' c'' c'' | d'/ g'/ h'/ d''/ c''/ h'/ a'/ g'/ | " +
             "fis'/ e'/ g'/ fis'/ a'/ g'/ fis'/ e'/ | e'/ d'/ c'/ h/ d'/ c'/ h/ a/ | g2 r2 | h d'/ h/ g g | " +
             "c' es'/ c'/ g g' | f' d' es' c' | h/ c'/ d'/ h/ g g | g'/ g/ g'/ g/ g'/ g/ g'/ g/ | " +
             "g'/ g/ g'/ g/ g'/ g/ g'/ g/ | d'/ es'/ f'/ d'/ f'/ es'/ d'/ c'/ | h+g' r r2 | c e/ c/ ,g ,g | " +
             "c e/ c/ ,g g | f/ e/ d/ c/ ,h/ c/ ,h/ c/ | d/ c/ ,h/ ,a/ ,g r | c ,g/ c/ e e | " +
             "e c/ e/ g c' | e+g d+f c+e ,h+d | c/ d/ e/ f/ g/ a/ h/ c'/ | d d' d' d' | " +
             "e/ f/ g/ a/ h/ c'/ d'/ e'/ | f f' f' f' | g/ c'/ e'/ g'/ f'/ e'/ d'/ c'/ | a'/ g'/ f'/ e'/ d'/ c'/ h/ a/ | " +
             "g/ a/ f/ g/ e/ f/ d/ e/ | c r r2",
      links: ",c r r2 | ,c r r2 | ,c r ,c r | ,,g r ,g/ ,f/ ,e/ ,d/ | " +
             ",c r r2 | c r r ,fis | ,g ,c ,d ,,d | ,,g r r2 | " +
             ",fis/ d/ ,a/ d/ ,fis/ d/ ,a/ d/ | ,g r r2 | ,a/ d/ c/ d/ ,a/ d/ c/ d/ | ,h r r2 | " +
             "c r ,c r | ,d r ,,d r | ,,g/ ,,h/ ,d/ ,g/ ,,g r | f4 | " +
             "es4 | ,h2 c2 | ,g2 r2 | f ,g d ,g | " +
             "es ,g c ,g | ,h r c r | ,g ,,g ,g/ ,f/ ,e/ ,d/ | ,c r r2 | " +
             ",c r r2 | ,c r ,c r | ,,g r ,,g/ ,,f/ ,,e/ ,,d/ | ,,c r r2 | " +
             ",c r r2 | ,g r ,,g r | ,c r r2 | ,,h/ ,g/ ,d/ ,g/ ,,h/ ,g/ ,d/ ,g/ | " +
             ",c r r2 | ,d/ ,g/ ,f/ ,g/ ,d/ ,g/ ,f/ ,g/ | ,e r r2 | ,f r ,f r | " +
             ",g r ,,g r | ,,c/ ,,e/ ,,g/ ,c/ ,,c r",
      dazu: ["Der ganze erste Satz (Allegro). Drei Teile wie in einer großen Sonate: das Thema in C-Dur, ein kurzer Mittelteil in Moll (ab Takt 16) und die Wiederkehr des Themas (ab Takt 24), zuerst eine Oktave tiefer. Beide Abschnitte werden im Original wiederholt."] }
  ],
  STUFE: { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, h: 11 },
  BUCHST: "cdefgah",
  VORZ: { C: 0, G: 1, D: 2, A: 3, E: 4, F: -1, B: -2, Am: 0, Em: 1, Hm: 2, Dm: -1, Gm: -2 },
  TONART: { C: "C-Dur", G: "G-Dur", D: "D-Dur", A: "A-Dur", E: "E-Dur", F: "F-Dur", B: "B-Dur", Am: "a-Moll", Em: "e-Moll", Hm: "h-Moll", Dm: "d-Moll", Gm: "g-Moll" },
  KREUZE: [3, 0, 4, 1, 5, 2, 6], BES: [6, 2, 5, 1, 4, 0, 3],                  // Reihenfolge der Vorzeichen als Buchstabennummern (f c g d a e h / h e a d g c f)
  // Titel fuer Listen: deutsch, dahinter der Titel in der Originalsprache
  name: function (l) { return l.titel + (l.titel2 ? " · " + l.titel2 : ""); },
  // Filter: f.stufe (0 = alle), f.art ("" = alle), f.suche (Text in Titel, Originaltitel oder Herkunft), f.fuer ("gitarre": ohne reine Klavierstuecke,
  // "klavier": ohne reine Gitarrenuebungen), f.satz (nur Stuecke mit ausgeschriebener linker Hand, leicht oder im Original),
  // f.leicht (nur Stuecke mit leichtem Satz fuer die linke Hand), f.text (nur Lieder mit Liedtext)
  passt: function (l, f) {
    f = f || {};
    if (f.stufe && l.stufe !== +f.stufe) return false;
    if (f.art && l.art !== f.art) return false;
    if (f.fuer === "gitarre" && l.nur === "klavier") return false;
    if (f.fuer === "klavier" && l.nur === "gitarre") return false;
    if (f.satz && !l.links && !l.leicht) return false;
    if (f.leicht && !l.leicht) return false;
    if (f.text && !l.text) return false;
    if (f.suche) {                                                              // jedes Wort muss vorkommen; Umlaute, Akzente und Satzzeichen zaehlen nicht
      var w = this.einfach(f.suche).split(" ").filter(Boolean), heu = this.suchtext(l);
      for (var i = 0; i < w.length; i++) if (heu.indexOf(w[i]) < 0) return false;
    }
    return true;
  },
  // Text fuer die Suche vereinfachen: klein, ohne Akzente und Satzzeichen; aus ä wird ae (mit ohneUmlaut: a), aus ß ss
  einfach: function (s, ohneUmlaut) {
    s = String(s || "").toLowerCase().replace(/ß/g, "ss");
    s = ohneUmlaut ? s.replace(/ä/g, "a").replace(/ö/g, "o").replace(/ü/g, "u") : s.replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue");
    if (s.normalize) s = s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").normalize("NFC");
    s = s.replace(/(^|[^a-z])([a-h](?:is|es|s)?)[\s-]+(moll|dur)(?![a-z])/g, "$1$2$3");      // „a-Moll“, „a moll“ und „amoll“ gleich behandeln
    return s.replace(/[^0-9a-z\u0080-\uffff]+/g, " ").replace(/[’‘“”„«»–—…·]/g, " ").replace(/\s+/g, " ").trim();
  },
  // alles, wonach man ein Lied finden kann: Titel, Originaltitel, Herkunft, Genre, Tonart; „fuer elise“ und „fur elise“ finden beide „Für Elise“
  suchtext: function (l) {
    if (l._such) return l._such;
    var roh = l.titel + " " + (l.titel2 || "") + " " + l.von + " " + this.ARTEN[l.art] + " " + this.TONART[l.tonart] + (l.eigen ? " eigenes stueck" : "");
    return (l._such = " " + this.einfach(roh) + " " + this.einfach(roh, true) + " ");
  },
  filter: function (f) { var self = this; return this.liste.filter(function (l) { return self.passt(l, f); }); },
  finde: function (id) { for (var i = 0; i < this.liste.length; i++) if (this.liste[i].id === id) return this.liste[i]; return null; },
  // Vorzeichen der Tonart je Buchstabe: [c, d, e, f, g, a, h] mit -1, 0, +1
  vorzeichen: function (vz) { var a = [0, 0, 0, 0, 0, 0, 0], i; for (i = 0; i < vz; i++) a[this.KREUZE[i]] = 1; for (i = 0; i < -vz; i++) a[this.BES[i]] = -1; return a; },
  tonName: function (bst, alt) {
    var n = this.BUCHST[bst].toUpperCase();
    if (alt > 0) return n + "is";
    if (alt < 0) return n === "H" ? "B" : n === "E" ? "Es" : n === "A" ? "As" : n + "es";
    return n;
  },
  // einen Ton (MIDI, geschrieben) passend zur Tonart benennen: {bst, alt, stufe}; stufe = Platz im Notensystem (c′ = 35, jede Linie/jeder Zwischenraum +1)
  schreibe: function (m, vz) {
    var pc = ((m % 12) + 12) % 12, ton = this.vorzeichen(vz), i, alt, wahl = null;
    var folge = vz < 0 ? [null, 0, -1, 1] : [null, 0, 1, -1];                 // zuerst leitereigen, dann ohne Vorzeichen, dann Kreuz bzw. Be
    for (var f = 0; f < folge.length && !wahl; f++) for (i = 0; i < 7 && !wahl; i++) {
      alt = folge[f] === null ? ton[i] : folge[f];
      if ((((this.STUFE[this.BUCHST[i]] + alt) % 12) + 12) % 12 === pc) wahl = { bst: i, alt: alt };
    }
    wahl.stufe = Math.floor((m - wahl.alt) / 12) * 7 + wahl.bst;
    return wahl;
  },
  // ein Zeichen der Melodie lesen: Ton, Pause oder Akkord
  zeichen: function (z) {
    var a = /^\[(.+)\]$/.exec(z); if (a) return { akk: a[1] };
    if (z.indexOf("+") > 0) {                                                   // mehrere Toene zugleich
      var teile = z.split("+"), self = this, alle = teile.map(function (x) { return self.zeichen(x); });
      if (alle.some(function (x) { return !x || x.pause || x.akk; })) return null;
      var letzter = alle[alle.length - 1], koepfe = alle.map(function (x) { return x.koepfe[0]; }).sort(function (p, q) { return p.m - q.m; }), oben = koepfe[koepfe.length - 1];
      return { dauer: letzter.dauer, bind: letzter.bind, bst: oben.bst, alt: oben.alt, m: oben.m, stufe: oben.stufe, koepfe: koepfe };
    }
    var m = /^(,*)(cis|dis|eis|fis|gis|ais|his|des|es|ges|as|ces|fes|b|r|[cdefgah])('*)(\d*\.?\d+|\/\/|\/\.|\/)?(~?)$/.exec(z);
    if (!m) return null;
    var d = m[4], dauer = d === "/" ? 0.5 : d === "//" ? 0.25 : d === "/." ? 0.75 : d ? parseFloat(d) : 1;
    if (m[2] === "r") return { pause: true, dauer: dauer };
    var n = m[2], bst, alt = 0;
    if (n === "b") { bst = 6; alt = -1; } else if (n === "es") { bst = 2; alt = -1; } else if (n === "as") { bst = 5; alt = -1; }
    else { bst = this.BUCHST.indexOf(n[0]); alt = n.length === 1 ? 0 : n.slice(1) === "is" ? 1 : -1; }
    var okt = m[3].length - m[1].length, e = { dauer: dauer, bst: bst, alt: alt, m: 60 + this.STUFE[this.BUCHST[bst]] + alt + 12 * okt, stufe: (5 + okt) * 7 + bst, bind: m[5] === "~" };
    e.koepfe = [{ m: e.m, stufe: e.stufe, alt: e.alt, bst: e.bst }];
    return e;
  },
  // eine Stimme lesen: Liste der Ereignisse mit Takt, Zeit im Takt (tt) und Zeit seit Liedanfang (t), alles in Viertelschlaegen
  stimme: function (text, M, haupt) {
    var self = this, aus = [], t = 0, akk = null, summen = [];
    text.split("|").forEach(function (takt) {
      takt = takt.trim(); if (!takt) return;
      var nr = summen.length, ev = [], summe = 0;
      takt.split(/\s+/).forEach(function (z) {
        var e = self.zeichen(z);
        if (!e) { M.fehler.push("Zeichen nicht lesbar: " + z); return; }
        if (e.akk) { akk = e.akk; return; }
        if (akk) { e.akkord = akk; akk = null; }
        ev.push(e); summe += e.dauer;
      });
      var tt = nr === 0 && summe < M.lang ? M.lang - summe : 0;                 // Auftakt zaehlt am Ende des Takts
      if (nr === 0 && haupt) M.auftakt = summe < M.lang ? summe : 0;
      ev.forEach(function (e) { e.takt = nr; e.tt = tt; e.t = t; tt += e.dauer; t += e.dauer; aus.push(e); });
      summen.push(summe);
    });
    for (var i = 1; i < aus.length; i++) if (aus[i - 1].bind && !aus[i].pause && aus[i].m === aus[i - 1].m) aus[i].geb = true;   // angebundener Ton
    if (haupt) { M.summen = summen; M.takte = summen.length; M.dauer = t; } else M.summenL = summen;
    return aus;
  },
  lesen: function (lied) {
    if (lied._m) return lied._m;
    var tk = lied.takt.split("/"), self = this;
    var M = { zaehler: +tk[0], nenner: +tk[1], lang: (+tk[0]) * 4 / (+tk[1]), vz: lied.vz != null ? lied.vz : (this.VORZ[lied.tonart] || 0), fehler: [], akkorde: [], auftakt: 0 };
    M.r = this.stimme(lied.noten, M, true);
    M.l = lied.links ? this.stimme(lied.links, M, false) : null;
    M.e = null;
    if (lied.leicht) { var sl = M.summenL; M.e = this.stimme(lied.leicht, M, false); M.summenE = M.summenL; M.summenL = sl; }
    var nr = 0, letzter = null;
    M.r.forEach(function (e) {
      if (e.akkord) M.akkorde.push({ name: e.akkord, t: e.t, takt: e.takt, tt: e.tt });
      if (e.pause) { e.nr = -1; return; }
      if (e.geb && letzter) { e.nr = letzter.nr; letzter.lang += e.dauer; return; }
      e.nr = nr++; e.lang = e.dauer; letzter = e;
    });
    M.toene = M.r.filter(function (e) { return !e.pause && !e.geb; });
    M.tief = Math.min.apply(null, M.toene.map(function (e) { return e.m; })); M.hoch = Math.max.apply(null, M.toene.map(function (e) { return e.m; }));
    M.namen = []; M.akkorde.forEach(function (a) { if (M.namen.indexOf(a.name) < 0) M.namen.push(a.name); });
    M.schwarz = M.toene.some(function (e) { return [1, 3, 6, 8, 10].indexOf(e.m % 12) >= 0; });
    void self;
    return (lied._m = M);
  },
  toene: function (lied, c) {
    var self = this;
    return this.lesen(lied).toene.map(function (e) { return { m: e.m - 60 + c, dauer: e.lang, t: e.t, takt: e.takt, name: self.tonName(e.bst, e.alt), nr: e.nr }; });
  },
  // Akkordname zerlegen: Grundton (0 bis 11) und Toene ueber dem Grundton. Deutsche Namen: H = h, B = b (erniedrigtes h).
  akkord: function (name) {
    var m = /^([CDEFGAHB])(♯|#|is|♭|b|es)?(m)?(7|5)?$/.exec(name); if (!m) return null;
    var g = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, H: 11, B: 10 }[m[1]] + (m[2] ? (/♯|#|is/.test(m[2]) ? 1 : -1) : 0);
    var drei = m[4] === "5" ? [0, 7] : m[4] === "7" ? [0, m[3] ? 3 : 4, 10] : [0, m[3] ? 3 : 4, 7];   // Septakkord ohne Quinte: bleibt ein Griff mit drei Toenen
    return { grund: ((g % 12) + 12) % 12, toene: drei, moll: !!m[3], sept: m[4] === "7" };
  },
  // welcher Akkord in welchem Takt gilt: Liste je Takt [{tt, name}], der letzte Akkord laeuft weiter
  akkordeJeTakt: function (lied) {
    var M = this.lesen(lied), aus = [], jetzt = null, i = 0;
    for (var nr = 0; nr < M.takte; nr++) {
      var zeile = []; if (jetzt && !(M.akkorde[i] && M.akkorde[i].takt === nr && M.akkorde[i].tt === (nr === 0 && M.auftakt ? M.lang - M.auftakt : 0))) zeile.push({ tt: nr === 0 && M.auftakt ? M.lang - M.auftakt : 0, name: jetzt });
      while (i < M.akkorde.length && M.akkorde[i].takt === nr) { jetzt = M.akkorde[i].name; zeile.push({ tt: M.akkorde[i].tt, name: jetzt }); i++; }
      aus.push(zeile);
    }
    return aus;
  },
  // Linke Hand. "satz" und "leicht": die ausgeschriebene Stimme (Felder links und leicht). Sonst aus den Akkorden berechnet:
  // "grund" (ein Basston), "quinte" (Grundton und Quinte zugleich), "wechsel" (Grundton und Quinte nacheinander; 4/4: je zwei Schlaege,
  // 3/4: Grundton – Quinte – Quinte, 6/8: je ein halber Takt), "akkord" (Dreiklang, liegen lassen), "gebrochen" (4/4: unten – oben – Mitte – oben;
  // 3/4: unten – zwei obere – zwei obere; 6/8: unten – zwei obere). Alles liegt unter der Melodie, die Dreiklaenge eng beieinander.
  begleitung: function (lied, art) {
    var M = this.lesen(lied), self = this, aus = [];
    if (art === "satz" || art === "leicht") { return ((art === "satz" ? M.l : M.e) || []).map(function (e) { return { t: e.t, takt: e.takt, tt: e.tt, dauer: e.dauer, pause: !!e.pause, bind: e.bind, geb: e.geb, koepfe: e.pause ? [] : e.koepfe.map(function (x) { return { m: x.m, stufe: x.stufe, alt: x.alt }; }) }; }); }
    var jeTakt = this.akkordeJeTakt(lied), oben = Math.min(60, M.tief - 1), unten = oben - 16, vorher = null, start = 0;
    function griff(name) {
      var a = self.akkord(name); if (!a) return null;
      if (art === "grund" || art === "quinte" || art === "wechsel") {                 // Grundton, bei Quinte und Wechselbass mit der Quinte darueber
        var g = 36 + a.grund, mit = art === "grund" ? 0 : 7; if (g < 41) g += 12; while (g + mit >= M.tief) g -= 12;
        return mit ? [g, g + 7] : [g];
      }
      var pcs = a.toene.map(function (x) { return (a.grund + x) % 12; }), best = null, wert = 1e9;
      for (var u = 0; u < pcs.length; u++) for (var o = 2; o <= 4; o++) {             // jede Umkehrung in jeder Lage
        var t = [], m = 12 * (o + 1) + pcs[u];
        for (var k = 0; k < pcs.length; k++) { var pc = pcs[(u + k) % pcs.length]; if (k) { m++; while (m % 12 !== pc) m++; } t.push(m); }
        if (t[0] < unten || t[t.length - 1] > oben) continue;
        var w = 0;
        if (vorher && vorher.length === t.length) for (k = 0; k < t.length; k++) w += Math.abs(t[k] - vorher[k]);
        else w = Math.abs((t[0] + t[t.length - 1]) / 2 - (oben - 6)) + (u ? 0.5 : 0);
        if (w < wert) { wert = w; best = t; }
      }
      return best;
    }
    function kopf(m) { var s = self.schreibe(m, M.vz); return { m: m, stufe: s.stufe, alt: s.alt }; }
    for (var nr = 0; nr < M.takte; nr++) {
      var lang = M.summen[nr], von = nr === 0 && M.auftakt ? M.lang - M.auftakt : 0, liste = jeTakt[nr];
      if (nr === 0 && M.auftakt) { aus.push({ t: start, takt: nr, tt: von, dauer: lang, pause: true, koepfe: [] }); start += lang; continue; }
      // Akkordwechsel mitten im Schlag (z. B. auf einer Sechzehntel) fuer die linke Hand auf den Schlag davor legen
      var raster = M.nenner === 8 ? 1.5 : 1, glatt = [];
      liste.forEach(function (x) { var tt = Math.max(von, Math.floor(x.tt / raster + 1e-9) * raster); if (glatt.length && glatt[glatt.length - 1].tt === tt) glatt.pop(); glatt.push({ tt: tt, name: x.name }); });
      liste = glatt;
      if (!liste.length || liste[0].tt > von) liste = [{ tt: von, name: null }].concat(liste);
      for (var i = 0; i < liste.length; i++) {
        var ab = liste[i].tt, bis = i + 1 < liste.length ? liste[i + 1].tt : von + lang, laenge = bis - ab, g = liste[i].name ? griff(liste[i].name) : null;
        if (laenge <= 0) continue;
        if (!g) { aus.push({ t: start + ab - von, takt: nr, tt: ab, dauer: laenge, pause: true, koepfe: [] }); continue; }
        vorher = art === "grund" || art === "quinte" || art === "wechsel" ? vorher : g;
        var letzter = nr === M.takte - 1, teile = [], b;
        if (art === "wechsel") {
          if (letzter || laenge < 2 || laenge % 1) teile.push([laenge, [g[0]]]);
          else if (M.nenner === 8 || (M.zaehler !== 3 && laenge >= 4)) { teile.push([laenge / 2, [g[0]]]); teile.push([laenge / 2, [g[1]]]); }
          else { teile.push([1, [g[0]]]); for (b = 1; b < laenge; b++) teile.push([1, [g[1]]]); }
        }
        else if (art !== "gebrochen" || g.length < 3 || letzter || laenge < 2 || laenge % 1) teile.push([laenge, g]);
        else if (M.nenner === 8) { teile.push([laenge / 2, [g[0]]]); teile.push([laenge / 2, [g[1], g[2]]]); }
        else if (M.zaehler === 3) { teile.push([1, [g[0]]]); for (b = 1; b < laenge; b++) teile.push([1, [g[1], g[2]]]); }
        else for (b = 0; b < laenge; b++) teile.push([1, [g[[0, 2, 1, 2][b % 4]]]]);
        var zeit = ab;
        teile.forEach(function (p) {
          // Dauern, die es als eine Note nicht gibt (z. B. 2,5 Schlaege), in Note und angebundene Note teilen
          var rest = p[0], stuecke = []; [4, 3, 2, 1.5, 1, 0.75, 0.5, 0.25].forEach(function (d) { while (rest >= d - 1e-9 && (stuecke.length === 0 || d <= 2)) { stuecke.push(d); rest -= d; } });
          stuecke.forEach(function (d, k) { aus.push({ t: start + zeit - von, takt: nr, tt: zeit, dauer: d, pause: false, bind: k < stuecke.length - 1, geb: k > 0, koepfe: p[1].map(kopf) }); zeit += d; });
        });
      }
      start += lang;
    }
    return aus;
  },
  // welche Arten der linken Hand es fuer ein Lied gibt
  begleitArten: function (lied) {
    var M = this.lesen(lied), a = [];
    if (M.l) a.push("satz");
    if (M.e) a.push("leicht");
    if (M.akkorde.length) a.push("grund", "quinte", "wechsel", "akkord", "gebrochen");   // auch neben der ausgeschriebenen Stimme: erst ein Basston, spaeter das Original
    return a;
  },
  // Gitarre: wo ein klingender Ton m (MIDI) gegriffen wird, {s: Saite (0 = tiefe E-Saite), f: Bund}. Ohne Lage moeglichst tief am Hals;
  // mit Lage (z. B. 5) in den Buenden lage bis lage + 4, damit die Hand an einer Stelle bleibt.
  STIMMUNG: [40, 45, 50, 55, 59, 64],
  stelle: function (m, lage) {
    var tief = null, inLage = null;
    for (var s = 0; s < 6; s++) {
      var f = m - this.STIMMUNG[s]; if (f < 0 || f > 12) continue;
      if (!tief || f < tief.f) tief = { s: s, f: f };
      if (lage && f >= lage && f <= lage + 4 && (!inLage || f < inLage.f)) inLage = { s: s, f: f };
    }
    return inLage || tief;
  }
};
// ---------- Weitere Strophen ----------
// Die erste Strophe steht mit Akkorden im Feld "text"; hier folgen die übrigen, nur als Text (je Strophe eine Liste von Zeilen).
// Nur gemeinfreie Texte: Verfasser seit mehr als 70 Jahren tot oder überliefertes Volksgut. Das Sterbejahr steht jeweils dabei.
var STROPHEN = {
  // Joseph Mohr (gest. 1848)
  stille: [
    ["Stille Nacht, heilige Nacht!", "Hirten erst kundgemacht,", "durch der Engel Halleluja", "tönt es laut von fern und nah:",
     "Christ, der Retter, ist da!", "Christ, der Retter, ist da!"],
    ["Stille Nacht, heilige Nacht!", "Gottes Sohn, o wie lacht", "Lieb aus deinem göttlichen Mund,", "da uns schlägt die rettende Stund,",
     "Christ, in deiner Geburt!", "Christ, in deiner Geburt!"]
  ],
  // Ernst Anschütz (gest. 1861)
  tannenbaum: [
    ["O Tannenbaum, o Tannenbaum, du kannst mir sehr gefallen!", "O Tannenbaum, o Tannenbaum, du kannst mir sehr gefallen!",
     "Wie oft hat nicht zur Weihnachtszeit ein Baum von dir mich hoch erfreut!", "O Tannenbaum, o Tannenbaum, du kannst mir sehr gefallen!"],
    ["O Tannenbaum, o Tannenbaum, dein Kleid will mich was lehren:", "O Tannenbaum, o Tannenbaum, dein Kleid will mich was lehren:",
     "Die Hoffnung und Beständigkeit gibt Trost und Kraft zu jeder Zeit.", "O Tannenbaum, o Tannenbaum, dein Kleid will mich was lehren!"]
  ],
  // 2. und 3. Strophe: Heinrich Holzschuher (gest. 1847)
  froehliche: [
    ["O du fröhliche, o du selige,", "gnadenbringende Weihnachtszeit!", "Christ ist erschienen, uns zu versühnen:", "Freue, freue dich, o Christenheit!"],
    ["O du fröhliche, o du selige,", "gnadenbringende Weihnachtszeit!", "Himmlische Heere jauchzen dir Ehre:", "Freue, freue dich, o Christenheit!"]
  ],
  // Matthias Claudius (gest. 1815); gesungen werden meist die Strophen 1, 2, 3 und 7
  mond: [
    ["Wie ist die Welt so stille", "und in der Dämmrung Hülle", "so traulich und so hold!", "Als eine stille Kammer,",
     "wo ihr des Tages Jammer", "verschlafen und vergessen sollt."],
    ["Seht ihr den Mond dort stehen?", "Er ist nur halb zu sehen", "und ist doch rund und schön.", "So sind wohl manche Sachen,",
     "die wir getrost belachen,", "weil unsre Augen sie nicht sehn."],
    ["So legt euch denn, ihr Brüder,", "in Gottes Namen nieder;", "kalt ist der Abendhauch.", "Verschon uns, Gott, mit Strafen",
     "und lass uns ruhig schlafen", "und unsern kranken Nachbarn auch!"]
  ],
  // August Heinrich Hoffmann von Fallersleben (gest. 1874)
  summ: [
    ["Summ, summ, summ, Bienchen summ herum!", "Such in Blumen, such in Blümchen dir ein Tröpfchen, dir ein Krümchen!", "Summ, summ, summ, Bienchen summ herum!"],
    ["Summ, summ, summ, Bienchen summ herum!", "Kehre heim mit reicher Habe, bau uns manche volle Wabe!", "Summ, summ, summ, Bienchen summ herum!"]
  ],
  // Ernst Anschütz (gest. 1861)
  fuchs: [
    ["Seine große, lange Flinte schießt auf dich den Schrot, schießt auf dich den Schrot,",
     "dass dich färbt die rote Tinte, und dann bist du tot,", "dass dich färbt die rote Tinte, und dann bist du tot."],
    ["Liebes Füchslein, lass dir raten, sei doch nur kein Dieb, sei doch nur kein Dieb;",
     "nimm, du brauchst nicht Gänsebraten, mit der Maus vorlieb,", "nimm, du brauchst nicht Gänsebraten, mit der Maus vorlieb."]
  ],
  // Franz Wiedemann (gest. 1882)
  haenschen: [
    ["Sieben Jahr, trüb und klar, Hänschen in der Fremde war.", "Da besinnt sich das Kind, eilet heim geschwind.",
     "Doch nun ist’s kein Hänschen mehr, nein, ein großer Hans ist er.", "Braun gebrannt Stirn und Hand. Wird er wohl erkannt?"],
    ["Eins, zwei, drei gehn vorbei, wissen nicht, wer das wohl sei.", "Schwester spricht: „Welch Gesicht!“, kennt den Bruder nicht.",
     "Kommt daher die Mutter sein, schaut ihm kaum ins Aug hinein,", "ruft sie schon: „Hans, mein Sohn! Grüß dich Gott, mein Sohn!“"]
  ],
  // überliefertes Kinderlied, 19. Jh.
  entchen: [
    ["Alle meine Täubchen gurren auf dem Dach,", "gurren auf dem Dach,", "fliegt eins in die Lüfte,", "fliegen alle nach."],
    ["Alle meine Hühner scharren in dem Stroh,", "scharren in dem Stroh,", "finden sie ein Körnchen,", "sind sie alle froh."],
    ["Alle meine Gänschen watscheln durch den Grund,", "watscheln durch den Grund,", "suchen in dem Tümpel,", "werden kugelrund."]
  ],
  // August Heinrich Hoffmann von Fallersleben (gest. 1874)
  kuckuck: [
    ["Kuckuck, Kuckuck lässt nicht sein Schrei’n:", "Komm in die Felder, Wiesen und Wälder!", "Frühling, Frühling, stelle dich ein!"],
    ["Kuckuck, Kuckuck, trefflicher Held!", "Was du gesungen, ist dir gelungen:", "Winter, Winter räumet das Feld."]
  ],
  // James Lord Pierpont (gest. 1893), erschienen 1857
  jingle: [
    ["A day or two ago I thought I’d take a ride,", "and soon Miss Fanny Bright was seated by my side.",
     "The horse was lean and lank, misfortune seemed his lot,", "he got into a drifted bank and then we got upsot. Oh!",
     "Refrain: Jingle bells, jingle bells …"]
  ]
};
Object.keys(STROPHEN).forEach(function (id) { LIEDER.finde(id).strophen = STROPHEN[id]; });

// ---------- Leichte linke Hand ----------
// Eigene, einfache Saetze fuer den Einstieg ins Spiel mit beiden Haenden: einzelne Toene oder zwei Toene im Abstand einer Quinte, noch keine
// Dreiklaenge. Die linke Hand bleibt moeglichst in einer Lage (kleiner Finger auf dem c oder auf dem tiefen G). Schreibweise wie die Melodie,
// Takt fuer Takt gleich lang wie diese; ein Auftakt beginnt mit einer Pause.
var LEICHT = {
  // ein Ton je Takt
  entchen: ",c4 | ,c4 | ,f4 | ,c4 | ,f4 | ,c4 | ,g4 | ,c4 | ,g4 | ,c4",
  lamm: ",c4 | ,c4 | ,g4 | ,c4 | ,c4 | ,c4 | ,g4 | ,c4",
  kuckuck: ",c3 | ,c3 | ,g3 | ,c3 | ,g3 | ,g3 | ,c3 | ,c3 | ,c3 | ,c3 | ,g3 | ,c3",
  summ: ",c2 ,g2 | ,c4 | ,g4 | ,c4 | ,c4 | ,g4 | ,c4 | ,g4 | ,c2 ,g2 | ,c4 | ,g4 | ,c4",
  fuchs: ",c4 | ,c4 | ,f4 | ,c4 | ,f4 | ,c4 | ,g4 | ,c4 | ,g4 | ,c4 | ,g4 | ,c4 | ,g4 | ,c4",
  buns: ",c4 | ,c4 | ,c2 ,g2 | ,c4",
  oldman: ",c4 | ,c4 | ,f2 ,c2 | ,g4 | ,c4 | ,c4 | ,g4 | ,c4",
  aura: ",c4 | ,d4 | ,g4 | ,c4 | ,c4 | ,d4 | ,g4 | ,c4 | ,c4 | ,a4 | ,c2 ,g2 | ,c4 | ,c4 | ,d4 | ,g4 | ,c4",
  // zwei Toene je Takt: Grundton und Quinte im Wechsel oder der Akkordwechsel in halben Noten
  haenschen: ",c2 ,g2 | ,g2 ,d2 | ,c2 ,g2 | ,c2 ,g2 | ,c2 ,g2 | ,g2 ,d2 | ,c2 ,g2 | ,c4 | ,g2 ,d2 | ,g2 ,d2 | ,c2 ,g2 | ,c2 ,g2 | ,c2 ,g2 | ,g2 ,d2 | ,c2 ,g2 | ,c4",
  jakob: ",c2 ,g2 | ,c2 ,g2 | ,c2 ,g2 | ,c2 ,g2 | ,c2 ,g2 | ,c2 ,g2 | ,c4 | ,c4",
  weihnachtsmann: ",c4 | ,f2 ,c2 | ,f2 ,c2 | ,g2 ,c2 | ,c2 ,f2 | ,c2 ,g2 | ,c2 ,f2 | ,c2 ,g2 | ,c4 | ,f2 ,c2 | ,f2 ,c2 | ,g2 ,c2",
  clair: ",c4 | ,g4 | ,c2 ,g2 | ,c4 | ,c4 | ,g4 | ,c2 ,g2 | ,c4 | ,g4 | ,d4 | ,,g4 | ,,g4 | ,c4 | ,g4 | ,c2 ,g2 | ,c4",
  macdonald: ",c4 | ,f2 ,c2 | ,c2 ,g2 | ,c4 | ,c4 | ,f2 ,c2 | ,c2 ,g2 | ,c4 | ,c4 | ,c4 | ,c4 | ,c4 | ,c4 | ,f2 ,c2 | ,c2 ,g2 | ,c4",
  skip: ",c2 ,g2 | ,c2 ,g2 | ,g2 ,d2 | ,g2 ,d2 | ,c2 ,g2 | ,c2 ,g2 | ,g4 | ,c4",
  avignon: ",c2 | ,,g2 | ,c2 | ,,g2 | ,c2 | ,,g2 | ,c2 | ,,g ,c",
  london: ",c2 ,g2 | ,c2 ,g2 | ,g2 ,d2 | ,c2 ,g2 | ,c2 ,g2 | ,c2 ,g2 | ,g4 | ,c4",
  freude: ",c4 | ,g4 | ,c4 | ,g4 | ,c4 | ,g4 | ,c4 | ,g2 ,c2 | ,g2 ,c2 | ,g2 ,c2 | ,g2 ,c2 | ,c2 r2 | ,c4 | ,g4 | ,c4 | ,g2 ,c2",
  jingle: ",c4 | ,c4 | ,c4 | ,f4 | ,f2 ,c2 | ,g4 | ,g4 | ,c4 | ,c4 | ,c4 | ,c4 | ,f4 | ,f2 ,c2 | ,c4 | ,g4 | ,c2 ,g2 | " +
          ",c2 ,g2 | ,c2 ,g2 | ,c2 ,g2 | ,c4 | ,f2 ,c2 | ,c2 ,g2 | ,g2 ,d2 | ,g4 | ,c2 ,g2 | ,c2 ,g2 | ,c2 ,g2 | ,c4 | ,f2 ,c2 | ,c2 ,g2 | ,g2 ,d2 | ,c4",
  // Dreivierteltakt: ein Ton je Takt
  stille: ",c3 | ,g3 | ,c3 | ,g3 | ,g3 | ,d3 | ,c3 | ,g3 | ,f3 | ,f3 | ,c3 | ,g3 | ,f3 | ,f3 | ,c3 | ,g3 | ,g3 | ,d3 | ,c3 | ,g3 | ,c3 | ,g3 | ,c3~ | ,c3",
  amazing: "r | ,,g3 | ,,g3 | ,c3 | ,,g3 | ,,g3 | ,,g3 | ,d3 | ,d3 | ,,g3 | ,,g3 | ,c3 | ,,g3 | ,,g3 | ,,g2 ,d | ,,g3~ | ,,g2",
  arirang: ",,g3 | ,,g3 | ,e3 | ,d3 | ,,g3 | ,e3 | ,c3 | ,,g3 | ,d3 | ,d3 | ,,g3 | ,d3 | ,,g3 | ,e3 | ,c3 | ,,g3",
  augustin: ",c3 | ,c3 | ,,g3 | ,c3 | ,c3 | ,c3 | ,,g3 | ,c3 | ,,g3 | ,c3 | ,,g3 | ,c3 | ,c3 | ,c3 | ,,g3 | ,c3",
  schtschedryk: "r3 | r3 | r3 | r3 | ,,a3 | ,,g3 | ,,f3 | ,,e3 | ,,a3 | ,,g3 | ,,f3 | ,,e3 | ,,f3 | ,,f3 | ,d3 | ,d3 | ,d3 | ,,a3 | ,,e3 | ,,a3 | ,,a3 | ,,e3 | ,,a3",
  pauke: ",c2 | ,c2 | ,,g2 | ,,g2 | ,c2 | ,c2 | ,d2 | ,,g r | ,c2 | ,c2 | ,,g2 | ,,g2 | ,c2 | ,c2 | ,d2 | ,,g+,d r",
  // Quinten: zwei Toene zugleich, wie ein Dudelsack
  sailor: ",d+,a2 ,d+,a2 | ,d+,a2 ,d+,a2 | ,c+,g2 ,c+,g2 | ,c+,g2 ,c+,g2 | ,d+,a2 ,d+,a2 | ,d+,a2 ,d+,a2 | ,c+,g2 ,c+,g2 | ,d+,a2 ,d+,a2 | " +
          ",d+,a2 ,d+,a2 | ,d+,a2 ,d+,a2 | ,c+,g2 ,c+,g2 | ,c+,g2 ,c+,g2 | ,d+,a2 ,d+,a2 | ,d+,a2 ,d+,a2 | ,c+,g2 ,c+,g2 | ,d+,a4",
  scarborough: ",d+,a3 | ,d+,a3 | ,c+,g3 | ,d+,a3 | ,f+c3 | ,d+,a3 | ,f+c ,g+d2 | ,d+,a3 | ,d+,a3 | ,f+c3 | ,c+,g3 | ,d+,a3 | ,c+,g3 | ,c+,g3 | ,d+,a3 | ,c+,g3 | ,d+,a2 ,c+,g | ,d+,a3 | ,d+,a3",
  row: ",c+,g3 | ,c+,g3 | ,c+,g3 | ,c+,g3 | ,c+,g3 | ,c+,g3 | ,c+,g3 | ,c+,g3",
  largo: ",c+,g4 | ,,a+,e4 | ,,g+,d4 | ,,g+,d4 | ,c+,g4 | ,,a+,e4 | ,,g+,d4 | ,c+,g4 | ,,a+,e4 | ,,a+,e4 | ,,a+,e2 ,,g+,d2 | ,,a+,e4 | ,c+,g4 | ,,a+,e4 | ,,g+,d4 | ,c+,g4",
  zwei: ",,a+,e4 | ,e+,h4 | ,,a+,e4 | ,e+,h4 | ,,a+,e4 | ,e+,h4 | ,e+,h4 | ,,a+,e4",
  kl_quinten: ",c+,g4 | ,c+,g4 | ,f+c4 | ,c+,g4 | ,g+d4 | ,c+,g4",
  kl_fuenf: ",c ,d ,e ,f | ,g ,f ,e ,d | ,c ,e ,g ,e | ,c4",
  // Rockstuecke (Dezember 2026): ein Grundton je Takt
  rock_einstieg: ",,a4 | ,,f4 | ,c4 | ,,g4 | ,,a4 | ,,f4 | ,,g4 | ,,a4 | ,,f4 | ,,g4 | ,,a4 | ,,a4 | ,,f4 | ,,g4 | ,,a2 ,,g2 | ,,a4 | ,,a4 | ,,f4 | ,c4 | ,,g4 | ,,a4 | ,,f4 | ,,g4 | ,,a+,e4",
  punk_g: ",,g4 | ,c4 | ,d4 | ,,g4 | ,,g4 | ,c4 | ,d2 ,c2 | ,,g4 | ,,e4 | ,c4 | ,,g4 | ,d4 | ,,e4 | ,c4 | ,d4 | ,,g4 | ,,g4 | ,c4 | ,d4 | ,,g4 | ,,g4 | ,c4 | ,d2 ,c2 | ,,g4 | ,,e4 | ,c4 | ,,g4 | ,d4 | ,,e4 | ,c4 | ,d4 | ,,g+,d2 r2",
  garage_d: ",d4 | ,c4 | ,,g4 | ,d2 ,d/ ,c/ ,d | ,d4 | ,c4 | ,,g4 | ,d2 ,d/ ,c/ ,d | ,d4 | ,c4 | ,,g4 | ,d4 | ,d4 | ,c4 | ,,g4 | ,,a4 | ,,g4 | ,,a4 | ,,g4 | ,,a4 | ,d4 | ,c4 | ,,g4 | ,d+,a4",
  walzer_em: ",,e3 | ,c3 | ,,a3 | ,,h3 | ,,e3 | ,c3 | ,,h3 | ,,e3 | ,,a3 | ,d3 | ,,g3 | ,c3 | ,,a3 | ,,h3 | ,,e3 | ,,h3 | ,,e3 | ,c3 | ,,a3 | ,,h3 | ,,e3 | ,c3 | ,,h3 | ,,e+,,h3",
  surf_am: ",,a4 | ,,g4 | ,,f4 | ,,e4 | ,,a4 | ,,g4 | ,,f4 | ,,e4 | ,d4 | ,,a4 | ,,e4 | ,,a4 | ,d4 | ,,a4 | ,,e4 | ,,e4 | ,,a4 | ,,g4 | ,,f4 | ,,e4 | ,,a4 | ,,g4 | ,,f4 | ,,a2 ,,a+,e2"
};
Object.keys(LEICHT).forEach(function (id) { LIEDER.finde(id).leicht = LEICHT[id]; });

// ---------- Neu dazugekommen ----------
// Datum der Runde, in der ein Lied in die Sammlung kam; das Liederbuch zeigt danach „neu“ und ordnet nach „neueste zuerst“.
// Nur die juengeren Runden stehen hier. Neue Lieder mit dem Datum ihres Pull Requests anhaengen.
var SEIT = {
  "2026-12-12": ["menuett_g", "musette", "schumann_melodie", "soldatenmarsch", "wilder_reiter", "candeur", "arabeske", "gymnopedie", "clementi"],
  "2026-12-16": ["boogie_c", "rocknroll_g", "ballade_am", "riff_em", "korobeiniki"],
  "2026-12-20": ["rock_einstieg", "punk_g", "garage_d", "hymne_c", "walzer_em", "blues_am", "walking_c", "surf_am", "saints_rock", "sailor_rock",
                 "pianorock_c", "gothic_dm", "diesirae", "greensleeves_rock", "kl_rockbass"]
};
Object.keys(SEIT).forEach(function (d) { SEIT[d].forEach(function (id) { LIEDER.finde(id).seit = d; }); });

LIEDER.liste.sort(function (a, b) { return a.stufe - b.stufe; });      // nach Stufen ordnen; innerhalb einer Stufe bleibt die Reihenfolge der Datei
