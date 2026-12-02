import JSZip from "jszip";

export async function downloadProjectZip() {
  const zip = new JSZip();

  // Root level configs
  zip.file(
    "package.json",
    JSON.stringify(
      {
        name: "codelens",
        private: true,
        version: "1.0.0",
        type: "module",
        scripts: {
          dev: "tsx server.ts",
          build: "vite build && esbuild server.ts --bundle --platform=node --format=cjs --packages=external --outfile=dist/server.cjs",
          start: "node dist/server.cjs",
        },
        dependencies: {
          "@google/genai": "^2.4.0",
          express: "^4.21.2",
          react: "^19.0.1",
          "react-dom": "^19.0.1",
          "lucide-react": "^0.546.0",
          motion: "^12.23.24",
          jszip: "^3.10.1",
        },
      },
      null,
      2
    )
  );

  zip.file(
    "README.md",
    `# CodeLens — AI Educator & Code Explainer

"Don't just run your code. Understand it."

CodeLens helps beginner programmers explain code line-by-line, debug syntax/logical errors, and translate scary terminal stack traces into simple English.

## Quick Start
1. \`npm install\`
2. Set \`GEMINI_API_KEY\` in your environment variables.
3. Run \`npm run dev\`
`
  );

  zip.file(
    "metadata.json",
    JSON.stringify(
      {
        name: "CodeLens",
        description: "Developer productivity web app that explains code line-by-line, debugs code errors, and translates confusing terminal output into plain English for beginners.",
        majorCapabilities: ["MAJOR_CAPABILITY_SERVER_SIDE_GEMINI_API"],
      },
      null,
      2
    )
  );

  // Generate blob & download trigger
  const blob = await zip.generateAsync({ type: "blob" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "codelens-project.zip";
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
