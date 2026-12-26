// karte.js — die Sternenkarte in Mampfis Kommandozentrale: Sonnensystem in 3D zum Drehen und Hineinzoomen, Planet aussuchen, mit der Rakete hinfliegen, dort geht das Buch auf.
// Kein Modul; globales Objekt KARTE. Gezeichnet wird in karte3d.js; ohne WebGL2 zeigt sie die flache Karte aus kosmos.js, alles andere bleibt gleich.
//
// Was stimmt: Die Abstände zwischen Sonne und Planeten sind maßstäblich, auch wie rund und wie schräg die Bahnen sind. Beim Öffnen stehen die Planeten dort, wo sie an diesem Tag wirklich
//   stehen (Bahndaten: JPL, „Approximate Positions of the Planets“, gültig 1800 bis 2050); danach vergeht je Sekunde ein Tag. Untereinander sind die Planeten im richtigen Größenverhältnis, der Pluto auch.
//   Ganz draußen sieht man die Milchstraße: Ihre Größe, ihre Lage im Raum und der Platz unserer Sonne darin stimmen ebenfalls. Dorthin fliegt die Kamera durch jede Entfernung, die dazwischen liegt.
// Was nicht stimmt, damit man etwas sieht: Die Planeten sind rund 1200-mal zu groß, von weit weg noch mehr. Die Sonne ist im Vergleich viel zu klein, und der Mond ist weiter von der Erde weg.
//   Plutos großer Mond (Charon) ist näher bei ihm als in Wirklichkeit, und der Pluto steht aufrecht statt schräg, damit man sein Herz sieht. Das Herz schaut immer von diesem Mond weg, und das stimmt.
//
// Welche Geschichte wo spielt, steht in den Büchern: ort: "mars" beim Buch oder bei einer einzelnen Seite. Gibt es zu einem Planeten kein eigenes Buch, führt er auf seine Seite.
// Ein neues Buch trägt nur seinen ort ein, dann ist es auf der Karte.
//
// Die Kamera schaut immer auf einen Punkt: von weit weg auf die Sonne, beim Hineinzoomen wandert er zum Planeten (an), ganz draußen zur Mitte der Milchstraße (S.gal). Zwischen dem Sonnensystem
// (bis WEITESTE) und der Milchstraße bleibt man nirgends stehen: Wer am Rand weiter hinauszoomt oder den Knopf dafür drückt, fliegt in einem Zug hinaus, und beim Hineinzoomen wieder heim.

var KARTE = (function () {
  "use strict";
  const F = FIGUREN, el = id => document.getElementById(id), GRAD = Math.PI / 180, klemm = (x, a, b) => Math.max(a, Math.min(b, x)), weich = (a, b, x) => { const t = klemm((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const PLANETEN = F.PLANETEN, KREISEN = PLANETEN.concat("pluto"), ALLE = ["merkur", "venus", "erde", "mond", "mars", "jupiter", "saturn", "uranus", "neptun", "pluto"];       // KREISEN: was eine Bahn um die Sonne hat; ALLE: Reihenfolge am Pult

  // ---------- Bahnen ----------
  // Große Halbachse, Exzentrizität, Neigung, mittlere Länge, Länge des sonnennächsten Punkts, Länge des aufsteigenden Knotens; dann dieselben als Änderung je Jahrhundert (ab 1. 1. 2000, 12 Uhr)
  const BAHN = {
    merkur: [0.38709927, 0.20563593, 7.00497902, 252.2503235, 77.45779628, 48.33076593, 0.00000037, 0.00001906, -0.00594749, 149472.67411175, 0.16047689, -0.12534081],
    venus: [0.72333566, 0.00677672, 3.39467605, 181.9790995, 131.60246718, 76.67984255, 0.0000039, -0.00004107, -0.0007889, 58517.81538729, 0.00268329, -0.27769418],
    erde: [1.00000261, 0.01671123, -0.00001531, 100.46457166, 102.93768193, 0, 0.00000562, -0.00004392, -0.01294668, 35999.37244981, 0.32327364, 0],
    mars: [1.52371034, 0.0933941, 1.84969142, -4.55343205, -23.94362959, 49.55953891, 0.00001847, 0.00007882, -0.00813131, 19140.30268499, 0.44441088, -0.29257343],
    jupiter: [5.202887, 0.04838624, 1.30439695, 34.39644051, 14.72847983, 100.47390909, -0.00011607, -0.00013253, -0.00183714, 3034.74612775, 0.21252668, 0.20469106],
    saturn: [9.53667594, 0.05386179, 2.48599187, 49.95424423, 92.59887831, 113.66242448, -0.0012506, -0.00050991, 0.00193609, 1222.49362201, -0.41897216, -0.28867794],
    uranus: [19.18916464, 0.04725744, 0.77263783, 313.23810451, 170.9542763, 74.01692503, -0.00196176, -0.00004397, -0.00242939, 428.48202785, 0.40805281, 0.04240589],
    neptun: [30.06992276, 0.00859048, 1.77004347, -55.12002969, 44.96476227, 131.78422574, 0.00026291, 0.00005105, 0.00035372, 218.45945325, -0.32241464, -0.00508664],
    pluto: [39.48211675, 0.2488273, 17.14001206, 238.92903833, 224.06891629, 110.30393684, -0.00031596, 0.0000517, 0.00004818, 145.20780515, -0.04062942, -0.01183482]
  };
  const AE = 149.5979;                                        // Millionen Kilometer
  const tageSeit = d => (d.getTime() - Date.UTC(2000, 0, 1, 12)) / 864e5;
  // Ort auf der Bahn; E0: statt des Tages ein fester Winkel (für die gezeichnete Bahn). Ergebnis in den Achsen der Karte (y = Norden)
  function bahnort(art, tag, E0) {
    const q = BAHN[art], T = tag / 36525, w = i => q[i] + q[i + 6] * T, a = w(0), e = w(1), I = w(2) * GRAD, O = w(5) * GRAD, om = w(4) * GRAD - O; let E = E0;
    if (E === undefined) { const M = (((w(3) - w(4)) % 360 + 540) % 360 - 180) * GRAD; E = M + e * Math.sin(M); for (let i = 0; i < 6; i++) E -= (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E)); }
    const x = a * (Math.cos(E) - e), y = a * Math.sqrt(1 - e * e) * Math.sin(E), co = Math.cos(om), so = Math.sin(om), cO = Math.cos(O), sO = Math.sin(O), cI = Math.cos(I), sI = Math.sin(I);
    return { p: [(co * cO - so * sO * cI) * x - (so * cO + co * sO * cI) * y, so * sI * x + co * sI * y, -((co * sO + so * cO * cI) * x + (co * cO * cI - so * sO) * y)], E: E };
  }
  const mondwinkel = tag => (218.316 + 13.176396 * tag + 6.289 * Math.sin((134.963 + 13.064993 * tag) * GRAD)) * GRAD;

  // ---------- Himmelskörper ----------
  // r: Halbmesser aus der Nähe (Erde 0,05; untereinander im richtigen Verhältnis, nur die Sonne nicht); min: so viele Punkte groß bleibt er am Bildschirm; max: größer darf er dabei nicht werden,
  // sonst kommt er dem Nachbarn in die Quere; nah: Abstand der Kamera beim Aussuchen, in Halbmessern; kipp: Neigung der Achse; tempo: Drehung (Bogenmaß je Sekunde); schoen: diese Länge schaut beim Aussuchen zur Kamera (Europa, die Schlucht am Mars, der rote Fleck); rand: Farbe am Rand
  const ART = {
    sonne: { r: 0.17, min: 17, max: 2.6, nah: 5, kipp: 0, tempo: 0.06, rand: [0, 0, 0] },
    merkur: { r: 0.0192, min: 7.5, max: 0.085, nah: 4.6, kipp: 0, tempo: 0.06, rand: [0.35, 0.33, 0.32] },
    venus: { r: 0.0475, min: 11, max: 0.125, nah: 4.5, kipp: 3, tempo: -0.05, rand: [0.62, 0.5, 0.26] },
    erde: { r: 0.05, min: 12, max: 0.13, nah: 6.4, kipp: 23.4, richtung: -90, tempo: 0.1, schoen: 12, rand: [0.32, 0.6, 0.85] },
    mond: { r: 0.0136, min: 5, max: 0.036, nah: 5, kipp: 2, tempo: 0.05, schoen: 0, rand: [0.5, 0.45, 0.22] },
    mars: { r: 0.0266, min: 10, max: 0.13, nah: 4.6, kipp: 25.2, richtung: 40, tempo: 0.09, schoen: -72, rand: [0.62, 0.32, 0.2] },
    jupiter: { r: 0.56, min: 15, max: 1.7, nah: 4.5, kipp: 3, tempo: 0.13, schoen: 20, rand: [0.5, 0.38, 0.24] },
    saturn: { r: 0.47, min: 12, max: 1.5, nah: 7.6, kipp: 26.7, richtung: 200, tempo: 0.13, rand: [0.5, 0.4, 0.2], ring: [1.24, 2.05, 0] },
    uranus: { r: 0.2, min: 10, max: 2.2, nah: 5.4, kipp: 97.8, richtung: 60, tempo: 0.12, rand: [0.35, 0.6, 0.62], ring: [1.5, 1.6, 1] },
    neptun: { r: 0.194, min: 10, max: 2.2, nah: 4.6, kipp: 28.3, richtung: 120, tempo: 0.1, schoen: -30, rand: [0.3, 0.42, 0.85] },
    pluto: { r: 0.0093, min: 9, max: 2.2, nah: 7.4, kipp: 10, richtung: 0, tempo: 0.07, schoen: 146, rand: [0.5, 0.4, 0.3] },
    charon: { r: 0.0048, min: 3, max: 1, kipp: 10, tempo: 0.07, rand: [0.42, 0.42, 0.48] }
  };
  const WEITESTE = 140;                                       // so weit weg, dass die ganze Bahn vom Pluto hineinpasst; danach kommt die Milchstraße

  // ---------- Texte ----------
  // Name in Silben (Sonne und Planeten stehen auch im Buch „Mampfi und die Planeten“), ein kurzer Satz zum Selberlesen
  const NAME = { sonne: ["Son-ne", "Sun", "해"], merkur: ["Mer-kur", "Mer-cu-ry", "수성"], venus: ["Ve-nus", "Ve-nus", "금성"], erde: ["Er-de", "Earth", "지구"], mond: ["Mond", "Moon", "달"], mars: ["Mars", "Mars", "화성"], jupiter: ["Ju-pi-ter", "Ju-pi-ter", "목성"], saturn: ["Sa-turn", "Sat-urn", "토성"], uranus: ["U-ra-nus", "U-ra-nus", "천왕성"], neptun: ["Nep-tun", "Nep-tune", "해왕성"], pluto: ["Plu-to", "Plu-to", "명왕성"], milchstrasse: ["Milch-stra-ße", "Milk-y Way", "은하수"] };
  const SATZ = {
    sonne: ["Viel zu heiß für uns!", "Much too hot for us!", "너무 뜨거워요!"],
    merkur: ["Er ist klein und schnell.", "It is small and fast.", "작고 아주 빨라요."],
    venus: ["Hier ist es am hei-ßes-ten.", "It is the hot-test one.", "제일 뜨거워요."],
    erde: ["Hier sind wir da-heim.", "This is our home.", "우리가 사는 곳이에요."],
    mond: ["Er fliegt um die Er-de.", "It goes a-round the Earth.", "지구 둘레를 돌아요."],                                // so weiß man, was ein Mond ist
    mars: ["Hier wohnt Klir-ri.", "Chil-ly lives here.", "꽁꽁이가 살아요."],
    jupiter: ["Er ist der größ-te Pla-net.", "It is the big-gest one.", "제일 큰 행성이에요."],
    saturn: ["Sei-ne Rin-ge sind aus Eis.", "Its rings are made of ice.", "고리가 얼음이에요."],
    uranus: ["Er liegt auf der Sei-te.", "It lies on its side.", "옆으로 누워 있어요."],
    neptun: ["Er ist der letz-te Pla-net.", "It is the last plan-et.", "마지막 행성이에요."],
    pluto: ["Er ist ein Zwerg=Pla-net.", "It is a dwarf plan-et.", "꼬마 행성이에요."],
    milchstrasse: ["Das sind lau-ter Son-nen.", "They are all suns.", "모두 해 같은 별이에요."]
  };
  const TEXT = { da2: ["Da sind wir!", "We are here!", "우리는 여기!"], sterne: ["Mindestens 100 Milliarden Sterne", "At least 100 billion stars", "별이 적어도 천억 개"], frage: ["Wo-hin flie-gen wir?", "Where shall we fly?", "어디로 갈까요?"], hin: ["Hinfliegen", "Fly there", "날아가기"], lesen: ["Lesen", "Read", "읽기"], weit: ["Heute # Millionen Kilometer von der Erde", "# million kilometres from Earth today", "오늘 지구에서 # 킬로미터"], sonne: ["# Millionen Kilometer von der Sonne", "# million kilometres from the Sun", "해에서 # 킬로미터"], mond: ["384.000 Kilometer von der Erde", "384,000 kilometres from Earth", "지구에서 38만 4천 킬로미터"], fest: ["Festhalten!", "Hold on tight!", "꽉 잡아요!"], da: ["Wir sind da!", "Here we are!", "도착했어요!"], geraet: ["Schwerkraft-Egalisator", "Gravity Equaliser", "중력 평준화 장치"], noch: ["Noch # Millionen Kilometer", "# million kilometres to go", "# 킬로미터 남았어요"], nochMond: ["Noch # Kilometer", "# kilometres to go", "# 킬로미터 남았어요"], seite: ["Seite #", "Page #", "#쪽"] };
  const si = () => Math.max(0, BUCH.SPRACHEN.indexOf(BUCH.spr)), t = (k, x) => TEXT[k][si()].replace("#", x);
  const tausender = n => String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, si() === 0 ? "." : ",");
  // Millionen Kilometer; Koreanisch zählt in 억 (hundert Millionen) und 만 (zehntausend)
  const mio = n => { n = Math.max(1, Math.round(n)); if (si() !== 2) return tausender(n); const e = Math.floor(n / 100), m = n % 100; return (e ? e + "억" : "") + (e && m ? " " : "") + (m ? m * 100 + "만" : ""); };

  // ---------- Was gibt es wo? ----------
  function ziele(art) {
    const zuerst = art === "erde" ? "rakete" : art, buecher = BUECHER.filter(b => b.ort === art).sort((a, b) => (b.id === zuerst) - (a.id === zuerst)).map(b => ({ b: b, nr: 1 }));      // zuerst das Buch, das wie der Ort heißt; auf der Erde beginnt die Reise mit der Rakete
    if (buecher.length) return buecher;
    const aus = []; BUECHER.forEach(b => b.seiten.forEach((s, i) => { if (s.ort === art && !aus.length) aus.push({ b: b, nr: i + BUCH.ERSTE, seite: s }); })); return aus;
  }

  // ---------- Zustand ----------
  const S = { offen: false, flach: false, von: null, an: null, ort: "erde", tag: 0, heute: 0, raffer: 1, zeit: 0, raum: 0, w: 1, h: 1, frei: { x: 0, y: 0, b: 1, h: 1 }, soll: { x: 0, y: 0, b: 1, h: 1 }, wo: {}, wolken: [], dreh: {}, reise: null, flug: null, beruehrt: false, namenAn: 0, gal: false, druck: 0 };        // gal: draußen bei der Milchstraße (oder auf dem Weg dorthin); druck: wie fest am Rand noch weiter hinausgezoomt wird
  const kam = { D: 6, w: 0.6, hoch: 0.6, vw: 0, vh: 0, T: [0, 0, 0] };
  let netze = null, letzte = 0, traege = 0.016, frage = 0, finger = new Map(), zug = null;

  const mitte = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u], laenge = a => Math.hypot(a[0], a[1], a[2]), weg = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  const brenn = () => 1.32 * Math.min(S.frei.b, S.frei.h * 1.15);                                                      // Brennweite in Punkten: Die kürzere Seite des freien Platzes bestimmt den Maßstab
  const aus = x => 1 - Math.pow(1 - x, 3), einaus = x => x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;

  // Der Mond steht in der richtigen Richtung, aber rund 65-mal zu weit weg, sonst steckte er in der groß gezeichneten Erde; von weit weg rückt er noch etwas hinaus
  const MONDWEG = 0.17;
  function mondort(d) { const e = S.wo.erde.p, w = mondwinkel(S.tag); return [e[0] + Math.cos(w) * d, e[1] + Math.sin(w + 1) * d * 0.09, e[2] - Math.sin(w) * d]; }
  function orte() {
    KREISEN.forEach(a => { const q = bahnort(a, S.tag); S.wo[a] = { p: q.p, E: q.E, r: ART[a].r }; }); S.wo.sonne = { p: [0, 0, 0], r: ART.sonne.r };
    S.wo.mond = { p: mondort(klemm(0.11 + 1.2 * groesse("erde", S.wo.erde.p), MONDWEG, 0.25)), r: ART.mond.r };
    S.wo.charon = { p: S.wo.pluto.p, r: ART.charon.r }; for (const a in S.wo) S.wo[a].r = groesse(a, S.wo[a].p);
    // Charon steht immer dort, wohin Länge 0 auf dem Pluto zeigt: Beide drehen sich gleich schnell, wie Tänzer, die sich an den Händen halten. In Wirklichkeit ist er gut fünfmal so weit weg
    if (!S.flach) { const x = KARTE3D.lage(ART.pluto.kipp * GRAD, 0, S.dreh.pluto || 0).m, p = S.wo.pluto; S.wo.charon.p = [0, 1, 2].map(i => p.p[i] - x[i] * p.r * 3.1); }
  }
  // Halbmesser in der Karte: aus der Nähe wie ART.r; von weit weg so viel größer, dass man den Körper noch sieht
  function groesse(art, p) { const A = ART[art], d = S.auge ? weg(p, S.auge) : 6; return klemm(A.min * d / brenn(), A.r, A.max); }
  // Wie sehr schaut die Kamera auf den gewählten Körper statt auf die Sonne: aus der Nähe ganz, von weit weg gar nicht
  function anteil(art, D) { const p = S.wo[art === "mond" ? "erde" : art].p; return art === "sonne" ? 1 : 1 - weich(0.75, 2.4, D / laenge(p)); }
  const blickpunkt = (art, D) => art ? mitte([0, 0, 0], S.wo[art].p, anteil(art, D)) : [0, 0, 0];

  // ---------- Kamera ----------
  // Von ganz draußen schaut sie auf die Mitte der Milchstraße; der Punkt im Sonnensystem (kam.T) bleibt gemerkt. weite: Zehnerpotenz der Entfernung
  const GAL = KARTE3D.GALAXIE, weite = () => Math.log10(kam.D), blick = () => kam.D < 1e6 ? kam.T : mitte(kam.T, GAL.mitte, weich(0, 5.6e9, kam.D));      // so langsam, dass unsere Sonne dabei im Bild bleibt
  function auge() { const c = Math.cos(kam.hoch), T = blick(); return [T[0] + kam.D * c * Math.cos(kam.w), T[1] + kam.D * Math.sin(kam.hoch), T[2] + kam.D * c * Math.sin(kam.w)]; }
  function stelle() { S.auge = auge(); KARTE3D.kamera({ auge: S.auge, ziel: blick(), brenn: brenn(), mx: S.frei.x + S.frei.b / 2, my: S.frei.y + S.frei.h / 2, nah: Math.max(0.004, kam.D * 0.02), fern: Math.max(900, kam.D * 6) }); }
  const uebersichtD = () => 1.66 * brenn() / (Math.min(S.frei.b, S.frei.h * 1.35) * 0.5 * 0.86);                      // so weit weg, dass die Marsbahn hineinpasst
  const nahD = art => ART[art].r * ART[art].nah * brenn() / (1.32 * Math.min(S.frei.b, S.frei.h));
  const galD = () => GAL.R * 0.96 * brenn() / (Math.min(S.frei.b, S.frei.h * 1.25) * 0.5);                             // die Milchstraße füllt den freien Platz
  const naechsterWinkel = (von, zu) => von + ((zu - von) % (2 * Math.PI) + 3 * Math.PI) % (2 * Math.PI) - Math.PI;
  // Blick auf einen Körper so, dass die Sonne ihn schräg von der Seite beleuchtet
  function lichtseite(art) {
    const p = S.wo[art].p, a = Math.atan2(-p[2], -p[0]);
    // Erde: Der Mond soll rechts stehen, nicht hinter der Waage. Bis die Kamera dort ist, wandert er noch weiter
    if (art === "erde") { const m = mondwinkel(S.tag + 2 * S.raffer); let best = 0.8, wert = -9; for (let v = -1.3; v <= 1.31; v += 0.1) { const x = Math.sin(m + a + v) - 0.25 * Math.cos(1.6 * v); if (x > wert) { wert = x; best = v; } } return naechsterWinkel(kam.w, a + best); }
    const l = naechsterWinkel(kam.w, a + 0.8), r = naechsterWinkel(kam.w, a - 0.8); return Math.abs(l - kam.w) < Math.abs(r - kam.w) ? l : r;
  }
  // Die schöne Seite soll in t Sekunden zur Kamera schauen, wenn sie dann im Winkel w steht
  function herzeigen(art, w, t) { const A = ART[art]; if (A.schoen !== undefined) S.dreh[art] = ((A.richtung || 0) - A.schoen) * GRAD - w - A.tempo * t; }
  // Übersicht: der Blickwinkel, aus dem Sonne, innere Planeten und Mars am besten nebeneinander liegen und kein großer Planet im Weg ist
  function guterWinkel() {
    let best = 0, wert = -1e9; const D = uebersichtD(), l = ["sonne", "merkur", "venus", "erde", "mars"].map(a => S.wo[a].p);
    for (let i = 0; i < 48; i++) {
      const w = i / 48 * 2 * Math.PI, r = [-Math.sin(w), Math.cos(w)], v = [Math.cos(w), Math.sin(w)], q = l.map(p => { const vor = D * 0.8 - (p[0] * v[0] + p[2] * v[1]) * 0.8; return [(p[0] * r[0] + p[2] * r[1]) / vor, -(p[0] * v[0] + p[2] * v[1]) * 0.6 / vor]; }); let eng = 9;
      for (let a = 0; a < q.length; a++) for (let b = a + 1; b < q.length; b++) eng = Math.min(eng, Math.hypot(q[a][0] - q[b][0], q[a][1] - q[b][1]));
      ["jupiter", "saturn"].forEach(a => { const p = S.wo[a].p; if (p[0] * v[0] + p[2] * v[1] > 0.75 * laenge(p)) eng -= 0.06; });
      if (eng > wert) { wert = eng; best = w; }
    } return best;
  }
  // Kamerafahrt: an = Körper (oder null: Übersicht), D, w, hoch; weite Wege gehen in einem Bogen nach außen
  function fahre(an, D, w, hoch, dauer, danach) {
    const T0 = kam.T.slice(), von = Math.log(kam.D), bis = Math.log(D), d = weg(T0, blickpunkt(an, D)), riesig = Math.abs(bis - von) > 9; S.an = an; if (riesig && !dauer) dauer = 5;
    S.reise = { t: 0, dauer: dauer || klemm(1.1 + 0.35 * Math.abs(bis - von) + 0.25 * Math.log2(1 + d * 4), 1.1, 3.2), T0: T0, an: an, D0: von, D1: bis, bogen: riesig ? 0 : Math.max(0, Math.log(Math.max(0.02, d * 1.25)) - (von + bis) / 2), w0: kam.w, w1: naechsterWinkel(kam.w, w), h0: kam.hoch, h1: hoch, danach: danach, fern: riesig }; kam.vw = kam.vh = 0;
  }
  function reiseSchritt(dt) {
    const R = S.reise; R.t = Math.min(1, R.t + dt / R.dauer); const u = einaus(R.t);
    kam.D = Math.exp(R.D0 + (R.D1 - R.D0) * u + R.bogen * Math.sin(Math.PI * u)); kam.w = R.w0 + (R.w1 - R.w0) * u; kam.hoch = R.h0 + (R.h1 - R.h0) * u; kam.T = mitte(R.T0, blickpunkt(R.an, Math.exp(R.D1)), u);
    if (R.t >= 1) { S.reise = null; if (R.danach) R.danach(); }
  }

  // ---------- Aussuchen ----------
  function waehle(art, leise) {
    if (S.flug || !NAME[art]) return; if (S.gal) daheim(); S.beruehrt = true; TOENE.pling(ALLE.indexOf(art) + 1); S.an = art; karteZeigen(art);
    if (!S.flach) { const w = lichtseite(art); fahre(art, nahD(art), w, art === "saturn" ? 0.42 : 0.3); herzeigen(art, w, S.reise.dauer); }
    if (!leise) vorlesen(art); pult();
  }
  function uebersicht(ohneFahrt) { if (S.gal) daheim(); S.an = null; frage++; STIMME.still(); MUSIK.leiser(false); karteZeigen(null); pult(); if (!ohneFahrt && !S.flach) fahre(null, uebersichtD(), kam.w, 0.62); }
  // Hinaus bis zur Milchstraße. Die Kamera dreht sich dabei so, dass man schräg von Norden auf die Scheibe schaut
  const ruhig = () => window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  function hinaus() {
    if (S.flug || S.gal) return; frage++; STIMME.still(); MUSIK.leiser(false); S.beruehrt = true; S.an = null; karteZeigen(null); S.gal = true; S.druck = 0; el("sternkarte").classList.add("gal"); pult(); TOENE.tipp(); KLANG.zoomhinaus(); LERNEN.spaeter(() => { if (S.gal && S.reise) KLANG.milchstrasse(); }, 2500);
    const da = () => { if (S.gal && S.offen) { karteZeigen("milchstrasse"); vorlesen("milchstrasse"); BUCH.merkeOrt(); } };
    if (S.flach) { flachBild(); da(); } else { KARTE3D.vormalen("milchstrasse"); fahre(null, galD(), Math.PI * 0.94, 1.12, ruhig() ? 0.05 : 5.6, da); }
  }
  const unterwegs = () => !!(S.reise && S.reise.fern);         // auf dem weiten Weg zwischen Sonnensystem und Milchstraße lässt sich die Kamera nicht anhalten
  function daheim() { S.gal = false; S.druck = 0; el("sternkarte").classList.remove("gal"); KLANG.huii(); if (S.flach) flachBild(); }
  // Name und Satz sagen; auf Koreanisch sind das zwei Aufnahmen
  function vorlesen(art) {
    const nr = ++frage, name = BUCH.ohneStriche(NAME[art][si()]), satz = BUCH.ohneStriche(SATZ[art][si()]), gen = LERNEN.gen;
    if (BUCH.spr !== "ko") { BUCH.sprich(name + ". " + satz); return; }
    BUCH.sprich(name).then(() => { if (nr === frage && gen === LERNEN.gen) setTimeout(() => { if (nr === frage && gen === LERNEN.gen) BUCH.sprich(satz); }, 200); });
  }
  const entfernung = art => art === "erde" ? t("sonne", mio(laenge(bahnort("erde", S.heute).p) * AE)) : art === "mond" ? t("mond") : art === "milchstrasse" ? t("sterne") : art === "sonne" ? "" : t("weit", mio(weg(bahnort(art, S.heute).p, bahnort("erde", S.heute).p) * AE));
  function karteZeigen(art) {
    const k = el("kaKarte"); el("sternkarte").classList.toggle("nah", !!art); waage(art); if (!art) { k.classList.add("weg"); masse(); return; }
    const z = ziele(art), viele = z.length > 1, spr = BUCH.spr, da = S.ort === art || art === "milchstrasse", bild = q => q.seite ? '<span class="ka-seite">' + BUCH.svg(q.seite.bild()) + "</span>" : '<span class="blatt">' + BUCH.seite(q.b, 1, "regal") + "</span>";
    k.className = "ka-karte" + (viele ? " viele" : "") + (BUCH.wahl().silben ? " silben" : ""); k.lang = spr;
    k.innerHTML = '<button class="ka-zu" aria-label="Schließen">✕</button><div class="ka-text bs-text ' + spr + '" role="button" aria-label="Vorlesen"><h2>' + NAME[art][si()].split(spr === "ko" ? "" : "-").map(s => "<span>" + s + "</span>").join("") + "</h2><p>" + BUCH.zeileHtml(SATZ[art][si()], spr) + "</p><small>" + entfernung(art) + "</small></div>" +
      '<div class="ka-buecher">' + z.map((q, i) => '<button class="ka-buch" data-nr="' + i + '" aria-label="' + BUCH.titel(q.b) + (q.seite ? ", " + t("seite", q.nr) : "") + '">' + bild(q) + "</button>").join("") + "</div>" +
      (z.length === 1 ? '<button class="ka-los"><span>🚀</span> ' + t(da ? "lesen" : "hin") + "</button>" : "");
    k.querySelector(".ka-zu").onclick = () => { TOENE.tipp(); uebersicht(); }; k.querySelector(".ka-text").onclick = () => vorlesen(art);
    Array.prototype.forEach.call(k.querySelectorAll(".ka-buch"), (b, i) => { b.onclick = () => fliege(art, z[i]); }); if (z.length === 1) k.querySelector(".ka-los").onclick = () => fliege(art, z[0]);
    masse();
  }

  // ---------- Schwerkraft: Mampfi hüpft auf dem Schwerkraft-Egalisator ----------
  // Er springt überall gleich stark ab. Deshalb kommt er am Mond sechsmal so hoch und bleibt sechsmal so lange oben. Antippen schaltet das Gerät ein: Dann ist es überall wie auf der Erde.
  const KILO = 20, W = { art: null, an: false, t: 0, b: 1, h: 1, g: 1 };
  function waage(art) {
    const k = el("kaWaage"); if (!F.SCHWERE[art]) art = null; W.art = art; W.an = false; W.t = 0; k.classList.toggle("weg", !art || S.flach); if (!art) return;
    k.innerHTML = '<svg viewBox="-62 -190 124 196" aria-hidden="true"><g id="kaGeraet"></g><g id="kaHupf">' + F.siebmampfi({ x: 0, y: 0, s: 0.46, augen: "froh", mund: "auf", armL: [8, 86], armR: [192, 86], schatten: false }) + "</g></svg><span></span>"; k.lastChild.textContent = t("geraet"); k.lastChild.lang = BUCH.spr; geraet();
  }
  function geraet() { const g = W.an ? 1 : F.SCHWERE[W.art], kilo = Math.round(KILO * g); el("kaGeraet").innerHTML = F.egalisator({ x: 0, y: 4, s: 1, an: W.an, zahl: kilo }); el("kaWaage").setAttribute("aria-label", t("geraet") + ": " + kilo + " kg"); el("kaWaage").setAttribute("aria-pressed", W.an); }
  function schalten() { if (!W.art) return; W.an = !W.an; W.t = 0; KLANG.knopf(); setTimeout(() => { if (S.offen) KLANG.boing(); }, 180); geraet(); }
  function waageSchritt(dt) {
    if (!W.art) return; const g = W.an ? 1 : F.SCHWERE[W.art], z = F.verformt(g), s = Math.min(1, dt * 9); W.g += (g - W.g) * s; W.b += (z[0] - W.b) * s; W.h += (z[1] - W.h) * s;
    // Wurfbewegung: Flugzeit und Höhe gehen mit 1/g; dazwischen steht er einen Augenblick und federt nach
    const flug = Math.min(2.9, 0.42 / g), steh = 0.5; W.t += dt; if (W.t > flug + steh) W.t -= flug + steh; const u = W.t / flug, hoch = u < 1 ? 4 * u * (1 - u) * Math.min(58, 8.5 / g) : 0, feder = u < 1 ? 1 : 1 - 0.09 * Math.sin(Math.min(1, (W.t - flug) / 0.22) * Math.PI);
    el("kaHupf").setAttribute("transform", "translate(0 " + (-51 - hoch).toFixed(1) + ") scale(" + (W.b / Math.sqrt(feder)).toFixed(3) + " " + (W.h * feder).toFixed(3) + ")");
  }

  // ---------- Pult mit allen Planeten ----------
  const GROSS = { merkur: 9, venus: 13, erde: 13.5, mond: 8, mars: 11, jupiter: 20, saturn: 15, uranus: 15, neptun: 15, pluto: 9 };
  function pultBauen() {
    el("kaPult").innerHTML = ALLE.map(a => '<button data-art="' + a + '"><svg viewBox="-24 -24 48 48" aria-hidden="true">' + (a === "mond" ? F.mond(0, 0, GROSS.mond) : a === "pluto" ? F.pluto(0, 0, GROSS.pluto) : F.planet(a, 0, 0, GROSS[a])) + "</svg><i></i><span></span></button>").join("");
    Array.prototype.forEach.call(el("kaPult").children, b => { b.onclick = () => { if (S.flug) return; const a = b.getAttribute("data-art"); if (S.an === a) uebersicht(); else waehle(a); }; });
  }
  function pult() {
    const st = BUCH.stand();
    Array.prototype.forEach.call(el("kaPult").children, b => { const a = b.getAttribute("data-art"), z = ziele(a), name = BUCH.ohneStriche(NAME[a][si()]); b.classList.toggle("an", S.an === a); b.setAttribute("aria-pressed", S.an === a); b.setAttribute("aria-label", name); b.lang = BUCH.spr; b.lastChild.textContent = name;
      b.children[1].textContent = S.ort === a ? "🚀" : z.length && !z[0].seite && z.every(q => (st[q.b.id] || {}).n) ? "⭐" : z.length && !z[0].seite ? "📖" : ""; });
  }

  // ---------- Namen und Rakete über dem Bild ----------
  const schilder = {}; let heim = null;                       // heim: „Da sind wir!“ neben unserer Sonne in der Milchstraße
  function schilderBauen() { el("kaNamen").innerHTML = ""; ["sonne"].concat(ALLE).forEach(a => { const b = document.createElement("button"); b.className = "ka-name" + (ziele(a).some(q => !q.seite) ? " buch" : ""); b.onclick = () => { if (S.an !== a) waehle(a); else vorlesen(a); }; el("kaNamen").appendChild(b); schilder[a] = { b: b, an: false }; }); heim = document.createElement("button"); heim.className = "ka-name buch"; heim.onclick = () => uebersicht(); el("kaNamen").appendChild(heim); schilderText(); }
  function schilderText() { for (const a in schilder) { schilder[a].b.textContent = BUCH.ohneStriche(NAME[a][si()]); schilder[a].b.lang = BUCH.spr; schilder[a].breite = 0; } heim.textContent = t("da2"); heim.lang = BUCH.spr; }
  // Sichtbarkeit: Von weit weg verschwinden die inneren Planeten im Schein der Sonne (sie werden dabei kleiner, siehe schritt)
  // Wird das Sonnensystem zum Punkt, verschwindet alles bis auf die Sonne
  const nochDa = () => 1 - weich(2.35, 3, weite());
  function deckkraft(art) { if (kam.D > 220) return art === "sonne" ? nochDa() : nochDa() * 0.99; if (art === "sonne") return 1; const q = KARTE3D.punkt(S.wo[art].p), s = KARTE3D.punkt([0, 0, 0]); if (q[2] <= 0) return 0; if (s[2] <= 0) return 1; const f = brenn(), rs = S.wo.sonne.r * f / s[2], rp = S.wo[art].r * f / q[2]; if (rp > 26) return 1; let a = weich(rs * 1.05, rs * 1.45 + 8, Math.hypot(q[0] - s[0], q[1] - s[1]) + rp * 0.4); const wirt = { mond: "erde", charon: "pluto" }[art]; if (wirt) { const e = KARTE3D.punkt(S.wo[wirt].p); a *= wirt === "pluto" ? 1 - weich(0.5, 1.4, kam.D) : weich(0, 5, Math.hypot(q[0] - e[0], q[1] - e[1]) - S.wo.erde.r * f / e[2] * 0.8); } return a; }
  function rakPlatz(sicht) { const w = S.wo[S.ort], q = KARTE3D.punkt(w.p); if (sicht[S.ort] < 0.4 || q[2] <= 0) return []; const r = w.r * brenn() / q[2], s = raketenmass(r); return [[q[0] - 50 * s, q[1] - r - RAKETE.fuss * s, q[0] + 50 * s, q[1] - r]]; }
  const rang = a => a === "sonne" ? -1 : ziele(a).some(q => !q.seite) ? 2 : 1;
  function schilderSetzen(sicht) {
    const f = brenn(), belegt = rakPlatz(sicht), kugeln = ["sonne"].concat(ALLE).filter(x => sicht[x] > 0.5).map(x => { const q = KARTE3D.punkt(S.wo[x].p); return [q[0], q[1], q[2] > 0 ? Math.min(60, S.wo[x].r * f / q[2]) : 0, x]; }), reihe = ["sonne"].concat(ALLE).sort((a, b) => (b === S.an) - (a === S.an) || rang(b) - rang(a));
    reihe.forEach(a => {
      const n = schilder[a], q = KARTE3D.punkt(S.wo[a].p), r = S.wo[a].r * f / Math.max(1e-6, q[2]); if (!n.breite) { n.breite = n.b.offsetWidth || 1; n.hoehe = n.b.offsetHeight || 26; }
      let an = !S.flug && !S.gal && S.namenAn > 0.5 && q[2] > 0 && sicht[a] > 0.6 && a !== S.an && !(a === "sonne" && r < 9 && kam.D > 30) && r < 190, wahl = null; const b = n.breite, h = n.hoehe, ab = r * (a === "saturn" ? 1.25 : 1.06) + 6, quer = a === "saturn" ? r * 2.1 + 3 : ab;
      // unter dem Planeten, sonst rechts, links oder darüber; der letzte Platz hat Vorrang, damit nichts hin und her springt
      if (an) { const p = [[q[0] - b / 2, q[1] + ab], [q[0] + quer, q[1] - h / 2], [q[0] - quer - b, q[1] - h / 2], [q[0] - b / 2, q[1] - ab - h]], reihenfolge = [n.platz || 0, 0, 1, 2, 3]; for (const i of reihenfolge) { const x = p[i][0], y = p[i][1], k = [x + 1, y + 1, x + b - 1, y + h - 2]; if (x < S.frei.x + 4 || x + b > S.frei.x + S.frei.b - 4 || y < S.frei.y - 4 || y + h > S.frei.y + S.frei.h - 6) continue; if (belegt.some(o => k[0] < o[2] && k[2] > o[0] && k[1] < o[3] && k[3] > o[1]) || kugeln.some(o => o[3] !== a && k[0] < o[0] + o[2] && k[2] > o[0] - o[2] && k[1] < o[1] + o[2] && k[3] > o[1] - o[2])) continue; wahl = [x, y, i, k]; break; } }
      if (wahl) { belegt.push(wahl[3]); n.platz = wahl[2]; n.b.style.transform = "translate(" + wahl[0].toFixed(1) + "px," + wahl[1].toFixed(1) + "px)"; } an = !!wahl;
      if (an !== n.an) { n.an = an; n.b.classList.toggle("da", an); }
    });
  }
  function heimSetzen() { const da = S.gal && !S.reise && S.an === null, q = da && KARTE3D.punkt([0, 0, 0]); heim.classList.toggle("da", !!da); if (da) heim.style.transform = "translate(" + (q[0] + 16).toFixed(1) + "px," + (q[1] - heim.offsetHeight / 2).toFixed(1) + "px)"; }
  const raketenmass = r => klemm(r * 0.0046, 0.15, 0.44);     // so groß steht sie auf einem Planeten mit r Punkten Halbmesser
  const RAKETE = { b: 120, h: 400, fuss: 392 };               // Größe der Zeichnung in Punkten; fuss: so weit unter dem oberen Rand stehen Dampfis Hände
  function raketeBauen() { el("kaRakete").innerHTML = '<svg viewBox="-60 -290 120 400" width="' + RAKETE.b + '" height="' + RAKETE.h + '">' + F.reiserakete({ x: 0, y: 4, s: 0.9 }, { augen: "froh", mund: "auf" }, F.handstand({ augen: "froh", mund: "lach" })) + "</svg>"; }
  function raketeSetzen(p, s, dreh, mitteAnker, sicht) { const q = KARTE3D.punkt(p), e = el("kaRakete"), an = q[2] > 0 && sicht > 0.3; e.style.visibility = an ? "visible" : "hidden"; if (an) e.style.transform = "translate(" + q[0].toFixed(1) + "px," + q[1].toFixed(1) + "px) rotate(" + dreh.toFixed(1) + "deg) scale(" + s.toFixed(3) + ") translate(" + -RAKETE.b / 2 + "px," + (RAKETE.fuss * (mitteAnker / 2 - 1)).toFixed(1) + "px)"; return q; }
  const oben = art => { const w = S.wo[art]; return [w.p[0], w.p[1] + w.r, w.p[2]]; };
  function geparkt(sicht) { const a = S.ort, w = S.wo[a], q = KARTE3D.punkt(w.p), r = w.r * brenn() / Math.max(1e-6, q[2]); raketeSetzen(oben(a), raketenmass(r), 0, 0, sicht[a]); }

  // ---------- Flug ----------
  function fliege(art, ziel) {
    if (S.flug || !ziel) return; if (art === "milchstrasse") { frage++; STIMME.still(); S.ziel = ziel; S.flug = { art: art, ende: true }; KLANG.huii(); LERNEN.spaeter(oeffnen, 350); return; } frage++; STIMME.still(); MUSIK.leiser(false); S.ziel = ziel; el("sternkarte").classList.add("fliegt");
    if (S.flach || ruhig()) { KLANG.huii(); S.flug = { art: art, ende: true }; S.ort = art; LERNEN.spaeter(oeffnen, 350); return; }
    el("kaKarte").classList.add("weg"); waage(null); masse(); S.raffer = 0;
    if (S.ort === art) { KLANG.hopp(); S.flug = { art: art, stufe: "hopser", t: 0 }; return; }
    // erst zur Rakete zurück, dann geht es los
    S.flug = { art: art, von: S.ort, stufe: "holen", t: 0 }; masse(); const da = weg(kam.T, S.wo[S.ort].p) < S.wo[S.ort].r * 2; fahre(S.ort, nahD(S.ort) * 1.5, lichtseite(S.ort), 0.3, da ? 0.35 : 1.15, abheben);
  }
  // Weg der Rakete: ein Bogen über der Ebene der Planeten; geht er an der Sonne vorbei, noch höher. Kamera nach van Wijk („Smooth and efficient zooming and panning“): Sie hat die Rakete immer
  // in der Mitte und geht so weit weg, dass man unterwegs Start und Ziel zugleich sieht. Weil Bild und Weg zusammen wachsen, sieht ein Flug zum Neptun nicht schneller aus als einer zum Mond.
  const WIJK = 1.5;
  function abheben() {
    const f = S.flug, A = oben(f.von), zu = f.art === "mond" ? mondort(MONDWEG) : S.wo[f.art].p, B = [zu[0], zu[1] + ART[f.art].r, zu[2]], d = weg(A, B), quer = laenge(mitte(A, B, 0.5)) < 0.45 ? 0.5 : 0, hub = Math.max(d * 0.24, 0.06) + quer; KLANG.pfff(); LERNEN.spaeter(() => { if (S.flug === f) KLANG.huii(); }, 420);
    const C = [A[0] + (B[0] - A[0]) * 0.12, A[1] + hub, A[2] + (B[2] - A[2]) * 0.12], E = [A[0] + (B[0] - A[0]) * 0.86, B[1] + hub * 0.9, A[2] + (B[2] - A[2]) * 0.86], n = 120;
    f.weg = [[A, 0]]; for (let i = 1; i <= n; i++) { const u = i / n, v = 1 - u, p = [0, 1, 2].map(k => v * v * v * A[k] + 3 * v * v * u * C[k] + 3 * v * u * u * E[k] + u * u * u * B[k]), q = f.weg[i - 1]; f.weg.push([p, q[1] + weg(p, q[0])]); } f.lang = f.weg[n][1];
    const L = f.lang, r2 = WIJK * WIJK, b0 = f.b0 = kam.D / 1.32, b1 = nahD(f.art) * 1.25 / 1.32, x0 = (b1 * b1 - b0 * b0 + r2 * r2 * L * L) / (2 * b0 * r2 * L), x1 = (b1 * b1 - b0 * b0 - r2 * r2 * L * L) / (2 * b1 * r2 * L);
    f.r0 = Math.log(Math.sqrt(x0 * x0 + 1) - x0); f.S = (Math.log(Math.sqrt(x1 * x1 + 1) - x1) - f.r0) / WIJK; f.dauer = 1.6 + 0.66 * f.S; f.stufe = "flug"; f.t = 0;
    f.w0 = kam.w; const quer2 = Math.atan2(B[2] - A[2], B[0] - A[0]), l = naechsterWinkel(kam.w, quer2 + 1.75), r = naechsterWinkel(kam.w, quer2 - 1.75); f.w1 = Math.abs(l - kam.w) < Math.abs(r - kam.w) ? l : r; const merk = kam.w; kam.w = f.w1; f.w2 = lichtseite(f.art); kam.w = merk; herzeigen(f.art, f.w2, f.dauer);
    f.mond = f.art === "mond" && f.von === "erde" || f.art === "erde" && f.von === "mond"; f.echt = f.mond ? 384000 : weg(bahnort(f.art === "mond" ? "erde" : f.art, S.heute).p, bahnort(f.von === "mond" ? "erde" : f.von, S.heute).p) * AE;
  }
  // Ort nach der Strecke x
  function wegpunkt(f, x) { const n = f.weg.length - 1; let a = 0, b = n; while (b - a > 1) { const m = (a + b) >> 1; if (f.weg[m][1] <= x) a = m; else b = m; } const p = f.weg[a], q = f.weg[b]; return mitte(p[0], q[0], klemm((x - p[1]) / (q[1] - p[1] || 1), 0, 1)); }
  function flugSchritt(dt) {
    const f = S.flug; if (f.ende) return;
    if (f.stufe === "hopser") { f.t += dt / 0.9; const w = S.wo[f.art], q = KARTE3D.punkt(w.p), r = w.r * brenn() / q[2], h = Math.sin(Math.min(1, f.t) * Math.PI) * w.r * 0.9; raketeSetzen([w.p[0], w.p[1] + w.r + h, w.p[2]], raketenmass(r), 0, 0, 1); if (f.t >= 1) landen(); return; }
    if (f.stufe === "holen") return;
    if (f.stufe === "da") { f.t += dt; raketeSetzen(oben(f.art), f.s, 0, 0, 1); if (f.t > 0.45) { f.ende = true; oeffnen(); } return; }
    f.t = Math.min(1, f.t + dt / f.dauer); const k = weich(0, 1, f.t), s = WIJK * f.S * k + f.r0, r2 = WIJK * WIJK, breit = f.b0 * Math.cosh(f.r0) / Math.cosh(s), x = f.t >= 1 ? f.lang : klemm(f.b0 / r2 * (Math.cosh(f.r0) * Math.tanh(s) - Math.sinh(f.r0)), 0, f.lang), p = wegpunkt(f, x), v = wegpunkt(f, Math.min(f.lang, x + breit * 0.03)), offen = 1 - x / f.lang;
    const va = S.wo[f.von], zi = S.wo[f.art], los = weich(0, 0.22, k), an = weich(0.8, 1, k); kam.D = breit * 1.32; kam.T = [p[0], p[1] - va.r * (1 - los) - zi.r * an, p[2]];
    kam.w = k < 0.5 ? f.w0 + (f.w1 - f.w0) * weich(0, 0.5, k) : f.w1 + (naechsterWinkel(f.w1, f.w2) - f.w1) * weich(0.5, 1, k); kam.hoch = 0.3 + 0.28 * Math.sin(Math.PI * k); stelle();
    // Nase voraus; beim Start und bei der Landung steht sie gerade
    const a = KARTE3D.punkt(p), b = KARTE3D.punkt(v), landet = weich(0.84, 0.99, f.t), start = 1 - weich(0.03, 0.22, f.t); let w = Math.atan2(b[0] - a[0], -(b[1] - a[1])) / GRAD; if (f.t > 0.985) w = 0; w *= (1 - landet) * (1 - start); const masstab = o => raketenmass(o.r * brenn() / Math.max(1e-6, KARTE3D.punkt(o.p)[2]));
    f.s = (masstab(va) * start + masstab(zi) * landet + 0.34 * (1 - start) * (1 - landet)) / Math.max(1, start + landet); raketeSetzen(p, f.s, w, (1 - landet) * (1 - start), 1);
    // Dampf hinten hinaus
    f.puff = (f.puff || 0) + dt; while (f.puff > 0.045) { f.puff -= 0.045; if (f.t > 0.95) continue; const z = Math.random, g = a[2] / brenn(); S.wolken.push({ p: p.map(o => o + (z() - 0.5) * 8 * g), t: 0, d: 0.8 + z() * 0.7, g: (13 + z() * 17) * (0.6 + f.s) }); }
    el("kaTitel").textContent = f.t > 0.8 || offen * f.echt < 1.5 ? t("fest") : f.mond ? t("nochMond", tausender(Math.ceil(offen * 384) * 1000)) : t("noch", mio(offen * f.echt));
    if (f.t > 0.8 && !f.brems) { f.brems = true; KLANG.landung(); } if (f.t >= 1) landen();
  }
  function landen() { const f = S.flug; S.ort = f.art; LERNEN.schreib("sternkarte", { ort: S.ort }); if (f.stufe === "hopser") f.s = 0.4; f.stufe = "da"; f.t = 0; el("kaTitel").textContent = t("da"); KLANG.plumps(); pult(); const w = S.wo[f.art], q = KARTE3D.punkt(w.p); f.s = raketenmass(w.r * brenn() / Math.max(1e-6, q[2])); }
  // Blende: ein Kreis schließt sich um die Rakete, dahinter geht das Buch auf
  function oeffnen() {
    const z = S.ziel, b = el("kaBlende"), q = S.flach ? [S.w / 2, S.h / 2] : KARTE3D.punkt(oben(S.ort)), gen = LERNEN.gen; b.style.left = q[0] + "px"; b.style.top = q[1] + "px"; b.className = "zu";
    setTimeout(() => { if (gen !== LERNEN.gen || !S.offen) { b.className = ""; return; } schliessen(); BUCH.oeffne(z.b.id, z.nr); }, S.flach ? 380 : 520);
  }

  // ---------- Maße: Wie viel Platz bleibt für die Karte? ----------
  // sofort: der Blick springt gleich hin (beim Öffnen und Drehen des Handys), sonst gleitet er
  function masse(sofort) {
    // offsetTop statt getBoundingClientRect: Was gerade hereinfährt, zählt schon an seinem Platz
    const s = el("sternkarte"), k = el("kaKarte"), p = el("kaPult"), l = s.querySelector(".leiste"), c = el("kaCrew"); S.w = s.clientWidth; S.h = s.clientHeight; const oben = l.offsetTop + l.offsetHeight; let u = S.flug ? S.h : p.offsetTop || S.h, rechts = S.w;
    if (!k.classList.contains("weg")) { if (k.offsetLeft > S.w * 0.3 && S.w > S.h) rechts = k.offsetLeft; else u = Math.min(u, k.offsetTop); } else if (!S.flug && c.offsetHeight) u = Math.min(u, c.offsetTop + c.offsetHeight * (S.h > 520 ? 0.36 : 0.7));
    S.soll = { x: 0, y: oben, b: Math.max(120, rechts), h: Math.max(120, u - oben) };
    if (W.art && !S.flug) { const v = el("kaWaage"), hoehe = klemm(S.soll.h * 0.46, 118, 230); v.style.height = hoehe + "px"; v.style.top = (u - hoehe - 8) + "px"; if (S.w < 700) { S.soll.x = hoehe * 0.3; S.soll.b -= hoehe * 0.3; } }
    if (!S.flach) KARTE3D.groesse(S.w, S.h); if (sofort) S.frei = Object.assign({}, S.soll);
  }

  // ---------- Bild für Bild ----------
  function bild(jetzt) {
    if (!S.offen || S.flach) return; requestAnimationFrame(bild); if (document.hidden) { letzte = jetzt; return; }
    const dt = Math.max(0, (jetzt - letzte) / 1000); letzte = jetzt; schritt(Math.min(0.05, dt));
    // Kommt das Gerät nicht mit (weniger als 25 Bilder in der Sekunde), wird gröber gezeichnet statt geruckelt; 30 sind im Stromsparmodus normal
    if (dt < 0.25) { traege += (dt - traege) * 0.04; if (traege > 0.04 && KARTE3D.sparen()) traege = 0.016; }
  }
  const HOLO = [0.56, 0.94, 1], GELB = [1, 0.82, 0.35];
  function schritt(dt) {
    const gl = 1 - Math.exp(-7 * dt); for (const a in S.soll) S.frei[a] += (S.soll[a] - S.frei[a]) * gl;
    S.zeit += dt; S.tag += dt * S.raffer; for (const a in ART) S.dreh[a] = (S.dreh[a] === undefined ? 1 : S.dreh[a]) + ART[a].tempo * dt; orte();
    if (S.flug && !S.reise) flugSchritt(dt); else if (S.reise) reiseSchritt(dt);
    else { if (!finger.size) { if (!S.beruehrt && !S.an) kam.w += dt * 0.045; else if (S.gal) kam.w -= dt * 0.03; kam.w += kam.vw * dt; kam.hoch = klemm(kam.hoch + kam.vh * dt, 0.05, 1.45); const br = Math.exp(-4 * dt); kam.vw *= br; kam.vh *= br; } kam.T = blickpunkt(S.an, kam.D); }
    stelle(); orte(); if (!S.offen) return;
    // im All oder noch in der Kommandozentrale?
    const all = S.flug || S.an || kam.D > uebersichtD() * 1.5 || kam.D < uebersichtD() * 0.7 ? 1 : 0; S.raum += (all - S.raum) * Math.min(1, dt * 3.2); if (Math.abs(all - S.raum) < 0.004) S.raum = all; el("kaRaum").style.opacity = (1 - S.raum).toFixed(3); el("sternkarte").classList.toggle("all", all === 1); S.namenAn = Math.min(1, S.namenAn + dt / 0.6 * (S.reise && kam.D > 12 ? 0 : 1));
    const f = brenn(), sicht = {}, koerper = [], scheine = [], bahnen = [], noch = nochDa(), w10 = weite(); ["sonne"].concat(ALLE, "charon").forEach(a => { sicht[a] = deckkraft(a); });
    const sr = S.wo.sonne.r; scheine.push({ ort: [0, 0, 0], r: sr * 2.9, farbe: [1, 0.69, 0.23], alpha: 0.62 * noch }, { ort: [0, 0, 0], r: sr * 1.52, farbe: [1, 0.62, 0.18], alpha: noch, art: 1, winkel: S.zeit * 0.16, fein: 0.012 });
    // Von draußen ist unsere Sonne ein Stern unter vielen; in der Milchstraße zeigt ein Ring, welcher
    if (w10 > 2.1) { const g = kam.D / f; scheine.push({ ort: [0, 0, 0], r: 13 * g, farbe: [1, 0.86, 0.5], alpha: weich(2.1, 2.7, w10), vorn: true }, { ort: [0, 0, 0], r: 3.4 * g, farbe: [1, 0.96, 0.82], alpha: weich(2.1, 2.7, w10), vorn: true }); if (S.gal) scheine.push({ ort: [0, 0, 0], r: (15 + 2.5 * Math.sin(S.zeit * 3)) * g, farbe: GELB, alpha: weich(9, 9.8, w10), art: 2, fein: 0.05, vorn: true }); }
    if (noch > 0.01) ["sonne"].concat(ALLE, "charon").forEach(a => {
      const w = S.wo[a], A = ART[a], q = KARTE3D.punkt(w.p), r = q[2] > 0 ? w.r * f / q[2] : 0; koerper.push({ art: a, ort: w.p, r: w.r * aus(sicht[a]), dreh: S.dreh[a === "charon" ? "pluto" : a], kipp: A.kipp * GRAD, richtung: (A.richtung || 0) * GRAD, alpha: Math.min(1, sicht[a] * 5), rand: A.rand, ring: A.ring, licht: licht(w.p, r) });
      if (a !== "sonne") scheine.push({ ort: w.p, r: w.r * 1.7, farbe: A.rand, alpha: 0.55 * sicht[a] });
      // dünner Ring wie auf der Karte im Buch; gelb und gestrichelt, wo eine ganze Geschichte wartet
      if (a !== "sonne" && a !== "charon" && r > 2 && r < 70 && !S.flug && noch > 0.9) { const buch = ziele(a).some(z => !z.seite), R = w.r * 1.32 + 5 * q[2] / f, puls = buch && !S.an ? 1 + 0.06 * Math.sin(S.zeit * 3) : 1; scheine.push({ ort: w.p, r: R * puls / 0.93, farbe: buch ? GELB : HOLO, alpha: (buch ? 0.95 : 0.4) * sicht[a] * (1 - weich(40, 70, r)), art: buch ? 3 : 2, winkel: S.zeit * 0.4, fein: Math.min(0.1, 0.9 / (R * f / q[2])), vorn: true }); }
    });
    koerper.sort((a, b) => weg(a.ort, S.auge) - weg(b.ort, S.auge)); scheine.sort((a, b) => weg(b.ort, S.auge) - weg(a.ort, S.auge));
    if (noch > 0.01) KREISEN.forEach(a => { const an = S.an === a || (S.an === "mond" && a === "erde"), q = KARTE3D.punkt(S.wo[a].p), innen = a === "merkur" || a === "venus" || a === "erde" || a === "mars" ? 1 - weich(26, 60, kam.D) * 0.85 : 1; bahnen.push({ netz: netze[a], farbe: HOLO, alpha: (an ? 0.95 : 0.62) * innen * noch * (a !== "pluto" ? 1 : an ? weich(0.2, 0.9, kam.D) : weich(9, 26, kam.D)), dick: an ? 2 : 1.5, wo: S.wo[a].E / (2 * Math.PI), nah: kam.D * 0.12 }); });
    for (let i = S.wolken.length - 1; i >= 0; i--) { const w = S.wolken[i]; w.t += dt / w.d; if (w.t >= 1) S.wolken.splice(i, 1); }
    KARTE3D.bild({ koerper: koerper, bahnen: bahnen, scheine: scheine, guertel: 0.75 * weich(2.5, 5, kam.D) * (1 - weich(34, 70, kam.D)), raum: S.raum, zeit: S.zeit, galaxie: { alpha: weich(8.3, 9.5, w10), mittel: weich(5.8, 7.2, w10) * (1 - weich(8.9, 9.7, w10)) }, band: 1 - weich(7.2, 8.8, w10), nahsterne: 1 - weich(7.1, 8.1, w10), wolken: S.wolken.map(w => [w.p[0], w.p[1], w.p[2], w.g * (0.4 + 0.9 * aus(w.t)), 0.95 * (1 - weich(0.35, 1, w.t))]) });
    waageSchritt(dt); schilderSetzen(sicht); heimSetzen(); if (!S.flug || S.flug.stufe === "holen") geparkt(sicht);
  }
  // Licht kommt von der Sonne; ist ein Körper nur klein zu sehen, mischt sich Licht von vorn dazu, sonst sähe man oft nur die Nachtseite
  function licht(p, r) { const l = laenge(p) || 1, d = weg(p, S.auge) || 1, m = 0.62 * (1 - weich(34, 90, r)), v = [0, 1, 2].map(i => -p[i] / l * (1 - m) + (S.auge[i] - p[i]) / d * m), n = laenge(v) || 1; return [v[0] / n, v[1] / n, v[2] / n]; }

  // ---------- Finger, Maus, Tasten ----------
  function treffer(x, y) {
    let best = null, wert = 1e9; const f = brenn(), sicht = {}; if (S.gal) return null; ["sonne"].concat(ALLE).forEach(a => { sicht[a] = deckkraft(a); const q = KARTE3D.punkt(S.wo[a].p); if (q[2] <= 0 || sicht[a] < 0.4) return; const r = S.wo[a].r * f / q[2], d = Math.hypot(q[0] - x, q[1] - y); if (d < Math.max(r * 1.05, 27) && d - r * 0.6 < wert) { wert = d - r * 0.6; best = a; } }); return best;
  }
  // Zoomen: f < 1 näher. Ohne ausgesuchten Planeten geht es dorthin, wo die Finger sind; weit genug weg ist man wieder in der Übersicht
  function zoome(f, x, y) {
    if (S.flug || S.flach || unterwegs()) return; if (S.gal) { if (f < 0.985 && !S.reise) uebersicht(); return; } S.reise = null; S.beruehrt = true;
    S.druck = f > 1 && !S.an && kam.D >= WEITESTE * 0.99 ? S.druck + f - 1 : 0; if (S.druck > 0.32) { hinaus(); return; }      // am Rand noch weiter hinaus: zur Milchstraße
    if (f < 1 && !S.an && x !== undefined) { let best = null, wert = 1e9; ["sonne"].concat(ALLE).forEach(a => { const q = KARTE3D.punkt(S.wo[a].p); if (q[2] <= 0 || deckkraft(a) < 0.4 || anteil(a, kam.D * f) < 0.3) return; const d = Math.hypot(q[0] - x, q[1] - y); if (d < wert) { wert = d; best = a; } }); if (best && best !== "sonne" && wert < 90) { S.an = best; karteZeigen(best); vorlesen(best); pult(); } }
    const unten = S.an ? ART[S.an].r * 2.1 : 0.55; kam.D = klemm(kam.D * f, unten, WEITESTE);
    if (S.an && anteil(S.an, kam.D) < 0.12) uebersicht(true);
  }
  function eingaben() {
    const c = el("kaBild"), paar = () => { const p = Array.from(finger.values()); return { d: Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y), x: (p[0].x + p[1].x) / 2, y: (p[0].y + p[1].y) / 2 }; };
    c.addEventListener("pointerdown", e => { if (S.flug) { eile(); return; } try { c.setPointerCapture(e.pointerId); } catch (x) {} finger.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (finger.size === 1) { zug = { x: e.clientX, y: e.clientY, t: Date.now(), weit: 0 }; kam.vw = kam.vh = 0; } else if (finger.size === 2) { zug = Object.assign(paar(), { zwei: true, weit: 99 }); } });
    c.addEventListener("pointermove", e => {
      const p = finger.get(e.pointerId); if (!p) return; const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY;
      if (finger.size === 2) { const q = paar(); if (zug && zug.zwei && q.d > 10) zoome(zug.d / q.d, q.x, q.y); zug = Object.assign(q, { zwei: true, weit: 99 }); return; }
      if (!zug) return; zug.weit += Math.hypot(dx, dy); if (zug.weit < 7 || unterwegs()) return; S.reise = null; S.beruehrt = true; kam.w += dx * 0.0065; kam.hoch = klemm(kam.hoch + dy * 0.0055, 0.05, 1.45); const s = 60; kam.vw = kam.vw * 0.6 + dx * 0.0065 * s * 0.4; kam.vh = kam.vh * 0.6 + dy * 0.0055 * s * 0.4;
    });
    const hoch = e => { if (!finger.has(e.pointerId)) return; finger.delete(e.pointerId); if (e.type === "pointerup" && zug && !zug.zwei && zug.weit < 8 && Date.now() - zug.t < 600) { const a = treffer(e.clientX, e.clientY); if (a && a !== S.an) waehle(a); else if (a) vorlesen(a); } if (!finger.size) zug = null; else if (finger.size === 1) { const p = Array.from(finger.values())[0]; zug = { x: p.x, y: p.y, t: 0, weit: 99 }; } };
    c.addEventListener("pointerup", hoch); c.addEventListener("pointercancel", hoch);
    c.addEventListener("wheel", e => { e.preventDefault(); zoome(Math.exp(klemm(e.deltaY * (e.deltaMode ? 30 : 1), -240, 240) * 0.0016), e.clientX, e.clientY); }, { passive: false });
    el("sternkarte").addEventListener("click", e => { if (S.flug && !e.target.closest("button")) eile(); });
    document.addEventListener("keydown", e => {
      if (!S.offen) return; const i = ALLE.indexOf(S.an); if (e.key === "Escape") zurueck(); else if (S.flug) eile(); else if (e.key === "ArrowRight" || e.key === "ArrowLeft") waehle(ALLE[(i + (e.key === "ArrowRight" ? 1 : i < 0 ? 0 : -1) + ALLE.length) % ALLE.length]); else if (e.key === "+" || e.key === "ArrowUp") zoome(0.8); else if (e.key === "-" || e.key === "ArrowDown") zoome(1.25); else if (e.key === "Enter" && S.an && !(document.activeElement && document.activeElement.closest("#sternkarte button"))) { const z = ziele(S.an); if (z.length === 1) fliege(S.an, z[0]); } else return; e.preventDefault();
    });
    window.addEventListener("resize", () => { if (S.offen) masse(true); });
  }
  function eile() { const f = S.flug; if (f && f.stufe === "flug" && f.t > 0.12 && f.t < 0.86) f.t = 0.86; }              // Antippen während des Flugs: gleich ankommen

  // ---------- Auf und zu ----------
  // von: "regal" oder { id, nr } (Buchseite, von der man kommt); art: gleich diesen Körper aussuchen
  let gebaut = false, kennt = false;
  function oeffne(von, art) {
    if (!gebaut) { gebaut = true; S.flach = !KARTE3D.start(el("kaBild")); KARTE3D.aufVerlust = () => { if (S.offen) flachZeigen(); }; if (!S.flach) { netze = {}; KREISEN.forEach(a => { const n = 256, q = []; for (let i = 0; i < n; i++) q.push(bahnort(a, tageSeit(new Date()), i / n * 2 * Math.PI).p); netze[a] = KARTE3D.bahnNetz(q); }); } raketeBauen(); pultBauen(); schilderBauen(); eingaben(); el("kaRaum").innerHTML = '<svg viewBox="0 0 400 320" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' + F.zentrale({ fenster: F.weltall() + F.sternenfeld(200, 5) }) + F.r(-300, 0, 1000, 320, 0, "#0a0f33", 'opacity=".66"') + F.schein(200, 118, 190, "#2f9be8", 0.5, 0.8) + F.kartentisch(200, 238, 1, 0.5) + "</svg>"; }
    S.offen = true; S.von = von; S.an = null; S.gal = false; S.druck = 0; S.flug = S.reise = null; S.wolken = []; S.raffer = 1; S.beruehrt = false; S.raum = 0; S.namenAn = 0; S.heute = S.tag = tageSeit(new Date()); S.ort = LERNEN.lies("sternkarte", { ort: "erde" }).ort; if (!ART[S.ort]) S.ort = "erde"; finger.clear(); zug = null;
    document.body.classList.add("auf-karte"); LERNEN.zeige("sternkarte"); BUCH.merkeOrt(); el("sternkarte").classList.remove("fliegt", "nah", "all", "gal"); el("kaBlende").className = ""; el("kaZurueck").textContent = von === "regal" ? "📚" : "📖"; el("kaZurueck").setAttribute("aria-label", von === "regal" ? "Zum Bücherregal" : "Zurück ins Buch");
    FIGUREN.spr = BUCH.spr; crew(); schilderText(); titel(); pult(); musik(); karteZeigen(null);
    if (S.flach) { flachZeigen(); if (art) waehle(art); return; }
    S.auge = null; kam.T = [0, 0, 0]; kam.D = 6; orte(); masse(true); orte(); kam.hoch = 0.62; const w = guterWinkel(), still = ruhig();
    // Beim ersten Mal kommt man von ganz weit draußen herein: So sieht man, wie weit weg Neptun und Pluto sind
    kam.D = art || still ? uebersichtD() : kennt ? uebersichtD() * 2.2 : 140; kam.w = art || still ? w : w - (kennt ? 0.5 : 1.2); stelle(); orte(); if (art) waehle(art); else if (!still) fahre(null, uebersichtD(), w, 0.62, kennt ? 1.1 : 3.4); kennt = true;
    letzte = performance.now(); requestAnimationFrame(bild);
  }
  function titel() { const h = el("kaTitel"); h.lang = BUCH.spr; h.innerHTML = BUCH.ohneStriche(TEXT.frage[si()]); }
  function musik() { const an = BUCH.wahl().musik !== false; el("kaMusik").setAttribute("aria-pressed", an); MUSIK.spiele(an ? "karte" : ""); }
  function crew() {
    el("kaCrew").innerHTML = '<svg viewBox="0 0 400 150" preserveAspectRatio="xMidYMax meet" aria-hidden="true">' + F.monster("schlafi", { x: 262, y: 156, s: 0.5, schatten: false }) + F.monster("blinki", { x: 200, y: 160, s: 0.5, glimmt: "ruhig", augen: "stern", mund: "auf", schatten: false }) + F.siebmampfi({ x: 84, y: 196, s: 0.92, blick: [6, -8], mund: "zunge", armL: [16, 150], armR: [186, 60], schatten: false }) + F.monster("dampfi", { x: 326, y: 196, s: 0.88, blick: [-6, -8], mund: "auf", armL: [14, 60], armR: [184, 150], schatten: false }) + "</svg>";
  }
  function flachZeigen() { S.flach = true; el("sternkarte").classList.add("flach"); flachBild(); }
  function flachBild() {                                      // ohne WebGL2: die gezeichnete Karte aus dem Buch, draußen die gezeichnete Milchstraße
    el("kaFlach").innerHTML = '<svg viewBox="-190 -100 380 200" aria-hidden="true">' + (S.gal ? F.galaxie({ x: 0, y: 0, b: 182, flach: 0.52, still: true }) + F.k(60, 39, 4, "#ffcf3d", F.rand("#fff", 1.6)) + F.t(100, 60, t("da2"), 15, "#ffdc62") : F.sternenkarte({ x: 0, y: 0, b: 158, antippbar: true, pluto: true })) + "</svg>";
    Array.prototype.forEach.call(el("kaFlach").querySelectorAll(".ding"), d => { d.onclick = () => waehle(d.getAttribute("data-art")); });
  }
  function schliessen() { S.offen = false; S.gal = false; S.flug = S.reise = null; frage++; document.body.classList.remove("auf-karte"); el("sternkarte").classList.remove("fliegt"); el("kaBlende").className = ""; MUSIK.leiser(false); }
  // Zurück: vom Planeten in die Übersicht, von dort ins Buch oder ins Regal
  function zurueck(ganz) { if ((S.an || S.gal) && !S.flug && !ganz) { TOENE.tipp(); uebersicht(); BUCH.merkeOrt(); return; } const v = S.von; schliessen(); if (v && v.id) BUCH.oeffne(v.id, v.nr); else BUCH.regal(); }

  // Eingang im Regal: ein Streifen Weltall mit Sonne, Planeten und der Rakete
  function eingang() {
    const k = el("rgKarte"), b = el("rgKarteBild"); k.lang = BUCH.spr; k.querySelector("b").textContent = BUCH.ohneStriche(TEXT.frage[si()]); if (b.firstChild) return;
    let h = '<linearGradient id="kaVerlauf" x1="0" x2="1"><stop offset="0" stop-color="#10163c"/><stop offset="1" stop-color="#3a2f78"/></linearGradient><rect x="-1400" width="2100" height="160" fill="url(#kaVerlauf)"/>', z = 77; const w = () => { z = (z * 16807) % 2147483647; return z / 2147483647; };
    for (let i = 0; i < 150; i++) h += F.k(w() * 2000 - 1300, w() * 160, 0.7 + w() * 1.3, i % 4 ? "#fff6c9" : "#bfe3ff", i % 3 ? 'opacity=".6"' : "");
    [78, 112, 178, 262].forEach(r => { h += F.e(640, 80, r, r * 0.46, "none", F.rand("#8ff0ff", 1.6) + ' opacity=".5"'); });
    h += F.weltsonne(640, 80, 44, 18) + F.planet("merkur", 566, 92, 7) + F.planet("venus", 548, 53, 11) + F.planet("erde", 482, 40, 16) + F.mond(507, 22, 5.5) + F.planet("mars", 494, 124, 12) + F.planet("saturn", 382, 40, 15) + F.reiserakete({ x: 398, y: 132, s: 0.33, dreh: 58 }, { augen: "froh", mund: "auf" }, F.handstand({ augen: "froh", mund: "lach" }));
    b.innerHTML = '<svg viewBox="0 0 640 160" preserveAspectRatio="xMaxYMid slice">' + h + "</svg>";
  }

  // Bilder auf dem Knopf unter + und −: hinaus zur Milchstraße, von dort heim zur Sonne
  const wirbel = () => [0, 180].map(w => F.g(F.l("M4 -4 C14 -22 40 -14 38 6 C36 26 8 32 -14 26", "#a5efff", 9, 'opacity=".9"') + F.l("M4 -4 C14 -22 40 -14 38 6 C36 26 8 32 -14 26", "#ffd3f0", 3.4), "rotate(" + w + ")")).join("") + F.k(0, 0, 11, "#fff3c4") + F.k(0, 0, 6.5, "#ffffff");
  const heimbild = () => F.e(0, 0, 42, 19, "none", F.rand("#8ff0ff", 3.4)) + F.weltsonne(0, 0, 15, 10) + F.k(37, 10, 7, "#56b3ee");
  function init() {
    el("kaGal").innerHTML = '<svg class="hin" viewBox="-50 -50 100 100" aria-hidden="true">' + wirbel() + '</svg><svg class="heim" viewBox="-50 -50 100 100" aria-hidden="true">' + heimbild() + "</svg>";
    el("kaZurueck").onclick = () => zurueck(true); el("kaMusik").onclick = () => { BUCH.setzeWahl("musik", BUCH.wahl().musik === false); musik(); };
    el("kaWaage").onclick = schalten; el("kaNah").onclick = () => { TOENE.tipp(); stufe(0.55); }; el("kaWeit").onclick = () => { TOENE.tipp(); stufe(1.8); }; el("kaGal").onclick = () => { if (S.flug) return; if (S.gal) { TOENE.tipp(); uebersicht(); } else hinaus(); };
  }
  // Knöpfe + und −: ein Stück fahren statt springen. In der Übersicht führt − stufenweise hinaus bis zum Pluto und noch einmal gedrückt zur Milchstraße
  function stufe(f) { if (S.flug || S.flach || unterwegs()) return; if (S.gal) { if (f < 1) uebersicht(); return; } S.beruehrt = true; if (f > 1 && !S.an && (S.reise ? Math.exp(S.reise.D1) : kam.D) > WEITESTE * 0.99) { hinaus(); return; } const D = klemm((S.reise ? Math.exp(S.reise.D1) : kam.D) * f, S.an ? ART[S.an].r * 2.1 : 1.2, WEITESTE); if (S.an && anteil(S.an, D) < 0.12) { S.an = null; karteZeigen(null); pult(); frage++; STIMME.still(); } fahre(S.an, D, kam.w, kam.hoch, 0.55); S.reise.bogen = 0; }

  // Texte, die auf Koreanisch gesprochen werden (für BUCH.aufnahmen)
  const gesprochen = () => ["sonne"].concat(ALLE, "milchstrasse").reduce((l, a) => l.concat(NAME[a][2], SATZ[a][2]), []);
  return { eingang: eingang, oeffne: oeffne, zurueck: zurueck, waehle: waehle, fliege: fliege, uebersicht: uebersicht, ziele: ziele, init: init, schritt: schritt, stelle: stelle, S: S, kam: kam, ART: ART, ALLE: ALLE, NAME: NAME, SATZ: SATZ, TEXT: TEXT, bahnort: bahnort, mondwinkel: mondwinkel, tageSeit: tageSeit, gesprochen: gesprochen, hinaus: hinaus, eile: eile, treffer: treffer, zoome: zoome };
})();
