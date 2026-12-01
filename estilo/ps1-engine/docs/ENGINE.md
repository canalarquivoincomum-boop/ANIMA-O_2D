# PS1 Engine — guia

Motor 3D **em software** (Node puro, sem dependências além do `ffmpeg`) que reproduz as limitações reais do PlayStation 1, em vez de aplicar só um filtro:

| Característica do PS1 | Como o motor reproduz |
|---|---|
| Textura **afim** (sem correção de perspectiva) | `u,v` interpolados linearmente na tela (`src/raster.js`). Faixas de pedestre e linhas da rua ondulam perto da câmera. |
| Vértices em **pixels inteiros** (tremem/rastejam) | `Math.round` na projeção. `snap: 0` em `scene.render(fb, cam, {snap:0})` desliga. |
| **Sem z-buffer** | Ordenação por "ordering table": média de z dos vértices, em degraus de `otStep` (0,35 m). Dá os erros clássicos de ordem de desenho. `node.zBias` desempata decalques. |
| **Sem clipping** | Polígono com qualquer vértice atrás do plano `near` **some**. Por isso o chão é feito em ladrilhos de 5 m. |
| Distância de desenho curta + **neblina** | `env.fogNear/fogFar`; polígonos além de `fogFar + drawExtra` não são desenhados (pop-in). |
| **15 bits** de cor + dither 4×4 | Cada pixel é truncado a 5 bits por canal com padrão de dither. Texturas passam por `finish()`. |
| Modulação textura × cor (128 = neutro, até 2×) | `mat.color` e luz multiplicam o texel. |
| Sombreamento **flat** ou **Gouraud** | `mat.shading: 'flat' | 'gouraud' | 'unlit'`. |
| Transparência por texel (alpha 0) e semitransparência | `mat.cutout`, `mat.alpha: 0.5`. |
| Baixa resolução | Presets `wide` 384×216, `tall` 216×384 (Shorts), `ps1` 320×240, ampliados por vizinho mais próximo. |
| 15 fps "de jogo" | `--game-fps 15` (o vídeo sai em 30 fps com quadros repetidos). |

## Uso rápido
```bash
node bin/render.js examples/demo.js --out out/demo.mp4 --preset wide --scale 5 --game-fps 15 --crt
node bin/render.js examples/demo.js --png /tmp/previa --times 2,8,14 --scale 3      # quadros de prévia
node bin/render.js examples/demo.js --out out/short.mp4 --preset tall --scale 5     # 1080×1920 para Shorts
```
`--crt` liga desfoque leve, linhas de varredura, deslocamento de croma, vinheta e ruído (via ffmpeg). `--audio arquivo.wav` junta o áudio.

## Escrevendo uma cena
Um arquivo de cena exporta `{ preset, duration, gameFps, setup }`. `setup({E, W, H})` devolve `frame(t, fb)`, chamado uma vez por quadro de jogo:
```js
function setup({ E, W, H }) {
  const { Scene, Camera, City, Models } = E;
  const scene = new Scene(), city = E.City.build({ seed: 7, night: false });
  scene.add(city.node);
  const car = Models.car([214, 36, 40]); scene.add(car);
  const cam = new Camera();
  return function frame(t, fb) {
    city.update(t);                                  // trânsito, água
    car.pos = [-40 + 24 * t, 0, 62.6];
    cam.pos = [car.pos[0] - 9, 3.7, 62.6]; cam.target = [car.pos[0] + 8, 1.5, 62.6]; cam.fov = 70;
    fb.sky(scene.env.skyTop, scene.env.skyHor, 0.52, 14, [96, 88, 100]);   // céu em degraus + chão de fundo
    scene.render(fb, cam);
    fb.text('HELLO', 8, 8, { color: [255, 255, 255], shadow: [0, 0, 0] }); // HUD 2D
  };
}
```

### Peças
- **`Mesh`**: `box`, `grid`, `cyl`, `sphere`, `cross`, `plane`, `frond`, `quad`, `tri`, `merge`. Triângulos CCW vistos de fora; `o.out` corrige o enrolamento.
- **`Material`**: `{ tex, color, shading, doubleSided, alpha, cutout, fog }`. **`Node`**: `pos, rot, scale, mesh, mat, sprite, children, zBias, uvOffset, tint`.
- **Sprites** (billboards à la PS1): `new Node({ sprite: { tex, w, h, unlit, fog } })`.
- **`Textures`** (procedurais 16–64 px): `asphalt(lines)`, `sidewalk`, `grass`, `sand`, `water`, `facade(...)`, `shop`, `trunk`, `palmLeaf`, `carGlass`, `skin`, `face`, `sign(text, fg, bg)`, `sunSprite`, `cloud`; `drawText` com fonte 5×7. Crie as suas com `new Texture(w, h)` + `fill/rect/noise/disc/line/finish`.
- **`Models`**: `palm`, `building`, `car` (frente em +x, rodas giram), `lamp`, `human` (articulado: `h.walk(fase, amplitude)`).
- **`City.build({seed, night, size, cars})`**: grade de ruas a cada 60 m, calçadas, quarteirões, palmeiras, postes, praia e mar a leste (+x); `city.update(t)` move carros e água.
- **`Framebuffer`**: `sky`, `clear`, `rect`, `line`, `text`, `blit`, `put5`. **`hud(fb, state)`**: dinheiro, vida, estrelas, minimapa.
- **Câmera**: `pos`, `target`, `fov`, `roll`. `spline(pontos, t)` para trajetórias suaves.

## Para o vídeo "GTA 6 no PS1"
1. Troque `examples/demo.js` por cenas suas (use `City` e `Models` como base e acrescente modelos).
2. A cidade usa nomes genéricos ("Leonida"). Use nomes, logotipos e personagens oficiais por sua conta e risco: o motor não traz nenhum material da Rockstar.
3. Para a narração, gere a voz (ElevenLabs) e passe com `--audio`; a trilha pode ser sintetizada (veja `make_sfx_short.py` no outro repositório).

## Limitações atuais
- Modelos são primitivas low-poly feitas em código; para modelos próprios é preciso um importador (OBJ) — ainda não existe.
- Sem colisão/física: carros e pedestres seguem trajetórias por tempo.
- Sem sombras projetadas nem reflexos (como no PS1); sombra de contato não implementada.
- O desempenho é de ~15–60 quadros/s em Node para 384×216; 1080p sai do ampliador, não do rasterizador.
