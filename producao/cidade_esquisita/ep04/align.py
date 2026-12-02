"""align.py — alinha as palavras do roteiro (uma frase por linha do .txt) ao áudio via Whisper; gera frases.json e ../../engine/data_sc6.js (PH/WORDS/DUR)."""
import json, re, difflib, unicodedata
SRC = "../../../docs/canais/cidade_esquisita/ep04_texto_para_gravacao.txt"
L = [l.strip() for l in open(SRC, encoding="utf-8")]
ini = next(i for i, l in enumerate(L) if l.startswith("-----")) + 1
lines = [l for l in L[ini:] if l and not l.startswith("==")]
ids = [f"L{i+1:02d}" for i in range(len(lines))]
W = json.load(open("asr_words.json"))
dur = float(__import__("subprocess").check_output(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0","ep04_voz.wav"]))
def norm(s):
    s = unicodedata.normalize("NFD", s.lower()); s = "".join(c for c in s if unicodedata.category(c) != "Mn")
    return re.sub(r"[^a-z0-9]", "", s)
NUM = {"31": ["trinta","e","um"], "29": ["vinte","e","nove"], "12": ["doze"], "35": ["trinta", "e", "cinco"], "30": ["trinta"], "3": ["três"], "5": ["cinco"], "2": ["dois"], "1": ["um"]}
atok = []
for w, s, e in W:
    d = re.sub(r"[^0-9]", "", w); ex = NUM.get(d, [w]) if d else [w]
    for i, t in enumerate(ex): atok.append((t, s + (e - s) * i / len(ex), s + (e - s) * (i + 1) / len(ex)))
script = []
for fi, (i, l) in enumerate(zip(ids, lines)):
    for p in l.split(): script.append([p, i, fi, None, None])
a = [norm(t[0]) for t in atok]; b = [norm(s[0]) for s in script]
sm = difflib.SequenceMatcher(None, a, b, autojunk=False); n = 0
for blk in sm.get_matching_blocks():
    for k in range(blk.size):
        script[blk.b + k][3] = atok[blk.a + k][1]; script[blk.b + k][4] = atok[blk.a + k][2]; n += 1
print(f"casadas {n}/{len(script)}")
i = 0
while i < len(script):
    if script[i][3] is None:
        j = i
        while j < len(script) and script[j][3] is None: j += 1
        lo = script[i - 1][4] if i > 0 else 0.0; hi = script[j][3] if j < len(script) else dur
        for k in range(i, j):
            script[k][3] = lo + (hi - lo) * (k - i) / (j - i); script[k][4] = lo + (hi - lo) * (k - i + 1) / (j - i)
        i = j
    else: i += 1
words = [{"w": s[0], "id": s[1], "frase": s[2], "ini": round(s[3], 3), "fim": round(max(s[4], s[3] + 0.08), 3)} for s in script]
PH = {}
for i, l in zip(ids, lines):
    ws = [w for w in words if w["id"] == i]; PH[i] = [ws[0]["ini"], ws[-1]["fim"]]
    print(i, f'{PH[i][0]:7.2f} {PH[i][1]:7.2f}', l[:70])
json.dump({"dur": dur, "ph": PH, "words": words, "lines": dict(zip(ids, lines))}, open("frases.json", "w"), ensure_ascii=False, indent=1)
open("../../engine/data_sc6.js", "w").write("window.PH=%s;window.WORDS=%s;window.DUR=%s;" % (json.dumps(PH), json.dumps(words, ensure_ascii=False), dur))
