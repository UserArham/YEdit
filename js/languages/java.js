/* Y+ Java mode: Java declarations, annotations, generics, and literal syntax. */
(() => {
  "use strict";
  CodeMirror.defineMode("y-java", () => {
    const keywords = /^(?:abstract|assert|boolean|break|byte|case|catch|char|class|const|continue|default|do|double|else|enum|exports|extends|final|finally|float|for|if|implements|import|instanceof|int|interface|long|module|native|new|open|opens|package|permits|private|protected|provides|public|record|requires|return|sealed|short|static|strictfp|super|switch|synchronized|this|throw|throws|to|transient|transitive|try|uses|var|void|volatile|while|yield)$/;
    const types = /^(?:String|Object|Integer|Double|Float|Boolean|Character|Byte|Short|Long|Void|Class|System|Math|Thread|Exception|RuntimeException|List|Map|Set|Optional)$/;
    return {
      startState: () => ({ block: false, textBlock: false }),
      token(stream, state) {
        if (state.textBlock) {
          if (stream.skipTo('"""')) { stream.match('"""'); state.textBlock = false; } else stream.skipToEnd();
          return "string";
        }
        if (state.block) {
          if (stream.skipTo("*/")) { stream.match("*/"); state.block = false; } else stream.skipToEnd();
          return "comment";
        }
        if (stream.eatSpace()) return null;
        if (stream.match("//")) { stream.skipToEnd(); return "comment"; }
        if (stream.match("/*")) {
          if (!stream.skipTo("*/")) { stream.skipToEnd(); state.block = true; } else stream.match("*/");
          return "comment";
        }
        if (stream.match('"""')) {
          if (!stream.skipTo('"""')) { stream.skipToEnd(); state.textBlock = true; } else stream.match('"""');
          return "string";
        }
        if (stream.match(/"(?:[^"\\]|\\.)*"?/)) return "string";
        if (stream.match(/'(?:[^'\\]|\\.)*'?/)) return "string-2";
        if (stream.match(/@[A-Za-z_]\w*/)) return "meta";
        if (stream.match(/\b\d+(?:\.\d+)?[fFdDlL]?\b/)) return "number";
        if (stream.match(/[A-Za-z_$][\w$]*/)) {
          const w = stream.current();
          if (keywords.test(w)) return "keyword";
          if (types.test(w)) return "builtin";
          if (/^[A-Z]/.test(w)) return "type";
          return "variable";
        }
        if (stream.match(/[{}()[\],;]/)) return "bracket";
        if (stream.match(/(?:->|::|==|!=|<=|>=|&&|\|\||\+\+|--|[=+*/%<>!&|^~?:.-])/)) return "operator";
        stream.next(); return null;
      },
      lineComment: "//", blockCommentStart: "/*", blockCommentEnd: "*/", fold: "brace"
    };
  });
})();