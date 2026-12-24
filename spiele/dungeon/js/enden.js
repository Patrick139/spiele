// enden.js — wie die Geschichte ausgeht. Fuenf Enden:
//   schweigen     du nimmst das Kind und redest nicht davon (Angebot des Pfarrers vor dem Kampf, ambros.js)
//   acht          du besiegst ihn, aber im Dorf redet (fast) niemand: acht Kerzen brennen weiter
//   einige        zwei bis vier Zeugen: fuer jeden kommt ein Kind mehr nach Hause
//   zehnte        fuenf oder sechs Zeugen: alle neun Kinder, und am Schluss der Name, der noch gefehlt hat
//   unterschrift  du nimmst das Angebot des Mannes im grauen Mantel an
// Zeugen: aufgaben.js (zeugen, zeugenZahl). Gesehene Enden: localStorage "zehnte_enden".
// Der Epilog laeuft als Fahrt ueber das Dorf (Kulisse "prolog"); wer redet, steht dort am Brunnen (dorf.js).

var ENDEN = {
  schweigen:    { titel: "Schweigen",               rat: "Man kann auch Nein sagen." },
  acht:         { titel: "Acht Kerzen",             rat: "Im Dorf wissen einige mehr, als sie sagen. Hilf ihnen, bevor du hinuntergehst." },
  einige:       { titel: "Einer nach dem anderen",  rat: "Im Dorf schweigen noch welche. Wenn fast alle reden, brennt unten keine Kerze mehr." },
  zehnte:       { titel: "Der zehnte Name",         rat: "Mehr kann man für Hollenfurt nicht tun." },
  unterschrift: { titel: "Die Unterschrift",        rat: "Manche Angebote nimmt man besser nicht an." }
};
var HELD_NAME = ["Garrick", "Mara", "Bruder Anselm"];

function endenGesehen() { try { var l = JSON.parse(localStorage.getItem("zehnte_enden")); return Array.isArray(l) ? l.filter(function (k) { return ENDEN[k]; }) : []; } catch (e) { return []; } }
function endeMerken(id) {
  zustand.endeId = id;
  var l = endenGesehen(); if (l.indexOf(id) < 0) l.push(id);
  try { localStorage.setItem("zehnte_enden", JSON.stringify(l)); } catch (e) {}
}
// Nach der letzten Seite: Schlussbild mit dem Namen des Endes (oberflaeche.js, Schirm "ende").
function endeZeigen() { zustand.phase = "ende"; zustand.dialog = null; zustand.hinweis = ""; zustand.epilog = true; }
// Ab dieser Seite faehrt die Kamera ueber das Dorf.
function epilogBeginnt() { zustand.phase = "text"; zustand.epilog = true; if (zustand.dialog) zustand.dialog.kulisse = "prolog"; }
function kerzeAus(n) { for (var i = 0; i < zustand.kerzen.length && n > 0; i++) if (!zustand.kerzen[i].mein && !zustand.kerzen[i].aus) { zustand.kerzen[i].aus = true; n--; } }

// ---- Der Handel mit dem Pfarrer --------------------------------------------------------------------------
function endeSchweigen(h) {
  return [
    S(PFANDHERR, "Das ist vernünftig. Am Anfang ist es schwer. Dann wird es jeden Tag leichter. Grüß mir das Dorf."),
    S("", "Du nimmst das Glas in beide Hände. Hinter dir brennen acht Kerzen weiter. Eine flackert, als du an ihr vorbeigehst."),
    mitTun(S("", je(h,
      "Elsa redet nie davon, und du fragst sie nicht. Im Frühjahr stehen zwei neue Kinder am Altar. Ihr sitzt in der dritten Bank. Wenn er den Segen gibt, schaust du auf deine Hände.",
      "Jonas redet nie davon, und du fragst ihn nicht. Du bringst ihm das Jagen bei. Ihr redet über das Wetter, über Fährten und über den Wind. Im Frühjahr stehen zwei neue Kinder am Altar.",
      "Lene singt wieder, aber leiser. Sie trifft jetzt jeden Ton. Du reichst dem Pfarrer das Gewand, so wie früher. Du hast ihm dein Wort gegeben.")),
      function () { epilogBeginnt(); endeMerken("schweigen"); })];
}

// ---- Nach dem Kampf -------------------------------------------------------------------------------------------
var ENDE_HELL = "Draußen wird es hell.";
var ENDE_HELD_AUSGANG = [
  ENDE_HELL + " Elsa sagt nichts. Sie hat das Holzpferd unter dem Arm und hält deine Hand so fest, dass es wehtut. Du gehst ganz langsam.",
  ENDE_HELL + " Jonas geht neben dir. Nach einer Weile fragt er, ob er deine Hand halten darf, es sieht ja keiner. Seine Schuhe sind nass. Du willst schimpfen und kannst nicht.",
  ENDE_HELL + " Lene singt nicht. Du legst ihr die Kutte um und setzt dich mit ihr auf den Stein vor dem Tor. Dann fängst du selber an, leise und falsch. Bei der zweiten Strophe singt sie mit."
];
// Was die Zeugen am Brunnen tun, in dieser Reihenfolge.
var AM_BRUNNEN = {
  agnes: "Die alte Agnes steht auf der untersten Stufe, hält sich am Brunnen fest und erzählt. Diesmal sagt ihr keiner, dass sie still sein soll.",
  brandt: "Brandt hat den Hut abgenommen. Einmal kann er nicht weiterreden. Alle warten, bis es wieder geht.",
  ilse: "Schwester Ilse liest von ihrem Blatt vor, jeden Namen und jeden Tag. Die Oberin steht daneben und schaut in den Schnee.",
  walburga: "Walburga erzählt von der Lade des Bischofs und von den fünf Briefen darin.",
  berta: "Berta bringt kein Wort heraus. Sie steht nur da, ohne ihre Schlüssel. Jemand nimmt ihre Hand.",
  marthe: "Marthe Hagen sagt drei Sätze. Danach ist es so still, dass man den Fluss hört."
};
function brunnenSeiten() {
  var l = zeugen(), s = [], i;
  for (i = 0; i < l.length; i += 2) s.push(S("", l.slice(i, i + 2).map(function (k) { return AM_BRUNNEN[k]; }).join(" ")));
  return s;
}
var ZAHLWORT = ["Kein", "Ein", "Zwei", "Drei", "Vier", "Fünf", "Sechs", "Sieben", "Acht", "Neun"];

function kammerSieg(h) {
  var person = HELDEN[h].person, w = zeugenZahl(), s = [
    S("", "Das Geweih kippt. Dann fällt alles in sich zusammen. Übrig bleibt ein alter Mann. Er kniet auf den Fliesen und sucht seine Stola."),
    S(PFANDHERR, "Ich habe sie doch lieb gehabt. Alle miteinander."),
    S(HELD_NAME[h], je(h, "Du hast dir genommen, was du haben wolltest. Das ist etwas anderes.",
                          "Nimm das Wort nicht in den Mund.",
                          "Dreißig Jahre lang hab ich dazu genickt. Heute sag ich es dir ins Gesicht: Das ist gelogen.")),
    S("", "Er macht den Mund auf und wieder zu. Dann schaut er auf seine Hände, so wie es im Dorf immer alle getan haben."),
    S("", "Hinter dir räuspert sich jemand. Da steht ein Mann in einem grauen Mantel und klopft sich den Schnee von den Schultern."),
    S(SCHATTEN, "Sehr ordentlich. Schade um ihn. Aber jetzt weiß ich ja, wie es ausgeht. Nimm " + person + " mit, die Kerze gehört dir.")];
  if (w >= 5) return s.concat(endeZehnte(h));
  var angebot = S(SCHATTEN, "Oder warte. Ich mache dir einen Vorschlag, einen besseren als er. Acht Kinder, heute noch, alle gesund. Ich brauche nur jemanden, der hier nach dem Rechten sieht. Einen guten Menschen, den die Leute mögen. Du müsstest nur unterschreiben.");
  angebot.wahl = [
    { text: w >= 2 ? "„Nein. Sie kommen auch so heim.“" : "„Von dir nehme ich nichts.“", antwort: w >= 2 ? [
        S(SCHATTEN, "Auch so? Ach, weil sie oben angefangen haben zu reden. Das dauert, glaub mir. Aber bitte. Ich habe Zeit.")].concat(endeEinige(h, w)) : [
        S(SCHATTEN, "Wie du meinst. Dann brennen sie weiter, bis das Dorf den Mund aufmacht. Darauf würde ich nicht warten.")].concat(endeAcht(h, w)) },
    { text: "„Acht Kinder. Gib mir die Feder.“", antwort: endeUnterschrift(h) }
  ];
  return s.concat([
    S(SCHATTEN, "Bei den anderen acht ist es schwieriger. Der Vertrag hängt nicht an ihm, er hängt am Dorf. Solange dort jeder für sich behält, was er weiß, gilt er weiter."),
    angebot]);
}

function endeAcht(h, w) {
  return [
    mitTun(S("", ENDE_HELD_AUSGANG[h]), function () { epilogBeginnt(); endeMerken("acht"); })].concat(
    w === 1 ? [S("", AM_BRUNNEN[zeugen()[0]] + " Die Leute hören nicht lange zu. Sie haben es auf einmal alle eilig."),
               S("", "Am Abend kommt noch ein zweites Kind die Stufen herauf. Damit hat keiner mehr gerechnet. Die anderen Kerzen brennen weiter.")] :
              [S("", "Am Brunnen steht niemand. Hinter einem Fenster bewegt sich ein Vorhang. Als du hinschaust, bewegt er sich nicht mehr."),
               S("", "In einem Haus in Hollenfurt sitzt an diesem Abend wieder ein Kind am Tisch. Unten in der Kammer brennen noch acht Kerzen.")]);
}
function endeEinige(h, w) {
  return [mitTun(S("", ENDE_HELD_AUSGANG[h]), function () { epilogBeginnt(); endeMerken("einige"); }),
    S("", "Am Brunnen stehen Leute. Es sind nicht alle. Aber so viele waren es noch nie.")].concat(brunnenSeiten(), [
    S("", "Für jeden, der geredet hat, geht unten in der Kammer ein Licht aus. " + ZAHLWORT[w] + " Kinder kommen an diesem Morgen noch die Stufen herauf. Oben steht jemand mit einer Decke und lässt sie lange nicht mehr los."),
    S("", "Die übrigen Kerzen brennen noch. Aber am Abend steht der Müller am Brunnen und räuspert sich. Am nächsten Tag kommt seine Frau.")]);
}
function endeZehnte(h) {
  return [
    S(SCHATTEN, "Über die anderen acht hätten wir noch reden müssen. Aber hörst du das? Da oben läutet jemand."),
    mitTun(S("", "Du hörst es auch. Es ist die kleine Glocke von Sankt Verena. Wer da läutet, hat das noch nie gemacht."), function () { sfx("glocke"); }),
    mitTun(S(SCHATTEN, "Dann reden sie also wirklich. Ein Vertrag, von dem alle wissen, nützt mir nichts. Behalt ihn. Er brennt gut."), function () { kerzeAus(3); }),
    mitTun(S("", "Er legt das alte Papier neben die Kerzen und nickt dir zu. Als du wieder hinschaust, ist er weg. Eine Kerze nach der anderen geht aus. Auf der Treppe hörst du Kinder laufen, nach oben."), function () { kerzeAus(9); }),
    mitTun(S("", "Es wird gerade hell, als du aus dem Tor kommst. Am Brunnen steht das ganze Dorf. Auch die, die nie etwas gewusst haben wollten."), function () { epilogBeginnt(); endeMerken("zehnte"); })].concat(brunnenSeiten(), [
    S("", "Dann liest jemand die Namen vor, laut, damit man sie auch am anderen Ufer hört. Elsa. Jonas. Lene. Veit. Barbara. Hannes. Kathrein. Matthes. Rosina. Und jedes Mal ruft eine Stimme: „Hier!“"),
    S("", "Das waren neun. " + (!zeuge("marthe") ? "Da hebt die alte Agnes die Hand und sagt noch einen zehnten Namen, so laut sie kann: „Margit Hagen.“" :
      (!zeuge("agnes") ? "Da hebt Marthe die Hand und sagt noch einen zehnten Namen, so laut sie kann: „Margit. Margit Hagen.“" :
                         "Da hebt Marthe die Hand, und die alte Agnes sagt noch einen zehnten Namen, so laut sie kann: „Margit Hagen.“"))),
    S("", "Es ist niemand da, der antworten kann. Also ruft es das ganze Dorf."),
    S("", ENDE_HELD_AUSGANG[h].replace(ENDE_HELL, "Später ist der Platz wieder leer."))]);
}
function endeUnterschrift(h) {
  return [
    S(SCHATTEN, "Siehst du, das ist vernünftig. Hier unten, bitte. Und noch einmal auf der Rückseite."),
    mitTun(S("", "Die Feder liegt gut in der Hand. Die Tinte ist warm. Eine Kerze nach der anderen geht aus. Auf der Treppe hörst du acht Kinder nach oben laufen."), function () { kerzeAus(9); }),
    mitTun(S("", "Sie haben dich auf den Schultern heimgetragen. Im Frühjahr hat dich der Rat zum Verwalter der Abtei gewählt, einstimmig. Es wollte sonst keiner."), function () { epilogBeginnt(); endeMerken("unterschrift"); }),
    S("", "Du hast seither viel Gutes getan. Du schreibst es jeden Abend auf. Vor deiner Tür steht oft ein Korb mit Äpfeln."),
    S("", "Nur im Keller stößt du dir neuerdings den Kopf an den Balken. Früher bist du darunter durchgegangen.")];
}
