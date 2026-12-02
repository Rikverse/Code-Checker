import React, { useMemo, useState } from "react";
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
    setTimeout(() => setFixAppliedBanner(false), 2500);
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
        description="Write code, load a sample template, or drop a file into the editor, then run analysis to inspect static checks and AI-powered bug diagnostics."
        actionLabel="Run Analysis Now"
        onAction={onRunScan}
      />
    );
  }

  return (
    <div className="space-y-4">
      {/* Severity Summary Strip */}
      <div className="bg-[#111827] border border-slate-800/90 rounded-xl p-4">
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          <button
            type="button"
            onClick={() => setSeverityFilter("all")}
            className={`text-left p-2.5 rounded-lg border transition-colors cursor-pointer ${
              severityFilter === "all"
                ? "bg-blue-500/10 border-blue-500/30"
                : "bg-[#0B0F17] border-slate-800/80 hover:border-slate-700"
            }`}
          >
            <div className="text-[11px] text-slate-400">Total Issues</div>
            <div className="text-lg font-semibold font-mono tabular-nums text-slate-100 mt-0.5">
              {counts.total}
            </div>
          </button>

          <button
            type="button"
            onClick={() => setSeverityFilter("critical")}
            className={`text-left p-2.5 rounded-lg border transition-colors cursor-pointer ${
              severityFilter === "critical"
                ? "bg-red-500/10 border-red-500/30"
                : "bg-[#0B0F17] border-slate-800/80 hover:border-slate-700"
            }`}
          >
            <div className="text-[11px] text-red-400">Critical</div>
            <div className="text-lg font-semibold font-mono tabular-nums text-slate-100 mt-0.5">
              {counts.critical}
            </div>
          </button>

          <button
            type="button"
            onClick={() => setSeverityFilter("high")}
            className={`text-left p-2.5 rounded-lg border transition-colors cursor-pointer ${
              severityFilter === "high"
                ? "bg-orange-500/10 border-orange-500/30"
                : "bg-[#0B0F17] border-slate-800/80 hover:border-slate-700"
            }`}
          >
            <div className="text-[11px] text-orange-400">High</div>
            <div className="text-lg font-semibold font-mono tabular-nums text-slate-100 mt-0.5">
              {counts.high}
            </div>
          </button>

          <button
            type="button"
            onClick={() => setSeverityFilter("warning")}
            className={`text-left p-2.5 rounded-lg border transition-colors cursor-pointer ${
              severityFilter === "warning"
                ? "bg-amber-500/10 border-amber-500/30"
                : "bg-[#0B0F17] border-slate-800/80 hover:border-slate-700"
            }`}
          >
            <div className="text-[11px] text-amber-400">Warnings</div>
            <div className="text-lg font-semibold font-mono tabular-nums text-slate-100 mt-0.5">
              {counts.warning}
            </div>
          </button>

          <button
            type="button"
            onClick={() => setSeverityFilter("info")}
            className={`col-span-2 sm:col-span-1 text-left p-2.5 rounded-lg border transition-colors cursor-pointer ${
              severityFilter === "info"
                ? "bg-sky-500/10 border-sky-500/30"
                : "bg-[#0B0F17] border-slate-800/80 hover:border-slate-700"
            }`}
          >
            <div className="text-[11px] text-sky-400">Suggestions</div>
            <div className="text-lg font-semibold font-mono tabular-nums text-slate-100 mt-0.5">
              {counts.info}
            </div>
          </button>
        </div>

        {/* Search & Source Filters */}
        <div className="mt-3 pt-3 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-2.5">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search findings by message, category, or line..."
              aria-label="Search findings"
              className="w-full bg-[#0B0F17] border border-slate-800 rounded-lg pl-8 pr-3 py-1.5 text-xs text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-blue-500"
            />
          </div>

          <div className="flex items-center gap-1 bg-[#0B0F17] p-1 rounded-lg border border-slate-800">
            {(
              [
                { id: "all", label: "All Sources" },
                { id: "static", label: "Static Check" },
                { id: "ai", label: "AI Findings" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSourceFilter(tab.id)}
                className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  sourceFilter === tab.id
                    ? "bg-slate-800 text-slate-100"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Findings Table */}
      <div className="bg-[#111827] border border-slate-800/90 rounded-xl overflow-hidden">
        <div className="px-4 py-2.5 bg-[#0E1420] border-b border-slate-800/90 flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-200">
            Detected Findings ({filteredIssues.length})
          </span>
          <span className="text-[11px] text-slate-500">
            Click a finding to inspect details & line snippet
          </span>
        </div>

        {filteredIssues.length === 0 ? (
          <div className="p-8 text-center">
            <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto mb-2" />
            <p className="text-sm font-medium text-slate-100">
              {issues.length === 0
                ? "No defects detected in this scan"
                : "No findings match your active filters"}
            </p>
            <p className="text-xs text-slate-400 mt-1">
              {issues.length === 0
                ? debugResult?.summary ||
                  "Both static checks and Gemini analysis passed cleanly."
                : "Try clearing the search input or switching severity filters."}
            </p>
          </div>
        ) : (
          <div>
            {filteredIssues.map((issue) => (
              <IssueDetailPanel
                key={issue.id}
                issue={issue}
                isExpanded={
                  expandedIds[issue.id] ?? issue.source === "ai"
                }
                onToggleExpand={() => toggleExpand(issue.id)}
                onJumpToLine={onJumpToLine}
                onToggleResolved={onToggleResolved}
                onApplyFix={onApplyFix}
              />
            ))}
          </div>
        )}
      </div>

      {/* AI-Generated Recommendations & Code Fix Section (Clearly Separated) */}
      {debugResult && (
        <div className="bg-[#111827] border border-slate-800/90 rounded-xl overflow-hidden">
          <div className="px-4 py-3 bg-[#0E1420] border-b border-slate-800/90 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Cpu className="w-4 h-4 text-violet-400" />
              <span className="text-xs font-semibold text-slate-100">
                AI-Generated Insights & Suggested Correction
              </span>
              <span className="text-[11px] text-slate-500">· Gemini</span>
            </div>

            {debugResult.hasError && debugResult.fixedCode && (
              <button
                type="button"
                onClick={handleApplyMainFix}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  fixAppliedBanner
                    ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30"
                    : "bg-blue-600 hover:bg-blue-500 text-white"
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
            <div className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              <span className="font-semibold text-slate-100">Assessment: </span>
              {debugResult.summary}
            </div>

            {debugResult.fixRecommendation && (
              <div className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                <span className="font-semibold text-violet-300">
                  Recommendation:{" "}
                </span>
                {debugResult.fixRecommendation}
              </div>
            )}

            {/* Diff Highlights if returned by Gemini */}
            {debugResult.diff && debugResult.diff.length > 0 && (
              <div className="space-y-1.5">
                <div className="flex items-center gap-1.5 text-xs font-medium text-slate-400">
                  <GitCompare className="w-3.5 h-3.5 text-violet-400" />
                  <span>Proposed Change Diff</span>
                </div>
                <div className="bg-[#090D14] border border-slate-800 rounded-lg p-3 font-mono text-xs overflow-x-auto space-y-1">
                  {debugResult.diff.map((item, idx) => {
                    const isAdded = item.type === "added";
                    const isRemoved = item.type === "removed";
                    return (
                      <div
                        key={idx}
                        className={`px-2 py-0.5 rounded ${
                          isAdded
                            ? "bg-emerald-500/10 text-emerald-300"
                            : isRemoved
                            ? "bg-red-500/10 text-red-300"
                            : "text-slate-400"
                        }`}
                      >
                        <span className="inline-block w-4 select-none opacity-70">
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
                <div className="flex items-center gap-1.5 text-xs font-medium text-slate-400">
                  <Code2 className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Corrected Code Output</span>
                </div>
                <pre className="bg-[#090D14] border border-slate-800 rounded-lg p-3 font-mono text-xs text-emerald-300 overflow-x-auto leading-6">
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
