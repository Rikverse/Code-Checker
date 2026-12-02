import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "5mb" }));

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

// ----------------------------------------------------
// 1. POST /api/explain - Line-by-line Code Explainer
// ----------------------------------------------------
app.post("/api/explain", async (req, res) => {
  try {
    const { language = "javascript", code, level = "beginner" } = req.body;

    if (!code || typeof code !== "string" || !code.trim()) {
      return res.status(400).json({ error: "Code content is required." });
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
  } catch (error: any) {
    console.error("Error in /api/explain:", error);
    res.status(500).json({
      error: error?.message || "Failed to analyze and explain code.",
    });
  }
});

// ----------------------------------------------------
// 2. POST /api/debug - Code Debugger & Bug Finder
// ----------------------------------------------------
app.post("/api/debug", async (req, res) => {
  try {
    const { language = "javascript", code } = req.body;

    if (!code || typeof code !== "string" || !code.trim()) {
      return res.status(400).json({ error: "Code content is required for debugging." });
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
  } catch (error: any) {
    console.error("Error in /api/debug:", error);
    res.status(500).json({
      error: error?.message || "Failed to debug code.",
    });
  }
});

// ----------------------------------------------------
// 3. POST /api/explain-error - Terminal Stack Trace Translator
// ----------------------------------------------------
app.post("/api/explain-error", async (req, res) => {
  try {
    const { language = "general", error } = req.body;

    if (!error || typeof error !== "string" || !error.trim()) {
      return res.status(400).json({ error: "Terminal error trace is required." });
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
${error}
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
  } catch (err: any) {
    console.error("Error in /api/explain-error:", err);
    res.status(500).json({
      error: err?.message || "Failed to translate terminal error.",
    });
  }
});

// Vite middleware & Static Serving
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`CodeLens Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
