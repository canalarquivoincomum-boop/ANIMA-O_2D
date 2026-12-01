#!/usr/bin/env python3
"""Trilha ORIGINAL + efeitos sonoros do trailer, sintetizados em código (numpy), no estilo de um jogo de PS1 do fim dos anos 90:
piano elétrico FM, pad, guitarra dedilhada (Karplus-Strong), baixo, bateria, melodia de flauta sintética, reverb de sala pequena e
acabamento de 22 kHz/12 bits. Nada aqui é baseado em gravação ou melodia existente.
uso: python3 trailer_audio.py saida.wav"""
import sys, wave, numpy as np
SR = 44100; DUR = 90.1; N = int(DUR * SR); rng = np.random.default_rng(1999)
def mix_in(buf, x, t, g=1.0, pan=0.0):
    i = int(t * SR)
    if i >= buf.shape[1] or i < -len(x): return
    a = max(0, -i); x = x[a:]; i = max(0, i); x = x[:buf.shape[1] - i]; l = g * np.sqrt(0.5 * (1 - pan)) * 1.0; r = g * np.sqrt(0.5 * (1 + pan)) * 1.0
    buf[0, i:i + len(x)] += x * l; buf[1, i:i + len(x)] += x * r
def fft_filter(x, lo=None, hi=None, slope=0.04):
    n = len(x); X = np.fft.rfft(x); f = np.fft.rfftfreq(n, 1 / SR); m = np.ones_like(f)
    if lo: m *= 1 / (1 + np.exp(-(f - lo) / (lo * slope + 1)))
    if hi: m *= 1 / (1 + np.exp((f - hi) / (hi * slope + 1)))
    return np.fft.irfft(X * m, n)
def noise(d): return rng.standard_normal(int(d * SR))
def env(d, a=0.01, r=0.1, curve=1.0):
    n = int(d * SR); t = np.arange(n) / SR; e = np.minimum(1, t / max(a, 1e-4)) * np.minimum(1, np.maximum(0, (d - t)) / max(r, 1e-4)); return e ** curve
def decay(d, tau): t = np.arange(int(d * SR)) / SR; return np.exp(-t / tau)
def midi(n): return 440.0 * 2 ** ((n - 69) / 12)
# ---------- instrumentos ----------
def pad(notes, d, vol=0.12):
    t = np.arange(int(d * SR)) / SR; y = np.zeros_like(t)
    for n in notes:
        f = midi(n)
        for det in (-0.004, 0.0, 0.004):
            for h in range(1, 7): y += np.sin(2 * np.pi * f * (1 + det) * h * t + h) / h ** 1.25
    y = fft_filter(y, hi=2400); return y * env(d, 1.2, 1.6) * vol / len(notes)
def epiano(n, d, vol=0.2):
    f = midi(n); t = np.arange(int(d * SR)) / SR; idx = 2.2 * np.exp(-t / 0.35) + 0.25; y = np.sin(2 * np.pi * f * t + idx * np.sin(2 * np.pi * f * t)) * np.exp(-t / (0.9 + d * 0.3)) + 0.25 * np.sin(2 * np.pi * f * 4 * t) * np.exp(-t / 0.08); return y * np.minimum(1, t / 0.004) * vol
def pluck(n, d=1.2, vol=0.2, bright=0.5):
    f = midi(n); N0 = int(SR / f); out = np.zeros(int(d * SR)); blk = rng.uniform(-1, 1, N0); blk = fft_filter(np.pad(blk, (0, 64)), hi=3500 + bright * 4000)[:N0]; k = 0
    while k < len(out): m = min(N0, len(out) - k); out[k:k + m] = blk[:m]; nb = 0.5 * (blk + np.roll(blk, 1)) * 0.995; blk = nb; k += N0
    return out * vol
def bass(n, d, vol=0.3):
    f = midi(n); t = np.arange(int(d * SR)) / SR; y = np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * 2 * f * t) + 0.12 * np.sin(2 * np.pi * 3 * f * t); y = np.tanh(y * 1.4); return y * np.exp(-t / (d * 0.8 + 0.1)) * np.minimum(1, t / 0.006) * np.minimum(1, (d - t) / 0.04).clip(0) * vol
def flute(n, d, vol=0.16, vib=5.2):
    f = midi(n); t = np.arange(int(d * SR)) / SR; ph = 2 * np.pi * f * t + 0.012 * f / 10 * np.sin(2 * np.pi * vib * t) * np.minimum(1, t / 0.4); y = np.sin(ph) + 0.18 * np.sin(2 * ph) + 0.05 * np.sin(3 * ph); y += 0.02 * fft_filter(noise(d), lo=2000, hi=6000)[:len(t)]; return y * env(d, 0.06, 0.12) * vol
def kick(vol=0.55): t = np.arange(int(0.3 * SR)) / SR; return np.sin(2 * np.pi * (45 + 110 * np.exp(-t * 30)) * t) * np.exp(-t / 0.09) * vol
def snare(vol=0.28): t = np.arange(int(0.25 * SR)) / SR; return (fft_filter(noise(0.25), lo=1200, hi=7000) * np.exp(-t / 0.07) * 0.9 + np.sin(2 * np.pi * 190 * t) * np.exp(-t / 0.05) * 0.5) * vol
def hat(vol=0.1, op=0.04): return fft_filter(noise(op * 2), lo=6500) * decay(op * 2, op * 0.5) * vol
def tom(f=110, vol=0.4, d=0.5): t = np.arange(int(d * SR)) / SR; return np.sin(2 * np.pi * (f + f * 0.6 * np.exp(-t * 14)) * t) * np.exp(-t / 0.18) * vol
def timp(vol=0.6): t = np.arange(int(1.8 * SR)) / SR; return (np.sin(2 * np.pi * (60 + 40 * np.exp(-t * 6)) * t) * np.exp(-t / 0.5) + 0.3 * fft_filter(noise(1.8), hi=300) * np.exp(-t / 0.25)) * vol
def brass(notes, d, vol=0.18):
    t = np.arange(int(d * SR)) / SR; y = np.zeros_like(t)
    for n in notes:
        f = midi(n)
        for h in range(1, 9): y += np.sin(2 * np.pi * f * h * t + 0.3 * h) / h
    y = fft_filter(y, hi=3000); return y * env(d, 0.35, 1.2, 1.2) * vol / len(notes)
# ---------- efeitos ----------
def wind(d, g=0.12): x = fft_filter(noise(d), lo=120, hi=900) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.17 * np.arange(int(d * SR)) / SR)); return x * env(d, 0.6, 0.6) * g
def waves(d, g=0.18): t = np.arange(int(d * SR)) / SR; return fft_filter(noise(d), lo=200, hi=2500) * (0.55 + 0.45 * np.sin(2 * np.pi * 0.11 * t)) * env(d, 0.5, 0.5) * g
def crowd(d, g=0.12): t = np.arange(int(d * SR)) / SR; return fft_filter(noise(d), lo=250, hi=2400) * (0.7 + 0.3 * np.sin(2 * np.pi * 0.8 * t + np.sin(t))) * env(d, 0.3, 0.3) * g
def engine(d, f0=70, f1=70, g=0.14, saw=True):
    t = np.arange(int(d * SR)) / SR; f = np.linspace(f0, f1, len(t)); ph = 2 * np.pi * np.cumsum(f) / SR; y = sum(np.sin(ph * h) / h for h in range(1, 9)) * (1 + 0.3 * np.sin(2 * np.pi * 9 * t)); return fft_filter(y, hi=1500) * env(d, 0.1, 0.2) * g
def jet(d, g=0.12): t = np.arange(int(d * SR)) / SR; f = 150 + 18 * np.sin(2 * np.pi * 0.7 * t); ph = 2 * np.pi * np.cumsum(f) / SR; y = np.sign(np.sin(ph)) * 0.5 + fft_filter(noise(d), lo=600, hi=3000) * 0.5; return fft_filter(y, hi=3500) * env(d, 0.1, 0.2) * g
def rotor(d, g=0.12, rate=17): t = np.arange(int(d * SR)) / SR; return fft_filter(noise(d), lo=60, hi=700) * (0.4 + 0.6 * (0.5 + 0.5 * np.sin(2 * np.pi * rate * t)) ** 3) * env(d, 0.3, 0.3) * g
def siren(d, g=0.1, a=700, b=1000, rate=1.4): t = np.arange(int(d * SR)) / SR; f = a + (b - a) * (0.5 + 0.5 * np.sin(2 * np.pi * rate * t)); ph = 2 * np.pi * np.cumsum(f) / SR; return fft_filter(np.sign(np.sin(ph)) * 0.6 + np.sin(ph) * 0.4, hi=2400) * env(d, 0.3, 0.3) * g
def rain(d, g=0.14): return fft_filter(noise(d), lo=1500, hi=9000) * env(d, 0.4, 0.4) * g
def thunder(g=0.35): t = np.arange(int(3.0 * SR)) / SR; return fft_filter(noise(3.0), hi=180) * np.exp(-t / 1.1) * (1 + 0.5 * np.sin(2 * np.pi * 7 * t)) * g
def crickets(d, g=0.05): t = np.arange(int(d * SR)) / SR; return np.sin(2 * np.pi * 4300 * t) * (np.sin(2 * np.pi * 16 * t) > 0.2) * (0.5 + 0.5 * np.sin(2 * np.pi * 1.1 * t)) * env(d, 0.5, 0.5) * g
def hum(d, f=120, g=0.04): t = np.arange(int(d * SR)) / SR; return (np.sin(2 * np.pi * f * t) + 0.4 * np.sin(2 * np.pi * 2 * f * t)) * env(d, 0.2, 0.2) * g
def gull(g=0.06): t = np.arange(int(0.55 * SR)) / SR; f = 1600 + 900 * np.sin(np.pi * t / 0.55) - 500 * t; return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / 0.55) ** 0.7 * g
def splash(g=0.25): t = np.arange(int(0.7 * SR)) / SR; return fft_filter(noise(0.7), lo=300, hi=6000) * np.exp(-t / 0.2) * g
def whoosh(d=0.6, g=0.18): t = np.arange(int(d * SR)) / SR; x = fft_filter(noise(d), lo=400 + 0 * t[0], hi=3500); return x * np.sin(np.pi * t / d) ** 2 * g
def hit(g=0.45): t = np.arange(int(1.4 * SR)) / SR; return (np.sin(2 * np.pi * (48 + 60 * np.exp(-t * 14)) * t) * np.exp(-t / 0.4) + 0.4 * fft_filter(noise(1.4), hi=2200) * np.exp(-t / 0.18)) * g
def click(g=0.2): t = np.arange(int(0.05 * SR)) / SR; return fft_filter(noise(0.05), lo=1500) * np.exp(-t / 0.008) * g
def shutter(g=0.25): return np.concatenate([click(g), np.zeros(int(0.06 * SR)), click(g * 0.8)])
def ding(g=0.18): t = np.arange(int(0.9 * SR)) / SR; return (np.sin(2 * np.pi * 988 * t) + 0.6 * np.sin(2 * np.pi * 1318 * t)) * np.exp(-t / 0.3) * g
def sting(g=0.18): return np.concatenate([np.sin(2 * np.pi * f * np.arange(int(0.16 * SR)) / SR) * np.exp(-np.arange(int(0.16 * SR)) / SR / 0.1) * g for f in (784, 988, 1175)])
def foot(g=0.12): t = np.arange(int(0.12 * SR)) / SR; return fft_filter(noise(0.12), lo=80, hi=700) * np.exp(-t / 0.03) * g
def squeal(d, g=0.1): t = np.arange(int(d * SR)) / SR; return fft_filter(noise(d), lo=1800, hi=4200) * (0.6 + 0.4 * np.sin(2 * np.pi * 7 * t)) * env(d, 0.05, 0.2) * g
def glitch(d=0.5, g=0.2): t = np.arange(int(d * SR)) / SR; return np.sign(np.sin(2 * np.pi * (300 + 1500 * np.sin(2 * np.pi * 9 * t)) * t)) * (rng.random(len(t)) > 0.4) * g * np.exp(-t / d * 2)
def riser(d, g=0.25): t = np.arange(int(d * SR)) / SR; k = t / d; return (fft_filter(noise(d), lo=300, hi=7000) * k ** 2 + np.sin(2 * np.pi * np.cumsum(180 + 1600 * k ** 2) / SR) * 0.5 * k) * k * g
def reverb(x, tail=0.9, damp=5500, seed=1):
    r = np.random.default_rng(seed); n = int(tail * SR); t = np.arange(n) / SR; ir = r.standard_normal(n) * np.exp(-t / (tail * 0.28)); ir = fft_filter(ir, hi=damp); ir[:int(0.012 * SR)] *= 0.2; ir /= np.sqrt((ir ** 2).sum()) + 1e-9
    L = len(x) + n; X = np.fft.rfft(x, L); return np.fft.irfft(X * np.fft.rfft(ir, L), L)[:len(x)]
def build():
    M = np.zeros((2, N)); F = np.zeros((2, N)); beat = 60 / 92.0; bar = beat * 4; T0 = 2.7
    A = [([57, 61, 64, 68], 0), ([52, 56, 59], 1), ([54, 57, 61, 64], 2), ([50, 54, 57, 61], 3)]          # Amaj7 | E/G# | F#m7 | Dmaj7  (maiores)
    Bs = [45, 44, 42, 38]; Am = [([57, 60, 64], 45), ([53, 57, 60], 41), ([48, 52, 55], 36), ([55, 59, 62], 43)]  # Am | F | C | G  (sombrio)
    def bar_t(i): return T0 + i * bar
    nb = int((DUR - T0) / bar) + 1
    # --- pads e piano por seção
    for i in range(nb):
        t = bar_t(i)
        if t >= 76.5: ch = A[i % 4][0]; mix_in(M, pad(ch, bar * 1.05, 0.15), t, 1.0, -0.2); continue
        dark = 59.5 <= t < 76.5
        if dark: ch, root = Am[i % 4][0], Am[i % 4][1]; mix_in(M, pad(ch, bar * 1.05, 0.12), t, 1.0, 0.1)
        else: ch = A[i % 4][0]; mix_in(M, pad(ch, bar * 1.05, 0.11 if t < 41.3 else 0.13), t, 1.0, -0.1)
        # arpejo de piano elétrico
        if t < 59.5 or t >= 72.8:
            pat = [0, 1, 2, 3, 2, 1, 2, 3] if t < 41.3 else [0, 2, 1, 3, 2, 3, 1, 2]; step = beat / 2
            for k, p in enumerate(pat):
                if t < 19.2 and k % 2: continue
                n = ch[p % len(ch)] + 12; mix_in(M, epiano(n, step * 2.2, 0.15), t + k * step, 1.0, 0.25 if k % 2 else -0.25)
        else:   # compasso sombrio: motivo de piano com pausas
            for k, p in enumerate([0, 2, 1, 2]): mix_in(M, epiano(ch[p % len(ch)] + 12, beat * 1.4, 0.16), t + k * beat, 1.0, 0.1)
    # --- baixo e bateria
    for i in range(nb):
        t = bar_t(i)
        if 19.2 <= t < 72.8 or 76.5 <= t < 82:
            r = (Am[i % 4][1] if 59.5 <= t < 76.5 else Bs[i % 4]); pat = [0, 0, 7, 0, 5, 0, 7, 3] if t < 59.5 else [0, 0, 0, 12, 0, 0, 7, 0]
            for k, p in enumerate(pat):
                if t < 24.8 and k not in (0, 4): continue
                mix_in(M, bass(r + p, beat * 0.45, 0.28), t + k * beat / 2, 1.0, 0.0)
        if 21.7 <= t < 72.8:
            big = t >= 41.3
            for k in range(8):
                tk = t + k * beat / 2
                if k in (0, 3) or (big and k in (4, 6)): mix_in(M, kick(0.5), tk, 1.0)
                if k in (2, 6): mix_in(M, snare(0.22 if t < 41.3 else 0.3), tk, 1.0, 0.1)
                if t >= 24.8 or k % 2 == 0: mix_in(M, hat(0.07 if t < 41.3 else 0.1, 0.03), tk, 1.0, 0.3 if k % 2 else -0.3)
                if big and k % 2 == 1: mix_in(M, hat(0.08, 0.03), tk + beat / 4, 1.0, -0.2)
    # --- guitarra dedilhada (a partir do plano 8) e melodia de flauta
    for i in range(nb):
        t = bar_t(i)
        if 19.2 <= t < 59.5 or 76.5 <= t < 82:
            ch = A[i % 4][0]
            for k in range(8):
                n = ch[[0, 1, 2, 3, 2, 1, 3, 2][k] % len(ch)] + 12 + (12 if k in (3, 6) else 0)
                if 76.5 <= t: continue
                mix_in(M, pluck(n, 1.1, 0.2), t + k * beat / 2, 1.0, 0.3 if k % 2 else -0.3)
    P1 = [[(0, 76, 1), (1, 78, 0.5), (1.5, 81, 2.5)], [(0, 80, 1), (1, 78, 1), (2, 76, 2)], [(0, 78, 1), (1, 81, 1.5), (2.5, 83, 0.5), (3, 81, 1)], [(0, 78, 2), (2, 76, 1), (3, 74, 1)]]
    P2 = [[(0, 81, 1), (1, 85, 1.5), (2.5, 83, 0.5), (3, 81, 1)], [(0, 80, 2), (2, 83, 2)], [(0, 85, 1), (1, 83, 1), (2, 81, 2)], [(0, 78, 1.5), (1.5, 81, 0.5), (2, 83, 2)]]
    for i in range(nb):
        t = bar_t(i)
        if 24.8 <= t < 41.3 or 41.3 <= t < 59.5 or 76.5 <= t < 90:
            ph = P1 if t < 41.3 else P2
            if 76.5 <= t: ph = P2
            for (b0, n, d) in ph[i % 4]: mix_in(M, flute(n, d * beat * 0.95, 0.15 if t < 41.3 else 0.17), t + b0 * beat, 1.0, 0.05)
    # --- clímax: percussão e metais no título (82.0)
    mix_in(M, timp(0.9), 82.0, 1.0); mix_in(M, hit(0.5), 82.0, 1.0); mix_in(M, brass([57, 64, 69, 73], 6.0, 0.22), 82.0, 1.0, -0.1); mix_in(M, brass([45, 52], 6.0, 0.18), 82.0, 1.0)
    for k, t in enumerate([78.0, 79.3, 80.6, 81.3, 81.65]): mix_in(M, tom(100 + k * 12, 0.45), t, 1.0, -0.2 + 0.1 * k)
    mix_in(M, riser(5.5, 0.22), 76.5, 1.0); mix_in(M, riser(1.0, 0.3), 58.5, 1.0)
    # silêncio dramático no corte abstrato (59.5–60.5): derruba a música
    for a, b in [(59.5, 60.5)]: i0, i1 = int(a * SR), int(b * SR); M[:, i0:i1] *= np.linspace(0.15, 0.15, i1 - i0)
    M = np.stack([reverb(M[0], 0.9, 5500, 1), reverb(M[1], 0.9, 5500, 2)]) * 0.28 + M * 0.9
    # --- efeitos sonoros por plano
    def L(t0, t1, fn, gain=1.0, pan=0.0, **kw): mix_in(F, fn(t1 - t0, **kw), t0, gain, pan)
    L(0, 2.7, hum, 0.5, 0, f=60, g=0.05)
    L(2.7, 5.0, wind, 1, 0, g=0.08); L(2.7, 5.0, engine, 1, 0.3, f0=60, f1=64, g=0.04); mix_in(F, gull(), 3.2, 1, -0.4); mix_in(F, gull(), 4.1, 1, 0.5)
    L(5.0, 6.5, wind, 1, 0, g=0.14); L(5.0, 6.5, hum, 1, 0, f=330, g=0.025)
    L(6.5, 8.5, engine, 1.0, 0, f0=55, f1=57, g=0.12); L(6.5, 8.5, crowd, 0.6, 0.3, g=0.05); mix_in(F, click(0.12), 7.2, 1, 0.2)
    L(8.5, 10.9, hum, 1, 0, f=70, g=0.04); [mix_in(F, click(0.14), t, 1, -0.2) for t in (9.0, 9.5, 10.0, 10.5)]
    L(10.9, 18.4, waves, 1, 0, g=0.12); L(10.9, 18.4, jet, 1, 0.2, g=0.1)
    L(18.4, 19.2, whoosh, 1, 0, g=0.3); L(19.2, 21.7, crickets, 1, 0, g=0.05); L(19.2, 21.7, rotor, 1, 0.4, g=0.1, rate=24); mix_in(F, gull(0.05), 20.0, 1, 0.6)
    L(21.7, 23.3, crowd, 1, 0, g=0.17); L(21.7, 23.3, waves, 1, 0.2, g=0.12); mix_in(F, gull(), 22.3, 1, -0.5)
    L(23.3, 24.8, engine, 1, 0.2, f0=130, f1=190, g=0.16); mix_in(F, splash(0.3), 24.1, 1, 0.1); mix_in(F, hit(0.2), 23.3, 1)
    L(24.8, 27.4, engine, 1, -0.3, f0=80, f1=95, g=0.1); L(24.8, 27.4, crowd, 1, 0.3, g=0.07)
    L(27.4, 29.0, crowd, 1, 0.2, g=0.08); L(27.4, 29.0, engine, 1, -0.4, f0=52, f1=50, g=0.1)
    L(29.0, 30.0, crowd, 1, 0, g=0.12)
    mix_in(F, click(0.3), 30.9, 1); mix_in(F, hit(0.12), 30.95, 1); L(30.0, 32.6, wind, 1, 0, g=0.04)
    L(32.6, 34.1, engine, 1, 0.5, f0=90, f1=160, g=0.12); L(32.6, 34.1, whoosh, 1, -0.3, g=0.12); L(34.1, 35.7, crowd, 1, 0, g=0.22)
    L(35.7, 37.4, rotor, 1, 0, g=0.1, rate=22); L(35.7, 37.4, wind, 1, 0, g=0.1); L(37.4, 39.8, waves, 1, 0, g=0.06); L(37.4, 39.8, crowd, 1, 0.3, g=0.05); mix_in(F, splash(0.1), 38.5, 1, -0.3)
    L(39.8, 41.3, wind, 1, 0, g=0.1); L(39.8, 41.3, hum, 1, 0, f=55, g=0.05)
    mix_in(F, ding(0.12), 41.3, 1); mix_in(F, ding(0.12), 42.4, 1); mix_in(F, ding(0.12), 43.9, 1); L(43.9, 45.5, engine, 1, 0, f0=80, f1=95, g=0.06)
    L(45.5, 46.5, rotor, 1, 0, g=0.16, rate=19); L(45.5, 46.5, crowd, 1, 0, g=0.12); L(46.5, 47.5, crowd, 1, 0, g=0.1)
    for k in range(5): mix_in(F, click(0.1), 46.6 + k * 0.18, 1, 0.5)
    L(47.5, 48.6, hum, 1, 0, f=120, g=0.05); mix_in(F, ding(0.04), 47.6, 1); mix_in(F, ding(0.04), 48.4, 1)
    mix_in(F, ding(0.2), 48.6, 1); [mix_in(F, foot(0.18), t, 1, 0.1) for t in (48.9, 49.2, 49.5)]
    L(49.9, 52.2, rain, 1, 0, g=0.16); L(49.9, 52.2, wind, 1, 0, g=0.1); mix_in(F, thunder(0.35), 50.3, 1)
    L(52.2, 54.0, engine, 1, 0, f0=48, f1=48, g=0.1); L(52.2, 54.0, crickets, 1, 0, g=0.04)
    L(54.0, 55.0, hum, 1, 0, f=3000, g=0.004); L(54.0, 55.0, rain, 1, 0, g=0.05)
    L(55.0, 57.3, crowd, 1, 0, g=0.12); [mix_in(F, splash(0.12), t, 1, 0.3) for t in (55.4, 56.2, 56.9)]
    L(57.3, 59.5, crickets, 1, 0, g=0.06); L(57.3, 59.5, wind, 1, 0, g=0.04)
    mix_in(F, glitch(1.0, 0.25), 59.5, 1); L(59.5, 60.5, hum, 1, 0, f=60, g=0.12)
    L(60.5, 62.5, engine, 1, 0, f0=60, f1=62, g=0.14); L(60.5, 62.5, siren, 1, 0.4, g=0.05); L(60.5, 62.5, wind, 1, 0, g=0.05)
    L(62.5, 63.6, engine, 1, 0, f0=58, f1=58, g=0.08); L(62.5, 63.6, wind, 1, 0, g=0.08)
    mix_in(F, sting(0.2), 63.6, 1); L(63.6, 64.6, rotor, 1, 0, g=0.12, rate=18); L(63.6, 64.6, siren, 1, 0.3, g=0.07)
    mix_in(F, shutter(0.3), 64.8, 1); mix_in(F, shutter(0.3), 65.2, 1)
    L(65.6, 66.7, engine, 1, 0.2, f0=150, f1=280, g=0.14); L(65.6, 66.7, crowd, 1, 0, g=0.06)
    mix_in(F, sting(0.2), 66.7, 1); L(66.7, 67.7, siren, 1, 0, g=0.1, a=650, b=900, rate=1.7); L(66.7, 67.7, rotor, 1, 0, g=0.1, rate=19)
    L(67.7, 68.7, wind, 1, 0, g=0.03); L(67.7, 68.7, hum, 1, 0, f=50, g=0.05); mix_in(F, click(0.1), 68.2, 1)
    L(68.7, 70.3, hum, 1, 0, f=120, g=0.05); [mix_in(F, foot(0.14), t, 1, 0.0) for t in (69.0, 69.4, 69.8, 70.2)]
    L(70.3, 72.8, engine, 1, 0, f0=75, f1=95, g=0.17); L(70.3, 72.8, squeal, 1, 0.2, g=0.09); L(70.3, 72.8, wind, 1, 0, g=0.06)
    L(72.8, 76.5, hum, 1, 0, f=100, g=0.04); [mix_in(F, click(0.08), t, 1, -0.2) for t in (73.5, 74.5, 75.5)]
    L(76.5, 82.0, wind, 1, 0, g=0.08); [mix_in(F, foot(0.12), t, 1) for t in (77.0, 77.6, 78.2, 78.8, 79.4, 80.0)]; mix_in(F, ding(0.12), 76.6, 1)
    L(82.0, 90.0, wind, 1, 0, g=0.05)
    F = np.stack([reverb(F[0], 0.35, 7000, 3), reverb(F[1], 0.35, 7000, 4)]) * 0.18 + F * 0.9
    # --- filtro de telefone nos clipes verticais
    mask = np.zeros(N)
    for a, b in [(41.3, 45.5), (46.5, 47.5), (49.9, 52.2), (57.3, 59.5)]: i0, i1 = int(a * SR), int(b * SR); mask[i0:i1] = 1
    mask = fft_filter(mask, hi=6)
    for c in (0, 1):
        bp = fft_filter(M[c] + F[c], lo=420, hi=3200); M[c] = M[c] * (1 - mask * 0.8) + bp * mask * 0.8 * 0.8 * 0 + 0; F[c] = F[c] * (1 - mask * 0.8) + bp * mask * 0.8
    out = M * 1.0 + F * 1.0
    # --- acabamento de SPU: 22 kHz / 12 bits e saturação suave
    for c in (0, 1):
        y = fft_filter(out[c], hi=9000, slope=0.02); y = np.repeat(y[::2], 2)[:N]; y = np.round(y * 2048) / 2048; out[c] = np.tanh(y * 1.1)
    # fade final e cartão inicial em silêncio
    fadeo = np.clip((DUR - np.arange(N) / SR) / 2.0, 0, 1); out *= fadeo; out *= np.clip((np.arange(N) / SR - 0.2) / 0.5, 0, 1)
    out = out / np.abs(out).max() * 0.92; return out
def main(path):
    y = build(); data = (y.T * 32767).astype('<i2').tobytes()
    with wave.open(path, 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(data)
    print('ok', path, '%.1f s' % (y.shape[1] / SR), 'rms %.3f' % np.sqrt((y ** 2).mean()))
main(sys.argv[1] if len(sys.argv) > 1 else 'out/trailer_audio.wav')
