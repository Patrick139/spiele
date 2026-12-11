// missionen.js — Aufgabenfolgen für das Übungsterminal (terminal.js).
// Aufbau einer Mission:
//   id       Kennung; nie ändern (daran hängt der Haken im Lernstand)
//   s        Stufe 1 bis 3, wie bei den Befehlen
//   n, kurz  Titel und ein Satz dazu
//   start    richtet die Übungswelt ein (optional); bekommt die frische Shell
//   schritte je Schritt:  t = Aufgabe,  tipp = Hinweis (optional),  l = Musterlösung (eine Zeile oder mehrere),
//            ok(S, z, aus) = erfüllt? (S = Shell, z = getippte Zeile, aus = ihre Ausgabe),  d = Erklärung danach
// tests/pruefe.mjs spielt jede Mission mit den Musterlösungen durch: Jeder Schritt muss damit aufgehen
// und darf nicht schon vorher erfüllt sein.
(function () {
  var H = "/home/lerner", T = LINUX_TERMINAL;
  function fort(S, p) { return !S.gibt(p); }

  LINUX.missionen = [
    { id: "erste", s: 1, n: "Erste Schritte", kurz: "Umsehen und bewegen: pwd, ls, cd, cat",
      schritte: [
        { t: "Wo bist du? Lass dir den aktuellen Ordner anzeigen.", tipp: "Der Befehl steht für „print working directory“.", l: "pwd",
          ok: function (S, z) { return z === "pwd"; },
          d: "/home/lerner ist dein Heimordner. Die Kurzschreibweise dafür ist die Tilde ~; sie steht auch vorne in der Eingabezeile." },
        { t: "Schau nach, was hier liegt.", tipp: "„list“, zwei Buchstaben.", l: "ls",
          ok: function (S, z) { return /^(ls|ll)\b/.test(z); },
          d: "Blau sind Ordner, der Rest sind Dateien." },
        { t: "Wechsle in den Ordner Dokumente. Tipp nur „cd Dok“ und drück dann die Tab-Taste.", l: "cd Dokumente",
          ok: function (S) { return S.cwd === H + "/Dokumente"; },
          d: "Tab ergänzt Namen. Das spart Tipparbeit und verhindert Tippfehler: die wichtigste Taste im Terminal." },
        { t: "Lies die Datei einkauf.txt.", tipp: "cat DATEINAME", l: "cat einkauf.txt",
          ok: function (S, z, aus) { return /^(cat|less|more|head|tail)\b/.test(z) && /Milch/.test(aus); },
          d: "cat gibt eine Datei einfach aus. Für lange Dateien nimmt man less." },
        { t: "Geh eine Ebene hinauf.", tipp: "Zwei Punkte stehen für den übergeordneten Ordner.", l: "cd ..",
          ok: function (S, z) { return S.cwd === H && /^cd\b/.test(z); },
          d: "Zwei Punkte meinen immer den übergeordneten Ordner, ein Punkt den aktuellen." },
        { t: "Wechsle nach /etc. Das ist ein voller Pfad: Er beginnt mit einem Schrägstrich.", l: "cd /etc",
          ok: function (S) { return S.cwd === "/etc"; },
          d: "In /etc liegen die Einstellungen des Systems." },
        { t: "Und jetzt mit dem kürzesten Befehl zurück nach Hause.", tipp: "cd ganz ohne Zusatz.", l: "cd",
          ok: function (S) { return S.cwd === H; },
          d: "cd allein führt von überall nach Hause. „cd -“ springt in den vorigen Ordner zurück." }
      ] },

    { id: "ordnung", s: 1, n: "Ordnung machen", kurz: "Anlegen, kopieren, umbenennen, löschen",
      schritte: [
        { t: "Leg einen Ordner namens Projekte an.", tipp: "mkdir NAME", l: "mkdir Projekte",
          ok: function (S) { return S.istOrdner(H + "/Projekte"); } },
        { t: "Leg darin eine leere Datei plan.txt an, ohne hinzuwechseln.", tipp: "touch ORDNER/DATEI", l: "touch Projekte/plan.txt",
          ok: function (S) { return !!S.gibt(H + "/Projekte/plan.txt"); },
          d: "Pfade ersparen das Hin- und Herwechseln." },
        { t: "Kopiere die Einkaufsliste (Dokumente/einkauf.txt) in den Ordner Projekte.", tipp: "cp QUELLE ZIEL", l: "cp Dokumente/einkauf.txt Projekte/",
          ok: function (S) { return !!S.gibt(H + "/Projekte/einkauf.txt") && !!S.gibt(H + "/Dokumente/einkauf.txt"); },
          d: "Das Original bleibt liegen. Mit mv wäre es umgezogen." },
        { t: "Benenne Projekte/plan.txt in fahrplan.txt um.", tipp: "Umbenennen heißt unter Linux verschieben: mv ALT NEU", l: "mv Projekte/plan.txt Projekte/fahrplan.txt",
          ok: function (S) { return !!S.gibt(H + "/Projekte/fahrplan.txt") && fort(S, H + "/Projekte/plan.txt"); } },
        { t: "In Downloads liegen zwei Dateien mit der Endung .tmp. Lösch beide mit einem einzigen Befehl.", tipp: "Der Stern steht für beliebig viele Zeichen: Downloads/*.tmp", l: "rm Downloads/*.tmp",
          ok: function (S) { return fort(S, H + "/Downloads/alt.tmp") && fort(S, H + "/Downloads/test.tmp") && !!S.gibt(H + "/Downloads/rechnung.pdf"); },
          d: "Kein Papierkorb, keine Rückfrage: Weg ist weg. Der Stern heißt Platzhalter." },
        { t: "Der Ordner Musik ist leer. Entferne ihn.", tipp: "rmdir NAME", l: "rmdir Musik",
          ok: function (S) { return fort(S, H + "/Musik"); },
          d: "rmdir löscht nur leere Ordner und ist damit die vorsichtige Wahl. Für volle Ordner braucht es rm -r." }
      ] },

    { id: "versteckt", s: 1, n: "Versteckt", kurz: "Versteckte Dateien, lange Liste, Verlauf",
      schritte: [
        { t: "In deinem Heimordner liegt etwas, das ls nicht zeigt. Lass dir auch die versteckten Dateien anzeigen.", tipp: "ls mit dem Schalter -a", l: "ls -a",
          ok: function (S, z, aus) { return /^(ls|ll)\b/.test(z) && /\.geheim/.test(aus); },
          d: "Alles, was mit einem Punkt beginnt, ist versteckt. Meist sind das Einstellungen." },
        { t: "Lies die Datei .geheim.", l: "cat .geheim",
          ok: function (S, z, aus) { return /Pinguin/.test(aus); } },
        { t: "Zeig die lange Liste samt versteckter Dateien.", tipp: "Schalter lassen sich zusammenziehen: -l und -a wird zu -la.", l: "ls -la",
          ok: function (S, z, aus) { return /^(ls|ll)\b/.test(z) && /rw-/.test(aus) && /\.bashrc/.test(aus); },
          d: "Vorne stehen die Rechte: d heißt Ordner, dann je drei Zeichen rwx für Besitzer, Gruppe und alle anderen." },
        { t: "Schau dir an, was in .bashrc steht. Das ist die Einstellungsdatei deiner Shell.", l: "cat .bashrc",
          ok: function (S, z, aus) { return /alias/.test(aus) && !/^(ls|ll)\b/.test(z); },
          d: "Daher kommt die Abkürzung ll." },
        { t: "Lass dir anzeigen, was du bisher getippt hast.", l: "history",
          ok: function (S, z) { return /^history\b/.test(z); },
          d: "Im echten Terminal blättert Pfeil hoch zurück, Strg+R sucht im Verlauf." },
        { t: "Räum das Fenster leer.", tipp: "clear, oder die Tasten Strg+L", l: "clear",
          ok: function (S, z) { return z === "clear"; } }
      ] },

    { id: "software", s: 1, n: "Software holen", kurz: "dnf, sudo und die Hilfe",
      schritte: [
        { t: "Du willst das Programm htop. Such es zuerst in den Paketquellen.", tipp: "dnf search STICHWORT", l: "dnf search htop",
          ok: function (S, z) { return /^(sudo )?dnf (search|se) htop/.test(z); } },
        { t: "Installiere es, und zwar absichtlich ohne sudo.", l: "dnf install htop",
          ok: function (S, z) { return /^dnf (install|in) htop/.test(z); },
          d: "Suchen darf jeder, installieren nur der Verwalter." },
        { t: "Jetzt richtig, mit Verwalterrechten.", l: "sudo dnf install htop",
          ok: function (S) { return !!S.pakete.htop; },
          d: "Im echten Terminal fragt sudo jetzt nach deinem Passwort (ohne Sternchen), und dnf will ein j zur Bestätigung." },
        { t: "Prüf, wo das neue Programm liegt.", tipp: "which PROGRAMM", l: "which htop",
          ok: function (S, z) { return /^(which|type|command -v|whereis) htop/.test(z); } },
        { t: "Lies das Handbuch oder die Kurzhilfe zu dnf.", tipp: "man dnf oder dnf --help", l: "man dnf",
          ok: function (S, z) { return /^(man dnf|dnf --help|dnf -h|dnf help)\b/.test(z); } },
        { t: "Bring zum Schluss das ganze System auf den neuesten Stand.", l: "sudo dnf upgrade",
          ok: function (S) { return S.aktuell; },
          d: "Das ist der Befehl, den Fedora-Nutzer am häufigsten tippen. Flatpak-Programme brauchen zusätzlich „flatpak update“." }
      ] },

    { id: "suchen", s: 2, n: "Nadel im Heuhaufen", kurz: "grep, find, tail und die erste Pipe",
      schritte: [
        { t: "Steht Kaffee auf der Einkaufsliste (Dokumente/einkauf.txt)? Such die Zeile.", tipp: "grep WORT DATEI", l: "grep Kaffee Dokumente/einkauf.txt",
          ok: function (S, z, aus) { return /^grep\b/.test(z) && /Kaffee/.test(aus); } },
        { t: "Irgendwo in Dokumente hast du dir etwas zum WLAN-Passwort notiert. Durchsuch den ganzen Ordner nach „Passwort“.", tipp: "Der Schalter -r durchsucht einen Ordner samt Unterordnern.", l: "grep -r Passwort Dokumente",
          ok: function (S, z, aus) { return /^grep\b/.test(z) && /Router/.test(aus); },
          d: "Vorne steht, in welcher Datei der Treffer liegt." },
        { t: "Wo liegt die Rechnung? Suche ab dem aktuellen Ordner alle PDF-Dateien.", tipp: "find . -name \"*.pdf\"", l: "find . -name \"*.pdf\"",
          ok: function (S, z, aus) { return /^find\b/.test(z) && /rechnung\.pdf/.test(aus); } },
        { t: "Schau dir die letzten 3 Zeilen von /var/log/app.log an.", tipp: "tail -n ZAHL DATEI", l: "tail -n 3 /var/log/app.log",
          ok: function (S, z, aus) { return /^tail\b/.test(z) && /Sicherung abgeschlossen/.test(aus) && !/Dienst gestartet/.test(aus); } },
        { t: "Zeig aus derselben Datei nur die Zeilen mit FEHLER.", l: "grep FEHLER /var/log/app.log",
          ok: function (S, z, aus) { return /FEHLER/.test(aus) && !/INFO/.test(aus); } },
        { t: "Wie viele sind es? Leite die Ausgabe mit | an wc -l weiter.", tipp: "… | wc -l", l: "grep FEHLER /var/log/app.log | wc -l",
          ok: function (S, z, aus) { return /\|/.test(z) && aus.trim() === "3"; },
          d: "Das ist eine Pipe: Die Ausgabe links wird zur Eingabe rechts. Das geht mit jedem Befehl." }
      ] },

    { id: "skript", s: 2, n: "Das Skript will nicht", kurz: "Rechte lesen und ändern: ls -l, chmod",
      start: function (S) { S.lege(H + "/sicherung.sh", T.datei("#!/bin/bash\n# sichert den Ordner Dokumente\n", { lauf: "Sichere Dokumente … 3 Dateien\nSicherung fertig." })); },
      schritte: [
        { t: "In deinem Heimordner liegt das Skript sicherung.sh. Starte es mit ./sicherung.sh", l: "./sicherung.sh",
          ok: function (S, z) { return /^(\.\/|~\/|\/home\/lerner\/)sicherung\.sh/.test(z); },
          d: "„Keine Berechtigung“: nicht weil dir die Datei nicht gehört, sondern weil sie nicht als ausführbar markiert ist." },
        { t: "Sieh dir die Rechte der Datei an.", tipp: "ls -l DATEI", l: "ls -l sicherung.sh",
          ok: function (S, z, aus) { return /^(ls|ll)\b/.test(z) && /rw-r--r--.*sicherung/.test(aus); },
          d: "rw-r--r-- heißt: lesen und schreiben für dich, nur lesen für alle anderen. Ein x kommt nicht vor." },
        { t: "Mach die Datei ausführbar.", tipp: "chmod +x DATEI", l: "chmod +x sicherung.sh",
          ok: function (S) { return !!S.gibt(H + "/sicherung.sh") && !!S.gibt(H + "/sicherung.sh").x; } },
        { t: "Starte das Skript noch einmal.", l: "./sicherung.sh",
          ok: function (S, z, aus) { return /Sicherung fertig/.test(aus); },
          d: "Das ./ davor ist nötig, weil die Shell Programme nur in den PATH-Ordnern sucht und nicht im aktuellen Ordner." }
      ] },

    { id: "dienst", s: 2, n: "Der Dienst streikt", kurz: "systemctl, journalctl und ein belegter Port",
      start: function (S) {
        S.dienste.nginx = { text: "The nginx HTTP and reverse proxy server", aktiv: false, kaputt: true, an: false, port: 80, log: [
          "Dez 11 09:12:01 fedora systemd[1]: Starting nginx.service - The nginx HTTP and reverse proxy server...",
          "Dez 11 09:12:01 fedora nginx[4188]: nginx: [emerg] bind() to 0.0.0.0:80 failed (98: Address already in use)",
          "Dez 11 09:12:01 fedora systemd[1]: nginx.service: Control process exited, code=exited, status=1/FAILURE",
          "Dez 11 09:12:01 fedora systemd[1]: Failed to start nginx.service - The nginx HTTP and reverse proxy server."] };
        S.prozesse.push({ pid: 4242, b: "root", cpu: 0.1, mem: 0.3, n: "alt-server", port: 80 });
      },
      schritte: [
        { t: "Der Webserver nginx antwortet nicht. Sieh nach, in welchem Zustand der Dienst ist.", tipp: "systemctl status DIENST", l: "systemctl status nginx",
          ok: function (S, z) { return /^(sudo )?systemctl status nginx/.test(z); },
          d: "„failed“: Der Start ist gescheitert. Warum, steht im Journal." },
        { t: "Lies die Protokollmeldungen des Dienstes.", tipp: "journalctl -u DIENST", l: "journalctl -u nginx",
          ok: function (S, z, aus) { return /^(sudo )?journalctl\b/.test(z) && /Address already in use/.test(aus); },
          d: "„Address already in use“: Port 80 ist schon belegt. Irgendein anderes Programm sitzt darauf." },
        { t: "Finde heraus, wer auf Port 80 lauscht.", tipp: "sudo ss -tulpn listet alle lauschenden Ports samt Programm und PID. Ohne sudo fehlen die fremden Programme.", l: "sudo ss -tulpn",
          ok: function (S, z, aus) { return /\bss\b/.test(z) && /alt-server/.test(aus); },
          d: "alt-server mit der PID 4242 blockiert den Port." },
        { t: "Beende den Störenfried.", tipp: "kill PID – der Prozess gehört root, also mit sudo.", l: "sudo kill 4242",
          ok: function (S) { return !S.prozess(4242); } },
        { t: "Starte nginx.", tipp: "sudo systemctl start DIENST", l: "sudo systemctl start nginx",
          ok: function (S) { return S.dienste.nginx.aktiv; } },
        { t: "Prüf, ob er jetzt läuft.", l: "systemctl status nginx",
          ok: function (S, z, aus) { return /^(sudo )?systemctl (status|is-active) nginx/.test(z) && /^active$|active \(running\)/.test(aus); },
          d: "„active (running)“ – so soll es aussehen." },
        { t: "Sorg dafür, dass er künftig bei jedem Systemstart mitstartet.", tipp: "sudo systemctl enable DIENST", l: "sudo systemctl enable nginx",
          ok: function (S) { return S.dienste.nginx.an; },
          d: "start wirkt jetzt, enable beim nächsten Hochfahren. „enable --now“ erledigt beides in einem Zug." }
      ] },

    { id: "platte", s: 2, n: "Platte voll", kurz: "Platzfresser finden: df, du, ls -lh",
      start: function (S) { S.basis = 59 * T.GIB; S.lege(H + "/Downloads/film.mkv", T.datei("", { gr: 38 * T.GIB })); },
      schritte: [
        { t: "Fedora meldet knappen Speicherplatz. Sieh nach, wie voll die Laufwerke sind.", tipp: "df -h", l: "df -h",
          ok: function (S, z, aus) { return /^df\b/.test(z) && /97%/.test(aus); },
          d: "97 % auf / – das wird eng." },
        { t: "Finde den Platzfresser: Lass dir die Größe jedes Eintrags im Heimordner zeigen.", tipp: "du -sh * (der Stern steht für alle Einträge hier)", l: "du -sh *",
          ok: function (S, z, aus) { return /^du\b/.test(z) && /38G\s+Downloads/.test(aus); },
          d: "38 G in Downloads." },
        { t: "Sieh dir den Ordner Downloads mit lesbaren Größen an.", tipp: "ls -lh ORDNER", l: "ls -lh Downloads",
          ok: function (S, z, aus) { return /^(ls|ll)\b/.test(z) && /38G.*film\.mkv/.test(aus); } },
        { t: "Den Film hast du schon gesehen. Lösch ihn.", l: "rm Downloads/film.mkv",
          ok: function (S) { return fort(S, H + "/Downloads/film.mkv"); } },
        { t: "Kontrolle: Wie voll ist die Platte jetzt?", l: "df -h",
          ok: function (S, z, aus) { return /^df\b/.test(z) && /59%/.test(aus); },
          d: "Von 97 auf 59 %. So findet man Platzfresser auch im echten System." }
      ] },

    { id: "haenger", s: 2, n: "Der Hänger", kurz: "Prozesse finden und beenden: top, ps, kill",
      start: function (S) { S.prozesse.push({ pid: 5150, b: "lerner", cpu: 99.3, mem: 12.4, n: "firefox", zaeh: true }); },
      schritte: [
        { t: "Der Lüfter dreht hoch, alles ruckelt. Sieh nach, welcher Prozess die Rechenzeit frisst.", tipp: "top", l: "top",
          ok: function (S, z, aus) { return /^(top|htop|ps)\b/.test(z) && /firefox/.test(aus); },
          d: "firefox mit 99 % – im echten top verlässt man die Anzeige mit q." },
        { t: "Such gezielt die Zeile von firefox aus der Prozessliste.", tipp: "ps aux | grep firefox", l: "ps aux | grep firefox",
          ok: function (S, z, aus) { return (/\|\s*grep\b/.test(z) || /^pgrep\b/.test(z)) && /5150/.test(aus); },
          d: "Die zweite Spalte ist die Prozessnummer (PID): 5150." },
        { t: "Bitte den Prozess höflich, sich zu beenden.", tipp: "kill PID", l: "kill 5150",
          ok: function (S, z) { return /^(kill|killall|pkill)\b/.test(z) && !/-(9|KILL|SIGKILL)\b/.test(z) && /5150|firefox/.test(z); },
          d: "Keine Reaktion. Der Prozess hängt wirklich." },
        { t: "Dann eben unhöflich.", tipp: "kill -9 PID", l: "kill -9 5150",
          ok: function (S) { return !S.prozess(5150); },
          d: "kill -9 lässt dem Prozess keine Zeit zum Aufräumen. Deshalb kommt es erst als zweiter Schritt." }
      ] },

    { id: "rohre", s: 2, n: "Rohrpost", kurz: "Umleiten und verketten: >, >>, |",
      schritte: [
        { t: "Schreib die Liste deiner Bilder in die Datei liste.txt.", tipp: "ls Bilder > liste.txt", l: "ls Bilder > liste.txt",
          ok: function (S) { return /katze\.jpg/.test(S.inhalt(H + "/liste.txt")); } },
        { t: "Häng das Wort fertig ans Ende der Datei an.", tipp: "echo fertig >> liste.txt", l: "echo fertig >> liste.txt",
          ok: function (S) { var t = S.inhalt(H + "/liste.txt"); return /katze\.jpg/.test(t) && /fertig\s*$/.test(t); },
          d: "Ein einzelnes > hätte die Datei geleert und nur „fertig“ hineingeschrieben." },
        { t: "Kontrolliere den Inhalt.", l: "cat liste.txt",
          ok: function (S, z, aus) { return /^(cat|less|more|tail|head)\b/.test(z) && /fertig/.test(aus); } },
        { t: "Gib die Einkaufsliste (Dokumente/einkauf.txt) nach dem Alphabet sortiert aus.", tipp: "sort DATEI", l: "sort Dokumente/einkauf.txt",
          ok: function (S, z, aus) { return /\bsort\b/.test(z) && /^Brot/.test(aus); } },
        { t: "Wie viele Einträge liegen in /etc? Zähl mit einer Pipe.", tipp: "ls /etc | wc -l", l: "ls /etc | wc -l",
          ok: function (S, z, aus) { return /\|/.test(z) && aus.trim() === String(Object.keys(S.gibt("/etc").k).length); } },
        { t: "Such in deinem Verlauf alle Befehle, in denen liste vorkommt.", tipp: "history | grep WORT", l: "history | grep liste",
          ok: function (S, z, aus) { return /^history\s*\|\s*grep\b/.test(z) && /liste/.test(aus); },
          d: "Diese Kombination braucht man ständig: „Wie hatte ich das neulich getippt?“" }
      ] }
  ];
})();
