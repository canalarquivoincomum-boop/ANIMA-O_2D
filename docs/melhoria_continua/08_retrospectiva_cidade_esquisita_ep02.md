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
