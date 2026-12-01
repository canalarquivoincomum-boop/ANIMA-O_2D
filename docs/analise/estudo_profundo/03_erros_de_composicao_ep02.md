# Erros de composição do ep.2 v3 (apontados pelo usuário em 7 quadros) — causa raiz e regra

| Erro visto nos quadros | Causa raiz no código | Regra nova (e como é verificada) |
|---|---|---|
| Porta "em cima" do armário; janela cruzando o quadro-negro | cenário desenhado por retângulos soltos em coordenadas escolhidas à mão, camada sobre camada | cenário em **faixas sem sobreposição** (armário esq. \| porta \| armário dir.; janela \| quadro \| janela) com medidas em **metros** → px (`CE.m(y)`) |
| Tamanhos incoerentes (criança maior que a porta; close "colado" sobre cenário pequeno) | close-up feito **aumentando o personagem** (`s=2.9`) sem aumentar o fundo; alturas de objetos independentes da perspectiva | close = **zoom de câmera** sobre o mesmo mundo (`CE.cam2`), personagem sempre na escala `y/692`; fundo desfocado (DOF) no close |
| Pessoas "em cima das outras" | posições `x` escolhidas sem checar largura do corpo | **lint de layout** (`CE.lint`): corpo ≈ 100·s de largura; reprova sobreposição no mesmo plano e rosto coberto |
| Sentados "em nada" / mal sentados | pose `sit` agacha o quadril em 30·s e o assento era desenhado em outra altura; cadeira invisível atrás da carteira | pose `sit2` (quadril a 43·s), cadeira **atrás** (encosto visível), carteira com **pernas abertas** (joelhos visíveis) à frente; banco com encosto |
| Escritório do diretor "muito simples" | 3 retângulos | escritório de verdade: estante, janela com persiana, mesa com tampo+gaveta+plaquinha+luminária+telefone, poltrona de encosto alto, tapete, bandeira, diplomas, troféus |
| Andar "patinando" | fase da caminhada ligada ao tempo, não à distância percorrida | `CE.walkX`: fase = distância ÷ passada (90·s) |
| Pouco zoom/corte/variedade | quase todos os planos eram frontais de mesma escala | **gramática de plano**: wide → médio → close → inserto; nunca 3 planos seguidos na mesma escala (checado pelo lint); câmera sempre em movimento (push, pull, pan) |
| Poucos gestos | pose parada + balanço do rig | gestos de fala, de reação e de assentar; pés balançando sentado |

**Lição de método:** eu medi ritmo, zoom e loudness (fácil) e olhei folhas de contato **pequenas**; os erros de proporção/colisão só aparecem em plano cheio. Agora: lint automático + conferência de quadros em tamanho cheio dos planos críticos.
