// gl_figuren.js — Figuren aus Grundkoerpern mit Gelenken: Helden (mit getragener Ausruestung), Gegner, Dorfbewohner,
// Baerengestalt, Ambros in drei Stufen, dazu Truhe, Altar, Schluessel, Trank und Geschosse. Weitere Figuren: gl_figuren2.js.
// Jede Figur schaut in der Ruhe nach +z, links ist +x, Hoehe in Kacheln. Haltungen: haltung() setzt Drehungen je Gelenk.
"use strict";
(function () {
  const L = G3.LAGE, M = G3.M, S = L.stoff;
  // Gelenke des Menschen
  const W = 0, RU = 1, KO = 2, OL = 3, UL = 4, OR = 5, UR = 6, BL = 7, KL_ = 8, BR = 9, KR = 10, WA = 11, NE = 12, U1 = 13, U2 = 14, RO = 15;
  const ELTERN = [-1, 0, 1, 1, 3, 1, 5, 0, 7, 0, 9, 6, 4, 1, 13, 0];
  const PIV = [[0, 0.6, 0], [0, 0.62, 0], [0, 1.0, 0], [0.2, 0.91, 0], [0.245, 0.7, 0], [-0.2, 0.91, 0], [-0.245, 0.7, 0], [0.085, 0.58, 0], [0.095, 0.32, 0], [-0.085, 0.58, 0], [-0.095, 0.32, 0], [-0.255, 0.5, 0.02], [0.255, 0.5, 0.02], [0, 0.95, -0.1], [0, 0.55, -0.16], [0, 0.62, 0]];
  const GELENKE = 18;

  // ---- Waffen: entlang +z ab der Hand (Gelenk WA) -------------------------------------------------------
  function waffe(n, art, k, h) {
    const x = h[0], y = h[1], z = h[2], stahl = { f: "#c2c9d6", g: 0.9, k: k }, griff = { f: "#4a3020", k: k, l: S }, gold = { f: "#b98f3e", g: 0.7, k: k }, holz = { f: "#6e4c2c", k: k, l: L.holz };
    if (art === "schwert") {
      n.kapsel([x, y, z - 0.08], [x, y, z + 0.05], 0.018, 0.018, 7, griff); n.kugel(x, y, z - 0.11, 0.03, 0.03, 0.03, gold, 7); n.kapsel([x - 0.09, y, z + 0.07], [x + 0.09, y, z + 0.07], 0.018, 0.018, 7, gold);
      const o = 0.034, d = 0.011, a = z + 0.08, b = z + 0.62, e = z + 0.74;                                                      // Klinge mit Rautenquerschnitt
      for (const s of [1, -1]) { n.flaeche([x - o * s, y, a], [x, y + d * s, a], [x, y + d * s, b], [x - o * s, y, b], stahl); n.flaeche([x, y + d * s, a], [x + o * s, y, a], [x + o * s, y, b], [x, y + d * s, b], stahl); n.dreieck([x - o * s, y, b], [x, y + d * s, b], [x, y, e], stahl); n.dreieck([x, y + d * s, b], [x + o * s, y, b], [x, y, e], stahl); }
    } else if (art === "axt" || art === "beil") {
      const l = art === "axt" ? 0.62 : 0.4, r = art === "axt" ? 0.17 : 0.12; n.kapsel([x, y, z - 0.12], [x, y, z + l], 0.018, 0.016, 7, holz);
      const kl = (s) => { for (let i = 0; i < 5; i++) { const w = -0.75 + i * 0.3, v = w + 0.3, p = [x, y + s * Math.cos(w) * r, z + l - 0.1 + Math.sin(w) * r * 1.05], q = [x, y + s * Math.cos(v) * r, z + l - 0.1 + Math.sin(v) * r * 1.05], m0 = [x + 0.016, y + s * 0.02, z + l - 0.14 + i * 0.016], m1 = [x - 0.016, y + s * 0.02, z + l - 0.14 + i * 0.016]; n.flaeche(m0, p, q, m0, stahl); n.flaeche(m0, q, p, m0, stahl); n.flaeche(m1, q, p, m1, stahl); n.flaeche(m1, p, q, m1, stahl); } };
      kl(1); if (art === "axt") kl(-1); n.kasten(x - 0.026, y - 0.035, z + l - 0.17, x + 0.026, y + 0.035, z + l - 0.03, { f: "#6b707c", g: 0.7, k: k });
    } else if (art === "keule") {
      n.rohr([x, y, z - 0.12], [x, y, z + 0.55], [[0, 0.02], [0.3, 0.02], [0.6, 0.045], [0.85, 0.075], [0.97, 0.06], [1, 0]], 8, holz); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; n.rohr([x + Math.cos(a) * 0.06, y + Math.sin(a) * 0.06, z + 0.36 + i % 2 * 0.07], [x + Math.cos(a) * 0.12, y + Math.sin(a) * 0.12, z + 0.38 + i % 2 * 0.07], [[0, 0.015], [1, 0]], 5, stahl); }
    } else if (art === "sichel") {
      n.kapsel([x, y, z - 0.06], [x, y, z + 0.12], 0.018, 0.018, 7, holz); let v = null; for (let i = 0; i <= 9; i++) { const w = -1.5 + i * 0.36, p = [x, y + 0.17 + Math.sin(w) * 0.17, z + 0.18 + Math.cos(w) * 0.17]; if (v) n.kapsel(v, p, 0.02 * (1 - i / 11), 0.02 * (1 - (i + 1) / 11), 5, { f: "#cfdcc0", g: 0.9, k: k }, [0.35, 1]); v = p; }
    } else if (art === "stab" || art === "kristall") {
      n.kapsel([x, y, z - 0.42], [x, y, z + 0.52], 0.017, 0.02, 7, holz);
      if (art === "stab") { let v = null; for (let i = 0; i <= 8; i++) { const w = i * 0.6, p = [x, y + Math.sin(w) * 0.07 * (1 - i / 12), z + 0.59 - Math.cos(w) * 0.07 * (1 - i / 12)]; if (v) n.kapsel(v, p, 0.017, 0.014, 5, holz); v = p; } n.kugel(x, y, z + 0.59, 0.028, 0.028, 0.028, { f: "#ffcf7a", e: 0.55, k: k }, 7); }
      else { n.rohr([x, y, z + 0.5], [x, y, z + 0.76], [[0, 0], [0.4, 0.055], [1, 0]], 6, { f: "#9ec4ff", e: 0.75, g: 0.9, k: k }); for (let i = 0; i < 3; i++) { const a = i / 3 * TAU; n.kapsel([x, y, z + 0.5], [x + Math.cos(a) * 0.065, y + Math.sin(a) * 0.065, z + 0.6], 0.012, 0.006, 5, gold); } }
    }
  }

  // ---- Mensch nach Beschreibung ------------------------------------------------------------------------------
  function mensch(n, o) {
    const h = o.haut || "#d1a47c", b = o.breit || 1, d = o.dick || 1, st = o.stiefel || "#2a1f17", hs = o.hose || "#3c3a3e", he = o.hemd || "#5d6470", ae = o.aermel || he, ha = o.hand || h;
    if (!o.schwebt) for (const [s, a, c] of [[1, BL, KL_], [-1, BR, KR]]) {
      n.kapsel([s * 0.082 * b, 0.56, 0], [s * 0.095, 0.33, 0], 0.08 * d, 0.06 * d, 9, { f: hs, k: a, l: S }); n.kapsel([s * 0.095, 0.31, 0], [s * 0.1, 0.1, -0.005], 0.057 * d, 0.047 * d, 9, { f: o.barfuss ? h : st, k: c, l: o.barfuss ? 0 : S });
      if (!o.barfuss) n.rohr([s * 0.096, 0.25, 0], [s * 0.096, 0.3, 0], [[0, 0.066 * d], [1, 0.074 * d], [1, 0.05]], 9, { f: st, s: 1.35, k: c, l: S }); n.kugel(s * 0.1, 0.045, 0.045, 0.052, 0.048, 0.1, { f: o.barfuss ? h : st, k: c, l: o.barfuss ? 0 : S }, 8);
    }
    n.kugel(0, 0.6, 0, 0.142 * b * d, 0.1, 0.105 * d, { f: hs, l: S }, 10);
    n.rohr([0, 0.56, 0], [0, 1.0, 0], [[0, 0], [0.02, 0.13 * d], [0.2, 0.142 * d], [0.55, 0.178], [0.78, 0.19], [0.9, 0.15], [1, 0.055]], 12, { f: he, k: RU, l: S }, [b, 0.68 * d]);
    for (const [s, a, c, H] of [[1, OL, UL, NE], [-1, OR, UR, WA]]) {
      const x = s * 0.2 * b; n.kugel(x * 0.98, 0.91, 0, 0.077 * d, 0.072 * d, 0.072 * d, { f: ae, k: a, l: S }, 9); n.kapsel([x, 0.9, 0], [s * 0.245 * b, 0.72, 0], 0.062 * d, 0.05 * d, 8, { f: ae, k: a, l: S });
      n.kapsel([s * 0.245 * b, 0.7, 0], [s * 0.255 * b, 0.545, 0.015], 0.049 * d, 0.04 * d, 8, { f: o.unterarm || ae, k: c, l: o.unterarm ? 0 : S }); n.kugel(s * 0.255 * b, 0.5, 0.022, 0.04 * d, 0.048 * d, 0.045 * d, { f: ha, k: c }, 8);
    }
    // Hals, Kopf, Gesicht
    n.kapsel([0, 0.96, 0], [0, 1.04, 0.005], 0.05, 0.048, 8, { f: h, k: RU }); const k = KO, g = o.gesicht || {};
    n.kugel(0, 1.135, 0.012, 0.102, 0.122, 0.108, { f: h, k: k }, 14); n.kugel(0, 1.075, 0.045, 0.066, 0.055, 0.07, { f: h, k: k }, 9);
    if (!g.keins) {
      n.rohr([0, 1.145, 0.108], [0, 1.1, 0.138], [[0, 0.01], [0.8, 0.02], [1, 0]], 6, { f: h, s: 0.95, k: k }); for (const s of [1, -1]) { n.kugel(s * 0.101, 1.125, 0.0, 0.016, 0.032, 0.022, { f: h, s: 0.92, k: k }, 6);
        if (!g.leucht) n.kugel(s * 0.04, 1.145, 0.101, 0.019, 0.014, 0.012, { f: "#efe9dc", k: k, g: 0.5 }, 7); n.kugel(s * 0.04, 1.145, g.leucht ? 0.106 : 0.11, g.leucht ? 0.017 : 0.01, g.leucht ? 0.014 : 0.011, 0.008, { f: g.auge || "#2a1c12", e: g.leucht || 0, k: k, g: 0.6 }, 6);
        n.mit(q => q.kasten(-0.024, -0.005, 0, 0.024, 0.006, 0.014, { f: o.haar || "#3a2a1c", s: 0.8, k: k }), m => { M.schiebe(m, s * 0.041, 1.172, 0.098); M.drehZ(m, s * (g.boese ? 0.35 : -0.08)); }); }
      n.kasten(-0.024, 1.068, 0.106, 0.024, 1.074, 0.116, { f: g.mund || "#7a4436", k: k });
    }
    // Haar und Bart
    const hf = { f: o.haar || "#4a3a2c", k: k, l: S }, art = o.frisur || "kurz";
    if (art !== "glatze") { n.kugel(0, 1.15, -0.008, 0.112, 0.124, 0.118, hf, 13, 0.12, 1); n.kugel(0, 1.13, -0.045, 0.108, 0.118, 0.085, hf, 11); }
    if (art === "kurz") for (let i = 0; i < 7; i++) n.kugel(-0.07 + i * 0.023, 1.215 + Math.sin(i * 1.9) * 0.012, 0.075 - Math.abs(i - 3) * 0.008, 0.024, 0.02, 0.03, hf, 6);
    if (art === "zopf") { let v = [0, 1.1, -0.12]; for (let i = 1; i < 6; i++) { const p = [Math.sin(i) * 0.012, 1.1 - i * 0.062, -0.13 - Math.sin(i * 0.5) * 0.03]; n.kapsel(v, p, 0.032 - i * 0.003, 0.03 - i * 0.003, 6, Object.assign({}, hf, { k: i > 2 ? RU : KO })); v = p; } }
    if (art === "zoepfe") for (const s of [1, -1]) { let v = [s * 0.1, 1.09, -0.02]; for (let i = 1; i < 5; i++) { const p = [s * (0.12 + i * 0.008), 1.09 - i * 0.05, 0]; n.kapsel(v, p, 0.026, 0.024, 6, hf); v = p; } }
    if (art === "dutt") { n.kugel(0, 1.245, -0.075, 0.055, 0.05, 0.055, hf, 9); }
    if (art === "kranz") n.kugel(0, 1.12, -0.02, 0.116, 0.07, 0.116, hf, 12);
    if (o.bart) { const bf = { f: o.bart, k: k, l: S }; n.kugel(0, 1.062, 0.05, 0.082, 0.075, 0.074, bf, 10, -1, 0.35); n.kugel(0, 1.02, 0.075, 0.05, 0.06, 0.045, bf, 8); n.kapsel([-0.035, 1.085, 0.112], [0.035, 1.085, 0.112], 0.014, 0.014, 6, bf); }
    n.rohr([0, 0.615, 0], [0, 0.665, 0], [[0, 0.146 * d], [0, 0.156 * d], [1, 0.156 * d], [1, 0.14 * d]], 14, { f: o.guertel || "#2c2118", k: RU, g: 0.2 }, [b, 0.74 * d]); n.kasten(-0.03, 0.62, 0.108 * d, 0.03, 0.662, 0.125 * d, { f: "#b0893c", g: 0.75, k: RU });
    if (o.robe) {                                         // Rock bis zum Boden, schwingt mit dem Gelenk RO
      const u = o.robeU || 0.02, q = { f: o.robe, l: S }; n.rohr([0, u, 0], [0, 0.68, 0], [[0, 0.262 * d, { k: RO, s: 0.62 }], [0.12, 0.25 * d, { k: RO, s: 0.8 }], [0.45, 0.205 * d, { k: RO, s: 0.92 }], [0.8, 0.158 * d], [1, 0.148 * d]], 18, q, [b * 0.98, 0.82]);
      n.rohr([0, u, 0], [0, 0.6, 0], [[1, 0.12, { s: 0.3 }], [0, 0.25 * d, { k: RO, s: 0.3 }]], 14, q, [b * 0.98, 0.82]); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; n.kapsel([Math.cos(a) * 0.245 * d * b, u + 0.02, Math.sin(a) * 0.205 * d], [Math.cos(a) * 0.15 * d * b, 0.58, Math.sin(a) * 0.125 * d], 0.016, 0.008, 5, Object.assign({}, q, { k: RO, s: 0.85 })); }
    }
    if (o.umhang) { const br = 0.235 * b; n.tuch(9, 10, (u, v) => { const a = (u - 0.5) * (2.5 - v * 0.55), w = br * (0.86 + v * 0.5), t = 0.115 + v * 0.11 + Math.sin(u * 19) * 0.013 * v; return [Math.sin(a) * w, 0.965 - v * (o.umhangL || 0.84), -Math.cos(a) * t - 0.01, v < 0.3 ? RU : (v < 0.68 ? U1 : U2), 0.75 + 0.25 * Math.cos(u * 19)]; }, { f: o.umhang, l: S }, true); n.rohr([0, 0.93, 0], [0, 1.0, 0.0], [[0, 0.2 * b], [0.5, 0.17 * b], [1, 0.1]], 12, { f: o.umhang, k: RU, l: S, s: 0.9 }, [1, 0.62]); }
    if (o.kapuze) {                                       // Kapuze: offen nach vorn
      const q = { f: o.kapuze, k: k, l: S }; n.tuch(14, 9, (u, v) => { const a = (u - 0.5) * 4.5, w = v * 2.05 - 0.2, r = 0.143 - 0.012 * Math.cos(a), y = 1.13 + Math.cos(w) * 0.152, c = Math.sin(Math.max(0.02, w)) * r; return [Math.sin(a) * c, y - Math.max(0, w - 1.3) * 0.04, -Math.cos(a) * c * 1.08 + 0.002 - (1 - v) * 0.05]; }, q, true);
      n.rohr([0, 0.94, 0], [0, 1.06, -0.01], [[0, 0.17], [0.6, 0.12], [1, 0.11]], 12, Object.assign({}, q, { k: RU }), [1, 0.75]);
    }
    if (o.waffe) waffe(n, o.waffe, WA, [-0.255 * b, 0.5, 0.022]);
  }
  function platten(n, b, f, voll) {                       // Schulterstuecke, Brust, Armschienen
    const o = { f: f, g: 0.85, k: RU };
    for (const [s, a, u] of [[1, OL, UL], [-1, OR, UR]]) { n.kugel(s * 0.215 * b, 0.925, 0, 0.1, 0.085, 0.098, { f: f, g: 0.85, k: a }, 11, 0.0, 1); n.kugel(s * 0.225 * b, 0.885, 0, 0.09, 0.075, 0.088, { f: f, g: 0.8, s: 0.8, k: a }, 10, 0.0, 1); n.rohr([s * 0.215 * b, 0.922, 0], [s * 0.215 * b, 0.935, 0], [[0, 0.102], [1, 0.1]], 12, { f: "#b0893c", g: 0.8, k: a });
      if (voll) n.rohr([s * 0.247 * b, 0.69, 0.002], [s * 0.254 * b, 0.56, 0.014], [[0, 0.062], [0.5, 0.055], [1, 0.05]], 9, { f: f, g: 0.8, k: u }); }
    if (voll) { n.rohr([0, 0.62, 0], [0, 0.97, 0], [[0, 0.158], [0.35, 0.17], [0.6, 0.2], [0.85, 0.19], [1, 0.1]], 14, o, [b, 0.74]); n.kasten(-0.008, 0.66, 0.125, 0.008, 0.93, 0.152, { f: f, s: 1.15, g: 0.9, k: RU }); for (const s of [1, -1]) n.kugel(s * 0.075, 0.55, 0.045, 0.075, 0.09, 0.075, { f: f, g: 0.8, s: 0.85 }, 9); }
  }

  // ---- Helden mit Ausruestung -----------------------------------------------------------------------------------------
  function heldSpec(h, a) {
    const f = h.farben, ku = a && a.koerper, ko = a && a.kopf, wa = a && a.waffe ? a.waffe.art : h.waffe, s = { haut: f.haut, haar: f.haar, hemd: f.rock, hose: f.beine, guertel: f.guertel, waffe: wa, umhang: f.umhang };
    if (h.id === "garrick") Object.assign(s, { breit: 1.16, dick: 1.1, bart: f.haar, stiefel: "#2b1f16", unterarm: "#5a4028", umhang: "#6b2129", frisur: "kurz" });
    if (h.id === "mara") Object.assign(s, { breit: 0.94, dick: 0.94, frisur: "zopf", kapuze: ko ? null : "#35583c", umhang: "#35583c", umhangL: 0.72, hemd: "#59703f", aermel: "#7d6a4a", unterarm: "#5a4028", hose: "#4f4030", stiefel: "#3a2718" });
    if (h.id === "anselm") Object.assign(s, { robe: f.rock, umhang: null, bart: "#b3ada0", haar: "#9c968a", frisur: "kranz", kapuze: null, aermel: f.rock, hose: "#3c2f24", breit: 1.0 });
    if (ku) { const c = ku.farbe; if (ku.art === "robe") { s.robe = "#54459a"; s.hemd = "#54459a"; s.aermel = "#54459a"; s.guertel = "#d8cfa8"; } else if (ku.art === "leder") { s.hemd = "#7d5632"; s.unterarm = "#4a321e"; } else { s.hemd = c; if (s.robe) s.robe = f.rock; } }
    return s;
  }
  function held(h, a) {
    const n = new G3.Netz(), s = heldSpec(h, a), ku = a && a.koerper, ko = a && a.kopf, am = a && a.amulett; mensch(n, s); const b = s.breit || 1;
    if (ku && ku.art === "platte") platten(n, b, "#aeb6c4", true); else if (h.id === "garrick") platten(n, b, "#8f97a6", false);
    if (ku && ku.art === "kette") { n.rohr([0, 0.5, 0], [0, 0.97, 0], [[0, 0.19], [0.25, 0.16], [0.6, 0.195], [0.86, 0.19], [1, 0.1]], 14, { f: "#8e96a4", g: 0.6, k: RU, l: S }, [b, 0.75]); }
    if (ku && ku.art === "leder") { for (let i = 0; i < 4; i++) n.kasten(-0.05, 0.7 + i * 0.06, 0.118 * (s.dick || 1), 0.05, 0.712 + i * 0.06, 0.138 * (s.dick || 1), { f: "#2e1d10", k: RU }); }
    if (ko) {
      if (ko.art === "helm") { const q = { f: "#98a0ae", g: 0.85, k: KO }; n.kugel(0, 1.15, -0.004, 0.125, 0.135, 0.132, q, 14, -0.05, 1); n.rohr([0, 1.135, -0.004], [0, 1.16, -0.004], [[0, 0.128], [0.1, 0.136], [0.9, 0.136], [1, 0.126]], 14, { f: "#6a707c", g: 0.8, k: KO }, [1, 1.05]); n.kasten(-0.012, 1.075, 0.118, 0.012, 1.16, 0.14, q); for (const w of [1, -1]) n.kasten(w * 0.085, 1.05, -0.02, w * 0.112, 1.14, 0.07, q); n.kapsel([0, 1.285, -0.06], [0, 1.27, 0.05], 0.012, 0.012, 6, { f: "#b0893c", g: 0.8, k: KO }); }
      else if (ko.art === "kappe") { n.kugel(0, 1.155, -0.004, 0.121, 0.13, 0.127, { f: "#7d5632", k: KO, l: S }, 13, 0.05, 1); n.rohr([0, 1.155, 0], [0, 1.185, 0], [[0, 0.128], [1, 0.126]], 14, { f: "#4a3320", k: KO }, [1, 1.05]); }
      else if (ko.art === "reif") { n.rohr([0, 1.165, 0], [0, 1.19, 0], [[0, 0.112], [0.1, 0.12], [0.9, 0.12], [1, 0.112]], 16, { f: "#e0b850", g: 0.95, k: KO }, [1, 1.05]); n.kugel(0, 1.18, 0.127, 0.018, 0.022, 0.012, { f: "#e03838", e: 0.5, g: 0.9, k: KO }, 7); }
      else if (ko.art === "kapuze") kapuzeAllein(n, "#4d3b78");
    }
    if (am) { n.kapsel([-0.07, 0.97, 0.06], [0, 0.85, 0.137], 0.006, 0.006, 5, { f: "#c8a24a", g: 0.8, k: RU }); n.kapsel([0.07, 0.97, 0.06], [0, 0.85, 0.137], 0.006, 0.006, 5, { f: "#c8a24a", g: 0.8, k: RU }); n.kugel(0, 0.84, 0.14, 0.024, 0.028, 0.012, { f: am.farbe, e: 0.4, g: 0.9, k: RU }, 8); }
    if (h.id === "mara") { n.mit(q => { q.rohr([0, -0.2, 0], [0, 0.2, 0], [[0, 0.03], [0.05, 0.05], [1, 0.058], [1, 0.045], [0.9, 0]], 9, { f: "#5a3c22", k: RU, l: S }); for (let i = 0; i < 5; i++) { const a = i * 1.3; q.kapsel([Math.cos(a) * 0.028, 0.1, Math.sin(a) * 0.028], [Math.cos(a) * 0.03, 0.27, Math.sin(a) * 0.03], 0.006, 0.006, 4, { f: "#b8a888", k: RU }); q.kasten(Math.cos(a) * 0.03 - 0.014, 0.25, Math.sin(a) * 0.03 - 0.002, Math.cos(a) * 0.03 + 0.014, 0.3, Math.sin(a) * 0.03 + 0.002, { f: "#a83c3c", k: RU }); } }, m => { M.schiebe(m, 0.02, 0.86, -0.24); M.drehZ(m, 0.45); }); }
    if (h.id === "anselm") { const x = 0.255, y = 0.36, z = 0.03, e = { f: "#3a2f22", g: 0.6, k: NE }; n.rohr([x, y - 0.075, z], [x, y - 0.055, z], [[0, 0], [0, 0.055], [1, 0.05], [1, 0]], 8, e); n.kugel(x, y, z, 0.04, 0.055, 0.04, { f: "#ffdf9a", e: 1, k: NE }, 9); for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + 0.78; n.kapsel([x + Math.cos(a) * 0.05, y - 0.06, z + Math.sin(a) * 0.05], [x + Math.cos(a) * 0.045, y + 0.06, z + Math.sin(a) * 0.045], 0.006, 0.006, 4, e); } n.rohr([x, y + 0.055, z], [x, y + 0.11, z], [[0, 0.06], [0.4, 0.045], [1, 0.008]], 8, e); n.kapsel([x, y + 0.1, z], [x, 0.5, z], 0.006, 0.006, 5, e);
      n.kapsel([-0.05, 0.98, 0.06], [0, 0.82, 0.138], 0.007, 0.007, 5, { f: "#6a4a2c", k: RU }); n.kapsel([0.05, 0.98, 0.06], [0, 0.82, 0.138], 0.007, 0.007, 5, { f: "#6a4a2c", k: RU }); n.kasten(-0.008, 0.76, 0.14, 0.008, 0.83, 0.15, { f: "#c8a860", g: 0.7, k: RU }); n.kasten(-0.026, 0.796, 0.14, 0.026, 0.81, 0.15, { f: "#c8a860", g: 0.7, k: RU }); }
    return n;
  }
  function kapuzeAllein(n, f) { const q = { f: f, k: KO, l: S }; n.tuch(14, 9, (u, v) => { const a = (u - 0.5) * 4.5, w = v * 2.05 - 0.2, r = 0.143 - 0.012 * Math.cos(a), y = 1.13 + Math.cos(w) * 0.152, c = Math.sin(Math.max(0.02, w)) * r; return [Math.sin(a) * c, y - Math.max(0, w - 1.3) * 0.04, -Math.cos(a) * c * 1.08 + 0.002 - (1 - v) * 0.05]; }, q, true); n.rohr([0, 0.94, 0], [0, 1.06, -0.01], [[0, 0.17], [0.6, 0.12], [1, 0.11]], 12, Object.assign({}, q, { k: RU }), [1, 0.75]); }

  // ---- Gegner und Leute ---------------------------------------------------------------------------------------------------
  const BAU = {
    zombie(n, o) {
      o = o || {}; mensch(n, Object.assign({ haut: "#8b8c78", hemd: "#4c4034", aermel: "#8b8c78", unterarm: "#7c7d69", hose: "#34342c", barfuss: true, haar: "#2a2a20", frisur: "glatze", guertel: "#33281c", gesicht: { auge: "#e9ff7a", leucht: 0.75, mund: "#1a0e0a" } }, o));
      n.kasten(-0.03, 1.04, 0.09, 0.03, 1.078, 0.118, { f: "#180c0a", k: KO }); for (let i = 0; i < 4; i++) n.kasten(-0.022 + i * 0.013, 1.066, 0.114, -0.015 + i * 0.013, 1.078, 0.121, { f: "#d8d0a8", k: KO });
      for (let i = 0; i < 6; i++) { const a = i / 6 * TAU, x = Math.cos(a) * 0.14, z = Math.sin(a) * 0.1; n.dreieck([x - 0.04, 0.6, z], [x + 0.04, 0.6, z], [x, 0.44 - (i % 3) * 0.03, z * 1.2], { f: "#4a3c2e", l: S }); n.dreieck([x + 0.04, 0.6, z], [x - 0.04, 0.6, z], [x, 0.44 - (i % 3) * 0.03, z * 1.2], { f: "#4a3c2e", l: S }); }
      n.kugel(0.07, 0.8, 0.105, 0.045, 0.05, 0.02, { f: "#6a1414", g: 0.7, k: RU }, 8); for (let i = 0; i < 3; i++) n.kapsel([0.035, 0.77 + i * 0.035, 0.118], [0.105, 0.775 + i * 0.035, 0.108], 0.008, 0.008, 5, { f: "#cfc6a4", k: RU }); n.kugel(-0.05, 1.21, 0.045, 0.035, 0.025, 0.035, { f: "#5c1a16", g: 0.6, k: KO }, 7);
    },
    moench(n) {                                            // ein Bruder des Klosters, laengst tot, noch in der Kutte
      BAU.zombie(n, { hemd: "#3f3226", aermel: "#3f3226", hand: "#7c7d69", unterarm: "#3f3226", robe: "#3a2e23", robeU: 0.05, guertel: "#a8987a" }); kapuzeAllein(n, "#35291f"); n.kapsel([0.04, 0.64, 0.12], [0.06, 0.3, 0.17], 0.012, 0.01, 5, { f: "#a8987a", l: S, k: RU });
    },
    waechter(n) {
      BAU.zombie(n, { haut: "#6b5a8c", unterarm: "#5f4f80", aermel: "#6b5a8c", hemd: "#2c2440", hose: "#1f1a2c", breit: 1.2, dick: 1.22, gesicht: { auge: "#ff4a3a", leucht: 1, mund: "#1a0e0a" } }); platten(n, 1.2, "#4a4460", false);
      const e = { f: "#17131f", k: 0 }; n.kasten(0.12, 0.44, 0.1, 0.27, 0.64, 0.15, e); n.kasten(0.125, 0.45, 0.115, 0.275, 0.63, 0.135, { f: "#d8cfe8", k: 0 }); n.rohr([0.195, 0.54, 0.148], [0.195, 0.54, 0.156], [[0, 0.045], [1, 0.045], [1, 0.03], [0, 0.03]], 12, { f: "#7fa8ff", e: 0.9, k: 0 });
      for (let i = 0; i < 5; i++) { const a = -0.9 + i * 0.45; n.kapsel([Math.sin(a) * 0.1, 1.2, Math.cos(a) * 0.02 - 0.02], [Math.sin(a) * 0.17, 1.33 + Math.cos(a) * 0.06, -0.03], 0.02, 0.004, 5, { f: "#2a2436", k: KO, g: 0.4 }); }
    },
    skelett(n) {
      const o = (k, s) => ({ f: "#d3cbb0", k: k, g: 0.18, s: s || 1 });
      for (const [s, a, c] of [[1, BL, KL_], [-1, BR, KR]]) { n.kapsel([s * 0.075, 0.56, 0], [s * 0.09, 0.34, 0], 0.024, 0.02, 7, o(a)); n.kugel(s * 0.09, 0.32, 0.005, 0.032, 0.03, 0.032, o(a), 7); n.kapsel([s * 0.09, 0.3, 0], [s * 0.095, 0.06, 0], 0.02, 0.016, 7, o(c)); n.kugel(s * 0.095, 0.03, 0.04, 0.03, 0.025, 0.075, o(c), 7); }
      n.rohr([0, 0.55, 0], [0, 0.64, 0], [[0, 0.05], [0.4, 0.115], [1, 0.1], [1, 0.05]], 10, o(0), [1.1, 0.6]); for (let i = 0; i < 8; i++) n.kugel(0, 0.64 + i * 0.043, -0.03 + Math.sin(i * 0.4) * 0.012, 0.028, 0.02, 0.028, o(RU, 0.92), 6);
      for (let i = 0; i < 5; i++) { const y = 0.745 + i * 0.045, r = 0.112 + Math.sin(i * 0.7 + 0.4) * 0.032; let v = null; for (let j = 0; j <= 12; j++) { const a = -Math.PI / 2 + 0.25 + j / 12 * (TAU - 0.5), p = [Math.cos(a) * r, y - Math.sin(a + 0.0) * 0.0 - (Math.sin(a) + 1) * 0.02, -Math.sin(a) * -r * 0.72 + 0.005]; if (v) n.kapsel(v, p, 0.011, 0.011, 4, o(RU)); v = p; } }
      n.kasten(-0.014, 0.74, 0.085, 0.014, 0.93, 0.1, o(RU)); n.kapsel([-0.17, 0.95, 0], [0.17, 0.95, 0], 0.017, 0.017, 6, o(RU));
      for (const [s, a, c] of [[1, OL, UL], [-1, OR, UR]]) { n.kugel(s * 0.19, 0.92, 0, 0.036, 0.036, 0.036, o(a), 7); n.kapsel([s * 0.195, 0.9, 0], [s * 0.24, 0.72, 0], 0.02, 0.017, 7, o(a)); n.kapsel([s * 0.245, 0.7, 0], [s * 0.253, 0.55, 0.015], 0.018, 0.014, 7, o(c)); n.kugel(s * 0.255, 0.505, 0.022, 0.026, 0.038, 0.03, o(c), 7); }
      n.kapsel([0, 0.96, -0.01], [0, 1.04, 0], 0.02, 0.02, 6, o(RU)); n.kugel(0, 1.145, -0.005, 0.1, 0.105, 0.112, o(KO), 13); n.kasten(-0.055, 1.02, 0.02, 0.055, 1.075, 0.1, o(KO)); n.kugel(0, 1.09, 0.055, 0.075, 0.06, 0.06, o(KO), 9); for (let i = 0; i < 6; i++) n.kasten(-0.046 + i * 0.016, 1.04, 0.098, -0.035 + i * 0.016, 1.068, 0.106, { f: "#efe8d0", k: KO });
      for (const s of [1, -1]) { n.kugel(s * 0.04, 1.14, 0.09, 0.027, 0.027, 0.022, { f: "#0a0604", k: KO }, 8); n.kugel(s * 0.04, 1.14, 0.108, 0.011, 0.011, 0.008, { f: "#ff4a30", e: 1, k: KO }, 6); } n.dreieck([-0.012, 1.09, 0.116], [0.012, 1.09, 0.116], [0, 1.115, 0.114], { f: "#0a0604", k: KO });
      n.rohr([0, 0.42, 0], [0, 0.62, 0], [[0, 0.14, { s: 0.7 }], [1, 0.12]], 9, { f: "#4a2a24", l: S }, [1, 0.7]); n.kapsel([0.13, 0.96, 0.03], [-0.13, 0.66, 0.06], 0.012, 0.012, 5, { f: "#4a3020", k: RU });
      let v = null; const x = 0.255, y = 0.5, z = 0.03; for (let i = 0; i <= 12; i++) { const a = -1.25 + i / 12 * 2.5, p = [x, y + Math.sin(a) * 0.33, z + Math.cos(a) * 0.2 - 0.17]; if (v) n.kapsel(v, p, 0.014, 0.014, 5, { f: "#7a5228", k: NE, l: L.holz }); v = p; }     // Bogen in der linken Hand
      const e0 = y + Math.sin(1.25) * 0.33, ez = z + Math.cos(1.25) * 0.2 - 0.17; n.kapsel([x, y - (e0 - y), ez], [x, e0, ez], 0.004, 0.004, 4, { f: "#d8d0b8", k: NE });
    },
    schildtraeger(n) {
      mensch(n, { haut: "#8a7a68", hemd: "#5c626e", aermel: "#5c626e", hose: "#474c56", stiefel: "#3a3e48", hand: "#4a4e58", breit: 1.1, dick: 1.08, frisur: "glatze", gesicht: { keins: 1 }, waffe: "schwert" }); platten(n, 1.1, "#8b93a2", true);
      const q = { f: "#8b93a2", g: 0.85, k: KO }; n.rohr([0, 1.0, 0.005], [0, 1.29, 0], [[0, 0.115], [0.1, 0.13], [0.6, 0.132], [0.85, 0.1], [1, 0]], 14, q); n.kasten(-0.085, 1.135, 0.11, 0.085, 1.16, 0.14, { f: "#070505", k: KO }); n.kasten(-0.012, 1.02, 0.12, 0.012, 1.27, 0.145, { f: "#b0893c", g: 0.8, k: KO }); for (const s of [1, -1]) n.kugel(s * 0.045, 1.147, 0.135, 0.014, 0.008, 0.008, { f: "#ffb040", e: 1, k: KO }, 6);
      for (const [s, c] of [[1, KL_], [-1, KR]]) n.rohr([s * 0.1, 0.08, 0], [s * 0.096, 0.31, 0], [[0, 0.06], [0.6, 0.072], [1, 0.07]], 9, { f: "#8b93a2", g: 0.8, k: c });
      const x = 0.255 * 1.1, y = 0.5, z = 0.1; n.mit(p => { p.rohr([0, 0, -0.01], [0, 0, 0.05], [[0, 0.3], [0.35, 0.3], [0.55, 0.265], [0.9, 0.1], [1, 0]], 20, { f: "#7c4a28", k: NE, l: L.holz }, [0.82, 1.18]); p.rohr([0, 0, -0.02], [0, 0, 0.025], [[0, 0.265], [0, 0.312], [1, 0.312], [1, 0.265]], 20, { f: "#9aa2b0", g: 0.85, k: NE }, [0.82, 1.18]); p.kugel(0, 0, 0.05, 0.07, 0.07, 0.045, { f: "#aab2c0", g: 0.9, k: NE }, 10); p.kasten(-0.2, -0.02, 0.028, 0.2, 0.02, 0.043, { f: "#8b93a2", g: 0.8, k: NE }); p.kasten(-0.02, -0.29, 0.028, 0.02, 0.29, 0.043, { f: "#8b93a2", g: 0.8, k: NE }); }, m => M.schiebe(m, x, y, z));
    },
    brecher(n) {
      mensch(n, { haut: "#8c7560", hemd: "#8c7560", aermel: "#8c7560", unterarm: "#7f6a56", hose: "#3e2f25", stiefel: "#2a201a", breit: 1.42, dick: 1.55, frisur: "glatze", gesicht: { keins: 1 }, guertel: "#1f1712" });
      n.kugel(0, 0.86, -0.04, 0.25, 0.15, 0.17, { f: "#8c7560", k: RU }, 12); for (const [s, u] of [[1, UL], [-1, UR]]) { n.kugel(s * 0.36, 0.48, 0.02, 0.085, 0.09, 0.085, { f: "#7f6a56", k: u }, 9); n.rohr([s * 0.348, 0.56, 0.01], [s * 0.352, 0.65, 0], [[0, 0.085], [1, 0.09]], 10, { f: "#4a4650", g: 0.7, k: u }); for (let i = 0; i < 4; i++) { const a = i / 4 * TAU; n.rohr([s * 0.35 + Math.cos(a) * 0.08, 0.605, Math.sin(a) * 0.08], [s * 0.35 + Math.cos(a) * 0.14, 0.605, Math.sin(a) * 0.14], [[0, 0.018], [1, 0]], 5, { f: "#9aa2b0", g: 0.8, k: u }); } }
      const q = { f: "#7a808c", g: 0.75, k: KO }; n.kugel(0, 1.12, 0.02, 0.118, 0.115, 0.118, q, 12, -0.3, 1); n.kasten(-0.09, 1.1, 0.105, 0.09, 1.13, 0.142, { f: "#070505", k: KO }); for (const s of [1, -1]) { n.kugel(s * 0.045, 1.116, 0.14, 0.018, 0.012, 0.008, { f: "#ff4a30", e: 1, k: KO }, 6); n.kapsel([s * 0.06, 1.04, 0.1], [s * 0.085, 1.12, 0.17], 0.02, 0.005, 6, { f: "#e8e0c8", k: KO, g: 0.4 }); n.kapsel([s * 0.1, 1.17, 0], [s * 0.2, 1.25, 0.04], 0.03, 0.02, 6, { f: "#4a4038", k: KO }); n.kapsel([s * 0.2, 1.25, 0.04], [s * 0.21, 1.35, 0.1], 0.02, 0.003, 6, { f: "#4a4038", k: KO }); }
      n.kapsel([0.2, 0.98, 0.1], [-0.2, 0.68, 0.17], 0.02, 0.02, 6, { f: "#2a1c12", k: RU }); for (let i = 0; i < 4; i++) n.kugel(0.12 - i * 0.08, 0.92 - i * 0.06, 0.175 + Math.sin(i) * 0.01, 0.022, 0.022, 0.012, { f: "#9aa2b0", g: 0.8, k: RU }, 6);
    },
    beschwoerer(n) {
      mensch(n, { haut: "#120c1a", hemd: "#4d2a70", aermel: "#4d2a70", hose: "#2a1640", schwebt: true, robe: "#4d2a70", robeU: 0.1, kapuze: "#3b1f58", umhang: "#2c1645", umhangL: 0.7, hand: "#a89a8a", frisur: "glatze", gesicht: { auge: "#d8a8ff", leucht: 1, mund: "#120c1a" }, guertel: "#b0893c", breit: 0.95, dick: 0.92 });
      const x = 0.245, y = 0.5, z = 0.022, h = { f: "#3a2a1a", k: NE, l: L.holz }; n.kapsel([x, y - 0.42, z], [x, y + 0.62, z], 0.018, 0.02, 7, h); for (const s of [1, -1]) { n.kapsel([x, y + 0.62, z], [x + s * 0.08, y + 0.72, z], 0.018, 0.012, 5, h); n.kapsel([x + s * 0.08, y + 0.72, z], [x + s * 0.045, y + 0.84, z], 0.012, 0.004, 5, h); } n.kugel(x, y + 0.745, z, 0.052, 0.052, 0.052, { f: "#b070ff", e: 1, k: NE }, 10);
    },
    spinne(n) {
      const f = "#3a1712", o = (k, s) => ({ f: f, k: k, g: 0.55, s: s || 1 }); n.kugel(0, 0.3, 0.1, 0.12, 0.09, 0.14, o(0), 11); n.kugel(0, 0.38, -0.2, 0.2, 0.17, 0.24, { f: "#4a1a14", g: 0.6, k: 1 }, 13); for (let i = 0; i < 4; i++) n.kugel(0, 0.53 - i * i * 0.011, -0.09 - i * 0.09, 0.05 - i * 0.006, 0.02, 0.03, { f: "#c8502a", e: 0.12, g: 0.6, k: 1 }, 7);
      n.kugel(0, 0.29, 0.26, 0.075, 0.065, 0.07, o(2, 0.8), 9); for (let i = 0; i < 6; i++) n.kugel(-0.045 + i % 3 * 0.045, 0.32 + (i > 2 ? 0.026 : 0), 0.315 - (i > 2 ? 0.012 : 0), 0.013, 0.013, 0.01, { f: "#ff6a3a", e: 1, k: 2 }, 6); for (const s of [1, -1]) n.kapsel([s * 0.03, 0.26, 0.31], [s * 0.018, 0.17, 0.35], 0.018, 0.004, 6, { f: "#d8c0a0", k: 2, g: 0.7 });
      for (let i = 0; i < 8; i++) { const p = SPIN[i], a = 3 + i * 2; n.kapsel(p[0], p[1], 0.024, 0.018, 6, o(a)); n.kugel(p[1][0], p[1][1], p[1][2], 0.022, 0.022, 0.022, o(a), 6); n.kapsel(p[1], p[2], 0.017, 0.005, 6, o(a + 1, 0.8)); }
    },
    baer(n) {
      const f = "#6e4c2c", d = "#4a3019", o = (k, c, s) => ({ f: c || f, k: k, l: S, s: s || 1 });
      n.kugel(0, 0.62, -0.18, 0.27, 0.27, 0.36, o(0), 14); n.kugel(0, 0.68, 0.2, 0.27, 0.28, 0.3, o(1), 14); n.kugel(0, 0.88, 0.12, 0.17, 0.13, 0.2, o(1, "#8a6238"), 11); n.kugel(0, 0.48, 0, 0.2, 0.14, 0.4, o(0, d), 11);
      for (let i = 0; i < 60; i++) { const a = rausch(i, 1, 3) * TAU, z = -0.45 + rausch(i, 2, 3) * 0.85, y = 0.66 + Math.sin(a) * 0.24, x = Math.cos(a) * 0.24; if (y > 0.5) n.rohr([x, y, z], [x * 1.18, y + 0.02, z - 0.08], [[0, 0.03], [1, 0]], 4, o(z > 0.05 ? 1 : 0, i % 3 ? f : "#8a6238")); }
      n.kapsel([0, 0.78, 0.38], [0, 0.82, 0.5], 0.17, 0.15, 11, o(2)); n.kugel(0, 0.86, 0.58, 0.15, 0.14, 0.15, o(2), 12); n.kugel(0, 0.8, 0.72, 0.075, 0.065, 0.1, o(2, "#b89868"), 10); n.kugel(0, 0.83, 0.815, 0.028, 0.022, 0.02, { f: "#140c08", g: 0.8, k: 2 }, 7);
      for (const s of [1, -1]) { n.kugel(s * 0.1, 0.985, 0.55, 0.045, 0.045, 0.025, o(2, d), 8); n.kugel(s * 0.06, 0.89, 0.7, 0.015, 0.016, 0.012, { f: "#ffc84a", e: 0.35, k: 2, g: 0.8 }, 6); }
      for (const [x, z, a] of [[0.17, 0.3, 3], [-0.17, 0.3, 5], [0.17, -0.34, 7], [-0.17, -0.34, 9]]) { n.kapsel([x, 0.56, z], [x * 1.1, 0.32, z], 0.115, 0.085, 9, o(a)); n.kapsel([x * 1.1, 0.3, z], [x * 1.1, 0.1, z + 0.01], 0.08, 0.075, 9, o(a + 1, d)); n.kugel(x * 1.1, 0.06, z + 0.05, 0.085, 0.06, 0.11, o(a + 1, d), 9); for (let i = -1; i <= 1; i++) n.kapsel([x * 1.1 + i * 0.045, 0.045, z + 0.13], [x * 1.1 + i * 0.05, 0.02, z + 0.2], 0.013, 0.003, 5, { f: "#e6dcc0", k: a + 1, g: 0.5 }); }
      n.kugel(0, 0.7, -0.55, 0.05, 0.05, 0.05, o(0, d), 7);
    },
    // Ambros: 1 = Pfarrer, 11 = zerrissen (Verfolgung), 2 = aufgerissen, 3 = der Pfandherr
    ambros1(n, zer) {
      mensch(n, { haut: "#d6b08c", haar: "#e8e6e0", frisur: "kranz", hemd: "#e2dccb", aermel: "#e2dccb", hose: "#16131a", robe: "#1a1620", hand: "#d6b08c", guertel: "#e2dccb", gesicht: zer ? { auge: "#b85cff", leucht: 0.9, mund: "#4a1a1a" } : { auge: "#2a1c12" } });
      n.rohr([0, 0.32, 0], [0, 0.98, 0], [[0, 0.225, { s: 0.75, k: RO }], [0.25, 0.205, { k: RO }], [0.5, 0.17], [0.8, 0.2], [0.95, 0.17], [1, 0.08]], 18, { f: zer ? "#c8bfae" : "#e2dccb", k: RU, l: S }, [1.02, 0.8]); for (const s of [1, -1]) { n.kasten(s * 0.05 - 0.03, 0.34, 0.15, s * 0.05 + 0.03, 0.95, 0.172, { f: "#6a3a8a", k: RU, l: S }); n.kasten(s * 0.05 - 0.02, 0.4, 0.172, s * 0.05 + 0.02, 0.48, 0.176, { f: "#d0a84a", g: 0.7, k: RU }); }
      if (zer) { n.kugel(0.03, 0.62, 0.155, 0.07, 0.11, 0.02, { f: "#6e1418", g: 0.5, k: RU }, 8); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; n.dreieck([Math.cos(a) * 0.23 - 0.05, 0.34, Math.sin(a) * 0.18], [Math.cos(a) * 0.23 + 0.05, 0.34, Math.sin(a) * 0.18], [Math.cos(a) * 0.24, 0.2, Math.sin(a) * 0.19], { f: "#b8ae9c", k: RO }); } }
      const x = -0.255, y = 0.5, z = 0.022, h = { f: "#7a5a30", k: WA, l: L.holz }; n.kapsel([x, y, z - 0.5], [x, y, z + 0.62], 0.018, 0.018, 7, h); let v = null; for (let i = 0; i <= 10; i++) { const w = i * 0.5, r = 0.095 * (1 - i / 14), p = [x, y + 0.075 - Math.cos(w) * r, z + 0.66 + Math.sin(w) * r]; if (v) n.kapsel(v, p, 0.017, 0.015, 6, { f: "#d8b04a", g: 0.8, k: WA }); v = p; }
    },
    ambros11(n) { BAU.ambros1(n, true); },
    ambros2(n) {
      mensch(n, { haut: "#d6b08c", hemd: "#0d0913", aermel: "#0d0913", unterarm: "#0b0810", hand: "#0b0810", hose: "#0a0710", schwebt: false, stiefel: "#0a0710", robe: "#110c18", frisur: "glatze", breit: 1.06, dick: 0.94, guertel: "#1a1222", gesicht: { auge: "#d090ff", leucht: 1, mund: "#200a10", boese: 1 }, umhang: "#cfc7b5", umhangL: 0.62 });
      n.kugel(-0.035, 1.135, 0.016, 0.08, 0.124, 0.112, { f: "#0a0710", k: KO }, 11); for (let i = 0; i < 7; i++) { const a = i * 0.9; n.kapsel([Math.sin(a) * 0.11, 0.68 + i * 0.035, 0.118], [Math.sin(a + 0.9) * 0.12, 0.72 + i * 0.035, 0.122], 0.009, 0.006, 4, { f: "#ff4a30", e: 0.85, k: RU }); }
      for (const s of [1, -1]) { n.kapsel([s * 0.06, 1.23, 0], [s * 0.16, 1.36, -0.02], 0.026, 0.02, 6, { f: "#0a0710", k: KO, g: 0.5 }); n.kapsel([s * 0.16, 1.36, -0.02], [s * 0.14, 1.52, 0.04], 0.02, 0.003, 6, { f: "#0a0710", k: KO, g: 0.5 }); for (let i = 0; i < 4; i++) n.kapsel([s * 0.255 + (i - 1.5) * 0.018, 0.47, 0.03], [s * 0.255 + (i - 1.5) * 0.034, 0.34, 0.07], 0.011, 0.002, 5, { f: "#1c1422", g: 0.6, k: s > 0 ? UL : UR }); }
    },
    ambros3(n) {
      mensch(n, { haut: "#0c0812", hemd: "#0c0812", aermel: "#0c0812", hand: "#0c0812", hose: "#0a0710", robe: "#0a0710", stiefel: "#0a0710", frisur: "glatze", breit: 1.35, dick: 1.12, guertel: "#1a1222", gesicht: { keins: 1 } });
      n.kugel(0, 1.13, 0.01, 0.115, 0.15, 0.115, { f: "#0c0812", k: KO, g: 0.4 }, 12); n.tuch(4, 8, (u, v) => { const q = (u - 0.5) * 0.1 * Math.sin(v * 3.14), y = 1.25 - v * 0.24; return [-q, y, 0.118 - Math.abs(u - 0.5) * 0.03]; }, { f: "#d01818", e: 0.8, k: KO }, true); for (let i = 0; i < 6; i++) for (const s of [1, -1]) n.kapsel([s * 0.04, 1.21 - i * 0.036, 0.118], [s * 0.008, 1.2 - i * 0.036, 0.135], 0.008, 0.001, 4, { f: "#e8dcc0", k: KO });
      for (const s of [1, -1]) {
        n.kugel(s * 0.075, 1.18, 0.1, 0.022, 0.018, 0.012, { f: "#e0a0ff", e: 1, k: KO }, 7); const g = { f: "#241a2a", k: KO, g: 0.5 }; let v = [s * 0.07, 1.25, 0]; const pts = [[0.2, 1.4, -0.02], [0.32, 1.58, 0.0], [0.36, 1.78, 0.06]]; pts.forEach((p, i) => { const q = [s * p[0], p[1], p[2]]; n.kapsel(v, q, 0.034 - i * 0.008, 0.026 - i * 0.008, 6, g); n.kapsel(q, [q[0] + s * (0.1 - i * 0.05), q[1] + 0.13, q[2] + 0.08], 0.018 - i * 0.004, 0.002, 5, g); v = q; });
        for (let i = 0; i < 4; i++) n.kapsel([s * 0.344 + (i - 1.5) * 0.026, 0.47, 0.03], [s * 0.344 + (i - 1.5) * 0.05, 0.25, 0.1], 0.018, 0.002, 5, { f: "#d8d2bc", g: 0.6, k: s > 0 ? UL : UR }); n.kapsel([s * 0.2, 0.95, -0.05], [s * 0.34, 1.12, -0.1], 0.05, 0.004, 6, { f: "#160f1c", k: RU, g: 0.4 }); n.kapsel([s * 0.14, 0.98, -0.07], [s * 0.2, 1.2, -0.14], 0.04, 0.004, 6, { f: "#160f1c", k: RU, g: 0.4 });
      }
      for (let i = 0; i < 8; i++) { const a = i * 1.1, y = 0.3 + i * 0.075; n.kapsel([Math.sin(a) * 0.17, y, 0.13 + (i < 4 ? 0.05 : 0)], [Math.sin(a + 0.8) * 0.18, y + 0.06, 0.135 + (i < 4 ? 0.04 : 0)], 0.012, 0.006, 4, { f: "#ff3020", e: 0.9, k: i < 4 ? RO : RU }); }
    },
    agnes(n) { mensch(n, { haut: "#d6b08c", haar: "#c4c0ba", frisur: "dutt", hemd: "#8a4c4c", aermel: "#6b6072", hose: "#3a3440", robe: "#6b6072", breit: 0.92 }); n.rohr([0, 0.78, 0], [0, 1.0, 0], [[0, 0.22, { s: 0.8 }], [0.6, 0.2], [1, 0.09]], 14, { f: "#8a4c4c", k: RU, l: S }, [1, 0.72]); const x = -0.24; n.kapsel([x, 0.02, 0.06], [x, 0.66, 0.05], 0.016, 0.016, 6, { f: "#6a4a2c", l: L.holz, k: W }); },
    schmied(n) { mensch(n, { haut: "#d09a72", haar: "#3a2a1c", bart: "#3a2a1c", frisur: "kurz", hemd: "#7a4c38", aermel: "#d09a72", unterarm: "#d09a72", hose: "#36343a", breit: 1.24, dick: 1.22, hand: "#7a5a44" }); n.rohr([0, 0.34, 0.012], [0, 0.88, 0.012], [[0, 0.215, { k: RO }], [0.5, 0.186, { k: RU }], [1, 0.19, { k: RU }]], 16, { f: "#3e2c22", l: S }, [1.02, 0.78]); const x = -0.316, y = 0.5, z = 0.022; n.kapsel([x, y, z - 0.08], [x, y, z + 0.3], 0.017, 0.017, 6, { f: "#6a4a2c", k: WA, l: L.holz }); n.kasten(x - 0.05, y - 0.09, z + 0.28, x + 0.05, y + 0.09, z + 0.38, { f: "#7a7f8c", g: 0.75, k: WA }); },
    ilse(n) { mensch(n, { haut: "#e0bc98", haar: "#e6e2d6", frisur: "glatze", hemd: "#2c2c38", aermel: "#2c2c38", hose: "#22222c", robe: "#2c2c38", breit: 0.92 }); n.tuch(12, 8, (u, v) => { const a = (u - 0.5) * 4.7, w = v * 1.75 - 0.15, r = 0.128, c = Math.sin(Math.max(0.02, w)) * r * (1 + v * 0.15); return [Math.sin(a) * c, 1.135 + Math.cos(w) * 0.14, -Math.cos(a) * c]; }, { f: "#e6e2d6", k: KO, l: S }, true); n.tuch(12, 8, (u, v) => { const a = (u - 0.5) * 3.7, w = v * 1.7 - 0.15, r = 0.146, c = Math.sin(Math.max(0.02, w)) * r * (1 + v * 0.2); return [Math.sin(a) * c, 1.13 + Math.cos(w) * 0.152 - v * 0.09, -Math.cos(a) * c - 0.012]; }, { f: "#24242e", k: KO, l: S }, true); n.rohr([0, 0.84, 0.01], [0, 1.0, 0.0], [[0, 0.185], [0.7, 0.155], [1, 0.08]], 14, { f: "#e6e2d6", k: RU, l: S }, [1, 0.74]); n.kasten(-0.008, 0.76, 0.14, 0.008, 0.86, 0.15, { f: "#c8a860", g: 0.75, k: RU }); n.kasten(-0.03, 0.815, 0.14, 0.03, 0.832, 0.15, { f: "#c8a860", g: 0.75, k: RU }); },
    berta(n) { mensch(n, { haut: "#dcb48e", haar: "#94929a", frisur: "dutt", hemd: "#3e3e48", aermel: "#3e3e48", hose: "#2a2a30", robe: "#3e3e48", breit: 1.02, dick: 1.08 }); n.tuch(7, 8, (u, v) => { const a = (u - 0.5) * 1.7, r = 0.165 + v * 0.115; return [-Math.sin(a) * r * 1.05, 0.9 - v * 0.78, Math.cos(a) * r * 0.86 + 0.008, v < 0.35 ? RU : RO]; }, { f: "#e8e4d8", l: S }, true); n.rohr([0.15, 0.55, 0.07], [0.156, 0.55, 0.075], [[0, 0.035], [1, 0.035], [1, 0.028], [0, 0.028]], 10, { f: "#c9a24a", g: 0.8 }); for (let i = 0; i < 3; i++) n.kapsel([0.15 + i * 0.01, 0.52, 0.08], [0.15 + i * 0.022, 0.45, 0.09], 0.006, 0.006, 4, { f: "#c9a24a", g: 0.8 }); },
    tilda(n) { mensch(n, { haut: "#e2bc98", haar: "#7a5230", frisur: "zoepfe", hemd: "#8a7a66", aermel: "#c8bca4", hose: "#5a4a3a", robe: "#8a7a66", robeU: 0.24, breit: 0.95, dick: 0.95 }); },
    // Dinge
    truhe(n) { const H = { l: L.holz, f: [165, 118, 82] }, E = { f: "#4a464e", g: 0.65 }; n.kasten(-0.36, 0, -0.2, 0.36, 0.3, 0.2, H, "o"); n.kasten(-0.32, 0.18, -0.17, 0.32, 0.2, 0.17, { f: "#d9a93a", g: 0.85, e: 0.08 }); for (let i = 0; i < 26; i++) n.kugel(-0.28 + rausch(i, 1, 9) * 0.56, 0.215 + rausch(i, 2, 9) * 0.02, -0.13 + rausch(i, 3, 9) * 0.26, 0.032, 0.012, 0.032, { f: "#e6b844", g: 0.9, e: 0.06 }, 6); for (const x of [-0.37, -0.03, 0.31]) n.kasten(x, 0, -0.21, x + 0.06, 0.305, 0.21, E, "o"); n.kasten(-0.37, 0.27, 0.19, 0.37, 0.31, 0.215, E); n.kasten(-0.37, 0.27, -0.215, 0.37, 0.31, -0.19, E);
      const rr = []; for (let i = 0; i <= 8; i++) { const a = i / 8 * Math.PI; rr.push([Math.cos(a) * 0.205, 0.3 + Math.sin(a) * 0.16]); } for (let i = 0; i < 8; i++) { const [z0, y0] = rr[i], [z1, y1] = rr[i + 1]; n.flaeche([-0.36, y0, z0], [0.36, y0, z0], [0.36, y1, z1], [-0.36, y1, z1], Object.assign({ k: 1 }, H)); n.flaeche([-0.35, y1, z1 * 0.9], [0.35, y1, z1 * 0.9], [0.35, y0, z0 * 0.9], [-0.35, y0, z0 * 0.9], { f: "#5a1620", k: 1, l: S }); for (const x of [-0.375, -0.03, 0.315]) n.flaeche([x, y0 * 1.01, z0 * 1.05], [x + 0.06, y0 * 1.01, z0 * 1.05], [x + 0.06, y1 * 1.03, z1 * 1.05], [x, y1 * 1.03, z1 * 1.05], Object.assign({ k: 1 }, E)); n.dreieck([0.36, y0, z0], [0.36, 0.3, 0], [0.36, y1, z1], Object.assign({ k: 1 }, H)); n.dreieck([-0.36, y1, z1], [-0.36, 0.3, 0], [-0.36, y0, z0], Object.assign({ k: 1 }, H)); } n.kasten(-0.05, 0.22, 0.2, 0.05, 0.35, 0.235, { f: "#d0a040", g: 0.85, k: 1 }); },
    altar(n) { const o = { l: L.fels, f: [235, 235, 245] }; n.kasten(-0.5, 0, -0.26, 0.5, 0.09, 0.26, o); n.kasten(-0.42, 0.09, -0.2, 0.42, 0.52, 0.2, { l: L.quader, f: [230, 230, 240] }); n.kasten(-0.5, 0.52, -0.25, 0.5, 0.6, 0.25, o); n.kasten(-0.2, 0.602, -0.26, 0.2, 0.61, 0.262, { f: "#e8e2d4", l: S }); n.kasten(-0.2, 0.3, 0.255, 0.2, 0.61, 0.262, { f: "#e8e2d4", l: S }); n.kasten(-0.02, 0.36, 0.262, 0.02, 0.54, 0.267, { f: "#c8a040", g: 0.6 }); n.kasten(-0.07, 0.46, 0.262, 0.07, 0.49, 0.267, { f: "#c8a040", g: 0.6 }); n.kasten(-0.05, 0.6, -0.1, 0.05, 0.64, 0, { f: "#c8a040", g: 0.8 }); n.kasten(-0.017, 0.64, -0.065, 0.017, 1.0, -0.035, { f: "#d8b050", g: 0.85 }); n.kasten(-0.1, 0.84, -0.063, 0.1, 0.875, -0.037, { f: "#d8b050", g: 0.85 }); for (const s of [1, -1]) { G3.teile.kerze(n, s * 0.36, 0.6, 0, 0.2, 0.028); G3.teile.kerze(n, s * 0.28, 0.6, 0.08, 0.13, 0.024); } },
    schluessel(n) { const o = { f: "#f0c850", g: 0.95, e: 0.25 }; let v = null; for (let i = 0; i <= 14; i++) { const a = i / 14 * TAU, p = [Math.cos(a) * 0.07, 0.62 + Math.sin(a) * 0.07, 0]; if (v) n.kapsel(v, p, 0.016, 0.016, 6, o); v = p; } n.kapsel([0, 0.55, 0], [0, 0.28, 0], 0.016, 0.016, 7, o); n.kasten(0, 0.28, -0.012, 0.075, 0.31, 0.012, o); n.kasten(0, 0.35, -0.012, 0.06, 0.38, 0.012, o); },
    buch(n, f) { const c = f || "#6a3a24"; for (const s of [1, -1]) n.mit(q => { q.kasten(0, 0, -0.13, 0.2, 0.02, 0.13, { f: c, l: S }); q.kasten(0.004, 0.02, -0.115, 0.185, 0.05, 0.115, { f: "#e2d4ac" }); for (let i = 0; i < 6; i++) q.kasten(0.03, 0.05, -0.09 + i * 0.033, 0.16, 0.0508, -0.082 + i * 0.033, { f: "#6a5638" }, "uvhlr"); }, m => { M.drehZ(m, s > 0 ? 0.18 : Math.PI - 0.18); if (s < 0) M.mass(m, 1, -1, 1); }); },
    zauberbuch(n) { BAU.buch(n, "#1c1632"); for (const s of [1, -1]) n.rohr([s * 0.1, 0.085, 0], [s * 0.1, 0.09, 0], [[0, 0.06], [1, 0.06], [1, 0.045], [0, 0.045]], 14, { f: "#7fb0ff", e: 1 }); },
    trank(n) { n.rohr([0, 0, 0], [0, 0.27, 0], [[0, 0], [0, 0.05], [0.12, 0.085], [0.38, 0.09], [0.58, 0.05], [0.66, 0.03], [0.86, 0.03], [0.88, 0.042], [0.94, 0.042], [0.94, 0]], 12, { f: "#e03a2c", g: 0.95, e: 0.32 }); n.rohr([0, 0.245, 0], [0, 0.3, 0], [[0, 0.026], [1, 0.03], [1, 0]], 8, { f: "#9a7248" }); },
    axt(n) { waffe(n, "beil", 0, [0, 0, -0.18]); },
    pfeil(n) { n.kapsel([0, 0, -0.24], [0, 0, 0.2], 0.01, 0.01, 5, { f: "#b89a68" }); n.rohr([0, 0, 0.19], [0, 0, 0.28], [[0, 0.028], [1, 0]], 5, { f: "#c4cbd8", g: 0.9 }); for (let i = 0; i < 3; i++) n.mit(q => { q.flaeche([0, 0, -0.24], [0, 0.04, -0.27], [0, 0.04, -0.17], [0, 0, -0.13], { f: "#c04a50" }); q.flaeche([0, 0, -0.13], [0, 0.04, -0.17], [0, 0.04, -0.27], [0, 0, -0.24], { f: "#c04a50" }); }, m => M.drehZ(m, i * 2.09)); },
    fass(n) { G3.teile.fass(n, 0, 0, 0); }, kiste(n) { G3.teile.fass(n, 0, 0, 1); },
    krug(n) { n.rohr([0, 0, 0], [0, 0.4, 0], [[0, 0], [0, 0.08], [0.25, 0.145], [0.5, 0.15], [0.75, 0.09], [0.88, 0.07], [1, 0.095], [1, 0.07], [0.85, 0.05], [0.8, 0]], 13, { f: "#a8643c", l: S, g: 0.2 }); n.rohr([0, 0.17, 0], [0, 0.2, 0], [[0, 0.153], [1, 0.153]], 13, { f: "#d8b078" }); },
    glaskerze(n) { G3.teile.kerze(n, 0, 0.02, 0, 0.3, 0.055); n.rohr([0, 0, 0], [0, 0.03, 0], [[0, 0.15], [0.5, 0.15], [1, 0.11], [1, 0]], 14, { f: "#a88440", g: 0.8 }); for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + 0.4; n.kapsel([Math.cos(a) * 0.12, 0.02, Math.sin(a) * 0.12], [Math.cos(a) * 0.12, 0.46, Math.sin(a) * 0.12], 0.007, 0.007, 4, { f: "#a88440", g: 0.8 }); } n.rohr([0, 0.45, 0], [0, 0.47, 0], [[0, 0.115], [0, 0.128], [1, 0.128], [1, 0.115]], 14, { f: "#a88440", g: 0.8 }); }
  };
  const SPIN = []; for (let i = 0; i < 8; i++) { const s = i < 4 ? 1 : -1, a = [0.75, 0.25, -0.3, -0.85][i % 4], c = Math.cos(a) * s, d = Math.sin(a); SPIN.push([[c * 0.08, 0.31, 0.1 + d * 0.08], [c * 0.32, 0.56, 0.1 + d * 0.34], [c * 0.56, 0.0, 0.1 + d * 0.62]]); }
  const RIG = {
    spinne: { eltern: [-1, 0, 0].concat([...Array(8).keys()].flatMap(i => [0, 3 + i * 2])), piv: [[0, 0.3, 0], [0, 0.32, -0.02], [0, 0.29, 0.2]].concat(SPIN.flatMap(p => [p[0], p[1]])) },
    baer: { eltern: [-1, 0, 1, 1, 3, 1, 5, 0, 7, 0, 9], piv: [[0, 0.6, 0], [0, 0.62, 0], [0, 0.78, 0.36], [0.17, 0.62, 0.3], [0.187, 0.32, 0.3], [-0.17, 0.62, 0.3], [-0.187, 0.32, 0.3], [0.17, 0.6, -0.34], [0.187, 0.32, -0.34], [-0.17, 0.6, -0.34], [-0.187, 0.32, -0.34]] },
    truhe: { eltern: [-1, 0], piv: [[0, 0, 0], [0, 0.3, -0.2]] }
  };
  const BREIT = { brecher: 1.42, schildtraeger: 1.1, waechter: 1.2, schmied: 1.24, ambros3: 1.35, ambros2: 1.06, agnes: 0.92, ilse: 0.92, berta: 1.02, beschwoerer: 0.95, tilda: 0.95 };

  const modelle = {};
  function rigMensch(b) { return { eltern: ELTERN, piv: PIV.map((p, i) => (i >= OL && i <= UR) || i === WA || i === NE ? [p[0] * b, p[1], p[2]] : p) }; }
  G3.modell = function (art) {
    let m = modelle[art]; if (m) return m;
    const n = new G3.Netz(); (BAU[art] || BAU.zombie)(n); const rig = RIG[art] || rigMensch(BREIT[art] || 1); m = modelle[art] = { netz: n.fertig(), eltern: rig.eltern, piv: rig.piv, art: art }; return m;
  };
  // Held: neu gebaut, sobald sich die Ausruestung aendert
  G3.heldModell = function (h, a) {
    const sch = "held_" + h.id, teil = s => a && a[s] ? a[s].art + a[s].farbe : "-", sig = teil("waffe") + teil("kopf") + teil("koerper") + (a && a.amulett ? a.amulett.farbe : ""); let m = modelle[sch];
    if (m && m.sig === sig) return m; if (m) G3.weg(m.netz);
    const n = held(h, a), rig = rigMensch(h.id === "garrick" ? 1.16 : (h.id === "mara" ? 0.94 : 1)); return modelle[sch] = { netz: n.fertig(), eltern: rig.eltern, piv: rig.piv, sig: sig, art: "held" };
  };
  G3.waffenModell = function (art) {                      // Arm mit Waffe fuer die Ich-Perspektive
    const sch = "ich_" + art; if (modelle[sch]) return modelle[sch]; const n = new G3.Netz();
    n.kapsel([0, -0.02, -0.55], [0, 0, -0.08], 0.075, 0.05, 10, { f: "#5a4028", l: S }); n.rohr([0, -0.004, -0.17], [0, 0, -0.1], [[0, 0.062], [1, 0.064], [1, 0.03]], 12, { f: "#8f97a6", g: 0.8 }); n.kugel(0, 0, -0.01, 0.045, 0.045, 0.06, { f: "#d1a47c" }, 10); for (let i = 0; i < 4; i++) n.kapsel([0.035, 0.02, -0.045 + i * 0.026], [-0.03, 0.028, -0.045 + i * 0.026], 0.015, 0.014, 6, { f: "#d1a47c" }); waffe(n, art, 0, [0, 0, 0]);
    return modelle[sch] = { netz: n.fertig(), eltern: [-1], piv: [[0, 0, 0]], art: sch };
  };

  // ---- Knochenmatrizen: rot[i] = [x, y, z]; ver = Verschiebung der Wurzel -----------------------------------------------------
  const zw = M.neu(), lok = M.neu();
  G3.knochen = function (mod, wurzel, rot, aus) {
    const n = mod.eltern.length;
    for (let i = 0; i < n; i++) {
      const p = mod.piv[i], r = rot && rot[i], ziel = aus.subarray(i * 16, i * 16 + 16), e = mod.eltern[i]; M.eins(lok);
      if (r) { M.schiebe(lok, p[0] + (r[3] || 0), p[1] + (r[4] || 0), p[2] + (r[5] || 0)); M.drehY(lok, r[1]); M.drehX(lok, r[0]); M.drehZ(lok, r[2]); M.schiebe(lok, -p[0], -p[1], -p[2]); }
      M.mal(ziel, e < 0 ? wurzel : aus.subarray(e * 16, e * 16 + 16), lok);
    }
    return n;
  };
  G3.GELENKE = GELENKE + 2;

  // ---- Haltungen -------------------------------------------------------------------------------------------------------------------
  // v: { t: Zeit, geh: 0..1, ph: Schrittphase, hieb: 0..1 oder -1, nr: Schlagnummer, aus: 0..1 Ausholen, zuck: 0..1, tot: 0..1, richt, wurf, zauber }
  const lerp = (a, b, t) => a + (b - a) * t, weich = t => t * t * (3 - 2 * t), R = []; for (let i = 0; i < 24; i++) R.push([0, 0, 0, 0, 0, 0]);
  function leer() { for (const r of R) r.fill(0); }
  function gang(v, st) {
    const s = Math.sin(v.ph), c = Math.cos(v.ph), g = v.geh * (st || 1); R[BL][0] = -s * 0.62 * g; R[BR][0] = s * 0.62 * g; R[KL_][0] = Math.max(0, c) * 0.95 * g + 0.05; R[KR][0] = Math.max(0, -c) * 0.95 * g + 0.05; R[W][4] = Math.abs(c) * 0.035 * g - 0.012 * g; R[RU][1] = s * 0.12 * g; R[RU][0] = 0.1 * g + Math.sin(v.t * 2.1) * 0.015; R[OL][0] = s * 0.55 * g - 0.08; R[OR][0] = -s * 0.5 * g - 0.08; R[UL][0] = -0.35 - 0.25 * g; R[UR][0] = -0.35; R[OL][2] = 0.09; R[OR][2] = -0.09;
    R[U1][0] = 0.1 + 0.42 * v.geh + Math.sin(v.t * 2.6) * 0.03; R[U2][0] = 0.06 + 0.22 * v.geh + Math.sin(v.ph * 2) * 0.09 * v.geh + Math.sin(v.t * 2.2 + 1) * 0.03; R[RO][0] = -0.05 * v.geh; R[RO][2] = s * 0.05 * v.geh; R[KO][1] = Math.sin(v.t * 0.7) * 0.06 * (1 - v.geh);
  }
  function sturz(v) {                                     // zu Boden gehen; v.richt: 1 = nach hinten, -1 = nach vorn
    if (!v.tot) return; const k = Math.min(1, v.tot), e = 1 - (1 - k) * (1 - k), s = v.richt || 1; R[W][0] = -1.5 * e * s; R[W][4] = -0.5 * e + Math.sin(k * Math.PI) * 0.05; R[W][5] = -0.25 * e * s;
    R[OL][0] = lerp(R[OL][0], s > 0 ? -0.5 : -2.4, e); R[OR][0] = lerp(R[OR][0], s > 0 ? 0.3 : -2.0, e); R[OL][2] = 0.9 * e; R[OR][2] = -0.7 * e; R[BL][0] = lerp(R[BL][0], -0.25, e); R[BR][0] = lerp(R[BR][0], 0.1, e); R[KL_][0] = lerp(R[KL_][0], 0.55, e); R[KR][0] = lerp(R[KR][0], 0.15, e); R[KO][1] = 0.6 * e; R[RU][0] = 0; R[U1][0] = R[U2][0] = 0;
  }
  const HALT = {
    held(v) {
      gang(v); const stab = v.stab; R[OR][0] = -0.35 - Math.sin(v.ph) * 0.18 * v.geh; R[UR][0] = -0.85; R[WA][0] = stab ? -0.2 : 0.15; if (v.laterne) { R[OL][0] = -0.75; R[UL][0] = -0.55; R[NE][0] = 1.2 + Math.sin(v.t * 2.4) * 0.05 + Math.sin(v.ph) * 0.12 * v.geh; }
      if (v.hieb >= 0) {
        const p = v.hieb, q = weich(Math.min(1, p * 1.5)), f = p > 0.75 ? 1 - (p - 0.75) * 4 : 1; const alt = R.map(r => r.slice());
        if (v.nr === 3) { R[OR][0] = lerp(-3.1, -0.75, q); R[OL][0] = lerp(-2.9, -0.7, q); R[UR][0] = -0.25; R[UL][0] = -0.35; R[OL][1] = -0.35; R[WA][0] = lerp(0.6, 1.35, q); R[RU][0] = lerp(-0.3, 0.55, q); R[W][5] = 0.14 * q; R[W][4] = Math.sin(p * Math.PI) * 0.09; R[BL][0] = -0.6 * q; R[BR][0] = 0.45 * q; }
        else { const s = v.nr === 2 ? -1 : 1; R[RU][1] = lerp(-1.0 * s, 1.0 * s, q); R[OR][0] = -1.42; R[OR][1] = lerp(-0.95 * s, 0.75 * s, q); R[UR][0] = -0.12; R[WA][0] = 1.38; R[RU][0] = 0.18; R[OL][0] = 0.4; R[OL][2] = 0.5; R[W][5] = 0.08 * q; R[KO][1] = -R[RU][1] * 0.7; R[BL][0] += -0.3 * q; R[BR][0] += 0.3 * q; }
        if (f < 1) for (let i = 0; i < 16; i++) for (let j = 0; j < 6; j++) R[i][j] = lerp(alt[i][j], R[i][j], f);
      }
      if (v.wurf > 0) { const q = weich(1 - v.wurf); R[OR][0] = lerp(-2.7, -0.6, q); R[UR][0] = lerp(-1.0, -0.1, q); R[RU][1] = lerp(-0.6, 0.5, q); }
      if (v.zauber > 0) { const q = Math.sin(Math.min(1, v.zauber) * Math.PI); R[OL][0] = lerp(R[OL][0], -2.3, q); R[OR][0] = lerp(R[OR][0], -2.3, q); R[UL][0] = lerp(R[UL][0], -0.25, q); R[UR][0] = lerp(R[UR][0], -0.25, q); R[OL][2] = 0.4 * q; R[OR][2] = -0.4 * q; R[RU][0] -= 0.15 * q; R[KO][0] -= 0.25 * q; }
      if (v.roll > 0) { const q = 1 - v.roll; R[W][0] = q * TAU; R[W][4] = -0.18 * Math.sin(q * Math.PI); R[BL][0] = R[BR][0] = -1.5 * Math.sin(q * Math.PI); R[KL_][0] = R[KR][0] = 1.7 * Math.sin(q * Math.PI); R[RU][0] = 0.7 * Math.sin(q * Math.PI); R[KO][0] = 0.4; }
      if (v.sprung > 0) { R[OL][0] = R[OR][0] = -2.2; R[BL][0] = -0.9; R[BR][0] = 0.5; R[KL_][0] = 1.1; R[RU][0] = 0.4; }
      R[RU][0] += v.zuck * -0.3; sturz(v);
    },
    zombie(v) {
      gang(v, 0.8); const w = Math.sin(v.t * 1.7 + v.id); R[RU][0] = 0.24 + w * 0.05; R[RU][2] = Math.sin(v.ph) * 0.1 * v.geh + w * 0.05; R[KO][2] = 0.25 + w * 0.1; R[KO][0] = -0.2; R[OL][0] = -1.25 + Math.sin(v.t * 2 + v.id) * 0.12; R[OR][0] = -1.05 + Math.sin(v.t * 2.3 + v.id) * 0.14; R[UL][0] = -0.28; R[UR][0] = -0.45; R[BR][0] *= 0.55;
      if (v.aus > 0) { const q = weich(v.aus); R[OL][0] = lerp(R[OL][0], -2.75, q); R[OR][0] = lerp(R[OR][0], -2.6, q); R[RU][0] = lerp(R[RU][0], -0.25, q); } if (v.hieb >= 0) { const q = 1 - v.hieb; R[OL][0] = lerp(-0.6, -2.5, q); R[OR][0] = lerp(-0.6, -2.4, q); R[RU][0] = 0.6; R[W][5] = 0.12; }
      R[RU][0] -= v.zuck * 0.6; R[KO][0] -= v.zuck * 0.5; sturz(v);
    },
    skelett(v) {
      gang(v); const q = v.aus > 0 ? weich(v.aus) : 0; R[RU][1] = lerp(R[RU][1], -0.75, 0.35 + 0.65 * q); R[KO][1] = -R[RU][1]; R[OL][0] = lerp(-0.7, -1.5, q); R[OL][1] = 0.75 * (0.35 + 0.65 * q); R[UL][0] = lerp(-0.4, -0.05, q); R[NE][0] = -(R[OL][0] + R[UL][0]); R[OR][0] = lerp(-0.4, -1.4, q); R[OR][1] = lerp(0, 0.35, q); R[UR][0] = lerp(-0.7, -0.6 - q * 1.2, q); if (v.hieb >= 0) { R[OR][0] = -1.3; R[OR][1] = -0.7; R[UR][0] = -1.0; } R[RU][0] -= v.zuck * 0.5;
      if (v.tot) { const k = Math.min(1, v.tot), e = k * k; sturz(v); R[KO][3] = 0.35 * e; R[KO][4] = 0.12 * Math.sin(k * 3) * (1 - e); R[KO][5] = 0.3 * e; R[OL][3] = 0.2 * e; R[BR][3] = -0.18 * e; R[RU][2] = 0.4 * e; }
    },
    schildtraeger(v) {
      gang(v); const q = v.aus > 0 ? weich(v.aus) : 0, u = v.unten || 0; R[OL][0] = lerp(-1.15, -1.5, q); R[OL][1] = -0.62; R[UL][0] = lerp(-0.45, 0, q); R[RU][1] = 0.25 - q * 0.5; R[OR][0] = -0.3; R[OR][2] = -0.25; R[UR][0] = -0.7; R[WA][0] = 0.3; if (v.hieb >= 0) { R[OL][0] = -1.6; R[W][5] = 0.2 * (1 - v.hieb); } R[OL][0] = lerp(R[OL][0], -0.1, u); R[OL][1] *= 1 - u; R[UL][0] *= 1 - u; R[RU][0] += 0.5 * u; R[KO][0] += 0.4 * u; R[RU][2] = Math.sin(v.t * 7) * 0.08 * u; R[NE][0] = -(R[OL][0] + R[UL][0]) - R[RU][0] + u * 0.9; R[NE][1] = -R[OL][1]; R[RU][0] -= v.zuck * 0.35; sturz(v);
    },
    brecher(v) {
      gang(v, 0.85); R[RU][0] += 0.16; R[OL][2] = 0.28; R[OR][2] = -0.28; R[UL][0] = -0.6; R[UR][0] = -0.6; const q = v.aus > 0 ? weich(v.aus) : 0;
      if (v.sturm) { R[RU][0] = 0.85; R[KO][0] = -0.55; R[OL][0] = 0.7; R[OR][0] = 0.7; } else if (q) { if (v.nah) { R[OR][0] = lerp(-0.2, -2.9, q); R[OL][0] = lerp(-0.2, -2.7, q); R[RU][0] = lerp(0.2, -0.25, q); } else { R[RU][0] = 0.16 + 0.6 * q; R[KO][0] = -0.4 * q; R[BR][0] = Math.sin(v.t * 13) * 0.5 * q; R[KR][0] = 0.7 * q; R[OL][0] = 0.5 * q; R[OR][0] = 0.5 * q; } }
      if (v.hieb >= 0) { R[OR][0] = lerp(-2.8, -0.5, 1 - v.hieb); R[OL][0] = R[OR][0]; R[RU][0] = 0.6; } if (v.unten) { R[RU][0] = 0.55; R[RU][2] = Math.sin(v.t * 5) * 0.16; R[KO][0] = 0.35; R[OL][0] = R[OR][0] = -0.2; R[W][4] = -0.05; } R[RU][0] -= v.zuck * 0.25; sturz(v);
    },
    beschwoerer(v) {
      gang(v, 0); const q = v.aus > 0 ? weich(v.aus) : 0; R[W][4] = 0.09 + Math.sin(v.t * 2.2 + v.id) * 0.04; R[RU][0] = 0.12 + 0.22 * v.geh; R[OL][0] = lerp(-0.75, -2.0, q); R[UL][0] = lerp(-0.6, -0.1, q); R[NE][0] = -(R[OL][0] + R[UL][0]) - R[RU][0]; R[OR][0] = lerp(-0.5, -2.2, q); R[OR][2] = -0.2 - 0.5 * q; R[UR][0] = -0.7 + 0.5 * q; R[RO][0] = 0.12 + 0.2 * v.geh; R[KO][0] = -0.2 * q; R[RU][0] -= v.zuck * 0.4; sturz(v);
    },
    ambros(v) {
      gang(v, 0.6); const q = v.aus > 0 ? weich(v.aus) : 0; if (v.stab) { R[OR][0] = lerp(-0.7, -1.9, q); R[UR][0] = lerp(-0.6, -0.2, q); R[WA][0] = lerp(-0.27, -0.2, q); R[OL][0] = lerp(-0.35, -2.1, q); R[UL][0] = lerp(-1.0, -0.2, q); } else { R[OL][0] = lerp(-0.45, -2.4, q); R[OR][0] = lerp(-0.45, -2.4, q); R[OL][2] = 0.35 + 0.2 * q; R[OR][2] = -0.35 - 0.2 * q; R[UL][0] = R[UR][0] = lerp(-0.6, -0.2, q); R[RU][0] = 0.14 - 0.3 * q; }
      if (v.sturm) { R[RU][0] = 0.75; R[KO][0] = -0.5; R[OL][0] = R[OR][0] = 0.6; } R[RU][0] -= v.zuck * 0.2; sturz(v);
    },
    npc(v) { gang(v, 0); R[RU][2] = Math.sin(v.t * 0.9 + v.id) * 0.025; R[KO][1] = Math.sin(v.t * 0.5 + v.id * 2) * 0.25; if (v.falt) { R[OL][0] = R[OR][0] = -0.45; R[OL][2] = -0.12; R[OR][2] = 0.12; R[UL][0] = R[UR][0] = -1.15; R[UL][2] = -0.75; R[UR][2] = 0.75; } if (v.hammer) { const h = Math.max(0, Math.sin(v.t * 3.2)); R[OR][0] = -1.0 - h * 1.2; R[UR][0] = -0.9; R[WA][0] = 0.4; R[RU][0] = 0.15 - h * 0.12; } if (v.nickt !== undefined) { R[KO][1] = 0; R[KO][0] = v.nickt; } if (v.stock) { R[OR][0] = -0.25; R[UR][0] = -0.5; } if (v.ruehrt) { R[OR][0] = -0.95 + Math.sin(v.t * 1.6) * 0.16; R[OR][2] = Math.cos(v.t * 1.6) * 0.16; R[UR][0] = -0.35; R[WA][0] = 0.55; R[OL][0] = -0.2; R[UL][0] = -1.3; R[UL][2] = -0.6; R[RU][0] = 0.14; } if (v.laterne) { R[OL][0] = -0.7; R[UL][0] = -0.5; R[NE][0] = 1.15 + Math.sin(v.t * 2.2) * 0.05 + Math.sin(v.ph) * 0.1 * v.geh; } },
    spinne(v) {
      const g = 0.25 + 0.75 * v.geh, t = v.ph * 1.4 + v.t * 1.2 * (1 - v.geh); R[0][4] = Math.sin(v.t * 3 + v.id) * 0.015; R[1][0] = Math.sin(v.t * 2.4) * 0.05; for (let i = 0; i < 8; i++) { const s = i < 4 ? 1 : -1, p = t + (i % 2) * Math.PI + (i > 3 ? Math.PI : 0); R[3 + i * 2][1] = Math.sin(p) * 0.36 * g; R[3 + i * 2][2] = s * Math.max(0, Math.cos(p)) * 0.3 * g; }
      const q = v.aus > 0 ? weich(v.aus) : 0; R[0][0] = -0.5 * q; R[0][4] += 0.1 * q; for (const i of [0, 4]) { R[3 + i * 2][2] = (i < 4 ? 1 : -1) * 0.9 * q + R[3 + i * 2][2] * (1 - q); } if (v.hieb >= 0) R[0][5] = 0.25 * (1 - v.hieb);
      if (v.tot) { const e = Math.min(1, v.tot); R[0][2] = Math.PI * e; R[0][4] = 0.02 * e + Math.sin(e * 3.14) * 0.3 - 0.08 * e; for (let i = 0; i < 8; i++) { const s = i < 4 ? 1 : -1; R[3 + i * 2][2] = s * 0.55 * e; R[4 + i * 2][2] = -s * 1.5 * e; } }
    },
    baer(v) {
      const s = Math.sin(v.ph), c = Math.cos(v.ph), g = v.geh; R[3][0] = -s * 0.6 * g; R[9][0] = -s * 0.55 * g; R[5][0] = s * 0.6 * g; R[7][0] = s * 0.55 * g; R[4][0] = Math.max(0, c) * 0.7 * g; R[10][0] = Math.max(0, c) * 0.6 * g; R[6][0] = Math.max(0, -c) * 0.7 * g; R[8][0] = Math.max(0, -c) * 0.6 * g; R[0][4] = Math.abs(c) * 0.03 * g + Math.sin(v.t * 1.6) * 0.006; R[1][2] = s * 0.06 * g; R[2][0] = 0.08 + Math.sin(v.t * 1.1) * 0.05;
      if (v.hieb >= 0) { const q = Math.sin(v.hieb * Math.PI), a = v.nr === 2 ? 3 : 5; R[0][0] = -0.55 * q; R[0][4] += 0.16 * q; R[a][0] = lerp(-1.9, 0.2, v.hieb); R[a][1] = (a === 5 ? 1 : -1) * 0.6 * q; R[2][0] = -0.2 * q; if (v.nr === 3) { R[3][0] = R[5][0] = lerp(-2.1, 0.1, v.hieb); } } if (v.sprung > 0) { R[3][0] = R[5][0] = -1.3; R[7][0] = R[9][0] = 1.0; } if (v.zauber > 0) { const q = Math.sin(v.zauber * Math.PI); R[0][0] = -0.8 * q; R[0][4] += 0.25 * q; R[2][0] = -0.6 * q; }
    }
  };
  G3.haltung = function (art, v) { leer(); (HALT[art] || HALT.npc)(v); return v.pose ? G3.pose(v) : R; };      // Posen vor dem Kampf: gl_moebel.js
  // Bausteine fuer gl_figuren2.js (Dienerschaft des Pfandherrn, neue Leute, Aufgabenstuecke)
  G3.bauteile = { BAU, HALT, BREIT, RIG, mensch, platten, R, gang, sturz, lerp, weich, G: { W, RU, KO, OL, UL, OR, UR, BL, KL: KL_, BR, KR, WA, NE, U1, U2, RO } };
})();
