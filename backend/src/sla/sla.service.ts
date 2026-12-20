import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { PrismaService } from '../prisma/prisma.service';
import { IssueStatus, IssuePriority } from '@prisma/client';

@Injectable()
export class SlaService {
  private readonly logger = new Logger(SlaService.name);

  constructor(private prisma: PrismaService) {}

  @Cron(CronExpression.EVERY_HOUR)
  async checkSlaDeadlines() {
    this.logger.log('Checking SLA deadlines...');

    try {
      const now = new Date();
      const overdueIssues = await this.prisma.issue.findMany({
        where: {
          slaDeadline: { lt: now },
          isOverdue: false,
          status: {
            notIn: [IssueStatus.VERIFIED, IssueStatus.CLOSED, IssueStatus.REJECTED],
          },
        },
        include: {
          assignedTo: { select: { id: true, firstName: true, lastName: true, email: true } },
          institution: { select: { name: true } },
        },
      });

      for (const issue of overdueIssues) {
        await this.markIssueAsOverdue(issue.id);
        await this.sendOverdueNotification(issue);
      }

      this.logger.log(`Found ${overdueIssues.length} overdue issues`);
    } catch (error) {
      this.logger.error('Error checking SLA deadlines', error);
    }
  }

  @Cron(CronExpression.EVERY_30_MINUTES)
  async checkSlaWarnings() {
    this.logger.log('Checking SLA warnings...');

    try {
      const now = new Date();
      const warningThreshold = new Date(now.getTime() + 24 * 60 * 60 * 1000); // 24 hours

      const warningIssues = await this.prisma.issue.findMany({
        where: {
          slaDeadline: {
            gte: now,
            lte: warningThreshold,
          },
          isOverdue: false,
          status: {
            notIn: [IssueStatus.VERIFIED, IssueStatus.CLOSED, IssueStatus.REJECTED],
          },
        },
        include: {
          assignedTo: { select: { id: true, firstName: true, lastName: true, email: true } },
          institution: { select: { name: true } },
        },
      });

      for (const issue of warningIssues) {
        await this.sendSlaWarning(issue);
      }

      this.logger.log(`Found ${warningIssues.length} issues approaching SLA deadline`);
    } catch (error) {
      this.logger.error('Error checking SLA warnings', error);
    }
  }

  private async markIssueAsOverdue(issueId: string) {
    await this.prisma.issue.update({
      where: { id: issueId },
      data: { isOverdue: true },
    });
  }

  private async sendOverdueNotification(issue: any) {
    // Notify assigned user and project managers about overdue issue
    const notificationUsers = [issue.assignedToId, issue.submittedById].filter(Boolean);
    
    // Also notify project managers
    const projectManagers = await this.prisma.user.findMany({
      where: { role: { name: 'PROJECT_MANAGER' }, isActive: true },
      select: { id: true },
    });
    
    const allUserIds = [...new Set([...notificationUsers, ...projectManagers.map(pm => pm.id)])];

    for (const userId of allUserIds) {
      await this.prisma.notification.create({
        data: {
          userId,
          title: 'Issue Overdue',
          message: `Issue ${issue.trackingNumber} is overdue. SLA deadline was ${new Date(issue.slaDeadline).toLocaleDateString()}`,
          type: 'SLA_BREACH',
          issueId: issue.id,
        },
      });
    }
  }

  private async sendSlaWarning(issue: any) {
    if (!issue.assignedToId) return;

    const hoursRemaining = Math.floor(
      (new Date(issue.slaDeadline).getTime() - Date.now()) / (1000 * 60 * 60)
    );

    await this.prisma.notification.create({
      data: {
        userId: issue.assignedToId,
        title: 'SLA Warning',
        message: `Issue ${issue.trackingNumber} will breach SLA in ${hoursRemaining} hours`,
        type: 'SLA_WARNING',
        issueId: issue.id,
      },
    });
  }

  async calculateSlaDeadline(priority: IssuePriority, createdAt: Date): Promise<Date> {
    const slaHours: Record<IssuePriority, number> = {
      [IssuePriority.CRITICAL]: 24, // 24 hours
      [IssuePriority.HIGH]: 72, // 3 days
      [IssuePriority.MEDIUM]: 168, // 7 days
      [IssuePriority.LOW]: 336, // 14 days
    };

    const hours = slaHours[priority] || 168;
    return new Date(createdAt.getTime() + hours * 60 * 60 * 1000);
  }

  async getSlaStats() {
    const now = new Date();
    const [
      totalActive,
      overdue,
      approachingDeadline,
      onTrack,
    ] = await Promise.all([
      this.prisma.issue.count({
        where: {
          status: {
            notIn: [IssueStatus.VERIFIED, IssueStatus.CLOSED, IssueStatus.REJECTED],
          },
        },
      }),
      this.prisma.issue.count({
        where: {
          isOverdue: true,
          status: {
            notIn: [IssueStatus.VERIFIED, IssueStatus.CLOSED, IssueStatus.REJECTED],
          },
        },
      }),
      this.prisma.issue.count({
        where: {
          slaDeadline: {
            gte: now,
            lte: new Date(now.getTime() + 24 * 60 * 60 * 1000),
          },
          isOverdue: false,
          status: {
            notIn: [IssueStatus.VERIFIED, IssueStatus.CLOSED, IssueStatus.REJECTED],
          },
        },
      }),
      this.prisma.issue.count({
        where: {
          slaDeadline: {
            gt: new Date(now.getTime() + 24 * 60 * 60 * 1000),
          },
          isOverdue: false,
          status: {
            notIn: [IssueStatus.VERIFIED, IssueStatus.CLOSED, IssueStatus.REJECTED],
          },
        },
      }),
    ]);

    return {
      totalActive,
      overdue,
      approachingDeadline,
      onTrack,
      slaComplianceRate: totalActive > 0 ? ((totalActive - overdue) / totalActive * 100).toFixed(2) : 0,
    };
  }
}
