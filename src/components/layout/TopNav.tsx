import React from "react";
import { Menu, Plus, Download, ChevronRight } from "lucide-react";
import { NavSection } from "../../types";
import { GlobalProgressBar } from "../ui/GlobalProgressBar";

interface TopNavProps {
  activeSection: NavSection;
  onOpenMobileMenu: () => void;
  onStartNewAnalysis: () => void;
  onExportZip: () => void;
  isExporting: boolean;
  isAnalyzing: boolean;
  analysisStepIndex: number;
}

const SECTION_TITLES: Record<NavSection, string> = {
  dashboard: "Overview",
  analysis: "Code Analyzer",
  projects: "Projects",
  history: "Scan History",
  reports: "Error Reports",
  "ai-suggestions": "AI Assistant",
  settings: "Settings",
};

export const TopNav: React.FC<TopNavProps> = ({
  activeSection,
  onOpenMobileMenu,
  onStartNewAnalysis,
  onExportZip,
  isExporting,
  isAnalyzing,
  analysisStepIndex,
}) => {
  return (
    <header className="relative h-16 bg-[#0C1220]/95 backdrop-blur-sm border-b border-[#243249] px-4 sm:px-8 flex items-center justify-between gap-4 sticky top-0 z-30">
      <GlobalProgressBar
        isActive={isAnalyzing || isExporting}
        stepIndex={isAnalyzing ? analysisStepIndex : 1}
        label={
          isAnalyzing
            ? "Analyzing code in background"
            : "Preparing project archive"
        }
      />

      {/* Left: Mobile Drawer Toggle & Breadcrumb */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="lg:hidden p-2 rounded-lg text-[#94A3B8] hover:text-[#F1F5FA] hover:bg-[#172235] transition-colors cursor-pointer shrink-0"
        >
          <Menu className="w-4 h-4" />
        </button>

        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-2 text-xs min-w-0"
        >
          <span className="font-mono uppercase tracking-[0.08em] text-[#94A3B8] whitespace-nowrap hidden sm:inline">
            Workspace
          </span>
          <ChevronRight className="w-3.5 h-3.5 text-[#64748B] hidden sm:inline shrink-0" />
          <span className="font-display text-sm font-semibold text-[#F1F5FA] truncate">
            {SECTION_TITLES[activeSection]}
          </span>
        </nav>
      </div>

      {/* Right: Actions */}
      <div className="flex items-center gap-2.5 shrink-0">
        <button
          type="button"
          onClick={onExportZip}
          disabled={isExporting}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-[#111A2A] hover:bg-[#172235] text-[#F1F5FA] border border-[#243249] transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0"
          title="Download project source archive (.zip)"
        >
          <Download className="w-3.5 h-3.5 text-[#94A3B8]" />
          <span className="hidden sm:inline">
            {isExporting ? "Exporting..." : "Export Zip"}
          </span>
        </button>

        {activeSection !== "analysis" && (
          <button
            type="button"
            onClick={onStartNewAnalysis}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-[#35C8F4] hover:bg-[#5AD3F7] text-[#090E18] transition-colors cursor-pointer whitespace-nowrap shrink-0 glow-cyan-subtle"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Analyze New Code</span>
          </button>
        )}
      </div>
    </header>
  );
};
