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

## Project structure

YEdit is organized into **8 JavaScript files** and **9 CSS files**.

### JavaScript (8 files)

- `js/core/file-tools.js` — shared file extension and download helpers.
- `js/editor/commands.js` — reusable duplicate-line and delete-line commands.
- `js/editor/script.js` — editor initialization, file workflow, language switching, and UI events.
- `js/languages/fydey.js` — FydeY tokenizer.
- `js/languages/c.js` — C tokenizer for Y.
- `js/languages/java.js` — Java tokenizer for Y+.
- `js/languages/cpp.js` — C++ tokenizer for Y++.
- `js/languages/haskell.js` — Haskell mode integration.

### CSS (9 files)

- `css/editor/styles.css` — main editor theme and base component styling.
- `css/base/tokens.css` — shared design tokens and focus styles.
- `css/layout/workspace.css` — workspace layout and overflow.
- `css/components/titlebar.css` — titlebar and branding.
- `css/components/toolbar.css` — toolbar controls.
- `css/components/sidebar.css` — explorer and language list.
- `css/components/editor.css` — CodeMirror editing surface.
- `css/components/statusbar.css` — status bar.
- `css/components/dialogs.css` — modal dialog styling.

All of these files are loaded by `index.html`; the JavaScript helper modules are used by the editor rather than being unreferenced placeholders.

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
