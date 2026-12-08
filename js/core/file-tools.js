/* Shared file helpers used by the YEdit editor. */
(() => {
  "use strict";
  window.YEditFileTools = {
    extensionOf(filename) {
      const dot = String(filename || "").lastIndexOf(".");
      return dot < 0 ? "" : String(filename).slice(dot).toLowerCase();
    },
    downloadText(filename, text) {
      const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = filename;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    }
  };
})();