# Retrospectiva — Número Errado ep.1 "O Áudio de Domingo"

**O que vi:** folhas de contato de toda a timeline + quadros críticos; QA do vídeo; `checar_planos.js`. **O que não pude verificar:** ouvir as vozes e ver o vídeo no YouTube.

## Notas honestas (0–10)
| Dimensão | Nota | Por quê |
|---|---|---|
| Roteiro | 8 | Gancho com número e ritual, plantios pagos, final por escolha, ritmo enxuto. Frágil: a revelação "número era da filha" poderia ser mais surpreendente |
| Animação | 6,5 | Telas de chat legíveis e consistentes; bons close-ups (Lia, Raimundo). Fracos: planos longos de digitação, braço do "play", encaminhamento (S19) esparso |
| Fluidez/movimento | 6 | Push-in em todo plano, mas pouca animação de personagem (poses quase estáticas) |
| Emoção | 7 | Cozinha e dois pratos funcionam; falta um respiro visual entre N11 e a resposta |
| Áudio | ? | Estrutura boa (filtro de celular, trilha, efeitos). **Não ouvi**, então não avalio |
| Bugs | 7 | Camada da mesa e enquadramento corrigidos; off-by-one `wordAt` achado só depois (agora automático) |

## Causas raiz
1. Telas de leitura (digitação) dominam 3 planos: faltou "segundo evento" visual em cada um (ex.: corte para o rosto da Lia lendo).
2. Poucas poses de personagem: o rig serve, mas só usei 2–3 poses por cena.
3. `wordAt` sem validação: agora há lint.

## Melhorias aplicadas nesta rodada
- `checar_planos.js` (lint dinâmico), regressão visual com o ep.3, correção do `wordAt`.

## Melhorias adiadas (ver backlog)
Quebrar planos de digitação; braço/mão do toque; encaminhamento com mais impacto; segunda voz com mais fragilidade.
