import { Controller, Get, Post, Put, Param, Body, Query, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { AssignmentsService } from './assignments.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { AssignmentStatus } from '@prisma/client';

@ApiTags('Assignments')
@ApiBearerAuth()
@Controller('assignments')
@UseGuards(JwtAuthGuard, RolesGuard)
export class AssignmentsController {
  constructor(private readonly assignmentsService: AssignmentsService) {}

  @Post()
  @Roles('SYSTEM_ADMIN', 'PROJECT_MANAGER', 'TRACKING_OFFICER')
  @ApiOperation({ summary: 'Create a new assignment' })
  @ApiResponse({ status: 201, description: 'Assignment created successfully' })
  async createAssignment(
    @Body() body: { issueId: string; assignedToId: string; teamName?: string; deadline?: string; expectedDeliverables?: string },
    @Request() req,
  ) {
    return this.assignmentsService.createAssignment(
      body.issueId,
      body.assignedToId,
      req.user.id,
      {
        teamName: body.teamName,
        deadline: body.deadline,
        expectedDeliverables: body.expectedDeliverables,
      },
    );
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get assignment by ID' })
  @ApiResponse({ status: 200, description: 'Assignment retrieved successfully' })
  async getAssignmentById(@Param('id') id: string) {
    return this.assignmentsService.getAssignmentById(id);
  }

  @Get('issue/:issueId')
  @ApiOperation({ summary: 'Get assignments by issue ID' })
  @ApiResponse({ status: 200, description: 'Assignments retrieved successfully' })
  async getAssignmentsByIssue(@Param('issueId') issueId: string) {
    return this.assignmentsService.getAssignmentsByIssue(issueId);
  }

  @Get('user/my-assignments')
  @ApiOperation({ summary: 'Get current user assignments' })
  @ApiResponse({ status: 200, description: 'Assignments retrieved successfully' })
  async getMyAssignments(@Request() req, @Query('status') status?: AssignmentStatus) {
    return this.assignmentsService.getAssignmentsByUser(req.user.id, status);
  }

  @Get('user/:userId')
  @Roles('SYSTEM_ADMIN', 'PROJECT_MANAGER', 'TRACKING_OFFICER')
  @ApiOperation({ summary: 'Get assignments by user ID' })
  @ApiResponse({ status: 200, description: 'Assignments retrieved successfully' })
  async getAssignmentsByUser(@Param('userId') userId: string, @Query('status') status?: AssignmentStatus) {
    return this.assignmentsService.getAssignmentsByUser(userId, status);
  }

  @Put(':id/accept')
  @ApiOperation({ summary: 'Accept an assignment' })
  @ApiResponse({ status: 200, description: 'Assignment accepted successfully' })
  async acceptAssignment(@Param('id') id: string, @Request() req, @Body() body: { notes?: string }) {
    return this.assignmentsService.acceptAssignment(id, req.user.id, body.notes);
  }

  @Put(':id/decline')
  @ApiOperation({ summary: 'Decline an assignment' })
  @ApiResponse({ status: 200, description: 'Assignment declined successfully' })
  async declineAssignment(@Param('id') id: string, @Request() req, @Body() body: { reason: string }) {
    return this.assignmentsService.declineAssignment(id, req.user.id, body.reason);
  }

  @Put(':id/status')
  @Roles('SYSTEM_ADMIN', 'PROJECT_MANAGER', 'TRACKING_OFFICER', 'DEVELOPER_TEAM')
  @ApiOperation({ summary: 'Update assignment status' })
  @ApiResponse({ status: 200, description: 'Assignment status updated successfully' })
  async updateAssignmentStatus(@Param('id') id: string, @Body() body: { status: AssignmentStatus }, @Request() req) {
    return this.assignmentsService.updateAssignmentStatus(id, body.status, req.user.id);
  }

  @Post('issue/:issueId/reassign')
  @Roles('SYSTEM_ADMIN', 'PROJECT_MANAGER', 'TRACKING_OFFICER')
  @ApiOperation({ summary: 'Reassign an issue to a different user' })
  @ApiResponse({ status: 201, description: 'Issue reassigned successfully' })
  async reassignIssue(
    @Param('issueId') issueId: string,
    @Body() body: { newAssignedToId: string; reason?: string },
    @Request() req,
  ) {
    return this.assignmentsService.reassignIssue(issueId, body.newAssignedToId, req.user.id, body.reason);
  }

  @Get('user/:userId/workload')
  @Roles('SYSTEM_ADMIN', 'PROJECT_MANAGER', 'TRACKING_OFFICER')
  @ApiOperation({ summary: 'Get user workload' })
  @ApiResponse({ status: 200, description: 'Workload retrieved successfully' })
  async getWorkloadByUser(@Param('userId') userId: string) {
    return this.assignmentsService.getWorkloadByUser(userId);
  }
}
