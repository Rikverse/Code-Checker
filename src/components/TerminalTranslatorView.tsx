import React from "react";
import {
  Terminal,
  AlertOctagon,
  MapPin,
  HelpCircle,
  CheckSquare,
  Sparkles,
  Code2,
} from "lucide-react";
import { ErrorTranslationResponse } from "../types";

interface TerminalTranslatorViewProps {
  data: ErrorTranslationResponse | null;
  isLoading: boolean;
}

export const TerminalTranslatorView: React.FC<TerminalTranslatorViewProps> = ({
  data,
  isLoading,
}) => {
  if (isLoading) {
    return (
      <div className="bg-zinc-900/40 rounded-2xl border border-zinc-800/80 p-8 flex flex-col items-center justify-center min-h-[400px] text-center backdrop-blur-sm">
        <div className="w-16 h-16 rounded-2xl bg-amber-950/40 border border-amber-800/40 flex items-center justify-center animate-pulse mb-6">
          <Terminal className="w-8 h-8 text-amber-400 animate-spin" />
        </div>
        <h3 className="text-lg font-serif italic text-white mb-2">
          Translating Terminal Stack Trace...
        </h3>
        <p className="text-xs text-zinc-400 max-w-md">
          Parsing compiler output, extracting exception type, locating file references, and translating into plain English.
        </p>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="bg-zinc-900/40 rounded-2xl border border-zinc-800/80 p-8 flex flex-col items-center justify-center min-h-[400px] text-center backdrop-blur-sm">
        <div className="w-14 h-14 rounded-2xl bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-500 mb-4">
          <Terminal className="w-7 h-7 text-amber-400/80" />
        </div>
        <h3 className="text-lg font-serif italic text-white mb-2">
          Translate Scared Terminal Output
        </h3>
        <p className="text-xs text-zinc-400 max-w-md">
          Paste any terminal error, npm error, or stack trace in the terminal box on the left and click{" "}
          <span className="text-amber-400 font-medium">"Translate Error"</span>.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Error Header Card */}
      <div className="bg-zinc-900/40 border border-amber-800/40 rounded-2xl p-5 shadow-xl space-y-3 backdrop-blur-sm">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 bg-amber-950/40 border border-amber-800/40 rounded-xl text-amber-400 shrink-0">
            <AlertOctagon className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold tracking-[0.2em] text-amber-400 bg-amber-950/40 px-2.5 py-0.5 rounded-full border border-amber-800/40">
              Terminal Translation
            </span>
            <h2 className="text-base font-serif italic text-white mt-1">
              {data.errorName || "Runtime Error"}
            </h2>
          </div>
        </div>
      </div>

      {/* 4 Core Section Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* 1. What Happened */}
        <div className="bg-zinc-900/40 border border-zinc-800/80 rounded-2xl p-5 space-y-2">
          <div className="flex items-center space-x-2 text-amber-400 text-xs font-bold uppercase tracking-[0.2em]">
            <HelpCircle className="w-4 h-4" />
            <span>1. What Happened</span>
          </div>
          <p className="text-xs sm:text-sm text-zinc-200 leading-relaxed">
            {data.whatHappened}
          </p>
        </div>

        {/* 2. Where It Happened */}
        <div className="bg-zinc-900/40 border border-zinc-800/80 rounded-2xl p-5 space-y-2">
          <div className="flex items-center space-x-2 text-amber-400 text-xs font-bold uppercase tracking-[0.2em]">
            <MapPin className="w-4 h-4" />
            <span>2. Where It Happened</span>
          </div>
          <p className="text-xs sm:text-sm text-zinc-200 leading-relaxed font-mono">
            {data.whereItHappened || "Extracted from stack trace"}
          </p>
        </div>

        {/* 3. Why It Happened */}
        <div className="bg-zinc-900/40 border border-zinc-800/80 rounded-2xl p-5 space-y-2 md:col-span-2">
          <div className="flex items-center space-x-2 text-rose-400 text-xs font-bold uppercase tracking-[0.2em]">
            <Sparkles className="w-4 h-4" />
            <span>3. Why It Happened (Root Cause)</span>
          </div>
          <p className="text-xs sm:text-sm text-zinc-200 leading-relaxed">
            {data.whyItHappened}
          </p>
        </div>
      </div>

      {/* 4. How to Fix It */}
      <div className="bg-zinc-900/40 border border-zinc-800/80 rounded-2xl p-5 space-y-3">
        <div className="flex items-center space-x-2 text-emerald-400 text-xs font-bold uppercase tracking-[0.2em]">
          <CheckSquare className="w-4 h-4" />
          <span>4. Step-by-Step Fix Instructions</span>
        </div>

        <ul className="space-y-2">
          {data.howToFix?.map((step, idx) => (
            <li
              key={idx}
              className="flex items-start space-x-2.5 text-xs sm:text-sm text-zinc-200 bg-[#060606] p-3 rounded-xl border border-zinc-900"
            >
              <span className="w-5 h-5 rounded-full bg-emerald-950/60 text-emerald-400 font-mono text-xs flex items-center justify-center shrink-0 mt-0.5 border border-emerald-800/40">
                {idx + 1}
              </span>
              <span className="leading-relaxed">{step}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Code Fix Example if available */}
      {data.fixedCodeExample && (
        <div className="bg-zinc-900/40 border border-zinc-800/80 rounded-2xl overflow-hidden">
          <div className="bg-[#0a0a0c] px-4 py-2.5 border-b border-zinc-800/80 flex items-center space-x-2">
            <Code2 className="w-4 h-4 text-emerald-400" />
            <span className="text-xs font-bold text-white uppercase tracking-[0.2em]">
              Example Code Fix
            </span>
          </div>
          <div className="p-4 bg-[#060606] font-mono text-xs sm:text-sm text-emerald-300 leading-6 overflow-x-auto">
            <pre>{data.fixedCodeExample}</pre>
          </div>
        </div>
      )}
    </div>
  );
};
