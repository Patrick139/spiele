// gl_texturen.js — alle Oberflächen (Gras, Torf, Weg, Reet, Fachwerk, Feldstein ...) werden beim Start auf der Grafikkarte berechnet,
// nichts wird geladen. Je Lage zwei Bilder: Farbe + Rauheit, und Normale (xy) + Höhe. Eine Kachel = 2 x 2 m, alle Lagen schließen nahtlos an.
// Setzt gl_kern.js voraus. Schnittstelle: G3.LAGE (Nummern laut Bauplan), G3.texturenBauen(groesse = 512) -> G3.tAlb, G3.tNrm (Texturstapel),
// G3.rauschTextur() -> G3.tRausch (weiches Rauschen in vier Maßstäben, gegen sichtbare Wiederholung auf großen Flächen), G3.VOLLBILD.
"use strict";
(function () {
  G3.LAGE = { keine: 0, gras: 1, weg: 2, torf: 3, kies: 4, fels: 5, laub: 6, bretter: 7, balken: 8, lehmputz: 9, reet: 10, schindel: 11, feldstein: 12, quader: 13, dielen: 14, stoff: 15, rinde: 16, soden: 17, ziegel: 18, fell: 19 };
  const LAGEN = 20;
  // Stärke der Normalen je Lage (flache Stoffe schwach, Mauerwerk kräftig)
  const RELIEF = [1.5, 2.6, 3.2, 3.4, 4.6, 5, 3.4, 4.2, 3.2, 2.2, 4.4, 4.6, 5.2, 5, 3.6, 1.6, 4.6, 2.8, 5, 1.8];
  const FS = `
  in vec2 vT; layout(location=0) out vec4 oA; layout(location=1) out vec4 oN; uniform int uLage; uniform float uE,uRelief;
  float h1(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
  vec2 h2(vec2 p){ return vec2(h1(p),h1(p+17.3)); }
  float vn(vec2 p,vec2 n){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h1(mod(i,n)),h1(mod(i+vec2(1,0),n)),f.x),mix(h1(mod(i+vec2(0,1),n)),h1(mod(i+vec2(1,1),n)),f.x),f.y); }
  float fb(vec2 u,vec2 n){ float a=.5,s=0.; for(int i=0;i<5;i++){ s+=a*vn(u*n+float(i)*3.7,n); n*=2.; a*=.5; } return s; }
  float fb(vec2 u,float n){ return fb(u,vec2(n)); }
  // Voronoi: x = Abstand zum Rand, y = Zufall der Zelle, z = Abstand zur Mitte
  vec3 vo(vec2 u,float n,float un){ vec2 p=u*n,i=floor(p),f=fract(p); vec2 bz,bc; float d=9.; for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ vec2 g=vec2(x,y),c=mod(i+g,n),o=.5+un*(h2(c)-.5),r=g+o-f; float q=dot(r,r); if(q<d){d=q;bz=r;bc=c;} }
    float e=9.; for(int y=-2;y<=2;y++)for(int x=-2;x<=2;x++){ vec2 g=vec2(x,y),c=mod(i+g,n),o=.5+un*(h2(c)-.5),r=g+o-f; vec2 dd=r-bz; if(dot(dd,dd)>1e-4) e=min(e,dot(.5*(bz+r),normalize(dd))); } return vec3(e,h1(bc+3.1),sqrt(d)); }
  // Mauerverband: n = Steine x Reihen; Rückgabe x = Randabstand (in Reihenhöhen), y,z = Zufall
  vec3 mau(vec2 u,vec2 n,float un){ vec2 p=u*n; float r=floor(p.y); p.x+=mod(r,2.)*.5+un*(h1(vec2(r,7.))-.5); vec2 f=fract(p),k=vec2(floor(mod(p.x,n.x)),mod(r,n.y));
    vec2 e=min(f,1.-f)*vec2(n.y/n.x,1.); float q=min(e.x,e.y); vec2 z=max(vec2(.13)-e,0.); q=min(q,.13-length(z)+min(q,.0)); return vec3(q,h1(k),h1(k+9.)); }
  float riss(vec2 u,float n,float s){ vec3 v=vo(u+.02*vec2(fb(u,8.),fb(u+.5,8.)),n,1.); return smoothstep(s,0.,v.x)*step(.55,v.y); }
  // Halme und Fasern: in jeder Zelle ein kurzer Strich; x = Höhe (0 = keiner), y = Zufall des Halms, z = Lage längs (0 Fuß .. 1 Spitze)
  vec3 hl(vec2 u,float n,float len,float br,float sd,float richt,float streu){ vec2 p=u*n,i=floor(p); vec3 b=vec3(0); for(int y=-2;y<=2;y++)for(int x=-2;x<=2;x++){ vec2 c=i+vec2(x,y),cm=mod(c,n)+sd; float w=richt+(h1(cm+5.7)-.5)*streu; vec2 a=c+h2(cm),d=vec2(cos(w),sin(w))*len*(.45+.75*h1(cm+1.3)),q=p-a; float t=clamp(dot(q,d)/dot(d,d),0.,1.),e=length(q-d*t),k=smoothstep(br*(1.-.8*t),br*(1.-.8*t)*.25,e),h=k*(.3+.7*t); if(h>b.x) b=vec3(h,h1(cm+9.1),t); } return b; }
  // Höhe und Farbe je Lage: .xyz = Farbe (linear), .w = Höhe 0..1; rau = Rauheit
  vec4 lage(vec2 u,out float rau){ float f1=fb(u,4.),f2=fb(u+.37,16.),f3=fb(u+.71,64.); rau=.9;
    if(uLage==1){ // Gras: drei Schichten Halme über dunklem Grund, einzelne trockene
      vec3 a=hl(u,24.,1.7,.17,1.,0.,6.3),b=hl(u+.31,36.,1.5,.17,2.,0.,6.3),c=hl(u+.67,52.,1.4,.18,3.,0.,6.3); vec3 col=mix(vec3(.018,.024,.01),vec3(.04,.046,.02),f2); float h=.12*f3;
      vec3 gc=mix(vec3(.032,.05,.017),vec3(.062,.088,.028),c.y),gb=mix(vec3(.04,.062,.02),vec3(.078,.105,.032),b.y),ga=mix(vec3(.05,.074,.022),vec3(.098,.122,.036),a.y);
      gb=mix(gb,vec3(.15,.13,.06),step(.86,b.y)); ga=mix(ga,vec3(.17,.15,.07),step(.82,a.y)*.9); ga=mix(ga,vec3(.075,.1,.05),step(a.y,.1));
      if(c.x*.5>h){ h=c.x*.5; col=gc*(.5+.7*c.z); } if(b.x*.75>h){ h=b.x*.75; col=gb*(.5+.75*b.z); } if(a.x>h+.04){ h=a.x; col=ga*(.5+.8*a.z); }
      col*=.8+.4*f1; rau=.92; return vec4(col,h); }
    if(uLage==2){ // Weg: festgetretene Erde, eingedrückte Steinchen, feine Risse
      vec3 v=vo(u+.01*f1,34.,.9),w=vo(u+.4,17.,.7); float s=step(.82,v.y)*smoothstep(.1,.3,v.x),s2=step(.9,w.y)*smoothstep(.16,.34,w.x),r=riss(u+.2,7.,.02)*.4;
      vec3 c=mix(vec3(.105,.078,.05),vec3(.19,.15,.1),f2*.7+f1*.3)*(.6+.6*f3); c=mix(c,mix(vec3(.16,.15,.13),vec3(.27,.25,.21),v.y*3.-2.4)*(.6+.5*f3),s*.8); c=mix(c,vec3(.17,.16,.145)*(.6+.5*f2),s2*.8); c*=1.-.45*r;
      c=mix(c,c*vec3(.62,.6,.58),smoothstep(.5,.66,fb(u+.9,8.))*.6); rau=mix(.96,.8,max(s,s2)); return vec4(c,.3*f1+.2*f3+.25*s+.38*s2-.2*r); }
    if(uLage==3){ // Torf: fast schwarz, faserig, in Schollen gerissen, in den Mulden nass
      vec3 v=vo(u+.05*vec2(f1,f2)+.012*vec2(f3,fb(u+.2,32.)),6.,1.),a=hl(u,40.,2.2,.1,4.,0.,6.3),b=hl(u+.5,64.,1.8,.1,5.,1.,6.3); float k=mix(1.,smoothstep(.0,.035,v.x),step(.3,v.y)*.8),nass=smoothstep(.56,.42,f1*.6+f2*.4);
      vec3 c=mix(vec3(.022,.016,.012),vec3(.05,.035,.024),f2)*(.6+.7*f3); c=mix(c,vec3(.085,.058,.036)*(.6+.6*a.y),a.x*.55); c=mix(c,vec3(.1,.075,.045),b.x*.35*step(.5,b.y)); c*=mix(.35,1.,k); c=mix(c,c*.55,nass*.7);
      rau=mix(.94,.3,nass*.85); return vec4(c,k*(.45+.2*v.y)+.14*f2+.12*a.x+.1*f3-.25*nass); }
    if(uLage==4){ // Kies: große und kleine Flusskiesel
      vec3 v=vo(u,11.,.85),w=vo(u+.37,27.,.9); float kg=smoothstep(.0,.16,v.x)*step(.3,v.y),hg=kg*sqrt(clamp(v.x*2.2,0.,1.)),kk=smoothstep(.0,.2,w.x),hk=kk*sqrt(clamp(w.x*2.,0.,1.))*.5;
      vec3 cg=v.y<.5?mix(vec3(.15,.145,.14),vec3(.27,.265,.25),v.y*2.):(v.y<.75?mix(vec3(.2,.16,.115),vec3(.29,.25,.19),v.y*4.-2.):(v.y<.92?vec3(.31,.3,.28):vec3(.17,.125,.1)));
      vec3 ck=mix(vec3(.11,.105,.1),vec3(.26,.24,.2),w.y); vec3 c=hg>hk?cg*(.62+.5*f3+.25*f2)*mix(.5,1.,kg):ck*(.6+.6*f3)*mix(.32,1.,kk); rau=hg>hk?.55+.3*f2:.85; return vec4(c,max(hg,hk)*.85+.1*f3); }
    if(uLage==5){ // Fels: geschichtet, mit Klüften und Flechten
      float s=fb(vec2(u.x,u.y)+.05*f1,vec2(3.,14.)); vec3 v=vo(u+.09*vec2(f1,fb(u+.4,4.))+.02*vec2(f2,f3),3.,1.); float kl=mix(1.,smoothstep(.0,.03,v.x),step(.45,v.y)),fl=smoothstep(.6,.7,fb(u+.23,12.))*smoothstep(.45,.6,f3);
      vec3 c=mix(vec3(.085,.08,.078),vec3(.2,.19,.175),s)*(.5+.7*f2+.3*f3); c=mix(c,vec3(.2,.16,.11),smoothstep(.55,.75,f1)*.4); c*=mix(.3,1.,kl); c=mix(c,vec3(.27,.26,.17),fl*.6); rau=.9; return vec4(c,kl*(.3+.5*s)+.25*f2+.1*f3); }
    if(uLage==6){ // Waldboden: braunes Laub, Zweige, etwas Moos
      vec3 v=vo(u+.02*vec2(f2,f1),15.,1.),w=vo(u+.55+.02*f2,23.,1.),z=hl(u,9.,1.9,.05,7.,0.,6.3); float k=smoothstep(.0,.1,v.x),k2=smoothstep(.0,.1,w.x),mo=smoothstep(.6,.72,f1)*.8;
      vec3 a=v.y<.7?mix(vec3(.075,.045,.022),vec3(.135,.085,.04),v.y*1.4):(v.y<.92?vec3(.04,.028,.018):vec3(.16,.12,.05)); vec3 b=mix(vec3(.06,.036,.018),vec3(.13,.082,.036),w.y);
      float top=step(.35,v.y); vec3 c=mix(b*mix(.4,1.,k2),a*mix(.35,1.,k),top)*(.6+.6*f3+.3*f2); float h=mix(k2*.4,.35+k*.4,top); c=mix(c,vec3(.03,.04,.016)*(.6+.8*f3),mo*(1.-top*.75)*.7); c=mix(c,vec3(.045,.032,.022),z.x*.9); h=max(h,z.x*.9); rau=.93; return vec4(c,h+.1*f3); }
    if(uLage==7){ // Wandbretter, senkrecht, verwittert
      float n=8.; float b=floor(u.x*n),x=fract(u.x*n),z=h1(vec2(b,2.)); float ma=fb(vec2(u.x*3.+z,u.y+z),vec2(8.,2.)),fa=fb(vec2(u.x,u.y)+z,vec2(64.,4.)); float k=smoothstep(0.,.06,min(x,1.-x));
      vec2 ap=vec2(x-.5,fract(u.y*2.+z)-.5+.2*sin(z*40.))*vec2(1.,3.); float ast=step(.7,z)*smoothstep(.2,.05,length(ap));
      vec3 c=mix(vec3(.1,.078,.056),vec3(.215,.175,.13),z*.55+.45*ma); c=mix(c,vec3(.2,.2,.19),smoothstep(.45,.7,ma)*.35)*(.5+.6*fa+.25*f3); c=mix(c,vec3(.04,.028,.02),ast); c*=mix(.16,1.,k); rau=.86; return vec4(c,k*(.66+.14*z)+.2*fa-.2*ast); }
    if(uLage==8){ // Balken: dunkles, altes Bauholz mit Schwundrissen
      float fa=fb(u,vec2(48.,3.)),ma=fb(u+.3,vec2(6.,2.)),sx=u.x*9.+.25*fb(u+.61,vec2(3.,2.)),ri=smoothstep(.045,.0,abs(fract(sx)-.5))*smoothstep(.45,.62,fb(vec2(floor(sx)/9.,u.y)+.17,vec2(9.,3.)));
      vec3 c=mix(vec3(.034,.024,.017),vec3(.092,.064,.04),ma*.6+fa*.4)*(.6+.55*f3+.3*f2); c=mix(c,vec3(.11,.1,.085),smoothstep(.6,.8,f1)*.3); c*=1.-.75*ri; rau=.8; return vec4(c,.5+.3*fa+.12*f3-.45*ri); }
    if(uLage==9){ // Lehmputz: gekalkt, fleckig, Risse, unten und in Rinnen dunkler
      float r=riss(u,3.,.01)*step(.5,f1+.2),ab=smoothstep(.66,.74,fb(u+.9,7.)+.2*f2),rin=fb(u+.21,vec2(24.,2.)),st=hl(u,30.,1.4,.07,8.,0.,6.3).x;
      vec3 c=vec3(.5,.455,.365)*(.6+.32*f1+.28*f2+.12*f3); c=mix(c,c*vec3(.62,.58,.5),smoothstep(.5,.75,rin)*.5); c=mix(c,vec3(.25,.19,.115)*(.6+.6*f2),ab*.8); c=mix(c,c*vec3(1.08,1.,.82),st*.3*ab); c*=1.-.65*r; rau=.97; return vec4(c,.55+.2*f2+.1*f3-.3*r-.22*ab+.1*st*ab); }
    if(uLage==10){ // Reet: Lagen von Halmen, unten die dicken Enden, grau verwittert, Moos
      float la=4.,v=u.y*la+.1*fb(u,vec2(48.,1.)),f=fract(v),rw=floor(v); vec3 a=hl(u,56.,5.,.2,9.,1.5708,.22),b=hl(u+.4,80.,4.,.2,10.,1.5708,.3); float s=max(a.x,b.x*.8),z=a.x>b.x*.8?a.y:b.y;
      float st=fb(vec2(u.x,rw/la),vec2(96.,la)),stufe=smoothstep(0.,.07,f),unter=smoothstep(.72,1.,f);
      vec3 c=mix(vec3(.085,.07,.048),vec3(.2,.158,.092),z)*(.42+.75*s); c=mix(c,vec3(.26,.2,.105),step(.8,z)*.5*s); c=mix(c,c*vec3(.75,.8,.84),smoothstep(.4,.7,f1)*.55); c=mix(c,vec3(.045,.052,.024)*(.6+.8*f3),smoothstep(.64,.78,fb(u+.5,6.))*.5);
      c*=mix(.55,1.,stufe)*(1.-.4*unter)*(.7+.5*st); rau=.95; return vec4(c,(1.-.62*f)*(.55+.45*s)*stufe+.08*f3); }
    if(uLage==11){ // Schindeln: Holz, silbrig verwittert; jede liegt unten auf der Reihe darunter
      vec2 n=vec2(10.,6.); vec2 p=u*n; float r=floor(p.y); p.x+=mod(r,2.)*.5+.25*h1(vec2(r,3.)); vec2 f=fract(p),k=vec2(floor(mod(p.x,n.x)),r); float z=h1(k),e=min(f.x,1.-f.x),q=smoothstep(0.,.07,e),fa=fb(u+z,vec2(80.,4.));
      float unten=smoothstep(0.,.1,f.y+.04*(h1(k+4.)-.5)),unter=smoothstep(.7,1.,f.y); vec3 c=mix(vec3(.085,.068,.052),vec3(.19,.17,.145),z)*(.5+.6*fa+.3*f2); c=mix(c,vec3(.05,.065,.03),smoothstep(.58,.74,f1)*.5); c*=mix(.25,1.,q)*mix(.4,1.,unten)*(1.-.55*unter);
      rau=.9; return vec4(c,q*unten*(.9-.6*f.y+.1*z)+.12*fa); }
    if(uLage==12){ // Feldstein: runde Findlinge in Lehmmörtel
      vec3 v=vo(u+.012*vec2(f1,f2),5.,.8); float k=smoothstep(.03,.16,v.x),h=k*sqrt(clamp(v.x*2.4,0.,1.)); vec3 c=v.y<.5?mix(vec3(.1,.1,.1),vec3(.2,.195,.185),v.y*2.):(v.y<.72?mix(vec3(.14,.115,.095),vec3(.2,.165,.135),v.y*4.5-2.25):(v.y<.9?vec3(.19,.17,.135):vec3(.065,.066,.07)));
      float sp=step(.62,h1(floor(u*256.))); c*=(.55+.5*f2+.3*f3)*(.85+.3*sp); c=mix(c,vec3(.2,.2,.12),smoothstep(.62,.72,fb(u+.33,14.))*.45*k); c=mix(vec3(.1,.085,.062)*(.6+.7*f3),c,k); rau=mix(.97,.7,k); return vec4(c,h*(.7+.25*v.y)+.12*f3); }
    if(uLage==13){ // Quader: behauene Steine des Zollturms, Moos und Wasserläufe
      vec3 m=mau(u+.004*vec2(fb(u,12.),fb(u+.4,12.)),vec2(4.,8.),.4); float k=smoothstep(.01,.12,m.x),r=riss(u,2.,.02),lauf=smoothstep(.5,.8,fb(u+.6,vec2(20.,2.)));
      vec3 c=mix(vec3(.15,.14,.125),vec3(.28,.265,.23),m.z)*(.5+.6*f2+.35*f3); c=mix(c,c*vec3(.55,.6,.5),lauf*.5); c=mix(c,vec3(.05,.065,.03)*(.7+.6*f3),smoothstep(.6,.76,f1)*.45); c*=mix(.28,1.,k)*(1.-.5*r); rau=.9; return vec4(c,k*(.55+.3*m.y)+.2*f2*k+.1*f3-.3*r); }
    if(uLage==14){ // Dielen: längs x, abgetreten, Fugen und Nägel
      float n=8.; float b=floor(u.y*n),y=fract(u.y*n),z=h1(vec2(b,5.)); float lx=fract(u.x*2.+z),st=smoothstep(0.,.006,min(lx,1.-lx)),fa=fb(vec2(u.x,u.y)+z,vec2(4.,64.)),ma=fb(vec2(u.x+z,u.y*3.+z),vec2(2.,8.)); float k=smoothstep(0.,.05,min(y,1.-y))*st;
      vec2 np=vec2((min(lx,1.-lx)-.03)*4.,abs(y-.5)-.28); float nag=smoothstep(.07,.03,length(np));
      vec3 c=mix(vec3(.11,.068,.036),vec3(.215,.14,.075),z*.5+.5*ma)*(.55+.55*fa+.25*f3); c=mix(c,c*.6,smoothstep(.5,.72,f1)*.6); c=mix(c,vec3(.03,.028,.027),nag); c*=mix(.2,1.,k); rau=mix(.9,.62+.25*f2,k); return vec4(c,k*(.7+.1*z)+.16*fa-.1*nag); }
    if(uLage==15){ // Stoff: grobes Leinen, hell (die Farbe kommt von der Ecke)
      float we=.5+.25*(sin(u.x*402.12)+sin(u.y*402.12)); vec3 c=vec3(.7+.18*we+.25*(f2-.5)+.25*(f1-.5)); rau=.96; return vec4(c,.5*we+.3*f2); }
    if(uLage==16){ // Rinde: senkrechte Furchen, grau, Flechten
      float a=fb(u+.03*f2,vec2(14.,3.)),b=fb(u+.5,vec2(40.,6.)); float fu=abs(a*2.-1.),g=smoothstep(.0,.3,fu),fl=smoothstep(.62,.72,fb(u+.8,7.));
      vec3 c=mix(vec3(.05,.042,.034),vec3(.145,.125,.1),g*.7+b*.3)*(.6+.6*f3); c=mix(c,vec3(.17,.19,.14),fl*.5*g); rau=.93; return vec4(c,g*.7+.25*b+.05*f3); }
    if(uLage==17){ // Soden: Grasdach, länger, gelber, mit Moos und Erde
      vec3 a=hl(u,20.,2.2,.15,11.,1.2,2.4),b=hl(u+.31,30.,1.9,.16,12.,1.8,2.4),c=hl(u+.67,46.,1.4,.18,13.,0.,6.3); vec3 col=mix(vec3(.03,.024,.014),vec3(.05,.05,.02),f2); float h=.14*f3,mo=smoothstep(.55,.7,f1);
      vec3 gc=mix(vec3(.035,.05,.016),vec3(.06,.075,.022),c.y),gb=mix(vec3(.055,.07,.022),vec3(.12,.115,.04),b.y),ga=mix(vec3(.07,.08,.026),vec3(.16,.14,.055),a.y);
      if(c.x*.5>h){ h=c.x*.5; col=mix(gc,vec3(.045,.07,.02),mo)*(.5+.7*c.z); } if(b.x*.75>h){ h=b.x*.75; col=gb*(.5+.75*b.z); } if(a.x>h+.04){ h=a.x; col=ga*(.5+.8*a.z); } col*=.8+.4*f1; rau=.93; return vec4(col,h); }
    if(uLage==18){ // Ziegel: handgestrichen, rußig
      vec3 m=mau(u+.004*vec2(fb(u,24.),fb(u+.4,24.)),vec2(8.,16.),.2); float k=smoothstep(.02,.16,m.x); vec3 c=mix(vec3(.16,.07,.05),vec3(.27,.125,.085),m.y)*(.45+.6*f2+.45*f3); c=mix(c,vec3(.05,.04,.038),smoothstep(.5,.78,f1)*.75); c=mix(vec3(.13,.115,.095)*(.5+f3),c,k); rau=.92; return vec4(c,k*(.6+.25*m.z)+.14*f3); }
    if(uLage==19){ // Fell: kurze Strähnen nach unten, hell (die Farbe kommt von der Ecke)
      vec3 a=hl(u,40.,2.4,.2,14.,-1.5708,.7),b=hl(u+.45,64.,2.,.2,15.,-1.5708,.9); float s=max(a.x,b.x*.8),z=a.x>b.x*.8?a.y:b.y; vec3 c=vec3(.42+.38*z)*(.45+.75*s)*(.8+.4*f1); rau=.8; return vec4(c,s*.8+.1*f3); }
    rau=.8; return vec4(vec3(.85+.3*(f2-.5)),.5+.2*f3); }
  void main(){ float r,q; vec4 a=lage(vT,r); float hx=lage(fract(vT+vec2(uE,0)),q).w,hy=lage(fract(vT+vec2(0,uE)),q).w;
    vec2 n=vec2(a.w-hx,a.w-hy)*uRelief*(512.*uE); vec3 nn=normalize(vec3(n,.3)); oA=vec4(sqrt(clamp(a.rgb,0.,1.)),r); oN=vec4(nn.xy*.5+.5,clamp(a.w,0.,1.),1.); }`;
  G3.VOLLBILD = "out vec2 vT; void main(){ vT=vec2(gl_VertexID&1,gl_VertexID>>1)*2.; gl_Position=vec4(vT*2.-1.,0,1); }";

  G3.texturenBauen = function (groesse) {
    const gl = G3.gl, G = groesse || 512, p = G3.programm(G3.VOLLBILD, FS, "texturen"), stufen = Math.log2(G) + 1, arr = [];
    for (const alt of [G3.tAlb, G3.tNrm]) if (alt) gl.deleteTexture(alt);
    for (let i = 0; i < 2; i++) {
      const t = gl.createTexture(); arr.push(t); gl.bindTexture(gl.TEXTURE_2D_ARRAY, t);
      gl.texStorage3D(gl.TEXTURE_2D_ARRAY, stufen, gl.RGBA8, G, G, LAGEN);
    }
    const fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.viewport(0, 0, G, G); gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); gl.depthMask(false);
    gl.useProgram(p.p); gl.bindVertexArray(G3.leerVA || (G3.leerVA = gl.createVertexArray())); gl.uniform1f(p.u.uE, 1 / G);
    for (let l = 0; l < LAGEN; l++) {
      gl.framebufferTextureLayer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, arr[0], 0, l); gl.framebufferTextureLayer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT1, arr[1], 0, l);
      gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]); gl.uniform1i(p.u.uLage, l); gl.uniform1f(p.u.uRelief, RELIEF[l]); gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    gl.drawBuffers([gl.COLOR_ATTACHMENT0]); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.deleteFramebuffer(fb); gl.deleteProgram(p.p); gl.depthMask(true);
    for (const t of arr) {
      gl.bindTexture(gl.TEXTURE_2D_ARRAY, t); gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
      gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      if (G3.aniso) gl.texParameterf(gl.TEXTURE_2D_ARRAY, G3.aniso.TEXTURE_MAX_ANISOTROPY_EXT, G >= 512 ? 4 : 2);
    }
    G3.tAlb = arr[0]; G3.tNrm = arr[1]; G3.texGroesse = G;
  };

  // ---- Weiches Rauschen als Bild (256², nahtlos): r = grob, g = mittel, b = fein, a = Wolken aus mehreren Stufen -------------------------------
  G3.rauschTextur = function () {
    if (G3.tRausch) return G3.tRausch; const gl = G3.gl, N = 256, d = new Uint8Array(N * N * 4);
    const gitter = (n, saat) => { const g = new Float32Array(n * n); for (let i = 0; i < n * n; i++) g[i] = SW.rausch(i % n, (i / n) | 0, saat); return g; };
    const lies = (g, n, x, z) => { const i = Math.floor(x), j = Math.floor(z), u = SW.weich(x - i), v = SW.weich(z - j), a = (i % n + n) % n, b = (a + 1) % n, c = (j % n + n) % n, e = (c + 1) % n; return (g[c * n + a] * (1 - u) + g[c * n + b] * u) * (1 - v) + (g[e * n + a] * (1 - u) + g[e * n + b] * u) * v; };
    const G = [4, 8, 16, 32, 64, 128].map((n, k) => gitter(n, 40 + k)), H = [8, 16, 32, 64].map((n, k) => gitter(n, 60 + k));
    for (let z = 0; z < N; z++) for (let x = 0; x < N; x++) {
      const o = (z * N + x) * 4, f = k => lies(G[k], 4 << k, x / N * (4 << k), z / N * (4 << k)), h = k => lies(H[k], 8 << k, x / N * (8 << k), z / N * (8 << k));
      d[o] = 255 * (f(0) * 0.55 + f(1) * 0.3 + f(2) * 0.15); d[o + 1] = 255 * (h(0) * 0.5 + h(1) * 0.3 + h(2) * 0.2); d[o + 2] = 255 * (f(3) * 0.45 + f(4) * 0.33 + f(5) * 0.22);
      d[o + 3] = 255 * Math.min(1, f(0) * 0.42 + f(1) * 0.26 + f(2) * 0.16 + f(3) * 0.09 + f(4) * 0.05 + f(5) * 0.03);
    }
    const t = G3.tRausch = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, N, N, 0, gl.RGBA, gl.UNSIGNED_BYTE, d); gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
    return t;
  };
})();
