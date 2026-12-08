# Libraries

YEdit currently uses **CodeMirror 5.65.16** for its editing surface and language-mode infrastructure.

The pinned distribution is loaded from cdnjs in `index.html`. The application-specific tokenizers and editor helpers live in `src/js/`; they are not third-party libraries.

To make deployments fully offline in a future change, vendor the matching CodeMirror CSS, core script, modes, and addons here, then update the references in `index.html`. Do not mix CodeMirror major versions.
