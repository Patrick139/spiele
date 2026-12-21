# Spielesammlung

Spiele und Lernprogramme für den Browser, ohne Werbung und ohne Server. Veröffentlicht über GitHub Pages; nach dem ersten Besuch läuft alles auch ohne Internet.

## Inhalt

| Ordner | Was |
|---|---|
| `index.html`, `style.css` | Startseite in drei Gruppen (Spiele, Lernen, Musik) mit „Zuletzt“ (die drei zuletzt geöffneten Kacheln) und Tetris |
| `js/` | Tetris: allein (klassisch oder mit Huhn, das Eier ins Feld legt) oder zu zweit im selben WLAN (Eier-Duell, Rübergeben, Einbauen; Grüße mit Emojis). Verbinden siehe unten |
| `spiele/snake`, `spiele/asteroids`, `spiele/schiessbude` | je ein Spiel in einer Datei |
| `spiele/panzer` | Panzer: Artilleriespiel nach dem Vorbild von „Scorched Earth“ (1991) – 2 bis 4 Panzer an einem Gerät, Mensch oder Computer (leicht, mittel, schwer), zerstörbares Gelände, Wind, fünf Waffen; nach jeder Runde Laden mit Waffen und Ausrüstung (Geld für Schaden, Abschüsse und Sieg), Gesamtsieger nach 3 bis 10 Runden. Eine Datei, Spielwerte oben im Skript |
| `spiele/dungeon` | „Der Zehnte“ (Dungeon), eine Datei je Baustein in `js/` |
| `spiele/gitarre` | Gitarre: Start (Lernweg in sieben Leveln mit Abzeichen: was sitzt schon, was kommt als Nächstes), Lieder und Übungen, Akkorde (Wechsel im Takt mit Schlagmuster, Minuten-Wechsel mit Bestwert, Erklärung, Nachschlagen), Technik (Haltung, Wechselschlag, Lagen, Tonleitern und Pentatonik auf dem Griffbrett, Powerchords, Übeplan), Lesen (Tabulatur, Noten, Griffbild und Zahlenreihe, Akkorde über dem Text, Schlag- und Zupfmuster), Klavier ↔ Gitarre (derselbe Ton auf beiden Instrumenten), einzeln üben (Griffbrett, Noten, Theorie); Stimmgerät über das Mikrofon (sagt je Saite, ob höher oder tiefer zu stimmen ist); auch mit echter Gitarre |
| `spiele/lernen` | Lernecke für Kinder mit dem Monster Mampfi: Wörter bauen (Buchstaben, Silben, Lücken, Lesen), Mampfi zählt (genau so viele füttern, Mengen, Zahlensteine, mehr oder weniger, ordnen; bis 100), Mampfi füttern (Rechengeschichten bis 30), Uhr, dazu Anlaute, Nachspuren, Rechnen. Für Sterne bekommt Mampfi Geschenke zum Anziehen. Darin auch `noten/` (Notenrally, siehe nächste Zeile), `koreanisch/` (Lernkarten, Gespräche, Übungen und Grammatik von A1 bis B1, eigene `LIESMICH.md`) und `linux/` (für Große, siehe übernächste Zeile) |
| `spiele/lernen/noten` | Klavier (Notenrally): Lernweg in sechs Leveln mit Abzeichen, Noten lesen und hören in drei Schwierigkeiten, Lieder zum Nachspielen mit der rechten Hand, der linken Hand oder beiden (die linke Hand vom leichten Satz über Basston, Quinten und Wechselbass bis zu Akkorden); die Klaviatur der Seite, die Computertastatur oder ein E-Piano am USB-Anschluss |
| `spiele/lernen/linux` | Linux im Terminal (Fedora): Befehle in drei Stufen (muss, sollte, kann man wissen) mit Beispielen, Aussprache und typischen Fehlern; Fragerunden (Befehl selbst tippen, Bedeutung wählen, Befehl wählen, Begriffe); Übungsterminal mit nachgebauter Shell, eigenem kleinen Dateisystem und zehn Missionen (Tab-Ergänzung, Verlauf, Pipes, sudo, dnf, systemctl); „Mitreden“ mit Begriffen, Redewendungen, Verzeichnisbaum, Tasten und dem Vergleich Fedora/Ubuntu |
| `spiele/liederbuch` | Liederbuch: jedes Lied als Notenblatt für Klavier (Melodie oder beide Hände) oder Gitarre (Tabulatur, Noten, Akkorde über dem Text), zum Anhören (auch langsamer, die Seite liest mit) und Drucken. Liedauswahl mit Suche (Umlaute und Satzzeichen egal), Genre (mit Zahlen) und Stufe als Knöpfe, Merkliste (Stern), „Neu“, Sortierung (Stufe, Titel, Genre, neueste, zuletzt geöffnet), zuletzt geöffneten Liedern und Haken für Lieder, die am Klavier oder auf der Gitarre schon gespielt sind; am Blatt voriges und nächstes Lied der Liste. Am PC stehen Liste und Blatt nebeneinander, am Handy sind es zwei Ansichten (die Zurück-Taste führt vom Blatt zur Liste). Erreichbar über die breite Kachel der Startseite, über „📖 Liederbuch“ oben in Klavier und Gitarre und über „📖 Notenblatt“ beim gewählten Lied |
| `spiele/lieder.js` | Liedersammlung in vier Stufen: Melodie, Akkorde, Text, die linke Hand (leichter Satz ohne Dreiklänge für rund vierzig Lieder; bei den Klavierstücken der Stufen 3 und 4 die ausgeschriebene Stimme des Originals; wo Akkorde stehen, wird alles Übrige aus ihnen berechnet), dazu Übungen für Gitarre und Klavier. Rund zwei Dutzend Rock-, Blues- und Gothic-Stücke fürs Klavier, fast alle mit ausgeschriebener linker Hand; dazu die gemeinsame Suche (`LIEDER.einfach`, `LIEDER.suchtext`) |
| `spiele/lernweg.js` | Lernweg mit Leveln, Aufgaben und Abzeichen; rechnet und zeichnet für Gitarre und Klavier, die Aufgaben selbst stehen in den beiden Seiten (`WEG`) |
| `spiele/notensatz.js` | zeichnet Noten, Tabulatur, Klaviersystem und Liedblatt; gemeinsam für Gitarre, Klavier und Liederbuch |
| `spiele/akkorde.js` | Gitarrengriffe mit Griffbild, Beschreibung in Worten und Schlagmustern |
| `sw.js`, `manifest.json` | Offline-Ablage und Installation als App |
| `zurueck.js` | Knopf „‹ Spiele“ in den Einzelspielen |
| `tests/`, `.github/workflows/` | Prüfungen; laufen bei jedem Pull Request von selbst (`tests/vermittler.mjs` ersetzt dabei die öffentlichen Vermittler) |

## Tetris zu zweit: Verbinden

Gespielt wird immer direkt zwischen den beiden Handys (WebRTC im selben WLAN oder Hotspot). Zum Verbinden tauschen die Handys einmal ihre Verbindungsdaten aus:

- **Mit Internet (Standard):** „Freund einladen“ zeigt eine vierstellige Nummer und einen QR-Code. Der Freund scannt den Code mit der Handy-Kamera oder tippt in Tetris auf „Mitspielen“ und gibt die Nummer ein. Die Daten laufen über zwei öffentliche MQTT-Vermittler (HiveMQ, Deutschland, und der Mosquitto-Testserver der Eclipse Foundation; `VERB.VERMITTLER` in `js/verbindung.js`), verschlüsselt mit einem Schlüssel aus der Nummer. Die Nummer ist kurz und damit kein Tresor; über die Vermittler gehen nur die Adressen im WLAN und der Spielername. Sobald die Handys verbunden sind, wird die Vermittlung geschlossen.
- **Ohne Internet:** „Kein Internet? Mit zwei QR-Codes verbinden“. Der Gast scannt den Code des Gastgebers, zeigt danach seinen eigenen, und der Gastgeber scannt diesen mit „Weiter“. Ist beim Einladen kein Vermittler erreichbar, wechselt das Spiel von selbst auf diesen Weg.

Der Gastgeber wird einmal nach der Kamera gefragt: Erst dann zeigt der Browser die Adressen im WLAN, ohne die sich die Handys oft nicht finden. Es wird nichts aufgenommen. Neue Nachrichtenarten zwischen den Handys nur dazunehmen, nicht umbenennen: Ein Handy mit älterer Fassung übergeht unbekannte Nachrichten.

## Regeln für Änderungen

- Kein Build-Schritt, keine fremden Bibliotheken außer `js/qrcode.js`. Jede Seite läuft direkt aus dem Ordner.
- Neue oder entfernte Dateien in `sw.js` in die Liste `DATEIEN` eintragen und dort `VERSION` erhöhen; das erledigt `node tests/pruefe.mjs --sw`. Geänderte Dateien holt sich die Seite im Hintergrund selbst; sie sind beim übernächsten Öffnen da.
- Spielstände liegen im `localStorage` des Browsers. Schlüssel nicht umbenennen, sonst sind die Stände weg: `sammlung_name`, `sammlung_zuletzt`, `tetris_hs`, `tetris_hs_huhn`, `tetris_solo`, `tetris_duell`, `snake.hiscore`, `asteroids_high`, `notenrally`, `gitarre_*`, `liederbuch`, `koreanisch_v1`, `linux_v1`, `panzer_spiel` (laufendes Spiel), `panzer_einst`, `panzer_ton`, dazu die Schlüssel von Dungeon, Lernecke (`lernen_*`, darunter `lernen_sterne` und `lernen_mampfi`) und Schießbude.
- Lernweg (Gitarre und Klavier): Die Level stehen als `WEG` in der jeweiligen Seite, der Aufbau ist oben in `spiele/lernweg.js` beschrieben. Kennungen (`id`) von Leveln, Aufgaben und Abzeichen nie ändern, daran hängen die Haken. Eine Aufgabe braucht mindestens einen Knopf, der an die passende Stelle führt; wo die Seite den Erfolg selbst sehen kann, bekommt sie eine Funktion `auto`. Neue Level oder Abzeichen lassen sich jederzeit anhängen.
- Lernecke: Die Aufgaben jeder Stufe stehen als Daten oben in `zaehlen.js`, `fuettern.js` und `bauen.js` (`MIX`, `ARTEN`, `KONZEPTE`, `SILBEN`). Neue Wörter brauchen ein eigenes Bild und dürfen kein ß und keinen großen Umlaut enthalten (die Schrift in `schrift.js` hat sie nicht). Mampfis Geschenke (`SACHEN` in `mampfi.js`) nur hinten anhängen: Gespeichert ist, wie viele schon ausgepackt sind. Der Name des Kindes steht nur in den Einstellungen des Geräts, nie im Repository.
- Koreanisch: Einträge in den Datendateien nur am Ende anhängen (siehe `spiele/lernen/koreanisch/LIESMICH.md`).
- Linux: Befehle, Begriffe und Listen stehen in `spiele/lernen/linux/daten.js`, die Missionen in `missionen.js`; der Aufbau ist jeweils oben in der Datei beschrieben. Kennungen (`id`) nie ändern, daran hängt der Lernstand. Jedes Beispiel eines Befehls wird im Quiz gefragt: Befehl und Erklärung müssen in der ganzen Datei eindeutig sein. Jeder Schritt einer Mission braucht eine Musterlösung (`l`), mit der seine Prüfung (`ok`) aufgeht. Was das Übungsterminal können soll, steht in `terminal.js`; es greift nicht auf die Seite zu, damit die Prüfung es ohne Browser durchspielen kann. Keine echten Rechnernamen, Benutzernamen oder Adressen in die Beispiele schreiben.
- Neue Lieder: in `spiele/lieder.js` bei ihrer Stufe eintragen; Gitarre, Klavier und Liederbuch zeigen sie von selbst. Die Schreibweise steht oben in der Datei. Die `id` eines Lieds nie ändern (daran hängen die Haken für geschaffte Lieder und die Merkliste des Liederbuchs). Die Kennungen einer neuen Runde mit dem Datum des Pull Requests in `SEIT` am Ende der Datei eintragen; dann zeigt das Liederbuch sie 45 Tage lang als „neu“. Lieder in anderer Sprache bekommen den deutschen Titel in `titel` und den Originaltitel in `titel2` (koreanische Lieder: Art `korea`, Titel in Hangul); danach lässt sich in Gitarre, Klavier und Liederbuch filtern und suchen.
- Klavierstücke mit beiden Händen: Die linke Hand steht ausgeschrieben im Feld `links`, Takt für Takt so lang wie die Melodie. Liegt sie hoch, bekommt das Stück `linksViolin: true`; dann steht sie im Violinschlüssel. Wiederholungen ausschreiben oder im Feld `dazu` nennen. Was gegenüber dem Original weggelassen ist (Verzierungen, Oktavgriffe, Mittelstimmen), gehört ebenfalls in `dazu`.
- Leichte linke Hand: Der Satz eines Lieds steht am Ende von `spiele/lieder.js` in `LEICHT`, Takt für Takt so lang wie die Melodie. Höchstens zwei Töne zugleich (einzelne Töne oder Quinten), und in jedem Augenblick unter dem Melodieton; beides prüft `tests/pruefe.mjs`.
- Übungen (Art `technik`): `nur: "gitarre"` oder `nur: "klavier"`, wenn sie nur für ein Instrument gedacht sind. Gitarrenübungen in einer höheren Lage bekommen `lage` (5 = Zeigefinger im 5. Bund); dann stehen sie in Tabulatur und auf dem Griffbrett in dieser Lage.
- Nur gemeinfreie Lieder aufnehmen (Volkslieder, Urheber seit mehr als 70 Jahren tot). Rock, Blues und Boogie deshalb als eigene Stücke im Stil (Feld `eigen: true`) oder als alte Volkslieder, die als Rockstücke bekannt wurden; bekannte Songs auch nicht nachgebaut oder leicht verändert. Das Repository ist öffentlich; geschützte Lieder wie „White Christmas“ oder „Feliz Navidad“ gehören nicht hinein.

## Prüfungen

Bei jedem Pull Request und nach jedem Merge prüft GitHub von selbst (Reiter „Actions“, grüner Haken oder rotes Kreuz am Pull Request):

- `node tests/pruefe.mjs` – Syntax aller Skripte, Verweise in den Seiten, Liste in `sw.js`, Lieder (Takte, Tonumfang, Griffe zu allen Akkorden, linke Hand in jeder Art, leichter Satz ohne Dreiklänge und unter der Melodie, Übungen in ihrer Lage), Koreanisch-Daten samt Tondateien, Lernecke (jede Stufe der Zähl- und Rechenaufgaben einige tausend Mal durchgerechnet, Wörter, Silben, Sätze in beiden Sprachen), Linux (Kennungen, Eindeutigkeit der Beispiele, jede Mission mit ihren Musterlösungen durchgespielt). Braucht nur Node, keine Pakete.
- `node tests/browser.mjs` – startet jede Seite in PC- und Handygröße, prüft die Startseite (Gruppen, „Zuletzt“, Zurück-Taste), spielt Tetris allein mit Huhn und verbindet zwei Seiten zu zweit (mit Nummer, über den Link im QR-Code und ohne Internet; Grüße, Eier, Sieg), spielt Gitarre, Notenrally, Liederbuch, Koreanisch und Linux kurz an (jedes Lied in jeder Darstellung, am Klavier auch mit der linken Hand und mit beiden; Lernweg, Abzeichen, Minuten-Wechsel, Schlagmuster) und die Lernecke ganz durch (jede Stufe von Zählen, Füttern und Wörter bauen, mit absichtlichen Fehlern, bis zum Stern; Geschenke, Schrank, Einstellungen). Das Stimmgerät wird zusätzlich mit einem künstlichen Mikrofon geprüft: Der Browser bekommt eine erzeugte Tondatei als Eingang. Braucht das Paket `playwright` (Einrichtung steht oben in der Datei). Beim Arbeiten an einer Seite prüft `NUR=gitarre node tests/browser.mjs` nur die Seiten, deren Pfad das Wort enthält; `NUR=tetris` prüft nur Startseite und Tetris.

Ein rotes Kreuz heißt: nicht übernehmen, die Meldung steht im Protokoll des Laufs.

## Lokal ansehen

```
python3 -m http.server 8000
```

Dann `http://localhost:8000/` öffnen. Die Offline-Ablage (`sw.js`) arbeitet nur über einen Server, nicht beim Öffnen der Dateien per Doppelklick.
