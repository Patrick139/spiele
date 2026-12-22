// daten_als_json.js — gibt alle Texte aus, die eine eigene Tondatei haben: [{id, ko, stimme}, …]. Aufruf: node werkzeug/daten_als_json.js
// Lädt dieselben Dateien wie die Seite (Reihenfolge aus index.html), damit Kennungen und Stimmen übereinstimmen. stimme fehlt, wenn die Stimme der Lektionen gilt.
var fs = require("fs"), path = require("path"), vm = require("vm"), app = path.join(__dirname, "..");
var k = { window: {}, localStorage: { getItem: function () { return null; }, setItem: function () {} } };
vm.createContext(k);
var seite = fs.readFileSync(path.join(app, "index.html"), "utf8"), skripte = [], m, re = /<script src="((?:js\/(?:srs|kern|formen)|daten\/[^"]+?)(?:\.js)?)"/g;
while ((m = re.exec(seite))) skripte.push(m[1]);
skripte.forEach(function (s) { vm.runInContext(fs.readFileSync(path.join(app, s), "utf8"), k, { filename: s }); });
vm.runInContext("KO.stand = KO.leer(); KO.baueGrammatik(); KO.verbindeToene();", k);
process.stdout.write(JSON.stringify(vm.runInContext("KO", k).tonListe().map(function (d) { var x = { id: d.id, ko: d.ko }; if (d.st) x.stimme = k.KO.STIMMEN[d.st]; return x; })));
