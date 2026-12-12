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
  staggerIndex?: number;
}

const ICON_TONES: Record<NonNullable<StatCardProps["tone"]>, string> = {
  cyan: "bg-gradient-to-br from-[#35C8F4]/22 to-[#35C8F4]/5 border-[#35C8F4]/35 text-[#35C8F4]",
  red: "bg-gradient-to-br from-[#F06464]/22 to-[#F06464]/5 border-[#F06464]/35 text-[#F06464]",
  orange:
    "bg-gradient-to-br from-[#F5A742]/22 to-[#F5A742]/5 border-[#F5A742]/35 text-[#F5A742]",
  emerald:
    "bg-gradient-to-br from-[#35D399]/22 to-[#35D399]/5 border-[#35D399]/35 text-[#35D399]",
  purple:
    "bg-gradient-to-br from-[#9875F5]/22 to-[#9875F5]/5 border-[#9875F5]/35 text-[#C4B0FF]",
};

const CORNER_GLOW: Record<NonNullable<StatCardProps["tone"]>, string> = {
  cyan: "bg-[#35C8F4]/16",
  red: "bg-[#F06464]/16",
  orange: "bg-[#F5A742]/16",
  emerald: "bg-[#35D399]/16",
  purple: "bg-[#9875F5]/18",
};

export const StatCard: React.FC<StatCardProps> = ({
  label,
  value,
  subtitle,
  icon: Icon,
  tone = "cyan",
  delta = null,
  invertDeltaColor = false,
  staggerIndex,
}) => {
  let deltaClasses =
    "text-[var(--text-secondary)] bg-white/[0.04] border-[var(--border-hairline)]";
  let DeltaIcon = Minus;

  if (delta) {
    if (delta.direction === "up") {
      DeltaIcon = TrendingUp;
      deltaClasses = invertDeltaColor
        ? "text-[#F06464] bg-[#F06464]/12 border-[#F06464]/30"
        : "text-[#35D399] bg-[#35D399]/12 border-[#35D399]/30";
    } else if (delta.direction === "down") {
      DeltaIcon = TrendingDown;
      deltaClasses = invertDeltaColor
        ? "text-[#35D399] bg-[#35D399]/12 border-[#35D399]/30"
        : "text-[#F06464] bg-[#F06464]/12 border-[#F06464]/30";
    }
  }

  const staggerClass =
    staggerIndex && staggerIndex >= 1 && staggerIndex <= 6
      ? `animate-fade-up stagger-${staggerIndex}`
      : "";

  return (
    <div
      data-tone={tone}
      className={`panel-surface panel-lift rounded-2xl p-5 flex flex-col justify-between gap-4 overflow-hidden ${staggerClass}`}
    >
      {/* Tone-colored corner glow */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute -top-10 -right-10 w-28 h-28 rounded-full blur-2xl ${CORNER_GLOW[tone]}`}
      />

      <div className="relative flex items-center justify-between gap-3">
        <span className="font-mono text-[11px] uppercase tracking-[0.09em] font-medium text-[var(--text-secondary)] truncate">
          {label}
        </span>
        <div
          className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 ${ICON_TONES[tone]}`}
        >
          <Icon className="w-4 h-4" />
        </div>
      </div>

      <div className="relative space-y-2">
        <div className="flex items-baseline justify-between gap-2">
          <div className="font-display text-3xl sm:text-[34px] leading-none font-bold text-[var(--text-primary)] tracking-tight tabular-nums">
            {value}
          </div>

          {delta && (
            <span
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border font-mono text-[11px] font-medium tabular-nums shrink-0 ${deltaClasses}`}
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

        <p className="text-xs text-[var(--text-secondary)] truncate">
          {delta ? `${delta.comparisonText} · ${subtitle}` : subtitle}
        </p>
      </div>
    </div>
  );
};
