
import {
  ArrowUpRight,
  CheckSquare,
  Clock3,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import { useWorkspace } from "../../../context/useWorkspace";

import {
  getWorkspaceProjects,
  getProjectTasks,
  type Project,
  type Task,
} from "../../../services/api";

interface ProjectOverviewData {
  project: Project;
  completedTasks: number;
  totalTasks: number;
  progress: number;
}

function ProjectsOverview() {
  const navigate = useNavigate();

  const {
    activeWorkspaceId,
    loading: workspaceLoading,
  } = useWorkspace();

  const [projects, setProjects] = useState<ProjectOverviewData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadProjects() {
      if (!activeWorkspaceId) {
        setProjects([]);
        setLoading(workspaceLoading);
        return;
      }

      setLoading(true);
      setError("");

      try {
        const response = await getWorkspaceProjects(activeWorkspaceId);

        const taskResponses = await Promise.all(
          response.data.map((project) =>
            getProjectTasks(activeWorkspaceId, project.id),
          ),
        );

        if (cancelled) return;

        const projectData: ProjectOverviewData[] =
          response.data.map((project, index) => {
            const tasks: Task[] = taskResponses[index]?.data ?? [];

            const completedTasks = tasks.filter(
              (task) => task.status === "DONE",
            ).length;

            const totalTasks = tasks.length;

            const progress =
              totalTasks > 0
                ? Math.round((completedTasks / totalTasks) * 100)
                : 0;

            return {
              project,
              completedTasks,
              totalTasks,
              progress,
            };
          });

        setProjects(projectData.slice(0, 5));
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Failed to load projects.",
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void loadProjects();

    return () => {
      cancelled = true;
    };
  }, [activeWorkspaceId, workspaceLoading]);

  function getStatusLabel(status: Project["status"]) {
    switch (status) {
      case "PLANNING":
        return "Planning";
      case "IN_PROGRESS":
        return "In Progress";
      case "ON_HOLD":
        return "On Hold";
      case "COMPLETED":
        return "Completed";
      default:
        return status;
    }
  }

  function formatUpdatedAt(dateString: string) {
    const date = new Date(dateString);

    if (Number.isNaN(date.getTime())) {
      return "Recently";
    }

    return date.toLocaleDateString(undefined, {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  }

  return (
    <section className="rounded-2xl border border-white/10 bg-[#0a0d14]">

      {/* Header */}
      <div className="flex flex-col gap-4 border-b border-white/10 p-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-medium text-white">
            Projects
          </p>

          <p className="mt-1 text-xs text-gray-600">
            Overview of your active projects
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate("/projects")}
          className="flex w-fit items-center gap-2 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 text-xs text-gray-400 transition hover:bg-white/[0.06] hover:text-white"
        >
          View all projects
          <ArrowUpRight size={14} strokeWidth={1.7} />
        </button>
      </div>

      {/* Projects */}
      <div className="divide-y divide-white/5">

        {loading || workspaceLoading ? (
          <div className="px-6 py-12 text-center text-sm text-gray-500">
            Loading projects...
          </div>
        ) : error ? (
          <div className="px-6 py-12 text-center text-sm text-red-400">
            {error}
          </div>
        ) : !activeWorkspaceId ? (
          <div className="px-6 py-12 text-center text-sm text-gray-500">
            Select a workspace to view projects.
          </div>
        ) : projects.length === 0 ? (
          <div className="px-6 py-12 text-center text-sm text-gray-500">
            No projects found. Create your first project to get started.
          </div>
        ) : (
          projects.map((item) => (
            <div
              key={item.project.id}
              onClick={() =>
                navigate(`/projects/${item.project.id}`)
              }
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  navigate(`/projects/${item.project.id}`);
                }
              }}
              role="button"
              tabIndex={0}
              className="group cursor-pointer p-6 transition hover:bg-white/[0.015]"
            >

              {/* Top */}
              <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">

                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-3">
                    <h3 className="truncate text-sm font-medium text-white">
                      {item.project.name}
                    </h3>

                    <span className="rounded-full border border-white/10 bg-white/[0.03] px-2 py-0.5 text-[10px] text-gray-500">
                      {getStatusLabel(item.project.status)}
                    </span>
                  </div>

                  <p className="mt-2 text-xs text-gray-600">
                    {item.project.description || "No project description"}
                  </p>
                </div>

              </div>

              {/* Progress */}
              <div className="mt-6">

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs text-gray-600">
                    <CheckSquare size={13} strokeWidth={1.7} />

                    <span>
                      {item.completedTasks} / {item.totalTasks} tasks completed
                    </span>
                  </div>

                  <span className="text-xs font-medium text-gray-300">
                    {item.progress}%
                  </span>
                </div>

                <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/5">
                  <div
                    className="h-full rounded-full bg-white transition-all duration-500"
                    style={{
                      width: `${item.progress}%`,
                    }}
                  />
                </div>
              </div>

              {/* Bottom */}
              <div className="mt-5 flex items-center gap-2 text-[11px] text-gray-600">
                <Clock3 size={13} strokeWidth={1.7} />

                <span>
                  Updated {formatUpdatedAt(item.project.updatedAt)}
                </span>
              </div>

            </div>
          ))
        )}

      </div>
    </section>
  );
}

export default ProjectsOverview;
