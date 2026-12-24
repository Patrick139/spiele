// spiel.js — Ablauf von Snake: Menüs, Steuerung (Wischen, Daumen, Kreuz, Tastatur), Runden, Anzeige, Sterne, Rekorde, Häute, Hauptschleife.
// Phasen (Z.phase): demo (Menü, dahinter spielen Computer-Schlangen), bereit (wartet auf den ersten Wisch), zahl (3-2-1), lauf, schluss
// (kurz ausklingen), tafel (Ende), pause. Zwei Handys: netz.js; der Gastgeber rechnet, der Gast zeigt nur an (Z.gast).
// Gespeichert wird in snake_stand (Sterne, Rekorde, Häute, Optionen); der Rekord des alten Snake bleibt in snake.hiscore.
// Kein Modul; braucht level.js, kern.js, bild.js, ton.js.

function el(id) { return document.getElementById(id); }
function schlafen(ms) { return new Promise(function (ok) { setTimeout(ok, ms); }); }
var TOUCH = ("ontouchstart" in window) || navigator.maxTouchPoints > 0;
var Z = { phase: "demo", w: null, o: null, zahl: 0, zahlLetzte: 9, schlussT: 0, ich: 0, gast: false, seite: "menue", quer: false, vorPause: null, eingefroren: false, test: /[?&]test/.test(location.search), rekordVorher: 0, tafelHaupt: null };

// ---------- Speicher ----------
var STAND = (function () {
  var s = {}, leer = { v: 1, sterne: [], best: {}, haut: 1, gezeigt: [0, 1, 2], stat: { obst: 0, huehner: 0, siege: 0 }, einst: { steuer: "wisch", rand: "zu", tempo: "normal", ton: true, musik: true, ruettelt: true, voll: true, regel: "jagd", bots: 1, stufe: "mittel" } };
  try { s = JSON.parse(localStorage.getItem("snake_stand")) || {}; } catch (e) {}
  var a = Object.assign({}, leer, s); a.stat = Object.assign({}, leer.stat, s.stat); a.einst = Object.assign({}, leer.einst, s.einst); a.best = Object.assign({}, s.best); a.sterne = Array.isArray(s.sterne) ? s.sterne.slice() : []; a.gezeigt = Array.isArray(s.gezeigt) ? s.gezeigt.slice() : [0, 1, 2];
  try { if (!s.v && localStorage.getItem("snake.stumm") === "1") a.einst.ton = false; } catch (e) {}
  return a;
})();
function sichern() { try { localStorage.setItem("snake_stand", JSON.stringify(STAND)); } catch (e) {} }
function klassischRekord(neu) { try { if (neu !== undefined) localStorage.setItem("snake.hiscore", String(neu)); return parseInt(localStorage.getItem("snake.hiscore") || "0", 10) || 0; } catch (e) { return 0; } }
function sterneSumme() { return STAND.sterne.reduce(function (a, b) { return a + (b || 0); }, 0); }
function naechstesLevel() { for (var i = 0; i < LEVEL.liste.length; i++) if (!STAND.sterne[i]) return i; return LEVEL.liste.length; }
function bestSchluessel() { return STAND.einst.rand + "-" + STAND.einst.tempo; }
function bestEndlos() { return Object.keys(STAND.best).reduce(function (a, k) { return Math.max(a, STAND.best[k]); }, 0); }
function zahlText(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, "."); }

// Häute: wann sie frei werden (Reihenfolge wie BILD.HAEUTE)
var HAUT_FREI = [null, null, null,
  ["6 Sterne im Abenteuer", function () { return sterneSumme() >= 6; }],
  ["10 Hühner fangen", function () { return STAND.stat.huehner >= 10; }],
  ["15 Sterne im Abenteuer", function () { return sterneSumme() >= 15; }],
  ["die Eiswelt schaffen", function () { return [8, 9, 10, 11].every(function (i) { return STAND.sterne[i]; }); }],
  ["1.000 Punkte im Endlosspiel", function () { return bestEndlos() >= 1000; }],
  ["den Vulkan schaffen", function () { return [16, 17, 18, 19].every(function (i) { return STAND.sterne[i]; }); }],
  ["30 Sterne im Abenteuer", function () { return sterneSumme() >= 30; }],
  ["3.000 Punkte im Endlosspiel", function () { return bestEndlos() >= 3000; }],
  ["alle Level mit drei Sternen", function () { return sterneSumme() >= 3 * LEVEL.liste.length; }]];
function hautFrei(i) { return !HAUT_FREI[i] || HAUT_FREI[i][1](); }
function neueHaut() { for (var i = 0; i < HAUT_FREI.length; i++) if (hautFrei(i) && STAND.gezeigt.indexOf(i) < 0) { STAND.gezeigt.push(i); sichern(); return i; } return -1; }

// ---------- Bildschirme ----------
function zeige(id) {
  var l = document.querySelectorAll(".schirm"); for (var i = 0; i < l.length; i++) l[i].classList.add("weg");
  if (id) { el(id).classList.remove("weg"); el(id).scrollTop = 0; }
  Z.seite = id; el("tafel").classList.add("weg"); el("ansage").classList.toggle("weg", !!id);
  document.body.classList.toggle("imspiel", id !== "menue"); el("hud").classList.toggle("weg", !!id); grussLeiste(false);
  if (id) { ["hud2", "kreuz"].forEach(function (x) { el(x).classList.add("weg"); }); document.body.classList.remove("gegenueber", "klassisch"); }
  if (!id && document.activeElement && document.activeElement.blur) document.activeElement.blur();      // sonst löst die Leertaste im Spiel den alten Knopf aus
  if (id === "menue") menueFuellen(); if (id === "karte") karteFuellen(); if (id === "haeute") haeuteFuellen();
}
function oeffnen(id) { TON.start(); TON.ereignis({ art: "tipp" }); merken(); zeige(id); }
function merken() { if (!(history.state && history.state.snake)) { try { history.pushState({ snake: 1 }, "", location.pathname + location.search); } catch (e) {} } }     // damit die Zurück-Taste des Handys ins Menü führt
function insMenue() {
  if (typeof NETZ !== "undefined") NETZ.beenden();
  Z.phase = "demo"; Z.o = null; Z.gast = false; Z.ich = 0; TON.musikAn(false); zeige("menue"); demo();
}
window.addEventListener("popstate", function () {
  if (typeof NETZ !== "undefined" && NETZ.linkOffen()) return;
  if (Z.phase === "lauf" || Z.phase === "zahl" || Z.phase === "bereit") { merken(); pause(); return; }
  if (Z.seite !== "menue") insMenue();
});
function menueFuellen() {
  var n = naechstesLevel(), alle = LEVEL.liste.length;
  el("abText").textContent = n < alle ? "Level " + (n + 1) + ": " + LEVEL.liste[n].name : "Alle " + alle + " Level geschafft";
  el("abStand").textContent = "★ " + sterneSumme(); el("abStand").classList.toggle("weg", !sterneSumme());
  var b = STAND.best[bestSchluessel()] || 0;
  el("enText").textContent = (STAND.einst.rand === "zu" ? "mit Mauer" : "ohne Mauer") + ", Tempo " + { ruhig: "gemütlich", normal: "normal", flott: "flott" }[STAND.einst.tempo];
  el("enStand").textContent = zahlText(b); el("enStand").classList.toggle("weg", !b);
}
function karteFuellen() {
  var h = "", n = naechstesLevel(), farben = ["#a5dc55", "#fbe0a0", "#cdeaff", "#4a35a3", "#7a3a3a"];
  LEVEL.welten.forEach(function (name, wi) {
    var st = 0, k = "";
    for (var i = wi * 4; i < wi * 4 + 4; i++) {
      var s = STAND.sterne[i] || 0, zu = i > n; st += s;
      k += '<button data-level="' + i + '"' + (zu ? " disabled" : "") + (i === n ? ' class="naechstes"' : "") + ' aria-label="Level ' + (i + 1) + ", " + LEVEL.liste[i].name + (zu ? ", noch zu" : ", " + s + " Sterne") + '">' + (i + 1) + "<small><b>" + "★★★".slice(0, s) + "</b>" + "★★★".slice(s) + "</small></button>";
    }
    h += '<div class="welt' + (wi > 2 ? " dunkel" : "") + '" style="background:' + farben[wi] + '"><h3><span>' + name + "</span><span>★ " + st + " von 12</span></h3><div class=\"level\">" + k + "</div></div>";
  });
  el("kartenListe").innerHTML = h;
  var b = el("kartenListe").querySelectorAll("button"); for (var i = 0; i < b.length; i++) b[i].onclick = function () { starten({ art: "abenteuer", level: +this.getAttribute("data-level") }); };
  var d = el("kartenListe").querySelector(".naechstes"); if (d && n > 7) d.scrollIntoView({ block: "center" });
}
function haeuteFuellen() {
  var l = el("hautListe"); l.innerHTML = "";
  BILD.HAEUTE.forEach(function (H, i) {
    var frei = hautFrei(i), b = document.createElement("button"), c = document.createElement("canvas"); c.width = 300; c.height = 104; BILD.hautBild(c, i);
    b.className = "haut" + (STAND.haut === i ? " an" : "") + (frei ? "" : " zu"); b.disabled = !frei; b.setAttribute("data-haut", i); b.appendChild(c); b.appendChild(document.createTextNode(H.name));
    if (!frei) { var s = document.createElement("small"); s.textContent = HAUT_FREI[i][0]; b.appendChild(s); }
    b.onclick = function () { STAND.haut = i; sichern(); TON.ereignis({ art: "extra", ding: "herz" }); haeuteFuellen(); };
    l.appendChild(b);
  });
}
function wahl(id, k, dann) {                   // Reihe von Knöpfen, die eine Option in STAND.einst setzt
  var b = el(id).querySelectorAll("button"), malen = function () { for (var i = 0; i < b.length; i++) { var an = b[i].getAttribute("data-w") === String(STAND.einst[k]); b[i].classList.toggle("an", an); b[i].setAttribute("aria-pressed", an); } if (dann) dann(STAND.einst[k]); };
  for (var i = 0; i < b.length; i++) b[i].onclick = function () { STAND.einst[k] = this.getAttribute("data-w"); sichern(); TON.ereignis({ art: "tipp" }); malen(); };
  malen();
}
function schalter(id, k, dann) { var b = el(id), m = function () { b.classList.toggle("an", !!STAND.einst[k]); b.setAttribute("aria-pressed", !!STAND.einst[k]); if (dann) dann(); }; b.onclick = function () { STAND.einst[k] = !STAND.einst[k]; sichern(); m(); TON.ereignis({ art: "tipp" }); }; b.malen = m; m(); }
function tonStellen() { TON.an = !!STAND.einst.ton; TON.musik = !!STAND.einst.musik; TON.ruettelt = !!STAND.einst.ruettelt; }

// ---------- Größe, Anzeigeplatz ----------
function sicher() { var c = getComputedStyle(document.documentElement), n = function (k) { return parseFloat(c.getPropertyValue(k)) || 0; }; return { o: n("--o"), r: n("--r"), u: n("--u"), l: n("--l") }; }
function rand() {
  var s = sicher(), q = window.innerWidth > window.innerHeight, kreuz = kreuzAn(); Z.quer = q;
  document.body.classList.toggle("quer", q); document.body.classList.toggle("hoch", !q);
  if (Z.phase === "demo") return { o: s.o, r: s.r, u: s.u, l: s.l };
  if (q) return { o: s.o + 4, u: s.u + 2, l: s.l + 108, r: s.r + (kreuz ? 180 : 6) };
  return { o: s.o + 58, u: s.u + (kreuz ? 176 : gegenueber() ? 58 : 4), l: s.l + 2, r: s.r + 2 };
}
function gegenueber() { return !!Z.o && Z.o.ort === "ein"; }
function kreuzAn() { return STAND.einst.steuer === "kreuz" && TOUCH && !gegenueber() && Z.phase !== "demo"; }
function einpassen() {
  if (!Z.w) return; var r = rand(); BILD.layout(Z.w, r);
  if (Z.phase !== "demo") { el("kreuz").classList.toggle("weg", !kreuzAn()); document.body.classList.toggle("gegenueber", gegenueber()); el("hud2").classList.toggle("weg", !gegenueber() || Z.quer); }
}
function feldFuer(flaeche) { var p = BILD.platz(rand()); return KERN.groesse(Math.min(p.b, p.h), Math.max(p.b, p.h), flaeche); }
// Der Bildschirm hat eine neue Größe (gedreht, Vollbild an oder aus, Leisten eingeblendet). Im Menü beginnt die Vorführung neu, vor dem ersten
// Wisch die Runde, damit das Feld wieder passt. Entschieden wird das erst, wenn der Zeitgeber abläuft: Beim Start im Vollbild kommt die neue
// Größe noch im Menü an, 120 ms später wartet aber schon das Spiel auf den ersten Wisch.
var groesseT = 0;
function groesseNeu() {
  if (!Z.w) return;
  var vorher = Z.quer; clearTimeout(groesseT);
  groesseT = setTimeout(function () { if (Z.phase === "demo") demo(); else if (Z.phase === "bereit" && !Z.o.W) runde(Z.o); }, 120);
  einpassen(); if (Z.phase === "demo") return;
  hudBauen();
  if (vorher !== Z.quer && Z.phase === "lauf" && !Z.o.netz) zaehlen(2);                       // Handy gedreht: kurz anhalten, dann weiter
}
window.addEventListener("resize", groesseNeu); window.addEventListener("orientationchange", function () { setTimeout(groesseNeu, 60); });
// Vollbild an. Android blendet Adress-, Status- und Navigationsleiste nacheinander aus; gewartet wird, bis die Größe 150 ms gleich geblieben ist (höchstens 0,9 s).
async function vollbild() {
  if (!STAND.einst.voll || !TOUCH || Z.test || document.fullscreenElement || !document.documentElement.requestFullscreen || matchMedia("(display-mode: fullscreen)").matches) return;
  try { await Promise.race([document.documentElement.requestFullscreen({ navigationUI: "hide" }), schlafen(700)]); } catch (e) { return; }
  for (var ab = performance.now(), seit = ab, g = ""; performance.now() - seit < 150 && performance.now() - ab < 900;) { if (g !== innerWidth + "x" + innerHeight) { g = innerWidth + "x" + innerHeight; seit = performance.now(); } await schlafen(25); }
}
// Spiel aus dem Menü beginnen: Ein zweites Tippen, während das Vollbild noch aufgeht, zählt nicht
async function beginnen(dann) { if (beginnen.an) return; beginnen.an = true; TON.start(); merken(); try { await vollbild(); } finally { beginnen.an = false; } dann(); }

// ---------- Runden ----------
function demo() {
  Z.phase = "demo"; var g = feldFuer(window.innerWidth > window.innerHeight ? 420 : 330), n = Math.min(4, Math.floor(naechstesLevel() / 4)), h = STAND.haut;
  Z.w = KERN.neu({ art: "demo", W: g.W, H: g.H, thema: n, arena: 0, spieler: [{ name: "", typ: "ki", stufe: "schwer", haut: h }, { name: "", typ: "ki", stufe: "mittel", haut: h === 1 ? 2 : 1 }] });
  BILD.neueRunde(); einpassen();
}
// o: art, level | regel, ort ("ein" | "pc" | "netz"), spieler, siege, runde, netz
function starten(o) { return beginnen(function () { runde(o); }); }
function runde(o) {
  Z.o = o; Z.phase = "zahl"; Z.ich = 0; Z.gast = false; Z.schlussT = 0; Z.rekordVorher = o.art === "klassisch" ? klassischRekord() : STAND.best[bestSchluessel()] || 0;
  document.body.classList.toggle("klassisch", o.art === "klassisch");
  var e = STAND.einst, g = o.W ? o : feldFuer(o.art === "klassisch" ? 432 : 400), n = { art: o.art, W: g.W, H: g.H, tempo: e.tempo };
  if (o.art === "endlos") n.offen = e.rand === "offen";
  if (o.art === "abenteuer") { n.level = o.level; n.spieler = [{ name: "Du", typ: "mensch", haut: STAND.haut }]; if (LEVEL.liste[o.level].rivale) n.spieler.push({ name: "Rivale", typ: "ki", stufe: LEVEL.liste[o.level].rivale, haut: STAND.haut === 2 ? 1 : 2 }); }
  else if (o.art === "duell") { n.tempo = "normal"; n.regel = o.regel; n.spieler = o.spieler.map(function (s, i) { return Object.assign({ siege: o.siege[i] }, s); }); n.arena = o.arena; n.thema = o.thema; n.dauer = o.dauer || 120000; }
  else n.spieler = [{ name: "Du", typ: "mensch", haut: STAND.haut }];
  Z.w = KERN.neu(n); BILD.neueRunde(); zeige(null); einpassen(); hudBauen(); TON.kombo(0);
  if (o.art === "duell") zaehlen(3);
  else { Z.phase = "bereit"; bereitText(); }
  TON.musikAn(o.art !== "klassisch" && Z.phase !== "bereit", Z.w.thema);
}
var TIPPS = { 0: "Dann öffnet sich ein Loch: nichts wie hinein.", 1: "Friss schnell hintereinander, dann zählt jede Frucht mehr.", 2: "Sei schneller als die andere Schlange.", 3: "Treib das Huhn in eine Ecke. Seine Eier darfst du auch fressen.", 4: "Ins Loch hinein, aus dem Loch derselben Farbe wieder heraus.", 8: "Auf blankem Eis kannst du nicht lenken.", 12: "Du siehst nur, was nah ist. Obst schimmert.", 16: "Blinkt ein Schlot, spuckt er gleich Feuer.", 19: "Das ist das schnellste Level. Fünf Hühner, dann hast du es geschafft." };
function bereitText() {
  var o = Z.o, t, u = !TOUCH ? "Los mit einer Pfeiltaste" : STAND.einst.steuer === "wisch" ? "Wisch, um loszukriechen" : STAND.einst.steuer === "daumen" ? "Tippen, um loszukriechen" : "Mit dem Steuerkreuz geht’s los";
  if (o.art === "abenteuer") { var L = LEVEL.liste[o.level]; t = L.name; u = (L.ziel === "huhn" ? "Fang " + L.n + " Hühner. " : L.rivale ? "Friss " + L.n + " Früchte, bevor es der Rivale schafft. " : "Friss " + L.n + " Früchte. ") + (TIPPS[o.level] ? TIPPS[o.level] + " " : "") + u + "."; }
  else t = o.art === "klassisch" ? "Snake" : "Endlos";
  ansage(t, u);
}
function ansage(t, u, zahl) { var a = el("ansage"); a.classList.toggle("weg", !t && !u); a.firstElementChild.textContent = t || ""; a.firstElementChild.className = zahl ? "zahl" : ""; a.lastElementChild.textContent = u || ""; }
function loslegen() { if (Z.phase !== "bereit") return; Z.phase = "lauf"; ansage(); TON.start(); TON.ereignis({ art: "los" }); TON.musikAn(Z.o.art !== "klassisch", Z.w.thema); }
function zaehlen(n) { Z.phase = "zahl"; Z.zahl = n * 0.7; Z.zahlLetzte = n + 1; el("tafel").classList.add("weg"); TON.musikAn(false); }
function pause(vomFreund) {
  if (Z.phase !== "lauf" && Z.phase !== "zahl" && Z.phase !== "bereit") return;
  Z.vorPause = Z.phase; Z.phase = "pause"; ansage(); TON.musikAn(false); if (Z.o.netz && !vomFreund) NETZ.pause(true);
  tafel("<h2>Pause</h2>" + (vomFreund ? "<p>" + sauber(NETZ.name) + " macht kurz Pause.</p>" : Z.o.art === "abenteuer" ? "<p>Level " + (Z.o.level + 1) + ": " + LEVEL.liste[Z.o.level].name + "</p>" : ""), [
    ["gelb", "Weiter", weiter], ["", tonText(), function (b) { STAND.einst.ton = !STAND.einst.ton; sichern(); tonStellen(); el("sTon").malen(); b.textContent = tonText(); }],
    Z.o.netz ? null : ["", "Nochmal von vorn", nochmal], ["text", Z.o.netz ? "Spiel verlassen" : "Zum Menü", insMenue]]);
}
function tonText() { return STAND.einst.ton ? "Ton aus" : "Ton an"; }
function weiter(vomFreund) { if (Z.phase !== "pause") return; if (Z.o.netz && vomFreund !== true) NETZ.pause(false); el("tafel").classList.add("weg"); if (Z.vorPause === "bereit") { Z.phase = "bereit"; bereitText(); } else zaehlen(3); }
function nochmal() {
  var o = Z.o; el("tafel").classList.add("weg");
  if (o.netz) { NETZ.nochmal(); return; }
  if (o.art === "duell") { duellRunde(Object.assign({}, o, { siege: o.regel === "letzte" ? o.siege.map(function () { return 0; }) : o.siege, runde: 0 })); return; }
  runde(o);
}
function sauber(t) { return String(t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

// ---------- Duelle ----------
function hautNicht(belegt, wunsch) { if (wunsch !== undefined && belegt.indexOf(wunsch) < 0) return wunsch; for (var i = 0; i < 4; i++) if (belegt.indexOf([1, 2, 0, 3][i]) < 0) return [1, 2, 0, 3][i]; return 4; }
function duellOptionen(ort, regel, bots, stufe, gast) {       // gast: { name, haut } beim Spiel mit zwei Handys
  var sp = [{ name: meinName(), typ: "mensch", haut: STAND.haut }], b = [STAND.haut], dazu = function (s, h) { s.haut = hautNicht(b, h); b.push(s.haut); sp.push(s); };
  if (ort === "ein") dazu({ name: "", typ: "mensch" });
  if (ort === "netz") dazu({ name: gast.name, typ: "fern" }, gast.haut);
  for (var i = 0; i < bots; i++) dazu({ name: ["Zischi", "Schlängel", "Ringel"][i], typ: "ki", stufe: stufe });
  if (ort === "ein") sp.forEach(function (s) { s.name = BILD.HAEUTE[s.haut].name; });
  return { art: "duell", ort: ort, regel: regel, spieler: sp, siege: sp.map(function () { return 0; }), runde: 0, start: Math.floor(Math.random() * 5) };
}
function meinName() { var n = "Du"; try { n = (localStorage.getItem("sammlung_name") || "Du").slice(0, 12); } catch (e) {} return n; }
function duellRunde(o) {
  o = Object.assign({}, o); o.runde++; o.arena = (o.start + o.runde - 1) % LEVEL.arenen.length; o.thema = (o.start + o.runde - 1) % 5;
  if (o.netz) NETZ.startSenden(o); runde(o);
}

// ---------- Ende ----------
function endeBeginnt() {
  var w = Z.w, e = w.ende, o = Z.o; Z.phase = "schluss"; TON.kombo(0); TON.musikAn(false);
  Z.schlussT = e.art === "geschafft" ? 0.35 : e.art === "runde" ? 1.5 : 1.15;
  if (o.art === "duell") {
    if (!Z.gast && e.sieger >= 0) { o.siege[e.sieger]++; w.schlangen[e.sieger].siege = o.siege[e.sieger]; }
    var s = w.schlangen[e.sieger]; ansage(s ? (o.regel === "letzte" ? "Punkt für " + s.name : s.name + " gewinnt") : "Unentschieden", "");
    if (s && s.id === Z.ich && o.ort !== "ein") { TON.ereignis({ art: "sieg" }); }
  }
}
function duellVorbei() { var o = Z.o, w = Z.w; return o.regel === "jagd" || Math.max.apply(null, w.schlangen.map(function (s) { return s.siege; })) >= 3; }
function endeZeigen() {
  var w = Z.w, e = w.ende, o = Z.o, s = w.schlangen[Z.ich]; ansage();
  if (o.art === "duell") { if (!duellVorbei()) { if (!Z.gast) duellRunde(o); else { Z.phase = "warten"; } return; } Z.phase = "tafel"; duellTafel(); return; }
  Z.phase = "tafel";
  STAND.stat.obst += s.gefressen; STAND.stat.huehner += s.huehner;
  if (o.art === "abenteuer") {
    var L = LEVEL.liste[o.level];
    if (e.art === "geschafft") {
      var neu = w.herzen, alt = STAND.sterne[o.level] || 0, letztes = o.level === LEVEL.liste.length - 1; STAND.sterne[o.level] = Math.max(alt, neu); sichern();
      tafel("<h2>" + (letztes ? "Alles geschafft!" : "Geschafft!") + '</h2><div class="sterne" aria-label="' + neu + ' von 3 Sternen">' + [0, 1, 2].map(function (i) { return i < neu ? '<b style="animation-delay:' + (0.25 + i * 0.28) + 's">★</b>' : "★"; }).join("") + "</div><p>" + (letztes ? "Du bist durch alle fünf Welten gekrochen." : neu === 3 ? "Ohne einen Kratzer." : "Ohne Unfall gibt es drei Sterne.") + "</p>" + zahlen([["Punkte", zahlText(s.punkte)], ["Zeit", Math.round(w.zeit / 1000) + " s"], ["Beste Kombo", s.komboBest + "-fach"]]) + hautZeile(),
        [letztes ? ["gelb", "Endlos spielen", function () { starten({ art: "endlos" }); }] : ["gelb", "Weiter zu Level " + (o.level + 2), function () { runde({ art: "abenteuer", level: o.level + 1 }); }], ["", "Nochmal", nochmal], ["text", "Alle Level", function () { insMenue(); oeffnen("karte"); }]]);
      for (var i = 0; i < neu; i++) (function (i) { setTimeout(function () { TON.ereignis({ art: "stern", n: i }); }, 330 + i * 280); })(i);
      if (neu === 3 || letztes) BILD.konfetti();
    } else {
      sichern();
      tafel("<h2>" + (e.art === "rivale" ? "Der Rivale war schneller" : "Alle Herzen weg") + "</h2><p>" + (L.ziel === "huhn" ? s.huehner + " von " + L.n + " Hühnern gefangen." : s.gefressen + " von " + L.n + " Früchten gefressen.") + "</p>" + hautZeile(), [["gelb", "Nochmal", nochmal], ["text", "Alle Level", function () { insMenue(); oeffnen("karte"); }]]);
    }
    return;
  }
  var klass = o.art === "klassisch", best = Z.rekordVorher, rekord = s.punkte > best && s.punkte > 0;
  if (rekord) { if (klass) klassischRekord(s.punkte); else STAND.best[bestSchluessel()] = s.punkte; } sichern();
  tafel("<h2>" + (e.art === "voll" ? "Feld voll, gewonnen!" : { rand: "Gegen die Mauer", selbst: "Selbst gebissen", feuer: "Verbrannt", gegner: "Zusammengestoßen" }[e.grund] || "Vorbei") + '</h2><div class="grosszahl">' + zahlText(s.punkte) + "</div>" + (rekord ? '<div class="rekord">Neuer Rekord</div>' : "<p>Rekord " + zahlText(best) + "</p>") +
    (klass ? "" : zahlen([["Obst", s.gefressen], ["Hühner", s.huehner], ["Längste Schlange", s.laengste], ["Beste Kombo", s.komboBest + "-fach"]])) + hautZeile(), [["gelb", "Nochmal", nochmal], ["text", "Zum Menü", insMenue]]);
  if (rekord) { TON.ereignis({ art: "sieg" }); BILD.konfetti(); }
}
function zahlen(l) { return '<div class="zahlen">' + l.map(function (z) { return "<span>" + z[0] + "</span><b>" + z[1] + "</b>"; }).join("") + "</div>"; }
function hautZeile() { var h = neueHaut(); if (h < 0) return ""; Z.hautNeu = h; return '<div class="neueHaut" id="neueHaut"><canvas width="300" height="112"></canvas>Du hast dich gehäutet: ' + BILD.HAEUTE[h].name + "</div>"; }
function duellTafel() {
  var w = Z.w, o = Z.o, l = w.schlangen.slice(), jagd = o.regel === "jagd"; l.sort(function (a, b) { return jagd ? KERN.laenge(b) - KERN.laenge(a) : b.siege - a.siege; });
  var s = jagd && w.ende.sieger < 0 ? null : l[0], ich = s && s.id === Z.ich;
  if (ich && o.ort !== "ein") { STAND.stat.siege++; sichern(); }
  if (s && (ich || o.ort === "ein")) BILD.konfetti(); TON.ereignis({ art: "sieg" });
  tafel("<h2>" + (s ? (ich && o.ort !== "ein" ? "Du hast gewonnen!" : sauber(s.name) + " gewinnt!") : "Unentschieden") + "</h2>" + "<div>" + l.map(function (q) { return '<div class="rang"><i style="background:' + BILD.HAEUTE[q.haut].kopf + '"></i><span>' + sauber(q.name) + "</span><b>" + (jagd ? "Länge " + KERN.laenge(q) : q.siege + (q.siege === 1 ? " Punkt" : " Punkte")) + "</b></div>"; }).join("") + "</div>" +
    (jagd && l.reduce(function (a, q) { return a + (q.siege || 0); }, 0) > 1 ? "<p>Siege bisher: " + l.map(function (q) { return sauber(q.name) + " " + (q.siege || 0); }).join(", ") + "</p>" : "") + '<p id="tafelStatus"></p>', [["gelb", "Revanche", nochmal], ["text", o.netz ? "Spiel verlassen" : "Zum Menü", insMenue]]);
}
function tafel(html, knoepfe) {
  var t = el("tafelInhalt"), r = document.createElement("div"); t.innerHTML = html; r.className = "knopfreihe"; Z.tafelHaupt = null;
  knoepfe.forEach(function (k) { if (!k) return; var b = document.createElement("button"); b.className = k[0] === "text" ? "text" : "taste " + k[0]; b.textContent = k[1]; b.onclick = function () { TON.start(); k[2](b); }; if (!Z.tafelHaupt) Z.tafelHaupt = b; r.appendChild(b); });
  t.appendChild(r); el("tafel").classList.remove("weg"); el("tafel").scrollTop = 0; t.style.animation = "none"; void t.offsetWidth; t.style.animation = "";
  var h = el("neueHaut"); if (h) { BILD.hautBild(h.querySelector("canvas"), Z.hautNeu); h.onclick = function () { STAND.haut = Z.hautNeu; sichern(); h.lastChild.textContent = "Angezogen: " + BILD.HAEUTE[Z.hautNeu].name; TON.ereignis({ art: "extra", ding: "herz" }); }; h.lastChild.textContent += " (antippen zum Anziehen)"; }
  Z.tafelZeit = performance.now();
}

// ---------- Anzeige ----------
var PAUSE_BILD = '<svg viewBox="0 0 20 20" aria-hidden="true"><rect x="4" y="3" width="4.4" height="14" rx="1.6" fill="currentColor"/><rect x="11.6" y="3" width="4.4" height="14" rx="1.6" fill="currentColor"/></svg>';
var hudAlt = {};
function hudBauen() {
  if (!Z.w || Z.phase === "demo") return; var o = Z.o, h, w = Z.w; hudAlt = {};
  if (o.art === "duell") h = '<div class="hmitte' + (w.schlangen.length > 2 ? " voll" : "") + '">' + w.schlangen.map(function (s, i) { return (i === 1 ? '<div class="marke zeit"></div>' : "") + '<div class="sp sp' + i + '"><i style="background:' + BILD.HAEUTE[s.haut].kopf + '"></i><span>' + sauber(s.name) + "</span><b></b></div>"; }).join("") + "</div>" + (o.netz ? '<button class="rund bGruss" aria-label="Gruß schicken">😀</button>' : "");
  else h = '<div class="hpunkte"><b class="p"></b><small class="best"></small></div><div class="hmitte"><div class="marke ziel"></div><div class="marke rivale weg"></div><div class="marke herzen"></div><div class="marke kombo weg"><span></span><i></i></div></div>';
  h += '<button class="rund bPause" aria-label="Pause">' + PAUSE_BILD + "</button>";
  [el("hud"), el("hud2")].forEach(function (d) { d.innerHTML = h; d.querySelector(".bPause").onclick = function () { this.blur(); pause(); }; var g = d.querySelector(".bGruss"); if (g) g.onclick = function () { grussLeiste(); }; });
  hud();
}
function setze(k, t, html) { if (hudAlt[k] === t) return; hudAlt[k] = t; [el("hud"), el("hud2")].forEach(function (d) { var e = d.querySelector(k); if (e) { if (html) e.innerHTML = t; else e.textContent = t; } }); }
function klasse(k, kl, an) { var q = k + kl; if (hudAlt[q] === an) return; hudAlt[q] = an; [el("hud"), el("hud2")].forEach(function (d) { var e = d.querySelector(k); if (e) e.classList.toggle(kl, an); }); }
function hud() {
  var w = Z.w, o = Z.o; if (!w || !o) return; var s = w.schlangen[Z.ich];
  if (o.art === "duell") {
    w.schlangen.forEach(function (q, i) { setze(".sp" + i + " b", o.regel === "jagd" ? String(KERN.laenge(q)) : "●●●".slice(0, q.siege) + "○○○".slice(0, Math.max(0, 3 - q.siege))); klasse(".sp" + i, "raus", !q.lebt); });
    if (o.regel === "jagd") { var r = Math.max(0, Math.ceil((w.dauer - w.zeit) / 1000)); setze(".zeit", Math.floor(r / 60) + ":" + ("0" + r % 60).slice(-2)); klasse(".zeit", "blinkt", r <= 10); } else setze(".zeit", "Runde " + o.runde);
    return;
  }
  setze(".p", zahlText(s.punkte));
  if (o.art === "abenteuer") {
    var L = LEVEL.liste[o.level], n = L.ziel === "huhn" ? s.huehner : s.gefressen;
    setze(".best", "Level " + (o.level + 1)); setze(".ziel", w.tor >= 0 ? "Ins Loch!" : (L.ziel === "huhn" ? "🐔 " : "🍎 ") + Math.min(n, L.n) + "/" + L.n); klasse(".ziel", "blinkt", w.tor >= 0);
    klasse(".rivale", "weg", !L.rivale || w.tor >= 0); if (L.rivale) setze(".rivale", "🐍 " + w.schlangen[1].gefressen);
    setze(".herzen", L.rivale && window.innerWidth < 480 ? "❤️ " + Math.max(0, w.herzen) : "❤️".repeat(Math.max(0, w.herzen)) + "🖤".repeat(3 - Math.max(0, w.herzen)));
  } else {
    setze(".best", Z.rekordVorher ? "Rekord " + zahlText(Math.max(Z.rekordVorher, s.punkte)) : ""); klasse(".herzen", "weg", true);
    if (o.art === "klassisch") setze(".ziel", "Stufe " + KERN.klassischStufe(s)); else setze(".ziel", "🍎 " + s.gefressen);
  }
  var k = s.kombo > 1 && s.komboT > 0; klasse(".kombo", "weg", !k);
  if (k) { setze(".kombo span", s.kombo + "-fach"); [el("hud")].forEach(function (d) { var i = d.querySelector(".kombo i"); if (i) i.style.transform = "scaleX(" + Math.max(0, s.komboT / s.komboVoll).toFixed(3) + ")"; }); }
}
function grussLeiste(auf) { var g = el("grussLeiste"); g.classList.toggle("weg", auf === undefined ? !g.classList.contains("weg") : !auf); }

// ---------- Steuerung ----------
function lenke(id, rs) {                       // rs = Richtung am Bildschirm
  if (Z.phase === "bereit") loslegen();
  if (Z.phase !== "lauf" && Z.phase !== "zahl") return;
  var r = BILD.richtung(rs); if (Z.gast) NETZ.lenken(r); else KERN.lenken(Z.w, id, r);
}
function abbiegen(seite) { if (Z.phase === "bereit") { loslegen(); return; } if (Z.phase !== "lauf") return; if (Z.gast) NETZ.abbiegen(seite); else KERN.abbiegen(Z.w, Z.ich, seite); }
var finger = {}, SCHWELLE = 15;
function wer(x, y) { return gegenueber() ? (BILD.nachWelt(x, y).y >= Z.w.H / 2 ? 0 : 1) : Z.ich; }        // an einem Handy: jeder lenkt auf seiner Hälfte
function runterMitDemFinger(e) {
  if (Z.phase === "demo") return; e.preventDefault(); TON.start(); grussLeiste(false);
  if (STAND.einst.steuer === "daumen" && e.pointerType !== "mouse" && !gegenueber()) { abbiegen(e.clientX < window.innerWidth / 2 ? -1 : 1); return; }
  finger[e.pointerId] = { x: e.clientX, y: e.clientY, id: wer(e.clientX, e.clientY) };
}
// Gelenkt wird schon während der Bewegung, nach 15 Pixeln. Danach zählt der neue Punkt als Anfang: Der Finger kann für die nächste Kurve liegen bleiben.
function fingerBewegt(e) {
  var f = finger[e.pointerId]; if (!f) return;
  var dx = e.clientX - f.x, dy = e.clientY - f.y, ax = Math.abs(dx), ay = Math.abs(dy), g = Math.max(ax, ay), k = Math.min(ax, ay);
  if (g < SCHWELLE || (k > g * 0.8 && g < SCHWELLE * 2)) return;                                          // schräg: noch abwarten, was gemeint ist
  f.x = e.clientX; f.y = e.clientY; lenke(f.id, ax > ay ? (dx > 0 ? 0 : 2) : (dy > 0 ? 1 : 3));
}
function fingerWeg(e) { delete finger[e.pointerId]; }
function kreuzFinger(e) {
  e.preventDefault(); TON.start(); if (e.type === "pointermove" && !kreuzFinger.an) return; kreuzFinger.an = true;
  var r = el("kreuz").getBoundingClientRect(), dx = e.clientX - r.left - r.width / 2, dy = e.clientY - r.top - r.height / 2; if (Math.hypot(dx, dy) < 14) return;
  var rs = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 0 : 2) : (dy > 0 ? 1 : 3); if (rs === kreuzFinger.r) return; kreuzFinger.r = rs;
  [0, 1, 2, 3].forEach(function (i) { el("kreuz").querySelector(".d" + i).classList.toggle("an", i === rs); }); lenke(Z.ich, rs);
}
function kreuzWeg() { kreuzFinger.an = false; kreuzFinger.r = -1; [0, 1, 2, 3].forEach(function (i) { el("kreuz").querySelector(".d" + i).classList.remove("an"); }); }
var PFEIL = { ArrowRight: 0, ArrowDown: 1, ArrowLeft: 2, ArrowUp: 3 }, WASD = { KeyD: 0, KeyS: 1, KeyA: 2, KeyW: 3 };
function taste(e) {
  if (/^(INPUT|TEXTAREA)$/.test(e.target.tagName)) return;
  if (Z.phase === "demo") { if (e.code === "Escape" && Z.seite !== "menue") insMenue(); return; }
  var c = e.code;
  if (c in PFEIL || c in WASD) { e.preventDefault(); if (!e.repeat) lenke(c in PFEIL ? Z.ich : gegenueber() ? 1 : Z.ich, c in PFEIL ? PFEIL[c] : WASD[c]); return; }
  if (c === "Space" || c === "Enter") {
    if (!el("tafel").classList.contains("weg")) { if (e.target.tagName === "BUTTON") return; e.preventDefault(); if (Z.tafelHaupt && performance.now() - Z.tafelZeit > 350) Z.tafelHaupt.click(); }
    else { e.preventDefault(); if (Z.phase === "bereit") loslegen(); else if (c === "Space" && !e.repeat) pause(); }
  } else if (c === "Escape" || c === "KeyP") { if (Z.phase === "pause") weiter(); else pause(); }
  else if (c === "KeyM") { STAND.einst.ton = !STAND.einst.ton; sichern(); tonStellen(); el("sTon").malen(); }
  else if (c === "KeyF") { if (document.fullscreenElement) document.exitFullscreen(); else if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(function () {}); }
}

// ---------- Hauptschleife ----------
function ereignisse() {
  var w = Z.w, l = w.ev.splice(0), eigenAlle = gegenueber();
  l.forEach(function (e) {
    BILD.ereignis(e, w);
    if (Z.phase === "demo") return;
    var eigen = e.id === undefined || e.id === Z.ich || eigenAlle;
    if (w.art === "klassisch") { if (e.art === "fress") { TON.ereignis({ art: "lcd", f: 660 + KERN.klassischStufe(w.schlangen[0]) * 30 }); TON.beben(10); } else if (e.art === "tot") { TON.ereignis({ art: "lcd", f: 160 }); setTimeout(function () { TON.ereignis({ art: "lcd", f: 110 }); }, 180); TON.beben(120); } return; }
    TON.ereignis(e, eigen);
    if (e.art === "welt") TON.musikAn(true, w.thema);
    if (e.art === "fress" && w.art !== "duell" && e.id === 0) TON.kombo(e.kombo || 0); if (e.art === "komboEnde") TON.kombo(0);
  });
  var s = w.schlangen[0];
  if (w.art === "endlos" && Z.rekordVorher > 0 && !s.krone && s.punkte > Z.rekordVorher && Z.phase === "lauf") { s.krone = true; BILD.banner("Neuer Rekord!", "#ffd23f", 1.8); TON.ereignis({ art: "tor" }); }
}
function schritt(dt) {
  var w = Z.w; if (!w) return;
  if (Z.phase === "zahl") {
    Z.zahl -= dt; var n = Math.ceil(Z.zahl / 0.7);
    if (n !== Z.zahlLetzte && n > 0) { Z.zahlLetzte = n; ansage(String(n), gegenueber() && Z.w.zeit < 50 ? "Jeder wischt auf seiner Hälfte" : "", true); TON.ereignis({ art: "zahl", letzte: n === 1 }); }
    if (Z.zahl <= 0) { Z.phase = "lauf"; ansage(); TON.ereignis({ art: "los" }); TON.musikAn(true, w.thema); }
  } else if (Z.phase === "lauf") { if (Z.gast) KERN.spiegelTick(w, dt * 1000); else KERN.tick(w, dt * 1000); }
  else if (Z.phase === "demo") { KERN.tick(w, dt * 1000); }
  if (Z.phase === "lauf" && w.ende) endeBeginnt();
  if (Z.o && Z.o.netz && !Z.gast) NETZ.stand(w);
  ereignisse();
  if (Z.phase === "schluss") { Z.schlussT -= dt; if (Z.schlussT <= 0) endeZeigen(); }
}
var letzte = 0;
function schleife(t) {
  var dt = Math.min(0.05, (t - letzte) / 1000 || 0.016); if (t - letzte < 6) { requestAnimationFrame(schleife); return; } letzte = t;
  if (!Z.eingefroren) schritt(dt);
  if (Z.w) { BILD.bild(Z.w, Z.phase === "pause" ? 0 : dt); if (Z.phase !== "demo") hud(); }
  requestAnimationFrame(schleife);
}

// ---------- Einrichten ----------
(function () {
  BILD.init(el("cv")); tonStellen();
  el("bAbenteuer").onclick = function () { oeffnen("karte"); };
  el("bEndlos").onclick = function () { starten({ art: "endlos" }); };
  el("bKlassisch").onclick = function () { starten({ art: "klassisch" }); };
  el("bZweit").onclick = function () { oeffnen("zweit"); }; el("bHaeute").onclick = function () { oeffnen("haeute"); }; el("bEinst").onclick = function () { oeffnen("einst"); };
  var z = document.querySelectorAll("[data-zurueck]"); for (var i = 0; i < z.length; i++) z[i].onclick = function () { if (history.state && history.state.snake) history.back(); else insMenue(); };
  wahl("wRegel", "regel", function (v) { el("regelText").textContent = v === "jagd" ? "Zwei Minuten lang Obst fressen. Wer am Ende die längste Schlange hat, gewinnt. Nach einem Unfall geht es kurz weiter." : "Wer irgendwo anstößt, ist raus. Alle Schlangen wachsen von selbst, und die Mauer rückt näher. Drei Runden gewinnen."; });
  wahl("wBots", "bots"); wahl("wStufe", "stufe");
  wahl("wSteuer", "steuer", function (v) { el("steuerText").textContent = v === "wisch" ? "Irgendwo wischen, der Finger darf liegen bleiben." : v === "daumen" ? "Linke Hälfte antippen: links abbiegen. Rechte Hälfte: rechts abbiegen. Das Feld bleibt frei von Fingern." : "Ein Kreuz am Bildschirm. Das Feld wird dafür etwas kleiner."; });
  wahl("wRand", "rand", function (v) { el("randText").textContent = v === "zu" ? "Am Rand steht eine Mauer." : "Wer hinausfährt, kommt auf der anderen Seite wieder herein."; }); wahl("wTempo", "tempo");
  schalter("sTon", "ton", tonStellen); schalter("sMusik", "musik", tonStellen); schalter("sRuettelt", "ruettelt", tonStellen); schalter("sVoll", "voll");
  var n = el("name"); n.value = meinName() === "Du" ? "" : meinName(); n.addEventListener("input", function () { try { localStorage.setItem("sammlung_name", n.value.trim().slice(0, 12) || "Du"); } catch (e) {} });
  el("bEinHandy").onclick = function () { beginnen(function () { duellRunde(duellOptionen("ein", STAND.einst.regel, 0)); }); };
  el("bComputer").onclick = function () { beginnen(function () { duellRunde(duellOptionen("pc", STAND.einst.regel, +STAND.einst.bots, STAND.einst.stufe)); }); };
  var cv = el("cv"), k = el("kreuz");
  cv.addEventListener("pointerdown", runterMitDemFinger); window.addEventListener("pointermove", fingerBewegt); window.addEventListener("pointerup", fingerWeg); window.addEventListener("pointercancel", fingerWeg);
  cv.addEventListener("contextmenu", function (e) { e.preventDefault(); });
  k.addEventListener("pointerdown", function (e) { try { k.setPointerCapture(e.pointerId); } catch (x) {} kreuzFinger(e); }); k.addEventListener("pointermove", kreuzFinger); k.addEventListener("pointerup", kreuzWeg); k.addEventListener("pointercancel", kreuzWeg);
  window.addEventListener("keydown", taste);
  document.addEventListener("visibilitychange", function () { if (document.hidden) pause(); });
  document.addEventListener("fullscreenchange", function () { if (!document.fullscreenElement && Z.phase === "lauf") pause(); });     // Vollbild verlassen (Zurück-Geste): erst einmal anhalten
  zeige("menue"); demo(); requestAnimationFrame(schleife);
})();

// Zugang für die Prüfung
window.SNAKE = { Z: Z, STAND: STAND, starten: starten, runde: runde, duellRunde: duellRunde, duellOptionen: duellOptionen, lenke: lenke, schritt: function (dt, n) { for (var i = 0; i < (n || 1); i++) schritt(dt); BILD.bild(Z.w, dt); if (Z.phase !== "demo") hud(); }, insMenue: insMenue, loslegen: loslegen, pause: pause, weiter: weiter };
