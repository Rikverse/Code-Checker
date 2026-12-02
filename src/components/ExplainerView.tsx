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
        description="Click 'Explain Line-by-Line' in the IDE footer to inspect what every line does, explore key concepts, and review plain-English analogies."
        actionLabel={onRunExplain ? "Explain Line-by-Line" : undefined}
        onAction={onRunExplain}
      />
    );
  }

  return (
    <div className="space-y-4">
      {/* View Mode Switcher */}
      <div className="panel-surface rounded-xl p-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1 bg-[#0C1220] p-1 rounded-lg border border-[#243249]">
          <button
            type="button"
            onClick={() => setDisplayMode("plain")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
              displayMode === "plain"
                ? "bg-[#172235] text-[#F1F5FA]"
                : "text-[#94A3B8] hover:text-[#F1F5FA]"
            }`}
          >
            <BookOpen
              className={`w-3.5 h-3.5 ${
                displayMode === "plain" ? "text-[#35C8F4]" : ""
              }`}
            />
            <span>Line-by-Line</span>
          </button>

          <button
            type="button"
            onClick={() => setDisplayMode("analogy")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
              displayMode === "analogy"
                ? "bg-[#172235] text-[#F1F5FA]"
                : "text-[#94A3B8] hover:text-[#F1F5FA]"
            }`}
          >
            <Lightbulb
              className={`w-3.5 h-3.5 ${
                displayMode === "analogy" ? "text-[#F5A742]" : ""
              }`}
            />
            <span>Analogies</span>
          </button>

          <button
            type="button"
            onClick={() => setDisplayMode("concepts")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
              displayMode === "concepts"
                ? "bg-[#172235] text-[#F1F5FA]"
                : "text-[#94A3B8] hover:text-[#F1F5FA]"
            }`}
          >
            <Tags
              className={`w-3.5 h-3.5 ${
                displayMode === "concepts" ? "text-[#9875F5]" : ""
              }`}
            />
            <span>Key Concepts</span>
          </button>
        </div>

        <div className="flex items-center gap-2 text-xs text-[#94A3B8]">
          <Cpu className="w-3.5 h-3.5 text-[#9875F5]" />
          <span className="font-mono uppercase text-[10px] tracking-wider text-[#F1F5FA]">
            AI Explanation
          </span>
          <span aria-hidden="true">·</span>
          <span className="font-mono tabular-nums text-[#F1F5FA] inline-flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5 text-[#35D399]" />
            {data.lines.length} lines
          </span>
        </div>
      </div>

      {/* Summary & Analogy */}
      <div className="panel-surface rounded-xl p-5 space-y-4">
        <div>
          <h3 className="font-mono text-[11px] uppercase tracking-[0.08em] font-semibold text-[#35C8F4] mb-1.5">
            AI Summary
          </h3>
          <p className="text-xs sm:text-sm text-[#F1F5FA] leading-relaxed">
            {data.summary}
          </p>
        </div>

        {data.overallAnalogy && (
          <div className="pt-3 border-t border-[#243249] flex items-start gap-3">
            <Lightbulb className="w-4 h-4 text-[#F5A742] shrink-0 mt-0.5" />
            <div>
              <div className="font-mono text-[10px] uppercase tracking-[0.08em] font-semibold text-[#94A3B8] mb-1">
                Real-World Analogy
              </div>
              <p className="text-xs sm:text-sm text-[#CBD5E1] leading-relaxed">
                {data.overallAnalogy}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Concepts or Lines */}
      {displayMode === "concepts" ? (
        <div className="panel-surface rounded-xl overflow-hidden">
          <div className="px-4 py-2.5 bg-[#172235] border-b border-[#243249] font-mono text-[11px] uppercase tracking-[0.08em] font-semibold text-[#F1F5FA]">
            Core Concepts Used ({data.keyConcepts.length})
          </div>
          <div className="divide-y divide-[#243249]">
            {data.keyConcepts.map((concept, idx) => (
              <div key={idx} className="p-4 space-y-1">
                <h4 className="font-display text-sm font-semibold text-[#F1F5FA]">
                  {concept.title}
                </h4>
                <p className="text-xs text-[#94A3B8] leading-relaxed">
                  {concept.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="panel-surface rounded-xl overflow-hidden">
          <div className="px-4 py-2.5 bg-[#172235] border-b border-[#243249] flex items-center justify-between">
            <span className="font-mono text-[11px] uppercase tracking-[0.08em] font-semibold text-[#F1F5FA]">
              {displayMode === "analogy"
                ? "Line-by-Line Analogies"
                : "Line-by-Line Breakdown"}
            </span>
            <span className="text-[11px] text-[#94A3B8]">
              Click any item to highlight line
            </span>
          </div>

          <div className="divide-y divide-[#243249]">
            {data.lines.map((item: LineExplanation) => {
              const isSelected = selectedLine === item.line;
              return (
                <div
                  key={item.line}
                  onClick={() => onLineSelect(item.line)}
                  className={`p-4 transition-colors cursor-pointer ${
                    isSelected ? "bg-[#172235]/80" : "hover:bg-[#172235]/40"
                  }`}
                >
                  <div className="flex items-center justify-between gap-3 mb-2">
                    <div className="flex items-center gap-2 text-xs">
                      <span className="font-mono tabular-nums font-semibold text-[#090E18] bg-[#35C8F4] px-2 py-0.5 rounded">
                        Line {item.line}
                      </span>
                      <span className="font-mono text-[11px] text-[#94A3B8]">
                        {item.keyConcept}
                      </span>
                    </div>
                    <ChevronRight
                      className={`w-4 h-4 transition-transform ${
                        isSelected
                          ? "text-[#35C8F4] rotate-90"
                          : "text-[#64748B]"
                      }`}
                    />
                  </div>

                  <div className="bg-[#0C1220] border border-[#243249] rounded-lg px-3 py-2 font-mono text-xs text-[#F1F5FA] mb-2.5 overflow-x-auto whitespace-pre">
                    {item.code || "// empty line"}
                  </div>

                  <p className="text-xs sm:text-sm text-[#CBD5E1] leading-relaxed">
                    {item.explanation}
                  </p>

                  {(displayMode === "analogy" || isSelected) && item.analogy && (
                    <div className="mt-2.5 pt-2.5 border-t border-[#243249] flex items-start gap-2 text-xs text-[#94A3B8]">
                      <Lightbulb className="w-3.5 h-3.5 text-[#F5A742] shrink-0 mt-0.5" />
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
