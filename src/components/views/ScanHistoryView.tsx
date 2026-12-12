import React, { useMemo, useState } from "react";
import { Search, Trash2, Clock, ExternalLink } from "lucide-react";
import { AnalysisMode, ScanRecord, SeverityLevel } from "../../types";
import { SeverityBadge } from "../ui/SeverityBadge";
import { EmptyState } from "../ui/EmptyState";
import { ConfirmDialog } from "../ui/ConfirmDialog";

interface ScanHistoryViewProps {
  scanHistory: ScanRecord[];
  onOpenScan: (scan: ScanRecord) => void;
  onDeleteScan: (scanId: string) => void;
  onClearHistory: () => void;
  onStartNewAnalysis: () => void;
}

function getHighestSeverity(record: ScanRecord): SeverityLevel | "clean" {
  const open = record.issues.filter((i) => !i.resolved);
  if (open.some((i) => i.severity === "critical")) return "critical";
  if (open.some((i) => i.severity === "high")) return "high";
  if (open.some((i) => i.severity === "warning")) return "warning";
  if (open.some((i) => i.severity === "info")) return "info";
  return "clean";
}

export const ScanHistoryView: React.FC<ScanHistoryViewProps> = ({
  scanHistory,
  onOpenScan,
  onDeleteScan,
  onClearHistory,
  onStartNewAnalysis,
}) => {
  const [search, setSearch] = useState("");
  const [modeFilter, setModeFilter] = useState<"all" | AnalysisMode>("all");
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);

  const filtered = useMemo(() => {
    return scanHistory.filter((item) => {
      if (modeFilter !== "all" && item.mode !== modeFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          item.fileName.toLowerCase().includes(q) ||
          item.language.toLowerCase().includes(q) ||
          item.summary.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [scanHistory, modeFilter, search]);

  if (scanHistory.length === 0) {
    return (
      <EmptyState
        icon={Clock}
        title="Scan History Is Empty"
        description="Every analysis you run in Code-Checker is recorded here so you can reopen findings, explanations, and corrections."
        actionLabel="Analyze New Code"
        onAction={onStartNewAnalysis}
      />
    );
  }

  return (
    <div className="space-y-5 animate-fade-up min-w-0">
      <div>
        <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#35C8F4]">
          Audit Log
        </div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#F1F5FA] tracking-tight mt-0.5">
          Scan History
        </h1>
      </div>

      {/* Controls */}
      <div className="panel-surface rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-0 w-full sm:min-w-[220px]">
          <Search className="w-3.5 h-3.5 text-[#94A3B8] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search scans by filename, language, or summary..."
            aria-label="Search scan history"
            className="w-full bg-[#090F1D] border border-[var(--border-hairline)] rounded-xl pl-9 pr-3.5 py-2.5 text-xs text-[#F1F5FA] placeholder:text-[#8A9DB8] focus:outline-none focus:border-[#35C8F4] transition-colors"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto justify-between sm:justify-end">
          <div className="flex flex-wrap items-center gap-1 bg-[#090F1D] p-1 rounded-xl border border-[var(--border-hairline)]">
            {(
              [
                { id: "all", label: "All Modes" },
                { id: "debugger", label: "Bug Scan" },
                { id: "explainer", label: "Explainer" },
                { id: "terminal", label: "Terminal" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setModeFilter(tab.id)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  modeFilter === tab.id
                    ? "bg-[#162138] text-[#35C8F4] border border-[#35C8F4]/30"
                    : "text-[#94A3B8] hover:text-[#F1F5FA] border border-transparent"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setConfirmClearOpen(true)}
            className="btn-ghost inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium hover:text-[#F88888] hover:border-[#F06464]/35 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear History</span>
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="panel-surface rounded-2xl overflow-hidden min-w-0">
        <div className="overflow-x-auto ide-scroll">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[var(--border-hairline)] font-mono text-[10px] uppercase tracking-[0.08em] text-[#A6B7CE] bg-[#0A101F]/90">
                <th className="py-3.5 px-4">File</th>
                <th className="py-3.5 px-4">Mode</th>
                <th className="py-3.5 px-4">Language</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">Lines</th>
                <th className="py-3.5 px-4 text-right">Issues</th>
                <th className="py-3.5 px-4 text-right">Duration</th>
                <th className="py-3.5 px-4">Timestamp</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-hairline)] text-xs">
              {filtered.map((scan) => (
                <tr
                  key={scan.id}
                  className="hover:bg-[#162138]/45 transition-colors"
                >
                  <td className="py-3.5 px-4 font-mono font-medium text-[#F1F5FA] whitespace-nowrap">
                    {scan.fileName}
                  </td>
                  <td className="py-3.5 px-4 text-[#A6B7CE] capitalize whitespace-nowrap">
                    {scan.mode}
                  </td>
                  <td className="py-3.5 px-4 font-mono uppercase text-[#35C8F4] whitespace-nowrap">
                    {scan.language}
                  </td>
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <SeverityBadge
                      severity={getHighestSeverity(scan)}
                      compact
                    />
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono tabular-nums text-[#A6B7CE]">
                    {scan.lineCount}
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono tabular-nums font-semibold text-[#F1F5FA]">
                    {scan.issues.length}
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono tabular-nums text-[#A6B7CE]">
                    {scan.durationMs
                      ? `${(scan.durationMs / 1000).toFixed(2)}s`
                      : "--"}
                  </td>
                  <td className="py-3.5 px-4 font-mono text-[11px] text-[#94A3B8] whitespace-nowrap tabular-nums">
                    {new Date(scan.timestamp).toLocaleString()}
                  </td>
                  <td className="py-3.5 px-4 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onOpenScan(scan)}
                        className="btn-ghost inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[11px] font-medium cursor-pointer"
                      >
                        <ExternalLink className="w-3 h-3 text-[#35C8F4]" />
                        <span>Open</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteScan(scan.id)}
                        aria-label={`Delete scan ${scan.fileName}`}
                        className="p-1.5 rounded-xl text-[#94A3B8] hover:text-[#F88888] hover:bg-[#F06464]/12 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <ConfirmDialog
        isOpen={confirmClearOpen}
        title="Clear All Scan History?"
        description="This permanently removes all recorded scan summaries and findings from local storage."
        confirmLabel="Clear History"
        destructive
        onConfirm={() => {
          onClearHistory();
          setConfirmClearOpen(false);
        }}
        onCancel={() => setConfirmClearOpen(false)}
      />
    </div>
  );
};
