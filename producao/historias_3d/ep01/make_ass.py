#!/usr/bin/env python3
"""Legendas dinâmicas (palavra atual destacada) a partir de audio/palavras.json + texto do roteiro."""
import json, re, os
HERE = os.path.dirname(os.path.abspath(__file__))
TXT = open(os.path.join(HERE, 'narracao.txt'), encoding='utf-8').read()
script = [w for w in re.sub(r'[“”"]', '', TXT).split()]
wh = json.load(open(os.path.join(HERE, 'audio', 'palavras.json'), encoding='utf-8'))
print('palavras roteiro', len(script), 'whisper', len(wh))
words = []
if len(script) == len(wh):
    for s, w in zip(script, wh): words.append((s, w['ini'], w['fim']))
else:  # alinhamento simples: usa o texto do whisper
    words = [(w['w'], w['ini'], w['fim']) for w in wh]
# grupos de até 3 palavras, quebrando em pontuação
groups, cur = [], []
for w in words:
    cur.append(w)
    if len(cur) >= 3 or re.search(r'[.,:?!]$', w[0]) or sum(len(x[0]) for x in cur) > 20:
        groups.append(cur); cur = []
if cur: groups.append(cur)
def ts(t):
    h = int(t // 3600); m = int(t % 3600 // 60); s = t % 60
    return '%d:%02d:%05.2f' % (h, m, s)
HEAD = '''[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
WrapStyle: 2

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Cap,Poppins ExtraBold,86,&H00FFFFFF,&H00FFFFFF,&H00201428,&H80000000,0,0,0,0,100,100,0,0,1,8,3,2,60,60,520,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
'''
ev = []
for gi, g in enumerate(groups):
    g_end = g[-1][2] + 0.25
    if gi + 1 < len(groups): g_end = min(g_end, groups[gi + 1][0][1])
    for k, (w, a, b) in enumerate(g):
        t0 = a if k else max(0, a - 0.05)
        t1 = g[k + 1][1] if k + 1 < len(g) else g_end
        txt = ' '.join(('{\\c&H4AD8FF&}' + x[0].upper() + '{\\c&HFFFFFF&}') if j == k else x[0].upper() for j, x in enumerate(g))
        ev.append('Dialogue: 0,%s,%s,Cap,,0,0,0,,%s' % (ts(t0), ts(t1), txt))
open(os.path.join(HERE, 'legendas.ass'), 'w', encoding='utf-8').write(HEAD + '\n'.join(ev) + '\n')
print('eventos', len(ev))
