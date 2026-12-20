import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { TestingStatus, TestingOutcome } from '@prisma/client';

@Injectable()
export class TestingService {
  constructor(private prisma: PrismaService) {}

  async createTesting(issueId: string, testedById: string, data: any) {
    const issue = await this.prisma.issue.findUnique({ where: { id: issueId } });
    if (!issue) throw new NotFoundException('Issue not found');

    if (issue.status !== 'IMPLEMENTATION_COMPLETED') {
      throw new BadRequestException('Implementation must be completed before testing');
    }

    const testing = await this.prisma.issueTesting.create({
      data: {
        issueId,
        testedById,
        status: TestingStatus.IN_PROGRESS,
        testDate: data.testDate ? new Date(data.testDate) : new Date(),
        testCases: data.testCases,
        expectedResult: data.expectedResult,
        actualResult: data.actualResult,
        outcome: data.outcome,
        failureDescription: data.failureDescription,
        testingEvidence: data.testingEvidence,
        remarks: data.remarks,
      },
      include: {
        testedBy: { select: { id: true, firstName: true, lastName: true, email: true } },
        issue: { select: { id: true, trackingNumber: true, title: true } },
      },
    });

    // Update issue status
    await this.prisma.issue.update({
      where: { id: issueId },
      data: {
        status: 'UNDER_TESTING',
      },
    });

    return testing;
  }

  async getTestingById(id: string) {
    const testing = await this.prisma.issueTesting.findUnique({
      where: { id },
      include: {
        testedBy: { select: { id: true, firstName: true, lastName: true, email: true } },
        issue: {
          select: {
            id: true,
            trackingNumber: true,
            title: true,
            status: true,
            priority: true,
            institution: { select: { name: true } },
            module: { select: { name: true } },
          },
        },
      },
    });

    if (!testing) throw new NotFoundException('Testing not found');
    return testing;
  }

  async getTestingByIssue(issueId: string) {
    return this.prisma.issueTesting.findMany({
      where: { issueId },
      include: {
        testedBy: { select: { id: true, firstName: true, lastName: true, email: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getTestingByUser(userId: string, status?: TestingStatus) {
    const where: any = { testedById: userId };
    if (status) where.status = status;

    return this.prisma.issueTesting.findMany({
      where,
      include: {
        issue: {
          select: {
            id: true,
            trackingNumber: true,
            title: true,
            status: true,
            priority: true,
            institution: { select: { name: true } },
            module: { select: { name: true } },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async updateTesting(id: string, data: any) {
    const testing = await this.prisma.issueTesting.findUnique({ where: { id } });
    if (!testing) throw new NotFoundException('Testing not found');

    const updatedTesting = await this.prisma.issueTesting.update({
      where: { id },
      data: {
        testDate: data.testDate ? new Date(data.testDate) : null,
        testCases: data.testCases,
        expectedResult: data.expectedResult,
        actualResult: data.actualResult,
        outcome: data.outcome,
        failureDescription: data.failureDescription,
        testingEvidence: data.testingEvidence,
        remarks: data.remarks,
      },
      include: {
        testedBy: { select: { id: true, firstName: true, lastName: true, email: true } },
        issue: { select: { id: true, trackingNumber: true, title: true } },
      },
    });

    return updatedTesting;
  }

  async completeTesting(id: string, userId: string) {
    const testing = await this.prisma.issueTesting.findUnique({ where: { id } });
    if (!testing) throw new NotFoundException('Testing not found');

    if (testing.testedById !== userId) {
      throw new BadRequestException('You are not the tester for this issue');
    }

    if (testing.status !== TestingStatus.IN_PROGRESS) {
      throw new BadRequestException('Testing is not in progress');
    }

    const updatedTesting = await this.prisma.issueTesting.update({
      where: { id },
      data: {
        status: TestingStatus.COMPLETED,
      },
      include: {
        testedBy: { select: { id: true, firstName: true, lastName: true, email: true } },
        issue: { select: { id: true, trackingNumber: true, title: true } },
      },
    });

    // Update issue status
    await this.prisma.issue.update({
      where: { id: testing.issueId },
      data: {
        status: 'TESTING_COMPLETED',
      },
    });

    return updatedTesting;
  }

  async failTesting(id: string, userId: string, failureDescription: string) {
    const testing = await this.prisma.issueTesting.findUnique({ where: { id } });
    if (!testing) throw new NotFoundException('Testing not found');

    if (testing.testedById !== userId) {
      throw new BadRequestException('You are not the tester for this issue');
    }

    if (testing.status !== TestingStatus.IN_PROGRESS) {
      throw new BadRequestException('Testing is not in progress');
    }

    const updatedTesting = await this.prisma.issueTesting.update({
      where: { id },
      data: {
        status: TestingStatus.FAILED,
        outcome: TestingOutcome.FAILED,
        failureDescription,
      },
      include: {
        testedBy: { select: { id: true, firstName: true, lastName: true, email: true } },
        issue: { select: { id: true, trackingNumber: true, title: true } },
      },
    });

    // Update issue status back to implementation
    await this.prisma.issue.update({
      where: { id: testing.issueId },
      data: {
        status: 'UNDER_IMPLEMENTATION',
      },
    });

    return updatedTesting;
  }

  async getTestingStats(userId?: string) {
    const where: any = {};
    if (userId) where.testedById = userId;

    const [total, notStarted, inProgress, completed, failed] = await Promise.all([
      this.prisma.issueTesting.count({ where }),
      this.prisma.issueTesting.count({ where: { ...where, status: TestingStatus.NOT_STARTED } }),
      this.prisma.issueTesting.count({ where: { ...where, status: TestingStatus.IN_PROGRESS } }),
      this.prisma.issueTesting.count({ where: { ...where, status: TestingStatus.COMPLETED } }),
      this.prisma.issueTesting.count({ where: { ...where, status: TestingStatus.FAILED } }),
    ]);

    return { total, notStarted, inProgress, completed, failed };
  }
}
