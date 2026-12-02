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
      <div className="hidden md:flex flex-col items-center py-2.5 px-1.5 bg-[#0C1220] border-r border-[#243249] w-10 shrink-0">
        <button
          type="button"
          onClick={() => setCollapsed(false)}
          title="Open File Explorer"
          aria-label="Open File Explorer"
          className="p-1.5 rounded text-[#94A3B8] hover:text-[#F1F5FA] hover:bg-[#172235] transition-colors cursor-pointer"
        >
          <PanelLeftOpen className="w-3.5 h-3.5" />
        </button>
      </div>
    );
  }

  return (
    <aside
      aria-label="IDE File Explorer"
      className="hidden md:flex flex-col w-52 bg-[#0C1220] border-r border-[#243249] shrink-0 text-xs select-none overflow-hidden"
    >
      {/* Explorer Header */}
      <div className="px-3 py-2 border-b border-[#243249] flex items-center justify-between gap-2 bg-[#111A2A]">
        <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-[#94A3B8] font-semibold">
          Explorer
        </span>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={onUploadClick}
            title="Upload file into workspace"
            aria-label="Upload file"
            className="p-1 rounded text-[#94A3B8] hover:text-[#35C8F4] hover:bg-[#172235] transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setCollapsed(true)}
            title="Collapse Explorer"
            aria-label="Collapse Explorer"
            className="p-1 rounded text-[#94A3B8] hover:text-[#F1F5FA] hover:bg-[#172235] transition-colors cursor-pointer"
          >
            <PanelLeftClose className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Tree Content */}
      <div className="flex-1 overflow-y-auto ide-scroll p-2 space-y-3">
        {/* Active Buffer */}
        <div>
          <div className="px-1.5 pb-1 font-mono text-[10px] uppercase tracking-wider text-[#64748B]">
            Active File
          </div>
          <div className="flex items-center gap-2 px-2 py-1.5 rounded-md bg-[#172235] border border-[#35C8F4]/30 text-[#F1F5FA] font-mono text-[11px]">
            <FileCode2 className="w-3.5 h-3.5 text-[#35C8F4] shrink-0" />
            <span className="truncate">{activeFileName}</span>
          </div>
        </div>

        {/* Saved Projects */}
        <div>
          <button
            type="button"
            onClick={() => setProjectsOpen((o) => !o)}
            className="w-full flex items-center gap-1 px-1 py-1 text-[10px] font-mono uppercase tracking-wider text-[#94A3B8] hover:text-[#F1F5FA] cursor-pointer"
          >
            {projectsOpen ? (
              <ChevronDown className="w-3 h-3 shrink-0" />
            ) : (
              <ChevronRight className="w-3 h-3 shrink-0" />
            )}
            <FolderOpen className="w-3 h-3 text-[#9875F5] shrink-0" />
            <span className="truncate">Projects ({projects.length})</span>
          </button>

          {projectsOpen && (
            <div className="mt-1 space-y-0.5 pl-2">
              {projects.length === 0 ? (
                <div className="px-2 py-1.5 text-[11px] text-[#64748B] italic">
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
                      className={`w-full flex items-center gap-2 px-2 py-1.5 rounded font-mono text-[11px] text-left transition-colors cursor-pointer ${
                        isCurrent
                          ? "bg-[#172235] text-[#35C8F4]"
                          : "text-[#94A3B8] hover:text-[#F1F5FA] hover:bg-[#111A2A]"
                      }`}
                    >
                      <FileCode2 className="w-3 h-3 shrink-0 opacity-80" />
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
            className="w-full flex items-center gap-1 px-1 py-1 text-[10px] font-mono uppercase tracking-wider text-[#94A3B8] hover:text-[#F1F5FA] cursor-pointer"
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
                  className="w-full flex items-center justify-between gap-1.5 px-2 py-1.5 rounded text-[11px] text-left text-[#94A3B8] hover:text-[#F1F5FA] hover:bg-[#111A2A] transition-colors cursor-pointer"
                >
                  <span className="truncate font-sans">{sample.title}</span>
                  <span className="font-mono text-[9px] uppercase text-[#64748B] shrink-0">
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
