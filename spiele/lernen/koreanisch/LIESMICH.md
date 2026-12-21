# Koreanisch lernen

Lernkarten mit Wiederholung nach Intervall, Themenübungen, Gespräche und ein Grammatikteil, erreichbar über die Lernecke (Kachel „Koreanisch“) oder direkt unter `spiele/lernen/koreanisch/`.

## Aufbau

| Datei | Inhalt |
|---|---|
| `index.html`, `stil.css` | Seite und Gestaltung |
| `js/srs.js` | Wiederholungsabstände (FSRS 4.5, Standardgewichte) |
| `js/kern.js` | Daten, Lernstand, Ton, Zusammenstellen der Lerneinheit |
| `js/formen.js` | Silben zerlegen und zusammensetzen, Verben beugen (31 Formen, alle Arten unregelmäßiger Stämme) |
| `js/ansicht.js` | Oberfläche: Adressen und Zurück-Taste, Heute, Lerneinheit, Lektionen, Karten, Mehr |
| `js/regel.js` | Grammatik: Liste nach Zweck oder Lektion, Regelseite mit Bauplan, Formen-Baukasten, Beispielen und Kurzprüfung |
| `js/ueben.js` | Themenübungen (Bereich „Üben“) |
| `js/spiele.js` | Gespräch, Paare, Blitzrunde, kurze Runde, Werkstatt (Zahlen, Verbformen, Wortbausteine, Lehnwörter), Stempel |
| `daten/a1_*.js`, `daten/a2_*.js`, `daten/b1_*.js` | Lerninhalte, ein Block je Datei |
| `daten/grammatik*.js` | Grammatikteil: Grundlagen-Seiten, je Regel genauere Erklärung und Beispiele; eine Datei je Stufe oder Block (`grammatik.js` = A1, `grammatik_a2_1.js` = A2 Teil 1, `grammatik_a2_2.js` = A2 Teil 2, `grammatik_b1_1.js` = B1 Teil 1) |
| `daten/gespraeche_*.js` | je Lektion ein Gespräch; eigene Zeilen mit zwei falschen Antworten und Begründung |
| `daten/bauplan.js` | je Regel der Bauplan („Nomen auf Konsonant + 은 → 책은“) und die Ordnung nach Zweck |
| `daten/zahlen.js` | Zahlentrainer; die koreanischen Texte entstehen aus den Ziffern |
| `daten/bausteine.js` | Wortbausteine (학 = lernen) und Lehnwörter |
| `ton/*.mp3` | eine Tondatei je Wort, Satz, Gesprächszeile und Zahl |
| `werkzeug/` | Erzeugen der Tondateien |

Der Lernstand liegt im Browser des Geräts (`localStorage`, Schlüssel `koreanisch_v1`). Übertragen auf ein anderes Gerät: Mehr → Sichern und Laden.

Schutz des Lernstands:

- Sicherungsdatei (Mehr → Sichern und Laden). Die Startseite erinnert daran, wenn die letzte Datei älter als 14 Tage ist. Am Handy gibt es dort auch „Sicherungsdatei teilen“: Die Datei geht über das Teilen-Menü an eine App eigener Wahl (zum Beispiel als Mail an sich selbst), als `.txt` mit demselben Inhalt wie die `.json`. Laden lassen sich beide.
- Kopie im Browser (`koreanisch_v1_kopie`): einmal am Tag der Stand vom Tagesbeginn, außerdem vor „Alles löschen“ und vor dem Laden einer Datei. Wiederherstellen unter Mehr → Sichern und Laden.
- Mehr → „Lernstand vor dem Löschen durch den Browser schützen“ bittet den Browser, die Daten der Seite nicht von selbst zu löschen.

## Üben

Bereich „Üben“, oben die Werkstatt, darunter die Themen (eine Lektion, die Grundlagen der Grammatik, die gemerkten oder die schwierigen Karten; von einer Grammatikseite aus auch eine einzelne Regel).

| Übung | Was man tut |
|---|---|
| Gespräch | Gegenüber hören, aus drei Antworten die passende wählen; danach die eigene Rolle laut sprechen und aufdecken |
| Silben legen, Diktat | das Wort aus Silben bauen, nach der Bedeutung oder nach Gehör; die falschen Silben unterscheiden sich in einem Baustein |
| Paare finden | je Tafel fünf Paare zuordnen, mit eigener Bestzeit |
| Blitzrunde | 60 Sekunden: Passt die Übersetzung? Mit eigenem Bestwert |
| Gemischt, Wörter, Umgekehrt, Hören, Lückensätze, Sätze bauen, Grammatik, Durchblättern | gezielt eine Fertigkeit |
| Zahlen | Preise, Uhrzeit, Datum, Dauer, 억 … lesen, hören, Beträge eintippen |
| Verbformen | die Zielform aus Silben legen; unregelmäßige Verben kommen öfter dran |
| Wortbausteine, Lehnwörter | Wörter aus der Zerlegung oder vom Klang her erraten |
| Kurze Runde | zehn verschiedene Aufgaben aus dem, was schon gelernt ist |

- Die Übungen ändern den Lernstand der Lernkarten nicht. Gespeichert werden je Thema das letzte Ergebnis, Bestwerte und die Stempel.
- Stempel (도장): je Lektion fünf – Wörter, Hören, Sätze, Grammatik, Gespräch. Es gibt sie für mindestens fünf Aufgaben einer Art in einer Übung mit 80 % auf Anhieb, beim Gespräch mit höchstens einem Fehlgriff. Bewusst keine Punkte, keine Serien und kein Verlust.
- Grammatik-Aufgaben entstehen aus den Beispielen der Grammatikseiten: Die Stelle in eckigen Klammern wird zur Lücke, die falschen Antworten sind markierte Stellen anderer Beispiele (zuerst derselben Regel). Neue Beispiele mit Klammer werden damit von selbst zu Aufgaben.
- Verbformen bildet `js/formen.js` aus Grundform und höflicher Form. Neue Verben in den Lektionen kommen von selbst dazu; Eigenschaftswörter dort in die Liste `EIGEN` eintragen.
- Am Ende lässt sich, was auf Anhieb gewusst wurde, als bekannt in die Lernkarten eintragen (freiwillig).

## Inhalte ergänzen

1. In `daten/` einen neuen Block anlegen (Vorlage: `a1_1.js`) oder in einer bestehenden Lektion Einträge **am Ende** der Liste anhängen.
2. Nichts umreihen und nichts löschen: Die Kennung einer Karte ist Lektion plus Platz in der Liste (`a1-03w5`). Daran hängen Lernstand und Tondatei. Einen Eintrag stilllegen: durch `null` ersetzen.
3. Neue Datendatei in `index.html` (Skript-Zeile, vor `js/ansicht.js`) und in `sw.js` (Liste `DATEIEN`) eintragen, in `sw.js` die `VERSION` erhöhen (macht `node tests/pruefe.mjs --sw`).
4. Neue Regeln brauchen in `daten/bauplan.js` einen Bauplan und einen Platz in einer Zweckgruppe, neue Lektionen ein Gespräch in `daten/gespraeche_*.js`.
5. Tondateien erzeugen (siehe unten).
6. `node tests/pruefe.mjs` im Hauptverzeichnis meldet, was fehlt.

## Tondateien erzeugen

Einmalig: `pip install sherpa-onnx numpy`, dazu `ffmpeg` und `node`. Modell laden und entpacken:
`https://github.com/k2-fsa/sherpa-onnx/releases/download/tts-models/sherpa-onnx-supertonic-tts-int8-2026-03-06.tar.bz2`

Dann im Ordner `spiele/lernen/koreanisch`:

```
python3 werkzeug/ton_erzeugen.py /pfad/zum/entpackten/modell
```

Das Skript spricht nur neue oder geänderte Texte (Merkliste `werkzeug/ton_stand.json`). Stimme: Nummer 5, Tempo 0,95.
Das Gegenüber in den Gesprächen hat eine eigene Stimme (`KO.STIMMEN` in `js/kern.js`: zwei Frauen, zwei Männer, ein Kind).

Empfohlen mit Gegenprobe: Das Sprachmodell verschluckt gelegentlich ein Wort. Mit `--pruefen` wird jede Aufnahme von einer
koreanischen Spracherkennung zurück in Text gewandelt und bei Abweichung neu gesprochen (bis zu 6 Versuche, die beste bleibt):

```
python3 werkzeug/ton_erzeugen.py /pfad/zum/sprachmodell --pruefen /pfad/zum/erkennungsmodell
```

Erkennungsmodell: `https://github.com/k2-fsa/sherpa-onnx/releases/download/asr-models/sherpa-onnx-zipformer-korean-2024-06-24.tar.bz2`
Was nach allen Versuchen noch abweicht, steht in `werkzeug/ton_pruefung.txt`. Oft sind das nur gleich klingende Schreibweisen
oder einzelne kurze Wörter, die die Erkennung ohne Zusammenhang nicht sicher trifft.

Wurden bestehende Tondateien neu erzeugt: in `sw.js` (`TON`) und in `js/kern.js` (`ladeAlle`) den Namen der Ton-Ablage hochzählen
(`ko-ton-v1` → `ko-ton-v2`), sonst behalten Geräte die alten Aufnahmen.

## Stand der Inhalte

- A1 Teil 1 (`a1_1.js`): 12 Lektionen, 307 Wörter, 162 Sätze.
- A1 Teil 2 (`a1_2.js`): 12 Lektionen, Schwerpunkt kurze Sätze aus dem heutigen Alltag.
- A2 Teil 1 (`a2_1.js`): 12 Lektionen (25–36), 275 Wörter, 235 Sätze. Jede Lektion hängt an einer Art, Sätze zu verbinden (weil, aber, wenn, bevor, um zu, schon einmal, dürfen, Beschreibung vor dem Nomen, scheint, als, wem, nicht wahr).
- A2 Teil 2 (`a2_2.js`): 12 Lektionen (37–48), 302 Wörter, 281 Sätze. Themen: Büro, Termine, Amt, Bank, Arzt, Reise in Korea, Familienfeste, Kindergarten und Schule, Nachrichten schreiben. Grammatik: förmliche Sprache, weiche Fragen und höfliche Bitten, ehrende Formen, Weitersagen.
- B1 Teil 1 (`b1_1.js`): 12 Lektionen (49–60), 289 Wörter, 285 Sätze. Sechs Themen zu je zwei Lektionen: Meinung sagen und begründen, Erzählen, Nachrichten und Gesellschaft, Arbeit und Bewerbung, Wohnen und Verträge, Gesundheit und Lebensweise.
- Grammatikteil: 227 Regeln und 11 Grundlagen-Seiten mit 1378 Beispielen; jede Regel mit Bauplan, 22 Zweckgruppen.
- Gespräche: 60 (eines je Lektion). Zahlen: 11 Gruppen. Wortbausteine: 43 Silben. Lehnwörter: 59.
- Offen: B1 Teil 2 (Erziehung und Schule, Reisen und Kultur, Technik und Medien, Gefühle und Beziehungen, Probleme lösen und sich beschweren, Pläne und Zukunft).

Leitlinie für neue Sätze: nur, was man heute wirklich sagt oder hört (Handy, Bestellautomat, Lieferung, Taxi per Adresse,
Familie, Kind). Keine Lehrbuchsätze über Dinge, die im Alltag kaum mehr vorkommen.

Die koreanischen Texte und die Tondateien sind maschinell erstellt und nicht von einem Muttersprachler geprüft. Fehler lassen sich in der App unter Mehr → Durchsicht markieren.
