#!/usr/bin/env python3
"""Grok director: ask Grok (xAI SDK) for a shot list / scene plan for the 3D studio.

Reads XAI_API_KEY from the environment (never printed or stored).
Usage: venv/bin/python pipeline/grok_director.py "60s video of a Lil Foot using a vending machine"
Output: pipeline/shotlist.json
"""
import json, os, sys
from pathlib import Path

MODEL = os.getenv("XAI_MODEL", "grok-4")
OUT = Path(__file__).parent / "shotlist.json"

SYSTEM = (
    "You are a 3D animation director. Return ONLY JSON: "
    '{"title": str, "duration_s": number, "shots": [{"id": int, "start_s": number, '
    '"end_s": number, "description": str, "camera": str, "tool": "blender|mujoco|three|godot"}]}'
)

def main() -> int:
    brief = " ".join(sys.argv[1:]) or "A 10 second turntable shot of a red vinyl toy character."
    if not os.getenv("XAI_API_KEY"):
        print("XAI_API_KEY is not set. Add it as a secret, then re-run. (SDK import OK)")
        return 2
    from xai_sdk import Client
    from xai_sdk.chat import system, user
    chat = Client().chat.create(model=MODEL)
    chat.append(system(SYSTEM)); chat.append(user(brief))
    text = chat.sample().content.strip().removeprefix("```json").removesuffix("```").strip()
    OUT.write_text(json.dumps(json.loads(text), indent=2))
    print(f"Wrote {OUT}")
    return 0

if __name__ == "__main__":
    raise SystemExit(main())
