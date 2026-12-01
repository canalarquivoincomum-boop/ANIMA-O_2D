import sys, os, math
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', 'kit'))
import bpy
from chars import *
from cena import *
sc = setup(540, 960, 32)
world(strength=0.0)
world((0.55, 0.65, 0.85), 0.8)
sun((55, 0, -25), 3.0, (1.0, 0.9, 0.78))
area((-1.5, -3, 2.5), (0, 0, 1), 120, 3, (0.8, 0.9, 1))
box('chao', (0, 0, -0.05), (30, 30, 0.1), hexrgb('#c9b8a0'))
box('parede', (0, 1.4, 1.5), (30, 0.1, 6), hexrgb('#8fb7c9'))
M = make_person('Marina', skin='#d9a07e', hair='#3a2216', top='#f2c230', bottom='#3b4a6b', shoes='#f4f4f4', hairstyle='long')
T = make_person('Teo', skin='#efc3a2', hair='#1d1a1f', top='#8c929c', bottom='#2f3a52', shoes='#cfd3da', hairstyle='short', glasses=True)
pose(M, 1, loc=(-0.45, 0, 0), rot_z=-12, expr={'smile': 0.8}, look=(0.4, 0), shL=(0, 0, 6), shR=(-30, 0, -10), elR=(-70, 0, 0))
brows(M, 1, 0.01, 6)
pose(T, 1, loc=(0.5, 0, 0), rot_z=15, expr={'smile': 0.3}, look=(-0.5, 0), shL=(0, 0, 8), shR=(0, 0, -8))
brows(T, 1, 0.0, -4)
camera((0, -4.6, 1.15), (0, 0, 1.0), lens=38, fstop=4.0)
sc.render.filepath = '/tmp/claude-0/work/cg/elenco.png'
import time; t = time.time(); bpy.ops.render.render(write_still=True); print('SEC', round(time.time() - t, 1))
