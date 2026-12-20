import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { VerificationResult, IssueStatus } from '@prisma/client';

@Injectable()
export class VerificationService {
  constructor(private prisma: PrismaService) {}

  async createVerification(issueId: string, userId: string, data: any) {
    const issue = await this.prisma.issue.findUnique({ where: { id: issueId } });
    if (!issue) throw new NotFoundException('Issue not found');

    if (issue.status !== IssueStatus.UNDER_VERIFICATION) {
      throw new BadRequestException('Issue must be under verification');
    }

    const verification = await this.prisma.issueVerification.create({
      data: {
        issueId,
        verifiedById: userId,
        result: data.result,
        comments: data.comments,
        testingEvidence: data.testingEvidence,
      },
      include: {
        verifiedBy: { select: { id: true, firstName: true, lastName: true } },
      },
    });

    return verification;
  }

  async getVerifications(issueId: string) {
    return this.prisma.issueVerification.findMany({
      where: { issueId },
      include: {
        verifiedBy: { select: { id: true, firstName: true, lastName: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async verifySolution(issueId: string, userId: string, result: VerificationResult, comments?: string, testingEvidence?: string) {
    const verification = await this.createVerification(issueId, userId, {
      result,
      comments,
      testingEvidence,
    });

    if (result === VerificationResult.PASSED) {
      await this.prisma.issue.update({
        where: { id: issueId },
        data: { status: IssueStatus.VERIFIED },
      });
    } else if (result === VerificationResult.NEEDS_CORRECTION) {
      await this.prisma.issue.update({
        where: { id: issueId },
        data: { status: IssueStatus.REOPENED },
      });
    }

    return verification;
  }

  async submitForInstitutionalVerification(issueId: string, userId: string) {
    const issue = await this.prisma.issue.findUnique({ where: { id: issueId } });
    if (!issue) throw new NotFoundException('Issue not found');

    if (issue.status !== IssueStatus.VERIFIED) {
      throw new BadRequestException('Issue must be verified before institutional verification');
    }

    // Update issue status to under verification for institutional verification
    await this.prisma.issue.update({
      where: { id: issueId },
      data: { status: IssueStatus.UNDER_VERIFICATION },
    });

    return { message: 'Issue submitted for institutional verification' };
  }

  async institutionalVerification(issueId: string, userId: string, result: VerificationResult, comments?: string, testingEvidence?: string) {
    const issue = await this.prisma.issue.findUnique({ where: { id: issueId } });
    if (!issue) throw new NotFoundException('Issue not found');

    if (issue.status !== IssueStatus.UNDER_VERIFICATION) {
      throw new BadRequestException('Issue must be under verification');
    }

    // Check if user is institution head or authorized representative
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { role: true },
    });

    if (!user || !['INSTITUTION_HEAD', 'INSTITUTION_USER'].includes(user.role.name)) {
      throw new BadRequestException('Only institution head or authorized representative can perform institutional verification');
    }

    const verification = await this.prisma.issueVerification.create({
      data: {
        issueId,
        verifiedById: userId,
        result,
        comments,
        testingEvidence,
      },
      include: {
        verifiedBy: { select: { id: true, firstName: true, lastName: true } },
      },
    });

    if (result === VerificationResult.PASSED) {
      await this.prisma.issue.update({
        where: { id: issueId },
        data: { status: IssueStatus.CLOSED },
      });
    } else if (result === VerificationResult.NEEDS_CORRECTION) {
      await this.prisma.issue.update({
        where: { id: issueId },
        data: { status: IssueStatus.REOPENED },
      });
    }

    return verification;
  }

  async getVerificationHistory(issueId: string) {
    return this.prisma.issueVerification.findMany({
      where: { issueId },
      include: {
        verifiedBy: { select: { id: true, firstName: true, lastName: true, email: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getVerificationStats() {
    const [total, passed, needsCorrection, failed] = await Promise.all([
      this.prisma.issueVerification.count(),
      this.prisma.issueVerification.count({ where: { result: VerificationResult.PASSED } }),
      this.prisma.issueVerification.count({ where: { result: VerificationResult.NEEDS_CORRECTION } }),
      this.prisma.issueVerification.count({ where: { result: VerificationResult.FAILED } }),
    ]);

    return {
      total,
      passed,
      needsCorrection,
      failed,
      passRate: total > 0 ? ((passed / total) * 100).toFixed(2) : 0,
    };
  }
}
