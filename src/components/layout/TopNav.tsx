import React from "react";
import { Menu, Plus, Download, ChevronRight } from "lucide-react";
import { NavSection } from "../../types";

interface TopNavProps {
  activeSection: NavSection;
  onOpenMobileMenu: () => void;
  onStartNewAnalysis: () => void;
  onExportZip: () => void;
  isExporting: boolean;
}

const SECTION_TITLES: Record<NavSection, string> = {
  dashboard: "Dashboard",
  analysis: "Code Analysis",
  history: "Scan History",
  reports: "Reports",
  settings: "Settings",
};

export const TopNav: React.FC<TopNavProps> = ({
  activeSection,
  onOpenMobileMenu,
  onStartNewAnalysis,
  onExportZip,
  isExporting,
}) => {
  return (
    <header className="h-16 bg-[#0B0F17]/95 border-b border-slate-800/90 px-4 sm:px-6 flex items-center justify-between gap-4 sticky top-0 z-30">
      {/* Left: Mobile Drawer Toggle & Contextual Breadcrumb */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="lg:hidden p-2 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-800/70 transition-colors cursor-pointer shrink-0"
        >
          <Menu className="w-4 h-4" />
        </button>

        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-1.5 text-xs sm:text-sm min-w-0"
        >
          <span className="text-slate-500 whitespace-nowrap hidden sm:inline">
            Workspace
          </span>
          <ChevronRight className="w-3.5 h-3.5 text-slate-600 hidden sm:inline shrink-0" />
          <span className="font-semibold text-slate-100 truncate">
            {SECTION_TITLES[activeSection]}
          </span>
        </nav>
      </div>

      {/* Right: Primary Actions */}
      <div className="flex items-center gap-2.5 shrink-0">
        <button
          onClick={onExportZip}
          disabled={isExporting}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-[#111827] hover:bg-slate-800 text-slate-300 border border-slate-800 transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0"
          title="Download project source archive (.zip)"
        >
          <Download className="w-3.5 h-3.5 text-slate-400" />
          <span className="hidden sm:inline">
            {isExporting ? "Exporting..." : "Export Zip"}
          </span>
        </button>

        {activeSection !== "analysis" && (
          <button
            onClick={onStartNewAnalysis}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-gradient-to-r from-blue-600 to-violet-600 hover:from-blue-500 hover:to-violet-500 text-white transition-all cursor-pointer whitespace-nowrap shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New Analysis</span>
          </button>
        )}
      </div>
    </header>
  );
};
