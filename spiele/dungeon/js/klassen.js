// klassen.js — Klassen-Skillbäume nach Diablo 1: je Held ein Baum mit 3 Zweigen,
// 3 Stufen. Aktive Faehigkeiten (RMB) waehlt man mit Mausrad oder Tasten 1 bis 9;
// Passives wirken dauerhaft. Kein Modul; globale Funktionen.
// Nutzt held.js (HELD, klasseId), zauber.js (zauberRechtsklick), kampf.js (popup,
// imSchlagbogen, trefferFeedback), gegner.js (schadenGegner, playerTreffer, sichtbar),
// sprites.js (Zeichenhelfer).

// ---- Konstanten zum Nachjustieren -------------------------------------
var SKILL_TEMPO_ZUWACHS = 0.03;   // % Lauftempo je Rang eines Tempopassivs
var SKILL_LICHT_ZUWACHS = 35;     // Lichtradius je Rang Fackelschein
var SKILL_ARMOR = 1;              // Schaden weniger je Rang Bannhueller/Panzerhaut
var BRUELL_DAUER = [0, 1.5, 2, 2.5], LICHT_DAUER = [0, 1, 1.5, 2];   // s je Rang, die sie stehen bleiben (Bruellen, Heiligenlicht)
// Wie stark eine Faehigkeit ist, wird in "Treffern" gerechnet. Ein Treffer sind 4 Schaden und dazu
//   bei Schlaegen, was Waffe und Kampfkraft bringen (wie beim Wurf),
//   bei Zaubern (MAGISCH), was der Geist bringt (fortschritt.js).
// So waechst jede Faehigkeit mit, und was Mana oder Ausdauer kostet, bringt mehr als der Wurf, der nichts kostet.
var TREFFER_GRUND = 4, WURF_RUECK = 0.5;                                  // Grundwert; auf dem Rueckweg trifft der Wurf nur noch halb
var MAGISCH = { wurzelklinge: 1, blaetterwurf: 1, blitzstrahl: 1, arkanwell: 1, heiligenlicht: 1, sperrkreis: 1, sturmkontakt: 1 };
var TREFFER = {                                                           // je Rang; an jedem, den es erwischt
  wuchtschlag: [1.75, 2.25, 2.75], wirbelklinge: [1.5, 2, 2.5], todesstoss: [4, 5, 6],
  wurzelklinge: [2, 2.5, 3], blaetterwurf: [1.15, 1.4, 1.7], wolfsprung: [2, 2.5, 3],     // je Blatt; Landung (im Flug die Haelfte)
  blitzstrahl: [1.75, 2.1, 2.5], arkanwell: [1.75, 2.15, 2.6], heiligenlicht: [1.25, 1.6, 2], sperrkreis: [0.5, 0.7, 0.9], sturmkontakt: [2.25, 2.75, 3.25]    // Sperrkreis: je Takt
};
var ZWEIG_FARBEN = ["#c8a860", "#7a9a6a", "#8a7ab8"];  // je Klasse eigene Farben je Zweig
// -----------------------------------------------------------------------

// ---- Die drei Baeume --------------------------------------------------
// zweig: 0/1/2 (Spalte), tier: 0/1/2 (Reihe), max: Raege, aktiv: RMB-Faehigkeit.
var KLASSEN_BAUM = {
  krieger: {
    name: "Krieger", zweige: ["Klinge", "Eisenherz", "Kriegsschrei"], farben: ["#c8a860", "#9a8a6a", "#c86a4a"],
    skills: [
      { id: "wuchtschlag", name: "Wuchtschlag", zweig: 0, tier: 0, max: 3, aktiv: true, kosten: 25, abkling: 2.0, text: "Ein schwerer Schlag. Er wirft weit zurück und zerbricht Schilde. Nach drei Hieben hintereinander trifft er noch härter." },
      { id: "wirbelklinge", name: "Wirbelklinge", zweig: 0, tier: 1, max: 3, aktiv: true, kosten: 30, abkling: 3.5, text: "Du drehst dich einmal im Kreis und triffst alle ringsum." },
      { id: "letzterwille", name: "Letzter Wille", zweig: 0, tier: 2, max: 3, aktiv: false, text: "Hast du weniger als die Hälfte deines Lebens, machst du 2 Schaden mehr je Rang." },
      { id: "panzerfell", name: "Panzerfell", zweig: 1, tier: 0, max: 3, aktiv: false, text: "4 Leben mehr je Rang." },
      { id: "eisenhaut", name: "Eisenhaut", zweig: 1, tier: 1, max: 3, aktiv: false, text: "Jeder Treffer gegen dich macht je Rang 1 Schaden weniger, aber nie null." },
      { id: "unaufhaltsam", name: "Unaufhaltsam", zweig: 1, tier: 2, max: 3, aktiv: false, text: "3 % schneller und 15 Ausdauer mehr je Rang." },
      { id: "bruellen", name: "Brüllen", zweig: 2, tier: 0, max: 3, aktiv: true, kosten: 20, abkling: 6.0, text: "Du brüllst, und alle ringsum bleiben kurz stehen." },
      { id: "kriegsdorn", name: "Kriegsdorn", zweig: 2, tier: 1, max: 3, aktiv: false, text: "Wer dich trifft, bekommt selbst etwas ab." },
      { id: "todesstoss", name: "Todesstoß", zweig: 2, tier: 2, max: 3, aktiv: true, kosten: 40, abkling: 8.0, text: "Der schwerste Hieb, den du hast. Er trifft alle vor dir." }
    ]
  },
  druide: {
    name: "Druide", zweige: ["Wurzeln", "Kräuter", "Gestalt"], farben: ["#6a8a4a", "#8ab06a", "#b08a4a"],
    skills: [
      { id: "dornenwerk", name: "Dornenwerk", zweig: 0, tier: 0, max: 3, aktiv: false, text: "Wer dich trifft, bekommt selbst etwas ab." },
      { id: "wurzelklinge", name: "Wurzelklinge", zweig: 0, tier: 1, max: 3, aktiv: true, kosten: 22, abkling: 3.0, text: "Rings um dich brechen Wurzeln aus dem Boden und werfen die Gegner zurück." },
      { id: "eichenherz", name: "Eichenherz", zweig: 0, tier: 2, max: 3, aktiv: false, text: "4 Leben mehr je Rang." },
      { id: "heilkraut", name: "Heilkraut", zweig: 1, tier: 0, max: 3, aktiv: true, kosten: 25, abkling: 5.0, text: "Du kaust die Blätter, und es hört auf zu bluten." },
      { id: "blaetterwurf", name: "Blätterwurf", zweig: 1, tier: 1, max: 3, aktiv: true, kosten: 20, abkling: 1.5, text: "Drei scharfe Blätter fliegen nach vorn. Aus der Nähe treffen alle drei." },
      { id: "waldgeist", name: "Waldgeist", zweig: 1, tier: 2, max: 3, aktiv: false, text: "3 % schneller und 10 Ausdauer mehr je Rang." },
      { id: "baerenschlag", name: "Bärengestalt", zweig: 2, tier: 0, max: 3, aktiv: true, kosten: 30, abkling: 14.0, text: "Du wirst zum Bären. Du schlägst härter zu, triffst weiter und hältst mehr aus. Zaubern kannst du als Bär nicht." },
      { id: "mossfell", name: "Moosfell", zweig: 2, tier: 1, max: 3, aktiv: false, text: "Jeder Treffer gegen dich macht je Rang 1 Schaden weniger, aber nie null." },
      { id: "wolfsprung", name: "Wolfsprung", zweig: 2, tier: 2, max: 3, aktiv: true, kosten: 20, abkling: 3.0, text: "Ein Sprung zum Zielpunkt, je Rang weiter. Im Sprung trifft dich nichts. Wo du landest, bleiben die Gegner kurz stehen." }
    ]
  },
  zauberer: {
    name: "Zauberer", zweige: ["Arkan", "Licht", "Beschwörung"], farben: ["#8a7ab8", "#e8d080", "#6aa8b8"],
    skills: [
      { id: "blitzstrahl", name: "Blitzstrahl", zweig: 0, tier: 0, max: 3, aktiv: true, kosten: 22, abkling: 1.1, text: "Ein Blitz bis zur nächsten Wand. Er trifft alles auf dem Weg." },
      { id: "arkanwell", name: "Arkanwelle", zweig: 0, tier: 1, max: 3, aktiv: true, kosten: 38, abkling: 4.0, text: "Eine Welle nach vorn, die alles zurückwirft." },
      { id: "bannhueller", name: "Bannhülle", zweig: 0, tier: 2, max: 3, aktiv: false, text: "Jeder Treffer gegen dich macht je Rang 1 Schaden weniger, aber nie null." },
      { id: "fackelschein", name: "Fackelschein", zweig: 1, tier: 0, max: 3, aktiv: false, text: "Du siehst im Dunkeln weiter, mit jedem Rang mehr." },
      { id: "lambertsegen", name: "Lambertsegen", zweig: 1, tier: 1, max: 3, aktiv: true, kosten: 30, abkling: 6.0, text: "Ein kurzer Segen, und die Wunden schließen sich." },
      { id: "geistkontakt", name: "Geistkontakt", zweig: 1, tier: 2, max: 3, aktiv: false, text: "1 Geist mehr je Rang. Das gibt Mana und macht alle Zauber stärker." },
      { id: "heiligenlicht", name: "Heiligenlicht", zweig: 2, tier: 0, max: 3, aktiv: true, kosten: 30, abkling: 5.0, text: "Licht rings um dich. Es verbrennt alles, was nah ist. Die Getroffenen bleiben kurz stehen, nur Spinnen nicht." },
      { id: "sperrkreis", name: "Sperrkreis", zweig: 2, tier: 1, max: 3, aktiv: true, kosten: 26, abkling: 3.5, text: "Ein Kreis aus Runen am Zielpunkt. Er brennt dreieinhalb Sekunden lang und drängt jeden hinaus." },
      { id: "sturmkontakt", name: "Sturmruf", zweig: 2, tier: 2, max: 3, aktiv: true, kosten: 50, abkling: 8.0, text: "Blitze treffen alle Gegner, die du siehst, und halten sie kurz auf." }
    ]
  }
};

// ---- Zahlen: was eine Faehigkeit bei diesem Helden gerade ausrichtet (faehigkeiten.js rechnet damit, das Fertigkeitenfenster zeigt es) -----------------
function halbe(x) { return Math.round(x * 2) / 2; }
function treffer(sp) { return TREFFER_GRUND + (sp.schadenPlus || 0); }                      // mit der Waffe
function zauberTreffer(sp) { return TREFFER_GRUND + (sp.zauberPlus || 0); }                  // mit Geist
function wurfSchaden(sp, rueck) { return rueck ? Math.max(1, halbe(treffer(sp) * WURF_RUECK)) : treffer(sp); }
function skillSchaden(sp, id, rang) { return halbe((MAGISCH[id] ? zauberTreffer(sp) : treffer(sp)) * TREFFER[id][Math.max(1, Math.min(3, rang)) - 1]); }
function skillHeilung(sp, rang) { return Math.max(2 + 2 * rang, Math.round(sp.lebenMax * (0.1 + 0.05 * rang))); }                 // Heilkraut, Lambertsegen
function dornenSchaden(sp, rang) { return halbe(treffer(sp) * 0.5 * rang); }
var SKILL_ZAHL = {                                                        // id: [davor, Wert je Rang, danach]
  bruellen: ["Sie stehen ", function (sp, r) { return BRUELL_DAUER[r]; }, " Sekunden"],
  heilkraut: ["Heilt ", skillHeilung, " Leben"], lambertsegen: ["Heilt ", skillHeilung, " Leben"],
  kriegsdorn: ["Schaden für ihn: ", dornenSchaden, ""], dornenwerk: ["Schaden für ihn: ", dornenSchaden, ""],
  baerenschlag: ["Schaden je Prankenhieb: ", function (sp, r) { return "+" + zahlText(baerSchadenBei(sp, r)); }, ""],
  blaetterwurf: ["Schaden je Blatt: ", null, ""], sperrkreis: ["Schaden jede halbe Sekunde: ", null, ""], wolfsprung: ["Schaden bei der Landung: ", null, ""]
};
// Eine Zeile fuer das Fenster: was sie jetzt macht, was der naechste Rang bringt und zum Vergleich der Wurf.
function skillZahlen(sp, d) {
  var q = SKILL_ZAHL[d.id], hart = !!TREFFER[d.id]; if (!q && !hart) return "";
  var r = sp.skills.stufen[d.id] || 0, wert = function (rang) { var w = q && q[1] ? q[1](sp, rang) : skillSchaden(sp, d.id, rang); return typeof w === "number" ? zahlText(w) : w; };
  var vor = q ? q[0] : "Schaden: ", nach = q ? q[2] : "";
  return vor + wert(Math.max(1, r)) + nach + (r > 0 && r < d.max ? " (nächster Rang: " + wert(r + 1) + ")" : "") + "." + (hart ? (MAGISCH[d.id] ? " Wächst mit Geist." : " Wächst mit Waffe und Kampfkraft.") + " Dein Wurf macht " + zahlText(wurfSchaden(sp)) + "." : "");
}

function klasseVon(sp) { return KLASSEN_BAUM[sp.held.klasseId] || KLASSEN_BAUM.krieger; }
function skillDefVon(sp, id) {
  var baum = klasseVon(sp).skills;
  for (var i = 0; i < baum.length; i++) if (baum[i].id === id) return baum[i];
  return null;
}

// ---- Faehigkeiten des Spielers (neuerSpieler ruft das) ----------------
function skillsNeu(sp) {
  var stufen = {};
  var baum = klasseVon(sp).skills;
  for (var i = 0; i < baum.length; i++) stufen[baum[i].id] = 0;
  // Gelernte Rang und Auswahl aus dem Held-Fortschritt laden (bleibt nach Tod erhalten).
  var f = fp();
  if (f && f.klasse) {
    for (var k in f.klasse) {
      var d = skillDefVon(sp, k);
      if (d && typeof f.klasse[k] === "number") stufen[k] = Math.max(0, Math.min(d.max, Math.floor(f.klasse[k])));
    }
  }
  var wahl = (f && f.wahl) || "axt";
  if (wahl !== "axt") {                                  // nur erlaubte Faehigkeiten uebernehmen
    if (wahl === "nova") { if (!zustand.zauber || !zustand.zauber.nova) wahl = "axt"; }
    else if (!stufen[wahl]) wahl = "axt";
  }
  sp.skills = { stufen: stufen, gewaehlt: wahl, dauer: {} };   // dauer: laufende Wirkungen (Buff, Schutz)
  if (zustand.zauber && wahl !== "axt") zustand.zauber.gewaehlt = wahl === "nova" ? "nova" : "axt";
  sp.skillCd = {};   // Abklingzeiten je Faehigkeit. Fehlte bisher: jede aktive Klassenfaehigkeit warf TypeError (RMB und HUD)
}

// ---- Passives anwenden (nach jedem Punkte-Kauf / Heldenneu) -----------
// Idempotent: Bonus wird als Delta gegen den letzten Stand gerechnet.
function klassenAnwenden(sp) {
  var r = sp.skills.stufen, baum = klasseVon(sp).skills, i, d;
  var neu = { leben: 0, ausdauer: 0, mana: 0, tempoProzent: 0 }, geist = 0;
  sp.lichtBonus = 0; sp.armor = 0; sp.dornen = 0; sp.dmgBonus = 0;
  for (i = 0; i < baum.length; i++) {
    d = baum[i];
    var rang = r[d.id] || 0;
    if (!rang) continue;
    if (d.id === "panzerfell" || d.id === "eichenherz") neu.leben += 4 * rang;
    if (d.id === "unaufhaltsam") neu.ausdauer += 15 * rang;
    if (d.id === "waldgeist") neu.ausdauer += 10 * rang;
    if (d.id === "unaufhaltsam" || d.id === "waldgeist") neu.tempoProzent += SKILL_TEMPO_ZUWACHS * rang;
    if (d.id === "eisenhaut" || d.id === "bannhueller" || d.id === "mossfell") sp.armor += SKILL_ARMOR * rang;
    if (d.id === "fackelschein") sp.lichtBonus += SKILL_LICHT_ZUWACHS * rang;
    if (d.id === "kriegsdorn" || d.id === "dornenwerk") sp.dornen += rang;
    if (d.id === "geistkontakt") geist += rang;
  }
  var is = itemSumme(fp().ausruestung);                    // getragene Gegenstaende (items.js)
  neu.leben += is.leben; neu.ausdauer += is.ausdauer; neu.mana += is.mana; neu.tempoProzent += is.tempo / 100;
  var brandt = aufgabe("briefe") === "fertig", zauberer = sp.held.klasseId === "zauberer";      // Brandt hat die Waffe geschaerft oder den Stab beschlagen
  geist += is.geist + (brandt && zauberer ? 1 : 0); neu.mana += GEIST_MANA * geist;       // das Mana fuer die Raenge steht schon in fortschritt.js
  sp.geist = (fp().raenge.geist || 0) + geist; sp.zauberPlus = GEIST_ZAUBER * sp.geist;
  sp.armor += is.vert; sp.lichtBonus += is.licht; sp.itemManaReg = is.manaReg; sp.itemReich = is.reich;
  if (zustand.weinAn) neu.leben += WEIN_LEBEN;             // Gewuerzwein und geweihtes Wachs gelten einen Abstieg lang (haendler.js)
  if (zustand.wachsAn) sp.lichtBonus += WACHS_LICHT;
  sp.schadenPlus = 0.5 * (fp().raenge.kraft || 0) + is.schaden + (brandt && !zauberer ? 0.5 : 0);
  sp.ausr = fp().ausruestung;                              // fuer die Zeichnung (figuren.js)
  sp.reichweite = sp.held.reichweite + is.reich + (typeof baerAktiv === "function" && baerAktiv(sp) ? BAER_REICHWEITE : 0);
  var alt = sp.klassenBonus || { leben: 0, ausdauer: 0, mana: 0 };
  sp.lebenMax += neu.leben - alt.leben;
  sp.leben = Math.min(sp.lebenMax, sp.leben + Math.max(0, neu.leben - alt.leben));
  sp.ausdauerMax += neu.ausdauer - alt.ausdauer;
  sp.ausdauer = Math.min(sp.ausdauerMax, sp.ausdauer + Math.max(0, neu.ausdauer - alt.ausdauer));
  sp.manaMax += neu.mana - alt.mana;
  sp.mana = Math.min(sp.manaMax, sp.mana + Math.max(0, neu.mana - alt.mana));
  sp.klassenBonus = neu;
  // Tempo: Heldengrundwert + Flinke Fueße (fortschritt.js) + Tempopassivs
  sp.tempo = Math.max(60, Math.round(sp.held.tempo * (1 + 0.04 * (fp().raenge.fuss || 0)) * (1 + neu.tempoProzent)));
}

// ---- Auswahl: Liste der einstellbaren Faehigkeiten ---------------------
// Axt immer, Nova wenn gelernt (zauber.js), dann die aktiven Baumfaehigkeiten.
function skillRoster(z) {
  var sp = z.spieler, liste = ["axt"], baum = klasseVon(sp).skills;
  if (z.zauber.nova) liste.push("nova");
  for (var i = 0; i < baum.length; i++) {
    var d = baum[i];
    if (d.aktiv && sp.skills.stufen[d.id] > 0) liste.push(d.id);
  }
  return liste;
}
function skillName(id) {
  if (id === "axt") return "Wurf";
  if (id === "nova") return "Nova";
  var h = HELDEN[HELD], baum = klasseVon({ held: h }).skills;
  for (var i = 0; i < baum.length; i++) if (baum[i].id === id) return baum[i].name;
  return id;
}
function skillWaehle(z, id, leise) {                    // leise: ohne den Namen ueber dem Kopf (Direktknoepfe)
  if (z.phase !== "dungeon" || z.dialog || z.pause) return false;
  var rost = skillRoster(z);
  if (rost.indexOf(id) < 0) return false;
  if (z.spieler.skills.gewaehlt === id) return false;
  z.spieler.skills.gewaehlt = id;
  var f = fp();
  if (f) f.wahl = id;                                    // Auswahl bleibt ueber Tod hinweg
  z.zauber.gewaehlt = id === "nova" ? "nova" : "axt";    // immer mitziehen: sonst wirkte nach der Nova jeder andere Zauber wieder die Nova
  if (!leise) popup(z, z.spieler.x, z.spieler.y - 40, skillName(id), "#9ec4ff");
  return true;
}
function skillZyklus(z, richtung) {                     // Mausrad
  var rost = skillRoster(z), sp = z.spieler;
  var i = rost.indexOf(sp.skills.gewaehlt);
  var n = rost[(i + rost.length + richtung) % rost.length];
  if (n !== sp.skills.gewaehlt) skillWaehle(z, n);
}
function skillWaehlePerTaste(z, nr) {                   // Tasten 1 bis 9: Roster-Reihenfolge
  var rost = skillRoster(z);
  if (nr >= 1 && nr <= rost.length) skillWaehle(z, rost[nr - 1]);
}


// ---- Vier Plaetze fuer die schnelle Hand: eigene Knoepfe am Handy, L2 und eine Taste am Controller ----------------
// Belegt wird im Fertigkeitenfenster (fp().plaetze). Freie Plaetze fuellen sich von selbst mit dem, was man gelernt hat.
var PLAETZE = 4;
function schnellPlaetze(z) {
  var ro = skillRoster(z), alt = fp().plaetze || [], l = [], i;
  for (i = 0; i < PLAETZE; i++) l.push(ro.indexOf(alt[i]) >= 0 && l.indexOf(alt[i]) < 0 ? alt[i] : null);
  ro.forEach(function (id) { var p = l.indexOf(null); if (l.indexOf(id) < 0 && p >= 0) l[p] = id; });
  return l;
}
function platzBelegen(z, i, id) {                       // lag es schon auf einem anderen Platz, tauschen die beiden
  var l = schnellPlaetze(z), j = l.indexOf(id);
  if (j >= 0) l[j] = l[i];
  l[i] = id; fp().plaetze = l; fortschrittSpeichern();
}
function platzWeiter(z, i) {                            // auf Platz i das Naechste legen, was man kann
  var ro = skillRoster(z), l = schnellPlaetze(z); if (ro.length < 2) return;
  platzBelegen(z, i, ro[(ro.indexOf(l[i]) + 1) % ro.length]);
}
function platzWirken(z, i) {                            // waehlen und sofort wirken
  var id = schnellPlaetze(z)[i]; if (!id || z.phase !== "dungeon") return;
  skillWaehle(z, id, true); STEU.schussZiel = null; STEU.druecke("rmb");
}

// ---- Ausfuehren (RMB): true = Klick gehoert der Faehigkeit -------------
function skillRechtsklick(sp, z) {
  // z.zauber.gewaehlt hat Vorrang (aeltere API/Test setzt es direkt): Nova gilt als gewaehlt,
  // sobald sie dort steht — sonst entscheidet die Klassen-Auswahl.
  var id = (z.zauber && z.zauber.gewaehlt === "nova") ? "nova" : sp.skills.gewaehlt;
  if (id === "nova") return zauberRechtsklick(sp, z);    // zauber.js (Mana, Ring)
  if (id === "axt") return false;                        // Normaler Wurf bleibt in kampf.js
  var d = skillDefVon(sp, id);
  if (!d || !d.aktiv || sp.skills.stufen[id] < 1) return false;
  if ((sp.skillCd[id] || 0) > 0) return true;
  if (baerAktiv(sp) && (id === "heilkraut" || id === "blaetterwurf")) {   // Baeren zaubern nicht
    popup(z, sp.x, sp.y - 40, "Als Bär geht das nicht", "#8a8fb8"); sp.skillCd[id] = 0.4; return true;
  }
  // Kosten pruefen: Kampfschlaege kosten Ausdauer, Zauber/Heilung Mana
  var res = skillRes(d);
  if ((id === "heilkraut" || id === "lambertsegen") && sp.leben >= sp.lebenMax) {   // nichts zu heilen: nichts verbrauchen
    popup(z, sp.x, sp.y - 40, "Du bist nicht verletzt", "#8a8fb8");
    sp.skillCd[id] = 0.4;
    return true;
  }
  if (sp[res] < d.kosten) {
    popup(z, sp.x, sp.y - 40, res === "mana" ? "Zu wenig Mana" : "Du bist außer Atem", "#8a8fb8");
    sp.skillCd[id] = 0.4;
    return true;
  }
  sp[res] -= d.kosten;
  if (res === "ausdauer") sp.ausdauerT = 0.4;            // Regeneration setzt kurz aus
  sp.skillCd[id] = d.abkling;
  skillAusfuehren(sp, z, id);
  return true;
}

// Welche Ressource zahlt die Faehigkeit? Kampfschlaege Ausdauer (gelb), der Rest Mana (blau).
var SKILL_AUSDAUER = { wuchtschlag: 1, wirbelklinge: 1, todesstoss: 1, bruellen: 1 };
function skillRes(d) { return d && SKILL_AUSDAUER[d.id] ? "ausdauer" : "mana"; }

// Schritt: Abklingzeiten und laufende Wirkungen aktualisieren.
function klassenSchritt(sp, z, dt) {
  var d = sp.skillCd;
  for (var k in d) if (d[k] > 0) d[k] = Math.max(0, d[k] - dt);
  var dau = sp.skills.dauer;
  for (var k in dau) if (dau[k] > 0) dau[k] -= dt;
  for (var i = 0; i < z.gegner.length; i++) {
    var g = z.gegner[i];
    if (g.gebRem > 0) g.pause = Math.max(g.pause, 0.05);   // erstarrt; die Zeit laeuft in gegner.js ab (frueher lief sie doppelt so schnell, weil auch hier abgezogen wurde)
  }
  baerSchritt(sp, z, dt);                                // Gestaltwechsel (baer.js)
  if (z.blitzMs > 0) z.blitzMs -= dt;                    // Sekunden (frueher 220 s statt 0,22 s)
}
