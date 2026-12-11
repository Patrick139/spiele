// terminal.js — Übungsterminal der Linux-Lernseite: eine nachgebaute Shell mit eigenem kleinen Dateisystem.
// Nichts davon berührt den echten Rechner. Die Datei greift nicht auf die Seite zu, damit tests/pruefe.mjs
// die Missionen ohne Browser durchspielen kann.
//   var S = new LINUX_TERMINAL.Shell();
//   S.ausfuehren("ls -l")        → { aus: Text, bunt: Text mit Marken um Ordnernamen, leeren: true nach clear, code: Rückgabewert }
//   S.vervollstaendigen("cd Do") → { zeile: "cd Dokumente/", liste: [mehrere Möglichkeiten] }
//   S.prompt()                   → "[lerner@fedora ~]$ "
// Die Meldungen folgen dem echten Fedora mit deutscher Sprache; Hinweise des Übungsterminals stehen in runden Klammern.
var LINUX_TERMINAL = (function () {
  "use strict";
  var HEIM = "/home/lerner", MA = "\u0001", MZ = "\u0002", GIB = 1073741824;
  var NF = "Datei oder Verzeichnis nicht gefunden", KB = "Keine Berechtigung";

  function ordner(k) { return { t: "d", k: k || {} }; }
  function datei(c, mehr) { var d = { t: "f", c: c == null ? "" : c }, x; if (mehr) for (x in mehr) d[x] = mehr[x]; return d; }
  function kopie(n) { var x, d; if (n.t === "f") { d = {}; for (x in n) d[x] = n[x]; return d; } d = ordner(); for (x in n.k) d.k[x] = kopie(n.k[x]); return d; }
  function zeilen(t) { if (!t) return []; var z = t.split("\n"); if (z[z.length - 1] === "") z.pop(); return z; }
  function ohneMarken(t) { return t.replace(/[\u0001\u0002]/g, ""); }
  function groesse(n) { if (n.t === "f") return n.gr != null ? n.gr : n.c.length; var s = 4096, x; for (x in n.k) s += groesse(n.k[x]); return s; }
  function lesbar(b) { var e = ["", "K", "M", "G", "T"], i = 0; while (b >= 1024 && i < 4) { b /= 1024; i++; } return i === 0 ? String(b) : (b < 9.95 ? (Math.round(b * 10) / 10).toFixed(1).replace(".", ",") : String(Math.round(b))) + e[i]; }
  function links(t, n) { t = String(t); while (t.length < n) t += " "; return t; }
  function rechts(t, n) { t = String(t); while (t.length < n) t = " " + t; return t; }
  function vergleich(a, b) { return a.replace(/^\./, "").toLowerCase().localeCompare(b.replace(/^\./, "").toLowerCase(), "de") || (a < b ? -1 : a > b ? 1 : 0); }
  function muster(m, egal) { return new RegExp("^" + m.replace(/[.+^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*").replace(/\?/g, ".") + "$", egal ? "i" : ""); }
  function gut(a) { return { a: a == null ? "" : a, f: "", c: 0 }; }
  function schlecht(f, c) { return { a: "", f: f, c: c || 1 }; }
  function schalter(a) { var s = "", r = [], l = []; a.forEach(function (x) { if (/^--\w/.test(x)) l.push(x); else if (/^-[A-Za-z]+$/.test(x)) s += x.slice(1); else r.push(x); }); return { s: s, r: r, l: l }; }

  function welt() {
    return ordner({
      home: ordner({ lerner: ordner({
        Dokumente: ordner({ "einkauf.txt": datei("Milch\nBrot\nKaffee\nButter\n"),
          "notizen.txt": datei("Montag: Auto zum Service\nMittwoch: Zahnarzt\nDas WLAN-Passwort steht auf dem Router\n"),
          "brief.txt": datei("Sehr geehrte Damen und Herren,\n\nhiermit kündige ich mein Zeitschriften-Abo.\n\nMit freundlichen Grüßen\n") }),
        Bilder: ordner({ "urlaub.jpg": datei("", { gr: 3400000 }), "katze.jpg": datei("", { gr: 2100000 }) }),
        Downloads: ordner({ "rechnung.pdf": datei("", { gr: 184000 }), "alt.tmp": datei("x\n"), "test.tmp": datei("y\n") }),
        Musik: ordner(),
        ".bashrc": datei("# .bashrc: Einstellungen der Shell\nalias ll='ls -l --color=auto'\n"),
        ".geheim": datei("Das Losungswort lautet: Pinguin\n", { privat: true })
      }) }),
      etc: ordner({ "os-release": datei('NAME="Fedora Linux"\nVERSION="44 (Workstation Edition)"\nID=fedora\nVERSION_ID=44\nPRETTY_NAME="Fedora Linux 44 (Workstation Edition)"\n'),
        hostname: datei("fedora\n"), hosts: datei("127.0.0.1   localhost\n::1         localhost\n"),
        fstab: datei("# /etc/fstab: was beim Start eingehängt wird\nUUID=1a2b-3c4d  /      btrfs  subvol=root  0 0\nUUID=5e6f-7a8b  /boot  ext4   defaults     1 2\n"),
        ssh: ordner({ sshd_config: datei("# Einstellungen des SSH-Dienstes\n") }) }),
      var: ordner({ log: ordner({ "app.log": datei(["09:00:01 INFO  Dienst gestartet", "09:00:02 INFO  Konfiguration geladen", "09:14:37 WARNUNG Antwort langsam (2,1 s)",
        "09:15:02 FEHLER Verbindung zur Datenbank verloren", "09:15:07 FEHLER Neuer Versuch fehlgeschlagen", "09:15:12 INFO  Verbindung wiederhergestellt",
        "10:42:55 WARNUNG Speicher zu 85 % belegt", "11:03:19 FEHLER Zeitüberschreitung bei Anfrage 4711", "11:03:20 INFO  Anfrage 4711 wiederholt",
        "11:30:00 INFO  Sicherung abgeschlossen"].join("\n") + "\n") }) }),
      usr: ordner({ bin: ordner() }), tmp: ordner(), mnt: ordner(), opt: ordner(), boot: ordner(), root: ordner()
    });
  }

  function Shell() { this.neu(); }
  var P = Shell.prototype, B = {};
  P.neu = function () {
    this.fs = welt(); this.cwd = HEIM; this.vorher = HEIM; this.verlauf = []; this.root = false; this.sudoNeu = true; this.code = 0; this.inRohr = false;
    this.pakete = {}; this.aktuell = false; this.basis = 41 * GIB;
    this.dienste = {
      sshd: { text: "OpenSSH server daemon", aktiv: true, an: true, port: 22, log: ["Dez 11 08:58:44 fedora systemd[1]: Started sshd.service - OpenSSH server daemon."] },
      firewalld: { text: "firewalld - dynamic firewall daemon", aktiv: true, an: true, log: ["Dez 11 08:58:43 fedora systemd[1]: Started firewalld.service - firewalld - dynamic firewall daemon."] },
      bluetooth: { text: "Bluetooth service", aktiv: false, an: false, log: [] } };
    this.prozesse = [{ pid: 1, b: "root", cpu: 0.0, mem: 0.1, n: "systemd" }, { pid: 1203, b: "root", cpu: 0.0, mem: 0.1, n: "sshd", port: 22 },
      { pid: 2210, b: "lerner", cpu: 1.4, mem: 3.2, n: "gnome-shell" }, { pid: 3051, b: "lerner", cpu: 0.3, mem: 0.9, n: "ptyxis" }, { pid: 3077, b: "lerner", cpu: 0.0, mem: 0.1, n: "bash" }];
  };
  P.abs = function (p) {
    if (!p) return this.cwd;
    if (p === "~" || p.indexOf("~/") === 0) p = HEIM + p.slice(1);
    if (p[0] !== "/") p = this.cwd + "/" + p;
    var teile = [];
    p.split("/").forEach(function (t) { if (!t || t === ".") return; if (t === "..") teile.pop(); else teile.push(t); });
    return "/" + teile.join("/");
  };
  P.gibt = function (p) { var k = this.fs, teile = this.abs(p).split("/").filter(Boolean), i; for (i = 0; i < teile.length; i++) { if (!k || k.t !== "d") return null; k = k.k[teile[i]]; } return k || null; };
  P.istOrdner = function (p) { var k = this.gibt(p); return !!k && k.t === "d"; };
  P.inhalt = function (p) { var k = this.gibt(p); return k && k.t === "f" ? k.c : ""; };
  P.eltern = function (p) { var a = this.abs(p), i = a.lastIndexOf("/"); return { o: this.gibt(a.slice(0, i) || "/"), n: a.slice(i + 1) }; };
  P.darf = function (p) { var a = this.abs(p); return this.root || a === HEIM || a.indexOf(HEIM + "/") === 0 || a.indexOf("/tmp/") === 0; };
  P.lege = function (p, knoten) { var e = this.eltern(p); e.o.k[e.n] = knoten; return knoten; };
  P.prozess = function (pid) { return this.prozesse.filter(function (p) { return p.pid === pid; })[0] || null; };
  P.prompt = function () { var n = this.cwd === HEIM ? "~" : this.cwd === "/" ? "/" : this.cwd.slice(this.cwd.lastIndexOf("/") + 1); return "[lerner@fedora " + n + "]$ "; };

  // ---------- Hilfen ----------
  function lies(S, name, wer) {
    var p = S.abs(name), n = S.gibt(p);
    if (!n) return { f: wer + ": " + name + ": " + NF };
    if (n.t === "d") return { f: wer + ": " + name + ": Ist ein Verzeichnis" };
    return { c: n.gr != null && !n.c ? "(Binärdaten, kein lesbarer Text)\n" : n.c };
  }
  function eingabe(S, namen, ein, wer) {
    var t = [], f = [];
    if (!namen.length) return { t: [["", ein || ""]], f: f };
    namen.forEach(function (d) { var r = lies(S, d, wer); if (r.f) f.push(r.f); else t.push([d, r.c]); });
    return { t: t, f: f };
  }
  function bekannt(name) {
    if (typeof LINUX === "undefined") return null;
    return LINUX.befehle.filter(function (c) { return c.id === name || c.b.split(/[ ,\/]+/).indexOf(name) >= 0; })[0] ||
      LINUX.befehle.filter(function (c) { return c.bsp.some(function (b) { return b[0].split(" ")[0] === name; }); })[0] || null;
  }
  function hilfe(name) {
    var c = bekannt(name); if (!c) return null;
    return name + " – " + c.kurz + "\n" + (c.form ? "\nAufruf:  " + c.form + "\n" : "") + "\nBeispiele:\n" + c.bsp.map(function (b) { return "  " + b[0] + "\n      " + b[1]; }).join("\n") +
      (c.falle ? "\n\nAchtung: " + c.falle : "") + "\n\n(Kurzfassung des Übungsterminals. Das echte Handbuch ist ausführlicher; q beendet es.)";
  }
  function rwx(z) { return (z & 4 ? "r" : "-") + (z & 2 ? "w" : "-") + (z & 1 ? "x" : "-"); }
  function rechte(n) {
    if (n.modus) return (n.t === "d" ? "d" : "-") + rwx(+n.modus[0]) + rwx(+n.modus[1]) + rwx(+n.modus[2]) + ".";
    return n.t === "d" ? "drwxr-xr-x." : n.x ? "-rwxr-xr-x." : n.privat ? "-rw-------." : "-rw-r--r--.";
  }

  // ---------- Orientierung ----------
  B.pwd = function (S) { return gut(S.cwd); };
  B.cd = function (S, a) {
    if (a.length > 1) return schlecht("bash: cd: Zu viele Argumente");
    var ziel = a.length ? a[0] : "~", aus = "";
    if (ziel === "-") { ziel = S.vorher; aus = ziel; }
    var p = S.abs(ziel), n = S.gibt(p);
    if (!n) return schlecht("bash: cd: " + ziel + ": " + NF);
    if (n.t !== "d") return schlecht("bash: cd: " + ziel + ": Ist kein Verzeichnis");
    if (p === "/root" && !S.root) return schlecht("bash: cd: /root: " + KB);
    S.vorher = S.cwd; S.cwd = p; return gut(aus);
  };
  B.ls = function (S, a) {
    var o = schalter(a), ziele = o.r.length ? o.r : ["."], lang = /l/.test(o.s), alle = /[aA]/.test(o.s), h = /h/.test(o.s), f = [], bloecke = [], einzelne = [];
    function name(e) { return e[1].t === "d" ? MA + e[0] + MZ : e[0]; }
    function liste(eintraege) {
      if (!lang) return eintraege.map(name).join(S.inRohr ? "\n" : "  ");
      var breit = 0, z = eintraege.map(function (e) { var g = e[1].t === "d" ? 4096 : groesse(e[1]); g = h ? lesbar(g) : String(g); breit = Math.max(breit, g.length); return [rechte(e[1]), e[2].indexOf(HEIM) === 0 ? "lerner" : "root", g, name(e)]; });
      return z.map(function (x) { return x[0] + " 1 " + x[1] + " " + x[1] + " " + rechts(x[2], breit) + " 11. Dez 09:30 " + x[3]; }).join("\n");
    }
    ziele.forEach(function (z) {
      var p = S.abs(z), n = S.gibt(p);
      if (!n) { f.push("ls: Zugriff auf '" + z + "' nicht möglich: " + NF); return; }
      if (p === "/root" && !S.root) { f.push("ls: Öffnen von Verzeichnis '" + z + "' nicht möglich: " + KB); return; }
      if (n.t === "f") { einzelne.push([z, n, p]); return; }
      var e = Object.keys(n.k).filter(function (x) { return alle || x[0] !== "."; }).sort(vergleich).map(function (x) { return [x, n.k[x], p]; });
      if (/a/.test(o.s)) e = [[".", n, p], ["..", n, p]].concat(e);
      bloecke.push((ziele.length > 1 ? z + ":\n" : "") + (lang ? "insgesamt " + e.length * 4 + (e.length ? "\n" : "") : "") + liste(e));
    });
    if (einzelne.length) bloecke.unshift(liste(einzelne));
    return { a: bloecke.join("\n\n"), f: f.join("\n"), c: f.length ? 2 : 0 };
  };
  B.ll = function (S, a) { return B.ls(S, ["-l"].concat(a)); };

  // ---------- Dateien ----------
  B.mkdir = function (S, a) {
    var o = schalter(a), f = [], tief = /p/.test(o.s);
    if (!o.r.length) return schlecht("mkdir: Fehlender Operand");
    o.r.forEach(function (d) {
      var p = S.abs(d), wo = "mkdir: das Verzeichnis „" + d + "“ kann nicht angelegt werden: ", e = S.eltern(p);
      if (S.gibt(p)) { if (!tief) f.push(wo + "Die Datei existiert bereits"); return; }
      if (!S.darf(p)) { f.push(wo + KB); return; }
      if (e.o && e.o.t === "d") { e.o.k[e.n] = ordner(); return; }
      if (!tief || (e.o && e.o.t !== "d")) { f.push(wo + (e.o ? "Ist kein Verzeichnis" : NF)); return; }
      var k = S.fs; p.split("/").filter(Boolean).forEach(function (t) { if (k && k.t === "d") { if (!k.k[t]) k.k[t] = ordner(); k = k.k[t]; } });
    });
    return { a: "", f: f.join("\n"), c: f.length ? 1 : 0 };
  };
  B.touch = function (S, a) {
    var f = []; if (!a.length) return schlecht("touch: Fehlender Dateioperand");
    a.forEach(function (d) { var p = S.abs(d), e = S.eltern(p), wo = "touch: „" + d + "“ kann nicht berührt werden: "; if (S.gibt(p)) return; if (!e.o || e.o.t !== "d") { f.push(wo + NF); return; } if (!S.darf(p)) { f.push(wo + KB); return; } e.o.k[e.n] = datei(""); });
    return { a: "", f: f.join("\n"), c: f.length ? 1 : 0 };
  };
  B.rm = function (S, a) {
    var o = schalter(a), rek = /[rR]/.test(o.s), kraft = /f/.test(o.s), f = [];
    if (!o.r.length) return kraft ? gut() : schlecht("rm: Fehlender Operand");
    o.r.forEach(function (d) {
      var p = S.abs(d), n = S.gibt(p), e;
      if (p === "/") { f.push("rm: es ist gefährlich, rekursiv auf „/“ zu arbeiten\nrm: benutzen Sie --no-preserve-root, um diese Sicherheitsmaßnahme zu umgehen"); return; }
      if (!n) { if (!kraft) f.push("rm: das Entfernen von „" + d + "“ ist nicht möglich: " + NF); return; }
      if (n.t === "d" && !rek) { f.push("rm: „" + d + "“ kann nicht entfernt werden: Ist ein Verzeichnis"); return; }
      if (!S.darf(p)) { f.push("rm: das Entfernen von „" + d + "“ ist nicht möglich: " + KB); return; }
      if ((HEIM + "/").indexOf(p + "/") === 0) { f.push("(Den Heimordner lässt das Übungsterminal stehen. Im echten Terminal wäre jetzt alles weg.)"); return; }
      e = S.eltern(p); delete e.o.k[e.n];
      if ((S.cwd + "/").indexOf(p + "/") === 0) S.cwd = HEIM;
    });
    return { a: "", f: f.join("\n"), c: f.length ? 1 : 0 };
  };
  B.rmdir = function (S, a) {
    var f = []; if (!a.length) return schlecht("rmdir: Fehlender Operand");
    a.forEach(function (d) {
      var p = S.abs(d), n = S.gibt(p), wo = "rmdir: konnte „" + d + "“ nicht entfernen: ", e;
      if (!n) { f.push(wo + NF); return; } if (n.t !== "d") { f.push(wo + "Ist kein Verzeichnis"); return; }
      if (Object.keys(n.k).length) { f.push(wo + "Das Verzeichnis ist nicht leer"); return; } if (!S.darf(p) || p === HEIM) { f.push(wo + KB); return; }
      e = S.eltern(p); delete e.o.k[e.n]; if (S.cwd === p) S.cwd = HEIM;
    });
    return { a: "", f: f.join("\n"), c: f.length ? 1 : 0 };
  };
  function kopierenVerschieben(wer, verschieben) {
    return function (S, a) {
      var o = schalter(a), rek = verschieben || /[rRa]/.test(o.s), r = o.r, f = [];
      if (r.length < 2) return schlecht(r.length ? wer + ": Fehlender Zieldatei-Operand hinter „" + r[0] + "“" : wer + ": Fehlender Datei-Operand");
      var ziel = r[r.length - 1], zp = S.abs(ziel), zn = S.gibt(zp), inOrdner = !!zn && zn.t === "d";
      if (r.length > 2 && !inOrdner) return schlecht(wer + ": das Ziel „" + ziel + "“ ist kein Verzeichnis");
      r.slice(0, -1).forEach(function (q) {
        var qp = S.abs(q), qn = S.gibt(qp), wohin = inOrdner ? zp.replace(/\/$/, "") + "/" + qp.slice(qp.lastIndexOf("/") + 1) : zp, e = S.eltern(wohin), qe;
        if (!qn) { f.push(wer + ": Aufruf von stat für „" + q + "“ nicht möglich: " + NF); return; }
        if (qn.t === "d" && !rek) { f.push("cp: -r nicht angegeben; „" + q + "“ wird ausgelassen"); return; }
        if (wohin === qp) { f.push(wer + ": „" + q + "“ und „" + ziel + "“ sind dieselbe Datei"); return; }
        if ((wohin + "/").indexOf(qp + "/") === 0) { f.push(wer + ": „" + q + "“ lässt sich nicht in sich selbst ablegen"); return; }
        if (!e.o || e.o.t !== "d") { f.push(wer + ": „" + ziel + "“ kann nicht angelegt werden: " + NF); return; }
        if (!S.darf(wohin) || (verschieben && !S.darf(qp))) { f.push(wer + ": „" + (verschieben && !S.darf(qp) ? q : ziel) + "“: " + KB); return; }
        if (verschieben && (HEIM + "/").indexOf(qp + "/") === 0) { f.push("(Den Heimordner lässt das Übungsterminal, wo er ist.)"); return; }
        e.o.k[e.n] = verschieben ? qn : kopie(qn);
        if (verschieben) { qe = S.eltern(qp); delete qe.o.k[qe.n]; if ((S.cwd + "/").indexOf(qp + "/") === 0) S.cwd = HEIM; }
      });
      return { a: "", f: f.join("\n"), c: f.length ? 1 : 0 };
    };
  }
  B.cp = kopierenVerschieben("cp", false);
  B.mv = kopierenVerschieben("mv", true);
  B.chmod = function (S, a) {
    var o = a.filter(function (x) { return x !== "-R"; }), m = o[0], f = [], x;
    if (o.length < 2) return schlecht("chmod: Fehlender Operand" + (m ? " hinter „" + m + "“" : ""));
    if (/^[0-7]{3,4}$/.test(m)) x = (parseInt(m.slice(-3)[0], 8) & 1) === 1;
    else if (/^[ugoa]*[+\-=][rwx]+$/.test(m)) x = /x/.test(m) ? m.indexOf("-") < 0 : null;
    else return schlecht("chmod: ungültiger Modus: „" + m + "“");
    o.slice(1).forEach(function (d) {
      var n = S.gibt(d); if (!n) { f.push("chmod: Zugriff auf '" + d + "' nicht möglich: " + NF); return; }
      if (!S.darf(d)) { f.push("chmod: Beim Setzen der Zugriffsrechte für '" + d + "': Die Operation ist nicht erlaubt"); return; }
      if (/^[0-7]/.test(m)) n.modus = m.slice(-3); else delete n.modus;
      if (x !== null && n.t === "f") n.x = x;
    });
    return { a: "", f: f.join("\n"), c: f.length ? 1 : 0 };
  };
  B.chown = function (S, a) {
    var o = a.filter(function (x) { return x !== "-R"; });
    if (o.length < 2) return schlecht("chown: Fehlender Operand");
    if (!S.gibt(o[1])) return schlecht("chown: Zugriff auf '" + o[1] + "' nicht möglich: " + NF);
    return S.root ? gut() : schlecht("chown: Beim Ändern des Eigentümers von '" + o[1] + "': Die Operation ist nicht erlaubt");
  };

  // ---------- Lesen und Filtern ----------
  B.cat = function (S, a, ein) { var e = eingabe(S, a.filter(function (x) { return x[0] !== "-"; }), ein, "cat"); return { a: e.t.map(function (q) { return q[1].replace(/\n$/, ""); }).join("\n"), f: e.f.join("\n"), c: e.f.length ? 1 : 0 }; };
  B.less = B.more = function (S, a, ein) { var r = B.cat(S, a, ein); return r; };
  B.echo = function (S, a) { if (a[0] === "-n" || a[0] === "-e") a = a.slice(1); return gut(a.join(" ")); };
  function kopfSchwanz(vorn) {
    return function (S, a, ein) {
      var n = 10, d = [], folgen = false, i, m, wer = vorn ? "head" : "tail";
      for (i = 0; i < a.length; i++) { if (a[i] === "-n") n = parseInt(a[++i], 10); else if ((m = /^-n?(\d+)$/.exec(a[i]))) n = +m[1]; else if (a[i] === "-f" || a[i] === "-F") folgen = true; else d.push(a[i]); }
      if (!(n >= 0)) return schlecht(wer + ": ungültige Anzahl von Zeilen");
      var e = eingabe(S, d, ein, wer), aus = [];
      e.t.forEach(function (q) { var z = zeilen(q[1]); if (e.t.length > 1) aus.push("==> " + q[0] + " <=="); aus = aus.concat(vorn ? z.slice(0, n) : z.slice(Math.max(0, z.length - n))); });
      if (folgen) aus.push("(tail -f wartet im echten Terminal jetzt auf neue Zeilen. Ende mit Strg+C.)");
      return { a: aus.join("\n"), f: e.f.join("\n"), c: e.f.length ? 1 : 0 };
    };
  }
  B.head = kopfSchwanz(true); B.tail = kopfSchwanz(false);
  B.grep = function (S, a, ein) {
    var o = schalter(a), wort = o.r[0], namen = o.r.slice(1), egal = /i/.test(o.s), nr = /n/.test(o.s), rek = /[rR]/.test(o.s), zaehl = /c/.test(o.s), umgekehrt = /v/.test(o.s), quellen = [], f = [], e, re, aus = [], treffer = 0;
    if (wort == null) return schlecht("Aufruf: grep [SCHALTER] MUSTER [DATEI …]", 2);
    if (rek) (namen.length ? namen : [""]).forEach(function (d) {
      var k = S.gibt(d || "."); if (!k) { f.push("grep: " + d + ": " + NF); return; }
      (function lauf(kn, name) { if (kn.t === "f") { if (kn.gr == null) quellen.push([name, kn.c]); return; } Object.keys(kn.k).sort().forEach(function (x) { lauf(kn.k[x], (name ? name.replace(/\/$/, "") + "/" : "") + x); }); })(k, d);
    });
    else { e = eingabe(S, namen, ein, "grep"); quellen = e.t; f = e.f; }
    try { re = new RegExp(wort, egal ? "i" : ""); } catch (x) { re = new RegExp(wort.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), egal ? "i" : ""); }
    quellen.forEach(function (q) {
      var zahl = 0, vor = rek || quellen.length > 1 ? q[0] + ":" : "";
      zeilen(q[1]).forEach(function (z, i) { if (re.test(z) !== umgekehrt) { zahl++; if (!zaehl) aus.push(vor + (nr ? (i + 1) + ":" : "") + z); } });
      treffer += zahl; if (zaehl) aus.push(vor + zahl);
    });
    return { a: aus.join("\n"), f: f.join("\n"), c: treffer ? 0 : 1 };
  };
  B.find = function (S, a) {
    var start = [], i = 0, name = null, egal = false, typ = null, aus = [], f = [], re;
    while (i < a.length && a[i][0] !== "-") start.push(a[i++]);
    for (; i < a.length; i++) {
      if (a[i] === "-name" || a[i] === "-iname") { egal = a[i] === "-iname"; name = a[++i]; }
      else if (a[i] === "-type") typ = a[++i];
      else return schlecht("(Das Übungsterminal kennt bei find nur -name, -iname und -type.)");
    }
    if (!start.length) start = ["."];
    re = name == null ? null : muster(name, egal);
    start.forEach(function (s) {
      var k = S.gibt(s); if (!k) { f.push("find: ‘" + s + "’: " + NF); return; }
      (function lauf(kn, pfad, nm) {
        if ((!re || re.test(nm)) && (!typ || (typ === "d") === (kn.t === "d"))) aus.push(pfad);
        if (kn.t === "d") Object.keys(kn.k).sort().forEach(function (x) { lauf(kn.k[x], pfad.replace(/\/$/, "") + "/" + x, x); });
      })(k, s, S.abs(s).split("/").pop() || "/");
    });
    return { a: aus.join("\n"), f: f.join("\n"), c: f.length ? 1 : 0 };
  };
  B.wc = function (S, a, ein) {
    var o = schalter(a), e = eingabe(S, o.r, ein, "wc");
    return { a: e.t.map(function (q) { var z = zeilen(q[1]).length, w = q[1].split(/\s+/).filter(Boolean).length, c = q[1].length; return (/l/.test(o.s) ? [z] : /w/.test(o.s) ? [w] : /c/.test(o.s) ? [c] : [z, w, c]).join(" ") + (q[0] ? " " + q[0] : ""); }).join("\n"), f: e.f.join("\n"), c: e.f.length ? 1 : 0 };
  };
  function zahlwert(z) { var m = /^\s*([\d.,]+)\s*([KMGT]?)/.exec(z); return m ? parseFloat(m[1].replace(",", ".")) * Math.pow(1024, " KMGT".indexOf(m[2] || " ")) : 0; }
  B.sort = function (S, a, ein) {
    var o = schalter(a), e = eingabe(S, o.r, ein, "sort"), z = [];
    e.t.forEach(function (q) { z = z.concat(zeilen(q[1])); });
    z.sort(/[nh]/.test(o.s) ? function (x, y) { return zahlwert(x) - zahlwert(y); } : function (x, y) { return x.localeCompare(y, "de"); });
    if (/r/.test(o.s)) z.reverse();
    return { a: z.join("\n"), f: e.f.join("\n"), c: e.f.length ? 2 : 0 };
  };
  B.uniq = function (S, a, ein) {
    var o = schalter(a), e = eingabe(S, o.r, ein, "uniq"), aus = [];
    zeilen(e.t.length ? e.t[0][1] : "").forEach(function (z) { var l = aus[aus.length - 1]; if (l && l[0] === z) l[1]++; else aus.push([z, 1]); });
    return { a: aus.map(function (x) { return /c/.test(o.s) ? rechts(x[1], 7) + " " + x[0] : x[0]; }).join("\n"), f: e.f.join("\n"), c: 0 };
  };

  // ---------- Hilfe, Verlauf, Kleinkram ----------
  B.man = function (S, a) { if (!a.length) return schlecht("Welche Handbuchseite möchten Sie haben?\nZum Beispiel: man ls"); var h = hilfe(a[a.length - 1]); return h ? gut(h) : schlecht("Kein Handbucheintrag für " + a[a.length - 1], 16); };
  B.history = function (S) { return gut(S.verlauf.map(function (z, i) { return rechts(i + 1, 5) + "  " + z; }).join("\n")); };
  B.clear = function () { var r = gut(); r.leeren = true; return r; };
  B.whoami = function (S) { return gut(S.root ? "root" : "lerner"); };
  B.id = function (S) { return gut(S.root ? "uid=0(root) gid=0(root) Gruppen=0(root)" : "uid=1000(lerner) gid=1000(lerner) Gruppen=1000(lerner),10(wheel)"); };
  B.hostname = function () { return gut("fedora"); };
  B.date = function () { return gut("Fr 11. Dez 09:31:07 CET 2026"); };
  B.uname = function (S, a) { var s = a.join(""); return gut(/a/.test(s) ? "Linux fedora 7.2.9-200.fc44.x86_64 #1 SMP PREEMPT_DYNAMIC x86_64 GNU/Linux" : /r/.test(s) ? "7.2.9-200.fc44.x86_64" : "Linux"); };
  B.exit = B.logout = function () { return gut("(Im echten Terminal schließt exit jetzt das Fenster oder beendet die ssh-Verbindung.)"); };
  B.which = function (S, a) {
    if (!a.length) return schlecht("Aufruf: which PROGRAMM");
    var f = [], aus = []; a.forEach(function (n) { if (S.gibt("/usr/bin/" + n) || (B[n] && ["cd", "history", "exit", "logout", "ll", "hilfe", "alias", "source"].indexOf(n) < 0)) aus.push("/usr/bin/" + n); else f.push("/usr/bin/which: no " + n + " in (/home/lerner/.local/bin:/usr/local/bin:/usr/bin)"); });
    return { a: aus.join("\n"), f: f.join("\n"), c: f.length ? 1 : 0 };
  };
  B.type = function (S, a) { var r = B.which(S, a); return r.c ? schlecht("bash: type: " + a[0] + ": Nicht gefunden.") : gut(a[0] + " ist " + r.a); };
  B.alias = function (S, a) { return gut(a.length ? "" : "alias ll='ls -l --color=auto'\nalias ls='ls --color=auto'"); };
  B.source = function (S, a) { return a.length && S.gibt(a[0]) ? gut() : schlecht("bash: " + (a[0] || "source") + ": " + NF); };
  B.bash = B.sh = function (S, a) { if (!a.length) return gut("(Eine Shell in der Shell braucht das Übungsterminal nicht.)"); var n = S.gibt(a[0]); if (!n || n.t !== "f") return schlecht("bash: " + a[0] + ": " + NF, 127); return gut(n.lauf != null ? n.lauf : ""); };
  B.hilfe = function () {
    return gut("Das Übungsterminal kennt diese Befehle:\n" +
      "  Umsehen:    pwd  ls  ll  cd\n  Dateien:    mkdir  touch  cp  mv  rm  rmdir  chmod  chown\n  Lesen:      cat  less  head  tail  grep  find  wc  sort  uniq  echo\n" +
      "  System:     sudo  dnf  systemctl  journalctl  ps  top  kill  killall  pgrep  ss\n  Auskunft:   df  du  free  lsblk  ip  ping  uname  hostnamectl  whoami  which  man  history\n" +
      "  Zeichen:    |  >  >>  &&  ;  *  ~  ..  !!\n  Tasten:     Tab ergänzt, Pfeil hoch holt frühere Befehle, Strg+L räumt auf, Strg+C bricht ab\n" +
      "Alles andere aus der Befehlsliste kennt es nur dem Namen nach.");
  };
  B.apt = B["apt-get"] = function () { return schlecht("bash: apt: Befehl nicht gefunden\n(apt gehört zu Ubuntu und Debian. Auf Fedora heißt die Paketverwaltung dnf.)", 127); };
  B.nano = B.vim = B.vi = function (S, a) { return gut("(Einen Editor hat das Übungsterminal nicht. Zum Schreiben geht hier: echo \"Text\" > " + (a[0] || "datei.txt") + ")"); };

  // ---------- Pakete ----------
  var QUELLE = { htop: "Interaktiver Prozessbetrachter", fastfetch: "Zeigt Systemdaten samt Logo", tmux: "Terminal-Multiplexer", vim: "Der Editor vim", git: "Versionsverwaltung",
    tldr: "Kurze Beispiele zu Befehlen", vlc: "Medienspieler", gimp: "Bildbearbeitung", cowsay: "Eine Kuh, die spricht", nginx: "Webserver" };
  var PROGRAMME = {
    htop: function (S) { return B.top(S); },
    cowsay: function (S, a) { var t = a.join(" ") || "Muh", l = new Array(t.length + 3).join("-"); return gut(" " + l + "\n< " + t + " >\n " + l + "\n        \\   ^__^\n         \\  (oo)\\_______\n            (__)\\       )\\/\\\n                ||----w |\n                ||     ||"); },
    fastfetch: function () { return gut("        _____          lerner@fedora\n       /   __)\\        -------------\n       |  /  \\ \\       OS: Fedora Linux 44 (Workstation Edition)\n    ___|  |__/ /       Kernel: Linux 7.2.9-200.fc44.x86_64\n   / (_    _)_/        Shell: bash\n  / /  |  |            DE: GNOME (Wayland)\n  \\ \\__/  |            Terminal: Ptyxis\n   \\(_____/            Pakete: 2104 (rpm), 23 (flatpak)"); }
  };
  B.dnf = B.dnf5 = function (S, a) {
    var u = a[0], rest = a.slice(1).filter(function (x) { return x[0] !== "-"; }), aus = [], f = [];
    if (!u || u === "help" || u === "-h") return gut(hilfe("dnf") || "Aufruf: dnf UNTERBEFEHL [PAKET]");
    if (u === "search" || u === "se") {
      if (!rest.length) return schlecht("Fehlendes Stichwort. Zum Beispiel: dnf search htop");
      aus = Object.keys(QUELLE).filter(function (p) { return (p + " " + QUELLE[p]).toLowerCase().indexOf(rest[0].toLowerCase()) >= 0; });
      return gut("Paketquellen geladen.\n" + (aus.length ? "Passende Pakete:\n" + aus.map(function (p) { return " " + links(p + ".x86_64", 20) + QUELLE[p]; }).join("\n") : "Keine Treffer gefunden."));
    }
    if (u === "info") return QUELLE[rest[0]] ? gut("Name         : " + rest[0] + "\nArchitektur  : x86_64\nPaketquelle  : " + (S.pakete[rest[0]] ? "@System (installiert)" : "fedora") + "\nBeschreibung : " + QUELLE[rest[0]]) : schlecht("Keine passenden Pakete zum Auflisten.");
    if (u === "list") return gut("Installierte Pakete:\n" + ["bash", "coreutils", "dnf5", "kernel", "systemd"].concat(Object.keys(S.pakete)).sort().map(function (p) { return " " + p + ".x86_64"; }).join("\n"));
    if (u === "history") return gut("ID Befehlszeile          Datum und Zeit      Aktion\n 2 dnf upgrade           2026-12-04 18:20    Upgrade\n 1 (Installation)        2026-11-02 10:05    Install");
    if (["install", "in", "remove", "rm", "erase", "upgrade", "update", "up", "autoremove"].indexOf(u) < 0) return schlecht("Unbekannter Unterbefehl „" + u + "“. (Das Übungsterminal kennt: search, info, install, remove, upgrade, list, history.)");
    if (!S.root) return schlecht("Der angeforderte Vorgang erfordert Superuser-Privilegien. Bitte melden Sie sich als Benutzer mit erhöhten Rechten an.\n(Also: sudo davor.)");
    if (u === "upgrade" || u === "update" || u === "up") {
      if (S.aktuell) return gut("Paketquellen geladen.\nNichts zu tun.");
      S.aktuell = true; return gut("Paketquellen geladen.\nAktualisieren:\n kernel        7.2.9-200.fc44  →  7.2.11-200.fc44\n mesa-dri-drivers\n firefox\n\n[3/3] Pakete werden aktualisiert   100 %\nFertig!\n(Ein neuer Kernel wirkt erst nach dem Neustart.)");
    }
    if (u === "autoremove") return gut("Nichts zu tun.");
    if (!rest.length) return schlecht("Fehlender Paketname.");
    rest.forEach(function (p) {
      if (u === "install" || u === "in") {
        if (!QUELLE[p]) { f.push("Keine Übereinstimmung für Argument: " + p + "\n(Die Paketquelle des Übungsterminals ist klein: " + Object.keys(QUELLE).join(", ") + ")"); return; }
        if (S.pakete[p]) { aus.push("Paket „" + p + "“ ist bereits installiert.\nNichts zu tun."); return; }
        S.pakete[p] = 1; S.fs.k.usr.k.bin.k[p] = datei("", { x: true, gr: 250000 });
        aus.push("Paketquellen geladen.\nInstallieren:\n " + links(p, 12) + "x86_64   fedora\n\n[1/1] " + p + " wird installiert   100 %\nFertig!");
      } else {
        if (!S.pakete[p]) { f.push("Keine Pakete zum Entfernen für Argument: " + p); return; }
        delete S.pakete[p]; delete S.fs.k.usr.k.bin.k[p]; aus.push("Entfernen:\n " + p + "\n\n[1/1] " + p + " wird entfernt   100 %\nFertig!");
      }
    });
    return { a: aus.join("\n"), f: f.join("\n"), c: f.length ? 1 : 0 };
  };
  B.flatpak = function (S, a) { return gut(a[0] === "list" ? "Name      Anwendungskennung       Version\nFirefox   org.mozilla.firefox     146.0" : a[0] === "update" ? "Suche nach Aktualisierungen …\nNichts zu tun." : "(Das Übungsterminal kennt von flatpak nur list und update.)"); };
  B.rpm = function (S, a) { var p = a[a.length - 1]; if (/q/.test(a[0] || "") && (S.pakete[p] || ["bash", "kernel", "systemd"].indexOf(p) >= 0)) return gut(p + (p === "kernel" ? "-7.2.9-200.fc44.x86_64" : "-1.0-1.fc44.x86_64")); return schlecht(/q/.test(a[0] || "") ? "Das Paket " + p + " ist nicht installiert" : "(Das Übungsterminal kennt von rpm nur rpm -q PAKET.)"); };

  // ---------- Dienste, Prozesse, Netz ----------
  B.systemctl = function (S, a) {
    var o = a.filter(function (x) { return x[0] !== "-"; }), u = o[0], name = (o[1] || "").replace(/\.service$/, ""), d = S.dienste[name], namen = Object.keys(S.dienste), blockiert;
    function zustand(x) { return x.aktiv ? "active (running)" : x.kaputt ? "failed (Result: exit-code)" : "inactive (dead)"; }
    if (a.indexOf("--failed") >= 0) { namen = namen.filter(function (n) { return S.dienste[n].kaputt; }); return gut(namen.length ? "  UNIT            LOAD   ACTIVE SUB    DESCRIPTION\n" + namen.map(function (n) { return "× " + links(n + ".service", 16) + "loaded failed failed " + S.dienste[n].text; }).join("\n") : "0 loaded units listed."); }
    if (!u) return gut("  UNIT               ACTIVE   DESCRIPTION\n" + namen.map(function (n) { var x = S.dienste[n]; return "  " + links(n + ".service", 19) + links(x.aktiv ? "active" : x.kaputt ? "failed" : "inactive", 9) + x.text; }).join("\n"));
    if (u === "reboot" || u === "poweroff" || u === "suspend") return gut("(Das Übungsterminal bleibt an. Im echten Terminal würde der Rechner jetzt " + (u === "reboot" ? "neu starten" : u === "poweroff" ? "herunterfahren" : "schlafen gehen") + ".)");
    if (u === "list-timers") return gut("NEXT                        LEFT     UNIT\nSa 2026-12-12 00:00:00 CET  14h      logrotate.timer\nSa 2026-12-12 06:12:00 CET  20h      dnf-makecache.timer");
    if (["status", "start", "stop", "restart", "enable", "disable", "is-active", "is-enabled"].indexOf(u) < 0) return schlecht("Unknown command verb '" + u + "'.");
    if (!name) return schlecht("Too few arguments.");
    if (!d) return schlecht("Unit " + name + ".service could not be found.", 4);
    if (u === "status") return { a: (d.aktiv ? "● " : d.kaputt ? "× " : "○ ") + name + ".service - " + d.text + "\n     Loaded: loaded (/usr/lib/systemd/system/" + name + ".service; " + (d.an ? "enabled" : "disabled") + "; preset: disabled)\n     Active: " + zustand(d) + (d.log.length ? "\n\n" + d.log.slice(-3).join("\n") : ""), f: "", c: d.aktiv ? 0 : 3 };
    if (u === "is-active") return { a: d.aktiv ? "active" : d.kaputt ? "failed" : "inactive", f: "", c: d.aktiv ? 0 : 3 };
    if (u === "is-enabled") return { a: d.an ? "enabled" : "disabled", f: "", c: d.an ? 0 : 1 };
    if (!S.root) return schlecht("Failed to " + u + " " + name + ".service: Access denied\n(Dienste ändern darf nur der Verwalter: sudo davor.)");
    if (u === "enable" || u === "disable") {
      d.an = u === "enable";
      var meldung = d.an ? "Created symlink '/etc/systemd/system/multi-user.target.wants/" + name + ".service' → '/usr/lib/systemd/system/" + name + ".service'." : "Removed '/etc/systemd/system/multi-user.target.wants/" + name + ".service'.";
      if (a.indexOf("--now") < 0) return gut(meldung);
      var r = B.systemctl(S, [d.an ? "start" : "stop", name]); r.a = meldung + (r.a ? "\n" + r.a : ""); return r;
    }
    S.prozesse = S.prozesse.filter(function (p) { return p.n !== name; });
    if (u === "stop") { d.aktiv = false; d.kaputt = false; d.log.push("Dez 11 09:33:10 fedora systemd[1]: Stopped " + name + ".service - " + d.text + "."); return gut(); }
    blockiert = d.port && S.prozesse.some(function (p) { return p.port === d.port; });
    if (blockiert) { d.aktiv = false; d.kaputt = true; d.log.push("Dez 11 09:33:12 fedora systemd[1]: Failed to start " + name + ".service - " + d.text + "."); return schlecht("Job for " + name + ".service failed because the control process exited with error code.\nSee \"systemctl status " + name + ".service\" and \"journalctl -xeu " + name + ".service\" for details."); }
    d.aktiv = true; d.kaputt = false; d.log.push("Dez 11 09:33:12 fedora systemd[1]: Started " + name + ".service - " + d.text + ".");
    S.prozesse.push({ pid: 4300 + S.prozesse.length, b: "root", cpu: 0.0, mem: 0.2, n: name, port: d.port });
    return gut();
  };
  B.journalctl = function (S, a) {
    var u = null, i, m, alle, s = a.join(" ");
    for (i = 0; i < a.length; i++) { if (a[i] === "--unit" || /^-[a-z]*u$/.test(a[i])) u = a[++i]; else if ((m = /^--unit=(.+)$/.exec(a[i]))) u = m[1]; }
    if (u) { u = u.replace(/\.service$/, ""); return gut(S.dienste[u] && S.dienste[u].log.length ? S.dienste[u].log.join("\n") : "-- No entries --"); }
    alle = ["Dez 11 08:58:40 fedora kernel: Linux version 7.2.9-200.fc44.x86_64", "Dez 11 08:58:41 fedora kernel: Command line: BOOT_IMAGE=(hd0,gpt2)/vmlinuz-7.2.9-200.fc44.x86_64 ro rhgb quiet", "Dez 11 08:58:42 fedora systemd[1]: Starting systemd-journald.service - Journal Service..."];
    if (!/-k\b/.test(s)) { Object.keys(S.dienste).forEach(function (n) { alle = alle.concat(S.dienste[n].log); }); alle.push("Dez 11 08:58:46 fedora systemd[1]: Reached target graphical.target - Graphical Interface."); alle.sort(); }
    if (/-p\s*(err|3)\b/.test(s)) alle = alle.filter(function (z) { return /fail|emerg|error/i.test(z); });
    if (/-[a-z]*f\b/.test(s)) alle.push("(journalctl -f wartet im echten Terminal jetzt auf neue Meldungen. Ende mit Strg+C.)");
    return gut(alle.join("\n") || "-- No entries --");
  };
  B.ps = function (S, a) {
    if (!/[aAe]/.test(a.join("").replace(/-/g, ""))) return gut("    PID TTY          TIME CMD\n   3077 pts/0    00:00:00 bash\n   3312 pts/0    00:00:00 ps");
    return gut("USER         PID %CPU %MEM COMMAND\n" + S.prozesse.map(function (p) { return links(p.b, 9) + rechts(p.pid, 7) + rechts(p.cpu.toFixed(1), 5) + rechts(p.mem.toFixed(1), 5) + " " + p.n; }).join("\n"));
  };
  B.top = function (S) {
    var l = S.prozesse.slice().sort(function (x, y) { return y.cpu - x.cpu; });
    return gut("top - 09:31:07 up 32 min,  1 user,  load average: " + (l[0].cpu > 50 ? "1,92, 1,10, 0,61" : "0,08, 0,11, 0,09") + "\nTasks: " + (S.prozesse.length + 240) + " gesamt\n\n    PID USER      %CPU %MEM COMMAND\n" +
      l.map(function (p) { return rechts(p.pid, 7) + " " + links(p.b, 9) + rechts(p.cpu.toFixed(1).replace(".", ","), 5) + rechts(p.mem.toFixed(1).replace(".", ","), 5) + " " + p.n; }).join("\n") + "\n(Im echten Terminal läuft die Anzeige weiter. Ende mit q.)");
  };
  function beende(S, p, hart) { if (p.zaeh && !hart) return; S.prozesse.splice(S.prozesse.indexOf(p), 1); if (S.dienste[p.n]) S.dienste[p.n].aktiv = false; }
  B.kill = function (S, a) {
    var hart = false, pids = [], f = [], i;
    for (i = 0; i < a.length; i++) { if (a[i] === "-s") { if (/^(9|KILL|SIGKILL)$/.test(a[++i])) hart = true; } else if (/^-(9|KILL|SIGKILL)$/.test(a[i])) hart = true; else if (a[i][0] !== "-") pids.push(a[i]); }
    if (!pids.length) return schlecht("kill: Aufruf: kill [-9] PID");
    pids.forEach(function (x) {
      var p = S.prozess(+x);
      if (!/^\d+$/.test(x)) { f.push("bash: kill: " + x + ": Argumente müssen Prozess- oder Job-IDs sein"); return; }
      if (!p) { f.push("bash: kill: (" + x + ") - Kein passender Prozess gefunden"); return; }
      if (p.b !== "lerner" && !S.root) { f.push("bash: kill: (" + x + ") - Vorgang nicht zulässig"); return; }
      if (p.pid === 1 || p.n === "bash" || p.n === "gnome-shell" || p.n === "ptyxis") { f.push("(Diesen Prozess lässt das Übungsterminal leben; ohne ihn gäbe es kein Terminal mehr.)"); return; }
      beende(S, p, hart);
    });
    return { a: "", f: f.join("\n"), c: f.length ? 1 : 0 };
  };
  B.killall = B.pkill = function (S, a) {
    var hart = a.some(function (x) { return /^-(9|KILL|SIGKILL)$/.test(x); }), name = a.filter(function (x) { return x[0] !== "-"; })[0], l;
    if (!name) return schlecht("killall: Aufruf: killall [-9] NAME");
    l = S.prozesse.filter(function (p) { return p.n === name; });
    if (!l.length) return schlecht(name + ": Kein Prozess gefunden");
    if (l.some(function (p) { return p.b !== "lerner"; }) && !S.root) return schlecht(name + "(" + l[0].pid + "): Vorgang nicht zulässig");
    l.forEach(function (p) { beende(S, p, hart); }); return gut();
  };
  B.pgrep = function (S, a) { var name = a.filter(function (x) { return x[0] !== "-"; })[0] || "", l = S.prozesse.filter(function (p) { return p.n.indexOf(name) >= 0; }); return { a: l.map(function (p) { return p.pid + (a.indexOf("-a") >= 0 || a.indexOf("-l") >= 0 ? " " + p.n : ""); }).join("\n"), f: "", c: l.length ? 0 : 1 }; };
  B.ss = function (S) {
    return gut("Netid State  Local Address:Port  Process\n" + S.prozesse.filter(function (p) { return p.port; }).map(function (p) { return "tcp   LISTEN 0.0.0.0:" + links(p.port, 12) + (S.root || p.b === "lerner" ? "users:((\"" + p.n + "\",pid=" + p.pid + ",fd=6))" : ""); }).join("\n"));
  };
  B.df = function (S) {
    var belegt = S.basis + groesse(S.fs.k.home), ganz = 100 * GIB, p = Math.round(belegt / ganz * 100);
    return gut("Dateisystem     Größe Benutzt Verf. Verw% Eingehängt auf\n/dev/nvme0n1p3   100G" + rechts(lesbar(belegt), 8) + rechts(lesbar(ganz - belegt), 6) + rechts(p + "%", 6) + " /\n/dev/nvme0n1p2   974M    412M  495M   46% /boot\ntmpfs             16G    2,1M   16G    1% /tmp");
  };
  B.du = function (S, a) {
    var o = schalter(a), ziele = o.r.length ? o.r : ["."], f = [], aus = [];
    ziele.forEach(function (z) { var n = S.gibt(z); if (!n) { f.push("du: Zugriff auf '" + z + "' nicht möglich: " + NF); return; } var g = groesse(n); aus.push((/h/.test(o.s) ? lesbar(g) : String(Math.ceil(g / 1024))) + "\t" + z); });
    return { a: aus.join("\n"), f: f.join("\n"), c: f.length ? 1 : 0 };
  };
  B.free = function () { return gut("              gesamt      benutzt        frei      gemeinsam  Puffer/Cache   verfügbar\nSpeicher:       31Gi       6,2Gi        14Gi       412Mi        11Gi        24Gi\nAuslagerung:   8,0Gi          0B       8,0Gi"); };
  B.lsblk = function () { return gut("NAME        MAJ:MIN RM   SIZE RO TYPE MOUNTPOINTS\nzram0       252:0    0     8G  0 disk [SWAP]\nnvme0n1     259:0    0 101,6G  0 disk\n├─nvme0n1p1 259:1    0   600M  0 part /boot/efi\n├─nvme0n1p2 259:2    0     1G  0 part /boot\n└─nvme0n1p3 259:3    0   100G  0 part /home\n                                      /"); };
  B.ip = function (S, a) {
    if (/^r/.test(a[0] || "")) return gut("default via 192.168.1.1 dev enp5s0 proto dhcp src 192.168.1.23 metric 100\n192.168.1.0/24 dev enp5s0 proto kernel scope link src 192.168.1.23 metric 100");
    return gut("1: lo: <LOOPBACK,UP,LOWER_UP> mtu 65536\n    inet 127.0.0.1/8 scope host lo\n2: enp5s0: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500\n    inet 192.168.1.23/24 brd 192.168.1.255 scope global dynamic enp5s0");
  };
  B.ping = function (S, a) {
    var ziel = a.filter(function (x) { return x[0] !== "-" && !/^\d+$/.test(x); })[0], m = /-c\s*(\d+)/.exec(a.join(" ")), n = Math.min(m ? +m[1] : 4, 8), aus = [], i;
    if (!ziel) return schlecht("ping: Aufruf: ping [-c ANZAHL] ZIEL");
    for (i = 1; i <= n; i++) aus.push("64 Bytes von " + ziel + ": icmp_seq=" + i + " ttl=64 Zeit=0," + (3 + i * 2) % 9 + "4 ms");
    return gut("PING " + ziel + " 56(84) Datenbytes.\n" + aus.join("\n") + "\n\n--- " + ziel + " ping-Statistik ---\n" + n + " Pakete übertragen, " + n + " empfangen, 0% Paketverlust" + (m ? "" : "\n(Ohne -c läuft ping im echten Terminal endlos. Ende mit Strg+C.)"));
  };
  B.hostnamectl = function () { return gut(" Static hostname: fedora\n       Icon name: computer-desktop\nOperating System: Fedora Linux 44 (Workstation Edition)\n          Kernel: Linux 7.2.9-200.fc44.x86_64\n    Architecture: x86-64"); };
  B.getenforce = function () { return gut("Enforcing"); };

  // ---------- Zeile zerlegen und ausführen ----------
  function zerlege(z) {
    var aus = [], i = 0, n = z.length, akt = null, c, j;
    function wort() { if (!akt) akt = { w: "", fest: false }; return akt; }
    function ende() { if (akt) { aus.push(akt); akt = null; } }
    while (i < n) {
      c = z[i];
      if (c === " " || c === "\t") { ende(); i++; }
      else if (c === "'" || c === '"') { j = z.indexOf(c, i + 1); if (j < 0) j = n; wort().w += z.slice(i + 1, j); akt.fest = true; i = j + 1; }
      else if (c === "\\" && i + 1 < n) { wort().w += z[i + 1]; akt.fest = true; i += 2; }
      else if (c === "&" && z[i + 1] === "&") { ende(); aus.push({ op: "&&" }); i += 2; }
      else if (c === "|" || c === ";") { ende(); aus.push({ op: c }); i++; }
      else if (c === ">") { ende(); if (z[i + 1] === ">") { aus.push({ op: ">>" }); i += 2; } else { aus.push({ op: ">" }); i++; } }
      else { wort().w += c; i++; }
    }
    ende(); return aus;
  }
  P.platzhalter = function (m) {
    if (m.fest || !/[*?]/.test(m.w)) return [m.w];
    var i = m.w.lastIndexOf("/"), wo = i >= 0 ? m.w.slice(0, i + 1) : "", mu = m.w.slice(i + 1), k = this.gibt(wo || "."), re, t;
    if (!k || k.t !== "d") return [m.w];
    re = muster(mu); t = Object.keys(k.k).filter(function (n) { return re.test(n) && (n[0] !== "." || mu[0] === "."); }).sort(vergleich);
    return t.length ? t.map(function (n) { return wo + n; }) : [m.w];
  };
  P.schreibe = function (um, text) {
    if (!um.ziel) return "bash: Syntaxfehler beim unerwarteten Symbol „newline“";
    var n = this.gibt(um.ziel), e = this.eltern(um.ziel), neu = text ? text + "\n" : "";
    if (n && n.t === "d") return "bash: " + um.ziel + ": Ist ein Verzeichnis";
    if (!e.o || e.o.t !== "d") return "bash: " + um.ziel + ": " + NF;
    if (!this.darf(um.ziel)) return "bash: " + um.ziel + ": " + KB;
    if (n && um.op === ">>") n.c += neu; else if (n) n.c = neu; else e.o.k[e.n] = datei(neu);
    return "";
  };
  P.starte = function (name) {
    var n = this.gibt(name);
    if (!n) return schlecht("bash: " + name + ": " + NF, 127);
    if (n.t === "d") return schlecht("bash: " + name + ": Ist ein Verzeichnis", 126);
    if (!n.x) return schlecht("bash: " + name + ": " + KB, 126);
    return gut(n.lauf != null ? n.lauf : "(Die Datei ist ausführbar, enthält aber kein Programm, das das Übungsterminal kennt.)");
  };
  P.befehl = function (name, a, ein) {
    var r, h, k, vor = "";
    if (name === "sudo") {
      a = a.filter(function (x, i) { return !(i === 0 && /^-[a-zA-Z]$/.test(x) && x !== "-i" && x !== "-s"); });
      if (!a.length) return schlecht("Aufruf: sudo BEFEHL");
      if (a[0] === "-i" || a[0] === "-s" || a[0] === "su") return gut("(Eine dauerhafte Verwalter-Shell gibt es im Übungsterminal nicht. Schreib sudo vor den einzelnen Befehl.)");
      if (a[0] === "cd") return schlecht("sudo: cd: Befehl nicht gefunden\n(cd ist in die Shell eingebaut und kein eigenes Programm; mit sudo geht es deshalb nicht.)");
      if (this.sudoNeu) { this.sudoNeu = false; vor = "[sudo] Passwort für lerner: (im Übungsterminal ohne Passwort)\n"; }
      this.root = true; r = this.befehl(a[0], a.slice(1), ein); this.root = false;
      if (vor) { if (r.a || !r.f) r.a = vor + r.a; else r.f = vor + r.f; r.a = r.a.replace(/\n$/, ""); }
      return r;
    }
    if (name.indexOf("/") >= 0) return this.starte(name);
    if (a.indexOf("--help") >= 0 && name !== "echo") { h = hilfe(name); if (h) return gut(h); }
    if (B[name]) return B[name](this, a, ein);
    if (this.pakete[name]) return PROGRAMME[name] ? PROGRAMME[name](this, a) : gut("(" + name + " ist installiert und würde jetzt starten. Das Übungsterminal zeigt nur diesen Hinweis.)");
    if (QUELLE[name]) return schlecht("bash: " + name + ": Befehl nicht gefunden …\n(Das Paket gibt es in den Paketquellen: sudo dnf install " + name + ")", 127);
    k = bekannt(name);
    if (k) return gut("(Das Übungsterminal kennt „" + name + "“ nur dem Namen nach: " + k.kurz + ". Zum Ausprobieren ins echte Terminal.)");
    return schlecht("bash: " + name + ": Befehl nicht gefunden …", 127);
  };
  P.kette = function (marken) {
    var S = this, stufen = [[]], ein = null, meld = [], letzte = "", leeren = false, i, j, w, um, r, a, fehler;
    marken.forEach(function (m) { if (m.op === "|") stufen.push([]); else stufen[stufen.length - 1].push(m); });
    for (i = 0; i < stufen.length; i++) {
      w = []; um = null;
      for (j = 0; j < stufen[i].length; j++) { if (stufen[i][j].op) { um = { op: stufen[i][j].op, ziel: stufen[i][j + 1] && !stufen[i][j + 1].op ? stufen[i][j + 1].w : null }; j++; } else w = w.concat(S.platzhalter(stufen[i][j])); }
      if (!w.length) { S.code = 2; return { text: "bash: Syntaxfehler beim unerwarteten Symbol „" + (stufen.length > 1 ? "|" : "newline") + "“" }; }
      S.inRohr = i < stufen.length - 1 || !!um;
      r = S.befehl(w[0], w.slice(1), ein);
      S.inRohr = false;
      if (r.leeren) leeren = true;
      if (r.f) meld.push(r.f);
      a = r.a || "";
      if (um) { fehler = S.schreibe(um, ohneMarken(a)); if (fehler) { meld.push(fehler); r.c = 1; } a = ""; }
      ein = ohneMarken(a); letzte = a; S.code = r.c || 0;
    }
    if (letzte) meld.push(letzte);
    return { text: meld.join("\n"), leeren: leeren };
  };
  P.ausfuehren = function (roh) {
    var S = this, zeile = String(roh).trim(), erg = { aus: "", bunt: "", leeren: false, code: 0 }, vor = "", teile = [], gruppen = [[]], verkn = [], g, r, text;
    if (!zeile) return erg;
    if (zeile.indexOf("!!") >= 0) {
      if (!S.verlauf.length) { erg.aus = erg.bunt = "bash: !!: Ereignis nicht gefunden"; erg.code = 1; return erg; }
      zeile = zeile.replace(/!!/g, S.verlauf[S.verlauf.length - 1]); vor = zeile;
    }
    S.verlauf.push(zeile);
    text = zeile.replace(/\$\?/g, String(S.code)).replace(/\$\{?(HOME|USER|PATH|PWD|SHELL|HOSTNAME)\}?/g, function (m, n) { return { HOME: HEIM, USER: "lerner", PATH: "/home/lerner/.local/bin:/usr/local/bin:/usr/bin", PWD: S.cwd, SHELL: "/bin/bash", HOSTNAME: "fedora" }[n]; });
    zerlege(text).forEach(function (m) { if (m.op === "&&" || m.op === ";") { verkn.push(m.op); gruppen.push([]); } else gruppen[gruppen.length - 1].push(m); });
    if (vor) teile.push(vor);
    for (g = 0; g < gruppen.length; g++) {
      if (g > 0 && verkn[g - 1] === "&&" && S.code !== 0) break;
      if (!gruppen[g].length) continue;
      r = S.kette(gruppen[g]);
      if (r.leeren) { erg.leeren = true; teile = []; } else if (r.text) teile.push(r.text);
    }
    erg.bunt = teile.join("\n"); erg.aus = ohneMarken(erg.bunt); erg.code = S.code; return erg;
  };
  P.vervollstaendigen = function (zeile) {
    var S = this, m = /[^\s|;&>]*$/.exec(zeile), wort = m[0], vorn = zeile.slice(0, zeile.length - wort.length), basis = "", kand, i, anfang, k, gem;
    if ((!/\S/.test(vorn) || /[|;&]\s*$/.test(vorn) || /(^|[|;&]\s*)sudo\s+$/.test(vorn)) && wort.indexOf("/") < 0 && wort[0] !== ".") {
      kand = Object.keys(B).concat(Object.keys(S.pakete)).filter(function (n) { return n.indexOf(wort) === 0 && n !== "dnf5" && n !== "apt-get"; }).sort().map(function (n) { return n + " "; });
      if (!wort) kand = [];
    } else {
      i = wort.lastIndexOf("/"); basis = i >= 0 ? wort.slice(0, i + 1) : ""; anfang = wort.slice(i + 1); k = S.gibt(basis || ".");
      kand = k && k.t === "d" ? Object.keys(k.k).filter(function (n) { return n.indexOf(anfang) === 0 && (anfang[0] === "." || n[0] !== "."); }).sort(vergleich).map(function (n) { return n + (k.k[n].t === "d" ? "/" : " "); }) : [];
    }
    if (!kand.length) return { zeile: zeile, liste: [] };
    if (kand.length === 1) return { zeile: vorn + basis + kand[0], liste: [] };
    gem = kand[0].trim();
    kand.forEach(function (x) { x = x.trim(); var n = 0; while (n < gem.length && n < x.length && gem[n] === x[n]) n++; gem = gem.slice(0, n); });
    return { zeile: vorn + basis + gem, liste: kand.map(function (x) { return x.trim(); }) };
  };

  return { Shell: Shell, datei: datei, ordner: ordner, GIB: GIB, MARKE_AUF: MA, MARKE_ZU: MZ, HEIM: HEIM, befehlsnamen: function () { return Object.keys(B); } };
})();
