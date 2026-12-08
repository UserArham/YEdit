#!/usr/bin/env python3
"""Validate local interface references and required YEdit project directories."""
from __future__ import annotations

import ast
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
REQUIRED_DIRS = ("assets", "src", "libraries", "tools", "include", "python")
PYTHON_FILES = ("python/stdlib.py", "python/__init__.py", "python/language_tools.py", "python/cli.py")


def main() -> int:
    missing_dirs = [name for name in REQUIRED_DIRS if not (ROOT / name).is_dir()]
    if missing_dirs:
        print("Missing directories: " + ", ".join(missing_dirs))
        return 1

    missing_python = [name for name in PYTHON_FILES if not (ROOT / name).is_file()]
    if missing_python:
        print("Missing Python implementation files: " + ", ".join(missing_python))
        return 1

    for name in PYTHON_FILES:
        try:
            ast.parse((ROOT / name).read_text(encoding="utf-8"), filename=name)
        except (SyntaxError, UnicodeError) as error:
            print(f"Invalid Python source in {name}: {error}")
            return 1

    sys.path.insert(0, str(ROOT))
    try:
        from python import analyze_source, detect_language
        expected = {
            "demo.y": "y", "demo.c": "c", "demo.h": "c-header",
            "demo.cpp": "cpp", "demo.hpp": "cpp-header",
            "demo.java": "java", "demo.hs": "haskell",
            "demo.fydey": "fydey", "demo.py": "python",
        }
        for filename, language in expected.items():
            if detect_language(filename) != language:
                print(f"Language detection failed for {filename}")
                return 1
        py_report = analyze_source("import json\nvalue = 42\n", "python")
        if not py_report["valid_syntax"] or "json" not in py_report["imports"]:
            print("Python AST inspection test failed.")
            return 1
        header_report = analyze_source("#include <stdio.h>\nint f(void) { return 0; }", "c-header")
        if "stdio.h" not in header_report["imports"] or header_report["errors"]:
            print("C header inspection test failed.")
            return 1
        samples = {
            "y": "int main() { return 0; }",
            "c": "int main(void) { return 0; }",
            "cpp": "int main() { int n = 1; n--; return n; }",
            "cpp-header": "class Widget { public: void run(); };",
            "java": "class Demo { public static void main(String[] args) {} }",
            "haskell": 'module Demo where\\nmain = putStrLn "ok" -- comment',
            "fydey": "function main() { return 0; }",
        }
        for language, sample in samples.items():
            report = analyze_source(sample, language)
            if report["errors"]:
                print(f"{language} lexical inspection test failed: {report['errors']}")
                return 1
    except (ImportError, ValueError, re.error) as error:
        print(f"Python language tooling test failed: {error}")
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
    print(f"Verified {len(REQUIRED_DIRS)} required directories, {len(PYTHON_FILES)} Python files, and {len(references)} interface references.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
