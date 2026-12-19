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
        data: { status: IssueStatus.COMPLETED },
      });
    } else if (result === VerificationResult.NEEDS_CORRECTION) {
      await this.prisma.issue.update({
        where: { id: issueId },
        data: { status: IssueStatus.RETURNED_FOR_CORRECTION },
      });
    }

    return verification;
  }
}
