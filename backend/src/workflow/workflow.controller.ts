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
  @Roles('TRACKING_OFFICER')
  @ApiOperation({ summary: 'Review issue' })
  reviewIssue(@Param('id') id: string, @Body() dto: ReviewIssueDto, @Request() req) {
    return this.workflowService.reviewIssue(id, req.user.id, dto.remarks);
  }

  @Post('issues/:id/return')
  @Roles('TRACKING_OFFICER')
  @ApiOperation({ summary: 'Return issue for clarification' })
  returnIssue(@Param('id') id: string, @Body() dto: ReturnIssueDto, @Request() req) {
    return this.workflowService.returnIssue(id, req.user.id, dto.reason);
  }

  @Post('issues/:id/forward')
  @Roles('TRACKING_OFFICER')
  @ApiOperation({ summary: 'Forward issue to Project Manager' })
  forwardToManager(@Param('id') id: string, @Body() dto: ReviewIssueDto, @Request() req) {
    return this.workflowService.forwardToManager(id, req.user.id, dto.remarks);
  }

  @Post('issues/:id/approve')
  @Roles('PROJECT_MANAGER')
  @ApiOperation({ summary: 'Approve issue' })
  approveIssue(@Param('id') id: string, @Body() dto: ReviewIssueDto, @Request() req) {
    return this.workflowService.approveIssue(id, req.user.id, dto.remarks);
  }

  @Post('issues/:id/reject')
  @Roles('PROJECT_MANAGER')
  @ApiOperation({ summary: 'Reject issue' })
  rejectIssue(@Param('id') id: string, @Body() dto: RejectIssueDto, @Request() req) {
    return this.workflowService.rejectIssue(id, req.user.id, dto.reason);
  }

  @Post('issues/:id/assign')
  @Roles('PROJECT_MANAGER')
  @ApiOperation({ summary: 'Assign issue to Customer Team' })
  assignIssue(@Param('id') id: string, @Body() dto: AssignIssueDto, @Request() req) {
    return this.workflowService.assignIssue(id, req.user.id, dto.assignedToId, dto.remarks);
  }

  @Post('issues/:id/start-development')
  @Roles('CUSTOMER_TEAM')
  @ApiOperation({ summary: 'Start development' })
  startDevelopment(@Param('id') id: string, @Request() req) {
    return this.workflowService.startDevelopment(id, req.user.id);
  }

  @Post('issues/:id/submit-verification')
  @Roles('CUSTOMER_TEAM')
  @ApiOperation({ summary: 'Submit for verification' })
  submitForVerification(@Param('id') id: string, @Body() dto: ReviewIssueDto, @Request() req) {
    return this.workflowService.submitForVerification(id, req.user.id, dto.remarks);
  }

  @Post('issues/:id/return-correction')
  @Roles('TRACKING_OFFICER')
  @ApiOperation({ summary: 'Return for correction' })
  returnForCorrection(@Param('id') id: string, @Body() dto: ReturnIssueDto, @Request() req) {
    return this.workflowService.returnForCorrection(id, req.user.id, dto.reason);
  }

  @Post('issues/:id/complete')
  @Roles('PROJECT_MANAGER')
  @ApiOperation({ summary: 'Complete issue' })
  completeIssue(@Param('id') id: string, @Body() dto: ReviewIssueDto, @Request() req) {
    return this.workflowService.completeIssue(id, req.user.id, dto.remarks);
  }

  @Post('issues/:id/close')
  @Roles('PROJECT_MANAGER')
  @ApiOperation({ summary: 'Close issue' })
  closeIssue(@Param('id') id: string, @Body() dto: ReviewIssueDto, @Request() req) {
    return this.workflowService.closeIssue(id, req.user.id, dto.remarks);
  }

  @Post('issues/:id/reopen')
  @Roles('PROJECT_MANAGER', 'TRACKING_OFFICER')
  @ApiOperation({ summary: 'Reopen issue' })
  reopenIssue(@Param('id') id: string, @Body() dto: ReopenIssueDto, @Request() req) {
    return this.workflowService.reopenIssue(id, req.user.id, dto.reason);
  }
}
