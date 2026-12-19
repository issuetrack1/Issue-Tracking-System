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
  @Roles('TRACKING_OFFICER')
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
  @Roles('TRACKING_OFFICER')
  @ApiOperation({ summary: 'Verify solution' })
  @ApiResponse({ status: 201, description: 'Solution verified' })
  verifySolution(@Param('id') id: string, @Body() dto: CreateVerificationDto, @Request() req) {
    return this.verificationService.verifySolution(id, req.user.id, dto.result, dto.comments, dto.testingEvidence);
  }
}
