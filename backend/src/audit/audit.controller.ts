import { Controller, Get, Query, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { AuditService } from './audit.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@ApiTags('Audit')
@ApiBearerAuth()
@Controller('audit')
@UseGuards(JwtAuthGuard, RolesGuard)
export class AuditController {
  constructor(private readonly auditService: AuditService) {}

  @Get('issue/:issueId')
  @ApiOperation({ summary: 'Get activity logs for an issue' })
  @ApiResponse({ status: 200, description: 'Activity logs retrieved' })
  getIssueActivityLogs(@Query('issueId') issueId: string) {
    return this.auditService.getIssueActivityLogs(issueId);
  }

  @Get('user/:userId')
  @Roles('SYSTEM_ADMIN', 'PROJECT_MANAGER', 'TRACKING_OFFICER')
  @ApiOperation({ summary: 'Get activity logs for a user' })
  @ApiResponse({ status: 200, description: 'Activity logs retrieved' })
  getUserActivityLogs(@Query('userId') userId: string) {
    return this.auditService.getUserActivityLogs(userId);
  }

  @Get('all')
  @Roles('SYSTEM_ADMIN', 'PROJECT_MANAGER', 'TRACKING_OFFICER')
  @ApiOperation({ summary: 'Get all activity logs' })
  @ApiResponse({ status: 200, description: 'Activity logs retrieved' })
  getAllActivityLogs(@Query() filters: any) {
    return this.auditService.getAllActivityLogs(filters);
  }

  @Get('stats')
  @Roles('SYSTEM_ADMIN', 'PROJECT_MANAGER', 'TRACKING_OFFICER')
  @ApiOperation({ summary: 'Get activity statistics' })
  @ApiResponse({ status: 200, description: 'Activity statistics retrieved' })
  getActivityStats() {
    return this.auditService.getActivityStats();
  }
}
