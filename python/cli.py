"""Command-line interface for YEdit's safe source inspection."""
from __future__ import annotations
import argparse
import json
import sys
from pathlib import Path
from .language_tools import analyze_source, detect_language

def main() -> int:
    parser = argparse.ArgumentParser(description="Inspect YEdit source files without executing them.")
    parser.add_argument("file", help="Source file to inspect")
    parser.add_argument("--language", help="Override automatic language detection")
    parser.add_argument("--tokens", action="store_true", help="Include token details in JSON output")
    args = parser.parse_args()
    path = Path(args.file)
    language = detect_language(path.name, args.language)
    if not language:
        parser.error("Could not detect the file language; pass --language.")
    try:
        report = analyze_source(path.read_text(encoding="utf-8"), language, str(path))
    except (OSError, UnicodeError, ValueError) as error:
        print("YEdit:", error, file=sys.stderr)
        return 2
    if not args.tokens:
        report.pop("tokens", None)
    print(json.dumps(report, indent=2, ensure_ascii=False))
    return 0 if report.get("valid_syntax") is not False and not report.get("errors") else 1

if __name__ == "__main__":
    raise SystemExit(main())
