"""video_cortes_camera.py VIDEO.mp4 SAIDA.json — segmenta em planos (cortes duros), detecta whip (borrão horizontal) e dissolve, e estima o movimento de câmera
de cada plano (zoom/translação globais por fluxo óptico robusto), separando-o da animação interna dos personagens.
Resolução de trabalho 144x256 (vertical) ou 256x144; 30 fps."""
import cv2, sys, json, numpy as np
src, out = sys.argv[1], sys.argv[2]
cap = cv2.VideoCapture(src); fps = cap.get(cv2.CAP_PROP_FPS) or 30; frames = []
while True:
    ok, fr = cap.read()
    if not ok: break
    h, w = fr.shape[:2]; k = 256 / max(h, w); frames.append(cv2.resize(fr, (int(w * k), int(h * k)), interpolation=cv2.INTER_AREA))
N = len(frames); H, W = frames[0].shape[:2]; G = [cv2.cvtColor(f, cv2.COLOR_BGR2GRAY) for f in frames]
d = np.zeros(N); hx = np.zeros(N)
for i in range(1, N): d[i] = np.mean(np.abs(G[i].astype(np.int16) - G[i - 1].astype(np.int16)))
for i in range(N):
    gx = cv2.Sobel(G[i], cv2.CV_32F, 1, 0); gy = cv2.Sobel(G[i], cv2.CV_32F, 0, 1); hx[i] = (np.mean(np.abs(gx)) + 1e-3) / (np.mean(np.abs(gy)) + 1e-3)
# --- cortes duros: pico de diferença + colorimetria diferente
hist = [cv2.calcHist([cv2.cvtColor(f, cv2.COLOR_BGR2HSV)], [0, 1], None, [16, 8], [0, 180, 0, 256]) for f in frames]
hd = np.zeros(N)
for i in range(1, N): hd[i] = cv2.compareHist(hist[i - 1], hist[i], cv2.HISTCMP_BHATTACHARYYA)
med = np.median(d[1:]) + 1e-3
cuts = [i for i in range(1, N) if d[i] > max(9.0, 5 * med) and d[i] > 1.6 * max(d[i - 1], d[min(i + 1, N - 1)] if i + 1 < N else 0) or hd[i] > 0.55]
# fundir cortes adjacentes (<3 quadros)
cl = []
for c in cuts:
    if not cl or c - cl[-1] > 2: cl.append(c)
cuts = cl
# --- whip: quadros com razão gx/gy muito abaixo da mediana do plano e diferença alta
bounds = [0] + cuts + [N]; shots = []
for a, b in zip(bounds, bounds[1:]):
    if b - a < 1: continue
    shots.append({'ini': a / fps, 'fim': b / fps, 'dur': (b - a) / fps, 'f0': a, 'f1': b})
whip = []
for s in shots:
    seg = hx[s['f0']:s['f1']]
    if len(seg) > 6:
        m = np.median(seg); idx = np.where(seg < 0.55 * m)[0]
        if len(idx): whip.append(float((s['f0'] + idx[0]) / fps))
# --- dissolve: diferença estável baixa mas dist. de histograma crescente em janela de 10
dis = []
for i in range(10, N - 10):
    if 2.0 < d[i] < 9 and np.all(d[i - 3:i + 4] > 1.2) and cv2.compareHist(hist[i - 5], hist[i + 5], cv2.HISTCMP_BHATTACHARYYA) > 0.5 and (not dis or i / fps - dis[-1] > 0.6): dis.append(i / fps)
# --- câmera por plano: fluxo Farneback (a cada 2 quadros) ajustado a zoom+translação por IRLS, ponderado por gradiente
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); cx, cy = W / 2, H / 2
def fit(flow, wmask):
    X = (xx - cx).ravel(); Y = (yy - cy).ravel(); u = flow[..., 0].ravel(); v = flow[..., 1].ravel(); wt = wmask.ravel().astype(np.float64)
    # modelo: u = tx + z*X ; v = ty + z*Y (rotação ignorada)
    A = np.zeros((2 * len(X), 3)); b = np.zeros(2 * len(X)); A[0::2, 0] = 1; A[0::2, 2] = X; A[1::2, 1] = 1; A[1::2, 2] = Y; b[0::2] = u; b[1::2] = v
    w = np.repeat(wt, 2)
    for _ in range(5):
        Aw = A * w[:, None]; p, *_ = np.linalg.lstsq(Aw, b * w, rcond=None); r = np.abs(A @ p - b); s = np.median(r[w > 0]) + 1e-3 if np.any(w > 0) else 1.0
        w = np.repeat(wt, 2) * (1 / (1 + (r / (2.5 * s)) ** 2))
    res = np.abs(A @ p - b).reshape(-1, 2).mean(1); return p, float(np.sum(res * wt) / (np.sum(wt) + 1e-9))
cam = []
for s in shots:
    a, b = s['f0'] + 1, s['f1'] - 1
    if b - a < 6: cam.append({'zoom': 0, 'tx': 0, 'ty': 0, 'interno': 0, 'tipo': 'curto'}); continue
    z = 0; tx = 0; ty = 0; resid = []
    for i in range(a, b - 2, 2):
        flow = cv2.calcOpticalFlowFarneback(G[i], G[i + 2], None, 0.5, 2, 15, 2, 5, 1.1, 0)
        gm = cv2.GaussianBlur(np.abs(cv2.Sobel(G[i], cv2.CV_32F, 1, 0)) + np.abs(cv2.Sobel(G[i], cv2.CV_32F, 0, 1)), (5, 5), 0); wm = (gm > 20).astype(np.float32)
        if wm.sum() < 50: continue
        p, r = fit(flow, wm); tx += p[0]; ty += p[1]; z += p[2]; resid.append(r)
    zoom = float(np.exp(z) - 1) if abs(z) < 3 else 0.0
    kind = 'estático'
    if abs(zoom) > 0.04: kind = 'push-in' if zoom > 0 else 'pull-out'
    elif abs(tx) > 0.07 * W or abs(ty) > 0.07 * H: kind = 'pan/tilt'
    cam.append({'zoom': zoom, 'tx': float(tx / W), 'ty': float(ty / H), 'interno': float(np.mean(resid)) if resid else 0.0, 'tipo': kind})
for s, c in zip(shots, cam): s.update(c)
json.dump({'fps': fps, 'n': N, 'cortes': [c / fps for c in cuts], 'whip': whip, 'dissolve': dis, 'planos': shots, 'diff': [round(float(x), 2) for x in d[::1]]}, open(out, 'w'))
print(src.split('/')[-1][:12], 'planos', len(shots), 'whip', len(whip), 'diss', len(dis))
