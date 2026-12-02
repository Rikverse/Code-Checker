import {
  AnalysisIssue,
  DateRangeFilter,
  GranularityFilter,
  LanguageType,
  ScanRecord,
} from "../types";

export interface MetricDelta {
  pctChange: number;
  direction: "up" | "down" | "flat";
  comparisonText: string;
}

export interface DashboardMetrics {
  totalScans: number;
  errorsDetected: number;
  warningsCount: number;
  successfulAnalyses: number;
  qualityScore: number | null;
  avgDurationSec: number | null;
  deltas: {
    scans: MetricDelta | null;
    errors: MetricDelta | null;
    warnings: MetricDelta | null;
    successful: MetricDelta | null;
    quality: MetricDelta | null;
    duration: MetricDelta | null;
  };
}

export interface ActivityTrendPoint {
  bucketKey: string;
  label: string;
  scans: number;
  errors: number;
  warnings: number;
  critical: number;
  high: number;
  medium: number;
  low: number;
  qualityScore: number;
  baselineQuality: number;
  avgDurationSec: number;
  historicalDurationSec: number;
}

export interface SeverityDistributionSlice {
  key: "critical" | "high" | "warning" | "info";
  name: string;
  value: number;
  pct: number;
  color: string;
}

export interface LanguageBarPoint {
  language: string;
  scans: number;
  issues: number;
  color: string;
}

export function computeScanQualityScore(scan: ScanRecord): number {
  const unresolved = scan.issues.filter((i) => !i.resolved);
  let penalty = 0;
  for (const issue of unresolved) {
    if (issue.severity === "critical") penalty += 22;
    else if (issue.severity === "high") penalty += 12;
    else if (issue.severity === "warning") penalty += 5;
    else penalty += 2;
  }
  return Math.max(12, Math.min(100, 100 - penalty));
}

export function filterScansByRange(
  scans: ScanRecord[],
  range: DateRangeFilter
): ScanRecord[] {
  if (range === "all") return scans;
  const now = Date.now();
  const days = range === "7d" ? 7 : 30;
  const cutoff = now - days * 24 * 60 * 60 * 1000;
  return scans.filter((s) => new Date(s.timestamp).getTime() >= cutoff);
}

function calcDelta(
  current: number,
  previous: number,
  label: string
): MetricDelta | null {
  if (previous <= 0 && current <= 0) return null;
  if (previous === 0) {
    return {
      pctChange: 100,
      direction: "up",
      comparisonText: label,
    };
  }
  const pct = Math.round(((current - previous) / previous) * 100);
  return {
    pctChange: pct,
    direction: pct > 0 ? "up" : pct < 0 ? "down" : "flat",
    comparisonText: label,
  };
}

function aggregateBucketStats(scans: ScanRecord[]) {
  let errorsDetected = 0;
  let warningsCount = 0;
  let successfulAnalyses = 0;
  let qualitySum = 0;
  let durationSum = 0;
  let durationCount = 0;

  for (const scan of scans) {
    let scanErrors = 0;
    for (const issue of scan.issues) {
      if (issue.severity === "critical" || issue.severity === "high") {
        errorsDetected += 1;
        scanErrors += 1;
      } else if (issue.severity === "warning") {
        warningsCount += 1;
      }
    }

    if (
      (scan.mode === "debugger" && scanErrors === 0) ||
      scan.mode === "explainer" ||
      (scan.mode === "terminal" && Boolean(scan.terminalResult))
    ) {
      successfulAnalyses += 1;
    }

    qualitySum += computeScanQualityScore(scan);

    if (typeof scan.durationMs === "number" && scan.durationMs > 0) {
      durationSum += scan.durationMs;
      durationCount += 1;
    }
  }

  return {
    totalScans: scans.length,
    errorsDetected,
    warningsCount,
    successfulAnalyses,
    qualityScore:
      scans.length > 0 ? Math.round(qualitySum / scans.length) : null,
    avgDurationSec:
      durationCount > 0
        ? Number((durationSum / durationCount / 1000).toFixed(2))
        : null,
  };
}

export function computeDashboardMetrics(
  allScans: ScanRecord[],
  range: DateRangeFilter
): DashboardMetrics {
  const filtered = filterScansByRange(allScans, range);
  const current = aggregateBucketStats(filtered);

  // Only compute historical percentage change when real prior-period data exists
  let deltas: DashboardMetrics["deltas"] = {
    scans: null,
    errors: null,
    warnings: null,
    successful: null,
    quality: null,
    duration: null,
  };

  if (filtered.length >= 2) {
    let currentWindow: ScanRecord[] = [];
    let priorWindow: ScanRecord[] = [];
    let comparisonLabel = "vs prior period";

    if (range === "7d" || range === "30d") {
      const days = range === "7d" ? 7 : 30;
      const now = Date.now();
      const currentStart = now - days * 86400000;
      const priorStart = now - days * 2 * 86400000;
      currentWindow = filtered;
      priorWindow = allScans.filter((s) => {
        const ts = new Date(s.timestamp).getTime();
        return ts >= priorStart && ts < currentStart;
      });
      comparisonLabel = `vs prev ${days}d`;
    } else {
      // Split chronological history into older half vs recent half when >= 4 scans exist
      const sorted = [...filtered].sort(
        (a, b) =>
          new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
      );
      if (sorted.length >= 4) {
        const mid = Math.floor(sorted.length / 2);
        priorWindow = sorted.slice(0, mid);
        currentWindow = sorted.slice(mid);
        comparisonLabel = "vs earlier half";
      }
    }

    if (priorWindow.length > 0 && currentWindow.length > 0) {
      const curStats = aggregateBucketStats(currentWindow);
      const prevStats = aggregateBucketStats(priorWindow);
      deltas = {
        scans: calcDelta(
          curStats.totalScans,
          prevStats.totalScans,
          comparisonLabel
        ),
        errors: calcDelta(
          curStats.errorsDetected,
          prevStats.errorsDetected,
          comparisonLabel
        ),
        warnings: calcDelta(
          curStats.warningsCount,
          prevStats.warningsCount,
          comparisonLabel
        ),
        successful: calcDelta(
          curStats.successfulAnalyses,
          prevStats.successfulAnalyses,
          comparisonLabel
        ),
        quality:
          curStats.qualityScore !== null && prevStats.qualityScore !== null
            ? calcDelta(
                curStats.qualityScore,
                prevStats.qualityScore,
                comparisonLabel
              )
            : null,
        duration:
          curStats.avgDurationSec !== null && prevStats.avgDurationSec !== null
            ? calcDelta(
                curStats.avgDurationSec,
                prevStats.avgDurationSec,
                comparisonLabel
              )
            : null,
      };
    }
  }

  return {
    ...current,
    deltas,
  };
}

function getWeekStart(date: Date): Date {
  const d = new Date(date);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  d.setDate(diff);
  d.setHours(0, 0, 0, 0);
  return d;
}

export function buildActivityAndTrendSeries(
  allScans: ScanRecord[],
  range: DateRangeFilter,
  granularity: GranularityFilter
): ActivityTrendPoint[] {
  const scans = filterScansByRange(allScans, range);
  if (scans.length === 0) return [];

  const buckets = new Map<
    string,
    { label: string; sortTs: number; scans: ScanRecord[] }
  >();

  for (const scan of scans) {
    const dt = new Date(scan.timestamp);
    let bucketDate: Date;
    let label: string;

    if (granularity === "weekly") {
      bucketDate = getWeekStart(dt);
      label = `Wk ${bucketDate.toLocaleDateString(undefined, {
        month: "short",
        day: "numeric",
      })}`;
    } else {
      bucketDate = new Date(dt);
      bucketDate.setHours(0, 0, 0, 0);
      label = bucketDate.toLocaleDateString(undefined, {
        month: "short",
        day: "numeric",
      });
    }

    const key = bucketDate.toISOString().slice(0, 10);
    const existing = buckets.get(key);
    if (existing) {
      existing.scans.push(scan);
    } else {
      buckets.set(key, {
        label,
        sortTs: bucketDate.getTime(),
        scans: [scan],
      });
    }
  }

  const ordered = Array.from(buckets.entries())
    .sort((a, b) => a[1].sortTs - b[1].sortTs)
    .map(([key, b]) => {
      let critical = 0;
      let high = 0;
      let medium = 0;
      let low = 0;
      let qualitySum = 0;
      let durationSum = 0;
      let durationCount = 0;

      for (const s of b.scans) {
        qualitySum += computeScanQualityScore(s);
        if (typeof s.durationMs === "number" && s.durationMs > 0) {
          durationSum += s.durationMs / 1000;
          durationCount += 1;
        }
        for (const issue of s.issues) {
          if (issue.severity === "critical") critical += 1;
          else if (issue.severity === "high") high += 1;
          else if (issue.severity === "warning") medium += 1;
          else low += 1;
        }
      }

      const avgQ = Math.round(qualitySum / b.scans.length);
      const avgDur =
        durationCount > 0
          ? Number((durationSum / durationCount).toFixed(2))
          : 0;

      return {
        bucketKey: key,
        label: b.label,
        scans: b.scans.length,
        errors: critical + high,
        warnings: medium,
        critical,
        high,
        medium,
        low,
        qualityScore: avgQ,
        baselineQuality: avgQ,
        avgDurationSec: avgDur,
        historicalDurationSec: avgDur,
      };
    });

  // Compute cumulative moving averages for historical comparison lines
  let qRunning = 0;
  let dRunning = 0;
  let dCount = 0;

  return ordered.map((pt, idx) => {
    qRunning += pt.qualityScore;
    if (pt.avgDurationSec > 0) {
      dRunning += pt.avgDurationSec;
      dCount += 1;
    }
    return {
      ...pt,
      baselineQuality: Math.round(qRunning / (idx + 1)),
      historicalDurationSec:
        dCount > 0 ? Number((dRunning / dCount).toFixed(2)) : 0,
    };
  });
}

export function buildSeverityDistribution(
  allScans: ScanRecord[],
  range: DateRangeFilter
): SeverityDistributionSlice[] {
  const scans = filterScansByRange(allScans, range);
  const counts = { critical: 0, high: 0, warning: 0, info: 0 };

  for (const scan of scans) {
    for (const issue of scan.issues) {
      counts[issue.severity] += 1;
    }
  }

  const total =
    counts.critical + counts.high + counts.warning + counts.info;
  if (total === 0) return [];

  const rows: {
    key: "critical" | "high" | "warning" | "info";
    name: string;
    color: string;
  }[] = [
    { key: "critical", name: "Critical", color: "#F06464" },
    { key: "high", name: "High", color: "#FB923C" },
    { key: "warning", name: "Warnings", color: "#F5A742" },
    { key: "info", name: "Suggestions", color: "#35C8F4" },
  ];

  return rows
    .map((r) => ({
      key: r.key,
      name: r.name,
      value: counts[r.key],
      pct: Math.round((counts[r.key] / total) * 100),
      color: r.color,
    }))
    .filter((s) => s.value > 0);
}

const CORE_LANGS: { key: LanguageType; label: string; color: string }[] = [
  { key: "python", label: "Python", color: "#35C8F4" },
  { key: "javascript", label: "JavaScript", color: "#F5A742" },
  { key: "typescript", label: "TypeScript", color: "#9875F5" },
  { key: "java", label: "Java", color: "#F06464" },
  { key: "cpp", label: "C++", color: "#35D399" },
];

export function buildLanguageDistribution(
  allScans: ScanRecord[],
  range: DateRangeFilter
): LanguageBarPoint[] {
  const scans = filterScansByRange(allScans, range);
  if (scans.length === 0) return [];

  const counts = new Map<string, { scans: number; issues: number }>();
  for (const scan of scans) {
    const prev = counts.get(scan.language) || { scans: 0, issues: 0 };
    counts.set(scan.language, {
      scans: prev.scans + 1,
      issues: prev.issues + scan.issues.length,
    });
  }

  const result: LanguageBarPoint[] = CORE_LANGS.map((item) => {
    const found = counts.get(item.key) || { scans: 0, issues: 0 };
    return {
      language: item.label,
      scans: found.scans,
      issues: found.issues,
      color: item.color,
    };
  });

  // Roll up other supported languages (go, rust, sql, html, css)
  let otherScans = 0;
  let otherIssues = 0;
  const coreKeys = new Set<string>(CORE_LANGS.map((c) => c.key));
  for (const [lang, data] of counts.entries()) {
    if (!coreKeys.has(lang)) {
      otherScans += data.scans;
      otherIssues += data.issues;
    }
  }
  result.push({
    language: "Other",
    scans: otherScans,
    issues: otherIssues,
    color: "#64748B",
  });

  return result.filter((r) => r.scans > 0 || result.some((x) => x.scans > 0));
}

// Development-only clearly labeled sample preview dataset when no real scans exist yet
function makeIssue(
  id: string,
  severity: AnalysisIssue["severity"],
  category: string,
  title: string,
  fileName: string,
  line: number
): AnalysisIssue {
  return {
    id,
    severity,
    source: "static",
    category,
    title,
    fileName,
    line,
    explanation: "Sample preview diagnostic entry.",
    resolved: false,
  };
}

export function getDevelopmentDemoScans(): ScanRecord[] {
  const now = Date.now();
  const day = 86400000;

  return [
    {
      id: "demo-1",
      timestamp: new Date(now - 18 * day).toISOString(),
      mode: "debugger",
      language: "python",
      fileName: "auth_service.py",
      lineCount: 64,
      code: "def verify_token(token):\n    return token == 'secret'",
      issues: [
        makeIssue("d1-1", "critical", "Security", "Hardcoded secret comparison", "auth_service.py", 2),
        makeIssue("d1-2", "high", "Null Safety", "Missing None guard on payload", "auth_service.py", 14),
        makeIssue("d1-3", "warning", "Style", "Unused import hashlib", "auth_service.py", 1),
      ],
      summary: "Sample preview scan — authentication module check",
      resolvedCount: 0,
      durationMs: 2420,
    },
    {
      id: "demo-2",
      timestamp: new Date(now - 14 * day).toISOString(),
      mode: "debugger",
      language: "javascript",
      fileName: "cart_reducer.js",
      lineCount: 48,
      code: "function total(items) { return items.reduce((a, b) => a + b.price); }",
      issues: [
        makeIssue("d2-1", "high", "Runtime Bug", "reduce() missing initial value 0", "cart_reducer.js", 1),
        makeIssue("d2-2", "warning", "Code Quality", "Missing empty array check", "cart_reducer.js", 1),
      ],
      summary: "Sample preview scan — reducer edge case check",
      resolvedCount: 0,
      durationMs: 1980,
    },
    {
      id: "demo-3",
      timestamp: new Date(now - 10 * day).toISOString(),
      mode: "debugger",
      language: "typescript",
      fileName: "api_client.ts",
      lineCount: 92,
      code: "export async function fetchUser(id: string) { return fetch(`/users/${id}`); }",
      issues: [
        makeIssue("d3-1", "warning", "Error Handling", "Unchecked fetch response.ok", "api_client.ts", 12),
        makeIssue("d3-2", "info", "Suggestion", "Add AbortController timeout signal", "api_client.ts", 10),
      ],
      summary: "Sample preview scan — API wrapper resilience",
      resolvedCount: 1,
      durationMs: 1740,
    },
    {
      id: "demo-4",
      timestamp: new Date(now - 6 * day).toISOString(),
      mode: "debugger",
      language: "java",
      fileName: "OrderProcessor.java",
      lineCount: 118,
      code: "public class OrderProcessor { }",
      issues: [
        makeIssue("d4-1", "critical", "Concurrency", "Unsynchronized shared cache write", "OrderProcessor.java", 44),
        makeIssue("d4-2", "info", "Suggestion", "Prefer Map.of() for immutable config", "OrderProcessor.java", 19),
      ],
      summary: "Sample preview scan — concurrency review",
      resolvedCount: 0,
      durationMs: 2150,
    },
    {
      id: "demo-5",
      timestamp: new Date(now - 4 * day).toISOString(),
      mode: "explainer",
      language: "cpp",
      fileName: "ring_buffer.cpp",
      lineCount: 74,
      code: "template<typename T> class RingBuffer { };",
      issues: [
        makeIssue("d5-1", "warning", "Memory", "Verify move constructor noexcept specifier", "ring_buffer.cpp", 28),
      ],
      summary: "Sample preview explanation — ring buffer walkthrough",
      resolvedCount: 0,
      durationMs: 1620,
    },
    {
      id: "demo-6",
      timestamp: new Date(now - 2 * day).toISOString(),
      mode: "debugger",
      language: "python",
      fileName: "etl_pipeline.py",
      lineCount: 105,
      code: "async def run_batch(rows): pass",
      issues: [
        makeIssue("d6-1", "info", "Suggestion", "Batch SQL inserts in chunks of 500", "etl_pipeline.py", 51),
      ],
      summary: "Sample preview scan — pipeline optimization",
      resolvedCount: 1,
      durationMs: 1410,
    },
    {
      id: "demo-7",
      timestamp: new Date(now - 1 * day).toISOString(),
      mode: "debugger",
      language: "typescript",
      fileName: "schema_validator.ts",
      lineCount: 54,
      code: "export const validate = (input: unknown) => Boolean(input);",
      issues: [],
      summary: "Sample preview scan — clean validation module",
      resolvedCount: 0,
      durationMs: 1290,
    },
    {
      id: "demo-8",
      timestamp: new Date(now - 4 * 3600000).toISOString(),
      mode: "debugger",
      language: "go",
      fileName: "worker_pool.go",
      lineCount: 83,
      code: "package worker",
      issues: [
        makeIssue("d8-1", "warning", "Concurrency", "Close done channel via defer", "worker_pool.go", 37),
      ],
      summary: "Sample preview scan — worker goroutine cleanup",
      resolvedCount: 0,
      durationMs: 1340,
    },
  ];
}
