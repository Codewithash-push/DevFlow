import { useMemo, useState } from "react";
import {
  Activity,
  ArrowDown,
  ArrowUp,
  BarChart3,
  CheckCircle2,
  Clock3,
  GitCommitHorizontal,
  GitPullRequest,
  Minus,
  TrendingUp,
} from "lucide-react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

type TimeRange = "7 Days" | "30 Days" | "90 Days";

interface AnalyticsDataset {
  tasksCompleted: number;
  completionChange: number;
  avgCompletion: string;
  completionChangePercent: number;
  commits: number;
  commitsChange: number;
  pullRequests: number;
  pullRequestsChange: number;
  healthScore: number;
  healthChange: number;
  completionRate: number;
  velocity: number;
  issueResolution: number;
  activity: {
    day: string;
    completed: number;
    created: number;
  }[];
}

const analyticsData: Record<TimeRange, AnalyticsDataset> = {
  "7 Days": {
    tasksCompleted: 82,
    completionChange: 14,
    avgCompletion: "2.4d",
    completionChangePercent: 8,
    commits: 248,
    commitsChange: 12,
    pullRequests: 32,
    pullRequestsChange: 6,
    healthScore: 86,
    healthChange: 4,
    completionRate: 82,
    velocity: 91,
    issueResolution: 78,
    activity: [
      { day: "Mon", completed: 8, created: 11 },
      { day: "Tue", completed: 13, created: 10 },
      { day: "Wed", completed: 10, created: 14 },
      { day: "Thu", completed: 16, created: 12 },
      { day: "Fri", completed: 12, created: 15 },
      { day: "Sat", completed: 9, created: 7 },
      { day: "Sun", completed: 14, created: 9 },
    ],
  },

  "30 Days": {
    tasksCompleted: 124,
    completionChange: 18,
    avgCompletion: "2.8d",
    completionChangePercent: 5,
    commits: 428,
    commitsChange: 16,
    pullRequests: 47,
    pullRequestsChange: 9,
    healthScore: 86,
    healthChange: 3,
    completionRate: 84,
    velocity: 88,
    issueResolution: 81,
    activity: [
      { day: "Week 1", completed: 42, created: 48 },
      { day: "Week 2", completed: 51, created: 44 },
      { day: "Week 3", completed: 47, created: 52 },
      { day: "Week 4", completed: 58, created: 49 },
    ],
  },

  "90 Days": {
    tasksCompleted: 382,
    completionChange: 26,
    avgCompletion: "3.1d",
    completionChangePercent: 11,
    commits: 1124,
    commitsChange: 24,
    pullRequests: 126,
    pullRequestsChange: 18,
    healthScore: 89,
    healthChange: 7,
    completionRate: 88,
    velocity: 93,
    issueResolution: 86,
    activity: [
      { day: "Jan", completed: 92, created: 101 },
      { day: "Feb", completed: 118, created: 109 },
      { day: "Mar", completed: 132, created: 121 },
      { day: "Apr", completed: 145, created: 128 },
      { day: "May", completed: 156, created: 143 },
      { day: "Jun", completed: 172, created: 151 },
    ],
  },
};

const teamPerformance = [
  {
    name: "Ashish Ranjan",
    role: "Frontend",
    completed: 92,
    tasks: 38,
    initials: "AR",
  },
  {
    name: "Rahul Kumar",
    role: "Backend",
    completed: 84,
    tasks: 31,
    initials: "RK",
  },
  {
    name: "Priya Sharma",
    role: "UI/UX",
    completed: 78,
    tasks: 27,
    initials: "PS",
  },
  {
    name: "Aman Verma",
    role: "Full Stack",
    completed: 71,
    tasks: 24,
    initials: "AV",
  },
];

function ChangeIndicator({
  value,
}: {
  value: number;
}) {
  if (value === 0) {
    return (
      <span className="inline-flex items-center gap-1 text-[10px] text-gray-600">
        <Minus size={11} />
        0%
      </span>
    );
  }

  const positive = value > 0;

  return (
    <span
      className={`inline-flex items-center gap-1 text-[10px] ${
        positive ? "text-emerald-400" : "text-red-400"
      }`}
    >
      {positive ? <ArrowUp size={11} /> : <ArrowDown size={11} />}
      {Math.abs(value)}%
    </span>
  );
}

function MetricCard({
  icon,
  label,
  value,
  change,
}: {
  icon: React.ReactNode;
  label: string;
  value: string | number;
  change: number;
}) {
  return (
    <div className="rounded-xl border border-white/10 bg-white/[0.025] p-5 transition hover:border-white/15 hover:bg-white/[0.035]">
      <div className="flex items-center justify-between">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-gray-500">
          {icon}
        </div>

        <ChangeIndicator value={change} />
      </div>

      <p className="mt-5 text-[11px] text-gray-600">{label}</p>

      <p className="mt-1 text-2xl font-semibold tracking-tight text-white">
        {value}
      </p>
    </div>
  );
}

function ProjectAnalytics() {
  const [timeRange, setTimeRange] = useState<TimeRange>("7 Days");

  const data = useMemo(() => {
    return analyticsData[timeRange];
  }, [timeRange]);

  const healthBreakdown = [
    {
      label: "Task Completion",
      value: data.completionRate,
    },
    {
      label: "Team Velocity",
      value: data.velocity,
    },
    {
      label: "Issue Resolution",
      value: data.issueResolution,
    },
  ];

  return (
    <section className="space-y-5">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <BarChart3 size={15} className="text-gray-500" />

            <h2 className="text-xs font-medium uppercase tracking-[0.18em] text-gray-500">
              Project Analytics
            </h2>
          </div>

          <p className="mt-2 text-xs text-gray-700">
            Track project activity, delivery and team performance.
          </p>
        </div>

        {/* Time Range */}
        <div className="flex w-fit items-center rounded-lg border border-white/10 bg-white/[0.025] p-1">
          {(["7 Days", "30 Days", "90 Days"] as TimeRange[]).map(
            (range) => (
              <button
                key={range}
                type="button"
                onClick={() => setTimeRange(range)}
                className={`rounded-md px-3 py-1.5 text-[10px] transition ${
                  timeRange === range
                    ? "bg-white/[0.08] text-white"
                    : "text-gray-600 hover:text-gray-300"
                }`}
              >
                {range}
              </button>
            ),
          )}
        </div>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          icon={<CheckCircle2 size={15} />}
          label="Tasks Completed"
          value={data.tasksCompleted}
          change={data.completionChange}
        />

        <MetricCard
          icon={<Clock3 size={15} />}
          label="Avg Completion"
          value={data.avgCompletion}
          change={data.completionChangePercent}
        />

        <MetricCard
          icon={<GitCommitHorizontal size={15} />}
          label="Commits"
          value={data.commits}
          change={data.commitsChange}
        />

        <MetricCard
          icon={<GitPullRequest size={15} />}
          label="Pull Requests"
          value={data.pullRequests}
          change={data.pullRequestsChange}
        />
      </div>

      {/* Activity + Health */}
      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.7fr)_minmax(320px,0.8fr)]">
        {/* Activity Chart */}
        <div className="rounded-xl border border-white/10 bg-white/[0.025]">
          <div className="flex items-center justify-between border-b border-white/[0.06] px-5 py-4">
            <div>
              <div className="flex items-center gap-2">
                <Activity size={14} className="text-gray-500" />

                <h3 className="text-xs font-medium text-gray-300">
                  Task Activity
                </h3>
              </div>

              <p className="mt-1 text-[10px] text-gray-700">
                Completed vs created tasks
              </p>
            </div>

            <div className="flex items-center gap-4 text-[10px] text-gray-600">
              <span className="flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-white" />
                Completed
              </span>

              <span className="flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-gray-600" />
                Created
              </span>
            </div>
          </div>

          <div className="h-[300px] px-2 pb-4 pt-5 sm:px-5">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={data.activity}
                margin={{
                  top: 10,
                  right: 8,
                  left: -20,
                  bottom: 0,
                }}
              >
                <CartesianGrid
                  stroke="rgba(255,255,255,0.05)"
                  vertical={false}
                />

                <XAxis
                  dataKey="day"
                  tick={{
                    fill: "#555",
                    fontSize: 10,
                  }}
                  axisLine={false}
                  tickLine={false}
                />

                <YAxis
                  tick={{
                    fill: "#555",
                    fontSize: 10,
                  }}
                  axisLine={false}
                  tickLine={false}
                />

                <Tooltip
                  contentStyle={{
                    background: "#0b0e15",
                    border: "1px solid rgba(255,255,255,0.1)",
                    borderRadius: "8px",
                    fontSize: "11px",
                    color: "#fff",
                  }}
                  labelStyle={{
                    color: "#888",
                    marginBottom: "4px",
                  }}
                />

                <Line
                  type="monotone"
                  dataKey="completed"
                  stroke="#ffffff"
                  strokeWidth={2}
                  dot={{
                    r: 3,
                    fill: "#ffffff",
                  }}
                  activeDot={{
                    r: 5,
                  }}
                />

                <Line
                  type="monotone"
                  dataKey="created"
                  stroke="#555"
                  strokeWidth={2}
                  strokeDasharray="4 4"
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Project Health */}
        <div className="rounded-xl border border-white/10 bg-white/[0.025]">
          <div className="border-b border-white/[0.06] px-5 py-4">
            <div className="flex items-center gap-2">
              <TrendingUp size={14} className="text-gray-500" />

              <h3 className="text-xs font-medium text-gray-300">
                Project Health
              </h3>
            </div>

            <p className="mt-1 text-[10px] text-gray-700">
              Overall project performance
            </p>
          </div>

          <div className="p-5">
            <div className="flex items-end justify-between">
              <div>
                <p className="text-4xl font-semibold tracking-tight text-white">
                  {data.healthScore}
                </p>

                <p className="mt-1 text-[10px] text-gray-600">
                  out of 100
                </p>
              </div>

              <div className="mb-1">
                <ChangeIndicator value={data.healthChange} />
              </div>
            </div>

            {/* Health Progress */}
            <div className="mt-6 h-2 overflow-hidden rounded-full bg-white/[0.06]">
              <div
                className="h-full rounded-full bg-white transition-all duration-500"
                style={{ width: `${data.healthScore}%` }}
              />
            </div>

            <div className="mt-6 space-y-5">
              {healthBreakdown.map((item) => (
                <div key={item.label}>
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-[10px] text-gray-600">
                      {item.label}
                    </span>

                    <span className="text-[10px] text-gray-400">
                      {item.value}%
                    </span>
                  </div>

                  <div className="h-1.5 overflow-hidden rounded-full bg-white/[0.05]">
                    <div
                      className="h-full rounded-full bg-white/60 transition-all duration-500"
                      style={{ width: `${item.value}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Team + Insights */}
      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.4fr)_minmax(320px,0.6fr)]">
        {/* Team Performance */}
        <div className="rounded-xl border border-white/10 bg-white/[0.025]">
          <div className="flex items-center justify-between border-b border-white/[0.06] px-5 py-4">
            <div>
              <h3 className="text-xs font-medium text-gray-300">
                Team Performance
              </h3>

              <p className="mt-1 text-[10px] text-gray-700">
                Task completion across the project team
              </p>
            </div>

            <span className="text-[10px] text-gray-700">
              {teamPerformance.length} members
            </span>
          </div>

          <div className="divide-y divide-white/[0.06]">
            {teamPerformance.map((member) => (
              <div
                key={member.name}
                className="flex flex-col gap-4 px-5 py-4 transition hover:bg-white/[0.02] sm:flex-row sm:items-center"
              >
                <div className="flex min-w-0 flex-1 items-center gap-3">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-[9px] font-medium text-gray-400">
                    {member.initials}
                  </div>

                  <div className="min-w-0">
                    <p className="truncate text-xs text-gray-300">
                      {member.name}
                    </p>

                    <p className="mt-1 text-[10px] text-gray-700">
                      {member.role} · {member.tasks} tasks
                    </p>
                  </div>
                </div>

                <div className="w-full sm:w-52">
                  <div className="mb-1.5 flex items-center justify-between">
                    <span className="text-[10px] text-gray-700">
                      Completion
                    </span>

                    <span className="text-[10px] text-gray-400">
                      {member.completed}%
                    </span>
                  </div>

                  <div className="h-1.5 overflow-hidden rounded-full bg-white/[0.05]">
                    <div
                      className="h-full rounded-full bg-white/60 transition-all duration-500"
                      style={{ width: `${member.completed}%` }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Insights */}
        <div className="rounded-xl border border-white/10 bg-white/[0.025]">
          <div className="border-b border-white/[0.06] px-5 py-4">
            <h3 className="text-xs font-medium text-gray-300">
              Project Insights
            </h3>

            <p className="mt-1 text-[10px] text-gray-700">
              Automated observations from project activity
            </p>
          </div>

          <div className="space-y-3 p-5">
            <div className="rounded-lg border border-white/[0.06] bg-white/[0.02] p-4">
              <div className="flex items-center gap-2">
                <TrendingUp size={13} className="text-gray-400" />

                <span className="text-[10px] font-medium text-gray-400">
                  Productivity
                </span>
              </div>

              <p className="mt-2 text-xs leading-5 text-gray-500">
                Task completion has increased compared with the previous
                period.
              </p>
            </div>

            <div className="rounded-lg border border-white/[0.06] bg-white/[0.02] p-4">
              <div className="flex items-center gap-2">
                <Clock3 size={13} className="text-gray-400" />

                <span className="text-[10px] font-medium text-gray-400">
                  Delivery
                </span>
              </div>

              <p className="mt-2 text-xs leading-5 text-gray-500">
                Average completion time is currently {data.avgCompletion}.
              </p>
            </div>

            <div className="rounded-lg border border-white/[0.06] bg-white/[0.02] p-4">
              <div className="flex items-center gap-2">
                <CheckCircle2 size={13} className="text-gray-400" />

                <span className="text-[10px] font-medium text-gray-400">
                  Project Status
                </span>
              </div>

              <p className="mt-2 text-xs leading-5 text-gray-500">
                Current health score is {data.healthScore}/100 with{" "}
                {data.issueResolution}% issue resolution.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default ProjectAnalytics;