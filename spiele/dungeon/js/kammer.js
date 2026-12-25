// kammer.js — Das Zimmer des Ambros im Archiv (Ebene 1), der verschlossene Raum dahinter und der Keller darunter.
// Das Zimmer erzaehlt von Heuchelei und abgefangener Post, der hintere Raum davon, was das Schweigen gekostet hat, der Keller davon, was er
// mit den Erwachsenen gemacht hat, die zu viel gefragt haben. Was den Kindern geschehen ist, wird nicht beschrieben (Leitlinie im Kopf von
// geschichte.js). Nichts davon wird gestrichen oder abgeschwaecht, ohne vorher zu fragen.
// Kein Modul; globale Funktionen. Setzt geschichte.js (S), held.js (HELDEN), sprites.js (Zeichenhilfen) voraus.

function kammerTexte(h) {
  var person = HELDEN[h].person;
  return {
    sessel: [
      S("", "Ein Sessel aus rotem Samt, weicher als jedes Bett im Dorf. Daneben steht ein Kohlenbecken, und in der Ecke liegt ein Stapel Wolldecken."),
      S("", "Im zweiten Hungerwinter hat er von der Kanzel um Decken für die Armen gebeten. Die oberste hat die alte Agnes gewebt. Du kennst ihr Muster.")
    ],
    tisch: [
      S("", "Ein Krug vom guten Roten und eine Schale mit Zuckerwerk. „Für die Braven“ steht auf dem Deckel. Der Staub ringsum ist alt. Das Zuckerwerk ist frisch.")
    ],
    schrank: [
      S("", "Ein Schrank mit Glastüren, von innen verhängt. Der Schlüssel steckt. Er hat nicht damit gerechnet, dass hier jemand hereinkommt."),
      S("", "Auf dunklem Tuch liegen eine Haarschleife, ein Holzvogel, ein Schnitzmesser und ein Kamm. Lauter Sachen, wie Kinder sie in der Tasche haben. An jeder hängt ein Zettel: ein Name, ein Jahr, eine Nummer."),
      S("", "Ganz hinten ist ein Haken frei. Der Zettel dazu hängt schon da: „" + person + "“. Du reißt ihn ab und steckst ihn ein.")
    ],
    pult: [
      S("Hausbuch", "Ein dickes Buch, drei Spalten, seine kleine ordentliche Schrift: wer, wann, und was es gekostet hat."),
      S("Hausbuch", "„Hagen, Marthe: der Acker am Fluss.“\n„Schwester Ilse: kommt in die Küche.“\n„Der Bischof: sechs Fässer vom Roten.“\n„Brandt, der Schmied: glaubt seiner Schwester nicht. Kostet nichts.“"),
      S("", "So geht das dreißig Jahre zurück. Bei den meisten Namen steht hinten dasselbe wie bei Brandt.")
    ],
    werktisch: [
      S("", "Siegelwachs, eine kleine Lampe und ein Messer, so dünn, dass man damit jeden Brief aufbekommt und keiner es merkt. Daneben steht ein Korb mit Post für das Dorf. Der oberste Brief ist sieben Jahre alt."),
      S("", "Unter dem Korb liegt ein Zettel in einer groben, schiefen Schrift: „Wie weit geht ein guter Mann, wenn ihn keiner aufhält?“ Darunter steht in seiner: „Ich weiß es noch nicht.“")
    ],
    mantel: [
      S("", "Am Haken hängt ein grauer Mantel. Seiner kann es nicht sein, er wäre ihm viel zu lang. Du fasst ihn an. Er ist warm."),
      S("", "In der Tasche steckt ein Kärtchen: „Ich schaue wieder vorbei, wenn es so weit ist.“")
    ],
    wand: [
      S("", "Das Kruzifix hängt mit dem Gesicht zur Wand, und jemand hat ein Tuch darübergehängt. Wer hier am Abend gesessen ist, wollte keinen Zuschauer.")
    ],
    klappe: [
      S("", "Mitten im Teppich ist eine Falte. Darunter ist eine Klappe im Boden, schwere Eiche, mit einem Eisenring. Der Riegel ist oben."),
      S("", "Du ziehst ihn zurück und hebst sie an. Eine Leiter geht hinunter. Es riecht nach Seife und nach nassem Stein.")
    ]
  };
}

// Texte der Tuer im Zimmer: je nachdem, ob man Bertas Ersatzschluessel hat.
function kammerTuerSeiten(z) {
  if (z.schluessel) return [
    S("", "Der Ersatzschlüssel passt. Das Schloss geht ohne einen Laut auf, so gut ist es geölt. Dahinter ist es kalt und riecht nach Wachs.")
  ];
  return [
    S("", "Eine schmale Tür mit Eisenbeschlag, besser gepflegt als alles andere hier. Das Schloss ist neu. Auf der Schwelle liegt kein Staub."),
    S("", "Sie ist zu. Den Schlüssel trägt er sicher bei sich. Aber in jedem Haus gibt es jemanden, der einen zweiten hat.")
  ];
}

// Texte des Raums hinter der Tuer.
function geheimTexte(h) {
  var person = HELDEN[h].person;
  return {
    briefe: [
      S("", "Eine Truhe voller Briefe. An den Bischof, an den Rat in Aldrich, an eine Großmutter, an einen Bruder bei den Soldaten. Viele sind in Kinderschrift, mit großen, sorgfältigen Buchstaben. Abgeschickt worden ist keiner."),
      S("", "Du nimmst einen heraus und liest die erste Zeile. Dann legst du ihn wieder zurück.")
    ],
    spiegel: [
      S("", "Ein hoher Spiegel, mit einem Tuch verhängt. Du ziehst es weg. Du siehst das Zimmer, die Truhe und die Tür. Dich selbst siehst du erst nach einem Atemzug. Und neben dir steht einer im grauen Mantel und nickt dir zu."),
      S("", "Du drehst dich um. Da ist keiner. Das Tuch hängst du wieder über den Spiegel.")
    ],
    schrank: [
      S("", "Noch ein Schrank, größer als der vordere. Darin hängen Chorhemden, wie sie die Ministranten tragen. An jedem steckt ein Zettel mit einem Namen und einem Jahr. Es sind einunddreißig Jahre und viel mehr Namen."),
      S("", "Der älteste Zettel ist ganz vergilbt: „Berta Amsel“. Du nimmst ihn ab."),
      S("", "Das letzte Hemd ist neu, und der Zettel daran ist noch leer. Es hätte genau die Größe von " + person + ".")
    ],
    kratzer: [
      S("", "Neben dem Schrank hat jemand Buchstaben in die Wand geritzt, schief und tief. MARGIT, steht da. Und darunter, viel kleiner: Ich hab es gesagt.")
    ],
    tuerzu: [
      S("", "Die Tür, durch die du gekommen bist. Auf einmal hast du es eilig.")
    ]
  };
}

// Der Keller unter dem Teppich: Hier hat er Leute gehabt, die geredet haben, den Boten, einen Fuhrmann, einen mit einem Ehering.
// Alle drei sind Erwachsene, und das erkennt man an den Sachen, ohne dass es einer sagt.
function kellerTexte() {
  return {
    riemen: [
      S("", "An der Wand hängen Lederriemen, so breit wie ein Sattelgurt und frisch gefettet. In einer Schnalle steckt ein Ehering. Jemand hat ihn blank geputzt.")
    ],
    bank: [
      S("", "Eine Bank aus Eiche. An beiden Enden sitzt eine Winde, wie an einem Brunnen. Am Kopfende hängt ein Zettel in seiner ordentlichen Schrift: „Der Bote. Hat beim Wein geredet.“"),
      S("", "Am Fußende sind zwei Kreidestriche. Neben dem ersten steht „am Abend“, neben dem zweiten „am Morgen“. Dazwischen passt deine Hand.")
    ],
    wanne: [
      S("", "Die Wanne ist bis zum Rand voll. Das Wasser ist schwarz und eiskalt. Davor stehen die Stiefel eines Fuhrmanns, ordentlich nebeneinander."),
      S("", "Auf dem Schemel liegt das Gebetbuch vom Pfarrer, aufgeschlagen beim Miserere. Am Rand hat er angestrichen, wie weit er jedes Mal gekommen ist. Der letzte Strich steht hinter dem Amen.")
    ],
    loch: [
      S("", "In der Decke ist ein Loch, so groß wie ein Daumen. Du hörst oben die Kohlen knistern. Da steht sein Sessel.")
    ]
  };
}

// ---- Seiten, Hinweis und Wirkung je Gegenstand (spiel.js ruft das) ----------------------
function kammerSeiten(z, f) { return typeof f.text === "function" ? f.text(z) : f.text; }
// Gesehenes merken (Grundlage der Konfrontation mit Ambros) und sichern.
function kammerGesehen(z, f) {
  if (!z.beweise) z.beweise = {};
  if (f.sorte === "leiter") return;
  var key = (f.raum === "keller" ? "k_" : (f.geheim ? "g_" : "")) + (f.sorte === "tuerzu" ? "tuer" : f.sorte);
  z.beweise[key] = true;
  if (z.beweiseAlt) delete z.beweiseAlt[key];                  // in diesem Abstieg (erneut) gesehen: zaehlt wieder
  if (key === "g_schrank" && aufgabe("berta") !== "fertig") z.aufgaben.berta = "fund";      // Bertas Name haengt dort (dorfleute.js)
  if (f.raum === "keller") { var k = z.ebene.geheim.keller; k.gesehen[f.sorte] = 1; if (Object.keys(k.gesehen).length >= 3 && !k.zu && !kennt("klappe")) { k.zu = 1; k.zuT = 1.2; } }
  spielSpeichern();
}
var KAMMER_HINWEIS = { sessel: "Den Sessel ansehen", tisch: "Den Tisch ansehen", schrank: "In den Schrank schauen", pult: "Im Hausbuch lesen", werktisch: "Den Arbeitstisch ansehen", mantel: "Den Mantel ansehen", wand: "Unter das Tuch schauen",
  klappe: "Den Teppich zurückschlagen", briefe: "In die Truhe schauen", spiegel: "Den Spiegel aufdecken", kratzer: "Die Schrift lesen", riemen: "Die Riemen ansehen", bank: "Die Bank ansehen", wanne: "In die Wanne schauen", loch: "Das Loch in der Decke ansehen", leiter: "Hinaufsteigen" };
function kammerHinweis(z, f) {
  if (f.sorte === "tuer") return z.schluessel ? "E  —  Die Tür aufschließen" : "E  —  Die Tür ansehen";
  if (f.sorte === "tuerzu") return "E  —  Zurück ins Zimmer";
  if (f.sorte === "klappe" && z.beweise && z.beweise.klappe) return "E  —  In den Keller steigen";
  return "E  —  " + KAMMER_HINWEIS[f.sorte];
}
// Wird nach dem Gespraech gerufen: Tuer auf = in den Geheimraum und zurueck, Klappe = in den Keller.
function kammerFertig(z, f) {
  var g = z.ebene.geheim;
  if (!g) return null;
  if (f.sorte === "tuer" && z.schluessel && g.hinten) return function () { kammerWechsel(z, g.hinten.einX, g.hinten.einY); };
  if (f.sorte === "tuerzu") return function () { kammerWechsel(z, g.hinten.ausX, g.hinten.ausY); };
  if (f.sorte === "klappe" && g.keller) return function () { sfx("tuerauf"); kammerWechsel(z, g.keller.einX, g.keller.einY); };
  if (f.sorte === "leiter") return function () { if (g.keller.zu === 2) return; kammerWechsel(z, g.keller.ausX, g.keller.ausY); if (g.keller.zu === 3) { g.keller.zu = 4; mantelKommt(z); } };
  return null;
}
function kammerWechsel(z, x, y) {
  z.spieler.x = x; z.spieler.y = y; z.blendeT = 0.7; z.hitstopMs = 0;
}
// Die Leiter: Einmal ist die Klappe zu, wenn man hinaufwill. Er war da.
function leiterSeiten(z) {
  var k = z.ebene.geheim.keller;
  if (k.zu === 1) { k.zu = 2; return [S("", "Die Klappe ist zu. Oben geht jemand langsam durch das Zimmer. Dann ist es still, direkt über dir.")]; }
  if (k.zu === 2) { k.zu = 3; merken("klappe"); return [S("", "Der Riegel ist wieder offen. Du hörst nichts mehr und steigst hinauf.")]; }          // oben steht einer (orte2.js mantelKommt)
  return [S("", "Du steigst hinauf und legst die Klappe leise wieder zu.")];
}
// Laeuft mit (spiel.js): Schritte ueber einem, dann faellt der Riegel.
function kellerSchritt(z, dt) {
  var k = z.ebene.geheim && z.ebene.geheim.keller; if (!k || !(k.zuT > 0) || z.ebene.geheim.wo !== k) return;
  var v = k.zuT; k.zuT -= dt; if (v > 1 && k.zuT <= 1) sfx("schritte"); if (k.zuT <= 0) { sfx("tuerzu"); popup(z, z.spieler.x, z.spieler.y - 46, "Über dir ist jemand", "#c9b8d8"); z.finsterT = 1.4; }
}

// Ein verborgener Raum (karte.js hat ihn schon ausgegraben und freigehalten): Gegenstaende hinein, Rahmen merken.
function verborgenEinrichten(ebene, p, name, plaetze, texte, ein, aus) {
  var ix0 = p.x + 1, iy0 = p.y + 1, nx = p.w - 2, ny = p.h - 2, liste = [], i;
  var r = { name: name, rahmen: { x0: (p.x - 1) * KACHEL, y0: (p.y - 1) * KACHEL, x1: (p.x + p.w + 1) * KACHEL, y1: (p.y + p.h + 1) * KACHEL }, einX: (ix0 + Math.round(ein[0] * (nx - 1)) + 0.5) * KACHEL, einY: (iy0 + Math.round(ein[1] * (ny - 1)) + 0.5) * KACHEL, ausX: aus.x, ausY: aus.y + 22, gesehen: {} };
  for (i = 0; i < plaetze.length; i++) {
    var q = plaetze[i], gx = ix0 + Math.round(q[1] * (nx - 1)), gy = iy0 + Math.round(q[2] * (ny - 1));
    liste.push({ x: (gx + 0.5) * KACHEL, y: (gy + 0.5) * KACHEL, art: "kammer", sorte: q[0], text: q[0] === "leiter" ? leiterSeiten : texte[q[0]], gelesen: false, geheim: true, raum: name });
  }
  if (!ebene.geheim) ebene.geheim = { raeume: [], innen: false, wo: null, rahmen: r.rahmen };
  ebene.geheim.raeume.push(r); ebene.geheim[name] = r; return liste;
}
var GEHEIM_PLAETZE = [["spiegel", 0, 0], ["schrank", 1, 0], ["briefe", 0.5, 0.5], ["kratzer", 1, 0.75], ["tuerzu", 0.5, 1]];
var KELLER_PLAETZE = [["riemen", 0, 0], ["bank", 0.33, 0.5], ["wanne", 1, 0], ["loch", 0.7, 0.5], ["leiter", 0.5, 1]];

// Steht der Spieler in einem der verborgenen Raeume? Setzt ebene.geheim.innen und .wo (grafik.js und klang.js lesen es).
function imGeheim(ebene, sp) {
  var g = ebene && ebene.geheim;
  if (!g || !sp) return false;
  g.wo = null;
  for (var i = 0; i < g.raeume.length; i++) { var r = g.raeume[i].rahmen; if (sp.x > r.x0 && sp.x < r.x1 && sp.y > r.y0 && sp.y < r.y1) { g.wo = g.raeume[i]; g.rahmen = r; } }
  g.innen = !!g.wo;
  return g.innen;
}
function kachelVerborgen(ebene, gx, gy) {                       // gehoert die Kachel (oder ihre Mauer) zu einem verborgenen Raum?
  var l = ebene.geheim ? ebene.geheim.raeume : null; if (!l) return false;
  for (var i = 0; i < l.length; i++) { var r = l[i].rahmen; if ((gx + 1) * KACHEL > r.x0 && gx * KACHEL < r.x1 && (gy + 1) * KACHEL > r.y0 && gy * KACHEL < r.y1) return true; }
  return false;
}

// Platzbelegung in Bruchteilen der Rauminnenflaeche (x, y), je Gegenstand.
var KAMMER_PLAETZE = [
  ["tuer", 0.85, 0.55], ["sessel", 0.15, 0.25], ["tisch", 0.85, 0.2], ["schrank", 0.15, 0.85],
  ["pult", 0.85, 0.9], ["werktisch", 0.5, 0.95], ["wand", 0.5, 0], ["mantel", 0.1, 0.55], ["klappe", 0.45, 0.45]
];

// Stellt die Dinge in sein Zimmer (karte.js: Raum "gemach"). Gibt die Liste der Fundstuecke zurueck.
function kammerErzeugen(ebene, h) {
  var raum = ebene.raeume.filter(function (r) { return r.typ === "gemach"; })[0], i; if (!raum) return [];
  var ix0 = raum.x + 1, iy0 = raum.y + 1, nx = raum.w - 2, ny = raum.h - 2;
  var texte = kammerTexte(h), liste = [], belegt = {};
  liste.push({ x: (ix0 + nx / 2) * KACHEL, y: (iy0 + ny / 2) * KACHEL - 4000, art: "teppich", nx: nx, ny: ny, text: null, gelesen: true });
  for (i = 0; i < KAMMER_PLAETZE.length; i++) {
    var p = KAMMER_PLAETZE[i], tx = ix0 + Math.round(p[1] * (nx - 1)), ty = iy0 + Math.round(p[2] * (ny - 1));
    var frei = false;                                                // Platz belegt oder vor einer Tuer? dann ein freies Nachbarfeld im Raum nehmen
    for (var v = 0; v < 18 && !frei; v++) {
      var ordnung = [4, 1, 3, 5, 7, 0, 2, 6, 8][v % 9];
      var ax = tx + (ordnung % 3) - 1, ay = ty + Math.floor(ordnung / 3) - 1;
      if (ax < ix0 || ay < iy0 || ax >= ix0 + nx || ay >= iy0 + ny) continue;
      if (!belegt[ax + "," + ay] && begehbar(ebene, ax, ay) && (v >= 9 || !vorTuer(ebene, ax, ay))) { tx = ax; ty = ay; frei = true; }
    }
    if (!frei) continue;
    belegt[tx + "," + ty] = true;
    liste.push({ x: (tx + 0.5) * KACHEL, y: (ty + 0.5) * KACHEL, art: "kammer", sorte: p[0], gelesen: false,
                 text: p[0] === "tuer" ? kammerTuerSeiten : texte[p[0]] });
  }
  function fund(s) { return liste.filter(function (f) { return f.sorte === s; })[0]; }
  ebene.verborgen.forEach(function (r) {
    if (r.typ === "geheim" && fund("tuer")) liste = liste.concat(verborgenEinrichten(ebene, r, "hinten", GEHEIM_PLAETZE, geheimTexte(h), [0.5, 0.75], fund("tuer")));
    if (r.typ === "keller" && fund("klappe")) liste = liste.concat(verborgenEinrichten(ebene, r, "keller", KELLER_PLAETZE, kellerTexte(), [0.5, 0.75], fund("klappe")));
  });
  zustand.imGemach = false;
  zustand.gemach = { x0: ix0 * KACHEL, y0: iy0 * KACHEL, x1: (ix0 + nx) * KACHEL, y1: (iy0 + ny) * KACHEL };   // Bereich fuer die Musik
  return liste;
}

// Steht der Spieler im Gemach? Mit Spielraum, damit die Musik an der Tuer nicht hin- und herspringt.
function imGemach(z) {
  var g = z.gemach, sp = z.spieler;
  if (!g || z.ebenenNr !== 1 || !sp) return false;
  var rand = z.imGemach ? KACHEL * 1.2 : -KACHEL * 0.3;                 // Betreten: ein Stueck hinein. Verlassen: erst gut draussen.
  z.imGemach = sp.x > g.x0 - rand && sp.x < g.x1 + rand && sp.y > g.y0 - rand && sp.y < g.y1 + rand;
  return z.imGemach;
}

// ---- Zeichnen ---------------------------------------------------------------------
function kammerTeppich(ctx, f, camX, camY) {
  var sx = f.x - camX, sy = f.y + 4000 - camY, bw = f.nx * KACHEL / 2, bh = f.ny * KACHEL / 2;
  ctx.save(); ctx.globalAlpha = 0.85;
  function rr(x, y, w, h, r, f) { ctx.fillStyle = f; ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill(); }
  rr(sx - bw + 4, sy - bh + 4, 2 * bw - 8, 2 * bh - 8, 10, "#4a1218"); rr(sx - bw + 9, sy - bh + 9, 2 * bw - 18, 2 * bh - 18, 7, "#5e1a22");
  ctx.strokeStyle = "#a8873c"; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.roundRect(sx - bw + 7, sy - bh + 7, 2 * bw - 14, 2 * bh - 14, 8); ctx.stroke();
  ctx.restore();
  glut(ctx, sx, sy, Math.max(bw, bh) + 18, "200,60,60", 0.10 + Math.sin(ANIM * 2.3) * 0.02);   // schwaches, warmes Rot
}
function kammerKerze(ctx, sx, sy, s) {
  rc(ctx, sx - 1.5, sy - 8, 3, 8, "#e8dcc0");
  glut(ctx, sx, sy - 10, 14, "255,190,100", 0.32 + Math.sin(ANIM * 9 + s) * 0.08);
  kr(ctx, sx, sy - 10, 1.8, "#ffd37a");
}
function kammerZeichnen(ctx, f, camX, camY) {
  var sx = f.x - camX, sy = f.y - camY, g = f.gelesen;
  if (f.art === "teppich") { kammerTeppich(ctx, f, camX, camY); return; }
  schatten(ctx, sx, sy, 13);
  if (!g) glut(ctx, sx, sy - 10, 26, "255,220,140", 0.22 + Math.sin(ANIM * 3) * 0.06);
  switch (f.sorte) {
    case "sessel":                                                   // roter Samt, Goldkante; daneben ein Stapel Decken
      rc(ctx, sx - 13, sy - 22, 18, 18, "#7a1a26"); rc(ctx, sx - 15, sy - 13, 4, 11, "#5e1220"); rc(ctx, sx + 3, sy - 13, 4, 11, "#5e1220");
      rc(ctx, sx - 13, sy - 22, 18, 2, "#c9a24a"); rc(ctx, sx - 12, sy - 4, 16, 3, "#3a0c14");
      for (var dk = 0; dk < 4; dk++) rc(ctx, sx + 9, sy - 3 - dk * 3.2, 11 - dk % 2, 3, ["#8a7a5e", "#6b5a72", "#7a4a4a", "#9a8a6a"][dk]);
      break;
    case "tisch":                                                    // Tischchen, Schale Zucker, Becher, Kerze
      rc(ctx, sx - 10, sy - 14, 20, 3, "#6b4a2a"); rc(ctx, sx - 8, sy - 11, 2, 11, "#4a3220"); rc(ctx, sx + 6, sy - 11, 2, 11, "#4a3220");
      ell(ctx, sx - 3, sy - 17, 6, 3, "#e8d8c0"); kr(ctx, sx - 5, sy - 18, 1.4, "#e86a8a"); kr(ctx, sx - 2, sy - 18.5, 1.4, "#f0d060"); kr(ctx, sx - 1, sy - 17, 1.4, "#8ac86a");
      rc(ctx, sx + 4, sy - 19, 3, 5, "#b8b0a0"); kammerKerze(ctx, sx + 9, sy - 14, 1);
      break;
    case "schrank":                                                  // verhaengter Glasschrank, Schluessel steckt
      if (f.geheim) {                                                // Geheimraum: groesser, weisse Gewaender in Reihe
        rc(ctx, sx - 12, sy - 34, 24, 32, "#3a2a1c"); rc(ctx, sx - 10, sy - 32, 20, 28, "#1c1a20");
        for (var gk = 0; gk < 4; gk++) { rc(ctx, sx - 8 + gk * 5, sy - 28, 4, 12, "#e8e2d2"); rc(ctx, sx - 8 + gk * 5, sy - 28, 4, 2, "#c8c0a8"); }
        rc(ctx, sx - 10, sy - 14, 20, 1.5, "rgba(200,160,100,0.5)"); rc(ctx, sx - 8, sy - 12, 16, 7, "#4a3626");
        break;
      }
      rc(ctx, sx - 10, sy - 30, 20, 28, "#3a2a1c"); rc(ctx, sx - 8, sy - 28, 16, 24, "#1c1218");
      rc(ctx, sx - 8, sy - 28, 16, 9, "#4a2230"); rc(ctx, sx - 8, sy - 19, 16, 1, "rgba(200,160,100,0.5)");
      rc(ctx, sx - 6, sy - 17, 3, 3, "#d8c9a0"); rc(ctx, sx - 1, sy - 17, 3, 3, "#b84a6a"); rc(ctx, sx + 4, sy - 17, 3, 3, "#d8c9a0");
      kr(ctx, sx + 7, sy - 15, 1.4, "#c9a24a");
      break;
    case "pult":                                                     // Schreibpult mit offenem Buch
      rc(ctx, sx - 10, sy - 6, 20, 6, "#4a3220"); poly(ctx, [sx - 10, sy - 6, sx + 10, sy - 6, sx + 7, sy - 18, sx - 7, sy - 18], "#6b4a2a");
      poly(ctx, [sx - 7, sy - 15, sx, sy - 13, sx + 7, sy - 15, sx + 6, sy - 11, sx, sy - 9, sx - 6, sy - 11], "#d8c9a0");
      for (var q = 0; q < 3; q++) { lin(ctx, sx - 5, sy - 13.6 + q * 1.4, sx - 1, sy - 12.2 + q * 1.4, "rgba(60,40,20,0.6)", 0.7); lin(ctx, sx + 1, sy - 12.2 + q * 1.4, sx + 5, sy - 13.6 + q * 1.4, "rgba(60,40,20,0.6)", 0.7); }
      kammerKerze(ctx, sx - 12, sy - 6, 2);
      break;
    case "werktisch":                                                // Tuch mit Siegelwachs, duennem Messer, Lampe; Korb voller Briefe
      rc(ctx, sx - 13, sy - 12, 26, 4, "#5a4026"); rc(ctx, sx - 11, sy - 8, 2, 8, "#3a2a1c"); rc(ctx, sx + 9, sy - 8, 2, 8, "#3a2a1c");
      rc(ctx, sx - 12, sy - 13, 24, 1.6, "#e8e2d0");
      lin(ctx, sx - 11, sy - 15, sx - 4, sy - 15, "#cfd4de", 1.2); rc(ctx, sx - 3, sy - 16, 3, 3, "#a02a24"); kammerKerze(ctx, sx + 3, sy - 13, 3);
      rc(ctx, sx + 6, sy - 19, 8, 6, "#8a6b3a"); for (var bk = 0; bk < 3; bk++) rc(ctx, sx + 6.6 + bk * 2.2, sy - 22 - bk % 2, 2.6, 4, "#e2d4ac");
      break;
    case "mantel":                                                   // langer grauer Mantel am Haken
      rc(ctx, sx - 7, sy - 36, 14, 2.4, "#4a3626"); kr(ctx, sx, sy - 33, 1.4, "#c9a24a"); if (f.leer) { ell(ctx, sx, sy + 1, 11, 4, "rgba(10,12,18,0.7)"); break; }
      poly(ctx, [sx - 4, sy - 32, sx + 4, sy - 32, sx + 9, sy - 2, sx - 9, sy - 2], "#6e7078"); poly(ctx, [sx - 4, sy - 32, sx, sy - 24, sx + 4, sy - 32], "#54565e");
      lin(ctx, sx, sy - 24, sx, sy - 3, "#4c4e56", 1.2); lin(ctx, sx - 5, sy - 29, sx - 10, sy - 14, "#62646c", 3); lin(ctx, sx + 5, sy - 29, sx + 10, sy - 14, "#62646c", 3);
      for (var kn = 0; kn < 4; kn++) kr(ctx, sx + 1.8, sy - 21 + kn * 4.4, 0.8, "#c8ccd6");
      break;
    case "tuer":                                                     // schmale, gepflegte Tuer mit Eisenbeschlag und neuem Schloss
      rc(ctx, sx - 9, sy - 34, 18, 32, "#2a2018"); rc(ctx, sx - 7, sy - 32, 14, 30, "#4a3624");
      rc(ctx, sx - 7, sy - 26, 14, 2, "#2a2a30"); rc(ctx, sx - 7, sy - 14, 14, 2, "#2a2a30");
      rc(ctx, sx + 2, sy - 20, 4, 6, "#7a7a82"); kr(ctx, sx + 4, sy - 17, 1.2, "#111");
      break;
    case "tuerzu":                                                   // Tuer im Geheimraum
      rc(ctx, sx - 9, sy - 34, 18, 32, "#2a2018"); rc(ctx, sx - 7, sy - 32, 14, 30, "#3e2e20"); kr(ctx, sx + 4, sy - 17, 1.4, "#c9a24a");
      break;
    case "spiegel":                                                  // hoher Spiegel, halb unter einem Tuch
      rc(ctx, sx - 10, sy - 38, 20, 36, "#6a4a22"); rc(ctx, sx - 8, sy - 36, 16, 32, "#2a3646"); poly(ctx, [sx - 8, sy - 10, sx + 2, sy - 36, sx + 6, sy - 36, sx - 8, sy - 2], "rgba(190,215,240,0.28)");
      poly(ctx, [sx - 12, sy - 39, sx + 12, sy - 39, sx + 11, sy - 18, sx + 4, sy - 23, sx - 3, sy - 17, sx - 11, sy - 24], "#7a7468"); lin(ctx, sx - 4, sy - 38, sx - 3, sy - 18, "rgba(0,0,0,0.25)", 1); lin(ctx, sx + 5, sy - 38, sx + 4, sy - 24, "rgba(0,0,0,0.25)", 1);
      break;
    case "briefe":                                                   // offene Truhe, randvoll mit Briefen
      rc(ctx, sx - 15, sy - 13, 30, 13, "#4a3220"); rc(ctx, sx - 15, sy - 13, 30, 2, "#6b4a2a"); rc(ctx, sx - 15, sy - 6, 30, 1.6, "#2a2a30");
      poly(ctx, [sx - 15, sy - 13, sx + 15, sy - 13, sx + 13, sy - 26, sx - 13, sy - 26], "#3a2618");
      for (var br = 0; br < 11; br++) { ctx.save(); ctx.translate(sx - 12 + br * 2.4, sy - 14 - (br * 7 % 5)); ctx.rotate(((br * 5) % 7 - 3) * 0.12); rc(ctx, -3, -3, 6.4, 4.4, br % 3 ? "#e2d4ac" : "#cfc098"); kr(ctx, 0, -0.8, 0.9, "#a02a24"); ctx.restore(); }
      break;
    case "kratzer":                                                  // Buchstaben, in die Wand geritzt
      rc(ctx, sx - 13, sy - 32, 26, 30, "#2e2a28"); rc(ctx, sx - 13, sy - 32, 26, 1.6, "rgba(255,255,255,0.08)");
      ctx.save(); ctx.fillStyle = "rgba(205,195,172,0.8)"; ctx.textAlign = "center"; ctx.translate(sx, sy - 20); ctx.rotate(-0.07); ctx.font = "bold 7px Georgia, serif"; ctx.fillText("MARGIT", 0, 0); ctx.restore();
      for (var kq = 0; kq < 4; kq++) lin(ctx, sx - 8 + kq * 4.4, sy - 11 + kq % 2, sx - 5 + kq * 4.4, sy - 10.6 - kq % 2, "rgba(190,180,160,0.5)", 0.8);
      break;
    case "klappe":                                                   // Falte im Teppich, darunter Klappe mit Eisenring
      poly(ctx, [sx - 14, sy - 9, sx + 14, sy - 9, sx + 16, sy + 5, sx - 16, sy + 5], "#2e2016"); for (var pl = 0; pl < 4; pl++) lin(ctx, sx - 13 + pl * 8.4, sy - 9, sx - 15 + pl * 9.6, sy + 5, "#1a110b", 1);
      rc(ctx, sx - 14, sy - 4, 28, 2, "#4a4a52"); ctx.strokeStyle = "#8a8f9a"; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(sx, sy + 0.5, 3, 0, TAU); ctx.stroke();
      poly(ctx, [sx - 18, sy - 10, sx + 18, sy - 10, sx + 13, sy - 15, sx - 11, sy - 14], "#6e222b"); lin(ctx, sx - 17, sy - 10, sx + 17, sy - 10, "#a8873c", 1.2);
      break;
    case "riemen":                                                   // breite Riemen an der Wand, in einer Schnalle ein Ring
      rc(ctx, sx - 14, sy - 35, 28, 2.4, "#4a3626");
      for (var ri = 0; ri < 4; ri++) { rc(ctx, sx - 12 + ri * 6.6, sy - 33, 4, 20 + (ri % 2) * 5, ["#5a3420", "#4a2a1a", "#603a24", "#4e2e1c"][ri]); ctx.strokeStyle = "#a8acb6"; ctx.lineWidth = 1; ctx.strokeRect(sx - 12.8 + ri * 6.6, sy - 14 + (ri % 2) * 5, 5.6, 4); }
      ctx.strokeStyle = "#ffd75a"; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(sx + 3.2, sy - 12, 1.9, 0, TAU); ctx.stroke(); if (!g) glut(ctx, sx + 3.2, sy - 12, 10, "255,215,90", 0.5);
      break;
    case "bank":                                                     // Eichenbank, an beiden Enden eine Winde, Kreidestriche am Fussende
      rc(ctx, sx - 17, sy - 13, 34, 5, "#6b4a2a"); rc(ctx, sx - 17, sy - 8, 34, 2, "#4a3220"); rc(ctx, sx - 14, sy - 6, 3, 7, "#3a2618"); rc(ctx, sx + 11, sy - 6, 3, 7, "#3a2618");
      for (var wi = -1; wi <= 1; wi += 2) { kr(ctx, sx + wi * 18, sy - 12, 4, "#4a3220"); kr(ctx, sx + wi * 18, sy - 12, 1.6, "#8a8f9a"); lin(ctx, sx + wi * 18, sy - 12, sx + wi * 22, sy - 19, "#8a8f9a", 1.6); lin(ctx, sx + wi * 15, sy - 13, sx + wi * 7, sy - 14, "#b8a888", 1.2); }
      rc(ctx, sx + 6, sy - 13, 1, 5, "#e8e8e8"); rc(ctx, sx + 9.6, sy - 13, 1, 5, "#e8e8e8"); rc(ctx, sx - 15, sy - 21, 6, 7, "#e2d4ac");
      break;
    case "wanne":                                                    // Zinnwanne, schwarzes Wasser; davor Stiefel, daneben Schemel mit Buch
      ell(ctx, sx - 1, sy - 6, 16, 7, "#5e646e"); rc(ctx, sx - 17, sy - 15, 32, 9, "#6c727c"); ell(ctx, sx - 1, sy - 15, 16, 6, "#8a909a"); ell(ctx, sx - 1, sy - 15, 13.6, 4.6, "#0a0c10"); lin(ctx, sx - 8, sy - 16, sx - 1, sy - 17, "rgba(180,200,220,0.35)", 1);
      for (var st = 0; st < 2; st++) { rc(ctx, sx - 6 + st * 6, sy - 3, 4, 7, "#3a261a"); rc(ctx, sx - 6 + st * 6, sy + 2, 6, 3, "#2c1c12"); }
      rc(ctx, sx + 15, sy - 6, 9, 2.4, "#6b4a2a"); rc(ctx, sx + 16, sy - 4, 1.6, 6, "#4a3220"); rc(ctx, sx + 21, sy - 4, 1.6, 6, "#4a3220"); poly(ctx, [sx + 15, sy - 8, sx + 19.5, sy - 7, sx + 24, sy - 8, sx + 23.4, sy - 10.4, sx + 19.5, sy - 9.6, sx + 15.6, sy - 10.4], "#d8c9a0");
      break;
    case "loch":                                                     // Lichtstrahl durch ein Loch in der Decke
      poly(ctx, [sx - 1, sy - 44, sx + 1, sy - 44, sx + 6, sy, sx - 6, sy], "rgba(255,190,110,0.22)"); ell(ctx, sx, sy, 6, 2.6, "rgba(255,190,110,0.4)"); kr(ctx, sx, sy - 44, 1.6, "#ffc27a");
      break;
    case "leiter":                                                   // Leiter hinauf zur Klappe
      rc(ctx, sx - 7, sy - 42, 2.4, 42, "#6b4a2a"); rc(ctx, sx + 5, sy - 42, 2.4, 42, "#6b4a2a"); for (var sr = 0; sr < 7; sr++) rc(ctx, sx - 6, sy - 38 + sr * 6, 12, 2, "#8a6238");
      break;
    default:                                                         // wand: verhaengtes Kruzifix
      rc(ctx, sx - 12, sy - 34, 24, 32, "#3a3430"); rc(ctx, sx - 12, sy - 34, 24, 1.6, "rgba(255,255,255,0.1)");
      poly(ctx, [sx - 9, sy - 26, sx - 3, sy - 32, sx + 3, sy - 32, sx + 9, sy - 26, sx + 8, sy - 18, sx + 4, sy - 20, sx + 3, sy - 6, sx - 3, sy - 6, sx - 4, sy - 20, sx - 8, sy - 18], "#8a8272");
      lin(ctx, sx - 1, sy - 31, sx - 2, sy - 7, "rgba(0,0,0,0.25)", 1); lin(ctx, sx - 7, sy - 25, sx - 3, sy - 20, "rgba(0,0,0,0.22)", 1); lin(ctx, sx + 7, sy - 25, sx + 3, sy - 20, "rgba(0,0,0,0.22)", 1);
  }
}
