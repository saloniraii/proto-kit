#!/usr/bin/env python3
"""
Post-edit hook: warns if a .tsx file has excessive inline styles.
Triggered after Edit/Write on .tsx files.
"""

import sys
import json
import re

def main():
    input_data = json.loads(sys.stdin.read())
    file_path = input_data.get("tool_input", {}).get("file_path", "")

    if not file_path.endswith(".tsx"):
        return

    try:
        with open(file_path, "r") as f:
            content = f.read()
    except (FileNotFoundError, PermissionError):
        return

    inline_count = len(re.findall(r"style=\{\{", content))

    if inline_count > 3:
        print(
            f"⚠️  {file_path} has {inline_count} inline styles. "
            f"Consider moving them to a .module.css file. "
            f"Only dynamic CSS variables should use inline styles.",
            file=sys.stderr,
        )


if __name__ == "__main__":
    main()
