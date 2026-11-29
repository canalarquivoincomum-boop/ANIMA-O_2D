"""Trilha + efeitos do Número Errado ep.2 e ep.3 (sincronizados com epNN/frases.json e words.json).
uso: python3 make_sfx_ne23.py 02|03  → gera epNN/bed.wav e epNN/sfx.wav"""
import json, sys, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "eleven"))
from sfxlib import *
EP = sys.argv[1]; D = os.path.join(os.path.dirname(os.path.abspath(__file__)), "ep" + EP)
F = json.load(open(os.path.join(D, "frases.json"))); W = json.load(open(os.path.join(D, "words.json")))
P = {f["id"]: f["ini"] for f in F["frases"]}; Z = {f["id"]: f["fim"] for f in F["frases"]}
DUR = F["dur"] + 0.5
A = lambda i: P[i] - 0.06
def wt(i, k):
    ws = [w for w in W if w["id"] == i]; return ws[min(k, len(ws) - 1)]["ini"]
m = Mix(DUR)
def buzz3(t0): [m.s(t0 + 0.2 * k, buzz(0.12, 170), 0.07) for k in range(3)]
def notif(t0): buzz3(t0); m.s(t0, chime(1760, 0.6), 0.06); m.s(t0 + 0.02, chime(2349, 0.5), 0.04)
def typing(t0, t1, n=None):
    n = n or int((t1 - t0) / 0.055)
    for k in range(n): m.s(t0 + (t1 - t0) * k / n, tick(2100 + 80 * (k % 4), 0.02), 0.045)
    m.s(t1 + 0.2, whoosh(0.35, 800, 4000), 0.06); m.s(t1 + 0.25, chime(1320, 0.4), 0.04)
def tap(t0): m.s(t0, tick(900, 0.05), 0.12); m.s(t0 + 0.12, whoosh(0.3, 400, 3000), 0.04)
if EP == "02":
    pad(m, 0, 36, [45, 52, 57, 60], 0.010); pad(m, 34, 22, [43, 50, 55, 62], 0.012, 2.0, 2.5); pad(m, 54, DUR - 54, [48, 55, 60, 64, 67], 0.016, 2.0, 3.0)
    m.b(0, lp(noise(DUR), 700) * 0.007, 1)
    for tm, n in [(66.4, 72), (67.1, 76), (67.8, 79), (69.0, 84), (70.0, 79)]: m.b(tm, bell(n, 2.6, 0.06), 1, 0.15)
    m.s(0.15, thump(55, 0.6, 7), 0.12)                                           # alarme 02:14
    notif(1.28); tap(A("D02") + 0.62)
    m.s(A("C1") + 0.2, bp(noise(0.5), 300, 1200) * 0.02, 0.4)
    m.s(wt("D03", 3), thump(50, 0.7, 6), 0.1)                                    # "nenhuma nuvem"
    typing(wt("D05", 1), wt("D05", 6) + 0.45, 30)
    m.s(A("D06") + 0.35, tick(1600, 0.05), 0.08); m.s(A("D06") + 0.37, chime(2100, 0.3), 0.04)   # visto
    notif(A("C2") + 0.1)
    for k, (i, j) in enumerate([(8, 0), (14, 0)]): m.s(wt("C2", i), chime(1480, 0.5), 0.03)       # endereço / apto
    m.s(wt("D07", 4), thump(48, 0.9, 5), 0.2); m.s(wt("D07", 5), thump(48, 0.9, 5), 0.2)         # "Era eu."
    m.s(wt("D08", 7) - 0.1, tick(900, 0.05), 0.09)
    for k in range(4): m.s(A("D09") + 0.05 + k * 0.28, chime(440 if k % 2 == 0 else 480, 0.25), 0.02)   # chamando
    m.s(A("D09") + 1.1, tick(700, 0.06), 0.1)
    for i in (4, 6, 9): m.s(wt("D09", i), chime(1480, 0.5), 0.04)
    typing(wt("D10", 4), wt("D10", 9) + 0.5, 36)
    m.s(A("D11"), sweep(P["D12"] - P["D11"], 200, 900), 0.012)
    notif(A("D12") + 0.1); tap(A("D12") + 1.05)
    m.s(P["D14"], bell(84, 3.0, 1.0), 0.06); m.s(P["D14"] + 0.07, bell(79, 3.0, 1.0), 0.05)
else:
    pad(m, 0, 38, [45, 52, 57, 60], 0.010); pad(m, 36, 20, [43, 50, 55, 62, 64], 0.012, 2.0, 2.5); pad(m, 54, DUR - 54, [48, 55, 60, 64, 67], 0.016, 2.0, 3.0)
    t_on = A("J06")
    m.b(0, engine(t_on, 62, 0.0, 600) * 0.012, 1)                                 # ônibus em marcha
    m.b(t_on, engine(1.2, 62, 0.8, 800) * 0.014, 1)
    m.b(A("J12") + 0.5, engine(DUR - A("J12") - 0.5, 62, 0.0, 600) * 0.010, 1)
    m.b(0, lp(noise(DUR), 700) * 0.006, 1)
    for tm, n in [(65.6, 72), (66.3, 76), (67.0, 79), (68.2, 84), (69.2, 79)]: m.b(tm, bell(n, 2.6, 0.06), 1, 0.15)
    m.s(0.15, thump(55, 0.6, 7), 0.12)
    notif(3.5 + 0.25); tap(A("J02") + 1.7 + 0.95)
    for k in range(10): m.s(wt("I1", 11) + k * 0.5, tick(1300, 0.03), 0.06)      # relógio da parede
    m.s(wt("I1", 18), chime(1480, 0.5), 0.05)
    m.s(wt("J04", 1), chime(1760, 0.5), 0.04)
    for k in range(4): m.s(wt("J04", 7) + k * 0.28, tick(1100, 0.04), 0.05)
    m.s(wt("J05", 6) - 0.1, tick(900, 0.05), 0.09)
    m.s(A("J06"), sweep(0.7, 200, 700), 0.03); m.s(A("J06") + 0.05, whoosh(0.5, 300, 2500), 0.05)
    m.s(A("J09") + 1.0, chime(1480, 0.5), 0.06)
    tap(A("J10") + 1.8 + 0.35)
    # monitor: 44 bpm → 74 → 88
    def bpm_at(t):
        if t < A("J11"): return 44
        u = (t - A("J11")) / 1.8
        if u < 1: return 44 + 30 * u
        return 74 + 14 * min(1, (t - A("J11") - 1.8) / (A("J12") - A("J11") - 1.8))
    t = A("J10") + 0.2
    while t < A("J12"): m.s(t, chime(1175, 0.12), 0.05); t += 60.0 / bpm_at(t)
    notif(A("J12") + 0.1)
    m.s(P["J14"], bell(84, 3.0, 1.0), 0.06); m.s(P["J14"] + 0.07, bell(79, 3.0, 1.0), 0.05)
wr(os.path.join(D, "bed.wav"), m.bed); wr(os.path.join(D, "sfx.wav"), m.sfx); print("ok", EP, DUR)
