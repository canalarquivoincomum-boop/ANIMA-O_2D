# ANIMA-O 3D — Documento de design

## Visão

Uma civilização que **emerge** em vez de ser roteirizada. Ninguém nasce com profissão ou destino: cada pessoa tem
genética, temperamento e experiências próprias, e a sociedade se organiza a partir disso. O jogador é um Deus que
pode apenas observar ou mexer em tudo (terra, água, clima, plantas, objetos). As pessoas **não sabem** que ele existe;
só percebem efeitos (chuva que vem depois de um pedido, raios, eclipses) e criam suas próprias explicações.

Princípios:

1. **Emergência acima de roteiro.** Comportamentos coletivos vêm de regras individuais interagindo.
2. **Cada pessoa é única** (corpo, rosto/cabelo, roupa, personalidade, relações).
3. **Tudo é manipulável** pelo Deus, e as pessoas reagem.
4. **Roda no navegador, de graça.** LLM é opcional e só para momentos-chave.
5. **Cada fase entrega algo jogável.** Sistemas são módulos que conversam por eventos (`core/events.js`).

## Tempo

- 1 ano = 3600 s a 1× (1 hora real). Uma vida de ~60 anos = ~2,5 dias reais. 30 dias reais ≈ 720 anos ≈ 12 gerações.
- Calendário estilizado: **dia = 720 s (12 min) ⇒ 5 dias por ano**. Dias longos deixam as tarefas (cortar uma árvore, construir uma cabana) durarem o bastante para serem assistidas.
- Velocidades 1×/4×/16×/64×. O computador precisa ficar ligado; um modo de "recuperar tempo perdido" é uma ideia futura.

## Roadmap

| # | Fase | Estado |
|---|---|---|
| 1 | Mundo 3D: terreno esculpível, luz, dia/noite, clima, câmera de Deus, física | **feito** |
| 2 | Habitantes: necessidades, humor, rotina, trabalho (tarefas), conflitos sociais | **feito** (v0.2) |
| 3 | Língua própria com tradução (jogo de nomear, gramática, dicionário) | **feito** (vocabulário + frases; gramática simples) |
| 4 | Família: união, gravidez, nascimento com nome, parentesco, mortalidade, luto, gênio raro | **feito** (falta consanguinidade com defeitos além de "frágil") |
| 5 | Ecossistema: animais diversos, caça, cadeia alimentar, insetos | **parcial** (só pássaros e borboletas decorativos) |
| 6 | Doenças: contágio, identificação e cura por tentativa e erro, mosquitos | planejado |
| 7 | Civilização: fogo, cabanas, ofícios, ensino, descobertas, exploradores | **feito** (tecelagem/tingimento; outras técnicas por vir) |
| 8 | Política: líder por respeito, eleições, êxodo e novas aldeias | **feito** (base); faltam diplomacia/comércio/guerra entre aldeias |
| 9 | Crença: oração atendida → ritual → templo → igreja | planejado (o sinal `omen` já existe) |
| 10 | Opcional: LLM nos momentos-chave; salvar/carregar; recuperar tempo | planejado |

## Decisões por sistema

### Pessoas

- **Genoma diploide:** 22 genes com dois alelos; valor expresso = média. `inherit()` faz herança + mutação; nascimento de gênio com chance ~1/350.
- **Fenótipo** (`people/phenotype.js`): altura por sexo e idade (curva de crescimento), massa por IMC, raio de colisão, força, agilidade, velocidade; envelhecimento reduz força/velocidade.
- **Aparência** (`makeLook`): penteado e barba com tendência genética + acaso; gosto de cor para roupas. Roupa depende da **era** (pele → fibra → tingimento/adornos). A cultura poderá alterar penteados e modas.
- **Temperamento:** genes viram traços (preguiça, temperamento, empatia, ambição, curiosidade, sociabilidade, humor, coragem, intelecto, vontade de explorar) com ruído de desenvolvimento. São *tendências*; a Fase 2 completa deixa a vida moldá-las.
- **Cérebro** (`people/brain.js`): hoje uma máquina de estados com rotina personalizada. Será substituído por necessidades + emoções + memória + relações.

### Física

Corpos circulares no plano XZ com altura, massa, restituição e atrito (`physics/physics.js`). Spatial hash para estáticos (árvores, pedras) e dinâmicos. Impulso da colisão decide tropeços. Objetos rolam por gradiente do terreno.
Passo fixo de 1/30 s; custo medido ≈ 0,05 ms/passo com ~22 pessoas.

### Língua (Fase 3)

Jogo de nomear: cada conceito (comida, água, fogo, chuva, criança…) recebe palavras inventadas a partir da fonologia da aldeia;
pessoas negociam e convergem; grupos isolados divergem em dialetos. O jogo sabe o conceito por trás de cada palavra, então
mostra **legenda traduzida** e dicionário. Limite honesto: o resultado é vocabulário com estrutura simples; gramática rica
emergente é problema de pesquisa em aberto.

### Religião (Fase 9)

Eventos sem agente (chuva, eclipse, raio) emitem `omen`. Cada pessoa associa pedidos/eventos a resultados; crença sobe com
coincidências, se espalha por conversa, vira ritual, templo, instituição. Se o Deus não responde, surgem céticos e explicações próprias.

### Consciência

Não há (nem se sabe criar) consciência real. O que existe: objetivos, crenças, memória, valores e decisões a partir do estado de cada um, sem roteiro.

## Desempenho

- Árvores e pedras instanciadas; grama instanciada em torno do foco da câmera; simulação detalhada só perto, populações estatísticas longe (futuro).
- Alvo: algumas centenas de pessoas e milhares de animais/insetos com LOD.
- Para 30 dias seguidos, rodar localmente (ou num servidor) com checkpoints; ambientes de nuvem temporários não servem para isso.

## Pontos de extensão já prontos

- `bus.on('omen', …)` — sinais para a religião.
- `Person.look` e `ctx.era` — moda e tecnologia.
- `Phonology` — nomes hoje, vocabulário amanhã.
- `Person.parents/partner/children` — árvore genealógica.
- `RandomEvents.catalog()` — adicionar acontecimentos é uma entrada na lista.

## Como a vida emerge (v0.2)

- **Necessidades** (saciedade, energia, companhia, diversão) + saúde + humor. Fome crítica interrompe qualquer tarefa; dormir tem horário próprio por pessoa (cronótipo + preguiça).
- **Demanda da aldeia** (`Settlement.computeDemand`): comida, lenha, cozinha, fogo, obra, cuidado, ensino… de 0 a 1.
- **Escolha de tarefa** (`Brain.choose`): utilidade = demanda × aptidão × (1 − preguiça) × inércia do que já faz, sorteada com peso quadrático — cada pessoa é diferente e os ofícios emergem. Crianças brincam, acompanham adultos e aprendem; idosos ensinam e cozinham; gestantes e quem carrega bebê evitam esforço pesado.
- **Tarefas** (`people/tasks.js`): cada uma é uma máquina de estados com animação própria (machado, cesta, vara de pescar, martelo, concha, pedra de treino…). Usam recursos reais do mundo (árvores, arbustos, estoque, fogueira, cabana em obras).
- **Vínculos** (`relations.js`): afinidade, confiança, paixão por par (assimétricos); parentesco por ancestrais (coeficiente r).
- **Conflito** (`brain.resentment` + `life.confrontResolve`): ressentimento por "carga injusta" → cobrança → vergonha (ajuda) ou briga; amigos tomam partido.
- **Vida** (`life.js`): gravidez, parto (risco ligado à saúde e consanguinidade), nome com significado vindo da língua, morte por idade/fome/raio, luto, sepultamento, eleição, êxodo.
- **Língua** (`language/language.js`): ~85 conceitos, atos de fala com tradução, jogo de nomear com inibição lateral; gramática sorteada por mundo.

## Limites conhecidos

- Ainda não há doenças, caça, animais "de verdade" nem religião.
- A língua tem vocabulário e frases curtas; gramática rica emergente é problema de pesquisa em aberto.
- Sem consciência real: há objetivos, memória, valores e decisões a partir do estado de cada um, sem roteiro.
- Cada mundo é diferente (semente aleatória); parâmetros de equilíbrio (fome, produção, pesquisa) podem pedir ajuste fino.
