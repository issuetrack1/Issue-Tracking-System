import { Controller, Get, Post, Put, Param, Body, Query, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { ImplementationsService } from './implementations.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { ImplementationStatus } from '@prisma/client';

@ApiTags('Implementations')
@ApiBearerAuth()
@Controller('implementations')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ImplementationsController {
  constructor(private readonly implementationsService: ImplementationsService) {}

  @Post()
  @Roles('SYSTEM_ADMIN', 'PROJECT_MANAGER', 'TRACKING_OFFICER', 'DEVELOPER_TEAM')
  @ApiOperation({ summary: 'Create a new implementation' })
  @ApiResponse({ status: 201, description: 'Implementation created successfully' })
  async createImplementation(
    @Body() body: {
      issueId: string;
      solutionDescription?: string;
      implementationNotes?: string;
      implementationDate?: string;
      releaseReference?: string;
      deploymentNotes?: string;
      businessJustification?: string;
      technicalFeasibility?: string;
      estimatedEffort?: string;
      dependencies?: string;
      risks?: string;
    },
    @Request() req,
  ) {
    return this.implementationsService.createImplementation(body.issueId, req.user.id, body);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get implementation by ID' })
  @ApiResponse({ status: 200, description: 'Implementation retrieved successfully' })
  async getImplementationById(@Param('id') id: string) {
    return this.implementationsService.getImplementationById(id);
  }

  @Get('issue/:issueId')
  @ApiOperation({ summary: 'Get implementations by issue ID' })
  @ApiResponse({ status: 200, description: 'Implementations retrieved successfully' })
  async getImplementationsByIssue(@Param('issueId') issueId: string) {
    return this.implementationsService.getImplementationsByIssue(issueId);
  }

  @Get('user/my-implementations')
  @ApiOperation({ summary: 'Get current user implementations' })
  @ApiResponse({ status: 200, description: 'Implementations retrieved successfully' })
  async getMyImplementations(@Request() req, @Query('status') status?: ImplementationStatus) {
    return this.implementationsService.getImplementationsByUser(req.user.id, status);
  }

  @Get('user/:userId')
  @Roles('SYSTEM_ADMIN', 'PROJECT_MANAGER', 'TRACKING_OFFICER')
  @ApiOperation({ summary: 'Get implementations by user ID' })
  @ApiResponse({ status: 200, description: 'Implementations retrieved successfully' })
  async getImplementationsByUser(@Param('userId') userId: string, @Query('status') status?: ImplementationStatus) {
    return this.implementationsService.getImplementationsByUser(userId, status);
  }

  @Put(':id')
  @Roles('SYSTEM_ADMIN', 'PROJECT_MANAGER', 'TRACKING_OFFICER', 'DEVELOPER_TEAM')
  @ApiOperation({ summary: 'Update an implementation' })
  @ApiResponse({ status: 200, description: 'Implementation updated successfully' })
  async updateImplementation(@Param('id') id: string, @Body() body: any) {
    return this.implementationsService.updateImplementation(id, body);
  }

  @Put(':id/complete')
  @Roles('SYSTEM_ADMIN', 'PROJECT_MANAGER', 'TRACKING_OFFICER', 'DEVELOPER_TEAM')
  @ApiOperation({ summary: 'Complete an implementation' })
  @ApiResponse({ status: 200, description: 'Implementation completed successfully' })
  async completeImplementation(@Param('id') id: string, @Request() req) {
    return this.implementationsService.completeImplementation(id, req.user.id);
  }

  @Put(':id/deploy')
  @Roles('SYSTEM_ADMIN', 'PROJECT_MANAGER', 'TRACKING_OFFICER', 'DEVELOPER_TEAM')
  @ApiOperation({ summary: 'Deploy an implementation' })
  @ApiResponse({ status: 200, description: 'Implementation deployed successfully' })
  async deployImplementation(@Param('id') id: string, @Request() req, @Body() body: { deploymentNotes?: string }) {
    return this.implementationsService.deployImplementation(id, req.user.id, body.deploymentNotes);
  }

  @Get('stats/summary')
  @Roles('SYSTEM_ADMIN', 'PROJECT_MANAGER', 'TRACKING_OFFICER')
  @ApiOperation({ summary: 'Get implementation statistics' })
  @ApiResponse({ status: 200, description: 'Statistics retrieved successfully' })
  async getImplementationStats(@Request() req, @Query('userId') userId?: string) {
    return this.implementationsService.getImplementationStats(userId || req.user.id);
  }
}
