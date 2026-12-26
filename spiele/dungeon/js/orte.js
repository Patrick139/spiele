// orte.js — die besonderen Raeume: Jeder hat etwas, das man nur dort findet, und jeder verraet sich schon an der Tuer.
// Welche es auf einer Ebene gibt, wuerfelt orteWaehlen; "immer" ist jedes Mal dabei. bauen stellt die Moebel auf (karte.js ruft es beim
// Erzeugen der Ebene), besetzen die Gegner (gegner.js), und in ebene.ortFunde liegt, was man mit E ansehen kann.
// Kein Modul; globale Funktionen. Nutzt karte.js, geschichte.js (S, mitTun, je), bildschirme.js (dialogStart), wache.js (wecken),
// stimmen.js (sprechen), gegner.js. Bilder: gl_moebel.js (3D), ortebild.js (klassisch).

// ---- Hilfen ---------------------------------------------------------------------------------------------
function moebel(e, art, x, y, w, sperre, mehr) {                       // x, y in Kacheln (Mitte = .5); sperre: die Kachel ist verstellt
  var m = Object.assign({ art: art, x: x, y: y, w: w || 0 }, mehr || {}); e.moebel.push(m);
  if (sperre) { var gx = Math.floor(x), gy = Math.floor(y); if (e.feld[gy][gx] === 1) e.feld[gy][gx] = SPERRE; }
  return m;
}
function vorTuer(e, x, y) { return kachelAn(e, x + 1, y) === TUER || kachelAn(e, x - 1, y) === TUER || kachelAn(e, x, y + 1) === TUER || kachelAn(e, x, y - 1) === TUER; }
function platzFrei(e, x, y) { return kachelAn(e, x, y) === 1 && !vorTuer(e, x, y); }
function ortFund(e, x, y, hinweis, tun, mehr) { var f = Object.assign({ art: "ort", x: (x + 0.5) * KACHEL, y: (y + 0.5) * KACHEL, hinweis: hinweis, tun: tun, gelesen: false }, mehr || {}); (e.ortFunde = e.ortFunde || []).push(f); return f; }
function leiche(e, x, y, art, pose, blick) { (e.leichen = e.leichen || []).push({ x: x, y: y, art: art, pose: pose || "liegt", blick: blick === undefined ? Math.random() * 6.28 : blick, id: Math.floor(x * 7 + y * 13) }); }
function sitzend(e, nr, x, y, art, blick) { var g = gegnerBasis((x + 0.5) * KACHEL, (y + 0.5) * KACHEL, art, nr); g.haltung = "sitzt"; g.blick = blick; return g; }
// Aus dem Boden, aus dem Sarg, hinter einem: gleich auf der Jagd, mit kurzem Auftritt
function auftauchen(z, x, y, art, verzug) {
  var gx = Math.floor(x / KACHEL), gy = Math.floor(y / KACHEL); if (!begehbar(z.ebene, gx, gy)) return null;
  var g = gegnerBasis(x, y, art, z.ebenenNr); g.zustand = "jagd"; g.auftritt = 0.6 + (verzug || 0); g.traege = 1.2; z.gegner.push(g); return g;
}
function raumTueren(z, r) { return z.ebene.tueren.filter(function (t) { return t.raum === r; }); }
// Die Falle schnappt zu. Sobald in dem Raum keiner mehr hinter einem her ist, gehen die Tueren von selbst wieder auf (falleSchritt).
function tuerenZuschlagen(z, r) { raumTueren(z, r).forEach(function (t) { tuerSchliessen(z, t, "wind"); }); r.falle = 5; }
function falleSchritt(z, r, dt) {
  r.falle -= dt; if (r.falle > 0) return;
  if (z.gegner.some(function (g) { return !g.tot && (g.zustand !== "idle" || g.weckT > 0) && inRaum(r, g.x, g.y); })) { r.falle = 0.6; return; }
  r.falle = 0; raumTueren(z, r).forEach(function (t) { tuerOeffnen(z, t, "wind"); });
}
function sitzendeWecken(z, r, n, von, bis) {                            // die ersten n im Raum stehen auf, einer nach dem anderen
  z.gegner.filter(function (g) { return !g.tot && g.zustand === "idle" && inRaum(r, g.x, g.y); }).slice(0, n).forEach(function (g) { g.weckT = von + Math.random() * (bis - von); });
}
function fundErledigt(z, f) { f.verbraucht = true; f.gelesen = true; }
function beuteHin(z, x, y, quelle) { beuteFallen(z, x, y, quelle || "truhe"); }

function orteWaehlen(nr, n) {
  var fest = [], frei = []; Object.keys(ORTE).forEach(function (o) { if (ORTE[o].ebene !== nr || ORTE[o].halle) return; (ORTE[o].immer ? fest : frei).push(o); });
  while (fest.length < n && frei.length) fest.push(frei.splice(zufall(0, frei.length - 1), 1)[0]);
  return fest;
}

var ORTE = {
  // ================= 1. Das Archiv =================
  schreibstube: { ebene: 1, mass: [7, 8, 5, 6],
    bauen: function (e, r) {
      r.sitze = []; for (var y = 0; y < 2; y++) for (var x = 0; x < 3; x++) { var gx = r.x + 2 + x * 2 + (r.w > 9 ? 0 : 0), gy = r.y + 2 + y * 2; if (!platzFrei(e, gx, gy) || !platzFrei(e, gx, gy + 1)) continue; moebel(e, "schreibpult", gx + 0.5, gy + 0.5, 0, true); r.sitze.push([gx, gy + 1]); }
      r.dahinter = function (z) { return z.gegner.some(function (g) { return !g.tot && g.haltung === "sitzt" && g.heim === r; }) ? { text: "Dahinter kratzen Federn.", ton: "federn", pause: 2.1 } : undefined; };
      var f = ortFund(e, r.x + r.w - 2, r.y + 1, "Auf das Blatt schauen", function (z) {
        fundErledigt(z, f);
        dialogStart([S("", "Auf jedem Blatt steht derselbe Satz, immer wieder, von oben bis unten: „Es ist nichts gewesen.“ Es sind Hunderte Blätter."),
                     S("", "Dann hört das Kratzen auf. Drei von ihnen haben den Kopf gehoben und schauen dich an. Die anderen schreiben weiter.")], null, function () { sitzendeWecken(z, r, 3, 0.1, 1.6); beuteHin(z, f.x, f.y + 26); });
      }, { sorte: "pult" });
    },
    besetzen: function (e, r, nr) { return r.sitze.map(function (p, i) { return sitzend(e, nr, p[0], p[1], i % 3 === 1 ? "skelett" : "zombie", -Math.PI / 2); }); } },

  speisesaal: { ebene: 1, mass: [8, 9, 5, 5],
    bauen: function (e, r) {
      var y = r.y + 3, x; r.sitze = []; for (x = r.x + 3; x < r.x + r.w - 2; x++) if (platzFrei(e, x, y)) { moebel(e, "tafel", x + 0.5, y + 0.5, 0, true, { nr: x }); if ((x - r.x) % 2) { if (platzFrei(e, x, y - 1)) r.sitze.push([x, y - 1, Math.PI / 2]); if (platzFrei(e, x, y + 1)) r.sitze.push([x, y + 1, -Math.PI / 2]); } }
      r.dahinter = function (z) { return r.still ? undefined : { text: "Dahinter klirrt ein Löffel in einer Schüssel.", ton: null, pause: 3 }; };
      var f = ortFund(e, r.x + 2, y, "An den freien Platz treten", function (z) {
        fundErledigt(z, f); r.still = true; var sp = z.spieler, s = S("", "Die Suppe riecht gut. Du hast seit gestern nichts gegessen.");
        s.wahl = [{ text: "(Du isst sie.)", antwort: [S("", "Sie ist heiß und dick, und dir wird warm bis in die Finger. Als du die Schüssel abstellst, haben alle am Tisch den Kopf gehoben.")], fertig: function () { sp.leben = sp.lebenMax; popup(z, sp.x, sp.y - 46, "Satt und warm", "#ffd9a0"); tuerenZuschlagen(z, r); sitzendeWecken(z, r, 9, 0.4, 3.2); } },
                  { text: "(Du lässt sie stehen.)", antwort: [S("", "Du gehst einen Schritt zurück. Keiner rührt sich. Nur dein Stuhl ist jetzt vom Tisch weggerückt, und du hast ihn nicht angefasst.")] }];
        dialogStart([S("", "An der Tafel sitzen Mönche, die Gesichter in den Schüsseln, schon lange tot. Ein Platz ist frei. Die Suppe dort dampft noch, und daneben liegt ein Zettel mit deinem Namen."), s], null, null);
      }, { sorte: "stuhl" });
    },
    besetzen: function (e, r, nr) { var l = []; r.sitze.forEach(function (p, i) { if (i % 3 === 1 && l.length < 3) l.push(sitzend(e, nr, p[0], p[1], "zombie", p[2])); else leiche(e, p[0] + 0.5, p[1] + 0.5, i % 2 ? "skelett" : "zombie", "sitzt", p[2]); }); return l; } },

  beichtstuhl: { ebene: 1, mass: [5, 6, 4, 5],
    bauen: function (e, r) {
      var x = r.cx, y = r.y + 1; moebel(e, "beichtstuhl", x + 0.5, y + 0.45, 0, true); moebel(e, "kerzen", x + 1.6, y + 0.5, 0, false); moebel(e, "kerzen", x - 0.6, y + 0.5, 0, false);
      r.dahinter = function () { return r.still ? undefined : { text: "Dahinter räuspert sich jemand.", ton: "murmeln", pause: 4 }; };
      var f = ortFund(e, x, y + 1, "Dich in den Beichtstuhl setzen", function (z) {
        fundErledigt(z, f); r.still = true; sprechen("beichte_1", { x: f.x, y: f.y, still: true });
        var s = S("", "Hinter dem Gitter atmet jemand. „Na?“, sagt eine Männerstimme. „Was hast du verschwiegen?“");
        s.wahl = [
          { text: je(HELD, "„Elsa war so still. Ich hab nicht gefragt.“", "„Jonas wollte nicht mehr hin. Ich hab nichts gesagt.“", "„Ich hab es gewusst. Dreißig Jahre lang.“"), antwort: [
            mitTun(S("", "„Das sagen alle, wenn es zu spät ist“, sagt die Stimme."), function () { sprechen("beichte_2", { x: f.x, y: f.y, still: true }); }),
            S("", "Du reißt den Vorhang auf der anderen Seite auf. Da sitzt keiner. Auf der Bank liegt fingerdick Staub, ohne einen einzigen Abdruck. Nur mittendrin liegt etwas für dich.")], fertig: function () { beuteHin(z, f.x, f.y + 20, "elite"); z.traenke.push({ x: f.x - 20, y: f.y + 16 }); } },
          { text: "„Nichts.“", antwort: [mitTun(S("", "„Dann bleib sitzen“, sagt die Stimme. Auf deiner Seite geht der Vorhang zu, und keiner hat ihn angefasst."), function () { sprechen("beichte_3", { x: f.x, y: f.y, still: true }); })], fertig: function () { tuerenZuschlagen(z, r); auftauchen(z, f.x, f.y + 56, "zombie", 0.4); auftauchen(z, f.x + 40, f.y + 30, "zombie", 1.4); } },
          { text: "(Du stehst auf und gehst.)", antwort: [S("", "Als du an der Tür bist, sagt hinter dir jemand leise deinen Namen.")], fertig: function () { sprechen("ambros_n" + HELD, { laut: 0.9 }); } }];
        dialogStart([s], null, null);
      }, { sorte: "unsichtbar" });
    } },

  // ================= 2. Das Beinhaus =================
  graeber: { ebene: 2, immer: true, mass: [7, 8, 5, 6],
    bauen: function (e, r) {
      r.graeber = []; for (var y = 0; y < 2; y++) for (var x = 0; x < 3; x++) { var gx = r.x + 2 + x * 2, gy = r.y + 1 + y * 2 + (r.h > 7 ? y : 0); if (platzFrei(e, gx, gy) && platzFrei(e, gx, gy + 1)) { moebel(e, "grab", gx + 0.5, gy + 0.5, 0, true, { frisch: r.graeber.length === 0 }); r.graeber.push([gx, gy]); } }
      var g = r.graeber[0]; if (!g) return;
      var f = ortFund(e, g[0], g[1] + 1, "Das Brett am frischen Grab lesen", function (z) {
        fundErledigt(z, f);
        dialogStart([S("", "Das Grab ist frisch. Der Spaten steckt noch in der Erde. Auf dem Brett steht „" + HELDEN[HELD].name + "“, und darunter das heutige Datum."),
                     S("", unholdTot(2) ? "Der es ausgehoben hat, liegt inzwischen selbst in einem." : "Wer das gegraben hat, kann nicht weit sein.")], null, function () {
          r.graeber.slice(1).sort(function () { return Math.random() - 0.5; }).slice(0, 2).forEach(function (q, i) { auftauchen(z, (q[0] + 0.5) * KACHEL, (q[1] + 1.5) * KACHEL, i ? "skelett" : "zombie", 0.5 + i * 1.1); }); });
      }, { sorte: "unsichtbar" });
    } },

  sargkammer: { ebene: 2, mass: [7, 8, 5, 6],
    bauen: function (e, r) {
      var l = [], inhalt = ["klopft", "toter", "geld", "toter", "trank", "leer"].sort(function (a, b) { return a === "klopft" ? -1 : (b === "klopft" ? 1 : Math.random() - 0.5); });
      for (var y = 0; y < 2; y++) for (var x = 0; x < 3; x++) { var gx = r.x + 2 + x * 2, gy = r.y + 1 + y * 2 + (r.h > 7 ? y : 0); if (platzFrei(e, gx, gy) && platzFrei(e, gx, gy + 1)) l.push([gx, gy]); }
      l.sort(function () { return Math.random() - 0.5; });
      l.forEach(function (p, i) {
        var m = moebel(e, "sarg", p[0] + 0.5, p[1] + 0.5, 0, true), was = inhalt[i];
        var f = ortFund(e, p[0], p[1] + 1, was === "klopft" ? "Den Sarg aufmachen, in dem es klopft" : "Den Sarg aufmachen", function (z) {
          fundErledigt(z, f); m.offen = true; r.klopft = r.klopft && was !== "klopft"; sfxOrt("tuerauf", f.x, f.y); z.ebene.moebelStand = (z.ebene.moebelStand || 0) + 1;
          if (was === "klopft") dialogStart([S("", "Drinnen liegt ein Mönch. Die Fingernägel sind ihm abgebrochen, und von innen hat er in den Deckel gekratzt: ICH LEBE."), S("", "Du hältst ihm die Hand vor den Mund. Da ist kein Atem. Er ist kalt, und er ist es schon seit Jahren. Geklopft hat er trotzdem.")], null, function () { beuteHin(z, f.x, f.y + 20); });
          else if (was === "toter") { var g = auftauchen(z, f.x, f.y, Math.random() < 0.5 ? "zombie" : "skelett", -0.3); if (g) rufLaut(g); z.schuettelMs = 200; }
          else if (was === "geld") { muenzenFallen(z, f.x, f.y + 12, 14 + zufall(0, 10)); popup(z, f.x, f.y - 30, "Grabbeigaben", "#ffe08a"); }
          else if (was === "trank") z.traenke.push({ x: f.x, y: f.y + 10 });
          else dialogStart([S("", "Der Sarg ist leer. Das Kissen ist noch warm.")], null, null);
        }, { sorte: "unsichtbar" });
        if (was === "klopft") { r.klopft = true; r.klopfX = f.x; r.klopfY = f.y - 20; }
      });
      r.dahinter = function () { return r.klopft ? { text: "Dahinter klopft jemand.", ton: "klopfen", pause: 3.4 } : undefined; };
      r.schritt = function (z, dt, d) { if (!r.klopft || d > 300) return; r.klopfT = (r.klopfT || 0) - dt; if (r.klopfT <= 0) { r.klopfT = 4.5 + Math.random() * 2; sfxOrt("klopfen", r.klopfX, r.klopfY); } };
    } },

  betende: { ebene: 2, mass: [6, 8, 5, 6],
    bauen: function (e, r) {
      var x = r.cx, y = r.y + 1; moebel(e, "statuetuch", x + 0.5, y + 0.4, 0, true); moebel(e, "kerzen", x - 0.7, y + 0.45, 0, false); moebel(e, "kerzen", x + 1.7, y + 0.45, 0, false); r.knie = [];
      for (var gy = r.y + 3; gy < r.y + r.h - 1; gy++) for (var gx = r.x + 1; gx < r.x + r.w - 1; gx++) if ((gx + gy) % 2 && platzFrei(e, gx, gy)) r.knie.push([gx, gy]);
      r.dahinter = function (z) { return r.still ? undefined : { text: "Dahinter beten welche.", ton: "beten", pause: 2.3 }; };
      r.schritt = function (z, dt, d) { if (r.still || d > 340) return; r.betT = (r.betT || 0) - dt; if (r.betT <= 0) { r.betT = 2.2; sfxOrt("beten", (r.cx + 0.5) * KACHEL, (r.cy + 0.5) * KACHEL, 0.8); } if (z.gegner.some(function (g) { return g.heim === r && g.zustand !== "idle"; })) r.still = true; };
      var f = ortFund(e, x, y + 1, "In die Schale greifen", function (z) {
        fundErledigt(z, f); r.still = true; muenzenFallen(z, f.x, f.y + 8, 22 + zufall(0, 14));
        dialogStart([S("", "In der Schale liegen Kreuzer, ein Ring und ein Zahn. Du nimmst alles bis auf den Zahn."), S("", "Hinter dir hat das Beten aufgehört.")], null, function () { sitzendeWecken(z, r, 9, 0.2, 2.4); });
      }, { sorte: "schale" });
    },
    besetzen: function (e, r, nr) { var l = [], p = r.knie.slice().sort(function () { return Math.random() - 0.5; }); p.forEach(function (q, i) { if (i < 3) l.push(sitzend(e, nr, q[0], q[1], i === 1 ? "skelett" : "zombie", -Math.PI / 2)); else if (i < 8) leiche(e, q[0] + 0.5, q[1] + 0.5, i % 2 ? "skelett" : "zombie", "kniet", -Math.PI / 2); }); return l; } },

  schaedelwand: { ebene: 2, mass: [6, 7, 4, 5],
    bauen: function (e, r) {
      kahleWand(e, r); for (var x = r.x + 1; x < r.x + r.w - 1; x++) moebel(e, "schaedelwand", x + 0.5, r.y + 1, 0, false, { nr: x });
      r.dahinter = function () { return r.still ? undefined : { text: "Dahinter flüstern viele durcheinander.", ton: null, pause: 6, fn: function () { sprechen(["schaedel_1", "schaedel_2", "schaedel_3"][zufall(0, 2)], { dumpf: true, still: true, laut: 0.8 }); } }; };
      var f = ortFund(e, r.cx, r.y + 1, "Das Ohr an die Schädel legen", function (z) {
        fundErledigt(z, f); r.still = true; sprechen("schaedel_1", { x: f.x - 40, y: f.y, still: true }); setTimeout(function () { sprechen("schaedel_2", { x: f.x + 50, y: f.y, still: true }); }, 1500); setTimeout(function () { sprechen("schaedel_3", { x: f.x, y: f.y, still: true }); }, 2600);
        dialogStart([S("", "Zuerst rauscht es nur. Dann hörst du sie. „Ich hab es gewusst“, sagt einer. „Ich auch“, sagt der Nächste. „Wir alle“, sagen sie zusammen."), S("", "Einer ganz unten in der Ecke spricht dich an. Er hat gesehen, wo sie den Schlüssel hingebracht haben, und wo die Treppe ist. Er will nichts dafür. Er will es nur einmal jemandem gesagt haben.")], null, function () { wegZeigen(z); });
      }, { sorte: "unsichtbar" });
    } },

  // ================= 3. Die Sakristei =================
  spiegelsaal: { ebene: 3, mass: [6, 8, 5, 6],
    bauen: function (e, r) {
      kahleWand(e, r); for (var x = r.x + 1; x < r.x + r.w - 1; x++) if (x !== r.cx && !vorTuer(e, x, r.y + 1)) moebel(e, "spiegel", x + 0.5, r.y + 1.12, 0, false, { nr: x });
      var m = moebel(e, "spiegel", r.cx + 0.5, r.y + 1.12, 0, false, { gross: true });
      r.dahinter = function (z) { return r.still ? undefined : { text: "Dahinter steht jemand. Er atmet genauso wie du.", ton: null }; };
      var f = ortFund(e, r.cx, r.y + 1, "In den großen Spiegel schauen", function (z) {
        fundErledigt(z, f); r.still = true;
        dialogStart([S("", "Du siehst dich im Spiegel. Du hebst die Hand, und das Bild hebt die Hand."), S("", "Dann lächelt es. Du hast nicht gelächelt.")], null, function () {
          m.kaputt = true; z.ebene.moebelStand = (z.ebene.moebelStand || 0) + 1; sfxOrt("spiegel", f.x, f.y); z.schuettelMs = 320; z.finsterT = 1.2;
          var g = auftauchen(z, f.x, f.y + 14, "spiegelbild", 0); if (g) { g.elite = false; g.lohn = "elite"; } });
      }, { sorte: "unsichtbar" });
    } },

  gewandkammer: { ebene: 3, mass: [6, 8, 5, 5],
    bauen: function (e, r) {
      var reihen = [r.y + 2, r.y + 4], l = []; reihen.forEach(function (y, k) { for (var x = r.x + 2; x < r.x + r.w - 2; x++) if (platzFrei(e, x, y)) { var m = moebel(e, "gewaender", x + 0.5, y + 0.5, 0, true, { nr: x + k * 3 }); if (k === 0) l.push([x, y, m]); } });
      if (!l.length) return; var p = l[zufall(0, l.length - 1)]; p[2].fuesse = true;
      r.dahinter = function () { return { text: "Dahinter raschelt Stoff.", ton: "federn", pause: 4 }; };
      var f = ortFund(e, p[0], p[1] + 1, "Das Gewand ansehen, unter dem Füße stehen", function (z) {
        fundErledigt(z, f); var s = S("", "Lauter Messgewänder auf Stangen. Unter einem davon stehen zwei nackte graue Füße.");
        s.wahl = [{ text: "(Du ziehst es zur Seite.)", antwort: [S("", "Da hängt nur Stoff. Die Füße sind weg."), S("", "Hinter dir macht jemand einen Schritt.")], fertig: function () { p[2].fuesse = false; z.ebene.moebelStand = (z.ebene.moebelStand || 0) + 1; var g = auftauchen(z, z.spieler.x, z.spieler.y + 44, "zombie", 0) || auftauchen(z, z.spieler.x + 44, z.spieler.y, "zombie", 0); if (g) { eliteMachen(g); g.lohn = "elite"; } } },
                  { text: "(Du stichst durch den Stoff.)", antwort: [S("", "Es gibt nach wie ein voller Sack. Etwas seufzt, und dann fällt dir das ganze Gewand entgegen, mit dem, was darin steckt.")], fertig: function () { p[2].fuesse = false; z.ebene.moebelStand = (z.ebene.moebelStand || 0) + 1; beuteHin(z, f.x, f.y + 14); } },
                  { text: "(Du gehst leise weiter.)", antwort: [S("", "Die Zehen drehen sich mit, bis du an der Tür bist.")] }];
        dialogStart([s], null, null);
      }, { sorte: "unsichtbar" });
    } },

  orgel: { ebene: 3, mass: [7, 9, 5, 6],
    bauen: function (e, r) {
      var x = r.cx, y = r.y + 1; for (var i = -1; i <= 1; i++) moebel(e, "orgel", x + i + 0.5, y + 0.4, 0, true, { teil: i }); moebel(e, "kerzen", x - 1.7, y + 1.4, 0, false); moebel(e, "kerzen", x + 2.7, y + 1.4, 0, false);
      function spielt(z) { return z.gegner.some(function (g) { return !g.tot && g.heim === r && g.haltung === "sitzt" && g.zustand === "idle"; }); }
      r.dahinter = function (z) { return spielt(z) ? { text: "Dahinter spielt jemand Orgel.", ton: "orgel", pause: 3.1 } : undefined; };
      r.schritt = function (z, dt, d) { if (d > 520) return; r.orgT = (r.orgT || 0) - dt; if (r.orgT > 0) return; r.orgT = 3.05; if (spielt(z) && !(r.pauseT > 0)) sfxOrt("orgel", (x + 0.5) * KACHEL, (y + 0.5) * KACHEL, d < 200 ? 0.7 : 1); };
      r.beimOeffnen = function (z) { r.orgT = 4.5; };                                            // er hoert auf und lauscht; dann spielt er weiter
    },
    besetzen: function (e, r, nr) { var g = sitzend(e, nr, r.cx, r.y + 2, "beschwoerer", -Math.PI / 2); eliteMachen(g); g.haltung = "sitzt"; g.merktNah = 92; g.lohn = "elite"; return [g]; } },

  bettensaal: { ebene: 3, mass: [8, 9, 5, 6],
    bauen: function (e, r) {
      r.betten = []; [r.y + 1, r.y + r.h - 2].forEach(function (y, k) { for (var x = r.x + 1; x < r.x + r.w - 1; x += 2) if (platzFrei(e, x, y)) { var m = moebel(e, "bett", x + 0.5, y + 0.5, k ? Math.PI : 0, true, { nr: x + k }); r.betten.push([x, y, k, m]); } });
      if (!r.betten.length) return; r.betten.sort(function () { return Math.random() - 0.5; }); r.betten[0][3].gewoelbt = true;
      r.dahinter = function () { return r.still ? undefined : { text: "Dahinter schlafen welche. Einer schnarcht.", ton: "schnarchen", pause: 3.2 }; };
      r.schritt = function (z, dt, d) { if (r.still || d > 330) return; r.schnT = (r.schnT || 0) - dt; if (r.schnT <= 0) { r.schnT = 3.4; sfxOrt("schnarchen", (r.betten[0][0] + 0.5) * KACHEL, (r.betten[0][1] + 0.5) * KACHEL, 0.9); } };
      var b = r.betten[0], f = ortFund(e, b[0], b[1] + (b[2] ? -1 : 1), "Die Decke wegziehen", function (z) {
        fundErledigt(z, f); r.still = true; b[3].gewoelbt = false; z.ebene.moebelStand = (z.ebene.moebelStand || 0) + 1;
        dialogStart([S("", "Alle Betten sind gemacht und leer, nur in diesem liegt einer unter der Decke und schnarcht."), S("", "Du ziehst sie weg. Darunter ist nur das Leintuch, zerknittert und noch warm. Das Schnarchen geht weiter. Es kommt jetzt von unter dem Bett.")], null, function () { auftauchen(z, f.x, f.y + (b[2] ? -34 : 34), "brecher", 0.2); });
      }, { sorte: "unsichtbar" });
    } },

  // ================= 4. Das Pfandgewoelbe =================
  waage: { ebene: 4, mass: [5, 7, 5, 6],
    bauen: function (e, r) {
      moebel(e, "waage", r.cx + 0.5, r.cy + 0.5, 0, true); moebel(e, "kerzen", r.x + 1.5, r.y + 1.5, 0, false); moebel(e, "kerzen", r.x + r.w - 1.5, r.y + 1.5, 0, false);
      r.dahinter = function () { return { text: "Dahinter quietscht etwas, auf und ab.", ton: "kette", pause: 3 }; };
      var f = ortFund(e, r.cx, r.cy + 1, "Vor die Waage treten", function (z) {
        var sp = z.spieler, s = S("", "Eine Waage, so hoch wie du. In der einen Schale liegt ein Klumpen Blei, die andere ist leer. Auf dem Balken steht: LEG WAS DRAUF.");
        s.wahl = [];
        if ((z.geld || 0) >= 40) s.wahl.push({ text: "(40 Kreuzer)", antwort: [S("", "Die Schale sinkt. Du hörst, wie irgendwo tief unten jemand mitzählt.")], fertig: function () { fundErledigt(z, f); geldGeben(z, -40); sp.leben = sp.lebenMax; sp.mana = sp.manaMax; for (var i = 0; i < 3; i++) z.traenke.push({ x: f.x + (i - 1) * 20, y: f.y + 16 }); sfx("muenze"); } });
        if (sp.leben > 6) s.wahl.push({ text: "(Du schneidest dir in die Hand.)", antwort: [S("", "Es sind nur ein paar Tropfen, aber sie wiegen mehr als das Blei. Die Schale schlägt auf den Stein.")], fertig: function () { fundErledigt(z, f); sp.leben = Math.max(1, sp.leben - 6); popup(z, sp.x, sp.y - 40, "-6", "#e05a5a"); beuteHin(z, f.x, f.y + 16, "elite"); beuteHin(z, f.x + 24, f.y + 10, "truhe"); } });
        s.wahl.push({ text: "(Nichts.)", antwort: [S("", "Die Schalen schwingen aus. Du hast das Gefühl, dass sich das jemand gemerkt hat.")] });
        dialogStart([s], null, null);
      }, { sorte: "unsichtbar" });
    } },

  kaefige: { ebene: 4, mass: [7, 9, 5, 6],
    bauen: function (e, r) {
      var l = [[r.x + 2, r.y + 2], [r.x + r.w - 3, r.y + 2], [r.x + 2, r.y + r.h - 3], [r.x + r.w - 3, r.y + r.h - 3]].filter(function (p) { return platzFrei(e, p[0], p[1]); }), i; if (!l.length) return;
      l.sort(function () { return Math.random() - 0.5; }); var ms = l.map(function (p, k) { return moebel(e, "kaefig", p[0] + 0.5, p[1] + 0.5, 0, true, { voll: k === 0, nr: k }); }), p = l[0], m = ms[0];
      r.dahinter = function () { return r.still ? undefined : { text: "Dahinter sagt jemand: „Mach auf. Bitte.“", ton: null, pause: 7, fn: function () { sprechen("kaefig_1", { dumpf: true, still: true }); } }; };
      var f = ortFund(e, p[0], p[1] + (kachelAn(e, p[0], p[1] + 1) === 1 ? 1 : -1), "Zu dem Mann im Käfig gehen", function (z) {
        r.still = true; sprechen("kaefig_1", { x: f.x, y: f.y, still: true }); var s = S("", "Im Käfig hockt ein Mann und hält sich an den Stäben fest. „Mach auf“, sagt er. „Bitte.“ Er blinzelt nicht.");
        s.wahl = [{ text: "(Du ziehst den Riegel zurück.)", antwort: [S("", "„Danke“, sagt er und steht auf. Er hört damit nicht mehr auf, bis er mit dem Kopf an die Decke stößt.")], fertig: function () { fundErledigt(z, f); m.voll = false; m.offen = true; z.ebene.moebelStand = (z.ebene.moebelStand || 0) + 1; var g = auftauchen(z, f.x, f.y, "buettel", 0.3); if (g) { eliteMachen(g); g.lohn = "elite"; } } },
                  { text: "„Warum blinzelst du nicht?“", antwort: [mitTun(S("", "Er lässt die Stäbe los und setzt sich wieder hin. „Dann eben nicht“, sagt er, mit einer ganz anderen Stimme."), function () { sprechen("kaefig_2", { x: f.x, y: f.y, still: true }); })], fertig: function () { fundErledigt(z, f); z.traenke.push({ x: f.x, y: f.y + 14 }); beuteHin(z, f.x + 18, f.y + 8, "truhe"); } },
                  { text: "(Du gehst weiter.)", antwort: [S("", "„Bitte“, sagt er noch einmal. Danach hörst du ihn lachen.")] }];
        dialogStart([s], null, null);
      }, { sorte: "unsichtbar" });
    } },

  weinpresse: { ebene: 4, mass: [6, 7, 5, 6],
    bauen: function (e, r) {
      moebel(e, "presse", r.cx + 0.5, r.y + 1.6, 0, true); if (platzFrei(e, r.x + 1, r.y + 1)) moebel(e, "weinfass", r.x + 1.5, r.y + 1.5, 0, true); if (platzFrei(e, r.x + r.w - 2, r.y + 1)) moebel(e, "weinfass", r.x + r.w - 1.5, r.y + 1.5, 0, true);
      r.dahinter = function () { return { text: "Dahinter tropft es, ganz langsam.", ton: "tropfen", pause: 1.7 }; };
      r.schritt = function (z, dt, d) { if (d > 260) return; r.trT = (r.trT || 0) - dt; if (r.trT <= 0) { r.trT = 1.8 + Math.random() * 0.4; sfxOrt("tropfen", (r.cx + 0.5) * KACHEL, (r.y + 2) * KACHEL); } };
      var f = ortFund(e, r.cx, r.y + 2, "Die Presse ansehen", function (z) {
        fundErledigt(z, f);
        dialogStart([S("", "Eine Weinpresse, groß genug für einen ganzen Wagen Trauben. In der Rinne steht es noch rot. Trauben wachsen in dieser Gegend keine."), S("", "Zwischen den Brettern steckt ein Stiefel, und im Stiefel steckt ein Beutel mit Geld. Den hat keiner mehr geholt.")], null, function () { muenzenFallen(z, f.x, f.y + 12, 45 + zufall(0, 20)); beuteHin(z, f.x + 20, f.y + 8); });
      }, { sorte: "unsichtbar" });
    } },

  thronvorhalle: { ebene: 4, mass: [7, 8, 5, 6],
    bauen: function (e, r) {
      for (var i = 0; i < 3; i++) { var x = r.x + 2 + i * 2; if (platzFrei(e, x, r.y + 2)) moebel(e, "statuetuch", x + 0.5, r.y + 2.5, 0, true, { nr: i }); }
      r.dahinter = function () { return { text: "Dahinter ist es still. Zu still.", ton: null }; };
      r.schritt = function (z, dt, d) {                                                      // drei verhuellte Statuen: Schaut man weg, stehen sie anders da
        if (d > 200 || !inRaum(r, z.spieler.x, z.spieler.y)) return; r.wegT = (r.wegT || 0);
        z.ebene.moebel.forEach(function (m) { if (m.art !== "statuetuch" || m.x < r.x || m.x > r.x + r.w || m.y < r.y || m.y > r.y + r.h) return; var g = { x: m.x * KACHEL, y: m.y * KACHEL }; m.dreht = m.dreht || 0; if (rueckenZu(g, z.spieler)) { var w = Math.atan2(z.spieler.y - g.y, z.spieler.x - g.x); if (Math.abs(winkelDiff(w, m.w + Math.PI / 2)) > 0.3) { m.w = w - Math.PI / 2; m.lebt = true; if (!(r.wegT > 0)) { r.wegT = 2; sfxOrt("steinbruch", g.x, g.y, 0.4); } } } });
        r.wegT -= dt;
      };
      var f = ortFund(e, r.cx, r.y + r.h - 2, "Das Geld aufheben", function (z) {
        fundErledigt(z, f); muenzenFallen(z, f.x, f.y, 40); sfx("muenze");
        var st = z.ebene.moebel.filter(function (m) { return m.art === "statuetuch" && m.x > r.x && m.x < r.x + r.w && m.y > r.y && m.y < r.y + r.h; })[0];
        if (st) { st.weg = true; z.ebene.moebelStand = (z.ebene.moebelStand || 0) + 1; var g = auftauchen(z, st.x * KACHEL, (st.y + 1) * KACHEL, "schildtraeger", 0.2); if (g) { eliteMachen(g); g.lohn = "elite"; } sfxOrt("steinbruch", st.x * KACHEL, st.y * KACHEL); }
      }, { sorte: "geld" });
    } }
};

// ---- Laeuft in jedem Schritt: was die Raeume von selbst tun ------------------------------------------------------------
function orteSchritt(z, dt) {
  var sp = z.spieler, l = z.ebene.raeume;
  for (var i = 0; i < l.length; i++) { var r = l[i]; if (r.falle > 0) falleSchritt(z, r, dt); if (r.schritt) r.schritt(z, dt, Math.hypot((r.cx + 0.5) * KACHEL - sp.x, (r.cy + 0.5) * KACHEL - sp.y)); }
}
// Einer verraet den Weg: Schluessel und Treppe sind danach auf der Karte (oberflaeche.js).
function wegZeigen(z) { z.ebene.verraten = true; popup(z, z.spieler.x, z.spieler.y - 46, "Schlüssel und Treppe stehen jetzt auf der Karte", "#cfe0ff"); sfx("buch"); }

// ---- Das eigene Spiegelbild (Spiegelsaal): Es kann, was man selber kann -----------------------------------------------------
function schrittSpiegelbild(g, z, ebene, sp, d, dt) {
  g.weichT = (g.weichT || 0) - dt;
  if (g.zustand === "jagd") {
    if (g.weichT <= 0 && sp.schlagAktiv > 0 && d < 74 && Math.random() < 0.5) { g.weichT = 1.5; var w = Math.atan2(g.y - sp.y, g.x - sp.x) + (Math.random() - 0.5) * 1.6; g.kvx += Math.cos(w) * 460; g.kvy += Math.sin(w) * 460; g.hiebe = 0; return; }      // springt aus dem Hieb
    if (d > 6) gehZu(g, ebene, sp.x, sp.y, dt, g.tempo);
    if (d < 50 && sichtbar(ebene, g.x, g.y, sp.x, sp.y)) { g.zustand = "ank"; g.t = g.hiebe ? 0.26 : 0.5; }
  } else if (g.zustand === "ank") {
    g.t -= dt; if (g.t > 0) return;
    g.zustand = "hieb"; g.t = 0.16; g.hiebe = ((g.hiebe || 0) + 1) % 3; sfxOrt("schwung", g.x, g.y); if (d < 58) playerTreffer(sp, g.schaden + (g.hiebe === 0 ? 1 : 0), z, g);
  } else if (g.zustand === "hieb") { g.t -= dt; if (g.t <= 0) { g.zustand = g.hiebe ? "jagd" : "erholung"; g.t = 1.1; } }
  else if (g.zustand === "erholung") { g.t -= dt; if (g.t <= 0) g.zustand = "jagd"; }
}
