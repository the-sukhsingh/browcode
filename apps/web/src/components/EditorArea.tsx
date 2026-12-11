import Editor, { DiffEditor, type Monaco } from "@monaco-editor/react";
import type * as monacoNs from "monaco-editor";
import { useEffect, useRef } from "react";
import { FileTypeBadge } from "../lib/file-icons.js";
import { detectMonacoLanguage } from "../lib/language.js";
import { ensureMonacoSetup } from "../lib/monaco-setup.js";
import { useTheme } from "../lib/theme.js";
import { useBrowcodeStore } from "../stores/browcode-store.js";
import { BrowcodeMark } from "./BrowcodeLogo.js";
import { CloseIcon, GitDiffIcon, SaveIcon } from "./icons/index.js";

ensureMonacoSetup();

export function EditorArea() {
  const monacoTheme = useTheme() === "dark" ? "browcode-dark" : "browcode-light";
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

  const shortcuts = [
    { label: "Quick Open File", keys: "Ctrl+P", onClick: () => setQuickOpenVisible(true) },
    { label: "Search Workspace", keys: "Ctrl+Shift+F", onClick: () => setLeftPanel("search") },
    { label: "Toggle Terminal", keys: "Ctrl+`", onClick: toggleTerminal },
    {
      label: "OpenCode Agent",
      keys: showChat ? "Open" : "Show",
      onClick: () => {
        if (!showChat) toggleChat();
      },
    },
  ];

  return (
    <div className="flex h-full flex-col bg-background">
      {/* Tab Bar */}
      <div className="flex h-9 shrink-0 select-none items-center justify-between border-b border-border bg-surface">
        <div
          ref={tabStripRef}
          onWheel={handleTabWheel}
          className="tabs-scrollbar flex h-full min-w-0 flex-1 items-center overflow-x-auto overflow-y-hidden"
        >
          {diffTab && (
            <div className="relative flex h-full shrink-0 items-center gap-2 border-r border-border bg-background px-3 text-xs text-warning">
              <span className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-warning" />
              <GitDiffIcon className="h-3.5 w-3.5 shrink-0 text-muted-foreground" accentColor="#d29922" />
              <span className="font-mono text-[11.5px]">
                {diffTab.path} ({diffTab.staged ? "staged" : "diff"})
              </span>
              <button
                type="button"
                onClick={closeDiffTab}
                className="btn-tactile rounded p-0.5 text-faint hover:bg-surface-hover hover:text-foreground"
              >
                <CloseIcon className="h-3 w-3" />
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
                className={`group relative flex h-full shrink-0 cursor-pointer select-none items-center gap-2 border-r border-border px-3 text-xs transition-colors ${
                  isActive
                    ? "bg-background text-foreground"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                {isActive && (
                  <span className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-primary" />
                )}
                <FileTypeBadge fileName={tab.name} />
                <span className="max-w-[160px] truncate">{tab.name}</span>
                <div className="flex h-4 w-4 shrink-0 items-center justify-center">
                  {tab.dirty && (
                    <span className="h-1.5 w-1.5 rounded-full bg-primary group-hover:hidden" />
                  )}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      closeTab(tab.path);
                    }}
                    className={`btn-tactile rounded p-0.5 text-faint hover:bg-surface-hover hover:text-foreground ${
                      tab.dirty
                        ? "hidden group-hover:flex"
                        : isActive
                          ? "opacity-75 hover:opacity-100"
                          : "opacity-0 group-hover:opacity-100"
                    }`}
                  >
                    <CloseIcon className="h-3 w-3" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {activeTab && !diffTab && (
          <div className="flex shrink-0 items-center gap-2 border-l border-border px-2.5">
            <span className="hidden max-w-[240px] truncate font-mono text-[11px] text-faint md:inline">
              {activeTab.path}
            </span>
            {activeTab.dirty && (
              <button
                type="button"
                onClick={() => void saveTab(activeTab.path)}
                className="btn-tactile flex items-center gap-1 rounded bg-primary px-2 py-0.5 text-[11px] font-semibold text-primary-foreground hover:bg-primary-hover"
              >
                <SaveIcon className="h-3 w-3" />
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
            theme={monacoTheme}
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
            <div className="flex h-full select-none items-center justify-center text-xs text-faint">
              Binary file ({activeTab.path}) cannot be displayed in the text editor.
            </div>
          ) : (
            <Editor
              height="100%"
              theme={monacoTheme}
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
          <div className="flex h-full select-none flex-col items-center justify-center px-6">
            <div className="w-full max-w-sm space-y-5">
              <div className="flex items-center gap-3 border-b border-border pb-4">
                <BrowcodeMark size={30} />
                <div className="min-w-0 space-y-0.5">
                  <h2 className="truncate text-sm font-semibold tracking-[-0.02em] text-foreground">
                    {sessionInfo?.workspace.name ?? "Browcode Workspace"}
                  </h2>
                  <p className="truncate font-mono text-[11px] text-faint">
                    {sessionInfo?.workspace.rootPath ?? "Remote workspace"}
                  </p>
                </div>
              </div>

              <div className="space-y-1">
                {shortcuts.map((item) => (
                  <button
                    key={item.label}
                    type="button"
                    onClick={item.onClick}
                    className="btn-tactile flex w-full items-center justify-between rounded-md px-2.5 py-2 text-xs text-muted-foreground hover:bg-muted hover:text-foreground"
                  >
                    <span>{item.label}</span>
                    <kbd className="rounded border border-input bg-surface px-1.5 py-0.5 font-mono text-[10.5px] text-muted-foreground">
                      {item.keys}
                    </kbd>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
