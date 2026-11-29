# Melhoria contínua (regra permanente)

Pedido do usuário: **sempre buscar melhorar roteiro, animação e bugs, estudando e entendendo cada um.** Isto vale para os dois canais (Nando e Número Errado).

## O ciclo (a cada episódio e a cada bug)
1. **Medir** o que saiu: QA do vídeo, `checar_planos.js`, regressão visual, folhas de contato, e a leitura honesta do roteiro.
2. **Entender a CAUSA RAIZ** (não só o sintoma): por que o erro aconteceu e por que não foi pego antes?
3. **Corrigir na raiz** (no motor, no kit ou na regra), não só no quadro.
4. **Prevenir**: transformar a lição em **ferramenta** (lint/teste) ou **regra escrita** (bíblia/checklist).
5. **Registrar** em `01_registro_de_bugs.md` (bug) e `02_diario_de_aprendizado.md` (lição), e fechar o episódio com a retrospectiva (`05_modelo_de_retrospectiva.md`).
6. **Escolher 1–3 melhorias** do `04_backlog_de_melhorias.md` para o episódio seguinte (e aplicar de fato).

## Obrigatório ao fim de TODO episódio
- [ ] `node producao/tools/checar_planos.js N` sem ERRO (e avisos entendidos)
- [ ] `python3 producao/tools/regressao_visual.py` ok (ou mudança de estilo aprovada e referências regeneradas)
- [ ] Retrospectiva escrita (o que funcionou, o que falhou, nota honesta, causa raiz, melhorias aplicadas e adiadas)
- [ ] Registro de bugs e diário atualizados
- [ ] 1+ melhoria do backlog **aplicada** no episódio seguinte

## Como "estudar" (fontes de aprendizado)
- **Os próprios vídeos:** folhas de contato a cada 1–1,7 s, quadros críticos em tela cheia, métrica de quadros parados (`--q nocam=1&nocap=1`), `qa_video.py`.
- **Os dados de retenção do YouTube Studio** (quando existirem): onde o público sai, % que viu, quem reassiste → ajustar gancho, ritmo e final. Hipótese não é prova.
- **As referências** em `docs/analise/` (14 vídeos): voltar a elas para comparar ritmo, ganchos, movimento.
- **Feedback do usuário:** cada crítica vira regra (ex.: "gigantes", "cena parada", "legenda cobrindo").

## Honestidade
Notas e retrospectivas descrevem o que **foi visto**; não declarar "perfeito" sem ter conferido. Quando não der para verificar (ex.: ouvir a voz, ver no YouTube), dizer.
