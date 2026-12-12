import React from "react";
import { Activity } from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import { ActivityTrendPoint } from "../../utils/analytics";
import { GranularityFilter } from "../../types";
import { ChartCard, DarkChartTooltip } from "./ChartCard";

interface ActivityAreaChartProps {
  data: ActivityTrendPoint[];
  granularity: GranularityFilter;
  onGranularityChange: (g: GranularityFilter) => void;
}

export const ActivityAreaChart: React.FC<ActivityAreaChartProps> = ({
  data,
  granularity,
  onGranularityChange,
}) => {
  return (
    <ChartCard
      kicker="Scan Telemetry"
      title="Code Analysis Activity"
      icon={Activity}
      isEmpty={data.length === 0}
      emptyTitle="No analysis activity yet"
      emptyDescription="Run scans across your codebase to chart daily or weekly scan volume and detected errors."
      action={
        <div className="flex items-center gap-1 bg-[#090F1D] p-1 rounded-xl border border-[var(--border-hairline)]">
          {(["daily", "weekly"] as const).map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => onGranularityChange(g)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-medium capitalize transition-colors cursor-pointer ${
                granularity === g
                  ? "bg-[#162138] text-[#35C8F4] border border-[#35C8F4]/30"
                  : "text-[#94A3B8] hover:text-[#F1F5FA] border border-transparent"
              }`}
            >
              {g}
            </button>
          ))}
        </div>
      }
    >
      <div className="h-[245px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={data}
            margin={{ top: 8, right: 18, left: -18, bottom: 0 }}
          >
            <defs>
              <linearGradient id="scansCyanFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#35C8F4" stopOpacity={0.38} />
                <stop offset="95%" stopColor="#35C8F4" stopOpacity={0.0} />
              </linearGradient>
              <linearGradient id="errorsRedFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#F06464" stopOpacity={0.34} />
                <stop offset="95%" stopColor="#F06464" stopOpacity={0.0} />
              </linearGradient>
            </defs>
            <CartesianGrid
              stroke="rgba(148, 163, 184, 0.12)"
              strokeDasharray="3 3"
              vertical={false}
            />
            <XAxis
              dataKey="label"
              tick={{ fill: "#94A3B8", fontSize: 11, fontFamily: "JetBrains Mono" }}
              axisLine={{ stroke: "rgba(148, 163, 184, 0.18)" }}
              tickLine={false}
            />
            <YAxis
              allowDecimals={false}
              tick={{ fill: "#94A3B8", fontSize: 11, fontFamily: "JetBrains Mono" }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip content={<DarkChartTooltip />} />
            <Area
              type="monotone"
              dataKey="scans"
              name="Code Scans"
              stroke="#35C8F4"
              strokeWidth={2.2}
              fill="url(#scansCyanFill)"
              isAnimationActive={false}
              activeDot={{ r: 4, fill: "#35C8F4", stroke: "#070B14", strokeWidth: 2 }}
            />
            <Area
              type="monotone"
              dataKey="errors"
              name="Errors Detected"
              stroke="#F06464"
              strokeWidth={2}
              fill="url(#errorsRedFill)"
              isAnimationActive={false}
              activeDot={{ r: 4, fill: "#F06464", stroke: "#070B14", strokeWidth: 2 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-3 pt-3 border-t border-[var(--border-hairline)] flex items-center justify-between text-[11px] text-[#A6B7CE]">
        <div className="flex items-center gap-4">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#35C8F4]" />
            Scans
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#F06464]" />
            Errors Detected
          </span>
        </div>
        <span className="font-mono tabular-nums capitalize text-[#94A3B8]">
          {granularity} series
        </span>
      </div>
    </ChartCard>
  );
};
