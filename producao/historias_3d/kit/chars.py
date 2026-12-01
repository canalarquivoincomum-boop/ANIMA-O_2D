"""Elenco 3D estilizado, procedural (bpy). Sem rig com pesos: hierarquia de pivôs animada por keyframes.
Convenção: Z para cima; o personagem olha para -Y (de frente para a câmera padrão em -Y).
Uso: p = make_person('Marina', skin=..., hair=..., top=..., bottom=..., hairstyle='long'); pose(p, frame, head=(rx,ry,rz), ...)
"""
import bpy, math
from mathutils import Vector

_MATS = {}


def mat(name, rgb, rough=0.65, emit=0.0, spec=0.3):
    if name in _MATS:
        return _MATS[name]
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*rgb, 1)
    b.inputs['Roughness'].default_value = rough
    for k in ('Specular IOR Level', 'Specular'):
        if k in b.inputs:
            b.inputs[k].default_value = spec
            break
    if emit:
        b.inputs['Emission Color'].default_value = (*rgb, 1)
        b.inputs['Emission Strength'].default_value = emit
    _MATS[name] = m
    return m


def hexrgb(h):
    h = h.lstrip('#')
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple((x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4) for x in c)


def _ell(name, loc, scale, m, parent=None, seg=32, ring=16):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg, ring_count=ring, location=(0, 0, 0))
    o = bpy.context.object
    o.name = name
    o.scale = scale
    o.location = loc
    bpy.ops.object.shade_smooth()
    o.data.materials.append(m)
    if parent:
        o.parent = parent
    return o


def _empty(name, loc, parent=None):
    e = bpy.data.objects.new(name, None)
    bpy.context.collection.objects.link(e)
    e.location = loc
    if parent:
        e.parent = parent
    return e


def _outline_mat():
    if 'OUTLINE' in _MATS:
        return _MATS['OUTLINE']
    mm = bpy.data.materials.new('OUTLINE')
    mm.use_nodes = True
    nt = mm.node_tree
    nt.nodes.clear()
    out = nt.nodes.new('ShaderNodeOutputMaterial')
    dark = nt.nodes.new('ShaderNodeEmission')
    dark.inputs['Color'].default_value = (0.03, 0.02, 0.05, 1)
    dark.inputs['Strength'].default_value = 1.0
    tr = nt.nodes.new('ShaderNodeBsdfTransparent')
    geo = nt.nodes.new('ShaderNodeNewGeometry')
    mix = nt.nodes.new('ShaderNodeMixShader')
    # lado de trás do casco (normais invertidas) fica visível; o lado voltado para a câmera fica transparente
    lp = nt.nodes.new('ShaderNodeLightPath')
    inv = nt.nodes.new('ShaderNodeMath'); inv.operation = 'SUBTRACT'; inv.inputs[0].default_value = 1.0
    mx = nt.nodes.new('ShaderNodeMath'); mx.operation = 'MAXIMUM'
    nt.links.new(lp.outputs['Is Camera Ray'], inv.inputs[1])      # 1 se NÃO for raio de câmera (luz, sombra, reflexo)
    nt.links.new(geo.outputs['Backfacing'], mx.inputs[0])
    nt.links.new(inv.outputs['Value'], mx.inputs[1])
    nt.links.new(mx.outputs['Value'], mix.inputs['Fac'])
    nt.links.new(dark.outputs['Emission'], mix.inputs[1])
    nt.links.new(tr.outputs['BSDF'], mix.inputs[2])
    nt.links.new(mix.outputs['Shader'], out.inputs['Surface'])
    _MATS['OUTLINE'] = mm
    return mm


def outline(o, th=0.016):
    """Contorno de desenho: casco invertido (solidify com normais invertidas) com material que some de frente."""
    m = o.modifiers.new('ol', 'SOLIDIFY')
    m.thickness = th
    m.offset = 1
    m.use_flip_normals = True
    m.use_rim = False
    o.data.materials.append(_outline_mat())
    m.material_offset = len(o.data.materials) - 1


def make_person(name, skin='#e9b48f', hair='#2a1a14', top='#f2c230', bottom='#3b4a6b', shoes='#f2f2f2',
                hairstyle='long', glasses=False, height=1.0, eye='#2a1a14', hoodie=False):
    sk, ha, to, bo, shoe_m = mat(name + '_skin', hexrgb(skin), 0.55), mat(name + '_hair', hexrgb(hair), 0.45), \
        mat(name + '_top', hexrgb(top), 0.8), mat(name + '_bot', hexrgb(bottom), 0.8), mat(name + '_shoe', hexrgb(shoes), 0.5)
    P = {}
    root = _empty(name + '_root', (0, 0, 0))
    root.scale = (height, height, height)
    hips = _empty(name + '_hips', (0, 0, 0.78), root)
    P.update(root=root, hips=hips)
    # tronco
    torso = _ell(name + '_torso', (0, 0, 0.26), (0.205, 0.14, 0.30), to, hips)
    outline(torso)
    P['torso_mesh'] = torso
    spine = _empty(name + '_spine', (0, 0, 0.42), hips)  # pivô do tronco superior (cabeça/braços)
    P['spine'] = spine
    # pescoço + cabeça
    neck = _ell(name + '_neck', (0, 0, 0.07), (0.07, 0.07, 0.08), sk, spine)
    head = _empty(name + '_head', (0, 0, 0.16), spine)
    P['head'] = head
    skull = _ell(name + '_skull', (0, 0, 0.18), (0.255, 0.235, 0.27), sk, head, 48, 24)
    outline(skull, 0.018)
    P['skull'] = skull
    # orelhas
    for s in (-1, 1):
        _ell(name + '_ear', (s * 0.245, 0, 0.17), (0.04, 0.03, 0.055), sk, head)
    # olhos
    P['eyes'] = []
    for s in (-1, 1):
        eg = _empty(name + '_eye%d' % s, (s * 0.092, -0.205, 0.20), head)
        ball = _ell(name + '_eyeW', (0, 0, 0), (0.062, 0.03, 0.072), mat('eyewhite', (0.96, 0.96, 0.98), 0.3), eg)
        pup = _ell(name + '_pupil', (0, -0.022, 0), (0.036, 0.016, 0.044), mat(name + '_iris', hexrgb(eye), 0.25), eg)
        gl = _ell(name + '_glint', (0.012 * -s, -0.036, 0.016), (0.011, 0.006, 0.011), mat('glint', (1, 1, 1), 0.1, emit=3), eg, 12, 8)
        P['eyes'].append((eg, pup))
    # sobrancelhas
    P['brows'] = []
    for s in (-1, 1):
        bg = _empty(name + '_brow%d' % s, (s * 0.092, -0.215, 0.285), head)
        bpy.ops.mesh.primitive_cube_add(size=1)
        br = bpy.context.object
        br.name = name + '_browM'
        br.scale = (0.085, 0.018, 0.02)
        br.parent = bg
        bpy.ops.object.modifier_add(type='BEVEL')
        br.modifiers['Bevel'].width = 0.009
        br.modifiers['Bevel'].segments = 3
        bpy.ops.object.shade_smooth()
        br.data.materials.append(ha)
        P['brows'].append(bg)
    # nariz
    _ell(name + '_nose', (0, -0.235, 0.135), (0.035, 0.03, 0.03), sk, head)
    # boca: arco com shape keys
    mouth = _make_mouth(name, head)
    P['mouth'] = mouth
    # bochechas
    for s in (-1, 1):
        _ell(name + '_cheek', (s * 0.15, -0.2, 0.09), (0.045, 0.012, 0.028), mat(name + '_blush', hexrgb('#e57a6e'), 0.8), head)
    # cabelo
    _hair(name, head, ha, hairstyle, P)
    if glasses:
        gm = mat('glasses', hexrgb('#1b1d26'), 0.3)
        for s in (-1, 1):
            bpy.ops.mesh.primitive_torus_add(major_radius=0.085, minor_radius=0.011, location=(s * 0.092, -0.235, 0.20), rotation=(math.pi / 2, 0, 0))
            t = bpy.context.object
            t.scale = (1, 1, 1.05)
            t.parent = head
            bpy.ops.object.shade_smooth()
            t.data.materials.append(gm)
        bpy.ops.mesh.primitive_cube_add(size=1, location=(0, -0.238, 0.205))
        br = bpy.context.object
        br.scale = (0.05, 0.012, 0.012)
        br.parent = head
        br.data.materials.append(gm)
    # braços
    for s, side in ((-1, 'L'), (1, 'R')):
        sh = _empty(name + '_sh' + side, (s * 0.225, 0, 0.07), spine)
        up = _ell(name + '_up' + side, (0, 0, -0.14), (0.065, 0.065, 0.17), to, sh)
        outline(up, 0.012)
        el = _empty(name + '_el' + side, (0, 0, -0.29), sh)
        fo = _ell(name + '_fo' + side, (0, 0, -0.13), (0.055, 0.055, 0.15), sk if not hoodie else to, el)
        outline(fo, 0.012)
        hand = _ell(name + '_hand' + side, (0, 0, -0.29), (0.06, 0.05, 0.065), sk, el)
        P['sh' + side], P['el' + side], P['hand' + side] = sh, el, hand
    # pernas
    for s, side in ((-1, 'L'), (1, 'R')):
        hp = _empty(name + '_hp' + side, (s * 0.10, 0, -0.04), hips)
        ul = _ell(name + '_ul' + side, (0, 0, -0.19), (0.095, 0.095, 0.22), bo, hp)
        outline(ul, 0.012)
        kn = _empty(name + '_kn' + side, (0, 0, -0.38), hp)
        ll = _ell(name + '_ll' + side, (0, 0, -0.18), (0.08, 0.08, 0.21), bo, kn)
        outline(ll, 0.012)
        ft = _ell(name + '_ft' + side, (0, -0.045, -0.37), (0.075, 0.135, 0.06), shoe_m, kn)
        outline(ft, 0.012)
        P['hp' + side], P['kn' + side] = hp, kn
    # quadril (calça)
    pel = _ell(name + '_pelvis', (0, 0, -0.02), (0.20, 0.135, 0.13), bo, hips)
    outline(pel)
    return P


def _make_mouth(name, head):
    """Arco de boca com shape keys: smile, frown, open, o."""
    n = 9
    me = bpy.data.meshes.new(name + '_mouthmesh')
    verts, faces = [], []
    w = 0.07
    for i in range(n):
        x = -w + 2 * w * i / (n - 1)
        verts += [(x, 0, 0.012), (x, 0, -0.012)]
    for i in range(n - 1):
        a = 2 * i
        faces.append((a, a + 2, a + 3, a + 1))
    me.from_pydata(verts, [], faces)
    me.update()
    ob = bpy.data.objects.new(name + '_mouth', me)
    bpy.context.collection.objects.link(ob)
    ob.parent = head
    ob.location = (0, -0.228, 0.065)
    ob.rotation_euler = (math.radians(-8), 0, 0)
    ob.data.materials.append(mat('mouth', (0.35, 0.05, 0.08), 0.5))
    ob.shape_key_add(name='Basis')

    def key(nm, fn):
        k = ob.shape_key_add(name=nm)
        for i in range(n):
            u = i / (n - 1) * 2 - 1  # -1..1
            for j, sgn in ((2 * i, 1), (2 * i + 1, -1)):
                x, y, z = verts[j]
                dx, dz = fn(u, sgn)
                k.data[j].co = (x + dx, y, z + dz)
        k.slider_min, k.slider_max = 0, 1
    key('smile', lambda u, s: (0, 0.03 * u * u + 0.004 * s))
    key('frown', lambda u, s: (0, -0.03 * u * u - 0.004 * s))
    key('open', lambda u, s: (0, 0.05 * s * (1 - u * u) + 0.0))
    key('o', lambda u, s: (-0.04 * u, 0.03 * s * (1 - u * u) * 1.2))
    return ob


def _hair(name, head, ha, style, P):
    def blob(loc, sc, par=head):
        o = _ell(name + '_hairb', loc, sc, ha, par)
        outline(o, 0.010)
        return o
    if style == 'long':
        blob((0, 0.035, 0.235), (0.285, 0.26, 0.255))        # calota
        blob((0, 0.14, 0.04), (0.27, 0.12, 0.34))            # volume atrás
        for s in (-1, 1):
            blob((s * 0.235, 0.0, 0.07), (0.055, 0.07, 0.24))  # mechas laterais
        blob((0.0, -0.17, 0.335), (0.24, 0.08, 0.06))        # franja
    elif style == 'short':
        blob((0, 0.03, 0.24), (0.275, 0.25, 0.235))
        blob((0.03, -0.17, 0.35), (0.18, 0.07, 0.055))
    elif style == 'messy':
        blob((0, 0.02, 0.24), (0.28, 0.255, 0.24))
        for i, (x, y, z, r) in enumerate([(-0.12, -0.1, 0.40, 0.075), (0.02, -0.08, 0.44, 0.08), (0.13, -0.05, 0.40, 0.07), (-0.2, 0.0, 0.34, 0.07), (0.2, 0.02, 0.34, 0.07)]):
            blob((x, y, z), (r, r, r))
    elif style == 'bun':
        blob((0, 0.03, 0.24), (0.28, 0.25, 0.24))
        blob((0, 0.05, 0.47), (0.11, 0.11, 0.11))
        blob((0.0, -0.17, 0.335), (0.22, 0.07, 0.05))


# ---------------- animação ----------------
_RIG = {  # nome da parte -> (chave em P)
    'head': 'head', 'spine': 'spine', 'hips': 'hips', 'root': 'root',
    'shL': 'shL', 'shR': 'shR', 'elL': 'elL', 'elR': 'elR',
    'hpL': 'hpL', 'hpR': 'hpR', 'knL': 'knL', 'knR': 'knR',
}


def pose(P, frame, loc=None, rot_z=None, expr=None, look=None, blink=False, interp='BEZIER', **parts):
    """Define pose e insere keyframes. parts: nome=(rx,ry,rz) em graus. expr: dict shape keys {'smile':1}.
    look: (dx,dz) deslocamento das pupilas. loc: posição do root; rot_z: giro do root (graus)."""
    if loc is not None:
        P['root'].location = loc
        P['root'].keyframe_insert('location', frame=frame)
    if rot_z is not None:
        P['root'].rotation_euler[2] = math.radians(rot_z)
        P['root'].keyframe_insert('rotation_euler', frame=frame, index=2)
    for k, v in parts.items():
        o = P[_RIG[k]]
        o.rotation_euler = tuple(math.radians(a) for a in v)
        o.keyframe_insert('rotation_euler', frame=frame)
    if expr is not None:
        mo = P['mouth']
        for kb in mo.data.shape_keys.key_blocks[1:]:
            kb.value = expr.get(kb.name, 0.0)
            kb.keyframe_insert('value', frame=frame)
    if look is not None:
        for eg, pup in P['eyes']:
            pup.location = (look[0] * 0.025, -0.022, look[1] * 0.025)
            pup.keyframe_insert('location', frame=frame)
    for eg, pup in P['eyes']:
        eg.scale = (1, 1, 0.08 if blink else 1)
        eg.keyframe_insert('scale', frame=frame)


def brows(P, frame, raise_=0.0, tilt=0.0):
    """raise_ em metros (0..0.03), tilt em graus (positivo = bravo/ preocupado interno)."""
    for s, b in zip((-1, 1), P['brows']):
        b.location = (s * 0.092, -0.215, 0.285 + raise_)
        b.rotation_euler = (0, math.radians(-s * tilt), 0)
        b.keyframe_insert('location', frame=frame)
        b.keyframe_insert('rotation_euler', frame=frame)


def _unused():
    for a in bpy.data.actions:
        for fc in a.fcurves if hasattr(a, 'fcurves') else []:
            pass


# ---------- modo direto (sem keyframes): tudo função do tempo ----------
def put(P, loc=None, yaw=None, expr=None, look=None, blink=False, **parts):
    if loc is not None:
        P['root'].location = loc
    if yaw is not None:
        P['root'].rotation_euler = (0, 0, math.radians(yaw))
    for k, v in parts.items():
        P[_RIG[k]].rotation_euler = tuple(math.radians(a) for a in v)
    if expr is not None:
        for kb in P['mouth'].data.shape_keys.key_blocks[1:]:
            kb.value = expr.get(kb.name, 0.0)
    if look is not None:
        for eg, pup in P['eyes']:
            pup.location = (look[0] * 0.025, -0.022, look[1] * 0.025)
    for eg, pup in P['eyes']:
        eg.scale = (1, 1, 0.08 if blink else 1)


def put_brows(P, raise_=0.0, tilt=0.0, l=None, r=None):
    for i, (s, b) in enumerate(zip((-1, 1), P['brows'])):
        rr = raise_ if (l if i == 0 else r) is None else (l if i == 0 else r)
        b.location = (s * 0.092, -0.215, 0.285 + rr)
        b.rotation_euler = (0, math.radians(-s * tilt), 0)


def is_blink(t, phase=0.0, period=3.3):
    return ((t + phase) % period) < 0.13


def backpack(P, name, rgb='#3f9b5a'):
    m = mat(name + '_bp', hexrgb(rgb), 0.7)
    b = _ell(name + '_bag', (0, 0.17, 0.06), (0.17, 0.09, 0.22), m, P['spine'])
    outline(b, 0.012)
    for s in (-1, 1):
        _ell(name + '_strap', (s * 0.11, -0.055, 0.05), (0.025, 0.03, 0.2), m, P['spine'])
    return b


def walk_parts(dist, amp=1.0, lean=4.0):
    ph = dist * 2 * math.pi / 0.95
    sn = math.sin(ph)
    kL = 10 + 30 * max(0.0, math.sin(ph + 1.8)); kR = 10 + 30 * max(0.0, math.sin(ph + 1.8 + math.pi))
    return dict(hpL=(-30 * sn * amp, 0, 0), hpR=(30 * sn * amp, 0, 0), knL=(kL * amp, 0, 0), knR=(kR * amp, 0, 0),
                shL=(24 * sn * amp, 0, 6), shR=(-24 * sn * amp, 0, -6), elL=(-18 - 14 * max(0, -sn) * amp, 0, 0), elR=(-18 - 14 * max(0, sn) * amp, 0, 0),
                spine=(lean, 0, 3 * sn)), 0.03 * abs(math.cos(ph))


IDLE = dict(hpL=(0, 0, 2), hpR=(0, 0, -2), knL=(0, 0, 0), knR=(0, 0, 0), shL=(0, 0, 7), shR=(0, 0, -7), elL=(-8, 0, 0), elR=(-8, 0, 0), spine=(0, 0, 0), head=(0, 0, 0), hips=(0, 0, 0))
SIT = dict(hpL=(-84, 0, 4), hpR=(-84, 0, -4), knL=(86, 0, 0), knR=(86, 0, 0))
