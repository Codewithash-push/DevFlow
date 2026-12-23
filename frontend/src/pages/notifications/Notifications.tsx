
import { useEffect, useMemo, useState } from "react";
import {
  CheckCircle2,
  CircleAlert,
  GitPullRequest,
  MessageSquare,
  Sparkles,
  UserPlus,
  CheckCheck,
  Bell,
  Loader2,
  Check,
} from "lucide-react";

import {
  getNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
} from "../../services/api";

import type { Notification as ApiNotification } from "../../services/api";

type FilterType = "all" | "unread" | "task" | "github" | "issue" | "ai";

function NotificationIcon({ type }: { type: string }) {
  const iconClass = "text-gray-400";

  switch (type.toLowerCase()) {
    case "task":
      return <CheckCircle2 size={18} strokeWidth={1.7} className={iconClass} />;
    case "issue":
      return <CircleAlert size={18} strokeWidth={1.7} className={iconClass} />;
    case "github":
      return <GitPullRequest size={18} strokeWidth={1.7} className={iconClass} />;
    case "comment":
      return <MessageSquare size={18} strokeWidth={1.7} className={iconClass} />;
    case "ai":
      return <Sparkles size={18} strokeWidth={1.7} className={iconClass} />;
    case "team":
      return <UserPlus size={18} strokeWidth={1.7} className={iconClass} />;
    default:
      return <Bell size={18} strokeWidth={1.7} className={iconClass} />;
  }
}

function formatTime(dateString: string) {
  const date = new Date(dateString);
  const now = new Date();
  const diff = Math.max(0, now.getTime() - date.getTime());

  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes} minutes ago`;
  if (hours < 24) return `${hours} hours ago`;
  if (days === 1) return "Yesterday";
  if (days < 7) return `${days} days ago`;

  return date.toLocaleDateString();
}

function Notifications() {
  const [notifications, setNotifications] = useState<ApiNotification[]>([]);
  const [filter, setFilter] = useState<FilterType>("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState<number | null>(null);
  const [markingAll, setMarkingAll] = useState(false);
  const [currentTime, setCurrentTime] = useState(() => new Date());

  useEffect(() => {
    let active = true;

    async function fetchNotifications() {
      try {
        const response = await getNotifications();

        if (active) {
          setNotifications(response.data.notifications);
          setError("");
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Failed to load notifications.",
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    void fetchNotifications();

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setCurrentTime(new Date());
    }, 60000);

    return () => window.clearInterval(interval);
  }, []);

  const unreadCount = useMemo(
    () => notifications.filter((item) => !item.isRead).length,
    [notifications],
  );

  const weekCount = useMemo(() => {
    const weekAgo = currentTime.getTime() - 7 * 24 * 60 * 60 * 1000;

    return notifications.filter(
      (item) => new Date(item.createdAt).getTime() >= weekAgo,
    ).length;
  }, [notifications, currentTime]);

  const filteredNotifications = useMemo(() => {
    return notifications.filter((notification) => {
      const type = notification.type.toLowerCase();

      switch (filter) {
        case "unread":
          return !notification.isRead;
        case "task":
          return type === "task";
        case "github":
          return type === "github";
        case "issue":
          return type === "issue";
        case "ai":
          return type === "ai";
        default:
          return true;
      }
    });
  }, [notifications, filter]);

  async function handleMarkRead(id: number) {
    try {
      setUpdatingId(id);
      await markNotificationAsRead(id);

      setNotifications((current) =>
        current.map((item) =>
          item.id === id
            ? { ...item, isRead: true, readAt: new Date().toISOString() }
            : item,
        ),
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not update notification.",
      );
    } finally {
      setUpdatingId(null);
    }
  }

  async function handleMarkAllRead() {
    try {
      setMarkingAll(true);
      await markAllNotificationsAsRead();

      const readAt = new Date().toISOString();

      setNotifications((current) =>
        current.map((item) => ({
          ...item,
          isRead: true,
          readAt: item.readAt ?? readAt,
        })),
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not update notifications.",
      );
    } finally {
      setMarkingAll(false);
    }
  }

  const filters: { label: string; value: FilterType }[] = [
    { label: "All", value: "all" },
    { label: "Unread", value: "unread" },
    { label: "Tasks", value: "task" },
    { label: "GitHub", value: "github" },
    { label: "Issues", value: "issue" },
    { label: "AI", value: "ai" },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm text-gray-500">Workspace</p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
            Notifications
          </h1>
          <p className="mt-2 text-sm text-gray-500">
            Stay updated with everything happening across your workspace.
          </p>
        </div>

        <button
          type="button"
          onClick={handleMarkAllRead}
          disabled={markingAll || unreadCount === 0}
          className="flex w-fit items-center gap-2 rounded-lg border border-white/10 bg-white/3 px-4 py-2.5 text-sm text-gray-300 transition hover:bg-white/6 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
        >
          {markingAll ? (
            <Loader2 size={16} className="animate-spin" />
          ) : (
            <CheckCheck size={16} strokeWidth={1.7} />
          )}
          Mark all as read
        </button>
      </div>

      {error && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-red-500/20 bg-red-500/5 px-4 py-3 text-sm text-red-300">
          <span>{error}</span>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="shrink-0 text-white underline"
          >
            Retry
          </button>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-white/10 bg-[#0a0d14] p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">Total notifications</p>
            <Bell size={17} strokeWidth={1.7} className="text-gray-600" />
          </div>
          <p className="mt-4 text-3xl font-semibold tracking-tight text-white">
            {notifications.length}
          </p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#0a0d14] p-5">
          <p className="text-sm text-gray-500">Unread</p>
          <p className="mt-4 text-3xl font-semibold tracking-tight text-white">
            {unreadCount}
          </p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#0a0d14] p-5">
          <p className="text-sm text-gray-500">This week</p>
          <p className="mt-4 text-3xl font-semibold tracking-tight text-white">
            {weekCount}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {filters.map((item) => (
          <button
            key={item.value}
            type="button"
            onClick={() => setFilter(item.value)}
            className={
              filter === item.value
                ? "rounded-lg bg-white px-4 py-2 text-xs font-medium text-black"
                : "rounded-lg border border-white/10 bg-white/3 px-4 py-2 text-xs text-gray-500 transition hover:bg-white/6 hover:text-gray-300"
            }
          >
            {item.label}
          </button>
        ))}
      </div>

      <section className="overflow-hidden rounded-2xl border border-white/10 bg-[#0a0d14]">
        <div className="border-b border-white/10 px-6 py-5">
          <h2 className="text-sm font-medium text-white">Recent notifications</h2>
          <p className="mt-1 text-xs text-gray-600">
            Latest activity from your workspace.
          </p>
        </div>

        {loading ? (
          <div className="flex items-center justify-center gap-3 px-6 py-16 text-sm text-gray-500">
            <Loader2 size={18} className="animate-spin" />
            Loading notifications...
          </div>
        ) : filteredNotifications.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <Bell size={28} className="mx-auto text-gray-600" />
            <p className="mt-4 text-sm font-medium text-gray-300">
              No notifications found
            </p>
            <p className="mt-1 text-xs text-gray-600">
              New workspace activity will appear here.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-white/5">
            {filteredNotifications.map((notification) => (
              <div
                key={notification.id}
                className={`group flex gap-4 px-6 py-5 transition hover:bg-white/2.5 ${
                  !notification.isRead ? "bg-white/1.5" : ""
                }`}
              >
                <div className="relative shrink-0">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/3">
                    <NotificationIcon type={notification.type} />
                  </div>

                  {!notification.isRead && (
                    <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-white" />
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                    <p
                      className={`text-sm ${
                        !notification.isRead
                          ? "font-medium text-white"
                          : "text-gray-300"
                      }`}
                    >
                      {notification.title}
                    </p>
                    <span className="shrink-0 text-xs text-gray-600">
                      {formatTime(notification.createdAt)}
                    </span>
                  </div>

                  <p className="mt-1 max-w-2xl text-sm leading-6 text-gray-500">
                    {notification.message}
                  </p>

                  {notification.actionUrl && (
                    <a
                      href={notification.actionUrl}
                      className="mt-2 inline-block text-xs text-gray-300 underline underline-offset-4 hover:text-white"
                    >
                      View details
                    </a>
                  )}
                </div>

                {!notification.isRead && (
                  <button
                    type="button"
                    onClick={() => void handleMarkRead(notification.id)}
                    disabled={updatingId === notification.id}
                    className="hidden shrink-0 self-center items-center gap-1 rounded-lg border border-white/10 px-3 py-1.5 text-[11px] text-gray-500 opacity-0 transition hover:bg-white/5 hover:text-white group-hover:opacity-100 disabled:opacity-50 sm:flex"
                  >
                    {updatingId === notification.id ? (
                      <Loader2 size={12} className="animate-spin" />
                    ) : (
                      <Check size={12} />
                    )}
                    Mark read
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default Notifications;
