// szenen.js — Bilder abseits des Spielfelds: Titel (aus 1979 wird 2026), Werft (das eigene Schiff aus der Nähe) und das Wurmloch,
// ein kurzer Flug mit Blick von hinten zwischen zwei Sektoren.
"use strict";
(function (A) {
  const { TAU, klemme, zuf, annaeh, sanft, Q } = A, G = A.Grafik, V = A.Welt, E = A.Effekte, Z = A.Zeichnen, q = [0, 0, 0, 1], q2 = [0, 0, 0, 1];
  const S = A.Szenen = {};
  const VORN = [-0.5, 0.5, 0.5, 0.5];                        // Drehung, mit der die Nase in den Bildschirm hinein zeigt (-z), oben = +y

  function ruhig() { const N = G.nach; N.rot = 0; N.weiss = 0; N.saum = 0; N.belichtung = 1; N.grau = 0; N.schein = 0.85; }
  function licht(h, a) { const X = G.himmel, l = Math.hypot(...a); for (const k of ["grund", "sonnenton", "oben", "unten", "ferne", "tiefen", "hoehen"]) X[k] = h[k].slice(); X.staerke = h.staerke; X.sonne = a.map(x => x / l); }

  // ---------- Titel ----------
  const T = { t: 0, brocken: null }; S.titel = T;
  T.neu = () => { T.t = 0; };
  T.schnitt = () => { const x = sanft(1.1, 2.6, T.t); return x >= 1 ? null : x; };      // 0 … 1: wie weit das Licht schon gewandert ist
  T.bild = (dt, f) => {
    T.t += dt; ruhig(); const h = A.Sektoren.SEKTOREN[0].himmel; Z.himmel(h); licht(h, [0.62, -0.42, 0.52]); G.himmel.sonnenton = [2.1, 1.85, 1.6]; G.himmel.staerke = 0.5; G.himmelH = 1100; G.himmelXY = [T.t * 9, T.t * 16]; G.himmel.sonnenort = [700, 200];
    const hoch = G.h > G.b, w = Math.sin(T.t * 0.23) * 0.12; G.versatz = hoch ? [0, -0.1] : [0.34, -0.2]; G.kameraFrei([Math.sin(w) * 168, -Math.cos(w) * 168, 76 + 8 * Math.sin(T.t * 0.17)], [0, 60, 2], [0, 0, 1], hoch ? 0.94 : 0.7);
    const x = T.schnitt(); G.schnitt = x === null ? null : { x: x * 1.04 - 0.02, k: 1 };
    G.brocken("fernmond", hoch ? 250 : -260, 2700, hoch ? 420 : 330, hoch ? 700 : 760, Q.mal(q, Q.achse(q2, 0, 0, 1, -2.35 + T.t * 0.006), Q.achse([0, 0, 0, 1], 0.3, 1, 0, 0.35)), 10, 0, 0, 0.31, 0.9, 0.9, 0.94, 0.1);
    if (!T.brocken) { const z = A.folge(9); T.brocken = []; for (let i = 0; i < 62; i++) T.brocken.push({ x: (z() - 0.5) * 2100, y: z() * 2700, z: (z() - 0.5) * 1100, r: 9 + 62 * Math.pow(z(), 2.6), q: Q.achse([0, 0, 0, 1], z() - 0.5, z() - 0.5, z() - 0.5, z() * 6), w: (z() - 0.5) * 0.7, f: Math.floor(z() * 6), s: z(), art: z() < 0.09 ? 3 : z() < 0.1 ? 5 : 0 }); }
    for (const b of T.brocken) { b.y -= dt * 62; if (b.y < -190) { b.y += 2890; } if (Math.abs(b.x) < 150 && Math.abs(b.z) < 110) b.x += Math.sign(b.x || 1) * 170; Q.weiter(b.q, b.w, b.w * 0.6, b.w * 0.8, dt); G.brocken("fels" + b.f, b.x, b.y, b.z, b.r, b.q, b.art, 0, 0, b.s, 1, 1, 1, sanft(700, 2700, b.y) * 0.8); }
    if (f) schiffDrehen(T.t, f);
  };
  function schiffDrehen(t, f) {
    const a = Math.PI / 2 + Math.sin(t * 0.5) * 0.1, z = Math.sin(t * 0.9) * 3, l = Z.lack(f), sch = G.schnitt; Q.lage(q, a, -Math.cos(t * 0.5) * 0.4, -0.05); G.technik("schiff", 0, 0, z, 24, q, 0.9, 0, 0, 1, l[0], l[1], l[2], 0); const D = Z.duese(f.bauart), c = Math.cos(a), si = Math.sin(a);
    const o = { u: 0, v: 0, w: 0 }; G.zuBild(0, 0, z, o); const alt = sch && sch.x > o.u - 0.14;
    if (alt) { const k = [[34, 0], [-20, 18], [-12, 0], [-20, -18], [34, 0]]; for (let i = 1; i < k.length; i++) { const p = k[i - 1], r = k[i]; G.strich(c * p[0] - si * p[1], si * p[0] + c * p[1], z, c * r[0] - si * r[1], si * r[0] + c * r[1], z, 0.5, 0.4, 2, 2.4, 3, 1); } }
    else for (const k of [-1, 1]) { const x = c * D[0] - si * D[1] * k, y = si * D[0] + c * D[1] * k; G.strich(x, y, z, x - c * 26, y - si * 26, z, 2.6, 1.4, 0.7, 2, 5, 0.9); G.bild(x, y, z, 13, 0.4, 1.1, 2.6, 0, 0); G.licht(x - c * 14, y - si * 14, z + 8, 130, 0.5, 1.2, 2.4); }
  }

  // ---------- Werft: das Schiff dreht sich im Dock ----------
  const W = { t: 0, w: 0.6, zug: 0, funkel: 0 }; S.werft = W;
  W.bild = (dt, f, himmel) => {
    W.t += dt; ruhig(); const h = himmel || A.Sektoren.SEKTOREN[0].himmel; Z.himmel(h); licht(h, [0.5, -0.45, 0.8]); G.himmel.sonnenton = [2, 1.85, 1.7]; G.himmel.staerke = h.staerke * 0.55; G.himmel.oben = [0.09, 0.11, 0.16]; G.himmel.unten = [0.05, 0.04, 0.07]; G.himmel.sonnenort = [2000, 2000]; G.himmelH = 1500; G.himmelXY = [W.t * 6, 0]; G.werft = 1;
    const hoch = G.h > G.b * 1.05; W.w += dt * 0.32 + W.zug * dt; W.zug *= Math.exp(-2.2 * dt); W.funkel = Math.max(0, W.funkel - dt * 1.3); G.versatz = hoch ? [0, 0.56] : [-0.46, 0.04]; const d = hoch ? 700 : 470, n = 0.66 + 0.1 * Math.sin(W.t * 0.3);
    G.kameraFrei([Math.sin(0.4) * d * Math.cos(n), -Math.cos(0.4) * d * Math.cos(n), d * Math.sin(n)], [0, 0, 0], [0, 0, 1], 0.6); const l = Z.lack(f); Q.lage(q, W.w, Math.sin(W.t * 0.7) * 0.06, 0); G.technik("schiff", 0, 0, 4 * Math.sin(W.t * 0.9), 62, q, 0.35, W.funkel * 0.5, 0, 1, l[0], l[1], l[2], 0);
    for (let i = 0; i < 2; i++) { Q.mal(q, Q.achse(q2, 0, 0, 1, W.t * (i ? -0.12 : 0.09)), Q.achse([0, 0, 0, 1], 1, 0, 0, i ? 0.12 : 0)); G.technik("tor", 0, 0, -46 - i * 26, 118 + i * 34, q, 1, 0, 0, 0.7, 1, 0.62, 0.22, 0.25); } G.licht(-120, -90, 90, 420, 1.6, 0.9, 0.4); G.licht(130, 60, -50, 380, 0.3, 0.7, 1.4);
    if (Math.random() < dt * 5 || W.funkel > 0.6) { const a = zuf(0, TAU), r = zuf(20, 80); E.funken(Math.cos(a) * r, Math.sin(a) * r, 3, 90, 0.5, 4, 2.4, 0.9); } E.weiter(dt); E.zeichnen();
  };

  // ---------- Wurmloch ----------
  const R = 300, WEIT = 3700, U = {}; S.wurmloch = U;
  // von, nach: Himmel der beiden Sektoren
  U.neu = (von, nach, nr) => Object.assign(U, { t: 0, T: 25, x: 0, y: -40, vx: 0, vy: 0, roll: 0, nick: 0, gier: 0, fahrt: 0, tempo: 820, dinge: [], schuesse: [], nachT: 0.6, feuerT: 0, kx: 0, ky: 0, gesammelt: 0, tore: 0, treffer: 0, unver: 1.5, schmerz: 0, muster: 0, von, nach, nr, fertig: false, weiss: 1, serie: 0, z: A.folge(Math.floor(Math.random() * 1e9)) });
  const kurve = z => [U.kx * z * z * 1e-7, U.ky * z * z * 1e-7];
  function streuen() {                                       // Hindernisse und Kristalle in Mustern
    const z = U.z, p = U.muster++ % (U.nr ? 7 : 5), n = -WEIT, w0 = z() * TAU, schwer = 0.55 + 0.45 * Math.min(1, U.t / U.T) + 0.07 * U.nr, stein = (x, y, r, dz, um) => U.dinge.push({ art: "stein", x, y, z: n - (dz || 0), r, leben: r > 60 ? 5 : r > 34 ? 3 : 1, q: Q.achse([0, 0, 0, 1], z() - 0.5, z() - 0.5, z() - 0.5, z() * 6), w: (z() - 0.5) * 3, f: Math.floor(z() * 6), sorte: [0, 1, 2, 4, 9, 8, 6][Math.min(6, U.nr)], s: z(), blitz: 0, um: um || 0 }), kri = (x, y, dz, wert, um) => U.dinge.push({ art: "kristall", x, y, z: n - dz, r: wert > 1 ? 13 : 9, wert: wert || 1, q: [0, 0, 0, 1], um: um || 0 });
    if (p === 0) { const d = z() < 0.5 ? 1 : -1; for (let i = 0; i < 14; i++) { const w = w0 + d * i * 0.34; kri(Math.cos(w) * 165, Math.sin(w) * 165, i * 95, i === 13 ? 3 : 1); } for (let i = 0; i < 3; i++) stein(Math.cos(w0 + 2 + i * 2) * 60 * z(), Math.sin(w0 + 2 + i * 2) * 60 * z(), 40 + 26 * z(), 250 + i * 420); }
    else if (p === 1) { const l = Math.floor(z() * 7); for (let i = 0; i < 7; i++) if (i !== l) stein(Math.cos(w0 + i / 7 * TAU) * 175, Math.sin(w0 + i / 7 * TAU) * 175, 52 + 14 * z()); const w = w0 + l / 7 * TAU; for (let i = 0; i < 5; i++) kri(Math.cos(w) * 175, Math.sin(w) * 175, i * 80 - 120, i === 2 ? 3 : 1); if (schwer > 0.8) stein(0, 0, 62, 60); }
    else if (p === 2) { const x = Math.cos(w0) * 130, y = Math.sin(w0) * 110; U.dinge.push({ art: "tor", x, y, z: n - 200, r: 74, q: [0, 0, 0, 1] }); for (let i = 0; i < 6; i++) kri(x, y, 320 + i * 80); for (let i = 0; i < 5 * schwer; i++) { const w = z() * TAU, r = 60 + 190 * z(); stein(Math.cos(w) * r, Math.sin(w) * r, 30 + 30 * z(), 500 + 700 * z()); } }
    else if (p === 3) for (let i = 0; i < 11 * schwer; i++) { const w = z() * TAU, r = 250 * Math.sqrt(z()); stein(Math.cos(w) * r, Math.sin(w) * r, 26 + 44 * z() * z(), i * 120); if (i % 3 === 0) kri(Math.cos(w + 2.4) * r, Math.sin(w + 2.4) * r, i * 120, 3); }
    else if (p === 5) {                                      // Mühle: zwei Flügel aus Brocken drehen sich um die Mitte, in den Lücken liegen Kristalle
      const um = (z() < 0.5 ? -1 : 1) * (0.55 + 0.35 * schwer), c = Math.cos(w0), s = Math.sin(w0); stein(0, 0, 46, 0); for (const k of [-1, 1]) { for (let i = 0; i < 3; i++) stein(c * k * (92 + i * 66), s * k * (92 + i * 66), 36 - i * 2, i * 26, um); for (let i = 0; i < 4; i++) kri(-s * k * (150 + 14 * (i % 2)), c * k * (150 + 14 * (i % 2)), i * 60 - 90, i === 1 ? 3 : 1, um); }
    } else if (p === 6) for (let i = 0; i < 4; i++) {          // Torkette: vier Tore auf einer Schraube, jedes gibt neuen Schub
      const d = w0 + i * 0.8, x = Math.cos(d) * 125, y = Math.sin(d) * 105; U.dinge.push({ art: "tor", x, y, z: n - i * 520, r: 74, q: [0, 0, 0, 1] }); for (let k = 1; k < 4; k++) { const e = d + 0.2 * k; kri(Math.cos(e) * 125, Math.sin(e) * 105, i * 520 + k * 130); } stein(-x * 0.8, -y * 0.8, 40 + 24 * z(), i * 520 + 200);
    }
    else { for (let i = 0; i < 12; i++) kri(Math.sin(i * 0.5 + w0) * 190, Math.cos(i * 0.25 + w0) * 90, i * 90, i % 6 === 5 ? 3 : 1); for (let i = 0; i < 4 * schwer; i++) stein(Math.sin(i * 1.5 + w0 + 1.7) * 170, (z() - 0.5) * 300, 44 + 20 * z(), i * 300); }
    return [1.35, 1.05, 1.35, 1.35, 1.2, 1.15, 1.9][p];
  }
  U.schritt = (dt, e, w) => {
    U.t += dt; U.unver = Math.max(0, U.unver - dt); U.schmerz = Math.max(0, U.schmerz - dt * 1.6); U.weiss = Math.max(0, U.weiss - dt * 1.8); const rest = U.T - U.t, soll = (900 + 520 * Math.min(1, U.t / 16) + 42 * U.nr) * (U.schub > 0 ? 1.35 : 1) * (rest < 0 ? 2.4 : 1); U.schub = Math.max(0, (U.schub || 0) - dt); U.tempo += (soll - U.tempo) * annaeh(1.6, dt); U.fahrt += U.tempo * dt;
    U.kx += (Math.sin(U.t * 0.5) * 430 - U.kx) * annaeh(0.8, dt); U.ky += (Math.cos(U.t * 0.37 + 1) * 330 - U.ky) * annaeh(0.8, dt);
    let fx = e.fx, fy = e.fy; if (e.klassisch) { fx = -e.dreh; fy = (e.schub ? 1 : 0); } else if (A.Eingabe.art === "maus" && !fx && !fy) { const m = A.Eingabe.mausort(); const zx = (m[0] - 0.5) * 2 * R * 0.95, zy = (0.5 - m[1]) * 2 * R * 0.85; fx = klemme((zx - U.x) / 70, -1, 1); fy = klemme((zy - U.y) / 70, -1, 1); }
    const v = 430; if (e.sprung && !(U.sprungT > 0)) { U.sprungT = 1.1; U.unver = Math.max(U.unver, 0.5); U.vx = (fx || 0) * 1250; U.vy = (fy || 0) * 1250; V.ton("sprung"); } U.sprungT = Math.max(0, (U.sprungT || 0) - dt); U.vx += (fx * v - U.vx) * annaeh(6.5, dt); U.vy += (fy * v - U.vy) * annaeh(6.5, dt); U.x += U.vx * dt; U.y += U.vy * dt; const d = Math.hypot(U.x, U.y), M = R - 62; if (d > M) { U.x *= M / d; U.y *= M / d; }
    U.roll += (klemme(-U.vx * 0.0021, -1, 1) - U.roll) * annaeh(8, dt); U.nick += (klemme(U.vy * 0.0008, -0.4, 0.4) - U.nick) * annaeh(8, dt); U.gier += (klemme(-U.vx * 0.0007, -0.3, 0.3) - U.gier) * annaeh(8, dt);
    if (rest > 2.6 && (U.nachT -= dt * U.tempo / 1200) <= 0) U.nachT = streuen();
    U.feuerT -= dt; if (rest > 0 && U.feuerT <= 0) { U.feuerT = 0.13; U.seite = -(U.seite || 1); U.schuesse.push({ x: U.x + U.seite * 11, y: U.y, z: -30 }); V.ton("schuss", { form: w.form === "nadel" || w.form === "schrot" ? w.form : "puls", leise: true }); }
    for (const k of U.schuesse) k.z -= 3000 * dt; for (const o of U.dinge) {
      const vorher = o.z; o.z += U.tempo * dt; if (o.um) { const c = Math.cos(o.um * dt), s = Math.sin(o.um * dt), x = o.x; o.x = x * c - o.y * s; o.y = x * s + o.y * c; } if (o.art === "stein") { o.blitz = Math.max(0, o.blitz - dt * 7); Q.weiter(o.q, o.w, o.w * 0.5, o.w, dt); for (const k of U.schuesse) if (!k.weg && k.z < o.z + 20 && k.z > o.z - 130 && Math.hypot(k.x - o.x, k.y - o.y) < o.r + 6) { k.weg = true; o.blitz = 1; o.leben--; if (o.leben <= 0) { o.weg = true; knall(o); V.punkteDazu(10); if (o.r > 34) for (let i = 0; i < 2; i++) U.dinge.push({ art: "kristall", x: o.x + zuf(-20, 20), y: o.y + zuf(-20, 20), z: o.z, r: 9, wert: 1, q: [0, 0, 0, 1] }); break; } } }
      if (o.weg) continue; if (o.art === "kristall") { const l = Math.hypot(o.x - U.x, o.y - U.y); if (o.z > -420 && l < 120 + w.magnet * 0.3) { const k = annaeh(9, dt); o.x += (U.x - o.x) * k; o.y += (U.y - o.y) * k; } }
      if (vorher < 24 && o.z >= -o.r - 10 && o.z < 60) { const l = Math.hypot(o.x - U.x, o.y - U.y);
        if (o.art === "kristall") { if (l < 44) { o.weg = true; const n = Math.max(1, Math.round(o.wert * w.gier * (V.sektorKristalle || 1))); U.gesammelt += n; V.kristalle += n; U.serie = Math.min(24, U.serie + 1); V.ton("kristall", { n: U.serie }); E.teil(U.x, U.y, 10, 0, 0, 0, 0.2, 40, 10, 0.2, 1.4, 1.2, 0, 0, 0, 0, 0, 0); } }
        else if (o.art === "tor") { if (o.z > -20) { o.vorbei = true; if (!o.da && l < o.r) { o.da = true; U.tore++; U.schub = 1.4; const n = Math.round(8 * (V.sektorKristalle || 1)); U.gesammelt += n; V.kristalle += n; V.punkteDazu(80); V.ton("tor"); E.stoss(0.2); U.weiss = 0.35; } } }
        else if (U.unver <= 0 && l < o.r * 0.86 + 13) { o.weg = true; knall(o); U.treffer++; U.serie = 0; U.unver = 1.3; U.schmerz = 1; U.tempo *= 0.55; E.stoss(0.8); A.ruettel && A.ruettel([50, 30, 50]); const s = V.s; if (s.schild >= 1) { s.schild--; V.ton("schildTreffer"); } else { V.ton("rumpf"); const n = Math.min(U.gesammelt, Math.round(10 * (V.sektorKristalle || 1))); U.gesammelt -= n; V.kristalle -= n; } } }
      if (o.z > 330) o.weg = true;
    }
    U.dinge = U.dinge.filter(o => !o.weg); U.schuesse = U.schuesse.filter(k => !k.weg && k.z > -2600); if (rest < 0) U.weiss = Math.max(U.weiss, sanft(0, -1.1, rest)); if (rest < -1.2) U.fertig = true;
  };
  function knall(o) { const f = E.GESTEIN[o.sorte][0], k = kurve(o.z), x = o.x + k[0], y = o.y + k[1]; for (let i = 0; i < 16; i++) { const a = zuf(0, TAU), v = zuf(60, 340); E.teil(x, y, o.z, Math.cos(a) * v, Math.sin(a) * v, U.tempo * 0.8, 0.5, zuf(3, 7), 1, f[0], f[1], f[2], 0, 0, 0, 0, 1, 0); } E.teil(x, y, o.z, 0, 0, U.tempo, 0.16, o.r * 2, o.r * 0.6, f[0], f[1], f[2], 0, 0, 0, 0, 0, 0); V.ton("bruch", { gr: o.r > 50 ? 3 : 2, art: o.sorte }); }
  U.bild = (dt, f) => {
    ruhig(); const k = sanft(U.T * 0.35, U.T * 0.8, U.t), a = U.von, b = U.nach, m = (x, y) => x.map((c, i) => c + (y[i] - c) * k), hoch = G.h > G.b, tonA = m(a.nebel[0], b.nebel[0]).map(x => x * 1.9), tonB = m(a.nebel[1], b.nebel[1]).map(x => x * 3.4), fern = m(a.sonnenton, b.sonnenton).map(x => x * (0.12 + 1.5 * sanft(U.T - 5, U.T + 0.4, U.t)));
    Z.himmel(k < 0.5 ? a : b); licht(k < 0.5 ? a : b, [0.25, 0.75, 0.6]); G.himmel.ferne = fern; G.himmel.oben = tonA.map(x => 0.08 + x * 0.35); G.himmel.unten = tonB.map(x => 0.04 + x * 0.2); const w = E.kameraversatz(G.zeit), ab = hoch ? 235 : 178, fg = hoch ? 0.86 : 0.66; G.kameraFrei([U.x * fg + w[0], U.y * fg + 44 + w[1], ab], [U.x * fg * 0.9 + U.kx * 0.05, U.y * fg * 0.9 + 4 + U.ky * 0.05, -420], [Math.sin(U.roll * 0.12), Math.cos(U.roll * 0.12), 0], hoch ? 1.24 : 0.98);
    G.roehre = { radius: R, lang: WEIT, fahrt: U.fahrt, kx: U.kx, ky: U.ky, a: tonA, b: tonB, ferne: fern };
    for (const o of U.dinge) { const c = kurve(o.z), d = sanft(-WEIT * 0.45, -WEIT, o.z); if (o.art === "stein") G.brocken("fels" + o.f, o.x + c[0], o.y + c[1], o.z, o.r, o.q, o.sorte, o.blitz, 0.4, o.s, 1, 1, 1, d); else if (o.art === "kristall") { Q.achse(q, 0.3, 1, 0.2, G.zeit * 3 + o.x); const t = o.wert > 1 ? [0.3, 0.75, 1] : [0.12, 1, 0.84]; G.technik("kristall", o.x + c[0], o.y + c[1], o.z, o.r, q, 1, 0, 0, 1.7, t[0], t[1], t[2], d); G.bild(o.x + c[0], o.y + c[1], o.z, o.r * 2.2, t[0] * 0.3 * (1 - d), t[1] * 0.3 * (1 - d), t[2] * 0.3 * (1 - d), 0, 0); } else { Q.achse(q, 0, 0, 1, G.zeit * 0.7); G.technik("tor", o.x + c[0], o.y + c[1], o.z, o.r, q, 1, 0, 0, o.da ? 3 : 1.3, 0.3, 1, 0.5, d); } }
    for (const s of U.schuesse) { const c = kurve(s.z); G.strich(s.x + c[0], s.y + c[1], s.z, s.x + c[0], s.y + c[1], s.z - 70, 1.8, 1, 0.8, 2.4, 4.6, 1); }
    const l = Z.lack(f); Q.mal(q2, Q.achse([0, 0, 0, 1], 0, 1, 0, U.gier), Q.mal([0, 0, 0, 1], Q.achse([0, 0, 0, 1], 1, 0, 0, U.nick), Q.achse([0, 0, 0, 1], 0, 0, 1, U.roll))); Q.mal(q, q2, VORN); const an = !(U.unver > 0 && U.t > 1.6 && Math.floor(U.unver * 14) % 2); if (an) G.technik("schiff", U.x, U.y, 0, 24, q, 1.2, 0, 0, 1, l[0], l[1], l[2], 0); const D = Z.duese(f.bauart), p = [0, 0, 0];
    for (const s of [-1, 1]) { Q.dreh(q, D[0], D[1] * s, 0, p); const g = 1 + 0.1 * Math.sin(G.zeit * 80); G.strich(U.x + p[0], U.y + p[1], p[2], U.x + p[0] * 1.0, U.y + p[1] * 1.0, p[2] + 34 * g, 2.6, 1.4, 0.7, 2, 5, 0.9); G.bild(U.x + p[0], U.y + p[1], p[2] + 3, 12 * g, 0.5, 1.3, 3, 0, 0); } G.licht(U.x, U.y + 10, 40, 200, 0.6, 1.2, 2.2); if (U.schmerz > 0) G.blase(U.x, U.y, 0, 38, [0, 0, 0, 1], 0.1 * U.schmerz, U.schmerz * 0.8, 1.2, 1 - U.schmerz, 0.35, 1.15, 2.4);
    for (let i = 0; i < 26; i++) { const w2 = i * 2.4, r = R * (0.55 + 0.4 * ((i * 0.37) % 1)), z = -((((i * 0.6180339 * WEIT) - U.fahrt * 1.2) % WEIT + WEIT) % WEIT) + 200, c = kurve(z); G.strich(Math.cos(w2) * r + c[0], Math.sin(w2) * r + c[1], z, Math.cos(w2) * r + c[0], Math.sin(w2) * r + c[1], z - U.tempo * 0.05, 0.7, 0.3, tonB[0] * 1.6 + 0.1, tonB[1] * 1.6 + 0.1, tonB[2] * 1.6 + 0.1, 1); }
    E.weiter(dt); E.zeichnen(); const N = G.nach; N.weiss = U.weiss; N.rot = U.schmerz * 0.5; N.saum = 0.002 + 0.006 * (U.schub > 0 ? 1 : 0) + 0.012 * sanft(U.T, U.T + 1, U.t);
  };
})(window.AST);
