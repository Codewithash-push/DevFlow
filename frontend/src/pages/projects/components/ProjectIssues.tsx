import { useMemo, useState } from "react";
import {
  AlertCircle,
  
  CheckCircle2,
  CircleDot,
  Clock3,
  Edit3,
  Filter,
  MoreHorizontal,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";

type IssueStatus = "Open" | "In Progress" | "Resolved";
type IssuePriority = "Low" | "Medium" | "High";

interface Issue {
  id: string;
  title: string;
  description: string;
  status: IssueStatus;
  priority: IssuePriority;
  label: string;
  assignee: string;
}

interface IssueFormData {
  title: string;
  description: string;
  status: IssueStatus;
  priority: IssuePriority;
  label: string;
  assignee: string;
}

const initialIssues: Issue[] = [
  {
    id: "ISS-042",
    title: "Authentication token expires unexpectedly",
    description:
      "Users are being logged out earlier than the configured session duration.",
    status: "In Progress",
    priority: "High",
    label: "Authentication",
    assignee: "AR",
  },
  {
    id: "ISS-041",
    title: "Dashboard loading state needs improvement",
    description:
      "Improve the dashboard loading experience while project data is being fetched.",
    status: "Open",
    priority: "Medium",
    label: "Frontend",
    assignee: "RK",
  },
  {
    id: "ISS-040",
    title: "GitHub webhook duplicate events",
    description:
      "Some GitHub webhook events are being processed more than once.",
    status: "Open",
    priority: "High",
    label: "GitHub",
    assignee: "PS",
  },
  {
    id: "ISS-039",
    title: "Analytics chart incorrect on empty data",
    description:
      "Analytics charts should display an empty state when no data is available.",
    status: "Resolved",
    priority: "Low",
    label: "Analytics",
    assignee: "AM",
  },
];

const emptyIssueForm: IssueFormData = {
  title: "",
  description: "",
  status: "Open",
  priority: "Medium",
  label: "",
  assignee: "",
};

const statusOptions: IssueStatus[] = [
  "Open",
  "In Progress",
  "Resolved",
];

const priorityOptions: IssuePriority[] = [
  "Low",
  "Medium",
  "High",
];

function getStatusIcon(status: IssueStatus) {
  if (status === "Resolved") {
    return (
      <CheckCircle2
        size={16}
        strokeWidth={1.7}
      />
    );
  }

  if (status === "In Progress") {
    return (
      <CircleDot
        size={16}
        strokeWidth={1.7}
      />
    );
  }

  return (
    <AlertCircle
      size={16}
      strokeWidth={1.7}
    />
  );
}

function getNextStatus(status: IssueStatus): IssueStatus {
  switch (status) {
    case "Open":
      return "In Progress";

    case "In Progress":
      return "Resolved";

    case "Resolved":
      return "Open";

    default:
      return "Open";
  }
}

function getPriorityClass(priority: IssuePriority) {
  if (priority === "High") {
    return "text-gray-300";
  }

  if (priority === "Medium") {
    return "text-gray-500";
  }

  return "text-gray-600";
}

function ProjectIssues() {
  const [issues, setIssues] =
    useState<Issue[]>(initialIssues);

  // ============================================================
  // FILTERS
  // ============================================================

  const [searchQuery, setSearchQuery] = useState("");

  const [statusFilter, setStatusFilter] =
    useState<IssueStatus | "All">("All");

  const [priorityFilter, setPriorityFilter] =
    useState<IssuePriority | "All">("All");

  const [labelFilter, setLabelFilter] =
    useState<string>("All");

  // ============================================================
  // MODALS
  // ============================================================

  const [isAddIssueModalOpen, setIsAddIssueModalOpen] =
    useState(false);

  const [isEditIssueModalOpen, setIsEditIssueModalOpen] =
    useState(false);

  const [isDeleteIssueModalOpen, setIsDeleteIssueModalOpen] =
    useState(false);

  const [isDetailsModalOpen, setIsDetailsModalOpen] =
    useState(false);

  // ============================================================
  // SELECTED ISSUES
  // ============================================================

  const [editingIssueId, setEditingIssueId] =
    useState<string | null>(null);

  const [deletingIssueId, setDeletingIssueId] =
    useState<string | null>(null);

  const [selectedIssueId, setSelectedIssueId] =
    useState<string | null>(null);

  // ============================================================
  // FORM STATE
  // ============================================================

  const [issueError, setIssueError] = useState("");

  const [newIssue, setNewIssue] =
    useState<IssueFormData>(emptyIssueForm);

  const [editIssue, setEditIssue] =
    useState<IssueFormData>(emptyIssueForm);

  // ============================================================
  // LABEL OPTIONS
  // ============================================================

  const labelOptions = useMemo(() => {
    const labels = issues.map((issue) => issue.label);

    return Array.from(new Set(labels)).sort();
  }, [issues]);

  // ============================================================
  // FILTERED ISSUES
  // ============================================================

  const filteredIssues = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return issues.filter((issue) => {
      const matchesSearch =
        !query ||
        issue.id.toLowerCase().includes(query) ||
        issue.title.toLowerCase().includes(query) ||
        issue.description.toLowerCase().includes(query) ||
        issue.status.toLowerCase().includes(query) ||
        issue.priority.toLowerCase().includes(query) ||
        issue.label.toLowerCase().includes(query) ||
        issue.assignee.toLowerCase().includes(query);

      const matchesStatus =
        statusFilter === "All" ||
        issue.status === statusFilter;

      const matchesPriority =
        priorityFilter === "All" ||
        issue.priority === priorityFilter;

      const matchesLabel =
        labelFilter === "All" ||
        issue.label === labelFilter;

      return (
        matchesSearch &&
        matchesStatus &&
        matchesPriority &&
        matchesLabel
      );
    });
  }, [
    issues,
    searchQuery,
    statusFilter,
    priorityFilter,
    labelFilter,
  ]);

  const hasActiveFilters =
    searchQuery.trim() !== "" ||
    statusFilter !== "All" ||
    priorityFilter !== "All" ||
    labelFilter !== "All";

  // ============================================================
  // SUMMARY COUNTS
  // ============================================================

  const openIssues = issues.filter(
    (issue) => issue.status === "Open"
  ).length;

  const inProgressIssues = issues.filter(
    (issue) => issue.status === "In Progress"
  ).length;

  const resolvedIssues = issues.filter(
    (issue) => issue.status === "Resolved"
  ).length;

  // ============================================================
  // CLEAR FILTERS
  // ============================================================

  const clearAllFilters = () => {
    setSearchQuery("");
    setStatusFilter("All");
    setPriorityFilter("All");
    setLabelFilter("All");
  };

  // ============================================================
  // ADD ISSUE
  // ============================================================

  const openAddIssueModal = () => {
    setNewIssue({ ...emptyIssueForm });
    setIssueError("");
    setIsAddIssueModalOpen(true);
  };

  const closeAddIssueModal = () => {
    setIsAddIssueModalOpen(false);
    setIssueError("");
  };

  const handleCreateIssue = () => {
    const title = newIssue.title.trim();

    if (!title) {
      setIssueError("Issue title is required.");
      return;
    }

    const highestIssueNumber = issues.reduce(
      (highest, issue) => {
        const number = Number(
          issue.id.replace("ISS-", "")
        );

        return Number.isNaN(number)
          ? highest
          : Math.max(highest, number);
      },
      0
    );

    const nextIssueNumber = highestIssueNumber + 1;

    const issue: Issue = {
      id: `ISS-${nextIssueNumber}`,
      title,
      description: newIssue.description.trim(),
      status: newIssue.status,
      priority: newIssue.priority,
      label: newIssue.label.trim() || "General",
      assignee: newIssue.assignee.trim()
        ? newIssue.assignee.trim().toUpperCase()
        : "AR",
    };

    setIssues((currentIssues) => [
      ...currentIssues,
      issue,
    ]);

    closeAddIssueModal();
  };

  // ============================================================
  // EDIT ISSUE
  // ============================================================

  const openEditIssueModal = (issue: Issue) => {
    setEditingIssueId(issue.id);

    setEditIssue({
      title: issue.title,
      description: issue.description,
      status: issue.status,
      priority: issue.priority,
      label: issue.label,
      assignee: issue.assignee,
    });

    setIssueError("");
    setIsEditIssueModalOpen(true);
  };

  const closeEditIssueModal = () => {
    setIsEditIssueModalOpen(false);
    setEditingIssueId(null);
    setIssueError("");
  };

  const handleSaveIssueChanges = () => {
    const title = editIssue.title.trim();

    if (!title) {
      setIssueError("Issue title is required.");
      return;
    }

    if (!editingIssueId) {
      return;
    }

    setIssues((currentIssues) =>
      currentIssues.map((issue) => {
        if (issue.id !== editingIssueId) {
          return issue;
        }

        return {
          ...issue,
          title,
          description: editIssue.description.trim(),
          status: editIssue.status,
          priority: editIssue.priority,
          label:
            editIssue.label.trim() || "General",
          assignee: editIssue.assignee.trim()
            ? editIssue.assignee.trim().toUpperCase()
            : "AR",
        };
      })
    );

    closeEditIssueModal();
  };

  // ============================================================
  // DELETE ISSUE
  // ============================================================

  const openDeleteIssueModal = (issueId: string) => {
    setDeletingIssueId(issueId);
    setIsDeleteIssueModalOpen(true);
  };

  const closeDeleteIssueModal = () => {
    setDeletingIssueId(null);
    setIsDeleteIssueModalOpen(false);
  };

  const handleDeleteIssue = () => {
    if (!deletingIssueId) {
      return;
    }

    setIssues((currentIssues) =>
      currentIssues.filter(
        (issue) => issue.id !== deletingIssueId
      )
    );

    closeDeleteIssueModal();
  };

  // ============================================================
  // STATUS CHANGE
  // ============================================================

  const handleStatusChange = (issueId: string) => {
    setIssues((currentIssues) =>
      currentIssues.map((issue) => {
        if (issue.id !== issueId) {
          return issue;
        }

        return {
          ...issue,
          status: getNextStatus(issue.status),
        };
      })
    );
  };

  // ============================================================
  // DETAILS
  // ============================================================

  const openDetailsModal = (issueId: string) => {
    setSelectedIssueId(issueId);
    setIsDetailsModalOpen(true);
  };

  const closeDetailsModal = () => {
    setSelectedIssueId(null);
    setIsDetailsModalOpen(false);
  };

  const selectedIssue = issues.find(
    (issue) => issue.id === selectedIssueId
  );

  return (
    <>
      {/* =====================================================
          ISSUE SECTION
      ====================================================== */}

      <section className="rounded-xl border border-white/10 bg-white/[0.03]">

        {/* Header */}
        <div className="flex flex-col gap-4 border-b border-white/10 px-5 py-4 xl:flex-row xl:items-center xl:justify-between">

          <div>
            <h2 className="text-sm font-medium text-white">
              Issues
            </h2>

            <p className="mt-1 text-xs text-gray-600">
              Track problems and blockers in this project
            </p>
          </div>

          <div className="flex flex-col gap-3 lg:flex-row lg:items-center">

            {/* Search */}
            <div className="relative">

              <Search
                size={14}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-600"
              />

              <input
                type="text"
                value={searchQuery}
                onChange={(event) =>
                  setSearchQuery(event.target.value)
                }
                placeholder="Search issues..."
                aria-label="Search issues"
                className="w-full rounded-lg border border-white/10 bg-white/[0.03] py-2 pl-9 pr-8 text-xs text-white outline-none transition placeholder:text-gray-700 focus:border-white/20 focus:bg-white/[0.05] sm:w-48"
              />

              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Clear search"
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1 text-gray-600 transition hover:bg-white/5 hover:text-white"
                >
                  <X size={13} />
                </button>
              )}

            </div>

            {/* Status */}
            <div className="relative">

              <Filter
                size={13}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-600"
              />

              <select
                value={statusFilter}
                onChange={(event) =>
                  setStatusFilter(
                    event.target.value as
                      | IssueStatus
                      | "All"
                  )
                }
                aria-label="Filter issues by status"
                className="w-full appearance-none rounded-lg border border-white/10 bg-white/[0.03] py-2 pl-8 pr-8 text-xs text-gray-400 outline-none transition focus:border-white/20 focus:bg-white/[0.05] sm:w-36"
              >
                <option value="All">
                  All Status
                </option>

                {statusOptions.map((status) => (
                  <option
                    key={status}
                    value={status}
                  >
                    {status}
                  </option>
                ))}
              </select>

              <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-gray-600">
                ▼
              </span>

            </div>

            {/* Priority */}
            <div className="relative">

              <Filter
                size={13}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-600"
              />

              <select
                value={priorityFilter}
                onChange={(event) =>
                  setPriorityFilter(
                    event.target.value as
                      | IssuePriority
                      | "All"
                  )
                }
                aria-label="Filter issues by priority"
                className="w-full appearance-none rounded-lg border border-white/10 bg-white/[0.03] py-2 pl-8 pr-8 text-xs text-gray-400 outline-none transition focus:border-white/20 focus:bg-white/[0.05] sm:w-36"
              >
                <option value="All">
                  All Priority
                </option>

                {priorityOptions.map((priority) => (
                  <option
                    key={priority}
                    value={priority}
                  >
                    {priority}
                  </option>
                ))}
              </select>

              <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-gray-600">
                ▼
              </span>

            </div>

            {/* Label */}
            <div className="relative">

              <Filter
                size={13}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-600"
              />

              <select
                value={labelFilter}
                onChange={(event) =>
                  setLabelFilter(event.target.value)
                }
                aria-label="Filter issues by label"
                className="w-full appearance-none rounded-lg border border-white/10 bg-white/[0.03] py-2 pl-8 pr-8 text-xs text-gray-400 outline-none transition focus:border-white/20 focus:bg-white/[0.05] sm:w-36"
              >
                <option value="All">
                  All Labels
                </option>

                {labelOptions.map((label) => (
                  <option
                    key={label}
                    value={label}
                  >
                    {label}
                  </option>
                ))}
              </select>

              <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-gray-600">
                ▼
              </span>

            </div>

            {/* Actions */}
            <div className="flex items-center gap-4">

              <button
                type="button"
                onClick={openAddIssueModal}
                className="flex items-center gap-1.5 text-xs text-gray-500 transition hover:text-white"
              >
                <Plus size={14} />
                Add Issue
              </button>

              <button
                type="button"
                onClick={clearAllFilters}
                disabled={!hasActiveFilters}
                className={`text-xs transition ${
                  hasActiveFilters
                    ? "text-gray-500 hover:text-white"
                    : "cursor-default text-gray-800"
                }`}
              >
                Clear filters
              </button>

            </div>

          </div>
        </div>

        {/* =====================================================
            ACTIVE FILTERS
        ====================================================== */}

        {hasActiveFilters && (
          <div className="flex flex-wrap items-center gap-2 border-b border-white/[0.06] px-5 py-3">

            <span className="text-[11px] text-gray-600">
              Filters:
            </span>

            {searchQuery.trim() && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[10px] text-gray-400">

                Search: "{searchQuery}"

                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="text-gray-600 transition hover:text-white"
                  aria-label="Clear search filter"
                >
                  <X size={11} />
                </button>

              </span>
            )}

            {statusFilter !== "All" && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[10px] text-gray-400">

                Status: {statusFilter}

                <button
                  type="button"
                  onClick={() =>
                    setStatusFilter("All")
                  }
                  className="text-gray-600 transition hover:text-white"
                  aria-label="Clear status filter"
                >
                  <X size={11} />
                </button>

              </span>
            )}

            {priorityFilter !== "All" && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[10px] text-gray-400">

                Priority: {priorityFilter}

                <button
                  type="button"
                  onClick={() =>
                    setPriorityFilter("All")
                  }
                  className="text-gray-600 transition hover:text-white"
                  aria-label="Clear priority filter"
                >
                  <X size={11} />
                </button>

              </span>
            )}

            {labelFilter !== "All" && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[10px] text-gray-400">

                Label: {labelFilter}

                <button
                  type="button"
                  onClick={() =>
                    setLabelFilter("All")
                  }
                  className="text-gray-600 transition hover:text-white"
                  aria-label="Clear label filter"
                >
                  <X size={11} />
                </button>

              </span>
            )}

            <button
              type="button"
              onClick={clearAllFilters}
              className="text-[10px] text-gray-600 transition hover:text-white"
            >
              Clear all
            </button>

          </div>
        )}

        {/* =====================================================
            SUMMARY
        ====================================================== */}

        <div className="grid grid-cols-3 border-b border-white/[0.06]">

          <div className="px-5 py-4">
            <p className="text-[11px] text-gray-600">
              Open
            </p>

            <p className="mt-1 text-lg font-semibold text-white">
              {openIssues}
            </p>
          </div>

          <div className="border-l border-white/[0.06] px-5 py-4">
            <p className="text-[11px] text-gray-600">
              In Progress
            </p>

            <p className="mt-1 text-lg font-semibold text-white">
              {inProgressIssues}
            </p>
          </div>

          <div className="border-l border-white/[0.06] px-5 py-4">
            <p className="text-[11px] text-gray-600">
              Resolved
            </p>

            <p className="mt-1 text-lg font-semibold text-white">
              {resolvedIssues}
            </p>
          </div>

        </div>

        {/* =====================================================
            ISSUE LIST
        ====================================================== */}

        <div className="divide-y divide-white/[0.06]">

          {filteredIssues.length === 0 ? (
            <div className="px-5 py-12 text-center">

              <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/[0.03]">
                <Search
                  size={18}
                  className="text-gray-600"
                />
              </div>

              <p className="mt-3 text-sm text-gray-400">
                No issues found
              </p>

              <p className="mt-1 text-xs text-gray-600">
                Try changing your search or filters.
              </p>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="mt-4 text-xs text-gray-500 transition hover:text-white"
                >
                  Clear all filters
                </button>
              )}

            </div>
          ) : (
            filteredIssues.map((issue) => (
              <div
                key={issue.id}
                className="group flex items-center gap-4 px-5 py-4 transition hover:bg-white/[0.02]"
              >

                {/* Status */}
                <button
                  type="button"
                  onClick={() =>
                    handleStatusChange(issue.id)
                  }
                  title={`Change status · Current: ${issue.status}`}
                  aria-label={`Change status for ${issue.title}`}
                  className={`shrink-0 transition hover:text-white ${
                    issue.status === "Resolved"
                      ? "text-gray-600"
                      : "text-gray-500"
                  }`}
                >
                  {getStatusIcon(issue.status)}
                </button>

                {/* Main Content */}
                <button
                  type="button"
                  onClick={() =>
                    openDetailsModal(issue.id)
                  }
                  className="min-w-0 flex-1 text-left"
                >

                  <div className="flex flex-wrap items-center gap-2">

                    <span className="text-[10px] text-gray-700">
                      {issue.id}
                    </span>

                    <h3 className="truncate text-sm text-gray-300 transition group-hover:text-white">
                      {issue.title}
                    </h3>

                  </div>

                  <div className="mt-2 flex flex-wrap items-center gap-3">

                    <span
                      className={`text-[11px] ${getPriorityClass(
                        issue.priority
                      )}`}
                    >
                      {issue.priority}
                    </span>

                    <span className="h-1 w-1 rounded-full bg-gray-700" />

                    <span className="rounded-full border border-white/[0.07] bg-white/[0.02] px-2 py-0.5 text-[10px] text-gray-600">
                      {issue.label}
                    </span>

                    <span className="h-1 w-1 rounded-full bg-gray-700" />

                    <span className="text-[11px] text-gray-600">
                      {issue.status}
                    </span>

                  </div>

                </button>

                {/* Assignee */}
                <div
                  className="hidden h-7 w-7 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/[0.05] text-[9px] font-medium text-gray-400 sm:flex"
                  title={`Assigned to ${issue.assignee}`}
                >
                  {issue.assignee}
                </div>

                {/* Actions */}
                <div className="flex shrink-0 items-center gap-1">

                  <button
                    type="button"
                    onClick={() =>
                      openEditIssueModal(issue)
                    }
                    title="Edit issue"
                    aria-label={`Edit ${issue.id}`}
                    className="rounded-md p-2 text-gray-700 transition hover:bg-white/[0.06] hover:text-gray-300"
                  >
                    <Edit3 size={15} />
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      openDeleteIssueModal(issue.id)
                    }
                    title="Delete issue"
                    aria-label={`Delete ${issue.id}`}
                    className="rounded-md p-2 text-gray-700 transition hover:bg-red-500/10 hover:text-red-400"
                  >
                    <Trash2 size={15} />
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      openDetailsModal(issue.id)
                    }
                    className="flex h-7 w-7 items-center justify-center rounded-md text-gray-700 transition hover:bg-white/[0.06] hover:text-gray-300"
                    aria-label={`View details for ${issue.id}`}
                  >
                    <MoreHorizontal
                      size={15}
                      strokeWidth={1.7}
                    />
                  </button>

                </div>

              </div>
            ))
          )}

        </div>

        {/* =====================================================
            FOOTER
        ====================================================== */}

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.06] px-5 py-3">

          <div className="flex items-center gap-1.5 text-xs text-gray-600">
            <Clock3
              size={13}
              strokeWidth={1.7}
            />
            Local changes
          </div>

          <span className="text-xs text-gray-700">
            {filteredIssues.length}{" "}
            {filteredIssues.length === 1
              ? "issue"
              : "issues"}{" "}
            shown
            {hasActiveFilters &&
              ` of ${issues.length}`}
          </span>

        </div>

      </section>

      {/* =====================================================
          ADD ISSUE MODAL
      ====================================================== */}

      {isAddIssueModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeAddIssueModal();
            }
          }}
        >
          <div className="flex max-h-[90vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#0b0e15] shadow-2xl">

            <div className="flex shrink-0 items-center justify-between border-b border-white/10 px-6 py-5">

              <div>
                <h2 className="text-lg font-semibold text-white">
                  Create New Issue
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  Report a problem or blocker in this project.
                </p>
              </div>

              <button
                type="button"
                onClick={closeAddIssueModal}
                className="rounded-lg p-2 text-gray-600 transition hover:bg-white/5 hover:text-white"
                aria-label="Close modal"
              >
                <X size={18} />
              </button>

            </div>

            <div className="overflow-y-auto px-6 py-5">

              <div className="space-y-5">

                {/* Title */}
                <div>
                  <label className="mb-2 block text-sm text-gray-500">
                    Issue Title
                  </label>

                  <input
                    type="text"
                    value={newIssue.title}
                    onChange={(event) => {
                      setNewIssue({
                        ...newIssue,
                        title: event.target.value,
                      });

                      if (issueError) {
                        setIssueError("");
                      }
                    }}
                    placeholder="e.g. API request fails on refresh"
                    className="w-full rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2.5 text-sm text-white outline-none transition placeholder:text-gray-700 focus:border-white/20 focus:bg-white/[0.05]"
                  />

                  {issueError && (
                    <p className="mt-2 text-xs text-red-400">
                      {issueError}
                    </p>
                  )}
                </div>

                {/* Description */}
                <div>
                  <label className="mb-2 block text-sm text-gray-500">
                    Description
                  </label>

                  <textarea
                    value={newIssue.description}
                    onChange={(event) =>
                      setNewIssue({
                        ...newIssue,
                        description:
                          event.target.value,
                      })
                    }
                    rows={4}
                    placeholder="Describe the issue..."
                    className="w-full resize-none rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2.5 text-sm text-white outline-none transition placeholder:text-gray-700 focus:border-white/20 focus:bg-white/[0.05]"
                  />
                </div>

                {/* Status + Priority */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                  <div>
                    <label className="mb-2 block text-sm text-gray-500">
                      Status
                    </label>

                    <select
                      value={newIssue.status}
                      onChange={(event) =>
                        setNewIssue({
                          ...newIssue,
                          status:
                            event.target.value as IssueStatus,
                        })
                      }
                      className="w-full rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2.5 text-sm text-gray-300 outline-none focus:border-white/20"
                    >
                      {statusOptions.map((status) => (
                        <option
                          key={status}
                          value={status}
                        >
                          {status}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm text-gray-500">
                      Priority
                    </label>

                    <select
                      value={newIssue.priority}
                      onChange={(event) =>
                        setNewIssue({
                          ...newIssue,
                          priority:
                            event.target.value as IssuePriority,
                        })
                      }
                      className="w-full rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2.5 text-sm text-gray-300 outline-none focus:border-white/20"
                    >
                      {priorityOptions.map((priority) => (
                        <option
                          key={priority}
                          value={priority}
                        >
                          {priority}
                        </option>
                      ))}
                    </select>
                  </div>

                </div>

                {/* Label + Assignee */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                  <div>
                    <label className="mb-2 block text-sm text-gray-500">
                      Label
                    </label>

                    <input
                      type="text"
                      value={newIssue.label}
                      onChange={(event) =>
                        setNewIssue({
                          ...newIssue,
                          label: event.target.value,
                        })
                      }
                      placeholder="e.g. Backend"
                      className="w-full rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2.5 text-sm text-white outline-none placeholder:text-gray-700 focus:border-white/20"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm text-gray-500">
                      Assignee
                    </label>

                    <input
                      type="text"
                      value={newIssue.assignee}
                      onChange={(event) =>
                        setNewIssue({
                          ...newIssue,
                          assignee: event.target.value,
                        })
                      }
                      maxLength={3}
                      placeholder="e.g. AR"
                      className="w-full rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2.5 text-sm uppercase text-white outline-none placeholder:text-gray-700 focus:border-white/20"
                    />
                  </div>

                </div>

              </div>

            </div>

            <div className="flex shrink-0 items-center justify-end gap-3 border-t border-white/10 px-6 py-4">

              <button
                type="button"
                onClick={closeAddIssueModal}
                className="rounded-lg border border-white/10 px-4 py-2.5 text-sm text-gray-500 transition hover:bg-white/5 hover:text-white"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleCreateIssue}
                className="rounded-lg bg-white px-4 py-2.5 text-sm font-medium text-black transition hover:bg-gray-200"
              >
                Create Issue
              </button>

            </div>

          </div>
        </div>
      )}

      {/* =====================================================
          EDIT ISSUE MODAL
      ====================================================== */}

      {isEditIssueModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeEditIssueModal();
            }
          }}
        >
          <div className="flex max-h-[90vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#0b0e15] shadow-2xl">

            <div className="flex shrink-0 items-center justify-between border-b border-white/10 px-6 py-5">

              <div>
                <h2 className="text-lg font-semibold text-white">
                  Edit Issue
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  Update the details of this issue.
                </p>
              </div>

              <button
                type="button"
                onClick={closeEditIssueModal}
                className="rounded-lg p-2 text-gray-600 transition hover:bg-white/5 hover:text-white"
                aria-label="Close edit modal"
              >
                <X size={18} />
              </button>

            </div>

            <div className="overflow-y-auto px-6 py-5">

              <div className="space-y-5">

                <div>
                  <label className="mb-2 block text-sm text-gray-500">
                    Issue Title
                  </label>

                  <input
                    type="text"
                    value={editIssue.title}
                    onChange={(event) => {
                      setEditIssue({
                        ...editIssue,
                        title: event.target.value,
                      });

                      if (issueError) {
                        setIssueError("");
                      }
                    }}
                    className="w-full rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2.5 text-sm text-white outline-none focus:border-white/20"
                  />

                  {issueError && (
                    <p className="mt-2 text-xs text-red-400">
                      {issueError}
                    </p>
                  )}
                </div>

                <div>
                  <label className="mb-2 block text-sm text-gray-500">
                    Description
                  </label>

                  <textarea
                    value={editIssue.description}
                    onChange={(event) =>
                      setEditIssue({
                        ...editIssue,
                        description:
                          event.target.value,
                      })
                    }
                    rows={4}
                    className="w-full resize-none rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2.5 text-sm text-white outline-none focus:border-white/20"
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                  <div>
                    <label className="mb-2 block text-sm text-gray-500">
                      Status
                    </label>

                    <select
                      value={editIssue.status}
                      onChange={(event) =>
                        setEditIssue({
                          ...editIssue,
                          status:
                            event.target.value as IssueStatus,
                        })
                      }
                      className="w-full rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2.5 text-sm text-gray-300 outline-none focus:border-white/20"
                    >
                      {statusOptions.map((status) => (
                        <option
                          key={status}
                          value={status}
                        >
                          {status}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm text-gray-500">
                      Priority
                    </label>

                    <select
                      value={editIssue.priority}
                      onChange={(event) =>
                        setEditIssue({
                          ...editIssue,
                          priority:
                            event.target.value as IssuePriority,
                        })
                      }
                      className="w-full rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2.5 text-sm text-gray-300 outline-none focus:border-white/20"
                    >
                      {priorityOptions.map((priority) => (
                        <option
                          key={priority}
                          value={priority}
                        >
                          {priority}
                        </option>
                      ))}
                    </select>
                  </div>

                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                  <div>
                    <label className="mb-2 block text-sm text-gray-500">
                      Label
                    </label>

                    <input
                      type="text"
                      value={editIssue.label}
                      onChange={(event) =>
                        setEditIssue({
                          ...editIssue,
                          label: event.target.value,
                        })
                      }
                      className="w-full rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2.5 text-sm text-white outline-none focus:border-white/20"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm text-gray-500">
                      Assignee
                    </label>

                    <input
                      type="text"
                      value={editIssue.assignee}
                      onChange={(event) =>
                        setEditIssue({
                          ...editIssue,
                          assignee: event.target.value,
                        })
                      }
                      maxLength={3}
                      className="w-full rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2.5 text-sm uppercase text-white outline-none focus:border-white/20"
                    />
                  </div>

                </div>

              </div>

            </div>

            <div className="flex shrink-0 items-center justify-end gap-3 border-t border-white/10 px-6 py-4">

              <button
                type="button"
                onClick={closeEditIssueModal}
                className="rounded-lg border border-white/10 px-4 py-2.5 text-sm text-gray-500 transition hover:bg-white/5 hover:text-white"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleSaveIssueChanges}
                className="rounded-lg bg-white px-4 py-2.5 text-sm font-medium text-black transition hover:bg-gray-200"
              >
                Save Changes
              </button>

            </div>

          </div>
        </div>
      )}

      {/* =====================================================
          ISSUE DETAILS MODAL
      ====================================================== */}

      {isDetailsModalOpen && selectedIssue && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeDetailsModal();
            }
          }}
        >
          <div className="w-full max-w-lg rounded-2xl border border-white/10 bg-[#0b0e15] shadow-2xl">

            <div className="flex items-start justify-between border-b border-white/10 px-6 py-5">

              <div>
                <span className="text-[10px] text-gray-600">
                  {selectedIssue.id}
                </span>

                <h2 className="mt-1 text-lg font-semibold text-white">
                  {selectedIssue.title}
                </h2>
              </div>

              <button
                type="button"
                onClick={closeDetailsModal}
                className="rounded-lg p-2 text-gray-600 transition hover:bg-white/5 hover:text-white"
                aria-label="Close details"
              >
                <X size={18} />
              </button>

            </div>

            <div className="space-y-5 px-6 py-5">

              <p className="text-sm leading-6 text-gray-500">
                {selectedIssue.description ||
                  "No description provided."}
              </p>

              <div className="grid grid-cols-2 gap-3">

                <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
                  <p className="text-[10px] text-gray-600">
                    Status
                  </p>

                  <p className="mt-1 text-sm text-gray-300">
                    {selectedIssue.status}
                  </p>
                </div>

                <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
                  <p className="text-[10px] text-gray-600">
                    Priority
                  </p>

                  <p
                    className={`mt-1 text-sm ${getPriorityClass(
                      selectedIssue.priority
                    )}`}
                  >
                    {selectedIssue.priority}
                  </p>
                </div>

                <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
                  <p className="text-[10px] text-gray-600">
                    Label
                  </p>

                  <p className="mt-1 text-sm text-gray-300">
                    {selectedIssue.label}
                  </p>
                </div>

                <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
                  <p className="text-[10px] text-gray-600">
                    Assignee
                  </p>

                  <p className="mt-1 text-sm text-gray-300">
                    {selectedIssue.assignee}
                  </p>
                </div>

              </div>

            </div>

            <div className="flex items-center justify-end gap-3 border-t border-white/10 px-6 py-4">

              <button
                type="button"
                onClick={() => {
                  closeDetailsModal();
                  openEditIssueModal(selectedIssue);
                }}
                className="rounded-lg border border-white/10 px-4 py-2.5 text-sm text-gray-400 transition hover:bg-white/5 hover:text-white"
              >
                Edit Issue
              </button>

              <button
                type="button"
                onClick={closeDetailsModal}
                className="rounded-lg bg-white px-4 py-2.5 text-sm font-medium text-black transition hover:bg-gray-200"
              >
                Close
              </button>

            </div>

          </div>
        </div>
      )}

      {/* =====================================================
          DELETE ISSUE MODAL
      ====================================================== */}

      {isDeleteIssueModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeDeleteIssueModal();
            }
          }}
        >
          <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#0b0e15] shadow-2xl">

            <div className="flex items-start justify-between border-b border-white/10 px-6 py-5">

              <div>
                <h2 className="text-lg font-semibold text-white">
                  Delete Issue
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  Are you sure you want to delete this issue?
                </p>
              </div>

              <button
                type="button"
                onClick={closeDeleteIssueModal}
                className="rounded-lg p-2 text-gray-600 transition hover:bg-white/5 hover:text-white"
                aria-label="Close delete modal"
              >
                <X size={18} />
              </button>

            </div>

            <div className="px-6 py-5">

              <div className="rounded-xl border border-red-500/10 bg-red-500/[0.05] p-4">

                <div className="flex items-start gap-3">

                  <Trash2
                    size={18}
                    className="mt-0.5 shrink-0 text-red-400"
                  />

                  <div>
                    <p className="text-sm font-medium text-red-300">
                      This action cannot be undone.
                    </p>

                    <p className="mt-1 text-xs leading-5 text-gray-500">
                      The selected issue will be permanently
                      removed from this project.
                    </p>
                  </div>

                </div>

              </div>

            </div>

            <div className="flex items-center justify-end gap-3 border-t border-white/10 px-6 py-4">

              <button
                type="button"
                onClick={closeDeleteIssueModal}
                className="rounded-lg border border-white/10 px-4 py-2.5 text-sm text-gray-500 transition hover:bg-white/5 hover:text-white"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleDeleteIssue}
                className="rounded-lg bg-red-500 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-red-400"
              >
                Delete Issue
              </button>

            </div>

          </div>
        </div>
      )}
    </>
  );
}

export default ProjectIssues;