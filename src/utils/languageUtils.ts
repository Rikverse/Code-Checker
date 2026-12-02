import { LanguageType } from "../types";

export interface LanguageOption {
  value: LanguageType;
  label: string;
  shortLabel: string;
  defaultFileName: string;
  extensions: string[];
}

export const SUPPORTED_LANGUAGES: LanguageOption[] = [
  {
    value: "javascript",
    label: "JavaScript",
    shortLabel: "JS",
    defaultFileName: "main.js",
    extensions: [".js", ".mjs", ".cjs", ".jsx"],
  },
  {
    value: "typescript",
    label: "TypeScript",
    shortLabel: "TS",
    defaultFileName: "index.ts",
    extensions: [".ts", ".tsx", ".mts"],
  },
  {
    value: "python",
    label: "Python",
    shortLabel: "PY",
    defaultFileName: "app.py",
    extensions: [".py", ".pyw"],
  },
  {
    value: "cpp",
    label: "C++",
    shortLabel: "C++",
    defaultFileName: "main.cpp",
    extensions: [".cpp", ".cc", ".cxx", ".hpp", ".h"],
  },
  {
    value: "java",
    label: "Java",
    shortLabel: "JAVA",
    defaultFileName: "Main.java",
    extensions: [".java"],
  },
  {
    value: "html",
    label: "HTML",
    shortLabel: "HTML",
    defaultFileName: "index.html",
    extensions: [".html", ".htm"],
  },
  {
    value: "css",
    label: "CSS",
    shortLabel: "CSS",
    defaultFileName: "styles.css",
    extensions: [".css"],
  },
  {
    value: "go",
    label: "Go",
    shortLabel: "GO",
    defaultFileName: "main.go",
    extensions: [".go"],
  },
  {
    value: "rust",
    label: "Rust",
    shortLabel: "RS",
    defaultFileName: "main.rs",
    extensions: [".rs"],
  },
  {
    value: "sql",
    label: "SQL",
    shortLabel: "SQL",
    defaultFileName: "query.sql",
    extensions: [".sql"],
  },
];

export function detectLanguageFromFileName(fileName: string): LanguageType | null {
  const lower = fileName.toLowerCase();
  for (const lang of SUPPORTED_LANGUAGES) {
    if (lang.extensions.some((ext) => lower.endsWith(ext))) {
      return lang.value;
    }
  }
  return null;
}

export function getLanguageMeta(lang: LanguageType): LanguageOption {
  return (
    SUPPORTED_LANGUAGES.find((item) => item.value === lang) ||
    SUPPORTED_LANGUAGES[0]
  );
}
