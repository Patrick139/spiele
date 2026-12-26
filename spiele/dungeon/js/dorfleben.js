// dorfleben.js — was es im Dorf ausser den Leuten gibt: das Wirtshaus, die Thalers, die Bruecke, das Fuhrwerk, Afras Ziege, das eigene Haus
// und die Spuren im Schnee (Aufgabe von Utz). Was hier steht, haengt davon ab, was unten geschehen ist: An der Wirtshaustuer reden sie
// ueber das, was man gerade getan hat, und wer im Keller des Pfarrers war, hat danach Besuch gehabt.
// Fuer die Sprache gilt der Kopf von geschichte.js. Kein Modul; globale Funktionen. Nutzt aufgaben.js (kennt, merken), dorfleute.js, dorf.js.

function imKellerGewesen() { var b = zustand.beweise || {}; return !!(b.k_riemen || b.k_bank || b.k_wanne || b.k_loch); }

// ---- An der Wirtshaustuer ---------------------------------------------------------------------------------------------
// [Merkwort, wann, Seiten]; jedes Gespraech hoert man einmal. Ist nichts Neues dabei, kommt der letzte Text.
var WIRTSHAUS = [
  ["auf", function () { return true; }, function (h) { return [
    S("", "Die Tür ist zu, aber drinnen sind viele. Du legst das Ohr ans Holz."),
    S("", je(h, "„Jetzt geht der Garrick auch noch hinunter.“ „Und, kommt er wieder?“ Darauf sagt keiner etwas. Dann hörst du nur noch die Krüge.",
               "„Jetzt geht die Mara auch noch hinunter.“ „Und, kommt sie wieder?“ Darauf sagt keiner etwas. Dann hörst du nur noch die Krüge.",
               "„Jetzt geht der Mesner auch noch hinunter.“ „Und, kommt er wieder?“ Darauf sagt keiner etwas. Dann hörst du nur noch die Krüge."))]; }],
  ["flucht", function () { return zustand.verfolgung; }, function () { return [
    S("", "„Er ist gerannt.“ „Wer?“ „Hochwürden. Mitten durch die Kirche.“ Einer fängt an zu lachen. Er hört lange nicht auf, und keiner lacht mit.")]; }],
  ["bote", function () { return !!(zustand.beweise || {}).k_bank; }, function () { return [
    S("", "„Und wenn einer nach dem Boten fragt?“ „Dann ist nie einer da gewesen.“ Ein Stuhl ruckt. „Habt ihr das alle gehört?“ Ja, sagen sie, einer nach dem anderen.")]; }],
  ["wein", function () { return kennt("unhold1"); }, function () { return [
    S("", "„Der Wein ist aus.“ „Dann schick wen in den Keller hinunter.“ „Dort ist keiner mehr, der ihn abfüllt.“ Eine Weile hörst du gar nichts. „Ich hab eh nie gefragt, was da drin ist“, sagt der Wirt.")]; }],
  ["zeugen", function () { return zeugenZahl() >= 3; }, function () { return [
    S("", "„Der Brandt will reden. Die Agnes auch.“ „Was sollen die schon sagen?“ „Das, was wir alle wissen.“ Dann schiebt jemand den Riegel vor.")]; }],
  ["unten", function () { return zustand.tiefste >= 2; }, function (h) { return [
    S("", je(h, "„Er ist wieder da. Ich hab ihn über den Platz gehen sehen.“ „Dann weiß er es jetzt.“ „Dann soll er es für sich behalten, so wie wir.“",
               "„Sie ist wieder da. Ich hab sie über den Platz gehen sehen.“ „Dann weiß sie es jetzt.“ „Dann soll sie es für sich behalten, so wie wir.“",
               "„Er ist wieder da. Ich hab ihn über den Platz gehen sehen.“ „Dann weiß er es jetzt.“ „Dann soll er es für sich behalten, so wie wir.“"))]; }],
  ["mantel", function () { return kennt("mantelmann"); }, function () { return [           // der steht im Zimmer des Pfarrers (orte2.js)
    S("", "„Einer im grauen Mantel war da. Gute Stiefel, feine Hände.“ „Und, was hat er wollen?“ „Nur wissen, wann es so weit ist.“ „Was hast du gesagt?“ „Bald, hab ich gesagt.“ Dann reden sie ganz schnell über das Wetter.")]; }]
];
function wirtshausSeiten(h) {
  var neu = WIRTSHAUS.filter(function (w) { return !kennt("wirt_" + w[0]) && w[1](); })[0];
  if (neu) { merken("wirt_" + neu[0]); return neu[2](h); }
  return [S("", "Drinnen ist es still. Kein Krug, keine Stimme. Du hältst die Luft an und horchst. Auf der anderen Seite der Tür hält auch jemand die Luft an.")];
}
function wirtshausNeu() { return WIRTSHAUS.some(function (w) { return !kennt("wirt_" + w[0]) && w[1](); }); }

// ---- Die Thalers: Es klopft zurueck. Wer spaeter unten an der richtigen Stelle steht, hoert, wer da geklopft hat (orte2.js) ---------
function thalerSeiten() {
  if (!kennt("klopf1")) { merken("klopf1"); sfx("zurueckklopfen"); return [S("", "Die Läden sind zugenagelt, und auf der Schwelle liegt Schnee. Da ist seit Tagen keiner gegangen. Du klopfst dreimal. Drinnen klopft es zurück, dreimal, genau wie du.")]; }
  if (!kennt("klopf2")) { merken("klopf2"); sfx("zurueckklopfen"); return [S("", "Du klopfst noch einmal. Diesmal kommt es von weiter unten.")]; }
  if (kennt("klopf_unten") && !kennt("klopf3")) { merken("klopf3"); return [S("", "Du hebst die Hand und lässt sie wieder sinken. Du weißt jetzt, wer da unten zurückgeklopft hat.")]; }
  return [S("", "Du klopfst nicht mehr.")];
}

// ---- Ueber das Gelaender geschaut -------------------------------------------------------------------------------------------
function brueckeSeiten() {
  if (!kennt("eis1")) { merken("eis1"); return [S("", "Das Wasser ist schwarz und an den Rändern schon zugefroren. Unter dem Eis treibt langsam ein Hut vorbei.")]; }
  if (zustand.tiefste >= 2 && !kennt("eis2")) { merken("eis2"); return [S("", "Der Hut ist weg. An einer Stelle ist das Eis angelaufen, als hätte jemand von unten dagegengehaucht.")]; }
  return [S("", "Wasser und Eis. Du gehst lieber weiter.")];
}

// ---- Das Fuhrwerk auf der Landstrasse ----------------------------------------------------------------------------------------
function wagenSeiten() {
  var stiefel = !!(zustand.beweise || {}).k_wanne, s = [];
  if (!kennt("wagen")) { merken("wagen"); s.push(
    S("", "Ein Fuhrwerk, halb eingeschneit. Die Pferde sind weg. Das Geschirr ist nicht gerissen, jemand hat es aufgemacht und ordentlich an den Haken gehängt."),
    S("", "Unter der Plane stehen Fässer. Sie sind alle leer. Auf jedes hat jemand mit Kreide geschrieben: „Sankt Verena, Keller“.")); }
  if (stiefel && !kennt("wagen_geld")) { merken("wagen_geld"); s.push(mitTun(S("", "Auf dem Bock steht noch ein Paar Socken zum Trocknen. Die Stiefel dazu hast du unten gesehen, vor der Wanne. Unter dem Sitz liegt sein Geldbeutel. Du nimmst ihn mit."), function () { geldGeben(zustand, 40); sfx("muenze"); popup(zustand, zustand.spieler.x, zustand.spieler.y - 30, "+40", "#f0cf6a"); })); }
  return s.length ? s : [S("", stiefel ? "Es hat weiter geschneit. Von den Socken schauen nur noch die Spitzen heraus." : "Es hat weiter geschneit. Bald sieht man den Wagen gar nicht mehr.")];
}

// ---- Afras Ziege ----------------------------------------------------------------------------------------------------------------
function ziegeSeiten() {
  if (zustand.tiefste >= 2) return [S("", "Sie hat gelbe Augen mit einem Strich quer durch. Genau solche Augen hast du unten auch gesehen. Nur weiter oben.")];
  return [S("", "Die Ziege kaut und schaut dich an. Von allen im Dorf ist sie die Erste, die nichts von dir wissen will.")];
}

// ---- Das eigene Haus: Wer im Keller des Pfarrers war, hat Besuch gehabt ------------------------------------------------------------
function hausSeiten(h) {
  if (imKellerGewesen() && !kennt("besuch")) {
    merken("besuch"); var tuer = je(h, "Deine Haustür ist zu. Seit dem Martinstag ist sie offen gestanden.", "Deine Haustür steht offen. Du hast sie zugemacht, das weißt du genau.", "Deine Kammertür steht offen. Du hast sie zugemacht, das weißt du genau."), zettel = S("", "Neben dem Löffel liegt ein Zettel, in einer ordentlichen Schrift: „Du warst bei mir, da war ich auch bei dir. Geklopft habe ich. Iss, solange sie warm ist.“");
    zettel.wahl = [
      { text: "(Du isst die Suppe.)", tun: function () { merken("suppe_ja"); zustand.wein = true; spielSpeichern(); }, antwort: [S("", "Sie schmeckt gut. Sie schmeckt genau wie die von deiner Mutter. Er kann nicht wissen, wie die geschmeckt hat."), S("", "Satt bist du auch. Beim nächsten Abstieg hast du " + WEIN_LEBEN + " Leben mehr.")] },
      { text: "(Du schüttest sie in den Schnee.)", tun: function () { merken("suppe_nein"); }, antwort: [S("", "Den leeren Teller stellst du zurück auf den Tisch. Dann schiebst du die Truhe vor die Tür und gehst durchs Fenster hinaus.")] }];
    return [S("", tuer),
      S("", "Drinnen ist aufgeräumt. Der Boden ist gekehrt, das Bett ist gemacht." + je(h, "", " Die zwei Teller sind abgewaschen und stehen im Regal.", "") + " Auf dem Tisch steht ein Teller Suppe. Sie dampft noch."), zettel];
  }
  if (kennt("suppe_spaeter") && !kennt("suppe_weiter")) {
    merken("suppe_weiter");
    return [S("", kennt("suppe_ja") ? "Der Teller ist abgewaschen und steht im Regal. Du warst das nicht." : "Die Truhe steht noch vor der Tür, so wie du sie hingeschoben hast. Auf dem Tisch steht der Teller. Er ist wieder voll, und er dampft.")];
  }
  if (!kennt("haus")) { merken("haus"); return HAUS_TEXTE[h]; }
  return [S("", je(h, "Der Platz auf der Bank ist leer. Du gehst wieder.",
    kennt("besuch") ? "Du holst die zwei Teller aus dem Regal und stellst sie wieder auf den Tisch." : "Die zwei Teller stehen noch da. Du gehst wieder.",
    "Das letzte E schaut immer noch in die falsche Richtung. Du gehst wieder."))];
}
// Dann brennt dort Licht, und man sieht es schon bei der Ankunft (spiel.js insDorf, gl_karte.js haus)
function hausNeu() { return imKellerGewesen() && !kennt("besuch") || kennt("suppe_spaeter") && !kennt("suppe_weiter"); }
// Was der Pfarrer an der naechsten Treppe dazu sagt (ambros.js)
function suppeSatz() {
  if (kennt("suppe_gesagt") || !(kennt("suppe_ja") || kennt("suppe_nein"))) return [];
  merken("suppe_gesagt");
  return [S(PFANDHERR, kennt("suppe_ja") ? "Du hast aufgegessen, das hat mich gefreut. Das Rezept ist von deiner Mutter. Man glaubt gar nicht, was die Leute alles beichten." : "Die Suppe hättest du nicht wegschütten müssen. Ich habe genug davon.")];
}

// ---- Spuren im Schnee (Utz) ----------------------------------------------------------------------------------------------------------
// Drei Stellen nacheinander; dazwischen Stiefelabdruecke und der Strich vom Spaten (gl_welt.js, dorfgrafik2.js zeichnen SPUR_TRITTE).
var SPUR = [[42.8, 13.4], [40, 16.6], [34, 17.4], [28.4, 18.2], [27.7, 21.6], [28.3, 25.4], [25.6, 29.6], [21.4, 34.6], [15.4, 37.6], [12.1, 36.7]];
var SPUR_ORTE = [[42.4, 13.2], [28.4, 25.6], [12.1, 36.8]];
var SPUR_TRITTE = (function () {
  var l = [], rest = 0, n = 0;
  for (var i = 1; i < SPUR.length; i++) {
    var a = SPUR[i - 1], b = SPUR[i], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy), ux = dx / d, uy = dy / d, w = Math.atan2(dy, dx), t = rest;
    for (; t < d; t += 0.52, n++) { var s = n % 2 ? 0.15 : -0.15; l.push([a[0] + ux * t - uy * s, a[1] + uy * t + ux * s, w + (n % 2 ? 0.14 : -0.14)].concat(n % 2 ? [-uy * 0.26 - ux * 0.23, ux * 0.26 - uy * 0.23, -uy * 0.26 + ux * 0.66, ux * 0.26 + uy * 0.66] : [])); }
    rest = t - d;
  }
  return l;
})();
function spurenDa() { return aufgabe("spuren") === "offen" || aufgabe("spuren") === "fund"; }
function spurStand() { return kennt("spur2") ? 2 : (kennt("spur1") ? 1 : 0); }
function spurWeg(n) { return function () { return aufgabe("spuren") !== "offen" || spurStand() !== n; }; }
function spurSeiten(n) {
  return function (h) {
    if (n === 0) { merken("spur1"); return [S("", "Bei den Kreuzen ist die Erde aufgebrochen, und zwar von unten. Die Spuren fangen mitten im Loch an. Es sind große Stiefel. Daneben zieht sich ein Strich durch den Schnee, wie von einem Spaten.")]; }
    if (n === 1) { merken("spur2"); return [S("", "Hier ist er stehen geblieben. Die Abdrücke sind tief, er muss lange da gestanden sein. Von hier aus sieht man in jedes Fenster.")]; }
    return [S("", "Die Spuren enden vor " + je(h, "deiner Haustür", "deiner Haustür", "deiner Kammertür") + ". Zurück führen keine."),
      mitTun(S("", "Vor der Schwelle stecken zwei Stecken im Schnee, einer oben, einer unten. Du legst dich nicht dazwischen. Du siehst auch so, dass der Abstand genau für dich passt."), function () { aufgabeSetzen("spuren", "fund"); })];
  };
}
// Utz: das Angebot und wie es ausgeht (dorfleute.js utzSeiten haengt es an)
function utzSpuren(h) {
  var st = aufgabe("spuren");
  if (st === "fund") return [
    S(UTZ, "Bis vor deine Tür? Und zwei Stecken, sagst du. So hat der alte Totengräber immer Maß genommen. Er hat gesagt, mit der Schnur verrechnet er sich."),
    unholdTot(2) ? S(UTZ, "Was, du hast ihn unten erschlagen? … Wann war das? Dann versteh ich das nicht. Die Spuren da sind von heute Nacht.") :
                   S(UTZ, "Der ist aber seit Wochen fort. Ein Loch wollt er noch fertig machen, hat er zur Agnes gesagt. Sperr zu heut Nacht. Und wenn du ihn unten triffst, dann sag ihm, er soll sich selber hineinlegen."),
    mitTun(S(UTZ, "Da, setz die auf. Die hab ich im Krieg getragen. Ich hab meinen Kopf noch, also taugt sie was."), function () { aufgabeFertig("spuren"); })];
  if (st === "offen") return [S(UTZ, ["Hast du dir das angeschaut? Sie fangen bei den Kreuzen an, neben der Kapelle.", "Von den Kreuzen ist er zum Brunnen herunter. Geh weiter, ich bleib bei der Laterne.", "Vom Brunnen geht es weiter, den Hauptweg hinunter und dann nach links. Ich schau lieber nicht hin, wo."][spurStand()])];
  if (st !== "" || !kennt("utz")) return [];
  return [mitWahl(S(UTZ, "Wart noch. Jede Nacht gehen Spuren vom Friedhof weg. Weg, verstehst du, nicht hin. Ich bin dreißig Jahre Nachtwächter, aber da geh ich allein nicht hinterher."), [
    { text: "„Ich schau, wo sie hinführen.“", tun: annehmen("spuren"), antwort: [S(UTZ, "Bei den Kreuzen fangen sie an, neben der Kapelle. Und wenn dort einer steht, dann ruf laut. Ich komm dann. Wahrscheinlich.")] },
    { text: "„Das war ein Betrunkener.“", antwort: [S(UTZ, "Dann ist er jede Nacht gleich betrunken. Und er hat jede Nacht einen Spaten dabei.")] }])];
}
