// koerper.js — Hindernisse und Zusammenstöße: Häuser (gedrehte Rechtecke), Dinge mit „fest“, Stämme, Raumwände (Rand der Vereinigung der Bodenflächen),
// dazu Sichtlinien und der Strahl für die Kamera. Setzt kern.js, gelaende.js, karte_daten.js voraus; ORTE.RAEUME, ORTE.DINGE, ORTE.STAEMME dürfen fehlen.
// Schnittstelle: KOL.schiebe(karte, x, z, r) → [x, z] · KOL.fest(karte, x, z, r) · KOL.frei(karte, ax, az, bx, bz, r) · KOL.sicht(karte, ax, az, bx, bz)
// · KOL.strahl(ax, ay, az, dx, dy, dz, max) · KOL.imRaum(raum, x, z, r) · KOL.neu() nach Änderungen an den Daten.
"use strict";
var KOL = (function () {
  const K = {}, ZG = 6;                                                          // Zellengröße des Suchgitters draußen
  let aussen = null, raeume = {}, marke = 0;
  const orte = () => (typeof ORTE !== "undefined" ? ORTE : null);
  const da = e => !e || !e.wenn || typeof WELT === "undefined" || WELT.sichtbar(e);   // Dinge mit Bedingung zählen nur, wenn sie gerade da sind

  // ---- Hindernisse anlegen --------------------------------------------------------------------------------------------------------------
  // Rechteck: k = 1, Mitte, halbe Breite/Tiefe, Drehung (wie bei den Häusern: u läuft entlang der Längsseite); Kreis: k = 0
  const rechteck = (x, z, b, t, dreh, y0, y1, e, haus) => ({ k: 1, x, z, hb: b / 2, ht: t / 2, c: Math.cos(dreh || 0), s: Math.sin(dreh || 0), R: Math.hypot(b, t) / 2, y0, y1, e, haus: !!haus, m: 0 });
  const kreis = (x, z, r, y0, y1, e) => ({ k: 0, x, z, R: r, y0, y1, e, haus: false, m: 0 });
  function ausDing(d, dx, dz) {
    const f = d.fest; if (!f) return null; const x = d.x + (dx || 0), z = d.z + (dz || 0);
    return f.r ? kreis(x, z, f.r, -9, 9, d) : rechteck(x, z, f.b || 1, f.t || 1, d.dreh || 0, -9, 9, d, false);
  }
  function baueAussen() {
    const O = orte(), l = [], zellen = new Map(); aussen = { l, zellen }; if (!O) return;
    for (const b of O.BAUTEN || []) l.push(rechteck(b.x, b.z, b.b, b.t, b.dreh, b.y - 1, b.y + b.h + (b.first || 0) * 0.6, null, true));
    for (const d of O.DINGE || []) if ((d.karte || "aussen") === "aussen") { const h = ausDing(d); if (h) l.push(h); }
    for (const s of O.STAEMME || []) if (s[2] > 0.05) { const y = GEL.hoehe(s[0], s[1]), h = kreis(s[0], s[1], s[2], y - 1, y + (s[2] > 0.2 ? 5 : 1.6), null); h.stamm = true; l.push(h); }
    for (const h of l) for (let j = Math.floor((h.z - h.R) / ZG); j <= Math.floor((h.z + h.R) / ZG); j++) for (let i = Math.floor((h.x - h.R) / ZG); i <= Math.floor((h.x + h.R) / ZG); i++) { const k = i + j * 1000; let q = zellen.get(k); if (!q) zellen.set(k, q = []); q.push(h); }
  }
  // Wände eines Raums: Kanten der Rechtecke, soweit dahinter kein anderes Rechteck liegt. Jede Wand kennt ihre Richtung nach innen (nx, nz).
  function baueRaum(id) {
    const O = orte(), R = O && O.RAEUME && O.RAEUME[id]; if (!R) return raeume[id] = null;
    const fl = R.flaechen && R.flaechen.length ? R.flaechen : [[0, 0, R.b, R.t]], waende = [], drin = (x, z) => fl.some(f => x >= f[0] && x <= f[2] && z >= f[1] && z <= f[3]);
    for (const f of fl) {
      const kanten = [[f[0], f[1], f[2], f[1], 0, 1], [f[0], f[3], f[2], f[3], 0, -1], [f[0], f[1], f[0], f[3], 1, 0], [f[2], f[1], f[2], f[3], -1, 0]];
      for (const [ax, az, bx, bz, nx, nz] of kanten) {
        const laengs = nz !== 0, a0 = laengs ? ax : az, a1 = laengs ? bx : bz, schnitte = [a0, a1];
        for (const g of fl) for (const v of laengs ? [g[0], g[2]] : [g[1], g[3]]) if (v > a0 + 1e-6 && v < a1 - 1e-6) schnitte.push(v);
        schnitte.sort((p, q) => p - q);
        for (let i = 0; i + 1 < schnitte.length; i++) {
          const m = (schnitte[i] + schnitte[i + 1]) / 2, px = laengs ? m : ax, pz = laengs ? az : m; if (drin(px - nx * 0.02, pz - nz * 0.02)) continue;
          const w = laengs ? { ax: schnitte[i], az, bx: schnitte[i + 1], bz: az, nx, nz } : { ax, az: schnitte[i], bx: ax, bz: schnitte[i + 1], nx, nz }; w.L = schnitte[i + 1] - schnitte[i]; waende.push(w);
        }
      }
    }
    const l = []; for (const d of R.dinge || []) { const h = ausDing(d); if (h) l.push(h); }
    return raeume[id] = { fl, waende, l, b: R.b, t: R.t };
  }
  const raum = id => (id in raeume ? raeume[id] : baueRaum(id));
  K.neu = function () { aussen = null; raeume = {}; };
  K.raum = raum;

  // ---- Herausschieben ----------------------------------------------------------------------------------------------------------------------
  const P = [0, 0];
  function ausHindernis(h, x, z, r) {                                            // schreibt nach P, gibt true zurück, wenn geschoben wurde
    const dx = x - h.x, dz = z - h.z;
    if (h.k === 0) { const R = h.R + r, d2 = dx * dx + dz * dz; if (d2 >= R * R) return false; const d = Math.sqrt(d2) || 0.001; P[0] = h.x + dx / d * R; P[1] = h.z + dz / d * R; return true; }
    if (dx * dx + dz * dz > (h.R + r) * (h.R + r)) return false;
    let u = dx * h.c + dz * h.s, v = -dx * h.s + dz * h.c; const au = Math.abs(u), av = Math.abs(v);
    if (au >= h.hb + r || av >= h.ht + r) return false;
    if (au < h.hb && av < h.ht) { if (h.hb - au < h.ht - av) u = (u < 0 ? -1 : 1) * (h.hb + r); else v = (v < 0 ? -1 : 1) * (h.ht + r); }   // Mitte liegt drin: kürzester Weg hinaus
    else {
      const cu = SW.klemme(u, -h.hb, h.hb), cv = SW.klemme(v, -h.ht, h.ht), eu = u - cu, ev = v - cv, d = Math.hypot(eu, ev); if (d >= r) return false;
      const q = d || 0.001; u = cu + eu / q * r; v = cv + ev / q * r;
    }
    P[0] = h.x + u * h.c - v * h.s; P[1] = h.z + u * h.s + v * h.c; return true;
  }
  function inRechtecken(fl, x, z, r) { for (const f of fl) if (x >= f[0] + r && x <= f[2] - r && z >= f[1] + r && z <= f[3] - r) return true; return false; }
  K.imRaum = function (id, x, z, r) {                                            // liegt der Kreis ganz auf dem Boden des Raums?
    const R = raum(id); if (!R) return true; r = r || 0; if (inRechtecken(R.fl, x, z, r)) return true; if (!inRechtecken(R.fl, x, z, 0)) return false;
    for (const w of R.waende) { const d = (x - w.ax) * w.nx + (z - w.az) * w.nz, a = w.nz !== 0 ? x - w.ax : z - w.az; if (d < r - 1e-4 && d > -0.6 && a > -r && a < w.L + r) { if (a >= 0 && a <= w.L) return false; const ex = a < 0 ? w.ax : w.bx, ez = a < 0 ? w.az : w.bz; if (Math.hypot(x - ex, z - ez) < r - 1e-4) return false; } }
    return true;
  };
  function schiebeRaum(R, x, z, r) {
    for (let n = 0; n < 2; n++) {
      for (const h of R.l) if (da(h.e) && ausHindernis(h, x, z, r)) { x = P[0]; z = P[1]; }
      for (const w of R.waende) {
        const d = (x - w.ax) * w.nx + (z - w.az) * w.nz; if (d >= r || d < -0.6) continue; const a = w.nz !== 0 ? x - w.ax : z - w.az; if (a < -r || a > w.L + r) continue;
        if (a >= 0 && a <= w.L) { x += w.nx * (r - d); z += w.nz * (r - d); }
        else { const ex = a < 0 ? w.ax : w.bx, ez = a < 0 ? w.az : w.bz, q = Math.hypot(x - ex, z - ez); if (q < r && q > 1e-5 && d >= 0) { x = ex + (x - ex) / q * r; z = ez + (z - ez) / q * r; } }
      }
    }
    if (!inRechtecken(R.fl, x, z, 0)) {                                           // ganz draußen (z. B. nach einem Sprung): zum nächsten Boden zurück
      let best = 1e9, bx = x, bz = z; for (const f of R.fl) { const m = Math.min(r, (f[2] - f[0]) / 2, (f[3] - f[1]) / 2), px = SW.klemme(x, f[0] + m, f[2] - m), pz = SW.klemme(z, f[1] + m, f[3] - m), d = Math.hypot(px - x, pz - z); if (d < best) { best = d; bx = px; bz = pz; } }
      x = bx; z = bz;
    }
    return [x, z];
  }
  K.schiebe = function (karte, x, z, r, y) {
    r = r || 0.3;
    if (karte !== "aussen") { const R = raum(karte); return R ? schiebeRaum(R, x, z, r) : [x, z]; }
    if (!aussen) baueAussen();
    for (let n = 0; n < 2; n++) {
      let war = false;
      for (let j = Math.floor((z - r) / ZG); j <= Math.floor((z + r) / ZG); j++) for (let i = Math.floor((x - r) / ZG); i <= Math.floor((x + r) / ZG); i++) {
        const q = aussen.zellen.get(i + j * 1000); if (!q) continue;
        for (const h of q) { if (y !== undefined && y > h.y1) continue; if (da(h.e) && ausHindernis(h, x, z, r)) { x = P[0]; z = P[1]; war = true; } }
      }
      if (!war) break;
    }
    return [SW.klemme(x, 1, GEL.B - 1), SW.klemme(z, 1, GEL.T - 1)];
  };
  K.fest = function (karte, x, z, r) {                                           // steht hier etwas im Weg (oder ist hier im Raum kein Boden)?
    r = r || 0;
    if (karte !== "aussen") { const R = raum(karte); if (!R) return false; if (!K.imRaum(karte, x, z, r)) return true; for (const h of R.l) if (da(h.e) && ausHindernis(h, x, z, r)) return true; return false; }
    if (!aussen) baueAussen();
    for (let j = Math.floor((z - r) / ZG); j <= Math.floor((z + r) / ZG); j++) for (let i = Math.floor((x - r) / ZG); i <= Math.floor((x + r) / ZG); i++) { const q = aussen.zellen.get(i + j * 1000); if (q) for (const h of q) if (da(h.e) && ausHindernis(h, x, z, r)) return true; }
    return false;
  };

  // ---- Strecken: freier Weg und Sichtlinie ----------------------------------------------------------------------------------------------------
  function trifftStrecke(h, ax, az, bx, bz, r) {
    if (h.k === 0) return SW.strecke(h.x, h.z, ax, az, bx, bz)[0] < h.R + r;
    if (SW.strecke(h.x, h.z, ax, az, bx, bz)[0] > h.R + r) return false;
    const pu = (ax - h.x) * h.c + (az - h.z) * h.s, pv = -(ax - h.x) * h.s + (az - h.z) * h.c, qu = (bx - h.x) * h.c + (bz - h.z) * h.s, qv = -(bx - h.x) * h.s + (bz - h.z) * h.c, du = qu - pu, dv = qv - pv, B = h.hb + r, T = h.ht + r;
    let t0 = 0, t1 = 1;                                                           // Strecke gegen das aufgeblasene Rechteck schneiden
    for (const [p, d, g] of [[pu, du, B], [pv, dv, T]]) { if (Math.abs(d) < 1e-9) { if (p < -g || p > g) return false; continue; } let a = (-g - p) / d, b = (g - p) / d; if (a > b) { const c = a; a = b; b = c; } t0 = Math.max(t0, a); t1 = Math.min(t1, b); if (t0 > t1) return false; }
    return true;
  }
  const schneiden = (ax, az, bx, bz, cx, cz, dx, dz) => { const d1 = (bx - ax) * (cz - az) - (bz - az) * (cx - ax), d2 = (bx - ax) * (dz - az) - (bz - az) * (dx - ax), d3 = (dx - cx) * (az - cz) - (dz - cz) * (ax - cx), d4 = (dx - cx) * (bz - cz) - (dz - cz) * (bx - cx); return d1 * d2 < 0 && d3 * d4 < 0; };
  function strecke(karte, ax, az, bx, bz, r, nurSicht) {
    if (karte !== "aussen") {
      const R = raum(karte); if (!R) return true;
      for (const w of R.waende) if (schneiden(ax, az, bx, bz, w.ax, w.az, w.bx, w.bz)) return false;
      if (!nurSicht) for (const h of R.l) if (da(h.e) && trifftStrecke(h, ax, az, bx, bz, r)) return false;
      return true;
    }
    if (!aussen) baueAussen(); marke++;
    const L = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.ceil(L / (ZG * 0.7)));
    for (let k = 0; k <= n; k++) {
      const x = ax + (bx - ax) * k / n, z = az + (bz - az) * k / n;
      for (let j = Math.floor((z - 1) / ZG); j <= Math.floor((z + 1) / ZG); j++) for (let i = Math.floor((x - 1) / ZG); i <= Math.floor((x + 1) / ZG); i++) {
        const q = aussen.zellen.get(i + j * 1000); if (!q) continue;
        for (const h of q) { if (h.m === marke) continue; h.m = marke; if (nurSicht && !h.haus && !(h.stamm && h.R > 0.3)) continue; if (da(h.e) && trifftStrecke(h, ax, az, bx, bz, r)) return false; }
      }
    }
    return true;
  }
  K.frei = (karte, ax, az, bx, bz, r) => strecke(karte, ax, az, bx, bz, r || 0, false);
  // Sichtlinie in Augenhöhe: Häuser, dicke Stämme, Raumwände und draußen das Gelände dazwischen
  K.sicht = function (karte, ax, az, bx, bz) {
    if (!strecke(karte, ax, az, bx, bz, 0, true)) return false; if (karte !== "aussen") return true;
    const L = Math.hypot(bx - ax, bz - az), n = Math.ceil(L / 1.5), ya = GEL.tritt(ax, az) + 1.5, yb = GEL.tritt(bx, bz) + 1.2;
    for (let k = 1; k < n; k++) { const t = k / n; if (GEL.hoehe(ax + (bx - ax) * t, az + (bz - az) * t) > ya + (yb - ya) * t) return false; }
    return true;
  };
  // Strahl für die Kamera (nur draußen): Entfernung bis Gelände, Haus oder Stamm, höchstens max
  K.strahl = function (ax, ay, az, dx, dy, dz, max) {
    if (!aussen) baueAussen(); const S = 0.3;
    for (let t = S; t < max; t += S) {
      const x = ax + dx * t, y = ay + dy * t, z = az + dz * t; let zu = y < GEL.hoehe(x, z) + 0.2;
      if (!zu) { const q = aussen.zellen.get(Math.floor(x / ZG) + Math.floor(z / ZG) * 1000); if (q) for (const h of q) if ((h.haus || h.stamm) && y < h.y1 && y > h.y0 && ausHindernis(h, x, z, 0.15)) { zu = true; break; } }
      if (zu) return Math.max(0, t - S);
    }
    return max;
  };
  // zwei Körper weich auseinanderschieben; anteil = wie viel a nachgibt (0..1). Gibt true zurück, wenn sie sich berührten.
  K.weiche = function (a, b, ra, rb, anteil, staerke) {
    const dx = a.x - b.x, dz = a.z - b.z, R = ra + rb, d2 = dx * dx + dz * dz; if (d2 >= R * R) return false;
    const d = Math.sqrt(d2) || 0.01, s = (R - d) * (staerke === undefined ? 0.5 : staerke), ux = d2 ? dx / d : 1, uz = d2 ? dz / d : 0;
    a.x += ux * s * anteil; a.z += uz * s * anteil; b.x -= ux * s * (1 - anteil); b.z -= uz * s * (1 - anteil); return true;
  };
  return K;
})();
