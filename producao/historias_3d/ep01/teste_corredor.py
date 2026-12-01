import sys, os, math
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', 'kit'))
import bpy
from chars import *
from cena import *
from sets import *
sc = setup(540, 960, 24)
world((0.75, 0.82, 0.9), 0.35)
hallway(14)
bilhete((-1.37, 3.0, 1.05))
M = make_person('Marina', skin='#d9a07e', hair='#3a2216', top='#f2c230', bottom='#3b4a6b', hairstyle='long')
pose(M, 1, loc=(-0.9, 2.2, 0), rot_z=-90 + 0, expr={'smile': 0.2}, look=(0, 0), shL=(0, 0, 6), shR=(0, 0, -6))
brows(M, 1, 0.0, 0)
camera((0.55, -1.2, 1.35), (-0.5, 4.0, 1.05), lens=32, fstop=2.8, focus=5.0)
sc.render.filepath = '/tmp/claude-0/work/cg/corredor.png'
import time; t = time.time(); bpy.ops.render.render(write_still=True); print('SEC', round(time.time() - t, 1))
