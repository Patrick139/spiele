// eingabe.js — Daumen, Maus, Tastatur, Controller. lesen() liefert je Bild, was das Schiff tun soll (Felder siehe schiff() in welt.js).
//   Handy     linke Hälfte: Daumen legen und ziehen = fliegen; rechte Hälfte: ziehen = zielen, kurz tippen = Sprung. Ohne rechten Daumen zielt das Schiff selbst.
//   Maus      WASD fliegen, Maus zielen, linke Taste schießen, rechte Taste oder Leertaste Sprung, E Nova
//   Pfeile    wie 1979: links/rechts drehen, hoch Schub, Leertaste schießen, runter Sprung, N Nova
//   Controller linker Stick fliegen, rechter zielen, R2 schießen, Kreuz/A oder R1 Sprung, Kreis/B oder L1 Nova, Options/Start Pause
"use strict";
(function (A) {
  const { klemme } = A, G = A.Grafik, tasten = {}, WEITE = 54;
  const X = A.Eingabe = { art: "maus", klassisch: false, einhand: false, auto: null, aktiv: false, padDa: false };
  let feld = null, sprung = false, nova = false, mausX = 0.5, mausY = 0.3, mausFeuer = false, mausBewegt = 0, padAlt = [], padMenue = null, padZeit = 0;
  const flug = { id: null, x0: 0, y0: 0, x: 0, y: 0, t: 0, el: null }, ziel = { id: null, x0: 0, y0: 0, x: 0, y: 0, t: 0, el: null };
  X.touch = () => X.art === "touch";
  const wechsel = a => { if (X.art !== a) { X.art = a; if (X.beiWechsel) X.beiWechsel(a); } };
  X.sprung = () => { sprung = true; }; X.nova = () => { nova = true; };

  // ---------- Daumen ----------
  function stickAn(s, e) { s.id = e.pointerId; s.x0 = s.x = e.clientX; s.y0 = s.y = e.clientY; s.t = e.timeStamp; s.weit = 0; malen(s); }
  function stickAus(s) { s.id = null; if (s.el) s.el.classList.remove("an"); }
  function malen(s) { if (!s.el) return; s.el.classList.add("an"); s.el.style.transform = "translate(" + s.x0 + "px," + s.y0 + "px)"; const dx = s.x - s.x0, dy = s.y - s.y0, l = Math.hypot(dx, dy) || 1, m = Math.min(l, WEITE); s.el.firstElementChild.style.transform = "translate(" + dx / l * m + "px," + dy / l * m + "px)"; }
  function runter(e) {
    if (!X.aktiv) return; e.preventDefault();
    if (e.pointerType === "mouse") { wechsel("maus"); X.klassisch = false; maus(e); if (e.button === 0) mausFeuer = true; else if (e.button === 2) sprung = true; else if (e.button === 1) nova = true; return; }
    wechsel("touch"); X.klassisch = false; const rechts = e.clientX > innerWidth / 2;
    if (X.einhand) { if (flug.id === null) { if (e.timeStamp - flug.t < 260 && Math.hypot(e.clientX - flug.x, e.clientY - flug.y) < 60) sprung = true; stickAn(flug, e); } else sprung = true; }
    else if (rechts ? ziel.id === null : flug.id !== null && ziel.id === null) stickAn(ziel, e); else if (flug.id === null) stickAn(flug, e);
  }
  function weiter(e) {
    if (e.pointerType === "mouse") { maus(e); return; }
    for (const s of [flug, ziel]) if (s.id === e.pointerId) { s.x = e.clientX; s.y = e.clientY; const dx = s.x - s.x0, dy = s.y - s.y0, l = Math.hypot(dx, dy); s.weit = Math.max(s.weit, l); if (l > WEITE * 1.5) { const k = (l - WEITE * 1.5) / l; s.x0 += dx * k; s.y0 += dy * k; } malen(s); e.preventDefault(); }      // der Ring wandert mit, wenn der Daumen weit zieht
  }
  function hoch(e) {
    if (e.pointerType === "mouse") { if (e.button === 0) mausFeuer = false; return; }
    if (flug.id === e.pointerId) { flug.t = e.timeStamp; stickAus(flug); } if (ziel.id === e.pointerId) { if (e.timeStamp - ziel.t < 230 && ziel.weit < 14) sprung = true; stickAus(ziel); }
  }
  function maus(e) { const x = e.clientX / innerWidth, y = e.clientY / innerHeight; mausBewegt += Math.abs(x - mausX) + Math.abs(y - mausY); mausX = x; mausY = y; if (mausBewegt > 0.04 && !X.klassisch) wechsel("maus"); }
  X.loslassen = () => { for (const k in tasten) tasten[k] = false; mausFeuer = false; sprung = nova = false; stickAus(flug); stickAus(ziel); };

  // ---------- Anmelden ----------
  X.start = o => {
    feld = o.feld; flug.el = o.stickL; ziel.el = o.stickR; feld.addEventListener("pointerdown", runter); addEventListener("pointermove", weiter, { passive: false }); addEventListener("pointerup", hoch); addEventListener("pointercancel", hoch); feld.addEventListener("contextmenu", e => e.preventDefault());
    const knopf = (el, f) => { el.addEventListener("pointerdown", e => { e.preventDefault(); e.stopPropagation(); if (X.aktiv) { if (e.pointerType !== "mouse") wechsel("touch"); f(); } }); }; knopf(o.sprung, () => { sprung = true; }); knopf(o.nova, () => { nova = true; });
    if (matchMedia("(pointer: coarse)").matches) X.art = "touch";
    addEventListener("keydown", e => {
      if (e.target && /INPUT|SELECT|TEXTAREA/.test(e.target.tagName) && e.target.type !== "range") return; const c = e.code;
      if (c === "Escape" || c === "KeyP") { if (!e.repeat) o.pause(); e.preventDefault(); return; } if (c === "KeyM" && !e.repeat) { o.stumm(); return; } if (c === "KeyF" && !e.repeat) { o.vollbild(); return; }
      if (!X.aktiv) { if (o.menuetaste && o.menuetaste(c)) e.preventDefault(); return; }
      if (/^(Arrow|Space|Key[WASDENQH]|Enter|Shift)/.test(c)) e.preventDefault(); if (/^Arrow(Left|Right|Up)$/.test(c)) { X.klassisch = true; wechsel("tasten"); } else if (/^Key[WASD]$/.test(c)) { X.klassisch = false; mausBewegt = 0; wechsel("maus"); }
      if (!e.repeat) { if (c === "ShiftLeft" || c === "ShiftRight" || c === "ArrowDown" || c === "KeyH" || (c === "Space" && !X.klassisch)) sprung = true; if (c === "KeyE" || c === "KeyN" || c === "KeyQ" || c === "Enter") nova = true; } tasten[c] = true;
    });
    addEventListener("keyup", e => { tasten[e.code] = false; }); addEventListener("blur", () => X.loslassen()); padMenue = o.menuetaste;
    addEventListener("gamepadconnected", () => { X.padDa = true; if (o.padDa) o.padDa(); });
  };

  // ---------- Controller ----------
  const tot = v => Math.abs(v) < 0.17 ? 0 : (v - Math.sign(v) * 0.17) / 0.83;
  function pad(o) {
    let p = null; try { const l = navigator.getGamepads ? navigator.getGamepads() : []; for (const g of l) if (g && g.connected) { p = g; break; } } catch (e) { return null; } if (!p) return null;
    const std = p.mapping === "standard" || p.axes.length < 5, a = p.axes, b = p.buttons.map(k => k.pressed || k.value > 0.45), r = { lx: tot(a[0] || 0), ly: tot(a[1] || 0), rx: tot((std ? a[2] : a[3]) || 0), ry: tot((std ? a[3] : a[4]) || 0), feuer: b[7] || (!std && a[5] > 0) };
    const neu = i => b[i] && !padAlt[i]; r.sprung = neu(0) || neu(5) || neu(6) || (!std && a[2] > 0 && !padAlt.l2); r.nova = neu(1) || neu(4) || neu(2); r.pause = neu(9); const dx = (b[15] ? 1 : 0) - (b[14] ? 1 : 0) + (!std && a.length > 7 ? Math.sign(Math.round(a[6])) : 0), dy = (b[13] ? 1 : 0) - (b[12] ? 1 : 0) + (!std && a.length > 7 ? Math.sign(Math.round(a[7])) : 0);
    if (Math.abs(r.lx) + Math.abs(r.ly) + Math.abs(r.rx) + Math.abs(r.ry) > 0.3 || b.some(Boolean)) { wechsel("pad"); X.klassisch = false; }
    if (!X.aktiv && padMenue) { const t = performance.now(), mx = dx || (Math.abs(r.lx) > 0.5 ? Math.sign(r.lx) : 0), my = dy || (Math.abs(r.ly) > 0.5 ? Math.sign(r.ly) : 0); if (!mx && !my) padZeit = 0; else if (t > padZeit) { padZeit = t + (padZeit ? 170 : 330); padMenue(my > 0 ? "ArrowDown" : my < 0 ? "ArrowUp" : mx > 0 ? "ArrowRight" : "ArrowLeft"); } if (neu(0)) padMenue("Enter"); if (neu(1)) padMenue("Escape"); }
    padAlt = b; padAlt.l2 = !std && a[2] > 0; if (r.pause && o) o.pause(); X.pad = p; return r;
  }
  X.rumpeln = (stark, ms) => { try { const v = X.art === "pad" && X.pad && X.pad.vibrationActuator; if (v && v.playEffect) v.playEffect("dual-rumble", { duration: ms, strongMagnitude: stark, weakMagnitude: stark * 0.6 }).catch(() => {}); } catch (e) { /* nicht jeder Controller kann das */ } };

  // ---------- Auswerten ----------
  const w = { x: 0, y: 0 }, e = { fx: 0, fy: 0, zielAn: false, zx: 0, zy: 0, feuer: false, auto: true, hilfe: 0, dreh: 0, schub: false, klassisch: false, sprung: false, nova: false };
  X.lesen = (s, o) => {
    const p = pad(o); e.fx = e.fy = 0; e.zielAn = false; e.feuer = false; e.dreh = 0; e.schub = false; e.klassisch = false; e.hilfe = 0; const auto = X.auto === null ? X.art === "touch" || X.art === "pad" : X.auto; e.auto = auto;
    if (X.art === "touch") {
      if (flug.id !== null) { e.fx = klemme((flug.x - flug.x0) / WEITE, -1, 1); e.fy = -klemme((flug.y - flug.y0) / WEITE, -1, 1); const l = Math.hypot(e.fx, e.fy); if (l > 1) { e.fx /= l; e.fy /= l; } }
      if (ziel.id !== null) { const dx = ziel.x - ziel.x0, dy = ziel.y - ziel.y0; if (Math.hypot(dx, dy) > 13) { e.zielAn = true; e.zx = dx; e.zy = -dy; e.hilfe = 0.3; e.feuer = true; } }
    } else if (X.art === "pad" && p) { e.fx = p.lx; e.fy = -p.ly; if (Math.hypot(p.rx, p.ry) > 0.3) { e.zielAn = true; e.zx = p.rx; e.zy = -p.ry; e.hilfe = 0.2; e.feuer = e.auto || p.feuer; } else e.feuer = p.feuer; }
    else if (X.klassisch) { e.klassisch = true; e.dreh = (tasten.ArrowLeft ? 1 : 0) - (tasten.ArrowRight ? 1 : 0); e.schub = !!tasten.ArrowUp; e.feuer = !!tasten.Space; }
    else { e.fx = (tasten.KeyD ? 1 : 0) - (tasten.KeyA ? 1 : 0); e.fy = (tasten.KeyW ? 1 : 0) - (tasten.KeyS ? 1 : 0); const l = Math.hypot(e.fx, e.fy); if (l > 1) { e.fx /= l; e.fy /= l; } G.zuWelt(mausX, mausY, w); e.zx = w.x - s.x; e.zy = w.y - s.y; e.zielAn = X.auto !== true || mausFeuer; e.feuer = mausFeuer; }
    if (p && p.sprung) sprung = true; if (p && p.nova) nova = true; e.sprung = sprung; e.nova = nova; sprung = nova = false; return e;
  };
  X.menuePad = o => { pad(o); };
  X.mausort = () => [mausX, mausY];
})(window.AST);
