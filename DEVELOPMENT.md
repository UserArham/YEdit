# YEdit Development Guide

This document describes how to set up, run, inspect, and contribute to YEdit.

## Project overview

YEdit is a browser-based source editor for FydeY, Y, C, C headers, Y+, Java, Y++, C++, C++ headers, Haskell, and Python. The editor uses CodeMirror 5.65.16, with project-specific language modes and editor behavior in `src/js/`.

YEdit currently provides editing, syntax highlighting, lightweight source analysis, and output previews. It is **not** a native compiler or a full execution environment for every supported language.

## Requirements

- Python 3.9 or newer for the local development server and project checks.
- A modern browser.
- Internet access for CodeMirror CDN assets. The Python analysis runtime is loaded from the repository's local `libraries/python/runtime/` directory.
- Docker is optional.

No Node.js, npm, or package installation is required for the standard development workflow.

## Run locally

From the repository root, start the development server:

```sh
python3 tools/serve.py --host 127.0.0.1 --port 8080
```

Then open [http://127.0.0.1:8080](http://127.0.0.1:8080).

You can also use Make:

```sh
make serve
```

The default port is `8080`. To use another port:

```sh
make serve PORT=9000
```

Stop the server with Ctrl+C.

> Open YEdit through the local HTTP server rather than opening `index.html` as a `file://` URL. Browser module/runtime loading and local file requests need an HTTP origin.

## Project checks

Run the repository validation script:

```sh
python3 tools/check_project.py
```

Or:

```sh
make check
```

The check validates required project directories and Python source, exercises language detection and sample source inspection, and checks local `src` and `href` references in `index.html`.

## Inspect source files

The Python package provides a command-line source inspector:

```sh
python3 -m python.cli path/to/file.cpp --tokens
python3 -m python.cli path/to/module.py
```

Or use the Make target:

```sh
make inspect FILE=path/to/file.cpp
```

The analyzer parses Python with the built-in `ast` module. Other supported languages receive lightweight lexical inspection, such as token counts, import/include discovery, and delimiter checks. These checks are not a substitute for each language's compiler or complete parser. Source is inspected as text and is not executed by the analyzer.

## Language support

| Language | Extensions | Editor mode / inspiration |
|---|---|---|
| FydeY | `.fydey` | Dedicated H-style syntax |
| Y | `.y` | C-style |
| C and C headers | `.c`, `.h` | C-style |
| Y+ and Java | `.yp`, `.java` | Java-style |
| Y++ and C++ | `.ypp`, `.cpp`, `.cc`, `.cxx` | C++-style |
| C++ headers | `.hpp`, `.hh` | C++-style |
| Haskell | `.hs`, `.lhs` | Haskell |
| Python | `.py` | Python |

FydeY's H-style syntax is a separate language; it is not Haskell. Haskell has its own CodeMirror mode.

## Run button behavior

The **Run** button is available for every language selection. It currently creates a limited output preview by recognizing basic text-output statements in the selected language's syntax:

- FydeY: `text: "Hello, world!"`
- Y and C: `printf(...)` and `puts(...)`
- Y+ and Java: `System.out.print(...)` and `System.out.println(...)`
- Y++ and C++: `std::cout << ...`
- Haskell: `putStr ...` and `putStrLn ...`
- Python: `print(...)`

The preview supports string literals and simple string variables. It does **not** compile or execute the source program, evaluate arbitrary expressions, or provide a full language runtime. Header files are declarations and are not standalone programs; the Run preview reports that they cannot be run as programs.

When extending the preview, preserve each language's recognizable output syntax. Keep the preview's limitations clear in the UI and documentation.

## Browser analysis

The **Analyze** button loads the Python analyzer into the browser-side Pyodide runtime. The editor passes the current source text and selected language to the analyzer. Python receives AST syntax validation; other languages receive lexical inspection only.

The browser integration is in `src/js/editor/script.js`. The analyzer implementation is in `python/`. The runtime is referenced locally from `libraries/python/runtime/`. Do not describe Analyze as compiling or running the selected source code.

## Main source layout

```text
assets/
  css/                 Interface styles
include/               C/C++ helper headers
libraries/
  dice/                Droll library
  python/runtime/      Local Pyodide runtime assets
python/                Python source analyzer package
src/js/
  core/                Shared file utilities
  editor/              Editor commands and application behavior
  languages/           Language-specific syntax modes
tools/
  check_project.py     Project validation
  serve.py             Local HTTP development server
  nginx.conf           Container web-server configuration
index.html             Browser application entry point
Makefile               Development and Docker commands
Dockerfile             Container image definition
```

Legacy `css/` and `js/` directories may also exist. Check current references before changing or removing legacy files; do not assume they are unused.

## Useful Make targets

| Command | Purpose |
|---|---|
| `make help` | List available commands |
| `make serve` | Start the local server |
| `make check` | Run project checks |
| `make inspect FILE=path` | Inspect a source file |
| `make docker-build` | Build the `yedit:local` image |
| `make docker-run` | Run the container on port 8080 |
| `make clean` | Remove Python `__pycache__` directories |

For a different Docker host port, use `make docker-run PORT=9000`.

## Contribution guidelines

- Keep changes scoped to the requested feature or bug.
- Preserve existing language extensions and language-specific syntax.
- Keep FydeY separate from Haskell.
- Keep Y, Y+, and Y++ examples and output syntax aligned with their C, Java, and C++ inspirations.
- Do not label lexical inspection or output preview as compilation or full execution.
- Update this guide when development commands, project structure, or actual feature behavior changes.
- Run `python3 tools/check_project.py` after changes that affect project paths, Python tooling, or the application entry point.

## License

YEdit is distributed under the Apache-2.0 license.
