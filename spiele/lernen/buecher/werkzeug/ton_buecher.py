#!/usr/bin/env python3
"""ton_buecher.py — erzeugt die koreanischen Aufnahmen für Mampfis Bücher (ton/<Kennung>.mp3): jeden Satz und jedes Wort zum Antippen.

Dieselbe Stimme wie in der Koreanisch-App (Supertonic, Nummer 5). Einrichten wie in ../koreanisch/LIESMICH.md beschrieben (pip install sherpa-onnx numpy,
ffmpeg, node, Sprachmodell und erstes Erkennungsmodell laden), dazu ein zweites Erkennungsmodell:
  https://github.com/k2-fsa/sherpa-onnx/releases/download/asr-models/sherpa-onnx-sense-voice-zh-en-ja-ko-yue-int8-2024-07-17.tar.bz2
Aufruf im Ordner spiele/lernen/buecher:
  python3 werkzeug/ton_buecher.py /pfad/sprachmodell /pfad/erkennung1 /pfad/erkennung2

Der Dateiname ist aus dem Text gerechnet (BUCH.kennung in buch.js). Gesprochen wird nur, was noch keine Datei hat; Dateien zu gelöschten Texten verschwinden.
Neu sprechen: Datei löschen und noch einmal aufrufen.

Zwei Erfahrungen mit dem Sprachmodell: Langsam eingestellt verschluckt es Wörter. Deshalb spricht es hier flott und die Aufnahme wird danach auf Lesetempo (TEMPO)
gedehnt, die Tonhöhe bleibt. Und es würfelt bei jedem Aufruf etwas anders. Deshalb hören zwei Spracherkennungen mit; behalten wird die Aufnahme, die am besten zum
Text passt. Gelingt ein Satz fünfmal nicht, bekommt er eine kleine Pause nach dem ersten Wort. Verglichen wird, wie es klingt, nicht, wie es geschrieben ist
(모락이가 und 모라기가 klingen gleich). Was am Ende noch abweicht, steht in werkzeug/ton_pruefung.txt; bei kurzen Wörtern und Lautwörtern irrt oft die Erkennung.
"""
import json, os, re, subprocess, sys
import numpy as np
import sherpa_onnx

HIER = os.path.dirname(os.path.abspath(__file__))
BUECHER = os.path.dirname(HIER)
TON = os.path.join(BUECHER, "ton")
BERICHT = os.path.join(HIER, "ton_pruefung.txt")
sys.path.insert(0, os.path.join(BUECHER, "..", "koreanisch", "werkzeug"))
from ton_erzeugen import schneide, erkenner, erkenne   # noqa: E402

STIMME, TEMPO, SCHRITTE, VERSUCHE, PEGEL = 5, 0.92, 12, 14, -19.5       # Pegel in dB: alle Aufnahmen gleich laut


def klang(text):
    """Text in eine grobe Lautfolge: Bindung (받아 = 바다), gleich klingende Vokale, Auslaut, Angleichung der Nasale; gespannte Laute zählen wie einfache."""
    for a, b in (("100", "백"), ("40", "사십"), ("10", "열"), ("1학년", "일학년"), ("1개", "한개"), ("2", "이")):
        text = text.replace(a, b)
    s = [[(ord(z) - 44032) // 588, (ord(z) - 44032) % 588 // 28, (ord(z) - 44032) % 28] for z in text if "가" <= z <= "힣"]
    doppelt = {3: (1, 9), 5: (4, 12), 6: (4, 18), 9: (8, 0), 10: (8, 6), 11: (8, 7), 12: (8, 9), 13: (8, 16), 14: (8, 17), 15: (8, 18), 18: (17, 9)}
    anlaut = {1: 0, 2: 1, 4: 2, 7: 3, 8: 5, 16: 6, 17: 7, 19: 9, 20: 10, 22: 12, 23: 14, 24: 15, 25: 16, 26: 17, 27: 11}
    for i in range(len(s) - 1):                                   # Bindung: Auslaut wandert vor einen Vokal
        t = s[i][2]
        if s[i + 1][0] == 11 and t and t != 21:
            rest, geht = doppelt.get(t, (0, None))
            s[i][2], s[i + 1][0] = (rest, geht) if geht is not None else (0, anlaut[t])
    aus = {1: "K", 2: "K", 3: "K", 9: "K", 24: "K", 7: "T", 19: "T", 20: "T", 22: "T", 23: "T", 25: "T", 27: "", 17: "P", 18: "P", 26: "P", 14: "P", 4: "n", 5: "n", 6: "n", 8: "l", 11: "l", 12: "l", 13: "l", 15: "l", 16: "m", 10: "m", 21: "N", 0: ""}
    an = ["g", "g", "n", "d", "d", "l", "m", "b", "b", "s", "s", "", "j", "j", "c", "k", "t", "p", ""]
    vok = {1: 5, 3: 5, 7: 5, 19: 5, 10: 11, 15: 11}
    folge = []
    for i, (l, v, t) in enumerate(s):
        a, naechst = aus[t], an[s[i + 1][0]] if i + 1 < len(s) else ""
        if naechst in ("b", "p", "m") and a in ("n", "P"):
            a = "m" if naechst == "m" or a == "n" else a
        if naechst in ("n", "m"):
            a = {"K": "N", "T": "n", "P": "m"}.get(a, a)
        if (a == "T" and naechst in tuple("bdgsjcktp")) or a + naechst in ("Kg", "Kk", "Pb", "Pp", "ll"):      # 뱃속 = 배쏙
            a = ""
        folge += [x for x in (an[l], str(vok.get(v, v)), a) if x]
    return folge


def abstand(a, b):
    """Zahl der Laute, in denen sich Solltext und erkannter Text unterscheiden (Levenshtein)."""
    a, b = klang(a), klang(b)
    d = list(range(len(b) + 1))
    for i, x in enumerate(a, 1):
        p = d[:]
        d[0] = i
        for j, y in enumerate(b, 1):
            d[j] = min(p[j] + 1, d[j - 1] + 1, p[j - 1] + (x != y))
    return d[-1]


def anlauf(text, versuch):
    """Was beim wievielten Versuch gesprochen wird: (Text, Sprechtempo)."""
    if versuch >= 5 and re.match("^[가-힣]+ ", text):
        return text.replace(" ", ", ", 1), 1.0 if versuch % 2 else 1.15
    return text, 1.15


def gleich_laut(x):
    """Auf denselben mittleren Pegel bringen, ohne zu übersteuern."""
    aktiv = x[np.sqrt(np.convolve(x * x, np.ones(480) / 480, "same")) > 0.02]
    ist = np.sqrt(np.mean((aktiv if len(aktiv) else x) ** 2)) + 1e-9
    return x * min(10 ** (PEGEL / 20) / ist, 0.95 / (np.abs(x).max() + 1e-9))


def zweiter(ordner):
    m = ordner.rstrip("/") + "/"
    return sherpa_onnx.OfflineRecognizer.from_sense_voice(model=m + "model.int8.onnx", tokens=m + "tokens.txt", language="ko", use_itn=False, num_threads=2)


def main():
    m = sys.argv[1].rstrip("/") + "/"
    teil, teile = (int(sys.argv[4]), int(sys.argv[5])) if len(sys.argv) > 5 else (0, 1)      # zum Aufteilen auf mehrere Läufe
    tts = sherpa_onnx.OfflineTts(sherpa_onnx.OfflineTtsConfig(model=sherpa_onnx.OfflineTtsModelConfig(
        supertonic=sherpa_onnx.OfflineTtsSupertonicModelConfig(
            duration_predictor=m + "duration_predictor.int8.onnx", text_encoder=m + "text_encoder.int8.onnx",
            vector_estimator=m + "vector_estimator.int8.onnx", vocoder=m + "vocoder.int8.onnx",
            tts_json=m + "tts.json", unicode_indexer=m + "unicode_indexer.bin", voice_style=m + "voice.bin"),
        num_threads=1 if teile > 1 else 4, provider="cpu")))
    eins, zwei = erkenner(sys.argv[2]), zweiter(sys.argv[3])
    dinge = json.loads(subprocess.check_output(["node", os.path.join(HIER, "koreanisch.js")]))["aufnahmen"]
    os.makedirs(TON, exist_ok=True)
    bericht = {}
    if os.path.exists(BERICHT):
        for z in open(BERICHT, encoding="utf8"):
            t = z.rstrip("\n").split(" | ")
            if len(t) == 5 and t[0] != "Kennung":
                bericht[t[0]] = z.rstrip("\n")
    g = sherpa_onnx.GenerationConfig()
    g.sid, g.num_steps, g.extra = STIMME, SCHRITTE, {"lang": "ko"}
    neu = 0
    for i, d in enumerate(dinge):
        ziel = os.path.join(TON, d["id"] + ".mp3")
        if i % teile != teil or os.path.exists(ziel):
            continue
        text, beste = d["ko"] if d["ko"][-1] in ".!?…" else d["ko"] + ".", None
        for versuch in range(VERSUCHE):
            sage, g.speed = anlauf(text, versuch)
            aus = tts.generate(sage, g)
            roh = np.array(aus.samples, dtype=np.float32)
            gehoert = [erkenne(eins, roh, aus.sample_rate), erkenne(zwei, roh, aus.sample_rate)]
            f = sorted(abstand(d["ko"], t) for t in gehoert)
            note = f[0] + 0.4 * f[1]                             # eine Erkennung muss den Text hören, die andere soll nahe liegen
            if beste is None or note < beste[0]:
                beste = (note, roh, gehoert, f, g.speed)
            if f[0] == 0 and f[1] <= (1 if versuch < 4 else 2):
                break
        bericht.pop(d["id"], None)
        if beste[3][0] > 0 or beste[3][1] > 3:
            bericht[d["id"]] = "%s | %s | %s | %s | %d, %d" % (d["id"], d["ko"], beste[2][0], beste[2][1], beste[3][0], beste[3][1])
        x = gleich_laut(schneide(beste[1], aus.sample_rate))
        roh = (np.clip(x, -1, 1) * 32767).astype("<i2").tobytes()
        for noch in (2, 1, 0):                                    # ffmpeg bleibt ganz selten hängen; dann noch einmal von vorn
            try:
                subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-f", "s16le", "-ar", str(aus.sample_rate), "-ac", "1", "-i", "-", "-af", "atempo=%.3f" % (TEMPO / beste[4]),
                                "-ar", "24000", "-ac", "1", "-b:a", "48k", ziel], input=roh, check=True, timeout=60)
                break
            except subprocess.TimeoutExpired:
                os.path.exists(ziel) and os.remove(ziel)
                if not noch:
                    raise
        neu += 1
        if neu % 25 == 0:
            print(neu, "erzeugt …", flush=True)
    gueltig = {d["id"] for d in dinge}
    if teile == 1:
        for f in os.listdir(TON):
            if f.endswith(".mp3") and f[:-4] not in gueltig:
                os.remove(os.path.join(TON, f))
    ziel = BERICHT if teile == 1 else BERICHT + ".%d" % teil
    with open(ziel, "w", encoding="utf8") as f:
        f.write("Kennung | Solltext | erste Erkennung | zweite Erkennung | abweichende Laute   (beste von bis zu %d Aufnahmen)\n" % VERSUCHE)
        for k in sorted(bericht):
            if k in gueltig:
                f.write(bericht[k] + "\n")
    print("Fertig:", neu, "neu erzeugt,", len(dinge), "Texte gesamt,", len(bericht), "mit Abweichung in der Gegenprobe.")


if __name__ == "__main__":
    main()
