/* Y's C mode: independent tokenizer for C declarations and preprocessor directives. */
(() => {
  "use strict";
  CodeMirror.defineMode("y-c", () => {
    const keywords = /^(?:auto|break|case|char|const|continue|default|do|double|else|enum|extern|float|for|goto|if|inline|int|long|register|restrict|return|short|signed|sizeof|static|struct|switch|typedef|union|unsigned|void|volatile|while|_Alignas|_Alignof|_Atomic|_Bool|_Complex|_Generic|_Noreturn|_Static_assert|_Thread_local)$/;
    const types = /^(?:size_t|ptrdiff_t|wchar_t|FILE|va_list|bool)$/;
    return {
      startState: () => ({ block: false, preprocessor: false }),
      token(stream, state) {
        if (stream.sol()) state.preprocessor = false;
        if (state.block) {
          if (stream.skipTo("*/")) { stream.match("*/"); state.block = false; } else stream.skipToEnd();
          return "comment";
        }
        if (stream.eatSpace()) return null;
        if (stream.sol() && stream.match(/^\s*#\s*[A-Za-z_]\w*/)) { state.preprocessor = true; return "meta"; }
        if (stream.match("//")) { stream.skipToEnd(); return "comment"; }
        if (stream.match("/*")) {
          if (!stream.skipTo("*/")) { stream.skipToEnd(); state.block = true; } else stream.match("*/");
          return "comment";
        }
        if (stream.match(/"(?:[^"\\]|\\.)*"?/)) return "string";
        if (stream.match(/'(?:[^'\\]|\\.)*'?/)) return "string-2";
        if (stream.match(/\b(?:0[xX][\da-fA-F]+|\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)[uUlLfF]*\b/)) return "number";
        if (stream.match(/[A-Za-z_]\w*/)) {
          const w = stream.current();
          if (keywords.test(w)) return "keyword";
          if (types.test(w)) return "type";
          if (/^[A-Z][A-Z0-9_]+$/.test(w)) return "constant";
          return "variable";
        }
        if (stream.match(/[{}()[\],;]/)) return "bracket";
        if (stream.match(/[=+*/%<>!&|^~?:.-]+/)) return "operator";
        stream.next(); return null;
      },
      lineComment: "//", blockCommentStart: "/*", blockCommentEnd: "*/", fold: "brace"
    };
  });
})();