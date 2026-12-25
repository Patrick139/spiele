#!/usr/bin/env python3
# stimmen.py — macht aus der Tabelle SAETZE in js/stimmen.js die gesprochenen Saetze js/stimmen_daten.js.
#
# Gesprochen wird mit Piper und der freien Stimme "Thorsten, emotional" (thorsten-voice.de, CC0 = gemeinfrei). Danach zerlegt der
# Vocoder WORLD die Stimme in Tonhoehe, Klangfarbe und Atem; so laesst sie sich tiefer und groesser machen, ohne dass man sie nicht
# mehr versteht. Nichts davon laeuft im Spiel, dort liegen nur die fertigen Toene.
#
# Lachen kann die Stimme nicht. Das Lachen der Figuren sind deshalb Aufnahmen von Menschen, die wirklich lachen (freesound.org, CC0, aus der
# Sammlung ESC-50: github.com/karolpiczak/ESC-50), tiefer und langsamer. Die Umgebungsvariable ESC50 nennt den Ordner "audio" daraus.
#
#   pip install piper-tts pyworld scipy numpy          (und ffmpeg mit libmp3lame)
#   python3 werkzeug/stimmen.py <Ordner mit de_DE-thorsten_emotional-medium.onnx> [Name ...]
#
# Ohne Namen werden alle Saetze neu gesprochen; mit Namen nur diese, die anderen bleiben, wie sie sind. Kein Lauf klingt genau wie der
# vorige: also nur neu sprechen lassen, was sich geaendert hat, und danach anhoeren.
import base64, json, os, re, subprocess, sys, warnings
import numpy as np, pyworld as pw, scipy.signal as ss
warnings.filterwarnings("ignore")
SR, TAKT = 22050, 5.0                                             # Abtastrate, Raster des Vocoders in ms
ART = {"amused": 0, "angry": 1, "disgusted": 2, "drunk": 3, "neutral": 4, "sleepy": 5, "surprised": 6, "whisper": 7}
HIER = os.path.dirname(os.path.abspath(__file__))
MODELL, _stimme = None, None

# ---- Sprechen und Zerlegen ------------------------------------------------------------------------------------------------------
def sprich(text, art, tempo=1.0, saat=7):
    global _stimme
    from piper import PiperVoice, SynthesisConfig
    if _stimme is None: _stimme = PiperVoice.load(MODELL)
    np.random.seed(saat)
    teile = [c.audio_float_array for c in _stimme.synthesize(text, SynthesisConfig(speaker_id=ART[art], length_scale=1.0 / tempo, noise_scale=0.6, noise_w_scale=0.8))]
    x = np.concatenate(teile).astype(np.float64); return x / (np.abs(x).max() + 1e-9) * 0.9

def zerlegen(x):
    f0, t = pw.harvest(x, SR, f0_floor=55.0, f0_ceil=420.0, frame_period=TAKT); f0 = pw.stonemask(x, f0, t, SR)
    return f0, pw.cheaptrick(x, f0, t, SR), pw.d4c(x, f0, t, SR)

_alt = {}
def zerlegt(text, art, tempo, saat):                                # dieselbe Aufnahme wird fuer mehrere Schichten gebraucht
    k = (text, art, tempo, saat)
    if k not in _alt: _alt.clear(); _alt[k] = zerlegen(sprich(text, art, tempo, saat))
    return _alt[k]

def groesser(sp, k):                                              # Formanten verschieben: k < 1 = groesserer Koerper
    n = sp.shape[1]; q = np.clip(np.arange(n) / k, 0, n - 1); i = np.floor(q).astype(int); f = q - i; j = np.minimum(i + 1, n - 1)
    return np.ascontiguousarray(np.maximum(sp[:, i] * (1 - f) + sp[:, j] * f, 1e-16))

def stimme(teile, hoch=1.0, gross=1.0, spanne=1.0, atem=0.0, zitter=0.0, beben=0.0, saat=3):
    g = np.random.default_rng(saat); f0, sp, ap = teile; an = f0 > 0
    if an.any():
        m = np.exp(np.mean(np.log(f0[an]))); f = np.where(an, m * (np.maximum(f0, 1) / m) ** spanne * hoch, 0)
        t = np.arange(len(f)) * TAKT / 1000; f = np.where(an, f * (1 + zitter * g.normal(0, 1, len(f)) + beben * np.sin(2 * np.pi * 5.1 * t)), 0)
    else: f = f0
    ap = np.clip(ap + atem * (1 - ap), 0, 1); y = pw.synthesize(f.astype(np.float64), groesser(sp, gross), groesser(ap, gross) if gross != 1 else ap, SR, TAKT)
    return y / (np.abs(y).max() + 1e-9), f

# ---- Klang ------------------------------------------------------------------------------------------------------------------------
def filt(x, art, f, ordnung=2): return ss.sosfiltfilt(ss.butter(ordnung, np.array(f) / (SR / 2), art, output="sos"), x)
def knurren(x, f0, tiefe, saat=5):                                 # jeder zweite Stimmschlag schwaecher: so klingt eine heisere, tiefe Kehle
    if tiefe <= 0: return x
    g = np.random.default_rng(saat); n = len(x); t = np.arange(n) / SR; f = np.interp(t, np.arange(len(f0)) * TAKT / 1000, np.where(f0 > 0, f0, 60))
    ph = 2 * np.pi * np.cumsum(f / 2) / SR; r = np.interp(t, np.arange(0, t[-1] + .2, .06), g.uniform(.45, 1, len(np.arange(0, t[-1] + .2, .06))))
    return x * (1 - tiefe * r * 0.5 * (1 + np.sin(ph)))
def nass(x, tiefe, saat=9):                                        # Blubbern, als waere die Kehle voll
    g = np.random.default_rng(saat); r = filt(g.normal(0, 1, len(x)), "band", [9, 26]); r /= np.abs(r).max() + 1e-9; return x * (1 - tiefe * np.maximum(0, r) ** .7)
def praesenz(x, db):                                               # 1,8 bis 4,5 kHz: davon lebt die Verstaendlichkeit
    return x + filt(x, "band", [1800, 4500]) * (10 ** (db / 20) - 1)
def hell(x, db):                                                    # tiefe Stimmen klingen sonst wie durch eine Decke: ab 1,2 kHz anheben
    h = filt(x, "high", 1200, 1); return x + h * (10 ** (db / 20) - 1)
def legen(*spuren):                                                # (Spur, Versatz in s, Lautstaerke)
    n = max(len(s) + int(v * SR) for s, v, _ in spuren); o = np.zeros(n)
    for s, v, l in spuren: v = int(v * SR); o[v:v + len(s)] += s * l
    return o
def saett(x, k): return np.tanh(x / (np.abs(x).max() + 1e-9) * k) / np.tanh(k)
def rand(x):
    e = np.abs(filt(np.abs(x), "low", 30)); i = np.where(e > e.max() * 0.02)[0]; a, b = max(0, i[0] - int(.03 * SR)), min(len(x), i[-1] + int(.14 * SR)); y = x[a:b].copy()
    n, m = int(.015 * SR), int(.1 * SR); y[:n] *= np.linspace(0, 1, n); y[-m:] *= np.linspace(1, 0, m); return y
def pegel(x, r=0.17):                                              # alle gleich laut; Spitzen weich gefangen
    e = filt(np.abs(x), "low", 12); laut = e > e.max() * 0.15; x = x / (np.sqrt(np.mean(x[laut] ** 2)) + 1e-9) * r; return np.tanh(x * 1.15) / 1.15 * 0.98

# ---- Wer wie klingt -----------------------------------------------------------------------------------------------------------------
# W_<wer>(Text, Sprechweise, Tempo, Saat); die ausgesuchten Werte je Satz stehen in WAHL.
def schicht(text, art, tempo, saat, **k): return stimme(zerlegt(text, art, tempo, saat), **k)
def W_keller(t, art="drunk", tempo=.82, saat=7):                    # dick, betrunken, nass
    a, f = schicht(t, art, tempo, saat, hoch=0.60, gross=0.86, spanne=1.25, atem=0.06, zitter=0.012); b, fb = schicht(t, art, tempo, saat, hoch=0.34, gross=0.72, spanne=1.1)
    return hell(saett(legen((nass(knurren(a, f, .45), .25), 0, 1), (filt(b, "low", 420), .012, .42)), 1.6), 7)
def W_graeber(t, art="sleepy", tempo=.88, saat=7):                  # trocken, heiser, muede
    a, f = schicht(t, art, tempo, saat, hoch=0.72, gross=0.93, spanne=0.85, atem=0.34, zitter=0.018); return hell(saett(filt(knurren(a, f, .35), "high", 70), 1.5), 5)
def W_glocke(t, art="neutral", tempo=.62, saat=7):                  # riesig, gehaucht
    a, f = schicht(t, art, tempo, saat, hoch=0.52, gross=0.83, spanne=0.85, atem=0.2, zitter=0.01); b, fb = schicht(t, art, tempo, saat, hoch=0.33, gross=0.70, spanne=0.7)
    return hell(saett(legen((knurren(a, f, .25), 0, 1), (filt(b, "low", 360), .02, .36)), 1.5), 10)
def W_abt(t, art="neutral", tempo=.76, saat=7):                     # alt und schon lange tot: eine Stimme und ihr Echo aus der Kehle eines anderen
    a, f = schicht(t, art, tempo, saat, hoch=0.74, gross=0.95, spanne=0.9, atem=0.14, beben=0.035, zitter=0.014); b, fb = schicht(t, art, tempo, saat, hoch=0.50, gross=0.80, spanne=0.9, atem=0.6)
    return hell(filt(legen((knurren(a, f, .25), 0, 1), (b, .03, .28)), "high", 90), 7)
def W_ambros1(t, art="neutral", tempo=.86, saat=7): a, f = schicht(t, art, tempo, saat, hoch=0.84, gross=0.95, spanne=1.05); return hell(a, 3)
def W_ambros2(t, art="neutral", tempo=.82, saat=7):
    a, f = schicht(t, art, tempo, saat, hoch=0.62, gross=0.87, spanne=1.05, zitter=0.006); b, fb = schicht(t, art, tempo, saat, hoch=0.36, gross=0.74); return hell(saett(legen((knurren(a, f, .28), 0, 1), (filt(b, "low", 400), .01, .32)), 1.4), 6)
def W_ambros3(t, art="angry", tempo=.80, saat=7):
    a, f = schicht(t, art, tempo, saat, hoch=0.46, gross=0.80, spanne=1.0, zitter=0.01); b, fb = schicht(t, art, tempo, saat, hoch=0.28, gross=0.67); return hell(saett(legen((knurren(a, f, .42), 0, 1), (filt(b, "low", 420), .016, .5)), 1.9), 9)
def W_pfand(t, art="angry", tempo=.68, saat=7):                     # drei auf einmal; der Pfarrer ist noch leise mit dabei
    a, f = schicht(t, art, tempo, saat, hoch=0.43, gross=0.80, spanne=1.0, zitter=0.012); b, fb = schicht(t, art, tempo, saat, hoch=0.27, gross=0.67); c, fc = schicht(t, art, tempo, saat, hoch=0.84, gross=0.95)
    return hell(saett(legen((knurren(a, f, .4), 0, 1), (filt(b, "low", 380), .018, .45), (c, .012, .3)), 1.8), 10)
def W_fluester(t, art="whisper", tempo=.74, saat=7): a, f = schicht(t, art, tempo, saat, hoch=0.9, gross=0.98, atem=0.2); return filt(hell(a, 3), "high", 170)
def W_sterbend(t, art="sleepy", tempo=.84, saat=7):
    b, fb = schicht(t, art, tempo, saat, hoch=0.8, gross=1.0, atem=0.45, beben=0.04, zitter=0.02); return filt(hell(knurren(b, fb, .35), 4), "high", 90)
def W_beichte(t, art="neutral", tempo=.80, saat=7): a, f = schicht(t, art, tempo, saat, hoch=0.72, gross=0.93, spanne=0.95, atem=0.15); return filt(hell(a, 6), "band", [140, 4600])
WAHL = {                                                             # die am besten verstaendliche von vielen Fassungen (geprueft mit einem Spracherkenner)
    "keller_tuer": ("angry", 0.78, 11), "keller_auf": ("drunk", 0.78, 7), "keller_lauf": ("angry", 0.74, 914), "keller_still": ("drunk", 0.78, 11),
    "keller_gut": ("disgusted", 0.90, 202), "keller_klopf": ("angry", 0.90, 7), "keller_tot": ("drunk", 0.78, 7), "graeber_tuer": ("neutral", 0.88, 888),
    "graeber_auf": ("sleepy", 0.82, 7), "graeber_lauf": ("sleepy", 0.82, 11), "graeber_hin": ("disgusted", 0.82, 754), "graeber_unten": ("sleepy", 0.82, 7),
    "graeber_tot": ("sleepy", 0.82, 7), "glocke_tuer": ("neutral", 0.70, 256), "glocke_auf": ("neutral", 0.60, 7), "glocke_wo": ("neutral", 0.68, 893),
    "glocke_da": ("sleepy", 0.72, 7), "glocke_atem": ("neutral", 0.72, 11), "glocke_tot": ("angry", 0.80, 284), "abt_tuer": ("neutral", 0.74, 7),
    "abt_auf": ("neutral", 0.74, 579), "abt_nichts": ("neutral", 0.74, 7), "abt_wo": ("neutral", 0.74, 7), "abt_brueder": ("angry", 0.74, 859),
    "abt_brueder_f": ("neutral", 0.74, 7), "abt_gewusst": ("neutral", 0.90, 591), "abt_tot": ("neutral", 0.74, 515), "ambros_e1": ("neutral", 0.82, 7),
    "ambros_e2": ("neutral", 0.82, 7), "ambros_e3": ("neutral", 0.78, 7), "ambros_e4": ("disgusted", 0.82, 927), "ambros_n0": ("whisper", 0.74, 584),
    "ambros_n1": ("whisper", 0.90, 970), "ambros_n2": ("whisper", 0.74, 390), "ambros_k1": ("neutral", 0.90, 228), "ambros_k2": ("neutral", 0.78, 7),
    "ambros_k3": ("angry", 0.74, 652), "ambros_flieh": ("neutral", 0.90, 35), "pfand_auf": ("angry", 0.80, 806), "pfand_name": ("angry", 0.62, 778),
    "pfand_knie": ("angry", 0.62, 7), "pfand_tot": ("angry", 0.62, 7), "sterbend_1": ("sleepy", 0.82, 601), "sterbend_2": ("sleepy", 0.72, 615),
    "beichte_1": ("neutral", 0.78, 11), "beichte_2": ("neutral", 0.78, 7), "beichte_3": ("neutral", 0.78, 7), "kaefig_1": ("whisper", 0.90, 744),
    "kaefig_2": ("angry", 0.88, 897), "schaedel_1": ("whisper", 0.70, 7), "schaedel_2": ("whisper", 0.88, 558), "schaedel_3": ("whisper", 0.74, 638),
    "fluester_1": ("whisper", 0.74, 892), "fluester_2": ("whisper", 0.90, 577), "fluester_3": ("whisper", 0.74, 897), "fluester_4": ("whisper", 0.82, 525),
}

# ---- Lachen und Atmen: Aufnahme, von, bis (s), Band (0.6 = nur 60 % so schnell, dafuer tiefer und groesser), Knurren -----------------------------------
def band(n, von, bis, k, knurr=0.0):
    import glob, soundfile as sf
    x, sr = sf.read(glob.glob(os.path.join(os.environ.get("ESC50", "."), n + "-*.wav"))[0]); x = ss.resample_poly(x[int(von * sr):int(bis * sr)], SR, sr); m = int(.012 * SR); x[:m] *= np.linspace(0, 1, m); x[-m:] *= np.linspace(1, 0, m)
    x = ss.resample(x / np.abs(x).max() * .9, int(len(x) / k)); return knurren(x, pw.harvest(x, SR, f0_floor=40.0, f0_ceil=500.0, frame_period=TAKT)[0], knurr)
LACHEN = {                                                          # Eneasz, scottemoil, UncleSigmund, dlovere; der Pfandherr ist der Pfarrer, nur viel tiefer, und noch einer lacht mit
    "keller_lacht": lambda: hell(saett(nass(band("3-119459-A", .02, 1.75, .6, .5), .25), 1.8), 4), "graeber_lacht": lambda: hell(saett(filt(band("5-263775-A", 0, 2.25, .66, .3), "high", 60), 1.6), 5),
    "glocke_lacht": lambda: hell(filt(band("1-30709-A", 0, 2.4, .62), "high", 50), 4), "ambros_lacht": lambda: hell(saett(band("4-167571-A", 0, 2.36, .86, .1), 1.4), 5),
    "pfand_lacht": lambda: hell(saett(legen((band("4-167571-A", 0, 2.36, .6, .2), 0, 1), (band("4-167571-A", 0, 2.36, .9), .07, .5), (band("3-119459-A", 1.95, 3.9, .52), .25, .8)), 1.7), 7),
}

def ton(name, wer, text, *wahl): return rand(pegel(LACHEN[name]() if name in LACHEN else globals()["W_" + wer](text, *(wahl or WAHL.get(name, ())))))

def tabelle(pfad):                                                  # SAETZE aus stimmen.js lesen: name: ["wer", "Text", ...]
    s = open(pfad, encoding="utf-8").read(); s = s[s.index("var SAETZE"):]; s = s[:s.index("\n};")]
    return [(m[1], m[2], m[3]) for m in re.finditer(r'^\s*(\w+): \["(\w+)", "([^"]*)"', s, re.M)]

def mp3(x):
    roh = (np.clip(x, -1, 1) * 32767).astype("<i2").tobytes()
    return subprocess.run(["ffmpeg", "-v", "error", "-f", "s16le", "-ar", str(SR), "-ac", "1", "-i", "-", "-c:a", "libmp3lame", "-b:a", "32k", "-map_metadata", "-1", "-id3v2_version", "0", "-write_xing", "0", "-f", "mp3", "-"], input=roh, stdout=subprocess.PIPE, check=True).stdout

if __name__ == "__main__":
    if len(sys.argv) < 2: sys.exit(__doc__ or "Aufruf: stimmen.py <Modellordner> [Name ...]")
    MODELL = os.path.join(sys.argv[1], "de_DE-thorsten_emotional-medium.onnx"); js = os.path.join(HIER, "..", "js"); ziel = os.path.join(js, "stimmen_daten.js"); nur = set(sys.argv[2:])
    alt = json.loads(open(ziel, encoding="utf-8").read().split("STIMMEN = ", 1)[1].split(";\n", 1)[0]) if nur and os.path.exists(ziel) else {}
    aus, worte = {}, {}
    for name, wer, text in tabelle(os.path.join(js, "stimmen.js")):
        worte[name] = text
        if nur and name not in nur and name in alt: aus[name] = alt[name]; continue
        aus[name] = base64.b64encode(mp3(ton(name, wer, text))).decode(); print(name, len(aus[name]) // 1024, "kB")
    with open(ziel, "w", encoding="utf-8") as f:
        f.write("// stimmen_daten.js — die gesprochenen Saetze als MP3, in Text verpackt. Erzeugt von werkzeug/stimmen.py; nicht von Hand aendern.\n// Stimme: Thorsten (emotional), thorsten-voice.de, CC0.\nvar STIMMEN = " + json.dumps(aus, indent=0, ensure_ascii=False) + ";\n// Was darin gesagt wird; tests/zehnte_regeln.mjs vergleicht es mit der Tabelle in stimmen.js.\nvar STIMMEN_TEXT = " + json.dumps(worte, ensure_ascii=False) + ";\n")
    print("zusammen", os.path.getsize(ziel) // 1024, "kB")
