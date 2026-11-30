"""Áudio do ep.1 'Piada Ruim': narração (Lax) + risada do vô (ElevenLabs, 1 geração) + trilha e efeitos sintetizados (grilos como instrumento).
Gera voz.wav, bed.wav, sfx.wav, vo2.wav (risadas). Sincronizado com engine/sc1.js."""
import sys, os, subprocess
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "eleven"))
from sfx_cine import *
D = os.path.dirname(os.path.abspath(__file__)); DUR = 104.9
def load(path, sr=SR):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-f", "f32le", "-ac", "1", "-ar", str(sr), "-"], capture_output=True).stdout
    return np.frombuffer(raw, np.float32).astype(np.float64)
rg = np.random.default_rng(11)
# ---- grilo: trilo de 3–4 pulsos em ~4,6 kHz com AM; 'cri-cri'
def chirp(f=4600, pulses=3, g=1.0):
    out = []
    for k in range(pulses):
        d = 0.026; t = tt(d); w = np.hanning(len(t)); out.append(np.sin(2 * np.pi * f * t + 3 * np.sin(2 * np.pi * 180 * t)) * w * (1 - 0.1 * k)); out.append(np.zeros(int(0.018 * SR)))
    return np.concatenate(out) * g
def cri(f=4600, n=2, gap=0.12):
    parts = []
    for i in range(n): parts += [chirp(f * (1 + 0.01 * i), 3), np.zeros(int(gap * SR))]
    return np.concatenate(parts)
def field(m, t0, t1, dens, g=0.02, f0=4300):
    g = g * 0.7   # campo de grilos: dens = chilros/s
    n = int((t1 - t0) * dens)
    for _ in range(n): m.s(t0 + rg.random() * (t1 - t0), cri(f0 + rg.random() * 900, 1 + int(rg.random() * 3), 0.1), g * (0.5 + rg.random()), rg.uniform(-0.8, 0.8))
def pop(g=1.0): t = tt(0.12); return np.sin(2 * np.pi * (700 - 4000 * t) * t) * np.exp(-40 * t) * g
def crunch(d=0.6): x = noise(d); x[np.abs(x) < 1.2] *= 0.1; return hp(x, 900) * np.exp(-6 * tt(d)) * (1 + 0.5 * np.sign(np.sin(2 * np.pi * 38 * tt(d))))
def coin(): t = tt(0.5); return (np.sin(2 * np.pi * 3100 * t) + 0.5 * np.sin(2 * np.pi * 4700 * t)) * np.exp(-14 * t)
def scratch(d=0.12): return bp(noise(d), 2500, 7000) * np.sin(np.pi * tt(d) / d) ** 2
def swarm_out(d=2.4):
    t = tt(d); x = bp(noise(d), 3500, 8500) * np.sin(np.pi * t / d) ** 1.4 * (0.6 + 0.4 * np.sin(2 * np.pi * 38 * t)); return x
def piano(m_, d=2.4): t = tt(d); f = midi(m_); return (np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * 2 * f * t) * np.exp(-3 * t) + 0.12 * np.sin(2 * np.pi * 3 * f * t)) * np.exp(-2.2 * t) * env(len(t), 0.004, 0.3)
m = Mix(DUR)
# ================= TRILHA (leve, quente; sai nos silêncios) =================
CH = [[57, 60, 64], [53, 57, 60], [48, 55, 60], [55, 59, 62]]
def bed_block(t0, t1, g=0.012, shift=0):
    t = t0; i = 0
    while t < t1 - 0.5: d = min(6.0, t1 - t); pad(m, t, d + 1.0, [n + shift for n in CH[i % 4]], g, min(1.8, d * 0.4), min(2.2, (d + 1.0) * 0.45)); t += 6.0; i += 1
bed_block(0.0, 66.0, 0.0125)
bed_block(70.9, 85.8, 0.008)           # virada: mais seco, quase só pad
bed_block(98.0, 104.9, 0.012)
# plucks leves (marimba) no 1º ato, em 72 BPM, ligados às frases
beat = 60 / 72; pent = [72, 76, 79, 84, 79, 76]
for k, tb in enumerate(np.arange(1.0, 38.0, beat * 2)): m.b(tb, bell(pent[k % 6], 1.2, 0.02), 1, 0.2 * (-1) ** k)
# flashback sépia (85,8–89,3): piano nostálgico
for k, n in enumerate([64, 67, 72, 71, 67, 64, 69, 72]): m.b(85.9 + k * 0.45, piano(n, 1.8) * 0.9, 0.05, -0.1)
pad(m, 89.4, 4.4, [52, 59, 64], 0.010, 1.0, 1.5)
# finais: acorde de piano
for k, n in enumerate([60, 64, 67, 72]): m.b(102.8 + k * 0.18, piano(n, 3.0), 0.07, 0.0)
# ================= EFEITOS =================
# gancho
field(m, 0.0, 2.6, 0.6, 0.008)
m.s(2.68, pop(0.8), 0.18); m.s(2.80, cri(4700, 3, 0.1), 0.05)
field(m, 3.4, 7.0, 3.0, 0.018, 4400)      # grilo seguindo o palhaço
m.s(5.5, cri(4300, 4, 0.12), 0.05)
for tm in [8.4, 9.8, 10.9]: m.s(tm, cri(4800, 2, 0.1), 0.02)
m.s(11.0, swarm_out(2.2), 0.05, -0.2)     # 200 grilos na cartola
m.s(14.7, cri(2900, 3, 0.2), 0.09)        # Roberto: grilo gordo (grave)
m.s(16.3, cri(3000, 2, 0.2), 0.07)
field(m, 19.0, 23.9, 3.0, 0.02, 4500)
m.s(21.8, swarm_out(2.2), 0.06)           # fachada: 3 mil
field(m, 23.9, 26.0, 36, 0.016, 4200)     # NOITE: floresta de grilos
m.s(23.9, bp(noise(2.1), 2500, 7000) * np.sin(np.pi * tt(2.1) / 2.1) ** 2, 0.05)
field(m, 26.0, 40.0, 5, 0.014)
m.s(32.9, crunch(0.7), 0.16); m.s(33.2, crunch(0.5), 0.10)   # crocante
for tm in [37.4, 38.0]: m.s(tm, cri(4400, 3), 0.04)
field(m, 38.5, 40.3, 14, 0.014)
# festa e convites
field(m, 40.3, 66.0, 4, 0.012)
# +40 grilos: estouros (pop)
for k in range(40): m.s(54.0 + k * 0.035 + rg.random() * 0.02, pop(0.6), 0.07, rg.uniform(-0.8, 0.8))
m.s(54.2, swarm_out(1.5), 0.05)
# 2 reais por risada: moedas
for k, tm in enumerate([56.0, 56.35, 56.8, 57.2, 57.5, 58.3, 58.8]): m.s(tm, coin(), 0.05 + 0.02 * (k % 2), -0.3 + 0.1 * k)
# plateia no rádio (risada filtrada) + grilo no rádio
lv = load(os.path.join(D, "risada_vo.wav"))
rad = bp(lv[:int(1.9 * SR)], 400, 3000) * 0.9; m.s(63.5, rad / (np.max(np.abs(rad)) + 1e-9), 0.05, 0.3)
m.s(65.0, cri(4700, 3, 0.15), 0.06)
# ponto mais baixo: quase silêncio (só um leve campo de fundo)
field(m, 66.7, 70.9, 1.4, 0.004)
# virada: risquinhos (lápis) e título
for k in range(int((79.4 - 75.6) / 0.075)): m.s(75.6 + k * 0.075 + rg.random() * 0.02, scratch(0.06 + 0.04 * rg.random()), 0.025)
for k in range(19): m.s(79.75 + k * 0.1, scratch(0.07), 0.04)
m.s(82.3, boom(1.4, 70, 3.0), 0.10); m.s(82.3, metal(0.8, 440), 0.01)
field(m, 70.9, 82.0, 2.0, 0.008)
# flashback: relógio e passos
for k in range(6): m.s(86.0 + k * 0.5, tick(1900, 0.04), 0.02)
# vô quieto (93,3–94,9): respiração + silêncio
m.s(94.3, gasp(0.4), 0.03)
# risada do vô (ElevenLabs) e a do Nico (mesma amostra, mais aguda), por cima da narração
v2 = Mix(DUR); L = lv[:int(4.9 * SR)] * np.hanning(int(4.9 * SR)) ** 0.25; L = L / (np.max(np.abs(L)) + 1e-9)
v2.put(v2.sfx, 94.95, L, 0.55)
import scipy.signal as ss
kid = ss.resample(lv[:int(3.2 * SR)], int(3.2 * SR / 1.32)); kid = kid * np.hanning(len(kid)) ** 0.25; kid = kid / (np.max(np.abs(kid)) + 1e-9); v2.put(v2.sfx, 98.0, kid, 0.30)
# grilos saindo pela janela + cortina
field(m, 94.9, 99.8, 2.5, 0.01)
m.s(99.85, swarm_out(2.3), 0.12, -0.5); m.s(100.2, swarm_out(2.0), 0.08, 0.4); m.s(99.9, wind(2.2, 1.0), 0.03); m.s(99.85, rev_whoosh(1.4), 0.04)
# silêncio final: só o tom da sala
m.s(102.7, lp(noise(2.0), 300) * 0.02, 1.0)
wr(os.path.join(D, "bed.wav"), m.bed); wr(os.path.join(D, "sfx.wav"), m.sfx); wr(os.path.join(D, "vo2.wav"), v2.sfx)
voice_wav(os.path.join(D, "ep01_voz.mp3"), os.path.join(D, "voz.wav"), int(DUR * SR))
print("ok", DUR)
