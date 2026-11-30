# Análise quadro a quadro do clipe de referência ("Luffy Gear 5 Laugh", 58,5 s, 24 fps)

Método: 117 quadros a 2 fps + 17 quadros-chave em alta, detecção de cortes (225 "planos" — a maioria são rajadas de 2–3 quadros), leitura de cor/luz/composição.

## O que o anime faz (e o que eu fazia de errado)
| Observação no clipe | Regra extraída | Antes (minha Parte 1) | Agora (Parte 1 v2) |
|---|---|---|---|
| 0–10 s: preto → céu **vermelho/amarelo com "sunburst" serrilhado**; silhueta do dragão com **olhos brancos brilhando** | **Ameaça = preto/vermelho/amarelo + um único ponto de luz (olhos)** | tudo laranja, sem separação ameaça × herói | Akainu em silhueta com olhos brilhantes sobre sunburst; magma como única luz |
| 10,9 s: extremo close do sorriso (dentes quadriculados), mão sobre os olhos, **fundo azul**, gola de pelúcia dourada, casaco branco | **Herói = azul/violeta + branco**; boca enorme; hachuras finas no sombreamento | sorriso pequeno em fundo laranja | sorriso enorme (língua/dentes) sobre céu azul com **nuvens pintadas**, luz branca de cima, bloom |
| 14,8 s: herói **minúsculo** no topo da rocha, fumaça vermelha preta em primeiro plano | **Contraste de escala** (ponto de luz num mundo enorme) | plano aberto sem escala | plano aberto do palco com o Gear 5 como ponto e fumaça preta em primeiro plano |
| 40,6 s: contra-plongée, **céu azul pintado com nuvens**, sola do pé quase na câmera | Câmera baixa + céu pintado | câmera baixa mas céu laranja | contra-plongée com céu/nuvens (H3 e L7a) |
| 30–34 s e 48–54 s: **rajadas de cortes de 0,04–0,13 s** (flashes e letras) em torno de impactos; seguram 2–5 s nas imagens icônicas | **Ritmo = segurar + rajada**; quadro de impacto invertido | planos de 1,5–3 s parecidos | impacto com 2 quadros invertidos preto-e-branco, tremor e anéis; imagens icônicas seguradas |
| 23–29 s: **fumaça/nuvem em cel** (contorno azul-escuro, sombra violeta) | Efeitos pintados à mão, não vetores lisos | nuvens = elipses translúcidas | `cloudCel`: cumulus com contorno escuro e sombra |
| Cores: azul saturado + violeta + branco **vs** vermelho + preto | Esquema de cor complementar por cena | só overlay laranja | `gradeHero` (frio) × `gradeMenace` (quente) + bloom |

## Falas que não "mostravam" a cena (queixa do usuário) — mapa corrigido
| Fala (tempo da narração) | Antes | Agora |
|---|---|---|
| "Quando Akainu tentou matar Ace" | herói e Akainu em plano médio | silhueta de Akainu + olhos brilhando + punho de magma subindo |
| "um homem de cabelos brancos" | Gear 5 sorrindo qualquer | silhueta que revela o rosto branco/azul, braço estendido |
| "segurou seu punho" (4,12 s) | fim do plano | **o impacto cai na palavra** (rajada + quadro invertido) |
| "Toda Marineford ficou em silêncio" | campo vazio | plano aberto congelado, cor dessaturada, trilha some |
| "chapéu de palha" (9,48 s) | Barba Branca + chapéu genérico | insert do chapéu isolado, balançando, céu violeta |
| "cicatriz no rosto" (12,1 s) | cicatriz do Luffy **de chapéu** | extremo close da cicatriz **do Gear 5** |
| "olhando para outra coisa" | Ace + plano distante | Ace desvia o olhar → **whip pan** até o corpo caído |
| "caído no chão" (19 s) | corpo pequeno ao fundo | câmera rente ao chão, chapéu ao lado, close com lágrimas |
| "dois Luffys" (22 s) | dois bonecos distantes | tela dividida (vermelho × azul), os dois lado a lado + pancada sonora |
| "voltar ao dia em que perdeu seu irmão" | pôr do sol no mar | "rebobinar" → silhuetas de Ace/Akainu no sunburst do dia da morte |

## Voz
- Otto ("Intimidating and Aggressive") foi trocado: 16,9 caracteres/s, **sem pausas** (Whisper não achou nenhum silêncio > 0,28 s) e tom agressivo para um texto emotivo.
- Nova narração: **Wesley – Documentários** (voz grave), `eleven_v4`, com reticências nas frases de impacto e 3 tags (`[dramatically]`, `[softly]`). 36,0 s, **11 pausas de 0,3–0,7 s**. Custo 608 créditos.
- **Saldo:** 10.000 − 593 (Otto+risada) − 608 = 8.799; o restante do roteiro precisa de 8.649 → folga de **≈150 créditos** (nenhuma regeração de voz será possível neste mês).

## Limite do motor
Imagens geradas por IA custam ≈190 créditos cada (modelo padrão) e vídeo por IA exige plano pago; sem isso, continuamos com o motor 2.5D vetorial (o teto é "motion comic" estilizado, não a animação da Toei).
