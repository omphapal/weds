"""Original synthesized instrumental v2 — Raag Bhoopali (Sa Re Ga Pa Dha), Sa = D.
Layers: tanpura, harmonium-style shruti pad, shehnai-style reed lead, bansuri answer phrases,
santoor arpeggios, soft keherwa tabla, plate-style reverb. Loops seamlessly (~80 s).
Needs numpy + scipy.  python3 make_music.py  ->  mangal-sur.wav  (then encode to mp3, see README)."""
import numpy as np, wave
from scipy.signal import lfilter, butter, sosfilt

SR = 32000
rng = np.random.default_rng(26)
SA = 293.66
R = dict(Sa=1, Re=9/8, Ga=5/4, Pa=3/2, Dha=5/3)
BPM = 72
BEAT = 60/BPM
PHRASES = 6
LOOP_BEATS = 16*PHRASES
N = int(round(LOOP_BEATS*BEAT*SR))
TAIL = int(4*SR)
T = N+TAIL
mix = lambda: np.zeros((2, T))
tan, pad, shn, flu, san, tab = (mix() for _ in range(6))

def add(buf, sig, start, pan=0.5):
    i = int(start*SR); L = min(len(sig), T-i)
    if L <= 0: return
    buf[0, i:i+L] += sig[:L]*np.cos(pan*np.pi/2)
    buf[1, i:i+L] += sig[:L]*np.sin(pan*np.pi/2)

def smooth(x, tau):
    a = np.exp(-1/(tau*SR)); return lfilter([1-a], [1, -a], x)

# ---------------- tanpura: Pa(low) Sa Sa Sa(low), jawari-like shimmer
def pluck(f, dur=5.5):
    t = np.arange(int(dur*SR))/SR; out = np.zeros_like(t)
    for n in range(1, 26):
        tau = 2.8/(1+0.2*n)+0.3
        bright = 1+1.5*np.exp(-((t-1.0*(1+n/26))**2)/0.55) if n > 4 else 1
        out += (1/n**0.85)*np.sin(2*np.pi*f*n*t+rng.uniform(0, 6.28))*np.exp(-t/tau)*bright
    return out*np.minimum(1, t/0.012)
cache = {f: pluck(f) for f in (SA/4*1.5, SA/2, SA/4)}
for c in range(LOOP_BEATS//4):
    for k, f in enumerate((SA/4*1.5, SA/2, SA/2, SA/4)):
        add(tan, cache[f]*0.17, (c*4+k)*BEAT, 0.5)

# ---------------- shruti pad (harmonium-like reeds on Sa + Pa), slow swell per 16 beats
tt = np.arange(T)/SR
def reed_pad(f):
    s = sum((1/k**1.1)*np.sin(2*np.pi*f*k*tt+rng.uniform(0, 6.28)) for k in range(1, 9))
    return s*(1+0.012*np.sin(2*np.pi*0.23*tt))
env = np.zeros(T)
for p in range(PHRASES):
    a, z = int(p*16*BEAT*SR), int((p+1)*16*BEAT*SR)
    env[a:z] = 0.55+0.45*np.sin(np.linspace(0, np.pi, z-a))**2
env = smooth(env, 0.4)
padsig = (reed_pad(SA/2)*0.6+reed_pad(SA/2*1.5)*0.4)*env*0.045
pad[0] += padsig; pad[1] += padsig*0.95

# ---------------- melody (Bhoopali phrases, 16 beats each)
def n_(name, beats, o=1): return (R[name]*o*SA, beats)
def rest(beats): return (0, beats)
phr = [
 [n_('Sa',2),n_('Re',1),n_('Ga',3),n_('Re',1),n_('Ga',1),n_('Pa',3),n_('Ga',2),n_('Re',1),n_('Sa',2)],
 [n_('Ga',1),n_('Pa',1),n_('Dha',3),n_('Pa',1),n_('Ga',1),n_('Pa',2),n_('Dha',1),n_('Sa',3,2),n_('Dha',1),n_('Pa',1),n_('Ga',1)],
 [n_('Sa',2,2),n_('Dha',1),n_('Pa',1),n_('Ga',2),n_('Re',1),n_('Ga',1),n_('Pa',2),n_('Ga',1),n_('Re',1),n_('Sa',3),rest(1)],
 [n_('Re',2,2),n_('Sa',1,2),n_('Dha',1),n_('Pa',2),n_('Ga',1),n_('Pa',1),n_('Dha',2),n_('Pa',1),n_('Ga',1),n_('Re',1),n_('Sa',3)],
 [n_('Ga',1),n_('Re',1),n_('Ga',1),n_('Pa',1),n_('Ga',2),n_('Re',1),n_('Sa',1),n_('Dha',2,.5),n_('Sa',2),n_('Re',2),n_('Sa',2)],
 [n_('Sa',3),n_('Re',1),n_('Ga',2),n_('Re',1),n_('Sa',4),rest(5)],
]
def sequence(active, octave=1.0):
    seq = []
    for i, ph in enumerate(phr):
        tot = sum(b for _, b in ph)
        if i in active: seq += [(f*octave, b) for f, b in ph]
        else: seq += [rest(tot)]
        if tot < 16: seq += [rest(16-tot)]
    return seq

def voice_curves(seq, meend):
    freq = np.zeros(T); gain = np.zeros(T); pos = 0.0
    for f, b in seq:
        a, z = int(pos*BEAT*SR), int((pos+b)*BEAT*SR); pos += b
        if f:
            freq[a:z] = f
            g = np.ones(z-a); at, rl = int(.07*SR), int(.24*SR)
            g[:at] = np.linspace(0, 1, at)**1.4; g[-rl:] *= np.linspace(1, 0, rl)**1.2
            gain[a:z] = g*(0.8+0.2*np.sin(np.linspace(0, np.pi, z-a)))
    idx = np.where(freq > 0, np.arange(T), 0); idx = np.maximum.accumulate(idx)
    freq = np.where(freq > 0, freq, freq[idx]); freq[freq == 0] = SA
    freq = smooth(freq, meend)
    return freq, smooth(gain, 0.02)

def shehnai(seq):
    freq, gain = voice_curves(seq, 0.085)
    vib = 1+0.0055*np.sin(2*np.pi*5.6*tt)*np.clip(gain*3-.9, 0, 1)
    ph = 2*np.pi*np.cumsum(freq*vib)/SR
    amps = [1, .85, .95, .7, .55, .42, .3, .2, .12, .08]
    tone = sum(a*np.sin((k+1)*ph) for k, a in enumerate(amps))
    nasal = sosfilt(butter(2, [900, 3200], 'bp', fs=SR, output='sos'), tone)
    tone = tone*0.35+nasal*0.9
    breath = sosfilt(butter(2, [2000, 5000], 'bp', fs=SR, output='sos'), rng.normal(size=T))*0.04
    return (tone*0.16+breath)*gain

def bansuri(seq):
    freq, gain = voice_curves(seq, 0.06)
    vib = 1+0.0045*np.sin(2*np.pi*5.0*tt)*np.clip(gain*3-.8, 0, 1)
    ph = 2*np.pi*np.cumsum(freq*vib)/SR
    tone = np.sin(ph)+0.3*np.sin(2*ph)+0.1*np.sin(3*ph)+0.035*np.sin(4*ph)
    breath = sosfilt(butter(2, [1800, 4200], 'bp', fs=SR, output='sos'), rng.normal(size=T))*0.06
    return (tone*0.5+breath)*gain

s_sig = shehnai(sequence({1, 2, 4}))
b_sig = bansuri(sequence({0, 3, 5}))
b2 = bansuri(sequence({2}, 2.0))            # bansuri shadows phrase 3 an octave up, softly
shn[0] += s_sig*0.70; shn[1] += s_sig*0.62
flu[0] += b_sig*0.62+b2*0.12; flu[1] += b_sig*0.55+b2*0.2

# ---------------- santoor: patterned arpeggios (not random), sparser in the opening/closing phrases
scale = [R[n]*SA*o for o in (2, 4) for n in R] + [SA*8]
t = np.arange(int(2.6*SR))/SR
def hammer(f):
    s = np.zeros_like(t)
    for n, a in ((1, 1), (2.01, .5), (3.02, .25), (4.03, .12), (5.4, .05)):
        s += a*np.sin(2*np.pi*f*n*t)*np.exp(-t/(1.0/(0.7+0.5*n)))
    return s*np.minimum(1, t/0.004)
pattern = [2, 4, 5, 7, 5, 4, 3, 4]       # Ga Pa Dha Sa' Dha Pa Re Pa (indexes in scale)
step = 0.5
for k in range(int(LOOP_BEATS/step)):
    ph_i = int(k*step//16)
    if ph_i in (0, 5) and k % 2: continue
    if k % 8 == 7: continue
    idx = pattern[k % len(pattern)]+(1 if (k//16) % 2 else 0)
    add(san, hammer(scale[min(idx, len(scale)-1)])*(0.075 if ph_i in (0, 5) else 0.095), k*step*BEAT, 0.3+0.4*((k % 3)/2))

# ---------------- tabla: soft Keherwa with a small fill every 4 cycles; silent in first/last phrase for breath
MATRA = BEAT/2
def bayan(bend=1.0):
    tb = np.arange(int(.55*SR))/SR; f = 62+70*bend*np.exp(-tb/.08)
    return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-tb/.18)
def dayan(f0=SA, ring=.05):
    tb = np.arange(int(.28*SR))/SR
    return (np.sin(2*np.pi*f0*tb)*.7+np.sin(2*np.pi*f0*2.9*tb)*.25+np.sin(2*np.pi*f0*5.1*tb)*.08)*np.exp(-tb/ring)
def tick():
    tb = np.arange(int(.08*SR))/SR
    return sosfilt(butter(2, 3000, 'hp', fs=SR, output='sos'), rng.normal(size=len(tb)))*np.exp(-tb/.012)
GE, NA, TIN, TICK = bayan(), dayan(SA, .05), dayan(SA*1.5, .035), tick()
for m in range(LOOP_BEATS*2):
    beat = m/2; ph_i = int(beat//16)
    if ph_i in (0, 5) and beat % 16 < 8 and ph_i == 0: continue
    k = m % 8; at = m*MATRA; cyc = m//8
    if k in (0, 4): add(tab, GE*0.17, at, .45)
    if k in (0, 2, 3, 5, 6): add(tab, NA*0.085, at, .6)
    if k == 1: add(tab, TICK*0.05, at, .55)
    if k == 7: add(tab, TIN*0.06, at, .4)
    if cyc % 4 == 3 and k in (5, 6, 7): add(tab, TIN*0.06, at+MATRA/2, .5)   # light fill

# ---------------- wrap tails so the loop is seamless
def fold(b):
    o = b[:, :N].copy(); o[:, :TAIL] += b[:, N:N+TAIL]; return o
tan, pad, shn, flu, san, tab = map(fold, (tan, pad, shn, flu, san, tab))
dry = tan*1.0+pad*1.0+shn*1.0+flu*1.0+san*1.0+tab*1.0

# ---------------- reverb (circular convolution keeps the loop seamless)
def ir(seed):
    r = np.random.default_rng(seed); L = int(2.8*SR)
    x = r.normal(size=L)*np.exp(-np.arange(L)/(0.7*SR))
    x[:int(.02*SR)] *= np.linspace(0, 1, int(.02*SR))
    return sosfilt(butter(2, 5200, 'lp', fs=SR, output='sos'), x)
wet = np.stack([np.real(np.fft.ifft(np.fft.fft(dry[c])*np.fft.fft(ir(c+7), N))) for c in range(2)])
out = dry*0.78+wet*(np.abs(dry).max()/max(np.abs(wet).max(), 1e-9))*0.30
out = sosfilt(butter(2, 55, 'hp', fs=SR, output='sos'), out, axis=1)
out = np.tanh(out*1.25)/np.tanh(1.25)                  # gentle glue
out = out/np.abs(out).max()*0.89
fade = int(.03*SR); ramp = np.sin(np.linspace(0, np.pi/2, fade))**2
out[:, :fade] *= ramp; out[:, -fade:] *= ramp[::-1]   # 30 ms edge fades: no click at the loop point
pcm = (out.T*32767).astype('<i2')
with wave.open('mangal-sur.wav', 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
rms = np.sqrt((out**2).mean())
print('seconds', round(N/SR, 1), 'rms dBFS', round(20*np.log10(rms), 1), 'peak', round(np.abs(out).max(), 3))
print('seam jump', float(np.abs(out[:, 0]-out[:, -1]).max()))
