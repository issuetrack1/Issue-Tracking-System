import { Controller, Get, Post, Put, Param, Body, Query, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { TestingService } from './testing.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { TestingStatus } from '@prisma/client';

@ApiTags('Testing')
@ApiBearerAuth()
@Controller('testing')
@UseGuards(JwtAuthGuard, RolesGuard)
export class TestingController {
  constructor(private readonly testingService: TestingService) {}

  @Post()
  @Roles('SYSTEM_ADMIN', 'PROJECT_MANAGER', 'TRACKING_OFFICER', 'DEVELOPER_TEAM')
  @ApiOperation({ summary: 'Create a new testing record' })
  @ApiResponse({ status: 201, description: 'Testing record created successfully' })
  async createTesting(
    @Body() body: {
      issueId: string;
      testDate?: string;
      testCases?: string;
      expectedResult?: string;
      actualResult?: string;
      outcome?: string;
      failureDescription?: string;
      testingEvidence?: string;
      remarks?: string;
    },
    @Request() req,
  ) {
    return this.testingService.createTesting(body.issueId, req.user.id, body);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get testing by ID' })
  @ApiResponse({ status: 200, description: 'Testing retrieved successfully' })
  async getTestingById(@Param('id') id: string) {
    return this.testingService.getTestingById(id);
  }

  @Get('issue/:issueId')
  @ApiOperation({ summary: 'Get testing by issue ID' })
  @ApiResponse({ status: 200, description: 'Testing retrieved successfully' })
  async getTestingByIssue(@Param('issueId') issueId: string) {
    return this.testingService.getTestingByIssue(issueId);
  }

  @Get('user/my-testing')
  @ApiOperation({ summary: 'Get current user testing records' })
  @ApiResponse({ status: 200, description: 'Testing records retrieved successfully' })
  async getMyTesting(@Request() req, @Query('status') status?: TestingStatus) {
    return this.testingService.getTestingByUser(req.user.id, status);
  }

  @Get('user/:userId')
  @Roles('SYSTEM_ADMIN', 'PROJECT_MANAGER', 'TRACKING_OFFICER')
  @ApiOperation({ summary: 'Get testing by user ID' })
  @ApiResponse({ status: 200, description: 'Testing records retrieved successfully' })
  async getTestingByUser(@Param('userId') userId: string, @Query('status') status?: TestingStatus) {
    return this.testingService.getTestingByUser(userId, status);
  }

  @Put(':id')
  @Roles('SYSTEM_ADMIN', 'PROJECT_MANAGER', 'TRACKING_OFFICER', 'DEVELOPER_TEAM')
  @ApiOperation({ summary: 'Update a testing record' })
  @ApiResponse({ status: 200, description: 'Testing record updated successfully' })
  async updateTesting(@Param('id') id: string, @Body() body: any) {
    return this.testingService.updateTesting(id, body);
  }

  @Put(':id/complete')
  @Roles('SYSTEM_ADMIN', 'PROJECT_MANAGER', 'TRACKING_OFFICER', 'DEVELOPER_TEAM')
  @ApiOperation({ summary: 'Complete a testing record' })
  @ApiResponse({ status: 200, description: 'Testing completed successfully' })
  async completeTesting(@Param('id') id: string, @Request() req) {
    return this.testingService.completeTesting(id, req.user.id);
  }

  @Put(':id/fail')
  @Roles('SYSTEM_ADMIN', 'PROJECT_MANAGER', 'TRACKING_OFFICER', 'DEVELOPER_TEAM')
  @ApiOperation({ summary: 'Fail a testing record' })
  @ApiResponse({ status: 200, description: 'Testing failed successfully' })
  async failTesting(@Param('id') id: string, @Request() req, @Body() body: { failureDescription: string }) {
    return this.testingService.failTesting(id, req.user.id, body.failureDescription);
  }

  @Get('stats/summary')
  @Roles('SYSTEM_ADMIN', 'PROJECT_MANAGER', 'TRACKING_OFFICER')
  @ApiOperation({ summary: 'Get testing statistics' })
  @ApiResponse({ status: 200, description: 'Statistics retrieved successfully' })
  async getTestingStats(@Request() req, @Query('userId') userId?: string) {
    return this.testingService.getTestingStats(userId || req.user.id);
  }
}
