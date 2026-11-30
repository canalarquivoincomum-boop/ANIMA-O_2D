#!/bin/bash
# build_c1.sh FRAMES_DIR OUT.mp4 — mistura narração + risadas + trilha (sidechain pela voz) + efeitos e codifica 1080x1920 30 fps
FR=$1; OUT=$2; A=$(dirname $0); D=104.9
ffmpeg -v error -y -framerate 30 -i "$FR/f%05d.png" -i $A/voz.wav -i $A/vo2.wav -i $A/bed.wav -i $A/sfx.wav -filter_complex "
[0:v]format=yuv420p[v];
[1:a]asplit=2[vo][vsc];
[3:a][vsc]sidechaincompress=threshold=0.02:ratio=6:attack=15:release=350[bedd];
[vo][2:a][bedd][4:a]amix=inputs=4:weights=1 1 0.7 0.7:normalize=0,alimiter=limit=0.9,loudnorm=I=-14:TP=-1.5:LRA=9[a]" \
 -map "[v]" -map "[a]" -t $D -c:v libx264 -preset medium -crf 22 -maxrate 6M -bufsize 12M -r 30 -c:a aac -b:a 192k -movflags +faststart "$OUT"
echo "ok $OUT"
