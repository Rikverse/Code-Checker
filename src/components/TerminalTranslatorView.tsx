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
        description="Paste any terminal stack trace, npm/pip failure, or compiler error in the editor and click 'Translate Error' to get an actionable plain-English breakdown."
        actionLabel={onRunTranslate ? "Translate Error" : undefined}
        onAction={onRunTranslate}
      />
    );
  }

  return (
    <div className="space-y-4">
      {/* Error Header */}
      <div className="bg-[#111827] border border-slate-800/90 rounded-xl p-5 flex items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-lg bg-red-500/10 border border-red-500/25 flex items-center justify-center text-red-400 shrink-0">
            <AlertOctagon className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <Cpu className="w-3.5 h-3.5 text-violet-400" />
              <span>AI Stack Trace Translation</span>
              <span aria-hidden="true">·</span>
              <span>Gemini</span>
            </div>
            <h2 className="text-base sm:text-lg font-semibold text-slate-100 mt-1">
              {data.errorName || "Runtime Error"}
            </h2>
          </div>
        </div>
      </div>

      {/* Diagnostic Sections */}
      <div className="bg-[#111827] border border-slate-800/90 rounded-xl divide-y divide-slate-800/80">
        <div className="p-5 grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="space-y-1.5">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-blue-400">
              <HelpCircle className="w-3.5 h-3.5" />
              <span>What Happened</span>
            </div>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              {data.whatHappened}
            </p>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-violet-400">
              <MapPin className="w-3.5 h-3.5" />
              <span>Where It Happened</span>
            </div>
            <p className="text-xs sm:text-sm text-slate-200 font-mono leading-relaxed break-words">
              {data.whereItHappened || "Extracted from stack trace"}
            </p>
          </div>
        </div>

        <div className="p-5 space-y-1.5">
          <div className="text-xs font-semibold text-red-400">
            Root Cause Analysis
          </div>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            {data.whyItHappened}
          </p>
        </div>

        <div className="p-5 space-y-3">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-400">
            <CheckSquare className="w-3.5 h-3.5" />
            <span>Step-by-Step Fix Instructions</span>
          </div>
          <ol className="space-y-2">
            {data.howToFix?.map((step, idx) => (
              <li
                key={idx}
                className="flex items-start gap-3 text-xs sm:text-sm text-slate-300 bg-[#090D14] p-3 rounded-lg border border-slate-800"
              >
                <span className="font-mono tabular-nums text-xs font-semibold text-emerald-400 shrink-0 mt-0.5">
                  {idx + 1}.
                </span>
                <span className="leading-relaxed">{step}</span>
              </li>
            ))}
          </ol>
        </div>

        {data.fixedCodeExample && (
          <div className="p-5 space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-200">
              <Code2 className="w-3.5 h-3.5 text-emerald-400" />
              <span>Example Code Fix</span>
            </div>
            <pre className="bg-[#090D14] border border-slate-800 rounded-lg p-3.5 font-mono text-xs text-emerald-300 overflow-x-auto leading-6">
              {data.fixedCodeExample}
            </pre>
          </div>
        )}
      </div>
    </div>
  );
};
