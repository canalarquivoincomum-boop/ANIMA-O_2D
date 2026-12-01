"""tremor.py VIDEO.mp4 [N=600] — mede 'tremido': resíduo temporal |I_k − (I_{k−1}+I_{k+1})/2| em N quadros espaçados; picos ≫ média = degraus/duplicatas.
Saída: média, p95, máx do resíduo e razão máx/média por janela de 30 quadros."""
import sys, cv2, numpy as np
cap = cv2.VideoCapture(sys.argv[1]); N = int(sys.argv[2]) if len(sys.argv) > 2 else 600; tot = int(cap.get(7)); fr = []
for i in range(tot):
    ok, f = cap.read()
    if not ok: break
    fr.append(cv2.cvtColor(cv2.resize(f, (135, 240)), cv2.COLOR_BGR2GRAY).astype(np.float32))
r = np.array([np.abs(fr[i] - 0.5 * (fr[i - 1] + fr[i + 1])).mean() for i in range(1, len(fr) - 1)])
d = np.array([np.abs(a - b).mean() for a, b in zip(fr[:-1], fr[1:])])
dup = int((d < 0.05).sum())
print(f"quadros {len(fr)} | resíduo médio {r.mean():.2f} p95 {np.percentile(r,95):.2f} | quadros ~idênticos {dup} ({100*dup/len(d):.1f}%)")
