import type { Response } from "express";
import type { AuthenticatedRequest } from "../../middleware/auth.js";
import { prisma } from "../../config/database.js";

export async function getNotificationsController(
  req: AuthenticatedRequest,
  res: Response,
): Promise<void> {
  if (!req.userId) {
    res.status(401).json({
      success: false,
      message: "Authentication required",
    });
    return;
  }

  try {
    const [notifications, unreadCount] = await Promise.all([
      prisma.notification.findMany({
        where: { userId: req.userId },
        include: {
          job: {
            select: {
              repositoryName: true,
              repositoryUrl: true,
              analysisId: true,
            },
          },
        },
        orderBy: { createdAt: "desc" },
        take: 30,
      }),
      prisma.notification.count({
        where: {
          userId: req.userId,
          readAt: null,
        },
      }),
    ]);

    res.status(200).json({
      success: true,
      data: {
        notifications: notifications.map((notification) => ({
          id: notification.id,
          jobId: notification.jobId,
          type: notification.type,
          title: notification.title,
          message: notification.message,
          repositoryName:
            notification.job.repositoryName ??
            notification.job.repositoryUrl,
          analysisId: notification.job.analysisId,
          createdAt: notification.createdAt,
          read: notification.readAt !== null,
        })),
        unreadCount,
      },
    });
  } catch (error) {
    console.error("Notifications retrieval error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to retrieve notifications.",
    });
  }
}

export async function markNotificationReadController(
  req: AuthenticatedRequest,
  res: Response,
): Promise<void> {
  if (!req.userId) {
    res.status(401).json({
      success: false,
      message: "Authentication required",
    });
    return;
  }

  const { id } = req.params;

  if (typeof id !== "string" || !id.trim()) {
    res.status(400).json({
      success: false,
      message: "Invalid notification ID.",
    });
    return;
  }

  try {
    const result = await prisma.notification.updateMany({
      where: {
        id,
        userId: req.userId,
        readAt: null,
      },
      data: { readAt: new Date() },
    });

    if (result.count === 0) {
      const notification = await prisma.notification.findFirst({
        where: { id, userId: req.userId },
        select: { id: true },
      });

      if (!notification) {
        res.status(404).json({
          success: false,
          message: "Notification not found.",
        });
        return;
      }
    }

    res.status(200).json({
      success: true,
      message: "Notification marked as read.",
    });
  } catch (error) {
    console.error("Mark notification read error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to update notification.",
    });
  }
}

export async function markAllNotificationsReadController(
  req: AuthenticatedRequest,
  res: Response,
): Promise<void> {
  if (!req.userId) {
    res.status(401).json({
      success: false,
      message: "Authentication required",
    });
    return;
  }

  try {
    await prisma.notification.updateMany({
      where: {
        userId: req.userId,
        readAt: null,
      },
      data: { readAt: new Date() },
    });

    res.status(200).json({
      success: true,
      message: "All notifications marked as read.",
    });
  } catch (error) {
    console.error("Mark all notifications read error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to update notifications.",
    });
  }
}

export async function clearNotificationsController(
  req: AuthenticatedRequest,
  res: Response,
): Promise<void> {
  if (!req.userId) {
    res.status(401).json({
      success: false,
      message: "Authentication required",
    });
    return;
  }

  try {
    await prisma.notification.deleteMany({
      where: { userId: req.userId },
    });

    res.status(200).json({
      success: true,
      message: "Notifications cleared.",
    });
  } catch (error) {
    console.error("Clear notifications error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to clear notifications.",
    });
  }
}