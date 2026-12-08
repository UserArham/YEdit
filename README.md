# YEdit

**YEdit** is a browser-based editor for the FydeY language family, with separate language modes for FydeY, Y, Y+, Y++, and Haskell.

## Language implementations

| Editor language | File extension | Implementation |
|---|---|---|
| FydeY | `.fydey` | Dedicated H-style tokenizer and syntax rules |
| Y | `.y` | C grammar configuration with C keywords, types, and preprocessor support |
| Y+ | `.yp` | Java grammar configuration with Java keywords, types, and class-oriented syntax |
| Y++ | `.ypp` | C++ grammar configuration with C++ keywords, templates, namespaces, and standard-library types |
| Haskell | `.hs` | CodeMirror's dedicated Haskell language mode |

FydeY's H-style syntax is its own language mode; it is not Haskell. Haskell is provided as a separate, additional language option.

## Language tools

- Language-specific syntax highlighting and tokenization.
- Language-aware line commenting with **Ctrl+/** (or **Cmd+/** on macOS).
- Per-language indentation defaults: 2 spaces for FydeY and Haskell, 4 spaces for Y, Y+, and Y++.
- Bracket matching, active-line highlighting, and line numbers.
- Open and save source files using their matching extensions.

## Editor features

- New, open, and save actions.
- Automatic language selection when opening a supported file extension.
- Light and dark themes.
- Cursor position and unsaved-change status.

## Supported file types

- `*.fydey`
- `*.y`
- `*.yp`
- `*.ypp`
- `*.hs`

## Technical notes

Y, Y+, and Y++ each have independent tokenizers with language-specific keywords, types, literals, and operators. FydeY has its own H-style tokenizer. Haskell uses CodeMirror's dedicated Haskell parser mode. These are separate language implementations rather than one shared C-like mode.

## License

Apache-2.0
