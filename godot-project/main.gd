extends Node3D

func _ready() -> void:
	var cam := Camera3D.new()
	cam.position = Vector3(0, 2, 6)
	cam.look_at_from_position(cam.position, Vector3(0, 1, 0))
	add_child(cam)
	var light := DirectionalLight3D.new()
	light.rotation_degrees = Vector3(-50, 30, 0)
	add_child(light)
	var toy := MeshInstance3D.new()
	var mesh := CapsuleMesh.new()
	mesh.radius = 0.6
	mesh.height = 2.0
	toy.mesh = mesh
	toy.position.y = 1.0
	var mat := StandardMaterial3D.new()
	mat.albedo_color = Color(0.84, 0.16, 0.16)
	toy.material_override = mat
	add_child(toy)
	var floor_body := StaticBody3D.new()
	var floor_mesh := MeshInstance3D.new()
	floor_mesh.mesh = PlaneMesh.new()
	floor_body.add_child(floor_mesh)
	add_child(floor_body)
	print("GODOT_SCENE_OK ", Engine.get_version_info().string)
