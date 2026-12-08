"""Safe, non-executing source inspection for YEdit-supported languages."""
from __future__ import annotations
import ast
import re
import tokenize
from collections import Counter
from io import StringIO
from pathlib import Path
from typing import Any, Dict, List, Optional

EXTENSIONS = {
    ".fydey": "fydey", ".y": "y", ".c": "c", ".h": "c-header",
    ".cc": "cpp", ".cpp": "cpp", ".cxx": "cpp", ".hpp": "cpp-header",
    ".hh": "cpp-header", ".java": "java", ".yp": "java", ".ypp": "cpp",
    ".hs": "haskell", ".lhs": "haskell", ".py": "python",
}
ALIASES = {"h": "c-header", "header": "c-header", "c_header": "c-header",
           "hpp": "cpp-header", "c++": "cpp", "cxx": "cpp",
           "hs": "haskell", "h-style": "fydey", "y+": "java", "y++": "cpp"}
TOKEN_RE = re.compile(
    r'(?P<comment>//[^\n]*|--[^\n]*|/\*[\s\S]*?\*/|#[^\n]*)'
    r'|(?P<string>"(?:\\.|[^"\\])*"|\'(?:\\.|[^\'\\])*\')'
    r'|(?P<number>\b(?:0[xX][0-9a-fA-F]+|\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)\b)'
    r'|(?P<identifier>[A-Za-z_$][\w$]*)'
    r'|(?P<delimiter>[{}()\[\]])'
    r'|(?P<operator>->|::|=>|==|!=|<=|>=|&&|\|\||\+\+|--|[=+\-*/%<>!&|^~?:.,;])'
)
HASKELL_TOKEN_RE = re.compile(TOKEN_RE.pattern.replace(r"//[^\\n]*|", r"//[^\\n]*|--[^\\n]*|"))

KEYWORDS = {
    "fydey": set("module import export public private protected class struct interface enum function func fn method return if else while for foreach in break continue switch case default let var const static new delete try catch finally throw true false null this extends implements async await yield type where use as".split()),
    "y": set("auto break case char const continue default do double else enum extern float for goto if inline int long register restrict return short signed sizeof static struct switch typedef union unsigned void volatile while".split()),
    "c": set("auto break case char const continue default do double else enum extern float for goto if inline int long register restrict return short signed sizeof static struct switch typedef union unsigned void volatile while".split()),
    "c-header": set("auto break case char const continue default do double else enum extern float for goto if inline int long register restrict return short signed sizeof static struct switch typedef union unsigned void volatile while".split()),
    "cpp": set("alignas alignof auto bool break case catch char class concept const constexpr consteval constinit const_cast continue co_await co_return co_yield decltype default delete do double dynamic_cast else enum explicit export extern false float for friend goto if inline int long mutable namespace new noexcept nullptr operator private protected public reinterpret_cast requires return short signed sizeof static static_assert static_cast struct switch template this thread_local throw true try typedef typeid typename union unsigned using virtual void volatile wchar_t while".split()),
    "cpp-header": set("alignas alignof auto bool break case catch char class concept const constexpr consteval constinit const_cast continue co_await co_return co_yield decltype default delete do double dynamic_cast else enum explicit export extern false float for friend goto if inline int long mutable namespace new noexcept nullptr operator private protected public reinterpret_cast requires return short signed sizeof static static_assert static_cast struct switch template this thread_local throw true try typedef typeid typename union unsigned using virtual void volatile wchar_t while".split()),
    "java": set("abstract assert boolean break byte case catch char class const continue default do double else enum exports extends final finally float for if implements import instanceof int interface long module native new open opens package permits private protected provides public record requires return sealed short static strictfp super switch synchronized this throw throws to transient transitive try uses var void volatile while yield".split()),
    "haskell": set("case class data default deriving do else foreign if import in infix infixl infixr instance let module newtype of then type where".split()),
}

def detect_language(filename: str, fallback: Optional[str] = None) -> Optional[str]:
    suffix = Path(str(filename)).suffix.lower()
    if suffix in EXTENSIONS:
        return EXTENSIONS[suffix]
    if fallback:
        value = ALIASES.get(fallback.lower(), fallback.lower())
        return value if value in set(EXTENSIONS.values()) | {"python"} else None
    return None

def tokenize_source(source: str, language: str) -> List[Dict[str, Any]]:
    lang = ALIASES.get(language.lower(), language.lower())
    tokens = []
    pattern = HASKELL_TOKEN_RE if lang == "haskell" else TOKEN_RE
    for match in pattern.finditer(source):
        kind, value = match.lastgroup or "other", match.group()
        if kind == "identifier":
            kind = "keyword" if value in KEYWORDS.get(lang, set()) else "identifier"
        tokens.append({"kind": kind, "value": value, "offset": match.start()})
    return tokens

def _delimiter_issues(tokens: List[Dict[str, Any]]) -> List[str]:
    opening = {"(": ")", "[": "]", "{": "}"}
    closing = {v: k for k, v in opening.items()}
    stack, issues = [], []
    for token in tokens:
        value = token["value"]
        if token["kind"] != "delimiter":
            continue
        if value in opening:
            stack.append(value)
        elif value in closing:
            if not stack or stack[-1] != closing[value]:
                issues.append("Unexpected closing delimiter " + value)
            else:
                stack.pop()
    issues.extend("Unclosed delimiter " + value for value in stack)
    return issues

def analyze_source(source: str, language: str, filename: str = "<memory>") -> Dict[str, Any]:
    lang = ALIASES.get(language.lower(), language.lower())
    if lang not in set(EXTENSIONS.values()) | {"python"}:
        raise ValueError("Unsupported language: " + language)
    if lang == "python":
        report = {"filename": filename, "language": lang, "valid_syntax": True,
                  "errors": [], "imports": [], "token_counts": {}, "tokens": []}
        try:
            tree = ast.parse(source, filename=filename)
            for node in ast.walk(tree):
                if isinstance(node, ast.Import):
                    report["imports"].extend(alias.name for alias in node.names)
                elif isinstance(node, ast.ImportFrom):
                    report["imports"].append(node.module or "")
            py_tokens = list(tokenize.generate_tokens(StringIO(source).readline))
            ignored = (tokenize.ENCODING, tokenize.ENDMARKER, tokenize.NL, tokenize.NEWLINE, tokenize.INDENT, tokenize.DEDENT)
            report["token_counts"] = dict(Counter(tokenize.tok_name[t.type].lower() for t in py_tokens if t.type not in ignored))
            report["tokens"] = [{"kind": tokenize.tok_name[t.type].lower(), "value": t.string,
                                 "line": t.start[0], "column": t.start[1]}
                                for t in py_tokens if t.type not in (tokenize.ENCODING, tokenize.ENDMARKER)]
        except (SyntaxError, tokenize.TokenError, IndentationError) as error:
            report["valid_syntax"] = False
            report["errors"].append(str(error))
        return report
    tokens = tokenize_source(source, lang)
    patterns = [r'(?m)^\s*#\s*include\s*[<"]([^>"]+)[>"]',
                r'(?m)^\s*import\s+([A-Za-z_][\w.]*)',
                r'(?m)^\s*using\s+namespace\s+([A-Za-z_][\w:]*)',
                r'(?m)^\s*module\s+([A-Za-z_][\w.]*)']
    imports = [item for pattern in patterns for item in re.findall(pattern, source)]
    return {"filename": filename, "language": lang, "valid_syntax": None,
            "errors": _delimiter_issues(tokens), "imports": imports,
            "token_counts": dict(Counter(t["kind"] for t in tokens)), "tokens": tokens,
            "note": "Lexical inspection only; use the language compiler for full syntax validation."}
