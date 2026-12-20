import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { PrismaService } from '../prisma/prisma.service';
import { IssueStatus, IssuePriority, EscalationLevel } from '@prisma/client';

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
        await this.createEscalationForOverdueIssue(issue);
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

  private async createEscalationForOverdueIssue(issue: any) {
    // Determine escalation level based on priority and days overdue
    const daysOverdue = Math.floor(
      (Date.now() - new Date(issue.slaDeadline).getTime()) / (1000 * 60 * 60 * 24)
    );

    let level: EscalationLevel = EscalationLevel.LEVEL_1;
    if (daysOverdue > 7) {
      level = EscalationLevel.LEVEL_3;
    } else if (daysOverdue > 3) {
      level = EscalationLevel.LEVEL_2;
    }

    // Find appropriate escalation recipient based on level
    const escalatedToId = await this.getEscalationRecipient(level, issue);

    await this.prisma.issueEscalation.create({
      data: {
        issueId: issue.id,
        escalatedById: issue.assignedToId || issue.submittedById,
        escalatedToId,
        level,
        reason: `Issue is ${daysOverdue} days overdue. SLA deadline was ${new Date(issue.slaDeadline).toLocaleDateString()}`,
      },
    });

    // Create notification for escalation
    if (escalatedToId) {
      await this.prisma.notification.create({
        data: {
          userId: escalatedToId,
          title: 'Issue Escalated',
          message: `Issue ${issue.trackingNumber} has been escalated due to SLA breach`,
          type: 'ESCALATION',
          issueId: issue.id,
        },
      });
    }
  }

  private async getEscalationRecipient(level: EscalationLevel, issue: any): Promise<string | null> {
    // Level 1: Project Manager
    if (level === EscalationLevel.LEVEL_1) {
      const pm = await this.prisma.user.findFirst({
        where: { role: { name: 'PROJECT_MANAGER' }, isActive: true },
        select: { id: true },
      });
      return pm?.id || null;
    }

    // Level 2: System Admin
    if (level === EscalationLevel.LEVEL_2) {
      const admin = await this.prisma.user.findFirst({
        where: { role: { name: 'SYSTEM_ADMIN' }, isActive: true },
        select: { id: true },
      });
      return admin?.id || null;
    }

    // Level 3: Institution Head
    if (level === EscalationLevel.LEVEL_3) {
      const head = await this.prisma.user.findFirst({
        where: {
          role: { name: 'INSTITUTION_HEAD' },
          institutionId: issue.institutionId,
          isActive: true,
        },
        select: { id: true },
      });
      return head?.id || null;
    }

    return null;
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
