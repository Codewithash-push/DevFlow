
import {
  CheckCircle2,
  CircleAlert,
} from "lucide-react";
import { useEffect, useState } from "react";

import { useWorkspace } from "../../../context/useWorkspace";

import {
  getWorkspaceProjects,
  getProjectTasks,
  getWorkspaceIssues,
  type Task,
  type Issue,
} from "../../../services/api";

interface Activity {
  id: string;
  user: string;
  action: string;
  target: string;
  time: string;
  timestamp: number;
  icon: "task" | "issue";
  avatar: string;
}

function formatTime(dateString: string): string {
  const date = new Date(dateString);

  if (Number.isNaN(date.getTime())) {
    return "Recently";
  }

  const minutes = Math.floor(
    (Date.now() - date.getTime()) / 60000,
  );

  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes} minutes ago`;

  const hours = Math.floor(minutes / 60);

  if (hours < 24) {
    return `${hours} ${hours === 1 ? "hour" : "hours"} ago`;
  }

  const days = Math.floor(hours / 24);

  if (days === 1) return "Yesterday";
  if (days < 7) return `${days} days ago`;

  return date.toLocaleDateString();
}

function ActivityIcon({ type }: { type: Activity["icon"] }) {
  const iconProps = {
    size: 15,
    strokeWidth: 1.7,
  };

  switch (type) {
    case "task":
      return <CheckCircle2 {...iconProps} />;

    case "issue":
      return <CircleAlert {...iconProps} />;

    default:
      return <CheckCircle2 {...iconProps} />;
  }
}

function createTaskActivity(task: Task): Activity {
  const createdAt = new Date(task.createdAt).getTime();
  const updatedAt = new Date(task.updatedAt).getTime();

  const wasUpdated =
    Number.isFinite(createdAt) &&
    Number.isFinite(updatedAt) &&
    updatedAt - createdAt > 1000;

  const timestamp = Number.isFinite(updatedAt)
    ? updatedAt
    : createdAt;

  const action = wasUpdated
    ? "updated task"
    : "created task";

  return {
    id: `task-${task.id}`,
    user: `User #${task.createdById}`,
    action,
    target: task.title,
    time: formatTime(task.updatedAt),
    timestamp: Number.isFinite(timestamp) ? timestamp : 0,
    icon: "task",
    avatar: `U${task.createdById}`,
  };
}

function createIssueActivity(issue: Issue): Activity {
  const createdAt = new Date(issue.createdAt).getTime();
  const updatedAt = new Date(issue.updatedAt).getTime();

  const wasUpdated =
    Number.isFinite(createdAt) &&
    Number.isFinite(updatedAt) &&
    updatedAt - createdAt > 1000;

  const timestamp = Number.isFinite(updatedAt)
    ? updatedAt
    : createdAt;

  const action = wasUpdated
    ? "updated issue"
    : "created issue";

  return {
    id: `issue-${issue.id}`,
    user: `User #${issue.createdById}`,
    action,
    target: issue.title,
    time: formatTime(issue.updatedAt),
    timestamp: Number.isFinite(timestamp) ? timestamp : 0,
    icon: "issue",
    avatar: `U${issue.createdById}`,
  };
}

function RecentActivity() {
  const { activeWorkspaceId, loading: workspaceLoading } = useWorkspace();

  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadActivities() {
      if (!activeWorkspaceId) {
        setActivities([]);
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

        const taskResponses = await Promise.all(
          projectResponse.data.map((project) =>
            getProjectTasks(activeWorkspaceId, project.id),
          ),
        );

        if (cancelled) return;

        const tasks = taskResponses.flatMap(
          (response) => response.data,
        );

        const taskActivities = tasks.map(createTaskActivity);

        const issueActivities = issueResponse.issues.map(
          createIssueActivity,
        );

        const combinedActivities = [
          ...taskActivities,
          ...issueActivities,
        ]
          .sort((a, b) => b.timestamp - a.timestamp)
          .slice(0, 10);

        setActivities(combinedActivities);
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Failed to load recent activity.",
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void loadActivities();

    return () => {
      cancelled = true;
    };
  }, [activeWorkspaceId, workspaceLoading]);

  return (
    <section className="rounded-2xl border border-white/10 bg-[#0a0d14]">

      {/* Header */}
      <div className="flex items-center justify-between border-b border-white/10 p-6">
        <div>
          <p className="text-sm font-medium text-white">
            Recent Activity
          </p>

          <p className="mt-1 text-xs text-gray-600">
            Latest updates from your workspace
          </p>
        </div>

        <span className="text-xs text-gray-500">
          {activities.length} activities
        </span>
      </div>

      {/* Activity List */}
      <div className="divide-y divide-white/5">

        {loading || workspaceLoading ? (
          <div className="px-6 py-12 text-center text-sm text-gray-500">
            Loading recent activity...
          </div>
        ) : error ? (
          <div className="px-6 py-12 text-center text-sm text-red-400">
            {error}
          </div>
        ) : !activeWorkspaceId ? (
          <div className="px-6 py-12 text-center text-sm text-gray-500">
            Select a workspace to view recent activity.
          </div>
        ) : activities.length === 0 ? (
          <div className="px-6 py-12 text-center text-sm text-gray-500">
            No recent activity found. Create a task or issue to get started.
          </div>
        ) : (
          activities.map((activity) => (
            <div
              key={activity.id}
              className="group flex items-start gap-4 p-5 transition hover:bg-white/[0.015]"
            >

              {/* Avatar */}
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/10 text-[10px] font-medium text-white">
                {activity.avatar}
              </div>

              {/* Content */}
              <div className="min-w-0 flex-1">

                <p className="text-sm leading-5 text-gray-400">
                  <span className="font-medium text-white">
                    {activity.user}
                  </span>{" "}
                  {activity.action}{" "}
                  <span className="font-medium text-gray-300">
                    {activity.target}
                  </span>
                </p>

                <div className="mt-2 flex items-center gap-2 text-xs text-gray-600">

                  <ActivityIcon type={activity.icon} />

                  <span>{activity.time}</span>

                </div>

              </div>

              {/* Arrow */}
              <span className="pt-1 text-gray-700 opacity-0 transition group-hover:opacity-100">
                →
              </span>

            </div>
          ))
        )}

      </div>
    </section>
  );
}

export default RecentActivity;
