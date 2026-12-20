import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { EscalationLevel } from '@prisma/client';

@Injectable()
export class EscalationsService {
  constructor(private prisma: PrismaService) {}

  async createEscalation(issueId: string, escalatedById: string, data: any) {
    const issue = await this.prisma.issue.findUnique({ where: { id: issueId } });
    if (!issue) throw new NotFoundException('Issue not found');

    const escalation = await this.prisma.issueEscalation.create({
      data: {
        issueId,
        escalatedById,
        escalatedToId: data.escalatedToId,
        level: data.level,
        reason: data.reason,
        actionTaken: data.actionTaken,
      },
      include: {
        escalatedBy: { select: { id: true, firstName: true, lastName: true, email: true } },
        escalatedTo: { select: { id: true, firstName: true, lastName: true, email: true } },
        issue: { select: { id: true, trackingNumber: true, title: true } },
      },
    });

    return escalation;
  }

  async getEscalationById(id: string) {
    const escalation = await this.prisma.issueEscalation.findUnique({
      where: { id },
      include: {
        escalatedBy: { select: { id: true, firstName: true, lastName: true, email: true } },
        escalatedTo: { select: { id: true, firstName: true, lastName: true, email: true } },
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

    if (!escalation) throw new NotFoundException('Escalation not found');
    return escalation;
  }

  async getEscalationsByIssue(issueId: string) {
    return this.prisma.issueEscalation.findMany({
      where: { issueId },
      include: {
        escalatedBy: { select: { id: true, firstName: true, lastName: true, email: true } },
        escalatedTo: { select: { id: true, firstName: true, lastName: true, email: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getEscalationsByUser(userId: string, level?: EscalationLevel) {
    const where: any = { escalatedToId: userId };
    if (level) where.level = level;

    return this.prisma.issueEscalation.findMany({
      where,
      include: {
        escalatedBy: { select: { id: true, firstName: true, lastName: true, email: true } },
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

  async resolveEscalation(id: string, userId: string, actionTaken: string) {
    const escalation = await this.prisma.issueEscalation.findUnique({ where: { id } });
    if (!escalation) throw new NotFoundException('Escalation not found');

    if (escalation.escalatedToId !== userId) {
      throw new BadRequestException('You are not the escalation recipient');
    }

    const updatedEscalation = await this.prisma.issueEscalation.update({
      where: { id },
      data: {
        actionTaken,
        resolvedAt: new Date(),
      },
      include: {
        escalatedBy: { select: { id: true, firstName: true, lastName: true, email: true } },
        escalatedTo: { select: { id: true, firstName: true, lastName: true, email: true } },
        issue: { select: { id: true, trackingNumber: true, title: true } },
      },
    });

    return updatedEscalation;
  }

  async getEscalationStats(userId?: string) {
    const where: any = {};
    if (userId) where.escalatedToId = userId;

    const [total, level1, level2, level3, unresolved] = await Promise.all([
      this.prisma.issueEscalation.count({ where }),
      this.prisma.issueEscalation.count({ where: { ...where, level: EscalationLevel.LEVEL_1 } }),
      this.prisma.issueEscalation.count({ where: { ...where, level: EscalationLevel.LEVEL_2 } }),
      this.prisma.issueEscalation.count({ where: { ...where, level: EscalationLevel.LEVEL_3 } }),
      this.prisma.issueEscalation.count({ where: { ...where, resolvedAt: null } }),
    ]);

    return { total, level1, level2, level3, unresolved };
  }
}
