// dorfleute.js — was die Leute von Hollenfurt reden. Einfach und gerade heraus (siehe Kopf von geschichte.js), jeder auf seine Art:
//   Agnes     alt, fromm, redet gern, hat ein schlechtes Gewissen
//   Brandt    der Schmied, bruemmig, kurz angebunden
//   Ilse      Nonne in der Kueche, klar und trocken, spricht als Einzige Hochdeutsch
//   Tilda     ein Kind
//   Berta     Haushaelterin, haelt eisern zu Hochwuerden
//   Walburga  Kraxentragerin (Hausiererin mit Rueckentrage), redet viel, verkauft und schreibt an (haendler.js)
//   Marthe    die Mutter der Margit, spricht wenig
//   Afra      Kraeuterfrau jenseits der Bruecke, keiner besucht sie; trocken, laesst sich nichts gefallen (verbessern.js)
//   Utz       Nachtwaechter, war Soldat, sieht alles, sagt, worauf man unten achten muss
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
    S(AGNES, "Sie sagen, er ist weggelaufen, quer über den Platz. Gesehen hab ich es nicht. Aber gehört hab ich, wie überall die Fenster aufgegangen sind.") :
    S(AGNES, "Ich war heut früh bei ihr am Grab und hab den Schnee von der Tafel gewischt. Der Vogel im Eck ist ein Rotkehlchen. Das hab ich früher nie gesehen.")];
  if (st === "fund") return [
    S("", "Du gibst ihr die Tafel. Sie fährt mit dem Daumen über die Buchstaben, einen nach dem anderen."),
    S(AGNES, "Margit Hagen. Den Namen hab ich seit fünfzehn Jahren nirgends mehr gelesen. Nicht einmal auf ihrem Grab."),
    S(AGNES, "Die kommt jetzt auf ihr Grab. Und wenn du da unten fertig bist, stell ich mich an den Brunnen und erzähl allen, was sie mir damals hat sagen wollen. Auch das mit meiner Hand."),
    mitTun(S(AGNES, "Da, nimm meinen Rosenkranz mit. Der hat schon meiner Mutter gehört. Den bringst du mir wieder, hörst du?"), function () { aufgabeFertig("tafel"); })];
  var ja = { text: "„Wenn ich sie finde, bring ich sie mit.“", tun: annehmen("tafel"), antwort: [
        S(AGNES, "Vergelt’s Gott. Sie ist aus Birnholz, ganz schmal, mit einem Vogel im Eck.")] },
      nein = { text: "„Ich muss mich um die Lebenden kümmern.“", antwort: [
        S(AGNES, "Ja, freilich. Geh nur. Die Margit wartet seit fünfzehn Jahren, die wartet auch noch länger.")] };
  if (st === "offen") return [S(AGNES, "Hast du sie? Nein, ich seh’s dir schon an. Sie muss im Beinhaus liegen, gleich unter dem Archiv.")];
  if (kennt("agnes")) return [mitWahl(S(AGNES, "Da bist du ja wieder. Ich denk immer noch an die Tafel von der Margit. Sie liegt im Beinhaus. Wenn du sowieso hinuntergehst …"), [ja, nein])];
  s.push(S(AGNES, "Ach, du bist es. Komm näher, ich seh nicht mehr gut. Ich bin in der dritten Bank gesessen, als er die Namen vorgelesen hat. Er hat so freundlich geredet dabei. So hat er damals auch geredet, als mein Mann im Sterben gelegen ist."),
    je(h, S(AGNES, "Deine Elsa hat sich am Tor noch einmal umgedreht, Garrick. Ich hab ihr zugenickt, damit sie keine Angst hat. Zugenickt hab ich ihr."),
          S(AGNES, "Der Jonas hat mich noch gefragt, ob du schon zurück bist, Mara. Er hat dir zeigen wollen, wo heuer die Steinpilze stehen."),
          S(AGNES, "Die Lene hat gesungen, Bruder, den ganzen Weg hinauf. Man hat sie noch gehört, da war das Tor schon zu.")),
    S(AGNES, "Ich muss dir was sagen, das hab ich noch keinem erzählt. Die Margit Hagen ist damals zu mir gekommen, ein paar Wochen bevor sie ertrunken ist. Sie hat mir was über den Pfarrer sagen wollen. Und ich hab ihr den Mund zugehalten. Mit der Hand da. Versündig dich nicht, hab ich gesagt."),
    mitWahl(S(AGNES, "Auf ihrem Grab steht ein Kreuz ohne Namen. Ihr Vater hat eine Tafel dafür geschnitzt, aber der Pfarrer hat sie wegnehmen lassen. Der Totengräber hat mir einmal verraten, dass sie unten im Beinhaus liegt. Kurz darauf war er selber weg. Er hat nur noch ein Loch fertig machen wollen, hat er gesagt."), [ja,
      { text: "„Warum erzählst du mir das erst jetzt?“", tun: annehmen("tafel"), antwort: [
        S(AGNES, "Weil ich feig war. Zuerst war es zu früh, dann war es zu spät. Bring mir die Tafel, wenn du sie siehst. Dann sag ich es noch einmal, und dann hören es alle.")] }, nein]));
  return s;
}

// ---- Brandt: die Briefe seiner Schwester -----------------------------------------------------------------------
function brandtSeiten(h) {
  var st = aufgabe("briefe");
  if (st === "fertig") return [zustand.verfolgung ?
    S(BRANDT, "Gerannt ist er! Mir ist der Hammer aus der Hand gefallen. Los, ihm nach, bevor er sich wieder fängt.") :
    S(BRANDT, "Die Winde läuft, ich hab sie geschmiert. Sag am Tor, wie tief du hinunterwillst, und halt dich gut fest.")];
  if (st === "fund") return [
    S("", "Elf Briefe, mit einem Strick zusammengebunden. Jeder ist aufgemacht worden. Brandt wischt sich zweimal die Hände ab, bevor er sie nimmt."),
    S(BRANDT, "„Lieber Bruder“, schreibt sie. In jedem. Im dritten fragt sie, ob ich überhaupt noch leb. Und ich hab zwölf Jahre lang geglaubt, sie ist bös auf mich."),
    S(BRANDT, "Am liebsten würd ich gleich nach Aldrich reiten. Aber zuerst machst du das da unten fertig. Dann stell ich mich an den Brunnen und sag, was sie mir damals hat erzählen wollen. Und was ich ihr geantwortet hab."),
    mitTun(S(BRANDT, je(h, "Gib das Schwert her, ich schleif es dir.", "Gib das Beil her, ich schleif es dir.", "Gib den Stab her, Bruder, ich schlag dir an beide Enden ein Eisen. Das mögen die da unten nicht.") +
      " Und noch was: Im Torbau steht die alte Winde, mit der die Mönche ihren Wein hinuntergelassen haben. Die richt ich her. Dann musst du nicht jedes Mal ganz oben anfangen."), function () { aufgabeFertig("briefe"); })];
  if (st === "offen") return [S(BRANDT, "Nichts gefunden? Im Archiv müssen sie sein, hat der Bote gesagt. Die Gerlind schreibt groß und schief, das siehst du gleich.")];
  var ja = { text: "„Ich schau nach, ob was für dich dabei ist.“", tun: annehmen("briefe"), antwort: [
        S(BRANDT, "Gut. Und wenn nichts da ist, sagst du mir das auch.")] },
      nein = { text: "„Das musst du selber in Ordnung bringen.“", antwort: [
        S(BRANDT, "Stimmt schon. Aber mit dem Knie komm ich die Stufen nicht hinunter. Überleg’s dir.")] };
  if (kennt("brandt")) return [mitWahl(S(BRANDT, "Das Knie ist nicht besser. Falls du im Archiv an alten Briefen vorbeikommst: Die Gerlind schreibt groß und schief."), [ja, nein])];
  return [
    S(BRANDT, "Du willst da hinunter. Gut, ausreden kann ich dir’s eh nicht. Dann hör zu. Die da unten sind langsam, aber sie halten was aus. Wenn einer ausholt, wird der Boden vor ihm rot. Dann gehst du weg von dort, und zwar sofort."),
    S(BRANDT, "Die meisten wissen nicht, dass du kommst. Also mach keinen Krach. Horch an der Tür, bevor du sie aufmachst. Wer dich noch nicht bemerkt hat, den triffst du doppelt so hart. Und teil dir die Luft ein. Wenn du außer Atem bist, kommst du nicht mehr weg."),
    je(h, S(BRANDT, "Das Schwert hab ich noch geschmiedet, Garrick. Drei Hiebe hintereinander, und beim dritten legst du dein ganzes Gewicht hinein."),
          S(BRANDT, "Das Reh hab ich zerlegt, Mara, es hängt in der Kammer. Und wenn du dein Beil wirfst: Es schneidet auch auf dem Rückweg."),
          S(BRANDT, "Ein Mesner mit einem Stecken. Na gut. Nimm ihn in beide Hände, Bruder, und hau zu wie auf einen Zaunpfahl.")),
    S(BRANDT, "Der Kellermeister von der Abtei hat seine Fassreifen immer bei mir machen lassen. Im Sommer hat er plötzlich zwölf Fässer auf einmal gebraucht. Ich hab ihn gefragt, wofür, der Wein war ja schlecht heuer. Er hat nur gelacht. Seither hab ich ihn nicht mehr gesehen."),
    S(BRANDT, "Und noch was. Ich hab eine Schwester, die Gerlind. Vor zwölf Jahren ist sie da in der Werkstatt gestanden, ihr Mädel an der Hand, und hat mir was über den Pfarrer sagen wollen. Ich hab sie nicht ausreden lassen. Schäm dich, hab ich gesagt. Eine Woche später war sie fort, nach Aldrich."),
    mitWahl(S(BRANDT, "Geschrieben hat sie nie. Hab ich geglaubt. Aber neulich hat der Bote beim Wein geredet. Die Post für Hollenfurt geht zuerst zum Pfarrer, hat er gesagt, und was dem nicht passt, das liegt unten im Archiv. Am nächsten Tag war der Bote weg. Sein Pferd steht noch bei mir im Stall."), [ja,
      { text: "„Warum hast du ihr nicht geglaubt?“", tun: annehmen("briefe"), antwort: [
        S(BRANDT, "Weil er mir die Kinder getauft hat. Weil ich mein Eisen an die Abtei verkauf. Such dir was aus. Schau nach den Briefen, ja?")] }, nein])];
}

// ---- Schwester Ilse: das Licht auf den Altaeren ------------------------------------------------------------------
function ilseSeiten(h) {
  var st = aufgabe("licht"), n = (zustand.lichter || []).length;
  if (st === "fertig") return [zustand.verfolgung ?
    S(ILSE, "Er ist mitten durch die Kirche gerannt und hat zwei Leuchter umgeworfen. Am Altar ist er einfach vorbeigelaufen. Das hat er in einunddreißig Jahren noch nie getan.") :
    S(ILSE, "Geh mit Gott, und pass auf dich auf. Wenn du etwas Warmes brauchst: Ich bin in der Küche.")];
  if (st === "offen" && n >= 3) return [
    S(ILSE, "Du musst mir nichts sagen. Seit heute Nacht brennen die neun Kerzen ganz ruhig. Sonst zieht es hier immer."),
    S(ILSE, "Zwanzig Jahre lang habe ich gehorcht. Jetzt ist Schluss. Ich habe alles aufgeschrieben, jeden Namen und jeden Tag, den ich weiß. Wenn du ihn gestellt hast, lese ich es am Brunnen vor."),
    mitTun(S(ILSE, "Das Licht behältst du. Vielleicht hilft es dir, wenn es schlimm wird."), function () { aufgabeFertig("licht"); }),
    S("", "Ilses Licht: Einmal in jedem Abstieg rettet es dir das Leben.")];
  if (st === "offen") return [S(ILSE, ["Hast du schon einen Altar gefunden? In jedem Gewölbe steht einer, meistens dort, wo es ruhig ist.",
    "Auf einem brennt wieder Licht. Ich habe es gemerkt, frag mich nicht, wie. Zwei fehlen noch.",
    "Zwei hast du schon. Einer fehlt noch."][n])];
  var ja = { text: "„Gib her, ich nehme es mit.“", tun: annehmen("licht"), antwort: [
        S(ILSE, "Halt die Hand davor, wenn es zieht. Und wenn er dir unten etwas anbietet, sag nicht gleich ja.")] },
      nein = { text: "„Dafür habe ich keine Hand frei.“", antwort: [S(ILSE, "Dann hebe ich es auf, bis du eine frei hast.")] };
  if (kennt("ilse")) return [mitWahl(S(ILSE, "Das Licht brennt noch. Nimmst du es jetzt mit?"), [ja, nein])];
  return [
    S(ILSE, "Neun Kerzen, für jedes Kind eine. Ich habe sie selbst gemacht. Die Oberin findet, es ist schade um das Wachs."),
    je(h, S(ILSE, "Elsas Kerze steht ganz vorn, Garrick. Die Kleinen stelle ich immer nach vorn."),
          S(ILSE, "Die von Jonas steht schief, Mara. Ich habe sie dreimal gerade gerückt. Jetzt lasse ich sie so."),
          S(ILSE, "Den Docht für Lenes Kerze hast du im Sommer noch selbst gedreht, Bruder.")),
    S(ILSE, "Ich habe mehr gesehen, als ich wollte. Damit bin ich zur Oberin gegangen. Sie hat mir gedankt und für ihn gebetet. Eine Woche später stand er wieder am Altar, und ich stand in der Küche."),
    S(ILSE, "Der Glöckner hat es auch gewusst. Immer wenn man aus dem Keller etwas gehört hat, hat er geläutet, mitten am Tag. Zuletzt hatte er eine Binde über den Augen. Er sagte, er will nichts mehr sehen. Dann ist er hinuntergegangen und nicht wiedergekommen."),
    mitWahl(S(ILSE, "In jedem Gewölbe dort unten steht ein Altar. Ambros hat die Lichter ausgeblasen, eines nach dem anderen. Nimm diese Flamme mit und zünde drei davon wieder an. Es ist nur ein Licht. Aber ich möchte, dass er es sieht."), [ja,
      { text: "„Hilft mir das gegen ihn?“", tun: annehmen("licht"), antwort: [
        S(ILSE, "Du siehst damit, wo du hintrittst. Mehr kann ich dir nicht versprechen. Danke, dass du es nimmst.")] }, nein])];
}

// ---- Tilda: der Kater Muckerl --------------------------------------------------------------------------------------
function tildaSeiten(h) {
  var st = aufgabe("kater");
  if (st === "fertig") return [S(TILDA, "Pst, der Muckerl schläft. Schau, er zuckt mit den Pfoten. Ich glaub, er träumt von da unten.")];
  if (st === "fund") return [
    S(TILDA, "Er ist wieder da! Er ist einfach hereingekommen und hat sich vor seine Schüssel gesetzt. Und stinken tut er! Die Mutter sagt, er muss in den Zuber. Er sagt nein."),
    mitTun(S(TILDA, "Da, der ist für dich. Das ist ein Lochstein, den hab ich am Fluss gefunden. Der Utz sagt, wenn man durchschaut, sieht man die Leute, wie sie wirklich sind. Ich hab einmal den Herrn Pfarrer damit angeschaut. Das mach ich nie wieder."), function () { aufgabeFertig("kater"); })];
  if (st === "offen") return [S(TILDA, "War er dort? Bestimmt ist er bei den Mäusen. Oder bei den Knochen. Knochen mag er auch.")];
  var ja = { text: "„Muckerl, Milch. Das merk ich mir.“", tun: annehmen("kater"), antwort: [
        S(TILDA, "Und nicht am Bauch anfassen! Da beißt er.")] },
      nein = { text: "„Katzen finden allein nach Hause.“", antwort: [
        S(TILDA, "Der nicht. Der ist ein bisserl dumm.")] };
  if (kennt("tilda")) return [mitWahl(S(TILDA, "Der Muckerl ist immer noch weg. Ich hab ihm Milch hingestellt, aber die ist gefroren. Du musst nur sagen: Muckerl, Milch."), [ja, nein])];
  return [
    S(TILDA, "Du gehst da hinunter, gell? Ich hab’s gewusst."),
    S(TILDA, "Als der Herr Pfarrer die Namen vorgelesen hat, war es ganz still. Bei jedem Namen sind welche aufgestanden. Und dann haben sie sich wieder hingesetzt."),
    je(h, S(TILDA, "Die Elsa hat mir ihr Pferd dalassen wollen. Nimm’s mit, hab ich gesagt, sonst hat es Heimweh. Bringst du sie wieder, alle zwei?"),
          S(TILDA, "Der Jonas hat mir gewunken. Aber sein Messer hat er dabei ganz fest gehalten, das hab ich gesehen. Bringst du ihn wieder?"),
          S(TILDA, "Die Lene hat gesagt, sie singt so lang, bis wer mitsingt. Ich hab mitgesungen, aber nur leise, weil die Mutter geschaut hat. Bringst du sie wieder?")),
    S("", "Du nickst. Tilda nickt auch, ganz ernst."),
    mitWahl(S(TILDA, "Und der Muckerl ist auch weg. Das ist unser Kater, der ist grau und hat nur ein halbes Ohr. Er ist beim Tor hinein, wegen den Mäusen. Wenn du ihn siehst, musst du sagen: Muckerl, Milch. Auf was anderes hört er nicht."), [ja,
      { text: "„Wie groß ist er denn?“", tun: annehmen("kater"), antwort: [S(TILDA, "So groß. Nein, so. Eigentlich ist er mehr dick.")] }, nein])];
}

// ---- Berta: der Ersatzschluessel (drei richtige Antworten hintereinander), spaeter ihr eigener Name ----------------------
function bertaFehler(text) { return { antwort: [S(BERTA, text)], fertig: function () { zustand.bertaVersuche = (zustand.bertaVersuche || 0) + 1; } }; }
function bertaWahl(text, w) { w.text = text; return w; }
function bertaSeiten(h) {
  var st = aufgabe("berta");
  if (st === "fertig") return [
    S("", "Berta sitzt auf der Bank vor dem Haus. Der Schlüsselbund ist weg. Sie sitzt noch immer schief, als würde er an ihr ziehen."),
    S(BERTA, "Ich hab heute nicht gekehrt. Zum ersten Mal. Geh nur. Ich hab gesagt, ich komm zum Brunnen, und ich komm.")];
  if (st === "fund") return bertaZettel(h);
  if (zustand.schluessel) return [S(BERTA, "Den Schlüssel hast du ja noch. Bring ihn mir zurück, wenn du fertig bist. Und sag Hochwürden nichts davon.")];
  var kopf = zustand.bertaVersuche > 0 ?
    [S(BERTA, "Du schon wieder. Wer mir Vorwürfe macht, kriegt keinen Tee. Aber es ist kalt draußen. Also komm herein.")] :
    [S("", "Berta Amsel führt dem Pfarrer seit achtundzwanzig Jahren das Haus. An ihrem Gürtel hängt ein schwerer Schlüsselbund. Sie lächelt, als hätte sie auf dich gewartet."),
     S(BERTA, "Da bist du ja. Hochwürden hat gesagt, dass du kommst, und dass ich nett zu dir sein soll. Setz dich. Der Tee ist noch heiß.")];
  var person = je(h, "Meine Tochter suchen.", "Meinen Bruder suchen.", "Lene suchen, sonst nichts.");
  var frage1 = S(BERTA, "Also, mein Kind, was brauchst du?");
  var frage2 = S(BERTA, "Aber du bist nicht wegen mir gekommen. Was willst du wissen?");
  var frage3 = S(BERTA, "Und warum fragst du das? Was willst du dort unten?");
  frage1.wahl = [
    bertaWahl("„Ihr wisst doch, was in diesem Haus passiert.“", bertaFehler("Hier wird gekocht, geputzt und gebetet. Das passiert hier. Und jetzt trink aus und geh.")),
    bertaWahl("„Ihr haltet viel von ihm.“", { antwort: [
      S(BERTA, "Das will ich meinen! Ich war vierzehn, als ich hergekommen bin. Die Mutter war tot, der Vater im Wirtshaus, und keiner hat mich haben wollen. Hochwürden hat mich bei der Hand genommen. Berta, hat er gesagt, hier wirst du gebraucht."),
      S(BERTA, "Alles, was ich kann, hab ich von ihm. Wie man ein Haus führt. Und wann man still sein muss."),
      frage2 ] }),
    bertaWahl("„Gebt mir den Schlüssel zu seinem Keller.“", bertaFehler("So nicht! Meine Schlüssel kriegt nur, wen ich kenn. Und dich kenn ich bloß vom Sehen. Den Tee kannst du stehen lassen."))
  ];
  frage2.wahl = [
    bertaWahl("„Womit habt Ihr ihm all die Jahre geholfen?“", { antwort: [
      S(BERTA, "Mit dem, was so anfällt. Er soll sich nicht um jede Kleinigkeit kümmern müssen. Wenn etwas nicht in Ordnung war, hat er mich nur angeschaut, und ich hab es weggeräumt. Gefragt hab ich nie."),
      S(BERTA, "Und die Schlüssel, die sind mein ganzer Stolz. Wenn einer fehlt, hör ich das. Nur für sein Zimmer unten im Archiv hat er den Schlüssel selber. Ich hab den zweiten, falls er seinen einmal verliert. Er hat ihn noch nie verloren."),
      frage3 ] }),
    bertaWahl("„Er hat Euch ausgenützt, Berta.“", bertaFehler("Ausgenützt! Mich! Gebraucht hat er mich. Das ist etwas ganz anderes. Hinaus mit dir.")),
    bertaWahl("„Er ist ein Heiliger, nicht wahr?“", bertaFehler("Jetzt redest du mir nach dem Mund, das merk ich schon. Komm wieder, wenn du ehrlich zu mir bist."))
  ];
  frage3.wahl = [
    bertaWahl("„" + person + "“", bertaFehler("Das sagen sie alle. Mach dir keine Sorgen, dort sind sie gut aufgehoben. Geh heim und schlaf dich aus.")),
    bertaWahl("„Was soll er kosten, der Schlüssel?“", bertaFehler("Geld! Da schenk ich dir Tee ein, und du legst mir Geld auf den Tisch. Steck das wieder ein.")),
    bertaWahl("„Ich möchte sehen, was Ihr dort für ihn in Ordnung haltet.“", { antwort: [
      S(BERTA, "Das hat noch nie jemand sehen wollen."),
      S("", "Sie streicht ihre Schürze glatt. Dann nimmt sie einen kleinen dunklen Schlüssel vom Bund."),
      S(BERTA, "Schau es dir an, und dann sag mir, ob es ordentlich ist. Aber pass auf, dass er nichts merkt. Er mag es nicht, wenn jemand an seinen Sachen war."),
      S("", "Du hast den Ersatzschlüssel. In seinem Zimmer unten im Archiv ist noch eine Tür zugesperrt.")
    ], fertig: function () { zustand.schluessel = true; if (!aufgabe("berta")) zustand.aufgaben.berta = "offen"; spielSpeichern(); } })
  ];
  return kopf.concat([frage1]);
}
// Der aelteste Zettel im Schrank hinter der Tuer traegt ihren eigenen Namen (kammer.js, g_schrank).
function bertaZettel(h) {
  return [mitWahl(S(BERTA, "Da bist du ja wieder. Und? War es ordentlich bei ihm?"), [
    { text: "(Du gibst ihr den Zettel mit ihrem Namen.)", antwort: [
      S("", "Sie hält ihn weit von sich weg, dann ganz nah vor die Augen. Es steht nicht viel darauf. Ihr Name, und das Jahr, in dem sie vierzehn war."),
      S(BERTA, "Das ist seine Schrift. Wo war der? Bei denen von den Kindern? … Aber ich war doch zum Helfen da. Berta, hat er immer gesagt, du bist mir eine große Hilfe."),
      S("", "Dann sagt sie lange nichts. Der Tee wird kalt. Zum ersten Mal lächelt sie nicht."),
      mitTun(S(BERTA, "Ich hab hinter ihm immer zugesperrt. Achtundzwanzig Jahre lang. Da, nimm den ganzen Bund, damit geht dort unten jedes Gitter auf. Und wenn du fertig bist, komm ich zum Brunnen. Ich weiß nicht, ob ich etwas sagen kann. Aber ich komm."), function () { aufgabeFertig("berta"); })] },
    { text: "„Ja, Berta. Es war alles sehr ordentlich.“", antwort: [
      S(BERTA, "Siehst du. Das hört man gern."),
      S("", "Sie schenkt dir nach. Den Zettel lässt du in der Tasche.")] }
  ])];
}

// ---- Walburga: Waren, Kerbholz und die gestohlene Kraxe ---------------------------------------------------------------
function walburgaSeiten(h) {
  var st = aufgabe("kraxe"), waren = { text: "„Zeig mir, was du hast.“", antwort: [], fertig: ladenAuf };
  if (st === "fund") return [
    S("", "Sie hat die Kraxe schon am Tor stehen sehen. Sie geht einmal herum und schaut sich das Siegel an."),
    S(WALBURGA, "Da ist sie ja! Und das Siegel ist ganz. In dreißig Jahren haben mir viele etwas getragen. Nicht hineingeschaut hat bis jetzt genau einer. Jetzt sind es zwei."),
    S(WALBURGA, "Dafür erzähl ich dir auch etwas. Euren Brief an den Bischof, den hab ich hingebracht. Ich bin danebengestanden, als sein Schreiber ihn gelesen hat. Dann hat er ihn in eine Lade gelegt. In der Lade waren schon vier andere, alle aus Hollenfurt. Das sag ich am Brunnen, mit Tag und Stunde."),
    mitTun(S(WALBURGA, "Ab heut zahlst du bei mir, was ich selber zahl. Und den Gurt da kannst du haben, da gehen sechs Flaschen hinein statt vier."), function () { aufgabeFertig("kraxe"); }),
    mitWahl(S(WALBURGA, "So, und jetzt schau, ob du was brauchst."), [waren, { text: "„Ein andermal.“", antwort: [S(WALBURGA, "Auch recht. Ich bin da, solang der Pass zu ist.")] }])];
  if (st === "erbrochen") return [
    S("", "Sie sieht das Siegel. Dann macht sie das Öltuch auf und greift bis ganz nach unten. Als sie gefunden hat, was sie sucht, atmet sie auf."),
    mitTun(S(WALBURGA, "Die Flaschen kannst du behalten, das Geld auch. Dass du das andere gesehen hast, kann ich nicht mehr ändern. Reden wir nicht drüber. Kaufen kannst du weiter bei mir. Aber angeschrieben wird nichts mehr."), function () { aufgabeSetzen("kraxe", "veruntreut"); })];
  var erst = [], gruss;
  if (!kennt("walburga")) erst = [
    S(WALBURGA, "Grüß Gott, nur näher, Schauen kostet nichts! Walburga Zenz, Kraxentragerin, seit dreißig Jahren zu Fuß unterwegs. Ich hab Salben, Klingen, Kerzen, Kappen und was gegen das Bluten. Und einen Ring, von dem weiß ich selber nicht mehr, wo er her ist."),
    S(WALBURGA, "Ich wollte längst über den Pass sein. Dann hat es geschneit, und dann bin ich in eurer Kirche gestanden und hab neun Namen gehört. Da bin ich geblieben. Vielleicht kann ich was helfen."),
    S(WALBURGA, "Wenn dein Geld nicht reicht, schneid ich dir eine Kerbe ins Holz. Eine Hälfte vom Stecken behalt ich, die andere kriegst du. Wenn du zahlst, kommt die Kerbe weg. Nur um eins bitt ich dich: Geh mit keiner offenen Kerbe ganz hinunter. Der dort unten zählt so was mit.")];
  gruss = st === "veruntreut" ? "Such dir was aus. Der Preis steht dran." :
          (st === "fertig" ? "Da ist ja meine liebste Kundschaft. Was brauchst du?" :
          (zustand.kerben > 0 ? "Was brauchst du? " + (zustand.kerben === 1 ? "Eine Kerbe ist" : zustand.kerben + " Kerben sind") + " noch offen, ich sag’s nur." : "Schau dich um. Was brauchst du?"));
  var wahl = [waren];
  if (st === "") wahl.push({ text: "„Was hat dir der Pfarrer getan?“", antwort: [
    mitWahl(S(WALBURGA, "Im Herbst bin ich mit zwei Kraxen gekommen. Eine hat er mir weggenommen, als Wegzoll. In Hollenfurt zahlt kein Mensch Wegzoll, hab ich gesagt. Dann bist du eben die Erste, hat er gesagt. Jetzt steht sie unten in seiner Sakristei, mit meinem Siegel drauf, einer Distel. Bringst du sie mir, so wie sie ist? Es soll dein Schaden nicht sein."), [
      { text: "„Ich bring sie dir, so wie sie ist.“", tun: annehmen("kraxe"), antwort: [S(WALBURGA, "Gut. Ich verlass mich drauf.")] },
      { text: "„Was ist denn drin?“", tun: annehmen("kraxe"), antwort: [S(WALBURGA, "Siehst du, genau deswegen ist ein Siegel drauf. Bring sie mir trotzdem, ja?")] },
      { text: "„Ich bin kein Packesel.“", antwort: [S(WALBURGA, "Nein, das bin ich. Aber denk dran, falls du drüberstolperst.")] }])] });
  if (st === "offen") wahl.push({ text: "„Wo soll deine Kraxe stehen?“", antwort: [S(WALBURGA, "In der Sakristei, unter dem Beinhaus. Eine Rückentrage mit Öltuch drüber, und auf dem Knoten ist ein Siegel aus rotem Wachs. Das bleibt zu, gell?")] });
  if (zustand.tiefste >= 3 && aufgabe("gegenholz") !== "fertig") wahl.push({ text: "„Was weißt du über Kerbhölzer?“", tun: function () { if (!aufgabe("gegenholz")) aufgabeSetzen("gegenholz", "offen"); }, antwort: [S(WALBURGA, "Zu jedem Holz gehört ein zweites, sonst gilt es nicht. Wenn der da unten dem Dorf etwas anschreibt, muss irgendwo die andere Hälfte hängen. Wenn du sie findest, brich sie ab. Dann kann er nichts mehr verlangen.")] });
  wahl.push({ text: "„Ein andermal.“", antwort: [S(WALBURGA, "Auch recht. Ich bin da, solang der Pass zu ist.")] });
  return erst.concat([mitWahl(S(WALBURGA, gruss), wahl)]);
}

// ---- Marthe Hagen: der Brief ueber den Acker ------------------------------------------------------------------------------
function martheSeiten(h) {
  var st = aufgabe("acker"), tafel = aufgabe("tafel") === "fertig";
  if (st === "fertig") return [S(MARTHE, "Die Rüben stech ich noch heraus, es wär schad drum. Danach kann den Acker haben, wer will. Ich steh am Brunnen, wenn du heraufkommst.")];
  if (st === "behalten") return [tafel ?
    S(MARTHE, "Ich war bei ihr am Grab, mit der Agnes. Viel geredet haben wir nicht. Aber ich komm zum Brunnen.") :
    S(MARTHE, "Ich denk noch drüber nach. Wenn ihr Name wieder am Kreuz wär, dann ging es vielleicht.")];
  if (st === "fund") return [
    S("", "Du liest ihr das Blatt vor. Der Acker am Fluss geht an Marthe Hagen, steht da, „auf dass sie Frieden finde und Frieden halte“. Da hört sie auf, an ihrer Schürze zu zupfen."),
    mitWahl(S(MARTHE, "Frieden halten. So heißt das also. Gewusst hab ich es eh. Einen Acker für das Mädel. Und ich hab nicht einmal gefragt, wie groß er ist."), [
      { text: "„Zerreiß es. Dann bist du ihm nichts mehr schuldig.“", antwort: [
        S(MARTHE, "Und wovon leb ich dann?"),
        S("", "Darauf weißt du keine Antwort. Nach einer Weile faltet sie das Blatt zusammen und reißt es durch."),
        mitTun(S(MARTHE, "Die Margit hat Rüben eh nicht mögen. Geh jetzt hinunter und mach das fertig. Wenn du wieder heraufkommst, steh ich am Brunnen."), function () { aufgabeFertig("acker"); })] },
      { text: "„Behalt den Acker. Er gehört dir, auch wenn du redest.“", antwort: [
        S(MARTHE, "Meinst du? Daran hab ich nie gedacht."),
        S("", "Sie steckt das Blatt ein und schaut zum Friedhof hinüber." + (tafel ? " Auf einem Kreuz steht dort jetzt wieder ein Name." : " Auf einem der Kreuze dort steht kein Name.")),
        mitTun(S(MARTHE, tafel ? "Die Agnes hat ihr den Namen wieder hingehängt. Ausgerechnet die Agnes. Dann schaff ich das auch. Ich komm zum Brunnen." :
                                 "Ich weiß nicht, ob ich das kann. Wenn ihr Name wieder am Kreuz wär, vielleicht."), function () { aufgabeSetzen("acker", "behalten"); aufgabeLohn("acker"); })] }])];
  if (st === "offen") return [S(MARTHE, "Hast du das Blatt? … Es muss in der Sakristei liegen, bei seinen Papieren. Ich bin hier.")];
  var bitte = mitWahl(S(MARTHE, "Ich hab damals was unterschrieben, mit drei Kreuzen. Lesen kann ich nicht. Das ist nur wegen der Ordnung, hat der Abt gesagt. Das Blatt muss noch in der Sakristei liegen. Seit fünfzehn Jahren überleg ich, was da draufsteht."), [
    { text: "„Ich bring es dir und lese es dir vor.“", tun: annehmen("acker"), antwort: [S(MARTHE, "Vorlesen. … Ja. Das hat mir noch keiner angeboten.")] },
    { text: "„Was hat der Abt gesagt, dass draufsteht?“", tun: annehmen("acker"), antwort: [S(MARTHE, "Dass der Acker jetzt mir gehört. Und dass ich Ruh geben soll. Er hat es schöner gesagt. Wenn du das Blatt findest, lies es mir vor.")] },
    { text: "„Lass die alten Geschichten ruhen.“", antwort: [S(MARTHE, "Das hat er auch gesagt."), S("", "Sie nimmt den Spaten und sticht weiter.")] }]);
  if (kennt("marthe")) return [S(MARTHE, "Bist du doch noch einmal stehen geblieben."), bitte];
  var frage = mitWahl(S(MARTHE, "Du brauchst nicht stehen zu bleiben. Die Leute gehen hier sonst schnell vorbei."), [
    { text: "„Du bist die Mutter von der Margit.“", antwort: [S(MARTHE, "Ja. Das hat schon lang keiner mehr zu mir gesagt. Für die Leute bin ich die mit dem guten Acker."), bitte] },
    { text: "„Ein schöner Acker.“", antwort: [S(MARTHE, "Der beste im Dorf. Das sagen sie alle."), bitte] }]);
  return [S("", "Auf dem Acker am Fluss sticht eine Frau Rüben aus dem gefrorenen Boden. Sie schaut nicht auf, als du stehen bleibst."), frage];
}

// ---- Utz: weiss, wie weit du warst, und was dort auf dich wartet ----------------------------------------------------------------
function utzSeiten(h) {
  var z = zustand, zeugen = zeugenZahl(), s = [], t = z.tiefste || 0;
  if (!kennt("utz")) s.push(S(UTZ, "Halt, wer da? Ach, du. Fragen muss ich, das gehört dazu. Utz, Nachtwächter. Seit einer Woche bin ich in der Nacht nicht mehr der Einzige, der wach ist. In jedem Haus brennt Licht, und keiner redet."));
  if (z.verfolgung && !kennt("utz_flucht")) { s.push(mitTun(S(UTZ, "Er ist gerannt! Einunddreißig Jahre lang hab ich den nur schreiten sehen. Und jetzt rennt er über den Platz und hält sich den Rock hoch. Dass ich das noch erleben darf."), function () { merken("utz_flucht"); })); return s; }
  if (aufgabe("spuren") === "fund") return s.concat(utzSpuren(h));
  if (zeugen >= 5) s.push(S(UTZ, "Heut Nacht haben sie in den Häusern gestritten, laut, bei offenem Fenster. Wer was gewusst hat und seit wann. Das hab ich hier noch nie gehört."));
  else if (zeugen >= 3) s.push(S(UTZ, "Am Brunnen reden sie jetzt. Wenn ich mit der Laterne komm, reden sie schnell vom Wetter. Aber sie reden."));
  else if (z.tode >= 3 && !kennt("utz_tode")) s.push(mitTun(S(UTZ, "Ein paarmal bist du jetzt schon tot vor der Kapelle gelegen. Und am Abend stehst du wieder da. Ich frag nicht, wie das geht. Ich schreib es nur auf."), function () { merken("utz_tode"); }));
  var stufe = Math.max(0, Math.min(4, t)), rat = S(UTZ, ["Das Tor ist offen, seit er es hat aufsperren lassen. Da kommt warme Luft heraus, mitten im Winter. Das gefällt mir nicht. Geh vorher zum Brandt, der weiß, wie man zuschlägt. Und zur Walburga am Brunnen, die hat was gegen das Bluten.",
    "Im Archiv geht der alte Aufseher um, groß wie ein Kasten. Wenn er aufstampft, spring zurück. Und wenn du wen Fässer rollen hörst, das ist der Kellermeister. Um den machst du besser einen Bogen. Wenn es nicht anders geht: Nach drei Schlägen ist er außer Atem. Dann bist du dran.",
    "Im Beinhaus liegt mein Vater, der dritte von links. Die mit den Bocksfüßen springen dich an, und hinten stehen welche, die werfen mit brennendem Pech. Die nimmst du dir zuerst vor. Und der Totengräber gräbt sich unter dir durch. Wenn der Boden sich bewegt, lauf.",
    "Kleine Rote, die dir in den Beutel greifen? Zinswichte heißen die. Wenn du einen erschlägst, rennen die anderen davon, aber nicht lang. Und der Glöckner ist blind, der hört dich nur. Wenn du still stehst, findet er dich nicht. Und solang seine Glocke läutet, hört er gar nichts.",
    "Unter der Sakristei geht es noch weiter? Dann stimmt es also. Da hängen die Pfänder, von jedem Haus im Dorf eins. Und einer passt darauf auf, mit einer Kette. Lauf quer zu ihm, nie gerade weg. Den alten Abt sollen sie auch dort hinuntergebracht haben. Ein Grab hat er jedenfalls keins."][stufe]);
  if (!kennt("utz_rat" + stufe)) { merken("utz_rat" + stufe); s.push(rat); }                        // jeden Rat nur einmal, ausser er hat sonst nichts zu sagen
  if (kennt("utz") && !kennt("afra") && !kennt("utz_afra")) s.push(mitTun(S(UTZ, "Warst du schon bei der Afra, drüben über der Brücke? Geh ruhig hin. Die Leute sagen, sie beißt. Ich hab ihr dreißig Jahre lang guten Abend gesagt, und gebissen hat sie mich nie."), function () { merken("utz_afra"); }));
  s = s.concat(utzSpuren(h));                                          // dorfleben.js
  return s.length ? s : [rat];
}

// Zuordnung Name -> Gespraech (dorf.js). merken: beim naechsten Mal kennt man sich.
var DORF_REDEN = { agnes: agnesSeiten, brandt: brandtMitWerkstatt, ilse: ilseSeiten, tilda: tildaSeiten, berta: bertaSeiten, walburga: walburgaSeiten, marthe: martheSeiten, utz: utzSeiten, afra: afraSeiten };
function dorfSeiten(id, h) { var s = DORF_REDEN[id](h); merken(id); return s; }
