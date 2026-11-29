"""Alinha as vozes do Número Errado (narradora Lia + seu Raimundo) às frases do roteiro e monta a LINHA DO TEMPO de áudio.
Uso: python3 align_ne.py ep01   (lê ep01/lia.mp3, ep01/raimundo.mp3 e ep01/roteiro_ne.json; escreve ep01/voz.wav, ep01/frases.json, ep01/words.json)"""
import sys, json, re, difflib, unicodedata, subprocess, os
import numpy as np
from faster_whisper import WhisperModel
ep = sys.argv[1]; D = os.path.join(os.path.dirname(os.path.abspath(__file__)), ep)
R = json.load(open(os.path.join(D, "roteiro_ne.json"), encoding="utf-8"))
SR = 44100
def pcm(path, sr):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-f", "f32le", "-ac", "1", "-ar", str(sr), "-"], capture_output=True).stdout
    return np.frombuffer(raw, np.float32)
def norm(s):
    s = unicodedata.normalize("NFD", s.lower()); s = "".join(c for c in s if unicodedata.category(c) != "Mn"); return re.sub(r"[^a-z0-9]", "", s)
m = WhisperModel("small", device="cpu", compute_type="int8", cpu_threads=4)
def transcribe(path):
    x = pcm(path, 16000); segs, _ = m.transcribe(x, language="pt", word_timestamps=True, beam_size=5, condition_on_previous_text=False)
    return [(w.word.strip(), w.start, w.end) for s in segs for w in s.words]
def align(asr, frases):                                  # frases: [(id, texto)] na ordem da fonte -> {id: (ini, fim, [palavras (w,ini,fim)])}
    script = [(p, fid) for fid, t in frases for p in t.split()]
    a = [norm(w) for w, _, _ in asr]; b = [norm(p) for p, _ in script]; sm = difflib.SequenceMatcher(None, a, b, autojunk=False); tm = [None] * len(script)
    for blk in sm.get_matching_blocks():
        for k in range(blk.size): tm[blk.b + k] = (asr[blk.a + k][1], asr[blk.a + k][2])
    i = 0; dur = asr[-1][2]
    while i < len(tm):
        if tm[i] is None:
            j = i
            while j < len(tm) and tm[j] is None: j += 1
            lo = tm[i - 1][1] if i > 0 else 0.0; hi = tm[j][0] if j < len(tm) else dur
            for k in range(i, j): tm[k] = (lo + (hi - lo) * (k - i) / (j - i), lo + (hi - lo) * (k - i + 1) / (j - i))
            i = j
        else: i += 1
    out = {}
    for (p, fid), (s, e) in zip(script, tm): out.setdefault(fid, []).append((p, s, max(e, s + 0.08)))
    return {fid: (ws[0][1], ws[-1][2], ws) for fid, ws in out.items()}, len(script), sum(1 for t in tm if t is not None)
def fonte(voz): return [(f["id"], f["texto"]) for f in R["frases"] if f["voz"] == voz]
vs = {}
for voz in ("lia", "raimundo"):
    asr = transcribe(os.path.join(D, voz + ".mp3")); al, n, _ = align(asr, fonte(voz))
    # recorta as bordas nos silêncios reais (energia), mantendo 40 ms de folga
    x = pcm(os.path.join(D, voz + ".mp3"), SR); vs[voz] = (x, al)
    print(voz, "frases", len(al), "palavras", n)
# monta a linha do tempo: lista de eventos [id, pausa_antes_s]
t = 0.0; saida = np.zeros(int((R["duracao_max"] + 3) * SR), np.float32); frases = []; words = []
def sosa(a, b, x):                                      # encontra o início/fim reais da fala dentro de [a,b] por energia
    i0, i1 = int(max(0, a - 0.12) * SR), int(min(len(x) / SR, b + 0.12) * SR); seg = np.abs(x[i0:i1]); thr = 0.02 * seg.max()
    idx = np.where(seg > thr)[0]; return (i0 + idx[0]) / SR if len(idx) else a, (i0 + idx[-1]) / SR if len(idx) else b
for ev in R["linha_do_tempo"]:
    fid, gap = ev["id"], ev["pausa"]; f = next(q for q in R["frases"] if q["id"] == fid); t += gap
    if f["voz"] == "visual":                              # só imagem (ex.: mensagem de texto): reserva tempo
        frases.append({"id": fid, "voz": "visual", "texto": f["texto"], "ini": round(t, 3), "fim": round(t + ev.get("dur", 1.5), 3)}); t += ev.get("dur", 1.5); continue
    x, al = vs[f["voz"]]; s, e, ws = al[fid]; s2, e2 = sosa(s, e, x); seg = x[int(s2 * SR):int((e2 + 0.04) * SR)].copy()
    if f["voz"] == "raimundo":                            # "áudio de celular": passa-faixa 320–3200 Hz, leve compressão e chiado
        sp = np.fft.rfft(seg); fr = np.fft.rfftfreq(len(seg), 1 / SR); sp[(fr < 320) | (fr > 3200)] *= 0.12; seg = np.fft.irfft(sp, len(seg)).astype(np.float32); seg = np.tanh(seg * 2.2) * 0.55 + np.random.default_rng(3).standard_normal(len(seg)).astype(np.float32) * 0.003
    i0 = int(t * SR); saida[i0:i0 + len(seg)] += seg; d = len(seg) / SR
    frases.append({"id": fid, "voz": f["voz"], "texto": f["texto"], "ini": round(t, 3), "fim": round(t + d, 3)})
    for (p, ws_, we_) in ws: words.append({"w": p, "ini": round(t + max(0, ws_ - s2), 3), "fim": round(t + max(0.05, we_ - s2), 3), "id": fid, "frase": len(frases) - 1, "c": "#ffb02e" if f["voz"] == "raimundo" else None})
    t += d
dur = t + R.get("cauda", 1.2)
saida = saida[:int(dur * SR)] * 0.9; st = np.stack([saida, saida]); import wave
with wave.open(os.path.join(D, "voz.wav"), "wb") as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(st.T, -1, 1) * 32767).astype(np.int16).tobytes())
json.dump({"dur": round(dur, 3), "frases": frases}, open(os.path.join(D, "frases.json"), "w"), ensure_ascii=False, indent=1); json.dump(words, open(os.path.join(D, "words.json"), "w"), ensure_ascii=False)
for f in frases: print(f["id"], f["voz"][:4], f'{f["ini"]:6.2f} {f["fim"]:6.2f}', f["texto"][:56])
print("duração total", round(dur, 2))
