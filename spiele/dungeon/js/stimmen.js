// stimmen.js — gesprochene Saetze: die Unholde, der Pfarrer, ein paar Stimmen ohne Gesicht. Jeder Satz steht hier als Text und liegt
// unter demselben Namen als Ton in stimmen_daten.js (MP3 als Text eingebettet, damit das Spiel ohne Server laeuft). Gesprochen hat sie
// ein Rechner mit der freien Stimme "Thorsten" (CC0), danach wurden sie tiefer und rauer gemacht: werkzeug/stimmen.py.
// Zu jedem Satz erscheint unten im Bild der Text; ohne Ton geht also nichts verloren. Was in Klammern steht, sind keine Worte, sondern Lachen und Atmen:
// Aufnahmen von Menschen (CC0), tiefer gemacht.
// Kein Modul; globale Funktionen. Nutzt audio.js, klang.js (ortAusgang).

// name: [wer (Verarbeitung in werkzeug/stimmen.py), Text, Name in der Untertitelzeile]
var KELLERMEISTER = "Der Kellermeister", TOTENGRAEBER = "Der Totengräber", GLOECKNER = "Der Glöckner", ABT = "Abt Severin";
var SAETZE = {
  keller_tuer: ["keller", "Elf Fässer sind voll. Eins fehlt noch.", "Hinter der Tür"],
  keller_auf: ["keller", "Dich hab ich noch nicht angezapft.", KELLERMEISTER],
  keller_lauf: ["keller", "Lauf nur. Ich kenn die Keller.", KELLERMEISTER],
  keller_still: ["keller", "Halt still, dann spritzt es nicht so.", KELLERMEISTER],
  keller_gut: ["keller", "Das ist ein guter Jahrgang.", KELLERMEISTER],
  keller_klopf: ["keller", "Mach auf. Ich hab Durst.", KELLERMEISTER],
  keller_lacht: ["keller", "(lacht)", ""],
  keller_tot: ["keller", "Jetzt lauf ich aus.", KELLERMEISTER],
  graeber_tuer: ["graeber", "Sechs Schuh tief. Wie immer.", "Hinter der Tür"],
  graeber_auf: ["graeber", "Dein Loch ist schon fertig.", TOTENGRAEBER],
  graeber_lauf: ["graeber", "Nicht weglaufen. Ich hab so lange gegraben.", TOTENGRAEBER],
  graeber_hin: ["graeber", "Leg dich hin.", TOTENGRAEBER],
  graeber_unten: ["graeber", "Ich bin gleich unter dir.", TOTENGRAEBER],
  graeber_lacht: ["graeber", "(lacht und hustet)", ""],
  graeber_tot: ["graeber", "Dann nehme ich das Loch.", TOTENGRAEBER],
  glocke_tuer: ["glocke", "Still. Da ist jemand.", "Hinter der Tür"],
  glocke_auf: ["glocke", "Ich höre dein Herz.", GLOECKNER],
  glocke_wo: ["glocke", "Wo bist du?", GLOECKNER],
  glocke_da: ["glocke", "Da bist du.", GLOECKNER],
  glocke_atem: ["glocke", "Du atmest so laut.", GLOECKNER],
  glocke_lacht: ["glocke", "(atmet)", ""],
  glocke_tot: ["glocke", "Endlich ist es still.", GLOECKNER],
  abt_tuer: ["abt", "Ich habe es nur unterschrieben.", "Hinter der Tür"],
  abt_auf: ["abt", "Knie dich hin. Hier knien alle.", ABT],
  abt_nichts: ["abt", "Ich habe von nichts gewusst.", ABT],
  abt_wo: ["abt", "Wo soll ich unterschreiben?", ABT],
  abt_brueder: ["abt", "Brüder! Er weiß es!", ABT],
  abt_brueder_f: ["abt", "Brüder! Sie weiß es!", ABT],
  abt_gewusst: ["abt", "Ich habe es gewusst! Ich habe es gewusst!", ABT],
  abt_tot: ["abt", "Sag der Marthe nichts.", ABT],
  ambros_e1: ["ambros1", "Grüß Gott, mein Kind. Komm nur herein.", "Eine Stimme von weit unten"],
  ambros_e2: ["ambros1", "Hast du dich verlaufen?", "Eine Stimme von weit unten"],
  ambros_e3: ["ambros2", "Du gehst ja immer noch weiter.", "Eine Stimme von weit unten"],
  ambros_e4: ["ambros3", "Hier unten gehört alles mir.", "Eine Stimme von weit unten"],
  ambros_n0: ["fluester", "Garrick.", ""],
  ambros_n1: ["fluester", "Mara.", ""],
  ambros_n2: ["fluester", "Anselm.", ""],
  ambros_k1: ["ambros1", "Du kommst spät.", "Pfarrer Ambros"],
  ambros_k2: ["ambros2", "Ist das alles?", "Ambros"],
  ambros_k3: ["ambros3", "Komm näher.", "Ambros"],
  ambros_flieh: ["ambros2", "Dann komm mir nach.", "Ambros"],
  ambros_lacht: ["ambros2", "(lacht)", ""],
  pfand_auf: ["pfand", "Hier zahlt jeder.", "Der Pfandherr"],
  pfand_name: ["pfand", "Dein Name steht schon drin.", "Der Pfandherr"],
  pfand_knie: ["pfand", "Auf die Knie.", "Der Pfandherr"],
  pfand_lacht: ["pfand", "(lacht)", ""],
  pfand_tot: ["pfand", "So war das nicht abgemacht.", "Der Pfandherr"],
  sterbend_1: ["sterbend", "Geh nicht zum Kellermeister.", "Ein sterbender Knecht"],
  sterbend_2: ["sterbend", "In den Fässern ist kein Wein.", "Ein sterbender Knecht"],
  beichte_1: ["beichte", "Na? Was hast du verschwiegen?", "Hinter dem Gitter"],
  beichte_2: ["beichte", "Das sagen alle, wenn es zu spät ist.", "Hinter dem Gitter"],
  beichte_3: ["beichte", "Dann bleib sitzen.", "Hinter dem Gitter"],
  kaefig_1: ["sterbend", "Mach auf. Bitte.", "Im Käfig"],
  kaefig_2: ["pfand", "Dann eben nicht.", ""],
  schaedel_1: ["fluester", "Ich hab es gewusst.", ""],
  schaedel_2: ["fluester", "Ich auch.", ""],
  schaedel_3: ["fluester", "Wir alle.", ""],
  fluester_1: ["fluester", "Hinter dir.", ""],
  fluester_2: ["fluester", "Dreh dich nicht um.", ""],
  fluester_3: ["fluester", "Geh heim.", ""],
  fluester_4: ["fluester", "Er schläft nicht.", ""]
};

var STIMME_PUFFER = {}, STIMME_LAUT = 1, STIMME_DUCKT = 0.2;      // so leise wird die Musik, waehrend jemand spricht
// Im Hall des Gewoelbes verwischen Worte: Der Hall kommt deshalb etwas spaeter und leiser als bei den Geraeuschen, und durch eine Tuer geht mehr durch.
var STIMME_HALL = 0.28, STIMME_VOR = 0.055, STIMME_TUER = 1250, STIMME_KLAR = 3;      // Anteil, Sekunden, Hz, dB
// Einen Satz sprechen. o: { x, y (Ort in der Welt; ohne = ueberall), dumpf (durch eine Tuer), laut, still (kein Untertitel) }
function sprechen(name, o) {
  o = o || {}; var s = SAETZE[name]; if (!s) return;
  AUDIO.zaehler[name] = (AUDIO.zaehler[name] || 0) + 1;                                      // Tests lesen mit
  if (!o.still && s[1] && s[1].charAt(0) !== "(") untertitel(s[2], s[1]);
  if (!AUDIO.g || !AUDIO.an || typeof STIMMEN === "undefined" || !STIMMEN[name]) return;
  var aus = o.x === undefined ? { ctx: AUDIO.g.ctx, t: AUDIO.g.sfx, n: AUDIO.g.hall, g: AUDIO.g } : ortAusgang(o.x, o.y, o.laut || 1, o.dumpf, true);
  if (aus) stimmePuffer(name, function (puffer) {
    var c = AUDIO.g.ctx, q = c.createBufferSource(), v = c.createGain(); q.buffer = puffer; v.gain.value = STIMME_LAUT * (o.x === undefined ? o.laut || 1 : 1);
    var klar = c.createBiquadFilter(); klar.type = "peaking"; klar.frequency.value = 2400; klar.Q.value = 0.7; klar.gain.value = STIMME_KLAR; q.connect(klar); klar.connect(v); v.connect(aus.t);
    var nass = c.createGain(), vor = c.createDelay(0.2); nass.gain.value = STIMME_HALL; vor.delayTime.value = STIMME_VOR; v.connect(nass); nass.connect(vor); vor.connect(aus.n); q.start();
    var m = AUDIO.g.musik.gain, t = c.currentTime; m.cancelScheduledValues(t); m.setTargetAtTime(MUSIK_PEGEL * STIMME_DUCKT, t, 0.1); m.setTargetAtTime(MUSIK_PEGEL, t + puffer.duration, 0.7);      // die Musik tritt kurz zurueck
  });
}
function stimmePuffer(name, fn) {
  if (STIMME_PUFFER[name]) { fn(STIMME_PUFFER[name]); return; }
  try {
    var roh = atob(STIMMEN[name]), b = new Uint8Array(roh.length); for (var i = 0; i < roh.length; i++) b[i] = roh.charCodeAt(i);
    AUDIO.g.ctx.decodeAudioData(b.buffer, function (p) { STIMME_PUFFER[name] = p; fn(p); }, function () { AUDIO.fehler = (AUDIO.fehler || 0) + 1; AUDIO.letzterFehler = "Stimme " + name; });
  } catch (e) { AUDIO.fehler = (AUDIO.fehler || 0) + 1; AUDIO.letzterFehler = name + ": " + e.message; }
}
function untertitel(wer, text) { zustand.untertitel = { wer: wer, text: text, t: 1.6 + text.length * 0.062 }; }
