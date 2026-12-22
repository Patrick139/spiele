// kamera.js — die Kamera: hinter der Schulter (frei drehbar), weicht Haus, Gelände und Bäumen aus, zieht beim Laufen langsam hinter die Figur,
// im Kampf etwas weiter, in Räumen höher und ohne Wandprüfung, im Gespräch Schulterblick auf das Gesicht mit Seitenwechsel. Schreibt W.kamera.
// Schnittstelle: KAM.schritt(dt, { gier, nick, zoom }) · KAM.gespraech(figur) · KAM.seite(wer?) · KAM.frei() · KAM.setze() (sofort hinter die Figur) · KAM.nachziehen (bool)
"use strict";
var KAM = (function () {
  const K = { nachziehen: true, ABSTAND: 4.6, HOEHE: 1.7, NICK: [-0.5, 0.9], RAUM: { nick: 0.75, abst: 6.5 }, GESPRAECH: 1.7, FOV: 1.0 };
  let gier = 0, nick = 0.25, zoom = 1, abst = 4.6, ruhe = 9, raumMisch = 0, rede = null, redeSeite = 1, redeBei = "figur", redeMisch = 0, fest = false;
  const auge = [0, 0, 0], ziel = [0, 0, 0];

  K.setze = function () {                                                        // nach Kartenwechsel oder Laden: ohne Gleiten an den Platz
    if (!W) return; const sp = W.spieler; gier = sp.blick; nick = W.karte === "aussen" ? 0.25 : K.RAUM.nick; raumMisch = W.karte === "aussen" ? 0 : 1; abst = W.karte === "aussen" ? K.ABSTAND : K.RAUM.abst; fest = true; rede = null; redeMisch = 0; K.schritt(0, null);
  };
  K.gespraech = function (figur) { rede = typeof figur === "string" ? WELT.figur(figur) : figur; redeBei = "figur"; if (rede) { const sp = W.spieler; redeSeite = SW.winkel(gier - Math.atan2(rede.z - sp.z, rede.x - sp.x)) > 0 ? 1 : -1; } };
  K.seite = function (wer) { redeBei = wer || (redeBei === "figur" ? "du" : "figur"); };    // Seitenwechsel: wer gerade spricht, dem schaut die Kamera ins Gesicht
  K.frei = function () { if (rede) { const sp = W.spieler; gier = Math.atan2(rede.z - sp.z, rede.x - sp.x); } rede = null; };
  SW.hoere("zeile", d => { if (rede && d) K.seite(d.figur === "du" || d.wer === "du" || d.figur === "Du" ? "du" : "figur"); });

  K.schritt = function (dt, u) {
    if (!W) return; const sp = W.spieler, k = W.kamera, innen = W.karte !== "aussen", n = SW.naehere;
    if (u) { if (u.gier || u.nick) ruhe = 0; gier = SW.winkel(gier + (u.gier || 0)); nick = SW.klemme(nick + (u.nick || 0), K.NICK[0], K.NICK[1]); if (u.zoom) zoom = SW.klemme(zoom * (1 + u.zoom), 0.6, 1.5); }
    ruhe += dt; raumMisch = n(raumMisch, innen ? 1 : 0, 4, dt); redeMisch = n(redeMisch, rede ? 1 : 0, 5, dt);
    // ohne Umsehen zieht die Kamera beim Laufen langsam hinter die Figur (nicht im Kampf mit Ziel: dort bleibt sie, wo man sie hinstellt)
    if (K.nachziehen && !rede && ruhe > 1.3 && sp.tempo > 1 && !(sp.gezogen && W.ziel)) { const lauf = Math.atan2(sp.vz || 0, sp.vx || 0), ab = SW.winkel(lauf - gier); if (Math.abs(ab) < 2.6) gier = SW.winkel(gier + ab * (1 - Math.exp(-dt * 0.9 * SW.klemme(sp.tempo / 4.2, 0, 1.3)))); }
    if (innen && ruhe > 2.5) nick = n(nick, K.RAUM.nick, 1.5, dt);
    const kampf = W.kampf && sp.gezogen ? 1.2 : 0, soll = (SW.misch(K.ABSTAND, K.RAUM.abst, raumMisch) + kampf) * zoom, cn = Math.cos(nick), sn = Math.sin(nick), cg = Math.cos(gier), sg = Math.sin(gier);
    // Ziel: über der Schulter, leicht nach rechts versetzt; in Räumen die Figur selbst
    const seit = 0.45 * (1 - raumMisch), zx = sp.x - sg * seit, zy = sp.y + K.HOEHE - 0.25 * raumMisch, zz = sp.z + cg * seit; let dx = -cg * cn, dy = sn, dz = -sg * cn, frei = soll;
    if (!innen) { frei = Math.min(soll, KOL.strahl(zx, zy, zz, dx, dy, dz, soll + 0.4) - 0.25); if (frei < 0.7) frei = 0.7; }
    abst = fest || frei < abst ? (fest ? frei : n(abst, frei, 22, dt)) : n(abst, frei, 3.2, dt);                                           // schnell heran, langsam zurück
    let ex = zx + dx * abst, ey = zy + dy * abst, ez = zz + dz * abst, tx = zx, ty = zy, tz = zz, fov = K.FOV + 0.07 * SW.klemme((sp.tempo - 4.6) / 1.2, 0, 1);
    if (!innen) ey = Math.max(ey, GEL.hoehe(ex, ez) + 0.35, W.wasser + 0.25);
    if (rede || redeMisch > 0.01) {                                               // Gespräch: über die Schulter des einen auf das Gesicht des anderen
      const r = rede || K.letzte; K.letzte = r; if (r) {
        const a = redeBei === "figur" ? sp : r, b = redeBei === "figur" ? r : sp, w = Math.atan2(b.z - a.z, b.x - a.x), d = Math.hypot(b.x - a.x, b.z - a.z), s = redeSeite * (redeBei === "figur" ? 1 : -1), sitz = (b.figur && b.figur.h && b.figur.h.sitz) ? 0.4 : 0;
        const gx = b.x, gy = b.y + 1.58 - sitz, gz = b.z, ab = Math.max(0.3, K.GESPRAECH - d), qx = gx - Math.cos(w) * (d + ab) - Math.sin(w) * 0.55 * s, qz = gz - Math.sin(w) * (d + ab) + Math.cos(w) * 0.55 * s, qy = a.y + 1.72;
        const m = SW.weich(redeMisch); ex = SW.misch(ex, qx, m); ey = SW.misch(ey, qy, m); ez = SW.misch(ez, qz, m); tx = SW.misch(tx, gx, m); ty = SW.misch(ty, gy, m); tz = SW.misch(tz, gz, m); fov = SW.misch(fov, 0.72, m);
      }
    }
    const g = fest ? 1 : 1 - Math.exp(-dt * 16); fest = false;
    auge[0] += (ex - auge[0]) * g; auge[1] += (ey - auge[1]) * g; auge[2] += (ez - auge[2]) * g; ziel[0] += (tx - ziel[0]) * g; ziel[1] += (ty - ziel[1]) * g; ziel[2] += (tz - ziel[2]) * g;
    // Kamerastoß bei Treffern
    const r = W.ruck * 0.16, t = W.t * 47;
    k.auge[0] = auge[0] + Math.sin(t) * r; k.auge[1] = auge[1] + Math.sin(t * 1.31 + 1) * r; k.auge[2] = auge[2] + Math.sin(t * 0.83 + 2) * r; k.ziel[0] = ziel[0]; k.ziel[1] = ziel[1]; k.ziel[2] = ziel[2];
    k.fov = n(k.fov || fov, fov, 6, dt || 1); k.gier = gier; k.nick = nick; k.abst = abst;
  };
  return K;
})();
