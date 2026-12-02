import { LanguageType } from "../types";

const BRACE_LANGUAGES: Set<LanguageType> = new Set([
  "javascript",
  "typescript",
  "cpp",
  "java",
  "css",
  "go",
  "rust",
]);

/**
 * Deterministically formats source code indentation, trailing whitespace,
 * and blank line spacing without external runtime parsers.
 */
export function formatSourceCode(
  source: string,
  language: LanguageType,
  tabSize = 2
): string {
  if (!source.trim()) return source;

  const indentUnit = " ".repeat(tabSize);
  const rawLines = source.replace(/\r\n/g, "\n").split("\n");
  const cleanedLines: string[] = [];

  if (BRACE_LANGUAGES.has(language)) {
    let depth = 0;
    let consecutiveBlank = 0;

    for (const raw of rawLines) {
      const trimmed = raw.trim();
      if (!trimmed) {
        consecutiveBlank += 1;
        if (consecutiveBlank <= 1 && cleanedLines.length > 0) {
          cleanedLines.push("");
        }
        continue;
      }
      consecutiveBlank = 0;

      // Dedent when line begins with closing brace(s)
      const leadingClosingMatch = trimmed.match(/^[}\])]+/);
      if (leadingClosingMatch && trimmed.startsWith("}")) {
        depth = Math.max(0, depth - 1);
      }

      cleanedLines.push(`${indentUnit.repeat(depth)}${trimmed}`);

      // Count net brace change ignoring strings/comments roughly
      const stripped = trimmed
        .replace(/\/\/.*$/, "")
        .replace(/(["'`])(?:\\.|(?!\1).)*\1/g, "");
      const opens = (stripped.match(/\{/g) || []).length;
      const closes = (stripped.match(/\}/g) || []).length;
      const adjustedCloses = trimmed.startsWith("}")
        ? Math.max(0, closes - 1)
        : closes;

      depth = Math.max(0, depth + opens - adjustedCloses);
    }
  } else {
    // Python, HTML, SQL: preserve structural indentation, normalize tabs & trailing spaces
    let consecutiveBlank = 0;
    for (const raw of rawLines) {
      const noTabs = raw.replace(/\t/g, indentUnit);
      const trimmedEnd = noTabs.replace(/\s+$/, "");
      if (!trimmedEnd) {
        consecutiveBlank += 1;
        if (consecutiveBlank <= 1 && cleanedLines.length > 0) {
          cleanedLines.push("");
        }
        continue;
      }
      consecutiveBlank = 0;
      cleanedLines.push(trimmedEnd);
    }
  }

  // Trim trailing empty lines
  while (
    cleanedLines.length > 0 &&
    cleanedLines[cleanedLines.length - 1] === ""
  ) {
    cleanedLines.pop();
  }

  return cleanedLines.join("\n");
}
