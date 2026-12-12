"""Original music + SFX for the 13th-month video (all synthesised in numpy, license-free). Writes mix.wav."""
import json, numpy as np, soundfile as sf
T = json.load(open('timeline.json'))
SR = 48000; DUR = T['dur']; N = int(SR * DUR)
rng = np.random.default_rng(13)
L = np.zeros(N); R = np.zeros(N)

def add(sig, t, gain=1.0, pan=0.0):
    i = int(t * SR); j = min(N, i + len(sig))
    if j <= i or i < 0: return
    s = sig[: j - i] * gain
    L[i:j] += s * np.sqrt((1 - pan) / 2) * 1.414; R[i:j] += s * np.sqrt((1 + pan) / 2) * 1.414

def tt(d): return np.arange(int(d * SR)) / SR
def hz(m): return 440 * 2 ** ((m - 69) / 12)
def lowpass(x, k=8): return np.convolve(x, np.ones(k) / k, mode='same')
def att(x, a=0.004):
    n = int(a * SR); x = x.copy(); x[:n] *= np.linspace(0, 1, n); return x

def marimba(f, d=0.5):
    t = tt(d); return att(np.sin(2*np.pi*f*t)*np.exp(-t*8) + .35*np.sin(2*np.pi*4*f*t)*np.exp(-t*30), .002)
def pluck(f, d=0.6):
    t = tt(d); return att(sum(a*np.sin(2*np.pi*f*k*t)*np.exp(-t*(5+2*k)) for k, a in [(1,1),(2,.5),(3,.25),(4,.12)]), .002)
def bell(f, d=1.5, dec=3):
    t = tt(d); return att(sum(a*np.sin(2*np.pi*f*k*t)*np.exp(-t*dec*k**.5) for k, a in [(1,1),(2.76,.4),(5.4,.2)]), .001)
def pad(fs, d):
    t = tt(d); s = sum(np.sin(2*np.pi*f*t) + .3*np.sin(2*np.pi*2*f*t) for f in fs) / len(fs)
    e = np.minimum(1, t/.15) * np.minimum(1, (d - t)/.2); return s * e
def kick():
    t = tt(.3); f = 48 + 90*np.exp(-t*30); return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*10)
def noise(d, dec, k=3):
    x = rng.uniform(-1, 1, int(d*SR)); x = x - lowpass(x, k); return x*np.exp(-tt(d)*dec)
def whoosh(d=.35, up=True):
    x = rng.uniform(-1, 1, int(d*SR)); t = tt(d); e = np.sin(np.pi*t/d)**2
    out = np.zeros_like(x); k0, k1 = (14, 3) if up else (3, 14)
    for i, k in enumerate(np.linspace(k0, k1, 6).astype(int)):
        a, b = i*len(x)//6, (i+1)*len(x)//6; out[a:b] = (x - lowpass(x, k))[a:b]
    return out*e
def chaching():
    s = np.zeros(int(.9*SR)); s[:len(noise(.08, 40, 2))] += noise(.08, 40, 2)*.5
    c = bell(hz(96), .8, 6)*.5 + bell(hz(100), .8, 6)*.4
    s[int(.06*SR):int(.06*SR)+len(c)] += c[:len(s)-int(.06*SR)]; return s
def coin_tink(m=100): return bell(hz(m), .3, 18)*.5
def trombone():  # wah-wah-wah-waaah (descending)
    out = []
    for m, d in [(58, .32), (57, .32), (56, .32), (55, 1.1)]:
        t = tt(d); vib = 1 + (.012*np.sin(2*np.pi*6*t) if d > 1 else 0)
        ph = 2*np.pi*np.cumsum(hz(m)*vib*(1 - .03*t/d))/SR
        s = sum(np.sin(k*ph)/k for k in range(1, 7)); e = np.minimum(1, t/.04)*np.minimum(1, (d-t)/.08)
        w = .5 + .5*np.sin(np.pi*np.minimum(1, t/.15)); out.append(lowpass(s*e*w, 6))
    return np.concatenate(out)
def ding_alarm():
    t = tt(.7); return bell(hz(88), .7, 5)*(1 + .5*np.sign(np.sin(2*np.pi*14*t)))*.4

BPM = 124; B = 60/BPM
CH = {'C': [60,64,67], 'G': [55,59,62], 'Am': [57,60,64], 'F': [53,57,60], 'Dm': [50,53,57], 'E': [52,56,59]}

def happy(t0, t1, prog, gain=1.0, busy=False):
    """bouncy marimba + pluck bass + kick/shaker groove from t0 to t1"""
    t, i = t0, 0
    while t < t1 - 1e-6:
        c = CH[prog[(i // 8) % len(prog)]]
        step = i % 8
        arp = [c[0]+12, c[1]+12, c[2]+12, c[1]+12, c[0]+24, c[2]+12, c[1]+12, c[2]+12]
        add(marimba(hz(arp[step]), .4), t, .16*gain, -.3 if step % 2 else .3)
        if step in (0, 3, 6): add(pluck(hz(c[0]-12), .5), t, .32*gain)
        if step % 4 == 0: add(kick(), t, .45*gain)
        if step % 4 == 2: add(noise(.15, 30, 5), t, .16*gain)
        add(noise(.05, 80, 2), t, (.07 if not busy else .11)*gain, .4)
        if busy: add(noise(.05, 80, 2), t + B/4, .06*gain, -.4)
        t += B/2; i += 1

# --- S1: payday (C major, happy) ---
happy(0, T['drain0'], ['C', 'G', 'Am', 'F'])
add(chaching(), T['pay1'], .7); add(whoosh(.3), T['pay1']-.25, .25)
add(chaching(), T['pay2'], .8); add(whoosh(.3), T['pay2']-.25, .25)
for k in range(16): add(coin_tink(96 + (k % 5)), T['pay2'] + .3 + k*.07, .35, (k % 3 - 1)*.6)
for k, m in enumerate([72, 76, 79, 84]): add(bell(hz(m), 1.2, 3), T['pay2'] + .35 + k*.08, .22)
# --- S2: money drains (minor, faster, ticking) ---
happy(T['drain0'], T['empty'], ['Am', 'E', 'Dm', 'E'], .85, busy=True)
for k in range(10):
    tk = T['drain0'] + k*T['drainStep']
    add(whoosh(.3, up=False), tk + .35, .35, (1 if k % 2 else -1)*.7)
    add(coin_tink(90 - k), tk, .35)
for s in range(6): add(bell(hz(91), .15, 30), T['drain0'] - .3 + s, .3)  # timer ticks 5..0
# --- S3: broke + bills ---
add(trombone(), T['empty'] + .05, .38)
for k in range(3): add(ding_alarm(), T['bill0'] + k*.45, .5, (k-1)*.5)
add(pad([hz(57), hz(60), hz(64)], T['s4'] - T['bill0'] - .2), T['bill0'] + .3, .05)
# --- S4/S5: AdultingOS (warm, resolved) ---
add(whoosh(.5), T['s4'] - .4, .35)
for k, m in enumerate([72, 76, 79, 84, 88]): add(bell(hz(m), 1.4, 3), T['s4'] + k*.07, .2)
happy(T['s4'] + .2, DUR - 1.2, ['F', 'G', 'C', 'Am'], .9)
for k in range(3): add(coin_tink(98), T['s4'] + 1.0 + k*.18, .35)
for k in range(3): add(bell(hz(84), .25, 12), T['check0'] + k*.55, .3)
add(whoosh(.5), T['s5'] - .4, .3)
for k, m in enumerate([60, 64, 67, 72, 76, 79]): add(bell(hz(m), 2.5, 1.6), T['s5'] + .1 + k*.06, .14)
add(pad([hz(48), hz(55), hz(64)], DUR - T['s5']), T['s5'], .06)

mix = np.stack([L, R], 1)
mix[-int(.8*SR):] *= np.linspace(1, 0, int(.8*SR))[:, None]
mix /= max(1e-9, np.abs(mix).max()) / .89
sf.write('mix.wav', mix, SR)
print('mix.wav', DUR, 's')
