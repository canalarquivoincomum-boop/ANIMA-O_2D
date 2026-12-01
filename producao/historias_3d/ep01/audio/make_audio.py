#!/usr/bin/env python3
"""EP01 — trilha (original) + efeitos sintetizados + mixagem com a narração (voz.mp3).
Sincronia: tempos de plano de ep01/shots.py (TIMES) e palavras.json.
Saída: mix.wav (44,1 kHz estéreo). Só numpy + ffmpeg."""
import numpy as np, subprocess, wave, os, sys, json
SR = 44100
DUR = 44.9
N = int(DUR * SR)
rng = np.random.default_rng(7)
HERE = os.path.dirname(os.path.abspath(__file__))


def T(x): return np.arange(int(x * SR)) / SR


def bp(x, lo, hi):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    X[(f < lo) | (f > hi)] = 0
    return np.fft.irfft(X, len(x))


def lp(x, fc):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); X *= 1 / (1 + (f / fc) ** 4)
    return np.fft.irfft(X, len(x))


def hp(x, fc):
    return x - lp(x, fc)


def env(n, a, d, s=0.0, r=0.0):
    e = np.zeros(n); na, nd = int(a * SR), int(d * SR)
    e[:na] = np.linspace(0, 1, max(na, 1)); e[na:na + nd] = np.linspace(1, s, max(nd, 1))[:n - na] if na < n else 0
    e[na + nd:] = s
    if r > 0: nr = int(r * SR); e[-nr:] *= np.linspace(1, 0, nr)
    return e


def expdec(n, tau): return np.exp(-np.arange(n) / (tau * SR))


def put(mix, x, at, gain=1.0, pan=0.0):
    i = int(at * SR)
    if i >= N: return
    x = x[: N - i]
    l = np.cos((pan + 1) * np.pi / 4); r = np.sin((pan + 1) * np.pi / 4)
    mix[0, i:i + len(x)] += x * gain * l; mix[1, i:i + len(x)] += x * gain * r


# ------------------------------------------------------------- instrumentos
def tone(f, d, kind='bell', amp=1.0):
    t = T(d)
    if kind == 'bell':   # celesta/glockenspiel simples
        x = np.sin(2 * np.pi * f * t) * expdec(len(t), 0.55) + 0.35 * np.sin(2 * np.pi * f * 2.76 * t) * expdec(len(t), 0.18) + 0.2 * np.sin(2 * np.pi * f * 5.4 * t) * expdec(len(t), 0.07)
        x *= np.minimum(1, t / 0.004)
    elif kind == 'pad':
        x = sum(np.sin(2 * np.pi * f * (1 + dt) * t + ph) for dt, ph in ((0, 0), (0.004, 1.3), (-0.004, 2.1))) / 3
        x += 0.3 * np.sin(2 * np.pi * f * 2 * t)
        x *= np.minimum(1, t / 1.2) * np.minimum(1, (d - t) / 1.2)
    elif kind == 'bass':
        x = np.sin(2 * np.pi * f * t) * expdec(len(t), 0.9) * np.minimum(1, t / 0.01) + 0.2 * np.sin(2 * np.pi * f * 2 * t) * expdec(len(t), 0.3)
    elif kind == 'pluck':
        x = np.zeros(len(t)); per = int(SR / f); buf = rng.uniform(-1, 1, per)
        for i in range(len(t)):
            x[i] = buf[i % per]; buf[i % per] = 0.5 * (buf[i % per] + buf[(i + 1) % per]) * 0.997
        x = lp(x, 3500)
    return x * amp


def reverb(x, secs=1.6, wet=0.3):
    n = int(secs * SR); ir = rng.standard_normal(n) * np.exp(-np.arange(n) / (0.3 * SR)); ir = lp(ir, 5000)
    out = np.zeros_like(x)
    for c in range(2):
        L = len(x[c]) + n
        y = np.fft.irfft(np.fft.rfft(x[c], L) * np.fft.rfft(ir * (1 if c == 0 else np.roll(ir, 331)), L), L)[:len(x[c])]
        out[c] = y / (np.abs(y).max() + 1e-9) * np.abs(x[c]).max() * 1.0
    return x * (1 - wet) + out * wet


# ------------------------------------------------------------- SFX
def sfx_footstep():
    n = int(0.12 * SR); x = bp(rng.standard_normal(n), 120, 1400) * expdec(n, 0.03) * 1.4
    return x + 0.3 * np.sin(2 * np.pi * 90 * T(0.12)) * expdec(n, 0.04)


def sfx_locker():
    n = int(0.6 * SR); t = T(0.6)
    x = bp(rng.standard_normal(n), 300, 5000) * expdec(n, 0.05)
    for f, a in ((420, 1.0), (790, 0.7), (1330, 0.5), (2100, 0.3)): x += a * np.sin(2 * np.pi * f * t) * expdec(n, 0.09) * 0.4
    return x


def sfx_paper():
    n = int(0.45 * SR); x = bp(rng.standard_normal(n), 1500, 9000) * env(n, 0.02, 0.4, 0.0) * (0.6 + 0.4 * rng.uniform(0, 1, n) ** 3)
    return x * 0.8


def sfx_pop():
    t = T(0.5); x = np.sin(2 * np.pi * (500 + 900 * np.exp(-t * 30)) * t) * expdec(len(t), 0.07)
    return x + 0.4 * tone(1568, 0.5, 'bell')


def sfx_rain(d):
    n = int(d * SR); x = bp(rng.standard_normal(n), 2500, 9000) * 0.7 + bp(rng.standard_normal(n), 400, 1500) * 0.3
    x *= 0.6 + 0.4 * np.interp(np.arange(n), np.arange(0, n, SR // 20), rng.uniform(0, 1, len(range(0, n, SR // 20))))
    return x * np.minimum(1, T(d) / 0.8) * np.minimum(1, (d - T(d)) / 0.8)


def sfx_thunder():
    n = int(3.2 * SR); x = lp(rng.standard_normal(n), 140) * env(n, 0.5, 2.5, 0.0) * 6
    return x


def sfx_rummage(d):
    n = int(d * SR); x = np.zeros(n)
    for _ in range(int(d * 11)):
        i = rng.integers(0, n - 4000); m = rng.integers(1500, 4000)
        x[i:i + m] += bp(rng.standard_normal(m), 400, 4000) * expdec(m, 0.02) * rng.uniform(0.4, 1)
    return x


def sfx_bird(f0):
    t = T(0.18); f = f0 * (1 + 0.35 * np.sin(2 * np.pi * 14 * t)) * (1 + 0.3 * t)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / 0.18) * 0.5


def sfx_whoosh(d=0.6):
    n = int(d * SR); x = bp(rng.standard_normal(n), 300, 3500) * np.sin(np.pi * T(d) / d) ** 2
    return x * 0.7


def sfx_chair():
    n = int(0.5 * SR); return bp(rng.standard_normal(n), 200, 2500) * env(n, 0.05, 0.4, 0.0) * 0.5 * (0.5 + 0.5 * np.sin(np.arange(n) / SR * 60))


# ------------------------------------------------------------- música
def music():
    m = np.zeros((2, N))
    bpm = 84; beat = 60 / bpm
    A = 220.0
    def nf(semi): return A * 2 ** (semi / 12)
    # progressão: Am | F | C | G  (suspense leve) ... final em Am→C→G→C (acolhedor)
    prog_minor = [[0, 3, 7], [-4, 0, 3], [3, 7, 10], [-2, 2, 5]]
    prog_major = [[3, 7, 10], [-2, 2, 5], [0, 4, 7], [3, 7, 10]]
    bar = 4 * beat
    t0 = 0.0; bi = 0
    while t0 < DUR:
        warm = t0 >= 37.5
        ch = (prog_major if warm else prog_minor)[bi % 4]
        gain = 0.55 if t0 > 3 else 0.35 + 0.1 * t0
        for k, s in enumerate(ch):
            put(m, tone(nf(s - 12), bar * 1.15, 'pad', 0.10), t0, gain, (-0.4, 0.0, 0.4)[k])
        put(m, tone(nf(ch[0] - 24), bar, 'bass', 0.55), t0, gain)
        # arpejo de sino (mistério) em colcheias esparsas
        pat = [0, 2, 1, 2, 0, 1, 2, 1] if not warm else [0, 1, 2, 1, 2, 1, 0, 1]
        for j, p in enumerate(pat):
            if (j % 2 == 0 or t0 > 12) and t0 > 1.0:
                put(m, tone(nf(ch[p % 3] + 12), 1.2, 'bell', 0.16 if not warm else 0.2), t0 + j * beat / 2 + (0.02 if j % 2 else 0), gain * (0.8 if j % 4 else 1.0), (-0.3 if j % 2 else 0.3))
        # pulso suave (relógio) nos compassos de tensão
        if 8.5 <= t0 < 38 and not warm:
            for b in range(4):
                put(m, bp(rng.standard_normal(int(0.04 * SR)), 1800, 5000) * expdec(int(0.04 * SR), 0.01) * 0.5, t0 + b * beat, 0.35)
        t0 += bar; bi += 1
    return m


def main():
    mix = np.zeros((2, N))
    mus = music()
    mus = reverb(mus, 1.8, 0.28)
    # ----------------------------------------------------------- efeitos (tempos do roteiro)
    # A corredor: passos 0–2.3, armário 2.7, papel 3.2
    for k in range(5): put(mix, sfx_footstep(), 0.25 + k * 0.47, 0.30 - 0.03 * k, 0.0)
    put(mix, sfx_locker(), 2.65, 0.35, -0.5); put(mix, sfx_paper(), 3.15, 0.45, -0.4)
    # B: close do bilhete
    put(mix, sfx_whoosh(0.5), 3.5, 0.25)
    # C: Caio revirando a mochila + resmungo de objetos
    put(mix, sfx_rummage(1.3), 7.45, 0.5, 0.5); put(mix, sfx_locker(), 7.4, 0.25, 0.5)
    # D: chuva + trovão + relógio
    put(mix, sfx_rain(5.0), 8.5, 0.30); put(mix, sfx_thunder(), 10.3, 0.30)
    for k in range(4): put(mix, bp(rng.standard_normal(int(0.03 * SR)), 2000, 6000) * expdec(int(0.03 * SR), 0.008) * 0.8, 9.1 + k * 0.9, 0.22, -0.7)
    # E: ar de tensão (sub grave) e respiração de ambiente
    put(mix, lp(rng.standard_normal(int(3.4 * SR)), 180) * env(int(3.4 * SR), 1.2, 1.5, 0.3) * 1.0, 12.7, 0.2)
    # F: whoosh + pop quando o bilhete aparece, corte para close
    put(mix, sfx_pop(), 17.5, 0.55); put(mix, sfx_whoosh(0.4), 17.35, 0.3); put(mix, sfx_paper(), 18.9, 0.25)
    # H: papel + respiro
    put(mix, sfx_paper(), 20.5, 0.3)
    # I: pátio, pássaros, vento
    for i, tt in enumerate((24.7, 25.5, 26.8)): put(mix, sfx_bird(3200 + 300 * i), tt, 0.14, rng.uniform(-0.6, 0.6))
    put(mix, lp(rng.standard_normal(int(14 * SR)), 900) * 0.04 * np.minimum(1, T(14) / 2), 24.4, 1.0)
    # J: passos do Teo chegando
    for k in range(6): put(mix, sfx_footstep(), 28.1 + k * 0.45, 0.22, -0.6 + 0.12 * k)
    put(mix, sfx_paper(), 31.3, 0.28)
    # K→L: cadeira/degrau, final caloroso
    put(mix, sfx_chair(), 38.3, 0.3); put(mix, sfx_footstep(), 39.0, 0.2); put(mix, sfx_footstep(), 39.4, 0.2)
    put(mix, tone(nf := 880.0, 1.8, 'bell'), 41.2, 0.18)
    for tt in (41.5, 42.8): put(mix, sfx_bird(3500), tt, 0.1, 0.4)
    mix = reverb(mix, 0.7, 0.12)
    # ----------------------------------------------------------- narração
    sub = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', os.path.join(HERE, 'voz.mp3'), '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True).stdout
    v = np.frombuffer(sub, np.float32).reshape(-1, 2).T.copy()
    voice = np.zeros((2, N)); voice[:, :min(N, v.shape[1])] = v[:, :N]
    # duck da música sob a voz (envelope suave pela energia da voz)
    e = np.abs(voice.mean(0)); k = int(0.25 * SR)
    e = np.convolve(e, np.ones(k) / k, 'same'); e = np.minimum(1, e / 0.04)
    duck = 1 - 0.55 * e
    out = voice * 1.0 + mus * (0.50 * duck) + mix * 0.9
    pk = np.abs(out).max(); out = out / pk * 0.9
    # fade out final
    fo = int(1.2 * SR); out[:, -fo:] *= np.linspace(1, 0, fo)
    with wave.open(os.path.join(HERE, 'mix.wav'), 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out.T * 32767).astype(np.int16).tobytes())
    print('ok', DUR)


if __name__ == '__main__':
    main()
