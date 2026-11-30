"""Trilha + efeitos do teaser (22,7 s), sincronizados com producao/engine/s7.js."""
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "eleven"))
from sfx_cine import *
D = os.path.dirname(os.path.abspath(__file__)); DUR = 23.2
m = Mix(DUR)
# camada contínua
m.b(0, wind(DUR, 0.05), 1); m.b(0, fire(2.6, 0.5), 0.5)
choir(m, 0.0, 2.7, [38, 45, 50], 0.012)
choir(m, 3.7, 3.4, [38, 45, 50, 57, 62], 0.016)         # Gear 5
choir(m, 7.0, 4.2, [36, 43, 48, 55], 0.010)
choir(m, 13.2, 6.8, [38, 41, 45, 50, 53], 0.012)        # tensão
choir(m, 19.8, 3.4, [38, 45, 50, 57, 62, 66], 0.018)    # título
# S1 — o punho de Akainu
m.s(0.2, riser(2.3, 90, 1800, 0.6), 0.22); m.s(1.4, rev_whoosh(1.0), 0.12)
m.s(0.3, lp(noise(2.0), 1400) * np.sin(np.pi * tt(2.0) / 2.0) ** 2, 0.04)  # magma chiando
# S2 — impacto
m.s(2.54, impact(1.0), 0.55); m.s(2.55, whoosh(0.5, 400, 4000), 0.12)
for k in range(6): m.s(2.8 + k * 0.1, crackle(0.15), 0.07)
# S3 — tambores da libertação
for tm, f in [(3.85, 78), (4.4, 72), (4.95, 66), (5.5, 60)]: m.s(tm, taiko(f), 0.5)
m.s(3.7, rev_whoosh(0.6), 0.1); m.s(5.9, riser(1.0, 200, 1200, 0.7), 0.1)
# S4/S5 — reconhecimento
m.s(6.98, boom(1.8, 52, 2.6), 0.32); m.s(9.18, boom(1.6, 56, 2.8), 0.28); m.s(9.2, metal(1.2, 740), 0.04)
# S6 — Ace e o batimento
for k in range(int((13.4 - 11.2) / 0.85)): m.s(11.3 + k * 0.85, heart(), 0.4)
m.s(10.8, rev_whoosh(0.5), 0.1)
# S7 — dois Luffys
m.s(13.4, boom(2.2, 44, 2.2), 0.25)
for k in range(8): m.s(14.2 + k * 0.8, tick(700, 0.04), 0.05)
m.s(16.0, riser(0.8, 150, 1500, 0.7), 0.12); m.s(16.8, impact(0.55), 0.35)
# título
m.s(19.8, impact(0.9), 0.5)
for k, n in enumerate([74, 79, 83, 86]): m.b(20.3 + k * 0.28, bell(n, 2.6, 0.06), 1, 0.1)
wr(os.path.join(D, "bed.wav"), m.bed); wr(os.path.join(D, "sfx.wav"), m.sfx); print("ok", DUR)
