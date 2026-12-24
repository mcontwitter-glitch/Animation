# Headless Blender smoke test: build a lit scene, render one PNG.
# Run: blender --background --python pipeline/blender_smoke.py
import bpy
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.mesh.primitive_monkey_add(location=(0, 0, 1))
obj = bpy.context.object
m = bpy.data.materials.new("Red"); m.use_nodes = True
m.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = (0.8, 0.05, 0.05, 1)
obj.data.materials.append(m)
bpy.ops.mesh.primitive_plane_add(size=10)
bpy.ops.object.light_add(type="AREA", location=(3, -3, 6)); bpy.context.object.data.energy = 800
bpy.ops.object.camera_add(location=(5, -5, 4), rotation=(1.1, 0, 0.785))
sc = bpy.context.scene
sc.camera = bpy.context.object
sc.render.engine = "CYCLES"; sc.cycles.device = "CPU"; sc.cycles.samples = 16
sc.render.resolution_x = 640; sc.render.resolution_y = 360
sc.render.filepath = "/workspace/3d-studio/renders/blender_smoke.png"
bpy.ops.render.render(write_still=True)
print("BLENDER_SMOKE_OK", bpy.app.version_string)
