import Editor, { DiffEditor, type Monaco } from "@monaco-editor/react";
import {
  Bot,
  GitCompare,
  Save,
  Search,
  Sparkles,
  TerminalSquare,
  X,
} from "lucide-react";
import type * as monacoNs from "monaco-editor";
import { useEffect, useRef } from "react";
import { FileTypeBadge } from "../lib/file-icons.js";
import { detectMonacoLanguage } from "../lib/language.js";
import { ensureMonacoSetup } from "../lib/monaco-setup.js";
import { useBrowcodeStore } from "../stores/browcode-store.js";

ensureMonacoSetup();

export function EditorArea() {
  const tabs = useBrowcodeStore((s) => s.tabs);
  const activeTabPath = useBrowcodeStore((s) => s.activeTabPath);
  const diffTab = useBrowcodeStore((s) => s.diffTab);
  const sessionInfo = useBrowcodeStore((s) => s.sessionInfo);
  const setActiveTab = useBrowcodeStore((s) => s.setActiveTab);
  const closeTab = useBrowcodeStore((s) => s.closeTab);
  const closeDiffTab = useBrowcodeStore((s) => s.closeDiffTab);
  const updateTabContent = useBrowcodeStore((s) => s.updateTabContent);
  const saveTab = useBrowcodeStore((s) => s.saveTab);
  const setSelectionContext = useBrowcodeStore((s) => s.setSelectionContext);
  const setQuickOpenVisible = useBrowcodeStore((s) => s.setQuickOpenVisible);
  const setLeftPanel = useBrowcodeStore((s) => s.setLeftPanel);
  const toggleTerminal = useBrowcodeStore((s) => s.toggleTerminal);
  const showChat = useBrowcodeStore((s) => s.showChat);
  const toggleChat = useBrowcodeStore((s) => s.toggleChat);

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
    <div className="flex h-full flex-col bg-[#090b10]">
      {/* Tab Bar */}
      <div className="flex h-9 shrink-0 select-none items-center justify-between border-b border-white/[0.06] bg-[#0d1017]">
        <div
          ref={tabStripRef}
          onWheel={handleTabWheel}
          className="tabs-scrollbar flex h-full min-w-0 flex-1 items-center overflow-x-auto overflow-y-hidden"
        >
          {diffTab && (
            <div className="relative flex h-full shrink-0 items-center gap-2 border-r border-white/[0.06] bg-[#090b10] px-3 text-xs text-amber-300">
              <span className="pointer-events-none absolute inset-x-0 top-0 h-[1.5px] bg-amber-400/80" />
              <GitCompare className="h-3.5 w-3.5 shrink-0" />
              <span className="font-mono text-[11.5px]">
                {diffTab.path} ({diffTab.staged ? "staged" : "diff"})
              </span>
              <button
                type="button"
                onClick={closeDiffTab}
                className="btn-tactile rounded p-0.5 text-slate-500 hover:bg-white/[0.08] hover:text-slate-100"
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
                    ? "bg-[#090b10] text-slate-100"
                    : "text-slate-500 hover:bg-white/[0.03] hover:text-slate-300"
                }`}
              >
                {isActive && (
                  <span className="pointer-events-none absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r from-sky-400 via-indigo-400 to-violet-400" />
                )}
                <FileTypeBadge fileName={tab.name} />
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
                    className={`btn-tactile rounded p-0.5 text-slate-500 hover:bg-white/[0.08] hover:text-slate-100 ${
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
            <span className="hidden max-w-[240px] truncate font-mono text-[11px] text-slate-500 md:inline">
              {activeTab.path}
            </span>
            {activeTab.dirty && (
              <button
                type="button"
                onClick={() => void saveTab(activeTab.path)}
                className="btn-tactile flex items-center gap-1 rounded bg-sky-500/90 px-2 py-0.5 text-[11px] font-medium text-slate-950 hover:bg-sky-400"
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
            <div className="flex h-full select-none items-center justify-center text-xs text-slate-500">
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
          <div className="bg-ide-aurora flex h-full select-none flex-col items-center justify-center px-6">
            <div className="w-full max-w-md space-y-6 text-center">
              <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl border border-sky-400/20 bg-gradient-to-br from-sky-500/15 via-indigo-500/15 to-violet-500/15 shadow-[0_0_24px_rgba(56,189,248,0.12)]">
                <Sparkles className="h-5 w-5 text-sky-400" />
              </div>

              <div className="space-y-1">
                <h2 className="text-sm font-semibold tracking-tight text-slate-200">
                  {sessionInfo?.workspace.name ?? "Browcode Workspace"}
                </h2>
                <p className="font-mono text-[11px] text-slate-500">
                  {sessionInfo?.workspace.rootPath ?? "Encrypted remote session"}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2 text-left">
                <button
                  type="button"
                  onClick={() => setQuickOpenVisible(true)}
                  className="btn-tactile flex items-center justify-between rounded-lg border border-white/[0.07] bg-[#0f131c]/80 px-3 py-2 text-xs text-slate-300 shadow-[inset_0_1px_0_rgba(255,255,255,0.03)] hover:border-sky-400/30 hover:bg-[#141925]"
                >
                  <span className="flex items-center gap-2">
                    <Search className="h-3.5 w-3.5 text-sky-400" />
                    Quick Open
                  </span>
                  <kbd className="rounded bg-white/[0.06] px-1.5 py-0.5 font-mono text-[10px] text-slate-400">
                    Ctrl+P
                  </kbd>
                </button>

                <button
                  type="button"
                  onClick={() => setLeftPanel("search")}
                  className="btn-tactile flex items-center justify-between rounded-lg border border-white/[0.07] bg-[#0f131c]/80 px-3 py-2 text-xs text-slate-300 shadow-[inset_0_1px_0_rgba(255,255,255,0.03)] hover:border-indigo-400/30 hover:bg-[#141925]"
                >
                  <span className="flex items-center gap-2">
                    <Search className="h-3.5 w-3.5 text-indigo-400" />
                    Grep Code
                  </span>
                  <kbd className="rounded bg-white/[0.06] px-1.5 py-0.5 font-mono text-[10px] text-slate-400">
                    Ctrl+⇧+F
                  </kbd>
                </button>

                <button
                  type="button"
                  onClick={toggleTerminal}
                  className="btn-tactile flex items-center justify-between rounded-lg border border-white/[0.07] bg-[#0f131c]/80 px-3 py-2 text-xs text-slate-300 shadow-[inset_0_1px_0_rgba(255,255,255,0.03)] hover:border-emerald-400/30 hover:bg-[#141925]"
                >
                  <span className="flex items-center gap-2">
                    <TerminalSquare className="h-3.5 w-3.5 text-emerald-400" />
                    Terminal
                  </span>
                  <kbd className="rounded bg-white/[0.06] px-1.5 py-0.5 font-mono text-[10px] text-slate-400">
                    Ctrl+`
                  </kbd>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    if (!showChat) toggleChat();
                  }}
                  className="btn-tactile flex items-center justify-between rounded-lg border border-white/[0.07] bg-[#0f131c]/80 px-3 py-2 text-xs text-slate-300 shadow-[inset_0_1px_0_rgba(255,255,255,0.03)] hover:border-violet-400/30 hover:bg-[#141925]"
                >
                  <span className="flex items-center gap-2">
                    <Bot className="h-3.5 w-3.5 text-violet-400" />
                    OpenCode
                  </span>
                  <span className="text-[10px] text-slate-500">Agent</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
