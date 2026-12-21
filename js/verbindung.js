// verbindung.js — Handy-zu-Handy: WebRTC-Datenkanal im selben WLAN. Das Spiel selbst laeuft immer direkt zwischen den Handys.
// Zum Verbinden muessen die Handys einmal ihre Verbindungsdaten tauschen. Zwei Wege:
//  1. Mit Internet (Standard): vierstellige Spielnummer. Die Daten laufen verschluesselt ueber oeffentliche MQTT-Vermittler
//     (VERB.VERMITTLER), siehe "Vermittlung" unten: VERB.einladen(nummer) beim Gastgeber, VERB.mitspielen(nummer) beim Gast.
//  2. Ohne Internet: zwei QR-Codes. Gastgeber VERB.hostStart() -> Code A (QR). Gast VERB.gastAnnehmen(A) -> Code B (QR).
//     Gastgeber VERB.hostAntwort(B).
// Danach VERB.senden(obj) / VERB.aufNachricht = function (obj) {}.
// Kein Modul; globales Objekt VERB. QR-Zeichnen: qrcode.js (MIT, kazuhikoarase/qrcode-generator).

var VERB = {
  pc: null, dc: null, rolle: null, offen: false, fehler: "",
  aufNachricht: null, aufStatus: null,            // aufStatus("offen" | "zu" | "fehler")
  SPIEL: "tetris",                                // eigener Raum je Spiel (Snake setzt "snake"): dieselbe Nummer fuehrt nie ins falsche Spiel
  ICE_WARTEN: 3000,                               // ms, so lange wird auf Adressen des eigenen Geraets gewartet

  // ---- Codes: deflate + base64url, Kennung "T1." ---------------------------------------------------
  kodieren: async function (text) {
    var cs = new CompressionStream("deflate-raw"), w = cs.writable.getWriter();
    w.write(new TextEncoder().encode(text)); w.close();
    var buf = new Uint8Array(await new Response(cs.readable).arrayBuffer()), bin = "";
    for (var i = 0; i < buf.length; i++) bin += String.fromCharCode(buf[i]);
    return "T1." + btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  },
  dekodieren: async function (code) {
    code = String(code || "").trim().replace(/\s+/g, "");
    var m = code.match(/T1\.[A-Za-z0-9_\-]+/);           // auch aus einem Link (…#c=T1.…) oder umgebendem Text
    if (m) code = m[0];
    if (code.indexOf("T1.") !== 0) throw new Error("Das ist kein Spielcode.");
    var b = code.slice(3).replace(/-/g, "+").replace(/_/g, "/"); while (b.length % 4) b += "=";
    var bin = atob(b), arr = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
    var ds = new DecompressionStream("deflate-raw"), w = ds.writable.getWriter();
    w.write(arr); w.close();
    return new TextDecoder().decode(await new Response(ds.readable).arrayBuffer());
  },

  // ---- Verbindung ------------------------------------------------------------------------------
  neuePC: function () {
    this.schliessen();
    var pc = new RTCPeerConnection({ iceServers: [] });    // keine fremden Server: nur Adressen im eigenen Netz
    this.pc = pc; this.offen = false; this.fehler = "";
    pc.onconnectionstatechange = function () {
      if (pc !== VERB.pc) return;
      if (pc.connectionState === "failed") { VERB.fehler = "Verbindung fehlgeschlagen"; if (VERB.aufStatus) VERB.aufStatus("fehler"); }
      if (pc.connectionState === "disconnected" || pc.connectionState === "closed") { if (VERB.offen) { VERB.offen = false; if (VERB.aufStatus) VERB.aufStatus("zu"); } }
    };
    return pc;
  },
  kanal: function (dc) {
    var self = this; this.dc = dc;
    dc.onopen = function () { self.offen = true; self.vermittlungZu(); if (self.aufStatus) self.aufStatus("offen"); };   // Vermittlung wird nicht mehr gebraucht
    dc.onclose = function () { if (self.dc === dc && self.offen) { self.offen = false; if (self.aufStatus) self.aufStatus("zu"); } };
    dc.onmessage = function (ev) { var o; try { o = JSON.parse(ev.data); } catch (e) { return; } if (self.aufNachricht) self.aufNachricht(o); };
  },
  // Wartet, bis die eigenen Adressen gesammelt sind. Ohne fremde Server kommen sie alle fast sofort; meldet der Browser
  // "fertig" nicht von selbst, reicht eine kurze Ruhe nach der letzten Adresse (ICE_RUHE), hoechstens ICE_WARTEN.
  ICE_RUHE: 500,
  warteAufIce: function (pc) {
    return new Promise(function (ok) {
      if (pc.iceGatheringState === "complete") return ok();
      var t, ruhe, f = function () { if (pc.iceGatheringState === "complete") fertig(); };
      var neu = function (ev) { if (!ev.candidate) return; clearTimeout(ruhe); ruhe = setTimeout(fertig, VERB.ICE_RUHE); };
      var fertig = function () { pc.removeEventListener("icegatheringstatechange", f); pc.removeEventListener("icecandidate", neu); clearTimeout(t); clearTimeout(ruhe); ok(); };
      pc.addEventListener("icegatheringstatechange", f); pc.addEventListener("icecandidate", neu);
      t = setTimeout(fertig, VERB.ICE_WARTEN);
    });
  },
  // Chrome zeigt Netzadressen nur mit Kamera-Erlaubnis im Klartext; ohne sie stehen dort zufaellige ".local"-Namen,
  // die nicht jedes Netz aufloest. Deshalb einmal kurz um die Kamera bitten (wird sofort wieder freigegeben).
  kameraFreischalten: async function () {
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return false;
      var st = await navigator.mediaDevices.getUserMedia({ video: true });
      st.getTracks().forEach(function (t) { t.stop(); });
      return true;
    } catch (e) { return false; }
  },
  hostStart: async function () {
    this.rolle = "host";
    var pc = this.neuePC();
    this.kanal(pc.createDataChannel("g", { ordered: true }));
    await pc.setLocalDescription(await pc.createOffer());
    await this.warteAufIce(pc);
    return this.kodieren(JSON.stringify({ t: "o", s: pc.localDescription.sdp }));
  },
  gastAnnehmen: async function (code) {
    var o = JSON.parse(await this.dekodieren(code));
    if (o.t !== "o") throw new Error("Das ist der falsche Code (der Gastgeber muss zuerst zeigen).");
    this.rolle = "gast";
    var pc = this.neuePC();
    pc.ondatachannel = function (ev) { VERB.kanal(ev.channel); };
    await pc.setRemoteDescription({ type: "offer", sdp: o.s });
    await pc.setLocalDescription(await pc.createAnswer());
    await this.warteAufIce(pc);
    return this.kodieren(JSON.stringify({ t: "a", s: pc.localDescription.sdp }));
  },
  hostAntwort: async function (code) {
    var o = JSON.parse(await this.dekodieren(code));
    if (o.t !== "a") throw new Error("Das ist der falsche Code (der Gast muss ihn zeigen).");
    if (!this.pc || this.rolle !== "host") throw new Error("Es wurde noch kein Spiel eroeffnet.");
    await this.pc.setRemoteDescription({ type: "answer", sdp: o.s });
  },
  senden: function (obj) {
    if (this.dc && this.dc.readyState === "open") { try { this.dc.send(JSON.stringify(obj)); return true; } catch (e) {} }
    return false;
  },
  schliessen: function () {
    this.vermittlungZu();
    var pc = this.pc; this.pc = null; this.offen = false;
    try { if (this.dc) { this.dc.onclose = null; this.dc.close(); } } catch (e) {}
    try { if (pc) pc.close(); } catch (e) {}
    this.dc = null;
  },

  // QR enthaelt einen Link (…/index.html#c=Code): die normale Handy-Kamera oeffnet damit direkt das Spiel mit dem Code.
  // Ohne http(s) (Datei) bleibt es der nackte Code. Die eingebaute Kamera liest beides.
  alsLink: function (code) {
    if (!/^https?:$/.test(location.protocol)) return code;
    return location.href.split("#")[0].split("?")[0] + "#c=" + code;
  },
  codeAusLink: function (h) { var m = String(h || "").match(/[#&?]c=(T1\.[A-Za-z0-9_\-]+)/); return m ? m[1] : null; },

  // ---- QR zeigen und lesen ---------------------------------------------------------------------
  qrZeichnen: function (canvas, text, cssPx) {       // ganze Geraetepixel je Modul: scharf, ohne Unschaerfe beim Scannen
    var qr = qrcode(0, "L"); qr.addData(text); qr.make();
    var n = qr.getModuleCount(), rand = 4, dpr = window.devicePixelRatio || 1;
    var maxDev = Math.floor(Math.min(cssPx || 300, window.innerWidth * 0.78) * dpr), zoom = Math.max(2, Math.floor(maxDev / (n + 2 * rand)));
    var g = canvas.getContext("2d"), gr = (n + 2 * rand) * zoom;
    canvas.width = gr; canvas.height = gr; canvas.style.width = (gr / dpr) + "px"; canvas.style.height = (gr / dpr) + "px";
    g.fillStyle = "#fff"; g.fillRect(0, 0, gr, gr); g.fillStyle = "#000";
    for (var y = 0; y < n; y++) for (var x = 0; x < n; x++) if (qr.isDark(y, x)) g.fillRect((x + rand) * zoom, (y + rand) * zoom, zoom, zoom);
    return n;
  },
  scannerMoeglich: function () { return "BarcodeDetector" in window && !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia); },
  scanStrom: null, scanLaeuft: false,
  scannen: async function (video, aufCode) {         // liest QR-Codes mit der Kamera; aufCode(text) beim ersten Treffer
    var det = new BarcodeDetector({ formats: ["qr_code"] });
    this.scanStrom = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" }, audio: false });
    video.srcObject = this.scanStrom; video.setAttribute("playsinline", ""); await video.play();
    this.scanLaeuft = true;
    var schleife = async function () {
      if (!VERB.scanLaeuft) return;
      try { var r = await det.detect(video); if (r.length && r[0].rawValue) { aufCode(r[0].rawValue); return; } } catch (e) {}
      setTimeout(schleife, 160);
    };
    schleife();
  },
  scanStopp: function () {
    this.scanLaeuft = false;
    if (this.scanStrom) { this.scanStrom.getTracks().forEach(function (t) { t.stop(); }); this.scanStrom = null; }
  },

  // ---- Vermittlung ueber MQTT (mit Internet) -------------------------------------------------------------------------------
  // Beide Handys melden sich mit derselben Spielnummer bei oeffentlichen MQTT-Vermittlern an (Thema = Pruefsumme der Nummer)
  // und tauschen dort nur Angebot und Antwort von WebRTC aus, verschluesselt (AES-GCM) mit einem Schluessel aus der Nummer.
  // Danach wird die Vermittlung geschlossen. Ablauf: Gast "hallo" (wiederholt) -> Gastgeber "angebot" -> Gast "antwort" (wiederholt).
  // Mehrere Vermittler gleichzeitig: Faellt einer aus, reicht der andere. Fuer Tests: window.SPIELE_VERMITTLER = ["ws://…"].
  VERMITTLER: (typeof window !== "undefined" && window.SPIELE_VERMITTLER) || ["wss://broker.hivemq.com:8884/mqtt", "wss://test.mosquitto.org:8081/mqtt"],
  VERMITTLER_WARTEN: 8000,                          // ms: so lange darf das Anmelden dauern (gesperrte Ports haengen sonst lange)
  vermittlung: null,
  nummerNeu: function () { var a = new Uint32Array(1); crypto.getRandomValues(a); return String(1000 + a[0] % 9000); },
  nummerAus: function (text) {                      // "4713", "47 13" oder ein Link "…#t=4713" -> "4713"; sonst null
    var t = String(text || "").trim(), m = t.match(/[#&?]t=(\d{4})\b/);
    if (m) return m[1];
    t = t.replace(/[\s-]/g, "");
    return /^\d{4}$/.test(t) ? t : null;
  },
  nummerAlsLink: function (nummer) {
    if (!/^https?:$/.test(location.protocol)) return nummer;
    return location.href.split("#")[0].split("?")[0] + "#t=" + nummer;
  },

  // Ein MQTT-Vermittler (MQTT 3.1.1 ueber WebSocket, nur das Noetigste: verbinden, ein Thema abonnieren, senden, Ping).
  mqtt: function (url, thema, aufText, aufStatus) {
    var enc = new TextEncoder(), dec = new TextDecoder(), puffer = new Uint8Array(0), ping = null, zu = false;
    var id = "spl" + Array.from(crypto.getRandomValues(new Uint8Array(8))).map(function (b) { return (b & 15).toString(16) + (b >> 4).toString(16); }).join("").slice(0, 16);
    var self = { bereit: false, url: url };
    function laenge(n) { var b = []; do { var x = n % 128; n = Math.floor(n / 128); if (n > 0) x |= 128; b.push(x); } while (n > 0); return b; }
    function wort(s) { var u = Array.from(enc.encode(s)); return [u.length >> 8, u.length & 255].concat(u); }
    function paket(kopf, rumpf) { return new Uint8Array([kopf].concat(laenge(rumpf.length), rumpf)); }
    function schicke(p) { try { if (ws.readyState === 1) { ws.send(p); return true; } } catch (e) {} return false; }
    function status(st) { if (aufStatus) aufStatus(st, self); }
    var ws;
    try { ws = new WebSocket(url, ["mqtt"]); } catch (e) { setTimeout(function () { status("fehler"); }, 0); self.senden = function () { return false; }; self.schliessen = function () {}; return self; }
    ws.binaryType = "arraybuffer";
    ws.onopen = function () {
      // CONNECT: Protokoll "MQTT" Stufe 4, sauberer Neubeginn, Ping alle 30 s
      schicke(paket(0x10, [0, 4, 77, 81, 84, 84, 4, 2, 0, 30].concat(wort(id))));
    };
    ws.onmessage = function (ev) {
      var neu = new Uint8Array(ev.data), b = new Uint8Array(puffer.length + neu.length); b.set(puffer); b.set(neu, puffer.length); puffer = b;
      while (puffer.length >= 2) {
        var mult = 1, len = 0, i = 1, x;
        do { if (i >= puffer.length) return; x = puffer[i++]; len += (x & 127) * mult; mult *= 128; } while (x & 128);
        if (puffer.length < i + len) return;
        var art = puffer[0] >> 4, flags = puffer[0] & 15, rumpf = puffer.subarray(i, i + len);
        puffer = puffer.slice(i + len);
        if (art === 2) {                                                    // CONNACK
          if (rumpf[1] !== 0) { self.schliessen(); status("fehler"); return; }
          schicke(paket(0x82, [0, 1].concat(wort(thema), [0])));           // SUBSCRIBE, Paketnummer 1, QoS 0
        } else if (art === 9) {                                             // SUBACK
          if (rumpf[2] === 0x80) { self.schliessen(); status("fehler"); return; }
          self.bereit = true; status("bereit");
          ping = setInterval(function () { schicke(new Uint8Array([0xC0, 0])); }, 20000);
        } else if (art === 3) {                                             // PUBLISH
          var tl = (rumpf[0] << 8) | rumpf[1], p = 2 + tl + (((flags >> 1) & 3) ? 2 : 0);
          try { aufText(dec.decode(rumpf.subarray(p))); } catch (e) {}
        }
      }
    };
    ws.onerror = function () { if (!zu) { zu = true; self.bereit = false; clearInterval(ping); status("fehler"); } };
    ws.onclose = function () { if (!zu) { zu = true; self.bereit = false; clearInterval(ping); status("fehler"); } };
    self.senden = function (text) { return self.bereit && schicke(paket(0x30, wort(thema).concat(Array.from(enc.encode(text))))); };
    self.schliessen = function () {
      if (zu) return; zu = true; self.bereit = false; clearInterval(ping);
      schicke(new Uint8Array([0xE0, 0])); try { ws.close(); } catch (e) {}
    };
    return self;
  },

  // Raum zu einer Nummer: Thema und Schluessel. Die Nummer ist kurz und damit kein Tresor; die Verschluesselung haelt
  // aber Mitleser auf den oeffentlichen Vermittlern fern, und fremde Nachrichten auf dem Thema werden einfach verworfen.
  raum: async function (nummer) {
    var enc = new TextEncoder(), hex = function (b) { return Array.from(b).map(function (x) { return (x < 16 ? "0" : "") + x.toString(16); }).join(""); };
    var h = new Uint8Array(await crypto.subtle.digest("SHA-256", enc.encode("spiele-" + this.SPIEL + "|raum|" + nummer)));
    var k = new Uint8Array(await crypto.subtle.digest("SHA-256", enc.encode("spiele-" + this.SPIEL + "|schluessel|" + nummer)));
    return { thema: "spiele-p139/" + this.SPIEL + "/" + hex(h).slice(0, 24), schluessel: await crypto.subtle.importKey("raw", k.slice(0, 16), "AES-GCM", false, ["encrypt", "decrypt"]) };
  },
  // Startet die Vermittlung fuer eine Nummer. aufNachricht(obj, absender); aufStatus("bereit" | "fehler").
  vermitteln: async function (nummer, aufNachricht, aufStatus) {
    var r = await this.raum(nummer), id = Math.random().toString(36).slice(2, 10), gesehen = {}, fehler = 0, meldete = false;
    var v = { id: id, nummer: nummer, offen: true, vermittler: [] };
    var b64 = function (u) { var s = ""; for (var i = 0; i < u.length; i++) s += String.fromCharCode(u[i]); return btoa(s); };
    var aus64 = function (s) { var b = atob(s), u = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; };
    var empfang = async function (text) {
      if (!v.offen) return;
      var o; try { o = JSON.parse(text); } catch (e) { return; }
      if (!o || o.i === id || typeof o.d !== "string" || gesehen[o.d.slice(0, 16)]) return;   // eigene oder schon gesehene Nachricht
      gesehen[o.d.slice(0, 16)] = 1;
      try {
        var roh = aus64(o.d), klar = await crypto.subtle.decrypt({ name: "AES-GCM", iv: roh.slice(0, 12) }, r.schluessel, roh.slice(12));
        if (v.offen) aufNachricht(JSON.parse(new TextDecoder().decode(klar)), String(o.i));
      } catch (e) {}                                                     // falscher Schluessel: andere Nummer, nicht fuer uns
    };
    var status = function (st) {
      if (st === "bereit" && !meldete) { meldete = true; if (aufStatus) aufStatus("bereit"); if (v.aufBereit) setTimeout(v.aufBereit, 0); }
      if (st === "fehler" && ++fehler === v.vermittler.length && !meldete && aufStatus) aufStatus("fehler");
    };
    v.vermittler = this.VERMITTLER.map(function (url) { return VERB.mqtt(url, r.thema, empfang, status); });
    setTimeout(function () { if (!meldete && v.offen && fehler < v.vermittler.length) { fehler = v.vermittler.length; if (aufStatus) aufStatus("fehler"); } }, this.VERMITTLER_WARTEN);
    v.senden = async function (obj) {
      if (!v.offen) return 0;
      var iv = crypto.getRandomValues(new Uint8Array(12));
      var ct = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv: iv }, r.schluessel, new TextEncoder().encode(JSON.stringify(obj))));
      var alles = new Uint8Array(12 + ct.length); alles.set(iv); alles.set(ct, 12);
      var text = JSON.stringify({ i: id, d: b64(alles) }), n = 0;
      v.vermittler.forEach(function (m) { if (m.senden(text)) n++; });
      return n;
    };
    v.bereit = function () { return v.vermittler.some(function (m) { return m.bereit; }); };
    v.schliessen = function () { v.offen = false; v.vermittler.forEach(function (m) { m.schliessen(); }); };
    return v;
  },
  vermittlungZu: function () { if (this.vermittlung) { this.vermittlung.schliessen(); this.vermittlung = null; } clearInterval(this.wiederholT); },

  // Gastgeber: Spiel unter einer Nummer anbieten. aufStatus(text, art) meldet den Stand: art "bereit" | "gast" | "fehler".
  einladen: async function (nummer, name, aufStatus) {
    this.vermittlungZu();
    this.rolle = "host";
    var pc = this.neuePC(), self = this, gast = null, letzt = 0, angenommen = false, sdp = null;
    this.kanal(pc.createDataChannel("g", { ordered: true }));
    var v = await this.vermitteln(nummer, function (m, von) {
      if (pc !== self.pc) return;
      if (m.a === "hallo") {
        if (gast && gast !== von) return;                              // es spielt schon jemand anderer mit
        if (!gast) { gast = von; if (aufStatus) aufStatus("Dein Freund ist da. Verbinde …", "gast"); }
        if (sdp && Date.now() - letzt > 800) { letzt = Date.now(); v.senden({ a: "angebot", an: von, sdp: sdp, n: name }); }
      } else if (m.a === "antwort" && m.an === v.id && von === gast && !angenommen) {
        angenommen = true;
        pc.setRemoteDescription({ type: "answer", sdp: String(m.sdp) }).catch(function () { angenommen = false; });
      }
    }, function (st) {
      if (pc !== self.pc) return;
      if (st === "bereit" && aufStatus) aufStatus("", "bereit");
      if (st === "fehler" && aufStatus) aufStatus("Die Vermittlung ist nicht erreichbar.", "fehler");
    });
    this.vermittlung = v;
    await pc.setLocalDescription(await pc.createOffer());
    await this.warteAufIce(pc);
    sdp = pc.localDescription.sdp;
    if (gast && v.offen) { letzt = Date.now(); v.senden({ a: "angebot", an: gast, sdp: sdp, n: name }); }
    return v;
  },
  // Gast: mit einer Nummer beitreten. Rueckgabe: Promise, die mit dem Namen des Gastgebers aufgeht, sobald Angebot und Antwort
  // getauscht sind (der Kanal oeffnet sich kurz danach und meldet sich ueber aufStatus("offen")). Fehler mit Text.
  mitspielen: function (nummer, aufStatus) {
    var self = this;
    this.vermittlungZu();
    this.rolle = "gast";
    var pc = this.neuePC();
    pc.ondatachannel = function (ev) { VERB.kanal(ev.channel); };
    return new Promise(function (ok, nein) {
      var host = null, antwort = null, versuche = 0, fertig = false, gemeldet = false;
      var ende = function (fehler) {
        if (fertig) return; fertig = true; clearInterval(self.wiederholT);
        if (!fehler) return;
        self.vermittlungZu();
        if (gemeldet) { if (aufStatus) aufStatus(fehler, "fehler"); } else nein(new Error(fehler));
      };
      self.vermitteln(nummer, function (m, von) {
        if (pc !== self.pc || m.a !== "angebot" || m.an !== self.vermittlung.id || host) return;
        host = von;
        if (aufStatus) aufStatus("Gefunden. Verbinde …");
        pc.setRemoteDescription({ type: "offer", sdp: String(m.sdp) })
          .then(function () { return pc.createAnswer(); })
          .then(function (a) { return pc.setLocalDescription(a); })
          .then(function () { return self.warteAufIce(pc); })
          .then(function () { antwort = pc.localDescription.sdp; gemeldet = true; ok(String(m.n || "")); if (self.vermittlung && self.vermittlung.aufBereit) self.vermittlung.aufBereit(); })
          .catch(function (e) { ende("Verbinden ging nicht: " + (e && e.message || e)); });
      }, function (st) {
        if (st === "fehler") ende("Die Vermittlung ist nicht erreichbar (kein Internet oder gesperrt). Dann mit zwei QR-Codes: Dein Freund tippt auf „Kein Internet? Mit zwei QR-Codes verbinden“, du hier unten auf „Kein Internet? Code einlesen“.");
      }).then(function (v) {
        if (fertig) { v.schliessen(); return; }
        self.vermittlung = v;
        // Hallo wiederholen, bis der Gastgeber antwortet; danach die Antwort wiederholen, bis der Kanal offen ist.
        var takt = function () {
          if (pc !== self.pc || self.offen) { ende(); return; }
          if (!v.bereit()) return;                                          // Frist fuer das Anmelden: siehe VERMITTLER_WARTEN
          versuche++;
          if (!host) {
            if (versuche > 16) { ende("Kein Spiel mit der Nummer " + nummer + " gefunden. Stimmt die Nummer? Zeigt das andere Handy noch die Einladung?"); return; }
            v.senden({ a: "hallo" });
          } else if (antwort) {
            if (versuche > 50) { ende("Die Handys finden sich nicht. Sind beide im selben WLAN?"); return; }
            v.senden({ a: "antwort", an: host, sdp: antwort });
          }
        };
        self.wiederholT = setInterval(takt, 1200);
        v.aufBereit = takt;
      }).catch(function (e) { ende("Vermittlung ging nicht: " + (e && e.message || e)); });
    });
  }
};
