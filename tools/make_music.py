# Synthesises the card music: an original, slow, cinematic Christmas piece —
# soft piano melody over swelling strings, celesta sparkles and gentle sleigh bells.
# Run: python tools/make_music.py   → audio/music.m4a
import os, subprocess
import numpy as np
from scipy.io import wavfile
from scipy.signal import fftconvolve
import imageio_ffmpeg

SR = 44100
OUT = os.path.join(os.path.dirname(__file__), '..', 'audio')
os.makedirs(OUT, exist_ok=True)
rng = np.random.default_rng(7)
BEAT = 0.92                 # ~65 bpm, slow and broad
BAR = 4 * BEAT
START = 1.2
def mtof(m): return 440.0 * 2 ** ((m - 69) / 12)
NOTE = {n: i for i, n in enumerate(['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'])}
def m(n):                   # 'E5' → midi
    return NOTE[n[:-1]] + 12 * (int(n[-1]) + 1)

CH = {'C': (36, [60, 64, 67]), 'Am': (45, [57, 60, 64]), 'F': (41, [57, 60, 65]), 'G': (43, [59, 62, 67]),
      'Em': (40, [59, 64, 67]), 'Dm7': (38, [57, 60, 65]), 'Gsus': (43, [60, 62, 67])}
A1 = [('C', [('E5', 2), ('G5', 1), ('E5', 1)]), ('Am', [('C5', 3), ('A4', 1)]),
      ('F', [('A4', 2), ('C5', 1), ('F5', 1)]), ('G', [('D5', 4)]),
      ('C', [('E5', 2), ('G5', 1), ('C6', 1)]), ('Em', [('B5', 2), ('G5', 2)]),
      ('F', [('A5', 2), ('G5', 1), ('F5', 1)]), ('Gsus', [('D5', 3), ('G4', 1)])]
B1 = [('Am', [('C5', 2), ('E5', 1), ('A5', 1)]), ('F', [('A5', 2), ('G5', 1), ('F5', 1)]),
      ('C', [('E5', 2), ('D5', 1), ('C5', 1)]), ('G', [('D5', 4)]),
      ('Am', [('C5', 2), ('E5', 1), ('A5', 1)]), ('F', [('C6', 2), ('A5', 1), ('F5', 1)]),
      ('Dm7', [('F5', 2), ('E5', 1), ('D5', 1)]), ('C', [('C5', 4)])]
SONG = [(A1, 0), (B1, 1), (A1, 2)]          # intensity 0 → 2
bars = sum(len(s) for s, _ in SONG)
DUR = START + bars * BAR + 7.0
L = np.zeros(int(SR * DUR)); R = np.zeros_like(L)

def add(sig, t0, gain=1.0, pan=0.0):
    i = int(t0 * SR); n = min(len(sig), len(L) - i)
    if n <= 0: return
    l = np.cos((pan + 1) * np.pi / 4); r = np.sin((pan + 1) * np.pi / 4)
    L[i:i + n] += sig[:n] * gain * l * 1.41; R[i:i + n] += sig[:n] * gain * r * 1.41

def piano(f, dur=4.0, vel=1.0):
    t = np.arange(int(SR * dur)) / SR
    s = np.zeros_like(t)
    for k, a in enumerate([1, .42, .22, .12, .07, .04], 1):
        fk = f * k * (1 + 0.0004 * k * k)                    # slight stretch, like real strings
        s += a * np.sin(2 * np.pi * fk * t) * np.exp(-t * (0.9 + 0.7 * k) * (0.6 + f / 900))
    hammer = rng.standard_normal(len(t)) * np.exp(-t * 160) * 0.04
    return (s + hammer) * np.minimum(1, t / 0.004) * (0.55 + 0.45 * vel)

def strings(freqs, dur, attack=1.6, release=1.8):
    t = np.arange(int(SR * (dur + release))) / SR
    env = np.minimum(1, t / attack) * np.clip((dur + release - t) / release, 0, 1)
    s = np.zeros_like(t)
    for f in freqs:
        for det in (-0.12, 0.0, 0.13):                       # ensemble: three slightly detuned players
            vib = 1 + 0.003 * np.sin(2 * np.pi * (5.1 + det) * t + rng.uniform(0, 6))
            ph = 2 * np.pi * np.cumsum(f * (1 + det / 100) * vib) / SR
            for k, a in enumerate([1, .5, .3, .18, .1], 1):
                s += a * np.sin(k * ph)
    return s * env / (len(freqs) * 3)

def celesta(f, dur=2.6):
    t = np.arange(int(SR * dur)) / SR
    s = np.sin(2 * np.pi * f * t) + .25 * np.sin(2 * np.pi * 4 * f * t) * np.exp(-t * 9)
    return s * np.exp(-t * 2.0) * np.minimum(1, t / 0.002)

def bells(dur=0.4):
    t = np.arange(int(SR * dur)) / SR
    s = np.zeros_like(t)
    for _ in range(5):
        f = rng.uniform(4300, 7600); d = rng.uniform(0, .02); tt = np.clip(t - d, 0, None)
        s += np.sin(2 * np.pi * f * tt) * np.exp(-tt * rng.uniform(18, 30)) * (t >= d)
    return (s + rng.standard_normal(len(t)) * np.exp(-t * 45) * .25) / 5

def boom(dur=4.0):                                          # soft low swell at the start
    t = np.arange(int(SR * dur)) / SR
    return np.sin(2 * np.pi * 49 * t) * np.exp(-t * 0.9) * np.minimum(1, t / 0.05)

add(boom(), START - 0.6, 0.35)
add(strings([mtof(48), mtof(55), mtof(64)], 3.0, attack=2.5), 0.0, 0.10)   # opening swell
t = START
for section, level in SONG:
    for bi, (chord, mel) in enumerate(section):
        root, tri = CH[chord]
        # strings: grow with each section
        add(strings([mtof(x) for x in tri], BAR, attack=1.4 if level else 2.2), t, [0.07, 0.10, 0.13][level], pan=-0.15)
        add(strings([mtof(root + 12)], BAR, attack=1.8), t, [0.05, 0.07, 0.09][level], pan=0.2)
        add(piano(mtof(root), 5, .6), t, 0.22)
        # piano arpeggio in eighths (from the second section, softer in the first)
        arp = [root + 12, tri[0], tri[1], tri[2], tri[1] + 12, tri[2], tri[1], tri[0]]
        for k, n in enumerate(arp):
            add(piano(mtof(n), 2.4, .3), t + k * BEAT / 2, [0.05, 0.075, 0.085][level], pan=-0.25 + 0.06 * k)
        # melody
        tm = t
        for nm, beats in mel:
            f = mtof(m(nm))
            add(piano(f, 4.5, 1.0), tm, 0.30, pan=0.1)
            if level == 2: add(strings([f], beats * BEAT * .95, attack=.35, release=1.2), tm, 0.06, pan=0.3)
            tm += beats * BEAT
        # celesta sparkle and sleigh bells
        if level >= 1 and bi % 2 == 1:
            for k, n in enumerate([tri[2] + 24, tri[1] + 24, tri[0] + 24]):
                add(celesta(mtof(n)), t + 2 * BEAT + k * BEAT / 3, 0.07, pan=0.45)
        if level >= 1:
            for k in range(4):
                add(bells(), t + k * BEAT + BEAT / 2, 0.035 if level == 1 else 0.05, pan=0.5)
        t += BAR
# final chord: long, warm, and a celesta glissando
for k, n in enumerate([72, 76, 79, 84, 88, 91]):
    add(celesta(mtof(n), 3.5), t - 0.2 + k * 0.11, 0.07, pan=(k - 3) * 0.12)
add(piano(mtof(36), 7, .8), t, 0.25); add(piano(mtof(60), 7, .8), t, 0.16); add(piano(mtof(64), 7, .8), t, 0.14)
add(strings([mtof(48), mtof(60), mtof(64), mtof(67)], 3.5, attack=1.0, release=3.0), t, 0.12)

# hall reverb (long, cinematic)
n = int(SR * 3.6); it = np.arange(n) / SR
irL = rng.standard_normal(n) * np.exp(-it / 0.95); irR = rng.standard_normal(n) * np.exp(-it / 0.95)
irL /= np.sqrt((irL ** 2).sum()); irR /= np.sqrt((irR ** 2).sum())
L2 = L * 0.72 + fftconvolve(L, irL)[:len(L)] * 0.45
R2 = R * 0.72 + fftconvolve(R, irR)[:len(R)] * 0.45
fade = np.ones_like(L2); fi = int(SR * (DUR - 3.5)); fade[fi:] = np.linspace(1, 0, len(fade) - fi) ** 1.6
fade[:int(SR * .05)] = np.linspace(0, 1, int(SR * .05))
st = np.stack([L2 * fade, R2 * fade], 1); st *= 0.88 / np.abs(st).max()
wav = os.path.join(OUT, 'music.wav')
wavfile.write(wav, SR, (st * 32767).astype(np.int16))
subprocess.run([imageio_ffmpeg.get_ffmpeg_exe(), '-y', '-loglevel', 'error', '-i', wav,
                '-c:a', 'aac', '-b:a', '160k', os.path.join(OUT, 'music.m4a')], check=True)
os.remove(wav)
print('ok', round(DUR, 1), 's')
