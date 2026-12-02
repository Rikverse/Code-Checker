import React from "react";
import { LucideIcon } from "lucide-react";

interface StatCardProps {
  label: string;
  value: number | string;
  subtitle: string;
  icon: LucideIcon;
  tone?: "blue" | "red" | "amber" | "emerald" | "violet";
}

const TONE_MAP = {
  blue: "text-blue-400 bg-blue-500/10 border-blue-500/20",
  red: "text-red-400 bg-red-500/10 border-red-500/20",
  amber: "text-amber-400 bg-amber-500/10 border-amber-500/20",
  emerald: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
  violet: "text-violet-400 bg-violet-500/10 border-violet-500/20",
};

export const StatCard: React.FC<StatCardProps> = ({
  label,
  value,
  subtitle,
  icon: Icon,
  tone = "blue",
}) => {
  return (
    <div className="bg-[#111827] border border-slate-800/90 rounded-xl p-5 flex flex-col justify-between gap-4 transition-colors hover:border-slate-700/90">
      <div className="flex items-center justify-between gap-3">
        <span className="text-xs font-medium text-slate-400 truncate">
          {label}
        </span>
        <div
          className={`w-8 h-8 rounded-lg border flex items-center justify-center shrink-0 ${TONE_MAP[tone]}`}
        >
          <Icon className="w-4 h-4" />
        </div>
      </div>

      <div className="space-y-1">
        <div className="text-2xl sm:text-3xl font-semibold text-slate-50 tracking-tight tabular-nums font-mono">
          {value}
        </div>
        <p className="text-xs text-slate-500 truncate">{subtitle}</p>
      </div>
    </div>
  );
};
