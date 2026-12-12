import React, { useState } from "react";
import { Save, RotateCcw, Trash2 } from "lucide-react";
import { ExplanationLevel, LanguageType, UserSettings } from "../../types";
import { SUPPORTED_LANGUAGES } from "../../utils/languageUtils";
import { DEFAULT_SETTINGS } from "../../utils/storage";
import { ConfirmDialog } from "../ui/ConfirmDialog";

interface SettingsViewProps {
  settings: UserSettings;
  onSaveSettings: (next: UserSettings) => void;
  onClearHistory: () => void;
  scanCount: number;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  settings,
  onSaveSettings,
  onClearHistory,
  scanCount,
}) => {
  const [draft, setDraft] = useState<UserSettings>(settings);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveSettings(draft);
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-3xl space-y-6 animate-fade-up">
      <div>
        <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#35C8F4]">
          Workspace Configuration
        </div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#F1F5FA] tracking-tight mt-0.5">
          Settings
        </h1>
      </div>

      {/* Developer Profile */}
      <div className="panel-surface rounded-2xl p-5 sm:p-6 space-y-4">
        <div>
          <h2 className="font-display text-base font-semibold text-[#F1F5FA]">
            Developer Profile
          </h2>
          <p className="text-xs text-[#94A3B8] mt-0.5">
            Displayed in the workspace sidebar footer
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label
              htmlFor="setting-name"
              className="block text-xs font-medium text-[#E2E8F0]"
            >
              Display Name
            </label>
            <input
              id="setting-name"
              type="text"
              value={draft.userName}
              onChange={(e) =>
                setDraft((p) => ({ ...p, userName: e.target.value }))
              }
              className="w-full bg-[#090F1D] border border-[var(--border-hairline)] rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-[#F1F5FA] focus:outline-none focus:border-[#35C8F4] transition-colors"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="setting-email"
              className="block text-xs font-medium text-[#E2E8F0]"
            >
              Email
            </label>
            <input
              id="setting-email"
              type="email"
              value={draft.userEmail}
              onChange={(e) =>
                setDraft((p) => ({ ...p, userEmail: e.target.value }))
              }
              className="w-full bg-[#090F1D] border border-[var(--border-hairline)] rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-[#F1F5FA] focus:outline-none focus:border-[#35C8F4] transition-colors"
            />
          </div>
        </div>
      </div>

      {/* Analysis & Editor Preferences */}
      <div className="panel-surface rounded-2xl p-5 sm:p-6 space-y-5">
        <div>
          <h2 className="font-display text-base font-semibold text-[#F1F5FA]">
            Editor & Analysis Preferences
          </h2>
          <p className="text-xs text-[#94A3B8] mt-0.5">
            Configure CodeMirror IDE defaults and deterministic static analysis behavior
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label
              htmlFor="setting-lang"
              className="block text-xs font-medium text-[#E2E8F0]"
            >
              Default Language
            </label>
            <select
              id="setting-lang"
              value={draft.defaultLanguage}
              onChange={(e) =>
                setDraft((p) => ({
                  ...p,
                  defaultLanguage: e.target.value as LanguageType,
                }))
              }
              className="cockpit-select w-full bg-[#090F1D] border border-[var(--border-hairline)] rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-[#F1F5FA] focus:outline-none focus:border-[#35C8F4] cursor-pointer transition-colors"
            >
              {SUPPORTED_LANGUAGES.map((l) => (
                <option key={l.value} value={l.value} className="bg-[#0F1728]">
                  {l.label}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="setting-depth"
              className="block text-xs font-medium text-[#E2E8F0]"
            >
              Default Explanation Depth
            </label>
            <select
              id="setting-depth"
              value={draft.defaultLevel}
              onChange={(e) =>
                setDraft((p) => ({
                  ...p,
                  defaultLevel: e.target.value as ExplanationLevel,
                }))
              }
              className="cockpit-select w-full bg-[#090F1D] border border-[var(--border-hairline)] rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-[#F1F5FA] focus:outline-none focus:border-[#35C8F4] cursor-pointer transition-colors"
            >
              <option value="beginner" className="bg-[#0F1728]">
                Beginner (ELI5)
              </option>
              <option value="intermediate" className="bg-[#0F1728]">
                Intermediate
              </option>
              <option value="detailed" className="bg-[#0F1728]">
                Detailed
              </option>
            </select>
          </div>

          <div className="space-y-2">
            <label
              htmlFor="setting-font-size"
              className="block text-xs font-medium text-[#E2E8F0]"
            >
              Editor Font Size{" "}
              <span className="font-mono tabular-nums text-[#35C8F4]">
                ({draft.editorFontSize}px)
              </span>
            </label>
            <div className="bg-[#090F1D] border border-[var(--border-hairline)] rounded-xl px-3.5 py-2.5 flex items-center gap-3">
              <span className="font-mono text-[11px] text-[#94A3B8]">12</span>
              <input
                id="setting-font-size"
                type="range"
                min={12}
                max={16}
                step={1}
                value={draft.editorFontSize}
                onChange={(e) =>
                  setDraft((p) => ({
                    ...p,
                    editorFontSize: Number(e.target.value),
                  }))
                }
                className="w-full cursor-pointer"
              />
              <span className="font-mono text-[11px] text-[#94A3B8]">16</span>
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="setting-tab-size"
              className="block text-xs font-medium text-[#E2E8F0]"
            >
              Tab Indentation
            </label>
            <select
              id="setting-tab-size"
              value={draft.tabSize}
              onChange={(e) =>
                setDraft((p) => ({ ...p, tabSize: Number(e.target.value) }))
              }
              className="cockpit-select w-full bg-[#090F1D] border border-[var(--border-hairline)] rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-[#F1F5FA] focus:outline-none focus:border-[#35C8F4] cursor-pointer transition-colors"
            >
              <option value={2} className="bg-[#0F1728]">
                2 spaces
              </option>
              <option value={4} className="bg-[#0F1728]">
                4 spaces
              </option>
            </select>
          </div>
        </div>

        <div className="pt-4 space-y-3.5 border-t border-[var(--border-hairline)]">
          <label className="flex items-center justify-between gap-4 p-3 rounded-xl bg-[#090F1D]/70 border border-[var(--border-hairline)] hover:border-[var(--border-strong)] transition-colors cursor-pointer">
            <div className="min-w-0">
              <span className="text-xs font-semibold text-[#F1F5FA] block">
                Enable Deterministic Static Checks
              </span>
              <span className="text-[11px] text-[#94A3B8] leading-relaxed block mt-0.5">
                Runs client-side syntax balance, security, and code quality checks alongside Gemini analysis
              </span>
            </div>
            <input
              type="checkbox"
              checked={draft.enableStaticChecks}
              onChange={(e) =>
                setDraft((p) => ({
                  ...p,
                  enableStaticChecks: e.target.checked,
                }))
              }
              className="cockpit-toggle"
            />
          </label>

          <label className="flex items-center justify-between gap-4 p-3 rounded-xl bg-[#090F1D]/70 border border-[var(--border-hairline)] hover:border-[var(--border-strong)] transition-colors cursor-pointer">
            <div className="min-w-0">
              <span className="text-xs font-semibold text-[#F1F5FA] block">
                Editor Line Wrapping
              </span>
              <span className="text-[11px] text-[#94A3B8] leading-relaxed block mt-0.5">
                Wrap long code lines inside the CodeMirror IDE viewport
              </span>
            </div>
            <input
              type="checkbox"
              checked={draft.editorWordWrap}
              onChange={(e) =>
                setDraft((p) => ({ ...p, editorWordWrap: e.target.checked }))
              }
              className="cockpit-toggle"
            />
          </label>
        </div>

        <div className="pt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-hairline)]">
          <button
            type="button"
            onClick={() => setConfirmResetOpen(true)}
            className="btn-ghost inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-medium cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Defaults</span>
          </button>

          <button
            type="submit"
            className="btn-brand inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-xs cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Save Preferences</span>
          </button>
        </div>
      </div>

      {/* Data Management */}
      <div className="panel-surface rounded-2xl p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-base font-semibold text-[#F1F5FA]">
            Local Scan Storage
          </h2>
          <p className="text-xs text-[#94A3B8] mt-0.5">
            Currently storing{" "}
            <span className="font-mono tabular-nums font-medium text-[#F1F5FA]">
              {scanCount}
            </span>{" "}
            recorded scan{scanCount === 1 ? "" : "s"} in browser storage
          </p>
        </div>

        <button
          type="button"
          disabled={scanCount === 0}
          onClick={() => setConfirmClearOpen(true)}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-medium bg-[#F06464]/12 hover:bg-[#F06464]/20 text-[#F88888] border border-[#F06464]/35 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>Clear Scan History</span>
        </button>
      </div>

      <ConfirmDialog
        isOpen={confirmResetOpen}
        title="Reset Settings to Defaults?"
        description="Restores default language, explanation depth, and editor preferences."
        confirmLabel="Reset Defaults"
        onConfirm={() => {
          setDraft(DEFAULT_SETTINGS);
          onSaveSettings(DEFAULT_SETTINGS);
          setConfirmResetOpen(false);
        }}
        onCancel={() => setConfirmResetOpen(false)}
      />

      <ConfirmDialog
        isOpen={confirmClearOpen}
        title="Clear All Scan History?"
        description="This permanently removes all saved scan records and resets dashboard counters to zero."
        confirmLabel="Clear History"
        destructive
        onConfirm={() => {
          onClearHistory();
          setConfirmClearOpen(false);
        }}
        onCancel={() => setConfirmClearOpen(false)}
      />
    </form>
  );
};
