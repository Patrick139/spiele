// knoten_pruefen.mjs — prüft mathematisch, ob die gezeichneten Knoten aus formen.js wirklich die sind, die daneben stehen.
// Jedes Seil wird zu einer geschlossenen Linie ergänzt; daraus wird das Jones-Polynom gerechnet. Es ändert sich nicht, wenn man am Seil zupft,
// wohl aber, wenn irgendwo „drüber“ und „drunter“ vertauscht ist. Damit fällt auch auf, wenn beim Festziehen ein Seil durch das andere rutscht.
// Benutzt von tests/pruefe.mjs; einzeln:  node spiele/lernen/segeln/werkzeug/knoten_pruefen.mjs
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const punkte = l => { const a = []; for (let i = 0; i < l.length; i += 3) a.push([l[i], l[i + 1], l[i + 2]]); return a; };

// Geschlossene Linien (Punkte x, y, z; gesehen von oben) → Jones-Polynom als Text, etwa "-1A-16 1A-12 1A-4" für den Überhandknoten
export function jones(linien) {
  const X = [];                                                              // Kreuzungen in der Ansicht von oben
  linien.forEach((A, a) => linien.forEach((B, b) => {
    if (b > a) return; const n = A.length, m = B.length;
    for (let i = 0; i < n; i++) for (let j = 0; j < (a === b ? i - 1 : m); j++) {
      if (a === b && i === n - 1 && j === 0) continue;
      const p = A[i], p2 = A[(i + 1) % n], q = B[j], q2 = B[(j + 1) % m], d = (p2[0] - p[0]) * (q2[1] - q[1]) - (p2[1] - p[1]) * (q2[0] - q[0]); if (Math.abs(d) < 1e-12) continue;
      const t = ((q[0] - p[0]) * (q2[1] - q[1]) - (q[1] - p[1]) * (q2[0] - q[0])) / d, u = ((q[0] - p[0]) * (p2[1] - p[1]) - (q[1] - p[1]) * (p2[0] - p[0])) / d;
      if (t < 0 || t >= 1 || u < 0 || u >= 1) continue;
      const oben = p[2] + (p2[2] - p[2]) * t > q[2] + (q2[2] - q[2]) * u;
      X.push({ v: [[a, i + t, oben], [b, j + u, !oben]], ri: [[p2[0] - p[0], p2[1] - p[1]], [q2[0] - q[0], q2[1] - q[1]]], rein: [], raus: [] });
    }
  }));
  let kanten = 0;                                                            // Seilstücke zwischen den Kreuzungen durchnummerieren
  linien.forEach((_, c) => { const v = []; X.forEach(x => x.v.forEach((w, s) => { if (w[0] === c) v.push([w[1], x, s]); })); v.sort((x, y) => x[0] - y[0]); const start = kanten; v.forEach(([, x, s], i) => { x.rein[s] = kanten; x.raus[s] = i === v.length - 1 ? start : kanten + 1; kanten++; }); });
  let dreh = 0;
  const K = X.map(x => { const u = x.v[0][2] ? 1 : 0, o = 1 - u, k = x.ri[u][0] * x.ri[o][1] - x.ri[u][1] * x.ri[o][0]; dreh += k > 0 ? -1 : 1; return k > 0 ? [x.rein[u], x.rein[o], x.raus[u], x.raus[o]] : [x.rein[u], x.raus[o], x.raus[u], x.rein[o]]; });
  const mal = (P, Q) => { const R = {}; for (const a in P) for (const b in Q) R[+a + +b] = (R[+a + +b] || 0) + P[a] * Q[b]; return R; }, D = [{ 0: 1 }], summe = {}, V = {};
  for (let i = 1; i < 40; i++) D.push(mal(D[i - 1], { 2: -1, "-2": -1 }));
  for (let s = 0; s < 1 << K.length; s++) {                                  // Kauffman-Klammer: jede Kreuzung auf beide Arten auflösen, Schleifen zählen
    const e = Array.from({ length: kanten }, (_, i) => i), f = x => { while (e[x] !== x) x = e[x] = e[e[x]]; return x; }; let schleifen = kanten, a = 0;
    const eins = (x, y) => { x = f(x); y = f(y); if (x !== y) { e[x] = y; schleifen--; } };
    K.forEach((c, i) => { if (s >> i & 1) { a--; eins(c[0], c[3]); eins(c[1], c[2]); } else { a++; eins(c[0], c[1]); eins(c[2], c[3]); } });
    const P = D[schleifen - 1]; for (const x in P) summe[+x + a] = (summe[+x + a] || 0) + P[x];
  }
  for (const x in summe) if (summe[x]) V[+x - 3 * dreh] = summe[x] * (dreh % 2 ? -1 : 1);
  return Object.keys(V).map(Number).sort((a, b) => a - b).map(x => V[x] + "A" + x).join(" ");
}
const spiegel = s => s.split(" ").map(t => { const m = /^(-?\d+)A(-?\d+)$/.exec(t); return [-m[2], m[1]]; }).sort((a, b) => a[0] - b[0]).map(t => t[1] + "A" + t[0]).join(" ");
const zahlen = s => s.replace(/A-?\d+/g, "");                                // nur die Vorzahlen: gleich, wenn sich nur die Laufrichtung einer Linie unterscheidet

// Enden schließen: hoch über (z = 1000) oder tief unter dem Bild zurück zum Anfang
const bogen = (von, nach, z, weg) => [[von[0], von[1], z], ...weg.map(p => [p[0], p[1], z]), [nach[0], nach[1], z]];
const zu = (q, z = 1000) => { const a = q[0], b = q[q.length - 1]; return q.concat(bogen(b, a, z, [[b[0] + 1.37, 300], [a[0] - 300, 300], [a[0] - 300, a[1]]])); };
const oben = (q, y) => { const a = q[0], b = q[q.length - 1]; return q.concat(bogen(b, a, 1000, [[b[0] + 1.3, y], [a[0] - 1.7, y]])); };
// Pfahl oder gespannte Leine als eigene geschlossene Linie
const stab = (p, q) => { const d = [q[0] - p[0], q[1] - p[1]], l = Math.hypot(...d), s = [-d[1] / l * 700, d[0] / l * 700], u = (r, k, m) => [r[0] + d[0] * 5 * k + s[0] * m, r[1] + d[1] * 5 * k + s[1] * m, -2000]; return [p, q, u(q, 1, 0), u(q, 1, 1), u(p, -1, 1), u(p, -1, 0)]; };
// Kreuzknoten und Altweiberknoten: beide Leinen an den losen und an den festen Enden verbinden
const paar = ([a, b]) => { const e = b[b.length - 1], f = a[a.length - 1]; return b.concat(bogen(e, f, 1000, [[e[0] + 3, 200], [f[0] - 3, 200]]), a.slice().reverse(), bogen(a[0], b[0], -1000, [[a[0][0] - 5, -200], [b[0][0] + 5, -200]])); };
// Schotstek so schließen, dass ein Palstek daraus wird (er hat denselben Aufbau)
const alsPalstek = ([a, b], z) => { const e = a[a.length - 1], f = b[b.length - 1]; return b.concat(bogen(f, a[0], f[2], [[f[0] + 1, 150], [-150, 150], [-150, a[0][1]]]), a, bogen(e, b[0], z, [[e[0] - 2, 300], [300, 300], [300, b[0][1]]])); };

export function pruefeKnoten(F) {
  const fehler = [], soll = (ok, text) => { if (!ok) fehler.push(text); };
  const lagen = n => [F[n].locker].concat(F[n].fest).map(s => s.map(punkte));   // locker und alle Bilder beim Festziehen
  const alle = (n, f) => lagen(n).map(S => f(S)), gleich = (n, werte) => soll(werte.every(w => w === werte[0]), n + ": Beim Festziehen ändert sich der Knoten");
  const drei = "-1A-16 1A-12 1A-4";                                            // Kleeblattschlinge = Überhandknoten
  const rein = (n, f) => { const w = alle(n, f); gleich(n, w); return w[0]; };

  soll(rein("acht", S => jones([zu(S[0])])) === "1A-8 -1A-4 1A0 -1A4 1A8", "acht: ist kein Achtknoten");
  soll([drei, spiegel(drei)].includes(rein("ueberhand", S => jones([zu(S[0])]))), "ueberhand: ist kein Überhandknoten");
  const kreuz = rein("kreuzknoten", S => jones([paar(S)])), alt = rein("altweiber", S => jones([paar(S)]));
  soll(kreuz === "-1A-12 1A-8 -1A-4 3A0 -1A4 1A8 -1A12", "kreuzknoten: ist kein Kreuzknoten (zwei Überhandknoten, gegengleich)");
  soll(["1A8 2A16 -2A20 1A24 -2A28 1A32", spiegel("1A8 2A16 -2A20 1A24 -2A28 1A32")].includes(alt), "altweiber: ist kein Altweiberknoten (zwei Überhandknoten, gleich herum)");
  const pal = rein("palstek", S => jones([zu(S[0])])), palF = rein("palstekFalsch", S => jones([zu(S[0])]));
  const stek = rein("schotstek", S => jones([alsPalstek(S, -1000)])), stekF = rein("schotstekFalsch", S => jones([alsPalstek(S, -1000)]));
  soll([stek, spiegel(stek)].includes(pal), "palstek und schotstek: haben nicht denselben Aufbau, einer von beiden ist falsch gelegt");
  soll(palF !== pal && palF !== spiegel(pal), "palstekFalsch: ist in Wirklichkeit richtig"); soll(stekF !== stek && stekF !== spiegel(stek), "schotstekFalsch: ist in Wirklichkeit richtig");
  const pfahl = stab([4.01, -100, 0], [4.02, 100, 0]), webe = rein("webeleinstek", S => jones([oben(S[0], 200.3), pfahl])), webeF = rein("webeleinstekFalsch", S => jones([oben(S[0], 200.3), pfahl]));
  soll(zahlen(webeF) !== zahlen(webe), "webeleinstekFalsch: ist in Wirklichkeit richtig");
  const halbe = n => { const q = punkte(F[n].locker[0]), i = q.findIndex((p, i) => i > q.length * .4 && p[0] < 24 && p[1] < 0); return jones([oben(q.slice(i), -300.4), stab([-100, 8.03, 0], [100, 8.01, 0])]); };
  soll([webe, spiegel(webe)].map(zahlen).includes(zahlen(halbe("rundtoern"))), "rundtoern: Die zwei halben Schläge sind kein Webeleinstek um das feste Ende"); soll(![webe, spiegel(webe)].map(zahlen).includes(zahlen(halbe("rundtoernFalsch"))), "rundtoernFalsch: ist in Wirklichkeit richtig");
  soll(rein("slipstek", S => jones([oben(S[0], 300.2)])) === "1A0", "slipstek: geht am losen Ende nicht auf");
  const leine = stab([-100, 6.03, 0], [100, 6.01, 0]); soll(rein("stopperstek", S => jones([oben(S[1], 300.2), leine])) === "-1A10 1A14 -2A18 2A22 -3A26 2A30 -2A34 1A38", "stopperstek: ist kein Stopperstek");
  return fehler;
}

if (process.argv[1] && process.argv[1].endsWith("knoten_pruefen.mjs")) {
  const k = {}; vm.createContext(k); vm.runInContext(fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), "../formen.js"), "utf8") + ";this.F = SEGELN_FORMEN;", k);
  const f = pruefeKnoten(k.F); console.log(f.length ? f.join("\n") : "Alle Knoten sind richtig gelegt."); process.exit(f.length ? 1 : 0);
}
