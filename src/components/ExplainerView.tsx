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

  const safeLines = Array.isArray(data.lines) ? data.lines : [];
  const safeKeyConcepts = Array.isArray(data.keyConcepts)
    ? data.keyConcepts
    : [];

  return (
    <div className="space-y-4">
      {/* View Mode Switcher */}
      <div className="panel-surface rounded-2xl p-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1 bg-[#090F1D]/90 p-1 rounded-xl border border-[var(--border-hairline)]">
          <button
            type="button"
            onClick={() => setDisplayMode("plain")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
              displayMode === "plain"
                ? "bg-[#162138] text-[var(--text-primary)]"
                : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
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
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
              displayMode === "analogy"
                ? "bg-[#162138] text-[var(--text-primary)]"
                : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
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
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
              displayMode === "concepts"
                ? "bg-[#162138] text-[var(--text-primary)]"
                : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            }`}
          >
            <Tags
              className={`w-3.5 h-3.5 ${
                displayMode === "concepts" ? "text-[#C4B0FF]" : ""
              }`}
            />
            <span>Key Concepts</span>
          </button>
        </div>

        <div className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
          <Cpu className="w-3.5 h-3.5 text-[#C4B0FF]" />
          <span className="font-mono uppercase text-[10px] tracking-wider text-[var(--text-primary)]">
            AI Explanation
          </span>
          <span aria-hidden="true">·</span>
          <span className="font-mono tabular-nums text-[var(--text-primary)] inline-flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5 text-[#35D399]" />
            {safeLines.length} lines
          </span>
        </div>
      </div>

      {/* Summary & Analogy */}
      <div className="panel-surface rounded-2xl p-5 space-y-4">
        <div>
          <h3 className="font-mono text-[11px] uppercase tracking-[0.08em] font-semibold text-[#35C8F4] mb-1.5">
            AI Summary
          </h3>
          <p className="text-xs sm:text-sm text-[var(--text-primary)] leading-relaxed">
            {data.summary}
          </p>
        </div>

        {data.overallAnalogy && (
          <div className="pt-3 border-t border-[var(--border-hairline)] flex items-start gap-3">
            <Lightbulb className="w-4 h-4 text-[#F5A742] shrink-0 mt-0.5" />
            <div>
              <div className="font-mono text-[10px] uppercase tracking-[0.08em] font-semibold text-[var(--text-secondary)] mb-1">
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
        <div className="panel-surface rounded-2xl overflow-hidden">
          <div className="px-4 py-2.5 bg-[#0F1728]/90 border-b border-[var(--border-hairline)] font-mono text-[11px] uppercase tracking-[0.08em] font-semibold text-[var(--text-primary)]">
            Core Concepts Used ({safeKeyConcepts.length})
          </div>
          <div className="divide-y divide-[var(--border-hairline)]">
            {safeKeyConcepts.map((concept, idx) => (
              <div key={idx} className="p-4 space-y-1">
                <h4 className="font-display text-sm font-semibold text-[var(--text-primary)]">
                  {concept.title}
                </h4>
                <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                  {concept.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="panel-surface rounded-2xl overflow-hidden">
          <div className="px-4 py-2.5 bg-[#0F1728]/90 border-b border-[var(--border-hairline)] flex items-center justify-between">
            <span className="font-mono text-[11px] uppercase tracking-[0.08em] font-semibold text-[var(--text-primary)]">
              {displayMode === "analogy"
                ? "Line-by-Line Analogies"
                : "Line-by-Line Breakdown"}
            </span>
            <span className="text-[11px] text-[var(--text-secondary)]">
              Click any item to highlight line
            </span>
          </div>

          <div className="divide-y divide-[var(--border-hairline)]">
            {safeLines.map((item: LineExplanation) => {
              const isSelected = selectedLine === item.line;
              return (
                <div
                  key={item.line}
                  onClick={() => onLineSelect(item.line)}
                  className={`p-4 transition-colors cursor-pointer ${
                    isSelected ? "bg-[#162138]/80" : "hover:bg-white/[0.03]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-3 mb-2">
                    <div className="flex items-center gap-2 text-xs">
                      <span className="font-mono tabular-nums font-semibold text-[#070B14] bg-[#35C8F4] px-2 py-0.5 rounded-full">
                        Line {item.line}
                      </span>
                      <span className="font-mono text-[11px] text-[var(--text-secondary)]">
                        {item.keyConcept}
                      </span>
                    </div>
                    <ChevronRight
                      className={`w-4 h-4 transition-transform ${
                        isSelected
                          ? "text-[#35C8F4] rotate-90"
                          : "text-[var(--text-muted)]"
                      }`}
                    />
                  </div>

                  <div className="bg-[#090F1D] border border-[var(--border-hairline)] rounded-xl px-3 py-2 font-mono text-xs text-[var(--text-primary)] mb-2.5 overflow-x-auto whitespace-pre">
                    {item.code || "// empty line"}
                  </div>

                  <p className="text-xs sm:text-sm text-[#CBD5E1] leading-relaxed">
                    {item.explanation}
                  </p>

                  {(displayMode === "analogy" || isSelected) && item.analogy && (
                    <div className="mt-2.5 pt-2.5 border-t border-[var(--border-hairline)] flex items-start gap-2 text-xs text-[var(--text-secondary)]">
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
