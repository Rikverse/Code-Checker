import React, { useMemo, useState } from "react";
import {
  Cpu,
  Search,
  Wrench,
  BookOpen,
  Terminal,
  ExternalLink,
} from "lucide-react";
import { AnalysisMode, ScanRecord } from "../../types";
import { EmptyState } from "../ui/EmptyState";

interface AISuggestionsViewProps {
  scanHistory: ScanRecord[];
  onOpenScan: (scan: ScanRecord) => void;
  onStartNewAnalysis: () => void;
}

export const AISuggestionsView: React.FC<AISuggestionsViewProps> = ({
  scanHistory,
  onOpenScan,
  onStartNewAnalysis,
}) => {
  const [search, setSearch] = useState("");
  const [modeFilter, setModeFilter] = useState<"all" | AnalysisMode>("all");

  const aiScans = useMemo(() => {
    return scanHistory.filter((scan) => {
      const hasAI =
        Boolean(scan.debugResult) ||
        Boolean(scan.explanationResult) ||
        Boolean(scan.terminalResult);
      if (!hasAI) return false;
      if (modeFilter !== "all" && scan.mode !== modeFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          scan.fileName.toLowerCase().includes(q) ||
          scan.summary.toLowerCase().includes(q) ||
          scan.language.toLowerCase().includes(q) ||
          (scan.debugResult?.fixRecommendation || "").toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [scanHistory, modeFilter, search]);

  if (
    scanHistory.every(
      (s) => !s.debugResult && !s.explanationResult && !s.terminalResult
    )
  ) {
    return (
      <EmptyState
        icon={Cpu}
        title="No AI Suggestions Generated Yet"
        description="Run a Bug Scan, Line-by-Line Explanation, or Terminal Translation in the Code Analyzer to review Gemini-generated fixes, explanations, and quality recommendations here."
        actionLabel="Open Code Analyzer"
        onAction={onStartNewAnalysis}
      />
    );
  }

  return (
    <div className="space-y-5">
      <div>
        <div className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#9875F5]">
          Intelligence Archive
        </div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#F1F5FA] tracking-tight mt-0.5">
          AI Assistant Insights
        </h1>
      </div>

      {/* Filter Header */}
      <div className="panel-surface rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-3.5 h-3.5 text-[#94A3B8] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search Gemini error explanations & recommendations..."
            aria-label="Search AI suggestions"
            className="w-full bg-[#0C1220] border border-[#243249] rounded-lg pl-8 pr-3 py-2 text-xs text-[#F1F5FA] placeholder:text-[#64748B] focus:outline-none focus:border-[#35C8F4]"
          />
        </div>

        <div className="flex items-center gap-1 bg-[#0C1220] p-1 rounded-lg border border-[#243249]">
          {(
            [
              { id: "all", label: "All Insights" },
              { id: "debugger", label: "Bug Fixes" },
              { id: "explainer", label: "Explanations" },
              { id: "terminal", label: "Terminal Fixes" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setModeFilter(tab.id)}
              className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                modeFilter === tab.id
                  ? "bg-[#172235] text-[#9875F5]"
                  : "text-[#94A3B8] hover:text-[#F1F5FA]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* AI Suggestion Feed */}
      <div className="space-y-4">
        {aiScans.length === 0 ? (
          <div className="panel-surface rounded-xl p-8 text-center text-xs text-[#94A3B8]">
            No AI insights match your current search or filter.
          </div>
        ) : (
          aiScans.map((scan) => {
            const Icon =
              scan.mode === "debugger"
                ? Wrench
                : scan.mode === "explainer"
                ? BookOpen
                : Terminal;

            return (
              <div
                key={scan.id}
                className="panel-surface rounded-xl p-5 space-y-3"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#94A3B8]">
                      <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-[#9875F5]/15 border border-[#9875F5]/30 text-[#9875F5] font-mono text-[10px] font-semibold uppercase tracking-wider">
                        <Cpu className="w-3 h-3 shrink-0" />
                        Gemini AI
                      </span>
                      <span className="font-mono font-medium text-[#F1F5FA]">
                        {scan.fileName}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono uppercase text-[#35C8F4]">
                        {scan.language}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">
                        {new Date(scan.timestamp).toLocaleString()}
                      </span>
                    </div>

                    <h2 className="font-display text-base font-semibold text-[#F1F5FA] flex items-center gap-2 pt-0.5">
                      <Icon className="w-4 h-4 text-[#35C8F4] shrink-0" />
                      <span>{scan.summary}</span>
                    </h2>
                  </div>

                  <button
                    type="button"
                    onClick={() => onOpenScan(scan)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#35C8F4] hover:bg-[#5AD3F7] text-[#090E18] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>Open in Analyzer</span>
                  </button>
                </div>

                {scan.debugResult && (
                  <div className="bg-[#0C1220] border border-[#243249] rounded-lg p-3.5 space-y-2 text-xs">
                    {scan.debugResult.whatWentWrong && (
                      <p className="text-[#CBD5E1] leading-relaxed">
                        <span className="font-semibold text-[#F1F5FA]">
                          Explanation:{" "}
                        </span>
                        {scan.debugResult.whatWentWrong}
                      </p>
                    )}
                    {scan.debugResult.fixRecommendation && (
                      <p className="text-[#CBD5E1] leading-relaxed">
                        <span className="font-semibold text-[#35D399]">
                          Suggested Improvement:{" "}
                        </span>
                        {scan.debugResult.fixRecommendation}
                      </p>
                    )}
                  </div>
                )}

                {scan.explanationResult && (
                  <div className="bg-[#0C1220] border border-[#243249] rounded-lg p-3.5 space-y-1.5 text-xs">
                    <p className="text-[#CBD5E1] leading-relaxed">
                      <span className="font-semibold text-[#F1F5FA]">
                        Overview:{" "}
                      </span>
                      {scan.explanationResult.summary}
                    </p>
                    <p className="font-mono text-[11px] text-[#94A3B8] tabular-nums">
                      {scan.explanationResult.lines.length} lines annotated ·{" "}
                      {scan.explanationResult.keyConcepts.length} key concepts
                      identified
                    </p>
                  </div>
                )}

                {scan.terminalResult && (
                  <div className="bg-[#0C1220] border border-[#243249] rounded-lg p-3.5 space-y-1.5 text-xs">
                    <p className="text-[#CBD5E1] leading-relaxed">
                      <span className="font-semibold text-[#F1F5FA]">
                        Root Cause:{" "}
                      </span>
                      {scan.terminalResult.whyItHappened}
                    </p>
                    {scan.terminalResult.howToFix?.[0] && (
                      <p className="text-[#35D399] leading-relaxed">
                        <span className="font-semibold">Next Step: </span>
                        {scan.terminalResult.howToFix[0]}
                      </p>
                    )}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
