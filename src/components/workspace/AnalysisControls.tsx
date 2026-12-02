import React from "react";
import { Bug, BookOpen, Terminal, Layers } from "lucide-react";
import { AnalysisMode, CodeSample, ExplanationLevel } from "../../types";
import { SAMPLE_CODES } from "../../data/samples";

interface AnalysisControlsProps {
  mode: AnalysisMode;
  onModeChange: (mode: AnalysisMode) => void;
  level: ExplanationLevel;
  onLevelChange: (level: ExplanationLevel) => void;
  onSelectSample: (sample: CodeSample) => void;
}

export const AnalysisControls: React.FC<AnalysisControlsProps> = ({
  mode,
  onModeChange,
  level,
  onLevelChange,
  onSelectSample,
}) => {
  return (
    <div className="bg-[#111827] border border-slate-800/90 rounded-xl p-3 flex flex-wrap items-center justify-between gap-3">
      {/* Segmented Mode Switcher */}
      <div
        role="tablist"
        aria-label="Analysis Mode"
        className="flex items-center gap-1 bg-[#0B0F17] p-1 rounded-lg border border-slate-800/80 overflow-x-auto max-w-full"
      >
        <button
          role="tab"
          aria-selected={mode === "debugger"}
          onClick={() => onModeChange("debugger")}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
            mode === "debugger"
              ? "bg-blue-600/20 text-blue-300 border border-blue-500/30"
              : "text-slate-400 hover:text-slate-200 border border-transparent"
          }`}
        >
          <Bug className="w-3.5 h-3.5" />
          <span>Bug & Quality Scan</span>
        </button>

        <button
          role="tab"
          aria-selected={mode === "explainer"}
          onClick={() => onModeChange("explainer")}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
            mode === "explainer"
              ? "bg-violet-600/20 text-violet-300 border border-violet-500/30"
              : "text-slate-400 hover:text-slate-200 border border-transparent"
          }`}
        >
          <BookOpen className="w-3.5 h-3.5" />
          <span>Line-by-Line Explainer</span>
        </button>

        <button
          role="tab"
          aria-selected={mode === "terminal"}
          onClick={() => onModeChange("terminal")}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
            mode === "terminal"
              ? "bg-blue-600/20 text-blue-300 border border-blue-500/30"
              : "text-slate-400 hover:text-slate-200 border border-transparent"
          }`}
        >
          <Terminal className="w-3.5 h-3.5" />
          <span>Terminal Translator</span>
        </button>
      </div>

      {/* Right Contextual Controls: Explanation Depth & Quick Sample Loader */}
      <div className="flex flex-wrap items-center gap-2.5">
        {mode === "explainer" && (
          <div className="flex items-center gap-2 bg-[#0B0F17] border border-slate-800 rounded-lg px-2.5 py-1.5">
            <label
              htmlFor="depth-select"
              className="text-[11px] font-medium text-slate-400 whitespace-nowrap"
            >
              Depth:
            </label>
            <select
              id="depth-select"
              value={level}
              onChange={(e) => onLevelChange(e.target.value as ExplanationLevel)}
              className="bg-transparent text-xs font-medium text-slate-200 focus:outline-none cursor-pointer"
            >
              <option value="beginner" className="bg-[#111827] text-slate-200">
                Beginner (ELI5)
              </option>
              <option
                value="intermediate"
                className="bg-[#111827] text-slate-200"
              >
                Intermediate
              </option>
              <option value="detailed" className="bg-[#111827] text-slate-200">
                Detailed
              </option>
            </select>
          </div>
        )}

        <div className="flex items-center gap-1.5 bg-[#0B0F17] border border-slate-800 rounded-lg px-2.5 py-1.5">
          <Layers className="w-3.5 h-3.5 text-violet-400 shrink-0" />
          <label htmlFor="sample-loader" className="sr-only">
            Load Starter Template
          </label>
          <select
            id="sample-loader"
            defaultValue=""
            onChange={(e) => {
              const found = SAMPLE_CODES.find((s) => s.id === e.target.value);
              if (found) {
                onSelectSample(found);
              }
              e.target.value = "";
            }}
            className="bg-transparent text-xs font-medium text-slate-300 focus:outline-none cursor-pointer max-w-[190px]"
          >
            <option value="" disabled className="bg-[#111827] text-slate-400">
              Load starter sample...
            </option>
            {SAMPLE_CODES.map((sample) => (
              <option
                key={sample.id}
                value={sample.id}
                className="bg-[#111827] text-slate-200"
              >
                [{sample.language.toUpperCase()}] {sample.title}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
};
