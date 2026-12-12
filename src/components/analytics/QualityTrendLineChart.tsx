import React from "react";
import { TrendingUp } from "lucide-react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import { ActivityTrendPoint } from "../../utils/analytics";
import { ChartCard, DarkChartTooltip } from "./ChartCard";

interface QualityTrendLineChartProps {
  data: ActivityTrendPoint[];
}

export const QualityTrendLineChart: React.FC<QualityTrendLineChartProps> = ({
  data,
}) => {
  return (
    <ChartCard
      kicker="Health Trajectory"
      title="Code Quality Trends"
      icon={TrendingUp}
      isEmpty={data.length === 0}
      emptyTitle="No quality trend history"
      emptyDescription="Quality scores (0–100) and historical moving baselines appear after your first scan."
    >
      <div className="h-[245px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={data}
            margin={{ top: 8, right: 18, left: -18, bottom: 0 }}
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
              domain={[0, 100]}
              tick={{ fill: "#94A3B8", fontSize: 11, fontFamily: "JetBrains Mono" }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip content={<DarkChartTooltip valueSuffix="/100" />} />
            <Line
              type="monotone"
              dataKey="qualityScore"
              name="Quality Score"
              stroke="#35D399"
              strokeWidth={2.5}
              dot={{ r: 3.5, fill: "#35D399", stroke: "#070B14", strokeWidth: 1.5 }}
              activeDot={{ r: 5, fill: "#35D399", stroke: "#070B14", strokeWidth: 2 }}
              isAnimationActive={false}
            />
            <Line
              type="monotone"
              dataKey="baselineQuality"
              name="Historical Baseline"
              stroke="#9875F5"
              strokeWidth={1.8}
              strokeDasharray="5 4"
              dot={false}
              isAnimationActive={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-3 pt-3 border-t border-[var(--border-hairline)] flex items-center justify-between text-[11px] text-[#A6B7CE]">
        <div className="flex items-center gap-4">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#35D399]" />
            Quality Score
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-0.5 bg-[#9875F5]" />
            Historical Average
          </span>
        </div>
        <span className="font-mono tabular-nums text-[#94A3B8]">Scale 0–100</span>
      </div>
    </ChartCard>
  );
};
