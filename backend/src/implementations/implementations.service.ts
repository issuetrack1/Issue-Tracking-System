import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { ImplementationStatus } from '@prisma/client';

@Injectable()
export class ImplementationsService {
  constructor(private prisma: PrismaService) {}

  async createImplementation(issueId: string, resolvedById: string, data: any) {
    const issue = await this.prisma.issue.findUnique({ where: { id: issueId } });
    if (!issue) throw new NotFoundException('Issue not found');

    if (issue.status !== 'INVESTIGATION_COMPLETED') {
      throw new BadRequestException('Investigation must be completed before implementation');
    }

    const implementation = await this.prisma.issueResolution.create({
      data: {
        issueId,
        resolvedById,
        status: ImplementationStatus.IN_PROGRESS,
        solutionDescription: data.solutionDescription,
        implementationNotes: data.implementationNotes,
        implementationDate: data.implementationDate ? new Date(data.implementationDate) : null,
        releaseReference: data.releaseReference,
        deploymentNotes: data.deploymentNotes,
        businessJustification: data.businessJustification,
        technicalFeasibility: data.technicalFeasibility,
        estimatedEffort: data.estimatedEffort,
        dependencies: data.dependencies,
        risks: data.risks,
      },
      include: {
        resolvedBy: { select: { id: true, firstName: true, lastName: true, email: true } },
        issue: { select: { id: true, trackingNumber: true, title: true } },
      },
    });

    // Update issue status
    await this.prisma.issue.update({
      where: { id: issueId },
      data: {
        status: 'UNDER_IMPLEMENTATION',
      },
    });

    return implementation;
  }

  async getImplementationById(id: string) {
    const implementation = await this.prisma.issueResolution.findUnique({
      where: { id },
      include: {
        resolvedBy: { select: { id: true, firstName: true, lastName: true, email: true } },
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

    if (!implementation) throw new NotFoundException('Implementation not found');
    return implementation;
  }

  async getImplementationsByIssue(issueId: string) {
    return this.prisma.issueResolution.findMany({
      where: { issueId },
      include: {
        resolvedBy: { select: { id: true, firstName: true, lastName: true, email: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getImplementationsByUser(userId: string, status?: ImplementationStatus) {
    const where: any = { resolvedById: userId };
    if (status) where.status = status;

    return this.prisma.issueResolution.findMany({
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

  async updateImplementation(id: string, data: any) {
    const implementation = await this.prisma.issueResolution.findUnique({ where: { id } });
    if (!implementation) throw new NotFoundException('Implementation not found');

    const updatedImplementation = await this.prisma.issueResolution.update({
      where: { id },
      data: {
        solutionDescription: data.solutionDescription,
        implementationNotes: data.implementationNotes,
        implementationDate: data.implementationDate ? new Date(data.implementationDate) : null,
        releaseReference: data.releaseReference,
        deploymentNotes: data.deploymentNotes,
        businessJustification: data.businessJustification,
        technicalFeasibility: data.technicalFeasibility,
        estimatedEffort: data.estimatedEffort,
        dependencies: data.dependencies,
        risks: data.risks,
      },
      include: {
        resolvedBy: { select: { id: true, firstName: true, lastName: true, email: true } },
        issue: { select: { id: true, trackingNumber: true, title: true } },
      },
    });

    return updatedImplementation;
  }

  async completeImplementation(id: string, userId: string) {
    const implementation = await this.prisma.issueResolution.findUnique({ where: { id } });
    if (!implementation) throw new NotFoundException('Implementation not found');

    if (implementation.resolvedById !== userId) {
      throw new BadRequestException('You are not the resolver for this issue');
    }

    if (implementation.status !== ImplementationStatus.IN_PROGRESS) {
      throw new BadRequestException('Implementation is not in progress');
    }

    const updatedImplementation = await this.prisma.issueResolution.update({
      where: { id },
      data: {
        status: ImplementationStatus.COMPLETED,
        implementationDate: new Date(),
      },
      include: {
        resolvedBy: { select: { id: true, firstName: true, lastName: true, email: true } },
        issue: { select: { id: true, trackingNumber: true, title: true } },
      },
    });

    // Update issue status
    await this.prisma.issue.update({
      where: { id: implementation.issueId },
      data: {
        status: 'IMPLEMENTATION_COMPLETED',
      },
    });

    return updatedImplementation;
  }

  async deployImplementation(id: string, userId: string, deploymentNotes?: string) {
    const implementation = await this.prisma.issueResolution.findUnique({ where: { id } });
    if (!implementation) throw new NotFoundException('Implementation not found');

    if (implementation.resolvedById !== userId) {
      throw new BadRequestException('You are not the resolver for this issue');
    }

    if (implementation.status !== ImplementationStatus.COMPLETED) {
      throw new BadRequestException('Implementation must be completed before deployment');
    }

    const updatedImplementation = await this.prisma.issueResolution.update({
      where: { id },
      data: {
        status: ImplementationStatus.DEPLOYED,
        deploymentNotes,
      },
      include: {
        resolvedBy: { select: { id: true, firstName: true, lastName: true, email: true } },
        issue: { select: { id: true, trackingNumber: true, title: true } },
      },
    });

    return updatedImplementation;
  }

  async getImplementationStats(userId?: string) {
    const where: any = {};
    if (userId) where.resolvedById = userId;

    const [total, notStarted, inProgress, completed, deployed] = await Promise.all([
      this.prisma.issueResolution.count({ where }),
      this.prisma.issueResolution.count({ where: { ...where, status: ImplementationStatus.NOT_STARTED } }),
      this.prisma.issueResolution.count({ where: { ...where, status: ImplementationStatus.IN_PROGRESS } }),
      this.prisma.issueResolution.count({ where: { ...where, status: ImplementationStatus.COMPLETED } }),
      this.prisma.issueResolution.count({ where: { ...where, status: ImplementationStatus.DEPLOYED } }),
    ]);

    return { total, notStarted, inProgress, completed, deployed };
  }
}
