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

import { AnalysisMode, LanguageType, UserSettings } from "../types";
import { LanguageSelector } from "./workspace/LanguageSelector";
import { detectLanguageFromFileName } from "../utils/languageUtils";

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
  onFileLoaded?: (fileName: string, detectedLang: LanguageType | null) => void;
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
  onFileLoaded,
}) => {
  const [copied, setCopied] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const editorHostRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<EditorView | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const langCompartmentRef = useRef(new Compartment());
  const wrapCompartmentRef = useRef(new Compartment());
  const themeCompartmentRef = useRef(new Compartment());
  const tabCompartmentRef = useRef(new Compartment());
  const placeholderCompartmentRef = useRef(new Compartment());

  const activeValue = mode === "terminal" ? terminalErrorText : code;

  // Keep latest callbacks in refs to avoid re-creating CodeMirror instance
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

  // Initialize CodeMirror instance once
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
      view.destroy();
      viewRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Sync external document updates (mode switch, sample load, apply fix, clear, reset)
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

  // Sync language / mode / placeholder extensions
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

  // Sync editor preferences (font size, word wrap, tab size)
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

  // Sync errorLine and highlightedLine decorations + scroll into view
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

  const handleCopy = () => {
    navigator.clipboard.writeText(activeValue);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleClear = () => {
    if (mode === "terminal") {
      setTerminalErrorText("");
    } else {
      setCode("");
    }
  };

  const processUploadedFile = async (file: File) => {
    if (file.size > 1024 * 1024) {
      // 1 MB safety limit for client editor
      return;
    }
    const text = await file.text();
    const detected = detectLanguageFromFileName(file.name);
    setFileName(file.name);

    if (mode === "terminal") {
      setTerminalErrorText(text);
    } else {
      if (detected) setLanguage(detected);
      setCode(text);
    }
    onFileLoaded?.(file.name, detected);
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
      className="relative bg-[#111827] border border-slate-800/90 rounded-xl overflow-hidden flex flex-col h-full"
    >
      {/* Hidden File Input */}
      <input
        ref={fileInputRef}
        type="file"
        onChange={handleFileInputChange}
        accept=".js,.jsx,.ts,.tsx,.py,.cpp,.cc,.h,.hpp,.java,.html,.htm,.css,.go,.rs,.sql,.txt,.log"
        className="hidden"
      />

      {/* Editor Header */}
      <div className="bg-[#0E1420] px-3.5 py-2.5 border-b border-slate-800/90 flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5 min-w-0">
          {mode !== "terminal" ? (
            <LanguageSelector language={language} onChange={setLanguage} />
          ) : (
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#0B0F17] border border-slate-800 text-xs font-medium text-slate-200">
              <Terminal className="w-3.5 h-3.5 text-blue-400" />
              <span>Stack Trace Input</span>
            </div>
          )}

          <div className="hidden sm:flex items-center gap-1.5 text-xs text-slate-400 font-mono truncate max-w-[180px]">
            <FileCode2 className="w-3.5 h-3.5 text-slate-500 shrink-0" />
            <span className="truncate">{fileName}</span>
          </div>
        </div>

        {/* Editor Toolbar Controls */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-[#0B0F17] hover:bg-slate-800 text-slate-300 border border-slate-800 transition-colors cursor-pointer whitespace-nowrap"
            title="Upload source or log file"
          >
            <Upload className="w-3.5 h-3.5 text-slate-400" />
            <span className="hidden sm:inline">Upload</span>
          </button>

          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-[#0B0F17] hover:bg-slate-800 text-slate-300 border border-slate-800 transition-colors cursor-pointer whitespace-nowrap"
            title="Copy editor contents"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                <span className="text-emerald-400 hidden sm:inline">Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 text-slate-400" />
                <span className="hidden sm:inline">Copy</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onResetCode}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-[#0B0F17] hover:bg-slate-800 text-slate-300 border border-slate-800 transition-colors cursor-pointer whitespace-nowrap"
            title="Reset to default snippet"
          >
            <RotateCcw className="w-3.5 h-3.5 text-slate-400" />
            <span className="hidden sm:inline">Reset</span>
          </button>

          <button
            type="button"
            onClick={handleClear}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-[#0B0F17] hover:bg-red-950/50 text-slate-300 hover:text-red-300 border border-slate-800 hover:border-red-900/60 transition-colors cursor-pointer whitespace-nowrap"
            title="Clear editor"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Clear</span>
          </button>
        </div>
      </div>

      {/* CodeMirror Surface */}
      <div className="relative flex-1 min-h-[380px] bg-[#090D14] overflow-hidden">
        <div ref={editorHostRef} className="h-full w-full" />

        {/* Drag and Drop Overlay */}
        {isDragging && (
          <div className="absolute inset-0 z-20 bg-[#0B0F17]/90 border-2 border-dashed border-blue-500 rounded-lg m-2 flex flex-col items-center justify-center text-center p-6 pointer-events-none">
            <Upload className="w-8 h-8 text-blue-400 mb-2" />
            <p className="text-sm font-semibold text-slate-100">
              Drop file to load into Code-Checker
            </p>
            <p className="text-xs text-slate-400 mt-1">
              Supports JS, TS, Python, C++, Java, HTML, CSS, Go, Rust, SQL, and logs
            </p>
          </div>
        )}
      </div>

      {/* Editor Footer */}
      <div className="bg-[#0E1420] px-4 py-3 border-t border-slate-800/90 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs text-slate-400 font-mono tabular-nums">
          <span>{totalLines} lines</span>
          <span aria-hidden="true" className="text-slate-600">
            ·
          </span>
          <span>{activeValue.length} chars</span>
          <span aria-hidden="true" className="text-slate-600 hidden sm:inline">
            ·
          </span>
          <span className="text-slate-500 hidden sm:inline font-sans">
            Drag & drop supported
          </span>
        </div>

        <button
          type="button"
          onClick={onRunAction}
          disabled={!canRun}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold bg-gradient-to-r from-blue-600 to-violet-600 hover:from-blue-500 hover:to-violet-500 text-white transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap shrink-0"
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
