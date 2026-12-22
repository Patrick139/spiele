// schuldwasser_regeln.mjs — Schuldwasser ohne Browser: wird von pruefe.mjs aufgerufen (einzeln: node tests/schuldwasser_regeln.mjs).
//   1. Regeln selbst: Bedingungssprache, Schulden und Flussrecht, Spielstand (auch alte und kaputte), Gespräche, Handel/Lernen/Tagebuch
//   2. Inhalte ohne Spielen: jeder Name steht in BEGRIFFE und wird gesetzt und gelesen; Dinge, Figuren, Stellen … gibt es; Sprungziele, Texte
//   3. Inhalte im Ablauf: ein Durchsucher spielt alles, was möglich ist (ansprechen, wählen, auslösen, kämpfen, handeln, lernen, warten,
//      übersetzen), merkt sich, was er erreicht hat, und meldet Nie-Erreichtes, Sackgassen und den kürzesten gefundenen Weg zu jedem Ausgang
// Gelesen wird alles in spiele/schuldwasser/js/daten und js/gespraeche. Schalter beim Aufruf allein:
//   --geschichte ORDNER (anderer Ordner mit daten/ und gespraeche/) · --zeit SEKUNDEN (Suche, sonst 20) · --saat ZAHL · --wege · --hinweise
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const JS = "spiele/schuldwasser/js/";
const WO = "Schuldwasser";

// ---------- Laden: eigene kleine Welt je Prüfung ----------
function welt(lies, inhalte, mitKarte) {
  const k = { console, Math, Date, JSON }; vm.createContext(k); const fehler = [];
  const lauf = (code, name) => vm.runInContext(code, k, { filename: name || "probe" });
  lauf(lies(JS + "kern.js"), JS + "kern.js");
  if (mitKarte) for (const d of ["gelaende", "karte_daten", "raeume_daten"]) { let code = null; try { code = lies(JS + d + ".js"); } catch (e) { /* gibt es noch nicht */ } if (code) try { lauf(code, JS + d + ".js"); } catch (e) { fehler.push(JS + d + ".js: " + e.message); } }
  for (const d of ["bedingung", "zustand", "gespraech", "regeln"]) lauf(lies(JS + d + ".js"), JS + d + ".js");
  for (const q of inhalte || []) try { lauf(q.code, q.name); } catch (e) { fehler.push(q.name + ": " + e.message); }
  const hol = n => lauf("typeof " + n + " !== 'undefined' ? " + n + " : undefined");
  const W = { k, lauf, hol, fehler };
  for (const n of ["SW", "BED", "STAND", "GES", "REG"]) W[n] = hol(n);
  return W;
}
function ordnerInhalte(ordner) {                                                 // alle .js in daten/ und gespraeche/, nach Namen
  const aus = [];
  for (const u of ["daten", "gespraeche"]) { const p = path.join(ordner, u); if (!fs.existsSync(p)) continue; for (const d of fs.readdirSync(p).sort()) if (d.endsWith(".js")) aus.push({ name: u + "/" + d, code: fs.readFileSync(path.join(p, d), "utf8") }); }
  return aus;
}
function zufall(saat) { let z = saat >>> 0; return () => { z = z + 0x6D2B79F5 | 0; let t = Math.imul(z ^ z >>> 15, 1 | z); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

// =====================================================================================================================================
// 1. Regeln selbst
// =====================================================================================================================================
const PROBE_DATEN = `
var LEUTE = { gesa: { name: "Gesa Lohmann", kerbe: true, ware: [{ ding: "suppe" }, { ding: "laterne", n: 1, wenn: "ruf.wort>=1" }], plaene: [{ wenn: "tat.weg", von: 0, bis: 24 }, { von: 6, bis: 22, stelle: "platz" }] },
  jorin: { name: "Jorin", seite: "nord", ruf: "kein", plaene: [{ stelle: "jorin_feuer", seite: "nord" }] }, mette: { name: "Mette Prahm", plaene: [{ von: 6, bis: 20, stelle: "laende" }] },
  harm: { name: "Harm", tot: true, erbe: "ilse" }, ilse: { name: "Ilse Quast" } };
var DINGE = { messer: { name: "Brotmesser", art: "waffe", preis: 4, wirkt: { angriff: 2 } }, joppe: { name: "Wachsjoppe", art: "kleid", preis: 10, wirkt: { schutz: 2, ausdauerFaktor: 0.9, lebenMax: 10 } },
  suppe: { name: "Suppe", art: "essen", preis: 2, heilt: 30 }, laterne: { name: "Laterne", art: "licht", preis: 7 }, brief: { name: "Brief", art: "lesen", lies: "sibbe", tu: "+weiss.brief", unverkaeuflich: true, preis: 1 } };
var LESEN = { sibbe: { titel: "An den alten Lohmann", text: "Steh nicht so lang im Wasser." } };
var KOENNEN = { standfest: { name: "Standfest", lehrer: "gesa", lp: 1, preis: 3, wenn: "kennt.gesa", text: "Blocken kostet weniger.", wirkt: { blockkosten: -5 } } };
var AUFGABEN = { kohlen: { titel: "Der Hund, den ich nicht habe", lp: 2, eintraege: { anfang: "Am Kohlenplatz sind Hunde, {name}.", ende: "Die Hunde sind fort." } }, rechnung: { titel: "Neun Ösen", haupt: true, eintraege: { anfang: "Ich heiße jetzt {Zahl}." } } };
var REGELN = [{ nr: 1, text: "Schuld entsteht durch Kerbe oder Handschlag." }, { nr: 2, text: "Wer schuldet, den trägt die Zehre nicht." }];
var AUSLOESER = { regen: { selbst: true, wenn: "phase=3 & !regen.war", tu: "+regen.war; wasser=hoch" }, ebbe: { selbst: true, immer: true, wenn: "phase=4 & dunkel & wasser!=tief", tu: "wasser=tief" },
  klee: { stelle: "moorrand", wenn: "kennt.gesa", tu: "gib(suppe)" }, feuer: { seite: "nord", tu: "+war.drueben" } };
var GRUPPEN = { hunde: { stelle: "platz", wenn: "kennt.gesa", sieg: "geld(5)", niederlage: "+tat.umgefallen" } };
var SZENEN = { glocke: { wege: [{ id: "decken", tu: "+tat.gedeckt" }, { id: "zeigen", wenn: "ruf.wort<0", tu: "+tat.gezeigt" }] } };
var AUSGAENGE = { geleit: { titel: "Geleit", rang: 1, wenn: "tat.geleit", text: "Alle fahren, {name}.", nach: [{ wenn: "tat.gedeckt", text: "Der Alte winkt." }] }, durchgang: { titel: "Durchgang", rang: 2, wenn: "frei(du)", text: "Du gehst." } };
`;
const PROBE_GESA = `
== start
? !kennt.gesa -> rechnung
Gesa: Was willst du, {Zahl}?
{ruf.wort>=3} Gesa: Setz dich, {name}.
-> themen

== rechnung
Gesa: Bett drei. Suppe zwei.
(Sie sieht nicht auf.)
! +kennt.gesa; tb(rechnung.anfang)
-> themen

== themen
* Was kostet das Bett? -> bett
+ {hat(suppe)} Ich will zahlen. -> zahlen
* [hand] {phase=3} Ich hole ihn dir. -> wort
* Frag Jorin. -> jorin.gruss
+ [gehen] Ich muss los. -> ende

== bett
Gesa: Drei.
-> themen

== zahlen
! zahle(du,gesa,2)
-> themen

== wort
! versprich(holen,gesa)
Gesa: Hand drauf.
`;

function einheit(lies, melde) {
  let n = 0; const soll = (ok, was) => { n++; if (!ok) melde(WO + ", Regeln", was); };
  const gleich = (a, b, was) => soll(JSON.stringify(a) === JSON.stringify(b), was + ": " + JSON.stringify(a) + " statt " + JSON.stringify(b));
  const wirft = (fn, teil, was) => { let m = ""; try { fn(); } catch (e) { m = e.message; } soll(m.includes(teil), was + ": Fehlermeldung „" + m + "“ nennt nicht „" + teil + "“"); };
  const W = welt(lies, [{ name: "probe_daten", code: PROBE_DATEN }]), { BED, STAND, GES, REG, SW } = W;
  const post = []; SW.hoere("*", (name, d) => post.push([name, d]));
  const gesendet = name => post.filter(p => p[0] === name).map(p => p[1]);
  const neu = () => { post.length = 0; return STAND.neu({ name: "Ada", gestalt: "b" }); };

  // ---- Bedingungen ----
  let s = neu(); s.f["a"] = 1; s.f["c.d"] = 3; s.uhr = 22; s.dinge.suppe = 2; s.kann.standfest = 1; s.aufgaben.kohlen = 2; s.regeln = [2]; s.fort.mette = 1; s.an.kleid = "joppe"; s.dinge.joppe = 1;
  const wahr = (t, ja) => soll(BED.pruefe(t, s) === ja, "Bedingung „" + t + "“ sollte " + (ja ? "gelten" : "nicht gelten"));
  wahr("", true); wahr("a", true); wahr("b", false); wahr("!b", true); wahr("a & b", false); wahr("a | b", true); wahr("b | a & c.d", true); wahr("(b | a) & b", false); wahr("b | a & b", false);
  wahr("c.d=3", true); wahr("c.d!=3", false); wahr("c.d>=3 & c.d<=3 & c.d>2 & c.d<4", true); wahr("unbekannt=0", true); wahr("!(a & !b)", false); wahr("!!a", true);
  wahr("nacht & dunkel", true); wahr("uhr(20,4)", true); wahr("uhr(4,20)", false); wahr("uhr>=22", true); wahr("wasser=normal & wasser!=hoch", true); wahr("karte=aussen", true); wahr("phase=1 & tag=1", true);
  wahr("hat(suppe) & hat(suppe,2) & !hat(suppe,3) & !hat(messer)", true); wahr("traegt(joppe) & !traegt(suppe)", true); wahr("kann(standfest) & !kann(konter)", true);
  wahr("aufgabe(kohlen)=2 & aufgabe(nix)=0", true); wahr("regel(2) & !regel(3)", true); wahr("da(gesa) & !da(mette)", true); wahr("frei(du) & schulden(du)=0", true); wahr("geld=0 & lp=0 & ruf.wort=0", true);
  s.uhr = 5.5; wahr("!nacht & dunkel", true); s.uhr = 12; wahr("!nacht & !dunkel & uhr(4,20)", true);
  wirft(() => BED.pruefe("a & (b | c", s), "Stelle 11", "offene Klammer"); wirft(() => BED.pruefe("a & gibtsnicht(x)", s), "gibtsnicht", "unbekannte Frage");
  wirft(() => BED.pruefe("a b", s), "Stelle 3", "fehlendes Zeichen"); wirft(() => BED.pruefe("Phase=3", s), "a-z", "Großbuchstabe"); wirft(() => BED.pruefe("hat()", s), "Angabe", "fehlende Angabe");
  wirft(() => BED.pruefe("schuld(du)>1", s), "braucht 2", "zu wenige Angaben"); wirft(() => BED.pruefe("a = = 3", s), "Stelle 5", "doppelter Vergleich"); wirft(() => BED.pruefe("gib(suppe)", s), "Wirkung", "Wirkung als Frage");
  wirft(() => BED.wirke("uhr=3", s), "bis(", "Uhr setzen"); wirft(() => BED.wirke("+a b", s), "„;“", "fehlendes Semikolon"); wirft(() => BED.wirke("hat(suppe)", s), "Frage", "Frage als Wirkung"); wirft(() => BED.wirke("wasser=nass", s), "hoch, normal oder tief", "Wasserstand");
  wirft(() => BED.pruefe("a & (b | c", s), "Stelle 11", "Fehler bleibt beim zweiten Lesen gleich");
  soll(BED.namen("a & hat(suppe)") === BED.namen("a & hat(suppe)"), "gelesene Texte werden nicht zwischengespeichert");
  const N = BED.namen("+x.y; z=3; q+=1; gib(suppe,2); schuld(du,gesa,3); lerne(standfest); tb(kohlen.anfang); kampf(hunde); szene(glocke); ausgang(geleit); gehe(gesa,platz); regel(2); versprich(holen,gesa); erlass(holen); erlass(du,gesa)", "wirkung");
  gleich(N.schreibt, ["x.y", "z", "q"], "namen().schreibt"); gleich(N.dinge, ["suppe"], "namen().dinge"); gleich(N.figuren, ["du", "gesa"], "namen().figuren"); gleich([N.koennen, N.eintraege, N.gruppen, N.szenen, N.ausgaenge, N.stellen, N.regeln, N.versprechen], [["standfest"], ["kohlen.anfang"], ["hunde"], ["glocke"], ["geleit"], ["platz"], [2], ["holen"]], "namen() nach Arten");
  const M = BED.namen("a & c.d>=2 & wasser=hoch & hat(messer) & schuld(du,jorin)>0 & phase=2"); gleich(M.liest, ["a", "c.d", "wasser", "phase"], "namen().liest"); gleich(M.woerter, ["hoch"], "namen().woerter"); gleich(M.dinge, ["messer"], "namen().dinge in Bedingung");
  BED.frage("doppelt", (st, name) => (st.f[name] || 0) * 2, ["zahl?"]); BED.frage("glueck", (st, x) => x * 2, ["zahl"]); BED.tat("jubel", (st, x) => { st.f.jubel = x; }, ["zahl"]);
  soll(BED.pruefe("glueck(4)=8", s), "eigene Frage"); BED.wirke("jubel(7)", s); soll(s.f.jubel === 7, "eigene Wirkung");

  // ---- Wirkungen und ihre Nachrichten ----
  s = neu(); BED.wirke("+p; q=4; q+=2; q-=1; r=hoch; -p; geld(5); geld(-2); lp(2); gib(suppe,2); gib(messer); nimm(suppe); ruf.wort+=2; ruf.ruecken-=1; phase=3", s);
  gleich([s.f.p, s.f.q, s.f.r, s.geld, s.lp, s.dinge.suppe, s.dinge.messer, s.ruf.wort, s.ruf.ruecken, s.phase], [undefined, 5, "hoch", 3, 2, 1, 1, 2, -1, 3], "Wirkungen auf den Stand");
  soll(gesendet("stand").length === 2, "nach einer Wirkungsfolge geht „stand“ " + gesendet("stand").length + "-mal hinaus (erwartet: einmal, und einmal für den Regen, der von selbst kommt)");
  gleich(gesendet("geld").map(d => d.n), [5, -2], "Nachricht geld"); gleich(gesendet("nehmen"), [{ ding: "suppe", n: 2 }, { ding: "messer", n: 1 }], "Nachricht nehmen"); gleich(gesendet("ruf"), [{ gruppe: "wort", n: 2 }, { gruppe: "ruecken", n: -1 }], "Nachricht ruf");
  soll(s.wasser === "hoch" && s.f["regen.war"] === 1 && s.genommen.regen === 1 && gesendet("wasserstand").length === 1, "Auslöser mit selbst: true greift nicht von allein, sobald seine Bedingung gilt");
  post.length = 0; BED.wirke("", s); BED.wirke("  ", s); soll(!post.length, "leere Wirkung sendet etwas");
  s = neu(); s.an.waffe = "messer"; s.dinge.messer = 1; BED.wirke("nimm(messer,5)", s); soll(!s.dinge.messer && s.an.waffe === null, "weggenommene Waffe bleibt angelegt");
  s = neu(); BED.wirke("zeit(2.5)", s); gleich([s.uhr, s.tag, gesendet("stunde").length], [10, 1, 3], "zeit(2.5) ab 7:30"); BED.wirke("bis(6)", s); gleich([s.uhr, s.tag], [6, 2], "bis(6) über Mitternacht"); BED.wirke("bis(6)", s); gleich([s.uhr, s.tag], [6, 2], "bis(6) um 6 Uhr");
  post.length = 0; BED.wirke("aufgabe(kohlen,1); tb(kohlen.anfang); tb(kohlen.anfang); tb(anfang); aufgabe(kohlen,2); regel(2); regel(2); regel(1); lerne(standfest); fort(gesa); zurueck(gesa); fort(mette)", s);
  gleich([s.aufgaben, s.tagebuch.map(e => e.id), s.regeln, s.lp, s.kann, s.fort], [{ kohlen: 2 }, ["kohlen.anfang"], [1, 2], 4, { standfest: 1 }, { mette: 1 }], "Aufgabe, Tagebuch, Regeln (je Regel und für die Aufgabe Lernpunkte)");
  gleich(gesendet("aufgabe"), [{ id: "kohlen", status: 1 }, { id: "kohlen", status: 2 }], "Nachricht aufgabe"); gleich(gesendet("regel"), [{ nr: 2 }, { nr: 1 }], "Nachricht regel");
  post.length = 0; BED.wirke("tb(rechnung.anfang)", s); soll(s.aufgaben.rechnung === 1, "der erste Tagebucheintrag öffnet die Aufgabe nicht");
  post.length = 0; BED.wirke("szene(glocke); handel(gesa); kampf(hunde); lies(sibbe); gehe(gesa,platz); ausgang(geleit); melde(\"Die Glocke läutet.\"); rede(gesa,themen)", s);
  gleich(post.map(p => p[0]), ["szene", "handel", "kampf", "lesen", "gehe", "ausgang", "meldung", "rede", "stand"], "Wirkungen für die laufende Welt sind Nachrichten"); soll(gesendet("lesen")[0].titel === "An den alten Lohmann" && gesendet("meldung")[0].text === "Die Glocke läutet.", "Inhalt von lesen/meldung");

  // ---- Schulden und Flussrecht ----
  s = neu(); BED.wirke("schuld(du,gesa,9)", s); gleich(gesendet("schuld"), [{ von: "du", an: "gesa", n: 9, alt: 0, neu: 9 }], "Nachricht schuld");
  soll(REG.zahl(s) === "neun" && REG.zahlwort(11) === "elf" && REG.zahlwort(21) === "einundzwanzig" && REG.zahlwort(30) === "dreißig" && REG.zahlwort(117) === "einhundertsiebzehn" && REG.zahlwort(0) === "null", "Zahlwörter");
  wahr2("schuld(du,gesa)=9 & schulden(du)=1 & !frei(du)"); function wahr2(t) { soll(BED.pruefe(t, s), "Bedingung „" + t + "“ sollte gelten (Schuld: " + JSON.stringify(s.schuld) + ")"); }
  gleich(REG.traegt(s, ["du"]), { ja: false, wegen: [{ schuldner: "du", an: "gesa", n: 9 }] }, "Schuldner wird nicht getragen"); soll(REG.traegt(s, ["du", "gesa"]).ja, "Geleit: fährt die Gläubigerin mit, trägt das Wasser");
  BED.wirke("schuld(du,gesa,2); geld(5); zahle(du,gesa,4)", s); gleich([s.schuld, s.geld], [{ "du>gesa": 7 }, 1], "zahle(du,gesa,4)"); BED.wirke("zahle(du,gesa)", s); gleich([s.schuld, s.geld], [{ "du>gesa": 6 }, 0], "zahlen ohne genug Geld zahlt, was da ist");
  BED.wirke("schuld(du,gesa,-6)", s); gleich(s.schuld, {}, "Betrag 0 löscht die Schuld"); soll(REG.traegt(s, ["du"]).ja && BED.pruefe("frei(du)", s), "ohne Schuld trägt das Wasser");
  BED.wirke("schuld(du,gesa,3); erlass(du,gesa); schuld(du,du,5)", s); gleich(s.schuld, {}, "erlass / Schuld bei sich selbst");
  BED.wirke("versprich(holen,gesa)", s); gleich(REG.traegt(s, ["du"]).wegen, [{ schuldner: "du", an: "gesa", versprechen: "holen" }], "offenes Versprechen hält auf"); soll(REG.traegt(s, ["du", "gesa"]).ja && BED.pruefe("versprochen(holen) & !frei(du)", s), "Versprechen und Geleit");
  BED.wirke("brich(holen)", s); soll(!REG.traegt(s, ["du"]).ja && BED.pruefe("gebrochen(holen) & versprochen(holen)", s), "ein gebrochenes Versprechen bindet weiter"); BED.wirke("erlass(holen)", s); soll(REG.traegt(s, ["du"]).ja && !BED.pruefe("versprochen(holen)", s), "erlass(id) löst das Versprechen");
  BED.wirke("versprich(zwei,jorin); erfuelle(zwei)", s); soll(REG.traegt(s, ["du"]).ja && BED.pruefe("gehalten(zwei)", s), "erfülltes Versprechen"); gleich(gesendet("versprechen").map(d => d.was), ["neu", "gebrochen", "erlassen", "neu", "erfuellt"], "Nachricht versprechen");
  s = neu(); BED.wirke("schuld(rike,gesa,14); schuld(rike,ilse,2); schuld(toennes,gesa,5); schuld(toennes,rike,1); einstehen(toennes,rike)", s); gleich(s.schuld, { "toennes>gesa": 19, "toennes>ilse": 2 }, "einstehen: alle Schulden gehen über, die Schuld beim Einstehenden selbst erlischt");
  soll(REG.traegt(s, ["du", "rike"]).ja && !REG.traegt(s, ["du", "toennes"]).ja && REG.traegt(s, ["toennes", "gesa", "ilse"]).ja, "wer mitfährt, zählt mit seinen eigenen Schulden"); gleich(REG.glaeubiger(s, "toennes"), [{ an: "gesa", n: 19, herrenlos: false }, { an: "ilse", n: 2, herrenlos: false }], "REG.glaeubiger");
  s = neu(); BED.wirke("schuld(oswin,harm,12); schuld(brandt,harm,3); schuld(oswin,gesa,11); schuld(gesa,eck,30); versprich(wort,rike,jorin)", s);
  REG.stirbt(s, "oswin"); gleich(s.schuld, { "brandt>harm": 3, "gesa>eck": 30 }, "Tod des Schuldners löscht seine Schulden");
  REG.stirbt(s, "eck", null); soll(s.schuld["gesa>eck"] === 30 && !REG.traegt(s, ["gesa"]).ja && !REG.traegt(s, ["gesa", "eck"]).ja && REG.traegt(s, ["gesa", "eck"]).wegen[0].herrenlos, "herrenlose Schuld (Gläubiger tot, kein Erbe) muss immer aufhalten");
  REG.stirbt(s, "harm"); gleich(s.schuld, { "gesa>eck": 30, "brandt>ilse": 3 }, "Tod des Gläubigers vererbt an LEUTE[].erbe"); BED.wirke("erbe(eck,gesa)", s); gleich(s.schuld, { "brandt>ilse": 3 }, "wer das Erbe antritt und selbst der Schuldner ist, ist frei");
  soll(!REG.traegt(s, ["jorin"]).ja, "Versprechen einer anderen Figur bindet sie"); REG.stirbt(s, "jorin"); soll(BED.pruefe("tot(jorin) & !da(jorin) & tot(harm)", s), "tot(…)");
  gleich(REG.kerbschnur(Object.assign(neu(), { schuld: { "du>gesa": 9, "kass>du": 2 }, versprechen: { a: { an: "rike", tag: 2 } } })), { schulden: [{ an: "gesa", n: 9, herrenlos: false }], forderungen: [{ von: "kass", n: 2 }], versprechen: [{ id: "a", an: "rike", tag: 2, gebrochen: false }] }, "Kerbschnur");

  // ---- Spielstand ----
  s = neu(); gleich([s.v, s.name, s.gestalt, s.phase, s.uhr, s.wasser, s.an], [1, "Ada", "b", 1, 7.5, "normal", { waffe: null, kleid: null, schuhe: null, licht: null }], "neuer Stand");
  BED.wirke("+weiss.geleit; gib(suppe,2); schuld(du,gesa,9); versprich(holen,gesa); tb(kohlen.anfang); regel(2)", s); s.gesagt["gesa.themen.abc"] = 1; s.gespielt = 3725;
  gleich(STAND.lies(STAND.text(s)), s, "Stand übersteht Schreiben und Lesen nicht unverändert");
  for (const kaputt of ["", "kaputt", "{", "null", "[]", "{}", "{\"v\":\"1\"}", "{\"v\":99}", "{\"v\":0}", "{\"v\":1.5}", 17, null, undefined]) soll(STAND.lies(kaputt) === null, "kaputter oder fremder Stand wird angenommen: " + JSON.stringify(kaputt));
  let t = STAND.lies(JSON.stringify({ v: 1 })); soll(t && t.name === "Durchgang" && t.leben === 100 && t.ort.karte === "aussen" && Array.isArray(t.tagebuch) && t.ruf.wort === 0, "fehlende Felder werden nicht ergänzt");
  t = STAND.lies(JSON.stringify({ v: 1, name: "  <b>Ein sehr langer Name, der nicht passt</b> ", gestalt: "x", phase: 12, tag: -3, uhr: 99, geld: "viel", lp: 1e9, leben: 500, lebenMax: 120, f: { "weiss.x": 1, "neu.unbekannt": "ja", "Kaputt!": 1, null: null, tief: { a: 1 } }, ruf: { wort: 50 },
    dinge: { suppe: 3, unbekanntes_ding: 2, nichts: 0, minus: -4, text: "x" }, an: { waffe: "fehlt", kleid: "suppe", hut: "x" }, kann: { standfest: true, nix: 0 }, schuld: { "du>gesa": 9.4, "du>du": 3, kaputt: 2, "a>b": -1, "x>y": "z" },
    versprechen: { ok: { an: "jorin", tag: 2, aus: "erfuellt" }, kaputt: 3, ohne: {} }, aufgaben: { kohlen: 7, weg: 0 }, tagebuch: [{ id: "a.b", tag: 1, uhr: 3 }, { id: "a.b", tag: 1, uhr: 4 }, 5, { id: 7 }], regeln: [2, 2, "x", 1, 400], gesagt: "nein", wasser: "nass", ort: { karte: "aussen", x: "links" }, fremd: { bleibt: 1 } }));
  soll(!!t, "Stand mit falschen Feldern wird verworfen statt bereinigt");
  if (t) {
    gleich([t.name, t.gestalt, t.phase, t.tag, t.uhr, t.geld, t.lp, t.leben, t.lebenMax], ["bEin sehr langer", "a", 5, 1, 23.999, 0, 99, 120, 120], "Felder begrenzen");
    gleich([t.f, t.ruf.wort, t.dinge, t.an, t.kann], [{ "weiss.x": 1, "neu.unbekannt": "ja" }, 9, { suppe: 3, unbekanntes_ding: 2 }, { waffe: null, kleid: "suppe", schuhe: null, licht: null }, { standfest: 1 }], "Listen bereinigen, Unbekanntes behalten");
    gleich([t.schuld, t.versprechen, t.aufgaben, t.tagebuch, t.regeln, t.gesagt, t.wasser, t.ort.x, t.fremd], [{ "du>gesa": 9 }, { ok: { an: "jorin", tag: 2, aus: "erfuellt" } }, { kohlen: 3 }, [{ id: "a.b", tag: 1, uhr: 3 }], [1, 2], {}, "normal", 78, { bleibt: 1 }], "Schulden, Versprechen, Tagebuch bereinigen");
  }
  // ältere Fassungen: Anhebe-Kette
  const altV = STAND.V, altH = STAND.HEBER; STAND.V = 3; STAND.HEBER = { 1: st => { st.zwei = "aus eins"; }, 2: st => { st.drei = st.zwei + " und zwei"; return st; } };
  t = STAND.lies(JSON.stringify({ v: 1, name: "Alt", geld: 4 })); soll(t && t.v === 3 && t.drei === "aus eins und zwei" && t.geld === 4, "ältere Fassung wird nicht über die Kette angehoben"); soll(STAND.lies(JSON.stringify({ v: 4 })) === null, "neuere Fassung wird angenommen");
  STAND.HEBER = { 2: st => st }; soll(STAND.lies(JSON.stringify({ v: 1 })) === null, "fehlt ein Glied der Kette, muss der Stand unbrauchbar sein"); STAND.V = altV; STAND.HEBER = altH;
  // Speicher
  const lager = {}, speicher = { getItem: k => k in lager ? lager[k] : null, setItem: (k, v) => { lager[k] = String(v); }, removeItem: k => { delete lager[k]; } };
  s = neu(); s.tag = 2; s.uhr = 19.5; s.phase = 3; s.gespielt = 3725; s.geld = 7; post.length = 0;
  soll(STAND.sichere(speicher, 2, s) === true && STAND.sichere(speicher, "auto", s) === true && gesendet("gespeichert").length === 2, "Speichern"); gleich(Object.keys(lager).sort(), ["schuldwasser_stand_2", "schuldwasser_stand_auto"], "Schlüssel im Speicher");
  const P = STAND.plaetze(speicher); gleich(P.map(p => [p.platz, p.leer]), [[1, true], [2, false], [3, true], ["auto", false]], "Plätze"); gleich([P[1].name, P[1].tag, P[1].zeit, P[1].abschnitt, P[1].spielzeit, typeof P[1].ort, P[1].datum > 0, /^\d\d\.\d\d\.\d{4}, \d\d:\d\d$/.test(P[1].datumText)], ["Ada", 2, "19:30", "Was jeder schuldet", "1:02", "string", true, true], "Kurzinfo");
  t = STAND.hole(speicher, 2); soll(t && t.geld === 7 && t.tag === 2, "Laden"); soll(STAND.hole(speicher, 1) === null && STAND.hole(speicher, 9) === null, "leerer oder falscher Platz");
  lager.schuldwasser_stand_3 = "{\"v\":1,\"name\":"; soll(STAND.hole(speicher, 3) === null && STAND.plaetze(speicher)[2].leer, "kaputter Platz"); soll(STAND.loesche(speicher, 2) && STAND.hole(speicher, 2) === null, "Löschen");
  const voll = { getItem: () => null, setItem: () => { throw new Error("voll"); }, removeItem: () => { throw new Error("nein"); } }; let aus = "Ausnahme";
  try { aus = [STAND.sichere(voll, 1, s), STAND.sichere(null, 1, s), STAND.sichere(speicher, 7, s), STAND.sichere(speicher, 1, null), STAND.loesche(voll, 1), STAND.hole({ getItem: () => { throw new Error("x"); } }, 1), STAND.sichere({ getItem: () => "anders", setItem: () => {} }, 1, s)]; } catch (e) { aus = "Ausnahme: " + e.message; }
  gleich(aus, [false, false, false, false, false, null, false], "misslungenes Speichern gibt false und wirft nie");

  // ---- Gespräche ----
  const L = GES.lies("probe", "Gesa: zu früh\n== start\nGesa: Gut.\n? ohne ziel\n! +a b\n* Ohne Ziel\n* [hut] Marke -> start\nGesa: nach der Auswahl\n== Zwei\n== start\nwas ist das\n-> x\nGesa: danach\n== k3\n{a &} Gesa: Hm.\n* A -> start\n* A -> start");
  for (const [zeile, teil] of [[1, "vor dem ersten Knoten"], [4, "Weiche ohne Sprungziel"], [5, "Wirkung"], [6, "ohne Sprungziel"], [7, "[hut]"], [8, "nach den Auswahlzeilen"], [9, "Knotenname"], [10, "gibt es schon"], [11, "weder Zeile"], [13, "nach einem Sprung"], [15, "Bedingung"], [17, "zweimal"]])
    soll(L.fehler.some(f => f.startsWith("Zeile " + zeile + ":") && f.includes(teil)), "Lesefehler in Zeile " + zeile + " („" + teil + "“) wird nicht gemeldet: " + L.fehler.filter(f => f.startsWith("Zeile " + zeile + ":")).join(" / "));
  GES.lade("gesa", PROBE_GESA); GES.lade("jorin", "== gruss\nJorin: Sag Rike nichts!\n-> gesa.themen"); soll(!GES.fehler.length, "Probegespräch hat Lesefehler: " + GES.fehler.join(" / "));
  s = neu(); BED.wirke("schuld(du,gesa,9)", s); post.length = 0; const spur = []; GES.spur = (...a) => spur.push(a.join(" "));
  let g = GES.beginne("gesa", s); gleich(g.weiter(), { art: "zeile", wer: "gesa", name: "Gesa", text: "Bett drei. Suppe zwei." }, "erste Zeile über die Weiche"); gleich(g.weiter(), { art: "regie", text: "Sie sieht nicht auf." }, "Regie");
  let w = g.weiter(); gleich(w, { art: "wahl", wahl: [{ text: "Was kostet das Bett?", marken: [], nr: 0 }, { text: "Frag Jorin.", marken: [], nr: 3 }, { text: "Ich muss los.", marken: ["gehen"], nr: 4 }] }, "Auswahl: nur, was gilt");
  soll(s.f["kennt.gesa"] === 1 && s.tagebuch.length === 1, "Wirkung läuft nicht, sobald die Stelle erreicht ist"); gleich(g.weiter(), w, "weiter() an der Auswahl wiederholt die Auswahl"); soll(g.waehle(1) === false && g.waehle(9) === false, "unsichtbare Auswahl lässt sich wählen");
  soll(g.waehle(0) === true, "waehle"); gleich(g.weiter().text, "Drei.", "Zeile nach der Wahl"); w = g.weiter(); gleich(w.wahl.map(a => a.nr), [3, 4], "* verschwindet nach dem Wählen, + bleibt");
  const schluessel = Object.keys(s.gesagt)[0]; soll(/^gesa\.themen\.[a-z0-9]+$/.test(schluessel) && schluessel === "gesa.themen." + GES.kurzwert("Was kostet das Bett?"), "Schlüssel in gesagt: " + schluessel);
  g.waehle(3); gleich(g.weiter(), { art: "zeile", wer: "jorin", name: "Jorin", text: "Sag Rike nichts!" }, "Sprung in eine andere Datei"); gleich(g.weiter().wahl.map(a => a.nr), [4], "zurück aus der anderen Datei");
  const merk = g.merke(); gleich(merk, { figur: "gesa", datei: "gesa", knoten: "themen" }, "merke()"); const g2 = GES.nimmAuf(s, merk); gleich(g2.weiter().wahl.map(a => a.nr), [4], "aufgenommene Sitzung"); g2.waehle(4); gleich(g2.weiter(), { art: "ende" }, "ende");
  gleich(gesendet("gespraech"), [{ figur: "gesa", an: true }, { figur: "gesa", an: false }], "Nachricht gespraech"); soll(gesendet("zeile").length === 3, "Nachricht zeile");
  s.ruf.wort = 3; s.phase = 3; s.dinge.suppe = 1; s.geld = 5; g = GES.beginne("gesa", s); gleich([g.weiter().text, g.weiter().text], ["Was willst du, Neun?", "Setz dich, Ada."], "Platzhalter {Zahl} und {name}, Zeile unter Bedingung");
  w = g.weiter(); gleich(w.wahl.map(a => [a.nr, a.marken.join()]), [[1, ""], [2, "hand"], [4, "gehen"]], "Auswahl mit Bedingung und Marke"); g.waehle(1); g.weiter(); gleich([s.schuld["du>gesa"], s.geld], [7, 3], "Wirkung im Knoten");
  g.waehle(2); gleich(g.weiter().text, "Hand drauf.", "[hand]"); gleich(g.weiter(), { art: "ende" }, "Knoten ohne Auswahl und Sprung endet"); soll(BED.pruefe("versprochen(holen)", s), "versprich nach [hand]");
  soll(["knoten gesa start 0", "weiche gesa start 0", "knoten gesa rechnung 0", "wahl gesa themen 0", "vorbei gesa start 0", "bedingt gesa start 2"].every(e => spur.includes(e)), "GES.spur meldet nicht alles: " + spur.join(", ")); GES.spur = null;
  // neue Zeile davor verschiebt den Schlüssel nicht
  const vorher = GES.lies("gesa", "== themen\n* Was kostet das Bett? -> ende").knoten.themen.wahl[0].schluessel, nachher = GES.lies("gesa", "== themen\n* Neu! -> ende\n* [luege] {a} Was kostet das Bett? -> ende").knoten.themen.wahl[1].schluessel; soll(vorher === nachher, "eine neue Auswahlzeile verschiebt den Schlüssel in gesagt");
  GES.lade("kass", "== start\nKass: " + "Sehr lang. ".repeat(20) + "\n* [hand] Ich schweige. -> still\n* " + "Viel zu lange Auswahl ".repeat(5) + "-> nirgends\n== still\nKass: Gut.\n== toter_ast\nFremder: Hallo.\n== leer");
  const pr = GES.pruefe(); for (const teil of ["[hand] ohne Folgen", "Sprungziel „kass.nirgends“", "Knoten „toter_ast“ wird von nirgends", "Zeile hat", "Auswahl hat", "Sprecher „Fremder“", "Knoten „leer“ ist leer", "jorin: kein Knoten „start“"]) soll(pr.fehler.some(f => f.includes(teil)), "GES.pruefe meldet nicht: " + teil);
  soll(!pr.fehler.some(f => f.startsWith("gesa")), "GES.pruefe meldet Fehler im fehlerfreien Gespräch: " + pr.fehler.filter(f => f.startsWith("gesa")).join(" / ")); soll(pr.hinweise.some(f => f.includes("keine Auswahl, die immer bleibt")), "Hinweis auf Knoten ohne bleibende Auswahl fehlt");
  soll(Object.keys(GES.alle()).join() === "gesa,jorin,kass" && GES.alle().gesa.themen.wahl.length === 5, "GES.alle()");

  // ---- Handel, Ausrüstung, Benutzen, Lernen, Werte ----
  s = neu(); s.geld = 20; gleich(REG.angebot(s, "gesa").map(a => [a.ding, a.preis, a.n]), [["suppe", 2, null]], "Angebot mit Bedingung");
  s.ruf.wort = 2; gleich(REG.angebot(s, "gesa").map(a => [a.ding, a.preis, a.n]), [["suppe", 2, null], ["laterne", 6, 1]], "Angebot und Preis bei gutem Ruf"); s.ruf.wort = -2; soll(REG.preis(s, "gesa", "laterne", "kauf") === 8 && REG.preis(s, "jorin", "laterne", "kauf") === 7, "Preis bei schlechtem Ruf / ohne Ruf");
  s.ruf.wort = 1; post.length = 0; gleich(REG.kaufe(s, "gesa", "laterne"), { ok: true, grund: "", preis: 7 }, "kaufen"); gleich([s.geld, s.dinge.laterne, REG.angebot(s, "gesa").length, gesendet("stand").length], [13, 1, 1, 1], "nach dem Kauf (Vorrat 1 ist weg, einmal „stand“)");
  gleich(REG.kaufe(s, "gesa", "laterne").grund, "angebot", "ausverkauft"); s.geld = 1; gleich(REG.kaufe(s, "gesa", "suppe").grund, "geld", "zu teuer"); gleich([REG.kaufe(s, "gesa", "suppe", { kerbe: true }).ok, s.schuld["du>gesa"], s.geld], [true, 2, 1], "auf Kerbe kaufen");
  s.dinge.brief = 1; s.dinge.messer = 1; gleich(REG.ankauf(s, "gesa").map(a => [a.ding, a.preis]), [["laterne", 3], ["suppe", 1], ["messer", 2]], "Ankauf zur Hälfte, Unverkäufliches fehlt"); gleich([REG.verkaufe(s, "gesa", "messer").ok, s.geld, s.dinge.messer, REG.verkaufe(s, "gesa", "brief").ok], [true, 3, undefined, false], "verkaufen");
  s = neu(); s.dinge = { messer: 1, joppe: 1, suppe: 1, brief: 1 }; const w0 = REG.werte(s); post.length = 0; soll(REG.anlegen(s, "messer") && REG.anlegen(s, "joppe") && !REG.anlegen(s, "suppe") && !REG.anlegen(s, "laterne"), "anlegen"); const w1 = REG.werte(s);
  gleich([w1.angriff - w0.angriff, w1.schutz, w1.lebenMax, +w1.ausdauerFaktor.toFixed(2), s.an.waffe, s.an.kleid, gesendet("anlegen").length], [2, 2, 110, 0.9, "messer", "joppe", 2], "Werte aus Ausrüstung"); s.kann.standfest = 1; soll(REG.werte(s).blockkosten === w0.blockkosten - 5, "Werte aus Können");
  s.leben = 110; soll(REG.ablegen(s, "kleid") && s.an.kleid === null && s.leben === 100 && !REG.ablegen(s, "kleid"), "ablegen (Leben sinkt auf das neue Höchstmaß)");
  gleich(REG.benutze(s, "suppe"), { ok: false, grund: "satt" }, "satt"); s.leben = 50; post.length = 0; gleich([REG.benutze(s, "suppe").ok, s.leben, s.dinge.suppe, gesendet("essen").length], [true, 80, undefined, 1], "essen");
  post.length = 0; gleich([REG.benutze(s, "brief").ok, s.dinge.brief, s.f["weiss.brief"], gesendet("lesen")[0].titel], [true, 1, 1, "An den alten Lohmann"], "lesen"); gleich(REG.benutze(s, "laterne").grund, "fehlt", "benutzen, was man nicht hat");
  s = neu(); gleich(REG.lernbar(s, "gesa").map(e => [e.id, e.geht, e.grund]), [["standfest", false, "wenn"]], "lernbar: Bedingung"); s.f["kennt.gesa"] = 1; gleich(REG.lerne(s, "standfest").grund, "lp", "lernen ohne Lernpunkt"); s.lp = 1; gleich(REG.lerne(s, "standfest").grund, "geld", "lernen ohne Geld");
  s.geld = 5; post.length = 0; gleich([REG.lerne(s, "standfest").ok, s.lp, s.geld, s.kann.standfest, REG.lernbar(s, "gesa").length, gesendet("lernen").length], [true, 0, 2, 1, 0, 1], "lernen");

  // ---- Tagebuch und Flussrecht ----
  s = neu(); BED.wirke("schuld(du,gesa,11); tb(kohlen.anfang); zeit(3); tb(rechnung.anfang); bis(6); tb(kohlen.ende); aufgabe(kohlen,2); regel(2)", s);
  const T = REG.tagebuch(s); gleich(T.map(a => [a.id, a.titel, a.status, a.eintraege.map(e => e.zeit)]), [["rechnung", "Neun Ösen", 1, ["Tag 1, 10:30 Uhr"]], ["kohlen", "Der Hund, den ich nicht habe", 2, ["Tag 1, 7:30 Uhr", "Tag 2, 6:00 Uhr"]]], "Tagebuch nach Aufgaben, offene zuerst");
  gleich([T[0].eintraege[0].text, T[1].eintraege[0].text], ["Ich heiße jetzt Elf.", "Am Kohlenplatz sind Hunde, Ada."], "Platzhalter im Tagebuch"); gleich(REG.flussrecht(s), [{ nr: 2, text: "Wer schuldet, den trägt die Zehre nicht." }], "Flussrecht-Seite");

  // ---- Anwesenheit, Auslöser, Gegner, Szenen, Übergänge, Schlaf ----
  s = neu(); gleich([REG.seite(s), REG.hier(s), REG.anwesend(s, "gesa").stelle, REG.anwesend(s, "harm")], ["sued", ["gesa", "mette"], "platz", null], "wer ist da (Morgen, Südufer)");
  s.uhr = 23; gleich(REG.hier(s), [], "nachts"); s.uhr = 12; s.fort.mette = 1; s.f["tat.weg"] = 1; gleich(REG.hier(s), [], "fort / Plan ohne Stelle"); s.ort.z = 40; gleich([REG.seite(s), REG.hier(s), BED.pruefe("drueben", s)], ["nord", ["jorin"], true], "drüben trifft man nur, wer drüben ist");
  gleich(REG.moeglich(s), ["feuer"], "Auslöser nach Uferseite"); soll(REG.loese(s, "feuer") && s.f["war.drueben"] === 1 && !REG.loese(s, "feuer") && !REG.moeglich(s).length, "Auslöser nur einmal"); soll(!REG.loese(s, "regen"), "Auslöser mit selbst: true lässt sich von Hand betätigen");
  s = neu(); s.phase = 4; s.uhr = 19.5; REG.warte(s, 1); soll(s.wasser === "tief" && !s.genommen.ebbe && REG.taktFehler === null, "Auslöser mit immer: true greift nicht zur vollen Stunde");
  s = neu(); s.f["kennt.gesa"] = 1; s.uhr = 15; s.leben = 20; gleich(REG.gegner(s), ["hunde"], "Gegner in der Welt"); post.length = 0; REG.unterliege(s, "hunde");
  gleich([s.schuld["du>gesa"], s.uhr, s.tag, s.leben, s.f["tat.umgefallen"], s.besiegt.hunde, gesendet("stand").length], [2, 6, 2, 100, 1, undefined, 1], "Niederlage: Lange Bank, zwei Ösen mehr, nächster Morgen"); REG.besiege(s, "hunde"); gleich([s.geld, s.besiegt.hunde, REG.gegner(s)], [5, 1, []], "Sieg");
  gleich(REG.wege(s, "glocke"), ["decken"], "Wege einer Szene"); soll(!REG.gehe(s, "glocke", "zeigen") && REG.gehe(s, "glocke", "decken") && s.f["tat.gedeckt"] === 1, "Weg gehen");
  gleich([REG.ausgang(s), (s.schuld = {}, REG.ausgang(s)), (s.f["tat.geleit"] = 1, REG.ausgang(s)), REG.schlusstext(s, "geleit")], [null, "durchgang", "geleit", "Alle fahren, Ada.\n\nDer Alte winkt."], "Ausgang nach Rang, Schlusstext mit Nachsatz");
  s = neu(); s.uhr = 10; s.geld = 7; s.schuld = { "du>gesa": 9 }; gleich([REG.uebergang(s, "faehre").grund, REG.uebergang(s, "seichte").grund, REG.uebergang(s, "faehre").mit], ["schuld", "wenn", ["du", "mette"]], "Übergang prüfen");
  post.length = 0; let e = REG.quere(s, "faehre"); gleich([e.geht, s.geld, REG.seite(s), s.uhr, gesendet("uebergang")[0].traegt], [false, 4, "sued", 10.5, false], "Fähre bleibt stehen, das Fahrgeld ist trotzdem weg");
  s.schuld = {}; e = REG.quere(s, "faehre"); gleich([e.geht, s.geld, REG.seite(s)], [true, 1, "nord"], "Fähre trägt"); gleich(REG.quere(s, "faehre").grund, "geld", "ohne Fahrgeld"); s.wasser = "tief"; soll(REG.quere(s, "seichte").geht && REG.seite(s) === "sued", "Seichte bei Niedrigwasser");
  s.uhr = 23; gleich(REG.uebergang(s, "faehre").grund, "wenn", "nachts fährt Mette nicht"); gleich([REG.schlafe(s), s.uhr, s.tag], [6, 6, 2], "schlafen bis 6"); gleich([REG.schlafe(s), s.uhr], [20, 20], "schlafen bis 20");
  return n;
}

// =====================================================================================================================================
// 2. Inhalte ohne Spielen
// =====================================================================================================================================
const DATEN = ["LEUTE", "DINGE", "KOENNEN", "AUFGABEN", "AUSLOESER", "GRUPPEN", "SZENEN", "AUSGAENGE", "REGELN", "LESEN", "BEGRIFFE", "ANFANG", "UEBERGAENGE"];
// Wörter, in denen ae, oe, ue richtig sind (klein geschrieben, als Wortteil)
const UMLAUT_AUSNAHMEN = ["zuerst", "zuerk", "zuerw", "zuein", "zueig", "tue", "tuend", "getue", "duell", "duett", "statue", "soeben", "poet", "poesie", "oboe", "koexist", "aero", "israel", "michael", "raphael", "manuel", "samuel", "dreyer", "bisquere", "eventuell", "aktuell", "manuell", "individuell", "sexuell", "virtuell", "rituell", "bluse", "fluess"];
function umlautFalle(text, ausnahmen) {                                           // gibt das erste verdächtige Wort zurück
  for (const wort of text.split(/[^A-Za-zÄÖÜäöüß]+/)) {
    const k = wort.toLowerCase(); if (k.length < 3 || !/ae|oe|ue/.test(k)) continue;
    if (ausnahmen.some(a => k.includes(a))) continue;
    if (/ae|oe/.test(k) || /(^|[^aeq])ue/.test(k)) return wort;
  }
  return null;
}
function textFehler(text, art, ausnahmen) {                                       // art: "satz" (endet mit Satzzeichen) oder "name"
  const aus = [];
  if (typeof text !== "string" || !text.trim()) return ["Text fehlt"];
  if (text !== text.trim()) aus.push("Leerzeichen am Rand");
  if (/ {2}/.test(text)) aus.push("doppeltes Leerzeichen");
  if (/ [,.;:!?…]/.test(text)) aus.push("Leerzeichen vor einem Satzzeichen");
  if (/[,;:!?][A-Za-zÄÖÜäöü]/.test(text)) aus.push("nach einem Satzzeichen fehlt das Leerzeichen");
  const m = /["<>`\\_*#|~^\t\u0000-\u0008]|\.\.\.|''| - |--/.exec(text.replace(/\{(name|zahl|Zahl)\}/g, "x"));
  if (m) aus.push("verbotenes Zeichen „" + m[0] + "“" + (m[0] === "\"" ? " (deutsche Anführungszeichen „ “ nehmen)" : m[0] === "..." ? " (… nehmen)" : m[0] === " - " || m[0] === "--" ? " (Gedankenstrich – nehmen)" : ""));
  if (/[{}]/.test(text.replace(/\{(name|zahl|Zahl)\}/g, ""))) aus.push("geschweifte Klammer (Platzhalter sind nur {name}, {zahl}, {Zahl})");
  const u = umlautFalle(text.replace(/\{(name|zahl|Zahl)\}/g, ""), ausnahmen); if (u) aus.push("Umlaut umschrieben? „" + u + "“ (ä, ö, ü schreiben; echte Ausnahmen in die Liste)");
  if (art === "satz" && !/[.!?…:“’)–]$/.test(text)) aus.push("am Ende fehlt das Satzzeichen");
  if (art === "satz" && /^[a-zäöü]/.test(text)) aus.push("beginnt klein");
  return aus;
}

function statisch(W, melde, hinweis, opt) {
  const { BED, GES, REG } = W, D = {}; DATEN.forEach(n => { D[n] = W.hol(n); });
  const ORTE = W.hol("ORTE"), fehler = (wo, was) => melde(WO + ", " + wo, was), ausnahmen = UMLAUT_AUSNAHMEN.concat(opt.ausnahmen || []);
  const L = D.LEUTE || {}, DI = D.DINGE || {}, KO = D.KOENNEN || {}, AU = D.AUFGABEN || {}, AL = D.AUSLOESER || {}, GR = D.GRUPPEN || {}, SZ = D.SZENEN || {}, AG = D.AUSGAENGE || {}, RE = D.REGELN || [], LE = D.LESEN || {}, BG = D.BEGRIFFE || {}, AN = D.ANFANG || {};
  const UE = D.UEBERGAENGE || REG.UEBER, alle = GES.alle();
  W.fehler.forEach(f => fehler("Laden", f));
  if (!D.BEGRIFFE) fehler("Daten", "BEGRIFFE fehlt (Liste aller Namen in Bedingungen und Wirkungen)");
  if (!D.AUSGAENGE || !Object.keys(AG).length) fehler("Daten", "AUSGAENGE fehlt oder ist leer");

  // ---- alle Texte der Bedingungssprache einsammeln ----
  const texte = [];                                                              // { wo, text, art: "b"|"w" }
  for (const f in alle) for (const n in alle[f]) {
    const k = alle[f][n]; k.teile.forEach(t => { if (t.bed) texte.push({ wo: "Gespräch " + f + ", Zeile " + t.zeile, text: t.bed, art: "b" }); if (t.tu) texte.push({ wo: "Gespräch " + f + ", Zeile " + t.zeile, text: t.tu, art: "w" }); });
    k.wahl.forEach(w => { if (w.bed) texte.push({ wo: "Gespräch " + f + ", Zeile " + w.zeile, text: w.bed, art: "b" }); });
  }
  const WIRK = { tu: 1, sieg: 1, niederlage: 1 };
  (function geh(o, wo, tiefe) {
    if (!o || typeof o !== "object" || tiefe > 7) return;
    for (const k in o) {
      const v = o[k], hier = Array.isArray(o) ? wo + "[" + k + "]" : wo + "." + k;
      if (typeof v === "string") { if (k === "wenn") texte.push({ wo: hier, text: v, art: "b" }); else if (WIRK[k]) texte.push({ wo: hier, text: v, art: "w" }); }
      else if (k === "wenn" || WIRK[k]) { if (v !== undefined && v !== null) fehler(hier, "muss ein Text sein"); }
      else geh(v, hier, tiefe + 1);
    }
  })({ LEUTE: L, DINGE: DI, KOENNEN: KO, AUSLOESER: AL, GRUPPEN: GR, SZENEN: SZ, AUSGAENGE: AG, UEBERGAENGE: UE, ORTE: ORTE ? { DINGE: ORTE.DINGE, LICHTER: ORTE.LICHTER, RAEUME: ORTE.RAEUME } : null }, "", 0);
  const N = { liest: {}, schreibt: {} }, ARTEN = ["dinge", "figuren", "koennen", "aufgaben", "eintraege", "regeln", "versprechen", "szenen", "haendler", "gruppen", "lesen", "stellen", "ausgaenge", "ausloeser"]; ARTEN.forEach(a => { N[a] = {}; });
  const aufrufe = [];                                                            // { name, args, wo }
  for (const t of texte) {
    const f = BED.fehler(t.text, t.art); if (f) { if (!t.wo.startsWith("Gespräch")) fehler(t.wo.replace(/^\./, ""), f); continue; }   // Gesprächsfehler meldet GES.pruefe mit Zeile
    const n = BED.namen(t.text, t.art), wo = t.wo.replace(/^\./, "");
    for (const a of ["liest", "schreibt"].concat(ARTEN)) n[a].forEach(x => { (N[a][x] || (N[a][x] = [])).push(wo); });
    n.aufrufe.forEach(a => aufrufe.push({ name: a.name, args: a.args, wo, art: t.art }));
  }
  const ruft = (name, art) => aufrufe.filter(a => a.name === name && (!art || a.art === art));

  // ---- Gespräche ----
  const einstiege = ruft("rede").map(a => a.args[0] + "." + (a.args[1] || "start")), gp = GES.pruefe({ einstiege });
  gp.fehler.forEach(f => fehler("Gespräch", f)); gp.hinweise.forEach(f => hinweis("Gespräch " + f));
  einstiege.forEach(e => { if (!GES.hat(...e.split("."))) fehler("Daten", "rede(" + e.replace(".", ",") + "): den Knoten gibt es nicht"); });
  for (const f in alle) if (!L[f]) fehler("Gespräch " + f, "die Figur steht nicht in LEUTE");
  for (const f in L) if ((L[f].plaene || []).some(p => p.stelle) && !alle[f]) hinweis("LEUTE." + f + " ist in der Welt, hat aber kein Gespräch");

  // ---- Namen: stehen in BEGRIFFE, werden gesetzt und gelesen ----
  const fest = new Set(BED.FEST), anfangF = AN.f || {};
  const benutzt = new Set(Object.keys(N.liest).concat(Object.keys(N.schreibt), Object.keys(anfangF)));
  for (const n of benutzt) if (!fest.has(n) && !(n in BG)) fehler("Namen", "„" + n + "“ steht nicht in BEGRIFFE (Tippfehler?) – benutzt in " + (N.liest[n] || N.schreibt[n] || ["ANFANG.f"]).slice(0, 3).join("; "));
  for (const n in BG) {
    const b = BG[n], weltArt = b && typeof b === "object" ? b.welt || "" : "", text = typeof b === "string" ? b : b && b.text;
    if (!/^[a-z0-9_]+(\.[a-z0-9_]+)*$/.test(n)) fehler("BEGRIFFE", "„" + n + "“ ist kein gültiger Name (a-z, 0-9, _ und .)");
    if (fest.has(n)) fehler("BEGRIFFE", "„" + n + "“ ist ein fester Name und gehört nicht in die Liste");
    if (n.startsWith("kauf.")) fehler("BEGRIFFE", "„" + n + "“: Namen mit „kauf.“ gehören dem Handel");
    if (!text) fehler("BEGRIFFE", "„" + n + "“ hat keine Erklärung");
    const gesetzt = N.schreibt[n] || n in anfangF || weltArt === "setzt" || weltArt === "beides" || weltArt === true, gelesen = N.liest[n] || weltArt === "liest" || weltArt === "beides" || weltArt === true;
    if (!gesetzt && !gelesen) fehler("BEGRIFFE", "„" + n + "“ wird nirgends benutzt");
    else if (!gesetzt) fehler("Namen", "„" + n + "“ wird gelesen (" + N.liest[n][0] + "), aber nie gesetzt");
    else if (!gelesen) fehler("Namen", "„" + n + "“ wird gesetzt (" + (N.schreibt[n] || ["ANFANG"])[0] + "), aber nie gelesen");
  }

  // ---- Verweise: alles, was genannt wird, gibt es ----
  const gibt = (art, liste, test, was) => { for (const x in N[art]) if (!test(x)) fehler("Verweise", was + " „" + x + "“ gibt es nicht – genannt in " + N[art][x].slice(0, 3).join("; ")); };
  const figur = x => x === "du" || !!L[x];
  gibt("dinge", DI, x => !!DI[x], "Ding"); gibt("figuren", L, figur, "Figur"); gibt("koennen", KO, x => !!KO[x], "Fertigkeit"); gibt("aufgaben", AU, x => !!AU[x], "Aufgabe");
  gibt("eintraege", AU, x => !!BED.eintrag(x), "Tagebucheintrag"); gibt("regeln", RE, x => RE.some(r => r.nr === +x), "Regel"); gibt("szenen", SZ, x => !!SZ[x], "Szene"); gibt("gruppen", GR, x => !!GR[x], "Gruppe");
  gibt("haendler", L, x => !!(L[x] && L[x].ware), "Händler (Figur mit ware)"); gibt("lesen", LE, x => !!LE[x], "Lesestück"); gibt("ausgaenge", AG, x => !!AG[x], "Ausgang"); gibt("ausloeser", AL, x => !!AL[x], "Auslöser");
  if (ORTE) gibt("stellen", null, x => !!REG.stelle(x), "Stelle");
  const eindeutig = {}; for (const a in AU) for (const k in AU[a].eintraege || {}) (eindeutig[k] || (eindeutig[k] = [])).push(a);
  for (const x in N.eintraege) if (x.indexOf(".") < 0 && eindeutig[x] && eindeutig[x].length > 1) fehler("Verweise", "Tagebucheintrag „" + x + "“ gibt es in mehreren Aufgaben (" + eindeutig[x].join(", ") + "): als aufgabe.kennung schreiben – " + N.eintraege[x][0]);
  const stelle = (s, wo) => { if (s && ORTE && !REG.stelle(s)) fehler(wo, "Stelle „" + s + "“ gibt es nicht (ORTE.PLAETZE oder raum.platz)"); };
  for (const id in L) {
    const p = L[id], wo = "LEUTE." + id; if (!/^[a-z0-9_]+$/.test(id)) fehler(wo, "Kennung: nur a-z, 0-9, _");
    (p.ware || []).forEach(w => { if (!DI[w.ding]) fehler(wo, "ware: Ding „" + w.ding + "“ gibt es nicht"); else if (!DI[w.ding].preis) fehler(wo, "ware: „" + w.ding + "“ hat keinen Preis"); });
    (p.plaene || []).forEach((q, i) => { stelle(q.stelle, wo + ".plaene[" + i + "]"); if ((q.von === undefined) !== (q.bis === undefined) || (q.von !== undefined && !(q.von >= 0 && q.von <= 24 && q.bis >= 0 && q.bis <= 24))) fehler(wo + ".plaene[" + i + "]", "von/bis: beide angeben, 0 bis 24"); });
    if (p.erbe && !L[p.erbe]) fehler(wo, "erbe „" + p.erbe + "“ gibt es nicht");
  }
  for (const id in DI) {
    const d = DI[id], wo = "DINGE." + id; if (d.lies && !LE[d.lies]) fehler(wo, "Lesestück „" + d.lies + "“ gibt es nicht"); if (d.platz && !REG.PLAETZE.includes(d.platz)) fehler(wo, "platz „" + d.platz + "“ gibt es nicht (" + REG.PLAETZE.join(", ") + ")");
    if (!d.art) fehler(wo, "art fehlt"); if (d.wirkt && !REG.platzVon(id)) fehler(wo, "wirkt, lässt sich aber nicht anlegen (art oder platz: " + REG.PLAETZE.join(", ") + ")");
    if (d.art === "lesen" && !d.lies) fehler(wo, "art lesen ohne lies");
  }
  for (const id in KO) { const k = KO[id], wo = "KOENNEN." + id; if (k.lehrer && !L[k.lehrer]) fehler(wo, "Lehrer „" + k.lehrer + "“ gibt es nicht"); if (!k.lehrer && !N.koennen[id]) fehler(wo, "hat keinen Lehrer und wird nirgends mit lerne(…) vergeben"); }
  for (const id in AL) { stelle(AL[id].stelle, "AUSLOESER." + id); if (!AL[id].tu) fehler("AUSLOESER." + id, "ohne Wirkung (tu)"); if (AL[id].selbst && !AL[id].wenn) fehler("AUSLOESER." + id, "selbst: true ohne Bedingung"); }
  for (const id in GR) stelle(GR[id].stelle, "GRUPPEN." + id);
  for (const id in UE) { const u = UE[id]; (u.mit || []).forEach(m => { const w = typeof m === "string" ? m : m.wer; if (!L[w] && D.LEUTE && D.UEBERGAENGE) fehler("UEBERGAENGE." + id, "mit: Figur „" + w + "“ gibt es nicht"); }); for (const s in u.an || {}) stelle(u.an[s], "UEBERGAENGE." + id); }
  for (const id in SZ) { const wege = SZ[id].wege || [], ids = wege.map(w => w.id); if (ids.some((x, i) => !x || ids.indexOf(x) !== i)) fehler("SZENEN." + id, "jeder Weg braucht eine eigene id"); if (wege.length && !wege.some(w => !w.wenn)) hinweis("SZENEN." + id + ": kein Weg ohne Bedingung (bleibt immer einer offen?)"); }
  for (const d in AN.dinge || {}) if (!DI[d]) fehler("ANFANG", "Ding „" + d + "“ gibt es nicht");
  for (const p in AN.an || {}) if (AN.an[p] && (!(AN.dinge || {})[AN.an[p]] || REG.platzVon(AN.an[p]) !== p)) fehler("ANFANG", "an." + p + ": „" + AN.an[p] + "“ ist nicht im Beutel oder gehört nicht an diesen Platz");
  for (const k in AN.schuld || {}) k.split(">").forEach(f => { if (!figur(f)) fehler("ANFANG", "Schuld „" + k + "“: Figur „" + f + "“ gibt es nicht"); });
  for (const v in AN.versprechen || {}) [AN.versprechen[v].an, AN.versprechen[v].von || "du"].forEach(f => { if (!figur(f)) fehler("ANFANG", "Versprechen „" + v + "“: Figur „" + f + "“ gibt es nicht"); });
  for (const f in AN.tot || {}) if (!L[f]) fehler("ANFANG", "tot: Figur „" + f + "“ gibt es nicht");
  for (const k in AN.kann || {}) if (!KO[k]) fehler("ANFANG", "Fertigkeit „" + k + "“ gibt es nicht");

  // ---- Versprechen: was gegeben wird, lässt sich einlösen; was gefragt wird, wird gegeben ----
  const gegeben = new Set(ruft("versprich").map(a => a.args[0]).concat(Object.keys(AN.versprechen || {}))), geloest = new Set(ruft("erfuelle").map(a => a.args[0]).concat(ruft("erlass").filter(a => a.args.length === 1).map(a => a.args[0])));
  for (const v in N.versprechen) if (!gegeben.has(v)) fehler("Versprechen", "„" + v + "“ wird nie gegeben (versprich) – genannt in " + N.versprechen[v][0]);
  for (const v of gegeben) if (!geloest.has(v)) fehler("Versprechen", "„" + v + "“ lässt sich nie einlösen (weder erfuelle noch erlass): Das Wasser trägt dann nie wieder");

  // ---- Alles wird gebraucht ----
  const vergeben = new Set(ruft("tb").map(a => (BED.eintrag(String(a.args[0])) || [])[1]));
  for (const a in AU) {
    if (!AU[a].titel) fehler("AUFGABEN." + a, "titel fehlt"); const e = AU[a].eintraege || {}; if (!Object.keys(e).length) fehler("AUFGABEN." + a, "keine Einträge");
    for (const k in e) if (!vergeben.has(a + "." + k)) fehler("AUFGABEN." + a, "Tagebucheintrag „" + k + "“ wird nie vergeben (tb(" + a + "." + k + "))");
    if (!ruft("aufgabe", "w").some(q => q.args[0] === a && (q.args[1] === 2 || q.args[1] === 3))) fehler("AUFGABEN." + a, "wird nie erledigt und scheitert nie (aufgabe(" + a + ",2) fehlt)");
  }
  for (const id in SZ) if (!N.szenen[id]) fehler("SZENEN." + id, "wird nirgends ausgelöst (szene(" + id + "))");
  for (const id in GR) if (!GR[id].stelle && !GR[id].seite && !ruft("kampf").some(a => a.args[0] === id)) fehler("GRUPPEN." + id, "steht nirgends (stelle) und wird nirgends gerufen (kampf(" + id + "))");
  for (const id in AG) if (!ruft("ausgang").some(a => a.args[0] === id)) fehler("AUSGAENGE." + id, "wird nirgends erreicht (ausgang(" + id + "))");
  for (const id in LE) if (!N.lesen[id] && !Object.keys(DI).some(d => DI[d].lies === id)) fehler("LESEN." + id, "wird nirgends gelesen");
  RE.forEach(r => { if (!ruft("regel", "w").some(a => a.args[0] === r.nr)) fehler("REGELN", "Regel " + r.nr + " wird nie begriffen (regel(" + r.nr + "))"); });
  const zuHaben = new Set(ruft("gib").map(a => a.args[0]).concat(Object.keys(AN.dinge || {}))); for (const id in L) (L[id].ware || []).forEach(w => zuHaben.add(w.ding));
  for (const d in DI) if (!zuHaben.has(d)) hinweis("DINGE." + d + " ist nirgends zu bekommen (gib, ware, ANFANG)");
  const rangliste = Object.keys(AG).map(id => AG[id].rang); if (rangliste.some((r, i) => typeof r !== "number" || rangliste.indexOf(r) !== i)) fehler("AUSGAENGE", "jeder Ausgang braucht einen eigenen rang (Zahl)");

  // ---- Sichtbare Texte ----
  let zahlTexte = 0; const pruefText = (wo, text, art, lang) => { zahlTexte++; textFehler(text, art, ausnahmen).forEach(f => fehler(wo, f + ": „" + String(text).slice(0, 60) + "“")); if (lang && typeof text === "string" && text.length > lang) fehler(wo, "Text hat " + text.length + " Zeichen (höchstens " + lang + ")"); };
  for (const f in alle) for (const n in alle[f]) { const k = alle[f][n]; k.teile.forEach(t => { if (t.art === "zeile" || t.art === "regie") pruefText("Gespräch " + f + ", Zeile " + t.zeile, t.text, "satz"); }); k.wahl.forEach(w => pruefText("Gespräch " + f + ", Zeile " + w.zeile, w.text, "satz")); }
  for (const id in L) pruefText("LEUTE." + id + ".name", L[id].name, "name", 30);
  for (const id in DI) { pruefText("DINGE." + id + ".name", DI[id].name, "name", 28); if (DI[id].text !== undefined) pruefText("DINGE." + id + ".text", DI[id].text, "satz", 160); }
  for (const id in KO) { pruefText("KOENNEN." + id + ".name", KO[id].name, "name", 28); pruefText("KOENNEN." + id + ".text", KO[id].text, "satz", 200); }
  for (const a in AU) { pruefText("AUFGABEN." + a + ".titel", AU[a].titel, "name", 44); for (const k in AU[a].eintraege || {}) pruefText("AUFGABEN." + a + "." + k, AU[a].eintraege[k], "satz", 420); }
  RE.forEach(r => pruefText("REGELN " + r.nr, r.text, "satz", 420));
  for (const id in LE) { pruefText("LESEN." + id + ".titel", LE[id].titel, "name", 60); String(LE[id].text || "").split("\n").filter(z => z.trim()).forEach(z => pruefText("LESEN." + id, z.trim(), "frei")); }
  for (const id in GR) if (GR[id].name !== undefined) pruefText("GRUPPEN." + id + ".name", GR[id].name, "name", 30);
  for (const id in UE) if (D.UEBERGAENGE) pruefText("UEBERGAENGE." + id + ".name", UE[id].name, "name", 30);
  for (const id in AG) {
    pruefText("AUSGAENGE." + id + ".titel", AG[id].titel, "name", 40); String(AG[id].text || "").split("\n").filter(z => z.trim()).forEach(z => pruefText("AUSGAENGE." + id + ".text", z.trim(), "satz")); if (!AG[id].text) fehler("AUSGAENGE." + id, "text fehlt");
    (AG[id].nach || []).forEach((q, i) => pruefText("AUSGAENGE." + id + ".nach[" + i + "]", q.text, "satz"));
  }
  ruft("melde").forEach(a => pruefText(a.wo + ", melde(…)", String(a.args[0]), "satz", 120));
  return { texte: texte.length, sichtbar: zahlTexte, aufrufe, namen: benutzt.size };
}

// =====================================================================================================================================
// 3. Inhalte im Ablauf: der Durchsucher
// =====================================================================================================================================
function ablauf(W, melde, hinweis, opt, stat) {
  const { BED, GES, REG, STAND, SW } = W, fehler = (wo, was) => melde(WO + ", Ablauf" + (wo ? ", " + wo : ""), was);
  const L = W.hol("LEUTE") || {}, DI = W.hol("DINGE") || {}, KO = W.hol("KOENNEN") || {}, AU = W.hol("AUFGABEN") || {}, AL = W.hol("AUSLOESER") || {}, GR = W.hol("GRUPPEN") || {}, SZ = W.hol("SZENEN") || {}, AG = W.hol("AUSGAENGE") || {}, RE = W.hol("REGELN") || [];
  const UE = W.hol("UEBERGAENGE") || REG.UEBER, alle = GES.alle(), rnd = zufall(opt.saat || 1);
  const start = Date.now(), zeit = (opt.zeit || 20) * 1000, ende1 = start + zeit * 0.6, ende2 = start + zeit * 0.9, ende3 = start + zeit;

  // ---- was es zu erreichen gibt ----
  const ziele = new Map();                                                       // Kennung → { art, text, hinweis? }
  const ziel = (k, text, nurHinweis, unter) => ziele.set(k, { text, nurHinweis: !!nurHinweis, unter: unter || null });
  for (const f in alle) for (const n in alle[f]) {
    const k = alle[f][n], kn = "K " + f + " " + n; ziel(kn, "Gespräch " + f + ", Zeile " + k.zeile + ": Knoten „" + n + "“");
    k.teile.forEach((t, i) => {
      if (t.art === "weiche") { ziel("X " + f + " " + n + " " + i, "Gespräch " + f + ", Zeile " + t.zeile + ": Weiche „" + t.bed + "“ greift nie", false, kn); ziel("V " + f + " " + n + " " + i, "Gespräch " + f + ", Zeile " + t.zeile + ": Weiche „" + t.bed + "“ greift immer (was darunter steht, kommt nie)", true, kn); }
      else if (t.bed) ziel("Z " + f + " " + n + " " + i, "Gespräch " + f + ", Zeile " + t.zeile + ": Zeile unter „" + t.bed + "“ erscheint nie", false, kn);
    });
    k.wahl.forEach(w => ziel("W " + f + " " + n + " " + w.nr, "Gespräch " + f + ", Zeile " + w.zeile + ": Auswahl „" + w.text + "“ wird nie angeboten", false, kn));
  }
  for (const id in AL) ziel("A " + id, "AUSLOESER." + id + " greift nie");
  for (const id in SZ) (SZ[id].wege || []).forEach(w => ziel("S " + id + " " + w.id, "SZENEN." + id + ": Weg „" + w.id + "“ ist nie offen"));
  for (const id in GR) { ziel("G+ " + id, "GRUPPEN." + id + " tritt nie auf"); }
  for (const id in UE) ziel("U " + id, "Übergang „" + id + "“ trägt nie", true);
  for (const id in AG) ziel("E " + id, "AUSGAENGE." + id + " wird nie erreicht");
  for (const id in KO) ziel("L " + id, "KOENNEN." + id + " wird nie gelernt");
  RE.forEach(r => ziel("R " + r.nr, "Regel " + r.nr + " wird nie begriffen"));
  for (const a in AU) for (const k in AU[a].eintraege || {}) ziel("T " + a + "." + k, "AUFGABEN." + a + ": Tagebucheintrag „" + k + "“ wird nie geschrieben");
  stat.aufrufe.filter(a => a.name === "aufgabe" && a.art === "w").forEach(a => ziel("Q " + a.args[0] + " " + (a.args[1] === undefined ? 1 : a.args[1]), "AUFGABEN." + a.args[0] + " erreicht nie den Stand " + (a.args[1] === undefined ? 1 : a.args[1])));
  const erreicht = new Set(), offenJeDatei = {}; for (const f in alle) offenJeDatei[f] = Object.keys(alle[f]).length;
  const treffe = k => { if (erreicht.has(k) || !ziele.has(k)) return; erreicht.add(k); if (k[0] === "K") offenJeDatei[k.split(" ")[1]]--; };

  // ---- ein Lauf: Stand, offene Sitzung, Warteschlange (Szenen, Kämpfe, Gespräche, die eine Wirkung angestoßen hat), Ausgang ----
  let A = null, schritte = 0; const sackGespraech = new Map(), sackSzene = new Map(), wurf = new Map(), falscherAusgang = new Map();
  let pfadJetzt = () => [];
  GES.spur = (art, d, n, nr) => {
    if (art === "knoten") treffe("K " + d + " " + n); else if (art === "wahl") treffe("W " + d + " " + n + " " + nr); else if (art === "weiche") treffe("X " + d + " " + n + " " + nr); else if (art === "vorbei") treffe("V " + d + " " + n + " " + nr); else if (art === "bedingt") treffe("Z " + d + " " + n + " " + nr);
    else if (art === "leer" || art === "kreis") { const k = d + "." + n + (art === "kreis" ? " (dreht sich im Kreis)" : ""); if (!sackGespraech.has(k) || sackGespraech.get(k).length > pfadJetzt().length) sackGespraech.set(k, pfadJetzt()); }
  };
  SW.hoere("*", (name, d) => {
    if (!A) return;
    if (name === "szene") { if (SZ[d.id] && (SZ[d.id].wege || []).length) A.q.push(["szene", d.id]); }
    else if (name === "kampf") { if (GR[d.gruppe]) A.q.push(["kampf", d.gruppe]); }
    else if (name === "rede") { if (GES.hat(d.figur, d.knoten)) A.q.push(["rede", d.figur, d.knoten]); }
    else if (name === "ausgang") {
      if (!A.aus && AG[d.id]) {
        A.aus = d.id; treffe("E " + d.id); const soll = REG.ausgang(A.stand);
        if (AG[d.id].wenn !== undefined && soll !== d.id && !falscherAusgang.has(d.id + ">" + soll)) falscherAusgang.set(d.id + ">" + soll, pfadJetzt());
      }
    }
    else if (name === "ausloeser") treffe("A " + d.id); else if (name === "weg") treffe("S " + d.szene + " " + d.weg); else if (name === "besiegt") treffe("G+ " + d.gruppe); else if (name === "niederlage") treffe("G+ " + d.gruppe);
    else if (name === "aufgabe") treffe("Q " + d.id + " " + d.status); else if (name === "tagebuch") treffe("T " + d.id); else if (name === "lernen") treffe("L " + d.id); else if (name === "regel") treffe("R " + d.nr);
    else if (name === "uebergang") { if (d.traegt) treffe("U " + d.id); }
  });
  const packe = a => JSON.stringify({ s: a.stand, g: a.sitz ? a.sitz.merke() : null, q: a.q, aus: a.aus });
  const entpacke = z => { const o = JSON.parse(z), a = { stand: o.s, sitz: null, q: o.q, aus: o.aus }; if (o.g) a.sitz = GES.nimmAuf(a.stand, o.g); return a; };
  function laufeWeiter() {                                                       // Gespräch bis zur nächsten Auswahl; danach, was in der Warteschlange von selbst beginnt
    for (let i = 0; i < 400; i++) {
      if (A.sitz) { let r, n = 0; do { r = A.sitz.weiter(); } while (r.art !== "wahl" && r.art !== "ende" && ++n < 3000); if (r.art === "wahl") return; A.sitz = null; }
      if (A.aus) return;
      if (A.q.length && A.q[0][0] === "rede") { const q = A.q.shift(); A.sitz = GES.beginne(q[1], A.stand, q[2]); continue; }
      return;
    }
  }
  function taten() {
    const s = A.stand, aus = []; if (A.aus) return aus;
    if (A.sitz) { GES.sichtbar(A.sitz.datei, A.sitz.knoten, s).forEach(w => aus.push("w " + w.nr)); return aus; }
    if (A.q.length) {
      const q = A.q[0];
      if (q[0] === "szene") { const w = REG.wege(s, q[1]); if (!w.length && !sackSzene.has(q[1])) sackSzene.set(q[1], pfadJetzt()); w.forEach(id => aus.push("s " + q[1] + " " + id)); return aus; }
      if (q[0] === "kampf") return ["k+ " + q[1], "k- " + q[1]];
    }
    for (const f of REG.hier(s)) {
      if (GES.hat(f)) aus.push("r " + f);
      if (L[f].ware || L[f].kauft) { REG.angebot(s, f).forEach(a => { if (a.preis <= s.geld) aus.push("kauf " + f + " " + a.ding); }); REG.ankauf(s, f).forEach(a => aus.push("verkauf " + f + " " + a.ding)); }
      REG.lernbar(s, f).forEach(e => { if (e.geht) aus.push("lerne " + e.id); });
    }
    REG.moeglich(s).forEach(id => aus.push("a " + id)); REG.gegner(s).forEach(id => aus.push("k+ " + id, "k- " + id));
    for (const d in s.dinge) { const p = REG.platzVon(d); if (p) { if (s.an[p] !== d) aus.push("an " + d); } else if (REG.benutzbar(s, d)) aus.push("b " + d); }
    for (const id in UE) if (REG.uebergang(s, id).geht) aus.push("u " + id);
    aus.push("warte 1", "warte 4", "schlafe");
    return aus;
  }
  const benutztTat = new Map();
  function gewicht(t) {
    const p = t.split(" "), neuK = k => ziele.has(k) && !erreicht.has(k); let g;
    switch (p[0]) {
      case "w": { const w = alle[A.sitz.datei][A.sitz.knoten].wahl[+p[1]]; g = neuK("W " + A.sitz.datei + " " + A.sitz.knoten + " " + p[1]) ? 14 : (w.ziel === "ende" ? 0.7 : 1.2); break; }
      case "r": g = offenJeDatei[p[1]] > 0 ? 5 : 1.6; break;
      case "a": g = neuK("A " + p[1]) ? 14 : 1.5; break;
      case "s": g = neuK("S " + p[1] + " " + p[2]) ? 14 : 1; break;
      case "k+": g = neuK("G+ " + p[1]) ? 10 : 1.5; break;
      case "k-": g = 0.25; break;
      case "lerne": g = 6; break;
      case "u": g = neuK("U " + p[1]) ? 14 : 2; break;
      case "kauf": case "verkauf": g = 0.35; break;
      case "an": g = 0.3; break;
      case "b": g = 0.8; break;
      case "warte": g = p[1] === "1" ? 0.9 : 0.6; break;
      default: g = 0.6;
    }
    const n = benutztTat.get(A.sitz ? A.sitz.datei + A.sitz.knoten + t : t) || 0; return n ? g : g * 3;               // was noch nie getan wurde, zuerst
  }
  function fuehre(t) {
    const p = t.split(" "), s = A.stand; schritte++; const kn = A.sitz ? A.sitz.datei + A.sitz.knoten + t : t; benutztTat.set(kn, (benutztTat.get(kn) || 0) + 1);
    try {
      switch (p[0]) {
        case "w": if (!A.sitz || !A.sitz.waehle(+p[1])) return false; break;
        case "r": if (A.sitz || A.q.length || !REG.hier(s).includes(p[1]) || !GES.hat(p[1])) return false; A.sitz = GES.beginne(p[1], s); break;
        case "a": if (A.sitz || A.q.length || !REG.moeglich(s).includes(p[1]) || !REG.loese(s, p[1])) return false; break;
        case "s": if (A.sitz || !A.q.length || A.q[0][0] !== "szene" || A.q[0][1] !== p[1]) return false; A.q.shift(); if (!REG.gehe(s, p[1], p[2])) return false; break;
        case "k+": case "k-": {
          if (A.sitz) return false;
          if (A.q.length) { if (A.q[0][0] !== "kampf" || A.q[0][1] !== p[1]) return false; A.q.shift(); } else if (!REG.gegner(s).includes(p[1])) return false;
          if (p[0] === "k+") REG.besiege(s, p[1]); else REG.unterliege(s, p[1]); break;
        }
        case "kauf": if (A.sitz || A.q.length || !REG.hier(s).includes(p[1]) || !REG.kaufe(s, p[1], p[2]).ok) return false; break;
        case "verkauf": if (A.sitz || A.q.length || !REG.hier(s).includes(p[1]) || !REG.verkaufe(s, p[1], p[2]).ok) return false; break;
        case "lerne": if (A.sitz || A.q.length || !KO[p[1]] || !REG.hier(s).includes(KO[p[1]].lehrer) || !REG.lerne(s, p[1]).ok) return false; break;
        case "an": if (A.sitz || A.q.length || !REG.anlegen(s, p[1])) return false; break;
        case "b": if (A.sitz || A.q.length || !REG.benutze(s, p[1]).ok) return false; break;
        case "u": if (A.sitz || A.q.length || !REG.quere(s, p[1]).geht) return false; break;
        case "warte": if (A.sitz || A.q.length) return false; REG.warte(s, +p[1]); break;
        case "schlafe": if (A.sitz || A.q.length) return false; REG.schlafe(s); break;
        default: return false;
      }
      laufeWeiter();
      if (REG.taktFehler) { const id = REG.taktFehler; REG.taktFehler = null; if (!wurf.has("takt " + id)) wurf.set("takt " + id, { was: "AUSLOESER." + id + " (selbst, immer) greift endlos: Die Bedingung muss durch die eigene Wirkung falsch werden", pfad: pfadJetzt() }); }
    } catch (e) {
      if (!wurf.has(t + e.message)) wurf.set(t + e.message, { was: "„" + t + "“ wirft: " + e.message, pfad: pfadJetzt() }); A.sitz = null; A.q = []; return false;
    }
    return true;
  }
  // Kurzbild eines Standes: was für den weiteren Verlauf zählt (ohne Uhr, Geld im Einzelnen, schon Gesagtes)
  function bild() {
    const s = A.stand, f = Object.keys(s.f).filter(k => !k.startsWith("kauf.")).sort().map(k => k + "=" + s.f[k]).join(","), sch = Object.keys(s.schuld).sort().join(","), ver = Object.keys(s.versprechen).sort().map(k => k + (s.versprechen[k].aus || (s.versprechen[k].gebrochen ? "!" : "?"))).join(",");
    return [s.phase, REG.seite(s), s.wasser, Math.floor(s.uhr / 6), s.geld >= 12 ? 3 : s.geld >= 3 ? 2 : s.geld ? 1 : 0, f, sch, ver, JSON.stringify(s.aufgaben), Object.keys(s.kann).sort().join(","), Object.keys(s.dinge).sort().join(","), Object.keys(s.fort).sort().join(","), Object.keys(s.tot || {}).sort().join(","), Object.keys(s.besiegt).sort().join(","), Object.keys(s.genommen).sort().join(","), s.regeln.join(""), s.ruf.wort, s.ruf.ruecken, A.sitz ? A.sitz.datei + "." + A.sitz.knoten : "", JSON.stringify(A.q), A.aus || ""].join("|");
  }
  const wuerfle = liste => { let summe = 0; const g = liste.map(t => { const x = gewicht(t); summe += x; return x; }); let r = rnd() * summe; for (let i = 0; i < liste.length; i++) { r -= g[i]; if (r <= 0) return liste[i]; } return liste[liste.length - 1]; };

  // ---- Sammlung: Stände, die Neues brachten; von dort wird verzweigt ----
  const sammlung = [], bilder = new Set(), wege = {};                            // wege[ausgang] = kürzeste gefundene Folge
  const pfadVon = (e, rest) => { const teile = []; for (let x = e; x; x = x.vor) teile.push(x.tat); return [].concat(...teile.reverse(), rest || []); };
  const lebt = e => { for (let x = e; x && !x.lebt; x = x.vor) x.lebt = true; };
  function anfang() { A = { stand: STAND.neu({ name: "Ada", gestalt: "a" }), sitz: null, q: [], aus: null }; REG.takt(A.stand); laufeWeiter(); }
  let jetzt = null, rest = []; pfadJetzt = () => pfadVon(jetzt, rest);
  anfang(); const wurzel = { z: packe(A), vor: null, tat: [], tiefe: 0, n: 0, neu: 1, bild: bild() }; sammlung.push(wurzel); bilder.add(wurzel.bild);
  const LANG = opt.lauf || 40; let laeufe = 0;
  function lauf(e, lang, merkeNeu) {
    A = entpacke(e.z); jetzt = e; rest = []; e.n++;
    for (let i = 0; i < lang; i++) {
      const moeglich = taten(); if (!moeglich.length) break;
      const t = wuerfle(moeglich), vorher = erreicht.size; rest.push(t); if (!fuehre(t)) break;
      const b = bild(), neues = erreicht.size - vorher;
      if (merkeNeu && (neues || !bilder.has(b)) && sammlung.length < 60000) {
        const neu = { z: packe(A), vor: jetzt, tat: rest, tiefe: jetzt.tiefe + rest.length, n: 0, neu: neues, bild: b }; sammlung.push(neu); bilder.add(b); jetzt = neu; rest = [];
      }
      if (A.aus) { const p = pfadJetzt(); if (!wege[A.aus] || wege[A.aus].length > p.length) wege[A.aus] = p; lebt(jetzt); return true; }
    }
    return false;
  }
  const waehle = () => {                                                         // unter ein paar zufälligen den nehmen, der am meisten verspricht (viel Neues, selten benutzt); neue bevorzugt
    let best = null, wert = -1;
    for (let i = 0; i < 4; i++) { const n = sammlung.length, e = sammlung[i < 2 ? Math.floor(n - 1 - rnd() * Math.min(n, 30 + n * 0.1)) : Math.floor(rnd() * n)], x = (1 + e.neu * 2) / (1 + e.n) * (0.5 + rnd()); if (x > wert) { wert = x; best = e; } }
    return best;
  };
  let ruhe = 0, letzte = 0;
  while (Date.now() < ende1 && laeufe < (opt.laeufe || 1e9)) {
    lauf(waehle(), LANG, true); laeufe++;
    if (erreicht.size + sammlung.length !== letzte) { letzte = erreicht.size + sammlung.length; ruhe = 0; } else if (++ruhe > (opt.ruhe || 6000)) break;   // lange nichts Neues: fertig
  }
  const schritteSuche = schritte, zeitSuche = Date.now() - start;

  // ---- Sackgassen: Stände, von denen aus kein Ausgang mehr gefunden wird ----
  const tot = [], N_SCHRITTE = opt.schritte || 60; let ungeprueft = 0, geprueft = 0;
  if (Object.keys(wege).length) {
    const lebendig = new Set(sammlung.filter(e => e.lebt).map(e => e.bild));
    const kandidaten = sammlung.filter(e => !e.lebt && !lebendig.has(e.bild)).sort((a, b) => a.tiefe - b.tiefe);
    for (const k of kandidaten) {
      if (k.lebt || lebendig.has(k.bild)) continue; let v = k.vor, unterTotem = false; for (; v; v = v.vor) if (v.tot) { unterTotem = true; break; } if (unterTotem) { k.tot = true; continue; }
      if (Date.now() > ende2) { ungeprueft++; continue; }
      // kleine Suche von hier: eigene Sammlung, Ziel ist ein Ausgang oder ein Stand, von dem ein Ausgang bekannt ist
      geprueft++; const ort = [k.z], gesehen = new Set([k.bild]); let gefunden = false;
      for (let r = 0; r < (opt.versuche || 40) && !gefunden; r++) {
        A = entpacke(ort[r < 3 ? 0 : Math.floor(rnd() * ort.length)]); jetzt = k; rest = [];
        for (let i = 0; i < N_SCHRITTE; i++) {
          const m = taten(); if (!m.length) break; const t = wuerfle(m); rest.push(t); if (!fuehre(t)) break;
          const b = bild(); if (A.aus || lebendig.has(b)) { gefunden = true; break; }
          if (!gesehen.has(b)) { gesehen.add(b); if (ort.length < 200) ort.push(packe(A)); }
        }
      }
      if (gefunden) { lebt(k); lebendig.add(k.bild); } else { k.tot = true; tot.push(k); }
    }
  }

  // ---- kürzeste Wege nachschärfen: Taten weglassen, solange der Ausgang noch erreicht wird ----
  function spiele(pfad, ziel, lesbar) {
    anfang(); jetzt = null; rest = []; const text = [];
    for (const t of pfad) {
      if (A.aus) break; if (!taten().includes(t)) return null;
      if (lesbar) text.push(lies(t)); rest.push(t); if (!fuehre(t)) return null;
    }
    return ziel === undefined || A.aus === ziel ? (lesbar ? text : true) : null;
  }
  function lies(t) {
    const p = t.split(" "), name = f => L[f] && L[f].name || f;
    switch (p[0]) {
      case "w": return "  „" + alle[A.sitz.datei][A.sitz.knoten].wahl[+p[1]].text + "“";
      case "r": return name(p[1]) + " ansprechen (Tag " + A.stand.tag + ", " + STAND.uhrText(A.stand.uhr) + " Uhr)";
      case "a": return "Auslöser " + p[1]; case "s": return "Szene " + p[1] + ": Weg " + p[2]; case "k+": return "Gruppe " + p[1] + " besiegen"; case "k-": return "gegen Gruppe " + p[1] + " verlieren";
      case "kauf": return "bei " + name(p[1]) + " kaufen: " + p[2]; case "verkauf": return "an " + name(p[1]) + " verkaufen: " + p[2]; case "lerne": return "lernen: " + p[1]; case "an": return "anlegen: " + p[1]; case "b": return "benutzen: " + p[1];
      case "u": return "hinüber: " + p[1]; case "warte": return p[1] + " Stunde" + (p[1] === "1" ? "" : "n") + " warten"; default: return "schlafen";
    }
  }
  for (const id in wege) {
    let p = wege[id];
    for (let runde = 0, kuerzer = true; runde < 4 && kuerzer && Date.now() < ende3; runde++) {
      kuerzer = false;
      for (let breit = Math.max(1, p.length >> 2); breit >= 1; breit >>= 1) for (let i = p.length - breit; i >= 0 && Date.now() < ende3; i -= breit) { const q = p.slice(0, i).concat(p.slice(i + breit)); if (spiele(q, id)) { p = q; kuerzer = true; } }
    }
    wege[id] = p;
  }
  A = null;

  // ---- Bericht ----
  const zeigPfad = p => { const l = spiele(p, undefined, true); A = null; return l ? l.join(" → ").replace(/ → {2}/g, " ") : p.join(" → "); };
  const kurz = p => { const t = zeigPfad(p); return t.length > 700 ? "… " + t.slice(-700) : t; };
  if (!Object.keys(wege).length && Object.keys(AG).length) fehler("", "kein einziger Ausgang wurde erreicht (" + schritteSuche + " Schritte, " + sammlung.length + " Stände) – Sackgassen lassen sich so nicht beurteilen");
  let nie = 0, nieHinweis = 0;
  for (const [k, z] of ziele) {
    if (erreicht.has(k) || (z.unter && !erreicht.has(z.unter))) continue;
    if (z.nurHinweis) { nieHinweis++; hinweis("Ablauf: " + z.text); } else { nie++; fehler("nie erreicht", z.text); }
  }
  for (const [k, p] of sackGespraech) fehler("Sackgasse", "Gespräch " + k + " steht ohne sichtbare Auswahl da. Weg: " + kurz(p));
  for (const [k, p] of sackSzene) fehler("Sackgasse", "Szene " + k + ": kein Weg ist offen. Weg: " + kurz(p));
  for (const [k, p] of falscherAusgang) { const [ist, soll] = k.split(">"); fehler("Ausgang", "„" + ist + "“ wird erreicht, aber nach Formel und Rang gehört zu dieser Lage " + (soll === "null" ? "kein Ausgang" : "„" + soll + "“") + ". Weg: " + kurz(p)); }
  for (const [, w] of wurf) fehler("Fehler", w.was + ". Weg: " + kurz(w.pfad));
  tot.sort((a, b) => a.tiefe - b.tiefe); const gezeigt = new Set(); let totGezeigt = 0;
  for (const k of tot) {
    const p = pfadVon(k), letzteTat = p[p.length - 1] + "|" + k.bild.split("|")[5]; if (gezeigt.has(letzteTat) || totGezeigt >= (opt.zeige || 8)) continue; gezeigt.add(letzteTat); totGezeigt++;
    fehler("Sackgasse", "von diesem Stand aus wird in " + N_SCHRITTE + " Schritten kein Ausgang mehr erreicht (Merker: " + (k.bild.split("|")[5] || "keine") + "). Weg dorthin: " + kurz(p));
  }
  if (tot.length > totGezeigt) hinweis("Ablauf: " + (tot.length - totGezeigt) + " weitere Sackgassen-Stände nicht einzeln gezeigt");
  if (ungeprueft) hinweis("Ablauf: " + ungeprueft + " Stände ohne bekannten Ausgang nicht mehr untersucht (Zeit um; --zeit erhöhen)");
  const wegText = {}; for (const id in wege) wegText[id] = zeigPfad(wege[id]);
  for (const id in AG) if (wege[id]) hinweis("Weg zu „" + id + "“ (" + wege[id].length + " Schritte): " + wegText[id]);
  if (opt.aus) Object.assign(opt.aus, { wege, wegText, sammlung: sammlung.length, schritte, erreicht: erreicht.size, ziele: ziele.size, tot: tot.length });
  return { schritte, schritteSuche, zeitSuche, sammlung: sammlung.length, laeufe, erreicht: [...ziele.keys()].filter(k => erreicht.has(k)).length, ziele: ziele.size, nie, wege, tot: tot.length, geprueft, sack: sackGespraech.size + sackSzene.size, dauer: Date.now() - start };
}

// ---------- Inhalte prüfen: ohne Spielen und im Ablauf ----------
function inhalte(lies, quellen, melde, hinweis, opt) {
  const W = welt(lies, quellen, true), stat = statisch(W, melde, hinweis, opt), alle = W.GES.alle();
  const knoten = Object.keys(alle).reduce((n, f) => n + Object.keys(alle[f]).length, 0);
  const lauf = opt.ohneAblauf ? null : ablauf(W, melde, hinweis, opt, stat);
  return { knoten, figuren: Object.keys(alle).length, stat, lauf };
}

// Die Prüfung prüft sich selbst: eine winzige Geschichte mit eingebauten Fehlern, die alle gefunden werden müssen
const FALLE_DATEN = `
var BEGRIFFE = { "kennt.kass": "Kass getroffen.", "nie.gesetzt": "Wird nur gelesen.", "nie.gelesen": "Wird nur gesetzt.", "weg.zu": "Die Tür ist zu.", "unbenutzt": "Steht nur hier." };
var ANFANG = { geld: 2, schuld: { "du>kass": 1 } };
var LEUTE = { kass: { name: "Kass Wiebe", plaene: [{ stelle: "hier", seite: "sued" }] } };
var DINGE = { spaten: { name: "Torfspaten", art: "waffe", preis: 3, text: "Ein  Spaten" } };
var AUFGABEN = { torf: { titel: "Torf", eintraege: { anfang: "Kass nimmt Leute im Torf.", vergessen: "Das steht nie im Tagebuch." } } };
var AUSLOESER = { tuer: { seite: "sued", wenn: "kennt.kass & !weg.zu", tu: "ausgang(frei)" }, falle: { seite: "sued", wenn: "kennt.kass", tu: "+weg.zu; +nie.gelesen; gib(spaten); gib(hacke)" } };
var AUSGAENGE = { frei: { titel: "Frei", rang: 1, text: "Du gehst." }, nie: { titel: "Nie", rang: 2, text: "Das liest keiner.", wenn: "tipfehler.name" } };
`;
const FALLE_KASS = `
== start
? !kennt.kass -> neu
? nie.gesetzt -> geheim
Kass: Was noch?
-> themen
== neu
! +kennt.kass; tb(torf.anfang); aufgabe(torf,2)
Kass: Ich hab die Regeln nicht gemacht. Ich bin nur der, der sie kann
-> themen
== themen
* Was zahlst du? -> lohn
* Wo geht es raus? -> raus
== lohn
Kass: Vier Oesen der Tag.
-> themen
== raus
Kass: Durch die Tür.
== geheim
Kass: Das hört keiner.
`;
function selbstpruefung(lies, melde) {
  const gefunden = [], hin = [];
  const r = inhalte(lies, [{ name: "falle_daten", code: FALLE_DATEN }, { name: "falle_kass", code: "GES.lade(\"kass\", `" + FALLE_KASS + "`);" }], (wo, was) => gefunden.push(wo + ": " + was), t => hin.push(t), { zeit: 3, saat: 5, ruhe: 1500, versuche: 25, schritte: 30 });
  const erwartet = ["„nie.gesetzt“ wird gelesen", "„nie.gelesen“ wird gesetzt", "„unbenutzt“ wird nirgends benutzt", "„tipfehler.name“ steht nicht in BEGRIFFE", "Ding „hacke“ gibt es nicht", "Tagebucheintrag „vergessen“ wird nie vergeben", "AUSGAENGE.nie: wird nirgends erreicht",
    "doppeltes Leerzeichen", "am Ende fehlt das Satzzeichen", "Umlaut umschrieben? „Oesen“", "nie erreicht: Gespräch kass, Zeile 20: Knoten „geheim“", "AUSGAENGE.nie wird nie erreicht", "Gespräch kass.themen steht ohne sichtbare Auswahl da", "kein Ausgang mehr erreicht (Merker: kennt.kass=1,nie.gelesen=1,weg.zu=1)"];
  erwartet.forEach(e => { if (!gefunden.some(f => f.includes(e))) melde(WO + ", Prüfung der Prüfung", "eingebauter Fehler wird nicht gefunden: " + e); });
  if (!r.lauf || !r.lauf.wege.frei) melde(WO + ", Prüfung der Prüfung", "der Durchsucher findet den Ausgang der Probe nicht"); else if (r.lauf.wege.frei.length !== 2) melde(WO + ", Prüfung der Prüfung", "kürzester Weg der Probe hat " + r.lauf.wege.frei.length + " statt 2 Schritte: " + r.lauf.wege.frei.join(", "));
  return erwartet.length;
}

// =====================================================================================================================================
export function schuldwasserRegeln(lies, melde, optionen) {
  const opt = Object.assign({ zeit: +process.env.SW_ZEIT || 20, saat: 1 }, optionen || {}), hinweise = [], hinweis = t => hinweise.push(t), t0 = Date.now();
  const n = einheit(lies, melde), t1 = Date.now(), fallen = opt.ohneSelbst ? 0 : selbstpruefung(lies, melde), t2 = Date.now();
  const ordner = opt.geschichte ? path.resolve(opt.geschichte) : path.join(WURZEL, JS), quellen = ordnerInhalte(ordner);
  let text = WO + ": " + n + " Einzelprüfungen der Regeln (" + (t1 - t0) + " ms)" + (fallen ? ", " + fallen + " eingebaute Fehler einer Probegeschichte gefunden (" + ((t2 - t1) / 1000).toFixed(1) + " s)" : "");
  if (!quellen.some(q => q.name.startsWith("gespraeche/"))) return text + "; noch keine Inhalte in js/daten und js/gespraeche";
  const r = inhalte(lies, quellen, melde, hinweis, opt); if (opt.aus) opt.aus.hinweise = hinweise;
  text += "; Inhalte: " + r.figuren + " Gespräche mit " + r.knoten + " Knoten, " + r.stat.texte + " Bedingungen und Wirkungen, " + r.stat.namen + " Namen, " + r.stat.sichtbar + " sichtbare Texte";
  if (r.lauf) text += "; Ablauf: " + r.lauf.schritte + " Schritte, " + r.lauf.sammlung + " Stände, " + r.lauf.erreicht + " von " + r.lauf.ziele + " Zielen erreicht, Ausgänge " + (Object.keys(r.lauf.wege).map(id => id + " in " + r.lauf.wege[id].length).join(", ") || "keine") + ", " + (r.lauf.tot + r.lauf.sack) + " Sackgassen (" + (r.lauf.dauer / 1000).toFixed(1) + " s)";
  return text + (hinweise.length ? "; " + hinweise.length + " Hinweise" : "");
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const arg = n => { const i = process.argv.indexOf("--" + n); return i > 0 ? process.argv[i + 1] : undefined; }, hat = n => process.argv.includes("--" + n);
  const fehler = [], t = Date.now(), aus = {}, opt = { aus }; if (arg("geschichte")) opt.geschichte = arg("geschichte"); if (arg("zeit")) opt.zeit = +arg("zeit"); if (arg("saat")) opt.saat = +arg("saat");
  console.log(schuldwasserRegeln(p => fs.readFileSync(path.join(WURZEL, p), "utf8"), (o, w) => fehler.push(o + ": " + w), opt) + " (" + ((Date.now() - t) / 1000).toFixed(1) + " s)");
  const hinweise = aus.hinweise || [], wege = hinweise.filter(h => h.startsWith("Weg zu")), andere = hinweise.filter(h => !h.startsWith("Weg zu"));
  if (hat("wege") && wege.length) console.log("\nKürzeste gefundene Wege:\n- " + wege.join("\n- "));
  if (hat("hinweise") && andere.length) console.log("\n" + andere.length + " Hinweise:\n- " + andere.join("\n- "));
  if (fehler.length) { console.error("\n" + fehler.length + " Fehler:\n- " + fehler.join("\n- ")); process.exit(1); }
}
