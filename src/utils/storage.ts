import { ProjectItem, ScanRecord, UserSettings } from "../types";

const HISTORY_STORAGE_KEY = "codechecker_scan_history_v1";
const SETTINGS_STORAGE_KEY = "codechecker_user_settings_v1";
const PROJECTS_STORAGE_KEY = "codechecker_projects_v1";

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

export function loadScanHistory(): ScanRecord[] {
  try {
    const raw = localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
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
    return Array.isArray(parsed) ? parsed : [];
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
    return { ...DEFAULT_SETTINGS, ...parsed };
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
