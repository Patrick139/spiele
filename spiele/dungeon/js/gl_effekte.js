// gl_effekte.js — Flammen, Funken, Rauch, Zauber, Bodenzeichen (rote Warnflaechen, Runen, Blut) und Blitze.
// Drei Zeichner: Tupfer (immer zur Kamera), Zeichen (flach am Boden), Baender (Blitze). Alles vormultipliziert gemischt:
// Deckung 0 = additiv (leuchtet), 1 = deckend.
"use strict";
(function () {
  const MAXT = 1400, MAXZ = 260, MAXB = 1500;
  let pT, pZ, pB, vaT, vaZ, vaB, bT, bZ, bB; const dT = new Float32Array(MAXT * 12), dZ = new Float32Array(MAXZ * 16), dB = new Float32Array(MAXB * 8); let nT = 0, nZ = 0, nB = 0;
  const TYP = { glut: 0, flamme: 1, funke: 2, rauch: 3, blatt: 4, nebel: 5, splitter: 6, stern: 7, strahl: 8 };
  const ZEICHEN = { kreis: 0, sektor: 1, linie: 2, ring: 3, rune: 4, blut: 5, fleck: 6, nova: 7, wirbel: 8, hieb: 9, brand: 10, ziel: 11, welle: 12, dreck: 13, hof: 14, pech: 15 };
  const RAUSCH = `float h1(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); } float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y); } float fb(vec2 p){ return .5*vn(p)+.3*vn(p*2.1+3.)+.2*vn(p*4.3+7.); }`;
  const VT = `in vec4 aI0,aI1,aI2; uniform mat4 uVP; uniform vec3 uRe,uOb; out vec2 vQ; out vec4 vF; flat out vec2 vA; void main(){ vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.; vQ=q; vF=aI1; vA=aI2.xy; float c=cos(aI2.z),s=sin(aI2.z); vec2 r=vec2(q.x*c-q.y*s,q.x*s+q.y*c)*aI0.w; r.y*=aI2.w;
    vec3 ob=(aI2.x==1.||aI2.x==8.)?vec3(0,1,0):uOb; if(aI2.x==1.) r.y+=aI0.w*aI2.w*.72; gl_Position=uVP*vec4(aI0.xyz+uRe*r.x+ob*r.y,1); }`;
  const FT = `in vec2 vQ; in vec4 vF; flat in vec2 vA; uniform float uT; out vec4 o; ${RAUSCH}
    void main(){ int t=int(vA.x+.5); float r=length(vQ),a; vec3 c=vF.rgb;
      if(t==0){ a=max(0.,1.-r); a*=a; o=vec4(c*a*vF.a,0); return; }
      if(t==1){ vec2 q=vQ; q.y=q.y*.5+.5; float n=fb(vec2(q.x*1.7+vA.y*9.,q.y*1.9-uT*2.1+vA.y*5.)); q.x+=(n-.5)*.9*q.y; float w=(1.-q.y)*.62*sqrt(max(0.,q.y*4.+.05)); w=min(w,.5); float k=smoothstep(w,w*.15,abs(q.x))*smoothstep(1.,.55,q.y+n*.28)*smoothstep(0.,.07,q.y); float h=k*(1.25-q.y); vec3 f=mix(c*.55,c*1.5,smoothstep(.15,.6,h)); f=mix(f,vec3(1.,.93,.72)*1.7,smoothstep(.55,1.,h)); o=vec4(f*k*vF.a*1.9,k*.25); return; }
      if(t==2){ a=max(0.,1.-r); a=a*a*a*1.6; o=vec4((c+a*.5)*a*vF.a,0); return; }
      if(t==3){ float n=fb(vQ*1.5+vA.y*13.); a=smoothstep(1.,.2,r+n*.55-.2)*vF.a; o=vec4(c*a,a); return; }
      if(t==4){ a=step(abs(vQ.x)*1.9+abs(vQ.y),1.)*vF.a; o=vec4(c*a*(.7+.5*step(0.,vQ.x)),a); return; }
      if(t==5){ float n=fb(vQ*vec2(1.6,1.6)+vec2(vA.y*7.+uT*.05,vA.y)); a=smoothstep(1.,.1,r)*n*vF.a; o=vec4(c*a,a*.6); return; }
      if(t==6){ a=step(max(abs(vQ.x),abs(vQ.y)),.8)*vF.a; o=vec4(c*a,a); return; }
      if(t==7){ float s=max(0.,1.-abs(vQ.x)*7.)*max(0.,1.-abs(vQ.y))+max(0.,1.-abs(vQ.y)*7.)*max(0.,1.-abs(vQ.x)); a=s+pow(max(0.,1.-r),3.); o=vec4(c*a*vF.a,0); return; }
      float y=vQ.y*.5+.5; a=smoothstep(1.,0.,abs(vQ.x))*(1.-y)*(1.-y)*smoothstep(0.,.05,y); o=vec4(c*a*vF.a,0); }`;
  const VZ = `in vec4 aI0,aI1,aI2,aI3; uniform mat4 uVP; out vec2 vQ; out vec4 vF,vP; flat out vec2 vA; void main(){ vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.; vQ=q; vF=aI2; vP=aI3; vA=aI1.zw; vec2 r=q*aI1.xy; float c=cos(aI0.w),s=sin(aI0.w); gl_Position=uVP*vec4(aI0.x+r.x*c-r.y*s,aI0.y,aI0.z+r.x*s+r.y*c,1); }`;
  // vA = (Typ, Fortschritt p), vP = Zusatzwerte
  const FZ = `in vec2 vQ; in vec4 vF,vP; flat in vec2 vA; uniform float uT; out vec4 o; ${RAUSCH}
    float ri(float r,float m,float b){ return smoothstep(b,b*.25,abs(r-m)); }
    void main(){ int t=int(vA.x+.5); float p=vA.y,r=length(vQ),w=atan(vQ.y,vQ.x),a=0.; vec3 c=vF.rgb; float ad=0.; float n=fb(vQ*5.+uT*.6);
      if(t==0){ if(r>1.) discard; a=.13+.22*p*smoothstep(0.,1.,r)+.16*n; a+=ri(r,.965,.035)*.95; a+=ri(r,p*.95,.03)*.75; a+=step(r,p*.95)*.14; o=vec4(c*a*vF.a,a*vF.a*.4); return; }
      if(t==1){ float h=vP.x; if(r>1.||abs(w)>h) discard; float k=min((h-abs(w))*r,1.-r); a=.16+.2*n+step(r,p)*.24+smoothstep(.045,.01,k)*.85+ri(r,p,.03)*.5; a*=smoothstep(0.,.12,r); o=vec4(c*a*vF.a,a*vF.a*.4); return; }
      if(t==2){ float x=vQ.x*.5+.5,e=1.-abs(vQ.y); float pf=smoothstep(.12,.0,abs(fract(x*vP.x-uT*1.6-abs(vQ.y)*.35)-.5)-.12); a=.14+.18*n+step(x,p)*.2+pf*.3+smoothstep(.2,.04,e)*.7; a*=smoothstep(1.,.9,x); o=vec4(c*a*vF.a,a*vF.a*.4); return; }
      if(t==3){ a=ri(r,1.-vP.x,vP.x)*(.75+.5*n)+max(0.,1.-r)*0.; o=vec4(c*a*vF.a*1.6,0); return; }
      if(t==4){ float d=uT*vP.x; if(r>1.) discard; a=ri(r,.965,.022)+ri(r,.8,.014)+ri(r,.47,.012)*.8; float ww=w+d; float g=fract(ww/6.28318*18.),gi=floor(ww/6.28318*18.); float z=h1(vec2(gi,3.)); if(r>.83&&r<.94){ vec2 q=vec2(g-.5,(r-.885)*9.); float s=smoothstep(.09,.04,abs(q.x-(z-.5)*.5*q.y*2.))+smoothstep(.1,.05,abs(q.y-(h1(vec2(gi,7.))-.5)*.5))*step(abs(q.x),.26); a+=s*.85; }
        float st=9.; for(int i=0;i<5;i++){ float a1=float(i)*2.*1.2566-d*.7,a2=a1+2.*1.2566; vec2 A=vec2(cos(a1),sin(a1))*.79,B=vec2(cos(a2),sin(a2))*.79,D=B-A; float u=clamp(dot(vQ-A,D)/dot(D,D),0.,1.); st=min(st,length(vQ-A-D*u)); } a+=smoothstep(.016,.004,st)*.8; a*=.65+.5*n; a+=(1.-r)*.1+smoothstep(.6,1.,r)*.12; o=vec4(c*a*vF.a*1.5,a*vF.a*.12); return; }
      if(t==5){ float e=fb(vQ*2.2+vP.x*17.)*.75+r*.72; float k=smoothstep(.86,.7,e)*smoothstep(1.,.85,r); float sp=smoothstep(.72,.8,vn(vQ*9.+vP.x*31.))*smoothstep(1.,.6,r); a=max(k,sp*.8)*vF.a; float gl=smoothstep(.55,.35,e); o=vec4(c*a*(.5+.5*gl),a*.86); return; }
      if(t==6){ a=smoothstep(1.,.1,r)*vF.a; o=vec4(c*a,a); return; }
      if(t==7){ a=ri(r,.95,.05)*1.3+smoothstep(.45,.95,r)*step(r,.97)*.45*(.5+n); a+=ri(fract(r*5.-uT*2.),.5,.12)*.12*step(r,.95); o=vec4(c*a*vF.a*1.7,0); return; }
      if(t==8){ float g=fract(w/6.28318*3.-uT*3.4); a=ri(r,.9,.1)*g*g*1.6+smoothstep(.35,.9,r)*step(r,.95)*g*.45; o=vec4(c*a*vF.a*1.4,0); return; }
      if(t==9){ float h=vP.x; float x=(w*vP.y+h)/(2.*h); if(r>1.||x<0.||x>1.) discard; float kopf=min(1.,p*1.5),z=kopf-x; if(z<0.) discard; float s=exp(-z*3.4)*smoothstep(0.,.03,z+.015); float b=smoothstep(.42,.93,r)*smoothstep(1.,.94,r); a=b*s*(1.-smoothstep(.62,1.,p)); a+=ri(r,.94,.04)*s*(1.-p)*.9; o=vec4((c+.35*b)*a*vF.a*2.,a*.1); return; }
      if(t==10){ float e=fb(vQ*3.+vP.x*9.)*.6+r*.75; a=smoothstep(.95,.35,e)*vF.a; o=vec4(c*a,a); return; }
      if(t==11){ a=ri(r,.88,.09)*(.6+.4*step(.0,sin(w*4.+uT*2.)))+smoothstep(.15,.0,r)*.7; o=vec4(c*a*vF.a,0); return; }
      if(t==12){ float h=vP.x; if(r>1.||abs(w)>h) discard; float e=smoothstep(h,h*.6,abs(w)); for(int i=0;i<4;i++){ float k=clamp(p*1.45-float(i)*.13,0.,1.); a+=ri(r,.12+.86*k,.05+.03*k)*(1.-k)*1.5; } a+=smoothstep(p*1.4,p*.5,r)*(1.-p)*.28*(.3+n); a*=e; o=vec4(c*a*vF.a*1.15,0); return; }
      if(t==14){ float i=vP.x; if(r>1.||r<i) discard; float k=(r-i)/(1.-i); a=.15+.2*p+.16*n+ri(r,.972,.028)*.95+ri(r,i+.02,.022)*.7+ri(k,p,.05)*.55+step(k,p)*.12; o=vec4(c*a*vF.a,a*vF.a*.4); return; }
      if(t==15){ float e=fb(vQ*2.6+vP.x*11.+uT*.25)*.8+r*.66; float k=smoothstep(.95,.62,e); float gl=smoothstep(.78,.3,fb(vQ*5.+uT*.9)*.7+r*.45); o=vec4(vec3(.006,.004,.004)*k+c*gl*k*vF.a,k*.85*min(1.,vF.a*1.6)); return; }
      a=smoothstep(.9,.2,r+fb(vQ*3.+vP.x*7.)*.6-.2)*vF.a; o=vec4(c*a,a); }`;
  const VB = `in vec4 aI0,aI1; uniform mat4 uVP; out vec4 vF; out float vS; void main(){ vF=vec4(aI1.rgb,1); vS=aI1.a; gl_Position=uVP*vec4(aI0.xyz,1); }`;
  const FB_ = `in vec4 vF; in float vS; out vec4 o; void main(){ float k=clamp(1.-abs(vS),0.,1.); float a=k*k; o=vec4(vF.rgb*a+vec3(1.)*pow(k,8.)*dot(vF.rgb,vec3(.4)),0); }`;

  function instanz(va, buf, felder, stride, teiler) {
    const gl = G3.gl; gl.bindVertexArray(va); gl.bindBuffer(gl.ARRAY_BUFFER, buf); for (let i = 0; i < felder; i++) { gl.enableVertexAttribArray(4 + i); gl.vertexAttribPointer(4 + i, 4, gl.FLOAT, false, stride, i * 16); gl.vertexAttribDivisor(4 + i, teiler); } gl.bindVertexArray(null);
  }
  const FX = G3.fx = { TYP, ZEICHEN, teile: [], zeit: 0 };
  FX.start = function () {
    const gl = G3.gl; pT = G3.programm(VT, FT, "tupfer"); pZ = G3.programm(VZ, FZ, "zeichen"); pB = G3.programm(VB, FB_, "band");
    const neu = (d) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d.byteLength, gl.DYNAMIC_DRAW); return b; };
    bT = neu(dT); bZ = neu(dZ); bB = neu(dB); vaT = gl.createVertexArray(); vaZ = gl.createVertexArray(); vaB = gl.createVertexArray(); instanz(vaT, bT, 3, 48, 1); instanz(vaZ, bZ, 4, 64, 1); instanz(vaB, bB, 2, 32, 0);
  };
  FX.neuesBild = function (t) { nT = nZ = nB = 0; FX.zeit = t; };
  FX.tupfer = function (x, y, z, s, c, a, typ, seed, rot, hoch) { if (nT >= MAXT) return; const o = nT++ * 12; dT[o] = x; dT[o + 1] = y; dT[o + 2] = z; dT[o + 3] = s; dT[o + 4] = c[0]; dT[o + 5] = c[1]; dT[o + 6] = c[2]; dT[o + 7] = a; dT[o + 8] = typ; dT[o + 9] = seed || 0; dT[o + 10] = rot || 0; dT[o + 11] = hoch || 1; };
  FX.zeichen = function (x, y, z, w, sx, sz, typ, p, c, a, q, r) { if (nZ >= MAXZ) return; const o = nZ++ * 16; dZ[o] = x; dZ[o + 1] = y; dZ[o + 2] = z; dZ[o + 3] = w; dZ[o + 4] = sx; dZ[o + 5] = sz; dZ[o + 6] = typ; dZ[o + 7] = p; dZ[o + 8] = c[0]; dZ[o + 9] = c[1]; dZ[o + 10] = c[2]; dZ[o + 11] = a; dZ[o + 12] = q || 0; dZ[o + 13] = r || 0; };
  function be(p, c, s) { const o = nB++ * 8; dB[o] = p[0]; dB[o + 1] = p[1]; dB[o + 2] = p[2]; dB[o + 4] = c[0]; dB[o + 5] = c[1]; dB[o + 6] = c[2]; dB[o + 7] = s; }
  // Band von a nach b mit Zacken; quer = Richtung quer zur Kamera
  FX.band = function (a, b, breite, c, zack, seed, quer, stark) {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), n = zack ? Math.max(4, Math.floor(l / 0.35)) : 1; let v = a; const k = [c[0] * stark, c[1] * stark, c[2] * stark];
    for (let i = 1; i <= n && nB + 6 < MAXB; i++) {
      const p = i / n, s = Math.sin(p * Math.PI) * zack, q = [a[0] + (b[0] - a[0]) * p + (rausch(i, seed, 61) - 0.5) * 2 * s, a[1] + (b[1] - a[1]) * p + (rausch(i, seed, 62) - 0.5) * 2 * s, a[2] + (b[2] - a[2]) * p + (rausch(i, seed, 63) - 0.5) * 2 * s], x = quer[0] * breite, y = quer[1] * breite, z = quer[2] * breite;
      const v0 = [v[0] - x, v[1] - y, v[2] - z], v1 = [v[0] + x, v[1] + y, v[2] + z], q0 = [q[0] - x, q[1] - y, q[2] - z], q1 = [q[0] + x, q[1] + y, q[2] + z]; be(v0, k, -1); be(v1, k, 1); be(q1, k, 1); be(v0, k, -1); be(q1, k, 1); be(q0, k, -1); v = q;
    }
  };

  // ---- Teilchen mit eigener Bewegung: { x,y,z, vx,vy,vz, s0,s1, c, a, typ, t, d (Dauer), g (Schwerkraft), w (Drehen), boden }
  FX.wirf = function (o) { if (FX.teile.length < 900) { o.t = 0; o.r = o.r || Math.random() * 6; o.seed = Math.random(); FX.teile.push(o); } };
  const zf = (a, b) => a + Math.random() * (b - a);
  FX.funken = function (x, y, z, n, c, tempo, o) { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, e = Math.random(), v = tempo * zf(0.4, 1); FX.wirf(Object.assign({ x: x, y: y, z: z, vx: Math.cos(a) * v * (1 - e * 0.5), vy: v * zf(0.2, 1.1), vz: Math.sin(a) * v * (1 - e * 0.5), s0: zf(0.03, 0.06), s1: 0.01, c: c, a: 1, typ: 2, d: zf(0.25, 0.6), g: 5 }, o || {})); } };
  FX.blut = function (x, y, z, w, n, c) { c = c || [0.16, 0.008, 0.01]; for (let i = 0; i < n; i++) { const a = w + zf(-0.7, 0.7), v = zf(0.8, 3.2); FX.wirf({ x: x, y: y, z: z, vx: Math.cos(a) * v, vy: zf(0.6, 2.6), vz: Math.sin(a) * v, s0: zf(0.03, 0.075), s1: 0.03, c: c, a: 0.95, typ: 3, d: zf(0.35, 0.7), g: 9, boden: 1 }); } };
  FX.staub = function (x, z, n, c, s) { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = zf(0.2, 0.9); FX.wirf({ x: x + Math.cos(a) * 0.1, y: 0.06, z: z + Math.sin(a) * 0.1, vx: Math.cos(a) * v, vy: zf(0.1, 0.4), vz: Math.sin(a) * v, s0: 0.08 * (s || 1), s1: 0.3 * (s || 1), c: c || [0.09, 0.08, 0.07], a: 0.32, typ: 3, d: zf(0.4, 0.9), g: 0, br: 2.5 }); } };
  FX.splitter = function (x, y, z, n, c) { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = zf(0.6, 2.6); FX.wirf({ x: x, y: y + zf(0, 0.3), z: z, vx: Math.cos(a) * v, vy: zf(1, 3.4), vz: Math.sin(a) * v, s0: zf(0.03, 0.08), s1: 0.03, c: c, a: 1, typ: 6, d: zf(0.6, 1.2), g: 9, w: zf(-9, 9), hart: 1, flach: zf(0.35, 1) }); } };
  FX.schritt = function (dt, bodenFn) {
    const l = FX.teile;
    for (let i = l.length - 1; i >= 0; i--) {
      const p = l[i]; p.t += dt; if (p.t >= p.d) { l[i] = l[l.length - 1]; l.pop(); continue; }
      p.vy -= (p.g || 0) * dt; if (p.br) { const k = Math.exp(-p.br * dt); p.vx *= k; p.vy *= k; p.vz *= k; } p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.r += (p.w || 0) * dt; if (p.wirbel) { const a = p.wirbel * dt, c = Math.cos(a), s = Math.sin(a), x = p.x - p.mx, z = p.z - p.mz; p.x = p.mx + x * c - z * s; p.z = p.mz + x * s + z * c; }
      if (p.y < 0.02) { if (p.boden) { if (bodenFn && Math.random() < 0.35) bodenFn(p); l[i] = l[l.length - 1]; l.pop(); continue; } if (p.hart) { p.y = 0.02; p.vy *= -0.35; p.vx *= 0.6; p.vz *= 0.6; p.w *= 0.5; } }
    }
  };
  FX.teileZeichnen = function () { for (const p of FX.teile) { const q = p.t / p.d, s = p.s0 + (p.s1 - p.s0) * q, a = p.a * (p.typ === 3 || p.typ === 5 ? Math.sin(Math.min(1, q * 1.2 + 0.1) * Math.PI) : (q > 0.6 ? (1 - q) / 0.4 : 1)); FX.tupfer(p.x, p.y, p.z, s, p.c, a, p.typ, p.seed, p.r, p.flach || 1); } };

  FX.zeichneZeichen = function (vp) {
    if (!nZ) return; const gl = G3.gl; gl.bindBuffer(gl.ARRAY_BUFFER, bZ); gl.bufferSubData(gl.ARRAY_BUFFER, 0, dZ.subarray(0, nZ * 16)); gl.useProgram(pZ.p); gl.uniformMatrix4fv(pZ.u.uVP, false, vp); gl.uniform1f(pZ.u.uT, FX.zeit); gl.bindVertexArray(vaZ); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, nZ); G3.zaehler++; nZ = 0;
  };
  FX.zeichneRest = function (vp, re, ob) {
    const gl = G3.gl;
    if (nT) { gl.bindBuffer(gl.ARRAY_BUFFER, bT); gl.bufferSubData(gl.ARRAY_BUFFER, 0, dT.subarray(0, nT * 12)); gl.useProgram(pT.p); gl.uniformMatrix4fv(pT.u.uVP, false, vp); gl.uniform3fv(pT.u.uRe, re); gl.uniform3fv(pT.u.uOb, ob); gl.uniform1f(pT.u.uT, FX.zeit); gl.bindVertexArray(vaT); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, nT); G3.zaehler++; }
    if (nB) { gl.bindBuffer(gl.ARRAY_BUFFER, bB); gl.bufferSubData(gl.ARRAY_BUFFER, 0, dB.subarray(0, nB * 8)); gl.useProgram(pB.p); gl.uniformMatrix4fv(pB.u.uVP, false, vp); gl.bindVertexArray(vaB); gl.drawArrays(gl.TRIANGLES, 0, nB); G3.zaehler++; }
  };
})();
