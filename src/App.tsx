import React, { useState } from "react";
import { Navbar } from "./components/Navbar";
import { CodeEditor } from "./components/CodeEditor";
import { ExplainerView } from "./components/ExplainerView";
import { DebuggerView } from "./components/DebuggerView";
import { TerminalTranslatorView } from "./components/TerminalTranslatorView";
import { SamplesList } from "./components/SamplesList";
import { downloadProjectZip } from "./utils/exportZip";
import {
  LanguageType,
  TabType,
  ExplanationLevel,
  ExplanationResponse,
  DebugResponse,
  ErrorTranslationResponse,
  CodeSample,
} from "./types";
import { SAMPLE_CODES } from "./data/samples";
import { AlertCircle, RefreshCw } from "lucide-react";

export default function App() {
  const [activeTab, setActiveTab] = useState<TabType>("explainer");
  const [level, setLevel] = useState<ExplanationLevel>("beginner");
  const [language, setLanguage] = useState<LanguageType>("javascript");

  // Initial code state loaded with a clean default sample
  const [code, setCode] = useState<string>(SAMPLE_CODES[0].code);
  const [terminalErrorText, setTerminalErrorText] = useState<string>(
    SAMPLE_CODES[5].sampleError || ""
  );

  // Results State
  const [explanationResult, setExplanationResult] =
    useState<ExplanationResponse | null>(null);
  const [debugResult, setDebugResult] = useState<DebugResponse | null>(null);
  const [terminalResult, setTerminalResult] =
    useState<ErrorTranslationResponse | null>(null);

  // UI Interactive States
  const [selectedLine, setSelectedLine] = useState<number | null>(null);
  const [errorLine, setErrorLine] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [apiError, setApiError] = useState<string | null>(null);

  // Run AI Action based on active tab
  const handleRunAction = async () => {
    setIsLoading(true);
    setApiError(null);
    setSelectedLine(null);

    try {
      if (activeTab === "explainer") {
        const res = await fetch("/api/explain", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ language, code, level }),
        });

        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Failed to explain code");
        setExplanationResult(data);
      } else if (activeTab === "debugger") {
        const res = await fetch("/api/debug", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ language, code }),
        });

        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Failed to debug code");
        setDebugResult(data);
        if (data.errorLine) {
          setErrorLine(data.errorLine);
        } else {
          setErrorLine(null);
        }
      } else if (activeTab === "terminal") {
        const res = await fetch("/api/explain-error", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ language, error: terminalErrorText }),
        });

        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Failed to translate error");
        setTerminalResult(data);
      }
    } catch (err: any) {
      console.error("API Error:", err);
      setApiError(err?.message || "An unexpected error occurred.");
    } finally {
      setIsLoading(false);
    }
  };

  // Sample Selection
  const handleSelectSample = (sample: CodeSample) => {
    setLanguage(sample.language);
    setApiError(null);

    if (sample.category === "terminal" && sample.sampleError) {
      setTerminalErrorText(sample.sampleError);
      if (sample.code) setCode(sample.code);
      setActiveTab("terminal");
    } else if (sample.category === "debugger") {
      setCode(sample.code);
      setActiveTab("debugger");
    } else {
      setCode(sample.code);
      setActiveTab("explainer");
    }
  };

  // Apply Debug Fixed Code to Editor
  const handleApplyFix = (fixedCode: string) => {
    setCode(fixedCode);
    setErrorLine(null);
  };

  // Export Zip
  const handleExportZip = async () => {
    setIsExporting(true);
    try {
      await downloadProjectZip();
    } catch (e) {
      console.error("Failed to export zip", e);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#080808] text-zinc-200 flex flex-col font-sans selection:bg-amber-500/30 selection:text-white antialiased">
      {/* Top Navbar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        level={level}
        setLevel={setLevel}
        onExportZip={handleExportZip}
        isExporting={isExporting}
      />

      {/* Main Workspace */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
        {/* API Error Toast Banner */}
        {apiError && (
          <div className="bg-rose-950/80 border border-rose-800/50 text-rose-200 px-4 py-3 rounded-2xl flex items-center justify-between gap-3 shadow-xl backdrop-blur-sm">
            <div className="flex items-center space-x-2 text-xs font-medium">
              <AlertCircle className="w-5 h-5 text-rose-400 shrink-0" />
              <span>{apiError}</span>
            </div>
            <button
              onClick={handleRunAction}
              className="flex items-center space-x-1 text-xs bg-rose-900 hover:bg-rose-800 text-rose-100 border border-rose-700/50 px-3 py-1.5 rounded-lg font-semibold transition-colors cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Retry</span>
            </button>
          </div>
        )}

        {/* Tab View Switcher */}
        {activeTab === "samples" ? (
          <SamplesList
            onSelectSample={handleSelectSample}
            activeTab={activeTab}
          />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Column: Code Editor */}
            <div className="lg:col-span-6 h-[580px] lg:h-[680px]">
              <CodeEditor
                code={code}
                setCode={setCode}
                language={language}
                setLanguage={setLanguage}
                highlightedLine={selectedLine}
                errorLine={errorLine}
                onLineClick={(line) => setSelectedLine(line)}
                onRunAction={handleRunAction}
                isLoading={isLoading}
                activeTab={activeTab}
                terminalErrorText={terminalErrorText}
                setTerminalErrorText={setTerminalErrorText}
              />
            </div>

            {/* Right Column: AI Analysis Panels */}
            <div className="lg:col-span-6 min-h-[580px]">
              {activeTab === "explainer" && (
                <ExplainerView
                  data={explanationResult}
                  isLoading={isLoading}
                  selectedLine={selectedLine}
                  onLineSelect={(line) => setSelectedLine(line)}
                />
              )}

              {activeTab === "debugger" && (
                <DebuggerView
                  data={debugResult}
                  isLoading={isLoading}
                  onApplyFix={handleApplyFix}
                />
              )}

              {activeTab === "terminal" && (
                <TerminalTranslatorView
                  data={terminalResult}
                  isLoading={isLoading}
                />
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
