# ANIMA-O 3D

Uma aldeia 3D viva onde as pessoas têm corpo, genética e personalidade próprios, e você é o Deus que observa — ou interfere.

> Estado atual: **Fase 1 + 2 (parcial)**. Mundo 3D, física, pessoas únicas com rotina, eventos aleatórios e ferramentas de Deus.
> O plano completo (língua, família, doenças, política, religião…) está em [`docs/DESIGN.md`](docs/DESIGN.md).

## Rodar

```bash
npm install
npm run dev        # abre em http://localhost:5173
```

`?seed=123` na URL repete o mesmo mundo. Sem semente, cada visita é um mundo novo.
A simulação roda toda no seu navegador: **não gasta créditos nem API**.

## Controles

| Ação | Como |
|---|---|
| Girar câmera | botão direito + arrastar |
| Zoom | roda do mouse |
| Mover | WASD / setas / botão do meio |
| Girar ao redor | Q / E |
| Pausar | Espaço |
| Velocidade | 1 · 2 · 3 · 4 (1×, 4×, 16×, 64×) |
| Seguir pessoa selecionada | F |
| Pincel menor/maior | `[` / `]` |
| Ferramenta Observar | V |

## Mão de Deus

- **Terreno:** subir, baixar, nivelar, suavizar (arraste com o botão esquerdo).
- **Natureza:** plantar árvore, pôr pedra, remover (segure para espalhar).
- **Objetos:** bola, tronco, rochedo. Têm massa, rolam ladeira abaixo e as pessoas os empurram.
- **Divino:** empurrão (onda de choque) e raio.
- **Clima e sinais:** chuva, tempestade, neblina, vento, estrela cadente, eclipse.
- **Era:** troca as roupas de todos (pele → fibra → tingimento).

Clique em uma pessoa para ver corpo, genética, personalidade e parentes.

## O que já existe

- Terreno esculpível, água, floresta, pedras, grama ao vento, dia/noite, estações, chuva/neve, raios, vaga-lumes.
- **Física:** colisões com massa (pessoas, árvores, pedras, troncos, bola), atrito, quique, objetos rolando em ladeiras, quedas e tropeços com consequências.
- **Pessoas:** genética diploide (filhos herdam e mutam), altura/peso/força/agilidade por sexo e idade, cabelo, barba, roupa por era, personalidade herdável, rotina própria (dormir, passear, descansar, brincar, reunir-se à noite, rir).
- **Famílias:** pais e filhos geneticamente relacionados, com sobrenome.
- **Eventos aleatórios** que viram "sinais" (`omen`) para a futura religião.
- **Tempo:** 1 ano = 1 hora real (a 1×); dia = 150 s.

## Estrutura

```
src/
  config.js        parâmetros globais (tempo, mundo, física)
  game.js          orquestra tudo: loop, câmera, entrada, ferramentas
  core/            rng com semente, relógio, barramento de eventos
  world/           terreno, ambiente (céu/clima), vegetação, props, fogueira
  physics/         corpos, colisões, spatial hash
  people/          genoma, fenótipo, corpo 3D, cérebro, população
  language/        fonologia (nomes; futura língua)
  events/          eventos aleatórios
  ui/              painéis, balões, diário
```
