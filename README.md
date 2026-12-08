# YEdit

**YEdit** is a browser-based editor for FydeY, Y, C, C headers, Y+, Java, Y++, C++, C++ headers, Haskell, and Python, with companion Python tools for safe source inspection.

## Project layout

```text
.
├── assets/
│   └── css/                 # Interface stylesheets
├── include/                 # Shared declarations and future include assets
├── libraries/               # Third-party dependency notes (CodeMirror)
├── python/                  # Python standard-library import support
│   ├── README.md
│   ├── __init__.py
│   ├── cli.py
│   ├── language_tools.py
│   └── stdlib.py
├── src/
│   └── js/
│       ├── core/             # Shared file utilities
│       ├── editor/           # Editor commands and UI behavior
│       └── languages/        # Language-specific tokenizers
├── tools/
│   ├── check_project.py      # Local path/layout validation
│   ├── nginx.conf            # Container web-server configuration
│   └── serve.py              # Python development server
├── Dockerfile
├── Makefile
└── index.html
```

## Language implementations

| Editor language | File extension | Implementation |
|---|---|---|
| FydeY | `.fydey` | Dedicated H-style tokenizer and syntax rules |
| Y | `.y` | C-style Y tokenizer |
| C / C header | `.c`, `.h` | C tokenizer; header extension recognized separately |
| Y+ / Java | `.yp`, `.java` | Java tokenizer |
| Y++ / C++ / C++ header | `.ypp`, `.cpp`, `.hpp` | C++ tokenizer; header extension recognized separately |
| Haskell | `.hs`, `.lhs` | CodeMirror's dedicated Haskell mode |
| Python | `.py` | CodeMirror Python highlighting and Python AST inspection tool |

FydeY's H-style syntax is its own language mode; it is not Haskell. Haskell is a separate language option. C headers use `.h`, C++ headers use `.hpp` / `.hh`, and regular C/C++ sources use `.c` / `.cpp`.

## Development

Requirements: Python 3.9+ for the local server and checks. Docker is optional.

| Command | Description |
|---|---|
| `make serve` | Start the development server at `http://localhost:8080` |
| `make check` | Validate required directories and local references in `index.html` |
| `make inspect FILE=path/to/file.cpp` | Inspect a source file using the Python tooling |
| `make docker-build` | Build the `yedit:local` image |
| `make docker-run` | Run the container on port 8080 |
| `make clean` | Remove Python cache artifacts |

You can override the port with `make serve PORT=9000` or `make docker-run PORT=9000`.

Inspect a source file without executing it:

```sh
python3 -m python.cli path/to/source.cpp --tokens
python3 -m python.cli path/to/module.py
```

Without Make, start the server with:

```sh
python3 tools/serve.py --host 127.0.0.1 --port 8080
```

## Editor features

- New, open, and save source files.
- Automatic language selection from supported file extensions.
- Language-specific syntax highlighting and tokenization.
- Language-aware line commenting with **Ctrl+/** or **Cmd+/**.
- Per-language indentation defaults.
- Bracket matching, active-line highlighting, and line numbers.
- Light and dark themes, cursor position, and unsaved-change status.

## Supported file types

- `*.fydey`
- `*.y`
- `*.c`, `*.h`
- `*.yp`, `*.java`
- `*.ypp`, `*.cpp`, `*.cc`, `*.cxx`, `*.hpp`, `*.hh`
- `*.hs`, `*.lhs`
- `*.py`

## Technical notes

Y, Y+, and Y++ each have independent tokenizers. FydeY has its own H-style tokenizer. Haskell uses CodeMirror's dedicated Haskell mode. These are editor syntax tools, not compilers or runtime implementations.

CodeMirror 5.65.16 is currently loaded from cdnjs; see `libraries/README.md` for the dependency and offline-vendoring note. Python's requested standard-library imports are in `python/stdlib.py`. The `python` package parses Python with `ast` and performs lightweight lexical/include/import/delimiter inspection for Y, C, C headers, C++, C++ headers, Java, FydeY, and Haskell. It reads source as text and never executes it. Non-Python inspection is not a compiler or full grammar parser. The browser interface connects to the `python/` package through Pyodide: use the **Analyze** toolbar button to load `python/__init__.py` and `python/language_tools.py` into a browser-side Python runtime and inspect the current editor buffer. Python files receive AST syntax validation; the other languages receive lexical inspection only. The source being analyzed is passed as text and is never executed. Pyodide is loaded from cdnjs, so the first analysis requires an internet connection.

## License

Apache-2.0
