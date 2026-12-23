
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useContext,
} from "react";
import {
  Plus,
  Search,
  MoreHorizontal,
  CalendarDays,
  Trash2,
  Edit2,
  X,
  Loader2,
} from "lucide-react";

import { useWorkspace } from "../../context/useWorkspace";
import { AuthContext } from "../../context/auth-context";
import CommentSection from "../../components/CommentSection";

import {
  createTask,
  deleteTask,
  getProjectTasks,
  getWorkspaceProjects,
  updateTask,
  type Project,
  type Task as ApiTask,
  type TaskPriority,
  type TaskStatus,
} from "../../services/api";

interface Task {
  id: number;
  title: string;
  project: string;
  projectId: number;
  priority: TaskPriority;
  status: TaskStatus;
  assigneeId: number | null;
  description: string;
}

interface TaskColumn {
  id: string;
  title: string;
  status: TaskStatus | null;
  tasks: Task[];
}

const createEmptyColumns = (): TaskColumn[] => [
  { id: "backlog", title: "Backlog", status: null, tasks: [] },
  { id: "todo", title: "To Do", status: "TODO", tasks: [] },
  { id: "progress", title: "In Progress", status: "IN_PROGRESS", tasks: [] },
  { id: "review", title: "Review", status: "IN_REVIEW", tasks: [] },
  { id: "done", title: "Done", status: "DONE", tasks: [] },
];

const priorityLabel: Record<TaskPriority, string> = {
  LOW: "Low",
  MEDIUM: "Medium",
  HIGH: "High",
  URGENT: "Urgent",
};

const statusLabel: Record<TaskStatus, string> = {
  TODO: "To Do",
  IN_PROGRESS: "In Progress",
  IN_REVIEW: "Review",
  DONE: "Done",
};

function priorityClass(priority: TaskPriority) {
  if (priority === "URGENT" || priority === "HIGH") {
    return "text-red-400";
  }

  if (priority === "MEDIUM") {
    return "text-amber-400";
  }

  return "text-gray-500";
}

function mapApiTask(task: ApiTask, projectName: string): Task {
  return {
    id: task.id,
    title: task.title,
    project: projectName,
    projectId: task.projectId,
    priority: task.priority,
    status: task.status,
    assigneeId: task.assigneeId,
    description: task.description ?? "",
  };
}

function getStatusColumn(status: TaskStatus): string {
  switch (status) {
    case "TODO":
      return "todo";
    case "IN_PROGRESS":
      return "progress";
    case "IN_REVIEW":
      return "review";
    case "DONE":
      return "done";
  }
}

function TaskCard({
  task,
  onEdit,
  onDelete,
  onMove,
}: {
  task: Task;
  onEdit: (task: Task) => void;
  onDelete: (id: number) => void;
  onMove: (task: Task) => void;
}) {
  return (
    <div className="group rounded-xl border border-white/10 bg-[#0a0d14] p-4 transition duration-200 hover:border-white/20 hover:bg-white/[0.03]">
      <div className="flex items-start justify-between gap-3">
        <span className="text-[10px] font-medium tracking-wide text-gray-600">
          TASK-{task.id}
        </span>

        <div className="flex items-center gap-1 opacity-0 transition group-hover:opacity-100">
          {task.status !== "DONE" && (
            <button
              type="button"
              onClick={() => onMove(task)}
              className="rounded-md p-1 text-gray-700 hover:bg-white/[0.05] hover:text-white"
              title="Move forward"
              aria-label="Move task to next status"
            >
              <MoreHorizontal size={15} strokeWidth={1.7} />
            </button>
          )}

          <button
            type="button"
            onClick={() => onEdit(task)}
            className="rounded-md p-1 text-gray-700 hover:bg-white/[0.05] hover:text-white"
            title="Edit"
            aria-label="Edit task"
          >
            <Edit2 size={13} strokeWidth={1.7} />
          </button>

          <button
            type="button"
            onClick={() => onDelete(task.id)}
            className="rounded-md p-1 text-gray-700 hover:bg-white/[0.05] hover:text-red-400"
            title="Delete"
            aria-label="Delete task"
          >
            <Trash2 size={13} strokeWidth={1.7} />
          </button>
        </div>
      </div>

      <h3 className="mt-3 text-sm font-medium leading-5 text-gray-200">
        {task.title}
      </h3>

      <p className="mt-2 truncate text-xs text-gray-600">
        {task.project}
      </p>

      {task.description && (
        <p className="mt-2 line-clamp-2 text-xs text-gray-500">
          {task.description}
        </p>
      )}

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <span className={`text-[10px] font-medium ${priorityClass(task.priority)}`}>
          {priorityLabel[task.priority]}
        </span>

        <span className="rounded-full border border-white/10 px-2 py-0.5 text-[9px] text-gray-500">
          {statusLabel[task.status]}
        </span>
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-white/5 pt-3">
        <div className="flex items-center gap-2">
          <div className="flex h-6 w-6 items-center justify-center rounded-full bg-white/10 text-[8px] font-medium text-white">
            {task.assigneeId ? `#${task.assigneeId}` : "—"}
          </div>

          <span className="text-[10px] text-gray-600">
            {task.assigneeId ? "Assigned" : "Unassigned"}
          </span>
        </div>

        <div className="flex items-center gap-1 text-[10px] text-gray-600">
          <CalendarDays size={12} strokeWidth={1.7} />
          Not set
        </div>
      </div>
    </div>
  );
}

function Tasks() {
  const {
    activeWorkspaceId,
    loading: workspaceLoading,
  } = useWorkspace();

  const authContext = useContext(AuthContext);
  const currentUserId = authContext?.user?.id;

  const requestIdRef = useRef(0);

  const [projects, setProjects] = useState<Project[]>([]);
  const [columns, setColumns] = useState<TaskColumn[]>(createEmptyColumns);
  const [search, setSearch] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("All");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    projectId: "",
    priority: "MEDIUM" as TaskPriority,
    status: "TODO" as TaskStatus,
    assigneeId: "",
  });

  const loadTasks = useCallback(async () => {
    const requestId = ++requestIdRef.current;

    if (!activeWorkspaceId) {
      setProjects([]);
      setColumns(createEmptyColumns());
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");

    try {
      const projectResponse = await getWorkspaceProjects(activeWorkspaceId);
      const workspaceProjects = projectResponse.data;

      const taskResponses = await Promise.all(
        workspaceProjects.map((project) =>
          getProjectTasks(activeWorkspaceId, project.id),
        ),
      );

      if (requestId !== requestIdRef.current) return;

      const projectMap = new Map(
        workspaceProjects.map((project) => [project.id, project.name]),
      );

      const allTasks = taskResponses.flatMap((response) =>
        response.data.map((task) =>
          mapApiTask(
            task,
            projectMap.get(task.projectId) ?? "Unknown Project",
          ),
        ),
      );

      const nextColumns = createEmptyColumns();

      allTasks.forEach((task) => {
        const columnId = getStatusColumn(task.status);
        const column = nextColumns.find((item) => item.id === columnId);
        column?.tasks.push(task);
      });

      setProjects(workspaceProjects);
      setColumns(nextColumns);
    } catch (err) {
      if (requestId === requestIdRef.current) {
        setError(
          err instanceof Error ? err.message : "Unable to load tasks.",
        );
      }
    } finally {
      if (requestId === requestIdRef.current) {
        setLoading(false);
      }
    }
  }, [activeWorkspaceId]);

  useEffect(() => {
    if (workspaceLoading) return;

    let cancelled = false;

    const timer = window.setTimeout(() => {
      if (!cancelled) {
        void loadTasks();
      }
    }, 0);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      requestIdRef.current += 1;
    };
  }, [workspaceLoading, loadTasks]);

  const handleOpenModal = (
    task?: Task,
    initialStatus: TaskStatus = "TODO",
  ) => {
    setError("");

    if (task) {
      setEditingTask(task);

      setFormData({
        title: task.title,
        description: task.description,
        projectId: String(task.projectId),
        priority: task.priority,
        status: task.status,
        assigneeId: task.assigneeId ? String(task.assigneeId) : "",
      });
    } else {
      setEditingTask(null);

      setFormData({
        title: "",
        description: "",
        projectId: projects[0] ? String(projects[0].id) : "",
        priority: "MEDIUM",
        status: initialStatus,
        assigneeId: "",
      });
    }

    setIsModalOpen(true);
  };

  const handleSave = async () => {
    if (!activeWorkspaceId) {
      setError("Please select a workspace first.");
      return;
    }

    const projectId = Number(formData.projectId);

    if (!formData.title.trim()) {
      setError("Task title is required.");
      return;
    }

    if (!Number.isInteger(projectId) || projectId <= 0) {
      setError("Please select a project.");
      return;
    }

    const assigneeId = formData.assigneeId.trim()
      ? Number(formData.assigneeId)
      : null;

    if (
      assigneeId !== null &&
      (!Number.isInteger(assigneeId) || assigneeId <= 0)
    ) {
      setError("Assignee ID must be a valid positive number.");
      return;
    }

    setSaving(true);
    setError("");

    try {
      const input = {
        title: formData.title.trim(),
        description: formData.description.trim(),
        priority: formData.priority,
        status: formData.status,
        assigneeId,
      };

      if (editingTask) {
        await updateTask(
          activeWorkspaceId,
          projectId,
          editingTask.id,
          input,
        );
      } else {
        await createTask(activeWorkspaceId, projectId, input);
      }

      setIsModalOpen(false);
      setEditingTask(null);

      await loadTasks();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to save task.",
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (taskId: number) => {
    if (!activeWorkspaceId) return;

    const task = columns
      .flatMap((column) => column.tasks)
      .find((item) => item.id === taskId);

    if (!task) return;

    if (!window.confirm("Are you sure you want to delete this task?")) {
      return;
    }

    setError("");

    try {
      await deleteTask(activeWorkspaceId, task.projectId, task.id);
      await loadTasks();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to delete task.",
      );
    }
  };

  const handleMove = async (task: Task) => {
    if (!activeWorkspaceId) return;

    const statusOrder: TaskStatus[] = [
      "TODO",
      "IN_PROGRESS",
      "IN_REVIEW",
      "DONE",
    ];

    const currentIndex = statusOrder.indexOf(task.status);

    if (currentIndex < 0 || currentIndex >= statusOrder.length - 1) {
      return;
    }

    const nextStatus = statusOrder[currentIndex + 1];

    if (!nextStatus) return;

    try {
      setError("");

      await updateTask(
        activeWorkspaceId,
        task.projectId,
        task.id,
        { status: nextStatus },
      );

      await loadTasks();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to move task.",
      );
    }
  };

  const filteredColumns = useMemo(() => {
    return columns.map((column) => ({
      ...column,
      tasks: column.tasks.filter((task) => {
        const matchesSearch =
          task.title.toLowerCase().includes(search.toLowerCase()) ||
          String(task.id).includes(search);

        const matchesPriority =
          priorityFilter === "All" ||
          priorityLabel[task.priority] === priorityFilter;

        return matchesSearch && matchesPriority;
      }),
    }));
  }, [columns, search, priorityFilter]);

  const activeTasksCount = columns.reduce(
    (total, column) =>
      total + (column.id !== "done" ? column.tasks.length : 0),
    0,
  );

  return (
    <div className="relative space-y-7">
      {/* Header */}
      <div className="flex flex-col gap-5 xl:flex-row xl:items-end xl:justify-between">
        <div>
          <p className="text-sm text-gray-500">
            Workspace
          </p>

          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
            Tasks
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Plan, prioritize and track development work across your projects.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            className="flex h-10 items-center gap-2 rounded-lg border border-white/10 bg-[#0a0d14] px-3 text-sm text-gray-400 outline-none transition focus:border-white/20"
            value={priorityFilter}
            onChange={(event) => setPriorityFilter(event.target.value)}
          >
            <option value="All">All Priorities</option>
            <option value="Urgent">Urgent Priority</option>
            <option value="High">High Priority</option>
            <option value="Medium">Medium Priority</option>
            <option value="Low">Low Priority</option>
          </select>

          <button
            type="button"
            onClick={() => handleOpenModal()}
            disabled={projects.length === 0 || loading}
            className="flex h-10 items-center gap-2 rounded-lg bg-white px-4 text-sm font-medium text-black transition hover:bg-gray-200 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Plus size={16} strokeWidth={1.8} />
            New Task
          </button>
        </div>
      </div>

      {/* Toolbar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full max-w-sm">
          <Search
            size={16}
            strokeWidth={1.7}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-600"
          />

          <input
            type="text"
            placeholder="Search tasks..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="h-10 w-full rounded-lg border border-white/10 bg-white/[0.03] pl-10 pr-4 text-sm text-white outline-none placeholder:text-gray-600 transition focus:border-white/20 focus:bg-white/[0.05]"
          />
        </div>

        <div className="text-xs text-gray-600">
          {activeTasksCount} active tasks
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-center justify-between gap-3 rounded-lg border border-red-500/20 bg-red-500/5 px-4 py-3 text-sm text-red-400">
          <span>{error}</span>

          <button
            type="button"
            onClick={() => setError("")}
            className="shrink-0 text-red-400 hover:text-white"
            aria-label="Dismiss error"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* Loading */}
      {(loading || workspaceLoading) && (
        <div className="flex min-h-48 items-center justify-center gap-3 text-sm text-gray-500">
          <Loader2 size={18} className="animate-spin" />
          Loading workspace tasks...
        </div>
      )}

      {/* No workspace */}
      {!loading && !workspaceLoading && !activeWorkspaceId && (
        <div className="rounded-xl border border-white/10 bg-white/[0.02] p-8 text-center">
          <p className="text-sm text-gray-400">
            Select or create a workspace to manage tasks.
          </p>
        </div>
      )}

      {/* No projects */}
      {!loading &&
        !workspaceLoading &&
        activeWorkspaceId &&
        projects.length === 0 && (
          <div className="rounded-xl border border-white/10 bg-white/[0.02] p-8 text-center">
            <p className="text-sm text-gray-400">
              No projects found in this workspace. Create a project first.
            </p>
          </div>
        )}

      {/* Kanban */}
      {!loading &&
        !workspaceLoading &&
        projects.length > 0 && (
          <div className="overflow-x-auto pb-4">
            <div className="grid min-w-[1250px] grid-cols-5 gap-4">
              {filteredColumns.map((column) => (
                <div
                  key={column.id}
                  className="min-h-[560px] rounded-2xl border border-white/10 bg-white/[0.015] p-3"
                >
                  <div className="flex items-center justify-between px-2 py-2">
                    <div className="flex items-center gap-2">
                      <div className="h-2 w-2 rounded-full bg-white/30" />

                      <h2 className="text-sm font-medium text-gray-300">
                        {column.title}
                      </h2>

                      <span className="text-xs text-gray-600">
                        {column.tasks.length}
                      </span>
                    </div>

                    {column.status && (
                      <button
                        type="button"
                        onClick={() => handleOpenModal(undefined, column.status!)}
                        aria-label={`Add task to ${column.title}`}
                        className="rounded-md p-1 text-gray-600 transition hover:bg-white/[0.05] hover:text-white"
                      >
                        <Plus size={15} strokeWidth={1.7} />
                      </button>
                    )}
                  </div>

                  <div className="mt-2 space-y-3">
                    {column.tasks.map((task) => (
                      <TaskCard
                        key={task.id}
                        task={task}
                        onEdit={handleOpenModal}
                        onDelete={handleDelete}
                        onMove={handleMove}
                      />
                    ))}

                    {column.tasks.length === 0 && (
                      <div className="rounded-lg border border-dashed border-white/5 px-3 py-6 text-center text-xs text-gray-700">
                        No tasks
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl border border-white/10 bg-[#0a0d14] p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-white">
                {editingTask ? "Edit Task" : "New Task"}
              </h2>

              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="text-gray-500 hover:text-white"
                aria-label="Close task form"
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
                  className="w-full rounded-lg border border-white/10 bg-white/[0.03] p-2 text-sm text-white outline-none focus:border-white/20"
                  placeholder="Enter task title"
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
                  disabled={!!editingTask}
                  className="w-full rounded-lg border border-white/10 bg-[#0d111a] p-2 text-sm text-white outline-none focus:border-white/20 disabled:opacity-60"
                >
                  <option value="">Select Project</option>

                  {projects.map((project) => (
                    <option key={project.id} value={project.id}>
                      {project.name}
                    </option>
                  ))}
                </select>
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
                  maxLength={1000}
                  rows={3}
                  className="w-full resize-none rounded-lg border border-white/10 bg-white/[0.03] p-2 text-sm text-white outline-none focus:border-white/20"
                  placeholder="Describe the task..."
                />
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
                      priority: event.target.value as TaskPriority,
                    })
                  }
                  className="w-full rounded-lg border border-white/10 bg-[#0d111a] p-2 text-sm text-white outline-none focus:border-white/20"
                >
                  <option value="LOW">Low</option>
                  <option value="MEDIUM">Medium</option>
                  <option value="HIGH">High</option>
                  <option value="URGENT">Urgent</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs text-gray-400">
                  Status
                </label>

                <select
                  value={formData.status}
                  onChange={(event) =>
                    setFormData({
                      ...formData,
                      status: event.target.value as TaskStatus,
                    })
                  }
                  className="w-full rounded-lg border border-white/10 bg-[#0d111a] p-2 text-sm text-white outline-none focus:border-white/20"
                >
                  <option value="TODO">To Do</option>
                  <option value="IN_PROGRESS">In Progress</option>
                  <option value="IN_REVIEW">Review</option>
                  <option value="DONE">Done</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs text-gray-400">
                  Assignee User ID (optional)
                </label>

                <input
                  type="number"
                  min="1"
                  value={formData.assigneeId}
                  onChange={(event) =>
                    setFormData({
                      ...formData,
                      assigneeId: event.target.value,
                    })
                  }
                  className="w-full rounded-lg border border-white/10 bg-white/[0.03] p-2 text-sm text-white outline-none focus:border-white/20"
                  placeholder="Enter workspace member's user ID"
                />
              </div>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => void handleSave()}
                  disabled={saving}
                  className="flex w-full items-center justify-center gap-2 rounded-lg bg-white py-2 text-sm font-medium text-black transition hover:bg-gray-200 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving && (
                    <Loader2 size={15} className="animate-spin" />
                  )}

                  {saving
                    ? "Saving..."
                    : editingTask
                      ? "Update Task"
                      : "Create Task"}
                </button>
              </div>

              {/* Task Discussion */}
              {editingTask && (
                <div className="border-t border-white/10 pt-2">
                  <CommentSection
                    type="task"
                    entityId={editingTask.id}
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

export default Tasks;
