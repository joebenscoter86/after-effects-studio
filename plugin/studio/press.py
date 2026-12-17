"""Comp Room press. Run in background with --factory-startup, --disable-autoexec.
Use -- build for a fresh scene or -- revise on the previous, verified .blend.
Reopen the result with -- render for the transparent beauty and ID plates.
"""
import bpy
import hashlib
import json
import sys
from pathlib import Path
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view

root = Path(__file__).resolve().parent
scene = bpy.context.scene
output = root / "press.blend"
args = sys.argv[sys.argv.index("--")+1:]
source = "__ACTION_HASH__"
sound = "__MIX_HASH__"


def check(ok, why):
    if not ok:
        raise RuntimeError(why)


def digest(path):
    check(path.is_file() and not path.is_symlink(), "Missing or indirect file")
    return hashlib.sha256(path.read_bytes()).hexdigest()


check(bpy.app.background and args in (["build"], ["revise"], ["render"], ["proof"]), "Use background mode and one command")
check(digest(root/"action.json") == source and digest(root/"mix.wav") == sound, "Changed action or mix")
data = json.loads((root/"action.json").read_bytes())
job, parts, poses = data["job"], data["parts"], data["poses"]
labels = ["Rubber", "Enamel", "Alloy", "Chrome", "Stock", "Ink", "Vermilion", "Brass"]
rgb = {"base": (1,0,0), "feet": (1,0,0), "tower": (1,0,0), "bridge": (1,0,0), "rear": (1,0,0),
       "die": (0,1,0), "piston": (0,1,0), "arm": (0,1,0), "spring": (0,1,0),
       "imprint": (0,0,1), "card": (0,0,1)}


def at(v):
    return Vector((v[0], -v[2], v[1]))


def link(name, block, p):
    obj = bpy.data.objects.new(name, block)
    scene.collection.objects.link(obj)
    obj.location = p
    return obj


def finish(i, create):
    name = labels[i]
    m = bpy.data.materials.new(name) if create else bpy.data.materials[name]
    m.use_nodes = True
    node = m.node_tree.nodes.get("Principled BSDF")
    r,g,b,metal,rough = data["materials"][i]
    m.diffuse_color = [pow(x/255, 2.2) for x in (r,g,b)] + [1]
    node.inputs["Base Color"].default_value = m.diffuse_color
    node.inputs["Metallic"].default_value = metal
    node.inputs["Roughness"].default_value = rough


def part(name):
    info = parts[name]
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata([at(v) for v in info["xyz"]], [], [f[:3] for f in info["tris"]])
    for label in labels:
        mesh.materials.append(bpy.data.materials[label])
    mesh.polygons.foreach_set("material_index", [f[3] for f in info["tris"]])
    mesh.update()
    obj = link(name, mesh, (0,0,0))
    obj.color = [*rgb[name],1]
    if name == "imprint":
        obj["label"] = job["title"]
        for f, hidden in [(job["hit"]-1, True), (job["hit"], False)]:
            obj.hide_render = hidden
            obj.keyframe_insert("hide_render", frame=f)
            obj.hide_viewport = hidden
            obj.keyframe_insert("hide_viewport", frame=f)
    if "keys" in info:
        obj.shape_key_add(name="Contact", from_mix=False)
        keys = mesh.shape_keys
        keys.use_relative = False
        for frame, xyz in info["keys"]:
            key = obj.shape_key_add(name="Frame %03d" % frame, from_mix=False)
            key.interpolation = "KEY_LINEAR"
            key.data.foreach_set("co", [a for x,y,z in xyz for a in (x,-z,y)])
            keys.eval_time = key.frame
            keys.keyframe_insert("eval_time",frame=frame)


def animate():
    cam = scene.camera
    for i, pose in enumerate(poses):
        view = pose["view"]
        eye = at(view["eye"])
        cam.location = eye
        cam.rotation_euler = (at(view["target"])-eye).to_track_quat("-Z","Y").to_euler()
        cam.data.lens = view["focal"]*36
        for key in ("location","rotation_euler"):
            cam.keyframe_insert(key,frame=i)
        for name in ("contact", "stock", "handle", "hinge"):
            obj = scene.objects[name]
            obj.location = at(pose["anchors"][name])
            obj.keyframe_insert("location",frame=i)


def build():
    check(not bpy.data.filepath, "Start with factory settings and no input file")
    bpy.ops.wm.read_factory_settings(use_empty=True)
    global scene
    scene = bpy.context.scene
    scene.name = "Press"
    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.samples = 8
    scene.cycles.use_denoising = True
    scene.cycles.max_bounces = 4
    scene.cycles.use_animated_seed = False
    scene.render.film_transparent = True
    scene.render.resolution_percentage = 100
    scene.render.resolution_x = job["width"]
    scene.render.resolution_y = job["height"]
    scene.render.fps = 30
    scene.render.use_sequencer = False
    scene.render.image_settings.file_format = "PNG"
    scene.render.image_settings.color_mode = "RGBA"
    scene.render.image_settings.color_depth = "8"
    scene.frame_start, scene.frame_end = 0, job["frames"]-1
    scene.world = bpy.data.worlds.new("Skylight")
    scene.world.color = (.17,.21,.28)
    for name, loc, power, size, color in [
        ("Window",(-3,-3,6),440,4,(1,.91,.78)), ("Rim",(2,1,5),630,3,(.78,.94,1)),
        ("Strip",(3,-4,2),145,2,(.94,.97,1)), ("Bounce",(-4,2,2),170,2,(1,.74,.52))]:
        lamp = bpy.data.lights.new(name,"AREA")
        lamp.energy, lamp.size, lamp.color = power, size, color
        o = link(name,lamp,loc)
        o.rotation_euler = (Vector((0,0,1.4))-o.location).to_track_quat("-Z","Y").to_euler()
    for i in range(len(labels)):
        finish(i, True)
    for name in parts:
        part(name)
    bpy.ops.mesh.primitive_plane_add(size=50)
    floor = bpy.context.object
    floor.name = "Ground"
    floor.is_shadow_catcher = True
    camera = bpy.data.cameras.new("Orbit")
    camera.sensor_fit = "HORIZONTAL"
    camera.sensor_width = 36
    scene.camera = link("Orbit",camera,(0,0,0))
    for name in ("stock","contact","handle","hinge"):
        link(name,None,(0,0,0)).empty_display_size = .05
    animate()
    scene.sequence_editor_create().strips.new_sound("Impact",str(root/"mix.wav"),1,0)


def previous():
    path = Path(bpy.data.filepath)
    check(path.name == "press.blend" and path.resolve() == path, "Reopen the saved local source")
    record = json.loads((path.parent/"source.json").read_bytes())
    check(digest(path) == record["blend"] and scene.get("action") == record["action"] and
          digest(path.parent/"mix.wav") == record["sound"], "Changed source. Keep it and review edits first.")
    return record


def revise():
    old = previous()["job"]
    check(old["revision"] < job["revision"] and all(old[k] == job[k] for k in old if k not in
          ("title","hit","finish","revision")), "Advance a compatible revision")
    for i in (1,2):
        if old["finish"] != job["finish"]:
            finish(i, False)
    if old["hit"] != job["hit"] or old["title"] != job["title"]:
        for name, p in parts.items():
            if name == "imprint" or ("keys" in p and old["hit"] != job["hit"]):
                bpy.data.objects.remove(scene.objects[name],do_unlink=True)
                part(name)
    if old["hit"] != job["hit"]:
        animate()
    strip = scene.sequence_editor.strips["Impact"]
    strip.sound = bpy.data.sounds.load(str(root/"mix.wav"),check_existing=False)


def save_source():
    check(not output.exists() and not (root/"source.json").exists(), "Use a fresh folder")
    if args[0] == "build":
        build()
    else:
        revise()
    scene["action"] = source
    scene["hit"] = job["hit"]
    scene.frame_set(0)
    scene.render.filepath = "//preview/"
    scene.sequence_editor.strips["Impact"].sound.filepath = "//mix.wav"
    bpy.ops.wm.save_as_mainfile(filepath=str(output),relative_remap=False,compress=True)
    with (root/"source.json").open("x") as f:
        json.dump(dict(blend=digest(output),action=source,sound=sound,job=job,version=bpy.app.version_string),f)


def render():
    record = previous()
    check(Path(bpy.data.filepath) == output and record["action"] == source and record["sound"] == sound,
          "Reopen this revision")
    check(Path(bpy.path.abspath(scene.sequence_editor.strips["Impact"].sound.filepath)).resolve() == root/"mix.wav",
          "Relink the exact sound")
    test = args[0] == "proof"
    folder = root / ("proof" if test else "plates")
    folder.mkdir()
    frames = [0,job["hit"],scene.frame_end] if test else range(job["frames"])
    anchors = []
    scene.render.use_persistent_data = True
    for layer in ("beauty","groups"):
        if layer == "groups":
            # Red is fixed housing, green is moving hardware, blue is the stock.
            scene.objects["Ground"].hide_render = True
            scene.cycles.samples = 1
            scene.cycles.use_denoising = False
            scene.view_settings.view_transform = "Raw"
            m = bpy.data.materials.new("Groups")
            m.use_nodes = True
            nodes = m.node_tree.nodes
            color = nodes.new("ShaderNodeObjectInfo").outputs["Color"]
            emit = nodes.new("ShaderNodeEmission")
            m.node_tree.links.new(color,emit.inputs[0])
            m.node_tree.links.new(emit.outputs[0],nodes.get("Material Output").inputs["Surface"])
            bpy.context.view_layer.material_override = m
        (folder/layer).mkdir()
        for f in frames:
            scene.frame_set(f)
            if layer == "beauty":
                row = {}
                for k in ("stock","contact","handle","hinge"):
                    p = world_to_camera_view(scene,scene.camera,scene.objects[k].matrix_world.translation)
                    row[k] = [p.x,1-p.y]
                row["bottom"] = min(v.co.z for v in scene.objects["die"].evaluated_get(bpy.context.evaluated_depsgraph_get()).data.vertices)
                row["imprint"] = not scene.objects["imprint"].hide_render
                anchors.append(row)
            scene.render.filepath = str(folder/layer/("%04d.png" % f))
            bpy.ops.render.render(write_still=True)
    with (folder/"passes.json").open("x") as f:
        hashes = {p.relative_to(folder).as_posix():digest(p) for p in sorted(folder.glob("*/*.png"))}
        json.dump(dict(**record,anchors=anchors,files=hashes),f)


if args[0] in ("build","revise"):
    save_source()
else:
    render()
