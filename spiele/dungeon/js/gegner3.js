// gegner3.js — die Dienerschaft des Pfandherrn, ab Ebene 2:
//   bock      Bocksknecht: umkreist den Helden, springt ihn an (Kreis am Boden) und setzt mit der Hippe nach
//   pechbock  Pechbock: haelt sich hinten und wirft Toepfe mit brennendem Pech; wo sie zerspringen, brennt der Boden
//   wicht     Zinswicht: klein, rot, im Rudel; stiehlt Kreuzer und rennt damit davon. Faellt einer, erschrecken die anderen
//   buettel   Der Buettel: wirft seine Kette (Linie am Boden); wen sie fasst, den zieht er heran und stampft.
//             Verfehlt sie, steht er kurz ungeschuetzt da und nimmt doppelten Schaden. Ausweichen reisst die Kette ab.
// Dazu das Feuer am Boden (z.feuer) und die fliegenden Toepfe (z.wuerfe).
// Kein Modul; globale Funktionen. Nutzt gegner.js, wege.js (gehZu, weicheAus), boss.js (gefahr), kampf.js, haendler.js.
// Bilder: gl_figuren.js / gl_welt.js (3D), gegnerbilder2.js (klassische Ansicht).

// ---- Konstanten zum Nachjustieren -------------------------------------
var BOCK_ANK = 0.72;          // s geduckt vor dem Sprung
var BOCK_FLUG = 0.42;         // s in der Luft
var BOCK_R = 44;              // px: Einschlag des Sprungs
var BOCK_ERHOLUNG = 0.8;      // s nach der Landung ohne Deckung
var BOCK_KREIS = 128;         // px: Abstand beim Umkreisen
var PECH_ANK = 0.7, PECH_FLUG = 0.75, PECH_R = 40;
var FEUER_ZEIT = 3.4, FEUER_TAKT = 0.65;      // wie lange es brennt, wie oft es brennt
var WICHT_ANGST = 1.3;        // s Schreck, wenn neben ihm einer faellt (plus Zufall)
var KETTE_ANK = 0.95, KETTE_LANG = 256, KETTE_TEMPO = 820, KETTE_ZUG = 350;
var STAMPF_ANK = 0.72, STAMPF_R = 74;
// -----------------------------------------------------------------------

// Werte je Art; n = Staerke der Ebene (gegner.js gegnerBasis rundet am Ende).
function art3Werte(g, art, n) {
  if (art === "bock") { g.radius = 12; g.leben = 3 + 2 * (n - 1); g.schaden = 1 + n * 0.7; g.tempo = 70 + 5 * (n - 1); g.reich = 44; g.sprungCd = 0.8 + Math.random() * 1.6; g.seite = Math.random() < 0.5 ? 1 : -1; }
  else if (art === "pechbock") { g.radius = 12; g.leben = 2 + 1.6 * (n - 1); g.schaden = 1 + n * 0.5; g.tempo = 57 + 4 * (n - 1); g.wurfCd = 1 + Math.random(); }
  else if (art === "wicht") { g.radius = 7; g.leben = Math.max(2, 2 * n); g.schaden = n >= 3 ? 2 : 1; g.tempo = 98 + 4 * (n - 1); g.angst = 0; }
  else { g.radius = 15; g.leben = 7 + 3 * (n - 1); g.schaden = 1 + n * 0.5; g.tempo = 41 + 2 * (n - 1); g.reich = 62; g.ketteCd = 1.2; }    // buettel
}

// ---- Bocksknecht ------------------------------------------------------------------------------------------
function springende(z) { var n = 0; for (var i = 0; i < z.gegner.length; i++) { var q = z.gegner[i]; if (!q.tot && q.art === "bock" && (q.zustand === "sprung" || (q.zustand === "ank" && !q.nah))) n++; } return n; }
function schrittBock(g, z, ebene, sp, d, dt) {
  if (g.sprungCd > 0) g.sprungCd -= dt;
  if (g.zustand === "jagd") {
    var sicht = sichtbar(ebene, g.x, g.y, sp.x, sp.y);
    if (g.rueckzug > 0) { g.rueckzug -= dt; weicheAus(g, ebene, sp, dt, g.tempo * 0.9); return; }
    if (d < g.reich + sp.radius - 6 && sicht) { g.zustand = "ank"; g.t = 0.45; g.nah = true; return; }
    if (g.sprungCd <= 0 && d > 66 && d < 236 && springende(z) < (z.ebenenNr >= 4 ? 3 : 2) && breitSichtbar(ebene, g.x, g.y, sp.x, sp.y, 8)) { bockSprung(g, z, ebene, sp, d); return; }
    if (d > BOCK_KREIS + 46 || !sicht) { gehZu(g, ebene, sp.x, sp.y, dt, g.tempo); return; }
    var w = Math.atan2(g.y - sp.y, g.x - sp.x) + g.seite * 0.5, zx = sp.x + Math.cos(w) * BOCK_KREIS, zy = sp.y + Math.sin(w) * BOCK_KREIS;      // umkreisen
    if (!begehbar(ebene, Math.floor(zx / KACHEL), Math.floor(zy / KACHEL)) || !gehZu(g, ebene, zx, zy, dt, g.tempo * 0.85)) { g.seite = -g.seite; if (d > 70) gehZu(g, ebene, sp.x, sp.y, dt, g.tempo * 0.7); }
  } else if (g.zustand === "ank") {
    g.t -= dt;
    if (g.t > 0) return;
    if (g.nah) { g.zustand = "hieb"; g.t = 0.15; if (d < g.reich + sp.radius + 8) playerTreffer(sp, g.schaden, z, g); }
    else { g.zustand = "sprung"; g.t = 0; sfx("schwung3"); }
  } else if (g.zustand === "sprung") {
    g.t += dt; var p = Math.min(1, g.t / BOCK_FLUG);
    g.x = g.vonX + (g.zuX - g.vonX) * p; g.y = g.vonY + (g.zuY - g.vonY) * p; g.hoehe = Math.sin(p * Math.PI) * 38;
    if (p >= 1) { g.hoehe = 0; g.zustand = "erholung"; g.t = BOCK_ERHOLUNG; g.sprungCd = 2.2 + Math.random() * 1.4; }
  } else if (g.zustand === "hieb") { g.t -= dt; if (g.t <= 0) { g.zustand = "jagd"; g.rueckzug = 0.55; g.sprungCd = Math.max(g.sprungCd, 0.9); } }
  else if (g.zustand === "erholung") { g.t -= dt; if (g.t <= 0) { g.zustand = "jagd"; g.rueckzug = d < 60 ? 0 : 0.4; } }
}
function bockSprung(g, z, ebene, sp, d) {
  var w = Math.atan2(sp.y - g.y, sp.x - g.x), l = Math.max(30, d - 10), zx = g.x + Math.cos(w) * l, zy = g.y + Math.sin(w) * l;
  while (l > 30 && stoesstAn(ebene, zx, zy, g.radius)) { l -= 10; zx = g.x + Math.cos(w) * l; zy = g.y + Math.sin(w) * l; }
  if (stoesstAn(ebene, zx, zy, g.radius)) { g.sprungCd = 0.6; return; }
  g.zustand = "ank"; g.t = BOCK_ANK; g.nah = false; g.vonX = g.x; g.vonY = g.y; g.zuX = zx; g.zuY = zy; g.zielW = w; sfx("meckern");
  gefahr(z, { typ: "kreis", x: zx, y: zy, r: BOCK_R, dauer: BOCK_ANK + BOCK_FLUG, schaden: g.schaden, herr: g });
}

// ---- Pechbock ------------------------------------------------------------------------------------------------
function schrittPechbock(g, z, ebene, sp, d, dt) {
  if (g.wurfCd > 0) g.wurfCd -= dt;
  if (g.zustand === "jagd") {
    var frei = d < 340 && breitSichtbar(ebene, g.x, g.y, sp.x, sp.y, 4);
    if (!frei || d > 270) { gehZu(g, ebene, sp.x, sp.y, dt, g.tempo); return; }
    if (d < 150) weicheAus(g, ebene, sp, dt, g.tempo);
    if (g.wurfCd <= 0) { g.zustand = "ank"; g.t = PECH_ANK; g.zielW = g.blick; }
  } else if (g.zustand === "ank") {
    g.t -= dt; g.zielW = Math.atan2(sp.y - g.y, sp.x - g.x);
    if (g.t > 0) return;
    var x = sp.x + (Math.random() - 0.5) * 30, y = sp.y + (Math.random() - 0.5) * 30;
    if (!begehbar(ebene, Math.floor(x / KACHEL), Math.floor(y / KACHEL))) { x = sp.x; y = sp.y; }
    z.wuerfe.push({ x0: g.x, y0: g.y, x1: x, y1: y, t: 0, dauer: PECH_FLUG }); sfx("axt");
    gefahr(z, { typ: "kreis", x: x, y: y, r: PECH_R, dauer: PECH_FLUG, schaden: g.schaden, fn: function () { feuerLegen(z, x, y, PECH_R); } });
    g.zustand = "jagd"; g.wurfCd = 2.7 + Math.random() * 1.1;
  }
}
function feuerLegen(z, x, y, r, zeit) { z.feuer.push({ x: x, y: y, r: r, t: zeit || FEUER_ZEIT, zeit: zeit || FEUER_ZEIT, takt: 0.25 }); sfx("bruch"); }
function feuerSchritt(z, sp, dt) {
  var i;
  for (i = z.wuerfe.length - 1; i >= 0; i--) { z.wuerfe[i].t += dt; if (z.wuerfe[i].t >= z.wuerfe[i].dauer) z.wuerfe.splice(i, 1); }
  for (i = z.feuer.length - 1; i >= 0; i--) {
    var f = z.feuer[i]; f.t -= dt; if (f.t <= 0) { z.feuer.splice(i, 1); continue; }
    var dx = sp.x - f.x, dy = sp.y - f.y;
    if (dx * dx + dy * dy < Math.pow(f.r * 0.85 + sp.radius * 0.4, 2) && !(sp.sprungH > 4)) { f.takt -= dt; if (f.takt <= 0) { f.takt = FEUER_TAKT; playerTreffer(sp, z.ebenenNr >= 4 && !z.ebene.kammer ? 2 : 1, z); } }
  }
}

// ---- Zinswicht ---------------------------------------------------------------------------------------------------
function schrittWicht(g, z, ebene, sp, d, dt) {
  if (g.angst > 0) { g.angst -= dt; g.zustand = "jagd"; if (!weicheAus(g, ebene, sp, dt, g.tempo * 1.08) && d < 90) gehZu(g, ebene, g.x + (g.x - sp.x), g.y + (g.y - sp.y), dt, g.tempo); return; }
  if (g.zustand === "jagd") {
    if (d > 26) {
      var w = Math.atan2(sp.y - g.y, sp.x - g.x) + (d > 90 ? Math.sin(ANIM * 3.1 + g.id * 1.7) * 0.55 : 0);                                      // im Zickzack heran
      if (d < 170 && sichtbar(ebene, g.x, g.y, sp.x, sp.y)) { if (!gehZu(g, ebene, g.x + Math.cos(w) * 40, g.y + Math.sin(w) * 40, dt, g.tempo)) gehZu(g, ebene, sp.x, sp.y, dt, g.tempo); }
      else gehZu(g, ebene, sp.x, sp.y, dt, g.tempo);
    }
    if (d < 32 && sichtbar(ebene, g.x, g.y, sp.x, sp.y)) { g.zustand = "ank"; g.t = 0.32; }
  } else if (g.zustand === "ank") {
    g.t -= dt;
    if (g.t > 0) return;
    g.zustand = "hieb"; g.t = 0.12;
    if (d < 40 && playerTreffer(sp, g.schaden, z, g) && !g.tot) {
      var n = Math.min(z.geld || 0, zufall(2, 5));
      if (n > 0) { geldGeben(z, -n); g.beute = (g.beute || 0) + n; popup(z, sp.x, sp.y - 52, n === 1 ? "Ein Kreuzer gestohlen!" : n + " Kreuzer gestohlen!", "#f0b04a"); g.angst = 3.4; sfx("kichern"); }
      else g.angst = 0.7;
    } else g.angst = 0.35;
  } else if (g.zustand === "hieb") { g.t -= dt; if (g.t <= 0) g.zustand = "jagd"; }
}
function wichtTod(g, z) {                                          // die anderen erschrecken und nehmen sich erst wieder ein Herz
  for (var i = 0; i < z.gegner.length; i++) { var q = z.gegner[i]; if (q !== g && !q.tot && q.art === "wicht" && Math.hypot(q.x - g.x, q.y - g.y) < 230) { q.angst = Math.max(q.angst, WICHT_ANGST + Math.random() * 1.2); q.zustand = "jagd"; } }
  sfx("quieken");
}

// ---- Buettel ---------------------------------------------------------------------------------------------------------
function schrittBuettel(g, z, ebene, sp, d, dt) {
  if (g.ketteCd > 0) g.ketteCd -= dt;
  if (g.zustand === "jagd") {
    if (d > 4) gehZu(g, ebene, sp.x, sp.y, dt, g.tempo);
    var sicht = sichtbar(ebene, g.x, g.y, sp.x, sp.y);
    if (d < g.reich + sp.radius && sicht) { g.zustand = "ank"; g.t = 0.62; g.nah = true; }
    else if (d > 84 && d < KETTE_LANG - 10 && g.ketteCd <= 0 && breitSichtbar(ebene, g.x, g.y, sp.x, sp.y, 6)) { g.zustand = "ank"; g.t = KETTE_ANK; g.nah = false; g.zielW = g.blick; sfx("kette"); }
  } else if (g.zustand === "ank") {
    g.t -= dt;
    if (!g.nah && g.t > 0.36) g.zielW = Math.atan2(sp.y - g.y, sp.x - g.x);                                                                        // zielt erst mit, dann fest
    if (g.t > 0) return;
    if (g.nah) { if (d < g.reich + sp.radius + 10) playerTreffer(sp, g.schaden, z, g); g.zustand = "hieb"; g.t = 0.18; }
    else { g.zustand = "kette"; g.kl = 0; sfx("schwung3"); }
  } else if (g.zustand === "kette") {
    var c = Math.cos(g.zielW), s = Math.sin(g.zielW); g.kl += KETTE_TEMPO * dt;
    var kx = g.x + c * g.kl, ky = g.y + s * g.kl, laengs = (sp.x - g.x) * c + (sp.y - g.y) * s, quer = Math.abs(-(sp.x - g.x) * s + (sp.y - g.y) * c);
    if (laengs > 0 && laengs < g.kl + 8 && quer < sp.radius + 9) {
      if (playerTreffer(sp, 1, z, g)) { g.zustand = "ziehen"; g.t = 0.9; g.kl = d; return; }
    }
    if (g.kl >= KETTE_LANG || !blickFrei(ebene, Math.floor(kx / KACHEL), Math.floor(ky / KACHEL))) {                                                    // daneben: Kette zurueckholen, ungeschuetzt
      g.zustand = "benommen"; g.t = 1.5; g.benommen = true; g.ketteCd = 3; sfx("kette"); popup(z, g.x, g.y - 46, "Daneben!", "#ffd75a");
    }
  } else if (g.zustand === "ziehen") {
    g.t -= dt; g.kl = d;
    if (sp.dodgeT > 0 || sp.sprung) { g.zustand = "benommen"; g.t = 1.2; g.benommen = true; g.ketteCd = 3; popup(z, sp.x, sp.y - 46, "Losgerissen!", "#9ec4ff"); return; }
    var zug = KETTE_ZUG * dt; if (d > 50) bewegeSpieler(sp, ebene, (g.x - sp.x) / d * zug, (g.y - sp.y) / d * zug);
    if (d <= 52 || g.t <= 0) { g.zustand = "stampf"; g.t = STAMPF_ANK; g.ketteCd = 3.6; gefahr(z, { typ: "kreis", x: g.x, y: g.y, r: STAMPF_R, dauer: STAMPF_ANK, schaden: g.schaden + 1, herr: g }); }
  } else if (g.zustand === "stampf") { g.t -= dt; if (g.t <= 0) { g.zustand = "erholung"; g.t = 0.5; z.schuettelMs = Math.max(z.schuettelMs, 160); } }
  else if (g.zustand === "hieb" || g.zustand === "erholung") { g.t -= dt; if (g.t <= 0) g.zustand = "jagd"; }
  else if (g.zustand === "benommen") { g.t -= dt; if (g.t <= 0) { g.benommen = false; g.zustand = "jagd"; } }
}

var SCHRITT3 = { bock: schrittBock, pechbock: schrittPechbock, wicht: schrittWicht, buettel: schrittBuettel, spiegelbild: function () { schrittSpiegelbild.apply(null, arguments); } };
