/* Y+ language: Java-specific grammar configuration, including class-oriented keywords. */
(() => {
  "use strict";
  CodeMirror.defineMIME("text/x-y-java", {
    name: "clike",
    keywords: "abstract assert boolean break byte case catch char class const continue default do double else enum extends final finally float for goto if implements import instanceof int interface long native new package private protected public return short static strictfp super switch synchronized this throw throws transient try void volatile while var record sealed permits yield",
    types: "String Object Integer Double Float Boolean Character Byte Short Long Void Class System Math Thread Exception RuntimeException",
    atoms: "true false null",
    hooks: "class interface enum record",
    useJavaStyleComments: true
  });
})();