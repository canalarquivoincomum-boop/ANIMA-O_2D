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

---
# Rodada 2 (quadros do v4 enviados pelo usuário) — bugs de física/construção e como foram tratados
| Bug visto | Causa raiz | Correção |
|---|---|---|
| Menina "dentro do banco"; banco desenhado 2× por personagem | `CE.item(seat:'bench')` desenhava o banco inteiro para cada criança | banco é **prop único** (`CE.benchP`) desenhado antes dos dois |
| "Jaqueta do menino" = retângulo; mochila nunca abraçada | mochila era prop solto na frente do corpo, sem relação com braços | `hug`: mochila entra no **tronco** (antes dos braços), mãos em punho sobre ela; bump que se mexe e tremor do corpo (`jit`) |
| Zíper era retângulo | prop isolado | zíper **no peito do Théo** (`tx`), abre em cunha com o puxador descendo |
| Vermelho/roxo "bugado" | retângulo semitransparente cobrindo óculos | gradiente radial recortado na cabeça, concentrado nas bochechas/boca |
| Banheiro "mal feito, sem perspectiva" | parede plana + 3 retângulos | sala com paredes laterais em perspectiva (azulejos, pias e espelho à esquerda, janela fosca à direita), piso com linhas convergentes, 3 baias com divisórias e vaso encostado, porta como prop (xray para ver quem está dentro) |
| "Auréola" sobre a cabeça | marcações de quadra no piso viravam elipse sobre a cabeça em close | removidas |
| Cartões flutuando, borboletas cobrindo rostos | efeitos na camada da frente | cartões removidos; enxames na camada de trás |
| Personagem cortado na borda | sem checagem | `CE.lint` agora detecta corte lateral (exceto figurantes e quem caminha) |

**Estado honesto:** estes foram corrigidos e conferidos em quadro cheio (banheiro, banco, mochila, zíper, sala). **Não tenho garantia de 100%**: a folha final ainda mostrava borboleta sobre o rosto do diretor (corrigido depois), e várias críticas de fundo (emoção sintética, movimento travado, câmera travada, rig chibi) NÃO foram resolvidas.

---
# Rodada 3 (crítica: "na sala eles estão de costas para a professora; perspectiva/tamanho; cenários vazios; design e iluminação")
| Problema | Causa raiz | O que foi feito | Estado |
|---|---|---|---|
| Turma de costas para a professora | a câmera olhava o quadro de frente: alunos voltados para a câmera = voltados para longe do quadro | sala refeita: **quadro na parede lateral esquerda** (em perspectiva), 3 janelas na parede direita, parede do fundo com relógio/estante/mapa; alunos com cabeça virada para o quadro; professora ao lado do quadro apontando | geometria correta; **frontal ainda** (corpos não giram, só a cabeça) |
| Crianças amontoadas / uma sobre a outra | fileiras a 130 px e x sorteados | fileiras com 150 px de profundidade e 140 px de espaçamento; figurantes em **vagas fixas** que evitam os personagens principais | lint 1 aviso (figurantes x4/dudu, plano de fundo) |
| Cenários vazios | só os 2 personagens principais | figurantes de fundo em corredor e pátio; sala com estante, plantas, globo, cartazes, relógio | melhorou; **ainda repetitivo** (mesmos 7 rostos) |
| Iluminação | só gradiente no piso | sombra projetada alongada + sombra de contato; poças de luz das janelas no piso (com cruz da esquadria); brilho nas janelas; spot de luz | melhorou na sala; **fraca** nos outros cenários |
| Design | — | tênis com sola/cadarço, bochecha inflada/rosto corado com gradiente | **quase imperceptível**; o rig chibi continua o mesmo |

**Honesto:** continuo sem 100%. Em folha de contato final: figurantes de corredor ainda posam de frente e parados; cabelos/rostos de figurantes se repetem; mãos em "pegada" fixa; iluminação fora da sala é plana; emoção e movimento (críticas anteriores) não foram refeitos.

---
# Rodada 4 — erros de DIREÇÃO (não de desenho)
| Erro | Por que era errado | Regra nova |
|---|---|---|
| Balão "A Manu gosta do Théo!" sobre a própria Manu, ela sorrindo | a frase é da turma contra a Manu; o balão e a boca pertencem a **quem fala** (Dudu); a Manu **reage** (susto → vergonha) | **Regra de fala/reação:** plano 1 = quem fala (boca/balão nele); plano 2 = reação do alvo (emoção coerente com o conteúdo); plano 3 = os dois. Nunca sorrir quando a fala a humilha |
| Quadro-negro na parede lateral | numa sala o quadro fica na parede da FRENTE | **dois ângulos**: `salaB` (câmera no fundo: quadro na frente, professora de frente, alunos de costas) e `salaR` (reverso: alunos de frente, parede do fundo). Nunca misturar no mesmo plano |
| Iluminação | pouca | graduação por cena (`CE.grade`): chave quente à direita-cima, vinheta; poças de luz das janelas; sombras projetadas |

Checagem desta rodada: 16 planos da sala (L04, L12–L15) renderizados em tamanho cheio e revistos; lint 1 aviso (figurantes de fundo L03a).
**Ainda não feito:** auditoria de atuação nos demais planos (reação do ouvinte em todas as falas), mais movimento/gestos entre falas, mais variações de câmera, iluminação por cena fora da sala.

---
# Rodada 5
| Erro apontado | Correção | Verificação |
|---|---|---|
| Crianças de costas "sentadas em nada" | `CE.f_chairBackView`: encosto com ripas, pernas traseiras e sombra desenhados à frente do aluno; carteira atrás | quadros L04c/L12a: cadeiras laranja visíveis |
| Sem iluminação | `CE.grade` reforçada (chave quente à direita-cima 0,34, vinheta 0,42, gradiente lateral, feixes de luz, poeira em suspensão); luz de contorno por cena (`CE.LIGHT`) | visível nos quadros; **ainda moderada** |
| Relógio | aro dourado, sombra e reflexo; frontal na parede frontal (salaB) e na parede do fundo (salaR) — **não consegui identificar qual relógio estava com perspectiva errada; ver quadro** | pendente do usuário |
| Pouco movimento | camada de vida contínua em todo personagem (cabeça/tronco em fases diferentes; mão que escreve nos sentados) | só visível em vídeo; **não medido** |
| Rostos repetidos de figurantes | 5 novos figurantes (boné, óculos, faixa, cabelo variado); figurantes em vagas fixas, no máximo 3–4 por plano, com distância mínima | quadros |
**Falta:** design dos personagens (rig chibi), variação de câmera e interpretação nos demais planos (auditoria de atuação), iluminação fora da sala.

---
# Rodada 6 (v5) — pedido: "melhore o que você mesmo citou + legendas bem posicionadas"
Causa raiz comum dos itens pendentes: o rig só mexia cabeça/rosto; **todos os braços iam para a mesma pose (mãos na faixa da cintura)** e todas as reações eram o mesmo "boneco de pé".
| Problema citado | Causa raiz | Correção (na raiz) | Prevenção |
|---|---|---|---|
| Mãos coladas na faixa da cintura em quase todo plano | pose `stand` única para todos | `kit_ce11.js` — **motor de gestos**: classifica a emoção do plano (choque, coração, vergonha, preocupação, riso, fala, curiosidade, neutro) e aplica pose de braço/mão coerente, variada por personagem+plano; entrada em 0,25 s; "tranco" de reação no início do plano | `CE.GEST_ON`; lint visual por folha de contato |
| Mão perto do rosto some atrás da cabeça | braços eram desenhados antes da cabeça | `ch.js`: `pose.fgL/fgR` desenha o braço **à frente** da cabeça | — |
| Reações sem variedade | idem | gestos por emoção + `lean`/`headTilt` + jolt de choque | — |
| "Casacos" parecia sofá amarelo | 3 casacos concêntricos com mangas penduradas | `CE.f_coats` reescrito: **casacos vestidos em camadas** (cada um maior que o anterior), gola, zíper, bolsos, mangas | olhar o quadro L16–L17 |
| Luz fraca fora da sala | só vinheta/feixes genéricos | `CE.grade` por cena: corredor (luz de teto + reflexo no chão), pátio (sol alto à direita + raios), banheiro (fluorescente fria + gradiente) | — |
| Câmera pouco variada | só push-in | `S()`: ~1/3 dos closes com inclinação de ±1,3° e ~1/4 dos médios com afastamento (pull-out) | `qa_video.py` (cortes/movimento) |
| **Legenda mal posicionada** (sobre mãos/ação) | y fixo = 850 para todos os planos | `tools/cap_bands.py`: por plano mede a **densidade de contornos** em 4 faixas (800/825/850/880) em 3 instantes e escolhe a mais vazia (com penalidade por afastar do padrão); `main_ce.html` lê `capy_c4.js` por `shot.sid` | rodar `cap_bands.py` sempre que mudar cena/gesto; limite 880 para não invadir a UI do Reels |
| Áudio: voz só 9,5 dB acima da trilha | pesos 0,38/0,32 | pesos 0,27/0,25 | `qa_video.py` |
**Ainda não verificado/ainda fraco:** o tronco continua sempre frontal (só a cabeça gira); figurantes de corredor ainda em pose frontal; relógio — não identifiquei qual estava errado.
