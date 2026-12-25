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
  tafel:     { titel: "Die Tafel vom Grab",       wer: "Agnes",    ebene: 2, zeuge: "agnes",    ep: 40, hinweis: "Das Brett umdrehen" },
  kater:     { titel: "Muckerl, Milch",           wer: "Tilda",    ebene: 2,                    ep: 25, hinweis: "Den Kater ansprechen" },
  licht:     { titel: "Licht für drei Altäre",    wer: "Ilse",               zeuge: "ilse",     ep: 50 },
  kraxe:     { titel: "Walburgas Kraxe",         wer: "Walburga", ebene: 3, zeuge: "walburga", ep: 50, hinweis: "Die Kraxe ansehen" },
  acker:     { titel: "Das Blatt über den Acker", wer: "Marthe",   ebene: 3, zeuge: "marthe",   ep: 50, hinweis: "Die Lade öffnen" },
  berta:     { titel: "Die verschlossene Tür",    wer: "Berta",              zeuge: "berta",    ep: 50 },
  spuren:    { titel: "Spuren im Schnee",         wer: "Utz",                                   ep: 35 },
  kraut:     { titel: "Was unten wächst",         wer: "Afra",                                  ep: 60 },
  gegenholz: { titel: "Das Kerbholz von Hollenfurt", wer: "Walburga", ebene: 4,                 ep: 60, hinweis: "Das Kerbholz ansehen" }
};
var AUFGABEN_FOLGE = ["briefe", "tafel", "kater", "licht", "kraxe", "acker", "berta", "spuren", "kraut", "gegenholz"];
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
  if (wer === "utz") return !kennt("utz") || (zustand.verfolgung && !kennt("utz_flucht")) || aufgabe("spuren") === "" || aufgabe("spuren") === "fund";
  if (wer === "afra") return aufgabe("kraut") === "" || krautDa().length > 0;
  if (wer.indexOf("spur") === 0) return true;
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
  else if (id === "licht") text = "Du hast jetzt Ilses Licht.";
  else if (id === "kraxe") text = "Sechs Flaschen am Gurt, und bei Walburga zahlst du weniger.";
  else if (id === "berta") text = "Bertas Schlüsselbund öffnet jedes Gitter.";
  else if (id === "spuren") { lohnStueck(besonderesStueck("kopf", "helm", "Haube des Nachtwächters", "#6f7480", { vert: 2, leben: 2, licht: 30 })); text = "Du bekommst die Haube des Nachtwächters."; }
  else if (id === "kraut") text = "Afra hat alles, was sie braucht.";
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
  var k = krautFund(ebene, nr, belegt.concat(liste)); if (k) liste.push(k);                  // fuer Afra (verbessern.js)
  return liste;
}
// Freie Kachel in einem Raum, weit genug von anderen Fundstuecken, nicht im Zimmer des Pfarrers.
function fundPlatz(ebene, belegt) {
  var g = zustand.gemach, raeume = ebene.raeume.filter(function (r) {
    if (["start", "treppe", "kapelle", "schluessel", "unhold", "ort", "halle", "gemach"].indexOf(r.typ) >= 0) return false;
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
  if (id === "briefe") return [mitTun(S("", "Unter alten Rechnungen liegt ein Bündel Briefe, mit einem Strick zusammengebunden. Sie sind an Brandt, den Schmied. Die Schrift ist groß und schief. Alle sind aufgemacht worden. Gebracht hat sie ihm keiner."), fundNehmen("briefe"))];
  if (id === "tafel") return [mitTun(S("", "Zwischen den Knochen lehnt ein schmales Brett, mit der Schrift zur Wand. Du drehst es um. Margit Hagen, steht da. Im Eck ist ein Vogel."), fundNehmen("tafel"))];
  if (id === "acker") return [mitTun(S("", "In der Lade liegen Taufscheine und Schenkungen. Auf einem Blatt geht es um einen Acker am Fluss. Unterschrieben ist es mit drei Kreuzen. Daneben ist das Papier gewellt, als wäre es dort einmal nass geworden."), fundNehmen("acker"))];
  var s;
  if (id === "kater") {
    s = S("", "Auf einem Haufen Knochen sitzt ein grauer Kater mit einem halben Ohr und putzt sich.");
    var weg = "Dann springt er herunter und läuft zur Treppe. Dort dreht er sich noch einmal um. Und dann ist er weg, hinauf, zur Milch.";
    s.wahl = [
      { text: "„Muckerl, Milch.“", antwort: [mitTun(S("", "Der Kater hört auf, sich zu putzen, und schaut dich an. " + weg), fundNehmen("kater"))] },
      { text: "(Du hebst ihn am Bauch hoch.)", antwort: [
        S("", "Er beißt dich in den Daumen. Dann setzt er sich wieder hin und rührt sich nicht. Was hat Tilda gesagt?"),
        mitTun(S("", "„Muckerl, Milch“, sagst du. Er schaut dich an. " + weg), fundNehmen("kater"))] }];
    return [s];
  }
  if (id === "kraxe") {
    s = S("", "Zwischen den Messgewändern steht eine Rückentrage, hoch bepackt und mit Öltuch zugedeckt. Auf dem Knoten sitzt ein Siegel aus rotem Wachs mit einer Distel. Es ist ganz.");
    s.wahl = [
      { text: "(Du nimmst sie mit, so wie sie ist.)", antwort: [mitTun(S("", "Sie ist schwer, und bei jedem Schritt klirrt etwas. Du schleppst sie zum alten Aufzugschacht und bindest sie ans Seil. Oben wird sie schon jemand finden."), fundNehmen("kraxe"))] },
      { text: "(Du brichst das Siegel auf.)", antwort: [
        S("", "Unter dem Öltuch sind Flaschen und ein Beutel mit Kreuzern. Du greifst tiefer. Ganz unten liegt ein Paar gestrickte Schuhe, in ein Tuch gewickelt. Sie sind so klein, dass beide auf deine Hand passen. Getragen hat sie nie jemand."),
        mitTun(S("", "Die Flaschen und das Geld steckst du ein. Die Schuhe legst du zurück. Das Siegel lässt sich nicht mehr flicken."), function () {
          fundNehmen("kraxe", "erbrochen")(); zustand.gurt = Math.min(gurtMax(), zustand.gurt + 3); geldGeben(zustand, 45); })] },
      { text: "(Du lässt sie stehen.)", antwort: [S("", "Du kannst sie später noch holen.")] }];
    return [s];
  }
  s = S("", "Für jedes Mal, wenn im Dorf einer weggesehen hat, ist eine Kerbe darin. Die ältesten sind schwarz. Die neueste ist noch hell.");
  s.wahl = [
    { text: "(Du brichst es übers Knie.)", antwort: [mitTun(S("", "Es ist zäh. Dann bricht es, so laut, dass es durch alle Gewölbe hallt. Tief unter dir schreit etwas."), function () { fundNehmen("gegenholz", "fertig")(); sfx("wandlung"); zustand.schuettelMs = 500; xpGeben(zustand, AUFGABEN.gegenholz.ep); })] },
    { text: "(Du lässt es hängen.)", antwort: [S("", "Du lässt es los. Es dreht sich an seiner Kette langsam wieder zu dir.")] }];
  return [S("", "An der längsten Kette hängt ein Kerbholz, so dick wie dein Arm. Unten ist ein Zeichen eingebrannt. Es ist dasselbe wie auf dem Ortsstein von Hollenfurt."), s];
}

// ---- Ilses Licht auf den Altaeren (raeume.js raumNutzen fragt) --------------------------------------------------------
function altarBrauchtLicht(nr) { return aufgabe("licht") === "offen" && zustand.lichter.indexOf(nr) < 0; }
function altarLicht(z, f, nr) {
  z.lichter.push(nr); f.licht = true; spielSpeichern();
  popup(z, f.x, f.y - 50, z.lichter.length >= 3 ? "Drei Altäre brennen wieder" : "Der Altar brennt wieder (" + z.lichter.length + " von 3)", "#ffe9b0");
}

// ---- Das Aufgabenbuch: was zu tun ist ----------------------------------------------------------------------------------------
function hauptText() {
  var z = zustand, H = HELDEN[HELD], t = z.tiefste || 0;
  if (z.verfolgung) return "Ambros ist vor dir geflohen. An jeder Treppe wartet er auf dich. " + H.person + " ist ganz unten, in der Kammer der Kerzen.";
  return (t === 0 ? "Du suchst " + je(HELD, "deine Tochter Elsa", "deinen Bruder Jonas", "Lene, die du aufgezogen hast") + ". Das Tor der Abtei ist offen. Die Treppe führt hinunter ins Archiv." :
    "Du suchst " + H.person + ". Weiter als bis " + EBENEN_IN[t - 1] + " bist du noch nicht gekommen.") +
    " Vor jeder Treppe ist ein Gitter. Der Schlüssel dafür liegt irgendwo in demselben Gewölbe.";
}
function buchText(id) {
  var st = aufgabe(id), n = zustand.lichter.length, tafel = aufgabe("tafel") === "fertig";
  return ({
    briefe: { offen: "Brandts Schwester Gerlind hat ihm geschrieben, aber die Briefe sind nie angekommen. Sie sollen im Archiv liegen.",
      fund: "Du hast die elf Briefe von Gerlind. Bring sie Brandt in die Schmiede.",
      fertig: "Brandt hat seine Briefe. Mit der Winde lässt er dich jetzt hinunter, so tief, wie du schon warst. Am Brunnen will er auch reden." },
    tafel: { offen: "Agnes möchte, dass auf dem Grab der Margit Hagen wieder ein Name steht. Die Tafel liegt irgendwo im Beinhaus.",
      fund: "Du hast die Tafel gefunden. Bring sie der alten Agnes.",
      fertig: "Auf Margits Kreuz steht wieder ihr Name. Agnes will am Brunnen erzählen, was das Mädchen ihr sagen wollte." },
    kater: { offen: "Tildas Kater Muckerl ist durch das Tor hinein. Er hört nur auf „Muckerl, Milch“. Wahrscheinlich ist er dort, wo die Knochen liegen.",
      fund: "Muckerl ist auf dem Heimweg. Geh zu Tilda.",
      fertig: "Muckerl sitzt wieder vor seiner Schüssel." },
    licht: { offen: n >= 3 ? "Auf drei Altären brennt wieder Licht. Geh zu Schwester Ilse bei der Kapelle." :
        "Schwester Ilse hat dir ein Licht mitgegeben. Zünde damit drei Altäre an, in jedem Gewölbe steht einer. " + (n === 0 ? "Bis jetzt brennt noch keiner." : (n === 1 ? "Einer brennt schon." : "Zwei brennen schon.")),
      fertig: "Ilses Licht gehört dir. Einmal in jedem Abstieg rettet es dir das Leben. Ilse will am Brunnen vorlesen, was sie aufgeschrieben hat." },
    kraxe: { offen: "Walburgas zweite Kraxe steht in der Sakristei. Sie will sie zurück, und das Siegel mit der Distel soll ganz bleiben.",
      fund: "Die Kraxe ist oben, und das Siegel ist ganz. Geh zu Walburga beim Brunnen.",
      erbrochen: "Du hast Walburgas Siegel aufgebrochen. Sie wird es merken, sobald du mit ihr redest.",
      veruntreut: "Walburga verkauft dir noch etwas, aber sie schreibt nichts mehr an. Am Brunnen redet sie auch nicht.",
      fertig: "Walburga verlangt von dir nur noch, was sie selber zahlt. Am Brunnen will sie von den fünf Briefen in der Lade des Bischofs erzählen." },
    acker: { offen: "Marthe Hagen will wissen, was sie vor fünfzehn Jahren unterschrieben hat. Das Blatt liegt in der Sakristei.",
      fund: "Du hast das Blatt über den Acker. Marthe kann nicht lesen. Lies es ihr vor.",
      behalten: tafel ? "Marthe behält den Acker. Zum Brunnen kommt sie trotzdem." : "Marthe behält den Acker. Ob sie reden kann, weiß sie noch nicht. Auf dem Kreuz ihrer Tochter steht kein Name. Mit dem Namen ginge es vielleicht.",
      fertig: "Marthe hat das Blatt zerrissen. Sie kommt zum Brunnen." },
    berta: { offen: "Berta hat dir den Ersatzschlüssel gegeben. Im Zimmer des Pfarrers unten im Archiv ist eine Tür zugesperrt. Berta will wissen, ob es dahinter ordentlich ist.",
      fund: "Im Schrank hinter der Tür hing ein Zettel mit Bertas eigenem Namen. Zeig ihn ihr.",
      fertig: "Berta hat dir den ganzen Schlüsselbund gegeben. Damit geht jedes Gitter auf. Zum Brunnen kommt sie auch." },
    spuren: { offen: ["Jede Nacht gehen Spuren vom Friedhof weg. Utz will wissen, wo sie hinführen. Sie fangen bei den Kreuzen neben der Kapelle an.", "Die Spuren gehen vom Friedhof zum Brunnen hinunter.", "Vom Brunnen führen die Spuren weiter den Hauptweg hinunter und nach links."][spurStand()],
      fund: "Die Spuren enden vor deiner Tür. Dort stecken zwei Stecken im Schnee. Sag es Utz.",
      fertig: "Jemand hat vor deiner Tür Maß genommen. Utz hat dir seine Haube gegeben." },
    kraut: (function () { var da = krautDa(), fehlt = krautFehlt(), t = (fehlt.length ? "Afra wohnt am anderen Ufer der Hollen. Für ihre Sude braucht sie noch: " + fehlt.map(function (n) { return KRAEUTER[n] + " (" + EBENEN_NAMEN[n - 1][0].replace(/^D(as|ie) /, "") + ")"; }).join(", ") + "." : "") + (da.length ? (fehlt.length ? " " : "") + "Bring ihr, was du schon hast: " + da.map(function (n) { return KRAEUTER[n]; }).join(", ") + "." : ""); return { offen: t, fund: t || "Geh zu Afra.", fertig: "Afra hat dir vier Sude gekocht. Was sie gekocht hat, bleibt dir." }; })(),
    gegenholz: { offen: "Irgendwo ganz unten hängt das Kerbholz von Hollenfurt. Walburga sagt, du sollst es zerbrechen.",
      fertig: "Das Kerbholz von Hollenfurt ist zerbrochen. Der Pfandherr kann vom Dorf nichts mehr verlangen." }
  }[id] || {})[st] || "";
}
