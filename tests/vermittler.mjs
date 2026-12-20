// vermittler.mjs — kleiner MQTT-Vermittler für die Prüfungen (MQTT 3.1.1 über WebSocket, nur QoS 0), ohne fremde Pakete.
// Ersetzt im Test die öffentlichen Vermittler aus js/verbindung.js (VERB.VERMITTLER), damit Tetris zu zweit ohne Internet
// durchgespielt werden kann. Kann: verbinden, abonnieren (genaues Thema, ohne Platzhalter), senden, Ping, trennen.
// Aufruf: const v = await vermittlerStarten(); v.url -> "ws://127.0.0.1:PORT/mqtt"; v.nachrichten zählt Weitergaben; v.stopp().
import http from "node:http";
import crypto from "node:crypto";

export async function vermittlerStarten() {
  const abos = new Map();                                   // Thema -> Menge von Verbindungen
  const verbindungen = new Set();
  const v = { url: "", nachrichten: 0, verbindungen: 0, stopp: null };
  const server = http.createServer((q, a) => { a.writeHead(426); a.end(); });

  server.on("upgrade", (anfrage, sock) => {
    const schl = anfrage.headers["sec-websocket-key"], proto = String(anfrage.headers["sec-websocket-protocol"] || "");
    if (!schl || !/\bmqtt\b/.test(proto)) { sock.destroy(); return; }
    const annahme = crypto.createHash("sha1").update(schl + "258EAFA5-E914-47DA-95CA-C5AB0DC85B11").digest("base64");
    sock.write("HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: " + annahme + "\r\nSec-WebSocket-Protocol: mqtt\r\n\r\n");
    v.verbindungen++;
    const k = { sock, roh: Buffer.alloc(0), mqtt: Buffer.alloc(0), themen: new Set() };
    verbindungen.add(k);
    const rahmen = daten => {                               // ein Binär-Rahmen vom Server (unmaskiert)
      const n = daten.length, kopf = n < 126 ? Buffer.from([0x82, n]) : n < 65536 ? Buffer.from([0x82, 126, n >> 8, n & 255]) : null;
      if (kopf && !sock.destroyed) sock.write(Buffer.concat([kopf, daten]));
    };
    k.schicke = rahmen;
    const weg = () => { verbindungen.delete(k); k.themen.forEach(t => abos.get(t)?.delete(k)); };
    sock.on("close", weg); sock.on("error", weg);
    sock.on("data", stueck => {
      k.roh = Buffer.concat([k.roh, stueck]);
      while (k.roh.length >= 2) {                           // WebSocket-Rahmen vom Browser (immer maskiert)
        const op = k.roh[0] & 15; let n = k.roh[1] & 127, p = 2;
        if (n === 126) { if (k.roh.length < 4) return; n = k.roh.readUInt16BE(2); p = 4; }
        else if (n === 127) { if (k.roh.length < 10) return; n = Number(k.roh.readBigUInt64BE(2)); p = 10; }
        if (k.roh.length < p + 4 + n) return;
        const maske = k.roh.subarray(p, p + 4), nutz = Buffer.from(k.roh.subarray(p + 4, p + 4 + n));
        for (let i = 0; i < n; i++) nutz[i] ^= maske[i % 4];
        k.roh = k.roh.subarray(p + 4 + n);
        if (op === 8) { sock.end(); return; }
        if (op === 9) { sock.write(Buffer.concat([Buffer.from([0x8A, n]), nutz])); continue; }
        if (op === 2 || op === 0) { k.mqtt = Buffer.concat([k.mqtt, nutz]); mqttLesen(k); }
      }
    });
  });

  function laenge(n) { const b = []; do { let x = n % 128; n = Math.floor(n / 128); if (n > 0) x |= 128; b.push(x); } while (n > 0); return b; }
  function mqttLesen(k) {
    while (k.mqtt.length >= 2) {
      let mult = 1, len = 0, i = 1, x;
      do { if (i >= k.mqtt.length) return; x = k.mqtt[i++]; len += (x & 127) * mult; mult *= 128; } while (x & 128);
      if (k.mqtt.length < i + len) return;
      const art = k.mqtt[0] >> 4, rumpf = k.mqtt.subarray(i, i + len);
      k.mqtt = Buffer.from(k.mqtt.subarray(i + len));
      if (art === 1) k.schicke(Buffer.from([0x20, 2, 0, 0]));                                  // CONNECT -> CONNACK
      else if (art === 8) {                                                                     // SUBSCRIBE -> SUBACK
        const tl = rumpf.readUInt16BE(2), thema = rumpf.subarray(4, 4 + tl).toString("utf8");
        if (!abos.has(thema)) abos.set(thema, new Set());
        abos.get(thema).add(k); k.themen.add(thema);
        k.schicke(Buffer.from([0x90, 3, rumpf[0], rumpf[1], 0]));
      } else if (art === 3) {                                                                   // PUBLISH -> an alle Abonnenten
        const tl = rumpf.readUInt16BE(0), thema = rumpf.subarray(2, 2 + tl).toString("utf8"), nutz = rumpf.subarray(2 + tl);
        const paket = Buffer.concat([Buffer.from([0x30].concat(laenge(2 + tl + nutz.length))), rumpf.subarray(0, 2 + tl), nutz]);
        (abos.get(thema) || []).forEach(z => { v.nachrichten++; z.schicke(paket); });
      } else if (art === 12) k.schicke(Buffer.from([0xD0, 0]));                                // PINGREQ -> PINGRESP
      else if (art === 14) k.sock.end();                                                        // DISCONNECT
    }
  }

  await new Promise(f => server.listen(0, "127.0.0.1", f));
  v.url = "ws://127.0.0.1:" + server.address().port + "/mqtt";
  v.stopp = () => new Promise(f => { verbindungen.forEach(k => k.sock.destroy()); server.close(() => f()); });
  return v;
}
