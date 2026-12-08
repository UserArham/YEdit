# Python integration

The Python package adds source-inspection functionality to YEdit. It uses Python's built-in standard library only; no third-party packages or `pip install` are required.

## Supported file types

| File(s) | Language handling |
|---|---|
| `.py` | Python AST syntax validation and token inspection |
| `.y` | Y language (C-style lexical inspection) |
| `.c` | Regular C source |
| `.h` | C header source |
| `.cpp`, `.cc`, `.cxx`, `.ypp` | C++ source |
| `.hpp`, `.hh` | C++ header source |
| `.java`, `.yp` | Java / Y+ source |
| `.hs`, `.lhs` | Haskell source |
| `.fydey` | FydeY's H-style syntax |

## Python API

```python
from python import analyze_source, detect_language

language = detect_language("sample.cpp")
report = analyze_source("#include <iostream>\\nint main() { return 0; }", language)
print(report["imports"])
```

## Command line

```sh
python3 -m python.cli path/to/source.cpp --tokens
python3 -m python.cli path/to/module.py
```

Python files are parsed with the built-in `ast` module. The other language modes perform lexical token counting, include/import discovery, and delimiter checks. C headers (`.h`) and C++ headers (`.hpp` / `.hh`) are identified separately from regular source files. Haskell (`.hs`) is distinct from FydeY's H-style syntax (`.fydey`).

**Scope:** source is read as text and never executed. Python receives a real syntax parse; the other language inspectors are lightweight lexical helpers, not full grammar parsers or compilers. Browser editing and syntax highlighting are provided by CodeMirror; the Python analyzer runs locally through the CLI and is not a Python runtime embedded in the browser.
