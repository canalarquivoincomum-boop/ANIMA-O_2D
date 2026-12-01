"""Cenários modulares do canal (corredor de escola, janela de sala, escada do pátio)."""
import bpy, math
from chars import mat, hexrgb, _ell
from cena import box


def _checker(name, c1, c2, scale=24, rough=0.4):
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; b = nt.nodes['Principled BSDF']
    ck = nt.nodes.new('ShaderNodeTexChecker'); ck.inputs['Scale'].default_value = scale
    ck.inputs['Color1'].default_value = (*c1, 1); ck.inputs['Color2'].default_value = (*c2, 1)
    tc = nt.nodes.new('ShaderNodeTexCoord'); nt.links.new(tc.outputs['Object'], ck.inputs['Vector'])
    nt.links.new(ck.outputs['Color'], b.inputs['Base Color']); b.inputs['Roughness'].default_value = rough
    return m


def plane(name, loc, size, rgb, rough=0.7, rot=(0, 0, 0), emit=0.0, m=None):
    bpy.ops.mesh.primitive_plane_add(size=1, location=loc, rotation=tuple(math.radians(r) for r in rot))
    o = bpy.context.object; o.name = name; o.scale = (size[0], size[1], 1)
    o.data.materials.append(m or mat(name + '_m', rgb, rough, emit=emit))
    return o


def text3d(txt, loc, size, rgb, rot=(90, 0, 0), name='txt'):
    bpy.ops.object.text_add(location=loc, rotation=tuple(math.radians(r) for r in rot))
    t = bpy.context.object; t.data.body = txt; t.data.size = size; t.data.align_x = 'CENTER'; t.data.align_y = 'CENTER'
    t.data.extrude = 0.002
    t.data.materials.append(mat(name + '_m', rgb, 0.5))
    return t


def hallway(length=14, number='214', locker_y=3.0, side=-1):
    """Corredor ao longo de +Y, largura 3.4 (x de -1.7 a 1.7). Armários na parede esquerda (side=-1) e direita."""
    from chars import hexrgb as hx
    floor = plane('piso', (0, length / 2 - 3, 0), (3.4, length + 6), (0, 0, 0), m=_checker('piso_m', hx('#c8c1a9'), hx('#a9a38b'), 10))
    floor.scale = (3.4, length + 6, 1)
    box('teto', (0, length / 2 - 3, 2.9), (3.4, length + 6, 0.1), hx('#e9e6da'))
    box('paredeL', (-1.72, length / 2 - 3, 1.45), (0.1, length + 6, 2.9), hx('#cdd9b8'))
    box('paredeR', (1.72, length / 2 - 3, 1.45), (0.1, length + 6, 2.9), hx('#cdd9b8'))
    box('fundo', (0, length - 3, 1.45), (3.4, 0.1, 2.9), hx('#e9e1c9'))
    # faixa de rodapé
    box('rodapeL', (-1.68, length / 2 - 3, 0.07), (0.05, length + 6, 0.14), hx('#7d8a6a'))
    box('rodapeR', (1.68, length / 2 - 3, 0.07), (0.05, length + 6, 0.14), hx('#7d8a6a'))
    # armários (esquerda e direita)
    cols = ['#3f7ea6', '#3f7ea6', '#d9894b', '#3f7ea6', '#3f7ea6', '#4f9b78']
    for s in (-1, 1):
        for i in range(int(length / 0.55)):
            y = -2.5 + i * 0.55
            c = hx(cols[(i * 7 + (3 if s == 1 else 0)) % len(cols)] if False else '#3f7ea6')
            door = box('arm', (s * 1.55, y, 1.0), (0.32, 0.5, 1.9), c, 0.45)
            box('arm_vent', (s * 1.385, y, 1.65), (0.02, 0.26, 0.05), hx('#23506b'))
            box('arm_vent', (s * 1.385, y, 1.74), (0.02, 0.26, 0.05), hx('#23506b'))
            box('arm_puxador', (s * 1.38, y + 0.16, 1.0), (0.04, 0.04, 0.14), hx('#c6cbd1'), 0.25)
    # placa do armário
    text3d(number, (-1.375, locker_y, 1.50), 0.09, hx('#f5f5f0'), rot=(90, 0, 90), name='placa')
    # portas ao fundo
    box('porta', (0, length - 2.93, 1.0), (1.2, 0.05, 2.0), hx('#8a5a3a'), 0.6)
    # luzes de teto
    for i in range(4):
        y = 1.0 + i * 3.4
        bpy.ops.object.light_add(type='AREA', location=(0, y, 2.82)); a = bpy.context.object
        a.data.energy = 220; a.data.size = 1.6; a.data.shape = 'RECTANGLE'; a.data.size_y = 0.4; a.data.color = (1, 0.97, 0.88)
        box('luminaria', (0, y, 2.85), (1.6, 0.4, 0.03), (1, 1, 0.9), 0.2).data.materials[0] = mat('lamp_em', (1, 0.97, 0.88), 0.3, emit=4)
    return locker_y


def bilhete(loc, rot_z=0.0, name='bilhete'):
    """Papel branco com linhas de letra (preso na porta do armário)."""
    o = plane(name, loc, (0.16, 0.2), (0.97, 0.97, 0.94), 0.8, rot=(90, 0, 90 + rot_z))
    o.location = loc
    for i in range(4):
        w = 0.1 - (0.03 if i == 3 else 0)
        box(name + '_l', (loc[0] + 0.002, loc[1] - 0.05 + (0.05 - w) / 2 * 0, loc[2] + 0.055 - i * 0.034), (0.002, w, 0.007), (0.12, 0.2, 0.55), 0.8)
    return o


def window_wall(loc=(0, 4, 1.5), w=3.0, h=2.2, rain=False):
    """Parede com janela grande olhando para -Y; fundo (lado de fora) separado."""
    from chars import hexrgb as hx
    box('parede_j', (loc[0], loc[1], loc[2]), (w, 0.2, h + 1), hx('#e5dcc4'))
    # moldura
    for dx in (-w / 2 + 0.3, 0, w / 2 - 0.3):
        pass
    glass = mat('vidro', (0.7, 0.85, 1.0), 0.05)
    return None


def stairs(n=5, w=3.4, d=0.45, hgt=0.22, loc=(0, 3, 0)):
    from chars import hexrgb as hx
    for i in range(n):
        box('degrau', (loc[0], loc[1] + i * d, loc[2] + (i + 0.5) * hgt), (w, d, hgt), hx('#b9b4a8'), 0.8)


def tree(loc, h=3.0, r=1.1):
    from chars import hexrgb as hx
    bpy.ops.mesh.primitive_cylinder_add(radius=0.12, depth=h * 0.6, location=(loc[0], loc[1], h * 0.3))
    t = bpy.context.object; t.data.materials.append(mat('tronco', hx('#6a4a32'), 0.9)); bpy.ops.object.shade_smooth()
    for dx, dy, dz, s in ((0, 0, h * 0.8, r), (0.5, 0.2, h * 0.65, r * 0.7), (-0.5, -0.1, h * 0.7, r * 0.75)):
        _ell('copa', (loc[0] + dx, loc[1] + dy, dz), (s, s, s * 0.85), mat('copa', hx('#5e9c5b'), 0.8))
