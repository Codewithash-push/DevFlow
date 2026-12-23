
import { useEffect, useState, type FormEvent } from "react";
import {
  FolderKanban,
  Plus,
  MoreHorizontal,
  CheckSquare,
  Users,
  ArrowUpRight,
  X,
} from "lucide-react";
import { Link } from "react-router-dom";

import {
  createProject,
  getWorkspaceProjects,
  type Project,
} from "../../services/api";

import { useWorkspace } from "../../context/useWorkspace";

function getStatusLabel(status: Project["status"]) {
  const labels: Record<Project["status"], string> = {
    PLANNING: "Planning",
    IN_PROGRESS: "In Progress",
    ON_HOLD: "On Hold",
    COMPLETED: "Completed",
  };

  return labels[status];
}

function Projects() {
  const { activeWorkspaceId, loading: workspaceLoading } = useWorkspace();

  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [creating, setCreating] = useState(false);

  const [projectName, setProjectName] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] =
    useState<Project["status"]>("PLANNING");

  const [formError, setFormError] = useState<string | null>(null);

  // ============================================
  // LOAD PROJECTS
  // ============================================

  useEffect(() => {
    let cancelled = false;

    async function loadProjects() {
      if (workspaceLoading) return;

      if (!activeWorkspaceId) {
        setProjects([]);
        setLoading(false);
        return;
      }

      setLoading(true);
      setError(null);

      try {
        const response = await getWorkspaceProjects(activeWorkspaceId);

        if (!cancelled) {
          setProjects(response.data);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load projects.",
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

  // ============================================
  // CREATE PROJECT
  // ============================================

  async function handleCreateProject(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!activeWorkspaceId) {
      setFormError("Please select a workspace first.");
      return;
    }

    if (projectName.trim().length < 2) {
      setFormError("Project name must contain at least 2 characters.");
      return;
    }

    setCreating(true);
    setFormError(null);

    try {
      await createProject({
        workspaceId: activeWorkspaceId,
        name: projectName.trim(),
        description: description.trim(),
        status,
      });

      const response = await getWorkspaceProjects(activeWorkspaceId);

      setProjects(response.data);
      setProjectName("");
      setDescription("");
      setStatus("PLANNING");
      setShowCreateModal(false);
    } catch (err) {
      setFormError(
        err instanceof Error
          ? err.message
          : "Unable to create project.",
      );
    } finally {
      setCreating(false);
    }
  }

  // ============================================
  // PROJECT STATISTICS
  // ============================================

  const totalProjects = projects.length;

  const activeProjects = projects.filter(
    (project) => project.status === "IN_PROGRESS",
  ).length;

  return (
    <div className="space-y-8">

      {/* HEADER */}

      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm text-gray-500">
            Workspace
          </p>

          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
            Projects
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Manage and track all your development projects.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setFormError(null);
            setShowCreateModal(true);
          }}
          disabled={!activeWorkspaceId || workspaceLoading}
          className="flex w-fit items-center gap-2 rounded-lg bg-white px-4 py-2.5 text-sm font-medium text-black transition hover:bg-gray-200 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Plus size={16} strokeWidth={1.8} />
          New Project
        </button>
      </div>

      {/* PROJECT STATS */}

      <div className="grid gap-4 sm:grid-cols-3">

        <div className="rounded-2xl border border-white/10 bg-[#0a0d14] p-5">
          <div className="flex items-center gap-3">
            <FolderKanban size={17} strokeWidth={1.7} className="text-gray-500" />

            <p className="text-sm text-gray-500">
              Total Projects
            </p>
          </div>

          <p className="mt-4 text-2xl font-semibold text-white">
            {loading ? "—" : totalProjects}
          </p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#0a0d14] p-5">
          <div className="flex items-center gap-3">
            <CheckSquare size={17} strokeWidth={1.7} className="text-gray-500" />

            <p className="text-sm text-gray-500">
              Active Projects
            </p>
          </div>

          <p className="mt-4 text-2xl font-semibold text-white">
            {loading ? "—" : activeProjects}
          </p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#0a0d14] p-5">
          <div className="flex items-center gap-3">
            <Users size={17} strokeWidth={1.7} className="text-gray-500" />

            <p className="text-sm text-gray-500">
              Team Members
            </p>
          </div>

          <p className="mt-4 text-2xl font-semibold text-white">
            —
          </p>

          <p className="mt-1 text-xs text-gray-600">
            Team data not connected yet
          </p>
        </div>

      </div>

      {/* PROJECTS GRID */}

      {workspaceLoading || loading ? (
        <div className="rounded-2xl border border-white/10 bg-[#0a0d14] p-10 text-center">
          <p className="text-sm text-gray-500">
            Loading projects...
          </p>
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-red-500/20 bg-[#0a0d14] p-8 text-center">
          <p className="text-sm text-red-400">
            {error}
          </p>

          <button
            type="button"
            onClick={() => {
              if (activeWorkspaceId) {
                setLoading(true);
                getWorkspaceProjects(activeWorkspaceId)
                  .then((response) => {
                    setProjects(response.data);
                    setError(null);
                  })
                  .catch((err: unknown) => {
                    setError(
                      err instanceof Error
                        ? err.message
                        : "Unable to load projects.",
                    );
                  })
                  .finally(() => setLoading(false));
              }
            }}
            className="mt-4 text-sm text-white underline"
          >
            Try again
          </button>
        </div>
      ) : !activeWorkspaceId ? (
        <div className="rounded-2xl border border-white/10 bg-[#0a0d14] p-10 text-center">
          <FolderKanban className="mx-auto text-gray-500" size={28} />

          <p className="mt-4 text-sm font-medium text-white">
            No workspace selected
          </p>

          <p className="mt-2 text-sm text-gray-500">
            Select or create a workspace to manage projects.
          </p>
        </div>
      ) : projects.length === 0 ? (
        <div className="rounded-2xl border border-white/10 bg-[#0a0d14] p-10 text-center">
          <FolderKanban className="mx-auto text-gray-500" size={30} />

          <h2 className="mt-4 text-base font-medium text-white">
            No projects yet
          </h2>

          <p className="mt-2 text-sm text-gray-500">
            Create your first project to get started.
          </p>

          <button
            type="button"
            onClick={() => setShowCreateModal(true)}
            className="mt-5 inline-flex items-center gap-2 rounded-lg bg-white px-4 py-2.5 text-sm font-medium text-black transition hover:bg-gray-200"
          >
            <Plus size={15} />
            Create Project
          </button>
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">

          {projects.map((project) => (
            <div
              key={project.id}
              className="group rounded-2xl border border-white/10 bg-[#0a0d14] p-6 transition duration-300 hover:border-white/15 hover:bg-white/[0.02]"
            >

              {/* CARD HEADER */}

              <div className="flex items-start justify-between">

                <Link
                  to={`/projects/${project.id}`}
                  className="flex min-w-0 items-center gap-3"
                >

                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] transition group-hover:bg-white/[0.06]">
                    <FolderKanban
                      size={18}
                      strokeWidth={1.7}
                      className="text-gray-400"
                    />
                  </div>

                  <div className="min-w-0">
                    <h2 className="truncate text-sm font-medium text-white transition group-hover:text-gray-200">
                      {project.name}
                    </h2>

                    <span className="mt-1 inline-block rounded-full border border-white/10 bg-white/[0.03] px-2 py-0.5 text-[10px] text-gray-500">
                      {getStatusLabel(project.status)}
                    </span>
                  </div>

                </Link>

                <button
                  type="button"
                  aria-label={`More options for ${project.name}`}
                  className="rounded-lg p-1.5 text-gray-600 transition hover:bg-white/[0.05] hover:text-white"
                >
                  <MoreHorizontal size={17} strokeWidth={1.7} />
                </button>

              </div>

              {/* DESCRIPTION */}

              <p className="mt-5 min-h-6 text-sm leading-6 text-gray-500">
                {project.description || "No project description provided."}
              </p>

              {/* PROGRESS */}

              <div className="mt-6">

                <div className="flex items-center justify-between">
                  <span className="text-xs text-gray-600">
                    Progress
                  </span>

                  <span className="text-xs font-medium text-gray-300">
                    Tasks module pending
                  </span>
                </div>

                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/5">
                  <div
                    className="h-full rounded-full bg-white"
                    style={{ width: "0%" }}
                  />
                </div>

              </div>

              {/* FOOTER */}

              <div className="mt-6 flex items-center justify-between border-t border-white/5 pt-5">

                <div className="flex items-center gap-1.5 text-xs text-gray-600">
                  <CheckSquare size={13} strokeWidth={1.7} />

                  <span>
                    Tasks not added yet
                  </span>
                </div>

                <Link
                  to={`/projects/${project.id}`}
                  className="flex items-center gap-1 text-xs text-gray-600 transition hover:text-white"
                >
                  Open
                  <ArrowUpRight size={13} strokeWidth={1.7} />
                </Link>

              </div>

            </div>
          ))}

        </div>
      )}

      {/* CREATE PROJECT MODAL */}

      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">

          <div className="w-full max-w-lg rounded-2xl border border-white/10 bg-[#0a0d14] p-6 shadow-2xl">

            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold text-white">
                  Create New Project
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  Add a new project to your workspace.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                disabled={creating}
                aria-label="Close modal"
                className="rounded-lg p-2 text-gray-500 transition hover:bg-white/5 hover:text-white"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleCreateProject} className="mt-6 space-y-5">

              <div>
                <label className="mb-2 block text-sm text-gray-400">
                  Project Name
                </label>

                <input
                  type="text"
                  value={projectName}
                  onChange={(event) => setProjectName(event.target.value)}
                  placeholder="e.g. DevFlow Platform"
                  maxLength={80}
                  required
                  minLength={2}
                  className="w-full rounded-lg border border-white/10 bg-white/[0.03] px-4 py-3 text-sm text-white outline-none transition placeholder:text-gray-600 focus:border-white/30"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm text-gray-400">
                  Description
                </label>

                <textarea
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  placeholder="Describe your project..."
                  maxLength={500}
                  rows={3}
                  className="w-full resize-none rounded-lg border border-white/10 bg-white/[0.03] px-4 py-3 text-sm text-white outline-none transition placeholder:text-gray-600 focus:border-white/30"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm text-gray-400">
                  Project Status
                </label>

                <select
                  value={status}
                  onChange={(event) =>
                    setStatus(event.target.value as Project["status"])
                  }
                  className="w-full rounded-lg border border-white/10 bg-[#11151e] px-4 py-3 text-sm text-white outline-none focus:border-white/30"
                >
                  <option value="PLANNING">Planning</option>
                  <option value="IN_PROGRESS">In Progress</option>
                  <option value="ON_HOLD">On Hold</option>
                  <option value="COMPLETED">Completed</option>
                </select>
              </div>

              {formError && (
                <p className="rounded-lg border border-red-500/20 bg-red-500/5 px-3 py-2 text-sm text-red-400">
                  {formError}
                </p>
              )}

              <div className="flex justify-end gap-3 border-t border-white/5 pt-5">

                <button
                  type="button"
                  disabled={creating}
                  onClick={() => setShowCreateModal(false)}
                  className="rounded-lg border border-white/10 px-4 py-2.5 text-sm text-gray-400 transition hover:bg-white/5 hover:text-white disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={creating}
                  className="flex items-center gap-2 rounded-lg bg-white px-4 py-2.5 text-sm font-medium text-black transition hover:bg-gray-200 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Plus size={15} />
                  {creating ? "Creating..." : "Create Project"}
                </button>

              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
}

export default Projects;
