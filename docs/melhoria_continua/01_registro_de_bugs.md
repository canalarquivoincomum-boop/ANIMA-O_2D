# Registro de bugs: sintoma → causa raiz → correção → prevenção

| # | Sintoma | Causa raiz | Correção | Prevenção (ferramenta/regra) |
|---|---|---|---|---|
| 1 | Gigantes e miniaturas, carro minúsculo, perspectiva errada | Escala "no olho" | Bíblia de escala (`world.js`, 1 m = 210 un.) | `01_biblia_visual §4`; checar proporção em folha de contato |
| 2 | Cena parada / "slideshow" (31% quadros parados) | Câmera fazendo todo o movimento | Overshoot, antecipação, vida de cenário, push-in em todo plano | Métrica de câmera congelada; `qa_video.py`; regra "todo plano tem movimento" |
| 3 | Personagem sentado "bugado" (cabeça sobre tronco achatado) | Tronco não descia com `hipDrop`; sem pescoço | Tronco acompanha `hipDrop`, pescoço | `01_biblia_visual §5.2` |
| 4 | Braço "atrás da cabeça" (relógio da vovó) | Cabeça é desenhada por cima dos braços | Regra: **mão nunca acima do queixo** | `§5.1`; checklist |
| 5 | Moto/capacete/ lote "difíceis de entender" | Peças montadas sem referência de escala/perspectiva | `rider.js`, `lot4.js` refeitos em perspectiva de 1 ponto | Reutilizar o motor |
| 6 | Legenda cobrindo o telefone no zoom | Zoom do plano passa de y≈800 | Phone reposicionado; ação acima de y≈760 | `§3`; conferir cada insert com zoom |
| 7 | Faixa preta/vazia nas bordas ao dar push-in | Centro da câmera fora da área coberta | `KIT.ptr` clampa o centro | Teste em folha de contato |
| 8 | Texto espelhado "ZAP" na foto | Moto invertida com `scale(-1,1)` | Moto sem inverter | `§5.6` |
| 9 | Capacete flutuando acima da prateleira | Base do objeto ≠ linha da superfície | Base na linha da prateleira | `§5.5` |
| 10 | Texto estourando o cartão ("CAMPAINHA.") | Fonte fixa sem medir | Fonte menor/medida | Conferir largura de cada texto novo |
| 11 | "23:471994" sobreposto | Dois textos na mesma linha | Duas linhas | Revisão de inserts |
| 12 | Campainha/cartaz **reveladas antes** de o Nando perceber | Cenário completo desde o 1º plano da porta | Opções `sign:false`, `bell:'none'` até a revelação | Regra "revelar só depois de perceber" |
| 13 | Anéis de destaque adiantados em relação à fala | `wordAt(id,k)` com índice errado (0-based inclui palavras pequenas) | Índices corrigidos | **`checar_planos.js`** detecta k fora da frase; contar palavras |
| 14 | `wordAt('A9', 9)` em frase de 9 palavras (Número Errado) | Off-by-one | Índice 8 | `checar_planos.js` (achado automático, ep.3) |
| 15 | Câmera não chegava à janela do 82 | Cálculo do centro vertical ignorou o `SHIFT` | cy ajustado | Conferir plano final em quadro |
| 16 | Dia da semana incoerente (app "sexta", roteiro "quinta/sexta") | Texto de UI fixo (`UI.lock`) diferente do roteiro | UI e calendário corrigidos; canon registra datas | `checar_roteiro.py` avisa dias da semana; canon |
| 17 | Tempos de frase errados com `[long pause]` | Whisper erra pausas longas | `snap.py` (silêncio real) + correção manual | `04 §3`: conferir frases com pausa |
| 18 | Personagem de pé **na frente** da mesa (Número Errado) | Ordem de camadas: mesa desenhada antes do personagem | `NE.kitchen` em `back`/`front` | `§5`: personagem atrás da mesa → mesa por cima |
| 19 | Cadeira vazia cortava o seu Raimundo no enquadramento | Centro do `KIT.pz` no lado errado | Centro (300,640) | Folha de contato |
| 20 | Texto do cartão final aparecia tarde | Atrasos de fade calculados para vídeo mais longo | Fades antecipados, cartão mais longo | Conferir último segundo |
| 21 | Rosto "dois círculos" na troca para `happy` | Mistura de expressão com olho aberto e "arco" | Troca direta | `§5.8` |
| 22 | Créditos de voz insuficientes | Saldo free tier limitado | Texto enxuto + info na tela + `estimate_only` | `CLAUDE.md` ElevenLabs; estimar antes |
| 23 | `import fonte_roteiros` escrevia arquivos no diretório atual | Código no escopo do módulo | Rodar de `roteiros/` | `04 §Armadilhas` |
| 24 | Push de tag/ramo recusado ("hung up") | Proxy bloqueia refs extras; quedas de rede | Tentar de novo com espera; usar commit-baseline | Laço de retry nos comandos |
| 25 | Cabeça do paciente (bodyless girada −82°) em close parecia uma bola com orelha | Rotacionar o rig inteiro deforma a leitura do rosto | Close do rosto **deitado levemente (−10°)** sobre travesseiro; plano aberto só como contexto | Contact sheet do ep.3; `kit_ne2 NE.bed` só em plano aberto |
| 26 | Despertador cortado na borda esquerda durante o zoom (ep.2) | Objeto de cenário colado à borda + `K.pz` centrado à direita | Centro do zoom em x≈244 e zoom ≤ 1,18 nos planos do quarto; sem número quando o zoom passa disso | Olhar as bordas da folha de contato |
| 27 | Etiqueta de endereço/apto. sumia na janela (ep.2) | Texto desenhado **dentro** do grupo com zoom (`K.ptr`) e índices de palavra errados | Texto fora do zoom + índices conferidos na lista `WORDS` | `checar_planos.js` + conferir `WORDS` ao indexar |
| 27b | Hora das 8h desenhada como 7h (ep.3) | Ponteiros em ângulos improvisados | Hora a 240° e minuto a 0° | Conferir o relógio contra o texto |
| 27c | Telefone solto em fundo vazio no plano da enfermeira | Peça decorativa sem personagem | Plano é um zoom do mesmo cenário (enfermeira / mão com o celular) | "Todo plano mostra o que a fala diz" |

| 28 | Elenco novo não aparecia na página de teste (Cidade Esquisita) | `drawChar` devolve objeto `{svg, J}`; concatenei o objeto como string | Usar `.svg` | Helper `CE.P` já devolve string |
| 29 | `main_s.html` deixa tudo azulado/escuro (grade de noite do Nando) e o canal novo é de dia | Grade e vinheta fixos no HTML | Criado `main_ce.html` com grade quente e leve | Uma página por canal |
| 30 | `librosa` `onset_detect` → *segmentation fault* (numba, `peak_pick`) | Incompatibilidade de ambiente | `scipy.signal.find_peaks` + tempo por autocorrelação | `docs/analise/estudo_profundo/ferramentas/audio_camadas.py` não usa numba |
| 31 | Zoom de plano usava duração digitada à mão (errava a taxa de push-in) | `PZ(..., d)` com literais | `G.__D` = duração real do plano, taxa fixa ≈ 5%/s | Lint por medição (`video_cortes_camera.py`) |
| 32 | Personagens muito grandes e olhando para baixo em quase todos os planos (1ª folha de contato) | `look` apontava para pontos do chão; escala 1,9–3,4 em planos abertos | Olhar para a câmera por padrão (`CE.P`), escala 1,3–1,5 em planos abertos, grande só nos closes | Folha de contato com checagem de escala |

| 33 | Butterfly/enxame cobrindo rostos | Efeitos desenhados na frente do personagem | Marcadores `<!--B-->`: enxames contínuos vão para a camada de fundo; só rajadas ficam na frente | `SC()` do `sc2.js` |
| 34 | Personagens olhando para baixo em quase todos os planos | `look` apontava para pontos do chão | Olhar para a câmera por padrão (`head center`) | `CE.P` |
| 35 | "Sentado em nada" | Pose `sit` sem móvel alinhado | `CE.cadeira2`/`carteira`/`banco2`/`vaso` + `SEAT()` (quadril = y − 42·s) | planos de sala/pátio |
| 36 | Voz TTS 136,8 s > 120 s | Voz lenta (2,5 palavras/s) | `atempo=1,2` + `silenceremove` → 113,9 s | `ep02/ep02_voz.wav` |

| 37 | **Animação "tremida / baixo fps" em TODOS os vídeos** | `f()` em `lib.js` arredondava para 0,01; o `scale()` da câmera (zoom lento ≈ 0,0017/quadro) só mudava a cada ~6 quadros → degraus de 1% (≈ 10–20 px nas bordas) | `f()` com 4 casas decimais; medido: MAD entre quadros passou de picos de 10,7 a cada 6–7 quadros para curva suave 1,25→2,16 sem saltos | teste `jtest` (resíduo temporal entre quadros): spikes ≥ 3× a média = bug |

## Padrões que se repetem (o que estudar)
- **Camadas/ordem** (#18, #6, #7): sempre desenhar fundo → personagem → móvel da frente → luz.
- **Tempo × palavra** (#13, #14, #17): a fonte da verdade é a lista `WORDS`; automatizar a conferência.
- **Estado do mundo** (#12, #16): o que o personagem sabe/viu deve guiar o que a imagem mostra, e datas devem vir do cânone.
- **Texto em cena** (#8, #10, #11, #20): todo texto novo precisa de checagem de largura, sobreposição e sentido.

### #38 — Legenda em y fixo cobrindo mãos/ação (Cidade Esquisita ep.2)
Causa: y=850 para todos os planos. Correção: `cap_bands.py` + `capy_c4.js`. Prevenção: rodar `cap_bands.py` após qualquer mudança de cena/gesto.
### #39 — Mesma pose de braço em todos os personagens
Causa: pose `stand` única; braços desenhados atrás da cabeça. Correção: `kit_ce11.js` (gestos por emoção) e `fgL/fgR` em `ch.js`.
