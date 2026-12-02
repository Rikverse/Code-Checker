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
      className={`border-b border-[#243249] last:border-b-0 transition-colors ${
        issue.resolved ? "opacity-65 bg-[#0C1220]/40" : "hover:bg-[#172235]/50"
      }`}
    >
      {/* Summary Row */}
      <div className="px-4 py-3.5 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onToggleExpand}
          aria-expanded={isExpanded}
          className="flex-1 min-w-0 flex items-center gap-3 text-left cursor-pointer"
        >
          {isExpanded ? (
            <ChevronDown className="w-4 h-4 text-[#35C8F4] shrink-0" />
          ) : (
            <ChevronRight className="w-4 h-4 text-[#94A3B8] shrink-0" />
          )}

          <SeverityBadge
            severity={issue.resolved ? "clean" : issue.severity}
            compact
          />

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 min-w-0">
              <span
                className={`text-xs sm:text-sm font-semibold truncate ${
                  issue.resolved
                    ? "line-through text-[#94A3B8]"
                    : "text-[#F1F5FA]"
                }`}
              >
                {issue.title}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-[#94A3B8] mt-0.5">
              <span className="inline-flex items-center gap-1 font-mono uppercase tracking-wider text-[10px] font-medium text-[#F1F5FA]">
                {issue.source === "ai" ? (
                  <>
                    <Cpu className="w-3 h-3 text-[#9875F5]" />
                    <span>AI Analysis</span>
                  </>
                ) : (
                  <>
                    <ShieldCheck className="w-3 h-3 text-[#35D399]" />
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
                  <span className="font-mono tabular-nums font-medium text-[#35C8F4]">
                    Line {issue.line}
                  </span>
                </>
              )}
            </div>
          </div>
        </button>

        {/* Row Actions */}
        <div className="flex items-center gap-2 shrink-0">
          {issue.line !== null && onJumpToLine && (
            <button
              type="button"
              onClick={() => onJumpToLine(issue.line!)}
              className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-mono bg-[#172235] hover:bg-[#1F2D45] text-[#F1F5FA] border border-[#243249] transition-colors cursor-pointer"
              title="Highlight line in editor"
            >
              <MapPin className="w-3 h-3 text-[#35C8F4]" />
              <span>L{issue.line}</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => onToggleResolved(issue.id)}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-medium border transition-colors cursor-pointer whitespace-nowrap ${
              issue.resolved
                ? "bg-[#35D399]/10 text-[#35D399] border-[#35D399]/30"
                : "bg-[#172235] hover:bg-[#1F2D45] text-[#F1F5FA] border-[#243249]"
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
            <div className="bg-[#0C1220] border border-[#243249] rounded-lg px-3.5 py-2.5 font-mono text-xs text-[#F06464] overflow-x-auto">
              <div className="text-[10px] uppercase tracking-wider text-[#94A3B8] mb-1">
                {issue.fileName}
                {issue.line !== null ? `:${issue.line}` : ""}
              </div>
              <pre className="whitespace-pre">{issue.codeSnippet}</pre>
            </div>
          )}

          <div className="grid grid-cols-1 gap-2 text-xs leading-relaxed">
            <div>
              <span className="font-semibold text-[#F1F5FA]">Explanation: </span>
              <span className="text-[#94A3B8]">{issue.explanation}</span>
            </div>

            {issue.whyItHappened && (
              <div>
                <span className="font-semibold text-[#F1F5FA]">
                  Root Cause:{" "}
                </span>
                <span className="text-[#94A3B8]">{issue.whyItHappened}</span>
              </div>
            )}

            {issue.recommendation && (
              <div>
                <span className="font-semibold text-[#F1F5FA]">
                  {issue.source === "ai"
                    ? "Suggested Correction: "
                    : "Recommendation: "}
                </span>
                <span className="text-[#CBD5E1]">{issue.recommendation}</span>
              </div>
            )}
          </div>

          {issue.suggestedFix && onApplyFix && !issue.resolved && (
            <div className="pt-1">
              <button
                type="button"
                onClick={() => onApplyFix(issue.suggestedFix!)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#35C8F4] hover:bg-[#5AD3F7] text-[#090E18] transition-colors cursor-pointer"
              >
                <Wrench className="w-3.5 h-3.5" />
                <span>Apply Suggested Fix</span>
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
