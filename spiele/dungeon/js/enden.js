// enden.js — wie die Geschichte ausgeht. Fuenf Enden:
//   schweigen     du nimmst das Kind und redest nicht davon (Angebot des Pfarrers vor dem Kampf, ambros.js)
//   acht          du besiegst ihn, aber im Dorf redet (fast) niemand: acht Kerzen brennen weiter
//   einige        zwei bis vier Zeugen: fuer jeden kommt ein Kind mehr nach Hause
//   zehnte        fuenf oder sechs Zeugen: alle neun Kinder, und am Schluss der Name, der noch gefehlt hat
//   unterschrift  du nimmst das Angebot des Mannes im grauen Mantel an
// Zeugen: aufgaben.js (zeugen, zeugenZahl). Gesehene Enden: localStorage "zehnte_enden".
// Der Epilog laeuft als Fahrt ueber das Dorf (Kulisse "prolog"); wer redet, steht dort am Brunnen (dorf.js).

var ENDEN = {
  schweigen:    { titel: "Schweigen",               rat: "Man kann ihm auch widersprechen." },
  acht:         { titel: "Acht Kerzen",             rat: "Im Dorf wissen einige mehr, als sie sagen. Hilf ihnen, bevor du hinuntergehst." },
  einige:       { titel: "Einer nach dem anderen",  rat: "Noch schweigen welche im Dorf. Wenn fast alle reden, brennt unten keine Kerze mehr." },
  zehnte:       { titel: "Der zehnte Name",         rat: "Mehr kann man für Hollenfurt nicht tun." },
  unterschrift: { titel: "Die Unterschrift",        rat: "Es gibt Angebote, die man besser ausschlägt." }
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
    S(PFANDHERR, "Das ist vernünftig. Am Anfang drückt es ein wenig, aber es schweigt sich mit jedem Tag leichter, du wirst sehen. Grüß mir das Dorf."),
    S("", "Du nimmst das Glas in beide Hände. Hinter dir brennen acht Kerzen weiter, und eine davon flackert, als du an ihr vorbeigehst."),
    mitTun(S("", je(h,
      "Elsa spricht nie davon, und du fragst sie nicht. Im Frühjahr stehen zwei neue Kinder am Altar. Ihr sitzt in der dritten Bank, und wenn er den Segen gibt, schaust du auf deine Hände.",
      "Jonas spricht nie davon, und du fragst ihn nicht. Du bringst ihm das Jagen bei, und ihr redet den ganzen Tag, über das Wetter und die Fährten und den Wind. Im Frühjahr stehen zwei neue Kinder am Altar.",
      "Lene singt wieder, aber leiser, und sie trifft jetzt jeden Ton. Du reichst dem Pfarrer die Gewänder, so wie früher. Du hast ihm dein Wort gegeben, und das hast du noch jedes Mal gehalten.")),
      function () { epilogBeginnt(); endeMerken("schweigen"); })];
}

// ---- Nach dem Kampf -------------------------------------------------------------------------------------------
var ENDE_HELD_AUSGANG = [
  "Draußen hängt der Morgen im Nebel. Elsa sagt nichts. Sie hat das Pferd unter dem Arm und hält deine Hand so fest, dass es wehtut, und du gehst langsam, damit der Weg länger dauert.",
  "Draußen hängt der Morgen im Nebel. Jonas geht neben dir her, und nach einer Weile fragt er, ob er deine Hand halten darf, so wie früher, es sehe ja keiner. Seine Schuhe sind nass. Du willst mit ihm schimpfen und bringst keinen Ton heraus.",
  "Draußen hängt der Morgen im Nebel. Lene singt nicht. Du legst ihr die Kutte um die Schultern und setzt dich neben sie auf den Stein vor dem Tor. Dann fängst du eben selber an, leise und in der falschen Tonart, und bei der zweiten Strophe fällt sie ein."
];
// Was die Zeugen am Brunnen tun, in dieser Reihenfolge.
var AM_BRUNNEN = {
  agnes: "Die alte Agnes steht auf der untersten Stufe und hält sich am Brunnenrand fest, und sie ist schon mittendrin. Diesmal sagt ihr keiner, sie solle sich nicht versündigen.",
  brandt: "Brandt redet mit dem Hut in der Hand. Als ihm dabei die Stimme wegbleibt, wartet der ganze Platz, bis sie wiederkommt.",
  ilse: "Schwester Ilse liest von ihrem Blatt, jeden Namen und jeden Tag, und die Oberin steht daneben und schaut in den Schnee.",
  walburga: "Walburga erzählt von der Lade des Bischofs und von den fünf Briefen darin. Es ist das erste Mal, dass sie dabei nichts anpreist.",
  berta: "Berta bringt kein Wort heraus. Sie steht nur da, ohne Schlüssel am Gürtel, und jemand nimmt sie bei der Hand.",
  marthe: "Marthe Hagen braucht nur drei Sätze. Danach ist es so still, dass man den Fluss hört."
};
function brunnenSeiten() {
  var l = zeugen(), s = [], i;
  for (i = 0; i < l.length; i += 2) s.push(S("", l.slice(i, i + 2).map(function (k) { return AM_BRUNNEN[k]; }).join(" ")));
  return s;
}
var ZAHLWORT = ["Kein", "Ein", "Zwei", "Drei", "Vier", "Fünf", "Sechs", "Sieben", "Acht", "Neun"];

function kammerSieg(h) {
  var person = HELDEN[h].person, w = zeugenZahl(), s = [
    S("", "Das Geweih kippt, und dann fällt alles in sich zusammen, so wie ein Zelt fällt, wenn einer die Stange herauszieht. Übrig bleibt ein alter Mann, der auf den Fliesen kniet und nach seiner Stola tastet."),
    S(PFANDHERR, "Ich habe sie doch lieb gehabt. Alle miteinander."),
    S(HELD_NAME[h], je(h, "Genommen hast du dir, was du haben wolltest, und hast es so genannt.",
                          "Nimm das Wort nicht in den Mund. Du weißt gar nicht, was es heißt.",
                          "Dazu hab ich dreißig Jahre lang genickt. Heut sag ich dir ins Gesicht, dass es gelogen ist.")),
    S("", "Er macht den Mund auf und wieder zu. Dann schaut er auf seine Hände, so wie es im Dorf immer alle getan haben."),
    S("", "Hinter dir räuspert sich jemand. Am Rand des Kerzenlichts steht ein Mann in einem grauen Mantel und klopft sich den Schnee von den Schultern."),
    S(SCHATTEN, "Sehr ordentlich, das muss man dir lassen. Schade ist es schon um ihn, aber jetzt weiß ich ja, wie es ausgeht. Nimm " + person + " mit, die Kerze gehört dir.")];
  if (w >= 5) return s.concat(endeZehnte(h));
  var angebot = S(SCHATTEN, "Oder nein, warte. Ich hätte dir einen Vorschlag zu machen, und er ist besser als seiner. Acht Kinder, heute noch, alle gesund. Ich brauche dafür nur jemanden, der hier nach dem Rechten sieht, der es gut meint und den die Leute mögen. Unterschreiben müsstest du halt.");
  angebot.wahl = [
    { text: w >= 2 ? "„Nein. Sie kommen auch so heim.“" : "„Von dir nehme ich nichts.“", antwort: w >= 2 ? [
        S(SCHATTEN, "Auch so? Ach, du meinst, weil sie oben zu reden angefangen haben. Das dauert, glaub mir, so etwas dauert. Aber bitte. Ich habe Zeit.")].concat(endeEinige(h, w)) : [
        S(SCHATTEN, "Wie du meinst. Dann brennen sie eben weiter, bis das Dorf den Mund aufmacht. An deiner Stelle würde ich mir davon nicht zu viel versprechen.")].concat(endeAcht(h, w)) },
    { text: "„Acht Kinder. Gib mir die Feder.“", antwort: endeUnterschrift(h) }
  ];
  return s.concat([
    S(SCHATTEN, "Mit den anderen acht ist es ein wenig anders. Der Vertrag hängt nämlich gar nicht an ihm, der hängt am Dorf. Solange dort jeder für sich behält, was er weiß, gilt er weiter."),
    angebot]);
}

function endeAcht(h, w) {
  return [
    mitTun(S("", ENDE_HELD_AUSGANG[h]), function () { epilogBeginnt(); endeMerken("acht"); })].concat(
    w === 1 ? [S("", AM_BRUNNEN[zeugen()[0]] + " Die Leute hören nicht lange zu. Sie haben es auf einmal alle eilig."),
               S("", "Ein zweites Kind kommt an diesem Tag noch die Stufen herauf, am Abend, als keiner mehr damit gerechnet hat. Die anderen Kerzen brennen weiter. Sie sind gut gezogen und halten lange.")] :
              [S("", "Am Brunnen steht an diesem Morgen niemand. Hinter manchem Fenster bewegt sich ein Vorhang, und wenn du hinsiehst, bewegt er sich nicht mehr."),
               S("", "In einem Haus von Hollenfurt sitzt an diesem Abend wieder ein Kind am Tisch, und jemand glaubt ihm jedes Wort. Unten in der Kammer brennen noch acht Kerzen. Sie sind gut gezogen und halten lange.")]);
}
function endeEinige(h, w) {
  return [mitTun(S("", ENDE_HELD_AUSGANG[h]), function () { epilogBeginnt(); endeMerken("einige"); }),
    S("", "Am Brunnen stehen Leute. Es sind weniger, als du gehofft hast, und mehr, als dort je beisammengestanden sind, um davon zu reden.")].concat(brunnenSeiten(), [
    S("", "Für jeden, der fertig ist, geht unten in der Kammer ein Licht aus. " + ZAHLWORT[w] + " Kinder kommen an diesem Morgen noch die Stufen herauf und blinzeln wie nach einem langen Schlaf, und oben steht jemand mit einer Decke und lässt sie eine ganze Weile nicht mehr los."),
    S("", "Die übrigen Kerzen brennen noch. Aber am Abend steht der Müller am Brunnen und räuspert sich, und am Tag darauf seine Frau.")]);
}
function endeZehnte(h) {
  return [
    S(SCHATTEN, "Über die anderen acht hätten wir uns eigentlich noch unterhalten müssen. Aber hörst du das? Da oben läutet einer."),
    mitTun(S("", "Du hörst es auch. Es ist die kleine Glocke von Sankt Verena, und wer immer dort am Seil hängt, hat es noch nie getan."), function () { sfx("glocke"); }),
    mitTun(S(SCHATTEN, "Dann reden sie also wirklich. Ein Vertrag, über den alle reden, ist mir zu nichts nütze. Behalt ihn, er brennt gut."), function () { kerzeAus(3); }),
    mitTun(S("", "Er legt das alte Pergament neben die Kerzen, nickt dir zu wie einem Fremden auf der Straße, und als du wieder hinsiehst, liegt nur noch ein wenig Schnee auf den Fliesen. Ringsum geht ein Licht nach dem anderen aus, und auf der Treppe hörst du Kinderfüße, die nach oben laufen."), function () { kerzeAus(9); }),
    mitTun(S("", "Es wird eben hell, als du aus dem Tor trittst. Am Brunnen steht das ganze Dorf, auch die, die nie etwas gewusst haben wollten."), function () { epilogBeginnt(); endeMerken("zehnte"); })].concat(brunnenSeiten(), [
    S("", "Dann werden die Namen gelesen, laut, damit man sie auch am anderen Ufer hört. Elsa. Jonas. Lene. Veit. Barbara. Hannes. Kathrein. Matthes. Rosina. Und jedes Mal ruft eine Stimme: „Hier!“"),
    S("", "Neun sind es, und der an der Glocke will schon aufhören. " + (!zeuge("marthe") ? "Da hebt die alte Agnes die Hand und sagt noch einen zehnten Namen. „Margit Hagen“, sagt sie, so laut sie kann." :
      (!zeuge("agnes") ? "Da hebt Marthe die Hand und sagt noch einen zehnten Namen. „Margit“, sagt sie, so laut sie kann, „Margit Hagen.“" :
                         "Da hebt Marthe die Hand, und die alte Agnes sagt noch einen zehnten Namen. „Margit Hagen“, sagt sie, so laut sie kann."))),
    S("", "Es ist niemand da, der darauf antworten könnte. Also ruft es das ganze Dorf."),
    S("", ENDE_HELD_AUSGANG[h].replace("Draußen hängt der Morgen im Nebel.", "Später, als der Platz sich leert, liegt noch immer Nebel über den Dächern."))]);
}
function endeUnterschrift(h) {
  return [
    S(SCHATTEN, "Siehst du, so etwas nenne ich einen vernünftigen Menschen. Hier unten, bitte, und noch einmal auf der Rückseite."),
    mitTun(S("", "Die Feder liegt dir gut in der Hand, und die Tinte ist warm. Einer nach dem anderen gehen die Dochte aus, und auf der Treppe hörst du Kinderfüße, acht Paar, die nach oben laufen."), function () { kerzeAus(9); }),
    mitTun(S("", "Sie haben dich auf den Schultern heimgetragen. Im Frühjahr hat dich der Rat zum Verwalter der Abtei gewählt, einstimmig, es wollte wohl auch sonst keiner."), function () { epilogBeginnt(); endeMerken("unterschrift"); }),
    S("", "Du hast dem Dorf seither viel Gutes getan. Am Abend schreibst du es auf, und die Seiten füllen sich schnell. Vor deiner Tür steht oft ein Korb mit Äpfeln."),
    S("", "Nur wenn du in den unteren Gewölben nach dem Rechten siehst, stößt du dir in letzter Zeit den Kopf an Balken, unter denen du früher aufrecht hindurchgegangen bist.")];
}
