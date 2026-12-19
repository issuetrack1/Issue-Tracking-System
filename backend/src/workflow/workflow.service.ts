import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { IssueStatus, ApprovalDecision, IssuePriority } from '@prisma/client';

@Injectable()
export class WorkflowService {
  constructor(private prisma: PrismaService) {}

  async reviewIssue(issueId: string, userId: string, remarks?: string) {
    const issue = await this.prisma.issue.findUnique({ where: { id: issueId } });
    if (!issue) throw new NotFoundException('Issue not found');

    if (issue.status !== IssueStatus.SUBMITTED) {
      throw new BadRequestException('Issue is not in SUBMITTED status');
    }

    const updatedIssue = await this.prisma.issue.update({
      where: { id: issueId },
      data: {
        status: IssueStatus.UNDER_REVIEW,
        reviewedById: userId,
      },
    });

    await this.createStatusHistory(issueId, IssueStatus.SUBMITTED, IssueStatus.UNDER_REVIEW, userId, remarks);
    await this.createApproval(issueId, userId, ApprovalDecision.APPROVED, remarks);

    return updatedIssue;
  }

  async returnIssue(issueId: string, userId: string, reason: string) {
    const issue = await this.prisma.issue.findUnique({ where: { id: issueId } });
    if (!issue) throw new NotFoundException('Issue not found');

    if (!([IssueStatus.SUBMITTED, IssueStatus.UNDER_REVIEW] as IssueStatus[]).includes(issue.status)) {
      throw new BadRequestException('Issue cannot be returned at this stage');
    }

    const updatedIssue = await this.prisma.issue.update({
      where: { id: issueId },
      data: {
        status: IssueStatus.RETURNED,
      },
    });

    await this.createStatusHistory(issueId, issue.status, IssueStatus.RETURNED, userId, reason);
    await this.createApproval(issueId, userId, ApprovalDecision.CLARIFICATION_REQUESTED, reason);

    return updatedIssue;
  }

  async forwardToManager(issueId: string, userId: string, remarks?: string) {
    const issue = await this.prisma.issue.findUnique({ where: { id: issueId } });
    if (!issue) throw new NotFoundException('Issue not found');

    if (issue.status !== IssueStatus.UNDER_REVIEW) {
      throw new BadRequestException('Issue must be under review to forward');
    }

    const updatedIssue = await this.prisma.issue.update({
      where: { id: issueId },
      data: {
        status: IssueStatus.FORWARDED_TO_MANAGER,
      },
    });

    await this.createStatusHistory(issueId, IssueStatus.UNDER_REVIEW, IssueStatus.FORWARDED_TO_MANAGER, userId, remarks);

    return updatedIssue;
  }

  async approveIssue(issueId: string, userId: string, remarks?: string) {
    const issue = await this.prisma.issue.findUnique({ where: { id: issueId } });
    if (!issue) throw new NotFoundException('Issue not found');

    if (issue.status !== IssueStatus.FORWARDED_TO_MANAGER) {
      throw new BadRequestException('Issue must be forwarded to manager for approval');
    }

    const updatedIssue = await this.prisma.issue.update({
      where: { id: issueId },
      data: {
        status: IssueStatus.APPROVED,
        approvedById: userId,
      },
    });

    await this.createStatusHistory(issueId, IssueStatus.FORWARDED_TO_MANAGER, IssueStatus.APPROVED, userId, remarks);
    await this.createApproval(issueId, userId, ApprovalDecision.APPROVED, remarks);

    return updatedIssue;
  }

  async rejectIssue(issueId: string, userId: string, reason: string) {
    const issue = await this.prisma.issue.findUnique({ where: { id: issueId } });
    if (!issue) throw new NotFoundException('Issue not found');

    if (!([IssueStatus.FORWARDED_TO_MANAGER, IssueStatus.UNDER_REVIEW] as IssueStatus[]).includes(issue.status)) {
      throw new BadRequestException('Issue cannot be rejected at this stage');
    }

    const updatedIssue = await this.prisma.issue.update({
      where: { id: issueId },
      data: {
        status: IssueStatus.REJECTED,
        approvedById: userId,
      },
    });

    await this.createStatusHistory(issueId, issue.status, IssueStatus.REJECTED, userId, reason);
    await this.createApproval(issueId, userId, ApprovalDecision.REJECTED, reason);

    return updatedIssue;
  }

  async assignIssue(issueId: string, userId: string, assignedToId: string, remarks?: string) {
    const issue = await this.prisma.issue.findUnique({ where: { id: issueId } });
    if (!issue) throw new NotFoundException('Issue not found');

    if (issue.status !== IssueStatus.APPROVED) {
      throw new BadRequestException('Issue must be approved before assignment');
    }

    const updatedIssue = await this.prisma.issue.update({
      where: { id: issueId },
      data: {
        status: IssueStatus.ASSIGNED,
        assignedToId,
      },
    });

    await this.createStatusHistory(issueId, IssueStatus.APPROVED, IssueStatus.ASSIGNED, userId, remarks);

    return updatedIssue;
  }

  async startDevelopment(issueId: string, userId: string) {
    const issue = await this.prisma.issue.findUnique({ where: { id: issueId } });
    if (!issue) throw new NotFoundException('Issue not found');

    if (issue.status !== IssueStatus.ASSIGNED) {
      throw new BadRequestException('Issue must be assigned before development can start');
    }

    const updatedIssue = await this.prisma.issue.update({
      where: { id: issueId },
      data: {
        status: IssueStatus.UNDER_DEVELOPMENT,
        developmentStatus: 'IN_PROGRESS',
      },
    });

    await this.createStatusHistory(issueId, IssueStatus.ASSIGNED, IssueStatus.UNDER_DEVELOPMENT, userId, 'Development started');

    return updatedIssue;
  }

  async submitForVerification(issueId: string, userId: string, remarks?: string) {
    const issue = await this.prisma.issue.findUnique({ where: { id: issueId } });
    if (!issue) throw new NotFoundException('Issue not found');

    if (issue.status !== IssueStatus.UNDER_DEVELOPMENT) {
      throw new BadRequestException('Issue must be under development to submit for verification');
    }

    const updatedIssue = await this.prisma.issue.update({
      where: { id: issueId },
      data: {
        status: IssueStatus.UNDER_VERIFICATION,
      },
    });

    await this.createStatusHistory(issueId, IssueStatus.UNDER_DEVELOPMENT, IssueStatus.UNDER_VERIFICATION, userId, remarks);

    return updatedIssue;
  }

  async returnForCorrection(issueId: string, userId: string, reason: string) {
    const issue = await this.prisma.issue.findUnique({ where: { id: issueId } });
    if (!issue) throw new NotFoundException('Issue not found');

    if (issue.status !== IssueStatus.UNDER_VERIFICATION) {
      throw new BadRequestException('Issue must be under verification to return for correction');
    }

    const updatedIssue = await this.prisma.issue.update({
      where: { id: issueId },
      data: {
        status: IssueStatus.RETURNED_FOR_CORRECTION,
      },
    });

    await this.createStatusHistory(issueId, IssueStatus.UNDER_VERIFICATION, IssueStatus.RETURNED_FOR_CORRECTION, userId, reason);

    return updatedIssue;
  }

  async completeIssue(issueId: string, userId: string, remarks?: string) {
    const issue = await this.prisma.issue.findUnique({ where: { id: issueId } });
    if (!issue) throw new NotFoundException('Issue not found');

    if (issue.status !== IssueStatus.UNDER_VERIFICATION) {
      throw new BadRequestException('Issue must be under verification to complete');
    }

    const updatedIssue = await this.prisma.issue.update({
      where: { id: issueId },
      data: {
        status: IssueStatus.COMPLETED,
        actualCompletionDate: new Date(),
      },
    });

    await this.createStatusHistory(issueId, IssueStatus.UNDER_VERIFICATION, IssueStatus.COMPLETED, userId, remarks);

    return updatedIssue;
  }

  async closeIssue(issueId: string, userId: string, remarks?: string) {
    const issue = await this.prisma.issue.findUnique({ where: { id: issueId } });
    if (!issue) throw new NotFoundException('Issue not found');

    if (issue.status !== IssueStatus.COMPLETED) {
      throw new BadRequestException('Issue must be completed before closing');
    }

    const updatedIssue = await this.prisma.issue.update({
      where: { id: issueId },
      data: {
        status: IssueStatus.CLOSED,
      },
    });

    await this.createStatusHistory(issueId, IssueStatus.COMPLETED, IssueStatus.CLOSED, userId, remarks);

    return updatedIssue;
  }

  async reopenIssue(issueId: string, userId: string, reason: string) {
    const issue = await this.prisma.issue.findUnique({ where: { id: issueId } });
    if (!issue) throw new NotFoundException('Issue not found');

    if (!([IssueStatus.COMPLETED, IssueStatus.CLOSED] as IssueStatus[]).includes(issue.status)) {
      throw new BadRequestException('Only completed or closed issues can be reopened');
    }

    const updatedIssue = await this.prisma.issue.update({
      where: { id: issueId },
      data: {
        status: IssueStatus.UNDER_DEVELOPMENT,
        isReopened: true,
        reopenReason: reason,
      },
    });

    await this.createStatusHistory(issueId, issue.status, IssueStatus.UNDER_DEVELOPMENT, userId, `Reopened: ${reason}`);

    return updatedIssue;
  }

  private async createStatusHistory(
    issueId: string,
    fromStatus: IssueStatus,
    toStatus: IssueStatus,
    changedById: string,
    reason?: string,
  ) {
    return this.prisma.issueStatusHistory.create({
      data: {
        issueId,
        fromStatus,
        toStatus,
        changedById,
        reason,
      },
    });
  }

  private async createApproval(
    issueId: string,
    userId: string,
    decision: ApprovalDecision,
    remarks?: string,
  ) {
    return this.prisma.issueApproval.create({
      data: {
        issueId,
        userId,
        decision,
        remarks,
      },
    });
  }
}
