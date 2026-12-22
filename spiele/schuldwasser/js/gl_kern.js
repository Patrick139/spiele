// gl_kern.js — Grundlage der 3D-Darstellung (WebGL2, ohne fremde Bibliothek): Matrizen, Programme, Netze, Puffer.
// Stammt aus „Der Zehnte“ (spiele/dungeon/js/gl_kern.js) und ist hier erweitert: Wind je Ecke, viele Stücke in einem Aufruf.
// Alles hängt am Objekt G3. Einheiten: 1 = ein Meter. x = Osten, y = oben, z = Süden.
"use strict";
var G3 = { gl: null, ok: false, fehler: "" };

(function () {
  // ---- Matrizen (spaltenweise, Float32Array 16) ------------------------------------------
  const M = G3.M = {
    neu() { const m = new Float32Array(16); m[0] = m[5] = m[10] = m[15] = 1; return m; },
    eins(m) { m.fill(0); m[0] = m[5] = m[10] = m[15] = 1; return m; },
    mal(z, a, b) {                                      // z = a * b (z darf nicht a oder b sein)
      for (let s = 0; s < 4; s++) {
        const b0 = b[s * 4], b1 = b[s * 4 + 1], b2 = b[s * 4 + 2], b3 = b[s * 4 + 3];
        for (let r = 0; r < 4; r++) z[s * 4 + r] = a[r] * b0 + a[4 + r] * b1 + a[8 + r] * b2 + a[12 + r] * b3;
      }
      return z;
    },
    schiebe(m, x, y, zz) {                              // m = m * T
      for (let r = 0; r < 4; r++) m[12 + r] += m[r] * x + m[4 + r] * y + m[8 + r] * zz;
      return m;
    },
    drehX(m, w) { if (!w) return m; const c = Math.cos(w), s = Math.sin(w); for (let r = 0; r < 4; r++) { const a = m[4 + r], b = m[8 + r]; m[4 + r] = a * c + b * s; m[8 + r] = b * c - a * s; } return m; },
    drehY(m, w) { if (!w) return m; const c = Math.cos(w), s = Math.sin(w); for (let r = 0; r < 4; r++) { const a = m[r], b = m[8 + r]; m[r] = a * c - b * s; m[8 + r] = a * s + b * c; } return m; },
    drehZ(m, w) { if (!w) return m; const c = Math.cos(w), s = Math.sin(w); for (let r = 0; r < 4; r++) { const a = m[r], b = m[4 + r]; m[r] = a * c + b * s; m[4 + r] = b * c - a * s; } return m; },
    mass(m, x, y, zz) { for (let r = 0; r < 4; r++) { m[r] *= x; m[4 + r] *= y; m[8 + r] *= zz; } return m; },
    persp(m, fov, seiten, nah, fern) {
      const f = 1 / Math.tan(fov / 2); m.fill(0); m[0] = f / seiten; m[5] = f; m[10] = (fern + nah) / (nah - fern); m[11] = -1; m[14] = 2 * fern * nah / (nah - fern); return m;
    },
    ortho(m, b, h, nah, fern) { m.fill(0); m[0] = 1 / b; m[5] = 1 / h; m[10] = -2 / (fern - nah); m[14] = -(fern + nah) / (fern - nah); m[15] = 1; return m; },
    blick(m, a, z, o) {                                 // Kamera bei a schaut nach z, o = oben
      let fx = z[0] - a[0], fy = z[1] - a[1], fz = z[2] - a[2]; let l = 1 / Math.hypot(fx, fy, fz); fx *= l; fy *= l; fz *= l;
      let sx = fy * o[2] - fz * o[1], sy = fz * o[0] - fx * o[2], sz = fx * o[1] - fy * o[0]; l = 1 / Math.hypot(sx, sy, sz); sx *= l; sy *= l; sz *= l;
      const ux = sy * fz - sz * fy, uy = sz * fx - sx * fz, uz = sx * fy - sy * fx;
      m[0] = sx; m[1] = ux; m[2] = -fx; m[3] = 0; m[4] = sy; m[5] = uy; m[6] = -fy; m[7] = 0; m[8] = sz; m[9] = uz; m[10] = -fz; m[11] = 0;
      m[12] = -(sx * a[0] + sy * a[1] + sz * a[2]); m[13] = -(ux * a[0] + uy * a[1] + uz * a[2]); m[14] = fx * a[0] + fy * a[1] + fz * a[2]; m[15] = 1; return m;
    },
    punkt(m, x, y, zz) { const w = m[3] * x + m[7] * y + m[11] * zz + m[15]; return [(m[0] * x + m[4] * y + m[8] * zz + m[12]) / w, (m[1] * x + m[5] * y + m[9] * zz + m[13]) / w, (m[2] * x + m[6] * y + m[10] * zz + m[14]) / w, w]; }
  };

  // ---- Farben: "#rrggbb" oder [r,g,b] (0..255) ----------------------------------------------
  const fTab = {};
  G3.farbe = function (c) {
    if (typeof c !== "string") return c;
    return fTab[c] || (fTab[c] = [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)]);
  };

  // ---- Programme ---------------------------------------------------------------------------------
  G3.programm = function (vs, fs, name) {
    const gl = G3.gl, p = gl.createProgram();
    for (const [art, text] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
      const s = gl.createShader(art);
      gl.shaderSource(s, "#version 300 es\nprecision highp float;\nprecision highp int;\nprecision highp sampler2DArray;\n" + text); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error("Shader " + name + ": " + gl.getShaderInfoLog(s));
      gl.attachShader(p, s);
    }
    ["aPos", "aNor", "aFar", "aMat", "aI0", "aI1", "aI2", "aI3"].forEach((n, i) => gl.bindAttribLocation(p, i, n));
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error("Programm " + name + ": " + gl.getProgramInfoLog(p));
    const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i), k = a.name.replace("[0]", ""); u[k] = gl.getUniformLocation(p, a.name); }
    return { p: p, u: u };
  };

  // ---- Netz: sammelt Ecken und Dreiecke; Ecke = Ort, Normale, Farbe, (Knochen, Lage, Glanz, Leuchten) ----------
  // o (Aussehen): { f: Farbe, l: Texturlage, g: Glanz 0..1, e: Leuchten 0..1, k: Knochen, s: Helligkeit, w: Wind 0..1 (wie stark die Ecke im Wind schwankt) }
  G3.Netz = function () { this.p = []; this.n = []; this.c = []; this.m = []; this.i = []; this.t = null; this.std = {}; };
  const N = G3.Netz.prototype;
  N.ecke = function (x, y, z, nx, ny, nz, o) {
    const t = this.t;
    if (t) {
      const X = t[0] * x + t[4] * y + t[8] * z + t[12], Y = t[1] * x + t[5] * y + t[9] * z + t[13], Z = t[2] * x + t[6] * y + t[10] * z + t[14];
      const A = t[0] * nx + t[4] * ny + t[8] * nz, B = t[1] * nx + t[5] * ny + t[9] * nz, C = t[2] * nx + t[6] * ny + t[10] * nz, l = 1 / (Math.hypot(A, B, C) || 1);
      x = X; y = Y; z = Z; nx = A * l; ny = B * l; nz = C * l;
    }
    const f = G3.farbe(o.f || "#ffffff"), s = o.s === undefined ? 1 : o.s;
    this.p.push(x, y, z); this.n.push(nx, ny, nz); this.c.push(Math.min(255, f[0] * s), Math.min(255, f[1] * s), Math.min(255, f[2] * s), Math.round((o.w || 0) * 255));
    this.m.push(o.k === undefined ? (this.std.k || 0) : o.k, o.l || 0, Math.round((o.g || 0) * 255), Math.round((o.e || 0) * 255));
    return this.p.length / 3 - 1;
  };
  N.flaeche = function (a, b, c, d, o) {                 // Viereck a b c d gegen den Uhrzeigersinn (von aussen gesehen)
    const ux = c[0] - a[0], uy = c[1] - a[1], uz = c[2] - a[2], vx = d[0] - b[0], vy = d[1] - b[1], vz = d[2] - b[2];     // Diagonalen: geht auch, wenn zwei Ecken zusammenfallen
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    const l = 1 / (Math.hypot(nx, ny, nz) || 1); nx *= l; ny *= l; nz *= l;
    const e = this.ecke(a[0], a[1], a[2], nx, ny, nz, o); this.ecke(b[0], b[1], b[2], nx, ny, nz, o); this.ecke(c[0], c[1], c[2], nx, ny, nz, o); this.ecke(d[0], d[1], d[2], nx, ny, nz, o);
    this.i.push(e, e + 1, e + 2, e, e + 2, e + 3);
  };
  N.dreieck = function (a, b, c, o) { this.flaeche(a, b, c, c, o); this.i.length -= 3; };
  N.kasten = function (x0, y0, z0, x1, y1, z1, o, ohne) {  // ohne: Seiten weglassen, z. B. "u" (unten), "h" (hinten = -z)
    ohne = ohne || "";
    if (ohne.indexOf("o") < 0) this.flaeche([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], o);
    if (ohne.indexOf("u") < 0) this.flaeche([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], o);
    if (ohne.indexOf("v") < 0) this.flaeche([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], o);
    if (ohne.indexOf("h") < 0) this.flaeche([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], o);
    if (ohne.indexOf("r") < 0) this.flaeche([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], o);
    if (ohne.indexOf("l") < 0) this.flaeche([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], o);
  };
  // Kasten um die Mitte, mit Drehung um y
  N.block = function (x, y, z, b, h, t, o, wy, wx, wz) {
    const alt = this.t, m = alt ? new Float32Array(alt) : M.neu(); M.schiebe(m, x, y, z); M.drehY(m, wy || 0); M.drehX(m, wx || 0); M.drehZ(m, wz || 0);
    this.t = m; this.kasten(-b / 2, -h / 2, -t / 2, b / 2, h / 2, t / 2, o); this.t = alt;
  };
  N.mit = function (fn, vor) { const alt = this.t, m = alt ? new Float32Array(alt) : M.neu(); vor(m); this.t = m; fn(this); this.t = alt; };
  // Drehkörper um die Achse a->b: ringe = [[t, radius] ...] mit t = 0..1 entlang der Achse; rx/rz: Stauchung quer
  N.rohr = function (a, b, ringe, seg, o, stauch) {
    let ax = b[0] - a[0], ay = b[1] - a[1], az = b[2] - a[2]; const L = Math.hypot(ax, ay, az) || 1e-6; ax /= L; ay /= L; az /= L;
    let ux, uy, uz; if (Math.abs(ay) < 0.9) { ux = az; uy = 0; uz = -ax; } else { ux = 1; uy = 0; uz = 0; const d = ax; ux -= d * ax; uy -= d * ay; uz -= d * az; }
    let l = 1 / Math.hypot(ux, uy, uz); ux *= l; uy *= l; uz *= l;
    const vx = ay * uz - az * uy, vy = az * ux - ax * uz, vz = ax * uy - ay * ux, s1 = stauch ? stauch[0] : 1, s2 = stauch ? stauch[1] : 1, erst = this.p.length / 3;
    for (let r = 0; r < ringe.length; r++) {
      const R = ringe[r], v = ringe[Math.max(0, r - 1)], n = ringe[Math.min(ringe.length - 1, r + 1)];
      let dt = (n[0] - v[0]) * L, dr = (n[1] - v[1]) * (s1 + s2) / 2; if (dt === 0 && dr === 0) dt = 1; const nl = 1 / Math.hypot(dt, dr), nr = dt * nl, na = -dr * nl, oo = R[2] ? Object.assign({}, o, R[2]) : o;
      for (let k = 0; k <= seg; k++) {
        const w = k / seg * 6.2831853, c = Math.cos(w), s = Math.sin(w), q = R[1];
        const px = a[0] + ax * L * R[0] + (ux * c * s1 + vx * s * s2) * q, py = a[1] + ay * L * R[0] + (uy * c * s1 + vy * s * s2) * q, pz = a[2] + az * L * R[0] + (uz * c * s1 + vz * s * s2) * q;
        const cx = c / s1, cs = s / s2, nn = 1 / Math.hypot(cx, cs);
        this.ecke(px, py, pz, (ux * cx + vx * cs) * nn * nr + ax * na, (uy * cx + vy * cs) * nn * nr + ay * na, (uz * cx + vz * cs) * nn * nr + az * na, oo);
      }
    }
    // Umlaufsinn: u x v = Achse, also zeigt (k, k+1, nächster Ring) nach aussen
    for (let r = 0; r < ringe.length - 1; r++) for (let k = 0; k < seg; k++) {
      const e = erst + r * (seg + 1) + k, f = e + seg + 1; this.i.push(e, e + 1, f + 1, e, f + 1, f);
    }
  };
  N.kapsel = function (a, b, r0, r1, seg, o, stauch) {
    const L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) || 1e-6, e0 = r0 / L, e1 = r1 / L;
    this.rohr(a, b, [[-e0, 0], [-e0 * 0.86, r0 * 0.5], [-e0 * 0.5, r0 * 0.86], [0, r0], [1, r1], [1 + e1 * 0.5, r1 * 0.86], [1 + e1 * 0.86, r1 * 0.5], [1 + e1, 0]], seg || 8, o, stauch);
  };
  N.kugel = function (x, y, z, rx, ry, rz, o, seg, von, bis) { // Ellipsoid; von/bis: Ausschnitt in der Höhe -1..1
    const ringe = [], n = Math.max(4, Math.round((seg || 10) * 0.7)), w0 = Math.asin(von === undefined ? -1 : von), w1 = Math.asin(bis === undefined ? 1 : bis);
    for (let i = 0; i <= n; i++) { const w = w0 + (w1 - w0) * i / n; ringe.push([(Math.sin(w) + 1) / 2, Math.max(0, Math.cos(w))]); }
    this.rohr([x, y - ry, z], [x, y + ry, z], ringe, seg || 10, o, [rx, rz]);
  };
  N.tuch = function (nx, ny, fn, o, beide) {              // Gitterflaeche: fn(u, v) -> [x, y, z, Knochen?]; beide = Rückseite auch
    for (let seite = 0; seite < (beide ? 2 : 1); seite++) {
      const erst = this.p.length / 3, e = 0.02;
      for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) {
        const u = i / nx, v = j / ny, p = fn(u, v), a = fn(Math.min(1, u + e), v), b = fn(Math.max(0, u - e), v), c = fn(u, Math.min(1, v + e)), d = fn(u, Math.max(0, v - e));
        const tx = a[0] - b[0], ty = a[1] - b[1], tz = a[2] - b[2], sx = c[0] - d[0], sy = c[1] - d[1], sz = c[2] - d[2];
        let x = ty * sz - tz * sy, y = tz * sx - tx * sz, z = tx * sy - ty * sx; const l = (seite ? -1 : 1) / (Math.hypot(x, y, z) || 1);
        const oo = Object.assign({}, o); if (p[3] !== undefined) oo.k = p[3]; if (seite) oo.s = (o.s || 1) * 0.7; else if (p[4] !== undefined) oo.s = p[4];
        this.ecke(p[0], p[1], p[2], x * l, y * l, z * l, oo);
      }
      for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const q = erst + j * (nx + 1) + i, r = q + nx + 1; if (seite) this.i.push(q, r + 1, q + 1, q, r, r + 1); else this.i.push(q, q + 1, r + 1, q, r + 1, r); }
    }
  };
  // Auf die Grafikkarte: ein gemischter Puffer mit 24 Byte je Ecke
  N.fertig = function () {
    const gl = G3.gl, n = this.p.length / 3, buf = new ArrayBuffer(n * 24), f = new Float32Array(buf), b = new Int8Array(buf), u = new Uint8Array(buf);
    let r2 = 0;
    for (let i = 0; i < n; i++) {
      f[i * 6] = this.p[i * 3]; f[i * 6 + 1] = this.p[i * 3 + 1]; f[i * 6 + 2] = this.p[i * 3 + 2];
      b[i * 24 + 12] = this.n[i * 3] * 127; b[i * 24 + 13] = this.n[i * 3 + 1] * 127; b[i * 24 + 14] = this.n[i * 3 + 2] * 127;
      for (let k = 0; k < 4; k++) u[i * 24 + 16 + k] = this.c[i * 4 + k];
      for (let k = 0; k < 4; k++) u[i * 24 + 20 + k] = this.m[i * 4 + k];
      r2 = Math.max(r2, this.p[i * 3] * this.p[i * 3] + this.p[i * 3 + 2] * this.p[i * 3 + 2]);
    }
    const va = gl.createVertexArray(); gl.bindVertexArray(va);
    const vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, buf, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 24, 0);
    gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.BYTE, true, 24, 12);
    gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 4, gl.UNSIGNED_BYTE, true, 24, 16);
    gl.enableVertexAttribArray(3); gl.vertexAttribPointer(3, 4, gl.UNSIGNED_BYTE, false, 24, 20);
    const gross = n > 65535, ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, gross ? new Uint32Array(this.i) : new Uint16Array(this.i), gl.STATIC_DRAW);
    gl.bindVertexArray(null);
    return { va: va, vb: vb, ib: ib, n: this.i.length, typ: gross ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT, r: Math.sqrt(r2), ecken: n };
  };
  G3.weg = function (m) { if (!m) return; const gl = G3.gl; gl.deleteVertexArray(m.va); gl.deleteBuffer(m.vb); gl.deleteBuffer(m.ib); };
  G3.male = function (m) { const gl = G3.gl; gl.bindVertexArray(m.va); gl.drawElements(gl.TRIANGLES, m.n, m.typ, 0); G3.zaehler++; G3.dreiecke += m.n / 3; };
  // Viele gleiche Stücke (Bäume, Gras, Schilf): G3.viele(netz, daten, felder) hängt einen zweiten Puffer mit je felder*4 Zahlen je Stück an
  // (aI0, aI1 ... im Programm); G3.maleViele zeichnet davon n Stücke ab dem Stück von.
  G3.viele = function (m, daten, felder) {
    const gl = G3.gl, va = gl.createVertexArray(), b = gl.createBuffer(); gl.bindVertexArray(va); gl.bindBuffer(gl.ARRAY_BUFFER, m.vb);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 24, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.BYTE, true, 24, 12);
    gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 4, gl.UNSIGNED_BYTE, true, 24, 16); gl.enableVertexAttribArray(3); gl.vertexAttribPointer(3, 4, gl.UNSIGNED_BYTE, false, 24, 20);
    gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, daten, gl.DYNAMIC_DRAW); const st = felder * 16;
    for (let i = 0; i < felder; i++) { gl.enableVertexAttribArray(4 + i); gl.vertexAttribPointer(4 + i, 4, gl.FLOAT, false, st, i * 16); gl.vertexAttribDivisor(4 + i, 1); }
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.ib); gl.bindVertexArray(null); return { va: va, b: b, netz: m, felder: felder, n: daten.length / (felder * 4) };
  };
  G3.maleViele = function (v, n, von) {
    if (!n) return; const gl = G3.gl; gl.bindVertexArray(v.va);
    if (von) { gl.bindBuffer(gl.ARRAY_BUFFER, v.b); for (let i = 0; i < v.felder; i++) gl.vertexAttribPointer(4 + i, 4, gl.FLOAT, false, v.felder * 16, i * 16 + von * v.felder * 16); }
    gl.drawElementsInstanced(gl.TRIANGLES, v.netz.n, v.netz.typ, 0, n); G3.zaehler++; G3.dreiecke += v.netz.n / 3 * n;
    if (von) for (let i = 0; i < v.felder; i++) gl.vertexAttribPointer(4 + i, 4, gl.FLOAT, false, v.felder * 16, i * 16);
  };

  // ---- Texturen und Zeichenziele -----------------------------------------------------------------
  G3.textur = function (b, h, o) {                       // o: { innen, format, typ, daten, linear, rand }
    const gl = G3.gl, t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.texImage2D(gl.TEXTURE_2D, 0, o.innen, b, h, 0, o.format, o.typ, o.daten || null);
    const f = o.linear === false ? gl.NEAREST : gl.LINEAR, r = o.rand || gl.CLAMP_TO_EDGE;
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, f); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, f);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, o.randS || r); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, r);
    return t;
  };
  G3.binde = function (platz, tex, art) { const gl = G3.gl; gl.activeTexture(gl.TEXTURE0 + platz); gl.bindTexture(art || gl.TEXTURE_2D, tex); };

  G3.starte = function (cv) {
    let gl = null;
    try { gl = cv.getContext("webgl2", { antialias: false, alpha: false, depth: false, stencil: false, powerPreference: "high-performance" }); } catch (e) {}
    if (!gl) { G3.fehler = "Kein WebGL2"; return false; }
    G3.gl = gl;
    G3.hdr = !!gl.getExtension("EXT_color_buffer_float") || !!gl.getExtension("EXT_color_buffer_half_float");
    G3.aniso = gl.getExtension("EXT_texture_filter_anisotropic");
    G3.zaehler = 0; G3.dreiecke = 0;
    return true;
  };
})();
