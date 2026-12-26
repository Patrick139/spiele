// verbessern.js — was einen im Dorf auf Dauer staerker macht. Zwei Leute koennen das:
//   Brandt, der Schmied: bessert aus, was man angelegt hat (Waffe, Kopf, Koerper), jedes Stueck bis zu dreimal, gegen Kreuzer.
//   Afra, die Kraeuterfrau jenseits der Bruecke: Auf jeder Ebene waechst ein Kraut. Aus jedem kocht sie etwas, das bleibt, und man sucht
//   sich aus, was. Dazu gehoert ihre Aufgabe "kraut" (aufgaben.js).
// Kein Modul; globale Funktionen. Nutzt dorfleute.js (mitWahl, annehmen), items.js, haendler.js (geldGeben), fortschritt.js.

// ---- Konstanten zum Nachjustieren -------------------------------------
var SCHMIEDE = { stab: [{ geist: 1 }, { geist: 1 }, { geist: 1 }], waffe: [{ schaden: 0.5 }, { schaden: 0.5 }, { schaden: 0.5 }], kopf: [{ leben: 1 }, { leben: 1 }, { vert: 1 }], koerper: [{ leben: 1 }, { leben: 1 }, { vert: 1 }] };
var SCHMIEDE_PREIS = [30, 55, 90];                            // erste, zweite, dritte Ausbesserung
var SUD = { leben: 3, ausdauer: 20, mana: 15, trank: 3 };      // was ein Sud bringt (ausdauer und mana zusammen)
// -----------------------------------------------------------------------

var AFRA = "Afra, Kräuterfrau";
var KRAEUTER = [null, "Johanniskraut", "Beinwell", "Engelwurz", "Alraune"];

// ---- Brandts Werkstatt -----------------------------------------------------------------------------------------------------------
function schmiedeArt(it) { return it.slot === "waffe" && it.werte.geist ? "stab" : it.slot; }      // ein Stab wird nicht scharf, er bekommt Geist
function schmiedePreis(it) { return SCHMIEDE_PREIS[it.plus || 0]; }
function schmiedeText(it) { var g = SCHMIEDE[schmiedeArt(it)][it.plus || 0]; for (var k in g) return "+" + zahlText(g[k]) + " " + STAT_NAMEN[k]; }
function stueckVerbessern(it) {
  var g = SCHMIEDE[schmiedeArt(it)][it.plus || 0]; if (!g) return false;
  for (var k in g) it.werte[k] = Math.min(STAT_MAX[k], (it.werte[k] || 0) + g[k]);
  it.plus = (it.plus || 0) + 1; it.name = it.name.replace(/ \+\d$/, "") + " +" + it.plus;
  itemWirkungNeu(zustand.spieler); fortschrittSpeichern(); return true;
}
var SCHMIEDE_ARBEIT = {
  waffe: "Er spannt sie ein und zieht sie über den Stein, bis man sich damit die Haare vom Arm schneiden kann.",
  stab: "Er legt dir einen Ring aus Silber um den Stab. „Frag mich nicht, warum das hilft“, sagt er. „Meine Großmutter hat darauf geschworen.“",
  kopf: "Er klopft die Beulen heraus und nietet einen Reifen darum.",
  koerper: "Er setzt dir eine Platte über das Herz. „Dort zielen sie alle hin“, sagt er."
};
function werkstattSeiten(h, weiter) {
  var l = ["waffe", "kopf", "koerper"].map(function (sl) { return fp().ausruestung[sl]; }).filter(Boolean), offen = l.filter(function (it) { return (it.plus || 0) < 3; });
  if (!l.length) return [S(BRANDT, "Womit denn? Du hast ja nichts Gescheites an. Such dir erst einmal was.")];
  if (!offen.length) return [S(BRANDT, "Da ist nichts mehr zu machen. Dreimal kann man ein Stück richten, dann ist Schluss.")];
  var wahl = offen.map(function (it) {
    var p = schmiedePreis(it);
    return { text: it.name + ": " + schmiedeText(it) + " (" + p + " Kreuzer)", antwort: function () {
      if (zustand.geld < p) return [S(BRANDT, "Das reicht nicht. Eisen krieg ich auch nicht geschenkt.")].concat(werkstattSeiten(h, true));
      geldGeben(zustand, -p); stueckVerbessern(it); sfx("schmiede"); spielSpeichern();
      return [S("", SCHMIEDE_ARBEIT[schmiedeArt(it)] + " Du hast jetzt: " + it.name + ".")].concat(werkstattSeiten(h, true));
    } };
  });
  wahl.push({ text: weiter ? "„Das reicht.“" : "„Heute nicht.“", antwort: [] });
  return [mitWahl(S(BRANDT, (weiter ? "Sonst noch was?" : "Zeig her. Was du am Leib hast, kann ich dreimal richten. Öfter hält es das Eisen nicht aus.") + " Du hast " + (zustand.geld || 0) + " Kreuzer dabei."), wahl)];
}
// Haengt die Werkstatt an Brandts Gespraech an, sobald man ihn kennt (dorfleute.js)
function brandtMitWerkstatt(h) {
  var s = brandtSeiten(h), l = s[s.length - 1], w = { text: "„Kannst du mir was ausbessern?“", antwort: function () { return werkstattSeiten(h); } };
  if (!kennt("brandt") || aufgabe("briefe") === "fund") return s;
  if (l.wahl) l.wahl.splice(1, 0, w); else l.wahl = [w, { text: "„Nein, sonst nichts.“", antwort: [] }];
  return s;
}

// ---- Afra --------------------------------------------------------------------------------------------------------------------------
function krautDa() { return [1, 2, 3, 4].filter(function (n) { return zustand.kraeuter[n] === "da"; }); }
function krautFehlt() { return [1, 2, 3, 4].filter(function (n) { return !zustand.kraeuter[n]; }); }
function sudBonus(was) { return (zustand.sude && zustand.sude[was]) || 0; }
function sudKochen(n, was) {
  return function () { var z = zustand; z.kraeuter[n] = "weg"; z.sude[was] = (z.sude[was] || 0) + 1; itemWirkungNeu(z.spieler); z.spieler.leben = z.spieler.lebenMax; sfx("trank"); spielSpeichern(); };
}
var AFRA_KRAUT = [null,
  "Johanniskraut, gegen böse Träume. Das hat jemand in ein Buch gelegt und dann nicht mehr gebraucht.",
  "Schau dir die Blätter an, so groß werden die bei mir nie. Der hat gut zu essen gehabt.",
  "Engelwurz, frisch geschnitten. Und das Wasser im Glas war auch frisch, sagst du? Dann ist da unten noch einer, dem was leidtut.",
  "Sie hat geschrien, gell? Meine auch. Nach einer Stunde hört man es nicht mehr."];
function afraKocht(h) {
  var n = krautDa()[0]; if (!n) return krautFehlt().length ? [S(AFRA, "So. Und jetzt schau, dass du den Rest auch noch findest.")] :
    [mitTun(S(AFRA, "Das war das vierte. Mehr kann ich nicht für dich tun, den Rest musst du selber machen. Und wenn einer fragt, wer dir geholfen hat, dann sag es ihm ruhig."), function () { aufgabeFertig("kraut"); })];
  function dann(text) { return function () { return [S("", text)].concat(afraKocht(h)); }; }
  return [S(AFRA, AFRA_KRAUT[n]), mitWahl(S(AFRA, "Was soll ich dir daraus kochen?"), [
    { text: "„Etwas, das mich zäher macht.“ (für immer " + SUD.leben + " Leben mehr)", tun: sudKochen(n, "leben"), antwort: dann("Es ist heiß und schmeckt nach Erde. Dein Herz schlägt zweimal schnell hintereinander, und dann ruhiger als vorher.") },
    { text: "„Etwas, damit ich länger durchhalte.“ (für immer " + SUD.ausdauer + " Ausdauer und " + SUD.mana + " Mana mehr)", tun: sudKochen(n, "ausdauer"), antwort: dann("Es ist so bitter, dass dir die Augen tränen. Dann holst du Luft und merkst, wie viel davon auf einmal hineingeht.") },
    { text: "„Mach meine Tränke stärker.“ (jeder Heiltrank heilt für immer " + SUD.trank + " mehr)", tun: sudKochen(n, "trank"), antwort: dann("Sie gibt dir ein kleines Fläschchen. „In jeden Trank einen Tropfen. Zwei sind zu viel. Und bei drei brauchst du keinen Trank mehr.“") }])];
}
function afraSeiten(h) {
  var st = aufgabe("kraut"), s = [];
  if (st === "fertig") return [zustand.verfolgung ?
    S(AFRA, "Gerannt ist er, hör ich. Bei mir hat er damals noch gelächelt.") :
    S(AFRA, "Der Kessel ist leer, mehr hab ich nicht für dich. Geh jetzt, bevor es noch kälter wird.")];
  if (!kennt("afra")) s.push(
    S("", "Am Feuer steht eine große Frau mit offenen grauen Haaren und rührt in einem Kessel. Sie dreht sich nicht um."),
    S(AFRA, "Setz dich oder geh wieder, aber steh nicht herum, das macht die Ziege nervös. Zu mir kommt keiner über die Brücke, außer er will was. Also, was willst du?"));
  if (st === "offen") {
    if (krautDa().length) return [S("", "Du legst ihr hin, was du gefunden hast. Sie riecht daran und schaut dich dann lange an.")].concat(afraKocht(h));
    return [S(AFRA, ["", "Das Johanniskraut steckt im Archiv, irgendwo zwischen den Büchern.", "Der Beinwell wächst im Beinhaus. Der heißt nicht umsonst so.", "Engelwurz stellt man vor einen Heiligen. Schau in der Sakristei.", "Fehlt noch die Alraune, ganz unten im Pfandgewölbe. Zieh sie schnell heraus, sie mag das nicht."][krautFehlt()[0]])];
  }
  var bitte = mitWahl(S(AFRA, "Du gehst da hinunter, das riech ich. Dann kannst du mir was mitbringen. Vier Sachen brauch ich: Johanniskraut, Beinwell, Engelwurz und eine Alraune. In jedem Gewölbe wächst eins davon. Ich koch dir was daraus, das dir bleibt."), [
    { text: "„Ich halt die Augen offen.“", tun: annehmen("kraut"), antwort: [S(AFRA, "Halt lieber die Nase offen. Und die Alraune ziehst du schnell heraus. Sie mag das nicht.")] },
    { text: "„Was hab ich davon?“", tun: annehmen("kraut"), antwort: [S(AFRA, "Was du brauchst. Mehr Leben, mehr Luft oder stärkere Tränke. Das suchst du dir jedes Mal selber aus.")] },
    { text: "„Von dir trink ich nichts.“", antwort: [S(AFRA, "Das hat mein Mann auch gesagt.")] }]);
  if (kennt("afra")) return [bitte];
  s[s.length - 1].wahl = [
    { text: "„Die Leute sagen, du bist eine Hexe.“", antwort: [S(AFRA, "Die Leute sagen auch, dass bei euch drüben alles in Ordnung ist. Ich bin vor sechs Jahren in der Kirche aufgestanden, mitten in der Predigt, und hab den Pfarrer etwas gefragt. Er hat nicht geantwortet. Er hat für mich gebetet. Am Abend haben sie mir die Fenster eingeworfen."), bitte] },
    { text: "„Warum wohnst du hier heraußen?“", antwort: [S(AFRA, "Weil ich gern aus dem Fenster schau. Drüben nageln sie in der Nacht die Läden zu, und in der Früh weiß keiner etwas. Der Fluss redet wenigstens."), bitte] }];
  return s;
}

// ---- Wo es unten waechst (aufgaben.js aufgabenFunde legt es hin) -------------------------------------------------------------------
var KRAUT_FUND = [null,
  ["In das Kräuterbuch schauen", "Zwischen zwei Seiten liegt ein Zweig Johanniskraut, noch ganz gelb. Daneben hat jemand einen Satz angestrichen: „gegen böse Träume“. Sonst ist in dem Buch nichts angestrichen."],
  ["Den Beinwell pflücken", "Der Beinwell wächst mitten aus einem Brustkorb. Du ziehst ihn heraus. Die Rippen sinken zusammen, und es klingt, als hätte jemand ausgeatmet."],
  ["Die Engelwurz nehmen", "Vor einem Heiligen steht ein Glas mit Engelwurz. Das Wasser ist frisch. Jemand kümmert sich hier unten noch um die Blumen."],
  ["Die Alraune herausziehen", "Es ist eine Wurzel mit zwei Armen und zwei Beinen. Auf dem Schild daneben steht: „Nicht wecken“. Du ziehst fest. Sie schreit, gar nicht laut. Aber irgendwo hinter dir antwortet etwas."]];
function krautFund(ebene, nr, belegt) {
  if (aufgabe("kraut") !== "offen" || zustand.kraeuter[nr]) return null;
  var p = fundPlatz(ebene, belegt); if (!p) return null;
  var f = { x: p.x, y: p.y, art: "ort", sorte: "kraut" + nr, hinweis: KRAUT_FUND[nr][0], gelesen: false, tun: function (z) {
    f.gelesen = true; z.funde = z.funde.filter(function (q) { return q !== f; });
    dialogStart([mitTun(S("", KRAUT_FUND[nr][1]), function () { z.kraeuter[nr] = "da"; sfx("buch"); spielSpeichern(); })], null, function () {
      UI.meldung(KRAEUTER[nr] + " für Afra"); if (nr === 4) { sfx("alraune"); laerm(z, f.x, f.y, 620); z.schuettelMs = 260; }
    });
  } };
  return f;
}
