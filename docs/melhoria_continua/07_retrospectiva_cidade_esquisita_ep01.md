# Retrospectiva — Cidade Esquisita ep.1 "Piada Ruim" (104,9 s)

**Entrega:** `producao/cidade_esquisita/ep01/cidade_esquisita_ep01_piada_ruim_1080x1920.mp4` (1080×1920, 30 fps, −14,1 LUFS, pico −1,4 dBFS). Narração Lax (1 geração, 1.675 créditos) + risada do vô (voz Lecio, 1 geração, 61 créditos).

## Medido (mesmas ferramentas do estudo dos 14 modelos)
| Métrica | Alvo (modelos) | Ep.1 | Leitura |
|---|---|---|---|
| Planos/min | 28–36 (mediana 33) | 42 (detector conta whips/sépia como cortes; roteiro tem 55 planos = 31/min) | OK; detector superestima |
| Mediana de plano | 1,6–2,0 s | 1,58 s (detector) / ~1,9 s (storyboard) | OK |
| Push-in | ≈ 5 %/s | 5,0 %/s, 55 de 74 planos | OK |
| Movimento interno | 0,13–0,68 (mediana ~0,2) | 0,09 | **Abaixo**: personagens muito calmos |
| Voz − leito | 9,5–21 dB (mediana ~15) | 11,7 dB | No limite inferior; grilos de fundo contínuos |
| Loudness / pico | −14 LUFS / ≤ −1 | −14,1 / −1,4 | OK |
| `qa_video.py` | 0 falhas | 0 falhas, 0 avisos | OK |

## O que foi bem [OBS]
- Linguagem visual única, elenco original e legível; folha de contato de TODA a linha do tempo inspecionada (2 folhas, 70 quadros) sem escala errada, texto espelhado ou legenda cobrindo rosto.
- Plantios pagos: sorriso antes do final (vô), caderninho aberto na mesa → 712 risquinhos "Nico riu de mentira"; ponto mais baixo em plano longo de 4,2 s.

## O que ainda está fraco (honesto)
1. **Animação interna baixa (0,09)**: figurantes parados; faltam gestos nas cenas de grupo (praça, escola).
2. **Saída dos grilos (99,8–102,6)**: efeito pouco espetacular — o enxame some mais do que "sai" pela janela.
3. **Voz do vô**: a risada vem de TTS (v4); **não ouvi o áudio** (só medi o envelope: rajadas de "ha"). Precisa de escuta humana.
4. **Narrador adulto (Lax) para um menino de 10 anos** — igual aos modelos, mas pode soar estranho.
5. Não foi possível rodar `checar_planos.js` nem `regressao_visual.py` (específicos do Nando).

## Próximos itens do backlog (1–3 no ep.2)
- Biblioteca de micro-gestos para grupos (inclinar cabeça, riso, passo) → subir movimento interno para ~0,2.
- Efeito "enxame que flui" (partículas com campo de velocidade) para as saídas de grilos.
- Mix: reduzir campo de grilos contínuo em pausas para voz − leito ≥ 13 dB.

---
# v2 (após a crítica do usuário) — o que mudou e o que foi medido
**Entrega:** `producao/cidade_esquisita/ep01/cidade_esquisita_ep01_piada_ruim_v2_1080x1920.mp4` (a v1 foi removida do repositório; está no histórico git).

| Métrica | Modelos | v1 | v2 |
|---|---|---|---|
| Movimento interno (resíduo) | ~0,2 (0,13–0,68) | 0,088 | **0,196** |
| Pull-outs / tilts de revelação | presentes | 1 | **8** |
| Planos/min (detector) | 28–42 | 42 | 38 (64 planos no storyboard) |
| Mediana de plano | 1,2–2,4 s | 1,58 s | 1,6 s |
| Voz − leito | 9,5–21 dB | 11,7 | 11,8 (inalterado) |
| `qa_video.py` | 0 falhas | 0 | 0 |

**Mudanças:** grilos agora vivem em superfícies (chão, tapete, mesa, peitoril, prateleira, telhado) com salto balístico, sombra e *squash*; saída em cadeia chão → banco → peitoril → janela. Câmera em 2 camadas (paralaxe) com tremor, tilt e rotação lenta. Fundo mutado × personagem saturado + foco atrás do personagem + raios de luz na sala. Gestos de fala, entradas/saídas, sequência de expressões, lip-sync, multidão que se encolhe ao receber os grilos; inserts curtos (cartas, olho, grilos em macro).

**Ainda fraco (honesto):** (1) voz − leito continua ~11,8 dB (grilos de fundo); (2) risada do vô é TTS e não foi ouvida por mim; (3) o enxame que sai pela janela ainda forma um fluxo vertical junto à parede (aceitável, mas não "bonito"); (4) rig com mãos de luva limita gestos finos; (5) a eficácia para retenção/viralização **não** é medível aqui.
