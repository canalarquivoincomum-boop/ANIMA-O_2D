# Revisão da Parte 1 — v2 → v3 (feedback do usuário, ponto a ponto)

| Problema apontado | Causa raiz | Correção na v3 |
|---|---|---|
| "A risada não foi a que eu mandei" | Eu gerei uma risada nova (ElevenLabs) em vez de usar o áudio enviado | Extraída do clipe enviado (48,35–54,1 s; espectrograma mostra o "ha-ha-ha" limpo, sem música). A **boca é sincronizada ao envelope real** (`risada_original_env.json`) |
| "Mão na cara do Luffy Gear 5" | Prop de mão do rig era um bloco sem dedos | Mão desenhada à mão (palma, 4 dedos com dobras, polegar, antebraço com manga e punho de pelúcia): `ART.hand`, `ART.g5Face` |
| "O círculo ali" | Anéis de choque e brilho desenhados em planos onde não havia impacto | Anéis só no instante do impacto; brilho circular removido |
| "Ele nem segura o punho" | O plano mostrava dois bonecos parados com um disco entre eles | `ART.grip`: o punho de magma + a mão do Gear 5 **fechando** em volta dele, 0,12 s antes da palavra "punho"; quadros invertidos e tremor na palavra |
| "O outro Luffy nem usa chapéu e fala que reconhece o chapéu" | O roteiro cita o chapéu, mas o Gear 5 não o mostrava | Chapéu **pendurado nas costas do Gear 5** (cordão no pescoço): `ART.backHat` e o personagem `luffy5Back`; planos de costas em "um homem de cabelos brancos", "chapéu de palha" e "dois Luffys" |
| "Cena do chapéu simples e mal produzida" | Só o chapéu flutuando num céu | Ilustração das costas (cabelo-nuvem, gola de pelúcia, cordão, chapéu), brilho no chapéu na palavra "palha", corte para os olhos do Barba Branca |
| "Cenas longas / mal interpretadas / montagem" | Planos de 2–3 s sem função; Ace parado; plano aberto vazio | 37 cortes (média ≈ 1,2 s); reações curtas (Barba Branca, Sengoku, Mihawk); plano de silêncio de baixo, com a multidão em silhueta; palco em pedra escura |
| "Cenários pobres" | Caixas claras e chão liso | Palco e QG em pedra (mais contraste), rachaduras no chão, entulho/fumaça em primeiro plano, bandeira pirata com o chapéu, convés com grade; ainda é geometria simples |
| "Escrita final simplificada / último frame com bug" | Título sobre o cenário com um ponto branco no palco | Título novo: espiral de nuvem, anéis de luz, degradê dourado, subtítulo espaçado, chapéu brilhando que "estoura" no título (palavra "descobrir"); fim em fade para preto |
| "Personagens não condizem com os reais" | Rig chibi (cabeça redonda, olhos grandes) | Rostos do Gear 5 redesenhados à mão (sorriso com dentes, língua, cicatriz com pontos, mão); os demais continuam no rig — **limite assumido** |

## Processo (novo, a pedido)
Antes de enviar: (1) contact sheets a cada 0,6 s de toda a linha do tempo + quadros-chave ampliados por frase do roteiro; (2) conferir se cada fala tem imagem que a represente; (3) corrigir e **re-renderizar só os trechos alterados**; (4) QA do MP4 e medição de volume por trecho.
