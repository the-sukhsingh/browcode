import { loader } from "@monaco-editor/react";
import * as monaco from "monaco-editor";
import editorWorker from "monaco-editor/esm/vs/editor/editor.worker?worker";
import cssWorker from "monaco-editor/esm/vs/language/css/css.worker?worker";
import htmlWorker from "monaco-editor/esm/vs/language/html/html.worker?worker";
import jsonWorker from "monaco-editor/esm/vs/language/json/json.worker?worker";
import tsWorker from "monaco-editor/esm/vs/language/typescript/ts.worker?worker";

let initialized = false;

/** Configure Monaco Editor with Vite-bundled workers and the `browcode-dark` theme. */
export function ensureMonacoSetup(): void {
  if (initialized || typeof self === "undefined") return;
  initialized = true;

  (self as unknown as { MonacoEnvironment: unknown }).MonacoEnvironment = {
    getWorker(_: unknown, label: string) {
      if (label === "json") return new jsonWorker();
      if (label === "css" || label === "scss" || label === "less") return new cssWorker();
      if (label === "html" || label === "handlebars" || label === "razor") return new htmlWorker();
      if (label === "typescript" || label === "javascript") return new tsWorker();
      return new editorWorker();
    },
  };

  monaco.editor.defineTheme("browcode-dark", {
    base: "vs-dark",
    inherit: true,
    rules: [],
    colors: {
      "editor.background": "#090b10",
      "editor.foreground": "#e4e8f0",
      "editor.lineHighlightBackground": "#111520",
      "editor.selectionBackground": "#1e293b",
      "editor.inactiveSelectionBackground": "#161d2b",
      "editorLineNumber.foreground": "#3c4558",
      "editorLineNumber.activeForeground": "#94a3b8",
      "editorGutter.background": "#090b10",
      "editorIndentGuide.background1": "#151924",
      "editorIndentGuide.activeBackground1": "#293246",
      "editorCursor.foreground": "#38bdf8",
      "editorWidget.background": "#0f1219",
      "editorWidget.border": "#1e2536",
      "diffEditor.insertedTextBackground": "#10b98122",
      "diffEditor.removedTextBackground": "#f43f5e22",
      "scrollbarSlider.background": "#94a3b81f",
      "scrollbarSlider.hoverBackground": "#94a3b838",
      "scrollbarSlider.activeBackground": "#38bdf855",
    },
  });

  loader.config({ monaco });
}
