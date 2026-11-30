# Leonida Flat

Estilo de animação 2D (SVG por quadro, Playwright + ffmpeg) criado para a história do Elias, evoluído a partir do estilo do canal.

- `docs/ESTILO.md` — bíblia visual (o que mudou e as regras).
- `tokens/palette.json` — cores e looks por fase.
- `engine/` — motor (`ch.js` personagem, `world.js` + `sets_*.js` cenários, `fx.js` efeitos, `grade.js` looks, `director.js` planos/câmera/legendas).
- `demo/` — planos de vitrine e o ato 1 do roteiro do Elias.
- `previa/antes_depois.jpg` — o mesmo plano com o estilo anterior e com o novo.

Prévia: `node engine/snap.js /tmp/x s=../demo/story_demo --times 57.5,115.6` e `python3 engine/sheet.py /tmp/x /tmp/folha 2 4 960`

## Vídeo "Elias" (14 min 19 s)
- `video/elias_gta6_540p.mp4` — versão leve (a de 1920x1080 tem ~329 MB e não vai para o git).
- Montagem: `demo/story_hook.js` (teaser + gancho) e `demo/ato2_onibus.js` … `demo/ato7_final.js`.
- Render: `engine/render.js` (1920x1080, 4 processos), áudio: `engine/make_sfx.py` (trilha + efeitos sintetizados), narração provisória em `producao/elias/audio/`.
- URL de montagem: `engine/main.html?s=../demo/story_hook,../demo/ato2_onibus,...,../demo/ato7_final&style=sil`
