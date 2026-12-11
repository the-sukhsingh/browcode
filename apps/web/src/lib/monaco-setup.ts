import { loader } from "@monaco-editor/react";
import * as monaco from "monaco-editor";
import editorWorker from "monaco-editor/esm/vs/editor/editor.worker?worker";
import cssWorker from "monaco-editor/esm/vs/language/css/css.worker?worker";
import htmlWorker from "monaco-editor/esm/vs/language/html/html.worker?worker";
import jsonWorker from "monaco-editor/esm/vs/language/json/json.worker?worker";
import tsWorker from "monaco-editor/esm/vs/language/typescript/ts.worker?worker";

let initialized = false;

/** Configure Monaco Editor with Vite-bundled workers and the minimal `browcode-dark` theme. */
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
      "editor.background": "#09090b",
      "editor.foreground": "#e4e4e7",
      "editor.lineHighlightBackground": "#111115",
      "editor.selectionBackground": "#27272a",
      "editor.inactiveSelectionBackground": "#1c1c21",
      "editorLineNumber.foreground": "#3f3f46",
      "editorLineNumber.activeForeground": "#a1a1aa",
      "editorGutter.background": "#09090b",
      "editorIndentGuide.background1": "#18181b",
      "editorIndentGuide.activeBackground1": "#27272a",
      "editorCursor.foreground": "#38bdf8",
      "editorWidget.background": "#111114",
      "editorWidget.border": "#27272a",
      "diffEditor.insertedTextBackground": "#10b9811f",
      "diffEditor.removedTextBackground": "#f43f4f1f",
      "scrollbarSlider.background": "#ffffff18",
      "scrollbarSlider.hoverBackground": "#ffffff30",
      "scrollbarSlider.activeBackground": "#ffffff45",
    },
  });

  loader.config({ monaco });
}
