import { useMemo, useState } from "react";
import {
  CalendarDays,
  CheckCircle2,
  Circle,
  CircleDot,
  Clock3,
  Edit3,
  Filter,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";

type TaskStatus = "To Do" | "In Progress" | "Review" | "Done";
type TaskPriority = "Low" | "Medium" | "High";

interface Task {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  assignee: string;
  dueDate: string;
}

interface TaskFormData {
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  assignee: string;
  dueDate: string;
}

const initialTasks: Task[] = [
  {
    id: "DEV-124",
    title: "Implement authentication flow",
    description:
      "Build login, registration and session authentication flow.",
    status: "In Progress",
    priority: "High",
    assignee: "AR",
    dueDate: "2026-09-20",
  },
  {
    id: "DEV-125",
    title: "Build project dashboard",
    description:
      "Create the main project dashboard with project metrics.",
    status: "Review",
    priority: "Medium",
    assignee: "RK",
    dueDate: "2026-09-22",
  },
  {
    id: "DEV-126",
    title: "Connect GitHub repository",
    description:
      "Connect the project with its GitHub repository.",
    status: "Done",
    priority: "High",
    assignee: "PS",
    dueDate: "2026-09-18",
  },
  {
    id: "DEV-127",
    title: "Create AI issue analyzer",
    description:
      "Build the first version of the AI-powered issue analyzer.",
    status: "To Do",
    priority: "Medium",
    assignee: "AM",
    dueDate: "2026-09-25",
  },
];

const emptyTaskForm: TaskFormData = {
  title: "",
  description: "",
  status: "To Do",
  priority: "Medium",
  assignee: "",
  dueDate: "",
};

const statusOptions: TaskStatus[] = [
  "To Do",
  "In Progress",
  "Review",
  "Done",
];

const priorityOptions: TaskPriority[] = [
  "Low",
  "Medium",
  "High",
];

function getStatusIcon(status: TaskStatus) {
  if (status === "Done") {
    return <CheckCircle2 size={16} strokeWidth={1.7} />;
  }

  if (status === "In Progress") {
    return <CircleDot size={16} strokeWidth={1.7} />;
  }

  if (status === "Review") {
    return <Clock3 size={16} strokeWidth={1.7} />;
  }

  return <Circle size={16} strokeWidth={1.7} />;
}

function getNextStatus(status: TaskStatus): TaskStatus {
  switch (status) {
    case "To Do":
      return "In Progress";

    case "In Progress":
      return "Review";

    case "Review":
      return "Done";

    case "Done":
      return "To Do";

    default:
      return "To Do";
  }
}

function formatDateForDisplay(date: string) {
  if (!date) {
    return "No date";
  }

  const parsedDate = new Date(`${date}T00:00:00`);

  if (Number.isNaN(parsedDate.getTime())) {
    return "No date";
  }

  return parsedDate.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}

function getPriorityClass(priority: TaskPriority) {
  switch (priority) {
    case "High":
      return "text-gray-300";

    case "Medium":
      return "text-gray-500";

    case "Low":
      return "text-gray-600";

    default:
      return "text-gray-600";
  }
}

function ProjectTasks() {
  const [tasks, setTasks] = useState<Task[]>(initialTasks);

  // ============================================================
  // FILTERS
  // ============================================================

  const [searchQuery, setSearchQuery] = useState("");

  const [statusFilter, setStatusFilter] =
    useState<TaskStatus | "All">("All");

  const [priorityFilter, setPriorityFilter] =
    useState<TaskPriority | "All">("All");

  // ============================================================
  // ADD TASK
  // ============================================================

  const [isAddTaskModalOpen, setIsAddTaskModalOpen] =
    useState(false);

  // ============================================================
  // EDIT TASK
  // ============================================================

  const [isEditTaskModalOpen, setIsEditTaskModalOpen] =
    useState(false);

  const [editingTaskId, setEditingTaskId] =
    useState<string | null>(null);

  // ============================================================
  // DELETE TASK
  // ============================================================

  const [isDeleteTaskModalOpen, setIsDeleteTaskModalOpen] =
    useState(false);

  const [deletingTaskId, setDeletingTaskId] =
    useState<string | null>(null);

  // ============================================================
  // FORM STATE
  // ============================================================

  const [taskError, setTaskError] = useState("");

  const [newTask, setNewTask] =
    useState<TaskFormData>(emptyTaskForm);

  const [editTask, setEditTask] =
    useState<TaskFormData>(emptyTaskForm);

  // ============================================================
  // TASK COUNTS
  // ============================================================

  const completedTasks = useMemo(() => {
    return tasks.filter(
      (task) => task.status === "Done"
    ).length;
  }, [tasks]);

  // ============================================================
  // FILTERED TASKS
  // SEARCH + STATUS + PRIORITY
  // ============================================================

  const filteredTasks = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return tasks.filter((task) => {
      const matchesSearch =
        !query ||
        task.id.toLowerCase().includes(query) ||
        task.title.toLowerCase().includes(query) ||
        task.description.toLowerCase().includes(query) ||
        task.status.toLowerCase().includes(query) ||
        task.priority.toLowerCase().includes(query) ||
        task.assignee.toLowerCase().includes(query);

      const matchesStatus =
        statusFilter === "All" ||
        task.status === statusFilter;

      const matchesPriority =
        priorityFilter === "All" ||
        task.priority === priorityFilter;

      return (
        matchesSearch &&
        matchesStatus &&
        matchesPriority
      );
    });
  }, [
    tasks,
    searchQuery,
    statusFilter,
    priorityFilter,
  ]);

  const hasActiveFilters =
    searchQuery.trim() !== "" ||
    statusFilter !== "All" ||
    priorityFilter !== "All";

  // ============================================================
  // CLEAR FILTERS
  // ============================================================

  const clearAllFilters = () => {
    setSearchQuery("");
    setStatusFilter("All");
    setPriorityFilter("All");
  };

  // ============================================================
  // ADD TASK
  // ============================================================

  const openAddTaskModal = () => {
    setNewTask({ ...emptyTaskForm });
    setTaskError("");
    setIsAddTaskModalOpen(true);
  };

  const closeAddTaskModal = () => {
    setIsAddTaskModalOpen(false);
    setTaskError("");
  };

  const handleCreateTask = () => {
    const title = newTask.title.trim();

    if (!title) {
      setTaskError("Task title is required.");
      return;
    }

    const highestTaskNumber = tasks.reduce(
      (highest, task) => {
        const number = Number(
          task.id.replace("DEV-", "")
        );

        return Number.isNaN(number)
          ? highest
          : Math.max(highest, number);
      },
      0
    );

    const nextTaskNumber = highestTaskNumber + 1;

    const task: Task = {
      id: `DEV-${nextTaskNumber}`,
      title,
      description: newTask.description.trim(),
      status: newTask.status,
      priority: newTask.priority,
      assignee: newTask.assignee.trim()
        ? newTask.assignee.trim().toUpperCase()
        : "AR",
      dueDate: newTask.dueDate,
    };

    setTasks((currentTasks) => [
      ...currentTasks,
      task,
    ]);

    closeAddTaskModal();
  };

  // ============================================================
  // EDIT TASK
  // ============================================================

  const openEditTaskModal = (task: Task) => {
    setEditingTaskId(task.id);

    setEditTask({
      title: task.title,
      description: task.description,
      status: task.status,
      priority: task.priority,
      assignee: task.assignee,
      dueDate: task.dueDate,
    });

    setTaskError("");
    setIsEditTaskModalOpen(true);
  };

  const closeEditTaskModal = () => {
    setIsEditTaskModalOpen(false);
    setEditingTaskId(null);
    setTaskError("");
  };

  const handleSaveTaskChanges = () => {
    const title = editTask.title.trim();

    if (!title) {
      setTaskError("Task title is required.");
      return;
    }

    if (!editingTaskId) {
      return;
    }

    setTasks((currentTasks) =>
      currentTasks.map((task) => {
        if (task.id !== editingTaskId) {
          return task;
        }

        return {
          ...task,
          title,
          description: editTask.description.trim(),
          status: editTask.status,
          priority: editTask.priority,
          assignee: editTask.assignee.trim()
            ? editTask.assignee.trim().toUpperCase()
            : "AR",
          dueDate: editTask.dueDate,
        };
      })
    );

    closeEditTaskModal();
  };

  // ============================================================
  // DELETE TASK
  // ============================================================

  const openDeleteTaskModal = (taskId: string) => {
    setDeletingTaskId(taskId);
    setIsDeleteTaskModalOpen(true);
  };

  const closeDeleteTaskModal = () => {
    setDeletingTaskId(null);
    setIsDeleteTaskModalOpen(false);
  };

  const handleDeleteTask = () => {
    if (!deletingTaskId) {
      return;
    }

    setTasks((currentTasks) =>
      currentTasks.filter(
        (task) => task.id !== deletingTaskId
      )
    );

    closeDeleteTaskModal();
  };

  // ============================================================
  // STATUS CHANGE
  // ============================================================

  const handleStatusChange = (taskId: string) => {
    setTasks((currentTasks) =>
      currentTasks.map((task) => {
        if (task.id !== taskId) {
          return task;
        }

        return {
          ...task,
          status: getNextStatus(task.status),
        };
      })
    );
  };

  // ============================================================
  // RENDER
  // ============================================================

  return (
    <>
      {/* =====================================================
          TASK SECTION
      ====================================================== */}

      <section className="rounded-xl border border-white/10 bg-white/[0.03]">

        {/* Header */}
        <div className="flex flex-col gap-4 border-b border-white/10 px-5 py-4 xl:flex-row xl:items-center xl:justify-between">

          <div>
            <h2 className="text-sm font-medium text-white">
              Tasks
            </h2>

            <p className="mt-1 text-xs text-gray-600">
              Current project tasks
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
                placeholder="Search tasks..."
                aria-label="Search tasks"
                className="w-full rounded-lg border border-white/10 bg-white/[0.03] py-2 pl-9 pr-8 text-xs text-white outline-none transition placeholder:text-gray-700 focus:border-white/20 focus:bg-white/[0.05] sm:w-52"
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

            {/* Status Filter */}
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
                      | TaskStatus
                      | "All"
                  )
                }
                aria-label="Filter tasks by status"
                className="w-full appearance-none rounded-lg border border-white/10 bg-white/[0.03] py-2 pl-8 pr-8 text-xs text-gray-400 outline-none transition focus:border-white/20 focus:bg-white/[0.05] sm:w-40"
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

              <div className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-gray-600">
                ▼
              </div>

            </div>

            {/* Priority Filter */}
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
                      | TaskPriority
                      | "All"
                  )
                }
                aria-label="Filter tasks by priority"
                className="w-full appearance-none rounded-lg border border-white/10 bg-white/[0.03] py-2 pl-8 pr-8 text-xs text-gray-400 outline-none transition focus:border-white/20 focus:bg-white/[0.05] sm:w-40"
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

              <div className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-gray-600">
                ▼
              </div>

            </div>

            {/* Actions */}
            <div className="flex items-center gap-4">

              <button
                type="button"
                onClick={openAddTaskModal}
                className="flex items-center gap-1.5 text-xs text-gray-500 transition hover:text-white"
              >
                <Plus size={14} />
                Add Task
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
            ACTIVE FILTER INFO
        ====================================================== */}

        {hasActiveFilters && (
          <div className="flex flex-wrap items-center gap-2 border-b border-white/[0.06] px-5 py-3">

            <span className="text-[11px] text-gray-600">
              Filters:
            </span>

            {/* Search chip */}
            {searchQuery.trim() && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[10px] text-gray-400">

                Search: "{searchQuery}"

                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Clear search filter"
                  className="text-gray-600 transition hover:text-white"
                >
                  <X size={11} />
                </button>

              </span>
            )}

            {/* Status chip */}
            {statusFilter !== "All" && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[10px] text-gray-400">

                Status: {statusFilter}

                <button
                  type="button"
                  onClick={() =>
                    setStatusFilter("All")
                  }
                  aria-label="Clear status filter"
                  className="text-gray-600 transition hover:text-white"
                >
                  <X size={11} />
                </button>

              </span>
            )}

            {/* Priority chip */}
            {priorityFilter !== "All" && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[10px] text-gray-400">

                Priority: {priorityFilter}

                <button
                  type="button"
                  onClick={() =>
                    setPriorityFilter("All")
                  }
                  aria-label="Clear priority filter"
                  className="text-gray-600 transition hover:text-white"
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
            TASK LIST
        ====================================================== */}

        <div className="divide-y divide-white/[0.06]">

          {filteredTasks.length === 0 ? (
            <div className="px-5 py-12 text-center">

              <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/[0.03]">
                <Search
                  size={18}
                  className="text-gray-600"
                />
              </div>

              <p className="mt-3 text-sm text-gray-400">
                No tasks found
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
            filteredTasks.map((task) => (
              <div
                key={task.id}
                className="flex items-center gap-4 px-5 py-4 transition hover:bg-white/[0.02]"
              >

                {/* Status */}
                <button
                  type="button"
                  onClick={() =>
                    handleStatusChange(task.id)
                  }
                  title={`Change status · Current: ${task.status}`}
                  aria-label={`Change status for ${task.title}`}
                  className="shrink-0 text-gray-500 transition hover:text-white"
                >
                  {getStatusIcon(task.status)}
                </button>

                {/* Task Information */}
                <div className="min-w-0 flex-1">

                  <div className="flex flex-wrap items-center gap-2">

                    <span className="text-[10px] text-gray-600">
                      {task.id}
                    </span>

                    <h3 className="truncate text-sm text-gray-300">
                      {task.title}
                    </h3>

                  </div>

                  {task.description && (
                    <p className="mt-1 truncate text-xs text-gray-700">
                      {task.description}
                    </p>
                  )}

                  <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-gray-600">

                    <span>
                      {task.status}
                    </span>

                    <span className="h-1 w-1 rounded-full bg-gray-700" />

                    <span
                      className={getPriorityClass(
                        task.priority
                      )}
                    >
                      {task.priority}
                    </span>

                    <span className="h-1 w-1 rounded-full bg-gray-700" />

                    <span className="flex items-center gap-1">
                      <CalendarDays size={12} />

                      {formatDateForDisplay(
                        task.dueDate
                      )}
                    </span>

                  </div>
                </div>

                {/* Task Actions */}
                <div className="flex shrink-0 items-center gap-1">

                  <button
                    type="button"
                    onClick={() =>
                      openEditTaskModal(task)
                    }
                    title="Edit task"
                    aria-label={`Edit ${task.title}`}
                    className="rounded-lg p-2 text-gray-600 transition hover:bg-white/5 hover:text-white"
                  >
                    <Edit3 size={15} />
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      openDeleteTaskModal(task.id)
                    }
                    title="Delete task"
                    aria-label={`Delete ${task.title}`}
                    className="rounded-lg p-2 text-gray-600 transition hover:bg-red-500/10 hover:text-red-400"
                  >
                    <Trash2 size={15} />
                  </button>

                </div>

                {/* Assignee */}
                <div
                  className="hidden h-7 w-7 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/[0.05] text-[9px] font-medium text-gray-300 sm:flex"
                  title={`Assigned to ${task.assignee}`}
                >
                  {task.assignee}
                </div>

              </div>
            ))
          )}

        </div>

        {/* =====================================================
            FOOTER
        ====================================================== */}

        <div className="border-t border-white/10 px-5 py-3">

          <div className="flex flex-wrap items-center justify-between gap-2">

            <span className="text-xs text-gray-600">
              {filteredTasks.length}{" "}
              {filteredTasks.length === 1
                ? "task"
                : "tasks"}{" "}
              shown
              {hasActiveFilters &&
                ` of ${tasks.length}`}
            </span>

            <div className="flex items-center gap-1.5 text-xs text-gray-600">
              <CheckCircle2 size={13} />
              {completedTasks} completed
            </div>

          </div>

        </div>

      </section>

      {/* =====================================================
          ADD TASK MODAL
      ====================================================== */}

      {isAddTaskModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeAddTaskModal();
            }
          }}
        >
          <div className="flex max-h-[90vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#0b0e15] shadow-2xl">

            <div className="flex shrink-0 items-center justify-between border-b border-white/10 px-6 py-5">

              <div>
                <h2 className="text-lg font-semibold text-white">
                  Create New Task
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  Add a new task to this project.
                </p>
              </div>

              <button
                type="button"
                onClick={closeAddTaskModal}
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
                    Task Title
                  </label>

                  <input
                    type="text"
                    value={newTask.title}
                    onChange={(event) => {
                      setNewTask({
                        ...newTask,
                        title: event.target.value,
                      });

                      if (taskError) {
                        setTaskError("");
                      }
                    }}
                    placeholder="e.g. Build notification system"
                    className="w-full rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2.5 text-sm text-white outline-none transition placeholder:text-gray-700 focus:border-white/20 focus:bg-white/[0.05]"
                  />

                  {taskError && (
                    <p className="mt-2 text-xs text-red-400">
                      {taskError}
                    </p>
                  )}
                </div>

                {/* Description */}
                <div>
                  <label className="mb-2 block text-sm text-gray-500">
                    Description
                  </label>

                  <textarea
                    value={newTask.description}
                    onChange={(event) =>
                      setNewTask({
                        ...newTask,
                        description:
                          event.target.value,
                      })
                    }
                    rows={4}
                    placeholder="Describe what needs to be completed..."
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
                      value={newTask.status}
                      onChange={(event) =>
                        setNewTask({
                          ...newTask,
                          status:
                            event.target.value as TaskStatus,
                        })
                      }
                      className="w-full rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2.5 text-sm text-gray-300 outline-none transition focus:border-white/20 focus:bg-white/[0.05]"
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
                      value={newTask.priority}
                      onChange={(event) =>
                        setNewTask({
                          ...newTask,
                          priority:
                            event.target.value as TaskPriority,
                        })
                      }
                      className="w-full rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2.5 text-sm text-gray-300 outline-none transition focus:border-white/20 focus:bg-white/[0.05]"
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

                {/* Assignee + Due Date */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                  <div>
                    <label className="mb-2 block text-sm text-gray-500">
                      Assignee
                    </label>

                    <input
                      type="text"
                      value={newTask.assignee}
                      onChange={(event) =>
                        setNewTask({
                          ...newTask,
                          assignee: event.target.value,
                        })
                      }
                      placeholder="e.g. AR"
                      maxLength={3}
                      className="w-full rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2.5 text-sm uppercase text-white outline-none transition placeholder:text-gray-700 focus:border-white/20 focus:bg-white/[0.05]"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm text-gray-500">
                      Due Date
                    </label>

                    <input
                      type="date"
                      value={newTask.dueDate}
                      onChange={(event) =>
                        setNewTask({
                          ...newTask,
                          dueDate: event.target.value,
                        })
                      }
                      className="w-full rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2.5 text-sm text-gray-300 outline-none transition focus:border-white/20 focus:bg-white/[0.05]"
                    />
                  </div>

                </div>

              </div>
            </div>

            <div className="flex shrink-0 items-center justify-end gap-3 border-t border-white/10 px-6 py-4">

              <button
                type="button"
                onClick={closeAddTaskModal}
                className="rounded-lg border border-white/10 px-4 py-2.5 text-sm text-gray-500 transition hover:bg-white/5 hover:text-white"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleCreateTask}
                className="rounded-lg bg-white px-4 py-2.5 text-sm font-medium text-black transition hover:bg-gray-200"
              >
                Create Task
              </button>

            </div>

          </div>
        </div>
      )}

      {/* =====================================================
          EDIT TASK MODAL
      ====================================================== */}

      {isEditTaskModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeEditTaskModal();
            }
          }}
        >
          <div className="flex max-h-[90vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#0b0e15] shadow-2xl">

            <div className="flex shrink-0 items-center justify-between border-b border-white/10 px-6 py-5">

              <div>
                <h2 className="text-lg font-semibold text-white">
                  Edit Task
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  Update the details of this task.
                </p>
              </div>

              <button
                type="button"
                onClick={closeEditTaskModal}
                className="rounded-lg p-2 text-gray-600 transition hover:bg-white/5 hover:text-white"
                aria-label="Close edit modal"
              >
                <X size={18} />
              </button>

            </div>

            <div className="overflow-y-auto px-6 py-5">

              <div className="space-y-5">

                {/* Title */}
                <div>
                  <label className="mb-2 block text-sm text-gray-500">
                    Task Title
                  </label>

                  <input
                    type="text"
                    value={editTask.title}
                    onChange={(event) => {
                      setEditTask({
                        ...editTask,
                        title: event.target.value,
                      });

                      if (taskError) {
                        setTaskError("");
                      }
                    }}
                    className="w-full rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2.5 text-sm text-white outline-none transition placeholder:text-gray-700 focus:border-white/20 focus:bg-white/[0.05]"
                  />

                  {taskError && (
                    <p className="mt-2 text-xs text-red-400">
                      {taskError}
                    </p>
                  )}
                </div>

                {/* Description */}
                <div>
                  <label className="mb-2 block text-sm text-gray-500">
                    Description
                  </label>

                  <textarea
                    value={editTask.description}
                    onChange={(event) =>
                      setEditTask({
                        ...editTask,
                        description:
                          event.target.value,
                      })
                    }
                    rows={4}
                    placeholder="Describe what needs to be completed..."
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
                      value={editTask.status}
                      onChange={(event) =>
                        setEditTask({
                          ...editTask,
                          status:
                            event.target.value as TaskStatus,
                        })
                      }
                      className="w-full rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2.5 text-sm text-gray-300 outline-none transition focus:border-white/20 focus:bg-white/[0.05]"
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
                      value={editTask.priority}
                      onChange={(event) =>
                        setEditTask({
                          ...editTask,
                          priority:
                            event.target.value as TaskPriority,
                        })
                      }
                      className="w-full rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2.5 text-sm text-gray-300 outline-none transition focus:border-white/20 focus:bg-white/[0.05]"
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

                {/* Assignee + Due Date */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                  <div>
                    <label className="mb-2 block text-sm text-gray-500">
                      Assignee
                    </label>

                    <input
                      type="text"
                      value={editTask.assignee}
                      onChange={(event) =>
                        setEditTask({
                          ...editTask,
                          assignee: event.target.value,
                        })
                      }
                      maxLength={3}
                      placeholder="e.g. AR"
                      className="w-full rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2.5 text-sm uppercase text-white outline-none placeholder:text-gray-700 focus:border-white/20"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm text-gray-500">
                      Due Date
                    </label>

                    <input
                      type="date"
                      value={editTask.dueDate}
                      onChange={(event) =>
                        setEditTask({
                          ...editTask,
                          dueDate: event.target.value,
                        })
                      }
                      className="w-full rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2.5 text-sm text-gray-300 outline-none focus:border-white/20"
                    />
                  </div>

                </div>

              </div>
            </div>

            <div className="flex shrink-0 items-center justify-end gap-3 border-t border-white/10 px-6 py-4">

              <button
                type="button"
                onClick={closeEditTaskModal}
                className="rounded-lg border border-white/10 px-4 py-2.5 text-sm text-gray-500 transition hover:bg-white/5 hover:text-white"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleSaveTaskChanges}
                className="rounded-lg bg-white px-4 py-2.5 text-sm font-medium text-black transition hover:bg-gray-200"
              >
                Save Changes
              </button>

            </div>

          </div>
        </div>
      )}

      {/* =====================================================
          DELETE TASK MODAL
      ====================================================== */}

      {isDeleteTaskModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeDeleteTaskModal();
            }
          }}
        >
          <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#0b0e15] shadow-2xl">

            <div className="flex items-start justify-between border-b border-white/10 px-6 py-5">

              <div>
                <h2 className="text-lg font-semibold text-white">
                  Delete Task
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  Are you sure you want to delete this task?
                </p>
              </div>

              <button
                type="button"
                onClick={closeDeleteTaskModal}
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
                      The selected task will be removed from this
                      project task list.
                    </p>
                  </div>

                </div>

              </div>

            </div>

            <div className="flex items-center justify-end gap-3 border-t border-white/10 px-6 py-4">

              <button
                type="button"
                onClick={closeDeleteTaskModal}
                className="rounded-lg border border-white/10 px-4 py-2.5 text-sm text-gray-500 transition hover:bg-white/5 hover:text-white"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleDeleteTask}
                className="rounded-lg bg-red-500 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-red-400"
              >
                Delete Task
              </button>

            </div>

          </div>
        </div>
      )}
    </>
  );
}

export default ProjectTasks;