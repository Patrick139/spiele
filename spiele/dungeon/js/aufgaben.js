// aufgaben.js — Nebenaufgaben aus dem Dorf, wer am Brunnen reden wird (Zeugen), Aufgabenbuch, Fundstuecke in den Ebenen.
// Der Stand jeder Aufgabe steht in zustand.aufgaben[id]: fehlt = noch nicht angenommen, "offen", "fund" (gefunden, noch
// abzugeben), "fertig"; dazu "erbrochen"/"veruntreut" (kraxe) und "behalten" (acker). Gespeichert von speicher.js.
// Die Gespraeche dazu stehen in dorfleute.js, das Buch zeigt oberflaeche.js (Schirm "aufgaben", Taste J).
//
// Wozu das gut ist: Jeder Zeuge nimmt dem Pfarrer Kraft (boss.js) und entscheidet mit, wie viele Kerzen am Ende ausgehen
// (enden.js). Dazu gibt es zu jeder Aufgabe etwas Handfestes (aufgabeLohn).
// Kein Modul; globale Funktionen. Nutzt geschichte.js (S, mitTun), items.js, fortschritt.js, speicher.js.

// ebene = Gewoelbe, in dem das Fundstueck liegt; zeuge = wer danach redet; ep = Erfahrung bei Abgabe
var AUFGABEN = {
  briefe:    { titel: "Die Briefe der Schwester", wer: "Brandt",   ebene: 1, zeuge: "brandt",   ep: 30, hinweis: "Das Bündel ansehen" },
  tafel:     { titel: "Ein Name für ein Kreuz",   wer: "Agnes",    ebene: 2, zeuge: "agnes",    ep: 40, hinweis: "Das Brett umdrehen" },
  kater:     { titel: "Muckerl, Milch",           wer: "Tilda",    ebene: 2,                    ep: 25, hinweis: "Den Kater ansprechen" },
  licht:     { titel: "Licht für drei Altäre",    wer: "Ilse",               zeuge: "ilse",     ep: 50 },
  kraxe:     { titel: "Das Siegel mit der Distel", wer: "Walburga", ebene: 3, zeuge: "walburga", ep: 50, hinweis: "Die Kraxe ansehen" },
  acker:     { titel: "Was auf dem Blatt steht",  wer: "Marthe",   ebene: 3, zeuge: "marthe",   ep: 50, hinweis: "Die Lade öffnen" },
  berta:     { titel: "Ob es ordentlich ist",     wer: "Berta",              zeuge: "berta",    ep: 50 },
  gegenholz: { titel: "Das Kerbholz von Hollenfurt", wer: "Walburga", ebene: 4,                 ep: 60, hinweis: "Das Kerbholz ansehen" }
};
var AUFGABEN_FOLGE = ["briefe", "tafel", "kater", "licht", "kraxe", "acker", "berta", "gegenholz"];
var AUFGABEN_STAENDE = ["offen", "fund", "fertig", "erbrochen", "veruntreut", "behalten"];
var ZEUGEN_FOLGE = ["agnes", "brandt", "ilse", "walburga", "berta", "marthe"];     // so reden sie am Brunnen

function aufgabe(id) { return (zustand.aufgaben && zustand.aufgaben[id]) || ""; }
function aufgabeSetzen(id, stand) { zustand.aufgaben[id] = stand; sfx("wahl"); spielSpeichern(); }
function kennt(id) { return !!(zustand.bekannt && zustand.bekannt[id]); }
function merken(id) { if (!zustand.bekannt[id]) { zustand.bekannt[id] = true; spielSpeichern(); } }

// Hat diese Person gerade etwas Neues zu sagen? (goldener Punkt auf der Karte, Schein zu ihren Fuessen)
var AUFGABE_VON = { agnes: "tafel", brandt: "briefe", ilse: "licht", tilda: "kater", walburga: "kraxe", marthe: "acker", berta: "berta" };
function hatNeues(wer) {
  if (wer === "ambros") return !zustand.ambrosGesprochen;
  if (wer === "utz") return !kennt("utz") || (zustand.verfolgung && !kennt("utz_flucht"));
  if (!AUFGABE_VON[wer]) return false;
  var st = aufgabe(AUFGABE_VON[wer]);
  return st === "" || st === "fund" || st === "erbrochen" || (wer === "ilse" && st === "offen" && zustand.lichter.length >= 3) ||
    (wer === "walburga" && zustand.tiefste >= 3 && aufgabe("gegenholz") === "");
}

// ---- Zeugen -----------------------------------------------------------------------------------------------
function zeuge(wer) {
  if (wer === "marthe") return aufgabe("acker") === "fertig" || (aufgabe("acker") === "behalten" && aufgabe("tafel") === "fertig");
  for (var id in AUFGABEN) if (AUFGABEN[id].zeuge === wer) return aufgabe(id) === "fertig";
  return false;
}
function zeugen() { return ZEUGEN_FOLGE.filter(zeuge); }
function zeugenZahl() { return zeugen().length; }

// ---- Abgeben und Lohn ---------------------------------------------------------------------------------------
function aufgabeFertig(id) { zustand.aufgaben[id] = "fertig"; aufgabeLohn(id); spielSpeichern(); }
function besonderesStueck(slot, art, name, farbe, werte) { return { id: "i" + (++ITEM_ZAEHLER) + "_" + Math.floor(Math.random() * 1e6), slot: slot, art: art, name: name, farbe: farbe, stufe: 3, seltenheit: 2, werte: werte }; }
function aufgabeLohn(id) {
  var z = zustand, text = "";
  sfx("stufe"); xpGeben(z, AUFGABEN[id].ep);
  if (id === "tafel") { lohnStueck(besonderesStueck("amulett", "amulett", "Rosenkranz der Agnes", "#a8643c", { leben: 2, manaReg: 1 })); text = "Du trägst jetzt den Rosenkranz der Agnes."; }
  else if (id === "kater") { lohnStueck(besonderesStueck("ring", "ring", "Tildas Lochstein", "#b8b0a0", { tempo: 4, licht: 30 })); text = "Du trägst jetzt Tildas Lochstein."; }
  else if (id === "briefe") { itemWirkungNeu(z.spieler); text = "Die Waffe ist geschärft, und die Winde läuft."; }
  else if (id === "licht") text = "Ilses Licht begleitet dich.";
  else if (id === "kraxe") text = "Sechs Flaschen am Gurt, und Walburga rechnet dir weniger.";
  else if (id === "berta") text = "Bertas Schlüsselbund öffnet jedes Gitter.";
  else text = "Erledigt: " + AUFGABEN[id].titel;
  if (window.UI) UI.meldung(text);
}
// Ein Stueck uebergeben: anlegen, wenn der Platz frei ist, sonst in den Beutel; ist der voll, wartet es (lohnNachholen).
function lohnStueck(it) {
  var f = fp();
  if (!f.ausruestung[it.slot]) { f.ausruestung[it.slot] = it; itemWirkungNeu(zustand.spieler); }
  else if (beutelPlatz(f)) f.beutel.push(it);
  else { zustand.lohnOffen.push(it); if (window.UI) UI.meldung("Dein Beutel ist voll. Sobald Platz ist, bekommst du: " + it.name); }
  fortschrittSpeichern();
}
function lohnNachholen(z) {
  while (z.lohnOffen.length && beutelPlatz(fp())) { var it = z.lohnOffen.shift(); fp().beutel.push(it); fortschrittSpeichern(); UI.meldung("Im Beutel: " + it.name); spielSpeichern(); }
}

// ---- Fundstuecke in den Ebenen ---------------------------------------------------------------------------------
// Liegt nur dort, wenn die Aufgabe angenommen ist; das Kerbholz haengt immer da, bis es zerbrochen wird.
function aufgabenFunde(ebene, nr, belegt) {
  var liste = [];
  AUFGABEN_FOLGE.forEach(function (id) {
    if (AUFGABEN[id].ebene !== nr) return;
    if (id === "gegenholz" ? aufgabe(id) === "fertig" : aufgabe(id) !== "offen") return;
    var p = fundPlatz(ebene, belegt.concat(liste));
    if (p) liste.push({ x: p.x, y: p.y, art: "aufgabe", sorte: id, gelesen: false, text: aufgabenText(id) });
  });
  return liste;
}
// Freie Kachel in einem Raum, weit genug von anderen Fundstuecken, nicht im Zimmer des Pfarrers.
function fundPlatz(ebene, belegt) {
  var g = zustand.gemach, raeume = ebene.raeume.filter(function (r) {
    if (r.typ === "start" || r.typ === "treppe" || r.typ === "kapelle" || r.typ === "schluessel") return false;
    var cx = (r.cx + 0.5) * KACHEL, cy = (r.cy + 0.5) * KACHEL;
    return !(g && ebene.ebenenNr === 1 && cx > g.x0 && cx < g.x1 && cy > g.y0 && cy < g.y1);
  });
  if (!raeume.length) raeume = ebene.raeume;
  for (var v = 0; v < 200; v++) {
    var r = raeume[zufall(0, raeume.length - 1)], gx = zufall(r.x + 1, r.x + r.w - 2), gy = zufall(r.y + 1, r.y + r.h - 2), x = (gx + 0.5) * KACHEL, y = (gy + 0.5) * KACHEL;
    if (kachelAn(ebene, gx, gy) !== 1 || !begehbar(ebene, gx, gy + 1)) continue;                 // davor muss man stehen koennen
    if (Math.hypot(gx - ebene.start.x, gy - ebene.start.y) < 6) continue;
    if (belegt.some(function (f) { return Math.hypot(f.x - x, f.y - y) < (v < 120 ? 80 : 50); })) continue;
    return { x: x, y: y };
  }
  return null;
}
function fundNehmen(id, stand) {
  return function () {
    zustand.aufgaben[id] = stand || "fund"; sfx("buch"); spielSpeichern(); fundWeg(id);
    if (id !== "gegenholz" && !kennt("rueckweg")) { merken("rueckweg"); UI.meldung(STEU.modus === "maus" ? "Hinauf ins Dorf kommst du mit der Taste R oder in der Pause." : "Hinauf ins Dorf kommst du in der Pause."); }
  };
}
function fundWeg(id) { zustand.funde = zustand.funde.filter(function (f) { return !(f.art === "aufgabe" && f.sorte === id); }); }

function aufgabenText(id) {
  if (id === "briefe") return [mitTun(S("", "Unter einem Stapel alter Zinsregister liegt ein Bündel Briefe, mit einem Strick verschnürt. Sie sind an Brandt gerichtet, den Schmied in Hollenfurt, in einer großen, schiefen Schrift. Aufgemacht hat man sie alle. Hinuntergetragen hat man ihm keinen."), fundNehmen("briefe"))];
  if (id === "tafel") return [mitTun(S("", "Zwischen Schienbeinen und Schädeln lehnt ein schmales Brett an der Wand, mit der Schrift nach hinten, wie ein Kind, das man in die Ecke gestellt hat. Du drehst es um und wischst den Staub weg. Margit Hagen, steht da, und im Eck sitzt ein Vogel."), fundNehmen("tafel"))];
  if (id === "acker") return [mitTun(S("", "In einer Lade voller Taufscheine und Schenkungen liegt ein Blatt mit dem Siegel der Abtei. Es geht darin um einen Acker am Fluss. Unterschrieben hat Marthe Hagen mit drei Kreuzen, und daneben ist das Papier gewellt, als wäre es dort einmal nass geworden."), fundNehmen("acker"))];
  var s;
  if (id === "kater") {
    s = S("", "Auf einem Stapel Schenkelknochen sitzt ein grauer Kater mit einem halben Ohr und putzt sich, als hätte man das Beinhaus für ihn gebaut.");
    var weg = "Er springt herunter, so würdevoll es ihm bei seinem Umfang möglich ist, und an der Treppe dreht er sich noch einmal um, ob du ihm auch nachschaust. Dann ist er fort, hinauf, der Milch nach.";
    s.wahl = [
      { text: "„Muckerl, Milch.“", antwort: [mitTun(S("", "Der Kater hält mit der Pfote vor dem Gesicht inne und sieht dich lange an. " + weg), fundNehmen("kater"))] },
      { text: "(Du hebst ihn am Bauch hoch.)", antwort: [
        S("", "Er beißt dich in den Daumen. Danach ist die Stimmung verdorben, und er rührt sich nicht mehr vom Fleck, bis dir einfällt, was Tilda gesagt hat."),
        mitTun(S("", "„Muckerl, Milch“, sagst du schließlich. " + weg), fundNehmen("kater"))] }];
    return [s];
  }
  if (id === "kraxe") {
    s = S("", "Zwischen Messgewändern und leeren Weihrauchfässern steht eine Rückentrage, hoch bepackt und mit Öltuch verschnürt. Auf dem Knoten sitzt ein Siegel aus rotem Wachs, darin eine Distel. Es ist unversehrt.");
    s.wahl = [
      { text: "(Du nimmst sie mit, so wie sie ist.)", antwort: [mitTun(S("", "Sie ist schwerer, als sie aussieht, und bei jedem Schritt klirrt etwas darin. Du schleppst sie bis zum alten Aufzugschacht und bindest sie an das Seil, an dem die Mönche früher ihre Körbe hinaufgezogen haben. Oben wird jemand sie finden."), fundNehmen("kraxe"))] },
      { text: "(Du brichst das Siegel auf.)", antwort: [
        S("", "Das Wachs bricht mit einem kleinen, trockenen Laut. Unter dem Öltuch liegen Flaschen und ein Beutel mit Kreuzern. Du greifst tiefer, und ganz unten, in ein Tuch geschlagen, findest du ein Paar gestrickte Schuhe, so klein, dass sie beide auf deine Handfläche passen. Getragen hat sie nie jemand."),
        mitTun(S("", "Die Flaschen und das Geld steckst du ein. Die Schuhe legst du zurück und bindest das Öltuch wieder zu, so gut es geht. Das Siegel lässt sich nicht mehr flicken."), function () {
          fundNehmen("kraxe", "erbrochen")(); zustand.gurt = Math.min(gurtMax(), zustand.gurt + 3); geldGeben(zustand, 45); })] },
      { text: "(Du lässt sie vorerst stehen.)", antwort: [S("", "Die Distel sieht dir nach.")] }];
    return [s];
  }
  s = S("", "Für jedes Mal, da im Dorf einer weggesehen hat, ist eine Kerbe hineingeschnitten. Die älteste ist dreihundert Jahre alt, und die neueste wohl eine Woche.");
  s.wahl = [
    { text: "(Du brichst es übers Knie.)", antwort: [mitTun(S("", "Es wehrt sich, als wäre es lebendig, und dann bricht es doch, mit einem Knall, der durch alle Gewölbe läuft. Irgendwo tief unter dir schreit etwas auf, dem schon sehr lange nichts mehr wehgetan hat."), function () { fundNehmen("gegenholz", "fertig")(); sfx("wandlung"); zustand.schuettelMs = 500; xpGeben(zustand, AUFGABEN.gegenholz.ep); })] },
    { text: "(Du lässt es hängen.)", antwort: [S("", "Du nimmst die Hand wieder weg. Langsam dreht sich das Holz an seiner Kette zurück, bis die hellen Kerben wieder zu dir schauen.")] }];
  return [S("", "An der längsten von allen Ketten hängt ein Kerbholz, so dick wie dein Arm. Die ältesten Einschnitte sind schwarz, die jüngsten noch hell, und in die Rinde ist ein Zeichen gebrannt, das du kennst. Es steht auch auf dem Ortsstein von Hollenfurt."), s];
}

// ---- Ilses Licht auf den Altaeren (raeume.js raumNutzen fragt) --------------------------------------------------------
function altarBrauchtLicht(nr) { return aufgabe("licht") === "offen" && zustand.lichter.indexOf(nr) < 0; }
function altarLicht(z, f, nr) {
  z.lichter.push(nr); f.licht = true; spielSpeichern();
  popup(z, f.x, f.y - 50, z.lichter.length >= 3 ? "Ilses Licht brennt auf drei Altären" : "Ilses Licht brennt (" + z.lichter.length + " von 3)", "#ffe9b0");
}

// ---- Das Aufgabenbuch: ganze Saetze zum Stand der Dinge ---------------------------------------------------------------------
function hauptText() {
  var z = zustand, H = HELDEN[HELD], t = z.tiefste || 0;
  if (z.verfolgung) return "Ambros ist vor dir geflohen, und an jeder Treppe wartet er auf einen Kampf. Ganz unten, in der Kammer der Kerzen, ist " + H.person + ".";
  return (t === 0 ? "Du suchst " + je(HELD, "deine Tochter Elsa", "deinen Bruder Jonas", "Lene, die du aufgezogen hast") + ". Das Tor der Abtei steht offen, die Treppe führt hinunter ins Archiv." :
    "Du suchst " + H.person + ". Weiter als bis " + ["ins Archiv", "ins Beinhaus", "in die Sakristei", "ins Pfandgewölbe"][t - 1] + " bist du noch nicht gekommen.") +
    " In jedem Gewölbe hat jemand den Schlüssel zur nächsten Treppe versteckt.";
}
function buchText(id) {
  var st = aufgabe(id), n = zustand.lichter.length, tafel = aufgabe("tafel") === "fertig";
  return ({
    briefe: { offen: "Brandt glaubt, dass seine Schwester Gerlind ihm geschrieben hat und dass die Briefe nie bei ihm angekommen sind. Sie sollen im Archiv liegen.",
      fund: "Du hast elf Briefe von Gerlind bei dir. Brandt wartet in der Schmiede darauf.",
      fertig: "Brandt hat seine Briefe. Mit der Winde lässt er dich hinunter, so tief du schon gewesen bist, und am Brunnen will er reden." },
    tafel: { offen: "Mutter Agnes möchte den Namen der Margit Hagen wieder auf deren Grab sehen. Die Tafel liegt irgendwo im Beinhaus.",
      fund: "Die Tafel ist aus Birnbaum und hat einen Vogel im Eck. Bring sie der alten Agnes.",
      fertig: "Auf Margit Hagens Kreuz steht wieder ein Name. Agnes will am Brunnen erzählen, was das Mädchen ihr hat sagen wollen." },
    kater: { offen: "Tildas Kater Muckerl ist durch das Tor hinein und traut sich nicht mehr heraus. Er hört nur auf „Muckerl, Milch“. Vermutlich ist er dort, wo die meisten Knochen liegen.",
      fund: "Muckerl ist auf dem Heimweg. Schau bei Tilda vorbei.",
      fertig: "Muckerl sitzt wieder vor seiner Schüssel." },
    licht: { offen: n >= 3 ? "Drei Altäre brennen wieder. Schwester Ilse bei der Kapelle weiß es vermutlich schon." :
        "Schwester Ilse hat dir ein Licht mitgegeben. In drei der alten Gewölbe sollst du damit den Altar anzünden. " + (n === 0 ? "Bis jetzt brennt noch keiner." : (n === 1 ? "Einer brennt schon." : "Zwei brennen schon.")),
      fertig: "Ilses Licht gehört dir und hält dich einmal in jedem Abstieg am Leben. Am Brunnen will sie vorlesen, was sie aufgeschrieben hat." },
    kraxe: { offen: "Walburgas zweite Kraxe steht unten in der Sakristei. Sie möchte sie wiederhaben, und das Siegel mit der Distel soll ganz bleiben.",
      fund: "Die Kraxe ist oben, und das Siegel ist ganz. Walburga steht beim Brunnen.",
      erbrochen: "Du hast Walburgas Siegel erbrochen. Sie wird es sehen, sobald du mit ihr sprichst.",
      veruntreut: "Walburga verkauft dir noch etwas, aber sie schreibt dir nichts mehr an. Am Brunnen reden wird sie auch nicht.",
      fertig: "Walburga rechnet dir nur noch, was sie selber zahlt. Am Brunnen will sie von den fünf Briefen in der Lade des Bischofs erzählen." },
    acker: { offen: "Marthe Hagen möchte wissen, was sie vor fünfzehn Jahren unterschrieben hat. Das Blatt liegt in der Sakristei.",
      fund: "Du hast das Blatt über den Acker am Fluss. Marthe kann es nicht lesen, du musst es ihr vorlesen.",
      behalten: tafel ? "Marthe behält den Acker, und zum Brunnen kommt sie trotzdem." : "Marthe behält den Acker. Ob sie reden kann, weiß sie noch nicht. Solange auf dem Kreuz ihrer Tochter kein Name steht, fällt es ihr schwer.",
      fertig: "Marthe hat das Blatt zerrissen. Sie kommt zum Brunnen." },
    berta: { offen: "Berta hat dir den Ersatzschlüssel gegeben. Im Archiv, im Zimmer des Pfarrers, gibt es eine verschlossene Tür. Sie will wissen, ob es dahinter ordentlich ist.",
      fund: "Im Schrank hinter der Tür hängt ein alter Zettel mit Bertas eigenem Namen. Sie sollte ihn sehen.",
      fertig: "Berta hat dir den ganzen Schlüsselbund gegeben. Kein Gitter in der Abtei hält dich mehr auf, und zum Brunnen will sie auch kommen." },
    gegenholz: { offen: "Zu jedem Kerbholz gehört ein zweites, sonst gilt es nicht. Das von Hollenfurt muss irgendwo ganz unten hängen, und Walburga meint, man solle es zerbrechen.",
      fertig: "Das Kerbholz von Hollenfurt ist zerbrochen. Der Pfandherr hat nichts mehr, womit er rechnen kann." }
  }[id] || {})[st] || "";
}
