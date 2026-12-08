# Python libraries

This directory collects Python-side standard-library imports used by YEdit tooling.

- `stdlib.py` provides the requested import set.
- All listed modules are included with Python; no `pip install` or `requirements.txt` is needed for them.
- Import from the standard library directly in production scripts where possible (for example, `import json`).
- This folder is for Python tooling and reference support. It does not add Python execution to the browser editor.

The included modules are: `sys`, `os`, `math`, `random`, `json`, `re`, `datetime`, `time`, `statistics`, `string`, `hashlib`, `base64`, `io`, `contextlib`, `ast`, and `typing` (`Dict`, `Any`, `List`, `Optional`).
