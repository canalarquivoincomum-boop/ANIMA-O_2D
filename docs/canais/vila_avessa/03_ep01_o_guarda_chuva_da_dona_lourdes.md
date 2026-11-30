# Ep. 1 — Lei nº 1: "O Guarda-Chuva da Dona Lourdes"

Texto de gravação: `ep01_texto_para_gravacao.txt` (299 palavras ≈ 101 s; `checar_roteiro.py --canon` sem erros; único aviso: "terça", sem calendário a conferir neste canal).
**Gancho:** modelo 1 (regra primeiro). **Medidor:** tamanho do guarda-chuva amarelo. **Refrão:** "Amanhã eu devolvo" ×2 → **"Hoje eu devolvo"**.
**Herda do cânone:** primeiro episódio — apresenta a Vila, a placa da Lei nº 1, seu Tonico, Marilu, seu Odair e Pimenta (cameo: a gata dorme em cima do guarda-chuva a cada tamanho).

## Plantar e pagar
| Plantio | Aparência | Pagamento | Novo sentido |
|---|---|---|---|
| **Duas xícaras de café** na varanda (0:23) | detalhe decorativo; Dani "não olha de novo" | 1:30 as duas xícaras **quentes**, "como estiveram todas as tardes, às cinco" | Dona Lourdes esperou todos os dias |
| "**Disse que a casa dela era triste**" (0:20) | o dano | A casa na hora final tem **flores novas e janela aberta** (a casa nunca esteve triste) | a briga era pequena; o peso era a vergonha |
| **Seu Tonico alarga a porta sem perguntar** (0:42) | piada | Seu Tonico pinta a Exceção | ele sabia de tudo e esperou |
| **Seu Odair, relógio atrasado 3 min** (cameo) | detalhe | ele **para o relógio** para ela passar | o tempo da Vila espera por ela |
| **Cúpula amarela sobre a Vila** (1:00) | medidor | a Vila inteira abre caminho | ninguém a julgava, ninguém falava: respeitavam |

## Plano a plano (≈ 55 planos, 100 s; alvo 33/min)
1. **0:00–0:06** Close da mão pegando o guarda-chuva amarelo (cabe no bolso). Whip → praça. Placa **"LEI Nº 1"** pintada à mão ao fundo. *Voz:* a regra.
2. **0:06–0:18** Exemplos: livro que incha na estante (cabe→não cabe), panela maior que o fogão, rastelo que atravessa o telhado (3 vinhetas, 1,3 s cada). Dani aparece com o guarda-chuva no bolso, gata Pimenta ao lado.
3. **0:18–0:30** Varanda da Dona Lourdes, tarde de chuva: **duas xícaras** em plano de 1,2 s (plantio). Dani de costas sai com o guarda-chuva; close do rosto dela (olhar para baixo). Lourdes na janela, close das mãos paradas no peitoril.
4. **0:30–0:58** Escalada com **calendário em passagem de cena** (flip de páginas): bolso→bolsa (semana/mês) → sala (ano 1; Tonico alarga a porta) → telhado abre, **cúpula amarela** (ano 3; plano geral da Vila, push-in; Marilu na porta da padaria olha e vira o rosto). Cada "Amanhã eu devolvo" em close de Dani (3 expressões diferentes: leve, cansada, travada).
5. **0:58–1:10** Tentativas: dobrar, rolar, esconder (3 ppantomimas de 1,3 s) → tamanho aumenta no medidor.
6. **1:10–1:20** **Ponto mais baixo (plano longo 4 s, sem música):** noite índigo, chuva, Dani sentada sob a cúpula, molhada. Pimenta na ponta do guarda-chuva.
7. **1:20–1:30** **Virada:** manhã dourada, a chuva para; Dani abraça o guarda-chuva fechado (close dos olhos, respiração); **"Hoje eu devolvo."** — primeiro som da trilha.
8. **1:30–1:44** **Ação:** Dani empurra o guarda-chuva pela rua (planos baixos, passos); Marilu segura a porta; Odair para o relógio; Vila abre caminho (3 cortes de moradores). Varanda: **xícaras quentes** (vapor), Lourdes abre a porta (close das mãos, sem fala no rosto), "entra, o café esfria"; o guarda-chuva encolhe passo a passo até o cabide.
9. **1:44–1:52** **A Exceção:** portão da Vila, **plano longo 3–4 s**; seu Tonico pinta uma pequena **xícara** embaixo de "LEI Nº 1". Dani e Lourdes na varanda ao fundo, desfocadas. Pimenta dorme no guarda-chuva. Última voz: "O café ainda estava quente."

## Som
Leito suave (pad lento, 66–70 BPM) em −30 dB sob a voz; chuva sutil nos planos de chuva; **silêncio** no ponto mais baixo; no "Hoje eu devolvo." entra um piano simples (3 notas); SFX só em: inchaço do guarda-chuva (cada tamanho, 3 vezes), telhado abrindo, xícara pousando, pincel do Tonico. Meta: ≤ 1 SFX/s, −14 LUFS, pico −1 dBFS.

## Produção (passos)
1. Estimar custo da voz (`estimate_only`) e confirmar créditos disponíveis.
2. Gerar a narração **uma vez**; transcrever (Whisper) para tempos de palavra.
3. Elenco: Dani, Lourdes, Tonico, Marilu, Odair, Pimenta (folha de elenco) + cenários (praça, varanda, padaria, rua, portão, sala/telhado) — aprovar quadros-chave antes de animar.
4. Montar 20 s do meio (escalada) e medir contra os alvos.
5. Render completo, folhas de contato de toda a linha do tempo, `checar_roteiro.py`, `qa_video.py`, revisão quadro a quadro.
