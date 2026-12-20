import { Controller, Get, Post, Put, Param, Body, Query, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { EscalationsService } from './escalations.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { EscalationLevel } from '@prisma/client';

@ApiTags('Escalations')
@ApiBearerAuth()
@Controller('escalations')
@UseGuards(JwtAuthGuard, RolesGuard)
export class EscalationsController {
  constructor(private readonly escalationsService: EscalationsService) {}

  @Post()
  @Roles('SYSTEM_ADMIN', 'PROJECT_MANAGER', 'TRACKING_OFFICER')
  @ApiOperation({ summary: 'Create a new escalation' })
  @ApiResponse({ status: 201, description: 'Escalation created successfully' })
  async createEscalation(
    @Body() body: {
      issueId: string;
      escalatedToId?: string;
      level: EscalationLevel;
      reason: string;
      actionTaken?: string;
    },
    @Request() req,
  ) {
    return this.escalationsService.createEscalation(body.issueId, req.user.id, body);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get escalation by ID' })
  @ApiResponse({ status: 200, description: 'Escalation retrieved successfully' })
  async getEscalationById(@Param('id') id: string) {
    return this.escalationsService.getEscalationById(id);
  }

  @Get('issue/:issueId')
  @ApiOperation({ summary: 'Get escalations by issue ID' })
  @ApiResponse({ status: 200, description: 'Escalations retrieved successfully' })
  async getEscalationsByIssue(@Param('issueId') issueId: string) {
    return this.escalationsService.getEscalationsByIssue(issueId);
  }

  @Get('user/my-escalations')
  @ApiOperation({ summary: 'Get current user escalations' })
  @ApiResponse({ status: 200, description: 'Escalations retrieved successfully' })
  async getMyEscalations(@Request() req, @Query('level') level?: EscalationLevel) {
    return this.escalationsService.getEscalationsByUser(req.user.id, level);
  }

  @Get('user/:userId')
  @Roles('SYSTEM_ADMIN', 'PROJECT_MANAGER', 'TRACKING_OFFICER')
  @ApiOperation({ summary: 'Get escalations by user ID' })
  @ApiResponse({ status: 200, description: 'Escalations retrieved successfully' })
  async getEscalationsByUser(@Param('userId') userId: string, @Query('level') level?: EscalationLevel) {
    return this.escalationsService.getEscalationsByUser(userId, level);
  }

  @Put(':id/resolve')
  @Roles('SYSTEM_ADMIN', 'PROJECT_MANAGER', 'TRACKING_OFFICER')
  @ApiOperation({ summary: 'Resolve an escalation' })
  @ApiResponse({ status: 200, description: 'Escalation resolved successfully' })
  async resolveEscalation(@Param('id') id: string, @Request() req, @Body() body: { actionTaken: string }) {
    return this.escalationsService.resolveEscalation(id, req.user.id, body.actionTaken);
  }

  @Get('stats/summary')
  @Roles('SYSTEM_ADMIN', 'PROJECT_MANAGER', 'TRACKING_OFFICER')
  @ApiOperation({ summary: 'Get escalation statistics' })
  @ApiResponse({ status: 200, description: 'Statistics retrieved successfully' })
  async getEscalationStats(@Request() req, @Query('userId') userId?: string) {
    return this.escalationsService.getEscalationStats(userId || req.user.id);
  }
}
