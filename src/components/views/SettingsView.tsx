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
    <form onSubmit={handleSubmit} className="max-w-3xl space-y-6">
      {/* Developer Profile */}
      <div className="bg-[#111827] border border-slate-800/90 rounded-xl p-5 space-y-4">
        <div>
          <h2 className="text-sm font-semibold text-slate-100">
            Developer Profile
          </h2>
          <p className="text-xs text-slate-400">
            Displayed in the workspace sidebar
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label
              htmlFor="setting-name"
              className="block text-xs font-medium text-slate-300"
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
              className="w-full bg-[#0B0F17] border border-slate-800 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-200 focus:outline-none focus:border-blue-500"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="setting-email"
              className="block text-xs font-medium text-slate-300"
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
              className="w-full bg-[#0B0F17] border border-slate-800 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-200 focus:outline-none focus:border-blue-500"
            />
          </div>
        </div>
      </div>

      {/* Analysis & Editor Preferences */}
      <div className="bg-[#111827] border border-slate-800/90 rounded-xl p-5 space-y-4">
        <div>
          <h2 className="text-sm font-semibold text-slate-100">
            Editor & Analysis Preferences
          </h2>
          <p className="text-xs text-slate-400">
            Configure CodeMirror editor defaults and static analysis behavior
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label
              htmlFor="setting-lang"
              className="block text-xs font-medium text-slate-300"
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
              className="w-full bg-[#0B0F17] border border-slate-800 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-200 focus:outline-none focus:border-blue-500"
            >
              {SUPPORTED_LANGUAGES.map((l) => (
                <option key={l.value} value={l.value}>
                  {l.label}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="setting-depth"
              className="block text-xs font-medium text-slate-300"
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
              className="w-full bg-[#0B0F17] border border-slate-800 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-200 focus:outline-none focus:border-blue-500"
            >
              <option value="beginner">Beginner (ELI5)</option>
              <option value="intermediate">Intermediate</option>
              <option value="detailed">Detailed</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="setting-font-size"
              className="block text-xs font-medium text-slate-300"
            >
              Editor Font Size ({draft.editorFontSize}px)
            </label>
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
              className="w-full accent-blue-500 cursor-pointer"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="setting-tab-size"
              className="block text-xs font-medium text-slate-300"
            >
              Tab Indentation
            </label>
            <select
              id="setting-tab-size"
              value={draft.tabSize}
              onChange={(e) =>
                setDraft((p) => ({ ...p, tabSize: Number(e.target.value) }))
              }
              className="w-full bg-[#0B0F17] border border-slate-800 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-200 focus:outline-none focus:border-blue-500"
            >
              <option value={2}>2 spaces</option>
              <option value={4}>4 spaces</option>
            </select>
          </div>
        </div>

        <div className="pt-2 space-y-3 border-t border-slate-800/80">
          <label className="flex items-center justify-between gap-3 cursor-pointer">
            <div>
              <span className="text-xs font-medium text-slate-200 block">
                Enable Deterministic Static Checks
              </span>
              <span className="text-[11px] text-slate-400">
                Runs client-side syntax balance, security, and code quality checks
                alongside Gemini analysis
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
              className="w-4 h-4 accent-blue-600 rounded cursor-pointer"
            />
          </label>

          <label className="flex items-center justify-between gap-3 cursor-pointer">
            <div>
              <span className="text-xs font-medium text-slate-200 block">
                Editor Line Wrapping
              </span>
              <span className="text-[11px] text-slate-400">
                Wrap long code lines inside the CodeMirror viewport
              </span>
            </div>
            <input
              type="checkbox"
              checked={draft.editorWordWrap}
              onChange={(e) =>
                setDraft((p) => ({ ...p, editorWordWrap: e.target.checked }))
              }
              className="w-4 h-4 accent-blue-600 rounded cursor-pointer"
            />
          </label>
        </div>

        <div className="pt-3 flex flex-wrap items-center justify-between gap-3 border-t border-slate-800/80">
          <button
            type="button"
            onClick={() => setConfirmResetOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium bg-[#0B0F17] hover:bg-slate-800 text-slate-300 border border-slate-800 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Defaults</span>
          </button>

          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-blue-600 hover:bg-blue-500 text-white transition-colors cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Save Preferences</span>
          </button>
        </div>
      </div>

      {/* Data Management */}
      <div className="bg-[#111827] border border-slate-800/90 rounded-xl p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-sm font-semibold text-slate-100">
            Local Scan Storage
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Currently storing {scanCount} recorded scan
            {scanCount === 1 ? "" : "s"} in browser storage
          </p>
        </div>

        <button
          type="button"
          disabled={scanCount === 0}
          onClick={() => setConfirmClearOpen(true)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium bg-red-500/10 hover:bg-red-500/20 text-red-300 border border-red-500/25 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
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
