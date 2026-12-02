import React, { useState } from "react";
import {
  BookOpen,
  Lightbulb,
  Tags,
  ChevronRight,
  Cpu,
  CheckCircle2,
} from "lucide-react";
import {
  ExplanationResponse,
  ExplainerDisplayMode,
  LineExplanation,
} from "../types";
import { LoadingState } from "./ui/LoadingState";
import { EmptyState } from "./ui/EmptyState";

interface ExplainerViewProps {
  data: ExplanationResponse | null;
  isLoading: boolean;
  selectedLine: number | null;
  onLineSelect: (line: number) => void;
  onRunExplain?: () => void;
}

export const ExplainerView: React.FC<ExplainerViewProps> = ({
  data,
  isLoading,
  selectedLine,
  onLineSelect,
  onRunExplain,
}) => {
  const [displayMode, setDisplayMode] = useState<ExplainerDisplayMode>("plain");

  if (isLoading) {
    return (
      <LoadingState
        title="Generating Line-by-Line Explanation"
        description="Mapping source lines, extracting core programming concepts, and crafting plain-English explanations."
        steps={[
          "1. Parsing source structure & tokens",
          "2. Mapping line-by-line execution flow",
          "3. Building analogies & concept summary",
        ]}
        activeStepIndex={1}
      />
    );
  }

  if (!data) {
    return (
      <EmptyState
        icon={BookOpen}
        title="Line-by-Line AI Code Explainer"
        description="Click 'Explain Line-by-Line' in the editor footer to inspect what every line does, explore key concepts, and review plain-English analogies."
        actionLabel={onRunExplain ? "Explain Line-by-Line" : undefined}
        onAction={onRunExplain}
      />
    );
  }

  return (
    <div className="space-y-4">
      {/* Header & Display Mode Switcher */}
      <div className="bg-[#111827] border border-slate-800/90 rounded-xl p-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1 bg-[#0B0F17] p-1 rounded-lg border border-slate-800">
          <button
            type="button"
            onClick={() => setDisplayMode("plain")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
              displayMode === "plain"
                ? "bg-blue-600/20 text-blue-300 border border-blue-500/30"
                : "text-slate-400 hover:text-slate-200 border border-transparent"
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Line-by-Line</span>
          </button>

          <button
            type="button"
            onClick={() => setDisplayMode("analogy")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
              displayMode === "analogy"
                ? "bg-violet-600/20 text-violet-300 border border-violet-500/30"
                : "text-slate-400 hover:text-slate-200 border border-transparent"
            }`}
          >
            <Lightbulb className="w-3.5 h-3.5" />
            <span>Analogies</span>
          </button>

          <button
            type="button"
            onClick={() => setDisplayMode("concepts")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
              displayMode === "concepts"
                ? "bg-blue-600/20 text-blue-300 border border-blue-500/30"
                : "text-slate-400 hover:text-slate-200 border border-transparent"
            }`}
          >
            <Tags className="w-3.5 h-3.5" />
            <span>Key Concepts</span>
          </button>
        </div>

        <div className="flex items-center gap-2 text-xs text-slate-400">
          <Cpu className="w-3.5 h-3.5 text-violet-400" />
          <span>AI Explanation</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono tabular-nums text-slate-300 inline-flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
            {data.lines.length} lines
          </span>
        </div>
      </div>

      {/* Summary & Overall Analogy */}
      <div className="bg-[#111827] border border-slate-800/90 rounded-xl p-5 space-y-4">
        <div>
          <h3 className="text-xs font-semibold text-slate-400 mb-1.5">
            AI Summary
          </h3>
          <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
            {data.summary}
          </p>
        </div>

        {data.overallAnalogy && (
          <div className="pt-3 border-t border-slate-800/80 flex items-start gap-3">
            <Lightbulb className="w-4 h-4 text-violet-400 shrink-0 mt-0.5" />
            <div>
              <div className="text-xs font-semibold text-violet-300 mb-1">
                Real-World Analogy
              </div>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                {data.overallAnalogy}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Concepts or Line Breakdown */}
      {displayMode === "concepts" ? (
        <div className="bg-[#111827] border border-slate-800/90 rounded-xl overflow-hidden">
          <div className="px-4 py-3 bg-[#0E1420] border-b border-slate-800/90 text-xs font-semibold text-slate-200">
            Core Concepts Used ({data.keyConcepts.length})
          </div>
          <div className="divide-y divide-slate-800/80">
            {data.keyConcepts.map((concept, idx) => (
              <div key={idx} className="p-4 space-y-1">
                <h4 className="text-xs sm:text-sm font-semibold text-slate-100">
                  {concept.title}
                </h4>
                <p className="text-xs text-slate-400 leading-relaxed">
                  {concept.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="bg-[#111827] border border-slate-800/90 rounded-xl overflow-hidden">
          <div className="px-4 py-3 bg-[#0E1420] border-b border-slate-800/90 flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-200">
              {displayMode === "analogy"
                ? "Line-by-Line Analogies"
                : "Line-by-Line Breakdown"}
            </span>
            <span className="text-[11px] text-slate-500">
              Click any item to highlight line in editor
            </span>
          </div>

          <div className="divide-y divide-slate-800/80">
            {data.lines.map((item: LineExplanation) => {
              const isSelected = selectedLine === item.line;
              return (
                <div
                  key={item.line}
                  onClick={() => onLineSelect(item.line)}
                  className={`p-4 transition-colors cursor-pointer ${
                    isSelected
                      ? "bg-blue-600/10"
                      : "hover:bg-slate-800/30"
                  }`}
                >
                  <div className="flex items-center justify-between gap-3 mb-2">
                    <div className="flex items-center gap-2 text-xs">
                      <span className="font-mono tabular-nums font-semibold text-blue-400">
                        Line {item.line}
                      </span>
                      <span aria-hidden="true" className="text-slate-600">
                        ·
                      </span>
                      <span className="text-slate-400 font-medium">
                        {item.keyConcept}
                      </span>
                    </div>
                    <ChevronRight
                      className={`w-4 h-4 transition-transform ${
                        isSelected
                          ? "text-blue-400 rotate-90"
                          : "text-slate-600"
                      }`}
                    />
                  </div>

                  <div className="bg-[#090D14] border border-slate-800 rounded-lg px-3 py-2 font-mono text-xs text-slate-300 mb-2.5 overflow-x-auto whitespace-pre">
                    {item.code || "// empty line"}
                  </div>

                  <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                    {item.explanation}
                  </p>

                  {(displayMode === "analogy" || isSelected) && item.analogy && (
                    <div className="mt-2.5 pt-2.5 border-t border-slate-800/70 flex items-start gap-2 text-xs text-violet-200/90">
                      <Lightbulb className="w-3.5 h-3.5 text-violet-400 shrink-0 mt-0.5" />
                      <span>{item.analogy}</span>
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
