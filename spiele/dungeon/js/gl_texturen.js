// gl_texturen.js — alle Oberflaechen (Stein, Holz, Teppich, Gras ...) werden beim Start auf der Grafikkarte berechnet,
// nichts wird geladen. Je Lage zwei Bilder: Farbe + Rauheit, und Normale (xy) + Hoehe + Verschattung. Eine Lage = 2 x 2 Kacheln.
"use strict";
(function () {
  G3.LAGE = { keine: 0, platten: 1, kopfstein: 2, fliesen: 3, quader: 4, bruchstein: 5, ziegel: 6, holz: 7, teppich: 8, gras: 9, weg: 10, schindel: 11, putz: 12, fels: 13, kapelle: 14, stoff: 15, schwarz: 16, basalt: 17 };
  const GROESSE = 512, LAGEN = 18;
  const FS = `
  in vec2 vT; layout(location=0) out vec4 oA; layout(location=1) out vec4 oN; uniform int uLage;
  float h1(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
  vec2 h2(vec2 p){ return vec2(h1(p),h1(p+17.3)); }
  float vn(vec2 p,float n){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h1(mod(i,n)),h1(mod(i+vec2(1,0),n)),f.x),mix(h1(mod(i+vec2(0,1),n)),h1(mod(i+vec2(1,1),n)),f.x),f.y); }
  float fb(vec2 u,float n){ float a=.5,s=0.; for(int i=0;i<5;i++){ s+=a*vn(u*n,n); n*=2.; a*=.5; } return s; }
  // Voronoi: x = Abstand zum Rand, y = Zufall der Zelle, z = Abstand zur Mitte
  vec3 vo(vec2 u,float n,float un){ vec2 p=u*n,i=floor(p),f=fract(p); vec2 bz,bc; float d=9.; for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ vec2 g=vec2(x,y),c=mod(i+g,n),o=.5+un*(h2(c)-.5),r=g+o-f; float q=dot(r,r); if(q<d){d=q;bz=r;bc=c;} }
    float e=9.; for(int y=-2;y<=2;y++)for(int x=-2;x<=2;x++){ vec2 g=vec2(x,y),c=mod(i+g,n),o=.5+un*(h2(c)-.5),r=g+o-f; vec2 dd=r-bz; if(dot(dd,dd)>1e-4) e=min(e,dot(.5*(bz+r),normalize(dd))); } return vec3(e,h1(bc+3.1),sqrt(d)); }
  // Mauerverband: n = Steine x Reihen; Rueckgabe x = Randabstand (in Reihenhoehen), y,z = Zufall
  vec3 mau(vec2 u,vec2 n,float un){ vec2 p=u*n; float r=floor(p.y); p.x+=mod(r,2.)*.5+un*(h1(vec2(r,7.))-.5); float w=h1(vec2(r,floor(mod(p.x,n.x)))); vec2 f=fract(p),k=vec2(floor(mod(p.x,n.x)),mod(r,n.y));
    vec2 e=min(f,1.-f)*vec2(n.y/n.x,1.); float q=min(e.x,e.y); vec2 z=max(vec2(.13)-e,0.); q=min(q,.13-length(z)+min(q,.0)); return vec3(q,h1(k),h1(k+9.)); }
  float riss(vec2 u,float n,float s){ vec3 v=vo(u+.02*vec2(fb(u,8.),fb(u+.5,8.)),n,1.); return smoothstep(s,0.,v.x)*step(.55,v.y); }
  // Hoehe und Farbe je Lage: .xyz = Farbe (linear), .w = Hoehe 0..1; rau = Rauheit
  vec4 lage(vec2 u,out float rau){ float f1=fb(u,4.),f2=fb(u+.37,16.),f3=fb(u+.71,64.); rau=.85;
    if(uLage==1){ vec3 m=mau(u+.006*vec2(fb(u,16.),fb(u+.3,16.)),vec2(4.,4.),.7); float k=smoothstep(.02,.1,m.x),r=riss(u,5.,.035); float h=k*(.62+.2*m.y+.18*f1)+.16*f3-.35*r;
      vec3 c=mix(vec3(.155,.135,.12),vec3(.25,.22,.19),m.z)*(.55+.6*f2+.35*f3); c=mix(c,vec3(.075,.085,.05),smoothstep(.5,.72,f1)*.55); c*=mix(.28,1.,k)*(1.-.6*r); rau=mix(.95,.55+.3*f2,k); return vec4(c,h); }
    if(uLage==2){ vec3 v=vo(u+.01*f1,9.,.75); float k=smoothstep(.02,.22,v.x); float h=k*(.55+.3*v.y)+.12*f3; vec3 c=mix(vec3(.12,.14,.18),vec3(.24,.26,.3),v.y)*(.5+.7*f2+.3*f3); c=mix(c,vec3(.3,.27,.2),step(.9,v.y)*.6); c*=mix(.25,1.,k); rau=mix(.95,.5+.3*f2,k); return vec4(c,h); }
    if(uLage==3){ vec2 p=u*4.; vec2 f=fract(p),k=floor(p); vec2 e=min(f,1.-f); float q=smoothstep(.015,.05,min(e.x,e.y)),s=mod(k.x+k.y,2.); float r=riss(u,6.,.03),z=h1(k); vec3 c=mix(vec3(.125,.05,.045),vec3(.058,.046,.05),s)*(.7+.5*f2+.3*z); float ra=length(f-.5); c+=s*vec3(.12,.075,.02)*smoothstep(.03,.0,abs(ra-.27))*(.4+f2); c*=mix(.3,1.,q)*(1.-.5*r); rau=mix(.95,.32+.35*f2,q); return vec4(c,q*(.7+.12*z)+.07*f3-.25*r); }
    if(uLage==4){ vec3 m=mau(u+.005*vec2(fb(u,12.),fb(u+.4,12.)),vec2(4.,8.),.4); float k=smoothstep(.01,.13,m.x),r=riss(u,4.,.03); float h=k*(.55+.3*m.y)+.22*f2*k+.12*f3-.3*r; vec3 c=mix(vec3(.2,.17,.135),vec3(.34,.29,.225),m.z)*(.45+.65*f2+.4*f3); c=mix(c,c*vec3(.55,.62,.45),smoothstep(.52,.75,f1)*.7); c*=mix(.3,1.,k)*(1.-.5*r); rau=.9; return vec4(c,h); }
    if(uLage==5){ vec3 v=vo(u*vec2(1.,1.)+.015*vec2(f1,f2),6.,.8); float k=smoothstep(.02,.2,v.x); vec3 c=mix(vec3(.15,.17,.21),vec3(.28,.3,.34),v.y)*(.45+.65*f2+.4*f3); c*=mix(.3,1.,k); rau=.88; return vec4(c,k*(.5+.35*v.y)+.2*f2*k+.1*f3); }
    if(uLage==6){ vec3 m=mau(u+.004*vec2(fb(u,24.),fb(u+.4,24.)),vec2(8.,16.),.2); float k=smoothstep(.02,.16,m.x); vec3 c=mix(vec3(.2,.085,.07),vec3(.32,.15,.115),m.y)*(.45+.6*f2+.45*f3); c=mix(c,vec3(.07,.05,.05),smoothstep(.55,.8,f1)*.7); c=mix(vec3(.12,.1,.09)*(.5+f3),c,k); rau=.92; return vec4(c,k*(.6+.25*m.z)+.14*f3); }
    if(uLage==7){ float n=8.; vec2 p=vec2(u.x*n,u.y); float b=floor(p.x),x=fract(p.x),z=h1(vec2(b,2.)); float ma=fb(vec2(u.x*3.+z,u.y*.25+z),16.),fa=fb(vec2(u.x*8.,u.y*.5)+z,32.); float k=smoothstep(0.,.07,min(x,1.-x)); vec3 c=mix(vec3(.19,.11,.055),vec3(.33,.2,.105),z*.6+.4*ma)*(.55+.5*fa+.3*f3); c*=mix(.22,1.,k); rau=.75; return vec4(c,k*(.7+.1*z)+.18*fa); }
    if(uLage==8){ vec2 p=u*2.,f=fract(p)-.5; vec2 a=abs(f); float r=length(f),w=atan(f.y,f.x); float o=smoothstep(.02,0.,abs(r-.2-.045*cos(w*8.)))+smoothstep(.018,0.,abs(r-.09-.02*cos(w*4.)))+smoothstep(.015,0.,abs(a.x+a.y-.47)); vec2 e=abs(fract(p+.5)-.5); o+=smoothstep(.02,0.,abs(length(e)-.08)); o=clamp(o,0.,1.); float we=.5+.5*sin(u.x*804.)*sin(u.y*804.); vec3 c=mix(vec3(.15,.017,.024),vec3(.3,.185,.065),o*.75)*(.62+.35*we+.35*f2); rau=.97; return vec4(c,.5+.2*o+.12*we+.1*f3); }
    if(uLage==9){ float g=fb(u*vec2(1.,1.),48.),b=fb(u+.13,96.); vec3 c=mix(vec3(.05,.07,.03),vec3(.115,.135,.055),g); c=mix(c,vec3(.13,.1,.06),smoothstep(.5,.72,f1)*.6); c*=.55+.9*b; rau=1.; return vec4(c,.4*g+.5*b); }
    if(uLage==10){ vec3 v=vo(u+.01*f1,26.,.9); float s=step(.86,v.y)*smoothstep(.03,.2,v.x); vec3 c=mix(vec3(.15,.115,.075),vec3(.23,.18,.12),f2)*(.55+.7*f3); c=mix(c,vec3(.2,.175,.14)*(.55+.5*v.y),s*.6); rau=.97; return vec4(c,.35*f1+.25*f3+.3*s); }
    if(uLage==11){ vec2 n=vec2(12.,8.); vec2 p=u*n; float r=floor(p.y); p.x+=mod(r,2.)*.5; vec2 f=fract(p),k=vec2(floor(mod(p.x,n.x)),r); float z=h1(k); float e=min(f.x,1.-f.x); float q=smoothstep(0.,.08,e),sch=f.y; float h=q*(.25+.6*sch+.12*z); vec3 c=mix(vec3(.5,.5,.5),vec3(.95,.95,.95),z)*(.5+.6*f2+.25*f3); c*=mix(.3,1.,q)*mix(.45,1.,smoothstep(0.,.18,sch)); rau=.9; return vec4(c*.62,h); }
    if(uLage==12){ float r=riss(u,3.,.012); vec3 c=vec3(.52,.46,.36)*(.55+.4*f1+.3*f2+.15*f3); c=mix(c,c*vec3(.5,.45,.38),smoothstep(.55,.8,fb(u+.9,6.))*.8); c*=1.-.6*r; rau=.98; return vec4(c,.5+.25*f2+.15*f3-.3*r); }
    if(uLage==13){ vec3 v=vo(u+.03*vec2(f1,f2),5.,1.); float h=.5*f1+.35*f2+.2*f3+.25*smoothstep(0.,.3,v.x); vec3 c=vec3(.13,.12,.125)*(.4+.8*f2+.4*f3); rau=.95; return vec4(c,h); }
    if(uLage==14){ vec2 p=u*4.; vec2 f=fract(p),k=floor(p); vec2 e=min(f,1.-f); float q=smoothstep(.01,.04,min(e.x,e.y)),s=mod(k.x+k.y,2.); float ad=smoothstep(.05,0.,abs(fb(u*1.+h1(k),6.)-.5)); vec3 c=mix(vec3(.36,.36,.38),vec3(.13,.14,.17),s)*(.75+.35*f2); c=mix(c,c*.6,ad*.6); c*=mix(.35,1.,q); rau=mix(.9,.22+.25*f2,q); return vec4(c,q*.75+.04*f3); }
    if(uLage==15){ float we=.5+.25*(sin(u.x*402.)+sin(u.y*402.)); vec3 c=vec3(.72+.18*we+.25*(f2-.5)+.25*(f1-.5)); rau=.95; return vec4(c,.5*we+.3*f2); }
    if(uLage==16){ vec3 m=mau(u+.008*vec2(fb(u,12.),fb(u+.3,12.)),vec2(3.,3.),.9); float k=smoothstep(.01,.07,m.x),r=riss(u+.2,4.,.045),r2=riss(u,9.,.02); float h=k*(.6+.16*m.y+.2*f1)+.13*f3-.45*r-.2*r2; vec3 c=mix(vec3(.05,.062,.06),vec3(.105,.12,.115),m.z)*(.5+.6*f2+.35*f3); c+=vec3(.03,.075,.055)*smoothstep(.56,.75,f1)*.6; c*=mix(.2,1.,k)*(1.-.75*r); rau=mix(.9,.28+.35*f2,k); return vec4(c,h); }
    if(uLage==17){ vec3 m=mau(u+.012*vec2(fb(u,10.),fb(u+.4,10.)),vec2(3.,6.),.8); float k=smoothstep(.01,.15,m.x),r=riss(u,5.,.04); float h=k*(.5+.4*m.y)+.28*f2*k+.12*f3-.35*r; vec3 c=mix(vec3(.075,.09,.088),vec3(.15,.165,.16),m.z)*(.42+.7*f2+.4*f3); c=mix(c,vec3(.12,.085,.05),smoothstep(.6,.8,fb(u+.8,5.))*.45); c*=mix(.25,1.,k)*(1.-.6*r); rau=mix(.95,.6,f2); return vec4(c,h); }
    rau=.8; return vec4(vec3(.85+.3*(f2-.5)),.5+.2*f3); }
  void main(){ float r,q; float e=1./${GROESSE}.; vec4 a=lage(vT,r); float hx=lage(fract(vT+vec2(e,0)),q).w,hy=lage(fract(vT+vec2(0,e)),q).w; float st=uLage==9||uLage==15||uLage==8?1.6:(uLage==14?2.:5.);
    vec2 n=vec2(a.w-hx,a.w-hy)*st; vec3 nn=normalize(vec3(n,.3)); oA=vec4(sqrt(clamp(a.rgb,0.,1.)),r); oN=vec4(nn.xy*.5+.5,clamp(a.w,0.,1.),1.); }`;
  G3.VOLLBILD = "out vec2 vT; void main(){ vT=vec2(gl_VertexID&1,gl_VertexID>>1)*2.; gl_Position=vec4(vT*2.-1.,0,1); }";

  G3.texturenBauen = function () {
    const gl = G3.gl, p = G3.programm(G3.VOLLBILD, FS, "texturen"), stufen = Math.log2(GROESSE) + 1, arr = [];
    for (let i = 0; i < 2; i++) {
      const t = gl.createTexture(); arr.push(t); gl.bindTexture(gl.TEXTURE_2D_ARRAY, t);
      gl.texStorage3D(gl.TEXTURE_2D_ARRAY, stufen, gl.RGBA8, GROESSE, GROESSE, LAGEN);
    }
    const fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.viewport(0, 0, GROESSE, GROESSE); gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST);
    gl.useProgram(p.p); gl.bindVertexArray(G3.leerVA || (G3.leerVA = gl.createVertexArray()));
    for (let l = 0; l < LAGEN; l++) {
      gl.framebufferTextureLayer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, arr[0], 0, l); gl.framebufferTextureLayer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT1, arr[1], 0, l);
      gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]); gl.uniform1i(p.u.uLage, l); gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.deleteFramebuffer(fb); gl.deleteProgram(p.p);
    for (const t of arr) {
      gl.bindTexture(gl.TEXTURE_2D_ARRAY, t); gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
      gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      if (G3.aniso) gl.texParameterf(gl.TEXTURE_2D_ARRAY, G3.aniso.TEXTURE_MAX_ANISOTROPY_EXT, 4);
    }
    G3.tAlb = arr[0]; G3.tNrm = arr[1];
  };
})();
