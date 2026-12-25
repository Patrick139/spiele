#!/usr/bin/env python3
# instrumente.py — macht aus freien Aufnahmen echter Instrumente die Klangdateien in ton/ (MP3 als Text, damit das Spiel ohne Server laeuft).
#
# Woher die Aufnahmen sind (alle CC0, also gemeinfrei):
#   Gitarre (Stahlsaiten, Martin HD-28)  Jeff Learman, github.com/sfzinstruments/Discord-SFZ-GM-Bank, "026-Acoustic Guitar (steel)"
#   Streicher, grosse Trommel, Metall  VSCO 2 Community Edition, github.com/sgossner/VSCO-2-CE
#   Orgel, Psalter, Rahmentrommel, Darbuka, Gong, Glocken, Didgeridoo, gestrichenes Trommelfell   VCSL, github.com/sgossner/VCSL
#   Moenche und Stoehnen             gesprochen von der freien Stimme "Thorsten, emotional", zerlegt und neu gebaut wie in stimmen.py
#   Blitz, Donner, Tiere, Tueren, Klopfen, Holz, Glas, Kirchenglocke   einzelne Aufnahmen von freesound.org, von ihren Urhebern als CC0 freigegeben;
#                                    geholt aus der Sammlung ESC-50 (github.com/karolpiczak/ESC-50, dort steht in LICENSE zu jeder Datei Urheber und Lizenz)
#   Feuer, Wind, Gruft               hier gerechnet
#
#   pip install piper-tts pyworld scipy numpy soundfile       (und ffmpeg mit libmp3lame)
#   python3 werkzeug/instrumente.py <Ordner mit den Sammlungen, je als Besitzer/Name wie bei GitHub> <Ordner mit de_DE-thorsten_emotional-medium.onnx> [Gruppe ...]
#
# Lange Toene bekommen eine Schleife: Der Ton laeuft ab Stelle a bis b und springt nach a zurueck; vor b ist er in das ueberblendet, was
# auf a folgt. Der Ablageort heisst nach der Fassung (gitarre1.js): Die Offline-Ablage (sw.js) holt eine Datei in ton/ nur einmal, eine
# neue Fassung braucht also eine neue Nummer (FASSUNG hier und KLANG_FASSUNG in js/instrumente.js).
import base64, glob, os, struct, subprocess, sys, warnings
import numpy as np, scipy.signal as ss, soundfile as sf
warnings.filterwarnings("ignore")
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER)
SR, FASSUNG = 44100, 1
QUELLE = {}
N = dict(C=0, D=2, E=4, F=5, G=7, A=9, B=11)
def midi(s):                                                       # "F#3" -> 54
    return N[s[0]] + (1 if "#" in s else 0) + 12 * (int(s[-1]) + 1)

# ---- Aufnahmen zurechtschneiden ----------------------------------------------------------------------------------------------------
def filt(x, art, f, ordnung=2): return ss.sosfiltfilt(ss.butter(ordnung, np.array(f) / (SR / 2), art, output="sos"), x)
def lade(p):
    x, sr = sf.read(p, always_2d=True); x = x.mean(1)
    if sr != SR: x = ss.resample_poly(x, SR, sr)
    return x
def anfang(x, tief=30):                                            # Stille davor weg, Grummeln weg
    x = filt(x, "high", tief); i = np.argmax(np.abs(x) > 0.012 * np.abs(x).max()); return x[max(0, i - int(.003 * SR)):]
def laut(x):                                                       # Lautheit, wie das Ohr sie gewichtet (grob nach K-Kurve)
    y = filt(x, "high", 60) + .6 * filt(x, "high", 1500); return np.sqrt(np.mean(y ** 2)) + 1e-9
def raender(x, vorn=.002, hinten=.15):
    x = x.copy(); a, b = int(vorn * SR), min(len(x) // 2, int(hinten * SR)); x[:a] *= np.linspace(0, 1, a); x[-b:] *= np.cos(np.linspace(0, np.pi / 2, b)) ** 2; return x
def kurz(x, dauer, hinten=None, ziel=None):                        # ein Schlag oder gezupfter Ton, laenger ausklingend als noetig
    x = anfang(x)[:int(dauer * SR)]; x = raender(x, .001, hinten or min(1.2, dauer * .45))
    if ziel: x = x * ziel / laut(x[:int(.6 * SR)])
    s = np.abs(x).max(); return x * min(.95 / s, 1) if ziel else x / s * .95
def lang(x, ab=.9, laenge=(2.4, 4.6), blende=.25, ziel=.11):      # gehaltener Ton mit Schleife; gibt Ton und (a, b) in s zurueck
    x = anfang(x); a = int(ab * SR); w = int(.12 * SR); bis = min(int((ab + laenge[1]) * SR), len(x) - int(.45 * SR)); von = min(int((ab + laenge[0]) * SR), bis - 10)
    k = x[a:a + w]; best = (-9, bis)
    for grob in range(von, bis, 40):
        q = x[grob:grob + w]; c = np.dot(k, q) / (np.linalg.norm(k) * np.linalg.norm(q) + 1e-9)
        if c > best[0]: best = (c, grob)
    for b in range(best[1] - 40, best[1] + 41):
        q = x[b:b + w]; c = np.dot(k, q) / (np.linalg.norm(k) * np.linalg.norm(q) + 1e-9)
        if c > best[0]: best = (c, b)
    r, b = best; n = min(int(blende * SR), a - 10); u = np.linspace(0, 1, n); gleich = max(0, r)       # gleiche Phase: gerade blenden, sonst mit gleicher Leistung
    ein = gleich * u + (1 - gleich) * np.sin(u * np.pi / 2); aus = gleich * (1 - u) + (1 - gleich) * np.cos(u * np.pi / 2)
    y = x[:b + int(.09 * SR)].copy(); y[b - n:b] = x[b - n:b] * aus + x[a - n:a] * ein; y[b:] = x[a:a + len(y) - b]
    y = raender(y, .002, .004); y *= ziel / laut(y[a:b]); s = np.abs(y).max(); return (y * (.95 / s) if s > .95 else y), (a / SR, b / SR)
def mp3(x, guete=5, rate=SR):
    r = subprocess.run(["ffmpeg", "-v", "error", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-ar", str(rate), "-c:a", "libmp3lame", "-q:a", str(guete), "-f", "mp3", "-"], input=x.astype(np.float32).tobytes(), stdout=subprocess.PIPE, check=True)
    return r.stdout

# ---- Die Gruppen: name -> Liste von (Tonhoehe oder None, Ton, Schleife oder None) --------------------------------------------------
def aus(ort, muster):
    l = sorted(glob.glob(os.path.join(QUELLE[ort], muster)));
    if not l: raise SystemExit("Nicht gefunden: " + muster)
    return lade(l[0])
def schleifenstelle(p):                                             # die Sammlung merkt sich in der WAV-Datei, welches Stueck man wiederholen kann (smpl)
    d = open(p, "rb").read(); i = d.index(b"smpl") + 8; return struct.unpack("<2I", d[i + 44:i + 52])
def gezupft(p, m, dauer, cent):                                     # Stahlsaite: die Aufnahme ist kurz, der Rest ist ihre Schleife, die ausklingt wie der Anfang
    x = lade(p); a, b = schleifenstelle(p); y = np.concatenate([x[:b]] + [x[a:b]] * (int(dauer * SR) // (b - a) + 1)); t = np.arange(len(y)) / SR; pe = lambda u: 20 * np.log10(np.sqrt(np.mean(x[int(u * SR):int((u + .12) * SR)] ** 2)) + 1e-9)
    e = a / SR; faellt = np.clip((pe(.2) - pe(max(.35, e - .15))) / max(.15, e - .35), 5, 11); y *= 10 ** (-np.maximum(0, t - e) * faellt / 20); return kurz(ss.resample(y, int(len(y) * 2 ** (cent / 1200))), dauer, dauer * .5, .12)
def gruppe_gitarre():
    r = []
    for m, cent in ((40, -14), (43, -9), (46, -9), (49, -12), (52, -9), (55, -7), (58, -12), (61, -11), (64, -15), (68, -12), (71, -12), (74, -14), (77, -12), (80, -14), (83, -16)):      # so viel sind die Aufnahmen zu tief
        r.append((m, gezupft(glob.glob(os.path.join(QUELLE["martin"], "MartinGM2_%03d_*.wav" % m))[0], m, 4.4 if m < 50 else 3.6 if m < 62 else 2.8 if m < 72 else 2.2, cent), None))
    return {"git": r}, 5, SR
def gruppe_saiten():
    ce, kb, vl = "Strings/Cello Section/", "Strings/Solo Contrabass/", "Strings/Solo Violin/"; r = {}
    ton = lambda p, m, **k: (m,) + lang(aus("vsco", p), **k)
    r["cel"] = [ton(ce + "susvib/susvib_" + n + "_v3_1.wav", m, ab=1.3, blende=.4) for n, m in (("C1", 36), ("G1", 43), ("B1", 47), ("F2", 53), ("A2", 57), ("C3", 60), ("E3", 64))]
    r["kb"] = [ton(kb + "SusNV/BKCtbss_SusNV_" + n + "_v3_rr1.wav", m, ab=1.2) for n, m in (("F#0", 30), ("A#0", 34), ("D1", 38), ("A1", 45))]
    r["zit"] = [ton(ce + "trem/trem_" + n + "_v2_1.wav", m, ab=1.0, blende=.4) for n, m in (("G1", 43), ("D2", 50), ("A2", 57), ("E3", 64))] + [ton(vl + "Trem/LLVln_trem_" + n + "_v2_rr1.wav", m, ab=.8, blende=.35) for n, m in (("C4", 72), ("G4", 79))]
    r["kbz"] = [ton(kb + "Trem/BKCtbss_Trem_" + n + "_v2_rr1.wav", m, ab=.8, blende=.3) for n, m in (("C1", 36),)]
    r["spi"] = [(m, kurz(aus("vsco", ce + "spic/spic_" + n + "_v2_RR1.wav"), .75, .4, .16), None) for n, m in (("C1", 36), ("E1", 40), ("G1", 43), ("B1", 47), ("F2", 53), ("A2", 57))]
    r["piz"] = [(m, kurz(aus("vsco", kb + "Pizz/BKCtbss_Pizz_" + n + "_v3_rr1.wav"), 1.9, 1, .16), None) for n, m in (("E0", 28), ("A#0", 34), ("C1", 36), ("E1", 40))]
    r["psa"] = [(m,) + lang(aus("vcsl", "Chordophones/Zithers/Psaltery*/LongBow/BowedPsaltery_" + n + "_*.wav"), ab=1.2, laenge=(1.6, 3), blende=.3, ziel=.07) for n, m in (("A#3", 70), ("D4", 74), ("F#4", 78))]
    return r, 6, 32000
def gruppe_trommeln():
    g, v, r = "VSCO 1 Percussion/drums/other/ethnic/giant/", "Membranophones/Struck Membranophones/", {}
    def s(name, ort, muster, dauer, hinten=None): r[name] = [(None, kurz(aus(ort, muster), dauer, hinten), None)]
    for i, n in enumerate(("mallet/*ff_1", "mallet/*ff_2", "mallet/*mf_1", "mallet/*pp_1")): s("gross%d" % (i + 1), "vsco", g + n + ".wav", 1.4)
    for i, n in enumerate(("hand/*ff_1", "hand/*f_2", "hand/*mp_2", "hand/*p_1")): s("hand%d" % (i + 1), "vsco", g + n + ".wav", .8)
    for i, n in enumerate(("sticks/*hit_f_2", "sticks/*mf_1", "sticks/*mp_1")): s("stock%d" % (i + 1), "vsco", g + n + ".wav", .9)
    s("rand1", "vsco", g + "*rimshot_1.wav", .4); s("rand2", "vsco", g + "*rimshot_3.wav", .4)
    s("rahmen1", "vcsl", v + "Frame Drum/HDrumL_Hit_v3_rr1*", 1.6); s("rahmen2", "vcsl", v + "Frame Drum/HDrumL_Hit_v3_rr2*", 1.6); s("rahmen3", "vcsl", v + "Frame Drum/HDrumL_HitMuted_v3_rr1*", .7); s("rahmen4", "vcsl", v + "Frame Drum/HDrumS_Hit_v3_rr1*", 1); s("rahmen5", "vcsl", v + "Frame Drum/HDrumS_HitMuted_v3_rr2*", .5)
    for i in range(1, 6): s("darb%d" % i, "vcsl", v + "Darbuka/Darbuka_%d_hit_vl2_rr1.wav" % i, .6)
    s("pauke1", "vcsl", v + "Timpani 1/Hit/Timpani1_Hit_v4_rr1*", 2.4); s("pauke2", "vcsl", v + "Timpani 1/Hit/Timpani3_Hit_v3_rr1*", 2.2); s("wirbel", "vcsl", v + "Timpani 1/Roll/Timpani2_Roll_v3*", 5, 1.2)
    s("klotz1", "vcsl", "Idiophones/Struck Idiophones/Slit Drum/LogDrumLo_MedM_v3*", .6); s("klotz2", "vcsl", "Idiophones/Struck Idiophones/Slit Drum/LogDrumHi_MedM_v3*", .5)
    s("knochen1", "vsco", "Percussion/Claves1_Hit_v1_rr1*", .3); s("knochen2", "vsco", "Percussion/Claves1_Hit_v2_rr2*", .3)
    return r, 6, 32000
def gruppe_kirche():
    from stimmen import groesser; o, r = "Aerophones/Edge-blown Aerophones/Pipe Organ/", {}
    r["org"] = [(m,) + lang(aus("vcsl", o + "Quiet/NT5_Man3Quiet_" + n + "_rr1.wav"), ab=1.4, blende=.3, ziel=.1) for n, m in (("C2", 48), ("F#2", 54), ("C3", 60), ("F#3", 66), ("C4", 72))]
    r["ped"] = [(m,) + lang(aus("vcsl", o + "Quiet Pedal/NT5_PedalQuiet_" + n + "_rr1.wav"), ab=1.4, blende=.3, ziel=.12) for n, m in (("C1", 36), ("F#1", 42), ("C2", 48))]
    r["orl"] = [(m,) + lang(aus("vcsl", o + "Loud/Rode_Man3Open_" + n + ".wav"), ab=1.1, laenge=(1.8, 3), blende=.3, ziel=.12) for n, m in (("C2", 48), ("F#2", 54), ("C3", 60), ("F#3", 66), ("C4", 72))]        # volles Werk
    r["pel"] = [(m,) + lang(aus("vcsl", o + "Loud Pedal/Rode_Pedal_" + n + ".wav"), ab=1.1, laenge=(1.8, 3), blende=.3, ziel=.13) for n, m in (("C1", 36), ("F#1", 42))]
    r["glo"] = [(m, kurz(aus("vcsl", "Idiophones/Struck Idiophones/Tubular Bells 1/chimes_" + n + ".wav"), 6, 3.4, .08), None) for n, m in (("C3_pp_rr2", 60), ("F#3_p_rr1", 66), ("C4_p_rr1", 72))]
    r["cho"] = [(m,) + lang(moenche("Aaaaah.", "Ooooooh.", m), ab=1.6, blende=.5, ziel=.1) for m in (38, 43, 48, 53, 58)]
    r["sum"] = [(m,) + lang(moenche("Mmmmmh.", "Uuuuuh.", m), ab=1.6, blende=.5, ziel=.09) for m in (38, 45, 52)]
    r["mann"] = [(m,) + lang(moenche("Mmmmmh.", "Mmmmmh.", m, 4, 1), ab=1, laenge=(.9, 1.7), blende=.3, ziel=.1) for m in (43, 49)]                          # einer allein, der vor sich hin summt
    return r, 5, 32000
def gruppe_dunkel():
    v, r = "Membranophones/Struck Membranophones/Bass Drum 2/", {}
    def s(name, ort, muster, dauer, hinten=None, f=lambda x: x): r[name] = [(None, kurz(f(aus(ort, muster)), dauer, hinten), None)]
    s("fell1", "vcsl", v + "bassdrum_rub10.wav", 7.5, 3); s("fell2", "vcsl", v + "bassdrum_rub12.wav", 7.5, 3); s("fell3", "vcsl", v + "bassdrum_rub7.wav", 4.6, 2)          # ein Gummiball reibt am Trommelfell: klagt wie ein grosses Tier
    s("gong1", "vcsl", "Idiophones/Struck Idiophones/Gong 1/gong_f.wav", 7, 5); s("gong2", "vcsl", "Idiophones/Struck Idiophones/Gong 1/gong_p.wav", 6, 4); s("gongkratz", "vcsl", "Idiophones/Struck Idiophones/Gong 1/gong_scrape_mf.wav", 6, 3)
    s("becken1", "vsco", "Percussion/susCymb1-bow-1.wav", 7, 3.5); s("becken2", "vsco", "Percussion/susCymb1-bow-4.wav", 5.5, 3); s("kratz", "vsco", "Percussion/susCymb1-scrape1*", 5, 2.5); s("schwell", "vsco", "Percussion/susCymb1-cresc-Median*", 6.5, 3)
    s("eisen1", "vcsl", "Idiophones/Struck Idiophones/Brake Drum/BrakeDrum1_Hammer_v2*", 1.6); s("eisen2", "vcsl", "Idiophones/Struck Idiophones/Brake Drum/BrakeDrum1_YarnM_v3*", 1.8); s("amboss", "vcsl", "Idiophones/Struck Idiophones/Anvil/Anvil_Hit2_v2*", 1.6)
    s("didge1", "vcsl", "Aerophones/Lip Aerophones/Didgeridoo/Didgeridoo1_Sus3*", 7, 2.5); s("didge2", "vcsl", "Aerophones/Lip Aerophones/Didgeridoo/Didgeridoo1_Phrase5*", 8, 2.5)
    for i, q in enumerate(STOEHNEN): r["stoehn%d" % (i + 1)] = [(None, max((stoehnen(*q) for _ in range(VERSUCHE)), key=RICHTER), None)]
    return r, 6, 32000
def gruppe_luft():
    return {"feuer": [(None,) + schleife(feuer(21.6))], "wind": [(None,) + schleife(wind(26))], "gruft": [(None,) + schleife(gruft(22))]}, 6, 32000

# ---- Natur: Blitz und Donner, Tiere, Holz, Tueren ... Nummer der Aufnahme bei freesound.org steckt im Dateinamen (5-156999-A -> 156999) --------------
def roh(n, von, bis, halb=0, ein=.004, hinten=.15):                 # Ausschnitt; halb: Halbtoene hoeher oder tiefer, wie ein Tonband, das schneller oder langsamer laeuft
    x = filt(aus("esc", n + "-*.wav")[int(von * SR):int(bis * SR)], "high", 35); x = ss.resample(x, int(len(x) * 2 ** (-halb / 12))) if halb else x; return raender(x / np.abs(x).max() * .95, ein, hinten)
def mischen(*l):                                                   # (Ton, Beginn in s, Anteil)
    y = np.zeros(max(int(v * SR) + len(x) for x, v, _ in l))
    for x, v, p in l: y[int(v * SR):int(v * SR) + len(x)] += x * p
    return y / np.abs(y).max() * .95
def riss(dauer, saat, dichte, rauh, tief, brumm):                   # eine Entladung in der Luft: dichtes Knistern, dessen Staerke wild schwankt, dazu ein flackerndes Brummen
    g = np.random.default_rng(saat); n = int(dauer * SR); t = np.arange(n) / SR; lp = lambda f: (lambda q: q / q.std())(ss.sosfiltfilt(ss.butter(1, f / (SR / 2), output="sos"), g.normal(0, 1, n))); h = np.exp(-t / (dauer * .4)) * np.clip(np.exp(.9 * lp(rauh)), 0, 6); y = np.zeros(n + 4000)
    for _ in range(g.poisson(dichte * dauer)): i = int(g.beta(1, 1.8) * n); l = int(np.exp(g.normal(np.log(26), .7))) + 3; m = l * 6; y[i:i + m] += g.normal(0, 1, m)[:len(y) - i] * np.exp(-np.arange(m) / l)[:len(y) - i] * g.exponential(1)
    y = y[:n] * h; y = filt(y, "high", tief) + .3 * filt(y, "band", [250, 1500]); b = np.sign(np.sin(2 * np.pi * np.cumsum(100 * (1 + .12 * lp(40))) / SR)) * h; return raender((lambda q: q / np.abs(q).max())(y / np.abs(y).max() + brumm * filt(b, "band", [300, 5000]) / np.abs(b).max()), .0005, .05)
def gruppe_natur():
    r = {}; donner = lambda bis, halb, hinten: roh("5-156999-A", 1.0, bis, halb, .001, hinten)                                     # chrscrwfrd18
    def s(name, *l): r[name] = [(None, l[0] if len(l) == 1 else mischen(*l), None)]
    s("blitz1", (riss(.5, 338, 1900, 109, 2170, .2), 0, .82), (donner(2.2, -1.2, .8), .1, .51)); s("blitz2", (riss(.47, 358, 2100, 90, 2520, .5), 0, .99), (donner(2.1, -1.2, .8), .03, .72)); s("donner", roh("5-156999-A", .95, 5, -2, .003, 1.8))
    s("baer", roh("2-158746-C", 0, 1.7, -11, .01, .35)); s("wolf", roh("1-208757-E", 3.2, 4.1, -4, .01, .2)); s("bruell", (roh("1-208757-E", 3.2, 4.1, -6, .01, .3), 0, .9), (roh("2-158746-C", 0, 1.1, -7, .01, .3), .03, .8)); s("grunz", roh("3-257858-A", 2.75, 3.75, -4))      # Schweine von felix.blume und tompallant
    s("holz", roh("3-158476-A", 2.6, 3.8, -12, .002, .4)); s("glas", roh("2-173618-A", 0, 1.6, 0, .001, .5)); s("klopf", roh("5-235644-A", .1, 1.8, -2)); s("poch", roh("3-144510-A", .03, .95, -4))                                           # SoundCollectah, gevaroy, Coonick, FreqMan
    s("tuer1", roh("2-91912-B", 1.2, 2.4, -8, .02, .2)); s("tuer2", roh("1-51805-G", 2.0, 3.2, -10, .02, .4))                                                                          # Filipe Chagas, kyles
    s("turm", roh("5-219044-A", 1.45, 4.9, 0, .002, 2)); s("kraehe1", roh("1-75162-A", .02, .95)); s("kraehe2", roh("4-188287-A", 0, 1.5)); s("eule", roh("2-117271-A", 0, .55, -5, .004, .12))       # JarredGibb, nigelcoop, pepv, polipa (ein Hund, tiefer: klingt wie eine Eule)
    return r, 5, 32000

# ---- Moenche: zwoelf Kehlen auf einem Ton ------------------------------------------------------------------------------------------
_mund = {}
def mund(text, art="sleepy"):
    import stimmen as W
    if (text, art) not in _mund:
        f0, sp, ap = W.zerlegen(W.sprich(text, art, .5, 7)); an = np.where(f0 > 0)[0]; e = np.log(sp.sum(1) + 1e-12); an = an[e[an] > e[an].max() - 2.2]; q = sp[an]; _mund[(text, art)] = (q / q.sum(1, keepdims=True), ap[an])
    return _mund[(text, art)]
def moenche(vokal1, vokal2, m, dauer=8.5, zahl=12):
    import pyworld as pw, stimmen as W
    g = np.random.default_rng(m); n = int(dauer * 1000 / W.TAKT); t = np.arange(n) * W.TAKT / 1000; s = np.zeros(int(dauer * W.SR) + W.SR); (s1, a1), (s2, a2) = mund(vokal1), mund(vokal2)
    for k in range(zahl):
        lp = lambda f: ss.sosfiltfilt(ss.butter(2, f / (500 / W.TAKT), output="sos"), g.normal(0, 1, n)); mix = np.clip(.45 + .5 * lp(.3) * 6 + g.uniform(-.2, .2), 0, 1)[:, None]
        i1, i2 = (np.clip((len(q) - 1) * (.5 + .3 * lp(.6) * 5), 0, len(q) - 1).astype(int) for q in (s1, s2)); sp = np.exp(np.log(s1[i1] + 1e-14) * (1 - mix) + np.log(s2[i2] + 1e-14) * mix); ap = a1[i1] * (1 - mix) + a2[i2] * mix
        f = 440 * 2 ** ((m - 69) / 12) * 2 ** ((g.normal(0, 9) + 7 * lp(.8) * 6 + g.uniform(5, 14) * np.sin(2 * np.pi * g.uniform(4.4, 5.6) * t + g.uniform(0, 6))) / 1200)
        y = pw.synthesize(f.astype(np.float64), W.groesser(sp * (1 + .15 * lp(1.5) * 4)[:, None] ** 2 + 1e-16, g.uniform(.86, 1.06)), np.clip(W.groesser(ap, 1.0) + .04, 0, 1), W.SR, W.TAKT); y /= np.sqrt(np.mean(y ** 2)) + 1e-9
        ein = int(g.uniform(0, .22) * W.SR); a = int(g.uniform(.25, .6) * W.SR); y[:a] *= np.linspace(0, 1, a) ** 1.3; s[ein:ein + len(y)] += y[:len(s) - ein] * g.uniform(.6, 1)
    return ss.resample_poly(s[:int(dauer * W.SR)], SR, W.SR)

# ---- Stoehnen: gesprochene Laute, tiefer, laenger, rauer. Ausgesucht mit einem Erkennungsmodell, das darin am ehesten "Groan" hoert ------------
VERSUCHE, RICHTER = 1, lambda y: 0                                   # Kein Lauf klingt wie der vorige. Wer ein Erkennungsmodell hat, laesst mehrere Versuche machen und den besten nehmen.
STOEHNEN = [                                                         # Text, Art, Tempo, Zufall, Dehnung, Hoehe, Spanne, Koerper, Knurren, Atem, Zittern
  ("Oooh. Aaaah.", "angry", 0.516, 47, 1.12, 0.844, 0.84, 0.826, 0.11, 0.36, 0.011),
  ("Oooorh.", "angry", 0.600, 44, 1.90, 0.700, 1.20, 0.800, 0.20, 0.50, 0.020),
  ("Oooorh.", "angry", 0.572, 56, 1.78, 0.776, 1.25, 0.891, 0.65, 0.44, 0.009),
  ("Haaa, uuuh.", "angry", 0.550, 56, 1.60, 0.620, 1.40, 0.800, 0.30, 0.45, 0.018),
  ("Haaa, uuuh.", "angry", 0.495, 56, 1.15, 0.757, 1.49, 0.846, 0.54, 0.39, 0.018),
  ("Hhhuuuh.", "angry", 0.695, 38, 1.31, 0.916, 1.00, 0.831, 0.72, 0.35, 0.005),
  ("Oooh. Aaaah.", "angry", 0.520, 47, 1.50, 0.700, 1.10, 0.800, 0.10, 0.50, 0.015),
  ("Oh, oh, oooh.", "angry", 0.472, 39, 1.30, 0.911, 1.18, 0.930, 0.40, 0.13, 0.024),
  ("Oh, oh, oooh.", "angry", 0.712, 30, 1.36, 0.682, 1.53, 0.795, 0.76, 0.32, 0.016),
  ("Hhhuuuh.", "drunk", 0.588, 29, 1.62, 0.834, 0.89, 0.760, 0.14, 0.34, 0.025),
  ("Oooh. Aaaah.", "angry", 0.516, 47, 1.70, 0.500, 0.84, 0.740, 0.55, 0.36, 0.011),
  ("Oooorh.", "angry", 0.572, 56, 2.00, 0.460, 1.25, 0.720, 0.60, 0.44, 0.009),
  ("Haaa, uuuh.", "angry", 0.495, 56, 1.90, 0.520, 1.49, 0.760, 0.35, 0.39, 0.018)]
def stoehnen(text, art, tempo, saat, dehn, hoch, spanne, gross, knurr, atem, zitter):
    import pyworld as pw, stimmen as W
    dehnen = lambda m, n: (lambda i: (lambda a, f: m[a] * (1 - f) + m[np.minimum(a + 1, len(m) - 1)] * f)(np.floor(i).astype(int), (i - np.floor(i))[:, None]))(np.linspace(0, len(m) - 1, n))
    f0, sp, ap = W.zerlegen(W.sprich(text, art, tempo, saat)); n = int(len(f0) * dehn); g = np.random.default_rng(saat); an = f0 > 0; m = np.exp(np.mean(np.log(f0[an]))); u = np.linspace(0, len(f0) - 1, n)
    fi = np.interp(u, np.arange(len(f0)), np.where(an, f0, m)); v = np.interp(u, np.arange(len(f0)), an.astype(float)) > .5; lp = lambda f: ss.sosfiltfilt(ss.butter(2, f / (500 / W.TAKT), output="sos"), g.normal(0, 1, n))
    f = np.where(v, np.maximum(m * (fi / m) ** spanne * hoch * (1 + zitter * lp(20) * 4 + .05 * lp(2.5) * 5), 32), 0); a = dehnen(ap, n); a = np.clip(a + atem * (1 - a), 0, 1)
    y = pw.synthesize(f.astype(np.float64), W.groesser(np.maximum(dehnen(sp, n), 1e-16), gross), np.clip(W.groesser(a, gross), 0, 1), W.SR, W.TAKT); y = W.knurren(y, f, knurr, saat); y = np.tanh(y / (np.abs(y).max() + 1e-9) * 1.6)
    k = np.where(np.abs(y) > .02)[0]; y = y[max(0, k[0] - 300):k[-1] + 900]; y = ss.resample_poly(y, SR, W.SR); return raender(y / np.abs(y).max() * .95, .03, .25)

# ---- Feuer, Wind, Gruft --------------------------------------------------------------------------------------------------------------
def schleife(x, blende=1.6):                                        # Anfang und Ende gehen ineinander ueber
    n = int(blende * SR); y = x[:-n].copy(); u = np.linspace(0, np.pi / 2, n); y[:n] = x[:n] * np.sin(u) + x[-n:] * np.cos(u); r = int(.09 * SR); y = np.concatenate([y, y[:r]]); return y / np.abs(y).max() * .9, (0.0, (len(y) - r) / SR)
def _zufall(saat, n):
    g = np.random.default_rng(saat); lp = lambda f: (lambda q: q / q.std())(ss.sosfiltfilt(ss.butter(2, f / (SR / 2), output="sos"), g.normal(0, 1, n))); return g, lp
FEUER_SAAT = 36
def feuer(dauer):                                                   # Glut, die flattert, leises Zischen, und Knacken in Schueben: ein Knall, dann eine Handvoll kleinere. Gleichmaessig verteilt klaenge es wie Regen
    n = int(dauer * SR); g, lp = _zufall(FEUER_SAAT, n); t = 0
    y = filt(g.normal(0, 1, n), "band", [47, 310]) * .095 * np.clip(1 + .45 * lp(6.5), .03, 3) + filt(g.normal(0, 1, n), "band", [600, 7000], 1) * .021 * np.clip(1 + .6 * lp(1.5), .1, 3)
    def knack(t, a):
        i = int(t * SR); l = int(np.exp(g.normal(np.log(.0018), .5)) * SR) + 2; m = l * 8; k = np.arange(m)
        if i + m >= n: return
        q = g.normal(0, 1, m) * np.exp(-k / l); q = ss.sosfilt(ss.butter(1, [g.uniform(500, 2200) / (1 + .5 * a) / (SR / 2), g.uniform(6000, 16000) / (SR / 2)], "band", output="sos"), q); q /= np.abs(q).max() + 1e-9
        if a > 2.17: q = q + .7 * np.sin(2 * np.pi * g.uniform(110, 320) * k / SR) * np.exp(-k / (l * 3))
        y[i:i + m] += q * min(1.4, .16 * a)
    while t < dauer - .2:
        t += g.exponential(1); a = np.exp(g.normal(0, 1.06)); knack(t, a * 1.6); u = t
        for j in range(g.poisson(7 * min(3, a))): u += g.exponential(.027 * (1 + j * .35)); knack(u, np.exp(g.normal(-.5, 1.06)) * a ** .4)
    t = 0
    while t < dauer - .2: t += g.exponential(.12); knack(t, np.exp(g.normal(-1.1, .7)))
    return y
WIND_SAAT = 11
def wind(dauer):                                                    # tiefes Rauschen, das flattert und in Boeen kommt; darueber ein leises Heulen
    n = int(dauer * SR); g, lp = _zufall(WIND_SAAT, n); boe = np.clip(.62 + .38 * lp(.51), .08, 1.6); y = filt(g.normal(0, 1, n), "band", [59, 316]) * np.clip(1 + .38 * lp(8.6), .05, 3) * boe ** 1.4 + .074 * filt(g.normal(0, 1, n), "band", [316, 1580], 1) * boe ** 2.2
    b = 1024; w = np.hanning(b * 2); k = n // b + 3; r = g.normal(0, 1, n + b * 4); fr = np.fft.rfftfreq(b * 2, 1 / SR); B = np.interp(np.arange(k) * b, np.arange(n), boe); st = int(k * b / SR * .5) + 4
    for f0, v in ((583, .06), (886, .03)):
        f = f0 * (1 + np.interp(np.arange(k), np.linspace(0, k, st), g.uniform(-.12, .12, st))) * (.8 + .32 * B)
        for i in range(k - 3): q = np.fft.irfft(np.fft.rfft(r[i * b:i * b + b * 2] * w) * np.exp(-((fr - f[i]) / (f[i] * .035)) ** 2)); e = min(n, i * b + b * 2); y[i * b:e] += q[:e - i * b] * v * B[i] ** 2
    return y
def gruft(dauer):                                                   # stehende Luft in einem tiefen Raum: Grollen, ganz schwache Resonanzen
    g = np.random.default_rng(21); n = int(dauer * SR); lp = lambda f: (lambda q: q / q.std())(ss.sosfiltfilt(ss.butter(2, f / (SR / 2), output="sos"), g.normal(0, 1, n)))
    y = filt(g.normal(0, 1, n), "band", [32, 95]) * (1 + .4 * np.clip(lp(.25), -2, 2)) * 1.0
    for f, a in ((131, .3), (196, .2), (277, .12), (415, .06)): y += filt(g.normal(0, 1, n), "band", [f * .95, f * 1.05]) * a * np.clip(.6 + .5 * lp(.3), 0, 2) * 1.2
    return y + filt(g.normal(0, 1, n), "band", [400, 2200]) * .012

# ---- Schreiben ---------------------------------------------------------------------------------------------------------------------
def schreiben(gruppe):
    r, guete, rate = globals()["gruppe_" + gruppe](); z = ["// ton/%s%d.js — Klangdateien (MP3 in Text verpackt). Erzeugt von werkzeug/instrumente.py; nicht von Hand aendern. Aufnahmen: CC0, siehe dort." % (gruppe, FASSUNG)]; summe = 0; dauer = 0
    for name, l in r.items():
        t = []
        for m, x, s in l:
            d = mp3(x, guete, rate); summe += len(d); dauer += len(x) / SR; t.append("[%s, %s, \"%s\"]" % ("null" if m is None else m, "null" if s is None else "[%.4f, %.4f]" % s, base64.b64encode(d).decode()))
            if os.environ.get("PROBE"): sf.write(os.path.join(os.environ["PROBE"], "%s_%s.wav" % (name, m)), x.astype(np.float32), SR)
        z.append("KLANGDATEN.%s = [%s];" % (name, ",\n  ".join(t)))
    z.append("klangGruppeDa(\"%s\");" % gruppe); os.makedirs(os.path.join(HIER, "..", "ton"), exist_ok=True); p = os.path.join(HIER, "..", "ton", "%s%d.js" % (gruppe, FASSUNG)); open(p, "w").write("\n".join(z) + "\n"); print("%-9s %3d Toene, %5.0f s, %4d KB MP3" % (gruppe, sum(len(l) for l in r.values()), dauer, summe // 1024))
if __name__ == "__main__":
    q = sys.argv[1]; QUELLE.update(martin=os.path.join(q, "sfzinstruments/Discord-SFZ-GM-Bank/Discord GM/Melodic/026-Acoustic Guitar (steel)"), vsco=os.path.join(q, "sgossner/vsco-2-ce"), vcsl=os.path.join(q, "sgossner/vcsl"), esc=os.path.join(q, "karolpiczak/ESC-50/audio"))
    import stimmen; stimmen.MODELL = os.path.join(sys.argv[2], "de_DE-thorsten_emotional-medium.onnx")
    for gr in sys.argv[3:] or ["gitarre", "saiten", "trommeln", "kirche", "dunkel", "luft", "natur"]: schreiben(gr)
