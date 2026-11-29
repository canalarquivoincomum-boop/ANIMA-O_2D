# Episódio 1 — "O Áudio de Domingo"

Texto para gravação: [`ep01_texto_para_gravacao.txt`](ep01_texto_para_gravacao.txt) · 220 palavras ≈ 75 s na voz.

## Sinopse
Todo domingo às 7h, Lia recebe um áudio de um número desconhecido. Nunca abre. No áudio 240, a transcrição mostra "Filha, hoje o bolo de milho deu certo". Ela abre e descobre seu Raimundo, que manda um áudio por semana há cinco anos para o número que foi da filha, hoje dela. Lia responde, entende ("mandar pra ninguém é pior"), encontra a filha, **pede licença** para mostrar e encaminha os 240 áudios. No domingo seguinte, o áudio vem com outra notícia: o bolo tem dois pratos.

## Por que pode funcionar (hipóteses, não promessas)
- Gancho com **contagem** ("duzentos e quarenta") e ritual (domingo, 7h): curiosidade imediata. [HIP]
- Identificação universal (áudio de número errado) + pai e filha afastados. [HIP]
- Final com **ação de cuidado** (pedir licença) e imagem fechada (tique azul + dois pratos).

## Tabela de pistas (plantio → pagamento)
| Plantio | Pagamento |
|---|---|
| "Todo domingo, às sete" | O áudio **do domingo seguinte** às sete traz o final |
| "Duzentos e quarenta áudios, nenhuma resposta" | "Mandei os duzentos e quarenta, um por um" |
| Bolo de milho (receita da mãe) | "Hoje o bolo tem dois pratos" |
| "Como quem ensaia antes de ligar" | O primeiro áudio **respondido** é o último |
| "Mandar pra ninguém é pior" | A escolha de Lia: levar a mensagem a alguém |

## Plano de planos (celular como palco)
| Fala | Imagem |
|---|---|
| N01–N03 (0–9 s) | Tela de bloqueio 07:00, notificação "Desconhecido"; **240 balões de áudio** em cascata; contador "240 não ouvidos" |
| N04–N05 | Lia (close, luz da tela no rosto) silencia; a prévia da transcrição aparece palavra a palavra |
| N06–N09 | Balão âmbar toca (onda anima); ilustração **cozinha do seu Raimundo** (idoso, fogão, bolo de milho) enquanto a voz do áudio fala |
| N10–N11 | Histórico rola: 240 domingos; dois botões "Bloquear / Responder" |
| N12–N15 | Digitação de Lia; "gravando áudio…" por 1 minuto (relógio); frase central; o contato mostra o nome antigo "Ana" |
| N16–N19 | Busca do perfil (lupa), mensagem para Ana, **40 minutos** (relógio girando), "Pode." |
| N20–N23 | 240 áudios encaminhados (contador sobe), domingo 07:00, notificação, **mesa com dois pratos**, tiques azuis ✓✓; "Número errado: 1" |

## Cuidados
Nomes e números fictícios; telefone sempre com máscara (`(11) 9••••-4•••`); sem logos de apps reais.

## Herda do cânone
Primeiro episódio do canal: estabelece o formato, a narradora Lia, o contador "Número errado: 1" e o tique azul como final.

## Versão produzida (economia de créditos)
- O saldo do mês (≈ 950 créditos) não comportava o texto completo (~1.260 caracteres). O texto falado foi **enxuto para 887 caracteres** e as informações cortadas passaram para a **tela**: prévia da transcrição, "gravando áudio…" com cronômetro, relógio de "40 minutos", e o "Pode." da Ana em balão de texto.
- **Duas gerações, sem tags nem aprimoramento de fala**, `eleven_v4`: **Sofia – Natural & Expressiva** (narradora Lia, 658 créditos) e **Manoel Lopes** (seu Raimundo, 251 créditos). Total **909 créditos**. A qualidade vem da escolha das vozes e da pontuação.
- A fala do seu Raimundo recebe um **filtro de áudio de celular** (passa-faixa 320–3200 Hz, leve compressão e chiado), o que o separa da narradora sem gastar créditos.
- Narração e áudios são **cortados por frase** (Whisper + energia) e **remontados numa linha do tempo** com pausas dirigidas (`producao/numero_errado/align_ne.py` e `ep01/roteiro_ne.json`).
- Duração final: ≈ 74 s.

## Verificação
- `qa_video.py`: 0 falhas, 2 avisos (3 planos de 4,4–5,8 s, todos de digitação/leitura com peso emocional; 1,4 s de silêncio no cartão final, deliberado). −14,0 LUFS, 74,2 s, 29 mudanças de plano (mediana 2,2 s, mais lenta que o Nando porque o formato é leitura de tela).
- Folhas de contato de **toda** a linha do tempo conferidas plano a plano. Bugs corrigidos na revisão: personagem de pé **na frente** da mesa (agora atrás, com a mesa desenhada por cima), enquadramento da cadeira vazia cortando o seu Raimundo, texto do cartão final aparecendo tarde.
- Arquivo: `producao/numero_errado/ep01/o_audio_de_domingo_1080x1920.mp4`.

## Cânone do canal após o episódio 1
Narradora **Lia** (28 anos, tem o número que foi da Ana); **seu Raimundo** (idoso, cozinha o bolo de milho da esposa); **Ana** (filha, 31, São Paulo). Contador "Número errado: 1".
