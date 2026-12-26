// unholde.js — auf jeder Ebene einer, der nicht in den Trupps mitlaeuft, sondern hinter einer schweren Tuer haust:
//   1 Der Kellermeister   haut mit dem Schlegel zu, rollt Faesser, kommt nach drei Hieben ausser Atem
//   2 Der Totengraeber    sticht mit dem Spaten, wirft Erde in die Augen (man sieht kaum noch), geht unter der Erde auf einen los
//   3 Der Gloeckner       ist blind: Er geht auf Geraeusche. Wer stehen bleibt, den verliert er. Laeutet die Glocke, hoert er nichts
//   4 Abt Severin         setzt Siegel auf den Boden, wirft Federn, ruft seine Brueder
// Man hoert sie vor der Tuer. Beim ersten Mal sind sie staerker als man selbst; niemand muss hinein. Wer einen erschlaegt, hat vor
// ihm fuer immer Ruhe (zustand.bekannt.unhold1 bis 4) und bekommt etwas, das es nur einmal gibt.
// Kein Modul; globale Funktionen. Nutzt boss.js (gefahr), stimmen.js (sprechen), orte.js (moebel, ortFund), wege.js, tueren.js.

// ---- Konstanten zum Nachjustieren -------------------------------------
var UNHOLDE = [null,
  { id: "keller", name: KELLERMEISTER, leben: 140, schaden: 4, tempo: 97, radius: 15, ep: 45, kreuzer: 40, merkt: 178 },
  { id: "graeber", name: TOTENGRAEBER, leben: 200, schaden: 4, tempo: 58, radius: 13, ep: 80, kreuzer: 70, merkt: 178 },
  { id: "glocke", name: GLOECKNER, leben: 400, schaden: 5, tempo: 76, radius: 15, ep: 120, kreuzer: 100, merkt: 150 },
  { id: "abt", name: ABT, leben: 380, schaden: 5, tempo: 46, radius: 13, ep: 180, kreuzer: 140, merkt: 200 }];
var UNHOLD_GEDULD = 22;        // s ohne Sicht, dann geht er heim
var UNHOLD_HEILT = 0.25;       // Anteil, den er sich daheim zurueckholt
var UNHOLD_TAUMEL = 0.5, UNHOLD_TAUMEL_RUHE = 6;      // so kurz haelt ihn ein Schrei auf, und so lange danach gar keiner mehr
var ERDE_BLIND = 3.4;          // s mit Erde in den Augen
var UNHOLD_BEUTE = [null,
  { slot: "waffe", arten: { krieger: ["axt", "#8a6a44", { schaden: 2.5 }], druide: ["keule", "#7a5a34", { schaden: 2.5 }], zauberer: ["stab", "#8a6a3c", { geist: 3, schaden: 1 }] }, name: "Schlegel des Kellermeisters", werte: { leben: 2 } },
  { slot: "koerper", arten: { krieger: ["leder", "#3e3a34"], druide: ["leder", "#3e3a34"], zauberer: ["leder", "#3e3a34"] }, name: "Mantel des Totengräbers", werte: { vert: 2, leben: 3, licht: 40 } },
  { slot: "amulett", arten: { krieger: ["amulett", "#b08a3c"], druide: ["amulett", "#b08a3c"], zauberer: ["amulett", "#b08a3c"] }, name: "Klöppel der stummen Glocke", werte: { leben: 4, ausdauer: 30, tempo: 6 } },
  { slot: "ring", arten: { krieger: ["ring", "#d8b84a", { schaden: 2, mana: 30 }], druide: ["ring", "#d8b84a", { schaden: 1.5, geist: 2 }], zauberer: ["ring", "#d8b84a", { geist: 4 }] }, name: "Siegelring des Abts", werte: { manaReg: 1.5 } }];
// -----------------------------------------------------------------------

function unholdTot(nr) { return kennt("unhold" + nr); }
function unholdVon(z) { for (var i = 0; i < z.gegner.length; i++) if (z.gegner[i].art === "unhold") return z.gegner[i]; return null; }
function unholdWach(g) { return g && !g.tot && g.zustand !== "idle" && g.zustand !== "heim"; }

// Fuers Aufgabenbuch (buecher.js): wem man schon begegnet ist
var UNHOLD_BUCH = [null,
  ["Im Archiv, hinter der schweren Tür. Nach drei Schlägen ist er außer Atem.", "Der Kellermeister ist tot."],
  ["Im Beinhaus, hinter der schweren Tür. Er kommt von unten. Wenn der Boden sich bewegt, lauf.", "Der Totengräber ist tot. Er liegt in dem Loch, das für dich war."],
  ["In der Sakristei, hinter der schweren Tür. Er ist blind und hört dich nur, wenn du dich bewegst. Solange die Glocke läutet, hört er nichts.", "Der Glöckner ist tot."],
  ["Im Pfandgewölbe, hinter der schweren Tür. Er bleibt gern auf Abstand und ruft seine Brüder.", "Abt Severin ist tot, diesmal wirklich."]];
function unholdBuch() { return [1, 2, 3, 4].filter(function (n) { return kennt("treffen" + n) || unholdTot(n); }).map(function (n) { return { name: UNHOLDE[n].name, text: UNHOLD_BUCH[n][unholdTot(n) ? 1 : 0], tot: unholdTot(n) }; }); }

// ---- Sein Raum (karte.js) ------------------------------------------------------------------------------------
function unholdRaum(e, r) {
  var nr = e.ebenenNr, x, y, U = UNHOLDE[nr], tot = unholdTot(nr), t = r.tuerPlaetze[0];
  e.spuren = e.spuren || [];
  if (nr === 1) {
    for (x = r.x + 1; x < r.x + r.w - 1; x += 2) [r.y + 1, r.y + r.h - 2].forEach(function (y) { if (platzFrei(e, x, y)) moebel(e, "weinfass", x + 0.5, y + 0.5, 0, true, { nr: x }); });
    var f = null; for (y = r.y + 2; y < r.y + r.h - 2 && !f; y += 1) for (x = r.x + 1; x < r.x + r.w - 1; x++) if (e.feld[y - 1][x] === SPERRE && kachelAn(e, x, y) === 1) { f = ortFund(e, x, y, "In das Fass schauen", function (z) { fundErledigt(z, f); dialogStart([S("", "Der Deckel sitzt locker. Du schiebst ihn zur Seite. Das ist kein Wein."), S("", "Obenauf schwimmt eine Mütze, wie sie die Fuhrleute tragen. An der Innenseite vom Deckel hat einer die Tage angestrichen. Es sind vier Striche.")], null, null); }, { sorte: "unsichtbar" }); break; }
    for (var i = 0; i < 9; i++) e.spuren.push({ x: r.cx + (Math.random() - 0.5) * (r.w - 3), y: r.cy + (Math.random() - 0.5) * (r.h - 4), s: 0.5 + Math.random() * 0.7 });
  } else if (nr === 2) {
    [[r.x + 2, r.y + 2], [r.x + 5, r.y + 2], [r.x + 8, r.y + 2], [r.x + 2, r.y + r.h - 4], [r.x + 8, r.y + r.h - 4]].forEach(function (p, i) { if (platzFrei(e, p[0], p[1]) && p[0] < r.x + r.w - 2) moebel(e, "grab", p[0] + 0.5, p[1] + 0.5, 0, true, { leer: i % 2 === 0 }); });
  } else if (nr === 3) moebel(e, "glocke", r.cx + 0.5, r.cy + 0.5, 0, false);
  else { moebel(e, "thron", r.cx + 0.5, r.y + 1.5, 0, true); [[r.x + 1.5, r.y + 1.5], [r.x + r.w - 1.5, r.y + 1.5], [r.x + 1.5, r.y + r.h - 1.5], [r.x + r.w - 1.5, r.y + r.h - 1.5]].forEach(function (p) { if (platzFrei(e, Math.floor(p[0]), Math.floor(p[1]))) moebel(e, "kerzen", p[0], p[1], 0, false); }); [2, r.w - 3].forEach(function (i) { [3, 5].forEach(function (k) { if (platzFrei(e, r.x + i, r.y + k)) e.feld[r.y + k][r.x + i] = 0; }); }); }
  if (t) {                                                                    // Schleifspur bis unter die Tuer, und davor steht, was ihn verraet
    var vx = t.ax - t.x, vy = t.ay - t.y; if (nr < 3) for (i = 0; i < 7; i++) e.spuren.push({ x: t.x + 0.5 + vx * (i * 0.42 - 0.6) + (Math.random() - 0.5) * 0.3, y: t.y + 0.5 + vy * (i * 0.42 - 0.6) + (Math.random() - 0.5) * 0.3, s: 0.32 + Math.random() * 0.22 });
    if (!tot && nr === 3) { var n = ortFund(e, t.ax, t.ay, "Lesen, was neben der Tür steht", function (z) { n.gelesen = true; dialogStart([S("", "Neben der Tür hat jemand in den Stein geritzt: „Er sieht nichts. Nicht bewe“, und dann nur noch ein langer Kratzer.")], null, null); }, { sorte: "ritzung" }); }
    if (!tot && nr === 4) { var s = ortFund(e, t.ax, t.ay, "Die Sandalen ansehen", function (z) { s.gelesen = true; dialogStart([S("", "Vor der Tür stehen vierzehn Paar Sandalen, ordentlich in einer Reihe. Hineingegangen sind sie alle. Herausgekommen ist keiner.")], null, null); }, { sorte: "sandalen" }); }
  }
  r.dahinter = function (z) {
    var g = unholdVon(z); if (!g || g.tot || g.zustand !== "idle") return undefined;
    var d = { 1: ["Dahinter zählt jemand Fässer.", "summen"], 2: ["Dahinter gräbt jemand.", "schaufel"], 3: ["Dahinter ist es still. Etwas horcht.", null], 4: ["Dahinter sagt jemand immer dasselbe.", "murmeln"] }[nr];
    return { text: d[0], ton: r.gehoert ? d[1] : null, pause: r.gehoert ? 2.6 : 5.2, fn: r.gehoert ? null : function () { r.gehoert = true; sprechen(U.id + "_tuer", { dumpf: true, laut: 1.3 }); } };
  };
}
function unholdStellen(e, nr) {
  var r = e.raeume.filter(function (q) { return q.typ === "unhold"; })[0]; if (!r || unholdTot(nr)) return null;
  var U = UNHOLDE[nr], gx = r.cx, gy = r.cy; if (nr === 4) gy = r.y + 2; if (!begehbar(e, gx, gy)) gy = r.cy;
  var g = gegnerBasis((gx + 0.5) * KACHEL, (gy + 0.5) * KACHEL, "unhold", nr);
  g.nr = nr; g.uart = U.id; g.name = U.name; g.leben = g.lebenMax = U.leben; g.schaden = U.schaden; g.tempo = U.tempo; g.radius = U.radius; g.heim = r; g.heimX = g.x; g.heimY = g.y; g.haltung = "arbeitet"; g.keinSchlaf = true;
  var t = r.tuerPlaetze[0]; g.blick = t ? Math.atan2(gy - t.y, gx - t.x) : 0;                          // mit dem Ruecken zur Tuer
  g.cd = { a: 2, b: 5, c: 7 }; g.hiebe = 0; return g;
}

// ---- Gemeinsames ------------------------------------------------------------------------------------------------
function unholdSpricht(g, was, chance) { if (g.spruchT > 0 || (chance !== undefined && Math.random() > chance)) return; g.spruchT = 5.5; sprechen(g.uart + "_" + was, { x: g.x, y: g.y }); }
function unholdSchritt(g, z, ebene, sp, d, dt) {
  var U = UNHOLDE[g.nr], sicht = sichtbar(ebene, g.x, g.y, sp.x, sp.y); if (g.spruchT > 0) g.spruchT -= dt;
  for (var k in g.cd) if (g.cd[k] > 0) g.cd[k] -= dt;
  if (g.zustand === "idle") {
    g.arbeitT = (g.arbeitT || 0) - dt; if (g.arbeitT <= 0) { g.arbeitT = 2.6; if (g.nr === 2) sfxOrt("schaufel", g.x, g.y, 0.8); else if (g.nr === 1) sfxOrt("summen", g.x, g.y, 0.8); else if (g.nr === 4) sfxOrt("murmeln", g.x, g.y, 0.7); }
    if (g.nr === 3) glockeSchlaegt(g, z, dt);
    if (sicht && d < U.merkt && (g.nr !== 3 || macht_laerm(sp) || d < 60)) { g.zustand = "auftritt"; g.t = 2.1; g.gesagt = false; }
    return;
  }
  if (g.zustand === "auftritt") {                                              // erst ist es still; dann dreht er sich um und sagt etwas
    g.t -= dt; if (g.t < 1.5) { var w = Math.atan2(sp.y - g.y, sp.x - g.x); g.blick += Math.max(-5 * dt, Math.min(5 * dt, winkelDiff(w, g.blick))); }
    if (!g.gesagt && g.t < 1.45) { g.gesagt = true; g.spruchT = 0; unholdSpricht(g, "auf"); merken("treffen" + g.nr); }
    if (g.t <= 0) { g.zustand = "jagd"; g.ohneSicht = 0; g.zuletztX = sp.x; g.zuletztY = sp.y; } return;
  }
  if (g.zustand === "heim") {
    if (sicht && d < 190) { g.zustand = "jagd"; g.ohneSicht = 0; unholdSpricht(g, g.nr === 3 ? "da" : (g.nr === 4 ? "nichts" : "lauf")); return; }
    g.blick = Math.atan2(g.heimY - g.y, g.heimX - g.x); if (Math.hypot(g.x - g.heimX, g.y - g.heimY) > 14) { gehZu(g, ebene, g.heimX, g.heimY, dt, g.tempo * 0.75); return; }
    g.zustand = "idle"; g.leben = Math.min(g.lebenMax, g.leben + g.lebenMax * UNHOLD_HEILT); return;
  }
  if (sicht) g.ohneSicht = 0; else { g.ohneSicht = (g.ohneSicht || 0) + dt; if (g.ohneSicht > UNHOLD_GEDULD && g.zustand === "jagd") { g.zustand = "heim"; return; } }
  if (!g.wut && g.leben < g.lebenMax * 0.45) { g.wut = true; g.spruchT = 0; unholdSpricht(g, g.nr === 4 ? "gewusst" : "lacht"); z.schuettelMs = 260; }
  if (g.zustand === "muede") { g.t -= dt; if (g.t <= 0) { g.benommen = false; g.zustand = "jagd"; g.hiebe = 0; } return; }
  if (g.zustand === "pause") { g.t -= dt; if (g.t <= 0) g.zustand = "jagd"; return; }
  UNHOLD_TUN[g.nr](g, z, ebene, sp, d, dt, sicht);
}
// Ein Hieb mit Ansage: Kreis vor ihm (oder um ihn), danach kurze Pause
function unholdHieb(g, z, r, weit, dauer, schaden, mehr) {
  g.zustand = "ank"; g.t = g.ankZeit = dauer; g.zielW = g.blick; var x = g.x + Math.cos(g.blick) * weit, y = g.y + Math.sin(g.blick) * weit;
  gefahr(z, Object.assign({ typ: "kreis", x: x, y: y, r: r, dauer: dauer, schaden: schaden, herr: g }, mehr || {}));
}
function unholdHiebEnde(g, z, dt, ermuedet, pause) {
  g.t -= dt; if (g.t > 0) return; g.hiebe++; sfxOrt("fernschlag", g.x, g.y, 1); z.schuettelMs = Math.max(z.schuettelMs, 180);
  if (ermuedet && g.hiebe >= ermuedet) { g.zustand = "muede"; g.t = 1.9; g.benommen = true; sfxOrt("schnaufen", g.x, g.y); popup(z, g.x, g.y - 52, "außer Atem", "#ffd75a"); }
  else { g.zustand = "pause"; g.t = pause || 0.35; }
}

// ---- 1. Der Kellermeister ------------------------------------------------------------------------------------
function tunKeller(g, z, ebene, sp, d, dt, sicht) {
  if (g.zustand === "ank") { if (g.rollt) { g.t -= dt; if (g.t <= 0) { var c = Math.cos(g.zielW), s = Math.sin(g.zielW); z.pfeile.push({ x: g.x + c * 22, y: g.y + s * 22, vx: c * 270, vy: s * 270, schaden: 3, fass: true, r: 10 }); sfxOrt("fassroll", g.x, g.y); g.zustand = "pause"; g.t = 0.5; g.rollt = false; } } else unholdHiebEnde(g, z, dt, 3, g.wut ? 0.2 : 0.4); return; }
  g.blick = Math.atan2(sp.y - g.y, sp.x - g.x);
  if (d > 4) gehZu(g, ebene, sp.x, sp.y, dt, g.tempo * (g.wut ? 1.15 : 1));
  if (d < 56 && sicht) { unholdHieb(g, z, 48, 36, g.wut ? 0.6 : 0.74, g.schaden); unholdSpricht(g, Math.random() < 0.5 ? "still" : "gut", 0.35); }
  else if (sicht && d > 120 && d < 330 && g.cd.a <= 0 && breitSichtbar(ebene, g.x, g.y, sp.x, sp.y, 10)) { g.cd.a = g.wut ? 4 : 6.5; g.zustand = "ank"; g.rollt = true; g.t = g.ankZeit = 0.85; g.zielW = g.blick; gefahr(z, { typ: "linie", x: g.x, y: g.y, w: g.zielW, len: 330, dauer: 0.85, breit: true, schaden: 0, herr: g }); }
  else if (!sicht && g.ohneSicht > 1.5) unholdSpricht(g, "lauf", 0.004);
}

// ---- 2. Der Totengraeber --------------------------------------------------------------------------------------
function tunGraeber(g, z, ebene, sp, d, dt, sicht) {
  if (g.zustand === "ank") { unholdHiebEnde(g, z, dt, 0, 0.55); return; }
  if (g.zustand === "graebt") { g.t -= dt; if (g.t <= 0) { g.unten = true; g.zustand = "unten"; g.t = 2.6; unholdSpricht(g, "unten", 0.7); } return; }
  if (g.zustand === "unten") {                                                 // unter der Erde: schneller als man selbst, man sieht nur den Boden wandern
    g.t -= dt; gehZu(g, ebene, sp.x, sp.y, dt, 118); g.wuehlT = (g.wuehlT || 0) - dt; if (g.wuehlT <= 0) { g.wuehlT = 0.3; sfxOrt("fernschlag", g.x, g.y, 0.5); }
    if (d < 16 || g.t <= 0) { g.zustand = "hoch"; g.t = g.ankZeit = 0.85; gefahr(z, { typ: "kreis", x: g.x, y: g.y, r: 58, dauer: 0.85, schaden: g.schaden, herr: g }); } return;
  }
  if (g.zustand === "hoch") { g.t -= dt; if (g.t <= 0) { g.unten = false; g.zustand = "muede"; g.t = 1.3; g.benommen = false; sfxOrt("steinbruch", g.x, g.y); z.schuettelMs = 260; } return; }
  if (g.zustand === "wirft") { g.t -= dt; g.zielW = Math.atan2(sp.y - g.y, sp.x - g.x); if (g.t <= 0) { g.zustand = "pause"; g.t = 0.4; sfxOrt("schaufel", g.x, g.y); if (sicht && d < 190 && !(sp.unverw > 0)) { sp.blindT = ERDE_BLIND; popup(z, sp.x, sp.y - 46, "Erde in den Augen!", "#c8a878"); playerTreffer(sp, 1, z, g); } } return; }
  g.blick = Math.atan2(sp.y - g.y, sp.x - g.x);
  if (d > 4) gehZu(g, ebene, sp.x, sp.y, dt, g.tempo * (g.wut ? 1.2 : 1));
  if (d < 70 && sicht) { g.zustand = "ank"; g.t = g.ankZeit = g.wut ? 0.6 : 0.75; g.zielW = g.blick; gefahr(z, { typ: "linie", x: g.x, y: g.y, w: g.blick, len: 100, dauer: g.t, breit: true, schaden: g.schaden, herr: g }); unholdSpricht(g, "hin", 0.25); }
  else if (g.cd.b <= 0 && d > 90 && g.ohneSicht < 3) { g.cd.b = g.wut ? 6 : 9; g.zustand = "graebt"; g.t = g.ankZeit = 0.8; sfxOrt("schaufel", g.x, g.y); }
  else if (g.cd.c <= 0 && sicht && d > 70 && d < 180) { g.cd.c = 9; g.zustand = "wirft"; g.t = g.ankZeit = 0.55; }
  else if (!sicht && g.ohneSicht > 1.5) unholdSpricht(g, "lauf", 0.004);
}

// ---- 3. Der Gloeckner ------------------------------------------------------------------------------------------
function macht_laerm(sp) { return sp.geht || sp.schlagAktiv > 0 || sp.dodgeT > 0 || !!sp.sprung; }
function glockeSchlaegt(g, z, dt) {                                            // alle zwoelf Sekunden; solange sie nachklingt, hoert er nichts
  g.glockeT = (g.glockeT === undefined ? 6 : g.glockeT) - dt; if (g.taubT > 0) g.taubT -= dt;
  if (g.glockeT <= 0) { g.glockeT = 12; g.taubT = 3.8; sfxOrt("glockeTief", g.heimX, g.heimY, 1.2); z.ebene.glockeSchwingt = 4; }
}
function tunGlocke(g, z, ebene, sp, d, dt, sicht) {
  glockeSchlaegt(g, z, dt); var taub = g.taubT > 0, hoert = !taub && macht_laerm(sp) && d < 420;
  if (g.zustand === "ank") { unholdHiebEnde(g, z, dt, 0, 0.6); return; }
  if (hoert) { g.zuletztX = sp.x; g.zuletztY = sp.y; g.stillT = 0; } else g.stillT = (g.stillT || 0) + dt;
  if (taub) { if (!g.warTaub) { g.warTaub = true; popup(z, g.x, g.y - 62, "Die Glocke. Er hört nichts.", "#ffe08a"); } return; } g.warTaub = false;
  var zx = g.zuletztX - g.x, zy = g.zuletztY - g.y, l = Math.hypot(zx, zy); if (l > 6) g.blick = Math.atan2(zy, zx);
  if (d < 40) { unholdHieb(g, z, 62, 10, 0.8, g.schaden); return; }                                      // man steht ihm im Weg
  if (l > 46) { gehZu(g, ebene, g.zuletztX, g.zuletztY, dt, g.tempo * (g.wut ? 1.2 : 1) * (g.stillT > 0.8 ? 0.7 : 1)); }
  else if (g.stillT < 0.7) { unholdHieb(g, z, g.wut ? 74 : 64, Math.min(44, l), 0.85, g.schaden); unholdSpricht(g, "da", 0.4); }
  else { g.suchT = (g.suchT || 0) - dt; if (g.suchT <= 0) { g.suchT = 2.2; unholdSpricht(g, Math.random() < 0.5 ? "wo" : "atem", 0.7); var w = Math.random() * 6.28; for (var v = 0; v < 8; v++, w += 0.8) { var nx = g.x + Math.cos(w) * 90, ny = g.y + Math.sin(w) * 90; if (!stoesstAn(ebene, nx, ny, g.radius)) { g.zuletztX = nx; g.zuletztY = ny; break; } } } }
  if (g.cd.a <= 0 && d < 150 && g.stillT < 0.4) { g.cd.a = 8; g.zustand = "ank"; g.t = g.ankZeit = 1.1; gefahr(z, { typ: "kreis", x: g.x, y: g.y, r: 150, innen: 62, dauer: 1.1, schaden: g.schaden - 1, herr: g }); }      // er schwingt den Kloeppel im Kreis: dicht an ihm ist man sicher
}

// ---- 4. Abt Severin --------------------------------------------------------------------------------------------
function tunAbt(g, z, ebene, sp, d, dt, sicht) {
  if (g.zustand === "ank") { g.t -= dt; if (g.t > 0) return; g.zustand = "pause"; g.t = g.wut ? 0.5 : 0.8;
    if (g.was === "federn") { var n = g.wut ? 5 : 3; for (var i = 0; i < n; i++) { var w = g.zielW + (i - (n - 1) / 2) * 0.26; z.pfeile.push({ x: g.x, y: g.y, vx: Math.cos(w) * 195, vy: Math.sin(w) * 195, schaden: 2, feder: true }); } sfxOrt("axt", g.x, g.y); }
    else if (g.was === "weg") { for (var v = 0; v < 40; v++) { var x = (zufall(g.heim.x + 1, g.heim.x + g.heim.w - 2) + 0.5) * KACHEL, y = (zufall(g.heim.y + 1, g.heim.y + g.heim.h - 2) + 0.5) * KACHEL; if (!stoesstAn(ebene, x, y, g.radius) && Math.hypot(x - sp.x, y - sp.y) > 130) { fxNeu(z, { art: "ring", x: g.x, y: g.y, r0: 30, r1: 4, dauer: 0.4, farbe: "150,255,190", breite: 4 }); g.x = x; g.y = y; fxNeu(z, { art: "ring", x: x, y: y, r0: 4, r1: 40, dauer: 0.5, farbe: "150,255,190", breite: 4 }); break; } } }
    return; }
  g.blick = Math.atan2(sp.y - g.y, sp.x - g.x);
  if (d < 74) g.nahT = (g.nahT || 0) + dt; else g.nahT = 0;
  // Er ruft Novizen, keine Kaempfer
  if (!g.brueder && g.leben < g.lebenMax * 0.72 || g.brueder === 1 && g.leben < g.lebenMax * 0.36) { g.brueder = (g.brueder || 0) + 1; g.spruchT = 0; unholdSpricht(g, HELD === 1 ? "brueder_f" : "brueder"); for (var b = 0; b < 2; b++) { var a = Math.random() * 6.28, m = null; for (var q = 0; q < 14 && !m; q++, a += 0.5) { var mx = g.x + Math.cos(a) * 54, my = g.y + Math.sin(a) * 54; if (!stoesstAn(ebene, mx, my, 13)) { m = auftauchen(z, mx, my, b % 2 ? "schildtraeger" : "zombie", 0.4 * b); } } if (m) { m.keinXp = true; m.gerufen = true; m.leben = m.lebenMax = 7; m.schaden = 3; } } g.zustand = "pause"; g.t = 1; return; }
  if (g.nahT > 1.4 && g.cd.c <= 0) { g.cd.c = 6; g.nahT = 0; g.was = "weg"; g.zustand = "ank"; g.t = g.ankZeit = 0.45; return; }
  if (d < 48 && sicht) { unholdHieb(g, z, 44, 32, 0.7, g.schaden); g.was = "stab"; return; }
  if (g.cd.b <= 0 && d < 340) {                                                 // Siegel: drei nacheinander dorthin, wo man gerade geht
    g.cd.b = g.wut ? 5.4 : 7; for (var s = 0; s < (g.wut ? 4 : 3); s++) { var vor = s * 26, lw = Math.atan2(sp.y - (g.letztY || sp.y), sp.x - (g.letztX || sp.x)), px = sp.x + (s ? Math.cos(lw) * vor + (Math.random() - 0.5) * 60 : 0), py = sp.y + (s ? Math.sin(lw) * vor + (Math.random() - 0.5) * 60 : 0); if (!begehbar(ebene, Math.floor(px / KACHEL), Math.floor(py / KACHEL))) { px = sp.x; py = sp.y; } gefahr(z, { typ: "kreis", x: px, y: py, r: 42, dauer: 1.05 + s * 0.38, schaden: 3, herr: g }); }
    unholdSpricht(g, Math.random() < 0.5 ? "nichts" : "wo", 0.4); g.was = "siegel"; g.zustand = "ank"; g.t = g.ankZeit = 0.7; return;
  }
  if (g.cd.a <= 0 && sicht && d < 330) { g.cd.a = g.wut ? 3 : 4; g.was = "federn"; g.zustand = "ank"; g.t = g.ankZeit = 0.6; g.zielW = g.blick; for (var f = -1; f <= 1; f++) gefahr(z, { typ: "linie", x: g.x, y: g.y, w: g.zielW + f * 0.4, len: 200, dauer: 0.6, schaden: 0, warn: true, herr: g }); return; }
  g.letztX = sp.x; g.letztY = sp.y;
  if (d > 170 || !sicht) gehZu(g, ebene, sp.x, sp.y, dt, g.tempo); else if (d < 110) weicheAus(g, ebene, sp, dt, g.tempo);
}
var UNHOLD_TUN = [null, tunKeller, tunGraeber, tunGlocke, tunAbt];

// ---- Sein Ende -------------------------------------------------------------------------------------------------------
function unholdStirbt(g, z) {
  var U = UNHOLDE[g.nr], B = UNHOLD_BEUTE[g.nr], a = B.arten[HELDEN[HELD].klasseId];
  sprechen(U.id + "_tot", { x: g.x, y: g.y }); merken("unhold" + g.nr); z.gefahren = z.gefahren.filter(function (f) { return f.herr !== g; });
  z.beute.push({ x: g.x, y: g.y + 8, item: { id: "u" + g.nr + "_" + Math.floor(Math.random() * 1e6), slot: B.slot, art: a[0], name: B.name, farbe: a[1], stufe: Math.min(5, g.nr + 1), seltenheit: 2, werte: Object.assign({}, B.werte, a[2] || {}) } });
  muenzenFallen(z, g.x, g.y, U.kreuzer); xpGeben(z, U.ep, g.x, g.y - 60); for (var i = 0; i < 2; i++) z.traenke.push({ x: g.x + (i ? 24 : -24), y: g.y - 6 });
  z.gegner.forEach(function (q) { if (q.gerufen) q.tot = true; }); z.schuettelMs = 500; z.banner = { titel: U.name + " ist tot", sub: ["", "In den Kellern wird keiner mehr abgefüllt.", "Dein Grab bleibt leer.", "Die Glocke hat aufgehört.", "Die Brüder dürfen liegen bleiben."][g.nr], t: 4.2, dauer: 4.2 };
}
