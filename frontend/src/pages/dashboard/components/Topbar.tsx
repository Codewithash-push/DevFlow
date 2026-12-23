import { useCallback, useEffect, useState } from "react";
import {
  Search,
  Bell,
  ChevronDown,
  Menu,
  CheckCheck,
  Check,
  ExternalLink,
  Loader2,
} from "lucide-react";

import { Link } from "react-router-dom";

import {
  getNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
} from "../../../services/api";

import type { Notification as DevFlowNotification } from "../../../services/api";

interface TopbarProps {
  onMenuClick?: () => void;
}

function Topbar({ onMenuClick }: TopbarProps) {
  const [notifications, setNotifications] = useState<DevFlowNotification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isMarkingAll, setIsMarkingAll] = useState(false);

  const loadNotifications = useCallback(async () => {
    setIsLoading(true);

    try {
      const response = await getNotifications();

      setNotifications(response.data.notifications);
      setUnreadCount(response.data.unreadCount);
    } catch (error) {
      console.error("Failed to load notifications:", error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    const fetchNotifications = async () => {
      try {
        const response = await getNotifications();

        if (active) {
          setNotifications(response.data.notifications);
          setUnreadCount(response.data.unreadCount);
        }
      } catch (error) {
        console.error("Failed to load notifications:", error);
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    };

    void fetchNotifications();

    const interval = window.setInterval(() => {
      void fetchNotifications();
    }, 30000);

    return () => {
      active = false;
      window.clearInterval(interval);
    };
  }, []);

  const handleNotificationClick = async (
    notification: DevFlowNotification,
  ) => {
    if (notification.isRead) return;

    try {
      await markNotificationAsRead(notification.id);

      setNotifications((previous) =>
        previous.map((item) =>
          item.id === notification.id
            ? {
                ...item,
                isRead: true,
                readAt: new Date().toISOString(),
              }
            : item,
        ),
      );

      setUnreadCount((previous) => Math.max(0, previous - 1));
    } catch (error) {
      console.error("Failed to mark notification as read:", error);
    }
  };

  const handleMarkAllAsRead = async () => {
    if (unreadCount === 0) return;

    try {
      setIsMarkingAll(true);

      await markAllNotificationsAsRead();

      setNotifications((previous) =>
        previous.map((item) => ({
          ...item,
          isRead: true,
          readAt: item.readAt ?? new Date().toISOString(),
        })),
      );

      setUnreadCount(0);
    } catch (error) {
      console.error("Failed to mark all notifications as read:", error);
    } finally {
      setIsMarkingAll(false);
    }
  };

  const formatNotificationTime = (date: string) => {
    const notificationDate = new Date(date);
    const now = new Date();

    const difference = now.getTime() - notificationDate.getTime();

    if (Number.isNaN(difference) || difference < 0) {
      return "Just now";
    }

    const minutes = Math.floor(difference / 60000);

    if (minutes < 1) return "Just now";
    if (minutes < 60) return `${minutes}m ago`;

    const hours = Math.floor(minutes / 60);

    if (hours < 24) return `${hours}h ago`;

    const days = Math.floor(hours / 24);

    if (days < 7) return `${days}d ago`;

    return notificationDate.toLocaleDateString();
  };

  return (
    <header className="sticky top-0 z-40 flex h-16 items-center justify-between border-b border-white/5 bg-black/20 px-4 backdrop-blur-md sm:px-6">
      {/* Search */}
      <div className="flex flex-1 items-center">
        {onMenuClick && (
          <button
            type="button"
            onClick={onMenuClick}
            className="mr-3 shrink-0 text-slate-400 transition-colors hover:text-white lg:hidden"
            aria-label="Open menu"
          >
            <Menu size={24} />
          </button>
        )}

        <div className="group relative hidden w-full max-w-md sm:block">
          <Search
            size={17}
            strokeWidth={1.7}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 transition-colors group-focus-within:text-blue-400"
          />

          <input
            type="text"
            placeholder="Search projects, tasks, issues..."
            className="input-glass pl-10 pr-14"
          />

          <div className="absolute right-3 top-1/2 hidden -translate-y-1/2 items-center gap-1 rounded border border-white/10 bg-black/40 px-1.5 py-0.5 text-[10px] font-medium text-slate-500 shadow-inner sm:flex">
            <span>⌘</span>
            <span>K</span>
          </div>
        </div>
      </div>

      {/* Right Actions */}
      <div className="ml-4 flex items-center gap-2">
        {/* Notifications */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              const nextOpen = !isNotificationOpen;
              setIsNotificationOpen(nextOpen);

              if (nextOpen) {
                void loadNotifications();
              }
            }}
            className="relative flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 transition-all hover:bg-white/10 hover:text-white"
            aria-label={`Notifications${unreadCount > 0 ? `, ${unreadCount} unread` : ""}`}
            aria-expanded={isNotificationOpen}
          >
            <Bell size={18} strokeWidth={1.7} />

            {unreadCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-4.25 min-w-4.25 items-center justify-center rounded-full border border-[#080b12] bg-blue-500 px-1 text-[9px] font-bold text-white shadow-[0_0_8px_rgba(59,130,246,0.6)]">
                {unreadCount > 99 ? "99+" : unreadCount}
              </span>
            )}
          </button>

          {isNotificationOpen && (
            <>
              <button
                type="button"
                aria-label="Close notifications"
                className="fixed inset-0 z-40 cursor-default"
                onClick={() => setIsNotificationOpen(false)}
              />

              <div className="absolute right-0 top-12 z-50 w-[min(360px,calc(100vw-24px))] overflow-hidden rounded-xl border border-white/10 bg-[#0d111b] shadow-2xl shadow-black/50">
                {/* Header */}
                <div className="flex items-center justify-between border-b border-white/5 px-4 py-3">
                  <div>
                    <h3 className="text-sm font-semibold text-white">
                      Notifications
                    </h3>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {unreadCount} unread notifications
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => void handleMarkAllAsRead()}
                    disabled={unreadCount === 0 || isMarkingAll}
                    className="flex items-center gap-1.5 text-xs font-medium text-blue-400 transition-colors hover:text-blue-300 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    {isMarkingAll ? (
                      <Loader2 size={13} className="animate-spin" />
                    ) : (
                      <CheckCheck size={14} />
                    )}
                    Mark all read
                  </button>
                </div>

                {/* List */}
                <div className="max-h-95 overflow-y-auto">
                  {isLoading ? (
                    <div className="flex items-center justify-center gap-2 px-4 py-10 text-sm text-slate-400">
                      <Loader2 size={17} className="animate-spin" />
                      Loading notifications...
                    </div>
                  ) : notifications.length === 0 ? (
                    <div className="flex flex-col items-center justify-center px-4 py-10 text-center">
                      <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-white/5">
                        <Bell size={19} className="text-slate-500" />
                      </div>
                      <p className="text-sm font-medium text-white">
                        No notifications yet
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        You are all caught up!
                      </p>
                    </div>
                  ) : (
                    notifications.slice(0, 10).map((notification) => (
                      <div
                        key={notification.id}
                        className={`group flex gap-3 border-b border-white/5 px-4 py-3 transition-colors hover:bg-white/4 ${
                          !notification.isRead ? "bg-blue-500/4" : ""
                        }`}
                      >
                        <div className="mt-1 shrink-0">
                          <div
                            className={`flex h-8 w-8 items-center justify-center rounded-lg ${
                              notification.type === "issue"
                                ? "bg-orange-500/10 text-orange-400"
                                : notification.type === "task"
                                  ? "bg-blue-500/10 text-blue-400"
                                  : notification.type === "github"
                                    ? "bg-purple-500/10 text-purple-400"
                                    : "bg-indigo-500/10 text-indigo-400"
                            }`}
                          >
                            <Bell size={15} />
                          </div>
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-2">
                            <p className="text-xs font-semibold text-slate-200">
                              {notification.title}
                            </p>

                            {!notification.isRead && (
                              <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-blue-400" />
                            )}
                          </div>

                          <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-400">
                            {notification.message}
                          </p>

                          <div className="mt-2 flex items-center justify-between">
                            <span className="text-[10px] text-slate-500">
                              {formatNotificationTime(notification.createdAt)}
                            </span>

                            {!notification.isRead && (
                              <button
                                type="button"
                                onClick={() =>
                                  void handleNotificationClick(notification)
                                }
                                className="flex items-center gap-1 text-[10px] font-medium text-blue-400 opacity-0 transition-all hover:text-blue-300 group-hover:opacity-100 focus:opacity-100"
                              >
                                <Check size={12} />
                                Mark read
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                {/* Footer */}
                <Link
                  to="/notifications"
                  onClick={() => setIsNotificationOpen(false)}
                  className="flex items-center justify-center gap-2 border-t border-white/5 px-4 py-3 text-xs font-semibold text-blue-400 transition-colors hover:bg-white/5 hover:text-blue-300"
                >
                  View all notifications
                  <ExternalLink size={13} />
                </Link>
              </div>
            </>
          )}
        </div>

        <div className="mx-2 hidden h-6 w-px bg-white/10 sm:block" />

        {/* User Profile */}
        <button
          type="button"
          className="flex items-center gap-2 rounded-lg border border-transparent px-2 py-1.5 transition-all hover:border-white/10 hover:bg-white/10"
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-linear-to-br from-indigo-500 to-purple-500 text-xs font-medium text-white shadow-[0_0_10px_rgba(139,92,246,0.4)]">
            AR
          </div>

          <div className="hidden text-left md:block">
            <p className="text-sm font-medium text-white">
              Developer
            </p>
          </div>

          <ChevronDown
            size={14}
            strokeWidth={1.7}
            className="hidden text-slate-400 transition-transform md:block"
          />
        </button>
      </div>
    </header>
  );
}

export default Topbar;
