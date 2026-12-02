export type LanguageType =
  | "javascript"
  | "python"
  | "typescript"
  | "cpp"
  | "java"
  | "html"
  | "css"
  | "go"
  | "rust"
  | "sql";

export interface LineExplanation {
  line: number;
  code: string;
  explanation: string;
  analogy?: string;
  keyConcept: string;
}

export interface KeyConcept {
  title: string;
  description: string;
}

export interface ExplanationResponse {
  language: string;
  summary: string;
  overallAnalogy: string;
  keyConcepts: KeyConcept[];
  lines: LineExplanation[];
}

export interface DebugDiffItem {
  type: string; // 'added' | 'removed' | 'unchanged'
  lineContent: string;
  description?: string;
}

export interface DebugResponse {
  hasError: boolean;
  bugType: string;
  errorLine?: number | null;
  summary: string;
  whatWentWrong: string;
  whyItHappened: string;
  fixRecommendation: string;
  fixedCode: string;
  diff?: DebugDiffItem[];
}

export interface ErrorTranslationResponse {
  errorName: string;
  whatHappened: string;
  whereItHappened: string;
  whyItHappened: string;
  howToFix: string[];
  fixedCodeExample?: string;
}

export interface CodeSample {
  id: string;
  title: string;
  language: LanguageType;
  description: string;
  code: string;
  category: "explainer" | "debugger" | "terminal";
  sampleError?: string;
}

export type ExplanationLevel = "beginner" | "intermediate" | "detailed";
export type ExplainerDisplayMode = "plain" | "analogy" | "concepts";
export type TabType = "explainer" | "debugger" | "terminal" | "samples";

// Enhanced Platform Types
export type NavSection =
  | "dashboard"
  | "analysis"
  | "projects"
  | "history"
  | "reports"
  | "ai-suggestions"
  | "settings";

export interface ProjectItem {
  id: string;
  name: string;
  fileName: string;
  language: LanguageType;
  description: string;
  code: string;
  updatedAt: string;
  lastIssueCount?: number;
}

export type AnalysisMode = "debugger" | "explainer" | "terminal";

export type SeverityLevel = "critical" | "high" | "warning" | "info";
export type FindingSource = "static" | "ai";

export interface AnalysisIssue {
  id: string;
  severity: SeverityLevel;
  source: FindingSource;
  category: string;
  title: string;
  fileName: string;
  line: number | null;
  codeSnippet?: string;
  explanation: string;
  whyItHappened?: string;
  recommendation?: string;
  suggestedFix?: string;
  resolved?: boolean;
}

export interface ScanRecord {
  id: string;
  timestamp: string;
  mode: AnalysisMode;
  language: LanguageType;
  fileName: string;
  lineCount: number;
  code: string;
  terminalErrorText?: string;
  issues: AnalysisIssue[];
  summary: string;
  resolvedCount: number;
  durationMs?: number;
  debugResult?: DebugResponse | null;
  explanationResult?: ExplanationResponse | null;
  terminalResult?: ErrorTranslationResponse | null;
}

export interface UserSettings {
  defaultLanguage: LanguageType;
  defaultLevel: ExplanationLevel;
  enableStaticChecks: boolean;
  editorFontSize: number;
  editorWordWrap: boolean;
  tabSize: number;
  userName: string;
  userRole: string;
  userEmail: string;
}

export interface ToastMessage {
  id: string;
  type: "success" | "error" | "info" | "warning";
  title: string;
  description?: string;
}

export type DateRangeFilter = "7d" | "30d" | "all";
export type GranularityFilter = "daily" | "weekly";
