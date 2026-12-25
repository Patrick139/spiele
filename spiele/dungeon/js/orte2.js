// orte2.js — besondere Raeume, in denen das, was man tut, erst spaeter Folgen hat:
//   Galerie (1)       Ein Rahmen ist leer. Wer wiederkommt, findet ein Bild darin.
//   Brunnen (2)       Man wirft einen Kreuzer hinein, und es platscht nicht. Irgendwo weiter weg liegt er dann vor einem.
//   Glockenseil (3)   Wer laeutet, ruft alle dorthin. Der Rest der Ebene ist dann leer.
// Dazu die Stelle unter dem Haus der Thalers (dorfleben.js) und der Mann im grauen Mantel, der oben steht, wenn man aus dem Keller des
// Pfarrers heraufkommt (kammer.js). Kein Modul; globale Funktionen. Nutzt orte.js, hallen.js (erzaehlen), wache.js, klang.js.

ORTE.galerie = { ebene: 1, mass: [8, 9, 4, 4],
  bauen: function (e, r) {
    var y = r.y + 1, m = null, x; kahleWand(e, r); for (x = r.x + 1; x < r.x + r.w - 1; x++) { if (kachelAn(e, x, r.y) !== 0) continue; var q = moebel(e, "bildnis", x + 0.5, y, 0, false, { nr: x, leer: x === r.cx }); if (q.leer) m = q; }
    if (!m) { m = moebel(e, "bildnis", r.x + 1.5, y, 0, false, { leer: true }); }
    [r.x + 1, r.x + r.w - 2].forEach(function (kx) { if (platzFrei(e, kx, r.y + r.h - 2)) moebel(e, "kerzen", kx + 0.5, r.y + r.h - 1.6, 0, false); });
    var fx = Math.floor(m.x); r.dahinter = function () { return r.stand === 2 ? { text: "Dahinter riecht es nach frischer Farbe.", ton: null } : (r.stand ? undefined : { text: "Dahinter ist es still. Trotzdem schaut dich jemand an.", ton: null }); };
    var f = ortFund(e, fx, y, "Den leeren Rahmen ansehen", function (z) {
      fundErledigt(z, f); r.stand = 1; dialogStart([S("", "Lauter Äbte in schwarzen Rahmen, und jeder schaut dich an. Nur ein Rahmen ist leer. Auf dem Schild darunter steht „" + HELDEN[HELD].name + "“.")], null, null);
    }, { sorte: "unsichtbar" });
    r.schritt = function (z, dt, d) {
      if (r.stand !== 1 || d < 400 || gejagt(z)) return; r.stand = 2; m.leer = false; m.du = true; z.ebene.moebelStand = (z.ebene.moebelStand || 0) + 1;
      sfxOrt("nagel", (z.spieler.x * 2 + f.x) / 3, (z.spieler.y * 2 + f.y) / 3, 0.9); erzaehlen(z, "Irgendwo hinter dir schlägt jemand einen Nagel in die Wand.");
      var g = ortFund(e, fx, y, "Das neue Bild ansehen", function (z2) {
        fundErledigt(z2, g); dialogStart([S("", "In dem Rahmen hängt jetzt ein Bild, die Farbe ist noch nass. Es zeigt diesen Raum, und du stehst darin, von hinten, vor einem Bild. Hinter dir steht noch einer.")], null, function () {
          var sp = z2.spieler, a = null; [[0, 46], [46, 20], [-46, 20], [0, 78]].some(function (p) { a = auftauchen(z2, sp.x + p[0], sp.y + p[1], "skelett", 0); return !!a; }); if (a) { eliteMachen(a); a.lohn = "elite"; } z2.finsterT = 1.1; sfx("wind"); });
      }, { sorte: "unsichtbar" }); z.funde.push(g);
    };
  } };

ORTE.zisterne = { ebene: 2, mass: [6, 7, 5, 6],
  bauen: function (e, r) {
    var b = moebel(e, "brunnen", r.cx + 0.5, r.cy + 0.5, 0, true); if (platzFrei(e, r.x + 1, r.y + 1)) moebel(e, "kerzen", r.x + 1.4, r.y + 1.4, 0, false);
    r.dahinter = function () { return r.zu ? undefined : { text: "Dahinter tropft es sehr tief hinunter.", ton: "tropfen", pause: 2.6 }; };
    var f = ortFund(e, r.cx, r.cy + 1, "In den Brunnen schauen", function (z) {
      var s = S("", "Ein Brunnen, und man sieht kein Wasser. Der Deckel liegt daneben. Er ist auf der Unterseite zerkratzt."); s.wahl = [];
      if ((z.geld || 0) >= 1) s.wahl.push({ text: "(Du wirfst einen Kreuzer hinein.)", antwort: [S("", "Du horchst lange. Es platscht nicht.")], fertig: function () { fundErledigt(z, f); geldGeben(z, -1); r.kreuzT = 22; } });
      s.wahl.push({ text: "(Du rufst hinunter.)", antwort: [mitTun(S("", "Unten ruft es zurück, mit deiner eigenen Stimme. Aber sie sagt etwas anderes. „Bleib, ich komm hinauf“, sagt sie."), function () { sfxOrt("murmeln", f.x, f.y - 20, 0.8); })], fertig: function () { fundErledigt(z, f); r.steigt = 11; } });
      s.wahl.push({ text: "(Du schiebst den Deckel darauf.)", antwort: [S("", "Er ist schwer. Als er endlich liegt, klopft es von unten, ganz höflich. Unter dem Deckel ist ein Beutel gelegen. Den nimmst du mit.")], fertig: function () { fundErledigt(z, f); r.zu = b.zu = true; z.ebene.moebelStand = (z.ebene.moebelStand || 0) + 1; sfxOrt("klopfen", f.x, f.y - 20, 0.8); muenzenFallen(z, f.x, f.y + 10, 24 + zufall(0, 10)); xpGeben(z, 12, f.x, f.y - 40); } });
      dialogStart([s], null, null);
    }, { sorte: "unsichtbar" });
    r.schritt = function (z, dt, d) {
      var sp = z.spieler;
      if (r.steigt > 0) { r.steigt -= dt; if (r.steigt <= 0) { sfxOrt("platsch", f.x, f.y - 20, 1.4); for (var i = 0; i < 2; i++) { var g = auftauchen(z, f.x + (i ? 40 : -40), f.y - 20, "zombie", 0.3 + i * 0.7); if (g) { g.zuletztX = sp.x; g.zuletztY = sp.y; g.geduld = 40; if (!i) { eliteMachen(g); g.lohn = "elite"; } } } erzaehlen(z, "Im Brunnen zieht sich etwas herauf."); } }
      if (r.kreuzT > 0) { if (d > 300) r.kreuzT -= dt; if (r.kreuzT <= 0) { var p = null; for (var k = 2; k <= 4 && !p; k++) for (var w = -1; w <= 1 && !p; w++) { var x = Math.floor((sp.x + Math.cos(sp.blick + w * 0.6) * k * 26) / KACHEL), y = Math.floor((sp.y + Math.sin(sp.blick + w * 0.6) * k * 26) / KACHEL); if (kachelAn(z.ebene, x, y) === 1) p = [x, y]; } if (!p || gejagt(z) || imGemachOderGeheim(z)) { r.kreuzT = 3; return; } kreuzerKommt(z, p); } }
    };
  } };
function kreuzerKommt(z, p) {
  var f = ortFund(z.ebene, p[0], p[1], "Den Kreuzer aufheben", function (z2) { fundErledigt(z2, f); dialogStart([S("", "Es ist dein Kreuzer, der aus dem Brunnen. Er ist nass, und jemand hat daraufgebissen, um zu sehen, ob er echt ist."), S("", "Daneben liegen noch vierzehn andere. Die gehören dir nicht. Du nimmst sie trotzdem.")], null, function () { geldGeben(z2, 15); sfx("muenze"); popup(z2, z2.spieler.x, z2.spieler.y - 30, "+15", "#f0cf6a"); }); }, { sorte: "kreuzer" });
  z.funde.push(f); sfxOrt("muenze", f.x, f.y, 1.2); erzaehlen(z, "Vor dir fällt etwas auf den Boden.");
}

ORTE.glockenseil = { ebene: 3, mass: [4, 5, 4, 5],
  bauen: function (e, r) {
    kahleWand(e, r); if (platzFrei(e, r.x + 1, r.y + 1)) moebel(e, "kerzen", r.x + 1.4, r.y + 1.4, 0, false);
    var m = moebel(e, "glockenseil", r.cx + 0.5, r.cy + 0.5, 0, false); r.dahinter = function () { return { text: "Dahinter knarrt ein Seil.", ton: "seil", pause: 4.5 }; };
    var f = ortFund(e, r.cx, r.cy, "Das Glockenseil ansehen", function (z) {
      var s = S("", "Aus einem Loch in der Decke hängt ein Glockenseil. Daneben hat jemand in die Wand geritzt: „Läuten und dann weg. Sie kommen alle her.“");
      s.wahl = [{ text: "(Du ziehst am Seil.)", antwort: [mitTun(S("", "Weit über dir schlägt eine Glocke an, so tief, dass der Boden zittert. Dann hörst du, wie auf der ganzen Ebene Türen aufgehen."), function () { sfx("glockeTief"); z.schuettelMs = 300; })], fertig: function () { fundErledigt(z, f); m.zieht = 5; alleRufen(z, f.x, f.y); } },
                { text: "(Du lässt es hängen.)", antwort: [S("", "Das Seil schwingt leicht hin und her. Du hast es nicht berührt.")] }];
      dialogStart([s], null, null);
    }, { sorte: "unsichtbar" });
    r.schritt = function (z, dt) { if (m.zieht > 0) m.zieht -= dt; };
  } };
// Alles, was auf der Ebene steht oder umhergeht, macht sich auf den Weg zu (x, y). Wer sitzt, liegt oder aus Stein ist, bleibt.
function alleRufen(z, x, y) {
  z.gegner.forEach(function (g) {
    if (g.tot || g.art === "ambros") return; if (g.art === "unhold") { if (g.nr === 3) { g.taubT = 10; z.ebene.glockeSchwingt = 5; } return; }
    if (g.zustand !== "idle" && g.zustand !== "sucht" || ["sitzt", "liegt", "statue", "lauert", "schlaeft"].indexOf(g.haltung) >= 0) return;
    g.zustand = "sucht"; g.t = 42 + Math.random() * 6; g.haltung = "steht"; g.zuletztX = x + (Math.random() - 0.5) * 60; g.zuletztY = y + (Math.random() - 0.5) * 60;
  });
}

// ---- Unter dem Haus der Thalers ------------------------------------------------------------------------------------------------
// Wer oben geklopft hat, findet im Archiv die Stelle, an der man es unten hoert (spiel.js erzeugeFunde).
function klopfStelle(e, nr, belegt) {
  if (nr !== 1 || !kennt("klopf1") || kennt("klopf_unten")) return []; var p = fundPlatz(e, belegt); if (!p) return [];
  var f = { x: p.x, y: p.y, art: "ort", sorte: "deckenloch", hinweis: "Nach oben horchen", gelesen: false, tun: function (z) {
    f.gelesen = f.verbraucht = true; merken("klopf_unten"); e.klopf = null;
    dialogStart([S("", "Hier ist die Decke aus Holz. Darüber steht ein Haus. Jemand kommt durch den Schnee und klopft an die Tür, dreimal."), mitTun(S("", "Du klopfst zurück, dreimal, genau wie er. Oben ist es still. Dann klopft er noch einmal. Du kennst die Art, wie er klopft."), function () { sfx("zurueckklopfen"); })], null, null);
  } };
  e.klopf = { x: p.x, y: p.y, t: 3 }; return [f];
}

// ---- Der Mann im grauen Mantel -----------------------------------------------------------------------------------------------------
// Er steht im Zimmer des Pfarrers, wenn man nach den Schritten ueber einem heraufkommt. Er tut nichts. Er schaut nur, nickt und ist weg.
function mantelKommt(z) {
  var g = z.gemach, sp = z.spieler, best = null, bd = -1e9; if (!g || z.ebene.mantel) return;
  for (var x = Math.floor(g.x0 / KACHEL); x < g.x1 / KACHEL; x++) for (var y = Math.floor(g.y0 / KACHEL); y < g.y1 / KACHEL; y++) { if (kachelAn(z.ebene, x, y) !== 1) continue; var px = (x + 0.5) * KACHEL, py = (y + 0.5) * KACHEL, dx = px - sp.x, dy = py - sp.y, d = Math.hypot(dx, dy); if (d < 74 || z.funde.some(function (f) { return f.art === "kammer" && !f.geheim && Math.hypot(f.x - px, f.y - py) < 30; })) continue;
    var wert = -Math.abs(d - 108) - (dy > 20 ? 70 : 0) - Math.max(0, Math.abs(dx) - 80); if (wert > bd) { bd = wert; best = [px, py]; } }          // im Licht, und so, dass man ihn sofort sieht
  if (!best) return; z.ebene.mantel = { x: best[0], y: best[1], t: 0, blick: Math.atan2(best[1] - sp.y, best[0] - sp.x) }; sfx("wind");
  z.funde.forEach(function (f) { if (f.art === "kammer" && !f.geheim && f.sorte === "mantel") { f.leer = true; f.gelesen = false; f.text = [S("", "Der Haken ist leer. Auf dem Boden darunter ist ein nasser Fleck.")]; } });      // er hat ihn an
}
function mantelSchritt(z, dt) {
  var m = z.ebene.mantel, sp = z.spieler; if (!m || m.weg) return; m.t += dt; var d = Math.hypot(sp.x - m.x, sp.y - m.y);
  if (m.t > 1.7) m.blick += Math.max(-1.3 * dt, Math.min(1.3 * dt, winkelDiff(Math.atan2(sp.y - m.y, sp.x - m.x), m.blick)));              // er dreht sich langsam um
  if (!m.nickt && (m.t > 5.2 || d < 74 && m.t > 1)) { m.nickt = 1.1; sfx("herz"); }
  if (m.nickt > 0) { m.nickt -= dt; if (m.nickt <= 0) mantelGeht(z, m); }
}
function mantelGeht(z, m) {
  m.weg = true; z.finsterT = 1.6; sfx("wind"); erzaehlen(z, "Er nickt dir zu. Dann ist er weg."); merken("mantelmann");
  z.funde.forEach(function (f) { if (f.art === "kammer" && !f.geheim && f.sorte === "sessel") { f.gelesen = false; f.text = [S("", "Das Polster ist warm. Vorhin war es das nicht.")]; } });
  var k = z.funde.filter(function (f) { return f.art === "kammer" && f.sorte === "klappe"; })[0], x = k ? k.x : z.spieler.x, y = k ? k.y : z.spieler.y;
  var f = { x: x + 26, y: y + 12, art: "ort", sorte: "zettel", hinweis: "Den Zettel neben der Klappe lesen", gelesen: false, tun: function () { f.gelesen = f.verbraucht = true; dialogStart([S("", "Er ist in der ordentlichen Schrift vom Pfarrer: „Das nächste Mal klopf bitte an.“")], null, null); } }; z.funde.push(f);
}
function orte2Schritt(z, dt) {
  mantelSchritt(z, dt); var k = z.ebene.klopf; if (k && Math.hypot(k.x - z.spieler.x, k.y - z.spieler.y) < 230) { k.t -= dt; if (k.t <= 0) { k.t = 6.5; sfxOrt("klopfen", k.x, k.y, 0.8); } }
}
