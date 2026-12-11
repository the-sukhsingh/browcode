import Editor, { DiffEditor, type Monaco } from "@monaco-editor/react";
import { Code2, GitCompare, Save, X } from "lucide-react";
import type * as monacoNs from "monaco-editor";
import { useEffect, useRef } from "react";
import { detectMonacoLanguage } from "../lib/language.js";
import { ensureMonacoSetup } from "../lib/monaco-setup.js";
import { useBrowcodeStore } from "../stores/browcode-store.js";

ensureMonacoSetup();

export function EditorArea() {
  const tabs = useBrowcodeStore((s) => s.tabs);
  const activeTabPath = useBrowcodeStore((s) => s.activeTabPath);
  const diffTab = useBrowcodeStore((s) => s.diffTab);
  const setActiveTab = useBrowcodeStore((s) => s.setActiveTab);
  const closeTab = useBrowcodeStore((s) => s.closeTab);
  const closeDiffTab = useBrowcodeStore((s) => s.closeDiffTab);
  const updateTabContent = useBrowcodeStore((s) => s.updateTabContent);
  const saveTab = useBrowcodeStore((s) => s.saveTab);
  const setSelectionContext = useBrowcodeStore((s) => s.setSelectionContext);
  const setQuickOpenVisible = useBrowcodeStore((s) => s.setQuickOpenVisible);

  const editorRef = useRef<monacoNs.editor.IStandaloneCodeEditor | null>(null);
  const activeTab = tabs.find((t) => t.path === activeTabPath) ?? null;

  useEffect(() => {
    if (!editorRef.current || !activeTab?.revealLine) return;
    const editor = editorRef.current;
    const line = activeTab.revealLine;
    const column = activeTab.revealColumn ?? 1;
    editor.revealLineInCenter(line);
    editor.setPosition({ lineNumber: line, column });
    editor.focus();
  }, [activeTab?.path, activeTab?.revealLine, activeTab?.revealColumn]);

  const handleEditorMount = (
    editor: monacoNs.editor.IStandaloneCodeEditor,
    monaco: Monaco,
  ) => {
    editorRef.current = editor;
    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyS, () => {
      const currentPath = useBrowcodeStore.getState().activeTabPath;
      if (currentPath) void useBrowcodeStore.getState().saveTab(currentPath);
    });
    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyP, () => {
      setQuickOpenVisible(true);
    });

    editor.onDidChangeCursorSelection(() => {
      const sel = editor.getSelection();
      const model = editor.getModel();
      const currentPath = useBrowcodeStore.getState().activeTabPath;
      if (!sel || !model || !currentPath || sel.isEmpty()) {
        setSelectionContext(null);
        return;
      }
      const text = model.getValueInRange(sel);
      if (!text.trim()) {
        setSelectionContext(null);
        return;
      }
      setSelectionContext({
        path: currentPath,
        startLine: sel.startLineNumber,
        endLine: sel.endLineNumber,
        text: text.slice(0, 8000),
      });
    });

    if (activeTab?.revealLine) {
      editor.revealLineInCenter(activeTab.revealLine);
      editor.setPosition({
        lineNumber: activeTab.revealLine,
        column: activeTab.revealColumn ?? 1,
      });
    }
  };

  return (
    <div className="flex h-full flex-col bg-[#0b0e14]">
      {/* Tab Bar */}
      <div className="flex h-9 shrink-0 items-center justify-between border-b border-[#1e2430] bg-[#10141c] px-1">
        <div className="flex h-full min-w-0 flex-1 items-center overflow-x-auto">
          {diffTab && (
            <div className="flex h-full shrink-0 items-center gap-2 border-r border-[#1e2430] bg-[#0b0e14] px-3 text-xs text-amber-300">
              <GitCompare className="h-3.5 w-3.5" />
              <span className="font-mono">
                {diffTab.path} ({diffTab.staged ? "staged" : "diff"})
              </span>
              <button
                onClick={closeDiffTab}
                className="rounded p-0.5 text-slate-400 hover:bg-[#1f2737] hover:text-white"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          )}

          {tabs.map((tab) => {
            const isActive = !diffTab && tab.path === activeTabPath;
            return (
              <div
                key={tab.path}
                onClick={() => setActiveTab(tab.path)}
                title={tab.path}
                className={`group flex h-full shrink-0 cursor-pointer items-center gap-2 border-r border-[#1e2430] px-3 text-xs transition-colors ${
                  isActive
                    ? "bg-[#0b0e14] text-slate-100 border-t-2 border-t-sky-500"
                    : "text-slate-400 hover:bg-[#161b26] hover:text-slate-200"
                }`}
              >
                <span className="truncate max-w-[160px]">{tab.name}</span>
                {tab.dirty && <span className="h-2 w-2 rounded-full bg-amber-400" />}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    closeTab(tab.path);
                  }}
                  className="rounded p-0.5 text-slate-500 opacity-70 hover:bg-[#232b3b] hover:text-slate-100 group-hover:opacity-100"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            );
          })}
        </div>

        {activeTab && !diffTab && (
          <div className="flex shrink-0 items-center gap-2 px-2">
            <span className="hidden text-[11px] font-mono text-slate-500 md:inline">
              {activeTab.path}
            </span>
            {activeTab.dirty && (
              <button
                onClick={() => void saveTab(activeTab.path)}
                className="flex items-center gap-1 rounded bg-sky-600/90 px-2 py-0.5 text-[11px] font-medium text-white hover:bg-sky-500"
              >
                <Save className="h-3 w-3" />
                Save
              </button>
            )}
          </div>
        )}
      </div>

      {/* Main Editor Surface */}
      <div className="relative flex-1 overflow-hidden">
        {diffTab ? (
          <DiffEditor
            height="100%"
            theme="vs-dark"
            language={detectMonacoLanguage(diffTab.path)}
            original={diffTab.originalContent}
            modified={diffTab.modifiedContent}
            options={{
              readOnly: true,
              renderSideBySide: true,
              minimap: { enabled: false },
              fontSize: 13,
              scrollBeyondLastLine: false,
            }}
          />
        ) : activeTab ? (
          activeTab.isBinary ? (
            <div className="flex h-full items-center justify-center text-sm text-slate-500">
              Binary file ({activeTab.path}) cannot be displayed in the text editor.
            </div>
          ) : (
            <Editor
              height="100%"
              theme="vs-dark"
              path={activeTab.path}
              language={detectMonacoLanguage(activeTab.path)}
              value={activeTab.content}
              onChange={(val) => updateTabContent(activeTab.path, val ?? "")}
              onMount={handleEditorMount}
              options={{
                minimap: { enabled: false },
                fontSize: 13,
                lineHeight: 20,
                tabSize: 2,
                fontFamily:
                  '"JetBrains Mono", "Fira Code", ui-monospace, SFMono-Regular, Menlo, monospace',
                smoothScrolling: true,
                cursorBlinking: "smooth",
                scrollBeyondLastLine: false,
                automaticLayout: true,
              }}
            />
          )
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-3 text-slate-500">
            <Code2 className="h-10 w-10 text-slate-700" />
            <div className="text-sm font-medium text-slate-400">
              Select a file or press <kbd className="rounded bg-[#161b26] px-1.5 py-0.5 font-mono text-xs text-slate-300">Ctrl+P</kbd> to quick open
            </div>
            <div className="text-xs text-slate-600">
              End-to-end encrypted connection to your remote workspace
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
