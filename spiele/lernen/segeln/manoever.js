// manoever.js — Kurse zum Wind und Manöver: Bahnen, Schritte, Zeichnung. Der Wind kommt in allen Bildern von oben.
// Bahn: Punkte [x, y, Tempo]; das Boot schaut in Fahrtrichtung, Segel und Baum stellt szene.js nach dem Wind.
//   schritte  [bis zu welchem Anteil der Bahn, Satz, wo im Standbild das nummerierte Boot steht, Seite der Nummer (-1 links); beides nur, wenn es von selbst nicht passt]
//   dicht     Anteil von … bis, in dem die Großschot dichtgeholt ist
//   dinge     Boje, Person, Steg
// Kennungen (id) nicht ändern, daran hängt der Lernstand (ma_…, ku_…).
var MANOEVER = (function () {
  "use strict";
  var S = SZENE, B = 340, H = 300;
  // w  Winkel zum Wind (von, bis), mit denen der Kurs in den Fragen gezeigt wird
  var KURSE = [
    { id: "wind", w: [0, 18], n: "Im Wind", u: "Das Segel flattert (killt), das Boot steht. So hältst du an.", segel: "Schot los", schwert: "unten", crew: "Mitte" },
    { id: "amwind", w: [45, 54], n: "Am Wind", u: "So hoch wie möglich gegen den Wind. Zickzack auf diesem Kurs heißt kreuzen.", segel: "ganz dicht", schwert: "ganz unten", crew: "auf der Luvkante, ausreiten" },
    { id: "halb", w: [82, 98], n: "Halber Wind", u: "Der Wind kommt genau von der Seite. Bequem, schnell und gut zum Losfahren.", segel: "halb gefiert", schwert: "etwa halb", crew: "in Luv" },
    { id: "raum", w: [124, 146], n: "Raumer Wind", u: "Der Wind kommt schräg von hinten (raumschots).", segel: "weit gefiert", schwert: "ein Viertel bis ein Drittel", crew: "weiter hinten" },
    { id: "vor", w: [170, 180], n: "Vor dem Wind", u: "Der Wind kommt von hinten. Hier droht die ungewollte Halse: Kopf unten halten, Kurs ruhig steuern.", segel: "ganz offen", schwert: "fast ganz oben", crew: "auf beide Seiten verteilt" }];
  var LISTE = [
    { id: "wende", n: "Wende", kurz: "Mit dem Bug durch den Wind auf den anderen Bug", wann: "Beim Kreuzen gegen den Wind.",
      bahn: [[56, 280], [104, 232], [150, 186], [184, 148], [198, 120], [190, 94], [166, 68], [122, 26]],
      schritte: [[.3, "Am Wind mit Fahrt segeln. „Klar zur Wende?“ – „Ist klar!“"], [.5, "„Ree!“ Pinne von dir wegdrücken, das Boot luvt an."], [.68, "Bug geht durch den Wind, die Segel killen. Unter dem Baum durch auf die andere Seite wechseln."], [1, "Pinne wieder in die Mitte, Fock auf der neuen Seite dichtholen, am Wind weiter."]],
      fehler: "Zu wenig Fahrt: Das Boot bleibt im Wind stehen. Dann die Fock auf der alten Seite festhalten (back), bis sie den Bug herumdrückt." },
    { id: "halse", n: "Halse", kurz: "Mit dem Heck durch den Wind", wann: "Wenn du vor dem Wind die Seite wechseln willst.",
      dicht: [.4, .6], bahn: [[66, 22], [112, 68], [146, 104], [166, 142], [166, 180], [142, 216], [108, 250], [74, 284]],
      schritte: [[.3, "Raumer Wind, Umgebung prüfen. „Klar zur Halse?“ – „Ist klar!“ Zuerst in die Mitte des Bootes."], [.5, "Weiter abfallen und dabei die Großschot ganz dichtholen. Dann hat der Baum keinen Weg zum Schlagen."], [.66, "„Rund achtern!“ Das Heck geht durch den Wind, der Baum kommt über. Köpfe runter."], [1, "Großschot sofort fieren und kurz Gegenruder geben, sonst luvt das Boot stark an. Fock auf die neue Seite."]],
      fehler: "Erst nach dem Umschlagen in die Mitte gehen: Dann wirft dich die Neigung nach außen. Bei viel Wind die Pinne direkt greifen, nicht den Ausleger, oder statt der Halse eine Q‑Wende fahren." },
    { id: "qwende", n: "Q‑Wende", kurz: "Wende statt Halse, die Bahn sieht aus wie ein Q", wann: "Bei viel Wind, wenn dir die Halse zu heikel ist.",
      bahn: [[44, 34], [100, 92], [150, 142], [196, 176], [240, 176], [268, 142], [264, 100], [230, 76], [188, 88], [146, 130], [98, 186], [52, 240]],
      schritte: [[.3, "Raumer Wind. Statt zu halsen, anluven und die Schoten dabei mitnehmen (dichtholen)."], [.47, "Weiter anluven bis an den Wind, Fahrt behalten."], [.62, "„Klar zur Wende?“, „Ree!“: mit dem Bug durch den Wind."], [1, "Abfallen und die Schoten gleichmäßig fieren, bis der neue Kurs anliegt."]],
      fehler: "Beim Abfallen die Großschot dicht lassen: Das Boot krängt stark und lässt sich nicht weiterdrehen. Erst fieren, dann abfallen." },
    { id: "boje", n: "Aufschießer an Boje oder Steg", kurz: "In den Wind drehen und genau dort stehen bleiben", wann: "Zum Anlegen und Festmachen.",
      dinge: [["boje", 212, 66]], bahn: [[30, 236], [92, 238], [150, 236], [192, 222], [210, 192], [212, 158, .8], [212, 128, .5], [212, 102, .25]], halt: true,
      schritte: [[.38, "In Lee der Boje mit halbem Wind anfahren, zwei bis drei Bootslängen Abstand."], [.6, "Liegt die Boje genau in Windrichtung: Pinne weg, in den Wind drehen, alle Schoten los."], [1, "Das Boot läuft gegen den Wind aus und steht. Boje greifen, festmachen, Segel bergen."]],
      fehler: "Zu schnell: Baum von Hand gegen den Wind drücken (Großsegel back), das bremst. Zu kurz geraten: abfallen und neu anfahren, nicht mit Gewalt retten." },
    { id: "mob", n: "Mensch über Bord mit Q‑Wende", kurz: "Zurück zur Person ohne Halse", wann: "Wird bei der Prüfung mit einer Boje geübt („Boje über Bord“).",
      dinge: [["person", 106, 104]], bahn: [[20, 82], [70, 82], [118, 88], [164, 116], [206, 158], [246, 200], [288, 210], [317, 184], [318, 146], [292, 118], [256, 126], [216, 164], [174, 206], [132, 226], [101, 214], [88, 186, .9], [85, 156, .6], [84, 122, .25]], halt: true,
      schritte: [[.12, "„Mensch über Bord!“ rufen, Rettungsmittel zuwerfen. Eine Person schaut und zeigt ununterbrochen hin.", .035, -1], [.36, "Auf raumen Wind abfallen, rund drei Bootslängen weit.", .335], [.58, "Zügig anluven und wenden (Q‑Wende). Nicht halsen.", .5], [.8, "Abfallen und in Lee an der Person vorbei, bis sie in Windrichtung vor dir liegt.", .735], [1, "Aufschießer: Schoten los, das Boot steht neben der Person. Auf der Luvseite aufnehmen.", 1, -1]],
      fehler: "Die Person aus den Augen verlieren oder zu schnell ankommen. Lieber eine zweite Anfahrt als über die Person hinweg." }];
  // Merkzettel ohne Bewegung
  var ZETTEL = [
    { id: "boe", n: "Bö: zu viel Druck", p: ["Großschot fieren, bis das Boot wieder aufrecht wird.", "Am Wind und bei halbem Wind kurz anluven, aber nicht bis in den Wind.", "Gewicht nach Luv, ausreiten.", "Schot nie festbinden, immer in der Hand halten.", "Kommt das öfter: reffen oder heimfahren."] },
    { id: "kentern", n: "Gekentert", p: ["Durchzählen: Sind alle da und unverletzt?", "Beim Boot bleiben, es schwimmt und wird gesehen.", "Schoten lösen, sonst kentert das Boot nach dem Aufrichten gleich wieder. Den Mast nicht belasten, sonst dreht er ganz nach unten (durchkentern).", "Bug in den Wind drehen, eine Person hält ihn dort. Zeigt der Mast zum Wind, kippt das Boot beim Aufrichten leicht auf die andere Seite.", "Aufs Schwert steigen, an der Bordkante ziehen, langsam aufrichten. Danach ausschöpfen."] },
    { id: "setzen", n: "Segel setzen und bergen", p: ["Bug in den Wind, Großschot und Baumniederholer lose.", "Zuerst das Großsegel, dann die Fock.", "Beim Bergen umgekehrt: zuerst die Fock, dann das Großsegel.", "Beim Bergen den Baum festhalten, damit er niemandem auf den Kopf fällt."] }];

  function kurve(P, t) { var n = P.length - 1, x = Math.max(0, Math.min(n - 1e-6, t)), i = Math.floor(x), f = x - i, p = function (j) { return j < 0 ? [2 * P[0][0] - P[1][0], 2 * P[0][1] - P[1][1]] : j > n ? [2 * P[n][0] - P[n - 1][0], 2 * P[n][1] - P[n - 1][1]] : P[j]; }, a = p(i - 1), b = p(i), c = p(i + 1), d = p(i + 2); return [0, 1].map(function (k) { return .5 * (2 * b[k] + (c[k] - a[k]) * f + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * f * f + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * f * f * f); }); }
  function winkel(a, b) { return Math.atan2(b[0] - a[0], -(b[1] - a[1])) * 180 / Math.PI; }
  var bahnen = {};
  // Punkte der Bahn in gleichen Zeitabständen, mit Kurs; Zeit läuft nach Tempo
  function bahn(m) {
    if (bahnen[m.id]) return bahnen[m.id];
    var P = m.bahn, n = P.length - 1, i, q, vor = kurve(P, 0), zeit = [0], pkt = [vor], tp = function (x) { var j = Math.min(n - 1, Math.floor(x)), a = P[j][2] || 1, b = P[j + 1][2] || 1; return a + (b - a) * (x - j); };
    for (i = 1; i <= 400; i++) { q = kurve(P, i / 400 * n); zeit.push(zeit[i - 1] + Math.hypot(q[0] - vor[0], q[1] - vor[1]) / tp(i / 400 * n)); pkt.push(q); vor = q; }
    var ganz = zeit[400], j = 0, aus = [];
    for (i = 0; i <= 200; i++) { var w = ganz * i / 200; while (j < 399 && zeit[j + 1] < w) j++; var f = (w - zeit[j]) / ((zeit[j + 1] - zeit[j]) || 1); aus.push([pkt[j][0] + (pkt[j + 1][0] - pkt[j][0]) * f, pkt[j][1] + (pkt[j + 1][1] - pkt[j][1]) * f]); }
    aus.forEach(function (p, i) { var a = aus[Math.max(0, i - 2)], b = aus[Math.min(200, i + 2)]; p.push(winkel(a, b)); });
    bahnen[m.id] = { p: aus, dauer: ganz }; return bahnen[m.id];
  }
  function ort(m, t) { var K = bahn(m).p, x = Math.max(0, Math.min(199.999, t * 200)), i = Math.floor(x), f = x - i, a = K[i], b = K[i + 1]; return { x: a[0] + (b[0] - a[0]) * f, y: a[1] + (b[1] - a[1]) * f, h: a[2] + S.norm(b[2] - a[2]) * f }; }
  function schrittVon(m, t) { for (var i = 0; i < m.schritte.length; i++) if (t <= m.schritte[i][0] + 1e-6) return i; return m.schritte.length - 1; }

  // t = null: Standbild mit dem Boot am Ende jedes Schritts und Nummern
  function zeichne(m, t) {
    var K = bahn(m).p, s = S.wasser(0, 0, B, H, 0), q, k;
    s += '<path d="M' + K.map(function (p) { return S.r1(p[0]) + " " + S.r1(p[1]); }).join("L") + '" fill="none" stroke="#fff" stroke-width="7" stroke-opacity=".75" stroke-linecap="round" stroke-linejoin="round"/><path d="M' + K.map(function (p) { return S.r1(p[0]) + " " + S.r1(p[1]); }).join("L") + '" fill="none" stroke="#5d8494" stroke-width="2" stroke-dasharray="6 6"/>';
    (m.dinge || []).forEach(function (d) { s += d[0] === "boje" ? S.boje(d[1], d[2]) : S.person(d[1], d[2]); });
    function b(t) { q = ort(m, t); return S.boot({ art: "segel", x: q.x, y: q.y, h: q.h, farbe: S.BLAU, killt: m.halt && t > m.schritte[m.schritte.length - 2][0], dicht: m.dicht && t > m.dicht[0] && t < m.dicht[1] ? .3 : 1 }, 0, 1.16); }
    if (t === null || t === undefined) {
      m.schritte.forEach(function (x, i) { var anf = i ? m.schritte[i - 1][0] : 0, tt = x[2] !== undefined ? x[2] : i === m.schritte.length - 1 ? (m.halt ? 1 : .93) : (anf + x[0]) / 2 + (x[0] - anf) * (i ? .28 : .1); s += b(tt); k = ort(m, tt); var d = S.richtung(k.h), sei = x[3] || 1, nx = -d[1] * 27 * sei, ny = d[0] * 27 * sei; if (k.x + nx < 14 || k.x + nx > B - 14 || k.y + ny < 14) { nx = -nx; ny = -ny; } x.nr = [k.x + nx, k.y + ny]; });
      m.schritte.forEach(function (x, i) { s += '<circle cx="' + S.r1(x.nr[0]) + '" cy="' + S.r1(x.nr[1]) + '" r="10" fill="#1f4e5f" stroke="#fff" stroke-width="1.6"/><text x="' + S.r1(x.nr[0]) + '" y="' + S.r1(x.nr[1] + 4.6) + '" text-anchor="middle" font-size="13" font-weight="700" fill="#fff">' + (i + 1) + '</text>'; });
    } else s += b(t);
    return '<svg viewBox="0 0 ' + B + ' ' + H + '" role="img" aria-label="' + m.n + ', von oben gesehen, Wind von oben">' + s + S.windpfeil(306, 32, 0, .8) + '</svg>';
  }

  // Windrose mit drehbarem Boot; h = Kurs in Grad
  function rose(h) {
    var s = S.wasser(0, 0, B, B, 0), cx = B / 2, cy = B / 2 + 8, R = 138, farben = { wind: "#e9b9ad", amwind: "#f2ddb0", halb: "#cfe6c2", raum: "#bfe0dc", vor: "#c9d3ea" }, f = [[-38, 38, "wind"], [38, 65, "amwind"], [65, 108, "halb"], [108, 160, "raum"], [160, 200, "vor"], [200, 252, "raum"], [252, 295, "halb"], [295, 322, "amwind"]], jetzt = S.kursName(S.relativ(h, 0));
    f.forEach(function (x) { var a = S.richtung(x[0]), b = S.richtung(x[1]); s += '<path d="M' + cx + ' ' + cy + 'L' + S.r1(cx + a[0] * R) + ' ' + S.r1(cy + a[1] * R) + 'A' + R + ' ' + R + ' 0 0 1 ' + S.r1(cx + b[0] * R) + ' ' + S.r1(cy + b[1] * R) + 'Z" fill="' + farben[x[2]] + '" fill-opacity="' + (x[2] === jetzt ? .95 : .45) + '" stroke="#fff" stroke-width="2"/>'; });
    var d = S.richtung(h); s += '<line x1="' + cx + '" y1="' + cy + '" x2="' + S.r1(cx + d[0] * (R + 4)) + '" y2="' + S.r1(cy + d[1] * (R + 4)) + '" stroke="#2f74a8" stroke-width="2" stroke-dasharray="4 5"/><circle cx="' + S.r1(cx + d[0] * (R + 6)) + '" cy="' + S.r1(cy + d[1] * (R + 6)) + '" r="11" fill="#2f74a8" stroke="#fff" stroke-width="2.5"/>';
    [[0, "Im Wind", 0], [51, "Am Wind", 1], [87, "Halber Wind", 1], [134, "Raumer Wind", 1], [180, "Vor dem Wind", 0], [226, "Raumer Wind", -1], [273, "Halber Wind", -1], [309, "Am Wind", -1]].forEach(function (x) { var d = S.richtung(x[0]), r = x[2] ? 97 : 110; s += '<text x="' + S.r1(cx + d[0] * r) + '" y="' + S.r1(cy + d[1] * r + 4) + '" text-anchor="middle" font-size="13" font-weight="650" fill="#3f3a33" stroke="#fff" stroke-opacity=".75" stroke-width="3" paint-order="stroke" stroke-linejoin="round">' + x[1] + '</text>'; });
    s += S.boot({ art: "segel", x: cx, y: cy, h: h, farbe: S.BLAU }, 0, 1.6);
    s += '<circle data-rose="1" cx="' + cx + '" cy="' + cy + '" r="' + (R + 20) + '" fill="#fff" fill-opacity="0" style="touch-action:none;cursor:grab"/>';
    return '<svg viewBox="0 0 ' + B + ' ' + B + '" role="img" aria-label="Windrose, Boot auf Kurs ' + KURSE.filter(function (k) { return k.id === jetzt; })[0].n + '">' + s + S.windpfeil(34, 34, 0, .85) + '</svg>';
  }
  // ein Boot auf einem Kurs, für die Fragerunde; wind beliebig
  function kursBild(h, wind) { var s = S.wasser(0, 0, B, 220, wind); return '<svg viewBox="0 0 ' + B + ' 220" role="img" aria-label="Boot von oben mit Windpfeil">' + s + S.boot({ art: "segel", x: B / 2, y: 112, h: h, farbe: S.BLAU }, wind, 2.3) + S.windpfeil(40, 40, wind, 1.05) + '</svg>'; }

  return { KURSE: KURSE, LISTE: LISTE, ZETTEL: ZETTEL, kurs: function (id) { return KURSE.filter(function (k) { return k.id === id; })[0]; }, bahn: bahn, ort: ort, schrittVon: schrittVon, zeichne: zeichne, rose: rose, kursBild: kursBild };
})();
