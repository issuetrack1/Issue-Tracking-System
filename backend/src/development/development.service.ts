import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { DevelopmentStatus } from '@prisma/client';

@Injectable()
export class DevelopmentService {
  constructor(private prisma: PrismaService) {}

  async updateProgress(issueId: string, userId: string, data: any) {
    const issue = await this.prisma.issue.findUnique({ where: { id: issueId } });
    if (!issue) throw new NotFoundException('Issue not found');

    if (issue.assignedToId !== userId) {
      throw new BadRequestException('You are not assigned to this issue');
    }

    const progress = await this.prisma.issueProgress.create({
      data: {
        issueId,
        userId,
        developmentStatus: data.developmentStatus,
        progressPercentage: data.progressPercentage,
        workCompleted: data.workCompleted,
        remainingTasks: data.remainingTasks,
        challenges: data.challenges,
        delayReason: data.delayReason,
        expectedCompletionDate: data.expectedCompletionDate ? new Date(data.expectedCompletionDate) : null,
        developmentStartDate: data.developmentStartDate ? new Date(data.developmentStartDate) : null,
        actualCompletionDate: data.actualCompletionDate ? new Date(data.actualCompletionDate) : null,
        testingResults: data.testingResults,
        implementationEvidence: data.implementationEvidence,
        remarks: data.remarks,
      },
      include: {
        user: { select: { id: true, firstName: true, lastName: true } },
      },
    });

    await this.prisma.issue.update({
      where: { id: issueId },
      data: {
        developmentStatus: data.developmentStatus,
        progressPercentage: data.progressPercentage,
      },
    });

    return progress;
  }

  async getProgressHistory(issueId: string) {
    return this.prisma.issueProgress.findMany({
      where: { issueId },
      include: {
        user: { select: { id: true, firstName: true, lastName: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getLatestProgress(issueId: string) {
    return this.prisma.issueProgress.findFirst({
      where: { issueId },
      include: {
        user: { select: { id: true, firstName: true, lastName: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async markNotStarted(issueId: string, userId: string, reason: string, expectedStartDate: Date) {
    return this.updateProgress(issueId, userId, {
      developmentStatus: DevelopmentStatus.NOT_STARTED,
      progressPercentage: 0,
      delayReason: reason,
      expectedCompletionDate: expectedStartDate,
    });
  }

  async markInProgress(issueId: string, userId: string, data: any) {
    return this.updateProgress(issueId, userId, {
      ...data,
      developmentStatus: DevelopmentStatus.IN_PROGRESS,
    });
  }

  async markCompleted(issueId: string, userId: string, data: any) {
    return this.updateProgress(issueId, userId, {
      ...data,
      developmentStatus: DevelopmentStatus.COMPLETED,
      progressPercentage: 100,
      actualCompletionDate: new Date(),
    });
  }
}
