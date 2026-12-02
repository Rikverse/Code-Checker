import React from "react";
import { Loader2 } from "lucide-react";

interface LoadingStateProps {
  title: string;
  description: string;
  steps?: string[];
  activeStepIndex?: number;
}

export const LoadingState: React.FC<LoadingStateProps> = ({
  title,
  description,
  steps = [],
  activeStepIndex = 0,
}) => {
  return (
    <div className="panel-surface rounded-xl p-8 flex flex-col items-center justify-center min-h-[380px] text-center">
      <div className="w-11 h-11 rounded-lg bg-[#172235] border border-[#35C8F4]/30 text-[#35C8F4] flex items-center justify-center mb-5 glow-cyan-subtle">
        <Loader2 className="w-5 h-5 animate-spin" />
      </div>

      <h3 className="font-display text-lg font-semibold text-[#F1F5FA] mb-1.5">
        {title}
      </h3>
      <p className="text-xs sm:text-sm text-[#94A3B8] max-w-md mb-6">
        {description}
      </p>

      {steps.length > 0 && (
        <div className="w-full max-w-sm space-y-2 text-left">
          {steps.map((step, idx) => {
            const isCurrent = idx === activeStepIndex;
            const isDone = idx < activeStepIndex;
            return (
              <div
                key={step}
                className={`flex items-center justify-between px-3.5 py-2.5 rounded-lg border text-xs transition-colors ${
                  isCurrent
                    ? "bg-[#172235] border-[#35C8F4]/40 text-[#F1F5FA]"
                    : isDone
                    ? "bg-[#35D399]/10 border-[#35D399]/30 text-[#35D399]"
                    : "bg-[#0C1220] border-[#243249] text-[#94A3B8]"
                }`}
              >
                <span className="font-medium">{step}</span>
                <span
                  className={`font-mono text-[10px] uppercase tracking-wider px-1.5 py-0.5 rounded ${
                    isCurrent
                      ? "bg-[#35C8F4] text-[#090E18] font-semibold"
                      : ""
                  }`}
                >
                  {isDone ? "Done" : isCurrent ? "Active" : "Queued"}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
