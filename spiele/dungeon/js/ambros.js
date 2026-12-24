// ambros.js — alles, was Pfarrer Ambros Wendel sagt: im Dorf, an den vier Treppen, wenn man ihn zur Rede stellt,
// auf der Flucht und in der Kammer der Kerzen. Wie er aussieht und kaempft: boss.js, gl_figuren.js, bossgrafik.js.
//
// Er waechst: Jedes Mal, wenn oben einer weggesehen hat, ist er unten ein Stueck groesser geworden. Im Dorf ist er
// ein alter Mann, an der vierten Treppe reicht sein Geweih ins Dunkel, und in der Kammer zieht er das alte Gesicht
// noch einmal an. Umgekehrt nimmt ihm jeder, der redet (zeugenZahl, aufgaben.js), etwas von seiner Kraft.
//
// Seine Sprache: ein Prediger, sanft und umstaendlich, der jedem recht gibt und niemanden meint. Je tiefer, desto
// mehr redet der Vertrag aus ihm; als Pfandherr sagt er "Wir" und spricht wie ein alter Schuldbrief.
// Er gibt am Ende zu, dass Margit die Wahrheit gesagt hat. Mehr wird nicht ausgesprochen.

// ---- Antworten, die sein Gespraech im Finale faerben (drohen / fragen / schweigen, siehe haltungsZeile) ---------------
function wahlDrohen(text, antwort) { return { text: text, flag: "drohen", antwort: antwort }; }
function wahlFragen(text, antwort) { return { text: text, flag: "fragen", antwort: antwort }; }
function wahlSchweigen(antwort) { return { text: "(Du sagst nichts.)", flag: "schweigen", antwort: antwort }; }

// ---- Im Dorf -----------------------------------------------------------------------------------------------------------
var AMBROS_DORF_ERST = [
  S(PFANDHERR, "Grüß Gott, mein lieber Garrick. Du kommst wegen der kleinen Elsa, und das ist recht so, ein Vater soll kommen. Sie hat dein Lachen, weißt du das? Mach dir keine Sorgen um sie. Sie sitzt im Warmen und ist in guter Gesellschaft."),
  S(PFANDHERR, "Grüß Gott, Mara. Da bist du ja wieder, mit dem halben Wald im Haar. Der Jonas hat viel von dir gesprochen. Er war so oft allein, der Bub, und ein Kind, das allein ist, geht eben dorthin, wo jemand Zeit hat. Du brauchst dir da gar keine Vorwürfe zu machen."),
  S(PFANDHERR, "Anselm, mein Guter. Dreißig Jahre reichst du mir jetzt die Gewänder, und in dreißig Jahren hat keiner von uns beiden ein Wort über das verloren, was du gesehen hast. Das habe ich immer an dir geschätzt. Du wirst doch auf unsere alten Tage nicht noch damit anfangen?")
];
function ambrosDorf(h) {
  if (zustand.ambrosGesprochen) return (zustand.tiefste || 0) >= 2 ? [
    S(PFANDHERR, "Du siehst müde aus, mein Kind. Hast du dort unten jemanden getroffen, den du kennst? Nein? Dann wird es wohl der Weihrauch gewesen sein, der steigt einem in den alten Gewölben leicht zu Kopf."),
    S("", "Er lächelt dich an, ein freundlicher alter Mann, der dir kaum bis zur Schulter reicht. Sein Schatten liegt quer über den ganzen Platz, und auf dem Kopf trägt er etwas, das kein Hut ist.")] :
    [S(PFANDHERR, "Geh nur hinunter, das Tor ist offen. Und gib auf die Stufen acht, sie sind ausgetreten. Es sind schon so viele vor dir hinuntergegangen.")];
  zustand.ambrosGesprochen = true;
  var frage = S(PFANDHERR, "Mit dem Eisen brauchst du hier nicht zu rasseln, das Tor steht ja offen. Ich habe es nie versperrt gehalten, vor niemandem. Wer in einunddreißig Jahren hätte nachsehen wollen, der hätte nur hinuntergehen müssen.");
  frage.wahl = [
    wahlDrohen("„Ich bring Euch um, Pfaffe.“", [S(PFANDHERR, "Das hat mir schon mancher versprochen, meistens nach dem dritten Becher, und am Sonntag darauf ist er wieder in seiner Bank gesessen und hat mitgesungen. Ich nehme es dir nicht übel.")]),
    wahlFragen("„Was habt Ihr mit den Kindern gemacht?“", [S(PFANDHERR, "Zugehört habe ich ihnen, wenn ihr keine Zeit hattet. Und verboten hat mir niemand etwas, frag den Prior, frag den Bischof. Sie haben mir beide sehr freundlich geschrieben.")]),
    wahlSchweigen([S(PFANDHERR, "So ist es recht. In diesem Dorf versteht man sich aufs Schweigen wie anderswo aufs Weben, und ich habe einunddreißig Jahre gut davon gelebt.")])
  ];
  if (konfrontMoeglich()) frage.wahl.push(konfrontOption(h, null, "dorf"));
  return [AMBROS_DORF_ERST[h], frage];
}

// ---- Begegnungen an den Treppen: jedes Mal groesser. Die letzte Seite kuendigt an, was danach geschieht (boss.js machtprobe) ----
// Beim zweiten Mal (nach einem Tod) macht er es kurz: kennt("treppe1") bis kennt("treppe4"), spiel.js merkt es sich.
function wiederSeiten(nr, h) {
  var s = [[
    S("", "Er steht wieder neben der Treppe, die Hände gefaltet, und sein Schatten steht hinter ihm, ein wenig höher als beim letzten Mal."),
    S(PFANDHERR, "Noch einmal die vielen Stufen herunter? Das freut mich. Die meisten kommen nur ein einziges Mal.")
  ], [S(PFANDHERR, "Schon wieder herunten? Im Dorf haben sie gesagt, du seist tot. Ich habe ihnen gleich gesagt, so schnell geht das nicht.")],
     [S(PFANDHERR, "Du gibst nicht nach. Das bin ich in diesem Dorf gar nicht gewohnt.")],
     [S(FINSTER, "Da ist es wieder, das Menschlein mit der offenen Rechnung. Dein Platz an der Kette ist noch frei.")]][nr - 1];
  if (nr <= 3 && konfrontMoeglich()) s[s.length - 1].wahl = [{ text: "(Du lässt ihn reden und gehst weiter.)", antwort: [] }, konfrontOption(h, null, "treppe")];
  s.push(S("", ["Er hebt zwei Finger, und im ganzen Gewölbe ducken sich die Flammen.",
    "Der Hirtenstab fährt auf die Platten nieder, und ringsum rühren sich die Knochen.",
    "Er lacht, und aus den Fugen kriecht es rot hervor.",
    "Die große Hand legt sich auf den Boden, und der Stein darunter beginnt zu glühen."][nr - 1]));
  return s;
}
function begegnungSeiten(nr, h) {
  if (h === undefined) h = HELD;
  if (kennt("treppe" + nr)) return wiederSeiten(nr, h);
  var s, person = HELDEN[h].person, k = zustand.kerben || 0;
  if (nr === 1) {
    s = [S("", "Neben der Treppe steht er, die Hände gefaltet, als hätte er auf dich gewartet. Im Staub unter seinen Schuhen ist kein Abdruck. Die Kerzen brennen hinter ihm, und trotzdem fällt sein Schatten nach hinten an die Wand, viel zu hoch und mit etwas auf dem Kopf, das wie Geäst aussieht."),
      S(PFANDHERR, "Du hast in meinem Buch gelesen. Das freut mich, einen Leser habe ich mir immer gewünscht. Versteckt habe ich es ja nie. Es ist all die Jahre dort im Regal gestanden, zwischen den Taufen und den Kornrechnungen, und keiner hat es herausgezogen."),
      S(PFANDHERR, "Die Margit hat auch gern gelesen. Erinnerst du dich noch an meine Grabrede? Das halbe Dorf hat geweint, und hinterher haben sie mir alle die Hand gedrückt, auch die, denen das Mädchen vorher etwas hat erzählen wollen. Die haben am längsten gedrückt.")];
    s[2].wahl = [
      wahlDrohen("„Ihr habt sie auf dem Gewissen.“", [S(PFANDHERR, "Das Wasser hat sie geholt. Und wer von euch allen am Ufer gestanden ist und zugesehen hat, wie sie immer stiller geworden ist, danach frage ich lieber nicht. Es würde eng werden in der vordersten Bank.")]),
      wahlFragen("„Was hat sie ihnen erzählen wollen?“", [S(PFANDHERR, "Siehst du, jetzt fragst du. Fünfzehn Jahre zu spät, aber du fragst. Geh zur alten Agnes und lass dir sagen, warum sie dem Kind den Mund zugehalten hat.")]),
      wahlSchweigen([S(PFANDHERR, "Du schaust auf deine Hände. An dieser Stelle tun sie das alle.")])];
    s.nach = S("", "Er hebt zwei Finger, beinahe wie zum Segen, und im ganzen Gewölbe ducken sich die Flammen. Als sie sich wieder aufrichten, ist der Platz neben der Treppe leer, und in der Dunkelheit dahinter klappert etwas.");
  } else if (nr === 2) {
    s = [S("", "Wieder steht er neben der Treppe, und diesmal musst du zu ihm aufsehen. Im Dorf reicht er dir kaum bis zur Schulter. Hier streift sein Scheitel beinahe die Bögen, und die linke Hand, die aus dem Ärmel hängt, ist schwarz bis über das Gelenk."),
      S(PFANDHERR, "Erschrick nicht, ich bin es nur. Hier unten brauche ich mich nicht so klein zu machen, das ist alles. Oben wollt ihr ja einen, der in die Kanzel passt."),
      S(PFANDHERR, "Einmal ist der Bischof selbst gekommen, weil ihm jemand geschrieben hatte. Er hat von meinem Wein getrunken und die Kerzen gelobt, und zum Abschied hat er mich in den Arm genommen. Als sein Wagen fort war, habe ich mir im Beinhaus zum ersten Mal den Kopf angestoßen."),
      S(PFANDHERR, "Den Mann im grauen Mantel hast du in meinem Buch gefunden, nicht wahr? Verlangt hat er nie etwas von mir. Er ist nur jedes Mal hinten gesessen, wenn wieder etwas geschehen war, und hat genickt, so wie man einem Lehrbuben zunickt.")];
    s[3].wahl = [
      wahlDrohen("„Ihr seid ein Teufel.“", [S(PFANDHERR, "Ach, mein Kind. Einen Teufel hätten sie davongejagt. Ich war der Pfarrer.")]),
      wahlFragen("„Ihr hättet aufhören können.“", [S(PFANDHERR, "Jeden einzelnen Abend. Ich bin wach gelegen und habe mir gedacht, wenn morgen einer fragt, nur ein einziger, dann sage ich ihm alles. Und am Morgen haben sie mir frisches Brot vor die Tür gelegt.")]),
      wahlSchweigen([S(PFANDHERR, "Du bist ein angenehmer Gast. Die meisten, die bis hierher kommen, schreien.")])];
    s.nach = S("", "Er setzt den Hirtenstab auf die Platten, nicht einmal besonders fest. Der Stoß geht dir durch die Knie bis in die Zähne, und ringsum in den Nischen beginnen sich die Knochen zu rühren.");
  } else if (nr === 3) {
    s = [S("", "Er muss sich bücken, um unter dem Bogen zu stehen. Das weiße Chorhemd ist ihm über den Schultern geplatzt, und was darunter zum Vorschein kommt, ist schwarz und glänzt wie nasser Schiefer. Aus der Stirn wachsen ihm zwei Hörner. Nur die Stimme ist dieselbe geblieben, sanft wie am Krankenbett."),
      S(PFANDHERR, "Sieh mich ruhig an, ich geniere mich nicht mehr. Jedes Mal, wenn oben einer weggesehen hat, bin ich hier unten ein Stück gewachsen. Ihr habt mich großgezogen, alle miteinander, und es hat mir dabei an nichts gefehlt."),
      S(PFANDHERR, "Hinter dieser Tür dort hat mich nie jemand gestört. " + (h === 2 ? "Du bist draußen gestanden, Anselm, und hast gewartet, bis ich fertig war mit dem Umkleiden, und Berta hat den Gang gekehrt." : "Der Mesner ist draußen gestanden und hat gewartet, und Berta hat den Gang gekehrt.") + " Und wenn es im Ort einmal unruhig geworden ist, habe ich über die Verleumdung gepredigt. Das hat jedes Mal für ein ganzes Jahr gereicht.")];
    s[2].wahl = [
      wahlDrohen("„Ich hol Euch schon herunter von da oben.“", [S(PFANDHERR, "Dafür wirst du eine Leiter brauchen, mein Kind, und bis du sie geholt hast, bin ich schon wieder ein Stück höher.")]),
      wahlFragen("„Was wird aus Euch, wenn das so weitergeht?“", [S(PFANDHERR, "Was im Vertrag steht. Ganz unten, wo die Schrift so klein wird, dass Abt Severin sie nicht mehr hat lesen mögen. Komm mit hinunter, dann siehst du es.")]),
      wahlSchweigen([S(PFANDHERR, "Selbst hier noch kein Wort. Sie haben dich wirklich gut erzogen.")])];
    s.nach = S("", "Dann lacht er, zum ersten Mal, seit du ihn kennst. Es klingt, als fiele ein Schlüsselbund eine lange Treppe hinunter, und aus den Fugen zwischen den Fliesen kriecht es rot und winzig hervor und reibt sich die Hände.");
  } else {
    s = [S("", "Zuerst hältst du ihn für einen Pfeiler. Dann bewegt sich hoch oben im Dunkeln ein Geweih, und aus einem Gesicht, das sich der Länge nach geöffnet hat, sieht etwas zu dir herunter. Um den Hals trägt es noch ein Stück Stola."),
      S(FINSTER, "Tritt näher, " + je(h, "Schuldner", "Schuldnerin", "Schuldner") + ". Dies ist Unser Gewölbe, und was du an den Ketten hängen siehst, das sind Unsere Pfänder. Für jedes Mal, da oben einer wusste und schwieg, ein Stück. Das Haus ist alt, aber so voll wie unter diesem Pfarrer ist es noch nie gewesen."),
      S(FINSTER, "Er redet noch in Uns, der kleine Mann. Er glaubt, er habe sich des Vertrages bedient. Wir haben ihn nur anprobiert, wie man einen Handschuh anprobiert, und er hat gemeint, ihm werde endlich warm.")];
    if (k > 0) s.push(S(FINSTER, "Auch du hast oben etwas stehen, bei der Frau mit der Kraxe. " + (k === 1 ? "Eine Kerbe, frisch geschnitten." : k + " Kerben, frisch geschnitten.") + " Es ist gleich, bei wem einer Schulden macht. Am Ende kommt jedes Holz in dieses Haus."));
    s[s.length - 1].wahl = [
      wahlDrohen("„Dann reiß ich dir das Haus ein.“", [S(FINSTER, "Das haben schon Äbte versprochen und einmal ein ganzes Heer. Ihre Pfänder hängen dort hinten links.")]),
      wahlFragen("„Was willst du mit neun Kindern?“", [S(FINSTER, "Zinsen. Hollenfurt schuldet Uns sein Schweigen seit dreihundert Jahren, und nichts lässt Leute so gründlich schweigen wie etwas, wofür sie sich schämen.")]),
      wahlSchweigen([S(FINSTER, "Gut. Du kennst den Brauch dieses Hauses.")])];
    s.nach = S("", "Eine Hand legt sich neben dir auf den Boden, breit wie eine Tischplatte, und der Stein darunter bekommt Risse, aus denen es glüht. „Unten“, sagt es, „ist noch Platz.“ Dann reißen ringsum die Fugen auf.");
  }
  if (nr <= 3 && konfrontMoeglich()) s[s.length - 1].wahl.push(konfrontOption(h, null, "treppe"));
  s.push(s.nach);
  return s;
}

// ---- Zur Rede stellen: er antwortet auf das, was man in seinen Raeumen gesehen hat (kammer.js) ----------------------------
var KAMMER_DINGE_OBEN = ["sessel", "tisch", "schrank", "pult", "werktisch", "wand", "mantel", "tuer"];
var KAMMER_DINGE_GEHEIM = ["g_briefe", "g_spiegel", "g_schrank", "g_kratzer"];
// Im Dungeon zaehlt nur, was in DIESEM Abstieg gesehen wurde (zustand.beweiseAlt = Stand beim Betreten, spiel.js):
// sonst bot Ambros nach einem Tod "Ich war in Eurem Zimmer" an, obwohl der neue Raum nie betreten wurde.
// Im Dorf (Gespraech nach dem Laden eines Spielstands) zaehlt alles Gespeicherte.
function beweiseZaehlen() {
  var b = zustand.beweise || {}, alt = zustand.beweiseAlt || {};
  if (zustand.phase !== "dorf") { var neu = {}; for (var k in b) if (b[k] && !alt[k]) neu[k] = true; b = neu; }
  return { oben: KAMMER_DINGE_OBEN.filter(function (k) { return b[k]; }).length,
           geheim: KAMMER_DINGE_GEHEIM.filter(function (k) { return b[k]; }).length, b: b };
}
function konfrontMoeglich() { var n = beweiseZaehlen(); return n.oben + n.geheim > 0; }

function konfrontation(h) {
  var n = beweiseZaehlen(), b = n.b, s = [];
  s.push(S("", "Du zählst ihm auf, was du in seinem Zimmer gefunden hast. Er hört dir zu, wie er immer zuhört, den Kopf ein wenig geneigt und die Hände gefaltet."));
  if (n.oben > 0) s.push(S(PFANDHERR, "Mein Zimmer, ja. Ein Sessel, ein paar Decken, ein Krug Wein. Wer dreißig Jahre lang für andere aufsteht, der darf sich am Abend doch wohl hinsetzen."));
  if (b.pult) s.push(S(PFANDHERR, "Und das Buch auf dem Pult, das ist mein Haushaltsbuch. Frieden ist teuer in so einem kleinen Ort, du glaubst nicht, was der eine kostet und was der andere. Manche haben freilich gar nichts dafür verlangt."));
  if (b.werktisch) s.push(S(PFANDHERR, "Die Post habe ich nur aufgehoben. In Briefen steht so viel Unüberlegtes. Die Leute wären mir dankbar, wenn sie wüssten, was ich ihnen damit alles erspart habe."));
  if (b.schrank) s.push(S(PFANDHERR, "Der leere Haken mit dem Namen? Ich schreibe mir auf, für wen ich bete, sonst vergisst man in meinem Alter die Hälfte. Du hast den Zettel doch hoffentlich nicht verloren."));
  if (b.mantel) s.push(S(PFANDHERR, "Ein Mantel, sagst du. Ein grauer? … Der hängt wieder da?"), S("", "Er wirft einen Blick über die Schulter, nur ganz kurz. Es ist das erste Mal, dass du ihn erschrecken siehst."));
  if (n.geheim > 0) {
    s.push(S("", "Dann nennst du ihm die Tür, und da ändert sich etwas in seinem Gesicht. Das Lächeln ist noch da, aber er hält es jetzt fest, wie man einen Hut festhält, wenn der Wind aufkommt."));
    s.push(S(PFANDHERR, "Dort drin warst du also auch. Die gute Berta und ihre Schlüssel. Ich habe es nie übers Herz gebracht, ihr den zweiten wegzunehmen."));
    if (b.g_kratzer) s.push(S(PFANDHERR, "Der Name an der Wand, ja. Die Margit hat immer so fest aufgedrückt beim Schreiben, in der Schule schon."));
    if (b.g_briefe) s.push(S(PFANDHERR, "Die Briefe hätte ich verbrennen sollen, da hast du recht. Aber wer verbrennt denn etwas, wenn sich ein Kind so viel Mühe mit den Buchstaben gegeben hat?"));
    if (b.g_spiegel) s.push(S(PFANDHERR, "In den Spiegel hast du geschaut? Dann kennt er dich jetzt. Das tut mir leid für dich, und das meine ich ehrlich."));
    s.push(S(PFANDHERR, "Und nun stehst du da und weißt das alles und hörst mir noch immer zu. So haben es die anderen auch gemacht. Es ist erstaunlich, woran man sich gewöhnt."));
    s.push(S("", "Geleugnet hat er nichts, und zugegeben hat er auch nichts. Aber die Hände hat er nicht mehr gefaltet."));
  } else {
    s.push(S(PFANDHERR, "Du siehst ein Zimmer und machst dir eine Geschichte daraus. Das tun die Leute gern im Winter, wenn die Abende lang sind."));
  }
  return s;
}

// ---- Bis er es sagt: vier richtige Antworten hintereinander, dann kann man ihn angreifen -----------------------------------------
// Nur wenn man genug gesehen hat. Jede andere Antwort beendet das Gespraech, ohne dass etwas passiert.
function kannEskalieren() {
  var n = beweiseZaehlen();
  return !zustand.verfolgung && (n.geheim > 0 || n.oben >= 4);
}
function reizEnde(text) { return { antwort: [S(PFANDHERR, text)] }; }
function reizWahl(text, w) { w.text = text; return w; }

function fluchtSeiten(ort) {
  return (ort === "dorf" ?
    [S("", "Der Hieb trifft ihn an der Schulter, und er geht zu Boden wie ein Sack Korn. Dann steht er wieder, viel schneller, als ein Mann in seinem Alter aufstehen kann. Es ist so still auf dem Platz, dass man drüben in der Schmiede den Hammer fallen hört."),
     S(PFANDHERR, "Nicht hier. Nicht vor den Leuten. Wenn du mich haben willst, dann hol mich dort, wo ich zu Hause bin."),
     S("", "Und er läuft. Den Rock bis zu den Knien hochgezogen läuft er quer über den Platz und in die Kirche, und drinnen fällt der Riegel. Bis du die Tür aufgebrochen hast, ist niemand mehr da. Hinter dem Altar steht eine Falltür offen, und von unten riecht es nach kaltem Wachs.")] :
    [S("", "Der Hieb trifft ihn an der Schulter, und er taumelt rückwärts die ersten Stufen hinunter."),
     S(PFANDHERR, "So also. Dann komm mir nach, wenn du dich traust. Dort unten habe ich viel Platz."),
     S("", "Er verschwindet in der Tiefe, und du hörst seine Schritte noch eine ganze Weile. Mit jeder Stufe klingen sie schwerer.")])
    .concat([S("", "Von jetzt an wartet er an jeder Treppe auf dich, und er wartet dort nicht mehr zum Reden.")]);
}

function reizKette(h, ort) {
  var b = beweiseZaehlen().b, person = HELDEN[h].person;
  var beleg = b.g_kratzer ? "„Sie hat es in die Wand geschrieben. Ich hab es gesagt, steht dort.“" :
              (b.g_briefe ? "„Die Kinder haben Briefe geschrieben. Ihr habt sie alle noch.“" :
              (b.pult ? "„In Eurem Buch steht, was das Schweigen gekostet hat.“" : "„In Eurem Schrank hängen ihre Namen.“"));
  var r1 = S(PFANDHERR, "Mit Zetteln kommst du also und mit alten Möbeln und willst mir sagen, was ich bin. Dann sag es. Ich höre dir zu, das habe ich schließlich gelernt.");
  var r2 = S("", "Seine Stimme ist so sanft wie zuvor. Aber bei dem Namen hat er an dir vorbeigesehen.");
  var r3 = S("", "Das Lächeln ist noch da. Er scheint nur nicht mehr zu wissen, wofür er es aufgesetzt hat.");
  var r4 = S("", "Er sagt das in demselben Ton, in dem andere erzählen, welches Huhn sie für den Sonntag ausgesucht haben.");
  var r5 = S("", "In dir ist kein Wort mehr übrig.");
  r1.wahl = [
    reizWahl("„Margit hat die Wahrheit gesagt.“", { antwort: [
      S(PFANDHERR, "Die Margit hat eine lebhafte Einbildung gehabt, schon als kleines Mädchen. So habe ich es ihrer Mutter erklärt und dem Abt und der alten Agnes, und genickt haben sie alle drei. Du hättest sehen sollen, wie erleichtert sie waren."), r2] }),
    reizWahl("„Ich glaube Euch kein Wort.“", reizEnde("Das steht dir frei. Den Glauben habe ich noch keinem weggenommen, den verlieren die Leute immer selbst.")),
    reizWahl("(Du sagst nichts.)", reizEnde("Dann sind wir ja fertig miteinander. Grüß mir die Nachbarn."))
  ];
  r2.wahl = [
    reizWahl("„Der Bischof wird davon erfahren.“", reizEnde("Der Bischof hat fünf Briefe darüber in einer Lade liegen. Schreib ihm nur den sechsten, er freut sich immer über eine schöne Schrift.")),
    reizWahl(beleg, { antwort: [
      S(PFANDHERR, "Ach, Geschriebenes. Geschrieben ist so vieles auf der Welt. Es muss nur auch einer lesen wollen, und in diesem Dorf hat nie einer lesen wollen."), r3] }),
    reizWahl("„Vielleicht habe ich mich geirrt.“", reizEnde("Das wäre ein Segen, für uns beide."))
  ];
  r3.wahl = [
    reizWahl("„Ihr widert mich an.“", reizEnde("Das sagen sie manchmal, und am Sonntag darauf küssen sie mir wieder die Hand. Ich trage es keinem nach.")),
    reizWahl("„Und was habt Ihr mit " + person + " vor?“", { antwort: [
      S(PFANDHERR, "Mit " + person + "? Was im Vertrag steht. Ich habe mir das ja nicht ausgesucht. Nun, das ist nicht ganz richtig. Den Namen habe ich mir schon ausgesucht."), r4] }),
    reizWahl("(Du drehst dich um und gehst.)", { antwort: [S("", "Er sieht dir nach, und du spürst es noch lange zwischen den Schultern.")] })
  ];
  r4.wahl = [
    reizWahl("„Dafür kommt Ihr vor den Richter.“", reizEnde("Vor welchen denn? Der in Aldrich trinkt meinen Wein, und in Hollenfurt bin ich es selber.")),
    reizWahl("(Du sagst nichts.)", reizEnde("So ist es vernünftig. Geh heim, mein Kind.")),
    reizWahl("„Sagt es. Ein einziges Mal. Sagt, dass Margit nicht gelogen hat.“", { antwort: [
      S("", "Er sieht dich lange an, und dann fällt etwas von ihm ab, ganz ohne Eile, so wie man am Abend die Schuhe abstreift. Vor dir steht ein alter Mann, der nichts mehr vorspielen muss."),
      S(PFANDHERR, "Sie hat nicht gelogen. Kein Wort davon ist gelogen gewesen, bei ihr nicht, bei denen vor ihr nicht und auch bei denen nicht, die nach ihr gekommen sind. Bestritten habe ich es übrigens nie. Es hat mich nur nie jemand gefragt."),
      S(PFANDHERR, "Und leid tut es mir nicht. Ich habe darauf gewartet, dass es mir einmal leidtut, viele Jahre lang, und irgendwann habe ich das Warten aufgegeben. Jetzt weißt du es. Jetzt bist du auch " + je(h, "einer", "eine", "einer") + " von denen, die es wissen."),
      r5] })
  ];
  r5.wahl = [
    reizWahl("(Du gehst, solange du noch gehen kannst.)", { antwort: [
      S("", "Du gehst. „Du kommst wieder“, ruft er dir nach, und es klingt beinahe herzlich. „Sie kommen alle wieder.“")] }),
    reizWahl("(Du schlägst zu.)", { antwort: fluchtSeiten(ort), schluss: true, statt: function () {
      zustand.verfolgung = true; zustand.konfrontiert = (zustand.konfrontiert || 0) + 1; ambrosWeg(zustand); spielSpeichern(); } })
  ];
  return [r1];
}

// Eine Auswahlzeile fuer das Gespraech; folge = Funktion, die nach der Antwort weitere Seiten liefert.
// ort ("dorf" | "treppe"): dort kann das Gespraech bis zum Schlag fuehren (nicht im Finale).
function konfrontOption(h, folge, ort) {
  var n = beweiseZaehlen();
  return { text: n.geheim > 0 ? "„Ich war hinter der Tür in Eurem Zimmer.“" : "„Ich war in Eurem Zimmer.“", flag: "konfrontieren",
           antwort: konfrontation(h).concat(folge ? folge() : [], ort && kannEskalieren() ? reizKette(h, ort) : []),
           fertig: function () { zustand.konfrontiert = (zustand.konfrontiert || 0) + 1; spielSpeichern(); } };
}

// ---- Die Verfolgung: nach dem Schlag wartet er an jeder Treppe zum Kampf, jedes Mal groesser --------------------------------
function verfolgerVor(n, h) { var s = verfolgerSeiten(n, h); return kennt("jagd" + n) ? s.slice(-1) : s; }      // beim zweiten Mal nur noch das, was er sagt
function verfolgerSeiten(n, h) {
  if (n === 1) return [
    S("", "Er steht neben der Treppe, und das Chorhemd hängt ihm in Fetzen von den Schultern. Die Hände versteckt er nicht mehr im Ärmel, und den Hirtenstab hält er jetzt wie einer, der damit zuschlagen will."),
    S(PFANDHERR, "Das Dorf hat einunddreißig Jahre Zeit gehabt, mich zu fragen, und du schlägst nach einer Woche zu. Ich habe dich unterschätzt, mein Kind.")];
  if (n === 2) return [
    S("", "Im Beinhaus reicht er mit dem Scheitel schon an die Bögen. Seine Haut hat die Farbe von altem Blei angenommen, und das eine Auge leuchtet violett, als brenne dahinter eine Kerze."),
    S(PFANDHERR, "Weh tut es schon, das will ich gar nicht leugnen. Aber mit jeder Stufe tut es weniger weh. Ich habe ja nicht gewusst, wie tief ich mich oben habe bücken müssen.")];
  if (n === 3) return [
    S("", "Er kauert über der Treppe, weil er aufrecht nicht mehr unter das Gewölbe passt. Aus der Stirn wachsen ihm Hörner, und was von seinem Gesicht übrig ist, hält er mit einer Hand fest wie eine Maske, die verrutscht."),
    S(PFANDHERR, "Schau nur, wie groß ihr mich gemacht habt. Bei jeder Tür, die oben leise zugegangen ist, habe ich hier unten gespürt, wie es in den Schultern zieht, und leise zumachen, das könnt ihr in Hollenfurt.")];
  return [
    S("", "Zwischen den Ketten richtet es sich auf, höher als die Pfeiler, und wo das Gesicht war, klafft ein Spalt vom Kinn bis zur Stirn. Um den Hals hängt noch ein Stück Stola. Es spricht mit zwei Stimmen zugleich, und die sanfte ist die leisere."),
    S(FINSTER, "Du hast den kleinen Mann durch sein ganzes Haus gejagt, und nun stehst du in Unserem. Was du an den Ketten siehst, sind Unsere Pfänder. Eine davon ist noch frei.")];
}
function verfolgerFlucht(n, h) {
  if (n === 1) return [
    S(PFANDHERR, "Genug. Die Kraft hast du, das sehe ich. Aber komm nur weiter herunter, dort bin ich größer."),
    S("", "Er springt in den Schacht, und auf den Stufen bleibt etwas Schwarzes zurück, das nicht trocknen will.")];
  if (n === 2) return [
    S(PFANDHERR, "Hinunter. Nur hinunter. Dort wird es leichter."),
    S("", "Er lässt sich einfach fallen. Du hörst ihn unten aufschlagen, schwerer als jeder Mensch, und dann hörst du, wie er aufsteht und weitergeht.")];
  if (n === 3) return [
    S(PFANDHERR, "Noch ein einziges Stockwerk. Ganz unten brauche ich das Gesicht nicht mehr."),
    S("", "Er lässt die Hand sinken, und du bist froh, dass es zu dunkel ist, um genau hinzusehen. Dann gibt der Boden unter ihm nach.")];
  return [
    S(FINSTER, "In die Kammer. Dort wird abgerechnet."),
    S("", "Es stürzt in den Schacht unter der Treppe, und aus der Tiefe kommt ein warmes Licht herauf, wie von Kerzen.")];
}

// ---- Die Kammer der Kerzen: das Gespraech vor dem Kampf ------------------------------------------------------------------------
var ENDE_ANFANG = [
  S("", "Die letzte Kammer ist rund und so still, dass du die Dochte knistern hörst. Neun Kerzen stehen im Kreis, jede in ihrem Glas, und unter jeder ist mit Kreide ein Name auf den Stein geschrieben.")
];
var ENDE_HELD_FUND = [
  S("", "Elsas Kerze erkennst du, noch ehe du den Namen gelesen hast. Das Holzpferd steht daneben, mit dem Kopf zur Tür. So stellt sie es jeden Abend hin, damit es hinausfindet, wenn es muss."),
  S("", "Die Kerze von Jonas erkennst du, noch ehe du den Namen gelesen hast. Sie steht schief. Jemand hat versucht, sie geradezurücken, und hat es dann aufgegeben."),
  S("", "Lenes Kerze erkennst du, noch ehe du den Namen gelesen hast. Die Flamme zittert in einem Takt, den du kennst. Es ist eines von deinen Liedern, und es ist noch immer falsch.")
];
// Er greift auf, was du ihm in den Gespraechen gezeigt hast.
function haltungsZeile() {
  var n = { drohen: 0, fragen: 0, schweigen: 0, konfrontieren: 0 }, w = zustand.wahlen || [], best = "fragen", i;
  for (i = 0; i < w.length; i++) n[w[i]]++;
  for (var k in n) if (n[k] > n[best]) best = k;
  if (best === "drohen") return S(PFANDHERR, "Gedroht hast du mir, jedes Mal, wenn wir uns begegnet sind. Das ist ehrlich, und es ist mehr, als die anderen in einunddreißig Jahren zuwege gebracht haben.");
  if (best === "konfrontieren") return S(PFANDHERR, "Du hast mir gezeigt, was du gefunden hast, eins nach dem anderen. Das hat wehgetan. Ich hätte nicht gedacht, dass an mir noch etwas ist, das wehtun kann.");
  if (best === "schweigen") return S(PFANDHERR, "Geschwiegen hast du, jedes Mal, wenn wir uns begegnet sind. Ich habe mich gleich wie daheim gefühlt bei dir.");
  return S(PFANDHERR, "Gefragt hast du mich, immer wieder gefragt. Weißt du, dass ich auf so jemanden einmal gewartet habe? Ganze Nächte lang. Damals hätte ich dir noch geantwortet.");
}
// Wer oben redet, nimmt ihm Kraft; wer Schulden hat, gibt sie ihm. Er spuert beides.
function zeugenZeile() {
  var n = zeugenZahl();
  if (n >= 5) return [S(PFANDHERR, "Im Dorf reden sie, alle durcheinander, ich höre es bis hier herunter. Heute früh habe ich mich gestreckt und bin nicht mehr an die Decke gekommen. Sag ihnen, sie sollen still sein. Sag ihnen das, bitte.")];
  if (n >= 1) return [S(PFANDHERR, "Dort oben redet jemand. Es zieht, seit im Dorf " + (n === 1 ? "einer" : "ein paar von ihnen") + " den Mund aufgemacht " + (n === 1 ? "hat" : "haben") + ", und mir ist kalt geworden davon. Du hast ihnen doch nicht etwa zugeredet?")];
  return [];
}
function angebotSeite(h, nochmal) {
  var person = HELDEN[h].person;
  var angebot = S(PFANDHERR, nochmal ?
    "Nun gut. Das Angebot gilt noch. Nimm " + person + " bei der Hand und geh, oder bleib und lass es uns zu Ende bringen." :
    "Ich mache dir denselben Vorschlag, den ich noch jedem gemacht habe. Nimm " + person + " bei der Hand und geh heim, und sprich nie davon. Das Dorf wird dir dankbar sein. Oder du bestehst darauf, dass ich es oben am Brunnen sage, vor allen Leuten. Dann kommst du nur an mir vorbei, und ich verspreche dir, dass ich dabei nicht so klein bleibe.");
  angebot.wahl = [
    { text: "„Ich nehme " + person + " mit. Und ich rede nicht davon.“", antwort: function () { return endeSchweigen(h); }, statt: endeZeigen },
    { text: "„Gib " + person + " heraus. Und dann sagst du es allen.“", antwort: [S(PFANDHERR, "Du sagst ja du zu mir. Das hat hier unten noch keiner getan. Schade um dich, wirklich schade.")] }
  ];
  if (!nochmal && konfrontMoeglich()) angebot.wahl.push(konfrontOption(h, function () { return [angebotSeite(h, true)]; }));
  return angebot;
}
function kammerVor(h) {
  if (kennt("kammer")) return [
    S("", "Neun Kerzen brennen im Kreis, und in der Mitte kniet er, als wärst du nur eben vor die Tür gegangen. " +
      je(h, "Das Holzpferd steht noch immer neben Elsas Glas.", "Die Kerze von Jonas steht noch immer schief.", "Lenes Flamme zittert noch immer im Takt von deinem Lied.")),
    S(PFANDHERR, "Da bist du ja wieder. Im Dorf hat es geheißen, dich hätten sie schon begraben, und ich habe gesagt, wartet es nur ab.")
  ].concat(zeugenZeile(), [angebotSeite(h, true)]);
  return ENDE_ANFANG.concat([ENDE_HELD_FUND[h]], [
    S("", "In der Mitte steht nichts von dem, wovor du dich den ganzen Weg gefürchtet hast. Da kniet ein alter Mann im weißen Chorhemd, kleiner als du, und kratzt mit dem Daumennagel einen Wachsfleck vom Boden."),
    S(PFANDHERR, "Grüß Gott. Du bist früher da, als ich dachte, ich habe noch gar nicht aufgeräumt. Und verzeih den Auftritt dort oben. Man lässt sich hinreißen, wenn endlich einmal jemand hinschaut."),
    haltungsZeile()], zeugenZeile(), [
    S(PFANDHERR, "Einunddreißig Jahre bin ich für dieses Dorf aufgestanden, bei jedem Wetter und zu jeder Stunde. Wer so lange gibt, dem steht am Ende auch etwas zu. Gesagt habt ihr mir das nie, aber bestritten habt ihr es mir auch nicht."),
    S(SCHATTEN, "Er war mein Bester, das darf ich wohl sagen. Geholfen habe ich ihm nie, und gehindert habe ich ihn auch nicht. Ich war bloß neugierig, wie weit ein guter Mann geht, wenn ihn keiner aufhält."),
    angebotSeite(h, false)]);
}
function kammerVorVerfolgt(h) {
  var person = HELDEN[h].person;
  if (kennt("kammer")) return [
    S("", "Neun Kerzen brennen im Kreis. In der Mitte steht er und atmet schwer, und wo das Gewand aufgerissen ist, glüht es."),
    S(PFANDHERR, "Also noch einmal. Meinetwegen, ich habe hier unten nichts anderes vor.")].concat(zeugenZeile());
  return ENDE_ANFANG.concat([ENDE_HELD_FUND[h],
    S("", "In der Mitte steht er, und er gibt sich keine Mühe mehr, wie ein alter Mann auszusehen. Das Gewand hängt in Fetzen an ihm herunter, und was darunter ist, atmet.")], zeugenZeile(), [
    S(PFANDHERR, "Durch jedes Stockwerk hast du mich gejagt, und in jedem habe ich etwas liegen lassen, die Haut, die Hände, das Gesicht. Du müsstest müde sein. Bist du nicht müde?"),
    S(PFANDHERR, "Dann hol dir " + person + ", wenn du kannst. Hier unten geniert sich keiner mehr.")]);
}

// ---- Wenn er sich verwandelt (Textfeld ueber dem Spielbild) ------------------------------------------------------------------------
function phaseSeiten(stufe) {
  var k = zustand.kerben || 0;
  if (stufe === 2) return [
    S("", "Er lächelt noch, aber das Lächeln hält nicht mehr am Gesicht. Es rutscht, und mit ihm rutscht das Chorhemd, das vom Kragen bis zum Saum aufreißt. Was darunter zum Vorschein kommt, hat in keinem Menschen Platz."),
    S(PFANDHERR, "Einen Heiligen habt ihr gewollt. Weißt du, wie schwer so ein Gewand ist? Ich habe es für euch getragen, Sommer und Winter, und jetzt ist mir warm.")];
  var s = [
    S("", "Der Boden geht auf mit einem Laut wie brechendes Eis, und es richtet sich auf, höher und immer noch höher, bis in seinem Geweih neun Flammen brennen. In den Gläsern ringsum ist es dunkel geworden."),
    S(FINSTER, "Nun stehst du vor dem Herrn des Hauses. Erzähl ihnen oben, was du gesehen hast, wenn du kannst. Angezeigt hat Uns noch keiner.")];
  if (aufgabe("gegenholz") === "fertig") s.push(S("", "Es greift neben sich, dorthin, wo sein Kerbholz hängen müsste, und die Klaue schließt sich um nichts."));
  var wer = je(HELD, "Schuldner", "Schuldnerin", "Schuldner");
  if (k > 0) s.push(S(FINSTER, k === 1 ? "Und du, " + wer + ", hast noch eine Kerbe offen. Wir nehmen sie heute." : "Und du, " + wer + ", hast noch " + k + " Kerben offen. Wir nehmen sie heute, alle " + (k === 2 ? "zwei" : k) + "."));
  return s;
}
