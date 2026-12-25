// module.js — was man ausbauen kann. Drei Listen:
//   MODULE  Karten nach jeder Welle, gelten nur für den laufenden Flug (m = eingebaute Stufen). Einträge mit „aus“ sind Verschmelzungen:
//           Sie kommen von selbst als Karte, sobald beide Zutaten in der genannten Stufe eingebaut sind; die Zutaten bleiben erhalten.
//   WERFT   dauerhafter Ausbau gegen Kristalle (a = Ausbaustufen); die ersten acht sieht man dem Schiff an (formen.js, schiff())
//   SCHIFFE Bauarten mit eigener Kanone
// werte() rechnet daraus alle Zahlen, mit denen das Spiel arbeitet. Neue Module einfach anhängen; Kennungen (id) nicht ändern, daran hängt der Spielstand.
"use strict";
(function (A) {
  // Zeichen der Karten: Linien auf 24 × 24
  const B = {
    zwilling: "M8 20V6l-2 3M8 6l2 3M16 20V6l-2 3M16 6l2 3", faecher: "M12 20V5M12 20L5 7M12 20l7-13M10 7l2-3 2 3", takt: "M5 8h9M5 12h13M5 16h9M16 6l3 0M16 18l3 0", wucht: "M12 4l6 5v6l-6 5-6-5V9zM12 9v6M9 12h6", durch: "M3 12h17l-4-4M20 12l-4 4M9 5v14M14 7v3M14 14v3",
    prall: "M4 19l7-11 5 8 4-9M20 7l-4 1M20 7l1 4M3 5h18", heck: "M12 4l5 8-5-2-5 2zM12 14v6M12 20l-2-3M12 20l2-3", ziel: "M12 5a7 7 0 100 14 7 7 0 000-14M12 2v5M12 17v5M2 12h5M17 12h5", blitz: "M13 3L6 13h5l-1 8 8-11h-6z", brand: "M12 3l2 5 5-2-2 5 4 3-5 1 0 5-4-3-4 3 0-5-5-1 4-3-2-5 5 2z",
    rakete: "M12 3c3 3 4 7 4 11H8c0-4 1-8 4-11zM8 11l-3 5h3M16 11l3 5h-3M10 17l2 4 2-4", drohne: "M12 9l4 3-4 3-4-3zM4 5l5 4M20 5l-5 4M4 19l5-4M20 19l-5-4", klinge: "M12 12L9 4l6 2zM12 12l8-1-3 6zM12 12l-5 7-2-6zM12 10v4", spur: "M12 3l4 7H8zM9 13c-2 3 2 4 0 8M15 13c2 3-2 4 0 8M12 13v8",
    schild: "M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6zM12 8v7M8.5 11.5h7", lader: "M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6zM13 7l-4 6h3l-1 4 4-6h-3z", rumpf: "M5 6h14v5l-3 9H8l-3-9zM9 10h6M12 7v6", schub: "M8 3h8l1 7H7zM9 13l-1 4M12 13v8M15 13l1 4", sprung: "M4 6l6 6-6 6M12 6l6 6-6 6", magnet: "M6 4v8a6 6 0 0012 0V4h-4v8a2 2 0 01-4 0V4zM6 8h4M14 8h4",
    gier: "M12 4l5 6-5 10-5-10zM7 10h10M3 5l2 2M21 5l-2 2M3 16l2-1M21 16l-2-1", nova: "M12 8a4 4 0 100 8 4 4 0 000-8M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2", zeit: "M12 4a8 8 0 100 16 8 8 0 000-16M12 7v5l4 2", ersatz: "M12 20s-8-5-8-11a4 4 0 018-1 4 4 0 018 1c0 6-8 11-8 11zM9 11h6M12 8v6",
    strahl: "M8 21.5l4-8 4 8-4-2.2zM12 13.5V2M8.7 9.5V4M15.3 9.5V4", loch: "M12 9a3 3 0 100 6 3 3 0 000-6M4 12c0-5 4-8 8-8M20 12c0 5-4 8-8 8M7 17c-2.2-2.2-2.2-6 0-8M17 7c2.2 2 2.2 6 0 8", frost: "M12 2v20M3.5 7l17 10M3.5 17l17-10M9.5 4L12 6.5 14.5 4M9.5 20l2.5-2.5 2.5 2.5M4 10.7l3.4-1-.9-3.6M20 13.3l-3.4 1 .9 3.6M20 10.7l-3.4-1 .9-3.6M4 13.3l3.4 1-.9 3.6",
    spiegel: "M9.5 3l7 3v6c0 5-3 8-7 9-4-1-7-4-7-9V6zM22 6.5L15.5 12l6.5 5.5M22 17.5V14M22 17.5h-3.5", abwehr: "M4 20l4-1.5 8-9.5M4 20l1-4 8-9.5M18.5 3.5a2.5 2.5 0 100 5 2.5 2.5 0 000-5M18.5 1v1M23 6h-1.5M20.5 10.5l-.8-1M14.2 3.2l1.2 1", nachbild: "M15 3l5.5 16L15 16l-5.5 3zM8.5 6L3.5 20l4-2.2", ramm: "M12 2l7 10-7-3-7 3zM12 9v12M8 14l-3 6M16 14l3 6",
    kristall: "M8.5 3l5 5-5 9-5-9zM3.5 8h10M14.5 13.5L21 20M21 20v-4.5M21 20h-4.5", nerven: "M2 12h5l2-6 4 13 3-9 1.5 2H22", ring: "M12 12V3l-2 2.6M12 3l2 2.6M12 12l7.8 4.5-.5-3.2M19.8 16.5l-3 1.1M12 12l-7.8 4.5 3 1.1M4.2 16.5l.5-3.2M5 7l2 1.2M19 7l-2 1.2M12 21v-2.4", minen: "M12 7.5a4.5 4.5 0 100 9 4.5 4.5 0 000-9M12 7.5V4M10.3 4h3.4M12 16.5V20M10.3 20h3.4M7.5 12H4M4 10.3v3.4M16.5 12H20M20 10.3v3.4M10.7 10.7l2.6 2.6M13.3 10.7l-2.6 2.6",
    flicken: "M4 9l11 11 5-5L9 4zM9.5 14.5l5-5M8 9h.01M15 16h.01M12 12h.01", weitblick: "M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 9a3 3 0 100 6 3 3 0 000-6",
    gewitter: "M12 3a9 9 0 019 9M12 21a9 9 0 01-9-9M21 12l1.5-2.5M21 12l-2.5-1.5M3 12l-1.5 2.5M3 12l2.5 1.5M13 6l-5 7h4l-1 5 5-7h-4z", schwarm: "M12 3c2 2 2.5 5 2.5 8h-5c0-3 .5-6 2.5-8zM5 9c1.4 1.6 1.8 3.8 1.8 6H3.2c0-2.2.4-4.4 1.8-6zM19 9c1.4 1.6 1.8 3.8 1.8 6h-3.6c0-2.2.4-4.4 1.8-6zM12 14v6M5 18v3M19 18v3", sonnenlanze: "M12 9l3 3-3 3-3-3zM12 9V1M12 15v8M9 6V3M15 6V3M9 18v3M15 18v3",
    eiszeit: "M12 5v14M6 8.5l12 7M6 15.5l12-7M12 1v1.5M12 21.5V23M2 6l1.3.8M20.7 17.2L22 18M2 18l1.3-.8M20.7 6.8L22 6M10 6.5l2 1.8 2-1.8M10 17.5l2-1.8 2 1.8", kollaps: "M12 10a2 2 0 100 4 2 2 0 000-4M3 3l5.5 5.5M8.5 4.8v3.7H4.8M21 3l-5.5 5.5M15.5 4.8v3.7h3.7M3 21l5.5-5.5M8.5 19.2v-3.7H4.8M21 21l-5.5-5.5M15.5 19.2v-3.7h3.7", doppel: "M7 4l4.5 14L7 15.4 2.5 18zM17 20L12.5 6 17 8.6 21.5 6z",
    kometenritt: "M16 8.5a4 4 0 104 4M16 8.5L4 3M13 11L2.5 8.5M17.5 8L9.5 2M20 12.5a4 4 0 00-4-4", bollwerk: "M12 3l7 3v6c0 5-3.5 8-7 9-3.5-1-7-4-7-9V6zM1.5 9.5v5M22.5 9.5v5M12 8l3 4-3 4-3-4z", kristallsturm: "M12 3.5l3 4.5-3 7-3-7zM5 11l2.5 3.300L5 20l-2.5-5.700zM19 11l2.5 3.300L19 20l-2.5-5.700zM9 8h6",
    tor: "M5 21V7l3-3 3 3v14M13 21V7l3-3 3 3v14M8 11h8M8 15h8", kette: "M3 3l3 3M7 7l2.5 2.5M10.5 10.5L12 12M15.5 10.5a5 5 0 100 10 5 5 0 000-10M15.5 13.5v4M13.5 15.5h4",
    glas: "M6 4h12l-3 8 4 8H5l4-8zM12 7v9M10 13l2 3 2-3", hagel: "M12 12l-2-7 4 0zM12 12l7-2 0 4zM12 12l2 7-4 0zM12 12l-7 2 0-4zM5 5l2 2M19 19l-2-2", rausch: "M4 18l4-6 3 3 5-8 4 4M16 7h4v4", scanner: "M12 12l6-7M12 4a8 8 0 108 8M12 8a4 4 0 104 4", paket: "M4 8l8-4 8 4v8l-8 4-8-4zM4 8l8 4 8-4M12 12v8", misch: "M4 8h9a4 4 0 014 4M17 12l-3-2M17 12l2-3M20 16h-9a4 4 0 01-4-4M7 12l3 2M7 12l-2 3"
  };
  const symbol = (id, klasse) => '<svg class="sym ' + (klasse || "") + '" viewBox="0 0 24 24" aria-hidden="true"><path d="' + (B[id] || B.paket) + '"/></svg>';

  // g: Häufigkeit; selten: rahmt die Karte anders und kommt nach Bossen bevorzugt; je: eigener Text für Schiffe, deren Waffe keine Schüsse abgibt
  const MODULE = [
    { id: "zwilling", name: "Zwillingsrohr", max: 3, g: 8, text: n => "Ein Schuss mehr nebeneinander (dann " + (n + 1) + ").", je: { blitz: n => "Ein Blitz mehr zur gleichen Zeit (dann " + (n + 1) + ").", lanze: n => "Eine Strahllanze mehr nebeneinander (dann " + (n + 1) + ").", schwarm: n => "Eine Biene mehr (dann " + (n + 3) + ")." } },
    { id: "faecher", name: "Fächerschuss", max: 3, g: 8, text: n => n > 1 ? "Noch zwei schräge Schüsse dazu (dann " + n * 2 + ")." : "Zwei zusätzliche Schüsse schräg nach vorn.", je: { blitz: () => "Zwei Funkenbälle fliegen schräg nach vorn mit.", lanze: n => n > 1 ? "Noch zwei schräge Lanzen dazu (dann " + n * 2 + ")." : "Zwei zusätzliche Lanzen schräg nach vorn." } },
    { id: "takt", name: "Schnellfeuer", max: 4, g: 10, text: () => "Die Kanone schießt 20 % schneller." },
    { id: "wucht", name: "Schwere Ladung", max: 4, g: 10, text: () => "Schüsse richten 30 % mehr Schaden an und stoßen stärker." },
    { id: "durch", name: "Durchschlag", max: 3, g: 7, text: n => "Schüsse gehen durch " + (n === 1 ? "ein Ziel" : n + " Ziele") + " hindurch.", je: { blitz: () => "Der Blitz springt ein Ziel weiter.", lanze: () => "Die Lanze verliert auf ihrem Weg nichts mehr und trifft 15 % härter.", schwarm: () => "Jede Biene sticht einmal öfter zu, bevor sie zurückkommt." } },
    { id: "prall", name: "Querschläger", max: 3, g: 7, text: n => "Schüsse springen nach dem Treffer zu " + (n === 1 ? "einem weiteren Ziel" : n + " weiteren Zielen") + ".", je: { blitz: () => "Der Blitz springt ein Ziel weiter.", lanze: n => "Die Lanze springt am Ende zu " + (n === 1 ? "einem weiteren Ziel" : n + " weiteren Zielen") + "." } },
    { id: "heck", name: "Heckkanone", max: 2, g: 6, text: n => n > 1 ? "Zwei Schüsse nach hinten statt einem." : "Schießt gleichzeitig nach hinten.", je: { blitz: n => n > 1 ? "Zwei Blitze nach hinten statt einem." : "Ein Blitz schlägt gleichzeitig nach hinten.", lanze: n => n > 1 ? "Zwei Lanzen nach hinten statt einer." : "Eine Lanze sticht gleichzeitig nach hinten." } },
    { id: "ziel", name: "Zielsuche", max: 2, g: 6, text: n => n > 1 ? "Schüsse biegen noch schärfer zum Ziel ab." : "Schüsse biegen von selbst zum nächsten Ziel ab.", je: { blitz: () => "Der Blitz greift weiter zur Seite und 15 % weiter.", lanze: () => "Die Lanze rastet auf Ziele neben ihrer Bahn ein.", schwarm: () => "Die Bienen fliegen schneller und weiter hinaus." } },
    { id: "blitz", name: "Kettenblitz", max: 3, g: 7, text: n => "Jeder vierte Treffer schlägt als Blitz auf " + (n + 1) + " Ziele in der Nähe über." },
    { id: "brand", name: "Sprengköpfe", max: 3, g: 7, text: n => "Jeder " + [0, "sechste", "vierte", "dritte"][n] + " Schuss explodiert und trifft alles im Umkreis." },
    { id: "rakete", name: "Raketenwerfer", max: 4, g: 7, text: n => (n === 1 ? "Startet alle drei Sekunden eine Rakete, die ihr Ziel selbst sucht." : "Alle drei Sekunden " + n + " Raketen.") },
    { id: "drohne", name: "Begleitdrohne", max: 3, g: 6, text: n => n > 1 ? "Eine Drohne mehr (dann " + n + ")." : "Eine Drohne fliegt mit und schießt auf eigene Faust." },
    { id: "klinge", name: "Klingenkranz", max: 3, g: 6, text: n => (n + 1) + " Klingen kreisen ums Schiff, zerschneiden Brocken und fangen Schüsse ab." },
    { id: "spur", name: "Plasmaspur", max: 2, g: 6, text: n => n > 1 ? "Die Spur brennt länger und heißer." : "Das Triebwerk zieht eine brennende Spur. Wer hineinfliegt, verglüht." },
    { id: "hagel", name: "Splitterhagel", max: 3, g: 7, text: n => "Zerstörte Brocken schleudern " + (n + 2) + " Splitter, die andere treffen." },
    { id: "schild", name: "Schildzelle", max: 3, g: 7, text: () => "Der Schild hält einen Treffer mehr aus." },
    { id: "lader", name: "Schildlader", max: 2, g: 6, text: () => "Der Schild lädt früher und 40 % schneller wieder auf." },
    { id: "rumpf", name: "Hüllenplatte", max: 3, g: 6, text: () => "Der Rumpf hält einen Treffer mehr aus und wird sofort um zwei repariert." },
    { id: "schub", name: "Nachbrenner", max: 3, g: 6, text: () => "12 % schneller, und das Schiff spricht flotter an." },
    { id: "sprung", name: "Sprungspule", max: 3, g: 6, text: n => n === 2 ? "Zwei Sprünge hintereinander möglich." : "Der Sprung lädt 25 % schneller und trifft härter." },
    { id: "magnet", name: "Magnetfeld", max: 2, g: 4, text: () => "Kristalle und Fundstücke kommen von viel weiter her." },
    { id: "gier", name: "Bergungsgreifer", max: 3, g: 5, text: () => "25 % mehr Kristalle aus jedem Brocken." },
    { id: "nova", name: "Nova-Spule", max: 3, g: 5, text: () => "Die Nova lädt 30 % schneller und reicht weiter." },
    { id: "rausch", name: "Im Rausch", max: 2, g: 5, text: n => "Je höher die Serie, desto schneller schießt die Kanone (bis " + n * 30 + " % mehr)." },
    { id: "zeit", name: "Reflexe", max: 1, g: 3, selten: true, text: () => "Nach jedem Treffer läuft die Zeit zwei Sekunden lang langsamer – nur für dich nicht." },
    { id: "ersatz", name: "Zweites Herz", max: 1, g: 3, selten: true, text: () => "Einmal im Flug: Statt zu zerbrechen, zündet das Schiff eine Nova und fliegt mit zwei Rumpf weiter." },
    { id: "glas", name: "Überspannung", max: 1, g: 3, selten: true, text: () => "60 % mehr Schaden. Dafür hält der Rumpf einen Treffer weniger aus." },
    { id: "strahl", name: "Strahlenkanone", max: 3, g: 7, text: n => n > 1 ? "Der Strahl brennt länger und 40 % heißer." : "Alle sieben Sekunden brennt ein Strahl nach vorn, durch alles hindurch." },
    { id: "loch", name: "Taschenloch", max: 3, g: 7, text: n => n > 1 ? "Das kleine Schwarze Loch kommt öfter, zieht weiter und platzt stärker." : "Alle acht Sekunden ein kleines Schwarzes Loch: Es zieht alles zusammen und platzt dann." },
    { id: "frost", name: "Frostkern", max: 3, g: 7, text: n => n > 1 ? "Ziele frieren schneller ein und bleiben länger starr." : "Treffer kühlen das Ziel ab, bis es einfriert. Was gefroren ist, zerspringt leichter." },
    { id: "ring", name: "Rundumschlag", max: 3, g: 6, text: n => "Jede " + ["", "zehnte", "achte", "sechste"][n] + " Salve geht zusätzlich in alle Richtungen (" + (6 + 4 * n) + " Schüsse)." },
    { id: "kristall", name: "Kristallwerfer", max: 3, g: 6, text: n => n > 1 ? "Die Kristallgeschosse schlagen deutlich härter ein." : "Jeder eingesammelte Kristall schießt als Splitter auf das nächste Ziel los." },
    { id: "minen", name: "Minenleger", max: 3, g: 6, text: n => n > 1 ? "Mehr Minen zugleich, und sie reißen mehr mit." : "Legt im Flug Minen hinter dir ab. Sie warten, bis etwas zu nahe kommt." },
    { id: "nachbild", name: "Nachbild", max: 2, g: 5, text: n => n > 1 ? "Das Nachbild hält länger und schießt doppelt so schnell." : "Nach jedem Sprung bleibt ein Trugbild stehen: lenkt Gegner ab, schießt und platzt am Ende." },
    { id: "ramm", name: "Rammsporn", max: 2, g: 5, text: n => n > 1 ? "Jetzt zerschellen auch mittlere Brocken an deinem Bug." : "Kleine Brocken und Drohnen zerschellen an deinem Bug, ohne dich zu treffen." },
    { id: "spiegel", name: "Spiegelschild", max: 2, g: 5, text: n => "Solange der Schild hält, wirft er " + (n > 1 ? "drei von vier Schüssen" : "jeden zweiten Schuss") + " auf den Schützen zurück." },
    { id: "abwehr", name: "Abwehrlaser", max: 3, g: 5, text: n => n > 1 ? "Der Laser schießt schneller und trifft weiter draußen." : "Ein kleiner Laser holt feindliche Schüsse in deiner Nähe herunter." },
    { id: "nerven", name: "Nervenkitzel", max: 2, g: 5, text: n => "Haarscharf vorbei zahlt sich aus: zwei Sekunden lang " + n * 25 + " % schneller schießen, und die Nova lädt mit." },
    { id: "flicken", name: "Bordwerkstatt", max: 1, g: 3, selten: true, text: () => "Nach jeder geschafften Station wird der Rumpf um einen Treffer repariert." },
    { id: "weitblick", name: "Weitblick", max: 1, g: 3, selten: true, text: () => "Ab jetzt steht bei jeder Wahl eine Karte mehr zur Verfügung." },

    // Verschmelzungen: aus = [Zutat, nötige Stufe]
    { id: "gewitter", name: "Gewitterkranz", max: 1, g: 0, aus: [["klinge", 2], ["blitz", 1]], text: () => "Jeder Treffer einer Klinge schlägt als Blitz auf drei weitere Ziele über. Dazu eine Klinge mehr." },
    { id: "schwarm", name: "Schwarmraketen", max: 1, g: 0, aus: [["rakete", 2], ["hagel", 1]], text: () => "Raketen zerlegen sich beim Einschlag in vier kleine, die sich eigene Ziele suchen." },
    { id: "sonnenlanze", name: "Sonnenlanze", max: 1, g: 0, aus: [["strahl", 2], ["heck", 1]], text: () => "Der Strahl brennt nach vorn und nach hinten, doppelt so breit und eine Sekunde länger." },
    { id: "eiszeit", name: "Eiszeit", max: 1, g: 0, aus: [["frost", 2], ["nova", 1]], text: () => "Die Nova friert alles ein, was sie nicht zerlegt. Und sie lädt schneller an Gefrorenem." },
    { id: "kollaps", name: "Kollaps", max: 1, g: 0, aus: [["loch", 2], ["brand", 1]], text: () => "Das Taschenloch reißt alles aus doppelter Entfernung an sich und endet in einer gewaltigen Explosion." },
    { id: "doppel", name: "Doppelgänger", max: 1, g: 0, aus: [["nachbild", 1], ["drohne", 1]], text: () => "Ein Trugbild deines Schiffs fliegt von nun an gespiegelt mit und schießt, wenn du schießt." },
    { id: "kometenritt", name: "Kometenritt", max: 1, g: 0, aus: [["sprung", 1], ["spur", 1]], text: () => "Jeder Sprung zieht eine Feuerwand hinter sich her und schlägt am Ende ein wie ein Komet." },
    { id: "bollwerk", name: "Bollwerk", max: 1, g: 0, aus: [["schild", 2], ["spiegel", 1]], text: () => "Jeder Treffer auf den Schild löst eine Druckwelle aus. Danach lädt der Schild doppelt so schnell." },
    { id: "kristallsturm", name: "Kristallsturm", max: 1, g: 0, aus: [["kristall", 2], ["magnet", 1]], text: () => "Aus jedem Kristall werden drei Geschosse, und sie gehen durch zwei Ziele hindurch." }
  ];
  const FUSIONEN = MODULE.filter(x => x.aus);
  const fusionBereit = (f, m) => !m[f.id] && f.aus.every(z => (m[z[0]] || 0) >= z[1]);
  // Führt diese Karte zu einer Verschmelzung? Nur wenn die andere Zutat schon da ist; bereit = mit dieser Karte ist es so weit
  function fuehrtZu(id, m) {
    for (const f of FUSIONEN) { const i = f.aus.findIndex(z => z[0] === id); if (i < 0 || m[f.id] || !(m[f.aus[1 - i][0]] > 0) || (m[id] || 0) >= f.aus[i][1]) continue; return { f, mit: nachId[f.aus[1 - i][0]], bereit: (m[id] || 0) + 1 >= f.aus[i][1] && m[f.aus[1 - i][0]] >= f.aus[1 - i][1] }; }
    return null;
  }
  const text = (x, n, form) => (x.je && x.je[form] || x.text)(n);
  const nachId = {}; MODULE.forEach(m => { nachId[m.id] = m; });

  // Preise in Kristallen je Stufe; text(n) beschreibt Stufe n
  const WERFT = [
    { id: "rumpf", name: "Rumpf", max: 5, preis: [50, 130, 300, 600, 1100], text: () => "+1 Rumpf: ein Treffer mehr, bis das Schiff zerbricht" },
    { id: "schild", name: "Schild", max: 5, preis: [70, 160, 340, 650, 1200], text: n => n % 2 ? "+1 Schild: ein Treffer mehr, der sich wieder auflädt" : "Schild lädt 20 % schneller" },
    { id: "kanone", name: "Kanone", max: 5, preis: [60, 150, 320, 650, 1200], text: () => "+12 % Schaden" },
    { id: "takt", name: "Ladewerk", max: 5, preis: [60, 150, 320, 650, 1200], text: () => "+8 % Schussfolge" },
    { id: "schub", name: "Triebwerk", max: 5, preis: [40, 110, 240, 480, 900], text: () => "+5 % Tempo, spricht schneller an" },
    { id: "sprung", name: "Sprungantrieb", max: 3, preis: [80, 220, 520], text: () => "Sprung lädt 12 % schneller" },
    { id: "nova", name: "Nova-Kammer", max: 3, preis: [80, 220, 520], text: n => n === 1 ? "Startet mit halb geladener Nova" : "Nova lädt 15 % schneller" },
    { id: "magnet", name: "Magnetbügel", max: 3, preis: [40, 120, 300], text: () => "Zieht Kristalle aus 30 % größerem Umkreis an" },
    { id: "paket", name: "Startpaket", max: 3, preis: [120, 350, 900], text: n => "Jeder Flug beginnt mit " + (n === 1 ? "einem Modul" : n + " Modulen") + " deiner Wahl" },
    { id: "scanner", name: "Scanner", max: 1, preis: [400], text: () => "Vier statt drei Module zur Auswahl" },
    { id: "misch", name: "Umtausch", max: 3, preis: [80, 200, 450], text: n => (n === 1 ? "Einmal" : n + "-mal") + " im Flug neue Module zeigen lassen" },
    { id: "frachtraum", name: "Frachtraum", max: 3, preis: [200, 550, 1200], text: () => "10 % mehr Kristalle aus allem" },
    { id: "kapsel", name: "Rettungskapsel", max: 2, preis: [800, 2200], text: n => (n === 1 ? "Einmal" : "Zweimal") + " im Flug: Nach dem Absturz geht es am Anfang der Station weiter" }
  ];

  const SCHIFFE = [
    { id: "falke", name: "Falke", preis: 0, waffe: "Pulskanone", text: "Ausgewogen. Zuverlässige Pulskanone.", rumpf: 4, schild: 2, tempo: 1, takt: 5.4, schaden: 1, v: 860, weit: 0.86, form: "puls", lack: [1, 0.36, 0.06] },
    { id: "hornisse", name: "Hornisse", preis: 450, waffe: "Nadelwerfer", text: "Schnell und wendig, hält wenig aus. Spuckt Nadeln in dichter Folge.", rumpf: 3, schild: 2, tempo: 1.16, takt: 11, schaden: 0.52, v: 980, weit: 0.62, form: "nadel", lack: [0.06, 0.7, 0.95], sprung: 0.8 },
    { id: "amboss", name: "Amboss", preis: 800, waffe: "Schrotkanone", text: "Langsam und zäh. Eine Ladung Schrot, je näher, desto besser.", rumpf: 6, schild: 2, tempo: 0.88, takt: 1.9, schaden: 0.86, v: 800, weit: 0.5, form: "schrot", lack: [0.95, 0.66, 0.08] },
    { id: "rochen", name: "Rochen", preis: 1200, waffe: "Blitzwerfer", text: "Schlägt als Blitz ein und springt auf das nächste Ziel über. Trifft immer, reicht aber nicht weit.", rumpf: 4, schild: 3, tempo: 1.06, takt: 6.5, schaden: 0.68, v: 5200, weit: 0.066, form: "blitz", lack: [0.12, 0.34, 1] },
    { id: "narwal", name: "Narwal", preis: 2000, waffe: "Strahllanze", text: "Lädt auf und sticht dann mit einem Strahl durch alles, was in einer Linie steht.", rumpf: 4, schild: 2, tempo: 0.97, takt: 1.25, schaden: 4.6, v: 7000, weit: 0.114, form: "lanze", lack: [0.04, 0.62, 0.52] },
    { id: "hummel", name: "Hummel", preis: 3000, waffe: "Bienenschwarm", text: "Drei Bienen fliegen aus und stechen von selbst zu. Du kannst dich ganz aufs Fliegen konzentrieren.", rumpf: 5, schild: 2, tempo: 0.93, takt: 3.4, schaden: 0.62, v: 840, weit: 0.62, form: "schwarm", lack: [1, 0.55, 0.03] }
  ];
  const LACKE = [
    { id: "werk", name: "Werkslack", f: null }, { id: "rot", name: "Mennige", f: [0.85, 0.05, 0.03] }, { id: "blau", name: "Eisblau", f: [0.08, 0.38, 0.95] }, { id: "gruen", name: "Giftgrün", f: [0.25, 0.85, 0.1] },
    { id: "violett", name: "Nachtviolett", f: [0.42, 0.1, 0.85] }, { id: "rosa", name: "Rosa", f: [1, 0.2, 0.5] }, { id: "weiss", name: "Mondstaub", f: [0.85, 0.8, 0.72] }, { id: "schwarz", name: "Ruß", f: [0.03, 0.03, 0.035] },
    { id: "kupfer", name: "Kupfer", f: [0.7, 0.2, 0.06] }, { id: "lagune", name: "Lagune", f: [0.02, 0.5, 0.42] }, { id: "dotter", name: "Dotter", f: [1, 0.55, 0.01] }, { id: "pflaume", name: "Pflaume", f: [0.28, 0.015, 0.14] }
  ];

  // Alle Zahlen des Schiffs aus Bauart, Werft (a) und Modulen (m); schwer: 0 leicht, 1 normal, 2 schwer
  function werte(bauart, a, m, schwer) {
    const s = SCHIFFE[bauart], x = id => a[id] || 0, k = id => m[id] || 0;
    const salve = 1 + k("zwilling"), jeSchuss = [1, 0.74, 0.62, 0.55][k("zwilling")];
    const grund = (1 + 0.12 * x("kanone")) * (1 + 0.3 * k("wucht")) * (1 + 0.6 * k("glas"));      // Stärke unabhängig von der Bauart, für alles, was nicht aus der Kanone kommt
    return {
      bauart, form: s.form, rumpfMax: Math.max(1, s.rumpf + x("rumpf") + k("rumpf") - k("glas") + (schwer === 0 ? 3 : 0)), schildMax: s.schild + Math.ceil(x("schild") / 2) + k("schild"),
      schildPause: 6.2 * Math.pow(0.72, k("lader")) * (k("bollwerk") ? 0.6 : 1), schildTakt: 3 * Math.pow(0.8, Math.floor(x("schild") / 2)) * Math.pow(0.6, k("lader")) * (k("bollwerk") ? 0.5 : 1),
      grund, schaden: s.schaden * grund, takt: s.takt * (1 + 0.08 * x("takt")) * (1 + 0.2 * k("takt")), rausch: 0.3 * k("rausch"),
      v: s.v, weit: s.weit, stoss: 1 + 0.5 * k("wucht"), dicke: 1 + 0.16 * k("wucht"), salve, jeSchuss, faecher: k("faecher"), heck: k("heck"), durch: k("durch"), prall: k("prall"), ziel: k("ziel"), blitz: k("blitz"), brand: k("brand"),
      raketen: k("rakete"), drohnen: k("drohne"), klingen: k("klinge") ? k("klinge") + 1 + k("gewitter") : 0, spur: k("spur"), hagel: k("hagel"),
      tempo: 335 * s.tempo * (1 + 0.05 * x("schub")) * (1 + 0.12 * k("schub")), kraft: 1150 * s.tempo * (1 + 0.08 * x("schub")) * (1 + 0.16 * k("schub")),
      sprungZeit: 2.6 * (s.sprung || 1) * Math.pow(0.88, x("sprung")) * Math.pow(0.75, k("sprung") > 1 ? k("sprung") - 1 : k("sprung")), sprungMax: k("sprung") >= 2 ? 2 : 1, sprungSchaden: 4 * (1 + 0.5 * k("sprung")) * (1 + 0.12 * x("kanone")),
      magnet: 120 * (1 + 0.3 * x("magnet")) * (1 + 0.8 * k("magnet")), gier: (1 + 0.25 * k("gier")) * (1 + 0.1 * x("frachtraum")), novaTempo: (1 + 0.15 * Math.max(0, x("nova") - 1)) * (1 + 0.3 * k("nova")), novaWeit: 520 * (1 + 0.14 * k("nova")), novaSchaden: 16 * (1 + 0.25 * k("nova")) * (1 + 0.12 * x("kanone")), novaStart: x("nova") ? 0.5 : 0.2,
      zeit: k("zeit"), ersatz: k("ersatz"),
      strahl: k("strahl"), loch: k("loch"), frost: k("frost"), ring: k("ring"), kristall: k("kristall"), minen: k("minen"), nachbild: k("nachbild"), ramm: k("ramm"), spiegel: k("spiegel"), abwehr: k("abwehr"), nerven: k("nerven"), flicken: k("flicken"), weitblick: k("weitblick"),
      gewitter: k("gewitter"), schwarm: k("schwarm"), sonnenlanze: k("sonnenlanze"), eiszeit: k("eiszeit"), kollaps: k("kollaps"), doppel: k("doppel"), kometenritt: k("kometenritt"), bollwerk: k("bollwerk"), kristallsturm: k("kristallsturm")
    };
  }

  const WAFFEN = new Set(["zwilling", "faecher", "takt", "wucht", "durch", "prall", "heck", "ziel", "blitz", "brand", "rakete", "drohne", "klinge", "spur", "hagel", "rausch", "glas", "strahl", "loch", "frost", "ring", "kristall", "minen", "gewitter", "schwarm", "sonnenlanze", "kollaps", "doppel", "kristallsturm"]);
  // n verschiedene Karten ziehen: nur was noch ausbaubar ist, gewichtet; mindestens eine Waffe und etwas anderes; begehrt = Vorliebe für Seltenes (nach Bossen).
  // Ist eine Verschmelzung bereit, liegt sie als erste Karte da. Was zu einer angefangenen Verschmelzung fehlt, kommt etwas öfter.
  function ziehen(m, n, begehrt, zufall) {
    const z = zufall || Math.random, offen = MODULE.filter(x => !x.aus && (m[x.id] || 0) < x.max).map(x => ({ x, g: x.g * (x.selten && begehrt ? 4 : 1) * (m[x.id] ? 1.25 : 1) * (fuehrtZu(x.id, m) ? 1.7 : 1) })), bereit = FUSIONEN.filter(f => fusionBereit(f, m)), aus = bereit.length ? [bereit[Math.floor(z() * bereit.length)]] : [];
    const zug = L => { let s = L.reduce((a, b) => a + b.g, 0) * z(), i = 0; while (i < L.length - 1 && (s -= L[i].g) > 0) i++; const w = L[i]; offen.splice(offen.indexOf(w), 1); aus.push(w.x); };
    while (aus.length < n && offen.length) { const w = aus.some(x => WAFFEN.has(x.id)), a = aus.some(x => !WAFFEN.has(x.id)); let L = offen; if (aus.length >= n - 1) { const f = offen.filter(o => !w ? WAFFEN.has(o.x.id) : !a ? !WAFFEN.has(o.x.id) : true); if (f.length) L = f; } zug(L); }
    return aus;
  }
  A.Ausbau = { MODULE, FUSIONEN, WAFFEN, WERFT, SCHIFFE, LACKE, nachId, werte, ziehen, symbol, text, fuehrtZu, fusionBereit };
})(window.AST);
