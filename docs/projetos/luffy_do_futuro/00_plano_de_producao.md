# Luffy do Futuro — plano de produção (fanfic de One Piece, vídeo longo ≈ 10–11 min)

Roteiro do usuário: [`roteiro.txt`](roteiro.txt) · 212 linhas · 1.487 palavras · 9.218 caracteres. **Obra derivada** de One Piece (Eiichiro Oda / Shueisha / Toei): os personagens são desenhos próprios no estilo chibi do motor, não cópias de quadros oficiais. Monetizar no YouTube pode gerar reivindicação de direitos autorais (risco a decidir pelo usuário).

## Voz (ElevenLabs, modelo `eleven_v4`)
- Narrador único para tudo (as falas dos personagens estão no texto como linhas curtas).
- **Estimativa feita (sem gerar nada):** 9.218 créditos para 1 geração com o texto inteiro. Saldo hoje: 0 de 10.000 usados (plano gratuito) → sobram 782 créditos. **Não dá para repetir nenhuma geração** neste mês.
- Por isso a voz só é gerada depois que o usuário escolher a voz entre as amostras (`amostras/` fora do git) e aprovar o estilo.
- Candidatas (prévias grátis): Otto (anime, épico), Wesley (documentário, grave), Luciano (contador de histórias, caloroso).

## Capítulos (tempos estimados; serão reais após a voz)
| # | Capítulo | Linhas do roteiro | ≈ Tempo | Cenário | Imagem-chave |
|---|---|---|---|---|---|
| 1 | Gancho | 1–10 | 0:00–0:45 | Marineford | O punho de Akainu segurado pela mão de cabelo branco; dois Luffys |
| 2 | A Akuma no Mi | 11–23 | 0:45–1:40 | Sunny (convés) | Fruta, regras (10 min / realidade independente), Nami, Robin, Luffy some |
| 3 | Chegada | 24–52 | 1:40–3:10 | Marineford | Plataforma, Haki do Rei, Sengoku, os dois Luffys, Mihawk, Doflamingo, Garp |
| 4 | Nika × Akainu | 53–75 | 3:10–4:30 | Marineford | Tambores, cabelo branco (Gear 5), impacto, fuga dos dois |
| 5 | Reencontro | 76–105 | 4:30–6:15 | Praça | O abraço, "Não volta, Ace", "Sou eu, seu idiota", Akainu ataca |
| 6 | O cerco | 106–128 | 6:15–7:15 | Marineford | Kizaru, Aokiji, Barba Negra, 4 minutos, a cicatriz do peito |
| 7 | Garp | 129–158 | 7:15–8:30 | Praça | Gear 5 acaba, Garp bloqueia Akainu, "O Ace morreu", casaco no chão |
| 8 | Despedida | 159–193 | 8:30–10:15 | Navio | Luffy some, histórias dos amigos, Sabo, "Eu nunca precisei…" |
| 9 | Epílogo | 194–212 | 10:15–11:15 | Sunny → outra realidade | "Consegui", Ace navegando, os três irmãos, "Ele mesmo." |

## Estado
- [x] Elenco 1ª versão: `elenco_v1.jpg` (`producao/engine/kit_op.js`, ganchos novos em `ch.js`: `torsoFn/hatFn/faceFn/backFn/bareArms`; regressão visual dos episódios antigos preservada).
- [x] Cenário Marineford e efeitos (aura Gear 5, magma): `quadros_chave_v1.jpg` (`OP.mf`, `OP.aura5`, `OP.magma`).
- [ ] Aprovação do usuário: estilo + voz.
- [ ] Gerar voz (1 geração) → alinhar palavras → `data_s6.js`.
- [ ] Storyboard por capítulo → animação (um capítulo por vez: contact sheets, checar_planos, regressão) → mixagem → QA.

## Pontos fracos conhecidos do estilo (declarados antes da aprovação)
- Poses de braço ainda simples; o abraço e o clash de punhos precisam de mais acabamento.
- Efeitos (Gear 5, magma) são formas vetoriais simples, sem a energia do original.
- Muitos personagens em cena aberta (Marineford) serão silhuetas/cameos, não atuação completa.

## Atualização — câmera 3D, proporções de anime e teaser (22,7 s, sem voz)
- **Câmera 2.5D** (`producao/engine/cine3d.js`): projeção em perspectiva de um mundo em metros, personagens como billboards; permite dolly, órbita, contra-plongée, rolagem (dutch), tremor, paralaxe real. Efeitos: linhas de velocidade, anéis de impacto, flash, vinheta, grade de cor.
- **Marineford 3D** (`marineford3d.js`): praça com grade em perspectiva, muralha do QG, paredes de gelo, palco da execução com Ace, navios, multidão em fileiras, fogueiras, brasas, névoa no horizonte.
- **Rig** (`ch.js`, ganchos opcionais, episódios antigos intactos pela regressão visual): `legExt` (pernas mais longas), `headS` (cabeça menor), `eyeK/irisK` (olhos), `torsoFn/hatFn/faceFn/backFn`, `bareArms`.
- **Som** (`producao/eleven/sfx_cine.py`, tudo sintetizado): impacto com reverb, riser, taiko, batimento, fogo, vento, coro. Teaser: `producao/luffy_futuro/teaser/teaser_luffy_do_futuro_1080x1920.mp4`.
- **Limites honestos:** o rig continua sendo 2D vetorial (não é a qualidade do anime da Toei); os personagens ainda têm cara cartunesca e poses simples; o chão e os prédios são caixas. A melhoria vem da câmera, do ritmo, da luz e do som.

## Teaser v2 (29,2 s) — revisão pedida pelo usuário
- **Gancho:** Luffy de costas no campo de batalha (contra-plongée) → corte para o rosto → **a risada clássica** ("Shishishishi!", ElevenLabs, voz "Zel – Hero Anime", 1 geração, 24 créditos) com a boca sincronizada ao envelope do áudio, ombros balançando, linhas de velocidade nos picos.
- **Gear 5 sem chapéu:** cabelo-nuvem branco volumoso, cachecol de nuvem, chapéu pendurado nas costas; tambores e anéis de aura.
- **Atuação:** `G.ACT` (poses/expressões por chaves); 12 expressões novas (risada, raiva, fúria, dentes cerrados, determinado, convencido, choro, marejado, espanto, alívio, grito). Lágrimas, Garp/Ace chorando, jovem Luffy caído.
- **Ambiente:** praça de ladrilhos, QG escalonado com arcos, picos de gelo, palco alto, navios com velas, multidão com armas, fogueiras animadas, raios de sol, névoa.
- **Áudio equilibrado:** a risada/voz fica sempre por cima (compressão lateral da trilha), efeitos entre −17 e −22 dB de média por trecho, pico −1,5 dBFS.
- **Saldo ElevenLabs:** 24 créditos usados; sobram ≈ 9.976 → ainda cabe o roteiro inteiro (9.218) com 758 de folga.

## Parte 1 horizontal (16:9, 1920×1080, 43,5 s, sem legendas) — revisão do usuário
- **Formato:** `producao/engine/main_h.html` (viewBox 1024×576, sem legendas; só o título final tem texto). Plano a plano em `p1.js`; tempos da narração em `data_p1.js` (Whisper). `C3.view(w,h)` torna a câmera 3D independente do formato.
- **Gancho:** preto → brilho vermelho → **extremo close do sorriso do Gear 5** (boca grande com dentes e língua, mão sobre os olhos) com a risada (ElevenLabs, voz Zel) e recuo de câmera → Gear 5 inteiro em contra-plongée (aura, nuvens) → corte seco para Marineford. Referência de design: o vídeo/imagem enviados (cabelo-nuvem branco, casaco branco com gola de pelúcia, faixa roxa, calça branca com punhos de pelúcia, mão cobrindo os olhos).
- **Escala real** (`G.OP.H`): Barba Branca 6,66 m, Barba Negra 3,44 m, Akainu 3,06 m, Kizaru 3,02 m, Garp 2,85 m, Luffy 1,74 m etc.
- **Voz:** narração com "Otto – Intimidating and Aggressive" (1 geração, 569 créditos, linhas 1–10). Saldo restante ≈ 9.407; as linhas 11–212 custam 8.649 → sobram ≈ 758.
- **Áudio:** narração/risada por cima; trilha e efeitos abaixam sob a voz (compressão lateral); −13,7 LUFS, pico −1,7 dBFS. (O `qa_video.py` marca "falha" de resolução porque espera vertical; este vídeo é horizontal de propósito.)

### Avaliação — melhorias que ainda faltam (prioridade)
1. **Rig mais "anime":** rostos ainda cartunescos; faltam bocas/olhos específicos por personagem (Akainu e Garp parecem "bonecos"), narizes, sobrancelhas grossas, linhas de expressão, sombreamento de cel.
2. **Poses dinâmicas:** só há pose em pé/braços; faltam socos, chutes, corridas, saltos, golpes com extensão de borracha (Gear 5), troca de peso. Biblioteca de poses de combate.
3. **Efeitos de anime:** ondas de choque, rachaduras no chão, poeira, cortes de velocidade, quadros de impacto em preto e branco, "frames de sol" do Gear 5.
4. **Cenário:** QG e gelo ainda são caixas/pirâmides; falta textura de pedra, mar e navios com mais detalhe (Moby Dick), céu pintado.
5. **Câmera:** hoje cada plano tem uma curva; falta corte por ritmo da trilha, planos de reação rápidos e "whip pans".
6. **Pipeline:** 1 cena = 1 função manual; automatizar o storyboard em JSON e re-renderizar só os planos alterados.
7. **Áudio:** música própria mais melódica (hoje é coro/pad), foley de passos/tecidos, ambiente de batalha.
