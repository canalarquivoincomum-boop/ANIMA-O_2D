"""Áudio da Parte 1 v3: RISADA ORIGINAL do clipe do usuário (48,35–54,1 s do áudio enviado) + narração (ElevenLabs, voz Wesley) + trilha e efeitos sintetizados.
Sincronizado com producao/engine/p3.js (NT(x) = 6,5 + x). Gera narr.wav, laugh.wav, bed.wav, sfx.wav."""
import sys, os, subprocess
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "eleven"))
from sfx_cine import *
D = os.path.dirname(os.path.abspath(__file__)); DUR = 45.5; N0 = 6.5
NT = lambda x: N0 + x
def load(path):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"], capture_output=True).stdout
    return np.frombuffer(raw, np.float32).astype(np.float64)
m = Mix(DUR)
# ---- trilha em blocos que somem nos silêncios
m.b(0, wind(DUR, 0.05), 0.26); m.b(0, fire(DUR, 0.2), 0.18)
choir(m, 0.0, 6.4, [38, 45, 50], 0.005)
choir(m, NT(0), 4.9, [38, 45, 50, 57], 0.008)
choir(m, NT(7.86), 8.0, [36, 43, 48, 55], 0.006)
choir(m, NT(13.7), 7.2, [41, 48, 53, 57, 60], 0.008)
choir(m, NT(23.48), 7.0, [38, 45, 50, 57, 62], 0.008)
choir(m, NT(32.36), 6.0, [38, 45, 50, 57, 62, 66], 0.011)
for k, n in enumerate([72, 76, 79]): m.b(NT(19.98) + k * 0.9, bell(n, 2.8, 0.05), 1, 0.15)
# ---- gancho (a risada original ocupa 0,75 – 6,5 s; efeitos só ao fundo)
m.s(0.0, riser(0.75, 60, 500, 0.7), 0.09); m.s(0.1, heart(), 0.2); m.s(0.45, heart(), 0.2)
m.s(0.75, boom(1.4, 46, 2.6), 0.08)
m.s(3.2, rev_whoosh(0.4), 0.05); m.s(4.8, boom(1.6, 44, 2.4), 0.10); m.s(5.7, boom(2.0, 40, 2.2), 0.13); m.s(5.75, crackle(0.3), 0.04)
# ---- Akainu → o punho é segurado
hit = NT(4.12)
m.s(NT(0.1), riser(hit - NT(0.1) - 0.15, 80, 1500, 0.6), 0.08); m.s(NT(1.1), lp(noise(1.6), 1400) * np.sin(np.pi * tt(1.6) / 1.6) ** 2, 0.03)
m.s(NT(2.05), whoosh(0.9, 300, 3500), 0.07); m.s(NT(2.05), wind(0.9, 1.0), 0.06)                    # o homem de cabelos brancos voando
m.s(NT(2.95), glint(), 0.03)
m.s(NT(3.85) + 0.02, whoosh(0.3, 500, 4000), 0.08)                                                    # o punho vem
m.s(hit - 0.04, boom(0.5, 70, 8), 0.05); m.s(hit, impact(0.7), 0.16); m.s(hit + 0.02, metal(1.0, 380), 0.04)
for k in range(5): m.s(hit + 0.2 + k * 0.1, crackle(0.15), 0.035)
# ---- silêncio: reações (inspiração coletiva) e só vento
m.s(NT(5.14), gasp(0.6), 0.07); m.s(NT(5.58), gasp(0.4), 0.04); m.s(NT(5.98), gasp(0.4), 0.04)
# ---- reconhecimentos
m.s(NT(7.86), boom(1.8, 50, 2.6), 0.12)
m.s(NT(9.0), whoosh(0.8, 400, 2500), 0.04); m.s(NT(9.48), glint(), 0.045); m.s(NT(10.45), boom(0.6, 60, 5), 0.07)
m.s(NT(10.82), boom(1.6, 56, 2.8), 0.10); m.s(NT(12.1), glint(), 0.04)
m.s(NT(13.7), chain(0.9), 0.04)
for k in range(int((NT(16.42) - NT(14.1)) / 0.85)): m.s(NT(14.1) + k * 0.85, heart(), 0.16)
m.s(NT(14.8), rev_whoosh(0.9), 0.07)
m.s(NT(16.42), boom(2.2, 44, 2.2), 0.08); m.s(NT(19.04), chime(1760, 0.8), 0.025)
# ---- "dois Luffys"
m.s(NT(21.0), riser(0.9, 150, 1200, 0.5), 0.06); m.s(NT(22.0) - 0.05, boom(1.8, 46, 2.2), 0.13); m.s(NT(22.0), metal(1.2, 520), 0.02)
# ---- jornada, decisão, rebobinar, dia da morte
m.s(NT(25.4), whoosh(0.5, 400, 2500), 0.05); m.s(NT(25.8), whoosh(0.3, 500, 3500), 0.07); m.s(NT(25.88), thump(70, 0.4, 8), 0.10)
m.s(NT(26.2), chime(1568, 0.8), 0.03); m.s(NT(26.66), riser(0.9, 150, 1100, 0.5), 0.05)
m.s(NT(27.55), rev_whoosh(0.7), 0.09); m.s(NT(27.64), sweep(1.0, 1200, 120), 0.04)
m.s(NT(28.9), boom(2.4, 38, 2.0), 0.12)
for k in range(5): m.s(NT(28.5) + k * 0.55, heart(), 0.13)
for tm, f in [(NT(30.4), 70), (NT(30.95), 66), (NT(31.5), 62)]: m.s(tm, taiko(f), 0.08)
m.s(NT(35.2), impact(0.5), 0.12)
for k, n in enumerate([74, 79, 83, 86]): m.b(NT(35.5) + k * 0.3, bell(n, 2.8, 0.05), 1, 0.1)
wr(os.path.join(D, "bed.wav"), m.bed); wr(os.path.join(D, "sfx.wav"), m.sfx)
# ---- vozes
a = Mix(DUR); x = load(os.path.join(D, "..", "parte1_v2", "audio", "narracao_wesley.mp3")); a.put(a.sfx, N0, x / (np.max(np.abs(x)) + 1e-9), 0.9); wr(os.path.join(D, "narr.wav"), a.sfx)
l = Mix(DUR); y = load(os.path.join(D, "audio", "risada_original.wav")); l.put(l.sfx, 0.75, y / (np.max(np.abs(y)) + 1e-9), 0.95); wr(os.path.join(D, "laugh.wav"), l.sfx)
print("ok", DUR)
