import { Controller, Post, Get, Body, Param, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { VerificationService } from './verification.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { IsEnum, IsString, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { VerificationResult } from '@prisma/client';

class CreateVerificationDto {
  @ApiProperty({ enum: VerificationResult })
  @IsEnum(VerificationResult)
  result: VerificationResult;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  comments?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  testingEvidence?: string;
}

@ApiTags('Verification')
@ApiBearerAuth()
@Controller('verification')
@UseGuards(JwtAuthGuard, RolesGuard)
export class VerificationController {
  constructor(private readonly verificationService: VerificationService) {}

  @Post('issues/:id')
  @Roles('SYSTEM_ADMIN', 'PROJECT_MANAGER', 'TRACKING_OFFICER')
  @ApiOperation({ summary: 'Create verification' })
  @ApiResponse({ status: 201, description: 'Verification created successfully' })
  createVerification(@Param('id') id: string, @Body() dto: CreateVerificationDto, @Request() req) {
    return this.verificationService.createVerification(id, req.user.id, dto);
  }

  @Get('issues/:id')
  @ApiOperation({ summary: 'Get verifications for issue' })
  @ApiResponse({ status: 200, description: 'Verifications retrieved' })
  getVerifications(@Param('id') id: string) {
    return this.verificationService.getVerifications(id);
  }

  @Post('issues/:id/verify')
  @Roles('SYSTEM_ADMIN', 'PROJECT_MANAGER', 'TRACKING_OFFICER')
  @ApiOperation({ summary: 'Verify solution' })
  @ApiResponse({ status: 201, description: 'Solution verified' })
  verifySolution(@Param('id') id: string, @Body() dto: CreateVerificationDto, @Request() req) {
    return this.verificationService.verifySolution(id, req.user.id, dto.result, dto.comments, dto.testingEvidence);
  }

  @Post('issues/:id/submit-institutional')
  @Roles('SYSTEM_ADMIN', 'PROJECT_MANAGER', 'TRACKING_OFFICER')
  @ApiOperation({ summary: 'Submit issue for institutional verification' })
  @ApiResponse({ status: 200, description: 'Issue submitted for institutional verification' })
  submitForInstitutionalVerification(@Param('id') id: string, @Request() req) {
    return this.verificationService.submitForInstitutionalVerification(id, req.user.id);
  }

  @Post('issues/:id/institutional-verify')
  @Roles('INSTITUTION_HEAD', 'INSTITUTION_USER')
  @ApiOperation({ summary: 'Perform institutional verification' })
  @ApiResponse({ status: 201, description: 'Institutional verification completed' })
  institutionalVerification(@Param('id') id: string, @Body() dto: CreateVerificationDto, @Request() req) {
    return this.verificationService.institutionalVerification(id, req.user.id, dto.result, dto.comments, dto.testingEvidence);
  }

  @Get('issues/:id/history')
  @ApiOperation({ summary: 'Get verification history for issue' })
  @ApiResponse({ status: 200, description: 'Verification history retrieved' })
  getVerificationHistory(@Param('id') id: string) {
    return this.verificationService.getVerificationHistory(id);
  }

  @Get('stats')
  @Roles('SYSTEM_ADMIN', 'PROJECT_MANAGER', 'TRACKING_OFFICER')
  @ApiOperation({ summary: 'Get verification statistics' })
  @ApiResponse({ status: 200, description: 'Verification statistics retrieved' })
  getVerificationStats() {
    return this.verificationService.getVerificationStats();
  }
}
