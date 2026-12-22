// module.js — was man ausbauen kann. Drei Listen:
//   MODULE  Karten nach jeder Welle, gelten nur für den laufenden Flug (m = eingebaute Stufen)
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
    glas: "M6 4h12l-3 8 4 8H5l4-8zM12 7v9M10 13l2 3 2-3", hagel: "M12 12l-2-7 4 0zM12 12l7-2 0 4zM12 12l2 7-4 0zM12 12l-7 2 0-4zM5 5l2 2M19 19l-2-2", rausch: "M4 18l4-6 3 3 5-8 4 4M16 7h4v4", scanner: "M12 12l6-7M12 4a8 8 0 108 8M12 8a4 4 0 104 4", paket: "M4 8l8-4 8 4v8l-8 4-8-4zM4 8l8 4 8-4M12 12v8", misch: "M4 8h9a4 4 0 014 4M17 12l-3-2M17 12l2-3M20 16h-9a4 4 0 01-4-4M7 12l3 2M7 12l-2 3"
  };
  const symbol = (id, klasse) => '<svg class="sym ' + (klasse || "") + '" viewBox="0 0 24 24" aria-hidden="true"><path d="' + (B[id] || B.paket) + '"/></svg>';

  // gewicht: Häufigkeit; selten: rahmt die Karte anders und kommt nach Bossen bevorzugt
  const MODULE = [
    { id: "zwilling", name: "Zwillingsrohr", max: 3, g: 8, text: n => "Ein Schuss mehr nebeneinander (dann " + (n + 1) + ")." },
    { id: "faecher", name: "Fächerschuss", max: 3, g: 8, text: n => n > 1 ? "Noch zwei schräge Schüsse dazu (dann " + n * 2 + ")." : "Zwei zusätzliche Schüsse schräg nach vorn." },
    { id: "takt", name: "Schnellfeuer", max: 4, g: 10, text: () => "Die Kanone schießt 20 % schneller." },
    { id: "wucht", name: "Schwere Ladung", max: 4, g: 10, text: () => "Schüsse richten 30 % mehr Schaden an und stoßen stärker." },
    { id: "durch", name: "Durchschlag", max: 3, g: 7, text: n => "Schüsse gehen durch " + (n === 1 ? "ein Ziel" : n + " Ziele") + " hindurch." },
    { id: "prall", name: "Querschläger", max: 3, g: 7, text: n => "Schüsse springen nach dem Treffer zu " + (n === 1 ? "einem weiteren Ziel" : n + " weiteren Zielen") + "." },
    { id: "heck", name: "Heckkanone", max: 2, g: 6, text: n => n > 1 ? "Zwei Schüsse nach hinten statt einem." : "Schießt gleichzeitig nach hinten." },
    { id: "ziel", name: "Zielsuche", max: 2, g: 6, text: n => n > 1 ? "Schüsse biegen noch schärfer zum Ziel ab." : "Schüsse biegen von selbst zum nächsten Ziel ab." },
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
    { id: "glas", name: "Überspannung", max: 1, g: 3, selten: true, text: () => "60 % mehr Schaden. Dafür hält der Rumpf einen Treffer weniger aus." }
  ];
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
    { id: "misch", name: "Umtausch", max: 3, preis: [80, 200, 450], text: n => (n === 1 ? "Einmal" : n + "-mal") + " im Flug neue Module zeigen lassen" }
  ];

  const SCHIFFE = [
    { id: "falke", name: "Falke", preis: 0, waffe: "Pulskanone", text: "Ausgewogen. Zuverlässige Pulskanone.", rumpf: 4, schild: 2, tempo: 1, takt: 5.4, schaden: 1, v: 860, weit: 0.86, form: "puls", lack: [1, 0.36, 0.06] },
    { id: "hornisse", name: "Hornisse", preis: 450, waffe: "Nadelwerfer", text: "Schnell und wendig, hält wenig aus. Spuckt Nadeln in dichter Folge.", rumpf: 3, schild: 2, tempo: 1.16, takt: 11, schaden: 0.52, v: 980, weit: 0.62, form: "nadel", lack: [0.06, 0.7, 0.95], sprung: 0.8 },
    { id: "amboss", name: "Amboss", preis: 800, waffe: "Schrotkanone", text: "Langsam und zäh. Eine Ladung Schrot, je näher, desto besser.", rumpf: 6, schild: 2, tempo: 0.88, takt: 1.9, schaden: 0.86, v: 800, weit: 0.5, form: "schrot", lack: [0.95, 0.66, 0.08] }
  ];
  const LACKE = [
    { id: "werk", name: "Werkslack", f: null }, { id: "rot", name: "Mennige", f: [0.85, 0.05, 0.03] }, { id: "blau", name: "Eisblau", f: [0.08, 0.38, 0.95] }, { id: "gruen", name: "Giftgrün", f: [0.25, 0.85, 0.1] },
    { id: "violett", name: "Nachtviolett", f: [0.42, 0.1, 0.85] }, { id: "rosa", name: "Rosa", f: [1, 0.2, 0.5] }, { id: "weiss", name: "Mondstaub", f: [0.85, 0.8, 0.72] }, { id: "schwarz", name: "Ruß", f: [0.03, 0.03, 0.035] }
  ];

  // Alle Zahlen des Schiffs aus Bauart, Werft (a) und Modulen (m); schwer: 0 leicht, 1 normal, 2 schwer
  function werte(bauart, a, m, schwer) {
    const s = SCHIFFE[bauart], x = id => a[id] || 0, k = id => m[id] || 0;
    const salve = 1 + k("zwilling"), jeSchuss = [1, 0.74, 0.62, 0.55][k("zwilling")];
    return {
      bauart, form: s.form, rumpfMax: Math.max(1, s.rumpf + x("rumpf") + k("rumpf") - k("glas") + (schwer === 0 ? 3 : 0)), schildMax: s.schild + Math.ceil(x("schild") / 2) + k("schild"),
      schildPause: 6.2 * Math.pow(0.72, k("lader")), schildTakt: 3 * Math.pow(0.8, Math.floor(x("schild") / 2)) * Math.pow(0.6, k("lader")),
      schaden: s.schaden * (1 + 0.12 * x("kanone")) * (1 + 0.3 * k("wucht")) * (1 + 0.6 * k("glas")), takt: s.takt * (1 + 0.08 * x("takt")) * (1 + 0.2 * k("takt")), rausch: 0.3 * k("rausch"),
      v: s.v, weit: s.weit, stoss: 1 + 0.5 * k("wucht"), dicke: 1 + 0.16 * k("wucht"), salve, jeSchuss, faecher: k("faecher"), heck: k("heck"), durch: k("durch"), prall: k("prall"), ziel: k("ziel"), blitz: k("blitz"), brand: k("brand"),
      raketen: k("rakete"), drohnen: k("drohne"), klingen: k("klinge") ? k("klinge") + 1 : 0, spur: k("spur"), hagel: k("hagel"),
      tempo: 335 * s.tempo * (1 + 0.05 * x("schub")) * (1 + 0.12 * k("schub")), kraft: 1150 * s.tempo * (1 + 0.08 * x("schub")) * (1 + 0.16 * k("schub")),
      sprungZeit: 2.6 * (s.sprung || 1) * Math.pow(0.88, x("sprung")) * Math.pow(0.75, k("sprung") > 1 ? k("sprung") - 1 : k("sprung")), sprungMax: k("sprung") >= 2 ? 2 : 1, sprungSchaden: 4 * (1 + 0.5 * k("sprung")) * (1 + 0.12 * x("kanone")),
      magnet: 120 * (1 + 0.3 * x("magnet")) * (1 + 0.8 * k("magnet")), gier: 1 + 0.25 * k("gier"), novaTempo: (1 + 0.15 * Math.max(0, x("nova") - 1)) * (1 + 0.3 * k("nova")), novaWeit: 520 * (1 + 0.14 * k("nova")), novaSchaden: 16 * (1 + 0.25 * k("nova")) * (1 + 0.12 * x("kanone")), novaStart: x("nova") ? 0.5 : 0.2,
      zeit: k("zeit"), ersatz: k("ersatz")
    };
  }

  const WAFFEN = new Set(["zwilling", "faecher", "takt", "wucht", "durch", "prall", "heck", "ziel", "blitz", "brand", "rakete", "drohne", "klinge", "spur", "hagel", "rausch", "glas"]);
  // n verschiedene Karten ziehen: nur was noch ausbaubar ist, gewichtet; mindestens eine Waffe und etwas anderes; begehrt = Vorliebe für Seltenes (nach Bossen)
  function ziehen(m, n, begehrt, zufall) {
    const z = zufall || Math.random, offen = MODULE.filter(x => (m[x.id] || 0) < x.max).map(x => ({ x, g: x.g * (x.selten && begehrt ? 4 : 1) * (m[x.id] ? 1.25 : 1) })), aus = [];
    const zug = L => { let s = L.reduce((a, b) => a + b.g, 0) * z(), i = 0; while (i < L.length - 1 && (s -= L[i].g) > 0) i++; const w = L[i]; offen.splice(offen.indexOf(w), 1); aus.push(w.x); };
    while (aus.length < n && offen.length) { const w = aus.some(x => WAFFEN.has(x.id)), a = aus.some(x => !WAFFEN.has(x.id)); let L = offen; if (aus.length >= n - 1) { const f = offen.filter(o => !w ? WAFFEN.has(o.x.id) : !a ? !WAFFEN.has(o.x.id) : true); if (f.length) L = f; } zug(L); }
    return aus;
  }
  A.Ausbau = { MODULE, WAFFEN, WERFT, SCHIFFE, LACKE, nachId, werte, ziehen, symbol };
})(window.AST);
