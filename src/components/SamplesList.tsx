import React from "react";
import { Layers, ArrowRight, Code2, Bug, Terminal } from "lucide-react";
import { SAMPLE_CODES } from "../data/samples";
import { CodeSample, TabType } from "../types";

interface SamplesListProps {
  onSelectSample: (sample: CodeSample) => void;
  activeTab: TabType;
}

export const SamplesList: React.FC<SamplesListProps> = ({
  onSelectSample,
}) => {
  return (
    <div className="space-y-6">
      <div className="bg-zinc-900/40 border border-zinc-800/80 rounded-2xl p-6 shadow-xl backdrop-blur-sm">
        <div className="flex items-center space-x-3 mb-2">
          <div className="p-2.5 bg-emerald-950/40 text-emerald-400 rounded-xl border border-emerald-800/40">
            <Layers className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg font-serif italic text-white">
              Beginner Code Templates & Stack Traces
            </h2>
            <p className="text-xs text-zinc-400">
              Click any pre-loaded snippet to instantly try CodeLens explainers and debuggers.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {SAMPLE_CODES.map((sample) => {
          const categoryIcon =
            sample.category === "debugger" ? (
              <Bug className="w-4 h-4 text-rose-400" />
            ) : sample.category === "terminal" ? (
              <Terminal className="w-4 h-4 text-amber-400" />
            ) : (
              <Code2 className="w-4 h-4 text-amber-400" />
            );

          const badgeColor =
            sample.category === "debugger"
              ? "bg-rose-950/40 text-rose-300 border-rose-800/40"
              : sample.category === "terminal"
              ? "bg-amber-950/40 text-amber-300 border-amber-800/40"
              : "bg-amber-950/30 text-amber-300 border-amber-800/30";

          return (
            <div
              key={sample.id}
              onClick={() => onSelectSample(sample)}
              className="bg-zinc-900/40 border border-zinc-800/80 hover:border-zinc-700 rounded-2xl p-5 space-y-3 transition-all cursor-pointer hover:bg-zinc-900/60 group flex flex-col justify-between"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`text-[10px] uppercase font-bold tracking-[0.2em] px-2.5 py-0.5 rounded-full border flex items-center space-x-1.5 ${badgeColor}`}
                  >
                    {categoryIcon}
                    <span>{sample.category}</span>
                  </span>
                  <span className="text-xs font-mono text-zinc-400 uppercase font-semibold bg-zinc-950 px-2 py-0.5 rounded border border-zinc-800">
                    {sample.language}
                  </span>
                </div>

                <h3 className="text-sm font-semibold text-white group-hover:text-amber-300 transition-colors">
                  {sample.title}
                </h3>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  {sample.description}
                </p>
              </div>

              {/* Code Snippet Teaser */}
              <div className="bg-[#060606] rounded-xl p-3 font-mono text-xs text-zinc-300 border border-zinc-900 overflow-hidden line-clamp-3">
                {sample.sampleError || sample.code}
              </div>

              <div className="flex items-center justify-between pt-2 text-xs font-medium text-amber-400 group-hover:translate-x-0.5 transition-transform">
                <span>Load into Editor</span>
                <ArrowRight className="w-4 h-4" />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
