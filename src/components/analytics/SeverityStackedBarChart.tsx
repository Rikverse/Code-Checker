import React from "react";
import { Layers } from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import { ActivityTrendPoint } from "../../utils/analytics";
import { ChartCard, DarkChartTooltip } from "./ChartCard";

interface SeverityStackedBarChartProps {
  data: ActivityTrendPoint[];
}

export const SeverityStackedBarChart: React.FC<
  SeverityStackedBarChartProps
> = ({ data }) => {
  return (
    <ChartCard
      kicker="Risk Composition"
      title="Error Severity Analysis"
      icon={Layers}
      isEmpty={data.length === 0}
      emptyTitle="No severity composition yet"
      emptyDescription="Stacked critical, high, medium, and low issue volumes appear once scans run."
    >
      <div className="h-[245px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            margin={{ top: 8, right: 14, left: -18, bottom: 0 }}
          >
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
            <Tooltip
              cursor={{ fill: "rgba(152, 117, 245, 0.06)" }}
              content={<DarkChartTooltip />}
            />
            <Bar
              dataKey="critical"
              name="Critical"
              stackId="sev"
              fill="#F06464"
              maxBarSize={36}
              isAnimationActive={false}
            />
            <Bar
              dataKey="high"
              name="High"
              stackId="sev"
              fill="#FB923C"
              maxBarSize={36}
              isAnimationActive={false}
            />
            <Bar
              dataKey="medium"
              name="Medium"
              stackId="sev"
              fill="#F5A742"
              maxBarSize={36}
              isAnimationActive={false}
            />
            <Bar
              dataKey="low"
              name="Low"
              stackId="sev"
              fill="#35C8F4"
              radius={[5, 5, 0, 0]}
              maxBarSize={36}
              isAnimationActive={false}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-3 pt-3 border-t border-[var(--border-hairline)] flex flex-wrap items-center gap-4 text-[11px] text-[#A6B7CE]">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-xs bg-[#F06464]" />
          Critical
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-xs bg-[#FB923C]" />
          High
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-xs bg-[#F5A742]" />
          Medium
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-xs bg-[#35C8F4]" />
          Low
        </span>
      </div>
    </ChartCard>
  );
};
