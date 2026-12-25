// ambros.js — alles, was Pfarrer Ambros Wendel sagt: im Dorf, an den vier Treppen, wenn man ihn zur Rede stellt,
// auf der Flucht und in der Kammer der Kerzen. Wie er aussieht und kaempft: boss.js, gl_figuren.js, bossgrafik.js.
//
// Er waechst: Jedes Mal, wenn oben einer weggesehen hat, ist er unten ein Stueck groesser geworden. Im Dorf ist er
// ein alter Mann, an der vierten Treppe reicht sein Geweih ins Dunkel, und in der Kammer zieht er das alte Gesicht
// noch einmal an. Umgekehrt nimmt ihm jeder, der redet (zeugenZahl, aufgaben.js), etwas von seiner Kraft.
//
// Seine Sprache: freundlich, leise, kurze Saetze. Er droht nie und streitet nie; gerade das ist unheimlich. Als Pfandherr sagt er
// "Wir" und redet kalt und knapp. Er gibt am Ende zu, dass Margit die Wahrheit gesagt hat. Mehr wird nicht ausgesprochen.

// ---- Antworten, die sein Gespraech im Finale faerben (drohen / fragen / schweigen, siehe haltungsZeile) ---------------
function wahlDrohen(text, antwort) { return { text: text, flag: "drohen", antwort: antwort }; }
function wahlFragen(text, antwort) { return { text: text, flag: "fragen", antwort: antwort }; }
function wahlSchweigen(antwort) { return { text: "(Du sagst nichts.)", flag: "schweigen", antwort: antwort }; }

// ---- Im Dorf -----------------------------------------------------------------------------------------------------------
var AMBROS_DORF_ERST = [
  S(PFANDHERR, "Grüß Gott, Garrick. Du kommst wegen der Elsa. Das ist recht so, ein Vater soll kommen. Mach dir keine Sorgen. Sie sitzt im Warmen, und allein ist sie auch nicht."),
  S(PFANDHERR, "Grüß Gott, Mara. Schon zurück von der Jagd? Der Jonas hat viel von dir erzählt. Er war ja so oft allein, der Bub. Du brauchst dir keine Vorwürfe zu machen. Ich hatte immer Zeit für ihn."),
  S(PFANDHERR, "Anselm, mein Guter. Seit dreißig Jahren reichst du mir das Gewand. Und in dreißig Jahren hast du kein Wort über das gesagt, was du gesehen hast. Das habe ich immer an dir geschätzt. Du wirst doch jetzt nicht damit anfangen?")
];
function ambrosDorf(h) {
  if (zustand.ambrosGesprochen) return (zustand.tiefste || 0) >= 2 ? [
    S(PFANDHERR, "Du siehst müde aus, mein Kind. Hast du dort unten jemanden getroffen, den du kennst? Nein? Dann war es wohl der Weihrauch."),
    S("", "Er lächelt. Er ist ein alter Mann und reicht dir gerade bis zur Schulter. Sein Schatten geht über den ganzen Platz. Der Schatten hat ein Geweih.")] :
    [S(PFANDHERR, "Geh nur hinunter, das Tor ist offen. Und pass auf den Stufen auf. Es sind schon so viele vor dir hinuntergegangen.")];
  zustand.ambrosGesprochen = true;
  var frage = S(PFANDHERR, "Die Waffe brauchst du hier nicht. Das Tor ist offen, es war nie zugesperrt. In einunddreißig Jahren hätte jeder nachsehen können. Es ist nur keiner gekommen.");
  frage.wahl = [
    wahlDrohen("„Ich bring Euch um, Pfaffe.“", [S(PFANDHERR, "Das hat mir schon mancher gesagt, meistens nach dem dritten Krug. Am Sonntag darauf ist er wieder in seiner Bank gesessen.")]),
    wahlFragen("„Was habt Ihr mit den Kindern gemacht?“", [S(PFANDHERR, "Zugehört habe ich ihnen. Ihr hattet ja nie Zeit. Und verboten hat mir keiner etwas. Frag den Prior. Frag den Bischof.")]),
    wahlSchweigen([S(PFANDHERR, "So ist es recht. Schweigen könnt ihr hier alle gut. Davon lebe ich seit einunddreißig Jahren.")])
  ];
  if (konfrontMoeglich()) frage.wahl.push(konfrontOption(h, null, "dorf"));
  return [AMBROS_DORF_ERST[h], frage];
}

// ---- Begegnungen an den Treppen: jedes Mal groesser. Die letzte Seite kuendigt an, was danach geschieht (boss.js machtprobe) ----
// Beim zweiten Mal (nach einem Tod) macht er es kurz: kennt("treppe1") bis kennt("treppe4"), spiel.js merkt es sich.
function wiederSeiten(nr, h) {
  var s = [[
    S("", "Er steht wieder neben der Treppe und hat die Hände gefaltet. Sein Schatten ist größer als beim letzten Mal."),
    S(PFANDHERR, "Noch einmal die vielen Stufen? Das freut mich. Die meisten kommen nur einmal.")
  ], [S(PFANDHERR, "Schon wieder da? Im Dorf haben sie gesagt, du bist tot. So schnell geht das nicht, habe ich gesagt.")],
     [S(PFANDHERR, "Du gibst nicht auf. Das bin ich von euch gar nicht gewohnt.")],
     [S(FINSTER, "Da ist es wieder, das Menschlein. Dein Platz an der Kette ist noch frei.")]][nr - 1];
  if (nr <= 3 && konfrontMoeglich()) s[s.length - 1].wahl = [{ text: "(Du lässt ihn reden und gehst weiter.)", antwort: [] }, konfrontOption(h, null, "treppe")];
  s.push(S("", ["Er hebt zwei Finger, und alle Kerzen werden klein.",
    "Er stößt den Hirtenstab auf den Boden, und in den Nischen bewegen sich die Knochen.",
    "Er lacht. Aus den Ritzen im Boden kriecht etwas Rotes.",
    "Eine Hand legt sich auf den Boden, und der Stein darunter glüht."][nr - 1]));
  return s;
}
function begegnungSeiten(nr, h) {
  if (h === undefined) h = HELD;
  if (nr <= 3 && !zustand.verfolgung) { var su = suppeSatz(); if (su.length) { var l = begegnungSeiten(nr, h); l.splice(1, 0, su[0]); return l; } }      // was er zu Hause hingestellt hat (dorfleben.js)
  if (kennt("treppe" + nr)) return wiederSeiten(nr, h);
  var s, k = zustand.kerben || 0;
  if (nr === 1) {
    s = [S("", "Neben der Treppe steht Pfarrer Ambros. Er hat die Hände gefaltet, als hätte er auf dich gewartet. Im Staub unter seinen Schuhen ist kein Abdruck. Die Kerzen brennen hinter ihm, und sein Schatten fällt trotzdem nach hinten."),
      S(PFANDHERR, "Du liest, was hier herumliegt. Das freut mich. Versteckt habe ich nie etwas. Es ist nur keiner nachschauen gekommen."),
      S(PFANDHERR, "Die Margit hat auch gern gelesen. Bei meiner Grabrede hat das halbe Dorf geweint. Nachher haben sie mir alle die Hand gegeben. Auch die, denen sie vorher etwas erzählen wollte.")];
    s[2].wahl = [
      wahlDrohen("„Ihr habt sie auf dem Gewissen.“", [S(PFANDHERR, "Das Wasser hat sie geholt. Und ihr habt alle zugeschaut, wie sie immer stiller geworden ist. Soll ich dir sagen, wer am nächsten dran war?")]),
      wahlFragen("„Was wollte sie ihnen erzählen?“", [S(PFANDHERR, "Siehst du, jetzt fragst du. Fünfzehn Jahre zu spät. Geh zur alten Agnes. Frag sie, warum sie dem Kind den Mund zugehalten hat.")]),
      wahlSchweigen([S(PFANDHERR, "Du schaust auf deine Hände. Das machen sie alle an dieser Stelle.")])];
    s.nach = S("", "Er hebt zwei Finger, und alle Kerzen werden klein. Als sie wieder hell brennen, ist er weg. Dort, wo er gestanden ist, klappert etwas im Dunkeln.");
  } else if (nr === 2) {
    s = [S("", "Wieder steht er neben der Treppe. Im Dorf reicht er dir bis zur Schulter. Hier musst du zu ihm aufschauen. Seine linke Hand ist schwarz, bis über das Gelenk."),
      S(PFANDHERR, "Erschrick nicht, ich bin es nur. Hier unten muss ich mich nicht so klein machen."),
      S(PFANDHERR, "Einmal war der Bischof selber da, weil ihm jemand geschrieben hatte. Er hat meinen Wein getrunken und mich zum Abschied umarmt. Am selben Abend habe ich mir hier unten zum ersten Mal den Kopf angestoßen."),
      S(PFANDHERR, "Und der Mann im grauen Mantel? Der hat nie etwas von mir verlangt. Er sitzt nur hinten und nickt.")];
    s[3].wahl = [
      wahlDrohen("„Ihr seid ein Teufel.“", [S(PFANDHERR, "Ach, mein Kind. Einen Teufel hätten sie davongejagt. Ich war der Pfarrer.")]),
      wahlFragen("„Ihr hättet aufhören können.“", [S(PFANDHERR, "Jeden Abend. Ich habe mir gedacht: Wenn mich morgen einer fragt, nur ein Einziger, dann sage ich ihm alles. Und am Morgen stand frisches Brot vor meiner Tür.")]),
      wahlSchweigen([S(PFANDHERR, "Du bist ein angenehmer Gast. Die meisten schreien, wenn sie bis hierher kommen.")])];
    s.nach = S("", "Er stößt den Hirtenstab auf den Boden, gar nicht fest. Du spürst es bis in die Zähne. In den Nischen fangen die Knochen an, sich zu bewegen.");
  } else if (nr === 3) {
    s = [S("", "Er muss sich bücken, damit er unter den Bogen passt. Das weiße Hemd ist an den Schultern aufgeplatzt, und darunter ist er schwarz. Aus der Stirn wachsen ihm zwei Hörner. Nur die Stimme ist noch dieselbe."),
      S(PFANDHERR, "Schau mich ruhig an. Jedes Mal, wenn oben einer weggesehen hat, bin ich hier unten ein Stück gewachsen. Ihr habt mich großgezogen. Alle miteinander."),
      S(PFANDHERR, "Hinter dieser Tür dort hat mich nie jemand gestört. " + (h === 2 ? "Du bist draußen gestanden, Anselm, und hast gewartet." : "Der Mesner ist draußen gestanden und hat gewartet.") + " Berta hat den Gang gekehrt. Und wenn im Dorf doch einmal geredet wurde, habe ich über die Verleumdung gepredigt. Dann war wieder ein Jahr Ruhe.")];
    s[2].wahl = [
      wahlDrohen("„Ich hol Euch schon herunter von da oben.“", [S(PFANDHERR, "Da brauchst du eine Leiter, mein Kind. Und bis du sie geholt hast, bin ich wieder größer.")]),
      wahlFragen("„Was wird aus Euch, wenn das so weitergeht?“", [S(PFANDHERR, "Das steht im Vertrag, ganz unten, wo die Schrift klein wird. Komm mit hinunter, dann siehst du es.")]),
      wahlSchweigen([S(PFANDHERR, "Nicht einmal hier sagst du etwas. Sie haben dich gut erzogen.")])];
    s.nach = S("", "Dann lacht er, zum ersten Mal, seit du ihn kennst. Aus den Ritzen zwischen den Fliesen kriecht etwas Kleines, Rotes. Dann noch eins. Dann viele.");
  } else {
    s = [S("", "Zuerst hältst du ihn für einen Pfeiler. Dann bewegt sich oben im Dunkeln ein Geweih. Das Gesicht ist der Länge nach aufgerissen, und von innen schaut dich etwas an. Um den Hals hängt noch ein Stück Stola."),
      S(FINSTER, "Komm näher, " + je(h, "Schuldner", "Schuldnerin", "Schuldner") + ". Das ist Unser Haus. An den Ketten hängen Unsere Pfänder. Jedes Mal, wenn oben einer etwas gewusst und nichts gesagt hat, ist eins dazugekommen. So voll wie jetzt war es noch nie."),
      S(FINSTER, "Der kleine Mann redet noch in Uns. Er glaubt, er hat den Vertrag benützt. Wir haben ihn nur angezogen. Wie einen Handschuh.")];
    if (k > 0) s.push(S(FINSTER, "Du hast auch Schulden, oben bei der Frau mit der Kraxe. " + (k === 1 ? "Eine Kerbe." : k + " Kerben.") + " Es ist gleich, bei wem. Am Ende kommt alles zu Uns."));
    s[s.length - 1].wahl = [
      wahlDrohen("„Dann reiß ich dir das Haus ein.“", [S(FINSTER, "Das haben schon andere gesagt. Sie hängen dort hinten links.")]),
      wahlFragen("„Was willst du mit neun Kindern?“", [S(FINSTER, "Das sind die Zinsen. Hollenfurt schweigt seit dreihundert Jahren. Und wer sich schämt, der schweigt am längsten.")]),
      wahlSchweigen([S(FINSTER, "Gut. Du weißt, wie man sich hier benimmt.")])];
    s.nach = S("", "Neben dir legt sich eine Hand auf den Boden, so breit wie ein Tisch. Der Stein darunter reißt auf und glüht. „Unten“, sagt es, „ist noch Platz.“");
  }
  if (nr <= 3 && konfrontMoeglich()) s[s.length - 1].wahl.push(konfrontOption(h, null, "treppe"));
  s.push(s.nach);
  return s;
}

// ---- Zur Rede stellen: er antwortet auf das, was man in seinen Raeumen gesehen hat (kammer.js) ----------------------------
var KAMMER_DINGE_OBEN = ["sessel", "tisch", "schrank", "pult", "werktisch", "wand", "mantel", "tuer", "klappe"];
var KAMMER_DINGE_GEHEIM = ["g_briefe", "g_spiegel", "g_schrank", "g_kratzer"];
var KAMMER_DINGE_KELLER = ["k_riemen", "k_bank", "k_wanne", "k_loch"];
// Im Dungeon zaehlt nur, was in DIESEM Abstieg gesehen wurde (zustand.beweiseAlt = Stand beim Betreten, spiel.js):
// sonst bot Ambros nach einem Tod "Ich war in Eurem Zimmer" an, obwohl der neue Raum nie betreten wurde.
// Im Dorf (Gespraech nach dem Laden eines Spielstands) zaehlt alles Gespeicherte.
function beweiseZaehlen() {
  var b = zustand.beweise || {}, alt = zustand.beweiseAlt || {};
  if (zustand.phase !== "dorf") { var neu = {}; for (var k in b) if (b[k] && !alt[k]) neu[k] = true; b = neu; }
  function wieViele(liste) { return liste.filter(function (k) { return b[k]; }).length; }
  return { oben: wieViele(KAMMER_DINGE_OBEN), geheim: wieViele(KAMMER_DINGE_GEHEIM), keller: wieViele(KAMMER_DINGE_KELLER), b: b };
}
function konfrontMoeglich() { var n = beweiseZaehlen(); return n.oben + n.geheim + n.keller > 0; }

// Zu jedem Raum sagt er einen Satz und dazu etwas zu einem oder zwei Dingen, die man dort gesehen hat: zuerst zu denen, ueber die man noch
// nicht geredet hat. So bleibt es kurz, und beim naechsten Mal sagt er etwas anderes.
var AMBROS_ZU = {
  oben: [
    ["mantel", S(PFANDHERR, "Ein Mantel, sagst du. Ein grauer? … Der hängt wieder da?"), S("", "Er schaut kurz über die Schulter. Zum ersten Mal siehst du, dass er Angst hat.")],
    ["pult", S(PFANDHERR, "Das Buch auf dem Pult, das sind meine Ausgaben. Du glaubst nicht, was es kostet, damit die Leute Ruhe geben. Manche haben gar nichts verlangt.")],
    ["schrank", S(PFANDHERR, "Der leere Haken mit dem Namen? Ich schreibe mir auf, für wen ich bete. Hast du den Zettel noch? Den brauche ich wieder.")],
    ["werktisch", S(PFANDHERR, "Die Briefe habe ich nur aufgehoben. Die Leute schreiben so viel, wenn sie aufgeregt sind. Hinterher tut es ihnen leid.")]],
  keller: [
    ["k_riemen", S(PFANDHERR, "Den Ring hebe ich für seine Frau auf. Sie fragt jeden Sonntag, ob ich etwas von ihm gehört habe.")],
    ["k_bank", S(PFANDHERR, "Der Bote war stur. Aber am dritten Abend ist ihm eingefallen, dass er sich alles nur ausgedacht hat.")],
    ["k_wanne", S(PFANDHERR, "Beim Fuhrmann hat ein Vaterunser gereicht. Den Rest habe ich für ihn fertig gebetet.")]],
  geheim: [
    ["g_kratzer", S(PFANDHERR, "Der Name an der Wand, ja. Die Margit hat immer so fest aufgedrückt beim Schreiben.")],
    ["g_spiegel", S(PFANDHERR, "Du hast in den Spiegel geschaut? Dann kennt er dich jetzt. Das tut mir leid für dich.")],
    ["g_briefe", S(PFANDHERR, "Die Briefe hätte ich verbrennen sollen. Aber sie haben sich solche Mühe gegeben mit den Buchstaben.")]]
};
function ambrosZu(raum, b, wieViele) {
  var da = AMBROS_ZU[raum].filter(function (q) { return b[q[0]]; }), neu = da.filter(function (q) { return !kennt("zu_" + q[0]); });
  return (neu.length ? neu : da).slice(0, wieViele).reduce(function (a, q) { merken("zu_" + q[0]); return a.concat(q.slice(1)); }, []);
}
function konfrontation(h) {
  var n = beweiseZaehlen(), b = n.b, nur = (n.oben > 0) + (n.keller > 0) + (n.geheim > 0) === 1 ? 2 : 1, s = [];
  s.push(S("", "Du sagst ihm, was du bei ihm gefunden hast. Er hört dir zu, den Kopf ein bisschen schief, die Hände gefaltet."));
  if (n.oben > 0) s = s.concat(S(PFANDHERR, "Mein Zimmer, ja. Ein Sessel, ein paar Decken, ein Krug Wein. Das wird man einem alten Mann doch gönnen."), ambrosZu("oben", b, nur));
  if (n.keller > 0) s = s.concat(                          // der Keller unter dem Teppich: dorthin kam, wer geredet hat
    S("", "Du sagst ihm, dass du unter dem Teppich warst. Er nickt, als hätte er darauf gewartet."),
    S(PFANDHERR, "Dort hinunter kommt nur, wer im Wirtshaus zu viel redet. Man muss ja wissen, wem er es noch erzählt hat."), ambrosZu("keller", b, nur));
  if (n.geheim > 0) s = s.concat(
    S("", "Du sagst ihm, dass du hinter der Tür warst. Er lächelt weiter. Aber du siehst, dass es ihn Mühe kostet."), ambrosZu("geheim", b, nur));
  if (n.geheim + n.keller > 0) s.push(S(PFANDHERR, "Und jetzt stehst du da und weißt das alles. Und du hörst mir immer noch zu. Das haben die anderen auch gemacht."));
  else s.push(S(PFANDHERR, "Du siehst ein Zimmer und denkst dir eine Geschichte dazu aus. Das machen die Leute gern im Winter."));
  return s;
}

// ---- Bis er es sagt: vier richtige Antworten hintereinander, dann kann man ihn angreifen -----------------------------------------
// Nur wenn man genug gesehen hat. Jede andere Antwort beendet das Gespraech, ohne dass etwas passiert.
function kannEskalieren() {
  var n = beweiseZaehlen();
  return !zustand.verfolgung && (n.geheim > 0 || n.keller >= 2 || n.oben >= 4);
}
function reizEnde(text) { return { antwort: [S(PFANDHERR, text)] }; }
function reizWahl(text, w) { w.text = text; return w; }

function fluchtSeiten(ort) {
  return (ort === "dorf" ?
    [S("", "Du triffst ihn an der Schulter, und er fällt hin. Dann steht er wieder, viel schneller, als ein alter Mann aufstehen kann. Auf dem Platz sagt keiner etwas. Drüben in der Schmiede fällt ein Hammer auf den Boden."),
     S(PFANDHERR, "Nicht hier. Nicht vor den Leuten. Wenn du mich haben willst, dann komm zu mir nach Hause."),
     S("", "Und er läuft. Er hält sich den Rock hoch und läuft quer über den Platz in die Kirche. Drinnen fällt der Riegel zu. Als du die Tür endlich aufgebrochen hast, ist er weg. Hinter dem Altar steht eine Falltür offen.")] :
    [S("", "Du triffst ihn an der Schulter, und er stolpert rückwärts die ersten Stufen hinunter."),
     S(PFANDHERR, "So ist das also. Dann komm mir nach. Unten habe ich viel Platz."),
     S("", "Er verschwindet im Dunkeln. Du hörst seine Schritte noch lange. Mit jeder Stufe klingen sie schwerer.")])
    .concat([S("", "Von jetzt an wartet er an jeder Treppe auf dich. Reden will er nicht mehr.")]);
}

function reizKette(h, ort) {
  var b = beweiseZaehlen().b, person = HELDEN[h].person;
  var beleg = b.g_kratzer ? "„Sie hat es in die Wand geschrieben: Ich hab es gesagt.“" :
              (b.g_briefe ? "„Die Kinder haben Briefe geschrieben. Ihr habt sie alle noch.“" :
              (b.k_riemen ? "„Der Bote hat geredet. Ich hab seinen Ring gefunden.“" :
              (b.pult ? "„In Eurem Buch steht, wen Ihr alles bezahlt habt.“" : "„In Eurem Schrank hängen ihre Namen.“")));
  var r1 = S(PFANDHERR, "Du hast ein paar Zettel gefunden und ein paar alte Sachen. Und jetzt willst du mir sagen, was ich bin. Dann sag es. Ich höre zu.");
  var r2 = S("", "Er redet so sanft wie vorher. Aber bei dem Namen hat er weggeschaut.");
  var r3 = S("", "Er lächelt noch. Die Augen lächeln nicht mehr mit.");
  var r4 = S("", "Er sagt das so, wie andere Leute sagen, was es am Sonntag zu essen gibt.");
  var r5 = S("", "Du hast nichts mehr zu sagen.");
  r1.wahl = [
    reizWahl("„Margit hat die Wahrheit gesagt.“", { antwort: [
      S(PFANDHERR, "Die Margit hat sich immer viel ausgedacht. Das habe ich ihrer Mutter gesagt, und dem Abt, und der alten Agnes. Sie haben alle drei genickt. Sie waren so erleichtert."), r2] }),
    reizWahl("„Ich glaube Euch kein Wort.“", reizEnde("Das musst du auch nicht. Es reicht, wenn du heimgehst.")),
    reizWahl("(Du sagst nichts.)", reizEnde("Dann sind wir ja fertig. Grüß mir die Nachbarn."))
  ];
  r2.wahl = [
    reizWahl("„Der Bischof wird davon erfahren.“", reizEnde("Der Bischof hat schon fünf Briefe in der Lade. Schreib ihm ruhig den sechsten.")),
    reizWahl(beleg, { antwort: [
      S(PFANDHERR, "Und wem willst du das zeigen? Es muss auch einer sehen wollen. Hier hat noch nie einer etwas sehen wollen."), r3] }),
    reizWahl("„Vielleicht habe ich mich geirrt.“", reizEnde("Das wäre das Beste, für uns beide."))
  ];
  r3.wahl = [
    reizWahl("„Ihr widert mich an.“", reizEnde("Das sagen manche. Am Sonntag darauf küssen sie mir wieder die Hand.")),
    reizWahl("„Und was habt Ihr mit " + person + " vor?“", { antwort: [
      S(PFANDHERR, "Mit " + person + "? Das steht im Vertrag. Ich habe mir das nicht ausgesucht. Das heißt, den Namen schon."), r4] }),
    reizWahl("(Du drehst dich um und gehst.)", { antwort: [S("", "Er schaut dir nach. Du spürst es noch lange im Rücken.")] })
  ];
  r4.wahl = [
    reizWahl("„Dafür kommt Ihr vor den Richter.“", reizEnde("Vor welchen? Der in Aldrich trinkt meinen Wein. Und hier bin ich selber der Richter.")),
    reizWahl("(Du sagst nichts.)", reizEnde("So ist es vernünftig. Geh heim, mein Kind.")),
    reizWahl("„Sagt es. Ein einziges Mal. Sagt, dass Margit nicht gelogen hat.“", { antwort: [
      S("", "Er sieht dich lange an. Dann hört er auf zu lächeln. Vor dir steht ein alter Mann, der nichts mehr vorspielt."),
      S(PFANDHERR, "Sie hat nicht gelogen. Sie nicht, die vor ihr nicht, und die nach ihr auch nicht. Ich habe es übrigens nie abgestritten. Es hat mich nur nie jemand gefragt."),
      S(PFANDHERR, "Und es tut mir nicht leid. Ich habe jahrelang darauf gewartet, dass es mir leidtut. Es ist nicht gekommen. Jetzt weißt du es. Jetzt gehörst du auch zu denen, die es wissen."),
      r5] })
  ];
  r5.wahl = [
    reizWahl("(Du gehst, solange du noch gehen kannst.)", { antwort: [
      S("", "Du gehst. „Du kommst wieder“, ruft er dir nach, ganz freundlich. „Sie kommen alle wieder.“")] }),
    reizWahl("(Du schlägst zu.)", { antwort: fluchtSeiten(ort), schluss: true, statt: function () {
      zustand.verfolgung = true; zustand.konfrontiert = (zustand.konfrontiert || 0) + 1; ambrosWeg(zustand); spielSpeichern(); } })
  ];
  return [r1];
}

// Eine Auswahlzeile fuer das Gespraech; folge = Funktion, die nach der Antwort weitere Seiten liefert.
// ort ("dorf" | "treppe"): dort kann das Gespraech bis zum Schlag fuehren (nicht im Finale).
function konfrontOption(h, folge, ort) {
  var n = beweiseZaehlen();
  return { text: n.geheim > 0 ? "„Ich war hinter der Tür in Eurem Zimmer.“" : (n.keller > 0 ? "„Ich war unter Eurem Teppich.“" : "„Ich war in Eurem Zimmer.“"), flag: "konfrontieren",
           antwort: konfrontation(h).concat(folge ? folge() : [], ort && kannEskalieren() ? reizKette(h, ort) : []),
           fertig: function () { zustand.konfrontiert = (zustand.konfrontiert || 0) + 1; spielSpeichern(); } };
}

// ---- Die Verfolgung: nach dem Schlag wartet er an jeder Treppe zum Kampf, jedes Mal groesser --------------------------------
function verfolgerVor(n, h) { var s = verfolgerSeiten(n, h); return kennt("jagd" + n) ? s.slice(-1) : s; }      // beim zweiten Mal nur noch das, was er sagt
function verfolgerSeiten(n, h) {
  if (n === 1) return [
    S("", "Er steht neben der Treppe. Das weiße Hemd hängt in Fetzen herunter. Den Hirtenstab hält er jetzt in beiden Händen."),
    S(PFANDHERR, "Einunddreißig Jahre hat mich keiner gefragt. Und du schlägst nach einer Woche zu. Ich habe dich unterschätzt, mein Kind.")];
  if (n === 2) return [
    S("", "Er ist gewachsen. Sein Kopf stößt fast an die Decke. Die Haut ist grau wie Blei, und ein Auge leuchtet violett."),
    S(PFANDHERR, "Es tut weh, das gebe ich zu. Aber mit jeder Stufe tut es weniger weh.")];
  if (n === 3) return [
    S("", "Er kauert über der Treppe, weil er aufrecht nicht mehr hineinpasst. Aus der Stirn wachsen ihm Hörner. Das Gesicht rutscht, und er hält es mit einer Hand fest."),
    S(PFANDHERR, "Schau, wie groß ihr mich gemacht habt. Jedes Mal, wenn oben einer leise die Tür zugemacht hat, habe ich es hier in den Schultern gespürt.")];
  return [
    S("", "Zwischen den Ketten steht etwas auf. Es ist höher als die Pfeiler. Wo das Gesicht war, ist ein Riss vom Kinn bis zur Stirn. Es redet mit zwei Stimmen auf einmal. Die sanfte ist die leisere."),
    S(FINSTER, "Du hast den kleinen Mann durch sein ganzes Haus gejagt. Jetzt stehst du in Unserem. An den Ketten hängen Unsere Pfänder. Eine ist noch frei.")];
}
function verfolgerFlucht(n, h) {
  if (n === 1) return [
    S(PFANDHERR, "Genug. Kraft hast du, das sehe ich. Aber komm nur weiter herunter. Dort bin ich größer."),
    S("", "Er springt in den Schacht. Auf den Stufen bleibt etwas Schwarzes zurück. Es trocknet nicht.")];
  if (n === 2) return [
    S(PFANDHERR, "Hinunter. Nur hinunter. Dort wird es leichter."),
    S("", "Er lässt sich einfach fallen. Du hörst ihn unten aufschlagen. Dann hörst du, wie er aufsteht und weitergeht.")];
  if (n === 3) return [
    S(PFANDHERR, "Noch ein Stockwerk. Dort brauche ich das Gesicht nicht mehr."),
    S("", "Er nimmt die Hand herunter. Es ist zum Glück zu dunkel, um genau hinzusehen. Dann bricht der Boden unter ihm durch.")];
  return [
    S(FINSTER, "In die Kammer. Dort wird abgerechnet."),
    S("", "Es stürzt in den Schacht unter der Treppe. Von unten kommt Licht herauf, wie von Kerzen.")];
}

// ---- Die Kammer der Kerzen: das Gespraech vor dem Kampf ------------------------------------------------------------------------
var ENDE_ANFANG = [
  S("", "Die letzte Kammer ist rund und ganz still. Neun Kerzen stehen im Kreis, jede in einem Glas. Unter jeder steht mit Kreide ein Name auf dem Stein.")
];
var ENDE_HELD_FUND = [
  S("", "Elsas Kerze erkennst du sofort. Daneben steht ihr Holzpferd, mit dem Kopf zur Tür. So stellt sie es jeden Abend hin, damit es hinausfindet."),
  S("", "Die Kerze von Jonas erkennst du sofort. Sie steht schief. Jemand hat versucht, sie gerade zu rücken, und hat es aufgegeben."),
  S("", "Lenes Kerze erkennst du sofort. Die Flamme zuckt im Takt. Es ist eins von deinen Liedern, und es ist immer noch falsch.")
];
// Er greift auf, was du ihm in den Gespraechen gezeigt hast.
function haltungsZeile() {
  var n = { drohen: 0, fragen: 0, schweigen: 0, konfrontieren: 0 }, w = zustand.wahlen || [], best = "fragen", i;
  for (i = 0; i < w.length; i++) n[w[i]]++;
  for (var k in n) if (n[k] > n[best]) best = k;
  if (best === "drohen") return S(PFANDHERR, "Du hast mir jedes Mal gedroht, wenn wir uns getroffen haben. Das ist wenigstens ehrlich. Von den anderen hat sich das in einunddreißig Jahren keiner getraut.");
  if (best === "konfrontieren") return S(PFANDHERR, "Du hast mir alles gezeigt, was du gefunden hast. Das hat wehgetan. Ich dachte, das geht bei mir gar nicht mehr.");
  if (best === "schweigen") return S(PFANDHERR, "Du hast nie ein Wort gesagt, wenn wir uns getroffen haben. Da habe ich mich gleich wie daheim gefühlt.");
  return S(PFANDHERR, "Du hast mich gefragt, immer wieder. Auf so jemanden habe ich einmal gewartet. Ganze Nächte lang. Damals hätte ich dir noch geantwortet.");
}
// Wer oben redet, nimmt ihm Kraft; wer Schulden hat, gibt sie ihm. Er spuert beides.
function zeugenZeile() {
  var n = zeugenZahl();
  if (n >= 5) return [S(PFANDHERR, "Im Dorf reden sie, alle durcheinander. Ich höre es bis hier herunter. Heute früh bin ich nicht mehr an die Decke gekommen. Sag ihnen, sie sollen still sein. Bitte.")];
  if (n >= 1) return [S(PFANDHERR, "Dort oben redet jemand. " + (n === 1 ? "Einer hat" : "Ein paar haben") + " den Mund aufgemacht, und seitdem ist mir kalt. Hast du sie dazu gebracht?")];
  return [];
}
function angebotSeite(h, nochmal) {
  var person = HELDEN[h].person;
  var angebot = S(PFANDHERR, nochmal ?
    "Das Angebot gilt noch. Nimm " + person + " bei der Hand und geh. Oder bleib, und wir bringen es zu Ende." :
    "Ich mache dir denselben Vorschlag wie allen. Nimm " + person + " bei der Hand, geh heim und rede nie davon. Oder du willst, dass ich es oben am Brunnen sage, vor allen Leuten. Dann musst du an mir vorbei. Und so klein wie jetzt bleibe ich nicht.");
  angebot.wahl = [
    { text: "„Ich nehme " + person + " mit. Und ich rede nicht davon.“", antwort: function () { return endeSchweigen(h); }, statt: endeZeigen },
    { text: "„Gib " + person + " heraus. Und dann sagst du es allen.“", antwort: [S(PFANDHERR, "Du sagst ja du zu mir. Das hat hier unten noch keiner getan. Schade um dich.")] }
  ];
  if (!nochmal && konfrontMoeglich()) angebot.wahl.push(konfrontOption(h, function () { return [angebotSeite(h, true)]; }));
  return angebot;
}
function kammerVor(h) {
  if (kennt("kammer")) return [
    S("", "Neun Kerzen brennen im Kreis. In der Mitte kniet er, als wärst du nur kurz draußen gewesen. " +
      je(h, "Das Holzpferd steht noch neben Elsas Glas.", "Die Kerze von Jonas steht immer noch schief.", "Lenes Flamme zuckt immer noch im Takt.")),
    S(PFANDHERR, "Da bist du ja wieder. Im Dorf haben sie gesagt, sie haben dich schon begraben. Wartet es ab, habe ich gesagt.")
  ].concat(zeugenZeile(), [angebotSeite(h, true)]);
  return ENDE_ANFANG.concat([ENDE_HELD_FUND[h]], [
    neueSeite(S("", "In der Mitte kniet ein alter Mann im weißen Chorhemd. Er ist kleiner als du. Er kratzt mit dem Daumennagel einen Wachsfleck vom Boden.")),
    S(PFANDHERR, "Grüß Gott. Du bist früh dran, ich habe noch gar nicht aufgeräumt. Und verzeih, wie ich mich dort oben benommen habe."),
    haltungsZeile()], zeugenZeile(), [
    S(PFANDHERR, "Einunddreißig Jahre bin ich für dieses Dorf aufgestanden, bei jedem Wetter. Wer so viel gibt, dem steht auch etwas zu. Ihr habt mir das nie gesagt. Aber abgestritten habt ihr es auch nicht."),
    S(SCHATTEN, "Er war mein Bester. Geholfen habe ich ihm nie. Aufgehalten habe ich ihn auch nicht. Ich wollte nur sehen, wie weit ein guter Mann geht, wenn ihn keiner aufhält."),
    angebotSeite(h, false)]);
}
function kammerVorVerfolgt(h) {
  var person = HELDEN[h].person;
  if (kennt("kammer")) return [
    S("", "Neun Kerzen brennen im Kreis. In der Mitte steht er und atmet schwer. Wo das Gewand zerrissen ist, glüht es."),
    S(PFANDHERR, "Also noch einmal. Ich habe hier unten nichts anderes vor.")].concat(zeugenZeile());
  return ENDE_ANFANG.concat([ENDE_HELD_FUND[h],
    neueSeite(S("", "In der Mitte steht er. Er tut nicht mehr so, als wäre er ein alter Mann. Das Gewand hängt in Fetzen an ihm, und darunter atmet etwas."))], zeugenZeile(), [
    S(PFANDHERR, "Du hast mich durch jedes Stockwerk gejagt. In jedem habe ich etwas liegen lassen. Die Haut, die Hände, das Gesicht. Bist du nicht müde?"),
    S(PFANDHERR, "Dann hol dir " + person + ". Wenn du kannst.")]);
}

// ---- Wenn er sich verwandelt (Textfeld ueber dem Spielbild) ------------------------------------------------------------------------
function phaseSeiten(stufe) {
  var k = zustand.kerben || 0;
  if (stufe === 2) return [
    S("", "Er lächelt noch, aber das Gesicht hält nicht mehr. Es rutscht. Das Chorhemd reißt vom Kragen bis zum Saum auf. Was darunter ist, passt in keinen Menschen."),
    S(PFANDHERR, "Ihr habt einen Heiligen gewollt. Weißt du, wie schwer so ein Gewand ist? Ich habe es für euch getragen. Jetzt ziehe ich es aus.")];
  var s = [
    S("", "Der Boden bricht auf. Es steht auf, höher und immer höher. In seinem Geweih brennen neun Flammen. In den Gläsern ist es dunkel."),
    S(FINSTER, "Jetzt stehst du vor dem Herrn des Hauses. Geh hinauf und erzähl ihnen, was du gesehen hast. Wenn du noch kannst.")];
  if (aufgabe("gegenholz") === "fertig") s.push(S("", "Es greift neben sich, wo sein Kerbholz hängen müsste. Dort ist nichts."));
  var wer = je(HELD, "Schuldner", "Schuldnerin", "Schuldner");
  if (k > 0) s.push(S(FINSTER, k === 1 ? "Du hast noch eine Kerbe offen, " + wer + ". Die nehmen Wir uns heute." : "Du hast noch " + k + " Kerben offen, " + wer + ". Die nehmen Wir uns heute, alle " + (k === 2 ? "zwei" : k) + "."));
  return s;
}
