// steuerung.js — Eingabe von allen Geraeten an einer Stelle: Tastatur und Maus, Finger (Knoepfe im Bild, Querformat)
// und Controller (DualSense, Xbox ... ueber die Gamepad-Schnittstelle des Browsers, per Kabel oder Bluetooth).
// Der Rest des Spiels fragt nur: STEU.bewegung(), STEU.zielen(), MAUS.links (Angriff), PULS (einmal gedrueckt).
// Kein Modul; globales Objekt STEU. Setzt spieler.js (TASTEN), kampf.js (MAUS) voraus.
"use strict";

var PULS = {};                         // Tasten, die genau einen Schritt lang gelten (Touch, Controller, Knoepfe der Oberflaeche)
var STEU = (function () {
  const S = { modus: "maus", pad: null, ps: true, lx: 0, ly: 0, rx: 0, ry: 0, angriff: false, ziel: null, zielX: 0, zielY: 0, letzte: 0, feind: null };
  const TOTZONE = 0.22, HILFE_REICH = 230, HILFE_REICH_FERN = 330;      // px: so weit sucht die Zielhilfe (Nahkampf / Faehigkeit)
  const $ = id => document.getElementById(id);

  S.setze = function (m) { if (S.modus === m) return; S.modus = m; document.body.dataset.modus = m; if (m !== "maus") { MAUS.knopf = false; } };
  S.druecke = function (t) { PULS[t] = true; };
  S.touchGeraet = function () { return matchMedia("(pointer: coarse)").matches || navigator.maxTouchPoints > 1 && !matchMedia("(pointer: fine)").matches; };

  // ---- Bewegung: Richtung und Staerke 0..1 in Bildschirmrichtungen (rechts, unten) -------------------------------------
  S.bewegung = function () {
    let x = (TASTEN.d ? 1 : 0) - (TASTEN.a ? 1 : 0), y = (TASTEN.s ? 1 : 0) - (TASTEN.w ? 1 : 0);
    if (x || y) { const l = Math.hypot(x, y); return { x: x / l, y: y / l }; }
    const l = Math.hypot(S.lx, S.ly); if (l < 0.05) return { x: 0, y: 0 };
    const k = l > 0.82 ? 1 : Math.max(0.35, l); return { x: S.lx / l * k, y: S.ly / l * k };
  };

  // ---- Zielen: Winkel fuer sp.blick -----------------------------------------------------------------------------------------
  function winkelAbstand(a, b) { let w = a - b; while (w > Math.PI) w -= TAU; while (w < -Math.PI) w += TAU; return Math.abs(w); }
  function feindSuchen(z, sp, reich, richtung, eng) {                    // naechster sichtbarer Gegner, Blickrichtung zaehlt mit
    let best = null, bw = 1e9;
    for (const g of z.gegner) {
      if (g.tot || (g.art === "ambros" && !g.aktiv)) continue; const dx = g.x - sp.x, dy = g.y - sp.y, d = Math.hypot(dx, dy); if (d > reich) continue; const w = richtung === null ? 0 : winkelAbstand(Math.atan2(dy, dx), richtung); if (eng && w > eng) continue; if (!sichtbar(z.ebene, sp.x, sp.y, g.x, g.y)) continue;
      const wert = d * (1 + w * 0.55) * (g === S.feind ? 0.8 : 1); if (wert < bw) { bw = wert; best = g; }
    }
    return best;
  }
  S.zielen = function (sp, z, dt) {
    if (S.modus === "maus") {
      if (DREI_D) { sp.blick += S.schwenk || 0; S.schwenk = 0; if (TASTEN.arrowleft) sp.blick -= D3_SCHWENK * dt; if (TASTEN.arrowright) sp.blick += D3_SCHWENK * dt; return; }
      const p = mausWelt(sp); if (Math.hypot(p.x - sp.x, p.y - sp.y) > 4) sp.blick = Math.atan2(p.y - sp.y, p.x - sp.x); return;
    }
    if (DREI_D) { const k = Math.abs(S.rx) > 0.05 ? S.rx * Math.abs(S.rx) : 0; sp.blick += k * D3_SCHWENK * 1.15 * dt + (S.schwenk || 0); S.schwenk = 0; if (S.angriff && einst("hilfe")) { const g = feindSuchen(z, sp, 110, sp.blick, 0.6); if (g) dreheZu(sp, Math.atan2(g.y - sp.y, g.x - sp.x), dt, 7); } return; }
    const l = Math.hypot(S.zielX || S.rx, S.zielY || S.ry), hand = l > 0.35; let w = null;
    if (hand) { w = Math.atan2(S.zielY || S.ry, S.zielX || S.rx); const g = einst("hilfe") ? feindSuchen(z, sp, HILFE_REICH_FERN, w, 0.3) : null; S.feind = g; if (g) w = Math.atan2(g.y - sp.y, g.x - sp.x); }
    else {
      const b = S.bewegung(), geht = b.x || b.y, rw = geht ? Math.atan2(b.y, b.x) : sp.blick, g = z.phase === "dungeon" && einst("hilfe") ? feindSuchen(z, sp, S.angriff || !geht ? HILFE_REICH : 120, rw, 0) : null; S.feind = g; w = g ? Math.atan2(g.y - sp.y, g.x - sp.x) : (geht ? rw : null);
    }
    if (w !== null) dreheZu(sp, w, dt, hand || S.angriff ? 30 : 16);
  };
  function dreheZu(sp, w, dt, tempo) { let d = w - sp.blick; while (d > Math.PI) d -= TAU; while (d < -Math.PI) d += TAU; sp.blick += d * (1 - Math.exp(-dt * tempo)); }
  // Zielpunkt fuer Faehigkeiten (Sprung, Runenkreis)
  S.zielpunkt = function (sp) {
    if (S.modus === "maus" && !DREI_D) return mausWelt(sp);
    const g = einst("hilfe") ? feindSuchen(zustand, sp, HILFE_REICH_FERN, sp.blick, 1.2) : null; if (g) return { x: g.x, y: g.y }; return { x: sp.x + Math.cos(sp.blick) * 150, y: sp.y + Math.sin(sp.blick) * 150 };
  };

  // ---- Maus in der Ich-Perspektive: Zeiger fangen, Bewegung dreht den Blick -----------------------------------------------------
  document.addEventListener("mousemove", e => { if (document.pointerLockElement) S.schwenk = (S.schwenk || 0) + e.movementX * 0.0028; if (Math.abs(e.movementX) + Math.abs(e.movementY) > 2 && !S.touchZeit) S.setze("maus"); });
  S.zeigerFangen = function (an) { try { if (an) { const p = CANVAS.requestPointerLock && CANVAS.requestPointerLock(); if (p && p.catch) p.catch(() => {}); } else if (document.pointerLockElement) document.exitPointerLock(); } catch (e) {} };
  window.addEventListener("keydown", e => { if (!e.repeat && e.key !== "AudioVolumeUp" && e.key !== "AudioVolumeDown") S.setze("maus"); });

  // ---- Finger: linker Bereich = Stock an der Stelle, wo der Daumen aufsetzt; rechts die Knoepfe --------------------------------------
  function touchBauen() {
    const feld = $("stockfeld"), stock = $("stock"), knauf = $("knauf"), rechts = $("blickfeld"); let id = null, x0 = 0, y0 = 0; const R = 52;
    const fingerAn = e => { if (e.pointerType === "mouse") return false; S.touchZeit = performance.now(); clearTimeout(S.touchAus); S.touchAus = setTimeout(() => { S.touchZeit = 0; }, 900); S.setze("touch"); return true; };
    window.addEventListener("pointerdown", fingerAn, true);
    feld.addEventListener("pointerdown", e => { if (id !== null) return; e.preventDefault(); id = e.pointerId; feld.setPointerCapture(id); x0 = e.clientX; y0 = e.clientY; const r = feld.getBoundingClientRect(); stock.style.left = Math.max(R + 8, x0 - r.left) + "px"; stock.style.top = Math.min(r.height - R - 8, y0 - r.top) + "px"; stock.classList.add("an"); });
    feld.addEventListener("pointermove", e => { if (e.pointerId !== id) return; let dx = e.clientX - x0, dy = e.clientY - y0; const l = Math.hypot(dx, dy); if (l > R * 1.5) { x0 += dx / l * (l - R * 1.5); y0 += dy / l * (l - R * 1.5); dx = e.clientX - x0; dy = e.clientY - y0; } const m = Math.hypot(dx, dy), k = Math.min(1, m / R); S.lx = m < 7 ? 0 : dx / m * k; S.ly = m < 7 ? 0 : dy / m * k; const z = Math.min(m, R) / (m || 1); knauf.style.transform = "translate(" + dx * z + "px," + dy * z + "px)"; });
    const los = e => { if (e.pointerId !== id) return; id = null; S.lx = S.ly = 0; knauf.style.transform = ""; stock.classList.remove("an"); stock.style.left = stock.style.top = ""; }; feld.addEventListener("pointerup", los); feld.addEventListener("pointercancel", los); feld.addEventListener("lostpointercapture", los);
    // rechte Seite frei wischen: in der Ich-Perspektive umsehen
    let rid = null, rx0 = 0; rechts.addEventListener("pointerdown", e => { if (e.pointerType === "mouse") return; rid = e.pointerId; rx0 = e.clientX; rechts.setPointerCapture(rid); }); rechts.addEventListener("pointermove", e => { if (e.pointerId !== rid) return; if (DREI_D) S.schwenk = (S.schwenk || 0) + (e.clientX - rx0) * 0.0062; rx0 = e.clientX; }); const rl = e => { if (e.pointerId === rid) rid = null; }; rechts.addEventListener("pointerup", rl); rechts.addEventListener("pointercancel", rl);
    // Knoepfe: druecken wirkt sofort; Angriff und Faehigkeit lassen sich durch Ziehen von Hand zielen
    document.querySelectorAll("#knoepfe [data-k]").forEach(b => {
      const k = b.dataset.k, platz = /^s\d$/.test(k) ? +k[1] : -1; let bid = null, bx = 0, by = 0;
      b.addEventListener("pointerdown", e => { e.preventDefault(); e.stopPropagation(); if (bid !== null) return; bid = e.pointerId; b.setPointerCapture(bid); bx = e.clientX; by = e.clientY; b.classList.add("an"); S.ruettel(8); if (k === "angriff") S.angriff = true; else if (platz >= 0) skillWaehle(zustand, schnellPlaetze(zustand)[platz], true); else S.druecke(k); });
      b.addEventListener("pointermove", e => { if (e.pointerId !== bid || (k !== "angriff" && platz < 0)) return; const dx = e.clientX - bx, dy = e.clientY - by, l = Math.hypot(dx, dy); if (DREI_D) { S.schwenk = (S.schwenk || 0) + (e.clientX - bx) * 0.0062; bx = e.clientX; return; } if (l > 16) { S.zielX = dx / l; S.zielY = dy / l; S.zielZeigen = platz >= 0; } });
      const auf = (e, ok) => { if (e.pointerId !== bid) return; bid = null; b.classList.remove("an"); if (k === "angriff") S.angriff = false; if (platz >= 0 && ok) { skillWaehle(zustand, schnellPlaetze(zustand)[platz], true); S.druecke("rmb"); S.schussZiel = S.zielX || S.zielY ? Math.atan2(S.zielY, S.zielX) : null; } S.zielX = S.zielY = 0; S.zielZeigen = false; };
      b.addEventListener("pointerup", e => auf(e, true)); b.addEventListener("pointercancel", e => auf(e, false)); b.addEventListener("contextmenu", e => e.preventDefault());
    });
  }

  // ---- Controller ----------------------------------------------------------------------------------------------------------------------------
  // Browser mit fertiger Zuordnung melden mapping "standard". Aeltere Firefox-Fassungen (vor 153) reichen beim DualSense unter Linux
  // die Kernel-Reihenfolge durch: dann hier umordnen (Kreuz, Kreis, Dreieck, Viereck ...; Achsen 2/5 = Trigger, 3/4 = rechter Stock, 6/7 = Steuerkreuz).
  const alt = {}; let wiederX = 0, wiederY = 0, wiederT = 0, l2T = 0, l2Frei = false;
  function lesen(p) {
    const roh = p.mapping !== "standard" && p.axes.length >= 8, B = i => { const b = p.buttons[i]; return !!b && (b.pressed || b.value > 0.4); }, A = i => p.axes[i] || 0, t = (x, y) => { const l = Math.hypot(x, y); if (l < TOTZONE) return [0, 0]; const k = Math.min(1, (l - TOTZONE) / (0.95 - TOTZONE)) / l; return [x * k, y * k]; };
    if (roh) return { l: t(A(0), A(1)), r: t(A(3), A(4)), kreuz: B(0), kreis: B(1), dreieck: B(2), viereck: B(3), l1: B(4), r1: B(5), l2: B(6) || A(2) > 0.2, r2: B(7) || A(5) > 0.2, share: B(8), options: B(9), l3: B(11), r3: B(12), hoch: A(7) < -0.5, runter: A(7) > 0.5, links: A(6) < -0.5, rechts: A(6) > 0.5, touch: B(13) };
    return { l: t(A(0), A(1)), r: t(A(2), A(3)), kreuz: B(0), kreis: B(1), viereck: B(2), dreieck: B(3), l1: B(4), r1: B(5), l2: B(6), r2: B(7), share: B(8), options: B(9), l3: B(10), r3: B(11), hoch: B(12), runter: B(13), links: B(14), rechts: B(15), touch: B(17) };
  }
  S.takt = function (z, dt) {                              // einmal pro Bild, vor der Simulation
    let p = null; try { const l = navigator.getGamepads ? navigator.getGamepads() : []; for (const g of l) if (g && g.connected && g.buttons.length >= 10 && (!p || g.timestamp > p.timestamp)) p = g; } catch (e) {}
    if (!p) { if (S.pad) { S.pad = null; S.lx = S.ly = S.rx = S.ry = 0; S.angriff = false; if (S.modus === "pad") { UI.meldung("Controller getrennt"); UI.pauseAuf(); S.setze(S.touchGeraet() ? "touch" : "maus"); } } return; }
    if (!S.pad) { S.ps = /dualsense|dualshock|054c|sony|playstation|wireless controller/i.test(p.id); UI.meldung((S.ps ? (/dualsense|0ce6|0df2/i.test(p.id) ? "DualSense" : "PlayStation-Controller") : "Controller") + " verbunden"); document.body.dataset.pad = S.ps ? "ps" : "xbox"; } S.pad = p;
    const e = lesen(p), neu = k => e[k] && !alt[k], aktiv = Object.keys(e).some(k => (k === "l" || k === "r" ? Math.hypot(e[k][0], e[k][1]) > 0.3 : e[k] && !alt[k])); if (aktiv) { S.setze("pad"); S.letzte = performance.now(); }
    if (S.modus === "pad") {
      const menue = UI.offen(z);
      if (menue) {                                         // Menues: Steuerkreuz oder linker Stock, mit Wiederholung
        S.lx = S.ly = S.rx = S.ry = 0; S.angriff = false; const x = (e.rechts ? 1 : 0) - (e.links ? 1 : 0) || (Math.abs(e.l[0]) > 0.55 ? Math.sign(e.l[0]) : 0), y = (e.runter ? 1 : 0) - (e.hoch ? 1 : 0) || (Math.abs(e.l[1]) > 0.55 ? Math.sign(e.l[1]) : 0); wiederT -= dt;
        if (!x && !y) wiederX = wiederY = 0; else if (x !== wiederX || y !== wiederY || wiederT <= 0) { wiederT = x !== wiederX || y !== wiederY ? 0.36 : 0.13; wiederX = x; wiederY = y; if (Math.abs(x) && Math.abs(y)) UI.nav(0, y); else UI.nav(x, y); }
        if (neu("kreuz")) UI.ok(); if (neu("kreis")) UI.zurueck(); if (neu("options")) UI.zurueck(true); if (neu("viereck")) UI.neben(); if (neu("l1")) UI.blaettern(-1); if (neu("r1")) UI.blaettern(1); if (neu("share") || neu("touch")) UI.zurueck(); if (Math.abs(e.r[1]) > 0.2) UI.rollen(e.r[1] * dt * 900);
      } else {
        S.lx = e.l[0]; S.ly = e.l[1]; S.rx = e.r[0]; S.ry = e.r[1]; S.angriff = e.viereck && !e.l2 || e.r2;
        // L2 halten und eine der vier Tasten: der Zauber auf diesem Platz, ohne umzuschalten. L2 allein kurz gedrueckt: der gewaehlte.
        if (neu("l2")) { l2T = performance.now(); l2Frei = true; } S.schnell = e.l2;
        if (e.l2) ["viereck", "dreieck", "kreis", "kreuz"].forEach((k, i) => { if (neu(k)) { l2Frei = false; platzWirken(z, i); } });
        else { if (alt.l2 && l2Frei && performance.now() - l2T < 260) { S.druecke("rmb"); S.schussZiel = null; } if (neu("kreuz")) S.druecke(z.hinweis ? "e" : " "); if (neu("kreis")) S.druecke(" "); if (neu("dreieck")) { S.druecke("rmb"); S.schussZiel = null; } } if (neu("l1")) skillZyklus(z, -1); if (neu("r1")) skillZyklus(z, 1);
        if (neu("hoch")) S.druecke("q"); if (neu("links")) S.druecke("i"); if (neu("share") || neu("touch")) S.druecke("j"); if (neu("rechts")) S.druecke("k"); if (neu("runter") || neu("r3")) S.druecke("v"); if (neu("options")) S.druecke("p");
      }
    }
    for (const k in e) alt[k] = e[k];
  };

  // ---- Ruettler: Controller und Handy ------------------------------------------------------------------------------------------------------------
  S.ruettel = function (ms) { if (einst("ruettel") && S.modus === "touch" && navigator.vibrate) try { navigator.vibrate(ms); } catch (e) {} };
  S.stoss = function (stark, schwach, ms) { if (!einst("ruettel")) return; if (S.modus === "pad" && S.pad && S.pad.vibrationActuator && S.pad.vibrationActuator.playEffect) { const r = S.pad.vibrationActuator.playEffect("dual-rumble", { duration: ms, strongMagnitude: stark, weakMagnitude: schwach }); if (r && r.catch) r.catch(() => {}); } else if (S.modus === "touch" && stark > 0.4) S.ruettel(Math.round(ms * 0.35)); };
  let vLeben = 0, vHit = 0, vNova = null, vTot = false, vSp = null;
  S.fuehlen = function (z) { const sp = z.spieler; if (!sp || z.phase !== "dungeon") { vSp = null; return; } if (sp === vSp) { if (z.tot && !vTot) S.stoss(1, 1, 600); else if (sp.leben < vLeben) S.stoss(0.9, 0.6, 180); else if (z.hitstopMs > 0 && vHit <= 0) S.stoss(0.25, 0.5, 70); if (z.nova && !vNova) S.stoss(0.8, 1, 320); } vSp = sp; vLeben = sp.leben; vHit = z.hitstopMs; vNova = z.nova; vTot = z.tot; };

  // Bildschirm wach halten: mit dem Controller tippt niemand auf das Handy
  let wach = null; S.wachhalten = function (an) { if (!("wakeLock" in navigator)) return; if (an && !wach && !document.hidden) { wach = "wartet"; navigator.wakeLock.request("screen").then(w => { wach = w; w.addEventListener("release", () => { wach = null; }); }).catch(() => { wach = "nein"; }); } else if (!an && wach && wach.release) { wach.release(); wach = null; } };
  document.addEventListener("visibilitychange", () => { if (document.hidden) { S.lx = S.ly = 0; S.angriff = false; for (const t in TASTEN) delete TASTEN[t]; MAUS.knopf = false; if (window.UI) UI.pauseAuf(); } });

  S.start = function () { touchBauen(); document.body.dataset.modus = S.modus; if (S.touchGeraet()) S.setze("touch"); };
  return S;
})();

// ---- Einstellungen (eigener Speicherplatz, unabhaengig vom Spielstand) ---------------------------------------------------------------------------------
var EINST = { grafik: "auto", hilfe: true, ruettel: true };
try { Object.assign(EINST, JSON.parse(localStorage.getItem("zehnte_einst")) || {}); } catch (e) {}
function einst(k) { return EINST[k]; }
function einstSetzen(k, v) { EINST[k] = v; try { localStorage.setItem("zehnte_einst", JSON.stringify(EINST)); } catch (e) {} }

// Mauszeiger -> Weltpunkt: in der 3D-Ansicht ueber die Kamera, sonst wie bisher ueber den Bildausschnitt
function mausWelt(sp) {
  if (G3.ok && !KLASSISCH) { var p = G3.zielPunkt(MAUS.u, MAUS.v); if (p) return p; }
  var cam = kamera(BILD_B, BILD_H, sp); return { x: MAUS.x / ZOOM + cam.x, y: MAUS.y / ZOOM + cam.y };
}
