
import {
  FolderKanban,
  CheckSquare,
  CircleAlert,
  Activity,
} from "lucide-react";
import { useEffect, useState } from "react";

import StatCard from "../components/StatCard";
import { useWorkspace } from "../../../context/useWorkspace";

import {
  getWorkspaceProjects,
  getProjectTasks,
  getWorkspaceIssues,
  type Project,
  type Task,
  type Issue,
} from "../../../services/api";

interface DashboardData {
  projects: Project[];
  tasks: Task[];
  issues: Issue[];
}

function Overview() {
  const { activeWorkspaceId, loading: workspaceLoading } = useWorkspace();

  const [data, setData] = useState<DashboardData>({
    projects: [],
    tasks: [],
    issues: [],
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // ============================================
  // LOAD DASHBOARD DATA
  // ============================================

  useEffect(() => {
    let cancelled = false;

    async function loadDashboard() {
      if (!activeWorkspaceId) {
        setData({
          projects: [],
          tasks: [],
          issues: [],
        });
        setLoading(workspaceLoading);
        return;
      }

      setLoading(true);
      setError("");

      try {
        const [projectResponse, issueResponse] = await Promise.all([
          getWorkspaceProjects(activeWorkspaceId),
          getWorkspaceIssues(activeWorkspaceId),
        ]);

        const projects = projectResponse.data;

        const taskResponses = await Promise.all(
          projects.map((project) =>
            getProjectTasks(activeWorkspaceId, project.id),
          ),
        );

        if (cancelled) return;

        const tasks = taskResponses.flatMap(
          (response) => response.data,
        );

        setData({
          projects,
          tasks,
          issues: issueResponse.issues,
        });
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Failed to load dashboard data.",
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void loadDashboard();

    return () => {
      cancelled = true;
    };
  }, [activeWorkspaceId, workspaceLoading]);

  // ============================================
  // DASHBOARD STATISTICS
  // ============================================

  const totalProjects = data.projects.length;

  const activeTasks = data.tasks.filter(
    (task) => task.status !== "DONE",
  ).length;

  const completedTasks = data.tasks.filter(
    (task) => task.status === "DONE",
  ).length;

  const openIssues = data.issues.filter(
    (issue) => issue.status === "OPEN",
  ).length;

  const inProgressTasks = data.tasks.filter(
    (task) => task.status === "IN_PROGRESS",
  ).length;

  const reviewTasks = data.tasks.filter(
    (task) => task.status === "IN_REVIEW",
  ).length;

  const todoTasks = data.tasks.filter(
    (task) => task.status === "TODO",
  ).length;

  const completionRate =
    data.tasks.length > 0
      ? Math.round((completedTasks / data.tasks.length) * 100)
      : 0;

  // ============================================
  // PROJECT PROGRESS
  // ============================================

  const projectProgress = data.projects.map((project) => {
    const projectTasks = data.tasks.filter(
      (task) => task.projectId === project.id,
    );

    const completed = projectTasks.filter(
      (task) => task.status === "DONE",
    ).length;

    const total = projectTasks.length;

    const percentage =
      total > 0
        ? Math.round((completed / total) * 100)
        : 0;

    return {
      id: project.id,
      name: project.name,
      completed,
      total,
      percentage,
    };
  });

  // ============================================
  // DATE
  // ============================================

  const today = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  // ============================================
  // RENDER
  // ============================================

  return (
    <div className="space-y-8">

      {/* Header */}
      <div>
        <p className="text-sm text-gray-500">
          {today}
        </p>

        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
          Welcome back, Developer.
        </h1>

        <p className="mt-2 text-sm text-gray-500">
          Here's what's happening across your workspace.
        </p>
      </div>

      {/* Error */}
      {error && (
        <div className="rounded-xl border border-red-500/20 bg-red-500/5 px-4 py-3 text-sm text-red-400">
          {error}
        </div>
      )}

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

        <StatCard
          title="Total Projects"
          value={loading || workspaceLoading ? "—" : String(totalProjects)}
          change="Live"
          icon={
            <FolderKanban
              size={17}
              strokeWidth={1.7}
            />
          }
        />

        <StatCard
          title="Active Tasks"
          value={loading || workspaceLoading ? "—" : String(activeTasks)}
          change="Live"
          icon={
            <CheckSquare
              size={17}
              strokeWidth={1.7}
            />
          }
        />

        <StatCard
          title="Open Issues"
          value={loading || workspaceLoading ? "—" : String(openIssues)}
          change="Live"
          icon={
            <CircleAlert
              size={17}
              strokeWidth={1.7}
            />
          }
        />

        <StatCard
          title="Completed Tasks"
          value={loading || workspaceLoading ? "—" : String(completedTasks)}
          change={`${completionRate}% completed`}
          icon={
            <Activity
              size={17}
              strokeWidth={1.7}
            />
          }
        />

      </div>

      {/* Main Grid */}
      <div className="grid gap-4 xl:grid-cols-3">

        {/* Project Progress */}
        <div className="rounded-2xl border border-white/10 bg-[#0a0d14] p-6 xl:col-span-2">

          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-white">
                Project Progress
              </p>

              <p className="mt-1 text-xs text-gray-600">
                Actual task completion across your projects
              </p>
            </div>

            <span className="text-xs text-gray-500">
              {totalProjects} Projects
            </span>
          </div>

          <div className="mt-8 space-y-6">

            {loading || workspaceLoading ? (
              <p className="py-6 text-center text-sm text-gray-500">
                Loading project progress...
              </p>
            ) : !activeWorkspaceId ? (
              <p className="py-6 text-center text-sm text-gray-500">
                Select a workspace to view project progress.
              </p>
            ) : projectProgress.length === 0 ? (
              <p className="py-6 text-center text-sm text-gray-500">
                No projects found. Create your first project.
              </p>
            ) : (
              projectProgress.map((project) => (
                <div key={project.id}>

                  <div className="flex items-center justify-between gap-4">

                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-gray-300">
                        {project.name}
                      </p>

                      <p className="mt-1 text-xs text-gray-600">
                        {project.completed} of {project.total} tasks completed
                      </p>
                    </div>

                    <span className="shrink-0 text-sm text-white">
                      {project.percentage}%
                    </span>

                  </div>

                  <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/5">
                    <div
                      className="h-full rounded-full bg-white transition-all duration-500"
                      style={{
                        width: `${project.percentage}%`,
                      }}
                    />
                  </div>

                </div>
              ))
            )}

          </div>
        </div>

        {/* Task Breakdown */}
        <div className="rounded-2xl border border-white/10 bg-[#0a0d14] p-6">

          <div>
            <p className="text-sm font-medium text-white">
              Task Breakdown
            </p>

            <p className="mt-1 text-xs text-gray-600">
              Current workspace task status
            </p>
          </div>

          {loading || workspaceLoading ? (
            <p className="py-10 text-center text-sm text-gray-500">
              Loading task statistics...
            </p>
          ) : (
            <div className="mt-7 space-y-6">

              {/* To Do */}
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-gray-400">
                    To Do
                  </span>

                  <span className="text-sm font-medium text-white">
                    {todoTasks}
                  </span>
                </div>

                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/5">
                  <div
                    className="h-full rounded-full bg-gray-500"
                    style={{
                      width: `${
                        data.tasks.length > 0
                          ? (todoTasks / data.tasks.length) * 100
                          : 0
                      }%`,
                    }}
                  />
                </div>
              </div>

              {/* In Progress */}
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-gray-400">
                    In Progress
                  </span>

                  <span className="text-sm font-medium text-white">
                    {inProgressTasks}
                  </span>
                </div>

                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/5">
                  <div
                    className="h-full rounded-full bg-amber-400"
                    style={{
                      width: `${
                        data.tasks.length > 0
                          ? (inProgressTasks / data.tasks.length) * 100
                          : 0
                      }%`,
                    }}
                  />
                </div>
              </div>

              {/* In Review */}
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-gray-400">
                    In Review
                  </span>

                  <span className="text-sm font-medium text-white">
                    {reviewTasks}
                  </span>
                </div>

                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/5">
                  <div
                    className="h-full rounded-full bg-blue-400"
                    style={{
                      width: `${
                        data.tasks.length > 0
                          ? (reviewTasks / data.tasks.length) * 100
                          : 0
                      }%`,
                    }}
                  />
                </div>
              </div>

              {/* Completed */}
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-gray-400">
                    Completed
                  </span>

                  <span className="text-sm font-medium text-white">
                    {completedTasks}
                  </span>
                </div>

                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/5">
                  <div
                    className="h-full rounded-full bg-emerald-400"
                    style={{
                      width: `${
                        data.tasks.length > 0
                          ? (completedTasks / data.tasks.length) * 100
                          : 0
                      }%`,
                    }}
                  />
                </div>
              </div>

              <div className="border-t border-white/5 pt-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-gray-500">
                    Total Tasks
                  </span>

                  <span className="text-lg font-semibold text-white">
                    {data.tasks.length}
                  </span>
                </div>
              </div>

            </div>
          )}

        </div>

      </div>

    </div>
  );
}

export default Overview;
