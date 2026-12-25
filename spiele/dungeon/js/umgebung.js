// umgebung.js — was ringsum zu hoeren ist, ohne dass es Musik ist: das Feuer der naechsten Fackel, Wind oben und an der Treppe, die stehende
// Luft unten, und zwei Streicher, die zu zittern anfangen, wenn jemand in der Naehe ist, der einen noch nicht bemerkt hat. Dazu echte Kehlen
// fuer die Gegner und je Ebene andere Geraeusche von weit weg (FERN in stimmung.js waehlt sie aus).
// LAGE sagt der Musik, was gerade los ist; kampfPruefen entscheidet, wann die Kampfmusik kommt und geht (kampfmusik.js, audio.js).
// Kein Modul; globale Funktionen. Nutzt instrumente.js, klang.js (EFFEKTE, KL), wache.js (ahnungslos), grafik.js (fackelAn).

// ---- Konstanten zum Nachjustieren -------------------------------------
var FEUER_WEIT = 180, FEUER_LAUT = 0.85;       // px, bis dahin hoert man eine Fackel knistern
var WIND_DORF = 0.12, WIND_TREPPE = 0.2, WIND_TITEL = 0.2;
var GRUFT_LAUT = [0, 0.05, 0.06, 0.06, 0.09, 0.09];     // je Ebene, zuletzt die Kammer
var SPANNUNG_WEIT = 270;                       // px: ab hier wird es unruhig
var UNRUHE_LAUT = 0.22, UNRUHE_TON = [null, [52, 53], [53, 54], [74, 75], [59, 60]];      // zwei Toene nebeneinander, die sich reiben
var SPUK_PAUSE = [70, 170];                    // s: Manchmal zittern die Streicher, und es ist niemand da
var KAMPF_AB = 2, KAMPF_WARTE = 5, KAMPF_RUHE = 2.4, KAMPF_MIN = 4;      // so viele Verfolger (oder einer, der so viele s nicht aufgibt); s Ruhe bis zum Schluss; Mindestdauer
// -----------------------------------------------------------------------

var LAGE = { nr: 1, stand: 0, spannung: 0, jaeger: 0, jagdT: 0, ruheT: 9, bewegt: 0, leben: 1, spuk: 60, falsch: 0, orgel: 1 };
function lageMessen(z, dt) {
  var L = LAGE, sp = z.spieler, unten = z.phase === "dungeon" && !z.tot && !z.ziel, nah = 0, jagd = 0; L.nr = z.ebenenNr || 1; L.stand = Math.min(3, z.tiefste || 0); L.leben = sp.leben / sp.lebenMax;
  if (unten) z.gegner.forEach(function (g) {
    if (g.tot) return; var d = Math.hypot(g.x - sp.x, g.y - sp.y); if (d > 430) return;
    if (ahnungslos(g)) nah = Math.max(nah, 1 - d / SPANNUNG_WEIT); else if (g.art !== "unhold") jagd += g.elite || g.art === "brecher" || g.art === "buettel" ? 2 : g.art === "wicht" || g.art === "spinne" ? 0.7 : 1;
  });
  if (unten && (L.spuk -= dt) < 0) { L.spuk = SPUK_PAUSE[0] + Math.random() * (SPUK_PAUSE[1] - SPUK_PAUSE[0]); L.falsch = 8; } if (L.falsch > 0) { L.falsch -= dt; if (unten) nah = Math.max(nah, 0.6); }
  nah = nah > 0 ? Math.pow(nah, 0.7) : 0; L.spannung += (nah - L.spannung) * Math.min(1, dt / (nah > L.spannung ? 1.1 : 2.6)); L.bewegt += ((sp.geht ? 1 : 0) - L.bewegt) * Math.min(1, dt / (sp.geht ? 0.3 : 0.8));
  L.jaeger = jagd; L.jagdT = jagd > 0 ? L.jagdT + dt : 0; L.ruheT = jagd > 0 ? 0 : L.ruheT + dt;
}
function kampfPruefen(z) {
  var L = LAGE, K = AUDIO.kampf, geht = /^(ebene|gemach)/.test(KL.szene) && !!AUDIO.aktiv && AUDIO.aktiv.laeuft, stufe = L.jaeger >= 6 || (L.leben < 0.3 && L.jaeger >= 2) ? 3 : L.jaeger >= 3.5 ? 2 : 1;
  if (!geht) { if (K) kampfEnde(true); return; } if (!AUDIO.an) return;
  if (!K) { if (L.jaeger >= KAMPF_AB || L.jagdT > KAMPF_WARTE) kampfStart(L.nr, stufe); return; }
  if (L.ruheT > KAMPF_RUHE && AUDIO.g.ctx.currentTime - K.seit > KAMPF_MIN) kampfEnde(); else if (L.jaeger > 0) K.stufe = Math.max(stufe, L.leben < 0.3 ? 2 : 1);
}

// ---- Endlose Klaenge, die nur lauter und leiser werden ---------------------------------------------------------------------------
var UMG = { l: {}, t: 0, ort: null, feuer: [] };
function dauerlaut(schluessel, name, m, nass) {
  if (UMG.l[schluessel]) return UMG.l[schluessel]; var l = KLANG.puffer[name]; if (!l || !l.length) return null;
  var q = l[0], c = AUDIO.g.ctx, i; if (m) for (i = 1; i < l.length; i++) if (Math.abs(l[i].m - m) < Math.abs(q.m - m)) q = l[i];
  var s = c.createBufferSource(), f = tiefpass(c, 9000, 0.5), g = c.createGain(), n = c.createGain(), p = c.createStereoPanner ? c.createStereoPanner() : c.createGain();
  s.buffer = q.p; s.loop = true; s.loopStart = q.an + q.a; s.loopEnd = q.an + q.b; if (m) s.playbackRate.value = Math.pow(2, (m - q.m) / 12); g.gain.value = 0; n.gain.value = nass || 0.2;
  s.connect(f); f.connect(g); g.connect(p); p.connect(AUDIO.g.sfx); g.connect(n); n.connect(AUDIO.g.hall); s.start(c.currentTime, q.an + (m ? 0 : Math.random() * (q.b - q.a))); return UMG.l[schluessel] = { s: s, f: f, g: g, p: p, n: n };
}
function dauerlautStellen(d, v, pan, hell, zeit) { if (!d) return; var t = AUDIO.g.ctx.currentTime; d.v = v; d.g.gain.setTargetAtTime(v, t, zeit || 0.25); d.f.frequency.setTargetAtTime(hell || 9000, t, 0.2); if (d.p.pan) d.p.pan.setTargetAtTime(pan || 0, t, 0.18); }
function dauerlautWeg(schluessel) { var d = UMG.l[schluessel]; if (!d) return; delete UMG.l[schluessel]; var t = AUDIO.g.ctx.currentTime; d.g.gain.setTargetAtTime(0, t, 0.3); d.s.stop(t + 2); setTimeout(function () { d.p.disconnect(); d.n.disconnect(); }, 2500); }

// Die Orgel in der Sakristei: Gibt es dort einen, der spielt (orte.js), dann kommt sie von ihm: laut, wenn man bei ihm ist, dumpf durch die
// Tuer, und wenn er aufhoert, ist sie aus. LAGE.orgel: 0 es spielt keiner mehr, 1 irgendwo weit weg, 2 er ist nah.
function orgelAusgang(o) {
  if (!AUDIO.aktiv || o !== AUDIO.aktiv.bus) return o; if (UMG.orgel && UMG.orgel.bus === o) return UMG.orgel.o;
  var c = o.ctx, g = c.createGain(), n = c.createGain(), f = tiefpass(c, 2600, 0.5), p = c.createStereoPanner ? c.createStereoPanner() : c.createGain(); g.gain.value = n.gain.value = 0; g.connect(f); f.connect(p); p.connect(o.t); n.connect(o.n);
  UMG.orgel = { bus: o, g: g, f: f, p: p, n: n, o: { ctx: c, t: g, n: n, g: o.g } }; return UMG.orgel.o;
}
function orgelStellen(z) {
  var r = (z.ebene.raeume || []).filter(function (q) { return q.ort === "orgel"; })[0], sp = z.spieler, q = UMG.orgel, v = 0.65, hell = 2600, pan = 0; LAGE.orgel = 1;
  if (r) {
    var x = (r.cx + 0.5) * KACHEL, y = (r.y + 1.5) * KACHEL, dx = x - sp.x, dy = y - sp.y, d = Math.hypot(dx, dy), nah = Math.max(0, 1 - d / 620), lebt = z.gegner.some(function (g) { return !g.tot && g.heim === r && g.haltung === "sitzt"; });
    if (!lebt) LAGE.orgel = 0; else if (d < 520) LAGE.orgel = 2;
    v = lebt && !(r.orgT > 3.06) && z.gegner.some(function (g) { return !g.tot && g.heim === r && g.haltung === "sitzt" && g.zustand === "idle"; }) ? 0.45 + 1.2 * Math.pow(nah, 1.3) : 0; hell = sichtbar(z.ebene, sp.x, sp.y, x, y) ? 6000 : 700 + 1300 * nah;
    pan = Math.max(-0.7, Math.min(0.7, (DREI_D ? dx * -Math.sin(sp.blick) + dy * Math.cos(sp.blick) : dx) / 300)) * Math.min(1, nah * 3);
  }
  if (!q || q.bus !== AUDIO.aktiv.bus) return; var t = AUDIO.g.ctx.currentTime; [q.g, q.n].forEach(function (g) { g.gain.setTargetAtTime(v, t, v ? 0.4 : 0.03); }); q.f.frequency.setTargetAtTime(hell, t, 0.3); if (q.p.pan) q.p.pan.setTargetAtTime(pan, t, 0.3);
}

function feuerStellen(z) {                                 // Fackeln und Feuer in px
  var l = [], x, y, e = z.ebene, p = function (x, y, s) { l.push({ x: x * KACHEL, y: y * KACHEL, s: s }); };
  if (z.phase === "dorf") { p(11.45, 15.5, 1.1); p(21.65, 8.55, 0.9); p(28.35, 8.55, 0.9); p(61.9, 36.9, 1.2); }      // Esse, Feuerkoerbe am Abstieg, Afras Kessel
  else if (z.phase === "dungeon" && e.kammer) for (x = 0; x < 8; x++) p(25 + Math.cos((x + 0.5) * Math.PI / 4) * 9.6, 25 + Math.sin((x + 0.5) * Math.PI / 4) * 9.6, 1);
  else if (z.phase === "dungeon" && e.feld) for (y = 0; y < RASTER - 1; y++) for (x = 0; x < RASTER; x++) if (fackelAn(e, x, y)) p(x + 0.5, y + 1.2, 1);
  return l;
}
function umgebungSchritt(z, dt) {
  lageMessen(z, dt); kampfPruefen(z); UMG.t -= dt; if (UMG.t > 0) return; UMG.t = 0.1;
  var sp = z.spieler, unten = z.phase === "dungeon", dorf = z.phase === "dorf", nr = unten ? (z.ebene.kammer ? 5 : z.ebenenNr) : 0, ort = z.phase + nr; if (!unten && !dorf && z.phase !== "titel" && z.phase !== "held") ort = "text";
  if (ort !== UMG.ort || UMG.e !== z.ebene) { UMG.ort = ort; UMG.e = z.ebene; UMG.feuer = unten || dorf ? feuerStellen(z) : []; dauerlautWeg("zittern1"); dauerlautWeg("zittern2"); }
  var still = z.tot || z.imGemach, i, f, d, v, dx, dy, summe = 0, pan = 0, hell = 0;                                     // die Feuer in der Naehe
  for (i = 0; i < UMG.feuer.length; i++) {
    f = UMG.feuer[i]; dx = f.x - sp.x; dy = f.y - sp.y; if (Math.abs(dx) > FEUER_WEIT || Math.abs(dy) > FEUER_WEIT) continue; d = Math.hypot(dx, dy); if (d > FEUER_WEIT) continue;
    v = f.s * Math.pow(1 - d / FEUER_WEIT, 1.5); var frei = !unten || z.ebene.kammer || d < 30 || sichtbar(z.ebene, sp.x, sp.y, f.x, f.y); if (!frei) v *= 0.3;
    var s = (DREI_D ? dx * -Math.sin(sp.blick) + dy * Math.cos(sp.blick) : dx) / 130; summe += v * v; pan += v * Math.max(-0.8, Math.min(0.8, s)); hell = Math.max(hell, v * (frei ? 9000 : 900));
  }
  v = Math.min(1.1, Math.sqrt(summe)); if (summe > 0 || UMG.l.feuer) dauerlautStellen(dauerlaut("feuer", "feuer", 0, 0.12), v * FEUER_LAUT * (still ? 0.5 : 1), v ? Math.max(-0.8, Math.min(0.8, pan / v)) : 0, v ? Math.max(700, Math.min(9000, hell / v)) : 2000, 0.2);
  v = dorf ? WIND_DORF * (0.7 + 0.5 * Math.sin(AUDIO.g.ctx.currentTime * 0.11)) : ort === "titel0" || ort === "held0" ? WIND_TITEL : 0;                                                      // der Wind
  if (unten && z.ebene.start && nr < 5) { d = Math.hypot((z.ebene.start.x + 0.5) * KACHEL - sp.x, (z.ebene.start.y + 0.5) * KACHEL - sp.y); v = WIND_TREPPE * Math.max(0, 1 - d / 330); if (z.finsterT > 0) v = 0.5; }
  if (v > 0 || UMG.l.wind) dauerlautStellen(dauerlaut("wind", "wind", 0, 0.3), v, 0, unten ? 1500 : 5000, z.finsterT > 0 ? 0.3 : 1.2);
  if (KL.szene === "ebene3" && AUDIO.aktiv) orgelStellen(z);
  v = unten ? GRUFT_LAUT[nr] : 0; if (v > 0 || UMG.l.gruft) dauerlautStellen(dauerlaut("gruft", "gruft", 0, 0.1), v, 0, 5000, 1.5);
  if (unten && nr < 5) { v = still ? 0 : UNRUHE_LAUT * Math.max(0, LAGE.spannung - 0.22) / 0.78 * (AUDIO.kampf ? 0.35 : 1) * (/^ebene/.test(KL.szene) ? 1 : 0.4); hell = 900 + 3800 * LAGE.spannung; i = UNRUHE_TON[nr];      // die Streicher
    dauerlautStellen(dauerlaut("zittern1", "zit", i[0], 0.5), v, -0.35, hell, 0.5); dauerlautStellen(dauerlaut("zittern2", "zit", i[1], 0.5), v * Math.max(0, LAGE.spannung - 0.4) * 1.5, 0.35, hell, 0.8); }
}

// ---- Echte Kehlen, Orgel und Eisen zu den gerechneten Geraeuschen (klang.js) --------------------------------------------------------
function eine(l) { return l[Math.floor(Math.random() * l.length)]; }
function dazu(name, fn) { var alt = EFFEKTE[name]; EFFEKTE[name] = function (o, t) { alt(o, t); if (klangDa("stoehn1")) fn(o, t); }; }
var KEHLE = [1, 3, 5, 6, 7, 8, 9, 10], KEHLE_GROSS = [4, 11, 12, 13], KEHLE_KURZ = [2, 9, 12];
function stoehnen(o, t, l, v, w) { w = w || {}; schlag(o, "stoehn" + eine(l), t, v * (0.85 + Math.random() * 0.3), { tief: (w.tief || 0) + Math.random() * 3 - 1.5, nass: w.nass === undefined ? 0.45 : w.nass, trocken: w.trocken, hell: w.hell }); }
dazu("schlurfen", function (o, t) { if (Math.random() < 0.8) stoehnen(o, t + 0.35, KEHLE, 0.17); }); dazu("ruf_zombie", function (o, t) { stoehnen(o, t, KEHLE, 0.24); });
dazu("schnaufen", function (o, t) { stoehnen(o, t + 0.1, KEHLE_GROSS, 0.2, { tief: 2 }); }); dazu("ruf_brecher", function (o, t) { stoehnen(o, t, KEHLE_GROSS, 0.3, { tief: 1 }); });
dazu("ruf_schildtraeger", function (o, t) { stoehnen(o, t + 0.08, KEHLE_KURZ, 0.22); }); dazu("ruf_buettel", function (o, t) { stoehnen(o, t, KEHLE_GROSS, 0.3, { tief: 4 }); });
dazu("knochen", function (o, t) { for (var k = 0; k < 6; k++) schlag(o, k % 2 ? "knochen1" : "klotz2", t + k * 0.12 + Math.random() * 0.08, 0.07 + Math.random() * 0.07, { tief: Math.random() * 7 - 1 }); });
dazu("beten", function (o, t) { if (klangDa("sum")) { klingen(o, "sum", t, 38, 1.7, 0.18, { an: 0.4, aus: 0.7 }); klingen(o, "sum", t + 0.1, 45, 1.6, 0.15, { an: 0.4, aus: 0.7 }); } });
dazu("glockeTief", function (o, t) { if (klangDa("glo")) klingen(o, "glo", t, 47, 8, 0.6); }); dazu("glocke", function (o, t) { if (klangDa("glo")) { klingen(o, "glo", t, 64, 5, 0.25); klingen(o, "glo", t + 1.5, 64, 5, 0.22); } });
dazu("schmiede", function (o, t) { [0, 0.5, 1].forEach(function (d) { schlag(o, "amboss", t + d, 0.2, { tief: 2 }); }); }); dazu("tuereisen", function (o, t) { schlag(o, "eisen2", t, 0.25, { tief: 9, nass: 0.8 }); });
dazu("tod", function (o, t) { schlag(o, "gong1", t, 0.25, { tief: 5, nass: 0.8 }); }); dazu("wandlung", function (o, t) { schlag(o, "gong1", t, 0.36, { tief: 7, nass: 0.6 }); if (klangDa("orl")) [38, 50, 53, 56, 59, 62].forEach(function (m) { klingen(o, "orl", t + 0.05, m, 1.9, 0.2, { an: 0.03, aus: 0.7 }); }); });
(function () {                                             // die Orgel in der Sakristei: spielt als Musik (orgelStellen); hier nur, wenn die gerade eine andere ist
  var alt = EFFEKTE.orgel; EFFEKTE.orgel = function (o, t) { if (KL.szene === "ebene3" && UMG.orgel && klangDa("org")) return; if (!klangDa("org")) { alt(o, t); return; } [[45, 57, 60, 64], [44, 56, 59, 65]].forEach(function (a, i) { a.forEach(function (m) { klingen(o, "org", t + i * 1.5, m, 1.42, 0.26, { an: 0.05, aus: 0.3 }); }); }); };
})();
(function () {                                             // die Glocke zum Namen der Ebene: im Ton der Ebene, je tiefer desto tiefer
  var alt = EFFEKTE.banner; EFFEKTE.banner = function (o, t) { if (!klangDa("glo")) { alt(o, t); return; } var g = EBENEN_TON[KL.ort || 0]; klingen(o, "glo", t, g + (g > 40 ? 12 : 24), 6, 0.42, { nass: 0.8 }); };
})();
(function () {                                             // der Kellermeister summt beim Zaehlen; es ist das Lied, das oben im Dorf gespielt wird
  var alt = EFFEKTE.summen, n = 0; EFFEKTE.summen = function (o, t) { if (!klangDa("mann")) { alt(o, t); return; } [[7, 3, 2, 0], [3, 5, 3, 0], [-1, 2, 7, 10], [8, 7, 3, 5], [3, 0, -1, -1]][n++ % 5].forEach(function (h, k) { klingen(o, "mann", t + k * 0.62, 45 + h, 0.5, 0.42, { an: 0.09, aus: 0.22, gleit: k ? -0.6 : 0, nass: 0.5 }); }); };
})();
// Von weit weg, je Ebene etwas anderes (stimmung.js FERN)
EFFEKTE.fern_stoehnen = function (o, t) { if (!klangDa("stoehn1")) return EFFEKTE.schlurfen(o, t); stoehnen(o, t, KEHLE.concat(KEHLE_GROSS), 0.36, { tief: 1.5, nass: 1.4, trocken: 0.5 }); if (Math.random() < 0.4) stoehnen(o, t + 1.8 + Math.random(), KEHLE, 0.24, { tief: 2, nass: 1.6, trocken: 0.3 }); };
EFFEKTE.fern_tier = function (o, t) { if (!klangDa("fell1")) return EFFEKTE.schnaufen(o, t); schlag(o, eine(["fell1", "fell2", "fell3"]), t, 0.28, { tief: -2 - Math.random() * 6, nass: 1.4, trocken: 0.5 }); };
EFFEKTE.fern_saite = function (o, t) { [57, 56].forEach(function (m, k) { klingen(o, "git", t + k * 1.3, m, 1.6, 0.7, { nass: 1.6, trocken: 0.3, aus: 1.2 }); }); };
EFFEKTE.fern_haende = function (o, t) { [0, 0.32, 0.5, 1, 1.32, 1.5, 1.68].forEach(function (d, k) { schlag(o, k % 3 ? "hand3" : "hand1", t + d, 0.48 - k * 0.03, { tief: 6, nass: 1.4, trocken: 0.4 }); }); };
EFFEKTE.fern_chor = function (o, t) { [[38, 45], [39, 46], [38, 45]].forEach(function (a, i) { a.forEach(function (m) { klingen(o, "cho", t + i * 1.7, m, 1.6, 0.46, { an: 0.5, aus: 0.9, nass: 1.5, trocken: 0.3 }); }); }); };
EFFEKTE.fern_glocke = function (o, t) { klingen(o, "glo", t, 54, 7, 1.2, { nass: 1.5, trocken: 0.4 }); };
EFFEKTE.fern_eisen = function (o, t) { for (var k = 0, u = t, n = 3 + Math.floor(Math.random() * 4); k < n; k++) { schlag(o, k % 3 === 2 ? "amboss" : "eisen1", u, 0.5, { tief: 7 + (k % 2), nass: 1.5, trocken: 0.3 }); u += 0.42 + Math.random() * 0.12; } };
EFFEKTE.fern_gong = function (o, t) { schlag(o, eine(["gongkratz", "gong2"]), t, 0.24, { tief: 5, nass: 1.2, trocken: 0.5 }); };
EFFEKTE.fern_zug = function (o, t) { [0, 1.6, 3.2, 4.8].forEach(function (d, k) { schlag(o, "gross1", t + d, 1.1 - k * 0.17, { tief: 4, nass: 1.3, trocken: 0.5 }); schlag(o, "gross3", t + d + 0.4, 0.5 - k * 0.09, { tief: 6, nass: 1.3, trocken: 0.4 }); }); };
