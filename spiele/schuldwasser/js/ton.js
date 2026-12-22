// ton.js — Klang von „Schuldwasser“: Mischpult, Instrumente, Umgebung und alle Geräusche, vollständig mit WebAudio erzeugt.
// Setzt kern.js (SW, Nachrichten) voraus; GEL, ORTE und WELT werden benutzt, wenn es sie gibt. Die Stücke stehen in musik.js (MUS).
// Schnittstelle: TON.start() (erst nach einer Berührung), TON.takt(W, dt) je Bild (ruft auch MUS.takt), TON.laut(gruppe, 0..1) mit
// gruppe = "alles|musik|umgebung|geraeusche", TON.spiele(name, { x, y, z, … }) für einzelne Geräusche, TON.klick(art) für Menüs.
// Ohne WebAudio bleibt alles still: jede Funktion darf gerufen werden und tut dann nichts.
"use strict";
var TON = (function () {
  const T = { ac: null, an: false, stimmen: 0, MAX: 40, innen: false, HAMMER_S: 1.2, W: null };
  let ac = null, P = null;                                                       // Kontext und Mischpult
  const pegel = { alles: 0.8, musik: 0.75, umgebung: 0.7, geraeusche: 0.8 };
  const hz = m => 440 * Math.pow(2, (m - 69) / 12), klemme = (v, a, b) => v < a ? a : (v > b ? b : v);
  // eigener Zufall: der Klang darf den Zufall der Spielregeln (SW.zufall) nicht verbrauchen
  let z0 = 20261222;
  const zuf = function () { z0 = z0 + 0x6D2B79F5 | 0; let t = Math.imul(z0 ^ z0 >>> 15, 1 | z0); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const zw = (a, b) => a + (b - a) * zuf(), wahl = l => l[Math.floor(zuf() * l.length)];
  T.hz = hz; T.zuf = zuf; T.saat = n => { z0 = n | 0; };

  // ---- Mischpult: drei Gruppen (trocken, Hall, Raum) -> Summe -> Begrenzer -> weiche Kappe -> Ausgang ---------------------------------------
  function kappe() {                                                             // Kennlinie: bis 0,6 gerade, darüber sanft auf höchstens 0,86 (unter -1 dB)
    const n = 2049, k = new Float32Array(n), a = 0.6, c = 0.88;
    for (let i = 0; i < n; i++) { const x = i / (n - 1) * 2 - 1, b = Math.abs(x); k[i] = Math.sign(x) * (b < a ? b : a + (c - a) * Math.tanh((b - a) / (c - a))); }
    return k;
  }
  function nahtlos(d, ueber) {                                                   // Ende in den Anfang blenden: Schleife ohne Stoß; gibt die neue Länge zurück
    const n = d.length - ueber; for (let i = 0; i < ueber; i++) { const u = i / ueber; d[i] = d[i] * Math.sqrt(u) + d[n + i] * Math.sqrt(1 - u); } return n;
  }
  function raumklang(sek, hell, vor, dichte) {                                   // Impulsantwort: frühe Rückwürfe, dann dunkler werdendes Rauschen
    const sr = ac.sampleRate, n = Math.floor(sr * sek), b = ac.createBuffer(2, n, sr), v0 = Math.floor(vor * sr);
    for (let c = 0; c < 2; c++) {
      const d = b.getChannelData(c); let tp = 0, tp2 = 0; const ver = v0 + (c ? Math.floor(0.0007 * sr) : 0);
      for (let i = ver; i < n; i++) { const u = (i - ver) / (n - ver), k = hell * (1 - 0.82 * u) + 0.02; tp += (zuf() * 2 - 1 - tp) * k; tp2 += (tp - tp2) * 0.7; d[i] = tp2 * Math.pow(1 - u, 2) * Math.exp(-3.2 * u) * Math.min(1, (i - ver) / (0.03 * sr) * 0.7 + 0.3); }
      for (let k = 0; k < dichte; k++) { const i = ver + Math.floor((0.007 + 0.011 * k + zuf() * 0.006) * sr * (sek > 1 ? 1.6 : 0.6)); if (i < n) d[i] += (0.5 - k * 0.04) * (zuf() < 0.5 ? -1 : 1) * (c ? 0.8 : 1); }
      let s = 0; for (let i = 0; i < n; i++) s += d[i] * d[i]; s = 1 / Math.sqrt(s + 1e-9); for (let i = 0; i < n; i++) d[i] *= s;        // gleiche Energie, damit die Zuspielung berechenbar bleibt
    }
    return b;
  }
  function gruppe(name) {
    const G = { ctx: ac, t: ac.createGain(), n: ac.createGain(), r: ac.createGain(), name: name };
    G.t.connect(P.summe); G.n.connect(P.hall); G.r.connect(P.raum); return G;
  }
  function setzePegel() {
    if (!P) return; const t = ac.currentTime;
    for (const k of ["musik", "umgebung", "geraeusche"]) { const v = pegel[k] * pegel[k] * 1.3, G = P[k]; G.t.gain.setTargetAtTime(v, t, 0.05); G.n.gain.setTargetAtTime(v, t, 0.05); G.r.gain.setTargetAtTime(v, t, 0.05); }
    P.aus.gain.setTargetAtTime(pegel.alles * pegel.alles * 1.25 * (T.verdeckt ? 0.06 : 1), t, 0.12);
  }
  T.baue = function (kontext) {                                                  // auch für OfflineAudioContext (Prüfungen)
    ac = T.ac = kontext; P = T.pult = {}; T.stimmen = 0; saiten = {}; betten = null; letzt = {}; hoerer.da = false; T.innen = false;
    P.summe = ac.createGain(); P.summe.gain.value = 0.9;
    const g = P.grenze = ac.createDynamicsCompressor(); g.threshold.value = -11; g.knee.value = 7; g.ratio.value = 14; g.attack.value = 0.003; g.release.value = 0.2;
    const k = ac.createWaveShaper(); k.curve = kappe(); P.aus = ac.createGain();
    P.summe.connect(g); g.connect(k); k.connect(P.aus); P.aus.connect(ac.destination);
    P.hall = ac.createConvolver(); P.hall.buffer = raumklang(3.1, 0.42, 0.018, 9); const hg = ac.createGain(); hg.gain.value = 0.9; P.hall.connect(hg); hg.connect(P.summe);
    P.raum = ac.createConvolver(); P.raum.buffer = raumklang(0.55, 0.6, 0.004, 6); const rg = ac.createGain(); rg.gain.value = 0.8; P.raum.connect(rg); rg.connect(P.summe);
    P.musik = gruppe("musik"); P.umgebung = gruppe("umgebung"); P.geraeusche = gruppe("geraeusche");
    for (const G of [P.musik, P.umgebung, P.geraeusche]) { G.t.gain.value = G.n.gain.value = G.r.gain.value = pegel[G.name] * pegel[G.name] * 1.3; }
    P.aus.gain.value = pegel.alles * pegel.alles * 1.25;
    const sr = ac.sampleRate, w = ac.createBuffer(1, sr * 2, sr), wd = w.getChannelData(0); for (let i = 0; i < wd.length; i++) wd[i] = zuf() * 2 - 1; P.weiss = w;
    const lang = sr * 5, bd = new Float32Array(lang + sr / 2); let s = 0; for (let i = 0; i < bd.length; i++) { s += (zuf() * 2 - 1 - s) * 0.035; bd[i] = s * 5.2; }
    const nb = nahtlos(bd, sr / 2), br = ac.createBuffer(1, nb, sr); br.getChannelData(0).set(bd.subarray(0, nb)); P.braun = br;
    P.ui = { ctx: ac, t: P.geraeusche.t, n: P.geraeusche.n };                     // Geräusche ohne Ort
    T.an = true; return P;
  };
  T.start = function (kontext) {                                                 // nach einer Berührung rufen; mehrfach rufen schadet nicht
    try {
      if (kontext) { T.baue(kontext); if (typeof MUS !== "undefined") MUS.neu(); return true; }
      if (!ac) {
        const K = typeof window !== "undefined" && (window.AudioContext || window.webkitAudioContext); if (!K) return false;
        T.baue(new K({ latencyHint: "interactive" })); if (typeof MUS !== "undefined") MUS.neu();
        document.addEventListener("visibilitychange", function () { T.verdeckt = document.hidden; setzePegel(); });
      }
      if (ac.state === "suspended" && ac.resume) ac.resume().catch(function () {});
      return true;
    } catch (e) { T.an = false; return false; }
  };
  T.laut = function (gr, v) { if (v === undefined) return pegel[gr]; if (gr in pegel) { pegel[gr] = klemme(+v || 0, 0, 1); try { setzePegel(); } catch (e) {} } return pegel[gr]; };
  // Ausgang für ein Musikstück oder eine Dauerquelle: eigener Regler zum Ein- und Ausblenden; mit w.ort zusätzlich Dämpfung und Richtung
  T.bus = function (gr, v, w) {
    const G = P[gr || "musik"], o = { ctx: ac, t: ac.createGain(), n: ac.createGain(), v: v === undefined ? 1 : v }, aus = ac.createGain(), ng = ac.createGain(); aus.gain.value = ng.gain.value = o.v; let k = o.t, kn = o.n;
    if (w && w.ort) {                                                            // Quelle in der Welt: Lautstärke, Dumpfheit und Seite lassen sich nachführen
      o.tp = filter("lowpass", 16000, 0.5); o.tpN = filter("lowpass", 16000, 0.5); k.connect(o.tp); k = o.tp; kn.connect(o.tpN); kn = o.tpN; if (ac.createStereoPanner) { o.pan = ac.createStereoPanner(); k.connect(o.pan); k = o.pan; }
      o.stelle = function (laut, f, seite, tau) { const t = ac.currentTime; tau = tau || 0.4; o.t.gain.setTargetAtTime(laut, t, tau); o.n.gain.setTargetAtTime(laut, t, tau); o.tp.frequency.setTargetAtTime(f, t, tau); o.tpN.frequency.setTargetAtTime(f, t, tau); if (o.pan) o.pan.pan.setTargetAtTime(seite || 0, t, tau); };
    }
    k.connect(aus); aus.connect(G.t); kn.connect(ng); ng.connect(G.n);
    o.blende = function (ziel, dauer, ab) { const t = Math.max(ac.currentTime, ab || 0), z = ziel * o.v; for (const p of [aus.gain, ng.gain]) { p.cancelScheduledValues(t); p.setTargetAtTime(z, t, Math.max(0.01, dauer / 3.5)); } };
    o.ende = function (nach) { if (typeof setTimeout === "function" && !(ac.length > 0)) setTimeout(function () { try { aus.disconnect(); ng.disconnect(); } catch (e) {} }, (nach || 0) * 1000 + 50); };
    return o;
  };
  T.lage = (x, z, ref, hoch) => lage(x, z, ref, hoch);

  // ---- Bausteine --------------------------------------------------------------------------------------------------------------------------
  function voll(wichtig) { return T.stimmen >= (wichtig ? T.MAX : T.MAX - 10); }
  function zaehle(q, ende) { T.stimmen++; q.onended = function () { T.stimmen--; }; q.stop(ende); }
  function huelle(t, an, halt, v, ab, lin) {                                     // Anstieg an, Pegel v bis halt, Ausklang ab
    const e = ac.createGain(), p = e.gain, h = t + Math.max(an, halt); v = Math.max(v, 1e-5); p.setValueAtTime(0, t); p.linearRampToValueAtTime(v, t + an); p.setValueAtTime(v, h);
    if (lin) p.linearRampToValueAtTime(0, h + ab); else { p.exponentialRampToValueAtTime(Math.max(1e-4, v * 0.001), h + ab); p.linearRampToValueAtTime(0, h + ab + 0.01); } return e;
  }
  function raus(o, e, nass) { e.connect(o.s && o.zuS ? o.s : o.t); if (nass > 0 && o.n) { const s = ac.createGain(); s.gain.value = nass; e.connect(s); s.connect(o.n); } }
  function osz(typ, f, t, ende, cents) { const s = ac.createOscillator(); s.type = typ; s.frequency.value = f; if (cents) s.detune.value = cents; s.start(t); s.stop(ende); return s; }
  function filter(typ, f, q, g) { const x = ac.createBiquadFilter(); x.type = typ; x.frequency.value = f; x.Q.value = q === undefined ? 0.7 : q; if (g) x.gain.value = g; return x; }
  // Rauschen durch ein gleitendes Filter. w: { f, f1, q, typ, an, lin, braun, nass, rate }
  function rausch(o, t, dauer, v, w) {
    if (!o || voll(w.wichtig)) return; const s = ac.createBufferSource(), b = w.braun ? P.braun : P.weiss; s.buffer = b; s.loop = true; if (w.rate) s.playbackRate.value = w.rate;
    const f = filter(w.typ || "bandpass", w.f || 1000, w.q === undefined ? 1 : w.q); if (w.f1) { f.frequency.setValueAtTime(w.f, t); f.frequency.exponentialRampToValueAtTime(Math.max(20, w.f1), t + dauer); }
    const e = huelle(t, w.an === undefined ? 0.004 : w.an, w.halt || 0, v, Math.max(0.01, dauer - (w.an || 0.004) - (w.halt || 0)), w.lin); s.connect(f); f.connect(e); raus(o, e, w.nass || 0);
    s.start(t, zuf() * (b.duration - 0.1)); zaehle(s, t + dauer + 0.05);
  }
  // Ton von f nach f1. w: { form, an, lin, nass, halt, tp (Tiefpass), fm: [Verhältnis, Tiefe] }
  function ton(o, t, f, f1, dauer, v, w) {
    w = w || {}; if (!o || voll(w.wichtig)) return; const s = osz(w.form || "sine", f, t, t + dauer + 0.06); if (f1 && f1 !== f) { s.frequency.setValueAtTime(f, t); s.frequency.exponentialRampToValueAtTime(Math.max(10, f1), t + dauer * (w.gleit || 1)); }
    const e = huelle(t, w.an === undefined ? 0.003 : w.an, w.halt || 0, v, Math.max(0.01, dauer - (w.an || 0.003) - (w.halt || 0)), w.lin); let k = s;
    if (w.fm) { const m = osz("sine", f * w.fm[0], t, t + dauer + 0.06), mg = ac.createGain(); mg.gain.value = f * w.fm[1]; m.connect(mg); mg.connect(s.frequency); }
    if (w.tp) { const x = filter(w.bp ? "bandpass" : "lowpass", w.tp, w.q || 0.7); k.connect(x); k = x; }
    k.connect(e); raus(o, e, w.nass || 0); T.stimmen++; s.onended = function () { T.stimmen--; };
  }

  // ---- Instrumente (für musik.js und für einzelne Geräusche). o = Ausgang { t, n }, t = Zeit, m = Tonnummer (69 = a'), v = Lautstärke ------------
  // Gezupfte Saite (Karplus-Strong): der Klang wird je Ton einmal gerechnet und aufgehoben. art: "zither" (hell, lang) oder "laute" (weich, kürzer)
  let saiten = {};
  function saite(m, art) {
    const key = art + m; if (saiten[key]) return saiten[key];
    const sr = 22050, f = hz(m), laute = art === "laute", lang = klemme(3.8 - (m - 36) * 0.05, 1.0, 3.8) * (laute ? 0.72 : 1), n = Math.floor(sr * lang), b = ac.createBuffer(1, n, sr), d = b.getChannelData(0);
    const a = laute ? 0.5 : 0.4, ges = sr / f - a, L = Math.floor(ges - 0.1), fr = ges - L, C = (1 - fr) / (1 + fr), ring = new Float32Array(L + 2), rho = Math.exp(-6.91 / (f * lang * (laute ? 0.8 : 1.15)));
    let tp = 0, mit = 0; const k = laute ? 0.3 : klemme(0.5 + (m - 50) * 0.012, 0.42, 0.85), an = new Float32Array(L), st = Math.max(1, Math.round(L * (laute ? 0.19 : 0.13)));
    for (let i = 0; i < L; i++) { tp += (zuf() * 2 - 1 - tp) * k; an[i] = tp; mit += tp; } mit /= L;
    for (let i = 0; i < L; i++) an[i] -= mit; for (let i = L - 1; i >= st; i--) an[i] -= 0.7 * an[i - st];                    // Zupfstelle
    let p = 0, x1 = 0, y1 = 0, v1 = 0, spitze = 0;
    for (let i = 0; i < n; i++) {
      const v = ring[p], h = (1 - a) * v + a * v1; v1 = v; const y = C * h + x1 - C * y1; x1 = h; y1 = y;                   // Mittelung (Dämpfung der Höhen) + Allpass (genaue Stimmung)
      const neu = (i < L ? an[i] : 0) + rho * y; ring[p] = neu; p++; if (p >= L) p = 0; d[i] = neu; const q = Math.abs(neu); if (q > spitze) spitze = q;
    }
    const aus = Math.floor(sr * 0.05), s = 0.9 / (spitze + 1e-9); for (let i = 0; i < n; i++) d[i] *= s * (i > n - aus ? (n - i) / aus : 1);
    return saiten[key] = b;
  }
  T.zupf = function (o, t, m, dauer, v, w) {
    w = w || {}; if (voll()) return; const s = ac.createBufferSource(), b = saite(m, w.art || "zither"); s.buffer = b; s.detune && (s.detune.value = (zuf() - 0.5) * 5);
    const e = ac.createGain(), h = Math.min(dauer, b.duration - 0.08); e.gain.setValueAtTime(v, t); e.gain.setValueAtTime(v, t + h); e.gain.linearRampToValueAtTime(0, t + h + 0.07);
    s.connect(e); raus(o, e, w.nass === undefined ? 0.3 : w.nass); s.start(t); zaehle(s, t + h + 0.09);
  };
  // Korpus der Streicher: einmal je Ausgang, alle gestrichenen Töne laufen hindurch
  function korpus(o) {
    if (o.s) return o.s; const a = filter("peaking", 270, 2.2, 5), b = filter("peaking", 640, 3, 3.5), c = filter("highshelf", 3000, 0.7, -9), d = filter("highpass", 55, 0.7);
    a.connect(b); b.connect(c); c.connect(d); d.connect(o.t); if (o.n) { const s = ac.createGain(); s.gain.value = 0.42; d.connect(s); s.connect(o.n); } return o.s = a;
  }
  // Gestrichene Saite: zwei leicht verstimmte Sägezähne, Tiefpass öffnet mit dem Ansatz, Vibrato setzt später ein. w: { an, ab, hell, vib, kratz }
  T.streich = function (o, t, m, dauer, v, w) {
    w = w || {}; if (voll()) return; const f = hz(m), an = w.an || 0.22, ab = w.ab || 0.45, ende = t + dauer + ab + 0.05, K = korpus(o);
    const a = osz("sawtooth", f, t, ende, -4), b = osz("sawtooth", f, t, ende, 5), tp = filter("lowpass", f, 0.8), e = ac.createGain(), p = e.gain, hell = Math.min(f * (w.hell || 4.5), 5200);
    tp.frequency.setValueAtTime(Math.min(f * 1.3, hell), t); tp.frequency.linearRampToValueAtTime(hell, t + an * 1.6); tp.frequency.setValueAtTime(hell, t + Math.max(dauer, an * 1.6)); tp.frequency.linearRampToValueAtTime(Math.max(f, hell * 0.5), ende);
    p.setValueAtTime(0, t); p.linearRampToValueAtTime(v, t + an); if (dauer > an * 2.5) p.linearRampToValueAtTime(v * 0.82, t + dauer); else p.setValueAtTime(v, t + Math.max(an, dauer)); p.linearRampToValueAtTime(0, t + Math.max(an, dauer) + ab);
    if (dauer > 0.6 && w.vib !== 0) { const l = osz("sine", 4.9 + zuf() * 0.7, t, ende), lg = ac.createGain(); lg.gain.setValueAtTime(0, t + Math.min(0.35, dauer * 0.3)); lg.gain.linearRampToValueAtTime(w.vib || 9, t + Math.min(1.3, dauer * 0.8)); l.connect(lg); lg.connect(a.detune); lg.connect(b.detune); }
    a.connect(tp); b.connect(tp); tp.connect(e); e.connect(K); T.stimmen++; a.onended = function () { T.stimmen--; };
    if (w.kratz) { const o2 = { t: K }; rausch(o2, t, an * 1.5, v * w.kratz, { f: f * 3, q: 1.5, an: an * 0.5, lin: 1 }); }
  };
  // Bordun (Drehleier): Dauerton aus Säge und Rechteck durch ein näselndes Filter, das Rad lässt ihn leicht schwanken
  T.bordun = function (o, toene, hell) {
    const aus = ac.createGain(), tp = filter("lowpass", hell || 1700, 0.6), nas = filter("peaking", 920, 2, 7), rad = ac.createGain(), l = osz("sine", 0.83, ac.currentTime, 1e9), lg = ac.createGain(), q = [l]; aus.gain.value = 0; rad.gain.value = 1; lg.gain.value = 0.13; l.connect(lg); lg.connect(rad.gain);
    toene.forEach(function (m, i) { const f = hz(m), g = ac.createGain(); g.gain.value = i ? 0.55 : 0.8; const a = osz("sawtooth", f, ac.currentTime, 1e9, zuf() * 6 - 3), b = osz("square", f, ac.currentTime, 1e9, 7), bg = ac.createGain(); bg.gain.value = 0.3; a.connect(g); b.connect(bg); bg.connect(g); g.connect(tp); q.push(a, b); });
    tp.connect(nas); nas.connect(rad); rad.connect(aus); raus(o, aus, 0.28); T.stimmen += 2;
    return { laut: function (v, t, dauer) { aus.gain.setTargetAtTime(v, t, Math.max(0.02, (dauer || 1) / 3.5)); },
      schnarr: function (t, v, m) { ton({ t: aus }, t, hz(m || toene[toene.length - 1]) , 0, 0.11, v, { form: "sawtooth", tp: 2300, bp: 1, q: 2.5, an: 0.006 }); },
      stop: function (t) { T.stimmen -= 2; for (const s of q) try { s.stop(t); } catch (e) {} } };
  };
  // Tiefe Trommel: Sinus mit fallender Tonhöhe und ein kurzer Schlag aufs Fell
  T.trommel = function (o, t, v, w) {
    w = w || {}; if (voll(1)) return; const f = w.f || 52, lang = w.lang || 0.55, s = osz("sine", f * 2.1, t, t + lang + 0.1), e = huelle(t, 0.003, 0, v, lang);
    s.frequency.setValueAtTime(f * 2.1, t); s.frequency.exponentialRampToValueAtTime(f, t + 0.07); s.connect(e); raus(o, e, w.nass === undefined ? 0.2 : w.nass); T.stimmen++; s.onended = function () { T.stimmen--; };
    if (w.fell !== 0) rausch(o, t, 0.05, v * (w.fell || 0.35), { typ: "lowpass", f: w.hell || 900, q: 0.6, an: 0.001, wichtig: 1 });
  };
  // Glaston: wenige reine Teiltöne, weicher Anschlag, langes Ausklingen
  T.glas = function (o, t, m, dauer, v, w) {
    if (voll()) return; const f = hz(m), nass = w && w.nass !== undefined ? w.nass : 0.6;
    [[1, 1, 1], [2.76, 0.22, 0.5], [5.4, 0.07, 0.25]].forEach(function (p, i) { if (f * p[0] > 15000) return; const d = dauer * p[2], e = huelle(t, 0.012, 0, v * p[1], d), s = osz("sine", f * p[0], t, t + d + 0.1, i ? 0 : zuf() * 4 - 2); s.connect(e); raus(o, e, nass); if (!i) { T.stimmen++; s.onended = function () { T.stimmen--; }; } });
  };
  // Glocke am Pfahl: Teiltöne einer kleinen Bronzeglocke mit Schlag
  T.glocke = function (o, t, f, dauer, v, nass) {
    if (voll(1)) return; [[0.5, 0.5, 1], [1, 1, 0.85], [1.19, 0.6, 0.7], [1.5, 0.35, 0.55], [2, 0.5, 0.45], [2.51, 0.22, 0.3], [3.01, 0.16, 0.22], [4.12, 0.1, 0.14]].forEach(function (p, i) {
      const d = dauer * p[2], e = huelle(t, 0.002, 0, v * p[1], d), s = osz("sine", f * p[0] * (1 + (i % 2 ? 0.0015 : -0.001)), t, t + d + 0.1); s.connect(e); raus(o, e, nass === undefined ? 0.5 : nass); if (i === 1) { T.stimmen++; s.onended = function () { T.stimmen--; }; } });
    rausch(o, t, 0.03, v * 0.5, { f: f * 4.5, q: 2, an: 0.001, wichtig: 1 });
  };
  // Chor-ähnliche Fläche: Sägezähne durch drei Formanten. toene = Liste von Tonnummern; w.vokal: "a", "o", "u"
  const VOKAL = { a: [[700, 1], [1150, 0.55], [2600, 0.12]], o: [[430, 1], [820, 0.5], [2500, 0.07]], u: [[320, 1], [680, 0.3], [2300, 0.04]] };
  T.chor = function (o, t, toene, dauer, v, w) {
    w = w || {}; if (voll()) return; const an = Math.min(w.an || 1.3, dauer * 0.45), ab = w.ab || 1.6, ende = t + dauer + ab + 0.1, e = ac.createGain(), p = e.gain, ein = ac.createGain();
    p.setValueAtTime(0, t); p.linearRampToValueAtTime(v, t + an); p.setValueAtTime(v, t + Math.max(an, dauer)); p.linearRampToValueAtTime(0, t + Math.max(an, dauer) + ab);
    for (const m of toene) { const f = hz(m); for (const c of [-9, 8]) { const s = osz("sawtooth", f, t, ende, c + zuf() * 4); s.connect(ein); if (c < 0) { T.stimmen++; s.onended = function () { T.stimmen--; }; const l = osz("sine", 4.3 + zuf(), t, ende), lg = ac.createGain(); lg.gain.value = 7; l.connect(lg); lg.connect(s.detune); } } }
    for (const F of VOKAL[w.vokal || "o"]) { const bp = filter("bandpass", F[0], 4.5), g = ac.createGain(); g.gain.value = F[1] * 2.2 / Math.sqrt(toene.length); ein.connect(bp); bp.connect(g); g.connect(e); }
    raus(o, e, w.nass === undefined ? 0.7 : w.nass);
  };
  // Pfiff: Sinus mit Anschleifer, spätem Vibrato und etwas Atem
  T.pfiff = function (o, t, m, dauer, v, w) {
    w = w || {}; if (voll()) return; const f = hz(m), ende = t + dauer + 0.12, s = osz("sine", f, t, ende), e = huelle(t, 0.045, dauer * 0.85, v, 0.1, 1);
    s.frequency.setValueAtTime(f * (w.von ? Math.pow(2, w.von / 12) : 0.972), t); s.frequency.exponentialRampToValueAtTime(f, t + 0.07);
    if (dauer > 0.45) { const l = osz("sine", 5.6, t, ende), lg = ac.createGain(); lg.gain.setValueAtTime(0, t + 0.2); lg.gain.linearRampToValueAtTime(f * 0.008, t + 0.5); l.connect(lg); lg.connect(s.frequency); }
    s.connect(e); raus(o, e, w.nass === undefined ? 0.35 : w.nass); T.stimmen++; s.onended = function () { T.stimmen--; };
    rausch(o, t, dauer + 0.05, v * 0.5, { f: f, q: 9, an: 0.03, lin: 1, nass: 0.2 });
  };
  T.rausch = rausch; T.ton = ton;

  // ---- Hören mit Richtung und Entfernung ------------------------------------------------------------------------------------------------------
  const hoerer = { da: false, x: 0, y: 0, z: 0, rx: 1, rz: 0 };
  function richte(W) {
    const s = W.spieler, k = W.kamera; if (!s) return; hoerer.da = true; hoerer.x = s.x; hoerer.y = s.y || 0; hoerer.z = s.z;
    let fx = Math.cos(s.blick || 0), fz = Math.sin(s.blick || 0); if (k && k.auge && k.ziel) { const dx = k.ziel[0] - k.auge[0], dz = k.ziel[2] - k.auge[2], l = Math.hypot(dx, dz); if (l > 0.01) { fx = dx / l; fz = dz / l; } }
    hoerer.rx = -fz; hoerer.rz = fx;
  }
  function lage(x, z, ref, hoch) {                                               // -> [Lautstärke 0..1, Seite -1..1, Entfernung]
    if (!hoerer.da || x === undefined) return [1, 0, 0]; const dx = x - hoerer.x, dz = z - hoerer.z, d = Math.hypot(dx, dz);
    return [1 / (1 + Math.pow(d / (ref || 8), hoch || 1.7)), d > 0.3 ? klemme((dx * hoerer.rx + dz * hoerer.rz) / d, -1, 1) * Math.min(1, d / 3) * 0.8 : 0, d];
  }
  // Ausgang für ein Geräusch an einem Ort. w: { ref (Meter, bei denen es halb so laut ist), fern (dumpfer mit der Entfernung), gruppe, laut, dumpf }
  function ort(d, w) {
    w = w || {}; const G = P[w.gruppe || "geraeusche"], L = lage(d && d.x, d && d.z, w.ref), v = (w.laut === undefined ? 1 : w.laut) * L[0]; if (v < 0.003) return null;
    const g = ac.createGain(); g.gain.value = v; let k = g; const dumpf = w.dumpf || (w.fern && L[2] > 10 ? klemme(15000 / (1 + L[2] / 16), 500, 15000) : 0);
    if (dumpf) { const tp = filter("lowpass", dumpf, 0.5); k.connect(tp); k = tp; }
    if (L[1] && ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.value = L[1]; k.connect(p); k = p; }
    k.connect(G.t); const s = ac.createGain(); s.gain.value = T.innen ? 0.4 : Math.min(0.5, 0.06 + L[2] / 90) * (w.hall === undefined ? 1 : w.hall); k.connect(s); s.connect(T.innen ? G.r : G.n);
    return { ctx: ac, t: g, d: L[2] };
  }

  // ---- Geräusche ----------------------------------------------------------------------------------------------------------------------------
  // KL[name](o, t, d): o = Ausgang (oder null, wenn zu weit weg), t = Zeit, d = Einzelheiten der Nachricht
  const KL = {};
  let fuss = 0;
  KL.schritt = function (o, t, d) {
    const v = klemme(d.laut === undefined ? 1 : d.laut, 0.15, 1.6), b = d.boden || "gras", h = (fuss++ & 1 ? 1.06 : 0.95) * zw(0.92, 1.08);
    if (b === "gras") { rausch(o, t, 0.12, 0.2 * v, { f: 1900 * h, f1: 900, q: 0.7, an: 0.012 }); rausch(o, t, 0.07, 0.3 * v, { typ: "lowpass", f: 150 * h, braun: 1 }); }
    else if (b === "weg") { rausch(o, t, 0.065, 0.5 * v, { typ: "lowpass", f: 230 * h, braun: 1 }); rausch(o, t + 0.008, 0.05, 0.1 * v, { f: 2700 * h, q: 1.2 }); }
    else if (b === "torf") { rausch(o, t, 0.13, 0.55 * v, { typ: "lowpass", f: 330 * h, f1: 110, braun: 1, an: 0.01 }); rausch(o, t + 0.06, 0.09, 0.16 * v, { f: 650 * h, f1: 1700, q: 4, an: 0.02 }); }
    else if (b === "kies") { for (let i = 0, n = 3 + (zuf() * 3 | 0); i < n; i++) rausch(o, t + i * zw(0.012, 0.024), 0.03, zw(0.1, 0.22) * v, { f: zw(2800, 6000), q: 2.5 }); rausch(o, t, 0.05, 0.22 * v, { typ: "lowpass", f: 260, braun: 1 }); }
    else if (b === "fels") { rausch(o, t, 0.02, 0.3 * v, { f: 2300 * h, q: 3, an: 0.001 }); rausch(o, t, 0.045, 0.34 * v, { typ: "lowpass", f: 330 * h, braun: 1 }); }
    else if (b === "laub") { rausch(o, t, 0.15, 0.2 * v, { f: 4600 * h, f1: 2300, q: 0.8, an: 0.01 }); rausch(o, t + 0.04, 0.1, 0.13 * v, { f: 3200, f1: 5200, q: 1, an: 0.02 }); if (zuf() < 0.1) rausch(o, t + 0.03, 0.015, 0.3 * v, { f: 1800, q: 4, an: 0.001 }); }
    else if (b === "bohle") { ton(o, t, 150 * h, 105, 0.1, 0.5 * v, {}); ton(o, t, 345 * h, 300, 0.05, 0.13 * v, {}); rausch(o, t, 0.03, 0.11 * v, { f: 1200, q: 1 }); if (zuf() < 0.09) KL.knarren(o, t + 0.05, { kurz: 1, laut: 0.5 }); }
    else if (b === "dielen") { ton(o, t, 215 * h, 165, 0.075, 0.42 * v, {}); rausch(o, t, 0.028, 0.13 * v, { f: 1900 * h, q: 1.2 }); }
    else if (b === "wasser") { rausch(o, t, 0.24, 0.3 * v, { f: 850 * h, f1: 2300, q: 0.9, an: 0.02 }); KL.blase(o, t + 0.05, { n: 2, laut: 0.5 * v }); }
    else rausch(o, t, 0.06, 0.3 * v, { typ: "lowpass", f: 250, braun: 1 });
  };
  // Waffe -> Klasse (die Namen der Dinge sind frei, deshalb nach Wortteilen)
  function waffenart(w) { w = String(w || ""); return /messer|klinge|dolch|sichel|sense/.test(w) ? "klinge" : /spaten|hacke|axt|beil|hammer|eisen|haken/.test(w) ? "schwer" : /schere/.test(w) ? "schere" : /biss|zahn/.test(w) ? "biss" : /horn|huf|kopf|joch/.test(w) ? "huf" : /nebel|kerbe|stoss/.test(w) ? "nebel" : /faust|hand/.test(w) || !w ? "faust" : "holz"; }
  function gegner(id) { const W = T.W; if (!W || !W.gegner || id === undefined || id === null) return null; for (const g of W.gegner) if (g === id || g.id === id) return g; return null; }
  function wesen(g) { const a = String(g && g.art || ""); return /kneif/.test(a) ? "kneifer" : /hund/.test(a) ? "hund" : /ochs/.test(a) ? "ochse" : /ausstand/.test(a) ? "ausstand" : g ? "mensch" : ""; }
  function hall0(o) { return o; }
  KL.hieb = function (o, t, d) {
    const g = gegner(d.wer), a = wesen(g), schwer = d.nr === 4;
    if (a === "kneifer") return KL.schere(o, t + 0.12, d); if (a === "hund") { KL.bellen(o, t, { n: 1 }); rausch(o, t + 0.16, 0.05, 0.4, { f: 2600, q: 3, an: 0.002 }); return; }
    if (a === "ochse") { KL.schnauben(o, t, d); KL.hufe(o, t + 0.3, { n: 4 }); return; } if (a === "ausstand") return KL.stoss(o, t, d);
    const w = waffenart(d.waffe), l = schwer ? 1.5 : 1, tief = schwer ? 0.7 : 1;
    if (w === "klinge") rausch(o, t + 0.05, 0.15 * l, 0.22, { f: 1900 * tief, f1: 4600 * tief, q: 2.2, an: 0.05 });
    else if (w === "schwer") { rausch(o, t + 0.08, 0.28 * l, 0.3, { f: 380 * tief, f1: 1200, q: 1.3, an: 0.12 }); rausch(o, t + 0.1, 0.2, 0.07, { f: 3000, q: 1, an: 0.08 }); }
    else if (w === "faust") rausch(o, t + 0.04, 0.12, 0.14, { f: 500, f1: 1100, q: 1, an: 0.05 });
    else rausch(o, t + 0.06, 0.2 * l, 0.26, { f: 650 * tief, f1: 1700 * tief, q: 1.5, an: 0.08 });
    if (schwer) rausch(o, t, 0.16, 0.1, { f: 420, f1: 300, q: 3, an: 0.05 });                                             // Ausholen: ein kurzes Luftholen
  };
  KL.treffer = function (o, t, d) {
    const z = gegner(d.an), ziel = /panzer|fell|kleidung|nebel/.test(d.art) ? d.art : { kneifer: "panzer", hund: "fell", ochse: "fell", ausstand: "nebel", mensch: "kleidung" }[wesen(z)] || "kleidung";
    const s = klemme(d.stark === undefined ? 0.7 : d.stark, 0.25, 1.5), w = waffenart(d.waffe);
    if (ziel === "panzer") { ton(o, t, 980, 610, 0.05, 0.3 * s, { form: "square", tp: 2400, wichtig: 1 }); rausch(o, t, 0.035, 0.5 * s, { f: 2600, q: 4, an: 0.001, wichtig: 1 }); rausch(o, t, 0.09, 0.4 * s, { typ: "lowpass", f: 320, braun: 1 }); ton(o, t + 0.01, 1740, 1500, 0.09, 0.08 * s, {}); }
    else if (ziel === "fell") { rausch(o, t, 0.1, 0.75 * s, { typ: "lowpass", f: 260, braun: 1, wichtig: 1 }); rausch(o, t, 0.05, 0.25 * s, { f: 620, q: 1.2 }); if (wesen(z) === "hund" && zuf() < 0.7) KL.jaulen(o, t + 0.05, { n: 1 }); if (wesen(z) === "ochse" && zuf() < 0.5) KL.schnauben(o, t + 0.1, { kurz: 1 }); }
    else if (ziel === "nebel") { rausch(o, t, 0.4, 0.3 * s, { f: 320, f1: 2600, q: 1.4, an: 0.22, lin: 1, wichtig: 1 }); T.glas(o, t + 0.2, 91 + (zuf() * 3 | 0), 1.4, 0.16 * s); ton(o, t + 0.2, 62, 40, 0.4, 0.4 * s, {}); }
    else { rausch(o, t, 0.09, 0.6 * s, { typ: "lowpass", f: 360, braun: 1, wichtig: 1 }); rausch(o, t, 0.06, 0.22 * s, { f: 1250, q: 0.8 }); if (!z && d.an !== undefined) rausch(o, t + 0.03, 0.16, 0.12 * s, { f: 520, f1: 380, q: 3, an: 0.03 }); }
    if (w === "klinge") rausch(o, t, 0.035, 0.22 * s, { f: 5200, q: 1.5, an: 0.001 }); else if (w === "schwer") ton(o, t, 95, 60, 0.14, 0.5 * s, {}); else if (w === "holz") ton(o, t, 260, 180, 0.05, 0.2 * s, {});
    else if (w === "schere") rausch(o, t, 0.03, 0.3 * s, { f: 3400, q: 5, an: 0.001 });
  };
  KL.block = function (o, t, d) {
    ton(o, t, 245, 150, 0.09, 0.5, { wichtig: 1 }); rausch(o, t, 0.045, 0.35, { f: 950, q: 1.2, an: 0.001 });
    if (d.gut) { ton(o, t, 1930, 1900, 0.4, 0.16, { wichtig: 1 }); ton(o, t, 2890, 2860, 0.26, 0.09, {}); ton(o, t, 4310, 4300, 0.14, 0.05, {}); rausch(o, t, 0.02, 0.4, { f: 4200, q: 2, an: 0.001 }); }
  };
  KL.ausweichen = function (o, t, d) { rausch(o, t, 0.22, 0.2, { f: 600, f1: 1900, q: 0.7, an: 0.06 }); KL.schritt(o, t + 0.2, { boden: d.boden || (T.W && T.W.spieler && T.W.spieler.boden) || "gras", laut: 1.2 }); };
  KL.sprung = function (o, t, d) { rausch(o, t, 0.16, 0.14, { f: 700, f1: 1500, q: 0.7, an: 0.05 }); };
  KL.ausser_atem = function (o, t) { for (let i = 0; i < 3; i++) { const a = t + i * 0.82; rausch(o, a, 0.34, 0.1, { f: 950, f1: 1500, q: 1.6, an: 0.14, lin: 1 }); rausch(o, a + 0.38, 0.4, 0.13, { f: 780, f1: 520, q: 1.3, an: 0.07, lin: 1 }); } };
  KL.umgeworfen = function (o, t) { ton(o, t, 72, 40, 0.26, 0.8, { wichtig: 1 }); rausch(o, t, 0.16, 0.5, { typ: "lowpass", f: 420, braun: 1 }); rausch(o, t + 0.02, 0.2, 0.16, { f: 1100, f1: 500, q: 0.8 }); rausch(o, t + 0.22, 0.25, 0.1, { f: 700, f1: 380, q: 2.5, an: 0.04 }); };
  KL.besiegt = function (o, t, d) {
    const a = wesen(gegner(d.wer)) || (/hund/.test(d.gruppe) ? "hund" : /kneif/.test(d.gruppe) ? "kneifer" : /ochs/.test(d.gruppe) ? "ochse" : /ausstand/.test(d.gruppe) ? "ausstand" : "mensch");
    if (a === "kneifer") { for (let i = 0; i < 4; i++) { rausch(o, t + i * 0.09, 0.03, 0.35 - i * 0.06, { f: 2600 - i * 300, q: 4, an: 0.001 }); ton(o, t + i * 0.09, 700 - i * 90, 500, 0.04, 0.12, { form: "square", tp: 1800 }); } }
    else if (a === "hund") { KL.jaulen(o, t, { n: 2 }); for (let i = 0; i < 5; i++) KL.schritt(o, t + 0.5 + i * 0.13, { boden: "gras", laut: 0.6 - i * 0.09 }); }
    else if (a === "ochse") { KL.schnauben(o, t, {}); KL.hufe(o, t + 0.5, { n: 6, leiser: 1 }); }
    else if (a === "ausstand") { rausch(o, t, 1.4, 0.3, { f: 2300, f1: 180, q: 1.2, an: 0.1, lin: 1, wichtig: 1 }); [93, 88, 86, 81].forEach(function (m, i) { T.glas(o, t + 0.15 + i * 0.22, m, 1.6, 0.12); }); ton(o, t, 70, 30, 1.2, 0.3, {}); }
    else { ton(o, t, 180, 120, 0.07, 0.4, {}); rausch(o, t, 0.04, 0.2, { f: 1400, q: 1.5 }); ton(o, t + 0.16, 230, 150, 0.05, 0.2, {}); rausch(o, t + 0.3, 0.4, 0.1, { f: 620, f1: 400, q: 2.2, an: 0.08, lin: 1 }); }
  };
  KL.knurren = function (o, t, d) { if (!o || voll()) return; const l = d && d.lang || zw(0.6, 1), s = osz("sawtooth", zw(78, 96), t, t + l + 0.1), m = osz("sine", zw(24, 31), t, t + l + 0.1), mg = ac.createGain(), g = ac.createGain(), bp = filter("bandpass", 420, 1.6), e = huelle(t, 0.12, l * 0.6, 0.5, l * 0.4, 1); g.gain.value = 0.5; mg.gain.value = 0.5; m.connect(mg); mg.connect(g.gain); s.connect(g); g.connect(bp); bp.connect(e); raus(o, e, 0); T.stimmen++; s.onended = function () { T.stimmen--; }; rausch(o, t, l, 0.05, { f: 900, q: 1, an: 0.1, lin: 1 }); };
  function stimmlaut(o, t, f0, f1, dauer, v, F1, F2, rau) {                    // kurzer Laut mit zwei Formanten: Tiere, Rufe, Husten
    if (!o || voll()) return; const s = osz("sawtooth", f0, t, t + dauer + 0.05), e = huelle(t, 0.012, dauer * 0.4, v, dauer * 0.6, 1), a = filter("bandpass", F1, 4), b = filter("bandpass", F2, 5), bg = ac.createGain(); bg.gain.value = 0.6;
    s.frequency.setValueAtTime(f0, t); s.frequency.exponentialRampToValueAtTime(f1, t + dauer); s.connect(a); s.connect(b); b.connect(bg); a.connect(e); bg.connect(e); raus(o, e, 0); T.stimmen++; s.onended = function () { T.stimmen--; };
    if (rau) rausch(o, t, dauer, v * rau, { f: F2, q: 1.5, an: 0.01, lin: 1 });
  }
  KL.bellen = function (o, t, d) { const n = d && d.n || 2, tief = zw(0.85, 1.15); for (let i = 0; i < n; i++) stimmlaut(o, t + i * zw(0.2, 0.27), 400 * tief, 250 * tief, 0.12, 1.4, 880, 1650, 0.25); };
  KL.jaulen = function (o, t, d) { const n = d && d.n || 1; for (let i = 0; i < n; i++) stimmlaut(o, t + i * 0.3, 950, 520, 0.2, 0.7, 1100, 2400, 0.05); };
  KL.schere = function (o, t) { for (let i = 0; i < 2; i++) { const a = t + i * 0.1; rausch(o, a, 0.022, 0.55, { f: 3300, q: 6, an: 0.001, wichtig: 1 }); ton(o, a, 1450, 900, 0.03, 0.2, { form: "square", tp: 3000 }); ton(o, a, 310, 220, 0.04, 0.2, {}); } };
  KL.schnauben = function (o, t, d) { const l = d && d.kurz ? 0.3 : 0.55; if (!o || voll()) return; const s = ac.createBufferSource(), bp = filter("bandpass", 520, 1.3), e = huelle(t, 0.04, l * 0.3, 0.7, l * 0.7, 1), fl = osz("sine", 27, t, t + l + 0.1), fg = ac.createGain(), g = ac.createGain(); s.buffer = P.weiss; s.loop = true; g.gain.value = 0.6; fg.gain.value = 0.4; fl.connect(fg); fg.connect(g.gain); bp.frequency.setValueAtTime(560, t); bp.frequency.exponentialRampToValueAtTime(260, t + l); s.connect(bp); bp.connect(g); g.connect(e); raus(o, e, 0); s.start(t); zaehle(s, t + l + 0.1); };
  KL.hufe = function (o, t, d) { const n = d && d.n || 3; for (let i = 0; i < n; i++) { const a = t + i * 0.17 + (i & 1 ? 0.04 : 0), v = (d && d.leiser ? 1 - i / n : 1) * 0.6; ton(o, a, 88, 50, 0.1, v, {}); rausch(o, a, 0.05, v * 0.5, { typ: "lowpass", f: 300, braun: 1 }); } };
  KL.atem_kalt = function (o, t) { rausch(o, t, 1.7, 0.3, { f: 360, f1: 170, q: 2, an: 0.7, lin: 1 }); rausch(o, t, 1.5, 0.035, { f: 6200, q: 0.8, an: 0.6, lin: 1 }); };
  KL.stoss = function (o, t) { rausch(o, t, 0.5, 0.25, { f: 250, f1: 900, q: 1.5, an: 0.35, lin: 1 }); ton(o, t + 0.36, 62, 36, 0.5, 0.7, { wichtig: 1 }); rausch(o, t + 0.36, 0.3, 0.35, { typ: "lowpass", f: 210, braun: 1 }); };
  KL.knarren = function (o, t, d) {                                              // Holz oder Seil unter Last: Haften und Gleiten
    d = d || {}; const l = d.kurz ? zw(0.12, 0.22) : zw(0.35, 0.8), f = d.seil ? zw(60, 85) : zw(38, 60); if (!o || voll()) return;
    const s = osz("sawtooth", f, t, t + l + 0.05), bp = filter("bandpass", d.seil ? zw(900, 1300) : zw(520, 900), 7), bp2 = filter("bandpass", d.seil ? 2300 : 1700, 5), g2 = ac.createGain(), e = huelle(t, l * 0.3, l * 0.3, 0.5 * (d.laut || 1), l * 0.4, 1); g2.gain.value = 0.4;
    s.frequency.setValueAtTime(f, t); s.frequency.linearRampToValueAtTime(f * zw(1.2, 1.7), t + l * 0.6); s.frequency.linearRampToValueAtTime(f * 0.8, t + l); s.connect(bp); s.connect(bp2); bp2.connect(g2); bp.connect(e); g2.connect(e); raus(o, e, 0); T.stimmen++; s.onended = function () { T.stimmen--; };
  };
  KL.tuer = function (o, t, d) {
    const schwer = /keller|luke|pfand|turm/.test(d.raum || ""), h = schwer ? 0.7 : 1;
    rausch(o, t, 0.018, 0.3, { f: 2500 * h, q: 3, an: 0.001 }); ton(o, t, 620 * h, 500, 0.03, 0.12, {}); KL.knarren(o, t + 0.05, { laut: schwer ? 0.5 : 0.3 });
    ton(o, t + 0.55, 125 * h, 78 * h, 0.14, 0.55, {}); rausch(o, t + 0.55, 0.06, 0.25, { f: 800 * h, q: 1 }); if (schwer) { rausch(o, t + 0.58, 0.12, 0.15, { f: 3000, q: 4 }); ton(o, t + 0.6, 60, 42, 0.3, 0.4, {}); }
  };
  // Ösen: kleine Messingringe an einer Schnur
  function oese(o, t, v, f) { ton(o, t, f, f * 0.995, zw(0.12, 0.22), v, { an: 0.001 }); ton(o, t, f * 1.52, f * 1.51, 0.09, v * 0.5, { an: 0.001 }); ton(o, t, f * 2.34, f * 2.33, 0.05, v * 0.3, { an: 0.001 }); rausch(o, t, 0.012, v * 0.6, { f: 6500, q: 2, an: 0.001 }); }
  KL.geld = function (o, t, d) { const n = d.n || 1, k = klemme(Math.abs(n), 1, 7), ab = n < 0; if (ab) rausch(o, t, 0.25, 0.05, { f: 2400, f1: 1500, q: 1, an: 0.05, lin: 1 }); for (let i = 0; i < k; i++) oese(o, t + (ab ? 0.08 : 0) + i * zw(0.05, 0.085) + (i ? 0.02 : 0), zw(0.1, 0.17), (ab ? 4300 - i * 130 : 3500 + i * 150) * zw(0.94, 1.06)); };
  KL.kerben = function (o, t, d) { const n = klemme(d && d.n || 2, 1, 5); for (let i = 0; i < n; i++) { const a = t + i * 0.27; rausch(o, a, 0.085, 0.3, { f: 1500, f1: 2900, q: 3, an: 0.01, rate: 0.35 }); rausch(o, a + 0.02, 0.05, 0.12, { f: 4600, q: 2, rate: 0.5 }); ton(o, a + 0.085, 300, 230, 0.03, 0.15, {}); } };
  KL.holz_bricht = function (o, t) { rausch(o, t, 0.014, 0.9, { typ: "highpass", f: 1900, an: 0.001, wichtig: 1 }); ton(o, t, 430, 170, 0.055, 0.5, { form: "square", tp: 1500, wichtig: 1 }); rausch(o, t + 0.005, 0.13, 0.35, { f: 820, q: 1, rate: 0.4 }); rausch(o, t + 0.07, 0.012, 0.4, { typ: "highpass", f: 2500, an: 0.001 }); ton(o, t + 0.33, 520, 420, 0.03, 0.16, {}); ton(o, t + 0.45, 610, 500, 0.03, 0.1, {}); };
  KL.handschlag = function (o, t) { rausch(o, t, 0.045, 0.6, { f: 1150, q: 1, an: 0.001, wichtig: 1 }); rausch(o, t, 0.06, 0.5, { typ: "lowpass", f: 210, braun: 1 }); T.streich(P.ui, t + 0.03, 38, 0.7, 0.13, { an: 0.05, ab: 0.9, vib: 0 }); T.streich(P.ui, t + 0.03, 45, 0.7, 0.07, { an: 0.08, ab: 0.9, vib: 0 }); };
  KL.schuld = function (o, t, d) { if (d.neu !== undefined && d.alt !== undefined && d.neu <= 0 && d.alt > 0) return KL.holz_bricht(o, t); if (d.neu !== undefined && d.alt !== undefined && d.neu < d.alt) return KL.geld(o, t, { n: -(d.alt - d.neu) }); KL.kerben(o, t, { n: d.n || (d.neu - d.alt) || 2 }); };
  KL.versprechen = function (o, t, d) { if (d.was === "neu") KL.handschlag(o, t); else if (d.was === "erfuellt") { T.zupf(P.ui, t, 57, 1.2, 0.2, { art: "laute" }); T.zupf(P.ui, t + 0.22, 62, 1.6, 0.24, { art: "laute" }); } else { KL.holz_bricht(o, t); T.streich(P.ui, t + 0.1, 39, 1.1, 0.12, { an: 0.1, vib: 0 }); } };
  KL.papier = function (o, t) { rausch(o, t, 0.2, 0.14, { f: 5200, f1: 3400, q: 0.6, an: 0.03, rate: 0.6 }); rausch(o, t + 0.11, 0.06, 0.1, { f: 2600, q: 1, rate: 0.4 }); rausch(o, t + 0.3, 0.14, 0.1, { f: 4200, f1: 5800, q: 0.7, an: 0.03, rate: 0.6 }); };
  KL.feder = function (o, t, d) { const n = d && d.n || 5; let a = t; for (let i = 0; i < n; i++) { const l = zw(0.06, 0.15); rausch(o, a, l, 0.1, { f: zw(4300, 5600), f1: zw(4300, 6400), q: 5, an: 0.015, rate: 0.7 }); a += l + zw(0.03, 0.09); } rausch(o, a + 0.05, 0.012, 0.1, { f: 3000, q: 2 }); };
  KL.lernen = function (o, t) { [50, 57, 62].forEach(function (m, i) { T.zupf(P.ui, t + i * 0.16, m, 1.6, 0.22, { art: "laute" }); }); T.glas(P.ui, t + 0.5, 86, 1.8, 0.08); };
  KL.lernpunkt = function (o, t) { T.glas(P.ui, t, 81, 1.6, 0.12); T.glas(P.ui, t + 0.12, 86, 1.4, 0.07); };
  KL.regel = function (o, t) { T.streich(P.ui, t, 38, 2.2, 0.1, { an: 0.5, ab: 1.4 }); T.glas(P.ui, t + 0.15, 74, 2.6, 0.15); T.glas(P.ui, t + 0.75, 81, 3, 0.13); };
  KL.glocke = function (o, t, d) { T.glocke(o, t, 466, 5, 0.42 * (d && d.laut || 1), 0.55); };
  KL.blase = function (o, t, d) { const n = d && d.n || 1 + (zuf() * 3 | 0); for (let i = 0; i < n; i++) { const f = zw(140, 330); ton(o, t + i * zw(0.07, 0.2), f, f * zw(1.6, 2.4), zw(0.05, 0.1), zw(0.2, 0.4) * (d && d.laut || 1), { an: 0.012, lin: 1 }); } };
  KL.platsch = function (o, t, d) { const s = klemme(d.stark === undefined ? 0.6 : d.stark, 0.15, 1.5); rausch(o, t, 0.38, 0.5 * s, { f: 480, f1: 1900, q: 0.8, an: 0.012, wichtig: 1 }); rausch(o, t, 0.12, 0.5 * s, { typ: "lowpass", f: 240, braun: 1 }); rausch(o, t + 0.05, 0.3, 0.14 * s, { typ: "highpass", f: 4200, an: 0.05, lin: 1 }); KL.blase(o, t + 0.12, { n: 3, laut: 0.6 * s }); };
  KL.essen = function (o, t, d) {
    if (/suppe|bier|wasser|milch|tee|trank|krug|becher|sud|brueh/.test(d.ding || "")) { for (let i = 0; i < 3; i++) ton(o, t + i * 0.24, 330, 170, 0.09, 0.3, { an: 0.01 }); rausch(o, t + 0.8, 0.25, 0.05, { f: 800, f1: 500, q: 2, an: 0.05, lin: 1 }); }
    else { for (let i = 0; i < 3; i++) { const a = t + i * 0.3; rausch(o, a, 0.06, 0.22, { f: zw(1500, 2300), q: 2, rate: 0.3 }); rausch(o, a + 0.07, 0.05, 0.1, { f: 900, q: 1.5, rate: 0.3 }); } ton(o, t + 1, 300, 180, 0.08, 0.14, { an: 0.01 }); }
  };
  KL.nehmen = function (o, t, d) {
    const w = String(d.ding || ""); if (/oese|geld/.test(w)) return KL.geld(o, t, { n: d.n || 2 }); if (/kerbholz|holz|brett|bohle|stock|stab/.test(w)) { ton(o, t, 420, 330, 0.04, 0.3, {}); ton(o, t + 0.07, 530, 450, 0.03, 0.15, {}); return; }
    if (/schluessel|messer|eisen|nagel|haken|ring|glocke|pfeife/.test(w)) { oese(o, t, 0.12, 2600); oese(o, t + 0.07, 0.08, 3100); return; } if (/klee|moos|kraut|bund|blatt/.test(w)) { rausch(o, t, 0.12, 0.16, { f: 3800, f1: 2400, q: 0.8, an: 0.02 }); rausch(o, t + 0.1, 0.02, 0.2, { f: 1500, q: 3 }); return; }
    if (/brief|buch|zettel|papier|liste/.test(w)) return KL.papier(o, t); rausch(o, t, 0.1, 0.2, { f: 800, f1: 1400, q: 0.8, an: 0.02 }); ton(o, t + 0.07, 190, 140, 0.05, 0.2, {});
  };
  KL.verlieren = function (o, t) { rausch(o, t, 0.12, 0.14, { f: 1300, f1: 700, q: 0.8, an: 0.02 }); };
  KL.gezogen = function (o, t, d) { const w = waffenart(d.waffe || (T.W && T.W.stand && T.W.stand.an && T.W.stand.an.waffe)); if (w === "klinge") { rausch(o, t, 0.16, 0.16, { f: 2600, f1: 5600, q: 3, an: 0.03 }); ton(o, t + 0.13, 3100, 3050, 0.18, 0.04, {}); } else { rausch(o, t, 0.12, 0.14, { f: 900, f1: 1500, q: 1, an: 0.03 }); ton(o, t + 0.1, 260, 200, 0.05, 0.22, {}); } };
  KL.weggesteckt = function (o, t, d) { const w = waffenart(d.waffe || (T.W && T.W.stand && T.W.stand.an && T.W.stand.an.waffe)); if (w === "klinge") { rausch(o, t, 0.14, 0.12, { f: 5000, f1: 2400, q: 3, an: 0.02 }); ton(o, t + 0.13, 240, 180, 0.04, 0.2, {}); } else { rausch(o, t, 0.1, 0.1, { f: 1300, f1: 800, q: 1, an: 0.02 }); ton(o, t + 0.09, 200, 150, 0.05, 0.2, {}); } };
  KL.anlegen = function (o, t) { rausch(o, t, 0.16, 0.16, { f: 650, f1: 1100, q: 0.8, an: 0.04 }); rausch(o, t + 0.2, 0.1, 0.12, { f: 900, f1: 600, q: 0.8, an: 0.02 }); oese(o, t + 0.33, 0.05, 2300); };
  KL.aufgabe = function (o, t, d) { const u = P.ui; if (d.status === 2) { T.zupf(u, t, 50, 1.4, 0.2, { art: "laute" }); T.zupf(u, t + 0.18, 57, 1.4, 0.2, { art: "laute" }); T.zupf(u, t + 0.36, 65, 2, 0.22, { art: "laute" }); } else if (d.status === 3) { T.zupf(u, t, 53, 1.2, 0.2, { art: "laute" }); T.zupf(u, t + 0.3, 52, 1.8, 0.2, { art: "laute" }); } else { T.zupf(u, t, 57, 1.2, 0.17, { art: "laute" }); T.zupf(u, t + 0.2, 64, 1.6, 0.17, { art: "laute" }); } };
  KL.tagebuch = function (o, t) { KL.feder(o, t, { n: 4 }); };
  KL.gespeichert = function (o, t) { ton(o, t, 520, 470, 0.035, 0.12, {}); ton(o, t + 0.09, 660, 600, 0.04, 0.1, {}); };
  KL.gegend = function (o, t) { T.glas(P.ui, t, 81, 2.2, 0.05); };
  KL.wasserstand = function (o, t, d) { if (d.art === "tief") rausch(o, t, 3.2, 0.2, { f: 1600, f1: 600, q: 0.8, an: 0.8, lin: 1 }); else rausch(o, t, 3.4, 0.3, { typ: "lowpass", f: 350, f1: 1000, braun: 1, an: 1.6, lin: 1 }); };
  KL.meldung = function (o, t) { ton(o, t, 880, 820, 0.03, 0.05, {}); };
  KL.schlafen = function (o, t) { rausch(o, t, 1.6, 0.1, { typ: "lowpass", f: 900, f1: 150, braun: 1, an: 0.4, lin: 1 }); };
  KL.erwischt = function (o, t) { T.trommel(P.ui, t, 0.5, { f: 58, lang: 0.7 }); T.streich(P.ui, t, 39, 0.5, 0.12, { an: 0.03, vib: 0 }); T.streich(P.ui, t, 44, 0.5, 0.09, { an: 0.03, vib: 0 }); };
  KL.handel = function (o, t) { oese(o, t, 0.1, 3300); oese(o, t + 0.09, 0.08, 3800); };
  KL.faehre = function (o, t, d) {
    if (d.was === "ab") { KL.knarren(o, t, { seil: 1, laut: 0.8 }); KL.knarren(o, t + 0.7, { seil: 1, laut: 0.6 }); ton(o, t + 0.2, 90, 60, 0.2, 0.4, {}); rausch(o, t + 0.3, 0.8, 0.15, { f: 700, f1: 1300, q: 0.8, an: 0.3, lin: 1 }); }
    else if (d.was === "steht") { KL.knarren(o, t, { seil: 1, laut: 1 }); ton(o, t + 0.5, 80, 45, 0.3, 0.7, { wichtig: 1 }); rausch(o, t + 0.5, 0.5, 0.3, { f: 600, f1: 1500, q: 0.8, an: 0.02 }); KL.knarren(o, t + 0.9, { seil: 1, laut: 0.7 }); }
    else if (d.was === "an") { ton(o, t, 110, 62, 0.22, 0.7, { wichtig: 1 }); rausch(o, t, 0.08, 0.3, { f: 700, q: 1 }); KL.knarren(o, t + 0.2, { laut: 0.7 }); rausch(o, t + 0.1, 0.5, 0.15, { f: 800, f1: 1600, q: 0.8, an: 0.05, lin: 1 }); }
    else { KL.knarren(o, t, { seil: 1, laut: 0.7 }); KL.knarren(o, t + 0.8, { seil: 1, laut: 0.5 }); }
  };
  KL.ruf = function (o, t, d) {                                                  // Zuruf ohne Worte: zwei, drei Silben mit Formanten; Stimmlage aus dem Namen
    let h = 7; const s = String(d.figur || d.wer || ""); for (let i = 0; i < s.length; i++) h = h * 31 + s.charCodeAt(i) | 0; const f0 = 105 + (Math.abs(h) % 120), n = 2 + (Math.abs(h >> 3) % 2); let a = t;
    for (let i = 0; i < n; i++) { const l = zw(0.11, 0.2), V = wahl([[650, 1100], [450, 1900], [380, 900], [550, 1500]]); stimmlaut(o, a, f0 * zw(1, 1.25), f0 * zw(0.85, 1.1), l, 0.9, V[0], V[1], 0.06); a += l + zw(0.02, 0.07); }
  };
  KL.husten = function (o, t) { for (let i = 0; i < 2 + (zuf() * 2 | 0); i++) { const a = t + i * 0.3; rausch(o, a, 0.13, 0.5, { f: 900, f1: 500, q: 1.2, an: 0.006 }); stimmlaut(o, a, 150, 95, 0.1, 0.5, 600, 1200, 0); } };
  // Arbeit und Tiere (Umgebung)
  KL.amboss = function (o, t, d) { const v = d && d.leicht ? 0.3 : 0.75, f = d && d.leicht ? 2560 : 2380; ton(o, t, f, f * 0.998, 0.5, 0.2 * v, { an: 0.001, wichtig: 1 }); ton(o, t, f * 1.63, f * 1.628, 0.3, 0.12 * v, { an: 0.001 }); ton(o, t, f * 2.41, f * 2.4, 0.16, 0.07 * v, { an: 0.001 }); rausch(o, t, 0.025, 0.6 * v, { f: 3200, q: 1.5, an: 0.001 }); ton(o, t, 190, 120, 0.06, 0.4 * v, {}); };
  KL.schleifstein = function (o, t) { rausch(o, t, 1.05, 0.2, { f: 3600, f1: 4700, q: 2.5, an: 0.2, halt: 0.5, lin: 1 }); ton(o, t + 0.1, 3900, 4200, 0.8, 0.03, { an: 0.2, lin: 1 }); rausch(o, t, 1.05, 0.08, { typ: "lowpass", f: 200, braun: 1, an: 0.2, lin: 1 }); };
  KL.saege = function (o, t) { rausch(o, t, 0.34, 0.25, { f: 1700, f1: 2500, q: 2, an: 0.06, lin: 1, rate: 0.3 }); rausch(o, t + 0.42, 0.3, 0.2, { f: 2300, f1: 1500, q: 2, an: 0.06, lin: 1, rate: 0.3 }); };
  KL.fegen = function (o, t) { rausch(o, t, 0.4, 0.14, { f: 3300, f1: 2000, q: 0.7, an: 0.1, lin: 1 }); };
  KL.spaten = function (o, t) { rausch(o, t, 0.12, 0.4, { typ: "lowpass", f: 500, f1: 180, braun: 1, an: 0.01 }); rausch(o, t, 0.06, 0.14, { f: 2400, q: 2 }); rausch(o, t + 0.5, 0.2, 0.2, { f: 500, f1: 1400, q: 3, an: 0.08 }); ton(o, t + 0.95, 80, 50, 0.12, 0.3, {}); };
  KL.webstuhl = function (o, t) { ton(o, t, 330, 260, 0.05, 0.3, {}); rausch(o, t, 0.03, 0.14, { f: 1500, q: 1.5 }); ton(o, t + 0.32, 210, 160, 0.06, 0.35, {}); rausch(o, t + 0.5, 0.2, 0.05, { f: 2600, f1: 1800, q: 1, an: 0.05, lin: 1 }); };
  KL.staken = function (o, t) { rausch(o, t, 0.3, 0.2, { f: 600, f1: 1500, q: 0.9, an: 0.04 }); ton(o, t + 0.1, 170, 130, 0.06, 0.15, {}); };
  KL.kraehe = function (o, t, d) { const n = d && d.n || 1 + (zuf() * 3 | 0), tief = zw(0.9, 1.15); for (let i = 0; i < n; i++) stimmlaut(o, t + i * zw(0.38, 0.5), 520 * tief, 430 * tief, zw(0.2, 0.28), 1, 1350, 2300, 0.5); };
  KL.huhn = function (o, t) { const n = 2 + (zuf() * 4 | 0); let a = t; for (let i = 0; i < n; i++) { const hoch = i === n - 1 && zuf() < 0.4; stimmlaut(o, a, hoch ? 520 : zw(330, 400), hoch ? 760 : zw(300, 380), hoch ? 0.2 : 0.06, 0.7, 950, 2500, 0.1); a += zw(0.13, 0.3); } };
  KL.rohrdommel = function (o, t) { const n = 3 + (zuf() * 3 | 0); for (let i = 0; i < n; i++) { const a = t + i * 1.9; rausch(o, a, 0.25, 0.07, { f: 300, f1: 200, q: 3, an: 0.15, lin: 1 }); ton(o, a + 0.3, 155, 128, 0.55, 0.6, { an: 0.08, lin: 1, nass: 0 }); ton(o, a + 0.3, 310, 256, 0.4, 0.08, { an: 0.08, lin: 1 }); } };
  KL.frosch = function (o, t) { const n = 1 + (zuf() * 3 | 0); for (let i = 0; i < n; i++) { const a = t + i * 0.5; for (let k = 0; k < 5; k++) ton(o, a + k * 0.035, 620, 520, 0.03, 0.25, { form: "square", tp: 1400, bp: 1, q: 3 }); } };
  KL.eule = function (o, t) { const f = zw(350, 400); ton(o, t, f, f * 0.96, 0.4, 0.5, { an: 0.08, lin: 1 }); ton(o, t + 0.85, f, f, 0.14, 0.4, { an: 0.04, lin: 1 }); ton(o, t + 1.08, f * 1.02, f * 0.9, 0.7, 0.55, { an: 0.1, lin: 1, fm: [0.03, 0.01] }); };
  KL.tropfen = function (o, t) { const f = zw(900, 1900); ton(o, t, f, f * 1.5, 0.06, 0.4, { an: 0.002 }); ton(o, t + 0.01, f * 2.3, f * 2.1, 0.03, 0.1, {}); };
  KL.seilschlag = function (o, t) { rausch(o, t, 0.03, 0.2, { f: 1400, q: 2 }); ton(o, t, 240, 200, 0.04, 0.2, {}); if (zuf() < 0.35) T.glocke(o, t + 0.05, 466, 1.5, 0.04, 0.5); };
  KL.klick = function (o, t, d) {
    const a = d.art || "wahl"; if (a === "ok") { ton(o, t, 640, 600, 0.03, 0.1, {}); ton(o, t + 0.06, 860, 820, 0.04, 0.09, {}); } else if (a === "zurueck") { ton(o, t, 700, 640, 0.03, 0.08, {}); ton(o, t + 0.06, 520, 480, 0.04, 0.08, {}); }
    else if (a === "auf") { rausch(o, t, 0.1, 0.06, { f: 1700, f1: 3000, q: 0.8, an: 0.03 }); ton(o, t + 0.05, 520, 500, 0.03, 0.06, {}); } else if (a === "zu") { rausch(o, t, 0.09, 0.05, { f: 2800, f1: 1500, q: 0.8, an: 0.02 }); ton(o, t + 0.06, 380, 340, 0.03, 0.07, {}); }
    else if (a === "fehler") ton(o, t, 170, 140, 0.09, 0.16, {}); else if (a === "hand") KL.handschlag(o, t); else { ton(o, t, 1050, 900, 0.022, 0.06, {}); rausch(o, t, 0.01, 0.03, { f: 3000, q: 1 }); }
  };

  // Abstand in Sekunden, damit sich häufige Geräusche nicht stapeln; Einstellungen für Ort und Gruppe
  const ABSTAND = { schritt: 0.05, treffer: 0.04, hieb: 0.05, geld: 0.15, klick: 0.03, meldung: 0.3, gegend: 3, blase: 0.1, platsch: 0.08, block: 0.05, ruf: 0.5 };
  const ORT = { glocke: { ref: 45, fern: 1 }, amboss: { ref: 22, fern: 1, gruppe: "umgebung" }, kraehe: { ref: 30, fern: 1, gruppe: "umgebung" }, rohrdommel: { ref: 60, fern: 1, gruppe: "umgebung", hall: 2 }, eule: { ref: 40, fern: 1, gruppe: "umgebung", hall: 2 }, huhn: { ref: 9, gruppe: "umgebung" }, frosch: { ref: 14, gruppe: "umgebung" },
    blase: { ref: 7, gruppe: "umgebung" }, tropfen: { ref: 7, gruppe: "umgebung" }, knarren: { ref: 9, gruppe: "umgebung" }, seilschlag: { ref: 10, gruppe: "umgebung" }, schleifstein: { ref: 11, fern: 1, gruppe: "umgebung" }, saege: { ref: 12, fern: 1, gruppe: "umgebung" }, fegen: { ref: 7, gruppe: "umgebung" }, spaten: { ref: 10, fern: 1, gruppe: "umgebung" },
    webstuhl: { ref: 7, gruppe: "umgebung" }, staken: { ref: 9, gruppe: "umgebung" }, husten: { ref: 9, fern: 1, gruppe: "umgebung" }, feder: { ref: 4 }, ruf: { ref: 14, fern: 1 }, bellen: { ref: 16, fern: 1 }, knurren: { ref: 7 }, schritt: { ref: 6 }, hufe: { ref: 14 }, faehre: { ref: 18 }, platsch: { ref: 10 }, treffer: { ref: 10 }, block: { ref: 10 }, hieb: { ref: 8 }, tuer: { ref: 8 } };
  const OHNE_ORT = { klick: 1, geld: 1, kerben: 1, holz_bricht: 1, handschlag: 1, schuld: 1, versprechen: 1, papier: 1, lernen: 1, lernpunkt: 1, regel: 1, nehmen: 1, verlieren: 1, anlegen: 1, aufgabe: 1, tagebuch: 1, gespeichert: 1, gegend: 1, meldung: 1, schlafen: 1, erwischt: 1, handel: 1, essen: 1, ausser_atem: 1, gezogen: 1, weggesteckt: 1, wasserstand: 1 };
  let letzt = {};
  T.spiele = function (name, d, w) {
    if (!T.an || !KL[name]) return false;
    try {
      const t = ac.currentTime; d = d || {}; if (ABSTAND[name] && t - (letzt[name] || -9) < ABSTAND[name]) return false; letzt[name] = t;
      const o = OHNE_ORT[name] || d.x === undefined ? P.ui : ort(d, Object.assign({}, ORT[name], w, d.laut !== undefined && name !== "schritt" ? { laut: d.laut } : null)); if (!o) return false;
      KL[name](o, t + (d.spaeter || 0), d); return true;
    } catch (e) { return false; }
  };
  T.klick = art => T.spiele("klick", { art: art });
  T.namen = () => Object.keys(KL);

  // ---- Nachrichten der Spielregeln ------------------------------------------------------------------------------------------------------------
  if (typeof SW !== "undefined" && SW.hoere) {
    const gleich = "schritt hieb treffer block umgeworfen besiegt ausser_atem tuer geld essen anlegen lernen lernpunkt regel aufgabe tagebuch schuld versprechen glocke wasserstand meldung schlafen gezogen weggesteckt nehmen verlieren erwischt handel faehre gespeichert gegend ausweichen sprung".split(" ");
    for (const n of gleich) SW.hoere(n, d => { T.spiele(n, d); });
    SW.hoere("platsch", d => T.spiele("platsch", d)); SW.hoere("lesen", d => T.spiele("papier", d));
    SW.hoere("ruft", function (d) { const W = T.W, p = W && W.leute && W.leute.find(l => l.id === d.figur); T.spiele("ruf", p ? { figur: d.figur, x: p.x, y: p.y, z: p.z } : d); });
    SW.hoere("karte", function () { umT = 0; karteNeu = true; });
  }

  // ---- Umgebung: Dauerklänge (Betten) und verstreute Einzelklänge, alles aus W abgeleitet ------------------------------------------------------
  let betten = null, umT = 0, karteNeu = true; const uhren = {}, arbeit = {}, tiere = {};
  function bett(puffer, f, ziel, rate) {                                         // Schleife -> Filter -> Regler -> Seite
    const s = ac.createBufferSource(), g = ac.createGain(), B = { g: g, f: [], v: 0 }; s.buffer = puffer; s.loop = true; if (rate) s.playbackRate.value = rate; let k = s;
    for (const x of f) { const fi = filter(x[0], x[1], x[2]); k.connect(fi); k = fi; B.f.push(fi); } g.gain.value = 0; k.connect(g); k = g;
    if (ac.createStereoPanner) { B.p = ac.createStereoPanner(); k.connect(B.p); k = B.p; } k.connect(ziel); s.start(ac.currentTime, zuf() * (puffer.duration - 0.2));
    B.setze = function (v, seite, tau) { const t = ac.currentTime; if (Math.abs(v - B.v) > 0.002 || v === 0 && B.v !== 0) { B.v = v; g.gain.setTargetAtTime(v, t, tau || 0.5); } if (B.p && seite !== undefined) B.p.pan.setTargetAtTime(seite, t, 0.4); };
    return B;
  }
  function gemurmel() {                                                          // Stimmen ohne Worte: sechs Sprecher, Silben mit wandernden Formanten
    const sr = 22050, n = sr * 10, ueber = sr, d = new Float32Array(n + ueber);
    for (let sp = 0; sp < 6; sp++) {
      const f0 = 95 + zuf() * 120; let i = Math.floor(zuf() * sr * 2), ph = 0, a1 = 0, a2 = 0, b1 = 0, b2 = 0; const v = 0.5 + zuf() * 0.5;
      while (i < d.length) {
        const silben = 3 + (zuf() * 9 | 0); let f = f0 * (1.1 + zuf() * 0.25);
        for (let s = 0; s < silben && i < d.length; s++) {
          const l = Math.floor(sr * (0.11 + zuf() * 0.14)), F1 = 300 + zuf() * 500, F2 = 900 + zuf() * 1300, r = 0.985, c1 = 2 * r * Math.cos(2 * Math.PI * F1 / sr), c2 = 2 * r * Math.cos(2 * Math.PI * F2 / sr), laut = v * (0.5 + zuf() * 0.5), zisch = zuf() < 0.3 ? 0.25 : 0.03; f *= 0.94 + zuf() * 0.09;
          for (let k = 0; k < l && i < d.length; k++, i++) { const h = Math.sin(Math.PI * k / l); ph += f / sr; if (ph > 1) ph -= 1; const q = (ph * 2 - 1) * h * h * laut + (zuf() * 2 - 1) * zisch * (k < l * 0.2 ? 1 : 0.1) * laut; const y1 = q + c1 * a1 - r * r * a2; a2 = a1; a1 = y1; const y2 = q + c2 * b1 - r * r * b2; b2 = b1; b1 = y2; d[i] += (y1 - a2) * 0.02 + (y2 - b2) * 0.012; }
          i += Math.floor(sr * zuf() * 0.05);
        }
        i += Math.floor(sr * (0.5 + zuf() * 2.6));
      }
    }
    let tp = 0, sp = 0; for (let i = 0; i < d.length; i++) { tp += (d[i] - tp) * 0.4; d[i] = tp; sp = Math.max(sp, Math.abs(tp)); }
    const m = nahtlos(d, ueber), b = ac.createBuffer(1, m, sr), z = b.getChannelData(0); for (let i = 0; i < m; i++) z[i] = d[i] * 0.8 / sp; return b;
  }
  function knistern() {                                                          // Feuer: tiefes Fauchen und verstreutes Knacken
    const sr = 22050, n = sr * 7, ueber = sr / 2, d = new Float32Array(n + ueber); let s = 0, knack = 0, tp = 0;
    for (let i = 0; i < d.length; i++) { s += (zuf() * 2 - 1 - s) * 0.02; if (zuf() < 9 / sr) knack = Math.pow(zuf(), 3) * 1.2 + 0.05; const q = (zuf() * 2 - 1) * knack; knack *= 0.9975 - zuf() * 0.004; tp += (q - tp) * 0.5; d[i] = s * 1.6 + (q - tp * 0.7); }
    const m = nahtlos(d, ueber), b = ac.createBuffer(1, m, sr); b.getChannelData(0).set(d.subarray(0, m)); return b;
  }
  function bettenBauen() {
    const B = betten = {}; B.drau = ac.createGain(); B.drauTp = filter("lowpass", 16000, 0.5); B.drau.connect(B.drauTp); B.drauTp.connect(P.umgebung.t);
    B.fluss = bett(P.braun, [["lowpass", 520, 0.6]], B.drau); B.gurgel = bett(P.weiss, [["bandpass", 1300, 0.8], ["highpass", 500, 0.7]], B.drau, 0.6);
    B.wind = bett(P.braun, [["bandpass", 420, 1.1]], B.drau, 1.7); B.schilf = bett(P.weiss, [["highpass", 3300, 0.7], ["bandpass", 5600, 0.7]], B.drau);
    B.regen = bett(P.weiss, [["highpass", 1700, 0.6], ["lowpass", 9000, 0.6]], B.drau); B.regenTief = bett(P.braun, [["bandpass", 380, 0.8]], B.drau, 1.3);
  }
  function innenBett(name) { const B = betten; if (B[name]) return B[name]; if (name === "murmel") B.murmel = bett(gemurmel(), [["lowpass", 3200, 0.5]], P.umgebung.t); else B.feuer = bett(knistern(), [["lowpass", 9000, 0.5]], P.umgebung.t); const s = ac.createGain(); s.gain.value = 0.25; B[name].g.connect(s); s.connect(P.umgebung.r); return B[name]; }
  // Wo liegt ein Innenraum draußen? (für Fluss, Regen, Wind, die man drinnen gedämpft hört)
  const RAUM_BAU = { heuboden: "gasthaus", kerbkeller: "kerbkammer", turmstube: "zollstumpf", pfandkeller: "zollstumpf" };
  function aussenOrt(W) { if (W.karte === "aussen" || typeof ORTE === "undefined") return null; const b = ORTE.bau && ORTE.bau(RAUM_BAU[W.karte] || W.karte); return b ? [b.x, b.z] : [78, 110]; }
  T.aussenOrt = aussenOrt;
  let feuerMerk = {};
  function feuerstellen(karte) {
    if (feuerMerk[karte]) return feuerMerk[karte]; const l = []; if (typeof ORTE === "undefined") return l;
    const R = karte === "aussen" ? { lichter: (ORTE.LICHTER || []).filter(e => (e.karte || "aussen") === "aussen"), dinge: (ORTE.DINGE || []).filter(e => (e.karte || "aussen") === "aussen") } : (ORTE.RAEUME && ORTE.RAEUME[karte]) || {};
    for (const e of R.lichter || []) if (/feuer|esse|kamin/.test(e.art)) l.push({ x: e.x, z: e.z, an: e.an || "immer", e: e, v: e.art === "esse" ? 0.8 : 1 });
    for (const e of R.dinge || []) if (/^(ofen|herd|kamin|esse|feuerstelle)$/.test(e.art) && !l.some(q => Math.hypot(q.x - e.x, q.z - e.z) < 1.5)) l.push({ x: e.x, z: e.z, an: "immer", e: e, v: e.art === "feuerstelle" ? 0 : 0.45, ofen: 1 });
    if (ORTE.LICHTER || ORTE.RAEUME) feuerMerk[karte] = l; return l;
  }
  function brennt(q, uhr) { if (!q.v) return false; if (q.an === "dunkel" && uhr > 6 && uhr < 20) return false; if (q.an === "abend" && (uhr < 17 || uhr >= 23)) return false; if (q.e.wenn && typeof WELT !== "undefined" && WELT.sichtbar) { try { return !!WELT.sichtbar(q.e); } catch (e) {} } return true; }
  const TAETIG = { haemmern: 1, schleifen: ["schleifstein", 1.25], saegen: ["saege", 0.95], fegen: ["fegen", 1.1], stechen: ["spaten", 2.6], weben: ["webstuhl", 1.3], staken: ["staken", 2.2], schreiben: ["feder", 3.5], husten: ["husten", 5] };
  function menschOrt(W, p) {                                                     // Ort einer Figur in der Karte, in der man gerade ist (oder null)
    const k = p.karte || "aussen"; if (k === W.karte) return [p.x, p.z, 1]; if (W.karte === "aussen" && typeof ORTE !== "undefined" && ORTE.bau) { const b = ORTE.bau(RAUM_BAU[k] || k); if (b) return [b.x, b.z, 0.55]; } return null;
  }
  function einzel(u, name, a, b, wann, wo) {                                     // verstreuter Klang: alle a..b Sekunden, wenn wann (0..1) gilt
    const w = typeof wann === "function" ? wann() : wann; if (uhren[name] === undefined) uhren[name] = zw(0, b); if (!(w > 0)) return; uhren[name] -= u.dt * w; if (uhren[name] > 0) return; uhren[name] = zw(a, b);
    const p = wo ? wo() : null; T.spiele(name, p ? { x: p[0], z: p[1], laut: p[2] } : {}, { gruppe: "umgebung" });
  }
  function ringsum(a, b) { const w = zuf() * 6.283, r = zw(a, b); return [hoerer.x + Math.cos(w) * r, hoerer.z + Math.sin(w) * r]; }
  function umgebung(W, dt) {
    const B = betten || (bettenBauen(), betten), s = W.spieler, wt = W.wetter || {}, st = W.stand || {}, uhr = st.uhr === undefined ? 12 : st.uhr, aussen = W.karte === "aussen", ao = aussen ? [s.x, s.z] : aussenOrt(W) || [78, 110], x = ao[0], z = ao[1];
    const keller = /keller/.test(W.karte), nacht = uhr >= 21.5 || uhr < 4.5, tag = uhr > 6.5 && uhr < 19, wind = klemme(wt.wind || 0, 0, 1), regen = klemme(wt.regen || 0, 0, 1), tau = karteNeu ? 0.08 : 0.5; karteNeu = false;
    T.innen = !aussen;
    // draußen/drinnen: drinnen kommt alles von draußen dumpf und leise
    let still = 1; if (W.gegner) for (const g of W.gegner) if (wesen(g) === "ausstand" && g.leben > 0 && (g.karte || W.karte) === W.karte) { const d = Math.hypot(g.x - s.x, g.z - s.z); still = Math.min(still, klemme((d - 6) / 22, 0.12, 1)); }
    B.drau.gain.setTargetAtTime((aussen ? 1 : keller ? 0.07 : 0.38) * still, ac.currentTime, tau); B.drauTp.frequency.setTargetAtTime(aussen ? 16000 : keller ? 220 : 520, ac.currentTime, tau);
    // Fluss: lauter am Ufer, tiefer bei Hochwasser, heller und dünner bei Niedrigwasser
    let fl = 0, seite = 0, arm = 0; const hoch = klemme(W.wasser || 0, -1, 1);
    if (typeof GEL !== "undefined" && GEL.flussMitte) {
      const m = GEL.flussMitte(x), d = Math.abs(z - m) - GEL.flussBreite(x), L = lage(x, m, 9); fl = 1 / (1 + Math.pow(Math.max(0, d) / 10, 1.5)); seite = aussen ? L[1] * klemme(d / 6, 0, 1) : 0;
      const da = Math.abs(z - GEL.armMitte(x)) - 2.5; arm = 0.4 / (1 + Math.pow(Math.max(0, da) / 6, 1.6)); if (arm > fl) { seite = aussen ? lage(x, GEL.armMitte(x), 9)[1] * klemme(da / 4, 0, 1) : 0; }
    }
    const strom = 0.85 + 0.15 * Math.sin(W.t * 0.37) + 0.1 * Math.sin(W.t * 0.83 + 1);
    B.fluss.setze(Math.max(fl, arm * 0.4) * (0.2 + 0.1 * hoch) * strom, seite, tau); B.gurgel.setze(Math.max(fl * fl, arm) * (0.045 - 0.012 * hoch) * (2 - strom), seite, tau);
    B.fluss.f[0].frequency.setTargetAtTime(520 - 130 * hoch, ac.currentTime, 2); B.gurgel.f[0].frequency.setTargetAtTime(1300 - 500 * hoch + 150 * Math.sin(W.t * 0.21), ac.currentTime, 1);
    // Wind in Böen, oben am Hang stärker; Schilf raschelt mit
    const boe = klemme(0.55 + 0.3 * Math.sin(W.t * 0.23 + 2 * Math.sin(W.t * 0.071)) + 0.25 * Math.sin(W.t * 0.61), 0, 1), hang = klemme(((s.y || 0) - 4) / 10, 0, 1), wv = (0.12 + wind * 0.9 + hang * 0.3) * boe;
    B.wind.setze(wv * 0.13, 0.25 * Math.sin(W.t * 0.13), tau); B.wind.f[0].frequency.setTargetAtTime(300 + 420 * boe * (0.4 + wind), ac.currentTime, 0.8);
    const moor = typeof GEL !== "undefined" && GEL.imMoor ? GEL.imMoor(x, z) : 0, ried = klemme(Math.max(moor, fl > 0.5 && x > 100 ? fl : 0, fl > 0.6 ? 0.5 : 0), 0, 1);
    B.schilf.setze(ried * klemme(wv * 1.3 - 0.08, 0, 1) * 0.05 * (0.6 + 0.4 * Math.sin(W.t * 1.7 + Math.sin(W.t * 0.9))), -0.25 * Math.sin(W.t * 0.13), tau);
    B.regen.setze(regen * 0.07, 0, tau); B.regenTief.setze(regen * (aussen ? 0.05 : 0.2), 0, tau);
    // Feuer und Ofen: das nächste, das brennt
    let fv = 0, fs = 0, ofen = 0; for (const q of feuerstellen(W.karte)) if (brennt(q, uhr)) { const L = lage(q.x, q.z, 3.2); if (L[0] * q.v > fv) { fv = L[0] * q.v; fs = L[1]; ofen = q.ofen; } }
    if (fv > 0.01 || B.feuer) { const F = innenBett("feuer"); F.setze(fv * 0.3, fs, tau); F.f[0].frequency.setTargetAtTime(ofen ? 1300 : 9000, ac.currentTime, 0.5); }
    // Stimmengemurmel: je mehr Leute im Raum, desto dichter; von draußen vor dem Gasthaus nur ein Rest
    let leute = 0; if (W.leute) for (const p of W.leute) if (p.karte === "gasthaus" && !p.drin) leute++;
    let mv = 0, ms = 0; if (W.karte === "gasthaus") mv = klemme((leute - 1) / 5, 0, 1) * 0.16; else if (W.karte === "heuboden") mv = klemme((leute - 1) / 5, 0, 1) * 0.04; else if (aussen && leute > 2 && typeof ORTE !== "undefined" && ORTE.bau) { const b = ORTE.bau("gasthaus"), L = lage(b.x, b.z - b.t / 2, 6); mv = L[0] * 0.035 * klemme((leute - 1) / 5, 0, 1); ms = L[1]; }
    T.leute = leute; if (mv > 0.001 || B.murmel) { const M = innenBett("murmel"); M.setze(mv, ms, tau); M.f[0].frequency.setTargetAtTime(aussen ? 600 : W.karte === "heuboden" ? 500 : 3200, ac.currentTime, 0.3); }
    // Arbeit der Leute im Takt ihrer Tätigkeit
    if (W.leute) for (const p of W.leute) {
      const tt = p.taetigkeit || (p.figur && p.figur.haltung), A = TAETIG[tt]; if (!A || p.drin && tt !== "haemmern") continue; const wo = menschOrt(W, p); if (!wo) continue; const d = Math.hypot(wo[0] - hoerer.x, wo[1] - hoerer.z); if (d > (tt === "haemmern" ? 130 : 45)) continue;
      const key = p.id || tt, m = arbeit[key] || (arbeit[key] = { t: zw(0, 1), n: 0, k: -1 });
      if (tt === "haemmern") {                                                 // ein voller Schlag je Runde (HAMMER_S), danach federt der Hammer leicht nach; passend zur Haltung, wenn sie ihre Zeit mitgibt
        const h = p.figur && p.figur.h, zeit = h && h.t !== undefined ? h.t : (m.t += dt), k = Math.floor(zeit / T.HAMMER_S); if (k !== m.k) { if (m.k >= 0) { const o = { x: wo[0], z: wo[1], laut: wo[2] }; T.spiele("amboss", o); letzt.amboss = 0; T.spiele("amboss", Object.assign({ leicht: 1, spaeter: 0.19 }, o)); } m.k = k; }
      } else { m.t -= dt; if (m.t <= 0) { m.t = A[1] * zw(0.9, 1.15); T.spiele(A[0], { x: wo[0], z: wo[1], laut: wo[2] }); } }
    }
    // Tiere aus W: Hühner gackern, Krähen rufen
    const u = { dt: dt };
    if (W.tiere && aussen) { let huhn = null, kraehe = null, dh = 1e9, dk = 1e9; for (const q of W.tiere) { const d = Math.hypot(q.x - s.x, q.z - s.z); if (/huhn|henne|hahn/.test(q.art) && d < dh) { dh = d; huhn = q; } if (/kraehe|rabe/.test(q.art) && d < dk) { dk = d; kraehe = q; } }
      einzel(u, "huhn", 2.5, 9, huhn && tag && dh < 40 ? 1 : 0, () => [huhn.x, huhn.z]); einzel(u, "kraehe", 9, 30, kraehe && uhr > 5.5 && uhr < 20.5 ? 1 : 0, () => [kraehe.x, kraehe.z]); }
    else if (aussen && typeof ORTE !== "undefined") { einzel(u, "huhn", 4, 14, tag && Math.hypot(x - 70, z - 126) < 45 ? 1 : 0, () => [69.6 + zw(-4, 6), 128.6 + zw(-12, 2)]); }
    if (aussen) {
      if (!W.tiere) einzel(u, "kraehe", 14, 45, uhr > 5.5 && uhr < 20.5 && regen < 0.6 ? 1 : 0, () => ringsum(25, 70));
      einzel(u, "blase", 2.5, 9, moor > 0.25 ? moor : 0, () => ringsum(3, 14)); einzel(u, "rohrdommel", 35, 100, moor > 0.2 && (uhr < 9 || uhr > 17) ? 1 : moor > 0.2 ? 0.35 : x > 120 && z > 80 ? 0.15 : 0, () => [zw(170, 250), zw(120, 200)]);
      einzel(u, "frosch", 20, 60, moor > 0.3 && uhr > 18 && uhr < 23 ? 0.6 : 0, () => ringsum(8, 25)); einzel(u, "eule", 30, 90, nacht ? 1 : 0, () => ringsum(40, 90));
      const dl = Math.hypot(x - 78, z - 81.5), f = W.faehre; einzel(u, "knarren", f && f.faehrt ? 1.2 : 5, f && f.faehrt ? 3 : 16, dl < 40 || f && f.faehrt ? 0.4 + wind + (f && f.faehrt ? 1 : 0) : 0, () => f ? [f.x, f.z, 0.8] : [78, 80, 0.8]);
      einzel(u, "seilschlag", 3, 11, Math.hypot(x - 217.6, z - 88) < 30 ? klemme(wind * 1.6 - 0.2, 0, 1) : 0, () => [217.6, 88]);
    } else {
      einzel(u, "tropfen", 1.2, 6, keller ? 1 : 0, () => ringsum(1.5, 6)); einzel(u, "knarren", 12, 40, keller ? 0.3 : 0.6 + wind, () => { const p = ringsum(2, 6); return [p[0], p[1], 0.35]; });
    }
    // Gegner: Hunde knurren, der Ochse stampft, der Ausstand atmet kalt
    if (W.gegner) for (const g of W.gegner) {
      if (!(g.leben > 0) || !g.wach) { if (tiere[g.id]) tiere[g.id].wach = 0; continue; } const a = wesen(g), d = Math.hypot(g.x - s.x, g.z - s.z); if (d > 35) continue; const m = tiere[g.id] || (tiere[g.id] = { t: 0, x: g.x, z: g.z, wach: 0 });
      const tempo = Math.hypot(g.x - m.x, g.z - m.z) / Math.max(dt, 0.01); m.x = g.x; m.z = g.z; m.t -= dt;
      if (a === "hund") { if (!m.wach) { T.spiele("knurren", { x: g.x, z: g.z }); m.t = zw(1.5, 3); } else if (m.t <= 0) { m.t = zw(2.2, 5); T.spiele(zuf() < 0.35 ? "bellen" : "knurren", { x: g.x, z: g.z }); } }
      else if (a === "ochse") { if (!m.wach) { T.spiele("schnauben", { x: g.x, z: g.z }); m.t = 1; } else if (m.t <= 0) { if (tempo > 2.5) { m.t = 0.36; letzt.hufe = 0; T.spiele("hufe", { x: g.x, z: g.z, n: 2 }); } else { m.t = zw(2, 4.5); T.spiele("schnauben", { x: g.x, z: g.z, kurz: zuf() < 0.5 }); } } }
      else if (a === "ausstand") { if (m.t <= 0) { m.t = zw(3.2, 5.5); T.spiele("atem_kalt", { x: g.x, z: g.z }); } }
      else if (a === "kneifer") { if (m.t <= 0) { m.t = zw(2.5, 6); if (tempo > 0.3) for (let i = 0; i < 4; i++) T.spiele("schritt", { x: g.x, z: g.z, boden: "fels", laut: 0.35, spaeter: i * 0.07 }), letzt.schritt = 0; } }
      m.wach = 1;
    }
  }
  T.takt = function (W, dt) {
    if (!T.an || !W) return; T.W = W;
    try {
      if (W.spieler) { richte(W); umT -= dt; if (umT <= 0) { const schritt = 0.12 - umT; umT = 0.12; umgebung(W, Math.min(schritt, 0.5)); } }
      if (typeof MUS !== "undefined") MUS.takt(W, dt);
    } catch (e) { if (T.fehler) T.fehler(e); }
  };
  return T;
})();
