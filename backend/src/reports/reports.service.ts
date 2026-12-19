import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { IssueStatus, IssuePriority, DevelopmentStatus } from '@prisma/client';
import * as ExcelJS from 'exceljs';
import PDFDocument from 'pdfkit';

@Injectable()
export class ReportsService {
  constructor(private prisma: PrismaService) {}

  async generateAllIssuesReport(filters?: any) {
    const where: any = {};
    if (filters?.status) where.status = filters.status;
    if (filters?.institutionId) where.institutionId = filters.institutionId;
    if (filters?.moduleId) where.moduleId = filters.moduleId;
    if (filters?.priority) where.priority = filters.priority;
    if (filters?.dateFrom || filters?.dateTo) {
      where.createdAt = {};
      if (filters.dateFrom) where.createdAt.gte = new Date(filters.dateFrom);
      if (filters.dateTo) where.createdAt.lte = new Date(filters.dateTo);
    }

    return this.prisma.issue.findMany({
      where,
      include: {
        institution: { select: { name: true } },
        module: { select: { name: true } },
        issueType: { select: { name: true } },
        submittedBy: { select: { firstName: true, lastName: true } },
        assignedTo: { select: { firstName: true, lastName: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async generateSolvedIssuesReport(filters?: any) {
    return this.generateAllIssuesReport({
      ...filters,
      status: { in: [IssueStatus.COMPLETED, IssueStatus.CLOSED] },
    });
  }

  async generateUnsolvedIssuesReport(filters?: any) {
    return this.generateAllIssuesReport({
      ...filters,
      status: { notIn: [IssueStatus.COMPLETED, IssueStatus.CLOSED, IssueStatus.REJECTED] },
    });
  }

  async generateIssuesByInstitution(institutionId?: string) {
    const where: any = {};
    if (institutionId) where.institutionId = institutionId;

    return this.prisma.issue.groupBy({
      by: ['institutionId', 'status'],
      where,
      _count: { id: true },
    });
  }

  async generateIssuesByModule(moduleId?: string) {
    const where: any = {};
    if (moduleId) where.moduleId = moduleId;

    return this.prisma.issue.groupBy({
      by: ['moduleId', 'status'],
      where,
      _count: { id: true },
    });
  }

  async generateIssuesByPriority() {
    return this.prisma.issue.groupBy({
      by: ['priority', 'status'],
      _count: { id: true },
    });
  }

  async generateOverdueIssuesReport() {
    return this.prisma.issue.findMany({
      where: { isOverdue: true },
      include: {
        institution: { select: { name: true } },
        module: { select: { name: true } },
        assignedTo: { select: { firstName: true, lastName: true } },
      },
      orderBy: { expectedCompletionDate: 'asc' },
    });
  }

  async generateMonthlyReport(year: number, month: number) {
    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0);

    return this.prisma.issue.findMany({
      where: {
        createdAt: {
          gte: startDate,
          lte: endDate,
        },
      },
      include: {
        institution: { select: { name: true } },
        module: { select: { name: true } },
        issueType: { select: { name: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async exportToExcel(data: any[], sheetName: string = 'Report'): Promise<Buffer> {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet(sheetName);

    if (data.length === 0) {
      worksheet.addRow(['No data available']);
    } else {
      const headers = Object.keys(data[0]);
      worksheet.addRow(headers);

      data.forEach((item) => {
        const row = headers.map((header) => {
          const value = item[header];
          if (value && typeof value === 'object' && value.name) {
            return value.name;
          }
          if (value instanceof Date) {
            return value.toISOString().split('T')[0];
          }
          return value;
        });
        worksheet.addRow(row);
      });
    }

    const buffer = await workbook.xlsx.writeBuffer();
    return Buffer.from(buffer);
  }

  async exportToPDF(data: any[], title: string): Promise<Buffer> {
    return new Promise((resolve, reject) => {
      const doc = new PDFDocument();
      const chunks: Buffer[] = [];

      doc.on('data', (chunk) => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', reject);

      doc.fontSize(16).text(title, { align: 'center' });
      doc.moveDown();
      doc.fontSize(10).text(`Generated on: ${new Date().toLocaleString()}`, { align: 'center' });
      doc.moveDown(2);

      if (data.length === 0) {
        doc.fontSize(12).text('No data available', { align: 'center' });
      } else {
        const headers = Object.keys(data[0]);
        doc.fontSize(8);

        headers.forEach((header, index) => {
          doc.text(header, 50 + index * 100, doc.y, { width: 90 });
        });

        doc.moveDown();
        doc.moveTo(50, doc.y).lineTo(550, doc.y).stroke();
        doc.moveDown(0.5);

        data.forEach((item) => {
          headers.forEach((header, index) => {
            const value = item[header];
            let displayValue = value;
            if (value && typeof value === 'object' && value.name) {
              displayValue = value.name;
            } else if (value instanceof Date) {
              displayValue = value.toISOString().split('T')[0];
            }
            doc.text(String(displayValue || ''), 50 + index * 100, doc.y, { width: 90 });
          });
          doc.moveDown(0.5);
        });
      }

      doc.end();
    });
  }
}
