// shader.js — die Programme für die Grafikkarte (WebGL2, GLSL ES 3.00). Zusammengesetzt und benutzt in grafik.js.
// Farben sind linear und dürfen über 1 gehen; was über 1 liegt, überstrahlt (Nachbearbeitung „ende“).
// Vorsicht mit pow(): Eine Basis unter null ergibt auf den meisten Grafikkarten eine ungültige Zahl (NaN), und schon 1 - dot(a, b) kann durch Rundung
// knapp darunter liegen. Ein einziger solcher Bildpunkt wird vom Überstrahlen auf Hunderte verteilt: große schwarze Flächen, für ein Bild da und wieder weg.
// Deshalb hoch() und quad() statt pow(), und die Nachbearbeitung wirft ungültige Bildpunkte mit heil() hinaus.
"use strict";
(function (A) {
  const KOPF = "#version 300 es\nprecision highp float;\nprecision highp int;\n" +
    "float quad(float x) { return x * x; }\nfloat hoch(float x, float n) { return x > 0.0 ? pow(x, n) : 0.0; }\n" +
    // über die Bits geprüft: isnan() dürfen Übersetzer wegkürzen
    "vec3 heil(vec3 t) { uvec3 b = floatBitsToUint(t) & 0x7f800000u; return b.x == 0x7f800000u || b.y == 0x7f800000u || b.z == 0x7f800000u ? vec3(0.0) : clamp(t, 0.0, 4000.0); }\n";

  // Instanzen-Teil aller Netz-Programme: Ort + Größe, Drehung, vier Kennwerte, Farbe
  const NETZ_VS = `
layout(location=3) in vec4 iOrt; layout(location=4) in vec4 iDreh; layout(location=5) in vec4 iArt; layout(location=6) in vec4 iTon;
uniform mat4 uVP;
vec3 dreh(vec4 q, vec3 v) { return v + 2.0 * cross(q.xyz, cross(q.xyz, v) + q.w * v); }`;

  // Licht: Sonne, Umgebung und bis zu LICHTER bewegte Lichter (Schüsse, Explosionen, Triebwerke)
  const LICHT = `
uniform vec3 uKam, uSonne, uSonnenton, uHimmel, uBoden, uFerne;
uniform vec4 uLichtOrt[LICHTER]; uniform vec3 uLichtTon[LICHTER];
uniform float uZeit;
uniform vec2 uSchnitt;                       // Titelbild: links von uSchnitt.x (in Bildpunkten) sieht es aus wie 1979; uSchnitt.y = 0 schaltet ab
vec3 lampen(vec3 p, vec3 n, float weich) {
  vec3 s = vec3(0.0);
  for (int i = 0; i < LICHTER; i++) {
    vec3 d = uLichtOrt[i].xyz - p; float r = uLichtOrt[i].w; if (r <= 0.0) continue;
    float l2 = dot(d, d), ab = max(0.0, 1.0 - l2 / (r * r)); ab *= ab;
    s += uLichtTon[i] * ab * max(0.0, (dot(n, d) / sqrt(l2 + 1.0) + weich) / (1.0 + weich));
  }
  return s;
}
bool alt() { return uSchnitt.y > 0.0 && gl_FragCoord.x < uSchnitt.x; }
vec3 altlinie(float ndv) { return vec3(0.75, 0.9, 1.0) * 1.7 * smoothstep(0.66, 0.84, 1.0 - ndv); }`;

  const RAUSCH = `
uniform sampler2D uRausch;                   // kachelbar: rg = Steigung, b = Höhe, a = Abstand zum nächsten Riss
vec4 drei(vec3 p, vec3 n, out vec3 steig) {  // von drei Seiten aufgetragen; steig = Steigung der Höhe im Raum
  vec3 w = abs(n); w = w * w * w; w /= w.x + w.y + w.z;
  vec4 a = texture(uRausch, p.yz), b = texture(uRausch, p.zx), c = texture(uRausch, p.xy);
  steig = w.x * vec3(0.0, a.xy - 0.5) + w.y * vec3(b.y - 0.5, 0.0, b.x - 0.5) + w.z * vec3(c.xy - 0.5, 0.0);
  return a * w.x + b * w.y + c * w.z;
}
vec3 beule(vec3 n, vec3 steig, float k) { return normalize(n - k * (steig - dot(steig, n) * n)); }`;

  // ---------- Gestein ----------
  const gesteinVS = KOPF + `
layout(location=0) in vec3 aOrt; layout(location=1) in vec3 aNor; layout(location=2) in float aTief;` + NETZ_VS + `
out vec3 vWelt, vNor, vObj, vObjN; out float vTief; flat out vec4 vArt, vTon, vDreh;
void main() {
  vec3 p = dreh(iDreh, aOrt) * iOrt.w + iOrt.xyz;
  vWelt = p; vNor = dreh(iDreh, aNor); vObj = aOrt; vObjN = aNor; vTief = aTief; vArt = iArt; vTon = iTon; vDreh = iDreh;
  gl_Position = uVP * vec4(p, 1.0);
}`;
  // iArt: Sorte, Blitz (Treffer), Schaden 0..1, Saat; iTon: Farbton rgb, a = Dunst (0 = vorn, 1 = im Dunst der Ferne verschwunden)
  const gesteinFS = KOPF + `
in vec3 vWelt, vNor, vObj, vObjN; in float vTief; flat in vec4 vArt, vTon, vDreh; out vec4 aus;
` + LICHT + RAUSCH + `
vec3 dreh(vec4 q, vec3 v) { return v + 2.0 * cross(q.xyz, cross(q.xyz, v) + q.w * v); }
void main() {
  vec3 blick = normalize(uKam - vWelt);
  if (alt()) { float ndv = max(0.0, dot(normalize(vNor), blick)); aus = vec4(altlinie(ndv) * (1.0 - vTon.a), 1.0); return; }
  int art = int(vArt.x + 0.5);
  vec3 on = normalize(vObjN), s1, s2, q = vObj * (art >= 10 ? 1.7 : 0.42) + vArt.w;
  vec4 grob = drei(q, on, s1), fein = drei(q * 3.7 + 0.37, on, s2);
  float h = grob.b * 0.65 + fein.b * 0.35, riss = min(grob.a, fein.a * 1.6 + 0.12);
  float rau = art == 1 ? 0.55 : art == 3 || art == 4 || art == 8 ? 0.8 : art >= 10 ? 0.75 : 1.5;
  vec3 n = normalize(dreh(vDreh, beule(on, s1 * 1.1 + s2 * 0.8, rau)));
  float ndv = clamp(dot(n, blick), 0.0, 1.0), nds = dot(n, uSonne), hell = max(0.0, nds), rand = hoch(1.0 - ndv, 3.0);
  vec3 halb = normalize(uSonne + blick); float ndh = max(0.0, dot(n, halb));
  float hoehle = 1.0 - 0.45 * min(vTief, 1.0) - 0.35 * (1.0 - smoothstep(0.0, 0.5, h));
  vec3 grund, glanz = vec3(0.0), glut = vec3(0.0), rissTon = vec3(3.2, 0.9, 0.18); float spitz = 24.0, spiegel = 0.05;
  if (art == 1) {                            // Eis
    grund = mix(vec3(0.13, 0.33, 0.48), vec3(0.72, 0.88, 0.97), smoothstep(0.25, 0.75, h)); spitz = 90.0; spiegel = 0.9; rissTon = vec3(0.3, 1.6, 2.6);
    glut = vec3(0.05, 0.22, 0.34) * (quad(max(0.0, dot(blick, -uSonne) * 0.5 + 0.5)) + 0.35 * rand) * uSonnenton + vec3(0.02, 0.16, 0.26) * (1.0 - smoothstep(0.02, 0.12, riss));
  } else if (art == 2) {                     // Magma
    grund = mix(vec3(0.035, 0.03, 0.03), vec3(0.17, 0.13, 0.115), h); spiegel = 0.12;
    float puls = 0.75 + 0.25 * sin(uZeit * 2.1 + vArt.w * 40.0 + grob.b * 9.0);
    glut = (vec3(4.4, 1.05, 0.13) * (1.0 - smoothstep(0.015, 0.085, riss)) + vec3(0.8, 0.13, 0.015) * (1.0 - smoothstep(0.05, 0.28, riss))) * puls * (1.0 + 1.5 * min(vTief, 1.0));
  } else if (art == 3) {                     // Gold
    float ader = smoothstep(0.42, 0.6, grob.b + 0.25 * fein.b - 0.1);
    grund = mix(vec3(0.22, 0.17, 0.13), vec3(1.0, 0.64, 0.17), ader); spitz = 46.0; spiegel = mix(0.08, 1.5, ader); rissTon = vec3(3.0, 1.6, 0.3);
    glut = vec3(0.22, 0.12, 0.02) * ader * (0.6 + 0.4 * sin(uZeit * 3.0 + vArt.w * 31.0));
  } else if (art == 4) {                     // Eisen
    grund = mix(vec3(0.16, 0.17, 0.2), vec3(0.42, 0.45, 0.5), h) * mix(vec3(1.0), vec3(0.75, 0.5, 0.36), smoothstep(0.55, 0.8, fein.b) * 0.7); spitz = 36.0; spiegel = 0.8;
  } else if (art == 5) {                     // Kristallgestein
    float k = smoothstep(0.52, 0.62, grob.b); grund = mix(vec3(0.16, 0.15, 0.2), vec3(0.16, 0.6, 0.56), k); spitz = 70.0; spiegel = 0.2 + k; rissTon = vec3(0.3, 2.6, 2.2);
    glut = vec3(0.04, 0.75, 0.66) * k * (0.55 + 0.45 * sin(uZeit * 2.4 + grob.a * 20.0));
  } else if (art == 6) {                     // Schwerkern: schluckt das Licht, violetter Rand
    grund = vec3(0.012, 0.01, 0.018) + 0.02 * h; rissTon = vec3(1.4, 0.3, 3.4);
    glut = vec3(0.5, 0.12, 1.5) * (hoch(1.0 - ndv, 2.2) * 0.9 + (1.0 - smoothstep(0.01, 0.06, riss)) * (0.7 + 0.5 * sin(uZeit * 4.0 + grob.b * 14.0)));
  } else if (art == 7) {                     // Brutgestein: Waben, in denen etwas glimmt
    float w = smoothstep(0.06, 0.22, riss); grund = mix(vec3(0.05, 0.04, 0.06), vec3(0.24, 0.2, 0.22), w); rissTon = vec3(3.0, 0.35, 0.9);
    glut = vec3(1.5, 0.12, 0.4) * smoothstep(0.32, 0.5, riss) * (0.35 + 0.65 * hoch(0.5 + 0.5 * sin(uZeit * 3.3 + grob.b * 24.0), 3.0));
  } else if (art == 8) {                     // Blitzgestein: dunkler Schiefer, in den Adern zuckt es
    grund = mix(vec3(0.05, 0.06, 0.085), vec3(0.21, 0.23, 0.29), h); spitz = 40.0; spiegel = 0.35; rissTon = vec3(0.7, 1.7, 4.4);
    float zuck = fract(sin(floor(uZeit * 13.0) * 12.9898 + floor(grob.b * 7.0) * 78.233 + vArt.w * 311.0) * 43758.5453);
    glut = vec3(0.35, 0.9, 2.8) * (1.0 - smoothstep(0.012, 0.08, riss)) * (0.3 + 1.7 * step(0.64, zuck)) + vec3(0.03, 0.09, 0.32) * (1.0 - smoothstep(0.05, 0.32, riss));
  } else if (art == 9) {                     // Geode: außen unscheinbar, durch die Risse schimmert Amethyst
    grund = mix(vec3(0.16, 0.14, 0.13), vec3(0.46, 0.4, 0.35), h) * mix(vec3(1.0), vec3(0.86, 0.8, 0.95), smoothstep(0.45, 0.8, fein.b)); rissTon = vec3(1.1, 0.3, 2.3);
    glut = vec3(0.62, 0.14, 1.3) * (1.0 - smoothstep(0.012, 0.1, riss)) * (0.45 + 0.55 * hoch(0.5 + 0.5 * sin(uZeit * 1.7 + grob.b * 26.0 + vArt.w * 20.0), 3.0));
  } else if (art >= 10) {                    // zerbrochener Mond: Ebenen und Hochland, die Bruchfläche glüht noch (11: alter Mond, längst ausgekühlt)
    float meer = smoothstep(0.4, 0.6, texture(uRausch, vObj.xy * 0.16 + 0.2).b); grund = mix(vec3(0.17, 0.165, 0.17), vec3(0.5, 0.48, 0.46), meer) * (0.8 + 0.4 * h);
    float bruch = smoothstep(1.05, 1.5, vTief); grund = mix(grund, vec3(0.16, 0.12, 0.11) * (0.5 + h), bruch);
    glut = bruch * (vec3(2.2, 0.5, 0.07) * (1.0 - smoothstep(0.02, 0.16, riss)) + vec3(0.34, 0.06, 0.01) * smoothstep(1.4, 2.0, vTief)) * (0.8 + 0.2 * sin(uZeit * 0.7 + h * 10.0)); hoehle = mix(1.0 - 0.5 * min(vTief, 1.0), art == 11 ? 0.55 : 0.8, bruch); if (art == 11) glut *= 0.03;
  } else {                                   // Fels
    grund = mix(vec3(0.17, 0.155, 0.145), vec3(0.56, 0.52, 0.47), h); grund = mix(grund, grund * vec3(1.1, 0.92, 0.78), smoothstep(0.5, 0.75, fein.b) * 0.8);
  }
  grund *= vTon.rgb; glut *= vTon.rgb;
  float wand = smoothstep(-0.06, 0.2, nds);                                     // harte Licht-Schatten-Grenze wie im All
  vec3 umgebung = mix(uBoden, uHimmel, n.z * 0.5 + 0.5);
  vec3 licht = uSonnenton * hell * wand + umgebung + lampen(vWelt, n, 0.25);
  glanz = uSonnenton * wand * hoch(ndh, spitz) * spiegel * (spitz + 8.0) * 0.04;
  if (art == 3 || art == 4 || art == 1) glanz += (umgebung * 1.6 + lampen(vWelt, reflect(-blick, n), 0.0) * 0.5) * (spiegel * 0.5) * mix(vec3(1.0), grund, art == 1 ? 0.0 : 0.8) * (0.25 + 0.75 * rand);
  vec3 ton = grund * licht * hoehle + glanz * (art == 1 ? vec3(1.0) : mix(vec3(1.0), grund * 1.6, 0.8)) + glut;
  ton += umgebung * rand * 1.4;                                                 // Saum, damit sich Brocken vom Grund abheben
  float bruch = vArt.z * vArt.z; ton += rissTon * bruch * (1.0 - smoothstep(0.02 + 0.1 * bruch, 0.06 + 0.22 * bruch, riss));   // Schaden: die Risse glühen
  ton = mix(ton, ton * 1.5 + vec3(0.3, 0.28, 0.25), vArt.y * vArt.y * 0.6);
  ton = mix(ton, uFerne, vTon.a);
  aus = vec4(ton, 1.0);
}`;

  // ---------- Technik (Schiffe, Gegner, Kapseln, Kristalle) ----------
  const technikVS = KOPF + `
layout(location=0) in vec3 aOrt; layout(location=1) in vec3 aNor; layout(location=2) in vec3 aFarbe; layout(location=7) in vec4 aStoff;` + NETZ_VS + `
out vec3 vWelt, vNor, vObj, vObjN, vFarbe; out vec4 vStoff; flat out vec4 vArt, vTon;
void main() {
  vec3 p = dreh(iDreh, aOrt) * iOrt.w + iOrt.xyz;
  vWelt = p; vNor = dreh(iDreh, aNor); vObj = aOrt; vObjN = aNor; vFarbe = aFarbe; vStoff = aStoff; vArt = iArt; vTon = iTon;
  gl_Position = uVP * vec4(p, 1.0);
}`;
  // iArt: x = Schub (0..1, für Düsen), y = Blitz, z = Auflösen (0 ganz da, 1 weg), w = Leuchtstärke; iTon: Lackfarbe, a = Dunst
  const technikFS = KOPF + `
in vec3 vWelt, vNor, vObj, vObjN, vFarbe; in vec4 vStoff; flat in vec4 vArt, vTon; out vec4 aus;
` + LICHT + RAUSCH + `
uniform sampler2D uNebel; uniform float uNah;      // uNah: 1 = Werft (Nahaufnahme mit Blechfugen)
void main() {
  vec3 n = normalize(vNor), blick = normalize(uKam - vWelt), steig;
  if (alt()) { discard; }
  vec4 r = drei(vObj * 0.9 + 0.31, normalize(vObjN), steig);
  if (vArt.z > 0.0 && r.b < vArt.z * 1.1 - 0.05) discard;
  vec3 grund = mix(vFarbe, vFarbe * vTon.rgb, vStoff.z);
  float glanz = vStoff.x, glas = vStoff.w > 0.5 && vStoff.w < 1.5 ? 1.0 : 0.0, duese = vStoff.w > 1.5 ? 1.0 : 0.0;
  if (uNah > 0.0 && glas < 0.5 && vStoff.y < 0.5) {                                // Blechfelder verschiedener Größe, nur aus der Nähe
    vec2 m = vec2(2.3, 3.1), g = vObj.xy * m + vec2(0.31, 0.5), z = floor(g), f = fract(g); float h = fract(sin(dot(z, vec2(12.9898, 78.233))) * 43758.5453);
    if (h > 0.62) { m.x *= 2.0; z.x += 0.37 * floor(f.x * 2.0); f.x = fract(f.x * 2.0); } else if (h > 0.3) { m.y *= 2.0; z.y += 0.41 * floor(f.y * 2.0); f.y = fract(f.y * 2.0); }
    vec2 d = min(f, 1.0 - f) / m, b = fwidth(vObj.xy) * 0.8 + 0.0035; float fuge = min(smoothstep(b.x * 0.3, b.x, d.x), smoothstep(b.y * 0.3, b.y, d.y)), feld = fract(sin(dot(z, vec2(41.3, 17.7))) * 9137.13);
    float flach = smoothstep(0.35, 0.8, abs(normalize(vObjN).z)); grund *= mix(1.0, mix(0.5, 1.0, fuge) * (0.86 + 0.26 * feld), flach);
  }
  grund *= 0.78 + 0.44 * r.b; n = normalize(n - 0.12 * steig * (1.0 - glas));
  float nds = dot(n, uSonne), ndv = clamp(dot(n, blick), 0.0, 1.0), wand = smoothstep(-0.04, 0.16, nds);
  vec3 halb = normalize(uSonne + blick), spieg = reflect(-blick, n), umgebung = mix(uBoden, uHimmel, n.z * 0.5 + 0.5);
  float f0 = mix(0.04, 0.5, glanz * (1.0 - glas)), fres = f0 + (1.0 - f0) * hoch(1.0 - ndv, 5.0), spitz = mix(10.0, 90.0, glanz);
  vec3 nebel = texture(uNebel, spieg.xy * 0.33 + 0.5).rgb; nebel *= nebel;
  float st = spieg.y * 0.75 + spieg.x * 0.35; nebel += uSonnenton * (0.22 * smoothstep(0.16, 0.0, abs(st - 0.42)) + 0.05 * smoothstep(-0.2, 0.7, st)) * smoothstep(-0.1, 0.4, spieg.z + 0.2);   // heller Streif, der beim Drehen übers Blech läuft
  vec3 licht = uSonnenton * max(0.0, nds) * wand + umgebung * 1.5 + lampen(vWelt, n, 0.2);
  vec3 ton = grund * licht * (1.0 - 0.35 * glanz);
  ton += uSonnenton * wand * hoch(dot(n, halb), spitz) * (spitz + 8.0) * 0.045 * mix(f0, 0.9, glas) * mix(vec3(1.0), grund * 1.5, glanz * (1.0 - glas));
  ton += (nebel * 3.0 + umgebung * 1.2 + lampen(vWelt, spieg, 0.0) * 0.6) * fres * (0.35 + glanz) * mix(vec3(1.0), 0.4 + grund, 1.0 - glas);
  ton += umgebung * hoch(1.0 - ndv, 3.0) * 1.6;
  float leucht = vStoff.y * mix(1.0, 0.18 + 1.25 * vArt.x, duese) * vArt.w;
  ton = mix(ton, vFarbe * mix(vec3(1.0), vTon.rgb, vStoff.z) * leucht, step(0.001, vStoff.y) * (1.0 - 0.4 * step(vStoff.y, 1.0)));
  ton = mix(ton, ton * 1.7 + vec3(0.6, 0.55, 0.5), vArt.y * vArt.y * 0.7);
  if (vArt.z > 0.0) ton += vec3(3.0, 1.2, 0.3) * (1.0 - smoothstep(0.0, 0.1, r.b - (vArt.z * 1.1 - 0.05)));
  aus = vec4(mix(ton, uFerne, vTon.a), 1.0);
}`;

  // ---------- Schildblase ----------
  const blaseVS = KOPF + `
layout(location=0) in vec3 aOrt; layout(location=1) in vec3 aNor;` + NETZ_VS + `
out vec3 vWelt, vNor, vObj; flat out vec4 vArt, vTon;
void main() { vec3 p = dreh(iDreh, aOrt) * iOrt.w + iOrt.xyz; vWelt = p; vNor = dreh(iDreh, aNor); vObj = aOrt; vArt = iArt; vTon = iTon; gl_Position = uVP * vec4(p, 1.0); }`;
  // iArt: x = Grundstärke, y = Trefferstärke, z = Trefferwinkel, w = Zeit seit Treffer; iTon = Farbe
  const blaseFS = KOPF + `
in vec3 vWelt, vNor, vObj; flat in vec4 vArt, vTon; out vec4 aus; uniform vec3 uKam; uniform float uZeit;
float wabe(vec2 p) { p.x *= 1.1547; p.y += mod(floor(p.x), 2.0) * 0.5; p = abs(mod(p, 1.0) - 0.5); return abs(max(p.x * 1.5 + p.y, p.y * 2.0) - 1.0); }
void main() {
  vec3 n = normalize(vNor), b = normalize(uKam - vWelt); float rand = hoch(1.0 - abs(dot(n, b)), 2.4);
  float w = 1.0 - smoothstep(0.02, 0.12, wabe(vObj.xy * 4.5));
  vec3 t = vec3(cos(vArt.z), sin(vArt.z), 0.25); float a = acos(clamp(dot(normalize(vObj), normalize(t)), -1.0, 1.0));
  float ring = exp(-quad((a - vArt.w * 5.0) * 4.0)) * vArt.y, fleck = exp(-a * a * 5.0) * vArt.y;
  float s = rand * (vArt.x + 0.5 * vArt.y) + (w * 0.7 + 0.1) * (ring * 1.6 + fleck * 1.8) + w * rand * vArt.x * 0.6;
  aus = vec4(vTon.rgb * s, 0.0);
}`;

  // ---------- Bildchen: Funken, Glut, Rauch, Ringe (immer zur Kamera gedreht) ----------
  const bildVS = KOPF + `
layout(location=0) in vec4 iOrt; layout(location=1) in vec4 iTon; layout(location=2) in vec4 iArt;   // Ort + Halbmesser | rgb + Deckung | Sorte, Drehung, Streckung, Saat
uniform mat4 uVP; uniform vec3 uRechts, uHoch;
out vec2 vP; flat out vec4 vTon, vArt;
void main() {
  vec2 e = vec2(float(gl_VertexID & 1), float(gl_VertexID >> 1)) * 2.0 - 1.0; vP = e; vTon = iTon; vArt = iArt;
  vec2 q = vec2(e.x * iArt.z, e.y) * iOrt.w; float c = cos(iArt.y), s = sin(iArt.y); q = vec2(q.x * c - q.y * s, q.x * s + q.y * c);
  gl_Position = uVP * vec4(iOrt.xyz + uRechts * q.x + uHoch * q.y, 1.0);
}`;
  const bildFS = KOPF + `
in vec2 vP; flat in vec4 vTon, vArt; out vec4 aus; uniform sampler2D uRausch;
void main() {
  float r = length(vP), m; int s = int(vArt.x + 0.5);
  if (s == 0) { if (r > 1.0) discard; float k = 1.0 - r; m = k * k * (0.35 + 0.65 * k * k * 3.0); }                 // weiches Glühen
  else if (s == 1) { m = max(0.0, 1.0 - abs(vP.y)) * max(0.0, 1.0 - vP.x * vP.x); m *= m; }                         // Funke, gestreckt
  else if (s == 2) { if (r > 1.0) discard; float h = texture(uRausch, vP * 0.16 + vArt.w * vec2(3.7, 1.9)).b; m = smoothstep(1.0, 0.15, r + (0.5 - h) * 1.1) * 0.9; }   // Rauch
  else if (s == 3) { m = exp(-quad((r - 0.86) * 13.0)) + 0.18 * smoothstep(0.35, 0.86, r) * step(r, 0.86); }    // Ring
  else if (s == 4) { vec2 a = abs(vP); m = max(0.0, 1.0 - r) * (0.03 / (a.y + 0.03) + 0.03 / (a.x + 0.03)) + hoch(1.0 - r, 4.0) * 1.5; }   // Stern
  else if (s == 5) { m = 1.0 - smoothstep(0.72, 1.0, r); }                                                          // Scheibe
  else if (s == 7) {                                                                                                // Feuerballen: vTon.a = Alter 0..1. Der Rand wird zerfressen, die Glut fällt von Weiß über die Farbe ins Dunkle, zuletzt bleibt Ruß.
    if (r > 1.0) discard; float t = vTon.a; vec2 u = vP * 0.17 + vArt.w * vec2(5.3, 2.7); float h = texture(uRausch, u).b * 0.62 + texture(uRausch, u * 2.6 - t * 0.21).b * 0.38, k = smoothstep(1.0, 0.25, r + (0.5 - h) * (1.5 + 1.6 * t) + t * 0.5), w = k * (1.5 - 1.35 * t) * (0.55 + 0.9 * h);
    vec3 satt = vTon.rgb / max(max(vTon.r, vTon.g), max(vTon.b, 0.01)); vec3 f = vTon.rgb * smoothstep(0.1, 0.85, w) * mix(vec3(1.0), satt, min(1.0, t * 1.5)) + (vTon.rgb * 0.45 + 2.0) * smoothstep(0.85, 1.35, w); aus = vec4(f * k * (0.6 + 0.8 * h), k * (0.35 + 0.45 * t) * (1.0 - t * t)); return;
  }
  else { if (r > 1.0) discard; float k = 1.0 - r; m = k * k; }                                                      // Schatten und Dunst
  aus = vec4(vTon.rgb * m, vTon.a * m);
}`;

  // ---------- Striche: Schüsse, Strahlen, Blitze, Schweife, Zeichen ----------
  const strichVS = KOPF + `
layout(location=0) in vec4 iVon; layout(location=1) in vec4 iBis; layout(location=2) in vec4 iTon;     // Anfang + halbe Breite | Ende + Schein | rgb, a = Breite am Anfang (Anteil; negativ: ohne runde Enden; ab 2: Lichtkegel, Anteil + 2; bis -2: Strahl mit weichem Ende, -Anteil - 2)
uniform mat4 uVP; uniform vec3 uKam;
out vec2 vP; flat out float vLang, vSchein, vSpitz, vKegel; flat out vec3 vTon;
void main() {
  vec2 e = vec2(float(gl_VertexID & 1), float(gl_VertexID >> 1) * 2.0 - 1.0);
  vec3 d = iBis.xyz - iVon.xyz; float l = max(length(d), 0.0001); d /= l; vec3 m = (iVon.xyz + iBis.xyz) * 0.5;
  vec3 q = cross(d, uKam - m); q /= max(length(q), 0.0001); float weit = iVon.w * (1.0 + iBis.w * 5.0), kappe = iTon.a < 0.0 || iTon.a >= 2.0 ? 0.0 : weit;
  vec3 p = mix(iVon.xyz - d * kappe, iBis.xyz + d * kappe, e.x) + q * e.y * weit;
  vP = vec2(mix(-kappe, l + kappe, e.x), e.y * weit) / iVon.w; vLang = l / iVon.w; vSchein = iBis.w; vTon = iTon.rgb; vKegel = step(2.0, iTon.a) - step(iTon.a, -2.0); vSpitz = abs(iTon.a) - 2.0 * abs(vKegel);
  gl_Position = uVP * vec4(p, 1.0);
}`;
  const strichFS = KOPF + `
in vec2 vP; flat in float vLang, vSchein, vSpitz, vKegel; flat in vec3 vTon; out vec4 aus;
void main() {
  if (vKegel > 0.5) { float u = vP.x / max(vLang, 0.001), q = vP.y / max(mix(vSpitz, 1.0, u), 0.004); aus = vec4(vTon * exp(-q * q * 2.6) * (1.0 - smoothstep(0.25, 1.0, u)) * smoothstep(0.0, 0.02, u), 0.0); return; }   // Lichtkegel: weich zur Seite, läuft nach vorn aus
  float t = clamp(vP.x, 0.0, vLang), d = length(vec2(vP.x - t, vP.y)), b = mix(vSpitz, 1.0, t / max(vLang, 0.001)); d /= max(b, 0.02);
  float w = fwidth(d), kern = 1.0 - smoothstep(1.0 - max(w, 0.35), 1.0 + w * 0.5, d), schein = vSchein > 0.0 ? 0.34 * exp(-d * 0.75 / vSchein) * smoothstep(1.0 + vSchein * 5.0, 1.0, d) : 0.0;
  if (vKegel < -0.5) { float r = vLang - vP.x; kern *= smoothstep(0.0, 0.8, r); schein *= smoothstep(0.0, 3.5, r); }      // Strahl: am Ende weich statt abgeschnitten
  if (vTon.r < 0.0) { float u = vP.x / max(vLang, 0.001); aus = vec4(vec3(0.0), -vTon.r * (1.0 - smoothstep(1.0 - vSchein, 1.0, d)) * (1.0 - u * u) * smoothstep(0.0, 0.02, u)); return; }   // negatives Rot: Schatten statt Licht
  aus = vec4(vTon * (kern + schein) * (0.25 + 0.75 * b), 0.0);
}`;

  // ---------- Himmel: Nebel (vorab gerechnet), Sonnenschein, Sterne ----------
  const vollVS = KOPF + `
out vec2 vUV; void main() { vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2)); vUV = p; gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0); }`;
  const himmelFS = KOPF + `
in vec2 vUV; out vec4 aus; uniform sampler2D uNebel; uniform vec2 uFeld, uVersatz, uSonnenort; uniform vec3 uSonnenton, uGrund; uniform float uStaerke, uDreh;
uniform vec4 uLoch;                          // xy = Ort im Bild (0..1), z = Halbmesser im Verhältnis zur Bildhöhe, w = Stärke; biegt den Himmel
void main() {
  vec2 p = (vUV - 0.5) * uFeld;
  if (uLoch.w > 0.0) { vec2 d = p - (uLoch.xy - 0.5) * uFeld; float r = length(d) / (uLoch.z * uFeld.y); p -= d * min(0.92, uLoch.w / (r * r + 0.12)); }
  float c = cos(uDreh), s = sin(uDreh); p = vec2(p.x * c - p.y * s, p.x * s + p.y * c);
  vec3 a = texture(uNebel, p * 0.00036 + uVersatz * 0.000022 + 0.5).rgb, b = texture(uNebel, p.yx * 0.00055 + uVersatz.yx * 0.000045 + 0.23).rgb;
  vec3 t = a * a * uStaerke + b * b * uStaerke * 0.35 + uGrund;
  vec2 d = p - uSonnenort; float l = length(d); t += uSonnenton * (0.016 * exp(-l * 0.0018) + 0.07 * exp(-l * 0.006));
  aus = vec4(t, 1.0);
}`;
  const nebelFS = KOPF + `
in vec2 vUV; out vec4 aus; uniform vec3 uA, uB, uC; uniform float uSaat;
float z(vec2 p) { p = fract(p * vec2(123.34, 456.21) + uSaat * 0.131); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float r(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * f * (f * (f * 6.0 - 15.0) + 10.0); return mix(mix(z(i), z(i + vec2(1, 0)), f.x), mix(z(i + vec2(0, 1)), z(i + vec2(1, 1)), f.x), f.y); }
float w(vec2 p) { float s = 0.0, a = 0.5; for (int i = 0; i < 6; i++) { s += a * r(p); p = mat2(1.62, 1.18, -1.18, 1.62) * p + 7.3; a *= 0.5; } return s; }
void main() {
  vec2 p = vUV * 4.2 + uSaat; vec2 q = vec2(w(p), w(p + 5.2)), k = vec2(w(p + 3.4 * q + 1.7), w(p + 3.1 * q + 8.3)); float f = w(p + 3.2 * k);
  float faden = hoch(1.0 - abs(w(p * 1.7 + 2.0 * q) * 2.0 - 1.0), 5.0);
  vec3 t = uA * smoothstep(0.3, 0.85, f) + uB * smoothstep(0.42, 0.95, k.x) * f * 1.3 + uC * faden * smoothstep(0.35, 0.8, k.y) * 0.8;
  t *= smoothstep(0.12, 0.62, w(p * 0.6 + 11.0)); aus = vec4(sqrt(max(t, 0.0)), 1.0);
}`;
  // Kachelbares Rauschen für alle Oberflächen
  const rauschFS = KOPF + `
in vec2 vUV; out vec4 aus;
vec2 z2(vec2 p, float n) { p = mod(p, n); vec3 q = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973)); q += dot(q, q.yzx + 33.33); return fract((q.xx + q.yz) * q.zy); }
float g(vec2 p, float n) {
  vec2 i = floor(p), f = fract(p), u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  #define E(o) dot(z2(i + o, n) * 2.0 - 1.0, f - o)
  return mix(mix(E(vec2(0, 0)), E(vec2(1, 0)), u.x), mix(E(vec2(0, 1)), E(vec2(1, 1)), u.x), u.y);
}
vec2 zelle(vec2 p, float n) {                // x = Abstand zum nächsten Punkt, y = Abstand zur Zellgrenze
  vec2 i = floor(p), f = fract(p); float a = 9.0, b = 9.0;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 o = vec2(float(x), float(y)); float d = length(o + z2(i + o, n) - f); if (d < a) { b = a; a = d; } else if (d < b) b = d; }
  return vec2(a, b - a);
}
float hoehe(vec2 p) {
  float s = 0.0, a = 0.55, n = 5.0; for (int i = 0; i < 6; i++) { s += a * g(p * n, n); a *= 0.52; n *= 2.0; }
  float d1 = zelle(p * 9.0, 9.0).x, d2 = zelle(p * 21.0, 21.0).x;                 // kleine Einschläge
  s -= 0.20 * (1.0 - smoothstep(0.0, 0.34, d1)); s += 0.07 * exp(-quad((d1 - 0.38) * 14.0)); s -= 0.10 * (1.0 - smoothstep(0.0, 0.30, d2));
  return 0.5 + s * 0.85;
}
void main() {
  float e = 1.0 / 256.0, h = hoehe(vUV), hx = hoehe(vUV + vec2(e, 0.0)), hy = hoehe(vUV + vec2(0.0, e));
  float warp = g(vUV * 6.0, 6.0); vec2 q = vUV + 0.05 * vec2(warp, g(vUV * 6.0 + 3.0, 6.0));
  aus = vec4(clamp(vec2(hx - h, hy - h) / e * 0.055 + 0.5, 0.0, 1.0), clamp(h, 0.0, 1.0), clamp(zelle(q * 6.0, 6.0).y, 0.0, 1.0));
}`;
  const sternVS = KOPF + `
layout(location=0) in vec4 aStern;           // x, y (0..1), Tiefe, Helligkeit
uniform vec2 uFeld, uVersatz; uniform float uZeit, uPunkt; out vec3 vTon;
void main() {
  float t = aStern.z; vec2 p = fract(aStern.xy + uVersatz * t / (uFeld * 1.1)); gl_Position = vec4((p * 2.0 - 1.0) * 1.1, 0.0, 1.0);
  float f = fract(aStern.w * 91.7), hell = aStern.w * aStern.w * (0.8 + 0.2 * sin(uZeit * (0.7 + f * 2.0) + f * 40.0));
  vTon = mix(vec3(0.7, 0.82, 1.0), vec3(1.0, 0.84, 0.66), f) * hell * 1.5; gl_PointSize = uPunkt * (1.0 + 2.2 * aStern.w * aStern.w + t * 3.0);
}`;
  const sternFS = KOPF + `
in vec3 vTon; out vec4 aus; void main() { float r = length(gl_PointCoord - 0.5) * 2.0; aus = vec4(vTon * max(0.0, 1.0 - r) * (1.0 - r * 0.5), 0.0); }`;

  // ---------- Planeten im Hintergrund (Kugelnetz) ----------
  // iArt.x: 0 Eiswelt, 1 Glutwelt, 2 Gasriese, 3 Erde; iTon.a = Dunst
  const planetFS = KOPF + `
in vec3 vWelt, vNor, vObj, vObjN; in float vTief; flat in vec4 vArt, vTon, vDreh; out vec4 aus;
` + LICHT + RAUSCH + `
void main() {
  vec3 n = normalize(vNor), b = normalize(uKam - vWelt), o = normalize(vObj), s1, s2;
  if (alt()) { aus = vec4(altlinie(max(0.0, dot(n, b))) * 0.7, 1.0); return; }
  int art = int(vArt.x + 0.5); vec4 g = drei(o * 0.55 + 0.1, o, s1), f = drei(o * 1.9 + 0.6, o, s2); float h = g.b * 0.7 + f.b * 0.3, ndv = clamp(dot(n, b), 0.0, 1.0), nds = dot(n, uSonne); vec3 t, glut = vec3(0.0), luft;
  if (art == 0) { t = mix(vec3(0.16, 0.34, 0.46), vec3(0.8, 0.9, 0.96), smoothstep(0.36, 0.62, h)); t *= 0.65 + 0.35 * smoothstep(0.01, 0.07, min(g.a, f.a + 0.05)); luft = vec3(0.25, 0.6, 0.85); }
  else if (art == 1) { t = mix(vec3(0.05, 0.035, 0.03), vec3(0.2, 0.12, 0.09), h); float k = 1.0 - smoothstep(0.01, 0.1, min(g.a, f.a * 1.7 + 0.03)); glut = vec3(2.6, 0.55, 0.07) * k * (0.7 + 0.3 * sin(uZeit * 0.6 + h * 12.0)) + vec3(0.9, 0.16, 0.02) * smoothstep(0.42, 0.2, g.b); luft = vec3(1.0, 0.3, 0.08); }
  else if (art == 2) { float y = o.y * 5.0 + 0.9 * (g.b - 0.5) + 0.35 * f.b; float w = texture(uRausch, vec2(y * 0.11, 0.3 + 0.02 * uZeit * 0.05)).b; t = mix(vec3(0.1, 0.24, 0.17), vec3(0.62, 0.74, 0.46), smoothstep(0.3, 0.7, w)); t = mix(t, vec3(0.24, 0.13, 0.3), smoothstep(0.55, 0.8, texture(uRausch, vec2(y * 0.05 + 0.4, 0.7)).b)); luft = vec3(0.3, 0.8, 0.45); }
  else { float land = smoothstep(0.5, 0.56, g.b); t = mix(vec3(0.02, 0.07, 0.16), vec3(0.14, 0.17, 0.08), land); float wolke = smoothstep(0.5, 0.72, texture(uRausch, o.xy * 0.7 + vec2(uZeit * 0.0012, 0.4)).b); t = mix(t, vec3(0.75), wolke * 0.85); glut = vec3(0.9, 0.5, 0.16) * land * step(0.62, f.b) * smoothstep(0.05, -0.15, nds) * 0.5; luft = vec3(0.25, 0.5, 1.0); }
  float tag = smoothstep(-0.12, 0.3, nds), rand = hoch(1.0 - ndv, 3.2);
  vec3 ton = t * (uSonnenton * max(0.0, nds) * tag * 0.8 + uHimmel * 0.35) + glut + luft * rand * (0.75 * tag + 0.04) * uSonnenton * 0.55;
  aus = vec4(mix(ton * vTon.rgb, uFerne, vTon.a), 1.0);
}`;
  // Ring um die Eiswelt, Akkretionsscheibe des Lochs: flache Platten mit eigenem Muster
  const scheibeVS = KOPF + `
uniform mat4 uVP; uniform vec3 uOrt, uAchseX, uAchseY; out vec2 vP;
void main() { vec2 e = vec2(float(gl_VertexID & 1), float(gl_VertexID >> 1)) * 2.0 - 1.0; vP = e; gl_Position = uVP * vec4(uOrt + uAchseX * e.x + uAchseY * e.y, 1.0); }`;
  const ringFS = KOPF + `
in vec2 vP; out vec4 aus; uniform sampler2D uRausch; uniform vec3 uTon; uniform float uZeit;
void main() { float r = length(vP); if (r > 1.0 || r < 0.56) discard; float s = texture(uRausch, vec2(r * 2.3, 0.37)).b * texture(uRausch, vec2(r * 9.0, 0.81)).b, k = smoothstep(0.56, 0.6, r) * smoothstep(1.0, 0.95, r) * smoothstep(0.012, 0.03, abs(r - 0.83));
  float a = k * smoothstep(0.1, 0.42, s) * 0.8; aus = vec4(uTon * a * 0.6, a * 0.55); }`;
  const lochFS = KOPF + `
in vec2 vP; out vec4 aus; uniform sampler2D uRausch; uniform float uZeit, uOffen; uniform vec3 uTon;
void main() {                                // Schwarzes Loch: Schattenscheibe, Lichtring, Scheibe vorn und (gebogen) dahinter
  vec2 p = vP * 3.4; float r = length(p); vec3 t = vec3(0.0); float deck = 0.0;
  float schatten = 1.0 - smoothstep(0.92, 1.0, r); deck = schatten;
  float bogen = exp(-quad((r - 1.09) * 9.0)); t += uTon * vec3(1.0, 0.86, 0.7) * bogen * 1.6;
  vec2 q = vec2(p.x, p.y / 0.26); float rs = length(q), w = atan(q.y, q.x);      // Scheibe, stark gekippt
  vec2 m = vec2(rs * 0.17 - uZeit * 0.05, w * 0.4775 + uZeit * 0.32 / (0.4 + rs * 0.5)); float mu = texture(uRausch, m).b * 0.7 + texture(uRausch, m * 2.7 + 0.3).b * 0.45;
  float dicht = smoothstep(1.25, 1.7, rs) * smoothstep(3.35, 2.0, rs) * smoothstep(0.28, 0.85, mu), doppler = 1.0 + 0.65 * (p.x / max(rs, 0.4));
  vec3 heiss = mix(uTon * vec3(1.0, 0.36, 0.1), vec3(1.0, 0.86, 0.66), smoothstep(2.6, 1.3, rs)) * dicht * doppler * doppler * 1.5;
  float vorn = step(p.y, 0.0); float verdeckt = schatten * (1.0 - vorn); t = t * (1.0 - schatten) + heiss * (1.0 - verdeckt);
  float rb = r + 0.16 * p.y; vec2 mb = vec2(rb * 0.4 - uZeit * 0.05, atan(p.y, p.x) * 0.4775 + uZeit * 0.1); float hinten = smoothstep(1.06, 1.2, r) * smoothstep(1.85, 1.25, rb) * smoothstep(0.3, 0.8, texture(uRausch, mb).b * 0.7 + texture(uRausch, mb * 2.3).b * 0.4);
  t += uTon * vec3(1.0, 0.5, 0.2) * hinten * 0.75 * (1.0 - schatten); t *= uOffen;
  float aussen = smoothstep(3.4, 2.4, length(p)); aus = vec4(t * aussen, deck * uOffen);
}`;

  // ---------- Wurmloch: Wand der Röhre ----------
  const roehreVS = KOPF + `
layout(location=0) in vec3 aRohr;            // Winkel (0..1), Länge (0..1)
uniform mat4 uVP; uniform float uRadius, uLang, uZeit, uFahrt; uniform vec4 uKurve; out vec2 vR; out float vZ;
void main() { float w = aRohr.x * 6.2831853, z = 420.0 - aRohr.y * (uLang + 420.0); float r = uRadius * (1.0 + 0.06 * sin(w * 3.0 + z * 0.004 + uZeit)); vec2 b = z < 0.0 ? uKurve.xy * z * z * 1e-7 : vec2(0.0); vR = vec2(aRohr.x, (uFahrt - z) / 1400.0); vZ = max(0.0, -z / uLang); gl_Position = uVP * vec4(cos(w) * r + b.x, sin(w) * r + b.y, z, 1.0); }`;
  const roehreFS = KOPF + `
in vec2 vR; in float vZ; out vec4 aus; uniform sampler2D uRausch; uniform vec3 uTonA, uTonB, uFerne; uniform float uZeit;
void main() {                                // lange Schlieren in Flugrichtung, dazu Lichtringe, die vorbeiziehen
  float a = texture(uRausch, vec2(vR.x * 2.0 + vR.y * 0.10, vR.y * 0.22)).b, b = texture(uRausch, vec2(vR.x * 5.0 - vR.y * 0.16, vR.y * 0.13 + 0.4)).b, c = texture(uRausch, vec2(vR.x * 11.0 + vR.y * 0.05, vR.y * 0.09)).b;
  float schliere = smoothstep(0.45, 0.85, b) * 0.7 + smoothstep(0.55, 0.9, c) * 0.5, y = fract(vR.y * 1.2), ring = exp(-quad((y - 0.5) * 26.0)) + 0.25 * exp(-quad((y - 0.5) * 5.0));
  vec3 t = uTonA * (0.05 + 0.42 * smoothstep(0.35, 0.85, a)) + uTonB * schliere * (0.10 + 0.4 * a) + (uTonB * 0.7 + uTonA * 0.4) * ring * (0.16 + 0.3 * a);
  aus = vec4(mix(t, uFerne, smoothstep(0.25, 1.0, vZ)), 1.0);
}`;

  // ---------- Nachbearbeitung ----------
  const hellFS = KOPF + `
in vec2 vUV; out vec4 aus; uniform sampler2D uBild; uniform vec2 uPix; uniform float uSchwelle;
vec3 h(vec3 t) { t = heil(t); float m = max(t.r, max(t.g, t.b)); t *= min(1.0, 24.0 / max(m, 0.001)); float k = clamp(m - uSchwelle + 0.35, 0.0, 0.7); k = k * k / 1.4; return t * max(k, m - uSchwelle) / max(m, 0.001); }
void main() { aus = vec4((h(texture(uBild, vUV + uPix * vec2(-1, -1)).rgb) + h(texture(uBild, vUV + uPix * vec2(1, -1)).rgb) + h(texture(uBild, vUV + uPix * vec2(-1, 1)).rgb) + h(texture(uBild, vUV + uPix * vec2(1, 1)).rgb)) * 0.25, 1.0); }`;
  const abFS = KOPF + `
in vec2 vUV; out vec4 aus; uniform sampler2D uBild; uniform vec2 uPix;
void main() { vec3 s = texture(uBild, vUV).rgb * 4.0; s += texture(uBild, vUV - uPix).rgb + texture(uBild, vUV + uPix).rgb + texture(uBild, vUV + vec2(uPix.x, -uPix.y)).rgb + texture(uBild, vUV + vec2(-uPix.x, uPix.y)).rgb; aus = vec4(s / 8.0, 1.0); }`;
  const aufFS = KOPF + `
in vec2 vUV; out vec4 aus; uniform sampler2D uBild; uniform vec2 uPix; uniform float uAnteil;
void main() { vec3 s = texture(uBild, vUV + vec2(-uPix.x * 2.0, 0.0)).rgb + texture(uBild, vUV + vec2(uPix.x * 2.0, 0.0)).rgb + texture(uBild, vUV + vec2(0.0, uPix.y * 2.0)).rgb + texture(uBild, vUV - vec2(0.0, uPix.y * 2.0)).rgb;
  s += 2.0 * (texture(uBild, vUV + vec2(-uPix.x, uPix.y)).rgb + texture(uBild, vUV + uPix).rgb + texture(uBild, vUV + vec2(uPix.x, -uPix.y)).rgb + texture(uBild, vUV - uPix).rgb); aus = vec4(s / 12.0 * uAnteil, 1.0); }`;
  const endeFS = KOPF + `
in vec2 vUV; out vec4 aus; uniform sampler2D uBild, uSchein; uniform vec2 uFeld; uniform float uScheinkraft, uZeit, uRot, uWeiss, uFarbsaum, uBelichtung, uGrau; uniform vec4 uWelle[4]; uniform vec4 uLoch; uniform vec3 uTiefen, uHoehen; uniform vec2 uSchnitt; uniform float uPunkte;
vec3 film(vec3 x) { return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0); }
float korn(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
void main() {
  vec2 uv = vUV, p = (vUV - 0.5) * uFeld, ab = vec2(0.0);
  for (int i = 0; i < 4; i++) if (uWelle[i].w > 0.0) { vec2 d = p - uWelle[i].xy; float l = length(d) + 0.001, x = (l - uWelle[i].z) / 46.0; ab -= d / l * uWelle[i].w * exp(-x * x) * 22.0 * smoothstep(8.0, 70.0, l); }   // Druckwellen verbiegen das Bild
  if (uLoch.w > 0.0) { vec2 d = p - uLoch.xy; float l = length(d) / uLoch.z; ab -= d * min(0.7, uLoch.w / (l * l * l * 6.0 + 0.8)) * smoothstep(5.0, 1.0, l); }
  uv += ab / uFeld;
  vec2 mitte = uv - 0.5; float saum = uFarbsaum + min(length(ab) * 0.00022, 0.006);
  vec3 t = saum > 0.0002 ? vec3(texture(uBild, uv + mitte * saum).r, texture(uBild, uv).g, texture(uBild, uv - mitte * saum).b) : texture(uBild, uv).rgb; t = heil(t);
  if (uSchnitt.y > 0.0 && gl_FragCoord.x * uPunkte < uSchnitt.x) t = vec3(0.7, 0.88, 1.0) * smoothstep(0.55, 1.3, max(t.r, max(t.g, t.b))) * 1.5;      // links vom Schnitt: Vektorbildschirm
  t += heil(texture(uSchein, uv).rgb) * uScheinkraft; t *= uBelichtung;
  float r2 = dot(vUV - 0.5, vUV - 0.5); t *= 1.0 - 0.75 * r2; t = film(t);
  float hell = dot(t, vec3(0.3, 0.6, 0.1)); t = mix(t, vec3(hell), uGrau);
  t = mix(t, t * uHoehen, hell) + uTiefen * (1.0 - hell) * (1.0 - hell);
  t = pow(max(t, 0.0), vec3(1.0 / 2.2));
  t = mix(t, vec3(0.75, 0.03, 0.02), uRot * smoothstep(0.08, 0.5, r2)); t = mix(t, vec3(1.0), uWeiss);
  t += (korn(gl_FragCoord.xy + fract(uZeit) * 91.0) - 0.5) * 0.022;
  if (uSchnitt.y > 0.0) { float x = gl_FragCoord.x * uPunkte - uSchnitt.x; t += vec3(0.8, 0.92, 1.0) * exp(-abs(x) * 0.05) * 0.9 * uSchnitt.y; }
  aus = vec4(t, 1.0);
}`;

  A.Shader = { gesteinVS, gesteinFS, technikVS, technikFS, blaseVS, blaseFS, bildVS, bildFS, strichVS, strichFS, vollVS, himmelFS, nebelFS, rauschFS, sternVS, sternFS, planetFS, scheibeVS, ringFS, lochFS, roehreVS, roehreFS, hellFS, abFS, aufFS, endeFS };
})(window.AST);
