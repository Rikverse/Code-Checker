import React, { useEffect, useRef, useState } from "react";
import {
  Copy,
  Check,
  RotateCcw,
  Trash2,
  Play,
  Bug,
  Terminal,
  Upload,
  FileCode2,
  Loader2,
  Wand2,
  FolderPlus,
} from "lucide-react";
import { basicSetup } from "codemirror";
import { EditorState, Compartment, StateEffect, StateField } from "@codemirror/state";
import {
  EditorView,
  Decoration,
  DecorationSet,
  placeholder as cmPlaceholder,
} from "@codemirror/view";
import { indentUnit } from "@codemirror/language";
import { oneDark } from "@codemirror/theme-one-dark";
import { javascript } from "@codemirror/lang-javascript";
import { python } from "@codemirror/lang-python";
import { cpp } from "@codemirror/lang-cpp";
import { java } from "@codemirror/lang-java";
import { html } from "@codemirror/lang-html";
import { css } from "@codemirror/lang-css";
import { go } from "@codemirror/lang-go";
import { rust } from "@codemirror/lang-rust";
import { sql } from "@codemirror/lang-sql";

import {
  AnalysisMode,
  CodeSample,
  LanguageType,
  ProjectItem,
  UserSettings,
} from "../types";
import { LanguageSelector } from "./workspace/LanguageSelector";
import { IdeFileExplorer } from "./workspace/IdeFileExplorer";
import { detectLanguageFromFileName } from "../utils/languageUtils";
import { formatSourceCode } from "../utils/codeFormatter";

interface CodeEditorProps {
  code: string;
  setCode: (code: string) => void;
  language: LanguageType;
  setLanguage: (lang: LanguageType) => void;
  fileName: string;
  setFileName: (name: string) => void;
  highlightedLine?: number | null;
  errorLine?: number | null;
  onLineClick?: (line: number) => void;
  onRunAction: () => void;
  onResetCode: () => void;
  isLoading: boolean;
  loadingStage?: string;
  mode: AnalysisMode;
  terminalErrorText: string;
  setTerminalErrorText: (text: string) => void;
  settings: UserSettings;
  projects: ProjectItem[];
  onOpenProject: (project: ProjectItem) => void;
  onSelectSample: (sample: CodeSample) => void;
  onFileLoaded?: (fileName: string, detectedLang: LanguageType | null) => void;
  onFileError?: (message: string) => void;
  onSaveProject?: () => void;
  onFormatApplied?: () => void;
}

const ALLOWED_UPLOAD_EXTENSIONS = new Set([
  ".js",
  ".jsx",
  ".mjs",
  ".cjs",
  ".ts",
  ".tsx",
  ".mts",
  ".py",
  ".pyw",
  ".cpp",
  ".cc",
  ".cxx",
  ".h",
  ".hpp",
  ".java",
  ".html",
  ".htm",
  ".css",
  ".go",
  ".rs",
  ".sql",
  ".txt",
  ".log",
]);

const MAX_UPLOAD_BYTES = 512 * 1024; // 512 KB
const MAX_UPLOAD_CHARS = 200_000;

function sanitizeUploadedFileName(rawName: string): string {
  const baseName = rawName.replace(/^.*[\\/]/, "");
  const cleaned = baseName.replace(/[^\w.\- ()]/g, "_").trim().slice(0, 80);
  if (!cleaned || cleaned === "." || cleaned === "..") {
    return "uploaded.txt";
  }
  return cleaned;
}

function hasAllowedExtension(fileName: string): boolean {
  const lower = fileName.toLowerCase();
  for (const ext of ALLOWED_UPLOAD_EXTENSIONS) {
    if (lower.endsWith(ext)) return true;
  }
  return false;
}

function getLanguageExtension(lang: LanguageType, mode: AnalysisMode) {
  if (mode === "terminal") return [];
  switch (lang) {
    case "javascript":
      return javascript({ jsx: true });
    case "typescript":
      return javascript({ typescript: true, jsx: true });
    case "python":
      return python();
    case "cpp":
      return cpp();
    case "java":
      return java();
    case "html":
      return html();
    case "css":
      return css();
    case "go":
      return go();
    case "rust":
      return rust();
    case "sql":
      return sql();
    default:
      return javascript();
  }
}

const setHighlightLinesEffect = StateEffect.define<{
  errorLine: number | null;
  selectedLine: number | null;
}>();

const lineHighlightField = StateField.define<DecorationSet>({
  create() {
    return Decoration.none;
  },
  update(decorations, tr) {
    decorations = decorations.map(tr.changes);
    for (const effect of tr.effects) {
      if (effect.is(setHighlightLinesEffect)) {
        const builder: { from: number; dec: Decoration }[] = [];
        const doc = tr.state.doc;

        if (
          effect.value.errorLine &&
          effect.value.errorLine >= 1 &&
          effect.value.errorLine <= doc.lines
        ) {
          const line = doc.line(effect.value.errorLine);
          builder.push({
            from: line.from,
            dec: Decoration.line({ attributes: { class: "cm-line-error" } }),
          });
        }

        if (
          effect.value.selectedLine &&
          effect.value.selectedLine >= 1 &&
          effect.value.selectedLine <= doc.lines &&
          effect.value.selectedLine !== effect.value.errorLine
        ) {
          const line = doc.line(effect.value.selectedLine);
          builder.push({
            from: line.from,
            dec: Decoration.line({ attributes: { class: "cm-line-selected" } }),
          });
        }

        builder.sort((a, b) => a.from - b.from);
        return Decoration.set(builder.map((b) => b.dec.range(b.from)));
      }
    }
    return decorations;
  },
  provide: (field) => EditorView.decorations.from(field),
});

export const CodeEditor: React.FC<CodeEditorProps> = ({
  code,
  setCode,
  language,
  setLanguage,
  fileName,
  setFileName,
  highlightedLine = null,
  errorLine = null,
  onLineClick,
  onRunAction,
  onResetCode,
  isLoading,
  loadingStage,
  mode,
  terminalErrorText,
  setTerminalErrorText,
  settings,
  projects,
  onOpenProject,
  onSelectSample,
  onFileLoaded,
  onFileError,
  onSaveProject,
  onFormatApplied,
}) => {
  const [copied, setCopied] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const editorHostRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<EditorView | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const langCompartmentRef = useRef(new Compartment());
  const wrapCompartmentRef = useRef(new Compartment());
  const themeCompartmentRef = useRef(new Compartment());
  const tabCompartmentRef = useRef(new Compartment());
  const placeholderCompartmentRef = useRef(new Compartment());

  const activeValue = mode === "terminal" ? terminalErrorText : code;

  const onChangeRef = useRef<(val: string) => void>(() => {});
  onChangeRef.current = (val: string) => {
    if (mode === "terminal") {
      setTerminalErrorText(val);
    } else {
      setCode(val);
    }
  };

  const onLineClickRef = useRef(onLineClick);
  onLineClickRef.current = onLineClick;

  useEffect(() => {
    if (!editorHostRef.current) return;

    const updateListener = EditorView.updateListener.of((update) => {
      if (update.docChanged) {
        onChangeRef.current(update.state.doc.toString());
      }
      if (update.selectionSet && onLineClickRef.current) {
        const pos = update.state.selection.main.head;
        const lineNum = update.state.doc.lineAt(pos).number;
        if (update.transactions.some((tr) => tr.isUserEvent("select"))) {
          onLineClickRef.current(lineNum);
        }
      }
    });

    const dynamicTheme = EditorView.theme({
      "&": {
        fontSize: `${settings.editorFontSize}px`,
      },
      ".cm-content": {
        padding: "12px 0",
        lineHeight: "1.6",
      },
      ".cm-scroller": {
        overflow: "auto",
      },
    });

    const state = EditorState.create({
      doc: activeValue,
      extensions: [
        basicSetup,
        oneDark,
        lineHighlightField,
        langCompartmentRef.current.of(getLanguageExtension(language, mode)),
        wrapCompartmentRef.current.of(
          settings.editorWordWrap ? EditorView.lineWrapping : []
        ),
        tabCompartmentRef.current.of(
          indentUnit.of(" ".repeat(settings.tabSize))
        ),
        themeCompartmentRef.current.of(dynamicTheme),
        placeholderCompartmentRef.current.of(
          cmPlaceholder(
            mode === "terminal"
              ? "Paste a terminal stack trace, npm/pip error, or compiler output..."
              : "Paste or write source code here, or drag and drop a file..."
          )
        ),
        updateListener,
      ],
    });

    const view = new EditorView({
      state,
      parent: editorHostRef.current,
    });

    viewRef.current = view;

    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      view.destroy();
      viewRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    const currentDoc = view.state.doc.toString();
    if (currentDoc !== activeValue) {
      view.dispatch({
        changes: { from: 0, to: currentDoc.length, insert: activeValue },
      });
    }
  }, [activeValue]);

  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    view.dispatch({
      effects: [
        langCompartmentRef.current.reconfigure(
          getLanguageExtension(language, mode)
        ),
        placeholderCompartmentRef.current.reconfigure(
          cmPlaceholder(
            mode === "terminal"
              ? "Paste a terminal stack trace, npm/pip error, or compiler output..."
              : "Paste or write source code here, or drag and drop a file..."
          )
        ),
      ],
    });
  }, [language, mode]);

  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    const dynamicTheme = EditorView.theme({
      "&": {
        fontSize: `${settings.editorFontSize}px`,
      },
      ".cm-content": {
        padding: "12px 0",
        lineHeight: "1.6",
      },
      ".cm-scroller": {
        overflow: "auto",
      },
    });
    view.dispatch({
      effects: [
        wrapCompartmentRef.current.reconfigure(
          settings.editorWordWrap ? EditorView.lineWrapping : []
        ),
        tabCompartmentRef.current.reconfigure(
          indentUnit.of(" ".repeat(settings.tabSize))
        ),
        themeCompartmentRef.current.reconfigure(dynamicTheme),
      ],
    });
  }, [settings.editorFontSize, settings.editorWordWrap, settings.tabSize]);

  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    const targetLine = highlightedLine || errorLine;
    const effects: StateEffect<unknown>[] = [
      setHighlightLinesEffect.of({
        errorLine: mode === "terminal" ? null : errorLine,
        selectedLine: mode === "terminal" ? null : highlightedLine,
      }),
    ];

    if (
      targetLine &&
      mode !== "terminal" &&
      targetLine >= 1 &&
      targetLine <= view.state.doc.lines
    ) {
      const line = view.state.doc.line(targetLine);
      effects.push(EditorView.scrollIntoView(line.from, { y: "center" }));
    }

    view.dispatch({ effects });
  }, [errorLine, highlightedLine, mode]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeValue);
      setCopied(true);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => setCopied(false), 1800);
    } catch {
      onFileError?.("Clipboard access was blocked by the browser.");
    }
  };

  const handleClear = () => {
    if (mode === "terminal") {
      setTerminalErrorText("");
    } else {
      setCode("");
    }
  };

  const processUploadedFile = async (file: File) => {
    const safeName = sanitizeUploadedFileName(file.name);
    if (!hasAllowedExtension(safeName)) {
      onFileError?.(
        `Unsupported file type for "${safeName}". Only plain-text source and log files are accepted.`
      );
      return;
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      onFileError?.(
        `File "${safeName}" exceeds the 512 KB upload limit.`
      );
      return;
    }

    try {
      const rawText = await file.text();
      if (rawText.includes("\u0000")) {
        onFileError?.(
          `File "${safeName}" appears to contain binary data and was rejected.`
        );
        return;
      }
      const text = rawText.replace(/\r\n?/g, "\n");
      if (text.length > MAX_UPLOAD_CHARS) {
        onFileError?.(
          `File "${safeName}" exceeds the ${MAX_UPLOAD_CHARS.toLocaleString()} character editor limit.`
        );
        return;
      }

      const detected = detectLanguageFromFileName(safeName);
      setFileName(safeName);

      if (mode === "terminal") {
        setTerminalErrorText(text);
      } else {
        if (detected) setLanguage(detected);
        setCode(text);
      }
      onFileLoaded?.(safeName, detected);
    } catch {
      onFileError?.(`Unable to read "${safeName}".`);
    }
  };

  const handleFileInputChange = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (file) {
      await processUploadedFile(file);
    }
    e.target.value = "";
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      await processUploadedFile(file);
    }
  };

  const totalLines = Math.max(activeValue.split("\n").length, 1);
  const canRun = !isLoading && activeValue.trim().length > 0;

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={(e) => {
        e.preventDefault();
        setIsDragging(false);
      }}
      onDrop={handleDrop}
      className="relative panel-surface rounded-2xl overflow-hidden flex flex-col h-full"
    >
      <input
        ref={fileInputRef}
        type="file"
        onChange={handleFileInputChange}
        accept=".js,.jsx,.mjs,.cjs,.ts,.tsx,.mts,.py,.pyw,.cpp,.cc,.cxx,.h,.hpp,.java,.html,.htm,.css,.go,.rs,.sql,.txt,.log"
        className="hidden"
      />

      {/* IDE Header Toolbar */}
      <div className="bg-[#0F1728]/90 px-3.5 py-2.5 border-b border-[var(--border-hairline)] flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5 min-w-0">
          {mode !== "terminal" ? (
            <LanguageSelector
              language={language}
              onChange={setLanguage}
              variant="dark"
            />
          ) : (
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-[#090F1D]/90 border border-[var(--border-hairline)] font-mono text-xs font-medium text-[var(--text-primary)]">
              <Terminal className="w-3.5 h-3.5 text-[#35D399]" />
              <span>Stack Trace Input</span>
            </div>
          )}

          <div className="hidden sm:flex items-center gap-1.5 text-xs text-[var(--text-secondary)] font-mono truncate max-w-[170px]">
            <FileCode2 className="w-3.5 h-3.5 text-[#35C8F4] shrink-0" />
            <span className="truncate">{fileName}</span>
          </div>
        </div>

        {/* IDE Action Controls */}
        <div className="flex items-center gap-1.5 flex-wrap">
          {mode !== "terminal" && (
            <button
              type="button"
              onClick={() => {
                const formatted = formatSourceCode(
                  code,
                  language,
                  settings.tabSize
                );
                setCode(formatted);
                onFormatApplied?.();
              }}
              className="btn-ghost inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-medium cursor-pointer whitespace-nowrap"
              title="Format indentation and whitespace"
            >
              <Wand2 className="w-3.5 h-3.5 text-[#C4B0FF]" />
              <span className="hidden xl:inline">Format</span>
            </button>
          )}

          {mode !== "terminal" && onSaveProject && (
            <button
              type="button"
              onClick={onSaveProject}
              className="btn-ghost inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-medium cursor-pointer whitespace-nowrap"
              title="Save current file to Projects"
            >
              <FolderPlus className="w-3.5 h-3.5 text-[#35D399]" />
              <span className="hidden xl:inline">Save</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="btn-ghost inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-medium cursor-pointer whitespace-nowrap"
            title="Upload source or log file"
          >
            <Upload className="w-3.5 h-3.5 text-[#35C8F4]" />
            <span className="hidden sm:inline">Upload</span>
          </button>

          <button
            type="button"
            onClick={handleCopy}
            className="btn-ghost inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-medium cursor-pointer whitespace-nowrap"
            title="Copy editor contents"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-[#35D399]" />
                <span className="text-[#35D399] hidden sm:inline">Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 text-[var(--text-secondary)]" />
                <span className="hidden sm:inline">Copy</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onResetCode}
            className="btn-ghost inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-medium cursor-pointer whitespace-nowrap"
            title="Reset to default snippet"
          >
            <RotateCcw className="w-3.5 h-3.5 text-[var(--text-secondary)]" />
            <span className="hidden sm:inline">Reset</span>
          </button>

          <button
            type="button"
            onClick={handleClear}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-medium bg-[#090F1D]/85 hover:bg-[#F06464]/15 text-[var(--text-primary)] hover:text-[#F06464] border border-[var(--border-hairline)] hover:border-[#F06464]/35 transition-colors cursor-pointer whitespace-nowrap"
            title="Clear editor"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Clear</span>
          </button>
        </div>
      </div>

      {/* IDE Body: File Explorer + CodeMirror 6 */}
      <div className="relative flex-1 flex min-h-[340px] bg-[#090F1D] overflow-hidden">
        <IdeFileExplorer
          activeFileName={mode === "terminal" ? "terminal.log" : fileName}
          projects={projects}
          onOpenProject={onOpenProject}
          onSelectSample={onSelectSample}
          onUploadClick={() => fileInputRef.current?.click()}
        />

        <div className="relative flex-1 min-w-0 h-full overflow-hidden">
          <div ref={editorHostRef} className="h-full w-full" />
        </div>

        {/* Drag and Drop Overlay */}
        {isDragging && (
          <div className="absolute inset-0 z-20 bg-[#090E18]/92 border-2 border-dashed border-[#35C8F4] rounded-lg m-2 flex flex-col items-center justify-center text-center p-6 pointer-events-none">
            <Upload className="w-8 h-8 text-[#35C8F4] mb-2" />
            <p className="font-display text-sm font-semibold text-[#F1F5FA]">
              Drop file to open in Code-Checker
            </p>
            <p className="text-xs text-[#94A3B8] mt-1">
              Supports JS, TS, Python, C++, Java, HTML, CSS, Go, Rust, SQL, and logs
            </p>
          </div>
        )}
      </div>

      {/* IDE Footer */}
      <div className="bg-[#0F1728]/90 px-4 py-3 border-t border-[var(--border-hairline)] flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs text-[var(--text-secondary)] font-mono tabular-nums">
          <span>{totalLines} lines</span>
          <span aria-hidden="true" className="text-[var(--text-muted)]">
            ·
          </span>
          <span>{activeValue.length} chars</span>
          <span aria-hidden="true" className="text-[var(--text-muted)] hidden sm:inline">
            ·
          </span>
          <span className="text-[var(--text-secondary)] hidden sm:inline font-sans">
            UTF-8 · Drag & drop · AI scans send buffer to server
          </span>
        </div>

        <button
          type="button"
          onClick={onRunAction}
          disabled={!canRun}
          className="btn-brand inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed whitespace-nowrap shrink-0"
        >
          {isLoading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>{loadingStage || "Running Analysis..."}</span>
            </>
          ) : mode === "debugger" ? (
            <>
              <Bug className="w-4 h-4" />
              <span>Run Analysis</span>
            </>
          ) : mode === "terminal" ? (
            <>
              <Terminal className="w-4 h-4" />
              <span>Translate Error</span>
            </>
          ) : (
            <>
              <Play className="w-4 h-4 fill-current" />
              <span>Explain Line-by-Line</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};
