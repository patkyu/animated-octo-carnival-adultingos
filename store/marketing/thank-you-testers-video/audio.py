"""Original music + SFX for the thank-you-testers video (all synthesised in numpy, license-free). Writes mix.wav."""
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

def sparkle_run(t0, notes, gap=.07, g=.2):
    for k, m in enumerate(notes): add(bell(hz(m), 1.4, 3), t0 + k*gap, g, (k % 3 - 1)*.4)

# intro: soft pad + gentle marimba, building to THANK YOU
add(pad([hz(60), hz(64), hz(67)], T['thanks']), 0, .07)
for k, m in enumerate([72, 76, 79, 76, 72, 79]): add(marimba(hz(m), .5), .25 + k*B, .14)
add(whoosh(.6), T['thanks'] - .55, .35)
add(kick(), T['thanks'], .7); add(noise(.6, 6, 3), T['thanks'], .25)
sparkle_run(T['thanks'] + .02, [72, 76, 79, 84, 88, 91], .06, .24)
happy(T['thanks'] + .03, T['s3'] - .1, ['C', 'G', 'Am', 'F'])
for k in range(4): add(bell(hz(84 + [0, 4, 7, 12][k]), .3, 10), T['s2'] + 1.0 + k*.55, .3)   # checklist rows
add(whoosh(.5), T['s2'] - .4, .3)
# question -> reassurance
add(whoosh(.5), T['s3'] - .4, .3)
add(pad([hz(53), hz(57), hz(60)], T['worry'] - T['s3']), T['s3'], .06)
for k, m in enumerate([77, 81, 84, 81]): add(pluck(hz(m), .5), T['s3'] + .4 + k*B*1.5, .22)
add(bell(hz(91), .5, 6), T['worry'], .3)
add(whoosh(.6), T['free'] - .55, .4)
add(kick(), T['free'], .8); add(chaching(), T['free'] + .05, .6)
sparkle_run(T['free'] + .05, [72, 76, 79, 84, 88, 91, 96], .06, .24)
for k in range(12): add(coin_tink(96 + (k % 5)), T['free'] + .2 + k*.06, .25, (k % 3 - 1)*.6)
happy(T['free'] + .05, DUR - 1.3, ['F', 'G', 'C', 'Am'], .95)
add(whoosh(.5), T['s4'] - .4, .3)
sparkle_run(T['s4'] + .1, [60, 64, 67, 72, 76, 79], .06, .16)
add(pad([hz(48), hz(55), hz(64)], DUR - T['s4']), T['s4'], .06)

mix = np.stack([L, R], 1)
mix[-int(.8*SR):] *= np.linspace(1, 0, int(.8*SR))[:, None]
mix /= max(1e-9, np.abs(mix).max()) / .89
sf.write('mix.wav', mix, SR)
print('mix.wav', DUR, 's')
