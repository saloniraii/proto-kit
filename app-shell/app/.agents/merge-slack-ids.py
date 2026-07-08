#!/usr/bin/env python3
"""Merge slack-ids.json into teams-data.js (adds `slackId` per person)."""
import json
import re
from pathlib import Path

ROOT = Path("/Users/arapp/Claude Projects/Field Service UX")
TEAMS = ROOT / "teams-data.js"
MAP = ROOT / ".agents" / "slack-ids.json"

src = TEAMS.read_text()
m = re.search(r"(var TEAMS_DATA\s*=\s*)(\{.*\});", src, re.S)
header = src[: m.start()]
trailer = src[m.end():]
prefix = m.group(1)

teams = json.loads(m.group(2))
slack_ids = json.loads(MAP.read_text())["byEmail"]

updated = 0
missing = []
for cloud, members in teams.items():
    for p in members:
        email = p.get("email")
        sid = slack_ids.get(email) if email else None
        if sid:
            if p.get("slackId") != sid:
                p["slackId"] = sid
                updated += 1
        else:
            missing.append(f'{p["name"]} <{email}>')

new_src = header + prefix + json.dumps(teams, indent=2) + ";" + trailer
TEAMS.write_text(new_src)

print(f"Updated {updated} slackId fields in teams-data.js")
print(f"Missing slackId: {len(missing)}")
for s in missing[:5]:
    print(f"  - {s}")
