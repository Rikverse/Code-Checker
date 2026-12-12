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
  Eye,
  EyeOff,
  FileWarning,
} from "lucide-react";
import {
  AnalysisIssue,
  CodeSample,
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

function getScoreMeta(score: number | null): {
  stroke: string;
  glow: string;
  badgeClass: string;
  label: string;
} {
  if (score === null) {
    return {
      stroke: "#35C8F4",
      glow: "rgba(53, 200, 244, 0.28)",
      badgeClass: "bg-[#35C8F4]/12 border-[#35C8F4]/35 text-[#35C8F4]",
      label: "Awaiting scans",
    };
  }
  if (score >= 80) {
    return {
      stroke: "#35D399",
      glow: "rgba(53, 211, 153, 0.35)",
      badgeClass: "bg-[#35D399]/12 border-[#35D399]/35 text-[#35D399]",
      label: "Healthy",
    };
  }
  if (score >= 55) {
    return {
      stroke: "#F5A742",
      glow: "rgba(245, 167, 66, 0.35)",
      badgeClass: "bg-[#F5A742]/12 border-[#F5A742]/35 text-[#F5A742]",
      label: "Needs attention",
    };
  }
  return {
    stroke: "#F06464",
    glow: "rgba(240, 100, 100, 0.35)",
    badgeClass: "bg-[#F06464]/12 border-[#F06464]/35 text-[#F06464]",
    label: "At risk",
  };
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
    () => computeDashboardMetrics(activeScans, "all"),
    [activeScans]
  );

  const trendSeries = useMemo(
    () => buildActivityAndTrendSeries(activeScans, "all", granularity),
    [activeScans, granularity]
  );

  const severitySlices = useMemo(
    () => buildSeverityDistribution(activeScans, "all"),
    [activeScans]
  );

  const languageBars = useMemo(
    () => buildLanguageDistribution(activeScans, "all"),
    [activeScans]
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

  const scoreMeta = getScoreMeta(metrics.qualityScore);
  const ringRadius = 46;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringProgress =
    metrics.qualityScore !== null ? Math.max(4, metrics.qualityScore) / 100 : 0.12;
  const ringOffset = ringCircumference * (1 - ringProgress);

  return (
    <div className="space-y-6">
      {/* Neon-Noir Developer Cockpit Hero */}
      <section className="panel-surface rounded-2xl p-6 sm:p-8 overflow-hidden animate-fade-up">
        {/* Decorative Blurred Orbs */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -left-16 w-72 h-72 rounded-full bg-[#35C8F4]/18 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 right-12 w-72 h-72 rounded-full bg-[#9875F5]/18 blur-3xl"
        />

        {/* Faint Ambient Code Snippet */}
        <pre
          aria-hidden="true"
          className="pointer-events-none select-none hidden xl:block absolute right-72 top-5 font-mono text-[11px] leading-5 text-[#94A3B8]/[0.12]"
        >
          {`const ast = parseModule(source);\nconst issues = inspect(ast, { ai: true });\nreturn scoreQuality(issues);`}
        </pre>

        <div className="relative flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="space-y-4 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#35C8F4]/10 border border-[#35C8F4]/30 text-[11px] font-mono text-[#35C8F4]">
              <span
                aria-hidden="true"
                className="w-2 h-2 rounded-full bg-[#35D399] animate-pulse-dot"
              />
              <span>
                {isUsingDemoData
                  ? "Preview Telemetry Active"
                  : activeScans.length > 0
                  ? `${activeScans.length} Scan${activeScans.length === 1 ? "" : "s"} Indexed`
                  : "Static + Gemini Engine Online"}
              </span>
            </div>

            <h1 className="font-display text-3xl sm:text-4xl lg:text-[42px] font-bold text-[var(--text-primary)] tracking-tight leading-[1.1] text-balance">
              Inspect every line.
              <span className="block text-gradient mt-0.5">
                Ship resilient software.
              </span>
            </h1>

            <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed max-w-xl">
              Real-time static security checks paired with Gemini root-cause
              diagnostics, line-by-line explanations, and stack trace translation.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={onStartNewAnalysis}
                className="btn-brand inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm cursor-pointer whitespace-nowrap"
              >
                <Plus className="w-4 h-4" />
                <span>Analyze New Code</span>
              </button>

              <button
                type="button"
                onClick={() => onNavigate("reports")}
                className="btn-ghost inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-medium cursor-pointer whitespace-nowrap"
              >
                <FileWarning className="w-4 h-4 text-[#9875F5]" />
                <span>View Error Reports</span>
              </button>
            </div>
          </div>

          {/* Data-Driven Animated Quality-Score Ring */}
          <div className="relative flex flex-col sm:flex-row lg:flex-col xl:flex-row items-center gap-5 bg-[#090F1D]/80 border border-[var(--border-hairline)] rounded-2xl p-5 shrink-0 shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]">
            <div className="relative w-28 h-28 flex items-center justify-center shrink-0">
              <svg
                viewBox="0 0 112 112"
                className="w-28 h-28 -rotate-90"
                aria-label={`Code Quality Score ${
                  metrics.qualityScore !== null
                    ? `${metrics.qualityScore} out of 100`
                    : "not yet measured"
                }`}
              >
                <circle
                  cx="56"
                  cy="56"
                  r={ringRadius}
                  fill="none"
                  stroke="rgba(148, 163, 184, 0.14)"
                  strokeWidth="8"
                />
                <circle
                  cx="56"
                  cy="56"
                  r={ringRadius}
                  fill="none"
                  stroke={scoreMeta.stroke}
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray={ringCircumference}
                  strokeDashoffset={ringOffset}
                  className="animate-ring-draw"
                  style={
                    {
                      "--ring-circumference": `${ringCircumference}`,
                      "--ring-offset": `${ringOffset}`,
                      filter: `drop-shadow(0 0 8px ${scoreMeta.glow})`,
                    } as React.CSSProperties
                  }
                />
              </svg>

              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="font-display text-2xl font-bold text-[var(--text-primary)] tabular-nums leading-none">
                  {metrics.qualityScore !== null ? metrics.qualityScore : "--"}
                </span>
                <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-secondary)] mt-1">
                  / 100
                </span>
              </div>
            </div>

            <div className="space-y-3 min-w-[165px]">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-[var(--text-secondary)]">
                  Health Index
                </span>
                <span
                  className={`px-2 py-0.5 rounded-full border font-mono text-[10px] font-medium whitespace-nowrap ${scoreMeta.badgeClass}`}
                >
                  {scoreMeta.label}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2.5 pt-2 border-t border-[var(--border-hairline)]">
                <div>
                  <div className="font-mono text-[10px] text-[var(--text-muted)]">
                    Scans
                  </div>
                  <div className="font-display text-base font-bold text-[var(--text-primary)] tabular-nums">
                    {metrics.totalScans}
                  </div>
                </div>
                <div>
                  <div className="font-mono text-[10px] text-[var(--text-muted)]">
                    Crit+High
                  </div>
                  <div className="font-display text-base font-bold text-[#F06464] tabular-nums">
                    {metrics.errorsDetected}
                  </div>
                </div>
                <div>
                  <div className="font-mono text-[10px] text-[var(--text-muted)]">
                    Avg Time
                  </div>
                  <div className="font-display text-base font-bold text-[#35C8F4] tabular-nums">
                    {metrics.avgDurationSec !== null
                      ? `${metrics.avgDurationSec}s`
                      : "--"}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Development-Only Sample Preview Banner */}
      {isDevEnv && scanHistory.length === 0 && (
        <div className="panel-surface rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2.5 text-[var(--text-primary)]">
            <span className="font-mono text-[10px] uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#9875F5]/15 text-[#C4B0FF] border border-[#9875F5]/35 font-semibold">
              Dev Preview
            </span>
            <span className="text-[var(--text-secondary)]">
              {isUsingDemoData
                ? "Showing clearly identified sample telemetry until you run your first real scan."
                : "Sample preview hidden. Showing true empty production telemetry."}
            </span>
          </div>

          <button
            type="button"
            onClick={() => setShowDevDemo((v) => !v)}
            className="btn-ghost inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium cursor-pointer whitespace-nowrap"
          >
            {isUsingDemoData ? (
              <>
                <EyeOff className="w-3.5 h-3.5 text-[var(--text-secondary)]" />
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
              ? "No scans recorded yet"
              : isUsingDemoData
              ? "Sample preview scans"
              : "Recorded across workspace"
          }
          icon={Activity}
          tone="cyan"
          delta={metrics.deltas.scans}
          staggerIndex={1}
        />

        <StatCard
          label="Errors Detected"
          value={metrics.errorsDetected}
          subtitle="Critical & high-severity issues"
          icon={AlertOctagon}
          tone="red"
          delta={metrics.deltas.errors}
          invertDeltaColor
          staggerIndex={2}
        />

        <StatCard
          label="Warnings"
          value={metrics.warningsCount}
          subtitle="Non-fatal quality warnings"
          icon={AlertTriangle}
          tone="orange"
          delta={metrics.deltas.warnings}
          invertDeltaColor
          staggerIndex={3}
        />

        <StatCard
          label="Successful Analyses"
          value={metrics.successfulAnalyses}
          subtitle="Clean scans & completed runs"
          icon={CheckCircle2}
          tone="emerald"
          delta={metrics.deltas.successful}
          staggerIndex={4}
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
          staggerIndex={5}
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
          staggerIndex={6}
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
        <div className="lg:col-span-7 panel-surface rounded-2xl overflow-hidden flex flex-col">
          <div className="px-5 py-4 border-b border-[var(--border-hairline)] flex items-center justify-between gap-3">
            <div>
              <div className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#35C8F4]">
                Diagnostics Feed
              </div>
              <h2 className="font-display text-base sm:text-lg font-semibold text-[var(--text-primary)] mt-0.5">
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
            <div className="divide-y divide-[var(--border-hairline)]">
              {latestIssues.map(({ issue, scan, isDemo }) => (
                <button
                  key={`${scan.id}-${issue.id}`}
                  type="button"
                  onClick={() =>
                    isDemo ? onStartNewAnalysis() : onOpenScan(scan)
                  }
                  className="w-full text-left px-5 py-3.5 hover:bg-white/[0.03] transition-colors cursor-pointer flex items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <SeverityBadge
                      severity={issue.resolved ? "clean" : issue.severity}
                      compact
                    />
                    <div className="min-w-0">
                      <div className="text-xs sm:text-sm font-semibold text-[var(--text-primary)] truncate">
                        {issue.title}
                      </div>
                      <div className="font-mono text-[11px] text-[var(--text-secondary)] truncate">
                        {issue.fileName}
                        {issue.line !== null ? ` · Line ${issue.line}` : ""}
                      </div>
                    </div>
                  </div>
                  <span className="font-mono text-[11px] text-[var(--text-secondary)] whitespace-nowrap shrink-0 tabular-nums">
                    {formatRelativeTime(scan.timestamp)}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Recent Projects */}
        <div className="lg:col-span-5 panel-surface rounded-2xl p-5 flex flex-col">
          <div className="flex items-center justify-between gap-2 mb-4">
            <div>
              <div className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#35C8F4]">
                Repository Files
              </div>
              <h2 className="font-display text-base sm:text-lg font-semibold text-[var(--text-primary)] mt-0.5">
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
            <div className="flex-1 flex flex-col items-center justify-center text-center py-8 px-4 border border-dashed border-[var(--border-hairline)] rounded-xl bg-[#070B14]/60">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#35C8F4]/15 to-[#9875F5]/15 border border-[#9875F5]/30 flex items-center justify-center text-[#C4B0FF] mb-3 animate-float">
                <FolderOpen className="w-4 h-4" />
              </div>
              <p className="font-display text-sm font-semibold text-[var(--text-primary)]">
                No saved projects yet
              </p>
              <p className="text-xs text-[var(--text-secondary)] mt-1 max-w-xs">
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
                  className="w-full text-left bg-[#0D1628]/75 hover:bg-[#162138] border border-[var(--border-hairline)] hover:border-[#35C8F4]/40 rounded-xl p-3.5 transition-all cursor-pointer flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="text-xs sm:text-sm font-semibold text-[var(--text-primary)] truncate">
                      {proj.name}
                    </div>
                    <div className="font-mono text-[11px] text-[var(--text-secondary)] truncate mt-0.5">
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
      <section className="panel-surface rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2 pb-3 border-b border-[var(--border-hairline)]">
          <div>
            <div className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#35C8F4]">
              Quick Start Library
            </div>
            <h2 className="font-display text-base sm:text-lg font-semibold text-[var(--text-primary)] mt-0.5">
              Starter Code & Stack Trace Samples
            </h2>
          </div>
          <span className="text-xs text-[var(--text-secondary)]">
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
            const tone =
              sample.category === "debugger"
                ? "cyan"
                : sample.category === "terminal"
                ? "emerald"
                : "purple";
            return (
              <button
                key={sample.id}
                type="button"
                data-tone={tone}
                onClick={() => onSelectSample(sample)}
                className="panel-lift text-left bg-[#0D1628]/75 hover:bg-[#162138] border border-[var(--border-hairline)] rounded-xl p-4 cursor-pointer flex flex-col justify-between gap-3 group"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-wider text-[var(--text-secondary)]">
                    <span className="inline-flex items-center gap-1.5 text-[#35C8F4] font-medium">
                      <Icon className="w-3.5 h-3.5" />
                      {sample.category}
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-white/[0.04] border border-[var(--border-hairline)]">
                      {sample.language}
                    </span>
                  </div>
                  <div className="font-display text-sm font-semibold text-[var(--text-primary)]">
                    {sample.title}
                  </div>
                  <p className="text-xs text-[var(--text-secondary)] line-clamp-2 leading-relaxed">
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
