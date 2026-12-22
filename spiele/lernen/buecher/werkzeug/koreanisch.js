// koreanisch.js — gibt als JSON aus, was die koreanischen Fassungen der Bücher brauchen: { aufnahmen: [{ id, ko }], zeichen: "…" }.
// aufnahmen: jeder Text, der gesprochen werden kann (BUCH.aufnahmen in buch.js); id ist zugleich der Dateiname in ton/.
// zeichen: jedes koreanische Schriftzeichen, das in den Büchern vorkommt (für die Schriftdateien). Aufruf: node werkzeug/koreanisch.js
var fs = require("fs"), path = require("path"), vm = require("vm");
var ordner = path.join(__dirname, ".."), k = { window: {}, LERNEN: { lies: function (n, std) { return std; }, name: function () { return ""; } }, TOENE: {}, STIMME: {} };
var folge = [], m, re = /<script src="buecher\/([^"]+)"/g, seite = fs.readFileSync(path.join(ordner, "..", "index.html"), "utf8");
while ((m = re.exec(seite))) folge.push(m[1]);
vm.createContext(k);
folge.forEach(function (d) { vm.runInContext(fs.readFileSync(path.join(ordner, d), "utf8"), k, { filename: d }); });
var zeichen = {};
folge.forEach(function (d) { (fs.readFileSync(path.join(ordner, d), "utf8").match(/[\u1100-\u11ff\u3131-\u318e\uac00-\ud7a3]/g) || []).forEach(function (z) { zeichen[z] = 1; }); });
process.stdout.write(JSON.stringify({ aufnahmen: vm.runInContext("BUCH.aufnahmen()", k), zeichen: Object.keys(zeichen).sort().join("") }));
