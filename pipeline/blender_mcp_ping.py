#!/usr/bin/env python3
"""Ping the MCP-for-Blender addon socket (127.0.0.1:9876) and print scene info."""
import json, socket, sys

host, port = "127.0.0.1", int(sys.argv[1]) if len(sys.argv) > 1 else 9876
s = socket.create_connection((host, port), timeout=10)
s.settimeout(30)
s.sendall(json.dumps({"type": "get_scene_info", "params": {}}).encode())
buf = b""
while True:
    chunk = s.recv(65536)
    if not chunk:
        break
    buf += chunk
    try:
        resp = json.loads(buf.decode())
        break
    except json.JSONDecodeError:
        continue
s.close()
print(json.dumps(resp, indent=2)[:1500])
sys.exit(0 if resp.get("status") == "success" else 1)
