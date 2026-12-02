import React, { useState } from "react";
import {
  BookOpen,
  Sparkles,
  Lightbulb,
  Tags,
  ChevronRight,
  Code2,
  CheckCircle2,
} from "lucide-react";
import {
  ExplanationResponse,
  ExplainerDisplayMode,
  LineExplanation,
} from "../types";

interface ExplainerViewProps {
  data: ExplanationResponse | null;
  isLoading: boolean;
  selectedLine: number | null;
  onLineSelect: (line: number) => void;
}

export const ExplainerView: React.FC<ExplainerViewProps> = ({
  data,
  isLoading,
  selectedLine,
  onLineSelect,
}) => {
  const [displayMode, setDisplayMode] = useState<ExplainerDisplayMode>("plain");

  if (isLoading) {
    return (
      <div className="bg-zinc-900/40 rounded-2xl border border-zinc-800/80 p-8 flex flex-col items-center justify-center min-h-[400px] text-center backdrop-blur-sm">
        <div className="relative mb-6">
          <div className="w-16 h-16 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center animate-pulse">
            <Sparkles className="w-8 h-8 text-amber-400 animate-spin" />
          </div>
        </div>
        <h3 className="text-lg font-serif italic text-white mb-2">
          Deconstructing Your Code...
        </h3>
        <p className="text-xs text-zinc-400 max-w-md">
          Analyzing logic syntax, mapping line execution, and generating beginner-friendly plain English explanations & analogies.
        </p>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="bg-zinc-900/40 rounded-2xl border border-zinc-800/80 p-8 flex flex-col items-center justify-center min-h-[400px] text-center backdrop-blur-sm">
        <div className="w-14 h-14 rounded-2xl bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-500 mb-4">
          <BookOpen className="w-7 h-7 text-amber-400/80" />
        </div>
        <h3 className="text-lg font-serif italic text-white mb-2">
          Ready to Explain Your Code
        </h3>
        <p className="text-xs text-zinc-400 max-w-md">
          Enter your code in the editor on the left and click{" "}
          <span className="text-amber-400 font-medium">"Explain Line-by-Line"</span> to get simple, plain-English breakdowns.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Display Mode Controls */}
      <div className="bg-zinc-900/40 p-3 rounded-2xl border border-zinc-800/80 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center space-x-2">
          <span className="text-[10px] uppercase font-bold tracking-widest text-zinc-500 px-2">
            View Mode:
          </span>
          <div className="flex bg-zinc-950 p-1 rounded-xl border border-zinc-900">
            <button
              onClick={() => setDisplayMode("plain")}
              className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                displayMode === "plain"
                  ? "bg-amber-500/10 text-amber-300 border border-amber-500/30 shadow-sm"
                  : "text-zinc-400 hover:text-zinc-200"
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Line-by-Line</span>
            </button>

            <button
              onClick={() => setDisplayMode("analogy")}
              className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                displayMode === "analogy"
                  ? "bg-amber-500/20 text-amber-200 border border-amber-500/40 shadow-sm"
                  : "text-zinc-400 hover:text-zinc-200"
              }`}
            >
              <Lightbulb className="w-3.5 h-3.5" />
              <span>ELI5 Analogies</span>
            </button>

            <button
              onClick={() => setDisplayMode("concepts")}
              className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                displayMode === "concepts"
                  ? "bg-emerald-950/40 text-emerald-300 border border-emerald-800/40 shadow-sm"
                  : "text-zinc-400 hover:text-zinc-200"
              }`}
            >
              <Tags className="w-3.5 h-3.5" />
              <span>Key Concepts</span>
            </button>
          </div>
        </div>

        <div className="text-[11px] text-amber-300 bg-amber-950/30 border border-amber-800/40 px-3 py-1 rounded-full flex items-center space-x-1.5">
          <CheckCircle2 className="w-3.5 h-3.5 text-amber-400" />
          <span>{data.lines.length} lines mapped</span>
        </div>
      </div>

      {/* Overview & Analogy Banner */}
      <div className="bg-zinc-900/50 rounded-2xl border border-zinc-800/80 p-5 space-y-4 shadow-xl">
        <div>
          <h2 className="text-xs uppercase font-bold tracking-[0.2em] text-amber-400 mb-1.5 flex items-center space-x-2">
            <Code2 className="w-4 h-4" />
            <span>Code Summary</span>
          </h2>
          <p className="text-zinc-200 text-xs sm:text-sm leading-relaxed">{data.summary}</p>
        </div>

        {data.overallAnalogy && (
          <div className="bg-amber-950/30 border border-amber-800/40 rounded-xl p-4 flex items-start space-x-3">
            <Lightbulb className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
            <div>
              <h4 className="text-[10px] uppercase font-bold tracking-[0.2em] text-amber-300 mb-1">
                Real-World ELI5 Analogy
              </h4>
              <p className="text-amber-100/90 text-xs leading-relaxed">
                {data.overallAnalogy}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Main View Mode Sections */}
      {displayMode === "concepts" ? (
        /* Key Concepts Grid */
        <div className="space-y-3">
          <h3 className="text-xs font-bold text-zinc-400 uppercase tracking-[0.2em] px-1">
            Core Concepts Used in This Code
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {data.keyConcepts.map((concept, idx) => (
              <div
                key={idx}
                className="bg-zinc-900/40 border border-zinc-800/80 rounded-xl p-4 space-y-1.5 hover:border-zinc-700 transition-colors"
              >
                <div className="flex items-center space-x-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                  <h4 className="font-semibold text-white text-xs sm:text-sm">
                    {concept.title}
                  </h4>
                </div>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  {concept.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      ) : (
        /* Line-by-line Cards */
        <div className="space-y-3">
          <div className="flex items-center justify-between px-1">
            <h3 className="text-xs font-bold text-zinc-400 uppercase tracking-[0.2em]">
              {displayMode === "analogy" ? "Line Analogies (ELI5)" : "Line-by-Line Breakdown"}
            </h3>
            <span className="text-[11px] text-zinc-500">
              Click card to sync with editor
            </span>
          </div>

          <div className="space-y-2.5">
            {data.lines.map((item: LineExplanation) => {
              const isSelected = selectedLine === item.line;

              return (
                <div
                  key={item.line}
                  onClick={() => onLineSelect(item.line)}
                  className={`bg-zinc-900/40 border rounded-xl p-4 transition-all cursor-pointer ${
                    isSelected
                      ? "border-amber-500/80 bg-amber-950/20 shadow-[0_0_15px_rgba(245,158,11,0.1)] ring-1 ring-amber-500/30"
                      : "border-zinc-800/80 hover:border-zinc-700 hover:bg-zinc-900/60"
                  }`}
                >
                  <div className="flex items-center justify-between gap-3 mb-2">
                    <div className="flex items-center space-x-2">
                      <span className="bg-zinc-950 text-amber-300 text-xs font-mono font-bold px-2 py-0.5 rounded border border-zinc-800">
                        Line {item.line}
                      </span>
                      <span className="bg-amber-950/40 text-amber-300 text-[10px] uppercase tracking-wider font-semibold px-2 py-0.5 rounded-full border border-amber-800/40">
                        {item.keyConcept}
                      </span>
                    </div>
                    <ChevronRight
                      className={`w-4 h-4 transition-transform ${
                        isSelected ? "text-amber-400 rotate-90" : "text-zinc-600"
                      }`}
                    />
                  </div>

                  {/* Code Line Preview */}
                  <div className="bg-[#060606] rounded-lg px-3 py-2 font-mono text-xs text-zinc-300 mb-3 border border-zinc-900 overflow-x-auto whitespace-pre">
                    {item.code || "// empty line"}
                  </div>

                  {/* Explanation text */}
                  <p className="text-xs sm:text-sm text-zinc-200 leading-relaxed">
                    {item.explanation}
                  </p>

                  {/* Optional Analogy box if present or in Analogy mode */}
                  {(displayMode === "analogy" || isSelected) && item.analogy && (
                    <div className="mt-3 bg-amber-950/30 border border-amber-800/40 rounded-lg p-2.5 text-xs text-amber-200/90 flex items-start space-x-2">
                      <Lightbulb className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                      <div>
                        <span className="font-bold text-amber-300 block mb-0.5 text-[11px] uppercase tracking-wider">
                          ELI5 Analogy
                        </span>
                        <span>{item.analogy}</span>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
