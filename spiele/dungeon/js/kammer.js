// kammer.js — Das Zimmer des Ambros im Archiv (Ebene 1) und der verschlossene Raum dahinter.
// Was man dort findet, erzaehlt von Heuchelei, abgefangener Post und davon, was das Schweigen gekostet hat.
// Was den Kindern geschehen ist, wird auch hier nicht beschrieben (Leitlinie im Kopf von geschichte.js).
// Kein Modul; globale Funktionen. Setzt geschichte.js (S), held.js (HELDEN), sprites.js (Zeichenhilfen) voraus.

function kammerTexte(h) {
  var person = HELDEN[h].person;
  return {
    sessel: [
      S("", "Ein Sessel aus rotem Samt, weicher gepolstert als jedes Bett im Dorf. Daneben steht ein Kohlenbecken, und in der Ecke liegen wollene Decken gestapelt, gut ein Dutzend."),
      S("", "Im zweiten Hungerwinter hat er von der Kanzel um Decken für die Armen gebeten. Auf der obersten erkennst du das Muster, das die alte Agnes webt.")
    ],
    tisch: [
      S("", "Auf dem Tisch stehen ein Krug vom guten Roten und eine Schale mit Zuckerwerk. „Für die Braven“ steht in schöner Schrift auf dem Deckel. Der Staub ringsum ist alt, und das Zuckerwerk ist frisch.")
    ],
    schrank: [
      S("", "Ein Schrank mit Glastüren, von innen verhängt. Der Schlüssel steckt. Er hat wohl nie damit gerechnet, dass hier einmal ein anderer hereinkommt."),
      S("", "Auf dunklem Tuch liegen eine Haarschleife, ein Holzvogel, ein Schnitzmesser und ein Kamm, lauter Dinge, wie Kinder sie in den Taschen tragen. An jedem hängt ein Zettel, so wie ihn ein Pfandleiher schreibt: ein Name, ein Jahr, eine Nummer."),
      S("", "Ganz hinten ist noch ein Haken frei, und der Zettel dazu hängt schon daran. „" + person + "“, steht darauf. Du reißt ihn ab und steckst ihn ein.")
    ],
    pult: [
      S("Hausbuch", "Auf dem Pult liegt ein dickes Buch mit drei Spalten in seiner kleinen, ordentlichen Schrift: wer, wann, und was es gekostet hat."),
      S("Hausbuch", "„Hagen, Marthe: der Acker am Fluss.“\n„Schwester Ilse: kommt in die Küche.“\n„Der Bischof: sechs Fässer vom Roten.“\n„Brandt, der Schmied: glaubt seiner Schwester nicht. Kostet nichts.“"),
      S("", "So geht es dreißig Jahre zurück, Seite um Seite. Bei den meisten Namen steht in der letzten Spalte dasselbe wie bei Brandt.")
    ],
    werktisch: [
      S("", "Auf einem sauberen Tuch liegen Siegelwachs, eine kleine Lampe und ein Messer, so dünn, dass man damit jeden Brief öffnen kann, ohne dass man es ihm hinterher ansieht. Daneben steht ein Korb mit Post für das Dorf. Der oberste Brief ist sieben Jahre alt."),
      S("", "Unter dem Korb schaut ein Zettel in einer anderen Schrift hervor, grob und schief: „Wie weit geht ein guter Mann, wenn ihn keiner aufhält?“ Darunter steht in der seinen: „Ich weiß es noch nicht.“")
    ],
    mantel: [
      S("", "An einem Haken hängt ein grauer Mantel. Seiner kann es nicht sein, er wäre ihm viel zu lang. Du legst die Hand auf den Stoff, und er ist warm, als hätte ihn eben erst einer ausgezogen."),
      S("", "In der Tasche steckt ein Kärtchen: „Ich schaue wieder vorbei, wenn es so weit ist.“")
    ],
    wand: [
      S("", "An der Wand hängt ein Kruzifix mit dem Gesicht zur Mauer. Jemand hat ein Tuch darübergebreitet und die Falten glatt gestrichen. Wer hier am Abend saß, wollte nicht, dass ihm dabei einer zusieht.")
    ]
  };
}

// Texte der Tuer im Zimmer: je nachdem, ob man Bertas Ersatzschluessel hat.
function kammerTuerSeiten(z) {
  if (z.schluessel) return [
    S("", "Der Ersatzschlüssel passt. Das Schloss dreht sich ohne jedes Geräusch, so gut ist es geölt. Dahinter ist es kalt, und es riecht nach Wachs und altem Papier.")
  ];
  return [
    S("", "Eine schmale Tür mit Eisenbeschlag, besser gepflegt als alles andere in diesem Zimmer. Das Schloss ist neu, und auf der Schwelle liegt kein Staub."),
    S("", "Du rüttelst daran, und sie rührt sich nicht. Den Schlüssel wird er bei sich tragen. Aber in jedem Haus gibt es jemanden, der einen zweiten hat.")
  ];
}

// Texte des Raums hinter der Tuer.
function geheimTexte(h) {
  var person = HELDEN[h].person;
  return {
    briefe: [
      S("", "Eine Truhe, bis an den Rand voll mit Briefen. Sie sind an den Bischof gerichtet, an den Rat in Aldrich, an eine Großmutter, an einen Bruder bei den Soldaten. Viele sind in einer Kinderschrift geschrieben, mit großen, sorgfältigen Buchstaben, und abgeschickt worden ist kein einziger."),
      S("", "Du nimmst einen heraus und liest die erste Zeile. Dann legst du ihn zurück, ganz vorsichtig, so wie man etwas zurücklegt, das noch jemandem gehört.")
    ],
    spiegel: [
      S("", "Ein hoher Spiegel, von einem Tuch verdeckt. Du ziehst es herunter und siehst das Zimmer, die Truhe und die Tür hinter dir. Dich selbst siehst du nicht gleich. Erst nach einem Atemzug stehst auch du im Glas, und neben dir steht noch einer, der einen grauen Mantel trägt und dir freundlich zunickt."),
      S("", "Als du dich umdrehst, ist da niemand. Das Tuch hängst du trotzdem wieder über den Spiegel.")
    ],
    schrank: [
      S("", "Ein zweiter Schrank, größer als der vordere. Darin hängen Chorhemden, wie sie die Ministranten tragen, und an jedem steckt ein Zettel mit einem Namen und einem Jahr. Es sind einunddreißig Jahre und sehr viel mehr Namen."),
      S("", "Der älteste Zettel ist schon ganz vergilbt. „Berta Amsel“, steht darauf. Du nimmst ihn ab."),
      S("", "Das letzte Hemd in der Reihe ist neu, und sein Zettel ist noch leer. Es hätte genau die Größe von " + person + ".")
    ],
    kratzer: [
      S("", "Neben dem Schrank hat jemand mit etwas Hartem Buchstaben in die Wand geritzt, schief und tief. MARGIT, steht da. Und darunter, viel kleiner: Ich hab es gesagt.")
    ],
    tuerzu: [
      S("", "Die Tür, durch die du gekommen bist. Du hast es auf einmal eilig.")
    ]
  };
}

// ---- Seiten, Hinweis und Wirkung je Gegenstand (spiel.js ruft das) ----------------------
function kammerSeiten(z, f) { return typeof f.text === "function" ? f.text(z) : f.text; }
// Gesehenes merken (Grundlage der Konfrontation mit Ambros) und sichern.
function kammerGesehen(z, f) {
  if (!z.beweise) z.beweise = {};
  var key = (f.geheim ? "g_" : "") + (f.sorte === "tuerzu" ? "tuer" : f.sorte);
  z.beweise[key] = true;
  if (z.beweiseAlt) delete z.beweiseAlt[key];                  // in diesem Abstieg (erneut) gesehen: zaehlt wieder
  if (key === "g_schrank" && aufgabe("berta") !== "fertig") z.aufgaben.berta = "fund";      // Bertas Name haengt dort (dorfleute.js)
  spielSpeichern();
}
function kammerHinweis(z, f) {
  if (f.sorte === "tuer") return z.schluessel ? "E  —  Die Tür aufschließen" : "E  —  Die Tür ansehen";
  if (f.sorte === "tuerzu") return "E  —  Zurück ins Zimmer";
  return "E  —  " + { sessel: "Den Sessel ansehen", tisch: "Den Tisch ansehen", schrank: "In den Schrank schauen", pult: "Im Hausbuch lesen", werktisch: "Den Arbeitstisch ansehen", mantel: "Den Mantel ansehen", wand: "Unter das Tuch schauen", briefe: "In die Truhe schauen", spiegel: "Den Spiegel aufdecken", kratzer: "Die Schrift lesen" }[f.sorte];
}
// Wird nach dem Gespraech gerufen: Tuer auf = in den Geheimraum und zurueck.
function kammerFertig(z, f) {
  var g = z.ebene.geheim;
  if (!g) return null;
  if (f.sorte === "tuer" && z.schluessel) return function () { kammerWechsel(z, g.einX, g.einY); };
  if (f.sorte === "tuerzu") return function () { kammerWechsel(z, g.ausX, g.ausY); };
  return null;
}
function kammerWechsel(z, x, y) {
  z.spieler.x = x; z.spieler.y = y; z.blendeT = 0.7; z.hitstopMs = 0;
}

// Ein freies, ringsum 1 Kachel Fels umgebenes Rechteck suchen (nicht an Raeume oder Gaenge angeschlossen).
function geheimPlatz(ebene) {
  var groessen = [[8, 7], [7, 7], [7, 6], [6, 6]], gi, x, y, xx, yy;
  for (gi = 0; gi < groessen.length; gi++) {
    var w = groessen[gi][0], h = groessen[gi][1], treffer = [];
    for (y = 1; y + h + 1 < RASTER; y++) for (x = 1; x + w + 1 < RASTER; x++) {
      var frei = true;
      for (yy = y - 1; yy <= y + h && frei; yy++) for (xx = x - 1; xx <= x + w; xx++) if (ebene.feld[yy][xx] !== 0) { frei = false; break; }
      if (frei) treffer.push({ x: x, y: y, w: w, h: h });
    }
    if (treffer.length) return treffer[zufall(0, treffer.length - 1)];
  }
  return null;
}
function geheimErzeugen(ebene, h, tuerPos) {
  var p = geheimPlatz(ebene);
  if (!p) return [];
  var ix0 = p.x + 1, iy0 = p.y + 1, nx = p.w - 2, ny = p.h - 2, xx, yy, liste = [];
  for (yy = iy0; yy < iy0 + ny; yy++) for (xx = ix0; xx < ix0 + nx; xx++) ebene.feld[yy][xx] = 1;
  var tx = GEHEIM_PLAETZE;
  var texte = geheimTexte(h), i;
  var tuerTile = { x: ix0 + Math.round(0.5 * (nx - 1)), y: iy0 + ny - 1 };
  ebene.geheim = {
    rahmen: { x0: (p.x - 1) * KACHEL, y0: (p.y - 1) * KACHEL, x1: (p.x + p.w + 1) * KACHEL, y1: (p.y + p.h + 1) * KACHEL },
    einX: (tuerTile.x + 0.5) * KACHEL, einY: (tuerTile.y - 0.5) * KACHEL,
    ausX: tuerPos.x, ausY: tuerPos.y + 18, innen: false
  };
  for (i = 0; i < tx.length; i++) {
    var q = tx[i], gx = ix0 + Math.round(q[1] * (nx - 1)), gy = iy0 + Math.round(q[2] * (ny - 1));
    liste.push({ x: (gx + 0.5) * KACHEL, y: (gy + 0.5) * KACHEL, art: "kammer", sorte: q[0], text: texte[q[0]], gelesen: false, geheim: true });
  }
  return liste;
}
var GEHEIM_PLAETZE = [["spiegel", 0, 0], ["schrank", 1, 0], ["briefe", 0.5, 0.5], ["kratzer", 1, 0.75], ["tuerzu", 0.5, 1]];

// Steht der Spieler im Geheimraum? Setzt ebene.geheim.innen (grafik.js und klang.js lesen es).
function imGeheim(ebene, sp) {
  var g = ebene && ebene.geheim;
  if (!g || !sp) return false;
  var r = g.rahmen;
  g.innen = sp.x > r.x0 && sp.x < r.x1 && sp.y > r.y0 && sp.y < r.y1;
  return g.innen;
}

// Platzbelegung in Bruchteilen der Rauminnenflaeche (x, y), je Gegenstand.
var KAMMER_PLAETZE = [
  ["tuer", 0.85, 0.55], ["sessel", 0.15, 0.25], ["tisch", 0.85, 0.25], ["schrank", 0.15, 0.85],
  ["pult", 0.85, 0.85], ["werktisch", 0.5, 0.85], ["wand", 0.5, 0.2], ["mantel", 0.15, 0.55]
];

// Waehlt den groessten freien Raum und stellt die Dinge hinein. Gibt die Liste der Fundstuecke zurueck.
function kammerErzeugen(ebene, freieRaeume, h) {
  if (!freieRaeume.length) return [];
  var raum = freieRaeume[0], i;
  for (i = 1; i < freieRaeume.length; i++) if (freieRaeume[i].w * freieRaeume[i].h > raum.w * raum.h) raum = freieRaeume[i];
  var ix0 = raum.x + 1, iy0 = raum.y + 1, nx = raum.w - 2, ny = raum.h - 2;
  var texte = kammerTexte(h), liste = [], belegt = {};
  liste.push({ x: (ix0 + nx / 2) * KACHEL, y: (iy0 + ny / 2) * KACHEL - 4000, art: "teppich", nx: nx, ny: ny, text: null, gelesen: true });
  for (i = 0; i < KAMMER_PLAETZE.length; i++) {
    var p = KAMMER_PLAETZE[i], tx = ix0 + Math.round(p[1] * (nx - 1)), ty = iy0 + Math.round(p[2] * (ny - 1));
    var frei = false;                                                // Platz belegt? dann ein freies Nachbarfeld im Raum nehmen
    for (var v = 0; v < 9 && !frei; v++) {
      var ordnung = [4, 1, 3, 5, 7, 0, 2, 6, 8][v];
      var ax = tx + (ordnung % 3) - 1, ay = ty + Math.floor(ordnung / 3) - 1;
      if (ax < ix0 || ay < iy0 || ax >= ix0 + nx || ay >= iy0 + ny) continue;
      if (!belegt[ax + "," + ay] && begehbar(ebene, ax, ay)) { tx = ax; ty = ay; frei = true; }
    }
    if (!frei) continue;
    belegt[tx + "," + ty] = true;
    liste.push({ x: (tx + 0.5) * KACHEL, y: (ty + 0.5) * KACHEL, art: "kammer", sorte: p[0], gelesen: false,
                 text: p[0] === "tuer" ? kammerTuerSeiten : texte[p[0]] });
  }
  var tuerFund = null;
  for (i = 0; i < liste.length; i++) if (liste[i].sorte === "tuer") tuerFund = liste[i];
  if (tuerFund) liste = liste.concat(geheimErzeugen(ebene, h, tuerFund));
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
      rc(ctx, sx - 7, sy - 36, 14, 2.4, "#4a3626"); kr(ctx, sx, sy - 33, 1.4, "#c9a24a");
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
    default:                                                         // wand: verhaengtes Kruzifix
      rc(ctx, sx - 12, sy - 34, 24, 32, "#3a3430"); rc(ctx, sx - 12, sy - 34, 24, 1.6, "rgba(255,255,255,0.1)");
      poly(ctx, [sx - 9, sy - 26, sx - 3, sy - 32, sx + 3, sy - 32, sx + 9, sy - 26, sx + 8, sy - 18, sx + 4, sy - 20, sx + 3, sy - 6, sx - 3, sy - 6, sx - 4, sy - 20, sx - 8, sy - 18], "#8a8272");
      lin(ctx, sx - 1, sy - 31, sx - 2, sy - 7, "rgba(0,0,0,0.25)", 1); lin(ctx, sx - 7, sy - 25, sx - 3, sy - 20, "rgba(0,0,0,0.22)", 1); lin(ctx, sx + 7, sy - 25, sx + 3, sy - 20, "rgba(0,0,0,0.22)", 1);
  }
}
