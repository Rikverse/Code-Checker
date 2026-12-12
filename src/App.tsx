import React, { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { AlertCircle, RefreshCw } from "lucide-react";

import {
  AnalysisIssue,
  AnalysisMode,
  CodeSample,
  DebugResponse,
  ErrorTranslationResponse,
  ExplanationLevel,
  ExplanationResponse,
  LanguageType,
  NavSection,
  ProjectItem,
  ScanRecord,
  ToastMessage,
  UserSettings,
} from "./types";
import { SAMPLE_CODES } from "./data/samples";
import { downloadProjectZip } from "./utils/exportZip";
import { getLanguageMeta } from "./utils/languageUtils";
import {
  buildIssuesFromDebugResponse,
  buildIssuesFromTerminalResponse,
  runStaticAnalysis,
} from "./utils/staticAnalyzer";
import {
  loadProjects,
  loadScanHistory,
  loadUserSettings,
  saveProjects,
  saveScanHistory,
  saveUserSettings,
} from "./utils/storage";
import { ApiCommunicationError, postJsonWithTimeout } from "./utils/apiClient";
import { validateAnalysisSubmission } from "./utils/validation";

import { Sidebar } from "./components/layout/Sidebar";
import { TopNav } from "./components/layout/TopNav";
import { CodeEditor } from "./components/CodeEditor";
import { AnalysisControls } from "./components/workspace/AnalysisControls";
import { ResultsTable } from "./components/results/ResultsTable";
import { ExplainerView } from "./components/ExplainerView";
import { TerminalTranslatorView } from "./components/TerminalTranslatorView";
import { DashboardView } from "./components/views/DashboardView";
import { ProjectsView } from "./components/views/ProjectsView";
import { ScanHistoryView } from "./components/views/ScanHistoryView";
import { ReportsView } from "./components/views/ReportsView";
import { AISuggestionsView } from "./components/views/AISuggestionsView";
import { SettingsView } from "./components/views/SettingsView";
import { ToastContainer } from "./components/ui/ToastContainer";

export default function App() {
  const [settings, setSettings] = useState<UserSettings>(() => loadUserSettings());
  const [scanHistory, setScanHistory] = useState<ScanRecord[]>(() =>
    loadScanHistory()
  );
  const [projects, setProjects] = useState<ProjectItem[]>(() => loadProjects());

  // Navigation & Layout
  const [activeSection, setActiveSection] = useState<NavSection>("dashboard");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Analysis Workspace State
  const [analysisMode, setAnalysisMode] = useState<AnalysisMode>("debugger");
  const [language, setLanguage] = useState<LanguageType>(
    settings.defaultLanguage
  );
  const [level, setLevel] = useState<ExplanationLevel>(settings.defaultLevel);
  const [fileName, setFileName] = useState<string>(
    getLanguageMeta(settings.defaultLanguage).defaultFileName
  );
  const [code, setCode] = useState<string>(SAMPLE_CODES[2].code);
  const [resetSnapshot, setResetSnapshot] = useState<string>(
    SAMPLE_CODES[2].code
  );
  const [terminalErrorText, setTerminalErrorText] = useState<string>(
    SAMPLE_CODES[5].sampleError || ""
  );

  // Results State
  const [activeScanId, setActiveScanId] = useState<string | null>(null);
  const [issues, setIssues] = useState<AnalysisIssue[]>([]);
  const [hasRunDebugScan, setHasRunDebugScan] = useState(false);
  const [debugResult, setDebugResult] = useState<DebugResponse | null>(null);
  const [explanationResult, setExplanationResult] =
    useState<ExplanationResponse | null>(null);
  const [terminalResult, setTerminalResult] =
    useState<ErrorTranslationResponse | null>(null);

  // Interactive & Status States
  const [selectedLine, setSelectedLine] = useState<number | null>(null);
  const [errorLine, setErrorLine] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingStepIndex, setLoadingStepIndex] = useState(0);
  const [isExporting, setIsExporting] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Persist scan history and settings
  useEffect(() => {
    saveScanHistory(scanHistory);
  }, [scanHistory]);

  useEffect(() => {
    saveUserSettings(settings);
  }, [settings]);

  useEffect(() => {
    saveProjects(projects);
  }, [projects]);

  const toastTimersRef = useRef<Map<string, ReturnType<typeof setTimeout>>>(
    new Map()
  );
  const activeRequestAbortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    const timers = toastTimersRef.current;
    return () => {
      activeRequestAbortRef.current?.abort();
      for (const timer of timers.values()) {
        clearTimeout(timer);
      }
      timers.clear();
    };
  }, []);

  const addToast = useCallback(
    (toast: Omit<ToastMessage, "id">) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev, { ...toast, id }]);
      const timer = setTimeout(() => {
        toastTimersRef.current.delete(id);
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4000);
      toastTimersRef.current.set(id, timer);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    const timer = toastTimersRef.current.get(id);
    if (timer) {
      clearTimeout(timer);
      toastTimersRef.current.delete(id);
    }
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const handleLanguageChange = (nextLang: LanguageType) => {
    setLanguage(nextLang);
    setFileName(getLanguageMeta(nextLang).defaultFileName);
  };

  const handleStartNewAnalysis = () => {
    setActiveSection("analysis");
    setApiError(null);
  };

  const handleRunAction = async () => {
    const validation = validateAnalysisSubmission({
      mode: analysisMode,
      language,
      code,
      level,
      terminalErrorText,
    });

    if (validation.valid === false) {
      setApiError(validation.message);
      addToast({
        type: "warning",
        title: "Validation Error",
        description: validation.message,
      });
      return;
    }

    activeRequestAbortRef.current?.abort();
    const requestAbort = new AbortController();
    activeRequestAbortRef.current = requestAbort;

    setIsLoading(true);
    setLoadingStepIndex(0);
    setApiError(null);
    setSelectedLine(null);

    const startTime = performance.now();
    const scanId = `scan-${Date.now()}`;
    const currentFile =
      analysisMode === "terminal"
        ? "terminal.log"
        : fileName || getLanguageMeta(language).defaultFileName;

    // Step 1: Run deterministic local syntax & static checks independently
    // from the remote API call so syntax errors are never confused with API failures.
    let staticIssues: AnalysisIssue[] = [];
    if (analysisMode === "debugger" && settings.enableStaticChecks) {
      staticIssues = runStaticAnalysis(code, language, currentFile);
      setIssues(staticIssues);
      setHasRunDebugScan(true);
      const firstSyntax = staticIssues.find(
        (issue) => issue.category === "Syntax" && issue.line !== null
      );
      setErrorLine(firstSyntax?.line ?? null);
    }

    try {
      if (analysisMode === "debugger") {
        setLoadingStepIndex(1);

        // Step 2: Gemini AI debug inspection (preserves original code verbatim)
        const { ok, data } = await postJsonWithTimeout<DebugResponse>(
          "/api/debug",
          { language, code },
          requestAbort.signal
        );

        if (!ok) {
          throw new ApiCommunicationError(
            data.error || "Failed to debug code",
            data.errorKind || "http",
            undefined,
            data.code
          );
        }

        setLoadingStepIndex(2);
        const aiIssues = buildIssuesFromDebugResponse(data, code, currentFile);
        const combinedIssues = [...aiIssues, ...staticIssues];

        setDebugResult(data);
        setIssues(combinedIssues);
        setHasRunDebugScan(true);
        const firstStaticSyntax = staticIssues.find(
          (issue) => issue.category === "Syntax" && issue.line !== null
        );
        setErrorLine(
          data.errorLine && data.errorLine > 0
            ? data.errorLine
            : firstStaticSyntax?.line ?? null
        );
        setActiveScanId(scanId);

        const newRecord: ScanRecord = {
          id: scanId,
          timestamp: new Date().toISOString(),
          mode: "debugger",
          language,
          fileName: currentFile,
          lineCount: code.split("\n").length,
          code,
          issues: combinedIssues,
          summary: data.summary || "Completed code scan",
          resolvedCount: 0,
          durationMs: Math.max(100, Math.round(performance.now() - startTime)),
          debugResult: data,
        };
        setScanHistory((prev) => [newRecord, ...prev]);

        addToast({
          type: combinedIssues.length > 0 ? "info" : "success",
          title: "Analysis Complete",
          description:
            combinedIssues.length > 0
              ? `Detected ${combinedIssues.length} finding${
                  combinedIssues.length === 1 ? "" : "s"
                } in ${currentFile}.`
              : `No issues detected in ${currentFile}.`,
        });
      } else if (analysisMode === "explainer") {
        setLoadingStepIndex(1);
        const { ok, data } = await postJsonWithTimeout<ExplanationResponse>(
          "/api/explain",
          { language, code, level },
          requestAbort.signal
        );

        if (!ok) {
          throw new ApiCommunicationError(
            data.error || "Failed to explain code",
            data.errorKind || "http",
            undefined,
            data.code
          );
        }

        setExplanationResult(data);
        setActiveScanId(scanId);

        const newRecord: ScanRecord = {
          id: scanId,
          timestamp: new Date().toISOString(),
          mode: "explainer",
          language,
          fileName: currentFile,
          lineCount: code.split("\n").length,
          code,
          issues: [],
          summary: data.summary || "Generated line-by-line explanation",
          resolvedCount: 0,
          durationMs: Math.max(100, Math.round(performance.now() - startTime)),
          explanationResult: data,
        };
        setScanHistory((prev) => [newRecord, ...prev]);

        addToast({
          type: "success",
          title: "Explanation Ready",
          description: `Mapped ${Array.isArray(data.lines) ? data.lines.length : 0} lines for ${currentFile}.`,
        });
      } else if (analysisMode === "terminal") {
        setLoadingStepIndex(1);
        const { ok, data } = await postJsonWithTimeout<ErrorTranslationResponse>(
          "/api/explain-error",
          { language, error: terminalErrorText },
          requestAbort.signal
        );

        if (!ok) {
          throw new ApiCommunicationError(
            data.error || "Failed to translate error",
            data.errorKind || "http",
            undefined,
            data.code
          );
        }

        setTerminalResult(data);
        setActiveScanId(scanId);

        const termIssues = buildIssuesFromTerminalResponse(data, currentFile);
        const newRecord: ScanRecord = {
          id: scanId,
          timestamp: new Date().toISOString(),
          mode: "terminal",
          language,
          fileName: currentFile,
          lineCount: terminalErrorText.split("\n").length,
          code,
          terminalErrorText,
          issues: termIssues,
          summary: data.errorName || "Terminal stack trace translated",
          resolvedCount: 0,
          durationMs: Math.max(100, Math.round(performance.now() - startTime)),
          terminalResult: data,
        };
        setScanHistory((prev) => [newRecord, ...prev]);

        addToast({
          type: "success",
          title: "Error Translated",
          description: data.errorName || "Stack trace diagnostics ready.",
        });
      }
    } catch (err: unknown) {
      if (err instanceof DOMException && err.name === "AbortError") {
        return;
      }

      const rawMessage =
        err instanceof Error ? err.message : "An unexpected error occurred.";
      const hasLocalSyntaxFindings =
        analysisMode === "debugger" &&
        staticIssues.some((issue) => issue.category === "Syntax");
      const displayMessage = hasLocalSyntaxFindings
        ? `API communication error: ${rawMessage} (Local static syntax findings are shown below.)`
        : rawMessage;

      console.error("Analysis API Communication Error:", rawMessage);
      setApiError(displayMessage);
      addToast({
        type: "error",
        title: "API Communication Error",
        description: rawMessage,
      });
    } finally {
      if (activeRequestAbortRef.current === requestAbort) {
        activeRequestAbortRef.current = null;
      }
      setIsLoading(false);
    }
  };

  const handleSelectSample = (sample: CodeSample) => {
    setLanguage(sample.language);
    setFileName(getLanguageMeta(sample.language).defaultFileName);
    setApiError(null);
    setSelectedLine(null);
    setErrorLine(null);

    if (sample.category === "terminal" && sample.sampleError) {
      setTerminalErrorText(sample.sampleError);
      if (sample.code) {
        setCode(sample.code);
        setResetSnapshot(sample.code);
      }
      setAnalysisMode("terminal");
    } else if (sample.category === "debugger") {
      setCode(sample.code);
      setResetSnapshot(sample.code);
      setAnalysisMode("debugger");
    } else {
      setCode(sample.code);
      setResetSnapshot(sample.code);
      setAnalysisMode("explainer");
    }

    setActiveSection("analysis");
    addToast({
      type: "info",
      title: "Template Loaded",
      description: `${sample.title} is ready in the editor.`,
    });
  };

  const handleOpenScan = (scan: ScanRecord) => {
    setAnalysisMode(scan.mode);
    setLanguage(scan.language);
    setFileName(scan.fileName);
    setCode(scan.code);
    setResetSnapshot(scan.code);
    if (scan.terminalErrorText) {
      setTerminalErrorText(scan.terminalErrorText);
    }
    setActiveScanId(scan.id);
    setIssues(scan.issues);
    setDebugResult(scan.debugResult || null);
    setExplanationResult(scan.explanationResult || null);
    setTerminalResult(scan.terminalResult || null);
    setHasRunDebugScan(scan.mode === "debugger");
    setErrorLine(scan.debugResult?.errorLine || null);
    setSelectedLine(null);
    setApiError(null);
    setActiveSection("analysis");
  };

  const handleToggleIssueResolved = (issueId: string) => {
    let resolvedDelta = 0;
    const nextIssues = issues.map((issue) => {
      if (issue.id !== issueId) return issue;
      const nextResolved = !issue.resolved;
      resolvedDelta = nextResolved ? 1 : -1;
      return { ...issue, resolved: nextResolved };
    });

    setIssues(nextIssues);

    if (activeScanId) {
      setScanHistory((prev) =>
        prev.map((scan) =>
          scan.id === activeScanId
            ? {
                ...scan,
                issues: nextIssues,
                resolvedCount: Math.max(0, scan.resolvedCount + resolvedDelta),
              }
            : scan
        )
      );
    }
  };

  const handleApplyFix = (fixedCode: string) => {
    setCode(fixedCode);
    setErrorLine(null);

    // Mark AI issue(s) on the active scan as resolved
    let newlyResolved = 0;
    const updatedIssues = issues.map((issue) => {
      if (issue.source === "ai" && !issue.resolved) {
        newlyResolved += 1;
        return { ...issue, resolved: true };
      }
      return issue;
    });

    setIssues(updatedIssues);

    if (activeScanId && newlyResolved > 0) {
      setScanHistory((prev) =>
        prev.map((scan) =>
          scan.id === activeScanId
            ? {
                ...scan,
                issues: updatedIssues,
                resolvedCount: scan.resolvedCount + newlyResolved,
              }
            : scan
        )
      );
    }

    addToast({
      type: "success",
      title: "Fix Applied to Editor",
      description: "The AI-suggested code correction has been applied.",
    });
  };

  const handleResetCode = () => {
    if (analysisMode === "terminal") {
      setTerminalErrorText(SAMPLE_CODES[5].sampleError || "");
    } else {
      setCode(resetSnapshot);
    }
    setErrorLine(null);
    setSelectedLine(null);
    addToast({
      type: "info",
      title: "Editor Reset",
      description: "Restored editor contents to the baseline snippet.",
    });
  };

  const handleExportZip = async () => {
    setIsExporting(true);
    try {
      await downloadProjectZip();
      addToast({
        type: "success",
        title: "Archive Exported",
        description: "Downloaded project archive (.zip).",
      });
    } catch (err) {
      console.error("Failed to export zip", err);
      addToast({
        type: "error",
        title: "Export Failed",
        description: "Unable to create zip archive.",
      });
    } finally {
      setIsExporting(false);
    }
  };

  const handleSaveSettings = (next: UserSettings) => {
    setSettings(next);
    setLanguage(next.defaultLanguage);
    setLevel(next.defaultLevel);
    addToast({
      type: "success",
      title: "Preferences Saved",
      description: "Workspace and editor settings have been updated.",
    });
  };

  const handleSaveCurrentProject = () => {
    const targetName = fileName || getLanguageMeta(language).defaultFileName;
    const now = new Date().toISOString();
    setProjects((prev) => {
      const existing = prev.find(
        (p) => p.fileName === targetName && p.language === language
      );
      if (existing) {
        return prev.map((p) =>
          p.id === existing.id ? { ...p, code, updatedAt: now } : p
        );
      }
      const created: ProjectItem = {
        id: `proj-${Date.now()}`,
        name: targetName.replace(/\.[^.]+$/, "") || "Workspace File",
        fileName: targetName,
        language,
        description: `${language.toUpperCase()} source file saved from Code Analyzer`,
        code,
        updatedAt: now,
      };
      return [created, ...prev];
    });
    addToast({
      type: "success",
      title: "Saved to My Projects",
      description: `${targetName} is saved in your workspace.`,
    });
  };

  const handleOpenProject = (project: ProjectItem) => {
    setLanguage(project.language);
    setFileName(project.fileName);
    setCode(project.code);
    setResetSnapshot(project.code);
    setAnalysisMode("debugger");
    setErrorLine(null);
    setSelectedLine(null);
    setApiError(null);
    setActiveSection("analysis");
  };

  const handleCreateProject = (
    draft: Omit<ProjectItem, "id" | "updatedAt">
  ) => {
    const created: ProjectItem = {
      ...draft,
      id: `proj-${Date.now()}`,
      updatedAt: new Date().toISOString(),
    };
    setProjects((prev) => [created, ...prev]);
    handleOpenProject(created);
    addToast({
      type: "success",
      title: "Project Created",
      description: `${created.name} opened in Code Analyzer.`,
    });
  };

  return (
    <div className="relative min-h-screen bg-[#070B14] text-[#F1F5FA] flex font-sans selection:bg-[#35C8F4]/25 selection:text-[#F1F5FA] antialiased overflow-x-hidden">
      <div className="ambient-cockpit" aria-hidden="true" />

      {/* Collapsible Left Sidebar */}
      <div className="relative z-10 flex w-full min-w-0">
        <Sidebar
        activeSection={activeSection}
        onSelectSection={setActiveSection}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        scanCount={scanHistory.length}
        projectCount={projects.length}
        settings={settings}
      />

      {/* Right Main Shell */}
      <div className="flex-1 min-w-0 flex flex-col">
        <TopNav
          activeSection={activeSection}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onStartNewAnalysis={handleStartNewAnalysis}
          onExportZip={handleExportZip}
          isExporting={isExporting}
          isAnalyzing={isLoading}
          analysisStepIndex={loadingStepIndex}
        />

        <main className="flex-1 w-full max-w-[1440px] mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
          {/* API Error Banner */}
          {apiError && (
            <div
              role="alert"
              className="bg-[#F06464]/10 border border-[#F06464]/30 text-[#F1F5FA] px-4 py-3 rounded-xl flex flex-wrap items-center justify-between gap-3"
            >
              <div className="flex items-center gap-2.5 text-xs sm:text-sm font-medium">
                <AlertCircle className="w-4 h-4 text-[#F06464] shrink-0" />
                <span>{apiError}</span>
              </div>
              <button
                type="button"
                onClick={handleRunAction}
                className="inline-flex items-center gap-1.5 text-xs bg-[#F06464] hover:bg-[#DC5151] text-white px-3 py-1.5 rounded-lg font-semibold transition-colors cursor-pointer whitespace-nowrap"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Retry</span>
              </button>
            </div>
          )}

          <AnimatePresence mode="wait">
            <motion.div
              key={activeSection}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.16 }}
            >
              {activeSection === "dashboard" && (
                <DashboardView
                  scanHistory={scanHistory}
                  projects={projects}
                  onStartNewAnalysis={handleStartNewAnalysis}
                  onSelectSample={handleSelectSample}
                  onOpenScan={handleOpenScan}
                  onOpenProject={handleOpenProject}
                  onNavigate={setActiveSection}
                />
              )}

              {activeSection === "analysis" && (
                <div className="space-y-5">
                  <AnalysisControls
                    mode={analysisMode}
                    onModeChange={(nextMode) => {
                      setAnalysisMode(nextMode);
                      setApiError(null);
                    }}
                    level={level}
                    onLevelChange={setLevel}
                    onSelectSample={handleSelectSample}
                  />

                  <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
                    {/* Left Column: Dark IDE Workspace + CodeMirror Editor */}
                    <div className="xl:col-span-6 h-[520px] sm:h-[580px] xl:h-[660px] xl:sticky xl:top-20 flex flex-col min-w-0">
                      <CodeEditor
                        code={code}
                        setCode={setCode}
                        language={language}
                        setLanguage={handleLanguageChange}
                        fileName={fileName}
                        setFileName={setFileName}
                        highlightedLine={selectedLine}
                        errorLine={errorLine}
                        onLineClick={(line) => setSelectedLine(line)}
                        onRunAction={handleRunAction}
                        onResetCode={handleResetCode}
                        isLoading={isLoading}
                        loadingStage={
                          loadingStepIndex === 0
                            ? "Running static checks..."
                            : "Analyzing with Gemini..."
                        }
                        mode={analysisMode}
                        terminalErrorText={terminalErrorText}
                        setTerminalErrorText={setTerminalErrorText}
                        settings={settings}
                        projects={projects}
                        onOpenProject={handleOpenProject}
                        onSelectSample={handleSelectSample}
                        onFileLoaded={(loadedName, detected) => {
                          addToast({
                            type: "success",
                            title: "File Loaded",
                            description: detected
                              ? `Loaded ${loadedName} (${detected}).`
                              : `Loaded ${loadedName}.`,
                          });
                        }}
                        onFileError={(errMsg) => {
                          addToast({
                            type: "warning",
                            title: "File Upload Rejected",
                            description: errMsg,
                          });
                        }}
                        onSaveProject={handleSaveCurrentProject}
                        onFormatApplied={() => {
                          addToast({
                            type: "info",
                            title: "Code Formatted",
                            description: `Normalized indentation (${settings.tabSize} spaces).`,
                          });
                        }}
                      />
                    </div>

                    {/* Right Column: Structured Results & AI Insights */}
                    <div className="xl:col-span-6 xl:min-h-[660px] min-h-[520px] flex flex-col min-w-0">
                      {analysisMode === "debugger" && (
                        <ResultsTable
                          issues={issues}
                          debugResult={debugResult}
                          isLoading={isLoading}
                          loadingStepIndex={loadingStepIndex}
                          hasRunScan={hasRunDebugScan}
                          onJumpToLine={(line) => setSelectedLine(line)}
                          onToggleResolved={handleToggleIssueResolved}
                          onApplyFix={handleApplyFix}
                          onRunScan={handleRunAction}
                        />
                      )}

                      {analysisMode === "explainer" && (
                        <ExplainerView
                          data={explanationResult}
                          isLoading={isLoading}
                          selectedLine={selectedLine}
                          onLineSelect={(line) => setSelectedLine(line)}
                          onRunExplain={handleRunAction}
                        />
                      )}

                      {analysisMode === "terminal" && (
                        <TerminalTranslatorView
                          data={terminalResult}
                          isLoading={isLoading}
                          onRunTranslate={handleRunAction}
                        />
                      )}
                    </div>
                  </div>
                </div>
              )}

              {activeSection === "projects" && (
                <ProjectsView
                  projects={projects}
                  onOpenProject={handleOpenProject}
                  onCreateProject={handleCreateProject}
                  onDeleteProject={(id) => {
                    setProjects((prev) => prev.filter((p) => p.id !== id));
                    addToast({
                      type: "info",
                      title: "Project Deleted",
                      description: "Removed project from My Projects.",
                    });
                  }}
                  onStartNewAnalysis={handleStartNewAnalysis}
                />
              )}

              {activeSection === "history" && (
                <ScanHistoryView
                  scanHistory={scanHistory}
                  onOpenScan={handleOpenScan}
                  onDeleteScan={(id) => {
                    setScanHistory((prev) => prev.filter((s) => s.id !== id));
                    addToast({
                      type: "info",
                      title: "Scan Removed",
                      description: "Removed entry from scan history.",
                    });
                  }}
                  onClearHistory={() => {
                    setScanHistory([]);
                    setActiveScanId(null);
                    addToast({
                      type: "info",
                      title: "History Cleared",
                      description: "All scan records have been deleted.",
                    });
                  }}
                  onStartNewAnalysis={handleStartNewAnalysis}
                />
              )}

              {activeSection === "reports" && (
                <ReportsView
                  scanHistory={scanHistory}
                  onStartNewAnalysis={handleStartNewAnalysis}
                />
              )}

              {activeSection === "ai-suggestions" && (
                <AISuggestionsView
                  scanHistory={scanHistory}
                  onOpenScan={handleOpenScan}
                  onStartNewAnalysis={handleStartNewAnalysis}
                />
              )}

              {activeSection === "settings" && (
                <SettingsView
                  settings={settings}
                  onSaveSettings={handleSaveSettings}
                  onClearHistory={() => {
                    setScanHistory([]);
                    setActiveScanId(null);
                    addToast({
                      type: "info",
                      title: "History Cleared",
                      description: "All scan records have been deleted.",
                    });
                  }}
                  scanCount={scanHistory.length}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
      </div>

      {/* Toast Notifications */}
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
