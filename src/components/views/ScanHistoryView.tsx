import React, { useMemo, useState } from "react";
import { Search, Trash2, History, ExternalLink } from "lucide-react";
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
        icon={History}
        title="Scan History Is Empty"
        description="Every analysis you run in Code-Checker is automatically recorded here so you can revisit findings, explanations, and fixes."
        actionLabel="Start New Analysis"
        onAction={onStartNewAnalysis}
      />
    );
  }

  return (
    <div className="space-y-4">
      {/* Header & Controls */}
      <div className="bg-[#111827] border border-slate-800/90 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search scans by filename, language, or summary..."
            aria-label="Search scan history"
            className="w-full bg-[#0B0F17] border border-slate-800 rounded-lg pl-8 pr-3 py-2 text-xs text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-blue-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-1 bg-[#0B0F17] p-1 rounded-lg border border-slate-800">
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
                    ? "bg-slate-800 text-slate-100"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setConfirmClearOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-[#0B0F17] hover:bg-red-950/50 text-slate-300 hover:text-red-300 border border-slate-800 hover:border-red-900/60 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear History</span>
          </button>
        </div>
      </div>

      {/* History Data Table */}
      <div className="bg-[#111827] border border-slate-800/90 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-800/90 text-[11px] font-medium text-slate-400 bg-[#0E1420]">
                <th className="py-3 px-4">File</th>
                <th className="py-3 px-4">Mode</th>
                <th className="py-3 px-4">Language</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Lines</th>
                <th className="py-3 px-4 text-right">Issues</th>
                <th className="py-3 px-4">Timestamp</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70 text-xs">
              {filtered.map((scan) => (
                <tr
                  key={scan.id}
                  className="hover:bg-slate-800/35 transition-colors"
                >
                  <td className="py-3 px-4 font-mono text-slate-200">
                    {scan.fileName}
                  </td>
                  <td className="py-3 px-4 text-slate-300 capitalize">
                    {scan.mode}
                  </td>
                  <td className="py-3 px-4 font-mono uppercase text-slate-400">
                    {scan.language}
                  </td>
                  <td className="py-3 px-4">
                    <SeverityBadge
                      severity={getHighestSeverity(scan)}
                      compact
                    />
                  </td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-400">
                    {scan.lineCount}
                  </td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-200">
                    {scan.issues.length}
                  </td>
                  <td className="py-3 px-4 text-slate-400 whitespace-nowrap tabular-nums">
                    {new Date(scan.timestamp).toLocaleString()}
                  </td>
                  <td className="py-3 px-4 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onOpenScan(scan)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-medium bg-blue-600/15 hover:bg-blue-600/25 text-blue-300 border border-blue-500/30 transition-colors cursor-pointer"
                      >
                        <ExternalLink className="w-3 h-3" />
                        <span>Open</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteScan(scan.id)}
                        aria-label={`Delete scan ${scan.fileName}`}
                        className="p-1.5 rounded-md text-slate-500 hover:text-red-400 hover:bg-red-950/40 transition-colors cursor-pointer"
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
        description="This permanently removes all recorded scan summaries and findings from local browser storage. This action cannot be undone."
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
