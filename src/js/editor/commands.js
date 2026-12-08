/* Extra editor commands shared across all YEdit language modes. */
(() => {
  "use strict";
  if (!window.CodeMirror) return;
  CodeMirror.commands.duplicateLine = (cm) => {
    const selections = cm.listSelections();
    cm.operation(() => selections.forEach((selection) => {
      const line = cm.getCursor("from").line;
      const text = cm.getLine(line);
      cm.replaceRange("\n" + text, { line, ch: cm.getLine(line).length });
    }));
  };
  CodeMirror.commands.deleteLine = (cm) => {
    const line = cm.getCursor().line;
    const last = cm.lastLine();
    if (last === 0) cm.setValue("");
    else if (line === last) cm.replaceRange("", { line: line - 1, ch: cm.getLine(line - 1).length }, { line, ch: cm.getLine(line).length });
    else cm.replaceRange("", { line, ch: 0 }, { line: line + 1, ch: 0 });
  };
})();