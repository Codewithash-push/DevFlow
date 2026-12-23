
import {
  CircleAlert,
  Search,
  Plus,
  MessageSquare,
  CalendarDays,
  Trash2,
  Edit2,
  X,
} from "lucide-react";
import { useState, useMemo, useEffect, useContext } from "react";

import { useWorkspace } from "../../context/useWorkspace";
import { AuthContext } from "../../context/auth-context";
import CommentSection from "../../components/CommentSection";

import {
  getWorkspaceIssues,
  getWorkspaceProjects,
  createIssue,
  updateIssue,
  deleteIssue,
  type Issue as ApiIssue,
  type Project,
  type IssueStatus,
  type IssuePriority,
} from "../../services/api";

// ============================================
// FRONTEND ISSUE TYPES
// ============================================

type DisplayStatus = "Open" | "In Progress" | "Resolved";
type DisplayPriority = "Critical" | "High" | "Medium" | "Low";

interface Issue {
  id: string;
  databaseId: number;
  title: string;
  description: string;
  priority: DisplayPriority;
  status: DisplayStatus;
  project: string;
  projectId: number;
  assigneeId: number | null;
  comments: number;
  updated: string;
  labels: string[];
}

interface IssueFormData {
  title: string;
  description: string;
  priority: DisplayPriority;
  status: DisplayStatus;
  projectId: string;
  assigneeId: string;
  labels: string;
}

// ============================================
// STATUS AND PRIORITY MAPPERS
// ============================================

function toDisplayStatus(status: IssueStatus): DisplayStatus {
  switch (status) {
    case "IN_PROGRESS":
      return "In Progress";
    case "RESOLVED":
      return "Resolved";
    default:
      return "Open";
  }
}

function toApiStatus(status: DisplayStatus): IssueStatus {
  switch (status) {
    case "In Progress":
      return "IN_PROGRESS";
    case "Resolved":
      return "RESOLVED";
    default:
      return "OPEN";
  }
}

function toDisplayPriority(priority: IssuePriority): DisplayPriority {
  switch (priority) {
    case "CRITICAL":
      return "Critical";
    case "HIGH":
      return "High";
    case "LOW":
      return "Low";
    default:
      return "Medium";
  }
}

function toApiPriority(priority: DisplayPriority): IssuePriority {
  switch (priority) {
    case "Critical":
      return "CRITICAL";
    case "High":
      return "HIGH";
    case "Low":
      return "LOW";
    default:
      return "MEDIUM";
  }
}

// ============================================
// DATE FORMATTER
// ============================================

function formatUpdated(dateString: string): string {
  const date = new Date(dateString);

  if (Number.isNaN(date.getTime())) {
    return "Recently";
  }

  const difference = Date.now() - date.getTime();
  const minutes = Math.floor(difference / 60000);

  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes} min ago`;

  const hours = Math.floor(minutes / 60);

  if (hours < 24) return `${hours} hour${hours === 1 ? "" : "s"} ago`;

  const days = Math.floor(hours / 24);

  if (days === 1) return "Yesterday";
  if (days < 7) return `${days} days ago`;

  return date.toLocaleDateString();
}

// ============================================
// API ISSUE MAPPER
// ============================================

function mapApiIssue(issue: ApiIssue, projects: Project[]): Issue {
  const project = projects.find(
    (item) => item.id === issue.projectId,
  );

  return {
    id: `ISS-${issue.id}`,
    databaseId: issue.id,
    title: issue.title,
    description: issue.description ?? "",
    priority: toDisplayPriority(issue.priority),
    status: toDisplayStatus(issue.status),
    project: project?.name ?? `Project #${issue.projectId}`,
    projectId: issue.projectId,
    assigneeId: issue.assigneeId,
    comments: 0,
    updated: formatUpdated(issue.updatedAt),
    labels: issue.labels ?? [],
  };
}

// ============================================
// STYLE HELPERS
// ============================================

function priorityClass(priority: DisplayPriority) {
  switch (priority) {
    case "Critical":
      return "text-red-400";
    case "High":
      return "text-orange-400";
    case "Medium":
      return "text-amber-400";
    case "Low":
      return "text-gray-500";
  }
}

function statusClass(status: DisplayStatus) {
  switch (status) {
    case "Open":
      return "text-blue-400";
    case "In Progress":
      return "text-amber-400";
    case "Resolved":
      return "text-emerald-400";
  }
}

// ============================================
// ISSUE ROW
// ============================================

function IssueRow({
  issue,
  onEdit,
  onDelete,
}: {
  issue: Issue;
  onEdit: (issue: Issue) => void;
  onDelete: (id: number) => void;
}) {
  return (
    <div className="group border-b border-white/5 px-5 py-5 transition hover:bg-white/[0.02] last:border-b-0">
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_130px_130px_90px_100px] lg:items-center">
        <div className="min-w-0">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/[0.03]">
              <CircleAlert
                size={15}
                strokeWidth={1.7}
                className={priorityClass(issue.priority)}
              />
            </div>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[10px] font-medium text-gray-600">
                  {issue.id}
                </span>

                {issue.labels.map((label) => (
                  <span
                    key={label}
                    className="rounded-md border border-white/10 bg-white/[0.03] px-1.5 py-0.5 text-[9px] text-gray-600"
                  >
                    {label}
                  </span>
                ))}
              </div>

              <h3 className="mt-1 truncate text-sm font-medium text-gray-200 transition group-hover:text-white">
                {issue.title}
              </h3>

              <p className="mt-1 truncate text-xs text-gray-600">
                {issue.description || "No description provided"}
              </p>

              <p className="mt-2 text-[10px] text-gray-700">
                {issue.project}
              </p>
            </div>
          </div>
        </div>

        <div>
          <p className="text-[10px] uppercase tracking-wider text-gray-700 lg:hidden">
            Priority
          </p>

          <p className={`mt-1 text-xs font-medium lg:mt-0 ${priorityClass(issue.priority)}`}>
            {issue.priority}
          </p>
        </div>

        <div>
          <p className="text-[10px] uppercase tracking-wider text-gray-700 lg:hidden">
            Status
          </p>

          <p className={`mt-1 text-xs font-medium lg:mt-0 ${statusClass(issue.status)}`}>
            {issue.status}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-full bg-white/10 text-[9px] font-medium text-white">
            {issue.assigneeId ? `#${issue.assigneeId}` : "—"}
          </div>

          <span className="text-[10px] text-gray-600 lg:hidden">
            {issue.assigneeId
              ? `User ${issue.assigneeId}`
              : "Unassigned"}
          </span>
        </div>

        <div className="flex items-center justify-between gap-3 opacity-100 transition lg:opacity-0 lg:group-hover:opacity-100">
          <div className="flex items-center gap-1.5 text-[10px] text-gray-600">
            <MessageSquare size={12} strokeWidth={1.7} />
            {issue.comments}
          </div>

          <div className="flex gap-1">
            <button
              type="button"
              onClick={() => onEdit(issue)}
              aria-label={`Edit ${issue.id}`}
              className="rounded-md p-1.5 text-gray-700 transition hover:bg-white/[0.05] hover:text-white"
            >
              <Edit2 size={13} strokeWidth={1.7} />
            </button>

            <button
              type="button"
              onClick={() => onDelete(issue.databaseId)}
              aria-label={`Delete ${issue.id}`}
              className="rounded-md p-1.5 text-gray-700 transition hover:bg-white/[0.05] hover:text-red-400"
            >
              <Trash2 size={13} strokeWidth={1.7} />
            </button>
          </div>
        </div>
      </div>

      <div className="mt-3 flex items-center gap-1 pl-11 text-[10px] text-gray-700">
        <CalendarDays size={11} strokeWidth={1.7} />
        Updated {issue.updated}
      </div>
    </div>
  );
}

// ============================================
// ISSUES PAGE
// ============================================

function Issues() {
  const { activeWorkspaceId, loading: workspaceLoading } = useWorkspace();

  const authContext = useContext(AuthContext);
  const currentUserId = authContext?.user?.id;

  const [issues, setIssues] = useState<Issue[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [priorityFilter, setPriorityFilter] = useState("All");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingIssue, setEditingIssue] = useState<Issue | null>(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState<IssueFormData>({
    title: "",
    description: "",
    priority: "Medium",
    status: "Open",
    projectId: "",
    assigneeId: "",
    labels: "",
  });

  // ============================================
  // LOAD WORKSPACE PROJECTS AND ISSUES
  // ============================================

  useEffect(() => {
    let cancelled = false;

    async function loadWorkspaceData() {
      if (workspaceLoading) return;

      if (!activeWorkspaceId) {
        setIssues([]);
        setProjects([]);
        setLoading(false);
        return;
      }

      setLoading(true);
      setError("");

      try {
        const [projectResponse, issueResponse] = await Promise.all([
          getWorkspaceProjects(activeWorkspaceId),
          getWorkspaceIssues(activeWorkspaceId),
        ]);

        if (cancelled) return;

        setProjects(projectResponse.data);

        setIssues(
          issueResponse.issues.map((issue) =>
            mapApiIssue(issue, projectResponse.data),
          ),
        );
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Failed to load workspace issues.",
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void loadWorkspaceData();

    return () => {
      cancelled = true;
    };
  }, [activeWorkspaceId, workspaceLoading]);

  // ============================================
  // OPEN MODAL
  // ============================================

  const handleOpenModal = (issue?: Issue) => {
    setError("");

    if (issue) {
      setEditingIssue(issue);

      setFormData({
        title: issue.title,
        description: issue.description,
        priority: issue.priority,
        status: issue.status,
        projectId: String(issue.projectId),
        assigneeId: issue.assigneeId
          ? String(issue.assigneeId)
          : "",
        labels: issue.labels.join(", "),
      });
    } else {
      setEditingIssue(null);

      setFormData({
        title: "",
        description: "",
        priority: "Medium",
        status: "Open",
        projectId: projects[0] ? String(projects[0].id) : "",
        assigneeId: "",
        labels: "Bug",
      });
    }

    setIsModalOpen(true);
  };

  // ============================================
  // SAVE ISSUE
  // ============================================

  const handleSave = async () => {
    if (!activeWorkspaceId) {
      setError("Please select a workspace first.");
      return;
    }

    if (formData.title.trim().length < 2) {
      setError("Issue title must contain at least 2 characters.");
      return;
    }

    const projectId = Number(formData.projectId);

    if (!Number.isInteger(projectId) || projectId <= 0) {
      setError("Please select a valid project.");
      return;
    }

    const assigneeId = formData.assigneeId.trim()
      ? Number(formData.assigneeId)
      : null;

    if (
      assigneeId !== null &&
      (!Number.isSafeInteger(assigneeId) || assigneeId <= 0)
    ) {
      setError("Assignee must be a valid positive User ID.");
      return;
    }

    const labels = formData.labels
      .split(",")
      .map((label) => label.trim())
      .filter(Boolean);

    if (labels.length > 10) {
      setError("An issue cannot have more than 10 labels.");
      return;
    }

    const input = {
      title: formData.title.trim(),
      description: formData.description.trim(),
      projectId,
      status: toApiStatus(formData.status),
      priority: toApiPriority(formData.priority),
      assigneeId,
      labels,
    };

    setSaving(true);
    setError("");

    try {
      if (editingIssue) {
        await updateIssue(
          activeWorkspaceId,
          editingIssue.databaseId,
          input,
        );
      } else {
        await createIssue(activeWorkspaceId, input);
      }

      const [projectResponse, issueResponse] = await Promise.all([
        getWorkspaceProjects(activeWorkspaceId),
        getWorkspaceIssues(activeWorkspaceId),
      ]);

      setProjects(projectResponse.data);

      setIssues(
        issueResponse.issues.map((issue) =>
          mapApiIssue(issue, projectResponse.data),
        ),
      );

      setIsModalOpen(false);
      setEditingIssue(null);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to save issue.",
      );
    } finally {
      setSaving(false);
    }
  };

  // ============================================
  // DELETE ISSUE
  // ============================================

  const handleDelete = async (issueId: number) => {
    if (!activeWorkspaceId) return;

    const confirmed = window.confirm(
      "Are you sure you want to delete this issue?",
    );

    if (!confirmed) return;

    setError("");

    try {
      await deleteIssue(activeWorkspaceId, issueId);

      setIssues((currentIssues) =>
        currentIssues.filter(
          (issue) => issue.databaseId !== issueId,
        ),
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to delete issue.",
      );
    }
  };

  // ============================================
  // FILTER ISSUES
  // ============================================

  const filteredIssues = useMemo(() => {
    return issues.filter((issue) => {
      const query = search.toLowerCase();

      const matchesSearch =
        issue.title.toLowerCase().includes(query) ||
        issue.id.toLowerCase().includes(query) ||
        issue.description.toLowerCase().includes(query) ||
        issue.project.toLowerCase().includes(query);

      const matchesStatus =
        statusFilter === "All" || issue.status === statusFilter;

      const matchesPriority =
        priorityFilter === "All" || issue.priority === priorityFilter;

      return matchesSearch && matchesStatus && matchesPriority;
    });
  }, [issues, search, statusFilter, priorityFilter]);

  // ============================================
  // STATISTICS
  // ============================================

  const openCount = issues.filter(
    (issue) => issue.status === "Open",
  ).length;

  const inProgressCount = issues.filter(
    (issue) => issue.status === "In Progress",
  ).length;

  const resolvedCount = issues.filter(
    (issue) => issue.status === "Resolved",
  ).length;

  const criticalCount = issues.filter(
    (issue) => issue.priority === "Critical",
  ).length;

  // ============================================
  // RENDER
  // ============================================

  return (
    <div className="relative space-y-7">
      {/* Header */}
      <div className="flex flex-col gap-5 xl:flex-row xl:items-end xl:justify-between">
        <div>
          <p className="text-sm text-gray-500">Workspace</p>

          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
            Issues
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Track bugs, incidents and development issues across your projects.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            className="flex h-10 items-center gap-2 rounded-lg border border-white/10 bg-white/[0.03] px-3 text-sm text-gray-400 outline-none transition focus:border-white/20"
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
          >
            <option value="All">All Statuses</option>
            <option value="Open">Open</option>
            <option value="In Progress">In Progress</option>
            <option value="Resolved">Resolved</option>
          </select>

          <select
            className="flex h-10 items-center gap-2 rounded-lg border border-white/10 bg-white/[0.03] px-3 text-sm text-gray-400 outline-none transition focus:border-white/20"
            value={priorityFilter}
            onChange={(event) => setPriorityFilter(event.target.value)}
          >
            <option value="All">All Priorities</option>
            <option value="Critical">Critical</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>

          <button
            type="button"
            onClick={() => handleOpenModal()}
            disabled={!activeWorkspaceId || projects.length === 0}
            className="flex h-10 items-center gap-2 rounded-lg bg-white px-4 text-sm font-medium text-black transition hover:bg-gray-200 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Plus size={16} strokeWidth={1.8} />
            New Issue
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-white/10 bg-[#0a0d14] p-5">
          <p className="text-xs text-gray-600">Open Issues</p>
          <div className="mt-3 flex items-end justify-between">
            <p className="text-2xl font-semibold text-white">{openCount}</p>
            <span className="text-xs text-blue-400">Active</span>
          </div>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#0a0d14] p-5">
          <p className="text-xs text-gray-600">In Progress</p>
          <div className="mt-3 flex items-end justify-between">
            <p className="text-2xl font-semibold text-white">{inProgressCount}</p>
            <span className="text-xs text-amber-400">Working</span>
          </div>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#0a0d14] p-5">
          <p className="text-xs text-gray-600">Resolved</p>
          <div className="mt-3 flex items-end justify-between">
            <p className="text-2xl font-semibold text-white">{resolvedCount}</p>
            <span className="text-xs text-emerald-400">Done</span>
          </div>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#0a0d14] p-5">
          <p className="text-xs text-gray-600">Critical</p>
          <div className="mt-3 flex items-end justify-between">
            <p className="text-2xl font-semibold text-white">{criticalCount}</p>
            <span className="text-xs text-red-400">Attention</span>
          </div>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="rounded-xl border border-red-500/20 bg-red-500/5 px-4 py-3 text-sm text-red-400">
          {error}
        </div>
      )}

      {/* Search */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full max-w-md">
          <Search
            size={16}
            strokeWidth={1.7}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-600"
          />

          <input
            type="text"
            placeholder="Search issues..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="h-10 w-full rounded-lg border border-white/10 bg-white/[0.03] pl-10 pr-4 text-sm text-white outline-none placeholder:text-gray-600 transition focus:border-white/20 focus:bg-white/[0.05]"
          />
        </div>

        <span className="text-xs text-gray-600">
          {filteredIssues.length} issues shown
        </span>
      </div>

      {/* Issue List */}
      <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#0a0d14]">
        <div className="hidden border-b border-white/10 px-5 py-3 lg:grid lg:grid-cols-[minmax(0,1fr)_130px_130px_90px_100px]">
          <span className="text-[10px] font-medium uppercase tracking-widest text-gray-700">
            Issue
          </span>
          <span className="text-[10px] font-medium uppercase tracking-widest text-gray-700">
            Priority
          </span>
          <span className="text-[10px] font-medium uppercase tracking-widest text-gray-700">
            Status
          </span>
          <span className="text-[10px] font-medium uppercase tracking-widest text-gray-700">
            Assignee
          </span>
          <span className="text-[10px] font-medium uppercase tracking-widest text-gray-700">
            Activity
          </span>
        </div>

        {loading || workspaceLoading ? (
          <div className="px-5 py-12 text-center text-sm text-gray-500">
            Loading workspace issues...
          </div>
        ) : !activeWorkspaceId ? (
          <div className="px-5 py-12 text-center text-sm text-gray-500">
            Select a workspace to view its issues.
          </div>
        ) : projects.length === 0 ? (
          <div className="px-5 py-12 text-center text-sm text-gray-500">
            No projects found. Create a project before adding issues.
          </div>
        ) : filteredIssues.length === 0 ? (
          <div className="px-5 py-12 text-center">
            <CircleAlert className="mx-auto mb-3 text-gray-600" size={25} />
            <p className="text-sm text-gray-400">
              {issues.length === 0
                ? "No issues yet. Create your first issue."
                : "No issues match your search or filters."}
            </p>
          </div>
        ) : (
          filteredIssues.map((issue) => (
            <IssueRow
              key={issue.databaseId}
              issue={issue}
              onEdit={handleOpenModal}
              onDelete={handleDelete}
            />
          ))
        )}
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl border border-white/10 bg-[#0a0d14] p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-white">
                {editingIssue ? "Edit Issue" : "New Issue"}
              </h2>

              <button
                type="button"
                onClick={() => {
                  setIsModalOpen(false);
                  setError("");
                }}
                aria-label="Close modal"
                className="text-gray-500 transition hover:text-white"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="mb-1 block text-xs text-gray-400">
                  Title
                </label>

                <input
                  type="text"
                  value={formData.title}
                  onChange={(event) =>
                    setFormData({
                      ...formData,
                      title: event.target.value,
                    })
                  }
                  maxLength={120}
                  placeholder="Enter issue title"
                  className="w-full rounded-lg border border-white/10 bg-white/[0.03] p-2 text-sm text-white outline-none focus:border-white/20"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs text-gray-400">
                  Description
                </label>

                <textarea
                  value={formData.description}
                  onChange={(event) =>
                    setFormData({
                      ...formData,
                      description: event.target.value,
                    })
                  }
                  rows={3}
                  maxLength={2000}
                  placeholder="Describe the issue..."
                  className="w-full rounded-lg border border-white/10 bg-white/[0.03] p-2 text-sm text-white outline-none focus:border-white/20"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs text-gray-400">
                  Project
                </label>

                <select
                  value={formData.projectId}
                  onChange={(event) =>
                    setFormData({
                      ...formData,
                      projectId: event.target.value,
                    })
                  }
                  className="w-full rounded-lg border border-white/10 bg-[#0d111a] p-2 text-sm text-white outline-none focus:border-white/20"
                >
                  <option value="">Select a project</option>

                  {projects.map((project) => (
                    <option key={project.id} value={project.id}>
                      {project.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1 block text-xs text-gray-400">
                    Status
                  </label>

                  <select
                    value={formData.status}
                    onChange={(event) =>
                      setFormData({
                        ...formData,
                        status: event.target.value as DisplayStatus,
                      })
                    }
                    className="w-full rounded-lg border border-white/10 bg-[#0d111a] p-2 text-sm text-white outline-none focus:border-white/20"
                  >
                    <option value="Open">Open</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Resolved">Resolved</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs text-gray-400">
                    Priority
                  </label>

                  <select
                    value={formData.priority}
                    onChange={(event) =>
                      setFormData({
                        ...formData,
                        priority: event.target.value as DisplayPriority,
                      })
                    }
                    className="w-full rounded-lg border border-white/10 bg-[#0d111a] p-2 text-sm text-white outline-none focus:border-white/20"
                  >
                    <option value="Critical">Critical</option>
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs text-gray-400">
                  Assignee User ID (optional)
                </label>

                <input
                  type="number"
                  min="1"
                  step="1"
                  value={formData.assigneeId}
                  onChange={(event) =>
                    setFormData({
                      ...formData,
                      assigneeId: event.target.value,
                    })
                  }
                  placeholder="Leave empty for Unassigned"
                  className="w-full rounded-lg border border-white/10 bg-white/[0.03] p-2 text-sm text-white outline-none focus:border-white/20"
                />

                <p className="mt-1 text-[10px] text-gray-600">
                  Enter the ID of a user who belongs to this workspace.
                </p>
              </div>

              <div>
                <label className="mb-1 block text-xs text-gray-400">
                  Labels (comma separated)
                </label>

                <input
                  type="text"
                  value={formData.labels}
                  onChange={(event) =>
                    setFormData({
                      ...formData,
                      labels: event.target.value,
                    })
                  }
                  placeholder="Bug, Backend, API"
                  className="w-full rounded-lg border border-white/10 bg-white/[0.03] p-2 text-sm text-white outline-none focus:border-white/20"
                />
              </div>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => void handleSave()}
                  disabled={saving}
                  className="w-full rounded-lg bg-white py-2 text-sm font-medium text-black transition hover:bg-gray-200 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {saving
                    ? "Saving..."
                    : editingIssue
                      ? "Update Issue"
                      : "Save Issue"}
                </button>
              </div>

              {/* Issue Discussion */}
              {editingIssue && (
                <div className="border-t border-white/10 pt-2">
                  <CommentSection
                    type="issue"
                    entityId={editingIssue.databaseId}
                    currentUserId={currentUserId}
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Issues;
