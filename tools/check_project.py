#!/usr/bin/env python3
"""Validate local interface references and required YEdit project directories."""
from __future__ import annotations

import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
REQUIRED_DIRS = ("assets", "src", "libraries", "tools", "include", "python")


def main() -> int:
    missing_dirs = [name for name in REQUIRED_DIRS if not (ROOT / name).is_dir()]
    if missing_dirs:
        print("Missing directories: " + ", ".join(missing_dirs))
        return 1

    html = (ROOT / "index.html").read_text(encoding="utf-8")
    references = re.findall(r'''(?:src|href)=["']([^"']+)["']''', html)
    missing = []
    for reference in references:
        if reference.startswith(("https://", "http://", "data:", "#")):
            continue
        local_path = reference.split("?", 1)[0].split("#", 1)[0]
        if local_path and not (ROOT / local_path).is_file():
            missing.append(reference)

    if missing:
        print("Broken local references in index.html:")
        for reference in missing:
            print(f"  - {reference}")
        return 1

    print("YEdit project check passed.")
    print(f"Verified {len(REQUIRED_DIRS)} required directories and {len(references)} interface references.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
