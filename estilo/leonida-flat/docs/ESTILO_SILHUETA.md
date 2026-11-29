# Leonida Silhueta — estilo escolhido (v3)

Ativado com `?style=sil`. Decisão do usuário: **silhuetas e motion graphics, sem rostos desenhados.**

## Ideia
Todos os personagens são a mesma silhueta adulta (7,5 cabeças), quase preta, com **luz de contorno colorida** e **dois pontos de luz no lugar dos olhos**. Isso reforça o tema (pessoas idênticas, mundo de simulação) e elimina o ponto fraco do estilo anterior: os rostos de desenho.

## Peças
- `engine/fig.js` — figura adulta própria (ombros, torso, braços e pernas com IK, cabelo/boné por personagem, caminhada, sentado). Reaproveita as poses do rig antigo remapeadas.
- `engine/fx.js` — `sil` (filtro quase-preto com separação de planos + luz de contorno por cor), `glints` (olhos como luz: aberto, apertado, arregalado, olhando para um alvo), dissolve em pixels, eco ciano, grade, poeira, raios de luz.
- `engine/noir.js` — letterbox, legenda na barra, cenário **sem contorno** com cor mais escura (`G.silSet`), títulos com divisão RGB, créditos de local/data, carimbos.
- `engine/grade.js` — looks por fase (`tint` e cor da luz de contorno). No estilo silhueta o look fica **atrás** das figuras para o preto delas não ser lavado.

## Regras
1. Rosto nunca aparece; emoção = olhos (luz), postura e câmera.
2. Cada personagem tem uma cor de luz de contorno: Elias âmbar, Raul ciano, jogador branco, repetidos ciano com eco.
3. Efeito de simulação só quando o roteiro pede (1 por cena).
4. Legenda na barra inferior; ação acima dela.

## Limites desta versão
- Cenários ainda são os vetores coloridos dos estilos anteriores, só mais escuros; casas e Vice City seguem claros/alegres demais.
- A pose sentada ainda mostra braços "de mão na cintura" em alguns planos.
- Silhuetas femininas e de idosos ainda são variações simples da mesma base.
