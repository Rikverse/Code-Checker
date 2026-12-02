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
      <div className="flex flex-col h-full bg-[#0C1220] border-r border-[#243249] text-[#F1F5FA] select-none">
        {/* Brand Header */}
        <div
          className={`h-16 flex items-center border-b border-[#243249] px-4 ${
            isCollapsed ? "justify-center" : "justify-between"
          }`}
        >
          <button
            type="button"
            onClick={() => {
              onSelectSection("dashboard");
              if (isMobile) onCloseMobile();
            }}
            className="flex items-center gap-2.5 text-left cursor-pointer min-w-0"
          >
            <div className="w-8 h-8 rounded-lg bg-[#172235] border border-[#35C8F4]/30 flex items-center justify-center shrink-0 glow-cyan-subtle">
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
            {!isCollapsed && (
              <span className="font-display text-sm font-bold tracking-tight text-[#F1F5FA] whitespace-nowrap truncate">
                Code-Checker
              </span>
            )}
          </button>

          {isMobile ? (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close navigation menu"
              className="p-1.5 rounded-lg text-[#94A3B8] hover:text-[#F1F5FA] hover:bg-[#172235] transition-colors cursor-pointer"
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
                className="p-1.5 rounded-lg text-[#94A3B8] hover:text-[#F1F5FA] hover:bg-[#172235] transition-colors cursor-pointer"
              >
                <PanelLeftClose className="w-4 h-4" />
              </button>
            )
          )}
        </div>

        {/* Navigation Links */}
        <nav
          aria-label="Primary Sidebar Navigation"
          className="flex-1 px-3 py-5 space-y-1 overflow-y-auto"
        >
          {!isCollapsed && (
            <div className="px-2.5 pb-2 font-mono text-[10px] uppercase tracking-[0.12em] font-medium text-[#64748B]">
              Intelligence Platform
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
                title={isCollapsed ? item.label : undefined}
                className={`w-full flex items-center ${
                  isCollapsed ? "justify-center px-2" : "justify-between px-3"
                } py-2.5 rounded-lg text-xs sm:text-[13px] font-medium transition-all cursor-pointer whitespace-nowrap border ${
                  isActive
                    ? "bg-[#172235] border-[#35C8F4]/30 text-[#F1F5FA] shadow-sm"
                    : "border-transparent text-[#94A3B8] hover:text-[#F1F5FA] hover:bg-[#111A2A]"
                }`}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      isActive ? "text-[#35C8F4]" : "text-[#64748B]"
                    }`}
                  />
                  {!isCollapsed && <span className="truncate">{item.label}</span>}
                </span>

                {!isCollapsed && item.id === "history" && scanCount > 0 && (
                  <span
                    className={`text-[11px] font-mono tabular-nums ${
                      isActive ? "text-[#35C8F4]" : "text-[#64748B]"
                    }`}
                  >
                    {scanCount}
                  </span>
                )}
                {!isCollapsed && item.id === "projects" && projectCount > 0 && (
                  <span
                    className={`text-[11px] font-mono tabular-nums ${
                      isActive ? "text-[#9875F5]" : "text-[#64748B]"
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
              className="w-full flex items-center justify-center px-2 py-2.5 mt-2 rounded-lg text-[#94A3B8] hover:text-[#F1F5FA] hover:bg-[#172235] transition-colors cursor-pointer"
            >
              <PanelLeftOpen className="w-4 h-4" />
            </button>
          )}
        </nav>

        {/* User Profile Footer */}
        <div className="p-3 border-t border-[#243249]">
          <button
            type="button"
            onClick={() => {
              onSelectSection("settings");
              if (isMobile) onCloseMobile();
            }}
            className={`w-full flex items-center ${
              isCollapsed ? "justify-center" : "gap-2.5"
            } p-2 rounded-lg hover:bg-[#172235] transition-colors cursor-pointer text-left`}
            title="Profile & Settings"
          >
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#35C8F4]/20 to-[#9875F5]/25 border border-[#35C8F4]/30 text-[#F1F5FA] flex items-center justify-center font-mono text-xs font-semibold shrink-0">
              {initials}
            </div>
            {!isCollapsed && (
              <div className="min-w-0 flex-1">
                <div className="text-xs font-semibold text-[#F1F5FA] truncate">
                  {settings.userName}
                </div>
                <div className="text-[11px] text-[#94A3B8] truncate font-mono">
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
          collapsed ? "w-[68px]" : "w-64"
        }`}
      >
        <div className="sticky top-0 h-screen">{renderSidebarContent(false)}</div>
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            onClick={onCloseMobile}
            className="fixed inset-0 bg-[#05080F]/70"
            aria-hidden="true"
          />
          <aside className="relative z-10 w-64 max-w-[80vw] h-full">
            {renderSidebarContent(true)}
          </aside>
        </div>
      )}
    </>
  );
};
