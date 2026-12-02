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
    <div className="panel-surface rounded-xl p-3 flex flex-wrap items-center justify-between gap-3">
      {/* Mode Segmented Switcher */}
      <div
        role="tablist"
        aria-label="Analysis Mode"
        className="flex items-center gap-1 bg-[#0C1220] p-1 rounded-lg border border-[#243249] overflow-x-auto max-w-full"
      >
        <button
          role="tab"
          aria-selected={mode === "debugger"}
          onClick={() => onModeChange("debugger")}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
            mode === "debugger"
              ? "bg-[#172235] text-[#F1F5FA] border border-[#35C8F4]/30"
              : "text-[#94A3B8] hover:text-[#F1F5FA] border border-transparent"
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
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
            mode === "explainer"
              ? "bg-[#172235] text-[#F1F5FA] border border-[#9875F5]/35"
              : "text-[#94A3B8] hover:text-[#F1F5FA] border border-transparent"
          }`}
        >
          <BookOpen
            className={`w-3.5 h-3.5 ${
              mode === "explainer" ? "text-[#9875F5]" : ""
            }`}
          />
          <span>Line-by-Line Explainer</span>
        </button>

        <button
          role="tab"
          aria-selected={mode === "terminal"}
          onClick={() => onModeChange("terminal")}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
            mode === "terminal"
              ? "bg-[#172235] text-[#F1F5FA] border border-[#35D399]/30"
              : "text-[#94A3B8] hover:text-[#F1F5FA] border border-transparent"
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
      <div className="flex flex-wrap items-center gap-2.5">
        {mode === "explainer" && (
          <div className="flex items-center gap-2 bg-[#0C1220] border border-[#243249] rounded-lg px-2.5 py-1.5">
            <label
              htmlFor="depth-select"
              className="font-mono text-[11px] uppercase tracking-wider text-[#94A3B8] whitespace-nowrap"
            >
              Depth:
            </label>
            <select
              id="depth-select"
              value={level}
              onChange={(e) => onLevelChange(e.target.value as ExplanationLevel)}
              className="bg-transparent text-xs font-medium text-[#F1F5FA] focus:outline-none cursor-pointer"
            >
              <option value="beginner" className="bg-[#0C1220] text-[#F1F5FA]">
                Beginner (ELI5)
              </option>
              <option
                value="intermediate"
                className="bg-[#0C1220] text-[#F1F5FA]"
              >
                Intermediate
              </option>
              <option value="detailed" className="bg-[#0C1220] text-[#F1F5FA]">
                Detailed
              </option>
            </select>
          </div>
        )}

        <div className="flex items-center gap-1.5 bg-[#0C1220] border border-[#243249] rounded-lg px-2.5 py-1.5">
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
            className="bg-transparent text-xs font-medium text-[#F1F5FA] focus:outline-none cursor-pointer max-w-[200px]"
          >
            <option value="" disabled className="bg-[#0C1220] text-[#94A3B8]">
              Load starter sample...
            </option>
            {SAMPLE_CODES.map((sample) => (
              <option
                key={sample.id}
                value={sample.id}
                className="bg-[#0C1220] text-[#F1F5FA]"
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
