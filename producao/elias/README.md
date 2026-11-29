# Elias, o homem repetido — vídeo longo 16:9 (YouTube)

Animação 2D (HTML/SVG por quadro + Playwright + ffmpeg), 1920x1080, 30 fps. Roteiro em `roteiro.txt` (334 frases, ~14,3 min de narração).

- `audio/make_voice.py` — narração **provisória** (Piper pt-BR, local) frase por frase; gera `frases.json` e `words.json`. Será substituída pela voz do usuário (re-alinhar com Whisper).
- `engine/` — motor 16:9: `ch.js` (rig do canal + penteado topete/longo, vista de costas melhorada), `world.js` + `sets_*.js` (cenários em camadas), `cast.js` (elenco), `director.js` (planos, câmera, legendas, transições), `story_*.js` (atos).
- `engine/snap.js` + `engine/sheet.py` — quadros por plano e folhas de contato. `previa/` — prévia para aprovação.

Prévia: `node engine/snap.js /tmp/x s=story_a1 --to 130 && python3 engine/sheet.py /tmp/x previa/ato1 3 4 640`
