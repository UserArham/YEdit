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
    editor.setOption("mode", language.mode);
    editor.setOption("indentUnit", language.indent);
    editor.setOption("tabSize", language.indent);
    $("tab-language").textContent = language.name;
    $("status-language").textContent = language.name;
    $("run-button").disabled = key !== "fydey";
    $("run-button").title = key === "fydey" ? "Run FydeY output" : "Run is currently available for FydeY only";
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
    const previousExtension = languages[currentLanguage].extension;
    const nextExtension = languages[next].extension;
    setLanguage(next, false);
    if (currentFilename.endsWith(previousExtension)) {
      updateFilename(currentFilename.slice(0, -previousExtension.length) + nextExtension);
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

  async function runCurrentSource() {
    const button = $("run-button");
    const summary = $("run-summary");
    const output = $("run-output");
    const source = editor.getValue();
    button.disabled = true;
    button.textContent = "Running…";
    summary.textContent = "Running " + currentFilename + "…";
    output.textContent = "";
    $("run-dialog").showModal();
    try {
      if (currentLanguage === "fydey") {
        const lines = source.split(/\r?\n/);
        const results = [];
        for (let i = 0; i < lines.length; i++) {
          const line = lines[i].trim();
          if (!line || line.startsWith("//")) continue;
          const match = line.match(/^text\s*:\s*"((?:[^"\\]|\\.)*)"\s*;?$/);
          if (!match) throw new Error("Line " + (i + 1) + ': expected text: "your message"');
          results.push(match[1].replace(/\\n/g, "\n").replace(/\\t/g, "\t").replace(/\\r/g, "\r").replace(/\\"/g, '"').replace(/\\\\/g, "\\"));
        }
        output.textContent = results.join("\n");
        summary.textContent = "Finished · FydeY text output";
      } else if (currentLanguage === "python") {
        const runtime = await getPythonAnalyzer();
        runtime.runPython("import sys, io\n_yedit_stdout = io.StringIO()\n_yedit_old_stdout = sys.stdout\nsys.stdout = _yedit_stdout");
        try {
          await runtime.runPythonAsync(source);
          output.textContent = runtime.runPython("_yedit_stdout.getvalue()");
          summary.textContent = "Finished · Python (Pyodide)";
        } finally {
          runtime.runPython("sys.stdout = _yedit_old_stdout");
        }
      } else {
        summary.textContent = "Runtime unavailable";
        output.textContent = "YEdit does not currently include a browser compiler/runtime for " +
          (languages[currentLanguage]?.name || currentLanguage) +
          ". The code is still editable and can be analyzed, but Run cannot execute this language yet.";
      }
    } catch (error) {
      summary.textContent = "Program stopped with an error.";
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

  editor.on("change", () => setDirty(true));
  editor.on("cursorActivity", () => {
    const cursor = editor.getCursor();
    $("cursor-position").textContent = "Ln " + (cursor.line + 1) + ", Col " + (cursor.ch + 1);
  });
  editor.on("inputRead", () => { $("welcome-hint").hidden = editor.getValue().length > 0; });

  setLanguage("y", true);
  editor.setValue(examples.y);
  setDirty(false);
  editor.focus();
})();