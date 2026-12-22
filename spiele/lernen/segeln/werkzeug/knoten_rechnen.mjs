// knoten_rechnen.mjs — rechnet aus den Bauplänen unten die Seilverläufe der Knoten und schreibt sie nach ../formen.js.
// Aufruf im Hauptverzeichnis:  node spiele/lernen/segeln/werkzeug/knoten_rechnen.mjs        (nur Node, keine Pakete)
// Einzelne Knoten beim Arbeiten:  NUR=palstek node …/knoten_rechnen.mjs   (die übrigen bleiben, wie sie in formen.js stehen)
//
// Bauplan eines Knotens
//   seile     je Seil: r Halbmesser, p Stützpunkte [x, y] oder [x, y, z] vom festen zum losen Ende (x nach rechts, y nach oben, z zum Betrachter),
//             k  eine Angabe je Kreuzung, in der Reihenfolge, in der das Ende sie erreicht: o = drüber, u = drunter.
//             Abschnitte zwischen zwei Punkten mit eigenem z (Törns um Poller, Klampe, Stange) brauchen keine Angabe, dort zählt das z.
//   dinge     worum geknotet wird; werden gezeichnet (seil.js) und halten beim Rechnen Abstand
//   schritte  bis zu welchem Stützpunkt (auch mit Komma) jedes Seil in diesem Schritt liegt
//   zug       wohin die Enden beim Festziehen gezogen werden (start festes, ende loses Ende)
//             schieb verschiebt das Ergebnis (Achtknoten bis vor die Öse), mindest begrenzt das Kürzen (Klampe), geduld rechnet länger,
//             traege lässt die Lose, wo sie ist (sonst zöge sich die Bucht des Slipsteks von selbst auf)
//   halt      unsichtbare Hindernisse beim Festziehen (zum Beispiel, damit das Auge des Palsteks offen bleibt)
// Rechengang: Kurve durch die Stützpunkte legen, Kreuzungen suchen und mit o/u in die Höhe bringen, das Seil sich selbst ausweichen lassen
// (locker), danach an den Enden ziehen, bis es anliegt (fest). Zwischenbilder des Festziehens werden mitgeschrieben.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { BAUPLAN } from "./bauplan.mjs";

const HIER = path.dirname(fileURLToPath(import.meta.url)), ZIEL = path.join(HIER, "..", "formen.js");
const DS = 1.2, BILDER = 5;                                                 // Abstand der Rechenpunkte, Zwischenbilder beim Festziehen
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], len = a => Math.hypot(a[0], a[1], a[2]);

// ---------- Kurve durch die Stützpunkte (Catmull-Rom, zentripetal), Punkte in gleichem Abstand ----------
function kurve(seil) {
  const P = seil.p.map(q => [q[0], q[1], q[2] === undefined ? 0 : q[2]]), n = P.length, fein = [];
  const spiegel = (a, b) => [2 * a[0] - b[0], 2 * a[1] - b[1], 2 * a[2] - b[2]];
  for (let i = 0; i < n - 1; i++) {
    const p0 = i ? P[i - 1] : spiegel(P[0], P[1]), p1 = P[i], p2 = P[i + 1], p3 = i + 2 < n ? P[i + 2] : spiegel(P[n - 1], P[n - 2]);
    const t1 = Math.sqrt(len(sub(p1, p0))) || 1e-3, t2 = t1 + (Math.sqrt(len(sub(p2, p1))) || 1e-3), t3 = t2 + (Math.sqrt(len(sub(p3, p2))) || 1e-3);
    for (let s = 0; s < 40; s++) {
      const t = t1 + (t2 - t1) * s / 40, mix = (a, b, ta, tb) => a.map((v, k) => v * (tb - t) / (tb - ta) + b[k] * (t - ta) / (tb - ta));
      const a1 = mix(p0, p1, 0, t1), a2 = mix(p1, p2, t1, t2), a3 = mix(p2, p3, t2, t3), b1 = mix(a1, a2, 0, t2), b2 = mix(a2, a3, t1, t3);
      fein.push({ q: mix(b1, b2, t1, t2), i: i + s / 40 });
    }
  }
  fein.push({ q: P[n - 1].slice(), i: n - 1 });
  // gleichmäßig abtasten; idx = Stützpunktnummer mit Komma, eig = Höhe selbst angegeben
  let laenge = 0; const s = [0]; for (let i = 1; i < fein.length; i++) { laenge += len(sub(fein[i].q, fein[i - 1].q)); s.push(laenge); }
  const N = Math.max(8, Math.round(laenge / DS)), aus = []; let j = 0;
  for (let i = 0; i <= N; i++) {
    const w = laenge * i / N; while (j < s.length - 2 && s[j + 1] < w) j++;
    const f = (w - s[j]) / ((s[j + 1] - s[j]) || 1), a = fein[j], b = fein[j + 1], idx = a.i + (b.i - a.i) * f, k = Math.min(n - 2, Math.floor(idx));
    aus.push({ q: a.q.map((v, m) => v + (b.q[m] - v) * f), idx, eig: seil.p[k][2] !== undefined && seil.p[k + 1][2] !== undefined });
  }
  return { q: aus.map(x => x.q), idx: aus.map(x => x.idx), eig: aus.map(x => x.eig), r: seil.r, laenge };
}

// ---------- Kreuzungen in der Draufsicht ----------
export function kreuzungen(S) {
  const aus = [];
  S.forEach((A, a) => S.forEach((B, b) => {
    if (b > a) return;
    for (let i = 0; i < A.q.length - 1; i++) for (let j = 0; j < B.q.length - 1; j++) {
      if (a === b && j > i - 3) break;
      const p = A.q[i], p2 = A.q[i + 1], q = B.q[j], q2 = B.q[j + 1];
      const d = (p2[0] - p[0]) * (q2[1] - q[1]) - (p2[1] - p[1]) * (q2[0] - q[0]); if (Math.abs(d) < 1e-9) continue;
      const t = ((q[0] - p[0]) * (q2[1] - q[1]) - (q[1] - p[1]) * (q2[0] - q[0])) / d, u = ((q[0] - p[0]) * (p2[1] - p[1]) - (q[1] - p[1]) * (p2[0] - p[0])) / d;
      if (t < 0 || t >= 1 || u < 0 || u >= 1) continue;
      aus.push({ a, i: i + t, b, j: j + u, x: p[0] + (p2[0] - p[0]) * t, y: p[1] + (p2[1] - p[1]) * t, dz: (p[2] + (p2[2] - p[2]) * t) - (q[2] + (q2[2] - q[2]) * u) });
    }
  }));
  return aus.sort((x, y) => x.a - y.a || x.i - y.i);
}

// ---------- Höhe aus o und u ----------
function hoehe(plan, S, name) {
  const K = kreuzungen(S), vorgabe = S.map(() => []), rest = plan.seile.map(s => (s.k || "").split(""));
  K.forEach(c => {
    const A = S[c.a], B = S[c.b], ia = Math.round(c.i), ib = Math.round(c.j);
    if (A.eig[ia] && B.eig[ib]) return;                                    // beide Höhen stehen im Bauplan
    const z = rest[c.a].shift(); if (z !== "o" && z !== "u") { console.log("  " + name + ": zu wenige Angaben in k, Kreuzung bei " + c.x.toFixed(0) + "/" + c.y.toFixed(0) + " (Punkt " + A.idx[ia].toFixed(1) + " über Punkt " + B.idx[ib].toFixed(1) + ")"); return; }
    const v = z === "o" ? 1 : -1, d = (A.r + B.r) * 1.12;
    if (A.eig[ia]) vorgabe[c.b].push([c.j, A.q[ia][2] - v * d]);
    else if (B.eig[ib]) vorgabe[c.a].push([c.i, B.q[ib][2] + v * d]);
    else { vorgabe[c.a].push([c.i, v * d / 2]); vorgabe[c.b].push([c.j, -v * d / 2]); }
  });
  rest.forEach((r, i) => { if (r.length) console.log("  " + name + ": " + r.length + " Angaben in k zu viel (Seil " + (i + 1) + ")"); });
  S.forEach((A, a) => {
    const v = vorgabe[a].slice(); A.q.forEach((q, i) => { if (A.eig[i]) v.push([i, q[2]]); });
    v.sort((x, y) => x[0] - y[0]); const weit = 9 / DS, alle = [];
    v.forEach((x, i) => { const l = v[i - 1], r = v[i + 1]; if (!l || x[0] - l[0] > 2 * weit) alle.push([x[0] - weit, 0]); alle.push(x); if (!r || r[0] - x[0] > 2 * weit) alle.push([x[0] + weit, 0]); });
    A.q.forEach((q, i) => {
      if (A.eig[i]) return; let k = 0; while (k < alle.length && alle[k][0] < i) k++;
      const l = alle[k - 1], r = alle[k]; if (!l || !r) { q[2] = l ? l[1] : r ? r[1] : 0; return; }
      const f = (i - l[0]) / ((r[0] - l[0]) || 1); q[2] = l[1] + (r[1] - l[1]) * (f * f * (3 - 2 * f));
    });
  });
}

// ---------- Hindernisse: Walze oder Balken (a bis b, Halbmesser r), Ring ----------
function weiche(q, r, H) {
  for (const h of H) {
    if (h.art === "ring") {
      const dx = q[0] - h.m[0], dy = q[1] - h.m[1], d = Math.hypot(dx, dy) || 1e-6, kx = h.m[0] + dx / d * h.R, ky = h.m[1] + dy / d * h.R, v = [q[0] - kx, q[1] - ky, q[2]], l = len(v) || 1e-6, soll = h.r + r;
      if (l < soll) for (let k = 0; k < 3; k++) q[k] += v[k] / l * (soll - l);
    } else {
      const ab = sub(h.b, h.a), aq = sub(q, h.a), L = ab[0] ** 2 + ab[1] ** 2 + ab[2] ** 2, t = Math.max(0, Math.min(1, (aq[0] * ab[0] + aq[1] * ab[1] + aq[2] * ab[2]) / L));
      const v = [aq[0] - ab[0] * t, aq[1] - ab[1] * t, aq[2] - ab[2] * t], l = len(v) || 1e-6, soll = (h.r2 === undefined ? h.r : h.r + (h.r2 - h.r) * t) + r;
      if (l < soll) for (let k = 0; k < 3; k++) q[k] += v[k] / l * (soll - l);
    }
  }
}

// ---------- ein Rechenschritt: Abstände halten, sich selbst und den Dingen ausweichen, etwas steif sein ----------
function schritt(S, H, o) {
  for (const A of S) {
    const q = A.q, n = q.length;
    if (o.steif) for (let i = 1; i < n - 1; i++) { if (A.fest && A.fest[i]) continue; for (let k = 0; k < 3; k++) q[i][k] += o.steif * ((q[i - 1][k] + q[i + 1][k]) / 2 - q[i][k]); }
    if (o.heim) for (let i = 1; i < n - 1; i++) { q[i][0] += o.heim * (A.heim[i][0] - q[i][0]); q[i][1] += o.heim * (A.heim[i][1] - q[i][1]); }
    for (let w = 0; w < o.laengen; w++) for (let ii = 0; ii < n - 1; ii++) {
      const i = w % 2 ? n - 2 - ii : ii, a = q[i], b = q[i + 1], d = sub(b, a), l = len(d) || 1e-6, f = (l - A.ds) / l, wa = i === 0 && !A.frei0 ? 0 : 1, wb = i === n - 2 && !A.freiN ? 0 : 1, s = wa + wb; if (!s) continue;
      for (let k = 0; k < 3; k++) { a[k] += d[k] * f * wa / s; b[k] -= d[k] * f * wb / s; }
    }
  }
  for (let w = 0; w < o.stoss; w++) {
    S.forEach((A, a) => S.forEach((B, b) => {
      if (b > a) return; const D = (A.r + B.r) * o.dick, D2 = D * D, weg = Math.ceil(D * 1.75 / A.ds), nb = B.q.length;
      for (let i = 0; i < A.q.length; i++) {
        const p = A.q[i], bis = a === b ? i - weg : nb;
        for (let j = 0; j < bis; j++) {
          const q = B.q[j], x = p[0] - q[0]; if (x > D || x < -D) continue; const y = p[1] - q[1]; if (y > D || y < -D) continue; const z = p[2] - q[2], l2 = x * x + y * y + z * z; if (l2 >= D2) continue;
          const l = Math.sqrt(l2) || 1e-6, f = (D - l) / l, fa = A.starr || i === 0 ? 0 : 1, fb = B.starr || j === 0 ? 0 : 1, s = fa + fb; if (!s) continue;
          p[0] += x * f * fa / s; p[1] += y * f * fa / s; p[2] += z * f * fa / s; q[0] -= x * f * fb / s; q[1] -= y * f * fb / s; q[2] -= z * f * fb / s;
        }
      }
    }));
    for (const A of S) if (!A.starr) for (let i = 1; i < A.q.length; i++) weiche(A.q[i], A.r, H);
  }
}
// Rechenpunkte auf dem Verlauf wieder gleichmäßig verteilen: So rutscht das Seil ohne Reibung durch den Knoten, und die Lose verteilt sich
function verteile(A) {
  const q = A.q, n = q.length, s = [0]; for (let i = 1; i < n; i++) s.push(s[i - 1] + len(sub(q[i], q[i - 1])));
  const L = s[n - 1], aus = [q[0].slice()]; let j = 0;
  for (let i = 1; i < n - 1; i++) { const w = L * i / (n - 1); while (s[j + 1] < w) j++; const f = (w - s[j]) / ((s[j + 1] - s[j]) || 1); aus.push(q[j].map((v, k) => v + (q[j + 1][k] - v) * f)); }
  aus.push(q[n - 1].slice()); A.q = aus; return L;
}
const kopie = S => S.map(A => A.q.map(q => q.slice()));
function eng(S) {                                                          // engste Stelle zwischen zwei Seilstücken, 1 = sie berühren sich gerade
  let m = 9; S.forEach((A, a) => S.forEach((B, b) => { if (b > a) return; const D = A.r + B.r, weg = Math.ceil(D * 1.75 / A.ds); A.q.forEach((p, i) => { const bis = a === b ? i - weg : B.q.length; for (let j = 0; j < bis; j++) { const l = len(sub(p, B.q[j])) / D; if (l < m) m = l; } }); })); return m;
}

function rechne(name, plan) {
  const S = plan.seile.map(kurve); hoehe(plan, S, name);
  const H = (plan.dinge || []).flatMap(d => d.form.slice(1).map((q, i) => ({ a: d.form[i].slice(0, 3), b: q.slice(0, 3), r: d.form[i][3], r2: q[3] })));
  S.forEach((A, a) => { A.ds = A.laenge / (A.q.length - 1); A.heim = A.q.map(q => q.slice()); A.starr = !!plan.seile[a].starr; });
  const vorher = kreuzungen(S).map(c => Math.sign(c.dz)).join();
  for (let i = 0; i < 500; i++) schritt(S, H, { steif: .06, heim: .05, laengen: 1, stoss: 2, dick: 1.03 });
  const K = kreuzungen(S), locker = kopie(S), dichtL = eng(S);
  if (plan.gleich !== false && K.map(c => Math.sign(c.dz)).join() !== vorher) console.log("  " + name + ": Kreuzungen haben sich beim Auflockern geändert");
  // Festziehen: Die Seile werden gleichmäßig kürzer, die Enden halten ihre Stelle (das lose Ende wandert vorher an sein Ziel), bis die Seile gespannt anliegen
  let bilder = []; const Z = plan.zug; let fertig = null, dichtF = 0;
  if (Z) {
    const H2 = H.concat(plan.halt || []), n = Z.schritte || 14000, alle = [];
    S.forEach((A, a) => { const z = Z[plan.seile[a].id] || {}, e = A.q.length - 1; A.von = [A.q[0].slice(), A.q[e].slice()]; A.nach = [z.start || A.von[0], z.ende || A.von[1]]; A.zaeh = 0; A.fertig = false; });
    for (let i = 1; i <= n; i++) {
      const f = Math.min(1, i / 2500), g = f * f * (3 - 2 * f);
      S.forEach(A => { if (A.starr) return; for (let k = 0; k < 3; k++) { A.q[0][k] = A.von[0][k] + (A.nach[0][k] - A.von[0][k]) * g; A.q[A.q.length - 1][k] = A.von[1][k] + (A.nach[1][k] - A.von[1][k]) * g; } });
      schritt(S, H2, { steif: Z.steif === undefined ? .08 : Z.steif, heim: 0, laengen: Z.laengen || 5, stoss: 3, dick: 1 });
      // kürzer machen, solange das Seil nachgibt; bleibt es gespannt, liegt es an
      if (i % 10 === 0) S.forEach(A => { if (A.starr || A.fertig) return; let L = 0; if (Z.traege) for (let j = 0; j < A.q.length - 1; j++) L += len(sub(A.q[j + 1], A.q[j])); else L = verteile(A); const d = L / (A.ds * (A.q.length - 1)); if (d < (Z.spannung || 1.006)) { A.ds *= .9975; A.zaeh = 0; if (Z.mindest && A.ds * (A.q.length - 1) / A.laenge < Z.mindest) A.fertig = true; } else if (f >= 1 && ++A.zaeh > (Z.geduld || 45)) A.fertig = true; });
      if (i % 40 === 0) alle.push(kopie(S));
      if (S.every(A => A.starr || A.fertig)) break;
    }
    for (let i = 0; i < 300; i++) schritt(S, H2, { steif: .05, heim: 0, laengen: 2, stoss: 3, dick: 1 });
    fertig = kopie(S); for (let i = 1; i < BILDER; i++) bilder.push(alle[Math.round(alle.length * i / BILDER) - 1]); bilder.push(fertig); dichtF = eng(S);
    if (Z.schieb) bilder = bilder.map((b, i) => { const g = (i + 1) / BILDER, f = g * g; return b.map(q => q.map(p => p.map((v, k) => v + Z.schieb[k] * f))); });   // Knoten bis vor die Öse ziehen
  }
  // Schritte: Stützpunktnummer -> Anteil der Seillänge
  const anteil = (a, idx) => { const I = S[a].idx; let i = 0; while (i < I.length - 1 && I[i] < idx) i++; return +(i / (I.length - 1)).toFixed(4); };
  const schritte = plan.schritte.map(s => plan.seile.map((x, a) => s[x.id] === undefined ? 0 : s[x.id] === true ? 1 : anteil(a, s[x.id])));
  const knapp = Q => Q.map(q => { const aus = []; for (let i = 0; i < q.length; i += 2) aus.push(q[i]); if ((q.length - 1) % 2) aus.push(q[q.length - 1]); return aus.map(v => v.map(w => Math.round(w * 10) / 10)).flat(); });
  // Kreuzungen im Ablauf: wann liegt welches Seilstück? tau = Schritt + Anteil im Schritt
  const tau = (a, f) => { let vor = 0; for (let s = 0; s < schritte.length; s++) { const b = schritte[s][a]; if (f <= b + 1e-9) return s + (b > vor ? (f - vor) / (b - vor) : 0); vor = b; } return schritte.length; };
  const lagen = K.filter(c => !(S[c.a].eig[Math.round(c.i)] && S[c.b].eig[Math.round(c.j)] && plan.spiel === false)).map(c => {
    const fa = c.i / (S[c.a].q.length - 1), fb = c.j / (S[c.b].q.length - 1), ta = tau(c.a, fa), tb = tau(c.b, fb), oben = c.dz > 0, spaeterA = ta >= tb;
    return { t: +Math.max(ta, tb).toFixed(3), s: spaeterA ? c.a : c.b, f: +(spaeterA ? fa : fb).toFixed(4), o: spaeterA ? oben : !oben, x: Math.round(c.x * 10) / 10, y: Math.round(c.y * 10) / 10 };
  }).sort((x, y) => x.t - y.t);
  console.log(name.padEnd(18) + " Punkte " + S.map(A => A.q.length).join("+") + ", Kreuzungen " + lagen.map(l => l.o ? "o" : "u").join("") + ", Abstand locker " + dichtL.toFixed(2) + (fertig ? ", fest " + dichtF.toFixed(2) + ", Länge " + S.map(A => (A.ds * (A.q.length - 1) / A.laenge).toFixed(2) + (A.starr || A.fertig ? "" : "!")).join("/") : ""));
  return { r: plan.seile.map(s => s.r), dinge: plan.dinge ? plan.dinge.map(d => ({ stoff: d.stoff, form: d.form.map(q => q.map(w => Math.round(w * 10) / 10)) })) : undefined, starr: plan.seile.some(s => s.starr) ? plan.seile.map(s => s.starr ? 1 : 0) : undefined, locker: knapp(locker), fest: bilder.map(knapp), schritte, lagen };
}

// ---------- Ablauf ----------
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const nur = process.env.NUR, alt = {};
  if (nur && fs.existsSync(ZIEL)) Object.assign(alt, JSON.parse(/=\s*(\{[\s\S]*\});/.exec(fs.readFileSync(ZIEL, "utf8"))[1]));
  const aus = {};
  Object.keys(BAUPLAN).forEach(n => { aus[n] = nur && !nur.split(",").includes(n) && alt[n] ? alt[n] : rechne(n, BAUPLAN[n]); });
  fs.writeFileSync(ZIEL, "// formen.js — Seilverläufe der Knoten, gerechnet von werkzeug/knoten_rechnen.mjs aus werkzeug/bauplan.mjs; nicht von Hand ändern.\n" +
    "// r Halbmesser je Seil; locker und fest (Zwischenbilder des Festziehens) je Seil als Liste x,y,z,x,y,z …; schritte Anteil der Seillänge je Schritt und Seil;\n" +
    "// lagen Kreuzungen im Ablauf: t Schritt mit Komma, s Seil, f Anteil der Seillänge, o drüber (true) oder drunter, x/y Ort\n" +
    "var SEGELN_FORMEN = {\n" + Object.keys(aus).map(n => JSON.stringify(n) + ": " + JSON.stringify(aus[n])).join(",\n") + "\n};\n");
  console.log("formen.js: " + Math.round(fs.statSync(ZIEL).size / 1024) + " KB");
}
