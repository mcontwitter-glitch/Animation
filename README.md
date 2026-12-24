# 3D Animation Studio

Studio root: `/workspace/3d-studio/` (all durable folders use normal names; no `dist`/`build`/`out`/dot-folders).

| # | Tool | Version | Where | Run |
|---|------|---------|-------|-----|
| 01 | Blender MCP (MCP for Blender) | server mcp-for-blender 2.7.0 (pip `blender-mcp` 2.0.0 wrapper), addon 2.11 | `venv/`, repo clone `blender-mcp/` (addon.py), addon installed at `~/.config/blender/4.5/scripts/addons/blender_mcp.py` (enabled) | `pipeline/start_blender_mcp.sh` (stop: `--stop`), ping: `venv/bin/python pipeline/blender_mcp_ping.py` |
| 02 | Blender | 4.5.18 LTS | `/opt/blender` → `/usr/local/bin/blender` | `blender --background --python pipeline/blender_smoke.py` |
| 03 | MuJoCo | 4.2.0 (Python) | `venv/` | `venv/bin/python pipeline/mujoco_smoke.py` |
| 04 | GSAP | 3.x | `web/node_modules/gsap` | used in `web/main.js` |
| 05 | FFmpeg | 7.1.6 | `/usr/bin/ffmpeg`, `/usr/bin/ffprobe` | `ffmpeg -framerate 24 -i frames/f_%04d.png -c:v libx264 -pix_fmt yuv420p renders/out.mp4` |
| 06 | Godot | 4.8 stable | `/usr/local/bin/godot`, project `godot-project/` | `godot --headless --path godot-project --quit` |
| 07 | Three.js | 0.18x | `web/node_modules/three` | `cd web && npm run dev` → http://127.0.0.1:5173 |
| 08 | xAI SDK | 1.21.0 (Python) | `venv/` | `venv/bin/python pipeline/grok_director.py "brief"` (needs `XAI_API_KEY`) |
| 09 | Playwright | 1.66.1 + Chromium | `web/node_modules/playwright`, browsers `~/.cache/ms-playwright` | `cd web && npm run smoke` |

## Blender MCP
1. `pipeline/start_blender_mcp.sh` launches Blender (GUI; under Xvfb when there's no display). The enabled addon auto-starts its socket server on `127.0.0.1:9876`.
2. An MCP client talks to Blender through the stdio server `/workspace/3d-studio/venv/bin/mcp-for-blender` (env `BLENDER_HOST=127.0.0.1`, `BLENDER_PORT=9876`).
   Example MCP config: `{"mcpServers":{"blender":{"command":"/workspace/3d-studio/venv/bin/mcp-for-blender"}}}`
3. To reinstall/enable the addon: `venv/bin/mcp-for-blender install-addon`, then
   `blender --background --python-expr "import bpy; bpy.ops.preferences.addon_enable(module='blender_mcp'); bpy.ops.wm.save_userpref()"`

## Layout
```
3d-studio/
  README.md
  venv/             Python 3.13 env: blender-mcp / mcp-for-blender, mujoco, xai-sdk
  blender-mcp/      clone of github.com/ahujasid/blender-mcp (addon.py)
  pipeline/         start_blender_mcp.sh, blender_mcp_ping.py, blender_smoke.py, mujoco_smoke.py, grok_director.py
  scenes/           Blender .blend / exported scenes
  web/              Three.js + GSAP + Vite starter (index.html, main.js), Playwright smoke (smoke.mjs)
  godot-project/    minimal Godot 4 3D project (project.godot, main.tscn, main.gd)
  renders/          outputs: blender_smoke.png, studio_smoke_test.png, web_smoke_clip.mp4
```

## Typical flow
Model/animate in Blender (via MCP or scripts) → simulate physics in MuJoCo → render frames → `ffmpeg` to MP4; or export GLB → Three.js/GSAP web scene or Godot game → Playwright records/screenshots → `ffmpeg` encodes. Grok (`grok_director.py`) can write the shot list that drives the pipeline.
