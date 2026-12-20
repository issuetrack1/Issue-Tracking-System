import { Controller, Post, Body, Param, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { WorkflowService } from './workflow.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { IsString, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

class ReviewIssueDto {
  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  remarks?: string;
}

class ReturnIssueDto {
  @ApiProperty()
  @IsString()
  reason: string;
}

class AssignIssueDto {
  @ApiProperty()
  @IsString()
  assignedToId: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  remarks?: string;
}

class RejectIssueDto {
  @ApiProperty()
  @IsString()
  reason: string;
}

class ReopenIssueDto {
  @ApiProperty()
  @IsString()
  reason: string;
}

@ApiTags('Workflow')
@ApiBearerAuth()
@Controller('workflow')
@UseGuards(JwtAuthGuard, RolesGuard)
export class WorkflowController {
  constructor(private readonly workflowService: WorkflowService) {}

  @Post('issues/:id/review')
  @Roles('SYSTEM_ADMIN', 'PROJECT_MANAGER', 'TRACKING_OFFICER')
  @ApiOperation({ summary: 'Review issue' })
  reviewIssue(@Param('id') id: string, @Body() dto: ReviewIssueDto, @Request() req) {
    return this.workflowService.reviewIssue(id, req.user.id, dto.remarks);
  }

  @Post('issues/:id/return')
  @Roles('SYSTEM_ADMIN', 'PROJECT_MANAGER', 'TRACKING_OFFICER')
  @ApiOperation({ summary: 'Return issue for clarification' })
  returnIssue(@Param('id') id: string, @Body() dto: ReturnIssueDto, @Request() req) {
    return this.workflowService.requestClarification(id, req.user.id, dto.reason);
  }

  @Post('issues/:id/forward')
  @Roles('SYSTEM_ADMIN', 'PROJECT_MANAGER', 'TRACKING_OFFICER')
  @ApiOperation({ summary: 'Forward issue to Project Manager' })
  forwardToManager(@Param('id') id: string, @Body() dto: ReviewIssueDto, @Request() req) {
    return this.workflowService.approveIssue(id, req.user.id, dto.remarks);
  }

  @Post('issues/:id/approve')
  @Roles('SYSTEM_ADMIN', 'PROJECT_MANAGER')
  @ApiOperation({ summary: 'Approve issue' })
  approveIssue(@Param('id') id: string, @Body() dto: ReviewIssueDto, @Request() req) {
    return this.workflowService.approveIssue(id, req.user.id, dto.remarks);
  }

  @Post('issues/:id/reject')
  @Roles('SYSTEM_ADMIN', 'PROJECT_MANAGER')
  @ApiOperation({ summary: 'Reject issue' })
  rejectIssue(@Param('id') id: string, @Body() dto: RejectIssueDto, @Request() req) {
    return this.workflowService.rejectIssue(id, req.user.id, dto.reason);
  }

  @Post('issues/:id/assign')
  @Roles('SYSTEM_ADMIN', 'PROJECT_MANAGER')
  @ApiOperation({ summary: 'Assign issue to Developer Team' })
  assignIssue(@Param('id') id: string, @Body() dto: AssignIssueDto, @Request() req) {
    return this.workflowService.assignIssue(id, req.user.id, dto.assignedToId, undefined, undefined, dto.remarks);
  }

  @Post('issues/:id/start-investigation')
  @Roles('DEVELOPER_TEAM')
  @ApiOperation({ summary: 'Start investigation' })
  startInvestigation(@Param('id') id: string, @Request() req) {
    return this.workflowService.startInvestigation(id, req.user.id);
  }

  @Post('issues/:id/complete-investigation')
  @Roles('DEVELOPER_TEAM')
  @ApiOperation({ summary: 'Complete investigation' })
  completeInvestigation(@Param('id') id: string, @Body() dto: any, @Request() req) {
    return this.workflowService.completeInvestigation(id, req.user.id, dto);
  }

  @Post('issues/:id/start-implementation')
  @Roles('DEVELOPER_TEAM')
  @ApiOperation({ summary: 'Start implementation' })
  startImplementation(@Param('id') id: string, @Request() req) {
    return this.workflowService.startImplementation(id, req.user.id);
  }

  @Post('issues/:id/complete-implementation')
  @Roles('DEVELOPER_TEAM')
  @ApiOperation({ summary: 'Complete implementation' })
  completeImplementation(@Param('id') id: string, @Body() dto: any, @Request() req) {
    return this.workflowService.completeImplementation(id, req.user.id, dto);
  }

  @Post('issues/:id/start-testing')
  @Roles('DEVELOPER_TEAM')
  @ApiOperation({ summary: 'Start testing' })
  startTesting(@Param('id') id: string, @Request() req) {
    return this.workflowService.startTesting(id, req.user.id);
  }

  @Post('issues/:id/complete-testing')
  @Roles('DEVELOPER_TEAM')
  @ApiOperation({ summary: 'Complete testing' })
  completeTesting(@Param('id') id: string, @Body() dto: any, @Request() req) {
    return this.workflowService.completeTesting(id, req.user.id, dto);
  }

  @Post('issues/:id/submit-verification')
  @Roles('DEVELOPER_TEAM')
  @ApiOperation({ summary: 'Submit for verification' })
  submitForVerification(@Param('id') id: string, @Body() dto: ReviewIssueDto, @Request() req) {
    return this.workflowService.submitForVerification(id, req.user.id, dto.remarks);
  }

  @Post('issues/:id/verify')
  @Roles('SYSTEM_ADMIN', 'PROJECT_MANAGER', 'TRACKING_OFFICER')
  @ApiOperation({ summary: 'Verify issue' })
  verifyIssue(@Param('id') id: string, @Body() dto: any, @Request() req) {
    return this.workflowService.verifyIssue(id, req.user.id, dto.result, dto.comments, dto.testingEvidence);
  }

  @Post('issues/:id/close')
  @Roles('SYSTEM_ADMIN', 'PROJECT_MANAGER')
  @ApiOperation({ summary: 'Close issue' })
  closeIssue(@Param('id') id: string, @Body() dto: ReviewIssueDto, @Request() req) {
    return this.workflowService.closeIssue(id, req.user.id, dto.remarks);
  }

  @Post('issues/:id/reopen')
  @Roles('SYSTEM_ADMIN', 'PROJECT_MANAGER', 'TRACKING_OFFICER')
  @ApiOperation({ summary: 'Reopen issue' })
  reopenIssue(@Param('id') id: string, @Body() dto: ReopenIssueDto, @Request() req) {
    return this.workflowService.reopenIssue(id, req.user.id, dto.reason);
  }
}
