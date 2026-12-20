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

  async startInvestigation(issueId: string, userId: string) {
    const issue = await this.prisma.issue.findUnique({ where: { id: issueId } });
    if (!issue) throw new NotFoundException('Issue not found');

    if (issue.status !== IssueStatus.ASSIGNED) {
      throw new BadRequestException('Issue must be assigned before investigation can start');
    }

    const updatedIssue = await this.prisma.issue.update({
      where: { id: issueId },
      data: {
        status: IssueStatus.UNDER_INVESTIGATION,
        developmentStatus: 'IN_PROGRESS',
      },
    });

    // Create investigation record
    await this.prisma.issueInvestigation.create({
      data: {
        issueId,
        investigatorId: userId,
        status: 'IN_PROGRESS',
        startedAt: new Date(),
      },
    });

    await this.createStatusHistory(issueId, IssueStatus.ASSIGNED, IssueStatus.UNDER_INVESTIGATION, userId, 'Investigation started');

    return updatedIssue;
  }

  async completeInvestigation(issueId: string, userId: string, investigationData: any) {
    const issue = await this.prisma.issue.findUnique({ where: { id: issueId } });
    if (!issue) throw new NotFoundException('Issue not found');

    if (issue.status !== IssueStatus.UNDER_INVESTIGATION) {
      throw new BadRequestException('Issue must be under investigation to complete');
    }

    const updatedIssue = await this.prisma.issue.update({
      where: { id: issueId },
      data: {
        status: IssueStatus.INVESTIGATION_COMPLETED,
      },
    });

    // Update investigation record
    await this.prisma.issueInvestigation.updateMany({
      where: { issueId, investigatorId: userId },
      data: {
        status: 'COMPLETED',
        rootCause: investigationData.rootCause,
        findings: investigationData.findings,
        affectedModules: investigationData.affectedModules,
        proposedSolution: investigationData.proposedSolution,
        requiredResources: investigationData.requiredResources,
        estimatedCompletion: investigationData.estimatedCompletion ? new Date(investigationData.estimatedCompletion) : null,
        investigationReport: investigationData.investigationReport,
        evidence: investigationData.evidence,
        completedAt: new Date(),
      },
    });

    await this.createStatusHistory(issueId, IssueStatus.UNDER_INVESTIGATION, IssueStatus.INVESTIGATION_COMPLETED, userId, 'Investigation completed');

    return updatedIssue;
  }

  async startImplementation(issueId: string, userId: string) {
    const issue = await this.prisma.issue.findUnique({ where: { id: issueId } });
    if (!issue) throw new NotFoundException('Issue not found');

    if (issue.status !== IssueStatus.INVESTIGATION_COMPLETED) {
      throw new BadRequestException('Investigation must be completed before implementation');
    }

    const updatedIssue = await this.prisma.issue.update({
      where: { id: issueId },
      data: {
        status: IssueStatus.UNDER_IMPLEMENTATION,
      },
    });

    // Create resolution record
    await this.prisma.issueResolution.create({
      data: {
        issueId,
        resolvedById: userId,
        status: 'IN_PROGRESS',
      },
    });

    await this.createStatusHistory(issueId, IssueStatus.INVESTIGATION_COMPLETED, IssueStatus.UNDER_IMPLEMENTATION, userId, 'Implementation started');

    return updatedIssue;
  }

  async completeImplementation(issueId: string, userId: string, implementationData: any) {
    const issue = await this.prisma.issue.findUnique({ where: { id: issueId } });
    if (!issue) throw new NotFoundException('Issue not found');

    if (issue.status !== IssueStatus.UNDER_IMPLEMENTATION) {
      throw new BadRequestException('Issue must be under implementation to complete');
    }

    const updatedIssue = await this.prisma.issue.update({
      where: { id: issueId },
      data: {
        status: IssueStatus.IMPLEMENTATION_COMPLETED,
      },
    });

    // Update resolution record
    await this.prisma.issueResolution.updateMany({
      where: { issueId, resolvedById: userId },
      data: {
        status: 'COMPLETED',
        solutionDescription: implementationData.solutionDescription,
        implementationNotes: implementationData.implementationNotes,
        implementationDate: implementationData.implementationDate ? new Date(implementationData.implementationDate) : new Date(),
        releaseReference: implementationData.releaseReference,
        deploymentNotes: implementationData.deploymentNotes,
        businessJustification: implementationData.businessJustification,
        technicalFeasibility: implementationData.technicalFeasibility,
        estimatedEffort: implementationData.estimatedEffort,
        dependencies: implementationData.dependencies,
        risks: implementationData.risks,
      },
    });

    await this.createStatusHistory(issueId, IssueStatus.UNDER_IMPLEMENTATION, IssueStatus.IMPLEMENTATION_COMPLETED, userId, 'Implementation completed');

    return updatedIssue;
  }

  async startTesting(issueId: string, userId: string) {
    const issue = await this.prisma.issue.findUnique({ where: { id: issueId } });
    if (!issue) throw new NotFoundException('Issue not found');

    if (issue.status !== IssueStatus.IMPLEMENTATION_COMPLETED) {
      throw new BadRequestException('Implementation must be completed before testing');
    }

    const updatedIssue = await this.prisma.issue.update({
      where: { id: issueId },
      data: {
        status: IssueStatus.UNDER_TESTING,
      },
    });

    // Create testing record
    await this.prisma.issueTesting.create({
      data: {
        issueId,
        testedById: userId,
        status: 'IN_PROGRESS',
      },
    });

    await this.createStatusHistory(issueId, IssueStatus.IMPLEMENTATION_COMPLETED, IssueStatus.UNDER_TESTING, userId, 'Testing started');

    return updatedIssue;
  }

  async completeTesting(issueId: string, userId: string, testingData: any) {
    const issue = await this.prisma.issue.findUnique({ where: { id: issueId } });
    if (!issue) throw new NotFoundException('Issue not found');

    if (issue.status !== IssueStatus.UNDER_TESTING) {
      throw new BadRequestException('Issue must be under testing to complete');
    }

    const updatedIssue = await this.prisma.issue.update({
      where: { id: issueId },
      data: {
        status: IssueStatus.TESTING_COMPLETED,
      },
    });

    // Update testing record
    await this.prisma.issueTesting.updateMany({
      where: { issueId, testedById: userId },
      data: {
        status: 'COMPLETED',
        testDate: testingData.testDate ? new Date(testingData.testDate) : new Date(),
        testCases: testingData.testCases,
        expectedResult: testingData.expectedResult,
        actualResult: testingData.actualResult,
        outcome: testingData.outcome,
        failureDescription: testingData.failureDescription,
        testingEvidence: testingData.testingEvidence,
        remarks: testingData.remarks,
      },
    });

    await this.createStatusHistory(issueId, IssueStatus.UNDER_TESTING, IssueStatus.TESTING_COMPLETED, userId, 'Testing completed');

    return updatedIssue;
  }

  async submitForVerification(issueId: string, userId: string, remarks?: string) {
    const issue = await this.prisma.issue.findUnique({ where: { id: issueId } });
    if (!issue) throw new NotFoundException('Issue not found');

    if (issue.status !== IssueStatus.TESTING_COMPLETED) {
      throw new BadRequestException('Testing must be completed before verification');
    }

    const updatedIssue = await this.prisma.issue.update({
      where: { id: issueId },
      data: {
        status: IssueStatus.UNDER_VERIFICATION,
      },
    });

    await this.createStatusHistory(issueId, IssueStatus.TESTING_COMPLETED, IssueStatus.UNDER_VERIFICATION, userId, remarks);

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
