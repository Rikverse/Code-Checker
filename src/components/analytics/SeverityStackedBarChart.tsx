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
            margin={{ top: 8, right: 8, left: -18, bottom: 0 }}
          >
            <CartesianGrid
              stroke="#243249"
              strokeDasharray="3 3"
              vertical={false}
            />
            <XAxis
              dataKey="label"
              tick={{ fill: "#94A3B8", fontSize: 11, fontFamily: "JetBrains Mono" }}
              axisLine={{ stroke: "#243249" }}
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
              animationDuration={450}
            />
            <Bar
              dataKey="high"
              name="High"
              stackId="sev"
              fill="#FB923C"
              maxBarSize={36}
              animationDuration={500}
            />
            <Bar
              dataKey="medium"
              name="Medium"
              stackId="sev"
              fill="#F5A742"
              maxBarSize={36}
              animationDuration={550}
            />
            <Bar
              dataKey="low"
              name="Low"
              stackId="sev"
              fill="#35C8F4"
              radius={[4, 4, 0, 0]}
              maxBarSize={36}
              animationDuration={600}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-3 pt-3 border-t border-[#243249] flex flex-wrap items-center gap-4 text-[11px] text-[#94A3B8]">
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
