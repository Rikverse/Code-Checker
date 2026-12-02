import React from "react";
import { Code2 } from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import { LanguageBarPoint } from "../../utils/analytics";
import { ChartCard, DarkChartTooltip } from "./ChartCard";

interface LanguageBarChartProps {
  data: LanguageBarPoint[];
}

export const LanguageBarChart: React.FC<LanguageBarChartProps> = ({ data }) => {
  return (
    <ChartCard
      kicker="Stack Coverage"
      title="Programming Languages"
      icon={Code2}
      isEmpty={data.length === 0}
      emptyTitle="No language scan counts yet"
      emptyDescription="Scan Python, JavaScript, TypeScript, Java, C++, or other supported files to chart usage."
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
              dataKey="language"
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
              cursor={{ fill: "rgba(53, 200, 244, 0.06)" }}
              content={<DarkChartTooltip />}
            />
            <Bar
              dataKey="scans"
              name="Scans"
              radius={[6, 6, 0, 0]}
              maxBarSize={42}
              animationDuration={550}
            >
              {data.map((entry) => (
                <Cell key={entry.language} fill={entry.color} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-3 pt-3 border-t border-[#243249] flex items-center justify-between text-[11px] text-[#94A3B8]">
        <span>Scan counts across supported languages</span>
        <span className="font-mono tabular-nums">
          {data.reduce((s, d) => s + d.scans, 0)} total scans
        </span>
      </div>
    </ChartCard>
  );
};
