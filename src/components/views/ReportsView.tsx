import React, { useMemo } from "react";
import { FileWarning, Download, ShieldCheck, Cpu } from "lucide-react";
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
      languages: Object.entries(byLanguage).sort(
        (a, b) => b[1].scans - a[1].scans
      ),
    };
  }, [scanHistory]);

  const handleDownloadMarkdown = () => {
    const lines = [
      "# Code-Checker Error & Quality Report",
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
        icon={FileWarning}
        title="No Error Reports Available"
        description="Run at least one code analysis scan to generate severity distributions, language breakdowns, and downloadable Markdown reports."
        actionLabel="Analyze New Code"
        onAction={onStartNewAnalysis}
      />
    );
  }

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#35C8F4]">
            Quality Telemetry
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#F1F5FA] tracking-tight mt-0.5">
            Error Reports
          </h1>
        </div>

        <button
          type="button"
          onClick={handleDownloadMarkdown}
          className="btn-brand inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs cursor-pointer whitespace-nowrap"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Export Markdown Report</span>
        </button>
      </div>

      {/* Overview Strip */}
      <div className="panel-surface rounded-2xl p-5 sm:p-6 grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div>
          <div className="font-mono text-[10px] uppercase tracking-wider text-[#94A3B8]">
            Recorded Scans
          </div>
          <div className="font-display text-2xl sm:text-3xl font-bold text-[#F1F5FA] tabular-nums mt-1">
            {summary.totalScans}
          </div>
        </div>
        <div className="sm:border-l sm:border-[var(--border-hairline)] sm:pl-4">
          <div className="font-mono text-[10px] uppercase tracking-wider text-[#94A3B8]">
            Total Findings
          </div>
          <div className="font-display text-2xl sm:text-3xl font-bold text-[#F1F5FA] tabular-nums mt-1">
            {summary.totalIssues}
          </div>
        </div>
        <div className="sm:border-l sm:border-[var(--border-hairline)] sm:pl-4">
          <div className="font-mono text-[10px] uppercase tracking-wider text-[#94A3B8]">
            Resolved Issues
          </div>
          <div className="font-display text-2xl sm:text-3xl font-bold text-[#35D399] tabular-nums mt-1">
            {summary.totalResolved}
          </div>
        </div>
        <div className="sm:border-l sm:border-[var(--border-hairline)] sm:pl-4">
          <div className="font-mono text-[10px] uppercase tracking-wider text-[#94A3B8]">
            Languages Scanned
          </div>
          <div className="font-display text-2xl sm:text-3xl font-bold text-[#35C8F4] tabular-nums mt-1">
            {summary.languages.length}
          </div>
        </div>
      </div>

      {/* Breakdown Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="panel-surface rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-semibold text-[#F1F5FA]">
              Findings by Severity
            </h2>
            <span className="font-mono text-[10px] uppercase tracking-wider text-[#94A3B8] tabular-nums">
              {summary.totalIssues} Total
            </span>
          </div>

          <div className="space-y-3.5">
            {(
              [
                {
                  key: "critical",
                  label: "Critical",
                  barClass: "bg-[#F06464]",
                },
                { key: "high", label: "High", barClass: "bg-[#FB923C]" },
                {
                  key: "warning",
                  label: "Warning",
                  barClass: "bg-[#F5A742]",
                },
                {
                  key: "info",
                  label: "Informational",
                  barClass: "bg-[#35C8F4]",
                },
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
                    <span className="text-[#F1F5FA] font-medium">
                      {item.label}
                    </span>
                    <span className="font-mono tabular-nums text-[#A6B7CE]">
                      {count} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2.5 rounded-full bg-[#090F1D] overflow-hidden border border-[var(--border-hairline)]">
                    <div
                      className={`h-full ${item.barClass} rounded-full transition-all duration-500`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="panel-surface rounded-2xl p-5 sm:p-6 space-y-5">
          <div>
            <h2 className="font-display text-base font-semibold text-[#F1F5FA] mb-3">
              Finding Source Attribution
            </h2>
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-[#090F1D] border border-[var(--border-hairline)] rounded-xl p-4">
                <div className="flex items-center gap-1.5 text-xs text-[#35D399] font-medium">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Static Checks</span>
                </div>
                <div className="font-display text-2xl font-bold font-mono tabular-nums text-[#F1F5FA] mt-1.5">
                  {summary.bySource.static}
                </div>
              </div>
              <div className="bg-[#9875F5]/10 border border-[#9875F5]/30 rounded-xl p-4">
                <div className="flex items-center gap-1.5 text-xs text-[#B69DF8] font-medium">
                  <Cpu className="w-3.5 h-3.5" />
                  <span>Gemini AI Findings</span>
                </div>
                <div className="font-display text-2xl font-bold font-mono tabular-nums text-[#F1F5FA] mt-1.5">
                  {summary.bySource.ai}
                </div>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-[var(--border-hairline)]">
            <h2 className="font-display text-base font-semibold text-[#F1F5FA] mb-3">
              Coverage by Language
            </h2>
            <div className="space-y-2">
              {summary.languages.map(([lang, stats]) => (
                <div
                  key={lang}
                  className="flex items-center justify-between text-xs py-2.5 px-3.5 rounded-xl bg-[#090F1D] border border-[var(--border-hairline)]"
                >
                  <span className="font-mono uppercase font-semibold text-[#35C8F4]">
                    {lang}
                  </span>
                  <span className="font-mono tabular-nums text-[#A6B7CE]">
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
