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
    <div className="panel-surface rounded-2xl p-3 sm:p-3.5 flex flex-wrap items-center justify-between gap-3">
      {/* Mode Segmented Switcher with Per-Mode Glow */}
      <div
        role="tablist"
        aria-label="Analysis Mode"
        className="flex flex-wrap items-center gap-1.5 bg-[#090F1D]/90 p-1 rounded-xl border border-[var(--border-hairline)] max-w-full"
      >
        <button
          role="tab"
          aria-selected={mode === "debugger"}
          onClick={() => onModeChange("debugger")}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer whitespace-nowrap shrink-0 border ${
            mode === "debugger"
              ? "bg-gradient-to-r from-[#35C8F4]/18 to-[#35C8F4]/6 text-[var(--text-primary)] border-[#35C8F4]/45 shadow-[0_0_20px_-6px_rgba(53,200,244,0.65)]"
              : "text-[var(--text-secondary)] hover:text-[var(--text-primary)] border-transparent hover:bg-white/[0.03]"
          }`}
        >
          <Bug
            className={`w-3.5 h-3.5 ${
              mode === "debugger" ? "text-[#35C8F4]" : ""
            }`}
          />
          <span>Bug & Quality Scan</span>
        </button>

        <button
          role="tab"
          aria-selected={mode === "explainer"}
          onClick={() => onModeChange("explainer")}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer whitespace-nowrap shrink-0 border ${
            mode === "explainer"
              ? "bg-gradient-to-r from-[#9875F5]/20 to-[#9875F5]/6 text-[var(--text-primary)] border-[#9875F5]/45 shadow-[0_0_20px_-6px_rgba(152,117,245,0.65)]"
              : "text-[var(--text-secondary)] hover:text-[var(--text-primary)] border-transparent hover:bg-white/[0.03]"
          }`}
        >
          <BookOpen
            className={`w-3.5 h-3.5 ${
              mode === "explainer" ? "text-[#C4B0FF]" : ""
            }`}
          />
          <span>Line-by-Line Explainer</span>
        </button>

        <button
          role="tab"
          aria-selected={mode === "terminal"}
          onClick={() => onModeChange("terminal")}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer whitespace-nowrap shrink-0 border ${
            mode === "terminal"
              ? "bg-gradient-to-r from-[#35D399]/18 to-[#35D399]/6 text-[var(--text-primary)] border-[#35D399]/45 shadow-[0_0_20px_-6px_rgba(53,211,153,0.6)]"
              : "text-[var(--text-secondary)] hover:text-[var(--text-primary)] border-transparent hover:bg-white/[0.03]"
          }`}
        >
          <Terminal
            className={`w-3.5 h-3.5 ${
              mode === "terminal" ? "text-[#35D399]" : ""
            }`}
          />
          <span>Terminal Translator</span>
        </button>
      </div>

      {/* Contextual Depth & Sample Controls */}
      <div className="flex flex-wrap items-center gap-2.5 max-w-full">
        {mode === "explainer" && (
          <div className="flex items-center gap-2 bg-[#090F1D]/90 border border-[var(--border-hairline)] rounded-xl px-2.5 py-1.5">
            <label
              htmlFor="depth-select"
              className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-secondary)] whitespace-nowrap"
            >
              Depth
            </label>
            <select
              id="depth-select"
              value={level}
              onChange={(e) => onLevelChange(e.target.value as ExplanationLevel)}
              className="cockpit-select bg-transparent text-xs font-medium text-[var(--text-primary)] focus:outline-none cursor-pointer"
            >
              <option value="beginner" className="bg-[#090F1D] text-[#F1F5FA]">
                Beginner (ELI5)
              </option>
              <option
                value="intermediate"
                className="bg-[#090F1D] text-[#F1F5FA]"
              >
                Intermediate
              </option>
              <option value="detailed" className="bg-[#090F1D] text-[#F1F5FA]">
                Detailed
              </option>
            </select>
          </div>
        )}

        <div className="flex items-center gap-1.5 bg-[#090F1D]/90 border border-[var(--border-hairline)] rounded-xl px-2.5 py-1.5 max-w-full">
          <Layers className="w-3.5 h-3.5 text-[#35C8F4] shrink-0" />
          <label htmlFor="sample-loader" className="sr-only">
            Load Starter Sample
          </label>
          <select
            id="sample-loader"
            defaultValue=""
            onChange={(e) => {
              const found = SAMPLE_CODES.find((s) => s.id === e.target.value);
              if (found) onSelectSample(found);
              e.target.value = "";
            }}
            className="cockpit-select bg-transparent text-xs font-medium text-[var(--text-primary)] focus:outline-none cursor-pointer max-w-[185px] sm:max-w-[220px] truncate"
          >
            <option value="" disabled className="bg-[#090F1D] text-[#A6B7CE]">
              Load starter sample...
            </option>
            {SAMPLE_CODES.map((sample) => (
              <option
                key={sample.id}
                value={sample.id}
                className="bg-[#090F1D] text-[#F1F5FA]"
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
