# Ep. 1 — Regra nº 1: "A Sombra do Meu Pai"
Texto: `ep01_texto_para_gravacao.txt` (317 palavras ≈ 107 s; lint 0 erros). Narrador: **Teo, 9 anos** (cabelo castanho espetado, camiseta listrada azul/branca, bermuda verde, joelho ralado; pai caminhoneiro, boné vermelho; mãe não aparece — o Teo mora com a avó, que dorme cedo, e isso é só pano de fundo).
**Herda do cânone:** primeiro episódio (apresenta a cidade, a regra nº 1, dona Marta e o cachorro da praça).

## Plantar e pagar
| Plantio | Pagamento | Novo sentido |
|---|---|---|
| Sombra do Teo volta **cheirando a óleo de motor** e com poeira de estrada (0:22) | Virada (1:18): a sombra que cheira a estrada é a **do pai**, sentada na cama | era o pai, não a sombra do Teo |
| **Cobertor puxado até o pescoço** toda manhã (0:26) | Mesma cena: a sombra do pai ajeita o cobertor | o pai o cobre toda noite |
| "**Nunca vi a sombra do seu pai por aqui**" (0:38) | A sombra do pai **vem toda noite e sai antes do sol** | ele sente saudade o tempo todo, só não é visto |
| **Teo grita no telefone** (0:45) — o dano | o pai ficou calado com a voz estranha; no fim as duas sombras tomam café juntas | o pai guardou a mágoa e continuou vindo |
| "Pode ir, mas não conta que eu perguntei" | a sombra do Teo volta e **encontra** a do pai | as duas se cruzam no quarto |

## Plano a plano (alvo ≈ 55 planos, 33/min)
1. **0:00–0:06** Close extremo: sombra de um garoto se soltando da parede e saindo pela janela. Whip → praça, ponte, sombras andando sozinhas ao fundo. *Voz:* a regra.
2. **0:06–0:18** 3 gags de 2,5 s: padeiro (sombra correndo com baguete, abraça a irmã na porta); cachorro da praça (sombra de cachorro atravessa a ponte); prefeito (sombra de gravata na mesa da mãe, tomando sopa).
3. **0:18–0:32** Teo em casa à noite, a sombra se desprende da cama e sai; **manhã:** sombra volta com poeira/óleo; plano do cobertor puxado até o pescoço (Teo todo torto) — 1,2 s, **sem destaque** (plantio).
4. **0:32–0:50** Padaria da dona Marta (dia): a fala; close do rosto de Teo; **noite**, telefone, Teo grita (close), pai calado (tela dividida: Teo / pai na cabine do caminhão, olhos baixos, boné).
5. **0:50–1:10** Tentativas ×3: janela aberta + prato; camisa na cama; Teo chorando. Cada uma: noite → "nada" (cama vazia, janela parada) → manhã (cobertor puxado). Mesmo enquadramento, mudança mínima = ritmo.
6. **1:10–1:20** **Ponto mais baixo (plano longo 4 s, sem música):** Teo de costas olhando a sombra sair; ele deita e fecha os olhos.
7. **1:20–1:32** **Virada:** close do cobertor sendo puxado por mão de sombra; Teo abre um olho; silhueta grande de boné, cheiro (poeira cai); plano longo 3 s.
8. **1:32–1:45** **Ação:** Teo segura a mão da sombra; "Oi, pai."; a sombra senta; noite vira dia (blur-in dourado).
9. **1:45–1:52** Cozinha: duas sombras (a grande e a pequena) tomando café. Final longo 3 s.

## Som
Leito suave lento (≈ 66 BPM) −30 dB; grilos de noite; **silêncio** no ponto mais baixo; SFX só na virada (cobertor, respiração, passos de sombra), 1 sino de piano no "Oi, pai."; −14 LUFS, pico −1 dBFS.

## Passos de produção
1. `estimate_only` da narração (≈ 1.800 caracteres) e **uma geração**; Whisper para tempos de palavras.
2. Folha de elenco (Teo, sombra, pai-sombra, dona Marta, cachorro) e cenários (quarto, padaria, praça/ponte, cozinha) → aprovar quadros-chave.
3. Montar 20 s (ato 4, as 3 tentativas) e medir contra os alvos.
4. Render completo, folhas de contato de toda a linha do tempo, `checar_roteiro.py`, `qa_video.py`, revisão quadro a quadro.
