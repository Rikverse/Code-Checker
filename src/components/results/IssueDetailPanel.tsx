import React from "react";
import {
  ChevronDown,
  ChevronRight,
  Cpu,
  ShieldCheck,
  Wrench,
  Check,
  MapPin,
} from "lucide-react";
import { AnalysisIssue } from "../../types";
import { SeverityBadge } from "../ui/SeverityBadge";

interface IssueDetailPanelProps {
  issue: AnalysisIssue;
  isExpanded: boolean;
  onToggleExpand: () => void;
  onJumpToLine?: (line: number) => void;
  onToggleResolved: (id: string) => void;
  onApplyFix?: (fixedCode: string) => void;
}

export const IssueDetailPanel: React.FC<IssueDetailPanelProps> = ({
  issue,
  isExpanded,
  onToggleExpand,
  onJumpToLine,
  onToggleResolved,
  onApplyFix,
}) => {
  return (
    <div
      className={`border-b border-slate-800/80 last:border-b-0 transition-colors ${
        issue.resolved ? "opacity-65 bg-[#0D131F]/40" : "hover:bg-slate-800/30"
      }`}
    >
      {/* Compact Summary Row */}
      <div className="px-4 py-3 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onToggleExpand}
          aria-expanded={isExpanded}
          className="flex-1 min-w-0 flex items-center gap-3 text-left cursor-pointer"
        >
          {isExpanded ? (
            <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
          ) : (
            <ChevronRight className="w-4 h-4 text-slate-500 shrink-0" />
          )}

          <SeverityBadge severity={issue.resolved ? "clean" : issue.severity} compact />

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 min-w-0">
              <span
                className={`text-xs sm:text-sm font-medium truncate ${
                  issue.resolved
                    ? "line-through text-slate-400"
                    : "text-slate-100"
                }`}
              >
                {issue.title}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-slate-400 mt-0.5">
              <span className="inline-flex items-center gap-1 font-medium text-slate-300">
                {issue.source === "ai" ? (
                  <>
                    <Cpu className="w-3 h-3 text-violet-400" />
                    <span>AI Analysis (Gemini)</span>
                  </>
                ) : (
                  <>
                    <ShieldCheck className="w-3 h-3 text-blue-400" />
                    <span>Static Check</span>
                  </>
                )}
              </span>
              <span aria-hidden="true">·</span>
              <span>{issue.category}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono">{issue.fileName}</span>
              {issue.line !== null && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums text-blue-400">
                    Line {issue.line}
                  </span>
                </>
              )}
            </div>
          </div>
        </button>

        {/* Quick Row Actions */}
        <div className="flex items-center gap-2 shrink-0">
          {issue.line !== null && onJumpToLine && (
            <button
              type="button"
              onClick={() => onJumpToLine(issue.line!)}
              className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-mono bg-[#0B0F17] hover:bg-slate-800 text-slate-300 border border-slate-800 transition-colors cursor-pointer"
              title="Jump to line in editor"
            >
              <MapPin className="w-3 h-3 text-blue-400" />
              <span>L{issue.line}</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => onToggleResolved(issue.id)}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-medium border transition-colors cursor-pointer whitespace-nowrap ${
              issue.resolved
                ? "bg-emerald-500/10 text-emerald-300 border-emerald-500/30"
                : "bg-[#0B0F17] hover:bg-slate-800 text-slate-300 border-slate-800"
            }`}
          >
            <Check className="w-3 h-3" />
            <span>{issue.resolved ? "Resolved" : "Resolve"}</span>
          </button>
        </div>
      </div>

      {/* Expandable Details */}
      {isExpanded && (
        <div className="px-4 pb-4 pt-1 pl-11 space-y-3">
          {issue.codeSnippet && (
            <div className="bg-[#090D14] border border-slate-800 rounded-lg px-3 py-2 font-mono text-xs text-red-300 overflow-x-auto">
              <div className="text-[11px] text-slate-500 mb-1 flex items-center justify-between">
                <span>
                  {issue.fileName}
                  {issue.line !== null ? `:${issue.line}` : ""}
                </span>
              </div>
              <pre className="whitespace-pre">{issue.codeSnippet}</pre>
            </div>
          )}

          <div className="grid grid-cols-1 gap-2.5 text-xs leading-relaxed">
            <div>
              <span className="font-semibold text-slate-300">Explanation: </span>
              <span className="text-slate-400">{issue.explanation}</span>
            </div>

            {issue.whyItHappened && (
              <div>
                <span className="font-semibold text-slate-300">
                  Root Cause:{" "}
                </span>
                <span className="text-slate-400">{issue.whyItHappened}</span>
              </div>
            )}

            {issue.recommendation && (
              <div>
                <span className="font-semibold text-blue-300">
                  {issue.source === "ai"
                    ? "AI Suggested Fix: "
                    : "Recommended Action: "}
                </span>
                <span className="text-slate-300">{issue.recommendation}</span>
              </div>
            )}
          </div>

          {issue.suggestedFix && onApplyFix && !issue.resolved && (
            <div className="pt-1">
              <button
                type="button"
                onClick={() => onApplyFix(issue.suggestedFix!)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-blue-600 hover:bg-blue-500 text-white transition-colors cursor-pointer"
              >
                <Wrench className="w-3.5 h-3.5" />
                <span>Apply AI Fix to Editor</span>
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
