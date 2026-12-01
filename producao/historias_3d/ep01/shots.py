"""EP01 — O bilhete no armário. Cada plano é uma função build_X() que devolve (duração, tick(t)).
Uso: python3 -I shots.py ID [--still T SAIDA.png] [--out DIR] [--w 540 --h 960 --samples 16]
Tempos de plano ajustados à narração (palavras.json)."""
import sys, os, math, time
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..', 'kit'))
import bpy
from mathutils import Vector, Matrix, Euler
from chars import *
from chars import _ell
from cena import *
from sets import *
from anim import *

FPS = 12
CROSS = dict(shL=(-12, 0, -6), shR=(-22, 0, 6), elL=(-105, 0, 62), elR=(-110, 0, -62))
HDR = '/tmp/claude-0/work/cg/assets/'


# ------------------------------------------------------------------ elenco
def cast(which):
    d = {}
    if 'M' in which: d['M'] = make_person('Marina', skin='#d9a07e', hair='#3a2216', top='#f2c230', bottom='#3b4a6b', shoes='#f4f4f4', hairstyle='long')
    if 'T' in which: d['T'] = make_person('Teo', skin='#efc3a2', hair='#1d1a1f', top='#8c929c', bottom='#2f3a52', shoes='#cfd3da', hairstyle='short', glasses=True)
    if 'C' in which: d['C'] = make_person('Caio', skin='#c98e6a', hair='#241713', top='#d94b3d', bottom='#8b7a5a', shoes='#222831', hairstyle='messy', height=1.04)
    return d


def orient(xl, yl, zl):
    m = Matrix(((xl[0], yl[0], zl[0]), (xl[1], yl[1], zl[1]), (xl[2], yl[2], zl[2])))
    return m.to_euler()


def papel(name, loc, face='-Y', text='', size=(0.24, 0.30), tsize=0.034, scale=1.0, ink='#1d2f8a'):
    """Papel branco com texto 3D (letra do 'autor'). face: direção para onde o papel olha."""
    if face == '-Y': e = orient((1, 0, 0), (0, 0, 1), (0, -1, 0))
    elif face == '+X': e = orient((0, 1, 0), (0, 0, 1), (1, 0, 0))
    else: e = orient((1, 0, 0), (0, 1, 0), (0, 0, 1))
    pm = bpy.data.materials.new(name + '_paper'); pm.use_nodes = True
    pm.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (0.97, 0.97, 0.93, 1)
    pm.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value = 0.85
    bpy.ops.mesh.primitive_plane_add(size=1); o = bpy.context.object; o.name = name
    o.scale = (size[0], size[1], 1); o.data.materials.append(pm)
    root = bpy.data.objects.new(name + '_pivot', None); bpy.context.collection.objects.link(root)
    root.location = loc; root.rotation_euler = e; root.scale = (scale, scale, scale)
    o.parent = root
    # sombra do papel (espessura)
    bpy.ops.object.text_add(location=(0, 0, 0.002)); t = bpy.context.object
    t.data.body = text; t.data.size = tsize; t.data.align_x = 'CENTER'; t.data.align_y = 'CENTER'; t.data.space_line = 1.15
    t.data.materials.append(mat(name + '_ink', hexrgb(ink), 0.6)); t.parent = root
    t.rotation_euler = (0, 0, math.radians(-3))
    return root


def blink_all(t, C):
    for i, P in enumerate(C.values()):
        pass


# ------------------------------------------------------------------ planos
def A_corredor_chegada():
    """0–3.5 s: Marina atravessa o corredor e pega o bilhete (armário 214)."""
    dur = 3.6
    setup_scene()
    world((0.75, 0.82, 0.9), 0.35)
    hallway(14)
    note = papel('nota', (-1.372, 3.0, 1.05), '+X', 'Hoje o Caio\nvai esquecer\no trabalho\nde ciências.', (0.17, 0.21), 0.021)
    C = cast('M'); M = C['M']; backpack(M, 'Marina')
    cam = camera((0.55, -1.0, 1.4), (-0.5, 4.0, 1.05), lens=32, fstop=2.8, focus=5.0)

    def tick(t):
        # anda de y=8.5 até y=3.4 (t 0→2.2), vira para o armário, estica o braço e pega o papel
        u = ss(0.0, 2.3, t); y = mix(8.5, 3.35, u); x = mix(-0.2, -0.95, ss(1.3, 2.3, t))
        parts, bob = walk_parts(y * -1.0 * 0 + (8.5 - y) * 1.0, 1.0 if u < 1 else 0)
        yaw = mix(0, -90, ss(1.9, 2.5, t))
        if u >= 1: parts = dict(IDLE)
        reach = ss(2.55, 2.95, t); pull = ss(3.0, 3.5, t)
        if reach > 0:
            parts['shR'] = (-80 * reach, 0, -14 * reach); parts['elR'] = (-20 * reach, 0, 0)
        put(M, loc=(x, y, bob), yaw=yaw, expr={'smile': 0.25}, look=(-0.7 * ss(1.8, 2.4, t), 0.1), blink=is_blink(t), **parts)
        put_brows(M, 0.005, 0)
        bpy.context.view_layer.update()
        if reach > 0:
            hp = M['handR'].matrix_world.translation
            note.location = Vector((mix(-1.372, hp.x + 0.02, pull), mix(3.0, hp.y - 0.02, pull), mix(1.05, hp.z, pull)))
        aim(cam, vmix((0.55, -1.0, 1.4), (0.25, 0.2, 1.38), ss(0, 3.6, t)), (-0.5, 4.0, 1.05))
    return dur, tick


def B_bilhete_segunda():
    """3.5–7.3: close do bilhete; lado do Caio no fundo."""
    dur = 3.8
    setup_scene()
    world((0.75, 0.82, 0.9), 0.35)
    hallway(14)
    note = papel('nota', (-1.372, 3.0, 1.05), '+X', 'Hoje o Caio\nvai esquecer\no trabalho\nde ciências.', (0.17, 0.21), 0.021)
    C = cast('MC'); M, K = C['M'], C['C']
    backpack(M, 'Marina'); backpack(K, 'Caio', '#c43b32')
    cam = camera((-0.55, 1.65, 1.12), (-1.37, 3.0, 1.05), lens=50, fstop=2.0, focus=1.6)

    def tick(t):
        put(M, loc=(-0.95, 3.0, 0), yaw=-90 + 0, expr={'smile': 0.15}, look=(-0.6, 0.1), blink=is_blink(t, 0.5), **IDLE)
        # Caio ao fundo, de costas, mexendo no armário da direita, ansioso
        w = math.sin(t * 7)
        put(K, loc=(1.0, 4.9, 0), yaw=90, expr={'o': 0.6}, look=(0.5, -0.3), blink=is_blink(t),
            **dict(IDLE, shL=(-60 + 10 * w, 0, 8), shR=(-70 - 10 * w, 0, -8), elL=(-60, 0, 0), elR=(-70, 0, 0), head=(10 * w, 8 * w, 0)))
        put_brows(K, 0.02, -8)
        aim(cam, vmix((-0.55, 1.65, 1.12), (-0.7, 2.05, 1.1), ss(0, 3.8, t)), (-1.37, 3.0, 1.05))
    return dur, tick


def C_caio_procura():
    """7.3–8.5: Caio revira a mochila, desespero (Ele esqueceu)."""
    dur = 1.3
    setup_scene()
    world((0.75, 0.82, 0.9), 0.35)
    hallway(14)
    C = cast('C'); K = C['C']; backpack(K, 'Caio', '#c43b32')
    cam = camera((0.3, 0.2, 1.25), (0.9, 4.2, 1.05), lens=36, fstop=2.8, focus=4.0)

    def tick(t):
        w = math.sin(t * 9)
        put(K, loc=(0.9, 4.2, 0), yaw=180 - 150, expr={'o': 0.8}, look=(0.4, 0.2), blink=False,
            **dict(IDLE, shL=(-100 + 15 * w, 0, 20), shR=(-95 - 15 * w, 0, -20), elL=(-70, 0, 0), elR=(-80, 0, 0), spine=(14, 0, 6 * w), head=(14, 10 * w, 0)))
        put_brows(K, 0.03, -10)
        aim(cam, (0.3 + 0.08 * t, 0.2, 1.25), (0.9, 4.2, 1.05))
    return dur, tick


def D_janela_chuva():
    """8.5–12.5: janela de sala, relógio 14:00, chuva."""
    dur = 4.0
    setup_scene()
    world((0.35, 0.4, 0.5), 0.25)
    hx = hexrgb
    # sala
    box('piso', (0, 3, -0.05), (8, 10, 0.1), hx('#a98d6b'), 0.5)
    box('paredeL', (-3.2, 2, 1.6), (0.15, 8, 3.4), hx('#d7ccb3'))
    # moldura da janela (vão 1.8 x 1.5 centrado em x=0.4, z=1.55)
    wx, wz, ww, wh = 0.4, 1.55, 2.2, 1.6
    PW = hx('#e3d8c0')
    box('pf_esq', ((-4 + (wx - ww / 2)) / 2, 4.0, 1.6), ((wx - ww / 2) + 4, 0.15, 3.4), PW)
    box('pf_dir', ((4 + (wx + ww / 2)) / 2, 4.0, 1.6), (4 - (wx + ww / 2), 0.15, 3.4), PW)
    box('pf_cima', (wx, 4.0, (wz + wh / 2 + 3.3) / 2), (ww, 0.15, 3.3 - (wz + wh / 2)), PW)
    box('pf_baixo', (wx, 4.0, (wz - wh / 2) / 2), (ww, 0.15, wz - wh / 2), PW)
    box('jan_cima', (wx, 3.9, wz + wh / 2 + 0.15), (ww + 0.3, 0.24, 0.3), hx('#cfc3a6'))
    box('jan_baixo', (wx, 3.88, wz - wh / 2 - 0.1), (ww + 0.3, 0.34, 0.2), hx('#cfc3a6'))
    box('jan_e', (wx - ww / 2 - 0.05, 3.9, wz), (0.1, 0.2, wh + 0.2), hx('#cfc3a6'))
    box('jan_d', (wx + ww / 2 + 0.05, 3.9, wz), (0.1, 0.2, wh + 0.2), hx('#cfc3a6'))
    box('jan_mont', (wx, 3.88, wz), (0.07, 0.14, wh), hx('#cfc3a6'))
    box('jan_trav', (wx, 3.88, wz + 0.1), (ww, 0.10, 0.06), hx('#cfc3a6'))
    # fora: céu e prédios na chuva
    plane('ceu', (wx, 9.5, 3), (30, 14), (0, 0, 0), m=mat('ceu_m', hx('#7c8896'), 0.9, emit=0.55), rot=(90, 0, 0))
    box('predio', (-2.5, 8.0, 1.5), (2.5, 1.5, 4), hx('#59616e'), 0.9)
    box('predio2', (3.8, 8.5, 2.0), (3.0, 1.5, 5), hx('#667080'), 0.9)
    tree((1.2, 6.2), 2.6, 1.0)
    # gotas de chuva do lado de fora
    streaks = []
    import random; rnd = random.Random(4)
    for i in range(60):
        o = box('chuva', (wx + rnd.uniform(-1.2, 1.2), rnd.uniform(4.3, 7.0), 2.0), (0.008, 0.008, 0.38), (0.85, 0.9, 1.0), 0.2)
        o.data.materials[0] = mat('chuva_m', (0.85, 0.9, 1.0), 0.2, emit=0.8)
        streaks.append((o, rnd.uniform(1.8, 3.2), rnd.uniform(0, 1)))
    # vidro com gotas
    drops = []
    for i in range(18):
        d = _ell('gota', (wx + rnd.uniform(-1.0, 1.0), 3.79, rnd.uniform(0.9, 2.3)), (0.018, 0.01, 0.024), mat('gota_m', (0.9, 0.95, 1.0), 0.05, emit=0.4), None, 10, 6)
        drops.append((d, rnd.uniform(0.04, 0.12), rnd.uniform(0, 1.3)))
    # relógio na parede do fundo (acima, à esquerda da janela)
    CK = (-1.1, 3.88, 2.55)
    clock = _ell('relogio', CK, (0.34, 0.03, 0.34), mat('rel_m', (0.95, 0.95, 0.9), 0.4), None)
    hh = box('ponteiro_h', CK, (0.022, 0.012, 0.16), (0.05, 0.05, 0.06)); mh = box('ponteiro_m', CK, (0.016, 0.012, 0.24), (0.05, 0.05, 0.06))
    hh.location = (CK[0] + math.sin(math.radians(60)) * 0.08, CK[1] - 0.03, CK[2] + math.cos(math.radians(60)) * 0.08); hh.rotation_euler = (0, math.radians(60), 0)
    # carteiras e Marina
    box('carteira', (1.0, 2.2, 0.72), (1.1, 0.7, 0.05), hx('#b98a5a'), 0.5)
    box('carteira_p', (0.5, 2.0, 0.36), (0.05, 0.05, 0.72), hx('#555a63'))
    box('carteira_p2', (1.5, 2.0, 0.36), (0.05, 0.05, 0.72), hx('#555a63'))
    box('carteira_p3', (0.5, 2.4, 0.36), (0.05, 0.05, 0.72), hx('#555a63'))
    box('carteira_p4', (1.5, 2.4, 0.36), (0.05, 0.05, 0.72), hx('#555a63'))
    C = cast('M'); M = C['M']; backpack(M, 'Marina')
    area((0.4, 2.0, 2.6), (0.4, 3.9, 1.5), 250, 2.8, (0.75, 0.85, 1.0))
    cam = camera((-0.55, -0.5, 1.4), (0.2, 3.6, 1.7), lens=30, fstop=2.2, focus=3.6)

    def tick(t):
        # Marina sentada à direita, de costas/3/4, olhando a janela
        put(M, loc=(0.55, 1.75, -0.27 + 0.0), yaw=165, expr={'smile': 0}, look=(0.3, 0.4), blink=is_blink(t, 1.0),
            **dict(IDLE, **SIT, head=(-4, 0, -14 * ss(0.3, 1.2, t))))
        put_brows(M, 0.0, 6)
        for o, sp, off in streaks:
            ph = ((t * sp * 1.6 + off) % 1.0)
            o.location.z = mix(3.3, 0.5, ph)
        for d, sp, off in drops:
            d.location.z = 2.3 - ((t * sp + off) % 1.3) * 1.0
        # relógio: 13:58 → 14:00 (ponteiro dos minutos gira ~12 graus)
        aa = math.radians(mix(-12, 0, ss(0.8, 3.4, t)))
        mh.location = (CK[0] + math.sin(aa) * 0.12, CK[1] - 0.03, CK[2] + math.cos(aa) * 0.12); mh.rotation_euler = (0, aa, 0)
        aim(cam, vmix((-0.55, -0.5, 1.4), (-0.3, 0.0, 1.38), ss(0, 4, t)), (0.2, 3.6, 1.7))
    return dur, tick


def E_espreita():
    """12.5–15.9: Marina espia atrás da coluna (quarta, cedo)."""
    dur = 3.4
    setup_scene()
    world((0.85, 0.88, 0.95), 0.5)
    hallway(14)
    box('coluna', (-1.15, 7.0, 1.45), (0.6, 0.6, 2.9), hexrgb('#e4e0d2'), 0.8)
    C = cast('M'); M = C['M']; backpack(M, 'Marina')
    cam = camera((0.2, 3.2, 1.3), (-0.75, 7.5, 1.25), lens=36, fstop=2.4, focus=4.3)

    def tick(t):
        # fica escondida e inclina a cabeça para fora da coluna (para o corredor)
        lean = ss(0.4, 1.0, t) - ss(2.2, 2.7, t) * 0.0
        sh = math.sin(t * 2.2) * 0.4
        put(M, loc=(-0.95 + 0.0, 7.55, 0), yaw=14, expr={'o': 0.15}, look=(0.9, 0.0), blink=is_blink(t, 0.3),
            **dict(IDLE, spine=(0, 0, 18 * lean), head=(0, 0, -10 * lean + 4 * sh), hpL=(0, 0, 2), shL=(0, 0, 22), elL=(-14, 0, 0)))
        put_brows(M, 0.008, 8)
        aim(cam, vmix((0.25, 3.2, 1.3), (0.05, 4.0, 1.3), ss(0, 3.4, t)), (-0.75, 7.5, 1.25))
    return dur, tick


def F_corredor_vazio_bilhete():
    """15.9–18.7 vazio; 18.7–20.2 close 'Você chegou cedo.'"""
    dur = 4.3
    setup_scene()
    world((0.85, 0.88, 0.95), 0.5)
    hallway(14)
    note = papel('nota', (-1.372, 3.0, 1.05), '+X', 'Você chegou\ncedo.', (0.17, 0.21), 0.026)
    cam = camera((0.55, -1.0, 1.4), (-0.5, 4.0, 1.05), lens=32, fstop=2.8, focus=5.0)

    def tick(t):
        # bilhete aparece (pop) em 1.4 s; câmera corta para close em 2.8 s
        pop = ss(1.4, 1.6, t); s = pop * (1 + 0.15 * math.sin(pop * math.pi))
        note.scale = (max(0.001, s),) * 3
        if t < 2.8:
            aim(cam, vmix((0.55, -1.0, 1.4), (0.5, -0.5, 1.38), ss(0, 2.8, t)), (-0.5, 4.0, 1.05))
            cam.data.lens = 32
        else:
            cam.data.lens = 55
            aim(cam, vmix((-0.7, 2.3, 1.1), (-0.78, 2.5, 1.09), ss(2.8, 4.3, t)), (-1.37, 3.0, 1.05))
            cam.data.dof.focus_distance = 0.9
    return dur, tick


def H_quinta_marina_le():
    """20.2–24.2: Marina lê o bilhete (médio)."""
    dur = 4.0
    setup_scene()
    world((0.85, 0.88, 0.95), 0.5)
    hallway(14)
    note = papel('nota', (0, 0, 0), '-Y', 'No intervalo,\nnão almoce\nsozinha.', (0.30, 0.38), 0.036)
    C = cast('M'); M = C['M']; backpack(M, 'Marina')
    cam = camera((0.35, -0.6, 1.35), (-0.95, 3.0, 1.2), lens=42, fstop=2.2, focus=3.3)

    def tick(t):
        read = ss(0.3, 2.8, t)
        put(M, loc=(-0.6, 2.7, 0), yaw=-8, expr={'smile': 0.1 * ss(2.4, 3.2, t), 'o': 0.1 * (1 - ss(0.2, 0.7, t))}, look=(mix(-0.5, 0.6, read), -0.35), blink=is_blink(t, 0.8),
            **dict(IDLE, shL=(-48, 0, -10), shR=(-48, 0, 10), elL=(-85, 0, 28), elR=(-85, 0, -28), head=(10, 0, 0)))
        put_brows(M, 0.02 * (1 - ss(1.5, 3.2, t)), 6)
        note.location = (-0.6, 2.46, 1.0); note.rotation_euler = orient((1, 0, 0), (0, 0.15, 0.99), (0, -0.99, 0.15))
        aim(cam, vmix((0.35, -0.6, 1.35), (0.12, 0.35, 1.32), ss(0, 4, t)), (-0.8, 2.9, 1.2))
    return dur, tick


def _courtyard(hdr='kiara_8_sunset.hdr', rot=0.0, sun_e=3.2):
    setup_scene()
    world(hdr=HDR + hdr, strength=1.0, rot=rot)
    hx = hexrgb
    box('chao', (0, 4, -0.06), (20, 20, 0.12), hx('#cdbb97'), 0.85)
    box('muro', (0, 8.5, 1.1), (14, 0.3, 2.2), hx('#e8dcc2'), 0.85)
    box('muro2', (0, 8.3, 2.4), (14, 0.2, 0.3), hx('#c0522f'), 0.7)
    stairs(6, 3.6, 0.45, 0.18, (0, 3.0, 0))
    box('mureta_L', (-2.1, 4.6, 0.35), (0.25, 3.4, 0.7), hx('#d9cdb1'), 0.85)
    box('mureta_R', (2.1, 4.6, 0.35), (0.25, 3.4, 0.7), hx('#d9cdb1'), 0.85)
    tree((-3.4, 6.5), 3.4, 1.3); tree((4.2, 7.0), 3.0, 1.1)
    sun((62, 0, 205), sun_e, (1.0, 0.72, 0.48), 3)


def I_escada_marina():
    """24.2–27.7: Marina sentada na escada, de braços cruzados."""
    dur = 3.5
    _courtyard(rot=0)
    C = cast('M'); M = C['M']; backpack(M, 'Marina')
    cam = camera((-1.9, -1.1, 1.1), (0.05, 3.15, 0.85), lens=40, fstop=2.4, focus=4.0)
    seat = 0.36

    def tick(t):
        look = seq(t, [(0, (0.9, 0.0)), (1.3, (-0.9, 0.0)), (2.4, (0.9, 0.0)), (3.5, (0.9, 0.0))])
        put(M, loc=(0.2, 3.45, seat + 0.15 - 0.78), yaw=-6, expr={'smile': 0, 'frown': 0.35}, look=look, blink=is_blink(t, 0.4),
            **dict(IDLE, **SIT, **CROSS, head=(0, 0, seq(t, [(0, 0), (1.3, 14), (2.4, -10), (3.5, -10)]))))
        put_brows(M, 0.0, 10)
        aim(cam, vmix((-1.9, -1.1, 1.1), (-1.5, -0.7, 1.12), ss(0, 3.5, t)), (0.05, 3.15, 0.85))
    return dur, tick


def J_teo_chega():
    """27.7–32.7: Teo chega com o caderno; 'Posso sentar aqui?'"""
    dur = 5.0
    _courtyard(rot=0)
    C = cast('MT'); M, T = C['M'], C['T']; backpack(M, 'Marina'); backpack(T, 'Teo', '#5b6ea8')
    # caderno azul
    nb = box('caderno', (0, 0, 0), (0.2, 0.025, 0.27), hexrgb('#2f5fb3'), 0.6)
    pg = papel('pagina', (0, 0, 0), '-Y', 'Hoje o Caio\nvai esquecer\no trabalho', (0.17, 0.23), 0.02)
    cam = camera((-1.1, -0.9, 1.15), (0.0, 3.0, 0.95), lens=34, fstop=2.6, focus=4.0)
    seat = 0.36

    def tick(t):
        put(M, loc=(0.55, 3.45, seat + 0.15 - 0.78), yaw=-8, expr={'frown': 0.2}, look=seq(t, [(0, (-0.4, 0)), (1.5, (-0.9, 0.1)), (5, (-0.9, 0.1))]), blink=is_blink(t, 0.4),
            **dict(IDLE, **SIT, **CROSS, head=(0, 0, seq(t, [(0, 0), (1.5, 18), (5, 18)]))))
        put_brows(M, 0.012 * ss(1.4, 2.0, t), 4)
        # Teo anda da esquerda até (−0.45, 2.45) e fala
        u = ss(0.0, 2.6, t); x = mix(-3.2, -0.55, u); y = mix(1.6, 2.6, u)
        d = math.hypot(x + 3.2, y - 1.6)
        parts, bob = walk_parts(d, 1.0 if u < 1 else 0, 2)
        if u >= 1: parts = dict(IDLE)
        yaw = mix(-90 + 180 * 0 + 90 * 0, 0, 0)  # anda para +X: yaw = atan2(dx,-dy)
        yaw = mix(math.degrees(math.atan2(2.65, -1.0)), -36, ss(2.2, 2.8, t))
        show = ss(3.4, 3.9, t)
        talk = 0.5 * (0.5 + 0.5 * math.sin(t * 13)) if 3.6 < t < 4.6 else 0.0
        parts['shR'] = (mix(-20, -65, show), 0, mix(-8, -22, show)) if u >= 1 else parts['shR']
        parts['elR'] = (mix(-40, -50, show), 0, 0) if u >= 1 else parts['elR']
        put(T, loc=(x, y, bob), yaw=yaw, expr={'smile': 0.35 * (1 - talk), 'open': talk}, look=seq(t, [(0, (0.6, 0)), (3, (0.8, 0.05)), (5, (0.8, 0.05))]), blink=is_blink(t, 0.1), **parts)
        put_brows(T, 0.018 * ss(2.8, 3.4, t), -6)
        bpy.context.view_layer.update()
        hp = T['handR'].matrix_world.translation
        nb.location = hp + Vector((0.02, -0.06, 0.1)); nb.rotation_euler = (0, 0, math.radians(15))
        nb.scale = (0.2, 0.025, 0.27)
        pg.location = nb.location + Vector((0.0, -0.016, 0.0)) if show > 0.5 else Vector((0, 0, -5))
        pg.rotation_euler = orient((1, 0, 0), (0, 0, 1), (0, -1, 0)); pg.scale = (0.9, 0.9, 0.9)
        aim(cam, vmix((-1.1, -0.9, 1.15), (-0.7, -0.5, 1.1), ss(0, 5, t)), (0.0, 2.9, 0.95))
    return dur, tick


def K_closes():
    """32.7–37.9: close do Teo (2.6 s) e close da Marina (2.6 s)."""
    dur = 5.2
    _courtyard(rot=0)
    C = cast('MT'); M, T = C['M'], C['T']; backpack(M, 'Marina'); backpack(T, 'Teo', '#5b6ea8')
    cam = camera((-1.6, 1.0, 1.4), (-0.55, 2.5, 1.45), lens=70, fstop=2.0, focus=1.9)
    seat = 0.36

    def tick(t):
        put(M, loc=(0.55, 3.45, seat + 0.15 - 0.78), yaw=-8, expr={'smile': 0.45 * ss(3.4, 4.8, t), 'frown': 0.2 * (1 - ss(3.0, 4.0, t))}, look=(-0.9, 0.1), blink=is_blink(t, 0.7),
            **dict(IDLE, **SIT, shL=vmix(CROSS['shL'], (0, 0, 7), ss(3.6, 4.8, t)), shR=vmix(CROSS['shR'], (0, 0, -7), ss(3.6, 4.8, t)), elL=vmix(CROSS['elL'], (-8, 0, 0), ss(3.6, 4.8, t)), elR=vmix(CROSS['elR'], (-8, 0, 0), ss(3.6, 4.8, t)), head=(0, 0, 14)))
        put_brows(M, 0.012 * ss(3.0, 3.8, t), -4 * ss(3.4, 4.6, t) + 4)
        shrug = ss(0.6, 1.1, t) - ss(2.0, 2.4, t)
        put(T, loc=(-0.55, 2.6, 0), yaw=-36, expr={'smile': 0.25 * (1 - ss(1.6, 2.4, t)) + 0.5 * ss(2.2, 2.6, t)}, look=seq(t, [(0, (0.9, -0.1)), (1.0, (0.2, -0.3)), (1.9, (0.9, 0.0)), (5.2, (0.9, 0.0))]), blink=is_blink(t, 0.2),
            **dict(IDLE, shL=(0, 0, 10 + 14 * shrug), shR=(-30, 0, -10), elR=(-80, 0, 0), head=(4, 0, -6)))
        put_brows(T, 0.01 + 0.012 * shrug, -10)
        if t < 2.6:
            aim(cam, vmix((-1.6, 1.0, 1.4), (-1.5, 1.1, 1.42), ss(0, 2.6, t)), (-0.55, 2.5, 1.45))
            cam.data.lens = 70; cam.data.dof.focus_distance = 1.7
        else:
            cam.data.lens = 70
            aim(cam, vmix((-0.3, 1.2, 1.22), (-0.2, 1.4, 1.2), ss(2.6, 5.2, t)), (0.55, 3.45, 1.12)); cam.data.dof.focus_distance = 2.4
    return dur, tick


def L_abre_espaco():
    """37.9–40.0: ela abre espaço; Teo senta."""
    dur = 2.1
    _courtyard(rot=0)
    C = cast('MT'); M, T = C['M'], C['T']; backpack(M, 'Marina'); backpack(T, 'Teo', '#5b6ea8')
    cam = camera((0.0, -1.4, 1.0), (0.0, 3.0, 0.8), lens=34, fstop=3.0, focus=4.5)
    seat = 0.36

    def tick(t):
        mv = ss(0.0, 0.7, t)
        put(M, loc=(mix(0.55, 1.05, mv), 3.45, seat + 0.15 - 0.78), yaw=-8, expr={'smile': 0.65}, look=(mix(-0.9, 0.0, ss(0.6, 1.0, t)), 0), blink=is_blink(t, 0.7),
            **dict(IDLE, **SIT, shL=(-10, 0, 6), shR=(-30 * ss(0.1, 0.5, t), 0, -40 * ss(0.1, 0.5, t)), elR=(-70 * ss(0.1, 0.5, t), 0, 0), head=(0, 0, 8)))
        put_brows(M, 0.008, -4)
        sit = ss(0.9, 1.7, t)
        tx = mix(-0.55, 0.0, ss(0.4, 1.0, t))
        ty = mix(2.6, 3.45, ss(0.4, 1.0, t))
        tz = mix(0, seat + 0.15 - 0.78, sit)
        parts = dict(IDLE)
        for k in SIT: parts[k] = vmix(IDLE[k], SIT[k], sit)
        put(T, loc=(tx, ty, tz), yaw=mix(-36, -8, ss(0.4, 1.0, t)), expr={'smile': 0.6}, look=(0.7, 0.0), blink=is_blink(t, 0.2), **parts)
        put_brows(T, 0.01, -6)
        aim(cam, vmix((0.0, -1.4, 1.0), (0.0, -1.0, 1.0), ss(0, 2.1, t)), (0.2, 3.2, 0.8))
    return dur, tick


def M_final():
    """40.0–44.3: plano aberto, pôr do sol; os dois sentados."""
    dur = 4.4
    _courtyard(rot=0, sun_e=4.2)
    C = cast('MT'); M, T = C['M'], C['T']; backpack(M, 'Marina'); backpack(T, 'Teo', '#5b6ea8')
    cam = camera((0.4, -2.2, 0.8), (0.2, 3.2, 0.9), lens=32, fstop=3.5, focus=5.6)
    seat = 0.36

    def tick(t):
        sw = math.sin(t * 1.4)
        put(M, loc=(1.05, 3.45, seat + 0.15 - 0.78), yaw=-8, expr={'smile': 0.6}, look=(-0.6, 0.0), blink=is_blink(t, 1.1),
            **dict(IDLE, **SIT, shL=(-10, 0, 6), shR=(-10, 0, -6), head=(0, 0, 8 + 2 * sw)))
        put_brows(M, 0.006, -4)
        put(T, loc=(0.0, 3.45, seat + 0.15 - 0.78), yaw=-8, expr={'smile': 0.5}, look=(0.8, 0.0), blink=is_blink(t, 0.3),
            **dict(IDLE, **SIT, shL=(-10, 0, 6), shR=(-10, 0, -6), head=(0, 0, -6 - 2 * sw)))
        put_brows(T, 0.008, -6)
        aim(cam, vmix((0.4, -2.2, 0.8), (0.3, -1.3, 0.9), ss(0, 4.4, t)), (0.5, 3.2, 0.98))
    return dur, tick


SHOTS = {'A': A_corredor_chegada, 'B': B_bilhete_segunda, 'C': C_caio_procura, 'D': D_janela_chuva, 'E': E_espreita,
         'F': F_corredor_vazio_bilhete, 'H': H_quinta_marina_le, 'I': I_escada_marina, 'J': J_teo_chega,
         'K': K_closes, 'L': L_abre_espaco, 'M': M_final}
# (início na narração, duração) — conferir com palavras.json
TIMES = {'A': (0.0, 3.6), 'B': (3.6, 3.8), 'C': (7.4, 1.3), 'D': (8.7, 4.0), 'E': (12.7, 3.4), 'F': (16.1, 4.3), 'H': (20.4, 4.0),
         'I': (24.4, 3.5), 'J': (27.9, 5.0), 'K': (32.9, 5.2), 'L': (38.1, 2.1), 'M': (40.2, 4.4)}


# ------------------------------------------------------------------ infra
def aim(cam, loc, target):
    cam.location = loc
    d = Vector(target) - Vector(loc)
    cam.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()


def setup_scene():
    global SC
    SC = setup(W, H, SAMPLES, FPS)


if __name__ == '__main__':
    a = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]
    W, H, SAMPLES = 540, 960, 16
    shot = a[0]
    opt = {a[i]: a[i + 1] for i in range(1, len(a) - 1, 2)}
    W = int(opt.get('--w', W)); H = int(opt.get('--h', H)); SAMPLES = int(opt.get('--samples', SAMPLES))
    dur, tick = SHOTS[shot]()
    sc = bpy.context.scene
    if '--still' in opt:
        tick(float(opt['--still'])); sc.render.filepath = opt['--out']
        t0 = time.time(); bpy.ops.render.render(write_still=True); print('STILL', shot, round(time.time() - t0, 1), 's')
    else:
        out = opt['--out']; os.makedirs(out, exist_ok=True)
        n = int(round(dur * FPS)); f0 = int(opt.get('--f0', 0)); f1 = int(opt.get('--f1', n))
        for f in range(f0, f1):
            fp = os.path.join(out, 'f%04d.png' % f)
            if os.path.exists(fp): continue
            tick(f / FPS); sc.render.filepath = fp
            t0 = time.time(); bpy.ops.render.render(write_still=True); print('FRAME', shot, f, '/', n, round(time.time() - t0, 1), flush=True)
