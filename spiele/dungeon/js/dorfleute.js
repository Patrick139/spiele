// dorfleute.js — was die Leute von Hollenfurt reden. Jeder hat seine eigene Art (siehe Kopf von geschichte.js):
//   Agnes     alt, fromm, kommt vom Hundertsten ins Tausendste, redet von ihrem schlechten Gewissen
//   Brandt    der Schmied, bruemmig, geradeheraus, flucht ein wenig
//   Ilse      Nonne in der Kueche, klar und leise spoettisch, spricht als Einzige Hochdeutsch
//   Tilda     ein Kind, "und dann ... und dann"
//   Berta     Haushaelterin, haelt eisern zu Hochwuerden, zaehlt Schluessel
//   Walburga  Kraxentragerin (Hausiererin mit Rueckentrage), wortgewandt, verkauft und schreibt an (haendler.js)
//   Marthe    die Mutter der Margit, muede, spricht wenig
//   Utz       Nachtwaechter, war Soldat, sieht alles, gibt Ratschlaege
//
// Jede Funktion liefert die Seiten zum Stand der Dinge. Aufgaben, Zeugen und "kennt" stehen in aufgaben.js.
// Auswahl: { text, antwort: [Seiten] oder Funktion, tun: Funktion (sofort), fertig: Funktion (nach dem Gespraech) }.

var AGNES = "Mutter Agnes", BRANDT = "Brandt, der Schmied", ILSE = "Schwester Ilse", TILDA = "Tilda", BERTA = "Berta, die Haushälterin",
    WALBURGA = "Walburga, Kraxentragerin", MARTHE = "Marthe Hagen", UTZ = "Utz, der Nachtwächter";

function mitWahl(seite, wahl) { seite.wahl = wahl; return seite; }
function annehmen(id) { return function () { aufgabeSetzen(id, "offen"); }; }

// ---- Mutter Agnes: die Tafel vom Grab ---------------------------------------------------------------------
function agnesSeiten(h) {
  var st = aufgabe("tafel"), s = [];
  if (st === "fertig") return [zustand.verfolgung ?
    S(AGNES, "Gelaufen ist er, sagen sie, quer über den Platz. Gesehen hab ich es nicht, dafür hab ich es gehört. Im ganzen Dorf ist auf einmal ein Fenster nach dem anderen aufgegangen.") :
    S(AGNES, "Ich war heut früh schon bei ihr drüben. Schnee ist auf der Tafel gelegen, den hab ich weggewischt, und darunter war der Vogel. Weißt du was? Es ist ein Rotkehlchen. Das hab ich früher nie gesehen.")];
  if (st === "fund") return [
    S("", "Du legst ihr die Tafel in den Schoß. Sie fährt mit dem Daumen über das Holz, über den Vogel im Eck und dann über die Buchstaben, langsam, als müsste sie das Lesen erst wieder lernen."),
    S(AGNES, "Margit Hagen. Da steht es ja. Weißt du, dass ich den Namen seit fünfzehn Jahren nicht mehr ausgesprochen hab? Nicht einmal beim Beten. Da hab ich immer nur gesagt, das arme Kind, und der Herrgott wird schon gewusst haben, welches ich mein."),
    S(AGNES, "Die kommt jetzt auf ihr Grab, und wenn der Prior wissen will, wer das erlaubt hat, dann soll er zu mir kommen. Und sobald du mit dem da unten fertig bist, stell ich mich an den Brunnen und erzähl den Leuten, was sie mir damals hat sagen wollen. Alles erzähl ich, auch das mit meiner Hand."),
    mitTun(S(AGNES, "Da, nimm meinen Rosenkranz mit. Er hat schon meiner Mutter gehört und ist durch zwei Hungerwinter gekommen. Vielleicht bringt er dich auch wieder herauf."), function () { aufgabeFertig("tafel"); })];
  var ja = { text: "„Wenn ich sie finde, bring ich sie dir herauf.“", tun: annehmen("tafel"), antwort: [
        S(AGNES, "Vergelt’s Gott. Es ist eine schmale Tafel aus Birnbaum, mit einem Vogel im Eck. Ich möcht den Namen noch einmal lesen können, solang ich überhaupt noch was seh.")] },
      nein = { text: "„Ich muss mich jetzt um die Lebenden kümmern.“", antwort: [
        S(AGNES, "Ja, freilich. Geh nur, geh. Die Margit hat fünfzehn Jahre gewartet, die wird auch noch ein paar Tage warten.")] };
  if (st === "offen") return [S(AGNES, "Hast du sie gefunden? Nein, ich seh’s dir schon an, lass nur. Im Beinhaus muss sie sein, gleich unter dem Archiv, eine schmale Tafel mit einem Vogel im Eck. Ich lauf dir nicht davon, mit diesen Füßen schon gar nicht.")];
  if (kennt("agnes")) return [mitWahl(S(AGNES, "Da bist du wieder. Und ich sitz noch immer hier und denk an die Tafel von der Margit. Im Beinhaus liegt sie, hat der Totengräber gesagt. Wenn du ohnehin hinuntergehst …"), [ja, nein])];
  s.push(S(AGNES, "Ach, du bist es. Komm her ans Licht, meine Augen taugen nicht mehr viel. Ich bin in der dritten Bank gesessen, wie er die Namen gelesen hat, und weißt du, was mir seither nicht aus dem Kopf geht? Wie freundlich er dabei gesprochen hat. Genauso hat er am Bett gesprochen, als mein Mann im Sterben lag, und damals hab ich ihm die Hände dafür geküsst."),
    je(h, S(AGNES, "Deine Elsa hat sich am Tor noch einmal umgedreht, Garrick, und ich hab ihr zugenickt, damit sie sich nicht fürchtet. Zugenickt hab ich ihr. Gott verzeih mir’s, ich hab mir nicht anders zu helfen gewusst."),
          S(AGNES, "Der Jonas hat mich noch gefragt, ob du schon zurück bist vom Jagen, Mara. Er hat dir sagen wollen, wo heuer die Steinpilze gestanden sind, und dass du dich beeilen sollst, weil es bald friert."),
          S(AGNES, "Die Lene hat gesungen, Bruder, den ganzen Weg hinauf bis zum Tor. Schön war es nicht, das weißt du selber, aber gehört hat man sie noch, da war der Riegel schon zu.")),
    S(AGNES, "Und jetzt muss ich dir etwas sagen, das hab ich fünfzehn Jahre lang keinem gesagt. Die kleine Hagen, die Margit, die ist damals zu mir gekommen, ein paar Wochen bevor sie ertrunken ist. Sie hat mir etwas über den Pfarrer erzählen wollen. Und ich hab ihr den Mund zugehalten, mit dieser Hand da, und hab gesagt, sie soll sich nicht versündigen."),
    mitWahl(S(AGNES, "Auf dem Friedhof hat sie ein Kreuz, aber ohne Namen. Eine Tafel hat es schon gegeben, die hat ihr Vater noch geschnitzt, nur hat der Pfarrer sie nach einem Jahr wieder wegnehmen lassen. Der Totengräber hat mir einmal verraten, dass sie unten im Beinhaus liegt, bei den Knochen, um die sich keiner mehr kümmert."), [ja,
      { text: "„Warum erzählst du mir das erst jetzt?“", tun: annehmen("tafel"), antwort: [
        S(AGNES, "Weil ich feig gewesen bin, Kind, und weil sich immer ein Grund gefunden hat, warum es ohnehin nichts mehr nützt. Zuerst war es zu früh, und dann war es zu spät. Bring mir die Tafel herauf, wenn du sie siehst. Dann sag ich es noch einmal, und nicht nur dir.")] }, nein]));
  return s;
}

// ---- Brandt: die Briefe seiner Schwester -----------------------------------------------------------------------
function brandtSeiten(h) {
  var st = aufgabe("briefe");
  if (st === "fertig") return [zustand.verfolgung ?
    S(BRANDT, "Gerannt ist er wie ein Hendldieb! Mir ist vor lauter Schauen der Hammer aus der Hand gefallen. Jetzt geh ihm nach, bevor er sich dort unten wieder in die Höhe redet.") :
    S(BRANDT, "Die Winde läuft, ich hab sie frisch geschmiert. Sag am Tor, wie tief du hinunterwillst, und halt dich mit beiden Händen fest. Mein Vater hat das Seil gedreht, das hält noch, wenn wir alle zwei schon im Beinhaus liegen.")];
  if (st === "fund") return [
    S("", "Elf Briefe sind es, mit einem Strick zusammengebunden, und bei jedem ist das Siegel erbrochen. Brandt wischt sich die Hände an der Schürze ab, schaut sie an, wischt sie noch einmal ab, und dann erst nimmt er das Bündel."),
    S(BRANDT, "„Lieber Bruder“, steht da. In jedem steht das, auch im letzten. Im dritten fragt sie, ob ich ihr nicht wenigstens schreiben kann, dass ich noch leb. Und ich bin da am Feuer gesessen und hab geglaubt, sie ist bös auf mich."),
    S(BRANDT, "Am liebsten tät ich auf der Stelle nach Aldrich reiten. Aber zuerst bringst du das da unten zu Ende, und dann stell ich mich vor die Leute hin und sag, was sie mir damals hat erzählen wollen und wie ich mit ihr umgesprungen bin. Das bin ich ihr schuldig. Und dem Mädel auch."),
    mitTun(S(BRANDT, je(h, "Gib das Schwert her, ich zieh dir eine Schneide drauf, mit der könntest du dich rasieren.", "Gib das Beil her, ich zieh dir eine Schneide drauf, mit der könntest du Haare spalten.", "Gib den Stecken her, Bruder, ich schlag dir an beide Enden ein Eisen.") +
      " Und noch was: Im Torbau steht die alte Winde, mit der die Mönche den Wein hinabgelassen haben. Die bring ich dir in Gang. Dann musst du nicht jedes Mal oben anfangen, ich lass dich am Seil hinunter, so tief, wie du schon gewesen bist."), function () { aufgabeFertig("briefe"); })];
  if (st === "offen") return [S(BRANDT, "Nichts gefunden? Im Archiv müssen sie sein, hat der Bote gesagt, irgendwo zwischen dem alten Papier. Die Gerlind schreibt groß und schief, das erkennst du gleich.")];
  var ja = { text: "„Ich schau nach, ob etwas für dich dabei ist.“", tun: annehmen("briefe"), antwort: [
        S(BRANDT, "Mach das. Und wenn nichts da ist, dann sag mir das auch. Ich hab mir lang genug selber was zusammengereimt.")] },
      nein = { text: "„Das musst du selber wieder in Ordnung bringen.“", antwort: [
        S(BRANDT, "Hast ja recht. Nur komm ich mit dem Knie die Stufen nicht hinunter. Überleg’s dir halt noch.")] };
  if (kennt("brandt")) return [mitWahl(S(BRANDT, "Das Knie ist nicht besser geworden und das Gewissen auch nicht. Wenn du im Archiv an alten Briefen vorbeikommst, die Gerlind schreibt groß und schief …"), [ja, nein])];
  return [
    S(BRANDT, "Du willst da hinunter, ich seh’s dir an, und ausreden lässt du dir’s ja doch nicht. Dann pass wenigstens auf. Die Toten dort unten sind langsam, aber zäh wie altes Leder. Wenn so einer ausholt, glüht vor ihm der Boden rot, und wo es rot ist, da hast du nichts verloren."),
    S(BRANDT, "Vor den Gerippen mit den Bogen nimm dich in Acht. Die halten sich fern und schießen, und wer gradewegs auf sie losrennt, den haben sie schon. Schlag Haken wie ein Hase. Nur teil dir den Atem ein, sonst stehst du keuchend da, wenn es drauf ankommt."),
    je(h, S(BRANDT, "Dein Schwert hab ich noch gekannt, da war es neu. Es liegt dir gut in der Hand, Garrick, aber eingerostet seid ihr alle zwei. Drei Hiebe hintereinander, und in den dritten legst du dich mit dem ganzen Gewicht hinein, dann fliegt der Kerl."),
          S(BRANDT, "Das Reh hab ich zerlegt, Mara, das Fleisch hängt in der Kammer, das holst du dir, wenn ihr wieder zu zweit seid. Und wenn du dein Beil wirfst, dann denk dran, dass es auch auf dem Heimweg noch schneidet. Stell dich so, dass wer dazwischen steht."),
          S(BRANDT, "Ein Mesner mit einem Stecken, Herrgott noch einmal. Aber dreißig Jahre am Glockenseil, das gibt Arme. Nimm ihn in beide Hände, Bruder, und hau zu, als wär’s ein Zaunpfahl.")),
    S(BRANDT, "Noch was, bevor du gehst. Ich hab eine Schwester, die Gerlind. Vor zwölf Jahren ist sie da in der Werkstatt gestanden, ihr Mädel an der Hand, und hat mir was über den Pfarrer sagen wollen. Ich hab sie nicht ausreden lassen. Schämen soll sie sich, hab ich gesagt. Die Woche drauf ist sie fort nach Aldrich, und im Dorf hab ich herumerzählt, sie sei nicht ganz richtig im Kopf."),
    mitWahl(S(BRANDT, "Geschrieben hat sie nie. Kein einziges Wort in zwölf Jahren, und ich hab mir gedacht, na gut, dann eben nicht. Aber neulich hat der Bote beim Wein geredet. Die Post für Hollenfurt, sagt er, die geht zuerst hinauf zum Pfarrer, und was dem nicht gefällt, das liegt unten im Archiv."), [ja,
      { text: "„Warum hast du ihr nicht geglaubt?“", tun: annehmen("briefe"), antwort: [
        S(BRANDT, "Weil er mir die Kinder getauft und die Frau eingegraben hat. Weil ich mein Eisen an die Abtei verkauf. Such dir was aus, wahr ist es alles, und besser wird es durch keins davon. Schau nach den Briefen, sei so gut.")] }, nein])];
}

// ---- Schwester Ilse: das Licht auf den Altaeren ------------------------------------------------------------------
function ilseSeiten(h) {
  var st = aufgabe("licht"), n = (zustand.lichter || []).length;
  if (st === "fertig") return [zustand.verfolgung ?
    S(ILSE, "Er ist mitten durch die Kirche gelaufen und hat dabei zwei Leuchter umgestoßen. In dreißig Jahren war es das erste Mal, dass er vor dem Altar das Knie nicht gebeugt hat.") :
    S(ILSE, "Geh mit Gott, und geh vor allem vorsichtig. Wenn du etwas Warmes brauchst, ich bin in der Küche. Dort bin ich ja immer.")];
  if (st === "offen" && n >= 3) return [
    S(ILSE, "Du brauchst mir nichts zu sagen. Seit heute Nacht stehen die neun Flammen da drinnen ganz ruhig, obwohl es in dieser Kapelle zieht, seit ich denken kann."),
    S(ILSE, "Zwanzig Jahre bin ich gehorsam gewesen und habe mich dabei noch für tapfer gehalten, weil ich nachts schlecht schlief. Jetzt ist es genug. Ich habe alles aufgeschrieben, jeden Namen und jeden Tag, den ich weiß, und wenn du ihn gestellt hast, lese ich es am Brunnen vor. Fragt mich die Oberin, wer mir das erlaubt hat, dann werde ich sagen, ich hätte lange darüber gebetet. Es stimmt sogar."),
    mitTun(S(ILSE, "Das Licht behältst du. Es hat dort unten manchen Windstoß überstanden, da wird es wohl auch dich einmal auffangen, wenn du fällst."), function () { aufgabeFertig("licht"); }),
    S("", "Ilses Licht: Einmal in jedem Abstieg hält es dich am Leben, wenn du sonst gestorben wärst.")];
  if (st === "offen") return [S(ILSE, ["Hast du schon einen der alten Altäre gefunden? In jedem Gewölbe steht einer, meistens dort, wo es ruhig ist.",
    "Eines brennt wieder. Ich habe es vorhin gespürt, beim Abwaschen, frag mich nicht, wie. Zwei fehlen noch.",
    "Zwei sind es schon. Die Oberin hat mich gefragt, weshalb ich beim Rübenschälen summe. Noch eines."][n])];
  var ja = { text: "„Gib her, ich trage es hinunter.“", tun: annehmen("licht"), antwort: [
        S(ILSE, "Halte die Hand davor, wenn es zieht. Und wenn er dir dort unten etwas anbietet, dann lass dir Zeit mit der Antwort und überlege, was er davon hat.")] },
      nein = { text: "„Dafür habe ich keine Hand frei.“", antwort: [S(ILSE, "Dann halte ich es warm, bis du eine hast.")] };
  if (kennt("ilse")) return [mitWahl(S(ILSE, "Das Licht brennt noch, ich habe eben frisches Öl nachgegossen. Hast du jetzt eine Hand frei dafür?"), [ja, nein])];
  return [
    S(ILSE, "Da drinnen stehen neun Kerzen, für jedes Kind eine. Ich habe sie selbst gezogen. Die Mutter Oberin meint, es sei schade um das viele Wachs, und ich habe ihr versprochen, darüber nachzudenken, sobald sie heruntergebrannt sind."),
    je(h, S(ILSE, "Elsas Kerze steht ganz vorn, Garrick. Die Kleinen stelle ich immer nach vorn, sonst verschwinden sie hinter den anderen."),
          S(ILSE, "Die von Jonas steht ein wenig schief, Mara. Dreimal habe ich sie geradegerückt, und jetzt lasse ich sie, es passt ja zu ihm."),
          S(ILSE, "Den Docht für Lenes Kerze hast du mir im Sommer noch selbst gedreht, Bruder. Damals hat keiner von uns gewusst, wofür.")),
    S(ILSE, "Ich will dir nichts vormachen. Ich habe mehr gesehen, als mir lieb war, und bin damit zur Oberin gegangen, so wie es die Regel verlangt. Sie hat mir gedankt und für ihn gebetet. In der Woche darauf stand er am Altar wie immer, und ich stand in der Küche. Man hat beim Rübenschälen viel Zeit, sich Namen zu merken."),
    mitWahl(S(ILSE, "In jedem der alten Gewölbe dort unten gibt es einen Altar, und an keinem brennt mehr ein Licht. Er hat sie alle ausgeblasen, eines nach dem anderen. Nimm diese Flamme mit und zünde drei davon wieder an. Es ist ein ganz gewöhnliches Licht, ein Wunder kann ich dir nicht versprechen. Aber ich möchte, dass er es sieht."), [ja,
      { text: "„Hilft mir das gegen ihn?“", tun: annehmen("licht"), antwort: [
        S(ILSE, "Du wirst damit sehen, wohin du trittst. Mehr hat mir in meinem Leben auch noch keiner versprochen. Nimm es, bitte.")] }, nein])];
}

// ---- Tilda: der Kater Muckerl --------------------------------------------------------------------------------------
function tildaSeiten(h) {
  var st = aufgabe("kater");
  if (st === "fertig") return [S(TILDA, "Pst, der Muckerl schläft. Zuerst hat er geschnurrt, und dann hat er gefaucht, und dann wieder geschnurrt, alles im Schlaf. Ich glaub, er träumt von dort unten. Ich wüsst ja gern, was er alles gesehen hat.")];
  if (st === "fund") return [
    S(TILDA, "Er ist wieder da! Auf einmal ist er hereinspaziert und hat sich vor seine Schüssel gesetzt, als wär nichts gewesen, und stinken tut er, ganz furchtbar. Die Mutter sagt, er muss in den Zuber. Er sagt nein."),
    mitTun(S(TILDA, "Da, das ist für dich. Das ist mein Lochstein, den hab ich am Fluss gefunden. Der Utz sagt, wenn man durchschaut, dann sieht man die Leute, wie sie wirklich sind. Ich hab einmal den Herrn Pfarrer damit angeschaut, und dann hab ich nicht mehr hinschauen mögen. Du kannst ihn jetzt besser brauchen."), function () { aufgabeFertig("kater"); })];
  if (st === "offen") return [S(TILDA, "War er dort? Bestimmt ist er dort, wo die meisten Mäuse sind. Oder wo die meisten Knochen sind, die mag er auch.")];
  var ja = { text: "„Muckerl, Milch. Das merk ich mir.“", tun: annehmen("kater"), antwort: [
        S(TILDA, "Und nicht am Bauch anfassen! Das mag er nicht, da beißt er.")] },
      nein = { text: "„Katzen finden allein nach Hause.“", antwort: [
        S(TILDA, "Der nicht. Der hat schon einmal unser eigenes Haus nicht gefunden.")] };
  if (kennt("tilda")) return [mitWahl(S(TILDA, "Der Muckerl ist immer noch nicht da. Ich hab ihm Milch hingestellt, aber die ist jetzt gefroren. Du musst nur sagen: Muckerl, Milch."), [ja, nein])];
  return [
    S(TILDA, "Du gehst da hinunter, gell? Ich hab’s gleich gewusst. Ich hab zur Mutter gesagt, wetten, da geht noch wer hinunter, und sie hat gesagt, ich soll nicht wetten."),
    S(TILDA, "Wie der Herr Pfarrer die Namen gelesen hat, da war’s so still, dass man den Schnee gehört hat. Und bei jedem Namen sind welche aufgestanden und haben sich gleich wieder hingesetzt, als wär ihnen eingefallen, dass daheim was anbrennt."),
    je(h, S(TILDA, "Die Elsa hat mir ihr Pferd dalassen wollen, damit ihm nichts passiert. Aber ich hab gesagt, das musst du mitnehmen, sonst hat’s ja Heimweh. Bringst du sie wieder, alle zwei?"),
          S(TILDA, "Der Jonas hat gewunken, als ging’s auf den Kirtag. Aber sein Messer hat er ganz fest gehalten dabei, das hab ich gesehen. Bringst du ihn wieder?"),
          S(TILDA, "Die Lene hat gesagt, sie singt so lang, bis wer mitsingt. Ich hab mitgesungen, aber nur leise, weil die Mutter geschaut hat. Bringst du sie wieder?")),
    S("", "Du nickst, und Tilda nickt auch, sehr ernst, so wie es die Großen tun, wenn sie sich etwas in die Hand versprechen."),
    mitWahl(S(TILDA, "Und der Muckerl ist auch weg. Das ist unser Kater, der ist grau und hat ein halbes Ohr, und wie am Martinstag das Tor offen war, da ist er hinein, weil’s dort Mäuse gibt und weil er ein bisserl dumm ist. Wenn du ihn siehst, musst du sagen: Muckerl, Milch. Auf was anderes hört er nicht."), [ja,
      { text: "„Wie groß ist er denn?“", tun: annehmen("kater"), antwort: [S(TILDA, "So groß. Nein, warte, so. Eigentlich ist er mehr breit.")] }, nein])];
}

// ---- Berta: der Ersatzschluessel (drei richtige Antworten hintereinander), spaeter ihr eigener Name ----------------------
function bertaFehler(text) { return { antwort: [S(BERTA, text)], fertig: function () { zustand.bertaVersuche = (zustand.bertaVersuche || 0) + 1; } }; }
function bertaWahl(text, w) { w.text = text; return w; }
function bertaSeiten(h) {
  var st = aufgabe("berta");
  if (st === "fertig") return [
    S("", "Berta sitzt auf der Bank vor dem Haus und hat die Hände im Schoß liegen. Der Gürtel ist leer, und sie sitzt dadurch ein wenig schief, wie jemand, der lange schwer getragen hat."),
    S(BERTA, "Ich hab heute nicht gekehrt. Es ist trotzdem Abend geworden. Geh nur, mein Kind. Ich weiß noch, was ich gesagt hab, ich komm zum Brunnen.")];
  if (st === "fund") return bertaZettel(h);
  if (zustand.schluessel) return [S(BERTA, "Du hast ihn ja noch, den Schlüssel, ich hör es am Klang, dass er mir fehlt. Bring ihn mir zurück, wenn du fertig bist. Und zu Hochwürden kein Wort davon, er soll sich nicht kränken.")];
  var kopf = zustand.bertaVersuche > 0 ?
    [S(BERTA, "Du schon wieder. Wer mir mit Vorwürfen ins Haus fällt oder mit Forderungen, der bekommt keinen Tee. Aber es ist kalt draußen, also komm in Gottes Namen herein.")] :
    [S("", "Berta Amsel führt dem Pfarrer seit achtundzwanzig Jahren das Haus. Am Gürtel trägt sie einen Schlüsselbund, so schwer, dass ihr das Kleid auf der einen Seite tiefer hängt, und sie lächelt dir entgegen, als hätte sie dich schon gestern erwartet."),
     S(BERTA, "Da bist du ja. Hochwürden hat gesagt, dass du kommst, und dass ich recht freundlich zu dir sein soll. Setz dich her, der Lindenblütentee ist noch heiß.")];
  var person = je(h, "Meine Tochter suchen.", "Meinen Bruder suchen.", "Lene suchen, und sonst nichts.");
  var frage1 = S(BERTA, "Also, mein Kind, wo drückt der Schuh?");
  var frage2 = S(BERTA, "Aber du bist nicht gekommen, um mich reden zu hören. Was willst du denn wissen?");
  var frage3 = S(BERTA, "Und warum fragst du gerade danach? Was willst du dort unten?");
  frage1.wahl = [
    bertaWahl("„Ihr wisst doch, was in diesem Haus geschieht.“", bertaFehler("In diesem Haus wird gekehrt und gekocht und am Abend gebetet, das geschieht. Und für Leute, die etwas anderes herumerzählen, bete ich mit, auch wenn es mir schwerfällt. Jetzt trink aus und geh.")),
    bertaWahl("„Ihr haltet große Stücke auf ihn.“", { antwort: [
      S(BERTA, "Das will ich meinen! Mit vierzehn bin ich hergekommen, die Mutter tot und der Vater im Wirtshaus, und keiner hat mich haben wollen. Hochwürden hat mich bei der Hand genommen und gesagt, Berta, hier wirst du gebraucht. So etwas vergisst man nicht."),
      S(BERTA, "Alles, was ich kann, hab ich von ihm. Wie man ein Haus führt, dass jeder gern hereinkommt. Und wie man still ist, wenn die Herrschaft ihre Ruhe braucht, das können ja die wenigsten."),
      frage2 ] }),
    bertaWahl("„Gebt mir den Schlüssel zu seinem Keller.“", bertaFehler("So fällt man mir nicht mit der Tür ins Haus! Meine Schlüssel geb ich nur Leuten, die ich kenne, und dich kenn ich bloß vom Sehen. Den Tee kannst du stehen lassen."))
  ];
  frage2.wahl = [
    bertaWahl("„Womit habt Ihr ihm all die Jahre geholfen?“", { antwort: [
      S(BERTA, "Ach, mit dem, was so anfällt. Ein Mann wie er soll sich nicht um jede Kleinigkeit kümmern müssen. War etwas nicht in Ordnung, dann hat er nur geschaut, und ich hab es weggeräumt. Gefragt hab ich nie."),
      S(BERTA, "Und die Schlüssel, die sind mein ganzer Stolz. Keller, Speicher, Sakristei, ich hör am Klang, wenn einer fehlt. Nur von seinem Zimmer unten im Archiv, da hat er den Schlüssel selber. Nun ja. Und ich hab den zweiten, falls der seine einmal verloren geht. In achtundzwanzig Jahren hat ihn keiner gebraucht."),
      frage3 ] }),
    bertaWahl("„Er hat Euch ausgenützt, Berta.“", bertaFehler("Ausgenützt! Mich! Gebraucht hat er mich, und wer den Unterschied nicht kennt, der ist in seinem Leben noch nie gebraucht worden. Hinaus mit dir.")),
    bertaWahl("„Er ist ein Heiliger, nicht wahr?“", bertaFehler("Jetzt redest du mir nach dem Mund, das merke ich wohl. Wer ihn kennt, der sagt Hochwürden und wird nicht rot dabei. Komm wieder, wenn du ehrlich mit mir sein magst."))
  ];
  frage3.wahl = [
    bertaWahl("„" + person + "“", bertaFehler("Das sagen sie alle, und Hochwürden hat für jeden ein gutes Wort gehabt und eine Erklärung dazu. Mach dir keine Sorgen, dort ist man gut aufgehoben. Geh heim und schlaf dich aus.")),
    bertaWahl("„Was soll er kosten, der Schlüssel?“", bertaFehler("Geld! Da schenk ich einem vom guten Tee ein, und er legt mir Geld auf den Tisch. Steck es wieder ein und schäm dich.")),
    bertaWahl("„Ich möchte sehen, was Ihr dort für ihn in Ordnung haltet.“", { antwort: [
      S(BERTA, "Das hat noch nie jemand sehen wollen."),
      S("", "Sie streicht ihre Schürze glatt und dann noch einmal, obwohl es daran nichts mehr glatt zu streichen gibt. Schließlich nimmt sie einen kleinen dunklen Schlüssel vom Bund, so blank gegriffen, dass sich das Feuer darin spiegelt."),
      S(BERTA, "Schau es dir an, und dann sag mir, ob es ordentlich ist. Aber lass ihn nichts merken. Er hat es nicht gern, wenn man hinter ihm herräumt."),
      S("", "Du hast den Ersatzschlüssel. In seinem Zimmer unten im Archiv gibt es eine Tür, die noch verschlossen ist.")
    ], fertig: function () { zustand.schluessel = true; if (!aufgabe("berta")) zustand.aufgaben.berta = "offen"; spielSpeichern(); } })
  ];
  return kopf.concat([frage1]);
}
// Der aelteste Zettel im Schrank hinter der Tuer traegt ihren eigenen Namen (kammer.js, g_schrank).
function bertaZettel(h) {
  return [mitWahl(S(BERTA, "Da bist du wieder. Und? War es ordentlich bei ihm?"), [
    { text: "(Du gibst ihr den Zettel mit ihrem Namen.)", antwort: [
      S("", "Sie hält ihn erst weit von sich weg, wie es Leute tun, die schlecht sehen, und dann ganz nah vor die Augen. Viel steht nicht darauf, nur ihr Name und das Jahr, in dem sie vierzehn war."),
      S(BERTA, "Das ist seine Schrift. Der ist dort gehangen? Bei denen von den Kindern? … Aber ich war doch zum Helfen da. Das hat er immer gesagt. Berta, hat er gesagt, du bist mir eine große Hilfe."),
      S("", "Danach sagt sie lange nichts mehr, und der Tee wird kalt. Du siehst sie zum ersten Mal ohne ihr Lächeln. Sie hat ein ganz anderes Gesicht, als du gedacht hättest, und es ist viel jünger."),
      mitTun(S(BERTA, "Zugesperrt hab ich immer hinter ihm. Achtundzwanzig Jahre lang. Da, nimm sie mit, den ganzen Bund, damit geht dir jedes Gitter in diesem Haus auf. Und wenn du fertig bist, dann komm ich hinunter zum Brunnen. Ich weiß nicht, ob ich ein Wort herausbring. Aber ich komm."), function () { aufgabeFertig("berta"); })] },
    { text: "„Ja, Berta. Es war alles sehr ordentlich.“", antwort: [
      S(BERTA, "Siehst du. Das hört man doch gern."),
      S("", "Sie schenkt dir nach. Der Zettel in deiner Tasche wiegt so gut wie nichts, und du spürst ihn trotzdem bei jedem Schritt.")] }
  ])];
}

// ---- Walburga: Waren, Kerbholz und die gestohlene Kraxe ---------------------------------------------------------------
function walburgaSeiten(h) {
  var st = aufgabe("kraxe"), waren = { text: "„Zeig mir, was du hast.“", antwort: [], fertig: ladenAuf };
  if (st === "fund") return [
    S("", "Oben am Tor hat sie die Kraxe schon stehen sehen. Sie geht einmal ganz um sie herum, legt die Hand auf die Distel im roten Wachs und lässt sie dort liegen."),
    S(WALBURGA, "Da ist es ja, das alte Trumm. Und das Siegel ist ganz! Weißt du, wie viele mir in dreißig Jahren schon etwas getragen haben, ohne dass sie nachgeschaut hätten? Mit dir sind es zwei. Was drin ist, das sind keine Schätze. Aber es gehört mir."),
    S(WALBURGA, "Dann sollst du auch etwas von mir erfahren. Den Brief an den Bischof, den ihr im Herbst geschrieben habt, den hab ich hingetragen, und ich bin dabeigestanden, wie sein Schreiber ihn aufgemacht hat. Gelacht hat keiner. In eine Lade haben sie ihn gelegt, und in der Lade sind schon vier andere gelegen, alle aus Hollenfurt. Das erzähl ich am Brunnen, wenn es so weit ist, mit Tag und Stunde."),
    mitTun(S(WALBURGA, "Von heut an zahlst du bei mir, was ich selber zahl. Und den Gurt da nimm mit, da gehen sechs Flaschen hinein statt vier."), function () { aufgabeFertig("kraxe"); }),
    mitWahl(S(WALBURGA, "So, und jetzt schau dir in Ruhe an, was ich hab."), [waren, { text: "„Ein andermal.“", antwort: [S(WALBURGA, "Auch recht. Ich bin da, solang der Pass zu ist.")] }])];
  if (st === "erbrochen") return [
    S("", "Sie sieht das Siegel, bevor sie dich ansieht. Dann bindet sie das Öltuch auf, greift an allem vorbei bis ganz hinunter, und erst als sie dort gefunden hat, was sie sucht, atmet sie wieder."),
    mitTun(S(WALBURGA, "Die Flaschen kannst du behalten und das Geld auch, das ist mir gleich. Dass du das andere gesehen hast, das kann ich dir nicht mehr wegnehmen. Reden wir nicht drüber. Kaufen kannst du weiterhin bei mir. Aber angeschrieben wird bei dir nichts mehr."), function () { aufgabeSetzen("kraxe", "veruntreut"); })];
  var erst = [], gruss;
  if (!kennt("walburga")) erst = [
    S(WALBURGA, "Grüß Gott, grüß Gott, nur näher, das Schauen kostet nichts! Walburga Zenz, Kraxentragerin, seit dreißig Jahren auf diesen zwei Füßen unterwegs zwischen den Bergen und dem Meer. Auf meinem Buckel hab ich Salben und Klingen, Kerzen und Kappen, was gegen das Bluten und einen Ring, von dem ich selber nicht mehr weiß, wo er her ist."),
    S(WALBURGA, "Eigentlich wollt ich ja längst über dem Pass sein. Aber dann hat es geschneit, und dann hat es geläutet, und dann bin ich hinten in eurer Kirche gestanden und hab neun Namen gehört. Danach geht man nicht einfach weiter und verkauft Zwirn. Jetzt bin ich noch da und schau, ob ich zu etwas gut bin."),
    S(WALBURGA, "Und wenn es einmal nicht reicht, dann schneid ich dir eine Kerbe ins Holz, so machen wir das am Berg. Die eine Hälfte vom Stecken behalt ich, die andere behältst du, und wenn du zahlst, hobeln wir sie miteinander ab. Nur um eins bitt ich dich: Geh mir mit keiner offenen Kerbe bis ganz hinunter. Ich weiß nicht, was dort wohnt. Aber zählen kann es.")];
  gruss = st === "veruntreut" ? "Such dir was aus. Der Preis steht dran." :
          (st === "fertig" ? "Da kommt ja meine liebste Kundschaft. Was darf es denn sein?" :
          (zustand.kerben > 0 ? "Nur herein in die gute Stube, auch wenn sie keine Wände hat. " + (zustand.kerben === 1 ? "Eine Kerbe steht" : zustand.kerben + " Kerben stehen") + " noch offen, gell, ich sag’s nur." : "Nur herein in die gute Stube, auch wenn sie keine Wände hat. Was brauchst du?"));
  var wahl = [waren];
  if (st === "") wahl.push({ text: "„Was hat dir der Pfarrer eigentlich getan?“", antwort: [
    mitWahl(S(WALBURGA, "Im Herbst bin ich mit zwei Kraxen gekommen, und die eine hat er mir als Wegzoll genommen. Kein Mensch zahlt in Hollenfurt Wegzoll, hab ich gesagt, und er hat gelächelt und gesagt, dann sei ich eben die Erste. Jetzt steht sie unten in seiner Sakristei, mit meinem Siegel drauf, einer Distel. Bringst du sie mir herauf, so wie sie ist, dann soll es dein Schaden nicht sein."), [
      { text: "„Ich bring sie dir, so wie sie ist.“", tun: annehmen("kraxe"), antwort: [S(WALBURGA, "Das ist ein Wort. Ich hab ein gutes Gehör für so was, und das hat richtig geklungen.")] },
      { text: "„Was ist denn drin?“", tun: annehmen("kraxe"), antwort: [S(WALBURGA, "Siehst du, genau deswegen ist ein Siegel drauf. Trag sie mir trotzdem herauf, ja?")] },
      { text: "„Ich bin kein Packesel.“", antwort: [S(WALBURGA, "Nein, das bin ja ich. Denk halt dran, wenn du drüberstolperst.")] }])] });
  if (st === "offen") wahl.push({ text: "„Wo soll deine Kraxe stehen?“", antwort: [S(WALBURGA, "In der Sakristei, unter dem Beinhaus. Eine Rückentrage, mit Öltuch verschnürt, und auf dem Knoten sitzt eine Distel in rotem Wachs. Das Öltuch bleibt zu, gell?")] });
  if (zustand.tiefste >= 3 && aufgabe("gegenholz") !== "fertig") wahl.push({ text: "„Was weißt du über Kerbhölzer?“", tun: function () { if (!aufgabe("gegenholz")) aufgabeSetzen("gegenholz", "offen"); }, antwort: [S(WALBURGA, "Dass zu jedem Holz ein zweites gehört, sonst gilt es nicht. Wenn der da unten dem Dorf etwas ankreidet, dann muss irgendwo die andere Hälfte hängen. Findest du sie, dann brich sie übers Knie. Was in zwei Stücken ist, kann er keinem mehr vorrechnen.")] });
  wahl.push({ text: "„Ein andermal.“", antwort: [S(WALBURGA, "Auch recht. Ich bin da, solang der Pass zu ist.")] });
  return erst.concat([mitWahl(S(WALBURGA, gruss), wahl)]);
}

// ---- Marthe Hagen: der Brief ueber den Acker ------------------------------------------------------------------------------
function martheSeiten(h) {
  var st = aufgabe("acker"), tafel = aufgabe("tafel") === "fertig";
  if (st === "fertig") return [S(MARTHE, "Die Rüben stech ich noch heraus, es wär schad drum. Danach soll den Acker haben, wer will. Ich steh am Brunnen, wenn du heraufkommst.")];
  if (st === "behalten") return [tafel ?
    S(MARTHE, "Ich bin bei ihr drüben gewesen, mit der Agnes. Viel geredet haben wir nicht. Aber ich komm zum Brunnen, wenn es so weit ist.") :
    S(MARTHE, "Ich denk noch darüber nach. Es geht nicht so schnell, wenn man so lang nichts gesagt hat. Wenn sie nur ihren Namen wieder hätt, dort drüben am Kreuz.")];
  if (st === "fund") return [
    S("", "Du liest ihr das Blatt vor, langsam, Zeile für Zeile. Der Acker am Fluss gehe über auf Marthe Hagen, steht da, „auf dass sie Frieden finde und Frieden halte“. Bei diesen Worten hört sie auf, an ihrer Schürze zu zupfen."),
    mitWahl(S(MARTHE, "Frieden halten. So hat er das also hingeschrieben. Weißt du, gewusst hab ich es ja. Ich hab mir all die Jahre gesagt, du kannst nicht lesen, Marthe, woher sollst du wissen, was da steht. Einen Acker für das Mädel. Und ich hab nicht einmal gefragt, wie groß er ist."), [
      { text: "„Zerreiß es. Dann bist du ihm nichts mehr schuldig.“", antwort: [
        S(MARTHE, "Und wovon leb ich dann?"),
        S("", "Sie fragt es ganz ruhig, und du weißt keine Antwort darauf. Nach einer Weile legt sie das Blatt zusammen, einmal und noch einmal, und reißt es mitten durch."),
        mitTun(S(MARTHE, "Die Margit hat Rüben ohnehin nicht mögen. Jetzt geh hinunter und bring das zu Ende. Wenn du wieder heraufkommst, steh ich am Brunnen, und dann sollen sie einmal mir zuhören."), function () { aufgabeFertig("acker"); })] },
      { text: "„Behalt den Acker. Er steht dir zu, auch wenn du redest.“", antwort: [
        S(MARTHE, "Tut er das? Auf die Idee wär ich nie gekommen."),
        S("", "Sie steckt das Blatt in die Schürze und sieht lange zum Friedhof hinüber" + (tafel ? ", wo auf einem der Kreuze jetzt wieder ein Name steht." : ". Zwischen den vielen Kreuzen steht dort eines ohne Namen.")),
        mitTun(S(MARTHE, tafel ? "Die Agnes hat ihr den Namen wieder ans Kreuz gehängt, die Agnes, ausgerechnet. Dann werd ich den Mund wohl auch aufbringen. Ich komm zum Brunnen." :
                                 "Ob ich es kann, das weiß ich noch nicht. Wenn sie nur ihren Namen wieder hätt, dann ging es vielleicht."), function () { aufgabeSetzen("acker", "behalten"); aufgabeLohn("acker"); })] }])];
  if (st === "offen") return [S(MARTHE, "Hast du das Blatt? … Nein. In der Sakristei muss es liegen, bei seinen Papieren. Ich bin da, ich geh nirgends hin.")];
  var bitte = mitWahl(S(MARTHE, "Unterschrieben hab ich dafür, mit drei Kreuzen, weil ich es anders nicht kann. Er hat gesagt, das ist nur wegen der Ordnung. Das Blatt muss noch in seiner Sakristei liegen. Fünfzehn Jahre denk ich jetzt schon darüber nach, was da wohl draufsteht."), [
    { text: "„Ich bring es dir herauf und les es dir vor.“", tun: annehmen("acker"), antwort: [S(MARTHE, "Vorlesen. … Ja. Das hat mir noch keiner angeboten.")] },
    { text: "„Was hat er dir gesagt, dass draufsteht?“", tun: annehmen("acker"), antwort: [S(MARTHE, "Dass der Acker jetzt mir gehört und dass ich Ruh geben soll. Er hat es nur schöner gesagt. Wenn du das Blatt findest, dann sag mir, wie es wirklich heißt.")] },
    { text: "„Lass die alten Geschichten ruhen.“", antwort: [S(MARTHE, "Das hat er auch gesagt."), S("", "Sie bückt sich wieder nach dem Spaten und sticht weiter.")] }]);
  if (kennt("marthe")) return [S(MARTHE, "Bist du doch noch einmal stehen geblieben."), bitte];
  var frage = mitWahl(S(MARTHE, "Du brauchst nicht stehen zu bleiben. Die Leute gehen hier sonst recht schnell vorbei."), [
    { text: "„Du bist die Mutter von der Margit.“", antwort: [S(MARTHE, "Die bin ich. Das hat auch schon lang keiner mehr zu mir gesagt. Für die meisten bin ich die mit dem guten Acker."), bitte] },
    { text: "„Ein schöner Acker.“", antwort: [S(MARTHE, "Der beste im Dorf, das sagen sie alle. Er trägt jedes Jahr. Ich hätt ihn verdorren lassen sollen, aber essen muss man ja."), bitte] }]);
  return [S("", "Auf dem Acker am Fluss sticht eine Frau Rüben aus dem gefrorenen Boden. Sie sieht nicht auf, als du stehen bleibst. Hinter ihr zieht die Hollen vorbei, schwarz und fast ohne Laut."), frage];
}

// ---- Utz: weiss, wie weit du warst, und was dort auf dich wartet ----------------------------------------------------------------
function utzSeiten(h) {
  var z = zustand, zeugen = zeugenZahl(), s = [], t = z.tiefste || 0;
  if (!kennt("utz")) s.push(S(UTZ, "Halt, wer da? Ach, du bist das. Erkannt hab ich dich schon am Gang, aber fragen muss ich, das gehört zum Amt. Utz, Nachtwächter zu Hollenfurt. Seit einer Woche bin ich hier nicht mehr der Einzige, der in der Nacht wach ist. In jedem Haus brennt ein Licht, und keiner redet."));
  if (z.verfolgung && !kennt("utz_flucht")) { s.push(mitTun(S(UTZ, "Er ist gerannt! Einunddreißig Jahre hab ich den Mann nur schreiten sehen, und jetzt ist er gerannt, quer über den Platz, den Rock bis zu den Knien hochgezogen. Das erzähl ich noch, wenn ich keine Zähne mehr hab."), function () { merken("utz_flucht"); })); return s; }
  if (zeugen >= 5) s.push(S(UTZ, "Heut Nacht hab ich in den Häusern keinen mehr weinen gehört. Gestritten haben sie, laut und bei offenem Fenster, wer was gewusst hat und seit wann. Du glaubst nicht, wie gern ich da zugehört hab."));
  else if (zeugen >= 3) s.push(S(UTZ, "Am Brunnen reden sie jetzt. Leise noch, und wenn ich mit der Laterne komm, reden sie geschwind vom Wetter. Aber gestern hat einer vergessen, dass er vom Wetter reden wollt."));
  else if (z.tode >= 3 && !kennt("utz_tode")) s.push(mitTun(S(UTZ, "Ein paarmal bist du jetzt schon mit den Füßen voran bei der Kapelle gelegen, und am Abend stehst du jedes Mal wieder da. Ich frag nicht, wie das zugeht. In mein Buch schreib ich: eine Person, lebendig."), function () { merken("utz_tode"); }));
  s.push(S(UTZ, ["Das Tor steht offen, seit er es hat aufsperren lassen. Warm zieht es da heraus, mitten im Frost. Ich war früher bei den Soldaten, und ich sag dir, in ein Loch, aus dem es warm zieht, geht keiner gern hinein. Schau vorher beim Brandt vorbei, der weiß, wie man zuschlägt, und bei der Walburga am Brunnen, die hat was gegen das Bluten.",
    "Im Archiv geht einer um, der ist früher der Aufseher über die Bücher gewesen. Groß wie ein Kasten und nicht zum Reden aufgelegt. Wenn er aufstampft, dann spring zurück, und zwar gleich. Er hütet da ein Buch, das ihm nicht gehört.",
    "Bis ins Beinhaus bist du gekommen? Da liegt mein Vater, der dritte von links, wenn sie ihn nicht umgeräumt haben. Und die mit den Bocksfüßen, hast du die gesehen? Die einen springen dich an, und wo sie landen, kracht es. Die anderen stehen hinten und werfen mit brennendem Pech. Geh zuerst auf die mit dem Pech los.",
    "Kleine Rote, sagst du, und flink, und sie greifen dir in den Beutel? Zinswichte heißen die. Meine Großmutter hat gesagt, die kommen nur dorthin, wo einer Schulden hat. Erschlägst du einen, dann rennen die anderen davon, aber bloß so lang, bis sie sich wieder Mut gemacht haben.",
    "Unter der Sakristei geht es noch weiter? Dann stimmt es also. Dort hängen die Pfänder, hat es immer geheißen, von jedem Haus im Dorf eines, und ein Büttel geht um und zählt sie. Mit seiner Kette fischt er sich die Leute heran. Lauf quer zu ihm, nie gradaus, dann greift er ins Leere."][Math.max(0, Math.min(4, t))]));
  return s;
}

// Zuordnung Name -> Gespraech (dorf.js). merken: beim naechsten Mal kennt man sich.
var DORF_REDEN = { agnes: agnesSeiten, brandt: brandtSeiten, ilse: ilseSeiten, tilda: tildaSeiten, berta: bertaSeiten, walburga: walburgaSeiten, marthe: martheSeiten, utz: utzSeiten };
function dorfSeiten(id, h) { var s = DORF_REDEN[id](h); merken(id); return s; }
