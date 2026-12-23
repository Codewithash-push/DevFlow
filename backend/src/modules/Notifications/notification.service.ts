
import { db } from "../../prisma/db.js";

export async function getUserNotifications(userId: number) {
  const notifications = await db.orm.public.Notification
    .where((notification) => notification.userId.eq(userId))
    .all();

  const unreadCount = notifications.filter(
    (notification) => !notification.isRead,
  ).length;

  return {
    notifications,
    unreadCount,
  };
}

export async function markNotificationAsRead(
  userId: number,
  notificationId: number,
) {
  const notification = await db.orm.public.Notification
    .where((item) => item.id.eq(notificationId))
    .where((item) => item.userId.eq(userId))
    .first();

  if (!notification) {
    throw new Error("NOTIFICATION_NOT_FOUND");
  }

  if (notification.isRead) {
    return notification;
  }

  return db.orm.public.Notification
    .where((item) => item.id.eq(notificationId))
    .where((item) => item.userId.eq(userId))
    .update({
      isRead: true,
      readAt: new Date().toISOString(),
    });
}

export async function markAllNotificationsAsRead(userId: number) {
  const notifications = await db.orm.public.Notification
    .where((notification) => notification.userId.eq(userId))
    .where((notification) => notification.isRead.eq(false))
    .all();

  for (const notification of notifications) {
    await db.orm.public.Notification
      .where((item) => item.id.eq(notification.id))
      .where((item) => item.userId.eq(userId))
      .update({
        isRead: true,
        readAt: new Date().toISOString(),
      });
  }

  return {
    updatedCount: notifications.length,
  };
}

export async function createNotification(input: {
  userId: number;
  type: string;
  title: string;
  message: string;
  actionUrl?: string | null;
}) {
  return db.orm.public.Notification.create({
    userId: input.userId,
    type: input.type,
    title: input.title,
    message: input.message,
    actionUrl: input.actionUrl ?? null,
  });
}
