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
    <div className="space-y-5">
      <div>
        <div className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#35C8F4]">
          Audit Log
        </div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#F1F5FA] tracking-tight mt-0.5">
          Scan History
        </h1>
      </div>

      {/* Controls */}
      <div className="panel-surface rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-3.5 h-3.5 text-[#94A3B8] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search scans by filename, language, or summary..."
            aria-label="Search scan history"
            className="w-full bg-[#0C1220] border border-[#243249] rounded-lg pl-8 pr-3 py-2 text-xs text-[#F1F5FA] placeholder:text-[#64748B] focus:outline-none focus:border-[#35C8F4]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-1 bg-[#0C1220] p-1 rounded-lg border border-[#243249]">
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
                className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  modeFilter === tab.id
                    ? "bg-[#172235] text-[#35C8F4]"
                    : "text-[#94A3B8] hover:text-[#F1F5FA]"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setConfirmClearOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-[#0C1220] hover:bg-[#F06464]/15 text-[#F1F5FA] hover:text-[#F06464] border border-[#243249] hover:border-[#F06464]/30 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear History</span>
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="panel-surface rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#243249] font-mono text-[10px] uppercase tracking-[0.08em] text-[#94A3B8] bg-[#172235]">
                <th className="py-3 px-4">File</th>
                <th className="py-3 px-4">Mode</th>
                <th className="py-3 px-4">Language</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Lines</th>
                <th className="py-3 px-4 text-right">Issues</th>
                <th className="py-3 px-4 text-right">Duration</th>
                <th className="py-3 px-4">Timestamp</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#243249] text-xs">
              {filtered.map((scan) => (
                <tr
                  key={scan.id}
                  className="hover:bg-[#172235]/50 transition-colors"
                >
                  <td className="py-3 px-4 font-mono font-medium text-[#F1F5FA]">
                    {scan.fileName}
                  </td>
                  <td className="py-3 px-4 text-[#94A3B8] capitalize">
                    {scan.mode}
                  </td>
                  <td className="py-3 px-4 font-mono uppercase text-[#35C8F4]">
                    {scan.language}
                  </td>
                  <td className="py-3 px-4">
                    <SeverityBadge
                      severity={getHighestSeverity(scan)}
                      compact
                    />
                  </td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums text-[#94A3B8]">
                    {scan.lineCount}
                  </td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold text-[#F1F5FA]">
                    {scan.issues.length}
                  </td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums text-[#94A3B8]">
                    {scan.durationMs
                      ? `${(scan.durationMs / 1000).toFixed(2)}s`
                      : "--"}
                  </td>
                  <td className="py-3 px-4 font-mono text-[11px] text-[#94A3B8] whitespace-nowrap tabular-nums">
                    {new Date(scan.timestamp).toLocaleString()}
                  </td>
                  <td className="py-3 px-4 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onOpenScan(scan)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-medium bg-[#172235] hover:bg-[#1F2D45] text-[#F1F5FA] border border-[#243249] transition-colors cursor-pointer"
                      >
                        <ExternalLink className="w-3 h-3 text-[#35C8F4]" />
                        <span>Open</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteScan(scan.id)}
                        aria-label={`Delete scan ${scan.fileName}`}
                        className="p-1.5 rounded-md text-[#94A3B8] hover:text-[#F06464] hover:bg-[#F06464]/10 transition-colors cursor-pointer"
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
