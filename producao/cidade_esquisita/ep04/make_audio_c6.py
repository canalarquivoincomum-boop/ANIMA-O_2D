"""Áudio do ep.4 'Trinta Tchaus': narração (Nandinha, 1 geração, acelerada 1,2x + cortes de silêncio) + trilha leve + efeitos sincronizados aos planos (shots.json).
Gera voz.wav, bed.wav, sfx.wav."""
import sys, os, json, subprocess
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "eleven"))
from sfx_cine import *
D = os.path.dirname(os.path.abspath(__file__)); DUR = 87.6
S = {i: (a, b) for i, a, b in json.load(open(os.path.join(D, "shots.json")))}
T = lambda i, o=0.0: S[i][0] + o
rg = np.random.default_rng(5)
def load(path):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"], capture_output=True).stdout
    return np.frombuffer(raw, np.float32).astype(np.float64)
def flutter(d=0.8, g=1.0):   # batida de asas: rajadas curtas de ruído filtrado
    x = np.zeros(int(d * SR)); n = int(d * 24)
    for k in range(n):
        b = bp(noise(0.03), 2200, 7000) * np.hanning(int(0.03 * SR))
        if len(b) >= len(x): continue
        i = int(rg.random() * (len(x) - len(b) - 1)); x[i:i + len(b)] += b * (0.5 + rg.random())
    return x * np.sin(np.pi * tt(d) / d) ** 1.2 * g
def pop(g=1.0): t = tt(0.1); return np.sin(2 * np.pi * (520 + 2600 * t) * t) * np.exp(-34 * t) * g
def ding(m=88, g=1.0): t = tt(0.5); f0 = midi(m); return (np.sin(2 * np.pi * f0 * t) + 0.3 * np.sin(2 * np.pi * f0 * 2.76 * t)) * np.exp(-9 * t) * g
def zip_down(d=0.9): t = tt(d); fr = 900 + 200 * np.sin(2 * np.pi * 40 * t); return bp(noise(d), 1500, 6000) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 52 * t))) * (0.6 + 0.4 * t / d)
def zip_buzz(d=1.0): t = tt(d); return bp(noise(d), 1800, 5000) * np.abs(np.sin(2 * np.pi * 22 * t)) * 0.8
def knock(): t = tt(0.18); return np.sin(2 * np.pi * 150 * t) * np.exp(-30 * t) + 0.3 * lp(noise(0.18), 900) * np.exp(-40 * t)
def murmur(d, g=1.0): t = tt(d); return bp(noise(d), 300, 2400) * (0.5 + 0.5 * np.abs(np.sin(2 * np.pi * 5.5 * t + 1.2 * np.sin(2 * np.pi * 0.7 * t)))) * g
def tickfast(d): x = np.zeros(int(d * SR)); [x.__setitem__(slice(int(k * 0.08 * SR), int(k * 0.08 * SR) + len(tick(2200, 0.03))), tick(2200, 0.03)[: len(x[int(k * 0.08 * SR):int(k * 0.08 * SR) + len(tick(2200, 0.03))])]) for k in range(int(d / 0.08) - 1)]; return x
def piano(m_, d=2.4): t = tt(d); f0 = midi(m_); return (np.sin(2 * np.pi * f0 * t) + 0.35 * np.sin(2 * np.pi * 2 * f0 * t) * np.exp(-3 * t) + 0.12 * np.sin(2 * np.pi * 3 * f0 * t)) * np.exp(-2.4 * t) * env(len(t), 0.004, 0.3)
def rustle(d=0.8, g=1.0):   # folhas: rajadas suaves de ruído em faixa média
    x = np.zeros(int(d * SR)); n = int(d * 16)
    for k in range(n):
        b = bp(noise(0.05), 1500, 5200) * np.hanning(int(0.05 * SR))
        if len(b) >= len(x): continue
        i = int(rg.random() * (len(x) - len(b) - 1)); x[i:i + len(b)] += b * (0.4 + rg.random())
    return x * np.sin(np.pi * tt(d) / d) ** 1.1 * g
def sprout(g=1.0): t = tt(0.22); return (np.sin(2 * np.pi * (380 + 900 * t / 0.22) * t) * np.exp(-9 * t)) * g
def inflate(d=0.7): t = tt(d); return np.sin(2 * np.pi * (180 + 500 * t / d) * t) * 0.5 * np.sin(np.pi * t / d) + bp(noise(d), 600, 2400) * 0.3 * (t / d)
def rip(d=0.5): t = tt(d); return bp(noise(d), 1200, 7000) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 70 * t))) * np.exp(-3 * t)
def snip(): t = tt(0.12); return bp(noise(0.12), 3500, 9000) * np.exp(-40 * t) + np.sin(2 * np.pi * 2800 * t) * np.exp(-60 * t) * 0.4
def swish(d=0.5, g=1.0): t = tt(d); return bp(noise(d), 700, 4200) * np.sin(np.pi * t / d) ** 1.5 * g
def paper(d=0.6, g=1.0):
    x = np.zeros(int(d * SR))
    for k in range(int(d * 14)):
        b = bp(noise(0.04), 2500, 8500) * np.hanning(int(0.04 * SR)); i = int(rg.random() * (len(x) - len(b) - 1)); x[i:i + len(b)] += b * (0.4 + rg.random())
    return x * g
def shimmer(d=1.0): t = tt(d); return (np.sin(2 * np.pi * (1800 - 900 * t / d) * t) * 0.3 + bp(noise(d), 3000, 9000) * 0.4) * np.sin(np.pi * t / d) ** 1.2
def rumble(d=2.0, g=1.0): t = tt(d); return (lp(noise(d), 160) * 1.2 + np.sin(2 * np.pi * 52 * t) * 0.4 * (1 + 0.3 * np.sin(2 * np.pi * 9 * t))) * g * env(len(t), 0.2, 0.4)
def squeal(d=0.7): t = tt(d); return np.sin(2 * np.pi * (2400 - 600 * t / d) * t) * 0.3 * np.sin(np.pi * t / d) + bp(noise(d), 2000, 6000) * 0.3 * np.sin(np.pi * t / d)
def hiss(d=0.8): t = tt(d); return bp(noise(d), 4000, 9500) * np.exp(-3 * t) * 0.8
m = Mix(DUR)
CH = [[57, 60, 64], [53, 57, 60], [48, 55, 60], [55, 59, 62]]; CHM = [[57, 60, 64], [52, 55, 59], [53, 57, 60], [55, 59, 62]]
def bed_block(t0, t1, g, ch=CH, shift=0):
    t = t0; i = 0
    while t < t1 - 0.5: d = min(6.0, t1 - t); pad(m, t, d + 1.0, [n + shift for n in ch[i % 4]], g, min(1.8, d * 0.4), min(2.2, (d + 1.0) * 0.45)); t += 6.0; i += 1
bed_block(0.0, T('L09a'), 0.012); bed_block(T('L09a'), T('L18a'), 0.009, CHM); bed_block(T('L18a'), 87.6, 0.014)
beat = 60 / 100; pent = [72, 76, 79, 84, 79, 76, 72, 79]
for k, tb in enumerate(np.arange(0.8, T('L09a') - 1, beat)): m.b(tb, bell(pent[k % 8], 1.0, 0.02), 1, 0.25 * (-1) ** k)
for k, n in enumerate([64, 67, 72, 71, 67, 64, 69, 72]): m.b(T('L13a') + k * 0.45, piano(n, 1.8) * 0.9, 0.04, -0.1)
for k, tb in enumerate(np.arange(T('L19b'), 86.5, beat)): m.b(tb, bell(pent[k % 8] + (12 if k % 4 == 0 else 0), 1.2, 0.025), 1, 0.25 * (-1) ** k)
for k, n in enumerate([60, 64, 67, 72]): m.b(T('L21a', 0.1) + k * 0.25, piano(n, 3.2), 0.06)
# ================= EFEITOS =================
for i in S:
    if i[-1] != 'a' and i[:3] in ('L01', 'L03', 'L05', 'L07', 'L10', 'L11', 'L12', 'L15', 'L19'): m.s(T(i, -0.02), whoosh(0.26, 500, 4000), 0.04)
for i in ['L01a', 'L01b', 'L01c', 'L04b', 'L04c', 'L06b', 'L09b', 'L11b', 'L16b']:
    if i in S: m.s(T(i, 0.3), shimmer(min(1.6, S[i][1] - S[i][0])), 0.05)
for i in ['L02a', 'L02b']: m.s(T(i, 0.35), ding(96, 1.0), 0.06); m.s(T(i, 0.35), sprout(1.0) if 'sprout' in globals() else glint(), 0.04)
pops = ['L01b', 'L01c', 'L03c', 'L05a', 'L08a', 'L08b', 'L08c', 'L09a', 'L14c', 'L16b', 'L16c']
for i in pops:
    if i in S: m.s(T(i, 0.12), pop(1.0), 0.06); m.s(T(i, 0.14), ding(88 + (hash(i) % 4) * 2, 0.8), 0.04)
# vassoura
for i in ['L03a', 'L03b', 'L03c']:
    for k in range(int((S[i][1] - S[i][0]) / 0.55)): m.s(T(i, k * 0.55), swish(0.5), 0.05)
# papéis
for i, g in [('L08d', 0.06), ('L14a', 0.09), ('L14b', 0.09), ('L14c', 0.07), ('L20b', 0.05)]:
    if i in S: m.s(T(i, 0), paper(min(2.0, S[i][1] - S[i][0]), 1.0), g)
for i in ['L15a', 'L15b', 'L15c']: m.s(T(i, 0.05), paper(0.4, 1.0), 0.07)
# caixas de mudança: batidas surdas
m.s(T('L10b', 0.2), thump(80, 0.3, 8), 0.07); m.s(T('L10c', 0.1), thump(70, 0.3, 8), 0.07)
# ônibus: motor, freio, chiado
m.s(T('L12b', 0.0), rumble(S['L12b'][1] - S['L12b'][0] + 0.3, 1.0), 0.09)
m.s(T('L18c', 0.0), squeal(0.8), 0.05); m.s(T('L18c', 0.7), hiss(0.9), 0.06)
for i in ['L19a', 'L19b', 'L19c', 'L19e']:
    if i in S: m.s(T(i, 0.0), rumble(S[i][1] - S[i][0] + 0.2, 1.0), 0.06)
m.s(T('L20a', 0.0), rumble(S['L20a'][1] - S['L20a'][0] + 0.3, 1.0), 0.07)
# tensão: coração na descoberta
for k in range(int((T('L15a') - T('L13a')) / 0.8)): m.s(T('L13a') + k * 0.8, heart(), 0.07)
m.s(T('L14a', 0.0), gasp(0.4), 0.03)
# revelação: Théo na janela
m.s(T('L19c', -0.05), riser(0.4, 200, 2400, 0.7), 0.06); m.s(T('L19c', 0.0), impact(0.7), 0.10)
choir(m, T('L19c', 0.0), 6.0, [60, 64, 67, 72], 0.014)
for k, n in enumerate([84, 88, 91, 96]): m.s(T('L19c', 0.3 + k * 0.28), bell(n, 1.4, 0.06), 1, 0.2 * (-1) ** k)
m.s(T('L21a', 0.15), ding(100, 1.0), 0.08); m.s(T('L21a', 0.15), glint(), 0.04)
m.s(T('L21a', 0.0), lp(noise(2.0), 300) * 0.02, 1.0)
wr(os.path.join(D, "bed.wav"), m.bed); wr(os.path.join(D, "sfx.wav"), m.sfx)
voice_wav(os.path.join(D, "ep04_voz.wav"), os.path.join(D, "voz.wav"), int(DUR * SR))
print("ok", DUR)
