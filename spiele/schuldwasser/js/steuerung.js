// steuerung.js — Eingabe von allen Geräten an einer Stelle: Tastatur und Maus, Finger (Querformat, Knöpfe im Bild) und
// Controller (DualSense, Xbox … über die Gamepad-Schnittstelle des Browsers). Setzt kern.js (SW) voraus; UI und W werden erst
// zur Laufzeit gebraucht. Schnittstelle: STEU.start(), STEU.takt(dt) einmal je Bild, STEU.eingabe(gier) → Eingabeobjekt für
// WELT.schritt, STEU.umsehen() → { gier, nick, zoom } seit dem letzten Bild, STEU.modus = "maus|touch|pad",
// STEU.einst (Einstellungen, Speicher „schuldwasser_einst“), STEU.stelle(k, v), STEU.stoss(stark, schwach, ms).
"use strict";
var STEU = (function () {
  const S = { modus: "maus", pad: null, ps: true, lx: 0, ly: 0, rx: 0, ry: 0, block: false, rennt: false, ohneFang: false };
  const TOTZONE = 0.22, HALT = 0.3;                                    // HALT: so lange gedrückt = schwerer Schlag (Sekunden)
  const $ = id => document.getElementById(id), jetzt = () => performance.now();
  const T = {};                                                        // gehaltene Tasten nach e.code
  let P = {};                                                          // einmalige Befehle: angriff, schwer, weg, handeln, ziehen, zielwechsel
  let dGier = 0, dNick = 0, dZoom = 0;                                 // Umsehen seit dem letzten Abholen
  let schlagSeit = 0, rechts = false, fangZeit = 0, lockWeg = 0;
  const ui = () => typeof UI !== "undefined" ? UI : null, welt = () => typeof W !== "undefined" && W ? W : null;
  const zu = () => { const u = ui(); return !u || u.offen(); };          // Menü, Gespräch, Titel: die Welt bekommt keine Eingabe

  // ---- Einstellungen (eigener Speicherplatz, unabhängig vom Spielstand) ---------------------------------------------------------------
  S.einst = { maus: 1, stock: 1, umkehren: false, nachziehen: true, ruettel: true, grafik: "auto", musik: 0.7, umgebung: 0.8, geraeusche: 0.8, schrift: "normal", wegweiser: true };
  try { const e = JSON.parse(localStorage.getItem("schuldwasser_einst")); if (e && typeof e === "object") for (const k in S.einst) if (typeof e[k] === typeof S.einst[k]) S.einst[k] = e[k]; } catch (e) {}
  S.stelle = function (k, v) { S.einst[k] = v; try { localStorage.setItem("schuldwasser_einst", JSON.stringify(S.einst)); } catch (e) {} SW.sende("einst", { k: k, v: v }); };

  S.setze = function (m) { if (S.modus === m) return; S.modus = m; document.body.dataset.modus = m; if (m !== "maus") { schlagSeit = 0; rechts = false; if (m === "touch") S.block = false; } };
  S.touchGeraet = function () { return matchMedia("(pointer: coarse)").matches || navigator.maxTouchPoints > 1 && !matchMedia("(pointer: fine)").matches; };
  S.druecke = function (was) { P[was] = true; };                         // für Knöpfe der Oberfläche und Prüfungen
  // Kampf: wache Gegner auf dieser Karte. Danach richtet sich, was das Kreuz tut und welche Knöpfe der Finger sieht.
  S.gefahr = function () { const w = welt(); return !!w && !!w.gegner && w.gegner.some(g => g.wach && g.leben > 0 && (g.karte === undefined || g.karte === w.karte)); };

  // ---- Das Eingabeobjekt für die Regeln: Laufrichtung in Weltachsen ----------------------------------------------------------------------
  // gier = Blickrichtung der Kamera wie „blick“ (0 = Osten, PI/2 = Süden). Vorwärts ist von der Kamera weg.
  S.eingabe = function (gier) {
    const e = { x: 0, z: 0, rennen: false, angriff: false, schwer: false, block: false, weg: false, handeln: false, ziehen: false, zielwechsel: false };
    if (zu()) { P = {}; return e; }
    let r = (T.KeyD || T.ArrowRight ? 1 : 0) - (T.KeyA || T.ArrowLeft ? 1 : 0), v = (T.KeyW || T.ArrowUp ? 1 : 0) - (T.KeyS || T.ArrowDown ? 1 : 0);
    if (r || v) { const l = Math.hypot(r, v); r /= l; v /= l; e.rennen = !!(T.ShiftLeft || T.ShiftRight); }
    else { const l = Math.hypot(S.lx, S.ly); if (l > 0.05) { const k = l > 0.82 ? 1 : Math.max(0.3, l); r = S.lx / l * k; v = -S.ly / l * k; e.rennen = S.rennt; } }
    const g = gier || 0, c = Math.cos(g), s = Math.sin(g); e.x = v * c - r * s; e.z = v * s + r * c;
    e.angriff = !!P.angriff; e.schwer = !!P.schwer; e.block = S.block; e.weg = !!P.weg; e.handeln = !!P.handeln; e.ziehen = !!P.ziehen; e.zielwechsel = !!P.zielwechsel; P = {};
    return e;
  };
  // Umsehen: gier > 0 dreht nach rechts (im Uhrzeigersinn von oben), nick > 0 senkt den Blick, zoom > 0 = weiter weg (Stufen)
  S.umsehen = function () { const u = { gier: dGier, nick: S.einst.umkehren ? -dNick : dNick, zoom: dZoom, folgen: !!S.einst.nachziehen }; dGier = dNick = dZoom = 0; if (zu()) u.gier = u.nick = u.zoom = 0; return u; };
  function dreh(dx, dy, k) { dGier += dx * k * S.einst[S.modus === "maus" ? "maus" : "stock"]; dNick += dy * k * S.einst[S.modus === "maus" ? "maus" : "stock"]; }

  // ---- Tastatur ---------------------------------------------------------------------------------------------------------------------------
  const MENUE = { KeyI: "beutel", KeyJ: "tagebuch", KeyK: "koennen", KeyM: "karte" }, PFEIL = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1], KeyA: [-1, 0], KeyD: [1, 0], KeyW: [0, -1], KeyS: [0, 1] };
  function tasteAb(e) {
    if (e.key === "AudioVolumeUp" || e.key === "AudioVolumeDown" || e.metaKey) return; const u = ui(), c = e.code; if (!e.repeat) S.setze("maus"); if (!u) return;
    const feld = e.target && /^(INPUT|TEXTAREA)$/.test(e.target.tagName);
    if (feld) { if (c === "Escape") { e.target.blur(); u.zurueck(); } else if (c === "Enter" || c === "ArrowDown") { e.preventDefault(); e.target.blur(); u.nav(0, 1); } return; }   // im Namensfeld wird geschrieben
    if (u.offen()) {
      if (PFEIL[c]) { e.preventDefault(); u.nav(PFEIL[c][0], PFEIL[c][1]); }
      else if (c === "Enter" || c === "Space" || c === "KeyE" || c === "NumpadEnter") { e.preventDefault(); if (!e.repeat) u.ok(); }
      else if (c === "Escape") { if (!e.repeat && jetzt() - lockWeg > 250) u.zurueck(); }
      else if (c === "Tab") { e.preventDefault(); if (!e.repeat) u.blaettern(e.shiftKey ? -1 : 1); }
      else if (c === "KeyX" && !e.repeat) u.neben();
      else if (/^(Digit|Numpad)[1-9]$/.test(c) && !e.repeat) u.ziffer(+c.slice(-1));
      else if (MENUE[c] && !e.repeat) u.kurz(MENUE[c]);
      else if (c === "KeyP" && !e.repeat) u.kurz("pause");
      else if (c === "PageDown" || c === "PageUp") u.rollen(c === "PageDown" ? 160 : -160);
      return;
    }
    if (c === "Tab" || c === "Space" || c.slice(0, 5) === "Arrow") e.preventDefault(); T[c] = true; if (e.repeat) return;
    if (c === "Space") P.weg = true; else if (c === "KeyE" || c === "Enter") P.handeln = true; else if (c === "KeyQ") P.ziehen = true; else if (c === "Tab") P.zielwechsel = true;
    else if (c === "KeyH") u.kraut(); else if (MENUE[c]) u.kurz(MENUE[c]); else if (c === "Escape" || c === "KeyP") { if (jetzt() - lockWeg > 250) u.kurz("pause"); }
  }
  function loslassen() { for (const t in T) delete T[t]; schlagSeit = 0; rechts = false; S.block = false; S.lx = S.ly = S.rx = S.ry = 0; S.rennt = false; }

  // ---- Maus: Klick fängt den Zeiger, Bewegung dreht die Kamera; ohne Fang zieht die rechte Taste --------------------------------------------
  S.zeigerFangen = function (an) {
    const c = $("welt"); try { if (an) { if (document.pointerLockElement === c || S.ohneFang || !c.requestPointerLock) return; fangZeit = jetzt(); const p = c.requestPointerLock(); if (p && p.catch) p.catch(() => { S.ohneFang = true; }); } else if (document.pointerLockElement) document.exitPointerLock(); } catch (e) { S.ohneFang = true; }
  };
  function mausBauen() {
    const c = $("welt");
    c.addEventListener("mousedown", e => {
      if (S.touchZeit || zu()) return; S.setze("maus");
      if (e.button === 0) { if (!document.pointerLockElement && !S.ohneFang && c.requestPointerLock) { S.zeigerFangen(true); return; } if (e.ctrlKey) P.schwer = true; else schlagSeit = jetzt(); }   // der Klick, der den Zeiger fängt, schlägt nicht
      else if (e.button === 2) { rechts = true; S.block = true; }
    });
    window.addEventListener("mouseup", e => { if (e.button === 0) { if (schlagSeit && !zu()) P.angriff = true; schlagSeit = 0; } else if (e.button === 2) { rechts = false; if (S.modus === "maus") S.block = false; } });
    document.addEventListener("mousemove", e => { if (Math.abs(e.movementX) + Math.abs(e.movementY) > 2 && !S.touchZeit) S.setze("maus"); if (S.modus !== "maus" || zu()) return; if (document.pointerLockElement === c || rechts) dreh(e.movementX || 0, e.movementY || 0, 0.0026); });
    c.addEventListener("wheel", e => { if (!zu()) { e.preventDefault(); dZoom += Math.sign(e.deltaY); } }, { passive: false });
    c.addEventListener("contextmenu", e => e.preventDefault());
    document.addEventListener("pointerlockerror", () => { S.ohneFang = true; });
    // Esc gibt den Zeiger frei (der Browser behält die Taste für sich): gleich Pause
    document.addEventListener("pointerlockchange", () => { if (!document.pointerLockElement) { lockWeg = jetzt(); rechts = false; if (S.modus === "maus") S.block = false; schlagSeit = 0; const u = ui(); if (u && !u.offen()) u.pauseAuf(); } });
    setInterval(() => { if (fangZeit && jetzt() - fangZeit > 600) { if (!document.pointerLockElement) S.ohneFang = true; fangZeit = 0; } }, 300);   // Fang verweigert (z. B. im eingebetteten Fenster): dann schlägt der Klick sofort
  }

  // ---- Finger: links der Stock an der Stelle, wo der Daumen aufsetzt; rechts wischen = umsehen; Knöpfe -----------------------------------------
  function touchBauen() {
    const feld = $("stockfeld"), stock = $("stock"), knauf = $("knauf"), blick = $("blickfeld"); let id = null, x0 = 0, y0 = 0; const R = 52;
    const fingerAn = e => { if (e.pointerType === "mouse") return; S.touchZeit = jetzt(); clearTimeout(S.touchAus); S.touchAus = setTimeout(() => { S.touchZeit = 0; }, 900); S.setze("touch"); };
    window.addEventListener("pointerdown", fingerAn, true);
    feld.addEventListener("pointerdown", e => { if (id !== null || e.pointerType === "mouse") return; e.preventDefault(); id = e.pointerId; try { feld.setPointerCapture(id); } catch (f) {} x0 = e.clientX; y0 = e.clientY; const r = feld.getBoundingClientRect(); stock.style.left = Math.max(R + 8, x0 - r.left) + "px"; stock.style.top = Math.min(r.height - R - 8, Math.max(R + 8, y0 - r.top)) + "px"; stock.classList.add("an"); });
    feld.addEventListener("pointermove", e => {
      if (e.pointerId !== id) return; let dx = e.clientX - x0, dy = e.clientY - y0; const l = Math.hypot(dx, dy); if (l > R * 1.7) { x0 += dx / l * (l - R * 1.7); y0 += dy / l * (l - R * 1.7); dx = e.clientX - x0; dy = e.clientY - y0; }
      const m = Math.hypot(dx, dy), k = Math.min(1, m / R); S.lx = m < 7 ? 0 : dx / m * k; S.ly = m < 7 ? 0 : dy / m * k; S.rennt = m > R * 1.22; stock.classList.toggle("rennt", S.rennt);                // über den Rand hinaus = rennen
      const z = Math.min(m, R * 1.25) / (m || 1); knauf.style.transform = "translate(" + (dx * z).toFixed(1) + "px," + (dy * z).toFixed(1) + "px)";
    });
    const los = e => { if (e.pointerId !== id) return; id = null; S.lx = S.ly = 0; S.rennt = false; knauf.style.transform = ""; stock.classList.remove("an", "rennt"); stock.style.left = stock.style.top = ""; }; feld.addEventListener("pointerup", los); feld.addEventListener("pointercancel", los); feld.addEventListener("lostpointercapture", los);
    // rechte Bildhälfte frei wischen: umsehen
    let rid = null, rx0 = 0, ry0 = 0; blick.addEventListener("pointerdown", e => { if (e.pointerType === "mouse" || rid !== null) return; rid = e.pointerId; rx0 = e.clientX; ry0 = e.clientY; try { blick.setPointerCapture(rid); } catch (f) {} });
    blick.addEventListener("pointermove", e => { if (e.pointerId !== rid) return; dreh(e.clientX - rx0, e.clientY - ry0, 0.0058); rx0 = e.clientX; ry0 = e.clientY; }); const rl = e => { if (e.pointerId === rid) rid = null; }; blick.addEventListener("pointerup", rl); blick.addEventListener("pointercancel", rl); blick.addEventListener("lostpointercapture", rl);
    // Knöpfe: drücken wirkt sofort; Schlag kurz = Schlag, halten = schwerer Schlag; wer auf Schlag oder Blocken zieht, sieht sich dabei um
    document.querySelectorAll("#knoepfe [data-k]").forEach(b => {
      const k = b.dataset.k; let bid = null, bx = 0, by = 0, zeit = null;
      b.addEventListener("pointerdown", e => {
        e.preventDefault(); e.stopPropagation(); if (bid !== null) return; bid = e.pointerId; try { b.setPointerCapture(bid); } catch (f) {} bx = e.clientX; by = e.clientY; b.classList.add("an"); S.ruettel(8);
        if (k === "schlag") { clearTimeout(zeit); zeit = setTimeout(() => { zeit = null; if (bid !== null) { P.schwer = true; S.ruettel(18); b.classList.add("schwer"); } }, HALT * 1000); }
        else if (k === "block") S.block = true; else if (k === "kraut") { const u = ui(); if (u) u.kraut(); } else P[k] = true;
      });
      b.addEventListener("pointermove", e => { if (e.pointerId !== bid || (k !== "schlag" && k !== "block")) return; dreh(e.clientX - bx, e.clientY - by, 0.0058); bx = e.clientX; by = e.clientY; });
      const auf = (e, ok) => { if (e.pointerId !== bid) return; bid = null; b.classList.remove("an", "schwer"); if (k === "schlag") { if (zeit) { clearTimeout(zeit); zeit = null; if (ok) P.angriff = true; } } else if (k === "block") S.block = false; };
      b.addEventListener("pointerup", e => auf(e, true)); b.addEventListener("pointercancel", e => auf(e, false)); b.addEventListener("lostpointercapture", e => auf(e, false)); b.addEventListener("contextmenu", e => e.preventDefault());
    });
  }

  // ---- Controller ------------------------------------------------------------------------------------------------------------------------------
  // Browser mit fertiger Zuordnung melden mapping "standard". Ältere Firefox-Fassungen (vor 153) reichen beim DualSense unter Linux
  // die Kernel-Reihenfolge durch: dann hier umordnen (Kreuz, Kreis, Dreieck, Viereck …; Achsen 2/5 = Trigger, 3/4 = rechter Stock, 6/7 = Steuerkreuz).
  const alt = {}; let wiederX = 0, wiederY = 0, wiederT = 0;
  function lesen(p) {
    const roh = p.mapping !== "standard" && p.axes.length >= 8, B = i => { const b = p.buttons[i]; return !!b && (b.pressed || b.value > 0.4); }, A = i => p.axes[i] || 0, t = (x, y) => { const l = Math.hypot(x, y); if (l < TOTZONE) return [0, 0]; const k = Math.min(1, (l - TOTZONE) / (0.95 - TOTZONE)) / l; return [x * k, y * k]; };
    if (roh) return { l: t(A(0), A(1)), r: t(A(3), A(4)), kreuz: B(0), kreis: B(1), dreieck: B(2), viereck: B(3), l1: B(4), r1: B(5), l2: B(6) || A(2) > 0.2, r2: B(7) || A(5) > 0.2, share: B(8), options: B(9), l3: B(11), r3: B(12), hoch: A(7) < -0.5, runter: A(7) > 0.5, links: A(6) < -0.5, rechts: A(6) > 0.5, touch: B(13) };
    return { l: t(A(0), A(1)), r: t(A(2), A(3)), kreuz: B(0), kreis: B(1), viereck: B(2), dreieck: B(3), l1: B(4), r1: B(5), l2: B(6), r2: B(7), share: B(8), options: B(9), l3: B(10), r3: B(11), hoch: B(12), runter: B(13), links: B(14), rechts: B(15), touch: B(17) };
  }
  function padTakt(dt) {
    const u = ui(); let p = null; try { const l = navigator.getGamepads ? navigator.getGamepads() : []; for (const g of l) if (g && g.connected && g.buttons.length >= 10 && (!p || g.timestamp > p.timestamp)) p = g; } catch (e) {}
    if (!p) { if (S.pad) { S.pad = null; S.lx = S.ly = S.rx = S.ry = 0; S.rennt = false; if (S.modus === "pad") { S.block = false; if (u) { u.meldung("Controller getrennt", "geraet"); u.pauseAuf(); } S.setze(S.touchGeraet() ? "touch" : "maus"); } } return; }
    if (!S.pad) { S.ps = /dualsense|dualshock|054c|sony|playstation|wireless controller/i.test(p.id); if (u) u.meldung((S.ps ? (/dualsense|0ce6|0df2/i.test(p.id) ? "DualSense" : "PlayStation-Controller") : "Controller") + " verbunden", "geraet"); document.body.dataset.pad = S.ps ? "ps" : "xbox"; } S.pad = p;
    const e = lesen(p), neu = k => e[k] && !alt[k], aktiv = Object.keys(e).some(k => (k === "l" || k === "r" ? Math.hypot(e[k][0], e[k][1]) > 0.3 : e[k] && !alt[k])); if (aktiv) S.setze("pad");
    if (S.modus === "pad" && u) {
      if (u.offen()) {                                       // Menüs und Gespräche: Steuerkreuz oder linker Stock, mit Wiederholung
        S.lx = S.ly = S.rx = S.ry = 0; S.block = false; S.rennt = false; const x = (e.rechts ? 1 : 0) - (e.links ? 1 : 0) || (Math.abs(e.l[0]) > 0.55 ? Math.sign(e.l[0]) : 0), y = (e.runter ? 1 : 0) - (e.hoch ? 1 : 0) || (Math.abs(e.l[1]) > 0.55 ? Math.sign(e.l[1]) : 0); wiederT -= dt;
        if (!x && !y) wiederX = wiederY = 0; else if (x !== wiederX || y !== wiederY || wiederT <= 0) { wiederT = x !== wiederX || y !== wiederY ? 0.36 : 0.13; wiederX = x; wiederY = y; if (Math.abs(x) && Math.abs(y)) u.nav(0, y); else u.nav(x, y); }
        if (neu("kreuz")) u.ok(); if (neu("kreis")) u.zurueck(); if (neu("options")) u.kurz("pause"); if (neu("viereck")) u.neben(); if (neu("l1")) u.blaettern(-1); if (neu("r1")) u.blaettern(1); if (neu("share") || neu("touch")) u.zurueck(); if (Math.abs(e.r[1]) > 0.2) u.rollen(e.r[1] * dt * 900);
      } else {
        S.lx = e.l[0]; S.ly = e.l[1]; S.rx = e.r[0]; S.ry = e.r[1]; S.block = e.l1 || e.l2; const w = welt();
        if (neu("l3")) S.rennt = !S.rennt; if (Math.hypot(S.lx, S.ly) < 0.3) S.rennt = false;                    // L3 schaltet Rennen ein, Stehenbleiben wieder aus
        if (neu("kreuz")) P[w && w.nah && !S.gefahr() ? "handeln" : "weg"] = true; if (neu("kreis")) P.weg = true; if (neu("viereck") || neu("r2")) P.angriff = true; if (neu("dreieck")) P.schwer = true; if (neu("r1")) P.zielwechsel = true; if (neu("r3")) P.ziehen = true;
        if (neu("hoch")) u.kraut(); if (neu("links")) u.kurz("beutel"); if (neu("rechts")) u.kurz("tagebuch"); if (neu("runter") || neu("touch")) u.kurz("karte"); if (neu("share")) u.kurz("koennen"); if (neu("options")) u.kurz("pause");
        const q = (v) => Math.abs(v) > 0.05 ? v * Math.abs(v) : 0; dGier += q(S.rx) * 2.9 * S.einst.stock * dt; dNick += q(S.ry) * 1.9 * S.einst.stock * dt;
      }
    }
    for (const k in e) alt[k] = e[k];
  }
  S.takt = function (dt) {                                   // einmal je Bild, vor der Welt
    padTakt(dt || 0.016);
    if (schlagSeit && jetzt() - schlagSeit > HALT * 1000) { schlagSeit = 0; if (!zu()) P.schwer = true; }          // linke Taste gehalten: schwerer Schlag
    if (zu()) { if (S.modus !== "pad") S.block = false; }
    S.wachhalten(S.modus !== "maus" && !!ui() && ui().imSpiel());
  };

  // ---- Rüttler: Controller und Handy -----------------------------------------------------------------------------------------------------------
  S.ruettel = function (ms) { if (S.einst.ruettel && S.modus === "touch" && navigator.vibrate) try { navigator.vibrate(ms); } catch (e) {} };
  S.stoss = function (stark, schwach, ms) { if (!S.einst.ruettel) return; if (S.modus === "pad" && S.pad && S.pad.vibrationActuator && S.pad.vibrationActuator.playEffect) { try { const r = S.pad.vibrationActuator.playEffect("dual-rumble", { duration: ms, strongMagnitude: stark, weakMagnitude: schwach }); if (r && r.catch) r.catch(() => {}); } catch (e) {} } else if (S.modus === "touch" && stark > 0.4) S.ruettel(Math.round(ms * 0.35)); };
  function fuehlen() {
    const du = v => v === "du" || v === "spieler" || (!!welt() && v === welt().spieler);
    SW.hoere("treffer", d => { if (du(d.an)) S.stoss(0.9, 0.6, 180); else if (du(d.wer)) S.stoss(d.stark ? 0.5 : 0.25, 0.5, d.stark ? 110 : 70); });
    SW.hoere("block", d => S.stoss(d.gut ? 0.2 : 0.5, 0.4, 70)); SW.hoere("umgeworfen", d => { if (du(d.wer)) S.stoss(1, 1, 500); }); SW.hoere("ausser_atem", () => S.stoss(0.2, 0.2, 90)); SW.hoere("glocke", () => S.stoss(0.15, 0.5, 260));
  }

  // Bildschirm wach halten: mit dem Controller tippt niemand auf das Handy
  let wach = null; S.wachhalten = function (an) { if (!("wakeLock" in navigator)) return; if (an && !wach && !document.hidden) { wach = "wartet"; navigator.wakeLock.request("screen").then(w => { wach = w; w.addEventListener("release", () => { wach = null; }); }).catch(() => { wach = "nein"; }); } else if (!an && wach && wach.release) { wach.release(); wach = null; } };

  S.start = function () {
    window.addEventListener("keydown", tasteAb); window.addEventListener("keyup", e => { delete T[e.code]; }); window.addEventListener("blur", loslassen);
    document.addEventListener("visibilitychange", () => { if (document.hidden) { loslassen(); const u = ui(); if (u) u.pauseAuf(); } });
    mausBauen(); touchBauen(); fuehlen(); document.body.dataset.modus = S.modus; if (S.touchGeraet()) S.setze("touch");
  };
  return S;
})();
