# Ep. 1 — Regra nº 1: "Piada Ruim"
Texto: `ep01_texto_para_gravacao.txt` (318 palavras ≈ 108 s; lint 0 erros). Narrador: **Nico, 10 anos** (cabelo ruivo cacheado, camiseta amarela, tênis gasto). Avô: **vô Zeca, 80** (careca, bigode, suspensório, caderninho no bolso). **Herda do cânone:** primeiro episódio — apresenta a cidade e a regra nº 1.

## Estrutura (molde dos 14)
Regra (gancho) → 3 gags (prefeito/cartola, palhaço/Roberto, grilos) → Nico + vô (ferida: a casa é evitada) → "Até que o vô fez oitenta anos" (ninguém vem) → 3 tentativas (100 piadas da internet = +40 grilos; risada paga não vale; plateia gravada: grilo senta no rádio) → ponto mais baixo (bolo, duas cadeiras, 3.000 grilos) → **virada** (caderninho: 712 risquinhos "Nico riu de mentira") → **ação** (Nico: "vô, essa piada é horrível") → final ("o melhor silêncio").

## Plantar e pagar
| Plantio | Pagamento | Novo sentido |
|---|---|---|
| Vô **sorri antes do final** e fica me olhando (0:30) | Virada: ele sabia que a risada era falsa | ele não esperava a graça, esperava o neto |
| **Caderninho** aberto na mesa (0:33, 1 s, desfocado) | 1:25 close do caderninho: 712 risquinhos | contou 712 tardes de visita |
| **A mesma piada** do pão todo dia | 1:35 o Nico diz que é horrível | a piada ruim era só o motivo |
| "Risada paga não vale" (0:58) | A risada que solta os grilos é a verdadeira (do vô, de si mesmo) | |
| Palhaço **Roberto** (0:12) | Roberto sai voando junto dos outros no final (cameo) | |

## Plano a plano (≈ 55 planos)
1. 0:00–0:06 close do prefeito de cartola com grilos pulando (gag); regra na voz. Whip → praça.
2. 0:06–0:18 gags: prefeito com 200 grilos na cartola; palhaço com o grilo Roberto (gordo, de chapeuzinho); casas vizinhas com um grilo na porta (cada piada ruim).
3. 0:18–0:34 Nico chega na casa do vô: fachada coberta de grilos no telhado (3.000, pequenos pontos animados); interior; vô conta a piada; Nico ri (close da risada falsa: olhos fechados com um olho aberto); vô sorri antes do final.
4. 0:34–0:50 "Até que…": convites na rua, cada vizinho com desculpa (gag de 1,3 s cada); fachada com grilos.
5. 0:50–1:10 3 tentativas (mesmo enquadramento do vô, mudança mínima): internet (computador + vizinhos), dinheiro na escola (moedas), rádio (grilo senta).
6. 1:10–1:18 **ponto mais baixo (plano longo 4 s, sem música):** mesa com bolo, duas cadeiras, grilos.
7. 1:18–1:30 **virada:** vô conta a do pão; Nico "ha ha ha"; **close do caderninho** (712 risquinhos).
8. 1:30–1:42 **ação:** Nico sentado na frente do vô, "vô, essa piada é horrível"; silêncio de 0,5 s; vô ri (3 s de risada, mão na barriga).
9. 1:42–1:50 grilos saem pela janela como nuvem; casa em silêncio; vizinhos no portão (um a um); final longo 3 s.

## Som
Leito leve com **grilos como instrumento**: cada piada ruim = 1 "cri-cri"; **silêncio total** no ponto mais baixo; risada real do vô = clímax sonoro; depois **silêncio completo** 1,5 s (o final). SFX ≤ 1/s; −14 LUFS; pico −1 dBFS.

## Produção
1. `estimate_only` da voz (~1.900 caracteres) → 1 geração → Whisper.
2. Elenco (Nico, vô Zeca, palhaço, prefeito, dona Marta, padeiro, grilo Roberto), cenários (casa do vô, praça, sala) → aprovar quadros-chave.
3. Montar 20 s (tentativas) e medir contra os alvos.
4. Render completo, folhas de contato de toda a linha do tempo, `checar_roteiro.py`, `qa_video.py`, revisão quadro a quadro.
