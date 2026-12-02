import React from "react";
import {
  Code2,
  Bug,
  Terminal,
  Download,
  BookOpen,
  Sparkles,
  Layers,
} from "lucide-react";
import { TabType, ExplanationLevel } from "../types";

interface NavbarProps {
  activeTab: TabType;
  setActiveTab: (tab: TabType) => void;
  level: ExplanationLevel;
  setLevel: (level: ExplanationLevel) => void;
  onExportZip: () => void;
  isExporting: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  level,
  setLevel,
  onExportZip,
  isExporting,
}) => {
  return (
    <header className="bg-[#080808]/90 backdrop-blur-md border-b border-zinc-900 text-zinc-200 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand Logo & Tagline */}
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-zinc-900 border border-zinc-800 rounded-xl shadow-inner flex items-center justify-center">
              <Code2 className="w-5 h-5 text-amber-400" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="font-serif italic text-xl tracking-wider text-white">
                  CODELENS
                </span>
                <span className="text-[10px] uppercase tracking-[0.2em] font-semibold bg-amber-950/30 text-amber-400 border border-amber-800/40 px-2 py-0.5 rounded-full">
                  AI Educator
                </span>
              </div>
              <p className="text-[11px] text-zinc-500 hidden sm:block">
                Don't just run your code. Understand it.
              </p>
            </div>
          </div>

          {/* Core Feature Tabs */}
          <nav className="flex items-center space-x-1 sm:space-x-1.5 bg-zinc-950 p-1 rounded-xl border border-zinc-900">
            <button
              onClick={() => setActiveTab("explainer")}
              className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                activeTab === "explainer"
                  ? "bg-amber-500/10 text-amber-300 border border-amber-500/30 shadow-[0_0_12px_rgba(245,158,11,0.15)]"
                  : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900/60"
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Explainer</span>
            </button>

            <button
              onClick={() => setActiveTab("debugger")}
              className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                activeTab === "debugger"
                  ? "bg-rose-950/40 text-rose-300 border border-rose-800/40 shadow-[0_0_12px_rgba(244,63,94,0.15)]"
                  : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900/60"
              }`}
            >
              <Bug className="w-3.5 h-3.5" />
              <span>Debugger</span>
            </button>

            <button
              onClick={() => setActiveTab("terminal")}
              className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                activeTab === "terminal"
                  ? "bg-amber-950/50 text-amber-200 border border-amber-700/40 shadow-[0_0_12px_rgba(217,119,6,0.15)]"
                  : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900/60"
              }`}
            >
              <Terminal className="w-3.5 h-3.5" />
              <span className="hidden xs:inline">Terminal</span>
              <span>Error</span>
            </button>

            <button
              onClick={() => setActiveTab("samples")}
              className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                activeTab === "samples"
                  ? "bg-emerald-950/40 text-emerald-300 border border-emerald-800/40 shadow-[0_0_12px_rgba(16,185,129,0.15)]"
                  : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900/60"
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Examples</span>
            </button>
          </nav>

          {/* Right Action Tools */}
          <div className="flex items-center space-x-2 sm:space-x-3">
            {/* Level Selector */}
            <div className="hidden lg:flex items-center space-x-1.5 bg-zinc-950 px-2.5 py-1 rounded-lg border border-zinc-900 text-xs">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span className="text-zinc-500 font-medium">Depth:</span>
              <select
                value={level}
                onChange={(e) => setLevel(e.target.value as ExplanationLevel)}
                className="bg-transparent text-zinc-200 font-medium focus:outline-none cursor-pointer"
              >
                <option value="beginner" className="bg-zinc-900 text-zinc-200">
                  Beginner (ELI5)
                </option>
                <option value="intermediate" className="bg-zinc-900 text-zinc-200">
                  Intermediate
                </option>
                <option value="detailed" className="bg-zinc-900 text-zinc-200">
                  Detailed
                </option>
              </select>
            </div>

            {/* Export Project Zip */}
            <button
              onClick={onExportZip}
              disabled={isExporting}
              className="flex items-center space-x-1.5 bg-zinc-900 hover:bg-zinc-800 text-zinc-300 hover:text-white px-3 py-1.5 rounded-lg text-xs font-medium border border-zinc-800 transition-all cursor-pointer disabled:opacity-50"
              title="Download full project archive (.zip)"
            >
              <Download className="w-3.5 h-3.5 text-amber-400" />
              <span className="hidden sm:inline">Export Zip</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
