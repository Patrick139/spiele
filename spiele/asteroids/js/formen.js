// formen.js — alle 3D-Formen werden beim Start gerechnet, es gibt keine Modelldateien.
// Zwei Arten von Netzen:
//   Gestein  { d: je Ecke 7 Zahlen (Ort 3, Normale 3, Vertiefung 1), i: Dreiecke }
//   Technik  { d: je Ecke 13 Zahlen (Ort 3, Normale 3, Farbe 3, Stoff 4), i: Dreiecke }
//            Stoff = Glanz (0..1), Leuchten (0..), Lack (0..1: nimmt die Lackfarbe an), Sorte (0 normal, 1 Glas, 2 Triebwerk: leuchtet mit dem Schub)
// Technik-Formen zeigen mit der Nase nach +x, links ist +y, oben (zur Kamera) ist +z.
"use strict";
(function (A) {
  const { TAU, klemme, misch, folge, rausch3 } = A;

  // ---------- Kugelnetz aus dem Zwanzigflächner ----------
  const kugeln = {};
  function kugelnetz(stufe) {
    if (kugeln[stufe]) return kugeln[stufe];
    const t = (1 + Math.sqrt(5)) / 2;
    let p = [[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]]
      .map(v => { const l = Math.hypot(v[0], v[1], v[2]); return [v[0] / l, v[1] / l, v[2] / l]; });
    let f = [0, 11, 5, 0, 5, 1, 0, 1, 7, 0, 7, 10, 0, 10, 11, 1, 5, 9, 5, 11, 4, 11, 10, 2, 10, 7, 6, 7, 1, 8, 3, 9, 4, 3, 4, 2, 3, 2, 6, 3, 6, 8, 3, 8, 9, 4, 9, 5, 2, 4, 11, 6, 2, 10, 8, 6, 7, 9, 8, 1];
    for (let s = 0; s < stufe; s++) {
      const mitte = new Map(), neu = [];
      const m = (a, b) => {
        const k = a < b ? a * 65536 + b : b * 65536 + a; let i = mitte.get(k);
        if (i === undefined) { const v = [p[a][0] + p[b][0], p[a][1] + p[b][1], p[a][2] + p[b][2]], l = Math.hypot(v[0], v[1], v[2]); i = p.push([v[0] / l, v[1] / l, v[2] / l]) - 1; mitte.set(k, i); }
        return i;
      };
      for (let i = 0; i < f.length; i += 3) { const a = f[i], b = f[i + 1], c = f[i + 2], x = m(a, b), y = m(b, c), z = m(c, a); neu.push(a, x, z, b, y, x, c, z, y, x, y, z); }
      f = neu;
    }
    return (kugeln[stufe] = { p, f });
  }

  // ---------- Gestein: Kugel mit Beulen, abgeschlagenen Flächen und Kratern ----------
  // w: beulen (Stärke), flaechen (Anzahl Abschläge), krater (Anzahl), streck [x, y, z], mulden [{ r: [x, y, z], weite, tiefe }]
  function gestein(saat, stufe, w) {
    w = Object.assign({ beulen: 0.34, flaechen: 9, krater: 7, streck: null, mulden: null, kraterGroesse: 1 }, w);
    const z = folge(saat), rau = rausch3(saat * 7 + 13), K = kugelnetz(stufe), n = K.p.length, ort = new Float32Array(n * 3), tief = new Float32Array(n);
    const richtung = () => { const h = z() * 2 - 1, a = z() * TAU, r = Math.sqrt(1 - h * h); return [r * Math.cos(a), r * Math.sin(a), h]; };
    const ebenen = [], krater = (w.mulden || []).map(m => ({ r: m.r, w: m.weite, t: m.tiefe, rand: 0.05 }));
    for (let i = 0; i < w.flaechen; i++) ebenen.push({ r: richtung(), h: 0.72 + z() * 0.2 });
    for (let i = 0; i < w.krater; i++) { const g = (0.16 + 0.42 * Math.pow(z(), 2.2)) * w.kraterGroesse; krater.push({ r: richtung(), w: g, t: g * (0.28 + z() * 0.16), rand: g * 0.16 }); }
    const s = w.streck || [0.86 + z() * 0.3, 0.86 + z() * 0.3, 0.86 + z() * 0.3];
    let summe = 0;
    for (let i = 0; i < n; i++) {
      const v = K.p[i]; let x = v[0], y = v[1], q = v[2], t = 0;
      let r = 1 + w.beulen * rau.wolke(x * 1.15 + 3.1, y * 1.15, q * 1.15, 3) + 0.05 * rau(x * 4.2, y * 4.2 + 9, q * 4.2);
      for (const e of ebenen) { const d = x * e.r[0] + y * e.r[1] + q * e.r[2]; if (d > 0.05) { const grenze = e.h / d; if (r > grenze) r = misch(r, grenze, 0.86); } }
      for (const k of krater) {
        const a = Math.acos(klemme(x * k.r[0] + y * k.r[1] + q * k.r[2], -1, 1)) / k.w;
        if (a < 1.5) { if (a < 1) { const m = 1 - a * a; r -= k.t * m * Math.min(1, m * 1.6); t = Math.max(t, m); } r += k.rand * Math.exp(-Math.pow((a - 1.02) / 0.2, 2)); }
      }
      ort[i * 3] = x * r * s[0]; ort[i * 3 + 1] = y * r * s[1]; ort[i * 3 + 2] = q * r * s[2]; tief[i] = t;
      summe += Math.hypot(ort[i * 3], ort[i * 3 + 1], ort[i * 3 + 2]);
    }
    const mass = n / summe; for (let i = 0; i < ort.length; i++) ort[i] *= mass;         // mittlerer Halbmesser genau 1
    return gesteinAus(ort, tief, K.f);
  }
  function gesteinAus(ort, tief, f) {
    const n = tief.length, nor = new Float32Array(n * 3), d = new Float32Array(n * 7);
    for (let i = 0; i < f.length; i += 3) {
      const a = f[i] * 3, b = f[i + 1] * 3, c = f[i + 2] * 3;
      const ux = ort[b] - ort[a], uy = ort[b + 1] - ort[a + 1], uz = ort[b + 2] - ort[a + 2], vx = ort[c] - ort[a], vy = ort[c + 1] - ort[a + 1], vz = ort[c + 2] - ort[a + 2];
      const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
      for (const e of [a, b, c]) { nor[e] += nx; nor[e + 1] += ny; nor[e + 2] += nz; }
    }
    for (let i = 0; i < n; i++) {
      const l = Math.hypot(nor[i * 3], nor[i * 3 + 1], nor[i * 3 + 2]) || 1;
      d.set([ort[i * 3], ort[i * 3 + 1], ort[i * 3 + 2], nor[i * 3] / l, nor[i * 3 + 1] / l, nor[i * 3 + 2] / l, tief[i]], i * 7);
    }
    return { d, i: Uint16Array.from(f), felder: 7 };
  }
  // Glatte Kugel im Gesteinsformat (Planeten, Schildblasen, Kerne)
  function kugel(stufe) { const K = kugelnetz(stufe), o = new Float32Array(K.p.length * 3); K.p.forEach((v, i) => o.set(v, i * 3)); return gesteinAus(o, new Float32Array(K.p.length), K.f); }
  // Zerbrochener Mond: Kugel mit herausgerissenem Stück (Richtung b, Halböffnung w); die Bruchfläche trägt Vertiefung 1 bis 2 (glüht)
  function bruchkugel(saat, stufe, b, w) {
    const K = kugelnetz(stufe), rau = rausch3(saat), n = K.p.length, o = new Float32Array(n * 3), t = new Float32Array(n), z = folge(saat), krater = [];
    for (let i = 0; i < 60; i++) { const h = z() * 2 - 1, a = z() * TAU, r = Math.sqrt(1 - h * h), g = 0.03 + 0.17 * Math.pow(z(), 3); krater.push([r * Math.cos(a), r * Math.sin(a), h, g]); }
    for (let i = 0; i < n; i++) {
      const v = K.p[i], x = v[0], y = v[1], q = v[2]; let r = 1 + 0.012 * rau.wolke(x * 3, y * 3, q * 3, 4);
      for (const k of krater) { const a = Math.acos(klemme(x * k[0] + y * k[1] + q * k[2], -1, 1)) / k[3]; if (a < 1.4) { if (a < 1) { r -= k[3] * 0.13 * (1 - a * a); t[i] = Math.max(t[i], 0.5 * (1 - a * a)); } r += k[3] * 0.045 * Math.exp(-Math.pow((a - 1) / 0.18, 2)); } }
      const a = Math.acos(klemme(x * b[0] + y * b[1] + q * b[2], -1, 1)), rand = w * (1 + 0.42 * rau.wolke(x * 2.6 + 5, y * 2.6, q * 2.6, 4)), m = klemme((rand - a) / 0.1, 0, 1);
      if (m > 0) { const tiefe = 0.46 + 0.5 * rau.wolke(x * 3.1, y * 3.1 + 4, q * 3.1, 4) + 0.12 * Math.abs(rau(x * 9, y * 9, q * 9)); r = misch(r, klemme(1 - tiefe * klemme((rand - a) / w * 2.4, 0.25, 1), 0.3, 1), m); t[i] = 1 + m; }
      o[i * 3] = x * r; o[i * 3 + 1] = y * r; o[i * 3 + 2] = q * r;
    }
    return gesteinAus(o, t, K.f);
  }

  // ---------- Technik: Baukasten für Schiffe und Gegner ----------
  const stoff = (f, glanz, leuchten, lack, sorte) => ({ f, s: [glanz === undefined ? 0.5 : glanz, leuchten || 0, lack || 0, sorte || 0] });
  const S = {
    hell: stoff([0.3, 0.32, 0.36], 0.62, 0, 0), dunkel: stoff([0.055, 0.06, 0.075], 0.55), mittel: stoff([0.14, 0.15, 0.175], 0.7), lack: stoff([0.62, 0.62, 0.62], 0.72, 0, 1), lack2: stoff([0.3, 0.3, 0.3], 0.65, 0, 1),
    glas: stoff([0.02, 0.05, 0.09], 1, 0, 0, 1), rohr: stoff([0.1, 0.105, 0.12], 0.85), gold: stoff([0.5, 0.31, 0.1], 0.9),
    duese: stoff([0.35, 0.65, 1], 0, 5, 0, 2), licht: stoff([0.55, 0.85, 1], 0, 2.4), rot: stoff([1, 0.1, 0.06], 0, 3.5), gruen: stoff([0.1, 1, 0.35], 0, 2.6), warm: stoff([1, 0.55, 0.16], 0, 2.6)
  };
  class Bau {
    constructor() { this.p = []; this.i = []; }
    get anzahl() { return this.p.length / 13; }
    ecke(p, n, s) { this.p.push(p[0], p[1], p[2], n[0], n[1], n[2], s.f[0], s.f[1], s.f[2], s.s[0], s.s[1], s.s[2], s.s[3]); return this.anzahl - 1; }
    // Dreieck mit flacher Normale, die von m (Mitte des Teils) wegzeigt
    dreieck(a, b, c, s, m) {
      const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
      let n = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx]; const l = Math.hypot(n[0], n[1], n[2]); if (l < 1e-9) return;
      n = [n[0] / l, n[1] / l, n[2] / l];
      if (m && n[0] * ((a[0] + b[0] + c[0]) / 3 - m[0]) + n[1] * ((a[1] + b[1] + c[1]) / 3 - m[1]) + n[2] * ((a[2] + b[2] + c[2]) / 3 - m[2]) < 0) { n = [-n[0], -n[1], -n[2]]; const t = b; b = c; c = t; }
      this.i.push(this.ecke(a, n, s), this.ecke(b, n, s), this.ecke(c, n, s));
    }
    viereck(a, b, c, d, s, m) { this.dreieck(a, b, c, s, m); this.dreieck(a, c, d, s, m); }
    // Körper aus Ringen mit gleich vielen Punkten; s ist ein Stoff oder eine Funktion (Ringnummer, Punktnummer) -> Stoff
    ringe(r, s, zu) {
      const st = typeof s === "function" ? s : () => s, mitte = q => { const m = [0, 0, 0]; q.forEach(p => { m[0] += p[0]; m[1] += p[1]; m[2] += p[2]; }); return m.map(x => x / q.length); };
      for (let k = 0; k + 1 < r.length; k++) {
        const a = r[k], b = r[k + 1], ma = mitte(a), mb = mitte(b), m = [(ma[0] + mb[0]) / 2, (ma[1] + mb[1]) / 2, (ma[2] + mb[2]) / 2], n = a.length;
        for (let j = 0; j < n; j++) { const j2 = (j + 1) % n; this.viereck(a[j], b[j], b[j2], a[j2], st(k, j), m); }
      }
      if (zu !== false) {
        const innen = mitte(r[Math.floor(r.length / 2)]);
        [r[0], r[r.length - 1]].forEach((q, e) => { const m = mitte(q); for (let j = 0; j < q.length; j++) this.dreieck(m, q[j], q[(j + 1) % q.length], st(e ? r.length - 1 : 0, -1), innen); });
      }
      return this;
    }
    // Rumpf entlang x: Abschnitte [x, Breite, Höhe oben, Höhe unten, y-Versatz, z-Versatz], Querschnitt mit n Ecken, eck = 1 rund … 4 kantig
    rumpf(ab, n, eck, s, zu) {
      return this.ringe(ab.map(a => { const q = []; for (let j = 0; j < n; j++) { const w = (j + 0.5) / n * TAU, c = Math.cos(w), si = Math.sin(w), e = 2 / (eck + 1);
        q.push([a[0], (a[4] || 0) + a[1] * Math.sign(c) * Math.pow(Math.abs(c), e), (a[5] || 0) + (si > 0 ? a[2] : a[3]) * Math.sign(si) * Math.pow(Math.abs(si), e)]); } return q; }), s, zu);
    }
    // Walze entlang x an (y, z): Abschnitte [x, Halbmesser]
    walze(y, z, ab, n, s, zu) { return this.rumpf(ab.map(a => [a[0], a[1], a[1], a[1], y, z]), n, 1, s, zu); }
    // Platte aus einem Umriss [x, y, z, Dicke] (gegen den Uhrzeigersinn), oben und unten geschlossen
    platte(u, s, sRand) {
      const m = [0, 0, 0]; u.forEach(p => { m[0] += p[0]; m[1] += p[1]; m[2] += p[2]; }); for (let k = 0; k < 3; k++) m[k] /= u.length;
      const dm = u.reduce((a, p) => a + p[3], 0) / u.length, o = p => [p[0], p[1], p[2] + p[3] / 2], w = p => [p[0], p[1], p[2] - p[3] / 2];
      for (let j = 0; j < u.length; j++) { const a = u[j], b = u[(j + 1) % u.length];
        this.dreieck([m[0], m[1], m[2] + dm * 0.62], o(a), o(b), s, [m[0], m[1], m[2] - 9]); this.dreieck([m[0], m[1], m[2] - dm * 0.62], w(a), w(b), s, [m[0], m[1], m[2] + 9]);
        this.viereck(o(a), o(b), w(b), w(a), sRand || s, m); }
      return this;
    }
    kasten(x, y, z, a, b, c, s) { return this.ringe([-1, 1].map(k => [[x + k * a, y - b, z - c], [x + k * a, y + b, z - c], [x + k * a, y + b, z + c], [x + k * a, y - b, z + c]]), s); }
    // Drehkörper um die z-Achse: Profil [Halbmesser, z] von oben nach unten, glatte Normalen; s: Stoff oder Funktion (Abschnitt, Sektor)
    dreh(profil, n, s, x, y) {
      const st = typeof s === "function" ? s : () => s; x = x || 0; y = y || 0;
      for (let k = 0; k + 1 < profil.length; k++) {
        const [r0, z0] = profil[k], [r1, z1] = profil[k + 1], l = Math.hypot(r1 - r0, z1 - z0) || 1, nr = (z0 - z1) / l, nz = (r1 - r0) / l;
        for (let j = 0; j < n; j++) {
          const a = j / n * TAU, b = (j + 1) / n * TAU, t = st(k, j), P = (r, q, w) => [x + r * Math.cos(w), y + r * Math.sin(w), q], N = w => [nr * Math.cos(w), nr * Math.sin(w), nz];
          const e = [this.ecke(P(r0, z0, a), N(a), t), this.ecke(P(r1, z1, a), N(a), t), this.ecke(P(r1, z1, b), N(b), t), this.ecke(P(r0, z0, b), N(b), t)];
          if (r1 > 1e-6) this.i.push(e[0], e[1], e[2]); if (r0 > 1e-6) this.i.push(e[0], e[2], e[3]);
        }
      }
      return this;
    }
    // Alles, was fn baut, zusätzlich an der Längsachse gespiegelt
    doppelt(fn) {
      const p0 = this.p.length, i0 = this.i.length, e0 = this.anzahl; fn(this);
      const np = this.p.slice(p0), ni = this.i.slice(i0), v = this.anzahl - e0;
      for (let k = 0; k < np.length; k += 13) { np[k + 1] *= -1; np[k + 4] *= -1; }
      for (const x of np) this.p.push(x);
      for (let k = 0; k < ni.length; k += 3) this.i.push(ni[k] + v, ni[k + 2] + v, ni[k + 1] + v);
      return this;
    }
    // Alles, was fn baut, n-mal um die z-Achse gedreht
    kranz(n, fn) {
      const p0 = this.p.length, i0 = this.i.length, e0 = this.anzahl; fn(this);
      const np = this.p.slice(p0), ni = this.i.slice(i0), v = this.anzahl - e0;
      for (let q = 1; q < n; q++) {
        const c = Math.cos(q / n * TAU), s = Math.sin(q / n * TAU), kopie = np.slice();
        for (let k = 0; k < kopie.length; k += 13) for (const o of [0, 3]) { const x = np[k + o], y = np[k + o + 1]; kopie[k + o] = x * c - y * s; kopie[k + o + 1] = x * s + y * c; }
        for (const x of kopie) this.p.push(x); for (const x of ni) this.i.push(x + v * q);
      }
      return this;
    }
    // Netz fertigstellen; Kanten, die flacher als 52 Grad sind, werden weich schattiert, schärfere bleiben Kanten
    fertig() {
      const p = this.p, n = this.anzahl, orte = new Map(), aus = new Float32Array(p), grenze = Math.cos(52 / 180 * Math.PI);
      for (let e = 0; e < n; e++) { const o = e * 13, k = Math.round(p[o] * 2000) + "," + Math.round(p[o + 1] * 2000) + "," + Math.round(p[o + 2] * 2000), l = orte.get(k); if (l) l.push(o); else orte.set(k, [o]); }
      orte.forEach(l => { if (l.length < 2) return; for (const o of l) {
        let x = 0, y = 0, z = 0; for (const q of l) if (p[o + 3] * p[q + 3] + p[o + 4] * p[q + 4] + p[o + 5] * p[q + 5] > grenze) { x += p[q + 3]; y += p[q + 4]; z += p[q + 5]; }
        const b = Math.hypot(x, y, z) || 1; aus[o + 3] = x / b; aus[o + 4] = y / b; aus[o + 5] = z / b; } });
      return { d: aus, i: n > 65535 ? Uint32Array.from(this.i) : Uint16Array.from(this.i), felder: 13 };
    }
  }

  // ---------- Das Raumschiff ----------
  // Bauart 0 Falke, 1 Hornisse, 2 Amboss (3 Rochen, 4 Narwal, 5 Hummel: formen2.js); b = Ausbaustufen { rumpf, kanone, takt, schub, schild, sprung, nova, magnet } je 0..5. Jede Stufe verändert die Form.
  function schiff(bauart, b) {
    b = Object.assign({ rumpf: 0, kanone: 0, takt: 0, schub: 0, schild: 0, sprung: 0, nova: 0, magnet: 0 }, b);
    const B = new Bau();
    (BAUARTEN[bauart] || falke)(B, b); return B.fertig();
  }
  const BAUARTEN = [falke, hornisse, amboss];
  function triebwerk(B, x, y, z, r, l, s) {                  // Gondel mit Düse: Ring außen, glühende Scheibe innen
    B.walze(y, z, [[x + l * 0.5, r * 0.55], [x + l * 0.36, r * 0.95], [x - l * 0.1, r], [x - l * 0.42, r * 0.92]], 10, (k) => k === 1 ? S.lack2 : S.mittel, false);
    B.walze(y, z, [[x - l * 0.38, r * 1.04], [x - l * 0.6, r * 0.86]], 10, S.dunkel, false);
    B.walze(y, z, [[x - l * 0.6, r * 0.86], [x - l * 0.52, r * 0.68], [x - l * 0.44, r * 0.6]], 10, S.dunkel, false);
    const m = [x - l * 0.46, y, z]; for (let j = 0; j < 10; j++) { const p = w => [x - l * 0.46, y + Math.cos(w) * r * 0.66, z + Math.sin(w) * r * 0.66]; B.dreieck(m, p(j / 10 * TAU), p((j + 1) / 10 * TAU), s || S.duese, [x, y, z]); }
  }
  function rohr(B, x0, x1, y, z, r) { B.walze(y, z, [[x0, r * 1.7], [x0 + (x1 - x0) * 0.4, r * 1.7], [x0 + (x1 - x0) * 0.42, r], [x1 - 0.08, r], [x1 - 0.07, r * 1.35], [x1, r * 1.35]], 7, S.rohr); }
  function leuchten(B, x, y, z) {                            // Positionslichter wie am Flugzeug: links rot, rechts grün
    B.kasten(x, y, z, 0.055, 0.022, 0.022, S.rot); B.kasten(x, -y, z, 0.055, 0.022, 0.022, S.gruen);
  }

  // Falke: Pfeil mit zurückgezogenen Flügeln; der Umriss ist das A von 1979
  function falke(B, b) {
    B.rumpf([[1.62, 0.02, 0.012, 0.012], [1.3, 0.085, 0.05, 0.045], [0.75, 0.175, 0.105, 0.085], [0.1, 0.25, 0.15, 0.12], [-0.45, 0.28, 0.17, 0.13], [-0.86, 0.22, 0.13, 0.1]], 8, 1.6,
      (k, j) => j < 0 ? S.dunkel : k === 0 ? S.dunkel : (j === 1 || j === 2) ? (k === 1 ? S.lack : S.hell) : j < 4 ? S.hell : S.mittel);
    B.rumpf([[0.72, 0.03, 0.02, 0.01, 0, 0.1], [0.52, 0.085, 0.085, 0.02, 0, 0.1], [0.24, 0.105, 0.115, 0.02, 0, 0.115], [-0.04, 0.09, 0.09, 0.02, 0, 0.13], [-0.22, 0.05, 0.03, 0.01, 0, 0.14]], 8, 1.2, S.glas);
    B.rumpf([[-0.16, 0.055, 0.05, 0.02, 0, 0.17], [-0.5, 0.05, 0.075, 0.02, 0, 0.17], [-0.84, 0.03, 0.03, 0.02, 0, 0.13]], 6, 1.4, S.dunkel);      // Rückgrat
    B.doppelt(() => {
      B.platte([[0.62, 0.17, 0, 0.075], [-0.62, 1.0, -0.02, 0.03], [-0.98, 1.08, -0.025, 0.02], [-0.66, 0.62, -0.01, 0.045], [-0.6, 0.2, 0, 0.08]], S.hell, S.mittel);       // Flügel
      B.platte([[0.5, 0.262, 0.036, 0.035], [-0.6, 1.0, 0.002, 0.03], [-0.82, 1.045, -0.004, 0.026], [-0.42, 0.68, 0.016, 0.03], [0.12, 0.3, 0.036, 0.035]], S.lack, S.lack);   // Lackstreifen an der Vorderkante
      B.platte([[-0.2, 0.36, 0.034, 0.03], [-0.44, 0.52, 0.026, 0.03], [-0.58, 0.5, 0.026, 0.03], [-0.54, 0.34, 0.034, 0.03]], S.dunkel, S.dunkel);                                 // Klappe
      B.platte([[-0.52, 0.99, 0.02, 0.02], [-0.98, 1.06, 0.03, 0.02], [-1.1, 1.13, 0.2, 0.012], [-0.86, 1.09, 0.19, 0.012]], S.lack2, S.mittel);                                    // Endscheibe
      B.kasten(0.02, 0.27, 0.0, 0.2, 0.05, 0.06, S.dunkel);                                                                                                                         // Lufteinlass
    });
    leuchten(B, -0.8, 1.09, 0.02);
    ausbau(B, b, { rohrY: 0.42, rohrX: 0.12, rohrL: 0.62, spitzeY: 0.92, spitzeX: -0.52, twY: 0.31, twX: -0.72, twR: 0.125, plattenY: 0.52, plattenX: -0.18, heck: -0.8 });
  }
  // Hornisse: schmal, Flügel nach vorn gezogen, zwei Zacken
  function hornisse(B, b) {
    B.rumpf([[1.25, 0.02, 0.012, 0.012], [0.95, 0.07, 0.05, 0.04], [0.4, 0.13, 0.11, 0.08], [-0.15, 0.17, 0.14, 0.1], [-0.65, 0.15, 0.12, 0.09], [-0.95, 0.09, 0.07, 0.06]], 8, 1.4, (k, j) => j === 1 || j === 2 ? (k % 2 ? S.lack : S.dunkel) : j < 4 ? S.dunkel : S.mittel);
    B.rumpf([[0.66, 0.025, 0.02, 0.01, 0, 0.09], [0.42, 0.075, 0.09, 0.02, 0, 0.09], [0.12, 0.085, 0.11, 0.02, 0, 0.1], [-0.14, 0.04, 0.04, 0.01, 0, 0.12]], 8, 1.2, S.glas);
    B.doppelt(() => {
      B.platte([[0.02, 0.13, 0, 0.07], [0.3, 0.62, -0.01, 0.045], [1.05, 0.98, -0.02, 0.018], [0.34, 1.0, -0.02, 0.03], [-0.34, 0.66, -0.01, 0.05], [-0.62, 0.14, 0, 0.07]], S.hell, S.dunkel);
      B.platte([[0.24, 0.6, 0.026, 0.024], [1.02, 0.965, 0.0, 0.02], [0.44, 0.94, 0.006, 0.024], [0.05, 0.68, 0.024, 0.026]], S.lack, S.lack);
      B.platte([[-0.1, 0.24, 0.034, 0.03], [-0.02, 0.5, 0.022, 0.03], [-0.26, 0.56, 0.02, 0.03], [-0.44, 0.24, 0.034, 0.03]], S.dunkel, S.dunkel);
      B.platte([[-0.5, 0.15, 0.05, 0.02], [-0.95, 0.3, 0.09, 0.018], [-1.18, 0.4, 0.34, 0.01], [-0.98, 0.33, 0.32, 0.01]], S.lack, S.mittel);
    });
    B.doppelt(() => { B.platte([[0.36, 0.12, 0, 0.05], [0.42, 0.33, 0.01, 0.045], [0.22, 0.34, 0.01, 0.045], [0.08, 0.12, 0, 0.05]], S.mittel, S.dunkel); });
    leuchten(B, 0.42, 0.99, 0.01);
    ausbau(B, b, { rohrY: 0.3, rohrX: 0.3, rohrL: 0.56, spitzeY: 0.8, spitzeX: 0.7, twY: 0.2, twX: -0.86, twR: 0.105, plattenY: 0.42, plattenX: 0.0, heck: -0.92 });
  }
  // Amboss: breit und schwer, Doppelrumpf mit Brücke
  function amboss(B, b) {
    B.rumpf([[0.95, 0.16, 0.05, 0.05], [0.72, 0.26, 0.12, 0.1], [0.1, 0.3, 0.19, 0.15], [-0.6, 0.3, 0.2, 0.15], [-0.9, 0.24, 0.14, 0.11]], 8, 2.6, (k, j) => j === 1 || j === 2 ? (k === 1 ? S.lack : S.hell) : j < 4 ? S.hell : S.mittel);
    B.rumpf([[0.5, 0.05, 0.03, 0.01, 0, 0.15], [0.34, 0.13, 0.1, 0.02, 0, 0.15], [0.06, 0.14, 0.13, 0.02, 0, 0.17], [-0.12, 0.08, 0.05, 0.01, 0, 0.19]], 8, 1.8, S.glas);
    B.doppelt(() => {
      B.rumpf([[1.28, 0.05, 0.04, 0.04, 0.72], [1.02, 0.13, 0.1, 0.09, 0.72], [0.3, 0.17, 0.15, 0.12, 0.74], [-0.55, 0.18, 0.16, 0.12, 0.76], [-1.0, 0.13, 0.1, 0.08, 0.76]], 8, 2.4, (k, j) => k === 1 && j < 4 ? S.lack : j < 4 ? S.hell : S.mittel);
      B.platte([[0.42, 0.26, 0.02, 0.12], [0.28, 0.6, 0.02, 0.1], [-0.52, 0.62, 0.02, 0.1], [-0.6, 0.26, 0.02, 0.12]], S.mittel, S.dunkel);
      B.platte([[0.22, 0.32, 0.085, 0.03], [0.14, 0.56, 0.075, 0.03], [-0.3, 0.57, 0.075, 0.03], [-0.36, 0.32, 0.085, 0.03]], S.dunkel, S.dunkel);
      B.platte([[-0.35, 0.9, 0.02, 0.06], [-0.6, 1.18, 0.0, 0.03], [-1.02, 1.22, 0.0, 0.025], [-0.86, 0.9, 0.02, 0.06]], S.lack2, S.mittel);
    });
    leuchten(B, -0.8, 1.21, 0.01);
    ausbau(B, b, { rohrY: 0.72, rohrX: 0.9, rohrL: 0.55, spitzeY: 0.44, spitzeX: 0.2, twY: 0.76, twX: -0.9, twR: 0.15, plattenY: 0.74, plattenX: -0.1, heck: -0.82 });
  }
  // Gemeinsame Ausbauteile: Kanonen, Triebwerke, Panzerplatten, Schildring, Sprungspulen, Nova-Kammer, Magnetbügel
  function ausbau(B, b, w) {
    const g = 1 + b.schub * 0.07;
    B.doppelt(() => {
      triebwerk(B, w.twX, w.twY, 0.0, w.twR * g, 0.5 + b.schub * 0.03);
      if (b.schub >= 3) triebwerk(B, w.twX + 0.12, w.twY + w.twR * 2.1, -0.01, w.twR * 0.62, 0.34);
      const r = 0.026 + b.kanone * 0.005;
      rohr(B, w.rohrX, w.rohrX + w.rohrL * (1 + b.kanone * 0.05), w.rohrY, 0.015, r);
      if (b.takt >= 1) B.walze(w.rohrY, 0.015, [[w.rohrX - 0.1, r * 2.6], [w.rohrX + 0.04 + b.takt * 0.02, r * 2.6]], 8, S.gold);                      // Kühlmantel
      if (b.kanone >= 3) rohr(B, w.spitzeX - 0.1, w.spitzeX + 0.42, w.spitzeY, 0.02, r * 0.8);
      for (let k = 0; k < Math.min(3, Math.ceil(b.rumpf * 0.6)); k++) {                                                                                  // Panzerplatten
        const x = w.plattenX - k * 0.2, y = w.plattenY + k * 0.07;
        B.platte([[x + 0.1, y - 0.09, 0.075, 0.035], [x + 0.03, y + 0.13, 0.065, 0.035], [x - 0.09, y + 0.15, 0.065, 0.035], [x - 0.07, y - 0.09, 0.075, 0.035]], S.hell, S.mittel);
      }
      if (b.rumpf >= 4) B.platte([[1.0, 0.1, 0.0, 0.05], [0.62, 0.23, 0.0, 0.09], [0.2, 0.31, 0.0, 0.09], [0.24, 0.24, 0.0, 0.12]], S.mittel, S.dunkel); // Bugpanzer
      if (b.sprung >= 1) for (let k = 0; k < Math.min(3, b.sprung); k++) B.kasten(-0.2 - k * 0.13, 0.17, 0.165, 0.035, 0.05, 0.03, k % 2 ? S.gold : S.licht);
      if (b.magnet >= 1) B.platte([[0.95, 0.12, -0.03, 0.03], [1.06 + b.magnet * 0.03, 0.2 + b.magnet * 0.02, -0.03, 0.02], [0.98, 0.24 + b.magnet * 0.02, -0.03, 0.02], [0.8, 0.17, -0.03, 0.03]], S.gold, S.dunkel);
    });
    if (b.schub >= 5) triebwerk(B, w.heck, 0, 0.0, w.twR * 0.95, 0.42);
    if (b.schild >= 1) {                                                                                                                                 // Schildring auf dem Rücken
      const r = 0.1 + b.schild * 0.012; B.dreh([[r * 0.35, 0.235], [r, 0.225], [r * 1.12, 0.19], [r * 1.05, 0.13]], 12, k => k === 1 ? S.licht : S.mittel, -0.42, 0);
    }
    if (b.nova >= 1) B.dreh([[0, 0.25 + b.nova * 0.006], [0.05, 0.24], [0.065, 0.2], [0.06, 0.12]], 10, k => k < 1 ? S.warm : S.dunkel, -0.68, 0);
  }

  // ---------- Gegner ----------
  const F = {
    haut: stoff([0.045, 0.04, 0.06], 0.8), haut2: stoff([0.12, 0.1, 0.14], 0.7), rost: stoff([0.24, 0.1, 0.055], 0.45), knochen: stoff([0.36, 0.32, 0.27], 0.5), glut: stoff([1, 0.22, 0.05], 0, 4), rosa: stoff([1, 0.12, 0.35], 0, 4),
    gift: stoff([0.35, 1, 0.4], 0, 3), silber: stoff([0.27, 0.29, 0.33], 0.9), eis: stoff([0.22, 0.42, 0.56], 0.9), eisglut: stoff([0.3, 0.85, 1], 0, 2.4), kupfer: stoff([0.4, 0.17, 0.07], 0.8)
  };
  function untertasse() {                                    // die Untertasse von 1979, aus Metall
    const B = new Bau();
    B.dreh([[0, 0.52], [0.18, 0.5], [0.32, 0.4], [0.4, 0.24]], 20, S.glas);
    B.dreh([[0.4, 0.24], [0.56, 0.17], [0.96, 0.03], [1, -0.02], [0.92, -0.09], [0.5, -0.24], [0, -0.28]], 20, (k, j) => k === 1 && j % 5 === 0 ? F.gift : k === 0 ? F.kupfer : k === 2 ? S.dunkel : F.silber);
    for (let j = 0; j < 10; j++) { const w = j / 10 * TAU; B.kasten(Math.cos(w) * 0.76, Math.sin(w) * 0.76, 0.115, 0.045, 0.045, 0.03, F.gift); }
    return B.fertig();
  }
  function jaeger() {                                        // Sichel mit glühendem Auge
    const B = new Bau();
    B.rumpf([[0.72, 0.04, 0.03, 0.03], [0.4, 0.15, 0.11, 0.09], [-0.1, 0.22, 0.17, 0.12], [-0.6, 0.12, 0.1, 0.08]], 6, 1.4, (k, j) => k === 0 ? F.knochen : j === 1 ? F.haut2 : F.haut);
    B.dreh([[0, 0.21], [0.06, 0.2], [0.09, 0.14]], 10, F.glut, 0.12, 0);
    B.doppelt(() => {
      B.platte([[0.18, 0.18, 0, 0.09], [0.25, 0.72, -0.01, 0.06], [0.98, 1.06, -0.03, 0.015], [0.1, 1.08, -0.02, 0.05], [-0.42, 0.7, -0.01, 0.06], [-0.36, 0.16, 0, 0.09]], F.haut2, F.haut);
      B.platte([[0.22, 0.68, 0.03, 0.03], [0.92, 1.03, 0.0, 0.02], [0.3, 0.96, 0.02, 0.03]], F.rost, F.rost);
      B.kasten(-0.32, 0.42, 0.045, 0.1, 0.03, 0.012, F.glut);
    });
    B.kasten(-0.61, 0, 0, 0.02, 0.07, 0.05, F.glut);
    return B.fertig();
  }
  function drohne() {                                        // Splitter mit vier Klingen
    const B = new Bau();
    B.ringe([[[0.95, 0, 0], [0.95, 0, 0], [0.95, 0, 0], [0.95, 0, 0]], [[0, 0.3, 0], [0, 0, 0.28], [0, -0.3, 0], [0, 0, -0.28]], [[-0.55, 0, 0], [-0.55, 0, 0], [-0.55, 0, 0], [-0.55, 0, 0]]], F.haut, false);
    B.dreh([[0, 0.34], [0.09, 0.3], [0.11, 0.2]], 8, F.rosa, 0.05, 0);
    B.doppelt(() => { B.platte([[0.25, 0.16, 0, 0.05], [-0.15, 0.85, 0, 0.01], [-0.85, 0.7, 0, 0.01], [-0.3, 0.2, 0, 0.05]], F.haut2, F.rosa); });
    return B.fertig();
  }
  function mine() {
    const B = new Bau();
    B.dreh([[0, 0.6], [0.24, 0.55], [0.43, 0.42], [0.55, 0.23], [0.6, 0.05], [0.6, -0.05], [0.55, -0.23], [0.43, -0.42], [0, -0.6]], 14, (k, j) => k === 4 ? F.glut : (j + k) % 5 ? F.haut2 : F.haut);
    const dorn = (x, y, z) => { const l = Math.hypot(x, y, z), n = [x / l, y / l, z / l], u = Math.abs(n[2]) < 0.9 ? [-n[1], n[0], 0] : [1, 0, 0], v = [n[1] * u[2] - n[2] * u[1], n[2] * u[0] - n[0] * u[2], n[0] * u[1] - n[1] * u[0]], q = [];
      for (let j = 0; j < 4; j++) { const c = Math.cos(j / 4 * TAU) * 0.09, s = Math.sin(j / 4 * TAU) * 0.09; q.push([n[0] * 0.52 + u[0] * c + v[0] * s, n[1] * 0.52 + u[1] * c + v[1] * s, n[2] * 0.52 + u[2] * c + v[2] * s]); }
      const sp = [n[0], n[1], n[2]]; for (let j = 0; j < 4; j++) B.dreieck(sp, q[j], q[(j + 1) % 4], F.knochen, [n[0] * 0.7, n[1] * 0.7, n[2] * 0.7]); };
    for (let j = 0; j < 6; j++) dorn(Math.cos(j / 6 * TAU), Math.sin(j / 6 * TAU), 0);
    for (let j = 0; j < 4; j++) { dorn(Math.cos(j / 4 * TAU + 0.4) * 0.7, Math.sin(j / 4 * TAU + 0.4) * 0.7, 0.72); dorn(Math.cos(j / 4 * TAU + 0.4) * 0.7, Math.sin(j / 4 * TAU + 0.4) * 0.7, -0.72); }
    return B.fertig();
  }
  function lanze() {                                         // Scharfschütze: Rohr mit großer Linse
    const B = new Bau();
    B.rumpf([[1.25, 0.1, 0.1, 0.1], [0.5, 0.12, 0.12, 0.12], [0.45, 0.2, 0.18, 0.16], [-0.35, 0.26, 0.24, 0.18], [-0.8, 0.14, 0.12, 0.1]], 8, 1.3, (k, j) => k === 0 ? (j % 2 ? F.haut : F.kupfer) : j < 4 ? F.haut2 : F.haut);
    const m = [1.27, 0, 0]; for (let j = 0; j < 10; j++) { const p = w => [1.27, Math.cos(w) * 0.09, Math.sin(w) * 0.09]; B.dreieck(m, p(j / 10 * TAU), p((j + 1) / 10 * TAU), F.rosa, [1, 0, 0]); }
    B.doppelt(() => { B.platte([[0.1, 0.24, 0, 0.08], [-0.25, 0.95, 0, 0.03], [-0.7, 1.0, 0, 0.02], [-0.55, 0.24, 0, 0.08]], F.haut2, F.haut); B.kasten(-0.42, 0.62, 0.035, 0.14, 0.035, 0.014, F.rosa); });
    B.dreh([[0, 0.31], [0.07, 0.3], [0.1, 0.22]], 10, F.rosa, -0.12, 0);
    return B.fertig();
  }
  function traeger() {                                       // Träger: sechseckige Platte mit Hangartoren
    const B = new Bau(), e = (r, z, w) => [Math.cos(w) * r, Math.sin(w) * r, z], ring = (r, z) => { const q = []; for (let j = 0; j < 6; j++) q.push(e(r, z, j / 6 * TAU)); return q; };
    B.ringe([ring(0.42, 0.34), ring(0.62, 0.26), ring(0.98, 0.1), ring(1, -0.06), ring(0.7, -0.24)], (k, j) => k === 2 ? F.haut : k === 1 ? (j % 2 ? F.haut2 : F.rost) : F.haut2);
    B.kranz(3, () => { B.kasten(0.8, 0, 0.13, 0.12, 0.16, 0.05, F.haut); B.kasten(0.93, 0, 0.12, 0.012, 0.12, 0.03, F.glut); });
    B.kranz(6, () => { B.walze(0.44, 0.0, [[0.7, 0.07], [0.88, 0.07], [0.96, 0.04]], 6, F.kupfer); });
    B.dreh([[0, 0.5], [0.13, 0.48], [0.22, 0.38], [0.24, 0.32]], 14, k => k < 1 ? F.glut : F.haut);
    return B.fertig();
  }
  function frachter() {                                      // der Frachter im Geleitschutz: langes Gerüst mit Behältern
    const B = new Bau(), farben = [stoff([0.62, 0.32, 0.12], 0.4), stoff([0.2, 0.36, 0.5], 0.4), stoff([0.55, 0.52, 0.44], 0.4)];
    B.rumpf([[1.5, 0.08, 0.06, 0.06], [1.32, 0.2, 0.16, 0.12], [0.98, 0.22, 0.2, 0.13], [0.9, 0.12, 0.12, 0.1]], 8, 2.4, (k, j) => k === 1 && j < 4 ? S.lack : S.hell);
    B.rumpf([[1.38, 0.1, 0.06, 0.02, 0, 0.13], [1.18, 0.13, 0.1, 0.02, 0, 0.16]], 6, 2, S.glas);
    B.kasten(-0.12, 0, 0, 1.06, 0.07, 0.07, S.dunkel);
    B.doppelt(() => { for (let k = 0; k < 4; k++) { B.kasten(0.62 - k * 0.44, 0.23, 0.01, 0.19, 0.145, 0.13, farben[k % 3]); B.kasten(0.62 - k * 0.44, 0.23, 0.145, 0.17, 0.02, 0.008, S.dunkel); B.kasten(0.4 - k * 0.44, 0.2, 0, 0.018, 0.16, 0.15, S.mittel); } });
    B.kasten(-1.24, 0, 0, 0.12, 0.3, 0.15, S.mittel);
    B.doppelt(() => triebwerk(B, -1.45, 0.17, 0, 0.13, 0.36)); leuchten(B, -1.24, 0.31, 0.1);
    return B.fertig();
  }

  // ---------- Bosse ----------
  function wurmkopf() {
    const B = new Bau();
    B.rumpf([[0.98, 0.16, 0.14, 0.1], [0.7, 0.44, 0.36, 0.2], [0.1, 0.72, 0.52, 0.4], [-0.55, 0.66, 0.5, 0.42], [-0.95, 0.42, 0.34, 0.3]], 10, 1.5, (k, j) => k === 0 ? F.haut : j === 2 ? F.eis : j < 5 ? F.haut2 : F.haut);
    B.doppelt(() => {
      B.platte([[0.72, 0.36, 0, 0.16], [1.1, 0.78, 0, 0.12], [1.72, 0.52, 0, 0.03], [1.62, 0.16, 0, 0.02], [1.18, 0.46, 0, 0.09], [0.86, 0.24, 0, 0.14]], F.knochen, F.haut);          // Zange
      B.dreh([[0, 0.55], [0.09, 0.53], [0.15, 0.42], [0.16, 0.3]], 10, k => k < 2 ? F.eisglut : F.haut, 0.42, 0.34);
      B.platte([[-0.1, 0.6, 0.12, 0.12], [-0.5, 1.12, 0.1, 0.02], [-1.0, 1.26, 0.06, 0.01], [-0.72, 0.62, 0.12, 0.12]], F.eis, F.eisglut);
      B.dreh([[0, 0.5], [0.05, 0.48], [0.08, 0.4]], 8, F.eisglut, 0.08, 0.56);
    });
    for (let k = 0; k < 3; k++) B.platte([[0.25 - k * 0.36, 0.05, 0.55, 0.1], [0.05 - k * 0.36, 0.05, 0.86 - k * 0.08, 0.02], [-0.14 - k * 0.36, 0.05, 0.5, 0.1], [-0.14 - k * 0.36, -0.05, 0.5, 0.1], [0.05 - k * 0.36, -0.05, 0.86 - k * 0.08, 0.02], [0.25 - k * 0.36, -0.05, 0.55, 0.1]], F.eis, F.eis);
    return B.fertig();
  }
  function wurmglied() {
    const B = new Bau();
    B.rumpf([[0.72, 0.4, 0.34, 0.3], [0.4, 0.7, 0.55, 0.45], [-0.25, 0.74, 0.58, 0.47], [-0.72, 0.4, 0.34, 0.3]], 10, 1.4, (k, j) => k === 1 && j % 3 === 1 ? F.eis : j < 5 ? F.haut2 : F.haut);
    B.doppelt(() => { B.platte([[0.28, 0.66, 0.02, 0.14], [-0.2, 1.24, 0.0, 0.02], [-0.62, 1.36, 0, 0.01], [-0.34, 0.68, 0.02, 0.14]], F.eis, F.eisglut); B.kasten(0.06, 0.4, 0.5, 0.2, 0.05, 0.05, F.eisglut); });
    B.platte([[0.3, 0.05, 0.55, 0.1], [0.0, 0.03, 0.95, 0.02], [-0.3, 0.05, 0.52, 0.1], [-0.3, -0.05, 0.52, 0.1], [0.0, -0.03, 0.95, 0.02], [0.3, -0.05, 0.55, 0.1]], F.eis, F.eis);
    return B.fertig();
  }
  function schmiedeRing() {                                  // äußerer Ring der Schmiede mit drei Düsen
    const B = new Bau();
    B.dreh([[0.74, 0.1], [0.8, 0.17], [0.94, 0.17], [1, 0.08], [1, -0.08], [0.94, -0.15], [0.8, -0.15], [0.74, -0.08], [0.74, 0.1]], 30, (k, j) => k === 7 ? F.glut : k === 1 ? (j % 5 === 0 ? F.glut : j % 2 ? F.rost : F.haut2) : j % 5 === 2 ? F.kupfer : F.haut);
    B.kranz(3, () => {
      B.rumpf([[1.24, 0.1, 0.1, 0.1], [1.1, 0.15, 0.16, 0.14], [0.86, 0.22, 0.24, 0.17], [0.72, 0.14, 0.14, 0.1]], 8, 2.2, (k, j) => k === 0 ? F.kupfer : j < 4 ? F.rost : F.haut);
      const m = [1.25, 0, 0]; for (let j = 0; j < 10; j++) { const p = w => [1.25, Math.cos(w) * 0.085, Math.sin(w) * 0.085]; B.dreieck(m, p(j / 10 * TAU), p((j + 1) / 10 * TAU), F.glut, [1, 0, 0]); }
      B.kasten(0.55, 0, 0.0, 0.2, 0.05, 0.05, F.haut2);
    });
    return B.fertig();
  }
  function schmiedeKern() {
    const B = new Bau();
    B.dreh([[0, 0.8], [0.3, 0.74], [0.62, 0.52], [0.82, 0.2], [0.86, 0], [0.82, -0.2], [0.5, -0.5], [0, -0.6]], 18, (k, j) => k < 2 ? F.glut : (j % 3 === 0 && k < 5) ? F.glut : k % 2 ? F.rost : F.haut);
    B.kranz(6, () => { B.platte([[0.5, -0.14, 0.62, 0.08], [0.5, 0.14, 0.62, 0.08], [1.02, 0.1, 0.1, 0.1], [1.02, -0.1, 0.1, 0.1]], F.haut2, F.haut); });
    return B.fertig();
  }
  function mutterschiff() {
    const B = new Bau();
    B.dreh([[0, 0.42], [0.1, 0.41], [0.2, 0.35], [0.26, 0.26]], 24, k => k < 1 ? F.gift : S.glas);
    B.dreh([[0.26, 0.26], [0.34, 0.24], [0.4, 0.15], [0.66, 0.11], [0.7, 0.15], [0.76, 0.14], [0.97, 0.02], [1, -0.02], [0.95, -0.07], [0.6, -0.16], [0.3, -0.22], [0, -0.24]], 48,
      (k, j) => k === 6 ? (j % 6 < 1 ? F.gift : F.haut) : k === 4 ? (j % 2 ? F.gift : F.haut2) : k === 2 ? (j % 8 < 5 ? F.haut2 : F.haut) : k === 0 ? F.kupfer : k === 5 ? (j % 4 === 0 ? F.haut : F.silber) : F.haut2);
    B.kranz(12, () => { B.kasten(0.53, 0, 0.14, 0.09, 0.03, 0.02, F.haut); });
    B.kranz(8, () => { B.kasten(0.86, 0, 0.09, 0.04, 0.07, 0.022, F.haut); B.kasten(0.86, 0, 0.113, 0.018, 0.04, 0.006, F.gift); });
    B.kranz(3, () => { B.rumpf([[1.14, 0.05, 0.03, 0.03], [1.02, 0.1, 0.07, 0.06], [0.88, 0.12, 0.09, 0.07]], 8, 2, F.kupfer); });
    return B.fertig();
  }
  function schildknoten() {                                  // Schildgeneratoren des Mutterschiffs
    const B = new Bau();
    B.dreh([[0, 0.55], [0.22, 0.5], [0.38, 0.32], [0.42, 0.1], [0.42, -0.1], [0.3, -0.4], [0, -0.5]], 14, (k) => k < 2 ? F.gift : k === 3 ? F.gift : F.haut2);
    B.kranz(4, () => { B.platte([[0.36, -0.12, 0, 0.16], [0.95, -0.05, 0, 0.05], [1.0, 0.05, 0, 0.05], [0.36, 0.12, 0, 0.16]], F.kupfer, F.haut); });
    return B.fertig();
  }
  function herzschale() {                                    // Bruchstück der Schale um das Herz (letzter Boss)
    const B = new Bau();
    B.ringe([[[0.7, -0.62, -0.42], [0.7, 0.62, -0.42], [0.78, 0.66, 0.1], [0.62, 0.5, 0.52], [0.62, -0.5, 0.52], [0.78, -0.66, 0.1]], [[1.0, -0.54, -0.3], [1.0, 0.54, -0.3], [1.12, 0.56, 0.08], [0.92, 0.42, 0.44], [0.92, -0.42, 0.44], [1.12, -0.56, 0.08]]], (k, j) => j < 0 ? F.haut : j === 2 ? F.knochen : F.haut2);
    B.platte([[1.02, -0.5, 0.3, 0.05], [1.5, -0.16, 0.1, 0.02], [1.02, -0.2, 0.32, 0.05]], F.knochen, F.haut); B.platte([[1.02, 0.5, 0.3, 0.05], [1.5, 0.16, 0.1, 0.02], [1.02, 0.2, 0.32, 0.05]], F.knochen, F.haut);
    B.kasten(1.02, 0, 0.28, 0.05, 0.3, 0.02, F.glut);
    return B.fertig();
  }

  // ---------- Kleinteile ----------
  function kristall() {
    const B = new Bau(), q = (x, r) => { const e = []; for (let j = 0; j < 6; j++) { const w = j / 6 * TAU; e.push([Math.cos(w) * r, Math.sin(w) * r, x]); } return e; }, s = stoff([1, 1, 1], 1, 0.55, 1);
    B.ringe([q(1, 0.001), q(0.42, 0.52), q(-0.42, 0.52), q(-1, 0.001)], s, false); return B.fertig();
  }
  function kapsel() {                                        // Fundstück (Reparatur, Überladung, Nova): Kapsel mit leuchtendem Band
    const B = new Bau();
    B.dreh([[0, 0.62], [0.36, 0.52], [0.6, 0.28], [0.68, 0.1]], 18, S.mittel); B.dreh([[0.68, 0.1], [0.72, 0], [0.68, -0.1]], 18, stoff([1, 1, 1], 0.3, 1.8, 1)); B.dreh([[0.68, -0.1], [0.6, -0.28], [0.36, -0.52], [0, -0.62]], 18, S.dunkel);
    return B.fertig();
  }
  function begleiter() {                                     // Drohne an der Seite des Schiffs
    const B = new Bau();
    B.rumpf([[0.9, 0.08, 0.07, 0.07], [0.35, 0.3, 0.24, 0.2], [-0.4, 0.34, 0.28, 0.2], [-0.7, 0.2, 0.16, 0.12]], 8, 1.4, (k, j) => k === 1 && j < 4 ? S.lack : S.hell);
    B.doppelt(() => { B.platte([[0.1, 0.28, 0, 0.08], [-0.35, 0.85, 0, 0.02], [-0.7, 0.85, 0, 0.02], [-0.5, 0.26, 0, 0.08]], S.lack2, S.mittel); });
    B.dreh([[0, 0.36], [0.1, 0.34], [0.15, 0.24]], 8, S.licht, 0.0, 0); B.kasten(-0.72, 0, 0, 0.02, 0.12, 0.08, S.duese);
    return B.fertig();
  }
  function rakete() {
    const B = new Bau();
    B.walze(0, 0, [[1, 0.02], [0.7, 0.16], [0.4, 0.22], [-0.7, 0.22], [-0.8, 0.16]], 8, k => k < 2 ? S.rot : S.hell); B.kranz(1, () => {});
    B.doppelt(() => { B.platte([[-0.4, 0.2, 0, 0.05], [-0.8, 0.5, 0, 0.03], [-0.95, 0.5, 0, 0.03], [-0.8, 0.2, 0, 0.05]], S.dunkel, S.dunkel); });
    return B.fertig();
  }
  function klinge() {                                        // Teil des Klingenkranzes
    const B = new Bau();
    B.platte([[0.95, 0, 0, 0.02], [0.2, 0.42, 0, 0.14], [-0.95, 0.12, 0, 0.03], [-0.5, -0.14, 0, 0.12], [0.2, -0.2, 0, 0.14]], F.silber, S.licht); return B.fertig();
  }
  function tor() {                                           // Ring im Wurmloch und Ausgang
    const B = new Bau();
    B.dreh([[0.9, 0.05], [0.94, 0.09], [1.02, 0.07], [1.04, 0], [1.02, -0.07], [0.94, -0.09], [0.9, -0.05], [0.9, 0.05]], 36, (k, j) => k === 6 ? stoff([1, 1, 1], 0, 3, 1) : j % 6 === 0 ? F.kupfer : S.mittel); return B.fertig();
  }

  A.Formen = { gestein, kugel, bruchkugel, schiff, BAUARTEN, Bau, S, F, stoff, triebwerk, leuchten, ausbau, untertasse, jaeger, drohne, mine, lanze, traeger, frachter, wurmkopf, wurmglied, schmiedeRing, schmiedeKern, mutterschiff, schildknoten, herzschale, kristall, kapsel, begleiter, rakete, klinge, tor };
})(window.AST);
