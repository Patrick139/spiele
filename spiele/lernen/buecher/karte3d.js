// karte3d.js — zeichnet die Sternenkarte in 3D (WebGL2, ohne fremde Bibliothek): Himmelskörper, Ringe, Bahnen, Sterne, Lichtschein, Dampfwolken. Kein Modul; globales Objekt KARTE3D.
// Was wo steht, wohin die Kamera schaut und was beim Antippen geschieht, bestimmt karte.js. Eine Einheit ist der Abstand Erde–Sonne (149,6 Millionen Kilometer).
// x und z liegen in der Ebene der Erdbahn, y zeigt nach Norden; die Sonne steht im Nullpunkt.
//
// KARTE3D.start(canvas)          true, wenn das Gerät mitmacht (sonst zeigt karte.js die flache Karte aus kosmos.js)
// KARTE3D.groesse(breite, hoehe) nach jeder Größenänderung, in CSS-Punkten
// KARTE3D.kamera({ auge, ziel, brenn, mx, my })   brenn: Brennweite in Punkten; mx, my: wohin die Bildmitte zeigt (Punkte von links und oben)
// KARTE3D.punkt([x, y, z])       wo etwas am Bildschirm liegt: [x, y, Abstand]; Abstand <= 0: hinter der Kamera
// KARTE3D.bild({ koerper, bahnen, scheine, wolken, raum, zeit, galaxie, band, nahsterne })
// KARTE3D.GALAXIE                 wo die Milchstraße ist, von der Sonne aus: mitte, R (Halbmesser), pol (Norden der Scheibe)
// KARTE3D.lage(kipp, richtung, dreh)   Drehung einer Kugel; .m sind ihre drei Achsen
//
// Die Oberflächen sind gemalt wie in den Büchern (Farben aus kosmos.js und weltraum.js), als abgewickelte Karte: links 180 Grad West, oben Norden.

var KARTE3D = (function () {
  "use strict";
  let gl = null, cv = null, B = 1, H = 1, dichte = 1, fein = 2, prog = {}, kugel, scheibe, viereck, sterne, guertel, galsterne, mittelsterne, wolkenVao, wolkenPuffer, K = null;
  const texturen = {}, vp = new Float32Array(16), G = { verloren: false };
  // Die Milchstraße, maßstäblich: 100.000 Lichtjahre breit, ihre Mitte ist 26.000 Lichtjahre von der Sonne weg, im Sternbild Schütze (Länge 266,8 Grad, Breite -5,5 Grad); ihr Nordpol steht bei Länge 180, Breite 29,8 Grad
  const LICHTJAHR = 63241.1, NAHSTERNE = 3e7, richtung = (l, b) => { l *= Math.PI / 180; b *= Math.PI / 180; return [Math.cos(b) * Math.cos(l), Math.sin(b), -Math.cos(b) * Math.sin(l)]; };
  (() => { const pol = richtung(180.02, 29.81), hin = richtung(266.84, -5.54), e1 = hin.map(v => -v), e2 = [pol[1] * e1[2] - pol[2] * e1[1], pol[2] * e1[0] - pol[0] * e1[2], pol[0] * e1[1] - pol[1] * e1[0]]; G.GALAXIE = { R: 5e4 * LICHTJAHR, mitte: hin.map(v => v * 2.6e4 * LICHTJAHR), pol: pol, e1: e1, e2: e2 }; })();

  // ---------- Shader ----------
  const KOPF = "#version 300 es\nprecision highp float;\n";
  const QUELLE = {
    // Himmelskörper: uOrt ist die Mitte von der Kamera aus gesehen; Licht in zwei Stufen wie gemalt
    kugel: ["layout(location=0) in vec3 aPos; layout(location=1) in vec2 aUv; uniform mat4 uVP; uniform vec3 uOrt; uniform float uR; uniform mat3 uDreh; out vec3 vN, vP; out vec2 vUv; void main(){ vN = uDreh * aPos; vP = uOrt + vN * uR; vUv = aUv; gl_Position = uVP * vec4(vP, 1.); }",
      "in vec3 vN, vP; in vec2 vUv; uniform sampler2D uTex; uniform vec3 uLicht, uRand; uniform float uAlpha, uEigen, uRingschatten; uniform vec3 uAchse; out vec4 f; void main(){ vec3 N = normalize(vN), V = normalize(-vP); vec3 c = texture(uTex, vUv).rgb; float nl = dot(N, uLicht), nv = max(dot(N, V), 0.);" +
      "float hell = .5 * smoothstep(-.16, .02, nl) + .32 * smoothstep(.2, .38, nl) + .18 * smoothstep(.62, .8, nl);" +
      "if (uRingschatten > 0.) { float a = dot(N, uAchse), s = dot(uLicht, uAchse); if (abs(s) > .02) { float w = -a / s; vec3 q = N + uLicht * w; float r = length(q); if (w > 0.) hell *= 1. - .45 * smoothstep(1.24, 1.3, r) * (1. - smoothstep(2.0, 2.06, r)) * uRingschatten; } }" +
      "vec3 dunkel = c * vec3(.40, .40, .62) + vec3(.02, .025, .08), farbe = mix(dunkel, c * 1.06, hell); float r = pow(1. - nv, 2.6); farbe += uRand * r * (.22 + .78 * smoothstep(-.35, .5, nl)) * .62;" +
      "vec3 sonne = mix(c * vec3(1., .82, .55), c * 1.12, smoothstep(.05, .75, nv)); farbe = mix(farbe, sonne, uEigen); f = vec4(farbe, 1.) * uAlpha; }"],
    // Ring: aPos.x = Winkel, aPos.y = 0 innen, 1 außen; dunkel im Schatten der Kugel
    ring: ["layout(location=0) in vec3 aPos; uniform mat4 uVP; uniform vec3 uOrt; uniform float uR; uniform vec2 uWeite; uniform mat3 uDreh; out float vT; out vec3 vL; void main(){ float r = mix(uWeite.x, uWeite.y, aPos.y); vec3 q = uDreh * vec3(cos(aPos.x) * r, 0., sin(aPos.x) * r); vL = q; vT = aPos.y; gl_Position = uVP * vec4(uOrt + q * uR, 1.); }",
      "in float vT; in vec3 vL; uniform vec3 uLicht; uniform float uAlpha, uArt; out vec4 f; float st(float a, float b){ return smoothstep(a - .008, a + .008, vT) * (1. - smoothstep(b - .008, b + .008, vT)); } void main(){ vec4 c;" +
      "if (uArt < .5) { c = vec4(.86, .755, .54, .92) * st(0., .30) + vec4(.955, .88, .71, .98) * st(.30, .64) + vec4(.95, .84, .62, .96) * st(.64, .70) + vec4(.80, .69, .48, .95) * st(.76, .93) + vec4(.93, .84, .66, .9) * st(.955, 1.); } else c = vec4(.85, .965, .97, .85) * st(.1, .9);" +
      "float laengs = dot(vL, uLicht); vec3 quer = vL - uLicht * laengs; float schatten = (laengs < 0. ? 1. - smoothstep(.94, 1.02, length(quer)) : 0.); c.rgb *= mix(vec3(1.04), vec3(.42, .42, .6), schatten); float a = c.a * uAlpha; f = vec4(min(c.rgb, 1.) * a, a); }"],
    // Bahn: Band mit fester Breite am Bildschirm; hinter dem Planeten hell, nach vorn blasser
    bahn: ["layout(location=0) in vec3 aPos; layout(location=1) in vec3 aWeiter; layout(location=2) in vec2 aSeite; uniform mat4 uVP; uniform vec3 uOrt; uniform vec2 uBild; uniform float uDick; out float vS, vT, vW; void main(){ vec4 a = uVP * vec4(uOrt + aPos, 1.), b = uVP * vec4(uOrt + aWeiter, 1.); vec2 p = a.xy / max(a.w, 1e-5), q = b.xy / max(b.w, 1e-5), d = (q - p) * uBild; float l = length(d); d = l > 1e-6 ? d / l : vec2(1., 0.); vec2 n = vec2(-d.y, d.x) * (uDick + 2.) / uBild; a.xy += n * aSeite.x * a.w; vS = aSeite.x * (uDick + 2.); vT = aSeite.y; vW = a.w; gl_Position = a; }",
      "in float vS, vT, vW; uniform vec4 uFarbe; uniform float uDick, uWo, uNah; out vec4 f; void main(){ float h = fract(uWo - vT), a = uFarbe.a * mix(.34, 1., pow(1. - h, 2.2)); a *= clamp((uDick + 1. - abs(vS)) * .5, 0., 1.) * smoothstep(uNah * .35, uNah, vW); f = vec4(uFarbe.rgb * a, a); }"],
    // Punkte: Sterne (unendlich weit weg) und Asteroiden
    stern: ["layout(location=0) in vec3 aPos; layout(location=1) in vec4 aArt; uniform mat4 uVP; uniform vec3 uOrt; uniform float uPunkt, uZeit, uFern; out vec4 vF; void main(){ gl_Position = uVP * vec4(aPos * uFern + uOrt, 1.); if (uFern > 1.) gl_Position.z = gl_Position.w * .99999; gl_PointSize = aArt.x * uPunkt; vec3 t = aArt.y < .2 ? vec3(.75, .89, 1.) : aArt.y < .35 ? vec3(1., .85, .72) : vec3(1., .97, .82); vF = vec4(t, aArt.z * (.8 + .2 * sin(uZeit * aArt.w + aArt.y * 40.))); }",
      "in vec4 vF; uniform float uAlpha; out vec4 f; void main(){ float r = length(gl_PointCoord - .5) * 2., a = (1. - smoothstep(.5, 1., r)) * vF.a * uAlpha; f = vec4(vF.rgb * a, a); }"],
    // Lichtschein, Sonnenzacken, Zielring: ein Viereck, das immer zur Kamera schaut; uArt 0 Schein, 1 Zacken, 2 Ring, 3 gestrichelter Ring
    schein: ["layout(location=0) in vec3 aPos; uniform mat4 uVP; uniform vec3 uOrt, uRechts, uHoch; uniform float uR; out vec2 vP; void main(){ vP = aPos.xy; gl_Position = uVP * vec4(uOrt + (uRechts * aPos.x + uHoch * aPos.y) * uR, 1.); }",
      "in vec2 vP; uniform vec4 uFarbe; uniform float uArt, uWinkel, uFein; out vec4 f; void main(){ float r = length(vP), w = atan(vP.y, vP.x) + uWinkel, a; if (uArt < .5) a = mix(.4, 1., smoothstep(.45, 0., r)) * (1. - smoothstep(.45, 1., r)) * (r < .45 ? 1. : 1.) ; else if (uArt < 1.5) { float z = abs(fract(w * 9. / 6.2831853) - .5) * 2., g = mix(.68, .97 - .1 * step(.5, fract(w * 4.5 / 6.2831853)), pow(z, 1.35)); a = 1. - smoothstep(g - uFein, g + uFein, r); } else { float d = abs(r - .93); a = 1. - smoothstep(uFein, uFein * 2., d); if (uArt > 2.5) a *= smoothstep(.18, .28, abs(fract(w * 8. / 6.2831853) - .5) * 2.); } a *= uFarbe.a; f = vec4(uFarbe.rgb * a, a); }"],
    // Dampfwolken der Rakete
    wolke: ["layout(location=0) in vec4 aPos; layout(location=1) in float aAlpha; uniform mat4 uVP; uniform float uDichte; out float vA; void main(){ gl_Position = uVP * vec4(aPos.xyz, 1.); gl_PointSize = aPos.w * uDichte; vA = aAlpha; }",
      "in float vA; out vec4 f; void main(){ vec2 q = gl_PointCoord - .5; float r = length(q) * 2., a = (1. - smoothstep(.86, 1., r)) * vA; vec3 c = mix(vec3(.72, .79, .9), vec3(1.), smoothstep(.72, .6, length(q - vec2(-.08, -.1)) * 2.)); f = vec4(c * a, a); }"],
    // Die Milchstraße von außen: ein Viereck in ihrer Ebene, darauf das gemalte Bild
    galaxie: ["layout(location=0) in vec3 aPos; uniform mat4 uVP; uniform vec3 uOrt, uE1, uE2; uniform float uR; out vec2 vP; void main(){ vP = aPos.xy; gl_Position = uVP * vec4(uOrt + (uE1 * aPos.x + uE2 * aPos.y) * uR, 1.); gl_Position.z = gl_Position.w * .9999; }",
      "in vec2 vP; uniform sampler2D uTex; uniform float uAlpha; out vec4 f; void main(){ f = texture(uTex, vP * vec2(.5, -.5) + .5) * uAlpha; }"],
    // Himmel: dunkles Blau, dazu das Band der Milchstraße (von innen gesehen; es liegt dort, wo es wirklich ist). uBand: 0 = man ist schon draußen
    himmel: ["void main(){ vec2 p = vec2(gl_VertexID == 1 ? 3. : -1., gl_VertexID == 2 ? 3. : -1.); gl_Position = vec4(p, 1., 1.); }",
      "uniform vec2 uBild, uMitte; uniform vec3 uRechts, uHoch, uVorn; uniform float uBrenn, uRaum, uBand; uniform vec3 uPol; out vec4 f; float z(vec3 p){ return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); } float r(vec3 p){ vec3 i = floor(p), q = fract(p); q = q * q * (3. - 2. * q); return mix(mix(mix(z(i), z(i + vec3(1,0,0)), q.x), mix(z(i + vec3(0,1,0)), z(i + vec3(1,1,0)), q.x), q.y), mix(mix(z(i + vec3(0,0,1)), z(i + vec3(1,0,1)), q.x), mix(z(i + vec3(0,1,1)), z(i + vec3(1,1,1)), q.x), q.y), q.z); }" +
      "void main(){ vec2 p = gl_FragCoord.xy - uMitte; vec3 v = normalize(uVorn * uBrenn + uRechts * p.x + uHoch * p.y); vec3 c = mix(vec3(.047, .062, .18), vec3(.165, .13, .36), smoothstep(-.8, .9, v.y * .6 + p.y / uBild.y * -.5)); c *= mix(.42, 1., uBand); float b = dot(v, uPol), k = exp(-b * b * 16.), w = r(v * 3.) * .55 + r(v * 7.) * .3 + r(v * 17.) * .15; c += (k * w * vec3(.20, .20, .38) + exp(-b * b * 70.) * smoothstep(.35, .8, w) * vec3(.17, .11, .19)) * uBand; f = vec4(c, 1.) * uRaum; }"]
  };
  function programm(name) {
    const p = gl.createProgram();
    [[gl.VERTEX_SHADER, QUELLE[name][0]], [gl.FRAGMENT_SHADER, QUELLE[name][1]]].forEach(([art, text]) => { const s = gl.createShader(art); gl.shaderSource(s, KOPF + text); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error("Sternenkarte, Shader " + name + ": " + gl.getShaderInfoLog(s)); gl.attachShader(p, s); });
    gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error("Sternenkarte, " + name + ": " + gl.getProgramInfoLog(p));
    const o = { p: p }, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const u = gl.getActiveUniform(p, i); o[u.name] = gl.getUniformLocation(p, u.name); }
    return o;
  }
  function vao(daten, felder, index) {                      // felder: [Platz, Zahl der Werte]
    const v = gl.createVertexArray(), breite = felder.reduce((n, q) => n + q[1], 0) * 4; let ab = 0; gl.bindVertexArray(v);
    const puffer = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, puffer); gl.bufferData(gl.ARRAY_BUFFER, daten, gl.STATIC_DRAW);
    felder.forEach(q => { gl.enableVertexAttribArray(q[0]); gl.vertexAttribPointer(q[0], q[1], gl.FLOAT, false, breite, ab); ab += q[1] * 4; });
    if (index) { gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, index, gl.STATIC_DRAW); }
    gl.bindVertexArray(null); return { v: v, puffer: puffer, zahl: index ? index.length : daten.byteLength / breite };
  }

  // ---------- Oberflächen malen ----------
  // Leinwand 2:1. Alles, was links hinausragt, kommt rechts wieder herein; in der Nähe der Pole werden Flecken breiter, damit sie auf der Kugel rund bleiben.
  const TB = 1024, TH = 512;
  function folge(z) { return () => { z = (z * 16807) % 2147483647; return z / 2147483647; }; }
  function pinsel(grund) {
    const c = document.createElement("canvas"); c.width = TB; c.height = TH; const x = c.getContext("2d"); x.fillStyle = grund; x.fillRect(0, 0, TB, TH);
    const X = l => (l + 180) / 360 * TB, Y = b => (90 - b) / 180 * TH, rundum = fn => [-TB, 0, TB].forEach(v => { x.save(); x.translate(v, 0); fn(); x.restore(); });
    const Q = { c: c, x: x,
      // Band zwischen zwei Breiten mit welligem Rand; n: Wellen rund um die Kugel
      band(b1, b2, f, hub, n, ph) { x.fillStyle = f; x.beginPath(); for (let i = 0; i <= TB; i += 8) { const w = i / TB * 6.2832; x.lineTo(i, Y(b1 + hub * (Math.sin(w * n + (ph || 0)) + 0.45 * Math.sin(w * (n * 2 + 1) + 1.7)))); } for (let i = TB; i >= 0; i -= 8) { const w = i / TB * 6.2832; x.lineTo(i, Y(b2 + hub * (Math.sin(w * n + (ph || 0) + 0.9) + 0.45 * Math.sin(w * (n * 2 - 1) + 0.4)))); } x.fill(); },
      fleck(l, b, rl, rb, f, dreh) { const s = 1 / Math.max(0.12, Math.cos(b * Math.PI / 180)); rundum(() => { x.fillStyle = f; x.beginPath(); x.ellipse(X(l), Y(b), rl / 360 * TB * s, rb / 180 * TH, dreh || 0, 0, 6.2832); x.fill(); }); },
      krater(l, b, r, dunkel, hell) { Q.fleck(l, b, r, r, dunkel); const s = 1 / Math.max(0.12, Math.cos(b * Math.PI / 180)), a = r / 360 * TB * s, d = r / 180 * TH; rundum(() => { x.strokeStyle = hell; x.lineWidth = Math.max(1.5, d * 0.3); x.lineCap = "round"; x.beginPath(); x.ellipse(X(l), Y(b), a * 0.92, d * 0.92, 0, 0.25, Math.PI - 0.25); x.stroke(); }); },
      // Land: Umriss aus [Länge, Breite], weich gerundet
      land(liste, f) { rundum(() => { x.fillStyle = f; x.beginPath(); const p = liste.map(q => [X(q[0]), Y(q[1])]), n = p.length; for (let i = 0; i < n; i++) { const a = p[i], b = p[(i + 1) % n], mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2; if (i) x.quadraticCurveTo(a[0], a[1], mx, my); else x.moveTo(mx, my); } x.quadraticCurveTo(p[0][0], p[0][1], (p[0][0] + p[1][0]) / 2, (p[0][1] + p[1][1]) / 2); x.fill(); }); },
      strich(liste, f, dick) { rundum(() => { x.strokeStyle = f; x.lineWidth = dick; x.lineCap = x.lineJoin = "round"; x.beginPath(); const p = liste.map(q => [X(q[0]), Y(q[1])]), n = p.length; x.moveTo(p[0][0], p[0][1]); for (let i = 1; i < n - 1; i++) x.quadraticCurveTo(p[i][0], p[i][1], i === n - 2 ? p[n - 1][0] : (p[i][0] + p[i + 1][0]) / 2, i === n - 2 ? p[n - 1][1] : (p[i][1] + p[i + 1][1]) / 2); x.stroke(); }); },
      wolke(l, b, s) { [[0, 0, 11, 5], [-9, -2, 8, 4], [9, -1.5, 9, 4], [3, 3, 7, 4]].forEach(q => Q.fleck(l + q[0] * s, b + q[1] * s, q[2] * s, q[3] * s, "#ffffff")); } };
    return Q;
  }
  // Umrisse der Kontinente, stark vereinfacht: [Länge, Breite]
  const LAND = [
    [[-17, 15], [-16, 22], [-10, 30], [-6, 35], [3, 37], [11, 37], [12, 33], [20, 31], [25, 32], [33, 31], [37, 22], [43, 12], [51, 12], [48, 5], [41, -2], [39, -8], [40, -16], [35, -22], [32, -28], [27, -34], [19, -35], [15, -27], [12, -18], [13, -8], [9, -1], [9, 4], [3, 6], [-7, 5], [-13, 8]],
    [[-9, 37], [-9, 43], [-1, 44], [-4, 48], [2, 51], [8, 54], [9, 57], [12, 55], [20, 55], [24, 58], [29, 60], [23, 61], [25, 66], [19, 63], [16, 57], [11, 59], [5, 59], [6, 63], [14, 68], [26, 71], [38, 68], [42, 66], [55, 69], [68, 69], [72, 73], [100, 77], [113, 74], [130, 72], [160, 70], [180, 69], [189, 66], [178, 62], [164, 60], [160, 53], [156, 57], [150, 59], [140, 56], [140, 48], [134, 43], [129, 40], [129, 35], [126, 36], [121, 40], [118, 38], [121, 35], [122, 30], [117, 23], [108, 21], [109, 12], [105, 9], [100, 13], [103, 2], [98, 9], [95, 17], [90, 22], [83, 17], [80, 10], [77, 8], [73, 17], [70, 22], [60, 25], [51, 28], [52, 24], [58, 22], [54, 17], [44, 13], [39, 21], [34, 30], [36, 36], [28, 37], [27, 40], [41, 42], [38, 47], [30, 45], [28, 41], [23, 37], [19, 42], [13, 45], [17, 40], [15, 38], [11, 43], [3, 43], [-1, 37], [-5, 36]],
    [[-168, 66], [-157, 71], [-125, 70], [-95, 68], [-92, 72], [-82, 68], [-93, 60], [-90, 57], [-81, 53], [-78, 59], [-71, 62], [-62, 57], [-56, 52], [-66, 50], [-64, 45], [-70, 42], [-76, 36], [-81, 31], [-80, 26], [-83, 30], [-92, 29], [-97, 25], [-96, 19], [-90, 21], [-87, 20], [-84, 14], [-82, 9], [-78, 8], [-85, 10], [-94, 15], [-104, 19], [-110, 27], [-113, 31], [-111, 24], [-118, 33], [-124, 41], [-125, 49], [-136, 58], [-150, 60], [-160, 56], [-164, 61]],
    [[-78, 8], [-71, 12], [-61, 10], [-51, 4], [-47, -1], [-35, -6], [-39, -14], [-42, -23], [-49, -28], [-56, -35], [-62, -40], [-66, -48], [-69, -55], [-75, -50], [-73, -38], [-70, -18], [-77, -13], [-81, -4], [-78, 3]],
    [[113, -23], [122, -17], [130, -12], [137, -13], [140, -18], [143, -11], [147, -19], [153, -27], [150, -38], [142, -39], [136, -34], [125, -32], [115, -35]],
    [[-44, 60], [-53, 67], [-60, 76], [-62, 82], [-30, 84], [-19, 77], [-24, 70], [-36, 65]],
    [[-6, 50], [1, 51], [-1, 55], [-3, 59], [-6, 56]], [[130, 31], [140, 35], [143, 43], [140, 42], [135, 36]], [[44, -25], [48, -24], [50, -14], [45, -17]], [[131, 0], [142, -3], [151, -10], [140, -9]], [[109, 1], [117, 7], [118, 0], [112, -4]], [[95, 5], [106, -6], [101, -1]], [[172, -35], [178, -38], [170, -46], [167, -45]], [[-24, 64], [-14, 65], [-19, 67]]
  ];
  const MALE = {
    sonne() { const q = pinsel("#ffcf43"), z = folge(3); for (let i = 0; i < 46; i++) q.fleck(z() * 360 - 180, z() * 150 - 75, 7 + z() * 13, 4 + z() * 7, i % 3 ? "#ffdc66" : "#ffbf33"); for (let i = 0; i < 26; i++) { const l = z() * 360 - 180, b = z() * 120 - 60; q.strich([[l - 9, b], [l - 4, b + 4], [l + 4, b + 4], [l + 9, b]], "#ffb12e", 6); } return q.c; },
    merkur() { const q = pinsel("#b7aaa1"), z = folge(17); for (let i = 0; i < 16; i++) q.fleck(z() * 360 - 180, z() * 150 - 75, 12 + z() * 16, 7 + z() * 10, i % 2 ? "#c3b7ae" : "#a99b92"); for (let i = 0; i < 62; i++) q.krater(z() * 360 - 180, z() * 152 - 76, 2 + 8.5 * Math.pow(z(), 2.2), "#8f8178", "#d6ccc4"); return q.c; },
    venus() { const q = pinsel("#efc073"); [[74, 58, "#fbe3b0", 2.4, 3], [44, 30, "#e2a850", 3, 3], [22, 12, "#fdeac2", 3.4, 4], [4, -10, "#e2a850", 3, 3], [-20, -30, "#fbe3b0", 3.4, 4], [-42, -56, "#e2a850", 2.6, 3], [-68, -78, "#fbe3b0", 2, 3]].forEach((b, i) => q.band(b[0], b[1], b[2], b[3], b[4], i * 1.3)); const z = folge(5); for (let i = 0; i < 22; i++) { const l = z() * 360 - 180, b = z() * 110 - 55; q.strich([[l - 12, b], [l - 5, b + 3.4], [l + 3, b + 1], [l + 11, b + 3.4]], "#fff4dc", 5); } return q.c; },
    erde() {
      const q = pinsel("#56b3ee"), z = folge(29); for (let i = 0; i < 24; i++) q.fleck(z() * 360 - 180, z() * 120 - 60, 14 + z() * 22, 5 + z() * 8, "#68bdf2");
      LAND.forEach(l => q.land(l, "#7cc96b")); q.x.save(); q.x.globalCompositeOperation = "source-over";
      [[8, 24, 24, 8, "#f0d58a"], [46, 23, 8, 6, "#f0d58a"], [133, -25, 13, 6.500, "#f0d58a"], [68, 41, 16, 5, "#d9d98a"], [100, 42, 13, 4.500, "#e6d68c"], [-108, 36, 8, 6, "#e0d48a"], [20, -23, 5, 5, "#f0d58a"], [22, 0, 8, 6, "#58b257"], [-61, -5, 11, 8, "#58b257"], [105, 60, 34, 6, "#66b862"], [-110, 56, 20, 5, "#66b862"], [15, 50, 9, 3.500, "#66b862"]].forEach(v => q.fleck(v[0], v[1], v[2], v[3], v[4])); q.x.restore();
      q.land(LAND[5], "#f4fbff"); q.band(90, 81, "#f4fbff", 0.9, 3); q.band(-70, -90, "#f4fbff", 1.8, 4);
      [[-32, 46, 1.1], [-150, 34, 1.2], [160, 24, 1.1], [75, -14, 1.2], [-20, -22, 1.2], [-105, -18, 1.3], [-170, -40, 1.1], [100, -46, 1.2], [20, -48, 1], [-50, 24, 0.8], [165, 52, 0.9], [62, 6, 0.8], [-135, 5, 0.9]].forEach(w => q.wolke(w[0], w[1], w[2])); return q.c; },
    mond() { const q = pinsel("#ffe58c"), z = folge(41); [[-20, 30, 24, 14], [25, 15, 16, 10], [-45, -5, 14, 16], [140, 20, 20, 12], [-140, -25, 22, 10], [40, -35, 15, 8]].forEach(v => q.fleck(v[0], v[1], v[2], v[3], "#fbd873")); for (let i = 0; i < 40; i++) q.krater(z() * 360 - 180, z() * 150 - 75, 2.4 + 9 * Math.pow(z(), 2), "#e0a93a", "#fff2b8"); return q.c; },
    mars() {
      const q = pinsel("#e0704c"), z = folge(23); for (let i = 0; i < 20; i++) q.fleck(z() * 360 - 180, z() * 120 - 60, 14 + z() * 20, 6 + z() * 9, "#e8815e");
      [[-60, -28, 34, 9], [-20, -20, 26, 8], [70, 10, 12, 15], [95, -38, 30, 9], [150, -30, 28, 8], [-120, -45, 30, 7], [30, 40, 26, 7], [120, 25, 20, 6]].forEach(v => q.fleck(v[0], v[1], v[2], v[3], "#b9482e")); q.fleck(80, -44, 15, 7, "#f0a27f");
      q.strich([[-94, -6], [-80, -9], [-66, -12], [-52, -13], [-40, -9]], "#8f3420", 13); q.strich([[-94, -6], [-80, -9], [-66, -12], [-52, -13], [-40, -9]], "#a63d26", 6);
      [[-134, 18, 9], [-121, -9, 5], [-113, 1, 5], [-105, 11, 5]].forEach(v => { q.fleck(v[0], v[1], v[2], v[2], "#f0a27f"); q.krater(v[0], v[1], v[2] * 0.42, "#a63d26", "#ffc2a3"); });
      for (let i = 0; i < 26; i++) q.krater(z() * 360 - 180, z() * 110 - 60, 1.8 + 4 * z() * z(), "#b9482e", "#f6ab8b"); q.band(90, 78, "#fff1e6", 0.9, 3); q.band(-80, -90, "#fff1e6", 0.8, 3); return q.c; },
    jupiter() { const q = pinsel("#efd2aa"); [[78, 62, "#c98f62", 1.2, 6], [54, 46, "#fff0da", 1, 7], [38, 18, "#bd7c50", 1.7, 9], [10, 0, "#fff0da", 1.6, 8], [-6, -30, "#cf9365", 1.8, 9], [-40, -48, "#fff0da", 1.2, 7], [-58, -76, "#c08458", 1.3, 6]].forEach((b, i) => q.band(b[0], b[1], b[2], b[3], b[4], i * 2.1)); const z = folge(9); for (let i = 0; i < 30; i++) { const l = z() * 360 - 180, b = [28, 5, -14, -24][i % 4] + z() * 5; q.strich([[l - 15, b], [l - 7, b + 1.6], [l + 3, b - 0.6], [l + 14, b + 0.8]], i % 2 ? "#e0b48a" : "#fff6e8", 3.6); }
      [[17, 10.5, "#f7d9b4"], [14, 8.300, "#e58a62"], [10, 5.700, "#d3543a"]].forEach(v => q.fleck(30, -22, v[0], v[1], v[2])); q.strich([[24, -22], [28, -20.500], [34, -21], [37, -23]], "#f0a184", 4); return q.c; },
    saturn() { const q = pinsel("#ecca86"); [[80, 66, "#d3a858", 0.7, 5], [48, 38, "#fbeac2", 0.9, 6], [22, 8, "#d3a858", 0.9, 6], [-6, -14, "#fbeac2", 0.9, 5], [-26, -40, "#d8b066", 0.9, 6], [-58, -70, "#fbeac2", 0.7, 5]].forEach((b, i) => q.band(b[0], b[1], b[2], b[3], b[4], i)); return q.c; },
    uranus() { const q = pinsel("#9bdde3"); [[70, 52, "#b9ecee", 0.6, 4], [30, 12, "#86d0d8", 0.6, 5], [-8, -24, "#c9f3f4", 0.7, 4], [-50, -68, "#86d0d8", 0.5, 4]].forEach((b, i) => q.band(b[0], b[1], b[2], b[3], b[4], i)); return q.c; },
    neptun() { const q = pinsel("#4a70dd"); [[64, 46, "#6f96f3", 1.4, 4], [20, 4, "#3a5fcf", 1.4, 5], [-30, -48, "#5a82ea", 1.6, 4]].forEach((b, i) => q.band(b[0], b[1], b[2], b[3], b[4], i)); q.fleck(-30, -20, 17, 8, "#2c4aa8"); q.fleck(-28, -21.500, 11, 4, "#3a5fcf"); [[-40, -9], [10, 22], [70, 8], [130, 32], [-110, 14], [-150, -28], [40, -40], [100, -14]].forEach(v => q.strich([[v[0] - 11, v[1]], [v[0] - 3, v[1] + 2.6], [v[0] + 5, v[1] + 1.4], [v[0] + 12, v[1] + 2.6]], "#e8f0ff", 5)); return q.c; }
  };
  // Pluto und Charon wie im Buch (plutoland.js). Länge 0 schaut immer zu Charon, das Herz liegt genau gegenüber
  MALE.pluto = () => {
    const q = pinsel("#dcb98f"), z = folge(31); for (let i = 0; i < 14; i++) q.fleck(z() * 360 - 180, z() * 130 - 60, 14 + z() * 18, 8 + z() * 9, i % 2 ? "#e4c7a0" : "#d2ab80"); q.band(90, 58, "#e6cb98", 1.6, 4);
    [[112, -6, 34, 13], [88, -11, 24, 11], [136, 2, 13, 10], [-118, -4, 22, 12], [-92, -10, 18, 9]].forEach((v, i) => q.fleck(v[0], v[1], v[2], v[3], i < 3 ? "#8f5840" : "#a86f50")); q.fleck(20, -14, 30, 11, "#b98563"); q.fleck(-36, -20, 26, 10, "#b98563");
    q.x.save(); [-TB, 0, TB].forEach(v => { q.x.save(); q.x.translate(TB + v, TH * 0.42); q.x.scale(2.5, 2.5); q.x.fillStyle = "#c79f77"; q.x.fill(new Path2D("M0 29 C-44 0 -47 -28 -26 -36.5 C-12 -41 -3 -32 0 -23 C3 -32 12 -41 26 -36.5 C47 -28 44 0 0 29 Z")); q.x.fillStyle = "#fffbf0"; q.x.fill(new Path2D("M0 26 C-40 0 -43 -25 -25 -33 C-12 -38 -3 -29 0 -19 C3 -29 12 -38 25 -33 C43 -25 40 0 0 26 Z")); q.x.fillStyle = "#f6e6d0"; q.x.fill(new Path2D("M0 26 C40 0 43 -25 25 -33 C12 -38 3 -29 0 -19 Z")); q.x.restore(); }); q.x.restore();
    for (let i = 0; i < 34; i++) { const l = z() * 360 - 180, b = z() * 140 - 70, nah = Math.abs(Math.abs(l) - 180) < 38 && b > -16 && b < 44; if (!nah) q.krater(l, b, 1.8 + 4.5 * z() * z(), "#c39a70", "#efdcbb"); } return q.c;
  };
  MALE.charon = () => { const q = pinsel("#b4b5be"), z = folge(37); for (let i = 0; i < 14; i++) q.fleck(z() * 360 - 180, z() * 120 - 70, 14 + z() * 18, 7 + z() * 9, i % 2 ? "#c3c4cc" : "#a6a7b1"); q.band(90, 44, "#d2664f", 3, 5); q.band(90, 60, "#b5452f", 2.6, 4); for (let i = -180; i < 180; i += 60) { q.strich([[i, 3], [i + 15, 8], [i + 30, 1], [i + 45, 6], [i + 62, 3]], "#8d8f9b", 9); q.strich([[i, 4.5], [i + 15, 9.5], [i + 30, 2.5], [i + 45, 7.5], [i + 62, 4.5]], "#dcdde3", 3.5); } for (let i = 0; i < 40; i++) q.krater(z() * 360 - 180, z() * 100 - 66, 2 + 6 * z() * z(), "#8d8f9b", "#d8d9e0"); return q.c; };
  // Die Milchstraße von oben, gemalt wie in den Büchern (kosmos.js, F.galaxie): vier Arme, helle Mitte, viele Sterne. Unsere Sonne ist rechts der Mitte in einem kleinen Seitenarm. Von Norden gesehen dreht sie sich im Uhrzeigersinn, und die Arme hängen nach
  const ARM = (arm, i) => { const w = arm * Math.PI / 2 + 0.55 + i * 0.17; return [w, 0.085 * Math.pow(1.098, i)]; };
  MALE.milchstrasse = () => {
    const c = document.createElement("canvas"), G2 = 1024, M = G2 / 2; c.width = c.height = G2; const x = c.getContext("2d"), z = folge(53); x.translate(M, M); x.scale(M, -M);
    const schein = (R, f, a) => { const v = x.createRadialGradient(0, 0, 0, 0, 0, R); v.addColorStop(0, "rgba(" + f + "," + a + ")"); v.addColorStop(0.45, "rgba(" + f + "," + a * 0.42 + ")"); v.addColorStop(1, "rgba(" + f + ",0)"); x.fillStyle = v; x.beginPath(); x.arc(0, 0, R, 0, 7); x.fill(); };
    // Band entlang einer Linie (Punkte mit halber Breite) in einem Stück; viele schmaler werdende Lagen übereinander ergeben weiche Ränder
    const band = (linie, f, a, lagen) => { for (let k = 1; k <= lagen; k++) { const u = Math.pow(1 - (k - 1) / lagen, 1.25), L = [], R = []; linie.forEach((p, i) => { const v = linie[Math.max(0, i - 1)], w = linie[Math.min(linie.length - 1, i + 1)], d = Math.hypot(w[0] - v[0], w[1] - v[1]) || 1, nx = -(w[1] - v[1]) / d * p[2] * u, ny = (w[0] - v[0]) / d * p[2] * u; L.push([p[0] + nx, p[1] + ny]); R.unshift([p[0] - nx, p[1] - ny]); }); x.fillStyle = "rgba(" + f + "," + a + ")"; x.beginPath(); L.concat(R).forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); x.fill(); } };
    const arm = (a, dick) => { const l = []; for (let i = 0; i <= 25; i += 0.5) { const p = ARM(a, i), b = Math.sin(Math.PI * Math.min(1, (i + 5) / 22) / 2) * (i > 17 ? Math.cos((i - 17) / 8 * Math.PI / 2) : 1); l.push([Math.cos(p[0]) * p[1], Math.sin(p[0]) * p[1], dick * b]); } return l; };
    schein(1, "89,140,255", 0.4); schein(0.72, "150,120,255", 0.28);
    for (let a = 0; a < 4; a++) { band(arm(a, 0.15), a % 2 ? "122,120,255" : "70,170,255", 0.055, 9); band(arm(a, 0.075), a % 2 ? "255,150,222" : "150,235,255", 0.075, 8); }
    const seite = []; for (let i = 0; i <= 20; i++) { const w = -0.62 + i * 0.06; seite.push([Math.cos(w) * (0.5 + i * 0.0022), Math.sin(w) * (0.5 + i * 0.0022), 0.04 * Math.sin(Math.PI * (i + 1) / 22)]); } band(seite, "150,235,255", 0.07, 6);      // der Seitenarm mit der Sonne
    // Sterne: die meisten in den Armen
    for (let i = 0; i < 2600; i++) { const u = Math.pow(z(), 0.6) * 25, p = ARM(i % 4, u), R = p[1] * (1 + (z() + z() + z() - 1.5) * 0.17), w = p[0] + (z() + z() + z() - 1.5) * 0.22; x.fillStyle = "rgba(" + ["255,255,255", "214,241,255", "159,220,255", "255,201,236", "255,243,196"][i % 5] + "," + (0.35 + 0.6 * z()) + ")"; x.beginPath(); x.arc(Math.cos(w) * R, Math.sin(w) * R, 0.0014 + 0.0026 * Math.pow(z(), 3), 0, 7); x.fill(); }
    x.save(); x.rotate(0.45); x.scale(1, 0.46); schein(0.36, "255,222,165", 0.95); x.restore(); schein(0.21, "255,244,212", 1); schein(0.085, "255,255,250", 1); return c;
  };
  function textur(art) {
    if (texturen[art]) return texturen[art];
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, art === "milchstrasse"); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, MALE[art]());
    gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const an = gl.getExtension("EXT_texture_filter_anisotropic"); if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 4);
    return (texturen[art] = t);
  }
  // Eine Oberfläche schon jetzt malen, damit es später mitten im Flug nicht ruckelt
  G.vormalen = art => { if (gl && !G.verloren) textur(art); };

  // ---------- Netze ----------
  function netze() {
    const d = [], ix = [], L = 96, W = 48;
    for (let i = 0; i <= W; i++) for (let j = 0; j <= L; j++) { const b = Math.PI * i / W, l = 2 * Math.PI * j / L; d.push(Math.sin(b) * Math.cos(l), Math.cos(b), -Math.sin(b) * Math.sin(l), j / L, i / W); }
    for (let i = 0; i < W; i++) for (let j = 0; j < L; j++) { const a = i * (L + 1) + j, c = a + L + 1; ix.push(a, c, a + 1, a + 1, c, c + 1); }
    kugel = vao(new Float32Array(d), [[0, 3], [1, 2]], new Uint16Array(ix));
    const s = []; for (let i = 0; i <= 128; i++) { const w = i / 128 * 2 * Math.PI; s.push(w, 0, 0, w, 1, 0); } scheibe = vao(new Float32Array(s), [[0, 3]]);
    viereck = vao(new Float32Array([-1, -1, 0, 1, -1, 0, -1, 1, 0, 1, 1, 0]), [[0, 3]]);
    const z = folge(4711), st = []; for (let i = 0; i < 1500; i++) { const y = z() * 2 - 1, w = z() * 6.2832, q = Math.sqrt(1 - y * y), g = Math.pow(z(), 6); const weit = 0.25 + 0.75 * Math.cbrt(z()); st.push(q * Math.cos(w) * weit, y * weit, q * Math.sin(w) * weit, 1.5 + 3.4 * g, z(), 0.35 + 0.65 * Math.pow(z(), 1.6), 0.6 + 2.4 * z()); } sterne = vao(new Float32Array(st), [[0, 3], [1, 4]]);
    // Sterne in der Milchstraße: in den Armen dicht, dazwischen wenige, in der Mitte ein runder Haufen; die Scheibe ist dünn
    const gs = [], GX = G.GALAXIE, ort = (a, b, h) => [0, 1, 2].map(k => GX.e1[k] * a + GX.e2[k] * b + GX.pol[k] * h); for (let i = 0; i < 2600; i++) {
      const mitte = i % 6 === 0, streu = () => z() + z() + z() - 1.5; let a, b, h; if (mitte) { a = streu() * 0.13; b = streu() * 0.13; h = streu() * 0.05; } else { const u = Math.pow(z(), 0.62) * 25, p = ARM(i % 4, u), R = p[1] * (1 + streu() * 0.13), w = p[0] + streu() * 0.17; a = Math.cos(w) * R; b = Math.sin(w) * R; h = streu() * 0.012; }
      gs.push(...ort(a, b, h), 1.1 + 2.3 * Math.pow(z(), 5), z() * (mitte ? 0.7 : 0.5) + (mitte ? 0.3 : 0), 0.3 + 0.6 * z(), 0.4 + 1.8 * z()); } galsterne = vao(new Float32Array(gs), [[0, 3], [1, 4]]);
    // Sterne bis rund 8000 Lichtjahre um die Sonne, in der dünnen Scheibe: Zwischen ihnen fliegt man hinaus
    const ms = []; for (let i = 0; i < 1800; i++) { const w = z() * 6.2832, R = 0.02 + 0.98 * Math.pow(z(), 0.8); ms.push(...ort(Math.cos(w) * R, Math.sin(w) * R, (z() + z() + z() - 1.5) * 0.12), 1.2 + 2.6 * Math.pow(z(), 5), z(), 0.35 + 0.6 * z(), 0.5 + 2 * z()); } mittelsterne = vao(new Float32Array(ms), [[0, 3], [1, 4]]);
    // Asteroidengürtel zwischen Mars und Jupiter: 2,2 bis 3,2 Einheiten von der Sonne
    const g = []; for (let i = 0; i < 1100; i++) { const w = z() * 6.2832, a = 2.15 + 1.05 * (z() + z()) / 2, y = (z() + z() - 1) * 0.16; g.push(a * Math.cos(w), y, a * Math.sin(w), 1 + 1.4 * z() * z(), 0.25 + 0.1 * z(), 0.3 + 0.45 * z(), 0); } guertel = vao(new Float32Array(g), [[0, 3], [1, 4]]);
    wolkenVao = vao(new Float32Array(5 * 160), [[0, 4], [1, 1]]); wolkenPuffer = wolkenVao.puffer;
  }
  // Bahn aus einer Punktliste (geschlossen): zwei Ecken je Punkt
  G.bahnNetz = punkte => { const n = punkte.length, d = []; for (let i = 0; i <= n; i++) { const a = punkte[i % n], b = punkte[(i + 1) % n]; [-1, 1].forEach(s => d.push(a[0], a[1], a[2], b[0], b[1], b[2], s, i / n)); } return vao(new Float32Array(d), [[0, 3], [1, 3], [2, 2]]); };

  // ---------- Start und Kamera ----------
  G.start = canvas => {
    if (gl) return !G.verloren;
    cv = canvas; try { gl = cv.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: true, depth: true }); } catch (e) { gl = null; }
    if (!gl) return false;
    try { Object.keys(QUELLE).forEach(k => { prog[k] = programm(k); }); netze(); } catch (e) { gl = null; if (window.console) console.warn(e.message); return false; }
    cv.addEventListener("webglcontextlost", e => { e.preventDefault(); G.verloren = true; if (G.aufVerlust) G.aufVerlust(); });
    return true;
  };
  G.groesse = (b, h) => { B = b; H = h; dichte = Math.min(fein, window.devicePixelRatio || 1); const x = Math.round(b * dichte), y = Math.round(h * dichte); if (cv.width !== x || cv.height !== y) { cv.width = x; cv.height = y; } };
  // Gröber zeichnen, wenn das Gerät nicht nachkommt; false: gröber geht es nicht mehr
  G.sparen = () => { if (dichte <= 0.8) return false; fein = Math.max(0.8, dichte * 0.75); G.groesse(B, H); return true; };
  const kreuz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], norm = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  G.kamera = k => {
    const v = norm([k.ziel[0] - k.auge[0], k.ziel[1] - k.auge[1], k.ziel[2] - k.auge[2]]), r = norm(kreuz(v, [0, 1, 0])), o = kreuz(r, v); K = { auge: k.auge, v: v, r: r, o: o, brenn: k.brenn, mx: k.mx, my: k.my };
    const nah = k.nah || 0.01, fern = k.fern || 900, a = 2 * k.brenn / B, b = 2 * k.brenn / H, sx = 1 - 2 * k.mx / B, sy = 2 * k.my / H - 1, t = -(fern + nah) / (fern - nah), u = -2 * fern * nah / (fern - nah);
    // Blickrichtung ist -z; Punkte kommen schon von der Kamera aus gemessen an, deshalb gibt es hier keine Verschiebung
    for (let i = 0; i < 3; i++) { vp[i * 4] = a * r[i] - sx * v[i]; vp[i * 4 + 1] = b * o[i] - sy * v[i]; vp[i * 4 + 2] = -t * v[i]; vp[i * 4 + 3] = v[i]; } vp[12] = vp[13] = vp[15] = 0; vp[14] = u;
  };
  G.punkt = p => { const x = p[0] - K.auge[0], y = p[1] - K.auge[1], z = p[2] - K.auge[2], w = x * K.v[0] + y * K.v[1] + z * K.v[2]; return w <= 1e-6 ? [0, 0, -1] : [K.mx + K.brenn * (x * K.r[0] + y * K.r[1] + z * K.r[2]) / w, K.my - K.brenn * (x * K.o[0] + y * K.o[1] + z * K.o[2]) / w, w]; };
  // Drehung der Kugel: kipp = Neigung der Achse, richtung = wohin sie kippt, dreh = Stand der Drehung (alles im Bogenmaß)
  function lage(kipp, richtung, dreh) {
    const c = Math.cos(dreh), s = Math.sin(dreh), ck = Math.cos(kipp), sk = Math.sin(kipp), cr = Math.cos(richtung), sr = Math.sin(richtung), ach = [sk * cr, ck, sk * sr], q = norm(kreuz(ach, [sr, 0, -cr])), p = kreuz(ach, q), x = [0, 1, 2].map(i => q[i] * c + p[i] * s), z = kreuz(x, ach);
    return { m: new Float32Array([x[0], x[1], x[2], ach[0], ach[1], ach[2], z[0], z[1], z[2]]), achse: ach };
  }

  G.lage = lage;

  // ---------- Ein Bild ----------
  // koerper: { art, ort, r, dreh, kipp, richtung, alpha, rand: [r, g, b], ring: [innen, außen, art] }; bahnen: { netz, farbe, alpha, dick, wo, nah }; scheine: { ort, r, farbe, alpha, art, winkel, fein, vorn }; wolken: [x, y, z, Größe, Deckkraft]
  G.bild = S => {
    if (!gl || G.verloren) return;
    const rel = p => [p[0] - K.auge[0], p[1] - K.auge[1], p[2] - K.auge[2]], nimm = n => { const p = prog[n]; gl.useProgram(p.p); if (p.uVP) gl.uniformMatrix4fv(p.uVP, false, vp); return p; };
    gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); gl.depthMask(true); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.disable(gl.CULL_FACE);
    // Himmel und Sterne (raum: 0 = man sieht die Kommandozentrale dahinter, 1 = mitten im All)
    gl.disable(gl.DEPTH_TEST); gl.depthMask(false);
    if (S.raum > 0.001) { const p = nimm("himmel"); gl.uniform2f(p.uBild, cv.width, cv.height); gl.uniform2f(p.uMitte, K.mx * dichte, (H - K.my) * dichte); gl.uniform3fv(p.uRechts, K.r); gl.uniform3fv(p.uHoch, K.o); gl.uniform3fv(p.uVorn, K.v); gl.uniform1f(p.uBrenn, K.brenn * dichte); gl.uniform1f(p.uRaum, S.raum); gl.uniform1f(p.uBand, S.band === undefined ? 1 : S.band); gl.uniform3fv(p.uPol, G.GALAXIE.pol); gl.bindVertexArray(viereck.v); gl.drawArrays(gl.TRIANGLES, 0, 3); }
    let p = nimm("stern"); const nahsterne = S.nahsterne === undefined ? 1 : S.nahsterne, punkte = (netz, ort, fern, alpha) => { gl.uniform3fv(p.uOrt, ort); gl.uniform1f(p.uFern, fern); gl.uniform1f(p.uAlpha, alpha); gl.bindVertexArray(netz.v); gl.drawArrays(gl.POINTS, 0, netz.zahl); }; gl.uniform1f(p.uPunkt, dichte); gl.uniform1f(p.uZeit, S.zeit);
    // Die Sterne am Himmel stehen wirklich im Raum, bis rund 500 Lichtjahre weit; vom Sonnensystem aus merkt man das nicht, beim Hinausfliegen schon. Von ganz draußen sind die Pünktchen am Himmel andere Galaxien
    if (nahsterne > 0.004) punkte(sterne, rel([0, 0, 0]), NAHSTERNE, (0.25 + 0.75 * S.raum) * nahsterne); if (nahsterne < 0.996) punkte(sterne, [0, 0, 0], 1e13, 0.3 * (1 - nahsterne));
    if (S.galaxie && S.galaxie.mittel > 0.004) punkte(mittelsterne, rel([0, 0, 0]), 5e8, S.galaxie.mittel);
    if (S.galaxie && S.galaxie.alpha > 0.004) {
      const X = G.GALAXIE, q = nimm("galaxie"), m = rel(X.mitte); gl.uniform3fv(q.uOrt, m); gl.uniform3fv(q.uE1, X.e1); gl.uniform3fv(q.uE2, X.e2); gl.uniform1f(q.uR, X.R); gl.uniform1f(q.uAlpha, S.galaxie.alpha); gl.activeTexture(gl.TEXTURE0); gl.uniform1i(q.uTex, 0); gl.bindTexture(gl.TEXTURE_2D, textur("milchstrasse")); gl.bindVertexArray(viereck.v); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      p = nimm("stern"); gl.uniform1f(p.uPunkt, dichte); gl.uniform1f(p.uZeit, S.zeit); punkte(galsterne, m, X.R, S.galaxie.alpha);
    }
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);
    const schein = s => { const q = nimm("schein"); gl.uniform3fv(q.uOrt, rel(s.ort)); gl.uniform3fv(q.uRechts, K.r); gl.uniform3fv(q.uHoch, K.o); gl.uniform1f(q.uR, s.r); gl.uniform4f(q.uFarbe, s.farbe[0], s.farbe[1], s.farbe[2], s.alpha); gl.uniform1f(q.uArt, s.art || 0); gl.uniform1f(q.uWinkel, s.winkel || 0); gl.uniform1f(q.uFein, s.fein || 0.02); gl.bindVertexArray(viereck.v); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); };
    // Kugeln zuerst (sie verdecken), dann alles Durchscheinende
    gl.depthMask(true); p = nimm("kugel"); gl.activeTexture(gl.TEXTURE0); gl.uniform1i(p.uTex, 0); gl.bindVertexArray(kugel.v);
    const lagen = S.koerper.map(k => lage(k.kipp || 0, k.richtung || 0, k.dreh || 0));
    S.koerper.forEach((k, i) => {
      if (k.alpha <= 0.01) return; const o = rel(k.ort), licht = norm([-k.ort[0], -k.ort[1], -k.ort[2]]);
      gl.uniform3fv(p.uOrt, o); gl.uniform1f(p.uR, k.r); gl.uniformMatrix3fv(p.uDreh, false, lagen[i].m); gl.uniform3fv(p.uLicht, k.licht || licht); gl.uniform3fv(p.uRand, k.rand || [0, 0, 0]); gl.uniform1f(p.uAlpha, k.alpha); gl.uniform1f(p.uEigen, k.art === "sonne" ? 1 : 0); gl.uniform1f(p.uRingschatten, k.ring && !k.ring[2] ? 1 : 0); gl.uniform3fv(p.uAchse, lagen[i].achse);
      gl.bindTexture(gl.TEXTURE_2D, textur(k.art)); gl.drawElements(gl.TRIANGLES, kugel.zahl, gl.UNSIGNED_SHORT, 0);
    });
    gl.depthMask(false);
    p = nimm("bahn"); gl.uniform2f(p.uBild, B, H); gl.uniform3fv(p.uOrt, rel([0, 0, 0]));
    S.bahnen.forEach(b => { if (b.alpha <= 0.01) return; gl.uniform4f(p.uFarbe, b.farbe[0], b.farbe[1], b.farbe[2], b.alpha); gl.uniform1f(p.uDick, b.dick); gl.uniform1f(p.uWo, b.wo); gl.uniform1f(p.uNah, b.nah || 0.02); gl.bindVertexArray(b.netz.v); gl.drawArrays(gl.TRIANGLE_STRIP, 0, b.netz.zahl); });
    if (S.guertel > 0.01) { p = nimm("stern"); gl.uniform1f(p.uPunkt, dichte * 1.15); gl.uniform1f(p.uZeit, 0); gl.uniform3fv(p.uOrt, rel([0, 0, 0])); gl.uniform1f(p.uFern, 1); gl.uniform1f(p.uAlpha, S.guertel); gl.bindVertexArray(guertel.v); gl.drawArrays(gl.POINTS, 0, guertel.zahl); }
    S.scheine.forEach(s => { if (s.alpha > 0.01 && !s.vorn) schein(s); });
    S.koerper.forEach((k, i) => { if (!k.ring || k.alpha <= 0.01) return; const q = nimm("ring"); gl.uniform3fv(q.uOrt, rel(k.ort)); gl.uniform1f(q.uR, k.r); gl.uniform2f(q.uWeite, k.ring[0], k.ring[1]); gl.uniformMatrix3fv(q.uDreh, false, lagen[i].m); gl.uniform3fv(q.uLicht, k.licht || norm([-k.ort[0], -k.ort[1], -k.ort[2]])); gl.uniform1f(q.uAlpha, k.alpha); gl.uniform1f(q.uArt, k.ring[2] || 0); gl.bindVertexArray(scheibe.v); gl.drawArrays(gl.TRIANGLE_STRIP, 0, scheibe.zahl); });
    gl.disable(gl.DEPTH_TEST);
    S.scheine.forEach(s => { if (s.alpha > 0.01 && s.vorn) schein(s); });
    if (S.wolken && S.wolken.length) {
      const d = new Float32Array(Math.min(160, S.wolken.length) * 5); for (let i = 0; i < d.length / 5; i++) { const w = S.wolken[i], o = rel(w); d.set([o[0], o[1], o[2], w[3], w[4]], i * 5); }
      p = nimm("wolke"); gl.uniform1f(p.uDichte, dichte); gl.bindVertexArray(wolkenVao.v); gl.bindBuffer(gl.ARRAY_BUFFER, wolkenPuffer); gl.bufferSubData(gl.ARRAY_BUFFER, 0, d); gl.drawArrays(gl.POINTS, 0, d.length / 5);
    }
    gl.bindVertexArray(null); gl.depthMask(true);
  };
  G.MALE = MALE;
  return G;
})();
