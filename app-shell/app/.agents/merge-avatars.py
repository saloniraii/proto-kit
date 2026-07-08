#!/usr/bin/env python3
"""Merge avatars-map.json into teams-data.js (sets per-person `photo` field)."""
import json
import os
import re
from pathlib import Path

ROOT = Path("/Users/arapp/Claude Projects/Field Service UX")
TEAMS = ROOT / "teams-data.js"
MAP = ROOT / ".agents" / "avatars-map.json"

src = TEAMS.read_text()
m = re.search(r"(var TEAMS_DATA\s*=\s*)(\{.*\});", src, re.S)
header = src[: m.start()]
trailer = src[m.end():]
prefix = m.group(1)

teams = json.loads(m.group(2))
avatars = json.loads(MAP.read_text())["byEmail"]

updated = 0
missing = []
for cloud, members in teams.items():
    for p in members:
        email = p.get("email")
        if not email:
            continue
        path = avatars.get(email)
        if path:
            full = ROOT / path
            if full.exists() and full.stat().st_size > 0:
                if p.get("photo") != path:
                    p["photo"] = path
                    updated += 1
                continue
        missing.append(f'{p["name"]} <{email}>')

new_src = header + prefix + json.dumps(teams, indent=2) + ";" + trailer
TEAMS.write_text(new_src)

print(f"Updated {updated} photo fields in teams-data.js")
print(f"Without avatar: {len(missing)}")
if missing[:5]:
    print("Sample missing:")
    for s in missing[:5]:
        print(f"  - {s}")
