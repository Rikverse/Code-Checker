import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Search,
  CheckCircle2,
  Cpu,
  ShieldCheck,
  Wrench,
  Code2,
  Check,
  GitCompare,
} from "lucide-react";
import {
  AnalysisIssue,
  DebugResponse,
  FindingSource,
  SeverityLevel,
} from "../../types";
import { IssueDetailPanel } from "./IssueDetailPanel";
import { LoadingState } from "../ui/LoadingState";
import { EmptyState } from "../ui/EmptyState";

interface ResultsTableProps {
  issues: AnalysisIssue[];
  debugResult: DebugResponse | null;
  isLoading: boolean;
  loadingStepIndex: number;
  hasRunScan: boolean;
  onJumpToLine: (line: number) => void;
  onToggleResolved: (issueId: string) => void;
  onApplyFix: (fixedCode: string) => void;
  onRunScan: () => void;
}

type SeverityFilter = "all" | SeverityLevel;
type SourceFilter = "all" | FindingSource;

export const ResultsTable: React.FC<ResultsTableProps> = ({
  issues,
  debugResult,
  isLoading,
  loadingStepIndex,
  hasRunScan,
  onJumpToLine,
  onToggleResolved,
  onApplyFix,
  onRunScan,
}) => {
  const [severityFilter, setSeverityFilter] = useState<SeverityFilter>("all");
  const [sourceFilter, setSourceFilter] = useState<SourceFilter>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});
  const [fixAppliedBanner, setFixAppliedBanner] = useState(false);
  const bannerTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (bannerTimerRef.current) clearTimeout(bannerTimerRef.current);
    };
  }, []);

  const counts = useMemo(() => {
    return {
      total: issues.length,
      critical: issues.filter((i) => i.severity === "critical").length,
      high: issues.filter((i) => i.severity === "high").length,
      warning: issues.filter((i) => i.severity === "warning").length,
      info: issues.filter((i) => i.severity === "info").length,
    };
  }, [issues]);

  const filteredIssues = useMemo(() => {
    return issues.filter((issue) => {
      if (severityFilter !== "all" && issue.severity !== severityFilter) {
        return false;
      }
      if (sourceFilter !== "all" && issue.source !== sourceFilter) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          issue.title.toLowerCase().includes(q) ||
          issue.explanation.toLowerCase().includes(q) ||
          issue.category.toLowerCase().includes(q) ||
          issue.fileName.toLowerCase().includes(q) ||
          (issue.codeSnippet || "").toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [issues, severityFilter, sourceFilter, searchQuery]);

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleApplyMainFix = () => {
    if (!debugResult?.fixedCode) return;
    onApplyFix(debugResult.fixedCode);
    setFixAppliedBanner(true);
    if (bannerTimerRef.current) clearTimeout(bannerTimerRef.current);
    bannerTimerRef.current = setTimeout(() => setFixAppliedBanner(false), 2500);
  };

  if (isLoading) {
    return (
      <LoadingState
        title="Analyzing Source Code"
        description="Running deterministic static syntax checks and requesting Gemini root-cause diagnostics."
        steps={[
          "1. Running local static syntax & security rules",
          "2. Analyzing logic and runtime safety with Gemini",
          "3. Generating corrected code & diff summary",
        ]}
        activeStepIndex={loadingStepIndex}
      />
    );
  }

  if (!hasRunScan) {
    return (
      <EmptyState
        icon={ShieldCheck}
        title="Ready to Inspect Code"
        description="Select a file from the explorer, upload code, or drop a file into the dark editor, then click Run Analysis to inspect static findings and AI diagnostics."
        actionLabel="Run Analysis"
        onAction={onRunScan}
      />
    );
  }

  return (
    <div className="space-y-4">
      {/* Severity Summary & Filters */}
      <div className="panel-surface rounded-2xl p-4">
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
          <button
            type="button"
            onClick={() => setSeverityFilter("all")}
            className={`text-left p-3 rounded-xl border transition-all cursor-pointer ${
              severityFilter === "all"
                ? "bg-[#162138] border-[#35C8F4]/50 text-[var(--text-primary)] shadow-[0_0_18px_-8px_rgba(53,200,244,0.45)]"
                : "bg-[#090F1D]/85 border-[var(--border-hairline)] text-[var(--text-primary)] hover:border-[var(--border-strong)]"
            }`}
          >
            <div
              className={`font-mono text-[10px] uppercase tracking-wider ${
                severityFilter === "all" ? "text-[#35C8F4]" : "text-[var(--text-secondary)]"
              }`}
            >
              Total
            </div>
            <div className="font-display text-xl font-bold tabular-nums mt-0.5">
              {counts.total}
            </div>
          </button>

          <button
            type="button"
            onClick={() => setSeverityFilter("critical")}
            className={`text-left p-3 rounded-xl border transition-all cursor-pointer ${
              severityFilter === "critical"
                ? "bg-[#F06464]/16 border-[#F06464]/50 shadow-[0_0_18px_-8px_rgba(240,100,100,0.45)]"
                : "bg-[#090F1D]/85 border-[var(--border-hairline)] hover:border-[var(--border-strong)]"
            }`}
          >
            <div className="font-mono text-[10px] uppercase tracking-wider text-[#F06464]">
              Critical
            </div>
            <div className="font-display text-xl font-bold tabular-nums text-[var(--text-primary)] mt-0.5">
              {counts.critical}
            </div>
          </button>

          <button
            type="button"
            onClick={() => setSeverityFilter("high")}
            className={`text-left p-3 rounded-xl border transition-all cursor-pointer ${
              severityFilter === "high"
                ? "bg-[#FB923C]/16 border-[#FB923C]/50 shadow-[0_0_18px_-8px_rgba(251,146,60,0.45)]"
                : "bg-[#090F1D]/85 border-[var(--border-hairline)] hover:border-[var(--border-strong)]"
            }`}
          >
            <div className="font-mono text-[10px] uppercase tracking-wider text-[#FB923C]">
              High
            </div>
            <div className="font-display text-xl font-bold tabular-nums text-[var(--text-primary)] mt-0.5">
              {counts.high}
            </div>
          </button>

          <button
            type="button"
            onClick={() => setSeverityFilter("warning")}
            className={`text-left p-3 rounded-xl border transition-all cursor-pointer ${
              severityFilter === "warning"
                ? "bg-[#F5A742]/16 border-[#F5A742]/50 shadow-[0_0_18px_-8px_rgba(245,167,66,0.45)]"
                : "bg-[#090F1D]/85 border-[var(--border-hairline)] hover:border-[var(--border-strong)]"
            }`}
          >
            <div className="font-mono text-[10px] uppercase tracking-wider text-[#F5A742]">
              Warnings
            </div>
            <div className="font-display text-xl font-bold tabular-nums text-[var(--text-primary)] mt-0.5">
              {counts.warning}
            </div>
          </button>

          <button
            type="button"
            onClick={() => setSeverityFilter("info")}
            className={`col-span-2 sm:col-span-1 text-left p-3 rounded-xl border transition-all cursor-pointer ${
              severityFilter === "info"
                ? "bg-[#35C8F4]/16 border-[#35C8F4]/50 shadow-[0_0_18px_-8px_rgba(53,200,244,0.45)]"
                : "bg-[#090F1D]/85 border-[var(--border-hairline)] hover:border-[var(--border-strong)]"
            }`}
          >
            <div className="font-mono text-[10px] uppercase tracking-wider text-[#35C8F4]">
              Suggestions
            </div>
            <div className="font-display text-xl font-bold tabular-nums text-[var(--text-primary)] mt-0.5">
              {counts.info}
            </div>
          </button>
        </div>

        {/* Search & Source Filters */}
        <div className="mt-3 pt-3 border-t border-[var(--border-hairline)] flex flex-wrap items-center justify-between gap-2.5">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-3.5 h-3.5 text-[var(--text-secondary)] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter findings by message or line..."
              aria-label="Search findings"
              className="w-full bg-[#090F1D]/90 border border-[var(--border-hairline)] rounded-xl pl-8 pr-3 py-1.5 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[#35C8F4]"
            />
          </div>

          <div className="flex items-center gap-1 bg-[#090F1D]/90 p-1 rounded-xl border border-[var(--border-hairline)]">
            {(
              [
                { id: "all", label: "All" },
                { id: "static", label: "Static Check" },
                { id: "ai", label: "AI Analysis" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSourceFilter(tab.id)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  sourceFilter === tab.id
                    ? "bg-[#162138] text-[#35C8F4]"
                    : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Findings List */}
      <div className="panel-surface rounded-2xl overflow-hidden">
        <div className="px-4 py-2.5 bg-[#0F1728]/90 border-b border-[var(--border-hairline)] flex items-center justify-between">
          <span className="font-mono text-[11px] uppercase tracking-[0.08em] font-semibold text-[var(--text-primary)]">
            Detected Findings ({filteredIssues.length})
          </span>
          <span className="text-[11px] text-[var(--text-secondary)]">
            Select any row to inspect details
          </span>
        </div>

        {filteredIssues.length === 0 ? (
          <div className="p-8 text-center">
            <CheckCircle2 className="w-8 h-8 text-[#35D399] mx-auto mb-2" />
            <p className="font-display text-sm font-semibold text-[#F1F5FA]">
              {issues.length === 0
                ? "No defects detected in this scan"
                : "No findings match your active filters"}
            </p>
            <p className="text-xs text-[#94A3B8] mt-1">
              {issues.length === 0
                ? debugResult?.summary ||
                  "Both static checks and Gemini analysis passed cleanly."
                : "Clear the search bar or switch severity filters."}
            </p>
          </div>
        ) : (
          <div>
            {filteredIssues.map((issue) => (
              <IssueDetailPanel
                key={issue.id}
                issue={issue}
                isExpanded={expandedIds[issue.id] ?? issue.source === "ai"}
                onToggleExpand={() => toggleExpand(issue.id)}
                onJumpToLine={onJumpToLine}
                onToggleResolved={onToggleResolved}
                onApplyFix={onApplyFix}
              />
            ))}
          </div>
        )}
      </div>

      {/* AI Assistant Panel */}
      {debugResult && (
        <div className="panel-surface rounded-2xl overflow-hidden glow-purple-subtle">
          <div className="px-4 py-3 bg-[#0F1728]/90 border-b border-[var(--border-hairline)] flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Cpu className="w-4 h-4 text-[#C4B0FF]" />
              <span className="font-mono text-[11px] uppercase tracking-[0.08em] font-semibold text-[var(--text-primary)]">
                AI Assistant Insights & Correction
              </span>
              <span className="font-mono text-[10px] px-2 py-0.5 rounded-full bg-[#9875F5]/18 text-[#C4B0FF] border border-[#9875F5]/35">
                Gemini
              </span>
            </div>

            {debugResult.hasError && debugResult.fixedCode && (
              <button
                type="button"
                onClick={handleApplyMainFix}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                  fixAppliedBanner
                    ? "bg-[#35D399]/15 text-[#35D399] border border-[#35D399]/40"
                    : "btn-brand"
                }`}
              >
                {fixAppliedBanner ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    <span>Fix Applied</span>
                  </>
                ) : (
                  <>
                    <Wrench className="w-3.5 h-3.5" />
                    <span>Apply Suggested Fix</span>
                  </>
                )}
              </button>
            )}
          </div>

          <div className="p-4 space-y-4">
            <div className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
              <span className="font-semibold text-[var(--text-primary)]">Assessment: </span>
              {debugResult.summary}
            </div>

            {debugResult.fixRecommendation && (
              <div className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
                <span className="font-semibold text-[var(--text-primary)]">
                  Recommendation:{" "}
                </span>
                {debugResult.fixRecommendation}
              </div>
            )}

            {debugResult.diff && debugResult.diff.length > 0 && (
              <div className="space-y-1.5">
                <div className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-[var(--text-secondary)]">
                  <GitCompare className="w-3.5 h-3.5 text-[#35C8F4]" />
                  <span>Proposed Change Diff</span>
                </div>
                <div className="bg-[#090F1D] border border-[var(--border-hairline)] rounded-xl p-3 font-mono text-xs overflow-x-auto space-y-1">
                  {debugResult.diff.map((item, idx) => {
                    const isAdded = item.type === "added";
                    const isRemoved = item.type === "removed";
                    return (
                      <div
                        key={idx}
                        className={`px-2 py-0.5 rounded ${
                          isAdded
                            ? "bg-[#35D399]/15 text-[#35D399]"
                            : isRemoved
                            ? "bg-[#F06464]/15 text-[#F06464]"
                            : "text-[var(--text-secondary)]"
                        }`}
                      >
                        <span className="inline-block w-4 select-none opacity-75">
                          {isAdded ? "+" : isRemoved ? "-" : " "}
                        </span>
                        <span>{item.lineContent}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {debugResult.hasError && debugResult.fixedCode && (
              <div className="space-y-1.5">
                <div className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-[var(--text-secondary)]">
                  <Code2 className="w-3.5 h-3.5 text-[#35D399]" />
                  <span>Corrected Code Output</span>
                </div>
                <pre className="bg-[#090F1D] border border-[var(--border-hairline)] rounded-xl p-3.5 font-mono text-xs text-[#35D399] overflow-x-auto leading-6">
                  {debugResult.fixedCode}
                </pre>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
