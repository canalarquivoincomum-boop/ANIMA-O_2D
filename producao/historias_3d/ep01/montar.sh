#!/bin/bash
# Monta o MP4 final 1080x1920 a partir dos quadros (12 fps, duplicados para 24 fps).
set -e
cd "$(dirname "$0")"
FR=${1:-/tmp/claude-0/work/ep01/frames}
SEQ=/tmp/claude-0/work/ep01/seq
OUT=${2:-ep01_o_bilhete_no_armario.mp4}
rm -rf $SEQ && mkdir -p $SEQ
python3 - "$FR" "$SEQ" <<'PY'
import sys, os
fr, seq = sys.argv[1], sys.argv[2]
n = 0
for s in 'ABCDEFHIJKLM':
    fs = sorted(f for f in os.listdir(os.path.join(fr, s)) if f.endswith('.png'))
    for f in fs:
        n += 1; os.symlink(os.path.join(fr, s, f), os.path.join(seq, '%05d.png' % n))
print('quadros', n, 'duracao %.2f s' % (n / 12))
PY
ffmpeg -loglevel error -y -framerate 12 -i $SEQ/%05d.png -i audio/mix.wav \
  -vf "scale=1080:1920:flags=lanczos,unsharp=5:5:0.6,eq=contrast=1.04:saturation=1.08,vignette=PI/6,fps=24,ass=legendas.ass:fontsdir=fontes,fade=t=in:st=0:d=0.25,fade=t=out:st=44.1:d=0.5,format=yuv420p" \
  -c:v libx264 -preset slow -crf 17 -profile:v high -movflags +faststart -c:a aac -b:a 192k -ar 44100 -t 44.65 $OUT
ls -la $OUT
