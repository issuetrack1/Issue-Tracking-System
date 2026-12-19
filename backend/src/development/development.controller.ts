import { Controller, Post, Get, Body, Param, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { DevelopmentService } from './development.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { IsString, IsNumber, IsOptional, IsEnum, IsDateString, Min, Max } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { DevelopmentStatus } from '@prisma/client';

class UpdateProgressDto {
  @ApiProperty({ enum: DevelopmentStatus })
  @IsEnum(DevelopmentStatus)
  developmentStatus: DevelopmentStatus;

  @ApiProperty({ minimum: 0, maximum: 100 })
  @IsNumber()
  @Min(0)
  @Max(100)
  progressPercentage: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  workCompleted?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  remainingTasks?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  challenges?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  delayReason?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsDateString()
  expectedCompletionDate?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsDateString()
  developmentStartDate?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsDateString()
  actualCompletionDate?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  testingResults?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  implementationEvidence?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  remarks?: string;
}

@ApiTags('Development')
@ApiBearerAuth()
@Controller('development')
@UseGuards(JwtAuthGuard, RolesGuard)
export class DevelopmentController {
  constructor(private readonly developmentService: DevelopmentService) {}

  @Post('issues/:id/progress')
  @Roles('CUSTOMER_TEAM')
  @ApiOperation({ summary: 'Update development progress' })
  @ApiResponse({ status: 201, description: 'Progress updated successfully' })
  updateProgress(@Param('id') id: string, @Body() dto: UpdateProgressDto, @Request() req) {
    return this.developmentService.updateProgress(id, req.user.id, dto);
  }

  @Get('issues/:id/progress')
  @ApiOperation({ summary: 'Get progress history' })
  @ApiResponse({ status: 200, description: 'Progress history retrieved' })
  getProgressHistory(@Param('id') id: string) {
    return this.developmentService.getProgressHistory(id);
  }

  @Get('issues/:id/progress/latest')
  @ApiOperation({ summary: 'Get latest progress' })
  @ApiResponse({ status: 200, description: 'Latest progress retrieved' })
  getLatestProgress(@Param('id') id: string) {
    return this.developmentService.getLatestProgress(id);
  }

  @Post('issues/:id/not-started')
  @Roles('CUSTOMER_TEAM')
  @ApiOperation({ summary: 'Mark as not started' })
  markNotStarted(@Param('id') id: string, @Body() body: { reason: string; expectedStartDate: string }, @Request() req) {
    return this.developmentService.markNotStarted(id, req.user.id, body.reason, new Date(body.expectedStartDate));
  }

  @Post('issues/:id/in-progress')
  @Roles('CUSTOMER_TEAM')
  @ApiOperation({ summary: 'Mark as in progress' })
  markInProgress(@Param('id') id: string, @Body() dto: UpdateProgressDto, @Request() req) {
    return this.developmentService.markInProgress(id, req.user.id, dto);
  }

  @Post('issues/:id/completed')
  @Roles('CUSTOMER_TEAM')
  @ApiOperation({ summary: 'Mark as completed' })
  markCompleted(@Param('id') id: string, @Body() dto: UpdateProgressDto, @Request() req) {
    return this.developmentService.markCompleted(id, req.user.id, dto);
  }
}
