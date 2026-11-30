"""Áudio da Parte 1: narração (ElevenLabs, voz Otto) + risada (ElevenLabs, voz Zel) + trilha e efeitos sintetizados. Gera narr.wav, laugh.wav, bed.wav, sfx.wav (44,1 kHz estéreo)."""
import sys, os, subprocess
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "eleven"))
from sfx_cine import *
D = os.path.dirname(os.path.abspath(__file__)); DUR = 44.0; N0 = 7.0
def load(mp3):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", mp3, "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"], capture_output=True).stdout
    return np.frombuffer(raw, np.float32).astype(np.float64)
m = Mix(DUR)
# ---- trilha: tensão discreta; some nos silêncios dramáticos; cresce no Gear 5 e no título
m.b(0, wind(DUR, 0.05), 0.30); m.b(0, fire(DUR, 0.2), 0.25)
choir(m, 0.0, 6.0, [38, 45, 50], 0.006)
choir(m, 3.6, 3.4, [38, 45, 50, 57, 62], 0.010)                     # H3
choir(m, 7.0, 4.2, [38, 45, 50, 57], 0.007)                         # Akainu
choir(m, 13.6, 8.0, [36, 43, 48, 55], 0.006)                        # reconhecimentos
choir(m, 21.9, 6.6, [41, 48, 53, 57, 60], 0.009)                    # emoção
choir(m, 28.6, 8.2, [38, 45, 50, 57, 62], 0.009)                    # L8–L9
choir(m, 37.1, 6.0, [38, 45, 50, 57, 62, 66], 0.011)                # título
for tm, n in [(25.6, 72), (26.4, 76), (27.2, 79)]: m.b(tm, bell(n, 2.8, 0.05), 1, 0.15)
# ---- gancho
m.s(0.0, riser(0.9, 60, 500, 0.7), 0.10); m.s(0.1, heart(), 0.25); m.s(0.55, heart(), 0.25)
for k, tm in enumerate([1.3, 2.1, 2.9]): m.s(tm, taiko(80 - 4 * k), 0.12)
m.s(3.55, rev_whoosh(0.5), 0.07); m.s(3.7, boom(1.8, 46, 2.4), 0.14)
for tm, f in [(3.9, 78), (4.4, 72), (4.9, 66)]: m.s(tm, taiko(f), 0.13)
m.s(5.7, boom(2.0, 40, 2.2), 0.16); m.s(5.75, crackle(0.3), 0.04)
# ---- Akainu → punho segurado
m.s(7.2, riser(3.7, 80, 1500, 0.6), 0.10); m.s(8.4, lp(noise(2.6), 1400) * np.sin(np.pi * tt(2.6) / 2.6) ** 2, 0.03)
m.s(10.7, rev_whoosh(0.35), 0.08); m.s(11.0, impact(0.7), 0.17); m.s(11.02, whoosh(0.4, 400, 4000), 0.05)
for k in range(5): m.s(11.2 + k * 0.1, crackle(0.15), 0.04)
# ---- reconhecimentos
for tm in (13.84, 16.64): m.s(tm, boom(1.8, 50, 2.6), 0.13)
m.s(14.0, wind(2.5, 1.0), 0.05)
for k in range(int((21.9 - 19.3) / 0.85)): m.s(19.4 + k * 0.85, heart(), 0.18)
m.s(21.94, boom(2.2, 44, 2.2), 0.09)
# ---- flashback (Ace) e decisão
m.s(30.9, rev_whoosh(0.6), 0.07); m.s(31.0, boom(2.4, 38, 2.0), 0.12)
for k in range(4): m.s(31.4 + k * 0.5, heart(), 0.14)
m.s(34.7, riser(1.6, 150, 1200, 0.6), 0.07)
for tm, f in [(35.1, 70), (35.7, 66), (36.3, 62)]: m.s(tm, taiko(f), 0.09)
m.s(37.14, impact(0.5), 0.12)
for k, n in enumerate([74, 79, 83, 86]): m.b(37.6 + k * 0.3, bell(n, 2.8, 0.05), 1, 0.1)
wr(os.path.join(D, "bed.wav"), m.bed); wr(os.path.join(D, "sfx.wav"), m.sfx)
# ---- vozes
a = Mix(DUR); x = load(os.path.join(D, "audio", "narracao_otto.mp3")); a.put(a.sfx, N0, x / (np.max(np.abs(x)) + 1e-9), 0.9); wr(os.path.join(D, "narr.wav"), a.sfx)
l = Mix(DUR); y = load(os.path.join(D, "..", "teaser", "audio", "risada_luffy.mp3")); y = verb(y, 1.1, 0.16); l.put(l.sfx, 0.9, y / (np.max(np.abs(y)) + 1e-9), 0.9); wr(os.path.join(D, "laugh.wav"), l.sfx)
print("ok", DUR)
