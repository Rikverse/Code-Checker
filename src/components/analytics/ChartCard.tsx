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
    <div className="panel-surface rounded-xl p-5 flex flex-col h-full">
      <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
        <div className="min-w-0">
          <div className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#94A3B8]">
            {kicker}
          </div>
          <h2 className="font-display text-base sm:text-lg font-semibold text-[#F1F5FA] mt-0.5 truncate">
            {title}
          </h2>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {action}
          <div className="w-7 h-7 rounded-lg bg-[#172235] border border-[#243249] flex items-center justify-center text-[#94A3B8]">
            <Icon className="w-3.5 h-3.5" />
          </div>
        </div>
      </div>

      {isEmpty ? (
        <div className="flex-1 min-h-[240px] flex flex-col items-center justify-center text-center px-4 py-8 rounded-lg border border-dashed border-[#243249] bg-[#0C1220]/70">
          <Icon className="w-5 h-5 text-[#64748B] mb-2" />
          <p className="font-display text-sm font-semibold text-[#F1F5FA]">
            {emptyTitle}
          </p>
          <p className="text-xs text-[#94A3B8] mt-1 max-w-xs leading-relaxed">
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
    <div className="bg-[#0C1220] border border-[#243249] rounded-lg px-3 py-2.5 shadow-xl text-xs">
      {label && (
        <div className="font-mono text-[11px] font-semibold text-[#F1F5FA] pb-1.5 mb-1.5 border-b border-[#243249]">
          {label}
        </div>
      )}
      <div className="space-y-1">
        {payload.map((entry, idx) => (
          <div
            key={`${entry.name}-${idx}`}
            className="flex items-center justify-between gap-4"
          >
            <span className="flex items-center gap-1.5 text-[#94A3B8]">
              <span
                className="w-2 h-2 rounded-full shrink-0"
                style={{ backgroundColor: entry.color || "#35C8F4" }}
              />
              <span>{entry.name}</span>
            </span>
            <span className="font-mono tabular-nums font-semibold text-[#F1F5FA]">
              {entry.value}
              {valueSuffix}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};
