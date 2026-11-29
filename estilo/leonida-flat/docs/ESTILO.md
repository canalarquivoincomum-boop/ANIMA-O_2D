# Leonida Flat — bíblia visual

Estilo 2D para histórias de "mundo suspeito/simulação". Nasceu do estilo do canal (cabeçudos, contorno azul-marinho, paleta pastel, grão leve) e foi evoluído para o roteiro do Elias: **o visual muda conforme o personagem entende o que o mundo é**.

## Ideia central
O mundo começa quente e comum. Quanto mais Elias descobre, mais a imagem "perde calor", ganha sinais de simulação e, no fim, mostra o outro lado da tela. A cor conta a história; os efeitos novos só aparecem **quando a história pede**.

## O que veio do estilo anterior (mantido)
- Personagens cabeçudos, olhos grandes com brilho, sobrancelha grossa, braços curvos com manga e punho, pernas sempre visíveis.
- Contorno `#1d2747` ~3,8 px (em 576 de largura); cores com contorno escurecido pela própria cor.
- Cenário em 3 planos com paralaxe (longe .42 · meio .78 · perto 1 · primeiro plano 1.35), formas grandes e planas.
- Legenda Poppins 800, palavra falada em dourado, 2–4 palavras.
- Elenco único: cada pessoa com rosto, cabelo, corpo e roupa próprios. Exceção intencional: os "repetidos" dividem o **rosto** e mudam cabelo, roupa e profissão.

## O que é NOVO (e por quê)
| Recurso | O que faz | Quando usar |
|---|---|---|
| **Looks por fase** (`grade.js`) | Luz ambiente, cor de contorno de luz (rim) nos personagens e atmosfera por fase: `day → wary → sim → dusk/night → real` | Sempre: cada plano declara `look` |
| **Poeira e raios de luz** (`FX.motes`, `FX.rays`) | Profundidade e calor no mundo normal | Cenas de dia, interiores com janela |
| **Eco ciano** (`FX.echo`) | Rosto/corpo duplicado com brilho ciano deslocado | Quando o filme mostra que as pessoas são cópias |
| **Dissolve em pixels** (`FX.dissolve`) | Personagem ou carro vira quadrados que somem, com brilho ciano na borda | Raul sumindo, Elias desaparecendo, carros que somem |
| **Grade de mundo** (`FX.grid`) | Malha em perspectiva além do limite do mapa | Fim do oceano, bordas do mundo |
| **Falhas raras** (`FX.glitchBars`) | Barras ciano de 1–3 quadros | Só no look `sim`, com parcimônia |
| **Sombra de contato suave** | Gradiente no chão sob cada personagem | Todos os planos |
| **Vista de costas legível** | Orelhas, brilho no cabelo, sem botões/colarinho no tronco | Jogador/Jason visto por trás |
| **Cor de luz por personagem** | O rim light de cada ator herda o look do plano | Automático |

## Regras de uso
1. **Efeitos de simulação são raros**: no máximo 1 por cena, e sempre ligados a uma fala ou ação do roteiro. Mundo normal = sem eco, sem grade.
2. Sem flashes brancos/pretos. Brilhos pequenos e localizados.
3. O jogador/"mundo real" usa sempre `look: real` e moldura `rec`.
4. Quem está no controle (Jason) é visto de costas, e o rosto dele nunca aparece de frente para a câmera.
5. Eco e dissolve nunca cobrem o rosto de quem está falando.
6. Legenda no rodapé (y=534 de 576); rostos e objetos-chave acima de y≈440.

## Como criar um plano
```js
G.sh(frase, r => ({ set: 'street', look: 'sim', cam: [512, 330, 1.0, 1.08],
  actors: [{ c: 'raul', x: 380, s: 0.8, e: 'flat', dissolve: [[0,0],[1.2,0],[3.2,1,'lin']] }] }));
```
Veja `demo/story_demo.js` (8 planos de vitrine) e `demo/story_elias_ato1.js` (ato 1 completo).

## Limites conhecidos
- O motor é HTML/SVG por quadro: ~0,4 s por quadro em 4 processos; um vídeo de 14 min leva ~3 h.
- O tronco de costas ainda é uma versão simples do tronco de frente.
- O look `sim` usa sobreposições de cor (sem modos de mistura), então não dessatura de verdade.
