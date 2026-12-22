// gl_effekte.js — Teilchen und Zeichen: Funken, Staub, Torfspritzer, Wasser, Rauch, Feuer, Nebelschwaden, Regen, Laub, Geisternebel.
// Technik aus „Der Zehnte“: Tupfer (immer zur Kamera), Zeichen (flach am Boden), Bänder; vormultipliziert gemischt (Deckung 0 = leuchtet, 1 = deckt).
// Setzt G3 und SW voraus, nutzt GEL.tritt für den Boden (in Räumen 0). Alles hängt an G3.fx. Je Bild: fx.neuesBild(t, dt, W), dann die dauernden
// Rezepte (rauch, feuer, nebelschwaden, regen …), dann fx.zeichneZeichen(vp) und fx.zeichneRest(vp, rechts, oben). fx.hoere() hängt sich an die Nachrichten.
// Dunst: fx.dunst = [r, g, b], fx.dunstS = Dichte je Meter (Uniforms uDunst, uDunstS); fx.licht = Farbe des Tageslichts für alles, was nicht selbst leuchtet (uLicht).
"use strict";
(function () {
  const MAXT = 1400, MAXZ = 200, MAXB = 600, MAXTEILE = 620, TAU = Math.PI * 2, rausch = SW.rausch;
  let pT, pZ, pB, vaT, vaZ, vaB, bT, bZ, bB; const dT = new Float32Array(MAXT * 12), dZ = new Float32Array(MAXZ * 16), dB = new Float32Array(MAXB * 8); let nT = 0, nZ = 0, nB = 0;
  const TYP = { glut: 0, flamme: 1, funke: 2, rauch: 3, blatt: 4, nebel: 5, splitter: 6, stern: 7, strahl: 8, regen: 9, tropfen: 10 };
  const ZEICHEN = { ring: 0, fleck: 1, hieb: 2, brand: 3, dreck: 4, welle: 5, schein: 6, kreis: 7 };
  const RAUSCH = `float h1(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); } float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y); } float fb(vec2 p){ return .5*vn(p)+.3*vn(p*2.1+3.)+.2*vn(p*4.3+7.); }`;
  // Dunst: Deckendes geht in die Dunstfarbe über, Leuchtendes wird nur schwächer (ferne Feuer bleiben zählbar)
  const DUNST = `float f=1.-exp(-vD*uDunstS); o.rgb=o.rgb*(1.-f*(o.a>.001?1.:.55))+uDunst*o.a*f;`;
  const VT = `in vec4 aI0,aI1,aI2; uniform mat4 uVP; uniform vec3 uRe,uOb; out vec2 vQ; out vec4 vF; flat out vec2 vA; out float vD; void main(){ vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.; vQ=q; vF=aI1; vA=aI2.xy; int t=int(aI2.x+.5); vec2 e=q; if(t==9) e.x*=.06; float c=cos(aI2.z),s=sin(aI2.z); vec2 r=vec2(e.x*c-e.y*s,e.x*s+e.y*c)*aI0.w; r.y*=aI2.w;
    vec3 ob=(t==1||t==8||t==9)?vec3(0,1,0):uOb; if(t==1) r.y+=aI0.w*aI2.w*.72; gl_Position=uVP*vec4(aI0.xyz+uRe*r.x+ob*r.y,1); vD=gl_Position.w; }`;
  const FT = `in vec2 vQ; in vec4 vF; flat in vec2 vA; in float vD; uniform float uT,uDunstS; uniform vec3 uDunst,uLicht; out vec4 o; ${RAUSCH}
    void main(){ int t=int(vA.x+.5); float r=length(vQ),a; vec3 c=vF.rgb; if((t>=3&&t<=6)||t>=9) c*=uLicht;
      if(t==0){ a=max(0.,1.-r); a*=a; o=vec4(c*a*vF.a,0); }
      else if(t==1){ vec2 q=vQ; q.y=q.y*.5+.5; float n=fb(vec2(q.x*1.7+vA.y*9.,q.y*1.9-uT*2.1+vA.y*5.)); q.x+=(n-.5)*.9*q.y; float w=(1.-q.y)*.62*sqrt(max(0.,q.y*4.+.05)); w=min(w,.5); float k=smoothstep(w,w*.15,abs(q.x))*smoothstep(1.,.55,q.y+n*.28)*smoothstep(0.,.07,q.y); float h=k*(1.25-q.y); vec3 f=mix(c*.55,c*1.5,smoothstep(.15,.6,h)); f=mix(f,vec3(1.,.93,.72)*1.7,smoothstep(.55,1.,h)); o=vec4(f*k*vF.a*1.9,k*.25); }
      else if(t==2){ a=max(0.,1.-r); a=a*a*a*1.6; o=vec4((c+a*.5)*a*vF.a,0); }
      else if(t==3){ float n=fb(vQ*1.5+vA.y*13.); a=smoothstep(1.,.2,r+n*.55-.2)*vF.a*smoothstep(.35,1.6,vD); o=vec4(c*a*(.82+.3*n+.14*vQ.y),a); }
      else if(t==4){ a=step(abs(vQ.x)*1.9+abs(vQ.y),1.)*vF.a; o=vec4(c*a*(.7+.5*step(0.,vQ.x)),a); }
      else if(t==5){ float n=vn(vQ*1.3+vec2(vA.y*7.+uT*.04,vA.y*3.))*.65+vn(vQ*2.9+vec2(vA.y*11.-uT*.07,2.))*.35; a=smoothstep(1.,.15,r)*smoothstep(.12,.75,n)*vF.a*smoothstep(.5,3.5,vD); o=vec4(c*a,a); }
      else if(t==6){ a=step(max(abs(vQ.x),abs(vQ.y)),.8)*vF.a; o=vec4(c*a*(.75+.4*step(vQ.y,0.)),a); }
      else if(t==7){ float s=max(0.,1.-abs(vQ.x)*7.)*max(0.,1.-abs(vQ.y))+max(0.,1.-abs(vQ.y)*7.)*max(0.,1.-abs(vQ.x)); a=s+pow(max(0.,1.-r),3.); o=vec4(c*a*vF.a,0); }
      else if(t==8){ float y=vQ.y*.5+.5; a=smoothstep(1.,0.,abs(vQ.x))*(1.-y)*(1.-y)*smoothstep(0.,.05,y); o=vec4(c*a*vF.a,0); }
      else if(t==9){ a=(1.-abs(vQ.x))*smoothstep(1.,.2,abs(vQ.y))*vF.a; o=vec4(c*a,a*.5); }
      else { a=smoothstep(1.,.55,r)*vF.a; o=vec4(c*a*(.8+.6*smoothstep(.5,-.6,vQ.y-vQ.x)),a); }
      ${DUNST} }`;
  const VZ = `in vec4 aI0,aI1,aI2,aI3; uniform mat4 uVP; out vec2 vQ; out vec4 vF,vP; flat out vec2 vA; out float vD; void main(){ vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.; vQ=q; vF=aI2; vP=aI3; vA=aI1.zw; vec2 r=q*aI1.xy; float c=cos(aI0.w),s=sin(aI0.w); gl_Position=uVP*vec4(aI0.x+r.x*c-r.y*s,aI0.y,aI0.z+r.x*s+r.y*c,1); vD=gl_Position.w; }`;
  // vA = (Art, Fortschritt p 0..1), vP = Zusatzwerte
  const FZ = `in vec2 vQ; in vec4 vF,vP; flat in vec2 vA; in float vD; uniform float uT,uDunstS; uniform vec3 uDunst,uLicht; out vec4 o; ${RAUSCH}
    float ri(float r,float m,float b){ return smoothstep(b,b*.25,abs(r-m)); }
    void main(){ int t=int(vA.x+.5); float p=vA.y,r=length(vQ),w=atan(vQ.y,vQ.x),a=0.; vec3 c=vF.rgb;
      if(t==0){ a=ri(r,.15+.8*p,.05+.06*p)*(1.-p); o=vec4(c*a*vF.a,a*vF.a*vP.x); }
      else if(t==1){ a=smoothstep(1.,.1,r)*vF.a*(1.-p*p); o=vec4(c*uLicht*a,a); }
      else if(t==2){ float h=vP.x; float x=(w*vP.y+h)/(2.*h); if(r>1.||x<0.||x>1.) discard; float kopf=min(1.,p*1.6),z=kopf-x; if(z<0.) discard; float s=exp(-z*4.2)*smoothstep(0.,.03,z+.015); float b=smoothstep(.5,.9,r)*smoothstep(1.,.93,r); a=b*s*(1.-smoothstep(.55,1.,p)); a+=ri(r,.94,.03)*s*(1.-p)*.5; o=vec4(c*a*vF.a,a*vF.a*.35); }
      else if(t==3){ float e=fb(vQ*3.+vP.x*9.)*.6+r*.75; a=smoothstep(.95,.35,e)*vF.a*(1.-p*p); o=vec4(c*uLicht*a,a); }
      else if(t==4){ float e=fb(vQ*2.4+vP.x*17.)*.8+r*.7; float k=smoothstep(.86,.66,e)*smoothstep(1.,.85,r); float sp=smoothstep(.7,.8,vn(vQ*8.+vP.x*31.))*smoothstep(1.,.5,r); a=max(k,sp*.8)*vF.a*(1.-p*p*p); o=vec4(c*uLicht*a,a); }
      else if(t==5){ for(int i=0;i<3;i++){ float k=clamp(p*1.3-float(i)*.16,0.,1.); a+=ri(r,.1+.86*k,.035+.03*k)*(1.-k)*step(.001,k); } a*=.5+.5*step(0.,sin(w*1.5+vP.x*20.)+.75); o=vec4(c*uLicht*a*vF.a,a*vF.a*.35); }
      else if(t==6){ a=max(0.,1.-r); a*=a*vF.a*(1.-p); o=vec4(c*a,0); }
      else { a=ri(r,.9,.06)*(.5+.5*vn(vec2(w*3.,uT*.4+vP.x*9.)))*vF.a*(1.-p); o=vec4(c*a,a*.3); }
      ${DUNST} }`;
  const VB = `in vec4 aI0,aI1; uniform mat4 uVP; out vec4 vF; out float vS; void main(){ vF=vec4(aI1.rgb,1); vS=aI1.a; gl_Position=uVP*vec4(aI0.xyz,1); }`;
  const FB_ = `in vec4 vF; in float vS; out vec4 o; void main(){ float k=clamp(1.-abs(vS),0.,1.); float a=k*k; o=vec4(vF.rgb*a+vec3(1.)*pow(k,8.)*dot(vF.rgb,vec3(.4)),0); }`;

  function instanz(va, buf, felder, stride, teiler) {
    const gl = G3.gl; gl.bindVertexArray(va); gl.bindBuffer(gl.ARRAY_BUFFER, buf); for (let i = 0; i < felder; i++) { gl.enableVertexAttribArray(4 + i); gl.vertexAttribPointer(4 + i, 4, gl.FLOAT, false, stride, i * 16); gl.vertexAttribDivisor(4 + i, teiler); } gl.bindVertexArray(null);
  }
  const FX = G3.fx = { TYP, ZEICHEN, teile: [], marken: [], zeit: 0, dt: 0, dunst: [0.6, 0.62, 0.62], dunstS: 0, licht: [1, 1, 1], wind: [0.5, 0.12], wasser: 0, innen: false, spar: false, zahl: { tupfer: 0, zeichen: 0 } };
  FX.start = function () {
    const gl = G3.gl; pT = G3.programm(VT, FT, "tupfer"); pZ = G3.programm(VZ, FZ, "zeichen"); pB = G3.programm(VB, FB_, "band");
    const neu = (d) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d.byteLength, gl.DYNAMIC_DRAW); return b; };
    bT = neu(dT); bZ = neu(dZ); bB = neu(dB); vaT = gl.createVertexArray(); vaZ = gl.createVertexArray(); vaB = gl.createVertexArray(); instanz(vaT, bT, 3, 48, 1); instanz(vaZ, bZ, 4, 64, 1); instanz(vaB, bB, 2, 32, 0);
  };
  const bodenH = FX.boden = (x, z) => FX.innen || typeof GEL === "undefined" || !GEL.hoehen ? 0 : GEL.tritt(x, z);
  // Beginn eines Bildes: zählt neu, bewegt die Teilchen um dt, legt sie und die laufenden Zeichen in die Puffer. W (laufende Welt) ist freiwillig.
  FX.neuesBild = function (t, dt, W) {
    nT = nZ = nB = 0; if (dt === undefined) dt = Math.max(0, Math.min(0.1, t - FX.zeit)); FX.zeit = t; FX.dt = dt;
    if (W) { FX.wasser = W.wasser || 0; FX.innen = !!W.karte && W.karte !== "aussen"; if (W.wetter) { const s = 0.25 + 2.2 * (W.wetter.wind || 0), w = FX.windWinkel === undefined ? 0.25 : FX.windWinkel; FX.wind[0] = Math.cos(w) * s; FX.wind[1] = Math.sin(w) * s; } }
    bewege(dt); teileZeichnen();
  };
  FX.tupfer = function (x, y, z, s, c, a, typ, seed, rot, hoch) { if (nT >= MAXT) return; const o = nT++ * 12; dT[o] = x; dT[o + 1] = y; dT[o + 2] = z; dT[o + 3] = s; dT[o + 4] = c[0]; dT[o + 5] = c[1]; dT[o + 6] = c[2]; dT[o + 7] = a; dT[o + 8] = typ; dT[o + 9] = seed || 0; dT[o + 10] = rot || 0; dT[o + 11] = hoch || 1; };
  FX.zeichen = function (x, y, z, w, sx, sz, typ, p, c, a, q, r) { if (nZ >= MAXZ) return; const o = nZ++ * 16; dZ[o] = x; dZ[o + 1] = y; dZ[o + 2] = z; dZ[o + 3] = w; dZ[o + 4] = sx; dZ[o + 5] = sz; dZ[o + 6] = typ; dZ[o + 7] = p; dZ[o + 8] = c[0]; dZ[o + 9] = c[1]; dZ[o + 10] = c[2]; dZ[o + 11] = a; dZ[o + 12] = q || 0; dZ[o + 13] = r || 0; };
  function be(p, c, s) { const o = nB++ * 8; dB[o] = p[0]; dB[o + 1] = p[1]; dB[o + 2] = p[2]; dB[o + 4] = c[0]; dB[o + 5] = c[1]; dB[o + 6] = c[2]; dB[o + 7] = s; }
  // Band von a nach b, auf Wunsch gezackt; quer = Richtung quer zur Kamera
  FX.band = function (a, b, breite, c, zack, seed, quer, stark) {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), n = zack ? Math.max(4, Math.floor(l / 0.35)) : 1; let v = a; const k = [c[0] * stark, c[1] * stark, c[2] * stark];
    for (let i = 1; i <= n && nB + 6 < MAXB; i++) {
      const p = i / n, s = Math.sin(p * Math.PI) * zack, q = [a[0] + (b[0] - a[0]) * p + (rausch(i, seed, 61) - 0.5) * 2 * s, a[1] + (b[1] - a[1]) * p + (rausch(i, seed, 62) - 0.5) * 2 * s, a[2] + (b[2] - a[2]) * p + (rausch(i, seed, 63) - 0.5) * 2 * s], x = quer[0] * breite, y = quer[1] * breite, z = quer[2] * breite;
      const v0 = [v[0] - x, v[1] - y, v[2] - z], v1 = [v[0] + x, v[1] + y, v[2] + z], q0 = [q[0] - x, q[1] - y, q[2] - z], q1 = [q[0] + x, q[1] + y, q[2] + z]; be(v0, k, -1); be(v1, k, 1); be(q1, k, 1); be(v0, k, -1); be(q1, k, 1); be(q0, k, -1); v = q;
    }
  };

  // ---- Teilchen mit eigener Bewegung: { x,y,z, vx,vy,vz, s0,s1 (Größe am Anfang/Ende), c, a, typ, d (Dauer), g (Schwerkraft), br (Bremse), w (Drehen),
  //      wind (0..1, wie sehr der Wind es mitnimmt), boden: 1 (endet am Boden, marke = Zeichen, das es dort hinterlässt), hart: 1 (springt), flach } --------
  const zf = (a, b) => a + Math.random() * (b - a);
  FX.wirf = function (o) { if (FX.teile.length >= MAXTEILE) return; o.t = 0; o.r = o.r || Math.random() * 6; o.seed = Math.random(); if (o.boden || o.hart) o.by = o.by === undefined ? Math.max(bodenH(o.x, o.z), o.nass ? FX.wasser : -99) : o.by; FX.teile.push(o); };
  // Zeichen, das eine Weile liegen bleibt oder wächst: { x,y,z, w, s0,s1, typ, c, a, d, q, r }
  FX.marke = function (o) { if (FX.marken.length >= 90) FX.marken.shift(); o.t = 0; FX.marken.push(o); };
  function bewege(dt) {
    const l = FX.teile, wx = FX.innen ? 0 : FX.wind[0], wz = FX.innen ? 0 : FX.wind[1];
    for (let i = l.length - 1; i >= 0; i--) {
      const p = l[i]; p.t += dt; if (p.t >= p.d) { l[i] = l[l.length - 1]; l.pop(); continue; }
      p.vy -= (p.g || 0) * dt; if (p.br) { const k = Math.exp(-p.br * dt); p.vx *= k; p.vy *= k; p.vz *= k; } if (p.wind) { p.x += wx * p.wind * dt; p.z += wz * p.wind * dt; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.r += (p.w || 0) * dt;
      if (p.by !== undefined && p.y < p.by + 0.02) {
        if (p.boden) { if (p.marke && Math.random() < 0.5) FX.marke(Object.assign({ x: p.x, y: p.by + 0.03, z: p.z, w: Math.random() * 6 }, p.marke)); l[i] = l[l.length - 1]; l.pop(); continue; }
        p.y = p.by + 0.02; p.vy *= -0.35; p.vx *= 0.6; p.vz *= 0.6; p.w = (p.w || 0) * 0.5;
      }
    }
    const m = FX.marken; for (let i = m.length - 1; i >= 0; i--) { m[i].t += dt; if (m[i].t >= m[i].d) m.splice(i, 1); }
  }
  function teileZeichnen() {
    for (const p of FX.teile) { const q = p.t / p.d, s = p.s0 + (p.s1 - p.s0) * q, a = p.a * (p.typ === 3 || p.typ === 5 ? Math.sin(Math.min(1, q * 1.2 + 0.1) * Math.PI) : (q > 0.6 ? (1 - q) / 0.4 : 1)); FX.tupfer(p.x, p.y, p.z, s, p.c, a, p.typ, p.seed, p.r, p.flach || 1); }
    for (const m of FX.marken) { const q = m.t / m.d, s = m.s0 + ((m.s1 === undefined ? m.s0 : m.s1) - m.s0) * q; FX.zeichen(m.x, m.y, m.z, m.w || 0, s, s * (m.flach || 1), m.typ, q, m.c, m.a, m.q, m.r); }
  }

  // ---- Einmalige Rezepte ---------------------------------------------------------------------------------------------------------------------
  const STAUB = [0.5, 0.46, 0.4], TORF = [0.1, 0.075, 0.055], NASS = [0.62, 0.68, 0.7], HOLZ = [0.5, 0.38, 0.24], FAHL = [0.74, 0.79, 0.83];
  FX.funken = function (x, y, z, n, c, tempo, o) { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, e = Math.random(), v = tempo * zf(0.4, 1); FX.wirf(Object.assign({ x: x, y: y, z: z, vx: Math.cos(a) * v * (1 - e * 0.5), vy: v * zf(0.2, 1.1), vz: Math.sin(a) * v * (1 - e * 0.5), s0: zf(0.025, 0.05), s1: 0.01, c: c, a: 1, typ: 2, d: zf(0.25, 0.6), g: 5 }, o || {})); } };
  FX.staub = function (x, y, z, n, c, s) { if (y === undefined || y === null) y = bodenH(x, z) + 0.06; n = n || 4; s = s || 1; for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = zf(0.2, 0.9); FX.wirf({ x: x + Math.cos(a) * 0.1, y: y, z: z + Math.sin(a) * 0.1, vx: Math.cos(a) * v, vy: zf(0.1, 0.45), vz: Math.sin(a) * v, s0: 0.09 * s, s1: 0.34 * s, c: c || STAUB, a: 0.3, typ: 3, d: zf(0.45, 0.95), g: 0, br: 2.5, wind: 0.5 }); } };
  FX.splitter = function (x, y, z, n, c) { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = zf(0.6, 2.4); FX.wirf({ x: x, y: y + zf(0, 0.2), z: z, vx: Math.cos(a) * v, vy: zf(1, 3.2), vz: Math.sin(a) * v, s0: zf(0.02, 0.05), s1: 0.02, c: c || HOLZ, a: 1, typ: 6, d: zf(0.6, 1.2), g: 9, w: zf(-9, 9), hart: 1, flach: zf(0.25, 0.7) }); } };
  FX.spritzer = function (x, y, z, n, c, tempo, marke) { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = (tempo || 1) * zf(0.5, 2.2); FX.wirf({ x: x, y: y, z: z, vx: Math.cos(a) * v, vy: (tempo || 1) * zf(1.2, 3.4), vz: Math.sin(a) * v, s0: zf(0.025, 0.06), s1: 0.02, c: c, a: 0.9, typ: 10, d: zf(0.5, 1), g: 9.5, boden: 1, nass: 1, marke: marke }); } };
  // Treffer: art = "funken" (Eisen auf Eisen), "staub" (Stoff, Leder, Fell), "holz", "torf", "nebel" (Geist), "wasser". Kein Blut.
  FX.treffer = function (x, y, z, blick, art, stark) {
    const k = stark ? 1.5 : 1, dx = Math.cos(blick || 0), dz = Math.sin(blick || 0), schub = o => { o.vx += dx * 1.2; o.vz += dz * 1.2; return o; };
    if (art === "funken") { FX.funken(x, y, z, Math.round(9 * k), [1, 0.72, 0.36], 3.2); FX.wirf({ x: x, y: y, z: z, vx: 0, vy: 0, vz: 0, s0: 0.5 * k, s1: 0.1, c: [1, 0.8, 0.5], a: 0.8, typ: 0, d: 0.12 }); }
    else if (art === "holz") { FX.splitter(x, y, z, Math.round(7 * k)); FX.staub(x, y, z, 2, [0.52, 0.44, 0.34], 0.8); }
    else if (art === "torf") { FX.spritzer(x, y, z, Math.round(9 * k), TORF, 1, { typ: 4, c: TORF, a: 0.55, s0: 0.12, d: 9, q: Math.random() }); FX.spritzer(x, y, z, 3, NASS, 0.8); }
    else if (art === "nebel") {
      for (let i = 0; i < Math.round(6 * k); i++) { const a = Math.random() * TAU, v = zf(0.4, 1.5); FX.wirf(schub({ x: x, y: y + zf(-0.2, 0.2), z: z, vx: Math.cos(a) * v, vy: zf(-0.1, 0.7), vz: Math.sin(a) * v, s0: 0.16, s1: zf(0.5, 0.8), c: FAHL, a: 0.3, typ: 5, d: zf(0.7, 1.3), br: 2.2, wind: 0.3 })); }
      FX.wirf({ x: x, y: y, z: z, vx: 0, vy: 0, vz: 0, s0: 0.7 * k, s1: 0.2, c: [0.5, 0.62, 0.72], a: 0.4, typ: 0, d: 0.18 });
    } else if (art === "wasser") FX.platsch(x, y, z, k * 0.5);
    else { FX.staub(x, y, z, Math.round(4 * k), STAUB, 0.9); FX.wirf({ x: x, y: y, z: z, vx: 0, vy: 0, vz: 0, s0: 0.34 * k, s1: 0.08, c: [0.8, 0.76, 0.66], a: 0.45, typ: 0, d: 0.1 }); for (let i = 0; i < 3; i++) FX.wirf(schub({ x: x, y: y, z: z, vx: zf(-1, 1), vy: zf(0.5, 2), vz: zf(-1, 1), s0: 0.02, s1: 0.015, c: [0.4, 0.36, 0.3], a: 0.9, typ: 6, d: zf(0.4, 0.8), g: 9, w: zf(-8, 8), flach: 0.5 })); }
  };
  // Wasser spritzt: y = Höhe des Wasserspiegels (fehlt sie, gilt fx.wasser)
  FX.platsch = function (x, y, z, stark) {
    if (y === undefined || y === null) y = FX.wasser; stark = stark === undefined ? 0.5 : stark; const n = Math.round(5 + 12 * stark);
    for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = zf(0.3, 1.4) * (0.6 + stark); FX.wirf({ x: x, y: y + 0.03, z: z, vx: Math.cos(a) * v, vy: zf(1.4, 3.6) * (0.6 + stark * 0.7), vz: Math.sin(a) * v, s0: zf(0.02, 0.05), s1: 0.015, c: NASS, a: 0.75, typ: 10, d: zf(0.5, 1), g: 9.5, boden: 1, by: y }); }
    FX.wirf({ x: x, y: y + 0.15, z: z, vx: 0, vy: 1.2 * stark, vz: 0, s0: 0.15, s1: 0.5 + 0.5 * stark, c: [0.7, 0.75, 0.77], a: 0.22, typ: 3, d: 0.45, br: 3 });
    FX.marke({ x: x, y: y + 0.02, z: z, typ: 5, c: [0.75, 0.8, 0.82], a: 0.5, s0: 0.4, s1: 1.2 + 1.4 * stark, d: 1.1 + stark, q: Math.random() });
  };
  // Schritt je Boden: gras, weg, torf, kies, fels, laub, bohle, wasser; laut 0..1 (Rennen ist laut)
  FX.schritt = function (x, y, z, boden, laut) {
    laut = laut === undefined ? 0.5 : laut; if (y === undefined || y === null) y = bodenH(x, z);
    if (boden === "wasser" || (!FX.innen && y < FX.wasser - 0.03)) { FX.marke({ x: x, y: FX.wasser + 0.02, z: z, typ: 5, c: [0.75, 0.8, 0.82], a: 0.3 + 0.25 * laut, s0: 0.2, s1: 0.7 + 0.5 * laut, d: 0.9, q: Math.random() }); if (laut > 0.4) FX.spritzer(x, FX.wasser + 0.03, z, 2 + Math.round(3 * laut), NASS, 0.5 + 0.4 * laut); return; }
    if (boden === "torf") { if (laut > 0.3) FX.spritzer(x, y + 0.04, z, 1 + Math.round(2 * laut), TORF, 0.45); FX.marke({ x: x, y: y + 0.03, z: z, typ: 4, c: TORF, a: 0.3, s0: 0.13, d: 5, q: Math.random() }); }
    else if (boden === "weg" || boden === "kies" || boden === "fels") { if (laut > 0.55) FX.staub(x, y + 0.05, z, 1, boden === "weg" ? [0.46, 0.4, 0.32] : STAUB, 0.5 + 0.4 * laut); }
    else if (boden === "laub") { if (laut > 0.5 && Math.random() < 0.6) FX.blattwurf(x, y + 0.05, z, 1, 0.8); }
    else if (boden === "bohle") { if (laut > 0.8 && Math.random() < 0.4) FX.staub(x, y + 0.04, z, 1, STAUB, 0.4); }
  };
  const LAUB = [[0.62, 0.48, 0.16], [0.5, 0.3, 0.12], [0.42, 0.26, 0.12], [0.58, 0.52, 0.24]];
  FX.blattwurf = function (x, y, z, n, tempo) { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = (tempo || 1) * zf(0.3, 1.2); FX.wirf({ x: x, y: y, z: z, vx: Math.cos(a) * v, vy: (tempo || 1) * zf(0.6, 1.8), vz: Math.sin(a) * v, s0: zf(0.035, 0.06), s1: 0.04, c: LAUB[i % 4], a: 1, typ: 4, d: zf(1, 2), g: 2.4, br: 1.5, w: zf(-6, 6), wind: 0.7, boden: 1 }); } };
  // Luftzug der Klinge: flacher Bogen in Brusthöhe vor der Figur. nr 1..3 wechseln die Seite, 4 = schwerer Schlag (weiter, deutlicher)
  FX.hieb = function (x, y, z, blick, nr, reich) {
    const schwer = nr === 4, R = (reich || 1.5) * (schwer ? 1.15 : 1);
    FX.marke({ x: x, y: y, z: z, w: blick, typ: 2, c: schwer ? [0.9, 0.88, 0.8] : [0.8, 0.82, 0.84], a: schwer ? 0.5 : 0.32, s0: R, d: schwer ? 0.3 : 0.2, q: schwer ? 1.25 : 0.95, r: nr === 2 ? -1 : 1 });
  };
  // Handschlag, eine Kerbe wird geschnitten: kurzer heller Schein, wenige langsame Funken, ein Ring am Boden
  FX.kerbe = function (x, y, z) {
    FX.wirf({ x: x, y: y, z: z, vx: 0, vy: 0, vz: 0, s0: 0.2, s1: 1.5, c: [1, 0.9, 0.7], a: 0.55, typ: 0, d: 0.7 }); FX.wirf({ x: x, y: y, z: z, vx: 0, vy: 0, vz: 0, s0: 0.5, s1: 0.2, c: [1, 0.95, 0.85], a: 0.8, typ: 7, d: 0.35 });
    for (let i = 0; i < 7; i++) { const a = Math.random() * TAU; FX.wirf({ x: x, y: y, z: z, vx: Math.cos(a) * 0.35, vy: zf(0.25, 0.8), vz: Math.sin(a) * 0.35, s0: 0.035, s1: 0.01, c: [1, 0.82, 0.5], a: 0.9, typ: 2, d: zf(0.8, 1.5), g: -0.2, br: 0.8 }); }
    FX.marke({ x: x, y: bodenH(x, z) + 0.04, z: z, typ: 0, c: [1, 0.88, 0.62], a: 0.5, s0: 0.5, s1: 1.9, d: 0.9, q: 0 });
  };
  FX.aufloesen = function (x, y, z) { for (let i = 0; i < 12; i++) { const a = Math.random() * TAU, v = zf(0.2, 0.9); FX.wirf({ x: x + Math.cos(a) * 0.2, y: y + zf(0.1, 1.7), z: z + Math.sin(a) * 0.2, vx: Math.cos(a) * v, vy: zf(0.1, 0.6), vz: Math.sin(a) * v, s0: 0.3, s1: zf(0.8, 1.3), c: FAHL, a: 0.28, typ: 5, d: zf(1.2, 2.4), br: 1.2, wind: 0.5 }); } };

  // ---- Dauernde Rezepte: jedes Bild rufen, sie rechnen ihre Lage aus der Zeit (kein Gedächtnis, also beliebig an- und abschaltbar) --------------
  // Rauch aus Schornstein oder Feuer: steigt, treibt mit dem Wind, wird breit und dünn. staerke 0..1
  FX.rauch = function (x, y, z, staerke, farbe) {
    const n = FX.spar ? 4 : 7, t = FX.zeit, sd = x * 7.3 + z * 3.1, c = farbe || [0.42, 0.4, 0.38], wx = FX.innen ? 0 : FX.wind[0], wz = FX.innen ? 0 : FX.wind[1], st = staerke === undefined ? 1 : staerke;
    for (let i = 0; i < n; i++) { const p = (t * 0.13 + i / n + sd) % 1, q = p * p, dreh = sd + i * 2.4, s = Math.sin(t * 0.7 + dreh) * 0.25 * p; FX.tupfer(x + wx * q * 3.2 + Math.cos(dreh) * s, y + p * (2.6 + 1.6 * st) - q * 0.7, z + wz * q * 3.2 + Math.sin(dreh) * s, 0.22 + p * (1.1 + 0.6 * st), c, 0.34 * st * Math.sin(Math.min(1, p * 1.15 + 0.06) * Math.PI), 3, i * 0.37 + sd, dreh + t * 0.2); }
  };
  // Feuer: Flammen (hochkant), Glut, ab und zu ein Funke; groesse = Breite in Metern
  FX.feuer = function (x, y, z, groesse) {
    const g = groesse || 0.5, t = FX.zeit, sd = x * 1.7 + z * 2.3, fl = 0.9 + 0.1 * Math.sin(t * 11 + sd);
    FX.tupfer(x, y, z, g * 0.55, [1, 0.5, 0.12], 1, 1, sd % 1, 0, 1.5 * fl); FX.tupfer(x + g * 0.16, y, z + g * 0.1, g * 0.36, [1, 0.42, 0.1], 0.9, 1, (sd * 1.7) % 1, 0, 1.3); if (g > 0.3 && !FX.spar) FX.tupfer(x - g * 0.18, y, z - g * 0.06, g * 0.32, [1, 0.46, 0.1], 0.9, 1, (sd * 2.9) % 1, 0, 1.2);
    FX.tupfer(x, y + g * 0.35, z, g * 2.3, [1, 0.5, 0.16], 0.2 * fl, 0);
    if (Math.random() < FX.dt * 5 * g) FX.wirf({ x: x + zf(-0.1, 0.1) * g, y: y + g * 0.5, z: z + zf(-0.1, 0.1) * g, vx: zf(-0.2, 0.2), vy: zf(0.8, 1.9), vz: zf(-0.2, 0.2), s0: 0.03, s1: 0.01, c: [1, 0.6, 0.2], a: 1, typ: 2, d: zf(0.6, 1.3), g: -0.3, br: 0.6, wind: 0.6 });
    if (g >= 0.4) FX.rauch(x, y + g * 0.9, z, 0.4, [0.36, 0.34, 0.33]);
  };
  // Funkenflug über der Esse
  FX.funkenflug = function (x, y, z, staerke) {
    const st = staerke === undefined ? 1 : staerke; let n = FX.dt * 16 * st; n = Math.floor(n) + (Math.random() < n % 1 ? 1 : 0);
    for (let i = 0; i < n; i++) FX.wirf({ x: x + zf(-0.15, 0.15), y: y, z: z + zf(-0.15, 0.15), vx: zf(-0.5, 0.5), vy: zf(1.2, 3), vz: zf(-0.5, 0.5), s0: zf(0.02, 0.04), s1: 0.008, c: [1, 0.58, 0.18], a: 1, typ: 2, d: zf(0.5, 1.4), g: 1.2, br: 1.1, wind: 0.5 });
    FX.tupfer(x, y, z, 0.7, [1, 0.45, 0.12], 0.25 * st * (0.8 + 0.2 * Math.sin(FX.zeit * 9)), 0);
  };
  // Nebelschwaden: große, flache, langsame Schleier über Moor, Fluss und Ufer, fest in der Welt (Zellen von 15 m), höchstens rund 26 um die Kamera.
  // auge = [x, y, z], staerke 0..1 (W.wetter.nebel)
  FX.nebelschwaden = function (auge, staerke, farbe) {
    if (staerke <= 0.02 || FX.innen) return; const G = 15, R = FX.spar ? 3 : 4, t = FX.zeit, c = farbe || [0.74, 0.77, 0.78], ci = Math.floor(auge[0] / G), cj = Math.floor(auge[2] / G), hat = typeof GEL !== "undefined" && GEL.hoehen; let n = 0;
    for (let j = cj - R; j <= cj + R && n < 26; j++) for (let i = ci - R; i <= ci + R; i++) {
      const h = rausch(i, j, 31); if (h > 0.25 + 0.6 * staerke) continue;
      const x = (i + 0.5 + Math.sin(t * 0.021 + h * 40) * 0.42) * G + FX.wind[0] * 0.4 * Math.sin(t * 0.05 + h * 9), z = (j + 0.5 + Math.cos(t * 0.017 + h * 23) * 0.42) * G, d = Math.hypot(x - auge[0], z - auge[2]); if (d > R * G) continue;
      let y = FX.wasser; if (hat) { if (x < 1 || z < 1 || x > GEL.B - 1 || z > GEL.T - 1) continue; const b = GEL.hoehe(x, z); if (b > 1.9 + staerke * 1.6) continue; y = Math.max(b, FX.wasser); }
      const s = 7 + rausch(i, j, 32) * 5; FX.tupfer(x, y + 0.5 + s * 0.09 + staerke * 0.5, z, s, c, (0.1 + 0.16 * staerke) * (1 - d / (R * G)) * (0.75 + 0.25 * Math.sin(t * 0.13 + h * 60)), 5, h * 9, 0, 0.2 + 0.1 * staerke); n++;
    }
  };
  // Regen: Striche in einem Kasten um die Kamera und kleine Ringe am Boden. kamera = { auge, ziel } (W.kamera), staerke 0..1
  FX.regen = function (kamera, staerke) {
    if (staerke <= 0.02 || FX.innen) return; const a = kamera.auge, zl = kamera.ziel || a, n = Math.round((FX.spar ? 110 : 240) * staerke), B = 15, H = 9, t = FX.zeit, wx = FX.wind[0] * 0.9, wz = FX.wind[1] * 0.9, c = [0.72, 0.76, 0.8];
    const mx = (a[0] + zl[0]) / 2, mz = (a[2] + zl[2]) / 2, neig = Math.atan2(Math.hypot(wx, wz), 9) * 0.6, mod = (v, m) => ((v % m) + m) % m;
    for (let i = 0; i < n; i++) { const hx = rausch(i, 1, 41), hy = rausch(i, 2, 41), hz = rausch(i, 3, 41), x = mx + mod(hx * B + wx * t - mx, B) - B / 2, z = mz + mod(hz * B + wz * t - mz, B) - B / 2, y = a[1] + mod(hy * H - t * (8.5 + hx * 2) - a[1], H) - H * 0.6; FX.tupfer(x, y, z, 0.24 + hy * 0.14, c, 0.3 + 0.2 * hz, 9, 0, neig); }
    const m = Math.round((FX.spar ? 5 : 11) * staerke);
    for (let i = 0; i < m; i++) { const f = t * 2.6 + i / m, nr = Math.floor(f), p = f - nr, w = rausch(i, nr, 42) * TAU, r = Math.sqrt(rausch(i, nr, 43)) * 7.5, x = zl[0] + Math.cos(w) * r, z = zl[2] + Math.sin(w) * r, b = bodenH(x, z), nass = b < FX.wasser; FX.zeichen(x, Math.max(b, FX.wasser) + 0.03, z, 0, nass ? 0.3 : 0.14, nass ? 0.3 : 0.14, 0, p, [0.8, 0.84, 0.88], nass ? 0.5 : 0.3, 0.3); }
  };
  // Fallendes Laub um die Kamera, sparsam
  FX.blaetter = function (kamera, staerke) {
    if (FX.innen) return; const a = kamera.auge, zl = kamera.ziel || a, n = Math.round((FX.spar ? 8 : 18) * (staerke === undefined ? 0.5 : staerke)), B = 26, H = 8, t = FX.zeit, wx = FX.wind[0] * 0.7, wz = FX.wind[1] * 0.7, mod = (v, m) => ((v % m) + m) % m, mx = (a[0] + zl[0]) / 2, mz = (a[2] + zl[2]) / 2;
    for (let i = 0; i < n; i++) { const hx = rausch(i, 1, 44), hy = rausch(i, 2, 44), hz = rausch(i, 3, 44), ph = hx * 40, x = mx + mod(hx * B + wx * t + Math.sin(t * 0.9 + ph) * 0.6 - mx, B) - B / 2, z = mz + mod(hz * B + wz * t + Math.cos(t * 0.7 + ph) * 0.6 - mz, B) - B / 2, y = zl[1] + mod(hy * H - t * (0.7 + hz * 0.5) - zl[1], H) - 1; if (y < bodenH(x, z) + 0.05) continue; FX.tupfer(x, y, z, 0.045 + hy * 0.02, LAUB[i % 4], 0.95, 4, 0, t * (1.5 + hx * 2) + ph, 0.45 + 0.55 * Math.abs(Math.sin(t * 2.1 + ph))); }
  };
  // Mückenschwarm (tags über dem Moor) und Glühwürmchen (nachts): wenige Punkte um einen festen Ort
  FX.muecken = function (x, y, z, n) { const t = FX.zeit; n = n || 10; for (let i = 0; i < n; i++) { const a = i * 2.4, f = 1.3 + rausch(i, 5, 45) * 1.7; FX.tupfer(x + Math.sin(t * f + a) * 0.45 + Math.sin(t * 0.31 + a) * 0.3, y + Math.sin(t * f * 1.3 + a * 2) * 0.3, z + Math.cos(t * f * 0.9 + a * 3) * 0.45, 0.014, [0.08, 0.07, 0.06], 0.8, 10); } };
  FX.gluehwuermchen = function (x, y, z, n, r) { const t = FX.zeit; n = n || 5; r = r || 3; for (let i = 0; i < n; i++) { const a = i * 2.4 + x, f = 0.12 + rausch(i, 6, 46) * 0.16, hell = Math.max(0, Math.sin(t * (0.7 + rausch(i, 7, 46)) + a * 3)); if (hell < 0.05) continue; FX.tupfer(x + Math.sin(t * f + a) * r, y + 0.4 + Math.sin(t * f * 1.7 + a * 2) * 0.35, z + Math.cos(t * f * 0.8 + a * 5) * r, 0.11, [0.62, 0.8, 0.26], 0.75 * hell * hell, 0); } };
  // Ausstand (Geist): Nebelfahnen, die um die Gestalt ziehen und aufsteigen, ein Schleier am Boden, ein stiller Kreis. kerben = Zahl der Kerben (mehr = dichter, höher)
  FX.geist = function (x, y, z, kerben) {
    const t = FX.zeit, k = Math.min(1, (kerben || 1) / 9), n = FX.spar ? 3 : 5, sd = x * 3.7 + z * 1.3;
    for (let i = 0; i < n; i++) { const p = (t * 0.11 + i / n + sd) % 1, w = t * 0.35 + i * 2.2 + sd, r = 0.34 + 0.3 * p; FX.tupfer(x + Math.cos(w) * r, y + 0.15 + p * (1.7 + 0.8 * k), z + Math.sin(w) * r, 0.5 + 0.5 * p, FAHL, (0.13 + 0.1 * k) * Math.sin(p * Math.PI), 5, i * 0.3 + sd, w); }
    FX.tupfer(x, y + 0.3, z, 1.7 + 0.5 * k, FAHL, 0.14 + 0.08 * k, 5, sd, 0, 0.36); FX.zeichen(x, y + 0.04, z, 0, 1.5 + k, 1.5 + k, 7, 0, [0.62, 0.72, 0.8], 0.14 + 0.1 * k, sd % 1);
  };

  // ---- Nachrichten: was die Regeln melden, bekommt sein Bild. holeW (freiwillig) liefert die laufende Welt, z. B. () => W --------------------------
  FX.hoere = function (holeW) {
    if (FX._hoert) return; FX._hoert = true; const H = SW.hoere, welt = () => (holeW ? holeW() : (typeof W !== "undefined" ? W : null));
    const ART = { funken: "funken", metall: "funken", eisen: "funken", klinge: "funken", holz: "holz", schild: "holz", torf: "torf", kneifer: "torf", moor: "torf", schlamm: "torf", nebel: "nebel", geist: "nebel", ausstand: "nebel", wasser: "wasser", staub: "staub" };
    H("treffer", d => FX.treffer(d.x, d.y, d.z, d.blick, ART[d.art] || ART[d.an] || "staub", d.stark));
    H("block", d => { FX.treffer(d.x, d.y, d.z, d.blick, "funken", d.gut); if (d.gut) FX.wirf({ x: d.x, y: d.y, z: d.z, vx: 0, vy: 0, vz: 0, s0: 0.5, s1: 0.15, c: [1, 0.92, 0.75], a: 0.8, typ: 7, d: 0.22 }); });
    H("hieb", d => FX.hieb(d.x, d.y === undefined ? bodenH(d.x, d.z) + 1.1 : d.y, d.z, d.blick, d.nr));
    H("schritt", d => FX.schritt(d.x, d.y, d.z, d.boden, d.laut));
    H("platsch", d => FX.platsch(d.x, d.y, d.z, d.stark === true ? 1 : d.stark));
    H("sprung", d => FX.staub(d.x, d.y, d.z, 2, STAUB, 0.7)); H("ausweichen", d => FX.staub(d.x, d.y, d.z, 3, STAUB, 0.8));
    H("umgeworfen", d => FX.staub(d.x, d.y, d.z, 6, STAUB, 1.2));
    H("besiegt", d => { if (/geist|ausstand|nebel/.test((d.wer || "") + " " + (d.gruppe || ""))) FX.aufloesen(d.x, d.y, d.z); else FX.staub(d.x, d.y, d.z, 5, STAUB, 1.1); });
    H("versprechen", d => { const w = welt(), s = w && w.spieler; if (d.was === "neu" && s) FX.kerbe(s.x + Math.cos(s.blick) * 0.45, s.y + 1.15, s.z + Math.sin(s.blick) * 0.45); });
    H("karte", d => { FX.teile.length = 0; FX.marken.length = 0; FX.innen = !!d.nach && d.nach !== "aussen"; });
  };

  // ---- Zeichnen: Mischung (ONE, ONE_MINUS_SRC_ALPHA), Tiefe prüfen, aber nicht schreiben; stellt das der Aufrufer nicht ein, tun es diese beiden selbst
  function zustand(gl) { gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.enable(gl.DEPTH_TEST); gl.depthMask(false); gl.disable(gl.CULL_FACE); }
  function gemeinsam(gl, p, vp) { gl.useProgram(p.p); gl.uniformMatrix4fv(p.u.uVP, false, vp); gl.uniform1f(p.u.uT, FX.zeit); gl.uniform3fv(p.u.uDunst, FX.dunst); gl.uniform1f(p.u.uDunstS, FX.dunstS); gl.uniform3fv(p.u.uLicht, FX.licht); }
  FX.zeichneZeichen = function (vp) {
    FX.zahl.zeichen = nZ; if (!nZ) return; const gl = G3.gl; zustand(gl); gl.bindBuffer(gl.ARRAY_BUFFER, bZ); gl.bufferSubData(gl.ARRAY_BUFFER, 0, dZ.subarray(0, nZ * 16)); gemeinsam(gl, pZ, vp);
    gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(-2, -4); gl.bindVertexArray(vaZ); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, nZ); gl.disable(gl.POLYGON_OFFSET_FILL); G3.zaehler++; nZ = 0; gl.depthMask(true);
  };
  FX.zeichneRest = function (vp, re, ob) {
    const gl = G3.gl; FX.zahl.tupfer = nT; if (!nT && !nB) return; zustand(gl);
    if (nT) { gl.bindBuffer(gl.ARRAY_BUFFER, bT); gl.bufferSubData(gl.ARRAY_BUFFER, 0, dT.subarray(0, nT * 12)); gemeinsam(gl, pT, vp); gl.uniform3fv(pT.u.uRe, re); gl.uniform3fv(pT.u.uOb, ob); gl.bindVertexArray(vaT); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, nT); G3.zaehler++; }
    if (nB) { gl.bindBuffer(gl.ARRAY_BUFFER, bB); gl.bufferSubData(gl.ARRAY_BUFFER, 0, dB.subarray(0, nB * 8)); gl.useProgram(pB.p); gl.uniformMatrix4fv(pB.u.uVP, false, vp); gl.bindVertexArray(vaB); gl.drawArrays(gl.TRIANGLES, 0, nB); G3.zaehler++; }
    gl.depthMask(true);
  };
})();
