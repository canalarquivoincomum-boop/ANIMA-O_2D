"""Utilitários de cena: render, mundo, câmera, luz."""
import bpy, math
from mathutils import Vector


def setup(w=540, h=960, samples=24, fps=12, engine='CYCLES'):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.render.engine = engine
    cy = sc.cycles
    cy.device = 'CPU'; cy.samples = samples; cy.use_denoising = True; cy.denoiser = 'OPENIMAGEDENOISE'
    cy.max_bounces = 4; cy.diffuse_bounces = 2; cy.glossy_bounces = 2
    sc.render.resolution_x, sc.render.resolution_y = w, h
    sc.render.resolution_percentage = 100
    sc.render.fps = fps
    sc.render.threads = 4
    sc.view_settings.view_transform = 'AgX'
    sc.view_settings.look = 'AgX - Medium High Contrast'
    return sc


def world(color=(0.5, 0.6, 0.8), strength=0.6, hdr=None, rot=0.0):
    sc = bpy.context.scene
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True
    nt = w.node_tree; nt.nodes.clear()
    out = nt.nodes.new('ShaderNodeOutputWorld'); bg = nt.nodes.new('ShaderNodeBackground')
    bg.inputs['Strength'].default_value = strength
    if hdr:
        env = nt.nodes.new('ShaderNodeTexEnvironment'); env.image = bpy.data.images.load(hdr)
        mp = nt.nodes.new('ShaderNodeMapping'); mp.inputs['Rotation'].default_value = (0, 0, math.radians(rot))
        tc = nt.nodes.new('ShaderNodeTexCoord')
        nt.links.new(tc.outputs['Generated'], mp.inputs['Vector']); nt.links.new(mp.outputs['Vector'], env.inputs['Vector'])
        nt.links.new(env.outputs['Color'], bg.inputs['Color'])
    else:
        bg.inputs['Color'].default_value = (*color, 1)
    nt.links.new(bg.outputs['Background'], out.inputs['Surface'])


def sun(rot=(50, 0, 30), energy=3.0, color=(1, 0.92, 0.8), angle=4):
    bpy.ops.object.light_add(type='SUN')
    s = bpy.context.object
    s.rotation_euler = tuple(math.radians(a) for a in rot)
    s.data.energy = energy; s.data.color = color; s.data.angle = math.radians(angle)
    return s


def area(loc, target, energy=200, size=2, color=(1, 1, 1)):
    bpy.ops.object.light_add(type='AREA', location=loc)
    a = bpy.context.object
    a.data.energy = energy; a.data.size = size; a.data.color = color
    d = Vector(target) - Vector(loc)
    a.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()
    return a


def camera(loc, target, lens=40, fstop=None, focus=None):
    bpy.ops.object.camera_add(location=loc)
    c = bpy.context.object
    d = Vector(target) - Vector(loc)
    c.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()
    c.data.lens = lens
    c.data.sensor_fit = 'VERTICAL'; c.data.sensor_height = 36
    if fstop:
        c.data.dof.use_dof = True
        c.data.dof.focus_distance = focus or (Vector(target) - Vector(loc)).length
        c.data.dof.aperture_fstop = fstop
    bpy.context.scene.camera = c
    return c


def box(name, loc, size, rgb, rough=0.7, rot=(0, 0, 0)):
    from chars import mat
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=tuple(math.radians(r) for r in rot))
    o = bpy.context.object; o.name = name; o.scale = size
    o.data.materials.append(mat(name + '_m', rgb, rough))
    return o
