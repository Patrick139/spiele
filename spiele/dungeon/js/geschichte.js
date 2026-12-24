// geschichte.js — Grundlage der Geschichte: Namen der Orte, Vorgeschichte, Pfarrbuch, Zauberbuch, Haus und Kerze.
// Die Gespraeche stehen in eigenen Dateien: dorfleute.js (Dorf), ambros.js (der Pfarrer), enden.js (Ausgang),
// kammer.js (sein Zimmer), aufgaben.js (Aufgabenbuch). Sprecher "" = Erzaehler. Helden: 0 Garrick, 1 Mara, 2 Anselm.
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
// Sprache: So wuerden Leute in einem kleinen Ort vor langer Zeit reden. Ganze, lebendige Saetze, die ineinander
// greifen; jeder hat seine eigene Art. Keine Stakkatosaetze, keine heutigen Woerter, keine Merksprueche am Ende.
// Der Erzaehler ist ein ruhiger Chronist: Vergangenes im Praeteritum, was der Held erlebt, im Praesens mit "du".
// Den Pfarrer reden alle mit "Ihr" an, bis der Held ihn angreift; der Pfandherr spricht von sich als "Wir".
//
// Leitlinie: Taten an Kindern werden NIE gezeigt, beschrieben oder ausgemalt. Gesagt wird, dass Margit die
// Wahrheit gesprochen hat und dass alle es wussten; erzaehlt wird, was das Schweigen gekostet hat.

var SPIELTITEL = "DER ZEHNTE";
var UNTERTITEL = "Eine Geschichte aus Hollenfurt";
var PFANDHERR = "Pfarrer Ambros";          // Sprecher des Pfarrers, solange er noch einer ist
var SCHATTEN = "Der Mann im grauen Mantel";
var FINSTER = "Der Pfandherr";             // was unten aus ihm geworden ist

function S(wer, text) { return { wer: wer, text: text }; }
function je(h, a, b, c) { return [a, b, c][h]; }                    // Wortlaut je Held
function mitTun(seite, fn) { seite.tun = fn; return seite; }        // fn laeuft einmal, wenn die Seite aufgeschlagen wird (bildschirme.js)

var EBENEN_NAMEN = [
  ["Das Archiv", "Zwischen den alten Rechnungsbüchern hat er seinen Dienst begonnen."],
  ["Das Beinhaus", "Hier liegen alle, die man nicht mehr fragen kann."],
  ["Die Sakristei", "Zu dieser Tür hat immer nur er den Schlüssel gehabt."],
  ["Das Pfandgewölbe", "Was hier hängt, hat oben niemand mehr eingelöst."]
];
var KAMMER_NAME = ["Die Kammer der Kerzen", "Neun Gläser, und unter jedem ein Name"];

// ---- Vorgeschichte ---------------------------------------------------------------------------------
var PROLOG = [
  S("", "Wo die alte Straße aus dem Westen auf die Hollen trifft und die Fuhrleute seit jeher durch das flache Wasser müssen, liegt Hollenfurt: eine Handvoll Dächer, siebenundachtzig Seelen und darüber auf dem Hügel die Abtei von Sankt Verena. Der Winter ist heuer schon im Oktober gekommen, und wenn man die Alten fragt, so wird er so bald nicht wieder gehen."),
  S("", "Einunddreißig Jahre lang war Ambros Wendel hier der Pfarrer. Er taufte die Kinder und drückte den Alten die Augen zu, und als im zweiten Hungerwinter die Speicher leer standen, trug er sein eigenes Brot von Tür zu Tür. Den guten Hirten nannten ihn die Leute, und sie meinten es auch so."),
  S("", "Aus jedem Haus holte er sich ein Kind zum Altardienst, und die Eltern waren stolz darauf. Dass manches von ihnen mit den Jahren still wurde und eines Sonntags nicht mehr mitgehen wollte, sahen sie wohl. Doch wer fragte, bekam zur Antwort, über einen Mann Gottes rede man nicht. Vor fünfzehn Jahren zog man die kleine Margit Hagen aus dem Fluss. Ambros hielt ihr eine Grabrede, von der man noch lange sprach, und ihre Mutter bekam vom Abt einen Acker am Wasser. Danach fragte keiner mehr."),
  S("", "Am Martinstag bringt das Dorf der Abtei den Zehnten, den zehnten Teil von Korn, Wein und Wachs. So steht es in einem Brief, der älter ist als jedes Haus im Ort. Heuer nahm Ambros diesen Brief mit auf die Kanzel. „Der Zehnte gehört dem Herrn“, las er mit seiner freundlichen Stimme, „und in diesem Jahr verlangt es den Herrn nicht nach Korn.“ Dann las er neun Namen vor, einen nach dem anderen, und es waren lauter Namen von Kindern."),
  S("", "Niemand stand auf. Die Mütter hielten sich an den Bänken fest, die Väter sahen auf ihre Hände, und manch einer begriff erst auf dem Heimweg durch den Schnee, was er da gehört hatte. An den Bischof hatte man schon im Herbst geschrieben. Er ließ antworten, er sei in großer Sorge und schließe alle, die es angehe, in sein Gebet ein. Dabei blieb es.")
];

var HELD_INTRO = [
  [ S("", "Unter den neun Namen war auch der von Elsa. Sieben Jahre ist sie alt, trägt zwei Zöpfe und gibt ihr Holzpferd nicht einmal zum Schlafen aus der Hand."),
    S("", "Ihr Vater Garrick war an dem Tag auf dem Markt in Aldrich und kam erst heim, als es dunkelte. Da standen die Nachbarn am Tor und wussten nicht, wohin mit den Augen. Und ihm fiel ein, wie still Elsa in letzter Zeit aus der Kirche gekommen war, und dass er gedacht hatte, sie sei wohl müde vom langen Stehen."),
    S("", "„Das wird schon seine Ordnung haben“, sagte einer, und ein anderer meinte, der Herr Pfarrer habe es doch immer gut mit ihnen allen gemeint. Garrick gab keine Antwort. Er ging ins Haus, nahm das Schwert vom Nagel, das dort hing, seit er Vater geworden war, und wischte mit dem Ärmel den Staub von der Klinge."),
    S("", "Um die ganze Welt ist es ihm dabei nicht zu tun. Er will, dass seine Tochter am Abend wieder am Feuer sitzt und ihrem Pferd Brotkrumen hinlegt.") ],
  [ S("", "Unter den neun Namen war auch der von Jonas. Elf Jahre ist er alt, trägt ein hölzernes Messer im Gürtel und fürchtet sich vor nichts, was auf vier Beinen geht."),
    S("", "Seine Schwester Mara hat ihn großgezogen, seit das Fieber in einem einzigen Winter beide Eltern geholt hat. Als die Namen gelesen wurden, war sie drei Täler weit auf der Jagd. Sie kam mit einem Reh über den Schultern heim und fand das Haus kalt und zwei Teller auf dem Tisch. Vom Altardienst hatte Jonas seit dem Sommer nichts mehr erzählt. Es war ihr aufgefallen, und sie hatte ihn danach fragen wollen, sobald die Jagdzeit vorüber wäre."),
    S("", "„Es hätte jeden treffen können“, sagten die Nachbarn, und die alte Müllerin zählte auf, was der Pfarrer alles für das Dorf getan habe. Mara legte dem Schmied das Reh vor die Tür, damit das Fleisch nicht verdarb, nahm ihr Beil vom Haken und ging den Hügel hinauf zum Tor."),
    S("", "Um die ganze Welt ist es ihr dabei nicht zu tun. Sie will wieder schimpfen dürfen, weil einer zu spät zum Essen kommt und nasse Schuhe hat.") ],
  [ S("", "Unter den neun Namen war auch der von Lene. Vor neun Jahren lag sie in einem Weidenkorb am Klostertor, in eine Pferdedecke gewickelt, und schrie, dass man es bis ins Dorf hinunter hörte."),
    S("", "Bruder Anselm hat sie mit Ziegenmilch aufgezogen und ihr Lieder vorgesungen, von denen er keines richtig konnte. Er ist der Mesner von Sankt Verena. Dreißig Jahre lang hat er dort die Türen aufgesperrt, die Kerzen angezündet und dem Pfarrer die Gewänder gereicht. In dieser Zeit hat er manches gesehen, worüber er hätte reden müssen. Er hat es für sich behalten und gehofft, es gehe vorüber."),
    S("", "„So steht es im Brief“, sagte der Prior, als Anselm zu ihm kam. Anselm bat, den Brief sehen zu dürfen. Da trat der Prior ans Fenster und sprach lange vom Schnee, und Anselm begriff, dass auch er ihn nie gelesen hatte. Er nahm Stab und Laterne und ging hinüber zum Tor."),
    S("", "Um die ganze Welt ist es ihm dabei nicht zu tun. Er will Lene wieder falsch singen hören, am frühen Morgen und viel zu laut, und er will ein einziges Mal den Mund aufmachen, solange es noch jemandem nützt.") ]
];
function prologSeiten(h) { return PROLOG.concat(HELD_INTRO[h]); }

// ---- Das eigene Haus und die Kerze in der Kapelle ----------------------------------------------------
var HAUS_TEXTE = [
  [S("", "Die Tür steht noch so offen, wie du sie am Martinstag gelassen hast, und auf der Schwelle liegt Schnee. Drinnen hängt über der Bank ein Zopfband. Du wickelst es dir ums Handgelenk und ziehst den Ärmel darüber.")],
  [S("", "Auf dem Tisch stehen zwei Teller, und in dem einen ist die Suppe festgefroren. Du räumst nichts weg. Er soll sehen, dass jemand gewartet hat.")],
  [S("", "In der Kammer neben dem Klostertor hängt ein Blatt an der Wand, darauf die ersten Buchstaben, die Lene je geschrieben hat. Das letzte E schaut in die falsche Richtung. Es habe eben hinauswollen, hat sie damals gesagt. Du lässt es hängen.")]
];
function kerzenText(h, tode) {
  var p = HELDEN[h].person;
  var wachs = tode === 0 ? "Das Wachs ist noch kaum angebrannt." :
    (tode < 3 ? "Ein Stück ist sie kürzer geworden, seit du sie zuletzt gesehen hast, und du kannst dir denken, wann das geschehen ist." :
                "Weit ist sie heruntergebrannt, und wenn du näher kommst, duckt sich die Flamme, als wollte sie mit dem Wachs haushalten.");
  return [S("", "In einem kleinen Glas brennt eine Kerze, und auf den Stein darunter hat jemand mit Kreide den Namen " + p + " geschrieben. " + wachs),
          S("", "Du legst die Hände um das Glas, bis dir die Finger warm geworden sind. Dann gehst du weiter.")];
}

// ---- Das Pfarrbuch des Ambros Wendel: zwei Seiten je Ebene, in Zeitfolge ----------------------------------
var FUNDE = [
  [ [S("Pfarrbuch, im ersten Jahr", "„Den ganzen Tag im alten Archiv gekehrt. Die Brüder vor mir haben dreihundert Jahre lang nichts weggeworfen, nicht einmal die zerbrochenen Federn. Heuer vierzehn Kinder getauft und drei Alte begraben. Als ich am Abend heimkam, hatte mir jemand einen Korb Äpfel vor die Tür gestellt. Ich bin sechsundzwanzig Jahre alt und glaube zum ersten Mal, dass ich am rechten Ort bin.“")],
    [S("Pfarrbuch, im siebten Jahr", "„Im untersten Gewölbe, hinter einem geborstenen Fass, einen Vertrag gefunden, das Pergament so trocken, dass es beim Aufrollen seufzt. Der erste Abt hat ihn unterschrieben. Der andere nennt sich darin nur den Pfandherrn, und ihm soll der Zehnte gehören, was immer er darunter zählen mag. Abt Severin sagt, er habe den Brief geerbt wie das undichte Dach, gelesen habe er ihn nie. Ich habe ihn wieder zugedeckt. Verbrennen hätte ich ihn sollen, und ich schreibe das auf, damit ich es nicht vergesse.“")] ],
  [ [S("Pfarrbuch, im neunten Jahr", "„Der zweite Hungerwinter. Unser Brot reicht noch bis Donnerstag. In der dritten Nacht bin ich hinuntergegangen und habe mich vor den Vertrag gesetzt wie ein Kind vor die Tür, hinter der die Eltern streiten. Gesagt habe ich nichts. Am Morgen stand in der Sakristei ein Mann in einem grauen Mantel, der sich nach dem Wetter erkundigte und sehr warme Hände hatte. Am Dienstag kam Korn aus Aldrich, das niemand bestellt hatte. Der Gemeinde habe ich gesagt, es komme von Gott, und auf dem Heimweg habe ich es beinahe selbst geglaubt.“")],
    [S("Pfarrbuch, im sechzehnten Jahr", "„Die Margit Hagen ist tot, man hat sie aus der Hollen gezogen. Ich habe ihr die Grabrede gehalten, es war meine beste, und die Tränen dabei waren echt. Danach ist ihre Mutter zum Abt gegangen, meinetwegen. Nun hat sie den Acker am Fluss, und Severin sagt, was geredet worden sei, bleibe zwischen uns und dem Herrn. Es ist so leicht gegangen, dass ich in der Nacht darauf nicht schlafen konnte. In der letzten Bank saß der Mann im grauen Mantel und hat mir zugenickt.“")] ],
  [ [S("Pfarrbuch, im vierundzwanzigsten Jahr", "„Abt Severin ist gestorben. Der Rat hat mich zum Verwalter der Abtei gewählt, einstimmig, es wollte wohl auch sonst keiner. Früher habe ich am Abend aufgeschrieben, was ich an dem Tag getan habe. Seit einiger Zeit schreibe ich nur noch auf, was ich Gutes getan habe. Die Seiten füllen sich auch so.“")],
    [S("Pfarrbuch, im neunundzwanzigsten Jahr", "„In Aldrich fangen sie zu reden an. Die Schwester vom Schmied hat dort jemanden gefunden, der ihr zuhört. Ich lasse mir seither die Post zuerst bringen, das steht mir als Verwalter zu, und Berta fragt nicht, wozu ich das dünne Messer brauche. Seltsam ist nur: Im Archiv stoße ich mir jetzt den Kopf an Balken, unter denen ich früher aufrecht hindurchgegangen bin.“")] ],
  [ [S("Pfarrbuch, im einunddreißigsten Jahr", "„Den Vertrag zum ersten Mal ganz gelesen, bis dorthin, wo die Schrift klein wird. Der Zehnte gehört dem Herrn des Hauses, und Herr des Hauses bin seit Severins Tod ich. Sollen sie in Aldrich ihren Richter finden. Was mir der Vertrag gibt, das kann mir keiner mehr nehmen, und die Kinder erzählen dann auch niemandem mehr etwas. Am Martinstag lese ich neun Namen. Der Mann im Mantel hat mir dabei die Feder gehalten.“")],
    [S("Pfarrbuch, ohne Jahr", "Die letzte Seite ist mit Buchstaben gefüllt, von denen jeder so groß ist wie deine Hand: „die Feder ist zu klein geworden. Im Spiegel steht keiner mehr, den ich grüßen könnte. Er sagt, es tut nicht weh, es ist nur eng gewesen vorher. Ich habe heute den ganzen Tag über den Korb mit den Äpfeln nachgedacht. Wer hat mir den damals vor die Tür gestellt“")] ]
];

// ---- Das Zauberbuch des Archivwaechters (Ebene 1) ---------------------------------------------------------
var WAECHTER_NAME = "Der Archivwächter";
var ZAUBERBUCH = [
  S("", "Der Wächter sackt in sich zusammen, und aus den Fetzen seiner Kutte rutscht ein Buch, schwarz gebunden und mit einer Haarsträhne verschnürt. Es ist warm wie ein Brot, das eben aus dem Ofen kommt."),
  S("", "Du schlägst es auf, und die Buchstaben laufen auseinander wie Ameisen. Nur ein einziges Wort bleibt mitten auf der Seite stehen: NOVA."),
  S("Mit roter Tinte am Rand", "„Nimm dir, was du brauchst, es kostet nichts.“ Die Schrift ist ordentlich und beinahe zärtlich. Du glaubst ihr kein Wort."),
  S("", "Erklären muss es dir trotzdem niemand. Du sammelst, was in dir brennt, und lässt es los, und es läuft von dir fort nach allen Seiten, so wie die Ringe auf einem Teich."),
  S("", "Neue Fähigkeit: Nova. Sie trifft alles ringsum und kostet Mana. Welche Fähigkeit bereitliegt, wählst du mit dem Mausrad oder den Zifferntasten, am Handy mit dem Knopf mit den zwei Pfeilen, am Controller mit L1 und R1.")
];
