import React from "react";
import {
  Terminal,
  AlertOctagon,
  MapPin,
  HelpCircle,
  CheckSquare,
  Cpu,
  Code2,
} from "lucide-react";
import { ErrorTranslationResponse } from "../types";
import { LoadingState } from "./ui/LoadingState";
import { EmptyState } from "./ui/EmptyState";

interface TerminalTranslatorViewProps {
  data: ErrorTranslationResponse | null;
  isLoading: boolean;
  onRunTranslate?: () => void;
}

export const TerminalTranslatorView: React.FC<TerminalTranslatorViewProps> = ({
  data,
  isLoading,
  onRunTranslate,
}) => {
  if (isLoading) {
    return (
      <LoadingState
        title="Translating Stack Trace"
        description="Extracting exception type, locating file & line references, and generating step-by-step fixes."
        steps={[
          "1. Parsing compiler / runtime stack trace",
          "2. Identifying root cause with Gemini",
          "3. Preparing remediation steps",
        ]}
        activeStepIndex={1}
      />
    );
  }

  if (!data) {
    return (
      <EmptyState
        icon={Terminal}
        title="Terminal Error Translator"
        description="Paste any terminal stack trace, npm/pip failure, or compiler error in the dark terminal buffer and click 'Translate Error' for plain-English diagnostics."
        actionLabel={onRunTranslate ? "Translate Error" : undefined}
        onAction={onRunTranslate}
      />
    );
  }

  return (
    <div className="space-y-4">
      {/* Error Header */}
      <div className="panel-surface rounded-2xl p-5 flex items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#F06464]/12 border border-[#F06464]/35 flex items-center justify-center text-[#F06464] shrink-0">
            <AlertOctagon className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
              <Cpu className="w-3.5 h-3.5 text-[#C4B0FF]" />
              <span className="font-mono uppercase text-[10px] tracking-wider text-[var(--text-primary)]">
                AI Stack Trace Translation
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono text-[10px] px-2 py-0.5 rounded-full bg-[#9875F5]/18 text-[#C4B0FF] border border-[#9875F5]/35">
                Gemini
              </span>
            </div>
            <h2 className="font-display text-lg font-bold text-[var(--text-primary)] mt-1">
              {data.errorName || "Runtime Error"}
            </h2>
          </div>
        </div>
      </div>

      {/* Diagnostic Sections */}
      <div className="panel-surface rounded-2xl divide-y divide-[var(--border-hairline)]">
        <div className="p-5 grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="space-y-1.5">
            <div className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider font-semibold text-[#35C8F4]">
              <HelpCircle className="w-3.5 h-3.5" />
              <span>What Happened</span>
            </div>
            <p className="text-xs sm:text-sm text-[#CBD5E1] leading-relaxed">
              {data.whatHappened}
            </p>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider font-semibold text-[#C4B0FF]">
              <MapPin className="w-3.5 h-3.5" />
              <span>Where It Happened</span>
            </div>
            <p className="text-xs sm:text-sm text-[var(--text-primary)] font-mono leading-relaxed break-words">
              {data.whereItHappened || "Extracted from stack trace"}
            </p>
          </div>
        </div>

        <div className="p-5 space-y-1.5">
          <div className="font-mono text-[11px] uppercase tracking-wider font-semibold text-[#F06464]">
            Root Cause Analysis
          </div>
          <p className="text-xs sm:text-sm text-[#CBD5E1] leading-relaxed">
            {data.whyItHappened}
          </p>
        </div>

        <div className="p-5 space-y-3">
          <div className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider font-semibold text-[#35D399]">
            <CheckSquare className="w-3.5 h-3.5" />
            <span>Step-by-Step Fix Instructions</span>
          </div>
          <ol className="space-y-2">
            {(Array.isArray(data.howToFix) ? data.howToFix : []).map((step, idx) => (
              <li
                key={idx}
                className="flex items-start gap-3 text-xs sm:text-sm text-[var(--text-primary)] bg-[#090F1D]/90 p-3 rounded-xl border border-[var(--border-hairline)]"
              >
                <span className="font-mono tabular-nums text-xs font-bold text-[#070B14] bg-[#35C8F4] px-2 py-0.5 rounded-full shrink-0">
                  {idx + 1}
                </span>
                <span className="leading-relaxed">{step}</span>
              </li>
            ))}
          </ol>
        </div>

        {data.fixedCodeExample && (
          <div className="p-5 space-y-2">
            <div className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider font-semibold text-[var(--text-primary)]">
              <Code2 className="w-3.5 h-3.5 text-[#35D399]" />
              <span>Example Code Fix</span>
            </div>
            <pre className="bg-[#090F1D] border border-[var(--border-hairline)] rounded-xl p-3.5 font-mono text-xs text-[#35D399] overflow-x-auto leading-6">
              {data.fixedCodeExample}
            </pre>
          </div>
        )}
      </div>
    </div>
  );
};
