"""Áudio do ep.3 'Tô Bem': narração (Nandinha, 1 geração, acelerada 1,2x + cortes de silêncio) + trilha leve + efeitos sincronizados aos planos (shots.json).
Gera voz.wav, bed.wav, sfx.wav."""
import sys, os, json, subprocess
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "eleven"))
from sfx_cine import *
D = os.path.dirname(os.path.abspath(__file__)); DUR = 102.1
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
m = Mix(DUR)
# ================= TRILHA: pad quente + kalimba esparsa; triste (menor) no banco; quente no final =================
CH = [[57, 60, 64], [53, 57, 60], [48, 55, 60], [55, 59, 62]]; CHM = [[57, 60, 64], [52, 55, 59], [53, 57, 60], [55, 59, 62]]
def bed_block(t0, t1, g, ch=CH, shift=0):
    t = t0; i = 0
    while t < t1 - 0.5: d = min(6.0, t1 - t); pad(m, t, d + 1.0, [n + shift for n in ch[i % 4]], g, min(1.8, d * 0.4), min(2.2, (d + 1.0) * 0.45)); t += 6.0; i += 1
bed_block(0.0, T('L14a'), 0.012); bed_block(T('L14a'), T('L21a'), 0.009, CHM); bed_block(T('L21a'), 102.1, 0.013)
beat = 60 / 100; pent = [72, 76, 79, 84, 79, 76, 72, 79]
for k, tb in enumerate(np.arange(0.8, T('L14a') - 1, beat)): m.b(tb, bell(pent[k % 8], 1.0, 0.02), 1, 0.25 * (-1) ** k)
for k, n in enumerate([64, 67, 72, 71, 67, 64, 69, 72]): m.b(T('L16a') + k * 0.45, piano(n, 1.8) * 0.9, 0.04, -0.1)
for k, tb in enumerate(np.arange(T('L24a'), 101.0, beat)): m.b(tb, bell(pent[k % 8] + (12 if k % 4 == 0 else 0), 1.2, 0.025), 1, 0.25 * (-1) ** k)
for k, n in enumerate([60, 64, 67, 72]): m.b(T('L26b', 0.1) + k * 0.25, piano(n, 3.2), 0.06)
# ================= EFEITOS =================
for i in S:
    if i[-1] != 'a' and i[:3] in ('L01', 'L03', 'L04', 'L05', 'L07', 'L08', 'L11', 'L12', 'L13', 'L15', 'L16', 'L23'): m.s(T(i, -0.02), whoosh(0.26, 500, 4000), 0.04)
pops = ['L02a', 'L02b', 'L02c', 'L03d', 'L05a', 'L05b', 'L07b', 'L07c', 'L08b', 'L09c', 'L11a', 'L11d', 'L12c', 'L13c', 'L14b', 'L17c', 'L20b', 'L26b']
for i in pops:
    if i in S: m.s(T(i, 0.12), pop(1.0), 0.06); m.s(T(i, 0.14), ding(88 + (hash(i) % 4) * 2, 0.8), 0.04)
# folhas nascendo (gancho): brotos + farfalhar
for i, o in [('L01a', 0.15), ('L01b', 0.2), ('L01c', 0.2), ('L01d', 0.1), ('L02a', 0.1), ('L02b', 0.1), ('L02c', 0.1), ('L09c', 0.3), ('L11d', 0.3), ('L12c', 0.2), ('L13c', 0.2)]:
    if i in S: m.s(T(i, o), sprout(1.0), 0.08); m.s(T(i, o + 0.05), rustle(0.7), 0.06)
for i, g in [('L03a', 0.04), ('L03b', 0.05), ('L03c', 0.05), ('L03d', 0.05), ('L04a', 0.05), ('L04b', 0.04), ('L04c', 0.05), ('L10a', 0.09), ('L10b', 0.07), ('L14a', 0.06), ('L15a', 0.07), ('L16a', 0.05), ('L16b', 0.05)]:
    if i in S: m.s(T(i, 0), rustle(min(2.4, S[i][1] - S[i][0] + 0.2), 1.0), g)
# gorro infla / balão / rasga
m.s(T('L09c', 0.0), inflate(0.8), 0.05); m.s(T('L11d', 0.1), inflate(0.7), 0.06); m.s(T('L12c', 0.1), inflate(1.0), 0.08)
m.s(T('L14b', 0.0), rip(0.6), 0.12); m.s(T('L14b', 0.0), impact(0.5), 0.09)
# tesoura
for k in range(3): m.s(T('L13b', 0.2 + k * 0.35), snip(), 0.09)
m.s(T('L13c', 0.0), snip(), 0.08)
# murmúrio e silêncio na sala
m.s(T('L15a', 0.0), murmur(1.6, 1.0), 0.03); m.s(T('L15a', 0.2), glint(), 0.012)
# dia 30: batida grave
m.s(T('L17c', 0.1), boom(0.9, 70, 5), 0.08)
# coque vira folha
m.s(T('L19a', 0.0), gasp(0.4), 0.03); m.s(T('L19a', 0.2), sprout(1.0), 0.08); m.s(T('L20a', 0.0), glint(), 0.03); m.s(T('L20b', 0.1), sprout(1.0), 0.09)
# chuva de folhas (alívio): farfalhar crescente
for i, g in [('L22a', 0.05), ('L22c', 0.07), ('L23a', 0.09), ('L23b', 0.10), ('L23c', 0.10), ('L23d', 0.12), ('L24a', 0.12), ('L24b', 0.10), ('L25a', 0.06)]:
    if i in S: m.s(T(i, 0), rustle(min(2.6, S[i][1] - S[i][0] + 0.3), 1.0), g)
choir(m, T('L23a', 0.0), 6.0, [60, 64, 67, 72], 0.013)
for k, n in enumerate([84, 88, 91, 96]): m.s(T('L24a', 0.2 + k * 0.28), bell(n, 1.4, 0.06), 1, 0.2 * (-1) ** k)
m.s(T('L26b', 0.3), sprout(1.0), 0.07); m.s(T('L26a', 0.3), sprout(0.8), 0.06); m.s(T('L26b', 0.0), glint(), 0.03)
m.s(T('L26b', 0.0), lp(noise(2.0), 300) * 0.02, 1.0)
wr(os.path.join(D, "bed.wav"), m.bed); wr(os.path.join(D, "sfx.wav"), m.sfx)
voice_wav(os.path.join(D, "ep03_voz.wav"), os.path.join(D, "voz.wav"), int(DUR * SR))
print("ok", DUR)
