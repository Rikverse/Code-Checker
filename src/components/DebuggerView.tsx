import React, { useState } from "react";
import {
  Bug,
  AlertTriangle,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  HelpCircle,
  Wrench,
  Check,
  Code2,
} from "lucide-react";
import { DebugResponse } from "../types";

interface DebuggerViewProps {
  data: DebugResponse | null;
  isLoading: boolean;
  onApplyFix: (fixedCode: string) => void;
}

export const DebuggerView: React.FC<DebuggerViewProps> = ({
  data,
  isLoading,
  onApplyFix,
}) => {
  const [fixApplied, setFixApplied] = useState(false);

  if (isLoading) {
    return (
      <div className="bg-zinc-900/40 rounded-2xl border border-zinc-800/80 p-8 flex flex-col items-center justify-center min-h-[400px] text-center backdrop-blur-sm">
        <div className="w-16 h-16 rounded-2xl bg-rose-950/40 border border-rose-800/40 flex items-center justify-center animate-pulse mb-6">
          <Bug className="w-8 h-8 text-rose-400 animate-spin" />
        </div>
        <h3 className="text-lg font-serif italic text-white mb-2">
          Scanning Code for Bugs...
        </h3>
        <p className="text-xs text-zinc-400 max-w-md">
          Analyzing scope boundaries, syntax errors, logical traps, and potential runtime crash conditions.
        </p>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="bg-zinc-900/40 rounded-2xl border border-zinc-800/80 p-8 flex flex-col items-center justify-center min-h-[400px] text-center backdrop-blur-sm">
        <div className="w-14 h-14 rounded-2xl bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-500 mb-4">
          <Bug className="w-7 h-7 text-rose-400/80" />
        </div>
        <h3 className="text-lg font-serif italic text-white mb-2">
          Ready to Debug
        </h3>
        <p className="text-xs text-zinc-400 max-w-md">
          Enter code in the editor on the left and click{" "}
          <span className="text-rose-400 font-medium">"Debug Code"</span> to locate errors and get auto-fix recommendations.
        </p>
      </div>
    );
  }

  const handleApply = () => {
    if (data.fixedCode) {
      onApplyFix(data.fixedCode);
      setFixApplied(true);
      setTimeout(() => setFixApplied(false), 3000);
    }
  };

  // If code is clean with no bugs detected
  if (!data.hasError) {
    return (
      <div className="bg-zinc-900/40 rounded-2xl border border-emerald-800/40 p-8 text-center space-y-4 shadow-xl backdrop-blur-sm">
        <div className="w-16 h-16 bg-emerald-950/40 text-emerald-400 rounded-2xl flex items-center justify-center mx-auto border border-emerald-800/40">
          <CheckCircle2 className="w-9 h-9" />
        </div>
        <div>
          <h3 className="text-xl font-serif italic text-white mb-1">
            No Errors Found!
          </h3>
          <p className="text-xs text-emerald-300/90 font-medium max-w-md mx-auto">
            Your code passed AI debug checks cleanly without any detected syntax or logical errors.
          </p>
        </div>
        <div className="bg-[#060606] rounded-xl p-4 text-xs text-zinc-300 border border-zinc-900 max-w-lg mx-auto text-left">
          <span className="font-semibold text-zinc-400 block mb-1">Debug Assessment:</span>
          <p>{data.summary || "The submitted code logic is sound and executable."}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Bug Status Banner */}
      <div className="bg-rose-950/30 border border-rose-800/40 rounded-2xl p-5 shadow-xl space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-rose-950/50 border border-rose-800/50 rounded-xl text-rose-400">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-[10px] uppercase font-bold tracking-[0.2em] text-rose-400 bg-rose-950/50 border border-rose-800/40 px-2.5 py-0.5 rounded-full">
                  {data.bugType || "Bug Detected"}
                </span>
                {data.errorLine ? (
                  <span className="text-xs font-mono font-bold text-zinc-300 bg-zinc-950 px-2.5 py-0.5 rounded border border-zinc-800">
                    Line {data.errorLine}
                  </span>
                ) : null}
              </div>
              <h3 className="text-sm font-semibold text-white mt-1">
                {data.summary}
              </h3>
            </div>
          </div>

          <button
            onClick={handleApply}
            className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-medium transition-all cursor-pointer ${
              fixApplied
                ? "bg-emerald-950/60 text-emerald-300 border border-emerald-800/40"
                : "bg-rose-900/80 hover:bg-rose-800 text-rose-100 border border-rose-700/50 shadow-[0_0_15px_rgba(225,29,72,0.2)]"
            }`}
          >
            {fixApplied ? (
              <>
                <Check className="w-4 h-4 text-emerald-400" />
                <span>Fix Applied to Editor!</span>
              </>
            ) : (
              <>
                <Wrench className="w-4 h-4" />
                <span>Apply Fix to Editor</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Root-Cause Explanation Breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* What Went Wrong */}
        <div className="bg-zinc-900/40 border border-zinc-800/80 rounded-2xl p-4 space-y-2">
          <div className="flex items-center space-x-2 text-rose-400 text-xs font-bold uppercase tracking-[0.2em]">
            <AlertTriangle className="w-4 h-4" />
            <span>What Went Wrong</span>
          </div>
          <p className="text-xs sm:text-sm text-zinc-200 leading-relaxed">
            {data.whatWentWrong}
          </p>
        </div>

        {/* Why It Happened */}
        <div className="bg-zinc-900/40 border border-zinc-800/80 rounded-2xl p-4 space-y-2">
          <div className="flex items-center space-x-2 text-amber-400 text-xs font-bold uppercase tracking-[0.2em]">
            <HelpCircle className="w-4 h-4" />
            <span>Why It Happened</span>
          </div>
          <p className="text-xs sm:text-sm text-zinc-200 leading-relaxed">
            {data.whyItHappened}
          </p>
        </div>
      </div>

      {/* Fix Recommendation */}
      <div className="bg-zinc-900/40 border border-zinc-800/80 rounded-2xl p-5 space-y-2">
        <div className="flex items-center space-x-2 text-amber-400 text-xs font-bold uppercase tracking-[0.2em]">
          <Sparkles className="w-4 h-4" />
          <span>Recommended Solution</span>
        </div>
        <p className="text-xs sm:text-sm text-zinc-200 leading-relaxed">
          {data.fixRecommendation}
        </p>
      </div>

      {/* Corrected Code Preview / Diff */}
      <div className="bg-zinc-900/40 border border-zinc-800/80 rounded-2xl overflow-hidden">
        <div className="bg-[#0a0a0c] px-4 py-3 border-b border-zinc-800/80 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Code2 className="w-4 h-4 text-emerald-400" />
            <span className="text-xs font-bold text-white uppercase tracking-[0.2em]">
              Corrected Code Preview
            </span>
          </div>
          <span className="text-[11px] text-zinc-500 font-mono">
            Ready to apply
          </span>
        </div>

        <div className="p-4 bg-[#060606] font-mono text-xs sm:text-sm text-emerald-300 leading-6 overflow-x-auto">
          <pre>{data.fixedCode}</pre>
        </div>
      </div>
    </div>
  );
};
