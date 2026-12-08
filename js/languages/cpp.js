/* Y++ C++ mode: separate tokenizer for namespaces, templates, scope operators, and C++ literals. */
(() => {
  "use strict";
  CodeMirror.defineMode("y-cpp", () => {
    const keywords = /^(?:alignas|alignof|and|and_eq|asm|auto|bitand|bitor|bool|break|case|catch|char|char8_t|char16_t|char32_t|class|compl|concept|const|consteval|constexpr|constinit|const_cast|continue|co_await|co_return|co_yield|decltype|default|delete|do|double|dynamic_cast|else|enum|explicit|export|extern|false|float|for|friend|goto|if|inline|int|long|mutable|namespace|new|noexcept|not|not_eq|nullptr|operator|or|or_eq|private|protected|public|register|reinterpret_cast|requires|return|short|signed|sizeof|static|static_assert|static_cast|struct|switch|template|this|thread_local|throw|true|try|typedef|typeid|typename|union|unsigned|using|virtual|void|volatile|wchar_t|while|xor|xor_eq)$/;
    const types = /^(?:size_t|ptrdiff_t|string|vector|array|map|set|unordered_map|unordered_set|unique_ptr|shared_ptr|weak_ptr|istream|ostream|iostream)$/;
    return {
      startState: () => ({ block: false, raw: false }),
      token(stream, state) {
        if (state.raw) {
          if (stream.skipTo(')"')) { stream.match(')"'); state.raw = false; } else stream.skipToEnd();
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
        if (stream.match(/R"\(/)) { if (!stream.skipTo(')"')) { stream.skipToEnd(); state.raw = true; } else stream.match(')"'); return "string"; }
        if (stream.match(/"(?:[^"\\]|\\.)*"?/)) return "string";
        if (stream.match(/'(?:[^'\\]|\\.)*'?/)) return "string-2";
        if (stream.match(/\b(?:0[xX][\da-fA-F]+|\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)[uUlLfF]*\b/)) return "number";
        if (stream.match(/[A-Za-z_]\w*/)) {
          const w = stream.current();
          if (keywords.test(w)) return "keyword";
          if (types.test(w)) return "builtin";
          if (/^[A-Z][A-Z0-9_]+$/.test(w)) return "constant";
          if (/^[A-Z]/.test(w)) return "type";
          return "variable";
        }
        if (stream.match(/[{}()[\],;]/)) return "bracket";
        if (stream.match(/(?:->\*|->|::|\.\*|<<=|>>=|<=>|==|!=|<=|>=|&&|\|\||\+\+|--|<<|>>|[=+*/%<>!&|^~?:.-])/)) return "operator";
        stream.next(); return null;
      },
      lineComment: "//", blockCommentStart: "/*", blockCommentEnd: "*/", fold: "brace"
    };
  });
})();