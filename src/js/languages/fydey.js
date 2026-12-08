/* FydeY's own H-style language mode. This is intentionally not Haskell. */
(() => {
  "use strict";
  CodeMirror.defineMode("fydey", () => {
    const keywords = /^(?:module|import|export|public|private|protected|class|struct|interface|enum|function|func|fn|method|text|return|if|else|while|for|foreach|in|break|continue|switch|case|default|let|var|const|static|new|delete|try|catch|finally|throw|true|false|null|this|extends|implements|async|await|yield|type|where|use|as)$/;
    const types = /^(?:Int|Float|Double|Bool|Char|String|Void|List|Map|Array|Any|Self)$/;
    return {
      startState: () => ({ blockComment: false }),
      token(stream, state) {
        if (state.blockComment) {
          if (stream.skipTo("*/")) { stream.match("*/"); state.blockComment = false; }
          else stream.skipToEnd();
          return "comment";
        }
        if (stream.eatSpace()) return null;
        if (stream.match("//")) { stream.skipToEnd(); return "comment"; }
        if (stream.match("/*")) {
          if (!stream.skipTo("*/")) { stream.skipToEnd(); state.blockComment = true; }
          else stream.match("*/");
          return "comment";
        }
        if (stream.match(/(?:\"(?:[^\\"]|\\.)*\")|(?:'(?:[^\\']|\\.)*')/)) return "string";
        if (stream.match(/\b\d+(?:\.\d+)?\b/)) return "number";
        if (stream.match(/[A-Za-z_][\w]*/)) {
          const word = stream.current();
          if (keywords.test(word)) return "keyword";
          if (types.test(word)) return "type";
          if (/^[A-Z]/.test(word)) return "def";
          return "variable";
        }
        if (stream.match(/[{}()[\],.;]/)) return "bracket";
        if (stream.match(/(?:->|=>|==|!=|<=|>=|&&|\|\||\+\+|--|\+=|-=|\*=|\/=|[+*/%=<>!&|^~?:-])/)) return "operator";
        stream.next();
        return null;
      },
      lineComment: "//",
      blockCommentStart: "/*",
      blockCommentEnd: "*/",
      fold: "brace"
    };
  });
})();