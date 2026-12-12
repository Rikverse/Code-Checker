import React from "react";
import { LucideIcon } from "lucide-react";

interface ChartCardProps {
  kicker: string;
  title: string;
  icon: LucideIcon;
  action?: React.ReactNode;
  isEmpty?: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
  children: React.ReactNode;
}

export const ChartCard: React.FC<ChartCardProps> = ({
  kicker,
  title,
  icon: Icon,
  action,
  isEmpty = false,
  emptyTitle = "No telemetry recorded",
  emptyDescription = "Run a code analysis scan to populate this visualization.",
  children,
}) => {
  return (
    <div className="panel-surface rounded-2xl p-5 sm:p-6 flex flex-col h-full">
      <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#35C8F4]/20 to-[#9875F5]/20 border border-[#35C8F4]/30 flex items-center justify-center text-[#35C8F4] shrink-0">
            <Icon className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="font-mono text-[10px] uppercase tracking-[0.12em] font-semibold text-[#35C8F4]">
              {kicker}
            </div>
            <h2 className="font-display text-base sm:text-lg font-semibold text-[var(--text-primary)] mt-0.5 truncate">
              {title}
            </h2>
          </div>
        </div>

        {action && <div className="flex items-center gap-2 shrink-0">{action}</div>}
      </div>

      {isEmpty ? (
        <div className="flex-1 min-h-[240px] flex flex-col items-center justify-center text-center px-4 py-8 rounded-xl border border-dashed border-[var(--border-hairline)] bg-[#070B14]/60">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#35C8F4]/15 to-[#9875F5]/15 border border-[#35C8F4]/25 flex items-center justify-center text-[#35C8F4] mb-3 animate-float">
            <Icon className="w-4 h-4" />
          </div>
          <p className="font-display text-sm font-semibold text-[var(--text-primary)]">
            {emptyTitle}
          </p>
          <p className="text-xs text-[var(--text-secondary)] mt-1 max-w-xs leading-relaxed">
            {emptyDescription}
          </p>
        </div>
      ) : (
        <div className="flex-1 flex flex-col justify-between">{children}</div>
      )}
    </div>
  );
};

interface TooltipEntry {
  name?: string;
  value?: number | string;
  color?: string;
  unit?: string;
}

interface DarkChartTooltipProps {
  active?: boolean;
  payload?: TooltipEntry[];
  label?: string;
  valueSuffix?: string;
}

export const DarkChartTooltip: React.FC<DarkChartTooltipProps> = ({
  active,
  payload,
  label,
  valueSuffix = "",
}) => {
  if (!active || !payload || payload.length === 0) return null;

  return (
    <div className="bg-[#090F1D]/88 backdrop-blur-xl border border-[var(--border-strong)] rounded-xl px-3.5 py-2.5 shadow-[0_18px_36px_-12px_rgba(2,6,18,0.9)] text-xs">
      {label && (
        <div className="font-mono text-[11px] font-semibold text-[var(--text-primary)] pb-1.5 mb-1.5 border-b border-[var(--border-hairline)]">
          {label}
        </div>
      )}
      <div className="space-y-1">
        {payload.map((entry, idx) => (
          <div
            key={`${entry.name}-${idx}`}
            className="flex items-center justify-between gap-4"
          >
            <span className="flex items-center gap-1.5 text-[var(--text-secondary)]">
              <span
                className="w-2 h-2 rounded-full shrink-0"
                style={{ backgroundColor: entry.color || "#35C8F4" }}
              />
              <span>{entry.name}</span>
            </span>
            <span className="font-mono tabular-nums font-semibold text-[var(--text-primary)]">
              {entry.value}
              {valueSuffix}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};
