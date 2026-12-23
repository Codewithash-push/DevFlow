import { useMemo, useState } from "react";
import {
  CheckCircle2,
  Filter,
  GitCommitHorizontal,
  MessageSquare,
  Plus,
  Search,
  UserPlus,
  X,
} from "lucide-react";

type ActivityType =
  | "Task"
  | "Issue"
  | "GitHub"
  | "Comment"
  | "Member";

interface ActivityItem {
  id: string;
  type: ActivityType;
  title: string;
  description: string;
  user: string;
  initials: string;
  time: string;
  details: string;
}

const initialActivities: ActivityItem[] = [
  {
    id: "activity-1",
    type: "Task",
    title: "Completed task",
    description: "Implement authentication flow",
    user: "Ashish Ranjan",
    initials: "AR",
    time: "18 min ago",
    details:
      "The authentication flow task was marked as completed after the implementation was reviewed.",
  },
  {
    id: "activity-2",
    type: "GitHub",
    title: "Pushed new commit",
    description: "Add authentication API",
    user: "Ashish Ranjan",
    initials: "AR",
    time: "24 min ago",
    details:
      "A new commit containing the authentication API changes was pushed to the main branch.",
  },
  {
    id: "activity-3",
    type: "Issue",
    title: "Updated issue",
    description: "Login validation error",
    user: "Rahul Kumar",
    initials: "RK",
    time: "42 min ago",
    details:
      "The issue status was updated while investigating the login validation flow.",
  },
  {
    id: "activity-4",
    type: "Comment",
    title: "Added comment",
    description: "Looks good, ready for review.",
    user: "Priya Sharma",
    initials: "PS",
    time: "1 hr ago",
    details:
      "A review comment was added to the authentication implementation.",
  },
  {
    id: "activity-5",
    type: "GitHub",
    title: "Opened pull request",
    description: "Add JWT authentication",
    user: "Ashish Ranjan",
    initials: "AR",
    time: "2 hrs ago",
    details:
      "Pull request #128 was opened for the JWT authentication feature.",
  },
  {
    id: "activity-6",
    type: "Member",
    title: "Added team member",
    description: "Aman Verma joined the project",
    user: "Ashish Ranjan",
    initials: "AR",
    time: "3 hrs ago",
    details:
      "Aman Verma was added to the project as a Full Stack Developer.",
  },
  {
    id: "activity-7",
    type: "Task",
    title: "Created task",
    description: "Design project analytics",
    user: "Priya Sharma",
    initials: "PS",
    time: "4 hrs ago",
    details:
      "A new task was created for designing the project analytics experience.",
  },
  {
    id: "activity-8",
    type: "Issue",
    title: "Resolved issue",
    description: "Dashboard loading state",
    user: "Rahul Kumar",
    initials: "RK",
    time: "5 hrs ago",
    details:
      "The dashboard loading-state issue was resolved and marked as complete.",
  },
];

const activityTypes: ActivityType[] = [
  "Task",
  "Issue",
  "GitHub",
  "Comment",
  "Member",
];

function getActivityIcon(type: ActivityType) {
  switch (type) {
    case "Task":
      return <CheckCircle2 size={15} strokeWidth={1.7} />;

    case "Issue":
      return <Filter size={15} strokeWidth={1.7} />;

    case "GitHub":
      return <GitCommitHorizontal size={15} strokeWidth={1.7} />;

    case "Comment":
      return <MessageSquare size={15} strokeWidth={1.7} />;

    case "Member":
      return <UserPlus size={15} strokeWidth={1.7} />;

    default:
      return <Plus size={15} strokeWidth={1.7} />;
  }
}

function ProjectActivity() {
  const [activities, setActivities] =
    useState<ActivityItem[]>(initialActivities);

  const [searchQuery, setSearchQuery] = useState("");

  const [typeFilter, setTypeFilter] = useState<
    ActivityType | "All"
  >("All");

  const [selectedActivity, setSelectedActivity] =
    useState<ActivityItem | null>(null);

  const filteredActivities = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return activities.filter((activity) => {
      const matchesSearch =
        query.length === 0 ||
        activity.title.toLowerCase().includes(query) ||
        activity.description.toLowerCase().includes(query) ||
        activity.user.toLowerCase().includes(query);

      const matchesType =
        typeFilter === "All" || activity.type === typeFilter;

      return matchesSearch && matchesType;
    });
  }, [activities, searchQuery, typeFilter]);

  const hasActiveFilters =
    searchQuery.trim().length > 0 || typeFilter !== "All";

  function clearFilters() {
    setSearchQuery("");
    setTypeFilter("All");
  }

  function addActivity() {
    const newActivity: ActivityItem = {
      id: `activity-${Date.now()}`,
      type: "Task",
      title: "Created task",
      description: "New task added to the project",
      user: "Ashish Ranjan",
      initials: "AR",
      time: "Just now",
      details:
        "A new task activity was created from the project activity panel.",
    };

    setActivities((current) => [newActivity, ...current]);
  }

  return (
    <>
      <section className="rounded-xl border border-white/10 bg-white/[0.025]">
        {/* Header */}
        <div className="border-b border-white/[0.06] px-5 py-4">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="text-sm font-medium text-white">
                Project Activity
              </h2>

              <p className="mt-1 text-xs text-gray-700">
                Recent activity across your project.
              </p>
            </div>

            <button
              type="button"
              onClick={addActivity}
              className="flex w-fit items-center gap-2 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-2 text-[10px] text-gray-400 transition hover:bg-white/[0.08] hover:text-white"
            >
              <Plus size={13} />
              Add Activity
            </button>
          </div>

          {/* Filters */}
          <div className="mt-5 flex flex-col gap-3 lg:flex-row">
            <div className="relative min-w-0 flex-1">
              <Search
                size={14}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-700"
              />

              <input
                value={searchQuery}
                onChange={(event) =>
                  setSearchQuery(event.target.value)
                }
                placeholder="Search activity..."
                className="h-9 w-full rounded-lg border border-white/10 bg-white/[0.02] pl-9 pr-3 text-xs text-white outline-none placeholder:text-gray-700 focus:border-white/20"
              />
            </div>

            <select
              value={typeFilter}
              onChange={(event) =>
                setTypeFilter(
                  event.target.value as ActivityType | "All",
                )
              }
              className="h-9 rounded-lg border border-white/10 bg-[#0b0e15] px-3 text-xs text-gray-400 outline-none focus:border-white/20"
            >
              <option value="All">All activity</option>

              {activityTypes.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="flex h-9 items-center justify-center gap-2 rounded-lg border border-white/10 px-3 text-[10px] text-gray-500 transition hover:bg-white/[0.04] hover:text-white"
              >
                <X size={12} />
                Clear
              </button>
            )}
          </div>

          {/* Filter chips */}
          {hasActiveFilters && (
            <div className="mt-3 flex flex-wrap items-center gap-2">
              {searchQuery.trim() && (
                <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[9px] text-gray-500">
                  Search: {searchQuery}
                </span>
              )}

              {typeFilter !== "All" && (
                <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[9px] text-gray-500">
                  Type: {typeFilter}
                </span>
              )}
            </div>
          )}
        </div>

        {/* Result count */}
        <div className="flex items-center justify-between border-b border-white/[0.06] px-5 py-3">
          <span className="text-[10px] text-gray-700">
            {filteredActivities.length}{" "}
            {filteredActivities.length === 1
              ? "activity"
              : "activities"}
          </span>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="text-[10px] text-gray-600 transition hover:text-white"
            >
              Reset filters
            </button>
          )}
        </div>

        {/* Timeline */}
        <div className="divide-y divide-white/[0.06]">
          {filteredActivities.length > 0 ? (
            filteredActivities.map((activity) => (
              <button
                key={activity.id}
                type="button"
                onClick={() => setSelectedActivity(activity)}
                className="group flex w-full gap-4 px-5 py-4 text-left transition hover:bg-white/[0.02]"
              >
                {/* Timeline Icon */}
                <div className="relative shrink-0">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/[0.035] text-gray-500 transition group-hover:border-white/20 group-hover:text-gray-300">
                    {getActivityIcon(activity.type)}
                  </div>

                  <div className="absolute bottom-[-20px] left-1/2 h-5 w-px -translate-x-1/2 bg-white/[0.06] last:hidden" />
                </div>

                {/* Content */}
                <div className="min-w-0 flex-1">
                  <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex min-w-0 items-center gap-2">
                      <span className="truncate text-xs font-medium text-gray-300">
                        {activity.title}
                      </span>

                      <span className="shrink-0 rounded-full border border-white/[0.08] bg-white/[0.025] px-2 py-0.5 text-[8px] text-gray-600">
                        {activity.type}
                      </span>
                    </div>

                    <span className="shrink-0 text-[9px] text-gray-700">
                      {activity.time}
                    </span>
                  </div>

                  <p className="mt-1 truncate text-[11px] text-gray-600">
                    {activity.description}
                  </p>

                  <div className="mt-2 flex items-center gap-2">
                    <div className="flex h-5 w-5 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-[7px] text-gray-500">
                      {activity.initials}
                    </div>

                    <span className="text-[9px] text-gray-700">
                      {activity.user}
                    </span>
                  </div>
                </div>
              </button>
            ))
          ) : (
            <div className="px-5 py-14 text-center">
              <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/[0.03]">
                <Search size={15} className="text-gray-600" />
              </div>

              <p className="mt-4 text-xs text-gray-500">
                No activity found
              </p>

              <p className="mt-1 text-[10px] text-gray-700">
                Try changing your search or activity filter.
              </p>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="mt-4 text-[10px] text-gray-500 transition hover:text-white"
                >
                  Clear filters
                </button>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="border-t border-white/[0.06] px-5 py-3">
          <span className="text-[10px] text-gray-700">
            Showing {filteredActivities.length} of{" "}
            {activities.length} activities
          </span>
        </div>
      </section>

      {/* Activity Details Modal */}
      {selectedActivity && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          onClick={() => setSelectedActivity(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-white/10 bg-[#0b0e15] shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between border-b border-white/[0.06] px-5 py-4">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-gray-400">
                  {getActivityIcon(selectedActivity.type)}
                </div>

                <div>
                  <p className="text-sm font-medium text-white">
                    {selectedActivity.title}
                  </p>

                  <p className="mt-1 text-[10px] text-gray-700">
                    {selectedActivity.time}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedActivity(null)}
                className="flex h-7 w-7 items-center justify-center rounded-md text-gray-600 transition hover:bg-white/[0.05] hover:text-white"
              >
                <X size={15} />
              </button>
            </div>

            <div className="space-y-5 p-5">
              <div>
                <p className="text-[10px] uppercase tracking-[0.14em] text-gray-700">
                  Activity
                </p>

                <p className="mt-2 text-xs leading-5 text-gray-400">
                  {selectedActivity.details}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-lg border border-white/[0.06] bg-white/[0.02] p-3">
                  <p className="text-[9px] text-gray-700">Type</p>
                  <p className="mt-1 text-xs text-gray-400">
                    {selectedActivity.type}
                  </p>
                </div>

                <div className="rounded-lg border border-white/[0.06] bg-white/[0.02] p-3">
                  <p className="text-[9px] text-gray-700">User</p>
                  <p className="mt-1 truncate text-xs text-gray-400">
                    {selectedActivity.user}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedActivity(null)}
                className="w-full rounded-lg bg-white px-4 py-2.5 text-xs font-medium text-black transition hover:bg-gray-200"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default ProjectActivity;