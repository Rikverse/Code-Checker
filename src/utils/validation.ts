import { AnalysisMode, ExplanationLevel } from "../types";
import { SUPPORTED_LANGUAGES } from "./languageUtils";

export const MAX_CODE_CHARS = 200_000;

const SUPPORTED_LANGUAGE_SET = new Set<string>(
  SUPPORTED_LANGUAGES.map((lang) => lang.value)
);

const SUPPORTED_LEVEL_SET = new Set<ExplanationLevel>([
  "beginner",
  "intermediate",
  "detailed",
]);

export type ValidationField =
  | "language"
  | "code"
  | "level"
  | "terminalErrorText";

export type ValidationResult =
  | { valid: true }
  | { valid: false; field: ValidationField; message: string };

export interface SubmissionValidationInput {
  mode: AnalysisMode;
  language: unknown;
  code: unknown;
  level?: unknown;
  terminalErrorText?: unknown;
}

export function isSupportedLanguage(language: unknown): language is string {
  return (
    typeof language === "string" &&
    SUPPORTED_LANGUAGE_SET.has(language.trim().toLowerCase())
  );
}

export function validateAnalysisSubmission({
  mode,
  language,
  code,
  level,
  terminalErrorText,
}: SubmissionValidationInput): ValidationResult {
  if (mode === "terminal") {
    if (typeof language !== "string" || !language.trim()) {
      return {
        valid: false,
        field: "language",
        message: "Please select a language context before translating.",
      };
    }

    const normalizedLang = language.trim().toLowerCase();
    if (normalizedLang !== "general" && !SUPPORTED_LANGUAGE_SET.has(normalizedLang)) {
      return {
        valid: false,
        field: "language",
        message: `Unsupported language context: "${language}".`,
      };
    }

    if (typeof terminalErrorText !== "string" || !terminalErrorText.trim()) {
      return {
        valid: false,
        field: "terminalErrorText",
        message: "Please paste a terminal error or stack trace before translating.",
      };
    }

    if (terminalErrorText.length > MAX_CODE_CHARS) {
      return {
        valid: false,
        field: "terminalErrorText",
        message: `Terminal trace exceeds the ${MAX_CODE_CHARS.toLocaleString()} character limit.`,
      };
    }

    return { valid: true };
  }

  if (typeof language !== "string" || !language.trim()) {
    return {
      valid: false,
      field: "language",
      message: "Please select a programming language before submitting.",
    };
  }

  if (!isSupportedLanguage(language)) {
    return {
      valid: false,
      field: "language",
      message: `Unsupported programming language: "${language}".`,
    };
  }

  if (typeof code !== "string" || !code.trim()) {
    return {
      valid: false,
      field: "code",
      message: "Please enter or upload source code before running analysis.",
    };
  }

  if (code.length > MAX_CODE_CHARS) {
    return {
      valid: false,
      field: "code",
      message: `Source code exceeds the ${MAX_CODE_CHARS.toLocaleString()} character limit.`,
    };
  }

  if (mode === "explainer") {
    if (
      typeof level !== "string" ||
      !SUPPORTED_LEVEL_SET.has(level as ExplanationLevel)
    ) {
      return {
        valid: false,
        field: "level",
        message: "Please choose a valid explanation depth level.",
      };
    }
  }

  return { valid: true };
}
