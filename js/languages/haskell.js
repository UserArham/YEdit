/* Haskell language: use CodeMirror's dedicated Haskell mode, not a C-like parser. */
(() => {
  "use strict";
  if (!CodeMirror.modes.haskell) {
    console.warn("YEdit: Haskell mode script was not loaded; falling back to plain text.");
  }
})();