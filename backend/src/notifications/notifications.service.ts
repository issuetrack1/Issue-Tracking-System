import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class NotificationsService {
  constructor(private prisma: PrismaService) {}

  async createNotification(userId: string, title: string, message: string, type: string, issueId?: string) {
    return this.prisma.notification.create({
      data: {
        userId,
        title,
        message,
        type,
        issueId,
      },
    });
  }

  async notifyIssueAssigned(userId: string, issueId: string, issueTitle: string, trackingNumber: string) {
    return this.createNotification(
      userId,
      'Issue Assigned',
      `You have been assigned to issue ${trackingNumber}: ${issueTitle}`,
      'ASSIGNMENT',
      issueId,
    );
  }

  async notifyInvestigationStarted(userId: string, issueId: string, issueTitle: string, trackingNumber: string) {
    return this.createNotification(
      userId,
      'Investigation Started',
      `Investigation has started for issue ${trackingNumber}: ${issueTitle}`,
      'INVESTIGATION',
      issueId,
    );
  }

  async notifyInvestigationCompleted(userId: string, issueId: string, issueTitle: string, trackingNumber: string) {
    return this.createNotification(
      userId,
      'Investigation Completed',
      `Investigation has been completed for issue ${trackingNumber}: ${issueTitle}`,
      'INVESTIGATION',
      issueId,
    );
  }

  async notifyImplementationStarted(userId: string, issueId: string, issueTitle: string, trackingNumber: string) {
    return this.createNotification(
      userId,
      'Implementation Started',
      `Implementation has started for issue ${trackingNumber}: ${issueTitle}`,
      'IMPLEMENTATION',
      issueId,
    );
  }

  async notifyImplementationCompleted(userId: string, issueId: string, issueTitle: string, trackingNumber: string) {
    return this.createNotification(
      userId,
      'Implementation Completed',
      `Implementation has been completed for issue ${trackingNumber}: ${issueTitle}`,
      'IMPLEMENTATION',
      issueId,
    );
  }

  async notifyTestingStarted(userId: string, issueId: string, issueTitle: string, trackingNumber: string) {
    return this.createNotification(
      userId,
      'Testing Started',
      `Testing has started for issue ${trackingNumber}: ${issueTitle}`,
      'TESTING',
      issueId,
    );
  }

  async notifyTestingCompleted(userId: string, issueId: string, issueTitle: string, trackingNumber: string) {
    return this.createNotification(
      userId,
      'Testing Completed',
      `Testing has been completed for issue ${trackingNumber}: ${issueTitle}`,
      'TESTING',
      issueId,
    );
  }

  async notifyVerificationRequired(userId: string, issueId: string, issueTitle: string, trackingNumber: string) {
    return this.createNotification(
      userId,
      'Verification Required',
      `Issue ${trackingNumber}: ${issueTitle} requires verification`,
      'VERIFICATION',
      issueId,
    );
  }

  async notifyIssueEscalated(userId: string, issueId: string, issueTitle: string, trackingNumber: string, level: string) {
    return this.createNotification(
      userId,
      'Issue Escalated',
      `Issue ${trackingNumber}: ${issueTitle} has been escalated to ${level}`,
      'ESCALATION',
      issueId,
    );
  }

  async notifySlaWarning(userId: string, issueId: string, issueTitle: string, trackingNumber: string, hoursRemaining: number) {
    return this.createNotification(
      userId,
      'SLA Warning',
      `Issue ${trackingNumber}: ${issueTitle} will breach SLA in ${hoursRemaining} hours`,
      'SLA_WARNING',
      issueId,
    );
  }

  async notifySlaBreach(userId: string, issueId: string, issueTitle: string, trackingNumber: string) {
    return this.createNotification(
      userId,
      'SLA Breach',
      `Issue ${trackingNumber}: ${issueTitle} has breached SLA`,
      'SLA_BREACH',
      issueId,
    );
  }

  async notifyIssueClosed(userId: string, issueId: string, issueTitle: string, trackingNumber: string) {
    return this.createNotification(
      userId,
      'Issue Closed',
      `Issue ${trackingNumber}: ${issueTitle} has been closed`,
      'CLOSURE',
      issueId,
    );
  }

  async notifyIssueReopened(userId: string, issueId: string, issueTitle: string, trackingNumber: string) {
    return this.createNotification(
      userId,
      'Issue Reopened',
      `Issue ${trackingNumber}: ${issueTitle} has been reopened`,
      'REOPEN',
      issueId,
    );
  }

  async getUserNotifications(userId: string, unreadOnly: boolean = false) {
    return this.prisma.notification.findMany({
      where: {
        userId,
        ...(unreadOnly && { isRead: false }),
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async markAsRead(notificationId: string, userId: string) {
    return this.prisma.notification.update({
      where: { id: notificationId },
      data: {
        isRead: true,
        readAt: new Date(),
      },
    });
  }

  async markAllAsRead(userId: string) {
    return this.prisma.notification.updateMany({
      where: { userId, isRead: false },
      data: {
        isRead: true,
        readAt: new Date(),
      },
    });
  }

  async getUnreadCount(userId: string) {
    return this.prisma.notification.count({
      where: { userId, isRead: false },
    });
  }

  async deleteNotification(notificationId: string, userId: string) {
    return this.prisma.notification.delete({
      where: { id: notificationId },
    });
  }

  async getNotificationStats(userId: string) {
    const [total, unread, byType] = await Promise.all([
      this.prisma.notification.count({ where: { userId } }),
      this.prisma.notification.count({ where: { userId, isRead: false } }),
      this.prisma.notification.groupBy({
        by: ['type'],
        where: { userId },
        _count: { id: true },
      }),
    ]);

    return {
      total,
      unread,
      byType,
    };
  }
}
