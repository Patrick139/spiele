// stimme.js — Sprachausgabe mit der Handystimme (speechSynthesis) und kleine Toene (WebAudio). Kein Modul; globale Objekte STIMME und TOENE.
// Die Handystimme liest Woerter gut vor; einzelne Laute ("mmm") kann sie nicht, deshalb sagen die Spiele Buchstabennamen ("Emm").

var STIMME = {
  an: typeof window.speechSynthesis !== "undefined" && typeof window.SpeechSynthesisUtterance !== "undefined",
  stimmen: [],
  geladen: false,
  aufGeladen: null,                                   // Rueckruf, sobald die Liste der Stimmen da ist
  TEMPO: 0.88, HOEHE: 1.08,                           // etwas langsamer und heller als normal
  wahl: { de: "", en: "" },                           // in den Einstellungen gewaehlte Stimme je Sprache (voiceURI); leer = automatisch

  init: function () {
    if (!this.an) return;
    var self = this;
    var laden = function () {
      var v = speechSynthesis.getVoices() || [];
      if (v.length) { self.stimmen = v; self.geladen = true; if (self.aufGeladen) self.aufGeladen(); }
    };
    laden();
    try { speechSynthesis.addEventListener("voiceschanged", laden); } catch (e) { speechSynthesis.onvoiceschanged = laden; }
  },
  // Alle Stimmen einer Sprache (fuer die Auswahl in den Einstellungen)
  liste: function (spr) {
    return this.stimmen.filter(function (v) { return String(v.lang || "").replace("_", "-").toLowerCase().indexOf(spr) === 0; });
  },
  // Stimme fuer "de", "en" oder "ko": die gewaehlte, sonst zuerst oesterreichisch bzw. britisch, dann deutsch bzw. amerikanisch, dann irgendeine passende
  waehle: function (spr) {
    var wunsch = { en: ["en-gb", "en-us", "en"], ko: ["ko-kr", "ko"] }[spr] || ["de-at", "de-de", "de"], v = this.stimmen, gew = this.wahl[spr];
    if (gew) for (var g = 0; g < v.length; g++) if (v[g].voiceURI === gew) return v[g];
    for (var w = 0; w < wunsch.length; w++) {
      for (var i = 0; i < v.length; i++) {
        var l = String(v[i].lang || "").replace("_", "-").toLowerCase();
        if (wunsch[w].length === 2 ? l.indexOf(wunsch[w]) === 0 : l === wunsch[w]) return v[i];
      }
    }
    return null;
  },
  hatStimme: function (spr) { return this.an && (!this.geladen || !!this.waehle(spr)); },

  // Sagt den Text; das Versprechen erfuellt sich am Ende der Ansage oder spaetestens nach einer geschaetzten Sprechdauer.
  // beiWort (optional) wird mit der Stelle im Text gerufen, sobald ein Wort drankommt; nicht jedes Geraet meldet das.
  sag: function (text, spr, beiWort) {
    var self = this;
    return new Promise(function (ok) {
      var fertig = false, t;
      var ende = function () { if (fertig) return; fertig = true; clearTimeout(t); ok(); };
      t = setTimeout(ende, 1200 + String(text).length * 95);
      if (!self.an) return;
      try {
        speechSynthesis.cancel();
        var u = new SpeechSynthesisUtterance(String(text)), v = self.waehle(spr);
        u.lang = v ? v.lang : ({ en: "en-GB", ko: "ko-KR" }[spr] || "de-DE");
        if (v) u.voice = v;
        u.rate = self.TEMPO; u.pitch = self.HOEHE;
        u.onend = ende; u.onerror = ende;
        if (beiWort) u.onboundary = function (e) { if (!fertig && (!e.name || e.name === "word")) beiWort(e.charIndex); };
        setTimeout(function () { try { speechSynthesis.speak(u); } catch (e) { ende(); } }, 40);   // Android verschluckt sonst manchmal die Ansage direkt nach cancel()
      } catch (e) { ende(); }
    });
  },
  // Spielt eine Aufnahme ab (koreanische Bücher, weil viele Geräte keine koreanische Stimme haben); lässt sie sich nicht laden, sagt die Handystimme den Text.
  // beiWort wird wie bei sag() gerufen; die Stelle ist aus der Spielzeit geschätzt (Silben sind im Koreanischen ungefähr gleich lang).
  audio: null, nr: 0,
  spiele: function (datei, text, spr, beiWort) {
    var self = this, a, nr;
    this.still(); nr = this.nr;
    return new Promise(function (ok) {
      var fertig = false, ersetzt = false, takt = 0, wache, gewicht = [], summe = 0, alt = -1;
      for (var i = 0; i < text.length; i++) { summe += /[가-힣]/.test(text.charAt(i)) ? 1 : /[.,!?…]/.test(text.charAt(i)) ? 0.7 : 0.15; gewicht.push(summe); }
      var dauer = function () { return isFinite(a.duration) && a.duration > 0 ? a.duration : 0.5 + 0.2 * summe; };     // manche Server nennen die Länge erst, wenn alles geladen ist
      var ende = function () { if (fertig) return; fertig = true; clearInterval(takt); clearTimeout(wache); ok(); };
      var ersatz = function () { if (fertig || ersetzt) return; ersetzt = true; clearInterval(takt); clearTimeout(wache); if (nr !== self.nr) { ende(); return; } self.sag(text, spr, beiWort).then(ende); };
      try {
        a = self.audio = self.audio || new Audio();                                  // immer dasselbe Element: Am iPhone darf nur weiterspielen, was ein Antippen gestartet hat
        a.onended = ende; a.onerror = ersatz; a.src = datei;
        wache = setTimeout(ersatz, 6000);                                            // Netz hängt: nicht stumm bleiben
        a.onplaying = function () { clearTimeout(wache); wache = setTimeout(ende, 2500 + 1000 * dauer()); };
        if (beiWort) {
          takt = setInterval(function () {
            if (nr !== self.nr) { ende(); return; }
            var t = Math.max(0, Math.min(1, (a.currentTime - 0.05) / Math.max(0.1, dauer() - 0.12))) * summe, k = 0;
            while (k < gewicht.length - 1 && gewicht[k] <= t) k++;
            if (k !== alt && !a.paused) { alt = k; beiWort(k); }
          }, 60);
        }
        var p = a.play(); if (p && p.catch) p.catch(function (e) { if (e && e.name === "AbortError") ende(); else ersatz(); });
      } catch (e) { ersatz(); }
    });
  },
  still: function () { this.nr++; try { if (this.an) speechSynthesis.cancel(); } catch (e) {} try { if (this.audio) this.audio.pause(); } catch (e2) {} }
};

var TOENE = {
  ctx: null,
  start: function () {
    if (!this.ctx) { try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { this.ctx = null; } }
    if (this.ctx && this.ctx.state === "suspended") { try { this.ctx.resume(); } catch (e) {} }
  },
  ton: function (f, dauer, typ, laut, fEnde, verz) {
    var c = this.ctx;
    if (!c) return;
    try {
      var t = c.currentTime + (verz || 0), o = c.createOscillator(), g = c.createGain();
      o.type = typ || "sine"; o.frequency.setValueAtTime(f, t);
      if (fEnde) o.frequency.exponentialRampToValueAtTime(fEnde, t + dauer);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(laut || 0.15, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + dauer);
      o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + dauer + 0.05);
    } catch (e) {}
  },
  tipp: function () { this.ton(880, 0.06, "sine", 0.07); },
  richtig: function () { this.ton(660, 0.14, "sine", 0.16); this.ton(990, 0.22, "sine", 0.16, null, 0.11); },
  falsch: function () { this.ton(260, 0.2, "triangle", 0.12, 190); },
  weg: function () { this.ton(330, 0.1, "triangle", 0.06, 280); },
  strich: function () { this.ton(740, 0.08, "triangle", 0.1, 1100); },
  tick: function () { this.ton(2400, 0.018, "square", 0.025); },
  pling: function (i) { var f = [523, 587, 659, 784, 880, 1046, 1175, 1318, 1568][Math.min(8, i || 0)]; this.ton(f, 0.16, "sine", 0.14); this.ton(f * 2, 0.1, "sine", 0.04, null, 0.02); },
  rauschen: function (dauer, laut, filterF, verz, q) {            // gefiltertes Rauschen (fuer Mampfen)
    var c = this.ctx;
    if (!c) return;
    try {
      var n = Math.ceil(c.sampleRate * dauer), buf = c.createBuffer(1, n, c.sampleRate), d = buf.getChannelData(0);
      for (var i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
      var src = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), t = c.currentTime + (verz || 0);
      src.buffer = buf; f.type = "bandpass"; f.frequency.value = filterF || 900; f.Q.value = q || 1.2;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(laut || 0.3, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dauer);
      src.connect(f); f.connect(g); g.connect(c.destination); src.start(t); src.stop(t + dauer + 0.02);
    } catch (e) {}
  },
  mampf: function () { for (var i = 0; i < 3; i++) this.rauschen(0.07, 0.35, 700 + i * 150, i * 0.13, 1.5); },
  ruelps: function () {                                            // tiefer, wackelnder Ton durch einen Tiefpass
    var c = this.ctx;
    if (!c) return;
    try {
      var t = c.currentTime, o = c.createOscillator(), lfo = c.createOscillator(), lg = c.createGain(), f = c.createBiquadFilter(), g = c.createGain();
      o.type = "sawtooth"; o.frequency.setValueAtTime(105, t); o.frequency.linearRampToValueAtTime(70, t + 0.55);
      lfo.frequency.value = 23; lg.gain.value = 28; lfo.connect(lg); lg.connect(o.frequency);
      f.type = "lowpass"; f.frequency.value = 650;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.35, t + 0.04); g.gain.setValueAtTime(0.3, t + 0.35); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.6);
      o.connect(f); f.connect(g); g.connect(c.destination); o.start(t); lfo.start(t); o.stop(t + 0.65); lfo.stop(t + 0.65);
    } catch (e) {}
  },
  hae: function () { this.ton(300, 0.12, "triangle", 0.12, 420); this.ton(420, 0.18, "triangle", 0.1, 300, 0.13); },
  kichern: function () { for (var i = 0; i < 4; i++) this.ton(950 + i * 70, 0.07, "sine", 0.07, 1150 + i * 70, i * 0.09); },
  gaehn: function () { this.ton(430, 1.0, "sine", 0.07, 190); this.rauschen(0.9, 0.06, 500, 0.05, 0.7); },
  hatschi: function () { this.ton(480, 0.3, "sine", 0.05, 950); this.rauschen(0.2, 0.45, 2600, 0.32, 0.8); },
  schreck: function () { this.ton(520, 0.16, "square", 0.04, 1300); },
  stufe: function () { var self = this; [659, 784, 988, 1318].forEach(function (f, i) { self.ton(f, 0.16, "sine", 0.13, null, i * 0.08); }); },
  geschafft: function () { var self = this; [523, 659, 784, 1046].forEach(function (f, i) { self.ton(f, 0.26, "triangle", 0.16, null, i * 0.12); }); this.ton(1318, 0.6, "sine", 0.12, null, 0.5); }
};
