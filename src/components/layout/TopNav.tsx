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
    <header className="relative h-16 bg-[#070B14]/75 backdrop-blur-xl border-b border-[var(--border-hairline)] px-4 sm:px-8 flex items-center justify-between gap-3 sticky top-0 z-30">
      <GlobalProgressBar
        isActive={isAnalyzing || isExporting}
        stepIndex={isAnalyzing ? analysisStepIndex : 1}
        label={
          isAnalyzing
            ? "Analyzing code in background"
            : "Preparing project archive"
        }
      />

      {/* Left: Mobile Drawer Toggle & Breadcrumb Pill */}
      <div className="flex items-center gap-2.5 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="lg:hidden p-2 rounded-xl text-[var(--text-secondary)] hover:text-[var(--text-primary)] bg-[#0F1728]/80 border border-[var(--border-hairline)] transition-colors cursor-pointer shrink-0"
        >
          <Menu className="w-4 h-4" />
        </button>

        <nav
          aria-label="Breadcrumb"
          className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#0F1728]/85 border border-[var(--border-hairline)] text-xs min-w-0 max-w-full shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]"
        >
          <span className="font-mono uppercase tracking-[0.08em] text-[10px] text-[var(--text-secondary)] whitespace-nowrap hidden sm:inline">
            Workspace
          </span>
          <ChevronRight className="w-3.5 h-3.5 text-[#35C8F4] hidden sm:inline shrink-0" />
          <span className="font-display text-xs sm:text-sm font-semibold text-[var(--text-primary)] truncate">
            {SECTION_TITLES[activeSection]}
          </span>
        </nav>
      </div>

      {/* Right: Actions */}
      <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
        <button
          type="button"
          onClick={onExportZip}
          disabled={isExporting}
          className="btn-ghost inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0"
          title="Download project source archive (.zip)"
        >
          <Download className="w-3.5 h-3.5 text-[var(--text-secondary)]" />
          <span className="hidden sm:inline">
            {isExporting ? "Exporting..." : "Export Zip"}
          </span>
        </button>

        {activeSection !== "analysis" && (
          <button
            type="button"
            onClick={onStartNewAnalysis}
            className="btn-brand inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs cursor-pointer whitespace-nowrap shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            <span className="hidden xs:inline sm:inline">Analyze New Code</span>
            <span className="xs:hidden sm:hidden">Analyze</span>
          </button>
        )}
      </div>
    </header>
  );
};
