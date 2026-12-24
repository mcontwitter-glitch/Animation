# MuJoCo smoke test: hinge pendulum, step physics, verify joint angle changes.
import mujoco
xml = """
<mujoco>
  <option gravity="0 0 -9.81" timestep="0.002"/>
  <worldbody>
    <body name="arm" pos="0 0 1">
      <joint name="hinge" type="hinge" axis="0 1 0"/>
      <geom type="capsule" fromto="0 0 0 0.5 0 0" size="0.04" mass="1"/>
    </body>
  </worldbody>
</mujoco>"""
m = mujoco.MjModel.from_xml_string(xml); d = mujoco.MjData(m)
d.qpos[0] = 1.2
start = float(d.qpos[0])
for _ in range(500):
    mujoco.mj_step(m, d)
end = float(d.qpos[0])
assert abs(end - start) > 1e-3, "joint did not move"
print(f"MUJOCO_SMOKE_OK mujoco {mujoco.__version__}: qpos {start:.4f} -> {end:.4f} after 500 steps (t={d.time:.3f}s)")
