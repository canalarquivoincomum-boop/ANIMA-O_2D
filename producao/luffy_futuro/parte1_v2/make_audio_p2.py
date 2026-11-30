"""Áudio da Parte 1 v2: narração (ElevenLabs, voz Wesley – documentários, com pausas), risada (ElevenLabs, voz Zel), trilha e efeitos sintetizados em níveis calmos.
Sincronizado com producao/engine/p2.js (NT(x) = 6,5 + x). Gera narr.wav, laugh.wav, bed.wav, sfx.wav."""
import sys, os, subprocess
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "eleven"))
from sfx_cine import *
D = os.path.dirname(os.path.abspath(__file__)); DUR = 45.5; N0 = 6.5
NT = lambda x: N0 + x
def load(mp3):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", mp3, "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"], capture_output=True).stdout
    return np.frombuffer(raw, np.float32).astype(np.float64)
m = Mix(DUR)
# ---- trilha em blocos que somem nos silêncios dramáticos
m.b(0, wind(DUR, 0.05), 0.28); m.b(0, fire(DUR, 0.2), 0.2)
choir(m, 0.0, 6.4, [38, 45, 50], 0.006)                                   # gancho
choir(m, 3.8, 3.0, [38, 45, 50, 57, 62], 0.010)                           # Gear 5
choir(m, NT(0), 4.9, [38, 45, 50, 57], 0.008)                             # Akainu → punho
choir(m, NT(7.86), 8.0, [36, 43, 48, 55], 0.006)                          # reconhecimentos
choir(m, NT(13.7), 7.2, [41, 48, 53, 57, 60], 0.008)                      # Ace / irmão caído
choir(m, NT(23.48), 7.0, [38, 45, 50, 57, 62], 0.008)                     # a jornada e a decisão
choir(m, NT(32.36), 6.0, [38, 45, 50, 57, 62, 66], 0.011)                 # título
for tm, n in [(NT(19.98), 72), (NT(19.98) + 0.9, 76), (NT(19.98) + 1.8, 79)]: m.b(tm, bell(n, 2.8, 0.05), 1, 0.15)
# ---- gancho
m.s(0.0, riser(0.9, 60, 500, 0.7), 0.10); m.s(0.1, heart(), 0.22); m.s(0.55, heart(), 0.22)
for k, tm in enumerate([1.3, 2.1, 2.9]): m.s(tm, taiko(80 - 4 * k), 0.11)
m.s(3.75, rev_whoosh(0.5), 0.07); m.s(3.9, boom(1.8, 46, 2.4), 0.13)
for tm, f in [(4.1, 78), (4.55, 72), (5.0, 66)]: m.s(tm, taiko(f), 0.12)
m.s(5.4, boom(2.0, 40, 2.2), 0.15); m.s(5.45, crackle(0.3), 0.04)
# ---- Akainu → o punho é segurado (impacto em NT(3.85)+0.2)
hit = NT(3.85) + 0.2
m.s(NT(0.1), riser(hit - NT(0.1) - 0.2, 80, 1500, 0.6), 0.09); m.s(NT(1.0), lp(noise(2.6), 1400) * np.sin(np.pi * tt(2.6) / 2.6) ** 2, 0.03)
m.s(hit - 0.3, rev_whoosh(0.3), 0.07); m.s(hit, impact(0.7), 0.16); m.s(hit + 0.02, whoosh(0.4, 400, 4000), 0.05)
for k in range(5): m.s(hit + 0.2 + k * 0.1, crackle(0.15), 0.035)
# ---- silêncio (NT 5.14 → 7.86): quase nada, só vento
# ---- reconhecimentos
m.s(NT(7.86), boom(1.8, 50, 2.6), 0.12); m.s(NT(10.82), boom(1.6, 56, 2.8), 0.10); m.s(NT(12.0), metal(1.2, 740), 0.02)
for k in range(int((NT(16.42) - NT(13.7)) / 0.85)): m.s(NT(13.7) + 0.1 + k * 0.85, heart(), 0.17)
m.s(NT(16.42), boom(2.2, 44, 2.2), 0.08)
# ---- "dois Luffys"
m.s(NT(21.0), riser(0.9, 150, 1200, 0.5), 0.06); m.s(NT(22.0) - 0.05, boom(1.8, 46, 2.2), 0.13); m.s(NT(22.0), metal(1.2, 520), 0.02)
# ---- a jornada, a decisão, o "rebobinar" e o dia da morte
m.s(NT(27.55), rev_whoosh(0.7), 0.09); m.s(NT(27.64), sweep(1.0, 1200, 120), 0.04)
m.s(NT(28.9), boom(2.4, 38, 2.0), 0.12)
for k in range(5): m.s(NT(28.5) + k * 0.55, heart(), 0.13)
m.s(NT(29.6), riser(0.8, 150, 1200, 0.6), 0.06)
for tm, f in [(NT(30.4), 70), (NT(30.95), 66), (NT(31.5), 62)]: m.s(tm, taiko(f), 0.08)
# ---- título
m.s(NT(35.2), impact(0.5), 0.12)
for k, n in enumerate([74, 79, 83, 86]): m.b(NT(35.5) + k * 0.3, bell(n, 2.8, 0.05), 1, 0.1)
wr(os.path.join(D, "bed.wav"), m.bed); wr(os.path.join(D, "sfx.wav"), m.sfx)
# ---- vozes
a = Mix(DUR); x = load(os.path.join(D, "audio", "narracao_wesley.mp3")); a.put(a.sfx, N0, x / (np.max(np.abs(x)) + 1e-9), 0.9); wr(os.path.join(D, "narr.wav"), a.sfx)
l = Mix(DUR); y = load(os.path.join(D, "..", "teaser", "audio", "risada_luffy.mp3")); y = verb(y, 1.1, 0.16); l.put(l.sfx, 0.9, y / (np.max(np.abs(y)) + 1e-9), 0.9); wr(os.path.join(D, "laugh.wav"), l.sfx)
print("ok", DUR)
