import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { InvestigationStatus } from '@prisma/client';

@Injectable()
export class InvestigationsService {
  constructor(private prisma: PrismaService) {}

  async createInvestigation(issueId: string, investigatorId: string, data: any) {
    const issue = await this.prisma.issue.findUnique({ where: { id: issueId } });
    if (!issue) throw new NotFoundException('Issue not found');

    if (issue.status !== 'ASSIGNED') {
      throw new BadRequestException('Issue must be assigned before investigation');
    }

    const investigation = await this.prisma.issueInvestigation.create({
      data: {
        issueId,
        investigatorId,
        status: InvestigationStatus.IN_PROGRESS,
        startedAt: new Date(),
        rootCause: data.rootCause,
        findings: data.findings,
        affectedModules: data.affectedModules,
        proposedSolution: data.proposedSolution,
        requiredResources: data.requiredResources,
        estimatedCompletion: data.estimatedCompletion ? new Date(data.estimatedCompletion) : null,
        investigationReport: data.investigationReport,
        evidence: data.evidence,
      },
      include: {
        investigator: { select: { id: true, firstName: true, lastName: true, email: true } },
        issue: { select: { id: true, trackingNumber: true, title: true } },
      },
    });

    // Update issue status
    await this.prisma.issue.update({
      where: { id: issueId },
      data: {
        status: 'UNDER_INVESTIGATION',
        developmentStatus: 'IN_PROGRESS',
      },
    });

    return investigation;
  }

  async getInvestigationById(id: string) {
    const investigation = await this.prisma.issueInvestigation.findUnique({
      where: { id },
      include: {
        investigator: { select: { id: true, firstName: true, lastName: true, email: true } },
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

    if (!investigation) throw new NotFoundException('Investigation not found');
    return investigation;
  }

  async getInvestigationsByIssue(issueId: string) {
    return this.prisma.issueInvestigation.findMany({
      where: { issueId },
      include: {
        investigator: { select: { id: true, firstName: true, lastName: true, email: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getInvestigationsByUser(userId: string, status?: InvestigationStatus) {
    const where: any = { investigatorId: userId };
    if (status) where.status = status;

    return this.prisma.issueInvestigation.findMany({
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

  async updateInvestigation(id: string, data: any) {
    const investigation = await this.prisma.issueInvestigation.findUnique({ where: { id } });
    if (!investigation) throw new NotFoundException('Investigation not found');

    const updatedInvestigation = await this.prisma.issueInvestigation.update({
      where: { id },
      data: {
        rootCause: data.rootCause,
        findings: data.findings,
        affectedModules: data.affectedModules,
        proposedSolution: data.proposedSolution,
        requiredResources: data.requiredResources,
        estimatedCompletion: data.estimatedCompletion ? new Date(data.estimatedCompletion) : null,
        investigationReport: data.investigationReport,
        evidence: data.evidence,
      },
      include: {
        investigator: { select: { id: true, firstName: true, lastName: true, email: true } },
        issue: { select: { id: true, trackingNumber: true, title: true } },
      },
    });

    return updatedInvestigation;
  }

  async completeInvestigation(id: string, userId: string) {
    const investigation = await this.prisma.issueInvestigation.findUnique({ where: { id } });
    if (!investigation) throw new NotFoundException('Investigation not found');

    if (investigation.investigatorId !== userId) {
      throw new BadRequestException('You are not the investigator for this issue');
    }

    if (investigation.status !== InvestigationStatus.IN_PROGRESS) {
      throw new BadRequestException('Investigation is not in progress');
    }

    const updatedInvestigation = await this.prisma.issueInvestigation.update({
      where: { id },
      data: {
        status: InvestigationStatus.COMPLETED,
        completedAt: new Date(),
      },
      include: {
        investigator: { select: { id: true, firstName: true, lastName: true, email: true } },
        issue: { select: { id: true, trackingNumber: true, title: true } },
      },
    });

    // Update issue status
    await this.prisma.issue.update({
      where: { id: investigation.issueId },
      data: {
        status: 'INVESTIGATION_COMPLETED',
      },
    });

    return updatedInvestigation;
  }

  async putInvestigationOnHold(id: string, userId: string, reason: string) {
    const investigation = await this.prisma.issueInvestigation.findUnique({ where: { id } });
    if (!investigation) throw new NotFoundException('Investigation not found');

    if (investigation.investigatorId !== userId) {
      throw new BadRequestException('You are not the investigator for this issue');
    }

    const updatedInvestigation = await this.prisma.issueInvestigation.update({
      where: { id },
      data: {
        status: InvestigationStatus.ON_HOLD,
      },
      include: {
        investigator: { select: { id: true, firstName: true, lastName: true, email: true } },
        issue: { select: { id: true, trackingNumber: true, title: true } },
      },
    });

    return updatedInvestigation;
  }

  async resumeInvestigation(id: string, userId: string) {
    const investigation = await this.prisma.issueInvestigation.findUnique({ where: { id } });
    if (!investigation) throw new NotFoundException('Investigation not found');

    if (investigation.investigatorId !== userId) {
      throw new BadRequestException('You are not the investigator for this issue');
    }

    if (investigation.status !== InvestigationStatus.ON_HOLD) {
      throw new BadRequestException('Investigation is not on hold');
    }

    const updatedInvestigation = await this.prisma.issueInvestigation.update({
      where: { id },
      data: {
        status: InvestigationStatus.IN_PROGRESS,
      },
      include: {
        investigator: { select: { id: true, firstName: true, lastName: true, email: true } },
        issue: { select: { id: true, trackingNumber: true, title: true } },
      },
    });

    return updatedInvestigation;
  }

  async getInvestigationStats(userId?: string) {
    const where: any = {};
    if (userId) where.investigatorId = userId;

    const [total, inProgress, completed, onHold] = await Promise.all([
      this.prisma.issueInvestigation.count({ where }),
      this.prisma.issueInvestigation.count({ where: { ...where, status: InvestigationStatus.IN_PROGRESS } }),
      this.prisma.issueInvestigation.count({ where: { ...where, status: InvestigationStatus.COMPLETED } }),
      this.prisma.issueInvestigation.count({ where: { ...where, status: InvestigationStatus.ON_HOLD } }),
    ]);

    return { total, inProgress, completed, onHold };
  }
}
