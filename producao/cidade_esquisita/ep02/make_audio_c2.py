"""Áudio do ep.2 'Borboletas': narração (Nandinha, 1 geração, acelerada 1,2x + cortes de silêncio) + trilha leve + efeitos sincronizados aos planos (shots.json).
Gera voz.wav, bed.wav, sfx.wav."""
import sys, os, json, subprocess
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "eleven"))
from sfx_cine import *
D = os.path.dirname(os.path.abspath(__file__)); DUR = 114.0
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
m = Mix(DUR)
# ================= TRILHA: pad quente + kalimba (100 BPM), some na tristeza e volta no final =================
CH = [[57, 60, 64], [53, 57, 60], [48, 55, 60], [55, 59, 62]]
def bed_block(t0, t1, g, shift=0):
    t = t0; i = 0
    while t < t1 - 0.5: d = min(6.0, t1 - t); pad(m, t, d + 1.0, [n + shift for n in CH[i % 4]], g, min(1.8, d * 0.4), min(2.2, (d + 1.0) * 0.45)); t += 6.0; i += 1
bed_block(0.0, 58.0, 0.012); bed_block(58.8, 74.0, 0.008); bed_block(81.9, 98.5, 0.009); bed_block(101.0, 114.0, 0.014, 0)
beat = 60 / 100; pent = [72, 76, 79, 84, 79, 76, 72, 79]
for k, tb in enumerate(np.arange(0.8, 56.0, beat)): m.b(tb, bell(pent[k % 8], 1.0, 0.02), 1, 0.25 * (-1) ** k)
for k, tb in enumerate(np.arange(100.4, 113.0, beat)): m.b(tb, bell(pent[k % 8] + (12 if k % 4 == 0 else 0), 1.2, 0.025), 1, 0.25 * (-1) ** k)
for k, n in enumerate([64, 67, 72, 71, 67, 64, 69, 72]): m.b(T('L22a') + k * 0.5, piano(n, 1.8) * 0.9, 0.04, -0.1)          # pátio sozinha: piano
for k, n in enumerate([60, 64, 67, 72]): m.b(T('L31b', 0.1) + k * 0.2, piano(n, 3.2), 0.06)
# ================= EFEITOS =================
for i in S:
    if i.startswith('L') and i[-1] != 'a' and False: pass
whips = ['L01b', 'L03a', 'L04a', 'L04b', 'L04c', 'L05a', 'L06a', 'L07a', 'L07b', 'L08a', 'L10b', 'L11a', 'L12a', 'L13a', 'L17a', 'L19a', 'L19b', 'L19c', 'L21a']
for i in whips:
    if i in S: m.s(T(i, -0.02), whoosh(0.28, 500, 4000), 0.05)
pops = {'L02a': 0.15, 'L02b': 0.05, 'L04d': 0.1, 'L06b': 0.1, 'L08b': 0.2, 'L08c': 0.25, 'L08d': 0.3, 'L09a': 0.4, 'L10b': 0.1, 'L13a': 0.1, 'L17a': 0.4, 'L17b': 0.1, 'L17c': 0.05, 'L18b': 0.02, 'L25b': 0.02, 'L31a': 0.5}
for i, o in pops.items(): m.s(T(i, o), pop(1.0), 0.07); m.s(T(i, o + 0.02), ding(88 + (hash(i) % 4) * 2, 0.8), 0.05)
for k, i in enumerate(['L08b', 'L08c', 'L08d']): m.s(T(i, 0.2), chime(1568 + k * 220, 0.5), 0.04)
# corações / faíscas
for i in ['L01b', 'L07a', 'L12c', 'L25d']: m.s(T(i, 0.35), bell(96, 0.8, 0.05), 1, 0.1)
# borboletas: batidas de asa conforme a densidade da cena
for i, g, o in [('L01c', 0.05, 0), ('L01d', 0.06, 0), ('L02a', 0.04, 0), ('L02b', 0.08, 0), ('L03a', 0.04, 0), ('L03b', 0.05, 0), ('L04c', 0.05, 0), ('L04d', 0.08, 0), ('L05b', 0.08, 0), ('L06c', 0.07, 0), ('L08b', 0.04, 0), ('L08c', 0.04, 0), ('L08d', 0.05, 0), ('L13a', 0.07, 0), ('L13b', 0.1, 0), ('L17c', 0.06, 0), ('L18d', 0.1, 0), ('L22b', 0.06, 0), ('L22c', 0.05, 0), ('L22d', 0.06, 0), ('L29a', 0.08, 0), ('L29b', 0.08, 0), ('L29c', 0.08, 0), ('L29d', 0.09, 0), ('L30a', 0.07, 0), ('L30b', 0.07, 0), ('L31a', 0.07, 0), ('L31b', 0.07, 0)]:
    if i in S: m.s(T(i, o), flutter(min(2.6, S[i][1] - S[i][0] + 0.2), 1.0), g)
# gancho: batimento + explosão azul; sala vira floresta
for k in range(3): m.s(T('L01a', 0.1 + k * 0.4), heart(), 0.12)
m.s(T('L01c', -0.12), riser(0.2, 160, 2400, 0.7), 0.07); m.s(T('L01c', 0.0), impact(0.8), 0.14); m.s(T('L01c', 0.04), flutter(2.0, 1.0), 0.2); m.s(T('L01c', 0.02), glint(), 0.04)
m.s(T('L13b', -0.05), impact(0.6), 0.10); m.s(T('L13b', 0.02), flutter(2.2, 1.0), 0.18)
# Dois minutos: relógio acelerado
m.s(T('L13a', 0.0), tickfast(1.1), 0.05)
# grito, riso e murmúrios
m.s(T('L14a', 0.2), gasp(0.4), 0.02); m.s(T('L15a', 0.0), murmur(2.4, 1.0), 0.05); m.s(T('L15a', 0.2), glint(), 0.015)
# fôlego: segurar a respiração e explodir
m.s(T('L18a', 0.2), gasp(0.5), 0.05); m.s(T('L18b', 0.0), riser(S['L18c'][0] - S['L18b'][0], 120, 1600, 0.6), 0.06)
m.s(T('L18c', -0.04), boom(0.9, 70, 5), 0.07); m.s(T('L18c', 0.0), impact(0.6), 0.11); m.s(T('L18c', 0.05), flutter(1.8, 1.0), 0.18)
# banheiro: porta, batidas, voz trêmula
m.s(T('L19b', 0.1), thump(90, 0.3, 8), 0.06); m.s(T('L19c', 0.1), knock(), 0.09); m.s(T('L19c', 0.4), knock(), 0.09); m.s(T('L20a', 0.2), sweep(1.0, 500, 520), 0.0)
m.s(T('L20a', 0.0), lp(noise(1.0), 400) * 0.0 + bp(noise(1.0), 300, 900) * (0.6 + 0.4 * np.sin(2 * np.pi * 9 * tt(1.0))), 0.02)
# coração acelerado no pátio (virada)
for k in range(int((S['L25d'][0] - S['L23b'][0]) / 0.7)): m.s(T('L23b') + k * 0.7, heart(), 0.10)
# zíper: treme (buzz) e abre (ratchet)
m.s(T('L24a'), zip_buzz(1.0), 0.05); m.s(T('L24b'), zip_buzz(1.0), 0.07)
m.s(T('L27b'), zip_down(0.95), 0.09)
# explosão azul + coro
m.s(T('L28a', -0.1), riser(0.35, 200, 2400, 0.7), 0.06); m.s(T('L28a', 0.0), impact(0.7), 0.12); m.s(T('L28a', 0.05), flutter(2.4, 1.0), 0.2)
choir(m, T('L28a', 0.0), 6.0, [60, 64, 67, 72], 0.014)
for k, n in enumerate([84, 88, 91, 96]): m.s(T('L29d', 0.3 + k * 0.28), bell(n, 1.4, 0.06), 1, 0.2 * (-1) ** k)
m.s(T('L29d', 0.0), glint(), 0.03)
# final: pausa
m.s(T('L31b', 0.0), lp(noise(2.0), 300) * 0.02, 1.0)
wr(os.path.join(D, "bed.wav"), m.bed); wr(os.path.join(D, "sfx.wav"), m.sfx)
voice_wav(os.path.join(D, "ep02_voz.wav"), os.path.join(D, "voz.wav"), int(DUR * SR))
print("ok", DUR)
