import React, { useMemo, useState } from "react";
import {
  FolderOpen,
  Plus,
  Search,
  Trash2,
  ExternalLink,
  Code2,
} from "lucide-react";
import { LanguageType, ProjectItem } from "../../types";
import { EmptyState } from "../ui/EmptyState";
import { ConfirmDialog } from "../ui/ConfirmDialog";
import { LanguageSelector } from "../workspace/LanguageSelector";
import { getLanguageMeta } from "../../utils/languageUtils";

interface ProjectsViewProps {
  projects: ProjectItem[];
  onOpenProject: (project: ProjectItem) => void;
  onCreateProject: (project: Omit<ProjectItem, "id" | "updatedAt">) => void;
  onDeleteProject: (projectId: string) => void;
  onStartNewAnalysis: () => void;
}

export const ProjectsView: React.FC<ProjectsViewProps> = ({
  projects,
  onOpenProject,
  onCreateProject,
  onDeleteProject,
  onStartNewAnalysis,
}) => {
  const [search, setSearch] = useState("");
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [name, setName] = useState("");
  const [fileName, setFileName] = useState("main.js");
  const [language, setLanguage] = useState<LanguageType>("javascript");
  const [description, setDescription] = useState("");
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    if (!search.trim()) return projects;
    const q = search.toLowerCase();
    return projects.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.fileName.toLowerCase().includes(q) ||
        p.language.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q)
    );
  }, [projects, search]);

  const handleLanguageSelect = (lang: LanguageType) => {
    setLanguage(lang);
    setFileName(getLanguageMeta(lang).defaultFileName);
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onCreateProject({
      name: name.trim(),
      fileName: fileName.trim() || getLanguageMeta(language).defaultFileName,
      language,
      description: description.trim() || "Saved workspace file",
      code: "",
    });
    setName("");
    setDescription("");
    setShowCreateForm(false);
  };

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#35C8F4]">
            Workspace Repository
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#F1F5FA] tracking-tight mt-0.5">
            Projects
          </h1>
        </div>

        <button
          type="button"
          onClick={() => setShowCreateForm((v) => !v)}
          className="btn-brand inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs cursor-pointer whitespace-nowrap"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>New Project</span>
        </button>
      </div>

      {/* Search Bar */}
      <div className="panel-surface rounded-2xl p-3.5">
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-[#94A3B8] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search saved projects by name, filename, or language..."
            aria-label="Search projects"
            className="w-full bg-[#090F1D] border border-[var(--border-hairline)] rounded-xl pl-9 pr-3.5 py-2.5 text-xs text-[#F1F5FA] placeholder:text-[#8A9DB8] focus:outline-none focus:border-[#35C8F4] transition-colors"
          />
        </div>
      </div>

      {/* Inline Project Creation Form */}
      {showCreateForm && (
        <form
          onSubmit={handleCreateSubmit}
          className="panel-surface rounded-2xl p-5 sm:p-6 space-y-4 animate-fade-up"
        >
          <h2 className="font-display text-base font-semibold text-[#F1F5FA]">
            Create Workspace Project
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <label
                htmlFor="proj-name"
                className="block text-xs font-medium text-[#E2E8F0]"
              >
                Project Name
              </label>
              <input
                id="proj-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Auth Service Handler"
                className="w-full bg-[#090F1D] border border-[var(--border-hairline)] rounded-xl px-3.5 py-2.5 text-xs text-[#F1F5FA] placeholder:text-[#8A9DB8] focus:outline-none focus:border-[#35C8F4] transition-colors"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="proj-file"
                className="block text-xs font-medium text-[#E2E8F0]"
              >
                Entry File Name
              </label>
              <input
                id="proj-file"
                type="text"
                value={fileName}
                onChange={(e) => setFileName(e.target.value)}
                className="w-full bg-[#090F1D] border border-[var(--border-hairline)] rounded-xl px-3.5 py-2.5 text-xs font-mono text-[#F1F5FA] focus:outline-none focus:border-[#35C8F4] transition-colors"
              />
            </div>

            <div className="space-y-1.5">
              <span className="block text-xs font-medium text-[#E2E8F0]">
                Language
              </span>
              <LanguageSelector
                language={language}
                onChange={handleLanguageSelect}
                variant="dark"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="proj-desc"
              className="block text-xs font-medium text-[#E2E8F0]"
            >
              Description
            </label>
            <input
              id="proj-desc"
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Short summary of what this module inspects"
              className="w-full bg-[#090F1D] border border-[var(--border-hairline)] rounded-xl px-3.5 py-2.5 text-xs text-[#F1F5FA] placeholder:text-[#8A9DB8] focus:outline-none focus:border-[#35C8F4] transition-colors"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={() => setShowCreateForm(false)}
              className="btn-ghost px-4 py-2 rounded-xl text-xs font-medium cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn-brand px-4 py-2 rounded-xl text-xs cursor-pointer"
            >
              Create & Open
            </button>
          </div>
        </form>
      )}

      {/* Projects Grid */}
      {projects.length === 0 ? (
        <EmptyState
          icon={FolderOpen}
          title="No Saved Projects Yet"
          description="Save code files directly from the Code Analyzer toolbar or create a new project above to organize files for quick inspection."
          actionLabel="Create First Project"
          onAction={() => setShowCreateForm(true)}
          secondaryLabel="Go to Code Analyzer"
          onSecondaryAction={onStartNewAnalysis}
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Search}
          title="No Matching Projects"
          description="Try adjusting your search query."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((project, idx) => (
            <div
              key={project.id}
              data-tone="cyan"
              className={`panel-surface panel-lift rounded-2xl p-5 flex flex-col justify-between gap-4 animate-fade-up stagger-${Math.min(
                idx + 1,
                6
              )}`}
            >
              <div className="space-y-2 min-w-0">
                <div className="flex items-center justify-between gap-2 text-xs text-[#94A3B8]">
                  <span className="inline-flex items-center gap-1.5 font-mono text-[#35C8F4] font-medium truncate">
                    <Code2 className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{project.fileName}</span>
                  </span>
                  <span className="font-mono uppercase text-[10px] px-2 py-0.5 rounded-full bg-[#090F1D] border border-[var(--border-hairline)] text-[#A6B7CE] shrink-0">
                    {project.language}
                  </span>
                </div>

                <h3 className="font-display text-base font-semibold text-[#F1F5FA] truncate">
                  {project.name}
                </h3>
                <p className="text-xs text-[#A6B7CE] line-clamp-2 leading-relaxed">
                  {project.description}
                </p>
              </div>

              <div className="pt-3 border-t border-[var(--border-hairline)] flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] text-[#94A3B8] tabular-nums">
                  {project.code ? `${project.code.split("\n").length} lines` : "Empty"} ·{" "}
                  {new Date(project.updatedAt).toLocaleDateString()}
                </span>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => onOpenProject(project)}
                    className="btn-ghost inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium cursor-pointer"
                  >
                    <ExternalLink className="w-3 h-3 text-[#35C8F4]" />
                    <span>Open</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTargetId(project.id)}
                    aria-label={`Delete project ${project.name}`}
                    className="p-2 rounded-xl text-[#94A3B8] hover:text-[#F88888] hover:bg-[#F06464]/12 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        isOpen={deleteTargetId !== null}
        title="Delete Project?"
        description="Removes this project from your local saved workspace list."
        confirmLabel="Delete Project"
        destructive
        onConfirm={() => {
          if (deleteTargetId) onDeleteProject(deleteTargetId);
          setDeleteTargetId(null);
        }}
        onCancel={() => setDeleteTargetId(null)}
      />
    </div>
  );
};
