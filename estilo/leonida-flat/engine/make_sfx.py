#!/usr/bin/env python3
"""make_sfx.py — desenho de som sintetizado: drone, batimento, impactos, whoosh, glitch, ticks de contador, riser.
uso: python3 make_sfx.py shots.json voz.wav saida.wav [duracao_s]
Tudo gerado em código (sem arquivos externos). A trilha cai (ducking) quando a voz fala."""
import sys, json, wave, numpy as np
SR = 22050
shots = json.load(open(sys.argv[1])); vw = wave.open(sys.argv[2]); out = sys.argv[3]; DUR = float(sys.argv[4]) if len(sys.argv) > 4 else 46
voice = np.frombuffer(vw.readframes(vw.getnframes()), dtype=np.int16).astype(np.float32) / 32768
n = int(DUR * SR); voice = np.pad(voice, (0, max(0, n - len(voice))))[:n]
rng = np.random.default_rng(7); t = np.arange(n) / SR
mix = np.zeros(n, dtype=np.float32); bed = np.zeros(n, dtype=np.float32)
def add(buf, x, at, g=1.0):
    i = int(at * SR)
    if i >= n: return
    x = x[:max(0, n - i)]; buf[i:i + len(x)] += x * g
def env(L, a=0.005, d=0.3): tt = np.arange(int(L * SR)) / SR; return np.minimum(1, tt / a) * np.exp(-tt / d)
def boom(f0=70, L=1.2, d=0.35): tt = np.arange(int(L * SR)) / SR; return np.sin(2 * np.pi * (f0 * (1 + 1.6 * np.exp(-tt * 18))) * tt) * env(L, 0.002, d)
def click(L=0.06): return rng.standard_normal(int(L * SR)).astype(np.float32) * env(L, 0.0005, 0.012) * 0.6
def whoosh(L=0.5, up=True):
    x = rng.standard_normal(int(L * SR)).astype(np.float32); k = np.linspace(0, 1, len(x)); k = k if up else k[::-1]
    from numpy.fft import rfft, irfft
    X = rfft(x); fr = np.linspace(0, 1, len(X)); c = 0.08 + 0.5 * k.mean(); X *= np.exp(-((fr - c) / 0.18) ** 2); y = irfft(X, len(x)); y = y / (np.abs(y).max() + 1e-9)
    return y * np.sin(np.pi * k) ** 1.5 * 0.7
def glitch(L=0.18):
    tt = np.arange(int(L * SR)) / SR; x = np.sign(np.sin(2 * np.pi * (rng.integers(300, 1800)) * tt)) * (rng.random(len(tt)) > 0.5)
    return x.astype(np.float32) * np.exp(-tt / 0.06) * 0.35
def riser(L): tt = np.arange(int(L * SR)) / SR; k = tt / L; return (rng.standard_normal(len(tt)) * 0.25 * k + np.sin(2 * np.pi * (200 + 1400 * k ** 2) * tt) * 0.18 * k) * k
# drone (cama): duas senoides graves levemente desafinadas com tremolo, entra devagar
drone = (np.sin(2 * np.pi * 55 * t) + 0.7 * np.sin(2 * np.pi * 55.6 * t) + 0.35 * np.sin(2 * np.pi * 110.5 * t)) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.11 * t)) * np.minimum(1, t / 3.0) * 0.16
bed += drone.astype(np.float32)
# batimento do teaser
for a in (0.15, 0.42, 0.95, 1.22): add(mix, boom(52, 0.4, 0.09), a, 0.9)
t0s = [s['t0'] for s in shots]
for s in shots:
    a = s['t0']
    if s['tr'] == 'g': add(mix, glitch(), a, 0.9); add(mix, whoosh(0.28, True), max(0, a - 0.1), 0.45); add(mix, boom(80, 0.5, 0.12), a, 0.5)
    elif s['tr'] in ('x', 'w'): add(mix, whoosh(0.5, True), max(0, a - 0.2), 0.4)
    for e in s['emph']: add(mix, boom(60, 1.0, 0.28), e['t'], 1.0); add(mix, click(), e['t'], 0.8); add(mix, glitch(0.25), e['t'], 0.7)
    if s['count']: 
        for k in range(8): add(mix, click(0.04), s['count']['t'] + k * s['count']['dur'] / 8, 0.5)
    for st in s['stamp']: add(mix, boom(90, 0.5, 0.1), st, 0.9); add(mix, click(0.08), st, 1.0)
    if s['title'] is not None: add(mix, boom(42, 2.4, 0.7), s['title'], 1.2); add(mix, glitch(0.3), s['title'], 0.8)
# riser antes do título (teaser)
tt = [s['title'] for s in shots if s['title'] is not None]
if tt: add(mix, riser(1.0), tt[0] - 1.0, 0.8)
# ducking: a cama (drone) e os impactos longos caem quando a voz fala
ve = np.abs(voice); k = int(0.05 * SR); ve = np.convolve(ve, np.ones(k) / k, mode='same'); ve = np.convolve(ve / (ve.max() + 1e-9), np.ones(int(0.25 * SR)) / int(0.25 * SR), mode='same')
duck = 1 - 0.65 * np.clip(ve * 3, 0, 1)
fx = (bed * duck + mix * (0.55 + 0.45 * duck)).astype(np.float32)
final = voice * 1.0 + fx * 0.9
final = np.tanh(final * 1.1) / np.tanh(1.1)
final = final / max(1e-6, np.abs(final).max()) * 0.92
with wave.open(out, 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((final * 32767).astype(np.int16).tobytes())
print('ok', out, 'rms voz %.3f fx %.3f' % (np.sqrt((voice ** 2).mean()), np.sqrt((fx ** 2).mean())))
