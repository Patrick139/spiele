// geschichte.js — Grundlage der Geschichte: Namen der Orte, Vorgeschichte, Pfarrbuch, Zauberbuch, Haus und Kerze.
// Die Gespraeche stehen in eigenen Dateien: dorfleute.js (Dorf), ambros.js (der Pfarrer), enden.js (Ausgang),
// kammer.js (sein Zimmer und der Keller darunter), orte.js / unholde.js / stimmung.js (die Raeume unten), aufgaben.js
// (Aufgabenbuch). Sprecher "" = Erzaehler. Helden: 0 Garrick, 1 Mara, 2 Anselm.
//
// Worum es geht: Pfarrer Ambros Wendel galt 31 Jahre lang als der gute Hirte von Hollenfurt. Er hat Kindern
// Schlimmes angetan, und das Dorf hat es gewusst und geschwiegen. Jedes Wegsehen hat ihn unten in der Abtei ein
// Stueck wachsen lassen, bis er am Martinstag neun Kinder als "Zehnten" fordert. Ein Vater, eine Schwester, ein
// Mesner steigen ihm nach. Wer unterwegs die Leute zum Reden bringt, bekommt mehr zurueck als das eigene Kind.
//
// Zeittafel: vor 31 Jahren kommt Ambros (26) ins Dorf; 7. Jahr Vertrag; 9. Jahr zweiter Hungerwinter; 16. Jahr
// Margit Hagen (13) tot im Fluss, das ist 15 Jahre her; 19. Jahr zieht Brandts Schwester fort; 24. Jahr Abt
// Severin tot, seither fuehrt ein Prior den Rest des Klosters und Ambros verwaltet es; 31. Jahr heute.
//
// Wer unten umgeht: der Kellermeister (Archiv; zapft aus den Faessern keinen Wein), der Totengraeber (Beinhaus; graebt fuer
// Lebende), der Gloeckner (Sakristei; blind, hoert alles, hat bei jedem Schrei gelaeutet), Abt Severin (Pfandgewoelbe; hat alles
// unterschrieben). Am Anfang sitzt ein sterbender Knecht, der vor dem Kellermeister warnt. Im Keller unter dem Zimmer des Pfarrers
// wurden Erwachsene gefoltert, die geredet haben: der Bote, ein Fuhrmann, eine Betschwester. Das sagt keiner, man sieht es an den
// Sachen (Ehering, Zettel, Stiefel, Gebetbuch). Die Sachen der Kinder stehen getrennt davon im Schrank und werden nie erklaert.
//
// Sprache: Einfaches, gesprochenes Deutsch. Kurze, ganze Saetze, gerade heraus, so wie man es einem erzaehlt, der daneben steht.
// Keine Verzierungen, keine Vergleiche, die nur schoen klingen, keine verdrehte Wortstellung, keine Merksprueche am Ende. Unheimlich
// ist, was da liegt oder fehlt, nicht das Adjektiv davor. Andeuten ist gut: eine Beobachtung hinstellen und weitergehen. Raetseln ist
// schlecht: jeder Satz muss beim ersten Lesen klar sein. Im Dorf redet jeder anders, aber alle reden normal.
// Der Erzaehler sagt "du" und bleibt im Praesens. Den Pfarrer reden alle mit "Ihr" an, bis der Held ihn angreift.
//
// Leitlinie: Taten an Kindern werden NIE gezeigt, beschrieben oder ausgemalt. Gesagt wird, dass Margit die
// Wahrheit gesprochen hat und dass alle es wussten; erzaehlt wird, was das Schweigen gekostet hat.
// Sonst darf das Spiel erschrecken, und das soll es auch: Was gruselt oder schockiert, wird nicht entfernt oder abgeschwaecht,
// ohne vorher den Besitzer des Spiels zu fragen.

var SPIELTITEL = "DER ZEHNTE";
var UNTERTITEL = "Eine Geschichte aus Hollenfurt";
var PFANDHERR = "Pfarrer Ambros";          // Sprecher des Pfarrers, solange er noch einer ist
var SCHATTEN = "Der Mann im grauen Mantel";
var FINSTER = "Der Pfandherr";             // was unten aus ihm geworden ist

function S(wer, text) { return { wer: wer, text: text }; }
function je(h, a, b, c) { return [a, b, c][h]; }                    // Wortlaut je Held
function mitTun(seite, fn) { seite.tun = fn; return seite; }        // fn laeuft einmal, wenn die Seite aufgeschlagen wird (bildschirme.js)

var EBENEN_NAMEN = [
  ["Das Archiv", "Hier hat er angefangen."],
  ["Das Beinhaus", "Hier liegen alle, die man nicht mehr fragen kann."],
  ["Die Sakristei", "Den Schlüssel zu dieser Tür hatte immer nur er."],
  ["Das Pfandgewölbe", "Was hier hängt, hat keiner mehr abgeholt."]
];
var KAMMER_NAME = ["Die Kammer der Kerzen", "Neun Gläser. Unter jedem steht ein Name."];

// ---- Vorgeschichte ---------------------------------------------------------------------------------
var PROLOG = [
  S("", "Hollenfurt ist ein kleines Dorf am Fluss. Siebenundachtzig Leute wohnen hier. Oben auf dem Hügel steht die Abtei von Sankt Verena. In diesem Jahr liegt schon seit Oktober Schnee."),
  S("", "Seit einunddreißig Jahren ist Ambros Wendel hier der Pfarrer. Er hat die Kinder getauft und die Alten begraben. Im zweiten Hungerwinter, als keiner mehr etwas hatte, hat er sein eigenes Brot verteilt. Im Dorf nennen sie ihn den guten Hirten."),
  S("", "Aus jedem Haus hat er sich ein Kind für den Altardienst geholt. Die Eltern waren stolz. Manche von den Kindern wurden mit der Zeit still, und irgendwann wollten sie nicht mehr hin. Das haben alle gesehen. Vor fünfzehn Jahren wurde die Margit Hagen tot aus dem Fluss gezogen. Ambros hielt die Grabrede, und ihre Mutter bekam vom Abt einen Acker geschenkt. Danach hat keiner mehr gefragt."),
  S("", "Am Martinstag bringt das Dorf der Abtei den Zehnten: den zehnten Teil von Korn, Wein und Wachs. Das war immer so. In diesem Jahr stand Ambros auf der Kanzel und sagte: „Der Herr will heuer kein Korn.“ Dann las er neun Namen vor. Es waren lauter Kinder."),
  S("", "Niemand stand auf. Die Mütter hielten sich an den Bänken fest, die Väter schauten auf ihre Hände. Am Abend waren alle neun fort, und Ambros war es auch. Dem Bischof hatten sie schon im Herbst geschrieben. Er ließ ausrichten, er bete für das Dorf.")
];

var HELD_INTRO = [
  [ S("", "Eins von den neun Kindern ist Elsa. Sie ist sieben, hat zwei Zöpfe und gibt ihr Holzpferd nicht einmal zum Schlafen her."),
    S("", "Ihr Vater Garrick war an dem Tag auf dem Markt in Aldrich. Als er heimkam, standen die Nachbarn vor seinem Haus, und keiner sah ihm ins Gesicht. Da fiel ihm ein, wie still Elsa zuletzt aus der Kirche gekommen war. Er hatte gedacht, sie ist nur müde."),
    S("", "„Das wird schon seine Ordnung haben“, sagte einer. „Der Herr Pfarrer hat es doch immer gut mit uns gemeint“, sagte ein anderer. Garrick ging ins Haus und nahm das Schwert von der Wand. Es hing dort, seit Elsa auf die Welt gekommen war."),
    S("", "Er will nur eins: dass seine Tochter am Abend wieder am Feuer sitzt und ihr Holzpferd mit Brotkrumen füttert.") ],
  [ S("", "Eins von den neun Kindern ist Jonas. Er ist elf, trägt ein Messer aus Holz im Gürtel und hat vor keinem Tier Angst."),
    S("", "Seine Schwester Mara hat ihn großgezogen. Die Eltern sind beide im selben Winter am Fieber gestorben. Als die Namen vorgelesen wurden, war sie drei Täler weiter auf der Jagd. Sie kam mit einem Reh über den Schultern heim. Das Haus war kalt, und auf dem Tisch standen zwei Teller. Vom Altardienst hatte Jonas seit dem Sommer nichts mehr erzählt. Sie wollte ihn danach fragen, wenn die Jagdzeit vorbei ist."),
    S("", "„Es hätte jeden treffen können“, sagten die Nachbarn. Mara legte dem Schmied das Reh vor die Tür, damit es nicht verdirbt. Dann nahm sie ihr Beil und ging den Hügel hinauf."),
    S("", "Sie will nur eins: wieder schimpfen, weil er zu spät zum Essen kommt und nasse Schuhe hat.") ],
  [ S("", "Eins von den neun Kindern ist Lene. Vor neun Jahren lag sie in einem Korb vor dem Klostertor und schrie so laut, dass man es unten im Dorf hörte."),
    S("", "Bruder Anselm hat sie aufgezogen, mit Ziegenmilch und mit Liedern, von denen er kein einziges richtig singen kann. Er ist der Mesner von Sankt Verena. Dreißig Jahre lang hat er dort die Türen aufgesperrt, die Kerzen angezündet und dem Pfarrer das Gewand gereicht. Er hat in der Zeit einiges gesehen. Gesagt hat er nie etwas."),
    S("", "„So steht es im Vertrag“, sagte der Prior, als Anselm zu ihm kam. Anselm wollte den Vertrag sehen. Da ging der Prior ans Fenster und redete vom Schnee. Er hatte ihn auch nie gelesen. Anselm nahm seinen Stab und die Laterne und ging zum Tor."),
    S("", "Er will nur eins: dass Lene wieder in aller Früh falsch singt, viel zu laut. Und diesmal wird er den Mund aufmachen.") ]
];
function prologSeiten(h) { return PROLOG.concat(HELD_INTRO[h]); }

// ---- Das eigene Haus und die Kerze in der Kapelle ----------------------------------------------------
var HAUS_TEXTE = [
  [S("", "Die Tür steht noch offen, so wie du sie am Martinstag gelassen hast. Auf der Schwelle liegt Schnee. Über der Bank hängt ein Band von Elsas Zöpfen. Du wickelst es dir ums Handgelenk und ziehst den Ärmel darüber.")],
  [S("", "Auf dem Tisch stehen zwei Teller. In einem ist die Suppe festgefroren. Du räumst nichts weg. Jonas soll sehen, dass du gewartet hast.")],
  [S("", "In deiner Kammer beim Klostertor hängt ein Blatt an der Wand. Das sind die ersten Buchstaben, die Lene geschrieben hat. Das letzte E schaut in die falsche Richtung. Du lässt es hängen.")]
];
function kerzenText(h, tode) {
  var p = HELDEN[h].person;
  var wachs = tode === 0 ? "Die Kerze ist noch fast ganz." : (tode < 3 ? "Die Kerze ist kürzer als beim letzten Mal." : "Die Kerze ist schon weit heruntergebrannt. Viel ist nicht mehr da.");
  return [S("", "In einem Glas brennt eine Kerze. Auf den Stein darunter hat jemand mit Kreide einen Namen geschrieben: " + p + ". " + wachs),
          S("", "Du wärmst dir die Hände am Glas. Dann gehst du weiter.")];
}

// ---- Das Pfarrbuch des Ambros Wendel: zwei Seiten je Ebene, in Zeitfolge ----------------------------------
var FUNDE = [
  [ [S("Pfarrbuch, im ersten Jahr", "„Den ganzen Tag das alte Archiv gekehrt. Hier hat dreihundert Jahre lang keiner etwas weggeworfen. Vierzehn Kinder getauft, drei Alte begraben. Am Abend stand ein Korb Äpfel vor meiner Tür, ich weiß nicht, von wem. Ich bin sechsundzwanzig, und zum ersten Mal gehöre ich irgendwohin.“")],
    [S("Pfarrbuch, im siebten Jahr", "„Im untersten Keller lag hinter einem kaputten Fass ein Vertrag. Unterschrieben haben ihn zwei: der erste Abt, und einer, der sich nur Pfandherr nennt. Ihm gehört der Zehnte, und er allein bestimmt, was das ist. Abt Severin kennt das Papier. Gelesen hat er es nie, sagt er. Ich habe es wieder zugedeckt. Ich hätte es verbrennen sollen.“")] ],
  [ [S("Pfarrbuch, im neunten Jahr", "„Der zweite Hungerwinter. Unser Brot reicht noch bis Donnerstag. In der Nacht bin ich hinuntergegangen und habe mich vor den Vertrag gesetzt. Gesagt habe ich nichts. Am Morgen stand in der Sakristei ein Mann im grauen Mantel. Er redete vom Wetter und gab mir die Hand. Sie war sehr warm. Am Dienstag kam Korn aus Aldrich, das niemand bestellt hatte. Ich habe den Leuten gesagt, es kommt von Gott.“")],
    [S("Pfarrbuch, im sechzehnten Jahr", "„Die Margit Hagen ist tot. Sie haben sie aus dem Fluss gezogen. Ich habe die Grabrede gehalten, es war meine beste. Danach ist ihre Mutter zum Abt gegangen, wegen mir. Jetzt gehört ihr der Acker am Fluss, und Severin sagt, die Sache ist erledigt. Es war so einfach, dass ich nicht schlafen konnte. In der letzten Bank saß der Mann im grauen Mantel und hat mir zugenickt.“")] ],
  [ [S("Pfarrbuch, im vierundzwanzigsten Jahr", "„Abt Severin ist gestorben. Der Rat hat mich zum Verwalter der Abtei gewählt, einstimmig. Es wollte sonst keiner. Früher habe ich jeden Abend aufgeschrieben, was ich getan habe. Jetzt schreibe ich nur noch das Gute auf. Die Seiten werden trotzdem voll.“")],
    [S("Pfarrbuch, im neunundzwanzigsten Jahr", "„In Aldrich fangen sie an zu reden. Die Schwester vom Schmied hat dort jemanden gefunden, der ihr zuhört. Ich lasse mir die Post jetzt zuerst bringen. Berta fragt nicht, wofür ich das dünne Messer brauche. Noch etwas: Im Archiv stoße ich mir neuerdings den Kopf an den Balken. Früher bin ich darunter durchgegangen.“")] ],
  [ [S("Pfarrbuch, im einunddreißigsten Jahr", "„Heute habe ich den Vertrag zum ersten Mal ganz gelesen, auch das, was unten klein dabeisteht. Der Zehnte gehört dem Herrn des Hauses. Das bin seit Severins Tod ich. Sollen sie in Aldrich ruhig ihren Richter holen. Am Martinstag lese ich neun Namen vor. Dann kann mir keiner mehr etwas, und die Kinder erzählen niemandem mehr etwas. Der Mann im Mantel hat mir die Feder gehalten.“")],
    [S("Pfarrbuch, ohne Jahr", "Auf der letzten Seite ist jeder Buchstabe so groß wie deine Hand: „die Feder ist zu klein. im Spiegel steht einer den ich nicht kenne. er sagt es tut nicht weh. wer hat mir damals die Äpfel vor die Tür gestellt“")] ]
];

// ---- Das Zauberbuch des Archivwaechters (Ebene 1) ---------------------------------------------------------
var WAECHTER_NAME = "Der Archivwächter";
var ZAUBERBUCH = [
  S("", "Der Wächter fällt in sich zusammen. Aus seiner Kutte rutscht ein schwarzes Buch. Jemand hat es mit einer Haarsträhne zugebunden, und es ist warm."),
  S("", "Du schlägst es auf. Die Buchstaben laufen auseinander wie Ameisen. Ein einziges Wort bleibt stehen: NOVA."),
  S("Mit roter Tinte am Rand", "„Nimm dir, was du brauchst. Es kostet nichts.“"),
  S("", "Neue Fähigkeit: Nova. Sie stößt alles weg, was um dich herum steht. Viel Schaden macht sie nicht, aber du bekommst wieder Luft. Sie braucht viel Mana und lange, bis sie wieder bereit ist. Und man hört sie weit."),
  S("", "Die Fähigkeit wechselst du mit dem Mausrad oder den Zifferntasten, am Handy mit dem Knopf mit den zwei Pfeilen, am Controller mit L1 und R1.")
];
