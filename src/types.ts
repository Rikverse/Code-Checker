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
