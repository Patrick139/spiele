// gl_welt.js — die 3D-Darstellung: Kamera, Licht (Fackel des Helden mit Schatten an Mauern, Fackeln, Zauberlicht, Mond),
// Figuren, Effekte, Nachbearbeitung (Leuchten, Farbstimmung). Liest nur den Spielzustand, veraendert ihn nicht.
// G3.bild(z, dt) zeichnet ein Bild. G3.ich = Ich-Perspektive (Taste V). Ohne WebGL2 bleibt die alte 2D-Ansicht (grafik.js).
"use strict";
(function () {
  const M = G3.M, L = G3.LAGE, K = 32, FX = G3.fx, T = FX.TYP, Z = FX.ZEICHEN;
  const cv = document.getElementById("welt");
  const SW = 512, MAXL = 8;                               // Strahlen fuer den Mauerschatten, bewegte Lichter gleichzeitig
  let pFest, pFigur, pSchatten, pBild, pTiefe, pHell, pUnschaerfe, pEnde, sichtTex, sichtDaten, nebelTex, nebelDaten, atlas, vaBild, bBild, mondTiefe, mondVP;
  let karte = null, dorfKarte = null, buehneKarte = null, zielB = 0, zielH = 0, fbo = {}, vis = new WeakMap(), flecken = [], altBild = {}, tBuehne = 0, letzterPfeil = [];
  G3.ich = false; G3.stufe = 2; G3.skala = 1; G3.kam = { x: 0, z: 0, d: 16, nick: 0.98, ruck: 0 }; G3.wacht = [];

  // ---- Gemeinsames Licht -------------------------------------------------------------------------------------------
  const LICHT = `
  uniform vec3 uKam; uniform vec4 uSp; uniform vec3 uSpF; uniform sampler2D tSicht,tLicht,tSchatten,tNebel; uniform vec4 uFlk; uniform vec3 uGlut,uAmb,uDunst; uniform vec4 uL[${MAXL}]; uniform vec3 uLF[${MAXL}]; uniform int uLN; uniform vec3 uMond,uMondF; uniform float uVersatz,uDunstS;
  #ifdef MOND
  uniform highp sampler2DShadow tMond; uniform mat4 uMondVP;
  float mond(vec3 p){ vec4 q=uMondVP*vec4(p,1); vec3 s=q.xyz*.5+.5; s.z-=.0016; float e=1./2048.,a=0.; for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++) a+=texture(tMond,vec3(s.xy+vec2(x,y)*e*1.4,s.z)); return a/9.; }
  #else
  float mond(vec3 p){ return 1.; }
  #endif
  float sicht(vec2 p){ vec2 d=p-uSp.xz; float r=length(d); if(r<.35) return 1.; float a=atan(d.y,d.x)/6.2831853,w=.05/max(r,.8),s=0.; for(int i=-1;i<=1;i++){ float q=texture(tSicht,vec2(a+float(i)*w/6.2831853*1.5,.5)).r; s+=smoothstep(-.02,.24,q-r+.24); } return s/3.; }
  vec3 karte(vec2 p){ vec4 q=texture(tLicht,(p+uVersatz)/50.); q=q*q*2.; return vec3(dot(q,uFlk)); }
  void glanz(inout vec3 s,vec3 N,vec3 V,vec3 Li,vec3 c,float ex,vec3 sp,float dif,vec3 alb){ float nl=max(dot(N,Li),0.); vec3 H=normalize(Li+V); float k=pow(max(dot(N,H),0.),ex)*(ex+4.)*.06; s+=c*(alb*mix(nl,1.,dif)+sp*k*nl); }
  vec3 beleuchte(vec3 P,vec3 N,vec3 G,vec3 alb,float rau,float met,float ao,float sichtb){
    vec3 V=normalize(uKam-P),s=alb*uAmb*(.55+.45*N.y)*ao; float ex=exp2(9.*(1.-rau)+1.); vec3 sp=mix(vec3(.035)*(1.-rau*.7),alb*1.3+.05,met); vec3 dalb=alb*(1.-met*.6);
    vec3 D=uSp.xyz-P; float d=length(D),q=max(0.,1.-d*d/(uSp.w*uSp.w)); if(q>0.){ float v=sichtb<0.?sicht(P.xz+G.xz*.12):sichtb; glanz(s,N,V,D/d,uSpF*q*sqrt(q)*v*(.35+.65*ao)*2.5/(1.+d*d*.055),ex,sp,.22,dalb); }
    vec2 b=P.xz+G.xz*.34; float l=karte(b).x; vec2 gr=vec2(karte(b+vec2(.4,0)).x-l,karte(b+vec2(0,.4)).x-l); vec3 Li=normalize(vec3(gr.x*3.,.42+.2*l,gr.y*3.)+G*.4); glanz(s,N,V,Li,uGlut*l*1.75*(.45+.55*ao),ex,sp,.38,dalb);
    for(int i=0;i<${MAXL};i++){ if(i>=uLN) break; vec3 E=uL[i].xyz-P; float e=length(E),k=max(0.,1.-e/uL[i].w); if(k>0.) glanz(s,N,V,E/e,uLF[i]*k*k,ex,sp,.3,dalb); }
    if(uMondF.b>0.) glanz(s,N,V,uMond,uMondF*mond(P+G*.03),ex,sp,.0,dalb);
    return s; }
  vec3 dunst(vec3 c,vec3 P){ float d=length(uKam-P); return mix(c,uDunst,clamp(1.-exp(-d*uDunstS),0.,.92)); }`;
  const VFEST = `in vec3 aPos,aNor,aFar; in vec4 aMat; uniform mat4 uVP; uniform float uOben,uT,uMehr; out vec3 vP,vN,vC; flat out float vL; out vec2 vG; void main(){ vec3 p=aPos; if(aMat.x==1.&&uOben>.5) p.y=min(p.y,.42); if(p.y>1.05&&uMehr>0.) p.y+=uMehr; if(aMat.x==2.){ float w=sin(uT*1.3+p.x*1.7+p.z*1.1)+.5*sin(uT*2.9+p.z*2.3); p.xz+=vec2(.022,.012)*w*p.y; } vP=p; vN=aNor; vC=aFar; vL=aMat.y; vG=aMat.zw/255.; gl_Position=uVP*vec4(p,1); }`;
  const FFEST = `in vec3 vP,vN,vC; flat in float vL; in vec2 vG; uniform sampler2DArray tAlb,tNrm; uniform float uOben,uDorf,uNebelAn,uT; uniform vec2 uHeld; out vec4 o; ${"LICHT"}
  float dith(vec2 p){ return fract(52.9829189*fract(dot(floor(p),vec2(.06711056,.00583715)))); }
  void main(){ vec3 G=normalize(vN),an=abs(G),Tt,B; vec2 uv; if(an.y>.6){ uv=vP.xz*.5; Tt=vec3(1,0,0); B=vec3(0,0,1); } else if(an.z>an.x){ uv=vP.xy*.5; Tt=vec3(1,0,0); B=vec3(0,1,0); } else { uv=vP.zy*.5; Tt=vec3(0,0,1); B=vec3(0,1,0); }
    if(uOben>.5&&vP.y>.36){ vec2 d=vP.xz-uHeld; if(d.y>.12){ float k=length(vec2(d.x*.9,d.y-.7)); float c=smoothstep(1.75,1.05,k)*smoothstep(.36,.5,vP.y); if(c>dith(gl_FragCoord.xy)) discard; } }
    vec4 a=texture(tAlb,vec3(uv,vL)),n=texture(tNrm,vec3(uv,vL)); vec3 alb=a.rgb*a.rgb; float rau=a.a,ao=1.;
    if(uDorf>.5&&vL==9.){ vec4 a2=texture(tAlb,vec3(uv,10.)),n2=texture(tNrm,vec3(uv,10.)); float w=texture(tSchatten,vP.xz/50.).g; w=smoothstep(.34,.62,w+(n2.b-n.b)*.35+(texture(tAlb,vec3(uv*.37,13.)).r-.4)*.5); alb=mix(alb,a2.rgb*a2.rgb*1.15,w); n=mix(n,n2,w); rau=mix(rau,a2.a,w); }
    vec3 c2=vC*vC; if(vL>0.) c2*=mix(1.,.72+.6*texture(tAlb,vec3(uv*.23+.3,13.)).r*2.,.55); alb*=c2; vec2 m=(n.xy*2.-1.); if(vL==0.) m*=.15; vec3 N=normalize(G*(.35+sqrt(max(0.,1.-dot(m,m))))+Tt*m.x+B*m.y); 
    float d=texture(tSchatten,(vP.xz+G.xz*.3+uVersatz)/50.).r; ao=an.y>.6&&vP.y<.2?1.-.72*smoothstep(.12,.62,d):mix(.42,1.,smoothstep(-.05,.55,vP.y)); if(vL>0.) ao*=.55+.6*n.b;
    float met=smoothstep(.35,.9,vG.x); rau=mix(rau,.28,met); if(vL==0.) rau=mix(.75,.22,vG.x); else rau=mix(rau,rau*.55,vG.x);
    vec3 c=beleuchte(vP,N,G,alb,rau,vL==0.?met:met*.6,ao,-1.); float fl=.85+.15*dot(uFlk,vec4(.25)); c+=alb*vG.y*vG.y*7.*fl;
    if(uNebelAn>.5){ float nb=texture(tNebel,(vP.xz+G.xz*.45)/50.).r; c*=smoothstep(.05,.75,nb); }
    o=vec4(dunst(c,vP),1); }`;
  const KNO = `uniform mat4 uK[${G3.GELENKE}];`;
  const VFIG = `in vec3 aPos,aNor,aFar; in vec4 aMat; uniform mat4 uVP; ${KNO} out vec3 vP,vN,vC,vO; flat out float vL; out vec2 vG; void main(){ mat4 m=uK[int(aMat.x)]; vec4 p=m*vec4(aPos,1); vP=p.xyz; vN=mat3(m)*aNor; vO=aPos; vC=aFar; vL=aMat.y; vG=aMat.zw/255.; gl_Position=uVP*p; }`;
  const FFIG = `in vec3 vP,vN,vC,vO; flat in float vL; in vec2 vG; uniform sampler2DArray tAlb,tNrm; uniform float uDeck,uHell,uGeist; uniform vec3 uRand,uTon; out vec4 o; ${"LICHT"}
  float dith(vec2 p){ return fract(52.9829189*fract(dot(floor(p),vec2(.06711056,.00583715)))); }
  void main(){ if(uDeck<.985&&uDeck<dith(gl_FragCoord.xy)) discard; vec3 N=normalize(vN),alb=vC*vC; float w=1.; if(vL>0.){ vec2 uv=vO.xy*1.3+vO.z*.7; vec4 a=texture(tAlb,vec3(uv,vL)); w=dot(a.rgb*a.rgb,vec3(.33)); w=vL==15.?.55+.75*w:.6+1.9*w; } alb*=w*uTon;
    float met=smoothstep(.45,.85,vG.x),rau=mix(.85,.25,vG.x),ao=mix(.6,1.,smoothstep(-.1,.7,vP.y)); vec3 c=beleuchte(vP,N,vec3(0,0,0),alb,rau,met,ao,1.);
    vec3 V=normalize(uKam-vP); float fr=pow(1.-max(dot(N,V),0.),2.6); vec2 b=vP.xz; c+=fr*(uAmb*3.2+uGlut*karte(b).x*.5+uRand)*(.25+alb); c+=vC*vC*vG.y*vG.y*7.5; c=mix(c,vec3(1.5,1.35,1.15),uHell); c=mix(c,(uRand+.12)*(fr*2.+.25),uGeist); o=vec4(dunst(c,vP),1); }`;
  const VSCH = `in vec3 aPos; in vec4 aMat; uniform mat4 uVP; ${KNO} uniform vec4 uVon; out float vD; uniform vec2 uMitte; void main(){ vec3 p=(uK[int(aMat.x)]*vec4(aPos,1)).xyz; p.y=max(p.y,0.); vec3 q; if(uVon.w>.5){ float h=uVon.y-.02; float t=h/max(h-p.y,.35); q=uVon.xyz+(p-uVon.xyz)*t; } else q=p-uVon.xyz*(p.y/uVon.y); q.y=.022; vD=distance(q.xz,uMitte); gl_Position=uVP*vec4(q,1); }`;
  const FSCH = `in float vD; uniform float uStark; out vec4 o; void main(){ o=vec4(0,0,0,uStark*smoothstep(3.6,.4,vD)); }`;
  const VBILD = `in vec4 aI0,aI1; uniform mat4 uVP; out vec3 vP; out vec2 vU; void main(){ vP=aI0.xyz; vU=aI1.xy; gl_Position=uVP*vec4(aI0.xyz,1); }`;
  const FBILD = `in vec3 vP; in vec2 vU; uniform sampler2D tBild; uniform float uDeck,uEigen; out vec4 o; ${"LICHT"} void main(){ vec4 a=texture(tBild,vU); if(a.a<.35) discard; vec3 alb=a.rgb/a.a; alb*=alb; vec3 c=beleuchte(vP,normalize(vec3(0,.62,.78)),vec3(0),alb,.8,0.,1.,1.)+alb*uEigen; o=vec4(dunst(c,vP),1); }`;
  const FHELL = `in vec2 vT; uniform sampler2D tA; uniform vec2 uE; uniform float uGrenze; out vec4 o; void main(){ vec3 c=vec3(0); for(int y=0;y<2;y++)for(int x=0;x<2;x++) c+=min(texture(tA,vT+(vec2(x,y)-.5)*uE*2.).rgb,vec3(9.)); c*=.25; float h=max(c.r,max(c.g,c.b)); c*=smoothstep(uGrenze,uGrenze+.9,h); o=vec4(c,1); }`;
  const FUNS = `in vec2 vT; uniform sampler2D tA,tB; uniform vec2 uE; uniform float uMix; out vec4 o; void main(){ vec3 c=texture(tA,vT).rgb*.227; vec2 d=uE; c+=(texture(tA,vT+d*1.385).rgb+texture(tA,vT-d*1.385).rgb)*.316+(texture(tA,vT+d*3.231).rgb+texture(tA,vT-d*3.231).rgb)*.0703; o=vec4(c+texture(tB,vT).rgb*uMix,1); }`;
  const FENDE = `in vec2 vT; uniform sampler2D tA,tB,tC; uniform float uT,uBlut,uBlitz,uDunkel,uFarblos,uLeucht; uniform vec2 uE; uniform vec3 uStich; out vec4 o; float h1(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
  vec3 aces(vec3 x){ return clamp(x*(2.51*x+.03)/(x*(2.43*x+.59)+.14),0.,1.); }
  void main(){ vec3 c=texture(tA,vT).rgb; 
    #ifdef SCHARF
    vec3 n=texture(tA,vT+vec2(uE.x,0)).rgb+texture(tA,vT-vec2(uE.x,0)).rgb+texture(tA,vT+vec2(0,uE.y)).rgb+texture(tA,vT-vec2(0,uE.y)).rgb; c=max(vec3(0),c+(c-n*.25)*.35);
    #endif
    c+=(texture(tB,vT).rgb*.55+texture(tC,vT).rgb*.75)*uLeucht; c*=1.+uBlitz*4.5; c+=vec3(1.,.93,.78)*uBlitz*.06; vec2 q=(vT-.5)*vec2(1.,.92); float v=dot(q,q); c*=1.-smoothstep(.12,.62,v)*.72; c=mix(c,vec3(.045,.001,.001),clamp(uBlut*smoothstep(.1,.48,v)*.8,0.,1.)); c=aces(c*1.18); float g=dot(c,vec3(.3,.59,.11)); c=mix(c,vec3(g)*vec3(.95,.98,1.05),uFarblos); c=mix(c*uStich,c,smoothstep(0.,.55,g)); c=pow(c,vec3(1./2.2)); c+=(h1(vT*917.+fract(uT)*61.)-.5)*.022; o=vec4(c*(1.-uDunkel),1); }`;
  const setze = (t, mond) => (mond ? "#define MOND\n" : "") + t.replace("LICHT", LICHT);

  // ---- Start ---------------------------------------------------------------------------------------------------------------------
  G3.weltStart = function () {
    if (!cv || !G3.starte(cv)) return false;
    try { programme(); } catch (e) { G3.fehler = String(e.message || e); console.warn("3D-Ansicht nicht moeglich:", G3.fehler); return false; }
    cv.addEventListener("webglcontextlost", e => { e.preventDefault(); G3.ok = false; });
    cv.addEventListener("webglcontextrestored", () => location.reload());
    return G3.ok = true;
  };
  function programme() {
    const gl = G3.gl; G3.texturenBauen(); FX.start();
    pFest = [G3.programm(VFEST, setze(FFEST, false), "fest"), G3.programm(VFEST, setze(FFEST, true), "fest-mond")]; pFigur = [G3.programm(VFIG, setze(FFIG, false), "figur"), null]; pFigur[1] = pFigur[0];
    pSchatten = G3.programm(VSCH, FSCH, "schatten"); pBild = G3.programm(VBILD, setze(FBILD, false), "bild"); pTiefe = G3.programm(VFEST.replace("uniform float uOben,uT,uMehr;", "const float uOben=0.,uT=0.,uMehr=0.;"), "out vec4 o; void main(){ o=vec4(1); }", "tiefe");
    pHell = G3.programm(G3.VOLLBILD, FHELL, "hell"); pUnschaerfe = G3.programm(G3.VOLLBILD, FUNS, "unschaerfe"); pEnde = [G3.programm(G3.VOLLBILD, FENDE, "ende"), G3.programm(G3.VOLLBILD, "#define SCHARF\n" + FENDE, "ende-scharf")];
    sichtDaten = new Float32Array(SW); sichtTex = G3.textur(SW, 1, { innen: gl.R16F, format: gl.RED, typ: gl.FLOAT, daten: sichtDaten, randS: gl.REPEAT });
    nebelDaten = new Uint8Array(2500); nebelTex = G3.textur(50, 50, { innen: gl.R8, format: gl.RED, typ: gl.UNSIGNED_BYTE, daten: nebelDaten });
    atlas = { cv: document.createElement("canvas"), n: 0, platz: {} }; atlas.cv.width = atlas.cv.height = 1024; atlas.ctx = atlas.cv.getContext("2d", { willReadFrequently: true }); atlas.tex = G3.textur(1024, 1024, { innen: gl.RGBA, format: gl.RGBA, typ: gl.UNSIGNED_BYTE });
    vaBild = gl.createVertexArray(); bBild = gl.createBuffer(); gl.bindVertexArray(vaBild); gl.bindBuffer(gl.ARRAY_BUFFER, bBild); gl.bufferData(gl.ARRAY_BUFFER, 32 * 6, gl.DYNAMIC_DRAW); for (let i = 0; i < 2; i++) { gl.enableVertexAttribArray(4 + i); gl.vertexAttribPointer(4 + i, 4, gl.FLOAT, false, 32, i * 16); } gl.bindVertexArray(null);
    if (gl.getError() !== gl.NO_ERROR) console.warn("GL-Meldung beim Start");
  }

  // ---- Zeichenziele ------------------------------------------------------------------------------------------------------------------
  function ziele(b, h) {
    const gl = G3.gl, ms = G3.stufe >= 2 ? 4 : 0; if (fbo.b === b && fbo.h === h && fbo.ms === ms) return;
    for (const k of ["f", "r", "h0", "h1", "i0", "i1"]) if (fbo[k]) { gl.deleteFramebuffer(fbo[k].f); if (fbo[k].t) gl.deleteTexture(fbo[k].t); (fbo[k].rb || []).forEach(x => gl.deleteRenderbuffer(x)); }
    const I = G3.hdr ? gl.RGBA16F : gl.RGBA8, ty = G3.hdr ? gl.HALF_FLOAT : gl.UNSIGNED_BYTE;
    const tex = (w, x) => { const t = G3.textur(w, x, { innen: I, format: gl.RGBA, typ: ty }), f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return { f: f, t: t, b: w, h: x }; };
    fbo.r = tex(b, h); const f = gl.createFramebuffer(), c = gl.createRenderbuffer(), d = gl.createRenderbuffer(); const samples = ms ? Math.min(ms, (gl.getInternalformatParameter(gl.RENDERBUFFER, I, gl.SAMPLES) || [0])[0] || 0) : 0; gl.bindFramebuffer(gl.FRAMEBUFFER, f);
    if (samples) { gl.bindRenderbuffer(gl.RENDERBUFFER, c); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, samples, I, b, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, c); } else gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, fbo.r.t, 0);
    gl.bindRenderbuffer(gl.RENDERBUFFER, d); if (samples) gl.renderbufferStorageMultisample(gl.RENDERBUFFER, samples, gl.DEPTH24_STENCIL8, b, h); else gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH24_STENCIL8, b, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_STENCIL_ATTACHMENT, gl.RENDERBUFFER, d);
    fbo.f = { f: f, rb: [c, d], direkt: !samples }; if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE && G3.hdr) { G3.hdr = false; fbo.b = 0; ziele(b, h); return; }
    const b4 = Math.max(2, b >> 2), h4 = Math.max(2, h >> 2), b16 = Math.max(2, b >> 4), h16 = Math.max(2, h >> 4); fbo.h0 = tex(b4, h4); fbo.h1 = tex(b4, h4); fbo.i0 = tex(b16, h16); fbo.i1 = tex(b16, h16); fbo.b = b; fbo.h = h; fbo.ms = ms;
  }

  // ---- Sicht des Helden: 512 Strahlen bis zur Mauer, dazu gesehene Kacheln --------------------------------------------------------------
  function sichtRechnen(sp, R, dt, z) {
    const gl = G3.gl, x = sp.x / K, zz = sp.y / K, e = z.ebene; for (let i = 0; i < SW; i++) sichtDaten[i] = G3.strahl(karte.dicht, x, zz, (i + 0.5) / SW * TAU, R + 1.5);
    gl.bindTexture(gl.TEXTURE_2D, sichtTex); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, SW, 1, gl.RED, gl.FLOAT, sichtDaten);
    if (!karte.gesehen) { karte.gesehen = new Uint8Array(2500); karte.nebel = new Float32Array(2500); if (karte.rund) karte.gesehen.fill(1), karte.nebel.fill(1); }
    const g = karte.gesehen, n = karte.nebel, r = Math.ceil(R) + 1, gx = Math.floor(x), gz = Math.floor(zz);
    for (let j = gz - r; j <= gz + r; j++) for (let i = gx - r; i <= gx + r; i++) { if (i < 0 || j < 0 || i >= 50 || j >= 50 || g[j * 50 + i]) continue; const dx = i + 0.5 - x, dz = j + 0.5 - zz, d = Math.hypot(dx, dz); if (d > R * 0.96) continue; let a = Math.atan2(dz, dx) / TAU; if (a < 0) a += 1; const q = Math.max(sichtDaten[Math.floor(a * SW) % SW], sichtDaten[Math.floor(a * SW + 8) % SW], sichtDaten[Math.floor(a * SW + SW - 8) % SW]); if (d <= q + 0.95) g[j * 50 + i] = 1; }
    const k = 1 - Math.exp(-dt * 7); for (let i = 0; i < 2500; i++) { n[i] += ((g[i] ? 1 : 0) - n[i]) * k; nebelDaten[i] = n[i] * 255; } gl.bindTexture(gl.TEXTURE_2D, nebelTex); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 50, 50, gl.RED, gl.UNSIGNED_BYTE, nebelDaten);
  }
  function sichtbarFuerHeld(sp, x, y) { const dx = (x - sp.x) / K, dz = (y - sp.y) / K, d = Math.hypot(dx, dz); if (d < 1.6) return true; let a = Math.atan2(dz, dx) / TAU; if (a < 0) a += 1; const i = Math.floor(a * SW), w = Math.ceil(0.4 / d / TAU * SW); for (let k = -1; k <= 1; k++) if (sichtDaten[(i + k * w + SW * 2) % SW] > d - 0.35) return true; return false; }

  // ---- Bilderatlas: Gegenstaende und Ambros' Moebel werden wie bisher gezeichnet (itemgrafik.js, kammer.js) und in den Raum gestellt ------------
  function bildPlatz(sch, malen) {
    let p = atlas.platz[sch]; if (p) return p; if (atlas.n >= 64) { atlas.n = 0; atlas.platz = {}; atlas.ctx.clearRect(0, 0, 1024, 1024); }
    const i = atlas.n++, x = (i % 8) * 128, y = Math.floor(i / 8) * 128, c = atlas.ctx; c.save(); c.beginPath(); c.rect(x, y, 128, 128); c.clip(); c.translate(x + 64, y + 118); const an = ANIM; malen(c); ANIM = an; c.restore(); p = atlas.platz[sch] = { u0: (x + 1) / 1024, v0: (y + 1) / 1024, u1: (x + 127) / 1024, v1: (y + 127) / 1024 }; atlas.neu = true; return p;
  }

  // ---- Kamera -----------------------------------------------------------------------------------------------------------------------------------
  const P = M.neu(), V = M.neu(), VP = M.neu(); G3.VP = VP; const FOV = 0.56;
  function kameraSetzen(a, ziel, seiten, fov, nah) { M.persp(P, fov, seiten, nah || 0.3, 70); M.blick(V, a, ziel, [0, 1, 0]); M.mal(VP, P, V); G3.auge = a; G3.rechts = [V[0], V[4], V[8]]; G3.hoch = [V[1], V[5], V[9]]; G3.vor = [-V[2], -V[6], -V[10]]; G3.fov = fov; G3.seiten = seiten; }
  // Bildpunkt (0..1) -> Weltpunkt in Spielpixeln auf Koerperhoehe
  G3.zielPunkt = function (u, v) { if (!G3.auge) return null; const t = Math.tan(G3.fov / 2), x = (u * 2 - 1) * t * G3.seiten, y = (1 - v * 2) * t, d = [0, 1, 2].map(i => G3.vor[i] + G3.rechts[i] * x + G3.hoch[i] * y); if (d[1] > -0.05) return { x: (G3.auge[0] + d[0] * 60) * K, y: (G3.auge[2] + d[2] * 60) * K }; const s = (0.45 - G3.auge[1]) / d[1]; return { x: (G3.auge[0] + d[0] * s) * K, y: (G3.auge[2] + d[2] * s) * K }; };
  G3.schirm = function (x, y, h) { const p = M.punkt(VP, x / K, h, y / K); return { x: p[0] * 0.5 + 0.5, y: 0.5 - p[1] * 0.5, vorn: p[3] > 0 }; };

  // ---- Lichter --------------------------------------------------------------------------------------------------------------------------------------
  let lichter = []; const lPos = new Float32Array(MAXL * 4), lFar = new Float32Array(MAXL * 3);
  function licht(x, y, z, r, c, i) { lichter.push([x, y, z, r, c[0] * i, c[1] * i, c[2] * i]); }
  G3.licht = licht;
  function lichterPacken(mx, mz) { lichter.forEach(l => { l.p = (l[4] + l[5] + l[6]) * l[3] / (1 + Math.hypot(l[0] - mx, l[2] - mz) * 0.25); }); lichter.sort((a, b) => b.p - a.p); const n = Math.min(MAXL, lichter.length); for (let i = 0; i < n; i++) { lPos.set(lichter[i].slice(0, 4), i * 4); lFar.set(lichter[i].slice(4, 7), i * 3); } return n; }

  // ---- Figuren sammeln -----------------------------------------------------------------------------------------------------------------------------------
  let figuren = []; const wurzelPool = []; let nW = 0;
  function wurzel(x, y, z, blick, s) { const m = wurzelPool[nW] || (wurzelPool[nW] = M.neu()); nW++; M.eins(m); M.schiebe(m, x, y, z); M.drehY(m, Math.PI / 2 - blick); if (s && s !== 1) M.mass(m, s, s, s); return m; }
  function auge(o) { let v = vis.get(o); if (!v) { v = { ph: Math.random() * 6, geh: 0, blick: o.blick || 0, x: o.x, y: o.y, aus: 0, zuck: 0, da: 0, hiebT: 9, wurfT: 9, zauT: 9, leben: o.leben, tot: o.tot ? 9 : 0 }; vis.set(o, v); } return v; }
  function drehe(v, w, dt, tempo) { let d = w - v.blick; while (d > Math.PI) d -= TAU; while (d < -Math.PI) d += TAU; v.blick += d * (1 - Math.exp(-dt * tempo)); }
  function laufen(o, v, dt, schritt) { const dx = (o.x - v.x) / K, dz = (o.y - v.y) / K, w = Math.hypot(dx, dz), t = dt > 0 ? w / dt : 0; v.x = o.x; v.y = o.y; if (w > 2) return; v.geh += (Math.min(1, t / 1.6) - v.geh) * (1 - Math.exp(-dt * 11)); v.ph += w * schritt; v.tempo = t; }
  function dazu(f) { figuren.push(f); return f; }
  const WEISS = [1, 1, 1], NULL3 = [0, 0, 0];

  function gegnerFigur(g, z, sp, dt, t) {
    const v = auge(g), x = g.x / K, y = g.y / K; if (g.tot && !v.tot) { v.tot = 0.001; v.richt = Math.random() < 0.75 ? 1 : -1; stirbt(g, v); } if (g.tot) v.tot += dt;
    const innen = !z.ebene.geheim || !z.ebene.geheim.innen, da = innen && (sichtbarFuerHeld(sp, g.x, g.y) || g.art === "ambros"); v.da += ((da ? 1 : 0) - v.da) * (1 - Math.exp(-dt * 9)); if (da && v.da > 0.9) v.da = 1; if (v.da < 0.03 || Math.hypot(x - G3.kam.x, y - G3.kam.z) > (G3.ich ? 16 : 13)) { v.x = g.x; v.y = g.y; return; }
    if (g.leben < v.leben - 0.01 && !g.tot) { v.zuck = 1; treffer(g, sp); } v.leben = g.leben; v.zuck = Math.max(0, v.zuck - dt * 5);
    laufen(g, v, dt, g.art === "spinne" ? 7 : (g.art === "brecher" ? 4.2 : 5.4)); const w = g.art === "schildtraeger" && g.zustand !== "idle" ? g.schildW || 0 : (g.art === "brecher" && (g.zustand === "sturm" || g.zustand === "ank") ? g.zielW : (g.art === "skelett" && g.zustand === "ank" ? g.zielW : g.blick)); if (!g.tot && g.zustand !== "idle" && !(g.gebRem > 0)) drehe(v, w || 0, dt, 12);
    let aus = 0, hieb = -1, h = { t: t, id: g.id, ph: v.ph, geh: v.geh, zuck: v.zuck, tot: v.tot ? Math.min(1, v.tot / 0.55) : 0, richt: v.richt, hieb: -1 }, halt = g.art, s = 1, mod = g.art, rand = NULL3, ton = WEISS;
    const an = d => Math.max(0, Math.min(1, 1 - g.t / d)); if (g.zustand === "ank" || g.zustand === "stampf") aus = an(g.art === "zombie" ? (g.zustand === "stampf" ? WAECHTER_STAMPF_ANK : g.ankZeit || ZOMBIE_ANK) : g.art === "skelett" ? SKELETT_ANK : g.art === "spinne" ? SPINNE_ANK : g.art === "brecher" ? (g.nah ? 0.6 : BRECHER_ANK) : g.art === "beschwoerer" ? BESCHW_RUF_ZEIT : ZOMBIE_ANK);
    if (g.zustand === "hieb") hieb = Math.max(0, Math.min(1, 1 - g.t / 0.15)); v.aus += (aus - v.aus) * (1 - Math.exp(-dt * 20)); h.aus = v.aus; h.hieb = hieb;
    if (g.art === "zombie" && g.boss) { mod = "waechter"; s = 1.5; licht(x, 0.9, y, 3, [0.4, 0.5, 1], 0.7); } if (g.art === "zombie") { h.hieb = hieb < 0 ? -1 : hieb; const n = g.id % 3; if (!g.boss) ton = [WEISS, [1.12, 0.98, 0.85], [0.86, 1.0, 1.08]][n]; s *= 0.97 + (g.id % 5) * 0.02; }
    if (g.art === "schildtraeger") { v.unten = (v.unten || 0) + ((g.schildDown > 0 ? 1 : 0) - (v.unten || 0)) * (1 - Math.exp(-dt * 10)); h.unten = v.unten; if (g.blockT > 0.16 && !v.block) { v.block = 1; FX.funken(x + Math.cos(w) * 0.4, 0.7, y + Math.sin(w) * 0.4, 9, [2.4, 1.7, 0.8], 2.6); } if (!(g.blockT > 0)) v.block = 0; }
    if (g.art === "brecher") { s = 1.24; h.nah = g.nah; h.sturm = g.zustand === "sturm"; h.unten = g.zustand === "benommen"; if (h.sturm && Math.random() < dt * 40) FX.staub(x, y, 1, null, 1.3); }
    if (g.art === "beschwoerer") { licht(x + 0.2, 1.2, y, 2.6 + v.aus * 2, [0.62, 0.32, 1], 0.7 + v.aus * 1.6); if (Math.random() < dt * (4 + v.aus * 40)) FX.wirf({ x: x + (Math.random() - 0.5) * 0.5, y: 0.1, z: y + (Math.random() - 0.5) * 0.5, vx: 0, vy: 0.9, vz: 0, s0: 0.05, s1: 0.01, c: [1.1, 0.5, 2], a: 0.9, typ: 2, d: 0.9 }); }
    if (g.art === "ambros") {
      halt = "ambros"; mod = g.stufe === 1 ? (g.flucht ? "ambros11" : "ambros1") : (g.stufe === 2 ? "ambros2" : "ambros3"); s = g.stufe === 1 ? 1.08 : (g.stufe === 2 ? 1.22 : (g.flucht ? 1.2 : 1.62)); h.stab = g.stufe === 1; h.aus = v.aus2 = (v.aus2 || 0) + ((g.pause > 0 ? 1 : 0) - (v.aus2 || 0)) * (1 - Math.exp(-dt * 9)); h.sturm = !!g.sturm;
      if (g.tot) mod = "ambros1", s = 1.02; const c = g.stufe === 1 ? [1, 0.8, 0.45] : (g.stufe === 2 ? [0.7, 0.3, 1] : [1, 0.16, 0.1]); if (!g.tot) licht(x, 1.3, y, 3.6 + h.aus * 2, c, 0.7 + h.aus); if (g.verwandelT > 0) { licht(x, 1, y, 7, [1, 0.2, 0.1], 5 * g.verwandelT); if (Math.random() < 0.8) FX.funken(x, 0.8, y, 4, [2.2, 0.4, 0.2], 4); }
      if (g.stufe === 3 && !g.flucht && !g.tot) tentakel(x, y, t); if (g.stufe >= 2 && !g.tot && Math.random() < dt * 14) FX.wirf({ x: x + (Math.random() - 0.5) * 0.7, y: Math.random() * 1.4, z: y + (Math.random() - 0.5) * 0.5, vx: 0, vy: 0.5, vz: 0, s0: 0.14, s1: 0.32, c: [0.012, 0.006, 0.018], a: 0.6, typ: 3, d: 1.1 });
    }
    if (g.elite && !g.tot) { s *= 1.2; rand = [0.9, 0.12, 0.06]; licht(x, 0.7, y, 2.8, [1, 0.2, 0.12], 0.9); if (Math.random() < dt * 9) FX.wirf({ x: x + (Math.random() - 0.5) * 0.5, y: 0.1, z: y + (Math.random() - 0.5) * 0.5, vx: 0, vy: 1.1, vz: 0, s0: 0.05, s1: 0.01, c: [2.2, 0.45, 0.15], a: 0.9, typ: 2, d: 0.8 }); }
    if (g.gebRem > 0) { ton = [0.75, 0.85, 1.15]; rand = [0.25, 0.35, 0.6]; h.geh = 0; if (Math.random() < dt * 6) FX.tupfer(x + (Math.random() - 0.5) * 0.4, 1.35, y, 0.05, [1.5, 1.4, 0.9], 0.8, T.stern, 0); }
    if ((h.unten === true || g.schildDown > 0) && !g.tot) for (let i = 0; i < 3; i++) { const a = t * 5 + i * 2.1; FX.tupfer(x + Math.cos(a) * 0.3, 1.5 * s, y + Math.sin(a) * 0.3, 0.09, [2, 1.6, 0.6], 0.9, T.stern, 0); }
    const beb = g.gebRem > 0 ? Math.sin(t * 60) * 0.008 : 0, leiche = v.tot > 0; dazu({ m: G3.modell(mod), w: wurzel(x + beb, 0, y, v.blick, s), halt: halt, h: h, x: x, z: y, deck: v.da * (leiche && v.tot > 45 ? Math.max(0, 46 - v.tot) : 1), hell: g.trefferBlink > 0 ? Math.min(0.5, g.trefferBlink * 5) : 0, rand: rand, ton: ton, schatten: leiche ? 0 : 1, s: s });
    if (g.leben < g.lebenMax && !g.tot && g.art !== "ambros" && !g.boss) G3.balken.push({ x: g.x, y: g.y, h: (g.art === "spinne" ? 0.75 : 1.42) * s, a: Math.max(0, g.leben / g.lebenMax), d: v.da });
    warnung(g, x, y);
  }
  function tentakel(x, y, t) { for (let k = 0; k < 6; k++) { const a = k / 6 * TAU + t * 0.4; let v = [x, 0.25, y]; for (let i = 1; i <= 9; i++) { const q = i / 9, r = q * 2.5, w = a + Math.sin(t * 1.7 + k + q * 3) * 0.45 * q; const p = [x + Math.cos(w) * r, 0.1 + Math.sin(q * 3.1) * 0.6 * (0.7 + 0.3 * Math.sin(t * 2.4 + k)), y + Math.sin(w) * r]; FX.tupfer(p[0], p[1], p[2], 0.26 * (1.12 - q), [0.012, 0.006, 0.016], 0.95, T.rauch, k * 0.13); if (i % 3 === 0) FX.tupfer(p[0], p[1] + 0.05, p[2], 0.07, [1.6, 0.14, 0.1], 0.6, T.glut, 0); v = p; } } }

  // rote Ankuendigungen der Gegner
  const ROT = [1.05, 0.13, 0.07], VIO = [0.62, 0.24, 1.25];
  const bisWand = (x, y, w, l) => Math.max(0.3, Math.min(l, G3.strahl(karte.dicht, x, y, w, l)));
  function warnung(g, x, y) {
    if (g.tot || g.zustand !== "ank") return; const e = 0.03;
    if (g.art === "zombie") FX.zeichen(x, e, y, g.blick, (g.reich || ZOMBIE_REICH) / K + 0.3, (g.reich || ZOMBIE_REICH) / K + 0.3, Z.sektor, 1 - g.t / (g.ankZeit || ZOMBIE_ANK), ROT, 1, 0.8);
    else if (g.art === "schildtraeger") FX.zeichen(x, e, y, g.blick, (g.reich || 40) / K + 0.3, (g.reich || 40) / K + 0.3, Z.sektor, 1 - g.t / ZOMBIE_ANK, ROT, 1, 0.8);
    else if (g.art === "skelett") { const l = bisWand(x, y, g.zielW, SKELETT_ABST_OBEN / K); FX.zeichen(x + Math.cos(g.zielW) * l / 2, e, y + Math.sin(g.zielW) * l / 2, g.zielW, l / 2, 0.11, Z.linie, 1 - g.t / SKELETT_ANK, ROT, 0.9, 9); }
    else if (g.art === "brecher" && !g.nah) { const l = bisWand(x, y, g.zielW, BRECHER_STRECKE / K); FX.zeichen(x + Math.cos(g.zielW) * l / 2, e, y + Math.sin(g.zielW) * l / 2, g.zielW, l / 2, g.radius / K + 0.1, Z.linie, 1 - g.t / BRECHER_ANK, ROT, 1.1, 8); }
    else if (g.art === "brecher") FX.zeichen(x, e, y, g.blick, 1.95, 1.95, Z.sektor, 1 - g.t / 0.6, ROT, 1, 0.9);
    else if (g.art === "beschwoerer") { const p = 1 - g.t / BESCHW_RUF_ZEIT; FX.zeichen(x, e, y, 0, 0.4 + p * 1.2, 0.4 + p * 1.2, Z.rune, p, VIO, 0.5 + p, 2.5); }
    else if (g.art === "spinne") FX.zeichen(x, e, y, 0, 0.75, 0.75, Z.kreis, 1 - g.t / SPINNE_ANK, ROT, 0.55);
  }
  function fleck(x, y, s, art, c, a) { if (flecken.length > 90) flecken.shift(); flecken.push({ x: x, z: y, s: s, r: Math.random() * TAU, q: Math.random(), art: art, c: c, a: a, t: 0 }); }
  const BLUTF = { zombie: [0.045, 0.06, 0.012], spinne: [0.07, 0.075, 0.01], skelett: null, schildtraeger: [0.085, 0.006, 0.006], brecher: [0.085, 0.006, 0.006], beschwoerer: [0.04, 0.012, 0.075], ambros: [0.07, 0.004, 0.012] };
  function treffer(g, sp) { const x = g.x / K, y = g.y / K, w = Math.atan2(g.y - sp.y, g.x - sp.x), c = BLUTF[g.art]; if (c) FX.blut(x, 0.75, y, w, 9, c.map(q => q * 1.6)); else FX.splitter(x, 0.6, y, 6, [0.5, 0.47, 0.36]); FX.funken(x, 0.75, y, 5, [2, 1.5, 0.9], 2.2); if (c) fleck(x + Math.cos(w) * 0.4, y + Math.sin(w) * 0.4, 0.3 + Math.random() * 0.25, Z.blut, c, 0.85); }
  function stirbt(g, v) { const x = g.x / K, y = g.y / K, c = BLUTF[g.art]; if (g.art === "skelett") { FX.splitter(x, 0.5, y, 14, [0.5, 0.47, 0.36]); FX.staub(x, y, 5); } else { FX.blut(x, 0.7, y, Math.random() * 6, 16, c && c.map(q => q * 1.6)); fleck(x, y, 0.75 + Math.random() * 0.4, Z.blut, c || [0.08, 0.005, 0.005], 0.95); FX.staub(x, y, 3); } if (g.elite || g.boss) { FX.funken(x, 0.8, y, 40, [2.4, 1.2, 0.4], 5, { d: 0.9 }); G3.kam.ruck = 0.35; } }

  function heldFigur(z, sp, dt, t) {
    const v = auge(sp), x = sp.x / K, y = sp.y / K; laufen(sp, v, dt, 4.7); drehe(v, sp.blick || 0, dt, 22); if (G3.ich) v.blick = sp.blick; if (z.invOffen) drehe(v, Math.PI / 2 - 0.25 + Math.sin(t * 0.7) * 0.3, G3.dtEcht, 6);
    v.hiebT += dt; v.wurfT += dt; v.zauT += dt; if (sp.schlagAktiv > 0 && !(v.schlag > 0)) { v.hiebT = 0; v.nr = sp.kombo || 1; } v.schlag = sp.schlagAktiv; if (z.axt && !v.axt) v.wurfT = 0; v.axt = z.axt; if (sp.mana < (v.mana || 0) - 4) v.zauT = 0; v.mana = sp.mana;
    if (sp.leben < v.leben - 0.01) { v.zuck = 1; FX.blut(x, 0.8, y, Math.random() * 6, 10); fleck(x, y, 0.3, Z.blut, [0.085, 0.006, 0.006], 0.7); G3.kam.ruck = Math.max(G3.kam.ruck, 0.22); } v.leben = sp.leben; v.zuck = Math.max(0, v.zuck - dt * 4);
    if (z.tot) v.tot = (v.tot || 0) + dt; else v.tot = 0; const w = sp.ausr && sp.ausr.waffe ? sp.ausr.waffe.art : sp.held.waffe, dauer = v.nr === 3 ? 0.3 : 0.24;
    const h = { t: t, id: 1, ph: v.ph, geh: v.geh, zuck: v.zuck, hieb: v.hiebT < dauer ? v.hiebT / dauer : -1, nr: v.nr, wurf: v.wurfT < 0.22 ? 1 - v.wurfT / 0.22 : 0, zauber: v.zauT < 0.45 ? 1 - v.zauT / 0.45 : 0, roll: sp.dodgeT > 0 ? sp.dodgeT / DODGE_DAUER : 0, sprung: sp.sprung ? 1 : 0, stab: w === "stab" || w === "kristall", laterne: sp.held.id === "anselm", tot: v.tot ? Math.min(1, v.tot / 0.7) : 0, richt: 1 };
    let hoehe = (sp.sprungH || 0) / K; if (karte && karte.gitter && z.phase === "dungeon") { const tr = z.ebene.treppe, tx = x - tr.x, tz = y - tr.y; if (tx > 0 && tx < 1 && tz > 0 && tz < 1 && !treppeGesperrt(z.ebene)) hoehe -= Math.floor((1 - tz) * 6) * 0.15; }
    const b = sp.baerWeich || 0; if (b > 0 && b < 1) { licht(x, 0.7, y, 4, [0.4, 1, 0.3], 2.5 * Math.sin(b * Math.PI)); for (let i = 0; i < 2; i++) FX.wirf({ x: x + Math.cos(t * 20 + i * 3) * 0.6, y: 0.2 + Math.random(), z: y + Math.sin(t * 20 + i * 3) * 0.6, mx: x, mz: y, wirbel: 7, vx: 0, vy: 1, vz: 0, s0: 0.09, s1: 0.05, c: [0.16, 0.36, 0.08], a: 1, typ: 4, d: 0.6, w: 6 }); }
    if (sp.dodgeT > 0) { if (Math.random() < dt * 60) FX.staub(x, y, 1); }
    if (v.geh > 0.7 && Math.sin(v.ph) * (v.altS || 0) < 0 && z.phase === "dungeon") FX.staub(x, y, 1, [0.05, 0.045, 0.04], 0.6); v.altS = Math.sin(v.ph);
    if (sp.held.id === "anselm" && !G3.ich) licht(x + Math.cos(v.blick - 1.4) * 0.3, 0.55, y + Math.sin(v.blick - 1.4) * 0.3, 2.6, [1, 0.72, 0.38], 0.9);
    if (w === "kristall") licht(x + Math.cos(v.blick) * 0.4, 1.2, y + Math.sin(v.blick) * 0.4, 2.2, [0.5, 0.7, 1], 0.7);
    if (G3.ich) { G3.ichHaltung = h; return; } const puls = b > 0 && b < 1 ? 1 + Math.sin(b * Math.PI) * 0.15 : 1;
    dazu({ m: b > 0.5 ? G3.modell("baer") : G3.heldModell(sp.held, sp.ausr), w: wurzel(x, hoehe, y, v.blick, 1.04 * puls), halt: b > 0.5 ? "baer" : "held", h: h, x: x, z: y, deck: 1, hell: 0, rand: sp.unverw > 0 && !(sp.sprung) ? [0.25, 0.42, 0.8] : [0.05, 0.05, 0.06], ton: v.zuck > 0.3 ? [1.6, 0.7, 0.65] : WEISS, schatten: 1, held: true, s: 1.04 });
    if (h.hieb >= 0 && !G3.ich) { const r = (sp.reichweite || KOMBO_REICHWEITE) / K, g = v.nr === 3; if (g) FX.zeichen(x, 0.5, y, sp.blick, r, r, Z.hieb, h.hieb, [2.0, 1.35, 0.4], 0.9, KOMBO_BOGEN * 0.55, 1); else FX.zeichen(x, 0.75, y, sp.blick, r, r, Z.hieb, h.hieb, b > 0.5 ? [1.5, 1.0, 0.55] : [0.95, 1.1, 1.5], 0.7, KOMBO_BOGEN, v.nr === 2 ? -1 : 1); if (g && v.hiebT > 0.12 && !v.auf) { v.auf = 1; const fx = x + Math.cos(sp.blick) * r * 0.75, fz = y + Math.sin(sp.blick) * r * 0.75; FX.staub(fx, fz, 6); FX.funken(fx, 0.1, fz, 8, [2, 1.3, 0.5], 2.5); G3.kam.ruck = Math.max(G3.kam.ruck, 0.1); } } else v.auf = 0;
  }

  // ---- Dinge am Boden -------------------------------------------------------------------------------------------------------------------------------------------
  let bilder = [];
  function ding(art, x, y, z, w, s, o) { const f = Object.assign({ m: G3.modell(art), w: wurzel(x, y, z, w, s), x: x, z: z, deck: 1, hell: 0, rand: NULL3, ton: WEISS, schatten: 0.6 }, o || {}); return dazu(f); }
  function kippen(m, art) { return m; }
  const deckelR = [null, [0, 0, 0, 0, 0, 0]];
  function funde(z, sp, dt, t) {
    const innen = z.ebene.geheim && z.ebene.geheim.innen;
    for (const f of z.funde) {
      const x = f.x / K, y = f.y / K; if (f.art === "teppich" || (f.geheim ? !innen : innen)) continue; if (f.x < 0 || f.y < 0 || Math.hypot(x - G3.kam.x, y - G3.kam.z) > 14) continue; if (!f.geheim && !sichtbarFuerHeld(sp, f.x, f.y) && !(karte.gesehen && karte.gesehen[Math.floor(y) * 50 + Math.floor(x)])) continue; const da = f.geheim || sichtbarFuerHeld(sp, f.x, f.y), schein = (c, r, i) => { if (da) { FX.tupfer(x, 0.35, y, r, c, i * (0.8 + 0.2 * Math.sin(t * 3)), T.glut, 0); licht(x, 0.6, y, 2.6, c, i); if (Math.random() < dt * 5) FX.wirf({ x: x + (Math.random() - 0.5) * 0.5, y: 0.1, z: y + (Math.random() - 0.5) * 0.5, vx: 0, vy: 0.45, vz: 0, s0: 0.035, s1: 0.01, c: c.map(q => q * 2), a: 0.9, typ: 2, d: 1.5 }); } };
      if (f.art === "schluessel") { if (f.verbraucht) continue; ding("schluessel", x, 0.05 + Math.sin(t * 2.4) * 0.05, y + 0.2, t * 1.4, 1.1); schein([1, 0.75, 0.3], 0.7, 0.75); FX.zeichen(x, 0.03, y + 0.2, 0, 0.85, 0.85, Z.rune, 0, [1, 0.72, 0.28], 0.5, 0.5); }
      else if (f.art === "truhe") { const v = auge(f); v.auf = (v.auf || 0) + ((f.offen ? 1 : 0) - (v.auf || 0)) * (1 - Math.exp(-dt * 6)); if (f.offen && !v.knall) { v.knall = 1; FX.funken(x, 0.4, y + 0.2, 36, [2.4, 1.7, 0.6], 3.6, { d: 1 }); } ding("truhe", x, 0, y + 0.2, Math.PI / 2, 1, { rot: [null, [-1.9 * v.auf, 0, 0, 0, 0, 0]] }); if (!f.offen) schein([1, 0.72, 0.32], 0.6, 0.45); else licht(x, 0.6, y + 0.2, 2.5, [1, 0.7, 0.25], 0.5); }
      else if (f.art === "altar") { ding("altar", x, 0, y + 0.1, Math.PI / 2, 1); if (!f.verbraucht) { for (const s of [1, -1]) { FX.tupfer(x + s * 0.36, 0.81, y + 0.1, 0.055, [1, 0.62, 0.22], 1, T.flamme, s); FX.tupfer(x + s * 0.28, 0.74, y + 0.18, 0.05, [1, 0.62, 0.22], 1, T.flamme, s * 2); } licht(x, 1.1, y + 0.2, 5, [1, 0.72, 0.42], 1.3); FX.tupfer(x, 1.2, y, 1.5, [1, 0.8, 0.5], 0.12, T.glut, 0); } }
      else if (f.art === "zauber") { ding("zauberbuch", x, 0.35 + Math.sin(t * 2) * 0.05, y, Math.PI / 2 + Math.sin(t) * 0.2, 1.15); schein([0.35, 0.58, 1.3], 0.9, 1.1); }
      else if (f.art === "ambros") { if (f.gelesen && !f.flucht) { const v = auge(f); v.weg = (v.weg || 0) + dt; if (v.weg > 1.2) continue; } const v = auge(f), w = Math.atan2(sp.y - f.y, sp.x - f.x); drehe(v, w, dt, 4); const mod = f.flucht ? (f.stufe === 1 ? "ambros11" : (f.stufe === 2 ? "ambros2" : "ambros3")) : "ambros1", s = f.flucht && f.stufe === 3 ? 1.2 : 1.06; if (!da) continue;
        dazu({ m: G3.modell(mod), w: wurzel(x, 0, y, v.blick, s), halt: "ambros", h: { t: t, id: 3, ph: 0, geh: 0, zuck: 0, tot: 0, aus: 0, hieb: -1, stab: mod === "ambros1" || mod === "ambros11" }, x: x, z: y, deck: (f.flucht ? 1 : 0.8) * (1 - Math.min(1, (v.weg || 0) / 1.2)), hell: 0, rand: f.stufe >= 2 ? [0.3, 0.1, 0.6] : [0.35, 0.26, 0.14], ton: WEISS, schatten: 1.2, schattenModell: f.stufe >= 1 && !f.flucht ? G3.modell("ambros3") : null, s: s }); licht(x, 1.2, y, 3, f.stufe >= 2 ? [0.6, 0.3, 1] : [1, 0.8, 0.5], 0.7); }
      else if (f.art === "kammer") { bilder.push({ x: x, z: y + 0.1, s: 1.5, p: bildPlatz("k_" + f.sorte + (f.geheim ? "g" : ""), c => { c.scale(2.7, 2.7); const g = f.gelesen; f.gelesen = true; kammerZeichnen(c, f, f.x, f.y); f.gelesen = g; }), eigen: 0.02 }); if (!f.gelesen) FX.tupfer(x, 0.9, y + 0.1, 0.07, [1.3, 1, 0.5], 0.5 + 0.4 * Math.sin(t * 3 + x), T.stern, 0); }
      else { ding("buch", x, f.gelesen ? 0.01 : 0.03, y, Math.PI / 2 + 0.3, 1.1, f.gelesen ? { ton: [0.55, 0.55, 0.55] } : {}); if (!f.gelesen) schein([1, 0.8, 0.42], 0.5, 0.5); }
    }
    for (const b of z.beute || []) { const x = b.x / K, y = b.y / K, it = b.item, c = [[0.55, 0.5, 0.4], [0.28, 0.55, 1.3], [1.4, 0.95, 0.25]][it.seltenheit], v = auge(b); v.fall = (v.fall || 0) + dt; const h = Math.max(0, Math.sin(Math.min(1, v.fall / 0.45) * Math.PI) * 0.8) + 0.08 + Math.sin(t * 3 + x) * 0.03; bilder.push({ x: x, z: y, s: 0.62, y: h, p: bildPlatz("i_" + it.art + it.farbe + it.seltenheit, q => { q.translate(0, -54); itemSymbol(q, 0, 0, 108, it); }), eigen: 0.35 }); FX.tupfer(x, 0.02, y, 0.16, c, 0.5 + it.seltenheit * 0.3, T.strahl, 0, 0, 5 + it.seltenheit * 3); FX.zeichen(x, 0.03, y, 0, 0.4, 0.4, Z.ring, 0, c, 0.5, 0.09); licht(x, 0.4, y, 2, c, 0.5 + it.seltenheit * 0.3); }
    for (const q of z.traenke) { const x = q.x / K, y = q.y / K; if (!sichtbarFuerHeld(sp, q.x, q.y)) continue; ding("trank", x, 0.02 + Math.abs(Math.sin(t * 2 + x)) * 0.05, y, 0, 1); FX.tupfer(x, 0.15, y, 0.4, [1, 0.16, 0.1], 0.3 + 0.1 * Math.sin(t * 4), T.glut, 0); licht(x, 0.3, y, 1.4, [1, 0.2, 0.12], 0.4); }
    for (const k of z.kerzen || []) { const x = k.x / K, y = k.y / K, s = k.stufe >= 3 ? 0.6 : 1, r = k.mein ? 1 : 0.72; ding("glaskerze", x, 0, y, k.nr, 1.15); FX.tupfer(x, 0.37, y, (k.mein ? 0.13 : 0.09) * s, k.stufe >= 3 ? [0.8, 0.3, 1.1] : [1, 0.6, 0.22], 1, T.flamme, k.nr * 0.13); FX.tupfer(x, 0.5, y, 0.9 * r, [1, 0.6, 0.28], 0.16 * s, T.glut, 0); licht(x, 0.7, y, k.mein ? 5 : 3.2, k.stufe >= 3 ? [0.9, 0.35, 0.7] : [1, 0.62, 0.3], (k.mein ? 1.4 : 0.7) * s * (0.93 + 0.07 * Math.sin(t * 9 + k.nr))); }
    for (const d of z.dinge || []) { const x = d.x / K, y = d.y / K; if (Math.hypot(x - G3.kam.x, y - G3.kam.z) > 13 || (karte.gesehen && !karte.gesehen[Math.floor(y) * 50 + Math.floor(x)])) continue; if (d.kaputt) { if (!d.gezeigt) { d.gezeigt = 1; const c = d.art === "krug" ? [0.3, 0.13, 0.07] : [0.2, 0.12, 0.06]; FX.splitter(x, 0.2, y, 18, c); FX.staub(x, y, 5); fleck(x, y, 0.4, Z.dreck, [0.02, 0.014, 0.01], 0.6); } continue; } ding(d.art, x, 0, y, d.w, d.s, { schatten: 0.8 }); }
  }
  function geschosse(z, dt, t) {
    if (z.axt) { const x = z.axt.x / K, y = z.axt.y / K, m = wurzelPool[nW] || (wurzelPool[nW] = M.neu()); nW++; M.eins(m); M.schiebe(m, x, 0.65, y); M.drehY(m, Math.PI / 2 - Math.atan2(z.axt.vy, z.axt.vx)); M.drehX(m, z.axt.t * 22); M.mass(m, 1.25, 1.25, 1.25); dazu({ m: G3.modell("axt"), w: m, x: x, z: y, deck: 1, hell: 0, rand: [0.3, 0.35, 0.5], ton: WEISS, schatten: 0.7 }); FX.wirf({ x: x, y: 0.65, z: y, vx: 0, vy: 0, vz: 0, s0: 0.14, s1: 0.02, c: [0.35, 0.42, 0.6], a: 0.5, typ: 0, d: 0.16 }); }
    const jetzt = [];
    for (const p of z.pfeile) {
      const x = p.x / K, y = p.y / K; jetzt.push(p); if (p.orb) { FX.tupfer(x, 0.65, y, 0.5, [1, 0.72, 0.32], 0.7, T.glut, 0); FX.tupfer(x, 0.65, y, 0.2, [2.2, 1.9, 1.3], 1.4, T.funke, 0); licht(x, 0.65, y, 3, [1, 0.72, 0.36], 1.3); if (Math.random() < 0.6) FX.wirf({ x: x, y: 0.65, z: y, vx: 0, vy: 0.1, vz: 0, s0: 0.12, s1: 0.02, c: [1.2, 0.7, 0.25], a: 0.7, typ: 0, d: 0.35 }); }
      else if (p.blatt) { FX.tupfer(x, 0.55, y, 0.17, [0.3, 0.62, 0.12], 1, T.blatt, 0, t * 18); FX.wirf({ x: x, y: 0.55, z: y, vx: (Math.random() - 0.5) * 0.6, vy: 0.2, vz: (Math.random() - 0.5) * 0.6, s0: 0.07, s1: 0.03, c: [0.18, 0.4, 0.08], a: 0.8, typ: 4, d: 0.4, w: 9 }); licht(x, 0.5, y, 1.6, [0.4, 1, 0.3], 0.6); }
      else { ding("pfeil", x, 0.65, y, Math.atan2(p.vy, p.vx), 1.3, { rand: [0.3, 0.08, 0.05] }); }
    }
    for (const p of letzterPfeil) if (jetzt.indexOf(p) < 0 && z.phase === "dungeon") { const x = p.x / K, y = p.y / K; if (p.orb) FX.funken(x, 0.65, y, 14, [2.2, 1.4, 0.6], 2.6); else if (p.blatt) FX.funken(x, 0.55, y, 6, [0.5, 1.3, 0.3], 1.6); else FX.funken(x, 0.65, y, 4, [1.2, 0.9, 0.6], 1.6); } letzterPfeil = jetzt;
  }
  // Gefahren des Bosses, Nova und Klassenfaehigkeiten (effekte.js: z.fx)
  const farb = (s, k) => (s || "255,255,255").split(",").map(q => { const v = +q / 255; return v * v * (k || 1); });
  function zauberBild(z, sp, dt, t) {
    for (const f of z.gefahren) { const x = f.x / K, y = f.y / K, p = f.dauer ? 1 - Math.max(0, f.t) / f.dauer : 1, c = f.warn ? VIO : ROT, bl = f.flash > 0; if (f.typ === "kreis") { const r = f.r / K; FX.zeichen(x, 0.03, y, 0, r, r, Z.kreis, p, bl ? [2.6, 1.6, 0.9] : c, bl ? 1.4 : 1); if (bl && !f.knall) { f.knall = 1; if (!f.warn) { FX.funken(x, 0.1, y, 26, [2.4, 0.9, 0.3], 4.5); FX.staub(x, y, 9, null, 1.6); fleck(x, y, r * 0.8, Z.brand, [0.008, 0.006, 0.006], 0.55); G3.kam.ruck = Math.max(G3.kam.ruck, 0.25); licht(x, 0.6, y, r * 3, [1, 0.4, 0.15], 4); } } if (!bl && !f.warn && Math.random() < dt * 26 * r) { const a = Math.random() * TAU, q = Math.random() * r; FX.wirf({ x: x + Math.cos(a) * q, y: 0.05, z: y + Math.sin(a) * q, vx: 0, vy: 0.6 + p, vz: 0, s0: 0.05, s1: 0.01, c: [2, 0.4, 0.15], a: 0.9, typ: 2, d: 0.6 }); } } else { const l = bisWand(x, y, f.w, f.len / K); FX.zeichen(x + Math.cos(f.w) * l / 2, 0.03, y + Math.sin(f.w) * l / 2, f.w, l / 2, f.breit ? 0.55 : 0.12, Z.linie, p, bl ? [2, 1.2, 0.6] : ROT, f.breit ? 1.1 : 0.9, l * 0.9); } }
    if (z.nova) { const n = z.nova, x = n.x / K, y = n.y / K, r = n.r / K, p = n.r / NOVA_RADIUS, a = 1 - p * p; FX.zeichen(x, 0.05, y, 0, r, r, Z.nova, p, [0.3, 0.6, 1.6], a * 0.9); FX.zeichen(x, 0.5, y, 0, r * 0.97, r * 0.97, Z.nova, p, [0.25, 0.5, 1.4], a * 0.4); licht(x, 0.8, y, r + 3, [0.3, 0.55, 1.3], a * 2.6); for (let i = 0; i < 9; i++) { const w = Math.random() * TAU; FX.wirf({ x: x + Math.cos(w) * r, y: 0.1, z: y + Math.sin(w) * r, vx: Math.cos(w) * 2, vy: 1.3, vz: Math.sin(w) * 2, s0: 0.08, s1: 0.01, c: [0.6, 1.1, 2.4], a: a, typ: 2, d: 0.45 }); } }
    for (const f of z.fx || []) {
      const p = Math.min(1, f.t / f.dauer), a = 1 - p, x = f.x / K, y = f.y / K, c = farb(f.farbe, 1.5), fr = !f.gesehen; f.gesehen = 1;
      if (f.art === "strahl") { const e = [f.ex / K, 0.7, f.ey / K + 0.35], s = [x, 0.75, y + 0.35], q = G3.ich ? G3.hoch : [0, 0.8, -0.6], sd = Math.floor(t * 28); FX.band(s, e, 0.2, c, 0.22, sd, q, a * 0.8); FX.band(s, e, 0.07, [2, 2.3, 3], 0.18, sd + 3, q, a); FX.band(s, e, 0.05, c, 0.4, sd + 9, q, a * 0.8); for (let i = 0; i <= 3; i++) licht(s[0] + (e[0] - s[0]) * i / 3, 0.8, s[2] + (e[2] - s[2]) * i / 3, 3.2, [0.45, 0.65, 1.3], a * 2.4); if (fr) FX.funken(e[0], 0.7, e[2], 18, [1.2, 1.7, 2.8], 3.4); }
      else if (f.art === "spur") { FX.band([x, 0.5, y], [f.ex / K, 0.5, f.ey / K], 0.25, c, 0, 0, [0, 0.4, -0.9], a * 0.8); }
      else if (f.art === "ring") { const r = (f.r0 + (f.r1 - f.r0) * (1 - a * a)) / K; FX.zeichen(x, 0.35, y, 0, r, r, f.wirbel ? Z.wirbel : Z.ring, p, c, a, 0.05 + 0.03 * f.breite / 4); if (f.r1 > 60) licht(x, 0.6, y, r + 1.5, c, a * 1.3); if (fr && f.wirbel) FX.staub(x, y + 0.3, 10, null, 1.2); }
      else if (f.art === "bogen") { const r = f.r / K; FX.zeichen(x, 0.6, y + 0.35, f.w, r, r, Z.hieb, p, c.map(q => q * 1.4), 1.2, f.halb, 1); licht(x + Math.cos(f.w), 0.7, y + Math.sin(f.w), 3.4, c, a * 1.6); if (fr) for (let i = 0; i < 14; i++) { const w = f.w + (Math.random() - 0.5) * 2 * f.halb; FX.wirf({ x: x + Math.cos(w) * r * 0.8, y: 0.5, z: y + 0.3 + Math.sin(w) * r * 0.8, vx: Math.cos(w) * 2.4, vy: 1.4, vz: Math.sin(w) * 2.4, s0: 0.06, s1: 0.01, c: c.map(q => q * 2), a: 1, typ: 2, d: 0.4, g: 4 }); } }
      else if (f.art === "kegel") { const r = f.r / K; FX.zeichen(x, 0.25, y + 0.35, f.w, r, r, Z.welle, p, c, 0.8, f.halb); FX.zeichen(x, 0.7, y + 0.35, f.w, r * 0.95, r * 0.95, Z.welle, p, c, 0.4, f.halb * 0.9); licht(x + Math.cos(f.w) * r * p, 0.7, y + Math.sin(f.w) * r * p, 4, c, a * 1.3); if (fr) for (let i = 0; i < 26; i++) { const w = f.w + (Math.random() - 0.5) * 2 * f.halb, v = 3 + Math.random() * 4; FX.wirf({ x: x, y: 0.5, z: y + 0.3, vx: Math.cos(w) * v, vy: Math.random() * 0.8, vz: Math.sin(w) * v, s0: 0.06, s1: 0.015, c: c.map(q => q * 1.1), a: 1, typ: 2, d: 0.5, br: 1.5 }); } }
      else if (f.art === "himmel") { const sd = Math.floor(t * 28) + i32(x); FX.band([x + 0.6, 9, y - 1.4], [x, 0.05, y + 0.3], 0.26, c, 0.5, sd, [1, 0, 0], a); FX.band([x + 0.6, 9, y - 1.4], [x, 0.05, y + 0.3], 0.08, [2.4, 2.6, 3.2], 0.42, sd + 2, [1, 0, 0], a); licht(x, 1, y, 5, [0.6, 0.75, 1.4], a * 4); if (fr) { FX.funken(x, 0.1, y + 0.3, 20, [1.4, 1.8, 2.8], 3.6); fleck(x, y + 0.3, 0.55, Z.brand, [0.006, 0.006, 0.01], 0.6); } }
      else if (f.art === "kranz") { const r = f.r / K; FX.zeichen(x, 0.04, y, 0, r * (0.35 + 0.65 * p), r * (0.35 + 0.65 * p), Z.rune, p, c, a, 1.5); FX.zeichen(x, 0.3, y, 0, r * p, r * p, Z.ring, p, c, a, 0.08); licht(x, 1.4, y, r + 2, c, a * 3.2); FX.tupfer(x, 0.02, y, 0.8, c, a * 0.8, T.strahl, 0, 0, 7); for (let i = 0; i < 3; i++) { const w = Math.random() * TAU, q = Math.random() * r; FX.wirf({ x: x + Math.cos(w) * q, y: 0.05, z: y + Math.sin(w) * q, vx: 0, vy: 1.8, vz: 0, s0: 0.07, s1: 0.01, c: c.map(q => q * 2), a: a, typ: 2, d: 0.8 }); } }
      else if (f.art === "funken") { licht(x, 0.8, y, 3, c, a * 1.8); FX.zeichen(x, 0.03, y, 0, 0.8, 0.8, Z.rune, p, c, a * 0.8, 2); for (let i = 0; i < 2; i++) { const w = Math.random() * TAU; FX.wirf({ x: x + Math.cos(w) * 0.35, y: 0.05, z: y + Math.sin(w) * 0.35, mx: x, mz: y, wirbel: 3, vx: 0, vy: 1.6, vz: 0, s0: 0.08, s1: 0.02, c: c.map(q => q * 1.8), a: 1, typ: Math.random() < 0.3 ? 7 : 2, d: 0.8 }); } }
      else if (f.art === "wurzeln") { const h = Math.sin(Math.min(1, p * 1.6) * Math.PI); for (let k = 0; k < 7; k++) { const w = k / 7 * TAU, q = 0.34, b = [x + Math.cos(w) * q, 0, y + Math.sin(w) * q]; let v = b; for (let i = 1; i <= 5; i++) { const s = i / 5, n = [b[0] - Math.cos(w) * 0.22 * s * s + Math.sin(k + i) * 0.03, h * 0.85 * s * (0.7 + k % 3 * 0.2), b[2] - Math.sin(w) * 0.22 * s * s]; for (let j = 0; j < 2; j++) FX.tupfer(v[0] + (n[0] - v[0]) * j / 2, v[1] + (n[1] - v[1]) * j / 2, v[2] + (n[2] - v[2]) * j / 2, 0.075 * (1.15 - s), [0.05, 0.03, 0.012], 1, T.rauch, 0.1); v = n; } } if (fr) { FX.staub(x, y, 7); FX.splitter(x, 0.1, y, 8, [0.06, 0.04, 0.02]); } }
      else if (f.art === "zone") { const al = Math.min(1, f.t / 0.25, (f.dauer - f.t) / 0.5), r = f.r / K; FX.zeichen(x, 0.035, y, 0, r, r, Z.rune, p, c, al * 1.2, 0.8); const puls = Math.max(0, 1 - f.tick / ZONE_TICK); FX.zeichen(x, 0.05, y, 0, r * puls, r * puls, Z.ring, 0, c, al * (1 - puls), 0.06); licht(x, 0.6, y, r + 1.6, c, al * 1.8); for (let i = 0; i < 2; i++) { const w = Math.random() * TAU; FX.wirf({ x: x + Math.cos(w) * r, y: 0.03, z: y + Math.sin(w) * r, vx: 0, vy: 1.3, vz: 0, s0: 0.06, s1: 0.01, c: c.map(q => q * 1.8), a: al, typ: 2, d: 0.7 }); } }
    }
  }
  const i32 = x => Math.floor(x * 7) | 0;

  // ---- Dorf: Leute -------------------------------------------------------------------------------------------------------------------------------------------------
  function dorfLeute(z, sp, dt, t, titel) {
    DORF_DINGE.forEach((d, i) => {
      if (d.art === "tuer" || (d.weg && d.weg())) return; const x = d.x, y = d.y + 0.12;
      if (d.art === "schrein") { const h = Math.max(0.05, 0.24 - (z.tode || 0) * 0.035); FX.tupfer(d.x, 0.5 + h, 17.7, 0.075, [1, 0.62, 0.24], 1, T.flamme, 0.3); FX.tupfer(d.x, 0.55 + h, 17.7, 0.6, [1, 0.6, 0.28], 0.25, T.glut, 0); licht(d.x, 0.8, 17.9, 3, [1, 0.62, 0.3], 1); FX.tupfer(d.x, 0.48 + h * 0.5, 17.7, 0.05, [0.9, 0.8, 0.55], 1, T.splitter, 0, 0, h * 10); return; }
      const v = auge(d); v.blick = v.blick || Math.PI / 2; const dx = sp ? sp.x / K - d.x : 9, dz = sp ? sp.y / K - d.y : 9, nah = Math.hypot(dx, dz) < 3.2 && !titel; if (v.start === undefined) { v.start = 1; v.blick = Math.PI / 2; } drehe(v, nah ? Math.atan2(dz, dx) : Math.PI / 2 + Math.sin(t * 0.13 + i * 2) * 0.7, dt, nah ? 5 : 1.4);
      dazu({ m: G3.modell(d.art === "ambros" ? "ambros1" : d.art), w: wurzel(x, 0, y, v.blick, d.art === "tilda" ? 0.76 : 1.02), halt: "npc", h: { t: t, id: i, ph: 0, geh: 0, zuck: 0, tot: 0, hieb: -1, falt: d.art === "ilse" || d.art === "berta", hammer: d.art === "schmied" && !nah, stock: d.art === "agnes" || d.art === "ambros" }, x: x, z: y, deck: 1, hell: 0, rand: NULL3, ton: WEISS, schatten: 1, s: 1 });
      if (d.art === "schmied" && !nah && Math.sin(t * 3.2) < -0.97 && Math.random() < 0.4) FX.funken(d.x - 0.2, 0.5, d.y + 0.35, 5, [2.6, 1.4, 0.4], 2);
      if (nah) FX.tupfer(x, d.art === "tilda" ? 1.2 : 1.62, y, 0.1, [1.5, 1.2, 0.6], 0.7 + 0.3 * Math.sin(t * 4), T.stern, 0);
    });
  }

  // ---- Zeichnen einer Szene ---------------------------------------------------------------------------------------------------------------------------------------------
  const kn = new Float32Array(16 * G3.GELENKE), flk = new Float32Array(4);
  function lichtUniforms(p, st, sp, n, dorf, versatz) {
    const gl = G3.gl, u = p.u; gl.uniform3fv(u.uKam, G3.auge); gl.uniform4fv(u.uSp, sp.pos); gl.uniform3fv(u.uSpF, sp.f); gl.uniform4fv(u.uFlk, flk); gl.uniform3fv(u.uGlut, st.glut); gl.uniform3fv(u.uAmb, st.amb); gl.uniform3fv(u.uDunst, st.dunst || NULL3); gl.uniform1f(u.uDunstS, G3.ich ? 0.085 : (dorf ? (G3.fern ? 0.022 : 0.004) : 0.0)); gl.uniform1i(u.uLN, n); if (n) { gl.uniform4fv(u.uL, lPos); gl.uniform3fv(u.uLF, lFar); } gl.uniform1f(u.uVersatz, versatz || 0);
    gl.uniform3fv(u.uMond, MOND); gl.uniform3fv(u.uMondF, dorf ? [0.42, 0.56, 0.98] : NULL3); if (u.uMondVP) gl.uniformMatrix4fv(u.uMondVP, false, mondVP);
    [["tSicht", 2], ["tLicht", 3], ["tSchatten", 4], ["tNebel", 5], ["tAlb", 0], ["tNrm", 1], ["tMond", 6], ["tBild", 7]].forEach(([k, i]) => { if (u[k]) gl.uniform1i(u[k], i); });
  }
  const MOND = (() => { const v = [-0.42, 0.72, 0.5], l = Math.hypot(...v); return v.map(q => q / l); })();
  function mondSchatten(k) {
    if (k.mond) { mondTiefe = k.mond; mondVP = k.mondVP; return; } const gl = G3.gl, t = gl.createTexture(), f = gl.createFramebuffer(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, 2048, 2048); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, t, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); const p = M.neu(), v = M.neu(); M.ortho(p, 29, 29, 5, 90); M.blick(v, [25 + MOND[0] * 45, MOND[1] * 45, 25 + MOND[2] * 45], [25, 0, 25], [0, 1, 0]); mondVP = k.mondVP = M.mal(M.neu(), p, v);
    gl.viewport(0, 0, 2048, 2048); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.clear(gl.DEPTH_BUFFER_BIT); gl.disable(gl.CULL_FACE); gl.useProgram(pTiefe.p); gl.uniformMatrix4fv(pTiefe.u.uVP, false, mondVP); G3.male(k.netz); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.deleteFramebuffer(f); mondTiefe = k.mond = t;
  }
  function szene(z, o) {                                 // o: { sp: {pos,f}, t, dt, dorf, ende }
    const gl = G3.gl, st = karte.stil, k = karte, t = o.t; for (let i = 0; i < 4; i++) flk[i] = 0.86 + 0.09 * Math.sin(t * (7.3 + i * 1.7) + i * 2) + 0.07 * Math.sin(t * (17.1 + i * 2.3) + i);
    // Flammen und fester Schmuck
    for (const f of k.flammen) { const x = f.x, y = f.z, d = Math.hypot(x - G3.kam.x, y - G3.kam.z); if (!G3.fern && d > 14) continue; if (k.nebel && !k.dorf && k.nebel[Math.floor(y) * 50 + Math.floor(x)] < 0.4) continue; const c = st.glut; FX.tupfer(x, f.y, y, f.s, [c[0] * 1.1, c[1], c[2]], flk[f.g % 4], T.flamme, (x * 7 + y * 3) % 1); FX.tupfer(x, f.y + f.s * 0.8, y + 0.05, f.s * 3.6, c, 0.17 * flk[f.g % 4], T.glut, 0); if (f.s > 0.15 && Math.random() < o.dt * 3) FX.wirf({ x: x + (Math.random() - 0.5) * 0.08, y: f.y + f.s, z: y, vx: (Math.random() - 0.5) * 0.3, vy: 0.7 + Math.random() * 0.6, vz: 0, s0: 0.025, s1: 0.008, c: [c[0] * 2.4, c[1] * 2, c[2] * 2], a: 1, typ: 2, d: 0.9 }); }
    for (const r of k.rauch || []) if (Math.random() < o.dt * 5) FX.wirf({ x: r[0], y: r[1], z: r[2], vx: 0.16, vy: 0.55, vz: -0.05, s0: 0.14, s1: 0.62, c: [0.045, 0.05, 0.07], a: 0.45, typ: 3, d: 3.4 });
    for (const f of flecken) { f.t += o.dt; const a = Math.min(1, f.t * 5); FX.zeichen(f.x, 0.026, f.z, f.r, f.s * (0.7 + 0.3 * a), f.s * (0.7 + 0.3 * a), f.art, 0, f.c, f.a, f.q); }
    if (k.runen) { FX.zeichen(25, 0.024, 25, 0, 7.6, 7.6, Z.rune, 0, [0.30, 0.03, 0.02], 0.36 + 0.10 * Math.sin(t * 1.3), 0.05); FX.zeichen(25, 0.025, 25, 0, 3.2, 3.2, Z.rune, 0, [0.32, 0.035, 0.022], 0.4 + 0.12 * Math.sin(t * 1.9), -0.12); }
    const nl = lichterPacken(G3.kam.x, G3.kam.z);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo.f.f); gl.viewport(0, 0, fbo.b, fbo.h); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.depthFunc(gl.LEQUAL); gl.disable(gl.BLEND); const h = st.dunst; gl.clearColor(o.dorf ? h[0] * 0.5 : (G3.ich ? h[0] : 0.0008), o.dorf ? h[1] * 0.5 : (G3.ich ? h[1] : 0.0008), o.dorf ? h[2] * 0.55 : (G3.ich ? h[2] : 0.0012), 1); gl.clearStencil(0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT | gl.STENCIL_BUFFER_BIT);
    G3.binde(0, G3.tAlb, gl.TEXTURE_2D_ARRAY); G3.binde(1, G3.tNrm, gl.TEXTURE_2D_ARRAY); G3.binde(2, sichtTex); G3.binde(3, k.licht); G3.binde(4, k.schatten); G3.binde(5, nebelTex); if (o.dorf) G3.binde(6, mondTiefe);
    // Raum
    const pf = pFest[o.dorf ? 1 : 0]; gl.useProgram(pf.p); gl.uniformMatrix4fv(pf.u.uVP, false, VP); lichtUniforms(pf, st, o.sp, nl, o.dorf, k.versatz); gl.uniform1f(pf.u.uOben, G3.ich || G3.fern ? 0 : 1); gl.uniform1f(pf.u.uDorf, k.dorf ? 1 : 0); gl.uniform1f(pf.u.uNebelAn, k.nebel && !G3.fern && !k.dorf ? 1 : 0); gl.uniform1f(pf.u.uT, t); gl.uniform1f(pf.u.uMehr, G3.ich && k.decke && !k.rund ? 0.55 : 0); gl.uniform2f(pf.u.uHeld, o.held ? o.held[0] : -99, o.held ? o.held[1] : -99);
    if (o.dorf || k.rund) gl.disable(gl.CULL_FACE); else gl.enable(gl.CULL_FACE); G3.male(k.netz); if (k.geheimNetz && z.ebene.geheim && z.ebene.geheim.innen) G3.male(k.geheimNetz); if (k.gitter && z.phase === "dungeon" && treppeGesperrt(z.ebene)) G3.male(k.gitter);
    if (G3.ich && k.decke) { if (!k.deckeNetz) { const n = new G3.Netz(), H = k.rund ? 2.62 : G3.WANDH + 0.5; for (let y = 0; y < 50; y += 5) for (let x = 0; x < 50; x += 5) n.flaeche([x, H, y], [x + 5, H, y], [x + 5, H, y + 5], [x, H, y + 5], { l: L.fels, f: [170, 160, 155] }); k.deckeNetz = n.fertig(); } gl.disable(gl.CULL_FACE); G3.male(k.deckeNetz); }
    gl.disable(gl.CULL_FACE); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(-2, -2);
    // Schatten der Figuren (auf den Boden gelegt; Schablone verhindert doppeltes Abdunkeln)
    if (G3.stufe >= 1) {
      gl.useProgram(pSchatten.p); gl.uniformMatrix4fv(pSchatten.u.uVP, false, VP); gl.enable(gl.STENCIL_TEST); gl.stencilFunc(gl.EQUAL, 0, 255); gl.stencilOp(gl.KEEP, gl.KEEP, gl.INCR);
      for (const f of figuren) { if (!f.schatten) continue; const m = f.schattenModell || f.m; G3.knochen(m, f.w, f.halt ? G3.haltung(f.halt, f.h) : f.rot, kn); gl.uniformMatrix4fv(pSchatten.u.uK, false, kn.subarray(0, m.eltern.length * 16)); let von, s = 0.6;
        if (o.dorf) von = [MOND[0], MOND[1], MOND[2], 0]; else if (f.held || !o.held) { let b = null, bw = 0; for (const l of k.lichter) { const d = Math.hypot(l.x - f.x, l.z - f.z); if (d > l.r) continue; const w = l.i * (1 - d / l.r) ** 2; if (w > bw) { bw = w; b = l; } } if (b) { von = [b.x, Math.max(1.75, b.y + 0.7), b.z + (k.buehne ? 1 : 0), 1]; s = Math.min(0.55, bw * 1.3); } else { von = [f.x - 0.3, 3, f.z - 0.5, 1]; s = 0.22; } } else { von = [o.sp.pos[0], 2.0, o.sp.pos[2], 1]; s = 0.62 * Math.max(0, 1 - Math.hypot(f.x - von[0], f.z - von[2]) / o.sp.pos[3]); }
        gl.uniform4fv(pSchatten.u.uVon, von); gl.uniform1f(pSchatten.u.uStark, s * f.schatten * f.deck); gl.uniform2f(pSchatten.u.uMitte, f.x, f.z); G3.male(m.netz); }
      gl.disable(gl.STENCIL_TEST);
    }
    FX.zeichneZeichen(VP); gl.disable(gl.POLYGON_OFFSET_FILL); gl.disable(gl.BLEND); gl.depthMask(true); gl.enable(gl.CULL_FACE);
    // Figuren
    const pg = pFigur[0]; gl.useProgram(pg.p); gl.uniformMatrix4fv(pg.u.uVP, false, VP); lichtUniforms(pg, st, o.sp, nl, o.dorf, k.versatz);
    for (const f of figuren) figurMalen(pg, f);
    // Bilder (Gegenstaende, Moebel)
    if (bilder.length) { gl.disable(gl.CULL_FACE); if (atlas.neu) { gl.activeTexture(gl.TEXTURE7); gl.bindTexture(gl.TEXTURE_2D, atlas.tex); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, atlas.cv); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); atlas.neu = false; } G3.binde(7, atlas.tex); gl.useProgram(pBild.p); gl.uniformMatrix4fv(pBild.u.uVP, false, VP); lichtUniforms(pBild, st, o.sp, nl, o.dorf, k.versatz); gl.bindVertexArray(vaBild); gl.bindBuffer(gl.ARRAY_BUFFER, bBild);
      for (const b of bilder) { const s = b.s / 2, r = G3.rechts, ob = G3.ich ? [0, 1, 0] : [0, 0.93, -0.36], y0 = (b.y || 0) - b.s * 0.07, e = (i, j) => [b.x + r[0] * s * i + ob[0] * b.s * j, y0 + ob[1] * b.s * j, b.z + r[2] * s * i + ob[2] * b.s * j, 1, i < 0 ? b.p.u0 : b.p.u1, j ? b.p.v0 : b.p.v1, 0, 0], q = [e(-1, 0), e(1, 0), e(1, 1), e(-1, 0), e(1, 1), e(-1, 1)]; gl.bufferSubData(gl.ARRAY_BUFFER, 0, new Float32Array(q.flat())); gl.uniform1f(pBild.u.uEigen, b.eigen || 0); gl.drawArrays(gl.TRIANGLES, 0, 6); } }
    if (o.nachher) o.nachher(pg);
    gl.disable(gl.CULL_FACE); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); FX.teileZeichnen();
    for (const b of G3.balken) { const x = b.x / K, y = b.y / K, r = G3.rechts, w = 0.4, v = w * 0.8 * (1 - b.a); FX.tupfer(x, b.h, y, w * 1.08, [0.004, 0.003, 0.003], 0.8 * b.d, T.splitter, 0, 0, 0.15); if (b.a > 0) FX.tupfer(x - r[0] * v, b.h - r[1] * v, y - r[2] * v, w * b.a, [0.62, 0.05, 0.03], b.d, T.splitter, 0, 0, 0.09 / b.a); }
    FX.zeichneRest(VP, G3.rechts, G3.hoch); gl.depthMask(true); gl.disable(gl.BLEND);
    ende(o);
  }
  function figurMalen(pg, f) { const gl = G3.gl; G3.knochen(f.m, f.w, f.halt ? G3.haltung(f.halt, f.h) : f.rot, kn); gl.uniformMatrix4fv(pg.u.uK, false, kn.subarray(0, f.m.eltern.length * 16)); gl.uniform1f(pg.u.uDeck, f.deck); gl.uniform1f(pg.u.uHell, f.hell || 0); gl.uniform1f(pg.u.uGeist, f.geist || 0); gl.uniform3fv(pg.u.uRand, f.rand || NULL3); gl.uniform3fv(pg.u.uTon, f.ton || WEISS); G3.male(f.m.netz); }

  // ---- Nachbearbeitung: Leuchten, Farbstimmung ----------------------------------------------------------------------------------------------------------------------------
  function ende(o) {
    const gl = G3.gl; gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); if (!fbo.f.direkt) { gl.bindFramebuffer(gl.READ_FRAMEBUFFER, fbo.f.f); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, fbo.r.f); gl.blitFramebuffer(0, 0, fbo.b, fbo.h, 0, 0, fbo.b, fbo.h, gl.COLOR_BUFFER_BIT, gl.NEAREST); gl.invalidateFramebuffer(gl.READ_FRAMEBUFFER, [gl.COLOR_ATTACHMENT0, gl.DEPTH_STENCIL_ATTACHMENT]); }
    gl.bindVertexArray(G3.leerVA); const voll = (p, ziel, setz) => { gl.bindFramebuffer(gl.FRAMEBUFFER, ziel ? ziel.f : null); gl.viewport(0, 0, ziel ? ziel.b : cv.width, ziel ? ziel.h : cv.height); gl.useProgram(p.p); setz(p.u); gl.drawArrays(gl.TRIANGLES, 0, 3); };
    const leucht = G3.stufe >= 1; if (leucht) {
      voll(pHell, fbo.h0, u => { G3.binde(0, fbo.r.t); gl.uniform1i(u.tA, 0); gl.uniform2f(u.uE, 1 / fbo.b, 1 / fbo.h); gl.uniform1f(u.uGrenze, G3.hdr ? 0.75 : 0.6); });
      const un = (a, b, dx, dy) => voll(pUnschaerfe, b, u => { G3.binde(0, a.t); G3.binde(1, a.t); gl.uniform1i(u.tA, 0); gl.uniform1i(u.tB, 1); gl.uniform2f(u.uE, dx / a.b, dy / a.h); gl.uniform1f(u.uMix, 0); });
      un(fbo.h0, fbo.h1, 1, 0); un(fbo.h1, fbo.h0, 0, 1); un(fbo.h0, fbo.i0, 0.5, 0.5); un(fbo.i0, fbo.i1, 1.2, 0); un(fbo.i1, fbo.i0, 0, 1.2); un(fbo.i0, fbo.i1, 2.2, 0); un(fbo.i1, fbo.i0, 0, 2.2);
    }
    voll(pEnde[G3.stufe >= 2 ? 1 : 0], null, u => { G3.binde(0, fbo.r.t); G3.binde(1, fbo.h0.t); G3.binde(2, fbo.i0.t); gl.uniform1i(u.tA, 0); gl.uniform1i(u.tB, 1); gl.uniform1i(u.tC, 2); gl.uniform1f(u.uT, o.t); gl.uniform1f(u.uBlut, o.blut || 0); gl.uniform1f(u.uBlitz, o.blitz || 0); gl.uniform1f(u.uDunkel, o.dunkel || 0); gl.uniform1f(u.uFarblos, o.farblos || 0); gl.uniform1f(u.uLeucht, leucht ? 1 : 0); gl.uniform2f(u.uE, 1 / fbo.b, 1 / fbo.h); gl.uniform3fv(u.uStich, o.dorf ? [0.86, 0.96, 1.16] : (karte.stil === G3.ebeneStil(2) ? [0.88, 0.97, 1.14] : [0.97, 0.95, 1.06])); });
  }

  // ---- Ein Bild ----------------------------------------------------------------------------------------------------------------------------------------------------------------------
  function karteHolen(z) {
    if (z.phase === "held") return buehneKarte || (buehneKarte = G3.karteBauen("buehne", null, z));
    if (z.phase === "dungeon" || (z.phase === "text" && z.dialog && z.dialog.kulisse === "kammer")) { const e = z.phase === "text" ? (G3.vorSaal || (G3.vorSaal = baueKammer())) : z.ebene; if (!altBild.kerker || altBild.kerker.ebene !== e) { G3.karteWeg(altBild.kerker); if (altBild.kerker && altBild.kerker.deckeNetz) G3.weg(altBild.kerker.deckeNetz); altBild.kerker = G3.karteBauen("kerker", e, z); flecken = []; FX.teile.length = 0; G3.neu = true; } return altBild.kerker; }
    if (!DORF) DORF = baueDorf(); if (!dorfKarte) dorfKarte = G3.karteBauen("dorf", DORF, z); return dorfKarte;
  }
  let zeit = 0, altPhase = "";
  G3.bild = function (z, dt, b, h) {
    if (!G3.ok || G3.gl.isContextLost()) return false; const gl = G3.gl; dt = Math.min(dt, 0.1); const steht = z.pause || z.skillOffen || z.invOffen || (z.phase === "dungeon" && z.dialog); const wdt = steht ? 0 : dt; zeit += dt; G3.dtEcht = dt; const t = zeit; ANIM = t; G3.zeit = t; figuren = []; lichter = []; bilder = []; nW = 0; G3.balken = []; G3.zaehler = 0;
    const pb = Math.max(2, Math.round(b)), ph = Math.max(2, Math.round(h)); if (cv.width !== pb || cv.height !== ph) { cv.width = pb; cv.height = ph; } ziele(pb, ph); const k = karteHolen(z), wechsel = k !== karte || altPhase !== z.phase; karte = k; altPhase = z.phase; const seiten = b / h; FX.neuesBild(t); G3.fern = false; G3.kam.ruck = Math.max(0, G3.kam.ruck - dt * 0.9);
    const o = { t: t, dt: wdt, sp: { pos: [0, -50, 0, 1], f: NULL3 }, blitz: z.blitzMs > 0 && z.phase === "dungeon" ? Math.min(0.14, z.blitzMs * 1.1) : 0, blut: z.phase === "dungeon" ? Math.max(0, z.blutMs / 320) * 0.9 + (z.spieler && !z.tot && z.spieler.leben <= z.spieler.lebenMax * 0.25 ? 0.16 + 0.08 * Math.sin(t * 4) : 0) : 0, dunkel: z.blendeT > 0 && (z.phase === "dorf" || z.phase === "dungeon") ? Math.min(1, z.blendeT / 0.7) : 0, farblos: z.tot ? 0.75 : 0 };
    if (z.phase === "held") { heldenwahl(z, o, seiten, dt); return true; }
    if (z.phase === "dorf" || k.dorf) { mondSchatten(k); o.dorf = true; if (z.phase !== "dorf") { titelbild(z, o, seiten, dt); return true; } }
    if (z.phase === "text") { vorDemKampf(z, o, seiten, dt); return true; }
    const sp = z.spieler, x = sp.x / K, y = sp.y / K, R = k.dorf ? 5.5 : (k.rund ? 13 : lichtRadius(sp) / K * 1.18); G3.ich = !!DREI_D && z.phase === "dungeon";
    if (z.ebene.geheim) imGeheim(z.ebene, sp); if (wechsel || G3.neu) { G3.kam.x = x; G3.kam.z = y; G3.neu = false; } sichtRechnen(sp, R, wechsel ? 9 : dt, z);
    const fk = 1 + Math.sin(t * 8) * 0.018 + Math.sin(t * 19) * 0.012; o.held = G3.ich ? null : [x, y]; o.sp = { pos: [x, G3.ich ? 1.25 : 1.55, y + (G3.ich ? 0 : 0.12), R * fk], f: k.dorf ? [0.42, 0.30, 0.17] : (k.rund ? [0.62, 0.42, 0.3] : k.stil.spieler) };
    // Kamera
    const kam = G3.kam, ruck = kam.ruck + (z.schuettelMs > 0 ? 0.05 : 0), rx = (Math.random() - 0.5) * ruck * 0.5, rz = (Math.random() - 0.5) * ruck * 0.5;
    if (G3.ich) { const v = auge(sp), c = Math.cos(sp.blick), s = Math.sin(sp.blick), ho = 1.02 + Math.sin(v.ph * 2) * 0.022 * v.geh + (sp.sprungH || 0) / K - (z.tot ? Math.min(0.8, (v.tot || 0)) : 0); kam.x = x; kam.z = y; kameraSetzen([x + rx - c * 0.05, ho, y + rz - s * 0.05], [x + rx + c, ho - 0.07 + rx, y + rz + s], seiten, 1.05, 0.06); }
    else {
      const vo = G3.vorhalt || [0, 0], f = 1 - Math.exp(-dt * 7.5); let zx = x + vo[0], zz = y + vo[1]; if (k.rund && !z.invOffen) { zx = 25 + (zx - 25) * 0.62; zz = 25 + (zz - 25) * 0.62; } kam.x += (zx - kam.x) * f; kam.z += (zz - kam.z) * f; const soll = (k.dorf ? 12.2 : (k.rund ? 16.4 : 10.4)) * (z.invOffen ? 0.36 : G3.naehe || 1), breit = Math.max(1, 1.62 / seiten); kam.h = kam.h && !wechsel ? kam.h + (soll - kam.h) * (1 - Math.exp(-dt * 3)) : soll; const d = kam.h * 0.86 / 2 / Math.tan(FOV / 2) * Math.min(1.25, breit), sn = z.invOffen ? 0.62 : (k.dorf ? 0.90 : 0.98), ni = kam.ni = kam.ni ? kam.ni + (sn - kam.ni) * (1 - Math.exp(-dt * 4)) : sn, seit = kam.seit = (kam.seit || 0) + ((z.invOffen ? kam.h * seiten * (window.innerHeight < 520 ? 0.29 : 0.235) : 0) - (kam.seit || 0)) * (1 - Math.exp(-dt * 5));
      kameraSetzen([kam.x + rx + seit, Math.sin(ni) * d, kam.z + Math.cos(ni) * d + rz], [kam.x + rx + seit, z.invOffen ? 0.6 : 0.25, kam.z + rz - 0.15], seiten, FOV, 2);
    }
    if (z.phase === "dorf") { dorfLeute(z, sp, wdt, t); dorfLuft(t, dt); }
    else {
      for (const g of z.gegner) gegnerFigur(g, z, sp, wdt, t); funde(z, sp, wdt, t); geschosse(z, wdt, t); zauberBild(z, sp, wdt, t);
      const tr = z.ebene.treppe; if (k.gitter && k.gesehen && k.gesehen[tr.y * 50 + tr.x] && !treppeGesperrt(z.ebene)) { const c = k.stil.glut; FX.tupfer(tr.x + 0.5, 0, tr.y + 0.5, 0.55, c, 0.4 + 0.1 * Math.sin(t * 2.5), T.strahl, 0, 0, 4); licht(tr.x + 0.5, 0.3, tr.y + 0.5, 3, c, 1.2); }
      if (!k.rund) for (let i = 0; i < 26; i++) { const a = rausch(i, 1, 5) * 11 - 5.5 + Math.sin(t * 0.3 + i) * 0.6, q = rausch(i, 2, 5) * 8 - 4 + Math.cos(t * 0.24 + i * 2) * 0.6, hh = 0.3 + ((rausch(i, 3, 5) * 1.6 + t * 0.05) % 1.6); FX.tupfer(kam.x + a - ((kam.x * 0.4) % 1), hh, kam.z + q, 0.014, [0.6, 0.45, 0.28], 0.22 + 0.2 * Math.sin(t + i * 3), T.funke, 0); } else if (Math.random() < dt * 20) { const a = Math.random() * TAU, r = Math.random() * 9; FX.wirf({ x: 25 + Math.cos(a) * r, y: 0.05, z: 25 + Math.sin(a) * r, vx: 0, vy: 0.5, vz: 0, s0: 0.04, s1: 0.01, c: [1.7, 0.4, 0.15], a: 0.8, typ: 2, d: 2.4 }); }
    }
    heldFigur(z, sp, wdt, t); if (G3.zielMarke && !G3.ich) FX.zeichen(G3.zielMarke[0] / K, 0.04, G3.zielMarke[1] / K, t, G3.zielMarke[2], G3.zielMarke[2], Z.ziel, 0, [1.1, 0.8, 0.3], 0.55); FX.schritt(wdt, p => fleck(p.x, p.z, 0.08 + Math.random() * 0.1, Z.blut, p.c.map(q => q * 0.55), 0.8));
    if (G3.ich) o.nachher = pg => ichWaffe(pg, z, sp, t); szene(z, o); return true;
  };
  function dorfLuft(t, dt) { for (let i = 0; i < 3; i++) FX.tupfer(25, 0.35 + i * 0.55, 4.9 + i * 0.4, 2.1 - i * 0.3, [1, 0.15, 0.07], 0.5 + 0.08 * Math.sin(t * 2 + i), T.glut, 0); for (let i = 0; i < 6; i++) { const x = ((i * 9.3 + t * (0.18 + i * 0.05)) % 44) + 3, y = 10 + i * 6 + Math.sin(t * 0.1 + i) * 2; if (Math.hypot(x - G3.kam.x, y - G3.kam.z) < 14 || G3.fern) FX.tupfer(x, 0.5, y, 3.2, [0.05, 0.065, 0.10], 0.34, T.nebel, i * 0.17, 0, 0.45); } for (let i = 0; i < 60; i++) { const bx = G3.fern ? 26 : 19, a = ((rausch(i, 1, 8) * bx + t * (0.28 + i % 4 * 0.1) + Math.sin(t + i) * 0.2) % bx) - bx / 2, q = rausch(i, 2, 8) * 14 - 7, h = 3.6 - ((rausch(i, 3, 8) * 3.6 + t * (0.3 + i % 5 * 0.08)) % 3.6); if (G3.auge && Math.hypot(G3.kam.x + a - G3.auge[0], h - G3.auge[1], G3.kam.z + q - G3.auge[2]) < 3) continue; FX.tupfer(G3.kam.x + a, h, G3.kam.z + q, i % 3 ? 0.02 : 0.055, i % 3 ? [0.35, 0.36, 0.4] : [0.3, 0.13, 0.04], 0.8, i % 3 ? T.funke : T.blatt, 0, t * 2 + i); } }
  // Titel, Prolog und Abschied: Kamerafahrt durchs Dorf zur Abtei
  function titelbild(z, o, seiten, dt) { G3.fern = true; const t = o.t, prolog = z.phase === "text", w = prolog ? t * 0.035 : t * 0.045, a = prolog ? [25 + Math.sin(w) * 5, 4.6, 34 + Math.cos(w) * 2] : [25 + Math.sin(w) * 2.6, 2.3 + Math.sin(w * 1.3) * 0.3, 18.6 + Math.sin(w * 0.7) * 1.1], zi = prolog ? [25, 1.2, 20] : [25, 3.35, 7]; G3.kam.x = zi[0]; G3.kam.z = prolog ? 22 : 11; kameraSetzen(a, zi, seiten, 0.92, 0.2); sichtDaten.fill(0); FX.tupfer(33.5, 15.2, -34, 3.0, [0.9, 0.95, 1.1], 1.1, T.rauch, 0); FX.tupfer(33.5, 15.2, -34, 13, [0.28, 0.36, 0.62], 0.5, T.glut, 0); for (let i = 0; i < 110; i++) FX.tupfer(-32 + rausch(i, 1, 12) * 114, 9 + rausch(i, 2, 12) * 26, -36, 0.09 + rausch(i, 3, 12) * 0.1, [0.9, 0.95, 1.1], 0.55 + 0.4 * Math.sin(t * 1.3 + i * 4), T.funke, 0); dorfLeute(z, null, dt, t, true); dorfLuft(t, dt); FX.schritt(dt); licht(25, 1.6, 7.6, 7, [1, 0.24, 0.12], 1.2 + 0.25 * Math.sin(t * 2)); o.dt = dt; szene(z, o); }
  function heldenwahl(z, o, seiten, dt) { G3.fern = true; G3.ich = false; const t = o.t, wahl = HELD_AUSWAHL; tBuehne += (wahl - tBuehne) * (1 - Math.exp(-dt * 6)); const eng = Math.max(1, 1.5 / seiten); G3.kam.x = 0; G3.kam.z = 0; kameraSetzen([(tBuehne - 1) * 0.35, 1.75, 6.4 * eng], [(tBuehne - 1) * 0.22, G3.heldTief || 0.95, 0], seiten, 0.6, 0.2); sichtDaten.fill(9);
    HELDEN.forEach((H, i) => { const x = (i - 1) * 2.3, an = i === wahl, f = zustand.fortschritt[i], v = auge(H); v.blick = v.blick || Math.PI / 2; drehe(v, an ? Math.PI / 2 + Math.sin(t * 0.6) * 0.35 : Math.PI / 2 - (i - 1) * 0.22, dt, 4); dazu({ m: G3.heldModell(H, f && f.ausruestung), w: wurzel(x, 0.14, 0, v.blick, 1.12), halt: "held", h: { t: t + i, id: i, ph: 0, geh: 0, zuck: 0, hieb: -1, wurf: 0, zauber: 0, roll: 0, sprung: 0, stab: H.waffe === "stab", laterne: H.id === "anselm", tot: 0 }, x: x, z: 0, deck: 1, hell: 0, rand: an ? [0.28, 0.2, 0.1] : NULL3, ton: an ? [1.1, 1.1, 1.1] : [0.6, 0.6, 0.66], schatten: 1, s: 1 }); if (an) { licht(x + 0.7, 2.3, 1.9, 5, [1, 0.76, 0.48], 1.7); licht(x - 1.1, 1.6, 1.2, 4, [0.4, 0.55, 1], 0.8); FX.zeichen(x, 0.15, 0, 0, 0.6, 0.6, Z.rune, 0, [1, 0.68, 0.28], 0.55, 0.3); if (Math.random() < dt * 8) FX.wirf({ x: x + (Math.random() - 0.5) * 1.1, y: 0.16, z: (Math.random() - 0.5) * 0.8, vx: 0, vy: 0.6, vz: 0, s0: 0.03, s1: 0.01, c: [2, 1.3, 0.5], a: 0.9, typ: 2, d: 1.8 }); } if (H.id === "anselm") licht(x + 0.3, 0.7, 0.35, 1.8, [1, 0.72, 0.38], 0.8); }); FX.schritt(dt); o.dt = dt; szene(z, o); }
  function vorDemKampf(z, o, seiten, dt) { G3.fern = true; const t = o.t, i = z.dialog ? z.dialog.i : 0; G3.kam.x = 25; G3.kam.z = 25; kameraSetzen([25 + Math.sin(t * 0.1) * 1.4, 2.1, 32.4], [25, 1.25, 22.5], seiten, 0.72, 0.2); sichtDaten.fill(0); for (let n = 0; n < 9; n++) { const a = n / 9 * TAU + 1.5708, x = 25 + Math.cos(a) * 8.9, y = 25 + Math.sin(a) * 8.9; ding("glaskerze", x, 0, y, n, 1.15); FX.tupfer(x, 0.37, y, n ? 0.09 : 0.13, [1, 0.6, 0.22], 1, T.flamme, n * 0.13); licht(x, 0.7, y, n ? 3.4 : 5, [1, 0.62, 0.3], n ? 0.9 : 1.5); } const v = auge(HELDEN[HELD]); dazu({ m: G3.heldModell(HELDEN[HELD], fp().ausruestung), w: wurzel(25, 0, 28.7, -Math.PI / 2, 1.04), halt: "held", h: { t: t, id: 0, ph: 0, geh: 0, zuck: 0, hieb: -1, wurf: 0, zauber: 0, roll: 0, sprung: 0, laterne: HELD === 2, stab: HELD === 2, tot: 0 }, x: 25, z: 28.7, deck: 1, hell: 0, rand: [0.1, 0.06, 0.05], ton: WEISS, schatten: 1, s: 1 }); if (i >= 2) { G3.erschein = Math.min(1, (G3.erschein || 0) + dt * 0.5); dazu({ m: G3.modell(z.verfolgung ? "ambros2" : "ambros1"), w: wurzel(25, 0, 22.5, Math.PI / 2, 1.1), halt: "ambros", h: { t: t, id: 2, ph: 0, geh: 0, zuck: 0, tot: 0, aus: 0, hieb: -1, stab: !z.verfolgung }, x: 25, z: 22.5, deck: G3.erschein, hell: 0, rand: [0.12, 0.09, 0.06], ton: WEISS, schatten: 1, schattenModell: G3.modell("ambros3"), s: 1 }); licht(25, 1.8, 23.6, 4.5, [1, 0.72, 0.45], 1.3 * G3.erschein); } else G3.erschein = 0; FX.schritt(dt); o.dt = dt; szene(z, o); }
  function ichWaffe(pg, z, sp, t) {
    const gl = G3.gl, h = G3.ichHaltung; if (!h || z.tot) return; const b = (sp.baerWeich || 0) > 0.5, art = sp.ausr && sp.ausr.waffe ? sp.ausr.waffe.art : sp.held.waffe, m = b ? G3.waffenModell("sichel") : G3.waffenModell(art), w = M.neu(), wob = Math.sin(h.ph) * 0.018 * h.geh, wo2 = Math.abs(Math.cos(h.ph)) * 0.02 * h.geh; const c = G3.auge, f = G3.vor, r = G3.rechts, u = G3.hoch; let px = 0.24 + wob, py = -0.24 - wo2 + Math.sin(t * 1.8) * 0.004, pz = 0.44, ry = 0.15, rx = -0.75, rz = 0;
    if (h.hieb >= 0) { const q = Math.min(1, h.hieb * 1.4), e = q * q * (3 - 2 * q); if (h.nr === 3) { rx = -2.0 + e * 2.3; py += 0.16 * Math.sin(e * 3.14); px = 0.1; } else { const s = h.nr === 2 ? -1 : 1; ry = s * (-1.15 + e * 2.3); rx = -0.15; px = s * (0.3 - e * 0.5) + 0.05; rz = s * 1.1; pz = 0.5; py = -0.17; } } if (h.wurf > 0) { rx = -1.8 + (1 - h.wurf) * 1.8; } if (h.zauber > 0) { py += 0.1 * Math.sin(h.zauber * 3.14); rx = -1.2; }
    for (let i = 0; i < 3; i++) { w[i] = -r[i]; w[4 + i] = u[i]; w[8 + i] = f[i]; w[12 + i] = c[i] + r[i] * px + u[i] * py + f[i] * pz; } M.drehY(w, -ry); M.drehX(w, rx * 0.62); M.drehZ(w, rz); M.mass(w, 0.62, 0.62, 0.62);
    gl.enable(gl.DEPTH_TEST); gl.depthRange(0, 0.04); gl.disable(gl.CULL_FACE); gl.useProgram(pg.p); figurMalen(pg, { m: m, w: w, deck: 1, hell: 0, rand: [0.05, 0.05, 0.06], ton: [0.55, 0.55, 0.55] }); gl.depthRange(0, 1);
  }
  G3.aufraeumen = function () { flecken = []; FX.teile.length = 0; };
  G3.karteJetzt = () => karte;
})();
