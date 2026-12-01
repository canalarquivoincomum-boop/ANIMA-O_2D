# Trailer "LEONIDA" no PS1 (FMV de 90 s)

`node bin/render.js examples/trailer.js --out out/trailer_ps1.mp4 --audio out/trailer_audio.wav --crt` (≈4,5 min de render) e `python3 examples/trailer_audio.py out/trailer_audio.wav` (≈35 s).

## O que é
Recriação da **estrutura** de um trailer de referência (44 planos, mesmos tempos de corte, mesma ordem de tipos de plano: céu de pôr do sol → prisão → praia → lancha → boate → ponte → letreiro → clipes verticais de rede social → câmera de segurança → reportagem → perseguição → quarto → letreiro final) como se fosse a abertura em **FMV** de um jogo realista de PS1 de 1999:
- imagem interna 320×240 com pixel anamórfico 16:9, 15 quadros/s, 15 bits + dither, textura afim, vértices em pixel inteiro, sem z-buffer;
- compressão **MPEG-1 a ~1,15 Mbps** (taxa de CD 1×) antes da ampliação, então os blocos 16×16 do FMV são reais;
- personagens articulados de ~380 triângulos com rosto texturizado 32×32 (nível de jogos como Metal Gear Solid), veículos e cenários low-poly;
- tudo é **original**: cidade fictícia ("Leonida"), personagens, nomes de usuários e manchetes inventados, trilha composta aqui. Nenhuma imagem, música ou fala do trailer de referência é usada.

## Som (`examples/trailer_audio.py`)
Trilha original sintetizada (piano elétrico FM, pad, guitarra Karplus-Strong, baixo, bateria, melodia de flauta, metais e tímpano no título), efeitos por plano (mar, jet ski, multidão, sirene, helicóptero, chuva, trovão, passos, câmera fotográfica, vinhetas de notícia), filtro de telefone nos clipes verticais e acabamento de SPU (22 kHz, 12 bits, reverb pequeno).

## Estrutura do código
`examples/trailer.js` (tabela de planos, sobreposições: clipe vertical, CCTV, faixa de notícia, cartaz de fichamento, revista) · `examples/trailer/kit.js` (utilitários) · `sets1..4.js` (cenários; `sets4` corrige os da primeira passada).

## Limitações conhecidas
- Modelos de blocos: rostos e mãos têm poucos pixels, gestos são simples.
- Alguns planos (letreiro, pântano, aéreas) são apenas aproximações da composição do original.
- Legendas dos clipes verticais ainda cortam no limite de 17 caracteres.
