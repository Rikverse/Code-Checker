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
    <div className="bg-[#111827] border border-slate-800/90 rounded-xl p-6 sm:p-8 flex flex-col items-center justify-center min-h-[380px] text-center">
      <div className="w-12 h-12 rounded-xl bg-blue-500/10 border border-blue-500/25 flex items-center justify-center mb-5">
        <Loader2 className="w-6 h-6 text-blue-400 animate-spin" />
      </div>

      <h3 className="text-base font-semibold text-slate-100 mb-1.5">{title}</h3>
      <p className="text-xs sm:text-sm text-slate-400 max-w-md mb-6">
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
                className={`flex items-center justify-between px-3 py-2 rounded-lg border text-xs transition-colors ${
                  isCurrent
                    ? "bg-blue-500/10 border-blue-500/30 text-blue-200"
                    : isDone
                    ? "bg-emerald-500/5 border-emerald-500/20 text-emerald-300"
                    : "bg-[#0B0F17] border-slate-800/80 text-slate-500"
                }`}
              >
                <span>{step}</span>
                <span className="font-mono text-[11px]">
                  {isDone ? "Done" : isCurrent ? "Running" : "Queued"}
                </span>
              </div>
            );
          })}
        </div>
      )}

      {/* Matching skeleton rows */}
      <div className="w-full max-w-md mt-6 space-y-2.5 opacity-60">
        <div className="h-3 bg-slate-800 rounded animate-pulse w-3/4 mx-auto" />
        <div className="h-3 bg-slate-800 rounded animate-pulse w-1/2 mx-auto" />
      </div>
    </div>
  );
};
