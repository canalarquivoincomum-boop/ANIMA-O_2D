# Formato e regras de roteiro

## Ficha técnica
Vertical 1080×1920, 30 fps, **≤ 120 s** (meta 80–105 s), narração em 1ª pessoa de um morador, **uma voz de canal** (ElevenLabs, `eleven_v4`, `generations_count=1`, estimar antes, nunca repetir), legenda "karaokê" (palavra falada em amarelo), master −14 LUFS / pico −1 dBFS.
Texto: **280–330 palavras** (≈ 2,95 palavras/s). Frases de 5–12 palavras; última frase 3–8 palavras.

## Mapa de batidas (tempos para 100 s)
| # | Janela | Função | Palavras |
|---|---|---|---|
| 1 | 0–6 s | **Regra da Vila** + objeto em close | 15–20 |
| 2 | 6–18 s | Exemplos (≤ 2) e o protagonista (o "meu") | 35–45 |
| 3 | 18–30 s | **Dano**: o herói causa/agrava um pequeno problema; **plantio** 1 | 35–45 |
| 4 | 30–70 s | Escalada em **3 tentativas** com **refrão de três**; o **medidor** piora a cada uma | 100–110 |
| 5 | 70–80 s | Ponto mais baixo (plano longo, sem música) | 25–30 |
| 6 | 80–90 s | **Virada** (≈ 70–80%): reinterpreta o plantio, sem fato novo | 30–35 |
| 7 | 90–100 s | **Ação física pequena** (sem discurso) | 25–30 |
| 8 | 100–110 s | **A Exceção** pintada + frase curta de 3–8 palavras | 8–15 |

## Cinco modelos de gancho (alternar; nunca o mesmo em dois episódios seguidos)
1. **Regra primeiro:** "Na Vila Avessa, tudo que se pega emprestado engorda um pouquinho por dia."
2. **Objeto estranho:** "O guarda-chuva da minha vizinha ainda era do tamanho de um bolso."
3. **Contagem já correndo:** "Faltavam onze minutos para a sombra do relojoeiro chegar."
4. **Pergunta proibida:** "Por que ninguém na Vila apaga a luz da padaria?"
5. **Consequência antes da causa:** "A Vila inteira me viu chegar com a casa nas costas."

## Regras de escrita (do estudo profundo)
- **Medidor visível**: um objeto/cenário mostra o estado da regra (tamanho, cor, peso, altura da água, brilho) — vira atuação, não UI.
- **Plantar e pagar**: tabela obrigatória no arquivo do episódio. Todo detalhe estranho dos primeiros 40% volta com sentido novo.
- **Refrão de três**: uma frase curta dita 3 vezes; na 3ª muda de sentido.
- **Herói causa dano**: a reparação custa algo.
- **Virada = reinterpretação** do que já foi visto.
- **Clímax = ação física pequena.**
- **Final em imagem**: a Exceção; a voz devolve o objeto-símbolo em ≤ 8 palavras.
- **Proibido:** moral falada, CTA, narrador explicando emoção ("senti tristeza"), "Nesta cidade" literal, premissas já usadas pelos 14 modelos (mentiras que viram verdade, espelho de autoimagem, preço por salário, placa no peito, validade na nuca, pontos/níveis, camisa de time, salário em sono, padrinho, inveja que passa talento, palavrão-tijolo, orelhão ao passado).

## Lista de regras da Vila (banco de premissas originais para os próximos episódios)
| Lei | Regra | Emoção | Medidor |
|---|---|---|---|
| 1 | Tudo que se pega emprestado **engorda** um pouco por dia | culpa → perdão | tamanho do objeto |
| 2 | Quem **adia um "obrigado"** vê o agradecimento virar pedra no bolso | gratidão | peso/pedra |
| 3 | A **luz da janela** de quem espera uma visita fica mais forte a cada dia | saudade | brilho/halo da janela |
| 4 | Segredos **fazem barulho** (cigarra) em proporção ao tamanho | medo de contar | volume/cigarras |
| 5 | Quem **promete e não cumpre** encolhe um dedo por promessa | confiança | altura |
| 6 | A **chuva só cai** em quem ainda não perdoou alguém | perdão | nuvem sobre a cabeça |
| 7 | O **eco** devolve o que você nunca disse em voz alta | coragem | eco visível |
| 8 | Quem **ri sozinho** acende uma lâmpada na rua | solidão → comunidade | postes acesos |
Checar cada uma contra a lista de premissas usadas antes de escrever.

## Calibração obrigatória antes de renderizar (alvos medidos nos 14 modelos)
Planos/min 28–36 · mediana 1,6–2,0 s · push-in 4–6 %/s em ~65% dos planos · animação calma (resíduo interno ≤ 0,3) · voz 15 dB acima do leito · SFX ≤ 1/s concentrados na virada · −14 LUFS. Rodar `docs/analise/estudo_profundo/ferramentas/video_cortes_camera.py` e `audio_camadas.py` num trecho de 20 s e comparar.
