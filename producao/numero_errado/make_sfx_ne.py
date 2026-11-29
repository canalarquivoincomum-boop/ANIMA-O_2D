"""Trilha + efeitos do Número Errado ep.1 (sincronizados com ep01/frases.json e words.json). Gera ep01/bed.wav, ep01/sfx.wav."""
import json, sys, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "eleven"))
from sfxlib import *
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), "ep01")
F = json.load(open(os.path.join(D, "frases.json"))); W = json.load(open(os.path.join(D, "words.json")))
P = {f["id"]: f["ini"] for f in F["frases"]}; E_ = {f["id"]: f["fim"] for f in F["frases"]}
DUR = 74.2 + 0.5
def wt(i, k):
    ws = [w for w in W if w["id"] == i]; return ws[min(k, len(ws) - 1)]["ini"]
m = Mix(DUR)
# trilha: tensão discreta (lá menor) → esperança → resolução em dó maior; melodia de sinos no fim
pad(m, 0, 38, [45, 52, 57, 60], 0.010); pad(m, 36, 22, [43, 50, 55, 62, 64], 0.012, 2.0, 2.5); pad(m, 56, DUR - 56, [48, 55, 60, 64, 67], 0.015, 2.0, 3.0)
m.b(0, lp(noise(DUR), 700) * 0.007, 1)
for tm, n in [(64.0, 72), (64.7, 76), (65.4, 79), (66.6, 76), (68.8, 72), (69.5, 76), (70.2, 79), (71.4, 84), (72.2, 79), (73.0, 76)]: m.b(tm, bell(n, 2.6, 0.06), 1, 0.15)
# celular
def buzz3(t0): [m.s(t0 + 0.2 * k, buzz(0.12, 170), 0.07) for k in range(3)]
m.s(0.22, chime(1760, 0.6), 0.06); m.s(0.24, chime(2349, 0.5), 0.04); buzz3(0.22)
m.s(1.6, tick(1800, 0.05), 0.07)
for k in range(30): m.s(5.2 + k * 0.05, tick(900 + 18 * k, 0.03), 0.04)                     # contador sobe
m.s(6.65, thump(60, 0.5, 8), 0.16); m.s(6.65, chime(1480, 0.5), 0.05)
for k in range(5): m.s(7.7 + k * 0.22, tick(1100, 0.04), 0.04)                              # pontinhos azuis
m.s(9.72, tick(900, 0.05), 0.12); m.s(9.9, whoosh(0.3, 400, 3000), 0.04)                    # toca no play
for k in range(10): m.s(A := P["R1"] + k * 0.28, bp(noise(0.08), 2000, 5000) * 0.05, 0.4) if False else None
# digitação (chat 1: resposta da Lia e chat 2: mensagem para a Ana)
for k in range(41): m.s(wt("A9", 1) + k * 0.062, tick(2100 + 80 * (k % 4), 0.02), 0.045)
m.s(wt("A9", 9) + 0.9, whoosh(0.35, 800, 4000), 0.06); m.s(wt("A9", 9) + 0.95, chime(1320, 0.4), 0.04)
m.s(wt("A9", 9) + 1.5, tick(1400, 0.04), 0.08)
for k in range(20): m.s(P["R3"] - 1.05 + k * 0.05, tick(700, 0.03), 0.02)                    # "gravando áudio…"
# ligação do número com a Ana
m.s(wt("A10", 7), whoosh(0.6, 300, 2500), 0.05)
for k in range(3): m.s(P["A11"] + 0.1 + k * 0.12, tick(1700, 0.03), 0.05)
for k in range(46): m.s(wt("A12", 1) + k * 0.115, tick(2100 + 80 * (k % 4), 0.02), 0.04)
m.s(P["V1"] - 0.5, whoosh(0.35, 800, 4000), 0.06)
for k in range(40): m.s(P["V1"] + 0.03 + k * 0.04, tick(1300 + 40 * (k % 2), 0.03), 0.05)   # relógio girando (40 minutos)
m.s(P["V1"] + 1.7 + 0.2, chime(1480, 0.5), 0.04); m.s(P["V1"] + 1.7 + 0.7 + 0.02, chime(1976, 0.6), 0.07); m.s(P["V1"] + 1.7 + 0.72, chime(2349, 0.5), 0.05)  # "Pode."
for k in range(16): m.s(P["A13"] + 0.1 + k * 0.06, whoosh(0.18, 600, 3500), 0.025)           # encaminhando
m.s(P["A13"], sweep(1.3, 300, 1500), 0.025)
# domingo seguinte
t_b = P["A14"] - 0.06 + 2.3 + 0.15
buzz3(t_b); m.s(t_b, chime(1760, 0.6), 0.06); m.s(t_b + 0.02, chime(2349, 0.5), 0.04)
m.s(P["A14"] - 0.06 + 4.1 + 0.4, tick(900, 0.05), 0.05)
m.s(P["A15"] + 1.7, chime(1568, 0.8), 0.04)
# cartão final
m.s(71.33, bell(84, 3.0, 1.0), 0.06); m.s(71.4, bell(79, 3.0, 1.0), 0.05)
wr(os.path.join(D, "bed.wav"), m.bed); wr(os.path.join(D, "sfx.wav"), m.sfx); print("ok", DUR)
