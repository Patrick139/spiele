// schrift.js — Strichschrift nach Art der Vektorbildschirme von 1979. Jedes Zeichen besteht aus Linienzügen auf einem Raster von 4 × 6;
// je zwei Ziffern sind ein Punkt (x, y; y nach oben), ein Leerzeichen setzt den Strahl neu an.
// Benutzt für Überschriften (als SVG in der Seite) und für Zahlen im Spielfeld (als leuchtende Striche).
"use strict";
(function (A) {
  const Z = {
    A: "0004264440 0242", B: "00063645443303 3342413000", C: "46060040", D: "00062644422000", E: "46060040 0333", F: "460600 0333", G: "460600404323", H: "0006 4046 0343", I: "0040 2026 0646", J: "46402002",
    K: "0006 460340", L: "060040", M: "0006244640", N: "00064046", O: "0006464000", P: "0006464303", Q: "000646422000 2240", R: "0006464303 1340", S: "460603434000", T: "0646 2620", U: "06004046", V: "062046",
    W: "0600224046", X: "0046 0640", Y: "062446 2420", Z: "06460040", "Ä": "0003254340 0141 1718 3738", "Ö": "0006464000 1718 3738", "Ü": "06004046 1718 3738",
    0: "0006464000", 1: "152620 1030", 2: "064643030040", 3: "06464000 0343", 4: "060343 4640", 5: "460603434000", 6: "460600404303", 7: "064640", 8: "0006464000 0343", 9: "4046060343",
    ".": "2021", ",": "2110", "!": "2623 2120", "?": "0646432322 2120", "+": "0343 2125", "-": "1333", "–": "0343", "×": "1034 3014", "%": "0046 0515 4131", ":": "2122 2425", "/": "0046", "'": "2526", "„": "1110 2120", "“": "1615 2625"
  };
  const zuege = {};
  for (const k in Z) zuege[k] = Z[k].split(" ").map(z => { const p = []; for (let i = 0; i + 1 < z.length; i += 2) p.push([+z[i], +z[i + 1]]); return p; });
  const gross = t => String(t).replace(/ß/g, "ss").toUpperCase();
  const breite = t => { let b = 0; for (const c of gross(t)) b += c === " " ? 3.4 : (c === "." || c === "," || c === "!" || c === ":" || c === "'") ? 3 : 5.6; return Math.max(0, b - 1.6); };
  const versatz = c => c === "." || c === "," || c === "!" || c === ":" || c === "'" ? -1.3 : 0;
  const schritt = c => c === " " ? 3.4 : (c === "." || c === "," || c === "!" || c === ":" || c === "'") ? 3 : 5.6;

  // Linienzug eines Textes für ein SVG: { d, b, h }
  function pfad(text) {
    const t = gross(text), hoch = /[ÄÖÜ]/.test(t) ? 8 : 6; let x = 0, d = "";
    for (const c of t) { const v = versatz(c); (zuege[c] || []).forEach(z => { d += "M" + z.map(p => (x + p[0] + v).toFixed(1) + " " + (hoch - p[1])).join("L"); }); x += schritt(c); }
    return { d, b: Math.max(1, x - 1.6), h: hoch };
  }
  // SVG für eine Überschrift; Größe und Farbe kommen aus dem Stylesheet (Klasse „strich“)
  function svg(text, klasse) {
    const p = pfad(text); return '<svg class="strich ' + (klasse || "") + '" viewBox="-0.7 -0.7 ' + (p.b + 1.4).toFixed(1) + " " + (p.h + 1.4) + '" style="--z:' + ((p.b + 1.4) / (p.h + 1.4)).toFixed(3) + '" role="img" aria-label="' + String(text).replace(/"/g, "&quot;") + '"><path d="' + p.d + '"/></svg>';
  }
  // vorhandenes SVG (Zähler) auf einen neuen Text setzen
  function setzen(el, text) { const p = pfad(text); el.setAttribute("viewBox", "-0.7 -0.7 " + (p.b + 1.4).toFixed(1) + " " + (p.h + 1.4)); el.style.setProperty("--z", ((p.b + 1.4) / (p.h + 1.4)).toFixed(3)); el.firstElementChild.setAttribute("d", p.d); el.setAttribute("aria-label", text); }
  // Text ins Spielfeld schreiben (Mitte bei x, y); g = Höhe in Welteinheiten
  function welt(G, text, x, y, g, r, gr, b, dick) {
    const k = g / 6, t = gross(text), w = (dick || 0.42) * k; let px = x - breite(t) * k / 2; y -= g / 2;
    for (const c of t) {
      const v = versatz(c);
      for (const z of zuege[c] || []) for (let i = 1; i < z.length; i++) { const a = z[i - 1], e = z[i]; G.strich(px + (a[0] + v) * k, y + a[1] * k, 0, px + (e[0] + v) * k, y + e[1] * k, 0, w, 0.7, r, gr, b, 1); }
      px += schritt(c) * k;
    }
  }
  A.Schrift = { svg, setzen, welt, breite, kann: t => [...gross(t)].every(c => c === " " || !!zuege[c]) };
})(window.AST);
