import { useEffect, useRef, useState } from "react";
import {
  Activity,
  AlertTriangle,
  ArrowUp,
  BrainCircuit,
  Copy,
  RefreshCw,
  Sparkles,
  Trash2,
  User,
  Bug,
  Search,
  ChevronDown,
  LoaderCircle,
} from "lucide-react";

import {
  chatWithAI,
  getMyWorkspaces,
  getWorkspaceIssues,
  type Workspace,
  type Issue,
} from "../../services/api";

import AITaskBreakdown from "./AITaskBreakdown";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
}

const suggestedPrompts = [
  {
    title: "Debug an error",
    description: "Understand and fix a programming error.",
    prompt:
      "Explain how to debug a Node.js Express API returning a 500 error. Give me a systematic debugging approach.",
    icon: AlertTriangle,
  },
  {
    title: "Plan a feature",
    description: "Break down a development feature into tasks.",
    prompt:
      "Create a detailed implementation plan for adding real-time notifications to a React and Express application.",
    icon: Activity,
  },
  {
    title: "Architecture advice",
    description: "Improve application architecture.",
    prompt:
      "Explain best practices for designing a scalable full-stack SaaS application using React, Express and PostgreSQL.",
    icon: BrainCircuit,
  },
];

export default function AI() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [prompt, setPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
  const [selectedWorkspace, setSelectedWorkspace] = useState("");
  const [issues, setIssues] = useState<Issue[]>([]);
  const [selectedIssue, setSelectedIssue] = useState("");

  const [workspaceLoading, setWorkspaceLoading] = useState(true);
  const [issuesLoading, setIssuesLoading] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [analysisError, setAnalysisError] = useState("");

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Load authenticated user's workspaces.
  useEffect(() => {
    let active = true;

    const loadWorkspaces = async () => {
      try {
        const response = await getMyWorkspaces();

        if (!active) return;

        setWorkspaces(response.data);

        if (response.data.length > 0) {
          setIssuesLoading(true);
          setSelectedWorkspace(String(response.data[0].id));
        }
      } catch (err) {
        if (active) {
          setAnalysisError(
            err instanceof Error
              ? err.message
              : "Unable to load workspaces.",
          );
        }
      } finally {
        if (active) {
          setWorkspaceLoading(false);
        }
      }
    };

    void loadWorkspaces();

    return () => {
      active = false;
    };
  }, []);

  // Load issues when the selected workspace changes.
  useEffect(() => {
    if (!selectedWorkspace) return;

    let active = true;

    const loadIssues = async () => {
      setAnalysisError("");

      try {
        const response = await getWorkspaceIssues(
          Number(selectedWorkspace),
        );

        if (active) {
          setIssues(response.issues);
        }
      } catch (err) {
        if (active) {
          setIssues([]);
          setAnalysisError(
            err instanceof Error
              ? err.message
              : "Unable to load workspace issues.",
          );
        }
      } finally {
        if (active) {
          setIssuesLoading(false);
        }
      }
    };

    void loadIssues();

    return () => {
      active = false;
    };
  }, [selectedWorkspace]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages, loading]);

  const handleWorkspaceChange = (workspaceId: string) => {
    setSelectedWorkspace(workspaceId);
    setIssues([]);
    setSelectedIssue("");
    setAnalysisError("");

    if (workspaceId) {
      setIssuesLoading(true);
    } else {
      setIssuesLoading(false);
    }
  };

  const sendMessage = async (text?: string) => {
    const messageText = (text ?? prompt).trim();

    if (!messageText || loading) return;

    const userMessage: Message = {
      id: crypto.randomUUID(),
      role: "user",
      content: messageText,
    };

    setMessages((previous) => [...previous, userMessage]);
    setPrompt("");
    setError("");
    setLoading(true);

    try {
      const response = await chatWithAI({
        prompt: messageText,
      });

      setMessages((previous) => [
        ...previous,
        {
          id: crypto.randomUUID(),
          role: "assistant",
          content: response.data.answer,
        },
      ]);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to connect to DevFlow AI. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  // Analyze the selected real database issue.
  const analyzeIssue = async () => {
    const issue = issues.find(
      (item) => String(item.id) === selectedIssue,
    );

    if (!issue || analyzing) return;

    const workspace = workspaces.find(
      (item) => String(item.id) === selectedWorkspace,
    );

    setAnalyzing(true);
    setAnalysisError("");

    const analysisPrompt = `
You are DevFlow AI, an expert software debugging and issue analysis assistant.

Analyze the following actual issue retrieved from the DevFlow database.

WORKSPACE:
${workspace?.name ?? "Unknown workspace"}

ISSUE ID:
${issue.id}

ISSUE TITLE:
${issue.title}

ISSUE DESCRIPTION:
${issue.description || "No description provided."}

CURRENT STATUS:
${issue.status}

CURRENT PRIORITY:
${issue.priority}

LABELS:
${issue.labels.length > 0 ? issue.labels.join(", ") : "No labels"}

PROJECT ID:
${issue.projectId}

CREATED:
${issue.createdAt}

Provide a detailed and practical analysis using these sections:

1. PROBLEM UNDERSTANDING
Explain what the issue means.

2. POSSIBLE ROOT CAUSES
List likely technical causes. Clearly distinguish hypotheses from confirmed facts.

3. DEBUGGING STEPS
Provide a step-by-step debugging approach.

4. RECOMMENDED SOLUTION
Suggest practical fixes and relevant code examples where useful.

5. TESTING STRATEGY
Explain how to verify that the issue is resolved.

6. PRIORITY RECOMMENDATION
Evaluate whether the current priority (${issue.priority}) is appropriate and explain why.

7. PREVENTION
Suggest ways to prevent similar issues in the future.

Important:
- Do not pretend you have inspected the source code or logs.
- Do not invent technical facts that are not provided.
- Clearly identify assumptions.
- Give actionable engineering recommendations.
`;

    try {
      const response = await chatWithAI({
        prompt: analysisPrompt,
      });

      setMessages((previous) => [
        ...previous,
        {
          id: crypto.randomUUID(),
          role: "user",
          content: `Analyze issue #${issue.id}: ${issue.title}`,
        },
        {
          id: crypto.randomUUID(),
          role: "assistant",
          content: response.data.answer,
        },
      ]);

      setAnalysisError("");
    } catch (err) {
      setAnalysisError(
        err instanceof Error
          ? err.message
          : "Unable to analyze this issue.",
      );
    } finally {
      setAnalyzing(false);
    }
  };

  const clearConversation = () => {
    if (loading || analyzing) return;

    setMessages([]);
    setError("");
    setPrompt("");
    setAnalysisError("");
  };

  const copyMessage = async (content: string) => {
    try {
      await navigator.clipboard.writeText(content);
    } catch {
      setError("Unable to copy this message.");
    }
  };

  const handleKeyDown = (
    event: React.KeyboardEvent<HTMLTextAreaElement>,
  ) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      void sendMessage();
    }
  };

  const selectedIssueData = issues.find(
    (issue) => String(issue.id) === selectedIssue,
  );

  const priorityStyles: Record<string, string> = {
    CRITICAL: "bg-red-500/15 text-red-400 border-red-500/20",
    HIGH: "bg-orange-500/15 text-orange-400 border-orange-500/20",
    MEDIUM: "bg-yellow-500/15 text-yellow-400 border-yellow-500/20",
    LOW: "bg-emerald-500/15 text-emerald-400 border-emerald-500/20",
  };

  return (
    <div className="min-h-full space-y-6 text-slate-100">
      {/* PAGE HEADER */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm text-violet-400">
            <Sparkles size={16} />
            Intelligent workspace assistant
          </div>

          <h1 className="text-2xl font-bold tracking-tight">
            AI Assistant
          </h1>

          <p className="mt-1 text-sm text-slate-400">
            Your AI-powered partner for software development.
          </p>
        </div>

        <button
          onClick={clearConversation}
          disabled={loading || analyzing || messages.length === 0}
          className="flex items-center justify-center gap-2 rounded-lg border border-white/10 bg-white/3 px-4 py-2.5 text-sm text-slate-300 transition hover:bg-white/8 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Trash2 size={15} />
          Clear conversation
        </button>
      </div>

      {/* REAL ISSUE ANALYZER */}
      <section className="overflow-hidden rounded-2xl border border-violet-500/20 bg-[#0c111d]">
        <div className="flex flex-col gap-3 border-b border-white/7 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-500/15 text-violet-400">
              <Bug size={22} />
            </div>

            <div>
              <h2 className="font-semibold">
                AI Issue Analyzer
              </h2>
              <p className="mt-1 text-xs text-slate-400">
                Analyze real issues from your workspace.
              </p>
            </div>
          </div>

          <span className="w-fit rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1 text-xs text-emerald-400">
            Database Connected
          </span>
        </div>

        <div className="space-y-5 p-5">
          <div className="grid gap-4 md:grid-cols-2">
            {/* WORKSPACE SELECTOR */}
            <div>
              <label
                htmlFor="ai-workspace"
                className="mb-2 block text-xs font-medium text-slate-400"
              >
                SELECT WORKSPACE
              </label>

              <div className="relative">
                <select
                  id="ai-workspace"
                  value={selectedWorkspace}
                  onChange={(event) =>
                    handleWorkspaceChange(event.target.value)
                  }
                  disabled={workspaceLoading || workspaces.length === 0}
                  className="w-full appearance-none rounded-lg border border-white/10 bg-[#080d17] px-4 py-3 pr-10 text-sm text-slate-200 outline-none transition focus:border-violet-500/50 disabled:opacity-50"
                >
                  <option value="">
                    {workspaceLoading
                      ? "Loading workspaces..."
                      : "Select workspace"}
                  </option>

                  {workspaces.map((workspace) => (
                    <option
                      key={workspace.id}
                      value={String(workspace.id)}
                    >
                      {workspace.name}
                    </option>
                  ))}
                </select>

                <ChevronDown
                  size={16}
                  className="pointer-events-none absolute right-3 top-3.5 text-slate-400"
                />
              </div>
            </div>

            {/* ISSUE SELECTOR */}
            <div>
              <label
                htmlFor="ai-issue"
                className="mb-2 block text-xs font-medium text-slate-400"
              >
                SELECT ISSUE
              </label>

              <div className="relative">
                <select
                  id="ai-issue"
                  value={selectedIssue}
                  onChange={(event) =>
                    setSelectedIssue(event.target.value)
                  }
                  disabled={issuesLoading || issues.length === 0}
                  className="w-full appearance-none rounded-lg border border-white/10 bg-[#080d17] px-4 py-3 pr-10 text-sm text-slate-200 outline-none transition focus:border-violet-500/50 disabled:opacity-50"
                >
                  <option value="">
                    {issuesLoading
                      ? "Loading issues..."
                      : issues.length === 0
                        ? "No issues available"
                        : "Choose an issue"}
                  </option>

                  {issues.map((issue) => (
                    <option
                      key={issue.id}
                      value={String(issue.id)}
                    >
                      #{issue.id} - {issue.title}
                    </option>
                  ))}
                </select>

                <ChevronDown
                  size={16}
                  className="pointer-events-none absolute right-3 top-3.5 text-slate-400"
                />
              </div>
            </div>
          </div>

          {/* SELECTED ISSUE PREVIEW */}
          {selectedIssueData && (
            <div className="rounded-xl border border-white/8 bg-white/2 p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs text-slate-500">
                    ISSUE #{selectedIssueData.id}
                  </p>

                  <h3 className="mt-1 wrap-break-word text-sm font-semibold text-slate-200">
                    {selectedIssueData.title}
                  </h3>
                </div>

                <div className="flex flex-wrap gap-2">
                  <span
                    className={`rounded-md border px-2.5 py-1 text-xs ${
                      priorityStyles[selectedIssueData.priority] ??
                      "border-white/10 bg-white/5 text-slate-300"
                    }`}
                  >
                    {selectedIssueData.priority}
                  </span>

                  <span className="rounded-md border border-white/10 bg-white/5 px-2.5 py-1 text-xs text-slate-300">
                    {selectedIssueData.status.replace("_", " ")}
                  </span>
                </div>
              </div>

              <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-slate-400">
                {selectedIssueData.description ||
                  "No issue description available."}
              </p>

              {selectedIssueData.labels.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {selectedIssueData.labels.map((label) => (
                    <span
                      key={label}
                      className="rounded-md bg-violet-500/10 px-2 py-1 text-xs text-violet-300"
                    >
                      {label}
                    </span>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ANALYZE BUTTON */}
          <button
            onClick={() => void analyzeIssue()}
            disabled={!selectedIssue || analyzing || issuesLoading}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-violet-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-40 sm:w-auto"
          >
            {analyzing ? (
              <>
                <LoaderCircle size={17} className="animate-spin" />
                Analyzing issue...
              </>
            ) : (
              <>
                <Search size={17} />
                Analyze with DevFlow AI
              </>
            )}
          </button>

          {analysisError && (
            <div className="flex items-start gap-2 rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-300">
              <AlertTriangle size={16} className="mt-0.5 shrink-0" />
              {analysisError}
            </div>
          )}

          {!workspaceLoading &&
            workspaces.length === 0 &&
            !analysisError && (
              <p className="text-sm text-slate-400">
                No workspace found. Create a workspace before analyzing issues.
              </p>
            )}

          {!issuesLoading &&
            selectedWorkspace &&
            issues.length === 0 &&
            !analysisError && (
              <p className="text-sm text-slate-400">
                No issues found in this workspace. Create an issue to use the analyzer.
              </p>
            )}
        </div>
      </section>

      {/* AI TASK BREAKDOWN */}
            <AITaskBreakdown />

      {/* AI CHAT */}
      <div className="overflow-hidden rounded-2xl border border-white/8 bg-[#0c111d]">
        <div className="flex items-center justify-between border-b border-white/7 px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-500/15 text-violet-400">
              <BrainCircuit size={21} />
            </div>

            <div>
              <h2 className="text-sm font-semibold">
                DevFlow AI Chat
              </h2>
              <p className="text-xs text-emerald-400">
                <span className="mr-1">●</span>
                AI assistant ready
              </p>
            </div>
          </div>

          <div className="rounded-full border border-violet-500/20 bg-violet-500/10 px-3 py-1 text-xs text-violet-300">
            AI Powered
          </div>
        </div>

        <div className="min-h-105 max-h-155 space-y-6 overflow-y-auto p-5 sm:p-6">
          {messages.length === 0 ? (
            <div className="flex min-h-92.5 flex-col items-center justify-center text-center">
              <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border border-violet-500/20 bg-violet-500/10 text-violet-400">
                <Sparkles size={30} />
              </div>

              <h2 className="text-xl font-semibold">
                How can I help you today?
              </h2>

              <p className="mt-2 max-w-md text-sm leading-6 text-slate-400">
                Ask about programming, debugging, architecture,
                project planning or anything related to software development.
              </p>

              <div className="mt-8 grid w-full max-w-3xl gap-3 md:grid-cols-3">
                {suggestedPrompts.map((item) => {
                  const Icon = item.icon;

                  return (
                    <button
                      key={item.title}
                      onClick={() => void sendMessage(item.prompt)}
                      disabled={loading}
                      className="rounded-xl border border-white/8 bg-white/2 p-4 text-left transition hover:border-violet-500/30 hover:bg-violet-500/6"
                    >
                      <Icon
                        size={19}
                        className="mb-3 text-violet-400"
                      />

                      <h3 className="text-sm font-semibold text-slate-200">
                        {item.title}
                      </h3>

                      <p className="mt-1 text-xs leading-5 text-slate-400">
                        {item.description}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="mx-auto max-w-4xl space-y-6">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex gap-3 ${
                    message.role === "user"
                      ? "flex-row-reverse"
                      : "flex-row"
                  }`}
                >
                  <div
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                      message.role === "assistant"
                        ? "bg-violet-500/15 text-violet-400"
                        : "bg-slate-700 text-slate-200"
                    }`}
                  >
                    {message.role === "assistant" ? (
                      <Sparkles size={17} />
                    ) : (
                      <User size={17} />
                    )}
                  </div>

                  <div
                    className={`max-w-[85%] min-w-0 rounded-2xl px-4 py-3 ${
                      message.role === "user"
                        ? "bg-violet-600 text-white"
                        : "border border-white/7 bg-white/3 text-slate-200"
                    }`}
                  >
                    <div className="wrap-break-word whitespace-pre-wrap text-sm leading-7">
                      {message.content}
                    </div>

                    {message.role === "assistant" && (
                      <button
                        onClick={() => void copyMessage(message.content)}
                        className="mt-3 flex items-center gap-1.5 text-xs text-slate-400 transition hover:text-violet-300"
                      >
                        <Copy size={13} />
                        Copy response
                      </button>
                    )}
                  </div>
                </div>
              ))}

              {(loading || analyzing) && (
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-500/15 text-violet-400">
                    <Sparkles size={17} />
                  </div>

                  <div className="rounded-xl border border-white/7 bg-white/3 px-4 py-3 text-sm text-slate-400">
                    DevFlow AI is thinking...
                    <span className="ml-2 inline-block animate-pulse text-violet-400">
                      ● ● ●
                    </span>
                  </div>
                </div>
              )}
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {error && (
          <div className="mx-5 mb-3 flex items-start gap-2 rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-300">
            <AlertTriangle size={16} className="mt-0.5 shrink-0" />
            <span>{error}</span>

            <button
              onClick={() => setError("")}
              className="ml-auto text-red-300 hover:text-white"
              aria-label="Dismiss error"
            >
              ×
            </button>
          </div>
        )}

        <div className="border-t border-white/7 p-4 sm:p-5">
          <div className="mx-auto flex max-w-4xl items-end gap-3 rounded-xl border border-white/10 bg-[#080d17] p-3 transition focus-within:border-violet-500/40">
            <textarea
              value={prompt}
              onChange={(event) => setPrompt(event.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask DevFlow AI anything..."
              rows={1}
              disabled={loading || analyzing}
              className="max-h-32 min-h-10 flex-1 resize-y bg-transparent px-2 py-2 text-sm text-white outline-none placeholder:text-slate-500 disabled:opacity-50"
            />

            <button
              onClick={() => void sendMessage()}
              disabled={!prompt.trim() || loading || analyzing}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-violet-600 text-white transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-40"
              aria-label="Send message"
            >
              {loading || analyzing ? (
                <RefreshCw size={17} className="animate-spin" />
              ) : (
                <ArrowUp size={19} />
              )}
            </button>
          </div>

          <p className="mt-3 text-center text-[11px] text-slate-500">
            AI responses can contain mistakes. Verify important technical information.
            Press Enter to send · Shift + Enter for a new line.
          </p>
        </div>
      </div>
    </div>
  );
}
