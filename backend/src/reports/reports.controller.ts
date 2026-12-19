import { Controller, Get, Post, Body, Query, UseGuards, Request, Res } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { Response } from 'express';
import { ReportsService } from './reports.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@ApiTags('Reports')
@ApiBearerAuth()
@Controller('reports')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Get('all-issues')
  @Roles('PROJECT_MANAGER', 'COMMISSIONER')
  @ApiOperation({ summary: 'Get all issues report' })
  async getAllIssuesReport(@Query() filters: any) {
    return this.reportsService.generateAllIssuesReport(filters);
  }

  @Get('solved-issues')
  @Roles('PROJECT_MANAGER', 'COMMISSIONER')
  @ApiOperation({ summary: 'Get solved issues report' })
  async getSolvedIssuesReport(@Query() filters: any) {
    return this.reportsService.generateSolvedIssuesReport(filters);
  }

  @Get('unsolved-issues')
  @Roles('PROJECT_MANAGER', 'COMMISSIONER')
  @ApiOperation({ summary: 'Get unsolved issues report' })
  async getUnsolvedIssuesReport(@Query() filters: any) {
    return this.reportsService.generateUnsolvedIssuesReport(filters);
  }

  @Get('by-institution')
  @Roles('PROJECT_MANAGER', 'COMMISSIONER')
  @ApiOperation({ summary: 'Get issues by institution report' })
  async getIssuesByInstitution(@Query('institutionId') institutionId?: string) {
    return this.reportsService.generateIssuesByInstitution(institutionId);
  }

  @Get('by-module')
  @Roles('PROJECT_MANAGER', 'COMMISSIONER')
  @ApiOperation({ summary: 'Get issues by module report' })
  async getIssuesByModule(@Query('moduleId') moduleId?: string) {
    return this.reportsService.generateIssuesByModule(moduleId);
  }

  @Get('by-priority')
  @Roles('PROJECT_MANAGER', 'COMMISSIONER')
  @ApiOperation({ summary: 'Get issues by priority report' })
  async getIssuesByPriority() {
    return this.reportsService.generateIssuesByPriority();
  }

  @Get('overdue')
  @Roles('TRACKING_OFFICER', 'PROJECT_MANAGER', 'COMMISSIONER')
  @ApiOperation({ summary: 'Get overdue issues report' })
  async getOverdueIssuesReport() {
    return this.reportsService.generateOverdueIssuesReport();
  }

  @Get('monthly/:year/:month')
  @Roles('PROJECT_MANAGER', 'COMMISSIONER')
  @ApiOperation({ summary: 'Get monthly report' })
  async getMonthlyReport(@Query('year') year: number, @Query('month') month: number) {
    return this.reportsService.generateMonthlyReport(year, month);
  }

  @Post('export/excel')
  @Roles('PROJECT_MANAGER', 'COMMISSIONER')
  @ApiOperation({ summary: 'Export report to Excel' })
  async exportToExcel(@Body() body: { data: any[]; sheetName?: string }, @Res() res: Response) {
    const buffer = await this.reportsService.exportToExcel(body.data, body.sheetName);
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', 'attachment; filename=report.xlsx');
    res.send(buffer);
  }

  @Post('export/pdf')
  @Roles('PROJECT_MANAGER', 'COMMISSIONER')
  @ApiOperation({ summary: 'Export report to PDF' })
  async exportToPDF(@Body() body: { data: any[]; title: string }, @Res() res: Response) {
    const buffer = await this.reportsService.exportToPDF(body.data, body.title);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename=report.pdf');
    res.send(buffer);
  }
}
