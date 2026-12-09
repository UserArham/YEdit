(() => {
  "use strict";

  const examples = {
    fydey: ['// English-like FydeY output', '', 'text: "Hello, world!"'].join("\n"),
    y: [
      "// Y — C language syntax", "#include <stdio.h>", "", "int main(void) {",
      "    const char *message = \"Hello from Y!\";", "    printf(\"Hello from Y!\\n\");",
      "    return 0;", "}"
    ].join("\n"),
    yp: [
      "// Y+ — Java language syntax", "public class HelloWorld {",
      "    public static void main(String[] args) {", "        String message = \"Hello from Y+!\";",
      "        System.out.println(message);", "    }", "}"
    ].join("\n"),
    java: [
      "// Java example", "public class HelloWorld {",
      "    public static void main(String[] args) {",
      "        System.out.println(\"Hello from Java!\");", "    }", "}"
    ].join("\n"),
    ypp: [
      "// Y++ — C++ language syntax", "#include <iostream>", "#include <string>", "",
      "int main() {", "    std::string message = \"Hello from Y++!\";",
      "    std::cout << message << std::endl;", "    return 0;", "}"
    ].join("\n"),
    cpp: [
      "// C++ example", "#include <iostream>", "", "int main() {",
      "    std::cout << \"Hello from C++!\" << std::endl;", "    return 0;", "}"
    ].join("\n"),
    haskell: [
      "-- Haskell — functional language syntax", "module Main where", "",
      "main :: IO ()", "main = do", "  let message = \"Hello from Haskell!\"",
      "  putStrLn message"
    ].join("\n"),
    c: [
      "/* C example */", "#include <stdio.h>", "", "int main(void) {",
      "    puts(\"Hello from C!\");", "    return 0;", "}"
    ].join("\n"),
    cheader: [
      "/* C header example */", "#ifndef GREETING_H", "#define GREETING_H", "",
      "const char *greeting(void);", "", "#endif"
    ].join("\n"),
    cppheader: [
      "// C++ header example", "#pragma once", "#include <string>", "",
      "std::string greeting();"
    ].join("\n"),
    python: [
      "# Python example", 'message = "Hello from Python!"', "print(message)"
    ].join("\n")
  };

  const languages = {
    fydey: { name: "FydeY", extension: ".fydey", mode: "fydey", indent: 2 },
    y: { name: "Y", extension: ".y", mode: "y-c", indent: 4 },
    c: { name: "C", extension: ".c", mode: "y-c", indent: 4 },
    cheader: { name: "C Header", extension: ".h", mode: "y-c", indent: 4 },
    yp: { name: "Y+", extension: ".yp", mode: "y-java", indent: 4 },
    java: { name: "Java", extension: ".java", mode: "y-java", indent: 4 },
    ypp: { name: "Y++", extension: ".ypp", mode: "y-cpp", indent: 4 },
    cpp: { name: "C++", extension: ".cpp", mode: "y-cpp", indent: 4 },
    cppheader: { name: "C++ Header", extension: ".hpp", mode: "y-cpp", indent: 4 },
    haskell: { name: "Haskell", extension: ".hs", mode: "text/x-haskell", indent: 2 },
    python: { name: "Python", extension: ".py", mode: "python", indent: 4 }
  };

  const $ = (id) => document.getElementById(id);
  const languageSelect = $("language-select");
  const fileInput = $("file-input");
  const saveState = $("save-state");
  let currentLanguage = "y";
  let currentFilename = "untitled.y";
  let isDirty = false;
  let nextFileId = 2;
  let isSwitchingFile = false;
  const workspaceFiles = [{ id: "file-1", name: currentFilename, content: examples.y, language: "y", dirty: false }];
  let activeFileId = "file-1";

  const editor = CodeMirror.fromTextArea($("code-editor"), {
    lineNumbers: true,
    lineWrapping: false,
    indentUnit: 2,
    tabSize: 2,
    indentWithTabs: false,
    styleActiveLine: true,
    matchBrackets: true,
    autofocus: true,
    mode: "fydey",
    extraKeys: {
      "Ctrl-S": saveFile,
      "Cmd-S": saveFile,
      "Ctrl-/": "toggleComment",
      "Cmd-/": "toggleComment",
      "Ctrl-Shift-D": "duplicateLine",
      "Cmd-Shift-D": "duplicateLine",
      "Ctrl-Shift-K": "deleteLine",
      "Cmd-Shift-K": "deleteLine",
      Tab(cm) {
        if (cm.somethingSelected()) cm.indentSelection("add");
        else cm.replaceSelection(" ".repeat(cm.getOption("indentUnit")), "end");
      }
    }
  });

  function setDirty(dirty) {
    isDirty = dirty;
    const activeFile = workspaceFiles.find((file) => file.id === activeFileId);
    if (activeFile) {
      activeFile.dirty = dirty;
      activeFile.content = editor.getValue();
    }
    renderFileList();
    saveState.classList.toggle("unsaved", dirty);
    saveState.innerHTML = dirty ? "<i></i> Unsaved changes" : "<i></i> All changes saved";
    $("welcome-hint").hidden = editor.getValue().length > 0;
  }

  function updateFilename(name) {
    currentFilename = name;
    const activeFile = workspaceFiles.find((file) => file.id === activeFileId);
    if (activeFile) activeFile.name = name;
    $("window-title").textContent = name;
    $("tab-filename").textContent = name;
    renderFileList();
  }

  function renderFileList() {
    const list = $("file-list");
    if (!list) return;
    list.replaceChildren();
    workspaceFiles.forEach((file) => {
      const entry = document.createElement("button");
      entry.type = "button";
      entry.className = "file-entry" + (file.id === activeFileId ? " active" : "");
      entry.title = file.name + (file.dirty ? " (unsaved changes)" : "");
      const icon = document.createElement("span");
      icon.className = "file-icon";
      icon.textContent = "▤";
      const label = document.createElement("span");
      label.textContent = file.name;
      label.className = "file-entry-name";
      entry.append(icon, label);

      if (file.id === activeFileId) {
        const close = document.createElement("span");
        close.className = "file-entry-close";
        close.textContent = "×";
        close.setAttribute("role", "button");
        close.setAttribute("aria-label", "Close " + file.name);
        close.title = "Close file";
        close.addEventListener("click", (event) => {
          event.stopPropagation();
          closeWorkspaceFile(file.id);
        });
        entry.appendChild(close);
      }

      entry.addEventListener("click", () => activateFile(file.id));
      list.appendChild(entry);
    });
  }

  $("tab-close-button").addEventListener("click", () => closeWorkspaceFile(activeFileId));

  function closeWorkspaceFile(fileId) {
    const index = workspaceFiles.findIndex((file) => file.id === fileId);
    if (index === -1) return;

    const wasActive = fileId === activeFileId;
    workspaceFiles.splice(index, 1);

    if (wasActive) {
      if (workspaceFiles.length) {
        const nextFile = workspaceFiles[Math.min(index, workspaceFiles.length - 1)];
        activateFile(nextFile.id);
      } else {
        createWorkspaceFile("untitled" + languages[currentLanguage].extension, currentLanguage, "");
      }
    } else {
      renderFileList();
    }
  }

  function activateFile(fileId) {
    const file = workspaceFiles.find((item) => item.id === fileId);
    if (!file) return;
    const previous = workspaceFiles.find((item) => item.id === activeFileId);
    if (previous) {
      previous.content = editor.getValue();
      previous.dirty = isDirty;
    }
    activeFileId = file.id;
    currentLanguage = file.language;
    isSwitchingFile = true;
    editor.setValue(file.content);
    isSwitchingFile = false;
    setLanguage(file.language, false);
    updateFilename(file.name);
    setDirty(file.dirty);
    editor.focus();
  }

  function createWorkspaceFile(name, language, content) {
    const id = "file-" + nextFileId++;
    const file = { id, name, language, content: content || "", dirty: false };
    workspaceFiles.push(file);
    activateFile(id);
    return file;
  }

  const workspaceToggle = $("workspace-toggle");
  const workspaceTree = $("workspace-tree");
  workspaceToggle.addEventListener("click", () => {
    const expanded = workspaceToggle.getAttribute("aria-expanded") === "true";
    workspaceToggle.setAttribute("aria-expanded", String(!expanded));
    workspaceTree.hidden = expanded;
  });

  function setLanguage(key, resetName) {
    const language = languages[key] || languages.fydey;
    currentLanguage = key;
    languageSelect.value = key;
    editor.setOption("mode", language.mode);
    editor.setOption("indentUnit", language.indent);
    editor.setOption("tabSize", language.indent);
    $("tab-language").textContent = language.name;
    $("status-language").textContent = language.name;
    $("run-button").disabled = false;
    $("run-button").title = "Preview output statements for the selected language";
    if (resetName || !currentFilename || currentFilename.startsWith("untitled.")) {
      updateFilename("untitled" + language.extension);
    }
  }

  function saveFile() {
    window.YEditFileTools.downloadText(currentFilename, editor.getValue());
    setDirty(false);
  }

  function openFile(file) {
    if (!file) return;
    const extension = window.YEditFileTools.extensionOf(file.name).slice(1);
    const aliases = { cc: "cpp", cxx: "cpp", hh: "cppheader", lhs: "haskell" };
    const key = aliases[extension] || Object.keys(languages).find((item) => languages[item].extension.slice(1) === extension);
    const reader = new FileReader();
    reader.onload = () => {
      const language = key || currentLanguage;
      createWorkspaceFile(file.name, language, String(reader.result || ""));
    };
    reader.onerror = () => alert("YEdit couldn't read that file.");
    reader.readAsText(file);
  }

  function newFile() {
    const baseName = "untitled";
    const extension = languages[currentLanguage].extension;
    let name = baseName + extension;
    let suffix = 2;
    while (workspaceFiles.some((file) => file.name === name)) {
      name = baseName + "-" + suffix++ + extension;
    }
    createWorkspaceFile(name, currentLanguage, "");
  }

  languageSelect.addEventListener("change", () => {
    const previousLanguage = currentLanguage;
    const next = languageSelect.value;
    const previousExtension = languages[previousLanguage].extension;
    const nextExtension = languages[next].extension;
    const sourceBeforeSwitch = editor.getValue();
    const shouldLoadLanguageExample =
      !sourceBeforeSwitch.trim() || sourceBeforeSwitch === examples[previousLanguage];

    setLanguage(next, false);
    if (currentFilename.endsWith(previousExtension)) {
      updateFilename(currentFilename.slice(0, -previousExtension.length) + nextExtension);
    }
    const activeFile = workspaceFiles.find((file) => file.id === activeFileId);
    if (activeFile) activeFile.language = next;

    // Swap the untouched starter sample for the newly selected language.
    // Preserve any source the user has started editing.
    if (shouldLoadLanguageExample) {
      editor.setValue(examples[next] || examples.fydey);
    }

    setDirty(true);
    editor.focus();
  });

  $("example-button").addEventListener("click", () => {
    editor.setValue(examples[currentLanguage] || examples.fydey);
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


  let pyodidePromise = null;

  async function getPythonAnalyzer() {
    if (!pyodidePromise) {
      pyodidePromise = (async () => {
        if (typeof loadPyodide !== "function") {
          throw new Error("Pyodide could not load. Check your internet connection and the CDN script.");
        }
        const runtime = await loadPyodide({ indexURL: "libraries/python/runtime/" });
        const packageFiles = ["__init__.py", "language_tools.py"];
        runtime.FS.mkdirTree("/home/pyodide/python");
        for (const filename of packageFiles) {
          const response = await fetch("python/" + filename);
          if (!response.ok) throw new Error("Could not load python/" + filename + " (" + response.status + ").");
          runtime.FS.writeFile("/home/pyodide/python/" + filename, await response.text());
        }
        await runtime.runPythonAsync("import sys\nsys.path.insert(0, '/home/pyodide')\nfrom python.language_tools import analyze_source");
        return runtime;
      })();
    }
    return pyodidePromise;
  }

  async function analyzeCurrentSource() {
    const button = $("analyze-button");
    const summary = $("analysis-summary");
    const output = $("analysis-output");
    const languageAliases = { cheader: "c-header", cppheader: "cpp-header" };
    const analysisLanguage = languageAliases[currentLanguage] || currentLanguage;
    button.disabled = true;
    button.textContent = "Analyzing…";
    summary.textContent = "Starting Python and loading the analyzer…";
    output.textContent = "";
    $("analysis-dialog").showModal();
    try {
      const runtime = await getPythonAnalyzer();
      summary.textContent = "Inspecting " + currentFilename + " as " + analysisLanguage + "…";
      runtime.globals.set("yedit_source", editor.getValue());
      runtime.globals.set("yedit_language", analysisLanguage);
      runtime.globals.set("yedit_filename", currentFilename);
      const result = await runtime.runPythonAsync(
        "import json\njson.dumps(analyze_source(yedit_source, yedit_language, yedit_filename), ensure_ascii=False)"
      );
      const report = JSON.parse(result);
      const status = report.valid_syntax === true ? "Python syntax: valid" :
        report.valid_syntax === false ? "Python syntax: errors found" :
        "Lexical inspection complete (not full compiler validation)";
      summary.textContent = status + " · " + Object.values(report.token_counts || {}).reduce((sum, count) => sum + count, 0) + " tokens";
      output.textContent = JSON.stringify(report, null, 2);
    } catch (error) {
      summary.textContent = "Analysis could not be completed.";
      output.textContent = error && error.message ? error.message : String(error);
      pyodidePromise = null;
    } finally {
      button.disabled = false;
      button.textContent = "Analyze";
    }
  }

  function decodeStringLiteral(literal) {
    try {
      return JSON.parse(literal);
    } catch (_) {
      return literal.slice(1, -1)
        .replace(/\\n/g, "\n")
        .replace(/\\r/g, "\r")
        .replace(/\\t/g, "\t")
        .replace(/\\"/g, '"')
        .replace(/\\\\/g, "\\");
    }
  }

  function collectStringVariables(source) {
    const variables = Object.create(null);
    const declaration = /(?:const\s+)?(?:char\s*\*|String|std::string|let|var|const)\s+([A-Za-z_$][\w$]*)\s*=\s*("(?:\\.|[^"\\])*")/g;
    let match;
    while ((match = declaration.exec(source))) {
      variables[match[1]] = decodeStringLiteral(match[2]);
    }
    return variables;
  }

  function resolveOutputValue(expression, variables) {
    const value = expression.trim().replace(/;\s*$/, "");
    const literal = value.match(/^("(?:\\.|[^"\\])*")$/);
    if (literal) return decodeStringLiteral(literal[1]);
    const variable = value.match(/^([A-Za-z_$][\w$]*)$/);
    if (variable && Object.prototype.hasOwnProperty.call(variables, variable[1])) {
      return variables[variable[1]];
    }
    return null;
  }

  function previewLanguageOutput(source, language) {
    const variables = collectStringVariables(source);
    const results = [];
    const lines = source.split(/\r?\n/);

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line || line.startsWith("//") || line.startsWith("/*") ||
          line.startsWith("*") || line.startsWith("--") || line.startsWith("#")) continue;

      let expression = null;
      let newline = true;

      if (language === "fydey") {
        const match = line.match(/^text\s*:\s*("(?:\\.|[^"\\])*")\s*;?$/);
        if (match) expression = match[1];
      } else if (["y", "c"].includes(language)) {
        let match = line.match(/^printf\s*\(\s*("(?:\\.|[^"\\])*")\s*\)\s*;?$/);
        if (match) expression = match[1];
        if (!match) {
          match = line.match(/^puts\s*\(\s*("(?:\\.|[^"\\])*")\s*\)\s*;?$/);
          if (match) expression = match[1];
        }
      } else if (["yp", "java"].includes(language)) {
        const match = line.match(/^System\.out\.println?\s*\(\s*(.*?)\s*\)\s*;?$/);
        if (match) {
          expression = match[1];
          newline = /\.println\s*\(/.test(line);
        }
      } else if (["ypp", "cpp"].includes(language)) {
        const match = line.match(/^std::cout\s*<<\s*(.*?)\s*;$/);
        if (match) {
          const parts = match[1].split(/\s*<<\s*/);
          let text = "";
          let valid = true;
          for (const part of parts) {
            if (part === "std::endl" || part === "'\\n'") {
              newline = true;
              continue;
            }
            const value = resolveOutputValue(part, variables);
            if (value === null) { valid = false; break; }
            text += value;
          }
          if (valid) {
            results.push(text + (newline ? "\n" : ""));
            continue;
          }
        }
      } else if (language === "haskell") {
        const match = line.match(/^putStrLn?\s+(.*?)\s*$/);
        if (match) {
          expression = match[1];
          newline = /^putStrLn\b/.test(line);
        }
      } else if (language === "python") {
        const match = line.match(/^print\s*\(\s*(.*?)\s*\)\s*$/);
        if (match) expression = match[1];
      }

      if (expression !== null) {
        const value = resolveOutputValue(expression, variables);
        if (value === null) {
          throw new Error("Line " + (i + 1) + ": the output preview supports string literals and simple string variables.");
        }
        results.push(value + (newline ? "\n" : ""));
      }
    }

    if (["cheader", "cppheader"].includes(language)) {
      throw new Error("Header files define declarations for other programs; they are not standalone programs to run.");
    }
    if (!results.length) {
      throw new Error("No supported output statement was found. The Run preview recognizes basic text output syntax; it does not compile or execute the full language.");
    }
    return results.join("").replace(/\n$/, "");
  }

  async function runCurrentSource() {
    const button = $("run-button");
    const summary = $("run-summary");
    const output = $("run-output");
    const source = editor.getValue();
    button.disabled = true;
    button.textContent = "Running…";
    summary.textContent = "Previewing " + currentFilename + "…";
    output.textContent = "";
    $("run-dialog").showModal();
    try {
      const result = previewLanguageOutput(source, currentLanguage);
      output.textContent = result;
      summary.textContent = "Output preview · " + languages[currentLanguage].name + " syntax";
    } catch (error) {
      summary.textContent = "Output preview unavailable.";
      output.textContent = error && error.message ? error.message : String(error);
    } finally {
      button.disabled = false;
      button.textContent = "Run";
    }
  }

  $("run-button").addEventListener("click", runCurrentSource);
  $("close-run").addEventListener("click", () => $("run-dialog").close());
  $("run-dialog").addEventListener("click", (event) => {
    if (event.target === $("run-dialog")) $("run-dialog").close();
  });

  $("analyze-button").addEventListener("click", analyzeCurrentSource);
  $("close-analysis").addEventListener("click", () => $("analysis-dialog").close());
  $("analysis-dialog").addEventListener("click", (event) => {
    if (event.target === $("analysis-dialog")) $("analysis-dialog").close();
  });

  editor.on("change", () => { if (!isSwitchingFile) setDirty(true); });
  editor.on("cursorActivity", () => {
    const cursor = editor.getCursor();
    $("cursor-position").textContent = "Ln " + (cursor.line + 1) + ", Col " + (cursor.ch + 1);
  });
  editor.on("inputRead", () => { $("welcome-hint").hidden = editor.getValue().length > 0; });

  setLanguage("y", true);
  renderFileList();
  editor.setValue(examples.y);
  setDirty(false);
  editor.focus();
})();