import { Injectable, NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common';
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

  async requestClarification(issueId: string, userId: string, reason: string) {
    const issue = await this.prisma.issue.findUnique({ where: { id: issueId } });
    if (!issue) throw new NotFoundException('Issue not found');

    if (!([IssueStatus.SUBMITTED, IssueStatus.UNDER_REVIEW] as IssueStatus[]).includes(issue.status)) {
      throw new BadRequestException('Issue cannot request clarification at this stage');
    }

    const updatedIssue = await this.prisma.issue.update({
      where: { id: issueId },
      data: {
        status: IssueStatus.CLARIFICATION_REQUESTED,
      },
    });

    await this.createStatusHistory(issueId, issue.status, IssueStatus.CLARIFICATION_REQUESTED, userId, reason);
    await this.createApproval(issueId, userId, ApprovalDecision.CLARIFICATION_REQUESTED, reason);

    return updatedIssue;
  }

  async approveIssue(issueId: string, userId: string, remarks?: string) {
    const issue = await this.prisma.issue.findUnique({ where: { id: issueId } });
    if (!issue) throw new NotFoundException('Issue not found');

    if (issue.status !== IssueStatus.UNDER_REVIEW) {
      throw new BadRequestException('Issue must be under review for approval');
    }

    const updatedIssue = await this.prisma.issue.update({
      where: { id: issueId },
      data: {
        status: IssueStatus.APPROVED,
        approvedById: userId,
      },
    });

    await this.createStatusHistory(issueId, IssueStatus.UNDER_REVIEW, IssueStatus.APPROVED, userId, remarks);
    await this.createApproval(issueId, userId, ApprovalDecision.APPROVED, remarks);

    return updatedIssue;
  }

  async rejectIssue(issueId: string, userId: string, reason: string) {
    const issue = await this.prisma.issue.findUnique({ where: { id: issueId } });
    if (!issue) throw new NotFoundException('Issue not found');

    if (!([IssueStatus.UNDER_REVIEW, IssueStatus.CLARIFICATION_REQUESTED] as IssueStatus[]).includes(issue.status)) {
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

  async institutionApproveIssue(issueId: string, userId: string, remarks?: string) {
    const issue = await this.prisma.issue.findUnique({ where: { id: issueId } });
    if (!issue) throw new NotFoundException('Issue not found');

    if (issue.status !== IssueStatus.PENDING_INSTITUTION_APPROVAL) {
      throw new BadRequestException('Issue is not pending institution approval');
    }

    await this.assertInstitutionHeadAccess(issue.institutionId, userId);

    const updatedIssue = await this.prisma.issue.update({
      where: { id: issueId },
      data: {
        status: IssueStatus.SUBMITTED,
      },
    });

    await this.createStatusHistory(issueId, IssueStatus.PENDING_INSTITUTION_APPROVAL, IssueStatus.SUBMITTED, userId, remarks || 'Approved by institution head');
    await this.createApproval(issueId, userId, ApprovalDecision.APPROVED, remarks);

    return updatedIssue;
  }

  async institutionRejectIssue(issueId: string, userId: string, reason: string) {
    const issue = await this.prisma.issue.findUnique({ where: { id: issueId } });
    if (!issue) throw new NotFoundException('Issue not found');

    if (issue.status !== IssueStatus.PENDING_INSTITUTION_APPROVAL) {
      throw new BadRequestException('Issue is not pending institution approval');
    }

    await this.assertInstitutionHeadAccess(issue.institutionId, userId);

    const updatedIssue = await this.prisma.issue.update({
      where: { id: issueId },
      data: {
        status: IssueStatus.REJECTED,
      },
    });

    await this.createStatusHistory(issueId, IssueStatus.PENDING_INSTITUTION_APPROVAL, IssueStatus.REJECTED, userId, reason);
    await this.createApproval(issueId, userId, ApprovalDecision.REJECTED, reason);

    return updatedIssue;
  }

  private async assertInstitutionHeadAccess(institutionId: string, userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { role: true },
    });
    if (!user) throw new NotFoundException('User not found');
    if (user.role?.name === 'SYSTEM_ADMIN') return;
    if (user.role?.name !== 'INSTITUTION_HEAD' || user.institutionId !== institutionId) {
      throw new ForbiddenException('Only the institution head of this institution can approve its issues');
    }
  }

  async assignIssue(issueId: string, userId: string, assignedToId: string, teamName?: string, deadline?: Date, remarks?: string) {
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

    // Create assignment record
    await this.prisma.issueAssignment.create({
      data: {
        issueId,
        assignedToId,
        assignedById: userId,
        teamName,
        deadline,
        status: 'PENDING',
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
        status: IssueStatus.UNDER_IMPLEMENTATION,
        developmentStatus: 'IN_PROGRESS',
      },
    });

    await this.createStatusHistory(issueId, IssueStatus.ASSIGNED, IssueStatus.UNDER_IMPLEMENTATION, userId, 'Development started');

    return updatedIssue;
  }

  async submitForVerification(issueId: string, userId: string, remarks?: string) {
    const issue = await this.prisma.issue.findUnique({ where: { id: issueId } });
    if (!issue) throw new NotFoundException('Issue not found');

    if (issue.status !== IssueStatus.UNDER_IMPLEMENTATION) {
      throw new BadRequestException('Issue must be under implementation before verification');
    }

    const updatedIssue = await this.prisma.issue.update({
      where: { id: issueId },
      data: {
        status: IssueStatus.UNDER_VERIFICATION,
      },
    });

    await this.createStatusHistory(issueId, IssueStatus.UNDER_IMPLEMENTATION, IssueStatus.UNDER_VERIFICATION, userId, remarks);

    return updatedIssue;
  }

  async verifyIssue(issueId: string, userId: string, result: 'PASSED' | 'FAILED' | 'NEEDS_CORRECTION', comments?: string, testingEvidence?: string) {
    const issue = await this.prisma.issue.findUnique({ where: { id: issueId } });
    if (!issue) throw new NotFoundException('Issue not found');

    if (issue.status !== IssueStatus.UNDER_VERIFICATION) {
      throw new BadRequestException('Issue must be under verification');
    }

    const updatedIssue = await this.prisma.issue.update({
      where: { id: issueId },
      data: {
        status: result === 'PASSED' ? IssueStatus.VERIFIED : IssueStatus.UNDER_IMPLEMENTATION,
      },
    });

    // Create verification record
    await this.prisma.issueVerification.create({
      data: {
        issueId,
        verifiedById: userId,
        result,
        comments,
        testingEvidence,
      },
    });

    await this.createStatusHistory(issueId, IssueStatus.UNDER_VERIFICATION, updatedIssue.status, userId, comments);

    return updatedIssue;
  }

  async closeIssue(issueId: string, userId: string, remarks?: string) {
    const issue = await this.prisma.issue.findUnique({ where: { id: issueId } });
    if (!issue) throw new NotFoundException('Issue not found');

    if (issue.status !== IssueStatus.VERIFIED) {
      throw new BadRequestException('Issue must be verified before closing');
    }

    const updatedIssue = await this.prisma.issue.update({
      where: { id: issueId },
      data: {
        status: IssueStatus.CLOSED,
        actualCompletionDate: new Date(),
      },
    });

    await this.createStatusHistory(issueId, IssueStatus.VERIFIED, IssueStatus.CLOSED, userId, remarks);

    return updatedIssue;
  }

  async reopenIssue(issueId: string, userId: string, reason: string) {
    const issue = await this.prisma.issue.findUnique({ where: { id: issueId } });
    if (!issue) throw new NotFoundException('Issue not found');

    if (!([IssueStatus.VERIFIED, IssueStatus.CLOSED] as IssueStatus[]).includes(issue.status)) {
      throw new BadRequestException('Only verified or closed issues can be reopened');
    }

    const updatedIssue = await this.prisma.issue.update({
      where: { id: issueId },
      data: {
        status: IssueStatus.REOPENED,
        isReopened: true,
        reopenReason: reason,
      },
    });

    await this.createStatusHistory(issueId, issue.status, IssueStatus.REOPENED, userId, `Reopened: ${reason}`);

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
