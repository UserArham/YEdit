# Include

This directory contains ten header-only C++ helper files for YEdit examples and future native tooling.

## Headers

- `config.hpp` — shared project configuration constants
- `types.hpp` — common byte, index, and text aliases
- `string_utils.hpp` — trimming, prefix/suffix checks, and splitting
- `math_utils.hpp` — clamping, interpolation, and floating-point comparison
- `algorithm_utils.hpp` — range search and transformation helpers
- `container_utils.hpp` — container membership, removal, and append helpers
- `filesystem_utils.hpp` — basic filesystem path helpers
- `io.hpp` — text-file reading and writing
- `version.hpp` — YEdit version constants
- `yedit.hpp` — umbrella header that includes the other nine headers

The headers use the `yedit` namespace and are intended for C++17 or newer. The filesystem and file-I/O helpers use the C++17 `<filesystem>` library.

**Editor limitation:** YEdit currently provides syntax highlighting and source inspection, not a native C++ compiler or include resolver. Adding these files does not make `#include` directives compile or resolve inside the browser editor.
