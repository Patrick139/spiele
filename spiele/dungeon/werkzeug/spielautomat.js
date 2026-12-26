// spielautomat.js — ein Spieler aus Zahlen: Er laeuft durch die Ebenen, kaempft, weicht aus, sammelt ein und gibt seine Punkte aus.
// Gehoert nicht zum Spiel. schwierigkeit.mjs laedt ihn in die Seite und misst mit ihm, wie schwer es ist.
//
// Er spielt wie jemand, der aufpasst, aber nicht perfekt ist: Etwa drei von vier Schlaegen sieht er kommen, und auch die erst nach einem Schreck. Er geht auf die
// Gegner zu, statt vor ihnen davonzulaufen, und er zaubert hoechstens alle 0,9 Sekunden. Was die einzelnen Angriffe bedeuten, weiss er von Anfang an; ein
// Mensch, der den Pfarrer zum ersten Mal sieht, tut sich schwerer als er.
// Kein Modul; eine globale Variable. Nutzt alles aus ../js.
var SPIELAUTOMAT = (function () {
  var K = 32, RICHTUNGEN = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
  var ZAUBER_TAKT = 54;                                    // Bilder zwischen zwei Faehigkeiten
  var ruhe = 0, wurfT = 0;                                 // ab diesem Bild darf er wieder zaubern; Bild des letzten Wurfs

  // Womit er seine Punkte ausgibt, der Reihe nach (Grundwerte und Klassenbaum gemischt, wie jemand, der seine Faehigkeiten auch benutzt)
  var BAU = [
    ["wuchtschlag", "vital", "kraft", "wuchtschlag", "vital", "wirbelklinge", "kraft", "wuchtschlag", "vital", "wirbelklinge", "todesstoss"],
    ["dornenwerk", "wurzelklinge", "vital", "geist", "wurzelklinge", "vital", "heilkraut", "blaetterwurf", "geist", "blaetterwurf", "wurzelklinge"],
    ["blitzstrahl", "geist", "blitzstrahl", "vital", "geist", "arkanwell", "blitzstrahl", "geist", "vital", "heiligenlicht", "sperrkreis"]];
  // Was er zuerst nimmt, wenn mehreres passt
  var VORRANG = ["todesstoss", "sturmkontakt", "baerenschlag", "wirbelklinge", "heiligenlicht", "arkanwell", "wuchtschlag", "wurzelklinge", "sperrkreis", "blaetterwurf", "wolfsprung", "blitzstrahl"];

  function abstand(a, b) { return Math.hypot(a.x - b.x, a.y - b.y); }

  // ---- Wege: Breitensuche durch die Kacheln, Tueren macht er auf ------------------------------------------------------------------
  function pfad(e, sx, sy, zx, zy) {
    var von = new Int32Array(2500).fill(-1), q = [sy * 50 + sx]; von[q[0]] = q[0];
    for (var i = 0; i < q.length; i++) {
      var k = q[i], x = k % 50, y = (k / 50) | 0;
      if (x === zx && y === zy) { var w = []; while (von[k] !== k) { w.push(k); k = von[k]; } return w.reverse(); }
      RICHTUNGEN.forEach(function (r) {
        var nx = x + r[0], ny = y + r[1], n = ny * 50 + nx;
        if (nx < 0 || ny < 0 || nx > 49 || ny > 49 || von[n] >= 0 || !begehbarMitTuer(e, nx, ny)) return;
        if (r[0] && r[1] && (!begehbarMitTuer(e, nx, y) || !begehbarMitTuer(e, x, ny))) return;
        von[n] = k; q.push(n);
      });
    }
    return null;
  }
  function richtungZu(sp, e, ziel) {
    var dx = ziel.x - sp.x, dy = ziel.y - sp.y, nah = Math.hypot(dx, dy);
    if (nah < 40 || (nah < 200 && breitLaufFrei(e, sp.x, sp.y, ziel.x, ziel.y, 11))) return [dx, dy];
    var w = pfad(e, Math.floor(sp.x / K), Math.floor(sp.y / K), Math.floor(ziel.x / K), Math.floor(ziel.y / K)); if (!w || !w.length) return [dx, dy];
    w.slice(0, 2).forEach(function (q) { var t = tuerAn(e, q % 50, (q / 50) | 0); if (t && tuerZu(t) && Math.hypot(tuerX(t) - sp.x, tuerY(t) - sp.y) < 56) tuerNutzen(zustand, t); });
    return [(w[0] % 50 + 0.5) * K - sp.x, (((w[0] / 50) | 0) + 0.5) * K - sp.y];
  }

  // ---- Gefahren: die naechste, die ihn traefe. Ob und wann er sie sieht, wird je Gefahr einmal gewuerfelt (sehe) ------------------
  function bedroht(z, sp) {
    var best = null;
    z.gefahren.forEach(function (f) {
      if (!(f.schaden > 0) && !f.fn) return;
      if (f.sehe === undefined) f.sehe = Math.random() < 0.72 ? 0.28 + Math.random() * 0.2 : 99;
      if (f.flash > 0 || f.t > (f.dauer || 1) - f.sehe) return;
      var dx = sp.x - f.x, dy = sp.y - f.y, r = null;
      if (f.typ === "linie") {
        var c = Math.cos(f.w), s = Math.sin(f.w), l = dx * c + dy * s, q = dy * c - dx * s;
        if (l > -20 && l < f.len + 60 && Math.abs(q) < 34) r = [-s * Math.sign(q || 1), c * Math.sign(q || 1)];
      } else {
        var d = Math.hypot(dx, dy);
        if (d < f.r + sp.radius + 6 && !(f.innen && d < f.innen - 14)) { var raus = f.innen && d < (f.innen + f.r) / 2 ? -1 : 1; r = d > 1 ? [dx / d * raus, dy / d * raus] : [1, 0]; }
      }
      if (r && (!best || f.t < best.t)) best = { r: r, t: f.t };
    });
    if (!best) (z.feuer || []).forEach(function (f) {
      if (f.sehe === undefined) f.sehe = Math.random() < 0.8 ? 0.35 : 1.2;
      if (best || f.zeit - f.t < f.sehe) return;
      var dx = sp.x - f.x, dy = sp.y - f.y, d = Math.hypot(dx, dy); if (d < f.r + 12) best = { r: d > 1 ? [dx / d, dy / d] : [1, 0], t: 9 };
    });
    if (!best) z.pfeile.forEach(function (p) {
      if (p.sehe === undefined) p.sehe = Math.random() < 0.55;
      if (best || !p.sehe) return;
      var dx = sp.x - p.x, dy = sp.y - p.y, v = Math.hypot(p.vx, p.vy), l = (dx * p.vx + dy * p.vy) / v, q = (dy * p.vx - dx * p.vy) / v;
      if (l > 0 && l < 130 && Math.abs(q) < 20) best = { r: [-p.vy / v * Math.sign(q || 1), p.vx / v * Math.sign(q || 1)], t: l / v };
    });
    return best;
  }

  // ---- Faehigkeiten: die erste aus VORRANG, die gerade etwas bringt und die er sich leisten kann ----------------------------------
  function zaubern(z, sp, g, bd, n) {
    if (n < ruhe) return false;
    var reich = sp.reichweite || sp.held.reichweite, nah = function (r) { return z.gegner.filter(function (q) { return !q.tot && abstand(q, sp) < r && sichtbar(z.ebene, sp.x, sp.y, q.x, q.y); }).length; };
    var passt = {
      wuchtschlag: function () { return bd < reich; }, wirbelklinge: function () { return nah(reich + 26) >= 2 || (g.leben > 25 && bd < reich); }, todesstoss: function () { return bd < reich && g.leben > 10; },
      wurzelklinge: function () { return nah(reich + 18) >= 1; }, blaetterwurf: function () { return bd < 110; }, baerenschlag: function () { return nah(200) >= 2 || g.leben > 40; }, wolfsprung: function () { return bd > 90 && bd < 200; },
      blitzstrahl: function () { return bd < 300; }, arkanwell: function () { return bd < 140; }, heiligenlicht: function () { return nah(170) >= 2; }, sperrkreis: function () { return bd < 190; }, sturmkontakt: function () { return nah(400) >= 3 || (g.leben > 60 && bd < 400); }
    };
    for (var i = 0; i < VORRANG.length; i++) {
      var id = VORRANG[i], d = skillDefVon(sp, id); if (!d || !(sp.skills.stufen[id] > 0) || (sp.skillCd[id] || 0) > 0 || !passt[id]()) continue;
      var res = skillRes(d); if (sp[res] < d.kosten + (res === "ausdauer" ? 25 : 0)) continue;       // etwas Ausdauer bleibt zum Ausweichen
      skillWaehle(z, id, true); STEU.schussZiel = null; STEU.druecke("rmb"); ruhe = n + ZAUBER_TAKT; return true;
    }
    return false;
  }

  // ---- Ein Bild: setzt die Eingaben, danach rechnet das Spiel (schritt in ../js/spiel.js). "fertig" = niemand mehr da --------------
  // stand = {n: 0}, je Ebene neu. o.koennen: benutzt Faehigkeiten; o.unhold: geht auch zum Einzelgaenger.
  function bild(z, stand, o) {
    var sp = z.spieler, e = z.ebene; if (!stand.n) ruhe = 0; stand.n++;
    STEU.modus = "pad"; STEU.lx = STEU.ly = 0; STEU.angriff = false;
    if (z.dialog) { var dl = z.dialog, s = dl.seiten[dl.i]; if (s.wahl) dialogWaehle(dl, s.wahl[0]); else { dl.n = 9999; dl.i++; dialogSeite(dl); } return ""; }
    var r = null, g = null, bd = 1e9;
    z.gegner.forEach(function (q) { if (q.tot || q.unten || (q.art === "unhold" && q.zustand === "idle" && !o.unhold)) return; var d = abstand(q, sp); if (d < bd && sichtbar(e, sp.x, sp.y, q.x, q.y)) { bd = d; g = q; } });
    var gef = bedroht(z, sp);
    if (gef && stand.n % 7) { r = gef.r; if (stoesstAn(e, sp.x + r[0] * 20, sp.y + r[1] * 20, sp.radius)) r = [-r[1], r[0]]; if (gef.t < 0.3 && gef.t > 0.02 && sp.dodgeCd <= 0) STEU.druecke(" "); }
    if (g && bd < 260) {
      var reich = sp.reichweite || sp.held.reichweite; STEU.angriff = bd < reich + g.radius - 4;
      if (!r && bd > reich * 0.8) r = richtungZu(sp, e, g);
      if (g.zustand === "ank" && g.t < 0.22 && bd < 70 && sp.dodgeCd <= 0 && sp.ausdauer > 40 && Math.random() < 0.25) { r = [sp.x - g.x, sp.y - g.y]; STEU.druecke(" "); }
      if (!(o.koennen && zaubern(z, sp, g, bd, stand.n)) && bd > (HELD ? 60 : 90) && stand.n >= ruhe && !(sp.axtT > 0) && !z.axt && (stand.n - wurfT > 34 || wurfT > stand.n)) { if (o.koennen) skillWaehle(z, "axt", true); STEU.druecke("rmb"); wurfT = stand.n; }
    } else if (!r) {
      var ziel = null, zd = 1e9, besser = function (q) { var d = abstand(q, sp); if (d < zd) { zd = d; ziel = q; } };
      (z.muenzen || []).concat(z.beute || []).forEach(function (m) { if (abstand(m, sp) < 200) besser(m); });
      if (!ziel && stand.fest && !stand.fest.tot && z.gegner.indexOf(stand.fest) >= 0 && !(stand.irr > stand.n)) ziel = stand.fest;      // bleibt bei einem, statt hin und her zu laufen
      if (!ziel) z.gegner.forEach(function (q) { if (!q.tot && q.art !== "unhold") besser(q); });
      if (!ziel && o.unhold) z.gegner.forEach(function (q) { if (!q.tot) besser(q); });
      if (!ziel) return "fertig";
      if (ziel.art) stand.fest = ziel; r = richtungZu(sp, e, ziel);
    }
    if (stand.n % 240 === 0) {                               // vier Sekunden nicht vom Fleck gekommen: ein Stueck irgendwohin
      if (stand.px !== undefined && Math.hypot(sp.x - stand.px, sp.y - stand.py) < 24) { stand.irr = stand.n + 50; stand.iw = Math.random() * 6.28; }
      stand.px = sp.x; stand.py = sp.y;
    }
    if (stand.irr > stand.n) r = [Math.cos(stand.iw), Math.sin(stand.iw)];
    if (r) {
      var l = Math.hypot(r[0], r[1]) || 1; STEU.lx = r[0] / l; STEU.ly = r[1] / l;
      (z.dinge || []).forEach(function (q) { var dx = q.x - sp.x, dy = q.y - sp.y, d = Math.hypot(dx, dy); if (d < 44 && (dx * STEU.lx + dy * STEU.ly) / d > 0.3) STEU.angriff = true; });      // ein Fass steht im Weg
    }
    return "";
  }

  // ---- Punkte und Ausruestung ---------------------------------------------------------------------------------------------------
  function punkteAusgeben(z, koennen) {
    var f = fp(), n = 0;
    function rang(id) { var i = FERTIGKEITEN.findIndex(function (q) { return q.id === id; }), vorher = f.punkte; if (i >= 0) fertigkeitKaufen(z, i); else skillKaufen(z, id); return f.punkte < vorher; }
    while (koennen && f.punkte > 0 && n++ < 12) {
      var schon = {}, was = BAU[HELD].find(function (id) { schon[id] = (schon[id] || 0) + 1; return (id in f.raenge ? f.raenge[id] : z.spieler.skills.stufen[id] || 0) < schon[id]; });
      if (!was || !rang(was)) break;
    }
    while (f.punkte > 0 && n++ < 24) { var d = [FERTIGKEITEN[n % 2]].concat(FERTIGKEITEN).find(function (q) { return f.raenge[q.id] < q.max; }); if (!d || !rang(d.id)) break; }
  }
  function anlegenWennBesser(z) { var f = fp(); for (var i = f.beutel.length - 1; i >= 0; i--) if (itemBesser(f.beutel[i]) > 0) itemAnlegen(z, i); f.beutel.length = 0; }
  // Der Gruendliche: nimmt auch mit, was der Einzelgaenger fallen laesst, schaut selbst auf die Werte statt auf den Pfeil, laesst bei Brandt ausbessern und kocht bei Afra
  // aus jedem Kraut einen Sud. nr = Ebene, von der er heraufkommt.
  var WERT = { leben: 1.5, vert: 3, mana: 0.05, manaReg: 0.6, ausdauer: 0.03, tempo: 0.1, licht: 0.01, reich: 0.05 }, WERT_HELD = [{ schaden: 4, geist: 0.3 }, { schaden: 4, geist: 2.5 }, { schaden: 0.5, geist: 2.5 }];
  function wert(it) {
    if (!it) return -1; var w = Object.assign({}, WERT, WERT_HELD[HELD]);
    return it.slot === "waffe" ? (it.werte[HELD === 2 ? "geist" : "schaden"] || 0) * 10 + (it.werte.leben || 0) : Object.keys(it.werte).reduce(function (s, k) { return s + it.werte[k] * w[k]; }, 0);
  }
  function imDorf(z, nr) {
    var f = fp(); (z.beute || []).forEach(function (b) { if (f.beutel.length < BEUTEL_MAX) f.beutel.push(b.item); }); z.beute = [];
    for (var i = f.beutel.length - 1; i >= 0; i--) if (f.beutel[i] && wert(f.beutel[i]) > wert(f.ausruestung[f.beutel[i].slot])) itemAnlegen(z, i);
    f.beutel.length = 0;
    ["waffe", "koerper", "waffe", "kopf", "waffe", "koerper", "kopf", "koerper", "kopf"].forEach(function (sl) { var it = f.ausruestung[sl]; if (it && (it.plus || 0) < 3 && z.geld >= schmiedePreis(it)) { z.geld -= schmiedePreis(it); stueckVerbessern(it); } });
    var sud = ["leben", "trank", "leben", "leben"][nr - 1]; z.sude[sud] = (z.sude[sud] || 0) + 1; if (nr === 2) z.aufgaben.briefe = "fertig";
    itemWirkungNeu(z.spieler); fortschrittSpeichern();
  }
  return { bild: bild, punkteAusgeben: punkteAusgeben, anlegenWennBesser: anlegenWennBesser, imDorf: imDorf };
})();
