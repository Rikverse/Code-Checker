import {
  ExplanationLevel,
  LanguageType,
  ProjectItem,
  ScanRecord,
  UserSettings,
} from "../types";

const HISTORY_STORAGE_KEY = "codechecker_scan_history_v1";
const SETTINGS_STORAGE_KEY = "codechecker_user_settings_v1";
const PROJECTS_STORAGE_KEY = "codechecker_projects_v1";

const VALID_LANGUAGES = new Set<LanguageType>([
  "javascript",
  "python",
  "typescript",
  "cpp",
  "java",
  "html",
  "css",
  "go",
  "rust",
  "sql",
]);

const VALID_LEVELS = new Set<ExplanationLevel>([
  "beginner",
  "intermediate",
  "detailed",
]);

export const DEFAULT_SETTINGS: UserSettings = {
  defaultLanguage: "javascript",
  defaultLevel: "beginner",
  enableStaticChecks: true,
  editorFontSize: 13,
  editorWordWrap: false,
  tabSize: 2,
  userName: "Developer",
  userRole: "Workspace Owner",
  userEmail: "rudryaray@gmail.com",
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

export function loadScanHistory(): ScanRecord[] {
  try {
    const raw = localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is ScanRecord =>
        isRecord(item) &&
        typeof item.id === "string" &&
        typeof item.timestamp === "string" &&
        typeof item.fileName === "string" &&
        typeof item.code === "string" &&
        Array.isArray(item.issues)
    );
  } catch {
    return [];
  }
}

export function saveScanHistory(records: ScanRecord[]): void {
  try {
    localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(records.slice(0, 100)));
  } catch (err) {
    console.error("Failed to persist scan history", err);
  }
}

export function loadProjects(): ProjectItem[] {
  try {
    const raw = localStorage.getItem(PROJECTS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is ProjectItem =>
        isRecord(item) &&
        typeof item.id === "string" &&
        typeof item.name === "string" &&
        typeof item.fileName === "string" &&
        typeof item.code === "string"
    );
  } catch {
    return [];
  }
}

export function saveProjects(projects: ProjectItem[]): void {
  try {
    localStorage.setItem(PROJECTS_STORAGE_KEY, JSON.stringify(projects.slice(0, 50)));
  } catch (err) {
    console.error("Failed to persist projects", err);
  }
}

export function loadUserSettings(): UserSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw);
    if (!isRecord(parsed)) return DEFAULT_SETTINGS;

    const fontSize =
      typeof parsed.editorFontSize === "number"
        ? Math.min(16, Math.max(12, Math.round(parsed.editorFontSize)))
        : DEFAULT_SETTINGS.editorFontSize;
    const tabSize = parsed.tabSize === 4 ? 4 : 2;
    const defaultLanguage =
      typeof parsed.defaultLanguage === "string" &&
      VALID_LANGUAGES.has(parsed.defaultLanguage as LanguageType)
        ? (parsed.defaultLanguage as LanguageType)
        : DEFAULT_SETTINGS.defaultLanguage;
    const defaultLevel =
      typeof parsed.defaultLevel === "string" &&
      VALID_LEVELS.has(parsed.defaultLevel as ExplanationLevel)
        ? (parsed.defaultLevel as ExplanationLevel)
        : DEFAULT_SETTINGS.defaultLevel;

    return {
      defaultLanguage,
      defaultLevel,
      enableStaticChecks:
        typeof parsed.enableStaticChecks === "boolean"
          ? parsed.enableStaticChecks
          : DEFAULT_SETTINGS.enableStaticChecks,
      editorFontSize: fontSize,
      editorWordWrap:
        typeof parsed.editorWordWrap === "boolean"
          ? parsed.editorWordWrap
          : DEFAULT_SETTINGS.editorWordWrap,
      tabSize,
      userName:
        typeof parsed.userName === "string" && parsed.userName.trim()
          ? parsed.userName.slice(0, 60)
          : DEFAULT_SETTINGS.userName,
      userRole:
        typeof parsed.userRole === "string" && parsed.userRole.trim()
          ? parsed.userRole.slice(0, 60)
          : DEFAULT_SETTINGS.userRole,
      userEmail:
        typeof parsed.userEmail === "string"
          ? parsed.userEmail.slice(0, 120)
          : DEFAULT_SETTINGS.userEmail,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveUserSettings(settings: UserSettings): void {
  try {
    localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
  } catch (err) {
    console.error("Failed to persist settings", err);
  }
}
