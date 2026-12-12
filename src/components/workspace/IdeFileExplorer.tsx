import React, { useState } from "react";
import {
  FileCode2,
  FolderOpen,
  ChevronRight,
  ChevronDown,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
} from "lucide-react";
import { CodeSample, ProjectItem } from "../../types";
import { SAMPLE_CODES } from "../../data/samples";

interface IdeFileExplorerProps {
  activeFileName: string;
  projects: ProjectItem[];
  onOpenProject: (project: ProjectItem) => void;
  onSelectSample: (sample: CodeSample) => void;
  onUploadClick: () => void;
}

export const IdeFileExplorer: React.FC<IdeFileExplorerProps> = ({
  activeFileName,
  projects,
  onOpenProject,
  onSelectSample,
  onUploadClick,
}) => {
  const [collapsed, setCollapsed] = useState(false);
  const [projectsOpen, setProjectsOpen] = useState(true);
  const [samplesOpen, setSamplesOpen] = useState(true);

  if (collapsed) {
    return (
      <div className="hidden md:flex flex-col items-center py-2.5 px-1.5 bg-[#0A101F] border-r border-[var(--border-hairline)] w-10 shrink-0">
        <button
          type="button"
          onClick={() => setCollapsed(false)}
          title="Open File Explorer"
          aria-label="Open File Explorer"
          className="p-1.5 rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-white/[0.05] transition-colors cursor-pointer"
        >
          <PanelLeftOpen className="w-3.5 h-3.5" />
        </button>
      </div>
    );
  }

  return (
    <aside
      aria-label="IDE File Explorer"
      className="hidden md:flex flex-col w-52 bg-[#0A101F] border-r border-[var(--border-hairline)] shrink-0 text-xs select-none overflow-hidden"
    >
      {/* Explorer Header */}
      <div className="px-3 py-2 border-b border-[var(--border-hairline)] flex items-center justify-between gap-2 bg-[#0F1728]/80">
        <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-[var(--text-secondary)] font-semibold">
          Explorer
        </span>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={onUploadClick}
            title="Upload file into workspace"
            aria-label="Upload file"
            className="p-1 rounded-md text-[var(--text-secondary)] hover:text-[#35C8F4] hover:bg-white/[0.05] transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setCollapsed(true)}
            title="Collapse Explorer"
            aria-label="Collapse Explorer"
            className="p-1 rounded-md text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-white/[0.05] transition-colors cursor-pointer"
          >
            <PanelLeftClose className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Tree Content */}
      <div className="flex-1 overflow-y-auto ide-scroll p-2 space-y-3">
        {/* Active Buffer */}
        <div>
          <div className="px-1.5 pb-1 font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
            Active File
          </div>
          <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-[#162138] border border-[#35C8F4]/35 text-[var(--text-primary)] font-mono text-[11px]">
            <FileCode2 className="w-3.5 h-3.5 text-[#35C8F4] shrink-0" />
            <span className="truncate">{activeFileName}</span>
          </div>
        </div>

        {/* Saved Projects */}
        <div>
          <button
            type="button"
            onClick={() => setProjectsOpen((o) => !o)}
            className="w-full flex items-center gap-1 px-1 py-1 text-[10px] font-mono uppercase tracking-wider text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            {projectsOpen ? (
              <ChevronDown className="w-3 h-3 shrink-0" />
            ) : (
              <ChevronRight className="w-3 h-3 shrink-0" />
            )}
            <FolderOpen className="w-3 h-3 text-[#C4B0FF] shrink-0" />
            <span className="truncate">Projects ({projects.length})</span>
          </button>

          {projectsOpen && (
            <div className="mt-1 space-y-0.5 pl-2">
              {projects.length === 0 ? (
                <div className="px-2 py-1.5 text-[11px] text-[var(--text-muted)] italic">
                  No saved files
                </div>
              ) : (
                projects.map((proj) => {
                  const isCurrent = proj.fileName === activeFileName;
                  return (
                    <button
                      key={proj.id}
                      type="button"
                      onClick={() => onOpenProject(proj)}
                      className={`w-full flex items-center gap-2 px-2 py-1.5 rounded-lg font-mono text-[11px] text-left transition-colors cursor-pointer ${
                        isCurrent
                          ? "bg-[#162138] text-[#35C8F4]"
                          : "text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-white/[0.04]"
                      }`}
                    >
                      <FileCode2 className="w-3 h-3 shrink-0 opacity-85" />
                      <span className="truncate">{proj.fileName}</span>
                    </button>
                  );
                })
              )}
            </div>
          )}
        </div>

        {/* Starter Samples */}
        <div>
          <button
            type="button"
            onClick={() => setSamplesOpen((o) => !o)}
            className="w-full flex items-center gap-1 px-1 py-1 text-[10px] font-mono uppercase tracking-wider text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            {samplesOpen ? (
              <ChevronDown className="w-3 h-3 shrink-0" />
            ) : (
              <ChevronRight className="w-3 h-3 shrink-0" />
            )}
            <span className="truncate">Samples</span>
          </button>

          {samplesOpen && (
            <div className="mt-1 space-y-0.5 pl-2">
              {SAMPLE_CODES.map((sample) => (
                <button
                  key={sample.id}
                  type="button"
                  onClick={() => onSelectSample(sample)}
                  title={sample.title}
                  className="w-full flex items-center justify-between gap-1.5 px-2 py-1.5 rounded-lg text-[11px] text-left text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-white/[0.04] transition-colors cursor-pointer"
                >
                  <span className="truncate font-sans">{sample.title}</span>
                  <span className="font-mono text-[9px] uppercase text-[var(--text-muted)] shrink-0">
                    {sample.language}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </aside>
  );
};
