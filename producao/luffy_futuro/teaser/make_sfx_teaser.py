"""Trilha + efeitos do teaser v2 (29,2 s), sincronizados com producao/engine/s7.js. Gera bed.wav, sfx.wav e laugh.wav (risada ElevenLabs reposicionada).
Níveis pensados para uma mixagem calma: música baixa, efeitos controlados, risada/voz sempre por cima."""
import sys, os, subprocess
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "eleven"))
from sfx_cine import *
D = os.path.dirname(os.path.abspath(__file__)); DUR = 29.7
m = Mix(DUR)
# --- trilha (baixa): vento/ambiente de guerra, coro grave que cresce nos momentos-chave
m.b(0, wind(DUR, 0.05), 0.32); m.b(0, fire(DUR, 0.25), 0.25)
m.b(0, lp(noise(DUR), 500) * 0.005 * (0.6 + 0.4 * np.sin(tt(DUR) * 0.7)), 1)       # murmúrio da multidão
choir(m, 0.0, 3.0, [38, 45, 50], 0.006)                                              # gancho: tensão discreta
choir(m, 6.0, 4.4, [38, 45, 50, 57], 0.009)                                          # Akainu
choir(m, 10.6, 3.6, [38, 45, 50, 57, 62], 0.011)                                     # Gear 5
choir(m, 14.0, 5.6, [36, 43, 48, 55], 0.007)                                         # reconhecimentos
choir(m, 20.4, 6.0, [41, 48, 53, 57, 60], 0.009)                                     # emoção (maior, mais quente)
choir(m, 26.4, 3.3, [38, 45, 50, 57, 62, 66], 0.011)                                 # título
for tm, n in [(24.6, 72), (25.4, 76), (26.2, 79)]: m.b(tm, bell(n, 2.8, 0.05), 1, 0.15)   # motivo de sinos (esperança)
# --- efeitos (controlados)
m.s(2.2, rev_whoosh(0.5), 0.07); m.s(2.2, boom(1.2, 60, 3.0), 0.12)                  # corte para o rosto
m.s(5.9, boom(1.6, 40, 2.5), 0.14)                                                     # silêncio/pancada
m.s(6.1, metal(1.6, 330), 0.025)                                                       # "Marineford"
m.s(6.8, riser(3.1, 90, 1500, 0.6), 0.10); m.s(7.6, lp(noise(2.1), 1400) * np.sin(np.pi * tt(2.1) / 2.1) ** 2, 0.03)   # punho de magma
m.s(9.6, rev_whoosh(0.4), 0.08); m.s(10.0, impact(0.7), 0.17); m.s(10.02, whoosh(0.4, 400, 4000), 0.06)                  # impacto
for k in range(5): m.s(10.2 + k * 0.1, crackle(0.15), 0.04)
for tm, f in [(11.15, 78), (11.7, 72), (12.25, 66), (12.8, 60)]: m.s(tm, taiko(f), 0.14)                               # tambores
m.s(11.0, rev_whoosh(0.6), 0.06); m.s(13.0, riser(1.0, 200, 1100, 0.6), 0.05)
m.s(14.1, boom(1.8, 52, 2.6), 0.14); m.s(16.3, boom(1.6, 56, 2.8), 0.12); m.s(16.5, metal(1.2, 740), 0.02)           # Barba Branca / Garp
for k in range(int((20.6 - 18.4) / 0.85)): m.s(18.5 + k * 0.85, heart(), 0.20)                                          # batimento do Ace
m.s(20.6, boom(2.2, 44, 2.2), 0.10)
m.s(25.4, riser(1.0, 150, 1100, 0.5), 0.05)
m.s(26.5, impact(0.5), 0.12)
for k, n in enumerate([74, 79, 83, 86]): m.b(26.9 + k * 0.28, bell(n, 2.6, 0.05), 1, 0.1)
wr(os.path.join(D, "bed.wav"), m.bed); wr(os.path.join(D, "sfx.wav"), m.sfx)
# --- risada (ElevenLabs): posicionada em 3,1 s, com um toque de reverb de "campo aberto"
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", os.path.join(D, "audio", "risada_luffy.mp3"), "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"], capture_output=True).stdout
x = np.frombuffer(raw, np.float32).astype(np.float64); x = verb(x, 1.1, 0.16)
L = Mix(DUR); L.put(L.sfx, 3.1, x / (np.max(np.abs(x)) + 1e-9), 0.9); wr(os.path.join(D, "laugh.wav"), L.sfx)
print("ok", DUR)
