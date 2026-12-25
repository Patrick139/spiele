// mathe.js — Rechenhilfen: Zufall mit Saat, Rauschen, Matrizen, Drehungen. Legt den gemeinsamen Namensraum AST an.
// Achsen der Spielwelt: x nach rechts, y nach oben, z zur Kamera. Gespielt wird in der Ebene z = 0.
"use strict";
window.AST = {};
(function (A) {
  const TAU = Math.PI * 2;

  // ---------- Zahlen ----------
  const klemme = (x, a, b) => x < a ? a : x > b ? b : x;
  const misch = (a, b, t) => a + (b - a) * t;
  const sanft = (a, b, x) => { const t = klemme((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const winkelDiff = (a, b) => { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; else if (d < -Math.PI) d += TAU; return d; };
  // Bildratenunabhängige Annäherung: Anteil, der in dt Sekunden bei Geschwindigkeit k zurückgelegt wird
  const annaeh = (k, dt) => 1 - Math.exp(-k * dt);

  // ---------- Zufall ----------
  function folge(saat) {                                   // mulberry32: gleiche Saat, gleiche Folge
    let s = saat >>> 0;
    return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  const zuf = (a, b) => a + Math.random() * (b - a);
  const ganz = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const wahl = liste => liste[Math.floor(Math.random() * liste.length)];

  // ---------- Rauschen (räumlich, für die Formen) ----------
  function rausch3(saat) {
    const z = folge(saat), p = new Uint8Array(512), g = new Float32Array(256 * 3);
    for (let i = 0; i < 256; i++) {
      p[i] = i; const h = z() * 2 - 1, w = z() * TAU, r = Math.sqrt(1 - h * h);
      g[i * 3] = r * Math.cos(w); g[i * 3 + 1] = r * Math.sin(w); g[i * 3 + 2] = h;
    }
    for (let i = 255; i > 0; i--) { const j = Math.floor(z() * (i + 1)), t = p[i]; p[i] = p[j]; p[j] = t; }
    for (let i = 0; i < 256; i++) p[256 + i] = p[i];
    const f = t => t * t * t * (t * (t * 6 - 15) + 10);
    const ecke = (h, x, y, zz) => { const k = p[h] * 3; return g[k] * x + g[k + 1] * y + g[k + 2] * zz; };
    const r = (x, y, zz) => {
      const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(zz); x -= X; y -= Y; zz -= Z;
      const a = X & 255, b = Y & 255, c = Z & 255, u = f(x), v = f(y), w = f(zz);
      const A0 = p[a] + b, B0 = p[(a + 1) & 255] + b, AA = p[A0 & 255] + c, AB = p[(A0 + 1) & 255] + c, BA = p[B0 & 255] + c, BB = p[(B0 + 1) & 255] + c;
      return misch(misch(misch(ecke(AA & 255, x, y, zz), ecke(BA & 255, x - 1, y, zz), u), misch(ecke(AB & 255, x, y - 1, zz), ecke(BB & 255, x - 1, y - 1, zz), u), v),
        misch(misch(ecke((AA + 1) & 255, x, y, zz - 1), ecke((BA + 1) & 255, x - 1, y, zz - 1), u), misch(ecke((AB + 1) & 255, x, y - 1, zz - 1), ecke((BB + 1) & 255, x - 1, y - 1, zz - 1), u), v), w) * 1.6;
    };
    r.wolke = (x, y, zz, n) => { let s = 0, a = 0.5, k = 1; for (let i = 0; i < n; i++) { s += a * r(x * k, y * k, zz * k); a *= 0.5; k *= 2.03; } return s; };
    return r;
  }

  // ---------- Matrizen (spaltenweise, wie WebGL sie will) ----------
  const M = {
    perspektive(aus, hoch, seiten, nah, fern) {
      const f = 1 / Math.tan(hoch / 2); aus.fill(0);
      aus[0] = f / seiten; aus[5] = f; aus[10] = (fern + nah) / (nah - fern); aus[11] = -1; aus[14] = 2 * fern * nah / (nah - fern); return aus;
    },
    blick(aus, ex, ey, ez, zx, zy, zz, ox, oy, oz) {         // Auge, Ziel, Oben
      let fx = zx - ex, fy = zy - ey, fz = zz - ez, l = Math.hypot(fx, fy, fz); fx /= l; fy /= l; fz /= l;
      let rx = fy * oz - fz * oy, ry = fz * ox - fx * oz, rz = fx * oy - fy * ox; l = Math.hypot(rx, ry, rz) || 1; rx /= l; ry /= l; rz /= l;
      const ux = ry * fz - rz * fy, uy = rz * fx - rx * fz, uz = rx * fy - ry * fx;
      aus[0] = rx; aus[1] = ux; aus[2] = -fx; aus[3] = 0; aus[4] = ry; aus[5] = uy; aus[6] = -fy; aus[7] = 0; aus[8] = rz; aus[9] = uz; aus[10] = -fz; aus[11] = 0;
      aus[12] = -(rx * ex + ry * ey + rz * ez); aus[13] = -(ux * ex + uy * ey + uz * ez); aus[14] = fx * ex + fy * ey + fz * ez; aus[15] = 1; return aus;
    },
    mal(aus, a, b) {
      for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++)
        aus[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
      return aus;
    },
    umkehr(aus, m) {
      const a00 = m[0], a01 = m[1], a02 = m[2], a03 = m[3], a10 = m[4], a11 = m[5], a12 = m[6], a13 = m[7], a20 = m[8], a21 = m[9], a22 = m[10], a23 = m[11], a30 = m[12], a31 = m[13], a32 = m[14], a33 = m[15];
      const b00 = a00 * a11 - a01 * a10, b01 = a00 * a12 - a02 * a10, b02 = a00 * a13 - a03 * a10, b03 = a01 * a12 - a02 * a11, b04 = a01 * a13 - a03 * a11, b05 = a02 * a13 - a03 * a12;
      const b06 = a20 * a31 - a21 * a30, b07 = a20 * a32 - a22 * a30, b08 = a20 * a33 - a23 * a30, b09 = a21 * a32 - a22 * a31, b10 = a21 * a33 - a23 * a31, b11 = a22 * a33 - a23 * a32;
      const d = 1 / (b00 * b11 - b01 * b10 + b02 * b09 + b03 * b08 - b04 * b07 + b05 * b06);
      aus[0] = (a11 * b11 - a12 * b10 + a13 * b09) * d; aus[1] = (a02 * b10 - a01 * b11 - a03 * b09) * d; aus[2] = (a31 * b05 - a32 * b04 + a33 * b03) * d; aus[3] = (a22 * b04 - a21 * b05 - a23 * b03) * d;
      aus[4] = (a12 * b08 - a10 * b11 - a13 * b07) * d; aus[5] = (a00 * b11 - a02 * b08 + a03 * b07) * d; aus[6] = (a32 * b02 - a30 * b05 - a33 * b01) * d; aus[7] = (a20 * b05 - a22 * b02 + a23 * b01) * d;
      aus[8] = (a10 * b10 - a11 * b08 + a13 * b06) * d; aus[9] = (a01 * b08 - a00 * b10 - a03 * b06) * d; aus[10] = (a30 * b04 - a31 * b02 + a33 * b00) * d; aus[11] = (a21 * b02 - a20 * b04 - a23 * b00) * d;
      aus[12] = (a11 * b07 - a10 * b09 - a12 * b06) * d; aus[13] = (a00 * b09 - a01 * b07 + a02 * b06) * d; aus[14] = (a31 * b01 - a30 * b03 - a32 * b00) * d; aus[15] = (a20 * b03 - a21 * b01 + a22 * b00) * d;
      return aus;
    },
    punkt(m, x, y, z, aus) {                                 // Punkt durch die Matrix, mit Division
      const w = m[3] * x + m[7] * y + m[11] * z + m[15];
      aus[0] = (m[0] * x + m[4] * y + m[8] * z + m[12]) / w; aus[1] = (m[1] * x + m[5] * y + m[9] * z + m[13]) / w; aus[2] = (m[2] * x + m[6] * y + m[10] * z + m[14]) / w; aus[3] = w; return aus;
    }
  };

  // ---------- Drehungen als Quaternion [x, y, z, w] ----------
  const Q = {
    achse(aus, x, y, z, w) { const s = Math.sin(w / 2), l = Math.hypot(x, y, z) || 1; aus[0] = x / l * s; aus[1] = y / l * s; aus[2] = z / l * s; aus[3] = Math.cos(w / 2); return aus; },
    mal(aus, a, b) {
      const ax = a[0], ay = a[1], az = a[2], aw = a[3], bx = b[0], by = b[1], bz = b[2], bw = b[3];
      aus[0] = aw * bx + ax * bw + ay * bz - az * by; aus[1] = aw * by - ax * bz + ay * bw + az * bx; aus[2] = aw * bz + ax * by - ay * bx + az * bw; aus[3] = aw * bw - ax * bx - ay * by - az * bz; return aus;
    },
    // q um die Drehgeschwindigkeit (wx, wy, wz) weiterdrehen
    weiter(q, wx, wy, wz, dt) {
      const h = dt * 0.5, x = q[0], y = q[1], z = q[2], w = q[3];
      q[0] = x + h * (wx * w + wy * z - wz * y); q[1] = y + h * (wy * w + wz * x - wx * z); q[2] = z + h * (wz * w + wx * y - wy * x); q[3] = w - h * (wx * x + wy * y + wz * z);
      const l = 1 / Math.sqrt(q[0] * q[0] + q[1] * q[1] + q[2] * q[2] + q[3] * q[3]); q[0] *= l; q[1] *= l; q[2] *= l; q[3] *= l; return q;
    },
    // Lage eines Flugkörpers: Kurs a (um z), Rollen um die Längsachse, Nicken um die Querachse
    lage(aus, a, roll, nick) {
      const cz = Math.cos(a / 2), sz = Math.sin(a / 2), cx = Math.cos((roll || 0) / 2), sx = Math.sin((roll || 0) / 2), cy = Math.cos((nick || 0) / 2), sy = Math.sin((nick || 0) / 2);
      const x = sx * cy, y = cx * sy, z = -sx * sy, w = cx * cy;      // erst rollen, dann nicken, dann auf Kurs drehen
      aus[0] = cz * x - sz * y; aus[1] = cz * y + sz * x; aus[2] = cz * z + sz * w; aus[3] = cz * w - sz * z; return aus;
    },
    zufall(aus) { return Q.achse(aus, zuf(-1, 1), zuf(-1, 1), zuf(-1, 1), zuf(0, TAU)); },
    dreh(q, x, y, z, aus) {
      const qx = q[0], qy = q[1], qz = q[2], qw = q[3], tx = 2 * (qy * z - qz * y), ty = 2 * (qz * x - qx * z), tz = 2 * (qx * y - qy * x);
      aus[0] = x + qw * tx + qy * tz - qz * ty; aus[1] = y + qw * ty + qz * tx - qx * tz; aus[2] = z + qw * tz + qx * ty - qy * tx; return aus;
    }
  };

  const FERN = 2600;                                         // so lang wird ein Strahl gezeichnet: immer bis hinter den Bildrand
  Object.assign(A, { TAU, FERN, klemme, misch, sanft, winkelDiff, annaeh, folge, zuf, ganz, wahl, rausch3, M, Q });
})(window.AST);
