# Python runtime

YEdit vendors the **Pyodide 0.27.7 core runtime** in `runtime/` so the browser-based Python analyzer can start without downloading the runtime from a third-party CDN at page load.

The runtime import workflow is `.github/workflows/import-python-runtime.yml`. Run it from the repository's **Actions** tab using **Import Pyodide runtime**. It downloads the official `pyodide-core-0.27.7.tar.bz2` release archive and commits these required files into `runtime/`:

- `pyodide.js` — browser loader exposing `loadPyodide()`
- `pyodide.asm.js` and `pyodide.asm.wasm` — JavaScript and WebAssembly runtime
- `python_stdlib.zip` — Python standard library
- `pyodide-lock.json` — package metadata and lockfile

The app loads the runtime from `libraries/python/runtime/`. The analyzer source remains in the repository's top-level `python/` directory and is copied into the Pyodide filesystem when analysis starts.

## Python standard-library modules

The analyzer imports modules supplied by the Python runtime itself, including `sys`, `os`, `math`, `random`, `json`, `re`, `datetime`, `time`, `statistics`, `string`, `hashlib`, `base64`, `io`, `contextlib`, `ast`, and `typing`. They are not separate packages to copy into this directory.
