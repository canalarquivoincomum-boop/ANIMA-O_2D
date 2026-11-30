"""audio_camadas.py VIDEO.mp4 CAM.json SAIDA.json — mede as camadas de som: loudness (LUFS aprox.), fala vs. pausas, nível do leito (bed) nas pausas e sob a voz,
transientes (SFX) e sua distância ao corte mais próximo (sincronia), tempo (BPM) e brilho espectral do leito."""
import sys, json, subprocess, numpy as np, librosa
src, camf, out = sys.argv[1:4]
y = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', src, '-ac', '1', '-ar', '22050', '-f', 's16le', '-'], capture_output=True).stdout, dtype=np.int16).astype(np.float32) / 32768
sr = 22050; cam = json.load(open(camf)); cuts = np.array(cam['cortes'] + cam['whip'] + cam['dissolve'])
hop = 512; rms = librosa.feature.rms(y=y, frame_length=2048, hop_length=hop)[0]; db = 20 * np.log10(rms + 1e-6); t = np.arange(len(rms)) * hop / sr
# voz: banda 300-3400 Hz dominante + energia alta
S = np.abs(librosa.stft(y, n_fft=2048, hop_length=hop)); fr = librosa.fft_frequencies(sr=sr, n_fft=2048)
vb = S[(fr > 250) & (fr < 3500)].sum(0) / (S.sum(0) + 1e-9); flat = librosa.feature.spectral_flatness(S=S)[0]
voz = (db > np.percentile(db, 40)) & (flat < 0.12) & (vb > 0.55)
# suavizar
k = 5; voz = np.convolve(voz.astype(float), np.ones(k) / k, 'same') > 0.5
y_h, y_p = librosa.effects.hpss(y)
# transientes percussivos (SFX): onset forte no componente percussivo, fora de fala não é requisito
oenv = librosa.onset.onset_strength(y=y_p, sr=sr, hop_length=hop); from scipy.signal import find_peaks
pk, _ = find_peaks(oenv, height=np.percentile(oenv, 80), distance=int(0.08 * sr / hop)); on = pk * hop / sr
strength = oenv[librosa.time_to_frames(on, sr=sr, hop_length=hop).clip(0, len(oenv) - 1)]
thr = np.percentile(oenv, 92); big = [float(a) for a, s in zip(on, strength) if s > thr]
near = [float(np.min(np.abs(cuts - a))) if len(cuts) else 9 for a in big]
sync = float(np.mean(np.array(near) < 0.12)) if near else 0
# leito: nível nas pausas (sem voz) e abaixo da voz (aprox. via componente harmônico graves<300Hz)
def seg_db(mask):
    return float(np.mean(db[mask])) if mask.any() else None
pausas = ~voz
low = S[fr < 250].sum(0); lowdb = 20 * np.log10(low / S.shape[0] + 1e-6)
ac = np.correlate(oenv - oenv.mean(), oenv - oenv.mean(), 'full')[len(oenv) - 1:]; lags = np.arange(len(ac)) * hop / sr
sel = (lags > 60 / 180) & (lags < 60 / 60); tempo = float(60 / lags[sel][np.argmax(ac[sel])]) if sel.any() else 0.0
cent = float(np.mean(librosa.feature.spectral_centroid(S=S, sr=sr)[0][pausas])) if pausas.any() else None
# loudness integrado aproximado (ITU K-weight ignorado): usar ffmpeg ebur128
r = subprocess.run(['ffmpeg', '-nostats', '-i', src, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
lufs = None; lra = None; tp = None
for ln in r.splitlines():
    pass
import re
sm = r[r.rfind('Summary:'):]
mi = re.search(r'I:\s+(-?[\d.]+) LUFS', sm); ml = re.search(r'LRA:\s+([\d.]+) LU', sm); mp = re.search(r'Peak:\s+(-?[\d.]+) dBFS', sm)
m = mi and ml and mp
if m: lufs, lra, tp = float(mi.group(1)), float(ml.group(1)), float(mp.group(1))
# duração das pausas de fala
runs = []; cur = None
for i, v in enumerate(voz):
    if not v and cur is None: cur = i
    if v and cur is not None:
        runs.append((cur * hop / sr, (i - cur) * hop / sr)); cur = None
gaps = [d for a, d in runs if d > 0.25]
d = {'dur': len(y) / sr, 'lufs': lufs, 'lra': lra, 'truepeak': tp, 'voz_pct': float(voz.mean()), 'db_voz': seg_db(voz), 'db_pausas': seg_db(pausas),
     'dB_voz_menos_pausa': (seg_db(voz) - seg_db(pausas)) if seg_db(pausas) is not None and seg_db(voz) is not None else None,
     'n_transientes_fortes': len(big), 'sfx_sync_corte_pct': sync, 'bpm': tempo, 'centroide_pausas_hz': cent,
     'n_pausas_025': len(gaps), 'pausa_media': float(np.mean(gaps)) if gaps else 0, 'pausa_max': float(np.max(gaps)) if gaps else 0, 'transientes': big[:200]}
json.dump(d, open(out, 'w')); print(src.split('/')[-1][:10], {k: (round(v, 2) if isinstance(v, float) else v) for k, v in d.items() if k != 'transientes'})
