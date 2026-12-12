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
    <div className="panel-surface rounded-2xl p-8 flex flex-col items-center justify-center min-h-[380px] flex-1 text-center">
      <div className="relative mb-5">
        <div
          aria-hidden="true"
          className="absolute inset-0 rounded-2xl bg-[#35C8F4]/30 blur-xl"
        />
        <div className="relative w-12 h-12 rounded-2xl bg-gradient-to-br from-[#35C8F4]/20 to-[#9875F5]/20 border border-[#35C8F4]/40 text-[#35C8F4] flex items-center justify-center">
          <Loader2 className="w-5 h-5 animate-spin" />
        </div>
      </div>

      <h3 className="font-display text-lg font-semibold text-[var(--text-primary)] mb-1.5">
        {title}
      </h3>
      <p className="text-xs sm:text-sm text-[var(--text-secondary)] max-w-md mb-6 leading-relaxed">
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
                className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl border text-xs transition-colors ${
                  isCurrent
                    ? "bg-[#162138] border-[#35C8F4]/45 text-[var(--text-primary)] shadow-[0_0_18px_-8px_rgba(53,200,244,0.5)]"
                    : isDone
                    ? "bg-[#35D399]/10 border-[#35D399]/35 text-[#35D399]"
                    : "bg-[#090F1D]/85 border-[var(--border-hairline)] text-[var(--text-secondary)]"
                }`}
              >
                <span className="font-medium">{step}</span>
                <span
                  className={`font-mono text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full ${
                    isCurrent
                      ? "bg-[#35C8F4] text-[#070B14] font-semibold"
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
