// flitzer_mensch.mjs — ein nachgestellter Mensch fährt Mini-Flitzer, ohne Browser. Damit lässt sich messen, ob sich die Autos gut lenken lassen,
// und ob das nach einer Änderung an physik.js oder strecken.js noch so ist (geprüft wird es in flitzer_regeln.mjs).
// Er sieht alles verspätet (verzug), zielt ungenau (rauschen) und bedient so, wie man es wirklich tut:
//   ziehen   ein kurzer Strich in die Richtung, in die das Auto soll, dann halten und schauen; fährt es woanders hin, zieht er nochmal, etwas übertrieben
//   tippen   Pfeile oder Tasten: so lange drücken, wie es nach seiner Erfahrung für die Kurve braucht (streuung), loslassen, nachsehen
// Tafel für alle Strecken und drei Menschen:  node tests/flitzer_mensch.mjs
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

export const LEUTE = { geuebt: { verzug: 0.2, rauschen: 6, streuung: 0.15, schwelle: 0.08 }, normal: { verzug: 0.28, rauschen: 12, streuung: 0.3, schwelle: 0.13 }, kind: { verzug: 0.38, rauschen: 18, streuung: 0.5, schwelle: 0.2 } };
const klemm = (v, a, b) => v < a ? a : v > b ? b : v, PI = Math.PI, DT = 1 / 60;
const winkel = w => { while (w > PI) w -= 2 * PI; while (w < -PI) w += 2 * PI; return w; };
const zufall = s => () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };

// leere, unendlich breite Ebene: für Messungen am Fahrverhalten allein; das Auto fährt mit vollem Tempo nach rechts
export function ebene({ RENNEN }, fahrzeug) {
  const R = RENNEN.neu("kinderzimmer", [{ name: "a", fahrzeug, farbe: "#fff", art: "mensch" }], { saat: 1, extras: false }), a = R.autos[0], n = R.S.n, voll = w => new Float32Array(n).fill(w);
  R.S = Object.assign({}, R.S, { limL: voll(1e6), limR: voll(1e6), breite: 1e6, kr: voll(0), tx: voll(1), ty: voll(0), zug: null, pfosten: [], turbo: [] }); R.streu = []; R.phase = "lauf"; R.t = 1;
  Object.assign(a, { x: 1200, y: 700, w: 0, vx: a.fz.tempo, vy: 0 }); a.roh.gas = 1; return { R, a, weiter: () => { a.stillT = 0; R.schritt(1 / 120); } };
}
// Aus voller Fahrt 90° zur Seite: Sekunden, bis die Fahrtrichtung auf 10° stimmt, wie weit es ihn hinausträgt, wie quer das Auto dabei steht
export function wende(G, fahrzeug) {
  const { a, weiter } = ebene(G, fahrzeug); let t = 0, quer = 0; a.roh.ziel = PI / 2;
  while (t < 3 && Math.abs(Math.atan2(a.vy, a.vx) - PI / 2) > 0.175) { weiter(); t += 1 / 120; quer = Math.max(quer, Math.abs(Math.atan2(a.quer, a.tempo)) * 180 / PI); }
  return { t, weit: a.x - 1200, quer };
}
// Erfahrung des Tippers: Drehung nach einem Tastendruck von 0; 0,05; 0,10 … Sekunden
function erfahrung(G) { return Array.from({ length: 15 }, (_, k) => { const { a, weiter } = ebene(G, "rettung"), alt = G.RENNEN.TASTE.spur; G.RENNEN.TASTE.spur = 0; for (let t = 0; t < k * 0.05 + 0.3; t += 1 / 120) { a.roh.lenk = t < k * 0.05 ? 1 : 0; weiter(); } G.RENNEN.TASTE.spur = alt; return a.w; }); }

// Fährt ein Rennen allein. o: { strecke, fahrzeug, art, wer, saat, runden, hilfe }  ->  { zeit, wand (Berührungen), neben (Anteil neben der Straße) }
export function fahre(G, o) {
  const { RENNEN } = G, M = LEUTE[o.wer || "normal"], z = zufall(o.saat * 97 + 11), gauss = () => Math.sqrt(-2 * Math.log(z() + 1e-9)) * Math.cos(2 * PI * z());
  const R = RENNEN.neu(o.strecke, [{ name: "Ich", fahrzeug: o.fahrzeug, farbe: "#fff", art: "mensch", hilfe: !!o.hilfe }], { runden: o.runden || 3, saat: o.saat, extras: false }), a = R.autos[0], S = R.S, r = a.roh, bild = [];
  const T = o.art === "tippen" ? G.erfahrung || (G.erfahrung = erfahrung(G)) : null, dreh = t => { const i = klemm(t / 0.05, 0, T.length - 1), k = Math.min(T.length - 2, Math.floor(i)); return T[k] + (T[k + 1] - T[k]) * (i - k); };
  const f = { x: 0, y: 0, ox: 0, oy: 0 }, zug = { w: a.w, r: a.w, rest: 0, ende: -9 }, druck = []; let fehler = 0, seite = 0, bis = 0, wand = 0, letzt = -9, neben = 0, n = 0; r.gas = 1;
  while (!a.fertig && R.t < 200) {
    // Was er sieht: die Lage von vorhin, im Kopf ein Stück weitergerechnet. Er zielt auf einen Punkt voraus und um Klötze herum
    bild.push({ x: a.x, y: a.y, w: a.w, vx: a.vx, vy: a.vy, i: a.i, t: R.t }); const p = bild[Math.max(0, bild.length - 1 - Math.round(M.verzug / DT))], vor = M.verzug * 0.75, v = Math.hypot(p.vx, p.vy); let d = 0;
    for (const h of S.pfosten) { const x = RENNEN.umlauf(h.i - p.i, S.n); if (x > -3 && x < 34) d = (h.d >= 0 && a.d <= 2 ? -1 : 1) * (h.r + 26); }
    const q = S.punkt(p.i + v * vor / 10 + klemm(70 + v * 0.36, 90, 260) / 10, d); fehler += -fehler / 0.3 * DT + gauss() * Math.sqrt(2 * DT / 0.3) * M.rauschen * PI / 180; const will = Math.atan2(q.y - p.y - p.vy * vor, q.x - p.x - p.vx * vor) + fehler;
    if (T) {
      if (R.t > 0 && R.t >= (seite ? bis - 0.02 : bis + 0.09)) {
        let eigen = 0; druck.forEach(b => { const von = Math.max(b[0], p.t), zu = Math.min(b[1], R.t); if (zu > von) eigen += b[2] * (dreh(zu - b[0]) - dreh(von - b[0])); }); const e = winkel(will - p.w - eigen);
        if (Math.abs(e) > M.schwelle) { let t = 0.05; while (t < 0.7 && dreh(t) < Math.abs(e)) t += 0.02; t = klemm(t * (1 + gauss() * M.streuung), 0.05, 0.7); if (seite && Math.sign(e) === seite) { bis = R.t + t * 0.7; druck[druck.length - 1][1] = bis; } else { seite = Math.sign(e); bis = R.t + t; druck.push([R.t, bis, seite]); if (druck.length > 12) druck.shift(); } }
      }
      if (R.t >= bis) seite = 0; r.lenk = seite;
    } else {
      const neu = Math.abs(winkel(will - zug.w)) > M.schwelle * 1.6, falsch = R.t - zug.ende > M.verzug + 0.1 && Math.abs(winkel(will - p.w)) > M.schwelle * 1.6;
      if (zug.rest <= 0 && R.t > 0 && R.t > zug.ende + 0.07 && (neu || falsch)) { zug.rest = (30 + 32 * Math.min(1, Math.abs(winkel(will - zug.w)) / 1.4)) * (1 + gauss() * 0.2); zug.r = will + (falsch && !neu ? 0.6 * winkel(will - p.w) : 0); zug.w = will; }
      if (zug.rest > 0) { const s = Math.min(zug.rest, 430 * DT); f.x += Math.cos(zug.r) * s; f.y += Math.sin(zug.r) * s; zug.rest -= s; if (zug.rest <= 0) zug.ende = R.t; }
      const alt = [f.x, f.y]; r.ziel = RENNEN.leine(f, f.x + gauss() * 0.5, f.y + gauss() * 0.5); [f.x, f.y] = alt;                        // der Finger liegt nie ganz ruhig
    }
    R.schritt(DT); R.ev.length = 0; const li = a.d < 0;
    if (!(li ? S.kanteL : S.kanteR)[a.k] && a.fall <= 0 && Math.abs(a.d) > (li ? S.limL : S.limR)[a.k] - 16.5) { if (R.t - letzt > 0.7) wand++; letzt = R.t; } if (R.t > 1) { n++; if (Math.abs(a.d) > S.breite) neben++; }
  }
  return { zeit: a.zeit, wand, neben: neben / n };
}
// Mittel über Strecken, Autos und Läufe
export function mittel(G, o, autos = ["rettung", "rennwagen"], laeufe = 2) {
  const l = []; (o.strecke ? [o.strecke] : G.STRECKEN.liste.map(s => s.id)).forEach(strecke => autos.forEach(fahrzeug => { for (let saat = 1; saat <= laeufe; saat++) l.push(fahre(G, { ...o, strecke, fahrzeug, saat })); }));
  const m = k => l.reduce((s, x) => s + (x[k] || 0), 0) / l.length; return { n: l.length, ohneZiel: l.filter(x => !x.zeit).length, zeit: m("zeit"), wand: m("wand"), neben: m("neben") };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const wurzel = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), k = { console, Math, Float32Array, Uint8Array }; vm.createContext(k);
  for (const d of ["strecken", "fahrzeuge", "physik", "ki"]) vm.runInContext(fs.readFileSync(path.join(wurzel, "spiele/flitzer/js/" + d + ".js"), "utf8"), k, { filename: d }); const G = vm.runInContext("({ STRECKEN, FAHRZEUGE, RENNEN })", k);
  G.FAHRZEUGE.liste.forEach(f => { const w = wende(G, f.id); console.log(f.name.padEnd(14) + "90° in " + w.t.toFixed(2) + " s, trägt " + w.weit.toFixed(0) + " hinaus, steht bis " + w.quer.toFixed(0) + "° quer"); });
  for (const art of ["ziehen", "tippen"]) for (const wer in LEUTE) for (const hilfe of wer === "kind" ? [false, true] : [false]) { const l = G.STRECKEN.liste.map(s => mittel(G, { strecke: s.id, art, wer, hilfe }, ["rettung", "feuerwehr", "rennwagen", "monster"], 3)), m = f => (l.reduce((s, x) => s + x[f], 0) / l.length); console.log((art + ", " + wer + (hilfe ? " mit Fahrhilfe" : "")).padEnd(32) + "Wand " + m("wand").toFixed(1).padStart(4) + "-mal, " + (m("neben") * 100).toFixed(0).padStart(2) + "% neben der Straße, " + m("zeit").toFixed(1) + " s   je Strecke: " + l.map(x => x.wand.toFixed(1)).join(" ")); }
}
