#!/usr/bin/env bash
# Start Blender (GUI under Xvfb if no display) with the MCP for Blender addon,
# which auto-starts its socket server on 127.0.0.1:9876.
# Usage: pipeline/start_blender_mcp.sh [--stop]
set -e
STUDIO=/workspace/3d-studio
PORT=${BLENDER_PORT:-9876}
if [ "${1:-}" = "--stop" ]; then pkill -f "blender" && echo "Blender stopped" || echo "Blender not running"; exit 0; fi
if ss -ltn 2>/dev/null | grep -q ":$PORT "; then
  echo "Blender MCP socket already listening on 127.0.0.1:$PORT"
else
  if [ -n "${DISPLAY:-}" ] && xdpyinfo >/dev/null 2>&1; then
    nohup blender > "$STUDIO/pipeline/blender_gui.log" 2>&1 &
  else
    nohup xvfb-run -a blender > "$STUDIO/pipeline/blender_gui.log" 2>&1 &
  fi
  for i in $(seq 1 30); do ss -ltn 2>/dev/null | grep -q ":$PORT " && break; sleep 1; done
fi
"$STUDIO/venv/bin/python" "$STUDIO/pipeline/blender_mcp_ping.py" "$PORT" >/dev/null && echo "Blender MCP ready on 127.0.0.1:$PORT"
# MCP client config (stdio) for an MCP-capable agent:
#   command: $STUDIO/venv/bin/mcp-for-blender   (env BLENDER_HOST=127.0.0.1 BLENDER_PORT=$PORT)
echo "MCP server command: $STUDIO/venv/bin/mcp-for-blender"
