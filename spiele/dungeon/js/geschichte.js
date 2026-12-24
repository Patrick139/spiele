// geschichte.js — Grundlage der Geschichte: Namen der Orte, Vorgeschichte, was unten zu lesen ist, Zauberbuch, Haus und Kerze.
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
function neueSeite(seite) { seite.neu = true; return seite; }       // faengt immer ein eigenes Textfenster an (bildschirme.js seitenBuendeln)
function mitTun(seite, fn) { seite.tun = fn; return seite; }        // fn laeuft einmal, wenn die Seite aufgeschlagen wird (bildschirme.js)

var EBENEN_NAMEN = [
  ["Das Archiv", "Hier hat er angefangen."],
  ["Das Beinhaus", "Hier liegen alle, die man nicht mehr fragen kann."],
  ["Die Sakristei", "Den Schlüssel zu dieser Tür hatte immer nur er."],
  ["Das Pfandgewölbe", "Was hier hängt, hat keiner mehr abgeholt."]
];
var EBENEN_IN = ["ins Archiv", "ins Beinhaus", "in die Sakristei", "ins Pfandgewölbe"];        // wohin?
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

// ---- Was herumliegt: Zettel, Briefe, Listen, Schilder ------------------------------------------------------
// Je Ebene ein Vorrat; bei jedem Abstieg liegen zwei davon da, und was gelesen ist, kommt nicht wieder (spiel.js erzeugeFunde).
// Jeder Fund ist kurz und anders als der vorige: anderer Schreiber, anderes Papier. form = Modell (buch, zettel, schild).
function fundText(id, form, hinweis, titel, text, danach) { return { id: id, form: form, hinweis: hinweis, seiten: [S(titel, text)].concat(danach ? [S("", danach)] : []) }; }
var FUNDE = [
  [ fundText("klopfen", "schild", "Das Schild lesen", "Ein Schild vor dem Weinkeller", "„Wer Wein holen will, klopft dreimal und wartet. Wer nicht wartet, bleibt unten. Der Kellermeister“", "Darunter hat jemand mit Kohle geschrieben: „Ich hab gewartet.“"),
    fundText("aepfel", "buch", "In dem Buch lesen", "Tagebuch des Pfarrers, im ersten Jahr", "„Den ganzen Tag das alte Archiv gekehrt. Am Abend stand ein Korb Äpfel vor meiner Tür, ich weiß nicht, von wem. Ich bin sechsundzwanzig, und zum ersten Mal gehöre ich irgendwohin.“"),
    fundText("faesser", "zettel", "Den Lieferschein lesen", "Ein Lieferschein", "„Für die Abtei: zwölf Fässer, leer. Mit Deckeln, die nur von außen aufgehen. Bezahlt vom Herrn Pfarrer, im Voraus.“", "„Nur von außen“ ist zweimal unterstrichen."),
    fundText("abschreiber", "zettel", "Das angefangene Blatt lesen", "Ein Blatt vom Schreibpult", "„Vierzig Jahre schreibe ich hier ab, was man mir hinlegt. Gestern war es eine Liste mit den Toten vom nächsten Monat. Ich bin der dritte von oben.“"),
    fundText("vertrag", "zettel", "Den alten Vertrag lesen", "Ein Vertrag, dreihundert Jahre alt", "„Die Abtei bekommt Brot, solang sie steht. Dafür gehört der Zehnte dem Pfandherrn. Was der Zehnte ist, bestimmt der Herr des Hauses.“", "Zwei haben unterschrieben, der erste Abt und noch einer. Bei dem zweiten ist die Tinte noch nass.") ],
  [ fundText("graeberliste", "schild", "Die Tafel des Totengräbers lesen", "Die Tafel des Totengräbers", "„Montag eins. Mittwoch eins. Freitag keins bestellt, trotzdem eins gegraben. Man weiß ja nie.“"),
    fundText("schaedelnamen", "schild", "Die Namen auf den Schädeln lesen", "", "Auf jedem Schädel steht mit Tinte ein Name, und woran er gestorben ist. Johann, am Fieber. Peter, am Fieber. Ursula, am Reden."),
    fundText("hungerwinter", "buch", "In dem Buch lesen", "Tagebuch des Pfarrers, im neunten Jahr", "„Unser Brot reicht noch bis Donnerstag. Heute früh stand in der Sakristei ein Mann im grauen Mantel. Er redete vom Wetter und gab mir die Hand. Sie war sehr warm. Am Dienstag kam Korn aus Aldrich, das niemand bestellt hatte. Den Leuten habe ich gesagt, es kommt von Gott.“"),
    fundText("grabrede", "zettel", "Den Zettel lesen", "Ein Zettel in der Schrift des Pfarrers", "„Grabrede für die Margit Hagen. Langsam anfangen. Nach ‚so jung‘ eine Pause. Dabei die Mutter anschauen. Nicht zu lang.“", "Am Rand steht: „War gut. Alle haben geweint.“"),
    fundText("abtbrief", "zettel", "Den Brief lesen", "Ein Brief von Abt Severin", "„Lieber Ambros, die Sache mit der Hagen ist erledigt. Die Mutter nimmt den Acker. Ich möchte davon nichts mehr hören, auch nicht in der Beichte.“") ],
  [ fundText("waesche", "zettel", "Den Zettel am Gewand lesen", "Ein Zettel für die Wäsche", "„Bitte bis Sonntag. Die Flecken an den Ärmeln gehen nicht mehr heraus, sagt Berta. Dann eben ein neues. Und größer als das letzte.“"),
    fundText("ratssitzung", "zettel", "Das Protokoll lesen", "Protokoll der Ratssitzung", "„Der Herr Pfarrer wird Verwalter der Abtei. Dafür: alle. Dagegen: keiner.“", "Ganz unten steht in einer anderen Schrift: „Das Protokoll war schon fertig, als wir gekommen sind.“"),
    fundText("laeuten", "schild", "Die Tafel des Glöckners lesen", "Die Tafel des Glöckners", "„Läuten: am Sonntag, am Feiertag, und wenn man unten etwas hört. Diese Woche: siebenmal.“"),
    fundText("tuerstock", "schild", "Die Striche am Balken ansehen", "", "An dem Balken sind Striche, wie man sie macht, um zu sehen, wie viel einer gewachsen ist. Neben jedem steht ein Jahr. Der erste ist auf der Höhe von deinem Kopf. Zum letzten kommst du nicht mehr hinauf."),
    fundText("bischof", "zettel", "Die Briefe lesen", "Brief des Bischofs", "„Wir haben Euren Brief erhalten und beten für Hollenfurt. Von weiteren Briefen bitten wir abzusehen.“", "Es sind fünf Briefe. Alle fünf sind gleich, nur das Datum ist anders.") ],
  [ fundText("pfaender", "schild", "Die Schilder an den Ketten lesen", "", "An jeder Kette hängt ein kleines Schild. „Vom Müller: was er gesehen hat.“ „Von der Wirtin: was sie gehört hat.“ „Vom Schmied: eine Schwester.“"),
    fundText("herrdeshauses", "zettel", "Das Kleingeschriebene lesen", "Der Vertrag, ganz unten, wo die Schrift klein wird", "„Stirbt der Herr des Hauses, kommt ein neuer. Es muss ein guter Mensch sein, einer, den die Leute mögen.“", "Daneben steht in der Schrift des Pfarrers: „Seit Severin tot ist, bin das ich. Also bestimme ich, was der Zehnte ist. Und wer dann nichts mehr erzählen kann.“"),
    fundText("rechnung", "zettel", "Die Rechnung lesen", "Eine Rechnung an das Dorf", "„Einunddreißig Jahre nichts gesagt. Dazu die Zinsen. Macht neun. Zahlbar am Martinstag.“"),
    fundText("deinschild", "schild", "Das letzte Schild lesen", "", "An der letzten Kette hängt noch nichts. Das Schild ist schon fertig. Dein Name steht darauf, und er ist richtig geschrieben."),
    fundText("letzteseite", "buch", "In dem Buch lesen", "Tagebuch des Pfarrers, ohne Jahr", "Jeder Buchstabe ist so groß wie deine Hand: „die Feder ist zu klein. im Spiegel steht einer den ich nicht kenne. er sagt es tut nicht weh. wer hat mir damals die Äpfel vor die Tür gestellt“") ]
];

// ---- Das Zauberbuch des Archivwaechters (Ebene 1) ---------------------------------------------------------
var WAECHTER_NAME = "Der Archivwächter";
var ZAUBERBUCH = [
  S("", "Der Wächter fällt in sich zusammen. Aus seiner Kutte rutscht ein schwarzes Buch. Jemand hat es mit einer Haarsträhne zugebunden, und es ist warm."),
  S("", "Du schlägst es auf. Die Buchstaben laufen auseinander wie Ameisen. Ein einziges Wort bleibt stehen: NOVA."),
  S("Mit roter Tinte am Rand", "„Nimm dir, was du brauchst. Es kostet nichts.“"),
  S("", "Neue Fähigkeit: Nova. Sie stößt alles weg, was um dich herum steht. Viel Schaden macht sie nicht, aber du bekommst wieder Luft. Sie braucht viel Mana und lange, bis sie wieder bereit ist. Und man hört sie weit."),
  S("", "Am Handy bekommt sie einen eigenen Knopf. Sonst wechselst du mit dem Mausrad oder den Tasten 1 bis 9, am Controller mit L1 und R1.")
];
