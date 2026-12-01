#!/usr/bin/env python3
"""cap_bands.py — escolhe, por plano, a faixa vertical da legenda com MENOS ação por trás (densidade de contornos).
Uso: node tools/ce_times.js c4 > /tmp/times.json; (render nocap) ; python3 tools/cap_bands.py /tmp/times.json /tmp/capfr out.js
Candidatas em y (viewBox 1024): 850 (padrão), 880, 910, 825, 800. Penaliza afastar-se de 850; evita faixa com rosto/mãos (muitos contornos)."""
import sys, json, glob, numpy as np
from PIL import Image
times = json.load(open(sys.argv[1])); fr = sys.argv[2]; out = sys.argv[3]
files = {float(p.split('/t')[-1][:-4]): p for p in glob.glob(fr + '/t*.png')}
ks = sorted(files)
CAND = [850, 880, 825, 800]; S = 1.875
res = {}
for sid, a, b in times:
    ts = [a + (b - a) * q for q in (0.2, 0.5, 0.8)]
    sc = {y: 0.0 for y in CAND}
    for t in ts:
        k = min(ks, key=lambda z: abs(z - t)); g = np.asarray(Image.open(files[k]).convert('L'), dtype=np.float32)
        gx = np.abs(np.diff(g, axis=1))[:-1, :]; gy = np.abs(np.diff(g, axis=0))[:, :-1]; e = ((gx + gy) > 22).astype(np.float32)
        for y in CAND:
            y0, y1 = int((y - 42) * S), int((y + 12) * S); sc[y] = max(sc[y], float(e[y0:y1, 90:990].mean()))
    pen = {y: sc[y] + 0.0002 * abs(y - 850) * (1 if y > 850 else 1.4) for y in CAND}
    res[sid] = min(CAND, key=lambda y: pen[y])
json.dump(res, open(out.replace('.js', '.json'), 'w'))
open(out, 'w').write('window.CAPY=' + json.dumps(res) + ';')
from collections import Counter; print(Counter(res.values()))
