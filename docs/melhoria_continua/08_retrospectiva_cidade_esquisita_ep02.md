# Retrospectiva — Cidade Esquisita ep.2 "Borboletas" (114,0 s)

**Entrega:** `producao/cidade_esquisita/ep02/cidade_esquisita_ep02_borboletas_1080x1920.mp4` (1080×1920, 30 fps, −14,4 LUFS, pico −1,5 dBFS). Narração: voz Nandinha (1 geração, 1.909 créditos), acelerada 1,2× e com pausas longas cortadas (136,8 s → 113,9 s). Sem risada gerada.

## Pedido do usuário → o que foi feito
| Crítica | Ação | Evidência |
|---|---|---|
| Hook com pessoas genéricas paradas | Cada frase do roteiro **mostra a regra** (borboletas saindo, rastro de brilho, pops de HUD "x3/x37", diretor→professora, casal cercado) | folha de contato dos 92 planos |
| Animação travada / tremida | Câmera sem tremor (shake 0), push suave, gestos e expressões em sequência, 30 fps contínuo | resíduo interno 0,193 (modelos ~0,2) |
| Sem iluminação | raios de luz nas janelas, poça de luz no chão, sombra de contato, fundo mutado, vinheta | cenas corredor/sala/pátio |
| Cortes secos e mal feitos | whips de 0,1 s só em troca de cena, "punch" de zoom de 0,12 s, cortes nas palavras | mediana 1,17 s (V08 1,22 / V12 1,32) |
| Sentados em nada | cadeira → personagem → carteira (tampo na frente), banco de pátio, vaso; quadril alinhado ao assento | planos de sala e pátio |
| Caderno com palavras para fora | `CE.prancheta`/quadro com **rabiscos recortados** (clipPath), como no V12 | rabiscos no quadro-negro e prancheta |
| Cenários ricos e interativos | corredor com armários, sala com carteiras, pátio, banheiro, diretoria; personagens interagem (sentar, zíper, porta, cartões voando) | — |
| Traços melhores | mãos v2 (palma redonda, polegar, dedos), uniformes, laços/óculos, cílios, mochila animada | elenco `kit_ce4.js` |
| Rápido, igual ao Vitinho | 92 planos (≈48/min), inserts de 0,4–0,9 s, pops de HUD, efeitos mágicos | `docs/analise/estudo_profundo/02_receita_vitinho.md` |

## Medido (mesmas ferramentas)
- Planos: 102 pelo detector (≈54/min; Vitinho V08 ≈41/min), **mediana 1,17 s**.
- Movimento interno 0,193; loudness −14,4 LUFS; `qa_video.py` 0 falhas.
- Voz − fundo **8,7 dB** (V08 9,5; V12 12,2; mediana dos 14 ≈15): **mais barulhento que os modelos**; efeitos de borboleta contínuos.
- Câmera: 83 de 102 planos "estáticos" (zoom lento só em parte; o movimento está nos personagens/efeitos, como no V12/V08).

## Honesto: o que ainda está fraco
1. Plano "prendi a respiração": as bochechas **não incham** (limite do rig) — só o rosto muda de cor/olhos.
2. Rotações de cabeça e passos são limitados; várias cenas são "frontais".
3. Borboletas no primeiro plano ainda cobrem rostos nas explosões (de propósito, mas pesado).
4. Voz de menina 12 anos é **TTS adulto jovem acelerado 1,2×**; pode soar apressada; **não ouvi** o áudio.
5. Não há risada de plateia (usei murmúrio filtrado) e SFX estão altos (8,7 dB).
6. `checar_planos.js` e `regressao_visual.py` (específicos do Nando) não foram executados.

## Próximos itens do backlog
- Bochecha inflada (`mc/mo` + `cheek` no rig) e giro de cabeça com `turn` animado.
- Reduzir flutter contínuo para ≥ 13 dB sobre o fundo.
- Mais ângulos (costas/3/4) e uma segunda voz para a Dona Cláudia.

---
# v3 (após a crítica: "tremida, perspectiva errada, cenários fracos, bugs, gancho fraco")
**Entrega:** `producao/cidade_esquisita/ep02/cidade_esquisita_ep02_borboletas_v3_1080x1920.mp4` (a v1 foi removida do repositório; está no histórico git).

## Causa raiz do "tremido / baixo fps" (medida, não suposta)
`f()` em `lib.js` arredondava para 0,01; o `scale()` do zoom lento da câmera crescia ~0,0017 por quadro, então só mudava a cada ~6 quadros: **degraus de 1%** (10–20 px nas bordas) — o olho lê isso como baixo fps. Isso afetava TODOS os vídeos feitos até aqui (ep.1 e Luffy também). Correção: 4 casas decimais. Medida: razão (p95 ÷ mediana) da diferença entre quadros em planos ≥ 1,2 s caiu de **2,15 → 1,27** (47 planos); nenhum quadro duplicado.

## O que mudou
| Crítica | Ação | Evidência |
|---|---|---|
| Perspectiva / crianças maiores e menores | `CE.sAt(cena, y, personagem)`: escala = f(altura no chão) com horizonte por cenário + altura individual por personagem; planos em pé usam `PL()`; sentados usam `SEATL()` | folhas de contato: grupos de fundo menores que os da frente |
| Porta do banheiro com bug | `CE.boxe`: folha com vão embaixo, trinco verde/vermelho, sapatos no vão; fileira de 3 boxes em escala 0,62 | planos "L19" |
| Cenários pouco detalhados | corredor com armários etiquetados, porta dupla "7º B", bebedouro, lixeira, piso em perspectiva; sala com estante, globo, mapa, janelas com cortinas, relógio; pátio com bandeira, quadra, árvores, nuvens; banheiro com pias | `kit_ce6.js` |
| Escritas sobrepondo / flutuando | contadores (HUD) deslocados para o canto superior direito, fora dos rostos; plaquinha de "licença!" e "5 min" ancoradas; sem pop sobre rosto | folhas de contato |
| Sala mostrada de longe onde era gatilho | L12–L16: planos próximos de Manu/Théo sentados lado a lado com coração, "2 min" e explosão rosa; turma só ao fundo e depois em plano de risada | planos L12–L15 |
| Gancho fraco | primeiros 4 s: close do Leo → bando de borboletas azuis explode em anel + "x15/x79" subindo (efeito mágico da regra) | 0–7 s |
| Personagens mais marcantes (sem exagero) | Manu: dois coques com presilhas rosa + estrelinha + sardas + mochila com chaveiro; Théo: topete, óculos, jaqueta com remendo-estrela e mochila que se mexe; Dudu: cabelo espetado laranja + band-aid; Profa: lápis no coque; diretor: cabeça maior, pernas curtas | elenco |
| Rosto vermelho / roxo / bochecha inflada | `expr.tint` (vermelho nas bochechas, roxo na boca) e `expr.puff` (bochechas infladas) no plano de "prender a respiração" | planos L18 e L24 |
| Flash branco (QA) | removido o flash de tela cheia; impacto = anel + explosão | `qa_video.py`: 0 falhas |

## Medido
- `qa_video.py`: 0 falhas; −14,5 LUFS; pico −1,5 dBFS; mediana de plano 1,20 s; 93 planos no roteiro.
- Voz − fundo: **8,5 dB** (pior que os modelos, 9,5–21): continua alto.
- Movimento interno 0,153 (v1: 0,193; modelos ~0,2): **caiu** porque as bochechas/expressões ficaram por interpolação lenta.

## Ainda fraco (honesto)
1. Voz sobre o fundo 8,5 dB — mixagem precisa de nova rodada (reduzir borboletas e trilha).
2. Movimento interno abaixo dos modelos; poucos passos e virada de cabeça; muitos closes frontais.
3. A cena "L19" no banheiro ainda tem a Manu sentada num vaso desenhado simples.
4. As vozes do elenco falam por uma só narradora; rostos ainda parecidos entre figurantes.
5. Não assisti ao vídeo em tempo real nem ouvi o áudio; revisei folhas de contato (2 folhas, 94 quadros) e tiras de movimento.
6. Não há ferramenta automática de perspectiva; a conferência foi visual.

---
# v4 (crítica do usuário com 7 quadros: proporção, porta sobre armário, janela mal posta, pessoas sobrepostas, sentados mal, escritório fraco, poucos cortes/zoom)
**Entrega:** `producao/cidade_esquisita/ep02/cidade_esquisita_ep02_borboletas_v4_1080x1920.mp4` (v1 e v3 removidos do repositório; no histórico git).

## Causa raiz (ver `docs/analise/estudo_profundo/03_erros_de_composicao_ep02.md`)
Cenários feitos de retângulos soltos sem medidas reais; **close-up feito aumentando o personagem** (fundo não acompanhava); posições `x` escolhidas sem checar largura do corpo; pose `sit` agachada sem móvel alinhado; sem ferramenta que reprovasse isso.

## O que foi reconstruído
| Item | Solução | Evidência |
|---|---|---|
| Perspectiva única | escala do personagem = `y/692` × altura individual; objetos arquitetônicos em metros (`CE.M`) | quadros: criança menor que a porta só quando está longe |
| Close = câmera | `CE.cam2` (zoom/pan sobre o mesmo mundo, DOF no fundo); personagem nunca "inflado" | closes com fundo desfocado coerente |
| Cenários | corredor (armário \| porta \| armário, bebedouro e lixeira no chão, cartazes), sala (janela \| quadro \| janela, estante, relógio), pátio (colégio com porta/janelas alinhadas, bandeira, árvores), banheiro (3 boxes com vão, trinco, sapatos), interior do box, **escritório** (estante com troféus, janela com persiana, mesa com gaveta/plaquinha/luminária/telefone, poltrona de encosto alto, tapete, bandeira, diplomas) | folhas de contato + quadros |
| Sentados | pose `sit2`, cadeira atrás (encosto visível), carteira com pernas abertas, banco com encosto, vaso | quadros da sala, pátio e banheiro |
| Pessoas sobrepostas / rosto coberto / cabeça cortada / legenda | **`CE.lint` + `tools/ce_lint.js`**: roda em 3 instantes de cada plano; começou com 13 avisos → **0** | saída do lint |
| Andar | `CE.walkX`: fase = distância ÷ passada | sem "patinar" |
| Borboletas cobrindo rostos | enxames contínuos na camada de trás, só rajadas à frente; removi anéis/círculos de impacto (parecem bug) | quadros |
| Mochila / costas | vista de costas com mochila frontal (`f_bpFront`) e bump que se mexe; cabeça de costas com orelhas e brilho | planos L08d/L10c/d |
| Gancho | close do Leo com borboleta azul → wide com fluxo até a Bia → rajada com contador x3→x99 | 0–7 s |

## Medido (vídeo final)
`qa_video.py` 0 falhas; 114,0 s; −14,5 LUFS; 90 planos (47/min; V08 ≈41/min), **mediana 1,20 s**; **83 de 90 planos com push-in** a ~5,8%/s; movimento interno **0,203** (modelos ~0,2); lint de composição **0 avisos**; voz − fundo **9,5 dB** (modelos 9,5–21).

## Honesto: ainda fraco / não verificado
1. Voz − fundo 9,5 dB: no limite inferior dos modelos; borboletas/trilha ainda altas.
2. Não assisti ao vídeo em tempo real nem ouvi o áudio; revisei 92 quadros de folha de contato + 12 quadros em tamanho maior + 8 do MP4 final.
3. O lint não detecta objetos de cenário "flutuando"; essa checagem foi visual.
4. Rig continua chibi: mãos pequenas, poucas viradas de cabeça; poucos ângulos de 3/4.
5. A "pausa dramática" do ponto mais baixo foi substituída por cortes rápidos; não testei retenção real (sem dados de audiência).

---
## v5 — gestos por emoção, casacos vestidos, luz por cena, legenda por plano
- **Causa raiz dos pendentes:** rig só animava cabeça/rosto; todos com a mesma pose de braço (mãos na faixa). Corrigido em `kit_ce11.js` (gestos por emoção, entrada 0,25 s, tranco de reação) + `ch.js` (`fgL/fgR`: braço à frente da cabeça).
- **Legenda:** `tools/cap_bands.py` escolhe por plano a faixa (800/825/850/880) com menos contornos atrás; resultado: 880 em 44 planos, 850 em 37, 825 em 9, 800 em 3. Limite 880 para não entrar na UI do Reels.
- **Verificado:** folhas de quadros de todos os 93 planos (meio de cada plano) revistas após o render final; QA 0 falhas, −14,5 LUFS, mediana 1,17 s; lint 0 avisos.
- **Não verificado / ainda fraco:** tronco sempre frontal; gestos só conferidos em 1 quadro por plano (não no movimento); relógio — não achei qual estava errado; voz−trilha agora com pesos 0,27/0,25 (não re-medida em dB); bochechas "inflando" do Théo ainda estranhas; braços do Théo abraçando a mochila continuam esquisitos.
- **Bug registrado:** legenda em y fixo sobre ação (#38) → faixa por plano.

---
# Ep.3 "Tô Bem" — retrospectiva (honesta)
**Entrega:** `producao/cidade_esquisita/ep03/cidade_esquisita_ep03_to_bem_1080x1920.mp4` — 102,1 s, 79 planos, mediana 1,27 s, −14,7 LUFS, QA 0 falhas, lint 0 avisos. Voz Nandinha (1 geração, 1.588 créditos; conta ~7,7k/10k no mês).
**Aplicado do backlog/aprendizado do ep.2:** gestos por emoção (kit_ce11) em todos; legenda por plano (`cap_bands.py`: 850×42, 880×27, 825×8, 800×2); zona segura de capa/banner; lint antes do render; efeitos presos à cabeça via `hatFn` (kit_ce12) para nada flutuar.
**Novo:** `kit_ce12.js` — folhas que nascem, gorro que incha/rasga, bonsai, chapéu, coques maiores com folhas, chuva de folhas, bolo, tesoura; balões de fala posicionados pela câmera (`bub`); `hfx` por item.
**Erros do caminho (e correção):** tesoura solta no ar (objeto flutuando) → refeita presa à mão da Manu; mão cobrindo o olho ao "coçar o coque" (alcance do braço não chega ao coque) → mão na lateral da cabeça; Théo com a mão errada ao "dar a mão" (espelhamento) → hR com flip; lint de borda/sobreposição corrigido antes do render.
**Não verificado / ainda fraco:** tronco continua frontal; "dar a mão" no banco ficou pouco legível (mãos próximas, não claramente unidas); só 1 quadro por plano revisado; sem teste de retenção real; sons novos (farfalhar, estalo do gorro, tesoura) não ouvidos por mim — só medidos (loudness/picos).

---
# Ep.4 "Trinta Tchaus" — retrospectiva (honesta)
**Entrega:** `producao/cidade_esquisita/ep04/cidade_esquisita_ep04_trinta_tchaus_1080x1920.mp4` — 87,6 s, 62 planos, mediana 1,43 s, −14,5 LUFS, QA 0 falhas, lint 0 avisos. Voz Nandinha, 1 geração (1.455 créditos; conta ≈ 9.2k/10k: **sobram ~800 — não dá para outro episódio neste mês**, só após o reset).
**Melhorias aplicadas (pedido: proporção + melhorar a cada vídeo):** (1) régua de proporção do elenco e correção (`kit_ce13.js`: adultos ≥ +22% com cabeça menor/pernas longas; crianças 0,96–1,04); (2) cenário novo de rua (casa do Théo, ponto, asfalto) e ônibus visto de trás com Théo na janela (`kit_ce14.js`); (3) efeito fantasma (opacidade com brilho) como medidor da regra; (4) cartões de bilhete na tela, bilhetes caindo, vassoura que varre sozinha, caixas de mudança, mesa de festa com balões/bolo.
**Erros do caminho:** Théo na janela do ônibus saía enorme e fora do quadro (escala/posição) → recalculei y/k dentro da janela; `scale(NaN)` no cartão de bilhete (parâmetro de hud como função) → corrigido; figurantes e personagens cortados na borda → lint antes do render.
**Não verificado / fraco:** vi 1 quadro por plano; vários planos só têm a Manu (pouca variação de elenco); o ônibus aparece "de trás" em vários planos seguidos (fica repetitivo); proporção corrigida na régua e conferida nos poucos quadros com adultos (ep.4 quase não tem adultos); sons novos só medidos, não ouvidos.

---
# Ep.4 v2 — correção após feedback ("matos na cabeça, pouco detalhe/iluminação/perspectiva, falta de gancho, decadência")
**Causa raiz dos "matos":** `kit_ce12` fazia `o.n || 3`, então `n: 0` virava 3 folhas; os figurantes recebiam `hfx.leaves {n:0}` no sc6 (herdado do sc5) → folhas em figurantes do ep.4 (e em alguns planos do ep.3). Correção: `n === 0` → sem folhas. Prevenção: regra B2 do `06_portao_de_qualidade_roteiro_e_cena.md`.
**Melhorias aplicadas:** rua nova com perspectiva (horizonte/fuga, calçada com meio-fio, faixa de pedestres, postes e fios, árvores, carros, casas com janelas acesas), hora dourada (luz quente à direita, sombras longas), fantasma com brilho ciano + partículas; abertura reescrita nas imagens (amigo diz "Até amanhã!", o outro some; "?"; fantasma acenando sem ser visto); flashbacks sépia dos bilhetes (recreio, banco, coques) em vez de só cartões.
**Não resolvido (honesto):** roteiro do ep.4 não foi reescrito (a voz já foi gerada e restam ~800 créditos); cenas internas (sala, corredor, pátio) continuam menos ricas que a rua; ~metade dos planos ainda é só a Manu; tronco frontal; vi 1 quadro por plano.

---
# Ep.4 v3 — estudantes repetidos
**Causa:** só havia ~11 rostos de figurante (x1–x9, bia, leo) e as salas usavam sempre os mesmos 4. **Correção:** `kit_ce16.js` gera 36 novos estudantes (y1–y36: 10 tons de pele, 10 cores de cabelo, 6 estilos/acessórios — boné, faixa, laço, maria-chiquinha, rabo de cavalo, fones, gorro, coque alto —, olhos/nariz/altura/uniforme diferentes) = **47 rostos**; `CE.extras` escolhe sem repetir no plano e rotaciona entre planos; fileiras da sala e fundo do corredor usam os novos; figurantes também na rua. Folha: `docs/canais/cidade_esquisita/marca/elenco_estudantes_47.png`. Ativo de `?s=c6` em diante (ep.2/3 não alterados).
**Limite:** o estilo de cabelo ainda se reduz a 5 formas-base; olhos grandes são iguais por construção do rig.
