import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AuditService {
  constructor(private prisma: PrismaService) {}

  async logActivity(data: {
    issueId?: string;
    userId: string;
    action: string;
    entityType: string;
    entityId?: string;
    oldValues?: any;
    newValues?: any;
    ipAddress?: string;
    userAgent?: string;
  }) {
    return this.prisma.issueActivityLog.create({
      data: {
        issueId: data.issueId,
        userId: data.userId,
        action: data.action,
        entityType: data.entityType,
        entityId: data.entityId,
        oldValues: data.oldValues,
        newValues: data.newValues,
        ipAddress: data.ipAddress,
        userAgent: data.userAgent,
      },
    });
  }

  async logAssignmentActivity(issueId: string, userId: string, action: string, assignmentId: string, oldValues?: any, newValues?: any) {
    return this.logActivity({
      issueId,
      userId,
      action,
      entityType: 'ASSIGNMENT',
      entityId: assignmentId,
      oldValues,
      newValues,
    });
  }

  async logInvestigationActivity(issueId: string, userId: string, action: string, investigationId: string, oldValues?: any, newValues?: any) {
    return this.logActivity({
      issueId,
      userId,
      action,
      entityType: 'INVESTIGATION',
      entityId: investigationId,
      oldValues,
      newValues,
    });
  }

  async logImplementationActivity(issueId: string, userId: string, action: string, implementationId: string, oldValues?: any, newValues?: any) {
    return this.logActivity({
      issueId,
      userId,
      action,
      entityType: 'IMPLEMENTATION',
      entityId: implementationId,
      oldValues,
      newValues,
    });
  }

  async logTestingActivity(issueId: string, userId: string, action: string, testingId: string, oldValues?: any, newValues?: any) {
    return this.logActivity({
      issueId,
      userId,
      action,
      entityType: 'TESTING',
      entityId: testingId,
      oldValues,
      newValues,
    });
  }

  async logEscalationActivity(issueId: string, userId: string, action: string, escalationId: string, oldValues?: any, newValues?: any) {
    return this.logActivity({
      issueId,
      userId,
      action,
      entityType: 'ESCALATION',
      entityId: escalationId,
      oldValues,
      newValues,
    });
  }

  async logVerificationActivity(issueId: string, userId: string, action: string, verificationId: string, oldValues?: any, newValues?: any) {
    return this.logActivity({
      issueId,
      userId,
      action,
      entityType: 'VERIFICATION',
      entityId: verificationId,
      oldValues,
      newValues,
    });
  }

  async getIssueActivityLogs(issueId: string) {
    return this.prisma.issueActivityLog.findMany({
      where: { issueId },
      include: {
        user: { select: { id: true, firstName: true, lastName: true, email: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getUserActivityLogs(userId: string) {
    return this.prisma.issueActivityLog.findMany({
      where: { userId },
      include: {
        issue: { select: { id: true, trackingNumber: true, title: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getAllActivityLogs(filters?: any) {
    const where: any = {};
    if (filters?.userId) where.userId = filters.userId;
    if (filters?.issueId) where.issueId = filters.issueId;
    if (filters?.action) where.action = filters.action;
    if (filters?.entityType) where.entityType = filters.entityType;
    if (filters?.dateFrom || filters?.dateTo) {
      where.createdAt = {};
      if (filters.dateFrom) where.createdAt.gte = new Date(filters.dateFrom);
      if (filters.dateTo) where.createdAt.lte = new Date(filters.dateTo);
    }

    return this.prisma.issueActivityLog.findMany({
      where,
      include: {
        user: { select: { id: true, firstName: true, lastName: true, email: true } },
        issue: { select: { id: true, trackingNumber: true, title: true } },
      },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });
  }

  async getActivityStats() {
    const [
      totalLogs,
      byAction,
      byEntityType,
      recentActivity,
    ] = await Promise.all([
      this.prisma.issueActivityLog.count(),
      this.prisma.issueActivityLog.groupBy({
        by: ['action'],
        _count: { id: true },
      }),
      this.prisma.issueActivityLog.groupBy({
        by: ['entityType'],
        _count: { id: true },
      }),
      this.prisma.issueActivityLog.findMany({
        take: 10,
        include: {
          user: { select: { id: true, firstName: true, lastName: true, email: true } },
          issue: { select: { id: true, trackingNumber: true, title: true } },
        },
        orderBy: { createdAt: 'desc' },
      }),
    ]);

    return {
      totalLogs,
      byAction,
      byEntityType,
      recentActivity,
    };
  }
}
