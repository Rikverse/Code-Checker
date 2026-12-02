import express from "express";
import fs from "fs";
import path from "path";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const isProduction =
  process.env.NODE_ENV === "production" ||
  path.basename(process.argv[1] || "") === "server.cjs";

const MAX_CODE_CHARS = 200_000;

app.disable("x-powered-by");
app.use(express.json({ limit: "5mb" }));

// Handle malformed JSON request bodies cleanly
app.use(
  (
    err: Error & { status?: number; type?: string },
    _req: express.Request,
    res: express.Response,
    next: express.NextFunction
  ) => {
    if (err?.type === "entity.parse.failed" || err?.status === 400) {
      return res.status(400).json({ error: "Invalid JSON request body." });
    }
    next(err);
  }
);

// Initialize Gemini Client lazily or gracefully
function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY environment variable is missing.");
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

function normalizeLabel(value: unknown, fallback: string): string {
  if (typeof value !== "string") return fallback;
  const cleaned = value.trim().slice(0, 40);
  return cleaned || fallback;
}

// ----------------------------------------------------
// 0. GET /api/health - Render & Runtime Health Probe
// ----------------------------------------------------
app.get("/api/health", (_req, res) => {
  res.status(200).json({
    status: "ok",
    environment: isProduction ? "production" : "development",
    uptime: Math.round(process.uptime()),
    geminiConfigured: Boolean(process.env.GEMINI_API_KEY),
  });
});

// ----------------------------------------------------
// 1. POST /api/explain - Line-by-line Code Explainer
// ----------------------------------------------------
app.post("/api/explain", async (req, res) => {
  try {
    const body = req.body && typeof req.body === "object" ? req.body : {};
    const language = normalizeLabel(body.language, "javascript");
    const level = normalizeLabel(body.level, "beginner");
    const code = body.code;

    if (!code || typeof code !== "string" || !code.trim()) {
      return res.status(400).json({ error: "Code content is required." });
    }
    if (code.length > MAX_CODE_CHARS) {
      return res.status(413).json({ error: "Code payload exceeds maximum allowed size." });
    }

    const ai = getGeminiClient();

    const systemInstruction = `You are an expert programming educator for CodeLens. Your goal is to break down code line-by-line for learners.
Rules:
1. Every line in the code (1-indexed) MUST have a corresponding entry in the 'lines' array.
2. For empty/whitespace lines or comments, provide simple annotations (e.g. "Empty line for visual spacing" or "Comment line explaining X").
3. Use friendly, clear language appropriate for a ${level} level.
4. Provide a creative real-world ELI5 analogy for lines that perform complex actions (variable assignment, loops, function definitions, state updates).
5. Ensure exact line number mapping matching the line index of the user's input code string.
6. Provide a global 'summary', 'overallAnalogy', and a list of 'keyConcepts'.`;

    const prompt = `Language: ${language}
Level: ${level}

Source Code:
\`\`\`${language}
${code}
\`\`\`

Analyze the code and return structured JSON matching the schema.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: prompt,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            language: { type: Type.STRING },
            summary: { type: Type.STRING },
            overallAnalogy: { type: Type.STRING },
            keyConcepts: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  description: { type: Type.STRING },
                },
                required: ["title", "description"],
              },
            },
            lines: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  line: { type: Type.INTEGER },
                  code: { type: Type.STRING },
                  explanation: { type: Type.STRING },
                  analogy: { type: Type.STRING },
                  keyConcept: { type: Type.STRING },
                },
                required: ["line", "code", "explanation", "keyConcept"],
              },
            },
          },
          required: ["language", "summary", "overallAnalogy", "keyConcepts", "lines"],
        },
      },
    });

    const responseText = response.text || "{}";
    const data = JSON.parse(responseText);
    res.json(data);
  } catch (error: unknown) {
    console.error("Error in /api/explain:", error);
    const message =
      error instanceof Error ? error.message : "Failed to analyze and explain code.";
    res.status(500).json({ error: message });
  }
});

// ----------------------------------------------------
// 2. POST /api/debug - Code Debugger & Bug Finder
// ----------------------------------------------------
app.post("/api/debug", async (req, res) => {
  try {
    const body = req.body && typeof req.body === "object" ? req.body : {};
    const language = normalizeLabel(body.language, "javascript");
    const code = body.code;

    if (!code || typeof code !== "string" || !code.trim()) {
      return res.status(400).json({ error: "Code content is required for debugging." });
    }
    if (code.length > MAX_CODE_CHARS) {
      return res.status(413).json({ error: "Code payload exceeds maximum allowed size." });
    }

    const ai = getGeminiClient();

    const systemInstruction = `You are a beginner-focused AI Debugging Assistant for CodeLens.
Your mission is to find syntax errors, logical bugs, type mismatches, or runtime pitfalls in the given code snippet.
Rules:
1. Identify if there is a bug ('hasError': true or false).
2. Specify the exact 1-based line number where the issue manifests ('errorLine'). If no error, set errorLine to null or 0.
3. Classify bugType as 'syntax', 'logical', 'runtime', 'type', or 'none'.
4. Provide a simple summary, 'whatWentWrong', 'whyItHappened', and step-by-step 'fixRecommendation'.
5. Provide the complete corrected 'fixedCode'.
6. Provide 'diff' highlights listing what changed.`;

    const prompt = `Language: ${language}

Source Code:
\`\`\`${language}
${code}
\`\`\`

Debug this code and return JSON matching the schema.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: prompt,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            hasError: { type: Type.BOOLEAN },
            bugType: { type: Type.STRING },
            errorLine: { type: Type.INTEGER },
            summary: { type: Type.STRING },
            whatWentWrong: { type: Type.STRING },
            whyItHappened: { type: Type.STRING },
            fixRecommendation: { type: Type.STRING },
            fixedCode: { type: Type.STRING },
            diff: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  type: { type: Type.STRING, description: "'added' | 'removed' | 'unchanged'" },
                  lineContent: { type: Type.STRING },
                  description: { type: Type.STRING },
                },
                required: ["type", "lineContent"],
              },
            },
          },
          required: [
            "hasError",
            "bugType",
            "summary",
            "whatWentWrong",
            "whyItHappened",
            "fixRecommendation",
            "fixedCode",
          ],
        },
      },
    });

    const responseText = response.text || "{}";
    const data = JSON.parse(responseText);
    res.json(data);
  } catch (error: unknown) {
    console.error("Error in /api/debug:", error);
    const message = error instanceof Error ? error.message : "Failed to debug code.";
    res.status(500).json({ error: message });
  }
});

// ----------------------------------------------------
// 3. POST /api/explain-error - Terminal Stack Trace Translator
// ----------------------------------------------------
app.post("/api/explain-error", async (req, res) => {
  try {
    const body = req.body && typeof req.body === "object" ? req.body : {};
    const language = normalizeLabel(body.language, "general");
    const errorInput = body.error;

    if (!errorInput || typeof errorInput !== "string" || !errorInput.trim()) {
      return res.status(400).json({ error: "Terminal error trace is required." });
    }
    if (errorInput.length > MAX_CODE_CHARS) {
      return res.status(413).json({ error: "Terminal trace exceeds maximum allowed size." });
    }

    const ai = getGeminiClient();

    const systemInstruction = `You are the CodeLens Terminal Error Translator.
Your job is to translate complex, scary stack traces or compiler/build errors into simple, reassuring plain English for beginner developers.
Structure your output into 4 core sections:
1. errorName: Clear name of the error (e.g., ReferenceError, IndentationError, Module Not Found)
2. whatHappened: Plain English description of what failed in simple words
3. whereItHappened: File, line number, or context extracted from trace if available
4. whyItHappened: Root cause explanation in beginner terms
5. howToFix: Clear, step-by-step actionable bullet points
6. fixedCodeExample: Optional code snippet demonstrating the fix`;

    const prompt = `Language context (if any): ${language}

Terminal / Stack Trace Error:
\`\`\`
${errorInput}
\`\`\`

Translate this error into beginner-friendly JSON matching the schema.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: prompt,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            errorName: { type: Type.STRING },
            whatHappened: { type: Type.STRING },
            whereItHappened: { type: Type.STRING },
            whyItHappened: { type: Type.STRING },
            howToFix: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            fixedCodeExample: { type: Type.STRING },
          },
          required: ["errorName", "whatHappened", "whereItHappened", "whyItHappened", "howToFix"],
        },
      },
    });

    const responseText = response.text || "{}";
    const data = JSON.parse(responseText);
    res.json(data);
  } catch (err: unknown) {
    console.error("Error in /api/explain-error:", err);
    const message =
      err instanceof Error ? err.message : "Failed to translate terminal error.";
    res.status(500).json({ error: message });
  }
});

// Return JSON 404 for unmatched API routes rather than falling through to SPA HTML
app.all("/api/*", (_req, res) => {
  res.status(404).json({ error: "API endpoint not found." });
});

// Vite middleware & Static Serving
async function startServer() {
  if (!isProduction) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), "dist");
    const indexHtmlPath = path.join(distPath, "index.html");
    app.use(express.static(distPath, { index: false }));

    app.get("*", (req, res) => {
      if (req.path.startsWith("/assets/") || path.extname(req.path)) {
        return res.status(404).type("text/plain").send("Asset not found");
      }
      if (!fs.existsSync(indexHtmlPath)) {
        return res
          .status(500)
          .type("text/plain")
          .send("Production build missing: dist/index.html not found. Run npm run build.");
      }
      res.sendFile(indexHtmlPath);
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(
      `CodeLens Server running in ${isProduction ? "production" : "development"} mode on http://0.0.0.0:${PORT}`
    );
  });
}

startServer();
