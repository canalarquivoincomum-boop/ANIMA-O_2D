#!/bin/bash
# Renderiza todos os planos em sequência (retomável: pula quadros existentes).
cd "$(dirname "$0")"
OUT=${1:-/tmp/claude-0/work/ep01/frames}
for S in A B C D E F H I J K L M; do
  python3 -I shots.py $S --out $OUT/$S --samples ${SAMPLES:-16} 2>&1 | grep -E "FRAME|Error|Traceback" >> $OUT/render.log
done
echo DONE >> $OUT/render.log
