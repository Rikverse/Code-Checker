import React, { useRef, useEffect } from "react";
import {
  Copy,
  Check,
  RotateCcw,
  Play,
  Bug,
  Code2,
  Terminal,
  Sparkles,
} from "lucide-react";
import { LanguageType, TabType } from "../types";

interface CodeEditorProps {
  code: string;
  setCode: (code: string) => void;
  language: LanguageType;
  setLanguage: (lang: LanguageType) => void;
  highlightedLine?: number | null;
  errorLine?: number | null;
  onLineClick?: (line: number) => void;
  onRunAction: () => void;
  isLoading: boolean;
  activeTab: TabType;
  terminalErrorText?: string;
  setTerminalErrorText?: (text: string) => void;
}

const LANGUAGES: { value: LanguageType; label: string }[] = [
  { value: "javascript", label: "JavaScript (JS)" },
  { value: "python", label: "Python (PY)" },
  { value: "typescript", label: "TypeScript (TS)" },
  { value: "cpp", label: "C++ (CPP)" },
  { value: "java", label: "Java" },
  { value: "html", label: "HTML / Web" },
  { value: "css", label: "CSS" },
  { value: "go", label: "Go" },
  { value: "rust", label: "Rust" },
  { value: "sql", label: "SQL" },
];

export const CodeEditor: React.FC<CodeEditorProps> = ({
  code,
  setCode,
  language,
  setLanguage,
  highlightedLine,
  errorLine,
  onLineClick,
  onRunAction,
  isLoading,
  activeTab,
  terminalErrorText,
  setTerminalErrorText,
}) => {
  const [copied, setCopied] = React.useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const lineNumbersRef = useRef<HTMLDivElement>(null);

  const lines = (activeTab === "terminal" ? terminalErrorText || "" : code).split("\n");
  const totalLines = Math.max(lines.length, 1);

  const handleScroll = () => {
    if (textareaRef.current && lineNumbersRef.current) {
      lineNumbersRef.current.scrollTop = textareaRef.current.scrollTop;
    }
  };

  const handleCopy = () => {
    const textToCopy = activeTab === "terminal" ? terminalErrorText || "" : code;
    navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Auto-scroll to highlighted line if provided
  useEffect(() => {
    if (highlightedLine && textareaRef.current) {
      const lineHeight = 24; // approximate line height in px
      const targetScroll = (highlightedLine - 3) * lineHeight;
      textareaRef.current.scrollTop = Math.max(0, targetScroll);
    }
  }, [highlightedLine]);

  return (
    <div className="bg-zinc-900/40 rounded-2xl border border-zinc-800/80 shadow-2xl overflow-hidden flex flex-col h-full backdrop-blur-sm">
      {/* Editor Header Bar */}
      <div className="bg-[#0a0a0c] px-4 py-3 border-b border-zinc-800/80 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center space-x-3">
          <div className="flex space-x-1.5">
            <div className="w-2.5 h-2.5 rounded-full bg-rose-500/60"></div>
            <div className="w-2.5 h-2.5 rounded-full bg-amber-500/60"></div>
            <div className="w-2.5 h-2.5 rounded-full bg-emerald-500/60"></div>
          </div>

          {/* Language Selector */}
          {activeTab !== "terminal" && (
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value as LanguageType)}
              className="bg-zinc-900 text-zinc-300 border border-zinc-800 rounded-lg px-2.5 py-1 text-xs font-mono font-medium focus:outline-none focus:border-amber-500/50 cursor-pointer"
            >
              {LANGUAGES.map((lang) => (
                <option key={lang.value} value={lang.value}>
                  {lang.label}
                </option>
              ))}
            </select>
          )}

          {activeTab === "terminal" && (
            <div className="flex items-center space-x-1.5 text-xs text-amber-400 font-mono font-medium bg-amber-950/30 px-2.5 py-1 rounded-lg border border-amber-800/40">
              <Terminal className="w-3.5 h-3.5" />
              <span>Terminal Stack Trace Input</span>
            </div>
          )}
        </div>

        {/* Action Controls */}
        <div className="flex items-center space-x-2">
          <button
            onClick={handleCopy}
            className="flex items-center space-x-1 text-xs text-zinc-400 hover:text-zinc-200 bg-zinc-900 hover:bg-zinc-800 px-2.5 py-1 rounded-md border border-zinc-800 transition-colors cursor-pointer"
            title="Copy Code"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                <span className="text-emerald-400">Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copy</span>
              </>
            )}
          </button>

          <button
            onClick={() => {
              if (activeTab === "terminal" && setTerminalErrorText) {
                setTerminalErrorText("");
              } else {
                setCode("");
              }
            }}
            className="flex items-center space-x-1 text-xs text-zinc-400 hover:text-rose-300 bg-zinc-900 hover:bg-zinc-800 px-2.5 py-1 rounded-md border border-zinc-800 transition-colors cursor-pointer"
            title="Clear Editor"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Clear</span>
          </button>
        </div>
      </div>

      {/* Code Editor Body */}
      <div className="relative flex-1 flex overflow-hidden font-mono text-xs sm:text-sm leading-6 bg-[#060606]">
        {/* Line Numbers Bar */}
        <div
          ref={lineNumbersRef}
          className="w-12 bg-[#060606] border-r border-zinc-900 text-zinc-600 select-none overflow-hidden text-right pr-3 py-3 font-mono text-xs"
        >
          {Array.from({ length: totalLines }, (_, idx) => {
            const lineNum = idx + 1;
            const isHighlighted = highlightedLine === lineNum;
            const isError = errorLine === lineNum;

            return (
              <div
                key={lineNum}
                onClick={() => onLineClick?.(lineNum)}
                className={`cursor-pointer transition-all ${
                  isError
                    ? "text-rose-400 font-bold bg-rose-950/40 px-1 -mr-3 rounded-l border-r-2 border-rose-500"
                    : isHighlighted
                    ? "text-amber-300 font-bold bg-amber-500/10 px-1 -mr-3 rounded-l border-r-2 border-amber-500"
                    : "hover:text-zinc-400"
                }`}
              >
                {lineNum}
              </div>
            );
          })}
        </div>

        {/* Textarea Area */}
        <textarea
          ref={textareaRef}
          value={activeTab === "terminal" ? terminalErrorText : code}
          onChange={(e) => {
            if (activeTab === "terminal" && setTerminalErrorText) {
              setTerminalErrorText(e.target.value);
            } else {
              setCode(e.target.value);
            }
          }}
          onScroll={handleScroll}
          placeholder={
            activeTab === "terminal"
              ? "Paste your terminal error, stack trace, or compiler error here...\n\nExample:\nReferenceError: userName is not defined\n    at getUserInfo (app.js:14:5)"
              : "Paste or write your source code here...\n\nExample:\nfunction add(a, b) {\n  return a + b;\n}"
          }
          className="flex-1 w-full h-full bg-transparent text-zinc-200 p-3 resize-none focus:outline-none font-mono text-xs sm:text-sm leading-6 selection:bg-amber-500/20 whitespace-pre overflow-auto"
          spellCheck={false}
        />
      </div>

      {/* Editor Footer / Submit Bar */}
      <div className="bg-[#0a0a0c] px-4 py-3 border-t border-zinc-800/80 flex items-center justify-between">
        <div className="text-xs text-zinc-500 font-mono">
          <span>{totalLines} lines</span>
          <span className="mx-2">•</span>
          <span>
            {(activeTab === "terminal" ? terminalErrorText || "" : code).length} chars
          </span>
        </div>

        <button
          onClick={onRunAction}
          disabled={
            isLoading ||
            (activeTab === "terminal"
              ? !(terminalErrorText && terminalErrorText.trim())
              : !(code && code.trim()))
          }
          className={`flex items-center space-x-2 px-5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
            activeTab === "debugger"
              ? "bg-rose-900/80 hover:bg-rose-800 text-rose-100 border border-rose-700/50 shadow-[0_0_15px_rgba(225,29,72,0.2)]"
              : activeTab === "terminal"
              ? "bg-amber-900/80 hover:bg-amber-800 text-amber-100 border border-amber-700/50 shadow-[0_0_15px_rgba(217,119,6,0.2)]"
              : "bg-amber-600 hover:bg-amber-500 text-zinc-950 font-bold shadow-[0_0_15px_rgba(245,158,11,0.25)]"
          }`}
        >
          {isLoading ? (
            <>
              <Sparkles className="w-4 h-4 animate-spin" />
              <span>Analyzing Code...</span>
            </>
          ) : activeTab === "debugger" ? (
            <>
              <Bug className="w-4 h-4" />
              <span>Debug Code</span>
            </>
          ) : activeTab === "terminal" ? (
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
