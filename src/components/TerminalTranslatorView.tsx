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
      <div className="panel-surface rounded-xl p-5 flex items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-lg bg-[#F06464]/10 border border-[#F06464]/30 flex items-center justify-center text-[#F06464] shrink-0">
            <AlertOctagon className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2 text-xs text-[#94A3B8]">
              <Cpu className="w-3.5 h-3.5 text-[#9875F5]" />
              <span className="font-mono uppercase text-[10px] tracking-wider text-[#F1F5FA]">
                AI Stack Trace Translation
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-[#9875F5]/15 text-[#9875F5] border border-[#9875F5]/30">
                Gemini
              </span>
            </div>
            <h2 className="font-display text-lg font-bold text-[#F1F5FA] mt-1">
              {data.errorName || "Runtime Error"}
            </h2>
          </div>
        </div>
      </div>

      {/* Diagnostic Sections */}
      <div className="panel-surface rounded-xl divide-y divide-[#243249]">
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
            <div className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider font-semibold text-[#9875F5]">
              <MapPin className="w-3.5 h-3.5" />
              <span>Where It Happened</span>
            </div>
            <p className="text-xs sm:text-sm text-[#F1F5FA] font-mono leading-relaxed break-words">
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
            {data.howToFix?.map((step, idx) => (
              <li
                key={idx}
                className="flex items-start gap-3 text-xs sm:text-sm text-[#F1F5FA] bg-[#0C1220] p-3 rounded-lg border border-[#243249]"
              >
                <span className="font-mono tabular-nums text-xs font-bold text-[#090E18] bg-[#35C8F4] px-1.5 py-0.5 rounded shrink-0">
                  {idx + 1}
                </span>
                <span className="leading-relaxed">{step}</span>
              </li>
            ))}
          </ol>
        </div>

        {data.fixedCodeExample && (
          <div className="p-5 space-y-2">
            <div className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider font-semibold text-[#F1F5FA]">
              <Code2 className="w-3.5 h-3.5 text-[#35D399]" />
              <span>Example Code Fix</span>
            </div>
            <pre className="bg-[#0C1220] border border-[#243249] rounded-lg p-3.5 font-mono text-xs text-[#35D399] overflow-x-auto leading-6">
              {data.fixedCodeExample}
            </pre>
          </div>
        )}
      </div>
    </div>
  );
};
