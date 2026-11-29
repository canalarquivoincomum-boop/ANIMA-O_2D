#!/usr/bin/env python3
"""Narração provisória (Piper pt-BR, local, gratuita) frase por frase.
Gera voice.wav (22,05 kHz mono) + frases.json (ini/fim de cada frase) + words.json (palavras por proporção silábica).
Quando o usuário mandar a voz dele: substituir voice.wav e rodar o alinhamento por Whisper (align) no lugar deste script.
uso: python3 make_voice.py MODELO.onnx SAIDA_DIR
"""
import sys, wave, json, re, numpy as np
from piper import PiperVoice, SynthesisConfig

model, out = sys.argv[1], sys.argv[2]
SR = 22050
lines = [l.strip() for l in open('roteiro.txt', encoding='utf-8') if l.strip()]
voice = PiperVoice.load(model)
cfg = SynthesisConfig(length_scale=1.08, noise_scale=0.55, noise_w_scale=0.7)  # fala um pouco mais lenta e estável

def synth(text):
    chunks = []
    for ch in voice.synthesize(text, syn_config=cfg):
        chunks.append(np.frombuffer(ch.audio_int16_bytes, dtype=np.int16))
    return np.concatenate(chunks).astype(np.float32) / 32768.0

def trim(x, thr=0.006, keep=int(0.03 * SR)):
    idx = np.where(np.abs(x) > thr)[0]
    if len(idx) == 0: return x
    a, b = max(0, idx[0] - keep), min(len(x), idx[-1] + keep)
    return x[a:b]

def syl(w):  # contagem silábica aproximada (grupos de vogais)
    w = re.sub(r'[^a-zà-úç]', '', w.lower())
    n = len(re.findall(r'[aeiouáéíóúâêôãõà]+', w))
    return max(1, n)

# pausas dramáticas (s) ANTES da frase: só nas frases mais importantes
DRAMA = {
 'Mas seu morador estava desaparecido.': 0.5,
 'Ele suspeitava que seu mundo era um videogame.': 0.4,
 'Não alguém parecido.': 0.35,
 'Era exatamente ele.': 0.35,
 'Você também?': 0.45,
 'Porque um deles me encontrou primeiro.': 0.4,
 'Isto é uma simulação.': 0.45,
 'Porque ontem eu morri.': 0.45,
 'Raul não.': 0.3,
 'Eles haviam chegado ao fim do mundo.': 0.5,
 'Para que alguém pense que pode.': 0.45,
 'Mas uma fotografia poderia.': 0.5,
 'Funcionava.': 0.3,
 'Não somos a mesma pessoa.': 0.4,
 'O que acontece comigo quando você desliga?': 0.6,
 'Elias desapareceu.': 0.7,
 'A gravação terminou.': 0.5,
 'E nunca mais apareceu.': 0.35,
 'Era Elias.': 0.4,
 'E naquele instante, tudo começou novamente.': 0.5,
 'Elias nunca conseguiu sair de GTA 6.': 0.6,
 'Mas sua história conseguiu.': 0.35,
 'Agora pense nisso.': 0.6,
}
GAP = 0.34        # respiro padrão entre frases
GAP_COLON = 0.16  # frase terminada em ':' continua logo em seguida

PRE = float(sys.argv[3]) if len(sys.argv) > 3 else 0.5   # tempo antes da primeira frase (teaser de abertura)
audio = [np.zeros(int(PRE * SR), dtype=np.float32)]
t = PRE
frases, words = [], []
for i, text in enumerate(lines):
    x = trim(synth(text))
    pre = DRAMA.get(text, 0.0)
    if pre: audio.append(np.zeros(int(pre * SR), dtype=np.float32)); t += pre
    ini = t; dur = len(x) / SR; fim = ini + dur
    audio.append(x); t = fim
    gap = GAP_COLON if text.endswith(':') else (GAP + (0.12 if text.endswith(('.', '?')) and len(text) > 90 else 0))
    audio.append(np.zeros(int(gap * SR), dtype=np.float32)); t += gap
    frases.append({'i': i, 'txt': text, 'ini': round(ini, 3), 'fim': round(fim, 3)})
    ws = text.split(); wt = [syl(w) + (0.6 if re.search(r'[,:;]$', w) else 0) for w in ws]
    tot = sum(wt); c = ini
    for k, w in enumerate(ws):
        d = dur * wt[k] / tot
        words.append({'w': w, 'ini': round(c, 3), 'fim': round(c + d, 3), 'frase': i, 'k': k}); c += d
audio.append(np.zeros(int(2.5 * SR), dtype=np.float32)); t += 2.5
y = np.concatenate(audio)
y = y / max(1e-6, np.abs(y).max()) * 0.9
with wave.open(out + '/voice.wav', 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((y * 32767).astype(np.int16).tobytes())
json.dump({'dur': round(t, 3), 'frases': frases}, open(out + '/frases.json', 'w'), ensure_ascii=False, indent=0)
json.dump(words, open(out + '/words.json', 'w'), ensure_ascii=False)
print('frases', len(frases), 'palavras', len(words), 'duração %.1f s (%.1f min)' % (t, t / 60))
