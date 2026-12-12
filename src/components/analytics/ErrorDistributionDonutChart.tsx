import React from "react";
import { PieChart as PieIcon } from "lucide-react";
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
} from "recharts";
import { SeverityDistributionSlice } from "../../utils/analytics";
import { ChartCard, DarkChartTooltip } from "./ChartCard";

interface ErrorDistributionDonutChartProps {
  data: SeverityDistributionSlice[];
}

export const ErrorDistributionDonutChart: React.FC<
  ErrorDistributionDonutChartProps
> = ({ data }) => {
  const totalIssues = data.reduce((sum, s) => sum + s.value, 0);

  return (
    <ChartCard
      kicker="Severity Breakdown"
      title="Error Distribution"
      icon={PieIcon}
      isEmpty={data.length === 0}
      emptyTitle="No issues recorded yet"
      emptyDescription="Critical errors, high-severity bugs, warnings, and suggestions will appear here after scanning."
    >
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center flex-1">
        <div className="sm:col-span-6 relative h-[220px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                innerRadius={56}
                outerRadius={84}
                paddingAngle={3}
                stroke="#0F1728"
                strokeWidth={2}
                isAnimationActive={false}
              >
                {data.map((entry) => (
                  <Cell key={entry.key} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip content={<DarkChartTooltip />} />
            </PieChart>
          </ResponsiveContainer>

          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
            <span className="font-mono text-[10px] uppercase tracking-wider text-[#94A3B8]">
              Findings
            </span>
            <span className="font-display text-2xl font-bold text-[#F1F5FA] tabular-nums">
              {totalIssues}
            </span>
          </div>
        </div>

        <div className="sm:col-span-6 space-y-2.5">
          {data.map((slice) => (
            <div
              key={slice.key}
              className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-[#090F1D]/85 border border-[var(--border-hairline)]"
            >
              <div className="flex items-center gap-2 min-w-0">
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: slice.color }}
                />
                <span className="text-xs font-medium text-[#F1F5FA] truncate">
                  {slice.name}
                </span>
              </div>
              <div className="font-mono text-xs tabular-nums shrink-0">
                <span className="font-semibold text-[#F1F5FA]">
                  {slice.value}
                </span>
                <span className="text-[#94A3B8] ml-1.5">({slice.pct}%)</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </ChartCard>
  );
};
