"""VOZ-GUIA provisória (Piper pt-BR, offline, sem créditos) para os episódios do Número Errado.
Sintetiza cada frase, ajusta o timbre por personagem, mede o tempo de cada palavra com o Whisper e monta a linha do tempo.
Saída: epNN/voz.wav, frases.json, words.json (mesmo formato do pipeline ElevenLabs: trocar pela voz final = refazer só isto com align_ne.py).
Uso: python3 make_voz_guia.py ep02"""
import sys, os, json, re, wave, difflib, unicodedata
import numpy as np
from piper import PiperVoice, SynthesisConfig
from faster_whisper import WhisperModel
ep = sys.argv[1]; D = os.path.join(os.path.dirname(os.path.abspath(__file__)), ep); R = json.load(open(os.path.join(D, "roteiro_ne.json"), encoding="utf-8"))
MODEL = "/tmp/claude-0/-home-user-ANIMA-O-2D/a8655a97-d5ed-54fd-ab04-ef5316d0b6c0/scratchpad/voice/pt_BR-faber-medium.onnx"
voice = PiperVoice.load(MODEL); SR_P = voice.config.sample_rate; SR = 44100
# timbre por personagem: (pitch, length_scale, ganho, filtro_celular, sussurro)
V = {"dav": (1.06, 1.0, 1.0, False, False), "jor": (0.90, 1.10, 1.0, False, False), "car": (1.24, 1.02, 0.9, True, False), "car2": (1.22, 1.12, 0.55, True, True), "iv": (1.17, 1.16, 0.9, True, False)}
def synth(texto, voz):
    pitch, ls, g, tel, sus = V[voz]; cfg = SynthesisConfig(length_scale=ls, noise_scale=0.62, noise_w_scale=0.72)
    a = np.concatenate([c.audio_int16_array for c in voice.synthesize(texto, syn_config=cfg)]).astype(np.float32) / 32768
    a = np.interp(np.arange(0, len(a) - 1, pitch), np.arange(len(a)), a)                   # muda o timbre (e a duração)
    a = np.interp(np.linspace(0, len(a) - 1, int(len(a) * SR / SR_P)), np.arange(len(a)), a).astype(np.float32)
    if sus: a = a * 0.8 + np.random.default_rng(5).standard_normal(len(a)).astype(np.float32) * 0.012 * np.abs(a).max() * 8   # voz baixa e soprada
    if tel:
        sp = np.fft.rfft(a); fr = np.fft.rfftfreq(len(a), 1 / SR); sp[(fr < 300) | (fr > 3400)] *= 0.12; a = np.fft.irfft(sp, len(a)).astype(np.float32); a = np.tanh(a * 2.0) * 0.6
    return (a / (np.abs(a).max() + 1e-9) * 0.85 * g).astype(np.float32)
def norm(s):
    s = unicodedata.normalize("NFD", s.lower()); s = "".join(c for c in s if unicodedata.category(c) != "Mn"); return re.sub(r"[^a-z0-9]", "", s)
wh = WhisperModel("small", device="cpu", compute_type="int8", cpu_threads=4)
def palavras(a, texto):                                   # tempo de cada palavra do texto (Whisper + interpolação)
    x = np.interp(np.arange(0, len(a), SR / 16000), np.arange(len(a)), a).astype(np.float32); segs, _ = wh.transcribe(x, language="pt", word_timestamps=True, beam_size=5, condition_on_previous_text=False)
    asr = [(w.word.strip(), w.start, w.end) for s in segs for w in s.words]; sc = texto.split(); A_ = [norm(w) for w, _, _ in asr]; B = [norm(w) for w in sc]
    tm = [None] * len(sc)
    for blk in difflib.SequenceMatcher(None, A_, B, autojunk=False).get_matching_blocks():
        for k in range(blk.size): tm[blk.b + k] = (asr[blk.a + k][1], asr[blk.a + k][2])
    dur = len(a) / SR; i = 0
    while i < len(tm):
        if tm[i] is None:
            j = i
            while j < len(tm) and tm[j] is None: j += 1
            lo = tm[i - 1][1] if i > 0 else 0.0; hi = tm[j][0] if j < len(tm) else dur
            for k in range(i, j): tm[k] = (lo + (hi - lo) * (k - i) / (j - i), lo + (hi - lo) * (k - i + 1) / (j - i))
            i = j
        else: i += 1
    return [(w, s, max(e, s + 0.08)) for w, (s, e) in zip(sc, tm)]
saida = np.zeros(int((R["duracao_max"] + 5) * SR), np.float32); t = 0.0; frases = []; words = []
for ev in R["linha_do_tempo"]:
    f = next(q for q in R["frases"] if q["id"] == ev["id"]); t += ev["pausa"]; a = synth(f["texto"], f["voz"]); d = len(a) / SR
    # apara silêncio das pontas
    thr = 0.02 * np.abs(a).max(); idx = np.where(np.abs(a) > thr)[0]; a = a[max(0, idx[0] - int(0.03 * SR)):idx[-1] + int(0.05 * SR)]; d = len(a) / SR
    ws = palavras(a, f["texto"]); i0 = int(t * SR); saida[i0:i0 + len(a)] += a
    frases.append({"id": f["id"], "voz": f["voz"], "texto": f["texto"], "ini": round(t, 3), "fim": round(t + d, 3)})
    amb = f["voz"] in ("car", "car2", "iv")
    for (w, s, e) in ws: words.append({"w": w, "ini": round(t + s, 3), "fim": round(t + e, 3), "id": f["id"], "frase": len(frases) - 1, "c": "#ffb02e" if amb else None})
    t += d
dur = t + R["cauda"]; saida = saida[:int(dur * SR)]; st = np.stack([saida, saida]) * 0.9
with wave.open(os.path.join(D, "voz.wav"), "wb") as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(st.T, -1, 1) * 32767).astype(np.int16).tobytes())
json.dump({"dur": round(dur, 3), "frases": frases}, open(os.path.join(D, "frases.json"), "w"), ensure_ascii=False, indent=1); json.dump(words, open(os.path.join(D, "words.json"), "w"), ensure_ascii=False)
for f in frases: print(f["id"], f"{f['ini']:6.2f} {f['fim']:6.2f}", f["texto"][:60])
print("duração total", round(dur, 2), "palavras", len(words))
