import { loader } from "@monaco-editor/react";
import * as monaco from "monaco-editor";
import editorWorker from "monaco-editor/esm/vs/editor/editor.worker?worker";
import cssWorker from "monaco-editor/esm/vs/language/css/css.worker?worker";
import htmlWorker from "monaco-editor/esm/vs/language/html/html.worker?worker";
import jsonWorker from "monaco-editor/esm/vs/language/json/json.worker?worker";
import tsWorker from "monaco-editor/esm/vs/language/typescript/ts.worker?worker";

let initialized = false;

/** Configure Monaco Editor with Vite-bundled workers and the `browcode-dark` and `browcode-light` themes. */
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
      "editor.background": "#111317",
      "editor.foreground": "#eceef2",
      "editor.lineHighlightBackground": "#171a21",
      "editor.selectionBackground": "#2a3140",
      "editor.inactiveSelectionBackground": "#1f2430",
      "editorLineNumber.foreground": "#475063",
      "editorLineNumber.activeForeground": "#cbd5e1",
      "editorGutter.background": "#111317",
      "editorIndentGuide.background1": "#1d212b",
      "editorIndentGuide.activeBackground1": "#2f3545",
      "editorCursor.foreground": "#e8834a",
      "editorWidget.background": "#171a21",
      "editorWidget.border": "#262b38",
      "diffEditor.insertedTextBackground": "#3fb95022",
      "diffEditor.removedTextBackground": "#f8514922",
      "scrollbarSlider.background": "#2f354580",
      "scrollbarSlider.hoverBackground": "#434c63a0",
      "scrollbarSlider.activeBackground": "#e8834a90",
    },
  });

  monaco.editor.defineTheme("browcode-light", {
    base: "vs",
    inherit: true,
    rules: [],
    colors: {
      "editor.background": "#fbfbfc",
      "editor.foreground": "#1b1e25",
      "editor.lineHighlightBackground": "#f2f3f6",
      "editor.selectionBackground": "#f3d3bf",
      "editor.inactiveSelectionBackground": "#ebe2dc",
      "editorLineNumber.foreground": "#a2a9b6",
      "editorLineNumber.activeForeground": "#3b414d",
      "editorGutter.background": "#fbfbfc",
      "editorIndentGuide.background1": "#e7e9ee",
      "editorIndentGuide.activeBackground1": "#cdd2db",
      "editorCursor.foreground": "#d86a2c",
      "editorWidget.background": "#ffffff",
      "editorWidget.border": "#e1e4ea",
      "diffEditor.insertedTextBackground": "#1a7f3722",
      "diffEditor.removedTextBackground": "#cf222e22",
      "scrollbarSlider.background": "#cdd2db80",
      "scrollbarSlider.hoverBackground": "#b3b9c5a0",
      "scrollbarSlider.activeBackground": "#d86a2c90",
    },
  });

  loader.config({ monaco });
}
