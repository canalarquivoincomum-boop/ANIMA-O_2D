# Retrospectiva — Número Errado ep.2 "O Chá de Domingo" e ep.3 "O Café Ruim"

**O que vi:** folhas de contato de toda a timeline de cada episódio (antes e depois das correções), quadros críticos em resolução cheia, `checar_planos.js`, `checar_roteiro.py`, QA do MP4.
**O que NÃO verifiquei:** não ouvi nada. A voz desta rodada é **provisória** (Piper, offline, gratuita) porque o saldo ElevenLabs ficou em ≈ 42 créditos (reinicia em ≈ 15/12). Também não vi o vídeo em reprodução contínua nem no YouTube.

## Notas honestas (0–10)
| Dimensão | ep.2 | ep.3 | Por quê |
|---|---|---|---|
| Roteiro | 8,5 | 8 | Ep.2: a mentira (chá/chuva) contradita pela janela; palavra-código; "Era eu." Ep.3: a frase que acorda é a do título. Risco: ep.2 toca tema sensível — mantido sem violência e com 180/190 |
| Animação | 7,5 | 7,5 | Mais planos e mais atuação que o ep.1; mão que toca a tela agora legível. Fracos: a cabine do ônibus tem braço rígido; paciente só funciona de frente |
| Fluidez | 7 | 7 | 31/29 planos em 71 s (ep.1: ~24). Ainda pouco movimento de corpo fora dos push-ins |
| Emoção | 8 | 7,5 | Close do sorriso tenso, monitor acelerando. Sem voz humana de verdade não dá para medir o peso real |
| Áudio | ? | ? | Estrutura pronta (trilha, sidechain, sinos, bipe sincronizado ao bpm), **mas a voz é provisória e eu não ouvi** |

## Backlog aplicado (1–3 por episódio)
1. Leitura/digitação quebrada em planos curtos (#1) — ok nos dois.
2. Mão que toca a tela (`NE.tap`, #2) — ok; falta variar o dedo (só polegar).
3. Microatuação por plano (#3) — expressões por trilha + olhar + lágrima; ainda falta biblioteca reutilizável.
4. **Novo:** áudio de cena longo (I1, 12,7 s) em 6 planos com função (cozinha → rosto → relógio 08:00 → cartão do hospital → xícara → rosto).

## Causas raiz do que deu errado (ver `01_registro_de_bugs.md` #25–27)
- Rotacionar o rig inteiro para "deitar" o paciente deforma o rosto → usar um plano de rosto próprio.
- Objetos no canto do cenário somem no zoom → testar sempre as bordas da folha de contato.
- Texto desenhado dentro do grupo com zoom foge do quadro → colocar texto de UI fora do `K.ptr`.

## Para o próximo episódio (itens do backlog a aplicar)
- Gerar a **voz final ElevenLabs** (≈ 1.000 créditos por episódio; exige realinhar + rerenderizar porque os tempos mudam). Só depois de renovar o saldo.
- Medir retenção real dos 3 episódios e escolher o formato do ep.4 pelos dados.
- Criar banco de microatuações reutilizáveis (backlog #3 → biblioteca).
