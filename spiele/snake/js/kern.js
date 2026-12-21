// kern.js — Regeln von Snake, ohne Bild und Ton. Läuft im Browser und (für die Prüfung) in Node.
// Eine Welt (KERN.neu) enthält Feld, Schlangen, Dinge (Obst, Extras, Eier), Huhn und Feuerbälle. KERN.tick(w, ms) rechnet weiter und
// legt in w.ev ab, was passiert ist; Bild und Ton lesen das und leeren die Liste.
// Richtungen: 0 rechts, 1 unten, 2 links, 3 oben. Das Feld steht immer hochkant (W <= H); quer gehalten dreht nur die Anzeige.
// Jede Schlange zieht in ihrem eigenen Takt (s.takt in ms). k[0] ist das Kopffeld, in das der Kopf gerade gleitet (s.akk / s.takt).
// Kein Modul; globales Objekt KERN. Die Level stehen in level.js.

var KERN = (function () {
  "use strict";
  var DX = [1, 0, -1, 0], DY = [0, 1, 0, -1];
  var LEER = 0, STEIN = 1, EIS = 2, SCHLOT = 3, PORTAL = 4;

  // ---------- Spielwerte ----------
  var GNADE = 130;                          // ms, die der Kopf vor einem Hindernis wartet: So lange zählt eine späte Lenkung noch
  var OBST = ["apfel", "kirsche", "erdbeere", "orange", "traube", "birne"];
  var ART = {                               // p Punkte, w Wachstum, ttl ms bis zum Verschwinden (0 = bleibt)
    apfel: { p: 10, w: 1, obst: 1 }, kirsche: { p: 10, w: 1, obst: 1 }, erdbeere: { p: 10, w: 1, obst: 1 },
    orange: { p: 10, w: 1, obst: 1 }, traube: { p: 10, w: 1, obst: 1 }, birne: { p: 10, w: 1, obst: 1 },
    gold: { p: 50, w: 1, ttl: 7000 }, ei: { p: 15, w: 0, ttl: 16000 }, braten: { p: 120, w: 2, ttl: 12000 }, krume: { p: 5, w: 1, ttl: 20000 },
    geist: { extra: 1, dauer: 6000 }, magnet: { extra: 1, dauer: 9000 }, zeit: { extra: 1, dauer: 7000 }, drache: { extra: 1, dauer: 6000 },
    schere: { extra: 1 }, herz: { extra: 1 }, frost: { extra: 1, dauer: 4500 }, schwindel: { extra: 1, dauer: 5000 }
  };
  var ARTEN = Object.keys(ART);
  var EFF = ["geist", "magnet", "zeit", "drache", "frost", "schwindel"];
  var EXTRA_TTL = 10000, WELT_OBST = 12;    // Endlos: nach so viel Obst wechselt die Welt
  var SCHLOT_TAKT = 4600, SCHLOT_WARN = 2300, SCHLOT_HEISS = 3200;     // Vulkan: ruhig, dann Warnung, dann Feuer
  var KOMBO_MAX = 5;
  var TROEDEL = { abenteuer: { leicht: 1.5, mittel: 1.28, schwer: 1.1 }, duell: { leicht: 1.2, mittel: 1.07, schwer: 1 } };   // Computer-Schlangen sind etwas langsamer als Menschen
  var TEMPO = { ruhig: 1.28, normal: 1, flott: 0.82 };

  function zufall(w) { w.saat = (w.saat + 0x6D2B79F5) | 0; var t = Math.imul(w.saat ^ (w.saat >>> 15), 1 | w.saat); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
  function wuerfel(w, n) { return Math.floor(zufall(w) * n); }
  function melde(w, e) { w.ev.push(e); }

  // Feldgröße zur Bildschirmfläche: rund `flaeche` Felder, Seitenverhältnis wie der Platz, damit die Felder ihn ausfüllen
  function groesse(kurz, lang, flaeche) {
    var v = Math.max(1, Math.min(2.15, lang / kurz)), W = Math.max(12, Math.min(22, Math.round(Math.sqrt((flaeche || 400) / v))));
    return { W: W, H: Math.max(W, Math.min(40, Math.floor(W * v + 0.02))) };
  }

  // ---------- Geometrie ----------
  // Feld neben i in Richtung r: -1 bei Mauer oder Stein. Löcher (Portale) führen auf das Feld hinter ihrem Gegenstück.
  function weiter(w, i, r, durch) {
    var x = i % w.W + DX[r], y = Math.floor(i / w.W) + DY[r], j;
    if (x < 0 || y < 0 || x >= w.W || y >= w.H) { if (!w.offen && !durch) return -1; x = (x + w.W) % w.W; y = (y + w.H) % w.H; }
    j = y * w.W + x;
    if (w.feld[j] === PORTAL) {
      var p = w.portalZu[j]; x = p % w.W + DX[r]; y = Math.floor(p / w.W) + DY[r];
      if (x < 0 || y < 0 || x >= w.W || y >= w.H) return -1;
      j = y * w.W + x; if (w.feld[j] === PORTAL) return -1;
    }
    if (w.feld[j] === STEIN && !durch) return -1;
    return j;
  }
  function schlotStand(w, i) {                 // 0 ruhig, 1 Warnung, 2 Feuer
    var t = (w.zeit + (i * 977) % SCHLOT_TAKT) % SCHLOT_TAKT;
    return t < SCHLOT_WARN ? 0 : t < SCHLOT_HEISS ? 1 : 2;
  }
  function idx(w, p) { return p.y * w.W + p.x; }
  function belegung(w) {                       // Uint8Array: Körper aller Schlangen
    var b = new Uint8Array(w.W * w.H);
    w.schlangen.forEach(function (s) { if (s.lebt) s.k.forEach(function (c) { b[c.y * w.W + c.x] = 1; }); });
    return b;
  }
  // Was vom Start aus erreichbar ist und keine Sackgasse (nur dort liegen Obst und Extras)
  function erreichbar(w) {
    var n = w.W * w.H, e = new Uint8Array(n), von = w.start, st, i, r, j;
    if (w.feld[von] === STEIN) { von = Math.floor(w.H / 2) * w.W + Math.floor(w.W / 2); for (i = 0; w.feld[von] === STEIN && i < n; i++) von = (von + 1) % n; }
    st = [von]; e[von] = 1;
    while (st.length) { i = st.pop(); for (r = 0; r < 4; r++) { j = weiter(w, i, r); if (j >= 0 && !e[j]) { e[j] = 1; st.push(j); } } }
    w.gut = new Uint8Array(n);
    for (i = 0; i < n; i++) {
      if (!e[i] || w.feld[i] !== LEER) continue;
      var aus = 0; for (r = 0; r < 4; r++) if (weiter(w, i, r) >= 0) aus++;
      if (aus >= 2) w.gut[i] = 1;
    }
    return e;
  }
  function kopfAbstand(w, i) {
    var x = i % w.W, y = Math.floor(i / w.W), d = 99;
    w.schlangen.forEach(function (s) { if (s.lebt) d = Math.min(d, Math.abs(s.k[0].x - x) + Math.abs(s.k[0].y - y)); });
    return d;
  }
  function freiesFeld(w, abstand) {            // zufälliges freies Feld; Abstand zu Köpfen, wenn möglich; -1 wenn alles voll ist
    var b = belegung(w), frei = [], fern = [], i;
    w.dinge.forEach(function (d) { b[idx(w, d)] = 1; }); w.warn.forEach(function (q) { b[q.i] = 1; });
    if (w.huhn) b[idx(w, w.huhn)] = 1; if (w.tor >= 0) b[w.tor] = 1;
    for (i = 0; i < b.length; i++) if (!b[i] && w.gut[i]) { frei.push(i); if (kopfAbstand(w, i) >= abstand) fern.push(i); }
    var l = fern.length ? fern : frei;
    return l.length ? l[wuerfel(w, l.length)] : -1;
  }

  // ---------- Welt anlegen ----------
  // o: art "endlos" | "abenteuer" | "klassisch" | "duell" | "demo", W, H, saat, offen, tempo, level, regel "jagd" | "letzte", dauer (ms), arena,
  //    spieler [{ name, typ "mensch" | "ki" | "fern", stufe, haut }]
  function neu(o) {
    var w = { art: o.art, W: o.W, H: o.H, saat: (o.saat === undefined ? Math.random() * 4294967296 : o.saat) | 0, offen: !!o.offen, tempo: TEMPO[o.tempo] || 1,
      zeit: 0, feld: new Uint8Array(o.W * o.H), feldNr: 1, portalZu: {}, portale: [], warn: [], start: 0, gut: null, tor: -1, thema: o.thema || 0, stufe: 0, dunkel: false,
      schlangen: [], dinge: [], dingNr: 1, huhn: null, huhnT: 0, geschosse: [], ev: [], ende: null, herzen: 3, regel: o.regel || "jagd", dauer: o.dauer || 120000, ring: 0,
      level: null, bisExtra: 5, bisHuhn: 8, extraT: 5000, obstSoll: o.art === "klassisch" ? 1 : o.art === "duell" ? 3 : 2 };
    w.start = (o.H - 5) * o.W + Math.floor(o.W / 2);
    if (o.art === "abenteuer") {
      w.level = LEVEL.liste[o.level]; w.thema = w.level.welt; w.dunkel = !!w.level.dunkel;
      LEVEL.bauen(w, o.level);
      if (w.level.ziel === "huhn") { w.obstSoll = 1; w.huhnT = 1200; }
    } else if (o.arena) LEVEL.arena(w, o.arena);
    erreichbar(w);
    (o.spieler || [{ name: "Du", typ: "mensch", haut: 0 }]).forEach(function (p, i) {
      w.schlangen.push({ id: i, name: p.name, typ: p.typ, stufe: p.stufe || "mittel", haut: p.haut || 0, k: [], r: 0, q: [], lebt: false, wachsen: 0, gewachsen: true, akk: 0, takt: 150, gnade: 0,
        punkte: 0, gefressen: 0, huehner: 0, eff: { geist: 0, magnet: 0, zeit: 0, drache: 0, frost: 0, schwindel: 0 }, schutz: 0, herz: 0, siege: p.siege || 0, wieder: 0, feuerT: 0,
        kombo: 0, komboT: 0, komboVoll: 1, komboBest: 0, laengste: 4, bissT: 0 });
      ankommen(w, w.schlangen[i], true);
    });
    nachlegen(w);
    w.ev.length = 0;
    return w;
  }
  function ankommen(w, s, anfang) {            // Schlange kommt aus einem Loch: ein Feld, der Rest wächst nach
    var plaetze = [[w.start, 3], [4 * w.W + Math.floor((w.W - 1) / 2), 1], [Math.floor(w.H / 2) * w.W + 2, 0], [Math.floor(w.H / 2) * w.W + w.W - 3, 2]], p = plaetze[s.id % 4], i = p[0], r = p[1], n;
    var b = belegung(w), ok = function (i, r) { for (n = 0; n < 5; n++) { if (i < 0 || b[i] || w.feld[i] === SCHLOT) return false; i = weiter(w, i, r); } return true; };
    if (w.level && s.id === 1) { i = w.rivaleStart === undefined ? i : w.rivaleStart; }
    if (!ok(i, r) || (!anfang && w.art === "duell")) {
      var best = -1;
      for (n = 0; n < 60; n++) {               // freie Bahn suchen, möglichst weit weg von den anderen
        var j = wuerfel(w, w.W * w.H), rr = wuerfel(w, 4), n2 = n;
        if (w.gut[j] && ok(j, rr)) { var d = Math.min(14, kopfAbstand(w, j)); if (d > best) { best = d; i = j; r = rr; } }
        n = n2;
      }
    }
    s.k = [{ x: i % w.W, y: Math.floor(i / w.W), r: r }]; s.r = r; s.q = []; s.lebt = true; s.wachsen = 3; s.gewachsen = true; s.akk = 0; s.gnade = 0; s.kombo = 0; s.komboT = 0; s.wieder = 0;
    EFF.forEach(function (e) { s.eff[e] = 0; }); s.schutz = anfang ? 0 : 2200;
    s.takt = taktVon(w, s);
    melde(w, { art: "da", id: s.id, x: s.k[0].x, y: s.k[0].y });
  }
  function laenge(s) { return s.lebt ? s.k.length + s.wachsen : 0; }
  function klassischStufe(s) { return 1 + Math.floor(s.punkte / 60); }
  function taktVon(w, s) {
    var t;
    if (w.art === "klassisch") return Math.max(65, 150 - (klassischStufe(s) - 1) * 9);
    if (w.art === "endlos") t = 86 + 74 * Math.exp(-s.gefressen / 42);
    else if (w.art === "abenteuer") t = w.level.takt - Math.min(18, s.gefressen * 1.5);
    else if (w.regel === "letzte") t = Math.max(92, 146 - w.zeit / 1000 * 0.7);
    else t = 138;
    t *= w.tempo;
    if (s.typ === "ki" && TROEDEL[w.art]) t *= TROEDEL[w.art][s.stufe] || 1;
    if (s.eff.zeit > 0) t *= 1.5; if (s.eff.frost > 0) t *= 1.75;
    return t;
  }

  // ---------- Dinge ----------
  function legen(w, i, art, ttl) {
    var d = { id: w.dingNr++, x: i % w.W, y: Math.floor(i / w.W), art: art, ttl: ttl !== undefined ? ttl : ART[art].extra ? EXTRA_TTL : (ART[art].ttl || 0), voll: 0 };
    d.voll = d.ttl; w.dinge.push(d); return d;
  }
  function nachlegen(w) {
    if (w.tor >= 0 || w.schluss) return;
    var n = 0, i; w.dinge.forEach(function (d) { if (ART[d.art].obst) n++; });
    while (n < w.obstSoll) {
      i = freiesFeld(w, 4);
      if (i < 0) { if (!n && w.schlangen.length === 1 && !w.dinge.length) w.ende = { art: "voll" }; return; }
      legen(w, i, OBST[wuerfel(w, OBST.length)]); n++;
    }
  }
  function extraWahl(w, s) {
    var l;
    if (w.art === "duell" || w.art === "demo") l = ["geist", "magnet", "drache", "drache", "frost", "schwindel"];
    else {
      l = ["geist", "magnet", "magnet", "zeit", "drache"];
      if (laenge(s) > 11) l.push("schere", "schere");
      if (w.art === "abenteuer" ? w.herzen < 3 : !s.herz) l.push("herz");
    }
    return l[wuerfel(w, l.length)];
  }
  function extraLegen(w, s) { var i = freiesFeld(w, 5); if (i >= 0) { legen(w, i, extraWahl(w, s)); melde(w, { art: "extraDa" }); } }
  function punkte(w, s, p, kombo) {
    if (kombo && (w.art === "endlos" || w.art === "abenteuer")) {
      s.kombo = s.komboT > 0 ? Math.min(KOMBO_MAX, s.kombo + 1) : 1; s.komboBest = Math.max(s.komboBest, s.kombo);
      var h = s.k[0], nah = 99; w.dinge.forEach(function (d) { if (!ART[d.art].extra) nah = Math.min(nah, Math.abs(d.x - h.x) + Math.abs(d.y - h.y)); });
      s.komboVoll = s.komboT = 1100 + Math.max(7, nah === 99 ? 12 : nah) * s.takt * 1.35;
      p *= s.kombo;
    }
    s.punkte += p; return p;
  }
  function fressen(w, s, d) {
    var a = ART[d.art], p = 0;
    w.dinge.splice(w.dinge.indexOf(d), 1);
    if (a.extra) {
      if (d.art === "herz") { if (w.art === "abenteuer") w.herzen = Math.min(3, w.herzen + 1); else s.herz = 1; }
      else if (d.art === "schere") { var weg = Math.floor(s.k.length / 3), ab = s.k.splice(s.k.length - weg, weg); melde(w, { art: "schnitt", id: s.id, k: ab.map(function (c) { return [c.x, c.y]; }) }); }
      else if (d.art === "frost" || d.art === "schwindel") w.schlangen.forEach(function (t) { if (t !== s && t.lebt && t.schutz <= 0) { t.eff[d.art] = a.dauer; if (d.art === "schwindel") t.q = []; } });
      else s.eff[d.art] = a.dauer;
      if (d.art === "drache") s.feuerT = 250;
      melde(w, { art: "extra", id: s.id, ding: d.art, x: d.x, y: d.y });
      return;
    }
    s.wachsen += a.w;
    if (a.obst) s.gefressen++;
    if (w.art === "klassisch") { p = 10 + klassischStufe(s) * 2; s.punkte += p; }
    else p = punkte(w, s, a.p, true);
    s.laengste = Math.max(s.laengste, laenge(s)); s.bissT = 220;
    melde(w, { art: "fress", id: s.id, ding: d.art, x: d.x, y: d.y, p: p, kombo: s.kombo });
    if (a.obst && s.id === 0 && (w.art === "endlos" || w.art === "abenteuer")) {
      if (--w.bisExtra <= 0) { w.bisExtra = 6 + wuerfel(w, 4); extraLegen(w, s); }
      else if (zufall(w) < 0.09) { var i = freiesFeld(w, 6); if (i >= 0) legen(w, i, "gold"); }
      if (w.art === "endlos") {
        if (--w.bisHuhn <= 0 && !w.huhn) { w.bisHuhn = 10 + wuerfel(w, 4); huhnKommt(w); }
        if (s.gefressen % WELT_OBST === 0) neueWelt(w, s);
      }
    }
    nachlegen(w);
  }

  // Endlos: Die Welt wechselt, die Steine auch. Neue Steine kündigen sich an (w.warn), bevor sie hart werden.
  function neueWelt(w, s) {
    w.stufe++; w.thema = w.stufe % 5;
    for (var i = 0; i < w.feld.length; i++) if (w.feld[i] === STEIN) w.feld[i] = LEER;
    w.warn = [];
    var soll = Math.min(16, 2 + 2 * w.stufe), v, h = s.k[0], b = belegung(w);
    for (v = 0; v < 400 && soll > 0; v++) {
      var x = 2 + wuerfel(w, w.W - 4), y = 2 + wuerfel(w, w.H - 4), quer = zufall(w) < 0.5, z = [[x, y]];
      if (soll > 1 && zufall(w) < 0.6) z.push(quer ? [x + 1, y] : [x, y + 1]);
      var gut = z.every(function (c) {         // Abstand 2 zu Rand, Steinen und Kopf: So entstehen keine Sackgassen
        if (c[0] > w.W - 3 || c[1] > w.H - 3 || b[c[1] * w.W + c[0]] || Math.abs(c[0] - h.x) + Math.abs(c[1] - h.y) < 6) return false;
        return !w.warn.some(function (q) { return Math.abs(q.i % w.W - c[0]) < 3 && Math.abs(Math.floor(q.i / w.W) - c[1]) < 3; }) && !w.dinge.some(function (d) { return d.x === c[0] && d.y === c[1]; });
      });
      if (gut) { z.forEach(function (c) { w.warn.push({ i: c[1] * w.W + c[0], t: 2600 }); }); soll -= z.length; }
    }
    w.feldNr++; erreichbar(w);
    melde(w, { art: "welt", thema: w.thema });
  }
  function warnTick(w, dt) {
    if (!w.warn.length) return;
    var b = null, fertig = false;
    w.warn = w.warn.filter(function (q) {
      q.t -= dt; if (q.t > 0) return true;
      b = b || belegung(w);
      if (b[q.i]) { q.t = 250; return true; }                          // Schlange liegt darauf: warten, bis das Feld frei ist
      w.dinge = w.dinge.filter(function (d) { return idx(w, d) !== q.i; });
      if (w.huhn && idx(w, w.huhn) === q.i) w.huhn = null;
      w.feld[q.i] = STEIN; fertig = true; melde(w, { art: "steinDa", x: q.i % w.W, y: Math.floor(q.i / w.W) });
      return false;
    });
    if (fertig) { w.feldNr++; erreichbar(w); nachlegen(w); }
  }

  // ---------- Huhn: läuft weg und legt Eier ----------
  function huhnKommt(w) {
    var i = freiesFeld(w, 8); if (i < 0) return;
    w.huhn = { x: i % w.W, y: Math.floor(i / w.W), ax: i % w.W, ay: Math.floor(i / w.W), r: wuerfel(w, 4), akk: 0, takt: 300, eiT: 2200, rest: w.level && w.level.ziel === "huhn" ? 1e9 : 16000, panik: false };
    melde(w, { art: "huhnDa", x: w.huhn.x, y: w.huhn.y });
  }
  function huhnTick(w, dt) {
    var h = w.huhn;
    if (!h) { if (w.huhnT > 0 && (w.huhnT -= dt) <= 0) huhnKommt(w); return; }
    h.rest -= dt; h.eiT -= dt; h.akk += dt;
    if (h.rest <= 0) { melde(w, { art: "huhnWeg", x: h.x, y: h.y }); w.huhn = null; return; }
    if (h.akk < h.takt) return;
    h.akk -= h.takt;
    var i = idx(w, h), b = belegung(w), nah = null, nd = 99, moeglich = [], r;
    w.dinge.forEach(function (d) { b[idx(w, d)] = 1; });
    w.schlangen.forEach(function (s) { if (!s.lebt) return; var d = Math.abs(s.k[0].x - h.x) + Math.abs(s.k[0].y - h.y); if (d < nd) { nd = d; nah = s.k[0]; } });
    h.panik = nd <= 5; h.takt = h.panik ? 235 : 330;
    for (r = 0; r < 4; r++) {
      var j = weiter(w, i, r); if (j < 0 || b[j] || w.feld[j] === SCHLOT || j === w.tor) continue;
      var x = j % w.W, y = Math.floor(j / w.W), wert = zufall(w) * (h.panik ? 1.6 : 3) + (r === h.r ? 1.2 : 0) - (r === (h.r + 2) % 4 ? 0.8 : 0);
      if (h.panik) wert += Math.abs(nah.x - x) + Math.abs(nah.y - y);
      moeglich.push([wert, j, r]);
    }
    h.ax = h.x; h.ay = h.y;
    if (!moeglich.length) return;
    moeglich.sort(function (a, c) { return c[0] - a[0]; });
    if (h.eiT <= 0 && w.gut[i] && w.dinge.filter(function (d) { return d.art === "ei"; }).length < 4) { h.eiT = 2400 + wuerfel(w, 1400); legen(w, i, "ei"); melde(w, { art: "ei", x: h.x, y: h.y }); }
    h.x = moeglich[0][1] % w.W; h.y = Math.floor(moeglich[0][1] / w.W); h.r = moeglich[0][2];
  }
  function huhnGefangen(w, s) {
    var h = w.huhn, p; w.huhn = null; s.huehner++; s.wachsen += 2;
    p = punkte(w, s, 100, true); s.bissT = 260;
    melde(w, { art: "huhn", id: s.id, x: h.x, y: h.y, p: p });
    if (w.level && w.level.ziel === "huhn" && s.huehner < w.level.n) w.huhnT = 1300;
  }

  // ---------- Feuerbälle ----------
  function feuerTick(w, dt) {
    w.schlangen.forEach(function (s) {
      if (!s.lebt || s.eff.drache <= 0) return;
      s.feuerT -= dt; if (s.feuerT > 0) return; s.feuerT = 420;
      w.geschosse.push({ x: s.k[0].x, y: s.k[0].y, r: s.r, von: s.id, akk: 0, weit: 13 }); melde(w, { art: "feuer", id: s.id });
    });
    w.geschosse = w.geschosse.filter(function (g) {
      g.akk += dt;
      while (g.akk >= 55) {
        g.akk -= 55;
        if (--g.weit < 0) return false;
        var i = weiter(w, idx(w, g), g.r, true); if (i < 0) return false;
        var x = i % w.W, y = Math.floor(i / w.W);
        if (!w.offen && Math.abs(x - g.x) + Math.abs(y - g.y) > 1 && w.feld[(g.y + DY[g.r]) * w.W + g.x + DX[g.r]] !== PORTAL) { melde(w, { art: "puff", x: g.x, y: g.y }); return false; }   // Mauer am Rand
        g.x = x; g.y = y;
        if (w.feld[i] === STEIN) { w.feld[i] = LEER; w.feldNr++; erreichbar(w); melde(w, { art: "stein", x: x, y: y }); var sch = w.schlangen[g.von]; if (sch) sch.punkte += 5; return false; }
        if (w.huhn && w.huhn.x === x && w.huhn.y === y) {
          w.huhn = null; legen(w, i, "braten"); melde(w, { art: "braten", x: x, y: y });
          var sv = w.schlangen[g.von]; if (w.level && w.level.ziel === "huhn") { sv.huehner++; if (sv.huehner < w.level.n) w.huhnT = 1300; }
          return false;
        }
        for (var n = 0; n < w.schlangen.length; n++) {                  // Körper eines anderen getroffen: ab hier ist der Schwanz ab
          var t = w.schlangen[n]; if (!t.lebt || t.id === g.von || t.schutz > 0 || t.eff.geist > 0) continue;
          for (var c = 0; c < t.k.length; c++) if (t.k[c].x === x && t.k[c].y === y) {
            var ab = t.k.splice(Math.max(3, c)); t.wachsen = Math.min(t.wachsen, 2);
            zuKrumen(w, ab, 2); melde(w, { art: "schnitt", id: t.id, k: ab.map(function (q) { return [q.x, q.y]; }), feuer: 1 });
            return false;
          }
        }
      }
      return true;
    });
  }
  function zuKrumen(w, k, jedes) {
    k.forEach(function (c, i) { var j = idx(w, c); if (i % jedes === 0 && w.feld[j] === LEER && w.gut[j] && !w.dinge.some(function (d) { return d.x === c.x && d.y === c.y; })) legen(w, j, "krume"); });
  }

  // ---------- Schlangen ----------
  function lenken(w, id, r) {                  // r = gewünschte Richtung im Feld; bis zu drei Kurven werden vorgemerkt
    var s = w.schlangen[id]; if (!s || !s.lebt || w.ende || w.schluss) return false;
    if (s.eff.schwindel > 0) r = (r + 2) % 4;                          // schwindlig: alles verkehrt herum
    if (s.gnade > 0) s.q = [];                                         // Kopf wartet vor einem Hindernis: Jetzt gilt nur noch die neueste Lenkung
    var letzt = s.q.length ? s.q[s.q.length - 1] : s.r;
    if (r === letzt || (r === (letzt + 2) % 4 && s.k.length > 1) || s.q.length >= 3) return false;
    s.q.push(r); return true;
  }
  function abbiegen(w, id, seite) {            // seite -1 links, +1 rechts herum (Daumen-Steuerung)
    var s = w.schlangen[id]; if (!s) return false;
    var letzt = s.q.length ? s.q[s.q.length - 1] : s.r, r = (letzt + (seite > 0 ? 1 : 3)) % 4;
    return lenken(w, id, r);
  }
  // Nächster Zug: Feld, Richtung und ob er tödlich ist
  function zug(w, s) {
    var h = s.k[0], i = idx(w, h), aufEis = w.feld[i] === EIS, r = s.q.length && !aufEis ? s.q[0] : s.r, geist = s.eff.geist > 0 || s.schutz > 0;
    var j = weiter(w, i, r, geist), a = { r: r, ausQ: s.q.length > 0 && !aufEis, i: j, tot: null, gegen: -1 };
    if (j < 0) { a.tot = "rand"; return a; }
    if (geist) return a;
    if (w.feld[j] === SCHLOT && schlotStand(w, j) === 2) { a.tot = "feuer"; return a; }
    var x = j % w.W, y = Math.floor(j / w.W);
    for (var n = 0; n < w.schlangen.length; n++) {
      var t = w.schlangen[n]; if (!t.lebt || (t !== s && (t.schutz > 0 || t.eff.geist > 0))) continue;
      var bis = t === s && !s.wachsen ? t.k.length - 1 : t.k.length;    // das eigene Schwanzende zieht im selben Zug weg
      for (var c = 0; c < bis; c++) if (t.k[c].x === x && t.k[c].y === y) { a.tot = t === s ? "selbst" : "gegner"; a.gegen = t.id; a.kopf = c === 0 && t !== s; return a; }
    }
    return a;
  }
  function sterben(w, s, grund) {
    var k = s.k; s.lebt = false; s.k = []; s.q = [];
    melde(w, { art: "tot", id: s.id, grund: grund, k: k.map(function (c) { return [c.x, c.y]; }), haut: s.haut });
    if (w.art === "endlos" || w.art === "klassisch") { w.ende = { art: "tot", grund: grund }; return; }
    if (w.art === "abenteuer" && s.id === 0) { w.herzen--; if (w.herzen <= 0) w.ende = { art: "verloren", grund: grund }; else s.wieder = 1100; return; }
    if (w.art === "duell" && w.regel === "letzte") return;
    zuKrumen(w, k, 2); s.wieder = 1600;
  }
  function schritt(w, s) {
    if (s.typ === "ki") { var kr = kiZug(w, s); s.q = kr === s.r ? [] : [kr]; }
    var a = zug(w, s);
    if (a.tot) {
      if (s.typ !== "ki" && s.gnade < GNADE) { s.gnade += Math.max(1, s.akk - s.takt); s.akk = s.takt; return false; }   // kurz warten: vielleicht lenkt er noch
      if (s.herz) { s.herz = 0; s.gnade = 0; s.eff.geist = 2600; melde(w, { art: "gerettet", id: s.id }); a = zug(w, s); }     // Herz: einmal durch alles hindurch
      else {
        if (a.kopf) { var t = w.schlangen[a.gegen]; if ((t.r + 2) % 4 === a.r) sterben(w, t, "gegner"); }                     // Kopf an Kopf: beide
        sterben(w, s, a.tot); return true;
      }
    }
    s.akk -= s.takt; s.gnade = 0;
    if (a.ausQ) s.q.shift();
    var h = s.k[0], x = a.i % w.W, y = Math.floor(a.i / w.W);
    if (Math.abs(h.x - x) + Math.abs(h.y - y) > 1 && w.portale.length) { var vx = h.x + DX[a.r], vy = h.y + DY[a.r]; if (vx >= 0 && vy >= 0 && vx < w.W && vy < w.H && w.feld[vy * w.W + vx] === PORTAL) melde(w, { art: "portal", id: s.id, x: x, y: y }); }
    w.zugNr = (w.zugNr || 0) + 1;
    s.r = a.r; s.k.unshift({ x: x, y: y, r: a.r });
    if (s.wachsen > 0) { s.wachsen--; s.gewachsen = true; } else { s.k.pop(); s.gewachsen = false; }
    if (w.regel === "letzte" && w.art === "duell" && ++s.zaehler % 4 === 0) s.wachsen++;
    if (w.huhn && w.huhn.x === x && w.huhn.y === y) huhnGefangen(w, s);
    if (s.eff.magnet > 0) ziehen(w, s);
    var d = w.dinge.filter(function (d) { return d.x === x && d.y === y; })[0]; if (d) fressen(w, s, d);
    if (w.tor === a.i && s.id === 0) { w.schluss = true; w.schlussT = 0; melde(w, { art: "loch", x: x, y: y }); }
    s.takt = taktVon(w, s);
    return true;
  }
  function ziehen(w, s) {                      // Magnet: Essbares rückt je Zug bis zu zwei Felder auf den Kopf zu (eines allein käme nie nach)
    var h = s.k[0];
    w.dinge.forEach(function (d) {
      if (ART[d.art].extra || Math.max(Math.abs(h.x - d.x), Math.abs(h.y - d.y)) > 5) return;
      for (var n = 0; n < 2; n++) {
        var dx = h.x - d.x, dy = h.y - d.y; if (!dx && !dy) return;
        var quer = Math.abs(dx) >= Math.abs(dy), nx = d.x + (quer ? Math.sign(dx) : 0), ny = d.y + (quer ? 0 : Math.sign(dy));
        if (w.feld[ny * w.W + nx] !== LEER || w.dinge.some(function (q) { return q !== d && q.x === nx && q.y === ny; })) return;
        d.x = nx; d.y = ny;
      }
    });
  }

  // ---------- Computer-Schlange ----------
  function kiZug(w, s) {
    var i = idx(w, s.k[0]); if (w.feld[i] === EIS) return s.r;
    var n = w.W * w.H, b = belegung(w), geist = s.eff.geist > 400, wahl = [], r, j, k;
    if (!s.wachsen && s.k.length > 1) b[idx(w, s.k[s.k.length - 1])] = 0;
    if (s.stufe !== "leicht") w.schlangen.forEach(function (t) { if (t !== s && t.lebt && t.schutz <= 0) { var v = weiter(w, idx(w, t.k[0]), t.r); if (v >= 0) b[v] = 1; } });     // nicht vor fremde Köpfe ziehen
    var frei = function (a, r) {                // Zielfeld eines Zugs, -1 wenn gesperrt; auf Eis geht es geradeaus bis zum Ende
      var z = weiter(w, a, r, false), g = 0;
      if (z < 0 || b[z] || w.feld[z] === SCHLOT) return -1;
      var e = z; while (w.feld[e] === EIS && g++ < 40) { e = weiter(w, e, r, false); if (e < 0 || b[e] || w.feld[e] === SCHLOT) return -1; }
      return z;
    };
    for (r = 0; r < 4; r++) if (r !== (s.r + 2) % 4) { j = frei(i, r); if (j >= 0) wahl.push([r, j]); }
    if (!wahl.length) { for (k = 0; k < 3; k++) { r = (s.r + [0, 1, 3][k]) % 4; j = weiter(w, i, r, geist); if (j >= 0 && !b[j]) return r; } return s.r; }
    // Breitensuche zum besten Ziel
    var ziel = new Int16Array(n); w.dinge.forEach(function (d) { ziel[idx(w, d)] = ART[d.art].extra || d.art === "gold" || d.art === "braten" ? 5 : 1; }); if (w.huhn) ziel[idx(w, w.huhn)] = 3;
    var weg = new Int32Array(n).fill(-1), dist = new Int16Array(n), q = [], best = -1, wert = 1e9, p = 0;
    wahl.forEach(function (z) { if (weg[z[1]] < 0) { weg[z[1]] = z[0]; dist[z[1]] = 1; q.push(z[1]); } });
    while (p < q.length) {
      var a = q[p++]; if (ziel[a] && dist[a] - ziel[a] < wert) { wert = dist[a] - ziel[a]; best = weg[a]; }
      if (dist[a] > wert + 6) break;
      for (r = 0; r < 4; r++) { j = frei(a, r); if (j >= 0 && weg[j] < 0) { weg[j] = weg[a]; dist[j] = dist[a] + 1; q.push(j); } }
    }
    if (s.stufe === "leicht" && zufall(w) < 0.14) best = s.r;
    if (s.stufe === "mittel" && zufall(w) < 0.03) best = s.r;
    var platz = function (von) {                // wie viele Felder sind von dort noch erreichbar?
      var g = new Uint8Array(n), st = [von], z = 0; g[von] = 1;
      while (st.length && z < 140) { var a = st.pop(); z++; for (var r = 0; r < 4; r++) { var j = weiter(w, a, r, false); if (j >= 0 && !b[j] && !g[j]) { g[j] = 1; st.push(j); } } }
      return z;
    };
    wahl.sort(function (a, c) { return (c[0] === best) - (a[0] === best) || (c[0] === s.r) - (a[0] === s.r); });
    var braucht = s.stufe === "leicht" ? 4 : Math.min(130, s.k.length + 4), gross = -1, gr = s.r;
    for (k = 0; k < wahl.length; k++) { var pl = platz(wahl[k][1]); if (pl >= braucht) return wahl[k][0]; if (pl > gross) { gross = pl; gr = wahl[k][0]; } }
    return gr;
  }

  // ---------- Hauptschritt ----------
  function tick(w, dt) {
    if (w.ende) return;
    if (w.schluss) {                            // Level geschafft: Die Schlange verschwindet im Loch
      var z = w.schlangen[0]; w.schlussT += dt;
      while (w.schlussT >= 34 && z.k.length > 1) { w.schlussT -= 34; z.k.pop(); }
      z.akk = z.takt; z.gewachsen = true; if (z.k.length <= 1 && w.schlussT > 200) w.ende = { art: "geschafft" };
      return;
    }
    w.zeit += dt;
    warnTick(w, dt);
    w.dinge = w.dinge.filter(function (d) { if (!d.voll) return true; d.ttl -= dt; return d.ttl > 0; });
    var i, s;
    for (i = 0; i < w.schlangen.length && !w.ende; i++) {
      s = w.schlangen[i];
      if (!s.lebt) { if (s.wieder > 0 && (s.wieder -= dt) <= 0) ankommen(w, s, false); continue; }
      EFF.forEach(function (e) { if (s.eff[e] > 0 && (s.eff[e] -= dt) <= 0) { s.eff[e] = 0; melde(w, { art: "effEnde", id: s.id, ding: e }); } });
      if (s.schutz > 0) s.schutz -= dt; if (s.bissT > 0) s.bissT -= dt;
      if (s.komboT > 0 && (s.komboT -= dt) <= 0) { if (s.kombo > 1) melde(w, { art: "komboEnde", id: s.id }); s.kombo = 0; }
      if (s.zaehler === undefined) s.zaehler = 0;
      s.akk += dt;
      var schutz = 0; while (s.lebt && s.akk >= s.takt && !w.ende && !w.schluss && schutz++ < 6) if (!schritt(w, s)) break;
    }
    if (w.ende || w.schluss) return;
    huhnTick(w, dt); feuerTick(w, dt);
    regeln(w, dt);
  }
  function regeln(w, dt) {
    if (w.art === "abenteuer") {
      var s = w.schlangen[0], L = w.level, n = L.ziel === "huhn" ? s.huehner : s.gefressen;
      if (n >= L.n && w.tor < 0) {
        w.dinge = w.dinge.filter(function (d) { return !ART[d.art].obst; }); w.huhn = null; w.huhnT = 0;
        var t = freiesFeld(w, 7); w.tor = t < 0 ? w.start : t; melde(w, { art: "tor", x: w.tor % w.W, y: Math.floor(w.tor / w.W) });
      } else if (L.rivale && w.schlangen[1].gefressen >= L.n && w.tor < 0) w.ende = { art: "rivale" };
      return;
    }
    if (w.art !== "duell" && w.art !== "demo") return;
    w.extraT -= dt;
    if (w.extraT <= 0) { w.extraT = 6500 + wuerfel(w, 3500); if (w.dinge.filter(function (d) { return ART[d.art].extra; }).length < 2) extraLegen(w, w.schlangen[0]); }
    if (!w.huhn && w.huhnT <= 0) w.huhnT = 17000 + wuerfel(w, 9000);
    if (w.art === "demo") return;
    var lebend = w.schlangen.filter(function (s) { return s.lebt; });
    if (w.regel === "letzte") {
      if (lebend.length <= 1 && w.schlangen.length > 1) { w.ende = { art: "runde", sieger: lebend.length ? lebend[0].id : -1 }; return; }
      if (w.zeit > 38000 + w.ring * 11000 && w.ring < Math.floor(w.W / 2) - 3) {      // Die Mauer rückt näher, Ring für Ring
        var g = w.ring++, x, y;
        for (y = g; y < w.H - g; y++) for (x = g; x < w.W - g; x++) if ((x === g || y === g || x === w.W - 1 - g || y === w.H - 1 - g) && w.feld[y * w.W + x] !== STEIN) w.warn.push({ i: y * w.W + x, t: 3000 });
        melde(w, { art: "enger" });
      }
    } else if (w.zeit >= w.dauer) {
      var best = -1, wer = -1; w.schlangen.forEach(function (s) { var l = laenge(s); if (l > best) { best = l; wer = s.id; } else if (l === best) wer = -1; });
      w.ende = { art: "runde", sieger: wer };
    }
  }

  // ---------- Für zwei Handys: Der Gastgeber rechnet, der Gast bekommt nach jedem Zug den ganzen Stand ----------
  function packen(w) {
    var o = { z: Math.round(w.zeit), n: w.feldNr, r: w.ring, e: w.ende, ev: w.ev.slice(), d: w.dinge.map(function (d) { return [d.id, d.x, d.y, ARTEN.indexOf(d.art), Math.round(d.ttl), d.voll]; }),
      s: w.schlangen.map(function (s) { return [s.lebt ? 1 : 0, s.k.map(function (c) { return (c.y * w.W + c.x) * 4 + c.r; }), Math.round(s.akk), Math.round(s.takt), s.wachsen, s.gewachsen ? 1 : 0, Math.max(0, Math.round(s.schutz)), EFF.map(function (e) { return Math.round(s.eff[e]); }), s.siege, s.gefressen, Math.round(s.bissT)]; }),
      h: w.huhn ? [w.huhn.x, w.huhn.y, w.huhn.ax, w.huhn.ay, w.huhn.r, Math.round(w.huhn.akk), w.huhn.takt, w.huhn.panik ? 1 : 0] : 0, g: w.geschosse.map(function (g) { return [g.x, g.y, g.r, g.von, Math.round(g.akk)]; }), w: w.warn.map(function (q) { return [q.i, Math.round(q.t)]; }) };
    if (w.gepackt !== w.feldNr) { w.gepackt = w.feldNr; o.f = Array.prototype.join.call(w.feld, ""); }
    return o;
  }
  function auspacken(w, o) {
    w.zeit = o.z; w.ring = o.r; w.ende = o.e || null;
    if (o.f && o.f.length === w.feld.length) { for (var i = 0; i < o.f.length; i++) w.feld[i] = +o.f.charAt(i); w.feldNr = o.n; }
    w.dinge = o.d.map(function (d) { return { id: d[0], x: d[1], y: d[2], art: ARTEN[d[3]] || "apfel", ttl: d[4], voll: d[5] }; });
    o.s.forEach(function (p, n) {
      var s = w.schlangen[n]; if (!s) return;
      var alt = s.k[0], neu = p[1].map(function (c) { var i = c >> 2; return { x: i % w.W, y: Math.floor(i / w.W), r: c & 3 }; }), bewegt = !alt || !neu[0] || alt.x !== neu[0].x || alt.y !== neu[0].y;
      s.lebt = !!p[0]; s.k = neu; if (neu[0]) s.r = neu[0].r;
      if (bewegt || Math.abs(s.akk - p[2]) > 90) s.akk = p[2];
      s.takt = p[3]; s.wachsen = p[4]; s.gewachsen = !!p[5]; s.schutz = p[6]; EFF.forEach(function (e, i) { s.eff[e] = p[7][i] || 0; }); s.siege = p[8]; s.gefressen = p[9]; s.bissT = p[10];
    });
    w.huhn = o.h ? { x: o.h[0], y: o.h[1], ax: o.h[2], ay: o.h[3], r: o.h[4], akk: o.h[5], takt: o.h[6], panik: !!o.h[7] } : null;
    w.geschosse = o.g.map(function (g) { return { x: g[0], y: g[1], r: g[2], von: g[3], akk: g[4] }; }); w.warn = o.w.map(function (q) { return { i: q[0], t: q[1] }; });
    (o.ev || []).forEach(function (e) { w.ev.push(e); });
  }
  function spiegelTick(w, dt) {                // beim Gast zwischen zwei Ständen: nur Anzeige weiterlaufen lassen
    w.zeit += dt;
    w.schlangen.forEach(function (s) { s.akk = Math.min(s.takt, s.akk + dt); if (s.schutz > 0) s.schutz -= dt; if (s.bissT > 0) s.bissT -= dt; EFF.forEach(function (e) { if (s.eff[e] > 0) s.eff[e] = Math.max(0, s.eff[e] - dt); }); });
    if (w.huhn) w.huhn.akk = Math.min(w.huhn.takt, w.huhn.akk + dt);
    w.geschosse.forEach(function (g) { g.akk = Math.min(110, g.akk + dt); }); w.warn.forEach(function (q) { q.t -= dt; }); w.dinge.forEach(function (d) { if (d.voll) d.ttl -= dt; });
  }

  return { DX: DX, DY: DY, LEER: LEER, STEIN: STEIN, EIS: EIS, SCHLOT: SCHLOT, PORTAL: PORTAL, ART: ART, ARTEN: ARTEN, EFF: EFF, OBST: OBST, KOMBO_MAX: KOMBO_MAX, WELT_OBST: WELT_OBST, GNADE: GNADE,
    neu: neu, tick: tick, lenken: lenken, abbiegen: abbiegen, laenge: laenge, groesse: groesse, weiter: weiter, erreichbar: erreichbar, schlotStand: schlotStand, zufall: zufall, legen: legen, huhnKommt: huhnKommt,
    klassischStufe: klassischStufe, packen: packen, auspacken: auspacken, spiegelTick: spiegelTick, neueWelt: neueWelt };
})();
if (typeof module !== "undefined") module.exports = KERN;
