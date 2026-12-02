import React, { useMemo } from "react";
import {
  Activity,
  AlertOctagon,
  AlertTriangle,
  CheckCircle2,
  Plus,
  ArrowRight,
  Code2,
  Bug,
  Terminal,
  BarChart3,
} from "lucide-react";
import { CodeSample, NavSection, ScanRecord, SeverityLevel } from "../../types";
import { StatCard } from "../ui/StatCard";
import { SeverityBadge } from "../ui/SeverityBadge";
import { EmptyState } from "../ui/EmptyState";
import { SAMPLE_CODES } from "../../data/samples";

interface DashboardViewProps {
  scanHistory: ScanRecord[];
  onStartNewAnalysis: () => void;
  onSelectSample: (sample: CodeSample) => void;
  onOpenScan: (scan: ScanRecord) => void;
  onNavigate: (section: NavSection) => void;
  userName: string;
}

function getHighestSeverity(record: ScanRecord): SeverityLevel | "clean" {
  const open = record.issues.filter((i) => !i.resolved);
  if (open.some((i) => i.severity === "critical")) return "critical";
  if (open.some((i) => i.severity === "high")) return "high";
  if (open.some((i) => i.severity === "warning")) return "warning";
  if (open.some((i) => i.severity === "info")) return "info";
  return "clean";
}

function formatRelativeTime(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return new Date(iso).toLocaleDateString();
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  scanHistory,
  onStartNewAnalysis,
  onSelectSample,
  onOpenScan,
  onNavigate,
  userName,
}) => {
  const stats = useMemo(() => {
    let errors = 0;
    let warnings = 0;
    let resolved = 0;

    for (const scan of scanHistory) {
      resolved += scan.resolvedCount || 0;
      for (const issue of scan.issues) {
        if (issue.severity === "critical" || issue.severity === "high") {
          errors += 1;
        } else {
          warnings += 1;
        }
      }
    }

    return {
      totalScans: scanHistory.length,
      errorsDetected: errors,
      warningsDetected: warnings,
      resolvedIssues: resolved,
    };
  }, [scanHistory]);

  // Real activity visualization data from the last 8 scans
  const activitySeries = useMemo(() => {
    const recent = [...scanHistory].slice(0, 8).reverse();
    const maxIssues = Math.max(
      1,
      ...recent.map((s) => Math.max(s.issues.length, 1))
    );
    return recent.map((scan) => {
      const errorCount = scan.issues.filter(
        (i) => i.severity === "critical" || i.severity === "high"
      ).length;
      const warnCount = scan.issues.length - errorCount;
      return {
        id: scan.id,
        label: scan.fileName,
        total: scan.issues.length,
        errors: errorCount,
        warnings: warnCount,
        heightPct: Math.max(12, Math.round((scan.issues.length / maxIssues) * 100)),
        errorPct:
          scan.issues.length > 0
            ? Math.round((errorCount / scan.issues.length) * 100)
            : 0,
      };
    });
  }, [scanHistory]);

  const recentScans = scanHistory.slice(0, 5);

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="bg-[#111827] border border-slate-800/90 rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1 max-w-2xl">
          <h1 className="text-xl sm:text-2xl font-semibold text-slate-50 tracking-tight">
            Welcome back, {userName}
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
            Inspect source code with deterministic static checks and Gemini-powered
            debugging, line-by-line explanations, and stack trace translation.
          </p>
        </div>

        <button
          type="button"
          onClick={onStartNewAnalysis}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-xs sm:text-sm font-semibold bg-gradient-to-r from-blue-600 to-violet-600 hover:from-blue-500 hover:to-violet-500 text-white transition-all cursor-pointer whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Start New Analysis</span>
        </button>
      </div>

      {/* 4 KPI Statistic Cards connected to real application data */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          label="Total Scans"
          value={stats.totalScans}
          subtitle={
            stats.totalScans === 0
              ? "No scans recorded yet"
              : "Persisted across workspace sessions"
          }
          icon={Activity}
          tone="blue"
        />
        <StatCard
          label="Total Errors Detected"
          value={stats.errorsDetected}
          subtitle="Critical & high-severity findings"
          icon={AlertOctagon}
          tone="red"
        />
        <StatCard
          label="Warnings Detected"
          value={stats.warningsDetected}
          subtitle="Warnings & code suggestions"
          icon={AlertTriangle}
          tone="amber"
        />
        <StatCard
          label="Successfully Resolved"
          value={stats.resolvedIssues}
          subtitle="Applied fixes & resolved issues"
          icon={CheckCircle2}
          tone="emerald"
        />
      </div>

      {/* Main Content Split: Activity Visualization & Recent History */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Activity Visualization */}
        <div className="lg:col-span-5 bg-[#111827] border border-slate-800/90 rounded-xl p-5 flex flex-col">
          <div className="flex items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="text-sm font-semibold text-slate-100">
                Analysis Activity
              </h2>
              <p className="text-xs text-slate-400">
                Issues detected across recent scans
              </p>
            </div>
            <BarChart3 className="w-4 h-4 text-blue-400 shrink-0" />
          </div>

          {activitySeries.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center py-10 px-4 border border-dashed border-slate-800 rounded-lg bg-[#0B0F17]/50">
              <BarChart3 className="w-6 h-6 text-slate-500 mb-2" />
              <p className="text-xs font-medium text-slate-300">
                No scan activity yet
              </p>
              <p className="text-xs text-slate-500 mt-1 max-w-xs">
                Run an analysis or load a sample template below to populate real
                activity metrics.
              </p>
            </div>
          ) : (
            <div className="flex-1 flex flex-col justify-between gap-4">
              <div className="flex items-end gap-3 h-48 pt-4 px-2 border-b border-slate-800/80">
                {activitySeries.map((bar) => (
                  <div
                    key={bar.id}
                    className="flex-1 flex flex-col items-center justify-end h-full gap-1.5 min-w-0"
                  >
                    <span className="text-[11px] font-mono tabular-nums text-slate-400">
                      {bar.total}
                    </span>
                    <div
                      className="w-full max-w-[34px] rounded-t-md bg-blue-500/80 overflow-hidden flex flex-col justify-end transition-all"
                      style={{ height: `${bar.heightPct}%` }}
                      title={`${bar.label}: ${bar.errors} errors, ${bar.warnings} warnings`}
                    >
                      {bar.errors > 0 && (
                        <div
                          className="w-full bg-red-500/85"
                          style={{ height: `${bar.errorPct}%` }}
                        />
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-between text-[11px] text-slate-400">
                <div className="flex items-center gap-4">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-sm bg-red-500/85 inline-block" />
                    Errors
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-sm bg-blue-500/80 inline-block" />
                    Warnings & Info
                  </span>
                </div>
                <span className="font-mono tabular-nums">
                  Last {activitySeries.length} scans
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Recent Analysis History */}
        <div className="lg:col-span-7 bg-[#111827] border border-slate-800/90 rounded-xl overflow-hidden flex flex-col">
          <div className="px-5 py-4 border-b border-slate-800/90 flex items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-semibold text-slate-100">
                Recent Analysis History
              </h2>
              <p className="text-xs text-slate-400">
                Click any scan to reopen it in the workspace
              </p>
            </div>
            {scanHistory.length > 0 && (
              <button
                type="button"
                onClick={() => onNavigate("history")}
                className="text-xs font-medium text-blue-400 hover:text-blue-300 inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
              >
                <span>View all</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {recentScans.length === 0 ? (
            <div className="p-6 flex-1 flex items-center justify-center">
              <EmptyState
                icon={Code2}
                title="No Scan History Recorded"
                description="Your completed bug scans, code explanations, and stack trace translations will appear here."
                actionLabel="Start First Scan"
                onAction={onStartNewAnalysis}
              />
            </div>
          ) : (
            <div className="overflow-x-auto flex-1">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-800/80 text-[11px] font-medium text-slate-500 bg-[#0E1420]">
                    <th className="py-2.5 px-4">File / Target</th>
                    <th className="py-2.5 px-4">Mode</th>
                    <th className="py-2.5 px-4">Status</th>
                    <th className="py-2.5 px-4 text-right">Issues</th>
                    <th className="py-2.5 px-4 text-right">When</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70 text-xs">
                  {recentScans.map((scan) => (
                    <tr
                      key={scan.id}
                      onClick={() => onOpenScan(scan)}
                      className="hover:bg-slate-800/40 transition-colors cursor-pointer h-11"
                    >
                      <td className="py-2 px-4 font-mono text-slate-200 truncate max-w-[180px]">
                        {scan.fileName}
                      </td>
                      <td className="py-2 px-4 text-slate-400 capitalize">
                        {scan.mode} · {scan.language}
                      </td>
                      <td className="py-2 px-4">
                        <SeverityBadge
                          severity={getHighestSeverity(scan)}
                          compact
                        />
                      </td>
                      <td className="py-2 px-4 text-right font-mono tabular-nums text-slate-300">
                        {scan.issues.length}
                      </td>
                      <td className="py-2 px-4 text-right text-slate-500 whitespace-nowrap tabular-nums">
                        {formatRelativeTime(scan.timestamp)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Starter Code Templates */}
      <div className="bg-[#111827] border border-slate-800/90 rounded-xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-slate-100">
              Starter Code Templates & Stack Traces
            </h2>
            <p className="text-xs text-slate-400">
              Load a pre-configured snippet directly into the Code Analysis
              workspace
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
          {SAMPLE_CODES.map((sample) => {
            const Icon =
              sample.category === "debugger"
                ? Bug
                : sample.category === "terminal"
                ? Terminal
                : Code2;
            return (
              <button
                key={sample.id}
                type="button"
                onClick={() => onSelectSample(sample)}
                className="text-left bg-[#0B0F17] hover:bg-slate-800/50 border border-slate-800/90 hover:border-slate-700 rounded-lg p-4 transition-colors cursor-pointer flex flex-col justify-between gap-3 group"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-[11px] text-slate-400">
                    <span className="inline-flex items-center gap-1.5 font-medium text-slate-300 capitalize">
                      <Icon className="w-3.5 h-3.5 text-blue-400" />
                      {sample.category}
                    </span>
                    <span className="font-mono uppercase text-slate-400">
                      {sample.language}
                    </span>
                  </div>
                  <div className="text-xs sm:text-sm font-semibold text-slate-100 group-hover:text-blue-300 transition-colors">
                    {sample.title}
                  </div>
                  <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                    {sample.description}
                  </p>
                </div>

                <div className="flex items-center justify-between text-xs font-medium text-blue-400">
                  <span>Open in Workspace</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
