// gl_himmel.js — Sonne, Mond, Himmel und Lichtstimmung nach Uhrzeit und Wetter. Setzt kern.js, gl_kern.js und gl_texturen.js voraus.
// HIM.rechne(uhr, wetter, t) -> HIM.jetzt: Richtungen (sonne, mond, licht = Hauptlicht für Schatten), Farben (lichtF, ambO, ambU, himO, himU, himS,
// dunstF, dunstS, wolkF, wolkS), Dunst (dichteA, kA, dichteB, kB), tag/dunkel/fenster 0..1, Farbstimmung (stich, ton, saett, belichtung).
// HIM.GLSL: gemeinsame Formeln für alle Programme (himmel(), wolken(), dunst()); HIM.setze(u, kamera, wasser, moorNebel) füllt deren Werte.
// HIM.start() baut das Himmelsprogramm, HIM.zeichne(kam) malt den Himmel hinter alles (Tiefe = fern).
"use strict";
var HIM = (function () {
  const H = { jetzt: null }, { stufe, misch, klemme } = SW;
  const mix3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t], mal = (a, s) => [a[0] * s, a[1] * s, a[2] * s], plus = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  const grau = c => c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11;

  // ---- Bahnen: Sonne geht 5:30 im Osten auf, steht mittags im Süden, geht 20:30 im Westen unter; der Mond läuft nachts versetzt ----------------
  function bahn(a, hoch, dreh) { const c = Math.cos(a), s = Math.sin(a), y = s * Math.sin(hoch), z = s * Math.cos(hoch), cd = Math.cos(dreh), sd = Math.sin(dreh); return [c * cd - z * sd, y, c * sd + z * cd]; }
  H.sonneBei = function (uhr) { uhr = ((uhr % 24) + 24) % 24; const a = uhr >= 5.5 && uhr <= 20.5 ? Math.PI * (uhr - 5.5) / 15 : Math.PI + Math.PI * (((uhr - 20.5) + 24) % 24) / 9; return bahn(a, 0.9, 0.12); };
  H.mondBei = function (uhr) { const n = (((uhr - 19.6) % 24) + 24) % 24, a = n <= 10.4 ? Math.PI * n / 10.4 : Math.PI + Math.PI * (n - 10.4) / 13.6; return bahn(a, 0.72, 0.5); };

  // ---- Stimmung --------------------------------------------------------------------------------------------------------------------------------
  H.rechne = function (uhr, wetter, t) {
    const w = wetter || {}, nebel = klemme(w.nebel || 0, 0, 1), regen = klemme(w.regen || 0, 0, 1), wind = klemme(w.wind === undefined ? 0.3 : w.wind, 0, 1), wolken = klemme(Math.max(w.wolken === undefined ? 0.35 : w.wolken, regen * 0.9, nebel * 0.5), 0, 1);
    const sonne = H.sonneBei(uhr), mond = H.mondBei(uhr), e = sonne[1];
    const tag = stufe(-0.09, 0.22, e), hoch = stufe(0.05, 0.5, e), gold = Math.exp(-(((e - 0.06) / 0.2) ** 2)) * stufe(-0.2, -0.02, e + 0.12), nacht = 1 - stufe(-0.2, -0.03, e), bedeckt = stufe(0.4, 0.95, wolken), trueb = Math.max(bedeckt, nebel * 0.8);
    // Himmel: oben, am Horizont, Schein zur Sonne hin
    let himO = mix3([0.0028, 0.005, 0.014], mix3([0.035, 0.065, 0.19], [0.075, 0.2, 0.5], hoch), tag), himU = mix3([0.008, 0.013, 0.028], mix3([0.3, 0.27, 0.32], [0.4, 0.55, 0.74], hoch), tag);
    let himS = mal(mix3([1.25, 0.42, 0.1], [1.0, 0.62, 0.3], stufe(0, 0.25, e)), gold * 1.15 * (1 - trueb * 0.75));
    const decke = mix3([0.006, 0.009, 0.016], mix3([0.17, 0.165, 0.18], [0.33, 0.36, 0.41], hoch), tag);                            // Farbe eines geschlossenen Himmels
    himO = mix3(himO, mal(decke, 0.8), trueb * 0.9); himU = mix3(himU, decke, trueb * 0.9);
    // Hauptlicht: Sonne, in der Dämmerung keins, nachts der Mond
    const sStark = stufe(-0.035, 0.1, e) * (1 - bedeckt * 0.88) * (1 - nebel * 0.6), mStark = stufe(0.0, 0.14, mond[1]) * nacht * (1 - bedeckt * 0.8) * (1 - nebel * 0.5);
    const sonneF = mal(mix3([1.0, 0.36, 0.1], [1.0, 0.94, 0.82], stufe(0.0, 0.42, e)), 3.1 * sStark * (0.55 + 0.45 * stufe(0, 0.3, e))), mondF = mal([0.34, 0.5, 0.95], 0.5 * mStark);
    const amTag = sStark > 0.002 || e > -0.03, quelle = amTag ? sonne : mond; let lichtF = amTag ? sonneF : mondF;
    const flach = Math.max(quelle[1], 0.17), ql = Math.hypot(quelle[0], quelle[2]) || 1, fl = Math.sqrt(1 - flach * flach), licht = [quelle[0] / ql * fl, flach, quelle[2] / ql * fl];                       // für Schatten nie flacher als 10°
    // Umgebungslicht von oben (Himmel) und von unten (Boden)
    let ambO = mix3([0.02, 0.031, 0.066], mix3([0.16, 0.17, 0.27], [0.3, 0.4, 0.58], hoch), tag), ambU = mix3([0.008, 0.011, 0.02], mix3([0.075, 0.06, 0.055], [0.17, 0.155, 0.12], hoch), tag);
    ambO = plus(ambO, mal(himS, 0.1)); const hell = 0.75 + 0.5 * trueb * tag;
    ambO = mal(mix3(ambO, mal([1, 1.02, 1.06], grau(ambO)), trueb * 0.7), hell); ambU = mal(mix3(ambU, mal([1, 1, 1], grau(ambU)), trueb * 0.6), hell);
    // Dunst: eine dünne hohe Schicht (Flussland) und Bodennebel (Moor, Fluss; nachts und am Morgen von selbst)
    const frueh = Math.exp(-(((uhr - 6.2) / 1.6) ** 2)), nachtNebel = Math.max(nacht * 0.55, frueh * 0.75) * (1 - wind * 0.6);
    const dichteA = 0.0026 + 0.002 * gold + 0.03 * nebel * nebel + 0.008 * nebel + 0.005 * regen + 0.0012 * wolken, kA = misch(0.035, 0.012, nebel);
    const dichteB = 0.012 + 0.05 * nachtNebel + 0.17 * nebel, kB = misch(0.75, 0.22, Math.max(nebel, nachtNebel * 0.4));
    let dunstF = mix3(mix3(himU, himO, 0.22), mal(ambO, 1.15), 0.35); dunstF = plus(dunstF, mal(mondF, 0.06));
    const dunstS = plus(dunstF, plus(mal(himS, 0.85), mal(sonneF, 0.13 * (1 - trueb))));
    // Wolken: beleuchtete Seite, Schattenseite
    const wolkF = plus(plus(mal(ambO, 1.5), mal(sonneF, 0.5)), plus(mal(himS, 1.3), mal(mondF, 0.5))), wolkS = mix3(mal(himU, 0.55), mal(decke, 0.7), 0.5 + 0.5 * trueb);
    // Farbstimmung der Nachbearbeitung
    const stich = mix3([0.8, 0.93, 1.22], mix3([0.86, 0.93, 1.14], [0.96, 0.98, 1.05], hoch), tag), ton = mix3([0.92, 0.98, 1.1], mix3([1.06, 0.99, 0.9], [1, 1, 1], hoch), tag);
    const dunkel = 1 - stufe(-0.12, 0.1, e), fenster = dunkel * (1 - stufe(22.6, 23.4, uhr)) * (uhr < 5 ? 0 : (uhr < 12 ? stufe(5, 5.6, uhr) : 1));
    return H.jetzt = { uhr, t: t || 0, sonne, mond, licht, lichtF, sonneF, mondF, amTag, glut: amTag ? sonne : mond, ambO, ambU, himO, himU, himS, dunstF, dunstS, wolkF, wolkS, dichteA, kA, dichteB, kB,
      tag, nacht, gold, dunkel, fenster, wolken, nebel, regen, wind, sterne: nacht * (1 - trueb), stich, ton, saett: 1 - 0.22 * trueb - 0.1 * nacht, belichtung: misch(1.5, misch(1.12, 1.0, hoch), tag),
      scheibeS: mal(mix3([1.0, 0.3, 0.06], [1.0, 0.9, 0.7], stufe(0, 0.3, e)), stufe(-0.06, 0.0, e) * (1 - trueb * 0.9)), scheibeM: mal([0.85, 0.92, 1.1], stufe(-0.05, 0.02, mond[1]) * (1 - stufe(-0.15, 0.05, e)) * (1 - trueb * 0.85)) };
  };

  // ---- Gemeinsame Formeln: Himmelsfarbe in eine Richtung, Wolken, Dunst mit Höhenabnahme --------------------------------------------------------
  H.GLSL = `
  uniform vec3 uHimO,uHimU,uHimS,uGlut,uDunstF,uDunstS,uWolkF,uWolkS; uniform vec4 uDunst,uDunstP,uWolk; uniform sampler2D tNebel,tRausch; uniform vec4 uWelt; uniform vec3 uKam;
  vec3 himmel(vec3 d){ float y=max(d.y,0.),s=max(dot(d,uGlut),0.); vec3 c=mix(uHimU,uHimO,pow(y,.42)); float g=s*s; g*=g; return c+uHimS*(g*g*.55+g*.22)*(1.-y*.8)+uHimS*.12*(1.-y); }
  vec4 wolken(vec3 d){ if(d.y<.012||uWolk.x<.02) return vec4(0); vec2 u=d.xz/(d.y+.11)*.11+uWolk.zw; float n=texture(tRausch,u).a+(texture(tRausch,u*3.7+.3).b-.5)*.16,g=mix(.74,.3,uWolk.x); float a=smoothstep(g,g+.2,n);
    if(a<.004) return vec4(0); float n2=texture(tRausch,u+uGlut.xz*.02).a,h=clamp(.55+(n-n2)*5.-a*.3*uWolk.x,0.,1.),s=max(dot(d,uGlut),0.); vec3 c=mix(uWolkS,uWolkF,h)+uHimS*pow(s,6.)*(1.-a*.6)*1.2; return vec4(c,a*smoothstep(.012,.1,d.y)); }
  float dunstLage(float k,float ya,float yb){ ya=max(ya,-1.5); yb=max(yb,-1.5); float dy=yb-ya; return abs(dy)>.03?(exp(-k*ya)-exp(-k*yb))/(k*dy):exp(-k*ya); }
  vec3 dunstFarbe(vec3 r){ float s=max(dot(r,uGlut),0.); s*=s; return mix(uDunstF,uDunstS,s*s*s); }
  vec3 dunst(vec3 c,vec3 P){ vec3 D=P-uKam; float d=length(D),ya=uKam.y-uDunstP.x,yb=P.y-uDunstP.x,m=mix(uDunstP.y,texture(tNebel,P.xz*uWelt.xy).r,.6);
    float tau=d*(uDunst.x*dunstLage(uDunst.y,ya,yb)+uDunst.z*m*dunstLage(uDunst.w,ya,yb)); return mix(c,dunstFarbe(D/d),1.-exp(-tau)); }
  vec3 dunstFern(vec3 c,vec3 r){ float ya=max(uKam.y-uDunstP.x,-1.5),y=max(r.y,.0025); float tau=uDunst.x*exp(-uDunst.y*ya)/(uDunst.y*y)+uDunst.z*uDunstP.y*exp(-uDunst.w*ya)/(uDunst.w*y); return mix(c,dunstFarbe(r),1.-exp(-tau)); }`;
  // Werte dazu; kam = Auge, wasser = Höhe des Wasserspiegels, moorNebel = Anteil des Bodennebels am Auge (0..1), innen = kein Dunst
  H.setze = function (u, kam, wasser, moorNebel, innen) {
    const gl = G3.gl, j = H.jetzt, f = (n, v) => { if (u[n]) gl.uniform3fv(u[n], v); };
    f("uHimO", j.himO); f("uHimU", j.himU); f("uHimS", j.himS); f("uGlut", j.glut); f("uDunstF", j.dunstF); f("uDunstS", j.dunstS); f("uWolkF", j.wolkF); f("uWolkS", j.wolkS); f("uKam", kam);
    if (u.uDunst) gl.uniform4f(u.uDunst, innen ? 0 : j.dichteA, j.kA, innen ? 0 : j.dichteB, j.kB); if (u.uDunstP) gl.uniform4f(u.uDunstP, wasser, moorNebel, 0, 0);
    if (u.uWolk) gl.uniform4f(u.uWolk, j.wolken, 0, j.t * (0.0016 + 0.005 * j.wind), j.t * 0.0007);
  };

  // ---- Der Himmel selbst: Verlauf, Sterne, Mond, Sonne, Wolken, Dunst am Horizont ---------------------------------------------------------------
  const VS = `out vec3 vD; uniform vec3 uVor,uRe,uOb; void main(){ vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1)*4.-1.; vD=uVor+uRe*q.x+uOb*q.y; gl_Position=vec4(q,1,1); }`;
  const FS = `in vec3 vD; out vec4 o; uniform vec3 uSonneR,uMondR,uScheibeS,uScheibeM; uniform float uSterne,uT; ${"GLSL"}
  float h1(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
  void main(){ vec3 d=normalize(vD),c=himmel(d); vec4 w=wolken(d); float frei=1.-w.a;
    if(uSterne>.01&&d.y>-.02){ vec3 a=abs(d); vec2 g=a.y>=a.x&&a.y>=a.z?d.xz/a.y:(a.x>=a.z?d.zy/a.x+3.:d.xy/a.z+7.); g*=58.; vec2 i=floor(g),f=fract(g)-.5; float r=h1(i);
      if(r>.9){ vec2 v=vec2(h1(i+3.1),h1(i+7.7))*.6-.3; float k=(r-.9)*10.; c+=uSterne*frei*smoothstep(.11,.0,length(f-v))*(.15+k*k*1.6)*(.75+.25*sin(uT*(1.5+r*3.)+r*90.))*mix(vec3(1.,.85,.7),vec3(.75,.85,1.),h1(i+1.3)); } }
    float m=dot(d,uMondR); if(m>.99){ float sch=smoothstep(.99962,.99972,m); vec3 q=d-uMondR*m; float fl=texture(tRausch,q.xz*9.+q.y*7.+.3).r; c=mix(c,uScheibeM*(1.15+.5*fl)*1.3,sch*frei*step(.01,uScheibeM.b)); c+=uScheibeM*frei*(pow(m,900.)*.22+pow(m,90.)*.05); } else if(m>0.) c+=uScheibeM*frei*pow(m,90.)*.05;
    float s=dot(d,uSonneR); if(s>0.){ float s2=s*s; c+=uScheibeS*(smoothstep(.99955,.9998,s)*26.*frei+pow(s2,900.)*2.5*(frei*.8+.2)+pow(s2,60.)*.3); }
    c=mix(c,w.rgb,w.a); o=vec4(dunstFern(c,d),1); }`;
  let prog = null;
  H.start = function () { prog = G3.programm(VS, FS.replace("GLSL", H.GLSL), "himmel"); };
  H.zeichne = function (kam, wasser, moorNebel) {                          // kam: { auge, vor, rechts, hoch, fov, seiten }
    const gl = G3.gl, u = prog.u, j = H.jetzt, th = Math.tan(kam.fov / 2); gl.useProgram(prog.p); H.setze(u, kam.auge, wasser, moorNebel, false);
    gl.uniform3fv(u.uVor, kam.vor); gl.uniform3f(u.uRe, kam.rechts[0] * th * kam.seiten, kam.rechts[1] * th * kam.seiten, kam.rechts[2] * th * kam.seiten); gl.uniform3f(u.uOb, kam.hoch[0] * th, kam.hoch[1] * th, kam.hoch[2] * th);
    gl.uniform3fv(u.uSonneR, j.sonne); gl.uniform3fv(u.uMondR, j.mond); gl.uniform3fv(u.uScheibeS, j.scheibeS); gl.uniform3fv(u.uScheibeM, j.scheibeM); gl.uniform1f(u.uSterne, j.sterne); gl.uniform1f(u.uT, j.t);
    if (u.tRausch) gl.uniform1i(u.tRausch, 2); if (u.tNebel) gl.uniform1i(u.tNebel, 5);
    gl.bindVertexArray(G3.leerVA); gl.drawArrays(gl.TRIANGLES, 0, 3); G3.zaehler++;
  };
  return H;
})();
