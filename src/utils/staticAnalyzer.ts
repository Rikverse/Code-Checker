import { jsxLanguage, tsxLanguage } from "@codemirror/lang-javascript";
import {
  AnalysisIssue,
  DebugResponse,
  ErrorTranslationResponse,
  LanguageType,
  SeverityLevel,
} from "../types";

const MAX_SYNTAX_ERRORS = 5;

function getLineAndColumn(source: string, offset: number): {
  line: number;
  column: number;
} {
  const clamped = Math.max(0, Math.min(offset, source.length));
  const prefix = source.slice(0, clamped);
  const lastNewline = prefix.lastIndexOf("\n");
  const line = prefix.split("\n").length;
  const column = clamped - lastNewline;
  return { line, column };
}

function analyzeJsTsSyntax(
  code: string,
  language: "javascript" | "typescript",
  fileName: string
): AnalysisIssue[] {
  const issues: AnalysisIssue[] = [];
  const lines = code.split("\n");
  const parser =
    language === "typescript" ? tsxLanguage.parser : jsxLanguage.parser;
  const label = language === "typescript" ? "TypeScript" : "JavaScript";

  try {
    const tree = parser.parse(code);
    const seenLines = new Set<number>();

    tree.cursor().iterate((node) => {
      if (!node.type.isError) return;
      const { line, column } = getLineAndColumn(code, node.from);
      if (seenLines.has(line) || issues.length >= MAX_SYNTAX_ERRORS) {
        return;
      }
      seenLines.add(line);

      const lineText = lines[line - 1] ?? "";
      const tokenSnippet = code
        .slice(node.from, Math.min(node.to, node.from + 40))
        .trim();

      issues.push({
        id: `static-js-syntax-${line}-${column}`,
        severity: "critical",
        source: "static",
        category: "Syntax",
        title: `${label} syntax error on line ${line} (column ${column})`,
        fileName,
        line,
        codeSnippet: lineText.trim() || tokenSnippet || undefined,
        explanation: tokenSnippet
          ? `Unexpected or malformed ${label} syntax near "${tokenSnippet}" at line ${line}, column ${column}.`
          : `Invalid or incomplete ${label} syntax detected at line ${line}, column ${column} (such as a missing token, unclosed string/template, or unmatched delimiter).`,
        recommendation:
          "Check quotes, backslashes, parentheses, braces, and statement structure around the highlighted line.",
      });
    });
  } catch (err) {
    console.warn("Static JS/TS syntax parser failed:", err);
  }

  return issues;
}

function analyzeDelimiters(
  code: string,
  lines: string[],
  language: LanguageType,
  fileName: string
): AnalysisIssue[] {
  const issues: AnalysisIssue[] = [];
  const stack: { char: string; line: number }[] = [];
  const pairs: Record<string, string> = { "(": ")", "[": "]", "{": "}" };
  const closing: Record<string, string> = { ")": "(", "]": "[", "}": "{" };

  const supportsBlockComments =
    language === "cpp" ||
    language === "java" ||
    language === "go" ||
    language === "rust" ||
    language === "css";
  const supportsLineSlashComments =
    language === "cpp" ||
    language === "java" ||
    language === "go" ||
    language === "rust";

  let inBlockComment = false;
  let pyTripleQuote: '"""' | "'''" | null = null;

  for (let i = 0; i < lines.length; i++) {
    const lineText = lines[i];
    let inSingle = false;
    let inDouble = false;

    for (let j = 0; j < lineText.length; j++) {
      const ch = lineText[j];
      const next = j + 1 < lineText.length ? lineText[j + 1] : "";

      if (inBlockComment) {
        if (ch === "*" && next === "/") {
          inBlockComment = false;
          j += 1;
        }
        continue;
      }

      if (pyTripleQuote) {
        if (ch === "\\") {
          j += 1;
          continue;
        }
        if (lineText.startsWith(pyTripleQuote, j)) {
          pyTripleQuote = null;
          j += 2;
        }
        continue;
      }

      if (inSingle) {
        if (ch === "\\") {
          j += 1; // Skip escaped character (handles \\, \', etc.)
          continue;
        }
        if (ch === "'") {
          inSingle = false;
        }
        continue;
      }

      if (inDouble) {
        if (ch === "\\") {
          j += 1; // Skip escaped character (handles \\, \", etc.)
          continue;
        }
        if (ch === '"') {
          inDouble = false;
        }
        continue;
      }

      // Comments
      if (supportsBlockComments && ch === "/" && next === "*") {
        inBlockComment = true;
        j += 1;
        continue;
      }
      if (supportsLineSlashComments && ch === "/" && next === "/") {
        break;
      }
      if (language === "python" && ch === "#") {
        break;
      }

      // Python triple-quoted strings
      if (
        language === "python" &&
        (lineText.startsWith('"""', j) || lineText.startsWith("'''", j))
      ) {
        pyTripleQuote = lineText.startsWith('"""', j) ? '"""' : "'''";
        j += 2;
        continue;
      }

      // Single-line string literals
      if (ch === "'") {
        inSingle = true;
        continue;
      }
      if (ch === '"') {
        inDouble = true;
        continue;
      }

      if (pairs[ch]) {
        stack.push({ char: ch, line: i + 1 });
      } else if (closing[ch]) {
        const top = stack[stack.length - 1];
        if (!top || top.char !== closing[ch]) {
          issues.push({
            id: `static-delim-mismatch-${i + 1}-${j}`,
            severity: "critical",
            source: "static",
            category: "Syntax",
            title: `Unmatched closing '${ch}'`,
            fileName,
            line: i + 1,
            codeSnippet: lineText.trim(),
            explanation: `Found a closing '${ch}' on line ${i + 1} without a matching opening '${closing[ch]}'.`,
            recommendation: `Verify bracket and brace pairing around line ${i + 1}.`,
          });
        } else {
          stack.pop();
        }
      }
    }
  }

  if (stack.length > 0) {
    const unclosed = stack[stack.length - 1];
    issues.push({
      id: `static-delim-unclosed-${unclosed.line}`,
      severity: "critical",
      source: "static",
      category: "Syntax",
      title: `Unclosed '${unclosed.char}' delimiter`,
      fileName,
      line: unclosed.line,
      codeSnippet: lines[unclosed.line - 1]?.trim(),
      explanation: `Opening '${unclosed.char}' on line ${unclosed.line} is never closed before the end of the file.`,
      recommendation: `Add the matching closing '${pairs[unclosed.char]}' to close the block or expression.`,
    });
  }

  return issues;
}

/**
 * Runs deterministic client-side static checks so actual syntax/style/security
 * findings are clearly separated from AI-generated Gemini recommendations and
 * API communication errors.
 */
export function runStaticAnalysis(
  code: string,
  language: LanguageType,
  fileName: string
): AnalysisIssue[] {
  if (typeof code !== "string" || !code.trim()) return [];

  const issues: AnalysisIssue[] = [];
  const lines = code.split("\n");

  // 1. Syntax / delimiter check
  if (language === "javascript" || language === "typescript") {
    issues.push(...analyzeJsTsSyntax(code, language, fileName));
  } else if (language !== "html" && language !== "sql") {
    issues.push(...analyzeDelimiters(code, lines, language, fileName));
  }

  // 2. Line-by-line deterministic rules
  lines.forEach((rawLine, index) => {
    const lineNum = index + 1;
    const trimmed = rawLine.trim();
    if (!trimmed) return;

    // Long line check
    if (rawLine.length > 110) {
      issues.push({
        id: `static-longline-${lineNum}`,
        severity: "info",
        source: "static",
        category: "Style",
        title: `Line exceeds 110 characters (${rawLine.length} chars)`,
        fileName,
        line: lineNum,
        codeSnippet: trimmed.slice(0, 96) + (trimmed.length > 96 ? "…" : ""),
        explanation:
          "Long lines reduce readability in side-by-side diffs and narrow viewports.",
        recommendation:
          "Wrap arguments or chained expressions onto separate lines.",
      });
    }

    // TODO / FIXME marker
    if (/\b(TODO|FIXME|HACK|XXX)\b/.test(trimmed)) {
      issues.push({
        id: `static-todo-${lineNum}`,
        severity: "info",
        source: "static",
        category: "Maintainability",
        title: "Unresolved TODO/FIXME annotation",
        fileName,
        line: lineNum,
        codeSnippet: trimmed,
        explanation:
          "Code contains a pending task marker that may indicate incomplete logic or technical debt.",
        recommendation:
          "Review and resolve the annotated task before shipping to production.",
      });
    }

    // JS / TS specific checks
    if (language === "javascript" || language === "typescript") {
      if (/\beval\s*\(/.test(trimmed)) {
        issues.push({
          id: `static-eval-${lineNum}`,
          severity: "critical",
          source: "static",
          category: "Security",
          title: "Unsafe dynamic execution via eval()",
          fileName,
          line: lineNum,
          codeSnippet: trimmed,
          explanation:
            "Calling eval() executes arbitrary strings as code, exposing the application to code injection vulnerabilities.",
          recommendation:
            "Replace eval() with JSON.parse(), a lookup map, or structured parsing.",
        });
      }

      if (/\.innerHTML\s*=/.test(trimmed)) {
        issues.push({
          id: `static-innerhtml-${lineNum}`,
          severity: "high",
          source: "static",
          category: "Security",
          title: "Potential XSS vector via innerHTML assignment",
          fileName,
          line: lineNum,
          codeSnippet: trimmed,
          explanation:
            "Assigning unescaped strings directly to innerHTML can allow Cross-Site Scripting (XSS) attacks.",
          recommendation:
            "Use textContent for plain text or sanitize HTML before insertion.",
        });
      }

      if (/\bvar\s+[a-zA-Z_$]/.test(trimmed)) {
        issues.push({
          id: `static-var-${lineNum}`,
          severity: "warning",
          source: "static",
          category: "Scoping",
          title: "Function-scoped 'var' declaration",
          fileName,
          line: lineNum,
          codeSnippet: trimmed,
          explanation:
            "'var' is hoisted to the nearest function scope rather than block scope, often causing subtle loop and closure bugs.",
          recommendation:
            "Replace 'var' with block-scoped 'const' or 'let'.",
        });
      }

      if (/[^=!]==[^=]/.test(trimmed) || /[^!]!=[^=]/.test(trimmed)) {
        issues.push({
          id: `static-loose-eq-${lineNum}`,
          severity: "warning",
          source: "static",
          category: "Type Safety",
          title: "Loose equality operator (== / !=)",
          fileName,
          line: lineNum,
          codeSnippet: trimmed,
          explanation:
            "Loose equality performs implicit type coercion, which can yield unexpected truthy matches.",
          recommendation:
            "Use strict equality (=== or !==) to compare both value and type.",
        });
      }

      if (/catch\s*\([^)]*\)\s*\{\s*\}/.test(trimmed)) {
        issues.push({
          id: `static-empty-catch-${lineNum}`,
          severity: "high",
          source: "static",
          category: "Reliability",
          title: "Empty catch block swallows errors",
          fileName,
          line: lineNum,
          codeSnippet: trimmed,
          explanation:
            "Silently ignoring caught exceptions hides failures and complicates debugging.",
          recommendation:
            "Log the error or propagate a contextual error state.",
        });
      }

      if (/\bconsole\.log\s*\(/.test(trimmed)) {
        issues.push({
          id: `static-console-${lineNum}`,
          severity: "info",
          source: "static",
          category: "Cleanup",
          title: "Debug console.log statement",
          fileName,
          line: lineNum,
          codeSnippet: trimmed,
          explanation:
            "Console output left in application code can clutter logs or leak runtime internals.",
          recommendation:
            "Remove temporary debug logging or route through a structured logger.",
        });
      }
    }

    // Python specific checks
    if (language === "python") {
      if (/^\s*except\s*:/.test(rawLine)) {
        issues.push({
          id: `static-bare-except-${lineNum}`,
          severity: "high",
          source: "static",
          category: "Reliability",
          title: "Bare 'except:' clause catches system exits",
          fileName,
          line: lineNum,
          codeSnippet: trimmed,
          explanation:
            "A bare 'except:' catches KeyboardInterrupt and SystemExit alongside application errors.",
          recommendation:
            "Catch a specific exception type such as 'except ValueError as err:'.",
        });
      }

      if (/def\s+\w+\([^)]*=\s*(\[\]|\{\})/.test(trimmed)) {
        issues.push({
          id: `static-mutable-default-${lineNum}`,
          severity: "high",
          source: "static",
          category: "Bug Risk",
          title: "Mutable default argument in function definition",
          fileName,
          line: lineNum,
          codeSnippet: trimmed,
          explanation:
            "Default list or dict objects in Python are created once at definition time and shared across all calls.",
          recommendation:
            "Default the parameter to None and initialize the container inside the function body.",
        });
      }

      if (/\beval\s*\(/.test(trimmed) || /\bexec\s*\(/.test(trimmed)) {
        issues.push({
          id: `static-py-eval-${lineNum}`,
          severity: "critical",
          source: "static",
          category: "Security",
          title: "Unsafe eval()/exec() call",
          fileName,
          line: lineNum,
          codeSnippet: trimmed,
          explanation:
            "Executing dynamic strings with eval/exec introduces severe code execution risks.",
          recommendation:
            "Use ast.literal_eval() for safe literal parsing or explicit dispatch logic.",
        });
      }
    }

    // C++ specific checks
    if (language === "cpp") {
      if (/\b(gets|strcpy|sprintf)\s*\(/.test(trimmed)) {
        issues.push({
          id: `static-cpp-unsafe-${lineNum}`,
          severity: "critical",
          source: "static",
          category: "Memory Safety",
          title: "Unbounded C-string buffer operation",
          fileName,
          line: lineNum,
          codeSnippet: trimmed,
          explanation:
            "Legacy functions like strcpy/gets/sprintf do not enforce buffer bounds and can cause buffer overflows.",
          recommendation:
            "Use std::string, std::getline, or bounded alternatives like snprintf.",
        });
      }
    }

    // SQL specific checks
    if (language === "sql") {
      if (/\bSELECT\s+\*/i.test(trimmed)) {
        issues.push({
          id: `static-sql-star-${lineNum}`,
          severity: "warning",
          source: "static",
          category: "Performance",
          title: "Wildcard SELECT * query",
          fileName,
          line: lineNum,
          codeSnippet: trimmed,
          explanation:
            "Selecting all columns transfers unnecessary data and can break downstream code if schema columns change.",
          recommendation:
            "Explicitly list only the required column names.",
        });
      }
    }

    // Rust specific checks
    if (language === "rust") {
      if (/\.unwrap\s*\(/.test(trimmed)) {
        issues.push({
          id: `static-rust-unwrap-${lineNum}`,
          severity: "warning",
          source: "static",
          category: "Reliability",
          title: "Unchecked .unwrap() call may panic",
          fileName,
          line: lineNum,
          codeSnippet: trimmed,
          explanation:
            "Calling .unwrap() panics and terminates the thread if the Option or Result is None/Err.",
          recommendation:
            "Propagate errors with '?' or handle the Result with match / unwrap_or_else.",
        });
      }
    }
  });

  return issues;
}

function mapBugTypeToSeverity(bugType: string): SeverityLevel {
  const normalized = (bugType || "").toLowerCase();
  if (normalized === "syntax" || normalized === "runtime") return "critical";
  if (normalized === "type" || normalized === "logical") return "high";
  return "warning";
}

export function buildIssuesFromDebugResponse(
  debug: DebugResponse,
  code: string,
  fileName: string
): AnalysisIssue[] {
  if (!debug.hasError) return [];

  const lines = code.split("\n");
  const lineNum = debug.errorLine && debug.errorLine > 0 ? debug.errorLine : null;
  const snippet =
    lineNum && lines[lineNum - 1] !== undefined
      ? lines[lineNum - 1].trim()
      : undefined;

  return [
    {
      id: `ai-debug-${Date.now()}`,
      severity: mapBugTypeToSeverity(typeof debug.bugType === "string" ? debug.bugType : ""),
      source: "ai",
      category:
        typeof debug.bugType === "string" && debug.bugType
          ? `${debug.bugType.toUpperCase()} Bug`
          : "AI Defect",
      title: debug.summary || "AI-Detected Code Issue",
      fileName,
      line: lineNum,
      codeSnippet: snippet,
      explanation: debug.whatWentWrong || "",
      whyItHappened: debug.whyItHappened || "",
      recommendation: debug.fixRecommendation || "",
      suggestedFix: debug.fixedCode || "",
    },
  ];
}

export function buildIssuesFromTerminalResponse(
  term: ErrorTranslationResponse,
  fileName: string
): AnalysisIssue[] {
  const whereText =
    typeof term.whereItHappened === "string" ? term.whereItHappened : "";
  const lineMatch = whereText.match(/line\s+(\d+)/i);
  const extractedLine = lineMatch ? parseInt(lineMatch[1], 10) : null;
  const steps = Array.isArray(term.howToFix) ? term.howToFix : [];

  return [
    {
      id: `ai-terminal-${Date.now()}`,
      severity: "critical",
      source: "ai",
      category: "Stack Trace",
      title: term.errorName || "Runtime / Build Error",
      fileName: whereText || fileName,
      line: extractedLine,
      explanation: term.whatHappened || "",
      whyItHappened: term.whyItHappened || "",
      recommendation: steps.join(" "),
      suggestedFix: term.fixedCodeExample,
    },
  ];
}
