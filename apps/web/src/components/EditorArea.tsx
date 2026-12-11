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
  const tabStripRef = useRef<HTMLDivElement | null>(null);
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

  const handleTabWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (!tabStripRef.current || e.deltaY === 0) return;
    tabStripRef.current.scrollLeft += e.deltaY;
  };

  return (
    <div className="flex h-full flex-col bg-[#09090b]">
      {/* Tab Bar */}
      <div className="flex h-9 shrink-0 select-none items-center justify-between border-b border-white/[0.06] bg-[#0d0d10]">
        <div
          ref={tabStripRef}
          onWheel={handleTabWheel}
          className="tabs-scrollbar flex h-full min-w-0 flex-1 items-center overflow-x-auto overflow-y-hidden"
        >
          {diffTab && (
            <div className="flex h-full shrink-0 items-center gap-2 border-r border-white/[0.06] bg-[#09090b] px-3 text-xs text-amber-300/90">
              <GitCompare className="h-3.5 w-3.5 shrink-0" />
              <span className="font-mono text-[11.5px]">
                {diffTab.path} ({diffTab.staged ? "staged" : "diff"})
              </span>
              <button
                type="button"
                onClick={closeDiffTab}
                className="btn-tactile rounded p-0.5 text-zinc-500 hover:bg-white/[0.08] hover:text-zinc-100"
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
                className={`group relative flex h-full shrink-0 cursor-pointer select-none items-center gap-2 border-r border-white/[0.05] px-3 text-xs transition-colors ${
                  isActive
                    ? "bg-[#09090b] text-zinc-100"
                    : "text-zinc-500 hover:bg-white/[0.03] hover:text-zinc-300"
                }`}
              >
                {isActive && (
                  <span className="pointer-events-none absolute inset-x-0 top-0 h-[1.5px] bg-sky-400/80" />
                )}
                <span className="max-w-[160px] truncate">{tab.name}</span>
                <div className="flex h-4 w-4 shrink-0 items-center justify-center">
                  {tab.dirty && (
                    <span className="h-1.5 w-1.5 rounded-full bg-amber-400 group-hover:hidden" />
                  )}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      closeTab(tab.path);
                    }}
                    className={`btn-tactile rounded p-0.5 text-zinc-500 hover:bg-white/[0.08] hover:text-zinc-100 ${
                      tab.dirty
                        ? "hidden group-hover:flex"
                        : isActive
                          ? "opacity-70 hover:opacity-100"
                          : "opacity-0 group-hover:opacity-100"
                    }`}
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {activeTab && !diffTab && (
          <div className="flex shrink-0 items-center gap-2 border-l border-white/[0.05] px-2.5">
            <span className="hidden max-w-[220px] truncate font-mono text-[11px] text-zinc-500 md:inline">
              {activeTab.path}
            </span>
            {activeTab.dirty && (
              <button
                type="button"
                onClick={() => void saveTab(activeTab.path)}
                className="btn-tactile flex items-center gap-1 rounded bg-zinc-100 px-2 py-0.5 text-[11px] font-medium text-zinc-950 hover:bg-white"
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
            theme="browcode-dark"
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
            <div className="flex h-full select-none items-center justify-center text-xs text-zinc-500">
              Binary file ({activeTab.path}) cannot be displayed in the text editor.
            </div>
          ) : (
            <Editor
              height="100%"
              theme="browcode-dark"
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
                padding: { top: 8 },
                fontFamily:
                  '"JetBrains Mono", "Fira Code", ui-monospace, SFMono-Regular, Menlo, monospace',
                smoothScrolling: true,
                cursorBlinking: "smooth",
                renderLineHighlight: "line",
                scrollBeyondLastLine: false,
                automaticLayout: true,
              }}
            />
          )
        ) : (
          <div className="flex h-full select-none flex-col items-center justify-center gap-2.5 text-zinc-500">
            <Code2 className="h-8 w-8 text-zinc-700" strokeWidth={1.5} />
            <div className="text-xs text-zinc-400">
              Open a file or press{" "}
              <kbd className="rounded border border-white/10 bg-[#141418] px-1.5 py-0.5 font-mono text-[11px] text-zinc-300">
                Ctrl+P
              </kbd>
            </div>
            <div className="text-[11px] text-zinc-600">
              End-to-end encrypted workspace
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
