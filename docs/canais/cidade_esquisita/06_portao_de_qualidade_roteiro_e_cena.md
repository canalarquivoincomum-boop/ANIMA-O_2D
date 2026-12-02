# Portão de qualidade — roteiro e cena (Cidade Esquisita)
Criado após o feedback do ep.4 ("decadência de roteiro e de animação; falta gancho; cenas pobres; efeito do outro vídeo nos personagens"). **Nenhum roteiro vai para a voz e nenhum vídeo vai para o usuário sem passar por isto.**

## A. Roteiro (antes de gastar créditos de voz)
1. **Gancho em 3 s (teste do dedo):** as duas primeiras frases mostram a regra *acontecendo* a alguém, com imagem forte e um "?" (quem? o que acontece depois?). Escrever **3 aberturas alternativas** e escolher a melhor; a escolhida precisa de um evento visual nos primeiros 2 s (alguém some, algo explode, alguém grita). Abrir com "Nesta cidade, [regra]" **e** já uma consequência absurda.
2. **Promessa clara + 3 gags da regra nos primeiros 20 s** (cada uma com imagem própria). Nada de apresentar personagem antes de a regra pegar.
3. **Tabela plantar → pagar:** cada pista plantada tem 1 pagamento (e o espectador não percebe a pista na 1ª vez). Mínimo 3.
4. **Escalada em 3 tentativas que falham de formas diferentes e visuais** (não "perguntei, perguntei, corri").
5. **Virada que reinterpreta** o que o espectador já viu (nenhum fato novo).
6. **Cada frase = uma imagem possível e diferente da anterior.** Frase que só dá para ilustrar com "a Manu parada" deve ser reescrita.
7. **Mostrar o roteiro ao usuário antes de gerar a voz** quando os créditos forem poucos (a voz não pode ser refeita: ~1.500 créditos/episódio; plano gratuito 10.000/mês).
8. Narradora e cânone: Manu (12), Colégio Estrela; herdar o cânone (seção "Herda do cânone").

## B. Cena e animação (antes de enviar)
1. **Cenário com perspectiva única** (pontos de fuga, horizonte, escala por distância), **luz com direção** (sombras na direção oposta ao sol) e **≥ 6 elementos de detalhe** (postes, árvores, carros, janelas acesas, calçada, etc.).
2. **Nada de efeito de outro episódio:** efeitos de cabeça (folhas, gorro, bonsai) só em planos do episódio de regra "Tô Bem". Em episódios novos, `exn`/`hfx` de figurantes = vazio. Lint: `kit_ce12` ignora `n: 0`.
3. **Variação:** no máximo 2 planos seguidos só com a protagonista; alternar close, plano médio e geral; cada trecho de 10 s tem ≥ 1 plano geral com elenco/objetos.
4. **Cada frase ilustrada literalmente** (ver B6 do ep.2): se a frase diz "vassoura varre sozinha", a vassoura aparece varrendo.
5. **Rodar:** `ce_lint.js`, régua de proporção, folha de quadros de **todos os planos em tamanho de leitura (≥ 300 px de largura)**, `qa_video.py`, `cap_bands.py`.
6. **Honestidade:** no relatório, listar o que foi visto e o que não foi.

## C. Retrospectiva obrigatória
Medir: nº de planos com só 1 personagem, nº de planos gerais, repetição de cenário seguida, defeitos por 10 s. Se piorou em relação ao episódio anterior, **não entregar**.
