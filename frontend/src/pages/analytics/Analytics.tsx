
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import {
  Activity,
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Circle,
  Clock3,
  FolderKanban,
  RefreshCw,
  TrendingUp,
} from "lucide-react";

import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import {
  getMyWorkspaces,
  getWorkspaceProjects,
  getProjectTasks,
  getWorkspaceIssues,
  type Project,
  type Task,
  type Issue,
} from "../../services/api";

type TimeRange = "7" | "30" | "90";

interface AnalyticsData {
  projects: Project[];
  tasks: Task[];
  issues: Issue[];
}

interface TrendPoint {
  label: string;
  completed: number;
  created: number;
}

const STATUS_COLORS: Record<string, string> = {
  TODO: "#64748b",
  IN_PROGRESS: "#3b82f6",
  IN_REVIEW: "#a78bfa",
  DONE: "#10b981",
};

function getRangeStart(range: TimeRange): Date {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  date.setDate(date.getDate() - Number(range) + 1);
  return date;
}

function getTrendData(
  tasks: Task[],
  range: TimeRange,
): TrendPoint[] {
  const now = new Date();
  const start = getRangeStart(range);

  const bucketCount =
    range === "7" ? 7 : range === "30" ? 4 : 3;

  const points: TrendPoint[] = [];

  for (let index = 0; index < bucketCount; index += 1) {
    let bucketStart: Date;
    let bucketEnd: Date;
    let label: string;

    if (range === "7") {
      bucketStart = new Date(start);
      bucketStart.setDate(start.getDate() + index);

      bucketEnd = new Date(bucketStart);
      bucketEnd.setDate(bucketEnd.getDate() + 1);

      label = bucketStart.toLocaleDateString("en-US", {
        weekday: "short",
      });
    } else if (range === "30") {
      bucketStart = new Date(start);
      bucketStart.setDate(start.getDate() + index * 7);

      bucketEnd = new Date(bucketStart);
      bucketEnd.setDate(bucketEnd.getDate() + 7);

      label = `Week ${index + 1}`;
    } else {
      bucketStart = new Date(start);
      bucketStart.setMonth(start.getMonth() + index);

      bucketEnd = new Date(bucketStart);
      bucketEnd.setMonth(bucketEnd.getMonth() + 1);

      label = bucketStart.toLocaleDateString("en-US", {
        month: "short",
      });
    }

    if (bucketEnd > now) {
      bucketEnd = now;
    }

    const created = tasks.filter((task) => {
      const date = new Date(task.createdAt);

      return date >= bucketStart && date < bucketEnd;
    }).length;

    const completed = tasks.filter((task) => {
      const date = new Date(task.updatedAt);

      return (
        task.status === "DONE" &&
        date >= bucketStart &&
        date < bucketEnd
      );
    }).length;

    points.push({
      label,
      created,
      completed,
    });
  }

  return points;
}

function Analytics() {
  const [timeRange, setTimeRange] = useState<TimeRange>("30");

  const [analytics, setAnalytics] = useState<AnalyticsData>({
    projects: [],
    tasks: [],
    issues: [],
  });

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const loadAnalytics = useCallback(async () => {
    try {
      const workspaceResult = await getMyWorkspaces();

      setError("");

      const workspaces = workspaceResult.data ?? [];
      const workspace = workspaces[0];

      if (!workspace) {
        setAnalytics({
          projects: [],
          tasks: [],
          issues: [],
        });
        return;
      }

      const [projectResult, issueResult] = await Promise.all([
        getWorkspaceProjects(workspace.id),
        getWorkspaceIssues(workspace.id),
      ]);

      const projects = projectResult.data ?? [];
      const issues = issueResult.issues ?? [];

      const taskResults = await Promise.all(
        projects.map((project) =>
          getProjectTasks(workspace.id, project.id),
        ),
      );

      const tasks = taskResults.flatMap(
        (result) => result.data ?? [],
      );

      setAnalytics({
        projects,
        tasks,
        issues,
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load workspace analytics.",
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    const timer = window.setTimeout(() => {
      if (!cancelled) {
        void loadAnalytics();
      }
    }, 0);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [loadAnalytics]);

  const metrics = useMemo(() => {
    const totalTasks = analytics.tasks.length;

    const completedTasks = analytics.tasks.filter(
      (task) => task.status === "DONE",
    ).length;

    const inProgressTasks = analytics.tasks.filter(
      (task) => task.status === "IN_PROGRESS",
    ).length;

    const reviewTasks = analytics.tasks.filter(
      (task) => task.status === "IN_REVIEW",
    ).length;

    const todoTasks = analytics.tasks.filter(
      (task) => task.status === "TODO",
    ).length;

    const completionRate =
      totalTasks > 0
        ? Math.round((completedTasks / totalTasks) * 100)
        : 0;

    const openIssues = analytics.issues.filter(
      (issue) => issue.status !== "RESOLVED",
    ).length;

    const resolvedIssues = analytics.issues.filter(
      (issue) => issue.status === "RESOLVED",
    ).length;

    const periodStart = getRangeStart(timeRange);

    const periodTasks = analytics.tasks.filter(
      (task) => new Date(task.createdAt) >= periodStart,
    );

    const periodCompleted = analytics.tasks.filter(
      (task) =>
        task.status === "DONE" &&
        new Date(task.updatedAt) >= periodStart,
    );

    const periodIssuesResolved = analytics.issues.filter(
      (issue) =>
        issue.status === "RESOLVED" &&
        new Date(issue.updatedAt) >= periodStart,
    );

    const projectCompletion = analytics.projects.map(
      (project) => {
        const projectTasks = analytics.tasks.filter(
          (task) => task.projectId === project.id,
        );

        const completed = projectTasks.filter(
          (task) => task.status === "DONE",
        ).length;

        return {
          ...project,
          totalTasks: projectTasks.length,
          completedTasks: completed,
          progress:
            projectTasks.length > 0
              ? Math.round(
                  (completed / projectTasks.length) * 100,
                )
              : 0,
        };
      },
    );

    const statusData = [
      {
        name: "To Do",
        value: todoTasks,
        color: STATUS_COLORS.TODO,
      },
      {
        name: "In Progress",
        value: inProgressTasks,
        color: STATUS_COLORS.IN_PROGRESS,
      },
      {
        name: "In Review",
        value: reviewTasks,
        color: STATUS_COLORS.IN_REVIEW,
      },
      {
        name: "Completed",
        value: completedTasks,
        color: STATUS_COLORS.DONE,
      },
    ];

    return {
      totalTasks,
      completedTasks,
      inProgressTasks,
      reviewTasks,
      todoTasks,
      completionRate,
      openIssues,
      resolvedIssues,
      periodTasks: periodTasks.length,
      periodCompleted: periodCompleted.length,
      periodIssuesResolved: periodIssuesResolved.length,
      projectCompletion,
      statusData,
      trendData: getTrendData(analytics.tasks, timeRange),
    };
  }, [analytics, timeRange]);

  const projectCount = analytics.projects.length;
  const totalTasks = metrics.totalTasks;
  const completedTasks = metrics.completedTasks;

  const activeProjects = analytics.projects.filter(
    (project) => project.status === "IN_PROGRESS",
  ).length;

  const projectHealth =
    totalTasks === 0
      ? 0
      : Math.round(
          metrics.completionRate * 0.7 +
            (metrics.openIssues === 0
              ? 30
              : Math.max(
                  0,
                  30 - metrics.openIssues * 3,
                )),
        );

  const refresh = async () => {
    setIsLoading(true);
    await loadAnalytics();
  };

  if (isLoading) {
    return (
      <div className="flex min-h-[420px] items-center justify-center">
        <div className="text-center">
          <RefreshCw
            size={25}
            className="mx-auto animate-spin text-gray-500"
          />

          <p className="mt-4 text-sm text-gray-500">
            Loading workspace analytics...
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-red-500/20 bg-red-500/[0.04] p-6">
        <div className="flex items-center gap-3">
          <AlertCircle className="text-red-400" size={20} />

          <div>
            <h2 className="text-sm font-medium text-white">
              Analytics could not be loaded
            </h2>

            <p className="mt-1 text-xs text-gray-500">
              {error}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={refresh}
          className="mt-5 flex items-center gap-2 rounded-lg border border-white/10 px-4 py-2 text-xs text-gray-300 transition hover:bg-white/5"
        >
          <RefreshCw size={13} />
          Try again
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-7">
      {/* Header */}
      <div className="flex flex-col gap-5 xl:flex-row xl:items-end xl:justify-between">
        <div>
          <p className="text-sm text-gray-500">
            Workspace Intelligence
          </p>

          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
            Analytics
          </h1>

          <p className="mt-2 max-w-2xl text-sm leading-6 text-gray-500">
            Understand project progress, task completion and issue
            health using your actual workspace data.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={timeRange}
            onChange={(event) =>
              setTimeRange(event.target.value as TimeRange)
            }
            className="h-10 rounded-lg border border-white/10 bg-[#0a0d14] px-3 text-sm text-gray-400 outline-none focus:border-white/20"
          >
            <option value="7">Last 7 days</option>
            <option value="30">Last 30 days</option>
            <option value="90">Last 90 days</option>
          </select>

          <button
            type="button"
            onClick={refresh}
            className="flex h-10 items-center gap-2 rounded-lg border border-white/10 bg-white/[0.03] px-3 text-sm text-gray-400 transition hover:text-white"
          >
            <RefreshCw size={14} />
            Refresh
          </button>
        </div>
      </div>

      {/* Metrics */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          title="Total Projects"
          value={String(projectCount)}
          subtitle="Workspace projects"
          icon={<FolderKanban size={17} />}
        />

        <MetricCard
          title="Total Tasks"
          value={String(totalTasks)}
          subtitle={`${metrics.periodTasks} created in selected period`}
          icon={<Activity size={17} />}
        />

        <MetricCard
          title="Task Completion"
          value={`${metrics.completionRate}%`}
          subtitle={`${completedTasks} of ${totalTasks} completed`}
          icon={<CheckCircle2 size={17} />}
        />

        <MetricCard
          title="Open Issues"
          value={String(metrics.openIssues)}
          subtitle={`${metrics.periodIssuesResolved} resolved in selected period`}
          icon={<AlertTriangle size={17} />}
        />
      </div>

      {/* Main charts */}
      <div className="grid gap-4 xl:grid-cols-3">
        {/* Task activity */}
        <div className="rounded-2xl border border-white/10 bg-[#0a0d14] p-6 xl:col-span-2">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-sm font-medium text-white">
                Task Activity
              </h2>

              <p className="mt-1 text-xs text-gray-600">
                Tasks created and completed during the selected period
              </p>
            </div>

            <TrendingUp size={17} className="text-gray-500" />
          </div>

          <div className="mt-8 h-[280px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={metrics.trendData}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="rgba(255,255,255,0.06)"
                />

                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 10, fill: "#6b7280" }}
                  tickLine={false}
                  axisLine={false}
                />

                <YAxis
                  allowDecimals={false}
                  tick={{ fontSize: 10, fill: "#6b7280" }}
                  tickLine={false}
                  axisLine={false}
                  width={30}
                />

                <Tooltip
                  contentStyle={{
                    background: "#0d111a",
                    border: "1px solid rgba(255,255,255,0.1)",
                    borderRadius: "10px",
                    fontSize: "11px",
                    color: "#fff",
                  }}
                />

                <Area
                  type="monotone"
                  dataKey="created"
                  name="Created"
                  stroke="#3b82f6"
                  fill="#3b82f6"
                  fillOpacity={0.08}
                  strokeWidth={2}
                />

                <Area
                  type="monotone"
                  dataKey="completed"
                  name="Completed"
                  stroke="#10b981"
                  fill="#10b981"
                  fillOpacity={0.08}
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-4 flex gap-5">
            <LegendItem
              color="#3b82f6"
              label="Tasks Created"
            />

            <LegendItem
              color="#10b981"
              label="Tasks Completed"
            />
          </div>
        </div>

        {/* Workspace health */}
        <div className="rounded-2xl border border-white/10 bg-[#0a0d14] p-6">
          <h2 className="text-sm font-medium text-white">
            Workspace Health
          </h2>

          <p className="mt-1 text-xs text-gray-600">
            Calculated from task completion and open issues
          </p>

          <div className="mt-8 flex justify-center">
            <div className="relative flex h-44 w-44 items-center justify-center rounded-full border border-white/10">
              <div className="absolute inset-3 rounded-full border border-white/5" />

              <div className="text-center">
                <p className="text-5xl font-semibold tracking-tight text-white">
                  {projectHealth}
                </p>

                <p className="mt-1 text-[10px] uppercase tracking-[0.2em] text-gray-600">
                  Health Score
                </p>
              </div>
            </div>
          </div>

          <div className="mt-8 space-y-4">
            <HealthRow
              label="Task Completion"
              value={`${metrics.completionRate}%`}
              percentage={metrics.completionRate}
            />

            <HealthRow
              label="Resolved Issues"
              value={String(metrics.resolvedIssues)}
              percentage={
                analytics.issues.length > 0
                  ? Math.round(
                      (metrics.resolvedIssues /
                        analytics.issues.length) *
                        100,
                    )
                  : 0
              }
            />

            <HealthRow
              label="Active Projects"
              value={String(activeProjects)}
              percentage={
                projectCount > 0
                  ? Math.round(
                      (activeProjects / projectCount) * 100,
                    )
                  : 0
              }
            />
          </div>
        </div>
      </div>

      {/* Distribution and project performance */}
      <div className="grid gap-4 xl:grid-cols-2">
        {/* Task distribution */}
        <div className="rounded-2xl border border-white/10 bg-[#0a0d14] p-6">
          <h2 className="text-sm font-medium text-white">
            Task Status Distribution
          </h2>

          <p className="mt-1 text-xs text-gray-600">
            Current status of all workspace tasks
          </p>

          {totalTasks === 0 ? (
            <EmptyState message="No tasks available to analyze yet." />
          ) : (
            <>
              <div className="mt-5 h-[220px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={metrics.statusData}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={58}
                      outerRadius={85}
                      paddingAngle={3}
                    >
                      {metrics.statusData.map((item) => (
                        <Cell
                          key={item.name}
                          fill={item.color}
                        />
                      ))}
                    </Pie>

                    <Tooltip
                      contentStyle={{
                        background: "#0d111a",
                        border: "1px solid rgba(255,255,255,0.1)",
                        borderRadius: "10px",
                        fontSize: "11px",
                        color: "#fff",
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="grid grid-cols-2 gap-4">
                {metrics.statusData.map((item) => (
                  <div
                    key={item.name}
                    className="flex items-center gap-2"
                  >
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: item.color }}
                    />

                    <span className="text-xs text-gray-500">
                      {item.name}
                    </span>

                    <span className="ml-auto text-xs font-medium text-white">
                      {item.value}
                    </span>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>

        {/* Project performance */}
        <div className="rounded-2xl border border-white/10 bg-[#0a0d14] p-6">
          <h2 className="text-sm font-medium text-white">
            Project Performance
          </h2>

          <p className="mt-1 text-xs text-gray-600">
            Actual task completion by project
          </p>

          {metrics.projectCompletion.length === 0 ? (
            <EmptyState message="No projects available yet." />
          ) : (
            <div className="mt-7 space-y-6">
              {metrics.projectCompletion.map((project) => (
                <div key={project.id}>
                  <div className="flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm text-gray-300">
                        {project.name}
                      </p>

                      <p className="mt-1 text-[10px] text-gray-600">
                        {project.completedTasks} of{" "}
                        {project.totalTasks} tasks completed
                      </p>
                    </div>

                    <span className="shrink-0 text-sm font-medium text-white">
                      {project.progress}%
                    </span>
                  </div>

                  <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/5">
                    <div
                      className="h-full rounded-full bg-white transition-all duration-700"
                      style={{
                        width: `${project.progress}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Issue overview */}
      <div className="grid gap-4 sm:grid-cols-3">
        <IssueMetric
          label="Total Issues"
          value={analytics.issues.length}
          icon={<Circle size={15} />}
        />

        <IssueMetric
          label="Open Issues"
          value={metrics.openIssues}
          icon={<AlertCircle size={15} />}
        />

        <IssueMetric
          label="Resolved Issues"
          value={metrics.resolvedIssues}
          icon={<CheckCircle2 size={15} />}
        />
      </div>

      {/* Workspace progress */}
      <div className="rounded-2xl border border-white/10 bg-[#0a0d14] p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-sm font-medium text-white">
              Workspace Task Progress
            </h2>

            <p className="mt-1 text-xs text-gray-600">
              Overall completion across all projects
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs text-gray-500">
            <Clock3 size={14} />
            Live database metrics
          </div>
        </div>

        <div className="mt-8">
          <div className="flex items-end justify-between">
            <div>
              <p className="text-3xl font-semibold text-white">
                {metrics.completionRate}%
              </p>

              <p className="mt-1 text-xs text-gray-600">
                {completedTasks} of {totalTasks} tasks completed
              </p>
            </div>

            <div className="text-right text-xs text-gray-500">
              {totalTasks - completedTasks} remaining
            </div>
          </div>

          <div className="mt-5 h-2 overflow-hidden rounded-full bg-white/5">
            <div
              className="h-full rounded-full bg-emerald-500 transition-all duration-700"
              style={{
                width: `${metrics.completionRate}%`,
              }}
            />
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            <ReleaseMetric
              label="Completed"
              value={String(metrics.completedTasks)}
            />

            <ReleaseMetric
              label="In Progress"
              value={String(metrics.inProgressTasks)}
            />

            <ReleaseMetric
              label="Remaining"
              value={String(
                metrics.todoTasks + metrics.reviewTasks,
              )}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

function MetricCard({
  title,
  value,
  subtitle,
  icon,
}: {
  title: string;
  value: string;
  subtitle: string;
  icon: ReactNode;
}) {
  return (
    <div className="group rounded-2xl border border-white/10 bg-[#0a0d14] p-5 transition duration-300 hover:border-white/15 hover:bg-white/[0.02]">
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-500">{title}</p>

        <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-white/[0.03] text-gray-500 transition group-hover:text-white">
          {icon}
        </div>
      </div>

      <p className="mt-5 text-3xl font-semibold tracking-tight text-white">
        {value}
      </p>

      <p className="mt-3 text-[10px] text-gray-600">
        {subtitle}
      </p>
    </div>
  );
}

function HealthRow({
  label,
  value,
  percentage,
}: {
  label: string;
  value: string;
  percentage: number;
}) {
  const safePercentage = Math.min(
    100,
    Math.max(0, percentage),
  );

  return (
    <div>
      <div className="flex items-center justify-between">
        <span className="text-xs text-gray-600">
          {label}
        </span>

        <span className="text-xs font-medium text-gray-300">
          {value}
        </span>
      </div>

      <div className="mt-2 h-1 overflow-hidden rounded-full bg-white/5">
        <div
          className="h-full rounded-full bg-white"
          style={{
            width: `${safePercentage}%`,
          }}
        />
      </div>
    </div>
  );
}

function LegendItem({
  color,
  label,
}: {
  color: string;
  label: string;
}) {
  return (
    <div className="flex items-center gap-2 text-[10px] text-gray-500">
      <span
        className="h-2 w-2 rounded-full"
        style={{ backgroundColor: color }}
      />

      {label}
    </div>
  );
}

function EmptyState({
  message,
}: {
  message: string;
}) {
  return (
    <div className="flex h-[220px] items-center justify-center">
      <p className="max-w-[240px] text-center text-xs text-gray-600">
        {message}
      </p>
    </div>
  );
}

function IssueMetric({
  label,
  value,
  icon,
}: {
  label: string;
  value: number;
  icon: ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-white/10 bg-[#0a0d14] p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-500">{label}</p>

        <span className="text-gray-500">{icon}</span>
      </div>

      <p className="mt-4 text-2xl font-semibold text-white">
        {value}
      </p>
    </div>
  );
}

function ReleaseMetric({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-xl border border-white/5 bg-white/[0.02] p-4">
      <p className="text-[10px] text-gray-600">
        {label}
      </p>

      <p className="mt-2 text-lg font-medium text-white">
        {value}
      </p>
    </div>
  );
}

export default Analytics;
