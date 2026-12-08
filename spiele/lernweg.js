// lernweg.js — Lernweg mit Leveln und Abzeichen, gemeinsam fuer Gitarre (spiele/gitarre) und Klavier (spiele/lernen/noten).
// Kein Modul; globales Objekt LERNWEG. Die Seite liefert die Beschreibung des Wegs und merkt sich die Haken selbst; hier wird nur
// gerechnet und gezeichnet.
//
// Beschreibung eines Wegs (def):
//   { level: [ { id, titel, ziel, abz: { s: Zeichen, n: Name des Abzeichens },
//                aufgaben: [ { id, t: Titel, x: Erklaerung,
//                              auto: function () -> true, wenn die Seite selbst sieht, dass die Aufgabe geschafft ist (fehlt bei Aufgaben zum Abhaken),
//                              stand: function () -> kurzer Text zum Fortschritt, z. B. "3 von 5" (darf fehlen),
//                              k: [ [Beschriftung, Funktion], ... ] Knoepfe, die an die passende Stelle der Seite fuehren } ] } ],
//     extra: [ { id, s, n, x, hat: function () -> true/false, stand: function () -> Text } ]   Sammel-Abzeichen ausserhalb der Level }
// Die Kennungen (id) nie aendern: daran haengen die gespeicherten Haken und Abzeichen.
//
//   LERNWEG.stand(def, haken)        -> { level: [{ erledigt: [true/false je Aufgabe], n, von, fertig }], jetzt: Nummer des ersten offenen Levels
//                                         (= Anzahl der Level, wenn alle geschafft sind), naechste: { l, a } oder null, abz: [Kennungen der erreichten Abzeichen] }
//   LERNWEG.zeichne(box, def, opt)   zeichnet Stand, Abzeichen und alle Level in das Element box.
//                                    opt.haken = { Kennung: 1 }, opt.abhaken(kennung, an) wird beim Antippen eines Hakens gerufen,
//                                    opt.wort = "Level" (Ueberschrift der Stufen), opt.fertig = Text, wenn alle Level geschafft sind
//   LERNWEG.neue(def, haken, bekannt) -> Liste der Abzeichen { id, s, n }, die erreicht, aber noch nicht in der Liste bekannt sind
//   LERNWEG.abzeichen(s, n, hat)     -> HTML eines Abzeichens
// Eine Aufgabe gilt als geschafft, wenn auto() es meldet oder der Haken gesetzt ist. So laesst sich auch abhaken, was man schon kann.
// Farben kommen aus der Seite (--lw-karte, --lw-rand, --lw-tinte, --lw-sanft, --lw-akzent, --lw-gut, --lw-gold).
var LERNWEG = (function () {
  "use strict";
  var CSS = ".lw{color:var(--lw-tinte,#2e261d);font-size:15px;line-height:1.45}" +
    ".lw-kopf{display:flex;gap:14px;align-items:center;flex-wrap:wrap}.lw-kopf .lw-abz1{flex:none}" +
    ".lw-kopf h3{margin:0;font-size:19px}.lw-kopf p{margin:2px 0 0}.lw-kopf .lw-text{flex:1 1 220px;min-width:0}" +
    ".lw-balken{height:10px;border-radius:5px;background:var(--lw-rand,#e2d4ba);overflow:hidden;margin:8px 0 4px}" +
    ".lw-balken i{display:block;height:100%;background:var(--lw-gut,#3f9c55);border-radius:5px;transition:width .3s}" +
    ".lw-klein{color:var(--lw-sanft,#76685a);font-size:13.5px}" +
    ".lw-naechste{margin:12px 0 0;padding:10px 12px;border-radius:12px;border:2px solid var(--lw-akzent,#c4572a)}" +
    ".lw-naechste b{display:block}.lw-naechste .lw-kn{margin-top:6px}" +
    ".lw-reihe{display:flex;flex-wrap:wrap;gap:4px 6px;margin:14px 0 4px}" +
    ".lw-abz1{width:74px;text-align:center;font-size:11.5px;line-height:1.2;color:var(--lw-sanft,#76685a)}" +
    ".lw-abz1 svg{display:block;width:52px;height:62px;margin:0 auto 2px}.lw-abz1.gross{width:auto}.lw-abz1.gross svg{width:72px;height:86px}" +
    ".lw-abz1 .lw-ring{fill:var(--lw-rand,#e2d4ba)}.lw-abz1 .lw-mitte{fill:var(--lw-karte,#fffaf0)}.lw-abz1 .lw-band{fill:var(--lw-rand,#e2d4ba)}" +
    ".lw-abz1 text{opacity:.35;filter:grayscale(1)}" +
    ".lw-abz1.hat{color:var(--lw-tinte,#2e261d);font-weight:700}.lw-abz1.hat .lw-ring{fill:var(--lw-gold,#e0a92c)}.lw-abz1.hat .lw-band{fill:var(--lw-akzent,#c4572a)}" +
    ".lw-abz1.hat text{opacity:1;filter:none}" +
    ".lw-level{margin:10px 0 0;border-top:1px solid var(--lw-rand,#e2d4ba);padding-top:8px}" +
    ".lw-level>summary{cursor:pointer;list-style:none;display:flex;gap:10px;align-items:center}.lw-level>summary::-webkit-details-marker{display:none}" +
    ".lw-nr{flex:none;width:34px;height:34px;border-radius:50%;display:grid;place-items:center;font-weight:800;border:2px solid var(--lw-rand,#e2d4ba);background:var(--lw-karte,#fffaf0)}" +
    ".lw-level.fertig .lw-nr{background:var(--lw-gut,#3f9c55);border-color:var(--lw-gut,#3f9c55);color:#fff}" +
    ".lw-level.jetzt .lw-nr{border-color:var(--lw-akzent,#c4572a);color:var(--lw-akzent,#c4572a)}" +
    ".lw-level>summary b{display:block;font-size:16px}.lw-level>summary .lw-t{flex:1;min-width:0}.lw-level>summary .lw-auf{color:var(--lw-sanft,#76685a);font-size:13px;flex:none}" +
    ".lw-level[open]>summary .lw-auf::after{content:'schließen'}.lw-level:not([open])>summary .lw-auf::after{content:'ansehen'}" +
    ".lw-ziel{margin:8px 0 2px 44px}" +
    ".lw-aufg{display:flex;gap:10px;align-items:flex-start;padding:8px 0 4px;margin-left:44px;border-top:1px dashed var(--lw-rand,#e2d4ba)}" +
    ".lw-aufg:first-of-type{border-top:0}" +
    ".lw-haken{flex:none;width:28px;height:28px;border-radius:8px;border:2px solid var(--lw-rand,#e2d4ba);background:var(--lw-karte,#fffaf0);color:#fff;font:inherit;font-weight:800;cursor:pointer;padding:0;line-height:1}" +
    ".lw-aufg.fertig .lw-haken{background:var(--lw-gut,#3f9c55);border-color:var(--lw-gut,#3f9c55)}.lw-haken[disabled]{cursor:default}" +
    ".lw-aufg b{display:block}.lw-aufg p{margin:1px 0 4px;font-size:14.5px}.lw-aufg.fertig p{color:var(--lw-sanft,#76685a)}" +
    ".lw-aufg.dran b::after{content:' · als Nächstes';color:var(--lw-akzent,#c4572a);font-weight:700;font-size:13px}" +
    ".lw-kn{display:flex;flex-wrap:wrap;gap:6px}" +
    ".lw-kn button{border:2px solid var(--lw-rand,#e2d4ba);background:var(--lw-karte,#fffaf0);color:var(--lw-tinte,#2e261d);border-radius:10px;padding:5px 10px;font:inherit;font-size:14px;font-weight:700;cursor:pointer}" +
    ".lw-kn button.haupt{background:var(--lw-akzent,#c4572a);border-color:var(--lw-akzent,#c4572a);color:#fff}" +
    "@media (max-width:599px){.lw-ziel,.lw-aufg{margin-left:0}.lw-abz1{width:66px}}";
  function stil() { if (document.getElementById("lw-stil")) return; var s = document.createElement("style"); s.id = "lw-stil"; s.textContent = CSS; document.head.appendChild(s); }
  function esc(t) { return String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  function ruf(f) { try { return f ? f() : undefined; } catch (e) { return undefined; } }

  function stand(def, haken) {
    haken = haken || {};
    var aus = { level: [], jetzt: def.level.length, naechste: null, abz: [], n: 0, von: 0 };
    def.level.forEach(function (lv, l) {
      var erledigt = lv.aufgaben.map(function (a) { return !!(ruf(a.auto) || haken[a.id]); }), n = erledigt.filter(Boolean).length;
      aus.level.push({ erledigt: erledigt, n: n, von: erledigt.length, fertig: n === erledigt.length });
      aus.n += n; aus.von += erledigt.length;
      if (n === erledigt.length) aus.abz.push(lv.id);
      else if (aus.jetzt === def.level.length) { aus.jetzt = l; aus.naechste = { l: l, a: erledigt.indexOf(false) }; }
    });
    (def.extra || []).forEach(function (x) { if (ruf(x.hat)) aus.abz.push(x.id); });
    return aus;
  }
  function neue(def, haken, bekannt) {
    var hat = stand(def, haken).abz, aus = [];
    def.level.forEach(function (lv) { if (hat.indexOf(lv.id) >= 0 && bekannt.indexOf(lv.id) < 0) aus.push({ id: lv.id, s: lv.abz.s, n: lv.abz.n }); });
    (def.extra || []).forEach(function (x) { if (hat.indexOf(x.id) >= 0 && bekannt.indexOf(x.id) < 0) aus.push({ id: x.id, s: x.s, n: x.n }); });
    return aus;
  }
  // Abzeichen: Medaille am Band, in der Mitte das Zeichen. Nicht erreichte sind blass.
  function abzeichen(s, n, hat, gross, titel) {
    return '<div class="lw-abz1' + (hat ? " hat" : "") + (gross ? " gross" : "") + '"' + (titel ? ' title="' + esc(titel) + '"' : "") + ">" +
      '<svg viewBox="0 0 60 72" role="img" aria-label="Abzeichen ' + esc(n) + (hat ? ", erreicht" : ", noch offen") + '">' +
      '<path class="lw-band" d="M17 40 L10 70 L22 62 L30 71 L38 62 L50 70 L43 40 Z"/>' +
      '<circle class="lw-ring" cx="30" cy="27" r="25"/><circle class="lw-mitte" cx="30" cy="27" r="19.5"/>' +
      '<text x="30" y="36" text-anchor="middle" font-size="24">' + esc(s) + "</text></svg>" + (gross ? "" : esc(n)) + "</div>";
  }
  var OFFEN = {};                                                       // welche Level aufgeklappt sind, je Seite (bleibt beim Neuzeichnen erhalten)

  function zeichne(box, def, opt) {
    stil();
    opt = opt || {};
    var haken = opt.haken || {}, S = stand(def, haken), wort = opt.wort || "Level", alle = S.jetzt >= def.level.length;
    var offen = OFFEN[def.schluessel || ""] = OFFEN[def.schluessel || ""] || {};
    var d = document.createElement("div"); d.className = "lw";
    function knoepfe(liste, haupt) {
      var k = document.createElement("div"); k.className = "lw-kn";
      (liste || []).forEach(function (p, i) { var b = document.createElement("button"); b.type = "button"; b.textContent = p[0]; if (haupt && i === 0) b.className = "haupt"; b.onclick = p[1]; k.appendChild(b); });
      return k;
    }
    // ----- Kopf: wo stehe ich, was kommt als Naechstes -----
    var lv = def.level[Math.min(S.jetzt, def.level.length - 1)], st = S.level[Math.min(S.jetzt, def.level.length - 1)];
    var kopf = document.createElement("div"); kopf.className = "lw-kopf";
    kopf.innerHTML = abzeichen(lv.abz.s, lv.abz.n, alle, true) + '<div class="lw-text"><h3></h3><p class="lw-klein"></p><div class="lw-balken"><i></i></div><p class="lw-klein"></p></div>';
    kopf.querySelector("h3").textContent = alle ? (opt.fertig || "Alle " + def.level.length + " " + wort + " geschafft") : wort + " " + (S.jetzt + 1) + " von " + def.level.length + " · " + lv.titel;
    var ps = kopf.querySelectorAll("p");
    ps[0].textContent = alle ? "Alle Abzeichen des Wegs sind erreicht. Weiter mit den Liedern und den Sammel-Abzeichen." : lv.ziel;
    kopf.querySelector("i").style.width = Math.round(100 * st.n / st.von) + "%";
    ps[1].textContent = alle ? S.n + " von " + S.von + " Aufgaben" : st.n + " von " + st.von + " Aufgaben für das Abzeichen „" + lv.abz.n + "“";
    d.appendChild(kopf);
    if (S.naechste) {
      var a = def.level[S.naechste.l].aufgaben[S.naechste.a], nb = document.createElement("div"); nb.className = "lw-naechste";
      nb.innerHTML = '<span class="lw-klein">Als Nächstes</span><b></b><span></span>';
      nb.querySelector("b").textContent = a.t; nb.lastChild.textContent = a.x;
      nb.appendChild(knoepfe(a.k, true)); d.appendChild(nb);
    }
    // ----- Abzeichen -----
    var reihe = document.createElement("div"); reihe.className = "lw-reihe"; reihe.setAttribute("aria-label", "Abzeichen");
    var html = "";
    def.level.forEach(function (l, i) { html += abzeichen(l.abz.s, l.abz.n, S.level[i].fertig, false, wort + " " + (i + 1) + ": " + l.ziel); });
    (def.extra || []).forEach(function (x) { var hat = S.abz.indexOf(x.id) >= 0, s = ruf(x.stand); html += abzeichen(x.s, x.n, hat, false, x.x + (s && !hat ? " (" + s + ")" : "")); });
    reihe.innerHTML = html; d.appendChild(reihe);
    var zahl = document.createElement("p"); zahl.className = "lw-klein"; zahl.style.margin = "0";
    zahl.textContent = S.abz.length + " von " + (def.level.length + (def.extra || []).length) + " Abzeichen · Abzeichen antippen oder mit der Maus darauf zeigen: Dann steht da, wofür es ist.";
    d.appendChild(zahl);
    reihe.addEventListener("click", function (ev) { var z = ev.target.closest && ev.target.closest(".lw-abz1"); if (z && z.title) zahl.textContent = z.textContent + ": " + z.title; });
    // ----- Level mit Aufgaben -----
    def.level.forEach(function (l, i) {
      var z = S.level[i], det = document.createElement("details"); det.className = "lw-level" + (z.fertig ? " fertig" : "") + (i === S.jetzt ? " jetzt" : "");
      det.dataset.level = l.id; det.open = l.id in offen ? offen[l.id] : i === S.jetzt;
      det.addEventListener("toggle", function () { offen[l.id] = det.open; });
      var sum = document.createElement("summary");
      sum.innerHTML = '<span class="lw-nr">' + (z.fertig ? "✓" : i + 1) + '</span><span class="lw-t"><b></b><span class="lw-klein"></span></span><span class="lw-auf"></span>';
      sum.querySelector("b").textContent = l.titel; sum.querySelector(".lw-klein").textContent = z.n + " von " + z.von + (z.fertig ? " · Abzeichen „" + l.abz.n + "“" : "");
      det.appendChild(sum);
      var ziel = document.createElement("p"); ziel.className = "lw-ziel lw-klein"; ziel.textContent = "Ziel: " + l.ziel; det.appendChild(ziel);
      l.aufgaben.forEach(function (a, k) {
        var fertig = z.erledigt[k], selbst = !!ruf(a.auto), r = document.createElement("div");
        r.className = "lw-aufg" + (fertig ? " fertig" : "") + (S.naechste && S.naechste.l === i && S.naechste.a === k ? " dran" : ""); r.dataset.aufgabe = a.id;
        var h = document.createElement("button"); h.type = "button"; h.className = "lw-haken"; h.textContent = fertig ? "✓" : "";
        h.setAttribute("aria-label", a.t + (fertig ? ": geschafft" : ": abhaken")); h.setAttribute("aria-pressed", fertig ? "true" : "false");
        if (selbst) { h.disabled = true; h.title = "Von selbst erkannt"; } else h.title = fertig ? "Haken wieder entfernen" : "Abhaken: Das kann ich";
        h.onclick = function () { if (opt.abhaken) opt.abhaken(a.id, !haken[a.id]); };
        var t = document.createElement("div"); t.style.flex = "1"; t.style.minWidth = "0";
        var s = ruf(a.stand);
        t.innerHTML = "<b></b><p></p>"; t.querySelector("b").textContent = a.t; t.querySelector("p").textContent = a.x + (s && !fertig ? " Stand: " + s + "." : "");
        t.appendChild(knoepfe(a.k, false));
        r.appendChild(h); r.appendChild(t); det.appendChild(r);
      });
      d.appendChild(det);
    });
    box.innerHTML = ""; box.appendChild(d);
    return S;
  }
  return { stand: stand, neue: neue, zeichne: zeichne, abzeichen: abzeichen };
})();
