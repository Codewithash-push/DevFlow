
import { useEffect, useState } from "react";
import {
  Sparkles,
  WandSparkles,
  LoaderCircle,
  Plus,
  Trash2,
  CheckCircle2,
  AlertCircle,
  ListTodo,
  FolderKanban,
} from "lucide-react";

import {
  chatWithAI,
  createTask,
  getMyWorkspaces,
  getWorkspaceProjects,
  type Workspace,
  type Project,
  type TaskPriority,
} from "../../services/api";

interface GeneratedTask {
  id: string;
  title: string;
  description: string;
  priority: TaskPriority;
  selected: boolean;
}

const PRIORITIES: TaskPriority[] = [
  "LOW",
  "MEDIUM",
  "HIGH",
  "URGENT",
];

function parseGeneratedTasks(answer: string): GeneratedTask[] {
  const cleaned = answer
    .replace(/```json/gi, "")
    .replace(/```/g, "")
    .trim();

  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");

  if (start === -1 || end === -1 || end <= start) {
    throw new Error("AI returned an invalid task plan. Please try again.");
  }

  const parsed = JSON.parse(cleaned.slice(start, end + 1)) as {
    tasks?: unknown;
  };

  if (!Array.isArray(parsed.tasks)) {
    throw new Error("AI response does not contain a valid tasks list.");
  }

  const tasks = parsed.tasks
    .slice(0, 12)
    .filter(
      (task): task is {
        title: string;
        description?: string;
        priority?: string;
      } =>
        typeof task === "object" &&
        task !== null &&
        "title" in task &&
        typeof task.title === "string" &&
        task.title.trim().length > 0,
    );

  if (tasks.length === 0) {
    throw new Error("No valid tasks were generated. Please try again.");
  }

  return tasks.map((task) => ({
    id: crypto.randomUUID(),
    title: task.title.trim(),
    description:
      typeof task.description === "string"
        ? task.description.trim()
        : "",
    priority: PRIORITIES.includes(task.priority as TaskPriority)
      ? (task.priority as TaskPriority)
      : "MEDIUM",
    selected: true,
  }));
}

const priorityStyles: Record<TaskPriority, string> = {
  LOW: "bg-slate-500/10 text-slate-400 border-slate-500/20",
  MEDIUM: "bg-blue-500/10 text-blue-400 border-blue-500/20",
  HIGH: "bg-orange-500/10 text-orange-400 border-orange-500/20",
  URGENT: "bg-red-500/10 text-red-400 border-red-500/20",
};

export default function AITaskBreakdown() {
  const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);

  const [selectedWorkspace, setSelectedWorkspace] = useState("");
  const [selectedProject, setSelectedProject] = useState("");

  const [goal, setGoal] = useState("");
  const [tasks, setTasks] = useState<GeneratedTask[]>([]);

  const [workspaceLoading, setWorkspaceLoading] = useState(true);
  const [projectsLoading, setProjectsLoading] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [saveProgress, setSaveProgress] = useState("");

  useEffect(() => {
    let active = true;

    async function loadWorkspaces() {
      try {
        const response = await getMyWorkspaces();

        if (!active) return;

        setWorkspaces(response.data ?? []);
      } catch (err) {
        if (!active) return;

        setError(
          err instanceof Error
            ? err.message
            : "Unable to load workspaces.",
        );
      } finally {
        if (active) setWorkspaceLoading(false);
      }
    }

    void loadWorkspaces();

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!selectedWorkspace) return;

    let active = true;

    async function loadProjects() {
      try {
        const response = await getWorkspaceProjects(
          Number(selectedWorkspace),
        );

        if (!active) return;

        setProjects(response.data ?? []);
      } catch (err) {
        if (!active) return;

        setProjects([]);
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load projects.",
        );
      } finally {
        if (active) setProjectsLoading(false);
      }
    }

    void loadProjects();

    return () => {
      active = false;
    };
  }, [selectedWorkspace]);

  function handleWorkspaceChange(workspaceId: string) {
    setSelectedWorkspace(workspaceId);
    setSelectedProject("");
    setProjects([]);
    setTasks([]);
    setError("");
    setSuccess("");
    setProjectsLoading(Boolean(workspaceId));
  }

  function updateTask(
    id: string,
    updates: Partial<GeneratedTask>,
  ) {
    setTasks((current) =>
      current.map((task) =>
        task.id === id ? { ...task, ...updates } : task,
      ),
    );
  }

  async function generateTasks() {
    if (!goal.trim()) {
      setError("Please describe your development goal first.");
      return;
    }

    if (!selectedWorkspace || !selectedProject) {
      setError("Please select a workspace and project.");
      return;
    }

    setGenerating(true);
    setError("");
    setSuccess("");
    setTasks([]);

    const prompt = `
You are DevFlow AI, an expert software architect and project manager.

Break down the following software development goal into practical,
implementation-ready development tasks.

Development goal:
${goal.trim()}

Generate between 4 and 10 tasks depending on complexity.

Requirements:
1. Tasks must be specific and actionable.
2. Arrange tasks in a logical implementation order.
3. Include meaningful descriptions.
4. Assign realistic priorities: LOW, MEDIUM, HIGH, or URGENT.
5. Avoid vague or duplicate tasks.
6. Focus on actual engineering work.

Return ONLY valid JSON. Do not use Markdown fences or explanations.

Required JSON format:
{
  "tasks": [
    {
      "title": "Implement authentication API",
      "description": "Create secure authentication endpoints with validation and JWT handling.",
      "priority": "HIGH"
    }
  ]
}
`;

    try {
      const response = await chatWithAI({ prompt });

      if (!response.success || !response.data?.answer) {
        throw new Error("Unable to generate tasks.");
      }

      setTasks(parseGeneratedTasks(response.data.answer));
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while generating tasks.",
      );
    } finally {
      setGenerating(false);
    }
  }

  async function saveTasks() {
    const selectedTasks = tasks.filter((task) => task.selected);

    if (!selectedTasks.length) {
      setError("Select at least one task to save.");
      return;
    }

    if (!selectedWorkspace || !selectedProject) {
      setError("Please select a workspace and project.");
      return;
    }

    setSaving(true);
    setError("");
    setSuccess("");

    let saved = 0;
    let failed = 0;

    for (let index = 0; index < selectedTasks.length; index++) {
      const task = selectedTasks[index];

      setSaveProgress(
        `Saving task ${index + 1} of ${selectedTasks.length}...`,
      );

      try {
        await createTask(
          Number(selectedWorkspace),
          Number(selectedProject),
          {
            title: task.title,
            description: task.description || undefined,
            priority: task.priority,
            status: "TODO",
          },
        );

        saved++;
      } catch {
        failed++;
      }
    }

    setSaving(false);
    setSaveProgress("");

    if (saved > 0) {
      setSuccess(
        `${saved} task${saved === 1 ? "" : "s"} successfully saved to your project.`,
      );
    }

    if (failed > 0) {
      setError(
        `${failed} task${failed === 1 ? "" : "s"} could not be saved. You can retry the failed tasks.`,
      );
    }

    if (failed === 0) {
      setTasks([]);
    }
  }

  const selectedCount = tasks.filter((task) => task.selected).length;

  return (
    <section className="mt-8 rounded-2xl border border-white/10 bg-[#0c111d] p-5 sm:p-6">
      <div className="mb-6 flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-500/15 text-violet-400">
          <WandSparkles size={22} />
        </div>

        <div>
          <h2 className="text-lg font-semibold text-white">
            AI Task Breakdown
          </h2>
          <p className="text-sm text-slate-400">
            Convert development goals into actionable project tasks.
          </p>
        </div>

        <div className="ml-auto hidden rounded-lg border border-violet-500/20 bg-violet-500/10 px-3 py-2 text-xs font-medium text-violet-300 sm:block">
          <Sparkles size={13} className="mr-1 inline" />
          AI Powered
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label className="mb-2 block text-sm font-medium text-slate-300">
            Workspace
          </label>

          <select
            value={selectedWorkspace}
            onChange={(event) =>
              handleWorkspaceChange(event.target.value)
            }
            disabled={workspaceLoading || saving}
            className="w-full rounded-xl border border-white/10 bg-[#111827] px-4 py-3 text-sm text-white outline-none focus:border-violet-500"
          >
            <option value="">
              {workspaceLoading
                ? "Loading workspaces..."
                : "Select workspace"}
            </option>

            {workspaces.map((workspace) => (
              <option key={workspace.id} value={workspace.id}>
                {workspace.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-slate-300">
            Project
          </label>

          <select
            value={selectedProject}
            onChange={(event) => {
              setSelectedProject(event.target.value);
              setTasks([]);
              setError("");
              setSuccess("");
            }}
            disabled={
              !selectedWorkspace ||
              projectsLoading ||
              saving
            }
            className="w-full rounded-xl border border-white/10 bg-[#111827] px-4 py-3 text-sm text-white outline-none focus:border-violet-500"
          >
            <option value="">
              {projectsLoading
                ? "Loading projects..."
                : "Select project"}
            </option>

            {projects.map((project) => (
              <option key={project.id} value={project.id}>
                {project.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="mt-5">
        <label className="mb-2 block text-sm font-medium text-slate-300">
          Development Goal
        </label>

        <textarea
          value={goal}
          onChange={(event) => setGoal(event.target.value)}
          placeholder="Example: Build a real-time notification system with WebSockets, notification history and unread notification tracking..."
          rows={4}
          maxLength={3000}
          disabled={generating || saving}
          className="w-full resize-y rounded-xl border border-white/10 bg-[#111827] px-4 py-3 text-sm leading-6 text-white outline-none placeholder:text-slate-500 focus:border-violet-500 disabled:opacity-60"
        />

        <div className="mt-2 flex items-center justify-between">
          <span className="text-xs text-slate-500">
            Be specific about what you want to build.
          </span>
          <span className="text-xs text-slate-500">
            {goal.length}/3000
          </span>
        </div>
      </div>

      <button
        onClick={generateTasks}
        disabled={generating || saving || !goal.trim()}
        className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-violet-600 px-5 py-3 font-medium text-white transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
      >
        {generating ? (
          <>
            <LoaderCircle size={18} className="animate-spin" />
            Generating Tasks...
          </>
        ) : (
          <>
            <Sparkles size={18} />
            Generate Task Breakdown
          </>
        )}
      </button>

      {error && (
        <div className="mt-4 flex items-start gap-2 rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-300">
          <AlertCircle size={18} className="mt-0.5 shrink-0" />
          {error}
        </div>
      )}

      {success && (
        <div className="mt-4 flex items-start gap-2 rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-3 text-sm text-emerald-300">
          <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
          {success}
        </div>
      )}

      {tasks.length > 0 && (
        <div className="mt-7 border-t border-white/10 pt-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-semibold text-white">
                Generated Tasks
              </h3>
              <p className="mt-1 text-xs text-slate-400">
                Review the tasks and select which ones to save.
              </p>
            </div>

            <span className="rounded-lg bg-violet-500/10 px-3 py-2 text-xs font-medium text-violet-300">
              {selectedCount} of {tasks.length} selected
            </span>
          </div>

          <div className="space-y-3">
            {tasks.map((task, index) => (
              <div
                key={task.id}
                className={`rounded-xl border p-4 transition ${
                  task.selected
                    ? "border-violet-500/30 bg-violet-500/[0.04]"
                    : "border-white/10 bg-[#111827] opacity-60"
                }`}
              >
                <div className="flex items-start gap-3">
                  <input
                    type="checkbox"
                    checked={task.selected}
                    disabled={saving}
                    onChange={(event) =>
                      updateTask(task.id, {
                        selected: event.target.checked,
                      })
                    }
                    className="mt-1 h-4 w-4 accent-violet-500"
                  />

                  <div className="min-w-0 flex-1">
                    <div className="mb-2 flex flex-wrap items-center gap-2">
                      <span className="text-xs text-slate-500">
                        Task {index + 1}
                      </span>

                      <span
                        className={`rounded-md border px-2 py-1 text-[10px] font-semibold ${priorityStyles[task.priority]}`}
                      >
                        {task.priority}
                      </span>
                    </div>

                    <input
                      value={task.title}
                      disabled={saving}
                      onChange={(event) =>
                        updateTask(task.id, {
                          title: event.target.value,
                        })
                      }
                      className="w-full bg-transparent text-sm font-semibold text-white outline-none focus:text-violet-300"
                    />

                    <textarea
                      value={task.description}
                      disabled={saving}
                      onChange={(event) =>
                        updateTask(task.id, {
                          description: event.target.value,
                        })
                      }
                      rows={2}
                      className="mt-2 w-full resize-y bg-transparent text-xs leading-5 text-slate-400 outline-none focus:text-slate-200"
                    />

                    <select
                      value={task.priority}
                      disabled={saving}
                      onChange={(event) =>
                        updateTask(task.id, {
                          priority: event.target.value as TaskPriority,
                        })
                      }
                      className="mt-2 rounded-lg border border-white/10 bg-[#111827] px-2 py-1.5 text-xs text-slate-300 outline-none"
                    >
                      {PRIORITIES.map((priority) => (
                        <option key={priority} value={priority}>
                          {priority}
                        </option>
                      ))}
                    </select>
                  </div>

                  <button
                    onClick={() =>
                      setTasks((current) =>
                        current.filter((item) => item.id !== task.id),
                      )
                    }
                    disabled={saving}
                    title="Remove task"
                    className="rounded-lg p-2 text-slate-500 transition hover:bg-red-500/10 hover:text-red-400 disabled:opacity-40"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-5 flex flex-col gap-3 border-t border-white/10 pt-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="text-xs text-slate-400">
              <ListTodo size={15} className="mr-1 inline" />
              Selected tasks will be created with TODO status.
            </div>

            <button
              onClick={saveTasks}
              disabled={saving || selectedCount === 0}
              className="flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {saving ? (
                <>
                  <LoaderCircle size={17} className="animate-spin" />
                  Saving Tasks...
                </>
              ) : (
                <>
                  <Plus size={17} />
                  Save {selectedCount} Tasks to Project
                </>
              )}
            </button>
          </div>

          {saving && (
            <p className="mt-3 text-center text-xs text-violet-300">
              {saveProgress}
            </p>
          )}
        </div>
      )}

      {!tasks.length && !generating && (
        <div className="mt-6 rounded-xl border border-dashed border-white/10 bg-[#111827]/50 px-4 py-8 text-center">
          <FolderKanban
            size={28}
            className="mx-auto mb-3 text-slate-500"
          />
          <p className="text-sm text-slate-400">
            Your generated task breakdown will appear here.
          </p>
        </div>
      )}
    </section>
  );
}
