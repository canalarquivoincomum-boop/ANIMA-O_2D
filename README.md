# ANIMA-O 3D

Uma aldeia 3D **viva**: cada pessoa tem corpo, genética, personalidade e vontades próprias, e a sociedade se organiza sozinha.
Você é o Deus que observa — ou interfere. Eles não sabem que você existe.

## Rodar

```bash
npm install
npm run dev        # abre em http://localhost:5173
```

`?seed=123` repete o mesmo mundo · `?q=low` (ou o seletor "Gráfico") para computadores mais fracos.
Tudo roda no navegador: **não gasta créditos nem API**.

## Controles

| Ação | Como |
|---|---|
| Girar a câmera | botão direito + arrastar |
| Zoom | roda do mouse |
| Mover | WASD / setas · Q/E giram |
| Selecionar / seguir | clique numa pessoa · duplo clique ou `F` para seguir |
| Pausar | Espaço |
| Velocidade | `1`–`5` (½×, 1×, 4×, 16×, 64×) |
| Tradução das falas | `T` |
| Dicionário da língua | `L` |
| Pincel | `[` `]` |

**Tempo:** 1 ano = 1 hora real a 1× · 1 dia = 12 minutos (5 dias por ano).

## O que acontece na aldeia

- **Trabalho de verdade, sem profissão de nascença.** Cortam árvores (viram toco; replantam mudas), colhem frutas, pescam, cozinham, alimentam a fogueira, constroem cabanas (você vê estacas → paredes → telhado), treinam, estudam, ensinam as crianças e cuidam dos bebês. O que cada um faz nasce das necessidades da aldeia + aptidão genética + personalidade. O "papel" (lenhador, cozinheira, professora…) **emerge** do que a pessoa mais faz.
- **Crescem e evoluem com o tempo:** o corpo cresce com a idade; força, agilidade e condicionamento mudam com trabalho e treino; habilidades melhoram com a prática (e com quem ensina); o saber acumula.
- **Vínculos:** afinidade, amizade, paixão, casamento, gravidez (a barriga cresce), nascimento (o nome vem da **língua deles** e tem significado: "Chuva", "Estrela"…), parentesco completo, luto e sepultamento.
- **Língua própria com tradução.** Ninguém programou o vocabulário: cada um inventa palavras e todos vão se alinhando pela conversa (jogo de nomear). A gramática (ordem das palavras, negação, adjetivo) é sorteada por mundo. Os balões mostram a fala e, embaixo, a tradução. Dicionário em `L`.
- **Drama social:** quem trabalha e vê outros parados vai acumulando ressentimento → cobra → o cobrado sente vergonha e vai ajudar, ou reage mal e brigam. Amigos tomam partido.
- **Política:** a aldeia escolhe um líder por respeito (competência, idade, afeto) e reelege de tempos em tempos. Insatisfeitos (com a vida, o líder, as brigas) podem **partir com familiares e amigos para fundar outra aldeia**.
- **Descobertas:** estudiosos geram pesquisa; surgem tecelagem e tingimento (as roupas mudam). Um gênio raro (~1/350 nascimentos) acelera tudo.
- **Mundo vivo:** dia/noite, estações, chuva/neve, tempestades com raios, eclipse, estrela cadente, trilhas que se formam onde se anda, pássaros e borboletas.

## Mão de Deus

Esculpir terreno · plantar árvores/arbustos/pedras · remover · soltar bola/tronco/rochedo · empurrão · raio · chuva, tempestade, neblina, vento, estrela cadente, eclipse. Clique numa pessoa para ver necessidades, personalidade, **vínculos**, **habilidades** e **memórias**.

## Estrutura

```
src/
  game.js            orquestra tudo (loop, câmera, ferramentas, assentamentos)
  core/              rng com semente, relógio, barramento de eventos
  world/             terreno, ambiente, vegetação/água, props (árvores, arbustos, túmulos), fauna, fogueira, assentamento/cabanas
  physics/           corpos, colisões, spatial hash
  people/            genoma, fenótipo, corpo 3D articulado, tarefas, cérebro, vida social (união/nascimento/morte/política), população
  language/          fonologia e língua (vocabulário emergente, gramática, atos de fala)
  events/            eventos aleatórios (clima, sinais no céu)
  render/            pós-processamento (brilho, vinheta)
  ui/                painéis, balões de fala, dicionário
```

Veja [`docs/DESIGN.md`](docs/DESIGN.md) para o roadmap e as decisões de design.
