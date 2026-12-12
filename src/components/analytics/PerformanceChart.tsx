import React from "react";
import { Gauge } from "lucide-react";
import {
  ResponsiveContainer,
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import { ActivityTrendPoint } from "../../utils/analytics";
import { ChartCard, DarkChartTooltip } from "./ChartCard";

interface PerformanceChartProps {
  data: ActivityTrendPoint[];
}

export const PerformanceChart: React.FC<PerformanceChartProps> = ({ data }) => {
  const hasDurations = data.some((d) => d.avgDurationSec > 0);

  return (
    <ChartCard
      kicker="Latency & Throughput"
      title="Analysis Performance"
      icon={Gauge}
      isEmpty={!hasDurations}
      emptyTitle="No scan duration telemetry yet"
      emptyDescription="Measured static + Gemini analysis turnaround times are recorded automatically on each scan."
    >
      <div className="h-[245px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart
            data={data}
            margin={{ top: 8, right: 14, left: -12, bottom: 0 }}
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
              tick={{ fill: "#94A3B8", fontSize: 11, fontFamily: "JetBrains Mono" }}
              axisLine={false}
              tickLine={false}
              unit="s"
            />
            <Tooltip
              cursor={{ fill: "rgba(152, 117, 245, 0.06)" }}
              content={<DarkChartTooltip valueSuffix="s" />}
            />
            <Bar
              dataKey="avgDurationSec"
              name="Avg Duration"
              fill="#9875F5"
              radius={[6, 6, 0, 0]}
              maxBarSize={34}
              isAnimationActive={false}
            />
            <Line
              type="monotone"
              dataKey="historicalDurationSec"
              name="Period Average"
              stroke="#35C8F4"
              strokeWidth={2}
              strokeDasharray="4 4"
              dot={false}
              isAnimationActive={false}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-3 pt-3 border-t border-[var(--border-hairline)] flex items-center justify-between text-[11px] text-[#A6B7CE]">
        <div className="flex items-center gap-4">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-xs bg-[#9875F5]" />
            Avg Scan Duration
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-0.5 bg-[#35C8F4]" />
            Historical Average
          </span>
        </div>
        <span className="font-mono tabular-nums text-[#94A3B8]">Seconds</span>
      </div>
    </ChartCard>
  );
};
