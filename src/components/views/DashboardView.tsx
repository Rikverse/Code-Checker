import React, { useMemo, useState } from "react";
import {
  Activity,
  AlertOctagon,
  AlertTriangle,
  CheckCircle2,
  ShieldCheck,
  Timer,
  Plus,
  ArrowRight,
  Code2,
  Bug,
  Terminal,
  FolderOpen,
  Calendar,
  Eye,
  EyeOff,
} from "lucide-react";
import {
  AnalysisIssue,
  CodeSample,
  DateRangeFilter,
  GranularityFilter,
  NavSection,
  ProjectItem,
  ScanRecord,
} from "../../types";
import { StatCard } from "../ui/StatCard";
import { SeverityBadge } from "../ui/SeverityBadge";
import { EmptyState } from "../ui/EmptyState";
import { SAMPLE_CODES } from "../../data/samples";
import {
  buildActivityAndTrendSeries,
  buildLanguageDistribution,
  buildSeverityDistribution,
  computeDashboardMetrics,
  getDevelopmentDemoScans,
} from "../../utils/analytics";
import { ActivityAreaChart } from "../analytics/ActivityAreaChart";
import { ErrorDistributionDonutChart } from "../analytics/ErrorDistributionDonutChart";
import { LanguageBarChart } from "../analytics/LanguageBarChart";
import { QualityTrendLineChart } from "../analytics/QualityTrendLineChart";
import { SeverityStackedBarChart } from "../analytics/SeverityStackedBarChart";
import { PerformanceChart } from "../analytics/PerformanceChart";

interface DashboardViewProps {
  scanHistory: ScanRecord[];
  projects: ProjectItem[];
  onStartNewAnalysis: () => void;
  onSelectSample: (sample: CodeSample) => void;
  onOpenScan: (scan: ScanRecord) => void;
  onOpenProject: (project: ProjectItem) => void;
  onNavigate: (section: NavSection) => void;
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
  projects,
  onStartNewAnalysis,
  onSelectSample,
  onOpenScan,
  onOpenProject,
  onNavigate,
}) => {
  const [dateRange, setDateRange] = useState<DateRangeFilter>("30d");
  const [granularity, setGranularity] = useState<GranularityFilter>("daily");
  const isDevEnv = import.meta.env.DEV;
  const [showDevDemo, setShowDevDemo] = useState<boolean>(isDevEnv);

  const isUsingDemoData = isDevEnv && scanHistory.length === 0 && showDevDemo;

  const activeScans = useMemo(() => {
    if (scanHistory.length > 0) return scanHistory;
    if (isUsingDemoData) return getDevelopmentDemoScans();
    return [];
  }, [scanHistory, isUsingDemoData]);

  const metrics = useMemo(
    () => computeDashboardMetrics(activeScans, dateRange),
    [activeScans, dateRange]
  );

  const trendSeries = useMemo(
    () => buildActivityAndTrendSeries(activeScans, dateRange, granularity),
    [activeScans, dateRange, granularity]
  );

  const severitySlices = useMemo(
    () => buildSeverityDistribution(activeScans, dateRange),
    [activeScans, dateRange]
  );

  const languageBars = useMemo(
    () => buildLanguageDistribution(activeScans, dateRange),
    [activeScans, dateRange]
  );

  const latestIssues = useMemo(() => {
    const items: { issue: AnalysisIssue; scan: ScanRecord; isDemo: boolean }[] =
      [];
    for (const scan of activeScans) {
      for (const issue of scan.issues) {
        items.push({ issue, scan, isDemo: isUsingDemoData });
        if (items.length >= 5) return items;
      }
    }
    return items;
  }, [activeScans, isUsingDemoData]);

  return (
    <div className="space-y-6">
      {/* Developer Intelligence Header */}
      <section className="panel-surface rounded-xl p-6 sm:p-7 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#35C8F4]">
            Code-Checker · AI Developer Intelligence
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#F1F5FA] tracking-tight leading-tight">
            Developer Intelligence
          </h1>
          <p className="text-sm sm:text-base text-[#94A3B8] leading-relaxed">
            Monitor code quality. Detect issues. Build better software.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          {/* Date-Range Filter */}
          <div className="flex items-center gap-1 bg-[#0C1220] p-1 rounded-lg border border-[#243249]">
            <Calendar className="w-3.5 h-3.5 text-[#94A3B8] ml-2 mr-1" />
            {(
              [
                { id: "7d", label: "7D" },
                { id: "30d", label: "30D" },
                { id: "all", label: "All Time" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setDateRange(opt.id)}
                className={`px-2.5 py-1.5 rounded-md font-mono text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  dateRange === opt.id
                    ? "bg-[#172235] text-[#35C8F4]"
                    : "text-[#94A3B8] hover:text-[#F1F5FA]"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={onStartNewAnalysis}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg text-xs sm:text-sm font-semibold bg-[#35C8F4] hover:bg-[#5AD3F7] text-[#090E18] transition-colors cursor-pointer whitespace-nowrap glow-cyan-subtle"
          >
            <Plus className="w-4 h-4" />
            <span>Analyze New Code</span>
          </button>
        </div>
      </section>

      {/* Development-Only Sample Preview Banner */}
      {isDevEnv && scanHistory.length === 0 && (
        <div className="bg-[#172235]/80 border border-[#9875F5]/30 rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2.5 text-[#F1F5FA]">
            <span className="font-mono text-[10px] uppercase tracking-wider px-2 py-0.5 rounded bg-[#9875F5]/15 text-[#9875F5] border border-[#9875F5]/30 font-semibold">
              Dev Preview
            </span>
            <span className="text-[#94A3B8]">
              {isUsingDemoData
                ? "Showing clearly identified sample telemetry until you run your first real scan."
                : "Sample preview hidden. Showing true empty production telemetry."}
            </span>
          </div>

          <button
            type="button"
            onClick={() => setShowDevDemo((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-[#0C1220] hover:bg-[#111A2A] text-[#F1F5FA] border border-[#243249] transition-colors cursor-pointer whitespace-nowrap"
          >
            {isUsingDemoData ? (
              <>
                <EyeOff className="w-3.5 h-3.5 text-[#94A3B8]" />
                <span>Show Empty State</span>
              </>
            ) : (
              <>
                <Eye className="w-3.5 h-3.5 text-[#35C8F4]" />
                <span>Preview Sample Data</span>
              </>
            )}
          </button>
        </div>
      )}

      {/* 6 Advanced Statistics Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <StatCard
          label="Total Code Scans"
          value={metrics.totalScans}
          subtitle={
            metrics.totalScans === 0
              ? "No scans in range"
              : isUsingDemoData
              ? "Sample preview scans"
              : "Recorded across workspace"
          }
          icon={Activity}
          tone="cyan"
          delta={metrics.deltas.scans}
        />

        <StatCard
          label="Errors Detected"
          value={metrics.errorsDetected}
          subtitle="Critical & high-severity issues"
          icon={AlertOctagon}
          tone="red"
          delta={metrics.deltas.errors}
          invertDeltaColor
        />

        <StatCard
          label="Warnings"
          value={metrics.warningsCount}
          subtitle="Non-fatal quality warnings"
          icon={AlertTriangle}
          tone="orange"
          delta={metrics.deltas.warnings}
          invertDeltaColor
        />

        <StatCard
          label="Successful Analyses"
          value={metrics.successfulAnalyses}
          subtitle="Clean scans & completed runs"
          icon={CheckCircle2}
          tone="emerald"
          delta={metrics.deltas.successful}
        />

        <StatCard
          label="Code Quality Score"
          value={
            metrics.qualityScore !== null ? `${metrics.qualityScore}/100` : "--"
          }
          subtitle={
            metrics.qualityScore !== null
              ? "Weighted by open issue severity"
              : "Run a scan to calculate"
          }
          icon={ShieldCheck}
          tone="purple"
          delta={metrics.deltas.quality}
        />

        <StatCard
          label="Average Analysis Time"
          value={
            metrics.avgDurationSec !== null ? `${metrics.avgDurationSec}s` : "--"
          }
          subtitle={
            metrics.avgDurationSec !== null
              ? "Static + Gemini turnaround"
              : "Measured on next scan"
          }
          icon={Timer}
          tone="cyan"
          delta={metrics.deltas.duration}
          invertDeltaColor
        />
      </section>

      {/* Charts Row 1: Activity Area Chart & Error Distribution Donut */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-7">
          <ActivityAreaChart
            data={trendSeries}
            granularity={granularity}
            onGranularityChange={setGranularity}
          />
        </div>
        <div className="lg:col-span-5">
          <ErrorDistributionDonutChart data={severitySlices} />
        </div>
      </section>

      {/* Charts Row 2: Code Quality Trends Line Chart & Programming Languages Bar Chart */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-6">
          <QualityTrendLineChart data={trendSeries} />
        </div>
        <div className="lg:col-span-6">
          <LanguageBarChart data={languageBars} />
        </div>
      </section>

      {/* Charts Row 3: Error Severity Stacked Bar Chart & Analysis Performance Chart */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-6">
          <SeverityStackedBarChart data={trendSeries} />
        </div>
        <div className="lg:col-span-6">
          <PerformanceChart data={trendSeries} />
        </div>
      </section>

      {/* Diagnostics & Projects Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Latest Detected Issues */}
        <div className="lg:col-span-7 panel-surface rounded-xl overflow-hidden flex flex-col">
          <div className="px-5 py-4 border-b border-[#243249] flex items-center justify-between gap-3">
            <div>
              <div className="font-mono text-[10px] uppercase tracking-[0.1em] text-[#94A3B8]">
                Diagnostics Feed
              </div>
              <h2 className="font-display text-base sm:text-lg font-semibold text-[#F1F5FA] mt-0.5">
                Latest Detected Issues
              </h2>
            </div>
            {scanHistory.length > 0 && (
              <button
                type="button"
                onClick={() => onNavigate("history")}
                className="text-xs font-medium text-[#35C8F4] hover:underline inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
              >
                <span>Scan history</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {latestIssues.length === 0 ? (
            <div className="p-6 flex-1 flex items-center justify-center">
              <EmptyState
                icon={Code2}
                title={
                  activeScans.length === 0
                    ? "No Issues Recorded Yet"
                    : "All Recent Scans Passed Cleanly"
                }
                description={
                  activeScans.length === 0
                    ? "Detected errors, warnings, and suggestions from your scans will surface here."
                    : "Your recent scans reported zero open defects."
                }
                actionLabel="Analyze New Code"
                onAction={onStartNewAnalysis}
              />
            </div>
          ) : (
            <div className="divide-y divide-[#243249]">
              {latestIssues.map(({ issue, scan, isDemo }) => (
                <button
                  key={`${scan.id}-${issue.id}`}
                  type="button"
                  onClick={() =>
                    isDemo ? onStartNewAnalysis() : onOpenScan(scan)
                  }
                  className="w-full text-left px-5 py-3.5 hover:bg-[#172235]/60 transition-colors cursor-pointer flex items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <SeverityBadge
                      severity={issue.resolved ? "clean" : issue.severity}
                      compact
                    />
                    <div className="min-w-0">
                      <div className="text-xs sm:text-sm font-semibold text-[#F1F5FA] truncate">
                        {issue.title}
                      </div>
                      <div className="font-mono text-[11px] text-[#94A3B8] truncate">
                        {issue.fileName}
                        {issue.line !== null ? ` · Line ${issue.line}` : ""}
                      </div>
                    </div>
                  </div>
                  <span className="font-mono text-[11px] text-[#94A3B8] whitespace-nowrap shrink-0 tabular-nums">
                    {formatRelativeTime(scan.timestamp)}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Recent Projects */}
        <div className="lg:col-span-5 panel-surface rounded-xl p-5 flex flex-col">
          <div className="flex items-center justify-between gap-2 mb-4">
            <div>
              <div className="font-mono text-[10px] uppercase tracking-[0.1em] text-[#94A3B8]">
                Repository Files
              </div>
              <h2 className="font-display text-base sm:text-lg font-semibold text-[#F1F5FA] mt-0.5">
                Recent Projects
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate("projects")}
              className="text-xs font-medium text-[#35C8F4] hover:underline inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
            >
              <span>All projects</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {projects.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center py-8 px-4 border border-dashed border-[#243249] rounded-lg bg-[#0C1220]/70">
              <FolderOpen className="w-5 h-5 text-[#9875F5] mb-2" />
              <p className="font-display text-sm font-semibold text-[#F1F5FA]">
                No saved projects yet
              </p>
              <p className="text-xs text-[#94A3B8] mt-1 max-w-xs">
                Save any file from the Code Analyzer toolbar or create a project
                in Projects.
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {projects.slice(0, 4).map((proj) => (
                <button
                  key={proj.id}
                  type="button"
                  onClick={() => onOpenProject(proj)}
                  className="w-full text-left bg-[#172235]/65 hover:bg-[#172235] border border-[#243249] hover:border-[#35C8F4]/40 rounded-lg p-3.5 transition-colors cursor-pointer flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="text-xs sm:text-sm font-semibold text-[#F1F5FA] truncate">
                      {proj.name}
                    </div>
                    <div className="font-mono text-[11px] text-[#94A3B8] truncate mt-0.5">
                      {proj.fileName} · {proj.language.toUpperCase()}
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[#35C8F4] shrink-0" />
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Starter Sample Library */}
      <section className="panel-surface rounded-xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2 pb-3 border-b border-[#243249]">
          <div>
            <div className="font-mono text-[10px] uppercase tracking-[0.1em] text-[#94A3B8]">
              Quick Start Library
            </div>
            <h2 className="font-display text-base sm:text-lg font-semibold text-[#F1F5FA] mt-0.5">
              Starter Code & Stack Trace Samples
            </h2>
          </div>
          <span className="text-xs text-[#94A3B8]">
            Select any snippet to launch in the Code Analyzer
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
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
                className="text-left bg-[#172235]/60 hover:bg-[#172235] border border-[#243249] hover:border-[#35C8F4]/40 rounded-lg p-4 transition-colors cursor-pointer flex flex-col justify-between gap-3 group"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-wider text-[#94A3B8]">
                    <span className="inline-flex items-center gap-1.5 text-[#35C8F4] font-medium">
                      <Icon className="w-3.5 h-3.5" />
                      {sample.category}
                    </span>
                    <span>{sample.language}</span>
                  </div>
                  <div className="font-display text-sm font-semibold text-[#F1F5FA]">
                    {sample.title}
                  </div>
                  <p className="text-xs text-[#94A3B8] line-clamp-2 leading-relaxed">
                    {sample.description}
                  </p>
                </div>

                <div className="flex items-center justify-between text-xs font-medium text-[#35C8F4]">
                  <span>Open in Analyzer</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};
