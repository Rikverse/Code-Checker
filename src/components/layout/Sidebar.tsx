import React from "react";
import {
  LayoutDashboard,
  Code2,
  History,
  FileBarChart2,
  Settings,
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
  settings: UserSettings;
}

const NAV_ITEMS: {
  id: NavSection;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "analysis", label: "Code Analysis", icon: Code2 },
  { id: "history", label: "Scan History", icon: History },
  { id: "reports", label: "Reports", icon: FileBarChart2 },
  { id: "settings", label: "Settings", icon: Settings },
];

export const Sidebar: React.FC<SidebarProps> = ({
  activeSection,
  onSelectSection,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  scanCount,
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
      <div className="flex flex-col h-full bg-[#0D121D] border-r border-slate-800/90 text-slate-300 select-none">
        {/* Brand Header */}
        <div
          className={`h-16 flex items-center border-b border-slate-800/80 px-4 ${
            isCollapsed ? "justify-center" : "justify-between"
          }`}
        >
          <button
            onClick={() => {
              onSelectSection("dashboard");
              if (isMobile) onCloseMobile();
            }}
            className="flex items-center gap-2.5 text-left cursor-pointer min-w-0"
          >
            {/* Geometric Code-Checker Mark */}
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-600 to-violet-600 flex items-center justify-center shrink-0 shadow-sm">
              <svg
                viewBox="0 0 24 24"
                className="w-4 h-4 text-white"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <polyline points="8 9 4 12 8 15" />
                <polyline points="16 9 20 12 16 15" />
                <line x1="13" y1="6" x2="11" y2="18" />
              </svg>
            </div>
            {!isCollapsed && (
              <span className="text-sm font-semibold tracking-tight text-slate-100 whitespace-nowrap truncate">
                Code-Checker
              </span>
            )}
          </button>

          {isMobile ? (
            <button
              onClick={onCloseMobile}
              aria-label="Close navigation menu"
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800/70 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          ) : (
            !isCollapsed && (
              <button
                onClick={onToggleCollapse}
                aria-label="Collapse sidebar"
                title="Collapse sidebar"
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800/70 transition-colors cursor-pointer"
              >
                <PanelLeftClose className="w-4 h-4" />
              </button>
            )
          )}
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {!isCollapsed && (
            <div className="px-2.5 pb-2 text-[11px] font-medium text-slate-500">
              Workspace
            </div>
          )}
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  onSelectSection(item.id);
                  if (isMobile) onCloseMobile();
                }}
                title={isCollapsed ? item.label : undefined}
                className={`w-full flex items-center ${
                  isCollapsed ? "justify-center px-2" : "justify-between px-3"
                } py-2.5 rounded-lg text-xs sm:text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  isActive
                    ? "bg-blue-600/15 text-blue-300 border border-blue-500/25"
                    : "text-slate-400 hover:text-slate-100 hover:bg-slate-800/60 border border-transparent"
                }`}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      isActive ? "text-blue-400" : "text-slate-400"
                    }`}
                  />
                  {!isCollapsed && <span className="truncate">{item.label}</span>}
                </span>

                {!isCollapsed && item.id === "history" && scanCount > 0 && (
                  <span className="text-[11px] font-mono tabular-nums text-slate-400">
                    {scanCount}
                  </span>
                )}
              </button>
            );
          })}

          {isCollapsed && (
            <button
              onClick={onToggleCollapse}
              aria-label="Expand sidebar"
              title="Expand sidebar"
              className="w-full flex items-center justify-center px-2 py-2.5 mt-2 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800/60 transition-colors cursor-pointer"
            >
              <PanelLeftOpen className="w-4 h-4" />
            </button>
          )}
        </nav>

        {/* User Profile Footer */}
        <div className="p-3 border-t border-slate-800/80">
          <button
            onClick={() => {
              onSelectSection("settings");
              if (isMobile) onCloseMobile();
            }}
            className={`w-full flex items-center ${
              isCollapsed ? "justify-center" : "gap-2.5"
            } p-2 rounded-lg hover:bg-slate-800/60 transition-colors cursor-pointer text-left`}
            title="Profile & Settings"
          >
            <div className="w-8 h-8 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center text-xs font-semibold text-blue-300 shrink-0">
              {initials}
            </div>
            {!isCollapsed && (
              <div className="min-w-0 flex-1">
                <div className="text-xs font-medium text-slate-200 truncate">
                  {settings.userName}
                </div>
                <div className="text-[11px] text-slate-500 truncate">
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
      {/* Desktop Collapsible Sidebar */}
      <aside
        className={`hidden lg:block shrink-0 transition-[width] duration-200 ease-out ${
          collapsed ? "w-[68px]" : "w-64"
        }`}
      >
        <div className="sticky top-0 h-screen">{renderSidebarContent(false)}</div>
      </aside>

      {/* Mobile / Tablet Slide-over Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            onClick={onCloseMobile}
            className="fixed inset-0 bg-black/70"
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
