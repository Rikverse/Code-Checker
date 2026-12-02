import React, { useMemo } from "react";
import { FileBarChart2, Download, ShieldCheck, Cpu } from "lucide-react";
import { ScanRecord } from "../../types";
import { EmptyState } from "../ui/EmptyState";

interface ReportsViewProps {
  scanHistory: ScanRecord[];
  onStartNewAnalysis: () => void;
}

export const ReportsView: React.FC<ReportsViewProps> = ({
  scanHistory,
  onStartNewAnalysis,
}) => {
  const summary = useMemo(() => {
    const bySeverity = { critical: 0, high: 0, warning: 0, info: 0 };
    const bySource = { static: 0, ai: 0 };
    const byLanguage: Record<string, { scans: number; issues: number }> = {};
    let totalIssues = 0;
    let totalResolved = 0;

    for (const scan of scanHistory) {
      totalResolved += scan.resolvedCount || 0;
      if (!byLanguage[scan.language]) {
        byLanguage[scan.language] = { scans: 0, issues: 0 };
      }
      byLanguage[scan.language].scans += 1;
      byLanguage[scan.language].issues += scan.issues.length;

      for (const issue of scan.issues) {
        totalIssues += 1;
        bySeverity[issue.severity] += 1;
        bySource[issue.source] += 1;
      }
    }

    return {
      totalScans: scanHistory.length,
      totalIssues,
      totalResolved,
      bySeverity,
      bySource,
      languages: Object.entries(byLanguage).sort((a, b) => b[1].scans - a[1].scans),
    };
  }, [scanHistory]);

  const handleDownloadMarkdown = () => {
    const lines = [
      "# Code-Checker Analysis Report",
      `Generated: ${new Date().toISOString()}`,
      "",
      "## Summary",
      `- Total Scans: ${summary.totalScans}`,
      `- Total Issues Detected: ${summary.totalIssues}`,
      `- Resolved Issues: ${summary.totalResolved}`,
      `- Static Check Findings: ${summary.bySource.static}`,
      `- AI Findings (Gemini): ${summary.bySource.ai}`,
      "",
      "## Severity Breakdown",
      `- Critical: ${summary.bySeverity.critical}`,
      `- High: ${summary.bySeverity.high}`,
      `- Warning: ${summary.bySeverity.warning}`,
      `- Info: ${summary.bySeverity.info}`,
      "",
      "## Scans",
      ...scanHistory.map(
        (s) =>
          `- **${s.fileName}** (${s.language}, ${s.mode}) — ${s.issues.length} issue(s) · ${new Date(
            s.timestamp
          ).toLocaleString()}`
      ),
    ];

    const blob = new Blob([lines.join("\n")], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `code-checker-report-${new Date().toISOString().slice(0, 10)}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  if (scanHistory.length === 0) {
    return (
      <EmptyState
        icon={FileBarChart2}
        title="No Report Data Available"
        description="Run at least one code analysis scan to generate severity distributions, language breakdowns, and downloadable Markdown reports."
        actionLabel="Run First Analysis"
        onAction={onStartNewAnalysis}
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* Report Header */}
      <div className="bg-[#111827] border border-slate-800/90 rounded-xl p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-semibold text-slate-100">
            Workspace Quality & Findings Report
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Aggregated strictly from {summary.totalScans} recorded scan
            {summary.totalScans === 1 ? "" : "s"}
          </p>
        </div>

        <button
          type="button"
          onClick={handleDownloadMarkdown}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold bg-blue-600 hover:bg-blue-500 text-white transition-colors cursor-pointer whitespace-nowrap"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Export Markdown Report</span>
        </button>
      </div>

      {/* Breakdown Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Severity Breakdown */}
        <div className="bg-[#111827] border border-slate-800/90 rounded-xl p-5 space-y-4">
          <h3 className="text-sm font-semibold text-slate-100">
            Findings by Severity
          </h3>
          <div className="space-y-3">
            {(
              [
                { key: "critical", label: "Critical", barClass: "bg-red-500" },
                { key: "high", label: "High", barClass: "bg-orange-500" },
                { key: "warning", label: "Warning", barClass: "bg-amber-500" },
                { key: "info", label: "Informational", barClass: "bg-sky-500" },
              ] as const
            ).map((item) => {
              const count = summary.bySeverity[item.key];
              const pct =
                summary.totalIssues > 0
                  ? Math.round((count / summary.totalIssues) * 100)
                  : 0;
              return (
                <div key={item.key} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-300 font-medium">
                      {item.label}
                    </span>
                    <span className="font-mono tabular-nums text-slate-400">
                      {count} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-[#0B0F17] overflow-hidden border border-slate-800/70">
                    <div
                      className={`h-full ${item.barClass} transition-all`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Source Attribution & Languages */}
        <div className="bg-[#111827] border border-slate-800/90 rounded-xl p-5 space-y-5">
          <div>
            <h3 className="text-sm font-semibold text-slate-100 mb-3">
              Finding Source Attribution
            </h3>
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-[#0B0F17] border border-slate-800/80 rounded-lg p-3.5">
                <div className="flex items-center gap-1.5 text-xs text-blue-400 font-medium">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Static Checks</span>
                </div>
                <div className="text-xl font-semibold font-mono tabular-nums text-slate-100 mt-1">
                  {summary.bySource.static}
                </div>
              </div>
              <div className="bg-[#0B0F17] border border-slate-800/80 rounded-lg p-3.5">
                <div className="flex items-center gap-1.5 text-xs text-violet-400 font-medium">
                  <Cpu className="w-3.5 h-3.5" />
                  <span>AI Findings (Gemini)</span>
                </div>
                <div className="text-xl font-semibold font-mono tabular-nums text-slate-100 mt-1">
                  {summary.bySource.ai}
                </div>
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-800/80">
            <h3 className="text-sm font-semibold text-slate-100 mb-3">
              Coverage by Language
            </h3>
            <div className="space-y-2">
              {summary.languages.map(([lang, stats]) => (
                <div
                  key={lang}
                  className="flex items-center justify-between text-xs py-1.5 px-3 rounded-lg bg-[#0B0F17] border border-slate-800/70"
                >
                  <span className="font-mono uppercase text-slate-200">
                    {lang}
                  </span>
                  <span className="font-mono tabular-nums text-slate-400">
                    {stats.scans} scan{stats.scans === 1 ? "" : "s"} ·{" "}
                    {stats.issues} issue{stats.issues === 1 ? "" : "s"}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
