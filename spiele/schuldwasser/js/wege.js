// wege.js — Wegsuche: draußen ein Gitter von 1 m (begehbar nach Wassertiefe, Stufen, Hindernissen, Stegen), in Räumen 0,25 m. A* mit Vorliebe für Wege
// und Bohlen, danach geglättet. Setzt kern.js, gelaende.js, karte_daten.js, koerper.js voraus.
// Schnittstelle: WEG.finde(karte, ax, az, bx, bz) → [[x, z], …] | null · WEG.erreichbar(karte, ax, az, bx, bz) · WEG.route(karteA, ax, az, karteB, bx, bz)
// → [{ karte, pfad, tuer }] über Türen hinweg · WEG.tueren(karte) · WEG.neu(wasserhoehe?) nach Wasserwechsel, WEG.neu("alles") nach geänderten Hindernissen.
"use strict";
var WEG = (function () {
  const G = { wasser: 0, STUFE: 0.75 }, gitter = {};                             // STUFE: höchster Höhenunterschied je Meter, den Leute gehen
  let festAussen = null, tuerListe = {};
  const KOST = { bohle: 1, weg: 1, gras: 1.5, kies: 1.5, laub: 1.6, torf: 3, fels: 2.6 };
  const orte = () => (typeof ORTE !== "undefined" ? ORTE : null);

  G.neu = function (was) {
    if (was === "alles") { festAussen = null; tuerListe = {}; for (const k in gitter) delete gitter[k]; if (typeof KOL !== "undefined") KOL.neu(); return; }
    if (typeof was === "number") { if (Math.abs(was - G.wasser) < 0.01 && gitter.aussen) return; G.wasser = was; }
    delete gitter.aussen;
  };

  // ---- Gitter bauen ------------------------------------------------------------------------------------------------------------------------
  function leer(nx, nz, s) { const n = nx * nz; return { nx, nz, s, kost: new Float32Array(n), hoch: new Float32Array(n), teil: new Int32Array(n), g: new Float32Array(n), von: new Int32Array(n), offen: new Uint32Array(n), zu: new Uint32Array(n), lauf: 0, aussen: false }; }
  function baueAussen() {
    GEL.start(); const nx = GEL.NX, nz = GEL.NZ, g = leer(nx, nz, 1); g.aussen = true;
    if (!festAussen) { festAussen = new Uint8Array(nx * nz); for (let z = 0; z < nz; z++) for (let x = 0; x < nx; x++) festAussen[z * nx + x] = KOL.fest("aussen", x, z, 0.3) ? 2 : (KOL.fest("aussen", x, z, 0.95) ? 1 : 0); }
    for (let z = 1; z < nz - 1; z++) for (let x = 1; x < nx - 1; x++) {
      const q = z * nx + x, h = GEL.tritt(x, z), tief = G.wasser - h; g.hoch[q] = h;
      if (festAussen[q] === 2 || tief > GEL.STEHT - 0.05) continue;
      g.kost[q] = (KOST[GEL.boden(x, z)] || 1.5) + (tief > 0 ? 0.4 + tief * 4 : 0) + (festAussen[q] ? 0.35 : 0);
    }
    teile(g); return g;
  }
  function baueRaum(id) {
    const O = orte(), R = O && O.RAEUME && O.RAEUME[id]; if (!R) return null;
    const s = 0.25, nx = Math.floor(R.b / s) + 1, nz = Math.floor(R.t / s) + 1, g = leer(nx, nz, s);
    for (let z = 0; z < nz; z++) for (let x = 0; x < nx; x++) { if (KOL.fest(id, x * s, z * s, 0.27)) continue; g.kost[z * nx + x] = KOL.fest(id, x * s, z * s, 0.5) ? 1.5 : 1; }
    teile(g); return g;
  }
  const hole = karte => gitter[karte] || (gitter[karte] = karte === "aussen" ? baueAussen() : baueRaum(karte));
  // Schritt von a nach b erlaubt? (beide begehbar, Stufe nicht zu hoch, schräg nur, wenn beide Nachbarn frei sind)
  function kante(g, a, b, schraeg, dx) {
    if (!g.kost[b]) return false;
    if (g.aussen && Math.abs(g.hoch[a] - g.hoch[b]) > G.STUFE * (schraeg ? 1.3 : 1)) return false;
    if (schraeg) { const c = a + dx, d = b - dx; if (!g.kost[c] || !g.kost[d]) return false; if (g.aussen && (Math.abs(g.hoch[a] - g.hoch[c]) > G.STUFE || Math.abs(g.hoch[a] - g.hoch[d]) > G.STUFE)) return false; }
    return true;
  }
  function teile(g) {                                                            // zusammenhängende Gebiete nummerieren
    const { nx, nz, teil, kost } = g, stapel = new Int32Array(nx * nz); let nr = 0; teil.fill(0);
    for (let q0 = 0; q0 < nx * nz; q0++) {
      if (!kost[q0] || teil[q0]) continue; nr++; let n = 0; stapel[n++] = q0; teil[q0] = nr;
      while (n) { const q = stapel[--n], x = q % nx, z = (q / nx) | 0; if (x > 0 && !teil[q - 1] && kante(g, q, q - 1)) { teil[q - 1] = nr; stapel[n++] = q - 1; } if (x < nx - 1 && !teil[q + 1] && kante(g, q, q + 1)) { teil[q + 1] = nr; stapel[n++] = q + 1; } if (z > 0 && !teil[q - nx] && kante(g, q, q - nx)) { teil[q - nx] = nr; stapel[n++] = q - nx; } if (z < nz - 1 && !teil[q + nx] && kante(g, q, q + nx)) { teil[q + nx] = nr; stapel[n++] = q + nx; } }
    }
    g.teile = nr;
  }
  // nächste begehbare Zelle (Suche in wachsenden Ringen); bevorzugt = Gebiet, das getroffen werden soll
  function zelle(g, x, z, weit, bevorzugt) {
    const i0 = SW.klemme(Math.round(x / g.s), 0, g.nx - 1), j0 = SW.klemme(Math.round(z / g.s), 0, g.nz - 1); let best = -1, bd = 1e9;
    for (let r = 0; r <= weit; r++) {
      for (let j = j0 - r; j <= j0 + r; j++) { if (j < 0 || j >= g.nz) continue; for (let i = i0 - r; i <= i0 + r; i += (j === j0 - r || j === j0 + r) ? 1 : 2 * r || 1) { if (i < 0 || i >= g.nx) continue; const q = j * g.nx + i; if (!g.kost[q] || (bevorzugt && g.teil[q] !== bevorzugt)) continue; const d = (i * g.s - x) ** 2 + (j * g.s - z) ** 2; if (d < bd) { bd = d; best = q; } } }
      if (best >= 0 && r >= 1) break; if (best >= 0 && bd < 0.3 * g.s * g.s) break;
    }
    return best;
  }

  // ---- A* --------------------------------------------------------------------------------------------------------------------------------
  let haufen = new Int32Array(4096), wert = new Float32Array(4096), hn = 0;
  function rein(q, f) { if (hn >= haufen.length) { const a = new Int32Array(hn * 2), b = new Float32Array(hn * 2); a.set(haufen); b.set(wert); haufen = a; wert = b; } let i = hn++; while (i > 0) { const p = (i - 1) >> 1; if (wert[p] <= f) break; haufen[i] = haufen[p]; wert[i] = wert[p]; i = p; } haufen[i] = q; wert[i] = f; }
  function raus() { const oben = haufen[0], q = haufen[--hn], f = wert[hn]; let i = 0; for (;;) { let k = 2 * i + 1; if (k >= hn) break; if (k + 1 < hn && wert[k + 1] < wert[k]) k++; if (wert[k] >= f) break; haufen[i] = haufen[k]; wert[i] = wert[k]; i = k; } haufen[i] = q; wert[i] = f; return oben; }
  const DX = [1, -1, 0, 0, 1, 1, -1, -1], DZ = [0, 0, 1, -1, 1, -1, 1, -1];
  function suche(g, a, b) {
    const { nx, kost, von, offen, zu } = g, gk = g.g, lauf = ++g.lauf, bx = b % nx, bz = (b / nx) | 0, H = 1.15; hn = 0;
    gk[a] = 0; von[a] = -1; offen[a] = lauf; rein(a, 0);
    while (hn) {
      const q = raus(); if (q === b) return true; if (zu[q] === lauf) continue; zu[q] = lauf; const x = q % nx, z = (q / nx) | 0;
      for (let k = 0; k < 8; k++) {
        const x2 = x + DX[k], z2 = z + DZ[k]; if (x2 < 0 || z2 < 0 || x2 >= nx || z2 >= g.nz) continue; const p = z2 * nx + x2; if (zu[p] === lauf || !kante(g, q, p, k > 3, DX[k])) continue;
        const neu = gk[q] + (k > 3 ? 1.4142 : 1) * (kost[q] + kost[p]) * 0.5; if (offen[p] === lauf && gk[p] <= neu) continue;
        gk[p] = neu; von[p] = q; offen[p] = lauf; const ex = Math.abs(x2 - bx), ez = Math.abs(z2 - bz); rein(p, neu + H * (Math.max(ex, ez) + 0.4142 * Math.min(ex, ez)));
      }
    }
    return false;
  }
  // gerade Linie zwischen zwei Zellen: begehbar, ohne hohe Stufe, und nicht teurer als erlaubt? Gibt die Kosten zurück oder -1.
  function linie(g, a, b, hoechstens) {
    const nx = g.nx, ax = a % nx, az = (a / nx) | 0, bx = b % nx, bz = (b / nx) | 0, L = Math.hypot(bx - ax, bz - az), n = Math.ceil(L * 2); let vor = a, summe = 0;
    for (let k = 1; k <= n; k++) {
      const t = k / n, q = Math.round(az + (bz - az) * t) * nx + Math.round(ax + (bx - ax) * t); if (q === vor) continue;
      const d = q - vor, schraeg = d !== 1 && d !== -1 && d !== nx && d !== -nx; if (!kante(g, vor, q, schraeg, schraeg ? (q % nx) - (vor % nx) : 0)) return -1;
      summe += (schraeg ? 1.4142 : 1) * (g.kost[vor] + g.kost[q]) * 0.5; if (summe > hoechstens) return -1; vor = q;
    }
    return summe;
  }
  G.finde = function (karte, ax, az, bx, bz) {
    const g = hole(karte); if (!g) return [[ax, az], [bx, bz]];                   // Raum ohne Daten: gerade hinüber
    const a = zelle(g, ax, az, g.aussen ? 4 : 8); if (a < 0) return null; let b = zelle(g, bx, bz, g.aussen ? 5 : 10, g.teil[a]); if (b < 0) return null;
    if (a === b) return [[ax, az], [bx, bz]]; if (!suche(g, a, b)) return null;
    const zellen = []; for (let q = b; q >= 0; q = g.von[q]) zellen.push(q); zellen.reverse();
    // Glätten: von jedem Punkt so weit wie möglich geradeaus, solange die Gerade nicht merklich teurer ist als der gefundene Weg
    const pfad = [[ax, az]], gk = g.gk || g.g; let i = 0;
    while (i < zellen.length - 1) {
      let j = Math.min(zellen.length - 1, i + 48), gut = i + 1;
      for (; j > i + 1; j -= (j - i > 12 ? 3 : 1)) if (linie(g, zellen[i], zellen[j], (gk[zellen[j]] - gk[zellen[i]]) * 1.06 + 0.3) >= 0) { gut = j; break; }
      i = gut; pfad.push([(zellen[i] % g.nx) * g.s, ((zellen[i] / g.nx) | 0) * g.s]);
    }
    const e = pfad[pfad.length - 1], dz = Math.hypot(e[0] - bx, e[1] - bz);
    if (dz < g.s * 0.75 && !KOL.fest(karte, bx, bz, 0.25)) { e[0] = bx; e[1] = bz; } else if (dz < 1.2 && karte === "aussen" && !KOL.fest(karte, bx, bz, 0.25) && G.wasser - GEL.tritt(bx, bz) < GEL.STEHT) pfad.push([bx, bz]);
    return pfad;
  };
  G.erreichbar = function (karte, ax, az, bx, bz) {
    const g = hole(karte); if (!g) return true; const a = zelle(g, ax, az, g.aussen ? 2 : 6); if (a < 0) return false; return zelle(g, bx, bz, g.aussen ? 2 : 6, g.teil[a]) >= 0;
  };
  G.laenge = p => { let l = 0; for (let i = 0; p && i + 1 < p.length; i++) l += Math.hypot(p[i + 1][0] - p[i][0], p[i + 1][1] - p[i][1]); return l; };
  G.gitter = hole;

  // ---- Türen: wo man steht, wohin es geht, wo man ankommt -------------------------------------------------------------------------------------
  // Eintrag: { id, karte, x, z, blick (zur Tür hin), nach, an: { x, z, blick }, name, raum, e (Datensatz mit wenn/zu) }
  G.tueren = function (karte) {
    if (tuerListe[karte]) return tuerListe[karte]; const O = orte(), l = tuerListe[karte] = []; if (!O) return l; const RR = O.RAEUME || {};
    const innen = (rid, t) => ({ x: t.x + Math.cos(t.blick) * 0.7, z: t.z + Math.sin(t.blick) * 0.7, blick: t.blick });
    if (karte === "aussen") {
      for (const b of O.BAUTEN) (b.tueren || []).forEach((t, nr) => {
        if (!t.raum) return; const p = O.tuerPunkt(b, t, 0.75), R = RR[t.raum]; let an = null;
        if (R) { const rt = (R.tueren || []).find(q => q.nach === "aussen" && (q.bau || b.id) === b.id && (q.tuer === undefined || q.tuer === nr)) || (R.tueren || []).find(q => q.nach === "aussen"); an = rt ? (rt.zurueck || innen(t.raum, rt)) : { x: R.b / 2, z: R.t / 2, blick: 0 }; }
        l.push({ id: b.id + "." + nr, karte, x: p.x, z: p.z, blick: p.blick, nach: t.raum, an, name: R ? R.name : b.name, raum: R ? t.raum : null, e: t, art: t.art || "tuer" });
      });
      return l;
    }
    const R = RR[karte]; if (!R) return l;
    for (const t of R.tueren || []) {
      const hier = innen(karte, t); let an = t.an || null, name = t.name;
      if (!an && t.nach === "aussen") { const b = O.bau(t.bau || karte) || O.BAUTEN.find(q => (q.tueren || []).some(u => u.raum === karte)); if (b) { const bt = b.tueren[t.tuer || 0] && (t.tuer !== undefined || b.tueren[0].raum === karte) ? b.tueren[t.tuer || 0] : b.tueren.find(u => u.raum === karte) || b.tueren[0], p = O.tuerPunkt(b, bt, 1.1); an = { x: p.x, z: p.z, blick: p.blick + Math.PI }; } }
      if (!an && RR[t.nach]) { const gegen = (RR[t.nach].tueren || []).find(q => q.nach === karte); an = gegen ? innen(t.nach, gegen) : { x: RR[t.nach].b / 2, z: RR[t.nach].t / 2, blick: 0 }; }
      l.push({ id: karte + "." + (t.id || l.length), karte, x: hier.x, z: hier.z, blick: t.blick + Math.PI, nach: t.nach, an, name: name || (t.nach === "aussen" ? "nach draußen" : (RR[t.nach] || {}).name || t.nach), raum: t.nach === "aussen" || RR[t.nach] ? t.nach : null, e: t, art: t.art || "tuer" });
    }
    return l;
  };
  // Weg über Karten hinweg: kürzeste Folge von Türen (Breitensuche über die Karten), dann je Karte ein Weg
  G.route = function (ka, ax, az, kb, bx, bz) {
    if (ka === kb) { const p = G.finde(ka, ax, az, bx, bz); return p ? [{ karte: ka, pfad: p, tuer: null }] : null; }
    const vor = { [ka]: null }, reihe = [ka]; let gefunden = false;
    while (reihe.length && !gefunden) { const k = reihe.shift(); for (const t of G.tueren(k)) { if (!t.raum || !t.an || t.nach in vor) continue; vor[t.nach] = { k, t }; if (t.nach === kb) { gefunden = true; break; } reihe.push(t.nach); } }
    if (!gefunden) return null; const kette = []; for (let k = kb; vor[k]; k = vor[k].k) kette.unshift(vor[k]);
    const teile = []; let x = ax, z = az;
    for (const { k, t } of kette) { const p = G.finde(k, x, z, t.x, t.z); if (!p) return null; teile.push({ karte: k, pfad: p, tuer: t }); x = t.an.x; z = t.an.z; }
    const p = G.finde(kb, x, z, bx, bz); if (!p) return null; teile.push({ karte: kb, pfad: p, tuer: null }); return teile;
  };
  return G;
})();
