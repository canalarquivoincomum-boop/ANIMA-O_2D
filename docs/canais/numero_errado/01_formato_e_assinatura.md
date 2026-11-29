# Formato e assinatura de cada episódio

**Duração:** 60–100 s (Shorts/Reels). **Palavras:** 220–300 na voz. **Quadro:** 1080×1920.

## Estrutura fixa
| Ato | Tempo | O que acontece na tela |
|---|---|---|
| Gancho | 0–5 s | Contagem/hora **na tela** ("240 áudios", "07:00") e o balão de áudio da mensagem errada |
| Aposta | até ~25 s | Quem recebe hesita (bloquear? abrir?). Aparece o **medidor**: a onda do áudio tocando, o "digitando…" |
| Escalada | 25–65% | O áudio revela a pessoa e o que falta; pistas plantadas (um objeto, um número, uma receita…) |
| Virada | 70–80% | A frase central ("mandar pra ninguém é pior") + a narradora entende o que o número errado significa |
| Escolha | 75–90% | **Ela escolhe**: pedir licença, encaminhar, ligar, aparecer |
| Final | últimos 10% | O **tique azul** / um áudio de resposta / uma foto. Última frase curta |

## Assinatura (aparece em TODO episódio)
1. **Balão de áudio** âmbar com onda e duração (identidade do canal).
2. **Medidor = onda do áudio** (substitui o cronômetro do Nando): quanto falta para ouvir.
3. **"Número errado: N"**: contador no canto do último plano que cresce a cada episódio.
4. **Tique azul** como final.
5. **Frase final curta**, sem moral.

## Vozes (ElevenLabs)
- **Narradora:** voz de biblioteca clara, jovem, com ironia seca (a escolher; `creative_list_voices`). Uma geração por episódio.
- **Voz do áudio:** outra voz (idoso, jovem, criança…), com tags `[elderly voice]`, `[softly]`. Se o orçamento só permitir uma voz, usar tags e **filtro "áudio de celular"** (corte de graves/agudos) na voz do remetente para diferenciá-la.
- Orçamento: ~1.500–2.000 créditos por episódio.

## Mecânica de comunidade (opcional, com cuidado)
"Mande o seu número errado" nos comentários. **Regras:** só histórias, sem telefones/nomes reais; o canal reescreve e ficcionaliza. Isso gera pauta infinita sem expor ninguém.

## O que reaproveitar do motor
`UI.phone`, `UI.bokeh`, `KIT.pz` (push-in), legendas por palavra, SFX por evento, pipeline de voz → alinhamento → render (ver `docs/serie/04_producao_passo_a_passo.md`). **Novo a construir:** telas de chat (balão de áudio, onda animada, "digitando…", tiques), 1 personagem narradora (Lia) e o elenco por episódio.
