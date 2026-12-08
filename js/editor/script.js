(() => {
  "use strict";

  const examples = {
    fydey: `// FydeY — H-style syntax
module HelloWorld;

import System;

function main() {
  let message = "Hello from FydeY!";
  print(message);
}
`,
    y: `// Y — C-style syntax
#include <stdio.h>

int main(void) {
    const char *message = "Hello from Y!";
    printf("%s\\n", message);
    return 0;
}
`,
    yp: `// Y+ — Java-style syntax
public class HelloWorld {
    public static void main(String[] args) {
        String message = "Hello from Y+!";
        System.out.println(message);
    }
}
`,
    ypp: `// Y++ — C++-style syntax
#include <iostream>
#include <string>

int main() {
    std::string message = "Hello from Y++!";
    std::cout << message << std::endl;
    return 0;
}
`
  };

  const languages = {
    fydey: { name: "FydeY", extension: ".fydey", mode: "text/x-c++src" },
    y: { name: "Y", extension: ".y", mode: "text/x-csrc" },
    yp: { name: "Y+", extension: ".yp", mode: "text/x-java" },
    ypp: { name: "Y++", extension: ".ypp", mode: "text/x-c++src" }
  };

  const $ = (id) => document.getElementById(id);
  const languageSelect = $("language-select");
  const fileInput = $("file-input");
  const saveState = $("save-state");
  let currentLanguage = "fydey";
  let currentFilename = "untitled.fydey";
  let isDirty = false;

  const editor = CodeMirror.fromTextArea($("code-editor"), {
    value: examples.fydey,
    lineNumbers: true,
    lineWrapping: false,
    indentUnit: 4,
    tabSize: 4,
    indentWithTabs: false,
    styleActiveLine: true,
    matchBrackets: true,
    autofocus: true,
    mode: "fydey",
    extraKeys: {
      "Ctrl-S": saveFile,
      "Cmd-S": saveFile,\n      "Ctrl-/": "toggleComment",\n      "Cmd-/": "toggleComment",
      Tab(cm) {
        if (cm.somethingSelected()) cm.indentSelection("add");
        else cm.replaceSelection(" ".repeat(cm.getOption("indentUnit")), "end");
      }
    }
  });
  editor.setValue(examples.fydey);

  function setDirty(dirty) {
    isDirty = dirty;
    saveState.classList.toggle("unsaved", dirty);
    saveState.innerHTML = dirty ? "<i></i> Unsaved changes" : "<i></i> All changes saved";
    $("welcome-hint").hidden = editor.getValue().length > 0;
  }

  function updateFilename(name) {
    currentFilename = name;
    $("window-title").textContent = name;
    $("sidebar-filename").textContent = name;
    $("tab-filename").textContent = name;
  }

  function setLanguage(key, resetName) {
    const language = languages[key] || languages.fydey;
    currentLanguage = key;
    languageSelect.value = key;
    editor.setOption("mode", language.mode);\n    editor.setOption("indentUnit", key === "fydey" || key === "haskell" ? 2 : 4);\n    editor.setOption("tabSize", key === "fydey" || key === "haskell" ? 2 : 4);
    $("tab-language").textContent = language.name;
    $("status-language").textContent = language.name;
    if (resetName || !currentFilename || currentFilename.startsWith("untitled.")) {
      updateFilename("untitled" + language.extension);
    }
    setDirty(isDirty);
  }

  function saveFile() {
    const blob = new Blob([editor.getValue()], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = currentFilename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    setDirty(false);
  }

  function openFile(file) {
    if (!file) return;
    const extension = file.name.toLowerCase().split(".").pop();
    const key = Object.keys(languages).find((item) => languages[item].extension.slice(1) === extension);
    const reader = new FileReader();
    reader.onload = () => {
      editor.setValue(String(reader.result || ""));
      if (key) setLanguage(key, false);
      updateFilename(file.name);
      setDirty(false);
      editor.focus();
    };
    reader.onerror = () => alert("YEdit couldn't read that file.");
    reader.readAsText(file);
  }

  function newFile() {
    if (isDirty && !confirm("Discard unsaved changes and create a new file?")) return;
    editor.setValue("");
    updateFilename("untitled" + languages[currentLanguage].extension);
    setDirty(false);
    editor.focus();
  }

  languageSelect.addEventListener("change", () => {
    const next = languageSelect.value;
    const oldExtension = languages[currentLanguage].extension;
    const nextExtension = languages[next].extension;
    setLanguage(next, false);
    if (currentFilename.endsWith(oldExtension)) {
      updateFilename(currentFilename.slice(0, -oldExtension.length) + nextExtension);
    }
    setDirty(true);
    editor.focus();
  });

  $("new-button").addEventListener("click", newFile);
  $("new-file-button").addEventListener("click", newFile);
  $("open-button").addEventListener("click", () => fileInput.click());
  fileInput.addEventListener("change", (event) => {
    openFile(event.target.files && event.target.files[0]);
    fileInput.value = "";
  });
  $("save-button").addEventListener("click", saveFile);
  $("theme-toggle").addEventListener("click", () => document.body.classList.toggle("light"));
  $("about-button").addEventListener("click", () => $("about-dialog").showModal());
  $("close-about").addEventListener("click", () => $("about-dialog").close());
  $("about-dialog").addEventListener("click", (event) => {
    if (event.target === $("about-dialog")) $("about-dialog").close();
  });

  editor.on("change", () => setDirty(true));
  editor.on("cursorActivity", () => {
    const cursor = editor.getCursor();
    $("cursor-position").textContent = `Ln ${cursor.line + 1}, Col ${cursor.ch + 1}`;
  });
  editor.on("inputRead", () => { $("welcome-hint").hidden = editor.getValue().length > 0; });

  setLanguage("fydey", true);
  editor.setValue(examples.fydey);
  setDirty(false);
  editor.focus();
})();