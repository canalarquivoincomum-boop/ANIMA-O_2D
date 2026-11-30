# Estudo profundo dos 14 modelos — como são feitos (medido, quadro a quadro)

Complementa `docs/analise/` (estudo anterior). Aqui o foco é **receita executável**: cortes, câmera, som, estilo, cenário, emoção.
Dados brutos: `dados/V01..V14_cam.json` (planos, câmera), `dados/V01..V14_audio.json` (som), `dados/metricas_profundas.csv`, `dados/LUFFY_v3_*.json` (meu vídeo reprovado, medido com as mesmas ferramentas).
Ferramentas: `ferramentas/video_cortes_camera.py` e `ferramentas/audio_camadas.py`.

## Limites (honestidade)
- Cortes duros e movimento global de câmera (zoom/translação por fluxo óptico) foram **validados visualmente** em tiras de quadros (V01, V09, V05, V12, V13). Os "dissolves" detectados automaticamente são pouco confiáveis (muito falso positivo) — **não usar esse número**.
- "Quase só câmera" = plano em que o resíduo de movimento interno é baixo; é indicador, não verdade absoluta.
- Som: loudness (EBU R128), proporção voz/pausas e transientes são medidos; **não separei a trilha em stems** — nível do leito é aproximado pelos trechos sem voz.
- Alguns modelos trazem marca "AI-generated" (V13) e marcas de TikTok: as artes de vários modelos parecem **ilustrações geradas/compostas e depois animadas só por câmera**. Isso é inferência visual, não confirmação.

## 1. Cortes e ritmo (14 vídeos, 85–170 s)
| Métrica | Mediana dos 14 | Faixa | **Meu Luffy v3** |
|---|---|---|---|
| Planos por minuto | **33** | 16–42 | **53** (rápido demais) |
| Duração mediana do plano | **1,75 s** | 1,23–2,42 | **0,98 s** |
| Percentil 90 do plano | ~3,2 s | 2,5–6,7 | 2,0 s |
| Movimento interno do plano (resíduo) | ~0,2 | 0,13–0,68 | **0,58** (tremor/animação o tempo todo) |

Leitura: os modelos **não cortam freneticamente**: ~1,5–2 s por plano, com poucos planos de 0,4–0,5 s (10% mais curtos) usados como "beat" e poucos de 3–6 s para o momento importante. Meu v3 cortava quase 2× mais e tremia mais — passou sensação de bagunça, não de ritmo.
Tipos de transição observados: **corte seco** (maioria); **whip/borrão horizontal de 1–2 quadros** no início do plano em vídeos de cena de multidão/ação (V07, V08 têm 31–33 whips; V12 e V03 poucos); **blur-in** (plano começa desfocado e "assenta" em ~0,3 s — V09, V12). Dissolve: raro.

## 2. Câmera
- **Todo plano tem câmera viva.** Mediana de **62%** dos planos são **push-in lento**; só 7–28% estáticos (V07 é exceção: 44% estáticos, vídeo mais "comic").
- Taxa do push-in: **~4–6 % de zoom por segundo** (mediana global 4,7 %/s em planos >1 s). Um plano de 2 s cresce ~10%. Nunca >10 %/s (isso vira "zoom nervoso").
- Pull-out ~7% dos planos, quase sempre **revelando** algo (o plano abre depois da fala-chave); pan/tilt ~3%, raro.
- Estrutura típica de um plano: **plano geral/médio para estabelecer → cortar para o detalhe (relógio, mão, tela, objeto)**; ex. V05: parede com relógio pequeno → corte para relógio grande, push-in, legenda "Às seis em ponto".
- Meu v3: câmera 3D com ângulos variados mas zoom de ~6 %/s só em parte dos planos e 47% estáticos + tremor interno: não tinha o "empurra suave constante" que dá cara de produto polido.

## 3. Som (camadas)
- **Loudness**: 9 dos 14 em **−14 LUFS** (norma TikTok/YouTube Shorts); alguns −23/−27 (versões sem masterização) — não imitar. **True peak** ≤ ~0 dBFS (usar limitador em −1).
- **Voz** ocupa ~37–49% do tempo; narração contínua, pausas curtas (0,3–1,5 s) **nos finais de frase** e antes da virada.
- **Voz acima do leito: 9–21 dB (mediana ~15 dB)** nos trechos medidos. O leito é música/ambiência **contínua e discreta**; não há "pancada" competindo com a fala.
- **Transientes fortes (SFX):** ~1,2–2,2 por segundo em média no áudio todo, **mas sem sincronia com os cortes**: nos modelos a proporção de transientes a <0,12 s de um corte é igual à de cortes aleatórios (base). Ou seja, **o som dos modelos não é "estoura a cada corte"**; é voz + leito contínuo + pontuais.
  - Meu v3: 27% dos transientes colados em corte (> base 12%) e 2,2/s: **SFX demais, acoplados aos cortes → soou como trailer barulhento**.
- Tempo (andamento) da trilha ~63–74 BPM na maioria (leito lento, ambiente); V12/V13 ~100–129 BPM (mais "energia").
- Receita de mix: voz −16 a −14 LUFS no topo, leito 15 dB abaixo, SFX poucos (≤1/s média, concentrados nos 2–3 momentos de virada), master −14 LUFS / pico −1 dBFS.

## 4. Estilo de animação (o que o olho vê)
- **A arte é rica e densa, não o movimento.** Cada plano é uma **ilustração plana de acabamento comercial** (contorno escuro grosso uniforme, cores chapadas com 1 sombra suave, olhos grandes com esclera branca e brilho, bochechas rosadas, cenários cheios de detalhes pequenos: quadros na parede, tapete, janela com cortina, bandeirolas, confete). 
- **Animação em si é mínima**: piscar, balanço de 1–3 px, mãos que sobem/descem, boca abrindo, confete caindo, relógio girando; **22–56% dos planos (mediana ~28%) são praticamente só câmera**. O que "anima" é a câmera + o corte + a legenda + o som.
- **Multidão** (V12/V13): dezenas a centenas de figurinhas minúsculas **cada uma com rosto/cor diferente**, repetidas em fileiras, com o protagonista **maior, em foco e mais saturado**; escala hierárquica clara.
- **Paleta por cena** (já medida antes): dia = pastéis quentes (bege/pêssego/azul céu), noite = índigo + janelas amarelas, memória = sépia em moldura arredondada. A cor **diz** o momento.
- **Foco/profundidade** simulados por desfoque (blur-in) em vez de geometria 3D.
- Legenda: palavra-chave em amarelo, branca com contorno, **uma linha curta** na parte inferior, centralizada (não cobre o personagem).
- Meu v3 falhou aqui: **três linguagens misturadas** (rig chibi + câmera 3D de caixas + arte vetorial pontual + bloom) com acabamento inferior ao dos modelos; cenários de geometria crua (placas, caixas), personagens fora do cânone, mãos/objetos "estranhos". Resultado "bizarro" = **inconsistência de estilo + baixa densidade de detalhe + movimento nervoso**.

## 5. Cenário
- Cada cena é um **cenário completo pintado uma vez** (sala, rua, estádio, cozinha) com primeiro plano, plano médio e fundo; a câmera empurra para dentro; **o detalhe do plano seguinte é um recorte ampliado do mesmo cenário** (objeto, relógio, mão) — coerência de continuidade.
- Elementos de **vida ambiente** barata: confete/partículas, luz entrando pela janela, tela da TV piscando, nuvens deslizando.
- Contraste de escala: personagem pequeno no meio de cenário grande para solidão/ameaça; personagem grande no quadro quando fala/sente.

## 6. Emoção e atuação
- Emoção vem de **(a) expressão fixa muito legível** (olhos arregalados, sobrancelhas, boca "o"), **(b) enquadramento** (close no rosto/mão), **(c) velocidade do corte e silêncio** (pausa antes da revelação), **(d) legenda/voz**, não de animação complexa.
- A virada (~60–79% do vídeo) ganha: plano mais longo (2,5–6 s), push-in mais forte, leito some ou muda de timbre e uma pausa de ~0,5–1,5 s.
- Reação do personagem **vem depois** do estímulo (1–3 quadros de atraso) e **vira para a câmera** (olhos para o objeto, depois para o espectador).

## 7. Clipe do Gear 5 (anime real; análise em `docs/projetos/luffy_do_futuro/01_analise_referencia_gear5.md`)
Gramática diferente dos 14 (anime): segura 2–5 s e punctua com cortes de 0,04–0,13 s; silhueta preta/vermelha = ameaça; azul/branco = herói; quadros invertidos no impacto; ângulo baixo para escala. **Isso pede animação de qualidade de estúdio**, que o motor SVG não entrega: não dá para "imitar o anime" com rig chibi + caixas 3D.

## 8. Diagnóstico do Luffy v3 vs. modelos (causa raiz)
1. **Estilo:** 3 linguagens visuais misturadas e acabamento abaixo do padrão → "bizarro". (Modelos: **1 linguagem**, arte rica.)
2. **Ritmo:** 53 planos/min, 0,98 s/plano, tremor interno 0,58 (modelos: 33/min, 1,75 s, 0,2).
3. **Câmera:** sem o push-in contínuo de ~5 %/s; ângulos 3D desnecessários.
4. **Som:** transientes 2,2/s e colados nos cortes → ruído; modelos: leito + voz, poucos hits.
5. **Cânone:** personagens fora do design real (cabelo/roupa/escala) sem referência fiel.
6. **Cenário:** geometria crua em vez de cenário ilustrado completo.

## 9. Receita aplicável (próximas produções)
1. **Escolher UMA linguagem**: ilustração plana rica (como os 14 modelos). Cada cena = 1 cenário completo + elenco já pronto; planos seguintes = recortes/zooms do mesmo cenário.
2. **Meta de ritmo:** 28–36 planos/min; mediana 1,6–2,0 s; 10% de planos curtos (0,4–0,6 s) e 1–3 planos longos (3–6 s) no clímax.
3. **Câmera:** push-in 4–6 %/s em ~65% dos planos; pull-out só para revelar; whip de 2 quadros em 1 a cada ~6 cortes; blur-in no início de cena.
4. **Animação:** deixar o personagem calmo (piscar, respiração 1–3 px, mão pontual). Gastar esforço em expressão legível e enquadramento.
5. **Som:** leito contínuo + voz 15 dB acima; SFX ≤ 1/s média, **só em virada/impacto**, não em todo corte; master −14 LUFS, pico −1 dBFS.
6. **Calibração antes do vídeo todo:** montar 15–20 s e rodar `ferramentas/video_cortes_camera.py` + `audio_camadas.py`; comparar com a tabela da seção 1 e 3; só então renderizar o resto.
7. **Revisão:** folhas de contato de toda a linha do tempo + comparação lado a lado com quadro de referência (mesmo critério do CLAUDE.md).

## 10. Limite técnico a decidir com o usuário (antes de refazer o Luffy)
O padrão visual dos modelos vem de arte ilustrada de alto acabamento. O motor SVG atual consegue o estilo "vetor plano" do Nando, mas **não** reproduz fielmente Luffy/Barba Branca/Akainu/Gear 5 (fan-art de anime) com qualidade de estúdio. Opções: (A) **estilizar o One Piece na mesma linguagem plana dos modelos** (personagens flat com silhueta/cores canônicas, cenários ilustrados completos, câmera push-in) — viável no motor e coerente; (B) gerar as artes com modelo de imagem (≈190 créditos por imagem; créditos do mês insuficientes para as ~100 cenas) ou com ferramenta externa fornecida pelo usuário; (C) usar imagens fornecidas pelo usuário. Recomendação: **A**, com calibração de 20 s antes de produzir o resto.
