import React from "react";
import { LucideIcon, TrendingUp, TrendingDown, Minus } from "lucide-react";
import { MetricDelta } from "../../utils/analytics";

interface StatCardProps {
  label: string;
  value: number | string;
  subtitle: string;
  icon: LucideIcon;
  tone?: "cyan" | "red" | "orange" | "emerald" | "purple";
  delta?: MetricDelta | null;
  invertDeltaColor?: boolean;
}

const ICON_TONES: Record<NonNullable<StatCardProps["tone"]>, string> = {
  cyan: "bg-[#35C8F4]/10 border-[#35C8F4]/25 text-[#35C8F4]",
  red: "bg-[#F06464]/10 border-[#F06464]/25 text-[#F06464]",
  orange: "bg-[#F5A742]/10 border-[#F5A742]/25 text-[#F5A742]",
  emerald: "bg-[#35D399]/10 border-[#35D399]/25 text-[#35D399]",
  purple: "bg-[#9875F5]/10 border-[#9875F5]/25 text-[#9875F5]",
};

export const StatCard: React.FC<StatCardProps> = ({
  label,
  value,
  subtitle,
  icon: Icon,
  tone = "cyan",
  delta = null,
  invertDeltaColor = false,
}) => {
  let deltaColor = "text-[#94A3B8]";
  let DeltaIcon = Minus;
  if (delta) {
    if (delta.direction === "up") {
      DeltaIcon = TrendingUp;
      deltaColor = invertDeltaColor ? "text-[#F06464]" : "text-[#35D399]";
    } else if (delta.direction === "down") {
      DeltaIcon = TrendingDown;
      deltaColor = invertDeltaColor ? "text-[#35D399]" : "text-[#F06464]";
    }
  }

  return (
    <div className="panel-surface rounded-xl p-5 flex flex-col justify-between gap-4 transition-colors hover:border-[#344868]">
      <div className="flex items-center justify-between gap-3">
        <span className="font-mono text-[11px] uppercase tracking-[0.08em] font-medium text-[#94A3B8] truncate">
          {label}
        </span>
        <div
          className={`w-8 h-8 rounded-lg border flex items-center justify-center shrink-0 ${ICON_TONES[tone]}`}
        >
          <Icon className="w-4 h-4" />
        </div>
      </div>

      <div className="space-y-1.5">
        <div className="flex items-baseline justify-between gap-2">
          <div className="font-display text-2xl sm:text-3xl font-bold text-[#F1F5FA] tracking-tight tabular-nums">
            {value}
          </div>

          {delta && (
            <span
              className={`inline-flex items-center gap-1 font-mono text-[11px] font-medium tabular-nums shrink-0 ${deltaColor}`}
              title={`${delta.pctChange > 0 ? "+" : ""}${delta.pctChange}% ${delta.comparisonText}`}
            >
              <DeltaIcon className="w-3 h-3" />
              <span>
                {delta.pctChange > 0 ? "+" : ""}
                {delta.pctChange}%
              </span>
            </span>
          )}
        </div>

        <p className="text-xs text-[#94A3B8] truncate">
          {delta ? `${delta.comparisonText} · ${subtitle}` : subtitle}
        </p>
      </div>
    </div>
  );
};
