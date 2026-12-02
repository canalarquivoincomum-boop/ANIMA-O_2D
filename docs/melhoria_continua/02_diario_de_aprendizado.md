# Diário de aprendizado

## Roteiro
- **Cortar fala melhora o ritmo.** "Eu nunca abri nenhum. / Eu abri." funciona **por causa** do corte das linhas de transição (nasceu da restrição de créditos).
- **O que a imagem pode dizer, a voz não precisa dizer.** "Passaram quarenta minutos" virou relógio; "gravando áudio por um minuto" virou cronômetro na tela.
- **Número e ritual no gancho** ("duzentos e quarenta", "todo domingo às sete") prendem melhor que descrição.
- **Plantar e pagar** cada pista (bolo de milho → dois pratos; fita → campainha) dá a sensação de "tudo importa".
- A voz ElevenLabs fala ≈ **2,95 palavras/s**; 220–310 palavras ⇒ 75–105 s.
- Final com **escolha da narradora/protagonista** é mais forte que sorte ou moral.
- Datas e números são **cânone**: um dia da semana errado quebra a confiança (bug #16).

## Animação
- **Reaproveitar o motor** dá qualidade e velocidade; o formato novo (celular como palco) precisou de poucos componentes novos (balão de áudio, chat, cozinha).
- **Planos longos de leitura de tela são o ponto fraco** (S17 de 5,8 s): precisam de câmera/corte extra.
- **Contraste de escala** (close na tela → ilustração de memória) mantém o ritmo.
- Personagens atrás da mesa escondem pernas e evitam o maior bug de proporção do rig.
- **Luz de tela no rosto** (ciano) dá clima e dispensa cenário detalhado.

## Áudio
- Voz = **escolha da voz**, pontuação e pausas dirigidas; tags custam caracteres e podem ser dispensadas.
- **Filtro de "áudio de celular"** separa vozes sem gastar créditos.
- Montar a linha do tempo por frases (Whisper + energia) dá controle total das pausas.

## Processo
- `estimate_only` antes de gerar; ver o saldo antes de escrever o roteiro.
- Folhas de contato de **toda** a timeline pegam quase tudo; a regressão visual protege o passado; o lint de planos pega erros de índice/buraco/exceção.
- Ferramentas bloqueadas (tag push, `sleep` longo) exigem alternativas: commit-baseline, laços `until`.

## Número Errado ep.2 e ep.3 (aprendizados)
- **Voz provisória offline** (Piper + filtro por personagem + Whisper por linha) destrava a animação quando o crédito acaba; mas os tempos mudam quando a voz final entrar → manter `data_sN.js` gerado por script e o render separado.
- **Dividir áudio longo em planos com função** (cozinha → rosto → relógio → cartão) segura a atenção melhor que "tela + transcrição".
- **Contagens visíveis** (08:00, 5:00, bpm 44→88) dão suspense sem narrar.
- **Paciente em close** exige plano próprio; rotacionar um rig bodyless não serve em zoom.
- Pistas visuais que o narrador não explica (casaco de homem na cadeira, sorriso de dentes apertados) deixam o espectador adivinhar antes — retenção por curiosidade. [HIP]

## Estudo dos 14 modelos e canal Cidade Esquisita (aprendizados)
- **O que faz um roteiro dos modelos prender** (relido no V09): regra **social** com vocabulário próprio ("vira-casaca"), mistério concreto plantado, criança com **objetivo e plano que falha**, virada **simétrica**, final que **quebra a regra**. Minhas 2 primeiras tentativas (sombra da saudade, guarda-chuva que engorda) eram abstratas → "genérico e confuso". [OBS]
- **Medição > impressão:** o Luffy v3 tinha 53 planos/min, 0,98 s/plano e SFX colados em corte; os modelos têm ~33/min, ~1,75 s e SFX sem relação com o corte. O ritmo nervoso e o excesso de som explicam o "bizarro" mais que qualquer detalhe de arte. [MED]
- **Uma linguagem visual só** (traço plano do rig + cenários cheios de detalhe) rendeu uma 1ª folha de contato consistente em poucas horas; câmera 3D/bloom/arte pontual foram o que quebrou o Luffy.
- **Escala:** planos abertos com personagem a 1,3–1,5 mostram o cenário; closes a 3+ só em momentos de emoção.
- **Honestidade:** o *push-in* de 5%/s é medido nos modelos; a eficácia sobre retenção **não** foi medida (sem dados de audiência).

## 02/12/2026 — Cidade Esquisita: protagonista definida
Feedback do usuário no ep.2 v5: "nossa protagonista deve ser a Manu, gostei muito da voz, a animação tá muito legal". Aprendizado: o que funcionou foi o conjunto (narradora criança expressiva + gestos por emoção + cenários com perspectiva + legenda posicionada por plano). Registrado em `canon.json` (`protagonista`). Pendências conhecidas seguem (tronco frontal, relógio, bochechas do Théo).
