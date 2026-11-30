# Reestudo frame a frame (tiras a 0,2 s) — o que os modelos fazem de verdade e onde o ep.1 v1 errou

Origem: crítica do usuário ao ep.1 v1 ("pouco detalhe, pouca luz, pouca movimentação, pouca emoção, grilos sem física, cenas estáticas, não aplicou o que estudou"). Reabri V09, V11, V01, V06, V08, V12 e V14 em **tiras de 10 quadros a cada 0,22 s** e em quadros inteiros.

## 1. O que está acontecendo, quadro a quadro [OBS]
| Onde | O que se vê | Lição |
|---|---|---|
| V09 44,5–46,5 s | O avô **entra andando** pequeno no plano aberto, levanta os ingressos; a câmera empurra enquanto ele chega. Sala simples (porta, sofá, tapete, quadro). | Personagem **entra/sai** no plano; cenário simples, bem composto. |
| V09 114,6–116,6 s | ~150 figurantes com **braços subindo e descendo** em fase diferente; os dois protagonistas passam de neutro → surpreso → **gritando de braços abertos em 1,5 s**. | Emoção = **sequência de poses/expressões** curta, não 1 expressão fixa. Multidão **anima**. |
| V11 44,5–47 s | Câmera **recua e desce** (bandeirolas no teto descem mais devagar que o personagem → **paralaxe**); o personagem fica pequeno e triste. | Câmera de 2 camadas, pull-out para solidão. |
| V01 112,6–114,5 s | Mulher no sofá: **boca muda de forma a cada ~0,2 s** (lip-sync por palavra), olhos viram arco ao rir, corpo balança, **chuva animada na janela**, luz quente em gradiente. | Lip-sync por palavra e **micro-movimento ambiente** (chuva) o tempo todo. |
| V01 86–88 s | Flashback em moldura arredondada: mãe gesticula com o braço, olhos sobem/descem, boca muda; sépia + gradiente escuro embaixo. | Gesto de braço + olhar com alvo. |
| V06 34–36 s | UI de celular **pulsa** (escala) e as miniaturas trocam; câmera empurra. | Objeto-gag também se move. |
| V06 137–139 s | Polaroid **gira devagar** (rotação) + push-in; figuras dentro com micro-movimento. | Câmera pode **girar** (tilt) além de aproximar. |
| V08 / V12 / V14 (cor) | Fundo **escuro/dessaturado** e personagem **saturado**; vinheta; gradiente escuro embaixo para a legenda; sombra elíptica no chão. | A "iluminação" deles é **separação figura-fundo**, não luz realista. |

Conclusão: o nível de detalhe do cenário deles **não é maior** que o meu. O que muda é (a) **sempre há movimento** em 3 camadas (câmera, personagem, ambiente), (b) emoção em **sequência de poses**, (c) **fundo mutado × personagem saturado**, (d) **lip-sync por palavra**, (e) entradas/saídas e paralaxe.

## 2. Onde o ep.1 v1 errou (causa raiz)
1. **Câmera**: um único push-in uniforme em camada única (sem paralaxe, sem tilt/rotação, sem pull-out de revelação). Eu copiei a *taxa* de zoom (5 %/s) e ignorei o resto.
2. **Personagem**: pose fixa + balanço ocioso do rig (movimento interno **0,09** vs ~0,2 dos modelos); sem entradas, sem gestos de fala, sem sequência de expressões, lip-sync só em poucas frases.
3. **Grilos**: enxame decorativo "colado" em paredes e no céu — **sem superfície, sem gravidade, sem sombra**. Ficou parecendo textura, não bicho.
4. **Luz**: cenário e personagem igualmente pastel/saturados → nada se destaca; sem foco, sem raios de luz, sem sombra de contato.
5. **Cortes**: mediana boa (1,9 s), mas quase sem **inserts curtos** (mão, objeto, olho) de 0,4–0,8 s que os modelos usam para dar ritmo.
6. **Processo**: medi só ritmo/zoom/loudness (o que era fácil de medir) e tratei como "estudado". Não medi/espelhei movimento interno nem separação figura-fundo.

## 3. Metas para o v2 (mensuráveis)
- Movimento interno ≥ 0,2 (medir com `video_cortes_camera.py`).
- ≥ 60 planos (≈ 34/min), incluindo ≥ 8 inserts de 0,4–0,9 s.
- Câmera em 2 camadas (paralaxe) em todos os planos abertos; ≥ 3 pull-outs/tilts de revelação; ≥ 2 rotações lentas.
- Grilos **só em superfícies** (chão, tapete, mesa, peitoril, telhado), saltos balísticos com sombra e *squash*; voo só em arco de salto; saída em cadeia chão → banco → peitoril → janela.
- Luz: fundo mutado + foco atrás do personagem + raios de luz na sala + luz de contorno; vinheta/gradiente embaixo.
- Gestos de fala, entradas/saídas, sequência de expressões em cada reação, multidão animada.
