// gl_bild.js — setzt das Bild zusammen: Gelände, Wasser, Häuser, Dinge, Pflanzen, Figuren, Lichter, Schatten der Sonne/des Mondes,
// Himmel, Regen, Teilchen und die Nachbearbeitung (Leuchten, Farbstimmung, Korn). Liest nur die laufende Welt W, verändert sie nicht.
// Setzt voraus: kern.js, gelaende.js, karte_daten.js, gl_kern.js, gl_texturen.js, gl_himmel.js, gl_gelaende.js. Alles Weitere ist freiwillig
// und wird benutzt, sobald es da ist: FIG (Figuren), BAU (Häuser, Dinge, Räume), PFL (Pflanzen), G3.fx (Teilchen), WELT.sichtbar, ORTE.LICHTER.
// Schnittstelle: BILD.start(canvas) · BILD.zeichne(W, dt, breite, hoehe) · BILD.schirm(x,y,z) -> {x,y,vorn} · BILD.bereit() ·
// BILD.guete 0/1/2, BILD.skala, BILD.waehle("auto|schoen|mittel|sparsam") · BILD.licht(x,y,z,reich,farbe,staerke) (für dieses eine Bild) ·
// BILD.neu() (Listen von BAU/PFL neu holen) · BILD.werte() -> Zahlen zum letzten Bild. Zähler: G3.zaehler (Aufrufe), G3.dreiecke.
"use strict";
var BILD = (function () {
  const B = { guete: 2, skala: 1, einst: "auto", fehler: "" }, M = G3.M, MAXL = 8, TAU = Math.PI * 2;
  let cv = null, gl = null, ok = false, zeit = 0, fbo = {}, progs = {}, GELENKE = 32, texGuete = -1;
  let wasserNetz = null, sch = null, statisch = null, lose = null, pflFelder = null, raumCache = {}, letztesBild = 0, moorNebel = 0, werte = {};

  // ---- Gemeinsames Licht: Sonne/Mond mit Schattenkarte, Himmel oben/unten, bis zu acht Punktlichter, runde Schatten unter Figuren ----------------
  const LICHT = () => HIM.GLSL + `
  uniform vec3 uSonne,uSonneF,uAmbO,uAmbU; uniform vec4 uL[${MAXL}]; uniform vec3 uLF[${MAXL}]; uniform int uLN; uniform vec4 uFleck[8]; uniform int uFleckN;
  #ifdef SCHATTEN
  uniform highp sampler2DShadow tSchatten; uniform mat4 uSchVP; uniform vec4 uSch;
  float schatten(vec3 P,vec3 G){ if(uSch.z<=0.) return 1.; vec4 q=uSchVP*vec4(P+G*uSch.y,1.); vec3 s=q.xyz*.5+.5; vec2 r=abs(q.xy); float rand=smoothstep(1.,.86,max(r.x,r.y)); if(rand<=0.||s.z>=1.) return 1.; float e=uSch.x,a;
    #ifdef FEIN
    a=0.; for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++) a+=texture(tSchatten,vec3(s.xy+vec2(x,y)*e*1.2,s.z)); a/=9.;
    #else
    a=(texture(tSchatten,vec3(s.xy+vec2(-.6,-.3)*e,s.z))+texture(tSchatten,vec3(s.xy+vec2(.3,-.6)*e,s.z))+texture(tSchatten,vec3(s.xy+vec2(.6,.3)*e,s.z))+texture(tSchatten,vec3(s.xy+vec2(-.3,.6)*e,s.z)))*.25;
    #endif
    return mix(1.,a,rand*uSch.z); }
  #else
  float schatten(vec3 P,vec3 G){ return 1.; }
  #endif
  float flecken(vec3 P){ float s=1.; for(int i=0;i<8;i++){ if(i>=uFleckN) break; vec3 d=P-uFleck[i].xyz; float r=uFleck[i].w; s*=1.-.5*smoothstep(r,r*.15,length(d.xz))*smoothstep(1.,.0,abs(d.y)); } return s; }
  void glanz(inout vec3 s,vec3 N,vec3 V,vec3 Li,vec3 c,float ex,vec3 sp,float dif,vec3 alb){ float nl=max(dot(N,Li),0.); vec3 H=normalize(Li+V); float k=pow(max(dot(N,H),0.),ex)*(ex+4.)*.06; s+=c*(alb*mix(nl,1.,dif)+sp*k*nl); }
  vec3 beleuchte(vec3 P,vec3 N,vec3 alb,float rau,float met,float ao,float sch,float durch){
    vec3 V=normalize(uKam-P),s=alb*mix(uAmbU,uAmbO,N.y*.5+.5)*ao; float ex=exp2(9.*(1.-rau)+1.); vec3 sp=mix(vec3(.035)*(1.-rau*.7),alb*1.3+.05,met),dalb=alb*(1.-met*.6);
    s+=sp*mix(uAmbU,uAmbO,reflect(-V,N).y*.5+.5)*(1.-rau)*ao*1.6; glanz(s,N,V,uSonne,uSonneF*sch,ex,sp,durch,dalb);
    for(int i=0;i<${MAXL};i++){ if(i>=uLN) break; vec3 E=uL[i].xyz-P; float e=length(E),k=max(0.,1.-e/uL[i].w); if(k>0.) glanz(s,N,V,E/e,uLF[i]*k*k*(.45+.55*ao),ex,sp,.3,dalb); }
    return s; }`;

  // ---- Gelände ---------------------------------------------------------------------------------------------------------------------------------
  const VGEL = `in vec3 aPos,aNor; in vec4 aFar,aMat; uniform mat4 uVP; out vec3 vP,vN; out vec4 vW,vM; void main(){ vP=aPos; vN=aNor; vW=aFar; vM=aMat/255.; gl_Position=uVP*vec4(aPos,1); }`;
  const FGEL = `in vec3 vP,vN; in vec4 vW,vM; uniform sampler2DArray tAlb,tNrm; uniform float uNah; uniform vec4 uWSch; out vec4 o; LICHT
  void auf(float l,float w,vec2 uv,vec2 dx,vec2 dy,bool nah,float ton,inout vec3 alb,inout vec4 n,inout float rau){ if(w<.004) return; vec4 a=textureGrad(tAlb,vec3(uv,l),dx,dy); alb=mix(alb,a.rgb*a.rgb*ton,w); rau=mix(rau,a.a,w); if(nah) n=mix(n,textureGrad(tNrm,vec3(uv,l),dx,dy),w); }
  void main(){ vec3 G=normalize(vN); vec2 uv=vP.xz*.5,dx=dFdx(uv),dy=dFdy(uv); float dist=distance(uKam,vP); bool nah=dist<uNah;
    vec4 gr=texture(tRausch,vP.xz*.0057),fe=texture(tRausch,vP.xz*.071+gr.gr*.35);
    // Gras: nah fein, in der Ferne dieselbe Kachel größer (Büschel statt Flimmern und Kachelmuster)
    float weit=smoothstep(14.,32.,dist); vec4 a=vec4(0); if(weit<.999) a=textureGrad(tAlb,vec3(uv,1.),dx,dy)*(1.-weit); if(weit>.001) a+=textureGrad(tAlb,vec3(vec2(uv.y,-uv.x)*.29+.37,1.),dx*.29,dy*.29)*weit;
    vec4 n=vec4(.5,.5,.45,1.); if(nah) n=textureGrad(tNrm,vec3(uv,1.),dx,dy); vec3 alb=a.rgb*a.rgb; float rau=a.a;
    float trocken=clamp(vM.z+vM.x*.4+(gr.g-.5)*.9+(fe.r-.5)*.35,0.,1.); alb*=mix(vec3(.66,.76,.58),vec3(1.22,1.15,.92),gr.r)*(.78+.44*fe.g); alb=mix(alb,dot(alb,vec3(.45,.5,.05))*vec3(1.55,1.22,.62),trocken*.78);
    float st=(fe.b-.5)*.7-(n.b-.45)*.35;
    auf(6.,smoothstep(.3,.62,vM.y+st),uv*1.13,dx,dy,nah,1.,alb,n,rau);
    auf(3.,smoothstep(.36,.6,vW.g+st),uv*.87+.21,dx,dy,nah,mix(.8,1.15,gr.b),alb,n,rau);
    auf(4.,smoothstep(.34,.6,vW.b+st),uv*1.07+.43,dx,dy,nah,mix(.72,1.02,gr.g),alb,n,rau);
    auf(2.,smoothstep(.34,.6,vW.r+st*.8),uv*.93+.11,dx,dy,nah,mix(.78,1.12,gr.r),alb,n,rau);
    auf(5.,smoothstep(.38,.6,vW.a+st*.6),uv*.61+.6,dx,dy,nah,mix(.8,1.2,gr.g),alb,n,rau);
    vec2 m=(n.xy*2.-1.)*(nah?smoothstep(uNah,uNah*.6,dist):0.); vec3 N=normalize(G+vec3(m.x,0.,m.y)*1.15); float ao=vM.w*(.64+.5*n.b);
    float tief=uWelt.z-vP.y,nass=max(smoothstep(-.32,-.02,tief)*.85,uWelt.w*(.3+.45*smoothstep(.45,.7,fe.g))); alb*=mix(1.,.5,nass); rau=mix(rau,.2,nass); if(tief>0.) alb*=exp(-tief*vec3(1.5,1.15,1.05));
    float sch=schatten(vP,G);
    #ifdef SCHATTEN
    sch*=mix(1.,smoothstep(.34,.6,texture(tRausch,vP.xz*.0021+uWSch.xy).a),uWSch.z);
    #endif
    vec3 c=beleuchte(vP,N,alb,rau,0.,ao*flecken(vP),sch,0.); o=vec4(dunst(c,vP),1); }`;

  // ---- Feste Netze (Häuser, Stege, Dinge, Räume, Fähre): Ort in der Welt über uM, Textur nach der Hauptrichtung der Fläche ------------------------
  const VFEST = `in vec3 aPos,aNor; in vec4 aFar,aMat; uniform mat4 uVP,uM; uniform vec4 uWind; out vec3 vP,vN,vO,vNo,vC; flat out float vL; out vec3 vG;
  void main(){ vec4 w=uM*vec4(aPos,1); if(aMat.x==2.){ float s=sin(uWind.w*1.3+w.x*.7+w.z*.5)+.5*sin(uWind.w*2.9+w.z*1.3+w.x*.4); w.xz+=uWind.xy*s*aFar.a*.07; }
    vP=w.xyz; vN=mat3(uM)*aNor; vO=aPos; vNo=aNor; vC=aFar.rgb; vL=aMat.y; vG=vec3(aMat.z/255.,aMat.w/255.,aMat.x==3.?1.:0.); gl_Position=uVP*w; }`;
  const FFEST = `in vec3 vP,vN,vO,vNo,vC; flat in float vL; in vec3 vG; uniform mat4 uM; uniform sampler2DArray tAlb,tNrm; uniform sampler2D tHoehe; uniform float uFenster,uInnen,uNah; uniform vec3 uFensterF; out vec4 o; LICHT
  void main(){ vec3 G=normalize(vN),an=abs(normalize(vNo)),Tt,Bt; vec2 uv; bool dach=vL==10.||vL==11.||vL==17.;
    if(an.y>(dach?.93:.6)){ uv=vO.xz*.5; Tt=vec3(1,0,0); Bt=vec3(0,0,1); } else { float q=dach?inversesqrt(max(1.-an.y*an.y,.02)):1.; if(an.z>an.x){ uv=vec2(vO.x,vO.y*q)*.5; Tt=vec3(1,0,0); } else { uv=vec2(vO.z,vO.y*q)*.5; Tt=vec3(0,0,1); } Bt=vec3(0,1,0); }
    vec2 dx=dFdx(uv),dy=dFdy(uv); vec3 c2=vC*vC,alb=c2,N=G; float rau=.8,ao=1.,dist=distance(uKam,vP);
    if(vL>0.){ vec4 a=textureGrad(tAlb,vec3(uv,vL),dx,dy); alb=a.rgb*a.rgb*c2; rau=a.a; if(dist<uNah){ vec4 n=textureGrad(tNrm,vec3(uv,vL),dx,dy); vec2 m=(n.xy*2.-1.)*smoothstep(uNah,uNah*.6,dist); N=normalize(G*(.4+sqrt(max(0.,1.-dot(m,m))))+mat3(uM)*(Tt*m.x+Bt*m.y)); ao=.58+.55*n.b; } }
    float met=smoothstep(.35,.9,vG.x); if(vL==0.) rau=mix(.75,.22,vG.x); else rau=mix(rau,rau*.55,vG.x); rau=mix(rau,.28,met);
    #ifdef SCHATTEN
    if(uInnen<.5){ float h=textureLod(tHoehe,(vP.xz+.5)/vec2(261.,221.),0.).r; ao*=mix(.5,1.,smoothstep(-.1,1.2,vP.y-h)); }
    #endif
    float tief=uWelt.z-vP.y,nass=max(smoothstep(-.3,-.02,tief)*.8,uWelt.w*.4*smoothstep(.2,.9,G.y+.3)); alb*=mix(1.,.55,nass); rau=mix(rau,.25,nass);
    vec3 c=beleuchte(vP,N,alb,rau,vL==0.?met:met*.6,ao*flecken(vP),schatten(vP,G),0.);
    float e=vG.y*vG.y*7.; if(vG.z>.5) c=mix(c,c*.35+c2*uFensterF*e,uFenster); else c+=c2*e; o=vec4(dunst(c,vP),1); }`;

  // ---- Pflanzen: viele Stücke; aI0 = (x, y, z, Drehung), aI1 = (Größe, Helligkeit, Gelbstich, Zufall); Wind je Ecke in aFar.a ----------------------
  const VPFL_KOPF = `in vec3 aPos,aNor; in vec4 aFar,aMat,aI0,aI1; uniform mat4 uVP; uniform vec4 uWind; uniform vec3 uAuge; uniform vec2 uWeit;
  vec3 ort(out vec3 n){ float c=cos(aI0.w),s=sin(aI0.w); vec3 p=aPos*aI1.x; n=aNor; p.xz=vec2(p.x*c+p.z*s,p.z*c-p.x*s); n.xz=vec2(n.x*c+n.z*s,n.z*c-n.x*s);
    float f=1.-smoothstep(uWeit.x,uWeit.y,distance(aI0.xyz,uAuge)); vec3 w=aI0.xyz+p*f; float wi=aFar.a*(sin(uWind.w*1.6+aI0.x*.31+aI0.z*.23+aI1.w*6.3)+.45*sin(uWind.w*3.7+aI0.x*.9+aI1.w*17.+aPos.y*2.)); w.xz+=uWind.xy*wi*aI1.x*.13; return w; }`;
  const VPFL = VPFL_KOPF + `out vec3 vP,vN,vC,vO; flat out float vL; out float vW;
  void main(){ vec3 n,w=ort(n); vP=w; vN=n; vO=aPos; vec3 c=aFar.rgb*aFar.rgb*aI1.y; vC=mix(c,dot(c,vec3(.4,.5,.1))*vec3(1.5,1.2,.55),aI1.z*.8); vL=aMat.y; vW=max(aFar.a*1.4,aPos.y*.5); gl_Position=uVP*vec4(w,1); }`;
  const FPFL = `in vec3 vP,vN,vC,vO; flat in float vL; in float vW; uniform sampler2DArray tAlb; out vec4 o; LICHT
  void main(){ vec3 N=normalize(vN); if(!gl_FrontFacing) N=-N; vec3 alb=vC,an=abs(N); vec2 uv=(an.y>.6?vO.xz:(an.z>an.x?vO.xy:vO.zy))*.5,dx=dFdx(uv),dy=dFdy(uv); float rau=.85;
    if(vL>0.){ vec4 a=textureGrad(tAlb,vec3(uv,vL),dx,dy); alb*=a.rgb*a.rgb; rau=a.a; }
    float ao=.5+.5*clamp(vW,0.,1.),tief=uWelt.z-vP.y; alb*=1.-.4*smoothstep(-.3,0.,tief); vec3 c=beleuchte(vP,N,alb,rau,0.,ao,schatten(vP,N*.6),vL>0.?0.:.42); o=vec4(dunst(c,vP),1); }`;

  // ---- Figuren: Knochen; uGeist > 0 = Nebelgestalt (durchscheinend, Kerben leuchten) --------------------------------------------------------------
  const KNO = () => `uniform mat4 uK[${GELENKE}];`;
  const VFIG = () => `in vec3 aPos,aNor; in vec4 aFar,aMat; uniform mat4 uVP; ${KNO()} out vec3 vP,vN,vC,vO; flat out float vL; out vec2 vG; void main(){ mat4 m=uK[int(aMat.x)]; vec4 p=m*vec4(aPos,1); vP=p.xyz; vN=mat3(m)*aNor; vO=aPos; vC=aFar.rgb; vL=aMat.y; vG=aMat.zw/255.; gl_Position=uVP*p; }`;
  const FFIG = `in vec3 vP,vN,vC,vO; flat in float vL; in vec2 vG; uniform sampler2DArray tAlb; uniform float uDeck,uHell,uGeist; uniform vec3 uRand,uTon; out vec4 o; LICHT
  float dith(vec2 p){ return fract(52.9829189*fract(dot(floor(p),vec2(.06711056,.00583715)))); }
  void main(){ if(uDeck<.985&&uDeck<dith(gl_FragCoord.xy)) discard; vec3 N=normalize(vN),alb=vC*vC; vec2 uv=vO.xy*1.3+vO.z*.7,dx=dFdx(uv),dy=dFdy(uv);
    if(vL>0.){ vec4 a=textureGrad(tAlb,vec3(uv,vL),dx,dy); vec3 t=a.rgb*a.rgb; alb*=vL==15.?t*1.9:(vL==19.?t*2.6:t); } alb*=uTon;
    float met=smoothstep(.45,.85,vG.x),rau=mix(.85,.25,vG.x); vec3 V=normalize(uKam-vP); float fr=pow(1.-max(dot(N,V),0.),3.),e=vG.y*vG.y*7.5;
    if(uGeist>0.){ float k=fr*1.5+.2; vec3 c=(mix(uAmbO,vec3(.42,.5,.62),.35)*1.3+uSonneF*.12+uRand)*k+vC*vC*e*1.3; float a=uGeist*clamp(k*.85+e,0.,1.); o=vec4(dunst(c,vP)*a,a); return; }
    vec3 c=beleuchte(vP,N,alb,rau,met,1.,schatten(vP,N*1.5),.1); c+=fr*(mix(uAmbU,uAmbO,.8)*1.5+uRand)*(.18+alb); c+=vC*vC*e; c=mix(c,vec3(1.5,1.35,1.15),uHell); o=vec4(dunst(c,vP),1); }`;

  // ---- Schattenkarte: nur Tiefe ---------------------------------------------------------------------------------------------------------------------
  const FTIEF = `void main(){}`;
  const VT_GEL = `in vec3 aPos; uniform mat4 uVP; void main(){ gl_Position=uVP*vec4(aPos,1); }`;
  const VT_FEST = `in vec3 aPos; in vec4 aFar,aMat; uniform mat4 uVP,uM; void main(){ gl_Position=uVP*(uM*vec4(aPos,1)); }`;
  const VT_PFL = VPFL_KOPF + `void main(){ vec3 n; gl_Position=uVP*vec4(ort(n),1); }`;
  const VT_FIG = () => `in vec3 aPos; in vec4 aMat; uniform mat4 uVP; ${KNO()} void main(){ gl_Position=uVP*(uK[int(aMat.x)]*vec4(aPos,1)); }`;

  // ---- Wasser: eine Fläche; Tiefe aus der Höhenkarte, Himmel gespiegelt, Glanz von Sonne, Mond und Lichtern, Schaum, Regenkreise --------------------
  const VWAS = `in vec3 aPos; uniform mat4 uVP; uniform float uH; out vec3 vP; void main(){ vP=vec3(aPos.x,uH,aPos.z); gl_Position=uVP*vec4(vP,1); }`;
  const FWAS = `in vec3 vP; uniform sampler2D tHoehe; uniform vec4 uWas; uniform vec3 uScheibe; out vec4 o; LICHT
  float h1(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
  void main(){ vec2 k=vP.xz; float h=texture(tHoehe,(k+.5)/vec2(261.,221.)).r,tief=uWelt.z-h; if(tief<-.06) discard; float T=uWas.z;
    float moor=smoothstep(.3,.7,texture(tNebel,k*uWelt.xy).g),dist=distance(uKam,vP),strom=(1.-moor)*smoothstep(.05,1.1,tief); vec2 fl=vec2(T*.42,0.);
    vec2 s1=texture(tRausch,(k-fl)*.045).bg+texture(tRausch,(k*1.9-fl*2.6)*.045+.37).gb-1.,s0=texture(tRausch,k*.11+T*vec2(.011,.006)).bg+texture(tRausch,k*.23-T*vec2(.008,.013)).gb-1.;
    vec2 sl=mix(s0*(.1+.5*uWas.y),s1*(.45+.55*uWas.y),strom);
    if(uWas.x>.01&&dist<50.){ vec2 g=k*1.7,i=floor(g),f=fract(g)-.5; float r0=h1(i),ph=fract(T*(.8+r0*.5)+r0*7.); vec2 c=vec2(h1(i+3.1),h1(i+5.3))*.4-.2,d=f-c; float l=length(d)+1e-4,ring=smoothstep(.07,.0,abs(l-ph*.4))*(1.-ph)*step(r0,uWas.x*1.3); sl+=d/l*ring*1.5; }
    sl/=1.+dist*.012; vec3 N=normalize(vec3(-sl.x*.55,1.,-sl.y*.55)),V=normalize(uKam-vP); float F=min(.02+.98*pow(1.-max(dot(N,V),0.),5.),.94);
    vec3 R=reflect(-V,N); R.y=abs(R.y)+.015; R=normalize(R); vec3 sp=himmel(R);
    #ifdef SCHATTEN
    vec4 w=wolken(R); sp=mix(sp,w.rgb,w.a);
    #endif
    sp=dunstFern(sp,R); float sch=schatten(vP,vec3(0,1,0)),g=max(dot(R,uGlut),0.); sp+=uScheibe*sch*(pow(g,1500.)*34.+pow(g,160.)*1.1);
    for(int i=0;i<${MAXL};i++){ if(i>=uLN) break; vec3 E=uL[i].xyz-vP; float e=length(E); sp+=uLF[i]*pow(max(dot(R,E/e),0.),140.)*4./(1.+e*e*.003); }
    vec3 koerper=mix(vec3(.05,.058,.04),vec3(.006,.005,.004),moor)*(mix(uAmbU,uAmbO,.8)*1.4+uSonneF*sch*.25*max(uSonne.y,0.)); float dicht=1.-exp(-max(tief,0.)*mix(1.25,7.,moor)),a=1.-(1.-F)*(1.-dicht);
    vec3 c=(koerper*(1.-F)*dicht+sp*F)/max(a,.001);
    float schaum=smoothstep(.2,.03,tief)*(1.-moor)*smoothstep(.5,.72,texture(tRausch,(k-fl*.6)*.21).b+.25*smoothstep(.1,.0,tief)); c=mix(c,(uAmbO*1.3+uSonneF*sch*.5)*.55,schaum*.6); a=max(a,schaum*.6);
    a*=smoothstep(-.03,.05,tief); o=vec4(dunst(c,vP)*a,a); }`;

  // ---- Regen: Striche um die Kamera, ohne Puffer -----------------------------------------------------------------------------------------------------
  const VREG = `uniform mat4 uVP; uniform vec3 uKam; uniform vec4 uReg; out float vA; void main(){ float i=float(gl_InstanceID); vec3 r=fract(vec3(i*.7548776662,i*.5698402909,i*.3819660113)+.5),box=vec3(26.,16.,26.); float v=10.+r.x*4.; vec3 d=vec3(uReg.y,-v,uReg.z);
    vec3 p=uKam+mod(r*box+d*uReg.x-uKam,box)-box*.5; d=normalize(d); vec3 zu=p-uKam; float l=length(zu); vec3 s=normalize(cross(d,zu)); vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1);
    vA=smoothstep(.6,2.5,l)*smoothstep(13.,7.,l)*uReg.w; gl_Position=uVP*vec4(p-d*q.y*(.45+r.y*.3)+s*(q.x-.5)*(.006+l*.0011),1); }`;
  const FREG = `in float vA; uniform vec3 uFarbe; out vec4 o; void main(){ o=vec4(uFarbe*vA,vA*.5); }`;

  // ---- Nachbearbeitung ---------------------------------------------------------------------------------------------------------------------------------
  const FHELL = `in vec2 vT; uniform sampler2D tA; uniform vec2 uE; uniform float uGrenze; out vec4 o; void main(){ vec3 c=vec3(0); for(int y=0;y<2;y++)for(int x=0;x<2;x++) c+=min(texture(tA,vT+(vec2(x,y)-.5)*uE*2.).rgb,vec3(9.)); c*=.25; float h=max(c.r,max(c.g,c.b)); c*=smoothstep(uGrenze,uGrenze+.9,h); o=vec4(c,1); }`;
  const FUNS = `in vec2 vT; uniform sampler2D tA; uniform vec2 uE; out vec4 o; void main(){ vec3 c=texture(tA,vT).rgb*.227; vec2 d=uE; c+=(texture(tA,vT+d*1.385).rgb+texture(tA,vT-d*1.385).rgb)*.316+(texture(tA,vT+d*3.231).rgb+texture(tA,vT-d*3.231).rgb)*.0703; o=vec4(c,1); }`;
  const FENDE = `in vec2 vT; uniform sampler2D tA,tB,tC; uniform float uT,uDunkel,uFarblos,uLeucht,uBelicht,uSaett; uniform vec2 uE; uniform vec3 uStich,uTon; out vec4 o; float h1(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
  vec3 aces(vec3 x){ return clamp(x*(2.51*x+.03)/(x*(2.43*x+.59)+.14),0.,1.); }
  void main(){ vec3 c=texture(tA,vT).rgb;
    #ifdef SCHARF
    vec3 n=texture(tA,vT+vec2(uE.x,0)).rgb+texture(tA,vT-vec2(uE.x,0)).rgb+texture(tA,vT+vec2(0,uE.y)).rgb+texture(tA,vT-vec2(0,uE.y)).rgb; c=max(vec3(0),c+(c-n*.25)*.3);
    #endif
    c+=(texture(tB,vT).rgb*.5+texture(tC,vT).rgb*.7)*uLeucht; vec2 q=(vT-.5)*vec2(1.,.9); float v=dot(q,q); c*=1.-smoothstep(.1,.7,v)*.5; c=aces(c*uBelicht*uTon); float g=dot(c,vec3(.3,.59,.11)); c=mix(vec3(g),c,uSaett);
    c=mix(c,vec3(g)*vec3(.95,.98,1.05),uFarblos); c=mix(c*uStich,c,smoothstep(0.,.5,g)); c=pow(c,vec3(1./2.2)); c+=(h1(vT*917.+fract(uT)*61.)-.5)*.02; o=vec4(c*(1.-uDunkel),1); }`;

  // ---- Programme: je Güte eine Fassung, gebaut beim ersten Gebrauch ------------------------------------------------------------------------------------
  const PLAETZE = { tAlb: 0, tNrm: 1, tRausch: 2, tHoehe: 3, tSchatten: 4, tNebel: 5, tA: 0, tB: 1, tC: 2 };
  function prog(name, vs, fs, g) {
    const k = name + (g === undefined ? "" : g); if (progs[k]) return progs[k];
    const def = g === undefined ? "" : (g >= 1 ? "#define SCHATTEN\n" : "") + (g >= 2 ? "#define FEIN\n#define SCHARF\n" : ""), p = G3.programm(typeof vs === "function" ? vs() : vs, def + fs.replace("LICHT", LICHT()), k);
    gl.useProgram(p.p); for (const n in PLAETZE) if (p.u[n]) gl.uniform1i(p.u[n], PLAETZE[n]); return progs[k] = p;
  }

  // ---- Start, Kontextverlust -------------------------------------------------------------------------------------------------------------------------------
  B.start = function (canvas) {
    cv = canvas; if (!cv || !G3.starte(cv)) { B.fehler = G3.fehler || "Kein WebGL2"; return false; } gl = G3.gl;
    try {
      GELENKE = typeof FIG !== "undefined" && FIG.GELENKE ? FIG.GELENKE + 1 : 32; GEL.start();
      texGuete = B.guete; G3.texturenBauen(B.guete === 0 ? 256 : 512); G3.rauschTextur(); G3.gelaende.bauen(); HIM.start(); if (G3.fx && G3.fx.start) G3.fx.start();
      const n = new G3.Netz(), R = 3000; n.flaeche([-R, 0, -R], [-R, 0, R + GEL.T], [R + GEL.B, 0, R + GEL.T], [R + GEL.B, 0, -R], {}); wasserNetz = n.fertig();
      for (const g of [B.guete]) { prog("gel", VGEL, FGEL, g); prog("fest", VFEST, FFEST, g); prog("was", VWAS, FWAS, g); }
      if (gl.getError() !== gl.NO_ERROR) console.warn("GL-Meldung beim Start");
    } catch (e) { B.fehler = G3.fehler = String(e.message || e); console.warn("3D-Ansicht nicht möglich:", B.fehler); return false; }
    cv.addEventListener("webglcontextlost", e => { e.preventDefault(); ok = G3.ok = false; });
    cv.addEventListener("webglcontextrestored", () => location.reload());
    if (typeof SW !== "undefined") SW.hoere("karte", () => { raumCache = {}; });
    return ok = G3.ok = true;
  };
  B.bereit = () => ok && !!gl && !gl.isContextLost();
  B.neu = function () { statisch = null; lose = null; pflFelder = null; raumCache = {}; if (sch) sch.gueltig = false; };

  // ---- Güte: fest gewählt oder automatisch nach Bildzeit (geht schrittweise herunter, wie in „Der Zehnte“) -------------------------------------------------
  const WAHL = { schoen: [2, 1], hoch: [2, 1], mittel: [1, 0.8], sparsam: [0, 0.6] }, AUTO = [[2, 1], [2, 0.82], [1, 0.8], [1, 0.66], [0, 0.6], [0, 0.48]], QUAL = { i: 0, zeit: 0, n: 0, ruhe: 1500 };
  B.waehle = function (einst, stufe) { B.einst = einst; QUAL.zeit = QUAL.n = 0; QUAL.ruhe = 1500; if (einst === "auto") { if (stufe !== undefined) QUAL.i = stufe; [B.guete, B.skala] = AUTO[QUAL.i]; } else if (WAHL[einst]) [B.guete, B.skala] = WAHL[einst]; };
  B.autoStufe = () => QUAL.i;
  function automatik(ms) {
    if (B.einst !== "auto" || ms > 200 || ms <= 0 || (typeof document !== "undefined" && document.hidden)) return; if (QUAL.ruhe > 0) { QUAL.ruhe -= ms; return; }
    QUAL.zeit += ms; QUAL.n++; if (QUAL.zeit < 900) return; const mittel = QUAL.zeit / QUAL.n; QUAL.zeit = QUAL.n = 0;
    if (mittel > 21.5 && QUAL.i < AUTO.length - 1) { QUAL.i += mittel > 40 && QUAL.i < AUTO.length - 2 ? 2 : 1; QUAL.ruhe = 900; [B.guete, B.skala] = AUTO[QUAL.i]; }
  }

  // ---- Zeichenziele: HDR-Bild (mit Kantenglättung bei Güte 2), zwei Stufen für das Leuchten ---------------------------------------------------------------------
  function ziele(b, h) {
    const ms = B.guete >= 2 ? 4 : 0; if (fbo.b === b && fbo.h === h && fbo.ms === ms) return;
    for (const k of ["f", "r", "h0", "h1", "i0", "i1"]) if (fbo[k]) { gl.deleteFramebuffer(fbo[k].f); if (fbo[k].t) gl.deleteTexture(fbo[k].t); (fbo[k].rb || []).forEach(x => gl.deleteRenderbuffer(x)); }
    const I = G3.hdr ? gl.RGBA16F : gl.RGBA8, ty = G3.hdr ? gl.HALF_FLOAT : gl.UNSIGNED_BYTE;
    const tex = (w, x) => { const t = G3.textur(w, x, { innen: I, format: gl.RGBA, typ: ty }), f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return { f: f, t: t, b: w, h: x }; };
    fbo.r = tex(b, h); const f = gl.createFramebuffer(), c = gl.createRenderbuffer(), d = gl.createRenderbuffer(), samples = ms ? Math.min(ms, (gl.getInternalformatParameter(gl.RENDERBUFFER, I, gl.SAMPLES) || [0])[0] || 0) : 0; gl.bindFramebuffer(gl.FRAMEBUFFER, f);
    if (samples) { gl.bindRenderbuffer(gl.RENDERBUFFER, c); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, samples, I, b, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, c); } else gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, fbo.r.t, 0);
    gl.bindRenderbuffer(gl.RENDERBUFFER, d); if (samples) gl.renderbufferStorageMultisample(gl.RENDERBUFFER, samples, gl.DEPTH_COMPONENT24, b, h); else gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, b, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, d);
    fbo.f = { f: f, rb: [c, d], direkt: !samples }; if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE && G3.hdr) { G3.hdr = false; fbo.b = 0; ziele(b, h); return; }
    const b4 = Math.max(2, b >> 2), h4 = Math.max(2, h >> 2), b16 = Math.max(2, b >> 4), h16 = Math.max(2, h >> 4); fbo.h0 = tex(b4, h4); fbo.h1 = tex(b4, h4); fbo.i0 = tex(b16, h16); fbo.i1 = tex(b16, h16); fbo.b = b; fbo.h = h; fbo.ms = ms;
  }

  // ---- Kamera und Blickfeld ---------------------------------------------------------------------------------------------------------------------------------------
  const P = M.neu(), V = M.neu(), VP = M.neu(), EINS = M.neu(), kam = { auge: [0, 0, 0], vor: [0, 0, 1], rechts: [1, 0, 0], hoch: [0, 1, 0], fov: 0.9, seiten: 1 }, ebenen = new Float32Array(24);
  function kameraSetzen(a, ziel, seiten, fov, nah, fern) {
    M.persp(P, fov, seiten, nah, fern); M.blick(V, a, ziel, [0, 1, 0]); M.mal(VP, P, V); kam.auge = a; kam.rechts = [V[0], V[4], V[8]]; kam.hoch = [V[1], V[5], V[9]]; kam.vor = [-V[2], -V[6], -V[10]]; kam.fov = fov; kam.seiten = seiten; kam.fern = fern;
    for (let i = 0; i < 6; i++) { const r = i >> 1, s = i & 1 ? -1 : 1; let a0 = VP[3] + s * VP[r], b0 = VP[7] + s * VP[4 + r], c0 = VP[11] + s * VP[8 + r], d0 = VP[15] + s * VP[12 + r]; const l = 1 / Math.hypot(a0, b0, c0); ebenen[i * 4] = a0 * l; ebenen[i * 4 + 1] = b0 * l; ebenen[i * 4 + 2] = c0 * l; ebenen[i * 4 + 3] = d0 * l; }
  }
  function sichtbar(x0, y0, z0, x1, y1, z1) { for (let i = 0; i < 24; i += 4) { const a = ebenen[i], b = ebenen[i + 1], c = ebenen[i + 2]; if (a * (a > 0 ? x1 : x0) + b * (b > 0 ? y1 : y0) + c * (c > 0 ? z1 : z0) + ebenen[i + 3] < 0) return false; } return true; }
  const kugelSichtbar = (x, y, z, r) => { for (let i = 0; i < 24; i += 4) if (ebenen[i] * x + ebenen[i + 1] * y + ebenen[i + 2] * z + ebenen[i + 3] < -r) return false; return true; };
  B.schirm = function (x, y, z) { const p = M.punkt(VP, x, y, z); return { x: p[0] * 0.5 + 0.5, y: 0.5 - p[1] * 0.5, vorn: p[3] > 0 }; };
  B.kamera = kam;

  // ---- Lichter: gesammelt je Bild, die acht wirksamsten gehen an die Programme ----------------------------------------------------------------------------------------
  let lichter = []; const lPos = new Float32Array(MAXL * 4), lFar = new Float32Array(MAXL * 3), fleck = new Float32Array(32); let lN = 0, fleckN = 0;
  function licht(x, y, z, r, c, i) { lichter.push([x, y, z, r, c[0] * i, c[1] * i, c[2] * i]); }
  B.licht = licht;
  function lichterPacken(mx, my, mz) { for (const l of lichter) l.p = (l[4] + l[5] + l[6]) * l[3] / (1 + Math.max(0, Math.hypot(l[0] - mx, l[1] - my, l[2] - mz) - l[3] * 0.5) * 0.22); lichter.sort((a, b) => b.p - a.p); lN = Math.min(MAXL, lichter.length); for (let i = 0; i < lN; i++) { const l = lichter[i]; lPos[i * 4] = l[0]; lPos[i * 4 + 1] = l[1]; lPos[i * 4 + 2] = l[2]; lPos[i * 4 + 3] = l[3]; lFar[i * 3] = l[4]; lFar[i * 3 + 1] = l[5]; lFar[i * 3 + 2] = l[6]; } }
  const brennt = (l, uhr) => l.an === "immer" || !l.an ? true : (l.an === "dunkel" ? uhr >= 20 || uhr < 6 : (l.an === "abend" ? uhr >= 17 && uhr < 23 : true));
  function weltLichter(W, liste, uhr, t, innen, sichtweite) {
    const FX = G3.fx, T = FX && FX.TYP;
    for (let n = 0; n < liste.length; n++) {
      const l = liste[n]; if (!innen && (l.karte || "aussen") !== "aussen") continue; if (!brennt(l, uhr)) continue; if (l.wenn && typeof WELT !== "undefined" && WELT.sichtbar && !WELT.sichtbar(l)) continue;
      const ruhig = l.art === "fenster" || l.art === "laterne" || l.art === "laterne_pfahl", fl = ruhig ? 0.96 + 0.04 * Math.sin(t * 5.3 + n * 2.1) : 0.86 + 0.08 * Math.sin(t * (7.3 + n % 4 * 1.7) + n * 2) + 0.06 * Math.sin(t * (17.1 + n % 3 * 2.3) + n), c = l.farbe || [1, 0.7, 0.4], st = (l.staerke === undefined ? 1 : l.staerke) * fl;
      const d = Math.hypot(l.x - kam.auge[0], l.y - kam.auge[1], l.z - kam.auge[2]); if (d < 90 || innen) licht(l.x, l.y, l.z, l.reich || 6, c, st);
      if (!FX || !T || d > sichtweite || l.art === "fenster") continue;
      if (l.flamme) FX.tupfer(l.x, l.y - l.flamme * 0.2, l.z, l.flamme, [c[0] * 1.1, c[1], c[2]], fl, T.flamme, (l.x * 7 + l.z * 3) % 1);
      const gr = Math.max(0.5, d * 0.0075) * (1 + HIM.jetzt.nebel * 1.5 + moorNebel * HIM.jetzt.nacht), hell = (innen ? 0.1 : 0.16 + 0.5 * HIM.jetzt.dunkel) * Math.min(1.5, st); FX.tupfer(l.x, l.y, l.z, gr, c, hell, T.glut, 0); if (d > 25) FX.tupfer(l.x, l.y, l.z, gr * 0.3, c, hell * 2.5, T.glut, 0);
    }
  }

  // ---- Figuren sammeln: Knochen einmal je Bild rechnen ---------------------------------------------------------------------------------------------------------------------
  let figuren = []; const knPool = [], wPool = []; let nK = 0; const WEISS = [1, 1, 1], NULL3 = [0, 0, 0];
  function figurDazu(o, W, innen, zwingend) {
    const f = o.figur; if (!f || o.drin || typeof FIG === "undefined") return; if (!zwingend && (o.karte || "aussen") !== (W.karte || "aussen")) return;
    const y = o.y === undefined ? (innen ? 0 : GEL.tritt(o.x, o.z)) : o.y, d = Math.hypot(o.x - kam.auge[0], y - kam.auge[1], o.z - kam.auge[2]); if (d > 170 || !kugelSichtbar(o.x, y + 1, o.z, 2.2)) { if (d > 60 || !sch || !sch.an) return; }
    const m = typeof f.modell === "string" ? FIG.modell(f.modell) : f.modell; if (!m || !m.netz) return; const s = f.s || o.s || 1;
    const w = wPool[nK] || (wPool[nK] = M.neu()), kn = knPool[nK] || (knPool[nK] = new Float32Array(16 * GELENKE)); nK++;
    M.eins(w); M.schiebe(w, o.x, y, o.z); M.drehY(w, Math.PI / 2 - (o.blick || 0)); if (s !== 1) M.mass(w, s, s, s);
    FIG.knochen(m, w, FIG.haltung ? FIG.haltung(f.haltung || "stehen", f.h || {}) : null, kn);
    const n = Math.min(GELENKE, m.eltern ? m.eltern.length : GELENKE), e = { m, kn, n, x: o.x, y, z: o.z, d, deck: f.deck === undefined ? 1 : f.deck, geist: f.geist || 0, ton: f.ton || WEISS, rand: f.rand || NULL3, hell: f.hell || 0, schatten: !f.geist && f.schatten !== false }; figuren.push(e);
    if (f.h && f.h.licht && FIG.hand) { const p = FIG.hand(m, kn, "links"); if (p) { licht(p[0], p[1] - 0.25, p[2], 7.5, [1, 0.7, 0.36], 1.25 * (0.94 + 0.06 * Math.sin(zeit * 9 + o.x))); if (G3.fx && G3.fx.TYP) G3.fx.tupfer(p[0], p[1] - 0.3, p[2], 0.5, [1, 0.7, 0.36], 0.35, G3.fx.TYP.glut, 0); } }
  }

  // ---- Schattenkarte: feste Teile nur neu, wenn sich Mitte oder Licht merklich geändert haben; Figuren jedes Bild dazu -----------------------------------------------------------
  function schattenZiel(gr) {
    if (sch && sch.gr === gr) return; if (sch) for (const k of ["fest", "bild"]) { gl.deleteTexture(sch[k].t); gl.deleteFramebuffer(sch[k].f); }
    const neu = () => { const t = gl.createTexture(), f = gl.createFramebuffer(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, gr, gr); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, t, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); return { t, f }; };
    sch = { gr, fest: neu(), bild: neu(), vp: M.neu(), gueltig: false, mitte: [0, 0, 0], licht: [0, 1, 0], an: false, R: 40 };
  }
  function schattenRechnen(W, j, t) {
    const g = B.guete, gr = g >= 2 ? 2048 : 1024, R = g >= 2 ? 46 : 38; schattenZiel(gr); sch.an = true;
    const L = j.licht, vx = kam.vor[0], vz = kam.vor[2], vl = Math.hypot(vx, vz) || 1, sp = W.spieler, bx = sp ? sp.x : kam.auge[0], bz = sp ? sp.z : kam.auge[2];
    const mx = bx + vx / vl * R * 0.45, mz = bz + vz / vl * R * 0.45, my = GEL.hoehe(SW.klemme(mx, 0, GEL.B), SW.klemme(mz, 0, GEL.T));
    const dreh = Math.acos(Math.min(1, L[0] * sch.licht[0] + L[1] * sch.licht[1] + L[2] * sch.licht[2])), weg = Math.hypot(mx - sch.mitte[0], mz - sch.mitte[2]);
    if (!sch.gueltig || weg > 7 || dreh > 0.0035 || sch.R !== R) {
      // Mitte auf Bildpunkte der Karte einrasten, damit die Kanten beim Gehen nicht flimmern
      const p = M.neu(), v = M.neu(), D = 170; M.blick(v, [L[0] * D, L[1] * D, L[2] * D], [0, 0, 0], [0, 1, 0]); const re = [v[0], v[4], v[8]], ob = [v[1], v[5], v[9]], e = 2 * R / gr;
      const u = mx * re[0] + my * re[1] + mz * re[2], w = mx * ob[0] + my * ob[1] + mz * ob[2], du = Math.round(u / e) * e - u, dw = Math.round(w / e) * e - w, cx = mx + re[0] * du + ob[0] * dw, cy = my + re[1] * du + ob[1] * dw, cz = mz + re[2] * du + ob[2] * dw;
      M.ortho(p, R, R, 1, 2 * D); M.blick(v, [cx + L[0] * D, cy + L[1] * D, cz + L[2] * D], [cx, cy, cz], [0, 1, 0]); M.mal(sch.vp, p, v); sch.mitte = [mx, my, mz]; sch.licht = L.slice(); sch.R = R; sch.gueltig = true;
      gl.bindFramebuffer(gl.FRAMEBUFFER, sch.fest.f); gl.viewport(0, 0, gr, gr); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.depthMask(true); gl.clearDepth(1); gl.clear(gl.DEPTH_BUFFER_BIT); gl.disable(gl.CULL_FACE); gl.disable(gl.BLEND); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(2, 3);
      const x0 = mx - R * 1.6, x1 = mx + R * 1.6, z0 = mz - R * 1.6, z1 = mz + R * 1.6;                                   // etwas weiter: lange Schatten bei tiefer Sonne kommen von außerhalb
      let p1 = prog("t_gel", VT_GEL, FTIEF); gl.useProgram(p1.p); gl.uniformMatrix4fv(p1.u.uVP, false, sch.vp); for (const m of G3.gelaende.imBereich(x0, z0, x1, z1)) G3.male(m);
      p1 = prog("t_fest", VT_FEST, FTIEF); gl.useProgram(p1.p); gl.uniformMatrix4fv(p1.u.uVP, false, sch.vp); gl.uniformMatrix4fv(p1.u.uM, false, EINS);
      for (const s of statisch) if (s.x1 > x0 && s.x0 < x1 && s.z1 > z0 && s.z0 < z1) G3.male(s.netz);
      for (const l of lose) { if (!l.an || l.x < x0 || l.x > x1 || l.z < z0 || l.z > z1) continue; gl.uniformMatrix4fv(p1.u.uM, false, l.m); G3.male(l.netz); }
      if (pflFelder.length) { p1 = prog("t_pfl", VT_PFL, FTIEF); gl.useProgram(p1.p); gl.uniformMatrix4fv(p1.u.uVP, false, sch.vp); gl.uniform4f(p1.u.uWind, 0, 0, 0, 0); gl.uniform3fv(p1.u.uAuge, kam.auge); gl.uniform2f(p1.u.uWeit, 9000, 9001);
        for (const f of pflFelder) { if (!f.a.schatten || f.x1 < x0 || f.x0 > x1 || f.z1 < z0 || f.z0 > z1) continue; G3.maleViele(f.fern || f.viele, Math.ceil(f.n * (g >= 2 ? 1 : 0.8))); } }
      gl.disable(gl.POLYGON_OFFSET_FILL); werte.schattenNeu = (werte.schattenNeu || 0) + 1;
    }
    // Bild der festen Teile übernehmen, Figuren und Fähre dazu
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, sch.fest.f); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, sch.bild.f); gl.blitFramebuffer(0, 0, gr, gr, 0, 0, gr, gr, gl.DEPTH_BUFFER_BIT, gl.NEAREST);
    gl.bindFramebuffer(gl.FRAMEBUFFER, sch.bild.f); gl.viewport(0, 0, gr, gr); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.depthMask(true); gl.disable(gl.CULL_FACE); gl.disable(gl.BLEND); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(2, 3);
    if (figuren.length) { const p2 = prog("t_fig", VT_FIG, FTIEF); gl.useProgram(p2.p); gl.uniformMatrix4fv(p2.u.uVP, false, sch.vp); for (const f of figuren) { if (!f.schatten || Math.hypot(f.x - mx, f.z - mz) > R * 1.5) continue; gl.uniformMatrix4fv(p2.u.uK, false, f.kn.subarray(0, f.n * 16)); G3.male(f.m.netz); } }
    if (faehre) { const p3 = prog("t_fest", VT_FEST, FTIEF); gl.useProgram(p3.p); gl.uniformMatrix4fv(p3.u.uVP, false, sch.vp); gl.uniformMatrix4fv(p3.u.uM, false, faehre.m); G3.male(faehre.netz); }
    gl.disable(gl.POLYGON_OFFSET_FILL);
  }

  // ---- Listen der anderen Bausteine holen (einmal; BILD.neu() wirft sie weg) ---------------------------------------------------------------------------------------------------------
  let faehre = null;
  function listen() {
    if (!statisch) { statisch = []; if (typeof BAU !== "undefined" && BAU.aussen) for (const s of BAU.aussen() || []) if (s && s.netz) statisch.push(s); if (sch) sch.gueltig = false; }
    if (!lose) { lose = []; if (typeof BAU !== "undefined" && BAU.lose) for (const l of BAU.lose() || []) if (l && l.netz) lose.push({ q: l, netz: l.netz, m: M.neu(), an: false, x: 0, z: 0 }); }
    if (!pflFelder) { pflFelder = []; if (typeof PFL !== "undefined" && PFL.felder && PFL.arten) for (const f of PFL.felder() || []) { const a = PFL.arten[f.art]; if (!a || !f.viele || !f.n) continue; const e = { q: f, a, viele: f.viele, fern: null, n: f.n, x0: f.x0, z0: f.z0, x1: f.x1, z1: f.z1, y0: f.y0, y1: f.y1 };
      if (a.fern) { const va = gl.createVertexArray(), m = a.fern; gl.bindVertexArray(va); gl.bindBuffer(gl.ARRAY_BUFFER, m.vb); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 24, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.BYTE, true, 24, 12); gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 4, gl.UNSIGNED_BYTE, true, 24, 16); gl.enableVertexAttribArray(3); gl.vertexAttribPointer(3, 4, gl.UNSIGNED_BYTE, false, 24, 20);
        gl.bindBuffer(gl.ARRAY_BUFFER, f.viele.b); for (let i = 0; i < 2; i++) { gl.enableVertexAttribArray(4 + i); gl.vertexAttribPointer(4 + i, 4, gl.FLOAT, false, 32, i * 16); gl.vertexAttribDivisor(4 + i, 1); } gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.ib); gl.bindVertexArray(null); e.fern = { va, b: f.viele.b, netz: m, felder: 2, n: f.n }; }
      pflFelder.push(e); } }
  }
  function loseStellen(W, innen) {
    const karte = W.karte || "aussen";
    for (const l of lose) { const q = l.q, e = q.eintrag || q; l.an = (e.karte || "aussen") === karte && !(e.wenn && typeof WELT !== "undefined" && WELT.sichtbar && !WELT.sichtbar(e)) && q.weg !== true; if (!l.an) continue;
      const y = q.y === undefined ? GEL.tritt(q.x, q.z) : q.y, s = q.s || 1; l.x = q.x; l.y = y; l.z = q.z; l.r = (l.netz.r || 1) * s + 0.5; M.eins(l.m); M.schiebe(l.m, q.x, y, q.z); M.drehY(l.m, q.dreh || 0); if (s !== 1) M.mass(l.m, s, s, s); }
    faehre = null; const fa = W.faehre; if (!innen && fa && typeof BAU !== "undefined") { const n = BAU.faehre ? (typeof BAU.faehre === "function" ? BAU.faehre() : BAU.faehre) : null, netz = n && (n.netz || n); if (netz && netz.va) { const m = faehre ? faehre.m : M.neu(); M.eins(m); M.schiebe(m, fa.x, fa.y === undefined ? W.wasser || 0 : fa.y, fa.z); M.drehY(m, fa.dreh || 0); faehre = { netz, m, x: fa.x, z: fa.z }; } }
  }
  function raumHolen(id) { if (raumCache[id] !== undefined) return raumCache[id]; let r = null; try { r = typeof BAU !== "undefined" && BAU.raum ? BAU.raum(id) : null; } catch (e) { console.warn("Raum " + id + ":", e.message); } return raumCache[id] = r && r.netz ? r : null; }

  // ---- Werte, die alle Programme mit Licht brauchen ----------------------------------------------------------------------------------------------------------------------------------------
  function lichtWerte(p, j, W, innen) {
    const u = p.u; HIM.setze(u, kam.auge, innen ? -99 : (W.wasser || 0), moorNebel, innen);
    gl.uniform3fv(u.uSonne, j.licht); gl.uniform3fv(u.uSonneF, innen ? NULL3 : j.lichtF); gl.uniform3fv(u.uAmbO, innen ? [0.035, 0.034, 0.04] : j.ambO); gl.uniform3fv(u.uAmbU, innen ? [0.02, 0.017, 0.015] : j.ambU);
    gl.uniform1i(u.uLN, lN); if (lN) { gl.uniform4fv(u.uL, lPos); gl.uniform3fv(u.uLF, lFar); } if (u.uFleckN) { gl.uniform1i(u.uFleckN, fleckN); if (fleckN) gl.uniform4fv(u.uFleck, fleck); }
    if (u.uWelt) gl.uniform4f(u.uWelt, 1 / 262, 1 / 222, innen ? -99 : (W.wasser || 0), innen ? 0 : j.regen);
    if (u.uSch) { const an = sch && sch.an && !innen; gl.uniform4f(u.uSch, sch ? 1 / sch.gr : 0, an ? sch.R * 2 / sch.gr * 1.6 : 0, an ? 1 : 0, 0); if (an) gl.uniformMatrix4fv(u.uSchVP, false, sch.vp); }
  }

  // ---- Ein Bild ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
  B.zeichne = function (W, dt, b, h) {
    if (!ok || !gl || gl.isContextLost()) return false; const jetzt = performance.now(); if (letztesBild) automatik(jetzt - letztesBild); letztesBild = jetzt;
    dt = Math.min(Math.max(dt || 0, 0), 0.1); zeit += dt; const t = zeit, g = B.guete, FX = G3.fx && G3.fx.tupfer ? G3.fx : null; G3.zaehler = 0; G3.dreiecke = 0;
    const pb = Math.max(2, Math.round(b)), ph = Math.max(2, Math.round(h)); if (cv.width !== pb || cv.height !== ph) { cv.width = pb; cv.height = ph; }
    const zb = Math.max(2, Math.round(pb * B.skala)), zh = Math.max(2, Math.round(ph * B.skala)); ziele(zb, zh); if (g === 0 && texGuete > 0 && B.einst === "sparsam") { texGuete = 0; G3.texturenBauen(256); }
    const karte = W.karte || "aussen", innen = karte !== "aussen", uhr = W.stand && W.stand.uhr !== undefined ? W.stand.uhr : 12, j = HIM.rechne(uhr, W.wetter, t), wasser = W.wasser || 0, seiten = pb / ph;
    // Kamera (mit Stoß)
    const k = W.kamera || {}, sp = W.spieler, ruck = W.ruck || 0, rx = (Math.random() - 0.5) * ruck * 0.25, ry = (Math.random() - 0.5) * ruck * 0.25;
    const auge = k.auge ? [k.auge[0] + rx, k.auge[1] + ry, k.auge[2]] : (sp ? [sp.x - Math.cos(sp.blick || 0) * 5, (sp.y || 0) + 2.6, sp.z - Math.sin(sp.blick || 0) * 5] : [78, 6, 110]), ziel = k.ziel ? [k.ziel[0] + rx, k.ziel[1] + ry, k.ziel[2]] : (sp ? [sp.x, (sp.y || 0) + 1.4, sp.z] : [78, 2, 90]);
    kameraSetzen(auge, ziel, seiten, k.fov || 0.9, innen ? 0.12 : 0.25, innen ? 120 : 1500);
    moorNebel = innen ? 0 : SW.naehere(moorNebel, G3.gelaende.nebelBei(auge[0], auge[2]), 1.5, dt || 1);
    // Sammeln
    figuren = []; lichter = []; nK = 0; listen(); if (FX) FX.neuesBild(t);
    loseStellen(W, innen); const raum = innen ? raumHolen(karte) : null;
    if (sp) figurDazu(sp, W, innen, true); for (const l of W.leute || []) figurDazu(l, W, innen); for (const l of W.gegner || []) figurDazu(l, W, innen); for (const l of W.tiere || []) figurDazu(l, W, innen);
    if (innen) { const rl = (raum && raum.lichter) || (typeof ORTE !== "undefined" && ORTE.RAEUME && ORTE.RAEUME[karte] && ORTE.RAEUME[karte].lichter) || []; weltLichter(W, rl, uhr, t, true, 60); }
    else if (typeof ORTE !== "undefined" && ORTE.LICHTER) weltLichter(W, ORTE.LICHTER, uhr, t, false, j.dunkel > 0.3 ? 420 : 60);
    lichterPacken(ziel[0], ziel[1], ziel[2]);
    fleckN = 0; if (g === 0 || innen) { figuren.sort((a, c) => a.d - c.d); for (const f of figuren) { if (fleckN >= 8 || !f.schatten) continue; fleck[fleckN * 4] = f.x; fleck[fleckN * 4 + 1] = f.y; fleck[fleckN * 4 + 2] = f.z; fleck[fleckN * 4 + 3] = 0.55; fleckN++; } }
    // Schatten
    const hell = j.lichtF[0] + j.lichtF[1] + j.lichtF[2]; if (g >= 1 && !innen && hell > 0.02) schattenRechnen(W, j, t); else if (sch) sch.an = false; if (g >= 1 && !sch) schattenZiel(g >= 2 ? 2048 : 1024);
    const nachSchatten = G3.zaehler;

    // Hauptbild
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo.f.f); gl.viewport(0, 0, zb, zh); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.depthFunc(gl.LEQUAL); gl.disable(gl.BLEND); gl.clearColor(0, 0, 0, 1); gl.clearDepth(1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    G3.binde(0, G3.tAlb, gl.TEXTURE_2D_ARRAY); G3.binde(1, G3.tNrm, gl.TEXTURE_2D_ARRAY); G3.binde(2, G3.tRausch); G3.binde(3, G3.gelaende.tHoehe); G3.binde(5, G3.gelaende.tNebel); if (sch) G3.binde(4, sch.bild.t);
    const windS = 0.25 + j.wind * 0.95, windX = Math.cos(0.3) * windS, windZ = Math.sin(0.3) * windS, nah = g === 0 ? 0 : (g === 1 ? 26 : 55);
    if (!innen) {
      const pg = prog("gel", VGEL, FGEL, g); gl.useProgram(pg.p); gl.uniformMatrix4fv(pg.u.uVP, false, VP); lichtWerte(pg, j, W, false); gl.uniform1f(pg.u.uNah, nah); if (pg.u.uWSch) gl.uniform4f(pg.u.uWSch, t * (0.0012 + 0.004 * j.wind), t * 0.0005, SW.stufe(0.15, 0.5, j.wolken) * (1 - SW.stufe(0.75, 1, j.wolken)) * 0.75, 0);
      gl.disable(gl.CULL_FACE); const netze = G3.gelaende.wahl(auge, sichtbar, g === 0 ? 0.7 : 1); for (const m of netze) G3.male(m); G3.male(G3.gelaende.fern); werte.gelaende = netze.length + 1;
    }
    // feste Netze, lose Dinge, Raum, Fähre
    const pf = prog("fest", VFEST, FFEST, g); gl.useProgram(pf.p); gl.uniformMatrix4fv(pf.u.uVP, false, VP); lichtWerte(pf, j, W, innen); gl.uniformMatrix4fv(pf.u.uM, false, EINS); gl.uniform4f(pf.u.uWind, innen ? 0 : windX, innen ? 0 : windZ, 0, t); gl.uniform1f(pf.u.uNah, g === 0 ? 0 : (g === 1 ? 22 : 40));
    gl.uniform1f(pf.u.uFenster, innen ? 1 : j.fenster); gl.uniform3fv(pf.u.uFensterF, innen ? [0.5 * j.tag + 0.02, 0.62 * j.tag + 0.03, 0.8 * j.tag + 0.05] : [1, 1, 1]); gl.uniform1f(pf.u.uInnen, innen ? 1 : 0);
    if (innen) { gl.enable(gl.CULL_FACE); if (raum) { G3.male(raum.netz); for (const l of raum.lose || []) if (l && l.netz) { const m = M.neu(); M.schiebe(m, l.x, l.y || 0, l.z); M.drehY(m, l.dreh || 0); gl.uniformMatrix4fv(pf.u.uM, false, m); G3.male(l.netz); } } }
    else { gl.enable(gl.CULL_FACE); for (const s of statisch) if (sichtbar(s.x0, s.y0 === undefined ? -5 : s.y0, s.z0, s.x1, s.y1 === undefined ? 30 : s.y1, s.z1)) G3.male(s.netz); }
    for (const l of lose) { if (!l.an) continue; const d = Math.hypot(l.x - auge[0], l.z - auge[2]); if (d > 60 + l.r * 25 || !kugelSichtbar(l.x, l.y, l.z, l.r * 1.8)) continue; gl.uniformMatrix4fv(pf.u.uM, false, l.m); G3.male(l.netz); }
    if (faehre) { gl.uniformMatrix4fv(pf.u.uM, false, faehre.m); G3.male(faehre.netz); }
    // Pflanzen
    if (!innen && pflFelder.length) {
      const pp = prog("pfl", VPFL, FPFL, g); gl.useProgram(pp.p); gl.uniformMatrix4fv(pp.u.uVP, false, VP); lichtWerte(pp, j, W, false); gl.uniform4f(pp.u.uWind, windX, windZ, 0, t); gl.uniform3fv(pp.u.uAuge, auge); gl.disable(gl.CULL_FACE);
      const menge = g === 0 ? 0.45 : (g === 1 ? 0.75 : 1); let art = null;
      for (const f of pflFelder) { const a = f.a, weit = a.weit || 80, dx = Math.max(f.x0 - auge[0], 0, auge[0] - f.x1), dz = Math.max(f.z0 - auge[2], 0, auge[2] - f.z1), d = Math.hypot(dx, dz); if (d > weit || !sichtbar(f.x0 - 3, f.y0 - 1, f.z0 - 3, f.x1 + 3, f.y1 + 1, f.z1 + 3)) continue;
        if (art !== a) { art = a; gl.uniform2f(pp.u.uWeit, weit * 0.72, weit); } const klein = weit < 150 ? menge * (1 - 0.6 * SW.stufe(weit * 0.35, weit, d)) : 1; G3.maleViele(f.fern && d > 42 ? f.fern : f.viele, Math.ceil(f.n * klein)); }
    }
    // Figuren (deckend)
    let geister = 0;
    if (figuren.length) { const pg = prog("fig", VFIG, FFIG, g); gl.useProgram(pg.p); gl.uniformMatrix4fv(pg.u.uVP, false, VP); lichtWerte(pg, j, W, innen); gl.enable(gl.CULL_FACE); gl.uniform1f(pg.u.uGeist, 0);
      for (const f of figuren) { if (f.geist > 0) { geister++; continue; } if (!kugelSichtbar(f.x, f.y + 1, f.z, 2.2)) continue; figurMalen(pg, f); } }
    // Himmel hinter allem
    if (!innen) { gl.disable(gl.CULL_FACE); gl.depthMask(false); HIM.zeichne(kam, wasser, moorNebel); gl.depthMask(true); }
    // Wasser
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); gl.disable(gl.CULL_FACE);
    if (!innen) { const pw = prog("was", VWAS, FWAS, g); gl.useProgram(pw.p); gl.uniformMatrix4fv(pw.u.uVP, false, VP); lichtWerte(pw, j, W, false); gl.uniform1f(pw.u.uH, wasser); gl.uniform4f(pw.u.uWas, j.regen, j.wind, t, 0); gl.uniform3fv(pw.u.uScheibe, j.amTag ? j.scheibeS : [j.scheibeM[0] * 0.22, j.scheibeM[1] * 0.22, j.scheibeM[2] * 0.22]); G3.male(wasserNetz); }
    // Geister: erst nur Tiefe, dann Farbe, damit Arme und Rumpf sich nicht gegenseitig durchscheinen
    if (geister) { const pg = prog("fig", VFIG, FFIG, g); gl.useProgram(pg.p); gl.enable(gl.CULL_FACE);
      for (const f of figuren) { if (!(f.geist > 0) || !kugelSichtbar(f.x, f.y + 1, f.z, 2.2)) continue; gl.uniform1f(pg.u.uGeist, f.geist); gl.depthMask(true); gl.colorMask(false, false, false, false); figurMalen(pg, f); gl.colorMask(true, true, true, true); gl.depthMask(false); gl.depthFunc(gl.EQUAL); figurMalen(pg, f); gl.depthFunc(gl.LEQUAL); } gl.disable(gl.CULL_FACE); }
    // Zeichen am Boden, Regen, Teilchen
    if (FX) { gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(-2, -2); if (FX.zeichneZeichen) FX.zeichneZeichen(VP); gl.disable(gl.POLYGON_OFFSET_FILL); }
    if (!innen && j.regen > 0.02) { const pr = prog("regen", VREG, FREG); gl.useProgram(pr.p); gl.uniformMatrix4fv(pr.u.uVP, false, VP); gl.uniform3fv(pr.u.uKam, auge); gl.uniform4f(pr.u.uReg, t, windX * 3.5, windZ * 3.5, 0.5 + 0.5 * j.regen); gl.uniform3f(pr.u.uFarbe, j.ambO[0] * 0.9 + 0.012, j.ambO[1] * 0.9 + 0.014, j.ambO[2] * 0.9 + 0.018);
      gl.bindVertexArray(G3.leerVA); const n = Math.round((g === 0 ? 500 : 1300) * j.regen); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n); G3.zaehler++; G3.dreiecke += n * 2; }
    if (FX) { if (FX.teileZeichnen) FX.teileZeichnen(); if (FX.zeichneRest) FX.zeichneRest(VP, kam.rechts, kam.hoch); }
    gl.depthMask(true); gl.disable(gl.BLEND);
    werte.aufrufe = G3.zaehler; werte.dreiecke = Math.round(G3.dreiecke); werte.schatten = nachSchatten; werte.figuren = figuren.length; werte.lichter = lichter.length; werte.guete = g; werte.skala = B.skala;
    ende(j, W, t, g, pb, ph); return true;
  };
  function figurMalen(pg, f) { gl.uniformMatrix4fv(pg.u.uK, false, f.kn.subarray(0, f.n * 16)); gl.uniform1f(pg.u.uDeck, f.deck); gl.uniform1f(pg.u.uHell, f.hell); gl.uniform3fv(pg.u.uRand, f.rand); gl.uniform3fv(pg.u.uTon, f.ton); G3.male(f.m.netz); }
  B.werte = () => werte;

  // ---- Nachbearbeitung: Leuchten, Farbstimmung der Tageszeit, Randabdunkelung, Korn; W.blende (schwarz) und W.entsaettigt --------------------------------------------------------------------------
  function ende(j, W, t, g, pb, ph) {
    gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); if (!fbo.f.direkt) { gl.bindFramebuffer(gl.READ_FRAMEBUFFER, fbo.f.f); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, fbo.r.f); gl.blitFramebuffer(0, 0, fbo.b, fbo.h, 0, 0, fbo.b, fbo.h, gl.COLOR_BUFFER_BIT, gl.NEAREST); gl.invalidateFramebuffer(gl.READ_FRAMEBUFFER, [gl.COLOR_ATTACHMENT0, gl.DEPTH_ATTACHMENT]); }
    gl.bindVertexArray(G3.leerVA); const voll = (p, ziel, setz) => { gl.bindFramebuffer(gl.FRAMEBUFFER, ziel ? ziel.f : null); gl.viewport(0, 0, ziel ? ziel.b : pb, ziel ? ziel.h : ph); gl.useProgram(p.p); setz(p.u); gl.drawArrays(gl.TRIANGLES, 0, 3); G3.zaehler++; };
    const leucht = g >= 1; if (leucht) {
      const pH = prog("hell", G3.VOLLBILD, FHELL), pU = prog("uns", G3.VOLLBILD, FUNS);
      voll(pH, fbo.h0, u => { G3.binde(0, fbo.r.t); gl.uniform2f(u.uE, 1 / fbo.b, 1 / fbo.h); gl.uniform1f(u.uGrenze, G3.hdr ? 0.9 : 0.65); });
      const un = (a, b, dx, dy) => voll(pU, b, u => { G3.binde(0, a.t); gl.uniform2f(u.uE, dx / a.b, dy / a.h); });
      un(fbo.h0, fbo.h1, 1, 0); un(fbo.h1, fbo.h0, 0, 1); un(fbo.h0, fbo.i0, 0.5, 0.5); un(fbo.i0, fbo.i1, 1.2, 0); un(fbo.i1, fbo.i0, 0, 1.2); if (g >= 2) { un(fbo.i0, fbo.i1, 2.2, 0); un(fbo.i1, fbo.i0, 0, 2.2); }
    }
    const innen = (W.karte || "aussen") !== "aussen";
    voll(prog("ende", G3.VOLLBILD, FENDE, g >= 2 && B.skala >= 0.99 ? 2 : 0), null, u => { G3.binde(0, fbo.r.t); G3.binde(1, leucht ? fbo.h0.t : fbo.r.t); G3.binde(2, leucht ? fbo.i0.t : fbo.r.t); gl.uniform1f(u.uT, t); gl.uniform1f(u.uDunkel, SW.klemme(W.blende || 0, 0, 1)); gl.uniform1f(u.uFarblos, SW.klemme(W.entsaettigt || 0, 0, 1));
      gl.uniform1f(u.uLeucht, leucht ? 1 : 0); gl.uniform1f(u.uBelicht, innen ? 1.25 : j.belichtung * 1.1); gl.uniform1f(u.uSaett, innen ? 1 : j.saett); gl.uniform2f(u.uE, 1 / fbo.b, 1 / fbo.h); gl.uniform3fv(u.uStich, innen ? [0.94, 0.95, 1.08] : j.stich); gl.uniform3fv(u.uTon, innen ? [1.03, 1, 0.95] : j.ton); });
  }
  return B;
})();
