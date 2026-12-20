"""Original 120 BPM pop/EDM score + SFX for the AdultingOS launch reel (24 s, 48 kHz stereo).
Everything is synthesised (no samples, no third-party music), so it is original and licence-free."""
import numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt

SR = 48000; DUR = 27.0; N = int(SR * DUR); BEAT = 0.5
rng = np.random.default_rng(3)
MUS = np.zeros((N, 2)); SFX = np.zeros((N, 2))

def add(buf, sig, t, gain=1.0, pan=0.0):
    i = int(round(t * SR))
    if i >= N: return
    if sig.ndim == 1: sig = np.stack([sig * np.sqrt((1 - pan) / 2), sig * np.sqrt((1 + pan) / 2)], 1) * 1.414
    j = min(N, i + len(sig)); buf[i:j] += sig[: j - i] * gain

def ts(d): return np.arange(int(d * SR)) / SR
def hz(m): return 440 * 2 ** ((m - 69) / 12)
def lp(x, f, o=2): return sosfilt(butter(o, min(f, SR / 2 - 100), 'low', fs=SR, output='sos'), x)
def hp(x, f, o=2): return sosfilt(butter(o, f, 'high', fs=SR, output='sos'), x)
def bp(x, lo, hi): return sosfilt(butter(2, [lo, hi], 'band', fs=SR, output='sos'), x)
def adsr(n, a=.005, d=.1, s=.6, r=.1):
    e = np.full(n, float(s)); A = int(a * SR); D = int(d * SR); R = int(r * SR)
    e[:A] = np.linspace(0, 1, A); e[A:A + D] = np.linspace(1, s, len(e[A:A + D]))
    if R: e[-R:] *= np.linspace(1, 0, R)
    return e
def saw(f, d, det=(0,)):
    t = ts(d); return sum(2 * ((t * f * 2 ** (c / 1200) + k * .37) % 1) - 1 for k, c in enumerate(det)) / len(det)

# ---------- drums ----------
def kick(g=1.0):
    t = ts(.42); f = 48 + 120 * np.exp(-t * 32)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 7.5)
    s[:240] += rng.uniform(-1, 1, 240) * np.linspace(.5, 0, 240)
    return np.tanh(s * 1.6) * g
def clap():
    n = rng.uniform(-1, 1, int(.25 * SR)); e = np.zeros(len(n)); t = ts(.25)
    for o in (0, .011, .022): e += (t >= o) * np.exp(-(t - o).clip(0) * 60)
    e += np.exp(-t * 18) * .5
    return bp(n * e, 900, 5000) * 1.4
def hat(open_=False):
    d = .22 if open_ else .05; n = rng.uniform(-1, 1, int(d * SR))
    return hp(n, 7000) * np.exp(-ts(d) * (14 if open_ else 80)) * (.5 if open_ else .4)
KICK, CLAP, HAT, OHAT = kick(), clap(), hat(), hat(True)

# ---------- tonal ----------
def stab(notes, d=.42, cut=2600):
    s = sum(saw(hz(m), d, (-12, 0, 12)) for m in notes) / len(notes)
    return lp(s, cut) * adsr(len(s), .004, .18, .35, .08)
def pad(notes, d):
    s = sum(saw(hz(m), d, (-9, 0, 9)) for m in notes) / len(notes)
    return lp(s, 1400) * adsr(len(s), .25, .3, .8, .4) * .5
def bass(m, d=.4):
    t = ts(d); f = hz(m)
    s = np.sin(2 * np.pi * f * t) + .5 * lp(saw(f, d), 600)
    return np.tanh(s * 1.4) * adsr(len(t), .004, .12, .7, .05) * .8
def pluck(m, d=.3):
    t = ts(d); f = hz(m)
    s = (np.sin(2 * np.pi * f * t) + .35 * np.sin(2 * np.pi * 2 * f * t) + .15 * np.sin(2 * np.pi * 3 * f * t)) * np.exp(-t * 11)
    return s * adsr(len(t), .002, .05, 1, .03)
def bell(m, d=1.6):
    t = ts(d); f = hz(m)
    return (np.sin(2 * np.pi * f * t) * np.exp(-t * 2.5) + .4 * np.sin(2 * np.pi * 2.76 * f * t) * np.exp(-t * 5) + .2 * np.sin(2 * np.pi * 5.4 * f * t) * np.exp(-t * 9)) * adsr(len(t), .002, .1, 1, .1)

# ---------- sfx ----------
def whoosh(d=.45, up=True):
    n = rng.uniform(-1, 1, int(d * SR)); t = ts(d); out = np.zeros(len(n)); seg = 480
    for i in range(0, len(n), seg):
        k = i / len(n); fc = 300 + (k if up else 1 - k) ** 2 * 7000
        out[i:i + seg] = bp(n[max(0, i - 2000):i + seg], fc * .6, min(fc * 1.6, 20000))[-len(n[i:i + seg]):]
    return out * np.sin(np.pi * t / d) ** 1.5 * 1.6
def impact():
    t = ts(1.6); f = 38 + 90 * np.exp(-t * 14)
    boom = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 2.8)
    snap = hp(rng.uniform(-1, 1, len(t)), 2000) * np.exp(-t * 30) * .6
    tail = lp(rng.uniform(-1, 1, len(t)), 1800) * np.exp(-t * 3) * .25
    return np.tanh((boom + snap + tail) * 1.3)
def hit():
    t = ts(.5); f = 60 + 160 * np.exp(-t * 25)
    return np.tanh((np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 9) + hp(rng.uniform(-1, 1, len(t)), 1500) * np.exp(-t * 40) * .7) * 1.5)
def riser(d):
    t = ts(d); f = 200 * (1 + 6 * (t / d) ** 2)
    tone = np.sin(2 * np.pi * np.cumsum(f) / SR) * .25
    noise = hp(rng.uniform(-1, 1, len(t)), 2500) * .35
    return (tone + noise) * (t / d) ** 2
def pop(m=84):
    t = ts(.16); f = hz(m) * (1 + 1.2 * np.exp(-t * 40))
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 26)
def swish():
    return whoosh(.18, True) * .7

# ---------- arrangement ----------
CH = {'F': [53, 57, 60], 'C': [52, 55, 60], 'Dm': [50, 53, 57], 'Bb': [50, 53, 58]}
ROOT = {'F': 41, 'C': 36, 'Dm': 38, 'Bb': 34}
ARP = {'F': [65, 69, 72, 77], 'C': [64, 67, 72, 76], 'Dm': [62, 65, 69, 74], 'Bb': [62, 65, 70, 74]}

# Hook (0–2): dark pad + slam hits, risers, strike swishes
add(MUS, pad([41, 48, 53], 2.0), 0, .35)
for i, tt in enumerate([0.05, 0.55, 1.05]): add(SFX, hit(), tt, .9, (i - 1) * .3)
for i in range(3): add(SFX, swish(), 1.33 + i * .07, .55, (i - 1) * .5)
add(SFX, riser(0.95), 1.05, .55)
add(SFX, whoosh(.3), 1.72, .7)
# Logo (2–4): impact + bell chord, build
add(SFX, impact(), 2.0, 1.0)
for m in (72, 77, 81): add(MUS, bell(m, 2.0), 2.05, .22)
add(MUS, pad([53, 57, 60, 65], 2.0), 2.0, .45)
for b in range(4): add(MUS, KICK, 2.0 + b * .5, .55)
for b in range(4): add(MUS, KICK, 3.0 + b * .25, .45 + b * .05)
for b in range(8): add(MUS, HAT, 3.0 + b * .125, .35 + b * .04)
add(SFX, riser(1.0), 3.0, .7)
add(SFX, whoosh(.45), 3.6, .8)

def groove(t0, bars, chords, full=True, arp=True):
    for bar in range(bars):
        c = chords[bar % len(chords)]; b0 = t0 + bar * 2.0
        for q in range(4):
            tq = b0 + q * BEAT
            add(MUS, KICK, tq, .95 if full else .7)
            if q in (1, 3): add(MUS, CLAP, tq, .55 if full else .4)
            add(MUS, HAT, tq + .25, .55, .2)
            if full: add(MUS, OHAT, tq + .25, .18, -.2)
            add(MUS, bass(ROOT[c], .22), tq + .25, .85)
        stab_t = [0, .75, 1.5] if full else [0, 1.0]
        for o in stab_t: add(MUS, stab(CH[c], .4, 3200 if full else 1800), b0 + o, .42, 0)
        if arp:
            for k in range(16):
                add(MUS, pluck(ARP[c][k % 4] + (12 if k % 8 == 7 else 0), .25), b0 + k * .125, .16 if full else .2, .35 if k % 2 else -.35)
        add(MUS, pad(CH[c], 2.0), b0, .25)

groove(4.0, 6, ['F', 'C', 'Dm', 'Bb'])
# segment transitions (6,8,10,12,14) + card pops
for t0 in (6, 8, 10, 12, 14): add(SFX, whoosh(.4), t0 - .22, .55, .3 if t0 % 4 else -.3)
for i, n_items in enumerate([2, 2, 6, 5, 4, 2]):
    t0 = 4.0 + i * 2
    add(SFX, pop(91), t0 + .08, .35)
    for j in range(n_items): add(SFX, pop(84 + (j * 3) % 12), t0 + .38 + j * .12, .4, (-1) ** j * .4)
add(SFX, riser(.6), 15.2, .55); add(SFX, whoosh(.5), 15.55, .8)
# Buddies (16–20): lighter, bouncy
groove(16.0, 2, ['Dm', 'Bb'], full=False)
add(SFX, hit(), 16.0, .5)
for i in range(6): add(SFX, pop(79 + [0, 4, 7, 12, 7, 16][i]), 16.42 + i * .14, .5, (i % 3 - 1) * .5)
add(SFX, riser(.6), 19.15, .5); add(SFX, whoosh(.45), 19.5, .8)
# End card (20–24)
add(SFX, impact(), 20.0, 1.0)
groove(20.0, 3, ['F', 'C', 'F'])
for m in (65, 72, 77, 81, 84): add(MUS, bell(m, 3.5), 20.05, .2)
add(MUS, pad([53, 57, 60, 65], 3.0), 26.0, .5)
for m in (65, 69, 72, 77): add(MUS, bell(m, 2.0), 26.0, .18)
add(MUS, KICK, 26.0, .9); add(MUS, stab(CH['F'], .5), 26.0, .45)
add(SFX, pop(91), 20.85, .45); add(SFX, hit(), 20.9, .5)
add(SFX, pop(96), 21.05, .4)
for i in range(4): add(SFX, pop(88 + i * 4), 20.1 + i * .09, .25, (i - 1.5) * .4)

# ---------- mix ----------
mus = MUS.copy()
# light sidechain pump under the groove
pump = np.ones(N); t = ts(DUR)
for tq in np.arange(4.0, 26.0, BEAT):
    i = int(tq * SR); k = np.arange(min(int(.22 * SR), N - i)); pump[i:i + len(k)] = np.minimum(pump[i:i + len(k)], .55 + .45 * (k / len(k)) ** .7)
mus[:, 0] *= pump; mus[:, 1] *= pump
mix = mus * .55 + SFX * .6
fade = np.ones(N); f0 = int(26.2 * SR); fade[f0:] = np.linspace(1, 0, N - f0) ** 1.5
mix *= fade[:, None]
mix = np.tanh(mix * 1.1) * .9
sf.write('mix.wav', mix.astype(np.float32), SR)
print('mix.wav', mix.shape, 'peak', float(np.abs(mix).max()))
