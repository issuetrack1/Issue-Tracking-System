import { Controller, Get, Post, Put, Param, Body, Query, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { InvestigationsService } from './investigations.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { InvestigationStatus } from '@prisma/client';

@ApiTags('Investigations')
@ApiBearerAuth()
@Controller('investigations')
@UseGuards(JwtAuthGuard, RolesGuard)
export class InvestigationsController {
  constructor(private readonly investigationsService: InvestigationsService) {}

  @Post()
  @Roles('SYSTEM_ADMIN', 'PROJECT_MANAGER', 'TRACKING_OFFICER', 'DEVELOPER_TEAM')
  @ApiOperation({ summary: 'Create a new investigation' })
  @ApiResponse({ status: 201, description: 'Investigation created successfully' })
  async createInvestigation(
    @Body() body: {
      issueId: string;
      rootCause?: string;
      findings?: string;
      affectedModules?: string;
      proposedSolution?: string;
      requiredResources?: string;
      estimatedCompletion?: string;
      investigationReport?: string;
      evidence?: string;
    },
    @Request() req,
  ) {
    return this.investigationsService.createInvestigation(body.issueId, req.user.id, body);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get investigation by ID' })
  @ApiResponse({ status: 200, description: 'Investigation retrieved successfully' })
  async getInvestigationById(@Param('id') id: string) {
    return this.investigationsService.getInvestigationById(id);
  }

  @Get('issue/:issueId')
  @ApiOperation({ summary: 'Get investigations by issue ID' })
  @ApiResponse({ status: 200, description: 'Investigations retrieved successfully' })
  async getInvestigationsByIssue(@Param('issueId') issueId: string) {
    return this.investigationsService.getInvestigationsByIssue(issueId);
  }

  @Get('user/my-investigations')
  @ApiOperation({ summary: 'Get current user investigations' })
  @ApiResponse({ status: 200, description: 'Investigations retrieved successfully' })
  async getMyInvestigations(@Request() req, @Query('status') status?: InvestigationStatus) {
    return this.investigationsService.getInvestigationsByUser(req.user.id, status);
  }

  @Get('user/:userId')
  @Roles('SYSTEM_ADMIN', 'PROJECT_MANAGER', 'TRACKING_OFFICER')
  @ApiOperation({ summary: 'Get investigations by user ID' })
  @ApiResponse({ status: 200, description: 'Investigations retrieved successfully' })
  async getInvestigationsByUser(@Param('userId') userId: string, @Query('status') status?: InvestigationStatus) {
    return this.investigationsService.getInvestigationsByUser(userId, status);
  }

  @Put(':id')
  @Roles('SYSTEM_ADMIN', 'PROJECT_MANAGER', 'TRACKING_OFFICER', 'DEVELOPER_TEAM')
  @ApiOperation({ summary: 'Update an investigation' })
  @ApiResponse({ status: 200, description: 'Investigation updated successfully' })
  async updateInvestigation(@Param('id') id: string, @Body() body: any) {
    return this.investigationsService.updateInvestigation(id, body);
  }

  @Put(':id/complete')
  @Roles('SYSTEM_ADMIN', 'PROJECT_MANAGER', 'TRACKING_OFFICER', 'DEVELOPER_TEAM')
  @ApiOperation({ summary: 'Complete an investigation' })
  @ApiResponse({ status: 200, description: 'Investigation completed successfully' })
  async completeInvestigation(@Param('id') id: string, @Request() req) {
    return this.investigationsService.completeInvestigation(id, req.user.id);
  }

  @Put(':id/on-hold')
  @Roles('SYSTEM_ADMIN', 'PROJECT_MANAGER', 'TRACKING_OFFICER', 'DEVELOPER_TEAM')
  @ApiOperation({ summary: 'Put investigation on hold' })
  @ApiResponse({ status: 200, description: 'Investigation put on hold successfully' })
  async putInvestigationOnHold(@Param('id') id: string, @Request() req, @Body() body: { reason: string }) {
    return this.investigationsService.putInvestigationOnHold(id, req.user.id, body.reason);
  }

  @Put(':id/resume')
  @Roles('SYSTEM_ADMIN', 'PROJECT_MANAGER', 'TRACKING_OFFICER', 'DEVELOPER_TEAM')
  @ApiOperation({ summary: 'Resume an investigation' })
  @ApiResponse({ status: 200, description: 'Investigation resumed successfully' })
  async resumeInvestigation(@Param('id') id: string, @Request() req) {
    return this.investigationsService.resumeInvestigation(id, req.user.id);
  }

  @Get('stats/summary')
  @Roles('SYSTEM_ADMIN', 'PROJECT_MANAGER', 'TRACKING_OFFICER')
  @ApiOperation({ summary: 'Get investigation statistics' })
  @ApiResponse({ status: 200, description: 'Statistics retrieved successfully' })
  async getInvestigationStats(@Request() req, @Query('userId') userId?: string) {
    return this.investigationsService.getInvestigationStats(userId || req.user.id);
  }
}
