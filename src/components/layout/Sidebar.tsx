import React from "react";
import {
  LayoutGrid,
  TerminalSquare,
  FolderOpen,
  Clock,
  FileWarning,
  Sparkles,
  SlidersHorizontal,
  PanelLeftClose,
  PanelLeftOpen,
  X,
} from "lucide-react";
import { NavSection, UserSettings } from "../../types";

interface SidebarProps {
  activeSection: NavSection;
  onSelectSection: (section: NavSection) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  scanCount: number;
  projectCount: number;
  settings: UserSettings;
}

const NAV_ITEMS: {
  id: NavSection;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: "dashboard", label: "Overview", icon: LayoutGrid },
  { id: "analysis", label: "Code Analyzer", icon: TerminalSquare },
  { id: "projects", label: "Projects", icon: FolderOpen },
  { id: "history", label: "Scan History", icon: Clock },
  { id: "reports", label: "Error Reports", icon: FileWarning },
  { id: "ai-suggestions", label: "AI Assistant", icon: Sparkles },
  { id: "settings", label: "Settings", icon: SlidersHorizontal },
];

export const Sidebar: React.FC<SidebarProps> = ({
  activeSection,
  onSelectSection,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  scanCount,
  projectCount,
  settings,
}) => {
  const initials = (settings.userName || "D")
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const renderSidebarContent = (isMobile: boolean) => {
    const isCollapsed = !isMobile && collapsed;

    return (
      <div className="flex flex-col h-full bg-[#090F1D]/92 backdrop-blur-xl border-r border-[var(--border-hairline)] text-[var(--text-primary)] select-none">
        {/* Brand Header */}
        <div
          className={`h-16 flex items-center border-b border-[var(--border-hairline)] px-4 ${
            isCollapsed ? "justify-center" : "justify-between"
          }`}
        >
          <button
            type="button"
            onClick={() => {
              onSelectSection("dashboard");
              if (isMobile) onCloseMobile();
            }}
            className="flex items-center gap-3 text-left cursor-pointer min-w-0 group"
          >
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#35C8F4] via-[#5C9DF6] to-[#9875F5] p-[1px] shrink-0 shadow-[0_0_22px_-4px_rgba(53,200,244,0.55)]">
              <div className="w-full h-full rounded-[11px] bg-[#070B14]/90 flex items-center justify-center">
                <svg
                  viewBox="0 0 24 24"
                  className="w-4 h-4"
                  fill="none"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <polyline points="8 9 4 12 8 15" stroke="#35C8F4" />
                  <polyline points="16 9 20 12 16 15" stroke="#9875F5" />
                  <line x1="13" y1="6" x2="11" y2="18" stroke="#F1F5FA" />
                </svg>
              </div>
            </div>
            {!isCollapsed && (
              <div className="min-w-0">
                <span className="font-display text-sm font-bold tracking-tight text-gradient block whitespace-nowrap truncate">
                  Code-Checker
                </span>
                <span className="font-mono text-[10px] tracking-[0.06em] text-[var(--text-secondary)] block whitespace-nowrap truncate">
                  Developer Cockpit
                </span>
              </div>
            )}
          </button>

          {isMobile ? (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close navigation menu"
              className="p-2 rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-white/5 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          ) : (
            !isCollapsed && (
              <button
                type="button"
                onClick={onToggleCollapse}
                aria-label="Collapse sidebar"
                title="Collapse sidebar"
                className="p-1.5 rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-white/5 transition-colors cursor-pointer"
              >
                <PanelLeftClose className="w-4 h-4" />
              </button>
            )
          )}
        </div>

        {/* Navigation Links */}
        <nav
          aria-label="Primary Sidebar Navigation"
          className="flex-1 px-3 py-5 space-y-1.5 overflow-y-auto"
        >
          {!isCollapsed && (
            <div className="px-3 pb-2 font-mono text-[10px] uppercase tracking-[0.14em] font-medium text-[var(--text-muted)]">
              Intelligence Suite
            </div>
          )}

          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectSection(item.id);
                  if (isMobile) onCloseMobile();
                }}
                aria-current={isActive ? "page" : undefined}
                title={isCollapsed ? item.label : undefined}
                className={`relative w-full flex items-center ${
                  isCollapsed ? "justify-center px-2" : "justify-between px-3"
                } py-2.5 rounded-xl text-xs sm:text-[13px] font-medium transition-all cursor-pointer whitespace-nowrap border ${
                  isActive
                    ? "bg-gradient-to-r from-[#35C8F4]/16 via-[#5C9DF6]/10 to-[#9875F5]/14 border-[#35C8F4]/35 text-[var(--text-primary)] shadow-[0_8px_24px_-12px_rgba(53,200,244,0.45)]"
                    : "border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-white/[0.04]"
                }`}
              >
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute left-0 top-2 bottom-2 w-[3px] rounded-r-full bg-gradient-to-b from-[#35C8F4] to-[#9875F5] shadow-[0_0_12px_rgba(53,200,244,0.85)]"
                  />
                )}

                <span className="flex items-center gap-2.5 min-w-0">
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      isActive ? "text-[#35C8F4]" : "text-[var(--text-muted)]"
                    }`}
                  />
                  {!isCollapsed && <span className="truncate">{item.label}</span>}
                </span>

                {!isCollapsed && item.id === "history" && scanCount > 0 && (
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-mono tabular-nums border ${
                      isActive
                        ? "bg-[#35C8F4]/15 border-[#35C8F4]/40 text-[#35C8F4]"
                        : "bg-white/[0.04] border-[var(--border-hairline)] text-[var(--text-secondary)]"
                    }`}
                  >
                    {scanCount}
                  </span>
                )}
                {!isCollapsed && item.id === "projects" && projectCount > 0 && (
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-mono tabular-nums border ${
                      isActive
                        ? "bg-[#9875F5]/18 border-[#9875F5]/40 text-[#C4B0FF]"
                        : "bg-white/[0.04] border-[var(--border-hairline)] text-[var(--text-secondary)]"
                    }`}
                  >
                    {projectCount}
                  </span>
                )}
              </button>
            );
          })}

          {isCollapsed && (
            <button
              type="button"
              onClick={onToggleCollapse}
              aria-label="Expand sidebar"
              title="Expand sidebar"
              className="w-full flex items-center justify-center px-2 py-2.5 mt-2 rounded-xl text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-white/[0.04] transition-colors cursor-pointer"
            >
              <PanelLeftOpen className="w-4 h-4" />
            </button>
          )}
        </nav>

        {/* Engine Status Chip + User Profile Footer */}
        <div className="p-3 border-t border-[var(--border-hairline)] space-y-2.5">
          {!isCollapsed && (
            <div className="px-3 py-2 rounded-xl bg-[#0D1628]/90 border border-[var(--border-hairline)] flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <span
                  aria-hidden="true"
                  className="w-2 h-2 rounded-full bg-[#35D399] animate-pulse-dot shrink-0"
                />
                <span className="font-mono text-[11px] font-medium text-[var(--text-primary)] truncate">
                  engine ready
                </span>
              </div>
              <span className="font-mono text-[10px] text-[#35C8F4] shrink-0">
                Gemini AI
              </span>
            </div>
          )}

          <button
            type="button"
            onClick={() => {
              onSelectSection("settings");
              if (isMobile) onCloseMobile();
            }}
            className={`w-full flex items-center ${
              isCollapsed ? "justify-center" : "gap-2.5"
            } p-2 rounded-xl hover:bg-white/[0.05] transition-colors cursor-pointer text-left`}
            title="Profile & Settings"
          >
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#35C8F4] to-[#9875F5] text-[#070B14] flex items-center justify-center font-mono text-xs font-bold shrink-0 shadow-[0_0_16px_-4px_rgba(53,200,244,0.5)]">
              {initials}
            </div>
            {!isCollapsed && (
              <div className="min-w-0 flex-1">
                <div className="text-xs font-semibold text-[var(--text-primary)] truncate">
                  {settings.userName}
                </div>
                <div className="text-[11px] text-[var(--text-secondary)] truncate font-mono">
                  {settings.userEmail || settings.userRole}
                </div>
              </div>
            )}
          </button>
        </div>
      </div>
    );
  };

  return (
    <>
      <aside
        className={`hidden lg:block shrink-0 transition-[width] duration-200 ease-out ${
          collapsed ? "w-[72px]" : "w-64"
        }`}
      >
        <div className="sticky top-0 h-screen">{renderSidebarContent(false)}</div>
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            onClick={onCloseMobile}
            className="fixed inset-0 bg-[#04070F]/80 backdrop-blur-xs"
            aria-hidden="true"
          />
          <aside className="relative z-10 w-64 max-w-[82vw] h-full">
            {renderSidebarContent(true)}
          </aside>
        </div>
      )}
    </>
  );
};
