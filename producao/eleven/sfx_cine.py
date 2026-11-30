"""sfx_cine.py — efeitos cinematográficos sintetizados (impacto, riser, taiko, batimento, fogo, vento, reverb). Tudo gerado, nada de amostras."""
import numpy as np
from sfxlib import *
def verb(x, rt=1.6, wet=0.35, seed=3):
    r = np.random.default_rng(seed); n = int(rt * SR); ir = r.standard_normal(n) * np.exp(-np.arange(n) / SR * (6.9 / rt)); ir = lp(ir, 5000)
    N = len(x) + n; y = np.fft.irfft(np.fft.rfft(x, N) * np.fft.rfft(ir, N), N); y = y / (np.max(np.abs(y)) + 1e-9) * (np.max(np.abs(x)) + 1e-9)
    out = np.zeros(N); out[:len(x)] += x * (1 - wet); out += y * wet; return out
def boom(d=2.2, f0=48, k=2.4):
    t = tt(d); fr = f0 * (1 + 1.6 * np.exp(-t * 9)); ph = 2 * np.pi * np.cumsum(fr) / SR
    return (np.sin(ph) * np.exp(-t * k) + 0.5 * lp(noise(d), 220) * np.exp(-t * 4.5) + 0.18 * np.sin(ph * 2.01) * np.exp(-t * 6))
def crack(d=0.25): return hp(noise(d), 1500) * np.exp(-tt(d) * 22)
def metal(d=1.6, f0=520):
    t = tt(d); return sum(a * np.sin(2 * np.pi * f0 * r * t) * np.exp(-t * dd) for a, r, dd in [(1, 1, 3), (0.6, 2.76, 4), (0.5, 5.4, 6), (0.3, 8.9, 9)])
def impact(big=1.0): x = np.zeros(int(3.2 * SR)); b = boom(3.0, 46, 1.8) * big; x[:len(b)] += b; c = crack(); x[:len(c)] += c * 0.9 * big; m = metal(1.6) * 0.18 * big; x[:len(m)] += m; return verb(x, 2.2, 0.38)
def riser(d, f0=120, f1=2600, g=1.0):
    t = tt(d); n = bp(noise(d), 200, 4000) * (t / d) ** 2.2; fr = np.linspace(f0, f1, len(t)); s = np.sin(2 * np.pi * np.cumsum(fr) / SR) * (t / d) ** 2
    return (n * 0.8 + s * 0.35) * g
def rev_whoosh(d=0.7): t = tt(d); return bp(noise(d), 300, 3500) * (t / d) ** 3
def taiko(f0=78, d=1.4):
    t = tt(d); fr = f0 * (1 + 0.9 * np.exp(-t * 14)); ph = 2 * np.pi * np.cumsum(fr) / SR
    return verb((np.sin(ph) * np.exp(-t * 3.6) + 0.7 * bp(noise(d), 120, 900) * np.exp(-t * 18) + 0.3 * hp(noise(d), 2500) * np.exp(-t * 60)), 1.4, 0.3)
def heart(): x = np.zeros(int(0.9 * SR)); a = boom(0.4, 62, 9); b = boom(0.35, 54, 10); x[:len(a)] += a; i = int(0.28 * SR); x[i:i + len(b)] += b * 0.7; return x
def fire(d, g=1.0):
    x = np.zeros(int(d * SR)); r = np.random.default_rng(5)
    for _ in range(int(d * 28)): i = r.integers(0, len(x) - 3000); c = crackle(0.12); x[i:i + len(c)] += c[:min(len(c), len(x) - i)] * r.uniform(0.2, 1.0)
    return (x + lp(noise(d), 900) * 0.05) * g
def wind(d, g=1.0): t = tt(d); return bp(noise(d), 180, 1400) * (0.5 + 0.5 * np.sin(2 * np.pi * t / 5.5)) * g
def choir(m, t0, d, notes, g):
    t = tt(d)
    y = sum((np.sin(2 * np.pi * midi(n) * t * (1 + 0.003 * np.sin(2 * np.pi * 5.2 * t + n))) + 0.45 * np.sin(2 * np.pi * midi(n) * 2 * t) + 0.25 * np.sin(2 * np.pi * midi(n) * 3 * t)) for n in notes)
    m.b(t0, y * env(len(t), d * 0.45, d * 0.45), g)
# ---- extras para a Parte 1 v3
def gasp(d=0.55, g=1.0):
    t = tt(d); n = bp(noise(d), 500, 2600) * (np.sin(np.pi * np.minimum(t / d, 1)) ** 1.5) * (0.3 + 0.7 * (t / d)); return n * g
def chain(d=0.9):
    x = np.zeros(int(d * SR)); r = np.random.default_rng(11)
    for _ in range(7): i = int(r.uniform(0, d - 0.25) * SR); m = metal(0.25, r.uniform(1800, 3200)) * r.uniform(0.3, 1.0); x[i:i + len(m)] += m[:len(x) - i]
    return x
def glint():
    a = chime(3136, 0.7) * 0.7; b = chime(4186, 0.5) * 0.5; n = max(len(a), len(b)); x = np.zeros(n); x[:len(a)] += a; x[:len(b)] += b; return x
