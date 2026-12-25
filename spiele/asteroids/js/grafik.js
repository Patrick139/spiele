// grafik.js — zeichnet ein Bild aus Listen. Das Spiel füllt die Listen in jedem Bild neu (brocken, technik, blase, bild, strich, licht),
// ende() schickt sie zur Grafikkarte: Himmel, Planeten, ferne Brocken, Schatten, Brocken, Technik, Leuchten, danach die Nachbearbeitung.
// Alle Orte sind Weltorte; abgezogen wird der Bezugspunkt der Kamera, damit auch weit draußen nichts zittert.
// Ohne WebGL2 übernimmt grafik2d.js mit denselben Funktionen.
"use strict";
(function (A) {
  const { M, klemme } = A, FELDER = 16;
  let gl = null, cv = null;
  const G = A.Grafik = {
    art: "3d", b: 0, h: 0, feldB: 1200, feldH: 800, zeit: 0, guete: 2, aufloesung: 1, hdr: true, lichterMax: 8,
    kam: { x: 0, y: 0, auge: [0, 0, 1000], rechts: [1, 0, 0], hoch: [0, 1, 0] },
    himmel: { dreh: 0, staerke: 0.42, grund: [0.002, 0.003, 0.007], sonne: [0.58, 0.52, 0.63], sonnenton: [1.75, 1.56, 1.34], oben: [0.045, 0.062, 0.1], unten: [0.012, 0.01, 0.024], ferne: [0.01, 0.015, 0.03], sonnenort: [900, 500], tiefen: [0, 0.004, 0.012], hoehen: [1.02, 1, 0.97] },
    nach: { rot: 0, weiss: 0, saum: 0, belichtung: 1, grau: 0, schein: 0.85, schwelle: 0.9 }, schnitt: null, loch: null, werft: 0, versatz: null, himmelH: 0
  };
  const vp = new Float32Array(16), pm = new Float32Array(16), vm = new Float32Array(16), im = new Float32Array(16), t4 = [0, 0, 0, 0];
  let ox = 0, oy = 0;                                        // Bezugspunkt

  // ---------- Hilfen für WebGL ----------
  function programm(vs, fs, name) {
    const zusatz = "#define LICHTER " + G.lichterMax + "\n", mach = (art, q) => {
      const s = gl.createShader(art); gl.shaderSource(s, q.replace("precision highp int;\n", "precision highp int;\n" + zusatz)); gl.compileShader(s);
      return s;
    };
    const p = gl.createProgram(), v = mach(gl.VERTEX_SHADER, vs), f = mach(gl.FRAGMENT_SHADER, fs);
    gl.attachShader(p, v); gl.attachShader(p, f); gl.linkProgram(p);
    return { p, v, f, name, orte: new Map(), fertig: false };
  }
  function pruefen(P) {
    if (P.fertig) return P;
    if (!gl.getProgramParameter(P.p, gl.LINK_STATUS)) throw new Error("Shader „" + P.name + "“: " + (gl.getShaderInfoLog(P.v) || "") + (gl.getShaderInfoLog(P.f) || "") + (gl.getProgramInfoLog(P.p) || ""));
    gl.deleteShader(P.v); gl.deleteShader(P.f); P.fertig = true; return P;
  }
  const nimm = P => { pruefen(P); gl.useProgram(P.p); return P; };
  const ort = (P, n) => { let o = P.orte.get(n); if (o === undefined) { o = gl.getUniformLocation(P.p, n); P.orte.set(n, o); } return o; };
  const u1 = (P, n, x) => gl.uniform1f(ort(P, n), x), u2 = (P, n, x, y) => gl.uniform2f(ort(P, n), x, y), u3 = (P, n, v) => gl.uniform3f(ort(P, n), v[0], v[1], v[2]), u4 = (P, n, a, b, c, d) => gl.uniform4f(ort(P, n), a, b, c, d);
  const bildAn = (P, n, t, platz) => { gl.activeTexture(gl.TEXTURE0 + platz); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(ort(P, n), platz); };

  // ---------- Netze ----------
  const netze = {}; let P = {};
  function instanzen(vao, puffer, felder, stellen) {
    gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, puffer);
    stellen.forEach((s, k) => { gl.enableVertexAttribArray(s); gl.vertexAttribPointer(s, 4, gl.FLOAT, false, felder * 4, k * 16); gl.vertexAttribDivisor(s, 1); });
  }
  function netzAnlegen(name, form, prog, wie) {              // wie: Name eines Netzes, dessen Ecken mitbenutzt werden (eigene Instanzenliste)
    const alt = netze[name], N = { name, prog, n: 0, kap: 32, daten: new Float32Array(32 * FELDER), vao: gl.createVertexArray(), inst: gl.createBuffer() };
    gl.bindVertexArray(N.vao);
    if (wie) { N.vbo = netze[wie].vbo; N.ibo = netze[wie].ibo; N.anzahl = netze[wie].anzahl; N.typ = netze[wie].typ; N.felder = netze[wie].felder; }
    else {
      N.vbo = gl.createBuffer(); N.ibo = gl.createBuffer(); N.anzahl = form.i.length; N.typ = form.i.BYTES_PER_ELEMENT === 4 ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT; N.felder = form.felder;
      gl.bindBuffer(gl.ARRAY_BUFFER, N.vbo); gl.bufferData(gl.ARRAY_BUFFER, form.d, gl.STATIC_DRAW);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, N.ibo); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, form.i, gl.STATIC_DRAW);
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, N.vbo); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, N.ibo);
    const s = N.felder * 4, an = (o, z, ab) => { gl.enableVertexAttribArray(o); gl.vertexAttribPointer(o, z, gl.FLOAT, false, s, ab * 4); };
    an(0, 3, 0); an(1, 3, 3); if (N.felder === 7) an(2, 1, 6); else { an(2, 3, 6); an(7, 4, 9); }
    instanzen(N.vao, N.inst, FELDER, [3, 4, 5, 6]); gl.bindVertexArray(null);
    if (alt) { gl.deleteVertexArray(alt.vao); gl.deleteBuffer(alt.inst); if (!wie) { gl.deleteBuffer(alt.vbo); gl.deleteBuffer(alt.ibo); } }
    netze[name] = N; return N;
  }
  // Ungültige Zahlen (NaN, unendlich) gar nicht erst zeichnen: Nur bei gültigen ist p - p gleich 0. G.faul zählt sie für die Prüfungen.
  G.faul = 0; const gibtsNicht = p => { if (p - p === 0) return false; G.faul++; return true; };
  function eintrag(N) {
    if (N.n === N.kap) { const d = new Float32Array(N.kap * 2 * FELDER); d.set(N.daten); N.daten = d; N.kap *= 2; }
    return N.n++ * FELDER;
  }
  function eintragen(name, x, y, z, g, q, a, b, c, d, r1, g1, b1, w) {
    const N = netze[name], p = x + y + z + g + q[0] + q[1] + q[2] + q[3] + a + b + c + d + r1 + g1 + b1 + w; if (!N || gibtsNicht(p)) return; const k = eintrag(N), f = N.daten;
    f[k] = x - ox; f[k + 1] = y - oy; f[k + 2] = z; f[k + 3] = g; f[k + 4] = q[0]; f[k + 5] = q[1]; f[k + 6] = q[2]; f[k + 7] = q[3];
    f[k + 8] = a; f[k + 9] = b; f[k + 10] = c; f[k + 11] = d; f[k + 12] = r1; f[k + 13] = g1; f[k + 14] = b1; f[k + 15] = w;
  }
  // name: Form (fels0…, splitter0…, fern0…); art: Gesteinssorte; schaden 0..1; dunst 0..1
  G.brocken = (name, x, y, z, g, q, art, blitz, schaden, saat, r, gr, b, dunst) => eintragen(name, x, y, z, g, q, art, blitz, schaden, saat, r, gr, b, dunst || 0);
  G.technik = (name, x, y, z, g, q, schub, blitz, weg, leucht, r, gr, b, dunst) => eintragen(name, x, y, z, g, q, schub, blitz, weg, leucht, r, gr, b, dunst || 0);
  G.blase = (x, y, z, g, q, staerke, treffer, winkel, zeit, r, gr, b) => eintragen("blase", x, y, z, g, q, staerke, treffer, winkel, zeit, r, gr, b, 0);
  G.planet = (x, y, z, g, q, art, dunst, hell) => { const h = hell === undefined ? 1 : hell; eintragen("planet", x, y, z, g, q, art, 0, 0, 0, h, h, h, dunst || 0); };
  G.hatNetz = n => !!netze[n];

  // ---------- Bildchen und Striche ----------
  function liste(max) { return { d: new Float32Array(max * 12), n: 0, max }; }
  const vorn = liste(9000), hinten = liste(700), striche = liste(5000), stricheH = liste(400);
  function rein(L, a, b, c, d, e, f, g, h, i, j, k, l) {
    const p = a + b + c + d + e + f + g + h + i + j + k + l; if (L.n >= L.max || gibtsNicht(p)) return; const o = L.n++ * 12, x = L.d;
    x[o] = a; x[o + 1] = b; x[o + 2] = c; x[o + 3] = d; x[o + 4] = e; x[o + 5] = f; x[o + 6] = g; x[o + 7] = h; x[o + 8] = i; x[o + 9] = j; x[o + 10] = k; x[o + 11] = l;
  }
  // Sorten: 0 Glühen, 1 Funke (gestreckt), 2 Rauch, 3 Ring, 4 Stern, 5 Scheibe, 6 weicher Fleck, 7 Feuerballen (deck = Alter); sonst deck = 0 leuchtet, 1 deckt ab
  G.bild = (x, y, z, g, r, gr, b, deck, sorte, dreh, streck, saat) => rein(vorn, x - ox, y - oy, z, g, r, gr, b, deck, sorte, dreh || 0, streck || 1, saat || 0);
  G.bildHinten = (x, y, z, g, r, gr, b, deck, sorte, dreh, streck, saat) => rein(hinten, x - ox, y - oy, z, g, r, gr, b, deck, sorte, dreh || 0, streck || 1, saat || 0);
  G.strich = (x1, y1, z1, x2, y2, z2, breite, schein, r, g, b, spitz) => rein(striche, x1 - ox, y1 - oy, z1, breite, x2 - ox, y2 - oy, z2, schein, r, g, b, spitz === undefined ? 1 : spitz);
  G.strichHinten = (x1, y1, z1, x2, y2, z2, breite, schein, r, g, b, spitz) => rein(stricheH, x1 - ox, y1 - oy, z1, breite, x2 - ox, y2 - oy, z2, schein, r, g, b, spitz === undefined ? 1 : spitz);

  // ---------- Lichter ----------
  const lichter = []; let lichterN = 0;
  for (let i = 0; i < 96; i++) lichter.push({ x: 0, y: 0, z: 0, w: 0, r: 0, g: 0, b: 0, k: 0 });
  G.licht = (x, y, z, weite, r, g, b) => {
    const p = x + y + z + weite + r + g + b; if (lichterN >= lichter.length || gibtsNicht(p)) return; const l = lichter[lichterN++], dx = x - G.kam.x, dy = y - G.kam.y;
    l.x = x - ox; l.y = y - oy; l.z = z; l.w = weite; l.r = r; l.g = g; l.b = b; l.k = (r + g + b) * weite / (1 + Math.max(0, Math.hypot(dx, dy) - G.feldB * 0.35) * 0.02);
  };

  // ---------- Kamera ----------
  G.kameraOben = (x, y, feldH, neigung, roll, stossX, stossY) => {          // Blick auf die Spielebene
    ox = x; oy = y; const fov = 0.62, dist = feldH / 2 / Math.tan(fov / 2), s = Math.sin(neigung), c = Math.cos(neigung), sx = stossX || 0, sy = stossY || 0;
    G.feldH = feldH; G.feldB = feldH * G.b / G.h; G.kam.x = x; G.kam.y = y;
    setze(sx, sy - s * dist, c * dist, sx, sy, 0, Math.sin(roll || 0), Math.cos(roll || 0), 0, fov, 40, 14000);
  };
  G.kameraFrei = (e, z, o, fov, bx, by) => {                               // freie Kamera; bx, by = Bezugspunkt
    ox = bx || 0; oy = by || 0; G.kam.x = ox; G.kam.y = oy; const d = Math.hypot(e[0] - z[0], e[1] - z[1], e[2] - z[2]);
    G.feldH = 2 * d * Math.tan(fov / 2); G.feldB = G.feldH * G.b / G.h; setze(e[0] - ox, e[1] - oy, e[2], z[0] - ox, z[1] - oy, z[2], o[0], o[1], o[2], fov, 1, 14000);
  };
  function setze(ex, ey, ez, zx, zy, zz, hx, hy, hz, fov, nah, fern) {
    M.perspektive(pm, fov, G.b / G.h, nah, fern); if (G.versatz) { pm[8] = -G.versatz[0]; pm[9] = -G.versatz[1]; } M.blick(vm, ex, ey, ez, zx, zy, zz, hx, hy, hz); M.mal(vp, pm, vm); M.umkehr(im, vp);
    G.kam.auge = [ex, ey, ez]; G.kam.rechts = [vm[0], vm[4], vm[8]]; G.kam.hoch = [vm[1], vm[5], vm[9]];
  }
  // Bildschirmort (0..1, y nach unten) -> Weltort in der Ebene z = 0; und umgekehrt (aus[3] < 0: hinter der Kamera)
  G.zuWelt = (u, v, aus) => {
    M.punkt(im, u * 2 - 1, 1 - v * 2, -1, t4); const ax = t4[0], ay = t4[1], az = t4[2]; M.punkt(im, u * 2 - 1, 1 - v * 2, 1, t4);
    const k = az / (az - t4[2]); aus.x = ax + (t4[0] - ax) * k + ox; aus.y = ay + (t4[1] - ay) * k + oy; return aus;
  };
  G.zuBild = (x, y, z, aus) => { M.punkt(vp, x - ox, y - oy, z, t4); aus.u = t4[0] * 0.5 + 0.5; aus.v = 0.5 - t4[1] * 0.5; aus.w = t4[3]; return aus; };

  // ---------- Druckwellen (verbiegen das Bild, laufen von selbst weiter) ----------
  const wellen = [];
  G.druckwelle = (x, y, kraft, tempo, weite) => { if (wellen.length > 7) wellen.shift(); wellen.push({ x, y, r: 10, k: kraft, v: tempo || 900, w: weite || 420 }); };
  G.wellenWeg = () => { wellen.length = 0; };

  // ---------- Zwischenbilder ----------
  let szene = null, leiter = [], vollVao = null, texRausch = null, texNebel = null, sternVao = null, sternN = 420, bildVao = null, bildPuffer = null, strichVao = null, strichPuffer = null, roehrVao = null, roehrN = 0, format = null;
  function textur(b, h, f, filter, rand) {
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, f.i, b, h, 0, f.f, f.t, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter || gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, rand || gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, rand || gl.CLAMP_TO_EDGE); return t;
  }
  function ziel(b, h, f, proben, tiefe) {
    const z = { b, h, tex: textur(b, h, f), fbo: gl.createFramebuffer() }; gl.bindFramebuffer(gl.FRAMEBUFFER, z.fbo); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, z.tex, 0);
    if (tiefe) {
      z.db = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, z.db);
      if (proben > 1) {
        z.ms = gl.createFramebuffer(); z.cb = gl.createRenderbuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, z.ms);
        gl.renderbufferStorageMultisample(gl.RENDERBUFFER, proben, gl.DEPTH_COMPONENT24, b, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, z.db);
        gl.bindRenderbuffer(gl.RENDERBUFFER, z.cb); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, proben, f.i, b, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, z.cb);
        if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) { loesche(z); return ziel(b, h, f, 0, tiefe); }
      } else { gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, b, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, z.db); }
    }
    return z;
  }
  function loesche(z) { if (!z) return; gl.deleteTexture(z.tex); gl.deleteFramebuffer(z.fbo); if (z.ms) gl.deleteFramebuffer(z.ms); if (z.db) gl.deleteRenderbuffer(z.db); if (z.cb) gl.deleteRenderbuffer(z.cb); }

  // Größe der Leinwand; guete 0 niedrig, 1 mittel, 2 hoch; aufloesung 0.4 … 1 regelt spiel.js nach der Bildrate
  G.masse = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, G.guete >= 2 ? 2 : 1.5), b = Math.max(2, Math.round(cv.clientWidth * dpr)), h = Math.max(2, Math.round(cv.clientHeight * dpr));
    const s = G.aufloesung, sb = Math.max(2, Math.round(b * s)), sh = Math.max(2, Math.round(h * s)), proben = G.guete >= 2 ? 4 : G.guete === 1 ? 2 : 0;
    if (szene && cv.width === b && cv.height === h && szene.b === sb && szene.h === sh && szene.proben === proben) return false;
    cv.width = b; cv.height = h; G.b = b; G.h = h; loesche(szene); leiter.forEach(loesche);
    szene = ziel(sb, sh, format, Math.min(proben, gl.getParameter(gl.MAX_SAMPLES)), true); szene.proben = proben; leiter = [];
    let x = sb, y = sh; const stufen = G.guete >= 1 ? 6 : 5; for (let i = 0; i < stufen; i++) { x = Math.max(2, x >> 1); y = Math.max(2, y >> 1); leiter.push(ziel(x, y, format, 0, false)); }
    return true;
  };

  // ---------- Start ----------
  G.pruefen = () => { for (const k in P) pruefen(P[k]); };      // wirft einen Fehler, wenn ein Gerät mit einem Shader nicht zurechtkommt
  G.start = canvas => {
    cv = canvas; gl = cv.getContext("webgl2", { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: "high-performance", preserveDrawingBuffer: false }); if (!gl) return false;
    const f = gl.getExtension("EXT_color_buffer_float") || gl.getExtension("EXT_color_buffer_half_float"); G.hdr = !!f;
    format = f ? { i: gl.RGBA16F, f: gl.RGBA, t: gl.HALF_FLOAT } : { i: gl.RGBA8, f: gl.RGBA, t: gl.UNSIGNED_BYTE };
    cv.addEventListener("webglcontextlost", e => { e.preventDefault(); G.verloren = true; setTimeout(() => { if (G.verloren && !document.hidden) location.reload(); }, 3000); });      // der Flug ist gespeichert
    cv.addEventListener("webglcontextrestored", () => location.reload());
    const S = A.Shader;
    P = {
      gestein: programm(S.gesteinVS, S.gesteinFS, "gestein"), technik: programm(S.technikVS, S.technikFS, "technik"), blase: programm(S.blaseVS, S.blaseFS, "blase"), planet: programm(S.gesteinVS, S.planetFS, "planet"),
      bild: programm(S.bildVS, S.bildFS, "bild"), strich: programm(S.strichVS, S.strichFS, "strich"), himmel: programm(S.vollVS, S.himmelFS, "himmel"), stern: programm(S.sternVS, S.sternFS, "stern"),
      nebel: programm(S.vollVS, S.nebelFS, "nebel"), rausch: programm(S.vollVS, S.rauschFS, "rausch"), ring: programm(S.scheibeVS, S.ringFS, "ring"), loch: programm(S.scheibeVS, S.lochFS, "loch"), roehre: programm(S.roehreVS, S.roehreFS, "roehre"),
      hell: programm(S.vollVS, S.hellFS, "hell"), ab: programm(S.vollVS, S.abFS, "ab"), auf: programm(S.vollVS, S.aufFS, "auf"), ende: programm(S.vollVS, S.endeFS, "ende")
    };
    vollVao = gl.createVertexArray();
    // Rauschkachel einmal rechnen
    const rf = { i: gl.RGBA8, f: gl.RGBA, t: gl.UNSIGNED_BYTE }; texRausch = textur(512, 512, rf, gl.LINEAR_MIPMAP_LINEAR, gl.REPEAT); const fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texRausch, 0); gl.viewport(0, 0, 512, 512); gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND);
    nimm(P.rausch); voll(); gl.bindTexture(gl.TEXTURE_2D, texRausch); gl.generateMipmap(gl.TEXTURE_2D);
    const an = gl.getExtension("EXT_texture_filter_anisotropic"); if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 4);
    texNebel = textur(768, 768, rf, gl.LINEAR, gl.MIRRORED_REPEAT); G.nebel([0.05, 0.08, 0.16], [0.14, 0.07, 0.05], [0.1, 0.12, 0.18], 1);
    // Sterne
    const z = A.folge(4711), sd = new Float32Array(sternN * 4); for (let i = 0; i < sternN; i++) sd.set([z(), z(), 0.02 + 0.2 * z() * z(), 0.18 + 0.82 * Math.pow(z(), 3)], i * 4);
    sternVao = gl.createVertexArray(); gl.bindVertexArray(sternVao); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, sd, gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0);
    bildVao = gl.createVertexArray(); bildPuffer = gl.createBuffer(); instanzen(bildVao, bildPuffer, 12, [0, 1, 2]);
    strichVao = gl.createVertexArray(); strichPuffer = gl.createBuffer(); instanzen(strichVao, strichPuffer, 12, [0, 1, 2]);
    // Röhre des Wurmlochs
    const rd = [], ri = [], W = 40, L = 64; for (let l = 0; l <= L; l++) for (let w = 0; w <= W; w++) rd.push(w / W, l / L, 0);
    for (let l = 0; l < L; l++) for (let w = 0; w < W; w++) { const a = l * (W + 1) + w, b = a + W + 1; ri.push(a, a + 1, b, b, a + 1, b + 1); }
    roehrVao = gl.createVertexArray(); gl.bindVertexArray(roehrVao); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(rd), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ri), gl.STATIC_DRAW); roehrN = ri.length; gl.bindVertexArray(null);
    netzAnlegen("blase", A.Formen.kugel(4), "blase"); G.masse(); return true;
  };
  // Netz anmelden. sorte: "gestein", "technik" oder "planet"; fern: zusätzliche Instanzenliste für den Hintergrund
  G.netz = (name, form, sorte, fern) => { netzAnlegen(name, form, sorte); if (fern) netzAnlegen(fern, null, sorte, name); };
  G.nebel = (a, b, c, saat) => {                             // Nebelbild eines Sektors rechnen
    const fb = G._nebelFb || (G._nebelFb = gl.createFramebuffer()); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texNebel, 0);
    gl.viewport(0, 0, 768, 768); gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); const p = nimm(P.nebel); u3(p, "uA", a); u3(p, "uB", b); u3(p, "uC", c); u1(p, "uSaat", saat); voll();
  };
  function voll() { gl.bindVertexArray(vollVao); gl.drawArrays(gl.TRIANGLES, 0, 3); }

  // ---------- Ein Bild ----------
  G.anfang = dt => { G.zeit += dt; lichterN = 0; for (const n in netze) netze[n].n = 0; vorn.n = hinten.n = striche.n = stricheH.n = 0; G.loch = null; G.ringe = null; G.roehre = null; G.versatz = null; G.himmelH = 0; G.himmelXY = null; G.werft = 0; G.schnitt = null;
    for (let i = wellen.length - 1; i >= 0; i--) { const w = wellen[i]; w.r += w.v * dt; if (w.r > w.w) wellen.splice(i, 1); } };

  const lOrt = new Float32Array(32), lTon = new Float32Array(24);
  function lichtSetzen(p) {
    const H = G.himmel; u3(p, "uKam", G.kam.auge); u3(p, "uSonne", H.sonne); u3(p, "uSonnenton", H.sonnenton); u3(p, "uHimmel", H.oben); u3(p, "uBoden", H.unten); u3(p, "uFerne", H.ferne); u1(p, "uZeit", G.zeit);
    gl.uniform4fv(ort(p, "uLichtOrt[0]"), lOrt, 0, G.lichterMax * 4); gl.uniform3fv(ort(p, "uLichtTon[0]"), lTon, 0, G.lichterMax * 3);
    if (G.schnitt) u2(p, "uSchnitt", G.schnitt.x * szene.b, 1); else u2(p, "uSchnitt", 0, 0);
    gl.uniformMatrix4fv(ort(p, "uVP"), false, vp);
  }
  function netzeZeichnen(prog, filter) {
    let p = null;
    for (const n in netze) {
      const N = netze[n]; if (!N.n || N.prog !== prog || (filter && !filter(n))) continue;
      if (!p) { p = nimm(P[prog]); lichtSetzen(p); if (prog !== "blase") bildAn(p, "uRausch", texRausch, 0); if (prog === "technik") { bildAn(p, "uNebel", texNebel, 1); u1(p, "uNah", G.werft); } }
      gl.bindVertexArray(N.vao); gl.bindBuffer(gl.ARRAY_BUFFER, N.inst); gl.bufferData(gl.ARRAY_BUFFER, N.daten, gl.DYNAMIC_DRAW, 0, N.n * FELDER);
      gl.drawElementsInstanced(gl.TRIANGLES, N.anzahl, N.typ, 0, N.n);
    }
  }
  function stapel(L, prog, vao, puffer) {
    if (!L.n) return; const p = nimm(P[prog]); gl.uniformMatrix4fv(ort(p, "uVP"), false, vp);
    if (prog === "bild") { u3(p, "uRechts", G.kam.rechts); u3(p, "uHoch", G.kam.hoch); bildAn(p, "uRausch", texRausch, 0); } else u3(p, "uKam", G.kam.auge);
    gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, puffer); gl.bufferData(gl.ARRAY_BUFFER, L.d, gl.DYNAMIC_DRAW, 0, L.n * 12); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, L.n);
  }
  function scheibe(p, s) { u3(p, "uOrt", [s.x - ox, s.y - oy, s.z]); u3(p, "uAchseX", s.ax); u3(p, "uAchseY", s.ay); gl.uniformMatrix4fv(ort(p, "uVP"), false, vp); u3(p, "uTon", s.ton); u1(p, "uZeit", G.zeit); bildAn(p, "uRausch", texRausch, 0); gl.bindVertexArray(vollVao); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }

  G.ende = () => {
    if (G.verloren) return; const H = G.himmel;
    // hellste und nächste Lichter auswählen
    lOrt.fill(0); lTon.fill(0);
    if (lichterN > G.lichterMax) { const t = lichter.slice(0, lichterN).sort((a, b) => b.k - a.k); for (let i = 0; i < lichterN; i++) lichter[i] = t[i]; }
    for (let i = 0; i < Math.min(lichterN, G.lichterMax); i++) { const l = lichter[i]; lOrt.set([l.x, l.y, l.z, l.w], i * 4); lTon.set([l.r, l.g, l.b], i * 3); }

    gl.bindFramebuffer(gl.FRAMEBUFFER, szene.ms || szene.fbo); gl.viewport(0, 0, szene.b, szene.h); gl.depthMask(true); if (G.roehre) gl.clearColor(G.roehre.ferne[0], G.roehre.ferne[1], G.roehre.ferne[2], 1); else gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE);
    if (G.roehre) {
      const r = G.roehre, p = nimm(P.roehre); gl.uniformMatrix4fv(ort(p, "uVP"), false, vp); u1(p, "uRadius", r.radius); u1(p, "uLang", r.lang); u1(p, "uZeit", G.zeit); u1(p, "uFahrt", r.fahrt); u4(p, "uKurve", r.kx, r.ky, 0, 0); u3(p, "uTonA", r.a); u3(p, "uTonB", r.b); u3(p, "uFerne", r.ferne);
      bildAn(p, "uRausch", texRausch, 0); gl.bindVertexArray(roehrVao); gl.drawElements(gl.TRIANGLES, roehrN, gl.UNSIGNED_SHORT, 0);
    } else {
      const p = nimm(P.himmel); bildAn(p, "uNebel", texNebel, 0); const hh = G.himmelH || G.feldH, hb = G.himmelH ? G.himmelH * G.b / G.h : G.feldB, hx = G.himmelXY ? G.himmelXY[0] : G.kam.x, hy = G.himmelXY ? G.himmelXY[1] : G.kam.y; u2(p, "uFeld", hb, hh); u2(p, "uVersatz", hx, hy); u2(p, "uSonnenort", H.sonnenort[0], H.sonnenort[1]); u3(p, "uSonnenton", H.sonnenton); u3(p, "uGrund", H.grund); u1(p, "uStaerke", H.staerke); u1(p, "uDreh", H.dreh);
      if (G.loch && G.loch.himmel) u4(p, "uLoch", G.loch.u, G.loch.v, G.loch.radius / G.feldH, G.loch.himmel); else u4(p, "uLoch", 0, 0, 1, 0);
      voll();
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); const s = nimm(P.stern); u2(s, "uFeld", hb, hh); u2(s, "uVersatz", -hx, -hy); u1(s, "uZeit", G.zeit); u1(s, "uPunkt", Math.max(1.4, szene.h / (G.b > G.h ? 560 : 900))); gl.bindVertexArray(sternVao); gl.drawArrays(gl.POINTS, 0, sternN);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      if (G.loch) { const l = nimm(P.loch); u1(l, "uOffen", G.loch.offen === undefined ? 1 : G.loch.offen); scheibe(l, G.loch); }
      gl.disable(gl.BLEND);
    }
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.enable(gl.CULL_FACE); gl.cullFace(gl.BACK);
    netzeZeichnen("planet"); netzeZeichnen("gestein", n => n.startsWith("fern"));
    if (G.ringe) { gl.enable(gl.BLEND); gl.depthMask(false); gl.disable(gl.CULL_FACE); G.ringe.forEach(r => scheibe(nimm(P.ring), r)); gl.depthMask(true); gl.disable(gl.BLEND); gl.enable(gl.CULL_FACE); }
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); gl.disable(gl.CULL_FACE); stapel(hinten, "bild", bildVao, bildPuffer); stapel(stricheH, "strich", strichVao, strichPuffer); gl.depthMask(true); gl.disable(gl.BLEND); gl.enable(gl.CULL_FACE);
    netzeZeichnen("gestein", n => !n.startsWith("fern")); netzeZeichnen("technik");
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); netzeZeichnen("blase");
    gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); stapel(striche, "strich", strichVao, strichPuffer); stapel(vorn, "bild", bildVao, bildPuffer);
    gl.disable(gl.BLEND); gl.depthMask(true);
    if (szene.ms) {
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER, szene.ms); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, szene.fbo); gl.blitFramebuffer(0, 0, szene.b, szene.h, 0, 0, szene.b, szene.h, gl.COLOR_BUFFER_BIT, gl.NEAREST);
      gl.invalidateFramebuffer(gl.READ_FRAMEBUFFER, [gl.COLOR_ATTACHMENT0, gl.DEPTH_ATTACHMENT]);
    }
    // Überstrahlen: helle Stellen herausziehen, stufenweise verkleinern und weich wieder aufaddieren
    let q = nimm(P.hell); gl.bindFramebuffer(gl.FRAMEBUFFER, leiter[0].fbo); gl.viewport(0, 0, leiter[0].b, leiter[0].h); bildAn(q, "uBild", szene.tex, 0); u2(q, "uPix", 0.75 / szene.b, 0.75 / szene.h); u1(q, "uSchwelle", G.nach.schwelle); voll();
    q = nimm(P.ab); for (let i = 1; i < leiter.length; i++) { const a = leiter[i - 1], b = leiter[i]; gl.bindFramebuffer(gl.FRAMEBUFFER, b.fbo); gl.viewport(0, 0, b.b, b.h); bildAn(q, "uBild", a.tex, 0); u2(q, "uPix", 1 / a.b, 1 / a.h); voll(); }
    q = nimm(P.auf); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
    for (let i = leiter.length - 1; i > 0; i--) { const a = leiter[i], b = leiter[i - 1]; gl.bindFramebuffer(gl.FRAMEBUFFER, b.fbo); gl.viewport(0, 0, b.b, b.h); bildAn(q, "uBild", a.tex, 0); u2(q, "uPix", 0.5 / a.b, 0.5 / a.h); u1(q, "uAnteil", 0.8); voll(); }
    gl.disable(gl.BLEND);
    // Endbild
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, cv.width, cv.height); q = nimm(P.ende); const N = G.nach;
    bildAn(q, "uBild", szene.tex, 0); bildAn(q, "uSchein", leiter[0].tex, 1); u2(q, "uFeld", G.feldB, G.feldH); u1(q, "uScheinkraft", N.schein * 0.16); u1(q, "uZeit", G.zeit % 100); u1(q, "uRot", N.rot); u1(q, "uWeiss", N.weiss); u1(q, "uFarbsaum", N.saum); u1(q, "uBelichtung", N.belichtung); u1(q, "uGrau", N.grau);
    u3(q, "uTiefen", H.tiefen); u3(q, "uHoehen", H.hoehen); u1(q, "uPunkte", szene.b / cv.width); if (G.schnitt) u2(q, "uSchnitt", G.schnitt.x * szene.b, G.schnitt.k); else u2(q, "uSchnitt", 0, 0);
    if (G.loch && G.loch.linse) u4(q, "uLoch", (G.loch.u - 0.5) * G.feldB, (G.loch.v - 0.5) * G.feldH, G.loch.radius, G.loch.linse); else u4(q, "uLoch", 0, 0, 1, 0);
    for (let i = 0; i < 4; i++) { const w = wellen[wellen.length - 1 - i]; if (w) { const k = klemme(1 - w.r / w.w, 0, 1); u4(q, "uWelle[" + i + "]", w.x - G.kam.x, w.y - G.kam.y, w.r, w.k * k * k); } else u4(q, "uWelle[" + i + "]", 0, 0, 0, 0); }
    voll();
  };
  G.aufraeumen = () => { if (gl) gl.finish(); };
})(window.AST);
