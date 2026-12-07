# Spielesammlung

Spiele und Lernprogramme für den Browser, ohne Werbung und ohne Server. Veröffentlicht über GitHub Pages; nach dem ersten Besuch läuft alles auch ohne Internet.

## Inhalt

| Ordner | Was |
|---|---|
| `index.html`, `js/`, `style.css` | Startseite und Tetris (allein oder zu zweit im selben WLAN) |
| `spiele/snake`, `spiele/asteroids`, `spiele/schiessbude` | je ein Spiel in einer Datei |
| `spiele/dungeon` | „Der Zehnte“ (Dungeon), eine Datei je Baustein in `js/` |
| `spiele/gitarre` | Gitarre: Start (Lernweg in zehn Schritten), Lieder, Akkorde (Wechsel im Takt, Erklärung, Nachschlagen), Lesen (Tabulatur, Noten, Griffbild und Zahlenreihe, Akkorde über dem Text, Schlag- und Zupfmuster), Klavier ↔ Gitarre (derselbe Ton auf beiden Instrumenten), einzeln üben (Griffbrett, Noten, Theorie); Stimmgerät über das Mikrofon (sagt je Saite, ob höher oder tiefer zu stimmen ist); auch mit echter Gitarre |
| `spiele/lernen` | Lernecke für Kinder mit dem Monster Mampfi: Wörter bauen (Buchstaben, Silben, Lücken, Lesen), Mampfi zählt (genau so viele füttern, Mengen, Zahlensteine, mehr oder weniger, ordnen; bis 100), Mampfi füttern (Rechengeschichten bis 30), Uhr, dazu Anlaute, Nachspuren, Rechnen. Für Sterne bekommt Mampfi Geschenke zum Anziehen. Darin auch `noten/` (Notenrally, Klavier) und `koreanisch/` (Lernkarten und Themenübungen, eigene `LIESMICH.md`) |
| `spiele/liederbuch` | Liederbuch: jedes Lied als Notenblatt für Klavier (Melodie oder beide Hände) oder Gitarre (Tabulatur, Noten, Akkorde über dem Text), zum Drucken |
| `spiele/lieder.js` | Liedersammlung in vier Stufen: Melodie, Akkorde, Text, bei einigen Stücken die linke Hand |
| `spiele/notensatz.js` | zeichnet Noten, Tabulatur, Klaviersystem und Liedblatt; gemeinsam für Gitarre, Klavier und Liederbuch |
| `spiele/akkorde.js` | Gitarrengriffe mit Griffbild, Beschreibung in Worten und Schlagmustern |
| `sw.js`, `manifest.json` | Offline-Ablage und Installation als App |
| `zurueck.js` | Knopf „‹ Spiele“ in den Einzelspielen |
| `tests/`, `.github/workflows/` | Prüfungen; laufen bei jedem Pull Request von selbst |

## Regeln für Änderungen

- Kein Build-Schritt, keine fremden Bibliotheken außer `js/qrcode.js`. Jede Seite läuft direkt aus dem Ordner.
- Neue oder entfernte Dateien in `sw.js` in die Liste `DATEIEN` eintragen und dort `VERSION` erhöhen; das erledigt `node tests/pruefe.mjs --sw`. Geänderte Dateien holt sich die Seite im Hintergrund selbst; sie sind beim übernächsten Öffnen da.
- Spielstände liegen im `localStorage` des Browsers. Schlüssel nicht umbenennen, sonst sind die Stände weg: `snake.hiscore`, `asteroids_high`, `notenrally`, `gitarre_*`, `liederbuch`, `koreanisch_v1`, dazu die Schlüssel von Dungeon, Lernecke (`lernen_*`, darunter `lernen_sterne` und `lernen_mampfi`) und Schießbude.
- Lernecke: Die Aufgaben jeder Stufe stehen als Daten oben in `zaehlen.js`, `fuettern.js` und `bauen.js` (`MIX`, `ARTEN`, `KONZEPTE`, `SILBEN`). Neue Wörter brauchen ein eigenes Bild und dürfen kein ß und keinen großen Umlaut enthalten (die Schrift in `schrift.js` hat sie nicht). Mampfis Geschenke (`SACHEN` in `mampfi.js`) nur hinten anhängen: Gespeichert ist, wie viele schon ausgepackt sind. Der Name des Kindes steht nur in den Einstellungen des Geräts, nie im Repository.
- Koreanisch: Einträge in den Datendateien nur am Ende anhängen (siehe `spiele/lernen/koreanisch/LIESMICH.md`).
- Neue Lieder: in `spiele/lieder.js` bei ihrer Stufe eintragen; Gitarre, Klavier und Liederbuch zeigen sie von selbst. Die Schreibweise steht oben in der Datei. Die `id` eines Lieds nie ändern (daran hängen die Haken für geschaffte Lieder). Lieder in anderer Sprache bekommen den deutschen Titel in `titel` und den Originaltitel in `titel2` (koreanische Lieder: Art `korea`, Titel in Hangul); danach lässt sich in Gitarre, Klavier und Liederbuch filtern und suchen.
- Nur gemeinfreie Lieder aufnehmen (Volkslieder, Urheber seit mehr als 70 Jahren tot). Das Repository ist öffentlich; geschützte Lieder wie „White Christmas“ oder „Feliz Navidad“ gehören nicht hinein.

## Prüfungen

Bei jedem Pull Request und nach jedem Merge prüft GitHub von selbst (Reiter „Actions“, grüner Haken oder rotes Kreuz am Pull Request):

- `node tests/pruefe.mjs` – Syntax aller Skripte, Verweise in den Seiten, Liste in `sw.js`, Lieder (Takte, Tonumfang, Griffe zu allen Akkorden, linke Hand), Koreanisch-Daten samt Tondateien, Lernecke (jede Stufe der Zähl- und Rechenaufgaben einige tausend Mal durchgerechnet, Wörter, Silben, Sätze in beiden Sprachen). Braucht nur Node, keine Pakete.
- `node tests/browser.mjs` – startet jede Seite in PC- und Handygröße und spielt Gitarre, Notenrally, Liederbuch und Koreanisch kurz an (jedes Lied in jeder Darstellung) und die Lernecke ganz durch (jede Stufe von Zählen, Füttern und Wörter bauen, mit absichtlichen Fehlern, bis zum Stern; Geschenke, Schrank, Einstellungen). Das Stimmgerät wird zusätzlich mit einem künstlichen Mikrofon geprüft: Der Browser bekommt eine erzeugte Tondatei als Eingang. Braucht das Paket `playwright` (Einrichtung steht oben in der Datei).

Ein rotes Kreuz heißt: nicht übernehmen, die Meldung steht im Protokoll des Laufs.

## Lokal ansehen

```
python3 -m http.server 8000
```

Dann `http://localhost:8000/` öffnen. Die Offline-Ablage (`sw.js`) arbeitet nur über einen Server, nicht beim Öffnen der Dateien per Doppelklick.
